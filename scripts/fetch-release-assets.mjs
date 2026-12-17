#!/usr/bin/env node
// 把「已核验发布快照」里的两个安装包拉到 `public/dl/`，让站点自带一份镜像源：
//   https://aibox.im/dl/AiBOX-v<ver>-windows-x64.exe
//   https://aibox.im/dl/AiBOX-v<ver>-macos-universal.dmg
//
// 只在 CI 里跑（GitHub Runner 拉 GitHub Release，不经本机大流量）；产物**绝不进 git**
// （.gitignore 已忽略 public/dl/，prepush-scan 也有 `release-binary-committed` 规则兜底）。
//
// 红线：
// - 文件名必须与快照一致且是单个安全路径段（无 `/`、无 `..`）；
// - 下载后必须校验 **size + SHA-256** 与快照一致，不一致直接丢弃该文件；
// - 单文件超过 Pages 直传上限（25 MiB）则跳过并告警（Pages 会拒绝整次部署）；
// - 任何失败默认**只告警不中断构建**（镜像缺了不影响站点）；`--require` 才硬失败。
// - 目录里不属于本次快照的文件（上一个版本的包）会被清掉：留着只会让每次部署多传几十 MB，
//   而且旧包会一直被人下到（`/dl/` 白名单只按文件名形状校验版本号，不校验「是不是当前版」）。
//
// 用法：node scripts/fetch-release-assets.mjs [--require] [--dry-run] [--force]
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const SNAPSHOT = 'src/data/verified-release.json';
const OUT_DIR = 'public/dl';
/** Cloudflare Pages 直传单文件上限 25 MiB，留 1 MiB 余量。 */
export const MAX_ASSET_BYTES = 24 * 1024 * 1024;
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const TIMEOUT_MS = 180_000;

/** 快照资产 → 下载计划（过滤掉不安全/超限的名字，纯函数便于离线单测）。
 *
 * 来源优先级：`githubUrl`（公开镜像仓 aibox-releases 的资产地址）→ `url`（自有下载通道）。
 * 为什么要 `githubUrl`：`url` 现在是 `https://aibox.im/dl/<name>`（客户端下载走自有域名），
 * 而本脚本的职责恰恰是**填充** `public/dl/` —— 拿镜像当来源会变成自己拉自己（死循环）。
 */
export function assetPlan(assets, { maxBytes = MAX_ASSET_BYTES } = {}) {
  const plan = [];
  for (const a of Array.isArray(assets) ? assets : []) {
    if (!a || typeof a.name !== 'string' || !NAME_RE.test(a.name) || basename(a.name) !== a.name) continue;
    const source = typeof a.githubUrl === 'string' && a.githubUrl ? a.githubUrl : a.url;
    if (typeof source !== 'string' || !/^https:\/\//.test(source)) continue;
    if (!/^[0-9a-f]{64}$/i.test(String(a.sha256 ?? ''))) continue;
    if (typeof a.size !== 'number' || a.size <= 0) continue;
    if (a.size > maxBytes) {
      plan.push({ ...a, source, skip: `larger than ${maxBytes} bytes (Pages upload limit)` });
      continue;
    }
    plan.push({ ...a, source, skip: null });
  }
  return plan;
}

/** 计算 SHA-256（十六进制小写）。 */
/** 目录里已有的文件 → 应当删掉的那些（不属于本次快照的文件名）。纯函数，便于单测。 */
export function staleFiles(existing, keep) {
  const wanted = new Set(keep);
  return existing.filter((name) => !wanted.has(name));
}

export function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

/** 内容是否与快照一致（大小 + 摘要都必须对得上）。 */
export function verifyAsset(buf, asset) {
  if (!buf || buf.length !== asset.size) return { ok: false, reason: `size ${buf?.length} != ${asset.size}` };
  const digest = sha256(buf);
  if (digest !== String(asset.sha256).toLowerCase()) return { ok: false, reason: `sha256 ${digest} != ${asset.sha256}` };
  return { ok: true, reason: '' };
}

/** 解析 Release 下载地址 → owner/repo/tag/name（带 token 时改走 API 资产端点）。 */
export function parseGitHubReleaseDownloadUrl(url) {
  const m = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/releases\/download\/([^/?#]+)\/([^/?#]+)$/.exec(String(url ?? ''));
  if (!m) return null;
  try {
    return { owner: m[1], repo: m[2], tag: decodeURIComponent(m[3]), name: decodeURIComponent(m[4]) };
  } catch {
    return null;
  }
}

async function resolvePrivateAssetUrl(url, token) {
  // 私有仓（旧版 aibox-app）的 release 下载地址即使带 token 也 404；
  // 带 token 时统一走 `/repos/.../releases/assets/:id` + Accept: octet-stream（会 302 到签名地址，公开仓同样适用）。
  const parsed = parseGitHubReleaseDownloadUrl(url);
  if (!parsed) return url;
  const releaseUrl = `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/releases/tags/${encodeURIComponent(parsed.tag)}`;
  const res = await fetch(releaseUrl, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${token}`,
      'user-agent': 'aibox-site-mirror',
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GitHub API HTTP ${res.status} for ${parsed.owner}/${parsed.repo}@${parsed.tag}`);
  const data = await res.json();
  const asset = (Array.isArray(data?.assets) ? data.assets : []).find((a) => a?.name === parsed.name);
  if (!asset?.url) throw new Error(`release asset not listed: ${parsed.name}`);
  return asset.url;
}

async function download(url) {
  const headers = { accept: 'application/octet-stream', 'user-agent': 'aibox-site-mirror' };
  // 公开镜像仓匿名可下；CI 仍可能带 token（GH_TOKEN / GITHUB_TOKEN）用于旧私有仓路径。
  // token 只在内存里拼请求头：不落盘、不打印。
  const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN;
  let target = url;
  if (token && /^https:\/\/(?:github\.com|objects\.githubusercontent\.com|release-assets\.githubusercontent\.com)\//.test(url)) {
    target = await resolvePrivateAssetUrl(url, token);
    headers.authorization = `Bearer ${token}`;
  }
  const res = await fetch(target, {
    redirect: 'follow',
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${target}`);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const argv = new Set(process.argv.slice(2));
  const require_ = argv.has('--require');
  const dryRun = argv.has('--dry-run');
  const force = argv.has('--force');

  const snapshot = JSON.parse(readFileSync(SNAPSHOT, 'utf8'));
  const plan = assetPlan(snapshot?.assets);
  if (!plan.length) {
    console.warn('[mirror] 快照里没有可用资产 → 跳过（镜像缺席不影响站点）');
    return;
  }

  if (dryRun) {
    for (const a of plan) console.log(`[mirror] ${a.skip ? 'skip' : 'fetch'} ${a.name} (${a.size} B)${a.skip ? ` — ${a.skip}` : ''}`);
    return;
  }

  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
  let failed = false;

  for (const a of plan) {
    if (a.skip) {
      console.warn(`[mirror] 跳过 ${a.name}：${a.skip}`);
      continue;
    }
    const target = join(OUT_DIR, a.name);
    if (!force && existsSync(target)) {
      try {
        const buf = readFileSync(target);
        if (verifyAsset(buf, a).ok) {
          console.log(`[mirror] 已有且校验通过：${a.name} (${statSync(target).size} B)`);
          continue;
        }
      } catch {
        /* 读不动就当没有 */
      }
      rmSync(target, { force: true });
    }
    try {
      const buf = await download(a.source);
      const check = verifyAsset(buf, a);
      if (!check.ok) throw new Error(`校验失败：${check.reason}`);
      writeFileSync(target, buf);
      console.log(`[mirror] 已下载并校验：${a.name} (${buf.length} B)`);
    } catch (err) {
      failed = true;
      console.warn(`[mirror] ${a.name} 失败：${err instanceof Error ? err.message : String(err)}`);
      rmSync(target, { force: true });
    }
  }

  // 旧版本的包：清掉（清不掉不影响部署，只是多传一些字节）
  try {
    const keep = plan.filter((a) => !a.skip).map((a) => a.name);
    for (const name of staleFiles(readdirSync(OUT_DIR), keep)) {
      rmSync(join(OUT_DIR, name), { force: true });
      console.log(`[mirror] 清掉旧文件：${name}`);
    }
  } catch (err) {
    console.warn(`[mirror] 清理旧文件失败（不影响部署）：${err instanceof Error ? err.message : String(err)}`);
  }

  if (failed && require_) {
    console.error('[mirror] --require 已指定且存在失败项 → 退出码 1');
    process.exit(1);
  }
  if (failed) console.warn('[mirror] 有资产未镜像成功 → 站点照常部署（仅少一个备用源）');
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  await main();
}
