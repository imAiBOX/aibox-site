// Offline unit tests for the live-version helpers (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareVersions,
  decodeContentsPayload,
  isNewerVersion,
  pickLiveVersion,
  versionSegments,
} from './version-check.ts';

/** GitHub `/contents` 响应形状（base64 + 每 60 字符换行 + 中文正文）。 */
const contentsPayload = (obj) => {
  const json = JSON.stringify(obj, null, 2);
  return { encoding: 'base64', content: Buffer.from(json, 'utf8').toString('base64') };
};

test('versionSegments parses dot/digit versions and strips a leading v', () => {
  assert.deepEqual(versionSegments('1.2.3'), [1, 2, 3]);
  assert.deepEqual(versionSegments('v2.2.6'), [2, 2, 6]);
  assert.deepEqual(versionSegments('2026.11.21.2'), [2026, 11, 21, 2]);
  assert.deepEqual(versionSegments(' 0.5.129 '), [0, 5, 129]);
});

test('versionSegments rejects anything it cannot compare numerically', () => {
  assert.equal(versionSegments(''), null);
  assert.equal(versionSegments('   '), null);
  assert.equal(versionSegments(undefined), null);
  assert.equal(versionSegments(null), null);
  assert.equal(versionSegments(42), null);
  assert.equal(versionSegments('latest'), null);
  assert.equal(versionSegments('1.0.0-rc1'), null); // 预发布 → 不可判定
  assert.equal(versionSegments('1..2'), null);
});

test('compareVersions is numeric, not lexicographic', () => {
  assert.equal(compareVersions('1.10.0', '1.9.0'), 1);
  assert.equal(compareVersions('1.9.0', '1.10.0'), -1);
  assert.equal(compareVersions('2.2.6', '2.2.6'), 0);
});

test('compareVersions pads missing segments with zero', () => {
  assert.equal(compareVersions('1.2', '1.2.0'), 0);
  assert.equal(compareVersions('1.2.0', '1.2'), 0);
  assert.equal(compareVersions('1.2.1', '1.2'), 1);
  assert.equal(compareVersions('v1.2.0', '1.2.0'), 0);
});

test('compareVersions returns null when either side is undecidable', () => {
  assert.equal(compareVersions('1.0.0', undefined), null);
  assert.equal(compareVersions(undefined, '1.0.0'), null);
  assert.equal(compareVersions('1.0.0', 'latest'), null);
});

test('isNewerVersion only fires for a strictly newer live version', () => {
  assert.equal(isNewerVersion('2.2.7', '2.2.6'), true);
  assert.equal(isNewerVersion('2.3.0', '2.2.6'), true);
  assert.equal(isNewerVersion('2.2.6', '2.2.6'), false, 'same version → keep static');
  assert.equal(isNewerVersion('2.2.6', '2.2.7'), false, 'older live → never downgrade');
  assert.equal(isNewerVersion('latest', '2.2.6'), false, 'undecidable → keep static');
  assert.equal(isNewerVersion('2.2.7', ''), false, 'no build-time version → keep static');
});

test('decodeContentsPayload decodes base64 (with GitHub line breaks) to UTF-8 text', () => {
  const payload = contentsPayload({ version: '2.2.6', name: '樱桃工作室' });
  assert.ok(payload.content.length > 60);
  const text = decodeContentsPayload(payload);
  assert.equal(typeof text, 'string');
  assert.equal(JSON.parse(text).name, '樱桃工作室');
});

test('decodeContentsPayload rejects malformed payloads without throwing', () => {
  assert.equal(decodeContentsPayload(null), null);
  assert.equal(decodeContentsPayload({ content: 'AAAA' }), null, 'missing encoding');
  assert.equal(decodeContentsPayload({ encoding: 'utf-8', content: 'x' }), null);
  assert.equal(decodeContentsPayload({ encoding: 'base64', content: '' }), null);
  assert.equal(decodeContentsPayload({ encoding: 'base64', content: '!!!not-base64!!!' }), null);
});

test('pickLiveVersion returns the live version only when it is newer', () => {
  const payload = contentsPayload({ id: 'cherry-studio', version: '2.2.7' });
  assert.equal(pickLiveVersion('2.2.6', payload), '2.2.7');
  assert.equal(pickLiveVersion('2.2.7', payload), null, 'same → null (static stays)');
  assert.equal(pickLiveVersion('2.2.8', payload), null, 'older → null (no downgrade)');
  assert.equal(pickLiveVersion(undefined, payload), null, 'unknown build version → null');
});

test('pickLiveVersion tolerates an already-parsed app.json object', () => {
  assert.equal(pickLiveVersion('1.0.0', { version: '1.0.1' }), '1.0.1');
  assert.equal(pickLiveVersion('1.0.0', { version: '' }), null);
  assert.equal(pickLiveVersion('1.0.0', { name: 'no version here' }), null);
});

test('pickLiveVersion is silent on any fetch/parse failure shape', () => {
  for (const bad of [null, undefined, 0, '', 'not-json', {}, [], { error: 'rate limited' }]) {
    assert.equal(pickLiveVersion('1.0.0', bad), null);
  }
});
