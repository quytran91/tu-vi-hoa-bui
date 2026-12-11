/*
 * CẤU HÌNH DUY NHẤT CỦA TRANG — sửa ở đây là toàn trang cập nhật theo.
 * Không đặt khoá bí mật / mật khẩu vào file này (ai cũng đọc được trên trình duyệt).
 */
window.SITE_CONFIG = {
  brand: "Tử Vi Hoà Bùi",
  courseName: "Tự xem vận 2027 & Bí quyết đọc vị con người chỉ trong 2 buổi",

  // ---- Lịch học ---------------------------------------------------------
  schedule: {
    sessions: 2,
    // Để trống [] khi chưa công bố → trang hiện "Lịch học sẽ được cập nhật".
    // Khi chốt lịch, điền dạng "YYYY-MM-DD", ví dụ: ["2026-12-19", "2026-12-20"]
    dates: ["2027-01-15", "2027-01-16"], // anh Hoà chốt ngày khai giảng (11/12/2026)
    timeStart: "20:00",
    timeEnd: "22:30",
    timezoneLabel: "giờ Việt Nam",
    timeIsTentative: true, // true → hiện chữ "dự kiến"
  },

  // ---- Video giới thiệu ở hero (để trống = hiện chân dung tĩnh) ----
  // Người xem phải tự bấm "Xem video giới thiệu" thì video mới tải và phát.
  video: {
    youtube: "", // ví dụ "https://www.youtube.com/watch?v=XXXXXXXXXXX" (có thể để chế độ Không công khai)
    src: "",     // hoặc tệp tự lưu, ví dụ "assets/video-gioi-thieu.mp4" (nên < 20 MB)
    poster: "",  // ảnh bìa video; để trống = dùng chân dung hiện tại
    label: "Xem video giới thiệu",
  },

  // ---- Ảnh trang trí tuỳ chọn (lớp riêng, chỉnh độc lập với ảnh chân dung) ----
  // Để "" thì trang dùng lớp nền CSS có sẵn.
  images: {
    heroBackdrop: "", // ví dụ "assets/hero-hau-canh.webp" — hậu cảnh thư phòng phía sau chân dung hero
    registerBand: "", // ví dụ "assets/dai-giay-do.webp" — dải ảnh ngang giấy dó trước khối đăng ký
  },

  // ---- Học phí ----------------------------------------------------------
  fee: 500000, // đơn vị: đồng

  // ---- Đăng ký qua Google Form (luồng chính từ 04/12/2026) ---------------
  // Landing → Google Form → khách bấm link trong thông báo xác nhận → thank-you.html
  googleForm: {
    // Form "Đăng ký khóa Tử Vi 2027 — 2 buổi Zoom" (đã xuất bản 04/12/2026) — chỉ dùng làm nút dự phòng
    // khi registration.endpoint còn trống.
    // Link công khai DÀNH CHO NGƯỜI ĐIỀN (nút "Gửi" trong Google Forms → biểu tượng liên kết),
    // dạng https://docs.google.com/forms/d/e/…/viewform hoặc https://forms.gle/…
    // Để "" thì nút đăng ký ẩn và trang báo "Form đăng ký đang được cập nhật".
    url: "https://docs.google.com/forms/d/e/1FAIpQLSeL1CYQdz6S78JZKbgbsImxIECIbSxwW_lDgnDvNDc4JQlCCA/viewform",
  },

  // ---- Zalo hỗ trợ (dùng ở thank-you.html) --------------------------------
  // Khách bấm "Nhắn Zalo để đăng ký" → mở Zalo của người hỗ trợ, người hỗ trợ hướng dẫn đóng học phí và vào lớp.
  zalo: {
    // Link mở Zalo trực tiếp, CHỈ điền khi đã xác nhận đúng tài khoản (ví dụ "https://zalo.me/…").
    // Để "" thì mọi nút "Nhắn Zalo để đăng ký" cuộn đến khối QR cuối trang.
    url: "http://zaloapp.com/qr/p/1gkhg6prw7wk5", // đã xác nhận ngày 04/12/2026 — trùng nội dung mã QR
    qr: "assets/zalo-qr.jpg",            // ảnh QR thật của tài khoản hỗ trợ (giữ nguyên, không chỉnh ảnh)
    label: "Hỗ trợ đăng ký qua Zalo",    // tên hiển thị công khai
    phone: "",                           // số Zalo hiển thị công khai — chỉ điền khi đã xác nhận
  },
  // TUYỆT ĐỐI không đặt link nhóm Zalo kín của lớp ở đây hay bất kỳ đâu trong repo:
  // file này công khai; người hỗ trợ chỉ gửi link nhóm sau khi đối chiếu học phí.

  // Thông tin chuyển khoản: hiện ở thank-you.html (không hiện ở landing).
  bank: {
    name: "VietinBank",
    accountNumber: "109868250829",
    accountHolder: "BÙI ĐOÀN HOÀ",
    transferPrefix: "TV", // nội dung chuyển khoản = "TV " + số điện thoại
    qrImage: "", // ví dụ "assets/qr-vietinbank.png" — để trống thì không hiện QR
  },

  // ---- Mạng xã hội (chỉ hiện khi có URL https hợp lệ) ---------------------
  social: {
    tiktok: "",
    fanpage: "",
  },

  // ---- Nhận form đăng ký (form ngay trên trang → Google Form) -------------
  // Dán URL Web App của apps-script/form-bridge.gs (dạng https://script.google.com/macros/s/…/exec).
  // Để "" thì form báo "chưa mở" và KHÔNG gửi gì đi; trang chỉ chuyển sang thank-you.html
  // khi máy chủ trả về {"ok": true} (đã ghi vào Google Form).
  registration: {
    type: "apps-script",
    endpoint: "https://script.google.com/macros/s/AKfycbx2pGc2PcglIfWIZP_V4rLe0W8fekVszkirZcjpeSBmU4hCzjD98fjcy_AslyTe3nbUMQ/exec",
    timeoutMs: 25000, // Apps Script lần đầu có thể chậm vài giây
  },


  // ---- Phản hồi ---------------------------------------------------------
  // Bản công khai CHỈ hiện mục có approved: true và sample: false.
  // Nếu một khối không còn mục nào hợp lệ → ẩn cả khối.
  // Mục sample: true chỉ hiện ở chế độ xem trước (mở trang trên máy tính của bạn
  // tại localhost hoặc bằng file, kèm ?preview=1) và được gắn nhãn "Phản hồi mẫu".
  studentFeedback: {
    moreUrl: "", // "Đọc thêm cảm nhận về Thầy Hoà ↗"
    items: [
      {
        sample: true, approved: false, name: "", sourceUrl: "",
        quote: "Thầy Hoà giảng dạy rất thực tế, đi thẳng vào vấn đề, không dùng từ ngữ hàn lâm khó hiểu nên người mới như mình nghe tới đâu thấm tới đó.",
      },
      {
        sample: true, approved: false, name: "", sourceUrl: "",
        quote: "Nhờ cách phân tích các cách cục cơ bản của thầy mà mình hiểu rõ thế mạnh của bản thân hơn, biết cách ứng xử phù hợp với đối tác và người thân.",
      },
      {
        sample: true, approved: false, name: "", sourceUrl: "",
        quote: "Xem hữu duyên trên livestream của Thầy Hoà thấy luận giải rất sát thực tế, có tâm và định hướng rõ ràng nên đăng ký học ngay để tự xem vận cho gia đình.",
      },
      {
        sample: true, approved: false, name: "", sourceUrl: "",
        quote: "Thầy giải đáp thắc mắc rất nhiệt tình, kiên nhẫn cầm tay chỉ việc trên từng lá số giúp học viên tự tin đọc được hạn năm mới.",
      },
    ],
  },

  communityFeedback: {
    items: [
      {
        sample: true, approved: false, name: "", source: "Fanpage", sourceUrl: "",
        quote: "Kiến thức có hệ thống, loại bỏ yếu tố mê tín dị đoan, tập trung vào tính ứng dụng thực tế giúp người học chủ động hoạch định cuộc sống.",
      },
      {
        sample: true, approved: false, name: "", source: "TikTok", sourceUrl: "",
        quote: "Cách truyền đạt cô đọng, bình dân, dễ áp dụng. Những buổi chia sẻ trên TikTok và Zoom của thầy luôn mang lại góc nhìn sáng suốt.",
      },
      {
        sample: true, approved: false, name: "", source: "Học viên khóa trước", sourceUrl: "",
        quote: "Đối với người mới bắt đầu tìm hiểu Tử Vi thì phương pháp của Thầy Hoà rất dễ tiếp cận, có tài liệu hướng dẫn trước nên vào lớp bắt nhịp rất nhanh.",
      },
    ],
  },
};
