// 语种清单与语种切换的离线单测（node --test）。
//
// 为什么需要：13 语种扩展后，`switchLangPath` / `negotiateLang` 是**所有页面生成、
// hreflang、CF Function 302** 的共用基础 —— 一旦 `/zh-tw/` 被当成 `/zh/` 切一刀，
// 或 Accept-Language 解析把繁体送进简体，错的是整站而不是某一页。
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SITE_LANGS,
  LANG_ROUTES,
  DEFAULT_LANG,
  isLang,
  langMeta,
  bcp47Of,
  ogLocaleOf,
  nativeNameOf,
  switchLangPath,
  negotiateLang,
} from './langs.ts';

test('13 site languages with unique routes and BCP-47 tags', () => {
  assert.equal(SITE_LANGS.length, 13);
  assert.equal(LANG_ROUTES.length, 13);
  assert.equal(new Set(LANG_ROUTES).size, 13, 'route 必须唯一');
  assert.equal(new Set(SITE_LANGS.map((l) => l.bcp47)).size, 13, 'bcp47 必须唯一');
  assert.equal(new Set(SITE_LANGS.map((l) => l.ogLocale)).size, 13, 'ogLocale 必须唯一');
  // URL 段与历史保持一致（en/zh 已被收录，不能改）
  assert.deepEqual([...LANG_ROUTES], [
    'en',
    'zh',
    'zh-tw',
    'ja',
    'ko',
    'hi',
    'vi',
    'tr',
    'pt',
    'id',
    'fr',
    'de',
    'es',
  ]);
  assert.equal(DEFAULT_LANG, 'en');
  assert.equal(LANG_ROUTES[0], DEFAULT_LANG, 'en 必须在第一位（菜单顺序）');
});

test('translated flags: 波 1+2 = en / zh / zh-tw / ja / ko / pt / id / fr / de / es', () => {
  assert.deepEqual(
    SITE_LANGS.filter((l) => l.translated).map((l) => l.route),
    ['en', 'zh', 'zh-tw', 'ja', 'ko', 'pt', 'id', 'fr', 'de', 'es'],
  );
  // 每个语种都必须有自称（菜单里永远用本语种写自己）
  for (const l of SITE_LANGS) assert.ok(l.nativeName.trim().length > 0, `${l.route} 缺 nativeName`);
});

test('isLang / langMeta / 各 of() 均安全兜底', () => {
  assert.equal(isLang('ja'), true);
  assert.equal(isLang('zh-tw'), true);
  assert.equal(isLang('zh-TW'), false, '路由段大小写敏感（URL 里是小写）');
  assert.equal(isLang('klingon'), false);
  assert.equal(isLang(undefined), false);
  assert.equal(langMeta('ja')?.bcp47, 'ja');
  assert.equal(langMeta('klingon'), undefined);
  // 未知语种不崩：一律回落 en 的元数据
  assert.equal(bcp47Of('klingon'), 'en');
  assert.equal(bcp47Of(undefined), 'en');
  assert.equal(ogLocaleOf('klingon'), 'en_US');
  assert.equal(nativeNameOf('klingon'), 'English');
  assert.equal(bcp47Of('zh-tw'), 'zh-TW');
  assert.equal(ogLocaleOf('zh-tw'), 'zh_TW');
  assert.equal(nativeNameOf('zh-tw'), '繁體中文');
});

test('switchLangPath swaps only the leading language segment', () => {
  assert.equal(switchLangPath('/zh/apps/zed/', 'ja'), '/ja/apps/zed/');
  assert.equal(switchLangPath('/zh/apps/zed/', 'zh-tw'), '/zh-tw/apps/zed/');
  assert.equal(switchLangPath('/en/', 'es'), '/es/');
  // 没有语种段的路径（静态资源 / 未知前缀）→ 落到 `<lang>/`（本站只有前缀式路由）
  assert.equal(switchLangPath('/openapi.json', 'ja'), '/ja/');
  assert.equal(switchLangPath('/docs/', 'ja'), '/ja/');
});

test('switchLangPath does not mistake zh-tw for zh', () => {
  // 老写法 `path.replace('/'+lang+'/', ...)` 会在这里切错（`/zh-tw/` 里含 `/zh`）
  assert.equal(switchLangPath('/zh-tw/', 'ja'), '/ja/');
  assert.equal(switchLangPath('/zh-tw/apps/zed/', 'en'), '/en/apps/zed/');
  assert.equal(switchLangPath('/zh-tw/zh/', 'en'), '/en/zh/', '路径中间的同名段不能被替换');
});

test('negotiateLang picks the best supported route from Accept-Language', () => {
  const cases = [
    ['', 'en'], // 无请求头 → 默认英文
    [null, 'en'],
    ['zh-CN,zh;q=0.9', 'zh'],
    ['zh-TW', 'zh-tw'],
    ['zh-HK,zh;q=0.8', 'zh-tw'], // 港繁 → 繁体
    ['zh-Hant', 'zh-tw'],
    ['zh-Hans', 'zh'],
    ['zh;q=0.5', 'zh'],
    ['en-GB;q=0.8,fr;q=0.9', 'fr'], // 权重优先于出现顺序
    ['ja,en;q=0.5', 'ja'],
    ['ko-KR', 'ko'],
    ['pt-PT', 'pt'], // 主部回落
    ['*', 'en'], // 通配 → 默认
    ['klingon', 'en'], // 全不中 → 默认
    ['de-DE,de;q=0.9,en;q=0.8', 'de'],
  ];
  for (const [header, expected] of cases) {
    assert.equal(negotiateLang(header), expected, `Accept-Language: ${header}`);
  }
});
