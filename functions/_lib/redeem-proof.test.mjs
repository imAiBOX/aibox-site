import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { checkCodeProofForDevice, claimCodeProof, compactRedeemCode, normalizeCodeProof } from './redeem-proof.ts';

const proofOf = (code) => crypto.createHash('sha256').update(compactRedeemCode(code)).digest('hex');
const PROOF = proofOf('ABX-TEST-1234-5678-9ABC-DEFG');

function fakeDb(rows = {}, rules = {}) {
  // rows: proof → 属主 device_hmac，或 { device_hmac, batch }
  // rules: batch → max_per_device（正数才限制；缺省 = 不限制）
  const map = new Map(
    Object.entries(rows).map(([k, v]) => [
      k,
      typeof v === 'string' ? { device_hmac: v, batch: '' } : { device_hmac: '', batch: '', ...v },
    ]),
  );
  const countOther = (batch, hmac, proof) => {
    let n = 0;
    for (const [hash, row] of map) {
      if (hash !== proof && row.batch === batch && row.device_hmac === hmac) n += 1;
    }
    return n;
  };
  return {
    map,
    rules,
    prepare(sql) {
      const q = sql.replace(/\s+/g, ' ').trim();
      return {
        bind(...args) {
          return {
            async first() {
              if (/^SELECT device_hmac, batch FROM relay_redeem_codes WHERE code_hash = \?$/.test(q)) {
                const row = map.get(args[0]);
                return row ? { device_hmac: row.device_hmac, batch: row.batch } : null;
              }
              if (/^SELECT max_per_device FROM relay_redeem_batch_rules WHERE batch = \?$/.test(q)) {
                return Object.prototype.hasOwnProperty.call(rules, args[0])
                  ? { max_per_device: rules[args[0]] }
                  : null;
              }
              if (/^SELECT COUNT\(\*\) AS n FROM relay_redeem_codes WHERE batch = \? AND device_hmac = \? AND code_hash <> \?$/.test(q)) {
                const [batch, hmac, proof] = args;
                return { n: countOther(batch, hmac, proof) };
              }
              throw new Error(`unexpected first: ${q}`);
            },
            async run() {
              if (/^UPDATE relay_redeem_codes SET device_hmac = \?, claimed_at = \? WHERE code_hash = \? AND \(device_hmac = '' OR device_hmac IS NULL\) AND \(\? = 0 OR \(SELECT COUNT\(\*\) FROM relay_redeem_codes r2 WHERE r2\.batch = \? AND r2\.device_hmac = \? AND r2\.code_hash <> \?\) < \?\)$/.test(q)) {
                const [hmac, , proof, limit, batch] = args;
                const row = map.get(proof);
                if (!row || row.device_hmac) return { meta: { changes: 0 } };
                if (limit > 0 && countOther(batch, hmac, proof) >= limit) return { meta: { changes: 0 } };
                row.device_hmac = hmac;
                return { meta: { changes: 1 } };
              }
              throw new Error(`unexpected run: ${q}`);
            },
          };
        },
      };
    },
  };
}

test('normalizeCodeProof: 64 hex lower only; compact normalizes spaces/hyphens/underscores + uppercase', () => {
  assert.equal(normalizeCodeProof(PROOF.toUpperCase()), PROOF);
  assert.equal(normalizeCodeProof('xyz'), '');
  assert.equal(normalizeCodeProof(null), '');
  assert.equal(compactRedeemCode(' abx-7k3m_9qz2 '), 'ABX7K3M9QZ2');
  assert.equal(PROOF.length, 64);
});

test('claimCodeProof: missing/not-imported proof is rejected; existing unbound proof binds once to a device', async () => {
  const db = fakeDb({});
  assert.deepEqual(await claimCodeProof(db, PROOF, 'dev-a', 100), { ok: false, reason: 'not-found' });
  assert.deepEqual(await claimCodeProof(db, 'bad', 'dev-a', 100), { ok: false, reason: 'not-found' });

  const db2 = fakeDb({ [PROOF]: '' });
  assert.deepEqual(await claimCodeProof(db2, PROOF, 'dev-a', 100), { ok: true });
  assert.equal(db2.map.get(PROOF).device_hmac, 'dev-a');
  // 同设备幂等
  assert.deepEqual(await claimCodeProof(db2, PROOF, 'dev-a', 200), { ok: true });
  // 另一设备拒绝（一张码只绑一台设备）
  assert.deepEqual(await claimCodeProof(db2, PROOF, 'dev-b', 200), { ok: false, reason: 'code-used' });
});

test('claimCodeProof: already bound to another device → code-used; db failure → unavailable', async () => {
  const dbBound = fakeDb({ [PROOF]: 'dev-other' });
  assert.deepEqual(await claimCodeProof(dbBound, PROOF, 'dev-a', 1), { ok: false, reason: 'code-used' });
  const dbBroken = {
    prepare() {
      return {
        bind() {
          return {
            async first() {
              throw new Error('d1 down');
            },
          };
        },
      };
    },
  };
  assert.deepEqual(await claimCodeProof(dbBroken, PROOF, 'dev-a', 1), { ok: false, reason: 'unavailable' });
});


test('默认不限制：同批次多张码同设备也能兑（没有规则行/规则 0）', async () => {
  const OTHER = proofOf('ABX-OTHER-1234-5678-9ABC-DEFG');
  const db = fakeDb(
    {
      [PROOF]: { device_hmac: '', batch: 'batch-default' },
      [OTHER]: { device_hmac: '', batch: 'batch-default' },
    },
    { 'batch-default': 0 },
  );
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-a'), { ok: true });
  assert.equal(db.map.get(PROOF).device_hmac, '', '预检不得写入绑定');
  assert.deepEqual(await claimCodeProof(db, PROOF, 'dev-a', 100), { ok: true });
  assert.deepEqual(await checkCodeProofForDevice(db, OTHER, 'dev-a'), { ok: true });
  assert.deepEqual(await claimCodeProof(db, OTHER, 'dev-a', 200), { ok: true });
  // 单码一机仍保留
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-b'), { ok: false, reason: 'code-used' });
});

test('后台设置上限 = 1：同批次第二张预检与绑定都拒绝；其他设备可兑', async () => {
  const OTHER = proofOf('ABX-OTHER-1234-5678-9ABC-DEFG');
  const batch = 'batch-20261219';
  const db = fakeDb(
    {
      [PROOF]: { device_hmac: '', batch },
      [OTHER]: { device_hmac: '', batch },
    },
    { [batch]: 1 },
  );
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-a'), { ok: true });
  assert.deepEqual(await claimCodeProof(db, PROOF, 'dev-a', 100), { ok: true });
  assert.deepEqual(await checkCodeProofForDevice(db, OTHER, 'dev-a'), { ok: false, reason: 'batch-used' });
  assert.deepEqual(await claimCodeProof(db, OTHER, 'dev-a', 200), { ok: false, reason: 'batch-used' });
  // 别的设备可以拿同批的其他码
  assert.deepEqual(await checkCodeProofForDevice(db, OTHER, 'dev-b'), { ok: true });
  assert.deepEqual(await claimCodeProof(db, OTHER, 'dev-b', 300), { ok: true });
  // 已绑定码：同设备幂等 / 别设备 code-used
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-a'), { ok: true });
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-b'), { ok: false, reason: 'code-used' });
});

test('后台设置上限 = 2：同设备可兑两张，第三张 batch-used', async () => {
  const A = PROOF;
  const B = proofOf('ABX-B-1234-5678-9ABC-DEFG');
  const C = proofOf('ABX-C-1234-5678-9ABC-DEFG');
  const batch = 'batch-two';
  const db = fakeDb(
    {
      [A]: { device_hmac: '', batch },
      [B]: { device_hmac: '', batch },
      [C]: { device_hmac: '', batch },
    },
    { [batch]: 2 },
  );
  assert.deepEqual(await claimCodeProof(db, A, 'dev-a', 100), { ok: true });
  assert.deepEqual(await claimCodeProof(db, B, 'dev-a', 200), { ok: true });
  assert.deepEqual(await checkCodeProofForDevice(db, C, 'dev-a'), { ok: false, reason: 'batch-used' });
  assert.deepEqual(await claimCodeProof(db, C, 'dev-a', 300), { ok: false, reason: 'batch-used' });
  // 重试已绑定的第一张仍然幂等
  assert.deepEqual(await claimCodeProof(db, A, 'dev-a', 400), { ok: true });
});

test('claimCodeProof: 不同批次互不影响；空批次不受批次限制', async () => {
  const OTHER = proofOf('ABX-NEXT-1234-5678-9ABC-DEFG');
  const db = fakeDb(
    {
      [PROOF]: { device_hmac: 'dev-a', batch: 'batch-1' },
      [OTHER]: { device_hmac: '', batch: 'batch-2' },
    },
    { 'batch-1': 1, 'batch-2': 1 },
  );
  assert.deepEqual(await claimCodeProof(db, OTHER, 'dev-a', 100), { ok: true });
  const plain = proofOf('ABX-PLAIN-1234-5678-9ABC-DEFG');
  const db2 = fakeDb(
    { [plain]: { device_hmac: '', batch: '' }, [PROOF]: { device_hmac: 'dev-a', batch: '' } },
    { '': 1 },
  );
  assert.deepEqual(await claimCodeProof(db2, plain, 'dev-a', 100), { ok: true });
});

test('checkCodeProofForDevice: missing/not-imported → not-found；db 失败 → unavailable', async () => {
  const db = fakeDb({});
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-a'), { ok: false, reason: 'not-found' });
  const broken = {
    prepare() {
      return {
        bind() {
          return {
            async first() {
              throw new Error('d1 down');
            },
          };
        },
      };
    },
  };
  assert.deepEqual(await checkCodeProofForDevice(broken, PROOF, 'dev-a'), { ok: false, reason: 'unavailable' });
});
