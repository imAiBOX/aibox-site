/**
 * 站点语种清单（13 语种，对齐桌面端 `aibox-app/src/lib/langs.json` 与 cryptokey.im）。
 *
 * **唯一真理来源**：路由生成（`getStaticPaths`）、hreflang、og:locale、sitemap、
 * `Accept-Language` 302、SEO 审计脚本都从这里取；**不要再写死 `['en','zh']`**。
 *
 * 约定：
 * - `route` 是 URL 里的那段（`/en/`、`/zh-tw/`），保持历史 URL 不变（en/zh 已收录）；
 * - `bcp47` 写进 `<html lang>` 与 `hreflang`（必须合法，否则爬虫忽略）；
 * - `ogLocale` 用 OG 的 `language_TERRITORY` 形式（`zh_CN`，不是 `zh-CN`）；
 * - `translated=false` 表示**尚未翻译**：页面照样生成（逐键回落英文），但菜单里
 *   会标注「English」，并禁止在 sitemap 里声明它是完整本地化版本（诚实，不做假繁荣）。
 */

export interface SiteLang {
  /** 路由段（URL 里那一段；`en` → `/en/`） */
  route: string;
  /** BCP-47（`<html lang>` / `hreflang`） */
  bcp47: string;
  /** og:locale（`language_TERRITORY`） */
  ogLocale: string;
  /** 语言自称（菜单显示，永远用本语种写自己） */
  nativeName: string;
  /** 是否已有完整译文（false = 未译处回落英文） */
  translated: boolean;
}

/** 13 语种（顺序 = 菜单顺序；en 第一）。 */
export const SITE_LANGS: readonly SiteLang[] = [
  { route: 'en', bcp47: 'en', ogLocale: 'en_US', nativeName: 'English', translated: true },
  { route: 'zh', bcp47: 'zh-CN', ogLocale: 'zh_CN', nativeName: '简体中文', translated: true },
  { route: 'zh-tw', bcp47: 'zh-TW', ogLocale: 'zh_TW', nativeName: '繁體中文', translated: false },
  { route: 'ja', bcp47: 'ja', ogLocale: 'ja_JP', nativeName: '日本語', translated: false },
  { route: 'ko', bcp47: 'ko', ogLocale: 'ko_KR', nativeName: '한국어', translated: false },
  { route: 'hi', bcp47: 'hi', ogLocale: 'hi_IN', nativeName: 'हिन्दी', translated: false },
  { route: 'vi', bcp47: 'vi', ogLocale: 'vi_VN', nativeName: 'Tiếng Việt', translated: false },
  { route: 'tr', bcp47: 'tr', ogLocale: 'tr_TR', nativeName: 'Türkçe', translated: false },
  { route: 'pt', bcp47: 'pt', ogLocale: 'pt_BR', nativeName: 'Português', translated: false },
  { route: 'id', bcp47: 'id', ogLocale: 'id_ID', nativeName: 'Bahasa Indonesia', translated: false },
  { route: 'fr', bcp47: 'fr', ogLocale: 'fr_FR', nativeName: 'Français', translated: false },
  { route: 'de', bcp47: 'de', ogLocale: 'de_DE', nativeName: 'Deutsch', translated: false },
  { route: 'es', bcp47: 'es', ogLocale: 'es_ES', nativeName: 'Español', translated: false },
];

/** 默认语种（x-default / 回落基线）。 */
export const DEFAULT_LANG = 'en';

/** 全部路由段（`getStaticPaths` 用；`['en','zh',…]`）。 */
export const LANG_ROUTES: readonly string[] = SITE_LANGS.map((l) => l.route);

/** 路由段是否受支持（未知段 → 404 而不是渲染空页）。 */
export function isLang(route: string | undefined | null): boolean {
  return !!route && SITE_LANGS.some((l) => l.route === route);
}

/** 路由段 → 元数据（未知 → `undefined`；调用方决定兜底）。 */
export function langMeta(route: string | undefined | null): SiteLang | undefined {
  if (!route) return undefined;
  return SITE_LANGS.find((l) => l.route === route);
}

/** 路由段 → BCP-47（未知 → `en`）。 */
export function bcp47Of(route: string | undefined | null): string {
  return langMeta(route)?.bcp47 ?? 'en';
}

/** 路由段 → og:locale（未知 → `en_US`）。 */
export function ogLocaleOf(route: string | undefined | null): string {
  return langMeta(route)?.ogLocale ?? 'en_US';
}

/** 语言自称（未知 → `English`）。 */
export function nativeNameOf(route: string | undefined | null): string {
  return langMeta(route)?.nativeName ?? 'English';
}

/**
 * 路径里的语种段替换：`/zh/apps/zed/` + `ja` → `/ja/apps/zed/`。
 *
 * 只替换**第一段**（`/en/` 前缀）；路径里没有语种段时（如 `/openapi.json`）
 * 返回 `/<lang>/`，因为本站只有前缀式路由。
 */
export function switchLangPath(pathname: string, route: string): string {
  const m = /^\/([^/]+)(\/.*)?$/.exec(pathname);
  if (m && isLang(m[1])) return `/${route}${m[2] ?? '/'}`;
  return `/${route}/`;
}

/**
 * `Accept-Language` 协商：返回最合适的**已支持**路由段（默认 `en`）。
 *
 * 规则（够用且可预测）：
 * 1. 解析 `q=` 权重，按权重降序尝试；
 * 2. 精确命中路由（`zh-tw`）；`zh-CN`/`zh-Hans`/`zh-SG` → `zh`；`zh-TW`/`zh-HK`/`zh-Hant`/`zh-MO` → `zh-tw`；
 * 3. 主部命中（`en-GB` → `en`、`pt-PT` → `pt`）；
 * 4. 全不中 → `en`（`*` 也按 en）。
 */
export function negotiateLang(acceptLanguage: string | null | undefined): string {
  const header = (acceptLanguage ?? '').trim();
  if (!header) return DEFAULT_LANG;
  const parts = header
    .split(',')
    .map((chunk) => {
      const [tag, ...params] = chunk.trim().split(';');
      const q = params
        .map((p) => p.trim())
        .find((p) => p.startsWith('q='));
      const weight = q ? Number.parseFloat(q.slice(2)) : 1;
      return { tag: tag.trim().toLowerCase().replace(/_/g, '-'), weight: Number.isFinite(weight) ? weight : 0 };
    })
    .filter((p) => p.tag && p.tag !== '*' && p.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  for (const { tag } of parts) {
    const exact = SITE_LANGS.find((l) => l.bcp47.toLowerCase() === tag);
    if (exact) return exact.route;
    // 繁体圈：zh-TW / zh-HK / zh-Hant / zh-MO → zh-tw
    if (/^zh-(tw|hk|hant|mo)(-|$)/.test(tag)) return 'zh-tw';
    // 简体圈：zh-CN / zh-Hans / zh-SG / 裸 zh → zh
    if (tag === 'zh' || /^zh-(cn|hans|sg|my)(-|$)/.test(tag)) return 'zh';
    const base = tag.split('-')[0];
    const byBase = SITE_LANGS.find((l) => l.route === base);
    if (byBase) return byBase.route;
  }
  return DEFAULT_LANG;
}
