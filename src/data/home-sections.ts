// 首页分组 / 推荐选择的纯函数（无 IO、无 Astro 依赖 —— 可直接 node --test）
// 设计原则：
//   - 容错优先：registry 字段可能缺失（另一任务正在补 category），缺字段绝不抛错，
//     无 category → 'other'；未知 category → 保留原值分组、标签回落到原值。
//   - 确定性：同样的输入永远同样的输出（推荐排序只用显式字段 + 原始顺序，不用随机/时间）。

/** 分类显示顺序（registry 约定值；末尾 other 收口容错） */
export const CATEGORY_ORDER = [
  'agent',
  'chat',
  'local-llm',
  'coding',
  'devtool',
  'knowledge',
  'media',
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
 * 按分类分组：已知分类按 CATEGORY_ORDER 排序，未知分类按首次出现顺序排在 other 之前，
 * other 永远最后（"未分类"不该挡在前面）。组内保持传进来的原始顺序。
 */
export function groupByCategory<T extends GroupableApp>(
  apps: T[],
  labelFor: (key: string) => string = (key) => key,
): AppGroup<T>[] {
  const map = new Map<string, T[]>();
  for (const app of apps) {
    const key = categoryKey(app?.category);
    const bucket = map.get(key);
    if (bucket) bucket.push(app);
    else map.set(key, [app]);
  }

  const known = (k: string) => {
    const i = (CATEGORY_ORDER as readonly string[]).indexOf(k);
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
 * 分数相同保持 registry 原始顺序（显式索引兜底），保证构建可复现。
 */
export function recommendScore(app: RecommendableApp): number {
  const popularity = num(app?.popularity, 3); // 1..5
  const difficulty = num(app?.difficulty, 3); // 1..5
  return popularity * 2 - difficulty + (hasOneKey(app) ? 2 : 0);
}

/** 首页推荐区：取前 max 个（默认 8），附带推荐理由 */
export function pickRecommended<T extends RecommendableApp>(apps: T[], max = 8): Recommendation<T>[] {
  if (!Array.isArray(apps) || apps.length === 0) return [];
  const limit = Math.max(0, Math.floor(max));
  return apps
    .map((app, index) => ({ app, index, score: recommendScore(app) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ app }) => ({ app, reason: recommendReason(app) }));
}

/** 分类入口条：每组一个 chip（含数量），空组不出现 */
export function categoryEntries<T extends GroupableApp>(apps: T[], labelFor: (key: string) => string = (key) => key) {
  return groupByCategory(apps, labelFor).map((g) => ({ key: g.key, label: g.label, count: g.apps.length }));
}
