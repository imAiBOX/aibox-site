// 内容页片段：feedback · 日本語（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'フィードバック',
    lede: '不具合を見つけた、またはうまくインストールできないときは、下の一番早い窓口を使ってください。',
    channels: [
      {
        h: 'インストーラーの問題',
        p:
          '強制終了する、エラーの意味が分からない、特定のアプリがどうしても入らない——そんなときは aibox-app リポジトリで Issue を作ってください。何をしていて何が起きたかを書いてください。エラーの文言をそのまま貼ってもらえると一番助かります。',
        cta: 'aibox-app の Issue を開く',
        href: 'https://github.com/imAiBOX/aibox-app/issues',
      },
      {
        h: 'このサイトについて',
        p: 'リンク切れ、説明の間違い、誤字は aibox-site リポジトリの担当です。',
        cta: 'aibox-site の Issue を開く',
        href: 'https://github.com/imAiBOX/aibox-site/issues',
      },
      { h: 'メール', p: 'Issue には向かない相談、提携、取材などはメールへ。人が読んで返します。', cta: 'hi@aibox.im', href: 'mailto:hi@aibox.im' },
    ],
    diagH: 'ヒント：AiBOX にそのまま送ってもらう',
    diag: 'エラーが出たとき、その画面には「ワンクリック報告」ボタンがあります。送る前に、送られる全文がそのまま表示され、機密の情報はあらかじめ取り除かれています。自動で送られることはありません。診断情報を手動で書き出して Issue に添付する、というやり方もこれまでどおり使えます。',
  },
};
export default part;
