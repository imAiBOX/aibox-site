// GET|HEAD /dl/<name> —— 安装包与更新清单的**自有下载通道**（`https://aibox.im/dl/…`）。
//
// 存在意义：`aibox-app` 转私仓后，GitHub 的 release 资产对匿名用户 404，
// 下载必须由自己的域名承担。客户端（≥0.1.63）从 `/api/release` 拿清单、
// 从本路由拿字节；旧客户端继续走 GitHub（包暂时仍在 GitHub 上）。
//
// 两条来源（按优先级）：
//   1. R2 绑定 `DL`（账号开通 R2 后写进 wrangler.toml 的 `[[r2_buckets]]`）→ 原生 Range、零 egress；
//   2. 静态资产（Pages 直传目录 `public/dl/`）→ `context.next()` 取回后由本函数切片。
//      为什么要切片：Pages 静态资产只对小文件支持 Range（7.4KB 的 favicon 206、
//      888KB 的 sitemap 与 16.8MB 的 dmg 都是 200 + 全量），断点续传必须自己实现。
//
// 安全：白名单文件名（见 `_lib/dl.ts`）、单段、GET/HEAD、未知名字纯文本 404。
// 任何内部异常都回落静态 passthrough（下载通道不能因为我们的切片逻辑挂掉）。

import {
  downloadHeaders,
  isAllowedName,
  parseRange,
  partialHeaders,
  textResponse,
  unsatisfiableHeaders,
} from '../_lib/dl.ts';

/** 只用到的最小 R2 接口（离线测试注入假桶；生产由 wrangler 绑定提供）。 */
export interface R2ObjectBodyLike {
  body: ReadableStream;
  size: number;
}
export interface R2HeadLike {
  size: number;
  httpEtag?: string;
}
export interface R2BucketLike {
  head(key: string): Promise<R2HeadLike | null>;
  get(key: string, opts?: { range?: { offset: number; length: number } }): Promise<R2ObjectBodyLike | null>;
}

type Env = { DL?: R2BucketLike };

/** 取路径参数（`[[path]]` 可能是 string / string[] / undefined）。 */
function pathParam(params: unknown): string {
  const raw = (params as Record<string, unknown> | undefined)?.path;
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw)) return raw.join('/');
  return '';
}

/** R2 路径（账号开通 R2 后自动生效）。返回 null = 对象不存在。 */
async function serveFromR2(bucket: R2BucketLike, name: string, request: Request): Promise<Response | null> {
  const head = await bucket.head(name);
  if (!head) return null;
  const total = head.size;
  const etag = head.httpEtag;
  const inm = request.headers.get('if-none-match');
  if (etag && inm && inm.split(',').some((t) => t.trim() === etag)) {
    return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': 'public, max-age=300' } });
  }
  const spec = parseRange(request.headers.get('range'), total);
  if (spec === 'unsatisfiable') return new Response('range not satisfiable', { status: 416, headers: unsatisfiableHeaders(total) });
  const fullHeaders: Record<string, string> = { ...downloadHeaders(name), 'Content-Length': String(total) };
  if (etag) fullHeaders.ETag = etag;
  if (request.method === 'HEAD') return new Response(null, { status: 200, headers: fullHeaders });
  if (!spec) {
    // 无 Range 的 GET 也走流（R2 → Worker → 客户端，零 egress），不整包进内存
    const whole = await bucket.get(name);
    if (!whole) return null;
    return new Response(whole.body, { status: 200, headers: fullHeaders });
  }
  const obj = await bucket.get(name, { range: { offset: spec.start, length: spec.end - spec.start + 1 } });
  if (!obj) return null;
  const headers: Record<string, string> = partialHeaders(name, spec, total);
  if (etag) headers.ETag = etag;
  return new Response(obj.body, { status: 206, headers });
}

/** 静态资产路径（当前生产走这条）。 */
async function serveFromStatic(context: { request: Request; next: (req?: Request) => Promise<Response> }, name: string): Promise<Response> {
  const { request } = context;
  // 向资产服务器要**整包**（把 Range / If-None-Match 摘掉，由本函数决定切片与 304）
  const headers = new Headers(request.headers);
  headers.delete('range');
  headers.delete('if-none-match');
  const asset = await context.next(new Request(request.url, { method: 'GET', headers }));
  if (!asset.ok) return textResponse('Not Found', 404);

  const rawLength = asset.headers.get('content-length');
  const total = rawLength !== null && Number.isFinite(Number(rawLength)) ? Number(rawLength) : null;
  const etag = asset.headers.get('etag');

  const inm = request.headers.get('if-none-match');
  if (etag && inm && inm.split(',').some((t) => t.trim() === etag)) {
    return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': 'public, max-age=31536000, immutable' } });
  }

  const spec = parseRange(request.headers.get('range'), total);
  if (spec === 'unsatisfiable' && total !== null) {
    return new Response('range not satisfiable', { status: 416, headers: unsatisfiableHeaders(total) });
  }

  const base: Record<string, string> = { ...downloadHeaders(name) };
  if (etag) base.ETag = etag;
  if (total !== null) base['Content-Length'] = String(total);

  if (request.method === 'HEAD') return new Response(null, { status: 200, headers: base });
  if (!spec) return new Response(asset.body, { status: 200, headers: base });

  // 切片：Range 请求才会把整包读进内存（21MB 包 < Worker 128MB 上限；无 Range 时是纯流式）
  const bytes = new Uint8Array(await asset.arrayBuffer());
  const slice = bytes.subarray(spec.start, spec.end + 1);
  return new Response(slice, { status: 206, headers: partialHeaders(name, spec, total as number) });
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return textResponse('Method Not Allowed', 405, { Allow: 'GET, HEAD' });
  }

  const name = pathParam(context.params);
  if (!isAllowedName(name)) return textResponse('Not Found', 404);

  try {
    if (env?.DL) {
      const fromR2 = await serveFromR2(env.DL, name, request);
      if (fromR2) return fromR2;
      // R2 里没有 → 继续找静态资产（迁移期两个来源可能并存）
    }
    return await serveFromStatic(context, name);
  } catch (error) {
    // 下载通道绝不能因为我们的逻辑挂掉：退回静态资产原样响应
    console.error('[dl] fallthrough', String(error).slice(0, 200));
    try {
      return await context.next();
    } catch {
      return textResponse('Not Found', 404);
    }
  }
};
