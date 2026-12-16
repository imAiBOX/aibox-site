// 内容页片段：feedback · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: '意見回報',
    lede: '遇到 bug，或是有東西裝不起來？選下面最快的管道。',
    channels: [
      {
        h: '安裝程式問題',
        p: '閃退、看不懂的錯誤訊息、某個應用程式怎麼裝都裝不起來：在報錯畫面點「一鍵回報」（送出什麼會先攤給你看，敏感資訊已經抹掉），或者寄信到 hi@aibox.im，寫清楚你當時在做什麼、看到什麼。',
        cta: '寄信到 hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: '這個網站',
        p: '連結壞掉、教學寫錯、錯字：寄信到 hi@aibox.im，說清楚是哪一頁。',
        cta: '寄信到 hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      { h: '電子郵件', p: '其他任何事——詢問、合作、媒體——寄到我們的信箱，會有真人看。', cta: 'hi@aibox.im', href: 'mailto:hi@aibox.im' },
    ],
    diagH: '小技巧：讓 AiBOX 自己把問題發出來',
    diag: '出錯時，那個報錯畫面現在有「一鍵回報」按鈕：送出之前會把要送出的全文攤給你看，敏感內容已經抹掉，平常不會自己送出。想手動匯出診斷檔案再寄信，也照樣可以。',
  },
};
export default part;
