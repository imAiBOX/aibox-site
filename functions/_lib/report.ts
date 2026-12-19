// 一键上报（错误上报）——纯逻辑层：请求体校验 + 指纹 + 脱敏 + SQL 常量。
//
// 设计定稿见 notebook `error-report-oneclick-20261215`。要点：
// - **只做用户主动点「一键上报」**，绝不做静默自动上报（隐私红线）。
// - 服务端 fail-quiet：任何异常都回 200（客户端不该因为上报失败而报错或重试）。
// - 防重复三层（全部服务端判定）：
//   1) 同机（install_hash）24h 内 ≤ 10 份，超了只回 deduped、不写库；
//   2) 指纹 `sha256(error_code|step|app_id|大版本|os)` 聚合到一行，人数只是计数；
//   3) 同机同指纹 24h 内只 count+1，不加明细行。
//
// 隐私：持久层**没有** IP / UA / referer / 主机名 / 用户名 / 文件路径原文列。
// 请求体里能带的只有：脱敏后的诊断文本、步骤时间线、版本/系统/架构/语言、不可逆的 install_hash、可选昵称。
// 服务端**再脱敏一遍**（客户端已脱敏，这里是不信任客户端的第二道）。

/** 协议版本（客户端带 `v`；将来换形状时按版本分流）。 */
export const REPORT_VERSION = 1;

/** 请求体上限：正常一份 ≈ 1~2KB；48KB 是设计上限（Rust 侧截断，服务端再挡一次）。 */
export const REPORT_MAX_BODY_BYTES = 48 * 1024;

/** 诊断文本上限（超出截断并标 `truncated`）。 */
export const REPORT_DIAG_MAX = 32 * 1024;

/** 时间线上限（只保留最近 N 步）。 */
export const REPORT_TIMELINE_MAX = 20;

/** 一句话现象描述上限。 */
export const REPORT_SUMMARY_MAX = 500;

/** 昵称上限（可空）。 */
export const REPORT_NICKNAME_MAX = 32;

/** 同机每天（滚动 24h）最多上报份数；超了只回 deduped，不写库。 */
export const REPORT_DEVICE_DAILY_LIMIT = 10;

/** 同机同指纹的去重窗口。 */
export const DEDUPE_WINDOW_MS = 24 * 60 * 60 * 1000;

/** 明细保留天数（超期按概率清理；D1 免费层存储有限）。 */
export const REPORT_RETENTION_DAYS = 90;

/** 清理概率分母（约每 100 次上报清一次，避免每次上报都多一条 DELETE）。 */
export const CLEANUP_EVERY = 100;

/** 失败步骤白名单（未知一律 `other`，不拒绝 —— 新步骤不该让上报失败）。 */
export const REPORT_STEPS = new Set([
  'probe',
  'download',
  'verify',
  'extract',
  'exec',
  'apply',
  'config',
  'install',
  'launch',
  'manage',
  'relay',
  'license',
  'other',
]);

/** `install_hash`：64 位小写 hex（sha256 不可逆）。 */
export const INSTALL_HASH_RE = /^[0-9a-f]{64}$/;

/** 语义化版本（客户端可能带前后缀，如 0.1.68-beta.1）。 */
const VERSION_RE = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]{1,20})?$/;

/** 系统标识。 */
const OS_SET = new Set(['macos', 'windows', 'linux']);

/** 架构标识。 */
const ARCH_SET = new Set(['x64', 'arm64', 'x86', 'universal']);

/** 界面语言 id 形状（2-3 位主语言 + 最多 3 段子标签）。 */
const LANG_RE = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/;

/** 错误码形状（大写单词 + 下划线；`UNKNOWN` 也合规）。 */
const CODE_RE = /^[A-Z][A-Z0-9_]{0,63}$/;

/** appId / appName 形状（registry id 是 kebab-case；名字允许空格与中英混排）。 */
const APP_ID_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/;

/** 时间线里每一步的状态。 */
const STATUS_SET = new Set(['start', 'ok', 'fail', 'skip']);

/** 可打印字符（拒绝控制字符：防日志注入与多行注入）。换行/制表符单独放行在诊断文本里。 */
const PRINTABLE_RE = /^[\x20-\x7E\u00A0-\uFFFF]+$/;

/** 诊断文本允许换行与制表符（多行日志），但仍拒绝其他控制字符。 */
const MULTILINE_RE = /^[\x09\x0A\x0D\x20-\x7E\u00A0-\uFFFF]*$/;

export interface ReportTimelineEntry {
  /** epoch ms */
  at: number;
  step: string;
  status: 'start' | 'ok' | 'fail' | 'skip';
  detail: string;
}

export interface ReportPayload {
  v: number;
  installHash: string;
  appVersion: string;
  os: string;
  arch: string;
  osVersion: string;
  lang: string;
  errorCode: string;
  step: string;
  appId: string;
  appName: string;
  summary: string;
  timeline: ReportTimelineEntry[];
  diag: string;
  truncated: boolean;
  nickname: string;
}

export type ParseReportResult = { ok: true; report: ReportPayload } | { ok: false; error: string };

function optStr(v: unknown, max: number): string | null {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (s === '') return '';
  if (s.length > max) return null;
  return PRINTABLE_RE.test(s) ? s : null;
}

function optMultiline(v: unknown, max: number): { text: string; truncated: boolean } | null {
  if (v === undefined || v === null) return { text: '', truncated: false };
  if (typeof v !== 'string') return null;
  const raw = v.replace(/\r\n?/g, '\n');
  if (!MULTILINE_RE.test(raw)) return null;
  if (raw.length > max) return { text: raw.slice(0, max), truncated: true };
  return { text: raw, truncated: false };
}

/**
 * 请求体校验：**未知字段一律丢弃**；已知字段类型/形状不合规 → 整条拒绝。
 * 这样客户端升级多带字段不会炸，脏数据也进不来。
 */
export function parseReport(body: unknown): ParseReportResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  const b = body as Record<string, unknown>;

  const v = b.v === undefined ? REPORT_VERSION : b.v;
  if (v !== REPORT_VERSION) return { ok: false, error: 'unsupported version' };

  if (typeof b.installHash !== 'string' || !INSTALL_HASH_RE.test(b.installHash.trim().toLowerCase())) {
    return { ok: false, error: 'bad installHash' };
  }
  const installHash = b.installHash.trim().toLowerCase();

  const appVersion = typeof b.appVersion === 'string' ? b.appVersion.trim() : '';
  if (!VERSION_RE.test(appVersion)) return { ok: false, error: 'bad appVersion' };

  const os = typeof b.os === 'string' ? b.os.trim().toLowerCase() : '';
  if (!OS_SET.has(os)) return { ok: false, error: 'bad os' };

  const archRaw = typeof b.arch === 'string' ? b.arch.trim().toLowerCase() : '';
  const arch = ARCH_SET.has(archRaw) ? archRaw : '';

  const osVersion = optStr(b.osVersion, 40);
  if (osVersion === null) return { ok: false, error: 'bad osVersion' };

  const langRaw = typeof b.lang === 'string' ? b.lang.trim() : '';
  const lang = LANG_RE.test(langRaw) && langRaw.length <= 12 ? langRaw : '';

  const codeRaw = typeof b.errorCode === 'string' ? b.errorCode.trim().toUpperCase() : '';
  const errorCode = codeRaw === '' ? 'UNKNOWN' : CODE_RE.test(codeRaw) ? codeRaw : null;
  if (errorCode === null) return { ok: false, error: 'bad errorCode' };

  const stepRaw = typeof b.step === 'string' ? b.step.trim().toLowerCase() : '';
  const step = REPORT_STEPS.has(stepRaw) ? stepRaw : 'other';

  const appIdRaw = typeof b.appId === 'string' ? b.appId.trim() : '';
  const appId = APP_ID_RE.test(appIdRaw) ? appIdRaw : '';

  const appName = optStr(b.appName, 80);
  if (appName === null) return { ok: false, error: 'bad appName' };

  const summary = optStr(b.summary, REPORT_SUMMARY_MAX);
  if (summary === null) return { ok: false, error: 'bad summary' };

  const nickname = optStr(b.nickname, REPORT_NICKNAME_MAX);
  if (nickname === null) return { ok: false, error: 'bad nickname' };

  const diag = optMultiline(b.diag, REPORT_DIAG_MAX);
  if (diag === null) return { ok: false, error: 'bad diag' };

  const timeline = parseTimeline(b.timeline);
  if (timeline === null) return { ok: false, error: 'bad timeline' };

  return {
    ok: true,
    report: {
      v: REPORT_VERSION,
      installHash,
      appVersion,
      os,
      arch,
      osVersion,
      lang,
      errorCode,
      step,
      appId,
      appName,
      summary,
      timeline,
      diag: diag.text,
      truncated: diag.truncated || b.truncated === true,
      nickname,
    },
  };
}

function parseTimeline(v: unknown): ReportTimelineEntry[] | null {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) return null;
  const out: ReportTimelineEntry[] = [];
  for (const item of v.slice(-REPORT_TIMELINE_MAX)) {
    if (typeof item !== 'object' || item === null) return null;
    const e = item as Record<string, unknown>;
    const at = typeof e.at === 'number' && Number.isFinite(e.at) ? Math.trunc(e.at) : 0;
    if (at < 0) return null;
    const stepRaw = typeof e.step === 'string' ? e.step.trim().toLowerCase() : '';
    const step = REPORT_STEPS.has(stepRaw) ? stepRaw : 'other';
    const statusRaw = typeof e.status === 'string' ? e.status.trim().toLowerCase() : '';
    if (!STATUS_SET.has(statusRaw)) return null;
    const detail = optStr(e.detail, 200);
    if (detail === null) return null;
    out.push({ at, step, status: statusRaw as ReportTimelineEntry['status'], detail });
  }
  return out;
}

/** 大版本（`0.1.68` → `0.1`）：同一功能的补丁版本归到一组，避免指纹被版本号打散。 */
export function majorOf(version: string): string {
  const parts = version.split(/[.+-]/);
  return parts.length >= 2 ? `${parts[0]}.${parts[1]}` : version;
}

/**
 * 指纹：`sha256(error_code|step|app_id|大版本|os)`。
 * 只做精确归并 —— 不做模糊聚类（把两个不同故障并在一起比不归类更糟）。
 */
export async function fingerprintOf(
  report: Pick<ReportPayload, 'errorCode' | 'step' | 'appId' | 'appVersion' | 'os'>,
): Promise<string> {
  const key = [report.errorCode, report.step, report.appId, majorOf(report.appVersion), report.os].join('|');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** 敏感模式（与客户端 Rust `redact.rs` 同规则，服务端第二道）。 */
const SENSITIVE_PATTERNS: Array<[RegExp, (m: string) => string]> = [
  [/sk-[A-Za-z0-9_-]{8,}/g, () => 'sk-****'],
  [/ABX(?:-[A-Z0-9]{4}){1,8}/gi, () => 'ABX-****'],
  [/\bABX[A-Z0-9]{16,}\b/gi, () => 'ABX-****'],
  [/api[_-]?key\s*[:=]\s*\S+/gi, () => 'api_key=****'],
  [/authorization\s*:\s*bearer\s+\S+/gi, () => 'authorization: Bearer ****'],
  [/(?:anthropic|openai|openrouter|tokenshubs)/gi, () => '[redacted]'],
  // 家目录（mac / linux / windows）——只留 `~`，不暴露用户名
  [/\/Users\/[^/\s]+/g, () => '~'],
  [/\/home\/[^/\s]+/g, () => '~'],
  [/[A-Za-z]:\\\\?Users\\\\?[^\\\s]+/g, () => '~'],
];

/** 服务端脱敏（幂等；对已脱敏文本再跑一次结果不变）。 */
export function redactText(text: string): string {
  let out = text;
  for (const [re, fn] of SENSITIVE_PATTERNS) out = out.replace(re, (m) => fn(m));
  return out;
}

/** 整份上报的脱敏（诊断文本 + 现象 + 时间线 + 昵称 + 应用名）。 */
export function redactReport(report: ReportPayload): ReportPayload {
  return {
    ...report,
    summary: redactText(report.summary),
    diag: redactText(report.diag),
    nickname: redactText(report.nickname),
    appName: redactText(report.appName),
    timeline: report.timeline.map((e) => ({ ...e, detail: redactText(e.detail) })),
  };
}

/** 版本列表归并：新的排前面、去重、最多 5 个（后台一眼能看出「哪些版本还在报」）。 */
export function mergeVersions(existing: string | null | undefined, version: string): string {
  let list: string[] = [];
  if (existing) {
    try {
      const parsed = JSON.parse(existing);
      if (Array.isArray(parsed)) list = parsed.filter((x): x is string => typeof x === 'string');
    } catch {
      list = [];
    }
  }
  const next = [version, ...list.filter((x) => x !== version)].slice(0, 5);
  return JSON.stringify(next);
}

/** 是否该做一次保留期清理（约每 100 次上报一次）。 */
export function shouldCleanup(roll = Math.random() * CLEANUP_EVERY): boolean {
  return roll < 1;
}

// ── SQL ─────────────────────────────────────────────────────────────────────
/** 24h 内同机的上报份数（限频判据）。 */
export const RATE_SQL = `SELECT COUNT(*) AS n FROM error_report_events WHERE install_hash = ?1 AND created_at >= ?2`;

/** 24h 内同机同指纹是否已经报过（去重判据）。 */
export const DEDUPE_SQL = `SELECT id FROM error_report_events WHERE fingerprint = ?1 AND install_hash = ?2 AND created_at >= ?3 LIMIT 1`;

/** 该指纹历史上是否已有这个设备（决定 devices 是否 +1）。 */
export const DEVICE_SEEN_SQL = `SELECT id FROM error_report_events WHERE fingerprint = ?1 AND install_hash = ?2 LIMIT 1`;

/** 读聚合行（拿 versions 做归并）。 */
export const AGG_SQL = `SELECT versions FROM error_reports WHERE fingerprint = ?1`;

/** 写明细行。 */
export const EVENT_INSERT_SQL = `INSERT INTO error_report_events (fingerprint, install_hash, created_at, app_version, os, error_code, step, payload)
VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`;

/**
 * 聚合行 UPSERT：人数只在「该设备第一次报这个指纹」时 +1（`?2` 传 0/1）。
 * `last_payload` 永远覆盖成最新一份（后台详情看「最近一次」）。
 */
export const AGG_UPSERT_SQL = `INSERT INTO error_reports
  (fingerprint, error_code, step, app_id, major, os, count, devices, first_seen, last_seen, versions, summary, status, note, last_payload)
VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, 1, ?7, ?7, ?8, ?9, 'open', '', ?10)
ON CONFLICT(fingerprint) DO UPDATE SET
  count = error_reports.count + 1,
  devices = error_reports.devices + ?11,
  last_seen = excluded.last_seen,
  versions = excluded.versions,
  summary = CASE WHEN excluded.summary <> '' THEN excluded.summary ELSE error_reports.summary END,
  last_payload = excluded.last_payload`;

/** 只 count+1（同机同指纹 24h 内重复上报）。 */
export const AGG_BUMP_SQL = `UPDATE error_reports
SET count = count + 1, last_seen = ?2, versions = ?3, last_payload = ?4
WHERE fingerprint = ?1`;

/** 保留期清理（明细 90 天）。 */
export const CLEANUP_SQL = `DELETE FROM error_report_events WHERE created_at < ?1`;
