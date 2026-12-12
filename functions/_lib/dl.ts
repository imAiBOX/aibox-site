// /dl/<name> 的纯逻辑（白名单 / 类型 / Range 解析）。**不碰 IO**，可离线单测。
//
// 为什么下载通道要经过 Function 而不是纯静态目录（2026-12-12 实测）：
//   CF Pages 的静态资产**只对小文件支持 Range**。同一站点上
//     · /favicon.ico（7.4KB）        → 206 + content-range ✅
//     · /images/logo-lockup.png(80KB) → 206 ✅
//     · /sitemap.xml（888KB）         → 200 + 全量 ❌
//     · /dl/AiBOX-v0.1.62-*.dmg（16.8MB）→ 200 + 全量 ❌（还会把整包吐完才断）
//   安装包恰恰是大文件，而断点续传 / 下载器探测 / 多线程下载都先发 Range。
//   所以由本函数自己切片：R2 绑定存在时读 R2（原生 Range），否则 `context.next()`
//   取静态资产再切。文件大小上限仍受 Pages 直传 25 MiB 约束（见 runbook「已知上限」）。
//
// 安全红线：
// - **白名单文件名**（`AiBOX-v<ver>-…-(dmg|exe)` 与 `release-manifest.json`），
//   单段、无 `/`、无 `..`、长度受限 → 不能拿站点当通用文件宿主，也不能路径穿越；
// - 只允许 GET / HEAD；未知名字回**纯文本** 404（不反射请求内容、不内联执行）。

/** 安装包名（版本号里允许 `-rc1` / `+build` 之类后缀，但只能是安全字符）。 */
const PACKAGE_RE = /^AiBOX-v\d+\.\d+\.\d+[0-9A-Za-z.+-]*\.(?:dmg|exe)$/;
/** 更新清单（`/api/release` 的数据源；同一个对象名，将来 R2 化时不用改客户端）。 */
export const MANIFEST_NAME = 'release-manifest.json';
const MAX_NAME_LENGTH = 128;

/** 扩展名 → Content-Type。未知扩展名一律 `application/octet-stream`（不内联执行）。 */
const CONTENT_TYPES: Record<string, string> = {
  dmg: 'application/x-apple-diskimage',
  exe: 'application/vnd.microsoft.portable-executable',
  json: 'application/json; charset=utf-8',
};

/** 单段合法文件名（白名单）。空 / 多段 / 超长 / 未知前缀 → false。 */
export function isAllowedName(name: unknown): name is string {
  if (typeof name !== 'string' || name.length === 0 || name.length > MAX_NAME_LENGTH) return false;
  if (name.includes('/') || name.includes('\\') || name.includes('..')) return false;
  if (name.startsWith('.')) return false;
  return name === MANIFEST_NAME || PACKAGE_RE.test(name);
}

/** 文件名 → Content-Type（只按扩展名，不信任请求头）。 */
export function contentTypeFor(name: string): string {
  const ext = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
  return CONTENT_TYPES[ext] ?? 'application/octet-stream';
}

/** 下载语义的响应头（dmg/exe 直接落盘，不在浏览器里预览）。 */
export function downloadHeaders(name: string): Record<string, string> {
  return {
    'Content-Type': contentTypeFor(name),
    // 对象名里带版本号 → 内容永不改变，可以长缓存（中间层/浏览器都能存）
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Content-Disposition': `attachment; filename="${name}"`,
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
  };
}

export type RangeSpec = { start: number; end: number };

/**
 * 解析 `Range: bytes=…`（只认单段；多段 / 语法不合法 → `null` = 按整包 200 处理）。
 *
 * 返回 `"unsatisfiable"` 表示范围落在对象之外（RFC 9110 要回 416 + `Content-Range: bytes *​/total`）。
 * `total` 未知（拿不到 content-length）时一律 `null`（没法切，也不敢瞎切）。
 */
export function parseRange(header: string | null | undefined, total: number | null): RangeSpec | 'unsatisfiable' | null {
  if (!header || !Number.isFinite(total) || (total as number) <= 0) return null;
  const size = total as number;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim().toLowerCase());
  if (!m) return null; // 多段（`bytes=0-1,5-6`）或非 bytes 单位：忽略 Range，回整包
  const [, rawStart, rawEnd] = m;
  if (rawStart === '' && rawEnd === '') return null;

  if (rawStart === '') {
    // `bytes=-N`：最后 N 个字节
    const suffix = Number(rawEnd);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    return { start: Math.max(0, size - suffix), end: size - 1 };
  }

  const start = Number(rawStart);
  if (!Number.isSafeInteger(start) || start < 0) return null;
  if (start >= size) return 'unsatisfiable';
  const end = rawEnd === '' ? size - 1 : Number(rawEnd);
  if (!Number.isSafeInteger(end) || end < start) return null;
  return { start, end: Math.min(end, size - 1) };
}

/** 206 的响应头（在 downloadHeaders 之上补 content-range / content-length）。 */
export function partialHeaders(name: string, spec: RangeSpec, total: number): Record<string, string> {
  return {
    ...downloadHeaders(name),
    'Content-Range': `bytes ${spec.start}-${spec.end}/${total}`,
    'Content-Length': String(spec.end - spec.start + 1),
  };
}

/** 416 的响应头（范围落在对象之外）。 */
export function unsatisfiableHeaders(total: number): Record<string, string> {
  return {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Range': `bytes */${total}`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
}

/** 404 / 405 一律纯文本 + `no-store`（不反射、不缓存）。 */
export function textResponse(message: string, status: number, extra: Record<string, string> = {}): Response {
  return new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
}
