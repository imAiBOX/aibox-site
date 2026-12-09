// 内容页片段：gatekeeper · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'macOS 說無法驗證這個應用程式',
    lede: '第一次在 Mac 上打開 AiBOX，會被 macOS 攔下來。這不是說它有病毒。四步就能進去。',
    intro: '什麼時候會出現？',
    introBody: '只在你第一次打開下載的應用程式時出現。macOS 沒見過這個開發者，所以請你再確認一次。',
    stepsH: '四個步驟',
    steps: [
      { t: '在「應用程式」裡對 AiBOX 按右鍵', d: '打開 Finder →「應用程式」，找到 AiBOX，按住 Control 點選（或用兩指點選）再選「打開」。直接雙擊只會打不開。' },
      { t: '在彈出的視窗點「打開」', d: '訊息說無法驗證開發者。「打開」按鈕就在那裡——只有按右鍵時才會出現。' },
      { t: '還是被擋？放行一次', d: '系統設定 →「隱私權與安全性」→ 拉到最下面 →「仍要打開」，再確認一次同樣的視窗。' },
      { t: '進去了', d: 'AiBOX 打開。這個應用程式 macOS 不會再問第二次。' },
    ],
    shaH: '怎麼確認檔案是真的',
    shaBody: '每個發布檔案都有 SHA-256 校驗值，寫在下載頁和 GitHub Releases 頁面上。和你下載的檔案比對——不一致就別執行。',
    shaCta: '開啟下載頁',
    noteH: '為什麼會有這個提示？',
    noteBody:
      'macOS 版目前是 ad-hoc 簽章——能跑，但不是用 Apple 開發者 ID 簽的。請 Apple 公證每年要 $99，我們還沒付這筆錢，所以 macOS 查不到是誰做的。以後可能會做公證，到那時這個視窗就沒了。在那之前，上面的校驗值就是憑據。',
    safetyH: '一條鐵律',
    safetyBody: '任何時候都別把 API key 發給任何人。AiBOX 只會在你自己電腦上把它寫進應用程式的設定檔。',
    back: '回到首頁',
  },
};
export default part;
