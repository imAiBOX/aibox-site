// 线上支付配置（D1 `license_config`）的读取与加解密 —— 规格 §3.2。
//
// 分工：**写**在私有运营后台（同一套 AES-GCM 算法与 `v1:iv:ct` 格式）；
// **读**在站点 Worker（下单、查单、验回调都要用 apiKey / webhookSecret）。两端只共享
// 「算法 + 格式」，不共享代码：后台是另一个仓库，跨仓 import 在 Workers 里没有路径解析、
// 也没法做版本对齐，所以宁可把 15 行加密逻辑各写一份，并在两边都写清「改这里必须同步改那边」。
//
// key = `SHA-256(CFG_ENC_KEY)`（不是直接用 secret 当 AES key）：这样 secret 可以是任意长度/字符集，
// 也不必要求运维去生成正好 32 字节的随机串。
//
// fail-closed：解不开就当**未配置**（`enabled=false` / apiKey 空 → 购买回 `unavailable`），
// 绝不「先按明文用用看」。配错的 secret 应该表现为「支付暂未开放」，而不是拿密文当 key 去请求。
import type { LicenseDb } from './license-api.ts';

/** 配置表里用到的键（写进注释是为了让后台与本仓不会各叫一个名字）。 */
export const CONFIG_KEYS = [
  'aipay.baseUrl',
  'aipay.merchantId',
  'aipay.apiKey',
  'aipay.webhookSecret',
  'aipay.plan',
  // **支付总开关**（新键，明文 `'1'`/`'0'`）。后台 `/payments` 顶部的那个开关写的就是它。
  // 缺省（没有这一行）= 关闭：宁可不卖，也不能因为一次没写完的配置让客户端冒出购买入口。
  'payments.enabled',
  // 旧键，只作迁移期回落：`payments.enabled` 存在时**一律以新键为准**，老键不再生效。
  'aipay.enabled',
  // 产品总闸：'1' = 必须有激活码才能装机/升级（默认 0 = 不需要）。
  // 与支付开关无关：可以不卖码但仍然要求码（内测发码），也可以卖码但不强制。
  'license.required',
  // 客户端最低可用版本（x.y.z；缺省/空 = 不限制）。低于它的客户端在本站会收到
  // `update-required`（授权相关接口）；新版客户端还会显示更新拦截页。
  'app.min_version',
] as const;

/** aipay 默认 base URL（可在配置里覆盖，便于指向沙箱）。 */
export const DEFAULT_BASE_URL = 'https://api.aipay.im';

/** 缺 `aipay.plan` 时对外展示的默认价目（只用于 `config-status` 的展示，不等于可购买）。 */
export const DEFAULT_PLAN: AipayPlan = {
  amount: '12.50',
  asset: 'USDT',
  chainKey: 'bsc',
  description: 'AiBOX 激活碼',
};

/** 一单的价目（金额是**字符串**：加密货币金额不能过 float）。 */
export interface AipayPlan {
  amount: string;
  asset: string;
  chainKey: string;
  description: string;
}

export interface LicenseConfig {
  /**
   * **支付总开关**（`payments.enabled === "1"`，缺省关闭；老键 `aipay.enabled` 仅在
   * `payments.enabled` 不存在时回落）。开关是「运营意图」，不是「能否真下单」——
   * 后者还要求 baseUrl / key / 价目齐全（见 `isPurchasable`）。
   */
  enabled: boolean;
  baseUrl: string;
  merchantId: string;
  /** 解密后的 API key。空 = 未配置（**绝不回传给前端**）。 */
  apiKey: string;
  /** 解密后的回调签名密钥。空 = 未配置。 */
  webhookSecret: string;
  plan: AipayPlan | null;
  /**
   * 是否强制激活（`license.required === "1"`）。
   *
   * 默认 **false**：产品定位是「下载就能用」，收费靠价值而不是门禁。
   * 但运营随时可能在后台打开它——客户端必须把这个开关当成**服务端事实**，
   * 每次联网检查都更新本地缓存（关掉也立刻生效）。
   */
  required: boolean;
  /** 客户端最低可用版本 x.y.z；空串 = 不限制 */
  minVersion: string;
}

const EMPTY_CONFIG: LicenseConfig = {
  enabled: false,
  baseUrl: DEFAULT_BASE_URL,
  merchantId: '',
  apiKey: '',
  webhookSecret: '',
  plan: null,
  required: false,
  minVersion: '',
};

/** 版本号严格三段数字（不带 v / 后缀；后台与站点共用同一口径）。 */
const MIN_VERSION_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function normalizeMinVersion(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const s = raw.trim();
  return MIN_VERSION_RE.test(s) ? s : '';
}

function semverParts(raw: string): [number, number, number] | null {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(raw.trim());
  if (!m) return null;
  const parts = [Number(m[1]), Number(m[2]), Number(m[3])] as [number, number, number];
  return parts.every((n) => Number.isSafeInteger(n)) ? parts : null;
}

/** 当前客户端版本是否低于最低要求（空/非法 min 不限制；缺少/非法 appVersion 视为过低）。 */
export function isVersionBlocked(appVersion: unknown, minVersion: unknown): boolean {
  const min = normalizeMinVersion(minVersion);
  if (!min) return false;
  const cur = semverParts(typeof appVersion === 'string' ? appVersion : '');
  const req = semverParts(min);
  if (!req) return false;
  if (!cur) return true;
  for (let i = 0; i < 3; i += 1) {
    if (cur[i] !== req[i]) return cur[i] < req[i];
  }
  return false;
}

export type ConfigEnv = { CFG_ENC_KEY?: string };

// ---------------------------------------------------------------------------
// AES-GCM：格式 `v1:<b64url(iv)>:<b64url(ct)>`
// ---------------------------------------------------------------------------

const CONFIG_ENC_VERSION = 'v1';
/** GCM 标准 nonce 长度（12 字节）。每个值独立随机 IV —— 复用 IV 会直接毁掉 GCM 的保密性。 */
const IV_BYTES = 12;

const B64URL_TABLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64URL_REVERSE: Record<string, number> = Object.fromEntries([...B64URL_TABLE].map((ch, i) => [ch, i]));

/** base64url 无 padding（与令牌同一套编码；`+`/`/` 也收，方便运维粘标准 base64）。 */
export function b64urlEncode(bytes: Uint8Array | ArrayBuffer): string {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let out = '';
  let i = 0;
  for (; i + 2 < b.length; i += 3) {
    const n = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];
    out += B64URL_TABLE[(n >> 18) & 63] + B64URL_TABLE[(n >> 12) & 63] + B64URL_TABLE[(n >> 6) & 63] + B64URL_TABLE[n & 63];
  }
  const rest = b.length - i;
  if (rest === 1) {
    const n = b[i] << 16;
    out += B64URL_TABLE[(n >> 18) & 63] + B64URL_TABLE[(n >> 12) & 63];
  } else if (rest === 2) {
    const n = (b[i] << 16) | (b[i + 1] << 8);
    out += B64URL_TABLE[(n >> 18) & 63] + B64URL_TABLE[(n >> 12) & 63] + B64URL_TABLE[(n >> 6) & 63];
  }
  return out;
}

export function b64urlDecode(text: string): Uint8Array | null {
  const s = text.trim().replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (!s.length) return new Uint8Array(0);
  if (s.length % 4 === 1) return null;
  const out: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const ch of s) {
    const v = B64URL_REVERSE[ch];
    if (v === undefined) return null;
    buffer = (buffer << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buffer >> bits) & 0xff);
    }
  }
  return Uint8Array.from(out);
}

/**
 * `CFG_ENC_KEY` → AES-GCM key。
 * 空 secret → null（= 解不开，调用方按未配置处理）。
 */
async function aesKey(encKey: string): Promise<CryptoKey | null> {
  const secret = encKey.trim();
  if (!secret) return null;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

/**
 * 加密一个配置值（后台写入用；本仓只在测试里调用，但算法与格式必须与后台逐字一致）。
 * 返回 `null` = 没有可用的密钥（调用方应拒绝保存，而不是回落到明文）。
 */
export async function encryptConfigValue(plain: string, encKey: string): Promise<string | null> {
  const key = await aesKey(encKey);
  if (!key) return null;
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain));
  return `${CONFIG_ENC_VERSION}:${b64urlEncode(iv)}:${b64urlEncode(ct)}`;
}

/**
 * 解密配置值。解不开 / 格式不对 / 没有密钥 → null（**fail-closed**）。
 * 不以 `v1:` 开头的值按「明文」返回：容忍迁移期手工补录的 baseUrl 这类非密文字段。
 */
export async function decryptConfigValue(value: string, encKey: string): Promise<string | null> {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith(`${CONFIG_ENC_VERSION}:`)) return trimmed;

  const parts = trimmed.split(':');
  if (parts.length !== 3) return null;
  const iv = b64urlDecode(parts[1]);
  const ct = b64urlDecode(parts[2]);
  if (!iv || !ct || iv.length !== IV_BYTES) return null;
  const key = await aesKey(encKey);
  if (!key) return null;
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return new TextDecoder().decode(plain);
  } catch {
    return null; // 密文被改 / 密钥换了 → 当没配置
  }
}

// ---------------------------------------------------------------------------
// 读配置
// ---------------------------------------------------------------------------

/**
 * isolate 内缓存 60 秒。
 *
 * 为什么需要：一次购买/查单要读 6 个键，而「后台改了配置」与「下一单生效」之间
 * 允许 60 秒延迟（运营改完配置本来也要再点一次验证按钮）。反过来不缓存的话，
 * 每一单都多 1 次 D1 读，纯属给免费额度交税。
 */
export const CONFIG_CACHE_MS = 60_000;

let cache: { at: number; value: LicenseConfig } | null = null;

/** 清空缓存（测试用；生产不需要）。 */
export function resetLicenseConfigCache(): void {
  cache = null;
}

export interface ConfigRow {
  key: string;
  value: string;
}

function asString(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

/** 价目 JSON 的宽容解析：字段不全就整条丢弃（宁可不卖，也不要卖错价）。 */
export function parsePlan(raw: string): AipayPlan | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const o = parsed as Record<string, unknown>;
  const amount = asString(o.amount);
  const asset = asString(o.asset).toUpperCase();
  const chainKey = asString(o.chainKey);
  if (!amount || !asset || !chainKey) return null;
  // 金额必须是正的十进制字符串（不接受科学计数法、不接受 0 / 负数）
  if (!/^(?:0|[1-9]\d{0,8})(?:\.\d{1,6})?$/.test(amount)) return null;
  if (!(Number(amount) > 0)) return null;
  const description = asString(o.description) || DEFAULT_PLAN.description;
  return { amount, asset, chainKey, description: description.slice(0, 120) };
}

/**
 * 读整份支付配置（含解密）。
 *
 * 失败语义：D1 抛错 → 返回 `enabled:false` 的空配置且**不写缓存**（一次抖动不该让购买
 * 静默停 60 秒）；解密失败 → 该字段为空（apiKey 空即视为未配置）。
 */
export async function readLicenseConfig(db: LicenseDb, env: ConfigEnv | undefined, nowMs = Date.now()): Promise<LicenseConfig> {
  if (cache && nowMs - cache.at < CONFIG_CACHE_MS) return cache.value;

  let rows: ConfigRow[];
  try {
    const result = await db.prepare('SELECT key, value FROM license_config').all<ConfigRow>();
    rows = Array.isArray(result?.results) ? result.results : [];
  } catch {
    return { ...EMPTY_CONFIG };
  }

  const raw = new Map<string, string>();
  for (const row of rows) {
    if (!row || typeof row.key !== 'string') continue;
    raw.set(row.key, typeof row.value === 'string' ? row.value : '');
  }

  const encKey = typeof env?.CFG_ENC_KEY === 'string' ? env.CFG_ENC_KEY : '';
  // 密文字段必须解密；没有密钥时保持空（fail-closed）
  const apiKey = await decryptConfigValue(raw.get('aipay.apiKey') ?? '', encKey);
  const webhookSecret = await decryptConfigValue(raw.get('aipay.webhookSecret') ?? '', encKey);
  const baseUrlRaw = raw.get('aipay.baseUrl') ?? '';
  const baseUrlPlain = baseUrlRaw ? await decryptConfigValue(baseUrlRaw, encKey) : null;

  // 总开关：新键存在就以新键为准（哪怕它是 '0'）；只在完全没有新键时才看老键，
  // 这样「后台点关闭」不会被一行遗留的 aipay.enabled=1 顶回来。
  const masterRaw = raw.get('payments.enabled');
  const enabled = masterRaw === undefined
    ? (raw.get('aipay.enabled') ?? '').trim() === '1'
    : masterRaw.trim() === '1';

  const value: LicenseConfig = {
    enabled,
    baseUrl: (baseUrlPlain || DEFAULT_BASE_URL).replace(/\/+$/, '') || DEFAULT_BASE_URL,
    merchantId: (raw.get('aipay.merchantId') ?? '').trim(),
    apiKey: (apiKey ?? '').trim(),
    webhookSecret: (webhookSecret ?? '').trim(),
    plan: parsePlan((raw.get('aipay.plan') ?? '').trim()),
    minVersion: normalizeMinVersion(raw.get('app.min_version') ?? ''),
    required: (raw.get('license.required') ?? '').trim() === '1',
  };

  cache = { at: nowMs, value };
  return value;
}

/** 能否真的下单：开关 + key + 价目齐全。缺一项就只能诚实地回 `unavailable`。 */
export function isPurchasable(config: LicenseConfig): boolean {
  return config.enabled && !!config.baseUrl && !!config.apiKey && !!config.plan;
}
