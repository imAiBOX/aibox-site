-- 迁移：兑换码 → 授权（`relay_license_claims`）。
-- 本地/测试走 `relay-schema.sql`（幂等）；线上 D1 用本文件单独执行一次。
-- `WRANGLER_HIDE_BANNER=true` 必须设（否则 update-check 会挂死）。
CREATE TABLE IF NOT EXISTS relay_license_claims (
  device_hmac TEXT PRIMARY KEY,
  device_hash TEXT NOT NULL DEFAULT '',
  code        TEXT NOT NULL DEFAULT '',
  issued_at   INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
