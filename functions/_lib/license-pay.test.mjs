// 支付 / 订单 / 配置（站点侧）离线测试。
//
// 不连真实 D1、不连真实 aipay：`fakeDb` 按 SQL 形状分派（和 `license.test.mjs` 同一套思路），
// `fakeFetch` 按调用序号应答。这样「限速 / 未配置 / 已激活 / 回调验签 / 幂等 / 补发码」
// 都能在离线复算，而不是等线上偶遇。
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomCode } from '../_lib/license.ts';
import {
  CONFIG_CACHE_MS,
  decryptConfigValue,
  encryptConfigValue,
  parsePlan,
  readLicenseConfig,
  resetLicenseConfigCache,
} from '../_lib/license-config.ts';
import {
  buildMerchantOrderId,
  computeWebhookSignature,
  mapAipayStatus,
  parseSignatureHeader,
  timingSafeEqualHex,
} from '../_lib/aipay.ts';
import { PAY_RATE_PER_HOUR, parsePurchaseRequest } from '../_lib/license-orders.ts';
import { mintCodes } from '../_lib/license-orders-api.ts';
import { onRequest as purchase } from '../api/license/purchase.ts';
import { onRequest as order } from '../api/license/order.ts';
import { onRequest as webhook } from '../api/license/aipay-webhook.ts';
import { onRequest as configStatus } from '../api/license/config-status.ts';

const HASH = 'c'.repeat(64);
const OTHER_HASH = 'd'.repeat(64);
const CODE = 'ABCD2345';
const SECRET = 'aipay_whsec_test';
const API_KEY = 'aipay_sk_test';
const ENC_KEY = 'cfg-enc-test-key';
const TEST_SEED = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');

// ---------------------------------------------------------------- 假 D1

function norm(sql) {
  return sql.replace(/\s+/g, ' ').trim();
}

function fakeDb({ codes = [], devices = [], orders = [], config = {}, fail = false } = {}) {
  const codeRows = new Map(
    codes.map((c) => [c.code, { activated_at: 0, updated_at: 0, revoked_at: 0, batch: '', device_hash: '', ...c }]),
  );
  const deviceRows = new Map(devices.map((d) => [d.device_hash, { activated_at: 0, ...d }]));
  const orderRows = new Map(orders.map((o) => [o.reference, { status: 'pending', code: '', paid_at: 0, ...o }]));
  const configRows = new Map(Object.entries(config));
  const rate = new Map();
  const log = [];

  return {
    codeRows,
    deviceRows,
    orderRows,
    configRows,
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
          if (/^SELECT code, status, device_hash, activated_at FROM license_codes/.test(q)) {
            return codeRows.get(params[0]) ?? null;
          }
          if (/^SELECT device_hash, code, activated_at FROM license_devices/.test(q)) {
            return deviceRows.get(params[0]) ?? null;
          }
          if (/^SELECT c.status AS status FROM license_devices/.test(q)) {
            const device = deviceRows.get(params[0]);
            if (!device) return null;
            const code = codeRows.get(device.code);
            return { status: code ? code.status : null };
          }
          if (/FROM license_orders WHERE reference = \?/.test(q)) return orderRows.get(params[0]) ?? null;
          if (/FROM license_orders WHERE aipay_order_id = \?/.test(q)) {
            for (const row of orderRows.values()) if (row.aipay_order_id === params[0]) return row;
            return null;
          }
          return null;
        },
        async all() {
          if (fail) throw new Error('d1 down');
          if (/^SELECT key, value FROM license_config/.test(q)) {
            return { results: [...configRows].map(([key, value]) => ({ key, value })) };
          }
          if (/^SELECT code FROM license_codes WHERE code IN/.test(q)) {
            return { results: params.filter((code) => codeRows.has(code)).map((code) => ({ code })) };
          }
          return { results: [] };
        },
        async run() {
          log.push(q);
          if (fail) throw new Error('d1 down');
          if (/^INSERT INTO license_codes/.test(q)) {
            let changes = 0;
            for (let i = 0; i < params.length; i += 9) {
              const [code, batch, note, status, deviceHash, activatedAt, revokedAt, createdAt, updatedAt] = params.slice(i, i + 9);
              if (codeRows.has(code)) continue; // 主键冲突：整条语句本会失败，这里只统计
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
              });
              changes += 1;
            }
            return { meta: { changes } };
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
          if (/^INSERT INTO license_orders/.test(q)) {
            const [reference, deviceHash, os, appVersion, amount, asset, chainKey, aipayOrderId, createdAt, raw] = params;
            if (orderRows.has(reference)) throw new Error('UNIQUE constraint failed: license_orders.reference');
            orderRows.set(reference, {
              reference,
              device_hash: deviceHash,
              os,
              app_version: appVersion,
              amount,
              asset,
              chain_key: chainKey,
              status: 'pending',
              code: '',
              aipay_order_id: aipayOrderId,
              created_at: createdAt,
              paid_at: 0,
              raw,
            });
            return { meta: { changes: 1 } };
          }
          if (/^UPDATE license_orders SET status = 'paid'/.test(q)) {
            const [paidAt, code, reference] = params;
            const row = orderRows.get(reference);
            if (!row) return { meta: { changes: 0 } };
            Object.assign(row, { status: 'paid', paid_at: paidAt, code });
            return { meta: { changes: 1 } };
          }
          if (/^UPDATE license_orders SET status = \?/.test(q)) {
            const [status, reference] = params;
            const row = orderRows.get(reference);
            if (!row || row.status !== 'pending') return { meta: { changes: 0 } };
            row.status = status;
            return { meta: { changes: 1 } };
          }
          return { meta: { changes: 1 } };
        },
      });
      return { bind: (...params) => stmt(params), ...stmt([]) };
    },
  };
}

// ---------------------------------------------------------------- 假 fetch

function fakeFetch(responder) {
  const calls = [];
  const impl = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const out = await responder(String(url), init);
    if (out instanceof Error) throw out;
    return new Response(typeof out.body === 'string' ? out.body : JSON.stringify(out.body ?? {}), {
      status: out.status ?? 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  return { impl, calls };
}

/** 默认应答：建单 201、查单 confirmed。 */
function aipayOk({ reference = null, status = 'confirmed' } = {}) {
  // aipay 的 reference 由服务端生成，每单唯一；假实现必须跟着唯一，
  // 否则「第二次下单」会因为主键冲突变成 unavailable（那是假故障，不是真行为）。
  let n = 0;
  return fakeFetch((url, init) => {
    const ref = reference ?? `ap_test_${(n += 1)}`;
    if (String(url).endsWith('/v1/orders') && init.method === 'POST') {
      return {
        status: 201,
        body: {
          order: {
            reference: ref,
            checkoutUrl: 'https://aipay.im/en/pay?intent=abc',
            amount: '12.50',
            asset: 'USDT',
            status: 'pending',
            expiresAt: Date.now() + 1_800_000,
          },
        },
      };
    }
    return {
      status: 200,
      body: { order: { reference: ref, status, merchantOrderId: 'aibox-cccccccc-1', amount: '12.50' } },
    };
  });
}

async function seededConfig(over = {}) {
  const rows = {
    'aipay.baseUrl': 'https://api.aipay.im',
    'aipay.merchantId': 'mch_test',
    'aipay.apiKey': await encryptConfigValue(API_KEY, ENC_KEY),
    'aipay.webhookSecret': await encryptConfigValue(SECRET, ENC_KEY),
    'aipay.plan': JSON.stringify({ amount: '12.50', asset: 'USDT', chainKey: 'bsc', description: 'AiBOX 激活碼' }),
    'aipay.enabled': '1',
  };
  return { ...rows, ...over };
}

function makeEnv(db, { fetch: fetchImpl, signingKey = TEST_SEED, encKey = ENC_KEY } = {}) {
  return { TELEMETRY_DB: db, LICENSE_SIGNING_KEY: signingKey, CFG_ENC_KEY: encKey, AIPAY_FETCH: fetchImpl };
}

async function call(handler, request, env) {
  const res = await handler({ request, env });
  return { status: res.status, headers: res.headers, body: await res.json() };
}

function post(path, body, headers = {}) {
  return new Request(`https://aibox.im${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function get(path) {
  return new Request(`https://aibox.im${path}`, { method: 'GET', headers: { 'cf-connecting-ip': '203.0.113.7' } });
}

// ---------------------------------------------------------------- 配置加解密

test('配置加密：v1:iv:ct 格式、往返可解、换钥与篡改都解不开', async () => {
  const cipher = await encryptConfigValue(API_KEY, ENC_KEY);
  assert.match(cipher, /^v1:[A-Za-z0-9_-]+:[A-Za-z0-9_-]+$/);
  assert.equal(await decryptConfigValue(cipher, ENC_KEY), API_KEY);
  assert.equal(await decryptConfigValue(cipher, 'another-key'), null, '换钥必须解不开（fail-closed）');
  assert.equal(await decryptConfigValue(cipher, ''), null, '没密钥就是没配置');
  const [v, iv, ct] = cipher.split(':');
  const flipped = ct.slice(0, -1) + (ct.at(-1) === 'A' ? 'B' : 'A');
  assert.equal(await decryptConfigValue(`${v}:${iv}:${flipped}`, ENC_KEY), null, '密文被改 → null');
  assert.equal(await decryptConfigValue('v1:short:short', ENC_KEY), null, 'IV 长度不对 → null');
  assert.equal(await encryptConfigValue(API_KEY, ''), null, '没密钥时不写明文，返回 null');
  // 每次 IV 独立：同一个明文两次加密必须不同（复用 IV 会毁掉 GCM）
  assert.notEqual(await encryptConfigValue(API_KEY, ENC_KEY), cipher);
});

test('配置加密：不以 v1: 开头的值按明文读（迁移期手工补录）', async () => {
  assert.equal(await decryptConfigValue('https://sandbox.aipay.im', ENC_KEY), 'https://sandbox.aipay.im');
  assert.equal(await decryptConfigValue('', ENC_KEY), null);
});

test('价目 JSON：缺字段 / 坏 JSON / 非正金额 一律丢弃（宁可不卖，也不要卖错价）', () => {
  assert.deepEqual(parsePlan('{"amount":"12.50","asset":"usdt","chainKey":"bsc"}'), {
    amount: '12.50',
    asset: 'USDT',
    chainKey: 'bsc',
    description: 'AiBOX 激活碼',
  });
  for (const bad of ['', 'not json', '{}', '{"amount":"12.50","asset":"USDT"}', '{"amount":"0","asset":"USDT","chainKey":"bsc"}', '{"amount":"-1","asset":"USDT","chainKey":"bsc"}', '{"amount":"1e3","asset":"USDT","chainKey":"bsc"}', '[]']) {
    assert.equal(parsePlan(bad), null, `应判非法：${bad}`);
  }
});

test('读配置：解密 apiKey/webhookSecret、解析价目、60 秒内存缓存', async () => {
  resetLicenseConfigCache();
  const config = await seededConfig();
  const db = fakeDb({ config });
  const first = await readLicenseConfig(db, { CFG_ENC_KEY: ENC_KEY }, 1_000_000);
  assert.equal(first.enabled, true);
  assert.equal(first.apiKey, API_KEY);
  assert.equal(first.webhookSecret, SECRET);
  assert.equal(first.merchantId, 'mch_test');
  assert.equal(first.plan.amount, '12.50');

  // 库里的值改了，但缓存还没过期 → 仍读旧值（60 秒后生效）
  db.configRows.set('aipay.enabled', '0');
  assert.equal((await readLicenseConfig(db, {}, 1_000_000 + CONFIG_CACHE_MS - 1)).enabled, true);
  // 过期后读到新值
  assert.equal((await readLicenseConfig(db, {}, 1_000_000 + CONFIG_CACHE_MS + 1)).enabled, false);
  resetLicenseConfigCache();
});

test('读配置：没有 CFG_ENC_KEY / D1 抛错 → 视为未配置（且不缓存失败）', async () => {
  resetLicenseConfigCache();
  const config = await seededConfig();
  const noKey = await readLicenseConfig(fakeDb({ config }), {}, Date.now());
  assert.equal(noKey.enabled, true, '开关是明文，仍然读得到');
  assert.equal(noKey.apiKey, '', '但密文解不开 → apiKey 空 = 不能下单');

  resetLicenseConfigCache();
  const broken = await readLicenseConfig(fakeDb({ config, fail: true }), { CFG_ENC_KEY: ENC_KEY }, Date.now());
  assert.equal(broken.enabled, false);
  assert.equal(broken.apiKey, '');
  // 失败不写缓存：D1 恢复后立刻能读到（一次抖动不该让购买停 60 秒）
  const healthy = await readLicenseConfig(fakeDb({ config }), { CFG_ENC_KEY: ENC_KEY }, Date.now());
  assert.equal(healthy.apiKey, API_KEY);
  resetLicenseConfigCache();
});

// ---------------------------------------------------------------- purchase

test('purchase 请求体：deviceHash 必须 64 位 hex，否则 bad-request', () => {
  assert.equal(parsePurchaseRequest(null).reason, 'bad-request');
  assert.equal(parsePurchaseRequest({ deviceHash: 'short' }).reason, 'bad-request');
  assert.equal(parsePurchaseRequest({ deviceHash: 'z'.repeat(64) }).reason, 'bad-request');
  const ok = parsePurchaseRequest({ deviceHash: HASH.toUpperCase(), os: 'macos\n', appVersion: '0.1.60' });
  assert.equal(ok.ok, true);
  assert.equal(ok.value.deviceHash, HASH, '大小写归一');
  assert.equal(ok.value.os, 'macos', '控制字符被清掉');
});

test('purchase：配置齐全时建单成功，并把 pending 行写进库（金额是字符串、带 Bearer）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig() });
  const aipay = aipayOk();
  const res = await call(purchase, post('/api/license/purchase', { deviceHash: HASH, os: 'macos', appVersion: '0.1.60' }), makeEnv(db, { fetch: aipay.impl }));

  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.body.ok, true);
  assert.equal(res.body.reference, 'ap_test_1');
  assert.equal(res.body.checkoutUrl, 'https://aipay.im/en/pay?intent=abc');
  assert.equal(res.body.amount, '12.50');
  assert.equal(res.body.asset, 'USDT');
  assert.equal(res.body.chainKey, 'bsc');
  assert.ok(res.body.expiresAt > Date.now());

  const sent = JSON.parse(aipay.calls[0].init.body);
  assert.equal(sent.amount, '12.50');
  assert.equal(sent.expiresInSeconds, 1800);
  assert.match(sent.merchantOrderId, /^aibox-cccccccc-\d+$/, 'merchantOrderId = aibox-<dev8>-<ts>');
  assert.equal(aipay.calls[0].init.headers.Authorization, `Bearer ${API_KEY}`);

  const row = db.orderRows.get('ap_test_1');
  assert.equal(row.status, 'pending');
  assert.equal(row.device_hash, HASH);
  assert.equal(row.os, 'macos');
  assert.equal(row.code, '');
});

test('purchase：同一设备 5 次/小时，第 6 次 → rate-limited（且不再调 aipay）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig() });
  const aipay = aipayOk();
  const env = makeEnv(db, { fetch: aipay.impl });
  let last;
  for (let i = 0; i < PAY_RATE_PER_HOUR; i += 1) {
    last = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), env);
    assert.equal(last.body.ok, true, `第 ${i + 1} 次应当成功`);
  }
  const blocked = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), env);
  assert.equal(blocked.body.reason, 'rate-limited');
  assert.equal(aipay.calls.length, PAY_RATE_PER_HOUR, '被限速的请求不该打到 aipay');
  // 另一台设备不受影响（桶按设备分）
  assert.equal((await call(purchase, post('/api/license/purchase', { deviceHash: OTHER_HASH }), env)).body.ok, true);
});

test('purchase：设备已激活 → already-active；码被吊销则不算激活', async () => {
  resetLicenseConfigCache();
  const active = fakeDb({
    config: await seededConfig(),
    codes: [{ code: CODE, status: 'active', device_hash: HASH }],
    devices: [{ device_hash: HASH, code: CODE }],
  });
  const aipay = aipayOk();
  const res = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), makeEnv(active, { fetch: aipay.impl }));
  assert.equal(res.body.reason, 'already-active');
  assert.equal(aipay.calls.length, 0, '已激活就不该再建单');

  resetLicenseConfigCache();
  const revoked = fakeDb({
    config: await seededConfig(),
    codes: [{ code: CODE, status: 'revoked', device_hash: HASH }],
    devices: [{ device_hash: HASH, code: CODE }],
  });
  const res2 = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), makeEnv(revoked, { fetch: aipayOk().impl }));
  assert.equal(res2.body.ok, true, '码被吊销的设备仍然可以重新购买');
});

test('purchase：未配置 / 开关关闭 → payment-disabled（运营选择不卖，不是故障）', async () => {
  const cases = [
    { name: '空配置（总开关缺省 = 关）', config: {} },
    { name: '新总开关显式关闭', config: await seededConfig({ 'payments.enabled': '0' }) },
    // 迁移期：后台写入新键后，遗留的 aipay.enabled=1 不得把开关顶回来
    { name: '新总开关关、老键还开着', config: await seededConfig({ 'payments.enabled': '0', 'aipay.enabled': '1' }) },
  ];
  for (const c of cases) {
    resetLicenseConfigCache();
    const db = fakeDb({ config: c.config });
    const aipay = aipayOk();
    const res = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), makeEnv(db, { fetch: aipay.impl }));
    assert.equal(res.status, 200, c.name);
    assert.equal(res.body.ok, false, c.name);
    assert.equal(res.body.reason, 'payment-disabled', c.name);
    assert.equal(aipay.calls.length, 0, `${c.name}：不该调 aipay`);
    assert.equal(db.orderRows.size, 0, `${c.name}：不该落单`);
  }
});

test('purchase：开关开着但缺 key / 价目坏 / 没加密密钥 → unavailable（配置事故 ≠ 不卖）', async () => {
  const cases = [
    { name: '缺 apiKey', config: await seededConfig({ 'aipay.apiKey': '', 'payments.enabled': '1' }) },
    { name: '价目坏', config: await seededConfig({ 'aipay.plan': '{"amount":"0","asset":"USDT","chainKey":"bsc"}', 'payments.enabled': '1' }) },
    { name: '没有加密密钥', config: await seededConfig({ 'payments.enabled': '1' }) },
  ];
  for (const c of cases) {
    resetLicenseConfigCache();
    const db = fakeDb({ config: c.config });
    const aipay = aipayOk();
    const env = c.name === '没有加密密钥' ? makeEnv(db, { fetch: aipay.impl, encKey: '' }) : makeEnv(db, { fetch: aipay.impl });
    const res = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), env);
    assert.equal(res.status, 200, c.name);
    assert.equal(res.body.ok, false, c.name);
    assert.equal(res.body.reason, 'unavailable', c.name);
    assert.equal(aipay.calls.length, 0, `${c.name}：不该调 aipay`);
    assert.equal(db.orderRows.size, 0, `${c.name}：不该落单`);
  }
});

test('purchase：aipay 401 / 缺 checkoutUrl / 网络异常 → unavailable，且绝不落脏单', async () => {
  const responders = [
    fakeFetch(() => ({ status: 401, body: { error: 'unauthorized' } })),
    fakeFetch(() => ({ status: 201, body: { order: { reference: 'ap_x' } } })),
    fakeFetch(() => new Error('network down')),
    fakeFetch(() => ({ status: 201, body: 'not json' })),
  ];
  for (const aipay of responders) {
    resetLicenseConfigCache();
    const db = fakeDb({ config: await seededConfig() });
    const res = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), makeEnv(db, { fetch: aipay.impl }));
    assert.equal(res.status, 200);
    assert.equal(res.body.reason, 'unavailable');
    assert.equal(db.orderRows.size, 0, 'aipay 失败不该留下 pending 行');
  }
});

test('purchase：非 POST / 坏 JSON / 没有 D1 绑定 → 200 fail-quiet', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig() });
  const env = makeEnv(db, { fetch: aipayOk().impl });
  const wrongMethod = await purchase({ request: new Request('https://aibox.im/api/license/purchase'), env });
  assert.equal(wrongMethod.status, 405);
  assert.equal((await wrongMethod.json()).reason, 'bad-request');
  assert.equal((await call(purchase, post('/api/license/purchase', 'not json'), env)).body.reason, 'bad-request');
  const noDb = await call(purchase, post('/api/license/purchase', { deviceHash: HASH }), {});
  assert.equal(noDb.status, 200);
  assert.equal(noDb.body.reason, 'unavailable');
});

// ---------------------------------------------------------------- order

function paidOrder(over = {}) {
  return { ...pendingOrder({ status: 'paid', code: CODE, paid_at: Date.now() }), ...over };
}

function pendingOrder(over = {}) {
  return {
    reference: 'ap_test_1',
    device_hash: HASH,
    os: 'macos',
    app_version: '0.1.60',
    amount: '12.50',
    asset: 'USDT',
    chain_key: 'bsc',
    status: 'pending',
    code: '',
    aipay_order_id: 'ap_test_1',
    created_at: Date.now(),
    paid_at: 0,
    raw: '{}',
    ...over,
  };
}

test('order：本地没有这张单 / 不是这台设备的单 → bad-request（不泄漏 reference 是否存在）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  const env = makeEnv(db, { fetch: aipayOk().impl });
  assert.equal((await call(order, get(`/api/license/order?reference=ap_missing&deviceHash=${HASH}`), env)).body.reason, 'bad-request');
  assert.equal((await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${OTHER_HASH}`), env)).body.reason, 'bad-request');
  assert.equal((await call(order, get('/api/license/order?reference=&deviceHash='), env)).body.reason, 'bad-request');
  const wrongMethod = await order({ request: post('/api/license/order', {}), env });
  assert.equal(wrongMethod.status, 405);
});

test('order：本地已 paid 且有码 → 直接回码，不再查 aipay', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder({ status: 'paid', code: CODE, paid_at: 1 })] });
  const aipay = aipayOk();
  const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), makeEnv(db, { fetch: aipay.impl }));
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'paid');
  assert.equal(res.body.code, CODE);
  assert.match(res.body.token, /^ablt1\./, 'paid 直接回码时也带令牌');
  assert.equal(res.body.activatedAt, 1, '沿用订单的付款时间，不伪造激活时间');
  assert.equal(aipay.calls.length, 0, '已经 paid 就不该再打 aipay');
});

test('order：pending + aipay confirmed → 补发码、绑定设备、置 paid（webhook 丢了也不至于丢单）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), makeEnv(db, { fetch: aipayOk({ status: 'confirmed' }).impl }));

  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'paid');
  assert.match(res.body.code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);

  const row = db.orderRows.get('ap_test_1');
  assert.equal(row.status, 'paid');
  assert.equal(row.code, res.body.code);
  assert.ok(row.paid_at > 0);
  // 码已激活并绑定到这台设备（复用 writeActivation，不是另写一套绑定逻辑）
  assert.equal(db.codeRows.get(row.code).status, 'active');
  assert.equal(db.codeRows.get(row.code).device_hash, HASH);
  assert.equal(db.codeRows.get(row.code).batch, 'pay');
  assert.equal(db.deviceRows.get(HASH).code, row.code);
});

test('order：pending + aipay expired / cancelled → 同步本地状态且不给码', async () => {
  for (const status of ['expired', 'cancelled']) {
    resetLicenseConfigCache();
    const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
    const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), makeEnv(db, { fetch: aipayOk({ status }).impl }));
    assert.deepEqual(res.body, { ok: true, status });
    assert.equal(db.orderRows.get('ap_test_1').status, status);
    assert.equal(db.orderRows.get('ap_test_1').code, '');
  }
});

test('order：查不动 aipay → 如实回 pending（不假装失败，也不假装成功）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  for (const aipay of [fakeFetch(() => ({ status: 500, body: {} })), fakeFetch(() => new Error('timeout'))]) {
    const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), makeEnv(db, { fetch: aipay.impl }));
    assert.deepEqual(res.body, { ok: true, status: 'pending' });
    assert.equal(db.orderRows.get('ap_test_1').status, 'pending');
  }
});

test('order：配置没了（未配置）→ 不查 aipay，如实回 pending', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ comment: 'no config', orders: [pendingOrder()] });
  const aipay = aipayOk();
  const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), makeEnv(db, { fetch: aipay.impl }));
  assert.deepEqual(res.body, { ok: true, status: 'pending' });
  assert.equal(aipay.calls.length, 0);
});

test('order：支付总开关关着 → 没单回 payment-disabled；已下的单照旧（关开关不能把人踢下车）', async () => {
  const off = await seededConfig({ 'payments.enabled': '0' });

  // 1) 根本没有这张单：告诉用户「支付没开通」，而不是含糊的 bad-request
  resetLicenseConfigCache();
  const empty = fakeDb({ config: off });
  const miss = await call(order, get(`/api/license/order?reference=ap_missing&deviceHash=${HASH}`), makeEnv(empty));
  assert.equal(miss.body.reason, 'payment-disabled');

  // 2) 已在付款的单：不查 aipay，但仍如实 pending（付款确认靠 webhook 落 paid）
  resetLicenseConfigCache();
  const pend = fakeDb({ config: off, orders: [pendingOrder()] });
  const aipay = aipayOk();
  const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), makeEnv(pend, { fetch: aipay.impl }));
  assert.deepEqual(res.body, { ok: true, status: 'pending' });
  assert.equal(aipay.calls.length, 0, '关着开关就不该再打 aipay');

  // 3) 已经 paid 的单：照样给他码和令牌（钱已经付了）
  resetLicenseConfigCache();
  const paid = fakeDb({ config: off, orders: [pendingOrder({ status: 'paid', code: CODE, paid_at: 1 })] });
  const got = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), makeEnv(paid));
  assert.equal(got.body.status, 'paid');
  assert.equal(got.body.code, CODE);
});

// ---------------------------------------------------------------- webhook

async function signedWebhook(body, { secret = SECRET, timestamp, db, env } = {}) {
  const raw = typeof body === 'string' ? body : JSON.stringify(body);
  const ts = timestamp ?? String(Math.floor(Date.now() / 1000));
  const signature = await computeWebhookSignature(secret, ts, raw);
  return {
    request: new Request('https://aibox.im/api/license/aipay-webhook', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-aipay-timestamp': ts, 'x-aipay-signature': `sha256=${signature}`, 'x-aipay-event': 'order.confirmed' },
      body: raw,
    }),
    env,
  };
}

const confirmedEvent = (reference = 'ap_test_1') => ({
  event: 'order.confirmed',
  order: { reference, merchantOrderId: 'aibox-cccccccc-1', status: 'confirmed', amount: '12.50', asset: 'USDT' },
});

test('webhook：签名不对 / 时间戳过期 / 缺头 → 401 bad-signature（唯一允许的非 200）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  const env = makeEnv(db);

  // 用错的 secret 签
  const forged = await signedWebhook(confirmedEvent(), { secret: 'aipay_whsec_wrong', db, env });
  const res = await call(webhook, forged.request, env);
  assert.equal(res.status, 401);
  assert.deepEqual(res.body, { ok: false, reason: 'bad-signature' });

  // 时间戳太久（10 分钟窗口外）
  const stale = await signedWebhook(confirmedEvent(), { timestamp: String(Math.floor(Date.now() / 1000) - 3600), db, env });
  assert.equal((await call(webhook, stale.request, env)).status, 401);

  // 完全没头
  const bare = new Request('https://aibox.im/api/license/aipay-webhook', { method: 'POST', body: JSON.stringify(confirmedEvent()) });
  assert.equal((await call(webhook, bare, env)).status, 401);

  // 没有 webhookSecret（未配置）→ 401，而不是「验不过就当成功」
  resetLicenseConfigCache();
  const noSecret = fakeDb({ config: await seededConfig({ 'aipay.webhookSecret': '' }), orders: [pendingOrder()] });
  assert.equal((await call(webhook, forged.request, makeEnv(noSecret))).status, 401);
  assert.equal(db.orderRows.get('ap_test_1').status, 'pending', '验签失败绝不能改单');
});

test('webhook：非 order.confirmed 事件 → 200 ignored（webhook.test / order.expired 都不改状态）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  const env = makeEnv(db);
  for (const event of ['webhook.test', 'order.expired', 'order.cancelled', '', 'order.pending']) {
    const signed = await signedWebhook({ event, order: { reference: 'ap_test_1', status: 'pending' } }, { db, env });
    const res = await call(webhook, signed.request, env);
    assert.equal(res.status, 200, event);
    assert.deepEqual(res.body, { ok: true, ignored: true }, event);
  }
  assert.equal(db.orderRows.get('ap_test_1').status, 'pending');
  assert.equal(db.codeRows.size, 0, '忽略的事件不该发码');
});

test('webhook：confirmed → 置 paid + 发码并绑定设备；重投幂等（不再发第二个码）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  const env = makeEnv(db);
  const signed = await signedWebhook(confirmedEvent(), { db, env });

  const first = await call(webhook, signed.request.clone(), env);
  assert.equal(first.status, 200);
  assert.equal(first.body.ok, true);
  const code = first.body.code;
  assert.match(code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  assert.equal(db.orderRows.get('ap_test_1').status, 'paid');
  assert.equal(db.orderRows.get('ap_test_1').code, code);
  assert.equal(db.codeRows.get(code).status, 'active');
  assert.equal(db.codeRows.get(code).device_hash, HASH);
  assert.equal(db.deviceRows.get(HASH).code, code);
  assert.equal(db.codeRows.size, 1);

  // aipay 重投三次：每次都回同一个码，码表里不会多出行
  for (let i = 0; i < 3; i += 1) {
    const again = await call(webhook, signed.request.clone(), env);
    assert.equal(again.status, 200);
    assert.equal(again.body.ok, true);
    assert.equal(again.body.code, code);
  }
  assert.equal(db.codeRows.size, 1, '一个码只能属于一张单');
});

test('webhook：未知单 / 没有 reference → 200 ignored（不是我们的单，别让对方重投）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  const env = makeEnv(db);

  const unknown = await signedWebhook(confirmedEvent('ap_not_ours'), { db, env });
  const res = await call(webhook, unknown.request, env);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true, ignored: true });

  const noRef = await signedWebhook({ event: 'order.confirmed', order: { status: 'confirmed' } }, { db, env });
  assert.deepEqual((await call(webhook, noRef.request, env)).body, { ok: true, ignored: true });
  assert.equal(db.orderRows.get('ap_test_1').status, 'pending');
});

test('webhook：签名对但内容不是 JSON → 200 ignored（重投也不会变成 JSON）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [pendingOrder()] });
  const env = makeEnv(db);
  const signed = await signedWebhook('this is not json', { db, env });
  const res = await call(webhook, signed.request, env);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true, ignored: true });
});

test('webhook：D1 抖动 → 401 bad-signature（读不到 secret 就没法验签，不能假装收到）', async () => {
  // 没有 secret 时唯一诚实的回答是「我验不了」：401 会让 aipay 按它的重试策略重投，
  // 若返回 200 就等于「收到了、别重投了」——那会把一次性支付通知永久丢掉。
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), fail: true });
  const env = makeEnv(db);
  const signed = await signedWebhook(confirmedEvent(), { db, env });
  const res = await call(webhook, signed.request, env);
  assert.equal(res.status, 401);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.reason, 'bad-signature');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.ok(db.orderRows.size === 0, '没验签就不该动任何一行');
});

// ---------------------------------------------------------------- config-status

test('config-status：未配置 → enabled:false + 默认价目；配置好 → enabled:true', async () => {
  resetLicenseConfigCache();
  const empty = await call(configStatus, get('/api/license/config-status'), makeEnv(fakeDb()));
  assert.deepEqual(empty.body, {
    ok: true,
    enabled: false,
    // 默认不要求激活码（产品定位：下载就能用）
    required: false,
    minVersion: '',
    amount: '12.50',
    asset: 'USDT',
    chainKey: 'bsc',
  });
  // 开关开着但没 key：不能撒谎说能买
  resetLicenseConfigCache();
  const half = await call(configStatus, get('/api/license/config-status'), makeEnv(fakeDb({ config: await seededConfig({ 'aipay.apiKey': '' }) })));
  assert.equal(half.body.enabled, false);

  resetLicenseConfigCache();
  const ready = await call(configStatus, get('/api/license/config-status'), makeEnv(fakeDb({ config: await seededConfig() })));
  assert.deepEqual(ready.body, { ok: true, enabled: true, required: false, minVersion: '', amount: '12.50', asset: 'USDT', chainKey: 'bsc' });

  // 总闸：license.required=1 时公开端点如实说「要激活码」（不销售也能要求）
  resetLicenseConfigCache();
  const gated = await call(
    configStatus,
    get('/api/license/config-status'),
    makeEnv(fakeDb({ config: await seededConfig({ 'license.required': '1' }) })),
  );
  assert.equal(gated.body.required, true);
  assert.equal(gated.body.enabled, true);
  // 公开端点绝不回凭据
  const text = JSON.stringify(ready.body);
  assert.equal(text.includes(API_KEY), false);
  assert.equal(text.includes(SECRET), false);
  assert.equal(text.includes('mch_test'), false);

  const wrongMethod = await configStatus({ request: post('/api/license/config-status', {}), env: makeEnv(fakeDb()) });
  assert.equal(wrongMethod.status, 405);
});

// ---------------------------------------------------------------- 码生成 / aipay 工具

test('randomCode：8 位、只用 32 符号表、无偏取 5 bit', () => {
  for (let i = 0; i < 200; i += 1) assert.match(randomCode(), /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  // 注入确定性随机：全 0 → 全 A；全 0xff → 全 9（第 32 个符号）
  assert.equal(randomCode(() => new Uint8Array(5)), 'AAAAAAAA');
  assert.equal(randomCode(() => new Uint8Array(5).fill(0xff)), '99999999');
});

test('mintCodes：撞码会重抽；一直撞（注入固定值）→ 返回空而不是插入脏数据', async () => {
  const db = fakeDb({ codes: [{ code: 'AAAAAAAA', status: 'unused' }] });
  const minted = await mintCodes(db, { count: 1, batch: 'pay', nowMs: 1, random: () => CODE });
  assert.deepEqual(minted, [CODE]);
  assert.equal(db.codeRows.get(CODE).status, 'unused');
  assert.equal(db.codeRows.get(CODE).batch, 'pay');

  const stuck = await mintCodes(db, { count: 1, batch: 'pay', nowMs: 1, random: () => 'AAAAAAAA' });
  assert.deepEqual(stuck, [], '重抽 5 轮仍撞 → 交回调用方按 unavailable 处理');
});

test('aipay 工具：状态映射、签名头解析、常量时间比较、merchantOrderId', () => {
  assert.equal(mapAipayStatus('confirmed'), 'paid');
  assert.equal(mapAipayStatus('paid'), 'paid');
  assert.equal(mapAipayStatus('expired'), 'expired');
  assert.equal(mapAipayStatus('cancelled'), 'cancelled');
  assert.equal(mapAipayStatus('canceled'), 'cancelled');
  assert.equal(mapAipayStatus('weird'), 'pending', '认不出的状态当 pending');
  assert.equal(mapAipayStatus(undefined), 'pending');

  assert.equal(parseSignatureHeader('sha256=' + 'a'.repeat(64)), 'a'.repeat(64));
  assert.equal(parseSignatureHeader('sha256=' + 'A'.repeat(64)), 'a'.repeat(64), 'hex 大小写都收');
  assert.equal(parseSignatureHeader('sha256=short'), null);
  assert.equal(parseSignatureHeader('md5=' + 'a'.repeat(64)), null);
  assert.equal(parseSignatureHeader(undefined), null);

  assert.equal(timingSafeEqualHex('abcd', 'abcd'), true);
  assert.equal(timingSafeEqualHex('abcd', 'abce'), false);
  assert.equal(timingSafeEqualHex('abcd', 'abc'), false);
  assert.equal(timingSafeEqualHex(undefined, 'abc'), false);

  assert.equal(buildMerchantOrderId(HASH, 1794367833000), 'aibox-cccccccc-1794367833000');
});

test('order：paid 单的响应带令牌（客户端可直接落盘，不用二次 activate）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [paidOrder()] });
  const env = makeEnv(db);
  const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), env);
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'paid');
  assert.equal(res.body.code, CODE);
  assert.match(res.body.token, /^ablt1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  assert.ok(res.body.expiresAt > Date.now());
  // 令牌仍然绑定这台设备：换一台机器就拿不到（否则等于把码发给全网）
  const other = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${'0'.repeat(64)}`), env);
  assert.equal(other.body.ok, false);
});

test('order：没有签名密钥时只回码、不回令牌（客户端退化用码激活，不报错）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig(), orders: [paidOrder()] });
  const env = makeEnv(db, { signingKey: '' }); // 无签名密钥
  const res = await call(order, get(`/api/license/order?reference=ap_test_1&deviceHash=${HASH}`), env);
  assert.equal(res.body.status, 'paid');
  assert.equal(res.body.code, CODE);
  assert.equal(res.body.token, undefined);
});


test('最低版本闸门：isVersionBlocked / normalizeMinVersion 严格三段数字，空=不限制', async () => {
  const { isVersionBlocked, normalizeMinVersion } = await import('../_lib/license-config.ts');
  assert.equal(normalizeMinVersion(' 0.1.84 '), '0.1.84');
  assert.equal(normalizeMinVersion('v0.1.84'), '');
  assert.equal(normalizeMinVersion('0.1'), '');
  assert.equal(normalizeMinVersion(''), '');
  assert.equal(isVersionBlocked('0.1.83', ''), false, '空最低版本不限制');
  assert.equal(isVersionBlocked('0.1.83', '0.1.84'), true);
  assert.equal(isVersionBlocked('0.1.84', '0.1.84'), false);
  assert.equal(isVersionBlocked('0.1.85', '0.1.84'), false);
  assert.equal(isVersionBlocked('0.2.0', '0.1.84'), false);
  assert.equal(isVersionBlocked('', '0.1.84'), true, '没上报版本 → 视为过低');
  assert.equal(isVersionBlocked('not-a-version', '0.1.84'), true);
  assert.equal(isVersionBlocked('0.1.83', 'garbage'), false, '配置非法 fail-open，不误伤所有人');
});


test('config-status：返回后台设置的 minVersion（app.min_version）', async () => {
  resetLicenseConfigCache();
  const db = fakeDb({ config: await seededConfig({ 'app.min_version': '0.1.84' }) });
  const res = await call(configStatus, get('/api/license/config-status'), makeEnv(db));
  assert.equal(res.body.minVersion, '0.1.84');
  // 非法值按空（不限制）暴露，避免客户端解析错值
  resetLicenseConfigCache();
  const bad = await call(
    configStatus,
    get('/api/license/config-status'),
    makeEnv(fakeDb({ config: await seededConfig({ 'app.min_version': 'v0.1.84' }) })),
  );
  assert.equal(bad.body.minVersion, '');
});
