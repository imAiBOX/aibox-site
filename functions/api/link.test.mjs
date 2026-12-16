// «手机 → 电脑传文件» 信令端点的离线测试（node --test + 假 D1，不起服务、不发真实请求）。
//
// 覆盖：建会话 200/503/429/405、CORS 预检、GET 的 401/404/410/200、
// POST 全链路（ready→offered→answered→done）、done 之后 401、非法迁移 409、
// 体量超限 413、坏 JSON 400、过期清理真的被执行。
import test from 'node:test';
import assert from 'node:assert/strict';

import { onRequest as createLink } from './link/index.ts';
import { onRequest as sessionLink } from './link/[id].ts';
import {
  CLEANUP_FALLBACK_SQL,
  CLEANUP_SQL,
  COUNTER_SQL,
  LINK_DAILY_CAP,
  MAX_BODY_BYTES,
  SESSION_INSERT_SQL,
  SESSION_SELECT_SQL,
  SESSION_UPDATE_SQL,
  sha256Hex,
} from '../_lib/link.ts';

/**
 * 假 D1：按 SQL 常量分派（不实现 SQL 引擎，只覆盖端点真正用到的那几条语句）。
 * 内存里两张「表」：`counters`（day → created）与 `sessions`（id → 行）。
 */
function makeDb({ counters = new Map(), sessions = new Map(), failCleanupLimit = false } = {}) {
  return {
    counters,
    sessions,
    cleanupCalls: 0,
    prepare(sql) {
      const stmt = {
        params: [],
        bind(...p) {
          stmt.params = p;
          return stmt;
        },
        async first() {
          if (sql === COUNTER_SQL) {
            const [day] = stmt.params;
            const next = (counters.get(day) ?? 0) + 1;
            counters.set(day, next);
            return { created: next };
          }
          if (sql === SESSION_SELECT_SQL) {
            return sessions.get(stmt.params[0]) ?? null;
          }
          throw new Error(`unexpected first(): ${sql}`);
        },
        async run() {
          if (sql === SESSION_INSERT_SQL) {
            const [id, token_hash, code, created_at, expires_at] = stmt.params;
            if (sessions.has(id)) throw new Error('UNIQUE constraint failed: link_sessions.id');
            sessions.set(id, {
              id,
              token_hash,
              code,
              state: 'waiting',
              offer_json: null,
              answer_json: null,
              files: 0,
              created_at,
              updated_at: created_at,
              expires_at,
            });
            return { ok: true };
          }
          if (sql === SESSION_UPDATE_SQL) {
            const [state, offer_json, answer_json, files, updated_at, token_hash, expires_at, id] = stmt.params;
            const row = sessions.get(id);
            if (!row) return { ok: true, meta: { changes: 0 } };
            Object.assign(row, { state, offer_json, answer_json, files, updated_at, token_hash, expires_at });
            return { ok: true, meta: { changes: 1 } };
          }
          if (sql === CLEANUP_SQL || sql === CLEANUP_FALLBACK_SQL) {
            // 真实环境里 `DELETE … LIMIT` 可能被 D1 拒（未编入 SQLITE_ENABLE_UPDATE_DELETE_LIMIT）
            // → `failCleanupLimit: true` 用来验兜底写法能被走到。
            if (sql === CLEANUP_SQL && failCleanupLimit) throw new Error('near "LIMIT": syntax error');
            const [cutoff, limit] = stmt.params;
            let deleted = 0;
            for (const [id, row] of [...sessions.entries()]) {
              if (deleted >= limit) break;
              if (row.expires_at < cutoff) {
                sessions.delete(id);
                deleted++;
              }
            }
            return { ok: true, meta: { changes: deleted } };
          }
          throw new Error(`unexpected run(): ${sql}`);
        },
      };
      return stmt;
    },
  };
}

/** 建会话的请求上下文（`waitUntil` 收集后台任务，测试里等它跑完以免悬空 Promise）。 */
function createCtx({ db, method = 'POST' } = {}) {
  const pending = [];
  return {
    pending,
    ctx: {
      request: new Request('https://aibox.im/api/link', { method }),
      env: db ? { TELEMETRY_DB: db } : {},
      waitUntil: (p) => pending.push(p),
    },
  };
}

/** 会话端点的请求上下文。`token` 走 `?t=`；也可用 `auth` 走 Bearer 头。 */
function sessionCtx({ db, id, method = 'GET', token, auth, body } = {}) {
  const url = token ? `https://aibox.im/api/link/${id}?t=${encodeURIComponent(token)}` : `https://aibox.im/api/link/${id}`;
  const headers = {};
  if (auth) headers.authorization = `Bearer ${auth}`;
  const init = { method, headers };
  if (body !== undefined) init.body = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    request: new Request(url, init),
    env: db ? { TELEMETRY_DB: db } : {},
    params: { id },
  };
}

/** 直接塞一行会话（模拟「已存在的会话」，免走建会话接口）。 */
async function seed(db, { id = 'lnk_0123456789ab', token = 'A'.repeat(43), state = 'waiting', expiresAt, offer = null, answer = null, files = 0, tokenHash } = {}) {
  const now = Date.now();
  const row = {
    id,
    token_hash: tokenHash === undefined ? await sha256Hex(token) : tokenHash,
    code: '482913',
    state,
    offer_json: offer ? JSON.stringify(offer) : null,
    answer_json: answer ? JSON.stringify(answer) : null,
    files,
    created_at: now,
    updated_at: now,
    expires_at: expiresAt ?? now + 15 * 60 * 1000,
  };
  db.sessions.set(id, row);
  return { row, token, id };
}

const SDP_OFFER = { type: 'offer', sdp: 'v=0\r\no=- 1 1 IN IP4 0.0.0.0\r\n' };
const SDP_ANSWER = { type: 'answer', sdp: 'v=0\r\no=- 2 2 IN IP4 0.0.0.0\r\n' };

// ── 建会话 ────────────────────────────────────────────────────────────────
test('POST /api/link：200 返回 id/token/code/expiresAt/pairUrl/ttl，且库里只落 token 的 sha256', async () => {
  const db = makeDb();
  const { ctx, pending } = createCtx({ db });
  const before = Date.now();
  const res = await createLink(ctx);
  await Promise.all(pending);

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.match(body.id, /^lnk_[0-9a-f]{12}$/);
  assert.match(body.token, /^[A-Za-z0-9_-]{43}$/);
  assert.match(body.code, /^[1-9][0-9]{5}$/);
  assert.equal(body.ttl, 900);
  assert.ok(body.expiresAt >= before + 15 * 60 * 1000 - 1000, 'expiresAt ≈ now + 15min');
  assert.equal(body.pairUrl, `https://cryptokey.im/pair?s=${body.id}#t=${body.token}`);
  // token 必须在 fragment（pubUrl 的 query 里不能出现）
  assert.equal(new URL(body.pairUrl).searchParams.has('t'), false);

  const row = db.sessions.get(body.id);
  assert.ok(row, 'INSERT 到了 link_sessions');
  assert.equal(row.state, 'waiting');
  assert.equal(row.code, body.code);
  assert.equal(row.token_hash, await sha256Hex(body.token));
  assert.notEqual(row.token_hash, body.token); // 明文 token 绝不落库
  assert.equal(row.expires_at, body.expiresAt);
  assert.equal(row.files, 0);
  assert.equal(row.offer_json, null);
  assert.equal(row.answer_json, null);
});

test('POST /api/link：没绑 TELEMETRY_DB → 503 {error:"disabled"}', async () => {
  const { ctx } = createCtx({ db: null });
  const res = await createLink(ctx);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'disabled' });
});

test('POST /api/link：OPTIONS 204 + CORS 头（GET ≠ OPTIONS → 405）', async () => {
  const { ctx } = createCtx({ db: makeDb(), method: 'OPTIONS' });
  const res = await createLink(ctx);
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(res.headers.get('Access-Control-Allow-Methods'), 'GET, POST, OPTIONS');
  assert.equal(res.headers.get('Access-Control-Allow-Headers'), 'content-type, authorization');
  assert.equal(await res.text(), '');

  const { ctx: get } = createCtx({ db: makeDb(), method: 'GET' });
  const res405 = await createLink(get);
  assert.equal(res405.status, 405);
});

test('POST /api/link：每日新建超上限 → 429 {error:"busy"}，且不写会话', async () => {
  const day = new Date().toISOString().slice(0, 10);
  const db = makeDb({ counters: new Map([[day, LINK_DAILY_CAP]]) }); // 再 +1 就超
  const { ctx } = createCtx({ db });
  const res = await createLink(ctx);
  assert.equal(res.status, 429);
  assert.deepEqual(await res.json(), { error: 'busy' });
  assert.equal(db.sessions.size, 0);
  assert.equal(db.counters.get(day), LINK_DAILY_CAP + 1);
});

test('POST /api/link：恰好到上限仍放行（> cap 才 429）', async () => {
  const day = new Date().toISOString().slice(0, 10);
  const db = makeDb({ counters: new Map([[day, LINK_DAILY_CAP - 1]]) });
  const { ctx, pending } = createCtx({ db });
  const res = await createLink(ctx);
  await Promise.all(pending);
  assert.equal(res.status, 200);
  assert.equal(db.sessions.size, 1);
});

test('POST /api/link：顺手清理过期 1 小时以上的行（单批 200），失败也不影响建会话', async () => {
  const db = makeDb();
  const old = { id: 'lnk_0000000000aa', expires_at: Date.now() - 2 * 60 * 60 * 1000 };
  const fresh = { id: 'lnk_0000000000bb', expires_at: Date.now() - 5 * 60 * 1000 }; // 过期但还在 1 小时缓冲内
  db.sessions.set(old.id, { ...old, token_hash: 'x', code: '111111', state: 'waiting' });
  db.sessions.set(fresh.id, { ...fresh, token_hash: 'x', code: '222222', state: 'waiting' });

  const { ctx, pending } = createCtx({ db });
  assert.equal((await createLink(ctx)).status, 200);
  await Promise.all(pending);
  assert.equal(db.sessions.has(old.id), false, '过期 >1h 的行被清掉');
  assert.equal(db.sessions.has(fresh.id), true, '1 小时缓冲内的行保留（方便排查）');

  // `DELETE … LIMIT` 被拒时走子查询兜底，建会话照样 200
  const db2 = makeDb({ failCleanupLimit: true });
  db2.sessions.set(old.id, { ...old, token_hash: 'x', code: '111111', state: 'waiting' });
  const { ctx: ctx2, pending: pending2 } = createCtx({ db: db2 });
  assert.equal((await createLink(ctx2)).status, 200);
  await Promise.all(pending2);
  assert.equal(db2.sessions.has(old.id), false, '兜底写法同样清掉了过期行');
});

// ── 会话端点：基础错误分支 ────────────────────────────────────────────────
test('GET /api/link/<id>：id 形状不对 → 404 且**不打库**', async () => {
  const db = makeDb();
  let touched = 0;
  const realPrepare = db.prepare.bind(db);
  db.prepare = (sql) => {
    touched++;
    return realPrepare(sql);
  };
  for (const id of ['lnk_short', 'LNK_0123456789AB', 'lnk_0123456789aZ', 'x', '']) {
    const res = await sessionLink(sessionCtx({ db, id, token: 'A'.repeat(43) }));
    assert.equal(res.status, 404, id);
    assert.deepEqual(await res.json(), { error: 'unknown' });
  }
  assert.equal(touched, 0);
});

test('GET /api/link/<id>：token 缺失 → 401；token 不匹配 → 401；行不存在 → 404', async () => {
  const db = makeDb();
  const seated = await seed(db);

  const missing = await sessionLink(sessionCtx({ db, id: seated.id }));
  assert.equal(missing.status, 401);
  assert.deepEqual(await missing.json(), { error: 'token' });

  const wrong = await sessionLink(sessionCtx({ db, id: seated.id, token: 'B'.repeat(43) }));
  assert.equal(wrong.status, 401);

  const unknown = await sessionLink(sessionCtx({ db, id: 'lnk_ffffffffffff', token: seated.token }));
  assert.equal(unknown.status, 404);
  assert.deepEqual(await unknown.json(), { error: 'unknown' });
});

test('GET /api/link/<id>：200 返回 state/code/expiresAt/offer/answer（未到阶段为 null）', async () => {
  const db = makeDb();
  const seated = await seed(db);
  const res = await sessionLink(sessionCtx({ db, id: seated.id, token: seated.token }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {
    state: 'waiting',
    code: '482913',
    expiresAt: seated.row.expires_at,
    offer: null,
    answer: null,
  });
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
});

test('GET /api/link/<id>：Authorization: Bearer 也能取 token（协议允许两条路）', async () => {
  const db = makeDb();
  const seated = await seed(db);
  const res = await sessionLink(sessionCtx({ db, id: seated.id, auth: seated.token }));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).state, 'waiting');
});

test('GET /api/link/<id>：已过期 → 410 {error:"expired"}', async () => {
  const db = makeDb();
  const seated = await seed(db, { expiresAt: Date.now() - 1 });
  const res = await sessionLink(sessionCtx({ db, id: seated.id, token: seated.token }));
  assert.equal(res.status, 410);
  assert.deepEqual(await res.json(), { error: 'expired' });
});

test('OPTIONS / PUT：预检 204（带 CORS）；其它方法 405', async () => {
  const db = makeDb();
  const seated = await seed(db);
  const opt = await sessionLink({ request: new Request(`https://aibox.im/api/link/${seated.id}`, { method: 'OPTIONS' }), env: { TELEMETRY_DB: db }, params: { id: seated.id } });
  assert.equal(opt.status, 204);
  assert.equal(opt.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(await opt.text(), '');

  const put = await sessionLink({ request: new Request(`https://aibox.im/api/link/${seated.id}`, { method: 'PUT' }), env: { TELEMETRY_DB: db }, params: { id: seated.id } });
  assert.equal(put.status, 405);
});

test('会话端点：没绑 TELEMETRY_DB → 503（不静默假装成功）', async () => {
  const res = await sessionLink(sessionCtx({ db: null, id: 'lnk_0123456789ab', token: 'A'.repeat(43) }));
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'disabled' });
});

// ── 会话端点：写状态全链路 ────────────────────────────────────────────────
test('POST 全链路：ready → offer → answer → done（files 落库，done 后 token 立即失效）', async () => {
  const db = makeDb();

  // ① 桌面端建会话（真走一次 POST /api/link）
  const { ctx, pending } = createCtx({ db });
  const created = await (await createLink(ctx)).json();
  await Promise.all(pending);
  const { id, token } = created;

  const post = (body) => sessionLink(sessionCtx({ db, id, method: 'POST', token, body }));
  const get = () => sessionLink(sessionCtx({ db, id, token }));

  // ② 手机报到
  const ready = await post({ ready: true });
  assert.equal(ready.status, 200);
  assert.deepEqual(await ready.json(), { ok: true, state: 'ready' });
  assert.equal((await (await get()).json()).state, 'ready');

  // ③ 电脑放 offer（非 trickle 完整 SDP，原样存）
  const offered = await post({ offer: SDP_OFFER });
  assert.deepEqual(await offered.json(), { ok: true, state: 'offered' });
  const afterOffer = await (await get()).json();
  assert.equal(afterOffer.state, 'offered');
  assert.deepEqual(afterOffer.offer, SDP_OFFER); // 字节级原样回传（§8.6）

  // ④ 手机放 answer
  const answered = await post({ answer: SDP_ANSWER });
  assert.deepEqual(await answered.json(), { ok: true, state: 'answered' });
  assert.deepEqual((await (await get()).json()).answer, SDP_ANSWER);

  // ⑤ 文件发完：done + files
  const done = await post({ done: true, files: 3 });
  assert.deepEqual(await done.json(), { ok: true, state: 'done' });
  assert.equal(db.sessions.get(id).files, 3);
  assert.equal(db.sessions.get(id).state, 'done');
  assert.equal(db.sessions.get(id).token_hash, '', 'done 后 token_hash 置空（立即失效）');
  assert.ok(db.sessions.get(id).updated_at >= db.sessions.get(id).created_at);

  // ⑥ done 之后：token 已失效 → 先撞 401（协议 §5.2「done 后 token 立即失效」）
  const afterDoneGet = await get();
  assert.equal(afterDoneGet.status, 401);
  assert.deepEqual(await afterDoneGet.json(), { error: 'token' });
  const afterDonePost = await post({ done: true, files: 4 });
  assert.equal(afterDonePost.status, 401);
});

test('POST：cancel 任一非终态都能取消，且之后 token 失效', async () => {
  const db = makeDb();
  const seated = await seed(db, { state: 'offered', offer: SDP_OFFER });
  const res = await sessionLink(sessionCtx({ db, id: seated.id, method: 'POST', token: seated.token, body: { cancel: true } }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, state: 'canceled' });
  assert.equal(db.sessions.get(seated.id).token_hash, '');

  const again = await sessionLink(sessionCtx({ db, id: seated.id, token: seated.token }));
  assert.equal(again.status, 401);
});

test('POST：跳级/回退都接受（只进不退），只有终态之后才 409', async () => {
  const db = makeDb();
  const waiting = await seed(db, { state: 'waiting' });
  // waiting 直接给 offer：合并写（跳过一次往返），接受并把 offer 落库
  const res = await sessionLink(sessionCtx({ db, id: waiting.id, method: 'POST', token: waiting.token, body: { offer: SDP_OFFER } }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, state: 'offered' });
  assert.equal(db.sessions.get(waiting.id).state, 'offered');
  assert.notEqual(db.sessions.get(waiting.id).offer_json, null);

  // 终态 canceled（token 仍在，模拟历史行）→ 任何写入都 409
  const canceled = await seed(db, { id: 'lnk_aaaaaaaaaaaa', token: 'C'.repeat(43), state: 'canceled' });
  const res2 = await sessionLink(sessionCtx({ db, id: canceled.id, method: 'POST', token: canceled.token, body: { ready: true } }));
  assert.equal(res2.status, 409);
  assert.deepEqual(await res2.json(), { error: 'state' });
});

test('GET/POST：已连上的会话过了 expires_at 仍然可用（2026-12-16 「电脑端已离线」根因）', async () => {
  const db = makeDb();
  const past = Date.now() - 5 * 60 * 1000;
  const answered = await seed(db, { state: 'answered', expiresAt: past });
  // 手机选好文件、准备发送前会重发 ready 确认对端还在 → 旧实现回 409，手机显示「电脑端已离线」
  const res = await sessionLink(sessionCtx({ db, id: answered.id, method: 'POST', token: answered.token, body: { ready: true } }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, state: 'answered' });
  // 轮询读也不能 410（正在传大文件时被 TTL 拆掉的另一半原因）
  const get = await sessionLink(sessionCtx({ db, id: answered.id, method: 'GET', token: answered.token }));
  assert.equal(get.status, 200);
  assert.equal((await get.json()).state, 'answered');

  // 反过来：没人扫过的 waiting 过期就该 410（重新生成零成本）
  const stale = await seed(db, { id: 'lnk_bbbbbbbbbbbb', token: 'D'.repeat(43), state: 'waiting', expiresAt: past });
  const gone = await sessionLink(sessionCtx({ db, id: stale.id, method: 'GET', token: stale.token }));
  assert.equal(gone.status, 410);
});

test('POST：幂等重放（重复 ready / 重复 offer）不报错，状态不回退', async () => {
  const db = makeDb();
  const ready = await seed(db, { state: 'ready' });
  const r1 = await sessionLink(sessionCtx({ db, id: ready.id, method: 'POST', token: ready.token, body: { ready: true } }));
  assert.deepEqual(await r1.json(), { ok: true, state: 'ready' });

  const offered = await seed(db, { id: 'lnk_bbbbbbbbbbbb', token: 'D'.repeat(43), state: 'offered', offer: SDP_OFFER });
  const r2 = await sessionLink(sessionCtx({ db, id: offered.id, method: 'POST', token: offered.token, body: { offer: SDP_OFFER } }));
  assert.deepEqual(await r2.json(), { ok: true, state: 'offered' });
  assert.deepEqual(JSON.parse(db.sessions.get(offered.id).offer_json), SDP_OFFER);
});

// ── 请求体边界 ────────────────────────────────────────────────────────────
test('POST：体超过 32KB → 413 {error:"body"}（不读库）', async () => {
  const db = makeDb();
  const seated = await seed(db);
  const big = JSON.stringify({ ready: true, pad: 'x'.repeat(MAX_BODY_BYTES + 10) });
  const res = await sessionLink(sessionCtx({ db, id: seated.id, method: 'POST', token: seated.token, body: big }));
  assert.equal(res.status, 413);
  assert.deepEqual(await res.json(), { error: 'body' });
  assert.equal(db.sessions.get(seated.id).state, 'waiting');
});

test('POST：坏 JSON → 400 body；坏 SDP → 400 sdp；空补丁 → 400 empty；坏 files → 400 files', async () => {
  const db = makeDb();
  const seated = await seed(db);
  const post = (body) => sessionLink(sessionCtx({ db, id: seated.id, method: 'POST', token: seated.token, body }));

  for (const [body, code] of [
    ['{oops', 'body'],
    [{ ready: 'true' }, 'body'],
    [{ offer: { type: 'offer', sdp: 'x'.repeat(16 * 1024 + 1) } }, 'sdp'],
    [{ offer: { type: 'offer' } }, 'sdp'],
    [{}, 'empty'],
    [{ done: true, files: -1 }, 'files'],
  ]) {
    const res = await post(body);
    assert.equal(res.status, 400, JSON.stringify(body).slice(0, 40));
    assert.deepEqual(await res.json(), { error: code }, JSON.stringify(body).slice(0, 40));
  }
  assert.equal(db.sessions.get(seated.id).state, 'waiting');
});

test('POST：token 也可以放在请求体的 t 字段（协议 §5.2 示例的写法）', async () => {
  const db = makeDb();
  const seated = await seed(db);
  const res = await sessionLink({
    request: new Request(`https://aibox.im/api/link/${seated.id}`, {
      method: 'POST',
      body: JSON.stringify({ t: seated.token, ready: true }),
    }),
    env: { TELEMETRY_DB: db },
    params: { id: seated.id },
  });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, state: 'ready' });
  // 体里的 t 不该被当成补丁字段写进任何列
  assert.equal(db.sessions.get(seated.id).state, 'ready');
});
