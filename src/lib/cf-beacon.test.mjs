// Cloudflare Web Analytics 打点配置的守卫。
//
// 这里唯一要防的事故：把 **site_tag** 当成 **site_token** 填进 beacon。
// 后果不是报错，而是「页面正常、数据永远为零」—— 2026-12-10 实测踩过一次，
// 后台已经建站却一条数据都没有。
import test from 'node:test';
import assert from 'node:assert/strict';

import { CF_BEACON_SRC, CF_BEACON_TOKEN, CF_SITE_TAG, beaconAttr } from './cf-beacon.ts';

test('beacon 源是官方 CDN 的 module 脚本', () => {
  assert.equal(CF_BEACON_SRC, 'https://static.cloudflareinsights.com/beacon.min.js');
});

test('token 是 32 位十六进制（Cloudflare RUM 的格式约束）', () => {
  assert.match(CF_BEACON_TOKEN, /^[0-9a-f]{32}$/);
});

test('token 不能是 site_tag（两者长得一样，填错不报错但数据不进）', () => {
  assert.notEqual(CF_BEACON_TOKEN, CF_SITE_TAG);
});

test('data-cf-beacon 属性形状与官方 snippet 一致', () => {
  assert.equal(beaconAttr(), `{"token":"${CF_BEACON_TOKEN}"}`);
  assert.deepEqual(JSON.parse(beaconAttr('a'.repeat(32))), { token: 'a'.repeat(32) });
});
