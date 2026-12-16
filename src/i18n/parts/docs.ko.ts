// 内容页片段：docs · 한국어（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'AiBOX 사용법',
    description:
      '한 번 활성화하고, 앱을 고르고, 다운로드와 확인은 AiBOX에 맡기고, 바로 쓰기 시작하세요. 앱별 안내도 여기 있습니다.',
    stepsTitle: '네 단계',
    step1: 'AiBOX를 열고 활성화 코드를 붙여 넣습니다. 코드 하나로 기기 한 대가 열립니다. 코드는 피드백 페이지에서 신청할 수 있습니다.',
    step2: '목록에서 원하는 앱을 고릅니다.',
    step3: '설치 시작을 클릭합니다. AiBOX가 파일을 내려받고, 올바른 파일인지 확인한 뒤, 빠진 것을 올바른 순서로 설치합니다.',
    step4: '설치된 앱을 열고 그 앱의 안내에 따라 설정합니다. API 키는 이미 있어야 할 자리에 들어가 있습니다.',
    appsTitle: '앱별 안내',
    appsDesc: '모든 앱에 단계별 안내가 있는 전용 페이지가 있습니다.',
    guidesTitle: '자주 묻는 질문',
    guideGatekeeper: 'macOS에서 “열 수 없음”이 나올 때',
    guideSmartscreen: 'Windows에서 “알 수 없는 게시자”가 나올 때',
    guideNetwork: '다운로드가 느리거나 실패할 때는 연결을 확인하세요',
    downloadCta: 'AiBOX 다운로드',
    catalogCta: '모든 앱 보기',
    feedbackCta: '문제 알리기',
  },
};

export default part;
