#!/usr/bin/env node
// license-keygen —— 生成一对 Ed25519 密钥（令牌签名用）。零依赖，只用 WebCrypto。
//
// 用法：
//   node scripts/license-keygen.mjs            # 打印 seed（私钥）与公钥
//   node scripts/license-keygen.mjs --json     # 便于脚本消费的 JSON（仍然只有 stdout）
//
// 输出纪律（**别改**）：
// - 只写 stdout，不落任何文件、不写日志、不打印到 stderr 的「摘要」里。
// - 私钥只该在两个地方存在：本机 0600 文件（如 tmp/license-signing-key.txt）
//   和 `wrangler secret put LICENSE_SIGNING_KEY`。**任何仓库都不要提交它。**
// - 公钥是公开信息，要写进客户端（内置 kid → 公钥表）。当前线上 kid 已经是 `k1`，
//   再生成一对就等于**换钥**：必须同时更新客户端内置表并新增 kid（不能覆盖旧值），
//   否则所有已发布客户端立刻验签失败。
//
// 手工核对（可选）：把公钥贴到任意 Ed25519 验签工具，用这里的 seed 签一段文本即可验证配对。
const PKCS8_ED25519_PREFIX = '302e020100300506032b657004220420';

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function b64url(bytes) {
  const table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += table[(n >> 18) & 63] + table[(n >> 12) & 63] + table[(n >> 6) & 63] + table[n & 63];
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i] << 16;
    out += table[(n >> 18) & 63] + table[(n >> 12) & 63];
  } else if (rest === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += table[(n >> 18) & 63] + table[(n >> 12) & 63] + table[(n >> 6) & 63];
  }
  return out;
}

const seed = crypto.getRandomValues(new Uint8Array(32));
const prefix = hexToBytes(PKCS8_ED25519_PREFIX);
const der = new Uint8Array(prefix.length + seed.length);
der.set(prefix, 0);
der.set(seed, prefix.length);

const key = await crypto.subtle.importKey('pkcs8', der, { name: 'Ed25519' }, true, ['sign']);
const jwk = await crypto.subtle.exportKey('jwk', key);
const publicKey = jwk.x; // base64url，原始 32 字节

// 自检：签一段固定文本再验一次，确保「打印出来的两半」真的配对（避免手滑把旧公钥配新 seed）
const probe = new TextEncoder().encode('ablt1.keygen-selftest');
const sig = await crypto.subtle.sign({ name: 'Ed25519' }, key, probe);
const pubRaw = Uint8Array.from(Buffer.from(publicKey, 'base64url'));
const verifyKey = await crypto.subtle.importKey('raw', pubRaw, { name: 'Ed25519' }, false, ['verify']);
const selfTest = await crypto.subtle.verify({ name: 'Ed25519' }, verifyKey, sig, probe);
if (!selfTest) {
  console.error('[license-keygen] 自检失败：生成的密钥对无法验签，拒绝输出');
  process.exit(1);
}

const seedB64 = b64url(seed);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ kid: 'k1', seed: seedB64, publicKey }, null, 2));
} else {
  console.log('# Ed25519 令牌签名密钥对（只此一次输出，不会落盘）');
  console.log(`# 私钥（base64url 32 字节 seed）→ wrangler secret put LICENSE_SIGNING_KEY`);
  console.log(`seed=${seedB64}`);
  console.log(`# 公钥（base64url 原始 32 字节）→ 客户端内置 kid=k1 的验签表`);
  console.log(`publicKey=${publicKey}`);
  console.log('# 自检：配对验证通过（同一次输出内的 seed 与 publicKey 一定成对）');
}
