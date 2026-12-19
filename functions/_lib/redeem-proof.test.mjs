import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { claimCodeProof, compactRedeemCode, normalizeCodeProof } from './redeem-proof.ts';

const proofOf = (code) => crypto.createHash('sha256').update(compactRedeemCode(code)).digest('hex');
const PROOF = proofOf('ABX-TEST-1234-5678-9ABC-DEFG');

function fakeDb(rows = {}) {
  const map = new Map(Object.entries(rows).map(([k, v]) => [k, { device_hmac: v }]));
  return {
    map,
    prepare(sql) {
      const q = sql.replace(/\s+/g, ' ').trim();
      return {
        bind(...args) {
          return {
            async first() {
              if (/^SELECT device_hmac FROM relay_redeem_codes WHERE code_hash = \?$/.test(q)) {
                const row = map.get(args[0]);
                return row ? { device_hmac: row.device_hmac } : null;
              }
              throw new Error(`unexpected first: ${q}`);
            },
            async run() {
              if (/^UPDATE relay_redeem_codes SET device_hmac = \?, claimed_at = \? WHERE code_hash = \? AND \(device_hmac = '' OR device_hmac IS NULL\)$/.test(q)) {
                const [hmac, , proof] = args;
                const row = map.get(proof);
                if (!row || row.device_hmac) return { meta: { changes: 0 } };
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
