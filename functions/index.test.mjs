// 根路径分流（CF Pages Function）离线单测。
//
// 为什么需要：`/` 是唯一「非静态」入口 —— 它决定首访者落到哪个语种，
// 也是第一次给用户种 `aibox.lang` cookie 的地方。踩过的坑：`Response.redirect()`
// 的 header guard 是 `immutable`，改它的 header 会抛 TypeError（Node 与 Workers 一致），
// 所以 302 必须自己构造 Response（这条断言就是防回归）。
import test from 'node:test';
import assert from 'node:assert/strict';

import { onRequest } from './index.ts';

/** 最小 PagesFunction 上下文：request + next()（静态资源） */
const ctx = (url, headers = {}) => ({
  request: new Request(url, { headers }),
  next: () => new Response('static asset', { status: 200 }),
});

test('root redirects by Accept-Language (302 + known route)', async () => {
  const cases = [
    ['zh-CN,zh;q=0.9', '/zh/'],
    ['zh-TW,zh;q=0.8', '/zh-tw/'],
    ['ja,en;q=0.5', '/ja/'],
    ['de-DE,de;q=0.9', '/de/'],
    [undefined, '/en/'], // 无请求头 → 默认英文
  ];
  for (const [acceptLanguage, location] of cases) {
    const res = await onRequest(ctx('https://aibox.im/', acceptLanguage ? { 'accept-language': acceptLanguage } : {}));
    assert.equal(res.status, 302, `Accept-Language: ${acceptLanguage}`);
    assert.equal(res.headers.get('location'), location, `Accept-Language: ${acceptLanguage}`);
    assert.match(res.headers.get('set-cookie') ?? '', /^aibox\.lang=[a-z-]+; Path=\/; Max-Age=\d+; SameSite=Lax; Secure$/);
  }
});

test('cookie records the chosen route, never a raw header value', async () => {
  const res = await onRequest(ctx('https://aibox.im/', { 'accept-language': 'zh-Hant' }));
  assert.equal(res.headers.get('location'), '/zh-tw/');
  assert.match(res.headers.get('set-cookie') ?? '', /^aibox\.lang=zh-tw;/);
  assert.doesNotMatch(res.headers.get('set-cookie') ?? '', /Domain=/); // 不设 Domain（只对 aibox.im 生效）
});

test('non-root paths are passed through untouched', async () => {
  for (const path of ['/en/apps/', '/zh/download/', '/openapi.json', '/api/stats']) {
    const res = await onRequest(ctx(`https://aibox.im${path}`, { 'accept-language': 'ja' }));
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('location'), null, `${path} 不应被重写`);
    assert.equal(res.headers.get('set-cookie'), null, `${path} 不应种 cookie`);
  }
});

test('www host 301s to apex (unchanged)', async () => {
  const res = await onRequest(ctx('https://www.aibox.im/apps/', { 'accept-language': 'ja' }));
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), 'https://aibox.im/apps/');
});
