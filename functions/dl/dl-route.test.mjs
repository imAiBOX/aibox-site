// 离线单测：GET|HEAD /dl/<name>（Range 切片 / ETag / 白名单 / R2 优先）。
// 跑：node --test functions/dl/dl-route.test.mjs
//
// 为什么要单测切片的边界：Range 的 off-by-one（`end` 含不含、`content-length` 差 1）
// 不会报错，只会让下载器卡在最后一字节——线上很难看出来，所以在这里钉死。
import test from 'node:test';
import assert from 'node:assert/strict';

import { onRequest } from './[[path]].ts';

/** 1 KiB 的确定字节（第 n 字节 = n % 256），便于断言切片内容。 */
const PAYLOAD = new Uint8Array(1024).map((_, i) => i % 256);
const ETAG = '"abc123"';

const staticAsset = () =>
  new Response(PAYLOAD, {
    status: 200,
    headers: { 'content-length': String(PAYLOAD.length), etag: ETAG, 'content-type': 'application/octet-stream' },
  });

function ctx({ url = 'https://aibox.im/dl/AiBOX-v0.1.62-macos-universal.dmg', method = 'GET', headers = {}, params = { path: 'AiBOX-v0.1.62-macos-universal.dmg' }, env = {}, asset = staticAsset() } = {}) {
  const seen = { nextCalls: 0, r2Get: [], r2Head: 0 };
  return {
    seen,
    context: {
      request: new Request(url, { method, headers }),
      params,
      env,
      next: async () => {
        seen.nextCalls += 1;
        return asset;
      },
    },
    r2: () => ({
      head: async () => {
        seen.r2Head += 1;
        return { size: PAYLOAD.length, httpEtag: ETAG };
      },
      get: async (key, opts) => {
        seen.r2Get.push({ key, opts });
        if (opts?.range) {
          const { offset, length } = opts.range;
          return { body: new Blob([PAYLOAD.subarray(offset, offset + length)]).stream(), size: length };
        }
        return { body: new Blob([PAYLOAD]).stream(), size: PAYLOAD.length };
      },
    }),
  };
}

test('GET 整包：200 + content-length + 长缓存 + attachment', async () => {
  const { context } = ctx();
  const res = await onRequest(context);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-length'), '1024');
  assert.equal(res.headers.get('accept-ranges'), 'bytes');
  assert.equal(res.headers.get('etag'), ETAG);
  assert.match(res.headers.get('cache-control'), /immutable/);
  assert.match(res.headers.get('content-disposition'), /attachment; filename="AiBOX-v0\.1\.62-macos-universal\.dmg"/);
  assert.equal((await res.arrayBuffer()).byteLength, 1024);
});

test('GET Range: bytes=10-19 → 206，切片内容与头都对', async () => {
  const { context } = ctx({ headers: { range: 'bytes=10-19' } });
  const res = await onRequest(context);
  assert.equal(res.status, 206);
  assert.equal(res.headers.get('content-range'), 'bytes 10-19/1024');
  assert.equal(res.headers.get('content-length'), '10');
  const bytes = new Uint8Array(await res.arrayBuffer());
  assert.deepEqual([...bytes], [...PAYLOAD.subarray(10, 20)]);
});

test('GET Range: bytes=1000- → 206 最后 24 字节', async () => {
  const { context } = ctx({ headers: { range: 'bytes=1000-' } });
  const res = await onRequest(context);
  assert.equal(res.status, 206);
  assert.equal(res.headers.get('content-range'), 'bytes 1000-1023/1024');
  assert.equal((await res.arrayBuffer()).byteLength, 24);
});

test('GET Range 越界 → 416 + content-range: bytes */total', async () => {
  const { context } = ctx({ headers: { range: 'bytes=1024-' } });
  const res = await onRequest(context);
  assert.equal(res.status, 416);
  assert.equal(res.headers.get('content-range'), 'bytes */1024');
});

test('HEAD：无 body，content-length 仍是整包长度', async () => {
  const { context } = ctx({ method: 'HEAD' });
  const res = await onRequest(context);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-length'), '1024');
  assert.equal(res.body, null);
});

test('If-None-Match 命中 → 304（不读 body）', async () => {
  const { context } = ctx({ headers: { 'if-none-match': ETAG } });
  const res = await onRequest(context);
  assert.equal(res.status, 304);
  assert.equal(res.headers.get('etag'), ETAG);
  assert.equal(res.body, null);
});

test('白名单外 / 多段路径 / 静态不存在 → 纯文本 404', async () => {
  for (const name of ['evil.zip', '..%2Fetc%2Fpasswd', 'a/b.dmg']) {
    const { context } = ctx({ params: { path: name } });
    const res = await onRequest(context);
    assert.equal(res.status, 404, name);
    assert.match(res.headers.get('content-type'), /text\/plain/);
    assert.equal(res.headers.get('cache-control'), 'no-store');
  }
  const { context } = ctx({ asset: new Response('nope', { status: 404 }) });
  assert.equal((await onRequest(context)).status, 404);
});

test('非 GET/HEAD → 405 + Allow', async () => {
  const { context } = ctx({ method: 'POST' });
  const res = await onRequest(context);
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET, HEAD');
});

test('R2 绑定存在时优先读 R2（原生 Range，不碰静态资产）', async () => {
  const withRange = ctx({ headers: { range: 'bytes=0-9' } });
  const bucket = withRange.r2();
  const res = await onRequest({ ...withRange.context, env: { DL: bucket } });
  assert.equal(res.status, 206);
  assert.equal(res.headers.get('content-range'), 'bytes 0-9/1024');
  assert.equal((await res.arrayBuffer()).byteLength, 10);
  assert.equal(withRange.seen.nextCalls, 0, 'R2 命中就不该回落静态');

  const full = ctx();
  const whole = await onRequest({ ...full.context, env: { DL: full.r2() } });
  assert.equal(whole.status, 200);
  assert.equal(whole.headers.get('content-length'), '1024');
  assert.equal(full.seen.nextCalls, 0);
});

test('R2 里没有对象 → 回落静态资产（迁移期两个来源并存）', async () => {
  const c = ctx();
  const res = await onRequest({
    ...c.context,
    env: { DL: { head: async () => null, get: async () => null } },
  });
  assert.equal(res.status, 200);
  assert.equal(c.seen.nextCalls, 1);
});
