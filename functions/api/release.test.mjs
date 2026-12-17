// 离线单测：GET /api/release（自有更新清单）。
// 跑：node --test functions/api/release.test.mjs
//
// 为什么钉死：这是客户端「有没有新版」的唯一权威。它一旦回错形状，
// 全量客户端会**静默**退回 GitHub（转私仓后 = 收不到更新），线上没有任何报错。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { onRequest } from './release.ts';

const snapshot = JSON.parse(readFileSync(new URL('../../src/data/verified-release.json', import.meta.url), 'utf8'));
const call = (method = 'GET', headers = {}) => onRequest({ request: new Request('https://aibox.im/api/release', { method, headers }) });

test('200：契约字段齐全，资产 url 指向自有域名', async () => {
  const res = await call();
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.match(res.headers.get('cache-control'), /max-age=300/);
  assert.match(res.headers.get('etag'), /^"[0-9a-f]{32}"$/);
  const body = await res.json();
  assert.equal(body.tag, snapshot.tag);
  assert.equal(body.version, snapshot.tag.replace(/^v/, ''));
  assert.equal(body.publishedAt, snapshot.publishedAt);
  assert.equal(typeof body.notes, 'string');
  assert.equal(body.assets.length, snapshot.assets.length);
  for (const a of body.assets) {
    assert.match(a.url, /^https:\/\/aibox\.im\/dl\/AiBOX-v\d+\.\d+\.\d+-[a-z0-9-]+\.(dmg|exe)$/);
    assert.match(a.sha256, /^[0-9a-f]{64}$/);
    assert.ok(Number.isSafeInteger(a.size) && a.size > 0);
    assert.equal(a.githubUrl, undefined, 'githubUrl 只给 CI 拉包用，不外发');
    assert.ok(Array.isArray(a.mirrors) && a.mirrors.length > 0, '附加镜像随清单下发');
    for (const m of a.mirrors) assert.match(m, /^https:\/\//);
  }
});

test('ETag 稳定：两次请求同一个值', async () => {
  const a = (await call()).headers.get('etag');
  const b = (await call()).headers.get('etag');
  assert.equal(a, b);
});

test('If-None-Match 命中 → 304（无 body）', async () => {
  const etag = (await call()).headers.get('etag');
  const res = await call('GET', { 'if-none-match': etag });
  assert.equal(res.status, 304);
  assert.equal(res.body, null);
  // 列表形态也要认（代理会合并）
  const etag2 = (await call()).headers.get('etag');
  assert.equal((await call('GET', { 'if-none-match': `"other", ${etag2}` })).status, 304);
  assert.equal((await call('GET', { 'if-none-match': '"stale"' })).status, 200);
});

test('HEAD：无 body 但有 content-length', async () => {
  const res = await call('HEAD');
  assert.equal(res.status, 200);
  assert.equal(res.body, null);
  assert.ok(Number(res.headers.get('content-length')) > 100);
});

test('非 GET/HEAD → 405；OPTIONS → 204', async () => {
  assert.equal((await call('POST')).status, 405);
  const opt = await call('OPTIONS');
  assert.equal(opt.status, 204);
  assert.equal(opt.headers.get('access-control-allow-origin'), '*');
});
