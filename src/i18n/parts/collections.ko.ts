// 内容页片段：collections · 한국어（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'AI 코딩 도구',
      lede: 'AI와 함께 코드를 쓰는 방법 일곱 가지. 내가 일하는 방식에 맞는 것을 고르면 됩니다.',
      sourceNote: '아래 도구는 모두 AiBOX가 설치해 줍니다. Windows와 macOS 모두 되고, 내려받는 파일은 검증을 거칩니다.',
      pickTitle: '어떤 걸 골라야 할까요?',
      viewGuide: '안내 보기',
      backToCatalog: '앱 목록으로 돌아가기',
      groups: [
        {
          title: '지금 쓰는 편집기에 붙이는 플러그인',
          note: '편집기는 그대로 두고, AI가 그 안으로 들어옵니다.',
          items: {
            cline: {
              when: 'VS Code에서 주로 작업하고, 신중한 에이전트를 원한다',
              detail: '파일을 고치고 명령을 실행하고 웹도 봅니다. 다만 매 단계마다 먼저 물어봅니다.',
            },
            continue: {
              when: '자동 완성과 대화를 함께 원한다',
              detail: 'VS Code와 JetBrains 플러그인. 대화로 고치기, 자동 완성, 여러 파일 한꺼번에 고치기.',
            },
          },
        },
        {
          title: '터미널이나 편집기를 따로 가진 도구',
          note: '내 편집기에 끼어들지 않고, 자기 작업 공간을 가져옵니다.',
          items: {
            aider: {
              when: '터미널과 git이 중심이다',
              detail: '셸 안에서 함께 짜고, 쓰는 대로 커밋합니다. 주요 모델은 모두 됩니다.',
            },
            zed: {
              when: '빠르고 AI가 처음부터 들어간 편집기를 원한다',
              detail: 'Rust로 만든 네이티브 편집기라 켜면 바로 뜹니다. 에이전트 패널이 있고 외부 에이전트도 붙일 수 있습니다.',
            },
            codex: {
              when: 'OpenAI의 코딩 에이전트를 원한다',
              detail: '실행 환경까지 들어간 실행 파일 하나. 작업을 맡기면 코드를 고치고 명령을 실행합니다.',
            },
            opencode: {
              when: '데스크톱 앱과 터미널 TUI를 함께 원한다',
              detail: 'MIT 라이선스. OpenRouter, Anthropic, 로컬 모델과 함께 씁니다.',
            },
            pi: {
              when: '직접 모양을 바꿀 수 있는 에이전트 도구 상자를 원한다',
              detail: '모델 공통 인터페이스, 에이전트 루프, TUI, 코딩 CLI가 한 몸에. 실행 환경까지 들어 있어 Node가 필요 없습니다.',
            },
          },
        },
      ],
      ctaH: '하나 설치해 볼까요?',
      cta: 'AiBOX 다운로드',
    },
    chatClients: {
      title: 'AI와 대화한다면, 어느 클라이언트?',
      lede: '쓰임새가 전혀 다른 채팅 클라이언트 여섯 가지. 무엇을 하려는지로 고르세요.',
      sourceNote: '아래 도구는 모두 AiBOX가 설치해 줍니다. Windows와 macOS 모두 되고, 내려받는 파일은 검증을 거칩니다.',
      pickTitle: '어떤 걸 골라야 할까요?',
      viewGuide: '안내 보기',
      backToCatalog: '앱 목록으로 돌아가기',
      groups: [
        {
          title: '일상 채팅',
          note: '그냥 채팅 창입니다. 모델 제공자는 마음대로 바꿀 수 있습니다.',
          items: {
            chatbox: {
              when: '작고 깔끔한 채팅 창을 원한다',
              detail: '가볍고 단순합니다. 키는 직접 넣고, 대화는 내 컴퓨터에 남습니다.',
            },
            'cherry-studio': {
              when: '잘 다듬어진 데스크톱 작업 공간을 원한다',
              detail: '채팅, 코딩 도움, 번역이 한 앱에. 여러 제공자를 동시에 연결합니다.',
            },
          },
        },
        {
          title: '기능이 많은 작업 공간',
          note: '채팅만이 아닙니다. 내 문서, 여러 에이전트, 기억, MCP 도구까지.',
          items: {
            lobechat: {
              when: '한 앱에서 기능을 최대한 많이 원한다',
              detail: '클라우드 제공자 다섯 곳과 로컬 Ollama. 여러 에이전트 대화, 기억, MCP 도구도 있습니다.',
            },
            jan: {
              when: '오프라인에서도 계속 쓰고 싶다',
              detail: '오프라인 우선 작업 공간. 대화도 문서도 도우미도 모두 내 컴퓨터 안에 있습니다.',
            },
            'anything-llm': {
              when: '내 파일에 대해 물어보고 싶다',
              detail: '문서를 넣으면 나만의 지식 베이스가 됩니다. 답변은 출처를 함께 보여 줍니다.',
            },
          },
        },
        {
          title: '역할극',
          note: '캐릭터 중심 대화. 묻고 답하는 일과는 다른 종류입니다.',
          items: {
            sillytavern: {
              when: '캐릭터 중심 이야기를 원한다',
              detail: '내 컴퓨터 브라우저에서 돌아갑니다. 먼저 Git과 Node.js 18+가 필요합니다. 여기서만 준비 단계가 있습니다.',
            },
          },
        },
      ],
      ctaH: '하나 설치해 볼까요?',
      cta: 'AiBOX 다운로드',
    },
    localModels: {
      title: '내 컴퓨터에서 AI 모델 돌리기',
      lede: 'API 키도, 월 요금도, 밖으로 나가는 데이터도 없습니다. 먼저 엔진을 하나 설치하고, 그다음 그와 대화할 클라이언트를 설치합니다.',
      sourceNote: '아래 도구는 모두 AiBOX가 설치해 줍니다. Windows와 macOS 모두 되고, 내려받는 파일은 검증을 거칩니다.',
      pickTitle: '어떻게 맞물리나요',
      viewGuide: '안내 보기',
      backToCatalog: '앱 목록으로 돌아가기',
      groups: [
        {
          title: '1단계 — 모델을 돌리는 엔진',
          note: '먼저 이것부터 하나 설치하세요. 모델 파일을 내려받아 내 컴퓨터에서 돌려 줍니다.',
          items: {
            ollama: {
              when: '가장 쉬운 길을 원하고, 모델 선택지도 많아야 한다',
              detail: '명령 하나로 수천 개의 공개 모델(Llama, Qwen, Gemma…)이 돌아갑니다. 이미지와 영상 도구의 바탕이기도 합니다.',
            },
            gpt4all: {
              when: '화면이 친절한 데스크톱 앱을 원한다',
              detail: 'Nomic의 오프라인 앱. API 호출 없이 채팅하고 로컬 문서 라이브러리를 만듭니다.',
            },
            llamafile: {
              when: '차지하는 공간을 최대한 줄이고 싶다',
              detail: 'Mozilla의 단일 파일 실행기. 실행 파일 하나에 GGUF 파일 하나면 온전한 채팅 서버가 됩니다.',
            },
          },
        },
        {
          title: '2단계 — 거기에 연결하는 클라이언트',
          note: '유료 클라우드 API 대신 로컬 엔진(Ollama)과 이야기합니다.',
          items: {
            chatbox: {
              when: '깔끔한 채팅 창을 원한다',
              detail: '데스크톱 채팅 클라이언트. 로컬 Ollama 모델과 클라우드 제공자 모두에 연결됩니다.',
            },
            'cherry-studio': {
              when: '여러 제공자를 한곳에 모으고 싶다',
              detail: '여러 모델을 쓰는 데스크톱 클라이언트. 클라우드 API와 내 로컬 모델을 나란히 씁니다.',
            },
            lobechat: {
              when: '내가 돌리는 웹 채팅을 원한다',
              detail: '오픈소스 채팅 화면. 내 컴퓨터에서도, 서버에서도 돌릴 수 있습니다.',
            },
          },
        },
      ],
      ctaH: '하나 설치해 볼까요?',
      cta: 'AiBOX 다운로드',
    },
  },
};
export default part;
