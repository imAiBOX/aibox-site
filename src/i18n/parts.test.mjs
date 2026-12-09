// 内容页译文片段（src/i18n/parts/<group>.<lang>.ts）的结构校验。
//
// 为什么要有这个测试：片段是**按「组 × 语种」并行产出**的（99 个文件，谁写谁的）。
// 最容易坏的地方不是翻译质量，而是结构：
//   ① 漏了一个键 → 那一行某天打开就是英文（页面中英混排）；
//   ② 数组长度变了（比如 3 条安装步骤写成 2 条）→ 渲染越界或少一条；
//   ③ 插值占位符改了名/漏了（`{count}` 写成 `{n}`）→ 界面上出现字面量 `{{count}}`；
//   ④ 直接抄 en 当译文 → 「已翻译」名不副实。
// 这个测试对**已经填了内容的片段**逐条要求上面四点成立；空片段（未交付）直接跳过。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { pagesDict } from './pages.ts';

const here = dirname(fileURLToPath(import.meta.url));
const partsDir = join(here, 'parts');

// pages.ts 的 en 基线（default 导出里带 pagesDict；组件一律走 pt()，这里只要基线数据）
const en = pagesDict.en;

/** 把任意 JSON 形状拍平成 `path → type/值` 的 Map，便于逐键比对。 */
function shape(value, path = '', out = new Map()) {
  if (Array.isArray(value)) {
    out.set(`${path}[]`, `len:${value.length}`);
    value.forEach((v, i) => shape(v, `${path}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) shape(v, path ? `${path}.${k}` : k, out);
  } else {
    out.set(path, typeof value);
  }
  return out;
}

/** 文本里出现的 `{placeholder}` 集合（含 `{{count}}` 形式）。 */
function placeholders(text) {
  return new Set([...String(text).matchAll(/\{\{?\s*([a-zA-Z0-9_]+)\s*\}?\}/g)].map((m) => m[1]));
}

/** 收集一组里所有的字符串叶子（含数组内对象）。 */
function strings(value, out = []) {
  if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  else if (typeof value === 'string') out.push(value);
  return out;
}

/** 该片段是否为空（未交付的所有组都是 `{}`） */
const isEmptyGroup = (g) => !g || (typeof g === 'object' && Object.keys(g).length === 0);

const partFiles = readdirSync(partsDir).filter((f) => f.endsWith('.ts') && f !== 'index.ts');

/** 已加载的片段（下面立刻预加载；node:test 的用例同步注册，必须在使用前 load 完） */
const parts = new Map();

// 预加载：node:test 的用例同步注册，所有 import 必须在此之前完成
for (const f of partFiles) parts.set(f, (await import(`./parts/${f}`)).default);

test('片段文件名必须是 <group>.<lang>.ts，且组名都在 en 基线里', () => {
  const bad = [];
  for (const f of partFiles) {
    const m = /^([a-z-]+)\.([a-z-]+)\.ts$/.exec(f);
    if (!m) bad.push(`${f}（文件名不是 <group>.<lang>.ts）`);
    else if (!(m[1] in en)) bad.push(`${f}（en 基线里没有 ${m[1]} 这一组）`);
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});

test('已填内容的片段：键集合与 en 完全相同（漏键 = 页面里突然冒出英文）', () => {
  const failures = [];
  for (const f of partFiles) {
    const [group] = f.split('.');
    const got = partGroup(f);
    if (isEmptyGroup(got)) continue;
    const a = shape(en[group]);
    const b = shape(got);
    for (const key of a.keys()) if (!b.has(key)) failures.push(`${f}: 缺 key ${key}`);
    for (const key of b.keys()) if (!a.has(key)) failures.push(`${f}: 多出 key ${key}（en 没有）`);
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

test('已填内容的片段：数组长度与 en 一致（少一条 = 少一步安装说明）', () => {
  const failures = [];
  for (const f of partFiles) {
    const [group] = f.split('.');
    const got = partGroup(f);
    if (isEmptyGroup(got)) continue;
    const a = shape(en[group]);
    const b = shape(got);
    for (const [key, val] of a) {
      if (!String(val).startsWith('len:')) continue;
      if (b.get(key) !== val) failures.push(`${f}: ${key} 长度 ${String(b.get(key) ?? '缺')} ≠ en ${val}`);
    }
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

test('已填内容的片段：插值占位符与 en 一致（否则界面上出现字面量 {count}）', () => {
  const failures = [];
  for (const f of partFiles) {
    const [group] = f.split('.');
    const got = partGroup(f);
    if (isEmptyGroup(got)) continue;
    const enStrings = strings(en[group]).join('\u0000');
    const gotStrings = strings(got).join('\u0000');
    const a = [...placeholders(enStrings)].sort();
    const b = [...placeholders(gotStrings)].sort();
    if (a.join(',') !== b.join(',')) failures.push(`${f}: 占位符 [${b.join(',')}] ≠ en [${a.join(',')}]`);
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

test('已填内容的片段：不能整组照抄英文（否则「已翻译」名不副实）', () => {
  const failures = [];
  for (const f of partFiles) {
    const [group] = f.split('.');
    const got = partGroup(f);
    if (isEmptyGroup(got)) continue;
    const body = strings(got);
    const same = body.filter((s) => s.trim() && strings(en[group]).includes(s)).length;
    // 品牌名/版本号之类天然相同，允许少量；超过一半说明是抄的
    if (body.length > 0 && same / body.length > 0.5) failures.push(`${f}: ${same}/${body.length} 条与英文原文完全相同`);
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

/** 取一个片段里那一组的内容（未交付 → undefined） */
function partGroup(file) {
  const mod = parts.get(file);
  assert.ok(mod !== undefined, `片段 ${file} 未被加载`);
  return Object.values(mod)[0];
}
