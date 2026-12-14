// `POST /api/license/from-relay`：兑换码 → 授权的领取路径。
//
// 这里只测**服务端**的部分（上游 `activate` 在客户端/Rust 侧，见 `relay.rs` 的单测）：
// - 没有兑换记录的设备拿不到授权（not-bound）；
// - 一台设备只能领一次：重复领取幂等回同一张码，换了 deviceHash 就拒；
// - 领取失败（绑定不上）时 claim 与码都要撤回，不留下「领了一半」的行；
// - 刷新令牌时 payload/到期时间按库里的现读（运营改字不用等换票）。
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { onRequest as fromRelay } from './from-relay.ts';
import { deviceHmac } from '../../_lib/relay-config.ts';

const ENC_KEY = 'cfg-enc-test-key';
const ID_KEY = 'relay-id-key-for-tests';
const TEST_SEED = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
const HASH = 'a'.repeat(64);
const OTHER_HASH = 'b'.repeat(64);
const DEVICE_ID = '3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f';

const norm = (sql) => sql.replace(/\s+/g, ' ').trim();

/** 只覆盖本接口用到的语句（其余返回空，让失败显眼而不是静默通过）。 */
function fakeDb({ codes = [], devices = [], relayDevices = [], claims = [], fail = false } = {}) {
  const codeRows = new Map(
    codes.map((c) => [c.code, { activated_at: 0, revoked_at: 0, payload: '', expires_at: 0, ...c }]),
  );
  const deviceRows = new Map(devices.map((d) => [d.device_hash, { activated_at: 0, ...d }]));
  const relayRows = new Map(relayDevices.map((r) => [r.device_hmac, { status: 'active', ...r }]));
  const claimRows = new Map(claims.map((c) => [c.device_hmac, { issued_at: 0, ...c }]));
  const rate = new Map();

  return {
    codeRows,
    deviceRows,
    relayRows,
    claimRows,
    prepare(sql) {
      const q = norm(sql);
      const stmt = (params) => ({
        async first() {
          if (fail) throw new Error('d1 down');
          if (/^INSERT INTO license_rate/.test(q)) {
            const key = `${params[0]}|${params[1]}`;
            const next = (rate.get(key) ?? 0) + 1;
            rate.set(key, next);
            return { count: next };
          }
          if (/^SELECT device_hmac AS hmac, status FROM relay_devices/.test(q)) {
            const row = relayRows.get(params[0]);
            return row ? { hmac: params[0], status: row.status } : null;
          }
          if (/^SELECT device_hmac, device_hash, code, issued_at FROM relay_license_claims/.test(q)) {
            return claimRows.get(params[0]) ?? null;
          }
          if (/^SELECT code, status, device_hash, activated_at, payload, expires_at FROM license_codes/.test(q)) {
            return codeRows.get(params[0]) ?? null;
          }
          if (/^SELECT device_hash, code, activated_at FROM license_devices/.test(q)) {
            return deviceRows.get(params[0]) ?? null;
          }
          return null;
        },
        async all() {
          if (fail) throw new Error('d1 down');
          if (/^SELECT code FROM license_codes WHERE code IN/.test(q)) {
            return { results: params.filter((c) => codeRows.has(c)).map((c) => ({ code: c })) };
          }
          return { results: [] };
        },
        async run() {
          if (fail) throw new Error('d1 down');
          if (/^INSERT INTO license_codes/.test(q)) {
            const [code, batch, note, status, deviceHash, activatedAt, revokedAt, createdAt, updatedAt] = params;
            if (codeRows.has(code)) return { meta: { changes: 0 } };
            codeRows.set(code, {
              code,
              batch,
              note,
              status,
              device_hash: deviceHash,
              activated_at: activatedAt,
              revoked_at: revokedAt,
              created_at: createdAt,
              updated_at: updatedAt,
              payload: '',
              expires_at: 0,
            });
            return { meta: { changes: 1 } };
          }
          if (/^INSERT INTO relay_license_claims/.test(q)) {
            const [hmac, deviceHash, code, issuedAt] = params;
            if (claimRows.has(hmac)) return { meta: { changes: 0 } };
            claimRows.set(hmac, { device_hmac: hmac, device_hash: deviceHash, code, issued_at: issuedAt });
            return { meta: { changes: 1 } };
          }
          if (/^UPDATE license_codes SET status = 'active'/.test(q)) {
            const [deviceHash, activatedAt, updatedAt, code] = params;
            const row = codeRows.get(code);
            if (!row || row.status !== 'unused') return { meta: { changes: 0 } };
            Object.assign(row, { status: 'active', device_hash: deviceHash, activated_at: activatedAt, updated_at: updatedAt });
            return { meta: { changes: 1 } };
          }
          if (/^UPDATE license_codes SET status = 'unused'/.test(q)) {
            const [, code, deviceHash] = params;
            const row = codeRows.get(code);
            if (!row || row.device_hash !== deviceHash) return { meta: { changes: 0 } };
            Object.assign(row, { status: 'unused', device_hash: '', activated_at: 0 });
            return { meta: { changes: 1 } };
          }
          if (/^INSERT INTO license_devices/.test(q)) {
            const [deviceHash, code, os, appVersion, activatedAt, lastSeenAt] = params;
            const row = deviceRows.get(deviceHash);
            if (row && row.code !== code) return { meta: { changes: 0 } };
            deviceRows.set(deviceHash, {
              device_hash: deviceHash,
              code,
              os,
              app_version: appVersion,
              activated_at: activatedAt,
              last_seen_at: lastSeenAt,
            });
            return { meta: { changes: 1 } };
          }
          if (/^DELETE FROM relay_license_claims/.test(q)) {
            const [hmac, code] = params;
            const row = claimRows.get(hmac);
            if (!row || row.code !== code) return { meta: { changes: 0 } };
            claimRows.delete(hmac);
            return { meta: { changes: 1 } };
          }
          if (/^DELETE FROM license_codes WHERE code = \? AND status = 'unused'/.test(q)) {
            const row = codeRows.get(params[0]);
            if (!row || row.status !== 'unused') return { meta: { changes: 0 } };
            codeRows.delete(params[0]);
            return { meta: { changes: 1 } };
          }
          throw new Error(`未覆盖的 SQL：${q}`);
        },
      });
      return { bind: (...params) => stmt(params), ...stmt([]) };
    },
  };
}

function env(db, over = {}) {
  return { TELEMETRY_DB: db, LICENSE_SIGNING_KEY: TEST_SEED, CFG_ENC_KEY: ENC_KEY, RELAY_ID_KEY: ID_KEY, ...over };
}

function post(body) {
  return new Request('https://aibox.im/api/license/from-relay', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.9' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const call = async (db, body, over) => {
  const res = await fromRelay({ request: post(body), env: env(db, over) });
  return { status: res.status, body: await res.json() };
};

const hmacOf = (deviceId = DEVICE_ID, key = ID_KEY) => deviceHmac(deviceId, key);

test('请求体：deviceId 必须是 UUIDv4、deviceHash 必须 64 位 hex', async () => {
  const db = fakeDb();
  for (const bad of [null, 'nope', {}, { deviceId: 'x', deviceHash: HASH }, { deviceId: DEVICE_ID, deviceHash: 'zz' }]) {
    const res = await call(db, bad);
    assert.equal(res.status, 200);
    assert.equal(res.body.reason, 'bad-request', JSON.stringify(bad));
  }
  const wrongMethod = await fromRelay({ request: new Request('https://aibox.im/api/license/from-relay'), env: env(db) });
  assert.equal(wrongMethod.status, 405);
});

test('没配 RELAY_ID_KEY → unavailable（算不出设备归属就别发授权）', async () => {
  const db = fakeDb({ relayDevices: [{ device_hmac: await hmacOf() }] });
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH }, { RELAY_ID_KEY: '' });
  assert.equal(res.body.reason, 'unavailable');
});

test('这台设备没有兑换记录（或已 superseded）→ not-bound，一个码都不铸', async () => {
  const none = await call(fakeDb(), { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(none.body.reason, 'not-bound');

  const db = fakeDb({ relayDevices: [{ device_hmac: await hmacOf(), status: 'superseded' }] });
  const stale = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(stale.body.reason, 'not-bound');
  assert.equal(db.codeRows.size, 0, '不该铸码');
  assert.equal(db.claimRows.size, 0, '不该写领取行');
});

test('首次领取：铸一个 batch=relay 的码、绑定设备、写 claim、回令牌', async () => {
  const db = fakeDb({ relayDevices: [{ device_hmac: await hmacOf(), status: 'active' }] });
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH, os: 'macos', appVersion: '0.1.67' });

  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'active');
  assert.match(res.body.code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  assert.match(res.body.token, /^ablt1\./);
  assert.equal(res.body.deviceHashPrefix, HASH.slice(0, 8));

  const code = db.codeRows.get(res.body.code);
  assert.equal(code.batch, 'relay', '后台一眼能分清兑换来的码');
  assert.equal(code.status, 'active');
  assert.equal(code.device_hash, HASH);
  assert.equal(db.deviceRows.get(HASH).code, res.body.code, '设备行也写好了（verify 靠它）');
  assert.equal(db.claimRows.get(await hmacOf()).code, res.body.code);
});

test('重复领取（同设备同指纹）→ 幂等：同一张码，不再铸新码', async () => {
  const db = fakeDb({ relayDevices: [{ device_hmac: await hmacOf(), status: 'active' }] });
  const first = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(first.body.ok, true);
  const minted = db.codeRows.size;

  const again = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(again.body.ok, true);
  assert.equal(again.body.code, first.body.code, '还是那张码');
  assert.equal(db.codeRows.size, minted, '没有多铸码');
  assert.equal(db.claimRows.size, 1);
});

test('同一台兑换设备换了指纹（换机/伪造）→ device-already-active，不给第二张授权', async () => {
  const db = fakeDb({ relayDevices: [{ device_hmac: await hmacOf(), status: 'active' }] });
  await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  const other = await call(db, { deviceId: DEVICE_ID, deviceHash: OTHER_HASH });
  assert.equal(other.body.ok, false);
  assert.equal(other.body.reason, 'device-already-active');
  assert.equal(db.claimRows.size, 1);
  assert.equal(db.deviceRows.has(OTHER_HASH), false, '第二台机器一行都不写');

  // 原机仍然拿得到（幂等路径不受影响）
  const mine = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(mine.body.ok, true);
});

test('已有 claim 但码被删/换绑 → unavailable（不假装成功、不悄悄重铸）', async () => {
  const hmac = await hmacOf();
  const gone = fakeDb({
    relayDevices: [{ device_hmac: hmac, status: 'active' }],
    claims: [{ device_hmac: hmac, device_hash: HASH, code: 'ZZZZ2345', issued_at: 1 }],
  });
  const res = await call(gone, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(res.body.reason, 'unavailable');
  assert.equal(gone.codeRows.size, 0, '不会顺手重铸');
});

test('claim 已存在但绑的是别的指纹 → 直接拒（不是 not-bound，也不是成功）', async () => {
  const hmac = await hmacOf();
  const db = fakeDb({
    relayDevices: [{ device_hmac: hmac, status: 'active' }],
    codes: [{ code: 'AAAA2345', status: 'active', device_hash: HASH }],
    devices: [{ device_hash: HASH, code: 'AAAA2345' }],
    claims: [{ device_hmac: hmac, device_hash: HASH, code: 'AAAA2345', issued_at: 5 }],
  });
  const other = await call(db, { deviceId: DEVICE_ID, deviceHash: OTHER_HASH });
  assert.equal(other.body.ok, false);
  assert.equal(other.body.reason, 'device-already-active');
});

test('领取时 deviceHash 已绑了别的码 → 撤回 claim 与码（不留半截）', async () => {
  const hmac = await hmacOf();
  const db = fakeDb({
    relayDevices: [{ device_hmac: hmac, status: 'active' }],
    codes: [{ code: 'BBBB2345', status: 'active', device_hash: HASH }],
    devices: [{ device_hash: HASH, code: 'BBBB2345' }],
  });
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(res.body.ok, false);
  assert.equal(res.body.reason, 'device-already-active');
  assert.equal(db.claimRows.size, 0, 'claim 要撤回');
  assert.equal(db.codeRows.size, 1, '只留原来那张码');
  assert.equal(db.codeRows.has('BBBB2345'), true);
});

test('码过期后不再续票（expired），与激活路径同一口径', async () => {
  const hmac = await hmacOf();
  const db = fakeDb({
    relayDevices: [{ device_hmac: hmac, status: 'active' }],
    codes: [{ code: 'CCCC2345', status: 'active', device_hash: HASH, expires_at: 1 }],
    devices: [{ device_hash: HASH, code: 'CCCC2345' }],
    claims: [{ device_hmac: hmac, device_hash: HASH, code: 'CCCC2345', issued_at: 5 }],
  });
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(res.body.reason, 'expired');
});

test('payload 每次现读（运营后来改的内容，用户下次领取就能看到）', async () => {
  const hmac = await hmacOf();
  const db = fakeDb({
    relayDevices: [{ device_hmac: hmac, status: 'active' }],
    codes: [{ code: 'DDDD2345', status: 'active', device_hash: HASH, payload: '抽奖号 A-17' }],
    devices: [{ device_hash: HASH, code: 'DDDD2345' }],
    claims: [{ device_hmac: hmac, device_hash: HASH, code: 'DDDD2345', issued_at: 5 }],
  });
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(res.body.ok, true);
  assert.equal(res.body.payload, '抽奖号 A-17');
});

test('D1 挂了 → unavailable（200，不 5xx）', async () => {
  const db = fakeDb({ fail: true });
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, false);
});
