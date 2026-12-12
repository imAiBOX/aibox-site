// 邀请码 / 激活码（站点侧）离线测试：码格式、归一化、三个状态机、限速、三个接口的 fail-quiet 行为。
//
// 不连真实 D1：`fakeDb` 只实现本模块真正用到的那几条 SQL（按语句前缀分派），
// 这样「判定」和「SQL 的形状」可以一起被复算，而不需要 wrangler。
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CODE_ALPHABET,
  CODE_LENGTH,
  RATE_DEVICE_PER_HOUR,
  RATE_IP_PER_HOUR,
  decideActivate,
  decideRestore,
  decideVerify,
  hourBucket,
  isRateLimited,
  isValidCode,
  normalizeCode,
  normalizeDeviceHash,
  parseActivateRequest,
  parseRestoreRequest,
  parseVerifyRequest,
  rateKeys,
} from '../_lib/license.ts';
import { isCodeExpired } from '../_lib/license.ts';
import { onRequest as activate } from '../api/license/activate.ts';
import { onRequest as restore } from '../api/license/restore.ts';
import { onRequest as verify } from '../api/license/verify.ts';

const HASH_A = 'a'.repeat(64);
const HASH_B = 'b'.repeat(64);

// 令牌签名密钥：每次跑测试现生成（**没有**任何固定私钥出现在仓库里）。
const TEST_SEED = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');

// ---------------------------------------------------------------- 假 D1

function norm(sql) {
  return sql.replace(/\s+/g, ' ').trim();
}

function fakeDb({ codes = [], devices = [], fail = false } = {}) {
  const codeRows = new Map(codes.map((c) => [c.code, { activated_at: 0, updated_at: 0, revoked_at: 0, ...c }]));
  const deviceRows = new Map(devices.map((d) => [d.device_hash, { activated_at: 0, ...d }]));
  const rate = new Map();
  const log = [];

  return {
    codeRows,
    deviceRows,
    rate,
    log,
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
          if (/FROM license_codes/.test(q)) return codeRows.get(params[0]) ?? null;
          if (/FROM license_devices/.test(q)) return deviceRows.get(params[0]) ?? null;
          return null;
        },
        async run() {
          log.push(q);
          if (fail) throw new Error('d1 down');
          if (/^UPDATE license_codes SET status = 'active'/.test(q)) {
            const [deviceHash, activatedAt, updatedAt, code] = params;
            const row = codeRows.get(code);
            if (!row || row.status !== 'unused') return { meta: { changes: 0 } };
            Object.assign(row, { status: 'active', device_hash: deviceHash, activated_at: activatedAt, updated_at: updatedAt });
            return { meta: { changes: 1 } };
          }
          if (/^INSERT INTO license_devices/.test(q)) {
            const [deviceHash, code, os, appVersion, activatedAt, lastSeenAt] = params;
            const row = deviceRows.get(deviceHash);
            if (row && row.code !== code) return { meta: { changes: 0 } };
            deviceRows.set(deviceHash, { device_hash: deviceHash, code, os, app_version: appVersion, activated_at: activatedAt, last_seen_at: lastSeenAt });
            return { meta: { changes: 1 } };
          }
          if (/^UPDATE license_codes SET status = 'unused'/.test(q)) {
            const [, code, deviceHash] = params;
            const row = codeRows.get(code);
            if (!row || row.device_hash !== deviceHash) return { meta: { changes: 0 } };
            Object.assign(row, { status: 'unused', device_hash: '', activated_at: 0 });
            return { meta: { changes: 1 } };
          }
          return { meta: { changes: 1 } };
        },
      });
      return {
        bind(...params) {
          return stmt(params);
        },
        ...stmt([]),
      };
    },
  };
}

function post(path, body, headers = {}) {
  return new Request(`https://aibox.im${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function call(handler, request, db) {
  const res = await handler({ request, env: { TELEMETRY_DB: db, LICENSE_SIGNING_KEY: TEST_SEED } });
  return { status: res.status, headers: res.headers, body: await res.json() };
}

const CODE = 'ABCD2345';

// ---------------------------------------------------------------- 码

test('32 符号表：24 字母 + 8 数字，且不含 O I 0 1', () => {
  assert.equal(CODE_ALPHABET.length, 32);
  assert.equal(new Set(CODE_ALPHABET).size, 32, '字符表不能有重复');
  assert.equal(CODE_LENGTH, 8);
  for (const bad of ['O', 'I', '0', '1']) assert.ok(!CODE_ALPHABET.includes(bad), `字符表不能含 ${bad}`);
  for (const ch of 'ABCDEFGHJKLMNPQRSTUVWXYZ') assert.ok(CODE_ALPHABET.includes(ch), `缺字母 ${ch}`);
  for (const ch of '23456789') assert.ok(CODE_ALPHABET.includes(ch), `缺数字 ${ch}`);
});

test('归一化：转大写、去掉空白与连字符（不猜 O/0、I/1）', () => {
  assert.equal(normalizeCode('abcd-efgh'), 'ABCDEFGH');
  assert.equal(normalizeCode('  abcd 2345 '), 'ABCD2345');
  assert.equal(normalizeCode('abcd\u30002345'), 'ABCD2345');
  assert.equal(normalizeCode('ABCD0EFG'), 'ABCD0EFG'); // 只归一化，不做替换
  assert.equal(normalizeCode(123), '');
  assert.equal(normalizeCode('x'.repeat(80)), '');
});

test('非法码：含有 O I 0 1 / 长度不对 / 非字符串 一律 false', () => {
  assert.ok(isValidCode('ABCD2345'));
  assert.ok(isValidCode('abcd 2345'));
  for (const bad of ['ABCD0EFG', 'ABCDOEFG', 'ABCD1EFG', 'ABCDIEFG', 'ABCD234', 'ABCD23456', '', null, undefined, 42, 'ABCD2345!']) {
    assert.ok(!isValidCode(bad), `应判非法：${String(bad)}`);
  }
});

test('设备哈希：只认 64 位十六进制，大小写归一', () => {
  assert.equal(normalizeDeviceHash(HASH_A.toUpperCase()), HASH_A);
  for (const bad of ['abc', 'z'.repeat(64), '', null, 12]) assert.equal(normalizeDeviceHash(bad), '');
});

// ---------------------------------------------------------------- 请求体

test('activate 请求体：形状错 bad-request，码非法 invalid-code', () => {
  assert.equal(parseActivateRequest(null).reason, 'bad-request');
  assert.equal(parseActivateRequest({ code: CODE }).reason, 'bad-request');
  assert.equal(parseActivateRequest({ code: CODE, deviceHash: 'short' }).reason, 'bad-request');
  assert.equal(parseActivateRequest({ code: 'ABCD0EFG', deviceHash: HASH_A }).reason, 'invalid-code');
  const ok = parseActivateRequest({ code: 'abcd-2345', deviceHash: HASH_A, os: 'macos\n', appVersion: 'v0.1.59' });
  assert.equal(ok.ok, true);
  assert.equal(ok.value.code, CODE);
  assert.equal(ok.value.os, 'macos', '控制字符要被清掉（值会进后台表格与 CSV）');
});

test('restore / verify 请求体：形状错 bad-request；verify 遇到非法码回 not-found', () => {
  assert.equal(parseRestoreRequest({}).reason, 'bad-request');
  assert.equal(parseRestoreRequest({ deviceHash: HASH_A }).ok, true);
  assert.equal(parseVerifyRequest({ code: 'ABCD0EFG', deviceHash: HASH_A }).reason, 'not-found');
  assert.equal(parseVerifyRequest({ code: CODE, deviceHash: HASH_A }).ok, true);
});

// ---------------------------------------------------------------- 状态机

const codeRow = (over = {}) => ({ code: CODE, status: 'unused', device_hash: '', activated_at: 0, ...over });
const deviceRow = (over = {}) => ({ device_hash: HASH_A, code: CODE, activated_at: 0, ...over });

test('激活状态机：unused + 本设备未绑定 → 激活', () => {
  assert.deepEqual(decideActivate(codeRow(), null, HASH_A), { action: 'activate' });
  // 设备行指向同一个码（上次写到一半重试）仍可激活
  assert.deepEqual(decideActivate(codeRow(), deviceRow(), HASH_A), { action: 'activate' });
});

test('激活状态机：同码同设备幂等成功（重装后重试不能报错）', () => {
  const decision = decideActivate(codeRow({ status: 'active', device_hash: HASH_A, activated_at: 1700 }), deviceRow(), HASH_A);
  assert.deepEqual(decision, { action: 'idempotent', activatedAt: 1700 });
  // 设备行被人工清掉、码仍绑着这台机器 → 也是幂等（否则用户只能找客服）
  assert.deepEqual(decideActivate(codeRow({ status: 'active', device_hash: HASH_A, activated_at: 5 }), null, HASH_A), {
    action: 'idempotent',
    activatedAt: 5,
  });
});

test('激活状态机：已用被拒、吊销被拒且吊销优先、设备已激活被拒、码不存在被拒', () => {
  assert.deepEqual(decideActivate(codeRow({ status: 'active', device_hash: HASH_B, activated_at: 1 }), null, HASH_A), {
    action: 'reject',
    reason: 'code-used',
  });
  assert.deepEqual(decideActivate(codeRow({ status: 'revoked' }), null, HASH_A), { action: 'reject', reason: 'revoked' });
  // 吊销优先于「已使用」：运营的明确动作要给用户正确答案
  assert.deepEqual(decideActivate(codeRow({ status: 'revoked', device_hash: HASH_B }), null, HASH_A), {
    action: 'reject',
    reason: 'revoked',
  });
  assert.deepEqual(decideActivate(codeRow(), deviceRow({ code: 'ZZZZ2345' }), HASH_A), {
    action: 'reject',
    reason: 'device-already-active',
  });
  assert.deepEqual(decideActivate(null, null, HASH_A), { action: 'reject', reason: 'invalid-code' });
});

test('恢复状态机：无绑定 not-bound、吊销 revoked、正常回码与激活时间', () => {
  assert.deepEqual(decideRestore(null, null), { action: 'reject', reason: 'not-bound' });
  assert.deepEqual(decideRestore(deviceRow(), null), { action: 'reject', reason: 'not-bound' });
  assert.deepEqual(decideRestore(deviceRow(), codeRow({ status: 'revoked' })), { action: 'reject', reason: 'revoked' });
  assert.deepEqual(decideRestore(deviceRow({ activated_at: 42 }), codeRow({ status: 'active', activated_at: 99 })), {
    action: 'restore',
    code: CODE,
    activatedAt: 99,
  });
});

test('校验状态机：吊销 revoked、绑定不符 mismatch、never-used mismatch、不存在 not-found', () => {
  assert.deepEqual(decideVerify(null, HASH_A), { ok: false, reason: 'not-found' });
  assert.deepEqual(decideVerify(codeRow({ status: 'revoked' }), HASH_A), { ok: false, reason: 'revoked' });
  assert.deepEqual(decideVerify(codeRow({ status: 'active', device_hash: HASH_B }), HASH_A), { ok: false, reason: 'mismatch' });
  assert.deepEqual(decideVerify(codeRow({ status: 'unused' }), HASH_A), { ok: false, reason: 'mismatch' });
  assert.deepEqual(decideVerify(codeRow({ status: 'active', device_hash: HASH_A }), HASH_A), { ok: true });
});

// ---------------------------------------------------------------- 限速

test('限速：小时桶、超限判定、设备键取哈希前 16 位', () => {
  assert.equal(hourBucket(0), 0);
  assert.equal(hourBucket(3_600_000 - 1), 0);
  assert.equal(hourBucket(3_600_000), 1);
  assert.equal(isRateLimited(RATE_DEVICE_PER_HOUR, RATE_DEVICE_PER_HOUR), false, '恰好用满不算超限');
  assert.equal(isRateLimited(RATE_DEVICE_PER_HOUR + 1, RATE_DEVICE_PER_HOUR), true);
  assert.equal(isRateLimited(undefined, 10), false);
  const keys = rateKeys(HASH_A, '0123456789abcdef');
  assert.deepEqual(keys.map((k) => k.key), ['a:aaaaaaaaaaaaaaaa', 'ip:0123456789abcdef']);
  assert.deepEqual(keys.map((k) => k.limit), [RATE_DEVICE_PER_HOUR, RATE_IP_PER_HOUR]);
});

// ---------------------------------------------------------------- 接口

test('activate：新码激活成功并落库（码置 active + 设备行）', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'unused' }] });
  const res = await call(activate, post('/api/license/activate', { code: 'abcd-2345', deviceHash: HASH_A, os: 'windows', appVersion: '0.1.59' }), db);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.body.ok, true);
  assert.equal(res.body.code, CODE);
  assert.equal(db.codeRows.get(CODE).status, 'active');
  assert.equal(db.codeRows.get(CODE).device_hash, HASH_A);
  assert.equal(db.deviceRows.get(HASH_A).code, CODE);
  assert.equal(db.deviceRows.get(HASH_A).os, 'windows');
});

test('activate：同码同设备再来一次 = 幂等成功，且不再写码/设备', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'unused' }] });
  await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  const writes = db.log.length;
  const second = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  assert.equal(second.body.ok, true);
  assert.equal(db.log.length, writes, '幂等路径不该再写码或设备行');
});

test('activate：已被别的设备用掉 → code-used；吊销 → revoked；设备已绑别的码 → device-already-active', async () => {
  const other = fakeDb({ codes: [{ code: CODE, status: 'active', device_hash: HASH_B }] });
  assert.equal((await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), other)).body.reason, 'code-used');

  const revoked = fakeDb({ codes: [{ code: CODE, status: 'revoked' }] });
  assert.equal((await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), revoked)).body.reason, 'revoked');

  const busy = fakeDb({
    codes: [{ code: CODE, status: 'unused' }],
    devices: [{ device_hash: HASH_A, code: 'ZZZZ2345' }],
  });
  assert.equal((await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), busy)).body.reason, 'device-already-active');
});

test('activate：请求非法/超限请求体一律 200 + bad-request（绝不 5xx）', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'unused' }] });
  const bad = await call(activate, post('/api/license/activate', 'not json'), db);
  assert.equal(bad.status, 200);
  assert.equal(bad.body.reason, 'bad-request');
  const huge = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A, os: 'x'.repeat(4000) }), db);
  assert.equal(huge.status, 200);
  assert.equal(huge.body.reason, 'bad-request');
});

test('activate：同设备超 10 次/小时 → rate-limited（且不落码）', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'revoked' }] });
  let last;
  for (let i = 0; i < RATE_DEVICE_PER_HOUR + 1; i += 1) {
    last = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  }
  assert.equal(last.status, 200);
  assert.equal(last.body.reason, 'rate-limited');
});

test('activate：D1 故障 / 未绑定库 → unavailable，仍是 200', async () => {
  const broken = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), fakeDb({ fail: true }));
  assert.equal(broken.status, 200);
  assert.equal(broken.body.reason, 'unavailable');
  const noDb = await activate({ request: post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), env: {} });
  assert.equal(noDb.status, 200);
  assert.equal((await noDb.json()).reason, 'unavailable');
});

test('activate：非 POST 回 405 带 reason（客户端不会把它当网络故障重试）', async () => {
  const res = await activate({ request: new Request('https://aibox.im/api/license/activate'), env: { TELEMETRY_DB: fakeDb() } });
  assert.equal(res.status, 405);
  assert.equal((await res.json()).reason, 'bad-request');
});

test('restore：未绑定 → not-bound；吊销 → revoked；正常回码且不写库', async () => {
  const empty = fakeDb();
  assert.equal((await call(restore, post('/api/license/restore', { deviceHash: HASH_A }), empty)).body.reason, 'not-bound');

  const revoked = fakeDb({
    codes: [{ code: CODE, status: 'revoked' }],
    devices: [{ device_hash: HASH_A, code: CODE }],
  });
  assert.equal((await call(restore, post('/api/license/restore', { deviceHash: HASH_A }), revoked)).body.reason, 'revoked');

  const ok = fakeDb({
    codes: [{ code: CODE, status: 'active', device_hash: HASH_A, activated_at: 1700 }],
    devices: [{ device_hash: HASH_A, code: CODE }],
  });
  const res = await call(restore, post('/api/license/restore', { deviceHash: HASH_A }), ok);
  assert.deepEqual(
    { ok: res.body.ok, code: res.body.code, activatedAt: res.body.activatedAt },
    { ok: true, code: CODE, activatedAt: 1700 },
  );
  // 2026-12-12 起成功体必须带服务端签名的令牌（本地文件不再是凭证）
  assert.match(res.body.token, /^ablt1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  assert.ok(res.body.expiresAt > Date.now());
  assert.deepEqual(ok.log, [], '恢复是只读接口，不该写库');
});

test('verify：active / revoked / mismatch / not-found，且只读', async () => {
  const active = fakeDb({ codes: [{ code: CODE, status: 'active', device_hash: HASH_A }] });
  const ok = await call(verify, post('/api/license/verify', { code: CODE, deviceHash: HASH_A }), active);
  assert.equal(ok.body.ok, true);
  assert.equal(ok.body.status, 'active');
  assert.match(ok.body.token, /^ablt1\./, 'verify 每次都重新签发（滚动续期）');
  // 滚动续期 = 每次签发都是「此刻 + 30 天」，不是回同一张旧票
  const ttlMs = ok.body.expiresAt - Date.now();
  assert.ok(ttlMs > 29.9 * 86400_000 && ttlMs <= 30 * 86400_000, `expiresAt 应约等于 now+30 天，实得 ${ttlMs}`);
  assert.deepEqual(active.log, [], '校验是只读接口');

  const revoked = fakeDb({ codes: [{ code: CODE, status: 'revoked', device_hash: HASH_A }] });
  assert.equal((await call(verify, post('/api/license/verify', { code: CODE, deviceHash: HASH_A }), revoked)).body.reason, 'revoked');

  const mismatch = fakeDb({ codes: [{ code: CODE, status: 'active', device_hash: HASH_B }] });
  assert.equal((await call(verify, post('/api/license/verify', { code: CODE, deviceHash: HASH_A }), mismatch)).body.reason, 'mismatch');

  const missing = fakeDb();
  assert.equal((await call(verify, post('/api/license/verify', { code: CODE, deviceHash: HASH_A }), missing)).body.reason, 'not-found');
});

test('并发抢同一个码：只有第一个 changes=1 的能成功，第二个回 code-used', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'unused' }] });
  const first = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  const second = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_B }), db);
  assert.equal(first.body.ok, true);
  assert.equal(second.body.reason, 'code-used');
  assert.equal(db.deviceRows.size, 1, '第二个设备不该留下绑定行');
});

test('并发写设备行被拒：码被补偿回 unused（不留下「被占用但没绑定」的死码）', async () => {
  // 构造竞态：判定时设备行不存在（所以判定允许激活），但在写设备行之前别的码占了这台设备
  const db = fakeDb({ codes: [{ code: CODE, status: 'unused' }] });
  const realPrepare = db.prepare.bind(db);
  db.prepare = (sql) => {
    if (/^INSERT INTO license_devices/.test(norm(sql))) {
      db.deviceRows.set(HASH_A, { device_hash: HASH_A, code: 'ZZZZ2345', activated_at: 1 });
    }
    return realPrepare(sql);
  };
  const res = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  assert.equal(res.body.reason, 'device-already-active');
  assert.equal(db.codeRows.get(CODE).status, 'unused', '写设备失败必须把码退回未使用');
  assert.equal(db.codeRows.get(CODE).device_hash, '');
});

// ---------------------------------------------------------------- 附加文本（payload）
//
// payload 是「这条码送了什么」的展示文本（抽奖号之类），每个码不同、运营事后填。
// 它**不进签名令牌**：令牌 30 天滚动，若把内容签进去，运营改文本就得等用户换票。

test('activate：把码上的附加文本一起回给客户端', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'unused', payload: '抽奖码 0001' }] });
  const res = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.payload, '抽奖码 0001');
});

test('activate：码上没有附加文本时回空串（不是 undefined / null）', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'unused' }] });
  const res = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  assert.equal(res.body.payload, '', '没有内容也要有字段：客户端少一个分支');
});

test('activate：幂等重复激活同样带附加文本（重装后重试不能丢内容）', async () => {
  const db = fakeDb({ codes: [{ code: CODE, status: 'active', device_hash: HASH_A, activated_at: 123, payload: '抽奖码 0002' }] });
  const res = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A }), db);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.payload, '抽奖码 0002');
});

test('restore：免码恢复也带附加文本', async () => {
  const db = fakeDb({
    codes: [{ code: CODE, status: 'active', device_hash: HASH_A, activated_at: 5, payload: '抽奖码 0003' }],
    devices: [{ device_hash: HASH_A, code: CODE, activated_at: 5 }],
  });
  const res = await call(restore, post('/api/license/restore', { deviceHash: HASH_A }), db);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.payload, '抽奖码 0003');
});

test('verify：回的是库里当前文本（运营事后改内容，用户联网就能看到新版）', async () => {
  const db = fakeDb({
    codes: [{ code: CODE, status: 'active', device_hash: HASH_A, activated_at: 5, payload: '旧文本' }],
    devices: [{ device_hash: HASH_A, code: CODE, activated_at: 5 }],
  });
  const first = await call(verify, post('/api/license/verify', { code: CODE, deviceHash: HASH_A }), db);
  assert.equal(first.body.payload, '旧文本');

  db.codeRows.get(CODE).payload = '新文本';
  const second = await call(verify, post('/api/license/verify', { code: CODE, deviceHash: HASH_A }), db);
  assert.equal(second.body.payload, '新文本', '内容不能跟着令牌缓存到 30 天后才更新');
});

// ---------------------------------------------------------------- 码到期时间

test('isCodeExpired：0 = 不限期；到点即过期（服务端唯一裁判）', () => {
  assert.equal(isCodeExpired({ code: 'X', status: 'active', device_hash: '', activated_at: 0 }, 1_800_000_000_000), false);
  assert.equal(
    isCodeExpired({ code: 'X', status: 'active', device_hash: '', activated_at: 0, expires_at: 0 }, 1_800_000_000_000),
    false,
    '0 是「不限期」，不是 1970 年就过期',
  );
  assert.equal(
    isCodeExpired({ code: 'X', status: 'active', device_hash: '', activated_at: 0, expires_at: 1_800_000_000_000 }, 1_800_000_000_000),
    true,
    '边界：正好到点就算过期',
  );
  assert.equal(
    isCodeExpired({ code: 'X', status: 'active', device_hash: '', activated_at: 0, expires_at: 1_900_000_000_000 }, 1_800_000_000_000),
    false,
  );
  // 缺字段/脏数据当作不限期（旧库没有这一列）
  assert.equal(isCodeExpired(null, 1), false);
  assert.equal(isCodeExpired({ code: 'X', status: 'active', device_hash: '', activated_at: 0, expires_at: 'oops' }, 1), false);
});

test('activate：过了到期的码按「码无效」拒，且不写绑定', async () => {
  const db = fakeDb({
    codes: [
      {
        code: CODE,
        status: 'unused',
        device_hash: '',
        activated_at: 0,
        expires_at: Date.now() - 60_000,
      },
    ],
  });
  const res = await call(activate, post('/api/license/activate', { code: CODE, deviceHash: HASH_A, os: 'macos', appVersion: '1.0' }), db);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.reason, 'expired');
  assert.equal(db.codeRows.get(CODE).status, 'unused', '被拒的码不许被改成 active');
});
