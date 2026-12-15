-- AiBOX 一键上报（错误上报）—— D1 表结构。
--
-- 应用方式（与 telemetry-schema.sql 同一个库 aibox-telemetry）：
--   wrangler d1 execute aibox-telemetry --remote --file=scripts/report-schema.sql
--   或 Cloudflare API: POST /accounts/<account_id>/d1/database/<database_id>/query  {"sql": "<本文件内容>"}
--
-- 隐私约束（与 telemetry 同级）：
--   * 本表**没有** IP / UA / Cookie / referer / 主机名 / 用户名 / 文件路径原文列；
--   * `install_hash` 是客户端本地算的 sha256（不可逆），可在设置里重置；
--   * 诊断文本在写入前已脱敏两遍（客户端 Rust + 服务端 `_lib/report.ts`）。
--
-- 防重复（全部服务端判定）：
--   ① 同机 24h ≤ 10 份（`error_report_events` 计数，超了不写库）；
--   ② `fingerprint` 唯一 → 同一故障永远只占 `error_reports` 一行，`count` 是次数、`devices` 是设备数；
--   ③ 同机同指纹 24h 内只 `count + 1`（不加明细行）。
--
-- 保留期：明细 90 天（端点内约每 100 次上报清一次，见 `CLEANUP_SQL`）。

-- 聚合：一行 = 一个指纹（`error_code|step|app_id|大版本|os` 的 sha256）
CREATE TABLE IF NOT EXISTS error_reports (
  fingerprint  TEXT    PRIMARY KEY,          -- sha256 hex（64）
  error_code   TEXT    NOT NULL,             -- 人话错误码，如 NET_ALL_CHANNELS_DEAD
  step         TEXT    NOT NULL,             -- 失败步骤（download / verify / apply / …）
  app_id       TEXT    NOT NULL DEFAULT '',  -- registry appId（空串 = 与应用无关）
  major        TEXT    NOT NULL DEFAULT '',  -- 大版本（0.1），补丁版本归并到一组
  os           TEXT    NOT NULL DEFAULT '',  -- macos | windows | linux
  count        INTEGER NOT NULL,             -- 总上报次数
  devices      INTEGER NOT NULL,             -- 上报过的设备数（distinct install_hash）
  first_seen   INTEGER NOT NULL,             -- epoch ms
  last_seen    INTEGER NOT NULL,             -- epoch ms
  versions     TEXT    NOT NULL DEFAULT '[]',-- 最近 5 个版本（JSON 数组，新的在前）
  summary      TEXT    NOT NULL DEFAULT '',  -- 最近一次的一句话现象（人话）
  status       TEXT    NOT NULL DEFAULT 'open', -- open | fixed | ignored
  note         TEXT    NOT NULL DEFAULT '',  -- 运营备注（处理结论）
  last_payload TEXT    NOT NULL DEFAULT ''   -- 最近一次完整脱敏 payload（JSON）
);
CREATE INDEX IF NOT EXISTS idx_error_reports_last_seen ON error_reports (last_seen DESC);
CREATE INDEX IF NOT EXISTS idx_error_reports_status ON error_reports (status, last_seen DESC);

-- 明细：一行 = 一次上报（限频 / 去重 / 后台时间线都读这张表）
CREATE TABLE IF NOT EXISTS error_report_events (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  fingerprint  TEXT    NOT NULL,
  install_hash TEXT    NOT NULL,             -- sha256(install id)，不可逆
  created_at   INTEGER NOT NULL,             -- epoch ms
  app_version  TEXT    NOT NULL DEFAULT '',
  os           TEXT    NOT NULL DEFAULT '',
  error_code   TEXT    NOT NULL DEFAULT '',
  step         TEXT    NOT NULL DEFAULT '',
  payload      TEXT    NOT NULL DEFAULT ''    -- 同一份脱敏 payload（便于按设备看历史）
);
CREATE INDEX IF NOT EXISTS idx_ere_fp_install_time ON error_report_events (fingerprint, install_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_ere_install_time ON error_report_events (install_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_ere_created ON error_report_events (created_at);
