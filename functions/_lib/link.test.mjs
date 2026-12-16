// «手机 → 电脑传文件» 信令纯逻辑的离线单测（node --test，不碰网络 / 不发真实请求）。
//
// 每条用例都对应 `tmp/phone-link/01-需求-给cryptokey团队.md` 的一行约定：
// §4 URL/fragment、§5.1 视图、§5.2 状态机与幂等、§5 体量与字段、§8.6 SDP 原样回传。
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  JSON_HEADERS,
  LINK_DAILY_CAP,
  LINK_ID_RE,
  LINK_TOKEN_RE,
  LINK_TTL_MS,
  MAX_BODY_BYTES,
  MAX_SDP_BYTES,
  PAIR_BASE,
  advance,
  byteLength,
  isExpired,
  jsonResponse,
  newCode,
  newId,
  newToken,
  pairUrl,
  parsePatch,
  publicView,
  sha256Hex,
  tokenMatches,
} from './link.ts';

/** 造一段 ASCII SDP（`size` 是**字节数**；ASCII 下字节 = 字符）。 */
const sdpOf = (size) => 'v=0\r\n' + 'a'.repeat(Math.max(0, size - 5));

const offer = (sdp = 'v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\n') => ({ type: 'offer', sdp });
const answer = (sdp = 'v=0\r\no=- 2 2 IN IP4 127.0.0.1\r\n') => ({ type: 'answer', sdp });

// ── 常量与形状 ────────────────────────────────────────────────────────────
test('常量：TTL 15 分钟 / 日上限 2000 / 体 32KB / SDP 16KB / 配对页在 cryptokey.im', () => {
  assert.equal(LINK_TTL_MS, 15 * 60 * 1000);
  assert.equal(LINK_DAILY_CAP, 2000);
  assert.equal(MAX_BODY_BYTES, 32 * 1024);
  assert.equal(MAX_SDP_BYTES, 16 * 1024);
  assert.equal(PAIR_BASE, 'https://cryptokey.im/pair');
});

test('newId：`lnk_` + 12 位小写 hex，且每次都不同', () => {
  const ids = new Set();
  for (let i = 0; i < 200; i++) {
    const id = newId();
    assert.match(id, LINK_ID_RE, id);
    assert.equal(id.length, 16);
    ids.add(id);
  }
  assert.equal(ids.size, 200);
});

test('newToken：32 字节 → 43 字符 base64url，无 padding', () => {
  const tokens = new Set();
  for (let i = 0; i < 100; i++) {
    const t = newToken();
    assert.match(t, LINK_TOKEN_RE, t);
    assert.equal(t.length, 43);
    assert.equal(t.includes('='), false);
    assert.equal(t.includes('+'), false);
    assert.equal(t.includes('/'), false);
    tokens.add(t);
  }
  assert.equal(tokens.size, 100);
});

test('newCode：6 位数字且在 100000..999999', () => {
  for (let i = 0; i < 200; i++) {
    const c = newCode();
    assert.match(c, /^[1-9][0-9]{5}$/, c);
    const n = Number(c);
    assert.ok(n >= 100000 && n <= 999999, c);
  }
});

test('pairUrl：id 在 query（s=）、token 在 fragment（#t=），query 里绝不出现 token', () => {
  const id = 'lnk_0123456789ab';
  const token = newToken();
  const url = pairUrl(id, token);
  assert.equal(url, `${PAIR_BASE}?s=${id}#t=${token}`);

  const [beforeHash, fragment] = url.split('#');
  assert.equal(fragment, `t=${token}`);
  assert.equal(new URL(url).searchParams.get('s'), id);
  // URL 的 search 只到 `?` 之后、`#` 之前：token 不能出现在这里（否则会被 CDN / 日志记录）
  assert.equal(new URL(url).search.includes(token), false);
  assert.equal(beforeHash.includes(token), false);
});

// ── 摘要与 token 比对 ──────────────────────────────────────────────────────
test('sha256Hex：标准向量（"abc"）', async () => {
  assert.equal(
    await sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
});

test('tokenMatches：正确 true；错误 / 空 / 已失效（空串 hash）false', async () => {
  const token = newToken();
  const hash = await sha256Hex(token);
  assert.equal(await tokenMatches(token, hash), true);
  assert.equal(await tokenMatches(newToken(), hash), false);
  assert.equal(await tokenMatches(token, ''), false); // done/canceled 后置空 → 一律 401
  assert.equal(await tokenMatches('', hash), false);
  assert.equal(await tokenMatches(token, hash.slice(0, 32)), false); // 长度不一致也不能抛
  assert.equal(await tokenMatches(token, hash.toUpperCase()), false); // 大小写不同 = 不同串
});

// ── parsePatch ────────────────────────────────────────────────────────────
test('parsePatch：非对象 / 数组 → body', () => {
  for (const bad of [null, undefined, 42, 'x', [], [1]]) {
    assert.deepEqual(parsePatch(bad), { ok: false, error: 'body' });
  }
});

test('parsePatch：ready/done/cancel 必须是布尔（类型错整条拒绝）', () => {
  assert.deepEqual(parsePatch({ ready: 'true' }), { ok: false, error: 'body' });
  assert.deepEqual(parsePatch({ done: 1 }), { ok: false, error: 'body' });
  assert.deepEqual(parsePatch({ cancel: 0 }), { ok: false, error: 'body' });
  // false 是合法布尔 → 只是「不做事」（随后因为没有任何可执行字段而 empty）
  assert.deepEqual(parsePatch({ ready: false }), { ok: false, error: 'empty' });
});

test('parsePatch：未知字段一律忽略（协议升级多带字段不该炸）', () => {
  const r = parsePatch({ ready: true, v: 2, foo: { bar: 1 }, ua: 'x' });
  assert.equal(r.ok, true);
  assert.deepEqual(r.patch, { ready: true, offer: null, answer: null, done: false, files: 0, cancel: false });
});

test('parsePatch：空对象 / 只有 files / 只有未知字段 → empty', () => {
  for (const body of [{}, { files: 3 }, { nope: true }]) {
    assert.deepEqual(parsePatch(body), { ok: false, error: 'empty' });
  }
});

test('parsePatch：offer/answer 必须是 {type:string, sdp:string}，否则 error=sdp', () => {
  for (const bad of [
    'v=0',                                     // 不是对象
    [],
    null,                                      // 显式 null = 没给（合法），见下一条用例
    { sdp: 'v=0' },                            // 缺 type
    { type: '', sdp: 'v=0' },                  // 空 type
    { type: 1, sdp: 'v=0' },                   // type 不是字符串
    { type: 'offer' },                         // 缺 sdp
    { type: 'offer', sdp: 5 },                 // sdp 不是字符串
    { type: 'offer', sdp: '' },                // 空 sdp
    { type: 'offer', sdp: '   \r\n' },         // 只有空白
    { type: 'offer', sdp: 'x'.repeat(MAX_SDP_BYTES + 1) }, // 超长
  ]) {
    if (bad === null) continue; // null 走「没给」分支
    const r = parsePatch({ offer: bad });
    assert.equal(r.ok, false, JSON.stringify(bad)?.slice(0, 60));
    assert.equal(r.error, 'sdp', JSON.stringify(bad)?.slice(0, 60));
  }
  // 显式 null = 没给 → 没有可执行字段 → empty（不是 sdp）
  assert.deepEqual(parsePatch({ offer: null }), { ok: false, error: 'empty' });
});

test('parsePatch：SDP 上限按 UTF-8 字节算（正好 16KB 收，超 1 字节拒）', () => {
  const exact = sdpOf(MAX_SDP_BYTES);
  assert.equal(byteLength(exact), MAX_SDP_BYTES);
  assert.equal(parsePatch({ offer: offer(exact) }).ok, true);

  const over = sdpOf(MAX_SDP_BYTES + 1);
  assert.deepEqual(parsePatch({ offer: offer(over) }), { ok: false, error: 'sdp' });

  // 多字节字符：4000 个汉字 = 12000 字节（合法），6000 个汉字 = 18000 字节（超限）
  assert.equal(parsePatch({ answer: answer('v=0\r\n' + '中'.repeat(3990)) }).ok, true);
  assert.deepEqual(parsePatch({ answer: answer('中'.repeat(6000)) }), { ok: false, error: 'sdp' });
});

test('parsePatch：SDP 原样回传（不 trim、不清洗 —— 协议 §8.6）', () => {
  const sdp = 'v=0\r\n\no=- 1 1 IN IP4 0.0.0.0\r\na=candidate:1 1 udp 1 192.168.1.9 5000 typ host\r\n  ';
  const r = parsePatch({ offer: { type: ' offer ', sdp } });
  assert.equal(r.ok, true);
  assert.equal(r.patch.offer.sdp, sdp);   // sdp 一个字节都不能变
  assert.equal(r.patch.offer.type, 'offer'); // type 允许被 trim（只是标签）
});

test('parsePatch：files 必须是 0..1000000 的整数', () => {
  for (const bad of ['3', 1.5, -1, 1_000_001, [], {}, true]) {
    const r = parsePatch({ done: true, files: bad });
    assert.equal(r.ok, false, String(bad));
    assert.equal(r.error, 'files', String(bad));
  }
  const ok = parsePatch({ done: true, files: 3 });
  assert.equal(ok.ok, true);
  assert.equal(ok.patch.files, 3);
  assert.equal(ok.patch.done, true);
});

// ── 状态机 ────────────────────────────────────────────────────────────────
const P = (over = {}) => ({ ready: false, offer: null, answer: null, done: false, files: 0, cancel: false, ...over });

test('advance：合法主链路 waiting → ready → offered → answered → done', () => {
  assert.deepEqual(advance('waiting', P({ ready: true })), { ok: true, state: 'ready' });
  assert.deepEqual(advance('ready', P({ offer: offer() })), { ok: true, state: 'offered' });
  assert.deepEqual(advance('offered', P({ answer: answer() })), { ok: true, state: 'answered' });
  assert.deepEqual(advance('answered', P({ done: true, files: 2 })), { ok: true, state: 'done' });
});

test('advance：done 从任意非终态都收（2026-12-16 放宽；answer POST 可能丢）', () => {
  for (const state of ['waiting', 'ready', 'offered', 'answered']) {
    assert.deepEqual(advance(state, P({ done: true, files: 1 })), { ok: true, state: 'done' }, state);
  }
  // 仍然是从「非终态」放宽，不是从终态：done/canceled 之后写 done 依旧 409
  assert.deepEqual(advance('done', P({ done: true })), { ok: false, error: 'state' });
  assert.deepEqual(advance('canceled', P({ done: true })), { ok: false, error: 'state' });
});

test('advance：幂等（重放 ready / offer / answer 都算成功）', () => {
  assert.deepEqual(advance('ready', P({ ready: true })), { ok: true, state: 'ready' });
  assert.deepEqual(advance('offered', P({ offer: offer() })), { ok: true, state: 'offered' });
  assert.deepEqual(advance('answered', P({ answer: answer() })), { ok: true, state: 'answered' });
});

test('advance：非终态一律「只进不退」，回退/重发都不算错（2026-12-16 真机教训）', () => {
  // 手机「准备发送前」会重发 ready 确认对端还在；服务端已经 answered 时必须仍回成功，
  // 否则手机端把 409 显示成「电脑端已离线，请在电脑上重新生成二维码」。
  assert.deepEqual(advance('answered', P({ ready: true })), { ok: true, state: 'answered' });
  assert.deepEqual(advance('offered', P({ ready: true })), { ok: true, state: 'offered' });
  assert.deepEqual(advance('answered', P({ answer: answer() })), { ok: true, state: 'answered' });
  assert.deepEqual(advance('answered', P({ offer: offer() })), { ok: true, state: 'answered' });
  // 只报「我是谁」不跳级也不回退：waiting + ready 就是 ready
  assert.deepEqual(advance('waiting', P({ ready: true })), { ok: true, state: 'ready' });
  // 空补丁 = 什么都不改
  assert.deepEqual(advance('offered', P({})), { ok: true, state: 'offered' });
});

test('advance：任何非终态 --cancel--> canceled；终态之后任何写入都 409', () => {
  for (const state of ['waiting', 'ready', 'offered', 'answered']) {
    assert.deepEqual(advance(state, P({ cancel: true })), { ok: true, state: 'canceled' }, state);
  }
  // 终态：done / canceled 之后任何写入（含 cancel、含合法前进）都拒绝
  for (const state of ['done', 'canceled']) {
    for (const patch of [P({ cancel: true }), P({ ready: true }), P({ offer: offer() }), P({ done: true })]) {
      assert.deepEqual(advance(state, patch), { ok: false, error: 'state' }, state);
    }
  }
});

test('advance：cancel 优先级最高（同一条请求里带其它字段也一并忽略）', () => {
  assert.deepEqual(advance('offered', P({ cancel: true, offer: offer(), done: true })), { ok: true, state: 'canceled' });
});

test('advance：一条请求带多个字段时取最高进度（不是按字段顺序叠加）', () => {
  // ready + offer 同时到 → offered（跳过一次往返本身就是合法的「合并写」）
  assert.deepEqual(advance('waiting', P({ ready: true, offer: offer() })), { ok: true, state: 'offered' });
  // ready + answer → answered
  assert.deepEqual(advance('waiting', P({ ready: true, answer: answer() })), { ok: true, state: 'answered' });
  // 带 done 时 done 永远赢（它是终态）
  assert.deepEqual(advance('waiting', P({ ready: true, done: true, files: 1 })), { ok: true, state: 'done' });
  // cancel 优先级最高，同一条里的其它字段一律忽略
  assert.deepEqual(advance('waiting', P({ ready: true, done: true, cancel: true })), { ok: true, state: 'canceled' });
});

test('advance：任何非终态 --cancel--> canceled；终态之后任何写入都 409', () => {
  for (const state of ['waiting', 'ready', 'offered', 'answered']) {
    assert.deepEqual(advance(state, P({ cancel: true })), { ok: true, state: 'canceled' }, state);
  }
  // 终态：done / canceled 之后任何写入（含 cancel、含合法前进）都拒绝
  for (const state of ['done', 'canceled']) {
    for (const patch of [P({ cancel: true }), P({ ready: true }), P({ offer: offer() }), P({ done: true })]) {
      assert.deepEqual(advance(state, patch), { ok: false, error: 'state' }, state);
    }
  }
});

test('advance：cancel 优先级最高（同一条请求里带其它字段也一并忽略）', () => {
  assert.deepEqual(advance('offered', P({ cancel: true, offer: offer(), done: true })), { ok: true, state: 'canceled' });
});

test('advance：库里脏状态按 canceled 处理（不前进，不把手机端卡死）', () => {
  assert.deepEqual(advance('weird', P({ ready: true })), { ok: false, error: 'state' });
});

// ── 视图与过期 ────────────────────────────────────────────────────────────
const rowOf = (over = {}) => ({
  state: 'waiting',
  code: '482913',
  expires_at: 1_765_802_400_000,
  offer_json: null,
  answer_json: null,
  ...over,
});

test('publicView：字段名与协议 §5.1 完全一致，未到阶段为 null', () => {
  const view = publicView(rowOf(), 1_765_800_000_000);
  assert.deepEqual(view, { state: 'waiting', code: '482913', expiresAt: 1_765_802_400_000, offer: null, answer: null });
});

test('publicView / isExpired：只有 waiting 会过期（已连上的会话不被超时拆掉）', () => {
  const now = 1_765_802_400_000; // 正好等于 expires_at（<= 判过期）
  assert.equal(publicView(rowOf(), now).state, 'expired');          // 二维码没人扫 → 过期
  assert.equal(publicView(rowOf(), now - 1).state, 'waiting');
  // 手机打开过页面（ready/offered/answered）→ 超时不作废，交给 done/canceled 与清理
  for (const state of ['ready', 'offered', 'answered']) {
    assert.equal(publicView(rowOf({ state }), now + 1).state, state, state);
    assert.equal(isExpired({ expires_at: now, state }, now + 1), false, state);
  }
  assert.equal(publicView(rowOf({ state: 'done' }), now + 1).state, 'done');
  assert.equal(publicView(rowOf({ state: 'canceled' }), now + 1).state, 'canceled');
  // 无 state 字段（老调用点）沿用纯时间判定
  assert.equal(isExpired({ expires_at: now }, now), true);
});

test('publicView：offer/answer 原样解出；坏 JSON 当「还没有」', () => {
  const o = offer();
  const a = answer();
  const view = publicView(
    rowOf({ state: 'answered', offer_json: JSON.stringify(o), answer_json: JSON.stringify(a) }),
    1_765_800_000_000,
  );
  assert.deepEqual(view.offer, o);
  assert.deepEqual(view.answer, a);

  const broken = publicView(rowOf({ offer_json: '{oops', answer_json: '{"type":"answer"}' }), 1_765_800_000_000);
  assert.equal(broken.offer, null);
  assert.equal(broken.answer, null);
});

test('isExpired：与 publicView 同口径（<= now）', () => {
  assert.equal(isExpired({ expires_at: 100 }, 99), false);
  assert.equal(isExpired({ expires_at: 100 }, 100), true);
  assert.equal(isExpired({ expires_at: 100 }, 101), true);
});

// ── 响应封装 ──────────────────────────────────────────────────────────────
test('JSON_HEADERS / jsonResponse：CORS *、禁缓存、noindex', async () => {
  assert.equal(JSON_HEADERS['Access-Control-Allow-Origin'], '*');
  assert.equal(JSON_HEADERS['Access-Control-Allow-Methods'], 'GET, POST, OPTIONS');
  assert.equal(JSON_HEADERS['Access-Control-Allow-Headers'], 'content-type, authorization');
  assert.equal(JSON_HEADERS['Cache-Control'], 'no-store');
  assert.equal(JSON_HEADERS['X-Robots-Tag'], 'noindex');

  const res = jsonResponse({ error: 'token' }, 401);
  assert.equal(res.status, 401);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await res.json(), { error: 'token' });

  assert.equal(jsonResponse({ ok: true }).status, 200);
});
