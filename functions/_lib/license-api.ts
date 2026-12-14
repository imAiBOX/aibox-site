// License 的 D1 / HTTP 胶水层（与纯逻辑 `license.ts` 分开：这里只有 SQL 与响应封装）。
//
// 为什么单独一层：纯判定（`license.ts`）必须能离线复算；凡是碰 D1、读请求头、拼响应的
// 都放这里，这样离线测试只测判定，不会因为「换了个假数据库」就把判定测成另一回事。
//
// fail-quiet 的硬约束：**任何失败都回 200 `{ok:false, reason}`，绝不 5xx。**
// 桌面客户端遇到 5xx 会把这个请求当成「网络抖动」反复重试（还会带着退避计时器弹提示），
// 而这里的所有失败对用户来说都是可以立刻给出答案的（码无效 / 已被使用 / 太频繁）。
//
// 额度纪律：限速用 D1 小时桶（一小时一行），不用 KV（KV 免费只有 1000 写/日）。
import {
  LICENSE_MAX_BODY_BYTES,
  RATE_SQL,
  clientIp,
  hashKey,
  hourBucket,
  isRateLimited,
  rateKeys,
  type CodeRow,
  type DeviceRow,
  type LicenseFailReason,
} from './license.ts';
import { issueLicenseToken } from './license-token.ts';
import type { FetchLike } from './aipay.ts';
import type { OrderFailReason } from './license-orders.ts';

/** 只用到的最小 D1 接口（离线测试注入假对象）。 */
export interface LicenseStatement {
  bind(...params: unknown[]): LicenseStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
}

export interface LicenseDb {
  prepare(sql: string): LicenseStatement;
}

/**
 * Worker 绑定的全集（本仓 license 相关接口共用）。
 *
 * - `LICENSE_SIGNING_KEY`：Ed25519 私钥 seed（base64url 32 字节）——令牌签名，**不做任何回显**。
 * - `CFG_ENC_KEY`：配置加密 secret（支付 key/回调密钥的 AES-GCM 派生源）。
 * - `AIPAY_FETCH`：**仅测试注入**的 fetch，生产不存在这个绑定（用全局 `fetch`）。
 *   留这个口子是为了让「aipay 超时 / 401 / 坏 JSON」能被离线测出来，而不是靠线上偶遇。
 */
export type Env = {
  TELEMETRY_DB?: LicenseDb;
  LICENSE_SIGNING_KEY?: string;
  CFG_ENC_KEY?: string;
  AIPAY_FETCH?: FetchLike;
};

/** `cache-control: no-store`——激活状态一秒都不能被缓存（吊销后用户会继续「有效」）。 */
export const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*', // 桌面端跨域调用
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

/** 失败响应：形状统一，客户端只需要看 `reason`。 */
export function fail(reason: LicenseFailReason | OrderFailReason): Response {
  return json({ ok: false, reason });
}

/** 读请求体 JSON（有大小上限；坏 JSON / 超限都当 null，由调用方回 `bad-request`）。 */
export async function readJsonBody(request: Request): Promise<unknown | null> {
  let text: string;
  try {
    text = await request.text();
  } catch {
    return null;
  }
  if (text.length > LICENSE_MAX_BODY_BYTES) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// 成功体（三个接口共用）：码 + 设备前缀 + **签名令牌**
// ---------------------------------------------------------------------------

/**
 * 签发令牌并拼成功体。
 *
 * 为什么三个接口都要签发：客户端只信**服务端签名的票**（规格 §2）。没有令牌的成功响应
 * 等于让客户端只能信本地文件，那本次改动就白做了。所以「签不出令牌」= `unavailable`，
 * 即使库里的事实是对的（宁可让用户重试一次，也不要给一个客户端无法验证的「成功」）。
 *
 * 返回 null = 未配置签名密钥 / 签名抛错，调用方回 `unavailable`。
 */
export async function activeBody(
  env: Env,
  args: {
    code: string;
    deviceHash: string;
    activatedAt: number;
    nowMs: number;
    includeDeviceHash?: boolean;
    /** 这条码的附加文本（抽奖号之类）。**不进令牌**：运营改内容不用等用户换票。 */
    payload?: string;
    /** 码的到期时间（epoch ms；0 = 不限期）。令牌 exp 不会签得比它更晚。 */
    codeExpiresAt?: number;
  },
): Promise<Record<string, unknown> | null> {
  const issued = await issueLicenseToken(env, {
    code: args.code,
    deviceHash: args.deviceHash,
    nowMs: args.nowMs,
    codeExpiresAt: args.codeExpiresAt ?? 0,
  });
  if (!issued) return null;
  const body: Record<string, unknown> = {
    ok: true,
    status: 'active',
    code: args.code,
    codeTail: args.code.slice(-4),
    deviceHashPrefix: args.deviceHash.slice(0, 8),
    activatedAt: args.activatedAt || 0,
    expiresAt: issued.expiresAt,
    token: issued.token,
    // 老客户端不认识这个字段，忽略即可；新客户端没有内容时拿到空串（不是 undefined，少一个分支）
    payload: typeof args.payload === 'string' ? args.payload : '',
    // 码的到期时间（0 = 不限期）。客户端据此显示「有效期至 …」，不自己算
    codeExpiresAt: args.codeExpiresAt && args.codeExpiresAt > 0 ? args.codeExpiresAt : 0,
  };
  // 老字段（激活接口历史上有 deviceHash）：保留一个版本，避免旧客户端突然拿不到
  if (args.includeDeviceHash) body.deviceHash = args.deviceHash;
  return body;
}

// ---------------------------------------------------------------------------
// 读
// ---------------------------------------------------------------------------

// 注意顺序：`payload` 列由 `scripts/license-payload-migration.sql` 加上，**迁移必须跑在部署之前**。
// 列不存在时这条 SELECT 会直接报错（D1 没有 `COALESCE` 能救的语法），激活会整体失败——
// 这个失败是吵闹的、而不是静默的，故意如此：宁可立即回滚，也不要让「激活成功但没内容」上线。
const READ_CODE_SQL =
  'SELECT code, status, device_hash, activated_at, payload, expires_at FROM license_codes WHERE code = ?';
const READ_DEVICE_SQL = 'SELECT device_hash, code, activated_at FROM license_devices WHERE device_hash = ?';

export async function readCodeRow(db: LicenseDb, code: string): Promise<CodeRow | null> {
  const row = await db.prepare(READ_CODE_SQL).bind(code).first<CodeRow>();
  if (!row) return null;
  // 库里字段不可信（手工改过库 / 迁移期遗留）→ 归一化成判定能吃的形状
  return {
    code: String(row.code ?? code),
    status: String(row.status ?? ''),
    device_hash: String(row.device_hash ?? ''),
    activated_at: Number(row.activated_at ?? 0) || 0,
    // 假 db/旧库可能没有这一列 → 空串，绝不把 undefined 传到响应里
    payload: typeof row.payload === 'string' ? row.payload : '',
    // 同上：0 = 不限期（产品默认）
    expires_at: Number(row.expires_at ?? 0) || 0,
  };
}

export async function readDeviceRow(db: LicenseDb, deviceHash: string): Promise<DeviceRow | null> {
  const row = await db.prepare(READ_DEVICE_SQL).bind(deviceHash).first<DeviceRow>();
  if (!row) return null;
  return {
    device_hash: String(row.device_hash ?? deviceHash),
    code: String(row.code ?? ''),
    activated_at: Number(row.activated_at ?? 0) || 0,
  };
}

// ---------------------------------------------------------------------------
// 限速
// ---------------------------------------------------------------------------

/**
 * 逐桶自增并读回（一条 SQL 一步，成本 1 行写）。
 * 设备桶先算：同一台机器刷接口时不该再消耗 IP 桶的额度。
 */
export async function enforceRateLimit(
  db: LicenseDb,
  deviceHash: string,
  request: Request,
  nowMs: number,
): Promise<LicenseFailReason | null> {
  const ipHash = await hashKey(clientIp(request));
  const bucket = hourBucket(nowMs);
  for (const { key, limit } of rateKeys(deviceHash, ipHash)) {
    const row = await db.prepare(RATE_SQL).bind(key, bucket).first<{ count?: unknown }>();
    if (isRateLimited(row?.count, limit)) return 'rate-limited';
  }
  return null;
}

// ---------------------------------------------------------------------------
// 写（只出现在激活路径）
// ---------------------------------------------------------------------------

/**
 * 码置 active —— **条件写**（`AND status = 'unused'`）。这是并发下的真正裁判：
 * 两个人同时拿同一个码激活，只有一个能把 `status` 从 unused 改成 active（返回 changes=1）。
 */
const ACTIVATE_CODE_SQL = `UPDATE license_codes
SET status = 'active', device_hash = ?, activated_at = ?, updated_at = ?
WHERE code = ? AND status = 'unused'`;

/**
 * 设备行 upsert。
 * `WHERE license_devices.code = excluded.code` 是第二道闸：同设备已绑**别的**码时拒绝覆盖
 * （返回 changes=0），把「一台设备同时只认一个码」交给存储层守住，而不只靠判定。
 */
const UPSERT_DEVICE_SQL = `INSERT INTO license_devices (device_hash, code, os, app_version, activated_at, last_seen_at)
VALUES (?, ?, ?, ?, ?, ?)
ON CONFLICT(device_hash) DO UPDATE SET
  code = excluded.code,
  os = excluded.os,
  app_version = excluded.app_version,
  activated_at = excluded.activated_at,
  last_seen_at = excluded.last_seen_at
WHERE license_devices.code = excluded.code`;

/** 补偿：设备写失败时把码退回未使用（只在罕见并发下走一次）。 */
const REVERT_CODE_SQL = `UPDATE license_codes
SET status = 'unused', device_hash = '', activated_at = 0, updated_at = ?
WHERE code = ? AND device_hash = ?`;

/** D1 `run()` 的受影响行数（workerd 返回 `{meta:{changes}}`；假对象同样）。 */
export function changesOf(result: unknown): number {
  const meta = (result as { meta?: { changes?: unknown } } | null)?.meta;
  const n = Number(meta?.changes ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export interface ActivateWrite {
  code: string;
  deviceHash: string;
  os: string;
  appVersion: string;
  nowMs: number;
}

/**
 * 落库：先改码、再写设备（顺序有讲究）。
 *
 * 为什么是这个顺序：码是「有价值的资源」，设备行只是它的索引。
 * 先写设备再改码，一旦码在并发中已被别人抢走，就会留下一条指向不存在绑定的设备行
 * （那台机器之后会被判定成 `device-already-active`，救不回来，只能人工清库）。
 * 反过来：码改动失败 → 一行都没写，直接回 `code-used`；码改成功而设备行被拒（同设备有别的码，
 * 只在并发窗口里可能）→ 补偿把码退回未使用，回 `device-already-active`。
 *
 * 返回 null = 成功；返回 reason = 已回滚/未写入的失败原因。
 */
export async function writeActivation(db: LicenseDb, w: ActivateWrite): Promise<LicenseFailReason | null> {
  const activated = changesOf(
    await db
      .prepare(ACTIVATE_CODE_SQL)
      .bind(w.deviceHash, w.nowMs, w.nowMs, w.code)
      .run(),
  );
  if (activated !== 1) return 'code-used';

  const bound = changesOf(
    await db
      .prepare(UPSERT_DEVICE_SQL)
      .bind(w.deviceHash, w.code, w.os, w.appVersion, w.nowMs, w.nowMs)
      .run(),
  );
  if (bound !== 1) {
    // 补偿：把刚才借出去的码放回去（`AND device_hash = ?` 保证只回滚自己这一手）
    await db.prepare(REVERT_CODE_SQL).bind(w.nowMs, w.code, w.deviceHash).run();
    return 'device-already-active';
  }
  return null;
}
