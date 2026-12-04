// Offline tests for anonymous stats helpers + endpoint (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  KNOWN_APPS,
  STATS_FLUSH_EVERY,
  STATS_KV_KEY,
  createStatsBuffer,
  parseStatsRequest,
} from './stats.ts';
import { onRequest } from '../api/stats.ts';

/** 假 KV store：记录操作序列，供「只在到期时写」与「不记 PII」断言。 */
function fakeStore(initial = {}) {
  const data = new Map(Object.entries(initial));
  const ops = [];
  return {
    ops,
    data,
    async get(key, type) {
      ops.push(['get', key]);
      const v = data.get(key);
      if (v === undefined) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(key, value) {
      ops.push(['put', key]);
      data.set(key, value);
    },
  };
}

const post = (body) =>
  onRequest({
    request: new Request('https://aibox.im/api/stats', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env: {},
  });
const get = (query = '', env = {}) =>
  onRequest({ request: new Request(`https://aibox.im/api/stats${query}`), env });

test('POST rejects non-whitelist app ids and non-view events with 400', async () => {
  for (const body of [
    { appId: 'evil-app', event: 'view' }, // 白名单外
    { appId: 'openclaw', event: 'install' }, // 只收 view
    { appId: '', event: 'view' },
    { event: 'view' },
    null,
    'not-json-object',
  ]) {
    const res = await post(body);
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  const badJson = await post('{oops');
  assert.equal(badJson.status, 400);
});

test('GET unknown appId is 400; missing appId returns full counts map; CORS + no-store', async () => {
  assert.equal((await get('?appId=evil-app')).status, 400);
  const all = await get();
  assert.equal(all.status, 200);
  const body = await all.json();
  assert.ok(body.counts && typeof body.counts === 'object');
  for (const v of Object.values(body.counts)) assert.equal(typeof v, 'number'); // 只有整数计数，零 PII
  for (const res of [await get('?appId=openclaw'), await post({ appId: 'openclaw', event: 'view' }), all]) {
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  }
});

test('POST accumulates in memory; GET merges memory + KV without extra writes', async () => {
  const store = fakeStore({ [STATS_KV_KEY]: JSON.stringify({ openclaw: 41 }) });
  const env = { stats: store };
  const before = await (await get('?appId=openclaw', env)).json();
  const res = await post({ appId: 'openclaw', event: 'view' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  const after = await (await get('?appId=openclaw', env)).json();
  assert.equal(after.views, before.views + 1); // KV 41 + 内存 1
  // 未到期：只有读，没有写
  assert.ok(store.ops.every(([op]) => op === 'get'), JSON.stringify(store.ops));
  assert.equal(store.ops[0][1], STATS_KV_KEY);
  // 只有 app id → 整数计数，无任何 PII 字段
  const persisted = JSON.parse(store.data.get(STATS_KV_KEY));
  assert.equal(persisted.openclaw, 41);
  for (const v of Object.values(persisted)) assert.equal(typeof v, 'number');
});

test('buffer flushes read-modify-write only when due (100 events or 5 min)', async () => {
  const store = fakeStore({ [STATS_KV_KEY]: JSON.stringify({ jan: 7 }) });
  const buf = createStatsBuffer(STATS_FLUSH_EVERY, 5 * 60_000);
  const t0 = Date.now();

  buf.record('jan');
  assert.equal(buf.due(t0), false);
  assert.equal(await buf.maybeFlush(store, t0), false);
  assert.deepEqual(store.ops, []);

  // 累计 100 次 → 到期，一次合并写
  for (let i = 1; i < STATS_FLUSH_EVERY; i += 1) buf.record('jan');
  assert.equal(buf.due(t0), true);
  assert.equal(await buf.maybeFlush(store, t0), true);
  assert.deepEqual(store.ops, [['get', STATS_KV_KEY], ['put', STATS_KV_KEY]]);
  assert.equal(JSON.parse(store.data.get(STATS_KV_KEY)).jan, 7 + STATS_FLUSH_EVERY);

  // 写完清零：不再重复写
  assert.equal(await buf.maybeFlush(store, t0), false);

  // 时间到（5 分钟）也会 flush
  buf.record('jan');
  assert.equal(await buf.maybeFlush(store, t0 + 5 * 60_000 + 1), true);
  assert.equal(JSON.parse(store.data.get(STATS_KV_KEY)).jan, 7 + STATS_FLUSH_EVERY + 1);
});

test('flush failure keeps counts in memory and never throws', async () => {
  const store = {
    async get() { throw new Error('kv down'); },
    async put() { throw new Error('kv down'); },
  };
  const buf = createStatsBuffer(1, 0); // 每次都到期
  buf.record('ollama');
  assert.equal(await buf.maybeFlush(store, Date.now()), false);
  const views = await buf.views(store); // 读也失败 → 内存兜底
  assert.equal(views.ollama, 1);
});

test('parseStatsRequest accepts known apps only', () => {
  assert.deepEqual(parseStatsRequest({ appId: 'openclaw', event: 'view' }), { appId: 'openclaw', event: 'view' });
  assert.equal(parseStatsRequest({ appId: 'evil-app', event: 'view' }), null);
  assert.equal(parseStatsRequest({ appId: 'openclaw', event: 'delete' }), null);
  assert.equal(parseStatsRequest(null), null);
  assert.equal(parseStatsRequest({}), null);
});

test('whitelist covers every current registry app id', () => {
  const metaIndexPath = join('dist', 'meta', 'index.json');
  let registryIds;
  try {
    registryIds = (JSON.parse(readFileSync(metaIndexPath, 'utf8')).apps ?? [])
      .map((a) => (typeof a === 'string' ? a : a?.id))
      .filter((x) => typeof x === 'string' && x);
  } catch {
    registryIds = null; // 构建产物缺失（CI 里 build 先行）→ 回落到固定快照
  }
  if (registryIds && registryIds.length) {
    for (const id of registryIds) assert.ok(KNOWN_APPS.has(id), `registry 应用 ${id} 未加入 KNOWN_APPS 白名单`);
  } else {
    assert.equal(KNOWN_APPS.size, 32);
  }
  assert.ok(KNOWN_APPS.has('openclaw'));
  assert.ok(KNOWN_APPS.has('tokenshubs') === false); // 非 registry id 不放行
});
