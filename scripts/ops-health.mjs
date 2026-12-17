#!/usr/bin/env node
// 运营态健康检查（一键探活）—— `node scripts/ops-health.mjs [--json] [--quiet]`
//
// 为什么要有：进入永久运营后，问题不会以「报错」的形式出现，而是以
// **「某天开始没人能激活」「站点钉的版本和 GitHub 最新 release 不一致」** 的形式出现。
// 这份脚本把「上线后每天都在变的那些事实」变成一次可重跑的检查：
//
//   1. 站点首页 / 下载页 / faq 是否 200（部署挂了第一现场）
//   2. 授权接口是否活着（`config-status` 必须回 ok:true；顺带报支付是否已启用）
//   3. 统计接口是否活着（`/api/stats`，管理页和首页都用它）
//   3b. 积分网关渠道接口是否活着（`/api/relay/channel`，挂了客户端只显示「暂未开通」）
//   4. 站点发布快照钉的是哪一版、有几个资产
//   5. **站点钉的版本 == 自有更新清单 `/api/release`**（漂移 = 用户下载到旧包）
//   6. **自有更新通道**（`/api/release` 活着、tag 不漂、清单里的包真能下且大小对得上）
//   7. 后台是否还在（302 → /login 属正常）、后台配置是否齐全
//
// 判据口径：只有「站点/接口挂了」「版本漂移」「更新通道挂了」算失败（exit 1）；其余是提示。
// 不猜、不重试掩盖：拿不到就报拿不到，把 curl / 浏览器留给人。
//
// 无第三方依赖；Node 18+（用全局 fetch）。放 cron 里每天跑一次即可。

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE_DIR = join(HERE, "..");
const SITE = process.env.AIBOX_SITE ?? "https://aibox.im";
// 后台域名**不写进这个仓**（公仓，pre-push 扫描会拒）：从环境变量读，没配就跳过这项。
// 运维脚本在本机 cron 里跑，`AIBOX_ADMIN=https://<后台域名>` 写在自己的 crontab/`.envrc` 里。
const ADMIN = process.env.AIBOX_ADMIN ?? "";
const REPO = process.env.AIBOX_REPO ?? "imAiBOX/aibox-releases";
const TIMEOUT_MS = Number(process.env.OPS_TIMEOUT_MS ?? 12_000);

const results = [];
let failed = 0;
let warned = 0;

function record(name, level, detail) {
  results.push({ name, level, detail });
  if (level === "fail") failed += 1;
  if (level === "warn") warned += 1;
}

async function timed(fn) {
  const started = Date.now();
  try {
    return { ok: true, value: await fn(), ms: Date.now() - started };
  } catch (error) {
    return { ok: false, error, ms: Date.now() - started };
  }
}

/** GET with hard timeout — 挂住的请求比失败的请求更糟（cron 会卡到下一轮）。 */
let retried = 0;

/**
 * 一次重试。
 *
 * 本机网络（WSL + 代理）偶发 `fetch failed`，而同一时刻另一个请求就是通的——单次失败
 * 会变成假故障，假故障会让告警失去意义。所以网络层失败重试一次；**HTTP 状态码不重试**
 * （404/500 是站点在说话，不是网络抖动）。
 */
async function httpGet(url, options) {
  try {
    return await httpGetOnce(url, options);
  } catch (error) {
    retried += 1;
    return await httpGetOnce(url, options);
  }
}

async function httpGetOnce(url, { accept = "text/html", redirect = "follow" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { accept, "user-agent": "aibox-ops-health/1" },
      redirect,
      signal: controller.signal,
    });
    const body = await res.text();
    return { status: res.status, headers: res.headers, body };
  } finally {
    clearTimeout(timer);
  }
}

/** HEAD（只读头，不下 16MB 的包）；与 httpGet 同样的「网络失败重试一次」口径。 */
async function httpHead(url) {
  try {
    return await httpHeadOnce(url);
  } catch (error) {
    retried += 1;
    return await httpHeadOnce(url);
  }
}

async function httpHeadOnce(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "user-agent": "aibox-ops-health/1" },
      signal: controller.signal,
    });
    const length = Number(res.headers.get("content-length") ?? NaN);
    return { status: res.status, length, ranges: res.headers.get("accept-ranges") };
  } finally {
    clearTimeout(timer);
  }
}

async function getJson(url) {
  const res = await httpGet(url, { accept: "application/json" });
  let parsed = null;
  try {
    parsed = JSON.parse(res.body);
  } catch {
    throw new Error(`不是 JSON（HTTP ${res.status}）：${res.body.slice(0, 80)}`);
  }
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  return parsed;
}

// ── 1. 站点页面 ───────────────────────────────────────────────────────────────
// 路由真实形状：站点是 `/[lang]/<page>/`，只有 download/docs/feedback 有免语言短链（`download.astro` 等）。
// 首页 `/` 是 302 → 语言首页，所以按 200/302 都算活。
const PAGES = ["/en/", "/en/download/", "/en/faq/", "/en/apps/", "/download/", "/feedback/"];
const pageProbe = await timed(async () => {
  const out = [];
  for (const path of PAGES) {
    const res = await httpGet(SITE + path);
    out.push({ path, status: res.status, bytes: res.body.length });
  }
  return out;
});
if (!pageProbe.ok) {
  record("站点页面", "fail", `${SITE} 打不开：${pageProbe.error.message}`);
} else {
  const okStatus = (s) => s === 200 || s === 302;
  const bad = pageProbe.value.filter((p) => !okStatus(p.status) || p.bytes < 500);
  record(
    "站点页面",
    bad.length === 0 ? "ok" : "fail",
    bad.length === 0
      ? `${PAGES.length} 个页面可访问（${pageProbe.ms}ms）`
      : bad.map((p) => `${p.path} → ${p.status} / ${p.bytes}B`).join("，"),
  );
}

// ── 2. 授权接口 ───────────────────────────────────────────────────────────────
const licenseProbe = await timed(() => getJson(`${SITE}/api/license/config-status`));
if (!licenseProbe.ok) {
  record("授权接口", "fail", `config-status 不可用：${licenseProbe.error.message}`);
} else {
  const cfg = licenseProbe.value;
  if (cfg.ok !== true) {
    record("授权接口", "fail", `config-status 返回 ok=${cfg.ok}（reason=${cfg.reason ?? "—"}）`);
  } else {
    record(
      "授权接口",
      "ok",
      `config-status ok${cfg.enabled ? ` · 支付已启用（${cfg.amount} ${cfg.asset}/${cfg.chainKey}）` : " · 支付未启用（未填 aipay key）"}`,
    );
  }
}

// ── 3. 统计接口 ───────────────────────────────────────────────────────────────
const statsProbe = await timed(() => getJson(`${SITE}/api/stats`));
if (!statsProbe.ok) {
  record("统计接口", "warn", `/api/stats 不可用：${statsProbe.error.message}（管理页会显示「暂无统计」）`);
} else {
  const s = statsProbe.value;
  const apps = s.installs ?? s.counts ?? {};
  record("统计接口", "ok", `${Object.keys(apps).length} 个应用有数据（管理页/首页都用它）`);
}

// ── 3b. 积分网关渠道接口 ─────────────────────────────────────────────────────
//
// 为什么单列一项：这个接口挂掉不会报错，只会让客户端「积分」页一直显示「兑换暂未开通」，
// 用户以为功能没上线。判据口径与站点一致：`ok:true` 就算活着，`enabled` 只用来报状态。
const relayProbe = await timed(() => getJson(`${SITE}/api/relay/channel`));
if (!relayProbe.ok) {
  record("积分接口", "warn", `/api/relay/channel 不可用：${relayProbe.error.message}（客户端会显示「兑换暂未开通」）`);
} else {
  const r = relayProbe.value ?? {};
  if (r.ok !== true) {
    record("积分接口", "warn", `回了 ok:${JSON.stringify(r.ok)}（客户端按未开通处理）`);
  } else if (r.enabled) {
    record("积分接口", "ok", `已开通 · 码前缀 ${r.codePrefix ?? "?"} · 端口 ${r.port ?? "?"}`);
  } else {
    record("积分接口", "ok", "正常（开关是关的：客户端显示「兑换暂未开通」）");
  }
}

// ── 3c. 兑换后置路由（只读探测：GET 应为 405，不写库、不耗额度）────────────
//
// 用户兑换成功之后还要走两条链路：台账上报（register）和领授权（from-relay）。
// 这两条挂了不会让页面报红，只会让「积分到了但会员没到」或「后台看不到人」。
// 用 GET 探活：路由在 → 405（POST-only），路由没部署 → 404；全程不写库、不消耗额度。
for (const [name, path] of [
  ["积分台账接口", "/api/relay/register"],
  ["兑换授权接口", "/api/license/from-relay"],
]) {
  const probe = await timed(() => httpGet(SITE + path, { accept: "application/json" }));
  if (!probe.ok) {
    record(name, "warn", `${path} 不可用：${probe.error.message}`);
  } else if (probe.value.status === 405) {
    record(name, "ok", "路由在线（GET→405，只读探测未写库）");
  } else {
    record(name, "warn", `${path} GET→HTTP ${probe.value.status}（应为 405；404 可能是没部署）`);
  }
}

// ── 4/5. 站点发布快照（私仓后不再匿名读 GitHub Releases）────────────────────
// 发布包是否真的存在、能不能下，统一由第 7 项的 `/api/release` + `/dl` 校验；
// 这里只确认构建用的快照文件读得出来、资产数齐全。
const sitePinned = (() => {
  try {
    return JSON.parse(readFileSync(join(SITE_DIR, "src/data/verified-release.json"), "utf8"));
  } catch (error) {
    return { error: error.message };
  }
})();

if (sitePinned.error) {
  record("站点快照", "fail", `verified-release.json 读不出来：${sitePinned.error}`);
} else {
  const pinnedAssets = Array.isArray(sitePinned.assets) ? sitePinned.assets : [];
  record(
    "站点快照",
    pinnedAssets.length > 0 ? "ok" : "warn",
    `${sitePinned.tag ?? "（无 tag）"} · ${pinnedAssets.length} 个资产 · ${sitePinned.publishedAt ?? "—"}`,
  );
}

// ── 7. 自有更新通道（`/api/release` + `/dl`）────────────────────────────────
//
// 转私仓后这是老用户拿到新版的**唯一**通道（GitHub 匿名 API 一律 404），
// 所以「清单在不在、tag 忘没忘记改、清单里的包真能不能下」必须每天看一眼。
const channelProbe = await timed(() => getJson(`${SITE}/api/release`));
if (!channelProbe.ok) {
  record(
    "更新通道",
    "fail",
    `/api/release 不可用：${channelProbe.error.message}（客户端会回落 GitHub；转私仓后 = 谁都收不到更新）`,
  );
} else {
  const manifest = channelProbe.value ?? {};
  const assets = Array.isArray(manifest.assets) ? manifest.assets : [];
  const problems = [];
  if (!manifest.tag) problems.push("清单没有 tag（客户端会回落 GitHub）");
  if (assets.length === 0) problems.push("清单没有资产（客户端会报 NO_ASSET）");
  if (!sitePinned.error && manifest.tag && sitePinned.tag && manifest.tag !== sitePinned.tag) {
    problems.push(`清单报 ${manifest.tag}，站点钉 ${sitePinned.tag}（部署没跟上？）`);
  }

  // 抽最小的那个包 HEAD 一次：省流量，但足以发现「清单写了、/dl 上没有」
  const probe = assets
    .filter((a) => typeof a?.url === "string" && a.url)
    .sort((a, b) => (a.size ?? 0) - (b.size ?? 0))[0];
  let rangeWarn = "";
  if (!probe) {
    problems.push("清单里的资产都没有 url");
  } else if (!/^https:\/\//.test(probe.url)) {
    problems.push(`${probe.name}：url 不是 https`);
  } else {
    const head = await timed(() => httpHead(probe.url));
    if (!head.ok) {
      problems.push(`${probe.name} 打不开：${head.error.message}`);
    } else if (head.value.status !== 200) {
      problems.push(`${probe.name} → HTTP ${head.value.status}`);
    } else {
      if (Number.isFinite(head.value.length) && typeof probe.size === "number" && head.value.length !== probe.size) {
        problems.push(`${probe.name}：线上 ${head.value.length}B ≠ 清单 ${probe.size}B`);
      }
      if (head.value.ranges !== "bytes") rangeWarn = `${probe.name} 不支持 Range（断点续传会退化为整包重下）`;
    }
  }

  record(
    "更新通道",
    problems.length === 0 ? "ok" : "fail",
    problems.length === 0
      ? `/api/release ${manifest.tag} · ${assets.length} 个资产 · ${probe?.name ?? "—"} 可下`
      : problems.join("；"),
  );
  if (rangeWarn) record("更新通道·续传", "warn", rangeWarn);

  // ── 7a. 附加下载镜像（清单 `assets[].mirrors`）────────────────────────────
  // 主源活着不代表备用镜像没烂。镜像不是权威（字节以 sha256 校验），
  // 所以这里只做 HEAD 可用性 + 大小核对；失败记 warn，不把整站体检判红。
  const mirrorPairs = assets.flatMap((a) =>
    (Array.isArray(a?.mirrors) ? a.mirrors : []).map((url) => ({ name: a.name, url, size: a.size })),
  );
  if (mirrorPairs.length === 0) {
    record("下载镜像", "warn", "清单里还没有附加镜像（只有单一来源）");
  } else {
    const badMirrors = [];
    let checked = 0;
    for (const { name, url, size } of mirrorPairs) {
      if (typeof url !== "string" || !/^https:\/\//.test(url)) {
        badMirrors.push(`${name}: 非 https 地址`);
        continue;
      }
      const head = await timed(() => httpHead(url));
      checked += 1;
      if (!head.ok) badMirrors.push(`${name}: ${head.error.message}`);
      else if (head.value.status !== 200) badMirrors.push(`${name}: HTTP ${head.value.status}`);
      else if (Number.isFinite(head.value.length) && typeof size === "number" && head.value.length !== size) {
        badMirrors.push(`${name}: 大小 ${head.value.length}B ≠ 清单 ${size}B`);
      }
    }
    record(
      "下载镜像",
      badMirrors.length === 0 ? "ok" : "warn",
      badMirrors.length === 0
        ? `${checked} 条镜像 URL 可达且大小一致`
        : `${badMirrors.length}/${mirrorPairs.length} 条镜像异常：${badMirrors.join("；")}`,
    );
  }
}

// ── 7b. 容量水位（免费额度会不会先被打满）───────────────────────────────────────
//
// 起因（2026-12-13 上游告警邮件）：他们用免费层，D1 每日「行读」超额后**不是限速而是直接报错**，
// 用户看到的是「服务异常」。我们的额度大得多，但同样是免费层，同理会在某天突然变成报错。
//
// 三个额度里最先被日常使用打满的是 **Workers 请求**：客户端「消息中心」在窗口可见时每 5 分钟
// 轮询一次 → 每台活跃设备约 100~110 请求/日（含遥测、看板、更新检查）。
// 免费层 10 万请求/日、告警阈值 7 万 → **约 600~700 台日活就要降频**。
// 这里只做「提前说一声」，不自动改客户端（改轮询频率要发版本，需人拍板）。
const CAPACITY_POLL_PER_DEVICE_DAY = 110;
const WORKERS_ALERT = 70_000;
const WORKERS_LIMIT = 100_000;
const summaryProbe = await timed(() => getJson(`${SITE}/api/telemetry/summary`));
if (!summaryProbe.ok) {
  record("容量水位", "skip", `取不到 /api/telemetry/summary：${summaryProbe.error.message}`);
} else {
  const monthActive = Number(summaryProbe.value?.monthActive);
  const todayActive = Number(summaryProbe.value?.todayActive);
  if (!Number.isFinite(monthActive) || !Number.isFinite(todayActive)) {
    record("容量水位", "skip", "summary 里没有活跃数（字段改名了？）");
  } else {
    const warnAt = Math.floor(WORKERS_ALERT / CAPACITY_POLL_PER_DEVICE_DAY);
    const capAt = Math.floor(WORKERS_LIMIT / CAPACITY_POLL_PER_DEVICE_DAY);
    const headroom = Math.max(0, capAt - monthActive);
    const level = monthActive >= capAt ? "fail" : monthActive >= warnAt ? "warn" : "ok";
    const advice =
      level === "fail"
        ? "已超过免费层承载：先把消息中心轮询放宽（NOTICE_VISIBLE_MS），否则会开始 429/超限"
        : level === "warn"
          ? "接近免费层上限：准备把轮询从 5 分钟放宽到 10 分钟"
          : `还能再多约 ${headroom} 台设备`;
    record(
      "容量水位",
      level,
      `近 30 天活跃 ${monthActive} 台（今日 ${todayActive}）· 估算 ~${monthActive * CAPACITY_POLL_PER_DEVICE_DAY} 请求/日 · 降频线 ${warnAt} 台、上限 ~${capAt} 台 · ${advice}`,
    );
  }
}

// ── 6. 后台 ───────────────────────────────────────────────────────────────────
const adminProbe = ADMIN
  ? await timed(() => httpGet(ADMIN + "/", { redirect: "manual" }))
  : { ok: false, skipped: true, error: new Error("未设置 AIBOX_ADMIN") };
if (adminProbe.skipped) {
  record("管理后台", "skip", "未设置 AIBOX_ADMIN（公仓不写后台域名，本机 cron 里配）");
} else if (!adminProbe.ok) {
  record("管理后台", "warn", `打不开：${adminProbe.error.message}`);
} else {
  const { status } = adminProbe.value;
  record(
    "管理后台",
    status === 200 || status === 302 || status === 301 ? "ok" : "fail",
    status === 302 || status === 301 ? `HTTP ${status}（未登录应跳登录页）` : `HTTP ${status}`,
  );
}

// ── 6b. 后台配置自检（/healthz 只回布尔值）─────────────────────────────────────
//
// 为什么单列一项：2026-12-12 出过一次「env 被清空 → 密码明明对却一直说用户名或密码不正确」，
// 登录页看不出异常。后台这次加了公开的 /health（只回「配没配」，不回值），
// 巡检一眼就能发现「谁都登不进去」的状态，而不是等人来报。
if (ADMIN) {
  const health = await timed(() => getJson(ADMIN + "/healthz"));
  if (!health.ok) {
    record("后台配置", "warn", `取不到 /healthz：${health.error.message}（老版本没有这个端点？）`);
  } else {
    const body = health.value;
    const checks = body?.checks ?? {};
    const missingLogin = ["user", "passHash", "sessionSecret"].filter((k) => !checks[k]);
    if (body?.loginOk === false || missingLogin.length > 0) {
      record(
        "后台配置",
        "fail",
        `登录配置缺失：${missingLogin.join("、") || "unknown"} —— 后台现在谁都登不进去`,
      );
    } else {
      const missing = Object.entries(checks)
        .filter(([k, v]) => !v && k !== "turnstile")
        .map(([k]) => k);
      record(
        "后台配置",
        missing.length === 0 ? "ok" : "warn",
        missing.length === 0
          ? "登录与功能配置齐全"
          : `登录可用，但缺：${missing.join("、")}（对应功能会降级）`,
      );
    }
  }
} else {
  record("后台配置", "skip", "未设置 AIBOX_ADMIN");
}

// ── 输出 ──────────────────────────────────────────────────────────────────────
const ICON = { ok: "✅", warn: "⚠️ ", fail: "❌", skip: "· " };
const jsonMode = process.argv.includes("--json");
if (jsonMode) {
  console.log(
    JSON.stringify(
      { generatedAt: new Date().toISOString(), site: SITE, admin: ADMIN, repo: REPO, failed, warned, results },
      null,
      2,
    ),
  );
} else if (!process.argv.includes("--quiet") || failed > 0) {
  console.log(`AiBOX 运营体检 · ${new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}\n`);
  for (const r of results) console.log(`${ICON[r.level]} ${r.name}：${r.detail}`);
  console.log(
    `\n${failed === 0 ? "全部正常" : `${failed} 项失败`}${warned ? `，${warned} 项提示` : ""}${retried ? `（${retried} 次网络重试）` : ""}`,
  );
}

process.exit(failed === 0 ? 0 : 1);
