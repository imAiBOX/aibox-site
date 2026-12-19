// 内容页译文（download / faq / apps / landing / chrome）——Tiếng Việt
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.vi.ts';
import part1 from './parts/privacy.vi.ts';
import part2 from './parts/docs.vi.ts';
import part3 from './parts/feedback.vi.ts';
import part4 from './parts/smartscreen.vi.ts';
import part5 from './parts/gatekeeper.vi.ts';
import part6 from './parts/netcheck.vi.ts';
import part7 from './parts/openclaw.vi.ts';
import part9 from './parts/giveaway.vi.ts';
import part8 from './parts/collections.vi.ts';

const dict: PagesPartial = {
  download: {
    title: 'Tải AiBOX',
    lede: 'Một tệp duy nhất. Nhấp đúp là chạy — không phải cài đặt, không cần quyền quản trị, không thay đổi gì trên hệ thống của bạn. Lần chạy đầu tiên sẽ hỏi một mã kích hoạt: một mã mở khoá một máy, và bạn có thể xin mã ở trang góp ý.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64-bit · chạy trực tiếp',
      cta: 'Tải cho Windows',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · chạy trực tiếp',
      cta: 'Tải cho macOS',
      help: 'macOS không mở ứng dụng? Xem hướng dẫn Gatekeeper',
    },
    release: {
      heading: 'Bản phát hành này',
      version: 'Phiên bản',
      file: 'Tệp',
      size: 'Dung lượng',
      sha: 'SHA-256',
      published: 'Phát hành ngày',
      copy: 'Sao chép',
      copied: 'Đã sao chép',
      checking: 'Đang lấy bản mới nhất…',
      live: 'trực tiếp · GitHub API',
      cached: 'bộ nhớ đệm · 5 phút',
      snapshot: 'ảnh chụp lúc dựng trang',
      unavailable: 'Hiện chưa lấy được thông tin phiên bản — nút ở trên vẫn dùng bình thường.',
      allReleases: 'Tất cả bản phát hành trên GitHub',
      shaNote: 'Đối chiếu với tệp bạn đã tải. Hai mã phải giống hệt nhau — nếu không, đừng chạy tệp đó.',
    },
    gatekeeper: {
      heading: 'macOS không mở được ứng dụng?',
      body: 'Đây là Gatekeeper đang kiểm tra ứng dụng chưa được Apple công chứng. Chỉ vài cú nhấp là mở được, không cần dòng lệnh.',
      cta: 'Xem các bước',
    },
    smartscreen: {
      heading: 'Windows báo “nhà phát hành không xác định”?',
      body: 'Lần đầu chạy một tệp tải về, Windows sẽ nhắc bạn xác nhận lại một lần. Đó không phải cảnh báo virus về AiBOX. Bốn cú nhấp là xong.',
      cta: 'Xem hướng dẫn từng bước',
    },
    integrity: {
      heading: 'Cách biết tệp là thật',
      body: 'Mỗi tệp phát hành đều có mã kiểm tra SHA-256 công khai, hiển thị ở trên. AiBOX cũng đối chiếu mọi bản tải về với bản kê trong ứng dụng trước khi cài.',
    },
    sources: {
      heading: 'Ba nơi để tải về, chọn chỗ nào cũng được',
      lede: 'Cả ba nơi đều cùng một tệp, cùng một SHA-256. Cứ thử GitHub trước; nếu chậm hoặc không mở được thì chọn một trong hai nơi còn lại.',
      default: 'Mặc định',
      github: 'GitHub',
      githubNote: 'Mặc định: lấy trực tiếp từ trang GitHub Releases công khai của chúng tôi.',
      zenodo: 'Zenodo',
      zenodoNote: 'Kho lưu trữ khoa học mở, giữ một bản sao có DOI vĩnh viễn.',
      official: 'aibox.im',
      officialNote: 'Máy chủ của chúng tôi — bản sao lưu đặt ngay trên trang này.',
    },
  },

  faq: {
    title: 'Câu hỏi thường gặp',
    lede: 'Trả lời thẳng những câu người ta thật sự hỏi.',
    items: [
      {
        q: 'Tôi có phải gõ lệnh không?',
        a: 'Không. Tất cả chỉ là nút và cú nhấp: chọn ứng dụng, làm theo hướng dẫn, dán khoá API khi được hỏi. Bạn không bao giờ phải mở dòng lệnh.',
      },
      {
        q: 'Có an toàn không? Có bị lấy khoá API của tôi không?',
        a: 'Khoá của bạn được ghi thẳng vào tệp cấu hình của chính ứng dụng đó trên máy bạn, rồi chính ứng dụng nói chuyện trực tiếp với nhà cung cấp của bạn. AiBOX không bao giờ tải nó lên và không máy chủ nào của AiBOX cần đến nó — chúng tôi có muốn đọc cũng không đọc được. Bản thân bản tải về có thể xác minh được: mỗi bản phát hành đều công bố mã kiểm tra SHA-256, và AiBOX đối chiếu nó trước khi cài bất cứ thứ gì.',
      },
      {
        q: 'Có cần quyền quản trị không?',
        a: 'Không. AiBOX chạy trực tiếp: không bộ cài, không sửa registry, không hỏi quyền quản trị. Nó chỉ ghi vào thư mục dữ liệu của chính nó và vào những ứng dụng nó cài giúp bạn.',
      },
      {
        q: 'Gỡ cài đặt thế nào?',
        a: 'Xoá tệp AiBOX — gỡ cài đặt chỉ có thế. Nó giữ ghi chú trong một thư mục dữ liệu nhỏ mà bạn cũng có thể xoá luôn. Còn gỡ các ứng dụng đã cài thì làm bên trong từng ứng dụng.',
        link: { href: '/feedback/', label: 'Có gì hỏng? Báo cho chúng tôi' },
      },
      {
        q: 'Khoá API của tôi nằm ở đâu?',
        a: 'Trong tệp cấu hình của ứng dụng đích, ngay trong thư mục người dùng của bạn. Bạn có thể mở, sửa hoặc xoá bất cứ lúc nào. AiBOX không bao giờ tải nó đi đâu.',
      },
      {
        q: 'Tải chậm, hoặc cài đến giữa thì báo lỗi mạng',
        a: 'Thường là vấn đề kết nối mạng. Có một bước tự kiểm tra ngắn — chỉ hai phút và xử lý được phần lớn trường hợp.',
        link: { href: '/guides/network-selfcheck/', label: 'Mở phần tự kiểm tra mạng' },
      },
      {
        q: 'Windows cảnh báo “nhà phát hành không xác định” — có sao không?',
        a: 'Đó là SmartScreen làm đúng việc của nó với ứng dụng chưa ký: Windows đơn giản là chưa từng thấy tệp này. Bốn cú nhấp là qua, và mã kiểm tra ở trên chứng minh tệp là của chúng tôi.',
        link: { href: '/guides/smartscreen/', label: 'Mở hướng dẫn SmartScreen' },
      },
      {
        q: 'macOS báo “không xác minh được nhà phát triển” — vẫn mở được chứ?',
        a: 'Được. Đó là Gatekeeper kiểm tra một ứng dụng Apple chưa công chứng. Nhấp chuột phải vào ứng dụng trong Applications, chọn Open, xác nhận, và nếu vẫn bị chặn thì cho phép một lần trong Quyền riêng tư & Bảo mật. Lần sau sẽ không hỏi nữa.',
        link: { href: '/guides/gatekeeper/', label: 'Mở hướng dẫn Gatekeeper' },
      },
      {
        q: 'Có chạy trên macOS không?',
        a: 'Có. Cũng có bản macOS — macOS 12 trở lên, chạy trên cả Intel và Apple Silicon, vẫn là tệp chạy trực tiếp: tải về, kéo vào Applications, xong.',
        link: { href: '/download/', label: 'Tới trang tải xuống' },
      },
      {
        q: 'Giá bao nhiêu?',
        a: 'Bản tải về là miễn phí, nhưng để mở khoá trên một máy cần một mã kích hoạt (mỗi thiết bị một mã — xin ở trang góp ý). Không thuê bao và không phải gia hạn gì: bạn chỉ trả tiền cho nhà cung cấp mô hình đứng sau khoá API của chính bạn, còn đường dùng Ollama cục bộ thì không mất gì.',
      },
      {
        q: 'Có dùng lại cùng một mã cho máy thứ hai được không?',
        a: 'Một mã mở khoá một máy. Nếu bạn chuyển sang PC mới, hãy viết cho chúng tôi qua trang góp ý để chuyển mã sang — bạn không phải mua thêm mã thứ hai cho chính mình.',
        link: { href: '/feedback/', label: 'Xin chuyển mã' },
      },
      {
        q: 'Làm sao chuyển một tệp từ điện thoại sang PC?',
        a: 'Mở Thiết lập → Điện thoại trong AiBOX (0.1.69 trở lên), màn hình sẽ hiện mã QR. Quét bằng camera điện thoại, mở cryptokey.im trong trình duyệt điện thoại, hai bên kết nối qua chính mạng Wi-Fi của bạn — tệp đi thẳng từ điện thoại sang PC và không bao giờ được tải lên máy chủ của chúng tôi.',
      },
      {
        q: 'Có gì đó không ổn — giờ phải làm sao?',
        a: 'Khi AiBOX báo lỗi, hãy nhấn “gửi báo lỗi” ngay trên màn hình đó: bạn xem trước nội dung sẽ gửi, và thông tin nhạy cảm đã được lọc sạch. Bạn cũng có thể xuất tệp chẩn đoán rồi gửi email cho chúng tôi. Có người thật đọc những tin này.',
        link: { href: '/feedback/', label: 'Cách báo lỗi' },
      },
    ],
  },

  apps: {
    title: 'Danh mục ứng dụng',
    lede: 'Mọi thứ AiBOX có thể cài giúp bạn — độ khó, nền tảng và trạng thái thấy ngay.',
    sourceLive: 'trực tiếp · từ registry',
    sourceFallback: 'tạm · không kết nối được registry',
    sourceNote: 'Dữ liệu lấy từ registry công khai trên GitHub (aibox-registry) và được kiểm tra lại mỗi ngày.',
    empty: 'Chưa có ứng dụng nào được công bố — registry vẫn đang được điền.',
    viewGuide: 'Xem hướng dẫn',
    categories: {
      coding: 'Trợ lý lập trình',
      chat: 'Ứng dụng trò chuyện',
      'local-llm': 'Mô hình cục bộ',
      'local-server': 'Máy chủ cục bộ',
      audio: 'Âm thanh',
      video: 'Video',
      'image-tool': 'Công cụ hình ảnh',
      notes: 'Ghi chú cuộc họp',
      translate: 'Dịch thuật',
      knowledge: 'Kiến thức & ghi chú',
      media: 'Media & sáng tạo',
      agent: 'Tác nhân & gateway',
      devtool: 'Công cụ dev',
      automation: 'Tự động hoá',
      productivity: 'Năng suất',
      utility: 'Tiện ích',
      other: 'Khác',
    },
    searchPlaceholder: 'Tìm ứng dụng — tên hoặc danh mục…',
    noMatches: 'Không có kết quả — thử một từ khác, hoặc xoá tìm kiếm.',
    clear: 'Xoá',
    ctaH: 'Muốn cài một ứng dụng?',
    cta: 'Tải AiBOX',
  },

  landing: {
    hero: {
      eyebrow: 'Hướng dẫn ứng dụng',
      cta: 'Tải AiBOX',
      jumpReq: 'Yêu cầu hệ thống',
      jumpGuide: 'Hướng dẫn cài đặt',
      back: 'Quay lại danh mục',
      iconNote: 'biểu tượng từ registry',
    },
    requirements: {
      heading: 'Yêu cầu hệ thống',
      nodeH: 'Phiên bản Node.js',
      bundledH: 'Không cần runtime thêm',
      bundled: 'Ứng dụng này đã mang theo mọi thứ cần thiết — không phải cài Node.js, Python hay runtime nào khác.',
      rec: 'Khuyến nghị',
      ok: 'Hỗ trợ',
      bad: 'Không hỗ trợ',
      nodeNote: 'Máy bạn chưa có hoặc bản quá cũ? AiBOX cài một bản Node.js được hỗ trợ bên cạnh và để nguyên bản bạn đang có.',
      osH: 'Nền tảng',
      dataH: 'Cấu hình & dữ liệu',
      configH: 'Tệp cấu hình',
      dataNote: 'Mọi thứ ở lại trên máy bạn — không tải lên đâu cả. Muốn gỡ thì xoá những thư mục này.',
      updatedH: 'Dữ liệu registry cập nhật',
      placeholder: 'tạm · không kết nối được registry',
    },
    install: {
      heading: 'Cài trong ba bước',
      steps: [
        {
          t: 'Cài AiBOX',
          d: 'Một tệp chạy trực tiếp cho Windows và macOS. Nhấp đúp là chạy — không bộ cài, không quyền quản trị. Lần chạy đầu tiên sẽ hỏi một mã kích hoạt: một mã mở khoá một máy, và bạn có thể xin mã ở trang góp ý.',
          cta: 'Tới trang tải xuống',
        },
        {
          t: 'Chọn {name}',
          d: 'Mở danh mục ứng dụng của AiBOX, tìm {name} rồi bấm Cài. AiBOX kiểm tra máy bạn đã có gì và chỉ cài phần còn thiếu.',
          cta: '',
        },
        {
          t: 'Làm theo trình hướng dẫn',
          d: 'AiBOX kiểm tra bản tải về. Nếu trình hướng dẫn trên desktop có phần cấu hình cho ứng dụng, hệ thống và nhà cung cấp của bạn, hãy xem và xác nhận ngay ở đó. Nếu phải cấu hình thủ công, làm theo hướng dẫn và nhập thông tin cần thiết trong ứng dụng. Xong thì kiểm tra kết nối trong ứng dụng.',
          cta: '',
        },
      ],
      done: 'Cài đến khi dùng được.',
      manual: 'Muốn tự làm bằng tay? Hướng dẫn đầy đủ bằng văn bản ở ngay bên dưới.',
      manualCta: 'Đọc hướng dẫn',
    },
    guide: {
      heading: 'Hướng dẫn cài đặt',
      lede: 'Đúng các bước đó ở dạng văn bản — theo nhịp của bạn.',
      empty: 'Hướng dẫn bằng văn bản cho ứng dụng này vẫn đang được soạn. Ba bước ở trên đã đủ để chạy được.',
    },
    providers: {
      heading: 'Thiết lập mô hình / khoá API',
      lede: 'Xem các nhà cung cấp có sẵn ở đây. Dùng trình hướng dẫn trên desktop khi nó có phần cấu hình cho trường hợp của bạn, hoặc làm theo hướng dẫn của ứng dụng để cấu hình ngay trên máy.',
      local: 'Mô hình cục bộ — không cần khoá API.',
      oauth: 'Đăng nhập bằng tài khoản là đủ — không phải sao chép khoá.',
      apiKey: 'Bạn cần khoá API từ nhà cung cấp.',
      getKey: 'Lấy khoá',
      sharedWith: 'Cùng khoá này dùng được cho {count} ứng dụng khác ở đây.',
      writtenTo: 'Đường dẫn cấu hình theo danh mục',
      tokensHubsDesc: 'API tương thích OpenAI và Anthropic — một khoá cho 49 mô hình, tín dụng trả theo mức dùng.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Gói đăng ký Claude',
        ollama: 'Ollama (cục bộ)',
        'openai-compatible': 'Endpoint bất kỳ tương thích OpenAI',
        'nous-portal': 'Nous Portal',
        custom: 'Endpoint tuỳ chỉnh',
      },
    },
    faq: {
      heading: 'Câu hỏi thường gặp',
      items: [
        {
          q: '{name} chạy trên nền tảng nào?',
          a: 'Chạy trên {platforms} — cài bằng AiBOX trên bất kỳ nền tảng nào trong số đó.',
        },
        {
          q: 'Cài {name} có khó không?',
          a: 'Độ khó {difficulty} trên 5. AiBOX lo phần tải và thiết lập; phần của bạn chỉ là bấm theo trình hướng dẫn và dán khoá nếu ứng dụng cần.',
        },
        {
          q: '{name} lưu dữ liệu của tôi ở đâu?',
          a: 'Mọi thứ ở lại trên máy bạn: {dataPaths}. Muốn gỡ thì xoá những chỗ này — không có gì được tải lên.',
        },
        {
          q: 'Có gì đó không chạy?',
          a: 'Bước đã lỗi thời, lỗi bạn không hiểu, lỗi chính tả — cho chúng tôi biết và trang này sẽ được sửa.',
          link: { href: '/feedback/', label: 'Báo lỗi' },
        },
      ],
    },
    changelog: {
      heading: 'Phiên bản & cập nhật',
      versionH: 'Phiên bản hiện tại',
      updatedH: 'Dữ liệu registry cập nhật',
      upstreamH: 'Dự án gốc',
      dailyNote: 'Số phiên bản được bộ dò của chúng tôi kiểm tra lại mỗi 6 giờ — khi dự án gốc phát hành bản mới, trang này cập nhật theo.',
      liveNew: 'bản mới hơn · vừa kiểm tra',
      liveNote: 'Dữ liệu trang được dựng lúc {stamp}; mở trang sẽ kiểm tra lại phiên bản mới nhất trong trình duyệt của bạn.',
      unknown: 'chưa có',
    },
    feedback: {
      heading: 'Có câu hỏi hay trục trặc?',
      body: 'Một bước sai, một lỗi khó hiểu, một lỗi chính tả — hãy vào trang góp ý hoặc gửi email, sẽ có người xem.',
      cta: 'Mở trang góp ý',
    },
  },

  chrome: {
    skip: 'Tới nội dung chính',
  },
};

export default {
  ...dict,
  ...part0,
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
  ...part9,
} as PagesPartial;
