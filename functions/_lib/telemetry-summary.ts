// Telemetry summary（聚合层）——公开 `/api/telemetry/summary` 的唯一数据源。
//
// 设计取舍（免费层预算驱动）：
// - 明细在 D1，聚合**全量重算**一次扫描 30 天窗口；1 万用户量级 = 约 30k 行/日 × 30 天 ≈ 90 万行/次，
//   D1 免费层 5M 行读/日 → 重算频率上限约 5 次/日。故重算间隔取 **6 小时**（≈3.6M 行/日，
//   仍留出余量给站点其它读取），结果整块缓存在 KV（则写 4 次/日）。
// - 页面文案标注「每 6 小时更新」，不假装实时。
// - 只输出聚合数：**任何 installId / 单条明细都不进响应**。
import { RATE_WINDOW_MINUTES, TELEMETRY_RETENTION_DAYS } from './telemetry.ts';

/**
 * 聚合重算间隔分档（按 30 天活跃设备数自适应）：
 * 重算成本 ≈ 活跃设备 × 每设备行数 × 30 天；设备少时可以更勤快，多时退回 6 小时。
 * 1 万设备量级 ≈ 90 万行读/次，4 次/日 = 3.6M（D1 免费 5M/日）；500 设备量级 ≈ 4.5 万行/次，
 * 48 次/日 = 2.2M，仍在预算内 → 上线初期也能较快看到真实数字。
 */
export const SUMMARY_INTERVAL_TIERS: readonly { maxActive: number; intervalMs: number }[] = [
  { maxActive: 500, intervalMs: 30 * 60 * 1000 },
  { maxActive: 3000, intervalMs: 2 * 3600 * 1000 },
  { maxActive: Number.POSITIVE_INFINITY, intervalMs: 6 * 3600 * 1000 },
];

/** 最大的重算间隔（6 小时）：预算上限，也是文档口径。 */
export const SUMMARY_REBUILD_MS = SUMMARY_INTERVAL_TIERS[SUMMARY_INTERVAL_TIERS.length - 1].intervalMs;

/** 按当前活跃设备数取重算间隔（未知/异常 → 当小基数处理：扫描便宜，更新更勤）。 */
export function rebuildIntervalMs(monthActive: unknown): number {
  const active = typeof monthActive === 'number' && Number.isFinite(monthActive) && monthActive > 0 ? monthActive : 0;
  for (const tier of SUMMARY_INTERVAL_TIERS) {
    if (active <= tier.maxActive) return tier.intervalMs;
  }
  return SUMMARY_REBUILD_MS;
}
/** KV 缓存键（整块 summary + builtAt）。 */
export const SUMMARY_KV_KEY = 'telemetry:summary:v1';
/** 用 KV 缓存（TTL 不靠它，靠 builtAt 判断新鲜度；30 天只为防孤儿键）。 */
export const SUMMARY_KV_TTL = 30 * 86400;
/** 分布榜取前 N（版本/机型/应用）。 */
export const TOP_N = 10;

export interface RankedCount {
  value: string;
  count: number;
}

export interface TelemetrySummary {
  /** 数据生成时间（ISO）；页面据此标注「数据更新于」 */
  builtAt: string;
  /** 今日活跃设备数（当日有任何事件的 distinct install_id） */
  todayActive: number;
  /** 近 7 天活跃设备数（含今日） */
  weekActive: number;
  /** 近 30 天活跃设备数（含今日） */
  monthActive: number;
  /** 累计安装设备数（历史上报过 install 的 distinct install_id） */
  totalInstalls: number;
  /** 近 30 天版本分布（Top 10） */
  appVersions: RankedCount[];
  /** 近 30 天操作系统分布 */
  os: RankedCount[];
  /** 近 30 天架构分布 */
  arch: RankedCount[];
  /** 近 30 天设备型号 Top 10 */
  deviceModels: RankedCount[];
  /** 近 30 天被管理应用使用排行 Top 10 */
  managedApps: RankedCount[];
  /** 近 30 天界面语言分布 Top 10（空串 = 旧版未上报，已排除） */
  uiLangs: RankedCount[];
}

/** 日期偏移（UTC 日界，`YYYY-MM-DD`）。 */
export function shiftDay(day: string, deltaDays: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

/** 聚合 SQL：顺序即 `buildSummary` 读取 batch 结果的顺序。 */
export function summaryQueries(day: string) {
  const weekStart = shiftDay(day, -6);
  const monthStart = shiftDay(day, -29);
  return [
    { sql: 'SELECT COUNT(DISTINCT install_id) AS c FROM telemetry WHERE day = ?', params: [day] },
    {
      sql: 'SELECT COUNT(DISTINCT install_id) AS c FROM telemetry WHERE day >= ? AND day <= ?',
      params: [weekStart, day],
    },
    {
      sql: 'SELECT COUNT(DISTINCT install_id) AS c FROM telemetry WHERE day >= ? AND day <= ?',
      params: [monthStart, day],
    },
    { sql: "SELECT COUNT(DISTINCT install_id) AS c FROM telemetry WHERE event = 'install'", params: [] },
    {
      sql: `SELECT app_version AS value, COUNT(DISTINCT install_id) AS count FROM telemetry
            WHERE day >= ? AND app_version <> ''
            GROUP BY app_version ORDER BY count DESC, value ASC LIMIT ${TOP_N}`,
      params: [monthStart],
    },
    {
      sql: `SELECT os AS value, COUNT(DISTINCT install_id) AS count FROM telemetry
            WHERE day >= ? GROUP BY os ORDER BY count DESC, value ASC LIMIT ${TOP_N}`,
      params: [monthStart],
    },
    {
      sql: `SELECT arch AS value, COUNT(DISTINCT install_id) AS count FROM telemetry
            WHERE day >= ? GROUP BY arch ORDER BY count DESC, value ASC LIMIT ${TOP_N}`,
      params: [monthStart],
    },
    {
      sql: `SELECT device_model AS value, COUNT(DISTINCT install_id) AS count FROM telemetry
            WHERE day >= ? AND device_model <> ''
            GROUP BY device_model ORDER BY count DESC, value ASC LIMIT ${TOP_N}`,
      params: [monthStart],
    },
    {
      // managed_apps 存 JSON 数组文本 → json_each 展开后按 appId 去重计数
      sql: `SELECT je.value AS value, COUNT(DISTINCT t.install_id) AS count
            FROM telemetry t, json_each(t.managed_apps) je
            WHERE t.day >= ? GROUP BY je.value ORDER BY count DESC, value ASC LIMIT ${TOP_N}`,
      params: [monthStart],
    },
    {
      sql: `SELECT ui_lang AS value, COUNT(DISTINCT install_id) AS count FROM telemetry
            WHERE day >= ? AND ui_lang <> ''
            GROUP BY ui_lang ORDER BY count DESC, value ASC LIMIT ${TOP_N}`,
      params: [monthStart],
    },
  ] as const;
}

/** 保留期清理（明细按天、限速桶按分钟），随聚合重算一起执行。 */
export function pruneQueries(day: string, nowMs: number) {
  const oldestDay = shiftDay(day, -TELEMETRY_RETENTION_DAYS);
  const oldestMinute = Math.floor(nowMs / 60000) - RATE_WINDOW_MINUTES;
  return [
    { sql: 'DELETE FROM telemetry WHERE day < ?', params: [oldestDay] },
    { sql: 'DELETE FROM telemetry_rate WHERE minute < ?', params: [oldestMinute] },
  ] as const;
}

function num(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
}

function ranked(v: unknown): RankedCount[] {
  if (!Array.isArray(v)) return [];
  const out: RankedCount[] = [];
  for (const row of v) {
    if (!row || typeof row !== 'object') continue;
    const r = row as { value?: unknown; count?: unknown };
    if (typeof r.value !== 'string' || r.value === '') continue;
    const count = num(r.count);
    if (count <= 0) continue;
    out.push({ value: r.value.slice(0, 120), count });
  }
  return out.slice(0, TOP_N);
}

/** D1 batch 结果（`{results: unknown[]}[]`）→ 干净 summary（脏值一律归零，不抛错）。 */
export function buildSummary(batch: unknown, builtAt: string): TelemetrySummary {
  const list = Array.isArray(batch) ? batch : [];
  const first = (i: number): number => {
    const entry = list[i] as { results?: unknown } | undefined;
    const rows = entry?.results;
    if (!Array.isArray(rows) || rows.length === 0) return 0;
    return num((rows[0] as { c?: unknown })?.c);
  };
  const rows = (i: number): unknown => (list[i] as { results?: unknown } | undefined)?.results;
  return {
    builtAt,
    todayActive: first(0),
    weekActive: first(1),
    monthActive: first(2),
    totalInstalls: first(3),
    appVersions: ranked(rows(4)),
    os: ranked(rows(5)),
    arch: ranked(rows(6)),
    deviceModels: ranked(rows(7)),
    managedApps: ranked(rows(8)),
    uiLangs: ranked(rows(9)),
  };
}

/** 缓存新鲜度：`builtAt` 可解析且未超「按设备数分档的重算间隔」→ 直接用缓存。 */
export function isFresh(cached: unknown, nowMs: number): cached is TelemetrySummary {
  if (!cached || typeof cached !== 'object') return false;
  const built = (cached as { builtAt?: unknown }).builtAt;
  if (typeof built !== 'string') return false;
  const ts = Date.parse(built);
  if (!Number.isFinite(ts)) return false;
  const age = nowMs - ts;
  if (age < 0) return false; // 时钟回拨/未来时间戳 → 不信任
  return age < rebuildIntervalMs((cached as { monthActive?: unknown }).monthActive);
}
