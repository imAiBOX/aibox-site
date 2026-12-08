// 下载页「已安装 / 活跃 / 当前版本占比」一行文案（纯函数，可离线单测）。
//
// 数据源：`GET /api/telemetry/summary`（匿名聚合，见 functions/api/telemetry/summary.ts）。
// 口径（与 stats 徽章区分，互不叠加）：
//   - 安装数 = 遥测上报过 install 的设备数（distinct），不是下载点击数；
//   - 活跃 = 近 7 天有任意事件的设备数；
//   - 版本占比 = 当前版本设备 / 近 30 天活跃设备（分母就是版本分布的口径）。

import { isZh } from './content-lang.ts';

export interface RankedCount {
  value: string;
  count: number;
}

export interface SummaryLike {
  totalInstalls?: unknown;
  weekActive?: unknown;
  monthActive?: unknown;
  appVersions?: unknown;
}

const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** 当前版本在近 30 天活跃设备中的占比（0–100 整数；无数据 → null）。 */
export function versionShare(summary: SummaryLike, version: string): number | null {
  const active = n(summary.monthActive);
  if (!active || !Array.isArray(summary.appVersions)) return null;
  const norm = version.replace(/^v/, '');
  const hit = (summary.appVersions as RankedCount[]).find(
    (r) => r && typeof r.value === 'string' && r.value.replace(/^v/, '') === norm,
  );
  const count = n(hit?.count);
  if (!count) return null;
  return Math.min(100, Math.round((count / active) * 100));
}

/**
 * 生成一行厕所也能读懂的统计文案；数据不足（0 安装）→ null（前端保持隐藏）。
 * `fmt` 用 en-US 千分位（1,234），中英文一致。
 */
export function installLine(summary: SummaryLike, version: string, lang: string): string | null {
  const installs = n(summary.totalInstalls);
  if (!installs) return null;
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const week = n(summary.weekActive);
  const share = versionShare(summary, version);
  const v = version.replace(/^v/, '');

  if (isZh(lang)) {
    const parts = [`已安装 ${fmt(installs)} 台`];
    parts.push(`近 7 天活跃 ${fmt(week)} 台`);
    if (share !== null) parts.push(`当前版本 ${v} 占 ${share}%`);
    return parts.join(' · ');
  }
  const parts = [`Installed on ${fmt(installs)} devices`];
  parts.push(`${fmt(week)} active in the last 7 days`);
  if (share !== null) parts.push(`${share}% on v${v}`);
  return parts.join(' · ');
}

/** 悬停说明（数据口径 + 更新时间，避免被当成实时数字）。 */
export function installLineTitle(summary: SummaryLike, lang: string): string {
  const builtAt = typeof (summary as { builtAt?: unknown }).builtAt === 'string' ? (summary as { builtAt: string }).builtAt : '';
  const when = builtAt ? builtAt.slice(0, 16).replace('T', ' ') + ' UTC' : '';
  if (isZh(lang)) {
    return `匿名统计：只统计设备数与版本占比，不含任何个人信息${when ? `；数据更新于 ${when}` : ''}（滚动汇总，装机量越大汇总越稀）`;
  }
  return `Anonymous counts: devices and version share only, no personal data${when ? `; data updated ${when}` : ''} (recomputed periodically, less often as the install base grows)`;
}
