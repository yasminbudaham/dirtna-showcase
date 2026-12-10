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
/* session = { username, role } where role is "team" or "admin" */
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
  DB.users = NAQAA.demoAccounts.map(a => ({ name: a.name, username: a.username, hash: hashPw(a.username, a.password), roles: a.roles, team: a.team, createdAt: new Date().toISOString(), demo: true }));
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
    history: [{ status: "received", at: at || new Date().toISOString(), by: "Visitor", note: "" }] };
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
const reportLink = id => siteBase().replace(/#.*$/, "") + "#/report?p=" + id;
function placeStatus(id) {
  const open = DB.reports.filter(r => r.place === id && !["cleared", "rejected"].includes(r.status));
  if (open.some(r => r.urgent)) return { cls: "urgent", txt: t("Urgent report open", "بلاغ عاجل مفتوح"), n: open.length };
  if (open.length) return { cls: "open", txt: t("Being handled", "قيد المعالجة"), n: open.length };
  return { cls: "clean", txt: t("No open reports", "لا توجد بلاغات مفتوحة"), n: 0 };
}

/* ---------- map of Al Dhafra (simplified drawing) ---------- */
function mapSVG(reports) {
  const pins = NAQAA.places.map(p => {
    const st = placeStatus(p.id); const c = { clean: "#2e8b57", open: "#d68910", urgent: "#c0392b" }[st.cls];
    return `<g class="${st.cls === "urgent" ? "pulse" : ""}"><circle cx="${p.x}" cy="${p.y}" r="${st.n ? 15 : 10}" fill="${c}" opacity=".22"/>
    <path d="M${p.x} ${p.y + 2} c-7 -9 -10 -13 -10 -18 a10 10 0 0 1 20 0 c0 5 -3 9 -10 18z" fill="${c}" stroke="#fff" stroke-width="1.5"/>
    <text x="${p.x}" y="${p.y - 15}" text-anchor="middle" font-size="11" fill="#fff">${p.kind === "beach" ? "🏖" : "⛺"}</text>
    <text x="${p.x}" y="${p.y + 20}" text-anchor="middle" font-size="14" font-family="Times New Roman" fill="#17312b">${esc(L(p))}${st.n ? " (" + st.n + ")" : ""}</text></g>`;
  }).join("");
  return `<div class="map"><svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of Al Dhafra">
  <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9e4ea"/><stop offset="1" stop-color="#7fd0dc"/></linearGradient>
  <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e7c4"/><stop offset="1" stop-color="#e9c98a"/></linearGradient>
  <pattern id="dunes" width="60" height="24" patternUnits="userSpaceOnUse"><path d="M0 20 q15 -14 30 0 t30 0" fill="none" stroke="#d9a441" stroke-width="2" opacity=".5"/></pattern></defs>
  <rect width="800" height="420" fill="url(#sand)"/>
  <path d="M0 0 H800 V58 C740 70 700 62 660 74 C590 92 520 70 430 84 C350 96 300 80 230 72 C150 64 90 84 0 92 Z" fill="url(#sea)"/>
  <ellipse cx="470" cy="34" rx="44" ry="13" fill="url(#sand)"/><ellipse cx="330" cy="44" rx="28" ry="9" fill="url(#sand)"/>
  <rect x="0" y="250" width="800" height="170" fill="url(#dunes)"/>
  <path d="M380 395 q140 -80 330 -40" fill="none" stroke="#c98d2c" stroke-width="3" stroke-dasharray="4 6" opacity=".6"/>
  <text x="16" y="24" font-family="Times New Roman" font-size="15" fill="#0F5E5A">Arabian Gulf · الخليج العربي</text>
  <text x="16" y="408" font-family="Times New Roman" font-size="15" fill="#8a6a2a">Al Dhafra · الظفرة · Liwa · ليوا</text>
  ${pins}</svg>
  <div class="legend"><span><i class="dot" style="background:#2e8b57"></i>${t("No open reports", "لا بلاغات")}</span><span><i class="dot" style="background:#d68910"></i>${t("Being handled", "قيد المعالجة")}</span><span><i class="dot" style="background:#c0392b"></i>${t("Urgent", "عاجل")}</span><span>🏖 ${t("Beach", "شاطئ")}</span><span>⛺ ${t("Desert camp", "مخيم صحراوي")}</span></div></div>`;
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
  const items = [["home", "🏠", "Home", "الرئيسية"], ["report", "📸", "Report", "بلّغ"], ["track", "🔎", "Track", "تتبع"]];
  if (!se) items.push(["login", "🔐", "Staff login", "دخول الموظفين"]);
  else if (se.role === "team") items.push(["team", "🧹", "My tasks", "مهامي"], ["signs", "🔳", "QR signs", "لوحات QR"]);
  else items.push(["admin", "🛡️", "Admin", "المشرف"], ["signs", "🔳", "QR signs", "لوحات QR"]);
  $("navlinks").innerHTML = items.map(([k, ic, en, ar]) => `<a href="#/${k === "home" ? "" : k}" class="${active === k ? "on" : ""}">${ic} ${t(en, ar)}</a>`).join("") +
    (se ? `<button onclick="logout()">${t("Log out", "خروج")}</button>` : "") +
    `<button onclick="setLang('${S.lang === "ar" ? "en" : "ar"}')">${S.lang === "ar" ? "EN" : "عربي"}</button>`;
  $("bnav").innerHTML = items.slice(0, 5).map(([k, ic, en, ar]) => `<a href="#/${k === "home" ? "" : k}" class="${active === k ? "on" : ""}"><span>${ic}</span>${t(en, ar)}</a>`).join("");
}
function render() {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
  const r = route(); nav(r.page);
  const v = VIEWS[r.page] || VIEWS.home;
  $("main").innerHTML = v(r);
  window.scrollTo({ top: 0 });
  if (S.after) { const f = S.after; S.after = null; f(); }
}
window.addEventListener("hashchange", render);
window.addEventListener("storage", e => { if (e.key === "nq_db") { DB = store.get("nq_db", DB); render(); } }); // other tabs on this device

/* ---------- report form state ---------- */
const F = { place: "", type: "", note: "", photo: null, phone: "" };

/* ---------- views ---------- */
const VIEWS = {
  home() {
    const open = DB.reports.filter(r => !["cleared", "rejected"].includes(r.status)).length;
    const cleared = DB.reports.filter(r => r.status === "cleared").length;
    const mine = store.get("nq_mine", []);
    return `<section class="hero"><div><h1>${t("See it? Snap it. We'll clear it.", "شفتها؟ صوّرها. وخلّها نظيفة.")}</h1>
      <p>${t("Rubbish, a fire pit left burning, or an injured animal at a beach or desert camp in Al Dhafra? Scan the Naqaa QR sign there, send a photo in under a minute, and follow it until it is cleared. No app, no account.", "نفايات، موقد نار مشتعل، أو حيوان مصاب في شاطئ أو مخيم صحراوي في الظفرة؟ امسح لوحة نقاء في المكان، أرسل صورة خلال أقل من دقيقة، وتابع البلاغ حتى تتم المعالجة. بدون تطبيق وبدون حساب.")}</p>
      <a class="btn green" href="#/report">📸 ${t("Report now", "بلّغ الآن")}</a> <a class="btn ghost" href="#/track">🔎 ${t("Track my report", "تتبع بلاغي")}</a></div>
      <img src="assets/logo-full.png" alt="Naqaa | نقاء - Khalleeha Nadheefa"></section>
    <div class="steps">
      <div class="step"><span>🔳</span><b>${t("1. Scan", "1. امسح")}</b>${t("the QR sign at the place", "لوحة QR في المكان")}</div>
      <div class="step"><span>📸</span><b>${t("2. Snap", "2. صوّر")}</b>${t("a photo and pick what it is", "وحدد نوع البلاغ")}</div>
      <div class="step"><span>🧹</span><b>${t("3. Team acts", "3. الفريق يتحرك")}</b>${t("the right team gets it", "يصل للفريق المختص")}</div>
      <div class="step"><span>✅</span><b>${t("4. Follow", "4. تابع")}</b>${t("until it is cleared", "حتى تتم المعالجة")}</div></div>
    <div class="kpis" style="margin-top:14px"><div class="kpi"><b>${DB.reports.length}</b>${t("reports sent", "بلاغات مرسلة")}</div><div class="kpi"><b>${cleared}</b>${t("cleared", "تمت معالجتها")}</div><div class="kpi"><b>${open}</b>${t("being handled", "قيد المعالجة")}</div><div class="kpi"><b>${NAQAA.places.length}</b>${t("places with QR signs", "أماكن فيها لوحات")}</div></div>
    ${mine.length ? `<div class="card"><h2>${t("My reports on this phone", "بلاغاتي على هذا الجهاز")}</h2>${mine.slice().reverse().map(c => { const r = DB.reports.find(x => x.code === c); return r ? `<a class="item" style="display:block;text-decoration:none;color:inherit" href="#/track/${r.code}"><div class="row"><b>${type(r.type).icon} ${esc(r.code)}</b> · ${esc(L(place(r.place)))} <span style="margin-inline-start:auto">${badge(r.status)}</span></div></a>` : ""; }).join("")}</div>` : ""}
    <div class="g2"><div class="card"><h2>🗺️ ${t("Places now", "حالة الأماكن الآن")}</h2>${mapSVG()}</div>
    <div class="card"><h2>${t("Beaches and camps", "الشواطئ والمخيمات")}</h2><div class="places">${NAQAA.places.map(p => { const s = placeStatus(p.id); return `<a class="place ${s.cls}" style="text-decoration:none;color:inherit" href="#/report?p=${p.id}"><b>${p.kind === "beach" ? "🏖" : "⛺"} ${esc(L(p))}</b><span>${s.txt}</span></a>`; }).join("")}</div></div></div>`;
  },

  report(r) {
    if (r.q.p && place(r.q.p)) F.place = r.q.p;
    const p = place(F.place);
    return `<div class="card" style="max-width:640px;margin:0 auto">
      ${p ? `<div class="placebar">${p.kind === "beach" ? "🏖" : "⛺"} <div><span class="note">${t("You are at", "أنت في")}</span><br><b>${esc(L(p))}</b></div><a class="note" style="margin-inline-start:auto" href="#/report" onclick="F.place=''">${t("change", "تغيير")}</a></div>`
        : `<label>${t("Where are you?", "أين أنت؟")}</label><select onchange="F.place=this.value;render()"><option value="">${t("Choose the place", "اختر المكان")}</option>${NAQAA.places.map(x => `<option value="${x.id}">${esc(L(x))}</option>`).join("")}</select>`}
      <label>${t("What did you see?", "ماذا رأيت؟")}</label>
      <div class="types">${Object.entries(NAQAA.types).map(([k, v]) => `<button class="type ${F.type === k ? "on" : ""}" onclick="F.type='${k}';document.querySelectorAll('.type').forEach(b=>b.classList.remove('on'));this.classList.add('on')"><span>${v.icon}</span>${esc(L(v))}</button>`).join("")}</div>
      <label>📸 ${t("Take or choose a photo", "التقط أو اختر صورة")}</label>
      <input type="file" accept="image/*" capture="environment" onchange="pickPhoto(this)">
      <img id="prev" src="${F.photo || ""}" style="${F.photo ? "" : "display:none;"}max-height:200px;border-radius:12px;margin-top:8px" alt="">
      <label>${t("Anything to add? (optional)", "أي تفاصيل؟ (اختياري)")}</label>
      <textarea id="note" placeholder="${t("e.g. near the parking, still burning", "مثال: قرب المواقف، ما زالت مشتعلة")}">${esc(F.note)}</textarea>
      <label>${t("Mobile, if the team may call you (optional)", "رقم الجوال إذا أردت تواصل الفريق (اختياري)")}</label>
      <input id="phone" inputmode="tel" value="${esc(F.phone)}" placeholder="05x xxx xxxx">
      <button class="btn big green" style="margin-top:16px" onclick="sendReport()">${t("Send report", "إرسال البلاغ")}</button>
      <p class="note" style="text-align:center">${t("No app, no account. You will get a reference to follow your report.", "بدون تطبيق وبدون حساب. ستحصل على رقم لمتابعة بلاغك.")}</p></div>`;
  },

  sent(r) {
    const rep = DB.reports.find(x => x.code === r.arg);
    if (!rep) return VIEWS.track(r);
    return `<div class="card" style="max-width:560px;margin:0 auto;text-align:center"><div style="font-size:52px">✅</div>
      <h2>${t("Thank you! Your report was sent.", "شكراً لك! تم إرسال بلاغك.")}</h2>
      <p>${t("Your reference number:", "رقم بلاغك:")}</p><div class="ref">${esc(rep.code)}</div>
      <p class="note">${t("It is saved on this phone. You can also take a screenshot.", "تم حفظه على هذا الجهاز، ويمكنك أخذ لقطة شاشة.")}</p>
      <a class="btn w" href="#/track/${rep.code}">🔎 ${t("Follow my report", "تابع بلاغي")}</a></div>`;
  },

  track(r) {
    const code = (r.arg || "").toUpperCase();
    const rep = code && DB.reports.find(x => x.code === code);
    const form = `<div class="card" style="max-width:560px;margin:0 auto"><h2>🔎 ${t("Track a report", "تتبع بلاغ")}</h2>
      <div style="display:flex;gap:8px"><input id="code" placeholder="NQ-1004" value="${esc(code)}"><button class="btn" onclick="location.hash='#/track/'+document.getElementById('code').value.trim().toUpperCase()">${t("Track", "تتبع")}</button></div>
      ${code && !rep ? `<p class="note" style="color:#c0392b">${t("No report with this number on this device.", "لا يوجد بلاغ بهذا الرقم على هذا الجهاز.")}</p>` : ""}</div>`;
    if (!rep) return form;
    const idx = stIdx(rep.status);
    const tl = rep.status === "rejected" ? `<li class="done"><b>${stName("rejected")}</b><small>${esc((rep.history[rep.history.length - 1] || {}).note || "")}</small></li>` :
      NAQAA.status.map((s, i) => { const h = rep.history.filter(x => x.status === s.id).pop();
        return `<li class="${i < idx ? "done" : i === idx ? (s.id === "cleared" ? "done" : "now") : ""}"><b>${esc(L(s))}</b>${h ? `<small>${when(h.at)}${h.by && s.id !== "received" ? " · " + esc(h.by) : ""}${h.note ? " · " + esc(h.note) : ""}</small>` : ""}</li>`; }).join("");
    return form + `<div class="card" style="max-width:560px;margin:14px auto 0"><div class="row" style="display:flex;gap:8px;align-items:center"><b style="font-size:20px">${type(rep.type).icon} ${esc(L(type(rep.type)))}</b><span style="margin-inline-start:auto">${badge(rep.status)}</span></div>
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
    return `<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">🧹 ${esc(L(tm))}</h2><span class="note">${tasks.length} ${t("open tasks", "مهام مفتوحة")} · ${done} ${t("cleared", "منجزة")}</span><span class="note" style="margin-inline-start:auto">👤 ${esc(me().name)}</span></div></div>
      ${tasks.length ? tasks.map(r => item(r, `<div class="row" style="margin-top:10px">${r.status === "checked" ? `<button class="btn sand" onclick="teamAct('${r.code}','onway')">🚗 ${t("On my way", "في الطريق")}</button>` : ""}<button class="btn green" onclick="clearModal('${r.code}')">✅ ${t("Mark cleared", "تمت المعالجة")}</button>${r.phone ? `<a class="btn ghost" href="tel:${esc(r.phone)}">📞 ${t("Call visitor", "اتصل بالزائر")}</a>` : ""}</div>`)).join("")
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
      <div class="tabs">${[["action", "Needs check", "بحاجة للتحقق"], ["open", "Open", "مفتوحة"], ["cleared", "Cleared", "منجزة"], ["all", "All", "الكل"], ["accounts", "Staff accounts", "حسابات الموظفين"]].map(([k, en, ar]) => `<button class="tab ${tab === k ? "on" : ""}" onclick="S.adminTab='${k}';render()">${t(en, ar)}</button>`).join("")}</div>
      ${tab === "accounts" ? accountsTable() : list.length ? list.slice().reverse().map(r => item(r, r.status === "received" ? `<div class="row" style="margin-top:10px"><select id="tm-${r.code}" style="width:auto">${Object.entries(NAQAA.teams).map(([k, v]) => `<option value="${k}" ${r.team === k ? "selected" : ""}>${esc(L(v))}</option>`).join("")}</select><button class="btn" onclick="adminCheck('${r.code}')">✔ ${t("Check and send to team", "تحقق وأرسل للفريق")}</button><button class="btn ghost" onclick="adminReject('${r.code}')">✖ ${t("Not valid", "غير صحيح")}</button></div>` : "", true)).join("") : `<div class="card"><p class="note">${t("Nothing here.", "لا شيء هنا.")}</p></div>`}
    </div><div><div class="card"><h2>🗺️ ${t("Map", "الخريطة")}</h2>${mapSVG()}</div>
      <div class="card"><h2>📊 ${t("Reports by type", "البلاغات حسب النوع")}</h2>${Object.entries(NAQAA.types).map(([k, v]) => { const n = R.filter(r => r.type === k).length; return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:150px">${v.icon} ${esc(L(v))}</span><span style="flex:1;background:#eef3f0;border-radius:6px;height:16px;overflow:hidden"><span style="display:block;height:100%;width:${R.length ? n / R.length * 100 : 0}%;background:${v.color}"></span></span><b>${n}</b></div>`; }).join("")}</div>
      <div class="card"><h2>⚙️ ${t("Demo tools", "أدوات العرض")}</h2><p class="note">${t("Reports are saved in this browser. Reset brings back the demo data.", "البلاغات محفوظة في هذا المتصفح. إعادة الضبط تعيد البيانات التجريبية.")}</p>
        <button class="btn ghost sm" onclick="if(confirm('Reset demo data?')){seed();render();}">↺ ${t("Reset demo data", "إعادة ضبط البيانات")}</button> <a class="btn ghost sm" href="#/signs">🔳 ${t("QR signs", "لوحات QR")}</a></div></div></div>`;
  },

  signs() {
    if (!me()) return VIEWS.login();
    return `<div class="demo-note noprint">🔒 ${t("Only staff (team and admin) can see this page. Visitors never see it: they only scan the printed sign at the beach or camp.", "هذه الصفحة للموظفين فقط (الفريق والمشرف). الزوار لا يرونها، بل يمسحون اللوحة المطبوعة في الشاطئ أو المخيم.")}</div><div class="card noprint"><h2>🔳 ${t("QR signs for each place", "لوحات QR لكل مكان")}</h2>
      <p>${t("Print these and place them at each beach or camp. Scanning a sign opens the report page with the place already filled in.", "اطبعيها وضعيها في كل شاطئ أو مخيم. مسح اللوحة يفتح صفحة البلاغ والمكان محدد مسبقاً.")}</p>
      <label>${t("Website address the QR codes open (your GitHub Pages link)", "عنوان الموقع الذي تفتحه الرموز (رابط GitHub Pages)")}</label>
      <div style="display:flex;gap:8px"><input id="base" value="${esc(siteBase())}"><button class="btn" onclick="store.set('nq_base',document.getElementById('base').value.trim());render()">${t("Update", "تحديث")}</button></div>
      <button class="btn green" style="margin-top:10px" onclick="window.print()">🖨️ ${t("Print signs", "طباعة اللوحات")}</button></div>
      <div class="signs">${NAQAA.places.map(p => `<div class="sign"><img class="logo" src="assets/logo-full.png" alt="Naqaa"><h3>${esc(p.en)}<br>${esc(p.ar)}</h3>
        <div class="icons">🗑️ 🔥 🐢</div>
        <p><b>Saw rubbish, a fire pit or an injured animal?</b><br>Scan, snap, send. No app needed.</p>
        <p class="ar"><b>شفت نفايات أو موقد نار أو حيوان مصاب؟</b><br>امسح، صوّر، أرسل. بدون تطبيق.</p>
        <div class="qr">${qrSVG(reportLink(p.id))}</div><small>${esc(reportLink(p.id))}</small></div>`).join("")}</div>`;
  }
};
/* ---------- staff login, register and role pop-up ---------- */
function me() { return S.session && (DB.users || []).find(u => u.username === S.session.username); }
VIEWS.login = function () {
  const reg = S.showRegister;
  return `<div class="card" style="max-width:460px;margin:0 auto"><h2>🔐 ${reg ? t("Create a staff account", "إنشاء حساب موظف") : t("Staff login", "دخول الموظفين")}</h2>
    <p class="note">${t("For field teams and admins. Visitors don't need an account.", "للفرق الميدانية والمشرفين. الزوار لا يحتاجون حساباً.")}</p>
    ${reg ? `<label>${t("Full name", "الاسم الكامل")}</label><input id="rName" autocomplete="name">` : ""}
    <label>${t("Username", "اسم المستخدم")}</label><input id="lUser" autocomplete="username" autocapitalize="none">
    <label>${t("Password", "كلمة المرور")}</label><input id="lPass" type="password" autocomplete="${reg ? "new-password" : "current-password"}" onkeydown="if(event.key==='Enter')${reg ? "doRegister()" : "doLogin()"}">
    ${reg ? `<label>${t("Your team", "فريقك")}</label><select id="rTeam">${Object.entries(NAQAA.teams).map(([k, v]) => `<option value="${k}">${esc(L(v))}</option>`).join("")}</select>` : ""}
    <button class="btn w" style="margin-top:14px" onclick="${reg ? "doRegister()" : "doLogin()"}">${reg ? t("Create account", "إنشاء الحساب") : t("Log in", "دخول")}</button>
    <p style="text-align:center"><a href="#/login" onclick="S.showRegister=${reg ? "false" : "true"};render();return false">${reg ? t("I already have an account", "لدي حساب") : t("New? Create an account", "جديد؟ أنشئ حساباً")}</a></p>
    ${reg ? "" : `<div class="demo-note">${t("Demo account for judges:", "حساب تجريبي للحكام:")} <b>judge</b> / <b>Judge@2026</b></div>`}</div>`;
};
function doLogin() {
  const un = $("lUser").value.trim().toLowerCase(), pw = $("lPass").value;
  const u = (DB.users || []).find(x => x.username === un);
  if (!u || u.hash !== hashPw(un, pw)) return toast(t("Login", "الدخول"), t("Wrong username or password.", "اسم المستخدم أو كلمة المرور غير صحيحة."));
  chooseRole(u);
}
function doRegister() {
  const name = $("rName").value.trim(), un = $("lUser").value.trim().toLowerCase(), pw = $("lPass").value, team = $("rTeam").value;
  if (!name || !un || !pw) return toast(t("Almost there", "باقي خطوة"), t("Fill in name, username and password.", "اكتب الاسم واسم المستخدم وكلمة المرور."));
  if (!/^[a-z0-9._-]{3,20}$/.test(un)) return toast(t("Username", "اسم المستخدم"), t("Use 3 to 20 English letters or numbers.", "استخدم من 3 إلى 20 حرفاً إنجليزياً أو رقماً."));
  if (pw.length < 6) return toast(t("Password", "كلمة المرور"), t("At least 6 characters.", "6 أحرف على الأقل."));
  if (DB.users.some(x => x.username === un)) return toast(t("Username", "اسم المستخدم"), t("This username is taken.", "اسم المستخدم مستخدم من قبل."));
  const u = { name: name.slice(0, 60), username: un, hash: hashPw(un, pw), roles: ["team", "admin"], team, createdAt: new Date().toISOString() };
  DB.users.push(u); save(); S.showRegister = false;
  toast("✔", t("Account created and saved.", "تم إنشاء الحساب وحفظه.")); chooseRole(u);
}
function chooseRole(u) {
  const opt = (r, ic, en, ar, sub) => u.roles.includes(r) ? `<button class="type" style="width:100%;margin-bottom:10px" onclick="startAs('${u.username}','${r}')"><span>${ic}</span><b>${t(en, ar)}</b><br><small class="note">${sub}</small></button>` : "";
  modal(`<h2>${t(`Welcome, ${esc(u.name)}`, `أهلاً ${esc(u.name)}`)}</h2><p>${t("Continue as:", "تابع بصفتك:")}</p>
    ${opt("team", "🧹", "Field team member", "عضو فريق ميداني", esc(L(NAQAA.teams[u.team])))}
    ${opt("admin", "🛡️", "Admin", "مشرف", t("Check reports, send them to teams, manage accounts", "تحقق من البلاغات ووزعها وأدر الحسابات"))}`);
}
function startAs(un, role) { S.session = { username: un, role }; store.set("nq_session", S.session); closeModal(); location.hash = role === "admin" ? "#/admin" : "#/team"; render(); }
function logout() { S.session = null; store.set("nq_session", null); location.hash = "#/"; render(); }
function accountsTable() {
  return `<div class="card"><h2>👥 ${t("Staff accounts (saved in the database)", "حسابات الموظفين (محفوظة في قاعدة البيانات)")}</h2><div class="scroll"><table class="t"><tr><th>${t("Name", "الاسم")}</th><th>${t("Username", "اسم المستخدم")}</th><th>${t("Can be", "الصلاحية")}</th><th>${t("Team", "الفريق")}</th><th>${t("Created", "أُنشئ")}</th></tr>
  ${DB.users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.username)}</td><td>${u.roles.map(r => r === "admin" ? t("Admin", "مشرف") : t("Team", "فريق")).join(" + ")}</td><td>${esc(L(NAQAA.teams[u.team]))}</td><td>${when(u.createdAt)}</td></tr>`).join("")}</table></div>
  <p class="note">${t("Passwords are scrambled (SHA-256), never saved as plain text.", "كلمات المرور مشفّرة (SHA-256) ولا تُحفظ كنص عادي.")}</p></div>`;
}
function item(r, actions, admin) {
  const tp = type(r.type), p = place(r.place);
  return `<div class="item"><div class="row"><b style="font-size:17px">${tp.icon} ${esc(L(tp))}</b> · ${esc(L(p))} ${r.urgent ? `<span class="tag-urgent">${t("URGENT", "عاجل")}</span>` : ""}<span style="margin-inline-start:auto">${badge(r.status)}</span></div>
    <div class="meta">${esc(r.code)} · ${when(r.createdAt)}${admin ? " · " + t("team", "الفريق") + ": " + esc(L(NAQAA.teams[r.team])) : ""}${r.phone && admin ? " · 📞 " + esc(r.phone) : ""}</div>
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
  const r = newReport(F);
  const mine = store.get("nq_mine", []); mine.push(r.code); store.set("nq_mine", mine);
  Object.assign(F, { place: "", type: "", note: "", photo: null, phone: "" });
  location.hash = "#/sent/" + r.code;
}
function find(code) { return DB.reports.find(r => r.code === code); }
function adminCheck(code) { const r = find(code); r.team = $("tm-" + code).value; r.status = "checked"; r.history.push({ status: "checked", at: new Date().toISOString(), by: "Admin", note: t("Sent to ", "أُرسل إلى ") + L(NAQAA.teams[r.team]) }); save(); toast("✔", t(`${code} sent to the team`, `${code} أُرسل للفريق`)); render(); }
function adminReject(code) { const r = find(code); r.status = "rejected"; r.history.push({ status: "rejected", at: new Date().toISOString(), by: "Admin", note: t("Could not be confirmed", "لم يتم التأكد من البلاغ") }); save(); render(); }
function teamAct(code, st) { const r = find(code); r.status = st; r.history.push({ status: st, at: new Date().toISOString(), by: L(NAQAA.teams[S.team], "en"), note: "" }); save(); toast("🚗", t("Visitor can see you are on the way", "الزائر يرى أنكم في الطريق")); render(); }
let afterPhoto = null;
function clearModal(code) { afterPhoto = null;
  modal(`<h2>✅ ${t("Mark as cleared", "تأكيد المعالجة")}</h2><label>${t("What did the team do?", "ماذا فعل الفريق؟")}</label><textarea id="cnote">${t("Area cleaned and checked.", "تم تنظيف المكان والتأكد منه.")}</textarea>
  <label>📸 ${t("After photo (optional)", "صورة بعد المعالجة (اختياري)")}</label><input type="file" accept="image/*" capture="environment" onchange="compress(this.files[0]).then(p=>afterPhoto=p)">
  <button class="btn w green" style="margin-top:12px" onclick="doClear('${code}')">${t("Confirm", "تأكيد")}</button>`); }
function doClear(code) { const r = find(code); r.status = "cleared"; r.afterPhoto = afterPhoto; r.history.push({ status: "cleared", at: new Date().toISOString(), by: L(NAQAA.teams[S.team], "en"), note: $("cnote").value }); save(); closeModal(); toast("✅", t(`${code} cleared. The visitor will see it.`, `${code} تمت معالجته. سيظهر ذلك للزائر.`)); render(); }

if (!DB) seed();
if (!DB.users) { seedUsers(); save(); }
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
render();
