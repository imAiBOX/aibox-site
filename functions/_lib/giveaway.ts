// 免费抢码：公开页状态 + 抢占（D1 原子写）＋ Turnstile 服务端校验 + Cookie/限速。
//
// 安全与公平（与后台动作/表结构配套）：
// - 码只在抢到后返回给赢家（`POST /api/free/claim` 的 `code` 字段）；`GET /api/free/state`
//   永远不含任何未领取的码，也不含摘要/内部 Cookie；
// - Turnstile token 必须在 claim 服务端向 Cloudflare `siteverify` 验证（不能只靠页面）；
// - 同一浏览器 Cookie 每场活动只能抢 1 张；同一 IP 哈希每场活动最多 3 张；另有小时桶限速；
// - 抢占用单条 `UPDATE ... WHERE code = (SELECT ... LIMIT 1) RETURNING code`：并发下只有
//   一个请求能把某个码从 claimed_at=0 改成非 0（D1 串行写 + 条件更新）；
// - 只存哈希（cookie ID 的 hash、IP hash），不存原始 IP/Cookie；码仍是普通 8 位激活码，
//   由现有 `/api/license/activate` 绑定设备（一码一机）。
import { JSON_HEADERS, type LicenseDb } from './license-api.ts';
import { RATE_SQL, clientIp, hashKey, hourBucket, isRateLimited } from './license.ts';
import type { FetchLike } from './aipay.ts';

export type GiveawayEnv = {
  TELEMETRY_DB?: LicenseDb;
  LICENSE_SIGNING_KEY?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET?: string;
  /** 仅测试注入；生产用全局 fetch */
  TURNSTILE_FETCH?: FetchLike;
};

export const FREE_COOKIE = 'aibox_free';
export const FREE_COOKIE_MAX_AGE = 90 * 24 * 3600;
export const MAX_IP_CLAIMS_PER_CAMPAIGN = 3;
export const FREE_IP_PER_HOUR = 12;
export const FREE_COOKIE_PER_HOUR = 8;
export const CLAIM_BODY_MAX = 2048;

export type GiveawayPublicStatus = 'scheduled' | 'active' | 'paused' | 'ended' | 'sold-out';

export interface PublicLatest {
  state: 'claimed' | 'activated';
  at: number;
  activatedAt: number;
}

export interface PublicCampaign {
  id: string;
  title: string;
  status: GiveawayPublicStatus;
  startAt: number;
  dailyCount: number;
  days: number;
  showCounts: boolean;
  counts: { remaining: number; claimed: number; activated: number } | null;
  availableNow: boolean;
  nextReleaseAt: number | null;
  latest: PublicLatest | null;
}

export type ClaimFailReason =
  | 'bad-request'
  | 'unavailable'
  | 'session-required'
  | 'turnstile-failed'
  | 'rate-limited'
  | 'no-campaign'
  | 'not-started'
  | 'paused'
  | 'ended'
  | 'already-claimed'
  | 'ip-limit'
  | 'daily-empty'
  | 'sold-out';

export type ClaimResult =
  | { ok: true; code: string; campaign: PublicCampaign | null }
  | { ok: false; reason: ClaimFailReason; retryAfter?: number };

function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extra },
  });
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : v == null ? '' : String(v);
}

function num(v: unknown): number {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

// ---------------------------------------------------------------------------
// 签名 Cookie（只含随机 ID；HMAC 钥匙由站点 LICENSE_SIGNING_KEY 派生）
// ---------------------------------------------------------------------------

function toHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function cookieKey(env: GiveawayEnv): Promise<CryptoKey | null> {
  const secret = String(env.LICENSE_SIGNING_KEY ?? '').trim();
  if (!secret) return null;
  try {
    return await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(`aibox-free-cookie|${secret}`),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
  } catch {
    return null;
  }
}

async function signFreeId(env: GiveawayEnv, id: string): Promise<string | null> {
  const key = await cookieKey(env);
  if (!key) return null;
  try {
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(id));
    return toHex(new Uint8Array(sig)).slice(0, 32);
  } catch {
    return null;
  }
}

function readCookieValue(request: Request, name: string): string {
  const raw = request.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return '';
}

/** 校验请求里的抢码 Cookie；无效/缺失返回空串。 */
export async function verifyFreeCookie(env: GiveawayEnv, request: Request): Promise<string> {
  const raw = readCookieValue(request, FREE_COOKIE);
  const [id, sig] = raw.split('.');
  if (!id || !sig || !/^[0-9a-f]{32}$/.test(id) || !/^[0-9a-f]{32}$/.test(sig)) return '';
  const want = await signFreeId(env, id);
  return want && want === sig ? id : '';
}

/** 生成新的签名 Cookie（随机 ID）；缺少签名密钥返回 null。 */
export async function issueFreeCookie(
  env: GiveawayEnv,
  secure = true,
): Promise<{ id: string; header: string } | null> {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const id = toHex(bytes);
  const sig = await signFreeId(env, id);
  if (!sig) return null;
  const header = `${FREE_COOKIE}=${id}.${sig}; Path=/; Max-Age=${FREE_COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;
  return { id, header };
}

export async function ensureFreeCookie(
  env: GiveawayEnv,
  request: Request,
  secure = true,
): Promise<{ id: string; setCookie: string | null } | null> {
  const existing = await verifyFreeCookie(env, request);
  if (existing) return { id: existing, setCookie: null };
  const issued = await issueFreeCookie(env, secure);
  return issued ? { id: issued.id, setCookie: issued.header } : null;
}

// ---------------------------------------------------------------------------
// Turnstile 服务端校验
// ---------------------------------------------------------------------------

export const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(env: GiveawayEnv, token: string, ip: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET || !token) return false;
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  if (ip && ip !== 'unknown') form.set('remoteip', ip);
  const fetchImpl = env.TURNSTILE_FETCH ?? fetch;
  try {
    const res = await fetchImpl(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
    return data?.success === true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// 读公开状态（绝不返回任何码）
// ---------------------------------------------------------------------------

const LATEST_CAMPAIGN_SQL =
  "SELECT id, title, daily_count, days, total_count, start_at, show_counts, status, created_at " +
  "FROM giveaway_campaigns WHERE status <> 'draft' ORDER BY created_at DESC, id DESC LIMIT 1";

const STATS_SQL =
  'SELECT COUNT(*) AS total, ' +
  "COALESCE(SUM(CASE WHEN g.claimed_at > 0 THEN 1 ELSE 0 END), 0) AS claimed, " +
  "COALESCE(SUM(CASE WHEN c.status = 'active' THEN 1 ELSE 0 END), 0) AS activated, " +
  "COALESCE(SUM(CASE WHEN g.claimed_at = 0 AND c.status = 'unused' THEN 1 ELSE 0 END), 0) AS remaining, " +
  "COALESCE(SUM(CASE WHEN g.claimed_at = 0 AND c.status = 'unused' AND g.release_at <= ? THEN 1 ELSE 0 END), 0) AS available_now, " +
  "MIN(CASE WHEN g.claimed_at = 0 AND c.status = 'unused' AND g.release_at > ? THEN g.release_at END) AS next_release " +
  'FROM giveaway_codes g LEFT JOIN license_codes c ON c.code = g.code WHERE g.campaign_id = ?';

const LATEST_CLAIM_SQL =
  'SELECT g.claimed_at AS claimed_at, c.status AS license_status, c.activated_at AS activated_at ' +
  'FROM giveaway_codes g LEFT JOIN license_codes c ON c.code = g.code ' +
  'WHERE g.campaign_id = ? AND g.claimed_at > 0 ORDER BY g.claimed_at DESC, g.seq DESC LIMIT 1';

interface CampaignRow {
  id: string;
  title: string;
  dailyCount: number;
  days: number;
  totalCount: number;
  startAt: number;
  showCounts: boolean;
  status: string;
}

async function readLatestCampaign(db: LicenseDb): Promise<CampaignRow | null> {
  const row = await db.prepare(LATEST_CAMPAIGN_SQL).first<Record<string, unknown>>();
  if (!row) return null;
  return {
    id: str(row.id),
    title: str(row.title),
    dailyCount: num(row.daily_count),
    days: num(row.days),
    totalCount: num(row.total_count),
    startAt: num(row.start_at),
    showCounts: num(row.show_counts) !== 0,
    status: str(row.status),
  };
}

interface CampaignStats {
  total: number;
  claimed: number;
  activated: number;
  remaining: number;
  availableNow: number;
  nextReleaseAt: number;
}

async function readStats(db: LicenseDb, campaignId: string, nowMs: number): Promise<CampaignStats> {
  const row = await db
    .prepare(STATS_SQL)
    .bind(nowMs, nowMs, campaignId)
    .first<Record<string, unknown>>();
  return {
    total: num(row?.total),
    claimed: num(row?.claimed),
    activated: num(row?.activated),
    remaining: num(row?.remaining),
    availableNow: num(row?.available_now),
    nextReleaseAt: num(row?.next_release),
  };
}

function effectiveStatus(c: CampaignRow, stats: CampaignStats, nowMs: number): GiveawayPublicStatus {
  if (c.status === 'ended') return 'ended';
  if (c.status === 'paused') return 'paused';
  if (stats.remaining <= 0) return 'sold-out';
  if (nowMs < c.startAt) return 'scheduled';
  return 'active';
}

/** 计算当前公开活动状态（包含后台是否开启数量显示）。DB 故障会抛错由调用方转 unavailable。 */
export async function loadPublicCampaign(db: LicenseDb, nowMs: number): Promise<PublicCampaign | null> {
  const c = await readLatestCampaign(db);
  if (!c) return null;
  const stats = await readStats(db, c.id, nowMs);
  const latestRow = await db
    .prepare(LATEST_CLAIM_SQL)
    .bind(c.id)
    .first<Record<string, unknown>>();
  const latest: PublicLatest | null = latestRow?.claimed_at
    ? {
        state: str(latestRow.license_status) === 'active' ? 'activated' : 'claimed',
        at: num(latestRow.claimed_at),
        activatedAt: num(latestRow.activated_at),
      }
    : null;
  const status = effectiveStatus(c, stats, nowMs);
  const nextReleaseAt =
    status === 'active' || status === 'scheduled'
      ? stats.nextReleaseAt > nowMs
        ? stats.nextReleaseAt
        : null
      : null;
  return {
    id: c.id,
    title: c.title,
    status,
    startAt: c.startAt,
    dailyCount: c.dailyCount,
    days: c.days,
    showCounts: c.showCounts,
    counts: c.showCounts
      ? { remaining: stats.remaining, claimed: stats.claimed, activated: stats.activated }
      : null,
    availableNow: status === 'active' && stats.availableNow > 0,
    nextReleaseAt,
    latest,
  };
}

export async function readPublicState(
  env: GiveawayEnv,
  nowMs: number,
): Promise<{ ok: boolean; campaign: PublicCampaign | null; turnstileSiteKey: string; error?: string }> {
  const key = env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET ? env.TURNSTILE_SITE_KEY : '';
  const db = env.TELEMETRY_DB;
  if (!db) return { ok: false, campaign: null, turnstileSiteKey: '', error: 'unavailable' };
  try {
    const campaign = await loadPublicCampaign(db, nowMs);
    return { ok: true, campaign, turnstileSiteKey: key };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err ?? '');
    // 表还没建：按「活动还没准备好」处理，不吓人
    if (/no such table/i.test(msg)) return { ok: true, campaign: null, turnstileSiteKey: key };
    return { ok: false, campaign: null, turnstileSiteKey: key, error: 'unavailable' };
  }
}

// ---------------------------------------------------------------------------
// 抢占
// ---------------------------------------------------------------------------

const ALREADY_CLAIMED_SQL =
  'SELECT 1 AS x FROM giveaway_codes WHERE campaign_id = ? AND claim_hmac = ? AND claimed_at > 0 LIMIT 1';
const IP_CLAIM_COUNT_SQL =
  'SELECT COUNT(*) AS n FROM giveaway_codes WHERE campaign_id = ? AND claim_ip_hmac = ? AND claimed_at > 0';
const CLAIM_SQL =
  'UPDATE giveaway_codes SET claimed_at = ?, claim_hmac = ?, claim_ip_hmac = ? ' +
  'WHERE code = (' +
  '  SELECT g.code FROM giveaway_codes g JOIN license_codes c ON c.code = g.code ' +
  "  WHERE g.campaign_id = ? AND g.claimed_at = 0 AND g.release_at <= ? AND c.status = 'unused' " +
  '  ORDER BY g.seq ASC LIMIT 1' +
  ') AND claimed_at = 0 RETURNING code';

export async function claimFreeCode(
  env: GiveawayEnv,
  request: Request,
  rawBody: unknown,
  nowMs: number,
): Promise<ClaimResult> {
  const db = env.TELEMETRY_DB;
  if (!db) return { ok: false, reason: 'unavailable' };
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_SITE_KEY) return { ok: false, reason: 'unavailable' };

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) return { ok: false, reason: 'bad-request' };
  const token = str((rawBody as Record<string, unknown>).turnstileToken).trim();
  if (!token || token.length > 2048) return { ok: false, reason: 'turnstile-failed' };

  const cookieId = await verifyFreeCookie(env, request);
  if (!cookieId) return { ok: false, reason: 'session-required' };

  let campaign: CampaignRow | null;
  try {
    campaign = await readLatestCampaign(db);
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
  if (!campaign) return { ok: false, reason: 'no-campaign' };
  if (campaign.status === 'paused') return { ok: false, reason: 'paused' };
  if (campaign.status === 'ended') return { ok: false, reason: 'ended' };
  if (nowMs < campaign.startAt) return { ok: false, reason: 'not-started' };

  const claimHash = await hashKey(`free-cookie:${cookieId}`);
  const ip = clientIp(request);
  const ipHash = await hashKey(`free-ip:${ip}`);

  try {
    const dup = await db.prepare(ALREADY_CLAIMED_SQL).bind(campaign.id, claimHash).first<{ x?: number }>();
    if (dup?.x) return { ok: false, reason: 'already-claimed' };

    // 小时桶限速（与激活共用 license_rate 表；key 前缀独立）
    const bucket = hourBucket(nowMs);
    const retryAfter = Math.max(1, Math.ceil(((bucket + 1) * 3_600_000 - nowMs) / 1000));
    for (const [key, limit] of [
      [`free:ip:${ipHash}`, FREE_IP_PER_HOUR],
      [`free:ck:${claimHash}`, FREE_COOKIE_PER_HOUR],
    ] as const) {
      const row = await db.prepare(RATE_SQL).bind(key, bucket).first<{ count?: unknown }>();
      if (isRateLimited(row?.count, limit)) return { ok: false, reason: 'rate-limited', retryAfter };
    }

    const ipCountRow = await db
      .prepare(IP_CLAIM_COUNT_SQL)
      .bind(campaign.id, ipHash)
      .first<{ n?: unknown }>();
    if (num(ipCountRow?.n) >= MAX_IP_CLAIMS_PER_CAMPAIGN) return { ok: false, reason: 'ip-limit' };

    const passed = await verifyTurnstile(env, token, ip);
    if (!passed) return { ok: false, reason: 'turnstile-failed' };

    const claimed = await db
      .prepare(CLAIM_SQL)
      .bind(nowMs, claimHash, ipHash, campaign.id, nowMs)
      .first<{ code?: string }>();
    if (claimed?.code) {
      let updated: PublicCampaign | null = null;
      try {
        updated = await loadPublicCampaign(db, nowMs);
      } catch {
        updated = null;
      }
      return { ok: true, code: String(claimed.code), campaign: updated };
    }

    // 没抢到：区分「今天这批已被抢完（明天还有）」与「整场抢完」
    const stats = await readStats(db, campaign.id, nowMs);
    if (stats.remaining <= 0) return { ok: false, reason: 'sold-out' };
    return { ok: false, reason: 'daily-empty' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err ?? '');
    if (/no such table/i.test(msg)) return { ok: false, reason: 'no-campaign' };
    return { ok: false, reason: 'unavailable' };
  }
}

/** 供 API 统一输出（`state` 与 `claim` 都用 no-store）。 */
export function giveawayJson(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return json(data, status, extra);
}
