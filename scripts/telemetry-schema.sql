-- aibox-telemetry（D1）表结构 —— 匿名使用遥测。
--
-- 应用方式（二选一）：
--   wrangler d1 execute aibox-telemetry --remote --file=scripts/telemetry-schema.sql
--   或 Cloudflare API: POST /accounts/<account_id>/d1/database/<database_id>/query  {"sql": "<本文件内容>"}
--
-- 隐私约束：本表**没有** IP / UA / referer / 序列号 / 主机名 / 用户名 / 文件路径列。
-- 地区维度：只有 `country` 一列（两字母国家码，来自 Cloudflare 边缘头 `CF-IPCountry`，请求期读取）。
-- 幂等约束：主键 (day, install_id, event) → 客户端重试走 `INSERT OR REPLACE`，不重复计数。
-- 保留期：90 天（`/api/telemetry/summary` 重算时按 day 删除更早明细）。

CREATE TABLE IF NOT EXISTS telemetry (
  day           TEXT    NOT NULL,          -- UTC 日界 YYYY-MM-DD（分片键）
  install_id    TEXT    NOT NULL,          -- 客户端本地随机 UUID4（可重置）
  event         TEXT    NOT NULL,          -- install | start | daily | uninstall
  app_version   TEXT    NOT NULL,          -- 语义化版本，如 0.1.44
  os            TEXT    NOT NULL,          -- windows | macos
  os_version    TEXT    NOT NULL,          -- 如 10.0.22631 / 14.2.1（空串=客户端未取到）
  arch          TEXT    NOT NULL,          -- x64 | arm64
  device_model  TEXT    NOT NULL,          -- MacBookPro18,3 / PC 厂商型号
  cpu           TEXT    NOT NULL,
  cpu_cores     INTEGER NOT NULL,
  mem_gb        INTEGER NOT NULL,
  disk_gb       INTEGER NOT NULL,
  disk_free_gb  INTEGER NOT NULL,
  gpu           TEXT    NOT NULL,
  gpu_driver    TEXT    NOT NULL,
  screen        TEXT    NOT NULL,          -- 2560x1600
  locale        TEXT    NOT NULL,          -- zh-CN
  ui_lang       TEXT    NOT NULL DEFAULT '', -- 界面语言（i18next id，空串=未取到）
  country       TEXT    NOT NULL DEFAULT '', -- ISO-3166-1 alpha-2 大写国家码（空串=未知，无城市级精度）
  managed_apps  TEXT    NOT NULL,          -- JSON 数组文本（registry appId，≤20）
  created_at    INTEGER NOT NULL,          -- epoch ms（最近一次上报时间，覆盖写）
  PRIMARY KEY (day, install_id, event)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_telemetry_day ON telemetry (day);

-- 老表补列（2026-12-10 新增「设备所在国家/地区」）：
-- 线上 `telemetry` 表是上一条 CREATE TABLE 之前的版本建的，`CREATE TABLE IF NOT EXISTS` 不会改它。
-- 只需执行下面一行；加完即可（旧行默认空串 = 当时没有该维度，不做回填、也无从回填）。
-- 重复执行会报 `duplicate column name: country`，属正常（说明已经加过了）。
-- ALTER TABLE telemetry ADD COLUMN country TEXT NOT NULL DEFAULT '';

-- 分钟级限速桶：同 installId 每分钟 ≤ 20 次（1 条 SQL 自增+读回，10 分钟窗口后清理）。
CREATE TABLE IF NOT EXISTS telemetry_rate (
  install_id TEXT    NOT NULL,
  minute     INTEGER NOT NULL,             -- epoch 分钟
  count      INTEGER NOT NULL,
  PRIMARY KEY (install_id, minute)
) WITHOUT ROWID;

-- 公告 / 广告投放状态（整份 JSON 单行）—— 写方是私有的运营后台，站点只读。
--
-- 为什么存在 D1 而不是 KV：KV 的读在边缘有最长约 60 秒缓存，而写是整份覆盖，
-- 运营连删两条时第二条会读到旧快照、把刚删掉的内容写回来（线上 E2E 实测）。
-- D1 读写强一致，这类「删了又回来」不会发生。素材图片字节仍放 KV（不可变，按 key 读）。
CREATE TABLE IF NOT EXISTS board_state (
  id         TEXT    PRIMARY KEY,          -- 固定 'v1'
  json       TEXT    NOT NULL,             -- 整份状态 JSON（形状由后台与站点两侧校验）
  updated_at INTEGER NOT NULL,             -- epoch ms
  updated_by TEXT    NOT NULL DEFAULT ''
);
