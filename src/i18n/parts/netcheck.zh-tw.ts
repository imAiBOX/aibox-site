// 内容页片段：netcheck · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: '網路自我檢查',
    lede: '下載很慢，或裝到一半出現網路錯誤？照清單走兩分鐘，多數情況就好了。',
    stepsH: '從上往下走',
    steps: [
      { t: '網路還通嗎？', d: '用瀏覽器隨便開個網頁。打不開就先修網路——這份清單救不了斷網。' },
      { t: '下載網址打得開嗎？', d: 'AiBOX 本體從 aibox.im 取，應用程式包由目錄裡的各自來源提供（不少在 GitHub）。aibox.im 或 github.com 打不開，下載就過不去。' },
      { t: '換個網路試試', d: '切到手機熱點一分鐘。熱點上行，就是你原本的網路（或它的代理/VPN 設定）有問題。' },
      { t: '讓 AiBOX 換來源', d: 'AiBOX 會依序嘗試多個下載鏡像，切換時會告訴你。一個來源掛了它自己換下一個——讓它跑完就好。' },
      { t: '還是不行？匯出診斷', d: 'AiBOX 能產生一份抹掉敏感資訊的報告，寫清楚你電腦上發生了什麼。隨用戶端的一鍵回報送出，或寄到 hi@aibox.im——我們看真實數字，不猜。' },
    ],
    faqLinkH: '還有問題',
    faqLink: '常見問題裡有 key、解除安裝、SmartScreen 這些。',
    faqCta: '開啟常見問題',
    feedbackCta: '回報問題',
    back: '回到首頁',
  },
};
export default part;
