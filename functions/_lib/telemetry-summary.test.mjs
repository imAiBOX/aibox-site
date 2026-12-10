// Offline tests: /api/telemetry/summary 聚合（node --test + node:sqlite 真跑 SQL）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

import { INSERT_SQL, dayUTC, minuteBucket, rowParams } from './telemetry.ts';
import {
  SUMMARY_KV_KEY,
  SUMMARY_INTERVAL_TIERS,
  SUMMARY_REBUILD_MS,
  TOP_N,
  rebuildIntervalMs,
  buildSummary,
  isFresh,
  pruneQueries,
  shiftDay,
  summaryQueries,
} from './telemetry-summary.ts';
import { onRequest } from '../api/telemetry/summary.ts';

const SCHEMA = readFileSync('scripts/telemetry-schema.sql', 'utf8');

function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(SCHEMA);
  return {
    sqlite: db,
    prepare(sql) {
      return {
        bind: (...params) => ({
          async first() {
            const row = db.prepare(sql).get(...params);
            return row === undefined ? null : { ...row };
          },
          async run() {
            db.prepare(sql).run(...params);
            return { success: true };
          },
          all() {
            return db.prepare(sql).all(...params).map((r) => ({ ...r }));
          },
        }),
      };
    },
    /** D1 语义：按顺序执行并返回每条的 `{results}`。 */
    async batch(statements) {
      const out = [];
      for (const s of statements) out.push({ results: await s.all(), success: true });
      return out;
    },
  };
}

function makeKv(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    async get(key, type) {
      const v = data.get(key);
      if (v === undefined) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(key, value) {
      data.set(key, value);
    },
  };
}

let seq = 0;
function ev(over = {}) {
  seq += 1;
  const hex = seq.toString(16).padStart(12, '0');
  return {
    v: 1,
    event: 'daily',
    installId: `0000${hex}-4d5e-4f6a-8b7c-9d0e1f2a3b4c`.slice(-36),
    appVersion: '0.1.44',
    os: 'windows',
    osVersion: '10.0.22631',
    arch: 'x64',
    deviceModel: 'XPS 15 9520',
    cpu: 'i7-12700H',
    cpuCores: 14,
    memGB: 32,
    diskGB: 1024,
    diskFreeGB: 512,
    gpu: 'RTX 3060',
    gpuDriver: '537.42',
    screen: '2560x1600',
    locale: 'zh-CN',
    uiLang: 'zh-CN',
    country: 'HK',
    managedApps: ['zed'],
    source: 'daily',
    ...over,
  };
}

function insert(db, e, day, nowMs = Date.now()) {
  db.sqlite.prepare(INSERT_SQL).run(...rowParams(e, day, nowMs));
}

const get = (db, kv) =>
  onRequest({ request: new Request('https://aibox.im/api/telemetry/summary'), env: { TELEMETRY_DB: db, stats: kv } });

test('shiftDay handles UTC day arithmetic across month ends', () => {
  assert.equal(shiftDay('2026-12-08', -6), '2026-12-02');
  assert.equal(shiftDay('2026-12-03', -29), '2026-11-04');
  assert.equal(shiftDay('2026-01-02', -3), '2025-12-30');
});

test('summaryQueries order matches buildSummary slot mapping', () => {
  const q = summaryQueries('2026-12-08');
  assert.equal(q.length, 10);
  assert.match(q[0].sql, /day = \?/);
  assert.deepEqual(q[1].params, ['2026-12-02', '2026-12-08']);
  assert.deepEqual(q[3].params, []);
  assert.match(q[8].sql, /json_each/);
  assert.match(q[9].sql, /ui_lang/);
});

test('GET summary aggregates real D1 rows (active counts, installs, top lists)', async () => {
  const db = makeDb();
  const today = dayUTC();
  const yesterday = shiftDay(today, -1);
  const longAgo = shiftDay(today, -60);

  // 今日 2 台，昨日 1 台（其中 1 台今日也活跃）
  const a = ev({ event: 'install', appVersion: '0.1.44', managedApps: ['zed', 'openclaw'] });
  const b = ev({ event: 'install', appVersion: '0.1.44', os: 'macos', arch: 'arm64', deviceModel: 'MacBookPro18,3', managedApps: ['zed'] });
  const c = ev({ event: 'install', appVersion: '0.1.40', managedApps: ['openclaw'] });
  insert(db, a, yesterday);
  insert(db, b, today);
  insert(db, c, today);
  insert(db, a, today, Date.now()); // 迁移上来的老用户今日再启动
  insert(db, ev({ event: 'start', installId: c.installId, managedApps: ['openclaw'] }), today);
  // 60 天前的历史行：只进「累计安装」，不进 30 天分布
  insert(db, ev({ event: 'install', installId: `1111${'0'.repeat(8)}-4d5e-4f6a-8b7c-9d0e1f2a3b4c`, appVersion: '0.1.1' }), longAgo);

  const res = await get(db, makeKv());
  assert.equal(res.status, 200);
  const s = await res.json();

  assert.equal(s.todayActive, 3);
  assert.equal(s.weekActive, 3);
  assert.equal(s.monthActive, 3);
  assert.equal(s.totalInstalls, 4);
  assert.equal(s.appVersions[0].value, '0.1.44');
  // 3 台设备在 30 天内跑过 0.1.44（c 今日以 0.1.44 启动过，故版本分布按「最近使用版本」计）
  assert.equal(s.appVersions[0].count, 3);
  assert.deepEqual(s.os.map((r) => r.value).sort(), ['macos', 'windows']);
  assert.deepEqual(s.arch.map((r) => r.value).sort(), ['arm64', 'x64']);
  assert.equal(s.deviceModels.length, 2);
  assert.deepEqual(s.managedApps.map((r) => r.value).sort(), ['openclaw', 'zed']);
  assert.equal(s.managedApps.find((r) => r.value === 'zed').count, 2);
  assert.equal(typeof s.builtAt, 'string');
});

test('GET summary exposes no installId and no per-event rows', async () => {
  const db = makeDb();
  insert(db, ev({ event: 'install' }), dayUTC());
  const s = await (await get(db, makeKv())).json();
  const flat = JSON.stringify(s);
  assert.equal(/installId|install_id|0000|4d5e/.test(flat), false);
  assert.deepEqual(Object.keys(s).sort(), [
    'appVersions',
    'arch',
    'builtAt',
    'deviceModels',
    'managedApps',
    'monthActive',
    'os',
    'todayActive',
    'totalInstalls',
    'uiLangs',
    'weekActive',
  ]);
});

test('GET summary caches in KV and serves the cache while fresh', async () => {
  const db = makeDb();
  insert(db, ev({ event: 'install' }), dayUTC());
  const kv = makeKv();

  const first = await (await get(db, kv)).json();
  assert.equal(kv.data.has(SUMMARY_KV_KEY), true);

  // 新增数据但缓存仍新鲜 → 数字不变（证明走缓存，没有查 D1）
  insert(db, ev({ event: 'install' }), dayUTC());
  const second = await (await get(db, kv)).json();
  assert.equal(second.builtAt, first.builtAt);
  assert.equal(second.todayActive, first.todayActive);

  // 缓存过期（伪造 6 小时前）→ 重算
  const stale = { ...first, builtAt: new Date(Date.now() - SUMMARY_REBUILD_MS - 1000).toISOString() };
  kv.data.set(SUMMARY_KV_KEY, JSON.stringify(stale));
  const third = await (await get(db, kv)).json();
  assert.notEqual(third.builtAt, first.builtAt);
  assert.equal(third.todayActive, 2);
});

test('GET summary returns 503 without D1 and 405 for POST', async () => {
  const noDb = await onRequest({ request: new Request('https://aibox.im/api/telemetry/summary'), env: {} });
  assert.equal(noDb.status, 503);

  const db = makeDb();
  const post = await onRequest({
    request: new Request('https://aibox.im/api/telemetry/summary', { method: 'POST' }),
    env: { TELEMETRY_DB: db, stats: makeKv() },
  });
  assert.equal(post.status, 405);
});

test('recompute prunes detail rows older than the retention window', async () => {
  const db = makeDb();
  const today = dayUTC();
  insert(db, ev({ event: 'install', installId: `2222${'0'.repeat(8)}-4d5e-4f6a-8b7c-9d0e1f2a3b4c` }), shiftDay(today, -120));
  insert(db, ev({ event: 'install' }), today);
  db.sqlite
    .prepare('INSERT INTO telemetry_rate (install_id, minute, count) VALUES (?, ?, ?)')
    .run('x'.repeat(36), minuteBucket(Date.now()) - 120, 1);

  await get(db, makeKv());
  assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry').get().c, 1);
  assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry_rate').get().c, 0);
  assert.equal(pruneQueries(today, Date.now()).length, 2);
});

test('buildSummary tolerates junk rows and caps榜单 to TOP_N', () => {
  const junk = [
    { results: [{ c: 2.9 }] },
    { results: [{ c: -3 }] },
    { results: [] },
    { results: null },
    {
      results: Array.from({ length: TOP_N + 5 }, (_, i) => ({ value: `v${i}`, count: i + 1 })),
    },
    { results: [{ value: 42, count: 1 }] },
    undefined,
    { results: [{ value: 'x64', count: 'nan' }] },
    { results: [{ value: 'zed', count: 3 }] },
  ];
  const s = buildSummary(junk, '2026-12-08T00:00:00.000Z');
  assert.equal(s.todayActive, 2);
  assert.equal(s.weekActive, 0);
  assert.equal(s.appVersions.length, TOP_N);
  assert.deepEqual(s.os, []);
  assert.deepEqual(s.arch, []);
  assert.deepEqual(s.managedApps, [{ value: 'zed', count: 3 }]);
  assert.deepEqual(s.uiLangs, []);
  assert.equal(buildSummary(null, 'x').todayActive, 0);
});

test('isFresh accepts only a recent parseable builtAt', () => {
  const now = Date.UTC(2026, 11, 8, 12, 0, 0);
  assert.equal(isFresh({ builtAt: new Date(now - 1000).toISOString() }, now), true);
  assert.equal(isFresh({ builtAt: new Date(now - SUMMARY_REBUILD_MS - 1).toISOString() }, now), false);
  assert.equal(isFresh({ builtAt: 'not-a-date' }, now), false);
  assert.equal(isFresh({}, now), false);
  assert.equal(isFresh(null, now), false);
  assert.equal(isFresh({ builtAt: new Date(now + 60_000).toISOString() }, now), false);
});

test('rebuild interval tiers keep the D1 row-read budget (small base → fresher data)', () => {
  assert.equal(rebuildIntervalMs(0), 30 * 60 * 1000);
  assert.equal(rebuildIntervalMs(500), 30 * 60 * 1000);
  assert.equal(rebuildIntervalMs(501), 2 * 3600 * 1000);
  assert.equal(rebuildIntervalMs(3000), 2 * 3600 * 1000);
  assert.equal(rebuildIntervalMs(3001), SUMMARY_REBUILD_MS);
  assert.equal(rebuildIntervalMs(10_000), SUMMARY_REBUILD_MS);
  assert.equal(rebuildIntervalMs(undefined), 30 * 60 * 1000); // 未知/空库 → 小基数档
  // 分档单调递增且上限 = 6 小时
  const intervals = SUMMARY_INTERVAL_TIERS.map((t) => t.intervalMs);
  assert.deepEqual([...intervals].sort((a, b) => a - b), intervals);
  assert.equal(Math.max(...intervals), 6 * 3600 * 1000);
});

test('isFresh uses the tier implied by the cached device count', () => {
  const now = Date.UTC(2026, 11, 8, 12, 0, 0);
  const at = (ms) => new Date(now - ms).toISOString();
  // 小基数：31 分钟前就过期
  assert.equal(isFresh({ builtAt: at(31 * 60 * 1000), monthActive: 10 }, now), false);
  assert.equal(isFresh({ builtAt: at(29 * 60 * 1000), monthActive: 10 }, now), true);
  // 大基数：5 小时前仍可复用
  assert.equal(isFresh({ builtAt: at(5 * 3600 * 1000), monthActive: 9000 }, now), true);
  assert.equal(isFresh({ builtAt: at(7 * 3600 * 1000), monthActive: 9000 }, now), false);
});
