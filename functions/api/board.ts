// GET /api/board?slot=&lang= —— 公告 / 广告投放出片（判定全在服务端，客户端只渲染 items[0]）。
//
// 判定逻辑见 `_lib/board.ts`（纯逻辑，可离线单测）；这里只做四件事：
// 参数校验 → 读 KV 单键 → 出片 → 缓存头 / ETag。
//
// fail-quiet 原则（很重要）：KV 读失败、JSON 坏、状态形状不认识 → 一律 `200 {items:[]}`，
// **绝不 5xx**。桌面端拿到 5xx 会显示错误态或反复重试，而这块只是可选的内容位，
// 最坏情况必须是「什么都不显示」，不能影响主流程。
//
// 额度：状态整份 JSON 存单键，本接口每次请求最多 1 次 KV 读；响应带 `s-maxage=300`（边缘 5 分钟）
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

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  // 客户端 60 秒 + 边缘 5 分钟：公告到点下架最多滞后 5 分钟，换取 KV 读摊薄。
  'Cache-Control': 'public, max-age=60, s-maxage=300',
  'Access-Control-Allow-Origin': '*', // 桌面端跨域拉取
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extra } });
}

/** 只用到的最小 KV 接口（离线测试注入假对象）。 */
export interface BoardStateStore {
  get(key: string): Promise<string | null>;
}

type Env = { stats?: BoardStateStore };

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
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
  let raw: string | null = null;
  try {
    raw = env.stats ? await env.stats.get(BOARD_STATE_KEY) : null;
  } catch {
    raw = null; // KV 故障 → 当成「没有投放」，绝不 5xx
  }

  const state = parseBoardState(raw);
  const { items, resolvedAt } = resolveBoard(state, { slot: slot as BoardSlotId, lang, nowMs });

  // ETag 覆盖「原始状态 + 入参 + 时间桶」：状态或桶变了 ETag 必变，同桶内客户端 304 拿不到脏数据。
  const etag = `"${await boardEtag(`${raw ?? ''}\u0000${slot}\u0000${lang}\u0000${bucketOf(nowMs)}`)}"`;
  if (etagMatches(request.headers.get('if-none-match'), etag)) {
    return new Response(null, { status: 304, headers: { ...JSON_HEADERS, ETag: etag } });
  }

  return json({ items: items.map(toPublicItem), resolvedAt, ttl: BOARD_TTL_SECONDS }, 200, { ETag: etag });
};
