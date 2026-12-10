// Telemetry helpers（离线 node --test 可测的纯逻辑层）——匿名使用遥测（安装/启动/每日心跳/卸载）。
//
// 职责边界：事件白名单 + 请求体严格校验 + 行映射 + 限速键/SQL，Pages Function 只做薄胶水。
//
// 隐私红线（与 stats / restore-events 同级）：
// - 持久层**只有**下面这张字段表：无 IP、无 UA、无 Cookie、无 referer；
// - 地区判定：国家码来自 Cloudflare 边缘头 `CF-IPCountry`，**请求期读取一次**后只落两字母国家码，
//   IP 本身不写库、不落日志；不读 UA / Cookie / referer；
// - 国家码**只认服务端头**：请求体里自带的 `country` 一律忽略（请求体可伪造）；
// - 绝不采集序列号 / 主机名 / 用户名 / 文件内容 / 路径（字段表里根本没有这些列）；
// - `installId` 是客户端本地随机生成的 UUID，可在设置里重置，不关联任何账号。
//
// 校验策略：**未知字段一律丢弃**；已知字段类型/范围/长度不合规 → 整条拒绝（400，不写库）。
// 这样客户端升级多带字段不会炸，但脏数据也进不来。
import { KNOWN_APPS } from './stats.ts';

/** 事件类型白名单（其他一律 400）。 */
export const TELEMETRY_EVENTS: Set<string> = new Set(['install', 'start', 'daily', 'uninstall']);

/** 允许的上报来源（仅诊断用，不影响聚合）。 */
export const TELEMETRY_SOURCES: Set<string> = new Set(['installer', 'tray', 'daily']);

/** 请求体大小上限：正常一条 ≈ 500B；4KB 足够且防垃圾。 */
export const TELEMETRY_MAX_BODY_BYTES = 4096;

/** `managedApps` 最多 20 个（服务端白名单过滤后再截断）。 */
export const MANAGED_APPS_MAX = 20;

/** 字符串字段长度上限（含 deviceModel / cpu / gpu 等）。 */
export const TELEMETRY_STR_MAX = 120;

/** ISO-3166-1 alpha-2 国家码形状（大写两位字母）。 */
export const COUNTRY_RE = /^[A-Z]{2}$/;

/** Cloudflare 的特殊值：`XX` = 未知，`T1` = Tor 出口 —— 都按「不知道」处理（空串，不当国家统计）。 */
const COUNTRY_UNKNOWN = new Set(['XX', 'T1']);

/** 同 installId 每分钟请求上限（超限 429，不写库）。 */
export const RATE_LIMIT_PER_MINUTE = 20;

/** 明细保留天数（超过即删：免费层 D1 存储 5GB，必须设保留期）。 */
export const TELEMETRY_RETENTION_DAYS = 90;

/** 限速计数器保留窗口（分钟级桶，10 分钟足够覆盖分钟边界）。 */
export const RATE_WINDOW_MINUTES = 10;

export type TelemetryEventType = 'install' | 'start' | 'daily' | 'uninstall';
export type TelemetrySource = 'installer' | 'tray' | 'daily';

/** 校验通过的事件（字段与 D1 列一一对应，缺省值已填）。 */
export interface TelemetryEvent {
  event: TelemetryEventType;
  installId: string;
  appVersion: string;
  os: string;
  osVersion: string;
  arch: string;
  deviceModel: string;
  cpu: string;
  cpuCores: number;
  memGB: number;
  diskGB: number;
  diskFreeGB: number;
  gpu: string;
  gpuDriver: string;
  screen: string;
  locale: string;
  /** 界面语言（i18next id，如 zh-CN / en / ja；空串 = 未上报或取值非法）。 */
  uiLang: string;
  /** 设备所在国家/地区（ISO-3166-1 alpha-2 大写；空串 = 取不到，来自边缘头而非请求体）。 */
  country: string;
  managedApps: string[];
  source: TelemetrySource;
}

export type ParseResult = { ok: true; event: TelemetryEvent } | { ok: false; error: string };

const INSTALL_ID_RE = /^[0-9a-f-]{36}$/;
const VERSION_RE = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]{1,20})?$/;
const OS_VERSION_RE = /^[0-9][0-9A-Za-z._()+\- ]{0,39}$/;
const SCREEN_RE = /^\d{3,5}x\d{3,5}$/;
const LOCALE_RE = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
/** 桌面端 `src/lib/langs.json` 的 13 个就绪 id（已知语种，原样落库）。 */
export const UI_LANGS = new Set(['en', 'zh-CN', 'zh-TW', 'ja', 'ko', 'hi', 'vi', 'tr', 'pt', 'id', 'fr', 'de', 'es']);
/**
 * 界面语言 id 的形状约束（BCP-47 子集）：2-3 位主语言 + 最多 3 段子标签，只有字母数字和 `-`。
 *
 * 为什么不只认 `UI_LANGS`：桌面端只上报归一化后的 id，一旦发布第 14 个语种（如 `pl`），
 * 旧版服务端会把新语种静默记成空串 → 后台看不到该语言的真实需求。按形状放行 +
 * 长度上限 12 既能前向兼容新语种，也仍然挡住任意文本（脏数据不进库、不报 400）。
 */
export const UI_LANG_ID_RE = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
export const UI_LANG_MAX_LEN = 12;
// 可打印字符（拒绝控制字符 / 换行 / 制表符：防日志注入与多行注入）
const PRINTABLE_RE = /^[\x20-\x7E\u00A0-\uFFFF]+$/;

/** 可选字符串：缺省 → ''；给了但类型/长度/字符不合规 → null（整条拒绝）。 */
function optStr(v: unknown, max = TELEMETRY_STR_MAX): string | null {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (s === '') return '';
  if (s.length > max) return null;
  return PRINTABLE_RE.test(s) ? s : null;
}

/** 必填字符串（同样拒绝空串）。 */
function reqStr(v: unknown, max = TELEMETRY_STR_MAX): string | null {
  const s = optStr(v, max);
  return s ? s : null;
}

/** 界面语言归一化：已知 id → 原样；形状合法 → 原样；其他（含非字符串/超长/含非法字符）→ ''。 */
export function normalizeUiLang(v: unknown): string {
  if (typeof v !== 'string') return '';
  const s = v.trim();
  if (s === '') return '';
  if (UI_LANGS.has(s)) return s;
  if (s.length > UI_LANG_MAX_LEN) return '';
  return UI_LANG_ID_RE.test(s) ? s : '';
}

/**
 * 国家码归一化：只接受边缘头给的两字母码。
 * 空/非字符串/形状不符/`XX`/`T1` → ''（宁可少一个维度，也不要造一个「国家 XX」）。
 */
export function normalizeCountry(raw: string | null | undefined): string {
  if (typeof raw !== 'string') return '';
  const s = raw.trim().toUpperCase();
  if (!COUNTRY_RE.test(s)) return '';
  return COUNTRY_UNKNOWN.has(s) ? '' : s;
}

/** 可选整数：缺省 → 0；越界/非整数 → null。 */
function optInt(v: unknown, min: number, max: number): number | null {
  if (v === undefined || v === null) return 0;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) return null;
  return v;
}

/**
 * 严格校验 POST body。成功返回已归一化事件，失败返回错误码（→ 400）。
 * 未知字段全部忽略（前向兼容）；白名单/范围/长度任一不合规即拒绝。
 *
 * `countryRaw` 只能由调用方从**边缘头**（`CF-IPCountry`）取；body 里同名字段一律忽略（防伪造）。
 */
export function parseTelemetry(body: unknown, countryRaw?: string | null): ParseResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  const o = body as Record<string, unknown>;

  if (o.v !== 1) return { ok: false, error: 'unsupported version' };

  const event = typeof o.event === 'string' ? o.event : '';
  if (!TELEMETRY_EVENTS.has(event)) return { ok: false, error: 'unknown event' };

  if (typeof o.installId !== 'string' || !INSTALL_ID_RE.test(o.installId)) return { ok: false, error: 'bad installId' };

  if (typeof o.appVersion !== 'string' || !VERSION_RE.test(o.appVersion)) return { ok: false, error: 'bad appVersion' };

  if (o.os !== 'windows' && o.os !== 'macos') return { ok: false, error: 'bad os' };
  if (o.arch !== 'x64' && o.arch !== 'arm64') return { ok: false, error: 'bad arch' };

  const source = typeof o.source === 'string' && TELEMETRY_SOURCES.has(o.source) ? (o.source as TelemetrySource) : 'daily';

  const osVersion = optStr(o.osVersion, 40);
  if (osVersion === null || (osVersion !== '' && !OS_VERSION_RE.test(osVersion))) return { ok: false, error: 'bad osVersion' };

  const screen = optStr(o.screen, 12);
  if (screen === null || (screen !== '' && !SCREEN_RE.test(screen))) return { ok: false, error: 'bad screen' };

  const locale = optStr(o.locale, 20);
  if (locale === null || (locale !== '' && !LOCALE_RE.test(locale))) return { ok: false, error: 'bad locale' };

  // uiLang：白名单语种原样落库；形状合法的未知语种也保留（前向兼容）；其余一律记空串。
  // 无论哪种情况都不拒绝整条事件（不能因为界面语言脏值丢掉一条安装/启动记录）。
  const uiLang = normalizeUiLang(o.uiLang);
  // 国家码只来自参数（服务端读的边缘头），绝不从 body 取 —— body 可伪造。
  const country = normalizeCountry(countryRaw);

  const deviceModel = optStr(o.deviceModel);
  const cpu = optStr(o.cpu);
  const gpu = optStr(o.gpu);
  const gpuDriver = optStr(o.gpuDriver, 40);
  if (deviceModel === null || cpu === null || gpu === null || gpuDriver === null) return { ok: false, error: 'bad text field' };

  // 范围按真实机器给足但没有意义的天文数字（0 = 客户端没拿到，不是错误）
  const cpuCores = optInt(o.cpuCores, 0, 512);
  const memGB = optInt(o.memGB, 0, 4096);
  const diskGB = optInt(o.diskGB, 0, 1_000_000);
  const diskFreeGB = optInt(o.diskFreeGB, 0, 1_000_000);
  if (cpuCores === null || memGB === null || diskGB === null || diskFreeGB === null) {
    return { ok: false, error: 'bad numeric field' };
  }

  // managedApps：必须是 registry 里的 appId（白名单过滤），去重后最多 20 个
  let managedApps: string[] = [];
  if (o.managedApps !== undefined && o.managedApps !== null) {
    if (!Array.isArray(o.managedApps)) return { ok: false, error: 'bad managedApps' };
    const seen = new Set<string>();
    for (const raw of o.managedApps) {
      if (typeof raw !== 'string') return { ok: false, error: 'bad managedApps' };
      if (!KNOWN_APPS.has(raw)) return { ok: false, error: 'unknown managed app' };
      seen.add(raw);
    }
    managedApps = [...seen].slice(0, MANAGED_APPS_MAX);
  }

  return {
    ok: true,
    event: {
      event: event as TelemetryEventType,
      installId: o.installId,
      appVersion: o.appVersion,
      os: o.os,
      osVersion,
      arch: o.arch,
      deviceModel,
      cpu,
      cpuCores,
      memGB,
      diskGB,
      diskFreeGB,
      gpu,
      gpuDriver,
      screen,
      locale,
      uiLang,
      country,
      managedApps,
      source,
    },
  };
}

/** UTC 日界（`YYYY-MM-DD`）：聚合按 UTC 日分片，与 stats 的窗口一致。 */
export function dayUTC(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** 幂等写入：同 (day, install_id, event) 覆盖而非追加（客户端重试不会重复计数）。 */
export const INSERT_SQL = `INSERT OR REPLACE INTO telemetry (
  day, install_id, event, app_version, os, os_version, arch, device_model,
  cpu, cpu_cores, mem_gb, disk_gb, disk_free_gb, gpu, gpu_driver, screen,
  locale, ui_lang, country, managed_apps, created_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** D1 bind 参数（顺序与 INSERT_SQL 的列一一对应）。 */
export function rowParams(ev: TelemetryEvent, day: string, nowMs: number): unknown[] {
  return [
    day,
    ev.installId,
    ev.event,
    ev.appVersion,
    ev.os,
    ev.osVersion,
    ev.arch,
    ev.deviceModel,
    ev.cpu,
    ev.cpuCores,
    ev.memGB,
    ev.diskGB,
    ev.diskFreeGB,
    ev.gpu,
    ev.gpuDriver,
    ev.screen,
    ev.locale,
    ev.uiLang,
    ev.country,
    JSON.stringify(ev.managedApps),
    nowMs,
  ];
}

/**
 * 限速计数（**1 条 SQL = 自增 + 读回**，成本 = 1 次行写入）。
 * 选择 D1 而非 KV：KV 免费层仅 1,000 写/日，且与 /api/stats 的 flush 共用；
 * D1 免费层 100k 行写入/日，分钟级计数落 D1 更省。
 */
export const RATE_SQL = `INSERT INTO telemetry_rate (install_id, minute, count) VALUES (?, ?, 1)
ON CONFLICT(install_id, minute) DO UPDATE SET count = count + 1
RETURNING count`;

/** 按分钟取桶（同分钟内的请求共用一行）。 */
export function minuteBucket(nowMs: number): number {
  return Math.floor(nowMs / 60000);
}

/** 超过每分钟上限 → true（调用方回 429 且不写明细）。 */
export function isRateLimited(count: unknown): boolean {
  return typeof count === 'number' && count > RATE_LIMIT_PER_MINUTE;
}

/** 保留期清理 SQL（明细 + 限速桶），在聚合重算时顺手执行。 */
export const PRUNE_SQL = [
  'DELETE FROM telemetry WHERE day < ?',
  'DELETE FROM telemetry_rate WHERE minute < ?',
] as const;
