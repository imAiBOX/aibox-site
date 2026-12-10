// 内容页片段：privacy · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Quyền riêng tư',
    lede: 'Nói ngắn: những con số đếm ẩn danh về lượt xem, lượt tải và lượt cài, cộng một bản ghi dùng ẩn danh mà bạn có thể tắt. Không cookie, không dữ liệu nhận ra bạn, và chúng tôi không bao giờ chạm vào tệp của bạn.',
    blocks: [
      {
        h: 'Trang web này',
        p: 'Các trang do Cloudflare phục vụ. Chúng tôi không đặt cookie theo dõi hay mã nhận diện khách truy cập lâu dài. Bộ đếm lượt xem và lượt nhấp nút tải là ẩn danh (xem bên dưới). Nút tải mở GitHub, nơi phục vụ các tệp đó theo chính sách riêng tư của họ; bản sao tùy chọn “lưu tại đây” trên trang tải do Cloudflare Pages phục vụ trực tiếp từ aibox.im, nên cả hai đường đều không đi qua một lần chuyển hướng có thể ghi lại bạn. Cloudflare có thể xử lý nhật ký yêu cầu thông thường cho vận hành và bảo mật của họ.',
      },
      {
        h: 'Bộ đếm ẩn danh (lượt xem, lượt tải, lượt cài)',
        p: 'Trang của mỗi app hiển thị bộ đếm lượt xem và lượt tải, và app AiBOX trên máy tính gửi một sự kiện cài đặt khi cài thành công. Việc đếm là ẩn danh: mỗi sự kiện chỉ lưu id của app và loại sự kiện (“xem”, “tải” hoặc “cài”) — không địa chỉ IP, không trình duyệt, không cookie, không thời điểm, không mã nhận diện thiết bị hay người. Sự kiện được gộp thành tổng số nguyên theo từng app trong bộ nhớ và chỉ ghi xuống tối đa mỗi 100 sự kiện hoặc mỗi 5 phút (có hạn mức ghi mỗi ngày); chúng tôi chỉ giữ tổng số, không bao giờ giữ từng sự kiện, và chỉ giữ trong lúc bộ đếm còn hiển thị. Thông báo và quảng cáo trên màn hình chính cũng được đếm theo cách đó: chúng tôi chỉ lưu số lần một nội dung được hiển thị và được bấm — không lưu ai đã xem.',
      },
      {
        h: 'Bản ghi dùng ẩn danh',
        p: 'App AiBOX trên máy tính gửi một bản ghi dùng ẩn danh ngắn. Những gì chúng tôi thu: phiên bản app, hệ điều hành và phiên bản, loại vi xử lý, mẫu thiết bị, tên vi xử lý và card đồ họa, phiên bản trình điều khiển đồ họa, số nhân vi xử lý, dung lượng bộ nhớ và ổ đĩa, chỗ trống trên ổ đĩa, độ phân giải màn hình, ngôn ngữ giao diện, những app bạn đã cài bằng AiBOX, loại sự kiện (cài, khởi động, tín hiệu mỗi ngày, gỡ cài đặt) và một id cài đặt ngẫu nhiên tạo trên máy bạn. Những gì chúng tôi không bao giờ thu: số sê-ri, tên máy tính hay host, tên người dùng hay tài khoản, tên hay nội dung tệp, ảnh chụp màn hình, phím gõ, dấu vân tay trình duyệt và địa chỉ IP — địa chỉ IP không bao giờ được lưu. Về khu vực, chúng tôi giữ đúng một thông tin: quốc gia nơi thiết bị của bạn đang ở, tức mã quốc gia hai chữ cái mà Cloudflare gửi cho chúng tôi lúc nhận yêu cầu — chỉ mã đó và số lần, không có địa chỉ IP, không có vị trí cấp thành phố hay đường phố. Bản ghi chỉ gắn với id ngẫu nhiên đó, và bạn có thể tạo lại trong Cài đặt; tạo lại là cắt ngay liên hệ với mọi thứ đã gửi trước đó.',
      },
      {
        h: 'Tắt bản ghi',
        p: 'Cài đặt → Quyền riêng tư → Thống kê dùng ẩn danh. Tắt là việc gửi dừng ngay — app vẫn chạy y như cũ và không có gì được giữ lại để gửi sau. Những tổng số đã đến chỉ là con số, không thể truy ngược ra một người, nên vẫn nằm trong phần tổng hợp.',
      },
      {
        h: 'Khóa API của bạn',
        a: '',
        p: 'Khóa của bạn chỉ được ghi vào tệp cấu hình của app đích, trên chính máy bạn. Nó không bao giờ đến chỗ chúng tôi — chúng tôi không chạy dịch vụ nào có thể nhận nó, và cũng không muốn nhận.',
      },
      {
        h: 'Trang tải',
        p: 'Phiên bản và checksum hiện trên trang tải được lấy ẩn danh từ API công khai của GitHub, có bộ nhớ đệm cục bộ 5 phút. GitHub thấy một yêu cầu API công khai bình thường; chúng tôi không thấy gì.',
      },
      {
        h: 'Nhật ký và chẩn đoán',
        p: 'Nhật ký của app ở lại trên máy bạn. Khi xuất bản chẩn đoán, chính bạn quyết định gửi tệp đó; thông tin bí mật được xóa trước khi ghi tệp.',
      },
      {
        h: 'Giới hạn thành thật',
        p: 'Cloudflare giữ nhật ký máy chủ thông thường (địa chỉ IP, trang được yêu cầu) cho vận hành và bảo mật của họ. Chúng tôi không dùng chúng để lập hồ sơ và không chia sẻ với nhà quảng cáo. Nếu điều đó thay đổi, trang này sẽ nói trước.',
      },
    ],
    contactH: 'Câu hỏi về trang này',
    contact: 'Gửi email tới hi@aibox.im — chúng tôi trả lời bằng lời lẽ dễ hiểu.',
  },
};

export default part;
