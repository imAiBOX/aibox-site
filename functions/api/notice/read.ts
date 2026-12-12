// POST /api/notice/read —— 已读聚合上报（规格 §2.4）。
//
// 为什么值得写一条接口：用户要「后台能看到有没有人看」，但明细没必要。
// 于是**每台设备每天一次**，把「今天见到的所有消息 + 哪些已读」一次性 upsert 上来，
// 后台只算「已读 n / 送达 m」。代价：1000 台 ≈ 1000 行写/日（≈ 1% 额度）。
//
// 纪律：
// - 一律 200（含 fail-quiet）：这是统计，不是用户操作，失败不许打扰用户；
// - deviceHash 是客户端本地算的 SHA-256，服务端不认身份、不存 IP；
// - UPSERT 而非追加：同一设备重复上报只覆盖 read_at，不涨行数。
import { JSON_HEADERS, json, type Env } from '../../_lib/license-api.ts';
import { parseReadReport } from '../../_lib/notice.ts';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: JSON_HEADERS });
  if (request.method !== 'POST') return json({ ok: false, reason: 'bad-request' }, 405);

  // 上报体很小（≤50 条），限制在 8KB 以内，避免被当成写入通道
  const raw = await request.text();
  if (raw.length > 8192) return json({ ok: false, reason: 'too-large' }, 200);

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return json({ ok: false, reason: 'bad-json' }, 200);
  }

  const report = parseReadReport(parsed);
  if (!report.ok) return json({ ok: false, reason: report.reason }, 200);
  if (report.items.length === 0) return json({ ok: true, saved: 0 });

  const db = env.TELEMETRY_DB;
  if (!db) return json({ ok: true, saved: 0 });

  const now = Date.now();
  const stmt = db.prepare(
    `INSERT INTO notice_reads (msg_id, device_hash, read_at, updated_at)
     VALUES (?1, ?2, ?3, ?4)
     ON CONFLICT (msg_id, device_hash) DO UPDATE SET
       read_at = MAX(notice_reads.read_at, excluded.read_at),
       updated_at = excluded.updated_at`,
  );
  const stmts = report.items.map((item) =>
    stmt.bind(item.msgId, report.deviceHash, item.read ? now : 0, now),
  );

  try {
    // 一次 batch = 一次请求；≤50 条语句在 D1 的 batch 上限内
    await db.batch(stmts);
  } catch {
    return json({ ok: true, saved: 0 });
  }
  return json({ ok: true, saved: report.items.length });
};
