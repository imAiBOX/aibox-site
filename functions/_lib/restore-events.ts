// Restore event helpers（离线 node --test 可测的纯逻辑层）——匿名还原事件计数。
// 职责边界：事件码枚举 + 请求解析 + 按日聚合/写预算，Pages Function 只做薄胶水。
//
// 隐私红线（与 stats 的零 PII 纪律一致）：
// - 持久层只存「日期 → 事件码计数」：键 `restore:<YYYY-MM-DD>`，值 `{total, codes}`；
// - **不存** IP、UA、请求头、路径、用户标识；appId 只做入站白名单校验（registry
//   应用 id），**不落任何持久键**；
// - GET 只回聚合计数（total + 各事件码次数），无明细可回。
//
// 写入预算：Workers KV 免费层约 1,000 写/日（账户级，与 stats 的 flush 共用）。
// 本端点 1 次成功 POST = 1 次 KV put，当日 `total` 即已执行写次数的持久近似
// （KV 最终一致，极端并发下可能略超——量级由硬上限兜底）。超限返回 429 不写。
import { KNOWN_APPS } from './stats.ts';

/**
 * 允许上报的事件码枚举（站点白名单）。
 *
 * 与 app 侧两处真源保持一致（app 仓不改，站点独立登记）：
 * - 历史上报模块 KNOWN_CODES：ok + 12 个 RESTORE_* 码；
 * - 当前主干新增：RESTORE_RECEIPT_MISMATCH / RESTORE_RECEIPT_REQUIRED /
 *   RESTORE_AUTOMATIC_PAUSED（自动还原暂停态诊断码）。
 * 新增还原错误码时必须同步这里，否则客户端上报会被 400 拒绝。
 */
export const KNOWN_EVENT_CODES: Set<string> = new Set([
  'ok',
  'RESTORE_NO_MANIFEST',
  'RESTORE_HOME_MISMATCH',
  'RESTORE_TOO_LARGE',
  'RESTORE_MANIFEST_TOO_LARGE',
  'RESTORE_APP_MISMATCH',
  'RESTORE_NO_WHITELIST',
  'RESTORE_TARGET_NOT_ALLOWED',
  'RESTORE_BAD_BACKUP_DIR',
  'RESTORE_BACKUP_TOO_OLD',
  'RESTORE_REGISTRY_UNVERIFIED',
  'RESTORE_UNSUPPORTED',
  'RESTORE_PLAN_CHANGED',
  'RESTORE_RECEIPT_MISMATCH',
  'RESTORE_RECEIPT_REQUIRED',
  'RESTORE_AUTOMATIC_PAUSED',
]);

/** 单日 KV 写硬上限（1 成功 POST = 1 put；与 stats 预算同处 1,000 写/日账户上限）。 */
export const RESTORE_DAILY_WRITE_LIMIT = 200;
/** 每日聚合键 TTL：7 天（聚合检查只看昨日，保留一周足够回溯）。 */
export const RESTORE_TTL_SECONDS = 7 * 86400;
/** 请求体大小上限（历史上报体仅 `{"code","appId"}` ≈ 60B；1KB 足够且防垃圾）。 */
export const RESTORE_MAX_BODY_BYTES = 1024;

/** KV 最小接口（结构兼容 Cloudflare KVNamespace；离线测试注入假 store）。 */
export interface RestoreStore {
  get(key: string, type: 'json'): Promise<unknown>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

/** 单日聚合值：总次数 + 各事件码计数（持久层唯一形态）。 */
export interface DayCounts {
  total: number;
  codes: Record<string, number>;
}

const EMPTY_DAY: DayCounts = { total: 0, codes: {} };

/** 按日 KV 键（日期分片；7 天 TTL 见 RESTORE_TTL_SECONDS）。 */
export function dayKey(date: string): string {
  return `restore:${date}`;
}

/** `YYYY-MM-DD` 严格校验（GET ?date= 入参）：格式 + 月 01-12 + 日 01-31。 */
export function isDayString(s: unknown): s is string {
  if (typeof s !== 'string' || !/^(\d{4})-(\d{2})-(\d{2})$/.test(s)) return false;
  const month = Number(s.slice(5, 7));
  const day = Number(s.slice(8, 10));
  return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

/** 当前 UTC 日期（聚合按 UTC 日界，与 usage-check 的窗口一致）。 */
export function todayUTC(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** 解析 POST body：白名单 appId + 事件码枚举，否则 null（→ HTTP 400）。 */
export function parseRestoreEvent(body: unknown): { appId: string; code: string } | null {
  if (!body || typeof body !== 'object') return null;
  const o = body as { appId?: unknown; code?: unknown; eventCode?: unknown };
  const appId = typeof o.appId === 'string' ? o.appId : '';
  if (!KNOWN_APPS.has(appId)) return null;
  // `code` 为历史上报字段名；`eventCode` 为等价别名，二者任一命中即可。
  const code = typeof o.code === 'string' ? o.code : typeof o.eventCode === 'string' ? o.eventCode : '';
  if (!KNOWN_EVENT_CODES.has(code)) return null;
  return { appId, code };
}

function sanitizeDay(raw: unknown): DayCounts {
  if (!raw || typeof raw !== 'object') return { ...EMPTY_DAY, codes: {} };
  const o = raw as { total?: unknown; codes?: unknown };
  const total = typeof o.total === 'number' && Number.isFinite(o.total) && o.total >= 0 ? Math.floor(o.total) : 0;
  const codes: Record<string, number> = {};
  if (o.codes && typeof o.codes === 'object') {
    for (const [k, v] of Object.entries(o.codes as Record<string, unknown>)) {
      if (KNOWN_EVENT_CODES.has(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        codes[k] = Math.floor(v);
      }
    }
  }
  return { total, codes };
}

/**
 * 读单日聚合。键不存在 → `{total:0, codes:{}}`（dormant 是正常态，不是错误）。
 * KV 读故障**向上抛**——调用方据此 503，绝不把故障当 0 写入而破坏预算检查。
 */
export async function readRestoreDay(store: RestoreStore, date: string): Promise<DayCounts> {
  const raw = await store.get(dayKey(date), 'json');
  if (raw === null || raw === undefined) return { total: 0, codes: {} };
  return sanitizeDay(raw);
}

/** 记一次事件：预算检查 → read-modify-write（带 7 天 TTL）。 */
export type RecordResult = 'ok' | 'over-budget' | 'store-error';

export async function recordRestoreEvent(
  store: RestoreStore | undefined,
  date: string,
  code: string,
): Promise<RecordResult> {
  if (!store) return 'store-error';
  let current: DayCounts;
  try {
    current = await readRestoreDay(store, date);
  } catch {
    return 'store-error'; // 读不到预算状态就不写：硬上限优先于计数完整性
  }
  if (current.total >= RESTORE_DAILY_WRITE_LIMIT) return 'over-budget';
  const next: DayCounts = {
    total: current.total + 1,
    codes: { ...current.codes, [code]: (current.codes[code] ?? 0) + 1 },
  };
  try {
    await store.put(dayKey(date), JSON.stringify(next), { expirationTtl: RESTORE_TTL_SECONDS });
  } catch {
    return 'store-error';
  }
  return 'ok';
}
