// POST /api/free/claim —— 抢一张免费激活码（Turnstile 服务端验证 → 原子抢占）。
//
// 请求：`{ turnstileToken }`（Turnstile widget 的 response token）；
// 成功：`{ ok:true, code:"ABCD2345", campaign: <最新公开状态> }` —— **只有赢家拿到 code**；
// 失败：`{ ok:false, reason }`（全部 200，避免桌面端/浏览器把业务拒绝当网络故障重试）：
//   bad-request | unavailable | session-required | turnstile-failed | rate-limited
//   | no-campaign | not-started | paused | ended | already-claimed | ip-limit
//   | daily-empty（今天这批已抢完，下一批到点再来） | sold-out（整场抢完）
//
// 安全：Cookie 只用签名随机 ID；Turnstile 令牌一次性；限速桶复用 license_rate；
// IP 只以哈希（16 hex）用于限额，原文不落库；反作弊细节不向客户端透露。
import {
  CLAIM_BODY_MAX,
  claimFreeCode,
  giveawayJson,
  type GiveawayEnv,
} from '../../_lib/giveaway.ts';

export const onRequest: PagesFunction<GiveawayEnv> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  if (request.method !== 'POST') {
    return giveawayJson({ ok: false, reason: 'bad-request' }, 405, { Allow: 'POST' });
  }
  let text = '';
  try {
    text = await request.text();
  } catch {
    return giveawayJson({ ok: false, reason: 'bad-request' });
  }
  if (text.length > CLAIM_BODY_MAX) return giveawayJson({ ok: false, reason: 'bad-request' });
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    return giveawayJson({ ok: false, reason: 'bad-request' });
  }
  const result = await claimFreeCode(env, request, body, Date.now());
  if (result.ok) {
    return giveawayJson({ ok: true, code: result.code, campaign: result.campaign, now: Date.now() });
  }
  return giveawayJson({
    ok: false,
    reason: result.reason,
    ...(result.retryAfter ? { retryAfter: result.retryAfter } : {}),
    now: Date.now(),
  });
};
