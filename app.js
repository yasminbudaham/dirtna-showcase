/* Naqaa | نقاء - Khalleeha Nadheefa
   One-page web app. Works by double-clicking index.html, on GitHub Pages, and on phones.
   Pages: Home (visitors), Report (from the QR sign), Track, Team, Admin, QR signs.
   Data is saved in the browser (localStorage) of the device being used. */

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return (store.mem || {})[k] || d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { store.mem = store.mem || {}; store.mem[k] = v; } }
};
const S = { lang: store.get("nq_lang", "en"), session: store.get("nq_session", null), adminTab: "action" };
/* session = { username, role } where role is "visitor", "team" or "admin" */
let DB = store.get("nq_db", null);
/* small SHA-256 so passwords are never saved as plain text */
function sha256(s) {
  const K = [], H = []; let n = 2, c = 0;
  const isP = x => { for (let f = 2; f * f <= x; f++) if (x % f === 0) return false; return true; };
  const fr = x => ((x - Math.floor(x)) * 4294967296) | 0;
  while (c < 64) { if (isP(n)) { if (c < 8) H[c] = fr(Math.pow(n, 1 / 2)); K[c++] = fr(Math.pow(n, 1 / 3)); } n++; }
  const b = unescape(encodeURIComponent(s)), w = [], l = b.length * 8;
  for (let i = 0; i < b.length; i++) w[i >> 2] |= b.charCodeAt(i) << (24 - (i % 4) * 8);
  w[l >> 5] |= 0x80 << (24 - l % 32); w[(((l + 64) >> 9) << 4) + 15] = l;
  const r = (x, y) => (x >>> y) | (x << (32 - y));
  for (let j = 0; j < w.length; j += 16) {
    const W = Array.from({ length: 16 }, (_, k) => w[j + k] | 0); let [A, B, C, D, E, F, G, Hh] = H;
    for (let i = 0; i < 64; i++) {
      if (i >= 16) { const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10); W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0; }
      const t1 = (Hh + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + W[i]) | 0, t2 = ((r(A, 2) ^ r(A, 13) ^ r(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      Hh = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    [A, B, C, D, E, F, G, Hh].forEach((v, i) => H[i] = (H[i] + v) | 0);
  }
  return H.map(v => ("00000000" + (v >>> 0).toString(16)).slice(-8)).join("");
}
const hashPw = (u, p) => sha256("naqaa:" + u.toLowerCase() + ":" + p);
function seedUsers() {
  DB.users = NAQAA.demoAccounts.map(makeDemoUser);
}
function makeDemoUser(a) {
  const kind = a.kind || "staff";
  return { name: a.name, username: a.username, hash: hashPw(a.username, a.password), kind, roles: kind === "staff" ? a.roles : [], team: a.team || "",
    mobile: a.mobile || "", org: a.org || "", status: "active", createdAt: new Date().toISOString(), demo: true };
}
/* older saved data: mark existing accounts as active staff and add the demo visitor */
function upgradeUsers() {
  let changed = false;
  DB.users.forEach(u => { if (!u.kind) { u.kind = "staff"; changed = true; } if (!u.status) { u.status = "active"; changed = true; } if (!u.roles) { u.roles = []; changed = true; } });
  NAQAA.demoAccounts.filter(d => !DB.users.some(u => u.username === d.username)).forEach(d => { DB.users.push(makeDemoUser(d)); changed = true; });
  if (changed) save();
}
function seed() {
  DB = { seq: 1000, reports: [] }; seedUsers();
  NAQAA.demoReports.forEach(d => {
    const at = new Date(Date.now() - d.hoursAgo * 3600e3).toISOString();
    const r = newReport({ place: d.place, type: d.type, note: d.note }, at);
    const order = ["received", "checked", "onway", "cleared"];
    for (let i = 1; i <= order.indexOf(d.status); i++) {
      const t = new Date(new Date(at).getTime() + i * 40 * 60000).toISOString();
      r.history.push({ status: order[i], at: t, by: i === 1 ? "Admin" : L(NAQAA.teams[r.team], "en"), note: order[i] === "cleared" ? d.afterNote || "" : "" });
      r.status = order[i];
    }
  });
  save();
}
function save() { store.set("nq_db", DB); }
function newReport(b, at) {
  const r = { code: "NQ-" + (++DB.seq), place: b.place, type: b.type, note: (b.note || "").slice(0, 500), photo: b.photo || null,
    phone: (b.phone || "").slice(0, 20), createdAt: at || new Date().toISOString(), status: "received",
    team: NAQAA.types[b.type].team, urgent: b.type === "fire" || b.type === "animal", afterPhoto: null,
    reporter: b.reporter || null,
    history: [{ status: "received", at: at || new Date().toISOString(), by: b.reporter ? "Registered visitor" : "Visitor", note: "" }] };
  DB.reports.push(r); save(); return r;
}

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const t = (en, ar) => S.lang === "ar" ? ar : en;
const L = (o, lang) => o ? ((lang || S.lang) === "ar" ? o.ar : o.en) : "";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const place = id => NAQAA.places.find(p => p.id === id);
const type = id => NAQAA.types[id] || NAQAA.types.other;
const stIdx = s => NAQAA.status.findIndex(x => x.id === s);
const stColor = s => ({ received: "#2b6cb0", checked: "#0F5E5A", onway: "#d68910", cleared: "#2e8b57", rejected: "#888" }[s]);
const stName = s => s === "rejected" ? t("Not valid", "بلاغ غير صحيح") : L(NAQAA.status.find(x => x.id === s));
const badge = s => `<span class="badge" style="background:${stColor(s)}">${esc(stName(s))}</span>`;
function when(iso) {
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return t("just now", "الآن"); if (m < 60) return t(`${m} min ago`, `قبل ${m} دقيقة`);
  const h = Math.round(m / 60); if (h < 24) return t(`${h} h ago`, `قبل ${h} ساعة`);
  return new Date(iso).toLocaleDateString(S.lang === "ar" ? "ar-AE" : "en-GB", { day: "numeric", month: "short" });
}
function toast(title, body) {
  const d = document.createElement("div"); d.className = "toast";
  d.innerHTML = `<img src="assets/app-icon-64.png" alt=""><div><b>${esc(title)}</b><span>${esc(body || "")}</span></div>`;
  $("toasts").prepend(d); setTimeout(() => d.remove(), 5000);
}
function modal(html) { $("layer").innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">${html}</div></div>`; }
function closeModal() { $("layer").innerHTML = ""; }
function compress(file, max = 1000) {
  return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.7)); };
    img.onerror = rej; img.src = url; });
}
function setLang(l) { S.lang = l; store.set("nq_lang", l); document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr"; render(); }
function siteBase() {
  const saved = store.get("nq_base", "");
  if (saved) return saved;
  if (location.protocol === "file:") return "https://yasminbudaham.github.io/naqaa-showcase/";
  return location.origin + location.pathname;
}
const trackLink = code => siteBase().replace(/#.*$/, "") + "#/track/" + code;
function copyRef(code) { const done = () => toast("📋", t(`${code} copied`, `تم نسخ ${code}`)); if (navigator.clipboard) navigator.clipboard.writeText(code + " " + trackLink(code)).then(done, done); else done(); }
function refImage(code) {
  const rep = find(code), c = document.createElement("canvas"); c.width = 900; c.height = 500; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 900, 500); g.addColorStop(0, "#0F5E5A"); g.addColorStop(1, "#2E8B57"); x.fillStyle = g; x.fillRect(0, 0, 900, 500);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 44px 'Times New Roman'"; x.fillText("Naqaa | نقاء", 450, 80);
  x.font = "26px 'Times New Roman'"; x.fillText(t("My report reference", "رقم بلاغي"), 450, 150);
  x.font = "bold 110px 'Times New Roman'"; x.fillText(code, 450, 270);
  x.font = "28px 'Times New Roman'"; x.fillText(`${type(rep.type).icon} ${L(type(rep.type))} · ${L(place(rep.place))}`, 450, 340);
  x.font = "22px 'Times New Roman'"; x.fillText(new Date(rep.createdAt).toLocaleString(), 450, 385); x.fillText(trackLink(code), 450, 440);
  const a = document.createElement("a"); a.download = `naqaa-${code}.png`; a.href = c.toDataURL("image/png"); a.click();
}
const reportLink = id => siteBase().replace(/#.*$/, "") + "#/report?p=" + id;
function placeStatus(id) {
  const open = DB.reports.filter(r => r.place === id && !["cleared", "rejected"].includes(r.status));
  if (open.some(r => r.urgent)) return { cls: "urgent", txt: t("Urgent report open", "بلاغ عاجل مفتوح"), n: open.length };
  if (open.length) return { cls: "open", txt: t("Being handled", "قيد المعالجة"), n: open.length };
  return { cls: "clean", txt: t("No open reports", "لا توجد بلاغات مفتوحة"), n: 0 };
}

/* ---------- router ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const parts = path.split("/").filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(qs || ""));
  return { page: parts[0] || "home", arg: parts[1], q };
}
function nav(active) {
  const se = S.session;
  const items = [["home", "home", "Home", "الرئيسية"], ["report", "camera", "Report", "بلّغ"], ["track", "search", "Track", "تتبع"]];
  if (!se) items.push(["login", "login", "Sign in", "الدخول"]);
  else if (se.role === "visitor") items.push(["me", "user", "My account", "حسابي"]);
  else if (se.role === "team") items.push(["team", "tasks", "My tasks", "مهامي"], ["signs", "qr", "QR signs", "لوحات QR"]);
  else if (se.role === "partner") items.push(["partner", "users", "Partner view", "عرض الشريك"]);
  else items.push(["admin", "control", "Control room", "غرفة التحكم"], ["signs", "qr", "QR signs", "لوحات QR"]);
  const link = ([k, i, en, ar]) => `<a href="#/${k === "home" ? "" : k}" class="${active === k ? "on" : ""}" ${active === k ? 'aria-current="page"' : ""}>${ic(i)}<span>${t(en, ar)}</span></a>`;
  $("navlinks").innerHTML = items.map(link).join("");
  $("tools").innerHTML = `<button class="langbtn" onclick="setLang('${S.lang === "ar" ? "en" : "ar"}')" aria-label="${S.lang === "ar" ? "English" : "العربية"}">${ic("globe")}<span lang="${S.lang === "ar" ? "en" : "ar"}">${S.lang === "ar" ? "English" : "عربي"}</span></button>` +
    (se ? `<button class="iconbtn" onclick="logout()" title="${t("Log out", "خروج")}" aria-label="${t("Log out", "خروج")}">${ic("logout")}</button>` : "");
  $("bnav").innerHTML = items.slice(0, 5).map(link).join("");
}
function render() {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
  const r = route(); nav(r.page);
  const v = VIEWS[r.page] || VIEWS.home;
  MAPS = [];
  $("main").innerHTML = v(r);
  $("foot").innerHTML = t("Naqaa · Tatweer Hackathon Edition 2 · Al Dhafra · Yasmin 🍃 Budaham", "نقاء · هاكاثون تطوير، النسخة الثانية · الظفرة · ياسمين 🍃 بودهام") + ` · <a href="https://github.com/yasminbudaham/naqaa-showcase/blob/main/docs/PRIVACY.md" target="_blank" rel="noopener">${t("Privacy", "الخصوصية")}</a>`;
  document.body.dataset.page = r.page;
  window.scrollTo({ top: 0 }); document.body.classList.remove("scrolled");
  initMaps(); countUp();
  if (S.after) { const f = S.after; S.after = null; f(); }
}
window.addEventListener("hashchange", render);
window.addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 40), { passive: true });
function setTopH() { const h = document.querySelector(".top"); if (h) document.documentElement.style.setProperty("--toph", h.offsetHeight + "px"); }
window.addEventListener("resize", setTopH); window.addEventListener("load", setTopH);
/* numbers count up when they appear */
function countUp() {
  document.querySelectorAll("[data-count]").forEach(el => { const n = +el.dataset.count, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); });
}
const tIcon = k => ({ rubbish: "trash", fire: "fire", animal: "paw", other: "dots" }[k] || "dots");
const kindIcon = p => p.kind === "beach" ? "beach" : "tent";
window.addEventListener("storage", e => { if (e.key === "nq_db") { DB = store.get("nq_db", DB); render(); } }); // other tabs on this device

/* ---------- report form state ---------- */
const F = { place: "", type: "", note: "", photo: null, phone: "" };

/* ---------- views ---------- */
const VIEWS = {
  home() {
    const R = DB.reports, open = R.filter(r => !["cleared", "rejected"].includes(r.status)).length;
    const cleared = R.filter(r => r.status === "cleared").length;
    const step = (n, i, en, ar, den, dar, go) => `<button class="step" onclick="${go}"><span class="sn">${n}</span><span class="sic">${ic(i)}</span><b>${t(en, ar)}</b><span class="sd">${t(den, dar)}</span><span class="sgo">${ic("arrow")}</span></button>`;
    const kpi = (n, i, en, ar, go, cls) => `<button class="kpi click ${cls || ""}" onclick="${go}"><span class="kic">${ic(i)}</span><b data-count="${n}">${n}</b><span>${t(en, ar)}</span><small>${t("View", "عرض")} ${ic("arrow")}</small></button>`;
    return `<section class="hero"><div class="herotxt"><h1>${t("See it? Snap it. We'll clear it.", "شفتها؟ صوّرها. وخلّها نظيفة.")}</h1>
      <p>${t("Rubbish, a fire pit left burning, or an injured animal at a beach or desert camp in Al Dhafra? Scan the Naqaa QR sign there, send a photo in under a minute, and follow it until it is cleared. No app needed, no account needed.", "نفايات، موقد نار مشتعل، أو حيوان مصاب في شاطئ أو مخيم صحراوي في الظفرة؟ امسح لوحة نقاء في المكان، أرسل صورة خلال أقل من دقيقة، وتابع البلاغ حتى تتم المعالجة. بدون تطبيق، ولا يلزم حساب.")}</p>
      <div class="herobtns"><a class="btn green" href="#/report">${ic("camera")} ${t("Report now", "بلّغ الآن")}</a> <a class="btn ghost" href="#/track">${t("Track my report", "تتبع بلاغي")}</a></div></div>
      <img src="assets/logo-full.png" alt="Naqaa | نقاء - Khalleeha Nadheefa">
      <button class="scrollhint" onclick="document.getElementById('how').scrollIntoView({behavior:'smooth'})" aria-label="${t("See how it works", "شاهد كيف يعمل")}"><span>${t("How it works", "كيف يعمل")}</span>${ic("down")}</button></section>
    <h2 class="sect" id="how">${t("How it works", "كيف يعمل")}</h2>
    <div class="steps">
      ${step(1, "scan", "Scan", "امسح", "the QR sign at the place", "لوحة QR في المكان", "howScan()")}
      ${step(2, "camera", "Snap", "صوّر", "a photo and pick what it is", "وحدد نوع البلاغ", "location.hash='#/report'")}
      ${step(3, "team", "Team acts", "الفريق يتحرك", "the right team gets it", "يصل للفريق المختص", "howTeam()")}
      ${step(4, "check", "Follow", "تابع", "until it is cleared", "حتى تتم المعالجة", "location.hash='#/track'")}</div>
    ${S.session ? "" : `<div class="joincard"><span class="jic">${ic("user")}</span><div><b>${t("Keep all your reports in one place", "احفظ كل بلاغاتك في مكان واحد")}</b><p>${t("Join Naqaa for free to see every report you send, its status and the team's after photo, on any visit. It is optional: you can always report without an account.", "سجّل في نقاء مجاناً لترى كل بلاغ ترسله وحالته وصورة الفريق بعد التنظيف في كل زيارة. التسجيل اختياري، ويمكنك دائماً التبليغ بدون حساب.")}</p></div>
      <div class="jbtns"><a class="btn green sm" href="#/login" onclick="S.loginKind='visitor';S.showRegister=true">${t("Join free", "سجّل مجاناً")}</a><a class="btn ghost sm" href="#/login" onclick="S.loginKind='visitor';S.showRegister=false">${t("Sign in", "الدخول")}</a></div></div>`}
    <div class="kpis home">${kpi(R.length, "receipt", "reports sent", "بلاغات مرسلة", "latest('all')")}${kpi(cleared, "check", "cleared", "تمت معالجتها", "latest('cleared')", "ok")}${kpi(open, "team", "being handled", "قيد المعالجة", "latest('open')", "warn")}${kpi(NAQAA.places.length, "qr", "places with QR signs", "أماكن فيها لوحات", "document.getElementById('placelist').scrollIntoView({behavior:'smooth'})")}</div>
    <div class="g2 homeg"><div class="card"><h2>${ic("map")} ${t("Places now", "حالة الأماكن الآن")}</h2>${mapView("public")}</div>
    <div class="card" id="placelist"><h2>${ic("pin")} ${t("Beaches and camps", "الشواطئ والمخيمات")}</h2><div class="places">${NAQAA.places.map(p => { const s = placeStatus(p.id); return `<a class="place ${s.cls}" href="#/report?p=${p.id}"><span class="pk">${ic(kindIcon(p))}</span><span class="pt"><b>${esc(L(p))}</b><span>${ST[s.cls].shape} ${esc(t(...ST[s.cls].pub))}</span></span><span class="pgo">${ic("camera")}</span></a>`; }).join("")}</div></div></div>`;
  },

  report(r) {
    if (r.q.p && place(r.q.p)) F.place = r.q.p;
    const p = place(F.place);
    return `<div class="card rep"><div class="repcol">
      ${p ? `<div class="placebar"><span class="pbic">${ic(kindIcon(p))}</span> <div><span class="note">${t("You are at", "أنت في")}</span><br><b>${esc(L(p))}</b></div><a class="note" style="margin-inline-start:auto" href="#/report" onclick="F.place=''">${t("change", "تغيير")}</a></div>`
        : `<label style="margin-top:0">${t("Where are you?", "أين أنت؟")}</label><select onchange="F.place=this.value;render()"><option value="">${t("Choose the place", "اختر المكان")}</option>${NAQAA.places.map(x => `<option value="${x.id}">${esc(L(x))}</option>`).join("")}</select>`}
      <label>${t("What did you see?", "ماذا رأيت؟")}</label>
      <div class="types">${Object.entries(NAQAA.types).map(([k, v]) => `<button class="type ${F.type === k ? "on" : ""}" onclick="F.type='${k}';document.querySelectorAll('.type').forEach(b=>b.classList.remove('on'));this.classList.add('on')"><span class="tic" style="color:${v.color}">${ic(tIcon(k))}</span>${esc(L(v))}</button>`).join("")}</div>
      <label>${t("Take or choose a photo", "التقط أو اختر صورة")}</label>
      <input type="file" accept="image/*" capture="environment" onchange="pickPhoto(this)">
      <img id="prev" src="${F.photo || ""}" style="${F.photo ? "" : "display:none;"}max-height:150px;border-radius:12px;margin-top:8px" alt=""></div>
      <div class="repcol"><label style="margin-top:0">${t("Anything to add? (optional)", "أي تفاصيل؟ (اختياري)")}</label>
      <textarea id="note" rows="3" placeholder="${t("e.g. near the parking, still burning", "مثال: قرب المواقف، ما زالت مشتعلة")}">${esc(F.note)}</textarea>
      <label>${t("Mobile, if the team may call you (optional)", "رقم الجوال إذا أردت تواصل الفريق (اختياري)")}</label>
      <input id="phone" inputmode="tel" value="${esc(F.phone || (isVisitor() ? me().mobile || "" : ""))}" placeholder="05x xxx xxxx">
      <p class="note" style="margin-top:4px">${ic("lock")} ${t("Your mobile is seen only by the admins and the team handling this report, and only to update you about it.", "رقمك يراه المشرفون والفريق المسؤول عن هذا البلاغ فقط، ولتحديثك بخصوصه فقط.")}</p>
      ${isVisitor() ? `<p class="note">${ic("user")} ${t(`Signed in as ${esc(me().name)}. This report will be saved to your account.`, `مسجّل باسم ${esc(me().name)}. سيُحفظ هذا البلاغ في حسابك.`)}</p>` : ""}
      <button class="btn big green" style="margin-top:14px" onclick="sendReport()">${t("Send report", "إرسال البلاغ")}</button>
      <p class="note" style="text-align:center;margin-bottom:0">${t("No app and no account needed. You will get a reference number to follow your report.", "بدون تطبيق ولا يلزم حساب. ستحصل على رقم لمتابعة بلاغك.")}</p></div></div>`;
  },

  sent(r) {
    const rep = DB.reports.find(x => x.code === r.arg);
    if (!rep || S.justSent !== rep.code) return VIEWS.track(r); // the number is shown only once
    S.justSent = null;
    const reg = rep.reporter && isVisitor();
    return `<div class="card sentcard"><div class="tick">${ic("check", "big")}</div>
      <h2>${t("Thank you! Your report was sent.", "شكراً لك! تم إرسال بلاغك.")}</h2>
      <p style="margin:4px 0">${t("Your reference number:", "رقم بلاغك:")}</p><div class="ref" id="refno">${esc(rep.code)}</div>
      <p class="savenote">${reg ? t("It is also saved in My account.", "وهو محفوظ أيضاً في حسابي.") : t("Save this number now. For your privacy it is not kept on this phone, and you need it to follow your report.", "احفظ هذا الرقم الآن. لخصوصيتك لا يُحفظ على هذا الجهاز، وتحتاجه لمتابعة بلاغك.")}</p>
      <div class="savebtns"><button class="btn ghost" onclick="copyRef('${rep.code}')">${ic("copy")} ${t("Copy", "نسخ")}</button><button class="btn ghost" onclick="refImage('${rep.code}')">${ic("image")} ${t("Save as image", "حفظ كصورة")}</button><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t("My Naqaa report: ", "بلاغي في نقاء: ") + rep.code + "\n" + trackLink(rep.code))}">${ic("chat")} ${t("Send to my WhatsApp", "أرسله لواتسابي")}</a></div>
      <a class="btn w green" href="#/track/${rep.code}">${ic("search")} ${t("Follow my report", "تابع بلاغي")}</a></div>`;
  },

  track(r) {
    const code = (r.arg || "").toUpperCase();
    const rep = code && DB.reports.find(x => x.code === code);
    const form = `<div class="card" style="max-width:560px;margin:0 auto"><h2>${ic("search")} ${t("Track a report", "تتبع بلاغ")}</h2>
      <div style="display:flex;gap:8px"><input id="code" placeholder="NQ-1004" value="${esc(code)}"><button class="btn" onclick="location.hash='#/track/'+document.getElementById('code').value.trim().toUpperCase()">${t("Track", "تتبع")}</button></div>
      ${code && !rep ? `<p class="note" style="color:#c0392b">${t("No report with this number on this device.", "لا يوجد بلاغ بهذا الرقم على هذا الجهاز.")}</p>` : ""}</div>`;
    if (!rep) return form;
    const idx = stIdx(rep.status);
    const tl = rep.status === "rejected" ? `<li class="done"><b>${stName("rejected")}</b><small>${esc((rep.history[rep.history.length - 1] || {}).note || "")}</small></li>` :
      NAQAA.status.map((s, i) => { const h = rep.history.filter(x => x.status === s.id).pop();
        return `<li class="${i < idx ? "done" : i === idx ? (s.id === "cleared" ? "done" : "now") : ""}"><b>${esc(L(s))}</b>${h ? `<small>${when(h.at)}${h.by && s.id !== "received" ? " · " + esc(h.by) : ""}${h.note ? " · " + esc(h.note) : ""}</small>` : ""}</li>`; }).join("");
    return form + `<div class="card" style="max-width:560px;margin:14px auto 0"><div class="row" style="display:flex;gap:8px;align-items:center"><b style="font-size:20px" class="tline"><span style="color:${type(rep.type).color}">${ic(tIcon(rep.type))}</span> ${esc(L(type(rep.type)))}</b><span style="margin-inline-start:auto">${badge(rep.status)}</span></div>
      <div class="note">${esc(rep.code)} · ${esc(L(place(rep.place)))} · ${when(rep.createdAt)}</div>
      ${rep.note ? `<p>${esc(rep.note)}</p>` : ""}<ul class="timeline">${tl}</ul>
      <div>${rep.photo ? `<img class="ph" style="width:46%;border-radius:12px" src="${rep.photo}" alt="before">` : ""}${rep.afterPhoto ? `<img class="ph" style="width:46%;border-radius:12px;margin-inline-start:4%" src="${rep.afterPhoto}" alt="after">` : ""}</div>
      ${rep.status === "cleared" ? `<p style="text-align:center;font-size:19px;color:#2e8b57"><b>${t("Thank you for keeping Al Dhafra clean! 💚", "شكراً لأنك ساهمت في نظافة الظفرة! 💚")}</b></p>` : ""}</div>`;
  },

  team() {
    const u = me(); if (!u || S.session.role !== "team") return VIEWS.login();
    S.team = u.team;
    const tm = NAQAA.teams[S.team];
    const tasks = DB.reports.filter(r => r.team === S.team && ["checked", "onway"].includes(r.status)).sort((a, b) => b.urgent - a.urgent);
    const done = DB.reports.filter(r => r.team === S.team && r.status === "cleared").length;
    return `<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">${ic("team")} ${esc(L(tm))}</h2><span class="note">${tasks.length} ${t("open tasks", "مهام مفتوحة")} · ${done} ${t("cleared", "منجزة")}</span><span class="note" style="margin-inline-start:auto">${ic("user")} ${esc(me().name)}</span></div></div>
      ${tasks.length ? tasks.map(r => item(r, `<div class="row" style="margin-top:10px">${r.status === "checked" ? `<button class="btn sand" onclick="teamAct('${r.code}','onway')">${ic("truck")} ${t("On my way", "في الطريق")}</button>` : ""}<button class="btn green" onclick="clearModal('${r.code}')">${ic("check")} ${t("Mark cleared", "تمت المعالجة")}</button>${r.phone ? `<a class="btn ghost" href="tel:${esc(r.phone)}">${ic("phone")} ${t("Call visitor", "اتصل بالزائر")}</a>` : ""}</div>`)).join("")
        : `<div class="card"><p>${t("No open tasks. Well done! 👍", "لا توجد مهام مفتوحة. أحسنتم! 👍")}</p></div>`}`;
  },

  admin() {
    const u = me(); if (!u || S.session.role !== "admin") return VIEWS.login();
    const R = DB.reports, open = R.filter(r => !["cleared", "rejected"].includes(r.status));
    const clearedR = R.filter(r => r.status === "cleared");
    const avg = clearedR.length ? clearedR.reduce((a, r) => { const c = r.history.find(h => h.status === "cleared"); return a + (new Date(c.at) - new Date(r.createdAt)); }, 0) / clearedR.length / 3600e3 : 0;
    const tab = S.adminTab;
    const list = tab === "action" ? R.filter(r => r.status === "received") : tab === "open" ? open : tab === "cleared" ? clearedR : R;
    return `<div class="kpis"><div class="kpi"><b>${R.length}</b>${t("all reports", "كل البلاغات")}</div><div class="kpi bad"><b>${R.filter(r => r.status === "received").length}</b>${t("waiting for check", "بانتظار التحقق")}</div><div class="kpi bad"><b>${open.filter(r => r.urgent).length}</b>${t("urgent open", "عاجلة مفتوحة")}</div><div class="kpi"><b>${clearedR.length}</b>${t("cleared", "تمت معالجتها")}</div><div class="kpi"><b>${avg ? avg.toFixed(1) + " h" : "-"}</b>${t("average time to clear", "متوسط وقت المعالجة")}</div></div>
    <div class="g2"><div>
      <div class="tabs">${[["action", "Needs check", "بحاجة للتحقق"], ["open", "Open", "مفتوحة"], ["cleared", "Cleared", "منجزة"], ["all", "All", "الكل"], ["accounts", "Accounts", "الحسابات"]].map(([k, en, ar]) => `<button class="tab ${tab === k ? "on" : ""}" onclick="S.adminTab='${k}';render()">${t(en, ar)}</button>`).join("")}</div>
      ${tab === "accounts" ? accountsTable() : list.length ? list.slice().reverse().map(r => item(r, r.status === "received" ? `<div class="row" style="margin-top:10px"><select id="tm-${r.code}" style="width:auto">${Object.entries(NAQAA.teams).map(([k, v]) => `<option value="${k}" ${r.team === k ? "selected" : ""}>${esc(L(v))}</option>`).join("")}</select><button class="btn" onclick="adminCheck('${r.code}')">${ic("check")} ${t("Check and send to team", "تحقق وأرسل للفريق")}</button><button class="btn ghost" onclick="adminReject('${r.code}')">${ic("close")} ${t("Not valid", "غير صحيح")}</button></div>` : "", true)).join("") : `<div class="card"><p class="note">${t("Nothing here.", "لا شيء هنا.")}</p></div>`}
    </div><div><div class="card"><h2>${ic("map")} ${t("Map", "الخريطة")}</h2>${mapView("staff")}</div>
      <div class="card"><h2>${ic("chart")} ${t("Reports by type", "البلاغات حسب النوع")}</h2>${Object.entries(NAQAA.types).map(([k, v]) => { const n = R.filter(r => r.type === k).length; return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:150px" class="tline"><span style="color:${v.color}">${ic(tIcon(k))}</span> ${esc(L(v))}</span><span style="flex:1;background:#eef3f0;border-radius:6px;height:16px;overflow:hidden"><span style="display:block;height:100%;width:${R.length ? n / R.length * 100 : 0}%;background:${v.color}"></span></span><b>${n}</b></div>`; }).join("")}</div>
      <div class="card"><h2>${ic("control")} ${t("Demo tools", "أدوات العرض")}</h2><p class="note">${t("Reports are saved in this browser. Reset brings back the demo data.", "البلاغات محفوظة في هذا المتصفح. إعادة الضبط تعيد البيانات التجريبية.")}</p>
        <button class="btn ghost sm" onclick="if(confirm('Reset demo data?')){seed();render();}">${ic("repeat")} ${t("Reset demo data", "إعادة ضبط البيانات")}</button> <a class="btn ghost sm" href="#/signs">${ic("qr")} ${t("QR signs", "لوحات QR")}</a></div></div></div>`;
  },

  partner() {
    const u = me(); if (!u || S.session.role !== "partner") return VIEWS.login();
    const R = DB.reports, open = R.filter(r => !["cleared", "rejected"].includes(r.status)), cl = R.filter(r => r.status === "cleared");
    return `<div class="card"><h2 style="margin:0">${ic("users")} ${esc(u.org || u.name)}</h2><p class="note" style="margin:4px 0 0">${t("Partner view: you can see every report, the map and the numbers. Only Naqaa admins can change reports.", "عرض الشريك: ترى كل البلاغات والخريطة والأرقام. تعديل البلاغات للمشرفين فقط.")}</p></div>
    <div class="kpis"><div class="kpi"><b>${R.length}</b>${t("all reports", "كل البلاغات")}</div><div class="kpi bad"><b>${open.length}</b>${t("open now", "مفتوحة الآن")}</div><div class="kpi bad"><b>${open.filter(r => r.urgent).length}</b>${t("urgent open", "عاجلة مفتوحة")}</div><div class="kpi"><b>${cl.length}</b>${t("cleared", "تمت معالجتها")}</div></div>
    <div class="g2"><div>${R.slice().reverse().map(r => item(r, "", false)).join("")}</div><div class="card"><h2>${ic("map")} ${t("Map", "الخريطة")}</h2>${mapView("staff")}</div></div>`;
  },

  signs() {
    if (!me() || !["team", "admin"].includes(S.session.role)) return VIEWS.login();
    return `<div class="demo-note noprint">${ic("lock")} ${t("Only staff (team and admin) can see this page. Visitors never see it: they only scan the printed sign at the beach or camp.", "هذه الصفحة للموظفين فقط (الفريق والمشرف). الزوار لا يرونها، بل يمسحون اللوحة المطبوعة في الشاطئ أو المخيم.")}</div><div class="card noprint"><h2>${ic("qr")} ${t("QR signs for each place", "لوحات QR لكل مكان")}</h2>
      <p>${t("Print these and place them at each beach or camp. Scanning a sign opens the report page with the place already filled in.", "اطبعيها وضعيها في كل شاطئ أو مخيم. مسح اللوحة يفتح صفحة البلاغ والمكان محدد مسبقاً.")}</p>
      <button class="btn green" style="margin-top:10px" onclick="window.print()">${ic("print")} ${t("Print signs", "طباعة اللوحات")}</button></div>
      <div class="signs">${NAQAA.places.map(p => `<div class="sign"><img class="logo" src="assets/logo-full.png" alt="Naqaa"><h3>${esc(p.en)}<br>${esc(p.ar)}</h3>
        <div class="icons">${ic("trash")}${ic("fire")}${ic("paw")}</div>
        <p><b>Saw rubbish, a fire pit or an injured animal?</b><br>Scan, snap, send. No app needed.</p>
        <p class="ar"><b>شفت نفايات أو موقد نار أو حيوان مصاب؟</b><br>امسح، صوّر، أرسل. بدون تطبيق.</p>
        <div class="qr">${qrSVG(reportLink(p.id))}</div><small>${esc(reportLink(p.id))}</small></div>`).join("")}</div>`;
  }
};
/* ---------- home: step and number pop-ups ---------- */
function howScan() {
  const p = NAQAA.places[0];
  modal(`<div class="how"><span class="hic">${ic("scan", "big")}</span><h2>${t("1. Scan the sign", "1. امسح اللوحة")}</h2>
    <p>${t("Every beach and camp has its own Naqaa sign. Open your phone camera and point it at the QR code: the report page opens with the place already filled in.", "لكل شاطئ ومخيم لوحة نقاء خاصة. افتح كاميرا الجوال ووجّهها إلى رمز QR، فتفتح صفحة البلاغ والمكان محدد مسبقاً.")}</p>
    <div class="minisign"><b>${esc(p.en)} | ${esc(p.ar)}</b><div class="qr">${qrSVG(reportLink(p.id))}</div><small>${t("Try it: scan this with your phone", "جرّب: امسح هذا الرمز بجوالك")}</small></div>
    <div class="row"><a class="btn green" href="#/report?p=${p.id}" onclick="closeModal()">${ic("camera")} ${t("Open this place's report page", "افتح صفحة بلاغ هذا المكان")}</a></div></div>`);
}
function howTeam() {
  const row = (i, en, ar) => `<li><span>${ic(i)}</span>${t(en, ar)}</li>`;
  modal(`<div class="how"><span class="hic">${ic("team", "big")}</span><h2>${t("3. The right team acts", "3. الفريق المختص يتحرك")}</h2>
    <ul class="howlist">${row("shield", "An admin checks the photo and the place.", "يراجع المشرف الصورة والمكان.")}${row("trash", "Rubbish and fire pits go to the municipality crew.", "النفايات ومواقد النار تذهب لفريق البلدية.")}${row("paw", "Injured animals go to the wildlife rescue team, marked urgent.", "الحيوانات المصابة تذهب لفريق إنقاذ الحياة البرية كبلاغ عاجل.")}${row("check", "The team marks it cleared with an after photo, and you see it.", "يؤكد الفريق المعالجة بصورة بعد التنظيف، وتراها أنت.")}</ul>
    <div class="row"><a class="btn" href="#/track" onclick="closeModal()">${ic("search")} ${t("Follow a report", "تابع بلاغاً")}</a></div></div>`);
}
function latest(f) {
  const pub = s => s === "cleared" ? ["clean", t("Cleared", "تمت المعالجة")] : s === "rejected" ? ["", t("Not valid", "غير صحيح")] : ["open", t("Being handled", "قيد المعالجة")];
  const list = DB.reports.filter(r => f === "all" || (f === "cleared" ? r.status === "cleared" : !["cleared", "rejected"].includes(r.status))).slice().reverse().slice(0, 8);
  const title = { all: t("Latest reports", "أحدث البلاغات"), cleared: t("Cleared reports", "بلاغات تمت معالجتها"), open: t("Reports being handled", "بلاغات قيد المعالجة") }[f];
  modal(`<div class="how"><h2>${title}</h2><p class="note">${t("Shown without any names or numbers, for your privacy.", "تُعرض بدون أسماء أو أرقام، حفاظاً على الخصوصية.")}</p>
    ${list.map(r => { const [c, n] = pub(r.status); return `<div class="lrow"><span class="lic">${ic(tIcon(r.type))}</span><div><b>${esc(L(type(r.type)))}</b><span class="note">${esc(L(place(r.place)))} · ${when(r.createdAt)}</span></div><span class="pill ${c}">${n}</span></div>`; }).join("") || `<p class="note">-</p>`}
    <div class="row"><a class="btn green" href="#/report" onclick="closeModal()">${ic("camera")} ${t("Report now", "بلّغ الآن")}</a><button class="btn ghost" onclick="closeModal()">${t("Close", "إغلاق")}</button></div></div>`);
}
/* ---------- staff login, register and role pop-up ---------- */
function me() { const u = S.session && (DB.users || []).find(x => x.username === S.session.username); return u && u.status === "active" ? u : null; }
function isVisitor() { return !!(S.session && S.session.role === "visitor" && me()); }
const ROLES = {
  visitor: { ic: "🙋", i: "user", en: "Visitor", ar: "زائر", d: ["Report and follow. An account is optional and free.", "بلّغ وتابع. الحساب اختياري ومجاني."] },
  team:    { ic: "🧹", i: "team", en: "Field team member", ar: "عضو فريق ميداني", d: ["Municipality crew or wildlife rescue. Needs an admin's approval.", "فريق البلدية أو إنقاذ الحياة البرية. يحتاج موافقة المشرف."] },
  admin:   { ic: "🎛️", i: "control", en: "Admin", ar: "مشرف", d: ["Checks reports and sends them to teams. Needs approval by another admin.", "يراجع البلاغات ويرسلها للفرق. يحتاج موافقة مشرف آخر."] },
  partner: { ic: "🤝", i: "users", en: "Partner organisation", ar: "جهة شريكة", d: ["For example a municipality supervisor. View only: reports, map and numbers.", "مثل مشرف في البلدية. للعرض فقط: البلاغات والخريطة والأرقام."] }
};
VIEWS.login = function () {
  const reg = !!S.showRegister, k = S.loginKind || "visitor", R = ROLES[k];
  const sel = `<label>${t("I am a", "أنا")}</label><select id="rKind" onchange="S.loginKind=this.value;render()">${Object.entries(ROLES).map(([v, x]) => `<option value="${v}" ${v === k ? "selected" : ""}>${t(x.en, x.ar)}</option>`).join("")}</select>`;
  const extra = !reg ? "" : k === "visitor" ? `<label>${t("Mobile (optional)", "الجوال (اختياري)")}</label><input id="rMobile" inputmode="tel" placeholder="05x xxx xxxx"><p class="note" style="margin:4px 0 0">${ic("lock")} ${t("Used only to fill in your reports. You can delete your account and data any time.", "يُستخدم فقط لتعبئة بلاغاتك. يمكنك حذف حسابك وبياناتك في أي وقت.")}</p>`
    : k === "team" ? `<label>${t("Your team", "فريقك")}</label><select id="rTeam">${Object.entries(NAQAA.teams).map(([v, x]) => `<option value="${v}">${esc(L(x))}</option>`).join("")}</select>`
    : `<label>${k === "admin" ? t("Organisation and position", "الجهة والمنصب") : t("Organisation name", "اسم الجهة")}</label><input id="rOrg" placeholder="${k === "admin" ? t("e.g. Naqaa team, coordinator", "مثال: فريق نقاء، منسقة") : t("e.g. Al Dhafra Region Municipality", "مثال: بلدية منطقة الظفرة")}">`;
  return `<div class="auth"><div class="authside"><div class="bigic">${ic(R.i)}</div><h2>${t(R.en, R.ar)}</h2><p>${esc(t(...R.d))}</p></div>
    <div class="authform"><div class="authtabs"><button class="${reg ? "" : "on"}" onclick="S.showRegister=false;render()">${t("Sign in", "الدخول")}</button><button class="${reg ? "on" : ""}" onclick="S.showRegister=true;render()">${t("Join", "تسجيل جديد")}</button></div>
    ${sel}<div class="two">${reg ? `<div><label>${t("Full name", "الاسم الكامل")}</label><input id="rName" autocomplete="name"></div>` : ""}<div><label>${t("Username", "اسم المستخدم")}</label><input id="lUser" autocomplete="username" autocapitalize="none"></div>
    <div><label>${t("Password", "كلمة المرور")}</label><input id="lPass" type="password" autocomplete="${reg ? "new-password" : "current-password"}" onkeydown="if(event.key==='Enter')${reg ? "doRegister()" : "doLogin()"}"></div>${extra ? `<div>${extra}</div>` : ""}</div>
    <button class="btn w ${k === "visitor" ? "green" : ""}" style="margin-top:12px" onclick="${reg ? "doRegister()" : "doLogin()"}">${reg ? (k === "visitor" ? t("Create my free account", "أنشئ حسابي المجاني") : t("Send request for approval", "إرسال الطلب للموافقة")) : t("Sign in", "دخول")}</button>
    ${k === "visitor" ? `<p class="note" style="text-align:center;margin:8px 0 0">${t("You can always report without an account.", "يمكنك دائماً التبليغ بدون حساب.")} <a href="#/report">${t("Report now", "بلّغ الآن")}</a></p>` : ""}</div></div>`;
};
function doLogin() {
  const k = S.loginKind || "visitor", un = $("lUser").value.trim().toLowerCase(), pw = $("lPass").value;
  const u = (DB.users || []).find(x => x.username === un);
  if (!u || u.hash !== hashPw(un, pw)) return toast(t("Sign in", "الدخول"), t("Wrong username or password.", "اسم المستخدم أو كلمة المرور غير صحيحة."));
  if (u.status === "pending") return toast(t("Not approved yet", "لم تتم الموافقة بعد"), t("An admin still needs to approve your account.", "ما زال حسابك بانتظار موافقة المشرف."));
  if (u.status === "disabled") return toast(t("Account stopped", "الحساب موقوف"), t("This account was stopped by an admin.", "تم إيقاف هذا الحساب من المشرف."));
  const ok = k === "visitor" ? u.kind === "visitor" : u.kind === "staff" && u.roles.includes(k);
  if (!ok) return toast("⚠️", t(`This is not a ${ROLES[k].en.toLowerCase()} account. Choose the right type above.`, `هذا ليس حساب ${ROLES[k].ar}. اختر النوع الصحيح في الأعلى.`));
  if (u.username === "judge") return chooseRole(u); // judges keep the role pop-up
  startAs(u.username, k);
}
function doRegister() {
  const k = S.loginKind || "visitor";
  const name = $("rName").value.trim(), un = $("lUser").value.trim().toLowerCase(), pw = $("lPass").value;
  if (!name || !un || !pw) return toast(t("Almost there", "باقي خطوة"), t("Fill in name, username and password.", "اكتب الاسم واسم المستخدم وكلمة المرور."));
  if (!/^[a-z0-9._-]{3,20}$/.test(un)) return toast(t("Username", "اسم المستخدم"), t("Use 3 to 20 English letters or numbers.", "استخدم من 3 إلى 20 حرفاً إنجليزياً أو رقماً."));
  if (pw.length < 6) return toast(t("Password", "كلمة المرور"), t("At least 6 characters.", "6 أحرف على الأقل."));
  if (DB.users.some(x => x.username === un)) return toast(t("Username", "اسم المستخدم"), t("This username is taken.", "اسم المستخدم مستخدم من قبل."));
  const base = { name: name.slice(0, 60), username: un, hash: hashPw(un, pw), createdAt: new Date().toISOString() };
  S.showRegister = false;
  if (k === "visitor") {
    DB.users.push(Object.assign(base, { kind: "visitor", roles: [], team: "", mobile: (($("rMobile") || {}).value || "").trim().slice(0, 20), status: "active" })); save();
    return startAs(un, "visitor");
  }
  /* staff and partners ask for an account: it waits until an admin approves it */
  DB.users.push(Object.assign(base, { kind: "staff", roles: [], wants: k, team: k === "team" ? $("rTeam").value : "", org: (($("rOrg") || {}).value || "").trim().slice(0, 80), mobile: "", status: "pending" })); save();
  modal(`<div class="welcome"><div class="wic">📨</div><h2>${t("Request sent", "تم إرسال الطلب")}</h2><p>${t(`An admin will check your request to join as ${ROLES[k].en.toLowerCase()} and turn your account on. Then sign in with the same username.`, `سيراجع المشرف طلب انضمامك كـ${ROLES[k].ar} ويفعّل حسابك، ثم ادخل بنفس اسم المستخدم.`)}</p><button class="btn w" onclick="closeModal();render()">${t("OK", "حسناً")}</button></div>`);
}
function chooseRole(u) {
  const opt = (r, sub) => u.roles.includes(r) ? `<button class="type" style="width:100%;margin-bottom:10px" onclick="startAs('${u.username}','${r}')"><span class="ric">${ic(ROLES[r].i)}</span><b>${t(ROLES[r].en, ROLES[r].ar)}</b><br><small class="note">${sub}</small></button>` : "";
  modal(`<h2>${t(`Welcome, ${esc(u.name)}`, `أهلاً ${esc(u.name)}`)}</h2><p>${t("Continue as:", "تابع بصفتك:")}</p>
    ${opt("team", esc(L(NAQAA.teams[u.team])))}${opt("admin", t("Check reports, send them to teams, manage accounts", "تحقق من البلاغات ووزعها وأدر الحسابات"))}`);
}
function greet() { const h = new Date().getHours(); return h < 12 ? t("Good morning", "صباح الخير") : h < 17 ? t("Good afternoon", "مساء الخير") : t("Good evening", "مساء الخير"); }
function startAs(un, role) {
  S.session = { username: un, role }; store.set("nq_session", S.session); closeModal();
  location.hash = { admin: "#/admin", team: "#/team", partner: "#/partner", visitor: "#/me" }[role];
  render();
  if (un !== "judge") welcome(role);
}
function welcome(role) {
  const u = me(), R = DB.reports, open = R.filter(r => !["cleared", "rejected"].includes(r.status)), first = esc(u.name.split(" ")[0]);
  const body = {
    visitor: () => { const mine = R.filter(r => r.reporter === u.username); return [t(`${greet()}, ${first}!`, `${greet()} يا ${first}!`), t(`You have sent ${mine.length} reports and ${mine.filter(r => r.status === "cleared").length} are cleared. Thank you for keeping Al Dhafra clean.`, `أرسلت ${mine.length} بلاغات، وتمت معالجة ${mine.filter(r => r.status === "cleared").length} منها. شكراً لأنك تحافظ على نظافة الظفرة.`), `<a class="btn green" href="#/report" onclick="closeModal()">${ic("camera")} ${t("New report", "بلاغ جديد")}</a><button class="btn ghost" onclick="closeModal()">${ic("user")} ${t("My account", "حسابي")}</button>`]; },
    team: () => { const n = R.filter(r => r.team === u.team && ["checked", "onway"].includes(r.status)).length; return [t(`Ready, ${first}?`, `جاهز يا ${first}؟`), t(`${n} open tasks for ${L(NAQAA.teams[u.team], "en")}.`, `${n} مهام مفتوحة لـ${L(NAQAA.teams[u.team], "ar")}.`), `<button class="btn green" onclick="closeModal()">${ic("team")} ${t("Go to my tasks", "مهامي")}</button>`]; },
    admin: () => { const w = R.filter(r => r.status === "received").length, p = DB.users.filter(x => x.status === "pending").length; return [t(`${greet()}, ${first}`, `${greet()} يا ${first}`), t(`${w} reports wait for checking, ${open.filter(r => r.urgent).length} urgent. ${p} accounts wait for approval.`, `${w} بلاغات بانتظار التحقق، و${open.filter(r => r.urgent).length} عاجلة. و${p} حسابات بانتظار الموافقة.`), `<button class="btn" onclick="closeModal()">${ic("control")} ${t("Open the control room", "افتح غرفة التحكم")}</button>`]; },
    partner: () => [t(`Welcome, ${u.org || first}`, `أهلاً ${u.org || first}`), t(`${open.length} reports open now, ${R.filter(r => r.status === "cleared").length} cleared.`, `${open.length} بلاغات مفتوحة الآن، و${R.filter(r => r.status === "cleared").length} تمت معالجتها.`), `<button class="btn" onclick="closeModal()">${ic("users")} ${t("Open partner view", "افتح عرض الشريك")}</button>`]
  }[role]();
  modal(`<div class="welcome"><div class="wic">${ic(ROLES[role].i, "big")}</div><div class="note">${t(ROLES[role].en, ROLES[role].ar)}</div><h2>${body[0]}</h2><p>${body[1]}</p><div class="row" style="justify-content:center">${body[2]}</div></div>`);
}
function logout() { closeModal(); S.session = null; store.set("nq_session", null); location.hash = "#/"; render(); }
VIEWS.me = function () {
  const u = me(); if (!u || S.session.role !== "visitor") return VIEWS.login();
  const mine = DB.reports.filter(r => r.reporter === u.username).slice().reverse();
  const cleared = mine.filter(r => r.status === "cleared").length, places = new Set(mine.map(r => r.place)).size;
  return `<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">${ic("user")} ${esc(u.name)}</h2><span class="note">@${esc(u.username)} · ${t("visitor account", "حساب زائر")}</span>
      <a class="btn green sm" style="margin-inline-start:auto" href="#/report">${ic("camera")} ${t("New report", "بلاغ جديد")}</a></div>
    <div class="kpis" style="margin-top:12px"><div class="kpi"><b>${mine.length}</b>${t("reports sent", "بلاغات مرسلة")}</div><div class="kpi"><b>${cleared}</b>${t("cleared thanks to you", "تمت معالجتها بفضلك")}</div><div class="kpi"><b>${places}</b>${t("places helped", "أماكن ساعدت فيها")}</div></div>
    <label>${t("Mobile (optional, filled in on your reports)", "الجوال (اختياري، يُعبأ في بلاغاتك)")}</label>
    <div style="display:flex;gap:8px"><input id="meMobile" inputmode="tel" value="${esc(u.mobile || "")}" placeholder="05x xxx xxxx"><button class="btn" onclick="saveMobile()">${t("Save", "حفظ")}</button></div>
    <p class="note">${t("Today your account is saved in this browser. When the shared database is switched on, it will work on any phone you sign in from.", "حالياً يُحفظ حسابك في هذا المتصفح. عند تشغيل قاعدة البيانات المشتركة سيعمل على أي جوال تدخل منه.")}</p>
    <div class="row" style="margin-top:6px"><a class="btn ghost sm" href="https://github.com/yasminbudaham/naqaa-showcase/blob/main/docs/PRIVACY.md" target="_blank" rel="noopener">${ic("lock")} ${t("Privacy", "الخصوصية")}</a><button class="btn ghost sm" style="color:#b23b2e" onclick="deleteMyData()">${ic("trash")} ${t("Delete my account and data", "حذف حسابي وبياناتي")}</button></div></div>
  <div class="card"><h2>${ic("receipt")} ${t("My reports", "بلاغاتي")}</h2>${mine.length ? mine.map(r => `<a style="display:block;text-decoration:none;color:inherit" href="#/track/${r.code}">${item(r)}</a>`).join("") : `<p>${t("No reports yet. Scan a Naqaa sign or press New report.", "لا توجد بلاغات بعد. امسح لوحة نقاء أو اضغط بلاغ جديد.")}</p>`}</div>`;
};
function deleteMyData() {
  const u = me(); if (!u) return;
  if (!confirm(t("Delete your account and your details? Your reports stay for the clean-up teams, but without your name or mobile. This cannot be undone.", "حذف حسابك وبياناتك؟ تبقى بلاغاتك لفرق التنظيف لكن بدون اسمك أو رقمك. لا يمكن التراجع."))) return;
  DB.reports.forEach(r => { if (r.reporter === u.username) { r.reporter = null; r.phone = ""; } });
  DB.users = DB.users.filter(x => x.username !== u.username); save();
  logout(); toast("🗑️", t("Your account and details were deleted.", "تم حذف حسابك وبياناتك."));
}
function saveMobile() { const u = me(); u.mobile = $("meMobile").value.trim().slice(0, 20); save(); toast("✔", t("Saved.", "تم الحفظ.")); }
/* ---------- admin: staff and visitor accounts ---------- */
function setRoles(un, v) { const u = DB.users.find(x => x.username === un); if (un === S.session.username && !v.includes("admin")) return toast("⚠️", t("You can't remove your own admin role.", "لا يمكنك إزالة دور المشرف عن نفسك.")) || render(); u.roles = v ? v.split("+") : []; save(); render(); }
function setTeam(un, v) { DB.users.find(x => x.username === un).team = v; save(); render(); }
function setStatus(un, st) {
  const u = DB.users.find(x => x.username === un);
  if (un === S.session.username) return toast("⚠️", t("You can't stop your own account.", "لا يمكنك إيقاف حسابك."));
  if (st === "active" && u.kind === "staff" && !u.roles.length) u.roles = [u.wants || "team"];
  u.status = st; save(); toast("✔", st === "active" ? t("Account is active.", "الحساب فعّال.") : t("Account stopped.", "تم إيقاف الحساب.")); render();
}
function accountsTable() {
  const staff = DB.users.filter(u => u.kind === "staff"), vis = DB.users.filter(u => u.kind === "visitor");
  const stName = s => ({ active: t("Active", "فعّال"), pending: t("Waiting for approval", "بانتظار الموافقة"), disabled: t("Stopped", "موقوف") }[s]);
  const roleSel = u => `<select style="width:auto" onchange="setRoles('${u.username}',this.value)">${[["", "-", "-"], ["team", "Team", "فريق"], ["admin", "Admin", "مشرف"], ["team+admin", "Team + Admin", "فريق + مشرف"], ["partner", "Partner (view only)", "شريك (عرض فقط)"]].map(([v, en, ar]) => `<option value="${v}" ${[...u.roles].sort().join("+") === v.split("+").sort().join("+") ? "selected" : ""}>${t(en, ar)}</option>`).join("")}</select>`;
  const teamSel = u => `<select style="width:auto" onchange="setTeam('${u.username}',this.value)">${Object.entries(NAQAA.teams).map(([k, v]) => `<option value="${k}" ${u.team === k ? "selected" : ""}>${esc(L(v))}</option>`).join("")}</select>`;
  const act = u => u.status === "pending" ? `<button class="btn sm green" onclick="setStatus('${u.username}','active')">${ic("check")} ${t("Approve", "موافقة")}</button> <button class="btn sm ghost" onclick="setStatus('${u.username}','disabled')">${t("Refuse", "رفض")}</button>`
    : u.status === "active" ? `<button class="btn sm ghost" onclick="setStatus('${u.username}','disabled')">${t("Stop", "إيقاف")}</button>` : `<button class="btn sm" onclick="setStatus('${u.username}','active')">${t("Turn on", "تفعيل")}</button>`;
  const pend = staff.filter(u => u.status === "pending").length;
  return `<div class="card"><h2>${ic("team")} ${t("Staff accounts", "حسابات الموظفين")} ${pend ? `<span class="tag-urgent">${pend} ${t("waiting", "بانتظار")}</span>` : ""}</h2>
  <p class="note">${t("There can be many admins and many team members. New staff wait here until an admin approves them.", "يمكن وجود عدة مشرفين وعدة أعضاء فريق. الموظف الجديد ينتظر هنا حتى يوافق المشرف.")}</p><div class="scroll"><table class="t">
  <tr><th>${t("Name", "الاسم")}</th><th>${t("Username", "اسم المستخدم")}</th><th>${t("Role", "الدور")}</th><th>${t("Team", "الفريق")}</th><th>${t("Status", "الحالة")}</th><th></th></tr>
  ${staff.map(u => `<tr><td>${esc(u.name)}${u.org ? `<br><small class="note">${esc(u.org)}</small>` : ""}${u.status === "pending" && u.wants ? `<br><small class="note">${t("asked to join as", "طلب الانضمام كـ")} ${t(ROLES[u.wants].en, ROLES[u.wants].ar)}</small>` : ""}</td><td>${esc(u.username)}</td><td>${roleSel(u)}</td><td>${teamSel(u)}</td><td>${stName(u.status)}</td><td>${act(u)}</td></tr>`).join("")}</table></div></div>
  <div class="card"><h2>${ic("user")} ${t("Registered visitors", "الزوار المسجلون")}</h2><p class="note">${t("Optional accounts for people who visit often. Visitors without an account can still report.", "حسابات اختيارية لمن يزور كثيراً. الزائر بدون حساب يستطيع التبليغ أيضاً.")}</p><div class="scroll"><table class="t">
  <tr><th>${t("Name", "الاسم")}</th><th>${t("Username", "اسم المستخدم")}</th><th>${t("Reports", "البلاغات")}</th><th>${t("Cleared", "تمت معالجتها")}</th><th>${t("Joined", "انضم")}</th><th>${t("Status", "الحالة")}</th><th></th></tr>
  ${vis.map(u => { const rs = DB.reports.filter(r => r.reporter === u.username); return `<tr><td>${esc(u.name)}</td><td>${esc(u.username)}</td><td>${rs.length}</td><td>${rs.filter(r => r.status === "cleared").length}</td><td>${when(u.createdAt)}</td><td>${stName(u.status)}</td><td>${act(u)}</td></tr>`; }).join("") || `<tr><td colspan="7" class="note">-</td></tr>`}</table></div>
  <p class="note">${t("Passwords are scrambled (SHA-256), never saved as plain text.", "كلمات المرور مشفّرة (SHA-256) ولا تُحفظ كنص عادي.")}</p></div>`;
}
function item(r, actions, admin) {
  const tp = type(r.type), p = place(r.place);
  return `<div class="item"><div class="row"><b style="font-size:17px" class="tline"><span style="color:${tp.color}">${ic(tIcon(r.type))}</span> ${esc(L(tp))}</b> · ${esc(L(p))} ${r.urgent ? `<span class="tag-urgent">${t("URGENT", "عاجل")}</span>` : ""}<span style="margin-inline-start:auto">${badge(r.status)}</span></div>
    <div class="meta">${esc(r.code)} · ${when(r.createdAt)}${admin ? " · " + t("team", "الفريق") + ": " + esc(L(NAQAA.teams[r.team])) : ""}${r.phone && admin ? " · 📞 " + esc(r.phone) : ""}${r.reporter && admin ? " · 👤 " + esc((DB.users.find(u => u.username === r.reporter) || {}).name || r.reporter) : ""}</div>
    ${r.note ? `<div>${esc(r.note)}</div>` : ""}
    ${r.photo ? `<img class="ph" src="${r.photo}" alt="photo">` : ""}${r.afterPhoto ? `<img class="ph" src="${r.afterPhoto}" alt="after">` : ""}${actions || ""}</div>`;
}
function qrSVG(text) {
  try { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  catch (e) { return `<p class="note">QR</p>`; }
}

/* ---------- actions ---------- */
async function pickPhoto(inp) { if (!inp.files[0]) return; try { F.photo = await compress(inp.files[0]); const i = $("prev"); i.src = F.photo; i.style.display = "block"; } catch (e) { toast("Photo", t("Could not read this photo.", "تعذر قراءة الصورة.")); } }
function sendReport() {
  F.note = ($("note") || {}).value || ""; F.phone = ($("phone") || {}).value || "";
  if (!F.place) return toast(t("Where?", "أين؟"), t("Choose the place first.", "اختر المكان أولاً."));
  if (!F.type) return toast(t("What?", "ماذا؟"), t("Choose what you saw.", "اختر ما رأيت."));
  const r = newReport(Object.assign({}, F, { reporter: isVisitor() ? me().username : null }));
  S.justSent = r.code;
  Object.assign(F, { place: "", type: "", note: "", photo: null, phone: "" });
  location.hash = "#/sent/" + r.code;
}
function find(code) { return DB.reports.find(r => r.code === code); }
function adminCheck(code) { const r = find(code); r.team = $("tm-" + code).value; r.status = "checked"; r.history.push({ status: "checked", at: new Date().toISOString(), by: "Admin", note: t("Sent to ", "أُرسل إلى ") + L(NAQAA.teams[r.team]) }); save(); toast("✔", t(`${code} sent to the team`, `${code} أُرسل للفريق`)); render(); }
function adminReject(code) { const r = find(code); r.status = "rejected"; r.history.push({ status: "rejected", at: new Date().toISOString(), by: "Admin", note: t("Could not be confirmed", "لم يتم التأكد من البلاغ") }); save(); render(); }
function teamAct(code, st) { const r = find(code); r.status = st; r.history.push({ status: st, at: new Date().toISOString(), by: L(NAQAA.teams[S.team], "en"), note: "" }); save(); toast("🚗", t("Visitor can see you are on the way", "الزائر يرى أنكم في الطريق")); render(); }
let afterPhoto = null;
function clearModal(code) { afterPhoto = null;
  modal(`<h2>${ic("check")} ${t("Mark as cleared", "تأكيد المعالجة")}</h2><label>${t("What did the team do?", "ماذا فعل الفريق؟")}</label><textarea id="cnote">${t("Area cleaned and checked.", "تم تنظيف المكان والتأكد منه.")}</textarea>
  <label>${ic("camera")} ${t("After photo (optional)", "صورة بعد المعالجة (اختياري)")}</label><input type="file" accept="image/*" capture="environment" onchange="compress(this.files[0]).then(p=>afterPhoto=p)">
  <button class="btn w green" style="margin-top:12px" onclick="doClear('${code}')">${t("Confirm", "تأكيد")}</button>`); }
function doClear(code) { const r = find(code); r.status = "cleared"; r.afterPhoto = afterPhoto; r.history.push({ status: "cleared", at: new Date().toISOString(), by: L(NAQAA.teams[S.team], "en"), note: $("cnote").value }); save(); closeModal(); toast("✅", t(`${code} cleared. The visitor will see it.`, `${code} تمت معالجته. سيظهر ذلك للزائر.`)); render(); }

if (!DB) seed();
if (!DB.users) { seedUsers(); save(); }
upgradeUsers();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
render();
