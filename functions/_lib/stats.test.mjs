// Offline tests for anonymous stats helpers + endpoint (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  KNOWN_APPS,
  STATS_APPS,
  STATS_FLUSH_EVERY,
  STATS_KV_KEY,
  createStatsBuffer,
  displayDownloads,
  normalizeTotals,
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

test('POST rejects non-whitelist app ids and unknown events with 400', async () => {
  for (const body of [
    { appId: 'evil-app', event: 'view' }, // 白名单外
    { appId: 'openclaw', event: 'delete' }, // 事件不在白名单
    { appId: 'openclaw', event: '' },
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

test('POST accepts view/download/install for registry apps and aibox itself', async () => {
  for (const [appId, event] of [
    ['openclaw', 'view'],
    ['ollama', 'download'],
    ['aider', 'install'],
    ['aibox', 'download'], // 官网自身下载按钮
  ]) {
    const res = await post({ appId, event });
    assert.equal(res.status, 200, `${appId}/${event}`);
    assert.deepEqual(await res.json(), { ok: true });
  }
  // aibox 只是统计别名，不进 registry 白名单（restore-events 等仍拒绝）
  assert.equal(KNOWN_APPS.has('aibox'), false);
  assert.equal(STATS_APPS.has('aibox'), true);
});

test('GET unknown appId is 400; missing appId returns counts/downloads/installs; CORS + no-store', async () => {
  assert.equal((await get('?appId=evil-app')).status, 400);
  const all = await get();
  assert.equal(all.status, 200);
  const body = await all.json();
  assert.ok(body.counts && typeof body.counts === 'object'); // counts = views（旧字段名兼容）
  assert.ok(body.downloads && typeof body.downloads === 'object');
  assert.ok(body.installs && typeof body.installs === 'object');
  for (const map of [body.counts, body.downloads, body.installs]) {
    for (const v of Object.values(map)) assert.equal(typeof v, 'number'); // 只有整数计数，零 PII
  }
  const one = await (await get('?appId=openclaw')).json();
  assert.equal(typeof one.views, 'number'); // 旧 {views} 形态保留
  assert.equal(typeof one.downloads, 'number');
  assert.equal(typeof one.installs, 'number');
  for (const res of [await get('?appId=openclaw'), await post({ appId: 'openclaw', event: 'view' }), all]) {
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  }
});

test('POST accumulates in memory; GET merges memory + KV without extra writes', async () => {
  // 用 jan 作为隔离 appId（前序测试只打过 openclaw/ollama/aider/aibox，
  // 端点 buffer 是 isolate 单例，pending 会跨测试累积）
  const store = fakeStore({ [STATS_KV_KEY]: JSON.stringify({ jan: 41 }) }); // 旧扁平形状 = views
  const env = { stats: store };
  const before = await (await get('?appId=jan', env)).json();
  assert.equal(before.views, 41); // 旧形状读时迁移进 views
  assert.equal(before.downloads, 0);
  const res = await post({ appId: 'jan', event: 'download' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  const after = await (await get('?appId=jan', env)).json();
  assert.equal(after.downloads, before.downloads + 1); // 内存 1
  assert.equal(after.views, 41); // 未 flush 不丢
  // 未到期：只有读，没有写
  assert.ok(store.ops.every(([op]) => op === 'get'), JSON.stringify(store.ops));
  assert.equal(store.ops[0][1], STATS_KV_KEY);
  // flush 前 KV 未被碰：仍是旧扁平形状
  const persisted = JSON.parse(store.data.get(STATS_KV_KEY));
  assert.equal(persisted.jan, 41);
});

test('buffer flushes read-modify-write only when due (100 events or 5 min); migrates legacy shape', async () => {
  const store = fakeStore({ [STATS_KV_KEY]: JSON.stringify({ jan: 7 }) }); // 旧扁平 = views 7
  const buf = createStatsBuffer(STATS_FLUSH_EVERY, 5 * 60_000);
  const t0 = Date.now();

  buf.record('jan', 'view');
  assert.equal(buf.due(t0), false);
  assert.equal(await buf.maybeFlush(store, t0), false);
  assert.deepEqual(store.ops, []);

  // 累计 100 次 → 到期，一次合并写（并把旧扁平形状迁移为新形状）
  for (let i = 1; i < STATS_FLUSH_EVERY; i += 1) buf.record('jan', 'view');
  assert.equal(buf.due(t0), true);
  assert.equal(await buf.maybeFlush(store, t0), true);
  assert.deepEqual(store.ops, [['get', STATS_KV_KEY], ['put', STATS_KV_KEY]]);
  let persisted = normalizeTotals(JSON.parse(store.data.get(STATS_KV_KEY)));
  assert.equal(persisted.views.jan, 7 + STATS_FLUSH_EVERY);

  // 写完清零：不再重复写
  assert.equal(await buf.maybeFlush(store, t0), false);

  // 时间到（5 分钟）也会 flush；分事件独立计数
  buf.record('jan', 'install');
  buf.record('zed', 'download');
  assert.equal(await buf.maybeFlush(store, t0 + 5 * 60_000 + 1), true);
  persisted = normalizeTotals(JSON.parse(store.data.get(STATS_KV_KEY)));
  assert.equal(persisted.views.jan, 7 + STATS_FLUSH_EVERY);
  assert.equal(persisted.installs.jan, 1);
  assert.equal(persisted.downloads.zed, 1);
});

test('flush failure keeps counts in memory and never throws', async () => {
  const store = {
    async get() { throw new Error('kv down'); },
    async put() { throw new Error('kv down'); },
  };
  const buf = createStatsBuffer(1, 0); // 每次都到期
  buf.record('ollama', 'install');
  assert.equal(await buf.maybeFlush(store, Date.now()), false);
  const totals = await buf.totals(store); // 读也失败 → 内存兜底
  assert.equal(totals.installs.ollama, 1);
});

test('parseStatsRequest accepts whitelisted apps and the three events only', () => {
  assert.deepEqual(parseStatsRequest({ appId: 'openclaw', event: 'view' }), { appId: 'openclaw', event: 'view' });
  assert.deepEqual(parseStatsRequest({ appId: 'aibox', event: 'download' }), { appId: 'aibox', event: 'download' });
  assert.equal(parseStatsRequest({ appId: 'evil-app', event: 'view' }), null);
  assert.equal(parseStatsRequest({ appId: 'openclaw', event: 'delete' }), null);
  assert.equal(parseStatsRequest({ appId: 'openclaw', event: 42 }), null);
  assert.equal(parseStatsRequest(null), null);
  assert.equal(parseStatsRequest({}), null);
});

test('normalizeTotals handles legacy flat, new shape, and garbage', () => {
  assert.deepEqual(normalizeTotals({ ollama: 3 }), { views: { ollama: 3 }, downloads: {}, installs: {} });
  assert.deepEqual(normalizeTotals({ views: { ollama: 1 }, downloads: { ollama: 2 }, installs: {} }), {
    views: { ollama: 1 },
    downloads: { ollama: 2 },
    installs: {},
  });
  assert.deepEqual(normalizeTotals(null), { views: {}, downloads: {}, installs: {} });
  assert.deepEqual(normalizeTotals('junk'), { views: {}, downloads: {}, installs: {} });
  // 脏值（负数/非数）被丢弃
  assert.deepEqual(normalizeTotals({ views: { a: -1, b: 'x', c: 2 } }).views, { c: 2 });
});

test('displayDownloads floors downloads at installs without double counting', () => {
  // 旧版客户端只报 install（downloads=0, installs=2）→ 对外显示 2 下载
  assert.deepEqual(displayDownloads({}, { aidog: 2 }), { aidog: 2 });
  // 新版客户端开始安装报 download、完成报 install（downloads=5, installs=2）→ 取 downloads，不相加
  assert.deepEqual(displayDownloads({ aidog: 5 }, { aidog: 2 }), { aidog: 5 });
  // 两表并集、互不影响其他应用
  assert.deepEqual(displayDownloads({ a: 1, b: 3 }, { a: 4, c: 2 }), { a: 4, b: 3, c: 2 });
});

test('GET endpoint exposes downloads floored at installs (old install-only data)', async () => {
  const store = fakeStore({
    [STATS_KV_KEY]: JSON.stringify({ views: { zed: 9 }, downloads: {}, installs: { zed: 3 } }),
  });
  const one = await (await get('?appId=zed', { stats: store })).json();
  assert.equal(one.views, 9);
  assert.equal(one.downloads, 3, 'downloads 对外用 displayDownloads 兜底');
  assert.equal(one.installs, 3);
  const all = await (await get('', { stats: store })).json();
  assert.equal(all.downloads.zed, 3);
  assert.equal(all.installs.zed, 3);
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
    assert.equal(KNOWN_APPS.size, 44);
  }
  assert.ok(KNOWN_APPS.has('openclaw'));
  assert.ok(KNOWN_APPS.has('tokenshubs') === false); // 非 registry id 不放行
});
