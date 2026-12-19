// POST /api/license/verify —— 客户端每次启动后的静默校验（最多 7 天一次）。
//
// 入参：`{code, deviceHash}` → `{ok:true, status:"active"}` / `{ok:false, reason}`。
//
// 契约要点（改这里前先读设计文档 §1 「有本地哈希就够了吗」）：
// - 只有 `reason:"revoked"` 才允许客户端降级为只读；`not-found` / `mismatch` 一律**不拦人**
//   （换主板、换系统、人工清库都可能让服务端「不认识」这台机器，踢人比漏放代价大得多）。
// - 只读接口：一次 1 次行读，不写库（每天每台设备最多一次，额度可忽略）。
import { APP_VERSION_MAX, cleanText, decideVerify, isCodeExpired, parseVerifyRequest } from '../../_lib/license.ts';
import { isVersionBlocked, readLicenseConfig } from '../../_lib/license-config.ts';
import {
  JSON_HEADERS,
  activeBody,
  enforceRateLimit,
  fail,
  json,
  readCodeRow,
  readJsonBody,
  type Env,
} from '../../_lib/license-api.ts';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, reason: 'bad-request' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) return fail('unavailable');

  const raw = await readJsonBody(request);
  const parsed = parseVerifyRequest(raw);
  if (!parsed.ok) return fail(parsed.reason);
  const { code, deviceHash } = parsed.value;
  const appVersion = cleanText((raw as Record<string, unknown> | null)?.appVersion, APP_VERSION_MAX);

  try {
    const config = await readLicenseConfig(db, env, Date.now());
    if (isVersionBlocked(appVersion, config.minVersion)) return fail('update-required');
    // verify 本身只读，但限速仍要算：这个接口的读量是唯一可能被刷的部分（免费层 500 万行读/日）
    const limited = await enforceRateLimit(db, deviceHash, request, Date.now());
    if (limited) return fail(limited);

    const codeRow = await readCodeRow(db, code);
    // 过期 = 这张票不能再续。客户端收到 expired 会清掉本地激活（强制激活模式下立刻只读）
    if (isCodeExpired(codeRow, Date.now())) return fail('expired');
    const decision = decideVerify(codeRow, deviceHash);
    if (!decision.ok) return fail(decision.reason);
    // 每次 verify 都重新签发：这就是「滚动续期」（客户端 6 小时一次，令牌 30 天有效）。
    // payload 也一起回来：运营后来改的文本，用户下次静默校验就能看到新版。
    const body = await activeBody(env, {
      code,
      deviceHash,
      activatedAt: 0,
      nowMs: Date.now(),
      payload: codeRow?.payload ?? '',
      codeExpiresAt: codeRow?.expires_at ?? 0,
    });
    return body ? json(body) : fail('unavailable');
  } catch {
    return fail('unavailable');
  }
};
