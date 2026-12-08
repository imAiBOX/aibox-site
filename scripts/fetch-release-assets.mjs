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
//
// 用法：node scripts/fetch-release-assets.mjs [--require] [--dry-run] [--force]
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const SNAPSHOT = 'src/data/verified-release.json';
const OUT_DIR = 'public/dl';
/** Cloudflare Pages 直传单文件上限 25 MiB，留 1 MiB 余量。 */
export const MAX_ASSET_BYTES = 24 * 1024 * 1024;
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const TIMEOUT_MS = 180_000;

/** 快照资产 → 下载计划（过滤掉不安全/超限的名字，纯函数便于离线单测）。 */
export function assetPlan(assets, { maxBytes = MAX_ASSET_BYTES } = {}) {
  const plan = [];
  for (const a of Array.isArray(assets) ? assets : []) {
    if (!a || typeof a.name !== 'string' || !NAME_RE.test(a.name) || basename(a.name) !== a.name) continue;
    if (typeof a.url !== 'string' || !/^https:\/\//.test(a.url)) continue;
    if (!/^[0-9a-f]{64}$/i.test(String(a.sha256 ?? ''))) continue;
    if (typeof a.size !== 'number' || a.size <= 0) continue;
    if (a.size > maxBytes) {
      plan.push({ ...a, skip: `larger than ${maxBytes} bytes (Pages upload limit)` });
      continue;
    }
    plan.push({ ...a, skip: null });
  }
  return plan;
}

/** 计算 SHA-256（十六进制小写）。 */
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

async function download(url) {
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { accept: 'application/octet-stream', 'user-agent': 'aibox-site-mirror' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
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
      const buf = await download(a.url);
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

  if (failed && require_) {
    console.error('[mirror] --require 已指定且存在失败项 → 退出码 1');
    process.exit(1);
  }
  if (failed) console.warn('[mirror] 有资产未镜像成功 → 站点照常部署（仅少一个备用源）');
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  await main();
}
