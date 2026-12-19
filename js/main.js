(function () {
  var c = window.SITE_CONFIG || {};
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  $("#yr").textContent = new Date().getFullYear();
  $$("[data-phone-text]").forEach(function (e) { e.textContent = c.phoneDisplay || ""; });
  $$("[data-line-text]").forEach(function (e) { e.textContent = c.lineDisplay || ""; });
  $$("[data-hours]").forEach(function (e) { e.textContent = c.openHours || ""; });

  var tel = (c.phoneTel || "").replace(/[^0-9+]/g, "");
  var line = c.lineUrl || "";
  $$("[data-call]").forEach(function (a) { if (tel) a.href = "tel:" + tel; else a.setAttribute("aria-disabled", "true"); });
  $$("[data-line]").forEach(function (a) {
    if (line) { a.href = line; a.target = "_blank"; a.rel = "noopener"; } else a.setAttribute("aria-disabled", "true");
  });
  if (tel && line) $("#contactHint").style.display = "none";

  // ----- แบบฟอร์ม -----
  var form = $("#form"), msg = $("#formMsg");
  function show(type, text) { msg.className = "msg show " + type; msg.textContent = text; }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = form.name.value.trim(), phone = form.phone.value.replace(/[\s-]/g, ""), service = form.service.value;
    if (!name) return show("err", "กรุณากรอกชื่อ");
    if (!/^0\d{8,9}$/.test(phone)) return show("err", "กรุณากรอกเบอร์โทรให้ถูกต้อง เช่น 0812345678");
    if (!service) return show("err", "กรุณาเลือกบริการที่ต้องการ");
    if (form.website.value) return; // กันบอท

    if (!c.formEndpoint) {
      show("info", "แบบฟอร์มนี้ยังไม่ได้เชื่อมต่อระบบรับข้อมูล ข้อมูลของคุณยังไม่ได้ถูกส่งไปที่ร้าน กรุณาติดต่อทางโทรศัพท์หรือ LINE แทน");
      return;
    }
    var btn = form.querySelector("button"); btn.disabled = true;
    show("info", "กำลังส่งข้อมูล...");
    fetch(c.formEndpoint, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, phone: phone, service: service, note: form.note.value.trim() })
    }).then(function (r) {
      if (!r.ok) throw new Error("status " + r.status);
      form.reset();
      show("ok", "ส่งข้อมูลเรียบร้อยแล้ว ทางร้านจะติดต่อกลับโดยเร็ว");
    }).catch(function () {
      show("err", "ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่ หรือติดต่อทางโทรศัพท์/LINE");
    }).then(function () { btn.disabled = false; });
  });
})();
