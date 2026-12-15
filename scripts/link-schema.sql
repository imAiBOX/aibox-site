-- AiBOX「手机 → 电脑传文件」信令 —— D1 表结构。
--
-- 协议唯一来源：`tmp/phone-link/01-需求-给cryptokey团队.md` §3 / §5 / §6（已冻结）。
-- 纯逻辑见 `functions/_lib/link.ts`；端点是 `functions/api/link/index.ts`（建会话）
-- 与 `functions/api/link/[id].ts`（轮询 / 写状态）。
--
-- 应用方式（与 telemetry / report / license 同一个库 aibox-telemetry）：
--   wrangler d1 execute aibox-telemetry --remote --file=scripts/link-schema.sql
--   或 Cloudflare API: POST /accounts/<account_id>/d1/database/<database_id>/query  {"sql": "<本文件内容>"}
--   （先跑一次 `--local` 自测更稳；两张表都是 `IF NOT EXISTS`，重复执行安全）
--
-- 隐私口径（这是本项目最敏感的一张表，必须守住）：
--   * **不存 IP / UA / Cookie / referer / 主机名 / 文件名**；
--   * `token` 明文只在建会话那一次响应里出现（桌面端拿到就存本机），库里只存它的
--     **sha256 hex**；会话进入 `done` / `canceled` 时把 `token_hash` 置空字符串（立即失效）；
--   * SDP（`offer_json` / `answer_json`）里含 ICE 候选（可能暴露局域网地址）→
--     **整行最长只活 15 分钟**（`expires_at`），过期后由端点顺手清理；
--   * `files` 只是「发完了几个文件」的计数，没有文件名、没有大小、没有类型。
--
-- 预算（按 500 台/日活跃估算，D1 免费层 = 读 5M 行/日、写 100k 行/日）：
--   * 建会话：1 次 counter upsert（读 1 行 + 写 1 行）+ 1 次 INSERT + 偶发清理；
--   * 轮询 1 秒一次 × 15 分钟封顶 = 单会话最多 ≈ 900 次 GET（每次读 1 行）；
--   * 真实用量远小于此：连接建立后就不再轮询 → 单会话通常 10~40 次读。
--   每日新建上限 `link_counters` 卡在 2000 个/日（≈ 40k 请求的极端上限也低于 70k 告警线）。
--
-- 保留期：`expires_at` 过后 1 小时即视为可删（端点约每次建会话清一次，单批 200 行）。

-- 会话：一行 = 一次「手机扫码传文件」的配对会话
CREATE TABLE IF NOT EXISTS link_sessions (
  id          TEXT    PRIMARY KEY,           -- `lnk_` + 12 hex（可出现在二维码 query 里）
  token_hash  TEXT    NOT NULL,              -- sha256(一次性 token) hex；done/canceled 后置空串
  code        TEXT    NOT NULL,             -- 6 位确认码（用户在手机与电脑屏幕上核对）
  state       TEXT    NOT NULL,             -- waiting|ready|offered|answered|done|canceled（expired 是算出来的）
  offer_json  TEXT,                         -- 电脑侧完整 SDP offer（JSON），建会话时为 NULL
  answer_json TEXT,                         -- 手机侧完整 SDP answer（JSON），未到阶段为 NULL
  files       INTEGER NOT NULL DEFAULT 0,   -- 发完的文件个数（只统计，不含文件名）
  created_at  INTEGER NOT NULL,             -- epoch ms
  updated_at  INTEGER NOT NULL,             -- epoch ms（每次写入状态都刷新）
  expires_at  INTEGER NOT NULL              -- epoch ms = created_at + 15 分钟（固定，不续期）
);

-- 清理与「过期判 410」都按 expires_at 走，这是唯一的排序键
CREATE INDEX IF NOT EXISTS idx_link_sessions_expires ON link_sessions (expires_at);

-- 每日新建计数：一行 = 一天（UTC），防「有人写循环刷爆 D1 写额度」
CREATE TABLE IF NOT EXISTS link_counters (
  day     TEXT    PRIMARY KEY,              -- `YYYY-MM-DD`（UTC）
  created INTEGER NOT NULL DEFAULT 0        -- 当天已建会话数
);
