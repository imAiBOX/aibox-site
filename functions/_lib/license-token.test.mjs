// 授权令牌（`ablt1`）的离线测试：编码、签名、验签、篡改、缺密钥、有效期。
//
// 密钥全部**现生成**（临时随机 seed）。仓库里没有、也不允许有可用的私钥。
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TOKEN_KID,
  TOKEN_PREFIX,
  TOKEN_PUBKEYS,
  TOKEN_TTL_SEC,
  TOKEN_VERSION,
  b64url,
  b64urlToBytes,
  decodeSeed,
  issueLicenseToken,
  mintToken,
  seedToPkcs8,
  signToken,
  signingInput,
  tokenPayloadJson,
  verifyToken,
} from '../_lib/license-token.ts';

const PKCS8_PREFIX = '302e020100300506032b657004220420';

/** 现生成一对临时密钥：seed（base64url）+ 公钥（base64url 原始 32 字节）。 */
async function makeKeyPair() {
  const seed = crypto.getRandomValues(new Uint8Array(32));
  const prefix = Uint8Array.from(Buffer.from(PKCS8_PREFIX, 'hex'));
  const der = new Uint8Array(prefix.length + seed.length);
  der.set(prefix, 0);
  der.set(seed, prefix.length);
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'Ed25519' }, true, ['sign']);
  const jwk = await crypto.subtle.exportKey('jwk', key);
  return { seed, seedB64: Buffer.from(seed).toString('base64url'), publicKey: jwk.x };
}

const NOW = 1_794_367_833_000; // 固定时间戳：iat/exp 可以逐位比对

test('b64url：URL 安全字符表、无 padding、可往返', () => {
  for (const len of [0, 1, 2, 3, 4, 5, 31, 32, 64]) {
    const bytes = crypto.getRandomValues(new Uint8Array(len));
    const encoded = b64url(bytes);
    assert.equal(encoded.includes('='), false, '不允许 padding');
    assert.equal(/^[A-Za-z0-9_-]*$/.test(encoded), true, '只允许 URL 安全字符');
    assert.deepEqual([...b64urlToBytes(encoded)], [...bytes], `长度 ${len} 往返失败`);
  }
  // 已知向量：签名/编码口径一旦改动，客户端立刻全线验签失败 → 用固定向量钉住
  assert.equal(b64url(new Uint8Array([0, 0, 0])), 'AAAA');
  assert.equal(b64url(new Uint8Array([255, 255])), '__8');
});

test('payload JSON 键序固定（客户端不重排、不重新序列化）', () => {
  const json = tokenPayloadJson({ code: 'ABCD2345', deviceHash: 'a'.repeat(64), iat: 10, exp: 20, kid: TOKEN_KID });
  assert.equal(
    json,
    `{"code":"ABCD2345","deviceHash":"${'a'.repeat(64)}","exp":20,"iat":10,"kid":"k1","v":1}`,
    '键序必须是 code, deviceHash, exp, iat, kid, v',
  );
  assert.equal(JSON.parse(json).v, TOKEN_VERSION);
});

test('seed → PKCS8：16 字节固定前缀 + 32 字节 seed', async () => {
  const { seed } = await makeKeyPair();
  const der = seedToPkcs8(seed);
  assert.equal(der.length, 48);
  assert.equal(Buffer.from(der.slice(0, 16)).toString('hex'), PKCS8_PREFIX);
  assert.deepEqual([...der.slice(16)], [...seed]);
  assert.throws(() => seedToPkcs8(new Uint8Array(31)), /32 bytes/);
});

test('签发 → 验签成功，且三段结构与前缀正确', async () => {
  const pair = await makeKeyPair();
  const issued = await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed: pair.seed, nowMs: NOW });
  assert.ok(issued);
  const parts = issued.token.split('.');
  assert.equal(parts.length, 3);
  assert.equal(parts[0], TOKEN_PREFIX);
  assert.equal(b64urlToBytes(parts[2]).length, 64, 'Ed25519 签名恒为 64 字节');

  const payload = await verifyToken(issued.token, pair.publicKey);
  assert.deepEqual(payload, {
    code: 'ABCD2345',
    deviceHash: 'b'.repeat(64),
    iat: Math.floor(NOW / 1000),
    exp: Math.floor(NOW / 1000) + TOKEN_TTL_SEC,
    kid: TOKEN_KID,
  });
});

test('有效期：iat = now/1000 取整，exp = iat + 30 天，expiresAt 是毫秒', async () => {
  const { seed } = await makeKeyPair();
  const issued = await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed, nowMs: NOW + 999 });
  assert.ok(issued);
  const iat = Math.floor((NOW + 999) / 1000);
  assert.equal(issued.iat, iat);
  assert.equal(issued.exp, iat + 2_592_000);
  assert.equal(issued.expiresAt, issued.exp * 1000);
  assert.equal(TOKEN_TTL_SEC, 2_592_000);
});

test('篡改 payload 一个字节 → 验签失败（这就是「改本地文件即失效」）', async () => {
  const { seed, publicKey } = await makeKeyPair();
  const issued = await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed, nowMs: NOW });
  const [head, payloadPart, sigPart] = issued.token.split('.');
  const payloadBytes = b64urlToBytes(payloadPart);
  // 换掉一个字节（这里改的是 payload 的 JSON 文本层，等价于「用户把码改成自己的」）
  payloadBytes[payloadBytes.length - 1] ^= 0x01;
  const tampered = `${head}.${b64url(payloadBytes)}.${sigPart}`;
  assert.equal(await verifyToken(tampered, publicKey), null);
});

test('篡改签名 / 换公钥 / 换前缀 / 破坏结构 → 一律拒绝', async () => {
  const a = await makeKeyPair();
  const b = await makeKeyPair();
  const issued = await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed: a.seed, nowMs: NOW });
  const [head, payloadPart, sigPart] = issued.token.split('.');

  const sigBytes = b64urlToBytes(sigPart);
  sigBytes[0] ^= 0xff;
  assert.equal(await verifyToken(`${head}.${payloadPart}.${b64url(sigBytes)}`, a.publicKey), null);

  assert.equal(await verifyToken(issued.token, b.publicKey), null, '别人的公钥不能验过');

  assert.equal(await verifyToken(`ablt2.${payloadPart}.${sigPart}`, a.publicKey), null, '前缀不认识就拒绝');
  assert.equal(await verifyToken(`ablt1.${payloadPart}`, a.publicKey), null, '缺段');
  assert.equal(await verifyToken(`ablt1.${payloadPart}.${sigPart}.extra`, a.publicKey), null, '多段');
  assert.equal(await verifyToken(12345, a.publicKey), null, '非字符串');
  assert.equal(await verifyToken('x'.repeat(2000), a.publicKey), null, '超长');
});

test('payload 语义不合法（v 不认识 / kid 不认识 / 字段缺失）→ 拒绝，哪怕签名是对的', async () => {
  const { seed, publicKey } = await makeKeyPair();
  // 手工签一个「签名合法但语义不合法」的 payload，验证语义校验真的在跑
  const make = async (obj) => {
    const body = `ablt1.${b64url(new TextEncoder().encode(JSON.stringify(obj)))}`;
    const key = await crypto.subtle.importKey('pkcs8', seedToPkcs8(seed), { name: 'Ed25519' }, false, ['sign']);
    const sig = await crypto.subtle.sign({ name: 'Ed25519' }, key, new TextEncoder().encode(body));
    return `${body}.${b64url(new Uint8Array(sig))}`;
  };
  const base = { code: 'ABCD2345', deviceHash: 'b'.repeat(64), exp: 2, iat: 1, kid: 'k1', v: 1 };
  assert.ok(await verifyToken(await make(base), publicKey), '基准应当验过');
  assert.equal(await verifyToken(await make({ ...base, v: 2 }), publicKey), null, 'v=2 不认识');
  assert.equal(await verifyToken(await make({ ...base, kid: 'k2' }), publicKey), null, 'kid 不认识');
  assert.equal(await verifyToken(await make({ ...base, code: 42 }), publicKey), null, 'code 类型不对');
  assert.equal(await verifyToken(await make({ ...base, exp: '2' }), publicKey), null, 'exp 类型不对');
});

test('缺 secret / secret 形状不对 → unavailable（不是 5xx，也不是「签个空票」）', async () => {
  assert.equal(await issueLicenseToken(undefined, { code: 'ABCD2345', deviceHash: 'b'.repeat(64), nowMs: NOW }), null);
  assert.equal(await issueLicenseToken({}, { code: 'ABCD2345', deviceHash: 'b'.repeat(64), nowMs: NOW }), null);
  assert.equal(
    await issueLicenseToken({ LICENSE_SIGNING_KEY: 'too-short' }, { code: 'ABCD2345', deviceHash: 'b'.repeat(64), nowMs: NOW }),
    null,
  );
  assert.equal(
    await issueLicenseToken(
      { LICENSE_SIGNING_KEY: Buffer.from(new Uint8Array(33)).toString('base64url') },
      { code: 'ABCD2345', deviceHash: 'b'.repeat(64), nowMs: NOW },
    ),
    null,
    '33 字节也不收（seed 必须正好 32）',
  );
  assert.equal(await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed: null, nowMs: NOW }), null);
});

test('secret 解码宽松：标准 base64（含 + / =）与 base64url 都能用', async () => {
  const { seed } = await makeKeyPair();
  const url = Buffer.from(seed).toString('base64url');
  const std = Buffer.from(seed).toString('base64');
  assert.deepEqual([...decodeSeed(url)], [...seed]);
  assert.deepEqual([...decodeSeed(std)], [...seed]);
  assert.deepEqual([...decodeSeed(`  ${url}  `)], [...seed], '容忍首尾空白（粘贴常见）');
  assert.equal(decodeSeed(''), null);
  assert.equal(decodeSeed(undefined), null);
});

test('签名输入 = ASCII "ablt1." + b64url(payloadJSON)，不含第三段', async () => {
  const payload = { code: 'ABCD2345', deviceHash: 'b'.repeat(64), iat: 10, exp: 20, kid: TOKEN_KID };
  const input = signingInput(payload);
  assert.equal(input, `ablt1.${b64url(new TextEncoder().encode(tokenPayloadJson(payload)))}`);
  assert.equal(input.split('.').length, 2);
  const token = await signToken(payload, crypto.getRandomValues(new Uint8Array(32)));
  assert.ok(token.startsWith(`${input}.`), '被签名的串必须是 token 的前两段');
});

test('内置公钥表：k1 存在且是 32 字节 base64url（换钥不能覆盖旧 kid）', () => {
  assert.equal(TOKEN_KID, 'k1');
  const pub = TOKEN_PUBKEYS.k1;
  assert.equal(typeof pub, 'string');
  assert.equal(b64urlToBytes(pub).length, 32);
  assert.equal(/^[A-Za-z0-9_-]{43}$/.test(pub), true);
});

test('mintToken：码有到期时间时，令牌不会签得比码更晚', async () => {
  const pair = await makeKeyPair();
  const now = NOW;
  const soon = now + 3_600_000; // 1 小时后到期
  const issued = await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed: pair.seed, nowMs: now, codeExpiresAt: soon });
  assert.equal(issued.exp, Math.floor(soon / 1000));

  // 码的到期时间比 30 天更晚 → 仍然按 30 天签（不能提前续期）
  const far = now + 90 * 24 * 3600 * 1000;
  const normal = await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed: pair.seed, nowMs: now, codeExpiresAt: far });
  assert.equal(normal.exp, Math.floor(now / 1000) + 2_592_000);

  // 0 / 缺省 = 不限期 → 30 天
  const unlimited = await mintToken({ code: 'ABCD2345', deviceHash: 'b'.repeat(64), seed: pair.seed, nowMs: now, codeExpiresAt: 0 });
  assert.equal(unlimited.exp, normal.exp);
});
