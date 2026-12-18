import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORY_ORDER,
  categoryEntries,
  categoryKey,
  groupByCategory,
  hasOneKey,
  hasProvenPopularity,
  normalizeCategoryOrder,
  normalizeRecommend,
  pickRecommended,
  recommendReason,
  recommendScore,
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
  // 顺序按 CATEGORY_ORDER（2026-12-08 裁决：agent 最前，其后 chat），未知分类排 other 之前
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
    ['coding', 'local-llm', 'media'],
  );
  assert.deepEqual(groups.map((g) => g.label), ['L:coding', 'L:local-llm', 'L:media']);
  assert.deepEqual(groups.find((g) => g.key === 'media')?.apps.map((x) => x.id), ['m1', 'm2']);
  // 每个已知分类都覆盖在 CATEGORY_ORDER 里（供分类入口 chips 用）
  assert.ok(CATEGORY_ORDER.includes('other'));
  // 2026-12-08 用户裁决：智能体（agent）永远是第一个分类入口
  assert.equal(CATEGORY_ORDER[0], 'agent');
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

test('unpinned recommendations rank by downloads+installs heat, then views, then registry order', () => {
  const apps = [app('a'), app('b'), app('c'), app('d')];
  const stats = {
    downloads: { a: 1, b: 2 },
    installs: { a: 2, b: 1, c: 5 },
    views: { a: 100, d: 10 },
  };
  // heat: c=5; a=3,b=3 → views a=100 > b=0; d=0
  assert.deepEqual(
    pickRecommended(apps, { max: 8, stats }).map((r) => r.app.id),
    ['c', 'a', 'b', 'd'],
  );
  // 并列热度/浏览 → 保持 registry 原始顺序
  assert.deepEqual(
    pickRecommended(apps, { max: 8, stats: { downloads: { d: 1, b: 1 } } }).map((r) => r.app.id),
    ['b', 'd', 'a', 'c'],
  );
});

test('pinned apps come first in pin order; hidden/unknown/duplicate skipped; heat fills to max', () => {
  const apps = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => app(id));
  const stats = {
    downloads: { b: 5, d: 4, e: 3, f: 1 },
    installs: { c: 9 },
    views: {},
  };
  const out = pickRecommended(apps, {
    max: 4,
    pin: ['e', 'ghost', 'e', 'a', 'c'],
    hide: ['c'],
    stats,
  });
  // pin 归一 → ['e','a']（c 被 hide 覆盖、ghost 不存在、重复 e 去掉）；余下按热度补满 b、d
  assert.deepEqual(out.map((r) => r.app.id), ['e', 'a', 'b', 'd']);
  // 携带推荐理由（真实字段）
  assert.ok(out.every((r) => typeof r.reason === 'string' && r.reason.length > 0));
  // 兼容旧调用：第二个参数传数字 = max
  assert.deepEqual(pickRecommended(apps, 2).map((r) => r.app.id), ['a', 'b']);
});

test('hide removes an app from heat ranking; empty pin list = pure heat order', () => {
  const apps = ['a', 'b', 'c'].map((id) => app(id));
  const stats = { downloads: { c: 8, b: 3, a: 1 } };
  assert.deepEqual(
    pickRecommended(apps, { max: 8, pin: [], hide: ['c'], stats }).map((r) => r.app.id),
    ['b', 'a'],
  );
});

test('normalizeRecommend cleans junk, dedupes, and lets hide override pin', () => {
  assert.deepEqual(normalizeRecommend(undefined), { pin: [], hide: [] });
  assert.deepEqual(normalizeRecommend('junk'), { pin: [], hide: [] });
  assert.deepEqual(
    normalizeRecommend({ pin: [' a ', 'a', 42, '', 'b', 'c'], hide: ['c', 'c', null] }),
    { pin: ['a', 'b'], hide: ['c'] },
  );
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

// ── 分类枚举（registry 2026-12 扩到 17 类）：覆盖 + 标签 + 顺序 ────────────
// 与 aibox-registry/schemas/app.schema.json 的 category enum 同一集合。
const REGISTRY_ENUM = [
  'agent',
  'chat',
  'local-llm',
  'local-server',
  'coding',
  'devtool',
  'knowledge',
  'media',
  'audio',
  'video',
  'image-tool',
  'notes',
  'translate',
  'automation',
  'productivity',
  'utility',
  'other',
];

test('CATEGORY_ORDER covers every registry enum value exactly once, other last', () => {
  assert.deepEqual([...CATEGORY_ORDER].sort(), [...REGISTRY_ENUM].sort());
  assert.equal(new Set(CATEGORY_ORDER).size, CATEGORY_ORDER.length);
  assert.equal(CATEGORY_ORDER[CATEGORY_ORDER.length - 1], 'other');
});

test('every CATEGORY_ORDER key has an en + zh label (no raw keys leak to chips)', async () => {
  const { pt } = await import('../i18n/pages.ts');
  for (const lang of ['en', 'zh']) {
    const labels = pt(lang).apps.categories;
    for (const key of CATEGORY_ORDER) {
      assert.equal(typeof labels[key], 'string', `${lang} missing label for ${key}`);
      assert.ok(labels[key].trim().length > 0, `${lang} empty label for ${key}`);
    }
  }
});

test('missing labels fall back to the raw key instead of undefined', () => {
  // 场景：registry 枚举先加值、文案稍后补 → 标签表缺键时首页/目录绝不能出 undefined
  const partial = { coding: 'Coding', chat: 'Chat' };
  const labelFor = (key) => partial[key] ?? key;
  const entries = categoryEntries(
    [
      app('a', { category: 'audio' }),
      app('b', { category: 'coding' }),
      app('c', { category: 'local-server' }),
    ],
    labelFor,
  );
  assert.deepEqual(
    entries.map((e) => e.label),
    ['Coding', 'local-server', 'audio'], // 顺序按 CATEGORY_ORDER；缺标签回落 key
  );
  assert.ok(entries.every((e) => typeof e.label === 'string' && e.label.length > 0));
});

test('17 categories group in CATEGORY_ORDER (deterministic, other always last)', () => {
  const apps = [...REGISTRY_ENUM].reverse().map((c, i) => app(`x${i}`, { category: c }));
  const keys = groupByCategory(apps).map((g) => g.key);
  assert.deepEqual(keys, [...CATEGORY_ORDER]);
});

// ── 推荐理由/兼容评分函数仍按真实 registry 字段计算 ──────────────────────
test('recommendScore marks unproven apps lower than identical proven ones', () => {
  const proven = { popularity: 3, difficulty: 2 };
  const unproven = { difficulty: 2 };
  assert.ok(recommendScore(unproven) < recommendScore(proven));
  assert.equal(hasProvenPopularity({}), false);
  assert.equal(hasProvenPopularity({ popularity: 3 }), true);
  assert.equal(hasProvenPopularity({ popularity: 0 }), false);
  // 真实 registry 已全量标注 popularity → 现有 44 个应用都不吃降权
  assert.equal(recommendScore({ popularity: 5, difficulty: 3, keyProviders: ['TokensHubs'] }), 9);
});

// ── 分类顺序：registry categoriesOrder 为真源，缺省回落 CATEGORY_ORDER ──────────
test('grouping can be driven by an explicit order (registry categoriesOrder)', () => {
  const apps = [app('a1', { category: 'agent' }), app('c1', { category: 'coding' }), app('u1', { category: 'utility' })];
  const keys = (order) => groupByCategory(apps, (k) => k, order).map((g) => g.key);
  assert.deepEqual(keys(['utility', 'coding', 'agent']), ['utility', 'coding', 'agent']);
  // other 永远收口，即使调用方把它放在最前
  const withOther = [app('o1', { category: 'other' }), app('a1', { category: 'agent' })];
  assert.deepEqual(groupByCategory(withOther, (k) => k, ['other', 'agent']).map((g) => g.key), ['agent', 'other']);
  // 未列出的已知分类按「首次出现」排在 other 之前（不会消失）
  assert.deepEqual(keys(['coding']), ['coding', 'agent', 'utility']);
  // categoryEntries 走同一参数
  assert.deepEqual(categoryEntries(apps, (k) => k, ['utility']).map((c) => c.key), ['utility', 'agent', 'coding']);
});

test('normalizeCategoryOrder drops junk, dedupes, fills gaps and pins other last', () => {
  // registry 没给 → 后备顺序（浅拷贝，调用方改不到常量）
  const fallback = normalizeCategoryOrder(undefined);
  assert.deepEqual(fallback, [...CATEGORY_ORDER]);
  assert.notEqual(fallback, CATEGORY_ORDER);
  assert.deepEqual(normalizeCategoryOrder([]), [...CATEGORY_ORDER]);
  assert.deepEqual(normalizeCategoryOrder('agent,coding'), [...CATEGORY_ORDER]);

  // 后台给的真顺序：脏值/未知值/重复/空白全部丢掉，缺的已知分类补在 other 前
  const cleaned = normalizeCategoryOrder([' utility ', 'utility', 'not-a-category', '', 42, 'other', 'agent']);
  assert.deepEqual(cleaned.slice(0, 3), ['utility', 'agent', 'coding']);
  assert.equal(cleaned.at(-1), 'other');
  assert.equal(cleaned.length, CATEGORY_ORDER.length);
  assert.equal(new Set(cleaned).size, cleaned.length);

  // other 缺失也要补到最后
  assert.equal(normalizeCategoryOrder(CATEGORY_ORDER.filter((k) => k !== 'other')).at(-1), 'other');
});
