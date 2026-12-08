/**
 * 内容数据选择器：把 13 个站点语种收敛到**实际存在内容的两种语言**。
 *
 * **为什么需要**：站内译文只有 en / zh（`src/lib/langs.ts` 里 `translated`）。
 * 但 registry 的内容字段是多语 map（`description['zh-CN'] / description.en`、
 * guides/{en,zh-cn}.md）——为了 13 个语种去复制一份内容数据既不现实也不诚实
 * （假翻译比英文更糟）。所以规则只有一条：
 *
 *   - `zh` → 中文内容（`zh-CN`）；
 *   - 其它任何语种（含 zh-tw/ja/ko…）→ **英文内容**（未翻译页已整页回落英文，
 *     右上角有提示条 + noindex，不声称是本地化版本）。
 *
 * 新增语种时**不需要**改这个文件；只有当某个语种真的有了完整译文
 * （`translated: true` + registry 有对应 locale）才回来扩这里。
 */

/** 内容字段名（registry 里实际存在的两种）。 */
export type ContentLang = 'zh-CN' | 'en';

/** 路由段 → 内容语种。 */
export function contentLang(lang: string | null | undefined): ContentLang {
  return lang === 'zh' ? 'zh-CN' : 'en';
}

/** 是否是中文（简体）——只用于「有中文文案就显示中文」的判断。 */
export function isZh(lang: string | null | undefined): boolean {
  return lang === 'zh';
}
