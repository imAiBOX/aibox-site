// POST /api/license/from-relay —— 用**兑换码**换来的会员资格发一张授权令牌（v0.1.67 起）。
//
// 背景：兑换码（`ABX-…`）本身不是激活码（8 位）。用户拿兑换码在客户端激活时，客户端先走
// 上游 `POST /p/v1/activate` 把积分兑到这台设备（`device.id`），成功后再来这里换授权：
// **一次操作 = 积分到账 + 本机已启用**，用户不用再找第二个码。
//
// 信任链（2026-12-19 加固：不再信任客户端台账 / `relay_devices`）：
// 1. 客户端给的是 `deviceId`（UUIDv4，上游 fixture）+ `deviceHash`（硬件指纹哈希）+
//    `codeProof = sha256(紧凑大写兑换码)`（只交摘要，不交明文码 / 上游凭证）；
// 2. 站点只认运维导入的 `relay_redeem_codes` 摘要：存在这张码且（未绑定或已绑定到本设备 HMAC）；
//    一张码最多绑定一台设备。没有真实码的摘要（或别人的码）拿不到授权；
// 3. `relay_license_claims` 是该设备的**一次性领取记录**：一设备只能换一张授权，
//    且绑定第一次领取时那个 `deviceHash`（换机后的授权按激活码流程单独处理；积分迁移另按迁移码规则）。
//
// 为什么不要求客户端上传上游 `device_token`：站点不接触任何 bearer 凭证（避免我方成为盗刷面）；
// 摘要证明来自真实交付的码，熵足够（≥100 bit），且只用于一次性授权领取。
//
// 失败语义与其它 license 接口一致：**一律 200 + `{ok:false, reason}`**，绝不 5xx。
import { isDeviceId, deviceHmac, type RelayEnv } from '../../_lib/relay-config.ts';
import { claimCodeProof, normalizeCodeProof } from '../../_lib/redeem-proof.ts';
import { isVersionBlocked, readLicenseConfig } from '../../_lib/license-config.ts';
import {
  APP_VERSION_MAX,
  OS_MAX,
  cleanText,
  isCodeExpired,
  normalizeDeviceHash,
  type LicenseFailReason,
} from '../../_lib/license.ts';
import {
  JSON_HEADERS,
  activeBody,
  changesOf,
  enforceRateLimit,
  fail,
  json,
  readCodeRow,
  readJsonBody,
  writeActivation,
  type Env,
  type LicenseDb,
} from '../../_lib/license-api.ts';
import { mintCodes } from '../../_lib/license-orders-api.ts';

type ClaimEnv = Env & RelayEnv;

/** 该设备已经领取过的那张授权（一设备一行）。 */
interface ClaimRow {
  device_hmac: string;
  device_hash: string;
  code: string;
  issued_at: number;
}

const READ_CLAIM_SQL =
  'SELECT device_hmac, device_hash, code, issued_at FROM relay_license_claims WHERE device_hmac = ?';

/** `ON CONFLICT DO NOTHING`：并发下只有一个请求能占住这一行（主键就是裁判）。 */
const INSERT_CLAIM_SQL =
  'INSERT INTO relay_license_claims (device_hmac, device_hash, code, issued_at) ' +
  'VALUES (?, ?, ?, ?) ON CONFLICT(device_hmac) DO NOTHING';

/** 领失败时的清理（码作废、claim 撤回）：宁可让用户重试，也不要留下「领了一半」的行。 */
const DELETE_CLAIM_SQL = 'DELETE FROM relay_license_claims WHERE device_hmac = ? AND code = ?';
const DELETE_UNUSED_CODE_SQL = "DELETE FROM license_codes WHERE code = ? AND status = 'unused'";

interface ClaimRequest {
  deviceId: string;
  deviceHash: string;
  os: string;
  appVersion: string;
  codeProof: string;
}

function parseClaim(body: unknown):
  | { ok: true; value: ClaimRequest }
  | { ok: false; reason: LicenseFailReason } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, reason: 'bad-request' };
  const o = body as Record<string, unknown>;
  if (!isDeviceId(o.deviceId)) return { ok: false, reason: 'bad-request' };
  const deviceHash = normalizeDeviceHash(o.deviceHash);
  if (!deviceHash) return { ok: false, reason: 'bad-request' };
  const codeProof = normalizeCodeProof(o.codeProof);
  // 旧客户端/缺证明统一按 not-bound（不透露摘要是否存在；客户端文案是「这台设备还没有兑换记录」）
  if (!codeProof) return { ok: false, reason: 'not-bound' };
  return {
    ok: true,
    value: {
      deviceId: String(o.deviceId).trim(),
      deviceHash,
      os: cleanText(o.os, OS_MAX),
      appVersion: cleanText(o.appVersion, APP_VERSION_MAX),
      codeProof,
    },
  };
}

async function readClaim(db: LicenseDb, hmac: string): Promise<ClaimRow | null> {
  const row = await db.prepare(READ_CLAIM_SQL).bind(hmac).first<ClaimRow>();
  if (!row) return null;
  return {
    device_hmac: String(row.device_hmac ?? hmac),
    device_hash: String(row.device_hash ?? ''),
    code: String(row.code ?? ''),
    issued_at: Number(row.issued_at ?? 0) || 0,
  };
}

/**
 * 同一台设备的重复领取（换客户端版本、重试、重装）：**幂等成功**，不再发新码。
 *
 * 与 `activate` 的幂等口径一致：同设备同码 → 成功、不写库。这里顺带把令牌按当前策略
 * 重新签一次（滚动续期），不会消耗任何码/额度。
 */
async function claimBody(env: Env, claim: ClaimRow, nowMs: number) {
  const codeRow = await readCodeRow(env.TELEMETRY_DB!, claim.code);
  if (!codeRow || codeRow.device_hash !== claim.device_hash) return fail('unavailable');
  if (isCodeExpired(codeRow, nowMs)) return fail('expired');
  const body = await activeBody(env, {
    code: claim.code,
    deviceHash: claim.device_hash,
    activatedAt: claim.issued_at || nowMs,
    nowMs,
    includeDeviceHash: true,
    payload: codeRow.payload,
    codeExpiresAt: codeRow.expires_at ?? 0,
  });
  return body ? json(body) : fail('unavailable');
}

export const onRequest: PagesFunction<ClaimEnv> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, reason: 'bad-request' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) return fail('unavailable');

  const parsed = parseClaim(await readJsonBody(request));
  if (!parsed.ok) return fail(parsed.reason);
  const { deviceId, deviceHash, os, appVersion, codeProof } = parsed.value;

  const now = Date.now();
  try {
    const config = await readLicenseConfig(db, env, now);
    if (isVersionBlocked(appVersion, config.minVersion)) return fail('update-required');
    // 限速与激活共用一个桶（同设备每小时 10 次 / 同 IP 30 次）：这个接口一次会写两行，更要算。
    const limited = await enforceRateLimit(db, deviceHash, request, now);
    if (limited) return fail(limited);

    const hmac = await deviceHmac(deviceId, env.RELAY_ID_KEY);
    // 没配 RELAY_ID_KEY：算不出 hmac，也就无法判断「这台设备到底兑换过没有」→ 宁可拒绝。
    if (!hmac) return fail('unavailable');

    // 授权只认兑换码摘要绑定到本设备（不再信任 `relay_devices` 的可自助上报行）
    const proof = await claimCodeProof(db, codeProof, hmac, now);
    if (!proof.ok) return fail('not-bound');

    const existing = await readClaim(db, hmac);
    if (existing) {
      // 这台兑换设备已经领过授权：同一个指纹 → 幂等续票；换了指纹 → 拒绝。
      // （一个兑换来的会员资格只对应一台机器；换机涉及授权与积分两条独立规则，不能靠再点一次换走。）
      if (existing.device_hash !== deviceHash) return fail('device-already-active');
      return await claimBody(env, existing, now);
    }

    // 铸一个 8 位码（批次 `relay`：后台导出/统计一眼能分清「兑换来的」与「卖的」）
    const codes = await mintCodes(db, { count: 1, batch: 'relay', note: 'redeem', nowMs: now });
    const code = codes[0];
    if (!code) return fail('unavailable');

    const inserted = changesOf(await db.prepare(INSERT_CLAIM_SQL).bind(hmac, deviceHash, code, now).run());
    if (inserted === 0) {
      // 并发：另一个请求刚占住这台设备的领取行。把我们多铸的码删掉，按对方的结果走。
      await db.prepare(DELETE_UNUSED_CODE_SQL).bind(code).run();
      const raced = await readClaim(db, hmac);
      if (!raced) return fail('unavailable');
      if (raced.device_hash !== deviceHash) return fail('device-already-active');
      return await claimBody(env, raced, now);
    }

    // 先占 claim 再绑定：绑定失败就把 claim 与码都撤掉（不会留下「领了一半」的行）
    const error = await writeActivation(db, { code, deviceHash, os, appVersion, nowMs: now });
    if (error) {
      await db.prepare(DELETE_CLAIM_SQL).bind(hmac, code).run();
      await db.prepare(DELETE_UNUSED_CODE_SQL).bind(code).run();
      return fail(error);
    }

    const body = await activeBody(env, {
      code,
      deviceHash,
      activatedAt: now,
      nowMs: now,
      includeDeviceHash: true,
      payload: '',
      codeExpiresAt: 0,
    });
    return body ? json(body) : fail('unavailable');
  } catch {
    return fail('unavailable');
  }
};
