// 内容页片段：openclaw · 한국어（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: '앱 가이드',
      lede: 'OpenClaw는 큰 모델을 Telegram, WhatsApp 같은 채팅에 연결합니다. AiBOX가 설치하고 키 입력까지 대신 해 줍니다.',
      cta: 'AiBOX 다운로드',
      jumpReq: '시스템 요구 사항',
      jumpConfig: '키 설정',
      back: '앱 목록으로',
      alt: 'OpenClaw 랍스터 마크',
    },
    requirements: {
      heading: '시스템 요구 사항',
      nodeH: 'Node.js(OpenClaw가 돌아가는 토대)',
      rec: '권장',
      ok: '지원',
      bad: 'OpenClaw 미지원',
      nodeNote: 'Node가 너무 오래되어도 괜찮습니다. AiBOX가 지원되는 새 Node를 설치하고, 원래 쓰던 Node는 그대로 둡니다.',
      osH: '지원 운영체제',
      placeholder: '준비 중 · 앱 목록을 가져올 수 없습니다',
    },
    install: {
      heading: '세 단계로 설치',
      steps: [
        {
          t: 'AiBOX 설치',
          d: 'Windows와 macOS에서 쓸 수 있는 포터블 파일 하나입니다. 두 번 누르면 실행되고, 설치 프로그램도 관리자 권한도 필요 없습니다.',
          cta: '다운로드로 가기',
        },
        { t: 'OpenClaw 고르기', d: 'AiBOX가 내 컴퓨터에 무엇이 있는지 확인하고, 없는 것을 순서대로 자동 설치합니다.', cta: '' },
        { t: '안내를 따라가기', d: 'API 키를 넣고, 설정 파일을 쓰고, 실제 테스트 메시지를 보냅니다. 클릭만 하면 됩니다.', cta: '' },
      ],
      done: '될 때까지가 설치입니다.',
    },
    config: {
      heading: 'API 키 설정 — {count}가지 방법',
      lede: 'API 키(요청이 정말 나에게서 왔다는 것을 보여 주는 긴 비밀번호)가 있으면 OpenClaw가 모델 제공자와 대화할 수 있습니다. 나에게 맞는 방법 하나를 고르세요.',
      autoNote: 'AiBOX로 설치하면 이 단계는 자동으로 끝납니다. 이 페이지는 직접 손으로 하고 싶은 사람을 위한 설명입니다.',
      safetyH: '키를 지키는 세 가지 규칙',
      safety: [
        '아무에게도 보내지 마세요 — 지원 담당자도 키를 묻지 않습니다.',
        '스크린샷과 채팅에서는 가리세요.',
        '유출된 것 같으면 제공자 화면에서 폐기하고 새로 만드세요.',
      ],
      writeH: '키가 기록되는 위치',
      writeNote: 'OpenClaw 자체 설정 파일이며, 내 사용자 폴더 안에 있습니다. AiBOX는 쓰기 전에 백업하고 나머지 설정은 그대로 둡니다.',
      getKeyH: '키를 받는 방법',
      sharedWith: '같은 키를 여기 있는 다른 앱 {count}개에도 쓸 수 있습니다.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: '권장',
          rebate: '제휴 고지: 우리 링크로 가입하면 우리가 수수료를 받을 수 있습니다. 결제하시는 금액은 달라지지 않습니다.',
          why: '키 하나로 모든 모델을 쓰고, 위안화 카드로도 충전할 수 있습니다. 처음 하는 분께 추천합니다.',
          steps: ['openrouter.ai/keys를 열고 로그인합니다.', '적은 금액을 충전합니다. 위안화 카드를 쓸 수 있습니다.', '“Create Key”를 누르고 화면에 나온 문자열을 복사합니다.'],
          keyHint: 'sk-or-v1-…로 시작하는 문자열',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic(Claude)',
          tag: '',
          rebate: '',
          why: 'Claude 공식 API입니다. 만든 회사에서 바로 쓰는 방법입니다.',
          steps: ['console.anthropic.com을 열고 가입하거나 로그인합니다.', '설정 → Billing에서 크레딧을 충전합니다.', '설정 → Keys를 열고 “Create Key”를 누릅니다.'],
          keyHint: 'sk-ant-…로 시작하는 문자열',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'GPT 모델을 위한 OpenAI 공식 API입니다.',
          steps: ['platform.openai.com을 열고 가입하거나 로그인합니다.', '크레딧을 충전합니다. 결제 카드가 필요합니다.', 'API keys를 열고 “Create new secret key”를 누릅니다.'],
          keyHint: 'sk-…로 시작하는 문자열',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Google 계정만 있으면 됩니다. 시험해 볼 수 있는 무료 범위도 있습니다.',
          steps: ['aistudio.google.com을 열고 Google 계정으로 로그인합니다.', '“Create API key”를 누릅니다.', '화면에 나온 문자열을 복사합니다.'],
          keyHint: 'AIza…로 시작하는 문자열',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Claude 구독',
          tag: '',
          rebate: '',
          why: '이미 Claude를 구독하고 있다면 그대로 쓰면 됩니다. 키를 복사할 필요 없이 로그인만 하세요.',
          steps: ['안내 화면에서 Claude 로그인 방식을 고릅니다.', 'Claude 계정으로 로그인하고 접근을 허용합니다.', '끝입니다. 구독 범위가 쓰이고, 더 살 것은 없습니다.'],
          keyHint: '키가 필요 없습니다 — 로그인해서 씁니다',
          note: '',
        },
        {
          id: 'ollama',
          name: '로컬 Ollama',
          tag: '',
          rebate: '',
          why: '내 컴퓨터에서만, 무료로, 인터넷 없이 돌아갑니다. 메모리 8GB 이상이 필요하고 모델을 받는 데 시간이 조금 걸립니다.',
          steps: ['ollama.com/download에서 Ollama를 설치합니다.', '작은 모델을 내려받습니다(안내가 골라 줍니다).', 'OpenClaw가 http://127.0.0.1:11434 로 연결되게 합니다.'],
          keyHint: '키가 필요 없습니다',
          note: '이 방법은 아직 AiBOX가 자동으로 해 주지 않습니다. 지금은 직접 설정해 주세요.',
        },
      ],
      tokensHubsPath: {
        tag: '권장',
        why: '키 하나로 Claude, GPT, Gemini 등 49개 모델을 쓸 수 있습니다. OpenAI와 Anthropic 형식을 지원하는 중계 서비스이고, 크레딧 방식이며 USDT/WeChat/Alipay로 충전합니다.',
        steps: [
          'tokenshubs.com/login에서 가입하거나 로그인합니다.',
          'Recharge 페이지에서 충전합니다. USDT(TRC20), WeChat, Alipay를 쓸 수 있습니다.',
          'API keys 페이지를 열고 “New key”를 눌러 sk-TH-로 시작하는 문자열을 복사합니다.',
        ],
        keyHint: 'sk-TH-…로 시작하는 문자열',
      },
    },
    faq: {
      heading: '자주 묻는 질문',
      items: [
        {
          q: '명령어를 직접 입력해야 하나요?',
          a: '아니요. AiBOX는 버튼과 클릭뿐입니다. OpenClaw를 고르고, 안내를 따르고, 물어보면 키를 붙여 넣으면 됩니다. 터미널은 열지 않습니다.',
        },
        {
          q: 'OpenClaw는 무료인가요?',
          a: 'OpenClaw 자체는 무료 오픈 소스이며 직접 설치할 수도 있습니다. AiBOX를 통해 설치하려면 AiBOX 활성화 코드가 필요합니다. 코드가 설치 프로그램을 여는 열쇠이기 때문입니다.',
        },
        {
          q: 'API 키는 어디에 저장되나요?',
          a: '내 컴퓨터 안, OpenClaw 자체 설정 파일(~/.config/openclaw/openclaw.json5)에 저장됩니다. 우리 쪽을 거치지 않습니다. 키를 볼 수 있는 서버를 돌리지 않습니다.',
        },
        {
          q: 'Node.js가 오래되었는데, 컴퓨터 설정이 바뀌나요?',
          a: 'AiBOX는 지원되는 새 Node를 지금 쓰는 Node 옆에 설치합니다. 원래 있던 Node는 그대로 남습니다.',
        },
        {
          q: 'macOS에서도 되나요?',
          a: 'OpenClaw도 AiBOX도 Windows와 macOS에서 돌아갑니다. 다운로드 페이지에서 쓰는 운영체제를 고르세요. macOS 파일은 macOS 12 이상이 필요합니다.',
          link: { href: '/download/', label: '다운로드 페이지로 가기' },
        },
        {
          q: 'Windows가 “알 수 없는 게시자”라고 합니다. 문제인가요?',
          a: '서명이 없는 앱에 SmartScreen이 제 일을 하고 있는 것뿐입니다. Windows가 이 파일을 아직 본 적이 없다는 뜻입니다. 네 번 클릭하면 넘어갑니다.',
          link: { href: '/guides/smartscreen/', label: 'SmartScreen 안내 열기' },
        },
      ],
    },
    changelog: {
      heading: '버전 및 업데이트',
      versionH: '현재 버전',
      updatedH: '앱 정보 갱신일',
      upstreamH: '원본 프로젝트',
      dailyNote: '버전과 체크섬은 6시간마다 자동으로 다시 확인합니다. 원본에서 새 버전이 나오면 이 페이지도 함께 갱신됩니다.',
      releases: '원본 릴리스',
      unknown: '확인할 수 없음',
    },
    feedback: {
      heading: '뭔가 잘못되었나요?',
      body: '틀린 단계, 오류 메시지, 오타 — 피드백 페이지를 보거나 메일을 보내 주세요. 사람이 읽고 답합니다.',
      cta: '피드백 페이지 열기',
    },
  },
};
export default part;
