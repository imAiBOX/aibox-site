// 内容页片段：about · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: '關於 AiBOX',
    lede: 'AiBOX（中文名：智能盒子）替「只想讓它直接能用」的人，安裝桌面上的 AI 工具。',
    blocks: [
      {
        h: '這是什麼',
        p: '一個給 Windows 和 macOS 用的小型免安裝程式。你從應用程式目錄挑一個 app，AiBOX 檢查你的電腦、按順序補上缺的東西、填好你的 API key，最後確認這個 app 真的回得了話。有東西擋路就清掉——用白話說，一次一步。',
      },
      {
        h: '這不是什麼',
        p: 'AiBOX 不是商店、不是雲端服務，也不是陪你聊天的助理。它是一個工具箱：把工具裝好、弄到能用，然後退到旁邊。',
      },
      {
        h: '獨立專案',
        p: 'AiBOX 是獨立的社群專案，與目錄裡的官方 app 沒有關係。那些名稱與商標屬於各自的擁有者。我們只負責安裝。',
      },
      {
        h: '開放原始碼',
        p: '安裝程式、這個網站和目錄資料，全都放在 imAiBOX 組織的公開 GitHub 儲存庫裡。你可以讀程式碼、核對校驗碼、送出 pull request。',
      },
    ],
    contactH: '聯絡我們',
    contact: '問題、合作或媒體採訪：hi@aibox.im。回報問題最快的方式是 GitHub 的 Issue。',
    github: 'GitHub 組織',
  },
};

export default part;
