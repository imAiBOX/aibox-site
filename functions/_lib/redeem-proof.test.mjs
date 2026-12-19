import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { checkCodeProofForDevice, claimCodeProof, compactRedeemCode, normalizeCodeProof } from './redeem-proof.ts';

const proofOf = (code) => crypto.createHash('sha256').update(compactRedeemCode(code)).digest('hex');
const PROOF = proofOf('ABX-TEST-1234-5678-9ABC-DEFG');

function fakeDb(rows = {}) {
  // rows: proof → 属主 device_hmac，或 { device_hmac, batch }
  const map = new Map(
    Object.entries(rows).map(([k, v]) => [
      k,
      typeof v === 'string' ? { device_hmac: v, batch: '' } : { device_hmac: '', batch: '', ...v },
    ]),
  );
  return {
    map,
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
              if (/^SELECT 1 AS x FROM relay_redeem_codes WHERE batch = \? AND device_hmac = \? AND code_hash <> \? LIMIT 1$/.test(q)) {
                const [batch, hmac, proof] = args;
                for (const [hash, row] of map) {
                  if (hash !== proof && row.batch === batch && row.device_hmac === hmac) return { x: 1 };
                }
                return null;
              }
              throw new Error(`unexpected first: ${q}`);
            },
            async run() {
              if (/^UPDATE relay_redeem_codes SET device_hmac = \?, claimed_at = \? WHERE code_hash = \? AND \(device_hmac = '' OR device_hmac IS NULL\) AND \(\? = '' OR NOT EXISTS \(SELECT 1 FROM relay_redeem_codes r2 WHERE r2\.batch = \? AND r2\.device_hmac = \? AND r2\.code_hash <> \?\)\)$/.test(q)) {
                const [hmac, , proof, batch] = args;
                const row = map.get(proof);
                if (!row || row.device_hmac) return { meta: { changes: 0 } };
                if (batch) {
                  for (const [hash, other] of map) {
                    if (hash !== proof && other.batch === batch && other.device_hmac === hmac) return { meta: { changes: 0 } };
                  }
                }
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


test('checkCodeProofForDevice: 预检只读；同批已绑另一张 → batch-used；同码同设备幂等；别的设备 → code-used', async () => {
  const OTHER = proofOf('ABX-OTHER-1234-5678-9ABC-DEFG');
  const db = fakeDb({
    [PROOF]: { device_hmac: '', batch: 'batch-20261219' },
    [OTHER]: { device_hmac: '', batch: 'batch-20261219' },
  });
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-a'), { ok: true });
  assert.equal(db.map.get(PROOF).device_hmac, '', '预检不得写入绑定');
  assert.deepEqual(await claimCodeProof(db, PROOF, 'dev-a', 100), { ok: true });
  // 同设备同批另一张：预检与真正绑定都拒绝
  assert.deepEqual(await checkCodeProofForDevice(db, OTHER, 'dev-a'), { ok: false, reason: 'batch-used' });
  assert.deepEqual(await claimCodeProof(db, OTHER, 'dev-a', 200), { ok: false, reason: 'batch-used' });
  // 别的设备可以拿同批的其他码
  assert.deepEqual(await checkCodeProofForDevice(db, OTHER, 'dev-b'), { ok: true });
  assert.deepEqual(await claimCodeProof(db, OTHER, 'dev-b', 300), { ok: true });
  // 已绑定码：同设备幂等 / 别设备 code-used
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-a'), { ok: true });
  assert.deepEqual(await checkCodeProofForDevice(db, PROOF, 'dev-b'), { ok: false, reason: 'code-used' });
});

test('claimCodeProof: 不同批次允许同设备再兑；空批次不受批次限制', async () => {
  const OTHER = proofOf('ABX-NEXT-1234-5678-9ABC-DEFG');
  const db = fakeDb({
    [PROOF]: { device_hmac: 'dev-a', batch: 'batch-1' },
    [OTHER]: { device_hmac: '', batch: 'batch-2' },
  });
  assert.deepEqual(await claimCodeProof(db, OTHER, 'dev-a', 100), { ok: true });
  const plain = proofOf('ABX-PLAIN-1234-5678-9ABC-DEFG');
  const db2 = fakeDb({ [plain]: { device_hmac: '', batch: '' }, [PROOF]: { device_hmac: 'dev-a', batch: '' } });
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
