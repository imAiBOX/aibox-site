// POST /api/license/restore —— 「这台机器以前激活过」→ 免码恢复（重装 / 换版本后的主路径）。
//
// 入参只有 `{deviceHash}`：客户端不需要记得码，服务端按设备反查绑定。
//
// 为什么这是只读接口：恢复不该消耗写额度（10 万行/日要和遥测共用），
// 「最近一次见到这台设备」由客户端下次 verify 时的信息体现，这里不写库。
//
// 失败（同样 200 `{ok:false, reason}`）：
// - `not-bound`：这台设备没有绑定记录（含码行已被人工删除）；
// - `revoked`：码被后台吊销，用户该看到「已停用，请联系客服」而不是「从没激活过」。
import { APP_VERSION_MAX, cleanText, decideRestore, isCodeExpired, parseRestoreRequest } from '../../_lib/license.ts';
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
  type Env,
} from '../../_lib/license-api.ts';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, reason: 'bad-request' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) return fail('unavailable');

  const raw = await readJsonBody(request);
  const parsed = parseRestoreRequest(raw);
  if (!parsed.ok) return fail(parsed.reason);
  const { deviceHash } = parsed.value;
  const appVersion = cleanText((raw as Record<string, unknown> | null)?.appVersion, APP_VERSION_MAX);

  const now = Date.now();
  try {
    const config = await readLicenseConfig(db, env, now);
    if (isVersionBlocked(appVersion, config.minVersion)) return fail('update-required');
    const limited = await enforceRateLimit(db, deviceHash, request, now);
    if (limited) return fail(limited);

    const deviceRow = await readDeviceRow(db, deviceHash);
    // 没有设备行就不必查码（省 1 次读：这是「重装后还没激活」的常见路径）
    const codeRow = deviceRow ? await readCodeRow(db, deviceRow.code) : null;

    // 重装免码恢复也要认到期时间：不然删掉本地文件就能把过期码「复活」
    if (isCodeExpired(codeRow, now)) return fail('expired');
    const decision = decideRestore(deviceRow, codeRow);
    if (decision.action === 'reject') return fail(decision.reason);
    const body = await activeBody(env, {
      code: decision.code,
      deviceHash,
      activatedAt: decision.activatedAt,
      nowMs: now,
      payload: codeRow?.payload ?? '',
      codeExpiresAt: codeRow?.expires_at ?? 0,
    });
    return body ? json(body) : fail('unavailable');
  } catch {
    return fail('unavailable');
  }
};
