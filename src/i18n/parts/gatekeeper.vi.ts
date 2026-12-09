// 内容页片段：gatekeeper · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'macOS nói không xác minh được ứng dụng',
    lede: 'Lần đầu mở AiBOX trên máy Mac, macOS sẽ chặn. Đây không phải cảnh báo virus. Bốn bước là vào được.',
    intro: 'Khi nào cảnh báo xuất hiện?',
    introBody:
      'Chỉ lần đầu bạn mở ứng dụng vừa tải về. macOS chưa từng thấy nhà phát triển này, nên hỏi bạn kiểm tra lại một lần.',
    stepsH: 'Bốn bước',
    steps: [
      {
        t: 'Nhấp chuột phải vào app trong Applications',
        d:
          'Mở Finder → Applications, tìm AiBOX, rồi giữ phím Control và nhấp (hoặc nhấp bằng hai ngón) rồi chọn «Mở». Nhấp đúp bình thường sẽ không mở được.',
      },
      {
        t: 'Nhấp «Mở» trong hộp thoại',
        d:
          'Thông báo nói macOS không xác minh được nhà phát triển. Nút «Mở» nằm ngay đó — chỉ hiện ra khi bạn nhấp chuột phải.',
      },
      {
        t: 'Vẫn bị chặn? Cho phép một lần',
        d:
          'Cài đặt Hệ thống → «Quyền riêng tư & Bảo mật» → cuộn xuống cuối → «Vẫn mở», rồi xác nhận lại đúng hộp thoại đó một lần nữa.',
      },
      { t: 'Xong', d: 'AiBOX mở ra. macOS sẽ không hỏi lại cho ứng dụng này.' },
    ],
    shaH: 'Cách kiểm tra tệp là hàng thật',
    shaBody:
      'Mỗi tệp phát hành đều có mã kiểm tra SHA-256, ghi trên trang tải về và trên trang GitHub Releases. Hãy so với tệp bạn đã tải — nếu khác nhau thì đừng chạy.',
    shaCta: 'Mở trang tải về',
    noteH: 'Vì sao lại như vậy?',
    noteBody:
      'Bản macOS được ký ad-hoc — đủ để chạy, nhưng không phải bằng Apple Developer ID. Việc Apple công chứng (notarize) tốn 99 đô la mỗi năm và chúng tôi chưa trả, nên macOS không kiểm tra được ai làm ra ứng dụng. Có thể sau này chúng tôi sẽ công chứng, khi đó hộp thoại này sẽ biến mất. Trước đó, mã kiểm tra ở trên là bằng chứng của bạn.',
    safetyH: 'Một nguyên tắc, luôn luôn',
    safetyBody:
      'Đừng bao giờ gửi khóa API của bạn cho bất kỳ ai. AiBOX chỉ hỏi khóa để ghi vào tệp cấu hình của app, trên chính máy bạn.',
    back: 'Về trang chủ',
  },
};
export default part;
