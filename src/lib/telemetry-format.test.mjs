// Offline tests: 下载页「已安装/活跃/版本占比」一行文案（纯函数）。
import test from 'node:test';
import assert from 'node:assert/strict';

import { installLine, installLineTitle, versionShare } from './telemetry-format.ts';

const summary = {
  builtAt: '2026-12-08T03:00:00.000Z',
  totalInstalls: 1234,
  weekActive: 567,
  monthActive: 800,
  appVersions: [
    { value: '0.1.44', count: 712 },
    { value: '0.1.40', count: 88 },
  ],
};

test('versionShare divides by 30-day active devices and ignores the leading v', () => {
  assert.equal(versionShare(summary, 'v0.1.44'), 89); // 712/800
  assert.equal(versionShare(summary, '0.1.40'), 11);
  assert.equal(versionShare(summary, '0.1.99'), null); // 该版本没数据
});

test('versionShare bails out without active devices or appVersions', () => {
  assert.equal(versionShare({ monthActive: 0, appVersions: summary.appVersions }, '0.1.44'), null);
  assert.equal(versionShare({ monthActive: 10 }, '0.1.44'), null);
  assert.equal(versionShare({ monthActive: 10, appVersions: [{ value: '0.1.44', count: 0 }] }, '0.1.44'), null);
  assert.equal(versionShare({ monthActive: 10, appVersions: [{ value: '0.1.44', count: 999 }] }, '0.1.44'), 100); // 上限 100
});

test('installLine renders zh and en copy with thousand separators', () => {
  assert.equal(installLine(summary, 'v0.1.44', 'zh'), '已安装 1,234 台 · 近 7 天活跃 567 台 · 当前版本 0.1.44 占 89%');
  assert.equal(
    installLine(summary, 'v0.1.44', 'en'),
    'Installed on 1,234 devices · 567 active in the last 7 days · 89% on v0.1.44',
  );
});

test('installLine drops the share when the running version has no data', () => {
  assert.equal(installLine(summary, 'v0.1.45', 'zh'), '已安装 1,234 台 · 近 7 天活跃 567 台');
  assert.equal(installLine(summary, 'v0.1.45', 'en'), 'Installed on 1,234 devices · 567 active in the last 7 days');
});

test('installLine returns null with no installs (page stays hidden)', () => {
  assert.equal(installLine({}, 'v0.1.44', 'zh'), null);
  assert.equal(installLine({ totalInstalls: 0, weekActive: 9 }, 'v0.1.44', 'zh'), null);
  assert.equal(installLine({ totalInstalls: -3 }, 'v0.1.44', 'en'), null);
});

test('installLineTitle explains the metric and the refresh cadence', () => {
  assert.match(installLineTitle(summary, 'zh'), /匿名统计/);
  assert.match(installLineTitle(summary, 'zh'), /2026-12-08 03:00 UTC/);
  assert.match(installLineTitle(summary, 'en'), /recomputed periodically/);
  assert.match(installLineTitle(summary, 'zh'), /滚动汇总/);
  assert.match(installLineTitle({}, 'en'), /Anonymous counts/);
});
