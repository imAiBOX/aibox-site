// GET /api/relay/channel —— 积分网关的**公开**配置口（规格 SSOT v6 §13）。
//
// 客户端为什么要问我们：上游地址不能硬编码进客户端（公仓可读、随时可能换）。
// 所以客户端只知道「aibox.im 上有这份配置」，激活前先拉一次并缓存。
//
// 三条纪律：
// 1. **绝不回 `baseUrl`**：上游域名对客户端是黑盒（这也是「永不暴露上游」的一部分）。
// 2. **一律 200**：没开通就回 `enabled:false`，让界面显示「尚未开通」，而不是报错。
// 3. **`no-store`**：开通状态变化要立刻生效，不能被边缘/浏览器缓存钉住。
import { JSON_HEADERS, json, type Env } from '../../_lib/license-api.ts';
import { publicConfig, readRelayConfig } from '../../_lib/relay-config.ts';

const HEADERS: Record<string, string> = {
  ...JSON_HEADERS,
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });
  if (request.method !== 'GET') {
    return new Response(JSON.stringify({ ok: false, reason: 'bad-request' }), { status: 405, headers: HEADERS });
  }

  const db = env.TELEMETRY_DB;
  if (!db) {
    return new Response(JSON.stringify({ ok: true, enabled: false }), { status: 200, headers: HEADERS });
  }

  const config = await readRelayConfig(db, env);
  return new Response(JSON.stringify(publicConfig(config)), { status: 200, headers: HEADERS });
};
