// POST /api/license/aipay-webhook —— aipay.im 的支付成功回调（发码的主路径）。
//
// 三条不可让步的规矩：
// 1. **验签用 raw body**：重新序列化再算 HMAC 会得到「偶尔验不过」的鬼故事（空白/键序/转义
//    都可能变）。这里 `request.text()` 只读一次，之后不再碰 body。
// 2. **401 是唯一允许的非 200**：签名不对就是有人在装 aipay，必须让对方知道拒绝；
//    其余一切（未知单、非 confirmed 事件、D1 抖动）都回 200，否则对方会一直重投，
//    而重投解决不了「我们这边库挂了」的问题——那种情况靠用户在支付页轮询时补发（见 order.ts）。
// 3. **幂等**：这张单已经 paid 就直接 200。aipay 的重试是常态，不是异常。
import { verifyWebhookSignature } from '../../_lib/aipay.ts';
import { readLicenseConfig } from '../../_lib/license-config.ts';
import { issuePaidCode, markOrderPaid, readOrder, readOrderByAipayId } from '../../_lib/license-orders-api.ts';
import { normalizeOrderStatus } from '../../_lib/license-orders.ts';
import { JSON_HEADERS, json, type Env } from '../../_lib/license-api.ts';

/** 回调体上限：正常 < 2KB。超过就是垃圾（或攻击），直接按签名失败处理。 */
const WEBHOOK_MAX_BODY_BYTES = 64 * 1024;

function asObject(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  // 回调是服务端间的 POST；其它方法不该出现（也别把「方法不对」当成验签失败去 401 折腾对方）
  if (request.method !== 'POST') return json({ ok: false, reason: 'bad-request' }, 405);

  const badSignature = () => json({ ok: false, reason: 'bad-signature' }, 401);

  const db = env.TELEMETRY_DB;
  if (!db) return json({ ok: false, reason: 'unavailable' });

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return badSignature();
  }
  if (rawBody.length > WEBHOOK_MAX_BODY_BYTES) return badSignature();

  const now = Date.now();
  try {
    const config = await readLicenseConfig(db, env, now);
    // 没有 webhookSecret 就无法验签 —— 没配置就当「不认识这个请求」，401 而不是假装成功
    if (!config.webhookSecret) return badSignature();

    const ok = await verifyWebhookSignature({
      secret: config.webhookSecret,
      timestamp: request.headers.get('x-aipay-timestamp'),
      signature: request.headers.get('x-aipay-signature'),
      rawBody,
      nowMs: now,
    });
    if (!ok) return badSignature();

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      // 签名对但内容不是 JSON：对方的问题，回 200 让它别重投（重投也不会变成 JSON）
      return json({ ok: true, ignored: true });
    }

    const body = asObject(parsed);
    const event = typeof body?.event === 'string' ? body.event : '';
    const order = asObject(body?.order);
    // 只处理「已确认」。`webhook.test` / `order.expired` / `order.cancelled` 等一律忽略：
    // 过期/取消由查单路径同步，不在回调里改动任何状态（callback 可能乱序到达）。
    if (event !== 'order.confirmed' || !order) return json({ ok: true, ignored: true });

    const reference = typeof order.reference === 'string' ? order.reference.trim() : '';
    // 主路径：`order.reference` 就是我们表的主键；兼容路径：按 aipay 内部单号反查
    const row = reference ? await readOrder(db, reference) : null;
    const resolved = row ?? (reference ? await readOrderByAipayId(db, reference) : null);
    if (!resolved) {
      // 本地没有这张单：不是我们的（或本地写失败）。200 让它停止重投，人工在后台能看到 aipay 侧的单。
      return json({ ok: true, ignored: true });
    }

    // 幂等：已经付过并发了码 → 直接回同样的码
    if (normalizeOrderStatus(resolved.status) === 'paid') {
      return json(resolved.code ? { ok: true, code: resolved.code } : { ok: true, ignored: true });
    }

    const issued = await issuePaidCode(db, {
      deviceHash: resolved.device_hash,
      os: resolved.os,
      appVersion: resolved.app_version,
      nowMs: now,
    });
    // 发码失败（D1 抖动 / 撞码重试用尽）→ 200 但 ok:false：不谎称成功，也不让对方无限重投。
    // 用户支付页仍在轮询 → order.ts 会在下一次轮询里补发（同一段复用逻辑）。
    if (!issued.ok) return json({ ok: false, reason: 'unavailable' });

    await markOrderPaid(db, { reference: resolved.reference, code: issued.code, nowMs: now });
    return json({ ok: true, code: issued.code });
  } catch {
    return json({ ok: false, reason: 'unavailable' });
  }
};
