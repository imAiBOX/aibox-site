// 免费抢码公开接口与内部逻辑离线测试（真实 SQLite 内存库 + 假 Turnstile）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { onRequest as stateApi } from './free/state.ts';
import { onRequest as claimApi } from './free/claim.ts';
import {
  FREE_COOKIE,
  MAX_IP_CLAIMS_PER_CAMPAIGN,
  giveawayJson,
  loadPublicCampaign,
  verifyFreeCookie,
} from '../_lib/giveaway.ts';

const NOW = Date.now();

function makeDb() {
  const raw = new DatabaseSync(':memory:');
  raw.exec(readFileSync('scripts/license-schema.sql', 'utf8'));
  raw.exec(readFileSync('scripts/giveaway-schema.sql', 'utf8'));
  const stmt = (sql, params) => ({
    sql,
    params,
    bind(...args) { return stmt(sql, args); },
    async first() { return raw.prepare(sql).get(...params) ?? null; },
    async all() { return { results: raw.prepare(sql).all(...params) }; },
    async run() { const r = raw.prepare(sql).run(...params); return { meta: { changes: Number(r.changes || 0) } }; },
  });
  const db = {
    raw,
    prepare(sql) { return stmt(sql, []); },
    async batch(list) { return Promise.all(list.map((s) => s.run())); },
  };
  return db;
}

function seed(db, opts = {}) {
  const {
    id = 'gv-20261220-abcdef',
    title = '免费抢激活码',
    daily = 2,
    days = 2,
    startAt = NOW - 3600_000,
    showCounts = 0,
    status = 'active',
    codes = ['ABCD2345', 'EFGH6789', 'JKLM2345', 'NPQR6789'],
    claimFirst = 0,
    activateFirst = false,
    firstReleaseOffset = -3600_000,
  } = opts;
  db.raw.prepare(
    'INSERT INTO giveaway_campaigns (id,title,daily_count,days,total_count,start_at,show_counts,status,created_at,updated_at,created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
  ).run(id, title, daily, days, daily * days, startAt, showCounts, status, NOW, NOW, 'admin');
  codes.forEach((code, i) => {
    db.raw.prepare(
      "INSERT INTO license_codes (code,batch,note,status,device_hash,activated_at,revoked_at,created_at,updated_at) VALUES (?,?,?,'unused','',0,0,?,?)",
    ).run(code, `free-${id}`, '免费抢码', NOW, NOW);
    const releaseAt = i < daily ? startAt + (i === 0 ? firstReleaseOffset : 0) : startAt + 86_400_000;
    db.raw.prepare(
      'INSERT INTO giveaway_codes (campaign_id,code,seq,release_at,claimed_at,claim_hmac,claim_ip_hmac) VALUES (?,?,?,?,0,\'\',\'\')',
    ).run(id, code, i, releaseAt);
  });
  if (claimFirst > 0) {
    for (let i = 0; i < Math.min(claimFirst, codes.length); i += 1) {
      db.raw.prepare('UPDATE giveaway_codes SET claimed_at=?, claim_hmac=?, claim_ip_hmac=? WHERE campaign_id=? AND code=?')
        .run(NOW - 1000 + i, `h${i}`.padEnd(16, '0'), `p${i}`.padEnd(16, '0'), id, codes[i]);
      if (activateFirst && i === 0) {
        db.raw.prepare("UPDATE license_codes SET status='active', device_hash=?, activated_at=? WHERE code=?")
          .run('a'.repeat(64), NOW - 500, codes[i]);
      }
    }
  }
}

function makeEnv(db, over = {}) {
  return {
    TELEMETRY_DB: db,
    LICENSE_SIGNING_KEY: 'unit-test-signing-key-0123456789',
    TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
    TURNSTILE_SECRET: 'unit-test-turnstile-secret',
    TURNSTILE_FETCH: async () => new Response(JSON.stringify({ success: true }), { status: 200 }),
    ...over,
  };
}

function ctx(url, env, init) {
  return { request: new Request(url, init), env };
}

async function getState(env, cookie = '') {
  const headers = cookie ? { cookie } : {};
  const res = await stateApi(ctx('https://aibox.im/api/free/state', env, { headers }));
  const text = await res.text();
  vectorCookie = res.headers.get('set-cookie')?.split(';')[0] ?? '';
  return { res, body: JSON.parse(text), setCookie: res.headers.get('set-cookie') ?? '' };
}
let vectorCookie = '';

async function claim(env, body, { cookie, ip = '203.0.113.9', fetchImpl } = {}) {
  const e = fetchImpl ? { ...env, TURNSTILE_FETCH: fetchImpl } : env;
  const res = await claimApi(
    ctx('https://aibox.im/api/free/claim', e, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}), 'cf-connecting-ip': ip },
      body: JSON.stringify(body),
    }),
  );
  return { res, body: await res.json() };
}

test('state：无活动 → campaign null；有活动且未开数量 → 不含 counts / 不含任何码；下发签名 Cookie', async () => {
  const db = makeDb();
  const env = makeEnv(db);
  const empty = await getState(env);
  assert.equal(empty.body.ok, true);
  assert.equal(empty.body.campaign, null);
  assert.equal(empty.body.turnstileSiteKey, '1x00000000000000000000AA');
  assert.match(empty.setCookie, /^aibox_free=[0-9a-f]{32}\.[0-9a-f]{32};/);
  assert.match(empty.setCookie, /HttpOnly; SameSite=Lax; Secure/);

  seed(db, { showCounts: 0, claimFirst: 1, activateFirst: false });
  const s = await getState(env);
  const c = s.body.campaign;
  assert.equal(c.status, 'active');
  assert.equal(c.showCounts, false);
  assert.equal(c.counts, null, '后台未开启数量显示时绝不能返回 counts');
  assert.equal(c.latest.state, 'claimed');
  assert.equal(c.availableNow, true);
  const json = JSON.stringify(s.body);
  assert.ok(!/ABCD2345|EFGH6789/.test(json), 'state 不能泄露任何未领取的码');
  assert.ok(!json.includes('claim_hmac'), '不返回内部字段');
});

test('state：开启数量显示 → counts 正确（待抢/已抢/已兑换）；激活后 latest 变 activated', async () => {
  const db = makeDb();
  seed(db, { showCounts: 1, claimFirst: 1, activateFirst: true });
  const env = makeEnv(db);
  const s = await getState(env);
  const c = s.body.campaign;
  assert.equal(c.counts.remaining, 3);
  assert.equal(c.counts.claimed, 1);
  assert.equal(c.counts.activated, 1);
  assert.equal(c.latest.state, 'activated');
  assert.equal(c.nextReleaseAt, NOW + 82_800_000);
});

test('state：scheduled / paused / ended / sold-out 状态推导', async () => {
  const db = makeDb();
  seed(db, { startAt: NOW + 3600_000, firstReleaseOffset: 0 });
  const env = makeEnv(db);
  assert.equal((await getState(env)).body.campaign.status, 'scheduled');
  db.raw.prepare("UPDATE giveaway_campaigns SET status='paused'").run();
  assert.equal((await getState(env)).body.campaign.status, 'paused');
  db.raw.prepare("UPDATE giveaway_campaigns SET status='ended'").run();
  assert.equal((await getState(env)).body.campaign.status, 'ended');

  const db2 = makeDb();
  seed(db2, { claimFirst: 4 });
  assert.equal((await getState(makeEnv(db2))).body.campaign.status, 'sold-out');
});

test('claim：Turnstile 通过 + 有效 Cookie → 原子领取一张；同 Cookie 第二次 already-claimed；state/响应不含别人的码', async () => {
  const db = makeDb();
  seed(db, { showCounts: 1 });
  const env = makeEnv(db);
  const st = await getState(env);
  const cookie = st.setCookie.split(';')[0];
  const first = await claim(env, { turnstileToken: 'tok-good' }, { cookie });
  assert.equal(first.res.status, 200);
  assert.equal(first.body.ok, true);
  assert.equal(first.body.code, 'ABCD2345');
  assert.equal(first.body.campaign.counts.remaining, 3);
  assert.equal(first.body.campaign.counts.claimed, 1);
  assert.equal(first.body.campaign.latest.state, 'claimed');
  assert.ok(!JSON.stringify(first.body).includes('EFGH6789'));

  const row = db.raw.prepare("SELECT claimed_at, claim_hmac FROM giveaway_codes WHERE code='ABCD2345'").get();
  assert.ok(row.claimed_at > 0);
  assert.equal(row.claim_hmac.length, 16);
  const lic = db.raw.prepare("SELECT status FROM license_codes WHERE code='ABCD2345'").get();
  assert.equal(lic.status, 'unused', '抢到只占活动池，激活仍走 /api/license/activate');

  const again = await claim(env, { turnstileToken: 'tok-good' }, { cookie });
  assert.equal(again.body.ok, false);
  assert.equal(again.body.reason, 'already-claimed');
});

test('claim：同 IP 多 Cookie 最多 3 张；先走的浏览器已释放 cookie 签名仍可读', async () => {
  const db = makeDb();
  const codes = ['ABCD2345', 'EFGH6789', 'JKLM2345', 'NPQR6789'];
  seed(db, { codes, daily: 4, days: 1 });
  const env = makeEnv(db);
  const cookies = [];
  for (let i = 0; i < 4; i += 1) {
    const s = await getState(env);
    cookies.push(s.setCookie.split(';')[0]);
    assert.equal(await verifyFreeCookie(env, new Request('https://aibox.im/', { headers: { cookie: cookies[i] } })), cookies[i].split('=')[1].split('.')[0]);
  }
  for (let i = 0; i < MAX_IP_CLAIMS_PER_CAMPAIGN; i += 1) {
    const r = await claim(env, { turnstileToken: 't' }, { cookie: cookies[i], ip: '198.51.100.1' });
    assert.equal(r.body.ok, true, `claim ${i} should pass`);
  }
  const fourth = await claim(env, { turnstileToken: 't' }, { cookie: cookies[3], ip: '198.51.100.1' });
  assert.equal(fourth.body.ok, false);
  assert.equal(fourth.body.reason, 'ip-limit');
});

test('claim：Turnstile 失败 / 无 Cookie / 未开始 / 暂停 / 结束 / 今天抢完 / 全场抢完', async () => {
  const db = makeDb();
  seed(db, { daily: 1, days: 2 });
  const env = makeEnv(db);
  const st = await getState(env);
  const cookie = st.setCookie.split(';')[0];

  const noCookie = await claim(env, { turnstileToken: 't' }, {});
  assert.equal(noCookie.body.reason, 'session-required');

  const badToken = await claim(env, { turnstileToken: 'bad' }, {
    cookie,
    fetchImpl: async () => new Response(JSON.stringify({ success: false }), { status: 200 }),
  });
  assert.equal(badToken.body.reason, 'turnstile-failed');

  // 同 cookie 再试（坏 token 不占 claim）
  const good = await claim(env, { turnstileToken: 'ok' }, { cookie });
  assert.equal(good.body.ok, true);
  // 今天只有 1 张（i=0 release=-1h），第 2 张明天才放出 → 新 cookie 今天抢报 daily-empty
  const st2 = await getState(env);
  const c2 = st2.setCookie.split(';')[0];
  const dailyEmpty = await claim(env, { turnstileToken: 'ok' }, { cookie: c2 });
  assert.equal(dailyEmpty.body.ok, false);
  assert.equal(dailyEmpty.body.reason, 'daily-empty');

  const db2 = makeDb();
  seed(db2, { status: 'paused' });
  const env2 = makeEnv(db2);
  const pCookie = (await getState(env2)).setCookie.split(';')[0];
  assert.equal((await claim(env2, { turnstileToken: 'ok' }, { cookie: pCookie })).body.reason, 'paused');

  const db3 = makeDb();
  seed(db3, { status: 'active', startAt: NOW + 600_000, firstReleaseOffset: 0 });
  const env3 = makeEnv(db3);
  const nCookie = (await getState(env3)).setCookie.split(';')[0];
  assert.equal((await claim(env3, { turnstileToken: 'ok' }, { cookie: nCookie })).body.reason, 'not-started');

  const db4 = makeDb();
  seed(db4, { claimFirst: 4 });
  const env4 = makeEnv(db4);
  const sCookie = (await getState(env4)).setCookie.split(';')[0];
  assert.equal((await claim(env4, { turnstileToken: 'ok' }, { cookie: sCookie })).body.reason, 'sold-out');
});

test('claim：并发抢同码只有一个成功（条件 UPDATE）；缺 Turnstile 配置 → unavailable；恶意 body 被拒', async () => {
  const db = makeDb();
  seed(db, { daily: 1, days: 1, codes: ['ABCD2345'] });
  const env = makeEnv(db);
  const c1 = (await getState(env)).setCookie.split(';')[0];
  const c2 = (await getState(env)).setCookie.split(';')[0];
  const [r1, r2] = await Promise.all([
    claim(env, { turnstileToken: 'ok' }, { cookie: c1, ip: '203.0.113.1' }),
    claim(env, { turnstileToken: 'ok' }, { cookie: c2, ip: '203.0.113.2' }),
  ]);
  const oks = [r1, r2].filter((r) => r.body.ok);
  assert.equal(oks.length, 1, '一张码只能被一个请求抢到');
  assert.equal(oks[0].body.code, 'ABCD2345');
  const rejected = [r1, r2].find((r) => !r.body.ok);
  assert.equal(rejected.body.reason, 'sold-out');

  const noTs = makeEnv(db, { TURNSTILE_SECRET: '', TURNSTILE_SITE_KEY: '' });
  assert.equal((await claim(noTs, { turnstileToken: 'ok' }, { cookie: c1 })).body.reason, 'unavailable');
  const bad = await claimApi(ctx('https://aibox.im/api/free/claim', env, { method: 'POST', body: '{bad' }));
  assert.equal((await bad.json()).reason, 'bad-request');
  const tooBig = await claim(env, { turnstileToken: 'x'.repeat(5000) }, { cookie: c1 });
  assert.equal(tooBig.body.reason, 'bad-request');
});

test('Cookie 签名防伪：篡改不认；loadPublicCampaign 读库异常由 state 转 unavailable', async () => {
  const db = makeDb();
  seed(db);
  const env = makeEnv(db);
  const st = await getState(env);
  const cookie = st.setCookie.split(';')[0];
  const idPart = cookie.split('=')[1].split('.')[0];
  assert.equal(await verifyFreeCookie(env, new Request('https://aibox.im/', { headers: { cookie: `${FREE_COOKIE}=${idPart}.${'0'.repeat(32)}` } })), '');
  const broken = { ...db, prepare() { return { bind() { return this; }, async first() { throw new Error('d1 down'); }, async all() { throw new Error('d1 down'); }, async run() { throw new Error('d1 down'); } }; } };
  const bad = await stateApi(ctx('https://aibox.im/api/free/state', makeEnv(broken), {}));
  assert.equal((await bad.json()).reason, 'unavailable');
});
