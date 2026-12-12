// 离线单测：/dl 的纯逻辑（白名单 / 类型 / Range 解析）。
// 跑：node --test functions/_lib/dl.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { contentTypeFor, downloadHeaders, isAllowedName, parseRange, partialHeaders, unsatisfiableHeaders } from './dl.ts';

test('白名单：只认本项目安装包与清单', () => {
  assert.ok(isAllowedName('AiBOX-v0.1.62-macos-universal.dmg'));
  assert.ok(isAllowedName('AiBOX-v0.1.62-windows-x64.exe'));
  assert.ok(isAllowedName('AiBOX-v0.1.63-rc1-macos-universal.dmg'));
  assert.ok(isAllowedName('release-manifest.json'));
  for (const bad of [
    '',
    '..',
    '../etc/passwd',
    'AiBOX-v0.1.62/../../x.dmg',
    'AiBOX-v0.1.62-macos-universal.zip',
    'other-v0.1.62-macos-universal.dmg',
    'AiBOX-v0.1.62-macos-universal.dmg.exe.txt',
    '.hidden',
    `AiBOX-v0.1.62-${'a'.repeat(200)}.dmg`,
    null,
    undefined,
    42,
  ]) {
    assert.equal(isAllowedName(bad), false, `should reject: ${String(bad)}`);
  }
});

test('Content-Type 只按扩展名，未知一律 octet-stream', () => {
  assert.equal(contentTypeFor('a.dmg'), 'application/x-apple-diskimage');
  assert.equal(contentTypeFor('a.exe'), 'application/vnd.microsoft.portable-executable');
  assert.equal(contentTypeFor('release-manifest.json'), 'application/json; charset=utf-8');
  assert.equal(contentTypeFor('a.bin'), 'application/octet-stream');
  assert.match(downloadHeaders('a.dmg')['Content-Disposition'], /^attachment; filename="a\.dmg"$/);
  assert.equal(downloadHeaders('a.dmg')['Accept-Ranges'], 'bytes');
});

test('Range 解析：闭区间 / 开区间 / 后缀 / 越界 / 垃圾', () => {
  assert.deepEqual(parseRange('bytes=0-99', 1000), { start: 0, end: 99 });
  assert.deepEqual(parseRange('bytes=100-', 1000), { start: 100, end: 999 });
  assert.deepEqual(parseRange('bytes=-50', 1000), { start: 950, end: 999 });
  assert.deepEqual(parseRange('bytes=0-99999', 1000), { start: 0, end: 999 }, '尾部超出要夹到 size-1');
  assert.deepEqual(parseRange('BYTES=5-5', 1000), { start: 5, end: 5 }, '大小写不敏感');
  assert.equal(parseRange('bytes=1000-', 1000), 'unsatisfiable', '起点越界 → 416');
  assert.equal(parseRange('bytes=0-0,5-6', 1000), null, '多段 → 忽略 Range（回整包）');
  assert.equal(parseRange('bytes=abc', 1000), null);
  assert.equal(parseRange('items=0-1', 1000), null);
  assert.equal(parseRange('bytes=-0', 1000), null);
  assert.equal(parseRange('bytes=9-5', 1000), null);
  assert.equal(parseRange(null, 1000), null);
  assert.equal(parseRange('bytes=0-99', null), null, '总长未知 → 不敢切');
  assert.equal(parseRange('bytes=0-99', 0), null);
});

test('206 / 416 响应头', () => {
  const h = partialHeaders('a.dmg', { start: 0, end: 9 }, 1000);
  assert.equal(h['Content-Range'], 'bytes 0-9/1000');
  assert.equal(h['Content-Length'], '10');
  assert.equal(unsatisfiableHeaders(1000)['Content-Range'], 'bytes */1000');
});
