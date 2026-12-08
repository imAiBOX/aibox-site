// GET /api/telemetry/summary —— 公开聚合数（无任何 installId / 明细）。
//
// 只返回：今日 / 7 日 / 30 日活跃设备数、累计安装设备数、近 30 天版本分布（Top 10）、
// OS / 架构分布、设备型号 Top 10、被管理应用使用排行 Top 10。
//
// 缓存：整块 summary 存 KV（键 `telemetry:summary:v1`），`builtAt` 未超 6 小时直接回缓存；
// 过期才查 D1 重算（重算=30 天窗口全扫，昂贵，见 `_lib/telemetry-summary.ts` 预算推导），
// 并在同一次 batch 里顺手做保留期清理（明细 90 天、限速桶 10 分钟）。
// 下载页只用它渲染一行「已安装 N 台 · 近 7 天活跃 M 台 · 当前版本占比 X%」，失败静默隐藏。
import {
  SUMMARY_KV_KEY,
  SUMMARY_KV_TTL,
  buildSummary,
  isFresh,
  pruneQueries,
  summaryQueries,
  type TelemetrySummary,
} from '../../_lib/telemetry-summary.ts';
import { dayUTC } from '../../_lib/telemetry.ts';

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
};

type PreparedLike = { first<T = unknown>(): Promise<T | null>; run(): Promise<unknown> };

export interface SummaryDb {
  prepare(sql: string): { bind(...params: unknown[]): PreparedLike };
  batch(statements: PreparedLike[]): Promise<unknown>;
}

export interface SummaryKv {
  get(key: string, type: 'json'): Promise<unknown>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

type Env = { TELEMETRY_DB?: SummaryDb; stats?: SummaryKv };

function json(data: unknown, status: number, cacheControl: string): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, 'Cache-Control': cacheControl },
  });
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'GET') return json({ ok: false, error: 'method not allowed' }, 405, 'no-store');

  const now = Date.now();
  const kv = env.stats; // 复用现有 stats KV 绑定（aibox-stats namespace）

  // 1) 缓存命中且新鲜 → 直接回（不碰 D1，1 次 KV 读）
  if (kv) {
    try {
      const cached = await kv.get(SUMMARY_KV_KEY, 'json');
      if (isFresh(cached, now)) {
        return json(cached as TelemetrySummary, 200, 'public, max-age=60');
      }
    } catch {
      // KV 读故障 → 走重算路径（不因此报错）
    }
  }

  // 2) 重算（D1 不可用 → 503，前端据此静默隐藏）
  const db = env.TELEMETRY_DB;
  if (!db) return json({ ok: false, error: 'telemetry unavailable' }, 503, 'no-store');

  const day = dayUTC(new Date(now));
  const statements = [
    ...summaryQueries(day).map((q) => db.prepare(q.sql).bind(...q.params)),
    ...pruneQueries(day, now).map((q) => db.prepare(q.sql).bind(...q.params)),
  ];

  let batch: unknown;
  try {
    batch = await db.batch(statements);
  } catch {
    return json({ ok: false, error: 'store unavailable' }, 503, 'no-store');
  }

  const summary = buildSummary(batch, new Date(now).toISOString());

  // 3) 回写缓存（失败不影响本次响应）
  if (kv) {
    try {
      await kv.put(SUMMARY_KV_KEY, JSON.stringify(summary), { expirationTtl: SUMMARY_KV_TTL });
    } catch {
      /* 缓存写失败 → 下次仍重算，可接受 */
    }
  }

  return json(summary, 200, 'public, max-age=60');
};
