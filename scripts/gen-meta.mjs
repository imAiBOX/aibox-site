#!/usr/bin/env node
// 构建后把 aibox-registry 快照镜像到 dist/meta/（官网副通道，供安装器在国内拉目录）。
//
// 路径约定（与 aibox-app crates/aibox-core/src/registry.rs 的 source_urls("aibox-im")
// **两端必须一致**）：registry <rel> ↔ https://aibox.im/meta/<rel> ↔ dist/meta/<rel>
//   index.json            → dist/meta/index.json
//   apps/<id>/app.json    → dist/meta/apps/<id>/app.json
//   locales/<lang>.json   → dist/meta/locales/<lang>.json
//
// 容错红线：registry 不可达/内容不合法 → 只告警跳过（meta 缺文件可接受），
// 构建绝不允许炸（与站内 I1 降级一致）。
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const DIST_META = join('dist', 'meta');
const OWNER_REPO = 'imAiBOX/aibox-registry';
const BRANCH = 'main';
// 与站内 src/data/registry.ts 同款双源（raw → jsdelivr）
const SOURCES = [
  (rel) => `https://raw.githubusercontent.com/${OWNER_REPO}/${BRANCH}/${rel}`,
  (rel) => `https://cdn.jsdelivr.net/gh/${OWNER_REPO}@${BRANCH}/${rel}`,
  // 线上 meta 镜像（本站上一次部署产物）——raw/jsdelivr 同时不可达时的兵家
  (rel) => `https://aibox.im/meta/${rel}`,
];

/** 拉取 registry 文件原文（双源轮询，全挂 → null） */
async function fetchText(rel) {
  for (const url of SOURCES.map((f) => f(rel))) {
    try {
      const res = await fetch(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      return await res.text();
    } catch {
      // 换下一个源
    }
  }
  return null;
}

function write(rel, text) {
  const p = join(DIST_META, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
  console.log(`[gen-meta] ${rel} (${Buffer.byteLength(text)} B)`);
}

/** 拉取 + JSON 合法性校验；失败 → null（告警由调用方负责） */
async function fetchJsonText(rel) {
  const text = await fetchText(rel);
  if (text === null) return null;
  try {
    JSON.parse(text);
    return text;
  } catch (e) {
    console.warn(`[gen-meta] warn: ${rel} is not valid JSON (${e.message}) — skipped`);
    return null;
  }
}

/**
 * 拉取目录索引：并发请求全部源，挑"最新"的那份。
 * 为什么不能只取第一个成功源：jsdelivr 会缓存旧 commit（2026-11-19 实测同一
 * registryVersion 却是 26 apps），raw 短暂失败时回退过去会写出陈旧目录，
 * 连带 site 的 AI 文档总数断言（check-routes）跟着红。
 * "最新"判据：registryVersion 为主（日期+序号，逐次递增），相同时退回 apps 数量。
 *
 * **字节忠实红线（2026-11-27，真机验收 REGISTRY_MISMATCH 根因）**：必须原样写出
 * 胜出源的**原文**，绝不能 `JSON.stringify` 重序列化——安装器 S2 交叉核对按**字节**
 * 比较四源，重序列化会把美化格式压成压缩格式 → 国内网络（raw/api 不可达、只剩
 * jsdelivr + aibox.im 两源）必然字节不一致 → 首启即 REGISTRY_MISMATCH。
 * 本函数只决定"用哪份"，不改内容。
 */
async function fetchIndexText() {
  const one = async (url) => {
    try {
      const res = await fetch(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      return await res.text();
    } catch {
      return null;
    }
  };
  const results = await Promise.all(SOURCES.map((f) => one(f('index.json'))));
  const docs = [];
  for (const t of results) {
    if (!t) continue;
    try {
      docs.push({ text: t, doc: JSON.parse(t) });
    } catch {
      // 非法 JSON — skipped（与旧逻辑一致）
    }
  }
  if (!docs.length) return null;
  const newer = (a, b) => {
    const av = String(a.registryVersion || '');
    const bv = String(b.registryVersion || '');
    if (bv !== av) return bv > av ? b : a;
    return (b.apps?.length ?? 0) > (a.apps?.length ?? 0) ? b : a;
  };
  let bestI = 0;
  for (let i = 1; i < docs.length; i++) {
    // newer(acc, cur)：平局返回 acc → 保持“靠前源优先”，与旧 reduce 语义一致
    if (newer(docs[bestI].doc, docs[i].doc) === docs[i].doc) bestI = i;
  }
  const best = docs[bestI];
  const versions = new Set(docs.map((d) => `${d.doc.registryVersion || '?'}/${d.doc.apps?.length ?? 0}`));
  if (versions.size > 1) {
    console.warn(`[gen-meta] warn: sources disagree (${[...versions].join(' vs ')}) — using ${best.doc.registryVersion}/${best.doc.apps?.length}`);
  }
  return best.text;
}

if (!existsSync('dist')) {
  console.warn('[gen-meta] dist/ 不存在 — run astro build first; skip');
  process.exit(0);
}

const index = await fetchIndexText();
if (index === null) {
  console.warn('[gen-meta] registry index unreachable — meta omitted (degraded, build ok)');
  process.exit(0);
}
write('index.json', index);

// 应用清单：index.apps 列表驱动（条目为字符串或 {id} 对象）
let ids = [];
try {
  const parsed = JSON.parse(index);
  const list = Array.isArray(parsed.apps) ? parsed.apps : [];
  ids = list
    .map((a) => (typeof a === 'string' ? a : a && typeof a === 'object' ? a.id : undefined))
    .filter((x) => typeof x === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(x));
} catch {
  // index 已过 JSON.parse，此处仅防御
}
for (const id of ids) {
  const rel = `apps/${id}/app.json`;
  const text = await fetchJsonText(rel);
  if (text === null) {
    console.warn(`[gen-meta] warn: ${rel} unavailable — skipped`);
    continue;
  }
  write(rel, text);
}

// 应用图标 → dist/images/apps/<id>.png（模板化落地页 hero 用；失败仅告警跳过，不炸）
async function fetchBin(rel) {
  for (const url of SOURCES.map((f) => f(rel))) {
    try {
      const res = await fetch(url, { headers: { accept: 'image/png' }, signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 1024) return buf;
    } catch {
      // 换下一个源
    }
  }
  return null;
}

for (const id of ids) {
  const buf = await fetchBin(`icons/${id}.png`);
  if (buf === null) {
    console.warn(`[gen-meta] warn: icons/${id}.png unavailable — skipped`);
    continue;
  }
  const p = join('dist', 'images', 'apps', `${id}.png`);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, buf);
  console.log(`[gen-meta] images/apps/${id}.png (${buf.length} B)`);
}

// 语言包（registry 语言包热加载用；缺失语言由安装器回退内置）
//
// 语种清单从 station 自己的 `src/lib/langs.ts` 派生（BCP-47），不再写死 ['en','zh-CN']。
// **缺失即跳过并告警，绝不 fail**：registry 现在只有 en / zh-CN 两个语言包，
// 13 语种里其余 11 个文件不存在是正常状态（站点侧的译文与 registry 语言包是两件事）。
const { SITE_LANGS } = await import('../src/lib/langs.ts');
for (const { bcp47 } of SITE_LANGS) {
  const rel = `locales/${bcp47}.json`;
  const text = await fetchJsonText(rel);
  if (text === null) {
    console.warn(`[gen-meta] warn: ${rel} unavailable — skipped`);
    continue;
  }
  write(rel, text);
}


// sitemap: @astrojs/sitemap 产 index+分片；复制分片为惯例单文件（robots.txt 引用的 /sitemap.xml）
try {
  const { readFileSync, copyFileSync, existsSync } = await import('node:fs');
  const shard = new URL('../dist/sitemap-0.xml', import.meta.url);
  const out = new URL('../dist/sitemap.xml', import.meta.url);
  if (existsSync(shard)) {
    copyFileSync(shard, out);
    const xml = readFileSync(out, 'utf8');
    if (!xml.includes('https://aibox.im/')) throw new Error('sitemap.xml missing production URLs');
    console.log('[gen-meta] sitemap.xml written (single-file)');
  } else {
    console.warn('[gen-meta] warn: sitemap-0.xml not found — skipped sitemap.xml');
  }
} catch (e) {
  console.warn('[gen-meta] warn: sitemap finalize failed —', e.message);
}

console.log(`[gen-meta] done — index + ${ids.length} app(s) + locales under ${DIST_META}`);

// Full llms context: expand the compact llms.txt with every catalog entry and guide link.
try {
  const parsed = JSON.parse(index);
  const lines = [
    '# AiBOX.im — full app catalog',
    '',
    `> Full build-time catalog snapshot: ${ids.length} applications. Source: GitHub registry.`,
    '',
    // 与 llms.txt 保持同一措辞（check-routes 断言两处数字一致，防漂移）
    `- ${ids.length} apps in total — full list with difficulty, platforms and status: [GET /meta/index.json](https://aibox.im/meta/index.json).`,
    '',
    '## Apps',
    '',
  ];
  for (const id of ids) {
    const text = await fetchText(`apps/${id}/app.json`);
    if (!text) continue;
    let app;
    try { app = JSON.parse(text); } catch { continue; }
    const name = typeof app.name === 'string' ? app.name : id;
    const tagline = app.tagline?.en || app.description?.en || '';
    const category = app.category || 'other';
    const platforms = Array.isArray(app.platforms) ? app.platforms.join(', ') : '';
    lines.push(`### ${name} (${id})`, '');
    if (tagline) lines.push(tagline, '');
    lines.push(`- Category: ${category}`, `- Platforms: ${platforms || 'see app profile'}`,
      `- Install guide: https://aibox.im/en/apps/${id}/`,
      `- Chinese guide: https://aibox.im/zh/apps/${id}/`,
      `- Machine profile: https://aibox.im/meta/apps/${id}/app.json`, '');
  }
  // Topic pages (collections): curated "which one should I pick" guides.
  // Kept in sync with src/components/pages/CollectionsPage.astro (COLLECTIONS map).
  lines.push('## Topics', '',
    'Curated comparison guides — pick by what you actually want to do:',
    '- AI coding tools: https://aibox.im/en/collections/coding/ (Cline, Continue, Aider, Zed, Codex, OpenCode, Pi)',
    '- Run models locally: https://aibox.im/en/collections/local-models/ (Ollama, GPT4All, Llamafile + Chatbox, Cherry Studio, LobeHub)',
    '- Chat clients: https://aibox.im/en/collections/chat-clients/ (Chatbox, Cherry Studio, LobeHub, Jan, AnythingLLM, SillyTavern)',
    '- Chinese versions: replace /en/ with /zh/ in the paths above', '');
  lines.push('## Agent endpoints', '',
    '- Registry index: https://aibox.im/meta/index.json',
    '- Agent policy: https://aibox.im/agents.md',
    '- MCP: https://aibox.im/.well-known/mcp',
    '- OpenAPI: https://aibox.im/openapi.json', '');
  writeFileSync(join('dist', 'llms-full.txt'), lines.join('\n'));
  console.log(`[gen-meta] llms-full.txt (${ids.length} apps)`);
} catch (e) {
  console.warn('[gen-meta] warn: full llms generation failed —', e.message);
}
