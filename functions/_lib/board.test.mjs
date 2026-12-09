// Offline tests: 公告 / 广告投放判定（`functions/_lib/board.ts` 纯逻辑）。
// 时间一律用固定时刻 + 显式时区，禁止依赖本机时钟/时区（CI 在 UTC，本机在 UTC+7）。
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BOARD_BUCKET_MS,
  BOARD_MAX_ITEMS,
  SLOTS,
  boardClock,
  boardEtag,
  etagMatches,
  hhmmToMinutes,
  normalizeLang,
  normalizeBoardState,
  parseBoardState,
  resolveBoard,
  sanitizeLede,
  sanitizeLinkUrl,
  toPublicItem,
  windowMatches,
} from './board.ts';

/** 2026-12-09T02:00Z = 2026-12-09 10:00 Asia/Shanghai（周三，weekday=3）。 */
const NOW = Date.parse('2026-12-09T02:00:00Z');
/** 2026-12-08T16:30Z = 2026-12-09 00:30 Asia/Shanghai（周三凌晨 → 跨零点尾巴归属周二）。 */
const MIDNIGHT_TAIL = Date.parse('2026-12-08T16:30:00Z');

function makeItem(over = {}) {
  return {
    id: 'a',
    kind: 'announcement',
    slot: 'idle-sidebar',
    priority: 0,
    weight: 1,
    enabled: true,
    title: '标题',
    body: '正文',
    lang: null,
    windows: [],
    dateRange: null,
    ...over,
  };
}

function makeState(items, slots = { 'idle-sidebar': { enabled: true } }) {
  return { v: 1, tz: 'Asia/Shanghai', slots, items };
}

const resolve = (state, opts = {}) => resolveBoard(state, { slot: 'idle-sidebar', lang: 'en', nowMs: NOW, ...opts });

test('槽位未启用 / 开关缺失 → 空数组（预留位默认关）', () => {
  const items = [makeItem()];
  assert.deepEqual(resolve(makeState(items, {})).items, []);
  assert.deepEqual(resolve(makeState(items, { 'idle-sidebar': { enabled: false } })).items, []);
  assert.deepEqual(resolve(makeState(items, { 'idle-footer': { enabled: true } })).items, []);
});

test('槽位不在目录 → 空数组（目录是唯一真源）', () => {
  assert.equal(SLOTS['idle-sidebar'].v1, true);
  assert.deepEqual(resolveBoard(makeState([makeItem()]), { slot: 'nope', lang: 'en', nowMs: NOW }).items, []);
});

test('公告整体先于广告，即使广告 priority 更高', () => {
  const state = makeState([
    makeItem({ id: 'ad-high', kind: 'ad', priority: 100 }),
    makeItem({ id: 'ann-low', kind: 'announcement', priority: 0 }),
  ]);
  const { items } = resolve(state);
  assert.equal(items[0].id, 'ann-low');
  assert.equal(items[1].id, 'ad-high');
});

test('同 kind 内按 priority desc；item.enabled=false 被过滤', () => {
  const state = makeState([
    makeItem({ id: 'p10', priority: 10 }),
    makeItem({ id: 'p90', priority: 90 }),
    makeItem({ id: 'off', priority: 100, enabled: false }),
    makeItem({ id: 'p50', priority: 50 }),
  ]);
  assert.deepEqual(resolve(state).items.map((i) => i.id), ['p90', 'p50', 'p10']);
});

test('weight 轮换：同 5 分钟桶内稳定，跨桶变化；权重高的被选中更多', () => {
  const state = makeState([
    makeItem({ id: 'ad-a', kind: 'ad', priority: 0, weight: 9 }),
    makeItem({ id: 'ad-b', kind: 'ad', priority: 0, weight: 1 }),
  ]);
  const bucketStart = Math.floor(NOW / BOARD_BUCKET_MS) * BOARD_BUCKET_MS;
  const firstAt = (ms) => resolve(state, { nowMs: ms }).items[0].id;

  // 同桶内（桶首 + 1s 与 +4min）结果必须一致，否则客户端会闪烁
  assert.equal(firstAt(bucketStart + 1_000), firstAt(bucketStart + 4 * 60_000));

  const counts = { 'ad-a': 0, 'ad-b': 0 };
  for (let b = 0; b < 40; b += 1) counts[firstAt(bucketStart + b * BOARD_BUCKET_MS + 1_000)] += 1;
  assert.ok(counts['ad-a'] > counts['ad-b'], `权重 9 应多于权重 1：${JSON.stringify(counts)}`);
  assert.ok(counts['ad-a'] + counts['ad-b'] === 40);
});

test('跨零点：00:30 命中 22:00-02:00，且星期归属前一天', () => {
  const clock = boardClock(MIDNIGHT_TAIL, 'Asia/Shanghai');
  assert.equal(clock.date, '2026-12-09');
  assert.equal(clock.minutes, 30);
  assert.equal(clock.weekday, 3); // 周三

  // days=[2]（周二）→ 命中：这段是「周二 22:00 开始」的时段
  assert.equal(windowMatches({ days: [2], start: '22:00', end: '02:00' }, clock), true);
  // days=[3]（周三）→ 不命中：不能按「当天」算星期
  assert.equal(windowMatches({ days: [3], start: '22:00', end: '02:00' }, clock), false);
  // 21:59 尚未开始；02:00 已结束（右开）
  assert.equal(windowMatches({ days: 'daily', start: '22:00', end: '02:00' }, { ...clock, minutes: 21 * 60 + 59 }), false);
  assert.equal(windowMatches({ days: 'daily', start: '22:00', end: '02:00' }, { ...clock, minutes: 180 }), false);
  assert.equal(windowMatches({ days: 'daily', start: '22:00', end: '02:00' }, { ...clock, minutes: 23 * 60 }), true);
});

test('时段外的条目被过滤；windows 为空表示全天候', () => {
  const morning = makeItem({ id: 'm', windows: [{ days: 'daily', start: '08:00', end: '10:00' }] });
  const noWindow = makeItem({ id: 'always' });
  const evening = makeItem({ id: 'e', windows: [{ days: [3], start: '18:00', end: '24:00' }] });
  // NOW = 10:00 → 08:00-10:00 已结束（右开区间）
  assert.deepEqual(resolve(makeState([morning, noWindow, evening])).items.map((i) => i.id), ['always']);
  // 09:59 命中
  const at0959 = NOW - 60_000;
  assert.deepEqual(resolve(makeState([morning]), { nowMs: at0959 }).items.map((i) => i.id), ['m']);
});

test('星期不匹配被过滤；时段星期数组多值取并集', () => {
  const wed = makeItem({ id: 'wed', windows: [{ days: [3], start: '00:00', end: '23:59' }] });
  const mon = makeItem({ id: 'mon', windows: [{ days: [1], start: '00:00', end: '23:59' }] });
  assert.deepEqual(resolve(makeState([wed, mon])).items.map((i) => i.id), ['wed']);
  const multi = makeItem({ id: 'multi', windows: [{ days: [1, 3], start: '00:00', end: '23:59' }] });
  assert.deepEqual(resolve(makeState([multi])).items.map((i) => i.id), ['multi']);
});

test('dateRange 含首含尾，范围外被过滤', () => {
  // 优先级给不同的值：同优先级之间会按 weight 轮换，顺序随桶变化（这里只验日期判定）
  const sameDay = makeItem({ id: 'same', priority: 10, dateRange: { from: '2026-12-09', to: '2026-12-09' } });
  const future = makeItem({ id: 'future', priority: 10, dateRange: { from: '2026-12-10', to: '2026-12-31' } });
  const past = makeItem({ id: 'past', priority: 10, dateRange: { from: '2026-11-01', to: '2026-12-08' } });
  const openEnd = makeItem({ id: 'open', priority: 20, dateRange: { from: '2026-12-01' } });
  assert.deepEqual(resolve(makeState([sameDay, future, past, openEnd])).items.map((i) => i.id), ['open', 'same']);
});

test('语言过滤：zh 归一化（zh-CN / zh-Hans → zh），空 lang 全语种', () => {
  assert.equal(normalizeLang('zh-CN'), 'zh');
  assert.equal(normalizeLang('zh_Hans'), 'zh');
  assert.equal(normalizeLang('zh-Hant-TW'), 'zh-tw');
  assert.equal(normalizeLang('en-US'), 'en');
  assert.equal(normalizeLang(''), 'en');

  const zh = makeItem({ id: 'zh', priority: 20, lang: ['zh-CN'] });
  const ja = makeItem({ id: 'ja', priority: 20, lang: ['ja'] });
  const all = makeItem({ id: 'all', priority: 10, lang: null });
  assert.deepEqual(resolve(makeState([zh, ja, all]), { lang: 'zh-CN' }).items.map((i) => i.id), ['zh', 'all']);
  // zh-TW 不能命中 zh
  assert.deepEqual(resolve(makeState([zh, ja, all]), { lang: 'zh-TW' }).items.map((i) => i.id), ['all']);
  // zh-HK 与 zh-Hant 都是繁体口径
  assert.deepEqual(resolve(makeState([makeItem({ id: 'tw', lang: ['zh-Hant'] })]), { lang: 'zh-HK' }).items.map((i) => i.id), ['tw']);
});

test('每次最多返回 3 条（第 1 条是当前展示）', () => {
  const items = Array.from({ length: 6 }, (_, i) => makeItem({ id: `p${100 - i}`, priority: 100 - i }));
  const { items: out } = resolve(makeState(items));
  assert.equal(out.length, BOARD_MAX_ITEMS);
  assert.deepEqual(out.map((i) => i.id), ['p100', 'p99', 'p98']);
});

test('时区可覆盖：同一时刻在不同时区落在不同时段', () => {
  const item = makeItem({ id: 't', windows: [{ days: 'daily', start: '01:00', end: '03:00' }] });
  const state = makeState([item]);
  // NOW = 02:00 UTC = 10:00 上海 → UTC 口径命中，上海口径不命中
  assert.deepEqual(resolve(state, { timeZone: 'UTC' }).items.map((i) => i.id), ['t']);
  assert.deepEqual(resolve(state, { timeZone: 'Asia/Shanghai' }).items, []);
  // 非法时区退回运营时区，不抛异常
  assert.deepEqual(resolve(state, { timeZone: 'Not/AZone' }).items, []);
});

test('受限 Markdown：javascript:/http/协议相对外链被干掉，https 与站内路径保留', () => {
  assert.equal(sanitizeLinkUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeLinkUrl('data:text/html,x'), null);
  assert.equal(sanitizeLinkUrl('http://aibox.im/'), null);
  assert.equal(sanitizeLinkUrl('//evil.example/x'), null);
  assert.equal(sanitizeLinkUrl('/faq'), '/faq');
  assert.equal(sanitizeLinkUrl('https://aibox.im/faq'), 'https://aibox.im/faq');

  const out = sanitizeLede('看 [文档](javascript:alert(1)) 和 [官网](http://x.example) 以及 [FAQ](/faq)\n<script>alert(1)</script>**加粗**');
  assert.ok(!out.includes('javascript'), out);
  assert.ok(!out.includes('http://'), out);
  assert.ok(out.includes('[FAQ](/faq)'), out);
  assert.ok(out.includes('文档') && out.includes('官网'), out);
  assert.ok(!out.includes('<script'), out);
  assert.ok(out.includes('**加粗**'), out);
  // 内联图片整段丢弃
  assert.equal(sanitizeLede('前![t](https://x.example/p.png)后'), '前后');
});

test('解析容错：坏 JSON / 版本不符 / items 非数组 → null（上层按空投放处理）', () => {
  assert.equal(parseBoardState(null), null);
  assert.equal(parseBoardState('{oops'), null);
  assert.equal(parseBoardState('[]'), null);
  assert.equal(normalizeBoardState({ v: 2, items: [] }), null);
  assert.equal(normalizeBoardState({ v: 1, items: 'x' }), null);
  const ok = normalizeBoardState(JSON.stringify({ v: 1, slots: { 'idle-sidebar': { enabled: true }, bogus: { enabled: true } }, items: [makeItem()] }));
  assert.deepEqual(Object.keys(ok.slots), ['idle-sidebar']);
  assert.equal(resolveBoard(null, { slot: 'idle-sidebar', nowMs: NOW }).items.length, 0);
});

test('输出映射：imageUrl 走 /api/board-img/<key>，非法 key 丢弃，hhmm 解析严格', () => {
  assert.equal(hhmmToMinutes('08:00'), 480);
  assert.equal(hhmmToMinutes('8:05'), 485);
  assert.equal(hhmmToMinutes('24:00'), 1440, '后台「全天 / 18–24」预设写的就是 24:00');
  assert.equal(hhmmToMinutes('24:01'), null, '24 点之后没有合法分钟');
  assert.equal(hhmmToMinutes('25:00'), null);
  assert.equal(hhmmToMinutes('08:60'), null);
  assert.equal(hhmmToMinutes('garbage'), null);

  const withImg = resolve(
    makeState([makeItem({ image: { key: 'abc-1', mime: 'image/png' }, link: { url: 'https://aibox.im/x', label: '了解' } })]),
  ).items[0];
  const wire = toPublicItem(withImg);
  assert.equal(wire.imageUrl, '/api/board-img/abc-1');
  assert.deepEqual(wire.link, { url: 'https://aibox.im/x', label: '了解' });
  assert.equal(JSON.stringify(wire).includes('javascript'), false);

  // 后台存的是 `boardimg:<id>`（同一值既当 KV 键又当引用），站点必须能剥前缀
  const prefixed = resolve(makeState([makeItem({ image: { key: 'boardimg:2026-12-09-abcd1234', mime: 'image/png' } })])).items[0];
  assert.equal(toPublicItem(prefixed).imageUrl, '/api/board-img/2026-12-09-abcd1234');

  const badImg = resolve(makeState([makeItem({ image: { key: '../../etc/passwd' } })])).items[0];
  assert.equal(toPublicItem(badImg).imageUrl, null);

  const noImg = resolve(makeState([makeItem()])).items[0];
  assert.equal(toPublicItem(noImg).imageUrl, null);
});

test('ETag：16 hex 且稳定；If-None-Match 容忍 W/ 与列表', async () => {
  const a = await boardEtag('state\0idle-sidebar\0en\0 123');
  assert.match(a, /^[0-9a-f]{16}$/);
  assert.equal(a, await boardEtag('state\0idle-sidebar\0en\0 123'));
  assert.notEqual(a, await boardEtag('state\0idle-sidebar\0zh\0 123'));

  assert.equal(etagMatches(`"${a}"`, `"${a}"`), true);
  assert.equal(etagMatches(`W/"${a}"`, `"${a}"`), true);
  assert.equal(etagMatches(`"zzz", "${a}"`, `"${a}"`), true);
  assert.equal(etagMatches('"zzz"', `"${a}"`), false);
  assert.equal(etagMatches(null, `"${a}"`), false);
});

test('同素材不连续：两条广告时连续桶不会都选中同一条', () => {
  const state = makeState([
    makeItem({ id: 'ad-a', kind: 'ad', priority: 0, weight: 1 }),
    makeItem({ id: 'ad-b', kind: 'ad', priority: 0, weight: 1 }),
  ]);
  const bucketStart = Math.floor(NOW / BOARD_BUCKET_MS) * BOARD_BUCKET_MS;
  let prev = null;
  let repeats = 0;
  for (let b = 0; b < 30; b += 1) {
    const id = resolve(state, { nowMs: bucketStart + b * BOARD_BUCKET_MS + 1_000 }).items[0].id;
    if (id === prev) repeats += 1;
    prev = id;
  }
  assert.equal(repeats, 0, '相邻桶里出现了同一素材（会被用户看成「广告没换过」）');
});
