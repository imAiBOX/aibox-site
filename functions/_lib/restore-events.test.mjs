// Offline tests for restore-events helpers + endpoint (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KNOWN_EVENT_CODES,
  RESTORE_DAILY_WRITE_LIMIT,
  RESTORE_MAX_BODY_BYTES,
  RESTORE_TTL_SECONDS,
  dayKey,
  isDayString,
  parseRestoreEvent,
  readRestoreDay,
  recordRestoreEvent,
  todayUTC,
} from './restore-events.ts';
import { onRequest } from '../api/restore-events.ts';

/** 假 KV store：记录操作序列与 put 选项，供预算/TTL/零 PII 断言。 */
function fakeStore(initial = {}) {
  const data = new Map(Object.entries(initial));
  const ops = [];
  return {
    ops,
    data,
    async get(key, type) {
      ops.push(['get', key]);
      const v = data.get(key);
      if (v === undefined) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(key, value, options) {
      ops.push(['put', key, options]);
      data.set(key, value);
    },
  };
}

const post = (body, env = {}) =>
  onRequest({
    request: new Request('https://aibox.im/api/restore-events', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env,
  });
const get = (query = '', env = {}) =>
  onRequest({ request: new Request(`https://aibox.im/api/restore-events${query}`), env });

test('POST rejects unknown apps, unknown event codes, bad bodies with 400', async () => {
  for (const body of [
    { appId: 'evil-app', code: 'ok' }, // 白名单外 app
    { appId: 'openclaw', code: 'EVIL_CODE' }, // 枚举外事件码
    { appId: 'openclaw', code: 'RESTORE_' }, // 前缀相似但不在枚举
    { appId: '', code: 'ok' },
    { code: 'ok' },
    { appId: 'openclaw' },
    null,
    'not-json-object',
  ]) {
    const res = await post(body);
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  assert.equal((await post('{oops')).status, 400);
});

test('POST accepts eventCode alias; oversized body is 413', async () => {
  const env = { stats: fakeStore() };
  const res = await post({ appId: 'openclaw', eventCode: 'ok' }, env);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  const big = { appId: 'openclaw', code: 'ok', pad: 'x'.repeat(RESTORE_MAX_BODY_BYTES) };
  assert.equal((await post(big, env)).status, 413);
});

test('POST persists only {total, codes} with 7-day TTL — no appId/IP/UA anywhere', async () => {
  const store = fakeStore();
  const env = { stats: store };
  assert.equal((await post({ appId: 'openclaw', code: 'RESTORE_TOO_LARGE' }, env)).status, 200);
  assert.equal((await post({ appId: 'jan', code: 'ok' }, env)).status, 200);

  const date = todayUTC();
  const puts = store.ops.filter(([op]) => op === 'put');
  assert.equal(puts.length, 2); // 1 成功 POST = 1 写（无 isolate 缓冲）
  assert.equal(puts[0][1], dayKey(date));
  assert.equal(puts[0][2]?.expirationTtl, RESTORE_TTL_SECONDS);

  const persisted = JSON.parse(store.data.get(dayKey(date)));
  assert.deepEqual(persisted, { total: 2, codes: { RESTORE_TOO_LARGE: 1, ok: 1 } });
  // 持久值只有 total 与事件码计数：无 appId、无任何 PII 字段
  assert.deepEqual(Object.keys(persisted).sort(), ['codes', 'total']);
  for (const [k, v] of Object.entries(persisted.codes)) {
    assert.ok(KNOWN_EVENT_CODES.has(k));
    assert.equal(typeof v, 'number');
  }
});

test('daily write budget: hard cap returns 429 and stops writing', async () => {
  const store = fakeStore({
    [dayKey(todayUTC())]: JSON.stringify({ total: RESTORE_DAILY_WRITE_LIMIT, codes: { ok: RESTORE_DAILY_WRITE_LIMIT } }),
  });
  const env = { stats: store };
  const before = store.ops.length;
  const res = await post({ appId: 'openclaw', code: 'ok' }, env);
  assert.equal(res.status, 429);
  assert.deepEqual((await res.json()), { ok: false, error: 'daily write budget exhausted' });
  // 超限后只有预算读，没有写
  assert.equal(store.ops.length, before + 1);
  assert.equal(store.ops[before][0], 'get');
  // 计数未被改动
  assert.equal(JSON.parse(store.data.get(dayKey(todayUTC()))).total, RESTORE_DAILY_WRITE_LIMIT);
});

test('missing store → 503 (POST) / 503 (GET), never fake success', async () => {
  assert.equal((await post({ appId: 'openclaw', code: 'ok' })).status, 503);
  assert.equal((await get('', {})).status, 503);
});

test('GET returns aggregate counts only; bad date is 400; missing day is zeros', async () => {
  const store = fakeStore({ [dayKey('2026-12-01')]: JSON.stringify({ total: 3, codes: { ok: 2, RESTORE_NO_MANIFEST: 1 } }) });
  const env = { stats: store };
  const res = await get('?date=2026-12-01', env);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { date: '2026-12-01', total: 3, codes: { ok: 2, RESTORE_NO_MANIFEST: 1 } });
  // 无明细字段（at/appId/ip 一律不存在）
  const body = JSON.parse(JSON.stringify(await (await get('?date=2026-12-01', env)).json()));
  assert.deepEqual(Object.keys(body).sort(), ['codes', 'date', 'total']);

  assert.equal((await get('?date=2026-13-99', env)).status, 400);
  assert.equal((await get('?date=evil', env)).status, 400);
  const empty = await (await get('?date=2026-12-02', env)).json();
  assert.deepEqual(empty, { date: '2026-12-02', total: 0, codes: {} }); // dormant 正常态
});

test('CORS + no-store on every response; OPTIONS 204; other methods 405', async () => {
  const env = { stats: fakeStore() };
  const responses = [
    await get('?date=2026-12-01', env),
    await post({ appId: 'openclaw', code: 'ok' }, env),
    await onRequest({ request: new Request('https://aibox.im/api/restore-events', { method: 'OPTIONS' }), env }),
    await onRequest({ request: new Request('https://aibox.im/api/restore-events', { method: 'DELETE' }), env }),
  ];
  for (const res of responses) {
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  }
  assert.equal(responses[2].status, 204);
  assert.equal(responses[3].status, 405);
});

test('parseRestoreEvent: whitelist + enum only, aliases normalized', () => {
  assert.deepEqual(parseRestoreEvent({ appId: 'openclaw', code: 'ok' }), { appId: 'openclaw', code: 'ok' });
  assert.deepEqual(parseRestoreEvent({ appId: 'jan', eventCode: 'RESTORE_TOO_LARGE' }), {
    appId: 'jan',
    code: 'RESTORE_TOO_LARGE',
  });
  assert.equal(parseRestoreEvent({ appId: 'evil', code: 'ok' }), null);
  assert.equal(parseRestoreEvent({ appId: 'openclaw', code: 'RESTORE_EVIL_NEW_CODE' }), null);
  assert.equal(parseRestoreEvent(null), null);
});

test('event code enum covers app-side codes (doc-sync guard)', () => {
  // app 侧历史上报模块 KNOWN_CODES + 当前主干新增码——站点枚举必须全覆盖，
  // 漏一个客户端上报就会被 400 拒绝。
  const appSide = [
    'ok',
    'RESTORE_NO_MANIFEST', 'RESTORE_HOME_MISMATCH', 'RESTORE_TOO_LARGE', 'RESTORE_MANIFEST_TOO_LARGE',
    'RESTORE_APP_MISMATCH', 'RESTORE_NO_WHITELIST', 'RESTORE_TARGET_NOT_ALLOWED', 'RESTORE_BAD_BACKUP_DIR',
    'RESTORE_BACKUP_TOO_OLD', 'RESTORE_REGISTRY_UNVERIFIED', 'RESTORE_UNSUPPORTED', 'RESTORE_PLAN_CHANGED',
    'RESTORE_RECEIPT_MISMATCH', 'RESTORE_RECEIPT_REQUIRED', 'RESTORE_AUTOMATIC_PAUSED',
  ];
  for (const code of appSide) assert.ok(KNOWN_EVENT_CODES.has(code), code);
});

test('day helpers: key format, strict date validation, UTC today', () => {
  assert.equal(dayKey('2026-12-03'), 'restore:2026-12-03');
  assert.ok(isDayString('2026-12-03'));
  for (const bad of ['2026-13-01', '2026-12-3', '12-03', '', null, 20261203, '2026-12-03x']) {
    assert.equal(isDayString(bad), false, String(bad));
  }
  assert.equal(todayUTC(new Date('2026-12-03T23:59:59Z')), '2026-12-03');
});

test('recordRestoreEvent: KV get failure → store-error, no write (budget integrity)', async () => {
  const store = {
    async get() { throw new Error('kv down'); },
    async put() { throw new Error('should not write'); },
  };
  assert.equal(await recordRestoreEvent(store, '2026-12-03', 'ok'), 'store-error');
  assert.equal(await recordRestoreEvent(undefined, '2026-12-03', 'ok'), 'store-error');
});

test('readRestoreDay sanitizes corrupted values and drops unknown codes', async () => {
  const store = fakeStore({ [dayKey('2026-12-03')]: JSON.stringify({ total: 'NaN', codes: { EVIL: 5, ok: 2, bogus: -1 } }) });
  const counts = await readRestoreDay(store, '2026-12-03');
  assert.deepEqual(counts, { total: 0, codes: { ok: 2 } });
});
