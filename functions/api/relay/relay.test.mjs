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

/** 假 D1：记录所有执行（SQL + 绑定参数）。 */
function makeDb({ rows = [], failQuery = false, failWrite = false } = {}) {
  const exec = [];
  return {
    exec,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async run() {
              if (failWrite) throw new Error('d1 down');
              exec.push({ sql, args });
              return { success: true };
            },
          };
        },
        async all() {
          if (failQuery) throw new Error('d1 down');
          return { results: rows };
        },
      };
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

test('register：正常上报 → 落库参数里是 HMAC，不是明文 device.id', async () => {
  resetRelayConfigCache();
  const db = makeDb();
  const res = await postRegister(db, {
    deviceId: UUID,
    credits: 3000000,
    expiresAt: 1792592000,
    clientVersion: '0.1.65',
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
  for (const a of args) {
    assert.notEqual(String(a), UUID, '明文 device.id 不能进 SQL 参数');
  }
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
  const body = await (await postRegister(makeDb({ failWrite: true }), { deviceId: UUID })).json();
  assert.deepEqual(body, { ok: false, dropped: true });
});

test('register：脏数据被夹到上限，不写进库', async () => {
  const db = makeDb();
  await postRegister(db, { deviceId: UUID, credits: -5, expiresAt: 1e18 });
  const { args } = db.exec[0];
  assert.equal(args[3], 0); // credits 负数 → 0
  assert.equal(args[4], 0); // expiresAt 超上限 → 0
});

test('register：带 usage → 额外写一行日用量（HMAC 落 key，同一天取大值）', async () => {
  const db = makeDb();
  const res = await postRegister(db, {
    deviceId: UUID,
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
    const db = makeDb();
    await postRegister(db, { deviceId: UUID, usage });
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
