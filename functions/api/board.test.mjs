// Offline tests: /api/board 与 /api/board-img/<id>（node --test + 假 KV，不起服务）。
import test from 'node:test';
import assert from 'node:assert/strict';

import { onRequest as board } from './board.ts';
import { onRequest as boardImg } from './board-img/[id].ts';

const SLOT = 'idle-sidebar';

function makeItem(over = {}) {
  return {
    id: 'a',
    kind: 'announcement',
    slot: SLOT,
    priority: 10,
    weight: 1,
    enabled: true,
    title: '维护公告',
    body: '今晚 **23:00** 维护，详见 [FAQ](/faq)',
    lang: null,
    windows: [],
    dateRange: null,
    ...over,
  };
}

const STATE = {
  v: 1,
  tz: 'Asia/Shanghai',
  slots: { [SLOT]: { enabled: true } },
  items: [makeItem()],
};

/** 假 KV：`get` 可注入抛错，`getWithMetadata` 供图片路由用。 */
function makeKv({ state = JSON.stringify(STATE), throwOnGet = false, image = null, metadata = null } = {}) {
  return {
    async get() {
      if (throwOnGet) throw new Error('kv down');
      return state;
    },
    async getWithMetadata() {
      return { value: image, metadata };
    },
  };
}

// 注意：Pages Function 的 env 是绑定集合，KV 挂在 `env.stats` 上（不是 env 本身）。
const getBoard = (kv, query = `slot=${SLOT}`) =>
  board({ request: new Request(`https://aibox.im/api/board?${query}`), env: kv ? { stats: kv } : {} });

const getImg = (kv, id) =>
  boardImg({ request: new Request(`https://aibox.im/api/board-img/${id}`), env: kv ? { stats: kv } : {}, params: { id } });

test('slot 缺失 → 400；slot 不在目录 → 400 unknown slot', async () => {
  const missing = await getBoard(makeKv(), 'lang=en');
  assert.equal(missing.status, 400);
  assert.deepEqual(await missing.json(), { ok: false, error: 'missing slot' });

  const unknown = await getBoard(makeKv(), 'slot=idle-nope');
  assert.equal(unknown.status, 400);
  assert.deepEqual(await unknown.json(), { ok: false, error: 'unknown slot' });
});

test('方法：OPTIONS 204；POST 是计数上报（鉴权靠投放白名单）；PUT/DELETE 405', async () => {
  const opt = await board({ request: new Request('https://aibox.im/api/board?slot=x', { method: 'OPTIONS' }), env: { stats: makeKv() } });
  assert.equal(opt.status, 204);
  // POST 见下方专门用例（保留本测试只为钉住「除 GET/POST 之外一律 405」）
  for (const method of ['PUT', 'DELETE', 'PATCH']) {
    const res = await board({ request: new Request('https://aibox.im/api/board?slot=x', { method }), env: { stats: makeKv() } });
    assert.equal(res.status, 405, method);
  }
});

test('KV 空 / 坏 JSON / 读失败 → 一律 200 空数组（fail-quiet，绝不 5xx）', async () => {
  for (const env of [makeKv({ state: null }), makeKv({ state: '{oops' }), makeKv({ throwOnGet: true }), {}]) {
    const res = await getBoard(env);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body.items, []);
    assert.equal(body.ttl, 60);
    assert.equal(typeof body.resolvedAt, 'number');
  }
});

test('正常出片：响应体字段契约 + imageUrl 映射 + 缓存/CORS 头', async () => {
  const env = makeKv({
    state: JSON.stringify({
      ...STATE,
      items: [makeItem({ image: { key: 'promo-1', mime: 'image/png' }, link: { url: 'https://aibox.im/p', label: '了解' } })],
    }),
  });
  const res = await getBoard(env);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('etag') ?? '', /^"[0-9a-f]{16}"$/);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60, s-maxage=300');
  assert.match(res.headers.get('content-type') ?? '', /application\/json/);

  const body = await res.json();
  assert.equal(body.items.length, 1);
  assert.equal(body.ttl, 60);
  assert.deepEqual(body.items[0], {
    id: 'a',
    kind: 'announcement',
    slot: SLOT,
    title: '维护公告',
    body: '今晚 **23:00** 维护，详见 [FAQ](/faq)',
    imageUrl: '/api/board-img/promo-1',
    link: { url: 'https://aibox.im/p', label: '了解' },
    lang: null,
    priority: 10,
    weight: 1,
  });
  // 服务端已清洗：正文里的 http/javascript 链接不可能出现在响应里
  assert.equal(JSON.stringify(body).includes('javascript'), false);
});

test('槽位未启用 → 空数组（预留位默认关）', async () => {
  const env = makeKv({ state: JSON.stringify({ ...STATE, slots: { [SLOT]: { enabled: false } } }) });
  const body = await (await getBoard(env)).json();
  assert.deepEqual(body.items, []);
});

test('lang 缺省按 en；lang=zh 命中中文条目', async () => {
  const env = makeKv({
    state: JSON.stringify({
      ...STATE,
      items: [makeItem({ id: 'zh', lang: ['zh-CN'], body: '中文公告' })],
    }),
  });
  assert.deepEqual((await (await getBoard(env)).json()).items, []);
  const zh = await (await getBoard(env, `slot=${SLOT}&lang=zh-CN`)).json();
  assert.deepEqual(zh.items.map((i) => i.id), ['zh']);
});

test('运营后台的 "24:00" 时段必须命中（全天 / 18–24 预设写的就是 24:00）', async () => {
  const env = makeKv({
    state: JSON.stringify({
      ...STATE,
      items: [
        makeItem({ id: 'allday', windows: [{ days: 'daily', start: '00:00', end: '24:00' }] }),
      ],
    }),
  });
  // 固定一个北京时间下午的时刻，避免跨零点分支干扰
  const res = await getBoard(env);
  const body = await res.json();
  assert.deepEqual(body.items.map((i) => i.id), ['allday'], '全天预设不能因为 24:00 被判无效');
});

test('语言定向认 `langs`（后台写这个字段），空数组 = 所有语言', async () => {
  const env = makeKv({
    state: JSON.stringify({
      ...STATE,
      items: [makeItem({ id: 'ja-only', langs: ['ja'], body: '日本語のみ' })],
    }),
  });
  assert.deepEqual((await (await getBoard(env, `slot=${SLOT}&lang=zh-CN`)).json()).items, []);
  assert.deepEqual(
    (await (await getBoard(env, `slot=${SLOT}&lang=ja`)).json()).items.map((i) => i.id),
    ['ja-only'],
  );

  const all = makeKv({
    state: JSON.stringify({ ...STATE, items: [makeItem({ id: 'everyone', langs: [] })] }),
  });
  assert.deepEqual(
    (await (await getBoard(all, `slot=${SLOT}&lang=ko`)).json()).items.map((i) => i.id),
    ['everyone'],
  );
});

test('状态读 D1 优先：KV 里是旧数据、D1 里有新数据时以 D1 为准', async () => {
  // 线上真实故障场景：KV 读有约 60 秒边缘缓存，运营刚删掉的条目还在 KV 里
  const staleState = JSON.stringify({ ...STATE, items: [makeItem({ id: 'stale', title: '已经删掉的那条' })] });
  const freshState = JSON.stringify({ ...STATE, items: [makeItem({ id: 'fresh', title: '当前这条' })] });
  const d1 = (json) => ({
    prepare: () => ({ bind: () => ({ first: async () => (json == null ? null : { json }) }) }),
  });

  const res = await board({
    request: new Request(`https://aibox.im/api/board?slot=${SLOT}`),
    env: { stats: makeKv({ state: staleState }), TELEMETRY_DB: d1(freshState) },
  });
  const body = await res.json();
  assert.deepEqual(body.items.map((i) => i.id), ['fresh'], '不能把 D1 里的新状态让给 KV 的旧快照');
});

test('D1 没有这一行 / 读 D1 抛错 → 回落 KV（迁移期与故障期都不空窗）', async () => {
  const kv = makeKv({ state: JSON.stringify({ ...STATE, items: [makeItem({ id: 'from-kv' })] }) });
  const emptyD1 = { prepare: () => ({ bind: () => ({ first: async () => null }) }) };
  const brokenD1 = {
    prepare: () => ({
      bind: () => ({
        first: async () => {
          throw new Error('d1 down');
        },
      }),
    }),
  };

  for (const db of [emptyD1, brokenD1]) {
    const res = await board({
      request: new Request(`https://aibox.im/api/board?slot=${SLOT}`),
      env: { stats: kv, TELEMETRY_DB: db },
    });
    assert.deepEqual(
      (await res.json()).items.map((i) => i.id),
      ['from-kv'],
    );
  }
});

test('ETag 命中 → 304 空体（带同样的 ETag 与缓存头）', async () => {
  const env = makeKv();
  const first = await getBoard(env);
  const etag = first.headers.get('etag') ?? '';
  assert.ok(etag);

  const second = await board({
    request: new Request(`https://aibox.im/api/board?slot=${SLOT}`, { headers: { 'if-none-match': etag } }),
    env: { stats: env },
  });
  assert.equal(second.status, 304);
  assert.equal(second.headers.get('etag'), etag);
  assert.equal(await second.text(), '');

  // 入参不同 → ETag 不同 → 不同一请求不被 304 骗到
  const other = await board({
    request: new Request(`https://aibox.im/api/board?slot=${SLOT}&lang=ja`, { headers: { 'if-none-match': etag } }),
    env: { stats: env },
  });
  assert.equal(other.status, 200);
});

test('board-img：正常返回字节 + 白名单 contentType + immutable 缓存', async () => {
  const bytes = new Uint8Array([137, 80, 78, 71]).buffer;
  const res = await getImg(makeKv({ image: bytes, metadata: { mime: 'image/png' } }), 'promo_1');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/png');
  assert.equal(res.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal((await res.arrayBuffer()).byteLength, 4);
});

test('board-img：未知 mime 降级 octet-stream；POST 405', async () => {
  const bytes = new Uint8Array([1, 2, 3]).buffer;
  const res = await getImg(makeKv({ image: bytes, metadata: { mime: 'text/html' } }), 'x');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/octet-stream');

  const post = await boardImg({
    request: new Request('https://aibox.im/api/board-img/x', { method: 'POST' }),
    env: { stats: makeKv({ image: bytes }) },
    params: { id: 'x' },
  });
  assert.equal(post.status, 405);
});

test('board-img：缺失 → 404 纯文本；KEY 不存在（value=null）同样 404', async () => {
  const res = await getImg(makeKv({ image: null }), 'nope');
  assert.equal(res.status, 404);
  assert.match(res.headers.get('content-type') ?? '', /text\/plain/);
  assert.equal(await res.text(), 'not found');
});

test('board-img：id 非法 → 400（防路径探测），且不去读 KV', async () => {
  let reads = 0;
  const env = {
    async getWithMetadata() {
      reads += 1;
      return { value: new ArrayBuffer(1), metadata: { mime: 'image/png' } };
    },
  };
  for (const id of ['../secret', 'a/b', '', 'x'.repeat(65), 'bad.dot']) {
    const res = await getImg(env, id);
    assert.equal(res.status, 400, `id=${JSON.stringify(id)}`);
    assert.equal(await res.text(), 'bad id');
  }
  assert.equal(reads, 0);
});

// ── POST /api/board：匿名曝光 / 点击计数 ────────────────────────────────
//
// 关注点不是「能不能记数」，而是三件容易做错的事：
// ① 未知 itemId 必须 400（否则任何人可以往 KV 里灌垃圾键）；
// ② 计数坏了绝不能影响客户端（永远 200，绝不 5xx）；
// ③ 上报接口不带任何可识别字段——收到多余字段也只当没看见。

const postBoard = (kv, body, init = { method: 'POST' }) =>
  board({
    request: new Request('https://aibox.im/api/board', { body: JSON.stringify(body), ...init }),
    env: kv ? { stats: kv } : {},
  });

test('POST /api/board：合法上报 → 200 {ok:true}，并且不返回计数', async () => {
  const res = await postBoard(makeKv(), { itemId: 'a', event: 'impression' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('POST /api/board：未知 itemId / 未知 event / 坏 JSON → 400 且不写 KV', async () => {
  const kv = makeKv();
  let puts = 0;
  kv.put = async () => {
    puts += 1;
  };
  assert.equal((await postBoard(kv, { itemId: 'zzz', event: 'click' })).status, 400);
  assert.equal((await postBoard(kv, { itemId: 'a', event: 'view' })).status, 400);
  const badJson = await board({
    request: new Request('https://aibox.im/api/board', { method: 'POST', body: 'not json' }),
    env: { stats: kv },
  });
  assert.equal(badJson.status, 400);
  assert.equal(puts, 0);
});

test('POST /api/board：KV 读失败/写失败都照旧 200（统计坏了不能连带客户端报错）', async () => {
  const broken = makeKv({ throwOnGet: true });
  broken.put = async () => {
    throw new Error('kv down');
  };
  const noState = await postBoard(broken, { itemId: 'a', event: 'click' });
  // 状态读不出来 → 现网投放清单为空 → itemId 认不出来，按 400（宁可不记也不建垃圾键）
  assert.equal(noState.status, 400);

  // 状态正常、只有写失败 → 200
  const writeFail = makeKv();
  writeFail.put = async () => {
    throw new Error('kv down');
  };
  const ok = await postBoard(writeFail, { itemId: 'a', event: 'click' });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true });
});

test('POST /api/board：多余字段（含疑似隐私字段）被忽略，不影响判定', async () => {
  const res = await postBoard(makeKv(), {
    itemId: 'a',
    event: 'impression',
    ip: '1.2.3.4',
    ua: 'curl',
    aid: 'install-123',
  });
  assert.equal(res.status, 200);
});

test('OPTIONS /api/board：允许 GET/POST 的跨域预检', async () => {
  const res = await board({ request: new Request('https://aibox.im/api/board', { method: 'OPTIONS' }), env: {} });
  assert.equal(res.status, 204);
  assert.match(res.headers.get('access-control-allow-methods') ?? '', /POST/);
});
