#!/usr/bin/env node
/**
 * 校验一个候选语种字典文件（`src/i18n/dict.<route>.ts`）是否与 en 基线结构一致。
 *
 * 为什么单独一个脚本：字典 parity 的正式断言在 `src/i18n/dict.test.mjs`，但那个测试
 * 读的是 `dict.ts` 里**已接入**的语种。翻译是并行产出的，产出方要先自查再交给主流程接入
 * —— 否则接入后 CI 红一团，谁也分不清是翻译错还是接线错。
 *
 * 校验项（全部必须通过）：
 * 1. 叶子键集与 en **完全相等**（不缺、不多 —— 多出来的键永远不会被用到）；
 * 2. 叶子类型与 en 一致（字符串对字符串、函数对函数、数组对数组）；
 * 3. 字符串非空、不含残留英文短语（仅告警，产品名/技术词允许一致）；
 * 4. 函数叶子是函数（参数名/arity 无法静态比对 —— 导入的对象不走「多余属性检查」，
 *    所以接线时 tsc 抓不到错键，这里与 `dict.test.mjs` 才是真正的闸门）。
 *
 * 用法：node scripts/check-dict-lang.mjs zh-tw
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const route = process.argv[2];
if (!route) {
  console.error('用法：node scripts/check-dict-lang.mjs <route>（如 zh-tw / ja / ko）');
  process.exit(2);
}

const leaves = (v, p = '', o = new Map()) => {
  const isPlain = typeof v === 'object' && v !== null && !Array.isArray(v);
  if (!isPlain) {
    o.set(p, v);
    return o;
  }
  for (const [k, x] of Object.entries(v)) leaves(x, p ? `${p}.${k}` : k, o);
  return o;
};

const { dict } = await import(pathToFileURL(resolve('src', 'i18n', 'dict.ts')).href);
const candidatePath = resolve('src', 'i18n', `dict.${route}.ts`);
const mod = await import(pathToFileURL(candidatePath).href);
const cand = mod.default ?? mod[route];

if (!cand || typeof cand !== 'object') {
  console.error(`✗ ${candidatePath} 没有 default export（应为字典对象）`);
  process.exit(1);
}

const en = leaves(dict.en);
const got = leaves(cand);
const errors = [];

for (const key of en.keys()) if (!got.has(key)) errors.push(`缺键：${key}`);
for (const key of got.keys()) if (!en.has(key)) errors.push(`多余键（en 里不存在）：${key}`);

for (const [key, enVal] of en) {
  if (!got.has(key)) continue;
  const value = got.get(key);
  const enKind = typeof enVal === 'function' ? 'function' : Array.isArray(enVal) ? 'array' : 'string';
  const gotKind = typeof value === 'function' ? 'function' : Array.isArray(value) ? 'array' : 'string';
  if (enKind !== gotKind) errors.push(`类型不符：${key} 期望 ${enKind}，实际 ${gotKind}`);
  if (gotKind === 'string' && value.trim() === '') errors.push(`空字符串：${key}`);
}

const same = [...en].filter(([k, v]) => typeof v === 'string' && got.get(k) === v).map(([k]) => k);

if (errors.length) {
  console.error(`✗ ${route}: ${errors.length} 处问题`);
  for (const e of errors.slice(0, 40)) console.error('   ' + e);
  if (errors.length > 40) console.error(`   …还有 ${errors.length - 40} 条`);
  process.exit(1);
}

console.log(
  `✓ ${route}: ${got.size} 个叶子与 en 完全对齐（${same.length} 处与英文逐字相同${same.length ? '：' + same.slice(0, 8).join(', ') : ''}）`,
);
