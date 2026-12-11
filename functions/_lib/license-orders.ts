// 订单的**纯逻辑**层：请求体校验、限速键、状态映射、对外出参形状。
//
// 与 `license.ts`（码的状态机）分开，与 `license-orders-api.ts`（D1 胶水）也分开：
// 这样「一张单该怎么回答」可以离线复算，不需要假数据库。
//
// 一条贯穿全文件的原则：**不知道就说不知道**。aipay 挂了就回 `pending`（不是 `expired`，
// 也不是「支付失败」），本地没这张单就回 `bad-request`（不泄漏「这个 reference 存在与否」）。
import { DEVICE_HASH_RE, OS_MAX, APP_VERSION_MAX, cleanText, type LicenseFailReason } from './license.ts';

/** 购买接口的失败原因（在码的三个接口之外，多一个 `already-active`）。 */
export type OrderFailReason = LicenseFailReason | 'already-active' | 'not-found';

export interface PurchaseRequest {
  deviceHash: string;
  os: string;
  appVersion: string;
}

export type Parsed<T> = { ok: true; value: T } | { ok: false; reason: OrderFailReason };

function asObject(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
}

/** `POST /api/license/purchase` 的请求体。deviceHash 必须 64 位 hex，否则 `bad-request`。 */
export function parsePurchaseRequest(body: unknown): Parsed<PurchaseRequest> {
  const o = asObject(body);
  if (!o) return { ok: false, reason: 'bad-request' };
  const deviceHash = typeof o.deviceHash === 'string' ? o.deviceHash.trim().toLowerCase() : '';
  if (!DEVICE_HASH_RE.test(deviceHash)) return { ok: false, reason: 'bad-request' };
  return {
    ok: true,
    value: {
      deviceHash,
      os: cleanText(o.os, OS_MAX),
      appVersion: cleanText(o.appVersion, APP_VERSION_MAX),
    },
  };
}

/**
 * 订单号形状。aipay 的 reference 形如 `ap_xxx`，但我们**不绑定前缀**：
 * 对方换一种编号规则就会全线失败，而这里能校验的东西（长度、字符集）已经够了
 * ——真正的安全来自「本地查表 + deviceHash 匹配」，不是形状。
 */
export const ORDER_REFERENCE_RE = /^[A-Za-z0-9_-]{4,80}$/;

export function isOrderReference(raw: unknown): boolean {
  return typeof raw === 'string' && ORDER_REFERENCE_RE.test(raw.trim());
}

/** `GET /api/license/order?reference=…&deviceHash=…` 的查询参数。 */
export function parseOrderQuery(url: string | URL): Parsed<{ reference: string; deviceHash: string }> {
  let params: URLSearchParams;
  try {
    params = new URL(typeof url === 'string' ? url : url.toString()).searchParams;
  } catch {
    return { ok: false, reason: 'bad-request' };
  }
  const reference = (params.get('reference') ?? '').trim();
  const deviceHash = (params.get('deviceHash') ?? '').trim().toLowerCase();
  if (!isOrderReference(reference)) return { ok: false, reason: 'bad-request' };
  if (!DEVICE_HASH_RE.test(deviceHash)) return { ok: false, reason: 'bad-request' };
  return { ok: true, value: { reference, deviceHash } };
}

// ---------------------------------------------------------------------------
// 限速
// ---------------------------------------------------------------------------

/** 同设备每小时最多下单 5 次（一次下单 = 一次 aipay API 调用 + 1 行 D1 写）。 */
export const PAY_RATE_PER_HOUR = 5;

/**
 * 限速键：`pay:dev:<deviceHash 前 16>`。
 * 前缀 `pay:` 与激活路径的 `a:` 分开：用户「反复点购买」不该把那 10 次激活额度一起吃掉。
 */
export function payRateKey(deviceHash: string): string {
  return `pay:dev:${deviceHash.slice(0, 16)}`;
}

// ---------------------------------------------------------------------------
// 出参
// ---------------------------------------------------------------------------

/** 本地订单行（只声明用到的列）。 */
export interface OrderRow {
  reference: string;
  device_hash: string;
  os: string;
  app_version: string;
  amount: string;
  asset: string;
  chain_key: string;
  status: string;
  code: string;
  aipay_order_id: string;
  created_at: number;
  paid_at: number;
  raw: string;
}

/** 本地状态归一（库里可能被手工改过 / 迁移遗留）。认不出的当 `pending`。 */
export function normalizeOrderStatus(status: unknown): 'pending' | 'paid' | 'expired' | 'cancelled' {
  const s = typeof status === 'string' ? status.trim().toLowerCase() : '';
  if (s === 'paid') return 'paid';
  if (s === 'expired') return 'expired';
  if (s === 'cancelled' || s === 'canceled') return 'cancelled';
  return 'pending';
}

/**
 * 查单的「门」：本地没有这张单，或不是这台设备下的 → 一律 `bad-request`。
 *
 * 为什么用同一个 reason：这里可以被枚举（`?reference=ap_xxx`），分别回 `not-found` 与
 * `mismatch` 等于告诉对方「这个 reference 是真的」。对合法的调用方来说，两者的下一步也一样：
 * 重新下单。
 */
export function orderLookupRejection(row: OrderRow | null, deviceHash: string): OrderFailReason | null {
  if (!row) return 'bad-request';
  if (row.device_hash !== deviceHash) return 'bad-request';
  return null;
}

/** 对外的查单出参：`paid` 才带码，其它状态绝不带（避免「还没付就看到码」）。 */
export function orderPublicBody(row: OrderRow): { status: 'pending' | 'paid' | 'expired' | 'cancelled'; code?: string } {
  const status = normalizeOrderStatus(row.status);
  if (status === 'paid' && row.code) return { status, code: row.code };
  return { status };
}
