// 内容页译文（download / faq / apps / landing / chrome）——繁體中文（台灣）
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文
// （同一页里一半译文一半英文比整页英文更难看）。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.zh-tw.ts';
import part1 from './parts/privacy.zh-tw.ts';
import part2 from './parts/docs.zh-tw.ts';
import part3 from './parts/feedback.zh-tw.ts';
import part4 from './parts/smartscreen.zh-tw.ts';
import part5 from './parts/gatekeeper.zh-tw.ts';
import part6 from './parts/netcheck.zh-tw.ts';
import part7 from './parts/openclaw.zh-tw.ts';
import part9 from './parts/giveaway.zh-tw.ts';
import part8 from './parts/collections.zh-tw.ts';

const dict: PagesPartial = {
  download: {
    title: '下載 AiBOX',
    lede: '一個檔案，雙擊就能用——不用安裝、不需要系統管理員權限、也不會更動你的系統。第一次開啟時會要一組激活碼：一組碼解鎖一台電腦，可在回饋頁申請。',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 位元 · 免安裝可攜版',
      cta: '下載 Windows 版',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · 免安裝可攜版',
      cta: '下載 macOS 版',
      help: 'macOS 打不開？請看 Gatekeeper 說明',
    },
    release: {
      heading: '本次發布',
      version: '版本',
      file: '檔案',
      size: '大小',
      sha: 'SHA-256',
      published: '發布於',
      copy: '複製',
      copied: '已複製',
      checking: '正在取得最新版本…',
      live: '即時 · GitHub API',
      cached: '快取 · 5 分鐘',
      snapshot: '建置當下的快照',
      unavailable: '目前拿不到版本資訊——上方的下載按鈕照常可用。',
      allReleases: 'GitHub 上的所有版本',
      shaNote: '請和你下載的檔案比對，必須完全一致——不一致就不要執行這個檔案。',
    },
    gatekeeper: {
      heading: 'macOS 提示無法開啟應用程式？',
      body: '這是 Gatekeeper 在檢查尚未經過 Apple 公證的應用程式。幾個步驟就能開啟，不需要輸入指令。',
      cta: '看圖文步驟',
    },
    smartscreen: {
      heading: 'Windows 顯示「不明發行者」？',
      body: '第一次執行從網路下載的檔案時，Windows 會請你再確認一次。這不是在說 AiBOX 有病毒。點四下就能過。',
      cta: '看圖文步驟',
    },
    integrity: {
      heading: '怎麼確認檔案是真的',
      body: '每個發布檔案都有公開的 SHA-256 校驗碼，就在本頁上方。AiBOX 在安裝前也會自動校驗每一次下載。',
    },
    sources: {
      heading: '三個下載來源，任選一個',
      lede: '三處提供的是同一個檔案、同一個 SHA-256。優先使用 GitHub；如果存取很慢或打不開，就換另外兩個。',
      default: '預設',
      github: 'GitHub',
      githubNote: '預設管道：來自我們公開的 GitHub Releases 頁面。',
      zenodo: 'Zenodo',
      zenodoNote: '開放科學典藏平台，提供永久 DOI 備份。',
      official: 'aibox.im',
      officialNote: '本站伺服器上的備用副本。',
    },
  },

  faq: {
    title: '常見問題',
    lede: '用白話回答大家真的會問的問題。',
    items: [
      {
        q: '需要會打指令嗎？',
        a: '不用。全程就是按鈕和點擊：選一個應用程式、照提示走、要 key 的時候貼進去。你不需要打開終端機。',
      },
      {
        q: '安全嗎？會不會偷走我的 key？',
        a: '你的 key 只會寫進你自己電腦上那個應用程式自己的設定檔裡，之後由應用程式直接跟供應商溝通。AiBOX 從不上傳它，也不需要它——就算想看也看不到。下載本身可核驗：每個發布包都公布 SHA-256 校驗值，AiBOX 裝任何東西之前都會核對。',
      },
      {
        q: '需要系統管理員權限嗎？',
        a: '不需要。AiBOX 是免安裝可攜版：不裝進系統、不寫登錄檔、不跳系統管理員提示。它只會寫自己的資料夾，以及它幫你裝好的應用程式。',
      },
      {
        q: '怎麼解除安裝？',
        a: '把 AiBOX 那個檔案刪掉，就解除安裝完了。它拿來記筆記的小資料夾也可以一併刪掉。裝好的應用程式則在各自的應用程式裡解除安裝。',
        link: { href: '/feedback/', label: '出問題了？告訴我們' },
      },
      {
        q: '我的 key 存在哪裡？',
        a: '存在目標應用程式自己的設定檔裡，就在你自己的使用者資料夾下。你隨時可以打開、修改、刪除。AiBOX 絕不會上傳它。',
      },
      {
        q: '下載很慢，或安裝到一半出現網路錯誤',
        a: '通常是網路連線的問題。有一份兩分鐘就能走完的自我檢查，多數情況照著做就好。',
        link: { href: '/guides/network-selfcheck/', label: '開啟網路自我檢查' },
      },
      {
        q: 'Windows 跳出「不明發行者」，要緊嗎？',
        a: '那是 SmartScreen 對未簽章程式的例行確認：Windows 只是沒看過這個檔案。點四下就能過去，校驗碼可以證明檔案是我們發的。',
        link: { href: '/guides/smartscreen/', label: '開啟 SmartScreen 圖文說明' },
      },
      {
        q: 'macOS 顯示「無法驗證開發者」，還能打開嗎？',
        a: '可以。那是 Gatekeeper 在檢查還沒通過 Apple 公證的應用程式。到「應用程式」資料夾按右鍵選「打開」、確認一次；還是被擋，就到系統設定 → 隱私權與安全性底部按「仍要打開」。之後不會再問。',
        link: { href: '/guides/gatekeeper/', label: '開啟 Gatekeeper 圖文說明' },
      },
      {
        q: '支援 macOS 嗎？',
        a: '支援。macOS 版也能用：macOS 12 以上，Intel 和 Apple 晶片都能裝，同樣是免安裝可攜版——下載後拖進「應用程式」資料夾就能用。',
        link: { href: '/download/', label: '前往下載頁' },
      },
      {
        q: '要收費嗎？',
        a: '下載免費，但要在一台電腦上安裝使用需要一組激活碼（一組碼解鎖一台電腦，可透過回饋頁申請）。不收訂閱費、也沒有要續期的東西：你只付自己那家模型供應商的 key 錢，走本機 Ollama 則一毛不花。',
      },
      {
        q: '同一組激活碼能用在第二台電腦上嗎？',
        a: '一組碼解鎖一台電腦。換新電腦時，從回饋頁寫信給我們，我們會把碼幫你移過去——不用為自己再買一組。',
        link: { href: '/feedback/', label: '請我們幫你移轉' },
      },
      {
        q: '手機裡的檔案怎麼傳到電腦上？',
        a: '在 AiBOX 裡打開「設定 › 手機」（0.1.69 及之後的版本），畫面會出現一組 QR Code。用手機相機掃描，接著在手機瀏覽器打開 cryptokey.im，兩台裝置就會在你自己的 Wi-Fi 內配對完成——檔案從手機直接進到電腦，不會上傳到我們這裡。',
      },
      {
        q: '出問題了怎麼辦？',
        a: '出錯時，直接在報錯畫面點「一鍵回報」：要送出什麼會先攤給你看，敏感資訊已經抹掉。也可以匯出診斷檔案再寄信——這些都有人看。',
        link: { href: '/feedback/', label: '回報方式' },
      },
    ],
  },

  apps: {
    title: '應用程式目錄',
    lede: 'AiBOX 能幫你安裝的一切——難度、平台與狀態一眼看清。',
    sourceLive: '即時 · 來自 registry',
    sourceFallback: '暫代內容 · registry 暫時無法使用',
    sourceNote: '資料來自公開的 GitHub registry（aibox-registry），每天重新檢查一次。',
    empty: '目前還沒有發布任何應用程式——registry 仍在充實中。',
    viewGuide: '查看教學',
    categories: {
      coding: '程式開發助手',
      chat: '聊天用戶端',
      'local-llm': '本機模型',
      'local-server': '本機伺服器',
      audio: '音訊',
      video: '影音',
      'image-tool': '影像工具',
      notes: '會議筆記',
      translate: '翻譯',
      knowledge: '知識與筆記',
      media: '媒體與創作',
      agent: '代理與閘道',
      devtool: '開發工具',
      automation: '自動化',
      productivity: '生產力',
      utility: '工具程式',
      other: '其他',
    },
    searchPlaceholder: '搜尋應用程式——名稱或類別…',
    noMatches: '沒有符合的結果——換個關鍵字，或清除搜尋。',
    clear: '清除',
    ctaH: '想裝一個嗎？',
    cta: '下載 AiBOX',
  },

  landing: {
    hero: {
      eyebrow: '應用程式教學',
      cta: '下載 AiBOX',
      jumpReq: '系統需求',
      jumpGuide: '安裝教學',
      back: '返回應用程式目錄',
      iconNote: '圖示來自 registry',
    },
    requirements: {
      heading: '系統需求',
      nodeH: 'Node.js 版本',
      bundledH: '不需要額外執行環境',
      bundled: '這個應用程式自帶執行環境——不用另外安裝 Node.js、Python 或其他相依套件。',
      rec: '建議',
      ok: '支援',
      bad: '不支援',
      nodeNote: '你的電腦沒有，或版本太舊？AiBOX 會在旁邊裝一份受支援的 Node.js，你原本那份完全不動。',
      osH: '支援平台',
      dataH: '設定與資料',
      configH: '設定檔寫入位置',
      dataNote: '資料全部留在你自己的電腦上，不會上傳到任何地方。解除安裝就是刪掉這些資料夾。',
      updatedH: 'registry 資料更新於',
      placeholder: '暫代內容 · registry 暫時無法使用',
    },
    install: {
      heading: '三個步驟裝好',
      steps: [
        {
          t: '裝好 AiBOX',
          d: 'Windows 和 macOS 各一個可攜式檔案，雙擊就能執行——不用安裝、不需要系統管理員權限。第一次開啟時要一組激活碼：一組碼解鎖一台電腦，可在回饋頁申請。',
          cta: '前往下載',
        },
        {
          t: '選好 {name}',
          d: '打開 AiBOX 應用程式目錄，找到 {name} 按下安裝。AiBOX 會先檢查你的電腦已經有什麼，只補上缺的。',
          cta: '',
        },
        {
          t: '跟著精靈走',
          d: 'AiBOX 會校驗下載的檔案。如果桌面精靈支援你所選應用程式、系統與供應商的設定，請在精靈裡檢查並確認。需要手動設定時，請照教學在應用程式內填入所需憑證。完成後在應用程式裡測試連線。',
          cta: '',
        },
      ],
      done: '裝到能用為止。',
      manual: '想自己動手裝？完整的文字教學就在下面。',
      manualCta: '閱讀教學',
    },
    guide: {
      heading: '安裝教學',
      lede: '同樣步驟的文字版——照自己的步調來。',
      empty: '這個應用程式的文字教學還在整理中。照上面三個步驟就能裝到能用。',
    },
    providers: {
      heading: '模型 / API key 設定',
      lede: '可用的供應商請在這裡查看。桌面精靈有提供設定選項時就用精靈；需要手動設定時，請照應用程式教學在本機操作。',
      local: '本機模型，不需要 API key。',
      oauth: '用帳號登入就好，不用複製 key。',
      apiKey: '需要供應商的 API key。',
      getKey: '去拿 key',
      sharedWith: '同一組 key 在這裡還能用於另外 {count} 個應用程式。',
      writtenTo: '目錄記錄的設定路徑',
      /** TokensHubs 卡片說明（支援 openrouter 的應用程式在卡片區頂端插卡） */
      tokensHubsDesc: 'OpenAI / Anthropic 相容介面，一組 key 通用 49 個模型，依用量計費。',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic（Claude）',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Claude 訂閱',
        ollama: 'Ollama（本機）',
        'openai-compatible': '任何 OpenAI 相容端點',
        'nous-portal': 'Nous Portal',
        custom: '自訂端點',
      },
    },
    faq: {
      heading: '常見問題',
      items: [
        {
          q: '{name} 支援哪些平台？',
          a: '{platforms} 都能裝——在對應的系統上用 AiBOX 安裝即可。',
        },
        {
          q: '{name} 難裝嗎？',
          a: '難度 {difficulty} / 5。下載和設定都由 AiBOX 完成，你只要點過精靈，需要 key 時貼一下。',
        },
        {
          q: '{name} 的資料存在哪？',
          a: '全部留在你自己的電腦上：{dataPaths}。解除安裝就是刪掉這些，不會上傳任何東西。',
        },
        {
          q: '出問題了怎麼辦？',
          a: '步驟過時、報錯看不懂、錯字——告訴我們，這一頁馬上修。',
          link: { href: '/feedback/', label: '回報問題' },
        },
      ],
    },
    changelog: {
      heading: '版本與更新',
      versionH: '目前版本',
      updatedH: 'registry 資料更新於',
      upstreamH: '上游專案',
      dailyNote: '版本號由探測工作每 6 小時重新核對——上游發新版，這一頁也跟著更新。',
      /** 即時版本：瀏覽器端查到較新版本時顯示的小字 */
      liveNew: '發現較新版本 · 剛剛檢查',
      /** 即時版本：建置時戳與瀏覽器複查說明（{stamp} 由頁面注入） */
      liveNote: '頁面資料建置於 {stamp}；打開頁面時會再檢查一次最新版本。',
      unknown: '暫不可用',
    },
    feedback: {
      heading: '有問題嗎？',
      body: '步驟不對、報錯看不懂、錯字——去回饋頁或寄信，有人會看。',
      cta: '開啟回饋頁',
    },
  },

  chrome: {
    skip: '跳至內容',
  },
};

export default {
  ...dict,
  ...part0,
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
  ...part9,
} as PagesPartial;
