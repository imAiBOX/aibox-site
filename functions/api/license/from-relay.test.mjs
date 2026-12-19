// `POST /api/license/from-relay`：兑换码（摘要证明）→ 授权的领取路径。
//
// 2026-12-19 安全加固后：
// - 只认运维导入的 `relay_redeem_codes` 摘要绑定（不再信任可匿名上报的 `relay_devices`）；
// - 一台设备一张，同指纹幂等，换指纹拒；失败不留下「领了一半」的行；
// - 传输只有 SHA-256 摘要，没有任何明文兑换码 / 上游 device_token。
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { onRequest as fromRelay } from './from-relay.ts';
import { deviceHmac } from '../../_lib/relay-config.ts';
import { resetLicenseConfigCache } from '../../_lib/license-config.ts';

const ENC_KEY = 'cfg-enc-test-key';
const ID_KEY = 'relay-id-key-for-tests';
const TEST_SEED = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
const HASH = 'a'.repeat(64);
const OTHER_HASH = 'b'.repeat(64);
const DEVICE_ID = '3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f';
const PROOF = crypto.createHash('sha256').update('ABXTEST1234567890ABCDEFGH').digest('hex');

const norm = (sql) => sql.replace(/\s+/g, ' ').trim();

/** 只覆盖本接口用到的语句（其余返回空，让失败显眼而不是静默通过）。 */
function fakeDb({
  codes = [],
  devices = [],
  proofs = [{ code_hash: PROOF, device_hmac: '' }],
  claims = [],
  config = [],
  fail = false,
} = {}) {
  const codeRows = new Map(
    codes.map((c) => [c.code, { activated_at: 0, revoked_at: 0, payload: '', expires_at: 0, ...c }]),
  );
  const deviceRows = new Map(devices.map((d) => [d.device_hash, { activated_at: 0, ...d }]));
  const proofRows = new Map(proofs.map((p) => [p.code_hash, { device_hmac: '', claimed_at: 0, ...p }]));
  const claimRows = new Map(claims.map((c) => [c.device_hmac, { issued_at: 0, ...c }]));
  const rate = new Map();

  return {
    codeRows,
    deviceRows,
    proofRows,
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
          if (/^SELECT device_hmac, batch FROM relay_redeem_codes WHERE code_hash = \?$/.test(q)) {
            const row = proofRows.get(params[0]);
            return row ? { device_hmac: row.device_hmac, batch: row.batch ?? '' } : null;
          }
          if (/^SELECT COUNT\(\*\) AS n FROM relay_redeem_codes WHERE batch = \? AND device_hmac = \? AND code_hash <> \?$/.test(q)) {
            const [batch, hmac, proof] = params;
            let n = 0;
            for (const [hash, row] of proofRows) {
              if (hash !== proof && (row.batch ?? '') === batch && row.device_hmac === hmac) n += 1;
            }
            return { n };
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
          if (/^SELECT key, value FROM license_config/.test(q)) {
            return { results: config };
          }
          if (/^SELECT code FROM license_codes WHERE code IN/.test(q)) {
            return { results: params.filter((c) => codeRows.has(c)).map((c) => ({ code: c })) };
          }
          return { results: [] };
        },
        async run() {
          if (fail) throw new Error('d1 down');
          if (/^UPDATE relay_redeem_codes SET device_hmac/.test(q)) {
            const [hmac, , proof, limit, batch] = params;
            const row = proofRows.get(proof);
            if (!row || row.device_hmac) return { meta: { changes: 0 } };
            if (limit > 0) {
              let n = 0;
              for (const [hash, other] of proofRows) {
                if (hash !== proof && (other.batch ?? '') === batch && other.device_hmac === hmac) n += 1;
              }
              if (n >= limit) return { meta: { changes: 0 } };
            }
            row.device_hmac = hmac;
            row.claimed_at = params[1];
            return { meta: { changes: 1 } };
          }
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
  const withProof =
    body && typeof body === 'object' && !Array.isArray(body) && !('codeProof' in body)
      ? { codeProof: PROOF, ...body }
      : body;
  const res = await fromRelay({ request: post(withProof), env: env(db, over) });
  return { status: res.status, body: await res.json() };
};

const hmacOf = (deviceId = DEVICE_ID, key = ID_KEY) => deviceHmac(deviceId, key);

test('请求体：deviceId 必须 UUIDv4、deviceHash 必须 64 位 hex；非 POST 405', async () => {
  const db = fakeDb();
  for (const bad of [null, 'nope', {}, { deviceId: 'x', deviceHash: HASH }, { deviceId: DEVICE_ID, deviceHash: 'zz' }]) {
    const res = await call(db, bad);
    assert.equal(res.status, 200);
    assert.equal(res.body.reason, 'bad-request', JSON.stringify(bad));
  }
  const wrongMethod = await fromRelay({ request: new Request('https://aibox.im/api/license/from-relay'), env: env(db) });
  assert.equal(wrongMethod.status, 405);
});

test('P0 回归：没有 codeProof（即使 relay_devices 有 active 行）一律 not-bound，不铸码', async () => {
  const db = fakeDb();
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH, codeProof: '' });
  assert.equal(res.body.ok, false);
  assert.equal(res.body.reason, 'not-bound');
  assert.equal(db.codeRows.size, 0);
  assert.equal(db.claimRows.size, 0);
});

test('没配 RELAY_ID_KEY → unavailable（算不出设备归属就别发授权）', async () => {
  const db = fakeDb();
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH }, { RELAY_ID_KEY: '' });
  assert.equal(res.body.reason, 'unavailable');
});

test('摘要未导入 → not-bound；摘要已绑到别的设备 → not-bound；一个码不铸两张票', async () => {
  const noProof = await call(fakeDb({ proofs: [] }), { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(noProof.body.reason, 'not-bound');
  assert.equal(noProof.body.ok, false);

  const hmacOther = await hmacOf('11111111-1111-4111-8111-111111111111');
  const db = fakeDb({ proofs: [{ code_hash: PROOF, device_hmac: hmacOther }] });
  const used = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(used.body.reason, 'not-bound');
  assert.equal(db.codeRows.size, 0);
});

test('首次领取：绑定摘要、铸一个 batch=relay 的码、绑定设备、写 claim、回令牌', async () => {
  const db = fakeDb();
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH, os: 'macos', appVersion: '0.1.83' });
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'active');
  assert.match(res.body.code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  assert.match(res.body.token, /^ablt1\./);
  assert.equal(res.body.deviceHashPrefix, HASH.slice(0, 8));
  assert.equal(db.proofRows.get(PROOF).device_hmac, await hmacOf(), '摘要要绑定到本设备 HMAC');

  const code = db.codeRows.get(res.body.code);
  assert.equal(code.batch, 'relay');
  assert.equal(code.status, 'active');
  assert.equal(code.device_hash, HASH);
  assert.equal(db.deviceRows.get(HASH).code, res.body.code);
  assert.equal(db.claimRows.get(await hmacOf()).code, res.body.code);
});

test('重复领取（同设备同指纹同摘要）→ 幂等：同一张码，不再铸新码', async () => {
  const db = fakeDb();
  const first = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(first.body.ok, true);
  const minted = db.codeRows.size;
  const again = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(again.body.ok, true);
  assert.equal(again.body.code, first.body.code);
  assert.equal(db.codeRows.size, minted);
  assert.equal(db.claimRows.size, 1);
});

test('同一台兑换设备换了指纹 → device-already-active，不给第二张授权', async () => {
  const db = fakeDb();
  await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  const other = await call(db, { deviceId: DEVICE_ID, deviceHash: OTHER_HASH });
  assert.equal(other.body.ok, false);
  assert.equal(other.body.reason, 'device-already-active');
  assert.equal(db.claimRows.size, 1);
  assert.equal(db.deviceRows.has(OTHER_HASH), false);
  const mine = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(mine.body.ok, true);
});

test('已有 claim 但码被删/换绑 → unavailable（不假装成功、不悄悄重铸）', async () => {
  const hmac = await hmacOf();
  const gone = fakeDb({
    proofs: [{ code_hash: PROOF, device_hmac: hmac }],
    claims: [{ device_hmac: hmac, device_hash: HASH, code: 'ZZZZ2345', issued_at: 1 }],
  });
  const res = await call(gone, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(res.body.reason, 'unavailable');
  assert.equal(gone.codeRows.size, 0);
});

test('claim 已存在但绑的是别的指纹 → device-already-active', async () => {
  const hmac = await hmacOf();
  const db = fakeDb({
    proofs: [{ code_hash: PROOF, device_hmac: hmac }],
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
    proofs: [{ code_hash: PROOF, device_hmac: hmac }],
    codes: [{ code: 'BBBB2345', status: 'active', device_hash: HASH }],
    devices: [{ device_hash: HASH, code: 'BBBB2345' }],
  });
  const res = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH });
  assert.equal(res.body.ok, false);
  assert.equal(res.body.reason, 'device-already-active');
  assert.equal(db.claimRows.size, 0);
  assert.equal(db.codeRows.size, 1);
  assert.equal(db.codeRows.has('BBBB2345'), true);
});

test('码过期后不再续票（expired），与激活路径同一口径', async () => {
  const hmac = await hmacOf();
  const db = fakeDb({
    proofs: [{ code_hash: PROOF, device_hmac: hmac }],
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
    proofs: [{ code_hash: PROOF, device_hmac: hmac }],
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


test('最低版本闸门：低于后台 app.min_version 的客户端 from-relay 回 update-required，不绑定不铸码', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({
    proofs: [{ code_hash: PROOF, device_hmac: '' }],
    config: [{ key: 'app.min_version', value: '0.1.84' }],
  });
  const old = await call(db, {
    deviceId: DEVICE_ID,
    deviceHash: HASH,
    os: 'macos',
    appVersion: '0.1.83',
    codeProof: PROOF,
  });
  assert.equal(old.status, 200);
  assert.deepEqual(old.body, { ok: false, reason: 'update-required' });
  assert.equal(db.proofRows.get(PROOF).device_hmac, '', '版本不足不得绑定兑换码');
  assert.equal(db.claimRows.size, 0);
  assert.equal(db.codeRows.size, 0);
  // 缺少 appVersion 的旧客户端同样被拒（默认 minVersion 为空时不影响任何人）
  const noVersion = await call(db, { deviceId: DEVICE_ID, deviceHash: HASH, codeProof: PROOF });
  assert.equal(noVersion.body.reason, 'update-required');
  // 达到最低版本：不再被版本闸门拦（进入正常 proof 校验，本次 proof 仍未绑定 → not-bound）
  const okVer = await call(db, {
    deviceId: DEVICE_ID,
    deviceHash: HASH,
    appVersion: '0.1.84',
    codeProof: PROOF,
  });
  assert.equal(okVer.body.ok, true, '达到最低版本后正常领取授权');
});
