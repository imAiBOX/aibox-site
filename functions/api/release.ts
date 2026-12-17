// GET /api/release —— **自有更新清单**（客户端的「有没有新版」唯一权威）。
//
// 为什么要有：`aibox-app` 转私仓后，`api.github.com/repos/imAiBOX/aibox-app/releases/latest`
// 对匿名请求一律 404。客户端必须有一个不依赖 GitHub 的版本来问「现在最新是什么」。
// 数据源就是站点已经钉住的发布快照 `src/data/verified-release.json`（下载页也用它），
// 所以「下载页给的版本」与「升级接口报的版本」天然是同一份数据，不会再漂移。
//
// 契约（客户端 `crates/aibox-core/src/selfupdate.rs::parse_manifest_body` 消费）：
//   { tag, version, publishedAt, htmlUrl, notes, assets: [{ name, size, sha256, url, mirrors? }] }
//   - `tag` 必填（`vX.Y.Z`）；`assets[].url` 指向 `https://aibox.im/dl/<name>`（自有域名）；
//   - `assets[].mirrors` 可选：附加下载镜像（仅 https；客户端有独立白名单 + 下载后仍验 sha256）；
//   - 字段原样输出，**不补默认值**：缺字段就是清单本身有问题，客户端会回落 GitHub。
//
// 缓存：Pages Function 不吃边缘缓存（`cf-cache-status: DYNAMIC`），所以自己带
// `Cache-Control: public, max-age=300` + 内容 ETag（304 只回壳）。5 分钟足够——
// 发版是人工动作，最坏情况多等 5 分钟让老客户端看到新版。
import manifest from '../../src/data/verified-release.json' with { type: 'json' };

type ManifestAsset = { name: string; size: number; sha256: string; url: string; githubUrl?: string; mirrors?: string[] };
type Manifest = {
  tag: string;
  version?: string;
  publishedAt?: string;
  htmlUrl?: string;
  notes?: string;
  assets: ManifestAsset[];
};

/** 只输出契约里的字段（快照里的 `githubUrl` 是给 CI 拉包用的，不外发）。 */
function publicManifest(m: Manifest) {
  return {
    tag: m.tag,
    version: m.version ?? m.tag.replace(/^v/, ''),
    publishedAt: m.publishedAt ?? null,
    htmlUrl: m.htmlUrl ?? null,
    notes: m.notes ?? '',
    assets: (Array.isArray(m.assets) ? m.assets : []).map((a) => ({
      name: a.name,
      size: a.size,
      sha256: a.sha256,
      url: a.url,
      ...(Array.isArray(a.mirrors) && a.mirrors.length > 0
        ? { mirrors: a.mirrors.filter((u) => typeof u === 'string' && /^https:\/\//.test(u)) }
        : {}),
    })),
  };
}

const BODY = JSON.stringify(publicManifest(manifest as Manifest));

/** 内容 ETag（sha256 前 16 字节 hex；ETag 不是安全边界，够用即可）。 */
let etagPromise: Promise<string> | null = null;
function etag(): Promise<string> {
  etagPromise ??= (async () => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(BODY));
    const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    return `"${hex.slice(0, 32)}"`;
  })();
  return etagPromise;
}

export const onRequest: PagesFunction = async ({ request }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS' },
    });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD', 'Cache-Control': 'no-store' },
    });
  }

  const tag = await etag();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'public, max-age=300',
    ETag: tag,
    'Access-Control-Allow-Origin': '*',
    'X-Content-Type-Options': 'nosniff',
  };

  const inm = request.headers.get('if-none-match');
  if (inm && inm.split(',').some((t) => t.trim() === tag)) {
    return new Response(null, { status: 304, headers });
  }
  if (request.method === 'HEAD') {
    return new Response(null, { status: 200, headers: { ...headers, 'Content-Length': String(new TextEncoder().encode(BODY).length) } });
  }
  return new Response(BODY, { status: 200, headers });
};
