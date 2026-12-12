// GET /api/notice —— 消息中心的**唯一读取口**（规格 §2.2）。
//
// 用途：客户端（左栏 ✉ 消息中心）定时拉「现在该看什么」。前台 5 分钟、后台 60 分钟、
// 启动时、用户点开消息中心时各拉一次。
//
// 三条纪律：
// 1. **一律 200**：网络/DB/配置任何异常都回空列表，让客户端「安静地没有新消息」，
//    而不是弹一个「消息加载失败」——用户对公告没有责任，也没有可做的事。
// 2. **过期与未到点由服务端过滤**：客户端不应该有「时间到了自己藏起来」的逻辑，
//    否则改时间窗就得逼用户升级。
// 3. **ETag 走内容**：304 时只回壳，客户端保留旧列表（省流量、省渲染）。
//
// 额度（实测，别信注释）：Pages Functions **不会**被边缘缓存（`cf-cache-status: DYNAMIC`），
// 所以每个请求都会执行。前台 5 分钟 / 后台 60 分钟 + 抖动 → 单设备 ≈ 60–80 次/日，
// 600 台设备约 5 万/日（Functions 免费额度 10 万/日）。到 300 台以上要切静态快照，
// 阈值写在 docs/internal/OPERATIONS-RUNBOOK.md。
import { JSON_HEADERS, json, type Env } from '../_lib/license-api.ts';
import {
  buildEnvelope,
  etagOf,
  normAudience,
  normLang,
  selectDeliverable,
} from '../_lib/notice.ts';

/** 单次最多下发多少条（客户端也按这个数做本地裁剪；多的部分用户也看不完）。 */
const MAX_ITEMS = 50;

// 定点消息（target_device != ''）在这里就按设备过滤：不把别人的私信捞进内存再丢，
// 也保证「没带 device 参数」的公开拉取永远看不到任何一条定点消息。
const SELECT_SQL = `SELECT id, title, body, category, lang, urgent, pinned, starts_at, ends_at,
       audience, target_device
FROM announcements
WHERE starts_at <= ?1
  AND (ends_at = 0 OR ends_at > ?1)
  AND (target_device = '' OR target_device = ?2)
ORDER BY pinned DESC, starts_at DESC
LIMIT ${MAX_ITEMS}`;

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'GET') return json({ ok: false, reason: 'bad-request' }, 405);

  const now = Date.now();
  const url = new URL(request.url);
  const lang = normLang(url.searchParams.get('lang') ?? '');
  // device 只在客户端自己拉取时给；公开拉取（无此参数）拿不到任何定点消息
  const device = (url.searchParams.get('device') ?? '').trim().toLowerCase();
  const audience = normAudience(url.searchParams.get('active') === '1' ? 'active' : url.searchParams.get('active') === '0' ? 'inactive' : '');

  let rows: Record<string, unknown>[] = [];
  try {
    const db = env.TELEMETRY_DB;
    if (db) {
      const res = await db.prepare(SELECT_SQL).bind(now, device).all();
      rows = (res.results ?? []) as Record<string, unknown>[];
    }
  } catch {
    // 空列表 = 「现在没有新消息」，这是客户端唯一能正确处理的降级形态
    rows = [];
  }

  const envelope = buildEnvelope(selectDeliverable(rows, now, lang, device, audience), now);
  const body = JSON.stringify(envelope);
  const etag = etagOf(body);

  const headers: Record<string, string> = {
    ...JSON_HEADERS,
    // 客户端再兜一层 60 秒：手抖连点不会放大请求
    'Cache-Control': 'public, max-age=60',
    ETag: etag,
    // 语言是 Vary 的一维：否则中间代理可能把中文的响应发给英文客户端
    Vary: 'Accept-Encoding',
  };

  const inm = request.headers.get('If-None-Match');
  if (inm && inm.split(',').some((t) => t.trim() === etag)) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { status: 200, headers });
};
