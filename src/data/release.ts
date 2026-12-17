import verifiedRelease from './verified-release.json';

export type ReleaseAsset = {
  name: string;
  size: number;
  /** 自有下载通道 `https://aibox.im/dl/<name>`（下载按钮用它；GitHub 只在离线兜底时才是来源） */
  url: string;
  /** GitHub release 资产地址——CI 用它把包拉进 `public/dl/`（转私仓后需要 token） */
  githubUrl?: string;
  /** 附加下载镜像（只作下载通道，字节仍以 sha256 校验；/api/release 原样输出） */
  mirrors?: string[];
  sha256: string;
};

export type ReleaseSnapshot = {
  tag: string;
  /** 不带 `v` 的版本号（`/api/release` 契约字段；缺失时由 tag 推导） */
  version?: string;
  publishedAt: string;
  /** 私有仓的 release 页地址，只留作快照记录，不透传到页面岛。 */
  htmlUrl?: string;
  /** 发布说明（纯文本；`/api/release` 原样输出，客户端「更新详情」用） */
  notes?: string;
  assets: ReleaseAsset[];
};

// Advance this snapshot only after independent verification of both release assets.
export const releaseSnapshot: ReleaseSnapshot = verifiedRelease;
