// Offline tests: 发布一致性核对（三处一致）的判据。
// 全部注入假 fetch，不联网；快照用真实文件的同形结构（不读磁盘，避免被线上数据带偏）。
import test from 'node:test';
import assert from 'node:assert/strict';

import { MIRROR_MAX_BYTES, formatReport, verifyRelease } from './verify-release.mjs';

const EXE = 'AiBOX-v0.1.59-windows-x64.exe';
const DMG = 'AiBOX-v0.1.59-macos-universal.dmg';
const shaA = 'a'.repeat(64);
const shaB = 'b'.repeat(64);

const pinned = {
  tag: 'v0.1.59',
  publishedAt: '2026-12-10T17:25:00Z',
  assets: [
    { name: EXE, size: 1000, sha256: shaA },
    { name: DMG, size: 2000, sha256: shaB },
  ],
};

const release = (over = {}) => ({
  tag_name: 'v0.1.59',
  published_at: '2026-12-10T17:25:00Z',
  draft: false,
  assets: [
    { name: EXE, size: 1000, digest: `sha256:${shaA}` },
    { name: DMG, size: 2000, digest: `sha256:${shaB}` },
  ],
  ...over,
});

const headersWith = (headers) => ({ get: (name) => headers[name.toLowerCase()] ?? null });

/**
 * 假 fetch：GitHub API 回一个 release；/dl/<name> 按 specs 回 200/404。
 * dl 未指定时两者都 200 且 content-length 与快照一致（「全一致」基线）。
 */
function mockFetch({ body = release(), status = 200, dl = {}, throwOnGh } = {}) {
  const calls = [];
  const impl = async (url, init = {}) => {
    calls.push({ url, method: init.method ?? 'GET' });
    if (url.startsWith('https://api.github.com/')) {
      if (throwOnGh) throw new Error(throwOnGh);
      return {
        ok: status >= 200 && status < 300,
        status,
        headers: headersWith({ 'content-type': 'application/json' }),
        json: async () => body,
      };
    }
    const name = decodeURIComponent(url.split('/dl/')[1] ?? '');
    const spec = dl[name] ?? { status: 200 };
    const contentLength = 'contentLength' in spec ? spec.contentLength : spec.status === 200 ? { [EXE]: 1000, [DMG]: 2000 }[name] : undefined;
    const headers = {};
    if (contentLength !== undefined) headers['content-length'] = String(contentLength);
    if (spec.range) headers['content-range'] = spec.range;
    return {
      ok: spec.status >= 200 && spec.status < 300,
      status: spec.status,
      headers: headersWith(headers),
      json: async () => ({}),
    };
  };
  impl.calls = calls;
  return impl;
}

const kinds = (r) => r.issues.map((i) => i.kind);

test('全一致：三处对齐 → ok，且确实查了 HEAD /dl/', async () => {
  const fetchImpl = mockFetch();
  const r = await verifyRelease({ pinned, fetchImpl });
  assert.equal(r.ok, true);
  assert.deepEqual(r.issues, []);
  assert.equal(r.tag, 'v0.1.59');
  assert.equal(r.tagSource, '站点快照');
  assert.equal(r.release.assets.length, 2);
  // 一次 release 查询 + 两个资产各一次 HEAD
  assert.equal(fetchImpl.calls.length, 3);
  assert.equal(fetchImpl.calls.filter((c) => c.method === 'HEAD').length, 2);
  // 缺省 tag 走 /releases/tags/v0.1.59，不是 /latest
  assert.match(fetchImpl.calls[0].url, /\/releases\/tags\/v0\.1\.59$/);
  assert.match(formatReport(r), /三处一致/);
});

test('tag 漂移：站点钉 v0.1.59，GitHub 上是 v0.1.58 → 失败', async () => {
  const r = await verifyRelease({ pinned, fetchImpl: mockFetch({ body: release({ tag_name: 'v0.1.58' }) }) });
  assert.equal(r.ok, false);
  // 只剩 tag-drift 与「因此跳过 /dl 检查」一条
  assert.deepEqual(kinds(r).filter((k) => k !== 'mirror-skip-drift'), ['tag-drift']);
  assert.match(r.issues[0].detail, /要核对 v0\.1\.59，GitHub 上这个 release 是 v0\.1\.58/);

  // 显式 --tag 时，站点还钉着旧版本要另报一条（发新版后站点忘改 = 用户下旧包）
  const explicit = await verifyRelease({ tag: 'v0.1.58', pinned, fetchImpl: mockFetch({ body: release({ tag_name: 'v0.1.58', assets: [] }) }) });
  assert.equal(kinds(explicit).filter((k) => k === 'tag-drift').length, 1);
  assert.match(explicit.issues[0].detail, /站点钉的是 v0\.1\.59/);
});

test('资产缺失：release 里少了 dmg → asset-missing', async () => {
  const body = release();
  body.assets = body.assets.filter((a) => a.name !== DMG);
  const r = await verifyRelease({ pinned, fetchImpl: mockFetch({ body }) });
  assert.equal(r.ok, false);
  assert.deepEqual(kinds(r), ['asset-missing']);
  assert.match(r.issues[0].detail, /macos-universal\.dmg/);
});

test('大小不一致：快照写的字节数与 GitHub 不同 → size-mismatch', async () => {
  const body = release();
  body.assets[0] = { ...body.assets[0], size: 40000 };
  // /dl 上是 GitHub 那份（40000），所以镜像这一侧本身没毛病——只想看快照写错
  const r = await verifyRelease({ pinned, fetchImpl: mockFetch({ body, dl: { [EXE]: { status: 200, contentLength: 40000 } } }) });
  assert.equal(r.ok, false);
  assert.deepEqual(kinds(r), ['size-mismatch']);
  assert.equal(r.assets[0].ghSize, 40000);
  assert.equal(r.assets[0].pinnedSize, 1000);
});

test('digest 不一致：GitHub 自己算的 sha256 与快照不同 → digest-mismatch', async () => {
  const body = release();
  body.assets[1] = { ...body.assets[1], digest: `sha256:${'c'.repeat(64)}` };
  const r = await verifyRelease({ pinned, fetchImpl: mockFetch({ body }) });
  assert.equal(r.ok, false);
  assert.deepEqual(kinds(r), ['digest-mismatch']);
});

test('/dl 404：备用下载源没有这份包 → dl-status 失败', async () => {
  const r = await verifyRelease({ pinned, fetchImpl: mockFetch({ dl: { [DMG]: { status: 404 } } }) });
  assert.equal(r.ok, false);
  assert.deepEqual(kinds(r), ['dl-status']);
  assert.match(r.issues[0].detail, /HTTP 404/);
  assert.equal(r.assets[1].dl.status, 404);
});

test('/dl 大小与 release 不同（镜像放错包）→ dl-size-mismatch；缺 content-length 只算提示', async () => {
  const wrong = await verifyRelease({ pinned, fetchImpl: mockFetch({ dl: { [EXE]: { status: 200, contentLength: 999 } } }) });
  assert.deepEqual(kinds(wrong), ['dl-size-mismatch']);

  const noLength = await verifyRelease({ pinned, fetchImpl: mockFetch({ dl: { [EXE]: { status: 200, contentLength: undefined } } }) });
  assert.equal(noLength.ok, true); // 只是提示
  assert.deepEqual(kinds(noLength), ['dl-no-length']);
});

test('CF 回 chunked（无 content-length）时用 Range 读总长再比大小', async () => {
  const viaRange = await verifyRelease({
    pinned,
    fetchImpl: mockFetch({ dl: { [EXE]: { status: 200, contentLength: undefined, range: 'bytes 0-0/1000' } } }),
  });
  assert.equal(viaRange.ok, true);
  assert.deepEqual(kinds(viaRange), []);
  assert.equal(viaRange.assets[0].dl.contentLength, 1000);

  const rangeMismatch = await verifyRelease({
    pinned,
    fetchImpl: mockFetch({ dl: { [EXE]: { status: 200, contentLength: undefined, range: 'bytes 0-0/4321' } } }),
  });
  assert.deepEqual(kinds(rangeMismatch), ['dl-size-mismatch']);
});

test('超过 Pages 直传上限的资产：不查 /dl，只提示（镜像本来就会跳过）', async () => {
  const big = { ...pinned, assets: [{ name: EXE, size: MIRROR_MAX_BYTES + 1, sha256: shaA }] };
  const body = release({ assets: [{ name: EXE, size: MIRROR_MAX_BYTES + 1, digest: `sha256:${shaA}` }] });
  const fetchImpl = mockFetch({ body });
  const r = await verifyRelease({ pinned: big, fetchImpl });
  assert.equal(r.ok, true);
  assert.deepEqual(kinds(r), ['mirror-skip']);
  assert.equal(fetchImpl.calls.filter((c) => c.method === 'HEAD').length, 0);
});

test('--tag 指定的 release 不存在（404）→ 失败且不猜资产', async () => {
  const r = await verifyRelease({ tag: 'v9.9.9', pinned, fetchImpl: mockFetch({ status: 404, body: {} }) });
  assert.equal(r.ok, false);
  assert.equal(r.tag, 'v9.9.9');
  assert.equal(r.release, null);
  assert.ok(kinds(r).includes('github'));
  assert.match(formatReport(r), /取不到/);
});

test('网络异常 / draft release 都要算失败', async () => {
  const thrown = await verifyRelease({ pinned, fetchImpl: mockFetch({ throwOnGh: 'getaddrinfo ENOTFOUND api.github.com' }) });
  assert.ok(kinds(thrown).includes('github'));
  assert.equal(thrown.ok, false);

  const draft = await verifyRelease({ pinned, fetchImpl: mockFetch({ body: release({ draft: true }) }) });
  assert.ok(kinds(draft).includes('github'));
  assert.equal(draft.ok, false);
});

test('release 与站点钉的不是同一版：跳过 /dl 检查（查了也不是这一版）', async () => {
  const fetchImpl = mockFetch({ body: release({ tag_name: 'v0.1.58' }) });
  const r = await verifyRelease({ tag: 'v0.1.58', pinned, fetchImpl });
  assert.equal(r.ok, false); // tag-drift 已经报了
  assert.deepEqual(kinds(r).filter((k) => k.startsWith('dl-')), []);
  assert.ok(kinds(r).includes('mirror-skip-drift'));
  assert.equal(fetchImpl.calls.filter((c) => c.method === 'HEAD').length, 0);
});

test('publishedAt 与 GitHub 差得离谱：只提示，不算失败', async () => {
  const body = release({ published_at: '2026-12-01T00:00:00Z' });
  const r = await verifyRelease({ pinned, fetchImpl: mockFetch({ body }) });
  assert.equal(r.ok, true);
  assert.deepEqual(kinds(r), ['published-at']);
});

test('release 里多出快照没列的资产：只提示，不影响结论', async () => {
  const body = release();
  body.assets.push({ name: 'AiBOX-v0.1.59-linux-x64.AppImage', size: 1, digest: `sha256:${'d'.repeat(64)}` });
  const r = await verifyRelease({ pinned, fetchImpl: mockFetch({ body }) });
  assert.equal(r.ok, true);
  assert.deepEqual(kinds(r), ['asset-unpinned']);
});
