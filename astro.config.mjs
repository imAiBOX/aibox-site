// aibox-site — Astro 5 静态站（默认零 JS，下载页一个 React 岛）
// VI palette: logo-derived green (authoritative tokens in src/styles/global.css)
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE_LANGS, LANG_ROUTES } from './src/lib/langs';

// 未翻译语种（translated=false）：页面照样生成（逐键回落英文 + noindex），但**不进 sitemap**
// —— sitemap 是「请收录这些本地化版本」的声明，把英文内容登记成日语版是错的。
const untranslated = SITE_LANGS.filter((l) => !l.translated);

export default defineConfig({
  // 静态输出：构建产物纯 HTML/CSS，直传 Cloudflare Pages（无 SSR 运行时）
  output: 'static',
  // 内联样式表：消掉 render-blocking CSS 请求（模拟节流下省一个 RTT），字体也随 HTML 提前发现
  build: { inlineStylesheets: 'always' },
  // 生产域做 canonical/hreflang/sitemap 规范（开发期在 pages.dev，域名后续接管）
  site: 'https://aibox.im',
  i18n: {
    defaultLocale: 'en',
    // 语种唯一真理来源 = src/lib/langs.ts（13 条）；这里不再写死 ['en','zh']
    locales: LANG_ROUTES,
    routing: {
      // 前缀式路由：/en/ /zh/ /ja/ …（默认 en 也在前缀后，根 / 由 CF Function 302 分流）
      prefixDefaultLocale: true,
      // 根路径交给 functions/index.ts（Accept-Language 302）；静态兜底页在 src/pages/index.astro
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    react(),
    sitemap({
      // hreflang 互指（sitemap 内 xhtml:link）。注意 sitemap 的 alternate 是**从实际收录的
      // URL 反推**的：被 filter 排除的语种不会出现在任何 alternate 里，所以 13 条全列在这里
      // 不会造成「声明了未翻译版本」。
      i18n: {
        defaultLocale: 'en',
        locales: Object.fromEntries(SITE_LANGS.map((l) => [l.route, l.bcp47])),
      },
      filter: (page) => {
        // 根分流页 noindex，不进 sitemap
        if (page === 'https://aibox.im/') return false;
        // 未翻译语种的整棵子树不进 sitemap（列表由 SITE_LANGS 派生，不手写）
        return !untranslated.some((l) => page.startsWith(`https://aibox.im/${l.route}/`));
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
