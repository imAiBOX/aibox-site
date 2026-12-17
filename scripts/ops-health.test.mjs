// ops-health 的静态契约测试：这个脚本按设计要在 cron 里裸跑（没有注入点），
// 所以测的是「它必须守住的那几条规则」有没有被后续改动悄悄拿掉。
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const src = await readFile(new URL("./ops-health.mjs", import.meta.url), "utf8");

test("后台域名只能从环境变量来（公仓不许写死）", () => {
  assert.match(src, /process\.env\.AIBOX_ADMIN/);
  assert.ok(!/admin\.aibox\.im/.test(src), "脚本里不许出现后台域名");
});

test("后台配置自检覆盖登录三件套（env 被清空必须判红）", () => {
  // 2026-12-12 真实事故：ADMIN_USER 被清空 → 密码对也进不去，登录页看不出来
  assert.match(src, /ADMIN \+ "\/healthz"/);
  assert.match(src, /loginOk/);
  assert.match(src, /passHash/);
  assert.match(src, /sessionSecret/);
  assert.match(src, /后台配置/, "要有一条独立结论，而不是混在「管理后台」里");
});

test("登录配置缺失判 fail、功能降级只判 warn", () => {
  // 「谁都登不进去」与「少一个功能开关」不是同一个严重级别
  assert.match(src, /登录配置缺失/);
  assert.match(src, /登录可用，但缺/);
});

test("巡检不把后台域名写进输出（日志会被转发/贴进工单）", () => {
  assert.ok(!/console\.log\([^)]*ADMIN\b/.test(src), "输出里不要打印后台地址");
});

test("兑换后置链路只做只读探测（GET→405，不触发写库）", () => {
  assert.match(src, /\/api\/relay\/register/);
  assert.match(src, /\/api\/license\/from-relay/);
  assert.match(src, /status === 405/);
});
