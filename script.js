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
    zalo: C.zaloAssistant,
    "bank-name": C.bank.name,
    account: C.bank.accountNumber,
    holder: C.bank.accountHolder,
  };
  $$("[data-bind]").forEach(function (el) {
    var k = el.getAttribute("data-bind");
    if (k in binds) el.textContent = binds[k];
  });
  var zaloUrl = isHttpUrl(C.zaloAssistantUrl) && /^https:/.test(C.zaloAssistantUrl) ? C.zaloAssistantUrl : "";
  $$("[data-bind-zalo-link]").forEach(function (a) {
    if (zaloUrl) { a.href = zaloUrl; a.target = "_blank"; a.rel = "noopener"; }
    else { a.removeAttribute("href"); a.classList.add("is-plain"); }
  });
  var zaloCta = $("[data-zalo-cta]"), zaloFallback = $("[data-zalo-fallback]");
  if (zaloUrl && zaloCta) { zaloCta.href = zaloUrl; zaloCta.hidden = false; if (zaloFallback) zaloFallback.hidden = true; }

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
  function focusFirstField() {
    var first = $("#f-name");
    if (first && !$("#reg-form").hidden) { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }
  }
  $$("[data-scroll-to]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var target = document.getElementById(a.getAttribute("data-scroll-to"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", "#" + target.id);
      setTimeout(focusFirstField, reduceMotion ? 0 : 600);
    });
  });

  /* ---------- Thanh cố định: chừa chỗ & ẩn khi đang ở form ---------- */
  var sticky = $("#sticky-cta");
  function syncStickyHeight() {
    document.documentElement.style.setProperty("--sticky-h", sticky.querySelector(".sticky-cta__inner").offsetHeight + "px");
  }
  syncStickyHeight();
  window.addEventListener("resize", syncStickyHeight);
  if ("IntersectionObserver" in window) {
    var reg = $("#dang-ky");
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { sticky.classList.toggle("is-hidden", en.isIntersecting); });
    }, { threshold: 0, rootMargin: "0px 0px -35% 0px" }).observe(reg);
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
    var text = kind === "account" ? C.bank.accountNumber : kind === "zalo" ? String(C.zaloAssistant) : lastMemo;
    var said = { account: "Đã sao chép số tài khoản ", zalo: "Đã sao chép số Zalo trợ lý ", memo: "Đã sao chép nội dung: " };
    copyText(text).then(function () {
      showToast((said[kind] || "Đã sao chép: ") + text);
    }, function () {
      showToast("Không sao chép được, bạn vui lòng chép tay: " + text);
    });
  });

  /* ---------- Form ---------- */
  var form = $("#reg-form");
  var statusEl = $("#form-status");
  var submitBtn = $("#f-submit");
  var R = C.registration || {};
  function endpointReady() { return isHttpUrl(R.endpoint) && /^https:/.test(R.endpoint); }
  if (!endpointReady()) $("[data-form-closed]").hidden = false;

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
    setStatus("");
    if (!validate()) return;

    if (!endpointReady()) {
      setStatus("Form hiện chưa nhận đăng ký nên thông tin của bạn CHƯA được gửi đi. Bạn vui lòng nhắn Zalo Trợ lý " + C.zaloAssistant + " để giữ chỗ. Thông tin bạn đã điền vẫn được giữ nguyên.", true);
      return;
    }
    if (form.website.value) return; // bot

    var phone = normalizePhone(form.phone.value);
    var payload = {
      name: form.name.value.trim(),
      phone: phone,
      question: form.question.value.trim(),
      consent: true,
      course: C.courseName,
      fee: C.fee,
      transferMemo: C.bank.transferPrefix + " " + phone,
      page: location.origin + location.pathname,
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
      submittedAt: new Date().toISOString(),
    };

    submitBtn.disabled = true;
    var label = submitBtn.querySelector(".btn__label");
    var oldLabel = label.innerHTML;
    label.textContent = "Đang gửi đăng ký…";

    send(payload).then(function () {
      lastMemo = payload.transferMemo;
      $("[data-success-memo]").textContent = lastMemo;
      form.hidden = true;
      var closed = $("[data-form-closed]"); if (closed) closed.hidden = true;
      trackRegistrationSaved();
      var ok = $("#reg-success");
      ok.hidden = false;
      ok.focus();
      ok.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }).catch(function (err) {
      var msg = err && err.name === "AbortError"
        ? "Máy chủ phản hồi quá lâu nên đăng ký chưa được ghi nhận."
        : "Gửi đăng ký chưa thành công.";
      setStatus(msg + " Thông tin bạn điền vẫn còn nguyên — bạn vui lòng bấm gửi lại, hoặc nhắn Zalo Trợ lý " + C.zaloAssistant + ".", true);
      console.warn("Lỗi gửi form:", err);
    }).then(function () {
      submitBtn.disabled = false;
      label.innerHTML = oldLabel;
    });
  });
})();
