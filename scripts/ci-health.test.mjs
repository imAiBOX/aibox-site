// ci-health 纯函数单测（`node --test scripts/ci-health.test.mjs`）。
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_REPOS,
  reposFrom,
  FAIL_CONCLUSIONS,
  latestCompleted,
  isFailing,
  withinGrace,
  ageHours,
  repoVerdict,
  scheduleVerdict,
} from './ci-health.mjs';

const NOW = new Date('2026-12-14T02:00:00Z');
const run = (over = {}) => ({
  name: 'CI',
  status: 'completed',
  conclusion: 'success',
  created_at: '2026-12-13T17:00:00Z',
  updated_at: '2026-12-13T17:30:00Z',
  html_url: 'https://example.invalid/run',
  ...over,
});

test('FAIL_CONCLUSIONS 排除 cancelled（tag 构建排队取消是我们主动行为）', () => {
  assert.deepEqual([...FAIL_CONCLUSIONS], ['failure', 'timed_out', 'startup_failure']);
  assert.equal(isFailing(run({ conclusion: 'cancelled' })), false);
  assert.equal(isFailing(run({ conclusion: 'startup_failure' })), true);
  assert.equal(isFailing(null), false);
});

test('latestCompleted 只看已完成，并按 updated_at 取最新', () => {
  const runs = [
    run({ conclusion: 'success', updated_at: '2026-12-13T10:00:00Z' }),
    run({ conclusion: 'failure', updated_at: '2026-12-13T12:00:00Z' }),
    { status: 'in_progress', conclusion: null, created_at: '2026-12-14T01:50:00Z' },
  ];
  assert.equal(latestCompleted(runs).conclusion, 'failure');
  // 失败之后已经绿了 = 已修复，不报警。
  const fixed = [run({ conclusion: 'failure', updated_at: '2026-12-13T12:00:00Z' }), run({ conclusion: 'success', updated_at: '2026-12-13T13:00:00Z' })];
  assert.equal(repoVerdict('imAiBOX/aibox-site', fixed, NOW).state, 'ok');
  assert.equal(latestCompleted([]), null);
  assert.equal(latestCompleted(undefined), null);
});

test('withinGrace 只对刚结束的运行生效', () => {
  const fresh = run({ conclusion: 'failure', updated_at: '2026-12-14T01:50:00Z' });
  const old = run({ conclusion: 'failure', updated_at: '2026-12-13T20:00:00Z' });
  assert.equal(withinGrace(fresh, NOW, 30 * 60 * 1000), true);
  assert.equal(withinGrace(old, NOW, 30 * 60 * 1000), false);
  assert.equal(withinGrace({}, NOW, 1000), false);
});

test('repoVerdict：失败且过宽限期 = fail；宽限期内 = pending；无运行 = unknown', () => {
  assert.equal(repoVerdict('r', [run({ conclusion: 'failure', updated_at: '2026-12-13T20:00:00Z' })], NOW).state, 'fail');
  assert.equal(repoVerdict('r', [run({ conclusion: 'failure', updated_at: '2026-12-14T01:55:00Z' })], NOW).state, 'pending');
  assert.equal(repoVerdict('r', [], NOW).state, 'unknown');
  assert.equal(repoVerdict('r', [{ status: 'queued', conclusion: null }], NOW).state, 'unknown');
});

test('ageHours / scheduleVerdict：36 小时没跑就提醒（GitHub 60 天无活动会禁用 schedule）', () => {
  assert.equal(Math.round(ageHours('2026-12-12T02:00:00Z', NOW)), 48);
  assert.equal(ageHours('nonsense', NOW), null);
  assert.equal(scheduleVerdict('usage-alert', '2026-12-12T02:00:00Z', NOW).state, 'stale');
  assert.equal(scheduleVerdict('usage-alert', '2026-12-14T00:00:00Z', NOW).state, 'ok');
  assert.equal(scheduleVerdict('usage-alert', undefined, NOW).state, 'unknown');
});

test('reposFrom：默认只查两个公开仓，私有仓只能从 secret 注入', () => {
  assert.deepEqual([...DEFAULT_REPOS], ['imAiBOX/aibox-site', 'imAiBOX/aibox-registry']);
  assert.deepEqual(reposFrom(undefined), [...DEFAULT_REPOS]);
  assert.deepEqual(reposFrom(''), [...DEFAULT_REPOS]);
  // 去重 + 过滤非法项
  assert.deepEqual(reposFrom('imAiBOX/aibox-site, owner/extra-repo ,bad,/,x/y/z'), [
    'imAiBOX/aibox-site',
    'imAiBOX/aibox-registry',
    'owner/extra-repo',
  ]);
});
