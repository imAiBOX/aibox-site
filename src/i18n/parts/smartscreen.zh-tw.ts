// 内容页片段：smartscreen · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Windows SmartScreen 警告怎麼辦',
    lede: '第一次執行任何下載的檔案都會跳出這個。它不是說 AiBOX 有病毒。點四下就能過。',
    intro: '什麼時候會出現？',
    introBody: '只在你第一次執行從網路下載的檔案時出現。Windows 沒見過這個檔案，所以請你再確認一次。',
    stepsH: '四個步驟',
    steps: [
      { t: '點「更多資訊」', d: '藍色的「Windows 已保護您的電腦」把按鈕藏起來了，點「更多資訊」就會露出來。' },
      { t: '點「仍要執行」', d: '它在對話框底部，旁邊是「不要執行」——我們要的是「仍要執行」。' },
      { t: '若詢問，點「是」', d: '可能會跳出使用者帳戶控制的方塊，點「是」確認。' },
      { t: '進去了', d: 'AiBOX 打開。這個檔案不會再跳第二次。' },
    ],
    shaH: '怎麼確認檔案是真的',
    shaBody: '每個發布檔案都有 SHA-256 校驗值，寫在下載頁和 GitHub Releases 頁面上。和你下載的檔案比對——不一致就別執行。AiBOX 安裝前也會自動校驗每一次下載。',
    shaCta: '開啟下載頁',
    noteH: '為什麼會有這個提示？',
    noteBody: 'AiBOX 目前是未簽章的免安裝版——程式碼簽章憑證要花錢，我們寧可把錢花在工具本身。等用的人多了，買上憑證這個提示就沒了。在那之前，上面的校驗值就是憑據。',
    safetyH: '一條鐵律',
    safetyBody: '任何時候都別把 API key 發給任何人。AiBOX 只會在你自己電腦上把它寫進應用程式的設定檔。',
    back: '回到首頁',
  },
};
export default part;
