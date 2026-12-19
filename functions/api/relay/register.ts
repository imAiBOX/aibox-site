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
// 3. **新设备首次落库必须有兑换码摘要证明**（`codeProof = sha256(紧凑大写 code)`）：
//    证明码确实由运维导入过（`relay_redeem_codes`）并绑定到本设备 HMAC。
//    已存在设备的后续余额/用量刷新不需要重复证明（老行只能被更新，不能凭空新建）。
//    `from-relay` 独立校验同一份证明，**不再信任本台账**决定是否发授权。
import { JSON_HEADERS, json, readJsonBody, type Env } from '../../_lib/license-api.ts';
import { deviceHmac, isDeviceId, readRelayConfig, type RelayEnv } from '../../_lib/relay-config.ts';
import { claimCodeProof, normalizeCodeProof } from '../../_lib/redeem-proof.ts';

type RegisterEnv = Env & RelayEnv;

const HEADERS: Record<string, string> = {
  ...JSON_HEADERS,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/** 单次上报允许的最大积分（超过就是脏数据：$10 万档不现实，宁可不写）。 */
const MAX_CREDITS = 100_000_000_000;

/** 用量快照按天聚合，日期必须是 `YYYY-MM-DD`（客户端给的不合法就用服务器当天兜底）。 */
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 当日用量快照 upsert。
 *
 * 客户端上报的是**它从上游拿到的 `today` 快照**（不是它自己数出来的调用），
 * 所以这里只做「同一天取较大值」——重复上报、乱序上报都不会把数字改小。
 * P4 接上游 `GET /p/v1/usage` 对账后，同样的行会被权威值覆盖。
 */
const USAGE_UPSERT_SQL =
  'INSERT INTO relay_usage_daily (day, device_hmac, calls, credits, models, updated_at) ' +
  "VALUES (?1, ?2, ?3, ?4, '{}', ?5) " +
  'ON CONFLICT(day, device_hmac) DO UPDATE SET ' +
  'calls = MAX(relay_usage_daily.calls, ?3), ' +
  'credits = MAX(relay_usage_daily.credits, ?4), ' +
  'updated_at = ?5';

interface UsageRow {
  day: string;
  calls: number;
  credits: number;
}

/** `usage` 字段解析（宽松：缺字段就当没给，坏了也只丢这一行，不影响设备台账）。 */
function parseUsage(raw: unknown, nowMs: number): UsageRow | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const day = typeof o.day === 'string' && DAY_RE.test(o.day.trim())
    ? o.day.trim()
    : new Date(nowMs).toISOString().slice(0, 10);
  const calls = num(o.calls);
  const credits = num(o.credits);
  if (calls === 0 && credits === 0) return null; // 没用量就不写行（表里不留全零噪音）
  return { day, calls, credits };
}

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function num(v: unknown, fallback = 0): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) && n >= 0 && n <= MAX_CREDITS ? Math.floor(n) : fallback;
}

const READ_DEVICE_EXISTS_SQL = 'SELECT device_hmac FROM relay_devices WHERE device_hmac = ?';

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

  const nowMs = Date.now();
  const proof = normalizeCodeProof(o.codeProof);
  let exists = false;
  try {
    const row = await db
      .prepare(READ_DEVICE_EXISTS_SQL)
      .bind(hmac)
      .first<{ device_hmac?: unknown }>();
    exists = Boolean(row);
  } catch {
    return json({ ok: false, dropped: true });
  }
  if (!exists) {
    if (!proof) return json({ ok: false, reason: 'proof-required', dropped: true });
    const claimed = await claimCodeProof(db, proof, hmac, nowMs);
    if (!claimed.ok) return json({ ok: false, reason: claimed.reason, dropped: true });
  }

  const config = await readRelayConfig(db, env);
  const credits = num(o.credits);
  const expiresAt = num(o.expiresAt);
  const clientVersion = str(o.clientVersion, 32);
  const os = str(o.os, 16);
  const migrated = o.migrated === true;
  const usage = parseUsage(o.usage, nowMs);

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
    if (usage) {
      await db
        .prepare(USAGE_UPSERT_SQL)
        .bind(usage.day, hmac, usage.calls, usage.credits, nowMs)
        .run();
    }
  } catch {
    // 表还没建 / D1 抖了 → 静默（客户端会下次再报；用户无感）
    return json({ ok: false, dropped: true });
  }

  return json({ ok: true });
};
