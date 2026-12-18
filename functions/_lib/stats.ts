// Stats helpers（离线 node --test 可测的纯逻辑层）——匿名计数（浏览/下载/安装）。
// 职责边界：appId 白名单 + 请求解析 + 聚合缓冲/合并，Pages Function 只做薄胶水。
// 隐私红线：只维护 `事件 → (应用 id → 次数)` 的整数映射，**不记录 IP/UA/Cookie/aid 等任何 PII**，
// 也不存单条事件、时间戳或任何可识别到次请求的字段。

/**
 * 允许计数的应用 id 白名单 = registry index 的应用清单（防垃圾写入）。
 * registry 新增应用时必须同步此集合——`stats.test.mjs` 会用构建产物
 * `dist/meta/index.json` 交叉校验，漏更直接让测试变红。
 */
// 与 aibox-registry 的应用 id 一一对应（新应用上架时同步追加；
// test/stats 里有一条断言：registry 每个 id 都必须在这里，漏了 CI 直接红）。
export const KNOWN_APPS: Set<string> = new Set([
  '5ire',
  'aider',
  'aidog',
  'anarlog',
  'anything-llm',
  'chainner',
  'chatbox',
  'cherry-studio',
  'cline',
  'codex',
  'comfyui',
  'concat',
  'continue',
  'cowagent',
  'deepchat',
  'dyad',
  'fooocus',
  'goose',
  'gpt4all',
  'handy',
  'hermes-agent',
  'jan',
  'llamafile',
  'localai-launcher',
  'lobechat',
  'meetily',
  'moneyprinterturbo',
  'nanobot',
  'nextai-translator',
  'ollama',
  'open-webui-desktop',
  'openclaw',
  'opencode',
  'openhands',
  'pi',
  'sillytavern',
  'siyuan',
  'stable-diffusion-webui',
  'toonflow',
  'unsloth-desktop',
  'upscayl',
  'vibe',
  'vidbee',
  'zed',
]);

/**
 * 统计事件类型（POST `event` 白名单）：
 * - `view`     落地页浏览（客户端每会话每应用一次）
 * - `download` 下载按钮点击（下载页平台按钮 / 落地页与目录页「Download AiBOX」CTA，每会话每应用一次）
 * - `install`  桌面端安装完成上报（App 侧 record_install 同时机，best-effort）
 */
export type StatsEvent = 'view' | 'download' | 'install';
export const STATS_EVENTS: readonly StatsEvent[] = ['view', 'download', 'install'];

/**
 * 统计白名单 = registry 应用清单（KNOWN_APPS）∪ 官网自身 `aibox`。
 * `aibox` 只服务下载页/目录页的自身下载按钮计数；**不进 KNOWN_APPS**——
 * restore-events 白名单保持 registry 专属（aibox 没有可还原的应用数据）。
 */
export const STATS_APPS: Set<string> = new Set([...KNOWN_APPS, 'aibox']);

/** 单事件聚合计数：appId → 次数。 */
export type StatsCounts = Record<string, number>;

/** 全量聚合计数：三种事件各自一张 appId → 次数 映射。 */
export interface StatsTotals {
  views: StatsCounts;
  downloads: StatsCounts;
  installs: StatsCounts;
}

function asCounts(v: unknown): StatsCounts {
  if (!v || typeof v !== 'object') return {};
  const out: StatsCounts = {};
  for (const [k, n] of Object.entries(v as Record<string, unknown>)) {
    if (typeof n === 'number' && Number.isFinite(n) && n >= 0) out[k] = n;
  }
  return out;
}

/**
 * KV 值归一化（读路径）：
 * - 新形状 `{views:{}, downloads:{}, installs:{}}` → 直接取三张表；
 * - 旧扁平形状 `{appId: number}`（v0.1.34 及以前只有浏览量）→ 全部并入 views，
 *   下一次 flush 起写出新形状（自动迁移，无需手工搬数据）。
 * 旧形状不可能与新形状混淆：app id 不会叫 views/downloads/installs，且旧值全是 number。
 */
/** 对外展示口径的「下载数」：点击下载与安装完成是同一漏斗的两个事件，取二者较大值。
 *  - 旧版客户端只上报 install：若 downloads 还是 0，按 installs 兜底显示，不把已装成的用户说成「0 下载」；
 *  - 新版客户端在「开始安装」时上报 download、完成后上报 install：正常情况下 downloads ≥ installs，直接取 downloads；
 *  - 取 max 而非相加：同一个安装绝不被算成两次下载（不重复计数）。
 * 存储里仍保留各自原始计数（normalizeTotals/写回不动）。 */
export function displayDownloads(downloads: StatsCounts, installs: StatsCounts): StatsCounts {
  const out: StatsCounts = {};
  for (const id of new Set([...Object.keys(downloads), ...Object.keys(installs)])) {
    out[id] = Math.max(downloads[id] ?? 0, installs[id] ?? 0);
  }
  return out;
}

export function normalizeTotals(raw: unknown): StatsTotals {
  const empty: StatsTotals = { views: {}, downloads: {}, installs: {} };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;
  const o = raw as Record<string, unknown>;
  if (o.views && typeof o.views === 'object') {
    return { views: asCounts(o.views), downloads: asCounts(o.downloads), installs: asCounts(o.installs) };
  }
  return { ...empty, views: asCounts(o) };
}

/** KV 最小接口（结构兼容 Cloudflare KVNamespace；离线测试注入假 store）。 */
export interface StatsStore {
  get(key: string, type: 'json'): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
}

/** KV 单键存全量计数（一个键 = 最少的写次数）。键名沿用历史值；值形状见 normalizeTotals。 */
export const STATS_KV_KEY = 'counts:views';

/**
 * 写入控制：Workers KV 每日 1000 写上限 → isolate 内存聚合后批量 flush。
 * 累计 100 次 或 距上次 flush 满 5 分钟，触发一次 read-modify-write。
 * 低流量下最坏 ~288 写/天/isolate，远低于上限。
 */
export const STATS_FLUSH_EVERY = 100;
export const STATS_FLUSH_MS = 5 * 60_000;

/** 解析 POST body：必须是 STATS_APPS 内的 appId + 三事件之一，否则 null（→ HTTP 400）。 */
export function parseStatsRequest(body: unknown): { appId: string; event: StatsEvent } | null {
  if (!body || typeof body !== 'object') return null;
  const o = body as { appId?: unknown; event?: unknown };
  const appId = typeof o.appId === 'string' ? o.appId : '';
  const event = typeof o.event === 'string' && (STATS_EVENTS as readonly string[]).includes(o.event)
    ? (o.event as StatsEvent)
    : null;
  if (!event || !STATS_APPS.has(appId)) return null;
  return { appId, event };
}

/**
 * isolate 级聚合缓冲：事件先进内存 Map，到期才写 KV。
 * 计数是近似的：isolate 重启会丢掉未 flush 的少量计数（可接受，勿引入持久化复杂度）。
 */
export type StatsBuffer = {
  /** 累加一次事件（不收任何 PII）。 */
  record(appId: string, event: StatsEvent): void;
  /** 是否到期该 flush（100 次或 5 分钟，且确有未 flush 计数）。 */
  due(now?: number): boolean;
  /** 到期才执行 read-modify-write；同 isolate 内并发请求串行化，避免互相覆盖。 */
  maybeFlush(store: StatsStore | undefined, now?: number): Promise<boolean>;
  /** 合并返回：KV 里已落盘的 + 内存未 flush 的（含旧形状自动迁移）。 */
  totals(store: StatsStore | undefined): Promise<StatsTotals>;
};

function emptyTotals(): StatsTotals {
  return { views: {}, downloads: {}, installs: {} };
}

export function createStatsBuffer(
  flushEvery: number = STATS_FLUSH_EVERY,
  flushMs: number = STATS_FLUSH_MS,
): StatsBuffer {
  let pending: StatsTotals = emptyTotals();
  let events = 0;
  let at = Date.now();
  let inFlight: Promise<boolean> | null = null;

  const due = (now = Date.now()): boolean =>
    events > 0 && (events >= flushEvery || now - at >= flushMs);

  const addInto = (dst: StatsCounts, src: StatsCounts): void => {
    for (const [id, n] of Object.entries(src)) dst[id] = (dst[id] ?? 0) + n;
  };

  const doFlush = async (store: StatsStore, now: number): Promise<boolean> => {
    if (!due(now)) return false;
    const batch = pending;
    pending = emptyTotals();
    events = 0;
    at = now;
    try {
      const raw = await store.get(STATS_KV_KEY, 'json');
      const merged = normalizeTotals(raw); // 旧扁平形状 → views（自动迁移）
      addInto(merged.views, batch.views);
      addInto(merged.downloads, batch.downloads);
      addInto(merged.installs, batch.installs);
      await store.put(STATS_KV_KEY, JSON.stringify(merged));
      return true;
    } catch {
      // flush 失败：把这批计数并回内存等待下次重试；绝不阻塞调用方
      addInto(pending.views, batch.views);
      addInto(pending.downloads, batch.downloads);
      addInto(pending.installs, batch.installs);
      events =
        Object.values(pending.views).reduce((a, b) => a + b, 0) +
        Object.values(pending.downloads).reduce((a, b) => a + b, 0) +
        Object.values(pending.installs).reduce((a, b) => a + b, 0);
      at = now;
      return false;
    }
  };

  return {
    record(appId: string, event: StatsEvent): void {
      const bucket = event === 'view' ? pending.views : event === 'download' ? pending.downloads : pending.installs;
      bucket[appId] = (bucket[appId] ?? 0) + 1;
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
    async totals(store): Promise<StatsTotals> {
      let base = emptyTotals();
      if (store) {
        try {
          base = normalizeTotals(await store.get(STATS_KV_KEY, 'json'));
        } catch {
          // KV 读失败 → 只返回内存部分（近似计数）
        }
      }
      addInto(base.views, pending.views);
      addInto(base.downloads, pending.downloads);
      addInto(base.installs, pending.installs);
      return base;
    },
  };
}
