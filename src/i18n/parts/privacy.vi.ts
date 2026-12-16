// 内容页片段：privacy · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Quyền riêng tư',
    lede: 'Không tài khoản, không cookie theo dõi, không dựng hồ sơ về bạn — và khóa API của bạn không bao giờ rời khỏi máy bạn.',
    blocks: [
      {
        h: 'Trang web này',
        p: 'Các trang do Cloudflare phục vụ. Chúng tôi không đặt cookie theo dõi hay mã nhận diện khách truy cập lâu dài. Nút tải mở thẳng GitHub, nơi cung cấp các tệp đó theo chính sách riêng tư của họ; bản sao tùy chọn "lưu trữ tại đây" trên trang tải do Cloudflare Pages phục vụ trực tiếp từ aibox.im — cả hai đường đều không đi qua một lần chuyển hướng nào có thể ghi lại bạn. Cloudflare có thể xử lý nhật ký yêu cầu thông thường cho vận hành và bảo mật.',
      },
      {
        h: 'Khóa API của bạn',
        a: '',
        p: 'Khóa chỉ được ghi vào tệp cấu hình của ứng dụng đích trên chính máy bạn. Nó không bao giờ đến chỗ chúng tôi — chúng tôi không có dịch vụ nào nhận được nó, và cũng không muốn có.',
      },
      {
        h: 'Trang tải',
        p: 'Phiên bản và mã kiểm tra trên trang tải được lấy từ API công khai của GitHub qua một dịch vụ trung chuyển nhỏ của chúng tôi, dịch vụ này lưu đệm vài phút và không ghi lại ai đã hỏi. GitHub chỉ thấy một yêu cầu công khai bình thường; phía chúng tôi cũng không giữ bản ghi nào về khách truy cập.',
      },
      {
        h: 'Nhật ký và chẩn đoán',
        p: 'Nhật ký ứng dụng ở lại trên máy bạn. Khi AiBOX báo lỗi, nút “gửi báo lỗi” gửi đi một báo cáo do chính bạn chọn gửi; xuất chẩn đoán cũng vậy — thông tin nhạy cảm được lọc sạch trước khi bất cứ thứ gì được ghi ra hoặc gửi đi. Không có gì tự động rời khỏi máy.',
      },
      {
        h: 'Giới hạn thành thật',
        p: 'Cloudflare giữ nhật ký máy chủ thông thường (địa chỉ IP, trang được yêu cầu) cho vận hành và bảo mật của họ. Chúng tôi không dùng chúng để dựng hồ sơ người dùng và không chia sẻ cho nhà quảng cáo. Nếu điều đó thay đổi, trang này sẽ nói trước.',
      },
    ],
    contactH: 'Thắc mắc về trang này',
    contact: 'Gửi email tới hi@aibox.im — chúng tôi trả lời bằng lời lẽ dễ hiểu.',
  },
};

export default part;
