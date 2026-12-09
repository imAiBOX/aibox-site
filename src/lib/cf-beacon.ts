// Cloudflare Web Analytics（RUM）的打点配置。
//
// 背景与坑（2026-12-10 实测纠正）：
// 后台里 aibox.im 这个站点有**两个** 32 位十六进制串，长得一样但用途不同：
//   - `site_tag`   —— 后台 URL / 数据视图里的标识，**不是** beacon 要的 token；
//   - `site_token` —— 官方 snippet 里 `data-cf-beacon='{"token": …}'` 的那个值。
// 我们最初把 site_tag 填进了 beacon —— 页面照常加载、控制台毫无报错，
// 但数据**永远进不来**（beacon 只认 site_token）。这种「静默不上报」极难发现，
// 所以这里把两者写在同一个注释里，并留一条测试钉住格式。
//
// 该站点 `auto_install: false`（Pages 项目没开自动注入），所以必须自己挂 beacon。
export const CF_BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

/** aibox.im 的 RUM **site_token**（32 位十六进制）。改域名/项目时才需要换。 */
export const CF_BEACON_TOKEN = "3f5caa151f6149a9840752a408665242";

/** 后台数据视图里看到的 site_tag —— 仅供排障对照，**绝不能**填进 beacon。 */
export const CF_SITE_TAG = "eb291b03c36a44938ac34576da7bc618";

/** beacon 属性（一半是断言一半是配置：调用方不该自己拼 JSON 字符串）。 */
export function beaconAttr(token: string = CF_BEACON_TOKEN): string {
  return JSON.stringify({ token });
}
