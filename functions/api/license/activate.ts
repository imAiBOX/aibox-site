// POST /api/license/activate —— 用激活码激活这台设备（唯一会写绑定的接口）。
//
// 入参：`{code, deviceHash, os, appVersion}`；出参见设计文档 §3。
// 判定全在 `_lib/license.ts`（纯逻辑，可离线单测），落库在 `_lib/license-api.ts`。
//
// 三个刻意的选择：
// - 失败也 **200** `{ok:false, reason}`：客户端拿到 5xx 会当网络故障反复重试并弹错误提示，
//   而这里的每个失败都有确定的答案（码无效 / 已被使用 / 已吊销 / 这台机器已激活 / 太频繁）。
// - 库故障回 `reason:"unavailable"`（不在设计文档的枚举里，见交付说明）：比谎称「码无效」诚实，
//   客户端应把不认识的 reason 当成「暂时验证不了，稍后再试」，不要清掉本地已激活状态。
// - 不记录 IP 原文：只用它的哈希做限速键（`license_rate.key` 前缀 `ip:`）。
import { decideActivate, isCodeExpired, parseActivateRequest } from '../../_lib/license.ts';
import { isVersionBlocked, readLicenseConfig } from '../../_lib/license-config.ts';
import {
  JSON_HEADERS,
  activeBody,
  enforceRateLimit,
  fail,
  json,
  readCodeRow,
  readDeviceRow,
  readJsonBody,
  writeActivation,
  type Env,
} from '../../_lib/license-api.ts';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, reason: 'bad-request' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) return fail('unavailable');

  const parsed = parseActivateRequest(await readJsonBody(request));
  if (!parsed.ok) return fail(parsed.reason);
  const { code, deviceHash, os, appVersion } = parsed.value;

  const now = Date.now();
  try {
    const config = await readLicenseConfig(db, env, now);
    if (isVersionBlocked(appVersion, config.minVersion)) return fail('update-required');
    const limited = await enforceRateLimit(db, deviceHash, request, now);
    if (limited) return fail(limited);

    const [codeRow, deviceRow] = await Promise.all([readCodeRow(db, code), readDeviceRow(db, deviceHash)]);
    // 有限期的码过期后就和「码不存在」一样：不能再拿它绑新设备/续票
    if (isCodeExpired(codeRow, now)) return fail('expired');
    const decision = decideActivate(codeRow, deviceRow, deviceHash);
    if (decision.action === 'reject') return fail(decision.reason);
    // 幂等：同一台机器重复激活同一个码 → 成功，但不写库（不消耗额度，也不刷新激活时间）
    if (decision.action === 'idempotent') {
      const body = await activeBody(env, {
        code,
        deviceHash,
        activatedAt: decision.activatedAt || now,
        nowMs: now,
        includeDeviceHash: true,
        payload: codeRow?.payload ?? '',
        codeExpiresAt: codeRow?.expires_at ?? 0,
      });
      return body ? json(body) : fail('unavailable');
    }

    // 先签票、再写库：签不出来（密钥缺失/坏了）就不该留下一条「已经激活但客户端验不了」的绑定。
    const body = await activeBody(env, {
      code,
      deviceHash,
      activatedAt: now,
      nowMs: now,
      includeDeviceHash: true,
      payload: codeRow?.payload ?? '',
      codeExpiresAt: codeRow?.expires_at ?? 0,
    });
    if (!body) return fail('unavailable');

    const error = await writeActivation(db, { code, deviceHash, os, appVersion, nowMs: now });
    if (error) return fail(error);
    return json(body);
  } catch {
    return fail('unavailable');
  }
};
