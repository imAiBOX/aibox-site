// GET /api/license/order?reference=…&deviceHash=… —— 客户端每 3 秒轮询一次「我付的钱到账了吗」。
//
// 两个阶段：
// 1. 本地行已 `paid` 且有码 → 直接回码（幂等，不碰 aipay）；
// 2. 本地 `pending` → **顺带**向 aipay 查一次：`confirmed` 就在这条路径上补发码。
//
// 为什么查单路径也要发码（而不只靠 webhook）：webhook 会丢（网络、部署窗口、对方重试放弃），
// 而用户此刻正盯着这个页面。丢单 = 用户付了钱没有码 = 最坏的一次体验。两条路径都发码，
// 靠「本地行已 paid 就短路」保证幂等。
//
// 诚实边界：aipay 查不动就回 `pending`——不猜 `expired`（那会让用户以为钱没了），
// 也不猜 `paid`（没码可给）。
import { fetchAipayOrder, resolveFetch } from '../../_lib/aipay.ts';
import { isPurchasable, readLicenseConfig } from '../../_lib/license-config.ts';
import { issuePaidCode, markOrderPaid, readOrder, setOrderStatus } from '../../_lib/license-orders-api.ts';
import { orderLookupRejection, orderPublicBody, parseOrderQuery } from '../../_lib/license-orders.ts';
import { JSON_HEADERS, activeBody, fail, json, readCodeRow, type Env } from '../../_lib/license-api.ts';
import { isCodeExpired } from '../../_lib/license.ts';

/**
 * `paid` 出参：码 + 令牌。
 *
 * 令牌是客户端的**离线凭证**：拿到就能直接写本地 `license.json`，不用再打一次 activate
 * （少一次网络往返，也少一个「付了钱却激活失败」的失败点）。
 * 签不出来（密钥缺失）时只回码——客户端会退化成用码激活，功能不受影响。
 */
async function paidBody(
  env: Env,
  args: {
    code: string;
    deviceHash: string;
    activatedAt: number;
    nowMs: number;
    payload?: string;
    codeExpiresAt?: number;
  },
) {
  const withToken = await activeBody(env, { ...args });
  if (withToken) return { ...withToken, status: 'paid' as const };
  return { ok: true, status: 'paid' as const, code: args.code };
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'GET') return json({ ok: false, reason: 'bad-request' }, 405);

  const db = env.TELEMETRY_DB;
  if (!db) return fail('unavailable');

  const parsed = parseOrderQuery(request.url);
  if (!parsed.ok) return fail(parsed.reason);
  const { reference, deviceHash } = parsed.value;

  const now = Date.now();
  try {
    const row = await readOrder(db, reference);
    const rejection = orderLookupRejection(row, deviceHash);
    if (rejection || !row) {
      // 一条单据都没有时，如果支付总开关是关的，就直说「支付未开通」（比 bad-request 有用：
      // 用户隔着屏分不清「单号打错」和「我们不卖了」）。已有单据的走下面的正常路径，
      // 关开关**不能**把正在付款的人搞成查不到单。
      if (!row) {
        const gate = await readLicenseConfig(db, env, now);
        if (!gate.enabled) return fail('payment-disabled');
      }
      return fail(rejection ?? 'bad-request');
    }

    const local = orderPublicBody(row);
    if (local.status === 'paid' && local.code) {
      // 运营可能在这单付款之后才补上附加文本（抽奖号是事后分配的）→ 查单时现读，别只用创建时的快照。
      const codeRow = await readCodeRow(db, local.code);
      // 已付款但码已过期：不签票、也不假装能激活（用户会看到「已过期，请联系我们」）。
      // 运营纪律：**不要给已售出的码设过期时间**，另发一个新码更省事（写在后台提示里）。
      if (isCodeExpired(codeRow, now)) return fail('expired');
      return json(await paidBody(env, {
        code: local.code,
        deviceHash: row.device_hash,
        activatedAt: row.paid_at ?? now,
        nowMs: now,
        codeExpiresAt: codeRow?.expires_at ?? 0,
        payload: codeRow?.payload ?? '',
      }));
    }
    if (local.status !== 'pending') return json({ ok: true, ...local });

    const config = await readLicenseConfig(db, env, now);
    // 总开关关着：**不去**问 aipay（省一次外呼，也不给「还在卖」的错觉）。
    // 仍然回 pending 而不是错误——已经付了钱的单靠 webhook 落 paid，下一次轮询就能拿到码。
    if (!config.enabled) return json({ ok: true, status: 'pending' });
    if (!isPurchasable(config)) return json({ ok: true, status: 'pending' });

    const snapshot = await fetchAipayOrder({
      creds: { baseUrl: config.baseUrl, apiKey: config.apiKey },
      reference: row.reference,
      fetchImpl: resolveFetch(env),
    });
    // 查不动就如实 pending（下次轮询再试）
    if (!snapshot.ok) return json({ ok: true, status: 'pending' });
    if (snapshot.status === 'pending') return json({ ok: true, status: 'pending' });

    if (snapshot.status === 'paid') {
      const issued = await issuePaidCode(db, {
        deviceHash: row.device_hash,
        os: row.os,
        appVersion: row.app_version,
        nowMs: now,
      });
      // 发码失败（D1 抖动）→ 仍然 pending：让用户继续轮询，而不是宣称失败
      if (!issued.ok) return json({ ok: true, status: 'pending' });
      await markOrderPaid(db, { reference: row.reference, code: issued.code, nowMs: now });
      // 刚发出的码不可能有附加文本（payload 由运营事后填），省掉一次读。
      return json(await paidBody(env, {
        code: issued.code,
        deviceHash: row.device_hash,
        activatedAt: now,
        nowMs: now,
      }));
    }

    // expired / cancelled：同步本地状态（只从 pending 改，已 paid 的单不会被迟到信息打回）
    await setOrderStatus(db, { reference: row.reference, status: snapshot.status });
    return json({ ok: true, status: snapshot.status });
  } catch {
    return fail('unavailable');
  }
};
