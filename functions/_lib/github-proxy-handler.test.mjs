import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../api/github.ts';
import { NEGATIVE_CACHE_SECONDS } from '../_lib/github-proxy.ts';

const rel = 'repos/imAiBOX/aibox-releases/releases/latest';
const req = (url) => onRequest({ request: new Request(url) });
const url = `https://aibox.im/api/github?path=${rel}`;

test('canonical key serves fresh, refreshes expired, and bounds stale fallback', async (t) => {
  let now = 1_800_000_000_000;
  let calls = 0;
  let fail = false;
  const cache = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'caches');
  Object.defineProperty(globalThis, 'caches', { configurable: true, value: { default: {
    match: async (key) => cache.get(key.url)?.clone(),
    put: async (key, result) => cache.set(key.url, result.clone()),
  } } });
  t.after(() => original ? Object.defineProperty(globalThis, 'caches', original) : delete globalThis.caches);
  t.mock.method(Date, 'now', () => now);
  t.mock.method(globalThis, 'fetch', async () => {
    calls++;
    return fail ? new Response('', { status: 503 }) : Response.json({ tag_name: `v0.0.${calls}` });
  });
  assert.equal((await (await req(url)).json()).tag_name, 'v0.0.1');
  assert.equal((await (await req(`https://aibox.im/api/github?unused=1&path=${encodeURIComponent(rel)}`)).json()).tag_name, 'v0.0.1');
  assert.equal(calls, 1);
  now += 1800 * 1000;
  assert.equal((await (await req(url)).json()).tag_name, 'v0.0.2');
  const refreshed = now;
  now += 1800 * 1000;
  fail = true;
  const stale = await req(url);
  assert.equal(stale.headers.get('x-aibox-cache'), 'stale');
  assert.equal((await stale.json()).tag_name, 'v0.0.2');
  assert.equal(calls, 3);
  now = refreshed + 86400 * 1000;
  const expired = await req(url);
  assert.equal(expired.status, 503); // 502 would be hijacked by CF Pages
  assert.deepEqual(await expired.json(), { ok: false, upstream: 503 });
});

/** Install an in-memory `caches.default` for one test. */
function installCache(t) {
  const cache = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'caches');
  Object.defineProperty(globalThis, 'caches', { configurable: true, value: { default: {
    match: async (key) => cache.get(key.url)?.clone(),
    put: async (key, result) => cache.set(key.url, result.clone()),
  } } });
  t.after(() => original ? Object.defineProperty(globalThis, 'caches', original) : delete globalThis.caches);
  return cache;
}

test('GITHUB_TOKEN env injects Authorization; absent env falls back to anonymous', async (t) => {
  const cache = installCache(t);
  const seen = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    seen.push(init.headers);
    return Response.json({ tag_name: 'v1' });
  });
  const withEnv = await onRequest({ request: new Request(url), env: { GITHUB_TOKEN: 'unit-test-token' } });
  assert.equal(withEnv.status, 200);
  assert.equal(seen[0].Authorization, 'Bearer unit-test-token');

  // No secret (local dev / pre-secret) → anonymous, still healthy.
  cache.clear(); // fresh copy from call 1 would otherwise be served from cache
  const withoutEnv = await onRequest({ request: new Request(url) });
  assert.equal(withoutEnv.status, 200);
  assert.equal(seen[1].Authorization, undefined);
  assert.equal(seen.length, 2); // cache miss both times → two upstream calls
});

test('upstream 403 is negative-cached: no repeat upstream calls, ratelimit surfaced', async (t) => {
  const cache = installCache(t);
  let now = 1_800_000_000_000;
  t.mock.method(Date, 'now', () => now);
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    calls++;
    return new Response(JSON.stringify({ message: 'API rate limit exceeded' }), {
      status: 403,
      headers: { 'x-ratelimit-limit': '60', 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1791072000' },
    });
  });

  const r1 = await req(url);
  assert.equal(r1.status, 503);
  assert.equal(r1.headers.get('x-aibox-cache'), 'none');
  assert.equal(r1.headers.get('x-aibox-ratelimit'), 'limit=60; remaining=0; reset=1791072000');
  const b1 = await r1.json();
  assert.equal(b1.upstream, 403);
  assert.equal(b1.ratelimit.remaining, '0');
  assert.equal(calls, 1);

  // Within the negative TTL → served from cache, upstream untouched.
  now += 30 * 1000;
  const r2 = await req(url);
  assert.equal(r2.status, 503);
  assert.equal(r2.headers.get('x-aibox-cache'), 'negative');
  assert.equal(r2.headers.get('x-aibox-ratelimit'), 'limit=60; remaining=0; reset=1791072000');
  assert.equal(calls, 1);

  // TTL expired → upstream is retried (recovery is picked up quickly).
  now += NEGATIVE_CACHE_SECONDS * 1000;
  const r3 = await req(url);
  assert.equal(r3.headers.get('x-aibox-cache'), 'none');
  assert.equal(calls, 2);
  assert.ok(cache.size >= 1);
});
