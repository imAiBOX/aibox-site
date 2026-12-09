// Board metrics（公告 / 广告的「看到几次 / 点几次」）——离线 node --test 可测的纯逻辑层。
//
// 为什么要有它：投放方与运营都需要知道一条素材到底有人看见没有。没有曝光/点击数据，
// 「卖出广告位」就只能靠嘴说。这里只记两件事：`itemId → { i: 展示次数, c: 点击次数 }`。
//
// 隐私红线（与 `_lib/stats.ts` 同一条纪律，写在这里是为了让改动者先读到）：
// 只维护「投放 id → 两个整数」的映射。**不记录 IP / UA / Cookie / 设备标识 / 会话 id / 时间戳**，
// 也不存单条事件。任何人都无法据此还原「谁看了什么」——也还原不出「同一个人看了几次」。
//
// 额度纪律：Workers KV 每日 1000 写上限 → isolate 内存聚合，累计 100 次或每 5 分钟才
// read-modify-write 一次（低流量下最坏 ~288 写/天/isolate）。计数因此是**近似值**：
// isolate 重启会丢掉未 flush 的一小撮，这是有意的取舍（精确计数需要持久化队列，不值得）。

/** KV 单键存全量计数（与主站统计同一个 namespace，键名前缀独立）。 */
export const BOARD_METRICS_KV_KEY = 'counts:board';

/** 一条投放的计数：`i` = 展示（impression），`c` = 点击（click）。 */
export interface BoardMetric {
  i: number;
  c: number;
}

/** 全部投放的计数：投放 id → 计数。 */
export type BoardMetrics = Record<string, BoardMetric>;

/** 允许上报的事件类型。 */
export type BoardMetricEvent = 'impression' | 'click';

/** KV 最小接口（结构兼容 Cloudflare KVNamespace；离线测试注入假 store）。 */
export interface BoardMetricsStore {
  get(key: string, type: 'json'): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
}

/**
 * 把 KV 里的原始值收敛成可信形状。
 *
 * 防的是坏数据而不是攻击：整份覆盖写 + 手工改过 key 都可能让值变成 `[]`、`"x"`、
 * `{a: 5}`（早期手写数字）。认不出来的条目一律丢弃——**绝不 5xx**，
 * 后台少一个数字远好过整页打不开。
 */
export function normalizeBoardMetrics(raw: unknown): BoardMetrics {
  const out: BoardMetrics = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!id || id.length > 64) continue;
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    const o = v as { i?: unknown; c?: unknown };
    const i = typeof o.i === 'number' && Number.isFinite(o.i) && o.i > 0 ? Math.floor(o.i) : 0;
    const c = typeof o.c === 'number' && Number.isFinite(o.c) && o.c > 0 ? Math.floor(o.c) : 0;
    if (i === 0 && c === 0) continue;
    out[id] = { i, c };
  }
  return out;
}

/**
 * 解析上报请求：`{ itemId, event }`，itemId 必须**是当前状态里真实存在的投放**
 * （白名单 = 现网投放清单，防垃圾写入），event ∈ impression|click。
 * 不合法 → `null`（调用方回 400）。
 */
export function parseBoardMetricRequest(
  body: unknown,
  knownIds: ReadonlySet<string>,
): { itemId: string; event: BoardMetricEvent } | null {
  if (!body || typeof body !== 'object') return null;
  const o = body as { itemId?: unknown; event?: unknown };
  const itemId = typeof o.itemId === 'string' ? o.itemId.trim() : '';
  if (!itemId || itemId.length > 64 || !knownIds.has(itemId)) return null;
  const event = o.event === 'impression' || o.event === 'click' ? o.event : null;
  if (!event) return null;
  return { itemId, event };
}

/** flush 阈值（与 stats 一致：100 次或 5 分钟）。 */
export const BOARD_METRICS_FLUSH_EVERY = 100;
export const BOARD_METRICS_FLUSH_MS = 5 * 60_000;

/**
 * isolate 级聚合缓冲。
 *
 * 与 `createStatsBuffer` 同一套形状，但**独立的键与独立缓冲**：投放计数不该与
 * 「应用浏览/下载/安装」抢同一个 flush 周期，否则一边流量大就能把另一边的写拖累。
 */
export type BoardMetricsBuffer = {
  record(itemId: string, event: BoardMetricEvent): void;
  due(now?: number): boolean;
  maybeFlush(store: BoardMetricsStore | undefined, now?: number): Promise<boolean>;
  totals(store: BoardMetricsStore | undefined): Promise<BoardMetrics>;
};

function emptyMetrics(): BoardMetrics {
  return {};
}

function addInto(dst: BoardMetrics, src: BoardMetrics): void {
  for (const [id, v] of Object.entries(src)) {
    const cur = dst[id] ?? { i: 0, c: 0 };
    dst[id] = { i: cur.i + v.i, c: cur.c + v.c };
  }
}

function sizeOf(m: BoardMetrics): number {
  let n = 0;
  for (const v of Object.values(m)) n += v.i + v.c;
  return n;
}

export function createBoardMetricsBuffer(
  flushEvery: number = BOARD_METRICS_FLUSH_EVERY,
  flushMs: number = BOARD_METRICS_FLUSH_MS,
): BoardMetricsBuffer {
  let pending: BoardMetrics = emptyMetrics();
  let events = 0;
  let at = Date.now();
  let inFlight: Promise<boolean> | null = null;

  const due = (now = Date.now()): boolean => events > 0 && (events >= flushEvery || now - at >= flushMs);

  const doFlush = async (store: BoardMetricsStore, now: number): Promise<boolean> => {
    if (!due(now)) return false;
    const batch = pending;
    pending = emptyMetrics();
    events = 0;
    at = now;
    try {
      const merged = normalizeBoardMetrics(await store.get(BOARD_METRICS_KV_KEY, 'json'));
      addInto(merged, batch);
      await store.put(BOARD_METRICS_KV_KEY, JSON.stringify(merged));
      return true;
    } catch {
      // flush 失败：这批计数并回内存等下次重试；绝不阻塞调用方（上报方不关心是否落盘）
      addInto(pending, batch);
      events = sizeOf(pending);
      at = now;
      return false;
    }
  };

  return {
    record(itemId, event) {
      const cur = pending[itemId] ?? { i: 0, c: 0 };
      pending[itemId] = event === 'impression' ? { i: cur.i + 1, c: cur.c } : { i: cur.i, c: cur.c + 1 };
      events += 1;
    },
    due,
    maybeFlush(store, now = Date.now()) {
      if (!store || !due(now)) return Promise.resolve(false);
      if (inFlight) return inFlight; // 同 isolate 并发上报串行化，避免互相覆盖
      inFlight = doFlush(store, now).finally(() => {
        inFlight = null;
      });
      return inFlight;
    },
    async totals(store) {
      let base: BoardMetrics = emptyMetrics();
      if (store) {
        try {
          base = normalizeBoardMetrics(await store.get(BOARD_METRICS_KV_KEY, 'json'));
        } catch {
          // KV 读失败 → 只返回内存部分（近似计数）
        }
      }
      addInto(base, pending);
      return base;
    },
  };
}
