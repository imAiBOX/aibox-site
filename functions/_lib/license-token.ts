// 授权令牌（`ablt1`）的签发与验签 —— 三仓共同契约，规格见站点规格 §2。
//
// 一句话：本地 `license.json` 不再是「凭证」，只是「票据的信封」；真正的凭证是服务端用
// Ed25519 私钥签出的 `token`。改本地文件里的码 / 拷别人的文件都会因为**签不出来**或
// **`deviceHash` 不匹配**而失效。
//
// 诚实边界（写进代码里，别让下一个人误会）：这挡住的是「改个文本就能白嫖」，
// **挡不住**逆向二进制。反调试不在本轮范围内，也不打算做。
//
// 为什么签名实现放在这里而不是接口文件里：三个接口（activate / restore / verify）都要签发，
// 客户端（Rust）也要按同一份字节口径验签。签名输入是**ASCII 串**而不是「重新序列化后的 JSON」，
// 就是为了让两端只需要对「字节」达成一致，不需要对 JSON 的键序、空格、转义达成一致。
//
// 运行时兼容：Cloudflare Workers 自 2023-04 起支持标准 `Ed25519`（Secure Curves），
// Node 22 的 WebCrypto 也支持同一套 API，所以 `node --test` 跑的是**生产同一段代码**。
// 全程零依赖：只用 `crypto.subtle`。

/**
 * 令牌前缀（第一段）。客户端第一步就是查它，不认识就整条拒绝。
 * `ablt` = AiBOX License Token，`1` = 格式版本（与 payload 里的 `v` 是两件事：
 * `v` 是语义版本，前缀版本是编码版本）。
 */
export const TOKEN_PREFIX = 'ablt1';

/** payload 语义版本。客户端只认 `1`，其余一律当未激活。 */
export const TOKEN_VERSION = 1;

/** 当前唯一的签名密钥 id。客户端内置 `kid → 公钥` 表，换钥就加新 kid，不覆盖旧值。 */
export const TOKEN_KID = 'k1';

/** 令牌有效期（30 天）。每次 `verify` 都重新签发，所以是**滚动**续期，不是「30 天后集体过期」。 */
export const TOKEN_TTL_SEC = 2_592_000;

/**
 * 内置公钥表（**公开信息**，与客户端 `license-pubkey-k1.txt` 同一份值）。
 * 这里存一份是为了让测试能断言「kid 与公钥的对应关系」不会在改动中被写反；
 * 私钥不在这里、也不在任何仓库里（只在 Worker secret）。
 */
export const TOKEN_PUBKEYS: Record<string, string> = {
  k1: 'F5K13kv-w4wJV2z42DD6cW6SQhQUbh7CEURBr3Vq2ls',
};

/**
 * Ed25519 PKCS8 的固定前缀：`302e020100300506032b657004220420` 后面直接拼 32 字节 seed。
 *
 * 为什么要手拼 DER：Worker secret 里存的是「32 字节 seed」（最不容易被误格式化），
 * 而 WebCrypto 只吃完整 PKCS8。Node 与 Workers 都不支持从 seed 直接建私钥，
 * 于是这 16 字节前缀就是「seed → PKCS8」的唯一桥梁。**一个字节都不能改**（改了就是另一条曲线）。
 */
const PKCS8_ED25519_PREFIX = '302e020100300506032b657004220420';

const B64URL_TABLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64URL_REVERSE: Record<string, number> = Object.fromEntries(
  [...B64URL_TABLE].map((ch, i) => [ch, i]),
);

/** base64url **无 padding**（`-`/`_`）。客户端按同一规则拼串，所以这里不允许出现 `=`。 */
export function b64url(input: Uint8Array | ArrayBuffer): string {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += B64URL_TABLE[(n >> 18) & 63] + B64URL_TABLE[(n >> 12) & 63] + B64URL_TABLE[(n >> 6) & 63] + B64URL_TABLE[n & 63];
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i] << 16;
    out += B64URL_TABLE[(n >> 18) & 63] + B64URL_TABLE[(n >> 12) & 63];
  } else if (rest === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += B64URL_TABLE[(n >> 18) & 63] + B64URL_TABLE[(n >> 12) & 63] + B64URL_TABLE[(n >> 6) & 63];
  }
  return out;
}

/** base64url 解码；非法字符返回 null（**不猜**、不跳过——签名输入错一个字节就该整条拒绝）。 */
export function b64urlToBytes(text: string): Uint8Array | null {
  if (typeof text !== 'string') return null;
  const s = text.replace(/=+$/, ''); // 容忍尾部 padding（粘贴场景），但内容必须是字母表内的字符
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
 * 读 secret 里的 32 字节 seed。
 *
 * 宽进严出：`wrangler secret put` 时人可能粘成标准 base64（含 `+`/`/`/`=`），
 * 这里两种字母表都收；但**长度必须正好 32 字节**，否则视为未配置（fail-closed）。
 */
export function decodeSeed(secret: unknown): Uint8Array | null {
  if (typeof secret !== 'string') return null;
  const normalized = secret.trim().replace(/\+/g, '-').replace(/\//g, '_');
  const bytes = b64urlToBytes(normalized);
  if (!bytes || bytes.length !== 32) return null;
  return bytes;
}

/** seed → PKCS8 DER（见前缀注释）。 */
export function seedToPkcs8(seed: Uint8Array): Uint8Array {
  if (seed.length !== 32) throw new Error('seed must be 32 bytes');
  const prefix = new Uint8Array(PKCS8_ED25519_PREFIX.length / 2);
  for (let i = 0; i < prefix.length; i += 1) {
    prefix[i] = Number.parseInt(PKCS8_ED25519_PREFIX.slice(i * 2, i * 2 + 2), 16);
  }
  const der = new Uint8Array(prefix.length + seed.length);
  der.set(prefix, 0);
  der.set(seed, prefix.length);
  return der;
}

// 导入后的私钥缓存：同一 isolate 内每单都重导一次是纯浪费（importKey 是异步 + 有成本）。
// 键是 seed 的 base64url，所以**换钥会自然失效**（不同 seed = 不同缓存条目）。
const keyCache = new Map<string, Promise<CryptoKey>>();

async function signingKey(seed: Uint8Array): Promise<CryptoKey> {
  const cacheKey = b64url(seed);
  const cached = keyCache.get(cacheKey);
  if (cached) return cached;
  const promise = crypto.subtle.importKey('pkcs8', seedToPkcs8(seed), { name: 'Ed25519' }, false, ['sign']);
  keyCache.set(cacheKey, promise);
  // 导入失败不要留在缓存里（否则一次坏 secret 会把这个 isolate 永久钉死）
  promise.catch(() => keyCache.delete(cacheKey));
  return promise;
}

export interface TokenPayload {
  code: string;
  deviceHash: string;
  iat: number;
  exp: number;
  kid: string;
}

/**
 * payload 的 JSON 字节口径（**键序固定**，客户端不重排、不重新序列化）。
 *
 * 键序：`code`, `deviceHash`, `exp`, `iat`, `kid`, `v` —— 与规格 §2 逐字一致。
 * 想改这里的人请注意：改键序 = 改契约 = 所有已发布客户端立刻验签失败。
 */
export function tokenPayloadJson(payload: TokenPayload): string {
  return JSON.stringify({
    code: payload.code,
    deviceHash: payload.deviceHash,
    exp: payload.exp,
    iat: payload.iat,
    kid: payload.kid,
    v: TOKEN_VERSION,
  });
}

/** 被签名的 ASCII 串：`ablt1.` + b64url(payloadJSON)。**不含**第三段（签名本身）。 */
export function signingInput(payload: TokenPayload): string {
  return `${TOKEN_PREFIX}.${b64url(new TextEncoder().encode(tokenPayloadJson(payload)))}`;
}

/**
 * 签发。任何异常都向上抛，由调用方转成 `unavailable`（接口层绝不 5xx）。
 */
export async function signToken(payload: TokenPayload, seed: Uint8Array): Promise<string> {
  const input = signingInput(payload);
  const sig = await crypto.subtle.sign({ name: 'Ed25519' }, await signingKey(seed), new TextEncoder().encode(input));
  return `${input}.${b64url(new Uint8Array(sig))}`;
}

export interface IssuedToken {
  token: string;
  /** 毫秒时间戳（客户端存 `license.json` 用；令牌里的是秒）。 */
  expiresAt: number;
  iat: number;
  exp: number;
}

/**
 * 由 `code + deviceHash` 生成一条新令牌（`iat = now`，`exp = iat + 30 天`）。
 * seed 为 null（未配置 / 形状不对）→ 返回 null，调用方回 `unavailable`。
 */
export async function mintToken(
  args: {
    code: string;
    deviceHash: string;
    seed: Uint8Array | null;
    nowMs: number;
    /** 码本身的到期时间（epoch ms；0/缺省 = 不限期）。令牌 exp 取两者更早的那个。 */
    codeExpiresAt?: number;
  },
): Promise<IssuedToken | null> {
  const { code, deviceHash, seed, nowMs } = args;
  if (!seed) return null;
  const iat = Math.floor(nowMs / 1000);
  // 有限期的码不能签出比它更长的票：否则用户到期后还能靠旧票再跑 30 天
  const cap = Number(args.codeExpiresAt ?? 0);
  const capSec = cap > 0 ? Math.floor(cap / 1000) : 0;
  const exp = capSec > 0 && capSec < iat + TOKEN_TTL_SEC ? capSec : iat + TOKEN_TTL_SEC;
  try {
    const token = await signToken({ code, deviceHash, iat, exp, kid: TOKEN_KID }, seed);
    return { token, expiresAt: exp * 1000, iat, exp };
  } catch {
    return null;
  }
}

export type TokenEnv = { LICENSE_SIGNING_KEY?: string };

/**
 * 接口层用的便捷入口：从 `env.LICENSE_SIGNING_KEY` 取 seed 并签发。
 *
 * 缺 secret / secret 形状不对 / 签名抛错 → 一律 null（= `unavailable`）。
 * 为什么不是 5xx：客户端把 5xx 当网络抖动会反复重试并弹窗；而这里的事实是
 * 「服务端暂时签不出票」，客户端该做的是**保留现有本地状态**、稍后再试。
 */
export async function issueLicenseToken(
  env: TokenEnv | undefined,
  args: { code: string; deviceHash: string; nowMs: number; codeExpiresAt?: number },
): Promise<IssuedToken | null> {
  return mintToken({ ...args, seed: decodeSeed(env?.LICENSE_SIGNING_KEY) });
}

/**
 * 验签（服务端测试用；客户端 Rust 侧是同一套判定）。
 *
 * `publicKeyB64url` 是原始 32 字节公钥的 base64url。返回 payload 或 null（**任何**不符都 null，
 * 不区分「签名错」与「字段错」——调用方只需要「能用 / 不能用」）。
 */
export async function verifyToken(token: unknown, publicKeyB64url: string): Promise<TokenPayload | null> {
  if (typeof token !== 'string' || token.length > 1024) return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) return null;
  const [, payloadPart, sigPart] = parts;
  const payloadBytes = b64urlToBytes(payloadPart);
  const sigBytes = b64urlToBytes(sigPart);
  const pubBytes = b64urlToBytes(publicKeyB64url);
  if (!payloadBytes || !sigBytes || !pubBytes) return null;
  if (sigBytes.length !== 64 || pubBytes.length !== 32) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch {
    return null;
  }
  const payload = parsed as Partial<TokenPayload> & { v?: unknown };
  if (!payload || typeof payload !== 'object') return null;
  if (payload.v !== TOKEN_VERSION) return null;
  if (payload.kid !== TOKEN_KID) return null;
  if (typeof payload.code !== 'string' || typeof payload.deviceHash !== 'string') return null;
  if (typeof payload.iat !== 'number' || typeof payload.exp !== 'number') return null;

  try {
    const key = await crypto.subtle.importKey('raw', pubBytes, { name: 'Ed25519' }, false, ['verify']);
    const ok = await crypto.subtle.verify(
      { name: 'Ed25519' },
      key,
      sigBytes,
      new TextEncoder().encode(`${TOKEN_PREFIX}.${payloadPart}`),
    );
    if (!ok) return null;
  } catch {
    return null;
  }
  return { code: payload.code, deviceHash: payload.deviceHash, iat: payload.iat, exp: payload.exp, kid: payload.kid };
}
