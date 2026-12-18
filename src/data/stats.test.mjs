import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyStatsSnapshot,
  fetchStatsSnapshot,
  parseStatsSnapshot,
} from './stats.ts';

test('parseStatsSnapshot reads {counts,downloads,installs} and floors downloads at installs', () => {
  const snap = parseStatsSnapshot({
    counts: { aidog: 21, ollama: 5 },
    downloads: { aidog: 0 },
    installs: { aidog: 2, ollama: 7 },
  });
  assert.deepEqual(snap.views, { aidog: 21, ollama: 5 });
  assert.deepEqual(snap.downloads, { aidog: 2, ollama: 7 });
  assert.deepEqual(snap.installs, { aidog: 2, ollama: 7 });
});

test('parseStatsSnapshot tolerates junk / missing shape without throwing', () => {
  assert.deepEqual(parseStatsSnapshot(null), emptyStatsSnapshot());
  assert.deepEqual(parseStatsSnapshot('junk'), emptyStatsSnapshot());
  assert.deepEqual(parseStatsSnapshot([]), emptyStatsSnapshot());
  const snap = parseStatsSnapshot({
    counts: { a: -1, b: 2.9, c: 'x', d: NaN },
    downloads: 'bad',
    installs: [],
  });
  assert.deepEqual(snap, { views: { b: 2 }, downloads: {}, installs: {} });
});

test('fetchStatsSnapshot returns normalized snapshot on 200', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ counts: { aidog: 3 }, downloads: { aidog: 1 }, installs: { aidog: 2 } }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  const snap = await fetchStatsSnapshot({ fetchImpl });
  assert.equal(calls.length, 1);
  assert.match(String(calls[0].url), /\/api\/stats$/);
  assert.deepEqual(snap, { views: { aidog: 3 }, downloads: { aidog: 2 }, installs: { aidog: 2 } });
});

test('fetchStatsSnapshot fails silently to empty snapshot on HTTP error / network error', async () => {
  const bad = await fetchStatsSnapshot({ fetchImpl: async () => new Response('no', { status: 500 }) });
  assert.deepEqual(bad, emptyStatsSnapshot());
  const broken = await fetchStatsSnapshot({
    fetchImpl: async () => {
      throw new Error('offline');
    },
  });
  assert.deepEqual(broken, emptyStatsSnapshot());
});
