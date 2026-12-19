// 한국어 사이트 문구. 누락된 키는 dict.ts 의 mergeFallback 이 영어로 채운다.
const dictKo = {
  brand: 'AiBOX.im',
  brandSub: '휴대용 AI 도구함',
  nav: {
    home: '홈',
    catalog: '앱',
    collections: '주제',
    topicCoding: 'AI 코딩 도구',
    topicLocalModels: '로컬에서 모델 실행',
    topicChatClients: '채팅 클라이언트',
    download: '다운로드',
    free: '무료 배포',
    faq: '자주 묻는 질문',
    about: '소개',
    feedback: '피드백',
    privacy: '개인정보',
  },
  hero: {
    title: '될 때까지 설치합니다.',
    lede: '대부분의 AI 도구는 터미널을 이미 쓰고 있는 사람을 위해 쓴 설명서를 건넵니다. AiBOX가 그 부분을 대신합니다. 내 컴퓨터를 먼저 살펴보고, 빠진 것을 순서대로 설치하고, API 키를 써 넣고, 앱이 실제로 응답할 때까지 멈추지 않습니다.',
    cta: 'AiBOX 다운로드',
    ctaHint: 'Windows 10/11 · macOS 12+ · 포터블, 관리자 권한 불필요, 가입 불필요',
    secondary: '앱 카탈로그 둘러보기',
    logoAlt: 'AiBOX.im 로고 — AiBOX.im 워드마크 위의 픽셀 로봇 얼굴',
  },
  shots: {
    title: '실제 화면은 이렇습니다.',
    lede: 'macOS에서 찍은 AiBOX 0.1.73의 스크린샷 두 장, 보정 없이 그대로입니다. 같은 화면이 Windows에도 있습니다.',
    catalogAlt: 'AiBOX의 앱 선택 화면: 검색 상자, 개수가 표시된 카테고리 필터, 상단에 44개의 앱 표시가 있으며 하나의 활성화 코드로 전부 잠금 해제됩니다.',
    catalogCap: '앱 선택. 카테고리마다 실시간 개수가 붙어 있고, 활성화 코드 하나로 카탈로그 전체가 열립니다.',
    netsecAlt: 'macOS의 AiBOX 설정 › 네트워크 및 보안 화면: 네 줄 점검이 DNS 확인 실패를 알려 주고, 그 아래에 자동으로 되돌리기(권장)와 공용 DNS 사용 버튼이 있습니다.',
    netsecCap: '설정 › 네트워크 및 보안. 네 줄이 무엇이 막혔는지 먼저 말해 주고, 프록시 도구가 DNS를 바꿨을 때 한 번의 클릭으로 자동 설정으로 되돌립니다.',
  },
  steps: {
    title: '네 단계면 끝입니다.',
    items: [
      { t: 'AiBOX 다운로드', d: '플랫폼마다 포터블 파일 하나. 두 번 클릭하면 바로 실행됩니다. 설치 프로그램도, 관리자 권한 창도 없습니다.' },
      {
        t: '한 번만 활성화',
        d: '활성화 코드 하나로 기기 한 대가 열립니다. 한 번만 붙여 넣으면 끝입니다. 계정도, 구독도, 나중에 갱신할 것도 없습니다.',
      },
      { t: '앱 선택', d: '카탈로그에서 고르세요. AiBOX는 무언가를 건드리기 전에 이 PC에 이미 있는 환경을 먼저 확인합니다.' },
      { t: '안내대로 클릭', d: '순서대로 설치하고, API 키도 채워 넣고, 앱이 실제로 응답할 때까지 끝났다고 하지 않습니다.' },
    ],
    done: '완료',
  },
  why: {
    title: '설명서대로 직접 설치하면 왜 안 될까요?',
    lede: '설명서는 이미 환경이 갖춰진 PC를 기준으로 쓰여 있습니다. 사람들이 실제로 막히는 곳은 거의 이 세 군데이고, AiBOX가 그 부분을 대신합니다.',
    cards: [
      {
        h: '설명서는 준비된 PC를 전제로 합니다',
        p: '어떤 런타임의, 어떤 버전을, 어디에 설치하고, 환경 변수는 어떻게 넣는지. 예전 버전이 이미 깔려 있다면요? AiBOX는 먼저 컴퓨터 상태를 읽고, 빠진 것만 설치합니다. 지금 쓰시는 Node, Python, Git은 그대로 둡니다.',
      },
      {
        h: '초록색 체크 표시가 곧 잘 동작한다는 뜻은 아닙니다',
        p: 'AiBOX는 방금 설정한 앱에 실제로 요청을 보내고, 응답이 와야 끝났다고 말합니다. 응답이 없으면 어느 단계에서 막혔는지 쉬운 말로 알려 줍니다. 로그를 직접 읽을 필요는 없습니다.',
      },
      {
        h: '정말 문제가 생겼을 때, 신고는 클릭 한 번',
        p: '버전, 단계, 오류 코드까지. 보내기 전에 전체 내용을 보여 드리고, 저희에게는 “안 됩니다”가 아니라 구체적인 정보가 도착합니다. 사람이 읽고, 고친 것을 다음 빌드에 넣습니다.',
      },
    ],
  },
  catalog: {
    title: '앱 카탈로그',
    lede: '빌드 시점에 공개 저장소 aibox-registry에서 생성합니다. 설치 프로그램이 읽는 것과 같은 데이터입니다.',
    sourceLive: '실시간 · registry에서',
    sourceFallback: '임시 문구 · registry 사용 불가',
    difficulty: '난이도',
    platforms: '플랫폼',
    status: '상태',
    empty: '아직 공개된 앱이 없습니다. registry를 채우는 중입니다.',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: '안정',
    statusPreview: '미리보기',
    statusBuilding: '개발 중',
    statusPlanned: '예정',
    statusAvailable: '설치 가능',
    statusReady: '준비 완료',
    statusInstallable: '설치 가능',
  },
  home: {
    recommended: {
      title: '여기서 시작하세요',
      lede: '운영 추천을 우선하고, 지정하지 않으면 실제 다운로드와 설치 수를 기준으로 정렬합니다.',
      count: (n: number) => `${n}개 앱으로 시작`,
      cta: '모든 앱 보기',
      reasons: {
        beginnerOneKey: '가장 쉬운 시작 · 키 하나로 여러 곳',
        oneKey: '키 하나로 여러 제공사 사용',
        beginner: '난이도 낮음, 첫 설치에 적합',
        popular: '많이 쓰는 앱',
        general: '설치하면 바로 사용',
      },
    },
    categories: {
      title: '카테고리로 둘러보기',
      lede: '설치 프로그램과 같은 데이터를 씁니다. 개수는 빌드마다 갱신됩니다.',
      all: '전체',
      jump: '이 카테고리로 이동',
    },
    allApps: {
      title: '모든 앱',
      count: (n: number) => `${n}`,
      open: '모든 앱 펼치기',
      close: '목록 접기',
      hint: '카탈로그의 모든 앱을 카테고리별로 묶었습니다. 페이지 안에 그대로 담겨 있어 JavaScript 없이도 링크가 동작합니다.',
      searchPlaceholder: '모든 앱 검색 — 이름 또는 카테고리…',
      noMatches: '일치하는 앱이 없습니다. 다른 단어를 입력하거나 검색어를 지우세요.',
      clear: '지우기',
      cta: '전체 카탈로그 페이지 열기',
    },
  },
  footer: {
    note: '계정은 필요 없습니다. 추적용 쿠키도 쓰지 않습니다.',
    copy: '© 2026 AiBOX.im · 카탈로그 데이터는 GitHub에서 가져오고, 페이지는 정적 HTML로 만듭니다.',
    independent:
      'Aibox는 독립적인 커뮤니티 프로젝트이며, 소개된 앱의 공식 배포처와 무관합니다.',
    github: 'GitHub',
    linksTitle: '페이지',
    builtAt: '빌드 시각',
    staleHint: '오래된 데이터인가요? 새로고침',
  },
  labels: {
    viewGuide: '가이드 보기',
    appFolder: '앱 자체 폴더',
    officialBrandMark: '공식 브랜드 마크',
    statsPaused: '통계 일시중지',
  },
  notice: {
    untranslated: (name: string) => `${name} 버전은 아직 번역되지 않았습니다. 지금은 영어로 표시합니다.`,
    englishVersion: 'English',
    downloadUpgrade:
      'AiBOX v0.1.20 이하를 쓰고 있다면 먼저 업데이트하세요. 그 전에 OpenClaw, Cline, Continue, Pi, Nanobot은 공식 삭제 안내를 따라 제거하세요. AiBOX 안에서 이 앱들을 삭제하거나 다시 설치하지 마세요.',
  },
  seo: {
    home: {
      title: 'AiBOX - 될 때까지 설치합니다 | aibox.im',
      desc: 'AiBOX가 데스크톱 AI 도구 설치를 대신합니다: PC 상태 확인, 순서대로 설치, API 키 입력, 실제 동작 검증까지. 포터블, 관리자 권한 불필요.',
    },
    apps: {
      title: '앱 카탈로그 - AiBOX로 설치할 수 있는 AI 도구 | aibox.im',
      desc: 'AiBOX 앱 카탈로그: 난이도, 플랫폼, 상태를 한눈에. 데이터는 GitHub registry에서 가져오며 매일 확인합니다.',
    },
    collections: {
      coding: {
        title: 'AI 코딩 도구, 무엇을 써야 할까 - AiBOX로 설치 | aibox.im',
        desc: 'AI 코딩 도구 7종 비교: VS Code 안에 사는 도구, 터미널에 사는 도구, AI가 내장된 에디터. 모두 AiBOX로 설치할 수 있습니다.',
      },
      localModels: {
        title: '내 컴퓨터에서 AI 모델 실행 - AiBOX로 설치 | aibox.im',
        desc: '내 컴퓨터에서 오픈 AI 모델을 실행하세요. API 키도, 요금도, 외부로 나가는 데이터도 없습니다. 엔진을 고르고, 그 엔진과 대화할 클라이언트를 고르면 됩니다.',
      },
      chatClients: {
        title: 'AI와 대화하기, 어떤 클라이언트를 쓸까 - AiBOX로 설치 | aibox.im',
        desc: 'AI 채팅 클라이언트 6종 비교: 일상용 채팅 창, 기억과 MCP 도구를 갖춘 풀 워크스페이스, 롤플레이 프런트엔드까지. 모두 AiBOX로 설치할 수 있습니다.',
      },
    },
    download: {
      title: 'AiBOX 다운로드 - Windows·macOS 포터블 빌드와 체크섬 | aibox.im',
      desc: 'Windows 또는 macOS용 AiBOX 포터블 빌드를 내려받으세요. 설치 프로그램도, 관리자 권한도 필요 없습니다. 버전과 SHA-256 체크섬, SmartScreen / Gatekeeper 안내를 함께 제공합니다.',
    },
    faq: {
      title: '자주 묻는 질문 - 터미널 없이 AI 앱 설치 | aibox.im',
      desc: '솔직한 답변: 터미널이 필요한가요, 안전한가요, 관리자 권한은요, 삭제는 어떻게 하나요, API 키는 어디에 저장되나요, 네트워크 문제는요.',
    },
    about: {
      title: 'AiBOX 소개 - 독립 커뮤니티 프로젝트 | aibox.im',
      desc: 'AiBOX가 무엇이고 무엇이 아닌지: 독립 커뮤니티가 만든 포터블 설치 프로그램으로, 데스크톱 AI 도구를 실제로 동작하게 만들고 각 릴리스의 체크섬을 공개합니다.',
    },
    feedback: {
      title: '피드백 - 이메일과 클라이언트 클릭 한 번 신고 | aibox.im',
      desc: '버그를 만났거나 설치가 끝나지 않나요? 클라이언트의 클릭 한 번 신고를 쓰거나 hi@aibox.im으로 메일을 보내 주세요. 개인정보를 지운 진단 정보가 가장 도움이 됩니다.',
    },
    giveaway: {
      title: "무료 활성화 코드 드롭 | aibox.im",
      desc: "매번 한정 수량의 활성화 코드를 풀어 드립니다. 사람 확인을 통과한 뒤 버튼을 누르면 당첨된 사람에게만 코드가 보입니다. 선착순입니다.",
    },
    privacy: {
      title: '개인정보 - 쿠키 없음, 계정 불필요, 키는 저희를 거치지 않습니다 | aibox.im',
      desc: 'AiBOX 개인정보 안내: 쿠키를 쓰지 않고, 계정도 필요 없으며, API 키는 사용자 PC에만 있고, 로그는 로컬에 남습니다. 여기에는 사용자를 알아볼 수 있는 것이 아무것도 없습니다.',
    },
    gatekeeper: {
      title: 'macOS가 앱을 막았을 때 - 우클릭으로 여는 네 단계 | aibox.im',
      desc: '"macOS에서 개발자를 확인할 수 없습니다"를 네 단계로: 우클릭 → 열기 → 개인정보 보호 및 보안에서 허용 → 완료. 왜 그런지와 체크섬 확인 방법도 함께.',
    },
    smartscreen: {
      title: 'Windows SmartScreen 경고 - 네 단계로 설치 계속 | aibox.im',
      desc: '"Windows에서 PC를 보호했습니다"를 네 단계로: 추가 정보 → 실행 → 확인 → 열기. SHA-256 검증 방법 포함.',
    },
    netcheck: {
      title: '네트워크 자가 점검 - 느린 다운로드와 설치 오류 | aibox.im',
      desc: '다운로드가 느리거나 설치 중 네트워크 오류가 나나요? 다섯 가지 점검: 인터넷 연결, GitHub 접속, 다른 네트워크, AiBOX 미러 전환 허용, 진단 내보내기.',
    },
    openclaw: {
      title: 'OpenClaw 설치 가이드 2026 - 터미널 없이 설정하기 | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `OpenClaw 설치 가이드: 세 단계로 설치하고, API 키는 ${pathCount}가지 경로(${pathNames})로 설정합니다. 시스템 요구 사항과 자주 묻는 질문도 함께.`,
    },
    landing: {
      title: (name: string) => `${name} 설치 및 설정 가이드 | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name} 설치 가이드: 세 단계로 설정하세요 — ${tagline || '시스템 요구 사항, 모델 설정, 자주 묻는 질문을 한 페이지에.'}`,
      descShort: (raw: string) => `${raw} — 시스템 요구 사항, 버전, 자주 묻는 질문.`,
    },
  },
};

export default dictKo;
