// Offline unit tests for scripts/restore-check.mjs pure functions (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ERROR_CODE_ALERT_MIN,
  RESTORE_TOTAL_ALERT,
  buildIssueBody,
  buildIssueTitle,
  evaluateRestore,
  fetchDay,
  pendingRestoreAlerts,
  yesterdayUTC,
} from './restore-check.mjs';

test('yesterdayUTC is the bounded previous UTC day', () => {
  assert.equal(yesterdayUTC(new Date('2026-12-03T23:59:59Z')), '2026-12-02');
  assert.equal(yesterdayUTC(new Date('2026-12-03T00:00:00Z')), '2026-12-02');
});

test('thresholds: 70% of receiver hard cap; any error code counts', () => {
  assert.equal(RESTORE_TOTAL_ALERT, 140); // 70% × 200-write daily cap
  assert.equal(ERROR_CODE_ALERT_MIN, 1);
});

test('evaluateRestore: dormant day (0 events / only ok) is silent', () => {
  assert.deepEqual(evaluateRestore({ date: '2026-12-02', total: 0, codes: {} }), []);
  assert.deepEqual(evaluateRestore({ total: 139, codes: { ok: 139 } }), []);
  assert.deepEqual(evaluateRestore({ total: 0, codes: { ok: 0 } }), []);
});

test('evaluateRestore: total over threshold alerts', () => {
  const alerts = evaluateRestore({ total: RESTORE_TOTAL_ALERT + 1, codes: { ok: RESTORE_TOTAL_ALERT + 1 } });
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].key, 'total');
  assert.ok(alerts[0].detail.includes('141'));
});

test('evaluateRestore: any non-ok code at/above minimum alerts', () => {
  const alerts = evaluateRestore({ total: 2, codes: { ok: 1, RESTORE_NO_MANIFEST: 1 } });
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].key, 'codes');
  assert.ok(alerts[0].detail.includes('RESTORE_NO_MANIFEST×1'));
  // 低于最小值的错误码不告警
  assert.deepEqual(evaluateRestore({ total: 1, codes: { ok: 1, RESTORE_TOO_LARGE: 0 } }), []);
});

test('evaluateRestore: malformed payloads never throw and never false-alert', () => {
  for (const bad of [null, undefined, {}, { total: 'NaN', codes: null }, { total: -5, codes: 'x' }]) {
    assert.doesNotThrow(() => evaluateRestore(bad));
    assert.ok(Array.isArray(evaluateRestore(bad)));
  }
  // 总量是字符串数字时按数值比较
  assert.equal(evaluateRestore({ total: '141', codes: {} })[0]?.key, 'total');
});

test('buildIssueTitle is deterministic with date + alert details', () => {
  const title = buildIssueTitle('2026-12-02', [
    { key: 'total', detail: 'total 150 > 140' },
    { key: 'codes', detail: 'error codes RESTORE_NO_MANIFEST×2' },
  ]);
  assert.equal(title, 'Restore events 2026-12-02: total 150 > 140; error codes RESTORE_NO_MANIFEST×2');
});

test('pendingRestoreAlerts: same key covered by an issue created today is skipped', () => {
  const now = new Date('2026-12-03T04:00:00Z');
  const alerts = [
    { key: 'total', detail: 'total 150 > 140' },
    { key: 'codes', detail: 'error codes RESTORE_NO_MANIFEST×2' },
  ];
  const existing = [{ title: 'Restore events 2026-12-02: total 150 > 140', createdAt: '2026-12-03T03:10:00Z' }];
  assert.deepEqual(pendingRestoreAlerts(alerts, existing, now).map((a) => a.key), ['codes']);
  // 昨日的 issue 不挡今日
  assert.equal(pendingRestoreAlerts(alerts, [{ title: 'Restore events 2026-12-01: total 999 > 140', createdAt: '2026-12-02T03:10:00Z' }], now).length, 2);
  // 无既有 issue → 全部 pending
  assert.equal(pendingRestoreAlerts(alerts, [], now).length, 2);
  assert.equal(pendingRestoreAlerts(alerts, null, now).length, 2);
});

test('buildIssueBody: table of codes + trigger line, no PII fields', () => {
  const body = buildIssueBody('2026-12-02', { total: 3, codes: { ok: 2, RESTORE_NO_MANIFEST: 1 } }, [{ key: 'codes', detail: 'error codes RESTORE_NO_MANIFEST×1' }]);
  assert.ok(body.includes('| RESTORE_NO_MANIFEST | 1 |'));
  assert.ok(body.includes('| ok | 2 |'));
  assert.ok(body.includes('error codes RESTORE_NO_MANIFEST×1'));
  for (const forbidden of ['ip', 'user-agent', 'appId']) assert.ok(!body.toLowerCase().includes(forbidden), forbidden);
  // 空天也有可读表格
  assert.ok(buildIssueBody('2026-12-02', { total: 0, codes: {} }, []).includes('| (none) | 0 |'));
});

test('fetchDay: validates HTTP status and payload shape', async () => {
  const ok = await fetchDay('2026-12-02', { fetchFn: async () => new Response(JSON.stringify({ date: '2026-12-02', total: 0, codes: {} })) });
  assert.equal(ok.total, 0);
  await assert.rejects(() => fetchDay('2026-12-02', { fetchFn: async () => new Response('nope', { status: 502 }) }), /HTTP 502/);
  await assert.rejects(() => fetchDay('2026-12-02', { fetchFn: async () => new Response(JSON.stringify({ foo: 1 })) }), /unexpected shape/);
  await assert.rejects(() => fetchDay('2026-12-02', { fetchFn: async () => { throw new Error('net down'); } }), /net down/);
});
