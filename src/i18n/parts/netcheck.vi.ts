// 内容页片段：netcheck · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: 'Tự kiểm tra mạng',
    lede:
      'Tải chậm, hay cài đặt dừng giữa chừng vì lỗi mạng? Hai phút kiểm tra là xử lý được phần lớn trường hợp.',
    stepsH: 'Đi từ trên xuống',
    steps: [
      {
        t: 'Mạng có hoạt động không?',
        d:
          'Mở một trang web bất kỳ trong trình duyệt. Nếu không mở được gì, hãy sửa chỗ đó trước — danh sách này không giúp được khi mạng đã đứt.',
      },
      {
        t: 'Bạn mở được địa chỉ tải về không?',
        d:
          'Bản thân AiBOX được phục vụ từ aibox.im; gói ứng dụng đến từ các nguồn ghi trong danh mục, nhiều nguồn nằm trên GitHub. Nếu aibox.im hoặc github.com không mở được thì không tải về được.',
      },
      {
        t: 'Thử mạng khác',
        d:
          'Chuyển sang phát sóng từ điện thoại một phút. Nếu ở đó chạy được, thì mạng bạn thường dùng (hoặc phần cài proxy/VPN của nó) là vấn đề.',
      },
      {
        t: 'Để AiBOX đổi nguồn tải',
        d:
          'AiBOX lần lượt thử nhiều máy chủ tải và báo khi đổi. Nếu một nguồn lỗi, nó tự sang nguồn kế tiếp — cứ để chạy hết.',
      },
      {
        t: 'Vẫn kẹt? Xuất bản chẩn đoán',
        d:
          'AiBOX có thể ghi một báo cáo đã xóa thông tin nhạy cảm về những gì máy bạn gặp. Gửi nó kèm báo lỗi một cú nhấp trong ứng dụng hoặc gửi email tới hi@aibox.im — chúng tôi xem số liệu thật thay vì đoán.',
      },
    ],
    faqLinkH: 'Câu hỏi khác',
    faqLink: 'Phần câu hỏi thường gặp có nói về khóa, gỡ cài đặt và SmartScreen.',
    faqCta: 'Mở câu hỏi thường gặp',
    feedbackCta: 'Báo lỗi',
    back: 'Về trang chủ',
  },
};
export default part;
