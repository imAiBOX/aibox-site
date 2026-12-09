// 内容页片段：docs · 日本語（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'AiBOXの使い方',
    description:
      'アプリを選んで、ダウンロードと確認は AiBOX に任せ、そのまま使い始めましょう。アプリごとの案内もここにそろっています。',
    stepsTitle: '3つの手順',
    step1: 'AiBOX を開き、一覧から使いたいアプリを選びます。',
    step2: '「インストール開始」をクリックします。AiBOX がファイルをダウンロードし、正しいものかどうかを確かめます。',
    step3: 'インストールされたアプリを開き、そのアプリの案内にしたがって設定します。',
    appsTitle: 'アプリごとの案内',
    appsDesc: 'どのアプリにも、手順を追った専用のページがあります。',
    guidesTitle: 'よくある質問',
    guideGatekeeper: 'macOS で「開けません」と言われるとき',
    guideSmartscreen: 'Windows で「提供元不明」と言われるとき',
    guideNetwork: 'ダウンロードが遅い・失敗するときは接続を確認',
    downloadCta: 'AiBOXをダウンロード',
    catalogCta: 'アプリをすべて見る',
    feedbackCta: '不具合を報告',
  },
};

export default part;
