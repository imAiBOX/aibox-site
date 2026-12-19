-- 迁移：兑换码摘要名单（`relay_redeem_codes`）—— 2026-12-19 安全加固。
-- 本地/测试走 `relay-schema.sql`（幂等）；线上 D1 用本文件单独执行一次。
-- 只存 sha256(紧凑大写 code)，不存明文；运维用私仓的导入脚本写入。
CREATE TABLE IF NOT EXISTS relay_redeem_codes (
  code_hash   TEXT PRIMARY KEY,
  batch       TEXT NOT NULL DEFAULT '',
  face_cents  INTEGER NOT NULL DEFAULT 0,
  device_hmac TEXT NOT NULL DEFAULT '',
  claimed_at  INTEGER NOT NULL DEFAULT 0,
  imported_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_relay_redeem_hmac ON relay_redeem_codes (device_hmac);
