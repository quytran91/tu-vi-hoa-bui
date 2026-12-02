# Landing page — Tử Vi Hoà Bùi

Trang giới thiệu khóa **“Tự xem vận 2027 & Bí quyết đọc vị con người chỉ trong 2 buổi”** (Zoom) và nhận đăng ký.
Chỉ dùng HTML, CSS và JavaScript thuần, không cần build, chạy được trên GitHub Pages.

```
tu-vi-hoa-bui/
├── index.html     ← cấu trúc và nội dung các khối
├── styles.css     ← giao diện
├── config.js      ← MỌI THỨ CẦN CẬP NHẬT: lịch, học phí, Zalo, ngân hàng, MXH, phản hồi, endpoint form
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

## 4. Kết nối form đăng ký

GitHub Pages chỉ phục vụ file tĩnh nên cần một dịch vụ bên ngoài để nhận form. Trong `config.js`:
```js
registration: { type: "apps-script", endpoint: "" }
```
Khi `endpoint` còn trống, form hiện thông báo **“Form đăng ký chưa mở”**. Nếu người dùng bấm gửi, trang báo rõ thông tin *chưa được gửi* và giữ nguyên những gì họ đã điền.
Trang chỉ hiện màn hình thành công khi dịch vụ trả về JSON có `{"ok": true}`.

### Cách khuyên dùng: Google Apps Script → Google Sheet (miễn phí, dữ liệu nằm ngoài repository)

1. Tạo một Google Sheet mới, đặt tên `Dang ky Tu Vi 2027`.
2. Vào **Tiện ích mở rộng → Apps Script**, xoá mã mẫu, rồi dán đoạn sau:

```js
const SHEET_NAME = "DangKy";

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return json({ ok: true });            // bẫy spam
    const name = String(d.name || "").trim().slice(0, 120);
    const phone = String(d.phone || "").replace(/\D/g, "");
    if (!name || !/^0\d{9}$/.test(phone) || d.consent !== true) {
      return json({ ok: false, error: "invalid" });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(["Thời gian", "Họ tên", "SĐT Zalo", "Câu hỏi 2027", "Nội dung CK", "Học phí", "Trang", "Đã đối chiếu"]);
    }
    const safe = v => (/^[=+\-@]/.test(v) ? "'" + v : v); // chống chèn công thức
    sh.appendRow([new Date(), safe(name), "'" + phone, safe(String(d.question || "").slice(0, 2000)),
                  "TV " + phone, d.fee, d.page, ""]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
```

3. Bấm **Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web**.
   *Thực thi dưới dạng:* **Tôi**. *Người có quyền truy cập:* **Bất kỳ ai**. Bấm **Triển khai** và cấp quyền.
4. Sao chép URL dạng `https://script.google.com/macros/s/…/exec` rồi dán vào `registration.endpoint`.
5. Mỗi lần sửa mã Apps Script, vào **Quản lý triển khai → Chỉnh sửa → Phiên bản mới** để URL cũ dùng mã mới.

Trang gửi dữ liệu với `Content-Type: text/plain` để Apps Script nhận được mà không bị chặn CORS.
URL web app không phải khoá bí mật nên để trong `config.js` không sao. Đừng đặt mật khẩu hay token vào `config.js`.

### Cách khác: Formspree
Tạo form trên formspree.io, rồi đặt `type: "formspree"` và `endpoint: "https://formspree.io/f/xxxx"`. Formspree trả về `{"ok": true}` nên trang hoạt động ngay.

## 5. Bật GitHub Pages

1. Tạo repository mới (ví dụ `tu-vi-hoa-bui`), rồi tải **toàn bộ nội dung thư mục này** lên nhánh `main`. `index.html` phải nằm ở thư mục gốc của repo.
2. Vào **Settings → Pages → Build and deployment**: chọn *Source* là **Deploy from a branch**, *Branch* là **main** / **/(root)**, rồi bấm **Save**.
3. Sau 1–2 phút, trang có ở `https://<username>.github.io/tu-vi-hoa-bui/`.

**Chạy thử trên máy:** trong thư mục này, chạy `python -m http.server 8000` rồi mở `http://localhost:8000`.

## 6. Đã kiểm tra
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
- [ ] `registration.endpoint`: URL Apps Script hoặc Formspree. **Đây là việc bắt buộc.**
- [ ] `schedule.dates`: ngày học chính thức.
- [ ] `social.tiktok`, `social.fanpage`: URL thật (nếu muốn hiện).
- [ ] Phản hồi thật đã được duyệt (kèm `sourceUrl` nếu có).
- [ ] `bank.qrImage`: mã QR chuyển khoản (không bắt buộc).
