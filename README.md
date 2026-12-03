# Landing page — Tử Vi Hoà Bùi

Trang giới thiệu khóa **“Tự xem vận 2027 & Bí quyết đọc vị con người chỉ trong 2 buổi”** (Zoom) và nhận đăng ký.
Chỉ dùng HTML, CSS và JavaScript thuần, không cần build, chạy được trên GitHub Pages.

```
tu-vi-hoa-bui/
├── index.html     ← cấu trúc và nội dung các khối
├── styles.css     ← giao diện
├── config.js      ← MỌI THỨ CẦN CẬP NHẬT: lịch, học phí, Zalo, ngân hàng, MXH, phản hồi, endpoint form
├── apps-script/Code.gs ← mã dán vào Google Apps Script: nhận form → Google Sheet + trạng thái
├── script.js      ← đổ dữ liệu từ config, kiểm tra form, gửi form, sao chép, thanh cố định
├── assets/        ← ảnh đã tối ưu
└── README.md
```

Mọi đường dẫn đều là đường dẫn tương đối nên trang chạy được ở `username.github.io/ten-repo/`.

---

## 1. Ảnh và lớp hình

| Section | Nguồn | Tệp trong `assets/` |
|---|---|---|
| Hero desktop (ảnh lớn bên phải) | Ảnh gốc `4255715f-…jpg`. Mép trái được nối thêm dải màu nhoè lấy từ cột ảnh sát mép, để ảnh tan dần vào nền chữ mà không lộ đường ráp | `thay-hoa-hero-rong-1100/1380.webp/.jpg` (preload) |
| Hero mobile | Ảnh gốc `4255715f-…jpg` vuông, có điểm cắt riêng | `thay-hoa-hero-640/960.webp/.jpg` (preload) |
| Hoạ tiết lá số trên hero | `ảnh mới tinh xảo hơn/1.png` (lá số khắc đồng, nền trong suốt) | `la-so-khac-dong-hero-600/900.webp` |
| Người dạy (nửa trái) | Ảnh gốc `98b57eb6-…jpg` | `thay-hoa-ban-lam-viec-800/1200.webp/.jpg` (lazy-load) |
| Mở phần Nội dung | Hình minh hoạ SVG: lá số trên giấy dó, đặt trên bàn gỗ | `la-so-khac.svg` (lazy-load) |
| Banner đầu khối đăng ký | `ảnh mới tinh xảo hơn/2.png` (gỗ tối bên trái, giấy dó có lá số in chìm bên phải) | `banner-dang-ky-tu-vi-v2-1000/1672.webp/.jpg` |
| Favicon | Ấn "紫" màu son | `favicon.svg` |

- Ảnh chỉ được cắt khung và thu nhỏ, không chỉnh khuôn mặt. Cả hai ảnh thật được chỉnh màu nhẹ cho đồng bộ: giảm bớt sắc xanh lá của cây, ấm hơn một chút, giữ màu da tự nhiên.
- Điểm cắt chân dung được đặt riêng cho từng màn hình bằng `object-position` trong `styles.css`:
  - Hero desktop: `26% 22%`. Hero mobile: `30% 18%`.
  - Người dạy desktop: `55% 32%`. Người dạy mobile: `58% 28%`.
- **Bảng màu** nằm trong biến CSS ở đầu `styles.css`:
  - tím mực `--ink #160F22`, tím mận `--plum #2C1C3B`, tím hoa cà `--lilac #C6ACDD`
  - hoa cà pha ngà `--lilac-ivory #F2EAF5`, ngà ánh tím `--ivory #F6EFF7`
  - vàng kim cổ `--gold #C6A35E`, vàng bắt sáng `--gold-hi #F0D79A`

  Vàng chỉ dùng cho "2027", nút CTA và giá trên thanh đăng ký. Nhãn nhỏ và chi tiết phụ dùng tím hoa cà.
  Hoạ tiết lá số đã được tô lại: viền kép và hoa thị bắt sáng, lưới 12 cung dịu hơn, không còn viền màu dư.
- Mép ảnh nào chạm nền đều tan dần bằng CSS `mask-image`: hero (trái và đáy), ảnh minh hoạ, ảnh giảng viên (phải, trên, dưới) và banner đăng ký (trên và đáy, tan vào đúng màu nền form). Chỗ nền giấy chuyển sang nền mực có lớp ánh sáng và vân sợi kéo qua mép nối.
- Hiệu ứng mở màn của hero dài khoảng 1 giây và chạy một lần: "Tự xem vận" hiện lên, rồi "2027" hiện sắc đồng kèm một vệt sáng lướt qua, cuối cùng là dòng phụ.
  CTA và học phí hiển thị ngay. Hiệu ứng chỉ bật khi có JavaScript và người xem không chọn giảm chuyển động (class `anim` trên thẻ `<html>`).
- Ảnh hero gốc chỉ có 960 px. Nếu có bản gốc lớn hơn (từ 1600 px), hãy xuất lại `thay-hoa-hero-960/1440` để ảnh nét hơn trên màn hình lớn.

**Thêm ảnh hậu cảnh ChatGPT (lớp riêng, chỉnh độc lập với chân dung).** Đặt tệp vào `assets/`, rồi điền vào `config.js`:
```js
images: {
  heroBackdrop: "assets/hero-hau-canh.webp",  // thư phòng phía sau chân dung hero
  registerBand: "assets/dai-giay-do.webp",    // dải ngang giấy dó trước khối đăng ký
}
```
Lớp chuyển tối về phía chữ vẫn nằm trên ảnh, nên chữ vẫn đọc được.
Ảnh dải đăng ký nên có vùng tối hoặc trống ở nửa trái, vì tiêu đề nằm ở đó.

**Thay hình minh hoạ lá số bằng ảnh chụp thật** (cận cảnh giấy, mực, bàn gỗ, ảnh ngang khoảng 3:2): đặt tệp `assets/can-canh-la-so.webp`,
rồi sửa `src` của thẻ `<img>` trong `.story__plate` ở `index.html`.

**Thay ảnh chân dung:** giữ nguyên tên tệp, hoặc sửa `src`/`srcset` trong `index.html`.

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

### 4.1 Hành trình của khách

1. Khách đến từ TikTok, Fanpage hoặc quảng cáo Facebook. Ngay màn hình đầu, khách thấy khóa học gồm 2 buổi Zoom, học phí 500.000đ, có thực hành và hỏi đáp trên lá số học viên.
2. Khách bấm **Đăng ký khóa học** (ở hero hoặc trên thanh cố định), trang cuộn xuống khối đăng ký.
   Đầu khối có ba bước: Điền thông tin → Chuyển khoản 500.000đ → Nhận lời mời vào nhóm Zalo sau khi được xác nhận.
3. Khách điền họ tên, số Zalo, câu hỏi (không bắt buộc), tick đồng ý để BTC liên hệ về lượt đăng ký, rồi bấm **Gửi đăng ký**.
4. **Chỉ khi dịch vụ nhận form trả về `{"ok": true}`** (đã ghi vào Google Sheet), trang mới hiện:
   - Lời báo "Đã nhận thông tin đăng ký. Bước tiếp theo là chuyển khoản học phí 500.000đ."
   - Thông tin VietinBank, nút **Sao chép số tài khoản** và nút **Sao chép nội dung**. Nội dung chuyển khoản có dạng `TV 0912345678`.
   - Phần **Gửi ảnh giao dịch qua Zalo trợ lý**. Nếu `config.js` có `zaloAssistantUrl`, đây là một nút mở Zalo. Nếu chưa có, trang hiện số `0785279314` kèm nút sao chép.
   - Lời nhắc: sau khi đối chiếu, trợ lý mời khách vào nhóm Zalo kín và gửi hướng dẫn lấy lá số cùng tài liệu chuẩn bị.
5. **Khi gửi lỗi hoặc quá thời gian chờ:** trang báo lỗi, giữ nguyên thông tin đã nhập để khách bấm gửi lại.
   **Khi chưa có endpoint:** trang báo rõ "Form đăng ký chưa mở" và không gửi gì đi.

**Link nhóm Zalo kín không có trong mã công khai** (HTML, JS, `config.js`, README, `apps-script/`). Trợ lý chỉ gửi link nhóm riêng cho từng người sau khi đã đối chiếu học phí.

### 4.2 Kết nối dịch vụ nhận form (Google Apps Script → Google Sheet)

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

## 5. Bật GitHub Pages

1. Tạo repository mới (ví dụ `tu-vi-hoa-bui`), rồi tải **toàn bộ nội dung thư mục này** lên nhánh `main`. `index.html` phải nằm ở thư mục gốc của repo.
2. Vào **Settings → Pages → Build and deployment**: chọn *Source* là **Deploy from a branch**, *Branch* là **main** / **/(root)**, rồi bấm **Save**.
3. Sau 1–2 phút, trang có ở `https://<username>.github.io/tu-vi-hoa-bui/`.

**Chạy thử trên máy:** trong thư mục này, chạy `python -m http.server 8000` rồi mở `http://localhost:8000`.

## 6. Đã kiểm tra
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
- [ ] `registration.endpoint`: URL Apps Script (mục 4.2). **Đây là việc bắt buộc.**
- [ ] `zaloAssistantUrl`: link Zalo chính thức của trợ lý (không bắt buộc). Đây không phải link nhóm kín.
- [ ] Trợ lý nắm quy trình trạng thái và nhắc ở mục 4.3–4.4.
- [ ] `schedule.dates`: ngày học chính thức.
- [ ] `social.tiktok`, `social.fanpage`: URL thật (nếu muốn hiện).
- [ ] Phản hồi thật đã được duyệt (kèm `sourceUrl` nếu có).
- [ ] `bank.qrImage`: mã QR chuyển khoản (không bắt buộc).
