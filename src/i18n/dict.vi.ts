// Bản sao nội dung trang tiếng Việt. Khoá nào thiếu sẽ được mergeFallback trong dict.ts lấp bằng tiếng Anh.
const dictVi = {
  brand: 'AiBOX.im',
  brandSub: 'Bộ công cụ AI chạy trực tiếp',
  nav: {
    home: 'Trang chủ',
    catalog: 'Ứng dụng',
    collections: 'Chủ đề',
    topicCoding: 'Công cụ lập trình AI',
    topicLocalModels: 'Chạy mô hình cục bộ',
    topicChatClients: 'Ứng dụng trò chuyện',
    download: 'Tải xuống',
    free: 'Mã miễn phí',
    faq: 'Câu hỏi thường gặp',
    about: 'Giới thiệu',
    feedback: 'Góp ý',
    privacy: 'Quyền riêng tư',
  },
  hero: {
    title: 'Cài đến khi dùng được.',
    lede: 'Phần lớn công cụ AI chỉ đưa bạn một bài hướng dẫn viết cho người đã quen với dòng lệnh. AiBOX làm phần đó giúp bạn: đọc máy của bạn, cài lần lượt những gì còn thiếu, điền khoá API của bạn — và chỉ dừng lại khi ứng dụng thật sự trả lời.',
    cta: 'Tải AiBOX',
    ctaHint: 'Windows 10/11 · macOS 12+ · chạy trực tiếp, không cần quyền quản trị, không cần đăng ký',
    secondary: 'Xem danh mục ứng dụng',
    logoAlt: 'Logo AiBOX.im — mặt robot kiểu điểm ảnh phía trên chữ AiBOX.im',
  },
  shots: {
    title: 'Xem tận mắt khi mở lên trông thế nào.',
    lede: 'Hai ảnh chụp màn hình AiBOX 0.1.73 trên macOS, không chỉnh sửa. Trên Windows cũng là giao diện đó.',
    catalogAlt: 'Màn hình “Chọn ứng dụng” của AiBOX: ô tìm kiếm, bộ lọc danh mục kèm số lượng, và dòng trên cùng ghi 44 ứng dụng — tất cả được mở khoá bằng một mã kích hoạt.',
    catalogCap: 'Chọn ứng dụng. Mỗi danh mục có số lượng cập nhật; một mã kích hoạt mở khoá cả danh mục.',
    netsecAlt: 'Thiết lập › Mạng & bảo mật của AiBOX trên macOS: một bản kiểm tra bốn dòng báo lỗi phân giải DNS, bên dưới có nút Khôi phục tự động (khuyến nghị) và Dùng DNS công cộng.',
    netsecCap: 'Thiết lập › Mạng & bảo mật. Bốn dòng nói rõ chỗ nào không ổn; khi phần mềm proxy đổi DNS, một cú nhấp đưa máy về chế độ tự động.',
  },
  steps: {
    title: 'Bốn bước. Chỉ thế thôi.',
    items: [
      {
        t: 'Tải AiBOX',
        d: 'Mỗi nền tảng một tệp chạy trực tiếp. Nhấp đúp là chạy — không có bộ cài, không hỏi quyền quản trị.',
      },
      {
        t: 'Mở khoá một lần',
        d: 'Một mã kích hoạt mở khoá một máy. Dán một lần là xong: không tài khoản, không thuê bao, sau này không phải gia hạn gì.',
      },
      {
        t: 'Chọn một ứng dụng',
        d: 'Chọn từ danh mục. AiBOX kiểm tra máy bạn đã có gì trước khi động vào bất cứ thứ gì.',
      },
      {
        t: 'Làm theo hướng dẫn',
        d: 'Nó cài lần lượt, điền khoá API cho bạn và chỉ coi là xong khi ứng dụng thật sự trả lời.',
      },
    ],
    done: 'xong',
  },
  // Vì sao không tự làm theo hướng dẫn: ba chỗ người ta thật sự bị kẹt
  why: {
    title: 'Sao không tự làm theo hướng dẫn?',
    lede: 'Vì bài hướng dẫn nào cũng được viết cho một chiếc máy đã sẵn sàng. Đây là ba chỗ người ta thật sự bị kẹt — và AiBOX làm gì thay cho bạn.',
    cards: [
      {
        h: 'Hướng dẫn mặc định máy đã sẵn sàng',
        p: 'Runtime nào, phiên bản nào, đường dẫn nào, biến môi trường nào — và nếu đã có bản cũ thì sao? AiBOX đọc máy trước, tìm ra chỗ còn thiếu và chỉ cài đúng phần đó. Node, Python và Git bạn đang dùng vẫn y nguyên.',
      },
      {
        h: 'Dấu tích xanh không có nghĩa là dùng được',
        p: 'AiBOX gửi một yêu cầu thật qua chính ứng dụng vừa cấu hình, và chỉ khi đó mới coi là xong. Nếu không có gì trả về, nó nói rõ bước nào hỏng — bằng lời lẽ bình thường, không phải bắt bạn đọc tệp nhật ký.',
      },
      {
        h: 'Khi thật sự có lỗi, báo cáo chỉ một cú nhấp',
        p: 'Phiên bản, bước, mã lỗi — bạn xem toàn bộ nội dung trước khi bất cứ thứ gì được gửi đi, và chúng tôi nhận được con số thay vì một câu “không chạy”. Có người thật đọc, và bản sửa sẽ có trong bản cập nhật kế tiếp.',
      },
    ],
  },
  catalog: {
    title: 'Danh mục ứng dụng',
    lede: 'Được tạo lúc dựng trang từ kho công khai aibox-registry — cùng nguồn dữ liệu mà bộ cài đọc.',
    sourceLive: 'trực tiếp · từ registry',
    sourceFallback: 'tạm · không kết nối được registry',
    difficulty: 'Độ khó',
    platforms: 'Nền tảng',
    status: 'Trạng thái',
    empty: 'Chưa có ứng dụng nào được công bố — registry vẫn đang được điền.',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: 'ổn định',
    statusPreview: 'thử nghiệm',
    statusBuilding: 'đang xây',
    statusPlanned: 'dự kiến',
    statusAvailable: 'có sẵn',
    statusReady: 'sẵn sàng',
    statusInstallable: 'cài được',
  },
  home: {
    recommended: {
      title: 'Bắt đầu với những ứng dụng này',
      lede: 'Ưu tiên lựa chọn biên tập; nếu chưa đặt, sắp xếp theo lượt tải xuống và cài đặt thực tế.',
      count: (n: number) => `${n} ứng dụng để bắt đầu`,
      cta: 'Xem tất cả ứng dụng',
      reasons: {
        beginnerOneKey: 'dễ nhất · một khoá cho nhiều nhà cung cấp',
        oneKey: 'một khoá dùng được cho nhiều nhà cung cấp',
        beginner: 'độ khó thấp — phù hợp để cài lần đầu',
        popular: 'được nhiều người dùng',
        general: 'cài xong là dùng được',
      },
    },
    categories: {
      title: 'Xem theo danh mục',
      lede: 'Cùng nguồn dữ liệu với bộ cài. Số lượng cập nhật mỗi lần dựng trang.',
      all: 'Tất cả',
      jump: 'Tới danh mục này',
    },
    allApps: {
      title: 'Tất cả ứng dụng',
      count: (n: number) => `${n}`,
      open: 'Hiện tất cả ứng dụng',
      close: 'Ẩn danh sách',
      hint: 'Toàn bộ ứng dụng trong danh mục, nhóm theo danh mục — giữ ngay trong trang để liên kết vẫn mở được khi không có JavaScript.',
      searchPlaceholder: 'Tìm trong tất cả ứng dụng — tên hoặc danh mục…',
      noMatches: 'Không có kết quả — hãy thử một từ khác, hoặc xoá tìm kiếm.',
      clear: 'Xoá',
      cta: 'Mở trang danh mục đầy đủ',
    },
  },
  footer: {
    note: 'Không cần tài khoản. Không cookie theo dõi.',
    copy: '© 2026 AiBOX.im · dữ liệu danh mục lấy từ GitHub, trang được dựng thành HTML tĩnh.',
    independent: 'Aibox là một dự án cộng đồng độc lập và không liên kết với các ứng dụng chính thức được liệt kê.',
    github: 'GitHub',
    linksTitle: 'Các trang',
    builtAt: 'Dựng lúc',
    staleHint: 'Thấy dữ liệu cũ? Tải lại',
  },
  labels: {
    viewGuide: 'Xem hướng dẫn',
    appFolder: 'thư mục riêng của ứng dụng',
    officialBrandMark: 'nhãn hiệu chính thức',
    statsPaused: 'Đã tạm dừng thống kê',
  },
  notice: {
    untranslated: (name: string) => `Trang này chưa được dịch sang ${name} — hiện đang hiển thị bằng tiếng Anh.`,
    englishVersion: 'English',
    downloadUpgrade:
      'Nếu bạn dùng AiBOX v0.1.20 hoặc cũ hơn, hãy cập nhật trước. Cho đến lúc đó, hãy làm theo hướng dẫn gỡ cài đặt chính thức của OpenClaw, Cline, Continue, Pi hoặc Nanobot. Đừng gỡ hay cài lại những ứng dụng này từ bên trong AiBOX.',
  },
  seo: {
    home: {
      title: 'AiBOX - Cài đến khi dùng được | aibox.im',
      desc: 'AiBOX cài công cụ AI trên máy tính giúp bạn: kiểm tra máy, cài lần lượt, điền khoá API và chứng minh nó chạy được. Chạy trực tiếp, không cần quyền quản trị.',
    },
    apps: {
      title: 'Danh mục ứng dụng - công cụ AI AiBOX cài giúp bạn | aibox.im',
      desc: 'Danh mục ứng dụng của AiBOX: độ khó, nền tảng và trạng thái thấy ngay. Dữ liệu lấy từ registry trên GitHub, kiểm tra mỗi ngày.',
    },
    collections: {
      coding: {
        title: 'Dùng công cụ lập trình AI nào? — cài bằng AiBOX | aibox.im',
        desc: 'So sánh bảy công cụ lập trình AI: loại sống trong VS Code, loại chạy trong dòng lệnh, và trình soạn thảo tích hợp AI. Tất cả đều cài được bằng AiBOX.',
      },
      localModels: {
        title: 'Chạy mô hình AI trên máy của bạn — cài bằng AiBOX | aibox.im',
        desc: 'Chạy mô hình AI mở ngay trên máy bạn — không cần khoá API, không hoá đơn, dữ liệu không rời khỏi máy. Chọn một engine, rồi chọn ứng dụng nói chuyện với nó.',
      },
      chatClients: {
        title: 'Trò chuyện với AI — chọn ứng dụng nào? | aibox.im',
        desc: 'So sánh sáu ứng dụng trò chuyện AI: cửa sổ chat hằng ngày, không gian làm việc đầy đủ với bộ nhớ và công cụ MCP, và giao diện nhập vai. Tất cả đều cài được bằng AiBOX.',
      },
    },
    download: {
      title: 'Tải AiBOX — bản Windows & macOS kèm mã kiểm tra | aibox.im',
      desc: 'Tải bản AiBOX chạy trực tiếp cho Windows hoặc macOS — không cần bộ cài, không cần quyền quản trị. Có kèm phiên bản, mã kiểm tra SHA-256 và hướng dẫn SmartScreen / Gatekeeper.',
    },
    faq: {
      title: 'Câu hỏi thường gặp — cài ứng dụng AI không cần dòng lệnh | aibox.im',
      desc: 'Trả lời thẳng: có cần dòng lệnh không, có an toàn không, quyền quản trị, cách gỡ, khoá API nằm ở đâu, và sự cố mạng.',
    },
    about: {
      title: 'Giới thiệu AiBOX — dự án cộng đồng độc lập | aibox.im',
      desc: 'AiBOX là gì và không phải là gì: dự án cộng đồng độc lập, chạy trực tiếp, giúp công cụ AI trên máy tính thật sự chạy được — kèm mã kiểm tra được công bố cho từng bản phát hành.',
    },
    feedback: {
      title: 'Góp ý — email và báo cáo trong ứng dụng | aibox.im',
      desc: 'Gặp lỗi hay một bản cài mãi không xong? Hãy dùng báo cáo một cú nhấp trong ứng dụng hoặc gửi email tới hi@aibox.im — thông tin chẩn đoán đã lọc giúp ích nhất.',
    },
    giveaway: {
      title: "Phát mã kích hoạt miễn phí | aibox.im",
      desc: "Mỗi đợt mở ra một số lượng mã kích hoạt giới hạn. Vượt qua xác minh con người, nhấn một lần — chỉ người nhận được mới thấy mã. Ai nhanh người đó thắng.",
    },
    privacy: {
      title: 'Quyền riêng tư — không cookie, không tài khoản, khoá không đi qua chúng tôi | aibox.im',
      desc: 'Quyền riêng tư của AiBOX: không cookie, không tài khoản, khoá API ở lại trên máy bạn, nhật ký chỉ lưu cục bộ và không có gì ở đây nhận ra bạn.',
    },
    gatekeeper: {
      title: 'macOS chặn ứng dụng — mở bằng chuột phải trong 4 bước | aibox.im',
      desc: '“macOS không xác minh được nhà phát triển” trong bốn bước: nhấn chuột phải → Mở → cho phép trong Quyền riêng tư & Bảo mật → xong. Vì sao xảy ra và cách kiểm tra mã kiểm tra.',
    },
    smartscreen: {
      title: 'SmartScreen trên Windows — tiếp tục cài trong 4 bước | aibox.im',
      desc: '“Windows đã bảo vệ PC của bạn” trong bốn bước: Thông tin thêm → Vẫn chạy → xác nhận → mở. Có kèm cách kiểm tra SHA-256.',
    },
    netcheck: {
      title: 'Tự kiểm tra mạng — tải chậm và lỗi khi cài | aibox.im',
      desc: 'Tải chậm hay lỗi mạng giữa lúc cài? Năm bước kiểm tra: kết nối internet, khả năng tới GitHub, thử mạng khác, để AiBOX đổi máy chủ gương, xuất thông tin chẩn đoán.',
    },
    openclaw: {
      title: 'Hướng dẫn cài OpenClaw 2026 — không cần dòng lệnh | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `Hướng dẫn cài OpenClaw: ba bước để cài, thiết lập khoá API theo ${pathCount} cách (${pathNames}), yêu cầu hệ thống và câu hỏi thường gặp.`,
    },
    landing: {
      title: (name: string) => `${name} — hướng dẫn cài đặt | aibox.im`,
      desc: (name: string, tagline: string) =>
        `Hướng dẫn cài ${name}: ba bước để thiết lập — ${tagline || 'yêu cầu hệ thống, thiết lập mô hình và câu hỏi thường gặp trong một trang.'}`,
      descShort: (raw: string) => `${raw} — yêu cầu hệ thống, phiên bản và câu hỏi thường gặp.`,
    },
  },
};

export default dictVi;
