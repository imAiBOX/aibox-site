// 内容页片段：openclaw · Tiếng Việt（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'Hướng dẫn ứng dụng',
      lede: 'OpenClaw nối các mô hình lớn vào chỗ bạn trò chuyện: Telegram, WhatsApp và nhiều nơi khác. AiBOX cài đặt và điền khóa cho bạn.',
      cta: 'Tải AiBOX',
      jumpReq: 'Yêu cầu hệ thống',
      jumpConfig: 'Thiết lập khóa',
      back: 'Về danh mục ứng dụng',
      alt: 'Biểu tượng tôm hùm của OpenClaw',
    },
    requirements: {
      heading: 'Yêu cầu hệ thống',
      nodeH: 'Node.js (bộ máy mà OpenClaw chạy trên đó)',
      rec: 'Nên dùng',
      ok: 'Dùng được',
      bad: 'OpenClaw không hỗ trợ',
      nodeNote: 'Node của bạn quá cũ? AiBOX cài một bản mới được hỗ trợ bên cạnh và không đụng đến Node bạn đang có.',
      osH: 'Hệ điều hành',
      placeholder: 'sắp có · chưa lấy được danh mục ứng dụng',
    },
    install: {
      heading: 'Cài trong ba bước',
      steps: [
        {
          t: 'Cài AiBOX',
          d: 'Một tệp portable duy nhất cho Windows và macOS. Nháy đúp là chạy — không cần trình cài, không cần quyền quản trị.',
          cta: 'Đi tới trang tải',
        },
        { t: 'Chọn OpenClaw', d: 'AiBOX xem máy bạn đã có gì, rồi cài phần còn thiếu — theo thứ tự, tự động.', cta: '' },
        { t: 'Làm theo hướng dẫn', d: 'Trình hướng dẫn điền khóa API, ghi tệp cấu hình và gửi một tin nhắn thử thật. Bạn chỉ cần nhấp.', cta: '' },
      ],
      done: 'Cài xong nghĩa là chạy được.',
    },
    config: {
      heading: 'Thiết lập khóa API — {count} cách',
      lede: 'Khóa API (một mật khẩu dài để chứng minh yêu cầu thật sự đến từ bạn) giúp OpenClaw nói chuyện với nhà cung cấp mô hình. Chọn cách hợp với bạn.',
      autoNote: 'Nếu cài qua AiBOX, bước này diễn ra tự động. Trang này dành cho người muốn tự làm bằng tay.',
      safetyH: 'Ba quy tắc cho khóa của bạn',
      safety: [
        'Không gửi cho ai — bộ phận hỗ trợ cũng không bao giờ cần khóa của bạn.',
        'Che khóa lại khi chụp màn hình và trong trò chuyện.',
        'Nếu lộ, hãy thu hồi trong trang quản lý của nhà cung cấp rồi tạo khóa mới.',
      ],
      writeH: 'Khóa được ghi ở đâu',
      writeNote: 'Trong tệp cấu hình riêng của OpenClaw, nằm trong thư mục người dùng của bạn. AiBOX sao lưu trước khi ghi và giữ nguyên các thiết lập khác của bạn.',
      getKeyH: 'Cách lấy khóa',
      sharedWith: 'Cùng một khóa dùng được cho {count} ứng dụng khác ở đây.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Nên dùng',
          rebate: 'Công bố tiếp thị liên kết: nếu bạn đăng ký qua đường dẫn của chúng tôi, chúng tôi có thể nhận hoa hồng — số tiền bạn trả không hề thay đổi.',
          why: 'Một khóa cho mọi mô hình, và nhận được thẻ bằng nhân dân tệ. Lựa chọn mặc định cho người mới.',
          steps: ['Mở openrouter.ai/keys và đăng nhập.', 'Nạp một ít tiền — thẻ bằng nhân dân tệ được chấp nhận.', 'Bấm “Create Key” rồi sao chép chuỗi hiện ra.'],
          keyHint: 'Bắt đầu bằng sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'API chính thức của Claude — đường đi thẳng từ hãng làm ra nó.',
          steps: ['Mở console.anthropic.com rồi đăng ký hoặc đăng nhập.', 'Thêm tín dụng trong Cài đặt → Billing.', 'Mở Cài đặt → Keys và bấm “Create Key”.'],
          keyHint: 'Bắt đầu bằng sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'API chính thức của OpenAI cho các mô hình GPT.',
          steps: ['Mở platform.openai.com rồi đăng ký hoặc đăng nhập.', 'Thêm tín dụng — cần có thẻ thanh toán.', 'Mở API keys và bấm “Create new secret key”.'],
          keyHint: 'Bắt đầu bằng sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Chỉ cần một tài khoản Google, và có hạn mức miễn phí để thử.',
          steps: ['Mở aistudio.google.com và đăng nhập bằng tài khoản Google của bạn.', 'Bấm “Create API key”.', 'Sao chép chuỗi hiện ra.'],
          keyHint: 'Bắt đầu bằng AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Gói đăng ký Claude',
          tag: '',
          rebate: '',
          why: 'Bạn đã trả tiền cho Claude? Dùng lại gói đăng ký — không phải sao chép khóa, chỉ cần đăng nhập.',
          steps: ['Chọn cách đăng nhập Claude trong trình hướng dẫn.', 'Đăng nhập bằng tài khoản Claude của bạn và đồng ý cho truy cập.', 'Xong — hạn mức gói của bạn được dùng, không phải mua thêm gì.'],
          keyHint: 'Không cần khóa — bạn đăng nhập là được',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Ollama trên máy',
          tag: '',
          rebate: '',
          why: 'Chạy hoàn toàn ngoại tuyến và miễn phí trên chính máy bạn. Cần 8GB bộ nhớ trở lên, và tải mô hình mất một lúc.',
          steps: ['Cài Ollama từ ollama.com/download.', 'Tải một mô hình nhỏ (trình hướng dẫn sẽ gợi ý một cái).', 'Trỏ OpenClaw tới địa chỉ nội bộ http://127.0.0.1:11434.'],
          keyHint: 'Không cần khóa',
          note: 'AiBOX chưa hỗ trợ cách này — hiện tại bạn hãy tự thiết lập bằng tay.',
        },
      ],
      tokensHubsPath: {
        tag: 'Nên dùng',
        why: 'Một khóa cho 49 mô hình — Claude, GPT, Gemini và nhiều mô hình khác. Đây là dịch vụ trung chuyển tương thích cả OpenAI lẫn Anthropic, chạy theo tín dụng, nạp bằng USDT, WeChat hoặc Alipay.',
        steps: [
          'Đăng ký hoặc đăng nhập tại tokenshubs.com/login.',
          'Nạp tiền ở trang Recharge — nhận USDT (TRC20), WeChat và Alipay.',
          'Mở trang API keys, bấm “New key” và sao chép chuỗi bắt đầu bằng sk-TH-.',
        ],
        keyHint: 'Bắt đầu bằng sk-TH-…',
      },
    },
    faq: {
      heading: 'Câu hỏi thường gặp',
      items: [
        {
          q: 'Tôi có phải gõ lệnh không?',
          a: 'Không. AiBOX chỉ toàn nút và cú nhấp: chọn OpenClaw, làm theo hướng dẫn, dán khóa khi được hỏi. Bạn không bao giờ phải mở terminal.',
        },
        {
          q: 'OpenClaw có miễn phí không?',
          a: 'Bản thân OpenClaw miễn phí và mã nguồn mở — bạn cũng có thể tự cài. Cài qua AiBOX thì vẫn cần một mã kích hoạt của AiBOX, vì mã đó là thứ mở khóa trình cài đặt.',
        },
        {
          q: 'Khóa API của tôi được lưu ở đâu?',
          a: 'Trong tệp cấu hình riêng của OpenClaw trên máy bạn (~/.config/openclaw/openclaw.json5). Khóa không đi qua chúng tôi — chúng tôi không chạy máy chủ nào có thể nhìn thấy nó.',
        },
        {
          q: 'Node.js của tôi cũ quá — AiBOX có làm thay đổi hệ thống không?',
          a: 'AiBOX cài một bản Node mới được hỗ trợ bên cạnh bản của bạn. Node bạn đang có vẫn giữ nguyên.',
        },
        {
          q: 'Có chạy trên macOS không?',
          a: 'OpenClaw chạy trên Windows và macOS, AiBOX cũng vậy. Chọn hệ điều hành của bạn ở trang tải — tệp cho macOS cần macOS 12 trở lên.',
          link: { href: '/download/', label: 'Tới trang tải' },
        },
        {
          q: 'Windows báo “nhà phát hành không xác định” — có sao không?',
          a: 'Đó là SmartScreen làm đúng việc của nó với ứng dụng chưa ký: Windows chỉ là chưa từng thấy tệp này. Bốn cú nhấp là bạn đi tiếp được.',
          link: { href: '/guides/smartscreen/', label: 'Mở hướng dẫn SmartScreen' },
        },
      ],
    },
    changelog: {
      heading: 'Phiên bản và cập nhật',
      versionH: 'Phiên bản hiện tại',
      updatedH: 'Dữ liệu danh mục cập nhật',
      upstreamH: 'Dự án gốc',
      dailyNote: 'Phiên bản và mã kiểm tra được tự động xác minh lại mỗi 6 giờ — khi dự án gốc phát hành bản mới, trang này cũng cập nhật theo.',
      releases: 'Bản phát hành gốc',
      unknown: 'không có',
    },
    feedback: {
      heading: 'Có gì đó không ổn?',
      body: 'Một bước bị hỏng, một thông báo lỗi, một lỗi chính tả — hãy vào trang góp ý hoặc gửi email, sẽ có người đọc.',
      cta: 'Mở trang góp ý',
    },
  },
};
export default part;
