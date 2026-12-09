// Board helpers（离线 node --test 可测的纯逻辑层）——公告 / 广告投放的判定、排序与出片。
//
// 职责边界：槽位目录 + 状态归一化 + 时段/日期/语言判定 + 权重轮换 + 受限 Markdown 清洗。
// Pages Function（`api/board.ts` / `api/board-img/[id].ts`）只做「读 KV → 调这里 → 加缓存头」的薄胶水。
//
// 为什么判定全放服务端：客户端（桌面端）只负责按 `items[0]` 渲染，不做任何时间/优先级判断。
// 这样「公告优先于广告」「时段到点下架」只有一套实现，改规则不用发客户端版本。
//
// 隐私：本模块不接触任何 PII（无 IP / UA / Cookie / 设备指纹），只吃「当前时刻 + 语言」。
//
// 时间：一律按运营时区（默认 Asia/Shanghai）解释 `windows` / `dateRange`。
// 用 `Intl.DateTimeFormat(...).formatToParts()` 取年月日时分——**不要**用 toLocaleString 再字符串拆分，
// 那种写法在 Node / workerd 输出格式不一致时会静默错位（本项目已被类似坑咬过）。

/** 运营时区（后台固定标注 Asia/Shanghai；聚合口径不做换算，这里只是取值口径一致）。 */
export const BOARD_TZ = 'Asia/Shanghai';

/** 投放状态整份 JSON 存单键：写入即全量覆盖，读只 1 次（KV 读 10 万/日，写 1000/日）。 */
export const BOARD_STATE_KEY = 'board:state:v1';

/** 素材字节键前缀：`boardimg:<id>`（同 stats namespace，不开 R2）。 */
export const BOARD_IMG_KEY_PREFIX = 'boardimg:';

/** 素材 id 形态：只允许这 64 个字符，杜绝路径探测 / 拼接注入。 */
export const BOARD_IMG_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

/** 轮换时间桶：5 分钟内结果恒定（不闪烁），跨桶才换一条。 */
export const BOARD_BUCKET_MS = 5 * 60_000;

/** 每次最多返回几条（第 1 条是当前展示，其余供客户端预取/兜底）。 */
export const BOARD_MAX_ITEMS = 3;

/** 响应体里的建议刷新间隔（秒）；边缘缓存更久，见 api/board.ts 头注释。 */
export const BOARD_TTL_SECONDS = 60;

/** 标题 / 正文长度上限（正文再经受限 Markdown 清洗）。 */
export const BOARD_TITLE_MAX = 120;
export const BOARD_BODY_MAX = 600;

/** 素材 MIME 白名单（只认这四种；其余按二进制下载处理，绝不内联执行）。 */
export const BOARD_IMAGE_MIMES: Set<string> = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
]);

export type BoardKind = 'announcement' | 'ad';

export type BoardSlotId =
  | 'idle-sidebar'
  | 'idle-footer'
  | 'idle-card'
  | 'done-footer'
  | 'settings-foot'
  | 'manage-top';

/**
 * 槽位目录（v1 只在 `idle-sidebar` 有客户端渲染位置，其余为预留位）。
 * 注意：`v1` 只是「有没有地方渲染」的目录标记，**运行时开关以 KV 里的 `slots[id].enabled` 为准**
 * （默认关：后台不显式打开就绝不投放，避免预留位在没做客户端适配时占位）。
 */
export interface BoardSlot {
  id: BoardSlotId;
  /** 中文名（后台/文档展示用） */
  name: string;
  /** 建议素材尺寸（只用 IAB 常见尺寸，素材可复用，不自创） */
  size: string;
  /** v1 是否已有客户端渲染位置 */
  v1: boolean;
}

export const SLOTS: Record<BoardSlotId, BoardSlot> = {
  'idle-sidebar': { id: 'idle-sidebar', name: '空闲页右栏（体检按钮下方）', size: '160×600 竖 / 160×160 方', v1: true },
  'idle-footer': { id: 'idle-footer', name: '空闲页应用网格底部', size: '728×90 / 970×250', v1: false },
  'idle-card': { id: 'idle-card', name: '应用网格内插卡', size: '320×180', v1: false },
  'done-footer': { id: 'done-footer', name: '完成页底部', size: '728×90', v1: false },
  'settings-foot': { id: 'settings-foot', name: '设置页底部', size: '468×60 自适应', v1: false },
  'manage-top': { id: 'manage-top', name: '管理页顶部', size: '728×90', v1: false },
};

export const BOARD_SLOT_IDS: BoardSlotId[] = Object.keys(SLOTS) as BoardSlotId[];

/** 投放时段。`days: 'daily'`（或缺失）= 每天。`end <= start` 视为跨零点。 */
export interface BoardWindow {
  /** 0=周日 … 6=周六；'daily' = 每天 */
  days: number[] | 'daily';
  /** "HH:MM"（运营时区） */
  start: string;
  /** "HH:MM"（运营时区）；<= start 时视为跨零点，如 22:00–02:00 */
  end: string;
}

/** 素材引用：字节在 KV `boardimg:<key>`，元数据（mime 等）随字节存。 */
export interface BoardImage {
  key: string;
  w?: number;
  h?: number;
  bytes?: number;
  mime?: string;
}

/** 外链：只允许 https（点击走系统浏览器，不内嵌）。 */
export interface BoardLink {
  url: string;
  label?: string;
}

export interface BoardDateRange {
  from?: string;
  to?: string;
}

export interface BoardItem {
  id: string;
  kind: BoardKind;
  slot: string;
  /** 同 kind 内排序（公告整体永远先于广告）；0-100 */
  priority?: number;
  /** 公告正文 = 受限 Markdown；广告可空 */
  title?: string;
  body?: string;
  image?: BoardImage | null;
  link?: BoardLink | null;
  /** 空 / null = 所有语言 */
  /** 语言定向（旧字段名；后台现在写 `langs`，两个都认） */
  lang?: string[] | null;
  /** 语言定向（当前字段名，运营后台写入） */
  langs?: string[] | null;
  /** 空数组 = 全天候 */
  windows?: BoardWindow[];
  dateRange?: BoardDateRange | null;
  /** 1-10，同时段同优先级多条时的轮换权重 */
  weight?: number;
  /** 必须显式为 true 才投放（默认关，防止「忘了勾」导致意外上线） */
  enabled?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface BoardStateV1 {
  v: 1;
  tz?: string;
  updatedAt?: number;
  updatedBy?: string;
  slots?: Partial<Record<BoardSlotId, { enabled?: boolean }>>;
  items: BoardItem[];
}

/** 清洗并补齐后的投放项（下游（api/board.ts）直接映射成响应体，不再各自兜底）。 */
export interface ResolvedBoardItem extends BoardItem {
  priority: number;
  weight: number;
  title: string;
  body: string;
  image: BoardImage | null;
  link: { url: string; label: string } | null;
  lang: string[] | null;
}

export interface BoardResolution {
  items: ResolvedBoardItem[];
  resolvedAt: number;
}

/** 响应体里的单条投放（字段即客户端契约；新增字段只允许向后兼容地追加）。 */
export interface BoardPublicItem {
  id: string;
  kind: BoardKind;
  slot: string;
  title: string;
  body: string;
  imageUrl: string | null;
  link: { url: string; label: string } | null;
  lang: string[] | null;
  priority: number;
  weight: number;
}

export interface ResolveOptions {
  slot: string;
  lang?: string | null;
  nowMs?: number;
  /** 仅测试用：覆盖运营时区（默认取状态里的 tz，再兜底 BOARD_TZ） */
  timeZone?: string;
}

/** 取当前时刻在运营时区的「本地日期 / 当日分钟数 / 星期」。 */
export interface BoardClock {
  /** YYYY-MM-DD */
  date: string;
  /** 0-1439 */
  minutes: number;
  /** 0=周日 … 6=周六 */
  weekday: number;
}

// ---------------------------------------------------------------------------
// 时间
// ---------------------------------------------------------------------------

/** 时区串不可信（后台可能填错）→ 非法时区退回运营时区，不让整条链路抛异常。 */
function safeTimeZone(tz: unknown): string {
  const s = typeof tz === 'string' && tz.trim() ? tz.trim() : BOARD_TZ;
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: s });
    return s;
  } catch {
    return BOARD_TZ;
  }
}

export function boardClock(nowMs: number, timeZone: string = BOARD_TZ): BoardClock {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTimeZone(timeZone),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(nowMs));
  const pick = (type: string): string => parts.find((p) => p.type === type)?.value ?? '';
  const date = `${pick('year')}-${pick('month')}-${pick('day')}`;
  const hour = Number(pick('hour')) % 24; // 个别引擎午夜会给 "24"
  const minute = Number(pick('minute'));
  // 星期用「本地日期反推 UTC 星期数」，不依赖 locale 的 weekday 文案（en-CA 给 "Wed"，其它 locale 可能是汉字）。
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return { date, minutes: (hour || 0) * 60 + (minute || 0), weekday };
}

/**
 * "HH:MM" → 当日分钟数；形状不合规返回 null（该时段作废，不猜）。
 *
 * `"24:00"` 是合法写法 = 1440（到当天结束）：运营后台的「全天 / 晚间 18–24」预设就写这个值，
 * 早先这里只认 00–23 会把整条投放判成「时段不命中」而静默不展示（E2E 抓到的真 bug）。
 */
export function hhmmToMinutes(raw: unknown): number | null {
  if (typeof raw !== 'string') return null;
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(raw.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 24 || (h === 24 && mi !== 0)) return null;
  return h * 60 + mi;
}

function prevWeekday(weekday: number): number {
  return (weekday + 6) % 7;
}

/** 单个时段是否命中（含跨零点：凌晨那一段的星期归属「起点那天」）。 */
export function windowMatches(w: BoardWindow, clock: BoardClock): boolean {
  const start = hhmmToMinutes(w.start);
  const end = hhmmToMinutes(w.end);
  if (start === null || end === null) return false;
  const m = clock.minutes;
  let startWeekday: number;
  if (start < end) {
    if (m < start || m >= end) return false;
    startWeekday = clock.weekday;
  } else {
    // end <= start：跨零点（22:00–02:00）；start === end 自然退化成 24 小时窗口。
    if (m >= start) startWeekday = clock.weekday;
    else if (m < end) startWeekday = prevWeekday(clock.weekday); // 00:30 属于「昨晚 22:00 开始」那个时段
    else return false;
  }
  const days = w.days;
  if (!Array.isArray(days)) return true; // 'daily' 或未设置 = 每天（脏形状按「每天」处理，与后台默认一致）
  return days.some((d) => Number(d) === startWeekday);
}

/** 多个时段时间 = 并集；空数组/缺失 = 全天候。 */
function windowsMatch(windows: BoardItem['windows'], clock: BoardClock): boolean {
  if (!Array.isArray(windows) || windows.length === 0) return true;
  return windows.some((w) => w && typeof w === 'object' && windowMatches(w as BoardWindow, clock));
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 日期范围：含首含尾；YYYY-MM-DD 定长且高位在前，字典序比较即日期序。 */
function dateRangeMatches(range: BoardItem['dateRange'], today: string): boolean {
  if (!range || typeof range !== 'object') return true;
  const from = typeof range.from === 'string' && DATE_RE.test(range.from) ? range.from : '';
  const to = typeof range.to === 'string' && DATE_RE.test(range.to) ? range.to : '';
  if (from && today < from) return false;
  if (to && today > to) return false;
  return true;
}

// ---------------------------------------------------------------------------
// 语言
// ---------------------------------------------------------------------------

/**
 * 语言归一化（站点 13 语种口径）：`zh-CN`/`zh-Hans` → `zh`，`zh-TW`/`zh-HK`/`zh-Hant` → `zh-tw`，
 * 其余取主标签小写（`en-US` → `en`）。空值按默认语言 `en`（站点默认语言）。
 */
export function normalizeLang(raw: unknown): string {
  const s = String(raw ?? '').trim().toLowerCase().replace(/_/g, '-');
  if (!s) return 'en';
  if (s === 'zh' || s === 'zh-cn' || s === 'zh-sg' || s === 'zh-hans' || s.startsWith('zh-hans-')) return 'zh';
  if (s === 'zh-tw' || s === 'zh-hk' || s === 'zh-mo' || s === 'zh-hant' || s.startsWith('zh-hant-')) return 'zh-tw';
  return s.split('-')[0] || 'en';
}

/**
 * 语言定向：空/缺 = 所有语言；否则归一化后比对（后台写 zh-CN 也能命中请求 zh）。
 *
 * 字段名兼容：运营后台写的是 `langs: []`（数组），早期设计稿写的是 `lang`。
 * 两个都要认——只认一个的后果是「后台选了只给日文看，结果所有人都在看」（E2E 抓到的真 bug）。
 */
function langMatches(item: BoardItem, lang: string): boolean {
  const list = Array.isArray(item.langs) ? item.langs : Array.isArray(item.lang) ? item.lang : [];
  if (list.length === 0) return true;
  return list.some((l) => normalizeLang(l) === lang);
}

// ---------------------------------------------------------------------------
// 清洗（受限 Markdown，服务端先过滤一层，客户端再渲染一层）
// ---------------------------------------------------------------------------

/** 去掉 HTML 标签 / 控制字符 / 危险协议串，并按长度截断。用于纯文本字段与正文兜底。 */
export function stripUnsafe(text: unknown, maxLen: number = BOARD_BODY_MAX): string {
  let s = String(text ?? '');
  s = s.replace(/<[^>\n]{0,400}>/g, ''); // 剥标签：<script> / <img onerror> / <iframe> 一并带走
  s = s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ''); // 保留 \n \t，其余控制字符清掉
  s = s.replace(/\b(?:javascript|vbscript|data)\s*:/gi, ''); // 残留的危险协议串（含被剥标签后的残片）
  s = s.trim();
  if (s.length > maxLen) s = `${s.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
  return s;
}

/** 链接白名单：https 绝对地址，或站内相对路径（`/` 开头且不是 `//` 协议相对外链）。其余作废。 */
export function sanitizeLinkUrl(raw: unknown): string | null {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  if (s.startsWith('/') && !s.startsWith('//')) return s.slice(0, 300);
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null; // http / javascript / data / file 全部拒绝
  return url.toString().slice(0, 300);
}

/**
 * 公告正文的受限 Markdown：只保留加粗/换行/`- ` 列表/https 链接；
 * 内联图片整段丢弃（防跟踪像素），不合规链接退化为纯文本标签。
 */
export function sanitizeLede(md: unknown, maxLen: number = BOARD_BODY_MAX): string {
  let s = String(md ?? '').replace(/\r\n?/g, '\n');
  s = s.replace(/!\[[^\]\n]{0,80}\]\([^)\n]{0,300}\)/g, '');
  s = s.replace(/\[([^\]\n]{1,80})\]\(\s*([^)\s]{1,300})\s*\)/g, (_m, label: string, url: string) => {
    const safe = sanitizeLinkUrl(url);
    const text = stripUnsafe(label, 80);
    return safe ? `[${text}](${safe})` : text;
  });
  return stripUnsafe(s, maxLen);
}

// ---------------------------------------------------------------------------
// 状态归一化
// ---------------------------------------------------------------------------

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/**
 * 归一化投放状态：形状不认识 → null（上层按「无投放」处理，fail-quiet）。
 * 版本号对不上也当 null：宁可不出广告，也不要按旧/未知形状渲染出乱数据。
 */
export function normalizeBoardState(raw: unknown): BoardStateV1 | null {
  let o: unknown = raw;
  if (typeof raw === 'string') {
    try {
      o = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const st = o as Record<string, unknown>;
  if (st.v !== undefined && Number(st.v) !== 1) return null;
  if (!Array.isArray(st.items)) return null;

  const slots: Partial<Record<BoardSlotId, { enabled?: boolean }>> = {};
  if (st.slots && typeof st.slots === 'object') {
    for (const id of BOARD_SLOT_IDS) {
      const s = (st.slots as Record<string, unknown>)[id];
      if (s && typeof s === 'object') slots[id] = { enabled: (s as { enabled?: unknown }).enabled === true };
    }
  }

  return {
    v: 1,
    tz: typeof st.tz === 'string' ? st.tz : undefined,
    updatedAt: typeof st.updatedAt === 'number' ? st.updatedAt : undefined,
    updatedBy: typeof st.updatedBy === 'string' ? st.updatedBy : undefined,
    slots,
    items: st.items.filter((it) => it && typeof it === 'object' && !Array.isArray(it)) as BoardItem[],
  };
}

/** 从 KV 原始字符串解析（读失败/坏 JSON 都返回 null，调用方不必 try/catch）。 */
export function parseBoardState(raw: string | null | undefined): BoardStateV1 | null {
  if (!raw) return null;
  return normalizeBoardState(raw);
}

// ---------------------------------------------------------------------------
// 轮换
// ---------------------------------------------------------------------------

/** FNV-1a 32 位：同输入恒定（桶内结果稳定，不抖动）。 */
function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * 权重轮换：把候选按 weight 展开成一条「环形袋子」（weight 9 → 占 9 格），
 * 起点由 `槽位 + kind + priority` 的哈希决定，再用**桶号**在环上前进一格。
 *
 * 为什么这么做（而不是每桶独立随机抽）：
 * - 每桶独立抽 → 只有 2 条广告时会连续好几个 5 分钟都是同一张，用户以为「广告没换」；
 * - 环形前进 → 每桶换一条，且出现频率仍与 weight 成正比（9 格 vs 1 格）。
 *
 * 最后再避让一次「和上一桶同一条」（`bag.length === 1` 时无从避让，直接返回）。
 */
function rotateGroup(group: BoardItem[], seed: string, bucket: number): BoardItem[] {
  if (group.length <= 1) return group;
  const weights = group.map((it) => clampInt(it.weight, 1, 10, 1));
  const bag: number[] = [];
  weights.forEach((w, i) => {
    for (let k = 0; k < w; k += 1) bag.push(i);
  });
  const len = bag.length;
  const start = fnv1a(seed) % len;
  const at = (b: number) => bag[(((start + b) % len) + len) % len];
  const prev = at(bucket - 1);
  let index = at(bucket);
  // 最多挪 len-1 次：袋子里不可能全是同一条（len ≥ 2 且至少有 2 个不同候选）
  for (let step = 0; step < len - 1 && index === prev; step += 1) {
    index = bag[(bag.indexOf(index) + 1) % len];
  }
  const chosen = group[index];
  return [chosen, ...group.filter((it) => it !== chosen)];
}

/** 同 kind 内：priority desc 分组，组内轮换；基准序按 id 排序（与 KV 里数组顺序无关，便于人工核对）。 */
function orderByPriority(list: BoardItem[], slot: string, bucket: number): BoardItem[] {
  const groups = new Map<number, BoardItem[]>();
  for (const it of list) {
    const p = clampInt(it.priority, 0, 100, 0);
    const g = groups.get(p);
    if (g) g.push(it);
    else groups.set(p, [it]);
  }
  const priorities = [...groups.keys()].sort((a, b) => b - a);
  const out: BoardItem[] = [];
  for (const p of priorities) {
    const g = groups.get(p) ?? [];
    const base = [...g].sort((a, b) => String(a.id ?? '').localeCompare(String(b.id ?? '')));
    out.push(...rotateGroup(base, `${slot}:${g[0]?.kind ?? ''}:${p}`, bucket));
  }
  return out;
}

// ---------------------------------------------------------------------------
// 出片
// ---------------------------------------------------------------------------

function cleanItem(item: BoardItem): ResolvedBoardItem {
  const rawLink = item.link && typeof item.link === 'object' ? item.link : null;
  const url = rawLink ? sanitizeLinkUrl(rawLink.url) : null;
  const rawImage = item.image && typeof item.image === 'object' ? item.image : null;
  // 素材键兼容两种写法：裸 id（`2026-12-09-abcd1234`）和带 KV 前缀的 `boardimg:<id>`
  // ——运营后台存的是后者（同一个值既当 KV 键又当引用），只认裸 id 会让广告图静默消失。
  const key = (() => {
    if (!rawImage || typeof rawImage.key !== 'string') return '';
    const id = rawImage.key.replace(/^boardimg:/, '');
    return BOARD_IMG_ID_RE.test(id) ? id : '';
  })();
  const mime = rawImage && typeof rawImage.mime === 'string' && BOARD_IMAGE_MIMES.has(rawImage.mime) ? rawImage.mime : undefined;

  return {
    id: stripUnsafe(item.id, 64),
    kind: item.kind,
    slot: stripUnsafe(item.slot, 40),
    priority: clampInt(item.priority, 0, 100, 0),
    weight: clampInt(item.weight, 1, 10, 1),
    title: stripUnsafe(item.title, BOARD_TITLE_MAX),
    body: sanitizeLede(item.body, BOARD_BODY_MAX),
    image: key
      ? { key, w: rawImage?.w, h: rawImage?.h, bytes: rawImage?.bytes, mime }
      : null,
    link: url ? { url, label: stripUnsafe(rawLink?.label, 40) } : null,
    lang: Array.isArray(item.lang) && item.lang.length ? item.lang.map((l) => normalizeLang(l)) : null,
  };
}

function isCandidate(item: BoardItem, slot: string, clock: BoardClock, lang: string): boolean {
  if (item.slot !== slot) return false;
  if (item.enabled !== true) return false; // 显式开启才投放（默认关）
  if (item.kind !== 'announcement' && item.kind !== 'ad') return false;
  if (!dateRangeMatches(item.dateRange, clock.date)) return false;
  if (!windowsMatch(item.windows, clock)) return false;
  return langMatches(item, lang);
}

/**
 * 判定顺序（与设计文档一致）：
 * 槽位未启用 → []；item.slot 匹配 → item.enabled → dateRange → windows → lang
 * → 公告整体先于广告 → 同 kind 内 priority desc → 同 priority 组内 weight 轮换 → 最多 BOARD_MAX_ITEMS 条。
 *
 * 返回的 `items[0]` 是「现在该展示的那一条」；其余是候选（客户端可预取，也便于后台预览）。
 * 有公告时广告仍会出现在候选位——展示位只取第一条，所以「公告优先」成立。
 */
export function resolveBoard(state: unknown, opts: ResolveOptions): BoardResolution {
  const nowMs = Number.isFinite(opts.nowMs) ? Number(opts.nowMs) : Date.now();
  const empty: BoardResolution = { items: [], resolvedAt: nowMs };

  const catalog = SLOTS[opts.slot as BoardSlotId];
  if (!catalog) return empty;

  const st = normalizeBoardState(state);
  if (!st) return empty;

  const slotState = st.slots?.[catalog.id];
  if (!slotState || slotState.enabled !== true) return empty; // 预留位默认关

  const clock = boardClock(nowMs, opts.timeZone ?? st.tz ?? BOARD_TZ);
  const lang = normalizeLang(opts.lang);

  const candidates = st.items.filter((it) => isCandidate(it, catalog.id, clock, lang));
  if (candidates.length === 0) return empty;

  const bucket = bucketOf(nowMs);
  const ordered = [
    ...orderByPriority(candidates.filter((i) => i.kind === 'announcement'), catalog.id, bucket),
    ...orderByPriority(candidates.filter((i) => i.kind === 'ad'), catalog.id, bucket),
  ];

  return { items: ordered.slice(0, BOARD_MAX_ITEMS).map(cleanItem), resolvedAt: nowMs };
}

/** 响应体映射（字段集合即客户端契约）。 */
export function toPublicItem(item: ResolvedBoardItem): BoardPublicItem {
  return {
    id: item.id,
    kind: item.kind,
    slot: item.slot,
    title: item.title,
    body: item.body,
    imageUrl: item.image ? `/api/board-img/${item.image.key}` : null,
    link: item.link ? { url: item.link.url, label: item.link.label } : null,
    lang: item.lang,
    priority: item.priority,
    weight: item.weight,
  };
}

// ---------------------------------------------------------------------------
// 缓存
// ---------------------------------------------------------------------------

/** 轮换/ETag 共用时间桶编号。 */
export function bucketOf(nowMs: number): number {
  return Math.floor(nowMs / BOARD_BUCKET_MS);
}

/** ETag = sha-256(输入) 前 8 字节 = 16 hex（够用且短，边缘头部不臃肿）。 */
export async function boardEtag(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(digest)]
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** `If-None-Match` 比对：容忍 `W/` 前缀、引号与逗号列表（代理/CDN 会改写这些形态）。 */
export function etagMatches(header: string | null | undefined, etag: string): boolean {
  if (!header) return false;
  const norm = (s: string): string => s.trim().replace(/^W\//, '').replace(/"/g, '');
  const target = norm(etag);
  return header.split(',').some((part) => norm(part) === target);
}
