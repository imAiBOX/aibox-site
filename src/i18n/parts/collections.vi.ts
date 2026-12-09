// 内容页片段：collections · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'Công cụ viết code với AI',
      lede: 'Bảy cách để AI viết code cùng bạn. Chọn cách hợp với cách bạn làm việc.',
      sourceNote: 'Mọi công cụ bên dưới đều được AiBOX cài đặt, trên Windows lẫn macOS, với bản tải về đã được kiểm tra.',
      pickTitle: 'Chọn cái nào?',
      viewGuide: 'Đọc hướng dẫn',
      backToCatalog: 'Về danh mục ứng dụng đầy đủ',
      groups: [
        {
          title: 'Tiện ích cho trình soạn thảo bạn đang dùng',
          note: 'Bạn giữ nguyên trình soạn thảo; AI dọn vào ở trong đó.',
          items: {
            cline: {
              when: 'Bạn sống trong VS Code và muốn một tác nhân cẩn thận',
              detail: 'Sửa tệp, chạy lệnh và tra web, nhưng hỏi bạn trước mỗi bước.',
            },
            continue: {
              when: 'Bạn muốn vừa gợi ý điền sẵn vừa trò chuyện',
              detail: 'Tiện ích cho VS Code và JetBrains: sửa qua trò chuyện, gợi ý điền sẵn, thay đổi nhiều tệp cùng lúc.',
            },
          },
        },
        {
          title: 'Terminal và trình soạn thảo của riêng chúng',
          note: 'Chúng mang theo không gian làm việc riêng thay vì cắm vào của bạn.',
          items: {
            aider: {
              when: 'Bạn sống trong terminal và git',
              detail: 'Viết code cùng bạn ngay trong shell và commit luôn khi làm. Chạy được với mọi mô hình lớn.',
            },
            zed: {
              when: 'Bạn muốn trình soạn thảo nhanh, có AI sẵn',
              detail: 'Trình soạn thảo gốc viết bằng Rust, mở ra là chạy ngay, có bảng tác nhân và gắn được tác nhân bên ngoài.',
            },
            codex: {
              when: 'Bạn muốn tác nhân viết code của OpenAI',
              detail: 'Một tệp chạy được, tự lo mọi thứ: giao việc vào, nó sửa code và chạy lệnh.',
            },
            opencode: {
              when: 'Bạn muốn cả ứng dụng desktop và TUI trong terminal',
              detail: 'Giấy phép MIT; chạy với OpenRouter, Anthropic hoặc một mô hình trên máy.',
            },
            pi: {
              when: 'Bạn muốn bộ đồ nghề tác nhân để tự uốn theo ý mình',
              detail: 'Giao diện mô hình thống nhất, vòng lặp tác nhân, TUI và CLI viết code, gói gọn trong một, không cần Node.',
            },
          },
        },
      ],
      ctaH: 'Muốn cài đặt một cái?',
      cta: 'Tải AiBOX',
    },
    chatClients: {
      title: 'Trò chuyện với AI: chọn ứng dụng nào?',
      lede: 'Sáu ứng dụng trò chuyện khác nhau hoàn toàn. Chọn theo việc bạn thật sự muốn làm với chúng.',
      sourceNote: 'Mọi công cụ bên dưới đều được AiBOX cài đặt, trên Windows lẫn macOS, với bản tải về đã được kiểm tra.',
      pickTitle: 'Chọn cái nào?',
      viewGuide: 'Đọc hướng dẫn',
      backToCatalog: 'Về danh mục ứng dụng đầy đủ',
      groups: [
        {
          title: 'Trò chuyện hằng ngày',
          note: 'Cửa sổ trò chuyện đơn giản; đổi nhà cung cấp mô hình lúc nào cũng được.',
          items: {
            chatbox: {
              when: 'Bạn muốn một cửa sổ trò chuyện nhỏ và gọn',
              detail: 'Nhẹ và đơn giản: bạn tự mang khóa, và cuộc trò chuyện ở lại trên máy bạn.',
            },
            'cherry-studio': {
              when: 'Bạn muốn một không gian làm việc chỉn chu trên desktop',
              detail: 'Trò chuyện, hỗ trợ viết code và dịch trong một ứng dụng, nối nhiều nhà cung cấp cùng lúc.',
            },
          },
        },
        {
          title: 'Không gian làm việc đầy đủ',
          note: 'Không chỉ trò chuyện: tài liệu của bạn, nhiều tác nhân cùng lúc, ghi nhớ và công cụ MCP.',
          items: {
            lobechat: {
              when: 'Bạn muốn nhiều tính năng nhất trong một ứng dụng',
              detail: 'Năm nhà cung cấp đám mây và Ollama trên máy, kèm trò chuyện nhiều tác nhân, ghi nhớ và công cụ MCP.',
            },
            jan: {
              when: 'Bạn muốn nó vẫn chạy khi không có mạng',
              detail: 'Không gian làm việc ưu tiên ngoại tuyến: trò chuyện, tài liệu và trợ lý đều ở trên máy bạn.',
            },
            'anything-llm': {
              when: 'Bạn muốn hỏi về chính tệp của mình',
              detail: 'Thả tài liệu vào, chúng thành kho kiến thức riêng; câu trả lời có ghi nguồn.',
            },
          },
        },
        {
          title: 'Nhập vai',
          note: 'Trò chuyện do nhân vật dẫn dắt, một việc khác với hỏi gì đáp nấy.',
          items: {
            sillytavern: {
              when: 'Bạn muốn câu chuyện do nhân vật dẫn dắt',
              detail: 'Chạy ngay trong trình duyệt trên máy bạn. Cần cài đặt Git và Node.js 18+ trước, bước chuẩn bị duy nhất ở đây.',
            },
          },
        },
      ],
      ctaH: 'Muốn cài đặt một cái?',
      cta: 'Tải AiBOX',
    },
    localModels: {
      title: 'Chạy mô hình AI trên chính máy của bạn',
      lede: 'Không khóa API, không hóa đơn hằng tháng, dữ liệu không rời khỏi máy bạn: chọn một bộ máy chạy, rồi chọn ứng dụng nói chuyện với nó.',
      sourceNote: 'Mọi công cụ bên dưới đều được AiBOX cài đặt, trên Windows lẫn macOS, với bản tải về đã được kiểm tra.',
      pickTitle: 'Chúng khớp với nhau thế nào',
      viewGuide: 'Đọc hướng dẫn',
      backToCatalog: 'Về danh mục ứng dụng đầy đủ',
      groups: [
        {
          title: 'Bước 1 — bộ máy chạy mô hình',
          note: 'Cài một cái trước. Nó tải dữ liệu mô hình về và chạy trên máy bạn.',
          items: {
            ollama: {
              when: 'Bạn muốn đường dễ nhất và nhiều lựa chọn mô hình nhất',
              detail: 'Một lệnh chạy hàng nghìn mô hình mở (Llama, Qwen, Gemma…). Cũng là nền cho các công cụ ảnh và video.',
            },
            gpt4all: {
              when: 'Bạn muốn ứng dụng desktop với giao diện dễ chịu',
              detail: 'Ứng dụng ngoại tuyến của Nomic: trò chuyện và dựng thư viện tài liệu trên máy, không gọi API chút nào.',
            },
            llamafile: {
              when: 'Bạn muốn chiếm ít chỗ nhất',
              detail: 'Bộ chạy một tệp của Mozilla: một tệp chạy được cộng một tệp GGUF là thành máy chủ trò chuyện đầy đủ.',
            },
          },
        },
        {
          title: 'Bước 2 — ứng dụng nối vào bộ máy đó',
          note: 'Chúng nói chuyện với bộ máy trên máy (Ollama) thay vì API đám mây trả tiền.',
          items: {
            chatbox: {
              when: 'Bạn muốn cửa sổ trò chuyện gọn gàng',
              detail: 'Ứng dụng trò chuyện trên desktop, nối được với mô hình Ollama trên máy và với nhà cung cấp đám mây.',
            },
            'cherry-studio': {
              when: 'Bạn muốn nhiều nhà cung cấp ở một chỗ',
              detail: 'Ứng dụng desktop dùng nhiều mô hình: API đám mây và mô hình trên máy, đặt cạnh nhau.',
            },
            lobechat: {
              when: 'Bạn muốn một bản trò chuyện web tự chạy',
              detail: 'Giao diện trò chuyện mã nguồn mở, chạy được trên máy bạn hoặc trên máy chủ.',
            },
          },
        },
      ],
      ctaH: 'Muốn cài đặt một cái?',
      cta: 'Tải AiBOX',
    },
  },
};
export default part;
