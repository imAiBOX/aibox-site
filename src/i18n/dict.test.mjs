// 字典 parity 单测（node --test）。
//
// 为什么需要：13 语种靠「en 基线 + 逐键回落」活着。这套机制最容易坏在两处：
//   ① `zh` 里写了一个 en 没有的 key（页面上永远拿不到它 → 静默丢文案）；
//   ② 回落退化成「整块替换」（zh 只翻了 2 条，其余变成 undefined 或英文混排）。
// 下面五条断言把这两类事故钉死在 CI 里。
import test from 'node:test';
import assert from 'node:assert/strict';

import { dict, t, LANGS, langLabel, TRANSLATED_ROUTES } from './dict.ts';
import { SITE_LANGS } from '../lib/langs.ts';

/**
 * 摊平成叶子：数组 / 函数 / 字面量算叶子（与 mergeFallback 的合并粒度一致 ——
 * 数组整体替换，逐元素合并不做）。
 */
function leaves(value, prefix = '', out = new Map()) {
  const isPlain = typeof value === 'object' && value !== null && !Array.isArray(value);
  if (!isPlain) {
    out.set(prefix, value);
    return out;
  }
  for (const [k, v] of Object.entries(value)) leaves(v, prefix ? `${prefix}.${k}` : k, out);
  return out;
}

const enLeaves = leaves(dict.en);
const zhLeaves = leaves(dict.zh);

test('en baseline: every leaf is a non-empty string, a function, or a non-empty array', () => {
  assert.ok(enLeaves.size > 100, `en 叶子太少（${enLeaves.size}）`);
  for (const [key, value] of enLeaves) {
    assert.notEqual(value, undefined, `en.${key} 是 undefined`);
    if (typeof value === 'string') assert.ok(value.trim().length > 0, `en.${key} 是空字符串`);
    else if (Array.isArray(value)) assert.ok(value.length > 0, `en.${key} 是空数组`);
    else assert.equal(typeof value, 'function', `en.${key} 既不是字符串/函数/数组（${typeof value}）`);
  }
});

test('zh only narrows the baseline: every zh leaf key exists in en', () => {
  for (const key of zhLeaves.keys()) {
    assert.ok(enLeaves.has(key), `zh.${key} 在 en 里不存在（多余键，永远不会被用到）`);
  }
});

test('unknown language falls back to pure English (t(zz) === t(en))', () => {
  // 13 语种已全部翻译，这里只剩「不认识的标签」这一条回落路径
  assert.deepEqual(t('zz'), t('en'));
  assert.deepEqual(t('pt-BR'), t('en'), '未登记的 BCP-47 变体也回落英文（路由只认 13 个段）');
  assert.deepEqual(t('klingon'), t('en'), '未知语种也必须纯英文，不能抛错');
  assert.deepEqual(t('en'), dict.en);
});

test('translated languages narrow the baseline without gaps', () => {
  for (const route of TRANSLATED_ROUTES) {
    const merged = leaves(t(route));
    assert.equal(merged.size, enLeaves.size, `${route} 的叶子数应与 en 一致`);
    const own = leaves(dict[route]);
    for (const key of own.keys()) {
      assert.ok(enLeaves.has(key), `${route}.${key} 在 en 里不存在（多余键）`);
    }
    for (const [key, value] of merged) assert.notEqual(value, undefined, `t('${route}').${key} 是 undefined`);
  }
});

test('translated set matches the site language table (no virtual localization)', () => {
  const flagged = SITE_LANGS.filter((l) => l.translated).map((l) => l.route);
  assert.deepEqual([...flagged].sort(), [...TRANSLATED_ROUTES].sort());
  for (const route of TRANSLATED_ROUTES) {
    assert.equal(t(route).hero.title, dict[route].hero.title, `${route} 没有真正覆盖 en 的 hero.title`);
  }
  assert.equal(t('zh-tw').hero.title, dict['zh-tw'].hero.title);
  assert.equal(t('ja').hero.title, dict.ja.hero.title);
  assert.equal(t('ko').hero.title, dict.ko.hero.title);
});

test('zh falls back per key, not per block', () => {
  const merged = leaves(t('zh'));
  for (const [key, value] of enLeaves) {
    if (zhLeaves.has(key)) {
      // 已翻译：用中文值（函数/数组按引用比较）
      assert.equal(merged.get(key), zhLeaves.get(key), `zh.${key} 未生效`);
    } else {
      // 未翻译：**该键**保留英文（而不是整块变空/变 undefined）
      assert.equal(merged.get(key), value, `zh.${key} 应回落英文`);
    }
  }
  // 抽样确认中英文真的不同（防止 zh 被误写成 en 的拷贝 = 假翻译）
  assert.equal(t('zh').hero.title, '装到能用为止。');
  assert.equal(t('en').hero.title, 'Installed until it works.');
});

test('non-Chinese site dict does not hardcode the Chinese brand nickname', () => {
  for (const route of SITE_LANGS.map((l) => l.route)) {
    if (route === 'zh' || route === 'zh-tw') continue;
    assert.ok(!JSON.stringify(t(route)).includes('智能盒子'), `${route} 的文案仍硬编码「智能盒子」`);
    assert.ok(!JSON.stringify(t(route)).includes('中文名'), `${route} 的文案仍包含「中文名」标签`);
  }
});

test('no leaf in any supported language resolves to undefined', () => {
  for (const lang of LANGS) {
    const merged = leaves(t(lang));
    assert.equal(merged.size, enLeaves.size, `${lang} 的叶子数应与 en 一致（无缺键/多键）`);
    for (const [key, value] of merged) assert.notEqual(value, undefined, `t('${lang}').${key} 是 undefined`);
  }
  // 语种自称（菜单显示）全部就位
  for (const lang of LANGS) assert.ok(langLabel[lang]?.trim(), `${lang} 缺自称`);
});
