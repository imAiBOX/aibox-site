// License helpers（离线 node --test 可测的纯逻辑层）——激活码 / 激活码的格式、状态机与限速判定。
//
// 职责边界：码归一化与校验 + 请求体校验 + 激活/恢复/校验三个状态机 + 限速桶键与 SQL。
// Pages Function（`api/license/*.ts`）只做「读库 → 调这里判定 → 按判定写库 → 出 JSON」的薄胶水。
//
// 为什么状态机必须在这里（而不是散在三个接口里）：三个接口共享同一份「码 / 设备」事实，
// 判定写散了就一定会分叉（后台说已用、接口说可用）。这里每个决定都可以离线复算。
//
// 防破解的诚实定位：这是「引导付费」不是 DRM。本地凭证可改、签名密钥能被抠出来，
// 真正的裁决只有服务端（激活 / 恢复 / 吊销）说了算。
//
// 隐私：本模块只吃客户端算好的 `deviceHash`（SHA-256 十六进制）；接触不到也不接收原始
// 硬件 UUID、IP、UA。IP 只由调用方哈希成限速键（`hashKey`），原文不落库。

// ---------------------------------------------------------------------------
// 码：32 符号表
// ---------------------------------------------------------------------------

/**
 * 32 符号表：24 个字母（A–Z 去掉 I/O）+ 8 个数字（2–9）。
 *
 * 排除 `O/0` 与 `I/1` 是刻意的：码会被手抄、口述、转发，这四个字符在常见字体里无法区分。
 * 容量 32⁸ ≈ 1.1×10¹²，撞码概率可忽略（后台生成时仍然查重兜底）。
 *
 * **不要**在输入侧做「O→0」之类的猜测替换：猜错比报错更伤人。统一 `toUpperCase()` 后
 * 按本表的字符集校验，含 O/I/0/1 的码直接判非法（`invalid-code`），文案说清楚「码里没有 0/O/1/I」。
 */
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** 码长度（固定 8 位）。 */
export const CODE_LENGTH = 8;

/** 合法码形状（与 CODE_ALPHABET 同源；改字符表必须同步改这里）。 */
export const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;

/** 请求体里码字段的原始长度上限（防超长 payload；归一化后再按 CODE_RE 校验）。 */
export const RAW_CODE_MAX = 64;

/** 设备指纹哈希（客户端算的 SHA-256 小写十六进制，64 字符）。 */
export const DEVICE_HASH_RE = /^[0-9a-f]{64}$/;

/** `os` / `appVersion` 的长度上限（只落库做运营参考，不参与判定）。 */
export const OS_MAX = 32;
export const APP_VERSION_MAX = 32;

/** 请求体上限：正常一条 ≈ 200B，1KB 足够且防垃圾。 */
export const LICENSE_MAX_BODY_BYTES = 1024;

/**
 * 归一化码：去空白 / 连字符 → 转大写。
 *
 * 为什么允许去空格和 `-`：这两类字符**不在**字符表里，删掉不可能造成歧义（`ABCD-EFGH`
 * 与 `ABCDEFGH` 只可能是同一个码）；而客服转发时被折行、粘贴带空格是真实发生的事。
 * 字母 `O/0/I/1` 一律不替换、不猜——归一到非法就是非法，交给上层回 `invalid-code`。
 */
export function normalizeCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const s = raw.replace(/[\s\u3000-]+/g, '').toUpperCase();
  return s.length > RAW_CODE_MAX ? '' : s;
}

/** 归一化后是否是一个形状合法的码（不看库里有没有）。 */
export function isValidCode(raw: unknown): boolean {
  return CODE_RE.test(normalizeCode(raw));
}

/**
 * 随机生成一个码（服务端用；测试可注入 `randomBytes`）。
 *
 * 为什么不取模：32 个符号正好是 2⁵，一个字节切出 5 bit 就是**无偏**的分布——不需要拒绝采样。
 * 8 个符号 = 40 bit = 恰好 5 字节，一个随机块刚好排满，没有浪费。
 */
export function randomCode(randomBytes: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const bytes = randomBytes(5);
  let out = '';
  let buffer = 0;
  let bits = 0;
  for (const b of bytes) {
    buffer = (buffer << 8) | b;
    bits += 8;
    while (bits >= 5 && out.length < CODE_LENGTH) {
      bits -= 5;
      out += CODE_ALPHABET[(buffer >> bits) & 31];
    }
    if (out.length === CODE_LENGTH) break;
  }
  return out;
}

/** 归一化设备哈希：转小写后必须严格 64 位十六进制；否则空串（= 请求非法）。 */
export function normalizeDeviceHash(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const s = raw.trim().toLowerCase();
  return DEVICE_HASH_RE.test(s) ? s : '';
}

/**
 * 可选文本字段（只落库做参考）：去控制字符、截断。
 * 导出是给订单模块（`os` / `appVersion` 同样要进后台表格）复用同一套清洗，避免两处口径分叉。
 */
export function cleanText(raw: unknown, max: number): string {
  if (typeof raw !== 'string') return '';
  // 只留可打印字符：这些值会进后台表格与 CSV，不允许换行/控制字符穿过去
  return raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

// ---------------------------------------------------------------------------
// 请求体
// ---------------------------------------------------------------------------

export type LicenseFailReason =
  | 'invalid-code'
  // 码本身还在有效期之外（后台给码设了到期时间，过期即按未激活处理）
  | 'expired'
  | 'code-used'
  | 'revoked'
  | 'device-already-active'
  | 'rate-limited'
  | 'bad-request'
  | 'not-bound'
  | 'not-found'
  | 'mismatch'
  // 客户端版本低于后台设置的最低可用版本：请升级客户端后重试（不是网络故障）
  | 'update-required'
  // 支付总开关关着：**不是**故障，是运营选择不卖。客户端据此隐藏购买入口，
  // 不能与 `unavailable`（连不上/没配好）共用一条文案。
  | 'payment-disabled'
  | 'unavailable';

export interface ActivateRequest {
  code: string;
  deviceHash: string;
  os: string;
  appVersion: string;
}

export type Parsed<T> = { ok: true; value: T } | { ok: false; reason: LicenseFailReason };

function asObject(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
}

/**
 * `POST /api/license/activate` 的请求体。
 * 码形状不合法 → `invalid-code`（不是 `bad-request`）：这两种情况对用户的含义完全不同
 * （「码打错了」vs「客户端传错了」），混在一起会让客户端只能显示一句无用的「请求无效」。
 */
export function parseActivateRequest(body: unknown): Parsed<ActivateRequest> {
  const o = asObject(body);
  if (!o) return { ok: false, reason: 'bad-request' };
  const deviceHash = normalizeDeviceHash(o.deviceHash);
  if (!deviceHash) return { ok: false, reason: 'bad-request' };
  const code = normalizeCode(o.code);
  if (!code) return { ok: false, reason: 'bad-request' };
  if (!CODE_RE.test(code)) return { ok: false, reason: 'invalid-code' };
  return {
    ok: true,
    value: { code, deviceHash, os: cleanText(o.os, OS_MAX), appVersion: cleanText(o.appVersion, APP_VERSION_MAX) },
  };
}

/** `POST /api/license/restore` 的请求体（只要设备哈希）。 */
export function parseRestoreRequest(body: unknown): Parsed<{ deviceHash: string }> {
  const o = asObject(body);
  if (!o) return { ok: false, reason: 'bad-request' };
  const deviceHash = normalizeDeviceHash(o.deviceHash);
  if (!deviceHash) return { ok: false, reason: 'bad-request' };
  return { ok: true, value: { deviceHash } };
}

/**
 * `POST /api/license/verify` 的请求体。
 * 码形状不合法 → `not-found`（校验接口只回答「这个码现在是否有效」，不区分「打错了」与「不存在」）。
 */
export function parseVerifyRequest(body: unknown): Parsed<{ code: string; deviceHash: string }> {
  const o = asObject(body);
  if (!o) return { ok: false, reason: 'bad-request' };
  const deviceHash = normalizeDeviceHash(o.deviceHash);
  if (!deviceHash) return { ok: false, reason: 'bad-request' };
  const code = normalizeCode(o.code);
  if (!CODE_RE.test(code)) return { ok: false, reason: 'not-found' };
  return { ok: true, value: { code, deviceHash } };
}

// ---------------------------------------------------------------------------
// 状态机
// ---------------------------------------------------------------------------

/** 库里读出来的码行（只声明用到的列）。 */
export interface CodeRow {
  code: string;
  status: string;
  device_hash: string;
  activated_at: number;
  /** 跟随这条码下发给用户看的文本（可空）；不进令牌，见 CODE-PAYLOAD 规格 §1.3 */
  payload?: string;
  /** 码的到期时间（epoch ms；0/缺省 = 不限期）。后台改成有限期后，下一次校验即生效。 */
  expires_at?: number;
}

/**
 * 码是否已过期。
 *
 * 放在**服务端**判定（而不是让客户端读一个时间自己比）：客户端时钟可以乱改，
 * 而「过期」是收钱/发货的边界，必须只有一处裁判。
 * 0 = 不限期（产品默认），不是「1970 年就过期」。
 */
export function isCodeExpired(codeRow: CodeRow | null | undefined, nowMs: number): boolean {
  const at = Number(codeRow?.expires_at ?? 0) || 0;
  return at > 0 && nowMs >= at;
}

/** 库里读出来的设备行。 */
export interface DeviceRow {
  device_hash: string;
  code: string;
  activated_at: number;
}

export type ActivateDecision =
  | { action: 'activate' }
  /** 同码同设备重复激活：算成功但不写库（幂等），回原激活时间。 */
  | { action: 'idempotent'; activatedAt: number }
  | { action: 'reject'; reason: LicenseFailReason };

/**
 * 激活判定（服务端权威）。
 *
 * 判定顺序与理由：
 * 1. 码不存在 → `invalid-code`（与形状非法同一个出口，避免用这个接口探测「哪些码存在」）；
 * 2. 码已吊销 → `revoked`（**先于**「已使用」：吊销是运营的明确动作，用户要看到正确答案）；
 * 3. 码已激活且就是这台设备 → 幂等成功（重装后重试不能报错）；
 * 4. 码已激活、别的设备 → `code-used`；
 * 5. 码未使用，但这台设备已绑别的码 → `device-already-active`
 *    （一台设备同时只认一个码，否则「激活数」失去意义；换机/换码走后台解绑）；
 * 6. 其余 → 允许激活。
 *
 * 「同码同设备」比的是**本次请求的 deviceHash**，不是设备行：设备行被人工清掉而码还绑着这台
 * 机器时，用户重装后点激活仍然应该成功（否则只能找客服解绑）。
 */
export function decideActivate(
  codeRow: CodeRow | null,
  deviceRow: DeviceRow | null,
  deviceHash: string,
): ActivateDecision {
  if (!codeRow) return { action: 'reject', reason: 'invalid-code' };
  if (codeRow.status === 'revoked') return { action: 'reject', reason: 'revoked' };
  if (codeRow.status === 'active') {
    if (codeRow.device_hash && codeRow.device_hash === deviceHash) {
      return { action: 'idempotent', activatedAt: codeRow.activated_at || 0 };
    }
    return { action: 'reject', reason: 'code-used' };
  }
  if (deviceRow && deviceRow.code && deviceRow.code !== codeRow.code) {
    return { action: 'reject', reason: 'device-already-active' };
  }
  return { action: 'activate' };
}

export type RestoreDecision =
  | { action: 'restore'; code: string; activatedAt: number }
  | { action: 'reject'; reason: LicenseFailReason };

/**
 * 恢复判定：「这台机器以前激活过」→ 免码。
 *
 * - 设备没有绑定记录 → `not-bound`（重装后第一次点恢复就该看到这句，而不是「码无效」）；
 * - 码被吊销 → `revoked`；
 * - 码行已经不存在（被人手删）→ `not-bound`：可执行的下一步和「从没激活过」一样，都是「找客服要码」。
 */
export function decideRestore(deviceRow: DeviceRow | null, codeRow: CodeRow | null): RestoreDecision {
  if (!deviceRow || !deviceRow.code) return { action: 'reject', reason: 'not-bound' };
  if (!codeRow) return { action: 'reject', reason: 'not-bound' };
  if (codeRow.status === 'revoked') return { action: 'reject', reason: 'revoked' };
  const activatedAt = codeRow.activated_at || deviceRow.activated_at || 0;
  return { action: 'restore', code: codeRow.code, activatedAt };
}

export type VerifyDecision = { ok: true } | { ok: false; reason: LicenseFailReason };

/**
 * 静默校验判定（客户端最多 7 天一次，断网/失败不拦人）。
 *
 * - 码不存在（含形状非法）→ `not-found`；
 * - 已吊销 → `revoked`：这是客户端**唯一**该降级为只读的答案；
 * - 绑定不是这台设备 → `mismatch`；
 * - 码还在但从未激活（unused）→ `mismatch`：没有有效绑定，和「换机了」是同一类事实。
 */
export function decideVerify(codeRow: CodeRow | null, deviceHash: string): VerifyDecision {
  if (!codeRow) return { ok: false, reason: 'not-found' };
  if (codeRow.status === 'revoked') return { ok: false, reason: 'revoked' };
  if (codeRow.status !== 'active' || codeRow.device_hash !== deviceHash) return { ok: false, reason: 'mismatch' };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// 限速（D1 小时桶，不用 KV：KV 免费只有 1000 写/日）
// ---------------------------------------------------------------------------

/** 同 deviceHash 每小时的请求上限。 */
export const RATE_DEVICE_PER_HOUR = 10;
/** 同 IP 每小时的请求上限（比设备额度宽：一个出口后面可能有多台机器）。 */
export const RATE_IP_PER_HOUR = 30;

export const HOUR_MS = 3_600_000;

/**
 * 小时序号（`license_rate.minute` 列里存的就是它）。
 * 一小时一行 = 1 次写；用分钟桶则一次激活也要 60 行，纯属浪费额度。
 */
export function hourBucket(nowMs: number): number {
  return Math.floor(nowMs / HOUR_MS);
}

/** 单条 SQL 完成自增 + 读回（成本 = 1 行写入）。 */
export const RATE_SQL = `INSERT INTO license_rate (key, minute, count) VALUES (?, ?, 1)
ON CONFLICT(key, minute) DO UPDATE SET count = count + 1
RETURNING count`;

/** 超限判定：`count` 已含本次请求，所以是 `>`。 */
export function isRateLimited(count: unknown, limit: number): boolean {
  return typeof count === 'number' && count > limit;
}

/** 限速键：设备键用哈希前 16 位，IP 键用 IP 的哈希（原文不落库）。 */
export function rateKeys(deviceHash: string, ipHash: string): Array<{ key: string; limit: number }> {
  return [
    { key: `a:${deviceHash.slice(0, 16)}`, limit: RATE_DEVICE_PER_HOUR },
    { key: `ip:${ipHash.slice(0, 16)}`, limit: RATE_IP_PER_HOUR },
  ];
}

/**
 * 限速键用的哈希（SHA-256 前 8 字节 = 16 hex）。
 *
 * 为什么不是直接存 IP：IP 是个人数据，且限速只需要「同一个来源算同一个桶」；
 * 加盐没有意义（IPv4 空间可枚举），这里只是缩短 + 避免原文落库。
 */
export async function hashKey(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(digest)]
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * 客户端 IP（只用于算限速键，**不落库、不落日志**）。
 * 缺头时给固定占位：所有取不到 IP 的请求共用一个桶，宁可偶发限速，也不要伪造一个「唯一来源」。
 */
export function clientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    'unknown'
  );
}
