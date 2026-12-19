// GET /api/license/config-status —— 公开只读：线上购买到底开不开（规格 §3.2）。
//
// 客户端要在「未激活页」决定显示什么：主按钮「線上購買激活碼」，还是
// 「線上購買暫未開放，請用反饋頁取得激活碼」。这个判断必须来自服务端，
// 不能让客户端硬编码（开关在后台，随时可能关）。
//
// 只回三件事：能不能买 + 买什么（金额/币种/链）。**绝不回** apiKey、webhookSecret、
// merchantId、baseUrl——这些是运维面的事实，公开端点没有任何理由知道。
import { DEFAULT_PLAN, isPurchasable, readLicenseConfig } from '../../_lib/license-config.ts';
import { JSON_HEADERS, json, type Env } from '../../_lib/license-api.ts';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'GET') return json({ ok: false, reason: 'bad-request' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) {
    return json({
      ok: true,
      enabled: false,
      required: false,
      minVersion: '',
      amount: DEFAULT_PLAN.amount,
      asset: DEFAULT_PLAN.asset,
      chainKey: DEFAULT_PLAN.chainKey,
    });
  }

  const config = await readLicenseConfig(db, env, Date.now());
  const plan = config.plan ?? DEFAULT_PLAN;
  return json({
    ok: true,
    // 只有「开关开 + key 有 + 价目齐」才算开放。开关开着但 key 没配时不撒谎说能买。
    enabled: isPurchasable(config),
    // 是否需要激活（默认 false）。客户端据此决定「不激活能不能用」——这是产品的总闸，
    // 不是支付开关：不卖码也可以强制要码（内测发码）。
    required: config.required,
    minVersion: config.minVersion,
    amount: plan.amount,
    asset: plan.asset,
    chainKey: plan.chainKey,
  });
};
