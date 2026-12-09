// 内容页片段：collections · 繁體中文（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'AI 寫程式工具',
      lede: '七種讓 AI 陪你寫程式的方式。挑一種跟你工作方式合的。',
      sourceNote: '下面每個工具都能用 AiBOX 安裝，Windows 和 macOS 都行，下載會先驗證。',
      pickTitle: '我該選哪個？',
      viewGuide: '看教學',
      backToCatalog: '回到完整目錄',
      groups: [
        {
          title: '裝進現有編輯器的外掛',
          note: '編輯器照舊用，AI 住進去。',
          items: {
            cline: {
              when: '你天天在 VS Code 裡，想要個謹慎的智能代理',
              detail: '改檔案、跑指令、查網頁都行，但每一步都先問你。',
            },
            continue: {
              when: '你想同時要補全和對話',
              detail: 'VS Code 與 JetBrains 外掛：對話式改程式、補全、多檔案修改。',
            },
          },
        },
        {
          title: '自帶終端或編輯器的完整工具',
          note: '這類有自己的工作台，不用你現有的編輯器。',
          items: {
            aider: {
              when: '你習慣終端和 git',
              detail: '在命令列裡一起寫，邊寫邊提交，主流模型都相容。',
            },
            zed: {
              when: '你想要一個快、且自帶 AI 的編輯器',
              detail: 'Rust 原生，秒開，帶智能代理面板，也能接外部智能代理。',
            },
            codex: {
              when: '你就要 OpenAI 官方的寫程式智能代理',
              detail: '一個自帶執行環境的可執行檔：派個任務，它自己改程式跑指令。',
            },
            opencode: {
              when: '你想要桌面應用加終端 TUI',
              detail: 'MIT 授權，支援 OpenRouter、Anthropic 或本機模型。',
            },
            pi: {
              when: '你想自己組一個智能代理工具箱',
              detail: '統一的模型介面、智能代理迴圈、TUI 和寫程式 CLI，自帶執行環境，不需 Node。',
            },
          },
        },
      ],
      ctaH: '想裝一個？',
      cta: '下載 AiBOX',
    },
    chatClients: {
      title: '跟 AI 聊天，用哪個客戶端？',
      lede: '六個用法完全不同的聊天客戶端，按你到底想拿它做什麼來挑。',
      sourceNote: '下面每個工具都能用 AiBOX 安裝，Windows 和 macOS 都行，下載會先驗證。',
      pickTitle: '我該選哪個？',
      viewGuide: '看教學',
      backToCatalog: '回到完整目錄',
      groups: [
        {
          title: '日常聊天',
          note: '就是聊天視窗，隨時切換模型廠商。',
          items: {
            chatbox: {
              when: '你想要一個小而乾淨的聊天視窗',
              detail: '輕巧簡單：金鑰自己帶，對話紀錄留在你自己的電腦上。',
            },
            'cherry-studio': {
              when: '你想要一個打磨好的桌面工作台',
              detail: '聊天、寫程式輔助、翻譯一個應用搞定，同時接多家模型。',
            },
          },
        },
        {
          title: '功能更全的工作台',
          note: '不只聊天：本機文件、多個智能代理、記憶、MCP 工具。',
          items: {
            lobechat: {
              when: '你想在一個客戶端裡要最多功能',
              detail: '五家雲端廠商加本機 Ollama，還有智能代理對話、記憶和 MCP 工具。',
            },
            jan: {
              when: '你希望斷網也能繼續用',
              detail: '離線優先的工作台：對話、文件、助手全在本機。',
            },
            'anything-llm': {
              when: '你想拿自己的檔案問問題',
              detail: '丟進文件就變成私有知識庫，回答還會標出出處。',
            },
          },
        },
        {
          title: '角色扮演',
          note: '角色驅動的對話，跟問一句答一句是兩種活。',
          items: {
            sillytavern: {
              when: '你想要角色驅動的劇情',
              detail: '在你電腦的瀏覽器裡跑。需要先裝好 Git 和 Node.js 18+，是這幾個裡唯一有前置步驟的。',
            },
          },
        },
      ],
      ctaH: '想裝一個？',
      cta: '下載 AiBOX',
    },
    localModels: {
      title: '在自己電腦上跑 AI 模型',
      lede: '不用 API key、不用月費、資料不出機器。先裝一個引擎，再裝一個跟它說話的客戶端。',
      sourceNote: '下面每個工具都能用 AiBOX 安裝，Windows 和 macOS 都行，下載會先驗證。',
      pickTitle: '它們是怎麼搭配的',
      viewGuide: '看教學',
      backToCatalog: '回到完整目錄',
      groups: [
        {
          title: '第一步：負責跑模型的引擎',
          note: '先裝這個。它負責下載模型權重，並在你電腦上把模型跑起來。',
          items: {
            ollama: {
              when: '你想走最簡單的路，模型選擇也最多',
              detail: '一條指令跑幾千個開放模型（Llama、Qwen、Gemma…），也是圖像與影片工具的基礎。',
            },
            gpt4all: {
              when: '你更想要一個介面友善的桌面應用',
              detail: 'Nomic 的離線應用：聊天、建立本機文件庫，全程不呼叫 API。',
            },
            llamafile: {
              when: '你想佔的空間最小',
              detail: 'Mozilla 的單檔執行器：一個可執行檔加一個 GGUF 檔，就是完整的聊天伺服器。',
            },
          },
        },
        {
          title: '第二步：跟它對話的客戶端',
          note: '這些可以直接連本機引擎（Ollama），而不是付費的雲端 API。',
          items: {
            chatbox: {
              when: '你想要一個乾淨的聊天視窗',
              detail: '桌面聊天客戶端，能連本機 Ollama 模型，也能連雲端廠商。',
            },
            'cherry-studio': {
              when: '你想把很多家模型放在一起看',
              detail: '多模型桌面客戶端：雲端 API 和你自己本機的模型並排擺著。',
            },
            lobechat: {
              when: '你想要一個自己架的網頁版聊天',
              detail: '開源聊天介面，可以跑在自己電腦上，也可以放到伺服器。',
            },
          },
        },
      ],
      ctaH: '想裝一個？',
      cta: '下載 AiBOX',
    },
  },
};
export default part;
