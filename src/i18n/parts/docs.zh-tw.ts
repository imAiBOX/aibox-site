// 内容页片段：docs · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'AiBOX 怎麼用',
    description:
      '先啟用一次，挑一個 app，讓 AiBOX 下載並檢查它，然後開始用。每個 app 的教學都在這裡。',
    stepsTitle: '四個步驟',
    step1: '打開 AiBOX，填入激活碼。一組碼解鎖一台電腦——可在回饋頁申請。',
    step2: '從清單裡挑一個你要的 app。',
    step3: '點「開始安裝」。AiBOX 會把檔案下載下來、確認它跟該有的完全一樣，再按正確順序把缺的東西補齊。',
    step4: '打開裝好的 app，照它自己的設定教學走一次——key 已經寫在它該在的位置了。',
    appsTitle: '各 app 教學',
    appsDesc: '每個 app 都有專屬頁面，一步一步教你。',
    guidesTitle: '常見問題',
    guideGatekeeper: 'macOS 說「無法打開」——怎麼辦',
    guideSmartscreen: 'Windows 說「未知的發行者」——怎麼辦',
    guideNetwork: '下載很慢或失敗——先檢查你的網路',
    downloadCta: '下載 AiBOX',
    catalogCta: '看所有 app',
    feedbackCta: '回報問題',
  },
};

export default part;
