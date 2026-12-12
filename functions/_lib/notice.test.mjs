import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildEnvelope,
  etagOf,
  normLang,
  parseReadReport,
  selectDeliverable,
  sortItems,
  toNoticeItem,
} from './notice.ts';

const NOW = 1_800_000_000_000;

function row(over = {}) {
  return {
    id: 'm1',
    title: 'T',
    body: 'B',
    category: 'announcement',
    lang: '',
    urgent: 0,
    pinned: 0,
    starts_at: 0,
    ends_at: 0,
    ...over,
  };
}

test('toNoticeItem：缺字段按最保守值，不抛', () => {
  assert.deepEqual(toNoticeItem({}), {
    id: '',
    title: '',
    body: '',
    category: 'announcement',
    urgent: false,
    pinned: false,
    startsAt: 0,
    endsAt: 0,
    personal: false,
  });
  assert.equal(toNoticeItem({ urgent: 1, pinned: '1' }).urgent, true);
  assert.equal(toNoticeItem({ urgent: '0' }).urgent, false);
  // 数字型字段给脏数据时归零，不让 NaN 漏到客户端
  assert.equal(toNoticeItem({ starts_at: 'oops' }).startsAt, 0);
});

test('selectDeliverable：未到点、已过期、永不过期三种边界', () => {
  const items = selectDeliverable(
    [
      row({ id: 'future', starts_at: NOW + 1000 }),
      row({ id: 'expired', ends_at: NOW }),
      row({ id: 'forever', ends_at: 0 }),
      row({ id: 'running', starts_at: NOW - 1000, ends_at: NOW + 1000 }),
    ],
    NOW,
    '',
  );
  // 新的在前：running 的 startsAt 更大
  assert.deepEqual(items.map((i) => i.id), ['running', 'forever']);
});

test('selectDeliverable：语言只做「更精确优先」，不能漏发通用通知', () => {
  const rows = [
    row({ id: 'all' }),
    row({ id: 'zh', lang: 'zh-CN' }),
    row({ id: 'ja', lang: 'ja' }),
  ];
  assert.deepEqual(
    selectDeliverable(rows, NOW, 'zh-CN').map((i) => i.id).sort(),
    ['all', 'zh'],
  );
  // 大小写/下划线不敏感
  assert.deepEqual(
    selectDeliverable(rows, NOW, 'ZH_cn').map((i) => i.id).sort(),
    ['all', 'zh'],
  );
  // 语言未知：只给通用条目（宁可少发，也别把日语通知糊给所有人）
  assert.deepEqual(selectDeliverable(rows, NOW, '').map((i) => i.id), ['all']);
});

test('sortItems：置顶 > 新 > id 稳定', () => {
  const items = sortItems([
    { ...toNoticeItem(row({ id: 'b', startsAt: 5 })), startsAt: 5 },
    { ...toNoticeItem(row({ id: 'a', startsAt: 5 })), startsAt: 5 },
    { ...toNoticeItem(row({ id: 'old' })), startsAt: 1 },
    { ...toNoticeItem(row({ id: 'pin', pinned: 1 })), startsAt: 0, pinned: true },
  ]);
  assert.deepEqual(items.map((i) => i.id), ['pin', 'a', 'b', 'old']);
});

test('etagOf：内容变则变、同内容稳定、形状可比较', () => {
  const a = etagOf('{"v":1,"items":[]}');
  assert.equal(a, etagOf('{"v":1,"items":[]}'));
  assert.notEqual(a, etagOf('{"v":1,"items":[1]}'));
  assert.match(a, /^"n1-[0-9a-f]+-\d+"$/);
});

test('buildEnvelope：带服务端时间，版本固定为 1', () => {
  const env = buildEnvelope([], NOW);
  assert.equal(env.v, 1);
  assert.equal(env.now, NOW);
  assert.deepEqual(env.items, []);
});

test('normLang：主标签小写、下划线转连字符', () => {
  assert.equal(normLang('  ZH_tw '), 'zh-tw');
  assert.equal(normLang(''), '');
  assert.equal(normLang(null), '');
});

test('parseReadReport：只认 hex 指纹，脏条目丢弃而不是整条失败', () => {
  const hash = 'a'.repeat(32);
  const ok = parseReadReport({
    deviceHash: hash.toUpperCase(),
    items: [
      { id: 'm1', read: true },
      { id: 'm1', read: false }, // 重复：先到先得
      { id: '', read: true }, // 空 id 丢
      { id: 'x'.repeat(80), read: true }, // 超长丢
      { id: 'm2', read: 1 },
      'garbage',
    ],
  });
  assert.equal(ok.ok, true);
  if (!ok.ok) return;
  assert.equal(ok.deviceHash, hash);
  assert.deepEqual(ok.items, [
    { msgId: 'm1', read: true },
    { msgId: 'm2', read: true },
  ]);
});

test('parseReadReport：非法输入与超量', () => {
  assert.equal(parseReadReport(null).ok, false);
  assert.equal(parseReadReport({ deviceHash: 'bogus' }).ok, false);
  assert.equal(parseReadReport({ deviceHash: 'a'.repeat(32), items: 'x' }).ok, true);
  const many = Array.from({ length: 51 }, (_, i) => ({ id: `m${i}`, read: false }));
  const res = parseReadReport({ deviceHash: 'a'.repeat(32), items: many });
  assert.equal(res.ok, false);
});

test('selectDeliverable：定点消息只给那一台设备，公开拉取一条都拿不到', () => {
  const dev = 'a'.repeat(64);
  const rows = [
    row({ id: 'broadcast' }),
    row({ id: 'mine', target_device: dev }),
    row({ id: 'other', target_device: 'b'.repeat(64) }),
  ];
  assert.deepEqual(
    selectDeliverable(rows, NOW, '').map((i) => i.id),
    ['broadcast'],
  );
  const mine = selectDeliverable(rows, NOW, '', dev).map((i) => i.id);
  assert.deepEqual(mine.sort(), ['broadcast', 'mine']);
  // personal 标记：客户端据此显示「发给你的」
  assert.equal(mine.includes('mine') && selectDeliverable(rows, NOW, '', dev).find((i) => i.id === 'mine').personal, true);
});

test('selectDeliverable：可见范围（全部 / 只激活 / 只未激活）', () => {
  const rows = [
    row({ id: 'all' }),
    row({ id: 'paid', audience: 'active' }),
    row({ id: 'free', audience: 'inactive' }),
  ];
  assert.deepEqual(selectDeliverable(rows, NOW, '', '', 'active').map((i) => i.id).sort(), ['all', 'paid']);
  assert.deepEqual(selectDeliverable(rows, NOW, '', '', 'inactive').map((i) => i.id).sort(), ['all', 'free']);
  // 没声明状态：只给通用的（避免把「只给未激活用户」的激活码发给已经激活的人）
  assert.deepEqual(selectDeliverable(rows, NOW, '').map((i) => i.id), ['all']);
});
