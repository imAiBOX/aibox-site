// POST /api/report —— 一键上报接收端（用户在报错界面主动点「一键上报」）。
//
// 设计定稿见 notebook `error-report-oneclick-20261215`：
// - **不做静默自动上报**：只有用户点了按钮才有请求。
// - **fail-quiet**：任何异常都回 HTTP 200（客户端不该因为上报失败而报错或重试）；
//   真正的失败只写一行服务端日志，不在响应里暴露 D1 细节。
// - **防重复三层**（全部服务端判定，客户端说了不算）：
//   ① 同机 24h ≤ 10 份（超了只回 deduped，不写库）；
//   ② 指纹 `sha256(error_code|step|app_id|大版本|os)` 聚合成一行（人数只是计数）；
//   ③ 同机同指纹 24h 内只 count+1，不加明细行。
// - **隐私**：不读 IP / UA / Cookie / referer；`install_hash` 是客户端算的不可逆 sha256；
//   诊断文本服务端再脱敏一遍（不信任客户端）。
//
// 预算（按 1000 份/天）：Workers 请求 1k（1%）、D1 行写 ≈2k（2%）、D1 行读 ≈5k（0.1%）。
import {
  AGG_BUMP_SQL,
  AGG_SQL,
  AGG_UPSERT_SQL,
  CLEANUP_SQL,
  DEDUPE_SQL,
  DEDUPE_WINDOW_MS,
  DEVICE_SEEN_SQL,
  EVENT_INSERT_SQL,
  RATE_SQL,
  REPORT_DEVICE_DAILY_LIMIT,
  REPORT_MAX_BODY_BYTES,
  REPORT_RETENTION_DAYS,
  fingerprintOf,
  mergeVersions,
  parseReport,
  redactReport,
  shouldCleanup,
} from '../_lib/report.ts';

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'X-Robots-Tag': 'noindex',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

/** 只用到的最小 D1 接口（离线测试注入假对象）。 */
export interface ReportDb {
  prepare(sql: string): {
    bind(...params: unknown[]): {
      first<T = unknown>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
  };
}

type Env = { TELEMETRY_DB?: ReportDb };
type Ctx = { request: Request; env: Env; waitUntil?: (p: Promise<unknown>) => void };

/** 上报端点：一律 200（`ok` 只在真的写/去重成功时为 true）。 */
export const onRequest = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, error: 'method not allowed' }, 405);

  // 没绑 D1 = 部署配置缺项。对用户仍然「看起来成功」（fail-quiet）。
  const db = env.TELEMETRY_DB;
  if (!db) return json({ ok: true, deduped: true, reason: 'disabled' });

  let text: string;
  try {
    text = await request.text();
  } catch {
    return json({ ok: false, error: 'unreadable body' });
  }
  // 体量上限：超了不写库（正常一份 1~2KB，48KB 已经异常）
  if (text.length > REPORT_MAX_BODY_BYTES) return json({ ok: false, error: 'body too large' });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ ok: false, error: 'bad json' });
  }

  const parsed = parseReport(body);
  if (!parsed.ok) return json({ ok: false, error: parsed.error });

  // 服务端第二道脱敏（客户端已脱敏过；这里是不信任客户端的兜底）
  const report = redactReport(parsed.report);
  const fingerprint = await fingerprintOf(report);
  const now = Date.now();
  const windowStart = now - DEDUPE_WINDOW_MS;

  try {
    // ① 同机限频：24h 内已经报满 10 份 → 只回 deduped，不写库
    const rate = await db.prepare(RATE_SQL).bind(report.installHash, windowStart).first<{ n: number }>();
    if (rate && Number(rate.n) >= REPORT_DEVICE_DAILY_LIMIT) {
      return json({ ok: true, deduped: true, reason: 'rate' });
    }

    const payload = JSON.stringify(report);

    // ③ 同机同指纹 24h 内重复 → 只 count+1（不加明细行、不动 devices）
    const dup = await db.prepare(DEDUPE_SQL).bind(fingerprint, report.installHash, windowStart).first<{ id: number }>();
    if (dup) {
      const agg = await db.prepare(AGG_SQL).bind(fingerprint).first<{ versions: string }>();
      const versions = mergeVersions(agg?.versions, report.appVersion);
      await db.prepare(AGG_BUMP_SQL).bind(fingerprint, now, versions, payload).run();
      scheduleCleanup(ctx, db, now);
      return json({ ok: true, deduped: true, reason: 'duplicate' });
    }

    // ② 新明细行（先算 devices 是否 +1）
    const agg = await db.prepare(AGG_SQL).bind(fingerprint).first<{ versions: string }>();
    const seen = await db.prepare(DEVICE_SEEN_SQL).bind(fingerprint, report.installHash).first<{ id: number }>();
    const versions = mergeVersions(agg?.versions, report.appVersion);

    await db
      .prepare(EVENT_INSERT_SQL)
      .bind(fingerprint, report.installHash, now, report.appVersion, report.os, report.errorCode, report.step, payload)
      .run();

    await db
      .prepare(AGG_UPSERT_SQL)
      .bind(
        fingerprint,
        report.errorCode,
        report.step,
        report.appId,
        report.appVersion.split(/[.+-]/).slice(0, 2).join('.'),
        report.os,
        now,
        versions,
        report.summary,
        payload,
        seen ? 0 : 1,
      )
      .run();

    scheduleCleanup(ctx, db, now);
    return json({ ok: true, version: report.v });
  } catch (err) {
    // fail-quiet：D1 抖一下不该让用户看到「上报失败」的二次伤害
    console.error('[report] failed to persist', err instanceof Error ? err.message : err);
    return json({ ok: false, error: 'internal' });
  }
};

/** 90 天明细清理：约每 100 次上报做一次（`waitUntil` 不拖慢响应）。 */
function scheduleCleanup(ctx: Ctx, db: ReportDb, now: number): void {
  if (!shouldCleanup()) return;
  const cutoff = now - REPORT_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const task = db
    .prepare(CLEANUP_SQL)
    .bind(cutoff)
    .run()
    .catch(() => undefined);
  if (ctx.waitUntil) ctx.waitUntil(task);
}
