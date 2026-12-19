// POST /api/relay/redeem-check —— 兑换前批次预检（官方客户端在调用上游 activate 前询问）。
//
// 只读：判断这个 `codeProof`（摘要）对这台设备（deviceId → HMAC）能不能兑：
// - `{ok:true}`：可以兑（未导入的码也放行——不改变「未导入上游仍可兑换、授权领取 not-bound」的旧路径）；
// - `{ok:false, reason:"batch-used"}`：同一批次这台设备已经绑定过一张码（每设备每批限 1 张）；
// - `{ok:false, reason:"code-used"}`：这张码已绑定别的设备；
// - `not-found`：摘要不在已导入名单里；`unavailable`：D1/算 HMAC 失败。
//
// 客户端只在 reason 为 batch-used / code-used 时阻断兑换；其它失败 fail-open，
// 不让我方站点抖动挡住正常兑换。真正落绑定仍由 `claimCodeProof` 在领取授权时原子再校验。
import { JSON_HEADERS, readJsonBody, type Env } from '../../_lib/license-api.ts';
import { deviceHmac, isDeviceId, type RelayEnv } from '../../_lib/relay-config.ts';
import { checkCodeProofForDevice, normalizeCodeProof } from '../../_lib/redeem-proof.ts';

type CheckEnv = Env & RelayEnv;

const HEADERS: Record<string, string> = {
  ...JSON_HEADERS,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function reply(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: HEADERS });
}

export const onRequest: PagesFunction<CheckEnv> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });
  if (request.method !== 'POST') {
    return reply({ ok: false, reason: 'bad-request' }, 405);
  }
  const body = await readJsonBody(request);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return reply({ ok: false, reason: 'bad-request' }, 400);
  }
  const o = body as Record<string, unknown>;
  const deviceId = typeof o.deviceId === 'string' ? o.deviceId.trim() : '';
  const codeProof = normalizeCodeProof(o.codeProof);
  if (!isDeviceId(deviceId) || !codeProof) {
    return reply({ ok: false, reason: 'bad-request' }, 400);
  }
  const db = env.TELEMETRY_DB;
  if (!db) return reply({ ok: false, reason: 'unavailable' });
  const hmac = await deviceHmac(deviceId, env.RELAY_ID_KEY);
  if (!hmac) return reply({ ok: false, reason: 'unavailable' });
  const result = await checkCodeProofForDevice(db, codeProof, hmac);
  return reply(result);
};
