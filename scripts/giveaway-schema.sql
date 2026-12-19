-- aibox-telemetry（D1）表结构 —— 免费抢码活动（giveaway）。
--
-- 应用：wrangler d1 execute aibox-telemetry --remote --file=scripts/giveaway-schema.sql
-- （或 Cloudflare API；重复执行安全，只建不删）。
--
-- 设计：
-- - 用户拿到的是普通 8 位激活码（`license_codes` 里独立批次 `free-<campaignId>`），
--   与正常发放/付费的激活码共用 `/api/license/activate`，完全兼容现有客户端。
-- - `giveaway_campaigns` 一场活动一行；同一时间后台只允许一个未结束活动（业务约束在后台写入口）。
-- - `giveaway_codes` 活动码池：每张码 seq / release_at（按北京时间配置换算成的 epoch ms）/
--   抢占状态。`claimed_at > 0` 表示已被用户抢走（只有抢到的人看到码）；是否已激活看
--   `license_codes.status = 'active'`（不重复存激活状态）。
-- - `claim_hmac` / `claim_ip_hmac` 只存哈希（16 hex）：防同一浏览器/同一 IP 无限抢码，
--   不存原始 Cookie / IP 原文。cookie 由站点用 HMAC 签名，只含随机 ID。
-- - 公开页的 Turnstile 验证在 `POST /api/free/claim` 服务端做（不接受「页面通过验证」口头声明）。
CREATE TABLE IF NOT EXISTS giveaway_campaigns (
  id          TEXT PRIMARY KEY,              -- gv-YYYYMMDD-xxxxxx
  title       TEXT NOT NULL DEFAULT '',
  daily_count INTEGER NOT NULL,              -- 每天发放数量
  days        INTEGER NOT NULL,              -- 连续发放天数
  total_count INTEGER NOT NULL,              -- daily_count * days
  start_at    INTEGER NOT NULL,              -- 首日发放时间（epoch ms；北京时间配置）
  show_counts INTEGER NOT NULL DEFAULT 0,    -- 公开页是否显示待抢/已抢数量（0/1，可随时改）
  status      TEXT NOT NULL DEFAULT 'draft', -- draft | active | paused | ended
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  created_by  TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS giveaway_codes (
  campaign_id   TEXT NOT NULL,
  code          TEXT NOT NULL,               -- 8 位激活码（license_codes 同表）
  seq           INTEGER NOT NULL,            -- 活动内序号（0 起；从 0 按 seq 递增发码）
  release_at    INTEGER NOT NULL,            -- 这张码的放出时间（epoch ms）
  claimed_at    INTEGER NOT NULL DEFAULT 0,  -- 被抢时间（0 = 尚未被抢）
  claim_hmac    TEXT NOT NULL DEFAULT '',    -- 抢到的浏览器 cookie ID 哈希（16 hex）
  claim_ip_hmac TEXT NOT NULL DEFAULT '',    -- 抢码来源 IP 哈希（16 hex；只用于限额）
  PRIMARY KEY (campaign_id, code),
  UNIQUE (campaign_id, seq)
);
CREATE INDEX IF NOT EXISTS idx_giveaway_codes_release ON giveaway_codes (campaign_id, release_at);
CREATE INDEX IF NOT EXISTS idx_giveaway_codes_claim_hmac ON giveaway_codes (campaign_id, claim_hmac);
CREATE INDEX IF NOT EXISTS idx_giveaway_codes_claim_ip ON giveaway_codes (campaign_id, claim_ip_hmac);
