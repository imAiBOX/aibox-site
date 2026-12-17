/**
 * 官网下载页的三处下载源分类（纯函数，构建时与服务端渲染共用）。
 *
 * 顺序固定：GitHub（默认）→ Zenodo（可选）→ 本官网（aibox.im，最后）。
 * GitHub 只认公开镜像仓 `imAiBOX/aibox-releases`（不含私有 `aibox-app` 的
 * `githubUrl`；`verified-release.json` 的 `mirrors` 里本来也不放它）。
 * 返回对象字段可能为 null（某平台该镜像还没上传时），调用方只画存在的链接。
 */
const GITHUB_MIRROR_RE = /^https:\/\/github\.com\/imAiBOX\/aibox-releases\/releases\/download\/[^/]+\/[^/]+$/;
const ZENODO_MIRROR_RE = /^https:\/\/zenodo\.org\/records\/\d+\/files\/[^/]+\?download=1$/;
const OFFICIAL_RE = /^https:\/\/aibox\.im\/dl\/[^/]+$/;

export const DOWNLOAD_SOURCE_ORDER = ['github', 'zenodo', 'official'];
export const DEFAULT_DOWNLOAD_SOURCE = 'github';

/** 单个资产的三个来源地址：github / zenodo / official（找不到为 null）。 */
export function assetDownloadSources(asset) {
  const mirrors = Array.isArray(asset?.mirrors) ? asset.mirrors.filter((u) => typeof u === 'string') : [];
  const github = mirrors.find((u) => GITHUB_MIRROR_RE.test(u)) ?? null;
  const zenodo = mirrors.find((u) => ZENODO_MIRROR_RE.test(u)) ?? null;
  const official = typeof asset?.url === 'string' && OFFICIAL_RE.test(asset.url) ? asset.url : null;
  return { github, zenodo, official };
}

/**
 * 下载页的三行来源（固定顺序）；每行带 Windows / macOS 两个资产链接。
 * 默认来源缺失时，调用方可按数组顺序取第一个可用链接（仍保持 GitHub → Zenodo → 官网）。
 */
export function downloadSourceRows(assets) {
  const list = Array.isArray(assets) ? assets : [];
  const win = list.find((a) => /\.exe$/i.test(a?.name ?? '')) ?? null;
  const mac = list.find((a) => /\.dmg$/i.test(a?.name ?? '')) ?? null;
  const winSrc = assetDownloadSources(win);
  const macSrc = assetDownloadSources(mac);
  return DOWNLOAD_SOURCE_ORDER.map((id) => ({
    id,
    isDefault: id === DEFAULT_DOWNLOAD_SOURCE,
    win: winSrc[id],
    mac: macSrc[id],
  }));
}

/** 某个资产的首选下载地址（按 GitHub → Zenodo → 官网顺序回落）。 */
export function preferredAssetUrl(asset) {
  const s = assetDownloadSources(asset);
  return s.github ?? s.zenodo ?? s.official ?? asset?.url ?? null;
}
