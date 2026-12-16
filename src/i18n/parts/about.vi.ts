// 内容页片段：about · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'Về AiBOX',
    lede: 'AiBOX (tên tiếng Trung: 智能盒子) cài các công cụ AI cho máy tính, dành cho những người chỉ muốn mọi thứ chạy được.',
    blocks: [
      {
        h: 'Đây là gì',
        p: 'Một chương trình di động (portable) nhỏ cho Windows và macOS. Bạn chọn app trong danh mục ứng dụng, AiBOX kiểm tra máy bạn, cài lần lượt những gì còn thiếu, điền khóa API của bạn, rồi kiểm tra xem app có thật sự trả lời không. Nếu có gì cản trở, nó dẹp đi — bằng lời lẽ dễ hiểu, từng bước một.',
      },
      {
        h: 'Hiện nay nó làm được gì',
        p: 'Cài hơn 40 ứng dụng AI cho máy tính từ một danh mục mà tệp tải về và mã kiểm tra đều được xác minh ở mỗi bản phát hành. Một mã kích hoạt cho mỗi máy — không tài khoản, không thuê bao, không phải gia hạn gì. Trung tâm tin nhắn cho thông báo và ghi chú hỗ trợ. Chuyển tệp từ điện thoại sang PC qua chính mạng Wi-Fi của bạn. Báo lỗi chỉ một cú nhấp. Kênh cập nhật riêng, để bạn không bị kẹt ở bản cũ chỉ vì nguồn tải chậm.',
      },
      {
        h: 'Đây không phải là gì',
        p: 'AiBOX không phải cửa hàng, không phải dịch vụ đám mây, cũng không phải ứng dụng trò chuyện. Đây là một hộp đồ nghề: nó cài và làm cho công cụ của bạn chạy, rồi rút lui.',
      },
      {
        h: 'Độc lập',
        p: 'AiBOX là dự án cộng đồng độc lập, không liên kết với các app chính thức trong danh mục. Tên và nhãn hiệu của họ thuộc về chủ sở hữu. Chúng tôi chỉ cài đặt giúp.',
      },
      {
        h: 'Mã nguồn và xác minh',
        p: 'Mã nguồn của trình cài đặt AiBOX không còn công khai. Những gì vẫn công khai là những thứ bạn cần để xác minh nó: dữ liệu danh mục ứng dụng và mã nguồn trang web này (aibox-registry, aibox-site), cùng mã kiểm tra SHA-256 của từng bản phát hành — hiển thị trên trang tải về và được kiểm tra tự động trước khi ứng dụng cài bất cứ thứ gì.',
      },
    ],
    contactH: 'Liên hệ',
    contact: 'Câu hỏi, hợp tác hoặc báo chí: hi@aibox.im. Báo lỗi nhanh nhất là báo cáo một cú nhấp trong ứng dụng; email cũng đến cùng hộp thư đó.',
    github: 'Tổ chức GitHub',
  },
};

export default part;
