// 兑换码「持有证明」的校验（只收 SHA-256 摘要，绝不收明文码 / 上游凭证）。
//
// 为什么是摘要：
// - 码是用户支付凭证，按既有红线**不进我方服务器**；
// - 运维把上游交付 CSV 里的码只做 `sha256(紧凑大写)` 后写入 `relay_redeem_codes`；
// - 客户端兑换成功后把同一个摘要交给 `/api/relay/register` 与 `/api/license/from-relay`；
// - 服务端只比对摘要，并用条件 UPDATE 把一张码最多绑定到一台设备（`device_hmac`）。
//
// 安全边界：
// - 拿到码（或已导入的摘要）才能绑定；偷不到码无法凭空造出有效摘要（码熵 ≥100 bit）。
// - 一张码只绑一台设备；同一设备可绑多个**不同批次**的码（累计兑换），但**同一批次每台设备最多 1 张**；授权领取仍是一设备一张。
// - 我方数据库/日志/响应里都不出现明文兑换码，也不持有 `device_token`。

import { changesOf, type LicenseDb } from './license-api.ts';

export const CODE_PROOF_RE = /^[0-9a-f]{64}$/;

/** 归一化客户端/导入侧传入的摘要：只接受 64 位小写 hex；其余一律空串。 */
export function normalizeCodeProof(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const s = raw.trim().toLowerCase();
  return CODE_PROOF_RE.test(s) ? s : '';
}

/** 码的紧凑串（与客户端/上游的「紧凑串」口径一致：去空白/横线/下划线 + 大写）。 */
export function compactRedeemCode(raw: unknown): string {
  return typeof raw === 'string' ? raw.toUpperCase().replace(/[\s\-_]+/g, '') : '';
}

export type CodeProofReason = 'not-found' | 'code-used' | 'batch-used' | 'unavailable';
export type CodeProofResult = { ok: true } | { ok: false; reason: CodeProofReason };

/**
 * 原子绑定/校验：`code_hash` 必须已由运维导入；空属主 → 绑定到 `deviceHmac`；
 * 已有属主 → 必须是同一台设备才放行，否则 `code-used`（不回显属主是谁）。
 */
const READ_PROOF_SQL = 'SELECT device_hmac, batch FROM relay_redeem_codes WHERE code_hash = ?';
const OTHER_IN_BATCH_SQL =
  'SELECT 1 AS x FROM relay_redeem_codes WHERE batch = ? AND device_hmac = ? AND code_hash <> ? LIMIT 1';

interface ProofRow {
  device_hmac?: unknown;
  batch?: unknown;
}

async function readProofRow(db: LicenseDb, proof: string): Promise<ProofRow | null> {
  return db.prepare(READ_PROOF_SQL).bind(proof).first<ProofRow>();
}

async function batchConflict(db: LicenseDb, batch: string, deviceHmac: string, proof: string): Promise<boolean> {
  if (!batch) return false;
  const row = await db
    .prepare(OTHER_IN_BATCH_SQL)
    .bind(batch, deviceHmac, proof)
    .first<{ x?: unknown }>();
  return Boolean(row?.x);
}

/**
 * 兑换前预检（只读，不绑定）：给官方客户端在真正调用上游 `/p/v1/activate` 之前用。
 *
 * 规则与 `claimCodeProof` 保持一致：
 * - 码不存在 → not-found（未导入的码：客户端放行，保持原有「上游可兑、领授权 not-bound」路径）；
 * - 已绑定别的设备 → code-used；
 * - 已绑定本设备 → ok（幂等重试同一张码）；
 * - 未绑定但同一批次这台设备已经绑过另一张 → **batch-used**（批次限制：每台设备每批最多一张）。
 */
export async function checkCodeProofForDevice(
  db: LicenseDb,
  codeProof: string,
  deviceHmac: string,
): Promise<CodeProofResult> {
  const proof = normalizeCodeProof(codeProof);
  if (!proof || !deviceHmac) return { ok: false, reason: 'not-found' };
  try {
    const row = await readProofRow(db, proof);
    if (!row) return { ok: false, reason: 'not-found' };
    const owner = typeof row.device_hmac === 'string' ? row.device_hmac : '';
    if (owner) return owner === deviceHmac ? { ok: true } : { ok: false, reason: 'code-used' };
    const batch = typeof row.batch === 'string' ? row.batch.trim() : '';
    if (await batchConflict(db, batch, deviceHmac, proof)) return { ok: false, reason: 'batch-used' };
    return { ok: true };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

const BIND_PROOF_SQL =
  'UPDATE relay_redeem_codes SET device_hmac = ?, claimed_at = ? ' +
  "WHERE code_hash = ? AND (device_hmac = '' OR device_hmac IS NULL) " +
  "AND (? = '' OR NOT EXISTS (SELECT 1 FROM relay_redeem_codes r2 WHERE r2.batch = ? AND r2.device_hmac = ? AND r2.code_hash <> ?))";

/**
 * 原子绑定/校验：`code_hash` 必须已由运维导入；空属主 → 绑定到 `deviceHmac`；
 * 已有属主 → 必须是同一台设备才放行，否则 `code-used`（不回显属主是谁）。
 * **批次限制**：同一批次（`batch` 非空）一台设备最多绑定一张；并发下由条件 UPDATE 的
 * NOT EXISTS 子查询保证（单条语句内判 + 写，D1 串行执行）。
 */
export async function claimCodeProof(
  db: LicenseDb,
  codeProof: string,
  deviceHmac: string,
  nowMs: number,
): Promise<CodeProofResult> {
  const proof = normalizeCodeProof(codeProof);
  if (!proof || !deviceHmac) return { ok: false, reason: 'not-found' };
  try {
    const row = await readProofRow(db, proof);
    if (!row) return { ok: false, reason: 'not-found' };
    const owner = typeof row.device_hmac === 'string' ? row.device_hmac : '';
    if (owner) return owner === deviceHmac ? { ok: true } : { ok: false, reason: 'code-used' };
    const batch = typeof row.batch === 'string' ? row.batch.trim() : '';
    if (await batchConflict(db, batch, deviceHmac, proof)) return { ok: false, reason: 'batch-used' };

    const res = await db
      .prepare(BIND_PROOF_SQL)
      .bind(deviceHmac, nowMs, proof, batch, batch, deviceHmac, proof)
      .run();
    if (changesOf(res) > 0) return { ok: true };

    // 并发：另一个请求刚占住同一张码 / 同批次另一张码；按库里的现状给准确原因
    const raced = await checkCodeProofForDevice(db, proof, deviceHmac);
    if (raced.ok) return { ok: true };
    if (raced.reason === 'not-found' || raced.reason === 'unavailable') return { ok: false, reason: 'code-used' };
    return { ok: false, reason: raced.reason };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
