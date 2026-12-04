// GET/POST /api/stats —— 匿名浏览计数（恢复真实统计）。
//
// POST body `{appId, event:"view"}`：appId 必须在 registry 白名单内（非法 400）；
// 只累加计数，**不记录 IP/UA/Cookie/任何 PII**。
// GET `?appId=xxx` → `{views: number}`：合并「isolate 内存未 flush 部分 + KV」；
// GET 不带 appId → `{counts: {appId: number, ...}}` 全量（目录页批量展示，1 请求/页，只读）。
//
// 写入控制：Workers KV 每日 1000 写上限 → isolate 内存 Map 聚合，累计 100 次或
// 每 5 分钟触发一次 read-modify-write（逻辑在 `_lib/stats.ts`，可离线单测）。
// 计数是近似的：isolate 重启丢掉未 flush 的少量计数，可接受。
//
// 响应头：`Access-Control-Allow-Origin: *`（跨域上报）+ `Cache-Control: no-store`。
import {
  KNOWN_APPS,
  createStatsBuffer,
  parseStatsRequest,
  type StatsStore,
} from '../_lib/stats.ts';

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*', // 跨域上报
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

// isolate 级单例：聚合缓冲随 isolate 存活（重启丢少量计数，近似可接受）
const buffer = createStatsBuffer();

type Env = { stats?: StatsStore };

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  const store = env.stats;

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });

  if (request.method === 'GET') {
    const appId = new URL(request.url).searchParams.get('appId');
    if (appId !== null && !KNOWN_APPS.has(appId)) {
      return json({ ok: false, error: 'unknown app' }, 400);
    }
    await buffer.maybeFlush(store); // 到期才写；GET 自身只读
    const counts = await buffer.views(store);
    if (appId === null) {
      // 目录页批量：一次拿全量 {counts}（只读，N 卡也只有 1 请求）
      return json({ counts });
    }
    return json({ views: counts[appId] ?? 0 });
  }

  if (request.method === 'POST') {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: 'bad json' }, 400);
    }
    const parsed = parseStatsRequest(body);
    if (!parsed) return json({ ok: false, error: 'unknown app or event' }, 400); // 白名单校验
    buffer.record(parsed.appId); // 只累加计数，不碰任何 PII
    await buffer.maybeFlush(store);
    return json({ ok: true });
  }

  return json({ ok: false, error: 'method not allowed' }, 405);
};
