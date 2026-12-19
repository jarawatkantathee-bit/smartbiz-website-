(function () {
  var c = window.SITE_CONFIG || {};
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  $("#yr").textContent = new Date().getFullYear();
  if (c.demoMode === false) document.body.classList.add("live");

  var tel = String(c.phoneTel || "").replace(/[^0-9+]/g, "");
  var line = /^https:\/\//.test(c.lineUrl || "") ? c.lineUrl : "";
  var hasForm = /^https:\/\//.test(c.formEndpoint || "");

  // ----- แจ้งเตือนสั้น ๆ (toast) -----
  var toast = $("#toast"), tt;
  function say(text) {
    toast.textContent = text; toast.classList.add("show");
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 4500);
  }

  // ----- ปุ่มโทร / LINE -----
  function setup(sel, real, href, demoMsg, isLink) {
    $$(sel).forEach(function (a) {
      if (real) {
        a.href = href;
        if (isLink) { a.target = "_blank"; a.rel = "noopener"; }
      } else {
        a.removeAttribute("href");            // ไม่ใช่ลิงก์จริง
        a.setAttribute("role", "button");
        a.setAttribute("tabindex", "0");
        a.setAttribute("aria-disabled", "true");
        a.classList.add("is-demo");
        var l = a.querySelector(".lbl"); if (l) l.textContent = a.dataset.demo;
        var go = function (e) { if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); say(demoMsg); };
        a.addEventListener("click", go); a.addEventListener("keydown", go);
      }
    });
  }
  setup("[data-call]", tel, "tel:" + tel, "ปุ่มโทรนี้เป็นตัวอย่าง ยังไม่มีเบอร์โทรจริงของร้าน", false);
  setup("[data-line]", line, line, "ปุ่ม LINE นี้เป็นตัวอย่าง ยังไม่มีบัญชี LINE จริงของร้าน", true);

  // ----- ข้อมูลติดต่อในส่วนติดต่อ -----
  var pt = $("[data-phone-text]"), lt = $("[data-line-text]"), ht = $("[data-hours-row]");
  pt.textContent = tel ? (c.phoneDisplay || tel) : "ยังไม่มีเบอร์จริง (ข้อมูลตัวอย่าง)";
  lt.textContent = line ? (c.lineDisplay || "แชทผ่าน LINE") : "ยังไม่มีบัญชีจริง (ข้อมูลตัวอย่าง)";
  if (c.openHours) $("[data-hours]").textContent = c.openHours; else ht.hidden = true;
  if (tel && line) $("#contactHint").hidden = true;

  // ----- แบบฟอร์ม -----
  var form = $("#form"), msg = $("#formMsg"), btn = form.querySelector("button");
  if (hasForm) { $("#formNotice").hidden = true; }
  else { btn.textContent = "ลองกรอกฟอร์ม (ตัวอย่าง ไม่ส่งข้อมูลจริง)"; }
  function show(type, text) { msg.className = "msg show " + type; msg.textContent = text; }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = form.name.value.trim(), phone = form.phone.value.replace(/[\s-]/g, ""), service = form.service.value;
    if (!name) return show("err", "กรุณากรอกชื่อ");
    if (!/^0\d{8,9}$/.test(phone)) return show("err", "กรุณากรอกเบอร์โทรให้ถูกต้อง เช่น 0812345678");
    if (!service) return show("err", "กรุณาเลือกบริการที่ต้องการ");
    if (form.website.value) return; // ช่องกันบอท

    if (!hasForm) {
      show("info", "ยังไม่ได้ส่งข้อมูล: แบบฟอร์มนี้เป็นตัวอย่างและยังไม่ได้เชื่อมระบบรับข้อมูลจริง ข้อมูลที่กรอกไม่ได้ถูกส่งไปที่ร้านและไม่ถูกเก็บไว้ที่ใด");
      return;
    }
    btn.disabled = true; show("info", "กำลังส่งข้อมูล...");
    fetch(c.formEndpoint, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, phone: phone, service: service, note: form.note.value.trim() })
    }).then(function (r) {
      if (!r.ok) throw new Error("status " + r.status);
      form.reset(); show("ok", "ส่งข้อมูลเรียบร้อยแล้ว ทางร้านจะติดต่อกลับโดยเร็ว");
    }).catch(function () {
      show("err", "ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่ หรือติดต่อทางโทรศัพท์/LINE");
    }).then(function () { btn.disabled = false; });
  });
})();
