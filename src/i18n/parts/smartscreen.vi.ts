// 内容页片段：smartscreen · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Cảnh báo SmartScreen của Windows — phải làm gì',
    lede:
      'Mở bất kỳ tệp nào vừa tải về lần đầu cũng gặp cảnh báo này. Đây không phải cảnh báo virus về AiBOX. Bốn lần nhấp là vào được.',
    intro: 'Khi nào cảnh báo xuất hiện?',
    introBody:
      'Chỉ lần đầu bạn mở một tệp tải từ internet. Windows chưa từng thấy tệp này, nên hỏi bạn kiểm tra lại một lần.',
    stepsH: 'Bốn bước',
    steps: [
      {
        t: 'Nhấp «Thông tin thêm»',
        d: 'Màn hình xanh «Windows đã bảo vệ PC của bạn» giấu các nút đi. «Thông tin thêm» sẽ hiện chúng ra.',
      },
      { t: 'Nhấp «Vẫn chạy»', d: 'Nút này ở cuối hộp thoại, cạnh «Không chạy». Ta cần «Vẫn chạy».' },
      { t: 'Xác nhận nếu được hỏi', d: 'Có thể hiện hộp Kiểm soát tài khoản người dùng. Chọn «Có».' },
      { t: 'Xong', d: 'AiBOX mở ra. Với tệp này, hộp thoại đó sẽ không hiện lại.' },
    ],
    shaH: 'Cách kiểm tra tệp là hàng thật',
    shaBody:
      'Mỗi tệp phát hành đều có mã kiểm tra SHA-256, ghi trên trang tải về và trên trang GitHub Releases. Hãy so với tệp bạn đã tải — nếu khác nhau thì đừng chạy. AiBOX cũng tự kiểm tra mỗi lần tải trước khi cài.',
    shaCta: 'Mở trang tải về',
    noteH: 'Vì sao lại có cảnh báo này?',
    noteBody:
      'Hiện AiBOX là app di động (portable) chưa ký số — chứng chỉ ký mã tốn tiền, mà chúng tôi muốn dồn tiền cho chính công cụ. Khi đủ người dùng, chúng tôi sẽ mua chứng chỉ và hộp thoại này biến mất. Trước đó, mã kiểm tra ở trên là bằng chứng của bạn.',
    safetyH: 'Một nguyên tắc, luôn luôn',
    safetyBody:
      'Đừng bao giờ gửi khóa API của bạn cho bất kỳ ai. AiBOX chỉ hỏi khóa để ghi vào tệp cấu hình của app, trên chính máy bạn.',
    back: 'Về trang chủ',
  },
};
export default part;
