/* Trang cảm ơn: hướng dẫn chuyển khoản + Zalo. Không gửi dữ liệu đi đâu, không đọc tham số URL. */
(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  if (!C) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function isHttpUrl(u) { try { var x = new URL(u); return x.protocol === "https:" || x.protocol === "http:"; } catch (e) { return false; } }
  function formatVnd(n) { return Number(n).toLocaleString("vi-VN").replace(/,/g, ".") + "đ"; }

  var B = C.bank || {}, Z = C.zalo || {};
  var binds = {
    fee: formatVnd(C.fee),
    "bank-name": B.name, account: B.accountNumber, holder: B.accountHolder, prefix: B.transferPrefix || "TV",
    "zalo-label": Z.label || "Hỗ trợ đăng ký qua Zalo",
  };
  $$("[data-bind]").forEach(function (el) { var k = el.getAttribute("data-bind"); if (binds[k]) el.textContent = binds[k]; });

  // Zalo: QR thật + nút "Mở Zalo" khi có link đã xác nhận
  var zaloUrl = isHttpUrl(Z.url) && /^https?:\/\/(zalo\.me|zaloapp\.com|chat\.zalo\.me)\//i.test(Z.url) ? Z.url : "";
  $$("[data-zalo-open]").forEach(function (a) { if (zaloUrl) { a.href = zaloUrl; a.hidden = false; } });
  $$("[data-zalo-qr]").forEach(function (img) {
    if (Z.qr && /^[\w\-./]+\.(png|jpe?g|webp|svg)$/i.test(Z.qr)) img.src = Z.qr; else img.closest("[data-zalo-qr-wrap]").hidden = true;
  });

  // Toast + sao chép
  var toast = $("#toast"), tt;
  function showToast(m) { toast.textContent = m; toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("is-on"); }, 2200); }
  function legacyCopy(text) {
    return new Promise(function (res, rej) {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }
  function copyText(t) { return navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(t).catch(function () { return legacyCopy(t); }) : legacyCopy(t); }

  // Nội dung chuyển khoản: tạo tại chỗ từ số khách nhập lại
  var phoneEl = $("#ty-phone"), errEl = $("#ty-phone-err"), out = $("[data-memo-out]"), memoEl = $("[data-memo]");
  var memo = "";
  function normalize(raw) {
    var s = String(raw || "").replace(/[\s.\-()]/g, "");
    if (/^\+84/.test(s)) s = "0" + s.slice(3);
    return s;
  }
  function update(showErr) {
    var raw = phoneEl.value.trim(), p = normalize(raw);
    var ok = /^(0|\+84)/.test(raw.replace(/\s/g, "")) && /^0[1-9]\d{8}$/.test(p);
    if (ok) {
      memo = binds.prefix + " " + p; memoEl.textContent = memo; out.hidden = false;
      errEl.textContent = ""; phoneEl.removeAttribute("aria-invalid");
    } else {
      memo = ""; out.hidden = true;
      if (showErr && raw) { errEl.textContent = "Số chưa đúng. Nhập số Việt Nam bắt đầu bằng 0 hoặc +84, ví dụ 0912 345 678."; phoneEl.setAttribute("aria-invalid", "true"); }
      else { errEl.textContent = ""; phoneEl.removeAttribute("aria-invalid"); }
    }
  }
  if (phoneEl) {
    phoneEl.addEventListener("input", function () { update(false); });
    phoneEl.addEventListener("blur", function () { update(true); });
    // Vừa đăng ký trên landing (cùng trình duyệt) → điền sẵn. Chỉ đọc sessionStorage, không đọc URL.
    try { var sp = sessionStorage.getItem("tvhb_phone"); if (sp) { phoneEl.value = sp; update(false); } } catch (e) { /* bỏ qua */ }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var kind = btn.getAttribute("data-copy");
    var text = kind === "account" ? B.accountNumber : memo;
    if (!text) return;
    copyText(text).then(function () {
      showToast(kind === "account" ? "Đã sao chép số tài khoản " + text : "Đã sao chép nội dung: " + text);
    }, function () { showToast("Không sao chép được, bạn vui lòng chép tay: " + text); });
  });
})();
