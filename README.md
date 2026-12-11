# Landing page — Tử Vi Hoà Bùi

Trang giới thiệu khóa **“Tự xem vận 2027 & Bí quyết đọc vị con người chỉ trong 2 buổi”** (Zoom) và nhận đăng ký.
Chỉ dùng HTML, CSS và JavaScript thuần, không cần build, chạy được trên GitHub Pages.

```
tu-vi-hoa-bui/
├── index.html     ← cấu trúc và nội dung các khối
├── styles.css     ← giao diện
├── config.js      ← MỌI THỨ CẦN CẬP NHẬT: lịch, học phí, Zalo, ngân hàng, MXH, phản hồi, endpoint form
├── thank-you.html  ← trang hướng dẫn chuyển khoản + Zalo (link trong thông báo xác nhận của Google Form)
├── thank-you.js    ← sao chép số tài khoản, tạo nội dung chuyển khoản tại chỗ, QR/nút Zalo
├── apps-script/form-bridge.gs ← dán vào Apps Script của Google Form: web → Google Form (FormApp), chống trùng
├── apps-script/Code.gs ← (cách cũ, không dùng) ghi thẳng vào Sheet riêng
├── script.js      ← đổ dữ liệu từ config, kiểm tra form, gửi form, sao chép, thanh cố định
├── assets/        ← ảnh đã tối ưu
└── README.md
```

Mọi đường dẫn đều là đường dẫn tương đối nên trang chạy được ở `username.github.io/ten-repo/`.

---

## 1. Bố cục, ảnh và video

**Hai trang:** `index.html` (landing) và `thank-you.html` (hướng dẫn sau khi gửi Google Form). Hai trang liên kết với nhau bằng đường dẫn tương đối.

**Hành trình người xem trên landing:**
1. Hero: tiêu đề và nút **"Đăng ký khóa học"**. Ngay dưới là ảnh/video và khung thông tin khóa học.
2. Học được gì, rồi lộ trình 5 mục.
3. Người dạy, rồi 3 bước tham gia.
4. Phản hồi thật đã duyệt.
5. **Khối đăng ký cuối trang (`#dang-ky`)**: form gửi ngay trên web vào Google Form, rồi tự chuyển sang `thank-you.html`.

Mọi nút "Đăng ký khóa học" đều cuộn tới khối đăng ký cuối trang.

| Vị trí | Nguồn | Tệp trong `assets/` |
|---|---|---|
| Nền hero (tường tối, bản khắc lá số bên phải) | `hero.png` | `nen-hero-1000/1672.webp`, `-1672.jpg` |
| Ảnh chính cạnh form | `ảnh ngày 3-12/1.png`: Thầy Hoà đọc sách trong thư phòng tím. Đã so với ảnh gốc `4255715f`: cùng gương mặt | `thay-hoa-thu-phong-900/1400.webp`, `-1400.jpg` (preload) |
| Hoạ tiết lá số phía sau ảnh | `ảnh mới tinh xảo hơn/1.png` (đã tô lại nét) | `la-so-khac-dong-hero-600/900.webp` |
| Học được gì | `Quý Trần chat gpt/tinh-vat-la-so-tu-vi-chu-han.png`: lá số chữ Hán phồn thể 紫微斗數 trên giấy dó, cạnh nghiên mực | `la-so-chu-han-800/1200/1448.webp`, `-1200.jpg` (lazy-load) |
| Người dạy | Ảnh gốc `98b57eb6-…jpg` (ngồi bàn làm việc). Ngày 04/12 đã làm sáng cục bộ vùng mặt và thân áo, giữ màu da và chi tiết cây phía sau | `thay-hoa-ban-lam-viec-800/1200.webp/.jpg` (lazy-load) |
| QR Zalo | `4-12/mã qr.jpg`, chép nguyên tệp, không chỉnh ảnh | `zalo-qr.jpg` |
| Đoạn chốt | `ảnh ngày 3-12/2.png`: banner tím, mép phải là giấy dó có lá số và hoa thị | `banner-chot-1000/1672.webp`, `-1672.jpg` |
| Favicon | Ấn "紫" màu son | `favicon.svg` |

- Mép mọi ảnh chạm nền đều tan dần bằng CSS `mask-image`, không còn đường ráp cứng.
- Điểm cắt ảnh nằm trong `styles.css`, viết theo cú pháp `object-position`:
  - ảnh chính: desktop `66% 30%`, mobile `64% 26%` (khung 4:3);
  - ảnh người dạy: desktop `55% 32%`, mobile `58% 28%`.
- **Bảng màu** nằm trong biến CSS ở đầu `styles.css`:
  - tím mực `--ink #160F22`, tím mận `--plum #2C1C3B`, tím hoa cà `--lilac #C6ACDD`;
  - hoa cà pha ngà `--lilac-ivory #F2EAF5`, ngà `--ivory #F6EFF7`;
  - vàng kim `--gold #C6A35E` và `--gold-hi #F0D79A`, chỉ dùng cho "2027", nút CTA và giá.

**Thêm video giới thiệu** (`config.js` → `video`):
```js
video: {
  youtube: "https://www.youtube.com/watch?v=XXXXXXXXXXX", // hoặc để "" và dùng src
  src: "",          // tệp tự lưu, ví dụ "assets/video-gioi-thieu.mp4"
  poster: "",       // ảnh bìa; để trống thì dùng ảnh chân dung hiện tại
  label: "Xem video giới thiệu",
}
```
Khi có video, ảnh chân dung thành ảnh bìa, kèm nút "Xem video giới thiệu". Video chỉ tải và phát khi người xem tự bấm.
YouTube phát qua tên miền `youtube-nocookie.com`. Khi chưa có video, trang hiện ảnh tĩnh kèm phần giới thiệu ngắn về Thầy Hoà.

**Lớp ảnh nền thay thế** (không bắt buộc): điền `images.heroBackdrop` hoặc `images.registerBand` trong `config.js`. Ảnh này thay cho nền hero hoặc nền đoạn chốt.

## 2. Cập nhật lịch, học phí, liên hệ (`config.js`)

```js
schedule: {
  dates: [],                 // chưa công bố → "Lịch học sẽ được cập nhật"
  // dates: ["2026-12-19", "2026-12-20"],   // khi đã chốt (định dạng YYYY-MM-DD)
  timeStart: "20:00", timeEnd: "22:30",
  timeIsTentative: true,     // false để bỏ chữ "dự kiến"
},
fee: 500000,
```
Thẻ tóm tắt, khối “Thời gian & hình thức”, nút gửi form, thanh cố định và phần chuyển khoản đều lấy dữ liệu từ đây.

- **Mạng xã hội:** điền `social.tiktok`, `social.fanpage` (URL `https://…`). Liên kết chỉ hiện khi URL hợp lệ.
- **Mã QR chuyển khoản:** đặt ảnh vào `assets/`, rồi điền `bank.qrImage: "assets/qr-vietinbank.png"`. Khi chưa điền, trang chỉ hiện hướng dẫn chuyển khoản thủ công.

## 3. Phản hồi học viên / cộng đồng

Mỗi mục trong `studentFeedback.items` và `communityFeedback.items` có dạng:
```js
{ sample: false, approved: true, name: "Chị Lan (Hà Nội)", source: "Fanpage",
  sourceUrl: "https://facebook.com/...", quote: "Nội dung phản hồi thật..." }
```
- Bản công khai **chỉ hiện** các mục có `approved: true` và `sample: false`. Khối nào không có mục hợp lệ thì **ẩn cả khối**.
  Hiện tại cả hai khối đều chỉ có phản hồi mẫu nên trên trang thật chúng đang ẩn.
- Nút “Xem phản hồi gốc ↗” và “Đọc thêm cảm nhận về Thầy Hoà ↗” (`studentFeedback.moreUrl`) chỉ hiện khi có URL hợp lệ.
- **Xem trước phản hồi mẫu:** chạy trang trên máy rồi mở `http://localhost:8000/?preview=1`.
  Các thẻ mẫu được gắn nhãn “Phản hồi mẫu”. Trên GitHub Pages, tham số `?preview=1` không có tác dụng.
- Xoá các mục `sample: true` khi đã có đủ phản hồi thật.

## 4. Luồng đăng ký, nhận form và theo dõi trạng thái

### 4.1 Luồng chính: form ngay trên web → Google Form → thank-you.html

```
Nút "Đăng ký khóa học" (hero, khung thông tin, lộ trình, thanh cố định) ─▶ cuộn tới form tại #dang-ky
Form trên web ──POST (text/plain, JSON)──▶ Apps Script Web App (apps-script/form-bridge.gs)
Apps Script ── FormApp.createResponse().submit() ──▶ Google Form ── tự đồng bộ ──▶ Google Sheet đã liên kết
Apps Script trả {"ok": true} ──▶ trình duyệt mới chuyển sang thank-you.html
```

- **Chỉ chuyển trang sau khi máy chủ xác nhận đã lưu** (đọc được JSON `{"ok": true}`).
  - Không dùng `no-cors`, không dùng bộ đếm thời gian, không dựa vào iframe.
  - Khi gửi lỗi, mất mạng, hết thời gian chờ, hoặc máy chủ trả về thứ không đọc được: trang báo lỗi, giữ nguyên dữ liệu, không chuyển trang.
- **Chống trùng:**
  - Đang gửi thì nút bị khoá ("Đang gửi đăng ký…"), các lần bấm thêm không gửi nữa.
  - Mỗi lượt có một `submissionId`. Gửi lại cùng dữ liệu sau lỗi sẽ dùng lại id đó. Nếu máy chủ đã lưu từ lần trước, nó trả `duplicate` thay vì tạo câu trả lời thứ hai.
- **Không ghi thẳng vào Sheet:** script chỉ ghi vào Google Form, Form tự đồng bộ sang Sheet. Script không đổi quyền chia sẻ của Sheet.
- **Số điện thoại** được ghi dạng `0912 345 678` để Google Sheets giữ số 0 đầu.
- **Trang cảm ơn** tự điền sẵn nội dung `TV + SĐT` từ `sessionStorage`. Số chỉ nằm trong trình duyệt của khách, không nằm trong URL và không gửi đi lần nữa.
- **Khi chưa có `registration.endpoint`:** form báo "Form đăng ký chưa mở" và không gửi gì. Nếu `googleForm.url` có link, trang hiện thêm nút "Mở Google Form để đăng ký" làm phương án dự phòng.

#### Bước 1: chuẩn bị Google Form

Các câu hỏi cần có. **Tiêu đề phải khớp với bảng `TIEU_DE_CAU_HOI`** ở đầu `form-bridge.gs`, hoặc sửa bảng đó cho khớp với form của anh/chị.

| Câu hỏi | Loại | Bắt buộc |
|---|---|---|
| Họ và tên | Câu trả lời ngắn | Có |
| Số điện thoại dùng Zalo | Câu trả lời ngắn (**không** đặt xác thực regex: website đã kiểm tra số, và số được ghi kèm dấu cách) | Có |
| Điều bạn muốn hỏi về năm 2027 | Đoạn | Không |
| Tôi đồng ý để BTC liên hệ qua điện thoại/Zalo về lượt đăng ký này | Hộp kiểm, một lựa chọn "Tôi đồng ý" | Có |
| *(không bắt buộc)* utm_source, utm_medium, utm_campaign | Câu trả lời ngắn | Không |

Kiểm tra thêm trong form:
- **Cài đặt → Câu trả lời → Thu thập địa chỉ email:** chọn "Không thu thập".
- **Giới hạn 1 câu trả lời:** tắt.
- **Liên kết Sheet:** tab **Câu trả lời → Liên kết với Trang tính** (dùng Sheet đã có hoặc tạo mới).

#### Bước 2: cài script vào Form và cấp quyền (anh/chị làm)

1. Mở Google Form ở chế độ chỉnh sửa, bấm **⋮ (Thêm) → Trình chỉnh sửa tập lệnh** (Apps Script).
2. Xoá mã mẫu, dán toàn bộ `apps-script/form-bridge.gs`, rồi bấm 💾 **Lưu**.
3. Chọn hàm `kiemTraForm` và bấm **▶ Chạy**. Google sẽ hiện các màn hình sau:
   - **"Cần có quyền ủy quyền"**: bấm **Xem xét quyền** và chọn tài khoản sở hữu form.
   - **"Google chưa xác minh ứng dụng này"**: bấm **Nâng cao → Đi tới … (không an toàn)**. Đây là script của chính anh/chị.
   - **Danh sách quyền**: chỉ có *"Xem và quản lý biểu mẫu mà ứng dụng này đã được cài đặt"* (`forms.currentonly`, nghĩa là chỉ form này). Bấm **Cho phép**.
4. Xem **Nhật ký thực thi**: phải có dòng **"OK — sẵn sàng nhận đăng ký từ website."** Nếu có dòng "LỖI", sửa theo hướng dẫn trong dòng đó.
5. Bấm **Triển khai → Tùy chọn triển khai mới**. Ở biểu tượng ⚙ chọn **Ứng dụng web**, rồi đặt:
   - **Thực thi dưới dạng:** *Tôi (email của anh/chị)*.
   - **Người có quyền truy cập:** *Bất kỳ ai*.

   Bấm **Triển khai** và sao chép **URL ứng dụng web** (kết thúc bằng `/exec`).
6. Gửi URL `/exec` đó cho người làm web, hoặc tự dán vào `config.js`:

```js
registration: { type: "apps-script", endpoint: "https://script.google.com/macros/s/…/exec", timeoutMs: 25000 },
```

Mỗi lần sửa `form-bridge.gs`, vào **Triển khai → Quản lý các bản triển khai → ✎ → Phiên bản: Phiên bản mới → Triển khai** để giữ nguyên URL.

#### Bước 3: thử đầu đến cuối trên bản công khai

1. Mở https://quytran91.github.io/tu-vi-hoa-bui/, bấm "Đăng ký khóa học", rồi điền dữ liệu giả. Ví dụ họ tên `THỬ NGHIỆM — xoá sau`, số `0900 000 001`.
2. Bấm "Gửi đăng ký". Trang phải tự chuyển tới https://quytran91.github.io/tu-vi-hoa-bui/thank-you.html.
3. Mở Google Form, tab **Câu trả lời**: số câu trả lời phải tăng **đúng 1**. Mở Sheet liên kết: có **đúng 1** dòng mới.
4. Trên điện thoại, mở trang cảm ơn, quét QR bằng Zalo và bấm "Mở Zalo". Cả hai phải ra đúng tài khoản hỗ trợ.
5. Xoá câu trả lời thử trong Form và xoá dòng thử trong Sheet.

#### Thông báo xác nhận của Google Form (không bắt buộc)

Thông báo này chỉ hiện cho người điền **trực tiếp trên Google Form** (qua nút dự phòng). Khách điền trên web thì được chuyển trang tự động.

```
Cảm ơn bạn! Tử Vi Hoà Bùi đã nhận thông tin đăng ký. Mở trang hướng dẫn để xem cách chuyển khoản học phí, kết bạn Zalo với bộ phận hỗ trợ và gửi ảnh giao dịch để được xác nhận vào lớp:
https://quytran91.github.io/tu-vi-hoa-bui/thank-you.html
```

#### Zalo ở trang cảm ơn

- **QR:** `assets/zalo-qr.jpg` (QR thật, nền trắng, không chỉnh ảnh), có ghi chú "Quét mã để kết bạn Zalo".
- **Nút "Mở Zalo":** dùng `zalo.url` = `http://zaloapp.com/qr/p/1gkhg6prw7wk5`, được xác nhận ngày 04/12/2026.
- **Link nhóm Zalo kín không có trong mã công khai.**

> **`apps-script/Code.gs`** là cách cũ, ghi thẳng vào một Sheet riêng. **Không dùng cùng lúc** với `form-bridge.gs`.

### 4.2 (Cách cũ, không dùng) Kết nối form trên trang qua Google Apps Script

Mã nằm sẵn trong [`apps-script/Code.gs`](apps-script/Code.gs). Tệp này chỉ để sao chép vào Apps Script, trang web không chạy nó.

1. Tạo một Google Sheet mới, ví dụ đặt tên `Đăng ký Tử Vi 2027`.
2. Vào **Tiện ích mở rộng → Apps Script**, xoá mã mẫu, dán toàn bộ nội dung `Code.gs`, rồi bấm **Lưu**.
3. Chọn hàm `caiDatBang` và bấm **Chạy**, cấp quyền khi được hỏi.
   Hàm này tạo tiêu đề cột, danh sách trạng thái thả xuống, màu theo trạng thái và bộ lọc.
4. Bấm **Triển khai → Tùy chọn triển khai mới → Ứng dụng web**.
   - **Thực thi dưới dạng:** Tôi.
   - **Người có quyền truy cập:** Bất kỳ ai.
5. Sao chép URL dạng `https://script.google.com/macros/s/…/exec` rồi dán vào `config.js` ở `registration.endpoint`.
6. Mỗi lần sửa `Code.gs`, vào **Quản lý triển khai → Chỉnh sửa → Phiên bản mới**.

Học phí trong Sheet do máy chủ ghi (500.000), không lấy từ trình duyệt. Nếu đổi học phí, sửa cả `config.js` lẫn dòng `500000` trong `Code.gs`.

### 4.3 Trạng thái trong Google Sheet (nơi trợ lý quản lý)

**Với Google Form** (luồng hiện tại), mở Sheet câu trả lời của form và thêm cột **Trạng thái**. Vào **Dữ liệu → Xác thực dữ liệu**, cho cột này 3 giá trị: Chờ thanh toán / Đã xác nhận học phí / Đã mời vào nhóm Zalo. Lượt mới coi là "Chờ thanh toán". Chỉ người hỗ trợ đổi trạng thái, sau khi đối chiếu giao dịch.
Bảng dưới đây áp dụng cho cả hai cách.

| Trạng thái | Khi nào | Ai đổi |
|---|---|---|
| **Chờ thanh toán** | Tự động, ngay khi form được lưu. Mọi lượt mới đều bắt đầu ở đây. | Máy chủ |
| **Đã xác nhận học phí** | Khi trợ lý đã đối chiếu **đúng số tiền 500.000đ** và **đúng nội dung `TV + SĐT`** trên sao kê VietinBank. Cột "Ngày xác nhận học phí" tự điền. | Trợ lý |
| **Đã mời vào nhóm Zalo** | Sau khi trợ lý đã gửi lời mời vào nhóm kín. Cột "Ngày mời nhóm Zalo" tự điền. **Bảng chặn trạng thái này nếu chưa xác nhận học phí.** | Trợ lý |
| Huỷ / không tiếp tục | Khách báo không học nữa, hoặc đăng ký trùng. | Trợ lý |

Những việc **không** làm đổi trạng thái: khách gửi form, khách bấm sao chép số tài khoản, khách mở Zalo hay gửi ảnh chụp.
Ảnh chụp chỉ là căn cứ để trợ lý đi đối chiếu. Học phí chỉ được xác nhận sau khi trợ lý thấy tiền về tài khoản.

**Đăng ký trùng:** cùng một số điện thoại có thể gửi form nhiều lần. Trợ lý lọc theo cột "SĐT Zalo", giữ dòng mới nhất và đặt các dòng còn lại là "Huỷ / không tiếp tục".

### 4.4 Nhắc hoàn tất đăng ký (làm thủ công, chưa có công cụ tự động)

Mỗi sáng và mỗi tối, trợ lý làm như sau:

1. Bật bộ lọc cột **Trạng thái = Chờ thanh toán**.
2. Với từng dòng đã đăng ký quá khoảng 12 giờ mà chưa thấy tiền về, nhắn Zalo hoặc gọi vào đúng số khách đã để lại. Khách đã đồng ý cho BTC liên hệ về lượt đăng ký này, nên chỉ nhắc nội dung liên quan đến lượt đăng ký.
   Mẫu tin nhắn: *"Chào anh/chị [tên], Tử Vi Hoà Bùi đã nhận đăng ký khóa 2 buổi Zoom. Anh/chị chuyển 500.000đ vào VietinBank 109868250829 (BÙI ĐOÀN HOÀ), nội dung TV [SĐT], rồi gửi ảnh giao dịch qua Zalo này giúp em nhé."*
3. Chọn các dòng vừa nhắc, rồi bấm menu **Tử Vi Hoà Bùi → Ghi nhận đã nhắc**. Bảng tự tăng "Số lần nhắc" và ghi "Lần nhắc gần nhất".
   Lệnh này bỏ qua các dòng không còn ở trạng thái "Chờ thanh toán".
4. **Dừng nhắc** ngay khi dòng đã sang "Đã xác nhận học phí". Không nhắc quá 2–3 lần cho mỗi lượt. Nếu khách xin dừng, ghi vào "Ghi chú trợ lý" và đặt "Huỷ / không tiếp tục".

### 4.5 Nguồn khách (UTM)

Khi URL có `utm_source`, `utm_medium` hoặc `utm_campaign`, trang lưu lại các giá trị này trong phiên truy cập và gửi kèm lượt đăng ký, vào các cột cùng tên trong Sheet. Nếu URL không có UTM, các cột này để trống.

Ba link mẫu để dán:

- **TikTok Bio:**
  `https://quytran91.github.io/tu-vi-hoa-bui/?utm_source=tiktok&utm_medium=bio&utm_campaign=khoa-2027`
- **Fanpage** (nút trên trang hoặc bài ghim):
  `https://quytran91.github.io/tu-vi-hoa-bui/?utm_source=facebook&utm_medium=fanpage&utm_campaign=khoa-2027`
- **Facebook Ads:**
  `https://quytran91.github.io/tu-vi-hoa-bui/?utm_source=facebook&utm_medium=paid&utm_campaign=khoa-2027-ads`
  Có thể đổi phần sau `utm_campaign=` theo tên chiến dịch.

### 4.6 Đo lường

Trang hiện chưa gắn Facebook Pixel, TikTok Pixel hay Google Analytics. Mã đã có sẵn một điểm đo `registration_saved`, **chỉ chạy sau khi máy chủ xác nhận đã lưu**:

- phát sự kiện `tvhb:registration_saved` trên `window`;
- đẩy vào `dataLayer` nếu có;
- gọi `fbq('track','Lead')` hoặc `ttq.track('SubmitForm')` nếu sau này gắn Pixel.

Trang không gửi sự kiện nào khi khách sao chép số tài khoản hay mở Zalo. Kết quả thanh toán đã đối chiếu lấy từ cột Trạng thái trong Sheet, không đo trên trang web.

### 4.7 Phạm vi nội dung công khai

Landing page chỉ giới thiệu **khóa cộng đồng 500.000đ** (2 buổi Zoom). Các khóa Tử Vi Cơ Bản, Tử Vi Cải Vận và Tử Vi Chuyên Sâu được giới thiệu sau lớp, không đưa bảng giá hay CTA của các khóa đó lên trang này.

### Cách khác: Formspree

Đặt `type: "formspree"` và `endpoint: "https://formspree.io/f/xxxx"`. Formspree không có cột Trạng thái hay chặn sai thứ tự như Sheet, nên trợ lý phải tự theo dõi ở nơi khác. Vì vậy nên dùng Apps Script.

## 5. Đưa lên Netlify (tên miền chính, khuyên dùng)

Netlify tự cập nhật mỗi khi đẩy code lên GitHub, và URL không lộ tên tài khoản GitHub. Cấu hình nằm sẵn trong `netlify.toml`: không cần build, xuất bản thư mục gốc.

1. Vào https://app.netlify.com, đăng nhập (tài khoản đã dùng cho Bông Dua Fleur).
2. Bấm **Add new site → Import an existing project → GitHub**, rồi chọn repo **quytran91/tu-vi-hoa-bui**.
3. Ở màn hình cấu hình:
   - **Branch to deploy:** `main`
   - **Build command:** để trống
   - **Publish directory:** `.` (Netlify tự đọc từ `netlify.toml`)

   Bấm **Deploy**.
4. Đổi tên site: **Site configuration → Change site name** → `tuvihoabui`. Địa chỉ sẽ là **https://tuvihoabui.netlify.app**.
5. **Quan trọng:** nếu Netlify để site ở chế độ *Private* hoặc bật *Password protection*, khách sẽ gặp màn hình đăng nhập, trong khi chủ site vẫn xem bình thường nên rất dễ bỏ sót.
   Vào **Site configuration → Access & security → Visitor access**, chọn **Public**. Kiểm tra lại bằng cửa sổ ẩn danh.
6. Cập nhật thông báo xác nhận của Google Form (mục 4.1) sang link mới: `https://tuvihoabui.netlify.app/thank-you.html`.

Form vẫn chạy bình thường trên tên miền mới mà không phải sửa Apps Script, vì Web App nhận yêu cầu từ mọi tên miền.

### GitHub Pages (bản cũ, vẫn chạy song song)

Bản cũ vẫn ở https://quytran91.github.io/tu-vi-hoa-bui/ và tự cập nhật cùng lúc.
Muốn tắt: vào repo **Settings → Pages → Source: None**.

### Cách bật GitHub Pages

1. Tạo repository mới (ví dụ `tu-vi-hoa-bui`), rồi tải **toàn bộ nội dung thư mục này** lên nhánh `main`. `index.html` phải nằm ở thư mục gốc của repo.
2. Vào **Settings → Pages → Build and deployment**: chọn *Source* là **Deploy from a branch**, *Branch* là **main** / **/(root)**, rồi bấm **Save**.
3. Sau 1–2 phút, trang có ở `https://<username>.github.io/tu-vi-hoa-bui/`.

**Chạy thử trên máy:** trong thư mục này, chạy `python -m http.server 8000` rồi mở `http://localhost:8000`.

## 6. Đã kiểm tra
- **Lượt thử thật trên bản công khai (04/12/2026, 16:17:29 giờ VN)**, gửi từ Chrome headless ở 390 px:
  - Dữ liệu gửi: "TEST COWORK", số `0900 000 001`, UTM `cowork / test / kiem-tra`.
  - Trình duyệt gửi đúng **1** yêu cầu. Apps Script trả `{"ok":true,"id":"2_ABaOnu…"}`, tức là mã câu trả lời Google Form tạo ra.
  - Trong lúc chờ, nút hiện "Đang gửi đăng ký…" và bị khoá.
  - Trang tự chuyển sang `thank-you.html` lúc 16:17:35, sau khi nhận xác nhận.
  - Trang cảm ơn hiện đủ thông tin VietinBank. Nội dung chuyển khoản tự điền là `TV 0900000001`.
  - QR tải đủ ảnh gốc 520 px. Chụp màn hình QR rồi giải mã ra `http://zaloapp.com/qr/p/1gkhg6prw7wk5`, và nút "Mở Zalo" trỏ cùng link.
  - Trước đó đã gửi một yêu cầu thiếu ô đồng ý bằng curl để kiểm tra Web App. Yêu cầu này bị từ chối (`invalid`) nên không ghi gì.
- **Form trên web → Apps Script → thank-you (04/12/2026)**, Chrome headless ở 1440 px và 390 px, với máy chủ giả lập có chống trùng giống bản thật:
  - CTA ở hero và thanh cố định cuộn tới form trong `#dang-ky`.
  - Chưa có endpoint: báo "chưa mở", không gửi gì đi.
  - Máy chủ báo lỗi: giữ đủ dữ liệu, không chuyển trang. Gửi lại dùng **cùng** `submissionId`, máy chủ lưu **1** bản ghi, rồi trang mới chuyển sang thank-you.
  - Bấm gửi 3 lần liên tục (máy chủ chậm 2 giây): chỉ **1** yêu cầu được gửi. Nút hiện "Đang gửi đăng ký…" và bị khoá.
  - Hết thời gian chờ dù máy chủ đã lưu: không chuyển trang. Gửi lại thì máy chủ trả `duplicate`, vẫn **1** bản ghi, rồi mới chuyển trang.
  - Mất mạng hoặc phản hồi HTML (không phải JSON): báo lỗi, không chuyển trang.
  - Trang cảm ơn tự điền `TV 0912345678`, số điện thoại không nằm trong URL.
  - `form-bridge.gs` chạy với FormApp giả lập:
    - ghép đúng 4 câu hỏi (hộp kiểm hoặc trắc nghiệm);
    - chống trùng theo id;
    - từ chối số sai, thiếu ô đồng ý hoặc thiếu id;
    - báo lỗi khi form đóng hoặc thiếu câu hỏi.
  - **Chưa chạy trên Google Apps Script và Google Form thật.**
- **Hai trang + Google Form (04/12/2026)**, Chrome headless ở 1440 px và 390 px:
  - Cả 4 nút "Đăng ký khóa học" cuộn tới khối đăng ký cuối trang.
  - Chưa có `googleForm.url`: nút ẩn, trang báo đang cập nhật, có link Zalo.
  - Có link Google Form giả lập: nút "Đăng ký & để lại thông tin" mở link trong tab mới.
  - `thank-you.html`: tiêu đề và 3 bước đúng; sao chép số tài khoản đúng.
  - Ô nhập lại số điện thoại báo lỗi khi nhập sai. Nhập `+84 912 345 678` thì ra nội dung `TV 0912345678` và sao chép được.
  - Khi nhập số, trang **không phát sinh yêu cầu mạng nào** và URL không đổi.
  - Trên trang cảm ơn, nút "Mở Zalo" trỏ đúng `zalo.url`. Chụp màn hình QR rồi giải mã ra đúng `http://zaloapp.com/qr/p/1gkhg6prw7wk5`.
  - Không có lỗi JavaScript trên cả hai trang.
  - **Chưa thử với Google Form thật**, vì chưa có link.
- **Luồng Zalo (04/12/2026)**, Chrome headless ở 1440 px và 390 px:
  - Nút Zalo ở hero nằm trong màn hình đầu (đáy nút ở 476 px trên desktop, 474 px trên mobile).
  - Bốn nút Zalo (hero, khung thông tin, lộ trình, thanh cố định) đều cuộn thẳng tới khối QR, không đi qua form.
  - Form nằm cuối trang, sau phần người dạy và khối Zalo.
  - QR hiện trên nền trắng, không filter, mask hay bo góc, rộng 264 px (ảnh gốc 520 px). Chụp màn hình rồi giải mã lại ra đúng `http://zaloapp.com/qr/p/1gkhg6prw7wk5`.
  - Form khi chưa có endpoint: báo chưa mở, không gửi gì đi.
  - Dịch vụ form giả lập trả lỗi: giữ dữ liệu, nút Zalo vẫn dùng được.
  - Dịch vụ giả lập lưu thành công: hiện đúng câu thông báo, hiện lại QR, không còn thông tin chuyển khoản.
  - Thử với một link Zalo giả lập: các nút mở tab mới; sau khi gửi form, trang tự chuyển sang Zalo và vẫn còn nút "Mở Zalo".
  - Bật giảm chuyển động thì không có animation nào chạy. Không có lỗi JavaScript.
  - Sau khi điền `zalo.url`: cả 4 nút mở `zaloapp.com/qr/p/1gkhg6prw7wk5` trong tab mới, trang gốc không đổi. Nút "Mở Zalo" hiện cạnh QR. Lưu form thành công thì trang tự chuyển sang Zalo.
  - **Chưa quét bằng điện thoại thật.**
- **Luồng đăng ký (03/12/2026)**, Chrome headless ở 1440 px và 390 px, có giả lập dịch vụ nhận form:
  - CTA ở hero và trên thanh cố định đều cuộn đến form và đặt con trỏ vào ô Họ tên.
  - Bỏ trống thì hiện 3 lỗi tiếng Việt. Sửa xong một ô rồi bấm ngay vào checkbox vẫn tick được: đã sửa lỗi form tự nhảy khi kiểm tra lại.
  - Chưa có endpoint: báo "Form đăng ký chưa mở", không gửi gì đi, giữ dữ liệu đã nhập.
  - Dịch vụ trả lỗi: báo lỗi, giữ cả 3 ô đã nhập, nút "Gửi đăng ký" bấm lại được, không phát sự kiện đo.
    Gửi lại thành công: hiện đúng lời báo, nội dung chuyển khoản `TV 0912345678`, phát sự kiện `registration_saved` đúng 1 lần.
  - Sao chép nội dung, số tài khoản và số Zalo đều ghi đúng vào clipboard. Các thao tác này không phát sự kiện nào.
  - Chưa có `zaloAssistantUrl`: hiện số Zalo và nút sao chép. Có link thì hiện nút "Gửi ảnh giao dịch qua Zalo trợ lý", mở tab mới.
  - UTM từ URL được gửi kèm lượt đăng ký. URL không có UTM thì các trường này để trống. Trình duyệt không gửi trường trạng thái nào.
  - Quét mã công khai không thấy link nhóm Zalo nào.
- **`apps-script/Code.gs`** chạy thử với một Google Sheet giả lập trong Node:
  - Lượt mới luôn ở "Chờ thanh toán" với học phí 500.000, kể cả khi trình duyệt cố gửi trạng thái hoặc học phí khác.
  - Số điện thoại sai hoặc không đồng ý thì bị từ chối.
  - Bảng chặn "Đã mời vào nhóm Zalo" khi chưa xác nhận học phí, và tự điền ngày xác nhận, ngày mời.
  - Nội dung có công thức Sheet (ví dụ `=HYPERLINK`) được lưu thành chữ thường.
  - **Chưa chạy trên Google Apps Script thật.**
- Bản thiết kế lại (02/12/2026) đã render ở 1440 px và 390 px, có ảnh chụp toàn trang trong thư mục `../anh-chup-demo/`. Không tràn ngang.
  Ở 390 px, nút đăng ký nằm ở 534–586 px, trong màn hình đầu tiên (844 px), và mặt Thầy Hoà nằm trọn trong khung.
- Ở 390 px và 1440 px (Chrome headless):
  - CTA cuộn đúng đến form.
  - Khi đứng ở nút gửi, thanh cố định tự ẩn nên không che nút.
  - Ở cuối trang, footer kết thúc ngay trên thanh cố định.
  - Sao chép số tài khoản ghi đúng vào clipboard.
  - Không có lỗi JavaScript.
- CTA ở hero và trên thanh cố định cuộn đến form và đặt con trỏ vào ô Họ tên.
- Bấm gửi khi bỏ trống thì hiện lỗi tiếng Việt cho cả 3 trường bắt buộc.
- Số điện thoại: chấp nhận `0912345678`, `+84 912 345 678`, `0785.279.314`; từ chối `912345678`, `84912345678`, `09123` và số nước ngoài.
- Khi chưa có endpoint, trang không báo thành công và thông tin đã điền được giữ nguyên.
- Giả lập dịch vụ trả lỗi: trang báo lỗi và giữ dữ liệu. Giả lập dịch vụ trả `{"ok": true}`: trang hiện hướng dẫn chuyển khoản với nội dung `TV 0912345678`.
- Nút sao chép số tài khoản hoạt động (có cách dự phòng khi trình duyệt chặn Clipboard API).
- Thanh cố định ẩn khi đang ở khối đăng ký. Đáy trang chừa đúng chiều cao thanh nên thanh không che footer.
- Phản hồi mẫu chỉ hiện ở chế độ xem trước trên máy; bản công khai ẩn cả hai khối.
- CSS có hỗ trợ `prefers-reduced-motion` (tắt cuộn mượt và hiệu ứng chuyển động), nhưng phần này chưa được kiểm tra trên trình duyệt.

## 7. Còn cần điền để mở đăng ký thật
- [x] Đã cài `apps-script/form-bridge.gs` vào Google Form "Đăng ký khóa Tử Vi 2027 — 2 buổi Zoom". `kiemTraForm` báo OK và Web App đã triển khai (04/12/2026).
- [x] Đã điền `registration.endpoint`: Web App `…AKfycbx2pGc2…/exec`.
- [x] Đã gửi lượt thử "TEST COWORK" lúc 16:17:29 ngày 04/12/2026 (giờ VN). **Còn việc:** xác nhận lượt này có trong Form và Sheet, rồi xoá nó.
- [ ] (Không bắt buộc) `googleForm.url`: link Google Form dành cho người điền, chỉ dùng làm nút dự phòng khi chưa có endpoint.
- [x] `zalo.url`: đã điền link của mã QR, được xác nhận ngày 04/12/2026.
- [ ] `zalo.phone`: chỉ điền khi đã xác nhận số Zalo công khai.
- [ ] Trợ lý nắm quy trình trạng thái và nhắc ở mục 4.3–4.4.
- [x] `schedule.dates`: khai giảng 15–16/01/2027 (Thứ Sáu và Thứ Bảy), anh Hoà chốt ngày 11/12/2026. Giờ học vẫn ghi "dự kiến" 20:00–22:30.
- [ ] `social.tiktok`, `social.fanpage`: URL thật (nếu muốn hiện).
- [ ] Phản hồi thật đã được duyệt (kèm `sourceUrl` nếu có).
