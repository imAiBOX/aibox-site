// Stats helpers（离线 node --test 可测的纯逻辑层）——匿名浏览计数。
// 职责边界：appId 白名单 + 请求解析 + 聚合缓冲/合并，Pages Function 只做薄胶水。
// 隐私红线：只维护 `应用 id → 次数` 的整数映射，**不记录 IP/UA/Cookie/aid 等任何 PII**。

/**
 * 允许计数的应用 id 白名单 = registry index 的应用清单（防垃圾写入）。
 * registry 新增应用时必须同步此集合——`stats.test.mjs` 会用构建产物
 * `dist/meta/index.json` 交叉校验，漏更直接让测试变红。
 */
export const KNOWN_APPS: Set<string> = new Set([
  '5ire',
  'aider',
  'aidog',
  'anything-llm',
  'chatbox',
  'cherry-studio',
  'cline',
  'codex',
  'comfyui',
  'continue',
  'cowagent',
  'deepchat',
  'dyad',
  'fooocus',
  'goose',
  'gpt4all',
  'hermes-agent',
  'jan',
  'llamafile',
  'lobechat',
  'moneyprinterturbo',
  'nanobot',
  'ollama',
  'openclaw',
  'openhands',
  'opencode',
  'pi',
  'sillytavern',
  'siyuan',
  'stable-diffusion-webui',
  'vibe',
  'zed',
]);

/** 聚合计数：appId → 浏览次数。 */
export type StatsCounts = Record<string, number>;

/** KV 最小接口（结构兼容 Cloudflare KVNamespace；离线测试注入假 store）。 */
export interface StatsStore {
  get(key: string, type: 'json'): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
}

/** KV 单键存全量计数（一个键 = 最少的写次数）。 */
export const STATS_KV_KEY = 'counts:views';

/**
 * 写入控制：Workers KV 每日 1000 写上限 → isolate 内存聚合后批量 flush。
 * 累计 100 次 或 距上次 flush 满 5 分钟，触发一次 read-modify-write。
 * 低流量下最坏 ~288 写/天/isolate，远低于上限。
 */
export const STATS_FLUSH_EVERY = 100;
export const STATS_FLUSH_MS = 5 * 60_000;

/** 解析 POST body：必须是白名单内的 appId + event:"view"，否则 null（→ HTTP 400）。 */
export function parseStatsRequest(body: unknown): { appId: string; event: 'view' } | null {
  if (!body || typeof body !== 'object') return null;
  const o = body as { appId?: unknown; event?: unknown };
  const appId = typeof o.appId === 'string' ? o.appId : '';
  if (o.event !== 'view' || !KNOWN_APPS.has(appId)) return null;
  return { appId, event: 'view' };
}

/**
 * isolate 级聚合缓冲：事件先进内存 Map，到期才写 KV。
 * 计数是近似的：isolate 重启会丢掉未 flush 的少量计数（可接受，勿引入持久化复杂度）。
 */
export type StatsBuffer = {
  /** 累加一次 view（不收任何 PII）。 */
  record(appId: string): void;
  /** 是否到期该 flush（100 次或 5 分钟，且确有未 flush 计数）。 */
  due(now?: number): boolean;
  /** 到期才执行 read-modify-write；同 isolate 内并发请求串行化，避免互相覆盖。 */
  maybeFlush(store: StatsStore | undefined, now?: number): Promise<boolean>;
  /** 合并返回：KV 里已落盘的 + 内存未 flush 的。 */
  views(store: StatsStore | undefined): Promise<StatsCounts>;
};

export function createStatsBuffer(
  flushEvery: number = STATS_FLUSH_EVERY,
  flushMs: number = STATS_FLUSH_MS,
): StatsBuffer {
  let pending: StatsCounts = {};
  let events = 0;
  let at = Date.now();
  let inFlight: Promise<boolean> | null = null;

  const due = (now = Date.now()): boolean =>
    events > 0 && (events >= flushEvery || now - at >= flushMs);

  const doFlush = async (store: StatsStore, now: number): Promise<boolean> => {
    if (!due(now)) return false;
    const batch = pending;
    pending = {};
    events = 0;
    at = now;
    try {
      const raw = (await store.get(STATS_KV_KEY, 'json')) as StatsCounts | null | undefined;
      const merged: StatsCounts = raw && typeof raw === 'object' ? { ...raw } : {};
      for (const [id, n] of Object.entries(batch)) merged[id] = (merged[id] ?? 0) + n;
      await store.put(STATS_KV_KEY, JSON.stringify(merged));
      return true;
    } catch {
      // flush 失败：把这批计数并回内存等待下次重试；绝不阻塞调用方
      for (const [id, n] of Object.entries(batch)) pending[id] = (pending[id] ?? 0) + n;
      events = Object.values(pending).reduce((a, b) => a + b, 0);
      at = now;
      return false;
    }
  };

  return {
    record(appId: string): void {
      pending[appId] = (pending[appId] ?? 0) + 1;
      events += 1;
    },
    due,
    maybeFlush(store, now = Date.now()): Promise<boolean> {
      if (!store || !due(now)) return Promise.resolve(false);
      if (inFlight) return inFlight; // 同 isolate 串行化 read-modify-write
      inFlight = doFlush(store, now).finally(() => {
        inFlight = null;
      });
      return inFlight;
    },
    async views(store): Promise<StatsCounts> {
      let base: StatsCounts = {};
      if (store) {
        try {
          const raw = (await store.get(STATS_KV_KEY, 'json')) as StatsCounts | null | undefined;
          if (raw && typeof raw === 'object') base = { ...raw };
        } catch {
          // KV 读失败 → 只返回内存部分（近似计数）
        }
      }
      const out: StatsCounts = { ...base };
      for (const [id, n] of Object.entries(pending)) out[id] = (out[id] ?? 0) + n;
      return out;
    },
  };
}
