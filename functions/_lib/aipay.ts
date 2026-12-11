// aipay.im 商户接口的最小客户端 + 回调验签 —— 规格 §3.2。
//
// 只做三件事：建单、查单、验回调签名。没有 SDK、没有依赖，全部 `fetch` + WebCrypto。
//
// 三条硬规矩：
// 1. **永不抛**：任何网络错误 / 超时 / 非 2xx / 坏 JSON 都折叠成 `{ok:false}`，
//    调用方据此回 `unavailable` 或「如实说 pending」，绝不让异常冒成 5xx。
// 2. **金额永远是字符串**：加密货币金额过一遍 float 就可能出现 `12.499999999`。
// 3. **验签用 raw body**：重新 `JSON.stringify(parsed)` 得到的字节与发送方不同（空白、键序、
//    转义都可能变），用它算 HMAC 会得到「偶尔验不过」的鬼故事。
import type { AipayPlan } from './license-config.ts';

/** 出网超时（毫秒）。桌面端在等二维码，不能让一次挂死的连接把整单拖成 30 秒。 */
export const AIPAY_TIMEOUT_MS = 8_000;

/** 回调时间戳容忍窗口（秒）。防重放；超过窗口仍可从查单路径补救（见 order 接口）。 */
export const WEBHOOK_TOLERANCE_SEC = 600;

export interface AipayCreds {
  baseUrl: string;
  apiKey: string;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** 调注入点：生产用全局 `fetch`；测试用假的（见 `Env` 里的 `AIPAY_FETCH`）。 */
export function resolveFetch(env: { AIPAY_FETCH?: FetchLike } | undefined): FetchLike {
  const injected = env?.AIPAY_FETCH;
  return typeof injected === 'function' ? injected : (input, init) => fetch(input, init);
}

/**
 * 商户订单号：`aibox-<dev8>-<ts>`。
 *
 * 带 `dev8` 是为了在 aipay 后台一眼看出「哪个设备在下单」（排查丢单时唯一的线索），
 * 带 `ts` 是为了同一台设备多次下单不会撞号。**不含**完整 deviceHash（少一个关联标识就少一份泄漏面）。
 */
export function buildMerchantOrderId(deviceHash: string, nowMs: number): string {
  return `aibox-${deviceHash.slice(0, 8)}-${nowMs}`;
}

/** 本地订单状态（与 aipay 的状态名不同：我们把 `confirmed` 叫 `paid`）。 */
export type LocalOrderStatus = 'pending' | 'paid' | 'expired' | 'cancelled';

/** aipay 状态 → 本地状态。认不出的状态**当 pending**（宁可让用户看到「等一等」，也不要谎称失败）。 */
export function mapAipayStatus(status: unknown): LocalOrderStatus {
  const s = typeof status === 'string' ? status.trim().toLowerCase() : '';
  if (s === 'confirmed' || s === 'paid') return 'paid';
  if (s === 'expired') return 'expired';
  if (s === 'cancelled' || s === 'canceled') return 'cancelled';
  return 'pending';
}

export interface CreatedOrder {
  ok: true;
  reference: string;
  checkoutUrl: string;
  amount: string;
  asset: string;
  /** aipay 给的过期时间（毫秒）；缺省时用本地 `now + 30 分钟` 兜底。 */
  expiresAt: number;
}

export interface AipayOrderSnapshot {
  ok: true;
  reference: string;
  status: LocalOrderStatus;
  merchantOrderId: string;
  rawStatus: string;
}

function asObject(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

function authHeaders(apiKey: string): Record<string, string> {
  return { Authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' };
}

/**
 * `POST /v1/orders` → 201 `{order:{reference,checkoutUrl,…}}`。
 *
 * 校验严格到「宁可不下单」：缺 `reference` 或 `checkoutUrl` 就当失败——没有收银台链接的订单
 * 对用户毫无意义，写进库只会变成一张永远 pending 的脏行。
 */
export async function createAipayOrder(
  args: {
    creds: AipayCreds;
    plan: AipayPlan;
    deviceHash: string;
    nowMs: number;
    fetchImpl: FetchLike;
  },
): Promise<CreatedOrder | { ok: false }> {
  const { creds, plan, deviceHash, nowMs, fetchImpl } = args;
  const merchantOrderId = buildMerchantOrderId(deviceHash, nowMs);
  const body = {
    amount: plan.amount,
    asset: plan.asset,
    chainKey: plan.chainKey,
    merchantOrderId,
    description: plan.description,
    expiresInSeconds: 1800,
  };

  let res: Response;
  try {
    res = await fetchImpl(`${creds.baseUrl}/v1/orders`, {
      method: 'POST',
      headers: authHeaders(creds.apiKey),
      body: JSON.stringify(body),
      signal: timeoutSignal(),
    });
  } catch {
    return { ok: false };
  }
  if (res.status !== 201 && res.status !== 200) return { ok: false };

  const payload = asObject(await readJson(res));
  const order = asObject(payload?.order);
  if (!order) return { ok: false };

  const reference = typeof order.reference === 'string' ? order.reference.trim() : '';
  const checkoutUrl = typeof order.checkoutUrl === 'string' ? order.checkoutUrl.trim() : '';
  if (!reference || !/^https?:\/\//i.test(checkoutUrl)) return { ok: false };

  const expiresAtRaw = Number(order.expiresAt ?? 0);
  return {
    ok: true,
    reference,
    checkoutUrl,
    amount: typeof order.amount === 'string' && order.amount ? order.amount : plan.amount,
    asset: typeof order.asset === 'string' && order.asset ? order.asset : plan.asset,
    expiresAt: Number.isFinite(expiresAtRaw) && expiresAtRaw > nowMs ? expiresAtRaw : nowMs + 30 * 60_000,
  };
}

/** `GET /v1/orders/:reference`（带 key）。查不到 / 失败 → `{ok:false}`（调用方如实回 pending）。 */
export async function fetchAipayOrder(
  args: { creds: AipayCreds; reference: string; fetchImpl: FetchLike },
): Promise<AipayOrderSnapshot | { ok: false }> {
  const { creds, reference, fetchImpl } = args;
  if (!reference) return { ok: false };
  let res: Response;
  try {
    res = await fetchImpl(`${creds.baseUrl}/v1/orders/${encodeURIComponent(reference)}`, {
      method: 'GET',
      headers: authHeaders(creds.apiKey),
      signal: timeoutSignal(),
    });
  } catch {
    return { ok: false };
  }
  // 404 = 不存在（不该发生）；其它非 2xx 也是「查不了」
  if (!res.ok) return { ok: false };
  const payload = asObject(await readJson(res));
  const order = asObject(payload?.order);
  if (!order) return { ok: false };
  const rawStatus = typeof order.status === 'string' ? order.status.trim() : '';
  return {
    ok: true,
    reference: typeof order.reference === 'string' && order.reference ? order.reference : reference,
    status: mapAipayStatus(rawStatus),
    merchantOrderId: typeof order.merchantOrderId === 'string' ? order.merchantOrderId : '',
    rawStatus,
  };
}

// ---------------------------------------------------------------------------
// 回调验签
// ---------------------------------------------------------------------------

/** `X-AIPAY-Signature` 的期望形状：`sha256=<hex>`。 */
export function parseSignatureHeader(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const m = /^sha256=([0-9a-f]{64})$/i.exec(value.trim());
  return m ? m[1].toLowerCase() : null;
}

/** 定长比较（常量时间）：先比长度，再逐字符异或累积。不要用 `===`，那会泄漏匹配前缀长度。 */
export function timingSafeEqualHex(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const b of bytes) out += b.toString(16).padStart(2, '0');
  return out;
}

/** 回调签名 = `hex(HMAC_SHA256(webhookSecret, "<timestamp>.<rawBody>"))`。 */
export async function computeWebhookSignature(secret: string, timestamp: string, rawBody: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${rawBody}`));
  return bytesToHex(new Uint8Array(mac));
}

/**
 * 验回调。四件事全过才算真：secret 有、头齐全、**时间戳在窗口内**、HMAC 一致。
 *
 * 时间戳为什么要管：签名本身不带时效，抓到一个真回调就能无限重放（尤其在我们自己的
 * 幂等逻辑只认「这张单已 paid」的情况下，重放别的单是没用的——但没理由留这个口子）。
 * 代价是时钟偏移会误杀，所以窗口给到 10 分钟，并且**丢了也能补**：用户开着支付页时，
 * `GET /api/license/order` 会主动向 aipay 查一次，`confirmed` 同样会补发码。
 */
export async function verifyWebhookSignature(args: {
  secret: string;
  timestamp: unknown;
  signature: unknown;
  rawBody: string;
  nowMs: number;
}): Promise<boolean> {
  const { secret, timestamp, signature, rawBody, nowMs } = args;
  if (!secret) return false;
  if (typeof timestamp !== 'string' || !/^\d{1,15}$/.test(timestamp.trim())) return false;
  const ts = Number(timestamp.trim());
  if (!Number.isFinite(ts)) return false;
  if (Math.abs(Math.floor(nowMs / 1000) - ts) > WEBHOOK_TOLERANCE_SEC) return false;

  const expected = await computeWebhookSignature(secret, timestamp.trim(), rawBody);
  const provided = parseSignatureHeader(signature);
  if (!provided) return false;
  return timingSafeEqualHex(expected, provided);
}

/** `AbortSignal.timeout` 在 Workers 与 Node 18+ 都有；没有就退化成「不设超时」。 */
function timeoutSignal(): AbortSignal | undefined {
  const anyGlobal = globalThis as unknown as { AbortSignal?: { timeout?: (ms: number) => AbortSignal } };
  const fn = anyGlobal.AbortSignal?.timeout;
  return typeof fn === 'function' ? fn(AIPAY_TIMEOUT_MS) : undefined;
}
