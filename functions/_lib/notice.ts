/**
 * 公告（消息中心）的**纯逻辑**：投递过滤、ETag、出参归一、已读上报解析。
 *
 * 与 HTTP 分离的原因：这些规则（谁看得到、什么时候消失、什么算「同一条」）是产品契约，
 * 必须能用单测钉死，而不是藏在一个需要 D1 才能跑的处理函数里。
 *
 * 三条硬规则：
 * 1. **过期即不下发**（不是客户端判断）：服务端按时间窗过滤，客户端不需要理解时间；
 * 2. **语言过滤只做「更精确优先」**：精确语言的条目和 `lang=''` 的通告都下发，
 *    否则中文用户会漏掉只发了一条英文的紧急通知；
 * 3. **ETag 用内容算**：客户端带 `If-None-Match` 时回 304，省流量也省客户端渲染。
 */

/** 一条公告（下发给客户端的形状；字段名短，因为每分钟都可能被抓一次）。 */
export interface NoticeItem {
  id: string;
  title: string;
  body: string;
  category: string;
  urgent: boolean;
  pinned: boolean;
  /** 生效开始时间（epoch ms；仅用于客户端排序/展示，不用于过滤） */
  startsAt: number;
  /** 结束时间（0 = 永不结束） */
  endsAt: number;
  /** 定点消息（只发给这一台设备）——客户端据此显示「发给你的」而不是「公告」 */
  personal: boolean;
}

/** 可见范围：'' 全部用户；active 只给已激活；inactive 只给未激活。 */
export type Audience = '' | 'active' | 'inactive';

/** D1 行（snake_case）→ 出参。缺字段一律按最保守值，不抛。 */
export function toNoticeItem(row: Record<string, unknown>): NoticeItem {
  return {
    id: str(row.id),
    title: str(row.title),
    body: str(row.body),
    category: str(row.category) || "announcement",
    urgent: num(row.urgent) !== 0,
    pinned: num(row.pinned) !== 0,
    startsAt: num(row.starts_at),
    endsAt: num(row.ends_at),
    personal: str(row.target_device).trim() !== '',
  };
}

function str(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function num(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** 单条正文上限（与后台写入校验同口径；超长直接截断而不是整条丢弃）。 */
export const NOTICE_BODY_MAX = 2000;

/**
 * 过滤：在时间窗内、且语言匹配（精确语言 或 无语言指定）。
 *
 * `now` 由调用方传入（测试需要固定时钟；服务端传 Date.now()）。
 */
export function selectDeliverable(
  rows: Record<string, unknown>[],
  now: number,
  lang: string,
  device = '',
  audience: Audience | string = '',
): NoticeItem[] {
  const want = normLang(lang);
  const dev = (device ?? '').trim().toLowerCase();
  const claim = normAudience(audience);
  const out: NoticeItem[] = [];
  for (const row of rows) {
    const startsAt = num(row.starts_at);
    const endsAt = num(row.ends_at);
    // 未到点 → 不下发；已过期 → 不下发（0 表示「不限」）
    if (startsAt > now) continue;
    if (endsAt !== 0 && endsAt <= now) continue;
    const rowLang = normLang(str(row.lang));
    if (rowLang !== "" && want !== "" && rowLang !== want) continue;
    // 客户端语言未知时只给通用条目：宁可少发，不要把日语通知糊到所有人脸上
    if (rowLang !== "" && want === "") continue;
    // 定点消息：只投给那一台设备；没带 device 参数（公开拉取）时一条都不给
    const target = str(row.target_device).trim().toLowerCase();
    if (target !== "" && (dev === "" || target !== dev)) continue;
    // 可见范围：默认全部；只有声明了自己激活状态的客户端才收到对应范围的条目
    const rowAudience = normAudience(str(row.audience));
    if (rowAudience !== "" && rowAudience !== claim) continue;
    out.push(toNoticeItem(row));
  }
  return sortItems(out);
}

/** 置顶优先，其次新的在前，最后按 id 稳定排序（同秒创建的条目不能每次顺序都变）。 */
export function sortItems(items: NoticeItem[]): NoticeItem[] {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.startsAt !== b.startsAt) return b.startsAt - a.startsAt;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/** 可见范围归一：只认三个值，脏数据按「全部用户」处理（宁可多给，不要神秘消失）。 */
export function normAudience(v: string): Audience | '' {
  const raw = (v ?? '').trim().toLowerCase();
  return raw === 'active' || raw === 'inactive' ? raw : '';
}

/** 语言归一：`zh-CN` / `zh_cn` / `zh` 都收敛到小写主标签，避免大小写造成漏发。 */
export function normLang(lang: string): string {
  const raw = (lang ?? "").trim().toLowerCase().replace(/_/g, "-");
  if (!raw) return "";
  return raw;
}

/** 出参信封（`v` 留给以后换协议；客户端只认 v=1）。 */
export interface NoticeEnvelope {
  v: 1;
  items: NoticeItem[];
  /** 服务端时间（客户端可据此纠正本地时钟偏差，时间窗判断不看它） */
  now: number;
}

export function buildEnvelope(items: NoticeItem[], now: number): NoticeEnvelope {
  return { v: 1, items, now };
}

/**
 * ETag：内容哈希的弱标记。
 *
 * 用**渲染后的内容**而不是 `updated_at` 的最大值：后台改一条、删一条、时间窗到期
 * 都会让集合变化，但 `updated_at` 不一定动（到期是时间的功劳）。
 */
export function etagOf(payloadJson: string): string {
  // FNV-1a 32 位：够散、够快、无依赖（不是安全用途，不需要加密哈希）
  let h = 0x811c9dc5;
  for (let i = 0; i < payloadJson.length; i += 1) {
    h ^= payloadJson.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `"n1-${h.toString(16)}-${payloadJson.length}"`;
}

/** 已读上报的一行（客户端算好 deviceHash，服务端不认身份）。 */
export interface ReadReport {
  msgId: string;
  read: boolean;
}

export const READ_REPORT_MAX = 50;

/**
 * 解析上报体：`{deviceHash, items:[{id, read}]}`。
 *
 * 丢弃而不是报错的三种输入：id 为空、id 超长（>64）、items 超过 50 条。
 * 已读是**锦上添花**的统计，为它让客户端看到一次失败没有任何收益。
 */
export function parseReadReport(
  body: unknown,
): { ok: true; deviceHash: string; items: ReadReport[] } | { ok: false; reason: string } {
  if (!body || typeof body !== "object") return { ok: false, reason: "bad-body" };
  const b = body as Record<string, unknown>;
  const deviceHash = typeof b.deviceHash === "string" ? b.deviceHash.trim().toLowerCase() : "";
  if (!/^[0-9a-f]{16,64}$/.test(deviceHash)) return { ok: false, reason: "bad-device" };
  const rawItems = Array.isArray(b.items) ? b.items : [];
  if (rawItems.length > READ_REPORT_MAX) return { ok: false, reason: "too-many" };
  const items: ReadReport[] = [];
  const seen = new Set<string>();
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const msgId = typeof r.id === "string" ? r.id.trim() : "";
    if (!msgId || msgId.length > 64 || seen.has(msgId)) continue;
    seen.add(msgId);
    items.push({ msgId, read: r.read === true || r.read === 1 });
  }
  return { ok: true, deviceHash, items };
}
