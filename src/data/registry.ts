// 构建时拉取 aibox-registry（I1 不变式：官网内容源 = GitHub 唯一 SSOT）
// 容错红线：registry 仓刚建/内容由并行任务填充，任何失败（404/超时/格式不符）
// 必须降级为内置占位数据，**构建绝不允许炸**。
import { contentLang } from '../lib/content-lang.ts';
import { normalizeRecommend } from './home-sections.ts';

export type RegistryApp = {
  id: string;
  name: string;
  summary?: string;
  difficulty?: number; // 1..5
  /** registry 的热门度 1..5（首页推荐排序用；缺失时按中性 3 处理） */
  popularity?: number;
  platforms?: string[];
  status?: string;
  category?: string;
  /** index.json 的本地化 tagline：{ 'zh-CN': ..., en: ... } */
  tagline?: Record<string, string>;
  /** 该应用支持的模型服务商 id（registry index 提供） */
  providers?: string[];
  /** 该应用支持且**需要 API key** 的服务商 id → 「一个 key 通吃」 */
  keyProviders?: string[];
};

/** 应用落地页链接：所有 index 内应用都有模板化落地页（openclaw 为手写页，同路由） */
export function landingHref(lang: string, id: string): string {
  return `/${lang}/apps/${id}/`;
}

// 内置占位（仅在 registry 完全不可达时使用）。
// ⚠️ 内容必须与事实一致：旧版写的是 hermes-agent「仅 Windows + planned」，
// 与真实情况（双平台 + stable）矛盾，registry 故障时反而给用户假信息。
// 这里只保留真实、稳定的条目，且平台与状态都按实际写。
// keyProviders 与 registry index.json 对齐（TokensHubs 头部，产品拍板 2026-11-30）：
// 降级模式下落地页的「一个 key 通吃」交叉计数与 TokensHubs 插卡条件依赖它。
const FALLBACK_APPS: RegistryApp[] = [
  { id: 'openclaw', name: 'OpenClaw', difficulty: 3, platforms: ['win', 'mac'], status: 'stable',
    keyProviders: ['TokensHubs', 'openrouter', 'anthropic', 'openai', 'google'] },
  { id: 'hermes-agent', name: 'Hermes Agent', difficulty: 3, platforms: ['win', 'mac'], status: 'stable',
    keyProviders: ['TokensHubs', 'openrouter', 'openai', 'anthropic'] },
  { id: 'cherry-studio', name: 'Cherry Studio', difficulty: 1, platforms: ['win', 'mac'], status: 'stable',
    keyProviders: ['TokensHubs', 'openrouter', 'anthropic', 'openai', 'google'] },
];

/**
 * 构建期缓存破除（2026-12-08）：
 * 事件：registry 已把 pi 归到 coding，但站点重建后线上仍显示 agent —— 因为构建时
 * jsdelivr/raw 返回了 CDN 缓存里的旧 index.json，**产物本身是旧的，用户硬刷新也救不了**。
 * 所以每次构建给上游 URL 加唯一 token（GitHub raw/jsdelivr 都忽略未知查询参数）。
 */
const BUILD_TOKEN = `cb=${Date.now().toString(36)}`;

function withBust(url: string): string {
  if (url.startsWith('/')) return url;
  return url.includes('?') ? `${url}&${BUILD_TOKEN}` : `${url}?${BUILD_TOKEN}`;
}

const SOURCES = [
  'https://raw.githubusercontent.com/imAiBOX/aibox-registry/main/index.json',
  'https://cdn.jsdelivr.net/gh/imAiBOX/aibox-registry@main/index.json',
  // 线上镜像（本站上次部署产物）—— raw/jsdelivr 同时不可达时的兜底
  'https://aibox.im/meta/index.json',
];

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

/**
 * 分类顺序（index.json.categoriesOrder）：只做最基本清洗（字符串/去空白/去重），
 * 未知分类的丢弃与补全交给 home-sections.normalizeCategoryOrder（单一实现）。
 * 不是数组或没有有效项 → undefined（调用方回落 CATEGORY_ORDER）。
 */
export function parseCategoriesOrder(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: string[] = [];
  for (const v of raw) {
    const k = str(v);
    if (k && !out.includes(k)) out.push(k);
  }
  return out.length ? out : undefined;
}

function normalizeApp(raw: unknown, fallbackId?: string): RegistryApp | null {
  if (typeof raw === 'string') {
    const id = raw.trim();
    if (!id) return null;
    return { id, name: id };
  }
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const meta = (o.meta && typeof o.meta === 'object' ? o.meta : {}) as Record<string, unknown>;
  const id = str(o.id) ?? str(o.slug) ?? fallbackId;
  const name = str(o.name) ?? str(o.title) ?? (id ? id.replace(/(^|[-_])\w/g, (m) => m.replace(/[-_]/, '').toUpperCase()) : undefined);
  if (!name) return null;

  let difficulty: number | undefined;
  const d = o.difficulty ?? o.level ?? meta.difficulty;
  if (typeof d === 'number' && d >= 1 && d <= 5) difficulty = d;
  else if (typeof d === 'string' && /^\d$/.test(d)) difficulty = Number(d);

  let platforms: string[] | undefined;
  const p = o.platforms ?? o.platform ?? o.targets ?? o.os;
  if (Array.isArray(p)) platforms = p.filter((x): x is string => typeof x === 'string');
  else if (typeof p === 'string') platforms = [p];

  const status = str(o.status) ?? str(o.state) ?? str(meta.status);
  const category = str(o.category) ?? str(o.kind) ?? str(meta.category);

  let popularity: number | undefined;
  const pop = o.popularity ?? o.popular ?? meta.popularity;
  if (typeof pop === 'number' && Number.isFinite(pop) && pop >= 1 && pop <= 5) popularity = pop;
  else if (typeof pop === 'string' && /^[1-5]$/.test(pop)) popularity = Number(pop);

  let tagline: Record<string, string> | undefined;
  if (o.tagline && typeof o.tagline === 'object' && !Array.isArray(o.tagline)) {
    tagline = {};
    for (const [k, v] of Object.entries(o.tagline as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) tagline[k] = v.trim();
    }
    if (!Object.keys(tagline).length) tagline = undefined;
  }

  return {
    id: id ?? name,
    name,
    summary: str(o.summary) ?? str(o.description) ?? (typeof o.tagline === 'string' ? o.tagline : undefined),
    difficulty,
    platforms,
    status,
    category,
    popularity,
    tagline,
    providers: strArr(o.providers),
    keyProviders: strArr(o.keyProviders),
  };
}

/** 卡片一句话：按语言取本地化 tagline，回落 summary / en（13 语种：未译语种取英文） */
export function taglineFor(app: RegistryApp, lang: string): string | undefined {
  if (app.summary) return app.summary;
  const t = app.tagline;
  if (!t) return undefined;
  if (contentLang(lang) === 'zh-CN') return t['zh-CN'] ?? t.zh ?? t.en;
  return t.en ?? t['zh-CN'] ?? t.zh;
}

function normalize(data: unknown): RegistryApp[] | null {
  // 支持形态：{ apps: [...] } | { apps: { id: {...} } } | [ ... ] | { index: [...] }
  let list: unknown;
  if (Array.isArray(data)) list = data;
  else if (data && typeof data === 'object') {
    const o = data as Record<string, unknown>;
    list = o.apps ?? o.index ?? o.entries;
  }
  if (Array.isArray(list)) {
    const apps = list.map((x) => normalizeApp(x)).filter((x): x is RegistryApp => x !== null);
    return apps.length ? apps : null;
  }
  if (list && typeof list === 'object') {
    const apps = Object.entries(list as Record<string, unknown>)
      .map(([k, v]) => normalizeApp(v, k))
      .filter((x): x is RegistryApp => x !== null);
    return apps.length ? apps : null;
  }
  return null;
}

export type RegistryRecommend = { pin: string[]; hide: string[] };

export type RegistryResult = {
  apps: RegistryApp[];
  live: boolean;
  source?: string;
  /**
   * 分类显示顺序（registry index 顶层 `categoriesOrder`，后台可改）。
   * 缺失/脏值 → undefined，调用方回落 `CATEGORY_ORDER`（I1：构建永不因脏字段炸）。
   */
  categoriesOrder?: string[];
  /**
   * 运营推荐位（registry index 顶层 `recommend`）：官网「先装这几个」与 AiBOX「为你推荐」
   * 共用同一份 pin/hide 名单；缺失/脏值归一为空名单。
   */
  recommend: RegistryRecommend;
};

// —— 应用详情（apps/<id>/app.json：落地页用 runtime/version/upstream/modelProviders） ——
export type AppProvider = { id: string; authType?: string; getKeyUrl?: string; configTarget?: string };
export type AppDetail = {
  id: string;
  name: string;
  version?: string;
  updatedAt?: string;
  /** 本地化描述：{ 'zh-CN': ..., en: ... } */
  description?: Record<string, string>;
  runtime?: { bundled?: boolean; node?: { recommended?: string; supported?: string; disallowed?: string[]; note?: string } };
  configTarget?: string;
  /** 数据/配置留存路径（maintenance.dataPaths），FAQ「数据在哪」用 */
  dataPaths?: string[];
  providers?: AppProvider[];
  upstreamGithub?: { repo: string; tag: string }[];
  upstreamNpm?: { name: string; version: string };
  live: boolean;
};

// 详情降级占位（registry 不可达时用；仅展示层兜底，构建绝不允许炸）
const FALLBACK_DETAILS: Record<string, AppDetail> = {
  openclaw: {
    id: 'openclaw',
    name: 'OpenClaw',
    runtime: {
      node: {
        recommended: '>=26.12.1',
        supported: '>=24.22.1 <25',
        disallowed: ['22.x', '23.x', '25.x'],
      },
    },
    configTarget: '~/.config/openclaw/openclaw.json5',
    providers: [
      { id: 'openrouter', authType: 'api-key', getKeyUrl: 'https://openrouter.ai/keys' },
      { id: 'anthropic', authType: 'api-key', getKeyUrl: 'https://console.anthropic.com/settings/keys' },
      { id: 'openai', authType: 'api-key', getKeyUrl: 'https://platform.openai.com/api-keys' },
      { id: 'google', authType: 'api-key', getKeyUrl: 'https://aistudio.google.com/apikey' },
      { id: 'claude-oauth', authType: 'oauth', getKeyUrl: 'https://claude.ai/' },
      { id: 'ollama', authType: 'local', getKeyUrl: 'https://ollama.com/download' },
    ],
    live: false,
  },
};

function detailSources(id: string): string[] {
  const enc = encodeURIComponent(id);
  return [
    `https://raw.githubusercontent.com/imAiBOX/aibox-registry/main/apps/${enc}/app.json`,
    `https://cdn.jsdelivr.net/gh/imAiBOX/aibox-registry@main/apps/${enc}/app.json`,
  ];
}

function strArr(v: unknown): string[] | undefined {
  if (Array.isArray(v)) {
    const a = v.filter((x): x is string => typeof x === 'string' && !!x.trim());
    return a.length ? a : undefined;
  }
  return undefined;
}

function parseDetail(id: string, raw: unknown): AppDetail | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const name = str(o.name) ?? id;

  const description =
    o.description && typeof o.description === 'object' && !Array.isArray(o.description)
      ? (Object.fromEntries(
          Object.entries(o.description as Record<string, unknown>).filter(([, v]) => typeof v === 'string' && !!v.trim()),
        ) as Record<string, string>)
      : undefined;

  const rt = o.runtime && typeof o.runtime === 'object' ? (o.runtime as Record<string, unknown>) : {};
  const nodeRaw = rt.node && typeof rt.node === 'object' ? (rt.node as Record<string, unknown>) : {};
  // disallowed/note 在 runtime 层级（非 runtime.node 下），两层都查
  const disallowed = strArr(nodeRaw.disallowed) ?? strArr(rt.disallowed);
  const node = {
    recommended: typeof nodeRaw.recommended === 'string' ? nodeRaw.recommended : undefined,
    supported: typeof nodeRaw.supported === 'string' ? nodeRaw.supported : undefined,
    disallowed,
    note: typeof nodeRaw.note === 'string' ? nodeRaw.note : typeof rt.note === 'string' ? rt.note : undefined,
  };
  const bundled = rt.bundled === true || /not required/i.test(node.recommended ?? '');
  const runtime = node.recommended || node.supported || node.disallowed || bundled ? { bundled, node } : undefined;

  let providers: AppProvider[] | undefined;
  if (o.modelProviders && typeof o.modelProviders === 'object' && !Array.isArray(o.modelProviders)) {
    providers = Object.entries(o.modelProviders as Record<string, unknown>).map(([pid, v]) => {
      const p = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
      return {
        id: pid,
        authType: typeof p.authType === 'string' ? p.authType : undefined,
        getKeyUrl: typeof p.getKeyUrl === 'string' ? p.getKeyUrl : undefined,
        configTarget: typeof p.configTarget === 'string' ? p.configTarget : undefined,
      };
    });
  }

  const dataPaths =
    o.maintenance && typeof o.maintenance === 'object'
      ? strArr((o.maintenance as Record<string, unknown>).dataPaths)
      : undefined;
  const configTarget = providers?.find((p) => p.configTarget)?.configTarget ?? dataPaths?.[0];

  const up = o.upstream && typeof o.upstream === 'object' ? (o.upstream as Record<string, unknown>) : {};
  let upstreamGithub: { repo: string; tag: string }[] | undefined;
  if (Array.isArray(up.github)) {
    upstreamGithub = up.github
      .map((x) => {
        const g = x && typeof x === 'object' ? (x as Record<string, unknown>) : {};
        return { repo: typeof g.repo === 'string' ? g.repo : '', tag: typeof g.tag === 'string' ? g.tag : '' };
      })
      .filter((x) => x.repo);
    if (!upstreamGithub.length) upstreamGithub = undefined;
  }
  let upstreamNpm: { name: string; version: string } | undefined;
  if (up.npm && typeof up.npm === 'object') {
    const n = up.npm as Record<string, unknown>;
    if (typeof n.name === 'string') upstreamNpm = { name: n.name, version: typeof n.version === 'string' ? n.version : '' };
  }

  return {
    id,
    name,
    version: str(o.version),
    updatedAt: str(o.updatedAt),
    description,
    runtime,
    configTarget,
    dataPaths,
    providers,
    upstreamGithub,
    upstreamNpm,
    live: true,
  };
}

const detailPending = new Map<string, Promise<AppDetail>>();

export function fetchAppDetail(id: string): Promise<AppDetail> {
  const memo = detailPending.get(id);
  if (memo) return memo;
  const p = (async (): Promise<AppDetail> => {
    for (const url of detailSources(id)) {
      try {
        const res = await fetch(withBust(url), { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
        if (!res.ok) continue;
        const detail = parseDetail(id, await res.json());
        if (detail) return detail;
      } catch {
        // 换下一个源；全挂则用占位
      }
    }
    const fb = FALLBACK_DETAILS[id];
    return fb ?? { id, name: id, live: false };
  })();
  detailPending.set(id, p);
  return p;
}

// 模块级 memo：多个页面共用一次拉取（构建时执行一次）
let pending: Promise<RegistryResult> | null = null;

/**
 * 本次构建实际使用的 registry 信息（构建日志 + 页脚可见）。
 * 作用：让「构建用了旧数据」立刻可诊断，而不是等用户发现分类/版本不对。
 */
export interface RegistryBuildInfo {
  live: boolean;
  source?: string;
  version?: string;
  apps: number;
}
let buildInfo: RegistryBuildInfo = { live: false, apps: 0 };

export function registryBuildInfo(): RegistryBuildInfo {
  return buildInfo;
}

export function fetchRegistry(): Promise<RegistryResult> {
  pending ??= (async () => {
    for (const url of SOURCES) {
      try {
        const res = await fetch(withBust(url), {
          headers: { accept: 'application/json' },
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) continue;
        const data = await res.json();
        const apps = normalize(data);
        if (apps) {
          const version = typeof (data as { registryVersion?: unknown }).registryVersion === 'string'
            ? (data as { registryVersion: string }).registryVersion
            : undefined;
          const categoriesOrder = parseCategoriesOrder((data as { categoriesOrder?: unknown }).categoriesOrder);
          const recommend = normalizeRecommend((data as { recommend?: unknown }).recommend);
          buildInfo = { live: true, source: url, version, apps: apps.length };
          console.log(`[registry] live source=${url} version=${version ?? 'unknown'} apps=${apps.length}` +
            (categoriesOrder ? ` categoriesOrder=${categoriesOrder.length}` : '') +
            ` recommend=${recommend.pin.length}/${recommend.hide.length}`);
          return { apps, live: true, source: url, categoriesOrder, recommend };
        }
      } catch {
        // 降级：换下一个源，全挂则用占位数据
      }
    }
    buildInfo = { live: false, apps: FALLBACK_APPS.length };
    console.warn('[registry] WARNING: all sources unreachable — using fallback apps (stale content!)');
    return { apps: FALLBACK_APPS, live: false, recommend: { pin: [], hide: [] } };
  })();
  return pending;
}
