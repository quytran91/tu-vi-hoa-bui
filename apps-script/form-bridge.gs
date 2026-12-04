/**
 * Cầu nối website → Google Form (Tử Vi Hoà Bùi)
 *
 * Website (GitHub Pages) gửi đăng ký tới Web App này; script ghi câu trả lời VÀO GOOGLE FORM
 * bằng FormApp. Google Form tự đồng bộ sang Google Sheet đã liên kết — script KHÔNG ghi Sheet.
 *
 * CÀI ĐẶT (xem README mục 4.1):
 *  1. Mở Google Form (chế độ chỉnh sửa) → ⋮ → Trình chỉnh sửa tập lệnh → dán toàn bộ tệp này.
 *     (Script gắn trong Form → chỉ xin quyền với ĐÚNG form này: forms.currentonly.)
 *  2. Sửa bảng TIEU_DE_CAU_HOI bên dưới cho khớp chính xác tiêu đề câu hỏi trong Form.
 *  3. Chạy kiemTraForm() → xem Nhật ký thực thi: phải báo "OK — sẵn sàng".
 *  4. Triển khai → Tùy chọn triển khai mới → Ứng dụng web:
 *       Thực thi dưới dạng: Tôi · Người có quyền truy cập: Bất kỳ ai → copy URL /exec.
 *  5. Dán URL /exec vào config.js → registration.endpoint.
 *
 * CHỐNG TRÙNG: mỗi lượt gửi từ web có submissionId; nếu cùng id gửi lại (do mạng lỗi sau khi đã lưu),
 * script trả lại kết quả cũ, không tạo câu trả lời thứ hai.
 */

// Tiêu đề câu hỏi trong Google Form (so khớp không phân biệt hoa/thường, bỏ khoảng trắng thừa và dấu *)
var TIEU_DE_CAU_HOI = {
  name: 'Họ và tên',
  phone: 'Số điện thoại dùng Zalo',
  question: 'Điều bạn muốn hỏi về năm 2027',
  consent: 'Tôi đồng ý để BTC liên hệ qua điện thoại/Zalo về lượt đăng ký này',
  // Không bắt buộc: nếu Form có câu hỏi trả lời ngắn mang đúng các tiêu đề này, script sẽ điền nguồn khách.
  utm_source: 'utm_source',
  utm_medium: 'utm_medium',
  utm_campaign: 'utm_campaign'
};
var BAT_BUOC = ['name', 'phone', 'consent'];
var GIU_ID_TRONG_NGAY = 30;   // giữ dấu chống trùng 30 ngày

function form_() { return FormApp.getActiveForm(); }

function chuan_(s) { return String(s || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }

/** Tìm câu hỏi theo tiêu đề; trả về { key: Item } */
function mapCauHoi_(f) {
  var items = f.getItems(), out = {};
  Object.keys(TIEU_DE_CAU_HOI).forEach(function (k) {
    var want = chuan_(TIEU_DE_CAU_HOI[k]);
    for (var i = 0; i < items.length; i++) {
      if (chuan_(items[i].getTitle()) === want) { out[k] = items[i]; break; }
    }
  });
  return out;
}

/** Tạo ItemResponse đúng loại câu hỏi */
function traLoi_(item, value) {
  var T = FormApp.ItemType;
  switch (item.getType()) {
    case T.TEXT: return item.asTextItem().createResponse(String(value));
    case T.PARAGRAPH_TEXT: return item.asParagraphTextItem().createResponse(String(value));
    case T.CHECKBOX: {
      var c = item.asCheckboxItem(); return c.createResponse([c.getChoices()[0].getValue()]);
    }
    case T.MULTIPLE_CHOICE: {
      var m = item.asMultipleChoiceItem(); return m.createResponse(m.getChoices()[0].getValue());
    }
    case T.LIST: {
      var l = item.asListItem(); return l.createResponse(l.getChoices()[0].getValue());
    }
    default: throw new Error('Loại câu hỏi chưa hỗ trợ: ' + item.getType() + ' (' + item.getTitle() + ')');
  }
}

/** Chạy tay trong trình chỉnh sửa: kiểm tra cấu hình Form trước khi nối website. */
function kiemTraForm() {
  var f = form_(), m = mapCauHoi_(f), loi = [], canhBao = [];
  Logger.log('Form: %s', f.getTitle());
  Logger.log('Đang nhận câu trả lời: %s', f.isAcceptingResponses());
  if (!f.isAcceptingResponses()) loi.push('Form đang TẮT nhận câu trả lời.');
  try { Logger.log('Nơi lưu phản hồi (Sheet): %s', f.getDestinationId() || '(chưa liên kết)'); } catch (e) { canhBao.push('Chưa liên kết Google Sheet: Câu trả lời → biểu tượng Trang tính.'); }
  if (f.collectsEmail()) canhBao.push('Form đang thu thập email: câu trả lời gửi từ web sẽ mang email của chủ script hoặc để trống. Nên tắt (Cài đặt → Câu trả lời → Thu thập địa chỉ email: Không thu thập).');
  try { if (f.requiresLogin()) loi.push('Form đang yêu cầu đăng nhập (giới hạn trong tổ chức) — cần tắt.'); } catch (e) { /* tài khoản cá nhân không có tuỳ chọn này */ }
  f.getItems().forEach(function (it) {
    var req = false; try { req = it.getType() === FormApp.ItemType.TEXT ? it.asTextItem().isRequired() : it.getType() === FormApp.ItemType.PARAGRAPH_TEXT ? it.asParagraphTextItem().isRequired() : it.getType() === FormApp.ItemType.CHECKBOX ? it.asCheckboxItem().isRequired() : it.getType() === FormApp.ItemType.MULTIPLE_CHOICE ? it.asMultipleChoiceItem().isRequired() : false; } catch (e) {}
    var key = Object.keys(m).filter(function (k) { return m[k].getId() === it.getId(); })[0];
    Logger.log('- [%s]%s "%s" → %s', it.getType(), req ? ' (bắt buộc)' : '', it.getTitle(), key || '(web không điền)');
    if (req && !key) loi.push('Câu hỏi bắt buộc "' + it.getTitle() + '" không có trên web — bỏ bắt buộc hoặc thêm vào bảng TIEU_DE_CAU_HOI.');
  });
  BAT_BUOC.forEach(function (k) { if (!m[k]) loi.push('Không tìm thấy câu hỏi "' + TIEU_DE_CAU_HOI[k] + '" (' + k + ').'); });
  canhBao.forEach(function (c) { Logger.log('CẢNH BÁO: %s', c); });
  loi.forEach(function (c) { Logger.log('LỖI: %s', c); });
  Logger.log(loi.length ? 'CHƯA SẴN SÀNG — sửa các LỖI trên.' : 'OK — sẵn sàng nhận đăng ký từ website.');
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true, spam: true });                      // bẫy spam: không ghi
    var name = String(d.name || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    var phone = String(d.phone || '').replace(/\D/g, '');
    var question = String(d.question || '').trim().slice(0, 2000);
    var sid = String(d.submissionId || '');
    if (!name || name.length < 2 || !/^0[1-9]\d{8}$/.test(phone) || d.consent !== true || !/^[\w-]{12,64}$/.test(sid)) {
      return json_({ ok: false, error: 'invalid' });
    }
    lock.waitLock(15000);
    var props = PropertiesService.getScriptProperties();
    var seen = props.getProperty('sid_' + sid);
    if (seen) return json_({ ok: true, duplicate: true, id: seen.split('|')[0] });   // gửi lại sau lỗi mạng → không tạo bản ghi mới

    var f = form_();
    if (!f.isAcceptingResponses()) return json_({ ok: false, error: 'closed' });
    var m = mapCauHoi_(f);
    for (var i = 0; i < BAT_BUOC.length; i++) if (!m[BAT_BUOC[i]]) return json_({ ok: false, error: 'config' });

    var r = f.createResponse();
    r.withItemResponse(traLoi_(m.name, name));
    // Giữ số 0 đầu khi đồng bộ sang Sheet: ghi dạng có khoảng trắng 0912 345 678
    r.withItemResponse(traLoi_(m.phone, phone.slice(0, 4) + ' ' + phone.slice(4, 7) + ' ' + phone.slice(7)));
    if (question && m.question) r.withItemResponse(traLoi_(m.question, question));
    r.withItemResponse(traLoi_(m.consent, true));
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
      var v = String(d[k] || '').replace(/[^\w\-.~+ ]/g, '').slice(0, 100);
      if (v && m[k]) r.withItemResponse(traLoi_(m[k], v));
    });
    var saved = r.submit();                                                      // chỉ báo ok sau khi Form đã nhận
    props.setProperty('sid_' + sid, saved.getId() + '|' + Date.now());
    if (Math.random() < 0.05) donDau_(props);
    return json_({ ok: true, id: saved.getId() });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* bỏ qua */ }
  }
}

/** Xoá dấu chống trùng cũ hơn GIU_ID_TRONG_NGAY ngày */
function donDau_(props) {
  var all = props.getProperties(), han = Date.now() - GIU_ID_TRONG_NGAY * 864e5;
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('sid_') === 0 && Number(String(all[k]).split('|')[1] || 0) < han) props.deleteProperty(k);
  });
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
