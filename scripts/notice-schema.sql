-- 公告（消息中心）＋ 已读聚合（aibox-telemetry，D1 幂等）。
--
-- 为什么和激活码 / 遥测同库：与 `license_*` 无 JOIN、无共享字段；单独建库只多一份运维面。
-- 额度：写只在后台发布时发生；读只有 `/api/notice`（客户端每 5–60 分钟一次）。
-- 已读上报是「每台设备每天一次、一次写入当天所有消息」→ 1000 台 ≈ 1000 行写/日（1% 额度）。
--
-- 隐私：`notice_reads.device_hash` 是**客户端算好的** SHA-256（与激活码同一指纹口径），
-- 不含 IP / UA / 邮箱 / 用户名。后台只展示「已读 n / 送达 m」，不展示设备明细。
CREATE TABLE IF NOT EXISTS announcements (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL DEFAULT '',
  body       TEXT NOT NULL DEFAULT '',
  -- 分类：由后台维护的短标记（如 announcement / ad-free-notice / alert），不建外键
  category   TEXT NOT NULL DEFAULT 'announcement',
  -- 语言：'' = 所有语言；否则只投给该 lang 的用户（客户端按自己的语言过滤）
  lang       TEXT NOT NULL DEFAULT '',
  -- 1 = 紧急：客户端**强制**桌面弹窗，且不提供关闭开关（服务端另有「每 24h 最多 1 条」硬限）
  urgent     INTEGER NOT NULL DEFAULT 0,
  -- 1 = 置顶（列表最前）
  pinned     INTEGER NOT NULL DEFAULT 0,
  -- 生效窗口（epoch ms；0 = 立即 / 永不结束）。到点自动消失，客户端不需要理解时间窗
  starts_at  INTEGER NOT NULL DEFAULT 0,
  ends_at    INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_ann_window ON announcements (starts_at, ends_at);

-- 已读聚合：一行 = 一台设备对一条消息的最终状态（UPSERT 覆盖，不追加历史）
CREATE TABLE IF NOT EXISTS notice_reads (
  msg_id      TEXT NOT NULL,
  device_hash TEXT NOT NULL,
  read_at     INTEGER NOT NULL DEFAULT 0,  -- 0 = 已送达未读
  updated_at  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (msg_id, device_hash)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_notice_reads_msg ON notice_reads (msg_id);

-- ── 002（2026-12-12 追加）────────────────────────────────────────────
-- 可见范围：'' = 全部用户（默认）；active = 只给已激活；inactive = 只给未激活。
-- 为什么放在消息上而不是通道上：同一条升级公告可能既要有码用户看、也要无码用户看，
-- 但「送你一个激活码」只能是未激活用户看。
ALTER TABLE announcements ADD COLUMN audience TEXT NOT NULL DEFAULT '';
-- 定点消息：'' = 广播；否则只投给这一台设备（deviceHash）。
-- 用途：用户把「我的 ID」发给客服，客服直接给这台机器发一个激活码。
ALTER TABLE announcements ADD COLUMN target_device TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_ann_target ON announcements (target_device);

-- 激活码到期时间（epoch ms；0 = 不限期，与产品默认一致）。
-- 激活/校验时校验：到期即按未激活处理（后台把 0 改成具体时间，下一次校验立即生效）。
ALTER TABLE license_codes ADD COLUMN expires_at INTEGER NOT NULL DEFAULT 0;
