// 积分网关（兑换码 → 积分 → 本地网关）的服务端配置 —— 规格
// `docs/internal/SSOT-REDEEM-RELAY-20261213.md` v6 §3/§13。
//
// 三个硬边界：
// 1. **上游地址由这里配置下发**（D1 里 AES-GCM 加密，不进公仓、不进 UI、不进日志）；
//    客户端必须能拿到它才能直连上游（激活与推理都不经我方服务器），
//    所以 `/api/relay/channel` 在**开通后**返回 `baseUrl` —— 这是上游契约 v1.4 §5 MUST-5
//    「`BASE_URL` 从配置读取，不要硬编码进二进制」的直接要求。
//    不可约的红线是「不上屏、不进日志、不进崩溃上报」，不是「客户端进程看不到」。
// 2. **设备标识只以 HMAC 形式落库**（`RELAY_ID_KEY`），DB 里没有明文 `device.id`，
//    也没有任何上游凭证（`device_token` 只存在于用户机器的 OS 安全存储里）。
// 3. **fail-closed**：`relay.enabled` 不是 `'1'`、或 `baseUrl` 解密失败 → 一律当「未开通」，
//    绝不「先按明文/默认地址用用看」。
import type { LicenseDb } from './license-api.ts';
import { decryptConfigValue } from './license-config.ts';

/** 配置表（沿用 `license_config`，与支付/总闸同一张表，省一次建表）。 */
export const RELAY_CONFIG_KEYS = [
  'relay.enabled',
  'relay.baseUrl',
  'relay.channelKey',
  'relay.codePrefix',
  'relay.port',
  'relay.creditsPerUsd',
  'relay.budgetMs',
] as const;

/** 上游契约 v1.3.1 §13 的渠道开通参数（改动需双方书面确认，故写成常量而非随手可改的配置）。 */
export const RELAY_DEFAULTS = {
  channelKey: 'aibox',
  codePrefix: 'ABX',
  port: 19266,
  creditsPerUsd: 1_000_000,
  budgetMs: 180_000,
} as const;

export interface RelayConfig {
  /** 是否开通（`relay.enabled === '1'` 且 baseUrl 解得开）。 */
  enabled: boolean;
  /** 上游基址（服务端内部使用；开通后随 `/api/relay/channel` 下发，UI/日志一律不展示）。 */
  baseUrl: string;
  channelKey: string;
  codePrefix: string;
  port: number;
  creditsPerUsd: number;
  budgetMs: number;
}

const EMPTY: RelayConfig = {
  enabled: false,
  baseUrl: '',
  channelKey: RELAY_DEFAULTS.channelKey,
  codePrefix: RELAY_DEFAULTS.codePrefix,
  port: RELAY_DEFAULTS.port,
  creditsPerUsd: RELAY_DEFAULTS.creditsPerUsd,
  budgetMs: RELAY_DEFAULTS.budgetMs,
};

export type RelayEnv = { CFG_ENC_KEY?: string; RELAY_ID_KEY?: string };

/** isolate 内缓存 60 秒（与支付配置同节奏：改完配置等一分钟生效是可接受的）。 */
export const RELAY_CONFIG_CACHE_MS = 60_000;
let cache: { at: number; value: RelayConfig } | null = null;

/** 清缓存（测试用）。 */
export function resetRelayConfigCache(): void {
  cache = null;
}

function asString(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function asInt(raw: string, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

/** 上游地址只接受 https（`http://` 只允许回环，便于本地联调）。 */
/**
 * 地址归一：去掉尾部 `/` 与尾部 `/v1`。
 *
 * 消费方拼的路径不同却都以「根」为准：控制面 `{base}/p/v1/…`、本机网关 `{base}/v1/chat/completions`。
 * 配置里多写一个 `/v1`（后台手填极易发生）就会拼出 `/v1/p/v1/activate` → 404，
 * 而那一步的报错对用户毫无意义（「服务返回了异常结果」）。所以两边都归一。
 */
export function normalizeBaseUrl(raw: string): string {
  const s = raw.trim().replace(/\/+$/, '');
  const t = s.endsWith('/v1') ? s.slice(0, -3) : s;
  return t.replace(/\/+$/, '');
}

export function isAcceptableBaseUrl(url: string): boolean {
  const s = url.trim();
  if (!s) return false;
  if (/^https:\/\/[^\s/]+/i.test(s)) return true;
  return /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i.test(s);
}

/**
 * 读整份积分配置。
 *
 * 失败语义：D1 抛错 → 返回未开通且**不写缓存**（一次抖动不该让开通状态静默变 60 秒）；
 * 解密失败 → 未开通。
 */
export async function readRelayConfig(
  db: LicenseDb,
  env: RelayEnv | undefined,
  nowMs = Date.now(),
): Promise<RelayConfig> {
  if (cache && nowMs - cache.at < RELAY_CONFIG_CACHE_MS) return cache.value;

  const keys = RELAY_CONFIG_KEYS.map((k) => `'${k}'`).join(',');
  let rows: { key: string; value: string }[];
  try {
    const result = await db.prepare(`SELECT key, value FROM license_config WHERE key IN (${keys})`).all<{
      key: string;
      value: string;
    }>();
    rows = Array.isArray(result?.results) ? result.results : [];
  } catch {
    return { ...EMPTY };
  }

  const raw = new Map<string, string>();
  for (const row of rows) {
    if (!row || typeof row.key !== 'string') continue;
    raw.set(row.key, asString(row.value));
  }

  const encKey = typeof env?.CFG_ENC_KEY === 'string' ? env.CFG_ENC_KEY : '';
  const baseUrlRaw = raw.get('relay.baseUrl') ?? '';
  const baseUrl = baseUrlRaw ? normalizeBaseUrl((await decryptConfigValue(baseUrlRaw, encKey)) ?? '') : '';
  const channelKey = raw.get('relay.channelKey') || RELAY_DEFAULTS.channelKey;
  const enabled =
    raw.get('relay.enabled') === '1' && isAcceptableBaseUrl(baseUrl) && channelKey.length > 0;

  const value: RelayConfig = {
    enabled,
    baseUrl,
    channelKey,
    codePrefix: (raw.get('relay.codePrefix') || RELAY_DEFAULTS.codePrefix).toUpperCase().slice(0, 8),
    port: asInt(raw.get('relay.port') ?? '', RELAY_DEFAULTS.port),
    creditsPerUsd: asInt(raw.get('relay.creditsPerUsd') ?? '', RELAY_DEFAULTS.creditsPerUsd),
    budgetMs: asInt(raw.get('relay.budgetMs') ?? '', RELAY_DEFAULTS.budgetMs),
  };

  cache = { at: nowMs, value };
  return value;
}

// ---------------------------------------------------------------------------
// 设备标识：只落 HMAC
// ---------------------------------------------------------------------------

/**
 * `/api/relay/channel` 的响应体。
 *
 * `baseUrl` **只在开通（`enabled`）时下发**：未开通时客户端没有理由知道它；
 * 开通后客户端要靠它直连上游（激活 + 推理），我方服务器不代理推理流量。
 */
export interface PublicRelayConfig {
  ok: true;
  enabled: boolean;
  baseUrl?: string;
  channelKey: string;
  codePrefix: string;
  port: number;
  budgetMs: number;
}

export function publicConfig(config: RelayConfig): PublicRelayConfig {
  return {
    ok: true,
    enabled: config.enabled,
    ...(config.enabled && config.baseUrl ? { baseUrl: config.baseUrl } : {}),
    channelKey: config.channelKey,
    codePrefix: config.codePrefix,
    port: config.port,
    // 不下发汇率参数：客户端只显示「积分」，`CREDITS_PER_USD` 是编译期常量（契约钉死 1 USD = 1e6）。
    budgetMs: config.budgetMs,
  };
}

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** `device.id` 必须是随机 UUIDv4（上游硬要求；硬件派生 ID 会因漂移让用户丢额度）。 */
export function isDeviceId(value: unknown): value is string {
  return typeof value === 'string' && UUID_V4_RE.test(value.trim());
}

async function hmacHex(key: string, message: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * `device.id` → `device_hmac`（HMAC-SHA256 前 32 hex）。
 *
 * 为什么不是裸 SHA-256：UUIDv4 空间虽大，但裸哈希一旦泄露就能被穷举对照；
 * HMAC 让「有库没 key」的人拿不到任何可关联信息。缺 key → `null`（调用方拒绝落库，
 * 静默丢弃总比存明文好）。
 */
export async function deviceHmac(deviceId: string, idKey: string | undefined): Promise<string | null> {
  const key = typeof idKey === 'string' ? idKey.trim() : '';
  if (!key) return null;
  const hex = await hmacHex(key, deviceId.trim().toLowerCase());
  return hex.slice(0, 32);
}
