// GET|POST /api/link/<id> —— 配对会话的「轮询」与「写状态」（手机 PWA 与桌面端共用）。
//
// 协议唯一来源：`tmp/phone-link/01-需求-给cryptokey团队.md` §5.1（读）/ §5.2（写）。
// 判定（状态机、SDP 校验、过期、token 比对）全在 `_lib/link.ts`，这里只有 5 件事：
// 取 token → 读行 → 鉴权 → 算下一状态 → 写一行。
//
// 错误码严格按协议：`401 {error:"token"}` / `404 {error:"unknown"}` / `410 {error:"expired"}`
// / `409 {error:"state"}`；请求体问题回 `400 {error:"body"|"sdp"|"files"|"empty"}`，
// 体量超限回 `413 {error:"body"}`（协议只说 ≤32 KB，没规定状态码，这里用语义最贴的 413）。
//
// 隐私：
// - id 是 12 位随机 hex，先按形状校验，形状不对直接 404（**不打库**）；
// - token 只在内存里比对 sha256，从不落日志、不写库；
// - SDP 原样存取（协议 §8.6 禁止清洗），整行只活 15 分钟。
//
// 预算：每次轮询 1 次 D1 读（单行），写只在状态变化时发生 → 见 `scripts/link-schema.sql` 文件头。
import {
  LINK_ACTIVE_TTL_MS,
  MAX_BODY_BYTES,
  SESSION_SELECT_SQL,
  SESSION_UPDATE_SQL,
  advance,
  byteLength,
  isExpired,
  jsonResponse,
  parsePatch,
  publicView,
  tokenMatches,
  LINK_ID_RE,
} from '../../_lib/link.ts';

/** 只用到的最小 D1 接口（离线测试注入假对象）。 */
export interface LinkDb {
  prepare(sql: string): {
    bind(...params: unknown[]): {
      first<T = unknown>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
  };
}

/** 读出来的一行（`token_hash` 只用来比对，绝不出现在响应里）。 */
interface SessionRow {
  id: string;
  token_hash: string;
  state: string;
  code: string;
  offer_json: string | null;
  answer_json: string | null;
  files: number;
  created_at: number;
  updated_at: number;
  expires_at: number;
}

type Env = { TELEMETRY_DB?: LinkDb };
type Ctx = {
  request: Request;
  env: Env;
  params?: Record<string, unknown>;
};

const OPTIONS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, authorization',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

/** 从 `?t=` / `Authorization: Bearer …` / （POST 体里的 `t`）取 token；三个来源任一即可。 */
function tokenFromUrl(request: Request): string {
  try {
    const t = new URL(request.url).searchParams.get('t');
    return typeof t === 'string' ? t.trim() : '';
  } catch {
    return '';
  }
}

function tokenFromHeader(request: Request): string {
  const raw = request.headers.get('authorization') ?? '';
  const m = /^Bearer\s+(\S+)$/i.exec(raw.trim());
  return m ? m[1] : '';
}

export const onRequest = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx;

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: OPTIONS_HEADERS });
  if (request.method !== 'GET' && request.method !== 'POST') return jsonResponse({ error: 'method' }, 405);

  // ① id 形状先判：`lnk_` + 12 hex。形状不对直接 404，**不打库**（省额度、也少一个探测面）。
  const id = String(ctx.params?.id ?? '');
  if (!LINK_ID_RE.test(id)) return jsonResponse({ error: 'unknown' }, 404);

  const db = env.TELEMETRY_DB;
  // 没绑 D1 = 部署缺项；这里必须明说（静默假装成功会让两端互相等到超时）。
  if (!db) return jsonResponse({ error: 'disabled' }, 503);

  // ② POST 先把体读进来（协议 §5.2 的示例把 token 放在体里的 `t`，所以这里是第三个取 token 的来源）。
  let bodyToken = '';
  let body: unknown = null;
  if (request.method === 'POST') {
    let text: string;
    try {
      text = await request.text();
    } catch {
      return jsonResponse({ error: 'body' }, 400);
    }
    if (byteLength(text) > MAX_BODY_BYTES) return jsonResponse({ error: 'body' }, 413);
    try {
      body = JSON.parse(text);
    } catch {
      return jsonResponse({ error: 'body' }, 400);
    }
    if (typeof body === 'object' && body !== null && !Array.isArray(body)) {
      const t = (body as Record<string, unknown>).t;
      if (typeof t === 'string') bodyToken = t.trim();
    }
  }

  const token = tokenFromUrl(request) || tokenFromHeader(request) || bodyToken;
  if (token === '') return jsonResponse({ error: 'token' }, 401);

  // ③ 读行
  let row: SessionRow | null;
  try {
    row = await db
      .prepare(SESSION_SELECT_SQL)
      .bind(id)
      .first<SessionRow>();
  } catch (err) {
    console.error('[link] read failed', err instanceof Error ? err.message : err);
    return jsonResponse({ error: 'internal' }, 500);
  }
  if (!row) return jsonResponse({ error: 'unknown' }, 404);

  // ④ 鉴权在过期之前：token 不对的请求连「这个会话过期没」都不该知道。
  //    （done/canceled 后端点已把 token_hash 置空串 → 这里必然 401，正是协议要的「立即失效」）
  const ok = await tokenMatches(token, String(row.token_hash ?? ''));
  if (!ok) return jsonResponse({ error: 'token' }, 401);

  const now = Date.now();
  if (isExpired(row, now)) return jsonResponse({ error: 'expired' }, 410);

  // ⑤ GET：只读视图（state/code/expiresAt/offer/answer，字段名按协议一个不改）
  if (request.method === 'GET') return jsonResponse(publicView(row, now));

  // ⑥ POST：校验补丁 → 算下一状态 → 一条 UPDATE
  const parsed = parsePatch(body);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);

  const next = advance(row.state, parsed.patch);
  if (!next.ok) return jsonResponse({ error: 'state' }, 409);

  // 收尾状态（done / canceled）立刻把 token 作废：协议 §5.2「done / canceled 后 token 立即失效」。
  const terminal = next.state === 'done' || next.state === 'canceled';
  const offerJson = parsed.patch.offer ? JSON.stringify(parsed.patch.offer) : row.offer_json;
  const answerJson = parsed.patch.answer ? JSON.stringify(parsed.patch.answer) : row.answer_json;
  // `files` 只在 done 时落库（协议里它只是「发完了几个」的统计，中途给没有语义）。
  const files = parsed.patch.done ? parsed.patch.files : row.files;
  const tokenHash = terminal ? '' : String(row.token_hash ?? '');
  // 有人用过的会话续到活跃窗口（waiting = 还没人扫，保持原值让清理按 15 分钟走）
  const expiresAt =
    next.state === 'waiting'
      ? Number(row.expires_at)
      : Math.max(Number(row.expires_at), now + LINK_ACTIVE_TTL_MS);

  try {
    await db
      .prepare(SESSION_UPDATE_SQL)
      .bind(next.state, offerJson, answerJson, files, now, tokenHash, expiresAt, id)
      .run();
  } catch (err) {
    console.error('[link] write failed', err instanceof Error ? err.message : err);
    return jsonResponse({ error: 'internal' }, 500);
  }

  return jsonResponse({ ok: true, state: next.state });
};
