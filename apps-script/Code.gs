/**
 * Nhận đăng ký khóa Tử Vi Hoà Bùi → Google Sheet (nơi trợ lý theo dõi trạng thái).
 *
 * Cách dùng: xem README, mục "Kết nối form đăng ký".
 *  1. Tạo Google Sheet → Tiện ích mở rộng → Apps Script → dán toàn bộ tệp này.
 *  2. Chạy hàm caiDatBang() một lần (cấp quyền) để tạo tiêu đề, danh sách trạng thái, màu.
 *  3. Triển khai → Ứng dụng web → Thực thi dưới dạng: Tôi; Quyền truy cập: Bất kỳ ai.
 *  4. Dán URL /exec vào config.js → registration.endpoint.
 *
 * Nguyên tắc:
 *  - Mọi lượt mới LUÔN ghi "Chờ thanh toán". Trang web không gửi và không thể đổi trạng thái.
 *  - Chỉ trợ lý đổi trạng thái bằng tay trong Sheet, sau khi đối chiếu giao dịch.
 *  - Không lưu link nhóm Zalo kín ở đây hay trên web.
 */

var SHEET_NAME = 'DangKy';
var STATUS = {
  CHO: 'Chờ thanh toán',
  DA_XAC_NHAN: 'Đã xác nhận học phí',
  DA_MOI: 'Đã mời vào nhóm Zalo',
  HUY: 'Huỷ / không tiếp tục'
};
var HEADERS = [
  'Thời gian đăng ký', 'Họ tên', 'SĐT Zalo', 'Câu hỏi 2027', 'Nội dung CK cần khớp', 'Học phí',
  'Trạng thái', 'Ngày xác nhận học phí', 'Ngày mời nhóm Zalo',
  'Số lần nhắc', 'Lần nhắc gần nhất', 'Ghi chú trợ lý',
  'utm_source', 'utm_medium', 'utm_campaign', 'Trang', 'Mã đăng ký'
];
var COL = {}; HEADERS.forEach(function (h, i) { COL[h] = i + 1; });

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true });                         // bẫy spam: bỏ qua lặng lẽ
    var name = clean_(d.name, 120);
    var phone = String(d.phone || '').replace(/\D/g, '');
    if (!name || !/^0\d{9}$/.test(phone) || d.consent !== true) return json_({ ok: false, error: 'invalid' });

    lock.waitLock(10000);
    var sh = sheet_();
    var id = 'TV' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMddHHmmss') + phone.slice(-3);
    var row = [];
    row[COL['Thời gian đăng ký'] - 1] = new Date();
    row[COL['Họ tên'] - 1] = safe_(name);
    row[COL['SĐT Zalo'] - 1] = "'" + phone;
    row[COL['Câu hỏi 2027'] - 1] = safe_(clean_(d.question, 2000));
    row[COL['Nội dung CK cần khớp'] - 1] = 'TV ' + phone;
    row[COL['Học phí'] - 1] = 500000;                                    // giá do máy chủ quyết định, không lấy từ trình duyệt
    row[COL['Trạng thái'] - 1] = STATUS.CHO;                            // luôn bắt đầu ở "Chờ thanh toán"
    row[COL['Ngày xác nhận học phí'] - 1] = '';
    row[COL['Ngày mời nhóm Zalo'] - 1] = '';
    row[COL['Số lần nhắc'] - 1] = 0;
    row[COL['Lần nhắc gần nhất'] - 1] = '';
    row[COL['Ghi chú trợ lý'] - 1] = '';
    row[COL['utm_source'] - 1] = safe_(clean_(d.utm_source, 100));
    row[COL['utm_medium'] - 1] = safe_(clean_(d.utm_medium, 100));
    row[COL['utm_campaign'] - 1] = safe_(clean_(d.utm_campaign, 100));
    row[COL['Trang'] - 1] = safe_(clean_(d.page, 300));
    row[COL['Mã đăng ký'] - 1] = id;
    sh.appendRow(row);
    SpreadsheetApp.flush();                                              // chỉ báo ok sau khi đã ghi
    return json_({ ok: true, id: id });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* không giữ khoá */ }
  }
}

/** Chạy một lần sau khi dán mã: tạo tiêu đề, danh sách trạng thái, màu và bộ lọc. */
function caiDatBang() {
  var sh = sheet_();
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#2C1C3B').setFontColor('#F6EFF7');
  sh.setFrozenRows(1);
  var max = sh.getMaxRows();
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInList([STATUS.CHO, STATUS.DA_XAC_NHAN, STATUS.DA_MOI, STATUS.HUY], true)
    .setAllowInvalid(false).build();
  sh.getRange(2, COL['Trạng thái'], max - 1, 1).setDataValidation(rule);
  var r = sh.getRange(2, 1, max - 1, HEADERS.length);
  var colLetter = String.fromCharCode(64 + COL['Trạng thái']);
  var cf = function (status, color) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=$' + colLetter + '2="' + status + '"').setBackground(color).setRanges([r]).build();
  };
  sh.setConditionalFormatRules([cf(STATUS.CHO, '#FFF4D6'), cf(STATUS.DA_XAC_NHAN, '#E3F1E1'), cf(STATUS.DA_MOI, '#E6DDF2'), cf(STATUS.HUY, '#EEEEEE')]);
  if (!sh.getFilter()) sh.getRange(1, 1, max, HEADERS.length).createFilter();
}

/**
 * Trigger đơn giản: khi trợ lý đổi cột Trạng thái.
 *  - Ghi ngày xác nhận / ngày mời tự động.
 *  - Chặn "Đã mời vào nhóm Zalo" nếu chưa có "Đã xác nhận học phí" (đúng thứ tự đối chiếu).
 */
function onEdit(e) {
  if (!e || !e.range) return;
  var sh = e.range.getSheet();
  if (sh.getName() !== SHEET_NAME || e.range.getColumn() !== COL['Trạng thái'] || e.range.getRow() < 2 || e.range.getNumRows() > 1) return;
  var row = e.range.getRow(), v = e.value, now = new Date();
  var confirmed = sh.getRange(row, COL['Ngày xác nhận học phí']);
  if (v === STATUS.DA_XAC_NHAN && !confirmed.getValue()) confirmed.setValue(now);
  if (v === STATUS.DA_MOI) {
    if (!confirmed.getValue()) {
      e.range.setValue(e.oldValue || STATUS.CHO);
      SpreadsheetApp.getActive().toast('Cần đối chiếu và chọn "' + STATUS.DA_XAC_NHAN + '" trước khi mời vào nhóm.', 'Chưa xác nhận học phí', 6);
      return;
    }
    var invited = sh.getRange(row, COL['Ngày mời nhóm Zalo']);
    if (!invited.getValue()) invited.setValue(now);
  }
}

/** Menu nhỏ cho trợ lý: ghi nhận một lần nhắc cho các dòng đang chọn (chỉ dòng "Chờ thanh toán"). */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Tử Vi Hoà Bùi')
    .addItem('Ghi nhận đã nhắc (dòng đang chọn)', 'ghiNhanDaNhac')
    .addItem('Cài đặt bảng (chạy 1 lần)', 'caiDatBang')
    .addToUi();
}
function ghiNhanDaNhac() {
  var sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== SHEET_NAME) return;
  var sel = sh.getActiveRange(), n = 0;
  for (var r = sel.getRow(); r < sel.getRow() + sel.getNumRows(); r++) {
    if (r < 2 || sh.getRange(r, COL['Trạng thái']).getValue() !== STATUS.CHO) continue;  // đã xác nhận thì dừng nhắc
    var c = sh.getRange(r, COL['Số lần nhắc']);
    c.setValue((Number(c.getValue()) || 0) + 1);
    sh.getRange(r, COL['Lần nhắc gần nhất']).setValue(new Date());
    n++;
  }
  SpreadsheetApp.getActive().toast('Đã ghi nhận nhắc cho ' + n + ' dòng "Chờ thanh toán".', 'Nhắc hoàn tất', 4);
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}
function clean_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
function safe_(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }        // chống chèn công thức vào Sheet
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
