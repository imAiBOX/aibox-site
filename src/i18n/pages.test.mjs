// 内容页（pages.ts）分组级 i18n 单测。
//
// 机制：en 是完整基线；zh 是完整副本；其余 11 语种是「按顶层分组可选」的部分译文，
// `pt(lang)` 用**整组替换**合并（partial 里出现的组整体顶掉 en 的同名组），缺的组回落英文。
//
// 这套机制最容易坏在三处，下面逐个钉住：
//   ① 某个语种文件里写了 en 没有的分组（页面上永远拿不到 → 静默丢文案）；
//   ② 合并退化成「逐键回落」，一页里出现「按钮德语、正文英文」的中英混排；
//   ③ 语种清单与 langs.ts 脱钩（新增语种忘了登记 partials，或反过来）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pt, pagesDict } from './pages.ts';
import { LANG_ROUTES } from '../lib/langs.ts';

/** 已交付内容页译文的语种（含完整副本 zh，以及 11 个部分译文）。 */
const TRANSLATED_PAGES = ['zh', 'zh-tw', 'ja', 'ko', 'fr', 'de', 'es', 'pt', 'id', 'hi', 'vi', 'tr'];

/**
 * 已交付的分组 = 「11 语种都填了内容」的组，**从文件系统自动推导**。
 *
 * 为什么不再手写清单：译文是按「组 × 语种」分批产出的（src/i18n/parts/），
 * 手写清单必然滞后 —— 新交付一组就红，或者忘了加就没有任何测试覆盖。
 * 这里直接问「这个组在 11 个语种里是否都有非空片段」。
 */
const PART_LANGS = ['zh-tw', 'ja', 'ko', 'fr', 'de', 'es', 'pt', 'id', 'hi', 'vi', 'tr'];
const partsDir = join(dirname(fileURLToPath(import.meta.url)), 'parts');
const partFiles = new Set(readdirSync(partsDir).filter((f) => f.endsWith('.ts')));
const filled = new Map();
for (const f of partFiles) {
  const mod = (await import(`./parts/${f}`)).default;
  const [group, lang] = f.split('.');
  if (!filled.has(lang)) filled.set(lang, new Set());
  if (Object.keys(mod[group] ?? {}).length > 0) filled.get(lang).add(group);
}
const SHIPPED_GROUPS = ['download', 'faq', 'apps', 'landing', 'chrome'].concat(
  [...partFiles]
    .map((f) => f.split('.')[0])
    .filter((g) => PART_LANGS.every((l) => filled.get(l)?.has(g))),
);

const en = pagesDict.en;
const enGroups = Object.keys(en);

test('en 基线齐全，且每个语种都解析得到同一套顶层分组', () => {
  for (const route of LANG_ROUTES) {
    const dict = pt(route);
    assert.deepEqual(Object.keys(dict).sort(), [...enGroups].sort(), `${route} 的顶层分组必须与 en 一致`);
  }
});

test('已交付语种：每个已交付分组都翻过，且不再等于英文原文', () => {
  for (const route of TRANSLATED_PAGES) {
    const dict = pt(route);
    for (const group of SHIPPED_GROUPS) {
      assert.ok(dict[group], `${route}.${group} 缺失`);
    }
    if (route === 'en') continue;
    // 每个交付分组至少有一处与英文不同（防「抄了 en 当译文」）
    for (const group of SHIPPED_GROUPS) {
      assert.notDeepEqual(dict[group], en[group], `${route}.${group} 与 en 完全相同，等于没翻`);
    }
  }
});

test('分组级合并：未交付的分组整组回落英文，不出现中英混排', () => {
  for (const route of TRANSLATED_PAGES) {
    if (route === 'zh') continue; // zh 是完整副本，不存在回落
    const dict = pt(route);
    for (const group of enGroups) {
      if (SHIPPED_GROUPS.includes(group)) continue;
      assert.deepEqual(dict[group], en[group], `${route}.${group} 未交付，必须整组等于英文`);
    }
  }
});

test('不残留中文名标签/非中文页面不硬编码中文品牌名', () => {
  for (const route of LANG_ROUTES) {
    const content = JSON.stringify(pt(route));
    assert.ok(!content.includes('中文名'), `${route} 仍包含「中文名」标签`);
    if (route !== 'zh' && route !== 'zh-tw') {
      assert.ok(!content.includes('智能盒子'), `${route} 仍硬编码中文「智能盒子」`);
    }
  }
  assert.match(pt('en').about.lede, /Smart Box/);
  assert.match(pt('en').about.lede, /^AiBOX \(Smart Box\)/);
});

test('未翻译语种整页回落英文（不会返回 undefined 或缺键）', () => {
  // 13 语种已全部就绪，这里用「不认识的标签」当反例（与 dict.test.mjs 同一约定）
  const dict = pt('xx-YY');
  assert.deepEqual(dict, en);
  assert.deepEqual(pt('klingon'), en);
});
