// 内容页片段：docs · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'Cách dùng AiBOX',
    description:
      'Kích hoạt một lần, chọn một ứng dụng, để AiBOX tải và kiểm tra, rồi bắt đầu dùng. Hướng dẫn cho từng ứng dụng ở đây.',
    stepsTitle: 'Bốn bước',
    step1:
      'Mở AiBOX và dán mã kích hoạt của bạn. Một mã mở khoá một máy — hãy xin mã ở trang góp ý.',
    step2: 'Chọn ứng dụng bạn muốn trong danh mục.',
    step3:
      'Nhấp Bắt đầu cài đặt. AiBOX tải tệp về, kiểm tra xem có đúng là tệp cần có không, và cài lần lượt những gì còn thiếu theo đúng thứ tự.',
    step4:
      'Mở ứng dụng đã cài và làm theo hướng dẫn thiết lập của chính nó — khoá đã được ghi sẵn vào đúng chỗ.',
    appsTitle: 'Hướng dẫn theo app',
    appsDesc: 'Mỗi app có trang riêng với hướng dẫn từng bước.',
    guidesTitle: 'Câu hỏi thường gặp',
    guideGatekeeper: 'macOS báo “không mở được” — phải làm gì',
    guideSmartscreen: 'Windows báo “nhà phát hành không rõ” — phải làm gì',
    guideNetwork: 'Tải chậm hoặc lỗi — kiểm tra kết nối của bạn',
    downloadCta: 'Tải AiBOX',
    catalogCta: 'Xem tất cả app',
    feedbackCta: 'Báo lỗi',
  },
};

export default part;
