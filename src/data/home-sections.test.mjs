import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORY_ORDER,
  categoryEntries,
  categoryKey,
  groupByCategory,
  hasOneKey,
  pickRecommended,
  recommendReason,
} from './home-sections.ts';

const app = (id, extra = {}) => ({
  id,
  name: id,
  ...extra,
});

// ── 容错：缺 category / 脏值绝不让首页炸 ────────────────────────────────
test('missing or blank category falls back to other', () => {
  assert.equal(categoryKey(undefined), 'other');
  assert.equal(categoryKey(''), 'other');
  assert.equal(categoryKey('   '), 'other');
  assert.equal(categoryKey(null), 'other');
  assert.equal(categoryKey(42), 'other');
  assert.equal(categoryKey(' Agent '), 'agent');
});

test('grouping keeps unknown categories, puts other last, never throws', () => {
  const groups = groupByCategory([
    app('a', { category: undefined }),
    app('b', { category: 'chat' }),
    app('c', { category: 'totally-new-kind' }),
    app('d', { category: 'agent' }),
    app('e'),
  ]);
  assert.deepEqual(
    groups.map((g) => g.key),
    ['agent', 'chat', 'totally-new-kind', 'other'],
  );
  assert.deepEqual(groups.find((g) => g.key === 'other')?.apps.map((x) => x.id), ['a', 'e']);
  // 未知分类标签回落为原值，绝不出现 undefined
  assert.equal(groupByCategory([app('x', { category: 'custom' })])[0].label, 'custom');
});

test('category order follows CATEGORY_ORDER and inside-group order is preserved', () => {
  const groups = groupByCategory(
    [
      app('m1', { category: 'media' }),
      app('c1', { category: 'coding' }),
      app('m2', { category: 'media' }),
      app('l1', { category: 'local-llm' }),
    ],
    (k) => `L:${k}`,
  );
  assert.deepEqual(
    groups.map((g) => g.key),
    ['local-llm', 'coding', 'media'],
  );
  assert.deepEqual(groups.map((g) => g.label), ['L:local-llm', 'L:coding', 'L:media']);
  assert.deepEqual(groups.find((g) => g.key === 'media')?.apps.map((x) => x.id), ['m1', 'm2']);
  // 每个已知分类都覆盖在 CATEGORY_ORDER 里（供分类入口 chips 用）
  assert.ok(CATEGORY_ORDER.includes('other'));
});

test('empty input yields empty groups/entries/recommendations (no crash)', () => {
  assert.deepEqual(groupByCategory([]), []);
  assert.deepEqual(categoryEntries([]), []);
  assert.deepEqual(pickRecommended([]), []);
});

// ── 推荐：最多 8 张、确定性、理由只用真实字段 ─────────────────────────
test('recommendations are capped at 8 and deterministic', () => {
  const apps = Array.from({ length: 20 }, (_, i) => app(`a${i}`, { popularity: 3, difficulty: 3 }));
  const first = pickRecommended(apps);
  assert.equal(first.length, 8);
  assert.deepEqual(first.map((r) => r.app.id), apps.slice(0, 8).map((a) => a.id));
  assert.deepEqual(pickRecommended(apps), first);
});

test('higher popularity and lower difficulty win; one-key support breaks ties upward', () => {
  const apps = [
    app('low', { popularity: 2, difficulty: 4 }),
    app('hard', { popularity: 5, difficulty: 5 }),
    app('easy', { popularity: 5, difficulty: 1 }),
    app('onekey', { popularity: 5, difficulty: 1, keyProviders: ['TokensHubs', 'openai'] }),
  ];
  assert.deepEqual(pickRecommended(apps, 4).map((r) => r.app.id), ['onekey', 'easy', 'hard', 'low']);
});

test('recommendation reasons derive from real fields only', () => {
  assert.equal(recommendReason({ difficulty: 1, keyProviders: ['tokenshubs'] }), 'beginnerOneKey');
  assert.equal(recommendReason({ difficulty: 4, keyProviders: ['TokensHubs'] }), 'oneKey');
  assert.equal(recommendReason({ difficulty: 2 }), 'beginner');
  assert.equal(recommendReason({ difficulty: 3, popularity: 5 }), 'popular');
  assert.equal(recommendReason({ difficulty: 3, popularity: 2 }), 'general');
  // 缺字段：按中性默认处理（难度 3 / 热门 3），不抛错
  assert.equal(recommendReason({}), 'general');
  assert.equal(hasOneKey({}), false);
  assert.equal(hasOneKey({ keyProviders: ['openai'] }), false);
});

test('category entries carry counts and labels for chips', () => {
  const entries = categoryEntries(
    [app('x', { category: 'agent' }), app('y', { category: 'agent' }), app('z')],
    (k) => k.toUpperCase(),
  );
  assert.deepEqual(entries, [
    { key: 'agent', label: 'AGENT', count: 2 },
    { key: 'other', label: 'OTHER', count: 1 },
  ]);
});
