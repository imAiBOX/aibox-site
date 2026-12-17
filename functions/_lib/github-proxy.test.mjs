// Offline tests for the GitHub edge proxy helpers (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEGATIVE_CACHE_SECONDS,
  decideProxyResponse,
  isAllowedGithubPath,
  isRateLimited,
  proxyResponseHeaders,
  ratelimitHeaderValue,
  resolveProxyPath,
  summarizeRatelimit,
} from './github-proxy.ts';

test('only public own repos are proxied', () => {
  assert.ok(isAllowedGithubPath('repos/imAiBOX/aibox-releases/releases/latest'));
  assert.ok(isAllowedGithubPath('/repos/imAiBOX/aibox-registry/contents/index.json'));
  // aibox-app is private; proxy must not expose or cache paths under it.
  assert.equal(isAllowedGithubPath('repos/imAiBOX/aibox-app/releases/latest'), false);
  assert.equal(isAllowedGithubPath('repos/evil/repo'), false);
  assert.equal(isAllowedGithubPath('../secrets'), false);
  assert.equal(isAllowedGithubPath(''), false);
});

test('the route is query-param only', () => {
  const ok = resolveProxyPath('https://aibox.im/api/github?path=repos/imAiBOX/aibox-releases/releases/latest');
  assert.deepEqual(ok, { ok: true, rel: 'repos/imAiBOX/aibox-releases/releases/latest' });

  // The path form is a 404 on Pages (no wildcard file names) → must be rejected loudly.
  const pathForm = resolveProxyPath('https://aibox.im/api/github/repos/imAiBOX/aibox-releases/releases/latest');
  assert.equal(pathForm.ok, false);
  assert.match(pathForm.ok ? '' : pathForm.reason, /missing path parameter/);

  const evil = resolveProxyPath('https://aibox.im/api/github?path=repos/other/repo');
  assert.equal(evil.ok, false);
  assert.match(evil.ok ? '' : evil.reason, /not allowed/);
});

test('a healthy upstream answers fresh', () => {
  const d = decideProxyResponse({ upstreamOk: true, upstreamStatus: 200, upstreamBody: '{"a":1}' });
  assert.equal(d.status, 200);
  assert.equal(d.body, '{"a":1}');
  assert.equal(d.cacheState, 'fresh');
});

test('an upstream failure falls back to the cached copy', () => {
  const d = decideProxyResponse({
    upstreamOk: false,
    upstreamStatus: 403,
    cached: { status: 200, body: '{"cached":true}' },
  });
  assert.equal(d.status, 200);
  assert.equal(d.body, '{"cached":true}');
  assert.equal(d.cacheState, 'stale');
});

test('an upstream failure without a cache answers 503 JSON (502/504 are hijacked by CF Pages)', () => {
  const d = decideProxyResponse({ upstreamOk: false, upstreamStatus: 502 });
  assert.equal(d.status, 503); // NOT 502: Cloudflare overwrites a Function's 502/504
  assert.equal(d.cacheState, 'none');
  assert.deepEqual(JSON.parse(d.body), { ok: false, upstream: 502 });

  const netErr = decideProxyResponse({ upstreamOk: false, upstreamStatus: 0, networkError: 'timeout' });
  assert.equal(netErr.status, 503);
  assert.deepEqual(JSON.parse(netErr.body), { ok: false, error: 'timeout' });
});

test('fresh responses are edge-cacheable but never browser-cached (2026-12-08)', () => {
  // Browsers must revalidate every time: users were seeing stale versions for up to
  // 30 minutes because max-age was the full fresh window. Edge (s-maxage) keeps caching.
  const fresh = proxyResponseHeaders('fresh')['Cache-Control'];
  assert.match(fresh, /s-maxage=1800/);
  assert.match(fresh, /max-age=0/);
  assert.match(fresh, /must-revalidate/);
  const stale = proxyResponseHeaders('stale')['Cache-Control'];
  assert.match(stale, /max-age=0/);
  assert.match(stale, /s-maxage=60/);
  assert.equal(proxyResponseHeaders('none')['Cache-Control'], undefined);
  // Negative cache hits: browser must revalidate, edge keeps the short window.
  const neg = proxyResponseHeaders('negative')['Cache-Control'];
  assert.match(neg, /max-age=0/);
  assert.match(neg, new RegExp(`s-maxage=${NEGATIVE_CACHE_SECONDS}`));
  assert.equal(proxyResponseHeaders('negative')['X-Aibox-Cache'], 'negative');
});

test('rate-limit headers are summarized (values only, never a token)', () => {
  const h = new Headers({
    'x-ratelimit-limit': '60',
    'x-ratelimit-remaining': '0',
    'x-ratelimit-reset': '1791072000',
  });
  const info = summarizeRatelimit(h);
  assert.equal(info?.limit, '60');
  assert.equal(info?.remaining, '0');
  assert.equal(info?.reset, '1791072000');
  assert.equal(info?.retryAfter, undefined);
  assert.equal(summarizeRatelimit(new Headers()), null);
  assert.equal(ratelimitHeaderValue(info), 'limit=60; remaining=0; reset=1791072000');
  assert.equal(ratelimitHeaderValue(null), null);
  assert.equal(isRateLimited(403), true);
  assert.equal(isRateLimited(429), true);
  assert.equal(isRateLimited(500), false);
});

test('upstream 403/429 without a copy → 503 + negative flag + ratelimit in body', () => {
  const d = decideProxyResponse({
    upstreamOk: false,
    upstreamStatus: 403,
    ratelimit: { limit: '60', remaining: '0', reset: '1791072000' },
  });
  assert.equal(d.status, 503);
  assert.equal(d.negative, true);
  const body = JSON.parse(d.body);
  assert.equal(body.upstream, 403);
  assert.deepEqual(body.ratelimit, { limit: '60', remaining: '0', reset: '1791072000' });

  // Only rate-limit statuses are negative-cached: a 500/network error may recover instantly.
  assert.notEqual(decideProxyResponse({ upstreamOk: false, upstreamStatus: 500 }).negative, true);
  assert.notEqual(decideProxyResponse({ upstreamOk: false, upstreamStatus: 0, networkError: 'x' }).negative, true);

  // A stale copy wins — no negative flag on a served copy.
  const stale = decideProxyResponse({ upstreamOk: false, upstreamStatus: 403, cached: { status: 200, body: '{}' } });
  assert.equal(stale.cacheState, 'stale');
  assert.notEqual(stale.negative, true);
});
