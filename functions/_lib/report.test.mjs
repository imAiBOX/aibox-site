// Offline tests for 一键上报（错误上报）纯逻辑 + 端点（node --test）。
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGG_BUMP_SQL,
  AGG_SQL,
  AGG_UPSERT_SQL,
  CLEANUP_SQL,
  DEDUPE_SQL,
  DEDUPE_WINDOW_MS,
  DEVICE_SEEN_SQL,
  EVENT_INSERT_SQL,
  RATE_SQL,
  REPORT_DEVICE_DAILY_LIMIT,
  REPORT_MAX_BODY_BYTES,
  fingerprintOf,
  majorOf,
  mergeVersions,
  parseReport,
  redactReport,
  redactText,
} from './report.ts';
import { onRequest } from '../api/report.ts';

const HASH_A = 'a'.repeat(64);
const HASH_B = 'b'.repeat(64);

function base(over = {}) {
  return {
    v: 1,
    installHash: HASH_A,
    appVersion: '0.1.68',
    os: 'macos',
    arch: 'arm64',
    osVersion: '14.2.1',
    lang: 'zh-CN',
    errorCode: 'NET_ALL_CHANNELS_DEAD',
    step: 'download',
    appId: 'pi',
    appName: 'Pi',
    summary: '下载三个通道全部失败',
    timeline: [{ at: 1_700_000_000_000, step: 'download', status: 'fail', detail: 'DIRECT timeout' }],
    diag: 'line1\nline2',
    ...over,
  };
}

// ── 假 D1：只实现本端点用到的四条 SQL ──────────────────────────────────────
function fakeDb({ reports = new Map(), events = [] } = {}) {
  return {
    reports,
    events,
    prepare(sql) {
      const stmt = {
        params: [],
        bind(...p) {
          stmt.params = p;
          return stmt;
        },
        async first() {
          if (sql === RATE_SQL) {
            const [, start] = stmt.params;
            return { n: events.filter((e) => e.install_hash === stmt.params[0] && e.created_at >= start).length };
          }
          if (sql === DEDUPE_SQL) {
            const [fp, hash, start] = stmt.params;
            const hit = events.find((e) => e.fingerprint === fp && e.install_hash === hash && e.created_at >= start);
            return hit ? { id: hit.id } : null;
          }
          if (sql === DEVICE_SEEN_SQL) {
            const [fp, hash] = stmt.params;
            const hit = events.find((e) => e.fingerprint === fp && e.install_hash === hash);
            return hit ? { id: hit.id } : null;
          }
          if (sql === AGG_SQL) {
            return reports.get(stmt.params[0]) ?? null;
          }
          throw new Error(`unexpected first(): ${sql}`);
        },
        async run() {
          if (sql === EVENT_INSERT_SQL) {
            const [fingerprint, install_hash, created_at, app_version, os, error_code, step, payload] = stmt.params;
            events.push({ id: events.length + 1, fingerprint, install_hash, created_at, app_version, os, error_code, step, payload });
            return { ok: true };
          }
          if (sql === AGG_UPSERT_SQL) {
            const [fingerprint, error_code, step, app_id, major, os, now, versions, summary, payload, bump] = stmt.params;
            const cur = reports.get(fingerprint);
            if (cur) {
              cur.count += 1;
              cur.devices += bump;
              cur.last_seen = now;
              cur.versions = versions;
              cur.last_payload = payload;
              if (summary) cur.summary = summary;
            } else {
              reports.set(fingerprint, {
                fingerprint,
                error_code,
                step,
                app_id,
                major,
                os,
                count: 1,
                devices: 1,
                first_seen: now,
                last_seen: now,
                versions,
                summary,
                status: 'open',
                note: '',
                last_payload: payload,
              });
            }
            return { ok: true };
          }
          if (sql === AGG_BUMP_SQL) {
            const [fingerprint, now, versions, payload] = stmt.params;
            const cur = reports.get(fingerprint);
            if (cur) {
              cur.count += 1;
              cur.last_seen = now;
              cur.versions = versions;
              cur.last_payload = payload;
            }
            return { ok: true };
          }
          if (sql === CLEANUP_SQL) {
            return { ok: true };
          }
          throw new Error(`unexpected run(): ${sql}`);
        },
      };
      return stmt;
    },
  };
}

function post(body, db) {
  const request = new Request('https://aibox.im/api/report', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return onRequest({ request, env: { TELEMETRY_DB: db }, waitUntil: () => undefined });
}

// ── parseReport ────────────────────────────────────────────────────────────
test('parseReport: 合法请求原样通过（未知字段丢弃）', () => {
  const r = parseReport({ ...base(), extra: 'ignored' });
  assert.equal(r.ok, true);
  assert.equal(r.report.errorCode, 'NET_ALL_CHANNELS_DEAD');
  assert.equal(r.report.step, 'download');
  assert.equal(r.report.extra, undefined);
});

test('parseReport: installHash 必须 64 位小写 hex（大写自动归一）', () => {
  assert.equal(parseReport(base({ installHash: 'A'.repeat(64) })).ok, true);
  assert.equal(parseReport(base({ installHash: HASH_A })).ok, true);
  assert.equal(parseReport(base({ installHash: 'abc' })).ok, false);
  assert.equal(parseReport(base({ installHash: 'z'.repeat(64) })).ok, false);
  assert.equal(parseReport(base({ installHash: 123 })).ok, false);
});

test('parseReport: 未知 step 归一为 other（新步骤不该让上报失败）', () => {
  const r = parseReport(base({ step: 'brand-new-step' }));
  assert.equal(r.ok, true);
  assert.equal(r.report.step, 'other');
});

test('parseReport: errorCode 缺失 → UNKNOWN；形状非法 → 拒绝', () => {
  assert.equal(parseReport(base({ errorCode: undefined })).report.errorCode, 'UNKNOWN');
  assert.equal(parseReport(base({ errorCode: 'has space' })).ok, false);
  assert.equal(parseReport(base({ errorCode: 'x'.repeat(80) })).ok, false);
});

test('parseReport: 诊断文本超长 → 截断并标 truncated（不拒绝）', () => {
  const r = parseReport(base({ diag: 'x'.repeat(40 * 1024) }));
  assert.equal(r.ok, true);
  assert.equal(r.report.truncated, true);
  assert.equal(r.report.diag.length, 32 * 1024);
});

test('parseReport: 诊断文本含控制字符 → 拒绝（防日志注入）', () => {
  assert.equal(parseReport(base({ diag: 'a\u0000b' })).ok, false);
  assert.equal(parseReport(base({ diag: 'a\nb\tc' })).ok, true);
});

test('parseReport: 时间线只留最近 20 步，非法状态整条拒绝', () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ at: i, step: 'download', status: 'ok', detail: `d${i}` }));
  const r = parseReport(base({ timeline: many }));
  assert.equal(r.ok, true);
  assert.equal(r.report.timeline.length, 20);
  assert.equal(r.report.timeline[19].detail, 'd29');
  assert.equal(parseReport(base({ timeline: [{ at: 1, step: 'download', status: 'weird', detail: '' }] })).ok, false);
});

test('parseReport: 版本/系统/架构必须合规', () => {
  for (const bad of ['1.2', 'v1.2.3', '', null]) assert.equal(parseReport(base({ appVersion: bad })).ok, false, String(bad));
  assert.equal(parseReport(base({ appVersion: '0.1.68-beta.1' })).ok, true);
  assert.equal(parseReport(base({ os: 'freebsd' })).ok, false);
  assert.equal(parseReport(base({ arch: 'mips' })).report.arch, '');
});

test('parseReport: 非对象 / 版本不对 → 拒绝', () => {
  assert.equal(parseReport(null).ok, false);
  assert.equal(parseReport([]).ok, false);
  assert.equal(parseReport('x').ok, false);
  assert.equal(parseReport(base({ v: 2 })).ok, false);
});

// ── 指纹 / 版本归并 ─────────────────────────────────────────────────────────
test('majorOf: 补丁版本归并到大版本', () => {
  assert.equal(majorOf('0.1.68'), '0.1');
  assert.equal(majorOf('1.2.3-beta.1'), '1.2');
  assert.equal(majorOf('1'), '1');
});

test('fingerprintOf: 同故障不同补丁版本 → 同指纹；不同步骤 → 不同指纹', async () => {
  const a = await fingerprintOf({ errorCode: 'E', step: 'download', appId: 'pi', appVersion: '0.1.68', os: 'macos' });
  const b = await fingerprintOf({ errorCode: 'E', step: 'download', appId: 'pi', appVersion: '0.1.69', os: 'macos' });
  const c = await fingerprintOf({ errorCode: 'E', step: 'verify', appId: 'pi', appVersion: '0.1.68', os: 'macos' });
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.match(a, /^[0-9a-f]{64}$/);
});

test('mergeVersions: 新的在前、去重、最多 5 个', () => {
  const v = mergeVersions('["0.1.67","0.1.66"]', '0.1.68');
  assert.deepEqual(JSON.parse(v), ['0.1.68', '0.1.67', '0.1.66']);
  assert.deepEqual(JSON.parse(mergeVersions(null, '0.1.68')), ['0.1.68']);
  let cur = '[]';
  for (const x of ['1.0.1', '1.0.2', '1.0.3', '1.0.4', '1.0.5', '1.0.6']) cur = mergeVersions(cur, x);
  assert.deepEqual(JSON.parse(cur), ['1.0.6', '1.0.5', '1.0.4', '1.0.3', '1.0.2']);
  assert.deepEqual(JSON.parse(mergeVersions('not json', '1.0.0')), ['1.0.0']);
});

// ── 脱敏 ───────────────────────────────────────────────────────────────────
test('redactText: key / 兑换码 / 上游品牌 / 家目录一律脱敏，且幂等', () => {
  const raw = [
    'OPENAI_API_KEY=sk-abcdefghijklmnop',
    'code ABX-1234-5678-9012',
    'anthropic key',
    'path /Users/hctem/Library/Logs/x.log',
    'win C:\\Users\\bob\\AppData\\x',
    'Authorization: Bearer abc.def',
  ].join('\n');
  const out = redactText(raw);
  assert.ok(!out.includes('sk-abcdefghijklmnop'), out);
  assert.ok(!out.includes('ABX-1234'), out);
  assert.ok(!/anthropic/i.test(out), out);
  assert.ok(!out.includes('hctem'), out);
  assert.ok(!out.includes('bob'), out);
  assert.ok(!out.includes('abc.def'), out);
  assert.equal(redactText(out), out);
});

test('redactReport: 现象/时间线/昵称/应用名一起过脱敏', () => {
  const r = redactReport(
    parseReport(
      base({
        summary: 'sk-abcdefghijklmnop 失效',
        nickname: 'bob',
        appName: 'OpenAI',
        timeline: [{ at: 1, step: 'download', status: 'fail', detail: 'key sk-zzzzzzzzzzzz' }],
      }),
    ).report,
  );
  assert.ok(!r.summary.includes('sk-abcdefghijklmnop'));
  assert.ok(!r.timeline[0].detail.includes('sk-zzzzzzzzzzzz'));
  assert.equal(r.appName, '[redacted]');
});

// ── 端点 ───────────────────────────────────────────────────────────────────
test('POST: 首次上报写聚合 + 明细（devices=1）', async () => {
  const db = fakeDb();
  const res = await post(base(), db);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, version: 1 });
  assert.equal(db.events.length, 1);
  const fp = await fingerprintOf(parseReport(base()).report);
  const agg = db.reports.get(fp);
  assert.equal(agg.count, 1);
  assert.equal(agg.devices, 1);
  assert.equal(agg.app_id, 'pi');
  assert.equal(agg.major, '0.1');
  assert.deepEqual(JSON.parse(agg.versions), ['0.1.68']);
});

test('POST: 同机同指纹 24h 内重复 → 只 count+1，不加明细行、devices 不变', async () => {
  const db = fakeDb();
  await post(base(), db);
  const res = await post(base(), db);
  assert.deepEqual(await res.json(), { ok: true, deduped: true, reason: 'duplicate' });
  assert.equal(db.events.length, 1);
  const fp = await fingerprintOf(parseReport(base()).report);
  const agg = db.reports.get(fp);
  assert.equal(agg.count, 2);
  assert.equal(agg.devices, 1);
});

test('POST: 另一台机器报同一指纹 → devices+1，明细 +1', async () => {
  const db = fakeDb();
  await post(base(), db);
  await post(base({ installHash: HASH_B }), db);
  const fp = await fingerprintOf(parseReport(base()).report);
  const agg = db.reports.get(fp);
  assert.equal(agg.count, 2);
  assert.equal(agg.devices, 2);
  assert.equal(db.events.length, 2);
});

test('POST: 同机 24h 超过 10 份 → deduped rate，且不再写库', async () => {
  const now = Date.now();
  const fp = await fingerprintOf(parseReport(base()).report);
  const events = Array.from({ length: REPORT_DEVICE_DAILY_LIMIT }, (_, i) => ({
    id: i + 1,
    fingerprint: `${i}`.padStart(64, '0'),
    install_hash: HASH_A,
    created_at: now - 1000,
  }));
  const db = fakeDb({ events });
  const res = await post(base(), db);
  assert.deepEqual(await res.json(), { ok: true, deduped: true, reason: 'rate' });
  assert.equal(db.reports.size, 0);
  assert.equal(events.length, REPORT_DEVICE_DAILY_LIMIT);
  // 24h 之前的事件不算
  events.forEach((e) => (e.created_at = now - DEDUPE_WINDOW_MS - 60_000));
  const ok = await post(base(), db);
  assert.equal((await ok.json()).ok, true);
  assert.equal(db.reports.get(fp).count, 1);
});

test('POST: 坏 JSON / 超大 body / 非法字段 → 200 但不写库', async () => {
  const db = fakeDb();
  assert.equal((await post('{not json', db)).status, 200);
  assert.equal((await post('x'.repeat(REPORT_MAX_BODY_BYTES + 1), db)).status, 200);
  assert.equal((await post(base({ installHash: 'nope' }), db)).status, 200);
  assert.equal(db.events.length, 0);
});

test('POST: D1 没绑 → 仍然 200（fail-quiet）', async () => {
  const request = new Request('https://aibox.im/api/report', { method: 'POST', body: JSON.stringify(base()) });
  const res = await onRequest({ request, env: {} });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, deduped: true, reason: 'disabled' });
});

test('POST: D1 抛异常 → 200（fail-quiet），不把内部错误暴露给客户端', async () => {
  const db = {
    prepare() {
      throw new Error('D1 down');
    },
  };
  const orig = console.error;
  console.error = () => undefined;
  try {
    const res = await post(base(), db);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: false, error: 'internal' });
  } finally {
    console.error = orig;
  }
});

test('OPTIONS 预检 + 非 POST 方法', async () => {
  const db = fakeDb();
  const pre = await onRequest({ request: new Request('https://aibox.im/api/report', { method: 'OPTIONS' }), env: { TELEMETRY_DB: db } });
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), '*');
  const get = await onRequest({ request: new Request('https://aibox.im/api/report'), env: { TELEMETRY_DB: db } });
  assert.equal(get.status, 405);
});

test('隐私：请求体自带的 ip / userAgent 一律丢弃（表里没有这些列）', async () => {
  const db = fakeDb();
  await post({ ...base(), ip: '1.2.3.4', userAgent: 'curl', referer: 'x' }, db);
  const stored = db.events[0].payload;
  assert.ok(!stored.includes('1.2.3.4'));
  assert.ok(!stored.includes('curl'));
  assert.ok(!stored.includes('referer'));
});
