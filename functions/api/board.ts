// GET /api/board?slot=&lang= —— 公告 / 广告投放出片（判定全在服务端，客户端只渲染 items[0]）。
// POST /api/board {itemId, event} —— 上报「这条素材被看到 / 被点击了一次」（event ∈ impression|click）。
//
// 判定逻辑见 `_lib/board.ts`（纯逻辑，可离线单测）；这里只做四件事：
// 参数校验 → 读状态（D1 优先，KV 兜底）→ 出片 → 缓存头 / ETag。
//
// fail-quiet 原则（很重要）：KV 读失败、JSON 坏、状态形状不认识 → 一律 `200 {items:[]}`，
// **绝不 5xx**。桌面端拿到 5xx 会显示错误态或反复重试，而这块只是可选的内容位，
// 最坏情况必须是「什么都不显示」，不能影响主流程。
//
// 额度：状态整份 JSON 存 D1 单行，本接口每次请求最多 1 次 D1 读；响应带 `s-maxage=300`（边缘 5 分钟）
// → 真实 KV 读 ≈ 请求数 / 5 分钟窗口，日活几千也远低于 10 万读/日；写只在后台发布时发生。
//
// 隐私：不读也不存 IP / UA / Cookie / 设备标识；只按 `lang` 过滤。
import {
  BOARD_STATE_KEY,
  BOARD_TTL_SECONDS,
  SLOTS,
  boardEtag,
  bucketOf,
  etagMatches,
  parseBoardState,
  resolveBoard,
  toPublicItem,
  type BoardSlotId,
} from '../_lib/board.ts';
import {
  createBoardMetricsBuffer,
  parseBoardMetricRequest,
  type BoardMetricEvent,
  type BoardMetricsStore,
} from '../_lib/board-metrics.ts';

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  // 客户端 60 秒 + 边缘 5 分钟：公告到点下架最多滞后 5 分钟，换取 KV 读摊薄。
  'Cache-Control': 'public, max-age=60, s-maxage=300',
  'Access-Control-Allow-Origin': '*', // 桌面端跨域拉取
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extra } });
}

/** 只用到的最小 KV 接口（离线测试注入假对象）。写能力只给计数用。 */
export interface BoardStateStore {
  get(key: string): Promise<string | null>;
  put?(key: string, value: string): Promise<void>;
}

/** 只用到的最小 D1 接口。 */
export interface BoardStateDb {
  prepare(sql: string): { bind(...params: unknown[]): { first<T = unknown>(): Promise<T | null> } };
}

type Env = { stats?: BoardStateStore; TELEMETRY_DB?: BoardStateDb };

/**
 * 读整份投放状态。
 *
 * **D1 优先，KV 兜底**：状态整份 JSON 存在 D1 的 `board_state` 单行里（写方是运营后台）。
 * 为什么不用 KV 存：KV 的**读**在边缘有最长约 60 秒缓存、写又是整份覆盖 —— 运营连删两条时，
 * 第二条会读到第一次写之前的快照，把刚删掉的条目又写回来（线上 E2E 实测重现）。
 * D1 读写强一致，这类「删了又回来」不会发生；图片字节仍放 KV（不可变、只按 key 读）。
 *
 * 兼容：D1 里还没有这一行（尚未迁移/回滚）→ 回落读 KV 单键，两边都空就是「没有投放」。
 * 任何异常都不 5xx，最坏是空数组。
 */
export async function readBoardState(env: Env, key: string): Promise<string | null> {
  if (env.TELEMETRY_DB) {
    try {
      const row = await env.TELEMETRY_DB.prepare('SELECT json FROM board_state WHERE id = ?')
        .bind('v1')
        .first<{ json?: string }>();
      if (row && typeof row.json === 'string' && row.json) return row.json;
    } catch {
      /* D1 故障 → 回落 KV（不 5xx） */
    }
  }
  try {
    return env.stats ? await env.stats.get(key) : null;
  } catch {
    return null; // KV 故障 → 当成「没有投放」，绝不 5xx
  }
}

/**
 * isolate 级计数缓冲：与每次请求无关地活到 isolate 结束。
 * 上报方 `keepalive` 发完就走，不关心是否落盘——flush 到期才写 KV（额度纪律）。
 */
const metrics = createBoardMetricsBuffer();

/** 把 `env.stats` 收窄成计数 store（缺 put 绑定 → 不计数，绝不 5xx）。 */
function metricsStore(env: Env): BoardMetricsStore | undefined {
  const kv = env.stats;
  if (!kv || typeof kv.put !== 'function') return undefined;
  return {
    get: (key, type) => kv.get(key) as Promise<unknown>,
    put: (key, value) => kv.put!(key, value),
  };
}

/**
 * POST = 匿名计数上报（`{itemId, event}`）。
 *
 * 忠实边界：
 * - itemId 必须是**当前状态里真实存在的投放**（防垃圾写入），未知 id → 400；
 * - 只回 `{ok:true}`，不返回任何计数（避免让人用这个接口探测投放是否存在、被看多少次）；
 * - KV 故障/缓冲失败一律照旧 200：计数是锦上添花，绝不能因为统计坏了让客户端显示错误。
 */
async function recordMetric(request: Request, env: Env): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad json' }, 400);
  }
  const state = parseBoardState(await readBoardState(env, BOARD_STATE_KEY));
  const knownIds = new Set((state?.items ?? []).map((it) => it.id));
  const parsed = parseBoardMetricRequest(body, knownIds);
  if (!parsed) return json({ ok: false, error: 'unknown item or event' }, 400);

  try {
    metrics.record(parsed.itemId, parsed.event as BoardMetricEvent);
    await metrics.maybeFlush(metricsStore(env));
  } catch {
    /* 计数失败静默 */
  }
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { ...JSON_HEADERS, 'Cache-Control': 'no-store' },
  });
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method === 'POST') return recordMetric(request, env);
  if (request.method !== 'GET') return json({ ok: false, error: 'method not allowed' }, 405);
  const url = new URL(request.url);
  const slot = (url.searchParams.get('slot') ?? '').trim();
  if (!slot) return json({ ok: false, error: 'missing slot' }, 400);
  // 槽位必须在目录内：未知槽位直接 400（别让客户端用错 id 后拿到「空投放」而误以为没素材）
  if (!Object.prototype.hasOwnProperty.call(SLOTS, slot)) {
    return json({ ok: false, error: 'unknown slot' }, 400);
  }
  const lang = (url.searchParams.get('lang') ?? '').trim() || 'en'; // 缺省按站点默认语言

  const nowMs = Date.now();
  const raw = await readBoardState(env, BOARD_STATE_KEY);

  const state = parseBoardState(raw);
  const { items, resolvedAt } = resolveBoard(state, { slot: slot as BoardSlotId, lang, nowMs });

  // ETag 覆盖「原始状态 + 入参 + 时间桶」：状态或桶变了 ETag 必变，同桶内客户端 304 拿不到脏数据。
  const etag = `"${await boardEtag(`${raw ?? ''}\u0000${slot}\u0000${lang}\u0000${bucketOf(nowMs)}`)}"`;
  if (etagMatches(request.headers.get('if-none-match'), etag)) {
    return new Response(null, { status: 304, headers: { ...JSON_HEADERS, ETag: etag } });
  }

  return json({ items: items.map(toPublicItem), resolvedAt, ttl: BOARD_TTL_SECONDS }, 200, { ETag: etag });
};
