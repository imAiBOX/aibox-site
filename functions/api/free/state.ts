// GET /api/free/state —— 免费抢码公开状态（不含任何未领取的码）。
//
// 响应字段：
// - `ok`、`now`（服务端时间，页面倒计时按它校准时钟偏移）；
// - `turnstileSiteKey`（仅当站点配了 site key + secret 才返回；公开值）；
// - `campaign`：活动标题/状态（scheduled|active|paused|ended|sold-out）/首日时间/
//   每日发放数量/连续天数/当前能否抢/下一批时间/最近一张是「已被抢」还是「已被兑换」；
//   `counts` 仅当后台开启「显示数量」时返回 `{remaining, claimed, activated}`；
// - 永远不返回任何未领取的激活码、也不再返回历史码。
//
// 同时下发签名 Cookie `aibox_free`（HttpOnly；只含随机 ID + HMAC），用于「同一浏览器
// 每场活动只抢 1 张」的公平限制；未配置 LICENSE_SIGNING_KEY 时返回 unavailable。
import {
  ensureFreeCookie,
  giveawayJson,
  readPublicState,
  type GiveawayEnv,
} from '../../_lib/giveaway.ts';

export const onRequest: PagesFunction<GiveawayEnv> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...giveawayJsonHeaders(), 'Access-Control-Allow-Methods': 'GET, OPTIONS' } });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return giveawayJson({ ok: false, reason: 'bad-request' }, 405, { Allow: 'GET, HEAD' });
  }
  const now = Date.now();
  const url = new URL(request.url);
  const cookie = await ensureFreeCookie(env, request, url.protocol === 'https:');
  if (!cookie) return giveawayJson({ ok: false, reason: 'unavailable', now });
  const state = await readPublicState(env, now);
  if (!state.ok) return giveawayJson({ ok: false, reason: 'unavailable', now });
  const headers: Record<string, string> = {};
  if (cookie.setCookie) headers['Set-Cookie'] = cookie.setCookie;
  const body = JSON.stringify({
    ok: true,
    now,
    turnstileSiteKey: state.turnstileSiteKey,
    campaign: state.campaign,
  });
  if (request.method === 'HEAD') return new Response(null, { status: 200, headers: { ...giveawayJsonHeaders(), ...headers } });
  return new Response(body, { status: 200, headers: { ...giveawayJsonHeaders(), ...headers } });
};

function giveawayJsonHeaders(): Record<string, string> {
  return { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
}
