// Pure decision logic for the GitHub API edge proxy (`/api/github?path=...`).
//
// Why this file exists: the Pages function itself can only be exercised on Cloudflare,
// so the rules that decide "fresh / stale / error" live here as plain functions and
// are unit-tested offline (`node --test`). The function file stays thin glue.
//
// Two failures this code must prevent (both seen in production):
//   1. The route is **query-param only** (`?path=`). Cloudflare Pages file names cannot
//      express a `[...path]` wildcard, so the path form `/api/github/<path>` is a 404.
//      The desktop app used the path form for months → the proxy was never actually used.
//   2. The function must **never** throw, and must **never return status 502 or 504**:
//      Cloudflare Pages replaces a Function's own 502/504 responses with its bare
//      "error code: 502/504" edge page (measured 2026-11-27 — every other status,
//      including 500/501/503/507, passes through untouched). Upstream failures
//      therefore answer 503 + a JSON body instead.

export const GITHUB_UPSTREAM = 'https://api.github.com/';
export const PROXY_CACHE_SECONDS = 1800; // 30 min — release metadata rarely changes faster
export const PROXY_STALE_SECONDS = 86400; // retain last successful copy for one day
export const NEGATIVE_CACHE_SECONDS = 90; // short negative cache for upstream rate-limit failures
export const UPSTREAM_TIMEOUT_MS = 6000;
/** Upstream statuses that mean "our quota is gone" — worth a short negative cache. */
export const RATE_LIMITED_STATUSES: readonly number[] = [403, 429];

/**
 * Allowed upstream path prefixes (public repos only).
 *
 * `aibox-app` is private since 2026-12-16; proxying paths under it only produces
 * anonymous 404s and leaks the private repo name in cache keys/logs. Keep this
 * list to repos the site actually reads anonymously:
 *   - `aibox-registry`: app catalog / live version contents
 *   - `aibox-releases`: public binary mirror releases (fallback update metadata)
 */
export const GITHUB_ALLOW_PREFIX: readonly string[] = [
  'repos/imAiBOX/aibox-registry/',
  'repos/imAiBOX/aibox-releases/',
];

/** Is this upstream path allowed to be proxied? */
export function isAllowedGithubPath(path: string): boolean {
  const clean = path.replace(/^\/+/, '');
  if (!clean || clean.includes('..')) return false;
  return GITHUB_ALLOW_PREFIX.some((p) => clean.startsWith(p));
}

/**
 * Extract the upstream path from a request URL.
 * Only the query-param form is supported (`?path=...`).
 */
export function resolveProxyPath(requestUrl: string): { ok: true; rel: string } | { ok: false; reason: string } {
  let url: URL;
  try {
    url = new URL(requestUrl);
  } catch {
    return { ok: false, reason: 'bad url' };
  }
  const rel = url.searchParams.get('path') ?? '';
  if (!rel) return { ok: false, reason: 'missing path parameter (use /api/github?path=...)' };
  if (!isAllowedGithubPath(rel) || !/^repos\/imAiBOX\/[A-Za-z0-9_.-]+\/(?:releases\/latest|releases\/tags\/[A-Za-z0-9_.-]+|contents\/[A-Za-z0-9_./-]+)$/.test(rel)) return { ok: false, reason: 'path not allowed' };
  return { ok: true, rel };
}

export type ProxyCacheState = 'fresh' | 'stale' | 'none' | 'negative';

/** Summary of upstream rate-limit headers (values only, never the token). */
export type RatelimitInfo = {
  limit?: string;
  remaining?: string;
  reset?: string;
  retryAfter?: string;
};

/** Extract rate-limit related headers from an upstream response (null when none present). */
export function summarizeRatelimit(headers: Headers): RatelimitInfo | null {
  const pick = (k: string): string | undefined => headers.get(k) ?? undefined;
  const info: RatelimitInfo = {
    limit: pick('x-ratelimit-limit'),
    remaining: pick('x-ratelimit-remaining'),
    reset: pick('x-ratelimit-reset'),
    retryAfter: pick('retry-after'),
  };
  return Object.values(info).some((v) => v !== undefined) ? info : null;
}

/** Compact `limit=60; remaining=0; reset=…` form for a response header. Never includes a token. */
export function ratelimitHeaderValue(info: RatelimitInfo | null | undefined): string | null {
  if (!info) return null;
  const parts = Object.entries(info)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${v}`);
  return parts.length ? parts.join('; ') : null;
}

/** Is this upstream status a rate-limit answer (403/429)? */
export function isRateLimited(status: number): boolean {
  return RATE_LIMITED_STATUSES.includes(status);
}

export type ProxyDecision = {
  status: number;
  body: string;
  cacheState: ProxyCacheState;
  /** True when this 503 is a rate-limit answer that should be negative-cached briefly. */
  negative?: boolean;
  /** Upstream rate-limit summary to surface on 503 responses. */
  ratelimit?: RatelimitInfo | null;
};

export type ProxyInput = {
  /** Upstream answered with 2xx. */
  upstreamOk: boolean;
  /** Upstream HTTP status (for the error body). */
  upstreamStatus: number;
  /** Upstream body (only meaningful when upstreamOk). */
  upstreamBody?: string;
  /** Network error / timeout message (only when the request never completed). */
  networkError?: string;
  /** Cached copy of a previous successful response, if any. */
  cached?: { status: number; body: string } | null;
  /** Rate-limit headers seen on the failed upstream response. */
  ratelimit?: RatelimitInfo | null;
};

/**
 * Decide what to answer.
 * - upstream ok → 200 + upstream body (fresh)
 * - upstream failed but we have a cached copy → serve the stale copy (same status as cached)
 * - upstream failed and no cached copy → 503 + a JSON body that says why
 *   (503, not 502: Cloudflare Pages overwrites a Function's 502/504 with its own
 *    bare edge-error page — see file header)
 */
export function decideProxyResponse(input: ProxyInput): ProxyDecision {
  if (input.upstreamOk) {
    return { status: 200, body: input.upstreamBody ?? '', cacheState: 'fresh' };
  }
  if (input.cached) {
    return { status: input.cached.status, body: input.cached.body, cacheState: 'stale' };
  }
  const ratelimit = input.ratelimit ?? null;
  const detail: Record<string, unknown> =
    input.networkError !== undefined
      ? { ok: false, error: input.networkError.slice(0, 120) }
      : { ok: false, upstream: input.upstreamStatus };
  // Surface the upstream rate-limit headers so a 503 is diagnosable from the body alone.
  if (ratelimit) detail.ratelimit = ratelimit;
  // 503 (Service Unavailable): semantically correct for an upstream outage and
  // NOT one of the two statuses Cloudflare Pages hijacks (502/504) — see file header.
  const negative = input.networkError === undefined && isRateLimited(input.upstreamStatus);
  return { status: 503, body: JSON.stringify(detail), cacheState: 'none', negative, ratelimit };
}

/** Response headers for a decision (cache state is visible to the caller). */
export function proxyResponseHeaders(cacheState: ProxyCacheState): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Aibox-Cache': cacheState,
  };
  if (cacheState === 'fresh') {
    // 浏览器侧永远回源校验（版本数据不能 30 分钟内看着是旧的）；边缘仍可缓存。
    headers['Cache-Control'] = `public, max-age=0, s-maxage=${PROXY_CACHE_SECONDS}, must-revalidate`;
  } else if (cacheState === 'stale') {
    // A stale copy must not be cached again for long; keep it available but revalidate.
    headers['Cache-Control'] = `public, max-age=0, s-maxage=60, must-revalidate`;
  } else if (cacheState === 'negative') {
    // Negative cache hit: short so a recovered upstream is picked up quickly.
    headers['Cache-Control'] = `public, max-age=0, s-maxage=${NEGATIVE_CACHE_SECONDS}, must-revalidate`;
  }
  return headers;
}
