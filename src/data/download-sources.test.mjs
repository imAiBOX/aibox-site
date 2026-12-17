import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from './verified-release.json' with { type: 'json' };
import {
  DEFAULT_DOWNLOAD_SOURCE,
  DOWNLOAD_SOURCE_ORDER,
  assetDownloadSources,
  downloadSourceRows,
  preferredAssetUrl,
} from './download-sources.mjs';

test('顺序固定：GitHub（默认）→ Zenodo → 官网', () => {
  assert.deepEqual(DOWNLOAD_SOURCE_ORDER, ['github', 'zenodo', 'official']);
  assert.equal(DEFAULT_DOWNLOAD_SOURCE, 'github');
  const rows = downloadSourceRows(snapshot.assets);
  assert.deepEqual(rows.map((r) => r.id), ['github', 'zenodo', 'official']);
  assert.deepEqual(rows.map((r) => r.isDefault), [true, false, false]);
});

test('当前发布快照：两个平台的三处来源都齐全', () => {
  const rows = downloadSourceRows(snapshot.assets);
  for (const row of rows) {
    assert.ok(row.win, `${row.id} 缺 Windows 地址`);
    assert.ok(row.mac, `${row.id} 缺 macOS 地址`);
  }
});

test('GitHub 只指向公开镜像仓，绝不（也不）包含私有 aibox-app', () => {
  const win = snapshot.assets.find((a) => /\.exe$/i.test(a.name));
  const mac = snapshot.assets.find((a) => /\.dmg$/i.test(a.name));
  for (const asset of [win, mac]) {
    const s = assetDownloadSources(asset);
    assert.match(s.github, /^https:\/\/github\.com\/imAiBOX\/aibox-releases\/releases\/download\//);
    assert.doesNotMatch(s.github, /\/aibox-app\//);
    assert.doesNotMatch(s.zenodo ?? '', /\/aibox-app\//);
  }
});

test('单个资产只识别白名单形状，其它地址一律忽略', () => {
  const s = assetDownloadSources({
    name: 'AiBOX-v1-macos.dmg',
    url: 'https://aibox.im/dl/AiBOX-v1-macos.dmg',
    mirrors: [
      'https://github.com/imAiBOX/aibox-app/releases/download/v1/AiBOX-v1-macos.dmg',
      'http://github.com/imAiBOX/aibox-releases/releases/download/v1/AiBOX-v1-macos.dmg',
      'https://zenodo.org/records/1/files/AiBOX-v1-macos.dmg?download=1',
    ],
  });
  assert.equal(s.github, null);
  assert.equal(s.zenodo, 'https://zenodo.org/records/1/files/AiBOX-v1-macos.dmg?download=1');
  assert.equal(s.official, 'https://aibox.im/dl/AiBOX-v1-macos.dmg');
  assert.equal(preferredAssetUrl({ name: 'x', url: 'https://aibox.im/dl/x', mirrors: [] }), 'https://aibox.im/dl/x');
});
