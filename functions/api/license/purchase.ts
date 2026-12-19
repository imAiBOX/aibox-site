// POST /api/license/purchase —— 建一张 aipay.im 的支付单，返回收银台链接（规格 §3.2）。
//
// 顺序有讲究：
// 1. 限速（同一台设备每小时 5 次）——**先算**，因为它是最便宜的拒绝，且能挡住刷单；
// 2. 已经激活的设备直接拒（`already-active`）：白花一次 aipay 调用，还会让用户以为要二次付费；
// 3. 配置齐全才下单（缺 key / 开关关着 → `unavailable`）；
// 4. 建单成功才写本地行（aipay 失败不落脏数据）。
//
// 全链路 fail-quiet：任何失败都是 200 + `{ok:false,reason}`。桌面端把 5xx 当网络抖动，
// 会带着退避计时器反复重试并弹错误提示；而这里的每个失败都有确定的答案。
import { RATE_SQL, hourBucket, isRateLimited } from '../../_lib/license.ts';
import { createAipayOrder, buildMerchantOrderId, resolveFetch } from '../../_lib/aipay.ts';
import { isPurchasable, isVersionBlocked, readLicenseConfig } from '../../_lib/license-config.ts';
import { insertOrder, deviceHasActiveCode } from '../../_lib/license-orders-api.ts';
import { PAY_RATE_PER_HOUR, parsePurchaseRequest, payRateKey } from '../../_lib/license-orders.ts';
import {
  JSON_HEADERS,
  fail,
  json,
  readJsonBody,
  type Env,
} from '../../_lib/license-api.ts';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, reason: 'bad-request' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) return fail('unavailable');

  const parsed = parsePurchaseRequest(await readJsonBody(request));
  if (!parsed.ok) return fail(parsed.reason);
  const { deviceHash, os, appVersion } = parsed.value;

  const now = Date.now();
  try {
    // 限速桶：一小时一行（与激活路径共用 `license_rate` 表，但键前缀 `pay:dev:` 分开计费）
    const bucket = await db
      .prepare(RATE_SQL)
      .bind(payRateKey(deviceHash), hourBucket(now))
      .first<{ count?: unknown }>();
    if (isRateLimited(bucket?.count, PAY_RATE_PER_HOUR)) return fail('rate-limited');

    if (await deviceHasActiveCode(db, deviceHash)) return fail('already-active');

    const config = await readLicenseConfig(db, env, now);
    if (isVersionBlocked(appVersion, config.minVersion)) return fail('update-required');
    // 两种失败要分开：
    // - 总开关关着 = 运营明确不卖 → `payment-disabled`（客户端据此不渲染购买入口）；
    // - 开关开着但 key/价目没配齐 = 配置事故 → `unavailable`（别让用户以为是我们关了支付）
    if (!config.enabled) return fail('payment-disabled');
    if (!isPurchasable(config) || !config.plan) return fail('unavailable');

    const created = await createAipayOrder({
      creds: { baseUrl: config.baseUrl, apiKey: config.apiKey },
      plan: config.plan,
      deviceHash,
      nowMs: now,
      fetchImpl: resolveFetch(env),
    });
    if (!created.ok) return fail('unavailable');

    const merchantOrderId = buildMerchantOrderId(deviceHash, now);
    await insertOrder(db, {
      reference: created.reference,
      deviceHash,
      os,
      appVersion,
      amount: created.amount,
      asset: created.asset,
      chainKey: config.plan.chainKey,
      aipayOrderId: created.reference,
      nowMs: now,
      // raw 只留排查需要的最小事实（不含任何凭据）
      raw: JSON.stringify({ merchantOrderId, checkoutUrl: created.checkoutUrl }),
    });

    return json({
      ok: true,
      reference: created.reference,
      checkoutUrl: created.checkoutUrl,
      amount: created.amount,
      asset: created.asset,
      chainKey: config.plan.chainKey,
      expiresAt: created.expiresAt,
    });
  } catch {
    return fail('unavailable');
  }
};
