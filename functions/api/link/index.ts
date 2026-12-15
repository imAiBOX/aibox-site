// POST /api/link —— 建「手机 → 电脑传文件」配对会话（桌面端调用）。
//
// 协议唯一来源：`tmp/phone-link/01-需求-给cryptokey团队.md` §5（v1.0 已冻结）。
// 纯逻辑（id/token/code 生成、SQL 常量）在 `_lib/link.ts`；这里只做「限流 → 写库 → 出响应」。
//
// 为什么桌面端来建会话、而不是手机扫码时才建：**6 位确认码必须先在电脑屏幕上出现**，
// 用户才能拿它跟手机上的数字核对（协议 §2 / §7）。所以二维码里的一切都是电脑端提前拿到的。
//
// 隐私：本请求体为空（不读 body、不读 IP / UA / Cookie），库里只写 token 的 sha256。
//
// 预算（见 `scripts/link-schema.sql` 文件头）：1 次 counter upsert + 1 次 INSERT + 偶发清理；
// 日新建硬上限 2000，超了 429 busy（保护 D1 写额度）。
import {
  CLEANUP_FALLBACK_SQL,
  CLEANUP_SQL,
  COUNTER_SQL,
  LINK_CLEANUP_BATCH,
  LINK_CLEANUP_GRACE_MS,
  LINK_DAILY_CAP,
  LINK_TTL_MS,
  SESSION_INSERT_SQL,
  jsonResponse,
  newCode,
  newId,
  newToken,
  pairUrl,
  sha256Hex,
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

type Env = { TELEMETRY_DB?: LinkDb };
type Ctx = { request: Request; env: Env; waitUntil?: (p: Promise<unknown>) => void };

export const onRequest = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx;

  // 预检：CORS 全放行（协议 §5：`Access-Control-Allow-Origin: *`）
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: OPTIONS_HEADERS });
  if (request.method !== 'POST') return jsonResponse({ error: 'method' }, 405);

  const db = env.TELEMETRY_DB;
  // 没绑 D1 = 部署配置缺项。这里是**必须报错**的场景（不像上报那样 fail-quiet）：
  // 桌面端拿不到会话就没法出二维码，静默成功只会让用户盯着一个空面板。
  if (!db) return jsonResponse({ error: 'disabled' }, 503);

  const now = Date.now();
  const day = new Date(now).toISOString().slice(0, 10); // UTC 日（与其它表的 day 口径一致）

  let created: number;
  try {
    // 当天计数 +1，并把新值取回来（一条 `RETURNING` 语句，避免「先读后写」的并发丢更新）
    const row = await db.prepare(COUNTER_SQL).bind(day).first<{ created: number }>();
    created = Number(row?.created ?? 0);
  } catch (err) {
    console.error('[link] counter failed', err instanceof Error ? err.message : err);
    return jsonResponse({ error: 'internal' }, 500);
  }
  if (created > LINK_DAILY_CAP) return jsonResponse({ error: 'busy' }, 429);

  const id = newId();
  const token = newToken();
  const code = newCode();
  const expiresAt = now + LINK_TTL_MS;

  try {
    const tokenHash = await sha256Hex(token);
    await db.prepare(SESSION_INSERT_SQL).bind(id, tokenHash, code, now, expiresAt).run();
    scheduleCleanup(ctx, db, now);
    return jsonResponse({ id, token, code, expiresAt, pairUrl: pairUrl(id, token), ttl: 900 });
  } catch (err) {
    // 这里**不回 fail-quiet**：建不出会话，桌面端应当显示「生成二维码失败，请重试」。
    console.error('[link] create failed', err instanceof Error ? err.message : err);
    return jsonResponse({ error: 'internal' }, 500);
  }
};

/** OPTIONS 只回 CORS 头（204 不需要 body，所以不带 Content-Type；`Max-Age` 省掉重复预检）。 */
const OPTIONS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, authorization',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

/**
 * 顺手清理过期会话（过期 1 小时以上，单批 200 行）。
 *
 * 三点纪律：① 失败**绝不影响**建会话（`.catch` 吞掉，只留一行日志）；
 * ② 走 `waitUntil` 不拖慢响应；③ 每次建会话最多清一批，不做全表扫。
 * 兜底：D1 若未支持 `DELETE … LIMIT`，退到子查询写法（见 `CLEANUP_FALLBACK_SQL`）。
 */
function scheduleCleanup(ctx: Ctx, db: LinkDb, now: number): void {
  const cutoff = now - LINK_CLEANUP_GRACE_MS;
  const task = (async () => {
    try {
      await db.prepare(CLEANUP_SQL).bind(cutoff, LINK_CLEANUP_BATCH).run();
    } catch {
      try {
        await db.prepare(CLEANUP_FALLBACK_SQL).bind(cutoff, LINK_CLEANUP_BATCH).run();
      } catch (err) {
        console.error('[link] cleanup failed', err instanceof Error ? err.message : err);
      }
    }
  })();
  if (ctx.waitUntil) ctx.waitUntil(task);
}
