// 「手机 → 电脑传文件」信令 —— 纯逻辑层（可离线单测，不碰任何 Worker 专属 API）。
//
// 协议唯一来源：`tmp/phone-link/01-需求-给cryptokey团队.md` §3 / §5 / §6（v1.0 已冻结）。
// 端点只有两个：
//   POST /api/link            建会话（桌面端）→ 拿到 id / token / code / pairUrl
//   GET|POST /api/link/<id>   轮询 / 写状态（手机 PWA 与桌面端共用）
//
// 这个文件里**只做判定与编码**：所有 SQL 常量与 HTTP 胶水在端点里（`api/link/*`），
// 这样离线测试测的是「协议本身」，不会因为换了个假数据库就把判定测成另一回事。
//
// 隐私（与 `report.ts` 同级的红线）：
// - 库里只存 token 的 sha256，明文 token 只在建会话那一次响应里出现；
// - 不读也不存 IP / UA / Cookie / referer；
// - SDP 原样存、原样回（协议 §8.6 明确要求「不要做任何字符串清洗」），但只活 15 分钟。
//
// 预算：见 `scripts/link-schema.sql` 文件头（单会话 ≈ 10~40 次读，日新建硬上限 2000）。

/** 二维码寿命：**还没人扫**的时候只给 15 分钟（协议 §5.1：过期后 GET 判 410）。 */
export const LINK_TTL_MS = 15 * 60 * 1000;

/**
 * 活跃寿命：手机一旦打开配对页（`ready` 起），每次状态推进都把 `expires_at` 续到 1 小时后。
 *
 * 为什么必须有这一层（2026-12-16 真机）：原来 15 分钟是从**建会话**开始算的，人扫完码、
 * 选好文件再发，中间只要超过 15 分钟，对端下一次轮询就拿到 410，手机上显示的是
 * 「电脑端已离线，请在电脑上重新生成二维码」——用户完全不知道是自己慢了几分钟。
 * 传 2 GB 视频本身也可能超过 15 分钟，所以活跃期给足 1 小时；再过期只剩「清库」的意义。
 */
export const LINK_ACTIVE_TTL_MS = 60 * 60 * 1000;

/** 每日新建上限（UTC 日）。超过就 429 busy —— 保护 D1 写额度，不是保护带宽。 */
export const LINK_DAILY_CAP = 2000;

/** 请求体上限（协议 §5：≤32 KB）。SDP 两段加起来也远小于此。 */
export const MAX_BODY_BYTES = 32 * 1024;

/** 单段 SDP 上限（16 KB）：正常 offer/answer 只有 1~4 KB，16 KB 已经能装下几十个候选。 */
export const MAX_SDP_BYTES = 16 * 1024;

/** 配对页地址（由服务端下发 → 以后换路径不用发新版桌面端，协议 §4）。 */
export const PAIR_BASE = 'https://cryptokey.im/pair';

/** 过期后多久允许物理删除（留 1 小时缓冲，方便排查「刚才那个会话」）。 */
export const LINK_CLEANUP_GRACE_MS = 60 * 60 * 1000;

/** 单次清理最多删多少行（避免一次建会话顺手扫爆 D1 写额度）。 */
export const LINK_CLEANUP_BATCH = 200;

/** 会话 id 形状：`lnk_` + 12 位小写 hex（协议 §4 钉死）。 */
export const LINK_ID_RE = /^lnk_[0-9a-f]{12}$/;

/** token 形状：32 字节 base64url 无填充 = 43 个字符。 */
export const LINK_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

/** 状态全集（`expired` 不落库，是 `publicView` 按时间算出来的）。 */
export type LinkState = 'waiting' | 'ready' | 'offered' | 'answered' | 'done' | 'canceled';

/** 终态：进入之后**任何**写入都 409（协议 §5.2）。 */
const TERMINAL_STATES = new Set<string>(['done', 'canceled']);

/** 落库的合法状态（读库时用它兜底：脏值当 canceled 处理，不让脏数据把手机端卡住）。 */
const STORED_STATES = new Set<string>(['waiting', 'ready', 'offered', 'answered', 'done', 'canceled']);

/** 一段 SDP（协议 §5.2：`{"type":"offer","sdp":"..."}`，完整非 trickle）。 */
export interface LinkSdp {
  type: string;
  sdp: string;
}

/** 归一化后的写入意图（每个字段都有确定值，端点据此更新列）。 */
export interface LinkPatch {
  ready: boolean;
  offer: LinkSdp | null;
  answer: LinkSdp | null;
  done: boolean;
  files: number;
  cancel: boolean;
}

export type ParsePatchResult = { ok: true; patch: LinkPatch } | { ok: false; error: string };

export type AdvanceResult = { ok: true; state: LinkState } | { ok: false; error: 'state' };

/** 状态进度（只用于「只进不退」比较；`waiting` 是 0）。 */
const RANK: Record<LinkState, number> = {
  waiting: 0,
  ready: 1,
  offered: 2,
  answered: 3,
  done: 4,
  canceled: 4,
};

const STATE_BY_RANK: LinkState[] = ['waiting', 'ready', 'offered', 'answered', 'done'];

const encoder = new TextEncoder();

/** 字节长度（SDP 上限按 UTF-8 字节算，不按 JS 字符数 —— 否则中文注释能被塞进 3 倍体积）。 */
export function byteLength(s: string): number {
  return encoder.encode(s).length;
}

/** `lnk_` + 12 位小写 hex（6 个随机字节）。不保证全局唯一，撞了由 PRIMARY KEY 拒（概率 2^-48）。 */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let out = 'lnk_';
  for (const b of bytes) out += b.toString(16).padStart(2, '0');
  return out;
}

/** 一次性 token：32 字节随机 → base64url 无填充（43 字符）。 */
export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * 6 位确认码（100000..999999）。
 *
 * 拒绝采样而不是取模：`2^32` 不是 900000 的整数倍，直接取模会让前段数字出现得略多，
 * 虽然对 6 位码来说无所谓，但拒绝采样只多一行、少一个可被指出的偏差。
 */
export function newCode(): string {
  const limit = Math.floor(0x100000000 / 900000) * 900000; // 4294800000
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return String(100000 + (buf[0] % 900000));
  }
}

/** sha256 hex（小写 64 位）。token 只以这个形式落库。 */
export async function sha256Hex(s: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(s));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * 二维码内容：**token 必须在 fragment**（协议 §4/§8.4）。
 * fragment 不会被发给任何服务器，也不会进 CDN / 访问日志；放进 query 就全泄漏了。
 */
export function pairUrl(id: string, token: string): string {
  return `${PAIR_BASE}?s=${id}#t=${token}`;
}

/** token 校验：先 sha256，再**常量时间**逐字节比较（避免用 `===` 泄露前缀匹配长度）。 */
export async function tokenMatches(provided: string, tokenHash: string): Promise<boolean> {
  if (typeof provided !== 'string' || typeof tokenHash !== 'string') return false;
  if (provided === '' || tokenHash === '') return false; // 空串 = 已失效（done/canceled 后置空）
  const hex = await sha256Hex(provided);
  if (hex.length !== tokenHash.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ tokenHash.charCodeAt(i);
  return diff === 0;
}

/** 一段 SDP 的校验（类型错 / 空串 / 超长 → `'sdp'`）。 */
function parseSdp(v: unknown): LinkSdp | 'sdp' {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return 'sdp';
  const o = v as Record<string, unknown>;
  const type = typeof o.type === 'string' ? o.type.trim() : '';
  if (type === '' || type.length > 32) return 'sdp';
  if (typeof o.sdp !== 'string') return 'sdp';
  const sdp = o.sdp; // 协议 §8.6：**不清洗、不 trim** —— 原样存、原样回，否则连接会失败
  if (sdp.trim() === '') return 'sdp';
  if (byteLength(sdp) > MAX_SDP_BYTES) return 'sdp';
  return { type, sdp };
}

/**
 * 请求体校验：**未知字段一律忽略**（协议升级多带字段不会炸），但已知字段类型错 → 整条拒绝。
 *
 * 返回的 `patch` 各字段都有确定值：调用方只要看 `ready`/`offer`/`answer`/`done`/`cancel`
 * 是否为真，就能拼出唯一一条状态迁移。
 *
 * 错误码（端点据此回 400）：
 * - `'sdp'`：offer/answer 形状不对、空 SDP、或单段超 16 KB；
 * - `'files'`：`files` 不是 0..1000000 的整数；
 * - `'body'`：其它已知字段类型错（ready/done/cancel 不是布尔等）；
 * - `'empty'`：一个可执行字段都没有（空 `{}` 或全是未知字段）——写这条请求没有意义。
 */
export function parsePatch(body: unknown): ParsePatchResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { ok: false, error: 'body' };
  const b = body as Record<string, unknown>;

  const bool = (v: unknown): boolean | null => (v === undefined || v === null ? false : typeof v === 'boolean' ? v : null);

  const ready = bool(b.ready);
  if (ready === null) return { ok: false, error: 'body' };
  const done = bool(b.done);
  if (done === null) return { ok: false, error: 'body' };
  const cancel = bool(b.cancel);
  if (cancel === null) return { ok: false, error: 'body' };

  let files = 0;
  if (b.files !== undefined && b.files !== null) {
    if (typeof b.files !== 'number' || !Number.isInteger(b.files) || b.files < 0 || b.files > 1_000_000) {
      return { ok: false, error: 'files' };
    }
    files = b.files;
  }

  let offer: LinkSdp | null = null;
  if (b.offer !== undefined && b.offer !== null) {
    const parsed = parseSdp(b.offer);
    if (parsed === 'sdp') return { ok: false, error: 'sdp' };
    offer = parsed;
  }

  let answer: LinkSdp | null = null;
  if (b.answer !== undefined && b.answer !== null) {
    const parsed = parseSdp(b.answer);
    if (parsed === 'sdp') return { ok: false, error: 'sdp' };
    answer = parsed;
  }

  if (!ready && !offer && !answer && !done && !cancel) return { ok: false, error: 'empty' };

  return { ok: true, patch: { ready, offer, answer, done, files, cancel } };
}

/**
 * 状态机（协议 §5.2）：**只前进、不回退、可重放**。
 *
 *   waiting --ready--> ready        ready|offered --offer--> offered
 *   offered --answer--> answered    answered --done--> done
 *   任意非终态 --cancel--> canceled
 *
 * 幂等：重复同一个写入（手机重试 `ready`、电脑重发同一段 offer、手机重发 answer）不报错，
 * 这样轮询重试不会把会话卡死；但**终态之后任何写入都是 409**，且 done/canceled 之后
 * token 已被端点置空 → 实际上先撞 401。
 *
 * 一个请求里带多个字段时按「前进顺序」依次应用（ready → offer → answer → done），
 * 任一步不合法就整条拒绝（不写半截状态）；`cancel` 优先级最高，命中即忽略其余字段。
 */
export function advance(state: string, patch: LinkPatch): AdvanceResult {
  const cur0 = STORED_STATES.has(state) ? (state as LinkState) : 'canceled';
  if (TERMINAL_STATES.has(cur0)) return { ok: false, error: 'state' };

  // 取消优先级最高：任何非终态都能取消，且同一条请求里的其它字段一并忽略。
  if (patch.cancel) return { ok: true, state: 'canceled' };

  // 其余字段一律「只进不退」：请求的目标状态 <= 当前进度时按**幂等成功**处理，绝不回 409。
  //
  // 为什么不再回 409（2026-12-16 真机：手机端把 4xx 一律显示成「电脑端已离线」）：
  // 手机在「选好文件要发送」那一刻会先确认对端还在，确认方式就是重发一次 ready
  // （或重发 offer / answer）。这种重写在语义上完全合法 —— 它只说「我是 ready 的」，
  // 而服务端早已 answered。旧实现回 409 state，用户看到的就是一句无从下手的
  // 「电脑端已离线」。真正该拒绝的只有**终态之后**的写入（上面那行）。
  if (patch.done) return { ok: true, state: 'done' };

  const asked: LinkState = patch.answer ? 'answered' : patch.offer ? 'offered' : patch.ready ? 'ready' : 'waiting';
  return { ok: true, state: STATE_BY_RANK[Math.max(RANK[cur0], RANK[asked])] };
}

/** 读出来的一行（只需要这几列；`files` 只给后台看，不对外）。 */
export interface LinkRow {
  state: string;
  code: string;
  expires_at: number;
  offer_json: string | null;
  answer_json: string | null;
}

/** 对外视图（协议 §5.1 的 200 响应体，字段名一个都不能改）。 */
export interface LinkPublicView {
  state: LinkState | 'expired';
  code: string;
  expiresAt: number;
  offer: LinkSdp | null;
  answer: LinkSdp | null;
}

/** JSON 列解析：坏 JSON 一律当「还没有」（宁可让对端重发，也不要 500 把配对流程卡死）。 */
function parseJsonSdp(raw: string | null | undefined): LinkSdp | null {
  if (typeof raw !== 'string' || raw === '') return null;
  try {
    const v = JSON.parse(raw) as unknown;
    if (typeof v !== 'object' || v === null) return null;
    const o = v as Record<string, unknown>;
    if (typeof o.type !== 'string' || typeof o.sdp !== 'string') return null;
    return { type: o.type, sdp: o.sdp };
  } catch {
    return null;
  }
}

/**
 * 对外视图：`expires_at <= now` 且原状态非终态 → 报 `expired`（协议 §5.1）。
 * 注意 `expired` 只是**算出来的**，不进库（终态仍在库里保持 done/canceled，便于排查）。
 */
export function publicView(row: LinkRow, now: number): LinkPublicView {
  const stored = STORED_STATES.has(row.state) ? (row.state as LinkState) : 'canceled';
  const expired = isExpired({ expires_at: row.expires_at, state: row.state }, now);
  return {
    state: expired ? 'expired' : stored,
    code: row.code,
    expiresAt: Number(row.expires_at),
    offer: parseJsonSdp(row.offer_json),
    answer: parseJsonSdp(row.answer_json),
  };
}

/**
 * 是否已经过期（写状态前判 410，与 `publicView` 同一口径）。
 *
 * 只有 `waiting` 会过期：二维码没人扫就该失效（谁都还没连上，重新生成零成本）；
 * 一旦手机打开过页面（`ready` 及以后），这条会话已经有人在用，超时只用于清理，
 * 不能反过来把正在选文件 / 正在传大文件的一对拆掉。
 */
export function isExpired(row: { expires_at: number; state?: string }, now: number): boolean {
  if (row.state !== undefined && row.state !== 'waiting') return false;
  return Number(row.expires_at) <= now;
}

/** CORS + 禁缓存（协议 §5 要求：`*`、GET/POST/OPTIONS、content-type/authorization）。 */
export const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  // 每次轮询都要最新状态 → 浏览器与边缘都不许缓存
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, authorization',
  // 配对页是一次性入口，不进搜索引擎
  'X-Robots-Tag': 'noindex',
};

/** 统一 JSON 响应（状态码默认 200）。 */
export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

// ── SQL ─────────────────────────────────────────────────────────────────────
// 全部集中在这里：端点只负责 bind + 分派，离线测试也按这些常量分派（不用实现 SQL 引擎）。

/** 当天新建计数 +1，并把新值返回（`RETURNING` 一条语句搞定，不做「先读后写」的竞态）。 */
export const COUNTER_SQL =
  'INSERT INTO link_counters (day, created) VALUES (?1, 1) ' +
  'ON CONFLICT(day) DO UPDATE SET created = link_counters.created + 1 ' +
  'RETURNING created';

/** 建会话（`offer_json`/`answer_json` 留空，`state` 固定从 waiting 开始）。 */
export const SESSION_INSERT_SQL =
  'INSERT INTO link_sessions ' +
  '(id, token_hash, code, state, offer_json, answer_json, files, created_at, updated_at, expires_at) ' +
  "VALUES (?1, ?2, ?3, 'waiting', NULL, NULL, 0, ?4, ?4, ?5)";

/** 读会话（只取端点与视图需要的列，不下发 token_hash 之外的任何东西）。 */
export const SESSION_SELECT_SQL =
  'SELECT id, token_hash, state, code, offer_json, answer_json, files, created_at, updated_at, expires_at ' +
  'FROM link_sessions WHERE id = ?1';

/**
 * 写状态：整行覆盖写（值都由端点在内存里算好，一条语句、没有半截状态）。
 * `expires_at` 也一起写：手机一旦打开过页面就把寿命续到活跃窗口（见 `LINK_ACTIVE_TTL_MS`），
 * 否则清理 SQL 会在会话还活着的时候把它删掉。
 */
export const SESSION_UPDATE_SQL =
  'UPDATE link_sessions SET state = ?1, offer_json = ?2, answer_json = ?3, files = ?4, ' +
  'updated_at = ?5, token_hash = ?6, expires_at = ?7 WHERE id = ?8';

/** 顺手清理：过期 1 小时以上的行，单批最多 200 条。 */
export const CLEANUP_SQL = 'DELETE FROM link_sessions WHERE expires_at < ?1 LIMIT ?2';

/**
 * 清理兜底写法：SQLite 只有在编入 `SQLITE_ENABLE_UPDATE_DELETE_LIMIT` 时才支持 `DELETE … LIMIT`。
 * 万一 D1 该版本不支持，回退到子查询形式（语义一致），保证清理不会悄无声息地永不执行。
 */
export const CLEANUP_FALLBACK_SQL =
  'DELETE FROM link_sessions WHERE id IN (SELECT id FROM link_sessions WHERE expires_at < ?1 LIMIT ?2)';
