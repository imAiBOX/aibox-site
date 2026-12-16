// 内容页片段：feedback · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'Phản hồi',
    lede: 'Gặp lỗi, hay cài hoài không được? Chọn kênh nhanh nhất bên dưới.',
    channels: [
      {
        h: 'Sự cố khi cài đặt',
        p:
          'Tự tắt, thông báo lỗi sai, một ứng dụng nhất định không chịu cài: hãy dùng báo cáo một cú nhấp ngay trên màn hình báo lỗi (bạn thấy đúng nội dung sẽ gửi, thông tin nhạy cảm đã được lọc sạch), hoặc gửi email tới hi@aibox.im kèm mô tả bạn đang làm gì và thấy gì.',
        cta: 'Gửi email tới hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Trang web này',
        p: 'Liên kết hỏng, hướng dẫn sai, lỗi chính tả: gửi email tới hi@aibox.im và nói rõ là trang nào.',
        cta: 'Gửi email tới hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Email',
        p:
          'Mọi việc khác — câu hỏi, hợp tác, báo chí — gửi vào hộp thư của chúng tôi, sẽ có người đọc.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Mẹo: để AiBOX tự gửi giúp bạn',
    diag:
      'Khi AiBOX báo lỗi, màn hình đó giờ có nút “gửi báo lỗi”. Bạn xem nguyên văn thứ sẽ gửi trước khi bất cứ gì rời khỏi máy, dữ liệu nhạy cảm đã được lọc sạch, và không bao giờ tự gửi đi. Xuất tệp chẩn đoán rồi tự đính kèm vẫn dùng được như trước.',
  },
};
export default part;
