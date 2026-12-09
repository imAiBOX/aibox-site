// GET /api/board-img/<id> —— 公告 / 广告素材字节（KV `boardimg:<id>`，写入方是私有的运营后台）。
//
// 为什么不新开 R2：单张 ≤300KB、总量个位数 MB，KV 免费读额度（10 万/日）绰绰有余，
// 且图片只在客户端首次渲染时拉一次 → 之后由 `immutable` 边缘缓存 + 客户端磁盘缓存接住。
// 少一个绑定、少一套计费面，是当前体量下更省事也更不容易出错的选择。
//
// 安全：
// - id 严格限制 `[A-Za-z0-9_-]{1,64}`（否则 400）——防路径探测与拼接注入；
// - `Content-Type` 只认图片白名单，未知一律 `application/octet-stream`（不内联执行任何东西）；
// - 永远带 `nosniff`，且不做 CORS 之外的任何反射（不返回请求里的任何内容）。
import { BOARD_IMG_ID_RE, BOARD_IMG_KEY_PREFIX, BOARD_IMAGE_MIMES } from '../../_lib/board.ts';

const TEXT_HEADERS: Record<string, string> = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'no-store',
};

const IMG_HEADERS: Record<string, string> = {
  // 素材以 id 命名、后台覆盖写入时**换新 id**（约定），所以可以按 immutable 长缓存。
  'Cache-Control': 'public, max-age=31536000, immutable',
  'Access-Control-Allow-Origin': '*',
  'X-Content-Type-Options': 'nosniff',
};

/** 只用到的最小 KV 接口（离线测试注入假对象）。 */
export interface BoardImageStore {
  getWithMetadata<T = unknown>(
    key: string,
    type: 'arrayBuffer',
  ): Promise<{ value: ArrayBuffer | null; metadata: T | null }>;
}

type Env = { stats?: BoardImageStore };

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*' } });
  }
  if (request.method !== 'GET') {
    return new Response('method not allowed', { status: 405, headers: TEXT_HEADERS });
  }

  const id = String((params as Record<string, unknown> | undefined)?.id ?? '');
  if (!BOARD_IMG_ID_RE.test(id)) {
    return new Response('bad id', { status: 400, headers: TEXT_HEADERS });
  }

  let bytes: ArrayBuffer | null = null;
  let metadata: { mime?: unknown } | null = null;
  try {
    const res = await env.stats?.getWithMetadata<{ mime?: unknown }>(`${BOARD_IMG_KEY_PREFIX}${id}`, 'arrayBuffer');
    bytes = res?.value ?? null;
    metadata = (res?.metadata as { mime?: unknown } | null) ?? null;
  } catch {
    bytes = null; // 读失败按「不存在」处理（客户端据此隐藏图片位）
  }

  if (!bytes) return new Response('not found', { status: 404, headers: TEXT_HEADERS });

  const mime = typeof metadata?.mime === 'string' && BOARD_IMAGE_MIMES.has(metadata.mime)
    ? metadata.mime
    : 'application/octet-stream';

  return new Response(bytes, { status: 200, headers: { ...IMG_HEADERS, 'Content-Type': mime } });
};
