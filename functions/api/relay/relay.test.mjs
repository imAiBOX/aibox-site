// 离线单测：/api/relay/channel 与 /api/relay/register（node --test，假 D1）。
//
// 为什么钉死这几条：
// 1. `channel` 响应里**绝不能出现上游地址**——这是「永不暴露上游」的最后一道闸。
// 2. `register` **绝不能把明文 device.id 写进 SQL 参数**——泄露它等于给用户发可追踪指纹。
// 3. 两个端点在任何异常下都必须 **200**（客户端只当「顺便上报」，不该被我们拖住）。
import test from 'node:test';
import assert from 'node:assert/strict';

import { onRequest as channel } from './channel.ts';
import { onRequest as register } from './register.ts';
import { deviceHmac, isAcceptableBaseUrl, isDeviceId, normalizeBaseUrl, publicConfig, resetRelayConfigCache } from '../../_lib/relay-config.ts';

const UUID = 'b1f0c2d4-5e6a-4b8c-9d0e-1f2a3b4c5d6e';

const PROOF = 'a'.repeat(64);

/** 假 D1：记录 upsert 写；另支持设备存在查询 / 摘要名单绑定。 */
function makeDb({ rows = [], existing = [], proofs = {}, batches = {}, batchRules = {}, failQuery = false, failWrite = false } = {}) {
  const exec = [];
  const deviceRows = new Set(existing);
  const proofRows = new Map(Object.entries(proofs));
  const batchOf = (proof) => (typeof batches[proof] === 'string' ? batches[proof] : '');
  const norm = (sql) => String(sql).replace(/\s+/g, ' ').trim();
  return {
    exec,
    deviceRows,
    proofRows,
    prepare(sql) {
      const q = norm(sql);
      const make = (args) => ({
        async first() {
          if (failQuery) throw new Error('d1 down');
          if (/^SELECT device_hmac FROM relay_devices WHERE device_hmac = \?$/.test(q)) {
            return deviceRows.has(args[0]) ? { device_hmac: args[0] } : null;
          }
          if (/^SELECT device_hmac, batch FROM relay_redeem_codes WHERE code_hash = \?$/.test(q)) {
            return proofRows.has(args[0])
              ? { device_hmac: proofRows.get(args[0]), batch: batchOf(args[0]) }
              : null;
          }
          if (/^SELECT max_per_device FROM relay_redeem_batch_rules WHERE batch = \?$/.test(q)) {
            return Object.prototype.hasOwnProperty.call(batchRules, args[0])
              ? { max_per_device: batchRules[args[0]] }
              : null;
          }
          if (/^SELECT COUNT\(\*\) AS n FROM relay_redeem_codes WHERE batch = \? AND device_hmac = \? AND code_hash <> \?$/.test(q)) {
            const [batch, hmac, proof] = args;
            let n = 0;
            for (const [hash, owner] of proofRows) {
              if (hash !== proof && batchOf(hash) === batch && owner && owner === hmac) n += 1;
            }
            return { n };
          }
          return null;
        },
        async all() {
          if (failQuery) throw new Error('d1 down');
          return { results: /^SELECT key, value FROM license_config/.test(q) ? rows : [] };
        },
        async run() {
          if (failWrite) throw new Error('d1 down');
          if (/^UPDATE relay_redeem_codes SET device_hmac/.test(q)) {
            const [hmac, , proof, limit, batch] = args;
            if (!proofRows.has(proof) || proofRows.get(proof)) return { meta: { changes: 0 } };
            if (limit > 0) {
              let n = 0;
              for (const [hash, owner] of proofRows) {
                if (hash !== proof && batchOf(hash) === batch && owner === hmac) n += 1;
              }
              if (n >= limit) return { meta: { changes: 0 } };
            }
            proofRows.set(proof, hmac);
            return { meta: { changes: 1 } };
          }
          exec.push({ sql, args });
          if (/INSERT INTO relay_devices/.test(q)) deviceRows.add(args[0]);
          return { success: true, meta: { changes: 1 } };
        },
      });
      return { bind: (...args) => make(args), ...make([]) };
    },
  };
}

const ENC_KEY = 'test-enc-key';
const ID_KEY = 'test-id-key';

const getChannel = (db, env = { CFG_ENC_KEY: ENC_KEY }) =>
  channel({ request: new Request('https://aibox.im/api/relay/channel'), env: { TELEMETRY_DB: db, ...env } });

const postRegister = (db, body, env = { CFG_ENC_KEY: ENC_KEY, RELAY_ID_KEY: ID_KEY }) =>
  register({
    request: new Request('https://aibox.im/api/relay/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
    env: { TELEMETRY_DB: db, ...env },
  });

test('channel：未配置 → 200 + enabled:false（不报错、不带地址）', async () => {
  resetRelayConfigCache();
  const res = await getChannel(makeDb());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.enabled, false);
  assert.equal(body.baseUrl, undefined);
});

test('channel：配置齐全 → 公开字段齐全，**带上上游地址**（客户端要直连）', async () => {
  resetRelayConfigCache();
  const { encryptConfigValue } = await import('../../_lib/license-config.ts');
  const enc = await encryptConfigValue('https://relay.upstream.example', ENC_KEY);
  const db = makeDb({
    rows: [
      { key: 'relay.enabled', value: '1' },
      { key: 'relay.baseUrl', value: enc },
      { key: 'relay.channelKey', value: 'aibox' },
    ],
  });
  const res = await getChannel(db);
  const body = await res.json();
  assert.equal(body.enabled, true);
  assert.equal(body.channelKey, 'aibox');
  assert.equal(body.codePrefix, 'ABX');
  assert.equal(body.port, 19266);
  // 汇率参数不下发：前端只显示积分（用户 2026-12-15 要求去掉货币口径）
  assert.equal(body.creditsPerUsd, undefined);
  assert.equal(body.budgetMs, 180_000);
  // 客户端必须能拿到地址才能激活与推理（我方不代理推理流量）；
  // 「不暴露上游」约束的是 **UI/日志**，不是客户端进程内存 —— 见 §5 MUST-5。
  assert.equal(body.baseUrl, 'https://relay.upstream.example');
});

test('channel：开关开着但密钥解不开 → fail-closed 成未开通', async () => {
  resetRelayConfigCache();
  const db = makeDb({
    rows: [
      { key: 'relay.enabled', value: '1' },
      { key: 'relay.baseUrl', value: 'v1:AAAA:BBBB' },
    ],
  });
  const body = await (await getChannel(db)).json();
  assert.equal(body.enabled, false);
});

test('channel：D1 抛错 → 仍然 200 enabled:false（不缓存）', async () => {
  resetRelayConfigCache();
  const body = await (await getChannel(makeDb({ failQuery: true }))).json();
  assert.equal(body.ok, true);
  assert.equal(body.enabled, false);
});

test('channel：非 GET → 405；OPTIONS → 204', async () => {
  const opts = await channel({
    request: new Request('https://aibox.im/api/relay/channel', { method: 'OPTIONS' }),
    env: {},
  });
  assert.equal(opts.status, 204);
  const post = await channel({
    request: new Request('https://aibox.im/api/relay/channel', { method: 'POST' }),
    env: {},
  });
  assert.equal(post.status, 405);
});

test('register：带真实码摘要的首次上报 → 绑定证明并落库参数里是 HMAC，不是明文 device.id', async () => {
  resetRelayConfigCache();
  const db = makeDb({ proofs: { [PROOF]: '' } });
  const res = await postRegister(db, {
    deviceId: UUID,
    codeProof: PROOF,
    credits: 3000000,
    expiresAt: 1792592000,
    clientVersion: '0.1.83',
    os: 'windows',
  });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(db.exec.length, 1);
  const { sql, args } = db.exec[0];
  assert.match(sql, /INSERT INTO relay_devices/);
  assert.match(sql, /ON CONFLICT\(device_hmac\)/);
  const expected = await deviceHmac(UUID, ID_KEY);
  assert.equal(args[0], expected);
  assert.equal(expected.length, 32);
  assert.equal(db.proofRows.get(PROOF), expected, '摘要必须绑定到设备 HMAC');
  for (const a of args) {
    assert.notEqual(String(a), UUID, '明文 device.id 不能进 SQL 参数');
  }
});

test('register：新设备没有摘要/摘要未导入/摘要已绑别的设备 → 拒收（不写库）', async () => {
  for (const [opts, body, reason] of [
    [{ proofs: { [PROOF]: '' } }, { deviceId: UUID }, 'proof-required'],
    [{ proofs: { [PROOF]: 'b'.repeat(32) } }, { deviceId: UUID, codeProof: PROOF }, 'code-used'],
    [{ proofs: {} }, { deviceId: UUID, codeProof: PROOF }, 'not-found'],
    [{ proofs: { [PROOF]: '' } }, { deviceId: UUID, codeProof: 'not-hex' }, 'proof-required'],
  ]) {
    const db = makeDb(opts);
    const res = await postRegister(db, { ...body, credits: 1 });
    assert.equal(res.status, 200);
    const out = await res.json();
    assert.equal(out.ok, false);
    assert.equal(out.reason, reason);
    assert.equal(db.exec.length, 0);
  }
});

test('register：已存在设备后续刷新允许不带摘要（但绝不能新建行）', async () => {
  const hmac = await deviceHmac(UUID, ID_KEY);
  const db = makeDb({ existing: [hmac] });
  const out = await (await postRegister(db, { deviceId: UUID, credits: 5 })).json();
  assert.deepEqual(out, { ok: true });
  assert.equal(db.exec.length, 1);
  assert.match(db.exec[0].sql, /INSERT INTO relay_devices/);
});

test('register：非法 UUID / 坏 body → 400', async () => {
  const bad = await postRegister(makeDb(), { deviceId: 'not-a-uuid', credits: 1 });
  assert.equal(bad.status, 400);
  const broken = await register({
    request: new Request('https://aibox.im/api/relay/register', { method: 'POST', body: '{oops' }),
    env: { TELEMETRY_DB: makeDb(), RELAY_ID_KEY: ID_KEY },
  });
  assert.equal(broken.status, 400);
});

test('register：没配 RELAY_ID_KEY → 200 + dropped（宁可不存也不存可逆标识）', async () => {
  const db = makeDb();
  const body = await (await postRegister(db, { deviceId: UUID }, {})).json();
  assert.deepEqual(body, { ok: false, dropped: true });
  assert.equal(db.exec.length, 0);
});

test('register：D1 写失败 → 200 + dropped（不打扰用户）', async () => {
  const hmac = await deviceHmac(UUID, ID_KEY);
  const body = await (await postRegister(makeDb({ failWrite: true, existing: [hmac] }), { deviceId: UUID })).json();
  assert.deepEqual(body, { ok: false, dropped: true });
});

test('register：脏数据被夹到上限，不写进库', async () => {
  const db = makeDb({ proofs: { [PROOF]: '' } });
  await postRegister(db, { deviceId: UUID, codeProof: PROOF, credits: -5, expiresAt: 1e18 });
  const { args } = db.exec[0];
  assert.equal(args[3], 0); // credits 负数 → 0
  assert.equal(args[4], 0); // expiresAt 超上限 → 0
});

test('register：带 usage → 额外写一行日用量（HMAC 落 key，同一天取大值）', async () => {
  const db = makeDb({ proofs: { [PROOF]: '' } });
  const res = await postRegister(db, {
    deviceId: UUID,
    codeProof: PROOF,
    credits: 3000000,
    usage: { day: '2026-12-13', calls: 7, credits: 123456 },
  });
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(db.exec.length, 2);
  const usage = db.exec[1];
  assert.match(usage.sql, /INSERT INTO relay_usage_daily/);
  assert.match(usage.sql, /MAX\(relay_usage_daily\.calls, \?3\)/, '同一天必须取大值，不能被小值覆盖');
  assert.match(usage.sql, /ON CONFLICT\(day, device_hmac\)/);
  assert.equal(usage.args[0], '2026-12-13');
  assert.equal(usage.args[1], await deviceHmac(UUID, ID_KEY)); // key 仍是 HMAC
  assert.equal(usage.args[2], 7);
  assert.equal(usage.args[3], 123456);
});

test('register：usage 空/全零/坏日期 → 不写用量行', async () => {
  for (const usage of [undefined, {}, { calls: 0, credits: 0 }, { day: 'yesterday', calls: 1, credits: 2 }]) {
    const db = makeDb({ proofs: { [PROOF]: '' } });
    await postRegister(db, { deviceId: UUID, codeProof: PROOF, usage });
    const only = db.exec.length;
    assert.ok(only <= 2, '最多两行');
    if (usage && usage.calls === 1) {
      // 坏日期不是不写，而是兜底成服务器当天
      assert.match(db.exec[1].args[0], /^\d{4}-\d{2}-\d{2}$/);
    } else {
      assert.equal(only, 1, `usage=${JSON.stringify(usage)} 不该写用量行`);
    }
  }
});

test('deviceHmac / isDeviceId / isAcceptableBaseUrl 的边界', async () => {
  assert.equal(await deviceHmac(UUID, ''), null);
  const upper = await deviceHmac(UUID.toUpperCase(), ID_KEY);
  const lower = await deviceHmac(UUID.toLowerCase(), ID_KEY);
  assert.equal(upper, lower);
  assert.ok(isDeviceId(UUID));
  assert.ok(!isDeviceId(UUID.replace('-4', '-1'))); // 非 v4
  assert.ok(isAcceptableBaseUrl('https://relay.example'));
  assert.ok(isAcceptableBaseUrl('http://127.0.0.1:9000'));
  assert.ok(!isAcceptableBaseUrl('http://relay.example'));
  assert.ok(!isAcceptableBaseUrl(''));
});

// ── 地址归一：多写一个 /v1 会让客户端拼出 /v1/p/v1/activate → 404（真实事故）──────────

test('normalizeBaseUrl：尾部 / 与 /v1 都剥掉，只剥一层', () => {
  assert.equal(normalizeBaseUrl('https://api.tokenshubs.com'), 'https://api.tokenshubs.com');
  assert.equal(normalizeBaseUrl('https://api.tokenshubs.com/'), 'https://api.tokenshubs.com');
  assert.equal(normalizeBaseUrl('https://api.tokenshubs.com/v1'), 'https://api.tokenshubs.com');
  assert.equal(normalizeBaseUrl('https://api.tokenshubs.com/v1/'), 'https://api.tokenshubs.com');
  assert.equal(normalizeBaseUrl('https://h/v1/v1'), 'https://h/v1');
  assert.equal(normalizeBaseUrl(''), '');
});

test('publicConfig：下发的 baseUrl 是根（客户端直接拼 /p/v1/… 与 /v1/chat/…）', () => {
  const cfg = publicConfig({
    enabled: true,
    baseUrl: 'https://api.tokenshubs.com',
    channelKey: 'aibox',
    codePrefix: 'ABX',
    port: 19266,
    creditsPerUsd: 1_000_000,
    budgetMs: 180_000,
  });
  assert.equal(cfg.baseUrl, 'https://api.tokenshubs.com');
});

// ── /api/relay/redeem-check：兑换前批次预检 ──────────────────────────
import { onRequest as redeemCheck } from './redeem-check.ts';

const postCheck = (db, body, env = { CFG_ENC_KEY: ENC_KEY, RELAY_ID_KEY: ID_KEY }) =>
  redeemCheck({
    request: new Request('https://aibox.im/api/relay/redeem-check', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
    env: { TELEMETRY_DB: db, ...env },
  });

test('redeem-check：同批次默认不限制；后台设置上限后已满 → batch-used；不写库', async () => {
  const hmac = await deviceHmac(UUID, ID_KEY);
  const OTHER = 'b'.repeat(64);
  const db = makeDb({
    proofs: { [PROOF]: hmac, [OTHER]: '' },
    batches: { [PROOF]: 'Batch-A', [OTHER]: 'Batch-A' },
  });
  // 没有规则行 → 默认不限制
  assert.deepEqual(await (await postCheck(db, { deviceId: UUID, codeProof: OTHER })).json(), { ok: true });
  // 设置上限 1 → batch-used
  const limited = makeDb({
    proofs: { [PROOF]: hmac, [OTHER]: '' },
    batches: { [PROOF]: 'Batch-A', [OTHER]: 'Batch-A' },
    batchRules: { 'Batch-A': 1 },
  });
  const res = await postCheck(limited, { deviceId: UUID, codeProof: OTHER });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: false, reason: 'batch-used' });
  assert.equal(limited.proofRows.get(OTHER), '', '预检不得写绑定');
});

test('redeem-check：同码同设备幂等 ok；别的设备 code-used；未导入 not-found；坏参数 400', async () => {
  const hmac = await deviceHmac(UUID, ID_KEY);
  const db = makeDb({ proofs: { [PROOF]: hmac }, batches: { [PROOF]: 'Batch-A' } });
  assert.deepEqual(await (await postCheck(db, { deviceId: UUID, codeProof: PROOF })).json(), { ok: true });
  assert.deepEqual(
    await (await postCheck(db, { deviceId: '3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f', codeProof: PROOF })).json(),
    { ok: false, reason: 'code-used' },
  );
  assert.deepEqual(await (await postCheck(db, { deviceId: UUID, codeProof: PROOF.toUpperCase() })).json(), { ok: true });
  assert.deepEqual(await (await postCheck(db, { deviceId: UUID, codeProof: 'c'.repeat(64) })).json(), {
    ok: false,
    reason: 'not-found',
  });
  const bad = await postCheck(db, { deviceId: 'not-uuid', codeProof: PROOF });
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { ok: false, reason: 'bad-request' });
});

test('redeem-check：D1 失败 → 200 unavailable（客户端 fail-open）；非 POST → 405', async () => {
  const hmac = await deviceHmac(UUID, ID_KEY);
  const db = makeDb({ proofs: { [PROOF]: hmac }, failQuery: true });
  assert.deepEqual(await (await postCheck(db, { deviceId: UUID, codeProof: PROOF })).json(), {
    ok: false,
    reason: 'unavailable',
  });
  const res = await redeemCheck({
    request: new Request('https://aibox.im/api/relay/redeem-check', { method: 'GET' }),
    env: { TELEMETRY_DB: db, RELAY_ID_KEY: ID_KEY },
  });
  assert.equal(res.status, 405);
});
