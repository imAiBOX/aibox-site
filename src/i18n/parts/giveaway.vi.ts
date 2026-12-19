// 内容页片段：giveaway · vi
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "Phát mã kích hoạt miễn phí",
  "lede": "Mỗi đợt mở ra một số lượng mã kích hoạt giới hạn. Vượt qua xác minh con người, nhấn một lần — chỉ người nhận được mới thấy mã. Ai nhanh người đó thắng.",
  "status": {
    "loading": "Đang kiểm tra đợt phát…",
    "none": "Hiện không có đợt phát nào. Hãy quay lại sau.",
    "scheduled": "Đợt tiếp theo bắt đầu sau",
    "active": "Đợt phát đang mở — ai nhanh người đó thắng",
    "paused": "Đợt phát tạm dừng — hãy quay lại sau",
    "ended": "Đợt phát này đã kết thúc",
    "soldOut": "Tất cả mã của đợt này đã được nhận hết",
    "unavailable": "Dịch vụ phát mã tạm thời không khả dụng. Hãy tải lại sau giây lát.",
    "turnstileMissing": "Xác minh con người chưa được cấu hình nên tạm đóng nhận mã.",
    "turnstileLoading": "Đang tải xác minh con người…"
  },
  "labels": {
    "masked": "Mã chỉ hiện cho người nhận — không ai khác thấy được",
    "maskedHint": "Một cú nhấn nhận một mã. Ai nhanh người đó thắng.",
    "remaining": "Còn lại",
    "claimed": "Đã nhận",
    "activated": "Đã kích hoạt",
    "unit": "mã",
    "dailyRule": "{{daily}} mã mỗi ngày · {{days}} ngày",
    "nextDrop": "Đợt tiếp theo: {{time}}",
    "startsAt": "Đợt đầu tiên: {{time}}",
    "latestClaimed": "Mã gần nhất: đã nhận — chờ kích hoạt trong AiBOX",
    "latestActivated": "Mã gần nhất: đã kích hoạt ✓",
    "latestNone": "Chưa ai nhận mã — hãy là người đầu tiên",
    "verified": "Đã xác minh",
    "verifying": "Đang xác minh…",
    "turnstileHint": "Xác minh con người nhanh để chặn bot. Chỉ mất một giây.",
    "beforeStart": "Đợt phát chưa bắt đầu. Đang đếm ngược.",
    "liveNow": "Đang mở — nhấn để nhận",
    "waitNext": "Đợt tiếp theo sau"
  },
  "timezones": {
    "label": "Múi giờ hiển thị",
    "hint": "Đơn vị tổ chức đặt theo giờ Bắc Kinh; mọi thời gian trên trang này được quy đổi sang múi giờ bạn chọn (mặc định UTC).",
    "utc": "UTC",
    "beijing": "Bắc Kinh",
    "tokyo": "Tokyo",
    "london": "Luân Đôn",
    "berlin": "Berlin",
    "newYork": "New York",
    "losAngeles": "Los Angeles",
    "sydney": "Sydney"
  },
  "claim": {
    "badge": "Bạn đã nhận được!",
    "button": "Nhận một mã kích hoạt",
    "busy": "Đang nhận…",
    "codeLabel": "Mã kích hoạt của bạn",
    "codeHint": "Chỉ hiển thị cho bạn và chỉ một lần trên màn hình này. Hãy sao chép ngay — rời trang hoặc tải lại sẽ không hiện lại.",
    "copy": "Sao chép mã",
    "copied": "Đã sao chép",
    "stepsH": "Kích hoạt trong ba bước",
    "steps": [
      "Mở AiBOX → Cài đặt → Kích hoạt.",
      "Dán mã kích hoạt 8 ký tự này vào ô nhập.",
      "Nhấn Kích hoạt. Máy này được mở khóa; hãy giữ mã để khôi phục sau này."
    ],
    "warning": "Đừng chia sẻ mã này. Một mã chỉ mở khóa một máy — nếu người khác dùng trước, bạn sẽ không dùng được nữa."
  },
  "errors": {
    "turnstile-failed": "Chưa vượt qua xác minh con người. Hãy hoàn tất lại rồi thử tiếp.",
    "rate-limited": "Mạng của bạn thử quá nhiều lần. Hãy đợi {{minutes}} phút rồi thử lại.",
    "session-required": "Phiên trang đã hết hạn. Hãy tải lại trang và xác minh lại.",
    "already-claimed": "Bạn đã nhận một mã trong đợt này rồi. Hãy nhường lượt sau cho người khác!",
    "ip-limit": "Mạng này đã đạt giới hạn nhận mã của đợt này.",
    "daily-empty": "Suất hôm nay vừa hết. Hãy quay lại vào giờ phát tiếp theo.",
    "sold-out": "Tất cả mã của đợt này đã được nhận.",
    "not-started": "Đợt phát chưa bắt đầu.",
    "paused": "Đợt phát đang tạm dừng.",
    "ended": "Đợt phát này đã kết thúc.",
    "no-campaign": "Hiện không có đợt phát nào.",
    "bad-request": "Yêu cầu không thành công. Hãy tải lại trang và thử lại.",
    "unavailable": "Dịch vụ phát mã tạm thời không khả dụng. Hãy thử lại sau giây lát.",
    "generic": "Đã xảy ra sự cố. Hãy tải lại trang và thử lại."
  },
  "rulesH": "Cách thức hoạt động",
  "rules": [
    "Mỗi ngày suất của ngày đó được mở đúng giờ đã định (hiển thị theo múi giờ đã chọn; mặc định UTC). Mã chưa nhận vẫn tiếp tục nhận được cho đến khi hết.",
    "Vượt qua xác minh con người rồi nhấn “Nhận một mã kích hoạt”. Chỉ người nhận mới thấy mã.",
    "Một mã mở khóa một máy — nhập vào AiBOX → Cài đặt → Kích hoạt.",
    "Mã miễn phí là mã kích hoạt AiBOX thông thường trong lô riêng; không ảnh hưởng đến mã mua hoặc phát thông thường."
  ],
  "footerNote": "Một mã cho một máy. Mã miễn phí là mã AiBOX thông thường trong lô riêng, không ảnh hưởng đến mã mua. Đơn vị tổ chức đặt theo giờ Bắc Kinh; trang này quy đổi mọi thời gian sang múi giờ bạn chọn (mặc định UTC).",
  "back": "Quay lại trang chủ"
},
};
export default part;
