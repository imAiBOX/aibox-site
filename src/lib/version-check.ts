// 应用页「实时版本」纯函数（无 DOM、无网络）——服务端渲染与客户端脚本共用，离线可测。
//
// 为什么需要：站点是纯静态站，应用页版本号来自**构建期**的 registry 数据，
// 部署后固化。探活每 6 小时跑一次 → auto-bump → 合并 → 站点重建，才轮到页面更新，
// 所以「上游刚发新版，页面还是旧的」最长可差几个小时。这里只做**渐进增强**：
// 页面加载后在浏览器里再问一次 registry，只有确实更新时才改文案。
//
// 红线：
//   1. 拿不准就不改（SEGMENT 非纯数字、缺字段、抓取失败 → 一律保持静态内容）。
//   2. 绝不「降级」显示更旧的版本（页面已构建的内容永远不倒退）。
//   3. SEO / 无 JS 用户看到的仍是服务端渲染的静态版本号。

/** `1.2.3` / `v1.2.3` / `2026.11.21.2` → 数字段数组；任何段不是纯整数 → null（不可判定）。 */
export function versionSegments(value: unknown): number[] | null {
  if (typeof value !== 'string') return null;
  const clean = value.trim().replace(/^v/i, '');
  if (!clean) return null;
  const out: number[] = [];
  for (const part of clean.split('.')) {
    if (!/^\d+$/.test(part)) return null; // 预发布/日期后缀等 → 不可判定
    const n = Number(part);
    if (!Number.isSafeInteger(n)) return null;
    out.push(n);
  }
  return out;
}

/** 数字段比较：a<b → -1，a===b → 0，a>b → 1；任一侧不可判定 → null。 */
export function compareVersions(a: unknown, b: unknown): number | null {
  const left = versionSegments(a);
  const right = versionSegments(b);
  if (!left || !right) return null;
  const len = Math.max(left.length, right.length);
  for (let i = 0; i < len; i += 1) {
    // 缺位按 0 补：1.2 === 1.2.0
    const x = left[i] ?? 0;
    const y = right[i] ?? 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** 实时版本是否**严格新于**构建期版本（相同/更旧/不可判定 → false，宁可不动）。 */
export function isNewerVersion(live: unknown, built: unknown): boolean {
  return compareVersions(live, built) === 1;
}

/** GitHub `/contents` 响应（`{content, encoding:'base64'}`）→ 原始文本；结构不符 → null。
 *  base64 里带换行（GitHub 每 60 字符断行），必须先去空白再解。 */
export function decodeContentsPayload(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const o = payload as Record<string, unknown>;
  if (o.encoding !== 'base64' || typeof o.content !== 'string' || !o.content) return null;
  try {
    const binary = atob(o.content.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    // registry 的 app.json 含中文 → 必须按 UTF-8 解，不能直接当 latin1 用
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return null; // atob 抛错（非法 base64）/ TextDecoder 不可用 → 静默
  }
}

/** 从 `/api/github` 的 contents 响应里取「比构建期更新」的版本号；否则 null。
 *  `payload` 也可以是已经解析好的 app.json 对象（解码失败时的兜底路径）。 */
export function pickLiveVersion(built: unknown, payload: unknown): string | null {
  let app: unknown = payload;
  if (app && typeof app === 'object' && !Array.isArray(app) && !('version' in (app as Record<string, unknown>))) {
    const text = decodeContentsPayload(app);
    if (text === null) return null;
    try {
      app = JSON.parse(text);
    } catch {
      return null;
    }
  }
  if (!app || typeof app !== 'object') return null;
  const live = (app as Record<string, unknown>).version;
  if (typeof live !== 'string' || !live.trim()) return null;
  return isNewerVersion(live, built) ? live.trim() : null;
}
