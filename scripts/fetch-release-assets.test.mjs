// Offline tests: 备用下载源脚本的纯函数（计划过滤 / SHA-256 校验）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { MAX_ASSET_BYTES, assetPlan, parseGitHubReleaseDownloadUrl, sha256, staleFiles, verifyAsset } from './fetch-release-assets.mjs';

const snapshot = JSON.parse(readFileSync('src/data/verified-release.json', 'utf8'));
const digest = (buf) => createHash('sha256').update(buf).digest('hex');

test('assetPlan accepts the real verified snapshot (both platforms)', () => {
  const plan = assetPlan(snapshot.assets);
  assert.equal(plan.length, 2);
  assert.deepEqual(
    plan.map((a) => a.skip),
    [null, null],
  );
  assert.equal(plan.some((a) => a.name.endsWith('.exe')), true);
  assert.equal(plan.some((a) => a.name.endsWith('.dmg')), true);
});

test('assetPlan rejects path traversal, bad URL, bad digest and oversized assets', () => {
  const base = { name: 'ok.exe', url: 'https://e/x', size: 10, sha256: 'a'.repeat(64) };
  const plan = assetPlan([
    { ...base, name: '../evil.exe' },
    { ...base, name: 'dir/evil.exe' },
    { ...base, name: '.hidden' },
    { ...base, url: 'http://insecure/x' },
    { ...base, sha256: 'nothex' },
    { ...base, size: 0 },
    { ...base, name: 'small.exe', size: 1 },
    { ...base, name: 'big.exe', size: MAX_ASSET_BYTES + 1 },
    base,
  ]);
  // 只有 small.exe / big.exe（标记 skip）/ ok.exe 三个合法名字留下
  assert.equal(plan.length, 3);
  assert.deepEqual(
    plan.map((a) => a.name),
    ['small.exe', 'big.exe', 'ok.exe'],
  );
  assert.equal(plan[0].skip, null);
  assert.match(String(plan[1].skip), /larger than/);
  assert.equal(plan[2].skip, null);
});

test('verifyAsset enforces size and SHA-256', () => {
  const buf = Buffer.from('aibox-mirror-fixture');
  const good = { size: buf.length, sha256: digest(buf) };
  assert.equal(verifyAsset(buf, good).ok, true);
  assert.equal(verifyAsset(buf, { ...good, size: buf.length + 1 }).ok, false);
  assert.equal(verifyAsset(buf, { ...good, sha256: 'b'.repeat(64) }).ok, false);
});

test('sha256 matches node:crypto for the mirror payload', () => {
  const buf = Buffer.from([0, 1, 2, 3, 255]);
  assert.equal(sha256(buf), digest(buf));
});

test('staleFiles: 只留本次快照的包，旧版本清掉', () => {
  const existing = [
    'AiBOX-v0.1.62-macos-universal.dmg',
    'AiBOX-v0.1.61-macos-universal.dmg',
    'AiBOX-v0.1.61-windows-x64.exe',
    'notes.txt',
  ];
  assert.deepEqual(staleFiles(existing, ['AiBOX-v0.1.62-macos-universal.dmg']), [
    'AiBOX-v0.1.61-macos-universal.dmg',
    'AiBOX-v0.1.61-windows-x64.exe',
    'notes.txt',
  ]);
  assert.deepEqual(staleFiles(existing, existing), []);
  assert.deepEqual(staleFiles([], ['x']), []);
});

test('parseGitHubReleaseDownloadUrl: 私有仓下载地址改走 API 资产端点', () => {
  assert.deepEqual(
    parseGitHubReleaseDownloadUrl('https://github.com/imAiBOX/aibox-app/releases/download/v0.1.72/AiBOX-v0.1.72-windows-x64.exe'),
    { owner: 'imAiBOX', repo: 'aibox-app', tag: 'v0.1.72', name: 'AiBOX-v0.1.72-windows-x64.exe' },
  );
  assert.equal(parseGitHubReleaseDownloadUrl('https://aibox.im/dl/x.exe'), null);
  assert.equal(parseGitHubReleaseDownloadUrl('https://github.com/imAiBOX/aibox-app/releases/latest'), null);
});
