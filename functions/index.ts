// CF Pages Function —— 根路径 `/` 分流：
//   * Host=www.aibox.im → 301 到 https://aibox.im/（www→apex 规范跳转，SEO 防重复收录）
//   * 其余 Host → 读 Accept-Language 302 到最合适的语种前缀（`/zh/`、`/ja/` …；全不中 → `/en/`）
//   * 非根路径 → 原样交给静态资源（不重写）
// 静态兜底：src/pages/index.astro（meta refresh → /en/ + 13 个语种链接），Function 失效也不 404。
//
// **为什么靠 Accept-Language 而不是 Cookie**：本站是 `output: 'static'`（纯 HTML 直传，
// 没有 SSR 运行时），静态资源阶段读不到 cookie 里去选语言。所以：
//   - 分流只看首访请求头（浏览器/系统语言），可预测、可缓存跳过；
//   - 顺手写一个 `aibox.lang` cookie **只作记录**（「根分流当时选了哪个语种」），
//     当前没有任何代码读它 —— 将来如果接 SSR / Workers 统计，可以拿它做首访归因。
//     写 cookie 不影响响应正确性：本地 http preview 会丢掉 Secure cookie，但 302 依然正确。
import { negotiateLang } from '../src/lib/langs.ts';

export const onRequest: PagesFunction = async (context): Promise<Response> => {
  const { request } = context;
  const url = new URL(request.url);
  const host = (request.headers.get('host') ?? url.hostname).toLowerCase();
  if (host.startsWith('www.')) {
    return Response.redirect(`https://aibox.im${url.pathname === '/' ? '/' : url.pathname}`, 301);
  }
  // 只对根路径做语言分流；其它路径原样交给静态资源
  if (url.pathname !== '/') return context.next();

  const route = negotiateLang(request.headers.get('accept-language'));
  // 注意：**不能**用 `Response.redirect()` 再改 header —— 按 Fetch 规范，redirect 响应的
  // header guard 是 `immutable`，`headers.set/append` 会直接抛 TypeError（Node 与 Workers 一致）。
  // 所以直接构造一个 302，Location + Set-Cookie 一次写好。
  return new Response(null, {
    status: 302,
    headers: {
      location: `/${route}/`,
      // 不加 Domain（只对 aibox.im 生效）；生产是 https → Secure。一年有效期。
      'set-cookie': `aibox.lang=${route}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`,
      'cache-control': 'no-store',
    },
  });
};
