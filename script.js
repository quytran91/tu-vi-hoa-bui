(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  if (!C) { console.error("Thiếu config.js"); return; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Định dạng ---------- */
  function formatVnd(n) { return Number(n).toLocaleString("vi-VN").replace(/,/g, ".") + "đ"; }
  var WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d) ? null : d;
  }
  function dd(n) { return (n < 10 ? "0" : "") + n; }
  function dateShort(d) { return dd(d.getDate()) + "/" + dd(d.getMonth() + 1); }
  function dateLong(d) { return WEEKDAYS[d.getDay()] + ", " + dateShort(d) + "/" + d.getFullYear(); }

  var S = C.schedule || {};
  var dates = (S.dates || []).map(parseDate).filter(Boolean);
  var feeText = formatVnd(C.fee);

  function isHttpUrl(u) {
    try { var x = new URL(u); return x.protocol === "https:" || x.protocol === "http:"; } catch (e) { return false; }
  }

  /* ---------- Đổ dữ liệu cấu hình vào trang ---------- */
  var binds = {
    fee: feeText,
    sessions: String(S.sessions || 2),
    time: (S.timeStart || "") + " – " + (S.timeEnd || ""),
    tz: S.timezoneLabel || "giờ Việt Nam",
    tentative: S.timeIsTentative ? "dự kiến" : "",
    dates: dates.length ? dates.map(dateShort).join(" & ") + "/" + dates[0].getFullYear() : "Lịch học sẽ được cập nhật",
    "dates-long": dates.length ? dates.map(dateLong).join("; ") : "lịch cụ thể sẽ được cập nhật",
    "zalo-label": (C.zalo && C.zalo.label) || "Hỗ trợ đăng ký qua Zalo",
    "bank-name": C.bank.name,
    account: C.bank.accountNumber,
    holder: C.bank.accountHolder,
  };
  $$("[data-bind]").forEach(function (el) {
    var k = el.getAttribute("data-bind");
    if (k in binds) el.textContent = binds[k];
  });

  /* ---------- Nguồn khách (UTM) ---------- */
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"];
  var utm = (function () {
    var out = {}, q = new URLSearchParams(location.search), stored = {};
    try { stored = JSON.parse(sessionStorage.getItem("tvhb_utm") || "{}") || {}; } catch (e) { stored = {}; }
    var fromUrl = UTM_KEYS.some(function (k) { return q.get(k); });
    UTM_KEYS.forEach(function (k) {
      var v = fromUrl ? (q.get(k) || "") : (stored[k] || "");
      out[k] = String(v).replace(/[^\w\-.~+ ]/g, "").slice(0, 100);
    });
    if (fromUrl) { try { sessionStorage.setItem("tvhb_utm", JSON.stringify(out)); } catch (e) { /* bỏ qua */ } }
    return out;
  })();

  /* ---------- Đo lường: chỉ báo "đã gửi đăng ký" SAU KHI dịch vụ xác nhận đã lưu ----------
     Không có sự kiện nào cho thanh toán ở trang này: học phí chỉ được xác nhận
     khi trợ lý đối chiếu trong bảng đăng ký. */
  function trackRegistrationSaved() {
    var detail = { event: "registration_saved", course_fee: C.fee, utm_source: utm.utm_source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign };
    try { window.dispatchEvent(new CustomEvent("tvhb:registration_saved", { detail: detail })); } catch (e) { /* bỏ qua */ }
    if (Array.isArray(window.dataLayer)) window.dataLayer.push(detail);
    if (typeof window.fbq === "function") window.fbq("track", "Lead");
    if (typeof window.ttq === "object" && window.ttq && typeof window.ttq.track === "function") window.ttq.track("SubmitForm");
  }

  function trackZalo(how) {
    var detail = { event: "zalo_click", how: how, utm_source: utm.utm_source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign };
    try { window.dispatchEvent(new CustomEvent("tvhb:zalo_click", { detail: detail })); } catch (e) { /* bỏ qua */ }
    if (Array.isArray(window.dataLayer)) window.dataLayer.push(detail);
    if (typeof window.fbq === "function") window.fbq("track", "Contact");
  }

  var Z = C.zalo || {};
  var zaloUrl = isHttpUrl(Z.url) && /^https?:\/\/(zalo\.me|zaloapp\.com|chat\.zalo\.me)\//i.test(Z.url) ? Z.url : "";
  var zaloPhone = /^0\d{9}$/.test(String(Z.phone || "")) ? String(Z.phone) : "";
  // Mọi nút "Nhắn Zalo để đăng ký"
  $$("[data-zalo-go]").forEach(function (a) {
    if (zaloUrl) { a.href = zaloUrl; a.target = "_blank"; a.rel = "noopener"; a.removeAttribute("data-scroll-to"); }
    else { a.href = "#lien-he-zalo"; a.setAttribute("data-scroll-to", "lien-he-zalo"); }
    a.addEventListener("click", function () { trackZalo(zaloUrl ? "open" : "scroll_to_qr"); });
  });
  // Nút "Mở Zalo" cạnh QR và ở trạng thái sau khi gửi form: chỉ hiện khi có link đã xác nhận
  $$("[data-zalo-open]").forEach(function (a) {
    if (zaloUrl) { a.href = zaloUrl; a.hidden = false; a.addEventListener("click", function () { trackZalo("open"); }); }
  });
  // Ảnh QR thật (không chỉnh ảnh)
  $$("[data-zalo-qr]").forEach(function (img) {
    if (Z.qr && /^[\w\-./]+\.(png|jpe?g|webp|svg)$/i.test(Z.qr)) img.src = Z.qr; else img.closest("[data-zalo-qr-wrap]").hidden = true;
  });
  // Số Zalo: chỉ hiện khi đã xác nhận trong config
  $$("[data-zalo-phone]").forEach(function (el) { if (zaloPhone) { el.textContent = zaloPhone; el.closest("[data-zalo-phone-wrap]").hidden = false; } });

  /* ---------- Ảnh trang trí tuỳ chọn ---------- */
  var IMG = C.images || {};
  function setImageVar(name, path) {
    if (!path || !/^[\w\-./]+\.(webp|jpe?g|png|avif)$/i.test(path)) return;
    document.documentElement.style.setProperty(name, 'url("' + path + '")');
  }
  setImageVar("--hero-backdrop", IMG.heroBackdrop);
  setImageVar("--band-image", IMG.registerBand);

  /* ---------- Video giới thiệu: chỉ tải khi người xem bấm phát ----------
     config.video.youtube: link YouTube; hoặc config.video.src: tệp .mp4 (đặt trong assets/).
     Chưa có cả hai → giữ chân dung tĩnh và phần giới thiệu ngắn. */
  (function () {
    var V = C.video || {};
    var frame = $("[data-media-frame]"), btn = $("[data-video-play]");
    if (!frame || !btn) return;
    var yt = "";
    if (V.youtube && isHttpUrl(V.youtube)) {
      var m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(V.youtube);
      if (m) yt = m[1];
    }
    var mp4 = V.src && /^[\w\-./]+\.(mp4|webm)$/i.test(V.src) ? V.src : (V.src && isHttpUrl(V.src) && /^https:/.test(V.src) ? V.src : "");
    if (!yt && !mp4) return;
    if (V.poster && /^[\w\-./]+\.(webp|jpe?g|png)$/i.test(V.poster)) {
      var img = $(".media__img", frame); img.removeAttribute("srcset"); img.src = V.poster;
      var srcEl = $("source", frame); if (srcEl) srcEl.remove();
    }
    if (V.label) $(".media__play-text", btn).textContent = V.label;
    btn.hidden = false;
    btn.addEventListener("click", function () {
      frame.classList.add("is-video");
      frame.textContent = "";
      var el;
      if (yt) {
        el = document.createElement("iframe");
        el.src = "https://www.youtube-nocookie.com/embed/" + yt + "?autoplay=1&rel=0&playsinline=1";
        el.title = "Video giới thiệu khóa học";
        el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        el.allowFullscreen = true;
      } else {
        el = document.createElement("video");
        el.src = mp4; el.controls = true; el.autoplay = true; el.playsInline = true; el.preload = "auto";
      }
      frame.appendChild(el);
      try { el.focus(); } catch (e) { /* bỏ qua */ }
    }, { once: true });
  })();

  /* ---------- Mạng xã hội ---------- */
  var socials = [["tiktok", "TikTok"], ["fanpage", "Fanpage"]].filter(function (p) {
    return C.social && isHttpUrl(C.social[p[0]]);
  });
  if (socials.length) {
    $$("[data-social]").forEach(function (nav) {
      socials.forEach(function (p) {
        var a = document.createElement("a");
        a.href = C.social[p[0]]; a.target = "_blank"; a.rel = "noopener";
        a.textContent = p[1] + " ↗";
        nav.appendChild(a);
      });
      nav.hidden = false;
    });
  }

  /* ---------- Phản hồi ---------- */
  var host = location.hostname;
  var isLocal = location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "";
  var preview = isLocal && /(?:^|[?&])preview=1(?:&|$)/.test(location.search.slice(1));
  if (preview) $("#preview-flag").hidden = false;

  function renderFeedback(section) {
    var key = section.getAttribute("data-feedback");
    var block = C[key] || {};
    var items = (block.items || []).filter(function (it) {
      if (!it || !it.quote) return false;
      return preview ? true : (it.approved === true && !it.sample);
    });
    if (!items.length) { section.hidden = true; return; }
    var list = $("[data-feedback-list]", section);
    list.textContent = "";
    items.forEach(function (it) {
      var fig = document.createElement("figure");
      fig.className = "quote";
      if (it.sample) {
        var tag = document.createElement("span");
        tag.className = "quote__sample"; tag.textContent = "Phản hồi mẫu";
        fig.appendChild(tag);
      }
      var bq = document.createElement("blockquote");
      bq.textContent = it.quote;
      fig.appendChild(bq);
      var cap = document.createElement("figcaption");
      var who = document.createElement("span");
      var parts = [];
      if (it.name) parts.push(it.name);
      if (it.source) parts.push((it.sample ? "Nguồn mẫu: " : "Nguồn: ") + it.source);
      who.textContent = parts.length ? "— " + parts.join(" · ") : "";
      cap.appendChild(who);
      if (isHttpUrl(it.sourceUrl)) {
        var a = document.createElement("a");
        a.className = "quote__link"; a.href = it.sourceUrl; a.target = "_blank"; a.rel = "noopener";
        a.textContent = "Xem phản hồi gốc ↗";
        cap.appendChild(a);
      }
      if (cap.textContent.trim()) fig.appendChild(cap);
      list.appendChild(fig);
    });
    var more = $("[data-feedback-more]", section);
    if (more && isHttpUrl(block.moreUrl)) {
      var m = document.createElement("a");
      m.href = block.moreUrl; m.target = "_blank"; m.rel = "noopener";
      m.textContent = "Đọc thêm cảm nhận về Thầy Hoà ↗";
      more.appendChild(m); more.hidden = false;
    }
    section.hidden = false;
  }
  $$("[data-feedback]").forEach(renderFeedback);

  /* ---------- QR ---------- */
  if (C.bank.qrImage) {
    $$("[data-qr]").forEach(function (q) { $("img", q).src = C.bank.qrImage; q.hidden = false; });
  }

  /* ---------- Cuộn tới form ---------- */
  function focusTarget(target) {
    var rf = $("#reg-form");
    var el = rf && !rf.hidden && target.contains(rf) ? $("#f-name") : target;
    if (!el) return;
    if (el === target && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-scroll-to]");
    if (!a) return;
    (function () {
      var target = document.getElementById(a.getAttribute("data-scroll-to"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", "#" + target.id);
      setTimeout(function () { focusTarget(target); }, reduceMotion ? 0 : 600);
    })();
  });

  /* ---------- Thanh cố định: chừa chỗ & ẩn khi đang ở form ---------- */
  var sticky = $("#sticky-cta");
  function syncStickyHeight() {
    document.documentElement.style.setProperty("--sticky-h", sticky.querySelector(".sticky-cta__inner").offsetHeight + "px");
  }
  syncStickyHeight();
  window.addEventListener("resize", syncStickyHeight);
  if ("IntersectionObserver" in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      sticky.classList.toggle("is-hidden", seen.size > 0);
    }, { threshold: 0, rootMargin: "0px 0px -35% 0px" });
    ["lien-he-zalo", "dang-ky"].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- Toast & sao chép ---------- */
  var toast = $("#toast"), toastTimer;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add("is-on");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (res, rej) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }
  var lastMemo = C.bank.transferPrefix;
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var kind = btn.getAttribute("data-copy");
    var text = kind === "zalo" ? zaloPhone : kind === "account" ? C.bank.accountNumber : lastMemo;
    if (!text) return;
    var said = { account: "Đã sao chép số tài khoản ", zalo: "Đã sao chép số Zalo ", memo: "Đã sao chép nội dung: " };
    copyText(text).then(function () {
      showToast((said[kind] || "Đã sao chép: ") + text);
    }, function () {
      showToast("Không sao chép được, bạn vui lòng chép tay: " + text);
    });
  });

  /* ---------- Đăng ký ----------
     Luồng chính: form ngay tại #dang-ky → Apps Script (FormApp) ghi vào Google Form
     → máy chủ xác nhận đã lưu → chuyển sang thank-you.html.
     Dự phòng: nếu CHƯA có registration.endpoint nhưng có googleForm.url → hiện nút mở Google Form. */
  var REG = C.registration || {};
  var regReady = isHttpUrl(REG.endpoint) && /^https:\/\//.test(REG.endpoint);
  var G = C.googleForm || {};
  var gUrl = isHttpUrl(G.url) && /^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/.test(G.url) ? G.url : "";
  $$("[data-gform]").forEach(function (a) {
    if (!gUrl || regReady) return;
    a.href = gUrl; a.hidden = false;
    a.addEventListener("click", function () {
      var d = { event: "form_open", utm_source: utm.utm_source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign };
      try { window.dispatchEvent(new CustomEvent("tvhb:form_open", { detail: d })); } catch (e) { /* bỏ qua */ }
      if (Array.isArray(window.dataLayer)) window.dataLayer.push(d);
    });
  });
  if (!gUrl && !regReady && !$("#reg-form")) {
    $$("[data-gform-missing]").forEach(function (el) { el.hidden = false; });
    if (zaloUrl) $$("[data-gform-zalo]").forEach(function (el) { el.hidden = false; });
  }
  $$("[data-zalo-open-link]").forEach(function (a) { if (zaloUrl) a.href = zaloUrl; else a.removeAttribute("href"); });

  /* ---------- Form đăng ký ngay trên trang (#reg-form trong #dang-ky) ---------- */
  var form = $("#reg-form");
  if (form) (function () {
  var statusEl = $("#form-status");
  var submitBtn = $("#f-submit");
  var R = C.registration || {};
  function endpointReady() { return isHttpUrl(R.endpoint) && /^https:/.test(R.endpoint); }
  if (!endpointReady()) {
    $("[data-form-closed]").hidden = false;
    if (zaloUrl) $$("[data-gform-zalo]").forEach(function (el) { el.hidden = false; });
  }
  var THANK_YOU = "thank-you.html";   // đường dẫn tương đối, chạy đúng dưới /tu-vi-hoa-bui/

  // Mã lượt gửi: giữ nguyên khi gửi lại cùng dữ liệu (sau lỗi mạng) để máy chủ không tạo bản ghi trùng
  var pending = { key: "", id: "" };
  function newId() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, ""); } catch (e) { /* bỏ qua */ }
    var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function submissionIdFor(key) {
    if (pending.key !== key) { pending = { key: key, id: newId() }; }
    return pending.id;
  }
  var busy = false;

  function normalizePhone(raw) {
    var s = String(raw || "").replace(/[\s.\-()]/g, "");
    if (/^\+84/.test(s)) s = "0" + s.slice(3);
    else if (/^84\d{9}$/.test(s)) s = "0" + s.slice(2);
    return s;
  }
  function phoneValid(raw) {
    var s = String(raw || "").replace(/[\s.\-()]/g, "");
    if (!/^(0|\+84)/.test(s)) return false;
    return /^0[1-9]\d{8}$/.test(normalizePhone(s));
  }
  function setError(input, errId, msg) {
    var p = document.getElementById(errId);
    p.textContent = msg || "";
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }
  function validate() {
    var ok = true, first = null;
    var name = form.name, phone = form.phone, consent = form.consent;
    if (!name.value.trim() || name.value.trim().length < 2) {
      setError(name, "f-name-err", "Vui lòng nhập họ và tên."); ok = false; first = first || name;
    } else setError(name, "f-name-err", "");
    if (!phone.value.trim()) {
      setError(phone, "f-phone-err", "Vui lòng nhập số điện thoại dùng Zalo."); ok = false; first = first || phone;
    } else if (!phoneValid(phone.value)) {
      setError(phone, "f-phone-err", "Số điện thoại chưa đúng. Vui lòng nhập số Việt Nam bắt đầu bằng 0 hoặc +84, ví dụ 0912 345 678."); ok = false; first = first || phone;
    } else setError(phone, "f-phone-err", "");
    if (!consent.checked) {
      setError(consent, "f-consent-err", "Vui lòng đánh dấu đồng ý để BTC liên hệ về lượt đăng ký."); ok = false; first = first || consent;
    } else setError(consent, "f-consent-err", "");
    if (first) first.focus();
    return ok;
  }
  // Khi rời một ô đang báo lỗi: chỉ kiểm tra lại đúng ô đó, không chuyển con trỏ sang ô khác
  // (tránh form tự nhảy khiến cú bấm tiếp theo, ví dụ vào checkbox, bị trượt).
  function recheck(n) {
    var el = form[n], v = el.value.trim();
    if (n === "name") setError(el, "f-name-err", v.length >= 2 ? "" : "Vui lòng nhập họ và tên.");
    if (n === "phone") setError(el, "f-phone-err", !v ? "Vui lòng nhập số điện thoại dùng Zalo." : phoneValid(v) ? "" : "Số điện thoại chưa đúng. Vui lòng nhập số Việt Nam bắt đầu bằng 0 hoặc +84, ví dụ 0912 345 678.");
  }
  ["name", "phone"].forEach(function (n) {
    form[n].addEventListener("input", function () { if (form[n].getAttribute("aria-invalid")) recheck(n); });
    form[n].addEventListener("blur", function () { if (form[n].getAttribute("aria-invalid")) recheck(n); });
  });
  form.consent.addEventListener("change", function () { if (form.consent.checked) setError(form.consent, "f-consent-err", ""); });

  function setStatus(msg, isError) {
    statusEl.textContent = msg || "";
    statusEl.classList.toggle("is-error", !!isError);
  }

  function send(payload) {
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, R.timeoutMs || 15000) : null;
    var opts = { method: "POST", signal: ctrl ? ctrl.signal : undefined };
    if (R.type === "apps-script") {
      // text/plain = "simple request" → không bị chặn CORS preflight với Apps Script
      opts.headers = { "Content-Type": "text/plain;charset=utf-8" };
      opts.body = JSON.stringify(payload);
    } else {
      opts.headers = { "Content-Type": "application/json", "Accept": "application/json" };
      opts.body = JSON.stringify(payload);
    }
    return fetch(R.endpoint, opts).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.text().then(function (t) {
        var data = null;
        try { data = JSON.parse(t); } catch (e) { /* bỏ qua */ }
        // Chỉ coi là thành công khi dịch vụ xác nhận rõ ràng
        var confirmed = res.ok && data && (data.ok === true || data.result === "success");
        if (!confirmed) {
          var err = new Error((data && (data.error || data.message)) || ("HTTP " + res.status));
          throw err;
        }
        return data;
      });
    }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;                                   // chặn bấm gửi lặp khi đang chờ máy chủ
    setStatus("");
    if (!validate()) return;

    if (!endpointReady()) {
      setStatus("Form đăng ký hiện chưa mở nên thông tin của bạn CHƯA được gửi đi. Thông tin bạn đã điền vẫn được giữ nguyên.", true);
      return;
    }
    if (form.website.value) return; // bot

    var phone = normalizePhone(form.phone.value);
    var name = form.name.value.trim(), question = form.question.value.trim();
    var payload = {
      submissionId: submissionIdFor([name, phone, question].join("\u0001")),
      name: name,
      phone: phone,
      question: question,
      consent: true,
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
    };

    busy = true;
    submitBtn.disabled = true;
    submitBtn.setAttribute("aria-busy", "true");
    form.classList.add("is-sending");
    var label = submitBtn.querySelector(".btn__label");
    var oldLabel = label.innerHTML;
    label.textContent = "Đang gửi đăng ký…";

    send(payload).then(function () {
      // Máy chủ đã xác nhận lưu vào Google Form → mới chuyển trang.
      try { sessionStorage.setItem("tvhb_phone", phone); } catch (e2) { /* bỏ qua */ }
      trackRegistrationSaved();
      pending = { key: "", id: "" };
      label.textContent = "Đã gửi — đang chuyển trang…";
      window.location.assign(THANK_YOU);
    }).catch(function (err) {
      var code = err && err.message;
      var msg = err && err.name === "AbortError"
        ? "Chưa nhận được xác nhận từ máy chủ nên đăng ký có thể chưa được lưu."
        : code === "closed" ? "Form đăng ký đang tạm đóng."
        : code === "invalid" ? "Thông tin chưa hợp lệ, bạn kiểm tra lại họ tên và số điện thoại giúp nhé."
        : "Gửi đăng ký chưa thành công.";
      setStatus(msg + " Thông tin bạn điền vẫn còn nguyên — bạn có thể bấm \"Gửi đăng ký\" để thử lại (không bị ghi trùng).", true);
      console.warn("Lỗi gửi form:", err);
      busy = false;
      submitBtn.disabled = false;
      submitBtn.removeAttribute("aria-busy");
      form.classList.remove("is-sending");
      label.innerHTML = oldLabel;
    });
  });
  })();
})();
