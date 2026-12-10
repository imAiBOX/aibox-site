// POST /api/telemetry —— 匿名使用遥测接收端（安装 / 启动 / 每日心跳 / 卸载前最后上报）。
//
// 请求体（v1）：`{ v: 1, event, installId, appVersion, os, arch, ... }` 见 `_lib/telemetry.ts`。
// 校验：事件白名单 + 字段类型/范围/长度严格校验；非法 → 400 且**不写库**。
// 写入：D1 `telemetry` 表，主键 (day, install_id, event) → `INSERT OR REPLACE`（幂等）。
// 限速：同 installId 每分钟 ≤ 20 次（D1 分钟桶，1 条 SQL 自增并读回）→ 超限 429 不写。
//
// 隐私：只读 **一个** 请求头 `CF-IPCountry`（Cloudflare 边缘直接给的两字母国家码），
// 用来落一列国家码做「国家 + 计数」；**不存** IP / UA / referer / Cookie。
// 请求体里自带的 `country` 一律忽略（请求体可伪造，只有服务端头算数）。
// 持久层只有设备画像字段，无序列号、无主机名、无用户名、无文件内容（表里没有这些列）。
// 响应：`{ok:true}` + `Access-Control-Allow-Origin: *`（桌面端跨域上报）。
import {
  INSERT_SQL,
  RATE_SQL,
  TELEMETRY_MAX_BODY_BYTES,
  dayUTC,
  isRateLimited,
  minuteBucket,
  normalizeCountry,
  parseTelemetry,
  rowParams,
} from '../_lib/telemetry.ts';

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

/** 只用到的最小 D1 接口（离线测试注入假对象）。 */
export interface TelemetryDb {
  prepare(sql: string): {
    bind(...params: unknown[]): {
      first<T = unknown>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
  };
}

type Env = { TELEMETRY_DB?: TelemetryDb; stats?: { get(key: string): Promise<string | null> } };

/** 采集总开关住在 KV（`telemetry:enabled`）：缺省开启，写 "0" 即关闭。 */
export const ENABLED_KEY = 'telemetry:enabled';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, error: 'method not allowed' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) return json({ ok: false, error: 'telemetry unavailable' }, 503);

  // 总开关（后台「数据健康」页可关）：关闭时**假装收下**并立刻返回 ——
  // 不写明细、也不写限速桶，且不回错误（客户端不该因此重试或报错）。
  // KV 是最终一致：刚关掉的几分钟内可能还有零星请求落库，运营侧要知道这一点。
  if (env.stats) {
    const flag = await env.stats.get(ENABLED_KEY).catch(() => null);
    if (flag === '0') return json({ ok: true });
  }

  const text = await request.text();
  if (text.length > TELEMETRY_MAX_BODY_BYTES) return json({ ok: false, error: 'body too large' }, 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ ok: false, error: 'bad json' }, 400);
  }

  const parsed = parseTelemetry(body, normalizeCountry(request.headers.get('CF-IPCountry')));
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400);
  const ev = parsed.event;

  const now = Date.now();
  try {
    // 限速先于写明细：1 条 SQL 完成自增 + 读回（成本 = 1 次行写入）
    const limited = await db
      .prepare(RATE_SQL)
      .bind(ev.installId, minuteBucket(now))
      .first<{ count?: unknown }>();
    if (isRateLimited(limited?.count)) return json({ ok: false, error: 'rate limited' }, 429);

    await db
      .prepare(INSERT_SQL)
      .bind(...rowParams(ev, dayUTC(new Date(now)), now))
      .run();
    return json({ ok: true });
  } catch {
    // 存储故障不当成功（客户端会重试；明细写入幂等，不会重复计数）
    return json({ ok: false, error: 'store unavailable' }, 503);
  }
};
