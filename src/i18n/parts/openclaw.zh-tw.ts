// 内容页片段：openclaw · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: '應用程式指南',
      lede: 'OpenClaw 把大型模型接到你的聊天裡：Telegram、WhatsApp 等等。AiBOX 幫你安裝，也幫你填好 API key。',
      cta: '下載 AiBOX',
      jumpReq: '系統需求',
      jumpConfig: '設定 API key',
      back: '回到應用程式目錄',
      alt: 'OpenClaw 的龍蝦標誌',
    },
    requirements: {
      heading: '系統需求',
      nodeH: 'Node.js（OpenClaw 執行時靠的引擎）',
      rec: '建議',
      ok: '支援',
      bad: 'OpenClaw 不支援',
      nodeNote: 'Node 太舊嗎？AiBOX 會另外裝一個支援的新版本，原本的 Node 完全不會被動到。',
      osH: '系統',
      placeholder: '準備中 · 取不到應用程式目錄',
    },
    install: {
      heading: '三個步驟完成安裝',
      steps: [
        {
          t: '安裝 AiBOX',
          d: 'Windows 和 macOS 共用一個免安裝檔案。雙擊就能開，不用安裝程式，也不用系統管理員權限。',
          cta: '前往下載',
        },
        { t: '選擇 OpenClaw', d: 'AiBOX 會先看你的電腦已經有什麼，再照順序自動補上缺的。', cta: '' },
        { t: '照著畫面做', d: '它會填入你的 API key、寫好設定檔，還會真的送出一則測試訊息。你只要點。', cta: '' },
      ],
      done: '能跑起來，才算裝好。',
    },
    config: {
      heading: '設定 API key — {count} 種方式',
      lede: 'API key（一串很長的密碼，用來證明請求真的來自你）讓 OpenClaw 能跟模型供應商對話。挑一種適合你的方式就好。',
      autoNote: '從 AiBOX 安裝時，這一步會自動完成。這一頁是寫給想自己動手的人。',
      safetyH: '顧好 key 的三條規則',
      safety: [
        '不要傳給任何人 — 客服也從來不需要你的 key。',
        '截圖和聊天時把它遮起來。',
        '如果外流了，到供應商的後台撤銷，再重新做一個。',
      ],
      writeH: 'key 寫在哪裡',
      writeNote: 'OpenClaw 自己的設定檔，放在你的使用者資料夾裡。AiBOX 寫入前會先備份，其他設定都幫你保留。',
      getKeyH: '怎麼拿到 key',
      sharedWith: '同一把 key 也能用在這裡其他 {count} 個應用程式。',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: '建議',
          rebate: '聯盟揭露：如果你透過我們的連結註冊，我們可能獲得佣金 — 你付的價格不會因此改變。',
          why: '一把 key 就能用所有模型，也接受人民幣卡片。新手預設選這個。',
          steps: ['打開 openrouter.ai/keys 並登入。', '儲值一點金額 — 可以使用人民幣卡片。', '按「Create Key」，複製畫面上出現的那串字。'],
          keyHint: '開頭是 sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic（Claude）',
          tag: '',
          rebate: '',
          why: 'Claude 的官方 API — 直接跟原廠接。',
          steps: ['打開 console.anthropic.com，註冊或登入。', '在「設定 → Billing」加值。', '打開「設定 → Keys」，按「Create Key」。'],
          keyHint: '開頭是 sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'GPT 模型用的 OpenAI 官方 API。',
          steps: ['打開 platform.openai.com，註冊或登入。', '加值 — 需要一張付款卡片。', '打開 API keys，按「Create new secret key」。'],
          keyHint: '開頭是 sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: '有 Google 帳號就能用，也有一個免費額度可以試。',
          steps: ['打開 aistudio.google.com，用 Google 帳號登入。', '按「Create API key」。', '複製畫面上出現的那串字。'],
          keyHint: '開頭是 AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Claude 訂閱',
          tag: '',
          rebate: '',
          why: '已經在付 Claude 的錢？直接用你的訂閱 — 不用複製 key，登入就好。',
          steps: ['在精靈裡選 Claude 登入這個選項。', '用你的 Claude 帳號登入並同意授權。', '完成 — 用的是你訂閱的額度，不用再多買什麼。'],
          keyHint: '不用 key — 登入就好',
          note: '',
        },
        {
          id: 'ollama',
          name: '本機 Ollama',
          tag: '',
          rebate: '',
          why: '完全離線、免費，跑在你自己的電腦上。需要 8GB 以上記憶體，下載模型也要等一會兒。',
          steps: ['從 ollama.com/download 安裝 Ollama。', '下載一個小模型（精靈會推薦一個）。', '把 OpenClaw 指向本機位址 http://127.0.0.1:11434。'],
          keyHint: '不需要 key',
          note: 'AiBOX 目前還不支援這個方式 — 先請你手動設定。',
        },
      ],
      tokensHubsPath: {
        tag: '建議',
        why: '一把 key 就能用 Claude、GPT、Gemini 等 49 個模型 — 這是同時相容 OpenAI 與 Anthropic 格式的轉接服務，用額度計費，可用 USDT、WeChat 或 Alipay 加值。',
        steps: [
          '在 tokenshubs.com/login 註冊或登入。',
          '在 Recharge 頁面加值 — 接受 USDT（TRC20）、WeChat 和 Alipay。',
          '打開 API keys 頁面，按「New key」，複製開頭是 sk-TH- 的那串字。',
        ],
        keyHint: '開頭是 sk-TH-…',
      },
    },
    faq: {
      heading: '常見問題',
      items: [
        {
          q: '我需要打指令嗎？',
          a: '不用。AiBOX 全都是按鈕和點選：選 OpenClaw、照著提示走、被問到時貼上 key。你完全不用開終端機。',
        },
        {
          q: 'OpenClaw 免費嗎？',
          a: 'OpenClaw 本身免費、開源 — 你也可以自己裝。透過 AiBOX 安裝它仍然需要一組 AiBOX 邀請碼，因為邀請碼解鎖的是安裝器。',
        },
        {
          q: '我的 API key 存在哪裡？',
          a: '存在你自己電腦上 OpenClaw 自己的設定檔裡（~/.config/openclaw/openclaw.json5）。它不會經過我們 — 我們沒有能看見它的伺服器。',
        },
        {
          q: '我的 Node.js 太舊，AiBOX 會改動我的系統嗎？',
          a: 'AiBOX 會在你原本的 Node 旁邊裝一個支援的新版本。你原本的 Node 維持原樣。',
        },
        {
          q: 'macOS 可以用嗎？',
          a: 'OpenClaw 本身能在 Windows 和 macOS 上跑，AiBOX 也是。到下載頁選你的系統 — macOS 的檔案需要 macOS 12 以上。',
          link: { href: '/download/', label: '前往下載頁' },
        },
        {
          q: 'Windows 說「未知的發行者」，這樣有問題嗎？',
          a: '那是 SmartScreen 在對沒有簽章的程式做它該做的事：Windows 只是沒看過這個檔案。點四下就過去了。',
          link: { href: '/guides/smartscreen/', label: '打開 SmartScreen 說明' },
        },
      ],
    },
    changelog: {
      heading: '版本與更新',
      versionH: '目前版本',
      updatedH: '應用程式資料更新時間',
      upstreamH: '上游專案',
      dailyNote: '版本與校驗碼每 6 小時自動重新確認一次 — 上游推出新版本時，這一頁也會跟著更新。',
      releases: '上游發行版',
      unknown: '取不到',
    },
    feedback: {
      heading: '有地方不對嗎？',
      body: '步驟壞了、出現錯誤訊息、有錯字 — 開一個 Issue，會有真人來看。',
      cta: '開 GitHub Issue',
    },
  },
};
export default part;
