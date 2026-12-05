// GET /api/github?path=<repo path> — controlled GitHub API proxy with edge caching.
//
// Root cause this fixes: the anonymous GitHub API is 60 req/h/IP; responses here are
// edge-cached (s-maxage) so the whole site/app shares one warm entry instead of every
// visitor burning their own quota. Stale-on-error: if GitHub is down or rate-limited, a
// cached copy (if any) is served instead of failing.
//
// Route: **query-param only** (`?path=`). Cloudflare Pages file names cannot express a
// `[...path]` wildcard, so `/api/github/<path>` is a 404 — the desktop app used that form
// for a while and therefore never actually reached this proxy.
//
// Robustness: this function must never throw, and must never answer with status
// 502/504 — Cloudflare Pages overwrites a Function's own 502/504 responses with its
// bare "error code: 502" edge page (measured 2026-11-27). Every failure path
// returns a JSON body with status 503 instead.
//
// Upstream quota (measured 2026-12-05): anonymous GitHub API is 60 req/h per egress
// IP; Cloudflare's egress IPs are shared and hot, so cold edge colos (cache miss)
// were answered 403 → 503 forever, because only *successful* responses were cached
// and every miss re-burned the quota (self-reinforcing). Two fixes:
//   1. Authenticated upstream via the Pages secret `GITHUB_TOKEN` (5000 req/h per
//      token, shared across colos); absent the secret (local dev) we fall back to
//      anonymous — never a hard failure.
//   2. Short negative cache: a 403/429 answer with no copy is cached for
//      NEGATIVE_CACHE_SECONDS so a cold colo stops hammering upstream.
// The decision rules live in `_lib/github-proxy.ts` so they can be unit-tested offline.

import {
  GITHUB_UPSTREAM,
  NEGATIVE_CACHE_SECONDS,
  PROXY_CACHE_SECONDS,
  PROXY_STALE_SECONDS,
  UPSTREAM_TIMEOUT_MS,
  decideProxyResponse,
  proxyResponseHeaders,
  ratelimitHeaderValue,
  resolveProxyPath,
  summarizeRatelimit,
  type ProxyCacheState,
  type ProxyDecision,
} from '../_lib/github-proxy.ts';

type CachedCopy = { status: number; body: string; fresh: boolean; negative: boolean; ratelimit: string | null } | null;

/** Read the edge cache. Never throws (a cache hiccup must not kill the request).
 *  A cache-API *error* is logged distinctly from a plain miss so a broken cache
 *  is visible in Pages real-time logs instead of silently looking like a miss. */
async function readCache(request: Request): Promise<CachedCopy> {
  try {
    const hit = await caches.default.match(request);
    if (!hit) return null;
    const rawUntil = hit.headers.get('X-Aibox-Fresh-Until');
    const until = Number(rawUntil);
    const now = Date.now();
    if (rawUntil === null || !Number.isFinite(until)) return null;
    const negative = hit.headers.get('X-Aibox-Negative') === '1';
    // Positive copies stay servable stale for PROXY_STALE_SECONDS after write;
    // negative copies expire exactly at their short TTL (no stale window).
    if (negative) {
      if (now >= until) return null;
    } else {
      if (!hit.ok || now >= until + (PROXY_STALE_SECONDS - PROXY_CACHE_SECONDS) * 1000) return null;
    }
    return {
      status: hit.status,
      body: await hit.text(),
      fresh: now < until,
      negative,
      ratelimit: hit.headers.get('X-Aibox-Ratelimit'),
    };
  } catch (e) {
    console.error('[px] cache read error', String(e).slice(0, 200));
    return null;
  }
}

/** Write to the edge cache. Never throws. Stores either a successful copy (30 min
 *  fresh + 24 h stale) or — for an upstream 403/429 with no copy — a short
 *  negative entry (NEGATIVE_CACHE_SECONDS) so misses stop burning upstream quota. */
async function writeCache(request: Request, decision: ProxyDecision): Promise<void> {
  const negative = decision.negative === true;
  if (!(decision.cacheState === 'fresh' || (negative && decision.cacheState === 'none'))) return;
  const ttlSeconds = negative ? NEGATIVE_CACHE_SECONDS : PROXY_CACHE_SECONDS;
  try {
    const headers: Record<string, string> = {
      ...proxyResponseHeaders(negative ? 'negative' : 'fresh'),
      'X-Aibox-Fresh-Until': String(Date.now() + ttlSeconds * 1000),
      // Stored copy keeps the long CDN window (fresh) / short window (negative).
      'Cache-Control': negative
        ? `public, max-age=${NEGATIVE_CACHE_SECONDS}, s-maxage=${NEGATIVE_CACHE_SECONDS}`
        : `public, max-age=${PROXY_STALE_SECONDS}, s-maxage=${PROXY_STALE_SECONDS}`,
    };
    if (negative) headers['X-Aibox-Negative'] = '1';
    const rl = ratelimitHeaderValue(decision.ratelimit);
    if (rl) headers['X-Aibox-Ratelimit'] = rl;
    const res = new Response(decision.body, { status: decision.status, headers });
    await caches.default.put(request, res);
  } catch (e) {
    console.error('[px] cache write error', String(e).slice(0, 200));
    /* the response is still fine */
  }
}

export const onRequest: PagesFunction = async ({ request, env }) => {
  console.log('[px] enter', request.method, request.url.slice(0, 160));
  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET' } });
  }

  try {
    // Pages secret `GITHUB_TOKEN` (project env var, type secret_text). Absent →
    // anonymous upstream (local dev / pre-secret deploys) — never a hard failure.
    const rawToken = (env as Record<string, unknown> | undefined)?.GITHUB_TOKEN;
    const token = typeof rawToken === 'string' && rawToken.trim() ? rawToken.trim() : '';

    const resolved = resolveProxyPath(request.url);
    console.log('[px] resolved', resolved.ok ? resolved.rel : resolved.reason);
    if (!resolved.ok) {
      return new Response(JSON.stringify({ ok: false, error: resolved.reason }), {
        status: 403,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    // Canonical key: equivalent query encodings/order map to one cache entry.
    const cacheKey = new Request(`https://aibox.im/api/github?path=${encodeURIComponent(resolved.rel)}`, { method: 'GET' });
    const cached = await readCache(cacheKey);
    console.log('[px] readCache', cached ? `status=${cached.status} fresh=${cached.fresh} negative=${cached.negative}` : 'miss');

    let decision: ProxyDecision;
    if (cached?.fresh) {
      const state: ProxyCacheState = cached.negative ? 'negative' : 'fresh';
      const headers = proxyResponseHeaders(state);
      if (cached.ratelimit) headers['X-Aibox-Ratelimit'] = cached.ratelimit;
      return new Response(cached.body, { status: cached.status, headers });
    }
    try {
      const upstreamHeaders: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'aibox-site-build',
        'X-GitHub-Api-Version': '2022-11-28',
      };
      if (token) upstreamHeaders.Authorization = `Bearer ${token}`;
      console.log('[px] fetch start', resolved.rel, token ? 'auth=token' : 'auth=anonymous');
      const upstream = await fetch(GITHUB_UPSTREAM + resolved.rel, {
        headers: upstreamHeaders,
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });
      const upstreamOk = upstream.ok;
      const upstreamStatus = upstream.status;
      const ratelimit = summarizeRatelimit(upstream.headers);
      const upstreamBody = upstreamOk ? await upstream.text() : undefined;
      console.log('[px] fetch done', upstreamStatus, upstreamOk ? `bytes=${upstreamBody?.length}` : 'body-unread',
        ratelimit ? `ratelimit=${JSON.stringify(ratelimit)}` : '');
      decision = decideProxyResponse({ upstreamOk, upstreamStatus, upstreamBody, cached, ratelimit });
      console.log('[px] decision', decision.status, decision.cacheState, decision.negative ? 'negative' : '');
    } catch (e) {
      // Network error / timeout → stale copy if we have one, otherwise JSON 503.
      decision = decideProxyResponse({
        upstreamOk: false,
        upstreamStatus: 0,
        networkError: String(e),
        cached,
      });
    }

    await writeCache(cacheKey, decision);

    const headers = proxyResponseHeaders(decision.cacheState);
    const rl = ratelimitHeaderValue(decision.ratelimit);
    if (rl) headers['X-Aibox-Ratelimit'] = rl;
    console.log('[px] respond', decision.status, decision.cacheState, `bodyBytes=${decision.body.length}`);
    return new Response(decision.body, { status: decision.status, headers });
  } catch (e) {
    console.error('[px] FATAL', String(e).slice(0, 300));
    // Last resort: never let the function throw (an unhandled exception surfaces as
    // Cloudflare's bare error page), and never return 502/504 ourselves — Cloudflare
    // Pages replaces a Function's own 502/504 with its bare "error code: 502" page.
    return new Response(JSON.stringify({ ok: false, error: String(e).slice(0, 120) }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
};

export { PROXY_CACHE_SECONDS, PROXY_STALE_SECONDS };
