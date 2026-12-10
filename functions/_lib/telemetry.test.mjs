// Offline tests: telemetry validation + POST /api/telemetry (node --test).
// 用 node:sqlite 真实执行 D1 表结构 → 幂等、限速、白名单、零 PII 都能离线验证。
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

import {
  COUNTRY_RE,
  INSERT_SQL,
  MANAGED_APPS_MAX,
  RATE_LIMIT_PER_MINUTE,
  dayUTC,
  minuteBucket,
  normalizeCountry,
  normalizeUiLang,
  parseTelemetry,
  rowParams,
} from './telemetry.ts';
import { onRequest } from '../api/telemetry.ts';

const SCHEMA = readFileSync('scripts/telemetry-schema.sql', 'utf8');

/** node:sqlite → 端点所需的 D1 最小接口（同时支持 first/run/all）。 */
function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(SCHEMA);
  return {
    sqlite: db,
    prepare(sql) {
      return {
        bind: (...params) => ({
          sql,
          params,
          async first() {
            const row = db.prepare(sql).get(...params);
            return row === undefined ? null : { ...row };
          },
          async run() {
            db.prepare(sql).run(...params);
            return { success: true };
          },
          async all() {
            return db.prepare(sql).all(...params).map((r) => ({ ...r }));
          },
        }),
      };
    },
  };
}

const UUID = '9f1c2b3a-4d5e-4f6a-8b7c-9d0e1f2a3b4c';

function event(over = {}) {
  return {
    v: 1,
    event: 'start',
    installId: UUID,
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
    gpu: 'NVIDIA RTX 3060',
    gpuDriver: '537.42',
    screen: '2560x1600',
    locale: 'zh-CN',
    uiLang: 'zh-CN',
    managedApps: ['openclaw', 'zed'],
    source: 'tray',
    ...over,
  };
}

const post = (db, body, headers = {}) =>
  onRequest({
    request: new Request('https://aibox.im/api/telemetry', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env: { TELEMETRY_DB: db },
  });

test('parseTelemetry accepts a full valid payload', () => {
  const r = parseTelemetry(event());
  assert.equal(r.ok, true);
  assert.equal(r.event.event, 'start');
  assert.deepEqual(r.event.managedApps, ['openclaw', 'zed']);
});

test('parseTelemetry ignores unknown fields (forward compatible)', () => {
  const r = parseTelemetry(event({ serialNumber: 'XYZ', hostname: 'my-pc', user: 'alice' }));
  assert.equal(r.ok, true);
  assert.equal('serialNumber' in r.event, false);
  assert.equal('hostname' in r.event, false);
});

test('parseTelemetry defaults every optional field', () => {
  const r = parseTelemetry({ v: 1, event: 'daily', installId: UUID, appVersion: '1.0.0', os: 'macos', arch: 'arm64' });
  assert.equal(r.ok, true);
  assert.equal(r.event.osVersion, '');
  assert.equal(r.event.cpuCores, 0);
  assert.equal(r.event.managedApps.length, 0);
  assert.equal(r.event.source, 'daily');
});

test('parseTelemetry rejects out-of-whitelist events, versions and ids', () => {
  assert.equal(parseTelemetry(event({ event: 'purchase' })).ok, false);
  assert.equal(parseTelemetry(event({ v: 2 })).ok, false);
  assert.equal(parseTelemetry(event({ installId: 'not-a-uuid' })).ok, false);
  assert.equal(parseTelemetry(event({ installId: UUID.toUpperCase() })).ok, false);
  assert.equal(parseTelemetry(event({ appVersion: 'v0.1.44' })).ok, false);
  assert.equal(parseTelemetry(event({ appVersion: '0.1' })).ok, false);
  assert.equal(parseTelemetry(event({ os: 'linux' })).ok, false);
  assert.equal(parseTelemetry(event({ arch: 'ia32' })).ok, false);
  assert.equal(parseTelemetry(null).ok, false);
  assert.equal(parseTelemetry([event()]).ok, false);
});

test('parseTelemetry enforces ranges and string limits', () => {
  assert.equal(parseTelemetry(event({ cpuCores: 0.5 })).ok, false);
  assert.equal(parseTelemetry(event({ memGB: -1 })).ok, false);
  assert.equal(parseTelemetry(event({ diskGB: 1e9 })).ok, false);
  assert.equal(parseTelemetry(event({ cpu: 'x'.repeat(121) })).ok, false);
  assert.equal(parseTelemetry(event({ cpu: 'line1\nline2' })).ok, false); // 控制字符
  assert.equal(parseTelemetry(event({ screen: '2560-1600' })).ok, false);
  assert.equal(parseTelemetry(event({ locale: 'zh_CN' })).ok, false);
  assert.equal(parseTelemetry(event({ osVersion: '<script>' })).ok, false);
  assert.equal(parseTelemetry(event({ osVersion: 'x'.repeat(41) })).ok, false);
});

test('parseTelemetry filters managedApps against the registry whitelist', () => {
  assert.equal(parseTelemetry(event({ managedApps: ['not-a-real-app'] })).ok, false);
  assert.equal(parseTelemetry(event({ managedApps: 'openclaw' })).ok, false);
  // 去重 + 截断到 MANAGED_APPS_MAX
  const many = Array.from({ length: MANAGED_APPS_MAX + 5 }, () => 'zed').concat(['openclaw']);
  const r = parseTelemetry(event({ managedApps: many }));
  assert.equal(r.ok, true);
  assert.deepEqual(r.event.managedApps, ['zed', 'openclaw']);
});

test('POST writes one D1 row per (day, installId, event) — retries are idempotent', async () => {
  const db = makeDb();
  for (let i = 0; i < 3; i += 1) {
    const res = await post(db, event());
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  }
  const rows = db.sqlite.prepare('SELECT day, install_id, event FROM telemetry').all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].day, dayUTC());
  // 不同事件是同一天的不同行
  await post(db, event({ event: 'install' }));
  assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry').get().c, 2);
});

test('POST stores profile fields and never stores identifiers we must not keep', async () => {
  const db = makeDb();
  await post(db, event());
  const row = db.sqlite.prepare('SELECT * FROM telemetry').get();
  assert.equal(row.device_model, 'XPS 15 9520');
  assert.equal(row.cpu_cores, 14);
  assert.equal(row.managed_apps, '["openclaw","zed"]');
  const columns = Object.keys(row).map((c) => c.toLowerCase());
  for (const forbidden of ['ip', 'ua', 'agent', 'referer', 'serial', 'hostname', 'user_name', 'username']) {
    assert.equal(columns.some((c) => c.includes(forbidden)), false, `column ${forbidden} must not exist`);
  }
});

test('POST persists the UI language in its own column (invalid → empty, event still stored)', async () => {
  const db = makeDb();
  await post(db, event({ installId: UUID, uiLang: 'ja' }));
  await post(db, event({ installId: '11111111-2222-3333-4444-555555555555', uiLang: 'zh Hant' }));
  const rows = db.sqlite.prepare('SELECT install_id, ui_lang FROM telemetry ORDER BY ui_lang').all();
  assert.equal(rows.length, 2, '脏界面语言不能拒收整条事件');
  assert.deepEqual(rows.map((r) => r.ui_lang), ['', 'ja']);
});

test('POST rejects invalid payloads with 400 and writes nothing', async () => {
  const db = makeDb();
  for (const bad of [
    'not json',
    JSON.stringify({ v: 1 }),
    JSON.stringify(event({ event: 'telemetry' })),
    JSON.stringify(event({ memGB: 999999 })),
  ]) {
    const res = await post(db, bad);
    assert.equal(res.status, 400);
  }
  assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry').get().c, 0);
});

test('POST enforces the per-minute rate limit with 429 (detail row untouched)', async () => {
  const db = makeDb();
  // 定桩：先等过分钟边界再打这一串请求。
  // 否则在分钟末尾开跑（CI 偶发），桶会在中途翻篇，count 归零后只剩后半截
  // —— 曾实测到 `10 !== 21` 的假失败，把一次正常发版挡在门外。
  const msLeft = 60_000 - (Date.now() % 60_000);
  if (msLeft < 10_000) await new Promise((r) => setTimeout(r, msLeft + 50));
  const bucketMinute = minuteBucket(Date.now());

  let last = 0;
  for (let i = 0; i < RATE_LIMIT_PER_MINUTE + 1; i += 1) {
    // 同一分钟内（真实 clock，测试耗时远小于 1 分钟）
    const res = await post(db, event({ event: 'start' }));
    last = res.status;
    assert.equal(res.status === 200 || res.status === 429, true);
  }
  // 第 21 次落在同一分钟桶 → 429
  const bucket = db.sqlite.prepare('SELECT count FROM telemetry_rate').get();
  assert.equal(bucket.count, RATE_LIMIT_PER_MINUTE + 1);
  assert.equal(bucketMinute, db.sqlite.prepare('SELECT minute FROM telemetry_rate').get().minute);
  assert.equal(last, 429);
  // 明细仍然只有 1 行（幂等覆盖，没有因重试而增长）
  assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry').get().c, 1);
});

test('POST returns 503 when D1 binding is missing, 405 for GET, 413 for oversized body', async () => {
  const noDb = await onRequest({
    request: new Request('https://aibox.im/api/telemetry', { method: 'POST', body: JSON.stringify(event()) }),
    env: {},
  });
  assert.equal(noDb.status, 503);

  const db = makeDb();
  const get = await onRequest({ request: new Request('https://aibox.im/api/telemetry'), env: { TELEMETRY_DB: db } });
  assert.equal(get.status, 405);

  const big = await post(db, JSON.stringify({ ...event(), pad: 'x'.repeat(5000) }));
  assert.equal(big.status, 413);
});

test('采集总开关：KV 写 "0" 时不写库也不写限速桶，且假装收下', async () => {
  const db = makeDb();
  const kv = { store: new Map([['telemetry:enabled', '0']]), async get(k) { return this.store.get(k) ?? null; } };
  const res = await onRequest({
    request: new Request('https://aibox.im/api/telemetry', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(event()),
    }),
    env: { TELEMETRY_DB: db, stats: kv },
  });
  // 对客户端必须是成功（不触发重试、不暴露开关状态）
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  // 一行都不该落库：明细与限速桶都为空
  assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry').get().c, 0);
  assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry_rate').get().c, 0);
});

test('采集总开关：KV 为空或为 "1" 时照常收；读 KV 失败也照常收（不因缓存故障丢数据）', async () => {
  for (const kv of [
    { async get() { return null; } },
    { async get() { return '1'; } },
    { async get() { throw new Error('kv down'); } },
  ]) {
    const db = makeDb();
    const res = await onRequest({
      request: new Request('https://aibox.im/api/telemetry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(event()),
      }),
      env: { TELEMETRY_DB: db, stats: kv },
    });
    assert.equal(res.status, 200);
    assert.equal(db.sqlite.prepare('SELECT count(*) c FROM telemetry').get().c, 1);
  }
});

test('rowParams order matches the INSERT column order', () => {
  const parsed = parseTelemetry(event(), 'HK');
  assert.equal(parsed.ok, true);
  const params = rowParams(parsed.event, '2026-12-08', 1_766_000_000_000);
  assert.equal(params.length, 21);
  // 参数个数必须与 INSERT_SQL 的列个数一致（只改一半会在这里先炸）
  assert.equal(INSERT_SQL.match(/\?/g)?.length, params.length);
  assert.deepEqual(params.slice(0, 4), ['2026-12-08', UUID, 'start', '0.1.44']);
  assert.equal(params[17], 'zh-CN');
  assert.equal(params[18], 'HK');
  assert.equal(params[19], '["openclaw","zed"]');
  assert.equal(params[20], 1_766_000_000_000);
});

test('uiLang: known ids stored verbatim, shape-valid new ids kept, garbage becomes empty string', () => {
  const ok = parseTelemetry(event({ uiLang: 'zh-TW' }));
  assert.equal(ok.ok, true);
  assert.equal(ok.event.uiLang, 'zh-TW');

  // 前向兼容：形状合法但不在 13 语种清单里的 id 也保留（否则新语种上线后需求会静默消失）
  for (const future of ['pl', 'ru-RU', 'ar']) {
    const parsed = parseTelemetry(event({ uiLang: future }));
    assert.equal(parsed.ok, true);
    assert.equal(parsed.event.uiLang, future);
  }

  // 非法值不拒收整条事件，只把该字段置空（拿不到界面语言不该丢掉安装/启动记录）
  for (const bad of ['klingon', '', 42, null, 'en_US', 'zh Hant', 'x'.repeat(13), 'zh-CN; drop table']) {
    const parsed = parseTelemetry(event({ uiLang: bad }));
    assert.equal(parsed.ok, true, `uiLang=${String(bad)} must not reject the event`);
    assert.equal(parsed.event.uiLang, '');
  }

  const missing = parseTelemetry(event({ uiLang: undefined }));
  assert.equal(missing.ok, true);
  assert.equal(missing.event.uiLang, '');

  // 归一化保持原样（大小写不做转换：zh-cn 不是已知 id）
  assert.equal(normalizeUiLang('zh-cn'), 'zh-cn');
  assert.equal(normalizeUiLang('  ja  '), 'ja');
});

test('normalizeCountry: only real two-letter codes survive (XX / T1 / lower → upper / garbage)', () => {
  assert.equal(COUNTRY_RE.test('HK'), true);
  assert.equal(COUNTRY_RE.test('USA'), false);

  // 合法：原样大写
  for (const ok of ['HK', 'US', 'DE', 'JP']) assert.equal(normalizeCountry(ok), ok);

  // 大小写不敏感（Cloudflare 给大写，但别依赖它）
  assert.equal(normalizeCountry('us'), 'US');
  assert.equal(normalizeCountry('  hk  '), 'HK');

  // 「不知道」的两种特殊值：宁可空着，也不能把 XX 当成一个国家
  assert.equal(normalizeCountry('XX'), '');
  assert.equal(normalizeCountry('xx'), '');
  assert.equal(normalizeCountry('T1'), '');
  assert.equal(normalizeCountry('t1'), '');

  // 形状不符 / 空 / 非字符串
  for (const bad of ['', '   ', 'USA', 'H', 'HKG', '12', 'H K', 'Z+', null, undefined, 42, {}, ['HK']]) {
    assert.equal(normalizeCountry(bad), '', `country=${JSON.stringify(bad)} must normalize to ''`);
  }
});

test('parseTelemetry takes the country from its argument, never from the body', () => {
  // 参数（服务端头）决定落库值
  const hk = parseTelemetry(event(), 'HK');
  assert.equal(hk.ok, true);
  assert.equal(hk.event.country, 'HK');

  // 缺参 → 空串（不是 undefined，列是 NOT NULL）
  const none = parseTelemetry(event());
  assert.equal(none.ok, true);
  assert.equal(none.event.country, '');

  // 防伪造：body 自带的 country 一律忽略
  const spoofed = parseTelemetry(event({ country: 'KP' }), 'US');
  assert.equal(spoofed.ok, true);
  assert.equal(spoofed.event.country, 'US');

  const spoofedNoHeader = parseTelemetry(event({ country: 'KP' }));
  assert.equal(spoofedNoHeader.ok, true);
  assert.equal(spoofedNoHeader.event.country, '');

  // 头里的脏值不拒收整条事件，只把国家码置空
  for (const bad of ['XX', 'T1', 'usa', '']) {
    const parsed = parseTelemetry(event(), bad);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.event.country, '', `header=${bad} must store ''`);
  }
});

test('POST stores CF-IPCountry as the country column and nothing else about the network', async () => {
  const db = makeDb();
  await post(db, event({ installId: UUID }), { 'CF-IPCountry': 'US' });
  await post(db, event({ installId: '11111111-2222-3333-4444-555555555555' }), { 'CF-IPCountry': 'HK' });
  await post(db, event({ installId: '22222222-3333-4444-5555-666666666666' }), { 'CF-IPCountry': 'XX' });
  await post(db, event({ installId: '33333333-4444-5555-6666-777777777777' }));

  const rows = db.sqlite.prepare('SELECT install_id, country FROM telemetry').all();
  const byId = Object.fromEntries(rows.map((r) => [r.install_id, r.country]));
  assert.equal(byId[UUID], 'US');
  assert.equal(byId['11111111-2222-3333-4444-555555555555'], 'HK');
  assert.equal(byId['22222222-3333-4444-5555-666666666666'], '', 'XX must not become a country');
  assert.equal(byId['33333333-4444-5555-6666-777777777777'], '', 'missing header → empty');

  // 国家维度只有两字母码：没有 IP / 城市列
  const columns = Object.keys(db.sqlite.prepare('SELECT * FROM telemetry').get()).map((c) => c.toLowerCase());
  assert.deepEqual(columns.filter((c) => c.includes('country')), ['country']);
  assert.equal(columns.some((c) => c.includes('city') || c.includes('region_name')), false);
});
