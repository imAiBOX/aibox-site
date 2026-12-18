// 构建时拉取主站真实计数（/api/stats）：首页推荐区「未置顶时按热度排序」用。
// 容错红线：拉取失败/超时/格式不符一律返回全零（按 registry 原始顺序），**构建绝不因此炸**。

export interface StatsSnapshot {
  views: Record<string, number>;
  downloads: Record<string, number>;
  installs: Record<string, number>;
}

export function emptyStatsSnapshot(): StatsSnapshot {
  return { views: {}, downloads: {}, installs: {} };
}

function numMap(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [k, n] of Object.entries(v as Record<string, unknown>)) {
    if (typeof n === 'number' && Number.isFinite(n) && n >= 0) out[k] = Math.floor(n);
  }
  return out;
}

/**
 * 解析 `/api/stats` 全量响应 `{counts, downloads, installs}`（`counts` = views，兼容旧字段名）。
 * 防御性再做一次 `downloads = max(downloads, installs)`，与主站返回口径一致。
 */
export function parseStatsSnapshot(raw: unknown): StatsSnapshot {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyStatsSnapshot();
  const o = raw as { counts?: unknown; views?: unknown; downloads?: unknown; installs?: unknown };
  const views = numMap(o.counts ?? o.views);
  const downloadsRaw = numMap(o.downloads);
  const installs = numMap(o.installs);
  const downloads: Record<string, number> = {};
  for (const id of new Set([...Object.keys(downloadsRaw), ...Object.keys(installs)])) {
    downloads[id] = Math.max(downloadsRaw[id] ?? 0, installs[id] ?? 0);
  }
  return { views, downloads, installs };
}

export const STATS_URL = 'https://aibox.im/api/stats';

export interface FetchStatsOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  url?: string;
}

/** 构建时拉取计数：5s 超时、失败静默返回全零快照（不阻塞构建）。 */
export async function fetchStatsSnapshot(opts: FetchStatsOptions = {}): Promise<StatsSnapshot> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 5000;
  const url = opts.url ?? STATS_URL;
  try {
    const res = await fetchImpl(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return emptyStatsSnapshot();
    return parseStatsSnapshot(await res.json());
  } catch {
    console.warn('[stats] WARNING: /api/stats unreachable — recommending without real counts');
    return emptyStatsSnapshot();
  }
}
