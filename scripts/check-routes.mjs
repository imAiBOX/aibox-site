// 多语种路由完整性扫描：13 个语种（src/lib/langs.ts 的 LANG_ROUTES）× 全部页面 tail。
//
// 规则（2026-12-08 多语言波 0）：
//   1. **已翻译语种**（translated=true：en / zh）的 tail 集合必须与 en **完全一致**
//      —— 缺页或多页都 error（多出来的 tail 说明有人只给某个语种加了页，en 漏了）；
//   2. **未翻译语种**（zh-tw / ja / …）只要求 `tail ⊆ en 的 tail`：页面是逐键回落英文，
//      多出来的 tail 同样是 error（说明有人漏配 en 页，英文用户反而看不到）；
//   3. 每个语种页数都打出来（新增语种时一眼看出构建规模）。
// 用法: node scripts/check-routes.mjs   （build 后运行）
import { readdirSync, existsSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_LANGS, LANG_ROUTES, DEFAULT_LANG } from '../src/lib/langs.ts';

const DIST = 'dist';
if (!existsSync(DIST)) {
  console.error('[check-routes] dist/ 不存在，请先 pnpm build');
  process.exit(1);
}

/** 收集某语言下所有页面 tail（相对语言根的路径） */
function collectTails(lang) {
  const root = join(DIST, lang);
  const tails = new Set();
  if (!existsSync(root)) return tails;
  const walk = (dir, rel) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const r = rel ? `${rel}/${name}` : name;
      if (statSync(p).isDirectory()) {
        if (existsSync(join(p, 'index.html'))) tails.add(r);
        walk(p, r);
      }
    }
  };
  walk(root, '');
  return tails;
}

const tails = new Map(LANG_ROUTES.map((lang) => [lang, collectTails(lang)]));
const base = tails.get(DEFAULT_LANG);
console.log(`[check-routes] ${LANG_ROUTES.map((lang) => `${lang}=${tails.get(lang).size}`).join(' ')}`);

let fail = false;
for (const { route: lang, translated } of SITE_LANGS) {
  if (lang === DEFAULT_LANG) continue;
  const mine = tails.get(lang);
  const missing = [...base].filter((t) => !mine.has(t));
  const extra = [...mine].filter((t) => !base.has(t));
  if (translated) {
    // 已翻译语种：必须与 en 完全一致
    if (missing.length) {
      console.error(`[check-routes] 缺 ${lang} 页:`, missing.join(', '));
      fail = true;
    }
    if (extra.length) {
      console.error(`[check-routes] ${lang} 多出（${DEFAULT_LANG} 缺页）:`, extra.join(', '));
      fail = true;
    }
  } else {
    // 未翻译语种：只允许子集（页面是英文回落，不要求成对，但也不允许凭空多页）
    if (extra.length) {
      console.error(`[check-routes] 未翻译语种 ${lang} 多出（${DEFAULT_LANG} 缺页）:`, extra.join(', '));
      fail = true;
    }
  }
}
if (fail) process.exit(1);
console.log('[check-routes] OK — 已翻译语种与 en 逐页对齐，未翻译语种是 en 的子集');

// —— AI 文档防过时断言：public/{llms.txt,agents.md,openapi.json} 提及的 app id 必须 ⊆ registry ids，
// 且三处声明的应用总数必须与 registry 一致（registry 新增应用未同步文档时在此拦截）。
// 前提：dist/meta/index.json 存在（构建时 registry 可达）；不可达 → 降级跳过（与 I1 容错一致）。 ——
const metaIndex = join(DIST, 'meta', 'index.json');
if (!existsSync(metaIndex)) {
  console.warn('[check-routes] meta/index.json 缺失（registry 构建时不可达）— 跳过 AI 文档断言');
  process.exit(0);
}
const regIds = new Set(
  (JSON.parse(readFileSync(metaIndex, 'utf8')).apps ?? [])
    .map((a) => (typeof a === 'string' ? a : a?.id))
    .filter((x) => typeof x === 'string' && x),
);
if (regIds.size === 0) {
  console.error('[check-routes] registry ids 为空 — 无法断言 AI 文档');
  process.exit(1);
}

const docErrors = [];
const llms = readFileSync('public/llms.txt', 'utf8');
const agents = readFileSync('public/agents.md', 'utf8');
const openapi = JSON.parse(readFileSync('public/openapi.json', 'utf8')); // 解析失败即抛 → exit 1

// 1) llms.txt 里的落地页链接 id（/apps/<id>/）必须真实存在
const llmsIds = [...llms.matchAll(/\/apps\/([A-Za-z0-9_-]+)\//g)].map((m) => m[1]);
for (const id of new Set(llmsIds)) if (!regIds.has(id)) docErrors.push(`llms.txt 提及不存在的 id: ${id}`);

// 2) agents.md example ids 必须真实存在
const exLine = agents.match(/example ids:\s*([a-z0-9][a-z0-9_-]*(?:\s*,\s*[a-z0-9][a-z0-9_-]*)*)/i);
if (exLine) {
  for (const id of new Set(exLine[1].split(/[,;\s]+/).map((s) => s.replace(/[^A-Za-z0-9_-]/g, '')).filter(Boolean))) {
    if (!regIds.has(id)) docErrors.push(`agents.md example id 不存在: ${id}`);
  }
} else docErrors.push('agents.md 缺 example ids 行');

// 3) openapi.json /meta/apps/{id}/app.json 的 example(s) 必须真实存在
const param = openapi.paths?.['/meta/apps/{id}/app.json']?.get?.parameters?.[0];
const oaIds = [param?.example, ...(param?.schema?.examples ?? [])].filter((x) => typeof x === 'string' && x);
if (!oaIds.length) docErrors.push('openapi.json 缺 id example');
for (const id of new Set(oaIds)) if (!regIds.has(id)) docErrors.push(`openapi.json example id 不存在: ${id}`);

// 4) 三处声明的应用总数必须与 registry 实际数量一致
const declared = [
  ['llms.txt', llms.match(/(\d+) apps in total/i)?.[1]],
  ['agents.md', agents.match(/Catalog size:\s*(\d+) apps/i)?.[1]],
  ['openapi.json', openapi.paths?.['/meta/apps/{id}/app.json']?.get?.description?.match(/lists (\d+) apps/i)?.[1]],
];
for (const [name, n] of declared) {
  if (!n) docErrors.push(`${name} 缺应用总数声明`);
  else if (Number(n) !== regIds.size) docErrors.push(`${name} 声明 ${n} 个应用，registry 实际 ${regIds.size} 个`);
}

// 4b) llms.txt 标题里的目录数字（`## App catalog (N apps)`）也要一致 ——
// 2026-11-20 实测踩坑：只改了 "N apps in total"，标题仍写着 21 → 同一文件自相矛盾。
const llmsHeading = llms.match(/^##\s*App catalog \((\d+) apps\)/im)?.[1];
if (!llmsHeading) docErrors.push('llms.txt 缺 "## App catalog (N apps)" 标题声明');
else if (Number(llmsHeading) !== regIds.size)
  docErrors.push(`llms.txt 标题声明 ${llmsHeading} 个应用，registry 实际 ${regIds.size} 个`);

// 4c) llms-full.txt（构建产物）也必须声明同一个数字 —— 此前完全不被校验。
// 读取 dist/llms-full.txt（gen-meta 生成）；不存在则跳过（构建顺序问题不误报）。
try {
  const full = readFileSync(join(DIST, 'llms-full.txt'), 'utf8');
  const fullN = full.match(/(\d+) apps in total/i)?.[1];
  if (!fullN) docErrors.push('llms-full.txt 缺应用总数声明');
  else if (Number(fullN) !== regIds.size)
    docErrors.push(`llms-full.txt 声明 ${fullN} 个应用，registry 实际 ${regIds.size} 个`);
} catch {
  // 未生成（本地未跑 gen-meta）→ 跳过
}

// 4d) AI 文档不得把 macOS 描述成「未发布 / planned / coming」——
// 2026-11-20 实测踩坑：macOS 版早已发布，FAQ 仍写 "macOS build is next"。
const staleMac = [
  ['llms.txt', llms],
  ['agents.md', agents],
].filter(([, t]) => /macos[^.\n]{0,40}(planned|coming|not yet|is next)|\bplanned\b[^.\n]{0,20}macos/i.test(t));
if (staleMac.length) {
  for (const [name] of staleMac) docErrors.push(`${name} 把 macOS 描述成尚未发布（与实际已发布双平台矛盾）`);
}

// 4e) AI 文档提及的 release 资产必须含 macOS dmg（避免只提 exe 让 agent 以为没有 Mac 版）
for (const [name, t] of [['llms.txt', llms], ['agents.md', agents]]) {
  if (/AiBOX-vX\.Y\.Z-windows-x64\.exe/.test(t) && !/macos-universal\.dmg/.test(t)) {
    docErrors.push(`${name} 只列了 Windows 资产，漏了 macOS dmg`);
  }
}

// —— zh 页不得直出英文状态徽章（2026-11-20 实测踩坑：通用落地页已本地化，
// 但 openclaw 专属页仍直出 "stable"，中文页小白看不懂）——
// 英文页的徽章本来就是这些词，所以只扫 dist/zh。
const STATUS_TOKENS = ['stable', 'preview', 'building', 'planned', 'available', 'ready', 'installable', 'experimental'];
function collectHtml(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.html')) out.push(p);
    }
  };
  walk(dir);
  return out;
}
const zhHtml = collectHtml(join(DIST, 'zh'));
const zhRawStatus = [];
for (const file of zhHtml) {
  const html = readFileSync(file, 'utf8');
  const re = new RegExp(`class="badge[^"]*">\\s*(${STATUS_TOKENS.join('|')})\\s*<`, 'g');
  for (const m of html.matchAll(re)) {
    zhRawStatus.push(`${file.replace(/^dist\//, '')}: ${m[1]}`);
  }
}
if (zhRawStatus.length) {
  const uniq = [...new Set(zhRawStatus)];
  console.error(`[check-routes] zh 页直出英文状态徽章 — ${uniq.length} 处:`);
  for (const e of uniq.slice(0, 20)) console.error('  - ' + e);
  process.exit(1);
}

if (docErrors.length) {
  console.error(`[check-routes] AI 文档断言 FAIL — ${docErrors.length} 项:`);
  for (const e of docErrors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`[check-routes] OK — AI 文档 id ⊆ registry（${regIds.size} 个应用）且总数一致`);
