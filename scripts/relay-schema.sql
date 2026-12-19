-- 积分网关（兑换码 → 积分 → 本地网关）服务端表 —— SSOT v6 §3。
--
-- 两条底线：
-- 1. **没有明文设备号**：`device_hmac` = HMAC-SHA256(RELAY_ID_KEY, device.id) 前 32 hex。
-- 2. **没有任何上游凭证**：`device_token` 只存在于用户机器的 OS 安全存储里，
--    库结构里连字段都不留（避免以后有人「顺手」加一列）。
--
-- 执行：bash /tmp/cfd1.sh aibox-site/scripts/relay-schema.sql

-- 设备台账：一行 = 一台激活过的设备（换机后旧行会被新行取代，旧行保留 90 天供客服核对）
CREATE TABLE IF NOT EXISTS relay_devices (
  device_hmac        TEXT PRIMARY KEY,          -- HMAC 前 32 hex（不是明文 device.id）
  channel            TEXT NOT NULL DEFAULT 'aibox',
  activated_at       INTEGER NOT NULL DEFAULT 0,-- 首次激活（epoch ms）
  server_seen_at     INTEGER NOT NULL DEFAULT 0,-- 最近一次上报（epoch ms）
  last_balance       INTEGER NOT NULL DEFAULT 0,-- 最近一次余额（积分）
  last_balance_at    INTEGER NOT NULL DEFAULT 0,
  credits_expires_at INTEGER NOT NULL DEFAULT 0,-- 积分到期（epoch 秒；0 = 未知）
  client_version     TEXT NOT NULL DEFAULT '',
  os                 TEXT NOT NULL DEFAULT '',
  status             TEXT NOT NULL DEFAULT 'active', -- active | superseded（换机后旧设备）
  migrated_at        INTEGER NOT NULL DEFAULT 0      -- 该设备作为「新设备」完成迁移的时间
);

CREATE INDEX IF NOT EXISTS idx_relay_devices_seen ON relay_devices (server_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_relay_devices_balance ON relay_devices (last_balance DESC);

-- 每日用量：客户端每天最多上报一次「它从上游拿到的今日快照」（非权威，只作对账基线）；
-- P4 接上游 `GET /p/v1/usage` 后，同一行会被权威值覆盖。
-- `day` 是 **UTC** 日期（`YYYY-MM-DD`）：快照的日界跟着上游走，本地时区会造成跨日错位。
CREATE TABLE IF NOT EXISTS relay_usage_daily (
  day          TEXT NOT NULL,                   -- 'YYYY-MM-DD'（UTC）
  device_hmac  TEXT NOT NULL,
  calls        INTEGER NOT NULL DEFAULT 0,
  credits      INTEGER NOT NULL DEFAULT 0,
  models       TEXT NOT NULL DEFAULT '{}',      -- {modelId: {calls, credits}}
  updated_at   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, device_hmac)
);

CREATE INDEX IF NOT EXISTS idx_relay_usage_day ON relay_usage_daily (day DESC);

-- 渠道级**权威**日用量：由运营在后台手动同步（`GET /p/v1/usage?since=…&group=day`，渠道签名）。
--
-- 为什么单独一张表：上游 `group=day` 只给「渠道级日合计」，不带设备明细；
-- 硬塞进按设备的 `relay_usage_daily` 会让两边的数字都不可信。
-- 这张表是**结算/对账口径**；`relay_usage_daily` 只是客户端自述的快照。
CREATE TABLE IF NOT EXISTS relay_usage_channel_daily (
  day        TEXT PRIMARY KEY,                  -- 'YYYY-MM-DD'（UTC）
  calls      INTEGER NOT NULL DEFAULT 0,
  credits    INTEGER NOT NULL DEFAULT 0,
  synced_at  INTEGER NOT NULL DEFAULT 0         -- epoch ms
);

CREATE INDEX IF NOT EXISTS idx_relay_channel_usage_day ON relay_usage_channel_daily (day DESC);

-- 兑换码 → 授权：一台兑换设备能领到的**唯一**一张授权（2026-12-14 起）。
--
-- 客户端拿兑换码在「激活」入口一步完成「积分到账 + 本机启用」：先走上游 `activate`
-- 拿到 `device.id`，再调 `POST /api/license/from-relay` 换 8 位激活码签出的授权令牌。
-- `device_hmac` = `HMAC(RELAY_ID_KEY, device.id)` 前 32 hex（与 `relay_devices` 同一把钥匙，
-- 库里没有明文设备号）；`code` 是那次领取铸出的码（batch='relay'），`device_hash` 是绑定的
-- 硬件指纹 —— 三列合起来就是「谁、哪台机器、拿了哪张票」。
--
-- 主键 = `device_hmac`：同一台兑换设备重复领取一律幂等回同一张码；换指纹（换机/伪造）拒绝。
CREATE TABLE IF NOT EXISTS relay_license_claims (
  device_hmac TEXT PRIMARY KEY,
  device_hash TEXT NOT NULL DEFAULT '',
  code        TEXT NOT NULL DEFAULT '',
  issued_at   INTEGER NOT NULL DEFAULT 0      -- epoch ms
) WITHOUT ROWID;

-- 兑换码换取授权 / 台账入库的「持有证明」名单（2026-12-19 安全加固）。
-- 只存 `sha256(紧凑大写兑换码)` —— **不存明文码、不存 device_token**。
-- 运维把上游交付 CSV 的码只算摘要导入（私仓导入工具）；
-- 客户端兑换成功后只交摘要，由 /api/relay/register 与 /api/license/from-relay 校验。
-- 一张码最多绑定一台设备（device_hmac，空 = 尚未绑定）；同一设备可累计多张码。
CREATE TABLE IF NOT EXISTS relay_redeem_codes (
  code_hash   TEXT PRIMARY KEY,
  batch       TEXT NOT NULL DEFAULT '',
  face_cents  INTEGER NOT NULL DEFAULT 0,
  device_hmac TEXT NOT NULL DEFAULT '',
  claimed_at  INTEGER NOT NULL DEFAULT 0,
  imported_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_relay_redeem_hmac ON relay_redeem_codes (device_hmac);

-- 批次可选上限（0 = 不限制，默认；与 relay_redeem_batch_rules 查询同口径）
CREATE TABLE IF NOT EXISTS relay_redeem_batch_rules (
  batch          TEXT PRIMARY KEY,
  max_per_device INTEGER NOT NULL DEFAULT 0,
  updated_at     INTEGER NOT NULL DEFAULT 0
);
