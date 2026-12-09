// Offline tests: 公告 / 广告的匿名计数（`_lib/board-metrics.ts`）。
//
// 这层逻辑的价值全在「额度」和「不认坏数据」两件事上，所以测试也钉这两件：
// ① 攒够 100 次 / 满 5 分钟才写 KV（否则日活一上来就把 1000 写/天的额度打穿）；
// ② KV 里的值被手工改坏 / 旧形状 → 认不出来就丢，不抛错、不 5xx。
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BOARD_METRICS_FLUSH_EVERY,
  BOARD_METRICS_FLUSH_MS,
  BOARD_METRICS_KV_KEY,
  createBoardMetricsBuffer,
  normalizeBoardMetrics,
  parseBoardMetricRequest,
} from './board-metrics.ts';

/** 假 KV：记录写入次数，`get` 可注入坏值或抛错。 */
function makeStore({ raw = null, throwOnGet = false, throwOnPut = false } = {}) {
  const puts = [];
  return {
    puts,
    async get(key, type) {
      assert.equal(key, BOARD_METRICS_KV_KEY);
      assert.equal(type, 'json');
      if (throwOnGet) throw new Error('kv down');
      return raw;
    },
    async put(key, value) {
      if (throwOnPut) throw new Error('kv down');
      puts.push({ key, value: JSON.parse(value) });
    },
  };
}

test('normalizeBoardMetrics：坏形状一律丢，好形状保留整数', () => {
  assert.deepEqual(normalizeBoardMetrics(null), {});
  assert.deepEqual(normalizeBoardMetrics([]), {});
  assert.deepEqual(normalizeBoardMetrics('x'), {});
  assert.deepEqual(normalizeBoardMetrics({ a: 5 }), {}, '早期手写数字 → 丢');
  assert.deepEqual(normalizeBoardMetrics({ a: { i: 3, c: 1 } }), { a: { i: 3, c: 1 } });
  assert.deepEqual(normalizeBoardMetrics({ a: { i: 3, c: 0 } }), { a: { i: 3, c: 0 } });
  assert.deepEqual(normalizeBoardMetrics({ a: { i: 0, c: 0 } }), {}, '全零条目不留');
  assert.deepEqual(normalizeBoardMetrics({ a: { i: -2, c: 1.7 } }), { a: { i: 0, c: 1 } }, '负数丢弃、小数取整');
  assert.deepEqual(normalizeBoardMetrics({ a: { i: 2, c: 1 }, '': { i: 1, c: 0 } }), { a: { i: 2, c: 1 } });
});

test('parseBoardMetricRequest：itemId 必须在现网投放清单里，event 只认两种', () => {
  const known = new Set(['a', 'b']);
  assert.deepEqual(parseBoardMetricRequest({ itemId: 'a', event: 'impression' }, known), {
    itemId: 'a',
    event: 'impression',
  });
  assert.deepEqual(parseBoardMetricRequest({ itemId: ' b ', event: 'click' }, known), { itemId: 'b', event: 'click' });
  // 未知 id / 缺字段 / 未知事件 / 非对象 → null（→ 400，防垃圾写入）
  assert.equal(parseBoardMetricRequest({ itemId: 'zzz', event: 'click' }, known), null);
  assert.equal(parseBoardMetricRequest({ event: 'click' }, known), null);
  assert.equal(parseBoardMetricRequest({ itemId: 'a', event: 'view' }, known), null);
  assert.equal(parseBoardMetricRequest(null, known), null);
  assert.equal(parseBoardMetricRequest({ itemId: 'x'.repeat(65), event: 'click' }, known), null);
});

test('缓冲：不到阈值不写 KV，到 100 次才写一次（额度纪律）', async () => {
  const store = makeStore();
  const buf = createBoardMetricsBuffer();
  for (let i = 0; i < BOARD_METRICS_FLUSH_EVERY - 1; i += 1) buf.record('a', 'impression');
  assert.equal(await buf.maybeFlush(store), false);
  assert.equal(store.puts.length, 0, '99 次不该落盘');

  buf.record('a', 'impression');
  assert.equal(await buf.maybeFlush(store), true);
  assert.equal(store.puts.length, 1);
  assert.deepEqual(store.puts[0].value, { a: { i: 100, c: 0 } });
  // 写完即清空：再调一次不重复写
  assert.equal(await buf.maybeFlush(store), false);
  assert.equal(store.puts.length, 1);
});

test('缓冲：满 5 分钟也会写（低流量下也要有数）', async () => {
  const store = makeStore();
  const buf = createBoardMetricsBuffer();
  const t0 = Date.now();
  buf.record('a', 'click');
  assert.equal(await buf.maybeFlush(store, t0), false, '刚记录就 flush → 不该写');
  assert.equal(await buf.maybeFlush(store, t0 + BOARD_METRICS_FLUSH_MS), true);
  assert.deepEqual(store.puts[0].value, { a: { i: 0, c: 1 } });
});

test('缓冲：read-modify-write 保留已有计数（不覆盖别人的数）', async () => {
  const store = makeStore({ raw: { a: { i: 7, c: 2 }, b: { i: 1, c: 0 } } });
  const buf = createBoardMetricsBuffer(1, 0);
  buf.record('a', 'impression');
  buf.record('a', 'click');
  buf.record('c', 'impression');
  await buf.maybeFlush(store);
  assert.deepEqual(store.puts[0].value, {
    a: { i: 8, c: 3 },
    b: { i: 1, c: 0 },
    c: { i: 1, c: 0 },
  });
});

test('缓冲：KV 写失败 → 计数并回内存等下次，且不抛错', async () => {
  const store = makeStore({ throwOnPut: true });
  const buf = createBoardMetricsBuffer(1, 0);
  buf.record('a', 'impression');
  assert.equal(await buf.maybeFlush(store), false); // 不抛
  // 下次写成功（换一个能写的 store）时应带上刚才那一次
  const ok = makeStore();
  await buf.maybeFlush(ok);
  assert.deepEqual(ok.puts[0].value, { a: { i: 1, c: 0 } });
});

test('totals：KV + 内存未 flush 部分合并；KV 读失败只回内存部分', async () => {
  const store = makeStore({ raw: { a: { i: 5, c: 1 } } });
  const buf = createBoardMetricsBuffer();
  buf.record('a', 'click');
  buf.record('b', 'impression');
  assert.deepEqual(await buf.totals(store), { a: { i: 5, c: 2 }, b: { i: 1, c: 0 } });

  const down = makeStore({ throwOnGet: true });
  assert.deepEqual(await buf.totals(down), { a: { i: 0, c: 1 }, b: { i: 1, c: 0 } });
  assert.deepEqual(await buf.totals(undefined), { a: { i: 0, c: 1 }, b: { i: 1, c: 0 } });
});

test('缓冲：并发 flush 串行化（同一 isolate 不互相覆盖）', async () => {
  const store = makeStore();
  const buf = createBoardMetricsBuffer(1, 0);
  buf.record('a', 'impression');
  const first = buf.maybeFlush(store);
  const second = buf.maybeFlush(store);
  await Promise.all([first, second]);
  assert.equal(store.puts.length, 1, '并发调用只写一次');
});
