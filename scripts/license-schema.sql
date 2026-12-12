-- aibox-telemetry（D1）表结构 —— 激活码 / 激活码（收费闸门）。
--
-- 应用方式（二选一，幂等，重复执行安全）：
--   wrangler d1 execute aibox-telemetry --remote --file=scripts/license-schema.sql
--   或 Cloudflare API: POST /accounts/<account_id>/d1/database/<database_id>/query  {"sql": "<本文件内容>"}
-- 提醒（本网络实测坑）：跑 wrangler 前先 `export WRANGLER_HIDE_BANNER=true`，否则 update-check
-- 会直连 registry.npmjs.org、绕过代理卡死。
--
-- 为什么和遥测同一个库：这三张表与遥测表没有 JOIN、没有共同字段，放同库的唯一代价是共用
-- 每日 10 万行写额度（1000 个码 = 1000 行 ≈ 1%，属噪声级）。为了它单独建库反而多一份运维面。
--
-- 为什么不用 KV：KV 免费只有 1000 写/日，生成一批码就打满了；而激活/校验是读+写的组合，
-- 需要强一致（KV 的读在边缘有约 60 秒缓存，刚吊销的码会看起来还是好的）。
--
-- 隐私：`device_hash` 是**客户端算好的** SHA-256 十六进制，原始硬件 UUID 永不上行；
-- 本库没有 IP / UA / Cookie / 邮箱 / 用户名列。IP 只在请求期用来算限速键（哈希后落
-- `license_rate.key`，前缀 `ip:`），原文不落库、不落日志。
--
-- 额度纪律（免费层）：
--   生成 1000 码 = 1000 行写（后台每条 INSERT 11 行——D1 单语句最多 100 个绑定参数，
--   一行码 9 列；每 40 条一个 db.batch()，batch 只算 1 次请求）；
--   激活 ≈ 3~4 行写（2 个限速桶 + 码置 active + 设备行 upsert）；恢复/校验 ≈ 2 行写（只有限速桶）+ 1~2 行读。
--   10 万码 ≈ 20 MB 存储（免费 5 GB）。

-- 激活码：一行一个码。一码一台设备。
CREATE TABLE IF NOT EXISTS license_codes (
  code         TEXT PRIMARY KEY,             -- 8 位，32 符号表（见下）
  batch        TEXT NOT NULL DEFAULT '',     -- 批次标签（如 tg-2026-12），用于按批次统计/导出
  note         TEXT NOT NULL DEFAULT '',     -- 备注（谁领走了、渠道）
  status       TEXT NOT NULL,                -- unused | active | revoked（写入方保证只有这三个值）
  device_hash  TEXT NOT NULL DEFAULT '',     -- 激活后写；status=unused 时为空
  activated_at INTEGER NOT NULL DEFAULT 0,   -- epoch ms；0 = 从未激活
  revoked_at   INTEGER NOT NULL DEFAULT 0,   -- epoch ms；0 = 未吊销
  created_at   INTEGER NOT NULL,             -- epoch ms
  updated_at   INTEGER NOT NULL              -- epoch ms
) WITHOUT ROWID;
-- 32 符号表：24 个字母（A–Z 去掉 I/O）+ 8 个数字（2–9）。
-- 去掉 O/0 与 I/1 是因为它们在人眼和常见字体里无法区分，客服/转发场景大量手抄写错。
CREATE INDEX IF NOT EXISTS idx_license_codes_status ON license_codes (status);
CREATE INDEX IF NOT EXISTS idx_license_codes_batch  ON license_codes (batch);
CREATE INDEX IF NOT EXISTS idx_license_codes_device ON license_codes (device_hash);

-- 设备 → 码（重装/换版本免码靠它）。一台设备一行，主键即「一台设备同时只认一个码」。
CREATE TABLE IF NOT EXISTS license_devices (
  device_hash  TEXT PRIMARY KEY,
  code         TEXT NOT NULL,
  os           TEXT NOT NULL DEFAULT '',     -- windows | macos（只用于运营侧看分布，不参与判定）
  app_version  TEXT NOT NULL DEFAULT '',
  activated_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
) WITHOUT ROWID;

-- 限速桶：同 deviceHash 每小时 10 次、同 IP 每小时 30 次。
--
-- 列名叫 `minute` 是设计文档沿用的名字，实际存的是**小时序号**（epoch 小时）——
-- 因为限速窗口是「每小时」，一小时一行 = 1 次写，比 60 个分钟桶省 60 倍额度。
-- 清理：同一 `key` 的旧桶没有保留价值，后台生成码时顺手删 24 小时前的行（见 license-store）。
CREATE TABLE IF NOT EXISTS license_rate (
  key    TEXT    NOT NULL,   -- 如 a:<deviceHash 前 16> 或 ip:<sha256(ip) 前 16>
  minute INTEGER NOT NULL,   -- 实际是 epoch 小时（见上）
  count  INTEGER NOT NULL,
  PRIMARY KEY (key, minute)
) WITHOUT ROWID;

-- ---------------------------------------------------------------------------
-- 线上支付（aipay.im）—— 2026-12-12 新增
-- ---------------------------------------------------------------------------

-- 支付配置：一行一个键。**写**在私有运营后台，**读**在站点 Worker。
--
-- `aipay.apiKey` / `aipay.webhookSecret` 存的是 AES-GCM 密文，格式 `v1:<b64url(iv)>:<b64url(ct)>`，
-- 密钥 = SHA-256(CFG_ENC_KEY secret)。为什么加密而不是直接存明文：D1 里的明文会被任何
-- `wrangler d1 execute ... SELECT *`、导出备份、或未来的只读查询界面完整打印出来；
-- 支付 key 泄漏 = 别人能替你建单，webhookSecret 泄漏 = 别人能伪造「已付款」。
-- 解不开（换过 secret / 值被改）→ 一律当未配置（fail-closed），不会退化成「明文当密文用」。
--
-- `aipay.plan` 是 JSON：{"amount":"12.50","asset":"USDT","chainKey":"bsc","description":"AiBOX 激活碼"}
-- `aipay.enabled` 只认字符串 "1" / "0"（不用 0/1 数字：D1 的 TEXT 列会把它变成字符串，
-- 两边口径不一致就会出现「后台开着、线上下不了单」）。
-- `aipay.baseUrl` 默认 https://api.aipay.im（配成密文或明文都能读，方便指向沙箱）。
CREATE TABLE IF NOT EXISTS license_config (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at INTEGER
) WITHOUT ROWID;

-- 支付订单：一行一张单。`reference` 是 aipay 的订单号（也是主键）。
--
-- 为什么要落本地：查单接口必须回答「这张单是不是你下的」，而 aipay 那边只有
-- merchantOrderId（带设备前 8 位），不足以做设备绑定；回调也需要一个本地行来记「已发码」，
-- 否则重投一次就会多发一个码。
-- `status`：pending | paid | expired | cancelled。`paid` 必须伴随 `code`（唯一索引兜住「一个码只能属于一张单」）。
CREATE TABLE IF NOT EXISTS license_orders (
  reference     TEXT PRIMARY KEY,                 -- aipay reference（本表主键）
  device_hash   TEXT NOT NULL,                    -- 下单设备（SHA-256 十六进制；原始硬件 UUID 不上行）
  os            TEXT,                             -- windows | macos（运营参考）
  app_version   TEXT,
  amount        TEXT,                             -- 字符串！金额不过 float
  asset         TEXT,                             -- USDT
  chain_key     TEXT,                             -- bsc
  status        TEXT NOT NULL DEFAULT 'pending',
  code          TEXT,                             -- 支付成功后发出的码
  aipay_order_id TEXT,                            -- aipay 侧单号（当前与 reference 相同，留作兼容反查）
  created_at    INTEGER NOT NULL,                 -- epoch ms
  paid_at       INTEGER,                          -- epoch ms
  raw           TEXT                              -- 排查用的最小上下文（merchantOrderId / checkoutUrl），不含凭据
);
CREATE INDEX IF NOT EXISTS idx_license_orders_device ON license_orders(device_hash);
-- 一个码只能属于一张单（code 为 NULL 的行不参与唯一性；部分索引，D1/SQLite 都支持）
CREATE UNIQUE INDEX IF NOT EXISTS idx_license_orders_code ON license_orders(code) WHERE code IS NOT NULL;
