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
// - 一张码只绑一台设备；同一设备可绑多张码（累计兑换），但授权领取仍是一设备一张。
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

export type CodeProofReason = 'not-found' | 'code-used' | 'unavailable';
export type CodeProofResult = { ok: true } | { ok: false; reason: CodeProofReason };

/**
 * 原子绑定/校验：`code_hash` 必须已由运维导入；空属主 → 绑定到 `deviceHmac`；
 * 已有属主 → 必须是同一台设备才放行，否则 `code-used`（不回显属主是谁）。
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
    const row = await db
      .prepare('SELECT device_hmac FROM relay_redeem_codes WHERE code_hash = ?')
      .bind(proof)
      .first<{ device_hmac?: unknown }>();
    if (!row) return { ok: false, reason: 'not-found' };
    const owner = typeof row.device_hmac === 'string' ? row.device_hmac : '';
    if (owner) return owner === deviceHmac ? { ok: true } : { ok: false, reason: 'code-used' };

    const res = await db
      .prepare(
        "UPDATE relay_redeem_codes SET device_hmac = ?, claimed_at = ? " +
          "WHERE code_hash = ? AND (device_hmac = '' OR device_hmac IS NULL)",
      )
      .bind(deviceHmac, nowMs, proof)
      .run();
    if (changesOf(res) > 0) return { ok: true };

    // 并发：另一个请求刚占住同一张码；只有同设备才算幂等成功
    const raced = await db
      .prepare('SELECT device_hmac FROM relay_redeem_codes WHERE code_hash = ?')
      .bind(proof)
      .first<{ device_hmac?: unknown }>();
    if (raced && raced.device_hmac === deviceHmac) return { ok: true };
    return { ok: false, reason: 'code-used' };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
