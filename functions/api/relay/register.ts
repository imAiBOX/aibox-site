// POST /api/relay/register —— 客户端激活成功后回一条「我通了」（规格 SSOT v6 §3）。
//
// 这是后台唯一能看到「谁在用积分、还剩多少」的入口（推理流量本身 0 经过我们）。
//
// 三条纪律：
// 1. **只存 HMAC**：请求里带明文 `deviceId`（uuid v4），落库前换成
//    `HMAC-SHA256(RELAY_ID_KEY, deviceId)` 前 32 hex。库里没有明文设备号，
//    也没有任何上游凭证（`device_token` 永远只在用户机器的 OS 安全存储里）。
// 2. **一律 200**：这是「顺便上报」，客户端没有责任，也不该因为我们抽风而挡住用户。
//    没配 `RELAY_ID_KEY` → `ok:false, dropped:true`（宁可不存，也不存明文）。
// 3. **不做限速依赖**：这里只写一行 upsert；真正的额度控制在上游。
import { JSON_HEADERS, json, readJsonBody, type Env } from '../../_lib/license-api.ts';
import { deviceHmac, isDeviceId, readRelayConfig, type RelayEnv } from '../../_lib/relay-config.ts';

type RegisterEnv = Env & RelayEnv;

const HEADERS: Record<string, string> = {
  ...JSON_HEADERS,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/** 单次上报允许的最大积分（超过就是脏数据：$10 万档不现实，宁可不写）。 */
const MAX_CREDITS = 100_000_000_000;

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function num(v: unknown, fallback = 0): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) && n >= 0 && n <= MAX_CREDITS ? Math.floor(n) : fallback;
}

export const onRequest: PagesFunction<RegisterEnv> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, reason: 'bad-request' }), { status: 405, headers: HEADERS });
  }

  const body = await readJsonBody(request);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return new Response(JSON.stringify({ ok: false, reason: 'bad-request' }), { status: 400, headers: HEADERS });
  }
  const o = body as Record<string, unknown>;
  const deviceId = typeof o.deviceId === 'string' ? o.deviceId.trim() : '';
  if (!isDeviceId(deviceId)) {
    return new Response(JSON.stringify({ ok: false, reason: 'bad-request' }), { status: 400, headers: HEADERS });
  }

  const db = env.TELEMETRY_DB;
  if (!db) return json({ ok: false, dropped: true });

  const hmac = await deviceHmac(deviceId, env.RELAY_ID_KEY);
  if (!hmac) {
    // 没配 key：**不写库**（宁可丢掉这次上报，也不落可逆的标识）。
    return json({ ok: false, dropped: true });
  }

  const config = await readRelayConfig(db, env);
  const nowMs = Date.now();
  const credits = num(o.credits);
  const expiresAt = num(o.expiresAt);
  const clientVersion = str(o.clientVersion, 32);
  const os = str(o.os, 16);
  const migrated = o.migrated === true;

  try {
    await db
      .prepare(
        `INSERT INTO relay_devices
           (device_hmac, channel, activated_at, server_seen_at, last_balance, last_balance_at,
            credits_expires_at, client_version, os, status, migrated_at)
         VALUES (?1, ?2, ?3, ?3, ?4, ?3, ?5, ?6, ?7, 'active', ?8)
         ON CONFLICT(device_hmac) DO UPDATE SET
           server_seen_at = ?3,
           last_balance = ?4,
           last_balance_at = ?3,
           credits_expires_at = ?5,
           client_version = ?6,
           os = ?7,
           status = 'active',
           migrated_at = CASE WHEN ?8 > 0 THEN ?8 ELSE relay_devices.migrated_at END`,
      )
      .bind(
        hmac,
        config.channelKey,
        nowMs,
        credits,
        expiresAt,
        clientVersion,
        os,
        migrated ? nowMs : 0,
      )
      .run();
  } catch {
    // 表还没建 / D1 抖了 → 静默（客户端会下次再报；用户无感）
    return json({ ok: false, dropped: true });
  }

  return json({ ok: true });
};
