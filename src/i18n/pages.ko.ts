// 内容页译文（download / faq / apps / landing / chrome）——한국어
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文
// （同一页里一半译文一半英文比整页英文更难看）。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.ko.ts';
import part1 from './parts/privacy.ko.ts';
import part2 from './parts/docs.ko.ts';
import part3 from './parts/feedback.ko.ts';
import part4 from './parts/smartscreen.ko.ts';
import part5 from './parts/gatekeeper.ko.ts';
import part6 from './parts/netcheck.ko.ts';
import part7 from './parts/openclaw.ko.ts';
import part9 from './parts/giveaway.ko.ts';
import part8 from './parts/collections.ko.ts';

const dict: PagesPartial = {
  download: {
    title: 'AiBOX 다운로드',
    lede: '파일은 하나뿐입니다. 두 번 클릭하면 바로 실행됩니다. 설치도, 관리자 권한도, 시스템 변경도 없습니다. 처음 실행할 때 활성화 코드 하나를 요구합니다. 코드 하나로 기기 한 대가 열리고, 코드는 피드백 페이지에서 신청할 수 있습니다.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64비트 · 포터블',
      cta: 'Windows용 다운로드',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · 포터블',
      cta: 'macOS용 다운로드',
      help: 'macOS에서 앱이 열리지 않나요? Gatekeeper 안내를 보세요',
    },
    release: {
      heading: '이번 릴리스',
      version: '버전',
      file: '파일',
      size: '용량',
      sha: 'SHA-256',
      published: '공개일',
      copy: '복사',
      copied: '복사했습니다',
      checking: '최신 릴리스를 가져오는 중…',
      live: '실시간 · GitHub API',
      cached: '캐시 · 5분',
      snapshot: '빌드 시점 스냅샷',
      unavailable: '지금은 릴리스 정보를 가져올 수 없습니다. 위의 다운로드 버튼은 그대로 동작합니다.',
      allReleases: 'GitHub의 모든 릴리스',
      shaNote: '내려받은 파일과 비교해 보세요. 완전히 같아야 합니다. 다르면 그 파일을 실행하지 마세요.',
    },
    gatekeeper: {
      heading: 'macOS에서 앱이 열리지 않나요?',
      body: 'Apple 공증을 받지 않은 앱을 Gatekeeper가 확인하는 것입니다. 몇 번 클릭하면 열 수 있고 명령어 입력은 필요 없습니다.',
      cta: '단계별 안내 보기',
    },
    smartscreen: {
      heading: 'Windows가 “알 수 없는 게시자”라고 하나요?',
      body: '인터넷에서 받은 파일을 처음 실행할 때 Windows가 한 번 더 확인을 요청합니다. AiBOX가 바이러스라는 경고가 아닙니다. 네 번만 클릭하면 넘어갑니다.',
      cta: '단계별 안내 보기',
    },
    integrity: {
      heading: '이 파일이 진짜인지 확인하는 방법',
      body: '모든 릴리스 파일에는 공개된 SHA-256 체크섬이 있고, 이 페이지 위쪽에 적혀 있습니다. AiBOX도 설치 전에 앱 내 매니페스트와 대조해 내려받을 때마다 자동으로 검증합니다.',
    },
    sources: {
      heading: '세 곳에서 다운로드할 수 있습니다',
      lede: '세 곳 모두 같은 파일, 같은 SHA-256을 제공합니다. 먼저 GitHub를 이용해 보시고, 느리거나 열리지 않으면 나머지 두 곳 중 하나를 고르세요.',
      default: '기본',
      github: 'GitHub',
      githubNote: '기본 경로: 저희가 공개한 GitHub Releases 페이지에서 직접 받습니다.',
      zenodo: 'Zenodo',
      zenodoNote: '영구 DOI 사본을 보관하는 오픈 사이언스 아카이브입니다.',
      official: 'aibox.im',
      officialNote: '이 사이트 서버에 있는 예비 사본입니다.',
    },
  },

  faq: {
    title: '자주 묻는 질문',
    lede: '실제로 많이 받는 질문에, 꾸밈없이 답합니다.',
    items: [
      {
        q: '명령어를 입력해야 하나요?',
        a: '아니요. 전부 버튼과 클릭입니다. 앱을 고르고, 안내를 따라가고, API 키를 물으면 붙여 넣으면 됩니다. 터미널을 열 일은 없습니다.',
      },
      {
        q: '안전한가요? 제 API 키를 가져가지 않나요?',
        a: '키는 사용자 컴퓨터에 있는 그 앱의 설정 파일에 곧바로 기록되고, 이후에는 앱이 제공사와 직접 통신합니다. AiBOX는 키를 올리지 않고, AiBOX 쪽 서버도 키가 필요 없습니다. 보고 싶어도 볼 수 없습니다. 다운로드 자체는 검증할 수 있습니다. 각 릴리스가 SHA-256 체크섬을 공개하고, AiBOX는 무엇이든 설치하기 전에 이를 대조합니다.',
      },
      {
        q: '관리자 권한이 필요한가요?',
        a: '필요 없습니다. AiBOX는 포터블이라 설치 프로그램도, 레지스트리 변경도, 관리자 권한 창도 없습니다. 자기 데이터 폴더와 자기가 설치하는 앱에만 파일을 씁니다.',
      },
      {
        q: '삭제는 어떻게 하나요?',
        a: 'AiBOX 파일을 지우면 그것으로 끝입니다. 메모를 담아 두는 작은 데이터 폴더도 함께 지우면 됩니다. 설치한 앱은 각 앱 안에서 삭제합니다.',
        link: { href: '/feedback/', label: '뭔가 고장 났나요? 알려 주세요' },
      },
      {
        q: 'API 키는 어디에 저장되나요?',
        a: '대상 앱의 설정 파일, 즉 사용자 폴더 안에 저장됩니다. 언제든 열어서 고치거나 지울 수 있습니다. AiBOX는 절대 외부로 올리지 않습니다.',
      },
      {
        q: '다운로드가 느리거나 설치가 네트워크 오류로 멈춥니다',
        a: '대개 네트워크 연결 문제입니다. 2분이면 끝나는 자가 점검 절차가 있고, 대부분은 그것으로 해결됩니다.',
        link: { href: '/guides/network-selfcheck/', label: '네트워크 자가 점검 열기' },
      },
      {
        q: 'Windows가 “알 수 없는 게시자”라고 경고합니다. 문제인가요?',
        a: '서명이 없는 앱에 SmartScreen이 하는 평소 확인입니다. Windows가 이 파일을 아직 본 적이 없다는 뜻일 뿐입니다. 네 번 클릭하면 넘어가고, 위의 체크섬으로 저희 파일임을 확인할 수 있습니다.',
        link: { href: '/guides/smartscreen/', label: 'SmartScreen 안내 열기' },
      },
      {
        q: 'macOS가 “개발자를 확인할 수 없습니다”라고 합니다. 열 수 있나요?',
        a: '네. Apple 인증을 받지 않은 앱을 Gatekeeper가 확인하는 것입니다. 응용 프로그램 폴더에서 파일을 우클릭하고 열기를 고른 뒤 확인하면 됩니다. 그래도 막히면 시스템 설정 → 개인정보 보호 및 보안에서 한 번 허용하세요. 그 뒤로는 묻지 않습니다.',
        link: { href: '/guides/gatekeeper/', label: 'Gatekeeper 안내 열기' },
      },
      {
        q: 'macOS에서도 되나요?',
        a: '됩니다. macOS 빌드도 있습니다. macOS 12 이상, Intel과 Apple Silicon 모두에서 동작하며 같은 포터블 파일입니다. 받아서 응용 프로그램 폴더로 끌어다 놓으면 끝입니다.',
        link: { href: '/download/', label: '다운로드 페이지로' },
      },
      {
        q: '비용은 얼마인가요?',
        a: '다운로드는 무료이지만, 한 대의 기기에서 사용하려면 활성화 코드 하나가 필요합니다(코드 하나당 기기 한 대, 피드백 페이지에서 신청). 구독도, 나중에 갱신할 것도 없습니다. 비용은 본인의 API 키에 해당하는 모델 제공사에 내는 사용료뿐이고, 로컬 Ollama라면 전혀 들지 않습니다.',
      },
      {
        q: '같은 코드를 두 번째 컴퓨터에서 쓸 수 있나요?',
        a: '코드 하나로 기기 한 대가 열립니다. 새 컴퓨터로 옮길 때는 피드백 페이지로 알려 주시면 코드를 옮겨 드립니다. 본인 것을 하나 더 사실 필요는 없습니다.',
        link: { href: '/feedback/', label: '코드 이전 요청하기' },
      },
      {
        q: '휴대폰에 있는 파일을 컴퓨터로 어떻게 옮기나요?',
        a: 'AiBOX에서 “설정 › 휴대폰”(0.1.69 이후)을 열면 QR 코드가 나옵니다. 휴대폰 카메라로 찍고, 휴대폰 브라우저에서 cryptokey.im을 열면 두 기기가 같은 Wi-Fi 안에서 연결됩니다. 파일은 휴대폰에서 컴퓨터로 바로 가고, 저희 쪽으로 올라오지 않습니다.',
      },
      {
        q: '뭔가 잘못됐습니다. 어떻게 하나요?',
        a: '오류가 났을 때는 그 화면에서 "클릭 한 번 신고"를 누르면 됩니다. 무엇이 전송되는지 먼저 그대로 보여 드리고, 민감한 정보는 이미 지워져 있습니다. 진단 정보를 내보내 메일로 보내셔도 됩니다. 어느 쪽이든 사람이 읽습니다.',
        link: { href: '/feedback/', label: '문제 신고 방법' },
      },
    ],
  },

  apps: {
    title: '앱 카탈로그',
    lede: 'AiBOX가 설치해 드릴 수 있는 모든 것. 난이도, 플랫폼, 상태를 한눈에 볼 수 있습니다.',
    sourceLive: '실시간 · registry에서',
    sourceFallback: '임시 문구 · registry 사용 불가',
    sourceNote: '데이터는 공개 GitHub 저장소(aibox-registry)에서 가져오며, 매일 다시 확인합니다.',
    empty: '아직 공개된 앱이 없습니다. registry를 채우는 중입니다.',
    viewGuide: '가이드 보기',
    categories: {
      coding: '코딩 도우미',
      chat: '채팅 클라이언트',
      'local-llm': '로컬 모델',
      'local-server': '로컬 서버',
      audio: '오디오',
      video: '영상',
      'image-tool': '이미지 도구',
      notes: '회의 메모',
      translate: '번역',
      knowledge: '지식·메모',
      media: '미디어·창작',
      agent: '에이전트·게이트웨이',
      devtool: '개발 도구',
      automation: '자동화',
      productivity: '생산성',
      utility: '유틸리티',
      other: '기타',
    },
    searchPlaceholder: '앱 검색 — 이름 또는 카테고리…',
    noMatches: '일치하는 앱이 없습니다. 다른 단어로 찾아보거나 검색어를 지우세요.',
    clear: '지우기',
    ctaH: '설치하고 싶은 앱이 있나요?',
    cta: 'AiBOX 다운로드',
  },

  landing: {
    hero: {
      eyebrow: '앱 가이드',
      cta: 'AiBOX 다운로드',
      jumpReq: '시스템 요구 사항',
      jumpGuide: '설치 가이드',
      back: '카탈로그로 돌아가기',
      iconNote: '아이콘은 registry에서 가져옵니다',
    },
    requirements: {
      heading: '시스템 요구 사항',
      nodeH: 'Node.js 버전',
      bundledH: '추가 런타임 필요 없음',
      bundled: '이 앱은 필요한 것을 모두 함께 가지고 있습니다. Node.js도 Python도, 다른 런타임을 따로 설치할 필요가 없습니다.',
      rec: '권장',
      ok: '지원',
      bad: '지원 안 함',
      nodeNote: '쓰고 있는 버전이 없거나 너무 오래됐다면, AiBOX가 지원되는 Node.js를 옆에 설치합니다. 기존에 쓰던 것은 그대로 둡니다.',
      osH: '지원 플랫폼',
      dataH: '설정과 데이터',
      configH: '설정 파일 기록 위치',
      dataNote: '데이터는 모두 사용자 컴퓨터에 남고 어디에도 업로드되지 않습니다. 삭제할 때는 이 폴더들을 지우면 됩니다.',
      updatedH: 'registry 데이터 갱신 시각',
      placeholder: '임시 문구 · registry 사용 불가',
    },
    install: {
      heading: '세 단계면 끝납니다',
      steps: [
        {
          t: 'AiBOX 설치',
          d: 'Windows와 macOS에 각각 포터블 파일 하나. 두 번 클릭하면 실행됩니다. 설치 프로그램도, 관리자 권한도 없습니다. 처음 실행할 때 활성화 코드 하나를 요구합니다. 코드 하나로 기기 한 대가 열리고, 코드는 피드백 페이지에서 신청할 수 있습니다.',
          cta: '다운로드로 이동',
        },
        {
          t: '{name} 선택',
          d: 'AiBOX 앱 카탈로그를 열고 {name}을 찾아 설치를 누릅니다. AiBOX가 컴퓨터에 이미 있는 것을 확인하고, 빠진 것만 설치합니다.',
          cta: '',
        },
        {
          t: '마법사 따라가기',
          d: 'AiBOX가 내려받은 파일을 검증합니다. 데스크톱 마법사가 쓰시는 앱·시스템·제공사 조합의 설정을 지원하면 그 안에서 확인하고 승인하세요. 직접 설정해야 한다면 가이드에 따라 앱 안에서 필요한 자격 증명을 입력하세요. 끝나면 앱에서 연결을 테스트하세요.',
          cta: '',
        },
      ],
      done: '될 때까지 설치합니다.',
      manual: '직접 설치하고 싶다면, 바로 아래에 글로 된 전체 가이드가 있습니다.',
      manualCta: '가이드 읽기',
    },
    guide: {
      heading: '설치 가이드',
      lede: '같은 단계를 글로 적었습니다. 편한 속도로 따라오세요.',
      empty: '이 앱의 글로 된 가이드는 아직 준비 중입니다. 위의 세 단계만으로도 실행까지 갈 수 있습니다.',
    },
    providers: {
      heading: '모델 / API 키 설정',
      lede: '사용할 수 있는 제공사는 여기서 확인하세요. 데스크톱 마법사가 설정을 지원하면 마법사를 쓰고, 직접 설정할 때는 앱 가이드에 따라 로컬에서 설정하세요.',
      local: '로컬 모델이라 API 키가 필요 없습니다.',
      oauth: '계정으로 로그인하면 됩니다. 키를 복사할 필요가 없습니다.',
      apiKey: '제공사의 API 키가 필요합니다.',
      getKey: '키 받으러 가기',
      sharedWith: '같은 키를 여기 있는 다른 {count}개 앱에도 쓸 수 있습니다.',
      writtenTo: '카탈로그에 기록된 설정 경로',
      /** TokensHubs 카드 설명 (openrouter 지원 앱 카드 상단에 삽입) */
      tokensHubsDesc: 'OpenAI / Anthropic 호환 API. 키 하나로 49개 모델, 쓴 만큼 차감되는 크레딧.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic(Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Claude 구독',
        ollama: 'Ollama(로컬)',
        'openai-compatible': 'OpenAI 호환 엔드포인트 아무거나',
        'nous-portal': 'Nous Portal',
        custom: '사용자 지정 엔드포인트',
      },
    },
    faq: {
      heading: '자주 묻는 질문',
      items: [
        {
          q: '{name}은 어떤 플랫폼에서 동작하나요?',
          a: '{platforms}에서 동작합니다. 어느 쪽이든 AiBOX로 설치할 수 있습니다.',
        },
        {
          q: '{name}은 설치하기 어렵나요?',
          a: '난이도는 5점 만점에 {difficulty}입니다. 다운로드와 설치는 AiBOX가 합니다. 사용자가 할 일은 마법사를 클릭해 넘기고, 키가 필요한 앱이라면 붙여 넣는 것뿐입니다.',
        },
        {
          q: '{name}의 데이터는 어디에 저장되나요?',
          a: '모두 사용자 컴퓨터에 남습니다: {dataPaths}. 삭제할 때는 이것들을 지우면 되고, 어디에도 업로드되지 않습니다.',
        },
        {
          q: '뭔가 동작하지 않나요?',
          a: '오래된 단계, 이해되지 않는 오류, 오타——알려 주시면 이 페이지를 바로 고치겠습니다.',
          link: { href: '/feedback/', label: '문제 신고' },
        },
      ],
    },
    changelog: {
      heading: '버전과 업데이트',
      versionH: '현재 버전',
      updatedH: 'registry 데이터 갱신 시각',
      upstreamH: '업스트림 프로젝트',
      dailyNote: '버전 번호는 점검 작업이 6시간마다 다시 확인합니다. 업스트림이 새 버전을 내면 이 페이지도 따라갑니다.',
      /** 실시간 버전: 브라우저에서 더 새로운 버전을 찾았을 때의 작은 문구 */
      liveNew: '새 버전 있음 · 방금 확인',
      /** 실시간 버전: 빌드 시각과 브라우저 재확인 설명 ({stamp} 는 페이지가 주입) */
      liveNote: '이 페이지 데이터는 {stamp} 기준입니다. 페이지를 열면 브라우저에서 최신 버전을 다시 확인합니다.',
      unknown: '확인 불가',
    },
    feedback: {
      heading: '질문이나 문제가 있나요?',
      body: '단계가 틀렸거나, 오류가 이해되지 않거나, 오타가 있다면 피드백 페이지를 보거나 메일을 보내 주세요. 누군가 봅니다.',
      cta: '피드백 페이지 열기',
    },
  },

  chrome: {
    skip: '본문으로 건너뛰기',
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
