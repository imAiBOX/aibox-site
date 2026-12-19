-- 兑换码批次可选上限：同一设备在同一批次最多可兑换几张。
-- 迁移（幂等）：wrangler d1 execute aibox-telemetry --remote --file=scripts/relay-batch-rules-migration.sql
--
-- 口径：
-- - 默认不限制：没有规则行 / max_per_device = 0 都表示该批次不限制每设备兑换张数；
-- - max_per_device = N (1..1000)：同一 device_hmac 在该非空 batch 最多绑定 N 张；
-- - 按批次名生效（与 relay_redeem_codes.batch 对应）；不同批次互不影响；
-- - 一码一机绑定不变（claimCodeProof 的 device_hmac 条件仍在）。
CREATE TABLE IF NOT EXISTS relay_redeem_batch_rules (
  batch          TEXT PRIMARY KEY,
  max_per_device INTEGER NOT NULL DEFAULT 0,
  updated_at     INTEGER NOT NULL DEFAULT 0
);
