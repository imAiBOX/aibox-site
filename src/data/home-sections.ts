// 首页分组 / 推荐选择的纯函数（无 IO、无 Astro 依赖 —— 可直接 node --test）
// 设计原则：
//   - 容错优先：registry 字段可能缺失（另一任务正在补 category），缺字段绝不抛错，
//     无 category → 'other'；未知 category → 保留原值分组、标签回落到原值。
//   - 确定性：同样的输入永远同样的输出（推荐排序只用显式字段 + 原始顺序，不用随机/时间）。

/**
 * 分类的**后备**显示顺序 = registry enum 全集（17 个，含 other 收口）。
 * 排序原则：「这是 AI 入口」——用户第一眼要找的是**智能体/AI 工具**（agent 最前），
 * 其次是编程/聊天/本地模型等日常工具，偏专业或垂直的排后，other 永远最后。
 * 与 aibox-registry/schemas/app.schema.json 的 enum 保持同一集合。
 *
 * 2026-12-08（第二波）：真源已上移到 registry `index.json` 的 `categoriesOrder`（后台可改），
 * 本常量只作为「registry 没给 / 给了脏值」时的后备，保证构建永远有确定顺序。
 */
export const CATEGORY_ORDER = [
  'agent',
  'coding',
  'chat',
  'local-llm',
  'local-server',
  'audio',
  'video',
  'image-tool',
  'notes',
  'translate',
  'knowledge',
  'media',
  'devtool',
  'automation',
  'productivity',
  'utility',
  'other',
] as const;

export type GroupableApp = { category?: string };

export type AppGroup<T> = { key: string; label: string; apps: T[] };

/** 分类归一：空/非字符串/空白 → 'other'；其余小写去空白（未知值原样保留） */
export function categoryKey(category?: unknown): string {
  if (typeof category !== 'string') return 'other';
  const c = category.trim().toLowerCase();
  return c || 'other';
}

/**
 * 归一后台/registry 传来的分类顺序：只留非空字符串、去重、丢未知值（用后备顺序判定）。
 * 脏值绝不抛错（I1：registry 抖动不能炸构建）。
 */
export function normalizeCategoryOrder(raw: unknown, known: readonly string[] = CATEGORY_ORDER): string[] {
  if (!Array.isArray(raw)) return [...known];
  const out: string[] = [];
  for (const v of raw) {
    if (typeof v !== 'string') continue;
    const k = v.trim();
    if (!k || out.includes(k)) continue;
    if (!known.includes(k)) continue;
    out.push(k);
  }
  // 列表里缺的已知分类按后备顺序补在 other 之前（新增分类不能被后台顺序静默吞掉），other 永远收口
  const seen = new Set(out);
  const ordered = out.filter((k) => k !== 'other');
  const rest = known.filter((k) => k !== 'other' && !seen.has(k));
  const tail = known.includes('other') ? ['other'] : [];
  return [...ordered, ...rest, ...tail];
}

/**
 * 按分类分组：已知分类按 order（缺省 CATEGORY_ORDER）排序，未知分类按首次出现顺序排在 other 之前，
 * other 永远最后（"未分类"不该挡在前面）。组内保持传进来的原始顺序。
 */
export function groupByCategory<T extends GroupableApp>(
  apps: T[],
  labelFor: (key: string) => string = (key) => key,
  order: readonly string[] = CATEGORY_ORDER,
): AppGroup<T>[] {
  const map = new Map<string, T[]>();
  for (const app of apps) {
    const key = categoryKey(app?.category);
    const bucket = map.get(key);
    if (bucket) bucket.push(app);
    else map.set(key, [app]);
  }

  const known = (k: string) => {
    const i = order.indexOf(k);
    return i === -1 ? Number.POSITIVE_INFINITY : i;
  };
  const appearance = new Map([...map.keys()].map((k, i) => [k, i] as const));
  const keys = [...map.keys()].sort((a, b) => {
    const ka = a === 'other' ? 1 : 0;
    const kb = b === 'other' ? 1 : 0;
    if (ka !== kb) return ka - kb;
    const da = known(a);
    const db = known(b);
    if (da !== db) return da - db;
    return (appearance.get(a) ?? 0) - (appearance.get(b) ?? 0);
  });

  return keys.map((key) => ({ key, label: labelFor(key), apps: map.get(key) ?? [] }));
}

export type RecommendableApp = {
  id?: string;
  name?: string;
  difficulty?: number;
  popularity?: number;
  keyProviders?: string[];
  category?: string;
};

/** 「一个 key 通吃」的服务商标记（与 registry index 一致；大小写不敏感） */
const ONE_KEY_PROVIDER = 'tokenshubs';

/** 推荐理由的语义键；渲染层按语言翻译 */
export type ReasonKey = 'beginnerOneKey' | 'oneKey' | 'beginner' | 'popular' | 'general';

export type Recommendation<T> = { app: T; reason: ReasonKey };

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

/**
 * registry 是否给了真实 popularity（1..5）。缺字段 = 新上架、未经社区验证：
 * 首页推荐对这类应用降权，避免「默认中性值」把已验证的老应用挤出去。
 */
export function hasProvenPopularity(app: RecommendableApp): boolean {
  const p = app?.popularity;
  return typeof p === 'number' && Number.isFinite(p) && p >= 1;
}

/** 未验证应用在推荐评分里的降权幅度（≈ 低于默认中性值两档热门度） */
const UNPROVEN_PENALTY = 4;

/** 该应用是否支持「一个 key 通吃」 */
export function hasOneKey(app: RecommendableApp): boolean {
  return Array.isArray(app?.keyProviders) && app.keyProviders.some((p) => typeof p === 'string' && p.trim().toLowerCase() === ONE_KEY_PROVIDER);
}

/**
 * 推荐理由（优先级：新手+一个 key > 一个 key > 新手 > 社区热门 > 通用）。
 * 只依据 registry 真实字段，不编造卖点。
 */
export function recommendReason(app: RecommendableApp): ReasonKey {
  const difficulty = num(app?.difficulty, 3);
  const popularity = num(app?.popularity, 3);
  const oneKey = hasOneKey(app);
  if (oneKey && difficulty <= 2) return 'beginnerOneKey';
  if (oneKey) return 'oneKey';
  if (difficulty <= 2) return 'beginner';
  if (popularity >= 4) return 'popular';
  return 'general';
}

/**
 * 推荐评分：热门度为主、难度低者为辅、有「一个 key 通吃」加分。
 * 缺 popularity 的应用（新上架、未验证）额外扣 UNPROVEN_PENALTY。
 */
export function recommendScore(app: RecommendableApp): number {
  const popularity = num(app?.popularity, 3); // 1..5
  const difficulty = num(app?.difficulty, 3); // 1..5
  const base = popularity * 2 - difficulty + (hasOneKey(app) ? 2 : 0);
  return hasProvenPopularity(app) ? base : base - UNPROVEN_PENALTY;
}

/**
 * 首页推荐区：取前 max 个（默认 8），附带推荐理由。
 * 排序三层：① 已验证（有真实 popularity）整体优先 ② 评分高者先 ③ 同分保持 registry
 * 原始顺序（显式索引兜底），保证构建可复现。
 */
export function pickRecommended<T extends RecommendableApp>(apps: T[], max = 8): Recommendation<T>[] {
  if (!Array.isArray(apps) || apps.length === 0) return [];
  const limit = Math.max(0, Math.floor(max));
  return apps
    .map((app, index) => ({
      app,
      index,
      tier: hasProvenPopularity(app) ? 0 : 1,
      score: recommendScore(app),
    }))
    .sort((a, b) => a.tier - b.tier || b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ app }) => ({ app, reason: recommendReason(app) }));
}

/** 分类入口条：每组一个 chip（含数量），空组不出现；order 缺省 = CATEGORY_ORDER */
export function categoryEntries<T extends GroupableApp>(
  apps: T[],
  labelFor: (key: string) => string = (key) => key,
  order: readonly string[] = CATEGORY_ORDER,
) {
  return groupByCategory(apps, labelFor, order).map((g) => ({ key: g.key, label: g.label, count: g.apps.length }));
}
