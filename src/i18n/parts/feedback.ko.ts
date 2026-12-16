// 内容页片段：feedback · 한국어（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: '피드백',
    lede: '버그를 찾았거나 설치가 잘 안 되나요? 아래에서 가장 빠른 창구를 골라 주세요.',
    channels: [
      {
        h: '설치 프로그램 문제',
        p:
          '갑자기 꺼짐, 무슨 말인지 모를 오류, 아무리 해도 설치가 안 되는 앱: 오류 화면의 "클릭 한 번 신고"를 쓰세요(보내질 내용을 먼저 그대로 보여 드리고, 민감한 정보는 이미 지워져 있습니다). 또는 hi@aibox.im으로 무엇을 하다가 무엇을 봤는지 메일로 보내 주세요.',
        cta: 'hi@aibox.im으로 메일',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: '이 웹사이트',
        p: '깨진 링크, 잘못된 안내, 오타: hi@aibox.im으로 어느 페이지인지 함께 적어 메일을 보내 주세요.',
        cta: 'hi@aibox.im으로 메일',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: '이메일',
        p: '그 밖의 문의, 제휴, 취재는 메일로 보내 주세요. 사람이 읽고 답합니다.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: '팁: AiBOX가 대신 문제를 보내게 하기',
    diag: '오류가 났을 때 그 화면에는 이제 "클릭 한 번 신고" 버튼이 있습니다. 보내기 전에 보낼 전체 내용을 그대로 보여 드리고, 민감한 정보는 이미 지워져 있으며, 저절로 전송되는 일은 없습니다. 진단 정보를 직접 내보내 메일로 보내는 방법도 그대로 쓸 수 있습니다.',
  },
};
export default part;
