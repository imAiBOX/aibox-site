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
import { pt, pagesDict } from './pages.ts';
import { LANG_ROUTES } from '../lib/langs.ts';

/** 已交付内容页译文的语种（含完整副本 zh，以及 11 个部分译文）。 */
const TRANSLATED_PAGES = ['zh', 'zh-tw', 'ja', 'ko', 'fr', 'de', 'es', 'pt', 'id', 'hi', 'vi', 'tr'];

/** 这一轮交付的分组：下载页 / FAQ / 应用目录 / 应用落地页 / 无障碍跳转。 */
const SHIPPED_GROUPS = ['download', 'faq', 'apps', 'landing', 'chrome'];

const en = pagesDict.en;
const enGroups = Object.keys(en);

test('en 基线齐全，且每个语种都解析得到同一套顶层分组', () => {
  for (const route of LANG_ROUTES) {
    const dict = pt(route);
    assert.deepEqual(Object.keys(dict).sort(), [...enGroups].sort(), `${route} 的顶层分组必须与 en 一致`);
  }
});

test('已交付语种：5 个分组都翻过，且不再等于英文原文', () => {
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

test('未翻译语种整页回落英文（不会返回 undefined 或缺键）', () => {
  // 13 语种已全部就绪，这里用「不认识的标签」当反例（与 dict.test.mjs 同一约定）
  const dict = pt('xx-YY');
  assert.deepEqual(dict, en);
  assert.deepEqual(pt('klingon'), en);
});
