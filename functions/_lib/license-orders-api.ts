// 订单 / 发码的 D1 胶水层（SQL 只出现在这里，判定在 `license-orders.ts`）。
//
// 发码这件事**刻意复用** `writeActivation`（先改码、再写设备、失败补偿），
// 而不是在这里重新写一遍绑定逻辑：绑定规则一旦有两份实现，迟早会有一份先被改。
//
// 额度账（免费层 10 万行写/日）：
//   下单 = 1 行（订单）+ 2 行（限速桶）；
//   回调发码 = 1 行（码）+ 1 行（码置 active 的 UPDATE 也算 1 行写）+ 1 行（设备 upsert）+ 1 行（订单置 paid）。
// 一张单从下单到拿到码 ≈ 8 行写，远低于额度；这里没有任何批量刷新的路径。
import { randomCode } from './license.ts';
import { writeActivation, type LicenseDb } from './license-api.ts';
import { normalizeOrderStatus, type OrderRow } from './license-orders.ts';

const READ_ORDER_SQL = `SELECT reference, device_hash, os, app_version, amount, asset, chain_key, status,
  code, aipay_order_id, created_at, paid_at, raw FROM license_orders WHERE reference = ?`;

/** 归一化库里读出的行（字段被手工改过也不能让判定崩）。 */
function normalizeOrderRow(row: Record<string, unknown>, reference: string): OrderRow {
  const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    reference: str(row.reference) || reference,
    device_hash: str(row.device_hash),
    os: str(row.os),
    app_version: str(row.app_version),
    amount: str(row.amount),
    asset: str(row.asset),
    chain_key: str(row.chain_key),
    status: str(row.status) || 'pending',
    code: str(row.code),
    aipay_order_id: str(row.aipay_order_id),
    created_at: num(row.created_at),
    paid_at: num(row.paid_at),
    raw: str(row.raw),
  };
}

export async function readOrder(db: LicenseDb, reference: string): Promise<OrderRow | null> {
  const row = await db.prepare(READ_ORDER_SQL).bind(reference).first<Record<string, unknown>>();
  return row ? normalizeOrderRow(row, reference) : null;
}

const INSERT_ORDER_SQL = `INSERT INTO license_orders
  (reference, device_hash, os, app_version, amount, asset, chain_key, status, code, aipay_order_id, created_at, paid_at, raw)
VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', '', ?, ?, 0, ?)`;

export interface NewOrder {
  reference: string;
  deviceHash: string;
  os: string;
  appVersion: string;
  amount: string;
  asset: string;
  chainKey: string;
  aipayOrderId: string;
  nowMs: number;
  raw: string;
}

/** 建单落库（`reference` 是主键：aipay 重发同一个 reference 会写失败，走不到这里第二次）。 */
export async function insertOrder(db: LicenseDb, o: NewOrder): Promise<void> {
  await db
    .prepare(INSERT_ORDER_SQL)
    .bind(o.reference, o.deviceHash, o.os, o.appVersion, o.amount, o.asset, o.chainKey, o.aipayOrderId, o.nowMs, o.raw.slice(0, 2000))
    .run();
}

const MARK_PAID_SQL = `UPDATE license_orders SET status = 'paid', paid_at = ?, code = ? WHERE reference = ?`;

/** 置 paid 并写回码。**只在本地状态还不是 paid 时调用**（幂等由调用方先判）。 */
export async function markOrderPaid(db: LicenseDb, args: { reference: string; code: string; nowMs: number }): Promise<void> {
  await db.prepare(MARK_PAID_SQL).bind(args.nowMs, args.code, args.reference).run();
}

const SET_STATUS_SQL = `UPDATE license_orders SET status = ? WHERE reference = ? AND status = 'pending'`;

/** 同步 `expired` / `cancelled`（只从 pending 改，已 paid 的单不能被迟到的回调打回去）。 */
export async function setOrderStatus(db: LicenseDb, args: { reference: string; status: string }): Promise<void> {
  const status = normalizeOrderStatus(args.status);
  if (status === 'pending' || status === 'paid') return;
  await db.prepare(SET_STATUS_SQL).bind(status, args.reference).run();
}

/**
 * 按 aipay 订单号反查（回调的兼容路径）。
 *
 * 正常情况下 `license_orders.reference` 就是 aipay 的 reference，主键直查即可；
 * 这一条是给「reference 与 aipay 内部 id 不是同一个东西」的历史行兵底的。
 */
const READ_ORDER_BY_AIPAY_ID_SQL = `SELECT reference, device_hash, os, app_version, amount, asset, chain_key, status,
  code, aipay_order_id, created_at, paid_at, raw FROM license_orders WHERE aipay_order_id = ? LIMIT 1`;

export async function readOrderByAipayId(db: LicenseDb, aipayOrderId: string): Promise<OrderRow | null> {
  if (!aipayOrderId) return null;
  const row = await db.prepare(READ_ORDER_BY_AIPAY_ID_SQL).bind(aipayOrderId).first<Record<string, unknown>>();
  return row ? normalizeOrderRow(row, String(row.reference ?? aipayOrderId)) : null;
}

/**
 * 该设备是否已有**有效**的激活（`license_devices` 有行且码没被吊销）。
 *
 * 用 JOIN 而不是两次查：一次往返，且「设备行存在但码已被吊销」能正确判成未激活
 * （否则买过又退款的用户会被永久挡住购买入口）。
 */
const DEVICE_ACTIVE_SQL = `SELECT c.status AS status FROM license_devices d
  LEFT JOIN license_codes c ON c.code = d.code WHERE d.device_hash = ?`;

export async function deviceHasActiveCode(db: LicenseDb, deviceHash: string): Promise<boolean> {
  const row = await db.prepare(DEVICE_ACTIVE_SQL).bind(deviceHash).first<{ status?: unknown }>();
  if (!row) return false;
  return typeof row.status === 'string' && row.status === 'active';
}

// ---------------------------------------------------------------------------
// 发码
// ---------------------------------------------------------------------------

/**
 * D1 单语句最多 100 个绑定参数，`license_codes` 一行 9 列 → **11 行/语句**（99 参数）。
 * 这个 11 是 2026-12-11 在远端实测出来的（99 通过、108 报 `too many SQL variables`），
 * 不是从文档抄的。
 */
export const CODE_ROWS_PER_INSERT = 11;

function codeInsertSql(rows: number): string {
  const tuple = '(?, ?, ?, ?, ?, ?, ?, ?, ?)';
  return `INSERT INTO license_codes (code, batch, note, status, device_hash, activated_at, revoked_at, created_at, updated_at)
VALUES ${Array.from({ length: rows }, () => tuple).join(', ')}`;
}

/**
 * 生成 n 个**确认未被占用**的码并写入 `license_codes`（status=unused，未绑定）。
 *
 * 查重是必须的：`randomCode` 无偏，但「无偏」不等于「不撞」。撞了要重抽，
 * 否则 INSERT 会因主键冲突整批失败（32⁸ 的空间下撞一次大约是天方夜谭，但代码不能靠运气）。
 *
 * 返回生成成功的码；失败（重试 5 轮仍有撞、或 D1 抛错）由调用方按 `unavailable` 处理。
 */
export async function mintCodes(
  db: LicenseDb,
  args: { count: number; batch: string; note?: string; nowMs: number; random?: () => string },
): Promise<string[]> {
  const count = Math.max(0, Math.min(args.count, CODE_ROWS_PER_INSERT));
  if (!count) return [];
  const make = args.random ?? (() => randomCode());

  const chosen: string[] = [];
  const seen = new Set<string>();
  for (let round = 0; round < 5 && chosen.length < count; round += 1) {
    const candidates: string[] = [];
    const need = count - chosen.length;
    // 抽取次数必须**有上限**：`random` 卡住（返回同一个值）时，`continue` 会变成
    // 同步死循环——Worker 会一直转到 CPU 上限被杀，单元测试则永远不返回（实测挂了 8 小时）。
    // 抽不满就明确失败（调用方按 `unavailable` 处理），绝不空转。
    const budget = Math.max(16, need * 8);
    for (let attempts = 0; candidates.length < need; attempts += 1) {
      if (attempts >= budget) return [];
      const code = make();
      // 本批内自己也不能重复（否则同一条 INSERT 主键冲突）
      if (seen.has(code)) continue;
      seen.add(code);
      candidates.push(code);
    }
    const placeholders = candidates.map(() => '?').join(', ');
    const existing = await db
      .prepare(`SELECT code FROM license_codes WHERE code IN (${placeholders})`)
      .bind(...candidates)
      .all<{ code?: unknown }>();
    const taken = new Set((existing?.results ?? []).map((r) => String(r?.code ?? '')));
    for (const code of candidates) {
      if (!taken.has(code)) chosen.push(code);
    }
  }
  if (chosen.length !== count) return [];

  const note = (args.note ?? '').slice(0, 200);
  for (let i = 0; i < chosen.length; i += CODE_ROWS_PER_INSERT) {
    const chunk = chosen.slice(i, i + CODE_ROWS_PER_INSERT);
    const params: unknown[] = [];
    for (const code of chunk) {
      params.push(code, args.batch.slice(0, 64), note, 'unused', '', 0, 0, args.nowMs, args.nowMs);
    }
    await db.prepare(codeInsertSql(chunk.length)).bind(...params).run();
  }
  return chosen;
}

export interface IssuedPaidCode {
  ok: true;
  code: string;
  /** `false` = 码还没绑定到这台设备（设备已经有别的有效码）——码本身仍然有效、已经交付。 */
  bound: boolean;
}

/**
 * 支付成功后发一个码：生成 → 绑定到该设备。
 *
 * 绑定失败（这台设备已有**别的**有效码）时不丢弃码：码仍然写进订单交付给用户
 * （运营解绑后可用，或给另一台机器用）。用户已经付钱，把码吞掉是更坏的结果。
 */
export async function issuePaidCode(
  db: LicenseDb,
  args: { deviceHash: string; os: string; appVersion: string; nowMs: number; batch?: string },
): Promise<IssuedPaidCode | { ok: false }> {
  const codes = await mintCodes(db, {
    count: 1,
    batch: args.batch ?? 'pay',
    note: 'aipay',
    nowMs: args.nowMs,
  });
  const code = codes[0];
  if (!code) return { ok: false };
  const error = await writeActivation(db, {
    code,
    deviceHash: args.deviceHash,
    os: args.os,
    appVersion: args.appVersion,
    nowMs: args.nowMs,
  });
  return { ok: true, code, bound: error === null };
}
