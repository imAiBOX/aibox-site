#!/usr/bin/env node
// 一次发布是否「四处一致」—— `node scripts/verify-release.mjs [--tag vX.Y.Z] [--json]`
//
// 四处：
//   1. GitHub release（api.github.com/repos/imAiBOX/aibox-releases/releases/tags/<tag>；无 tag 用 /latest）
//      资产名 / 大小 / digest（GitHub 自己算的 sha256，比本地 shasum 可信）
//   2. 站点快照 src/data/verified-release.json（下载页 = 构建时快照，钉错版本 = 用户下到旧包）
//   3. 线上下载通道 https://aibox.im/dl/<asset>（静态资产 / R2 二选一，支持 Range，>24MiB 跳过）
//   4. 自有更新清单 https://aibox.im/api/release（客户端「有没有新版」的权威；转私仓后唯一源）
//
// 为什么要有：发版是「三仓 + 一个 release」的四方对齐，任何一处落后都不会报错，
//   只会表现为「下载页给的文件和升级接口报的最新版对不上」「备用下载源 404」。
//   发完版跑这条命令，比人眼翻三个网页可靠。
//
// 判据：只有「取不到 release / draft」「tag 漂移」「资产缺失」「大小·digest 不符」
//   「/dl 非 200 或大小不符」「/api/release 取不到、与 GitHub 或快照不一致、url 不指向 /dl」算失败；
//   「镜像按大小上限跳过」「GitHub 没给 digest」「清单里有快照没列的资产」只算提示。
//   全一致 exit 0，否则 exit 1。
//
// 无第三方依赖；Node 18+（全局 fetch）。测试见 scripts/verify-release.test.mjs（注入 fetch，不联网）。

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const DEFAULT_REPO = "imAiBOX/aibox-releases";
export const DEFAULT_DL_BASE = "https://aibox.im";
/** Cloudflare Pages 直传单文件上限 25 MiB，留 1 MiB 余量（与 fetch-release-assets.mjs 同口径）。 */
export const MIRROR_MAX_BYTES = 24 * 1024 * 1024;
export const PINNED_PATH = new URL("../src/data/verified-release.json", import.meta.url);

/** 读站点快照（构建时被 DownloadPage / src/data/release.ts 直接 import 的那个文件）。 */
export function loadPinned(path = PINNED_PATH) {
  const raw = readFileSync(path, "utf8");
  const pinned = JSON.parse(raw);
  if (!pinned || typeof pinned !== "object" || Array.isArray(pinned)) {
    throw new Error("verified-release.json 不是一个对象");
  }
  return pinned;
}

const timeoutSignal = (ms) => (typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(ms) : undefined);

/**
 * 发一个请求，把「status / header / json」摊平成普通对象（fetch 的 Response 在测试里不好造假）。
 *
 * **网络层失败重试一次**：本机网络（WSL + 代理）偶发 `fetch failed`，同一时刻换个请求就是通的；
 * 不重试会把「链路抖动」报成「下载源挂了」，那这种核对结果就没人信了。
 * HTTP 状态码**不重试**（404/500 是站点在说话，不是抖动）。
 */
async function request(fetchImpl, url, init, timeoutMs) {
  try {
    return await requestOnce(fetchImpl, url, init, timeoutMs);
  } catch {
    return await requestOnce(fetchImpl, url, init, timeoutMs);
  }
}

async function requestOnce(fetchImpl, url, init, timeoutMs) {
  const res = await fetchImpl(url, { ...init, signal: timeoutSignal(timeoutMs) });
  const headers = res.headers ?? new Headers();
  return {
    ok: res.ok ?? (res.status >= 200 && res.status < 300),
    status: res.status,
    header: (name) => (typeof headers.get === "function" ? headers.get(name) : null),
    json: async () => {
      try {
        return await res.json();
      } catch {
        return null;
      }
    },
  };
}

export const toNumber = (v) => {
  const n = v == null ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

/** 没有 content-length 时用 Range 请求读 `content-range: bytes 0-0/<total>`（只下 1 字节）。 */
async function rangeTotal(fetchImpl, url, timeoutMs) {
  try {
    const res = await request(fetchImpl, url, { method: "GET", headers: { range: "bytes=0-0" } }, timeoutMs);
    const cr = res.header("content-range");
    if (cr && /\/\s*(\d+)\s*$/.test(cr)) return Number(cr.replace(/^.*\/\s*/, ""));
    return null;
  } catch {
    return null;
  }
}

const mib = (n) => `${(n / 1024 / 1024).toFixed(1)} MiB`;

/**
 * 核对一次发布是否四处一致。所有 IO 都由参数注入，便于离线单测。
 *
 * @param {object} [opts]
 * @param {string} [opts.tag]            要核对的 tag；缺省用站点钉的 tag
 * @param {object} [opts.pinned]         站点快照（缺省从 src/data/verified-release.json 读；测试直接传对象）
 * @param {Function} [opts.fetchImpl]    fetch 实现（测试注入假数据）
 * @param {string} [opts.repo]           owner/repo
 * @param {string} [opts.dlBase]         镜像站点根（默认 https://aibox.im）
 * @param {number} [opts.timeoutMs]
 * @param {number} [opts.mirrorMaxBytes] 超过这个大小视为「镜像本来就跳过」
 */
export async function verifyRelease({
  tag,
  pinned,
  fetchImpl = globalThis.fetch,
  repo = DEFAULT_REPO,
  dlBase = DEFAULT_DL_BASE,
  timeoutMs = 12_000,
  mirrorMaxBytes = MIRROR_MAX_BYTES,
} = {}) {
  const issues = [];
  const add = (level, kind, detail) => issues.push({ level, kind, detail });

  const snapshot = pinned ?? loadPinned();
  const wanted = tag ?? snapshot?.tag;
  if (!wanted) throw new Error("既没给 --tag，站点快照里也没有 tag —— 无从核对");

  // ── 1. GitHub release ───────────────────────────────────────────────────────
  // --tag 缺省就用站点钉的 tag（只查 /latest 会把「站点落后」伪装成正常）
  const url = wanted
    ? `https://api.github.com/repos/${repo}/releases/tags/${encodeURIComponent(wanted)}`
    : `https://api.github.com/repos/${repo}/releases/latest`;
  const headers = { accept: "application/vnd.github+json", "user-agent": "aibox-verify-release" };
  const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN;
  if (token) headers.authorization = `Bearer ${token}`;

  let release = null;
  let ghError = null;
  try {
    const res = await request(fetchImpl, url, { headers }, timeoutMs);
    if (!res.ok) {
      ghError = res.status === 404 ? `HTTP 404（${tag ?? "latest"} 这个 release 不存在）` : `HTTP ${res.status}`;
    } else {
      release = await res.json();
      if (!release || typeof release !== "object") ghError = "返回的不是 JSON";
    }
  } catch (error) {
    ghError = error?.message ?? String(error);
  }
  if (ghError) add("fail", "github", `GitHub release 取不到：${ghError}`);
  if (release?.draft) add("fail", "github", "这个 release 还是 draft（别人下不到，站点链过去会 404）");
  if (release && wanted && release.tag_name !== wanted) {
    add("fail", "tag-drift", `tag 漂移：要核对 ${wanted}，GitHub 上这个 release 是 ${release.tag_name}`);
  }
  // 显式 --tag 时，「站点钉的还是旧的」是另一条独立的不一致，单独报
  if (tag && release && snapshot?.tag && snapshot.tag !== release.tag_name) {
    add(
      "fail",
      "tag-drift",
      `站点钉的是 ${snapshot.tag}，GitHub 上是 ${release.tag_name}（下载页会给旧包 / 与升级提示对不上）`,
    );
  }

  // publishedAt 只影响下载页的「发布于」文案，差得多说明快照是手写的——提示而非失败
  if (release && snapshot?.publishedAt && release.published_at) {
    const pinnedAt = Date.parse(snapshot.publishedAt);
    const ghAt = Date.parse(release.published_at);
    if (Number.isFinite(pinnedAt) && Number.isFinite(ghAt) && Math.abs(pinnedAt - ghAt) > 60_000) {
      const minutes = Math.round(Math.abs(pinnedAt - ghAt) / 60_000);
      add(
        "warn",
        "published-at",
        `站点写的 publishedAt(${snapshot.publishedAt}) 与 GitHub(${release.published_at}) 差 ${minutes} 分钟（只影响文案）`,
      );
    }
  }

  const ghAssets = Array.isArray(release?.assets) ? release.assets : [];

  // ── 1b. 自有更新清单 /api/release（客户端「有没有新版」的权威）────────────────
  const manifestUrl = `${dlBase.replace(/\/+$/, "")}/api/release`;
  let manifest = null;
  let manifestError = null;
  try {
    const res = await request(fetchImpl, manifestUrl, { headers: { accept: "application/json" } }, timeoutMs);
    if (!res.ok) manifestError = `HTTP ${res.status}`;
    else {
      manifest = await res.json();
      if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) manifestError = "返回的不是 JSON 对象";
    }
  } catch (error) {
    manifestError = error?.message ?? String(error);
  }
  /** 清单里按名字索引的资产；清单不可用时为 null → 逐资产检查跳过（上面已报过一次）。 */
  let manifestAssets = null;
  if (manifestError) {
    add("fail", "manifest", `/api/release 取不到：${manifestError}（客户端会回落 GitHub，转私仓后 = 收不到更新）`);
  } else if (typeof manifest?.tag !== "string" || manifest.tag.trim() === "") {
    add("fail", "manifest", "/api/release 没有 tag（清单形状不对，客户端会回落 GitHub）");
  } else {
    if (release && manifest.tag !== release.tag_name) {
      add(
        "fail",
        "manifest-drift",
        `/api/release 报 ${manifest.tag}，GitHub 上是 ${release.tag_name}（客户端会被告知没有新版）`,
      );
    }
    if (snapshot?.tag && manifest.tag !== snapshot.tag) {
      add("fail", "manifest-drift", `/api/release 报 ${manifest.tag}，站点快照钉的是 ${snapshot.tag}（部署没跟上？）`);
    }
    const list = Array.isArray(manifest.assets) ? manifest.assets : null;
    if (!list) add("fail", "manifest", "/api/release 的 assets 不是数组");
    else if (list.length === 0) add("fail", "manifest", "/api/release 的 assets 是空的（客户端会报 NO_ASSET）");
    manifestAssets = new Map((list ?? []).filter((a) => a && typeof a.name === "string").map((a) => [a.name, a]));
  }

  // ── 2. 资产：站点快照 vs GitHub ─────────────────────────────────────────────
  const pinnedAssets = Array.isArray(snapshot?.assets) ? snapshot.assets : [];
  if (pinnedAssets.length === 0) {
    add("fail", "pinned-empty", "站点快照里没有 assets（下载页只能回落到 releases/latest 泛页）");
  }

  const assets = [];
  for (const p of pinnedAssets) {
    const name = String(p?.name ?? "(无名)");
    const row = { name, pinnedSize: p?.size ?? null, ghSize: null, ghDigest: null, dl: null };
    const gh = ghAssets.find((a) => a?.name === name);

    if (release && !gh) {
      add("fail", "asset-missing", `release ${release.tag_name} 里没有 ${name}（站点按钮会 404）`);
    } else if (gh) {
      row.ghSize = Number.isFinite(gh.size) ? gh.size : null;
      row.ghDigest = typeof gh.digest === "string" ? gh.digest : null;

      if (row.ghSize === null) {
        add("warn", "gh-no-size", `${name}：GitHub 没返回 size`);
      } else if (typeof p?.size === "number" && row.ghSize !== p.size) {
        add(
          "fail",
          "size-mismatch",
          `${name}：站点快照写 ${p.size} 字节，GitHub 上是 ${row.ghSize} 字节（快照是旧的/写错了）`,
        );
      }

      if (!row.ghDigest) {
        add("warn", "gh-no-digest", `${name}：GitHub 没给 digest（老资产），只能信快照里的 sha256`);
      } else if (typeof p?.sha256 === "string") {
        const want = `sha256:${p.sha256.toLowerCase()}`;
        if (row.ghDigest.toLowerCase() !== want) {
          add("fail", "digest-mismatch", `${name}：快照 sha256 与 GitHub digest 不符（${row.ghDigest}）`);
        }
      }
    }

    // ── 3b. 自有更新清单里的同一份资产（客户端装的就是它）────────────────────
    if (manifestAssets) {
      const m = manifestAssets.get(name);
      row.manifest = m ? { size: m.size ?? null, sha256: m.sha256 ?? null, url: m.url ?? null } : null;
      if (!m) {
        add("fail", "manifest-asset-missing", `${name}：/api/release 里没有这个包（该平台的客户端看不到更新）`);
      } else {
        // 只与站点快照比：清单就是从快照生成的，「清单 vs GitHub」的差异已由 size-mismatch 报过
        if (typeof m.size === "number" && typeof p?.size === "number" && m.size !== p.size) {
          add(
            "fail",
            "manifest-size-mismatch",
            `${name}：/api/release 写 ${m.size} 字节，站点快照是 ${p.size} 字节（部署没跟上？）`,
          );
        }
        if (
          typeof m.sha256 === "string" &&
          typeof p?.sha256 === "string" &&
          m.sha256.toLowerCase() !== p.sha256.toLowerCase()
        ) {
          add("fail", "manifest-digest-mismatch", `${name}：/api/release 的 sha256 与站点快照不符（客户端会拒绝安装）`);
        }
        if (typeof m.url !== "string" || !m.url.startsWith("https://")) {
          add("fail", "manifest-url", `${name}：/api/release 的 url 不是 https（客户端会跳过）`);
        } else if (!m.url.endsWith(`/dl/${name}`)) {
          add(
            "fail",
            "manifest-url",
            `${name}：/api/release 的 url 是 ${m.url}，不是自有通道 /dl/${name}（转私仓后会 404）`,
          );
        }
      }
    }

    // ── 3. 线上镜像 /dl/<asset> ──────────────────────────────────────────────
    const sizeForMirror = row.ghSize ?? row.pinnedSize;
    // 镜像验的是「站点钉的那一版」，release 与站点钉的不是同一版时查了也没意义
    const mirrorApplies = !release || !snapshot?.tag || release.tag_name === snapshot.tag;
    if (!mirrorApplies) {
      add("info", "mirror-skip-drift", `${name}：跳过 /dl 检查（release ${release.tag_name} ≠ 站点钉的 ${snapshot.tag}）`);
    } else if (typeof sizeForMirror === "number" && sizeForMirror > mirrorMaxBytes) {
      add(
        "warn",
        "mirror-skip",
        `${name}：${mib(sizeForMirror)} 超过 Pages 直传上限（${mib(mirrorMaxBytes)}），镜像本来就会跳过`,
      );
    } else {
      const dlUrl = `${dlBase.replace(/\/+$/, "")}/dl/${encodeURIComponent(name)}`;
      try {
        const res = await request(fetchImpl, dlUrl, { method: "HEAD" }, timeoutMs);
        row.dl = { url: dlUrl, status: res.status, contentLength: toNumber(res.header("content-length")) };
        if (res.status !== 200) {
          add("fail", "dl-status", `/dl/${name} → HTTP ${res.status}（备用下载源不可用）`);
        } else {
          // CF Pages 经常回 chunked（没有 content-length）；用 Range 只要 1 个字节读总长
          if (row.dl.contentLength === null) row.dl.contentLength = await rangeTotal(fetchImpl, dlUrl, timeoutMs);
          if (row.dl.contentLength === null) {
            add("info", "dl-no-length", `/dl/${name}：200 但量不到总字节数（HEAD 无 content-length，Range 也没给总长）`);
          } else if (typeof sizeForMirror === "number" && row.dl.contentLength !== sizeForMirror) {
            add(
              "fail",
              "dl-size-mismatch",
              `/dl/${name}：线上 ${row.dl.contentLength} 字节，release 是 ${sizeForMirror} 字节（镜像放了别的包）`,
            );
          }
        }
      } catch (error) {
        row.dl = { url: dlUrl, status: null, contentLength: null, error: error?.message ?? String(error) };
        add("fail", "dl-status", `/dl/${name} 请求失败：${row.dl.error}`);
      }
    }

    assets.push(row);
  }

  for (const gh of ghAssets) {
    if (!pinnedAssets.some((p) => p?.name === gh?.name)) {
      add("warn", "asset-unpinned", `release 里还有站点快照没列的资产：${gh?.name}（正常，但下载页不会展示）`);
    }
  }
  if (manifestAssets) {
    for (const name of manifestAssets.keys()) {
      if (!pinnedAssets.some((p) => p?.name === name)) {
        add("warn", "manifest-extra", `/api/release 里有站点快照没列的资产：${name}（正常，客户端按平台挑）`);
      }
    }
  }

  return {
    ok: issues.every((i) => i.level !== "fail"),
    tag: wanted,
    tagSource: tag ? "参数" : "站点快照",
    dlBase: dlBase.replace(/\/+$/, ""),
    issues,
    assets,
    manifest: manifestError
      ? { url: manifestUrl, error: manifestError }
      : { url: manifestUrl, tag: manifest?.tag ?? null, assets: Array.isArray(manifest?.assets) ? manifest.assets.length : 0 },
    release: release
      ? {
          tag: release.tag_name,
          publishedAt: release.published_at ?? null,
          draft: Boolean(release.draft),
          assets: ghAssets.map((a) => ({ name: a?.name, size: a?.size ?? null, digest: a?.digest ?? null })),
        }
      : null,
  };
}

/** 人话输出。返回给 CLI 用，不打印（测试可以直接断言这段文本）。 */
export function formatReport(r) {
  const ICON = { fail: "❌", warn: "⚠️ ", info: "·", ok: "✅" };
  const lines = [];
  lines.push(`AiBOX 发布一致性核对 · ${r.tag}（tag 来源：${r.tagSource}）`);
  lines.push(
    r.release
      ? `  GitHub  : ${r.release.tag} · ${r.release.assets.length} 个资产 · ${r.release.publishedAt ?? "—"}${r.release.draft ? " · DRAFT" : ""}`
      : "  GitHub  : 取不到",
  );
  lines.push(`  镜像根  : ${r.dlBase}/dl/`);
  lines.push(
    r.manifest?.error
      ? `  更新清单: ${r.dlBase}/api/release → 取不到（${r.manifest.error}）`
      : `  更新清单: ${r.dlBase}/api/release → ${r.manifest?.tag ?? "—"} · ${r.manifest?.assets ?? 0} 个资产`,
  );
  lines.push("");
  const severity = (name) => {
    const hit = r.issues.filter((i) => i.detail.includes(name));
    if (hit.some((i) => i.level === "fail")) return "fail";
    if (hit.some((i) => i.level === "warn")) return "warn";
    return "ok";
  };
  for (const a of r.assets) {
    const dl = a.dl
      ? `· /dl ${a.dl.status ?? "连接失败"}${a.dl.contentLength ? ` (${mib(a.dl.contentLength)})` : " (大小未量到)"}`
      : "· /dl 未查（超上限跳过）";
    const size = a.ghSize === null ? "size ?" : `size ${a.ghSize}`;
    lines.push(`  ${ICON[severity(a.name)]} ${a.name}  ${size} ${dl}`);
  }
  if (r.issues.length > 0) {
    lines.push("");
    for (const i of r.issues) lines.push(`  ${ICON[i.level] ?? "·"} [${i.kind}] ${i.detail}`);
  }
  lines.push("");
  lines.push(r.ok ? "结论：四处一致 ✅" : `结论：${r.issues.filter((i) => i.level === "fail").length} 项不一致 ❌`);
  return lines.join("\n");
}

// ── CLI ───────────────────────────────────────────────────────────────────────
async function main(argv) {
  const tagArg = argv.indexOf("--tag");
  const tag = tagArg >= 0 ? argv[tagArg + 1] : undefined;
  if (tagArg >= 0 && !tag) {
    console.error("--tag 后面要跟一个 tag，例：--tag v0.1.59");
    return 2;
  }
  const json = argv.includes("--json");
  const pinnedArg = argv.indexOf("--pinned");
  const pinned = pinnedArg >= 0 ? loadPinned(argv[pinnedArg + 1]) : loadPinned();

  let result;
  try {
    result = await verifyRelease({ tag, pinned });
  } catch (error) {
    console.error(`核对失败：${error?.message ?? error}`);
    return 1;
  }
  console.log(json ? JSON.stringify(result, null, 2) : formatReport(result));
  return result.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2));
}
