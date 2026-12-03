// POST/GET /api/restore-events —— 还原事件匿名计数接收端（只收事件码与应用 id）。
//
// POST body `{appId, code}`（`eventCode` 为等价别名）：
//   - appId 必须在 registry 白名单内、code 必须在事件码枚举内，否则 400；
//   - 请求体 > 1KB → 413；写入预算超限（当日 200 写）→ 429 不写；
//   - KV 故障 → 503（绝不把故障当成功，也不破坏预算检查）。
// GET `?date=YYYY-MM-DD`（缺省今日 UTC）→ `{date, total, codes}` 聚合计数，
//   无明细、无 appId 维度——供每日聚合检查读取。
//
// 隐私红线：不读不记 IP/UA/任何请求头，持久层只有「日期 → 事件码计数」。
// 响应头与 stats 一致：`Access-Control-Allow-Origin: *` + `Cache-Control: no-store`。
import {
  RESTORE_MAX_BODY_BYTES,
  isDayString,
  parseRestoreEvent,
  readRestoreDay,
  recordRestoreEvent,
  todayUTC,
  type RestoreStore,
} from '../_lib/restore-events.ts';

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*', // 跨域上报（与 /api/stats 一致）
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

type Env = { stats?: RestoreStore }; // 沿用现有 stats KV 绑定（aibox-stats namespace）

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  const store = env.stats;

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });

  if (request.method === 'GET') {
    const date = new URL(request.url).searchParams.get('date') ?? todayUTC();
    if (!isDayString(date)) return json({ ok: false, error: 'bad date' }, 400);
    if (!store) return json({ ok: false, error: 'store unavailable' }, 503);
    try {
      const counts = await readRestoreDay(store, date);
      return json({ date, total: counts.total, codes: counts.codes });
    } catch {
      return json({ ok: false, error: 'store unavailable' }, 503);
    }
  }

  if (request.method === 'POST') {
    const text = await request.text();
    if (text.length > RESTORE_MAX_BODY_BYTES) return json({ ok: false, error: 'body too large' }, 413);
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return json({ ok: false, error: 'bad json' }, 400);
    }
    const parsed = parseRestoreEvent(body);
    if (!parsed) return json({ ok: false, error: 'unknown app or event code' }, 400); // 白名单校验
    const result = await recordRestoreEvent(store, todayUTC(), parsed.code);
    if (result === 'ok') return json({ ok: true });
    if (result === 'over-budget') return json({ ok: false, error: 'daily write budget exhausted' }, 429);
    return json({ ok: false, error: 'store unavailable' }, 503);
  }

  return json({ ok: false, error: 'method not allowed' }, 405);
};
