// 繁體中文（台灣）站點文案。缺鍵回落英文由 dict.ts 的 mergeFallback 負責。
const dictZhTw = {
  brand: 'AiBOX.im',
  brandSub: '可攜式 AI 工具箱',
  nav: {
    home: '首頁',
    catalog: '應用程式',
    collections: '專題',
    topicCoding: 'AI 程式開發工具',
    topicLocalModels: '在本機跑模型',
    topicChatClients: '聊天用戶端',
    download: '下載',
    free: '免費搶碼',
    faq: '常見問題',
    about: '關於',
    feedback: '意見回饋',
    privacy: '隱私權',
  },
  hero: {
    title: '裝到能用為止。',
    lede: '大多數 AI 工具的教學，是寫給早就住在終端機裡的人看的。AiBOX 把這一段替你做掉：先讀你的電腦，按順序補上缺的東西，把你的 key 寫進去——直到應用程式真的回得上話，才算裝完。',
    cta: '下載 AiBOX',
    ctaHint: 'Windows 10/11 · macOS 12+ · 免安裝，不需要系統管理員權限，不用註冊',
    secondary: '先逛逛應用程式目錄',
    logoAlt: 'AiBOX.im 標誌——像素機器人臉在上、AiBOX.im 字標在下',
  },
  shots: {
    title: '先看看它打開是什麼樣子。',
    lede: '兩張 macOS 上 AiBOX 0.1.73 的實拍畫面，沒有修圖。Windows 上是同一套介面。',
    catalogAlt: 'AiBOX「選擇應用程式」畫面：搜尋框、帶數量的類別篩選標籤，上方寫著 44 個應用程式，一組啟用碼全部解鎖。',
    catalogCap: '選擇應用程式：按類別挑，每一類都標著數量；一組啟用碼解鎖整個目錄。',
    netsecAlt: 'AiBOX 設定 › 網路與安全（macOS）：四行檢查顯示「DNS 不通——通常是代理軟體改了 DNS」，下方有「恢復自動（推薦）」和「改用公共 DNS」按鈕。',
    netsecCap: '設定 › 網路與安全：四行先說清楚哪裡不通；代理軟體改了 DNS，一鍵恢復成自動取得。',
  },
  steps: {
    title: '四個步驟，就這樣。',
    items: [
      { t: '下載 AiBOX', d: '每個平台只有一個可攜式檔案，雙擊就執行——沒有安裝程式，也不會跳出系統管理員提示。' },
      {
        t: '啟用一次',
        d: '一組激活碼解鎖一台電腦。填一次就好：不用註冊帳號、沒有訂閱，之後也不必再續期。',
      },
      { t: '選一個應用程式', d: '從目錄裡挑一個。AiBOX 會先確認你的電腦已經有什麼，再動手安裝。' },
      { t: '跟著點下去', d: '依序安裝、幫你填好 API key，直到應用程式真的回話，才算裝完。' },
    ],
    done: '完成',
  },
  why: {
    title: '為什麼不照教學自己裝？',
    lede: '因為教學都預設你的電腦已經準備好了。真正卡住新手的，幾乎就是這三處——而 AiBOX 直接替你做掉。',
    cards: [
      {
        h: '教學預設電腦已經就緒',
        p: '要用哪個執行環境、哪個版本、裝到哪裡、環境變數怎麼填——如果已經裝過一個舊版又該怎麼辦？AiBOX 先讀你的電腦再動手，只補缺的那一塊；你原本在用的 Node、Python、Git 完全不會被動到。',
      },
      {
        h: '綠色勾勾不等於真的能用',
        p: 'AiBOX 會在剛設定好的應用程式裡真的送一次請求，回來了才算完成。沒回來，它就直說卡在哪一步——用白話講，不用你自己去翻日誌。',
      },
      {
        h: '真的出問題時，回報只要按一下',
        p: '版本、步驟、錯誤碼——送出之前會把全文攤開給你看，我們收到的是一組具體資訊，而不是一句「裝不起來」。有人會真的看，修好就進下一個版本。',
      },
    ],
  },
  catalog: {
    title: '應用程式目錄',
    lede: '建置時從公開的 aibox-registry 儲存庫產生——和安裝程式讀取的是同一份資料來源。',
    sourceLive: '即時 · 來自 registry',
    sourceFallback: '暫代內容 · registry 暫時無法使用',
    difficulty: '難度',
    platforms: '平台',
    status: '狀態',
    empty: '目前還沒有發布任何應用程式——registry 仍在充實中。',
    difficultyLevel: (n: number) => `${n} / 5`,
    // 狀態徽章（用台灣讀者看得懂的白話，不用英文原字）
    statusStable: '穩定',
    statusPreview: '預覽',
    statusBuilding: '建置中',
    statusPlanned: '規劃中',
    statusAvailable: '可安裝',
    statusReady: '就緒',
    statusInstallable: '可安裝',
  },
  home: {
    recommended: {
      title: '先從這幾個開始',
      lede: '營運推薦優先；未設定時依真實下載與安裝熱度排序。',
      count: (n: number) => `先看這 ${n} 個應用程式`,
      cta: '查看全部應用程式',
      reasons: {
        beginnerOneKey: '最好上手 · 一組 key 適用多家供應商',
        oneKey: '一組 key 適用多家供應商',
        beginner: '難度低，適合第一次安裝',
        popular: '用的人多',
        general: '裝好即可使用',
      },
    },
    categories: {
      title: '依類別瀏覽',
      lede: '和安裝程式使用同一份資料，數量每次建置都會更新。',
      all: '全部',
      jump: '跳到這個類別',
    },
    allApps: {
      title: '全部應用程式',
      count: (n: number) => `${n}`,
      open: '展開全部應用程式',
      close: '收起清單',
      hint: '目錄裡的每個應用程式，依類別分組——全部保留在頁面中，不開 JavaScript 也點得到。',
      searchPlaceholder: '搜尋全部應用程式——名稱或類別…',
      noMatches: '沒有符合的結果——換個關鍵字，或清除搜尋。',
      clear: '清除',
      cta: '開啟完整目錄頁',
    },
  },
  footer: {
    note: '不需要帳號，也不放追蹤用的 Cookie。',
    copy: '© 2026 AiBOX.im · 目錄資料來自 GitHub，頁面以靜態 HTML 產生。',
    independent:
      'Aibox 是獨立的社群專案，與所列出應用程式的官方並無隸屬關係。',
    github: 'GitHub',
    linksTitle: '頁面',
    builtAt: '建置於',
    staleHint: '看到舊資料？重新整理',
  },
  labels: {
    viewGuide: '查看教學',
    appFolder: '應用程式自己的資料夾',
    officialBrandMark: '官方品牌標誌',
    statsPaused: '統計已暫停',
  },
  notice: {
    untranslated: (name: string) => `這個頁面還沒有翻譯成${name}——目前先顯示英文。`,
    englishVersion: 'English',
    downloadUpgrade:
      '如果你正在使用 AiBOX v0.1.20 或更早的版本，請先更新。更新之前，請依 OpenClaw、Cline、Continue、Pi 或 Nanobot 的官方說明解除安裝；不要在 AiBOX 裡解除安裝或重新安裝這些應用程式。',
  },
  seo: {
    home: {
      title: 'AiBOX - 裝到能用為止 | aibox.im',
      desc: 'AiBOX 幫你把桌面 AI 工具真正裝好：檢查你的電腦、依序安裝、寫好 API key，並證明它真的能用。可攜免安裝，不需要系統管理員權限。',
    },
    apps: {
      title: '應用程式目錄 - AiBOX 能幫你安裝的 AI 工具 | aibox.im',
      desc: 'AiBOX 應用程式目錄：難度、平台與狀態一眼看清。資料來自 GitHub registry，每天檢查一次。',
    },
    collections: {
      coding: {
        title: 'AI 程式開發工具該用哪一個？——用 AiBOX 安裝 | aibox.im',
        desc: '七款 AI 程式開發工具比較：常駐 VS Code 的、在終端機裡工作的、內建 AI 的編輯器。全部都能用 AiBOX 安裝。',
      },
      localModels: {
        title: '在自己的電腦上跑 AI 模型——用 AiBOX 安裝 | aibox.im',
        desc: '在自己的電腦上跑開放 AI 模型——不用 API key、不會收到帳單、資料不離開你的機器。先挑引擎，再挑跟它對話的用戶端。',
      },
      chatClients: {
        title: '跟 AI 聊天——挑一個順手的用戶端 | aibox.im',
        desc: '六款 AI 聊天用戶端比較：日常聊天視窗、帶記憶與 MCP 工具的完整工作區，以及角色扮演前端。全部都能用 AiBOX 安裝。',
      },
    },
    download: {
      title: '下載 AiBOX - Windows 與 macOS 可攜版與校驗碼 | aibox.im',
      desc: '下載 Windows 或 macOS 的 AiBOX 可攜版——免安裝、不需要系統管理員權限。附版本號、SHA-256 校驗碼，以及 SmartScreen 與 Gatekeeper 圖文說明。',
    },
    faq: {
      title: '常見問題 - 不用終端機也能裝好 | aibox.im',
      desc: '白話回答：需要會用終端機嗎、安全嗎、要不要系統管理員權限、怎麼解除安裝、API key 存在哪裡、網路出問題怎麼辦。',
    },
    about: {
      title: '關於 AiBOX - 獨立的社群專案 | aibox.im',
      desc: 'AiBOX 是什麼、不是什麼：獨立社群專案、免安裝，幫新手把桌面 AI 工具真的裝到能用——每個發布包都公布 SHA-256 校驗值。',
    },
    feedback: {
      title: '意見回饋 - 電子郵件與用戶端一鍵回報 | aibox.im',
      desc: '遇到 bug，或安裝卡住不結束？用用戶端的一鍵回報，或寄信到 hi@aibox.im——附上去識別化的診斷資訊最有幫助。',
    },
    giveaway: {
      title: "免費搶啟用碼 | aibox.im",
      desc: "每批限量發放啟用碼：通過人機驗證，點一下「搶一張」，碼只會顯示給搶到的人。先搶先贏。",
    },
    privacy: {
      title: '隱私權 - 沒有 Cookie、不需要帳號、你的 key 不經過我們 | aibox.im',
      desc: 'AiBOX 隱私權說明：官網沒有 Cookie、不需要帳號，API key 只留在你的機器上，日誌留在本機，也不會用任何東西認出你。',
    },
    gatekeeper: {
      title: 'macOS 擋住應用程式 - 右鍵開啟四個步驟 | aibox.im',
      desc: '「macOS 無法驗證開發者」四個步驟：按右鍵 → 打開 → 在「隱私權與安全性」中允許 → 完成。附上為什麼會這樣，以及怎麼核對校驗碼。',
    },
    smartscreen: {
      title: 'Windows SmartScreen 警告 - 四個步驟繼續安裝 | aibox.im',
      desc: '「Windows 已保護您的電腦」四個步驟：更多資訊 → 仍要執行 → 確認 → 開啟。附 SHA-256 校驗方法。',
    },
    netcheck: {
      title: '網路自我檢查 - 下載很慢與安裝錯誤 | aibox.im',
      desc: '下載很慢，或安裝到一半跳出網路錯誤？五項檢查：網路通不通、GitHub 連得上嗎、換個網路試試、讓 AiBOX 換鏡像來源、匯出診斷資訊。',
    },
    openclaw: {
      title: 'OpenClaw 安裝教學 2026 - 不用終端機也能裝好 | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `OpenClaw 安裝教學：三個步驟完成安裝，API key 設定有 ${pathCount} 條路徑（${pathNames}），另附系統需求與常見問題。`,
    },
    landing: {
      title: (name: string) => `${name} 安裝與設定教學 | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name} 安裝教學：三個步驟完成設定——${tagline || '系統需求、模型設定與常見問題都在這一頁。'}`,
      descShort: (raw: string) => `${raw}——系統需求、版本與常見問題。`,
    },
  },
};

export default dictZhTw;
