/* Zabayen - Min Al Dhafra | زباين - من الظفرة
   Keeps Al Dhafra home and family businesses connected to their buyers all year.
   Buyers scan the QR card at the stall, save the business (with a free account), and order again later.
   One-page web app: works by double-clicking index.html, on GitHub Pages, and on phones.
   Data is saved in the browser (localStorage) of the device being used. The next step is a shared online database. */

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return (store.mem || {})[k] || d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { store.mem = store.mem || {}; store.mem[k] = v; } }
};
/* which device: phone, tablet (iPad included) or desktop, so each screen fits */
const DEV = (() => { const touch = (window.matchMedia && matchMedia("(pointer:coarse)").matches) || navigator.maxTouchPoints > 1; const w = Math.min(screen.width, screen.height); return touch ? (w < 600 ? "phone" : "tablet") : "desktop"; })();
document.documentElement.classList.add("dev-" + DEV);
/* tapping the logo plays the opening screen again, then shows the home page */
function replayLoader() {
  if (window.__ld) { const d = document.createElement("div"); d.innerHTML = window.__ld; const l = d.firstElementChild; l.classList.remove("out"); document.body.appendChild(l);
    setTimeout(() => { l.classList.add("out"); setTimeout(() => l.remove(), 600); }, 1500); }
  if (location.hash && location.hash !== "#/") location.hash = "#/"; else render();
  return false;
}
const S = { lang: store.get("dy_lang", "en"), session: store.get("dy_session", null), tab: "orders", atab: "users", cat: "all", cart: {}, period: "month", view: "owner" };
let DB = store.get("dy_db4", null);
function save() { try { store.set("dy_db4", DB); } catch (e) { toast("⚠️", t("Storage is full. Use smaller photos.", "المساحة ممتلئة. استخدم صوراً أصغر.")); } }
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
const hashPw = (u, p) => sha256("dayem:" + u.toLowerCase() + ":" + p);

/* ---------- demo data ---------- */
const DAY = 86400e3, NOW = () => Date.now(), iso = ms => new Date(ms).toISOString();
function mkUser(a) {
  return { name: a.name, username: a.username, hash: hashPw(a.username, a.password), kind: a.kind, roles: a.roles || [a.kind], biz: a.biz || [], position: a.position || "",
    mobile: a.mobile || "", dob: a.dob || "", dobOk: !!a.dob, contact: a.contact || "whatsapp", photo: "", addr: a.addr || null, status: "active", createdAt: iso(NOW() - 60 * DAY), demo: true };
}
function seed() {
  DB = { ver: 6, oseq: 1000, businesses: [], orders: [], users: [], saves: [], favs: [], carts: {}, gifts: [], events: [], festivals: seedFestivals() };
  ZABAYEN.businesses.forEach(b => DB.businesses.push({ id: b.id, owner: b.owner, en: b.en, ar: b.ar, cat: b.cat, area: b.area, whatsapp: b.whatsapp, socials: (b.socials || []).slice(),
    address: b.address, addressAr: b.addressAr, map: b.map, storyEn: b.storyEn, storyAr: b.storyAr, approved: true, example: true, createdAt: iso(NOW() - 400 * DAY),
    color: b.color || "#6B3E26", logo: "", email: "", paused: false,
    bank: b.id === "umsaeed" ? { name: "Um Saeed Dates", iban: "AE07 0331 2345 6789 0123 456", bank: "Example Bank" } : null,
    loyalty: { every: 5, gift: { en: "a free gift box", ar: "علبة هدية مجانية" } },
    products: b.products.map((x, i) => ({ id: b.id + "-" + i, en: x[0], ar: x[1], price: x[2], icon: x[3], desc: "", photos: [], available: true, stock: b.stock ? b.stock[i] : 10,
      discount: x[4] ? { pct: x[4].pct, firstN: x[4].firstN || 0, used: x[4].firstN ? 3 : 0 } : null })) }));
  DB.users = ZABAYEN.demoAccounts.map(mkUser);
  // example customers and saves over the last year, so the reports have something to show
  const buyers = [["Fatima Al Mansoori", "0501111111", "fatima", "1994-12-20"], ["Hamad Al Mazrouei", "0502222222", "", ""], ["Noura Al Hameli", "0503333333", "", "1990-01-05"], ["Khalid Al Rumaithi", "0504444444", "", ""], ["Mariam Al Dhaheri", "0505555555", "", ""], ["Salama Al Qubaisi", "0506666666", "", "1988-12-28"], ["Ahmed Al Marar", "0507777777", "", ""]];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  DB.businesses.forEach((b, bi) => {
    const n = [70, 54, 30, 41, 22, 18][bi] || 20, fs = DB.festivals.filter(f => !f.test && f.apps.some(a => a.biz === b.id));
    for (let i = 0; i < n; i++) { const at = NOW() - Math.pow(rnd(), 1.6) * 360 * DAY, from = fs.filter(f => new Date(f.start).getTime() <= at).pop();
      DB.saves.push({ user: "buyer" + Math.floor(rnd() * 900), biz: b.id, at: iso(at), from: from && rnd() > .3 ? from.id : "" }); }
    const orders = [16, 12, 6, 9, 5, 4][bi] || 4;
    for (let i = 0; i < orders; i++) {
      const by = buyers[Math.floor(rnd() * (bi === 0 ? 4 : 7))], ago = Math.pow(rnd(), 1.3) * 330 + 0.2;
      const items = b.products.slice(0, 1 + Math.floor(rnd() * 2)).map(p => ({ id: p.id, q: 1 + Math.floor(rnd() * 2) }));
      const o = makeOrder(b, items, { name: by[0], mobile: by[1], username: by[2], method: rnd() > .45 ? "delivery" : "pickup", contactVia: "whatsapp", emirate: "Abu Dhabi (Al Dhafra)", area: "Madinat Zayed", address: "Villa 12, street 4", note: "" }, iso(NOW() - ago * DAY), true);
      const st = ago > 3 ? "done" : ["sent", "confirmed", "ready"][Math.floor(rnd() * 3)], seq = ["sent", "confirmed", "ready", "done"];
      for (let k = 1; k <= seq.indexOf(st); k++) { o.status = seq[k]; o.history.push({ status: seq[k], at: iso(new Date(o.createdAt).getTime() + k * 4 * 3600e3) }); }
    }
  });
  // a loyal registered buyer (Fatima): 5 orders at Um Saeed (loyalty gift due) and a birthday soon
  const um = DB.businesses.find(b => b.id === "umsaeed");
  [200, 140, 90, 45, 9].forEach(d => { const o = makeOrder(um, [{ id: um.products[0].id, q: 2 }], { name: "Fatima Al Mansoori", mobile: "0501111111", username: "fatima", method: "delivery", contactVia: "whatsapp", emirate: "Abu Dhabi (Al Dhafra)", area: "Madinat Zayed", address: "Villa 8, street 2" }, iso(NOW() - d * DAY), true);
    ["confirmed", "ready", "done"].forEach((s, k) => { o.status = s; o.history.push({ status: s, at: iso(new Date(o.createdAt).getTime() + (k + 1) * 4 * 3600e3) }); }); });
  DB.events = ZABAYEN.events.map((e, i) => { const n = new Date(), s = e.day != null ? new Date(n.getFullYear(), n.getMonth(), n.getDate() + e.day + (e.day === 0 && n.getHours() >= e.hour ? 1 : 0), e.hour).getTime() : NOW() + e.start * 3600e3;
    return { id: "ev" + i, biz: e.biz, fest: e.fest || "", en: e.en, ar: e.ar, where: e.where, whereAr: e.whereAr, start: iso(s), end: iso(s + e.hours * 3600e3) }; });
  seedV6(); upgradeV7(); upgradeV9(); save();
}
/* Version 6 examples: product stock, favourites, a cart, cancelled / returned / on-the-way orders, and gifts.
   Runs once on a new database, and once on data saved by an older version. */
function seedV6() {
  const B = id => DB.businesses.find(b => b.id === id);
  DB.favs = DB.favs || []; DB.carts = DB.carts || {}; DB.gifts = DB.gifts || [];
  DB.businesses.forEach(b => { const src = ZABAYEN.businesses.find(x => x.id === b.id) || {};
    if (b.color == null) b.color = src.color || "#6B3E26"; if (b.email == null) b.email = ""; if (b.logo == null) b.logo = ""; if (b.paused == null) b.paused = false;
    b.products.forEach((p, i) => { if (p.stock == null) p.stock = src.stock && src.stock[i] != null ? src.stock[i] : 10; }); });
  const step = (o, list, hrs) => list.forEach((s, k) => { o.status = s; o.history.push({ status: s, at: iso(new Date(o.createdAt).getTime() + (k + 1) * (hrs || 4) * 3600e3) }); });
  const fat = (m) => ({ name: "Fatima Al Mansoori", mobile: "0501111111", username: "fatima", method: m, contactVia: "whatsapp", emirate: "Abu Dhabi (Al Dhafra)", area: "Madinat Zayed", address: "Villa 8, street 2" });
  if (DB.users.some(u => u.username === "fatima") && !DB.orders.some(o => o.scenario)) {
    const oud = B("oudmirfa"), sadu = B("bintsadu"), lq = B("luqaimat"), um = B("umsaeed");
    if (oud) { const o = makeOrder(oud, [{ id: oud.products[0].id, q: 1 }], fat("delivery"), iso(NOW() - 20 * DAY), true); step(o, ["confirmed", "ready", "done"]);
      o.status = "return_req"; o.returnReason = "too_strong"; o.returnHow = "pickup"; o.history.push({ status: "return_req", at: iso(NOW() - 17 * DAY) });
      o.status = "returned"; o.returnNote = tx("Picked up from the buyer. The money was sent back by bank transfer.", "تم استلامه من المشتري وإرجاع المبلغ بتحويل بنكي."); o.history.push({ status: "returned", at: iso(NOW() - 15 * DAY) }); o.scenario = "returned"; }
    if (sadu) { const o = makeOrder(sadu, [{ id: sadu.products[1].id, q: 1 }], fat("pickup"), iso(NOW() - 6 * DAY), true); step(o, ["confirmed"]);
      o.status = "cancelled"; o.cancelBy = "business"; o.cancelReason = "sold_out"; o.cancelNote = tx("The Sadu tote bags sold out at the festival. We will message you when the new batch is ready.", "نفدت حقائب السدو في المهرجان. بنراسلك أول ما تجهز الدفعة الجديدة."); o.history.push({ status: "cancelled", at: iso(NOW() - 5.8 * DAY) }); o.scenario = "cancelled"; }
    if (lq) { const o = makeOrder(lq, [{ id: lq.products[0].id, q: 1 }, { id: lq.products[2].id, q: 1 }], fat("delivery"), iso(NOW() - 5 * 3600e3), true); step(o, ["confirmed", "ready"], 1.5); o.eta = tx("Today, 7 - 8 pm", "اليوم، ٧ - ٨ مساءً"); o.scenario = "onway"; }
    if (um) { const o = makeOrder(um, [{ id: um.products[3].id, q: 1 }], { name: "Hamad Al Mazrouei", mobile: "0502222222", method: "delivery", emirate: "Abu Dhabi (Al Dhafra)", area: "Liwa", address: "Villa 3, Mezaira'a" }, iso(NOW() - 4 * DAY), true);
      step(o, ["confirmed", "ready", "done"]); o.status = "return_req"; o.returnReason = "damaged"; o.returnHow = "pickup"; o.returnNote = tx("The box arrived crushed.", "وصلت العلبة مضغوطة."); o.history.push({ status: "return_req", at: iso(NOW() - 1 * DAY) }); o.scenario = "return_req"; }
    if (sadu) { const o = makeOrder(sadu, [{ id: sadu.products[0].id, q: 2 }], { name: "Noura Al Hameli", mobile: "0503333333", method: "delivery", emirate: "Abu Dhabi (Al Dhafra)", area: "Madinat Zayed", address: "Villa 21" }, iso(NOW() - 8 * DAY), true);
      step(o, ["confirmed", "ready", "done"]); o.status = "return_req"; o.returnReason = "allergy"; o.returnHow = "dropoff"; o.history.push({ status: "return_req", at: iso(NOW() - 2 * DAY) }); o.scenario = "return_req"; }
    DB.carts.fatima = { nahal: { "nahal-0": 1, "nahal-2": 2 } };
    const at = d => iso(NOW() - d * DAY);
    DB.favs.push({ user: "fatima", type: "product", id: "umsaeed-0", at: at(30) }, { user: "fatima", type: "product", id: "oudmirfa-1", at: at(12) }, { user: "fatima", type: "product", id: "luqaimat-0", at: at(4) },
      { user: "fatima", type: "festival", id: "liwa2027", at: at(9) }, { user: "fatima", type: "festival", id: "zayedfest", at: at(20) });
    DB.saves = DB.saves.filter(s => s.user !== "fatima");
    DB.saves.push({ user: "fatima", biz: "umsaeed", at: iso(new Date("2025-12-20").getTime()), from: "liwa2026" }, { user: "fatima", biz: "luqaimat", at: iso(new Date("2026-11-29").getTime()), from: "motndhafra" }, { user: "fatima", biz: "nahal", at: at(2), from: "liwa2027" });
    const f = DB.users.find(u => u.username === "fatima"); if (f && !f.addr) f.addr = { emirate: "Abu Dhabi (Al Dhafra)", area: "Madinat Zayed", address: "Villa 8, street 2" };
  }
  if (!DB.gifts.length) {
    const g = (biz, kind, name, mobile, why, status, how, daysAgo) => { const h = [{ status: "to_send", at: iso(NOW() - (daysAgo + 2) * DAY) }];
      if (["on_way", "received", "returned"].includes(status)) h.push({ status: "on_way", at: iso(NOW() - (daysAgo + 1) * DAY) });
      if (status === "received" || status === "returned") h.push({ status, at: iso(NOW() - daysAgo * DAY) });
      if (status === "with_order") h[0].status = "with_order";
      DB.gifts.push({ id: "g" + DB.gifts.length + biz, biz, kind, name, mobile, why, status, how, history: h, note: status === "returned" ? tx("Nobody was home. The driver brought the gift back.", "ما كان أحد في البيت، ورجّع السائق الهدية.") : "" }); };
    g("umsaeed", "loyalty", "Hamad Al Mazrouei", "0502222222", tx("5 orders", "٥ طلبات"), "received", "deliver", 30);
    g("umsaeed", "loyalty", "Noura Al Hameli", "0503333333", tx("5 orders", "٥ طلبات"), "on_way", "deliver", 0);
    g("umsaeed", "loyalty", "Khalid Al Rumaithi", "0504444444", tx("5 orders", "٥ طلبات"), "to_send", "pickup", 0);
    g("umsaeed", "loyalty", "Mariam Al Dhaheri", "0505555555", tx("5 orders", "٥ طلبات"), "returned", "deliver", 1);
    g("umsaeed", "birthday", "Ahmed Al Marar", "0507777777", tx("Birthday on 2 December", "عيد الميلاد ٢ ديسمبر"), "received", "deliver", 12);
    g("umsaeed", "birthday", "Salama Al Qubaisi", "0506666666", tx("Birthday on 28 December", "عيد الميلاد ٢٨ ديسمبر"), "with_order", "next_order", 0);
    g("umsaeed", "birthday", "Khalid Al Rumaithi", "0504444444", tx("Birthday on 10 December", "عيد الميلاد ١٠ ديسمبر"), "returned", "deliver", 2);
    g("bintsadu", "loyalty", "Mariam Al Dhaheri", "0505555555", tx("5 orders", "٥ طلبات"), "on_way", "deliver", 0);
    g("bintsadu", "birthday", "Noura Al Hameli", "0503333333", tx("Birthday on 5 January", "عيد الميلاد ٥ يناير"), "to_send", "pickup", 0);
  }
  linkVia(); DB.ver = 6;
}
/* which festival a buyer first met each business at: the last festival that business was at before the buyer's first order */
function linkVia() {
  const first = {};
  DB.orders.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt)).forEach(o => { const k = o.biz + "|" + (o.mobile || o.name); if (!(k in first)) first[k] = o.createdAt; });
  DB.orders.forEach(o => { if (o.via !== undefined) return; const d = first[o.biz + "|" + (o.mobile || o.name)];
    const fs = DB.festivals.filter(f => !f.test && f.start <= d && f.apps.some(a => a.biz === o.biz && a.status === "accepted")).sort((a, b) => a.start.localeCompare(b.start));
    o.via = fs.length ? fs[fs.length - 1].id : ""; });
}
function lineFor(p, q, b) { // price after discount for this order
  const d = p.discount; let off = 0;
  if (d && d.pct && (!d.firstN || d.used < d.firstN)) off = Math.round(p.price * d.pct) / 100;
  return { id: p.id, en: p.en, ar: p.ar, icon: p.icon, price: p.price, off, q };
}
function makeOrder(b, items, info, at, quiet) {
  const lines = items.filter(x => x.q > 0).map(x => lineFor(b.products.find(y => y.id === x.id), x.q, b));
  const sub = lines.reduce((a, x) => a + x.price * x.q, 0), disc = lines.reduce((a, x) => a + x.off * x.q, 0);
  const o = { code: "ZB-" + (++DB.oseq), biz: b.id, items: lines, subtotal: sub, discount: +disc.toFixed(2), total: +(sub - disc).toFixed(2),
    name: (info.name || "").slice(0, 60), mobile: (info.mobile || "").slice(0, 20), username: info.username || "", method: info.method || "pickup",
    contactVia: info.contactVia || "whatsapp", emirate: info.emirate || "", area: info.area || "", address: (info.address || "").slice(0, 200), locShare: info.locShare || "", note: (info.note || "").slice(0, 300),
    createdAt: at || iso(NOW()), status: "sent", history: [{ status: "sent", at: at || iso(NOW()) }] };
  if (!quiet) lines.forEach(l => { const p = b.products.find(y => y.id === l.id); if (l.off && p.discount && p.discount.firstN) p.discount.used++; });
  DB.orders.push(o); return o;
}

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const t = (en, ar) => S.lang === "ar" ? ar : en;
const L = o => o ? (S.lang === "ar" ? (o.ar || o.en) : o.en) : "";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const biz = id => DB.businesses.find(p => p.id === id);
const cat = id => ZABAYEN.categories[id] || ZABAYEN.categories.food;
const area = id => ZABAYEN.areas[id] || { en: id, ar: id };
const story = p => S.lang === "ar" ? (p.storyAr || p.storyEn) : (p.storyEn || p.storyAr);
const bname = p => S.lang === "ar" ? (p.ar || p.en) : (p.en || p.ar);
const aed = n => `${(+n).toFixed(n % 1 ? 2 : 0)} ${t("AED", "درهم")}`;
const tx = (en, ar) => ({ en, ar });
const LX = x => x == null ? "" : typeof x === "string" ? x : L(x);
const stColor = s => ({ sent: "#2b6cb0", confirmed: "#6B3E26", ready: "#C8902E", done: "#3d8b3d", cancelled: "#7a7a7a", return_req: "#d68910", returned: "#6b4f8a" }[s] || "#777");
const stName = s => L(ZABAYEN.status.concat(ZABAYEN.endings).find(x => x.id === s));
const badge = s => `<span class="badge" style="background:${stColor(s)}">${esc(stName(s))}</span>`;
const live = b => !!(b && b.approved && !b.paused && !b.closed);
const prodOf = id => { for (const b of DB.businesses) { const p = b.products.find(x => x.id === id); if (p) return { b, p }; } return null; };
const CANCEL = { mistake: tx("Ordered by mistake", "طلبته بالغلط"), elsewhere: tx("Found it somewhere else", "لقيته في مكان ثاني"), address: tx("Wrong address or time", "العنوان أو الوقت غلط"), change: tx("I want to change the items", "أبي أغيّر المنتجات"),
  sold_out: tx("Sold out", "نفدت الكمية"), area: tx("We can't deliver to this area", "ما نوصّل لهذه المنطقة"), closed: tx("Closed on these days", "مسكّرين هالأيام"), other: tx("Other reason", "سبب آخر") };
const RETURNS = { too_strong: tx("The smell is too strong for me", "الريحة قوية علي"), allergy: tx("I got an allergy", "صار عندي حساسية"), damaged: tx("It arrived damaged", "وصل متضرر"), not_desc: tx("Not as described", "مو مثل الوصف"), other: tx("Other reason", "سبب آخر") };
/* favourites: products and festivals (businesses use DB.saves, so their reports keep working) */
const isFav = (type, id) => isBuyer() && DB.favs.some(f => f.user === me().username && f.type === type && f.id === id);
function toggleFav(type, id, ev) {
  if (ev) { ev.preventDefault(); ev.stopPropagation(); }
  if (!isBuyer()) { S.staffReq = false; S.loginKind = "buyer"; S.showRegister = true; location.hash = "#/login"; return toast("❤️", t("Create a free account to keep favourites.", "أنشئ حساباً مجانياً لتحفظ مفضلتك.")); }
  const u = me().username, i = DB.favs.findIndex(f => f.user === u && f.type === type && f.id === id);
  if (i >= 0) DB.favs.splice(i, 1); else DB.favs.push({ user: u, type, id, at: iso(NOW()) });
  save(); toast("❤️", i >= 0 ? t("Removed from My favourites", "أزيل من مفضلتي") : t("Saved in My favourites", "حُفظ في مفضلتي")); refreshKeep();
}
function codeBox(id, prefix, val, go) {
  const num = (val || "").toUpperCase().replace(prefix, "").replace(/\D/g, "");
  return `<div class="codebox"><span class="cpre" aria-hidden="true">${prefix}</span><input id="${id}" inputmode="numeric" autocomplete="off" maxlength="6" value="${num}" placeholder="1009" aria-label="${t("Number", "الرقم")} (${prefix}...)" oninput="this.value=this.value.replace(/\\D/g,'')" onkeydown="if(event.key==='Enter'){${go}}"></div>`;
}
const codeVal = (id, prefix) => prefix + (($(id) || {}).value || "").replace(/\D/g, "");
/* Track: a pop-up window instead of an almost empty page */
function trackModal(code) {
  if (code && /^\d+$/.test(code)) code = "ZB-" + code; // a number alone also works
  const o = code && DB.orders.find(x => x.code === code), go = "trackFind()";
  const res = !code ? "" : !o ? `<p class="trkerr">${ic("search")} ${t("No order with this number. Check the number on your receipt.", "لا يوجد طلب بهذا الرقم. تأكد من الرقم في إيصالك.")}</p>` : trackCard(o);
  modal(`<div class="trk"><span class="hic">${ic("search", "big")}</span><h2>${t("Track your order", "تتبع طلبك")}</h2><p class="note">${t("Type only the number of your order.", "اكتب رقم طلبك فقط.")}</p>
    <div class="trkrow">${codeBox("trk", "ZB-", code, go)}<button class="btn" onclick="${go}">${t("Track", "تتبع")}</button></div>${res}
    ${isBuyer() ? `<a class="linkbtn" href="#/myorders" onclick="closeModal()">${ic("receipt")} ${t("All my orders", "كل طلباتي")}</a>` : ""}</div>`);
  setTimeout(() => { const i = $("trk"); if (i && !code) i.focus(); }, 60);
}
function trackFind() { const c = codeVal("trk", "ZB-"); if (c === "ZB-") return toast("🔎", t("Type the order number.", "اكتب رقم الطلب.")); trackModal(c); }
function trackCard(o) {
  const p = biz(o.biz) || { cat: "food", en: "-", ar: "-" }, idx = ZABAYEN.status.findIndex(s => s.id === o.status);
  const steps = idx < 0 ? endNote(o) : `<ol class="tsteps">${ZABAYEN.status.map((s, i) => `<li class="${i < idx || (i === idx && s.id === "done") ? "done" : i === idx ? "now" : ""}"><i></i><span>${esc(L(s))}</span></li>`).join("")}</ol>`;
  return `<div class="tcard"><div class="tchead">${bizLogo(p, "sm")}<div><b>${esc(bname(p))}</b><small>${esc(o.code)} · ${when(o.createdAt)}</small></div>${badge(o.status)}</div>${steps}
    <div class="note">${o.items.map(x => `${x.icon} ${esc(L(x))} × ${x.q}`).join(" · ")} · <b>${aed(o.total)}</b></div><a class="btn sm ghost" href="#/order/${o.code}" onclick="closeModal()">${t("Full details", "التفاصيل الكاملة")} ${ic("arrow")}</a></div>`;
}
function refreshKeep() { const y = scrollY; render(); scrollTo(0, y); if (S.drawer) drawCart(); }
/* a person's picture, or a business logo, or their first letter */
function avatar(src, name, cls) { return src ? `<img class="av ${cls || ""}" src="${src}" alt="">` : `<span class="av ${cls || ""}">${esc((name || "?").trim().charAt(0).toUpperCase())}</span>`; }
function bizLogo(p, cls) { return p.logo ? `<img class="blogo ${cls || ""}" src="${p.logo}" alt="">` : `<span class="blogo ${cls || ""}" style="--c:${p.color || "#6B3E26"}">${cat(p.cat).icon}</span>`; }
async function setPic(inp, kind, again) {
  const f = inp.files && inp.files[0]; if (!f) return;
  let d; try { d = await compress(f, 360); } catch (e) { return toast("📷", t("This picture could not be opened.", "ما قدرنا نفتح الصورة.")); }
  if (kind === "logo") { const p = myBiz(); if (!p) return; p.logo = d; } else me().photo = d;
  save(); toast("✔", kind === "logo" ? t("Logo saved.", "تم حفظ الشعار.") : t("Photo saved.", "تم حفظ الصورة.")); if (again) welcome(role()); else refreshKeep();
}
function clearPic(kind) { if (kind === "logo") myBiz().logo = ""; else me().photo = ""; save(); refreshKeep(); }
function when(d) {
  const m = Math.round((NOW() - new Date(d)) / 60000);
  if (m < 1) return t("just now", "الآن"); if (m < 60) return t(`${m} min ago`, `قبل ${m} دقيقة`);
  const h = Math.round(m / 60); if (h < 24) return t(`${h} h ago`, `قبل ${h} ساعة`);
  const dd = Math.round(h / 24); return t(`${dd} days ago`, `قبل ${dd} يوم`);
}
const fdate = d => new Date(d).toLocaleDateString(S.lang === "ar" ? "ar-AE" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
const ftime = d => new Date(d).toLocaleString(S.lang === "ar" ? "ar-AE" : "en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" });
function toast(title, body) {
  const d = document.createElement("div"); d.className = "toast";
  d.innerHTML = `<img src="assets/tab-v8-64.png" alt=""><div><b>${esc(title)}</b><span>${esc(body || "")}</span></div>`;
  $("toasts").prepend(d); setTimeout(() => d.remove(), 5000);
}
function modal(html) { $("layer").innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">${html}</div></div>`; }
function closeModal() { stopScan(); $("layer").innerHTML = ""; }
function setLang(l) { S.lang = l; store.set("dy_lang", l); render(); }
function siteBase() { if (location.protocol === "file:") return "https://yasminbudaham.github.io/zabayen-showcase/"; return location.origin + location.pathname; }
const shopLink = id => siteBase().replace(/#.*$/, "") + "#/p/" + id;
function qrSVG(text) { try { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return `<p class="note">QR</p>`; } }
function compress(file, max = 700) {
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas");
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .72)); URL.revokeObjectURL(img.src); };
    img.onerror = rej; img.src = URL.createObjectURL(file); });
}
function me() { const u = S.session && DB.users.find(u => u.username === S.session.username); return u && u.status === "active" ? u : null; }
const role = () => S.session && me() ? S.session.role : null;
const isBuyer = () => role() === "buyer";
const myBiz = () => { const u = me(); if (!u) return null; const ids = u.biz || []; if (!ids.includes(S.bizSel)) S.bizSel = ids[0]; return biz(S.bizSel); };
const savedBy = u => DB.saves.filter(s => s.user === u).map(s => s.biz);
function customers(bid) { // one row per buyer (by mobile)
  const m = {};
  DB.orders.filter(o => o.biz === bid).forEach(o => { const k = o.mobile || o.name; const c = m[k] = m[k] || { name: o.name, mobile: o.mobile, username: o.username, orders: 0, spent: 0, delivered: 0, last: o.createdAt, first: o.createdAt };
    c.orders++; c.spent += o.total; if (o.status === "done") c.delivered++; if (o.createdAt > c.last) c.last = o.createdAt; if (o.createdAt < c.first) c.first = o.createdAt; if (o.username) c.username = o.username; });
  return Object.values(m).map(c => { const u = c.username && DB.users.find(x => x.username === c.username); c.dob = u && u.dobOk ? u.dob : ""; c.registered = !!u; return c; }).sort((a, b) => b.orders - a.orders);
}
function daysToBirthday(dob) { if (!dob) return 999; const n = new Date(), d = new Date(dob); let b = new Date(n.getFullYear(), d.getMonth(), d.getDate()); if (b < new Date(n.toDateString())) b.setFullYear(n.getFullYear() + 1); return Math.round((b - new Date(n.toDateString())) / DAY); }

/* ---------- router and navigation ---------- */
function route() { const h = location.hash.replace(/^#\/?/, ""); const [path] = h.split("?"); const parts = path.split("/").filter(Boolean); return { page: parts[0] || "home", arg: parts[1] }; }
const ROLES = {
  buyer:   { ic: "🛍️", i: "bag", en: "Buyer", ar: "مشتري", d: ["Save your favourite businesses, order again in one tap and get birthday and loyalty gifts. Free.", "احفظ مشاريعك المفضلة واطلب مرة ثانية بضغطة، واحصل على هدايا الولاء وعيد الميلاد. مجاناً."] },
  owner:   { ic: "🧺", i: "store", en: "Business owner", ar: "صاحب مشروع", d: ["Your shop, orders, customers, reports and QR cards in one place.", "متجرك وطلباتك وزبائنك وتقاريرك وبطاقات QR في مكان واحد."] },
  manager: { ic: "🤝", i: "users", en: "Business manager", ar: "مدير حساب مشروع", d: ["Runs the account for a business owner (family member, staff or team). The owner or an admin approves you.", "يدير الحساب نيابة عن صاحب المشروع (فرد من العائلة أو موظف أو فريق). يوافق عليك صاحب المشروع أو المشرف."] },
  organiser: { ic: "🎪", i: "calendar", en: "Festival organiser", ar: "منظم مهرجان", d: ["Add your festival or market with dates, place and map, and accept home businesses that ask to join. An admin approves organisers.", "أضف مهرجانك أو سوقك بالتواريخ والمكان والخريطة، واقبل المشاريع المنزلية التي تطلب الانضمام. المشرف يوافق على المنظمين."] },
  support: { ic: "🧭", i: "users", en: "Zabayen support", ar: "دعم زباين", d: ["Zabayen team: adds home businesses and markets, and other support members.", "فريق زباين: يضيف المشاريع المنزلية والأسواق وأعضاء الدعم."] },
  admin:   { ic: "🎛️", i: "control", en: "Admin", ar: "مشرف", d: ["Zabayen team: approves businesses and gives access. Another admin approves new admins.", "فريق زباين: يوافق على المشاريع ويعطي الصلاحيات. مشرف آخر يوافق على المشرفين الجدد."] }
};
function nav(active) {
  const r = role();
  const items = !r ? [["home", "home", "Home", "الرئيسية"], ["how", "info", "How it works", "كيف يعمل"], ["businesses", "store", "Businesses", "المشاريع"], ["festivals", "calendar", "Festivals", "المهرجانات"], ["order", "search", "Track order", "تتبع الطلب"], ["login", "login", "Sign in", "الدخول"]]
    : r === "buyer" ? [["home", "home", "Home", "الرئيسية"], ["festivals", "calendar", "Festivals", "المهرجانات"], ["saved", "heart", "My favourites", "مفضلتي"], ["myorders", "receipt", "My orders", "طلباتي"], ["profile", "user", "Profile", "حسابي"]]
    : r === "admin" ? [["admin", "control", "Control room", "غرفة التحكم"], ["festivals", "calendar", "Festivals", "المهرجانات"], ["site", "home", "Site", "الموقع"], ["profile", "user", "Profile", "حسابي"]]
    : r === "support" ? [["admin", "control", "Control room", "غرفة التحكم"], ["festivals", "calendar", "Festivals", "المهرجانات"], ["profile", "user", "Profile", "حسابي"]]
    : r === "organiser" ? [["fest", "calendar", "My festivals", "مهرجاناتي"], ["festivals", "map", "All festivals", "كل المهرجانات"], ["profile", "user", "Profile", "حسابي"]]
    : [["biz", "store", "My business", "مشروعي"], ["customers", "users", "Customers", "الزبائن"], ["reports", "chart", "Reports", "التقارير"], ["festivals", "calendar", "Festivals", "المهرجانات"], ["profile", "user", "Profile", "حسابي"]];
  const link = ([k, i, en, ar]) => `<a href="#/${k === "home" ? "" : k}" ${k === "order" ? `onclick="event.preventDefault();trackModal()"` : ""} class="${active === k ? "on" : ""}" ${active === k ? 'aria-current="page"' : ""}>${ic(i)}<span>${t(en, ar)}</span></a>`;
  $("navlinks").innerHTML = items.map(link).join("");
  $("tools").innerHTML = `<button class="langbtn" onclick="setLang('${S.lang === "ar" ? "en" : "ar"}')" aria-label="${S.lang === "ar" ? "English" : "العربية"}">${ic("globe")}<span lang="${S.lang === "ar" ? "en" : "ar"}">${S.lang === "ar" ? "English" : "عربي"}</span></button>` +
    (r ? `<button class="iconbtn" onclick="logout()" title="${t("Log out", "خروج")}" aria-label="${t("Log out", "خروج")}">${ic("logout")}</button>` : "");
  $("bnav").innerHTML = items.slice(0, 5).map(link).join("");
}
function render() {
  try { checkAlerts(); } catch (e) {}
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
  const r = route(); nav(r.page); document.body.dataset.page = r.page;
  if (S.drawer && r.page !== "p") { S.drawer = null; closeModal(); }
  $("main").innerHTML = (VIEWS[r.page] || VIEWS.home)(r); countUp(); if ($("fgrid")) drawFests(); if ($("bgrid")) drawBiz();
  $("foot").innerHTML = `<div class="fline"><b>Zabayen | زباين</b><span aria-hidden="true">·</span><a href="#/privacy">${t("Privacy", "الخصوصية")}</a><span aria-hidden="true">·</span><a href="https://github.com/yasminbudaham/zabayen-showcase" target="_blank" rel="noopener">GitHub</a></div>
    <div class="fline small">${t("Tatweer Hackathon Edition 2 · Track 2: Community · Al Dhafra · Made by Yasmin Budaham", "هاكاثون تطوير، النسخة الثانية · المسار الثاني: المجتمع · الظفرة · إعداد ياسمين بودهام")}</div>`;
}
window.addEventListener("hashchange", () => { render(); window.scrollTo({ top: 0 }); document.body.classList.remove("scrolled"); });
window.addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 40), { passive: true });
function setTopH() { const h = document.querySelector(".top"); if (h) document.documentElement.style.setProperty("--toph", h.offsetHeight + "px"); }
window.addEventListener("resize", setTopH); window.addEventListener("load", setTopH);
function countUp() {
  document.querySelectorAll("[data-count]").forEach(el => { const n = +el.dataset.count, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); });
}
/* social media: each business can add as many links as it has */
const SOCIAL = { instagram: ["Instagram", "انستغرام", "instagram"], tiktok: ["TikTok", "تيك توك", "tiktok"], snapchat: ["Snapchat", "سناب شات", "snapchat"], x: ["X", "إكس", "xsocial"], facebook: ["Facebook", "فيسبوك", "facebook"], youtube: ["YouTube", "يوتيوب", "youtube"], website: ["Website", "الموقع الإلكتروني", "globe"], other: ["Other link", "رابط آخر", "link"] };
const SOCIAL_BASE = { instagram: "https://instagram.com/", tiktok: "https://www.tiktok.com/@", snapchat: "https://www.snapchat.com/add/", x: "https://x.com/", facebook: "https://facebook.com/", youtube: "https://www.youtube.com/@" };
function socialUrl(type, v) { v = (v || "").trim(); if (!v) return ""; if (/^https?:\/\//i.test(v)) return v; if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(v) && !SOCIAL_BASE[type]) return "https://" + v; return (SOCIAL_BASE[type] || "https://") + v.replace(/^@/, ""); }
function socialLabel(x) { const u = x.url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""); const h = u.split("/").filter(Boolean).pop() || u; return SOCIAL_BASE[x.type] ? "@" + h.replace(/^@/, "") : u; }
const socials = p => (p.socials || []).concat(p.instagram ? [{ type: "instagram", url: socialUrl("instagram", p.instagram) }] : []).filter(x => x.url);
window.addEventListener("storage", e => { if (e.key === "dy_db4") { DB = store.get("dy_db4", DB); render(); } });
const exampleNote = () => `<div class="examplenote">🧪 ${t("Example businesses for the prototype. Real Al Dhafra home businesses will be added soon.", "مشاريع تجريبية للنموذج الأولي. ستُضاف مشاريع منزلية حقيقية من الظفرة قريباً.")}</div>`;
function thumb(p, big) { return p.photos && p.photos.length ? `<img class="pimg${big ? " big" : ""}" src="${p.photos[0]}" alt="">` : `<span class="picon${big ? " big" : ""}">${p.icon}</span>`; }
function priceHTML(p) {
  const d = p.discount, left = d && d.firstN ? d.firstN - d.used : null;
  if (!d || !d.pct || left === 0) return `<b>${aed(p.price)}</b>`;
  const after = p.price - Math.round(p.price * d.pct) / 100;
  return `<s class="note">${aed(p.price)}</s> <b class="sale">${aed(after)}</b> <span class="disc">-${d.pct}%</span>${left != null ? `<div class="left">⏳ ${t(`Order now: only ${left} of ${d.firstN} discounts left`, `اطلب الآن: باقي ${left} من ${d.firstN} خصومات فقط`)}</div>` : ""}`;
}
function toggleSave(id, ev) {
  if (ev) { ev.preventDefault(); ev.stopPropagation(); }
  if (!isBuyer()) { S.staffReq = false; S.loginKind = "buyer"; S.showRegister = true; location.hash = "#/login"; return toast("❤️", t("Create a free account to save businesses.", "أنشئ حساباً مجانياً لحفظ المشاريع.")); }
  const u = me().username, i = DB.saves.findIndex(s => s.user === u && s.biz === id);
  const here = DB.festivals.find(f => festState(f) === "on" && f.apps.some(a => a.biz === id && a.status === "accepted"));
  if (i >= 0) DB.saves.splice(i, 1); else DB.saves.push({ user: u, biz: id, at: iso(NOW()), from: here ? here.id : "" });
  save(); toast("❤️", i >= 0 ? t("Removed from My favourites", "أزيل من مفضلتي") : t("Saved in My favourites", "حُفظ في مفضلتي")); refreshKeep();
}
const CATC = { dates: "#8a5a1c", food: "#c8902e", crafts: "#9b3d2e", perfume: "#5b3a6b", honey: "#b7791f", gifts: "#2f7d6d" };
function bizCard(p) {
  const sv = isBuyer() && savedBy(me().username).includes(p.id), c = p.color || CATC[p.cat] || "#6B3E26";
  const ps = p.products.filter(x => x.available), from = ps.length ? Math.min(...ps.map(x => x.price)) : 0, saves = DB.saves.filter(s => s.biz === p.id).length;
  const on = DB.festivals.find(f => festState(f) === "on" && f.apps.some(a => a.biz === p.id && a.status === "accepted"));
  return `<article class="bcard" style="--c:${c}"><a class="bcover" href="#/p/${p.id}" aria-label="${esc(bname(p))}"><span class="bpattern"></span>${bizLogo(p, "big")}
      ${on ? `<span class="bnow">● ${t("At", "في")} ${esc(t(on.en, on.ar).replace(/ \(.*\)$/, ""))}</span>` : ""}</a>
    ${isBuyer() ? `<button class="heart ${sv ? "on" : ""}" onclick="toggleSave('${p.id}',event)" aria-label="${sv ? t("Remove from favourites", "إزالة من المفضلة") : t("Save to favourites", "احفظ في المفضلة")}">${ic("heart", sv ? "fill" : "")}</button>` : ""}
    <div class="bbody"><a class="bname" href="#/p/${p.id}">${esc(bname(p))}</a><span class="bmeta">${esc(L(cat(p.cat)))} · ${ic("pin")} ${esc(L(area(p.area)))}</span>
      <div class="bprods">${ps.slice(0, 4).map(x => `<span title="${esc(L(x))}">${x.photos && x.photos[0] ? `<img src="${x.photos[0]}" alt="">` : x.icon}</span>`).join("")}${ps.length > 4 ? `<span class="more">+${ps.length - 4}</span>` : ""}</div>
      <div class="bfoot"><span class="bfrom">${ps.length ? t("from", "يبدأ من") + " <b>" + aed(from) + "</b>" : t("No products yet", "لا توجد منتجات بعد")}</span><span class="bsaves">${ic("heart")} ${saves}</span></div>
      ${p.example ? `<span class="extag">${t("test", "تجريبي")}</span>` : ""}</div></article>`;
}
function endNote(o) {
  return o.status === "cancelled" ? `<div class="endnote cancel">${ic("ban")} <b>${o.cancelBy === "business" ? t("Cancelled by the business", "ألغاه صاحب المشروع") : t("Cancelled by the buyer", "ألغاه المشتري")}:</b> ${esc(L(CANCEL[o.cancelReason] || CANCEL.other))}${o.cancelNote ? `<div class="note">${esc(LX(o.cancelNote))}</div>` : ""}</div>`
    : ["return_req", "returned"].includes(o.status) ? `<div class="endnote ret">${ic("undo")} <b>${o.status === "returned" ? t("Returned", "تم الإرجاع") : t("Return requested", "طلب إرجاع")}:</b> ${esc(L(RETURNS[o.returnReason] || RETURNS.other))} · ${o.returnHow === "dropoff" ? t("buyer drops it off", "المشتري يوصله") : t("pick up from the buyer", "الاستلام من المشتري")}${o.returnNote ? `<div class="note">${esc(LX(o.returnNote))}</div>` : ""}</div>` : "";
}
function orderItem(o, actions, showBuyer) {
  const p = biz(o.biz) || { cat: "food", en: "-", ar: "-" };
  const end = endNote(o);
  return `<div class="item oitem"><div class="row" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${bizLogo(p, "sm")}<b>${esc(bname(p))}</b><span style="margin-inline-start:auto">${badge(o.status)}</span></div>
    <div class="meta">${esc(o.code)} · ${when(o.createdAt)} · ${o.method === "delivery" ? "🚚 " + t("Delivery", "توصيل") : "🙋 " + t("Pickup", "استلام")}${o.eta && o.status === "ready" ? ` · ⏱️ ${esc(LX(o.eta))}` : ""}${showBuyer ? ` · ${ic("user")} ${esc(o.name)} · ${esc(o.mobile)} · ${esc({ whatsapp: "WhatsApp", call: t("Call", "اتصال"), sms: "SMS" }[o.contactVia] || "")}` : ""}</div>
    <div>${o.items.map(x => `${x.icon} ${esc(L(x))} × ${x.q}`).join(" · ")} · <b>${aed(o.total)}</b>${o.discount ? ` <span class="note">(${t("saved", "وفّر")} ${aed(o.discount)})</span>` : ""}</div>
    ${showBuyer && o.method === "delivery" && o.address ? `<div class="meta">${ic("pin")} ${esc(o.emirate)} · ${esc(o.area)} · ${esc(o.address)}</div>` : ""}${showBuyer && o.locShare ? `<div class="meta">🧭 ${esc(o.locShare)}</div>` : ""}${o.note ? `<div class="meta">📝 ${esc(o.note)}</div>` : ""}${end}${actions || ""}</div>`;
}

/* ---------- views ---------- */
const VIEWS = {
  home() {
    const all = DB.businesses.filter(live), list = all.filter(p => S.cat === "all" || p.cat === S.cat);
    const repeat = DB.businesses.reduce((a, b) => a + customers(b.id).filter(c => c.orders > 1).length, 0);
    const step = (i, en, ar, den, dar, go) => `<button class="step" onclick="${go}"><span class="sic">${ic(i)}</span><b>${t(en, ar)}</b><span class="sd">${t(den, dar)}</span><span class="sgo">${ic("arrow")}</span></button>`;
    const kpi = (n, i, en, ar, go) => `<button class="kpi click" onclick="${go}"><span class="kic">${ic(i)}</span><b data-count="${n}">${n}</b><span>${t(en, ar)}</span><small>${t("View", "عرض")} ${ic("arrow")}</small></button>`;
    const SI = DB.site || { hide: {}, banner: {}, featured: {} }, H = k => SI.hide && SI.hide[k], fb = SI.featured && biz(SI.featured.biz), ff = SI.featured && fest(SI.featured.fest);
    const banner = SI.banner && SI.banner.on && (SI.banner.en || SI.banner.ar) ? `<div class="sitebanner ${SI.banner.tone || "sand"}">${ic("bell")}<span>${esc(t(SI.banner.en || SI.banner.ar, SI.banner.ar || SI.banner.en))}</span>${SI.banner.link ? `<a href="${esc(SI.banner.link)}">${t("See more", "المزيد")} ${ic("arrow")}</a>` : ""}</div>` : "";
    const feat = (live(fb) || ff) ? `<section class="featured"><span class="fhkick">${ic("star")} ${t("Featured", "مميز")}</span><div class="featgrid">${live(fb) ? bizCard(fb) : ""}${ff ? festCard(ff) : ""}</div></section>` : "";
    return `${banner}<section class="hero"><div class="herotxt"><h1>${t("Met them at the festival? Keep them all year.", "عرفتهم في المهرجان؟ خلّهم معك طول السنة.")}</h1>
      <p>${t("Scan the Zabayen QR card at a home-business stall, open the shop, and order again any time after the festival ends. No app needed. Save your favourites with a free account.", "امسح بطاقة زباين في بسطة المشروع المنزلي، افتح المتجر، واطلب مرة ثانية متى ما تبي بعد نهاية المهرجان. بدون تطبيق. واحفظ مفضلتك بحساب مجاني.")}</p>
      <div class="herobtns"><a class="btn green" href="#/businesses">${ic("store")} ${t("Browse businesses", "تصفح المشاريع")}</a> <a class="btn ghost" href="#/festivals">${ic("calendar")} ${t("Festivals and markets", "المهرجانات والأسواق")}</a></div></div>
      <img src="assets/logo-full.png" alt="Zabayen - Min Al Dhafra | زباين - من الظفرة">
      <button class="scrollhint" onclick="document.getElementById('how').scrollIntoView({behavior:'smooth'})" aria-label="${t("See how it works", "شاهد كيف يعمل")}"><span>${t("How it works", "كيف يعمل")}</span>${ic("down")}</button></section>
    ${feat}${H("how") ? "" : `<h2 class="sect" id="how">${t("How it works", "كيف يعمل")}</h2>
    <p class="note center">${t("Start with any of them, in any order.", "ابدأ بأي واحدة، وبأي ترتيب.")}</p>
    <div class="steps three">
      ${step("scan", "Scan", "امسح", "open the camera and scan the card at the stall", "افتح الكاميرا وامسح بطاقة البسطة", "howScan()")}
      ${step("heart", "Save", "احفظ", "businesses, products and festivals you like", "المشاريع والمنتجات والمهرجانات اللي تعجبك", "howSave()")}
      ${step("bag", "Order", "اطلب", "any time, then track it to your door", "أي وقت، وتابعه لين يوصلك", "howOrder()")}</div>`}
    ${H("numbers") ? "" : `<div class="kpis home">${kpi(all.length, "store", "home businesses", "مشاريع منزلية", "location.hash='#/businesses'")}${kpi(DB.saves.length, "heart", "times saved by buyers", "مرة حفظها المشترون", "topList('saves')")}${kpi(DB.orders.length, "bag", "orders", "طلبات", "topList('orders')")}${kpi(repeat, "repeat", "buyers who came back", "مشترين رجعوا يطلبون", "comeBack()")}</div>`}
    ${H("festivals") ? "" : festHome()}
    ${role() || H("join") ? "" : `<div class="joincard"><span class="jic">${ic("heart")}</span><div><b>${t("Keep your favourite home businesses in one place", "خلّ مشاريعك المنزلية المفضلة في مكان واحد")}</b><p>${t("Join Zabayen for free to save businesses, products and festivals, order again in one tap and get loyalty and birthday gifts. You can still order without an account.", "سجّل في زباين مجاناً لتحفظ المشاريع والمنتجات والمهرجانات وتطلب مرة ثانية بضغطة وتحصل على هدايا الولاء وعيد الميلاد. ويمكنك الطلب بدون حساب.")}</p>
      <div class="jbtns"><a class="btn green sm" href="#/login" onclick="S.staffReq=false;S.loginKind='buyer';S.showRegister=true">${t("Join free", "سجّل مجاناً")}</a><a class="btn ghost sm" href="#/login" onclick="S.staffReq=false;S.showRegister=false">${t("Sign in", "الدخول")}</a></div></div></div>`}
    ${H("businesses") ? "" : `<section class="bsection" id="shops"><div class="bshead"><div><span class="fhkick">${ic("store")} ${t("Home businesses", "المشاريع المنزلية")}</span><h2>${t("Fresh from Al Dhafra homes", "من بيوت الظفرة")}</h2></div><a class="btn ghost sm" href="#/businesses">${t("See all", "عرض الكل")} (${all.length}) ${ic("arrow")}</a></div>
      ${exampleNote()}
      <div class="chips">${[["all", "", "All", "الكل"]].concat(Object.entries(ZABAYEN.categories).map(([k, v]) => [k, v.icon, v.en, v.ar])).map(([k, i, en, ar]) => `<button class="chip ${S.cat === k ? "on" : ""}" onclick="S.cat='${k}';refreshKeep()">${i ? `<span>${i}</span>` : ""}${t(en, ar)}</button>`).join("")}</div>
      <div class="bgrid">${list.slice(0, 6).map(bizCard).join("") || `<p class="note">${t("No businesses in this group yet.", "لا توجد مشاريع في هذه الفئة بعد.")}</p>`}</div>
      ${role() ? "" : `<p class="note" style="text-align:center">${t("Have a home business?", "عندك مشروع منزلي؟")} <a href="#/login" onclick="S.staffReq=false;S.loginKind='owner';S.showRegister=true">${t("Register it for free", "سجّله مجاناً")}</a></p>`}</section>`}`;
  },

  p(r) {
    const p = biz(r.arg), u = me(), owns = u && (u.biz || []).includes(r.arg) && ["owner", "manager"].includes(role());
    if (!p || (!live(p) && !owns && role() !== "admin")) return `<div class="card"><p>${t("This shop is not available.", "هذا المتجر غير متاح.")}</p><a class="btn" href="#/businesses">${t("Browse businesses", "تصفح المشاريع")}</a></div>`;
    if (S.cartFor !== p.id) { loadCart(p.id); S.method = ""; S.drawer = null; }
    return owns && S.view === "owner" ? shopOwner(p) : shopCustomer(p, owns);
  },

  order(r) {
    const code = (r.arg || "").toUpperCase(); const o = code && DB.orders.find(x => x.code === code);
    if (!o) { setTimeout(() => trackModal(code || ""), 30); return VIEWS.home(); }
    const form = "";
    if (!o) return form;
    const idx = ZABAYEN.status.findIndex(s => s.id === o.status), p = biz(o.biz), fresh = S.justOrdered === o.code, ended = idx < 0; S.justOrdered = null;
    return (fresh ? "" : form) + `<div class="card" style="max-width:560px;margin:14px auto 0">${fresh ? `<div class="tick">${ic("check", "big")}</div><p style="text-align:center;margin:0"><b>${t("Thank you! Your order was sent to the business.", "شكراً! تم إرسال طلبك لصاحب المشروع.")}</b></p><div class="ref">${esc(o.code)}</div><p class="note" style="text-align:center">${isBuyer() ? t("It is saved in My orders.", "محفوظ في طلباتي.") : t("Keep this number to track your order.", "احتفظ بهذا الرقم لتتبع طلبك.")}</p>${confirmBox(o, p)}` : ""}
      <div style="display:flex;gap:8px;align-items:center">${bizLogo(p, "sm")}<b style="font-size:21px">${esc(bname(p))}</b><span style="margin-inline-start:auto">${badge(o.status)}</span></div>
      <div class="note">${esc(o.code)} · ${when(o.createdAt)} · ${o.method === "delivery" ? "🚚 " + t("Delivery", "توصيل") : "🙋 " + t("Pickup", "استلام")}${o.eta && o.status === "ready" ? ` · ⏱️ ${esc(LX(o.eta))}` : ""}</div>
      <ul style="padding-inline-start:20px">${o.items.map(x => `<li>${x.icon} ${esc(L(x))} × ${x.q} = ${aed((x.price - x.off) * x.q)}</li>`).join("")}</ul>
      ${o.discount ? `<div class="note">${t("Before discount", "قبل الخصم")}: ${aed(o.subtotal)} · ${t("Discount", "الخصم")}: -${aed(o.discount)}</div>` : ""}<b>${t("Total", "المجموع")}: ${aed(o.total)}</b>
      ${o.method === "pickup" && !ended ? `<div class="pickbox">📍 <b>${t("Pick up from", "الاستلام من")}:</b> ${esc(S.lang === "ar" ? p.addressAr : p.address)} · <a target="_blank" rel="noopener" href="${esc(p.map)}">${t("Open in maps", "افتح في الخرائط")}</a></div>` : ""}
      ${ended ? endNote(o) : `<ul class="timeline">${ZABAYEN.status.map((s, i) => { const h = o.history.filter(x => x.status === s.id).pop(); return `<li class="${i < idx || (i === idx && s.id === "done") ? "done" : i === idx ? "now" : ""}"><b>${esc(L(s))}</b>${h ? `<small>${when(h.at)}</small>` : ""}</li>`; }).join("")}</ul>`}
      <div class="row">${o.status === "sent" && (isBuyer() || !o.username) ? `<button class="btn ghost" onclick="cancelAsk('${o.code}')">${ic("ban")} ${t("Cancel order", "إلغاء الطلب")}</button>` : ""}<button class="btn" onclick="orderAgain('${o.code}')">${ic("repeat")} ${t("Order again", "اطلب مرة ثانية")}</button></div></div>`;
  },

  events() { return VIEWS.festivals(); },
  stallEvents() { return VIEWS.festivals(); },

  saved() {
    if (!isBuyer()) return VIEWS.login();
    const un = me().username, tab = S.ftab || "products";
    const bs = savedBy(un).map(biz).filter(live), ps = DB.favs.filter(f => f.user === un && f.type === "product").map(f => prodOf(f.id)).filter(x => x && live(x.b)), fs = DB.favs.filter(f => f.user === un && f.type === "festival").map(f => fest(f.id)).filter(Boolean);
    const tabs = [["products", "bag", "Products", "المنتجات", ps.length], ["businesses", "store", "Businesses", "المشاريع", bs.length], ["festivals", "calendar", "Markets and festivals", "الأسواق والمهرجانات", fs.length]];
    const empty = (en, ar, href, ben, bar) => `<div class="empty">${ic("heart", "big")}<p>${t(en, ar)}</p><a class="btn" href="${href}">${t(ben, bar)}</a></div>`;
    const body = tab === "products" ? (ps.length ? `<div class="pgrid">${ps.map(x => prodCard(x.b, x.p, "fav")).join("")}</div>` : empty("Tap the heart on any product to keep it here.", "اضغط القلب على أي منتج ليظهر هنا.", "#/businesses", "Browse shops", "تصفح المتاجر"))
      : tab === "businesses" ? (bs.length ? `<div class="bgrid">${bs.map(bizCard).join("")}</div>` : empty("Scan a Zabayen card at a stall, or tap the heart on a shop.", "امسح بطاقة زباين في البسطة أو اضغط القلب على أي متجر.", "#/businesses", "Browse businesses", "تصفح المشاريع"))
      : (fs.length ? `<div class="fgrid">${fs.map(festCard).join("")}</div>` : empty("Tap the heart on a festival to remember it.", "اضغط القلب على أي مهرجان لتتذكره.", "#/festivals", "See festivals", "شوف المهرجانات"));
    return `<div class="card"><h1 class="ptitle">${ic("heart")} ${t("My favourites", "مفضلتي")}</h1><p class="note">${t("Everything you like in one place, instead of searching social media accounts.", "كل اللي يعجبك في مكان واحد، بدل البحث في حسابات التواصل.")}</p>
      <div class="segbar">${tabs.map(([k, i, en, ar, n]) => `<button class="${tab === k ? "on" : ""}" onclick="S.ftab='${k}';render()">${ic(i)} ${t(en, ar)} <span class="pill">${n}</span></button>`).join("")}</div>${body}</div>`;
  },

  myorders() {
    if (!isBuyer()) return VIEWS.login();
    const un = me().username, mine = DB.orders.filter(o => o.username === un).slice().reverse();
    const carts = Object.entries(DB.carts[un] || {}).map(([bid, items]) => ({ b: biz(bid), items })).filter(c => c.b && live(c.b) && Object.values(c.items).some(q => q > 0));
    const onway = mine.filter(o => o.status === "ready"), active = mine.filter(o => ["sent", "confirmed"].includes(o.status)), ends = mine.filter(o => ["cancelled", "return_req", "returned"].includes(o.status)), past = mine.filter(o => o.status === "done");
    const btns = o => `<div class="row" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" onclick="orderDetails('${o.code}')">${ic("receipt")} ${t("Details", "التفاصيل")}</button><a class="btn sm ghost" href="#/order/${o.code}">${ic("search")} ${t("Track", "تتبع")}</a>
      ${o.status === "sent" ? `<button class="btn sm ghost" onclick="cancelAsk('${o.code}')">${ic("ban")} ${t("Cancel", "إلغاء")}</button>` : ""}
      ${o.status === "done" && NOW() - new Date(o.history[o.history.length - 1].at) < 14 * DAY ? `<button class="btn sm ghost" onclick="returnAsk('${o.code}')">${ic("undo")} ${t("Return", "إرجاع")}</button>` : ""}
      ${["done", "cancelled", "returned"].includes(o.status) ? `<button class="btn sm" onclick="orderAgain('${o.code}')">${ic("repeat")} ${t("Order again", "اطلب مرة ثانية")}</button>` : ""}</div>`;
    const sec = (i, en, ar, html, cls) => html ? `<section class="osec ${cls || ""}"><h2>${ic(i)} ${t(en, ar)}</h2>${html}</section>` : "";
    const cartHTML = carts.map(c => { const lines = Object.entries(c.items).filter(([, q]) => q > 0).map(([id, q]) => ({ x: c.b.products.find(p => p.id === id), q })).filter(l => l.x);
      const tot = lines.reduce((a, l) => a + l.x.price * l.q, 0);
      return `<div class="cartcard">${bizLogo(c.b, "sm")}<div style="flex:1"><b>${esc(bname(c.b))}</b><div class="meta">${lines.map(l => `${l.x.icon} ${esc(L(l.x))} × ${l.q}`).join(" · ")}</div><div class="meta">${t("About", "تقريباً")} <b>${aed(tot)}</b> · ${t("not sent yet", "لم يُرسل بعد")}</div></div><button class="btn green sm" onclick="goCart('${c.b.id}')">${ic("cart")} ${t("Continue", "أكمل الطلب")}</button></div>`; }).join("");
    const onwayHTML = onway.map(o => `<div class="onway"><div class="truckline"><span class="tdot"></span><span class="tbar"><i></i></span>${ic("truck")}<span class="tbar"><i class="w"></i></span><span class="tdot end">${ic("pin")}</span></div>${orderItem(o, btns(o))}</div>`).join("");
    return `<div class="card"><h1 class="ptitle">${ic("receipt")} ${t("My orders", "طلباتي")}</h1>${!mine.length && !carts.length ? `<p class="note">${t("No orders yet.", "لا توجد طلبات بعد.")}</p><a class="btn" href="#/businesses">${t("Browse businesses", "تصفح المشاريع")}</a>` : ""}
      ${sec("cart", "In your cart", "في سلتك", cartHTML, "carts")}${sec("truck", "On the way", "في الطريق", onwayHTML)}${sec("bell", "Waiting for the business", "بانتظار صاحب المشروع", active.map(o => orderItem(o, btns(o))).join(""))}
      ${sec("undo", "Cancelled and returns", "الملغية والمرتجعة", ends.map(o => orderItem(o, btns(o))).join(""))}${sec("check", "Delivered", "تم التسليم", past.map(o => orderItem(o, btns(o))).join(""))}</div>`;
  },

  profile() {
    const u = me(); if (!u) return VIEWS.login(); const r = role(), p = ["owner", "manager"].includes(r) ? myBiz() : null, a = u.addr || {};
    const pic = `<div class="pfpic">${avatar(u.photo, u.name, "xl")}<div><label class="btn sm ghost">${ic("image")} ${u.photo ? t("Change photo", "غيّر الصورة") : t("Upload a photo", "ارفع صورة")}<input type="file" accept="image/*" hidden onchange="setPic(this,'photo')"></label>${u.photo ? ` <button class="linkbtn" onclick="clearPic('photo')">${t("Remove", "إزالة")}</button>` : ""}<p class="note">${t("Optional. Only you and the businesses you order from see it.", "اختياري. تظهر لك وللمشاريع التي تطلب منها فقط.")}</p></div></div>`;
    const bizBox = p ? `<div class="card sub" id="bizprofile"><h2>${ic("store")} ${t("Business profile", "ملف المشروع")}</h2>
      <div class="pfpic">${bizLogo(p, "xl")}<div><label class="btn sm ghost">${ic("image")} ${p.logo ? t("Change logo", "غيّر الشعار") : t("Upload your logo (optional)", "ارفع شعارك (اختياري)")}<input type="file" accept="image/*" hidden onchange="setPic(this,'logo')"></label>${p.logo ? ` <button class="linkbtn" onclick="clearPic('logo')">${t("Remove", "إزالة")}</button>` : ""}</div></div>
      <div class="two"><div><label>${t("Business name", "اسم المشروع")} <span class="req">*</span></label><input id="bpName" value="${esc(bname(p))}" required></div>
      <div><label>${t("Mobile (optional)", "الجوال (اختياري)")}</label><input id="bpMobile" inputmode="tel" value="${esc((p.whatsapp || "").replace(/^971/, "0"))}" placeholder="05x xxx xxxx"></div>
      <div><label>${t("Email (optional)", "البريد الإلكتروني (اختياري)")}</label><input id="bpEmail" type="email" value="${esc(p.email || "")}" placeholder="name@example.com"></div></div></div>` : "";
    const addrBox = r === "buyer" ? `<div class="card sub ${S.focusAddr ? "glow" : ""}" id="addrbox"><h2>${ic("truck")} ${t("Delivery address", "عنوان التوصيل")}</h2><p class="note">${t("Saved here so checkout is faster. Businesses see it only when you order delivery from them.", "محفوظ هنا ليكون الطلب أسرع. يراه المشروع فقط عندما تطلب منه توصيل.")}</p>
      <div class="two"><div><label>${t("Emirate", "الإمارة")}</label><select id="pfEm">${ZABAYEN.emirates.map(e => `<option value="${esc(e[0])}" ${a.emirate === e[0] ? "selected" : ""}>${esc(t(e[0], e[1]))}</option>`).join("")}</select></div><div><label>${t("Area", "المنطقة")}</label><input id="pfArea" value="${esc(a.area || "")}"></div></div>
      <label>${t("Full address", "العنوان الكامل")}</label><input id="pfAddr" value="${esc(a.address || "")}" placeholder="${t("Villa or building, street, landmark", "الفيلا أو البناية، الشارع، علامة مميزة")}"></div>` : "";
    const close = r === "buyer" ? `<button class="linkbtn danger" onclick="deleteMyData()">${ic("trash")} ${t("Delete my account and data", "حذف حسابي وبياناتي")}</button>`
      : r === "owner" && p ? (p.closing ? `<span class="note">⏳ ${t("Closing requested. Your shop is hidden.", "طلب الإغلاق مرسل. متجرك مخفي.")}</span> <button class="linkbtn" onclick="closeBizCancel()">${t("Keep my business open", "أبقِ مشروعي مفتوحاً")}</button>` : `<button class="linkbtn danger" onclick="closeBizAsk()">${ic("ban")} ${t("Close my business account", "إغلاق حساب مشروعي")}</button>`)
      : r === "manager" && p ? `<button class="linkbtn danger" onclick="leaveBiz()">${ic("logout")} ${t("Stop managing this business", "التوقف عن إدارة هذا المشروع")}</button>` : `<span class="note">${t("To close this account, ask another Zabayen admin.", "لإغلاق هذا الحساب، تواصل مع مشرف آخر في زباين.")}</span>`;
    return `<div class="pfwrap"><div class="card"><div class="pfhead">${avatar(u.photo, u.name, "lg")}<div><h1 class="ptitle" style="margin:0">${esc(u.name)}</h1><span class="note">@${esc(u.username)} · ${t(ROLES[r].en, ROLES[r].ar)}${["admin", "organiser"].includes(r) && u.position ? " · " + esc(u.position) : ""}</span></div></div>
      ${pic}<div class="two"><div><label>${t("Full name", "الاسم الكامل")}</label><input id="pfName" value="${esc(u.name)}"></div><div><label>${t("Mobile", "الجوال")}</label><input id="pfMobile" inputmode="tel" value="${esc(u.mobile)}"></div>
      ${r === "buyer" ? `<div><label>${t("Birthday (optional)", "تاريخ الميلاد (اختياري)")}</label><input id="pfDob" type="date" value="${esc(u.dob)}"></div><div><label>${t("Contact me by", "تواصلوا معي عبر")}</label><select id="pfContact">${[["whatsapp", "WhatsApp", "واتساب"], ["call", "Phone call", "اتصال"], ["sms", "SMS", "رسالة نصية"]].map(([v, en, ar]) => `<option value="${v}" ${u.contact === v ? "selected" : ""}>${t(en, ar)}</option>`).join("")}</select></div>` : ""}
      ${["admin", "organiser"].includes(r) ? `<div><label>${t("Position", "المنصب")}</label><input id="pfPos" value="${esc(u.position)}"></div>` : ""}</div>
      ${r === "buyer" ? `<label class="check"><input type="checkbox" id="pfDobOk" ${u.dobOk ? "checked" : ""}> ${t("Businesses I order from may see my birthday to send me a greeting or gift.", "يمكن للمشاريع التي أطلب منها رؤية تاريخ ميلادي لإرسال تهنئة أو هدية.")}</label>` : ""}</div>
      ${addrBox}${bizBox}
      <button class="btn w green big" onclick="saveProfile()">${ic("check")} ${S.returnTo ? t("Save and go back", "احفظ وارجع") : t("Save", "حفظ")}</button>
      ${(u.roles || []).length > 1 ? `<div class="card sub switchbox">${ic("repeat")} <span>${t("This account is also:", "هذا الحساب أيضاً:")}</span>${u.roles.filter(x => x !== r && ROLES[x]).map(x => `<button class="btn sm" onclick="startAs('${u.username}','${x}')">${ic(ROLES[x].i)} ${t(ROLES[x].en, ROLES[x].ar)}</button>`).join("")}</div>` : ""}
      <div class="pflinks"><a href="#/privacy">${t("Privacy", "الخصوصية")}</a><span aria-hidden="true">·</span>${close}</div></div>`;
  }
};

/* ---------- home: pop-ups for the steps and the numbers ---------- */
const SCAN = { t: null, stream: null };
function loadScript(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const sc = document.createElement("script"); sc.src = src; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); }); }
function stopScan() { clearInterval(SCAN.t); SCAN.t = null; if (SCAN.stream) SCAN.stream.getTracks().forEach(k => k.stop()); SCAN.stream = null; }
/* Scan: opens the camera straight away. The Zabayen card at each stall holds the shop link, so a scan opens that shop. */
async function howScan() {
  const shops = DB.businesses.filter(live);
  modal(`<div class="how"><h2>${ic("scan")} ${t("Scan the Zabayen card", "امسح بطاقة زباين")}</h2><div class="scanbox"><video id="scv" playsinline muted></video><span class="scanframe"></span></div>
    <p class="note" id="scmsg">${DEV === "desktop" ? t("Hold the card in front of your laptop camera.", "قرّب البطاقة من كاميرا اللابتوب.") : t("Point your camera at the QR card on the table, bag or box.", "وجّه الكاميرا إلى بطاقة QR على الطاولة أو الكيس أو العلبة.")}</p>
    <label>${t("No card with you? Choose the shop", "ما عندك البطاقة؟ اختر المتجر")}</label><select onchange="if(this.value){closeModal();location.hash='#/p/'+this.value}"><option value="">-</option>${shops.map(b => `<option value="${b.id}">${cat(b.cat).icon} ${esc(bname(b))}</option>`).join("")}</select>
    <div class="row"><button class="btn ghost" onclick="closeModal()">${t("Close", "إغلاق")}</button></div></div>`);
  try { SCAN.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); }
  catch (e) { const m = $("scmsg"); if (m) m.textContent = t("The camera is not available. Allow camera access for this site, or choose the shop below.", "الكاميرا غير متاحة. اسمح باستخدام الكاميرا لهذا الموقع، أو اختر المتجر بالأسفل."); return; }
  const v = $("scv"); if (!v) return stopScan(); v.srcObject = SCAN.stream; try { await v.play(); } catch (e) {}
  let det = null; try { if ("BarcodeDetector" in window) det = new BarcodeDetector({ formats: ["qr_code"] }); } catch (e) {}
  if (!det) { try { await loadScript("vendor/jsQR.js"); } catch (e) {} }
  const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  SCAN.t = setInterval(async () => {
    if (!v.videoWidth || !SCAN.stream) return; let txt = null;
    if (det) { try { const r = await det.detect(v); if (r[0]) txt = r[0].rawValue; } catch (e) {} }
    else if (window.jsQR) { const w = Math.min(640, v.videoWidth), h = Math.round(v.videoHeight * w / v.videoWidth); c.width = w; c.height = h; x.drawImage(v, 0, 0, w, h); const r = jsQR(x.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" }); if (r) txt = r.data; }
    if (txt) handleScan(txt);
  }, 300);
}
function handleScan(txt) {
  const m = txt.match(/#\/p\/([a-z0-9_-]+)/i);
  if (m && live(biz(m[1]))) { closeModal(); location.hash = "#/p/" + m[1]; toast("✔", t(`Welcome to ${bname(biz(m[1]))}`, `أهلاً بك في ${bname(biz(m[1]))}`)); }
  else { const e = $("scmsg"); if (e) e.textContent = t("This code is not a Zabayen card. Try the card at the stall.", "هذا الرمز ليس بطاقة زباين. جرّب البطاقة الموجودة في البسطة."); }
}
function howSave() {
  if (isBuyer()) { location.hash = "#/saved"; return; }
  modal(`<div class="how"><span class="hic">${ic("heart", "big")}</span><h2>${t("Save what you like", "احفظ اللي يعجبك")}</h2>
    <p>${t("Tap the heart on a business, a product or a festival. They all stay in My favourites, in three groups, so you never have to search social media for them again.", "اضغط القلب على أي مشروع أو منتج أو مهرجان. كلها تبقى في مفضلتي، في ثلاث مجموعات، فلا تحتاج تدور عليها في مواقع التواصل مرة ثانية.")}</p>
    <div class="row"><a class="btn green" href="#/login" onclick="S.staffReq=false;S.loginKind='buyer';S.showRegister=true;closeModal()">${t("Create my free account", "أنشئ حسابي المجاني")}</a><button class="btn ghost" onclick="closeModal()">${t("Close", "إغلاق")}</button></div></div>`);
}
/* Order step: how ordering works, then tracking. (The rankings are behind the "orders" number.) */
function howOrder() {
  const st = (i, en, ar, den, dar) => `<li><span>${ic(i)}</span><div><b>${t(en, ar)}</b><small>${t(den, dar)}</small></div></li>`;
  modal(`<div class="how"><span class="hic">${ic("bag", "big")}</span><h2>${t("How to order", "كيف تطلب")}</h2>
    <ol class="ordsteps">${st("store", "Open a shop", "افتح المتجر", "Scan the card at the stall, or choose from Businesses", "امسح بطاقة البسطة، أو اختر من المشاريع")}${st("cart", "Add to cart", "أضف للسلة", "Discounts show on the product and at checkout", "الخصومات تظهر على المنتج وعند إتمام الطلب")}
      ${st("truck", "Delivery or pickup", "توصيل أو استلام", "Your address, or the shop's location", "عنوانك، أو موقع المتجر")}${st("check", "Send and track", "أرسل وتابع", "You get an order number to follow it", "تحصل على رقم الطلب لتتابعه")}</ol>
    <div class="row"><a class="btn green" href="#/businesses" onclick="closeModal()">${ic("store")} ${t("Browse businesses", "تصفح المشاريع")}</a><button class="btn ghost" onclick="trackModal()">${ic("search")} ${t("Track an order", "تتبع طلب")}</button></div></div>`);
}
function topList(kind) {
  const r = role(), B = DB.businesses.filter(live);
  if (kind === "orders" && r === "buyer") return myOrdersSummary();
  if (kind === "orders" && ["owner", "manager"].includes(r)) { location.hash = "#/reports"; S.rtab = "orders"; return; }
  const val = b => kind === "saves" ? DB.saves.filter(s => s.biz === b.id).length : DB.orders.filter(o => o.biz === b.id).length;
  const rows = B.map(b => [b, val(b)]).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...rows.map(r => r[1]));
  let prods = "";
  if (kind === "orders") { const pc = {}; DB.orders.filter(o => o.status !== "cancelled").forEach(o => o.items.forEach(x => { pc[x.id] = (pc[x.id] || 0) + x.q; }));
    const top = Object.entries(pc).map(([id, q]) => [prodOf(id), q]).filter(x => x[0] && live(x[0].b)).sort((a, b) => b[1] - a[1]).slice(0, 6), pm = Math.max(1, ...top.map(x => x[1]));
    prods = `<h3 class="mh">${ic("bag")} ${t("Most ordered products", "أكثر المنتجات طلباً")}</h3><div class="topprods">${top.map(([x, q], i) => `<a class="tprod" href="#/p/${x.b.id}" onclick="closeModal()"><span class="trank">${i + 1}</span><span class="tpic">${x.p.photos && x.p.photos[0] ? `<img src="${x.p.photos[0]}" alt="">` : x.p.icon}</span><b>${esc(L(x.p))}</b><small>${esc(bname(x.b))}</small><span class="bar"><i style="width:${q / pm * 100}%"></i></span><span class="pill">${q} ${t("sold", "مباع")}</span></a>`).join("")}</div>`; }
  const title = kind === "saves" ? t("Most saved businesses", "أكثر المشاريع حفظاً") : t("What buyers order most", "أكثر ما يطلبه المشترون");
  modal(`<div class="how wide"><h2>${title}</h2><p class="note">${t("Test businesses for the prototype.", "مشاريع تجريبية للنموذج الأولي.")}</p>
    ${kind === "orders" ? `<h3 class="mh">${ic("store")} ${t("Most ordered businesses", "أكثر المشاريع طلباً")}</h3>` : ""}
    ${rows.slice(0, kind === "orders" ? 4 : 10).map(([b, v]) => `<a class="lrow" href="#/p/${b.id}" onclick="closeModal()">${bizLogo(b, "sm")}<div><b>${esc(bname(b))}</b><span class="bar"><i style="width:${v / max * 100}%"></i></span></div><span class="pill">${v}</span></a>`).join("")}${prods}
    <div class="row"><button class="btn ghost" onclick="closeModal()">${t("Close", "إغلاق")}</button></div></div>`);
}
/* the full order: what was bought, prices, how it is received, and each step with its time */
function orderDetails(code) {
  const o = DB.orders.find(x => x.code === code), p = biz(o.biz) || { cat: "food", en: "-", ar: "-" };
  const all = ZABAYEN.status.concat(ZABAYEN.endings), hist = o.history.map(h => `<li><b>${esc(L(all.find(s => s.id === h.status) || { en: h.status, ar: h.status }))}</b><small>${fdate(h.at)} · ${ftime(h.at)}</small></li>`).join("");
  modal(`<div class="odet"><div class="tchead">${bizLogo(p, "sm")}<div><b>${esc(bname(p))}</b><small>${esc(o.code)} · ${fdate(o.createdAt)} ${ftime(o.createdAt)}</small></div>${badge(o.status)}</div>
    <table class="t odt"><tr><th>${t("Item", "المنتج")}</th><th>${t("Qty", "الكمية")}</th><th>${t("Price", "السعر")}</th><th>${t("Total", "المجموع")}</th></tr>
    ${o.items.map(x => `<tr><td>${x.icon} ${esc(L(x))}</td><td>${x.q}</td><td>${x.off ? `<s>${aed(x.price)}</s> ${aed(x.price - x.off)}` : aed(x.price)}</td><td>${aed((x.price - x.off) * x.q)}</td></tr>`).join("")}
    ${o.discount ? `<tr><td colspan="3">${t("Discount", "الخصم")}</td><td class="sale">-${aed(o.discount)}</td></tr>` : ""}<tr class="tot"><td colspan="3"><b>${t("Total", "المجموع")}</b></td><td><b>${aed(o.total)}</b></td></tr></table>
    <div class="odgrid"><div><small>${t("How you receive it", "طريقة الاستلام")}</small><b>${o.method === "delivery" ? "🚚 " + t("Delivery", "توصيل") : "🙋 " + t("Pickup", "استلام")}</b><span class="note">${o.method === "delivery" ? esc([o.area, o.address].filter(Boolean).join(", ")) : esc(S.lang === "ar" ? p.addressAr || "" : p.address || "")}</span></div>
      <div><small>${t("Contact", "التواصل")}</small><b>${esc({ whatsapp: "WhatsApp", call: t("Phone call", "اتصال"), sms: "SMS" }[o.contactVia] || "-")}</b><span class="note">${esc(o.mobile || "")}</span></div></div>
    ${o.note ? `<p class="note">📝 ${esc(o.note)}</p>` : ""}${endNote(o)}<h3 class="mh">${ic("clock")} ${t("Steps", "الخطوات")}</h3><ul class="odhist">${hist}</ul>
    <div class="row">${["done", "cancelled", "returned"].includes(o.status) ? `<button class="btn" onclick="closeModal();orderAgain('${o.code}')">${ic("repeat")} ${t("Order again", "اطلب مرة ثانية")}</button>` : ""}${p.whatsapp ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${esc(p.whatsapp)}?text=${encodeURIComponent(o.code)}">${ic("chat")} ${t("Message the shop", "راسل المتجر")}</a>` : ""}<button class="btn ghost" onclick="closeModal()">${t("Close", "إغلاق")}</button></div></div>`);
}
function myOrdersSummary() {
  const mine = DB.orders.filter(o => o.username === me().username), spent = mine.filter(o => o.status === "done").reduce((a, o) => a + o.total, 0), shops = new Set(mine.map(o => o.biz)).size, last = mine[mine.length - 1];
  modal(`<div class="how"><span class="hic">${ic("receipt", "big")}</span><h2>${t("Your orders", "طلباتك")}</h2>
    <div class="mini3"><div><b>${mine.length}</b><span>${t("orders", "طلبات")}</span></div><div><b>${shops}</b><span>${t("shops", "متاجر")}</span></div><div><b>${aed(spent)}</b><span>${t("delivered", "مسلّم")}</span></div></div>
    ${last ? `<h3 class="mh">${t("Last order", "آخر طلب")}</h3>${trackCard(last)}` : ""}<div class="row"><a class="btn" href="#/myorders" onclick="closeModal()">${ic("receipt")} ${t("My orders", "طلباتي")}</a></div></div>`);
}
/* "buyers who came back": which market or festival each business met them at */
function cameBack() {
  const rows = [];
  DB.businesses.filter(live).forEach(b => { const g = {};
    DB.orders.filter(o => o.biz === b.id && o.via && o.status !== "cancelled").forEach(o => { const k = o.mobile || o.name; (g[k] = g[k] || { n: 0, via: o.via }).n++; });
    const per = {}; Object.values(g).filter(x => x.n > 1).forEach(x => { const r = per[x.via] = per[x.via] || { buyers: 0, orders: 0 }; r.buyers++; r.orders += x.n; });
    Object.entries(per).forEach(([f, v]) => fest(f) && rows.push(Object.assign({ b, f: fest(f) }, v))); });
  return rows.sort((a, b) => b.buyers - a.buyers || b.orders - a.orders);
}
function comeBack() {
  const rows = cameBack();
  modal(`<div class="how wide"><span class="hic">${ic("repeat", "big")}</span><h2>${t("They met at a market, and came back", "تعرّفوا في السوق، ورجعوا يطلبون")}</h2>
    <p class="note">${t("Real festivals, test businesses and buyers.", "مهرجانات حقيقية، ومشاريع ومشترون تجريبيون.")}</p>
    <div class="stories">${rows.slice(0, 6).map(r => `<a class="story" href="#/p/${r.b.id}" onclick="closeModal()"><div class="sline"><span class="sfest">${ic("calendar")}<small>${esc(t(r.f.en, r.f.ar))}</small></span><span class="sarrow">${ic("arrow")}</span>${bizLogo(r.b, "sm")}<span class="sback">${ic("repeat")}</span></div>
      <p>${t(`<b>${r.buyers} ${r.buyers === 1 ? "buyer" : "buyers"}</b> met <b>${esc(bname(r.b))}</b> at ${esc(r.f.en)} and came back to order again.`, `<b>${r.buyers} ${r.buyers === 1 ? "مشتري" : "مشترين"}</b> تعرّفوا على <b>${esc(bname(r.b))}</b> في ${esc(r.f.ar)} ورجعوا يطلبون مرة ثانية.`)}</p>
      <span class="pill">${r.orders} ${t("orders since", "طلب بعدها")}</span></a>`).join("") || `<p class="note">${t("No repeat buyers yet.", "لا يوجد مشترون رجعوا بعد.")}</p>`}</div>
    <div class="row"><button class="btn ghost" onclick="closeModal()">${t("Close", "إغلاق")}</button></div></div>`);
}
/* all home businesses: search, filter, sort */
VIEWS.businesses = function () {
  const all = DB.businesses.filter(live);
  return `<section class="allhero"><div><span class="fhkick">${ic("store")} ${t("Home businesses", "المشاريع المنزلية")}</span><h1>${t("Every home business, all year", "كل المشاريع المنزلية، طول السنة")}</h1>
      <p>${t(`${all.length} shops from Al Dhafra homes. Order for delivery or pickup, and save the ones you love.`, `${all.length} متاجر من بيوت الظفرة. اطلب توصيل أو استلام، واحفظ اللي تحبها.`)}</p></div>
      <div class="allicons">${Object.values(ZABAYEN.categories).map(c => `<span>${c.icon}</span>`).join("")}</div></section>
    ${exampleNote()}
    <div class="card filters"><div class="searchbox">${ic("search")}<input id="bq" type="search" placeholder="${t("Search a business or a product", "ابحث عن مشروع أو منتج")}" value="${esc(S.bq || "")}" oninput="S.bq=this.value;drawBiz()"></div>
      <select onchange="S.barea=this.value;drawBiz()"><option value="">${t("All areas", "كل المناطق")}</option>${Object.entries(ZABAYEN.areas).map(([k, v]) => `<option value="${k}" ${S.barea === k ? "selected" : ""}>${esc(t(v.en, v.ar))}</option>`).join("")}</select>
      <select onchange="S.bsort=this.value;drawBiz()">${[["saves", "Most saved", "الأكثر حفظاً"], ["orders", "Most ordered", "الأكثر طلباً"], ["az", "A to Z", "أبجدياً"], ["festival", "At a festival now", "في مهرجان الآن"]].map(([k, en, ar]) => `<option value="${k}" ${S.bsort === k ? "selected" : ""}>${t(en, ar)}</option>`).join("")}</select>
      <div class="chips">${[["all", "", "All", "الكل"]].concat(Object.entries(ZABAYEN.categories).map(([k, v]) => [k, v.icon, v.en, v.ar])).map(([k, i, en, ar]) => `<button class="chip ${S.cat === k ? "on" : ""}" onclick="S.cat='${k}';render()">${i ? `<span>${i}</span>` : ""}${t(en, ar)}</button>`).join("")}</div></div>
    <p class="note" id="bcount"></p><div class="bgrid" id="bgrid"></div>`;
};
function drawBiz() {
  const g = $("bgrid"); if (!g) return; const q = (S.bq || "").trim().toLowerCase(), srt = S.bsort || "saves";
  let list = DB.businesses.filter(live).filter(p => (S.cat === "all" || p.cat === S.cat) && (!S.barea || p.area === S.barea)
    && (!q || [p.en, p.ar, L(cat(p.cat))].concat(p.products.map(x => x.en + " " + x.ar)).join(" ").toLowerCase().includes(q)));
  const onNow = p => DB.festivals.some(f => festState(f) === "on" && f.apps.some(a => a.biz === p.id && a.status === "accepted"));
  if (srt === "festival") list = list.filter(onNow);
  const n = b => srt === "orders" ? DB.orders.filter(o => o.biz === b.id).length : DB.saves.filter(s => s.biz === b.id).length;
  list.sort((a, b) => srt === "az" ? bname(a).localeCompare(bname(b)) : n(b) - n(a));
  g.innerHTML = list.map(bizCard).join("") || `<p class="note">${t("Nothing matches. Try another word.", "لا توجد نتائج. جرّب كلمة ثانية.")}</p>`;
  $("bcount").textContent = t(`${list.length} businesses`, `${list.length} مشاريع`);
}

/* ---------- the shop ---------- */
function prodCard(p, x, mode) {
  const owner = mode === "owner", q = S.cartFor === p.id ? (S.cart[x.id] || 0) : 0, out = !x.stock, d = x.discount, left = d && d.firstN ? d.firstN - d.used : null, on = d && d.pct && left !== 0;
  const fav = isFav("product", x.id);
  const img = x.photos && x.photos.length ? `<img src="${x.photos[0]}" alt="">` : `<span class="pemoji">${x.icon}</span>`;
  const act = owner ? `<div class="pstock ${x.stock <= 3 ? "low" : ""}">${ic("grid")} ${x.stock} ${t("in stock", "في المخزون")}${x.available ? "" : ` · ${t("hidden", "مخفي")}`}</div>`
    : mode === "fav" ? `<a class="btn sm w" href="#/p/${p.id}">${ic("store")} ${t("Open in the shop", "افتحه في المتجر")}</a>`
    : out ? `<button class="btn sm w" disabled>${t("Sold out", "نفدت الكمية")}</button>`
    : q ? `<div class="pstep"><button onclick="qty('${x.id}',-1)" aria-label="${t("One less", "أقل")}">${ic("minus")}</button><b>${q}</b><button onclick="qty('${x.id}',1)" aria-label="${t("One more", "أكثر")}">${ic("plus")}</button></div>`
    : `<button class="btn sm w addbtn" onclick="qty('${x.id}',1,true)">${ic("cart")} ${t("Add to cart", "أضف للسلة")}</button>`;
  return `<article class="pcard ${out ? "out" : ""}" style="--c:${p.color || "#6B3E26"}"><div class="pimgbox">${img}${on ? `<span class="pdisc">-${d.pct}%</span>` : ""}${!owner && x.stock > 0 && x.stock <= 3 ? `<span class="plow">${t(`Only ${x.stock} left`, `باقي ${x.stock} فقط`)}</span>` : ""}${out ? `<span class="psold">${t("Sold out", "نفدت")}</span>` : ""}
      ${!owner && (isBuyer() || !role()) ? `<button class="heart ${fav ? "on" : ""}" onclick="toggleFav('product','${x.id}',event)" aria-label="${t("Save product", "احفظ المنتج")}">${ic("heart", fav ? "fill" : "")}</button>` : ""}</div>
    <div class="pinfo">${mode === "fav" ? `<small class="note">${esc(bname(p))}</small>` : ""}<b>${esc(L(x))}</b>${x.desc ? `<small class="note">${esc(x.desc)}</small>` : ""}<div class="pprice">${on ? `<s>${aed(x.price)}</s> <b class="sale">${aed(x.price - Math.round(x.price * d.pct) / 100)}</b>` : `<b>${aed(x.price)}</b>`}</div>
      ${left != null && left > 0 && !owner ? `<small class="left">⏳ ${t(`${left} of ${d.firstN} discounts left`, `باقي ${left} من ${d.firstN} خصومات`)}</small>` : ""}${act}</div></article>`;
}
function shopHead(p, owns) {
  const sv = isBuyer() && savedBy(me().username).includes(p.id), mine = isBuyer() ? DB.orders.filter(o => o.biz === p.id && o.username === me().username).pop() : null;
  return `<section class="shophero" style="--c:${p.color || "#6B3E26"}"><span class="bpattern"></span><div class="shopid">${bizLogo(p, "xl")}<div><h1>${esc(bname(p))}</h1><span class="smeta">${esc(L(cat(p.cat)))} · ${ic("pin")} ${esc(L(area(p.area)))}</span></div></div>
    <p class="sstory">${esc(story(p))}</p>${findUsAt(p)}
    ${socials(p).length ? `<div class="soclinks">${socials(p).map(x => `<a class="soc" target="_blank" rel="noopener" href="${esc(x.url)}" title="${esc(t(SOCIAL[x.type][0], SOCIAL[x.type][1]))}">${ic(SOCIAL[x.type][2])}<span>${esc(socialLabel(x))}</span></a>`).join("")}</div>` : ""}
    <div class="links">${!owns && p.whatsapp ? `<a class="btn sm ghost light" target="_blank" rel="noopener" href="https://wa.me/${esc(p.whatsapp)}?text=${encodeURIComponent(t("Hello, I found you on Zabayen.", "مرحبا، شفتكم في زباين."))}">${ic("chat")} WhatsApp</a>` : ""}
      ${isBuyer() ? `<button class="btn sm ${sv ? "sand" : "light"}" onclick="toggleSave('${p.id}')">${ic("heart", sv ? "fill" : "")} ${sv ? t("In My favourites", "في مفضلتي") : t("Save this business", "احفظ هذا المشروع")}</button>` : !role() ? `<a class="btn sm light" href="#/login" onclick="S.staffReq=false;S.loginKind='buyer';S.showRegister=true">${ic("heart")} ${t("Sign up to save", "سجّل لتحفظ")}</a>` : ""}
      ${mine ? `<button class="btn sm light" onclick="orderAgain('${mine.code}')">${ic("repeat")} ${t("Same as last time", "نفس المرة الماضية")}</button>` : ""}</div></section>`;
}
function viewAs(p) {
  return `<div class="viewas"><span>${ic("eye")} ${t("See my shop as", "اعرض متجري كـ")}</span><button class="${S.view === "owner" ? "on" : ""}" onclick="S.view='owner';render()">${ic("store")} ${t("Owner", "صاحب المشروع")}</button><button class="${S.view !== "owner" ? "on" : ""}" onclick="S.view='customer';render()">${ic("bag")} ${t("Customer", "زبون")}</button></div>`;
}
function shopCustomer(p, owns) {
  const ps = p.products.filter(x => x.available), n = cartCount();
  const srt = S.psort || "", list = ps.slice().sort((a, b) => srt === "low" ? a.price - b.price : srt === "high" ? b.price - a.price : srt === "sale" ? (b.discount ? 1 : 0) - (a.discount ? 1 : 0) : 0);
  return `${owns ? viewAs(p) + `<p class="note center">${t("This is what buyers see. Try adding to the cart: nothing is sent while you are the owner.", "هذا ما يراه المشترون. جرّب الإضافة للسلة: لا يُرسل شيء وأنت صاحب المشروع.")}</p>` : ""}${p.example ? exampleNote() : ""}${shopHead(p, owns)}
    <div class="ptools"><h2>${ic("bag")} ${t("Products", "المنتجات")} <span class="pill">${ps.length}</span></h2><select onchange="S.psort=this.value;render()" aria-label="${t("Sort", "ترتيب")}">${[["", "Featured", "المميزة"], ["sale", "Discounts first", "الخصومات أولاً"], ["low", "Price: low to high", "السعر: من الأقل"], ["high", "Price: high to low", "السعر: من الأعلى"]].map(([k, en, ar]) => `<option value="${k}" ${srt === k ? "selected" : ""}>${t(en, ar)}</option>`).join("")}</select></div>
    <div class="pgrid">${list.map(x => prodCard(p, x)).join("") || `<p class="note">${t("No products yet.", "لا توجد منتجات بعد.")}</p>`}</div>
    ${n ? `<button class="cartfab" onclick="openCart()">${ic("cart")}<span class="cnum">${n}</span><span>${t("View cart", "عرض السلة")} · <b>${aed(cartTotals(p).total)}</b></span></button>` : ""}`;
}
function shopOwner(p) {
  const O = DB.orders.filter(o => o.biz === p.id), cs = customers(p.id), low = p.products.filter(x => x.stock <= 3).length;
  const tile = (i, v, en, ar, go) => `<button class="otile" onclick="${go}">${ic(i)}<b>${v}</b><span>${t(en, ar)}</span></button>`;
  return `${viewAs(p)}${shopHead(p, true)}
    <div class="otiles">${tile("heart", DB.saves.filter(s => s.biz === p.id).length, "buyers saved you", "مشتري حفظوك", "S.rtab='saves';location.hash='#/reports'")}${tile("receipt", O.filter(o => ["sent", "confirmed", "ready", "return_req"].includes(o.status)).length, "open orders", "طلبات مفتوحة", "S.tab='orders';location.hash='#/biz'")}${tile("repeat", cs.filter(c => c.orders > 1).length, "came back", "رجعوا يطلبون", "S.ctab='repeat';location.hash='#/customers'")}${tile("grid", low, "products low on stock", "منتجات قربت تخلص", "S.tab='products';location.hash='#/biz'")}</div>
    <div class="ptools"><h2>${ic("bag")} ${t("Your products as buyers see them", "منتجاتك كما يراها المشترون")}</h2><a class="btn sm" href="#/biz" onclick="S.tab='products'">${ic("edit")} ${t("Edit products", "تعديل المنتجات")}</a></div>
    <div class="pgrid">${p.products.map(x => prodCard(p, x, "owner")).join("")}</div>
    <div class="card sub shareme"><div>${ic("link")} <b>${t("Your shop link", "رابط متجرك")}</b><p class="note">${esc(shopLink(p.id))}</p></div><div class="row"><button class="btn sm ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText('${shopLink(p.id)}');toast('✔',t('Link copied.','تم نسخ الرابط.'))">${ic("copy")} ${t("Copy", "نسخ")}</button><a class="btn sm" href="#/biz" onclick="S.tab='qr'">${ic("qr")} ${t("My QR cards", "بطاقاتي QR")}</a></div></div>`;
}

/* ---------- cart and checkout (side panel) ---------- */
function loadCart(bid) { S.cartFor = bid; const u = isBuyer() && me(); S.cart = Object.assign({}, u ? (DB.carts[u.username] || {})[bid] : (S.guestCarts || {})[bid]); }
function persistCart() {
  const c = {}; Object.entries(S.cart).forEach(([k, q]) => { if (q > 0) c[k] = q; });
  const u = isBuyer() && me(), owns = u === false && me() && (me().biz || []).includes(S.cartFor);
  if (u) { const all = DB.carts[u.username] = DB.carts[u.username] || {}; if (Object.keys(c).length) all[S.cartFor] = c; else delete all[S.cartFor]; save(); }
  else if (!owns) { S.guestCarts = S.guestCarts || {}; S.guestCarts[S.cartFor] = c; }
}
const cartCount = () => Object.values(S.cart || {}).reduce((a, q) => a + q, 0);
function cartTotals(p) { const lines = p.products.filter(x => x.available && S.cart[x.id] > 0).map(x => lineFor(x, S.cart[x.id]));
  const sub = lines.reduce((a, x) => a + x.price * x.q, 0), disc = lines.reduce((a, x) => a + x.off * x.q, 0); return { lines, sub, disc: +disc.toFixed(2), total: +(sub - disc).toFixed(2) }; }
function qty(id, d, first) {
  const p = biz(S.cartFor), x = p && p.products.find(y => y.id === id); if (!x) return;
  const n = Math.max(0, (S.cart[id] || 0) + d);
  if (n > x.stock) return toast("📦", t(`Only ${x.stock} left in stock.`, `باقي ${x.stock} فقط في المخزون.`));
  S.cart[id] = n; persistCart(); refreshKeep();
  if (first && d > 0) toast("🛒", t(`${L(x)} added to your cart.`, `أضيف ${L(x)} إلى سلتك.`));
}
function openCart() { S.drawer = "cart"; drawCart(); }
function closeCart() { S.drawer = null; closeModal(); }
function goCart(bid) { location.hash = "#/p/" + bid; setTimeout(openCart, 60); }
function drawCart() {
  const p = biz(S.cartFor); if (!p || !S.drawer) return; const T = cartTotals(p), co = S.drawer === "checkout";
  const row = l => { const x = p.products.find(y => y.id === l.id); return `<div class="crow">${x.photos && x.photos[0] ? `<img src="${x.photos[0]}" alt="">` : `<span class="cic">${x.icon}</span>`}<div style="flex:1"><b>${esc(L(l))}</b><div class="note">${l.off ? `<s>${aed(l.price)}</s> <b class="sale">${aed(l.price - l.off)}</b>` : aed(l.price)}</div></div>
    <div class="pstep sm"><button onclick="qty('${l.id}',-1)" aria-label="${t("One less", "أقل")}">${ic(l.q === 1 ? "trash" : "minus")}</button><b>${l.q}</b><button onclick="qty('${l.id}',1)" aria-label="${t("One more", "أكثر")}">${ic("plus")}</button></div></div>`; };
  const totals = `<div class="ctot">${T.disc ? `<div><span>${t("Before discount", "قبل الخصم")}</span><s>${aed(T.sub)}</s></div><div class="sale"><span>${t("Discount", "الخصم")}</span><b>-${aed(T.disc)}</b></div>` : ""}<div class="big"><span>${t("Total", "المجموع")}</span><b>${aed(T.total)}</b></div></div>`;
  $("layer").innerHTML = `<div class="drawerbg" onclick="if(event.target===this)closeCart()"><aside class="drawer" role="dialog" aria-modal="true" aria-label="${co ? t("Checkout", "إتمام الطلب") : t("Your cart", "سلتك")}">
    <div class="dhead">${co ? `<button class="iconbtn" onclick="S.drawer='cart';drawCart()" aria-label="${t("Back to cart", "رجوع للسلة")}">${ic("arrow", "flip")}</button>` : ic("cart")}<div><b>${co ? t("Checkout", "إتمام الطلب") : t("Your cart", "سلتك")}</b><small class="note">${esc(bname(p))}</small></div><button class="iconbtn" onclick="closeCart()" aria-label="${t("Close", "إغلاق")}">${ic("close")}</button></div>
    <div class="dsteps"><span class="${co ? "" : "on"}">1 · ${t("Cart", "السلة")}</span><span class="${co ? "on" : ""}">2 · ${t("Receive and send", "الاستلام والإرسال")}</span></div>
    <div class="dbody">${!T.lines.length ? `<div class="empty">${ic("cart", "big")}<p>${t("Your cart is empty.", "سلتك فاضية.")}</p><button class="btn" onclick="closeCart()">${t("Keep shopping", "كمّل التسوق")}</button></div>`
      : co ? orderForm(p, T) : T.lines.map(row).join("") + totals}</div>
    ${!co && T.lines.length ? `<div class="dfoot"><button class="btn big green w" onclick="goCheckout()">${t("Checkout", "إتمام الطلب")} · ${aed(T.total)}</button><button class="linkbtn" onclick="closeCart()">${t("Keep shopping", "كمّل التسوق")}</button></div>` : ""}</aside></div>`;
}
/* before checkout: if a product in the cart has a discount, show it big (like a shop's sale pop-up) */
function goCheckout() {
  if (me() && !isBuyer() && (me().biz || []).includes(S.cartFor)) return toast("👀", t("This is the buyer's view. Owners can't send orders to their own shop.", "هذا عرض المشتري. صاحب المشروع ما يقدر يرسل طلب لمتجره."));
  const p = biz(S.cartFor), T = cartTotals(p), best = T.lines.filter(l => l.off).sort((a, b) => b.off * b.q - a.off * a.q)[0];
  S.drawer = "checkout"; drawCart(); if (!best) return;
  const x = p.products.find(y => y.id === best.id), pct = x.discount.pct;
  $("layer").insertAdjacentHTML("beforeend", `<div class="discpop" onclick="if(event.target===this)this.remove()"><div class="dpcard" style="--c:${p.color || "#6B3E26"}"><button class="iconbtn dpx" onclick="this.closest('.discpop').remove()" aria-label="${t("Close", "إغلاق")}">${ic("close")}</button>
    <span class="dpkick">${t("Good news", "خبر حلو")}</span><div class="dpbig">${pct}%<small>${t("OFF", "خصم")}</small></div><p>${t(`${esc(L(x))} has a discount, and it is already in your total.`, `${esc(L(x))} عليه خصم، وهو محسوب في مجموعك.`)}</p>
    <div class="dpsave">${t("You save", "توفّر")} <b>${aed(T.disc)}</b></div>${x.discount.firstN ? `<small class="note">${t(`Only for the first ${x.discount.firstN} buyers.`, `لأول ${x.discount.firstN} مشترين فقط.`)}</small>` : ""}
    <button class="btn big w" onclick="this.closest('.discpop').remove()">${t("Continue to checkout", "كمّل الطلب")}</button></div></div>`);
}
function orderForm(p, T) {
  const u = isBuyer() ? me() : null, m = S.method || "", a = (u && u.addr) || {};
  const who = u ? `<div class="whobox">${avatar(u.photo, u.name, "sm")} ${t("Ordering as", "تطلب باسم")} <b>${esc(u.name)}</b> · ${esc(u.mobile)}</div>`
    : `<div class="two"><div><label>${t("Your name", "اسمك")}</label><input id="oName" autocomplete="name"></div><div><label>${t("Mobile", "الجوال")}</label><input id="oMobile" inputmode="tel" placeholder="05x xxx xxxx"></div></div>
      <p class="note" style="margin:4px 0 0">${ic("lock")} ${t("Your name, mobile and address go only to this business, to prepare and deliver your order.", "اسمك ورقمك وعنوانك تذهب لهذا المشروع فقط لتجهيز طلبك وتوصيله.")} <a href="#/login" onclick="S.staffReq=false;S.showRegister=false;closeCart()">${t("Have an account? Sign in", "عندك حساب؟ ادخل")}</a></p>`;
  const deliv = `<div class="mbox mdeliv" ${m === "delivery" ? "" : "hidden"}>${u && a.address ? `<div class="addrcard">${ic("pin")}<div><b>${t("Deliver to my saved address", "التوصيل لعنواني المحفوظ")}</b><div class="note">${esc(t(a.emirate, (ZABAYEN.emirates.find(e => e[0] === a.emirate) || [a.emirate, a.emirate])[1]))} · ${esc(a.area)} · ${esc(a.address)}</div></div><button class="linkbtn" onclick="editAddress()">${ic("edit")} ${t("Change", "تغيير")}</button></div>` : ""}
      <div class="two"><div><label>${t("How should the business contact you?", "كيف يتواصل معك صاحب المشروع؟")}</label><select id="oVia">${[["whatsapp", "WhatsApp", "واتساب"], ["call", "Phone call", "اتصال"], ["sms", "SMS", "رسالة نصية"]].map(([v, en, ar]) => `<option value="${v}" ${u && u.contact === v ? "selected" : ""}>${t(en, ar)}</option>`).join("")}</select></div>
      <div ${u && a.address ? "hidden" : ""}><label>${t("Emirate", "الإمارة")}</label><select id="oEm">${ZABAYEN.emirates.map(e => `<option value="${esc(e[0])}" ${a.emirate === e[0] ? "selected" : ""}>${esc(t(e[0], e[1]))}</option>`).join("")}</select></div></div>
      <div ${u && a.address ? "hidden" : ""}><label>${t("Area and full address (required)", "المنطقة والعنوان الكامل (إلزامي)")}</label><input id="oArea" value="${esc(a.area || "")}" placeholder="${t("Area, e.g. Madinat Zayed", "المنطقة، مثال: مدينة زايد")}"><textarea id="oAddr" rows="2" placeholder="${t("Villa or building, street, landmark", "الفيلا أو البناية، الشارع، علامة مميزة")}">${esc(a.address || "")}</textarea>
      ${u ? `<label class="check"><input type="checkbox" id="oKeep" checked> ${t("Save this as my address", "احفظه كعنواني")}</label>` : ""}</div></div>`;
  const pick = `<div class="mbox mpick" ${m === "pickup" ? "" : "hidden"}><div class="pickbox">📍 <b>${t("Pick up from", "الاستلام من")}:</b> ${esc(S.lang === "ar" ? p.addressAr : p.address)}</div>
      <label>${t("How do you want our location?", "كيف تبي نرسل لك موقعنا؟")}</label><select id="oLoc">${[["Open it in Google Maps now", "افتحه في خرائط Google الآن"], ["Open it in Apple Maps", "افتحه في خرائط Apple"], ["Send the location to my WhatsApp", "أرسلوا الموقع لواتسابي"], ["Call me with directions", "اتصلوا فيني ودلّوني"]].map(([en, ar]) => `<option value="${en}">${t(en, ar)}</option>`).join("")}</select></div>`;
  return `${who}<label>${t("How do you want to receive it?", "كيف تبي تستلم؟")}</label><div class="methods"><button class="${m === "delivery" ? "on" : ""}" data-m="delivery" onclick="setMethod('delivery')">${ic("truck")} ${t("Delivery", "توصيل")}</button><button class="${m === "pickup" ? "on" : ""}" data-m="pickup" onclick="setMethod('pickup')">${ic("user")} ${t("I will pick it up", "باستلمه بنفسي")}</button></div>
    ${deliv}${pick}<label>${t("Note (optional)", "ملاحظة (اختياري)")}</label><input id="oNote">
    <div class="ctot">${T.disc ? `<div><span>${t("Before discount", "قبل الخصم")}</span><s>${aed(T.sub)}</s></div><div class="sale"><span>${t("Discount", "الخصم")}</span><b>-${aed(T.disc)}</b></div>` : ""}<div class="big"><span>${t("Total", "المجموع")}</span><b>${aed(T.total)}</b></div></div>
    <button class="btn big green w" onclick="placeOrder('${p.id}')">${ic("check")} ${t("Send order", "إرسال الطلب")}</button>`;
}
function setMethod(m) { S.method = m; document.querySelectorAll(".methods button").forEach(b => b.classList.toggle("on", b.dataset.m === m)); const d = document.querySelector(".mdeliv"), k = document.querySelector(".mpick"); if (d) d.hidden = m !== "delivery"; if (k) k.hidden = m !== "pickup"; }
function editAddress() { S.returnTo = { hash: location.hash, drawer: S.drawer }; S.focusAddr = true; closeModal(); location.hash = "#/profile"; setTimeout(() => { const b = $("addrbox"); if (b) b.scrollIntoView({ behavior: "smooth", block: "center" }); }, 80); }
function placeOrder(bid) {
  const p = biz(bid), u = isBuyer() ? me() : null, v = id => (($(id) || {}).value || "").trim(), T = cartTotals(p);
  if (!T.lines.length) return toast("🛍️", t("Your cart is empty.", "سلتك فاضية."));
  const name = u ? u.name : v("oName"), mobile = u ? u.mobile : v("oMobile");
  if (!name || !mobile) return toast("👤", t("Write your name and mobile.", "اكتب اسمك وجوالك."));
  if (!S.method) return toast("🚚", t("Choose delivery or pickup.", "اختر توصيل أو استلام."));
  if (S.method === "delivery" && (!v("oArea") || !v("oAddr"))) return toast("📍", t("Delivery needs the area and full address.", "التوصيل يحتاج المنطقة والعنوان الكامل."));
  const short = T.lines.find(l => l.q > p.products.find(x => x.id === l.id).stock); if (short) return toast("📦", t(`Not enough ${L(short)} left.`, `الكمية المتبقية من ${L(short)} لا تكفي.`));
  const o = makeOrder(p, T.lines.map(l => ({ id: l.id, q: l.q })), { name, mobile, username: u ? u.username : "", method: S.method, contactVia: v("oVia") || (u && u.contact) || "whatsapp", emirate: v("oEm"), area: v("oArea"), address: v("oAddr"), locShare: v("oLoc"), note: v("oNote") });
  T.lines.forEach(l => { const x = p.products.find(y => y.id === l.id); x.stock = Math.max(0, x.stock - l.q); });
  if (u && S.method === "delivery" && ($("oKeep") || {}).checked) u.addr = { emirate: v("oEm"), area: v("oArea"), address: v("oAddr") };
  const loc = v("oLoc"); S.cart = {}; persistCart(); save(); S.justOrdered = o.code; S.drawer = null; closeModal();
  if (S.method === "pickup" && loc.startsWith("Open it in Google")) window.open(p.map, "_blank");
  if (S.method === "pickup" && loc.startsWith("Open it in Apple")) window.open("https://maps.apple.com/?q=" + encodeURIComponent(p.address), "_blank");
  location.hash = "#/order/" + o.code;
}
function orderAgain(code) {
  const o = DB.orders.find(x => x.code === code), p = biz(o.biz); if (!live(p)) return toast("⛔", t("This shop is closed now.", "هذا المتجر مغلق الآن."));
  S.cartFor = o.biz; S.cart = {}; o.items.forEach(x => { const y = p.products.find(z => z.id === x.id); if (y && y.available && y.stock) S.cart[x.id] = Math.min(x.q, y.stock); });
  persistCart(); S.method = o.method; S.view = "customer"; location.hash = "#/p/" + o.biz; setTimeout(openCart, 60);
  toast("🔁", t("Your last order is in the cart.", "طلبك السابق في السلة."));
}
/* buyer: cancel before the business confirms, or ask to return within 14 days */
function reasonModal(title, list, keys, extra, go) {
  modal(`<h2>${title}</h2><label>${t("Reason", "السبب")}</label><select id="rsn">${keys.map(k => `<option value="${k}">${esc(L(list[k]))}</option>`).join("")}</select>${extra || ""}
    <label>${t("Note (optional)", "ملاحظة (اختياري)")}</label><input id="rsnNote"><div class="row" style="margin-top:12px"><button class="btn" onclick="${go}">${t("Send", "إرسال")}</button><button class="btn ghost" onclick="closeModal()">${t("Back", "رجوع")}</button></div>`);
}
function cancelAsk(code, byBiz) { reasonModal(byBiz ? t("Cancel this order?", "إلغاء هذا الطلب؟") : t("Cancel my order?", "إلغاء طلبي؟"), CANCEL, byBiz ? ["sold_out", "area", "closed", "other"] : ["mistake", "elsewhere", "address", "change", "other"], `<p class="note">${byBiz ? t("The buyer sees the reason. Products go back to your stock.", "المشتري يرى السبب، والمنتجات ترجع للمخزون.") : t("You can cancel until the business confirms your order.", "تقدر تلغي لين يأكد صاحب المشروع طلبك.")}</p>`, `doCancel('${code}',${byBiz ? 1 : 0})`); }
function doCancel(code, byBiz) {
  const o = DB.orders.find(x => x.code === code), p = biz(o.biz); o.status = "cancelled"; o.cancelBy = byBiz ? "business" : "buyer"; o.cancelReason = $("rsn").value; o.cancelNote = $("rsnNote").value.trim().slice(0, 200);
  o.history.push({ status: "cancelled", at: iso(NOW()) }); o.items.forEach(l => { const x = p && p.products.find(y => y.id === l.id); if (x) x.stock += l.q; });
  save(); closeModal(); toast("✔", t("The order was cancelled.", "تم إلغاء الطلب.")); refreshKeep();
}
function returnAsk(code) { reasonModal(t("Return this order", "إرجاع هذا الطلب"), RETURNS, Object.keys(RETURNS), `<label>${t("How will it go back?", "كيف يرجع؟")}</label><select id="rsnHow"><option value="pickup">${t("The business picks it up from me", "صاحب المشروع يستلمه مني")}</option><option value="dropoff">${t("I will drop it off", "أنا أوصله")}</option></select>`, `doReturn('${code}')`); }
function doReturn(code) {
  const o = DB.orders.find(x => x.code === code); o.status = "return_req"; o.returnReason = $("rsn").value; o.returnHow = $("rsnHow").value; o.returnNote = $("rsnNote").value.trim().slice(0, 200);
  o.history.push({ status: "return_req", at: iso(NOW()) }); save(); closeModal(); toast("↩️", t("Return request sent. The business will contact you.", "تم إرسال طلب الإرجاع، وبيتواصل معك صاحب المشروع.")); refreshKeep();
}
function returnDecide(code, ok) {
  const o = DB.orders.find(x => x.code === code); if (ok) { o.status = "returned"; o.history.push({ status: "returned", at: iso(NOW()) }); o.returnNote = o.returnNote || t("Return accepted by the business.", "قبل صاحب المشروع الإرجاع."); }
  else { o.status = "done"; o.history.push({ status: "done", at: iso(NOW()) }); o.returnNote = ""; o.returnRefused = true; }
  save(); toast("✔", ok ? t("Return accepted. Remember to send the money back.", "تم قبول الإرجاع. لا تنسَ إرجاع المبلغ.") : t("Return refused. Please call the buyer to explain.", "تم رفض الإرجاع. اتصل بالمشتري ووضّح له.")); render();
}
function deleteMyData() {
  const u = me(); if (!u || role() !== "buyer") return;
  if (!confirm(t("Delete your account and your details? Your favourites and cart are removed, and your past orders keep only the items and totals, without your name, mobile or address. This cannot be undone.", "حذف حسابك وبياناتك؟ تُحذف مفضلتك وسلتك، وتبقى طلباتك السابقة بالمنتجات والمبالغ فقط بدون اسمك أو رقمك أو عنوانك. لا يمكن التراجع."))) return;
  DB.saves = DB.saves.filter(s => s.user !== u.username); DB.favs = DB.favs.filter(s => s.user !== u.username); delete DB.carts[u.username];
  DB.orders.forEach(o => { if (o.username === u.username) Object.assign(o, { username: "", name: t("Deleted buyer", "مشتري محذوف"), mobile: "", area: "", address: "", note: "" }); });
  DB.users = DB.users.filter(x => x.username !== u.username); save();
  logout(); toast("🗑️", t("Your account and details were deleted.", "تم حذف حسابك وبياناتك."));
}
function saveProfile() {
  const u = me(), v = id => (($(id) || {}).value || "").trim(), r = role();
  if ($("bpName") && !v("bpName")) { $("bpName").focus(); return toast("🧺", t("The business name is required.", "اسم المشروع مطلوب.")); }
  if (v("bpEmail") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("bpEmail"))) return toast("✉️", t("Check the email address.", "تأكد من البريد الإلكتروني."));
  u.name = v("pfName") || u.name; u.mobile = v("pfMobile");
  if ($("pfDob")) { u.dob = v("pfDob"); u.dobOk = $("pfDobOk").checked; u.contact = v("pfContact"); }
  if ($("pfPos")) u.position = v("pfPos");
  if ($("pfAddr")) u.addr = v("pfAddr") ? { emirate: v("pfEm"), area: v("pfArea"), address: v("pfAddr") } : null;
  if ($("bpName")) { const p = myBiz(); if (S.lang === "ar") p.ar = v("bpName"); else p.en = v("bpName"); if (!p.ar) p.ar = p.en;
    p.whatsapp = v("bpMobile") ? "971" + v("bpMobile").replace(/\D/g, "").replace(/^971/, "").replace(/^0/, "") : ""; p.email = v("bpEmail"); }
  save(); S.focusAddr = false;
  if (S.returnTo) { const back = S.returnTo; S.returnTo = null; location.hash = back.hash; setTimeout(() => { if (back.drawer) { S.drawer = back.drawer; drawCart(); } toast("✔", t("Saved. You are back where you were.", "تم الحفظ، ورجعناك لمكانك.")); }, 60); return; }
  toast("✔", t("Saved.", "تم الحفظ.")); render();
}
/* closing a business: the shop is hidden straight away, open orders are finished, and the Zabayen team confirms within 7 days */
function closeBizAsk() {
  const p = myBiz(), open = DB.orders.filter(o => o.biz === p.id && ["sent", "confirmed", "ready", "return_req"].includes(o.status)).length;
  modal(`<div class="how"><span class="hic">${ic("ban", "big")}</span><h2>${t("Close my business account", "إغلاق حساب مشروعي")}</h2>
    <ul class="howlist"><li><span>${ic("eye")}</span>${t("Your shop is hidden from buyers straight away.", "يختفي متجرك عن المشترين فوراً.")}</li><li><span>${ic("receipt")}</span>${open ? t(`You still have ${open} open orders. Please finish or cancel them.`, `عندك ${open} طلبات مفتوحة، أنهِها أو ألغِها.`) : t("You have no open orders.", "ما عندك طلبات مفتوحة.")}</li>
    <li><span>${ic("shield")}</span>${t("The Zabayen team checks there is nothing left (orders, returns, payments) and closes it within 7 days. Your products, photos and customer list are then deleted.", "يتأكد فريق زباين أنه ما في شي باقي (طلبات أو مرتجعات أو مدفوعات) ويغلق الحساب خلال ٧ أيام، ثم تُحذف منتجاتك وصورك وقائمة زبائنك.")}</li>
    <li><span>${ic("undo")}</span>${t("Changed your mind? Keep it open any time before then.", "غيّرت رأيك؟ تقدر تبقيه مفتوحاً قبل ذلك في أي وقت.")}</li></ul>
    <label>${t("Why are you closing? (optional)", "ليش تبي تغلق؟ (اختياري)")}</label><select id="clR"><option>${t("Stopping the business", "بوقف المشروع")}</option><option>${t("Taking a long break", "إجازة طويلة")}</option><option>${t("Moving to another platform", "بنتقل لمنصة ثانية")}</option><option>${t("Other", "سبب آخر")}</option></select>
    <div class="row"><button class="btn" style="background:#b23b2e" onclick="closeBizSend()">${t("Send closing request", "أرسل طلب الإغلاق")}</button><button class="btn ghost" onclick="closeModal()">${t("Back", "رجوع")}</button></div>
    <p class="note">${t("Only want a break? Hide your products from My business instead.", "تبي إجازة بس؟ أخفِ منتجاتك من صفحة مشروعي بدل الإغلاق.")}</p></div>`);
}
function closeBizSend() { const p = myBiz(); p.closing = { at: iso(NOW()), by: me().username, reason: $("clR").value }; p.paused = true; save(); closeModal(); toast("📨", t("Request sent. Your shop is hidden now.", "تم إرسال الطلب، ومتجرك مخفي الآن.")); render(); }
function closeBizCancel() { const p = myBiz(); delete p.closing; p.paused = false; save(); toast("✔", t("Your business stays open.", "مشروعك باقٍ مفتوحاً.")); render(); }
function leaveBiz() {
  const u = me(), p = myBiz(); if (!confirm(t(`Stop managing ${bname(p)}? The owner can give you access again.`, `التوقف عن إدارة ${bname(p)}؟ صاحب المشروع يقدر يعطيك الصلاحية مرة ثانية.`))) return;
  u.biz = (u.biz || []).filter(x => x !== p.id); if (!u.biz.length) u.status = "disabled"; save(); logout(); toast("✔", t("You no longer manage this business.", "لم تعد تدير هذا المشروع."));
}

/* ---------- business owner and manager ---------- */
function bars(data, color, fmt) {
  const max = Math.max(1, ...data.map(d => d[1])), w = 640, h = 190, bw = w / data.length;
  return `<svg class="chart" viewBox="0 -18 ${w} ${h + 52}" role="img">${data.map(([l, v], i) => { const bh = v / max * h; return `<rect x="${i * bw + 4}" y="${h - bh}" width="${bw - 8}" height="${bh}" rx="4" fill="${color}"><title>${esc(l)}: ${v}</title></rect>${v ? `<text x="${i * bw + bw / 2}" y="${h - bh - 4}" text-anchor="middle" class="cv">${fmt ? fmt(v) : v}</text>` : ""}<text x="${i * bw + bw / 2}" y="${h + 18}" text-anchor="middle" class="cl">${esc(l)}</text>`; }).join("")}</svg>`;
}
function series(list, field, period, valFn) {
  const n = new Date(), out = [];
  const N = { day: 14, week: 12, month: 12, year: 3 }[period];
  for (let i = N - 1; i >= 0; i--) {
    let a, b, lab;
    if (period === "day") { a = new Date(n.getFullYear(), n.getMonth(), n.getDate() - i); b = new Date(a.getTime() + DAY); lab = a.getDate() + "/" + (a.getMonth() + 1); }
    else if (period === "week") { b = new Date(n.getTime() - i * 7 * DAY); a = new Date(b.getTime() - 7 * DAY); lab = t("w", "أ") + (N - i); }
    else if (period === "month") { a = new Date(n.getFullYear(), n.getMonth() - i, 1); b = new Date(n.getFullYear(), n.getMonth() - i + 1, 1); lab = a.toLocaleDateString(S.lang === "ar" ? "ar-AE" : "en-GB", { month: "short" }); }
    else { a = new Date(n.getFullYear() - i, 0, 1); b = new Date(n.getFullYear() - i + 1, 0, 1); lab = String(a.getFullYear()); }
    const inr = list.filter(x => { const d = new Date(x[field]); return d >= a && d < b; });
    out.push([lab, valFn ? valFn(inr) : inr.length]);
  }
  return out;
}
VIEWS.biz = function () {
  const u = me(); if (!u || !["owner", "manager"].includes(role())) return VIEWS.login();
  const p = myBiz(); if (!p) return `<div class="card"><p>${t("No business linked to this account yet.", "لا يوجد مشروع مرتبط بهذا الحساب بعد.")}</p></div>`;
  const O = DB.orders.filter(o => o.biz === p.id), done = O.filter(o => o.status === "done"), cs = customers(p.id), tab = S.tab;
  const open = O.filter(o => ["sent", "confirmed", "ready", "return_req"].includes(o.status)), gifts = giftList(p).filter(g => ["eligible", "to_send", "returned"].includes(g.status)).length;
  const switcher = (u.biz || []).length > 1 ? `<select class="bizswitch" onchange="S.bizSel=this.value;render()">${u.biz.map(id => `<option value="${id}" ${id === p.id ? "selected" : ""}>${esc(bname(biz(id)))}</option>`).join("")}</select>` : "";
  const tile = (i, v, en, ar, go, cls) => `<button class="otile ${cls || ""}" onclick="${go}">${ic(i)}<b>${v}</b><span>${t(en, ar)}</span></button>`;
  const tabs = [["orders", "receipt", "Orders", "الطلبات", open.length], ["products", "bag", "Products", "المنتجات", p.products.length], ["shop", "edit", "Shop details", "تفاصيل المتجر"], ["qr", "qr", "My QR cards", "بطاقاتي QR"], ["events", "calendar", "Festivals and events", "المهرجانات والفعاليات"]].concat(role() === "owner" ? [["team", "users", "Who can manage", "من يدير الحساب"]] : []);
  let body = "";
  if (tab === "orders") body = open.length ? open.slice().reverse().map(o => orderItem(o, `<div class="row" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">${o.status === "sent" ? `<button class="btn sm" onclick="advance('${o.code}','confirmed')">${ic("check")} ${t("Confirm", "تأكيد")}</button>` : ""}${o.status === "confirmed" ? `<button class="btn sm sand" onclick="advance('${o.code}','ready')">${ic("truck")} ${t("Ready / on the way", "جاهز / في الطريق")}</button>` : ""}${o.status === "ready" ? `<button class="btn sm green" onclick="advance('${o.code}','done')">${ic("check")} ${t("Delivered", "تم التسليم")}</button>` : ""}
      ${["sent", "confirmed"].includes(o.status) ? `<button class="btn sm ghost" onclick="cancelAsk('${o.code}',1)">${ic("ban")} ${t("Cancel", "إلغاء")}</button>` : ""}${o.status === "return_req" ? `<button class="btn sm green" onclick="returnDecide('${o.code}',1)">${ic("undo")} ${t("Accept return", "قبول الإرجاع")}</button><button class="btn sm ghost" onclick="returnDecide('${o.code}',0)">${t("Refuse", "رفض")}</button>` : ""}
      ${o.mobile ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/971${esc(o.mobile.replace(/^0/, ""))}?text=${encodeURIComponent(statusMsg(o, p))}">${ic("chat")} ${t("Tell the buyer", "بلّغ المشتري")}</a>` : ""}</div>`, true)).join("") : `<div class="empty">${ic("receipt", "big")}<p>${t("No open orders right now.", "لا توجد طلبات مفتوحة الآن.")}</p></div>`;
  if (tab === "products") body = `<div class="pgrid">${p.products.map(x => `<article class="pcard edit ${x.available ? "" : "off"}" style="--c:${p.color}"><div class="pimgbox">${x.photos && x.photos[0] ? `<img src="${x.photos[0]}" alt="">` : `<span class="pemoji">${x.icon}</span>`}${x.discount && x.discount.pct ? `<span class="pdisc">-${x.discount.pct}%</span>` : ""}</div>
      <div class="pinfo"><b>${esc(L(x))}</b><div class="pprice"><b>${aed(x.price)}</b></div><label class="mini">${t("Quantity in stock", "الكمية في المخزون")}</label>
      <div class="pstep sm ${x.stock <= 3 ? "low" : ""}"><button onclick="setStock('${x.id}',-1)" aria-label="${t("One less", "أقل")}">${ic("minus")}</button><input type="number" min="0" value="${x.stock}" onchange="setStock('${x.id}',0,this.value)" aria-label="${t("Quantity in stock", "الكمية في المخزون")}"><button onclick="setStock('${x.id}',1)" aria-label="${t("One more", "أكثر")}">${ic("plus")}</button></div>
      ${x.stock === 0 ? `<small class="sale">${t("Sold out: buyers can't order it", "نفد: المشترون ما يقدرون يطلبونه")}</small>` : x.stock <= 3 ? `<small class="sale">${t("Low stock", "الكمية قليلة")}</small>` : ""}
      <button class="btn sm w" onclick="editProduct('${x.id}')">${ic("edit")} ${t("Edit details and photos", "عدّل التفاصيل والصور")}</button><button class="btn sm ghost w" onclick="toggleProduct('${x.id}')">${x.available ? "✅ " + t("Shown to buyers", "ظاهر للمشترين") : "⛔ " + t("Hidden", "مخفي")}</button></div></article>`).join("")}</div>` + productForm();
  if (tab === "qr") body = qrCards(p);
  if (tab === "shop") body = shopForm(p);
  if (tab === "events") { const fs = DB.festivals.filter(f => f.apps.some(a => a.biz === p.id && a.status === "accepted")).sort((a, b) => b.start.localeCompare(a.start));
    const row = f => { const a = f.apps.find(x => x.biz === p.id), st = festState(f), ev = DB.events.filter(e => e.biz === p.id && e.fest === f.id);
      return `<a class="fevrow ${st}" href="#/f/${f.id}"><span class="fevdate"><b>${new Date(f.start).getDate()}</b><small>${new Date(f.start).toLocaleString(S.lang === "ar" ? "ar-AE" : "en-GB", { month: "short" })}</small></span><div style="flex:1"><b>${esc(t(f.en, f.ar))}</b><div class="note">${fRange(f)} · ${ic("pin")} ${esc(t(f.place, f.placeAr))}${a.where ? " · " + esc(a.where) : ""}</div>${ev.length ? `<div class="note">🎪 ${ev.map(e => esc(t(e.en, e.ar))).join(" · ")}</div>` : ""}</div><span class="pill">${st === "ended" ? t("You were here", "كنت هنا") : st === "on" ? t("You're there now", "أنت هناك الآن") : t("Coming up", "قادم")}</span></a>`; };
    const now = fs.filter(f => festState(f) !== "ended"), past = fs.filter(f => festState(f) === "ended");
    body = `<h3>${ic("calendar")} ${t("Where you are now and next", "وين أنت الآن والقادم")}</h3>${now.map(row).join("") || `<p class="note">-</p>`}
      <h3>${ic("check")} ${t("Where you were", "وين كنت")}</h3>${past.map(row).join("") || `<p class="note">-</p>`}
      <p class="note">${ic("calendar")} ${t("To join a festival or market, use the Festivals page.", "للانضمام لمهرجان أو سوق، استخدم صفحة المهرجانات.")}</p>`; }
  if (tab === "team") body = teamTab(p);
  return `${p.example ? exampleNote() : ""}${p.closing ? `<div class="warnbar">${ic("ban")} ${t("You asked to close this business. Your shop is hidden while the Zabayen team checks it.", "طلبت إغلاق هذا المشروع. متجرك مخفي بينما يراجعه فريق زباين.")} <button class="linkbtn" onclick="closeBizCancel()">${t("Keep it open", "أبقِه مفتوحاً")}</button></div>` : ""}
    <section class="bizhero" style="--c:${p.color || "#6B3E26"}"><span class="bpattern"></span><div class="shopid">${bizLogo(p, "xl")}<div><span class="hkick">${greet()}, ${esc(u.name.split(" ")[0])}</span><h1>${esc(bname(p))}</h1>
      <span class="smeta">${role() === "manager" ? "🤝 " + t("You manage this account", "أنت تدير هذا الحساب") : "🧺 " + t("Your business", "مشروعك")} · ${p.closing ? "⏳ " + t("Closing", "قيد الإغلاق") : p.approved ? "✅ " + t("Visible to buyers", "ظاهر للمشترين") : "⏳ " + t("Waiting for approval", "بانتظار الموافقة")}</span></div>${switcher}</div>
      <div class="links"><a class="btn sm light" href="#/p/${p.id}" onclick="S.view='owner'">${ic("eye")} ${t("See my shop", "شوف متجري")}</a><button class="btn sm light" onclick="S.tab='qr';render()">${ic("qr")} ${t("QR cards", "بطاقات QR")}</button><a class="btn sm light" href="#/reports">${ic("chart")} ${t("Reports", "التقارير")}</a>${!p.logo ? `<label class="btn sm light">${ic("image")} ${t("Add logo", "أضف شعار")}<input type="file" accept="image/*" hidden onchange="setPic(this,'logo')"></label>` : ""}</div></section>
    <div class="otiles">${tile("receipt", open.length, "open orders", "طلبات مفتوحة", "S.tab='orders';render()", open.length ? "hot" : "")}${tile("heart", DB.saves.filter(s => s.biz === p.id).length, "buyers saved you", "مشتري حفظوك", "S.rtab='saves';location.hash='#/reports'")}${tile("repeat", cs.filter(c => c.orders > 1).length, "came back", "رجعوا يطلبون", "S.ctab='repeat';location.hash='#/customers'")}${tile("gift", gifts, "gifts to handle", "هدايا تحتاج متابعة", "S.ctab='gifts';location.hash='#/customers'", gifts ? "hot" : "")}${tile("chart", aed(done.reduce((a, o) => a + o.total, 0)), "delivered sales", "مبيعات مسلّمة", "S.rtab='sales';location.hash='#/reports'")}</div>
    <div class="tabs">${tabs.map(([k, i, en, ar, n]) => `<button class="tab ${tab === k ? "on" : ""}" onclick="S.tab='${k}';render()">${ic(i)} ${t(en, ar)}${n ? ` <span class="pill">${n}</span>` : ""}</button>`).join("")}</div><div class="card">${body}</div>`;
};
/* v8: one set of product fields, used to add a product and to edit one */
function prodFields(pre, x) {
  x = x || {}; const d = x.discount, mode = !d ? "no" : d.firstN ? "first" : "all";
  return `<div class="two"><div><label>${t("Name", "الاسم")}</label><input id="${pre}En" value="${esc(x.en || "")}"></div><div><label>${t("Name in Arabic (optional)", "الاسم بالعربي (اختياري)")}</label><input id="${pre}Ar" dir="rtl" value="${esc(x.ar && x.ar !== x.en ? x.ar : "")}"></div>
    <div><label>${t("Price (AED)", "السعر (درهم)")}</label><input id="${pre}Price" type="number" min="1" value="${x.price || ""}"></div><div><label>${t("Quantity in stock", "الكمية في المخزون")}</label><input id="${pre}Qty" type="number" min="0" value="${x.stock != null ? x.stock : 10}"></div>
    <div><label>📷 ${t("Photos (up to 5)", "الصور (حتى 5)")}</label><input id="${pre}Ph" type="file" accept="image/*" multiple onchange="pickPhotos(this,'${pre}')"><div id="${pre}Prev" class="thumbs"></div></div><div><label>${t("Description (optional)", "الوصف (اختياري)")}</label><input id="${pre}Desc" value="${esc(x.desc || "")}"></div></div>
    <label>${t("Is there a discount?", "هل يوجد خصم؟")}</label><div class="two"><div><select id="${pre}Disc" onchange="discShow('${pre}')"><option value="no" ${mode === "no" ? "selected" : ""}>${t("No discount", "لا يوجد خصم")}</option><option value="all" ${mode === "all" ? "selected" : ""}>${t("Yes, % off for everyone", "نعم، نسبة خصم للجميع")}</option><option value="first" ${mode === "first" ? "selected" : ""}>${t("Yes, % off for the first buyers only", "نعم، خصم لأول المشترين فقط")}</option></select></div>
    <div id="${pre}DiscBox" class="two" style="display:${mode === "no" ? "none" : "grid"};gap:0 10px"><div><label style="margin-top:0">%</label><input id="${pre}Pct" type="number" min="1" max="90" value="${d ? d.pct : 10}"></div><div id="${pre}NBox" style="display:${mode === "first" ? "block" : "none"}"><label style="margin-top:0">${t("First how many buyers?", "لأول كم مشتري؟")}</label><input id="${pre}N" type="number" min="1" value="${d && d.firstN ? d.firstN : 10}"></div></div></div>`;
}
function discShow(pre) { const m = $(pre + "Disc").value; $(pre + "DiscBox").style.display = m === "no" ? "none" : "grid"; $(pre + "NBox").style.display = m === "first" ? "block" : "none"; }
function productForm() {
  return `<div class="card sub"><h3>${ic("plus")} ${t("Add a product", "أضف منتجاً")}</h3>${prodFields("np")}
    <button class="btn" style="margin-top:10px" onclick="addProduct()">${t("Add product", "إضافة المنتج")}</button></div>`;
}
function setStock(id, d, val) { const x = myBiz().products.find(y => y.id === id); x.stock = Math.max(0, val != null ? Math.round(+val || 0) : x.stock + d); save(); refreshKeep(); }

/* social media links editor (join form and Shop details) */
function socEditor(list) {
  return `<label>${t("Social media and website (optional, add as many as you have)", "حسابات التواصل والموقع (اختياري، أضف كل حساباتك)")}</label><div id="socrows" class="socrows">${list.map(socRow).join("")}</div>
    <button type="button" class="btn sm ghost" onclick="addSocRow()">${ic("plus")} ${t("Add another link", "أضف رابطاً آخر")}</button>`;
}
function socRow(x) {
  return `<div class="socrow"><select class="soct">${Object.entries(SOCIAL).map(([k, v]) => `<option value="${k}" ${x.type === k ? "selected" : ""}>${t(v[0], v[1])}</option>`).join("")}</select><input class="socu" value="${esc(x.url ? (SOCIAL_BASE[x.type] ? socialLabel(x) : x.url) : "")}" placeholder="${t("@name or full link", "@الاسم أو الرابط كاملاً")}" autocapitalize="none" dir="ltr"><button type="button" class="iconbtn" onclick="this.parentNode.remove()" aria-label="${t("Remove", "حذف")}">${ic("close")}</button></div>`;
}
function addSocRow() { const d = document.createElement("div"); d.innerHTML = socRow({ type: "tiktok", url: "" }); $("socrows").appendChild(d.firstElementChild); }
function readSoc() { return [...document.querySelectorAll("#socrows .socrow")].map(r => { const type = r.querySelector(".soct").value; return { type, url: socialUrl(type, r.querySelector(".socu").value) }; }).filter(x => x.url).slice(0, 12); }
function shopForm(p) {
  const list = socials(p).length ? socials(p) : [{ type: "instagram", url: "" }];
  return `<div class="two"><div><label>${t("WhatsApp number", "رقم الواتساب")}</label><input id="sdWa" inputmode="tel" value="${esc(p.whatsapp.replace(/^971/, "0"))}"></div><div><label>${t("Shop address or pickup point", "عنوان المتجر أو نقطة الاستلام")}</label><input id="sdAddr" value="${esc(p.address)}"></div></div>
    <label>${t("About your business", "عن مشروعك")}</label><textarea id="sdStory" rows="2">${esc(story(p))}</textarea>
    ${socEditor(list)}
    <button class="btn" style="margin-top:12px" onclick="saveShop()">${t("Save shop details", "حفظ تفاصيل المتجر")}</button>`;
}
function saveShop() {
  const p = myBiz(), v = id => (($(id) || {}).value || "").trim();
  if (v("sdWa")) p.whatsapp = "971" + v("sdWa").replace(/\D/g, "").replace(/^971/, "").replace(/^0/, "");
  if (v("sdAddr")) { if (p.address !== v("sdAddr")) { p.address = v("sdAddr"); p.addressAr = v("sdAddr"); p.map = "https://maps.google.com/?q=" + encodeURIComponent(v("sdAddr")); } }
  if (S.lang === "ar") p.storyAr = v("sdStory"); else p.storyEn = v("sdStory");
  p.socials = readSoc(); delete p.instagram;
  save(); toast("✔", t("Shop details saved. Buyers see your links on your shop.", "تم حفظ تفاصيل المتجر. يرى المشترون روابطك في متجرك.")); render();
}
const PH = { np: [], ep: [] };
function phPrev(pre) { const b = $(pre + "Prev"); if (b) b.innerHTML = PH[pre].map((src, i) => `<span class="thumbx"><img src="${src}" alt=""><button type="button" onclick="PH['${pre}'].splice(${i},1);phPrev('${pre}')" aria-label="${t("Remove photo", "احذف الصورة")}">✕</button></span>`).join(""); }
async function pickPhotos(inp, pre) {
  pre = pre || "np"; const room = 5 - PH[pre].length, files = [...inp.files];
  for (const f of files.slice(0, Math.max(0, room))) { try { PH[pre].push(await compress(f)); } catch (e) {} }
  if (files.length > room) toast("📷", t("A product can have up to 5 photos.", "المنتج يقدر ياخذ حتى 5 صور."));
  inp.value = ""; phPrev(pre);
}
function readProd(pre) {
  const v = id => (($(pre + id) || {}).value || "").trim(), d = v("Disc");
  return { en: v("En"), ar: v("Ar") || v("En"), price: +v("Price"), stock: Math.max(0, Math.round(+v("Qty") || 0)), desc: v("Desc"),
    discount: d === "no" ? null : { pct: Math.min(90, +v("Pct") || 10), firstN: d === "first" ? Math.max(1, +v("N") || 10) : 0, used: 0 } };
}
function addProduct() {
  const p = myBiz(), f = readProd("np");
  if (!f.en || !f.price) return toast("🛍️", t("Write the name and price.", "اكتب الاسم والسعر."));
  p.products.push(Object.assign({ id: p.id + "-" + Date.now(), icon: cat(p.cat).icon, photos: PH.np, available: true }, f));
  PH.np = []; save(); toast("✔", t("Product added to your shop.", "تمت إضافة المنتج لمتجرك.")); render();
}
function editProduct(id) {
  const x = myBiz().products.find(y => y.id === id); PH.ep = (x.photos || []).slice();
  modal(`<h2>${ic("edit")} ${t("Edit product", "عدّل المنتج")}</h2>${prodFields("ep", x)}
    <p class="note">${t("Tap ✕ on a photo to remove it. The first photo is the one buyers see first.", "اضغط ✕ على الصورة لحذفها. الصورة الأولى هي اللي يشوفها المشتري أول.")}</p>
    <div class="row" style="margin-top:12px"><button class="btn" onclick="saveProduct('${id}')">${ic("check")} ${t("Save changes", "حفظ التعديلات")}</button><button class="btn ghost" onclick="closeModal()">${t("Back", "رجوع")}</button></div>`);
  phPrev("ep");
}
function saveProduct(id) {
  const x = myBiz().products.find(y => y.id === id), f = readProd("ep");
  if (!f.en || !f.price) return toast("🛍️", t("Write the name and price.", "اكتب الاسم والسعر."));
  const old = x.discount; if (f.discount && old && !!old.firstN === !!f.discount.firstN) f.discount.used = old.used || 0;
  Object.assign(x, f, { photos: PH.ep }); PH.ep = []; save(); closeModal(); toast("✔", t("Product updated. Buyers see the changes now.", "تم تحديث المنتج. المشترون يشوفون التعديلات الآن.")); render();
}
function toggleProduct(id) { const x = myBiz().products.find(y => y.id === id); x.available = !x.available; save(); render(); }
function advance(code, st) { const o = DB.orders.find(x => x.code === code); o.status = st; o.history.push({ status: st, at: iso(NOW()) }); save(); toast("✔", t("The buyer can see the new status.", "المشتري يرى الحالة الجديدة.")); render(); }
function addEvent() { const v = id => (($(id) || {}).value || "").trim(); if (!v("evT") || !v("evS")) return toast("🎪", t("Write what and when.", "اكتب ماذا ومتى."));
  const s = new Date(v("evS")); DB.events.push({ id: "ev" + Date.now(), biz: myBiz().id, fest: v("evF"), en: v("evT"), ar: v("evT"), where: v("evW"), whereAr: v("evW"), start: iso(s), end: iso(s.getTime() + (+v("evH") || 1) * 3600e3) }); save(); toast("🎪", t("Event added. Buyers see it on the festival page.", "أضيفت الفعالية وتظهر للمشترين في صفحة المهرجان.")); render(); }

/* v8: free order confirmations (no paid service): WhatsApp messages with the order, and alerts on this device while Zabayen is open */
function orderLines(o) { return o.items.map(x => `${L(x)} x ${x.q}`).join(", "); }
function statusMsg(o, p) { const s = ZABAYEN.status.concat(ZABAYEN.endings).find(z => z.id === o.status);
  return t(`Hello ${o.name}, your Zabayen order ${o.code} from ${bname(p)} is now: ${s ? s.en : o.status}. Track it: ${siteBase()}#/order/${o.code}`, `مرحباً ${o.name}، طلبك في زباين ${o.code} من ${bname(p)} حالته الآن: ${s ? s.ar : o.status}. تابعه: ${siteBase()}#/order/${o.code}`); }
function confirmBox(o, p) {
  const msg = t(`Hello, I placed order ${o.code} on Zabayen: ${orderLines(o)}. Total ${o.total} AED. ${o.method === "delivery" ? "Delivery" : "Pickup"}.`, `مرحباً، أرسلت طلب ${o.code} في زباين: ${orderLines(o)}. المجموع ${o.total} درهم. ${o.method === "delivery" ? "توصيل" : "استلام"}.`);
  return `<div class="confbox">${p.whatsapp ? `<a class="btn green w" target="_blank" rel="noopener" href="https://wa.me/${esc(p.whatsapp)}?text=${encodeURIComponent(msg)}">${ic("chat")} ${t("Send my order to the business on WhatsApp", "أرسل طلبي لصاحب المشروع على واتساب")}</a>` : ""}
    ${"Notification" in window && Notification.permission !== "granted" ? `<button class="btn ghost w" onclick="askAlerts()">${ic("bell")} ${t("Alert me on this device when the status changes", "نبّهني على هذا الجهاز لما تتغير الحالة")}</button>` : ""}
    <p class="note">${t("Free: no SMS or paid service. Alerts show while Zabayen is open on this device; you can always check My orders or Track order.", "مجاناً بدون رسائل SMS أو خدمة مدفوعة. التنبيه يظهر وزباين مفتوح على هذا الجهاز، وتقدر دائماً تشوف طلباتي أو تتبع الطلب.")}</p></div>`;
}
function askAlerts() { try { Notification.requestPermission().then(r => { toast(r === "granted" ? "🔔" : "🔕", r === "granted" ? t("Alerts are on for this device.", "التنبيهات شغالة على هذا الجهاز.") : t("Alerts are off. You can turn them on in your browser settings.", "التنبيهات مقفلة. تقدر تشغلها من إعدادات المتصفح.")); render(); }); } catch (e) {} }
function notify(title, body) { toast(title, body); try { if ("Notification" in window && Notification.permission === "granted" && document.hidden) new Notification(title, { body, icon: "assets/tab-v8-192.png" }); } catch (e) {} }
function checkAlerts() {
  const u = me(); if (!u) return; let seen; try { seen = JSON.parse(localStorage.getItem("dy_alerts") || "null"); } catch (e) { seen = null; }
  const now = {}, mine = DB.orders.filter(o => o.username === u.username), bizIds = u.biz || [];
  mine.forEach(o => now["o|" + o.code] = o.status);
  DB.orders.filter(o => bizIds.includes(o.biz)).forEach(o => now["b|" + o.code] = o.status);
  if (seen && seen.u === u.username) {
    mine.forEach(o => { const was = seen.s["o|" + o.code]; if (was && was !== o.status) { const st = ZABAYEN.status.concat(ZABAYEN.endings).find(z => z.id === o.status); notify("🔔 " + o.code, t(`Your order is now: ${st ? st.en : o.status}`, `طلبك الآن: ${st ? st.ar : o.status}`)); } });
    DB.orders.filter(o => bizIds.includes(o.biz) && !seen.s["b|" + o.code] && o.status === "sent").forEach(o => notify("🛍️ " + o.code, t(`New order from ${o.name}: ${o.total} AED`, `طلب جديد من ${o.name}: ${o.total} درهم`)));
  }
  try { localStorage.setItem("dy_alerts", JSON.stringify({ u: u.username, s: now })); } catch (e) {}
}
/* ---------- QR cards: print the cards, or only the QR codes ---------- */
function qrCards(p) {
  const pay = p.bank && p.bank.iban;
  return `<p class="note">${t("Your QR cards were made automatically when your business joined. Show them on your phone at the event, or print them for the table, bags and boxes.", "بطاقات QR الخاصة بك أُنشئت تلقائياً عند تسجيل مشروعك. اعرضها من جوالك في الفعالية أو اطبعها للطاولة والأكياس والعلب.")}</p>
    <div class="signs">${qrCard(p, "shop")}${pay ? qrCard(p, "pay") : ""}</div>
    ${pay ? "" : `<div class="card sub"><h3>${ic("receipt")} ${t("Add a payment QR card (optional)", "أضف بطاقة QR للدفع (اختياري)")}</h3><div class="two"><div><label>${t("Account name", "اسم الحساب")}</label><input id="bkN"></div><div><label>${t("Bank", "البنك")}</label><input id="bkB"></div></div><label>IBAN</label><input id="bkI" placeholder="AE.."><button class="btn" style="margin-top:10px" onclick="addBank()">${t("Make my payment card", "أنشئ بطاقة الدفع")}</button></div>`}
    <div class="row" style="margin-top:10px"><button class="btn green" onclick="printQR('cards')">${ic("print")} ${t("Print my cards", "اطبع بطاقاتي")}</button><button class="btn ghost" onclick="printQR('only')">${ic("qr")} ${t("Print QR codes only", "اطبع رموز QR فقط")}</button></div>`;
}
function qrCard(p, kind) {
  const pay = kind === "pay";
  return `<div class="sign qrcard"><img class="logo" src="assets/logo-full.png" alt="Zabayen"><h3>${esc(bname(p))}</h3><p><b>${pay ? t("Pay by bank transfer", "الدفع بالتحويل البنكي") : t("Scan to save us and order again", "امسح لتحفظنا وتطلب مرة ثانية")}</b><br>${pay ? esc(p.bank.bank + " · " + p.bank.name) : t("No app needed", "بدون تطبيق")}</p>
    <div class="qr">${qrSVG(pay ? `Pay to: ${p.bank.name}\nIBAN: ${p.bank.iban}\nBank: ${p.bank.bank}` : shopLink(p.id))}</div><small>${pay ? esc(p.bank.iban) : "zabayen · " + esc(p.id)}</small></div>`;
}
function printArea(html, cls) {
  let a = $("printarea"); if (!a) { a = document.createElement("div"); a.id = "printarea"; document.body.appendChild(a); }
  a.className = cls || ""; a.innerHTML = html; document.body.classList.add("printing");
  const done = () => { document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done); setTimeout(() => window.print(), 80);
}
function printQR(mode) {
  const p = myBiz(), list = [p.bank && p.bank.iban ? "pay" : null, "shop"].filter(Boolean).reverse();
  printArea(mode === "only" ? `<div class="qronly">${list.map(k => `<div class="qrbig">${qrSVG(k === "pay" ? `Pay to: ${p.bank.name}\nIBAN: ${p.bank.iban}\nBank: ${p.bank.bank}` : shopLink(p.id))}</div>`).join("")}</div>`
    : `<div class="signs">${list.map(k => qrCard(p, k)).join("")}</div>`, "pqr");
}

function addBank() { const v = id => (($(id) || {}).value || "").trim(); if (!v("bkI")) return toast("💳", t("Write the IBAN.", "اكتب رقم الآيبان.")); myBiz().bank = { name: v("bkN"), bank: v("bkB"), iban: v("bkI") }; save(); render(); }
function teamTab(p) {
  const mgrs = DB.users.filter(x => (x.biz || []).includes(p.id) && x.kind === "manager");
  return `<p class="note">${t("People who can run this business account for you, for example a family member or a team. You stay the owner.", "أشخاص يمكنهم إدارة حساب مشروعك نيابة عنك، مثل فرد من العائلة أو فريق. وتبقى أنت صاحب المشروع.")}</p>
    ${mgrs.map(x => `<div class="item" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">🤝 <b>${esc(x.name)}</b> <span class="note">@${esc(x.username)} · ${esc(x.position)} · ${x.status === "pending" ? "⏳ " + t("asked for access", "طلب الصلاحية") : x.status === "active" ? "✅ " + t("has access", "لديه صلاحية") : "⛔ " + t("stopped", "موقوف")}</span><span style="margin-inline-start:auto"></span>${x.status !== "active" ? `<button class="btn sm green" onclick="setStatus('${x.username}','active')">${ic("check")} ${t("Give access", "أعطه الصلاحية")}</button>` : `<button class="btn sm ghost" onclick="setStatus('${x.username}','disabled')">${t("Remove access", "إزالة الصلاحية")}</button>`}</div>`).join("") || `<p class="note">${t("Nobody else manages this account yet.", "لا أحد غيرك يدير هذا الحساب بعد.")}</p>`}
    ${addAccessForm("manager", p.id)}`;
}
function addAccessForm(kind, bid) {
  return `<div class="card sub"><h3>${ic("plus")} ${kind === "admin" ? t("Add an admin", "إضافة مشرف") : t("Give someone access to manage", "أعطِ شخصاً صلاحية الإدارة")}</h3><div class="two"><div><label>${t("Full name", "الاسم الكامل")}</label><input id="acN"></div><div><label>${t("Username", "اسم المستخدم")}</label><input id="acU" autocapitalize="none"></div>
    <div><label>${t("Temporary password", "كلمة مرور مؤقتة")}</label><input id="acP" value="Zabayen@${Math.floor(1000 + Math.random() * 9000)}"></div><div><label>${t("Relationship to the owner", "الصلة بصاحب المشروع")}</label><select id="acR">${RELS.map(([v, en, ar]) => `<option value="${en}">${t(en, ar)}</option>`).join("")}</select></div>
    ${kind === "manager" && !bid ? `<div><label>${t("Business", "المشروع")}</label><select id="acB">${DB.businesses.map(b => `<option value="${b.id}">${esc(bname(b))}</option>`).join("")}</select></div>` : ""}</div>
    <button class="btn" style="margin-top:10px" onclick="addAccess('${kind}','${bid || ""}')">${t("Create access", "إنشاء الصلاحية")}</button></div>`;
}
function addAccess(kind, bid) {
  const v = id => (($(id) || {}).value || "").trim(), un = v("acU").toLowerCase();
  if (!v("acN") || !/^[a-z0-9._-]{3,20}$/.test(un) || v("acP").length < 6) return toast("⚠️", t("Name, a username (3 to 20 letters) and a password of 6+ characters.", "الاسم واسم مستخدم (3 إلى 20 حرفاً) وكلمة مرور 6 أحرف أو أكثر."));
  if (DB.users.some(x => x.username === un)) return toast("⚠️", t("This username is taken.", "اسم المستخدم مستخدم."));
  DB.users.push({ name: v("acN"), username: un, hash: hashPw(un, v("acP")), kind, roles: [kind], biz: kind === "manager" ? [bid || v("acB")] : [], position: v("acR"), mobile: "", status: "active", createdAt: iso(NOW()), by: me().username });
  save(); modal(`<div class="welcome"><div class="wic">🔑</div><h2>${t("Access created", "تم إنشاء الصلاحية")}</h2><p>${t("Share these details privately:", "شارك هذه البيانات بشكل خاص:")}<br><b>${esc(un)}</b> / <b>${esc(v("acP"))}</b></p><button class="btn w" onclick="closeModal();render()">${t("OK", "حسناً")}</button></div>`);
}
function setStatus(un, st) { const u = DB.users.find(x => x.username === un); if (un === me().username) return toast("⚠️", t("You can't change your own access.", "لا يمكنك تغيير صلاحيتك.")); u.status = st; save(); render(); }

/* ---------- customers and the gift tracker (loyalty and birthday) ---------- */
const GIFT_ST = { eligible: tx("Eligible", "يستحق"), with_order: tx("Goes with the next order", "مع الطلب القادم"), to_send: tx("To be sent", "بانتظار الإرسال"), on_way: tx("On the way", "في الطريق"), received: tx("Received", "تم الاستلام"), returned: tx("Came back: not home", "رجعت: ما كان في البيت") };
const GIFT_HOW = { next_order: tx("With the next order", "مع الطلب القادم"), deliver: tx("Delivered to the home", "توصيل للبيت"), pickup: tx("Picks it up", "يستلمها بنفسه") };
function giftList(p) {
  const rec = DB.gifts.filter(g => g.biz === p.id), out = [];
  customers(p.id).forEach(c => {
    const earned = Math.floor(c.orders / p.loyalty.every), had = rec.filter(g => g.kind === "loyalty" && g.mobile === c.mobile).length;
    if (earned > had) out.push({ id: "", biz: p.id, kind: "loyalty", name: c.name, mobile: c.mobile, why: tx(`${c.orders} orders`, `${c.orders} طلبات`), status: "eligible", history: [] });
    const bd = daysToBirthday(c.dob);
    if (c.dob && bd <= 30 && !rec.some(g => g.kind === "birthday" && g.mobile === c.mobile && NOW() - new Date(g.history[0].at) < 60 * DAY))
      out.push({ id: "", biz: p.id, kind: "birthday", name: c.name, mobile: c.mobile, why: tx(`Birthday in ${bd} days`, `عيد الميلاد بعد ${bd} يوم`), status: "eligible", history: [] }); });
  return out.concat(rec.slice().reverse());
}
function giftCard(g, i) {
  const p = myBiz(), flow = g.how === "pickup" ? ["eligible", "to_send", "received"] : g.how === "next_order" ? ["eligible", "with_order", "on_way", "received"] : ["eligible", "to_send", "on_way", "received"];
  const at = Math.max(0, flow.indexOf(g.status === "returned" ? "on_way" : g.status));
  const msg = g.kind === "birthday" ? t(`Happy birthday from ${bname(p)}! 🎂 We have a small gift for you. How would you like to get it?`, `كل عام وأنت بخير من ${bname(p)}! 🎂 عندنا هدية صغيرة لك، كيف تحب تستلمها؟`) : t(`Thank you for your orders! 🎁 You earned ${L(p.loyalty.gift)}. How would you like to get it?`, `شكراً على طلباتك! 🎁 تستاهل ${L(p.loyalty.gift)}. كيف تحب تستلمها؟`);
  const wa = g.mobile ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/971${esc(g.mobile.replace(/^0/, ""))}?text=${encodeURIComponent(msg)}">${ic("chat")} ${t("Message", "راسله")}</a>` : "";
  const b = (fn, i2, en, ar, cls) => `<button class="btn sm ${cls || ""}" onclick="${fn}">${ic(i2)} ${t(en, ar)}</button>`;
  const next = g.status === "eligible" ? wa + b(`giftStart(${i})`, "gift", "Start: choose how", "ابدأ: اختر طريقة الاستلام", "green")
    : g.status === "with_order" ? b(`giftMove('${g.id}','on_way')`, "truck", "Sent with the order", "أُرسلت مع الطلب") + wa
    : g.status === "to_send" ? (g.how === "pickup" ? b(`giftMove('${g.id}','received')`, "check", "Handed over", "تم التسليم", "green") : b(`giftMove('${g.id}','on_way')`, "truck", "Out for delivery", "خرجت للتوصيل")) + wa
    : g.status === "on_way" ? b(`giftMove('${g.id}','received')`, "check", "Received", "تم الاستلام", "green") + b(`giftMove('${g.id}','returned')`, "undo", "Not home, came back", "ما كان موجود، رجعت", "ghost")
    : g.status === "returned" ? wa + b(`giftMove('${g.id}','on_way')`, "truck", "Try again", "حاول مرة ثانية") + b(`giftHow('${g.id}','pickup')`, "user", "Customer will pick it up", "الزبون بيستلمها بنفسه", "ghost") : "";
  const last = g.history[g.history.length - 1];
  return `<div class="gift ${g.status}"><div class="ghead"><span class="gic">${ic(g.kind === "birthday" ? "cake" : "gift")}</span><div style="flex:1"><b>${esc(g.name)}</b><div class="note">${g.kind === "birthday" ? t("Birthday gift", "هدية عيد ميلاد") : t("Loyalty gift", "هدية ولاء")} · ${esc(LX(g.why))}${g.how ? " · " + esc(L(GIFT_HOW[g.how])) : ""}</div></div><span class="gst">${esc(L(GIFT_ST[g.status]))}</span></div>
    <ol class="gflow">${flow.map((s, k) => `<li class="${k < at || (k === at && s === "received" && g.status === "received") ? "done" : k === at ? (g.status === "returned" ? "bad" : "now") : ""}">${esc(L(GIFT_ST[s]))}</li>`).join("")}</ol>
    ${g.note ? `<p class="note">${esc(LX(g.note))}</p>` : ""}${last ? `<small class="note">${t("Last update", "آخر تحديث")}: ${when(last.at)}</small>` : ""}<div class="row">${next}</div></div>`;
}
function giftOpen(i) {
  const g = giftList(myBiz())[i], p = myBiz(), gift = g.kind === "birthday" ? t("Birthday gift", "هدية عيد ميلاد") : L(p.loyalty.gift);
  const c = customers(p.id).find(x => x.mobile === g.mobile), addr = c && DB.orders.filter(o => o.biz === p.id && o.mobile === g.mobile && o.address).pop();
  const hist = g.history.map(h => `<li><b>${esc(L(GIFT_ST[h.status]))}</b><small>${fdate(h.at)} · ${ftime(h.at)}</small></li>`).join("");
  modal(`<div class="gdet"><div class="ghead"><span class="gic">${ic(g.kind === "birthday" ? "cake" : "gift")}</span><div style="flex:1"><b>${esc(g.name)}</b><div class="note">${esc(g.mobile || "")}</div></div><span class="gst ${g.status}">${esc(L(GIFT_ST[g.status]))}</span></div>
    <div class="odgrid"><div><small>${t("What", "ماذا")}</small><b>${esc(gift)}</b><span class="note">${esc(LX(g.why))}</span></div><div><small>${t("How and where", "الطريقة والمكان")}</small><b>${g.how ? esc(L(GIFT_HOW[g.how])) : t("Not chosen yet", "لم تُحدد بعد")}</b><span class="note">${g.how === "pickup" ? esc(S.lang === "ar" ? p.addressAr || "" : p.address || "") : addr ? esc([addr.area, addr.address].filter(Boolean).join(", ")) : ""}</span></div></div>
    ${g.history.length ? `<h3 class="mh">${ic("clock")} ${t("Steps so far", "الخطوات حتى الآن")}</h3><ul class="odhist">${hist}</ul>` : ""}
    ${giftCard(g, i).replace(/^[\s\S]*?<div class="row">/, '<div class="row">').replace(/<\/div>$/, "")}</div>`);
}
function giftStart(i) {
  const g = giftList(myBiz())[i]; S.giftNew = g;
  modal(`<h2>${ic("gift")} ${t("How will", "كيف بيستلم")} ${esc(g.name)} ${t("get the gift?", "الهدية؟")}</h2><p class="note">${t("Ask them first (WhatsApp or a call), then choose:", "اسأله أولاً (واتساب أو اتصال)، ثم اختر:")}</p>
    <div class="howpick">${Object.entries(GIFT_HOW).map(([k, v]) => `<button class="seg" onclick="giftCreate('${k}')">${ic(k === "pickup" ? "user" : k === "deliver" ? "truck" : "bag")} ${esc(L(v))}</button>`).join("")}</div>
    <label>${t("Note (optional)", "ملاحظة (اختياري)")}</label><input id="gNote" placeholder="${t("e.g. after 5 pm, call before coming", "مثال: بعد ٥ العصر، اتصل قبل الوصول")}">`);
}
function giftCreate(how) {
  const g = S.giftNew, st = how === "next_order" ? "with_order" : "to_send";
  DB.gifts.push({ id: "g" + Date.now(), biz: g.biz, kind: g.kind, name: g.name, mobile: g.mobile, why: g.why, status: st, how, history: [{ status: st, at: iso(NOW()) }], note: ($("gNote") || {}).value || "" });
  save(); closeModal(); toast("🎁", t("Gift added to the tracker.", "أضيفت الهدية للمتابعة.")); render();
}
function giftMove(id, st) { closeModal(); const g = DB.gifts.find(x => x.id === id); g.status = st; g.history.push({ status: st, at: iso(NOW()) }); if (st === "returned") g.note = tx("Nobody was home. The gift came back.", "ما كان أحد في البيت، ورجعت الهدية."); else if (st === "received") g.note = ""; save(); toast("✔", L(GIFT_ST[st])); render(); }
function giftHow(id, how) { closeModal(); const g = DB.gifts.find(x => x.id === id); g.how = how; g.status = "to_send"; g.history.push({ status: "to_send", at: iso(NOW()) }); g.note = tx("The customer will pick it up.", "الزبون بيستلمها بنفسه."); save(); render(); }
VIEWS.customers = function () {
  const u = me(); if (!u || !["owner", "manager"].includes(role())) return VIEWS.login();
  const p = myBiz(), cs = customers(p.id), f = S.ctab || "all", gift = L(p.loyalty.gift);
  const tabs = `<div class="tabs">${[["all", "users", "All", "الكل"], ["repeat", "repeat", "Came back", "رجعوا يطلبون"], ["loyal", "star", "Loyalty gift due", "يستحقون هدية الولاء"], ["birthday", "cake", "Birthday within 30 days", "عيد ميلاد خلال 30 يوم"], ["gifts", "gift", "Gift tracker", "متابعة الهدايا"]].map(([k, i, en, ar]) => `<button class="tab ${f === k ? "on" : ""}" onclick="S.ctab='${k}';render()">${ic(i)} ${t(en, ar)}</button>`).join("")}</div>`;
  const head = `<div class="card"><h1 class="ptitle">${ic("users")} ${t("Customers", "الزبائن")} · ${esc(bname(p))}</h1><p class="note">${t(`Loyalty: every ${p.loyalty.every} orders = ${gift}. Birthdays show only for registered buyers who agreed to share them.`, `الولاء: كل ${p.loyalty.every} طلبات = ${gift}. تظهر أعياد الميلاد فقط للمشترين المسجلين الذين وافقوا على مشاركتها.`)}</p>${tabs}`;
  if (f === "gifts") { const G = giftList(p).map((g, i) => [g, i]), gk = S.gkind || "all", gs = S.gst || "all";
    const grp = { todo: ["eligible", "to_send", "with_order", "returned"], way: ["on_way"], done: ["received"] };
    const list = G.filter(([g]) => (gk === "all" || g.kind === gk) && (gs === "all" || grp[gs].includes(g.status)));
    const cnt = k => G.filter(([g]) => grp[k].includes(g.status) && (gk === "all" || g.kind === gk)).length;
    const last = g => g.history.length ? g.history[g.history.length - 1].at : null;
    return head + `<div class="gtop"><div class="segbar sm">${[["all", "All gifts", "كل الهدايا"], ["loyalty", "Loyalty", "الولاء"], ["birthday", "Birthday", "عيد الميلاد"]].map(([k, en, ar]) => `<button class="${gk === k ? "on" : ""}" onclick="S.gkind='${k}';render()">${t(en, ar)}</button>`).join("")}</div>
      <div class="gstats">${[["all", "gift", "All", "الكل", G.filter(([g]) => gk === "all" || g.kind === gk).length], ["todo", "star", "Next steps", "خطوات قادمة", cnt("todo")], ["way", "truck", "On the way", "في الطريق", cnt("way")], ["done", "check", "Received", "تم الاستلام", cnt("done")]].map(([k, i, en, ar, n]) => `<button class="gstat ${gs === k ? "on" : ""} ${k}" onclick="S.gst='${k}';render()">${ic(i)}<b>${n}</b><span>${t(en, ar)}</span></button>`).join("")}</div></div>
      <div class="scroll"><table class="t gtable"><tr><th>${t("Customer", "الزبون")}</th><th>${t("Gift", "الهدية")}</th><th>${t("Why", "السبب")}</th><th>${t("How", "الطريقة")}</th><th>${t("Status", "الحالة")}</th><th>${t("Last update", "آخر تحديث")}</th></tr>
      ${list.map(([g, i]) => `<tr class="grow" tabindex="0" onclick="giftOpen(${i})" onkeydown="if(event.key==='Enter')giftOpen(${i})"><td><b>${esc(g.name)}</b></td><td>${ic(g.kind === "birthday" ? "cake" : "gift")} ${g.kind === "birthday" ? t("Birthday", "عيد ميلاد") : t("Loyalty", "ولاء")}</td><td>${esc(LX(g.why))}</td><td>${g.how ? esc(L(GIFT_HOW[g.how])) : "-"}</td><td><span class="gst ${g.status}">${esc(L(GIFT_ST[g.status]))}</span></td><td>${last(g) ? fdate(last(g)) : `<span class="note">${t("not started", "لم تبدأ")}</span>`}</td></tr>`).join("") || `<tr><td colspan="6" class="note">-</td></tr>`}</table></div>
      <p class="note">${t("Tap a row to see when it was, what was sent, where, and the next step.", "اضغط على أي صف لترى متى كانت، وماذا أُرسل، وإلى أين، والخطوة القادمة.")}</p></div>`; }
  const list = f === "repeat" ? cs.filter(c => c.orders > 1) : f === "birthday" ? cs.filter(c => daysToBirthday(c.dob) <= 30) : f === "loyal" ? cs.filter(c => c.orders >= p.loyalty.every) : cs;
  return head + `<div class="scroll"><table class="t"><tr><th>${t("Customer", "الزبون")}</th><th>${t("Orders", "الطلبات")}</th><th>${t("Spent", "المبلغ")}</th><th>${t("Last order", "آخر طلب")}</th><th>🎂</th><th>${t("Loyalty", "الولاء")}</th></tr>
    ${list.map(c => { const bd = daysToBirthday(c.dob), lp = c.orders % p.loyalty.every, due = c.orders >= p.loyalty.every && lp === 0;
      return `<tr><td><b>${esc(c.name)}</b>${c.registered ? " <span class='extag'>" + t("account", "حساب") + "</span>" : ""}<br><small class="note">${esc(c.mobile)}</small></td><td>${c.orders}</td><td>${aed(c.spent)}</td><td>${fdate(c.last)}</td><td>${c.dob ? (bd <= 30 ? `<b class="sale">${t(`in ${bd} days`, `بعد ${bd} يوم`)}</b>` : fdate(c.dob).replace(/ \d{4}$/, "")) : "-"}</td>
      <td><div class="lbar"><span style="width:${(due ? 1 : lp / p.loyalty.every) * 100}%"></span></div><small>${due ? `<a href="#/customers" onclick="S.ctab='gifts'">🎁 ${t("gift due", "تستحق هدية")}</a>` : `${lp}/${p.loyalty.every}`}</small></td></tr>`; }).join("")}</table></div></div>`;
};

/* ---------- reports, with Excel and PDF downloads in the business colours ---------- */
function donut(parts) {
  const tot = parts.reduce((a, x) => a + x[1], 0) || 1; let a0 = -Math.PI / 2;
  const arcs = parts.map(([l, v, c]) => { const a1 = a0 + v / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, p0 = [60 + 48 * Math.cos(a0), 60 + 48 * Math.sin(a0)], p1 = [60 + 48 * Math.cos(a1 - 1e-4), 60 + 48 * Math.sin(a1 - 1e-4)];
    const d = `M${p0[0].toFixed(2)} ${p0[1].toFixed(2)}A48 48 0 ${big} 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`; a0 = a1; return v ? `<path d="${d}" stroke="${c}" stroke-width="20" fill="none"><title>${esc(l)}: ${v}</title></path>` : ""; }).join("");
  return `<div class="donut"><svg viewBox="0 0 120 120">${arcs}<text x="60" y="66" text-anchor="middle" class="dv">${tot}</text></svg><ul>${parts.map(([l, v, c]) => `<li><i style="background:${c}"></i>${esc(l)} <b>${v}</b> <small>(${Math.round(v / tot * 100)}%)</small></li>`).join("")}</ul></div>`;
}
function repData(p) {
  const O = DB.orders.filter(o => o.biz === p.id), done = O.filter(o => o.status === "done"), cs = customers(p.id), top = {};
  done.forEach(o => o.items.forEach(x => { const k = L(x); top[k] = top[k] || { q: 0, v: 0 }; top[k].q += x.q; top[k].v += (x.price - x.off) * x.q; }));
  const via = {}; O.filter(o => o.via && o.status !== "cancelled").forEach(o => { via[o.via] = (via[o.via] || 0) + 1; });
  const sales = done.reduce((a, o) => a + o.total, 0);
  return { O, done, cs, top: Object.entries(top).sort((a, b) => b[1].v - a[1].v), via: Object.entries(via).map(([f, n]) => [fest(f), n]).filter(x => x[0]).sort((a, b) => b[1] - a[1]),
    sales, avg: done.length ? sales / done.length : 0, disc: done.reduce((a, o) => a + o.discount, 0), saves: DB.saves.filter(s => s.biz === p.id), back: cs.filter(c => c.orders > 1).length,
    cancelled: O.filter(o => o.status === "cancelled").length, returns: O.filter(o => ["return_req", "returned"].includes(o.status)).length, months: series(done, "createdAt", "month", l => Math.round(l.reduce((a, o) => a + o.total, 0))) };
}
VIEWS.reports = function () {
  const u = me(); if (!u || !["owner", "manager"].includes(role())) return VIEWS.login();
  const p = myBiz(), R = repData(p), per = S.period, rt = S.rtab || "sales", c = p.color || "#6B3E26";
  const per2 = `<div class="tabs sm">${[["day", "Day", "يومي"], ["week", "Week", "أسبوعي"], ["month", "Month", "شهري"], ["year", "Year", "سنوي"]].map(([k, en, ar]) => `<button class="tab ${per === k ? "on" : ""}" onclick="S.period='${k}';render()">${t(en, ar)}</button>`).join("")}</div>`;
  const kt = (i, v, en, ar) => `<div class="rk">${ic(i)}<b>${v}</b><span>${t(en, ar)}</span></div>`;
  const maxTop = Math.max(1, ...R.top.map(x => x[1].v)), maxVia = Math.max(1, ...R.via.map(x => x[1]));
  return `<section class="rephero" style="--c:${c}"><span class="bpattern"></span><div class="shopid">${bizLogo(p, "xl")}<div><span class="hkick">${t("Reports", "التقارير")}</span><h1>${esc(bname(p))}</h1><span class="smeta">${t("Updated", "آخر تحديث")} ${fdate(iso(NOW()))}</span></div></div>
      <div class="links"><button class="btn sm light" onclick="repExcel()">${ic("download")} ${t("Download Excel", "تحميل Excel")}</button><button class="btn sm light" onclick="repPDF()">${ic("file")} ${t("Download PDF", "تحميل PDF")}</button></div></section>
    <div class="rks">${kt("chart", aed(R.sales), "delivered sales", "مبيعات مسلّمة")}${kt("receipt", R.O.length, "orders", "طلبات")}${kt("bag", aed(R.avg), "average order", "متوسط الطلب")}${kt("heart", R.saves.length, "buyers saved you", "مشتري حفظوك")}${kt("repeat", R.cs.length ? Math.round(R.back / R.cs.length * 100) + "%" : "0%", "of buyers came back", "من المشترين رجعوا")}</div>
    <div class="tabs">${[["sales", "chart", "Sales", "المبيعات"], ["orders", "receipt", "Orders", "الطلبات"], ["saves", "heart", "Who saved you", "من حفظك"]].map(([k, i, en, ar]) => `<button class="tab ${rt === k ? "on" : ""}" onclick="S.rtab='${k}';render()">${ic(i)} ${t(en, ar)}</button>`).join("")}</div>
    <div class="repgrid">
    ${rt === "sales" ? `<div class="card wide"><h3>${ic("chart")} ${t("Delivered sales by month (AED)", "المبيعات المسلّمة حسب الشهر (درهم)")}</h3>${bars(R.months, c)}</div>
      <div class="card"><h3>${ic("star")} ${t("Top products", "أكثر المنتجات مبيعاً")}</h3>${R.top.map(([n, v]) => `<div class="hb"><span>${esc(n)} <small class="note">× ${v.q}</small></span><i style="width:${v.v / maxTop * 100}%;background:${c}"></i><b>${aed(v.v)}</b></div>`).join("") || `<p class="note">-</p>`}</div>
      <div class="card"><h3>${ic("gift")} ${t("Discounts and returns", "الخصومات والمرتجعات")}</h3><div class="mini3"><div><b>${aed(R.disc)}</b><span>${t("discounts given", "خصومات")}</span></div><div><b>${R.cancelled}</b><span>${t("cancelled", "ملغية")}</span></div><div><b>${R.returns}</b><span>${t("returns", "مرتجعات")}</span></div></div></div>` : ""}
    ${rt === "orders" ? `<div class="card wide"><h3>${ic("receipt")} ${t("Orders", "الطلبات")}: ${R.O.length}</h3>${per2}${bars(series(R.O, "createdAt", per), c)}</div>
      <div class="card"><h3>${ic("truck")} ${t("How buyers receive", "كيف يستلم المشترون")}</h3>${donut([[t("Delivery", "توصيل"), R.O.filter(o => o.method === "delivery").length, c], [t("Pickup", "استلام"), R.O.filter(o => o.method === "pickup").length, "#C8902E"]])}</div>
      <div class="card"><h3>${ic("calendar")} ${t("Where you met your buyers", "وين تعرّفت على مشترينك")}</h3>${R.via.map(([f, n]) => `<div class="hb"><span>${esc(t(f.en, f.ar))}</span><i style="width:${n / maxVia * 100}%;background:${c}"></i><b>${n}</b></div>`).join("") || `<p class="note">-</p>`}<p class="note">${t("Orders from buyers who first met you at each festival.", "طلبات من مشترين تعرّفوا عليك أول مرة في كل مهرجان.")}</p></div>` : ""}
    ${rt === "saves" ? `<div class="card wide"><h3>${ic("heart")} ${t("Buyers who saved your shop", "المشترون الذين حفظوا متجرك")}: ${R.saves.length}</h3>${per2}${bars(series(R.saves, "at", per), "#C8902E")}<p class="note">${t(`${R.saves.filter(s => NOW() - new Date(s.at) < 30 * DAY).length} new saves in the last 30 days.`, `${R.saves.filter(s => NOW() - new Date(s.at) < 30 * DAY).length} حفظ جديد في آخر 30 يوماً.`)}</p></div>
      <div class="card"><h3>${ic("calendar")} ${t("Saved at a festival", "حُفظ في مهرجان")}</h3>${donut([[t("At a festival", "في مهرجان"), R.saves.filter(s => s.from).length, c], [t("Online", "أونلاين"), R.saves.filter(s => !s.from).length, "#C8902E"]])}</div>` : ""}
    </div>`;
};
/* a small Excel (.xlsx) writer: no library, so the file works offline too */
function crc32(u) { let c, r = -1; for (let n = 0; n < u.length; n++) { c = (r ^ u[n]) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; r = (r >>> 8) ^ c; } return (r ^ -1) >>> 0; }
function zipStore(files) {
  const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
  const h = (n, b) => { const a = new Uint8Array(b); let v = n; for (let i = 0; i < b; i++) { a[i] = v & 255; v = Math.floor(v / 256); } return a; };
  files.forEach(f => { const name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
    const loc = [h(0x04034b50, 4), h(20, 2), h(0x0800, 2), h(0, 2), h(0, 2), h(33, 2), h(crc, 4), h(data.length, 4), h(data.length, 4), h(name.length, 2), h(0, 2), name, data];
    cd.push([h(0x02014b50, 4), h(20, 2), h(20, 2), h(0x0800, 2), h(0, 2), h(0, 2), h(33, 2), h(crc, 4), h(data.length, 4), h(data.length, 4), h(name.length, 2), h(0, 2), h(0, 2), h(0, 2), h(0, 2), h(0, 4), h(off, 4), name]);
    loc.forEach(x => { parts.push(x); off += x.length; }); });
  let cdLen = 0; cd.forEach(r => r.forEach(x => { parts.push(x); cdLen += x.length; }));
  parts.push(h(0x06054b50, 4), h(0, 2), h(0, 2), h(files.length, 2), h(files.length, 2), h(cdLen, 4), h(off, 4), h(0, 2));
  return new Blob(parts, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
function xlsx(sheets, brand) {
  const X = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const col = n => { let s = ""; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const B = brand.replace("#", "").toUpperCase(), tint = (() => { const n = parseInt(B, 16), mix = (v) => Math.round(v + (255 - v) * .86); return [mix(n >> 16), mix((n >> 8) & 255), mix(n & 255)].map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase(); })();
  const font = (b, sz, colr, it) => `<font>${b ? "<b/>" : ""}${it ? "<i/>" : ""}<sz val="${sz}"/>${colr ? `<color rgb="FF${colr}"/>` : ""}<name val="Times New Roman"/></font>`;
  const bd = '<border><left style="thin"><color rgb="FFD9D9D9"/></left><right style="thin"><color rgb="FFD9D9D9"/></right><top style="thin"><color rgb="FFD9D9D9"/></top><bottom style="thin"><color rgb="FFD9D9D9"/></bottom><diagonal/></border>';
  const xf = (f, fi, b, nf, al) => `<xf numFmtId="${nf || 0}" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1"${nf ? ' applyNumberFormat="1"' : ""}${al ? ` applyAlignment="1"><alignment ${al}/></xf>` : "/>"}`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>
<fonts count="5">${font(0, 11)}${font(1, 18, "FFFFFF")}${font(1, 11, "FFFFFF")}${font(1, 11)}${font(0, 10, "666666", 1)}</fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${B}"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${tint}"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="9">${xf(0, 0, 0)}${xf(1, 2, 0, 0, 'vertical="center"')}${xf(2, 2, 1, 0, 'vertical="center" wrapText="1"')}${xf(0, 0, 1, 0, 'vertical="top" wrapText="1"')}${xf(0, 0, 1, 164)}${xf(3, 3, 1)}${xf(3, 3, 1, 164)}${xf(4, 0, 0)}${xf(0, 0, 1, 1)}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const sheetXml = sh => { const merges = []; let rows = "";
    sh.rows.forEach((r, ri) => { if (r.merge) merges.push(`A${ri + 1}:${col(sh.cols.length - 1)}${ri + 1}`);
      rows += `<row r="${ri + 1}"${r.h ? ` ht="${r.h}" customHeight="1"` : ""}>` + r.c.map((v, ci) => { const ref = col(ci) + (ri + 1), s = (r.s && r.s[ci] != null ? r.s[ci] : r.st) || 0;
        if (v && typeof v === "object" && v.f) return `<c r="${ref}" s="${s}"><f>${X(v.f)}</f></c>`;
        return typeof v === "number" ? `<c r="${ref}" s="${s}"><v>${v}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; }).join("") + "</row>"; });
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${S.lang === "ar" ? ' rightToLeft="1"' : ""}/></sheetViews><cols>${sh.cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : ""}</worksheet>`; };
  const ns = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const files = [{ name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>` },
    { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { name: "xl/workbook.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${ns}"><sheets>${sheets.map((s, i) => `<sheet name="${X(s.name.replace(/[\[\]:*?\/\\]/g, " ").slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${ns}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${ns}/styles" Target="styles.xml"/></Relationships>` },
    { name: "xl/styles.xml", data: styles }].concat(sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s) })));
  return zipStore(files);
}
function repExcel() {
  const p = myBiz(), R = repData(p), name = bname(p), today = fdate(iso(NOW()));
  const title = (txt, n) => ({ c: [txt].concat(Array(n - 1).fill("")), st: 1, merge: 1, h: 30 }), sub = (txt, n) => ({ c: [txt].concat(Array(n - 1).fill("")), st: 7, merge: 1 });
  const hd = arr => ({ c: arr, st: 2, h: 22 });
  const sum = { name: t("Summary", "الملخص"), cols: [34, 22], rows: [title(`${name} · ${t("Zabayen report", "تقرير زباين")}`, 2), sub(`${t("Made on", "أُعدّ في")} ${today}. ${t("Test data for the prototype.", "بيانات تجريبية للنموذج الأولي.")}`, 2), hd([t("Measure", "المقياس"), t("Value", "القيمة")]),
    ...[[t("Delivered sales (AED)", "المبيعات المسلّمة (درهم)"), R.sales, 4], [t("Orders", "الطلبات"), R.O.length, 8], [t("Delivered orders", "الطلبات المسلّمة"), R.done.length, 8], [t("Average order (AED)", "متوسط الطلب (درهم)"), +R.avg.toFixed(2), 4], [t("Discounts given (AED)", "الخصومات (درهم)"), R.disc, 4],
      [t("Buyers who saved you", "مشترون حفظوك"), R.saves.length, 8], [t("Buyers who came back", "مشترون رجعوا"), R.back, 8], [t("Cancelled orders", "طلبات ملغية"), R.cancelled, 8], [t("Returns", "مرتجعات"), R.returns, 8]].map(([a, b, s]) => ({ c: [a, b], s: [3, s] }))] };
  const ordRows = R.O.slice().reverse().map(o => ({ c: [o.code, fdate(o.createdAt), stName(o.status), o.name, o.mobile, o.method === "delivery" ? t("Delivery", "توصيل") : t("Pickup", "استلام"), o.items.map(x => L(x) + " × " + x.q).join(", "), o.subtotal, o.discount, o.total], s: [3, 3, 3, 3, 3, 3, 3, 4, 4, 4] }));
  const n0 = 4, n1 = 3 + ordRows.length;
  const orders = { name: t("Orders", "الطلبات"), cols: [11, 14, 18, 22, 14, 11, 36, 14, 12, 12], rows: [title(`${name} · ${t("Orders", "الطلبات")}`, 10), sub(t("All orders, newest first.", "كل الطلبات، الأحدث أولاً."), 10), hd([t("Order", "الطلب"), t("Date", "التاريخ"), t("Status", "الحالة"), t("Customer", "الزبون"), t("Mobile", "الجوال"), t("Method", "الطريقة"), t("Items", "المنتجات"), t("Before discount", "قبل الخصم"), t("Discount", "الخصم"), t("Total (AED)", "المجموع (درهم)")]),
    ...ordRows, { c: [t("Total", "المجموع"), "", "", "", "", "", "", { f: `SUM(H${n0}:H${n1})` }, { f: `SUM(I${n0}:I${n1})` }, { f: `SUM(J${n0}:J${n1})` }], s: [5, 5, 5, 5, 5, 5, 5, 6, 6, 6] }] };
  const prods = { name: t("Products", "المنتجات"), cols: [30, 12, 14, 14, 16], rows: [title(`${name} · ${t("Products", "المنتجات")}`, 5), sub(t("Price, stock and delivered sales.", "السعر والمخزون والمبيعات المسلّمة."), 5), hd([t("Product", "المنتج"), t("Price (AED)", "السعر (درهم)"), t("In stock", "في المخزون"), t("Sold (delivered)", "المباع (مسلّم)"), t("Sales (AED)", "المبيعات (درهم)")]),
    ...p.products.map(x => { const tp = R.top.find(y => y[0] === L(x)); return { c: [L(x), x.price, x.stock, tp ? tp[1].q : 0, tp ? +tp[1].v.toFixed(2) : 0], s: [3, 4, 8, 8, 4] }; })] };
  const cust = { name: t("Customers", "الزبائن"), cols: [26, 15, 10, 14, 16], rows: [title(`${name} · ${t("Customers", "الزبائن")}`, 5), sub(t("Keep this list private. It is only for serving your customers.", "احفظ هذه القائمة بشكل خاص، فهي لخدمة زبائنك فقط."), 5), hd([t("Customer", "الزبون"), t("Mobile", "الجوال"), t("Orders", "الطلبات"), t("Spent (AED)", "المبلغ (درهم)"), t("Last order", "آخر طلب")]),
    ...R.cs.map(c => ({ c: [c.name, c.mobile, c.orders, +c.spent.toFixed(2), fdate(c.last)], s: [3, 3, 8, 4, 3] }))] };
  const a = document.createElement("a"); a.href = URL.createObjectURL(xlsx([sum, orders, prods, cust], p.color || "#6B3E26")); a.download = `Zabayen_${(p.en || "shop").replace(/[^A-Za-z0-9]+/g, "_")}_report.xlsx`; a.click();
  toast("⬇️", t("Excel report downloaded.", "تم تحميل تقرير Excel."));
}
function repPDF() {
  const p = myBiz(), R = repData(p), c = p.color || "#6B3E26", maxTop = Math.max(1, ...R.top.map(x => x[1].v));
  printArea(`<div class="rpdf" style="--c:${c}"><header>${bizLogo(p, "xl")}<div><small>${t("Zabayen report", "تقرير زباين")}</small><h1>${esc(bname(p))}</h1><span>${fdate(iso(NOW()))} · ${t("test data", "بيانات تجريبية")}</span></div><img src="assets/logo-full.png" alt="Zabayen"></header>
    <div class="rks">${[["chart", aed(R.sales), t("delivered sales", "مبيعات مسلّمة")], ["receipt", R.O.length, t("orders", "طلبات")], ["bag", aed(R.avg), t("average order", "متوسط الطلب")], ["heart", R.saves.length, t("saved you", "حفظوك")], ["repeat", R.back, t("came back", "رجعوا")]].map(([i, v, l]) => `<div class="rk">${ic(i)}<b>${v}</b><span>${l}</span></div>`).join("")}</div>
    <h2>${t("Delivered sales by month (AED)", "المبيعات المسلّمة حسب الشهر (درهم)")}</h2>${bars(R.months, c)}
    <div class="rcols"><div><h2>${t("Top products", "أكثر المنتجات مبيعاً")}</h2>${R.top.map(([n, v]) => `<div class="hb"><span>${esc(n)}</span><i style="width:${v.v / maxTop * 100}%;background:${c}"></i><b>${aed(v.v)}</b></div>`).join("")}</div>
    <div><h2>${t("How buyers receive", "كيف يستلم المشترون")}</h2>${donut([[t("Delivery", "توصيل"), R.O.filter(o => o.method === "delivery").length, c], [t("Pickup", "استلام"), R.O.filter(o => o.method === "pickup").length, "#C8902E"]])}</div></div>
    <h2>${t("Latest orders", "آخر الطلبات")}</h2><table class="t"><tr><th>${t("Order", "الطلب")}</th><th>${t("Date", "التاريخ")}</th><th>${t("Status", "الحالة")}</th><th>${t("Items", "المنتجات")}</th><th>${t("Total", "المجموع")}</th></tr>${R.O.slice(-15).reverse().map(o => `<tr><td>${o.code}</td><td>${fdate(o.createdAt)}</td><td>${esc(stName(o.status))}</td><td>${o.items.map(x => esc(L(x)) + " × " + x.q).join(", ")}</td><td>${aed(o.total)}</td></tr>`).join("")}</table>
    <footer>${t("Made with Zabayen - Min Al Dhafra. In the print window, choose Save as PDF.", "أُعدّ بواسطة زباين - من الظفرة. في نافذة الطباعة اختر الحفظ كملف PDF.")}</footer></div>`, "prep");
}

/* ---------- admin: add access (business owner or manager, admin) or add a market / festival ---------- */
const RELS = [["son", "Son or daughter of the owner", "ابن أو ابنة صاحب المشروع"], ["spouse", "Husband or wife of the owner", "زوج أو زوجة صاحب المشروع"], ["sibling", "Brother or sister of the owner", "أخ أو أخت صاحب المشروع"], ["parent", "Mother or father of the owner", "أم أو أب صاحب المشروع"], ["relative", "Other relative", "قريب آخر"], ["staff", "Employee of the business", "موظف في المشروع"], ["zteam", "Zabayen team helping the owner", "فريق زباين يساعد صاحب المشروع"], ["other", "Other", "أخرى"]];
const tmpPw = () => "Zabayen@" + Math.floor(1000 + Math.random() * 9000);
function adminAdd(defKind) {
  const pick = S.addPick || defKind || "", k = S.addKind, opt = (v, i, en, ar, den, dar) => `<button type="button" class="addopt ${pick === v ? "on" : ""}" onclick="S.addPick='${v}';S.addKind='';refreshKeep()" aria-pressed="${pick === v}"><span class="aoic">${ic(i)}</span><b>${t(en, ar)}</b><small>${t(den, dar)}</small><span class="aotick">${ic("check")}</span></button>`;
  const step1 = `<div class="card addbox"><h2>${ic("plus")} ${t("Add access or a market", "إضافة صلاحية أو سوق")}</h2><p class="note">${t("1. Choose who or what you are adding. 2. Press Add access. 3. Fill in the form that opens below.", "١. اختر من أو ماذا تضيف. ٢. اضغط إضافة صلاحية. ٣. عبّئ النموذج الذي يظهر بالأسفل.")}</p>
    <div class="addopts">${opt("business", "store", "Home business", "مشروع منزلي", "An owner with a new shop, or someone who manages a registered business", "صاحب مشروع بمتجر جديد، أو شخص يدير مشروعاً مسجلاً")}${opt("market", "calendar", "Market or festival", "سوق أو مهرجان", "Dates, place and who can join. Added for an organiser who asked us", "التواريخ والمكان ومن يقدر ينضم. يُضاف لمنظم طلب منا")}${opt("support", "users", "Support member", "عضو دعم", role() === "admin" ? "Adds businesses and markets. Active straight away" : "Adds businesses and markets. An admin approves them", role() === "admin" ? "يضيف المشاريع والأسواق. يعمل مباشرة" : "يضيف المشاريع والأسواق. يوافق عليه مشرف")}${role() === "admin" ? opt("admin", "control", "Zabayen admin", "مشرف في زباين", "Full control. Another admin approves them", "تحكم كامل. يوافق عليه مشرف آخر") : ""}</div>
    <div class="row"><button class="btn" ${pick ? "" : "disabled"} onclick="S.addKind=S.addPick;refreshKeep();setTimeout(()=>{const f=$('addform');if(f)f.scrollIntoView({behavior:'smooth',block:'start'})},60)">${ic("plus")} ${pick === "market" ? t("Add market", "إضافة السوق") : t("Add access", "إضافة صلاحية")}</button>${k ? `<button class="btn ghost" onclick="S.addKind='';S.addPick='';refreshKeep()">${t("Cancel", "إلغاء")}</button>` : ""}</div></div>`;
  if (!k) return step1;
  const acct = (pw) => `<div class="two"><div><label>${t("Username", "اسم المستخدم")} <span class="req">*</span></label><input id="adU" autocapitalize="none" spellcheck="false" placeholder="${t("3 to 20 English letters or numbers", "من 3 إلى 20 حرفاً إنجليزياً أو رقماً")}"></div><div><label>${t("Temporary password", "كلمة مرور مؤقتة")} <span class="req">*</span></label><input id="adP" value="${pw}"></div></div><p class="note">${ic("lock")} ${t("Share the login privately. They should change the password after the first sign in.", "شارك بيانات الدخول بشكل خاص، وليغيّر كلمة المرور بعد أول دخول.")}</p>`;
  let form = "";
  if (k === "business") { const who = S.addWho || "owner";
    form = `<h2>${ic("store")} ${t("New home business access", "صلاحية مشروع منزلي جديدة")}</h2>
      <label>${t("Who is this account for?", "لمن هذا الحساب؟")}</label><div class="segs two">${[["owner", "store", "The business owner", "صاحب المشروع"], ["other", "users", "Someone else who manages it", "شخص آخر يديره"]].map(([v, i, en, ar]) => `<button type="button" class="seg ${who === v ? "on" : ""}" onclick="S.addWho='${v}';refreshKeep()">${ic(i)} ${t(en, ar)}</button>`).join("")}</div>
      ${who === "owner" ? `<h3 class="fsec">${ic("store")} ${t("The business", "المشروع")}</h3><div class="two"><div><label>${t("Business name", "اسم المشروع")} <span class="req">*</span></label><input id="adBn"></div><div><label>${t("Business name in Arabic (optional)", "اسم المشروع بالعربي (اختياري)")}</label><input id="adBa" dir="rtl"></div>
        <div><label>${t("Category", "الفئة")}</label><select id="adBc">${Object.entries(ZABAYEN.categories).map(([v, x]) => `<option value="${v}">${x.icon} ${t(x.en, x.ar)}</option>`).join("")}</select></div><div><label>${t("Area", "المنطقة")}</label><select id="adBr">${Object.entries(ZABAYEN.areas).map(([v, x]) => `<option value="${v}">${t(x.en, x.ar)}</option>`).join("")}</select></div></div>
        <h3 class="fsec">${ic("user")} ${t("The owner", "صاحب المشروع")}</h3><div class="two"><div><label>${t("Owner full name", "اسم صاحب المشروع الكامل")} <span class="req">*</span></label><input id="adN"></div><div><label>${t("Mobile (optional)", "الجوال (اختياري)")}</label><input id="adM" inputmode="tel" placeholder="05x xxx xxxx"></div></div>
        ${acct(tmpPw())}<label class="check"><input type="checkbox" id="adOk"> ${t("Licence checked: show the shop to buyers now", "تم التحقق من الرخصة: اعرض المتجر للمشترين الآن")}</label>`
      : `<h3 class="fsec">${ic("users")} ${t("Which business and who", "أي مشروع ومن")}</h3><div class="two"><div><label>${t("Registered business", "المشروع المسجل")} <span class="req">*</span></label><select id="adB">${DB.businesses.filter(b => !b.closed).map(b => `<option value="${b.id}">${cat(b.cat).icon} ${esc(bname(b))}</option>`).join("")}</select></div>
        <div><label>${t("Relationship to the owner", "الصلة بصاحب المشروع")} <span class="req">*</span></label><select id="adR">${RELS.map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join("")}</select></div>
        <div><label>${t("Full name", "الاسم الكامل")} <span class="req">*</span></label><input id="adN"></div><div><label>${t("Mobile (optional)", "الجوال (اختياري)")}</label><input id="adM" inputmode="tel" placeholder="05x xxx xxxx"></div></div>
        ${acct(tmpPw())}<p class="note">${ic("shield")} ${t("They can manage orders, products and QR cards. Only the owner can give or stop access.", "يقدر يدير الطلبات والمنتجات وبطاقات QR. صاحب المشروع فقط يعطي الصلاحية أو يوقفها.")}</p>`}
      <button class="btn green w" onclick="adminSaveBiz()">${ic("check")} ${who === "owner" ? t("Create the business and the owner login", "أنشئ المشروع ودخول صاحبه") : t("Create the manager login", "أنشئ دخول المدير")}</button>`; }
  if (k === "market") { const by = S.addBy || "zabayen", orgs = DB.users.filter(u => u.kind === "organiser" && u.status === "active");
    form = `<h2>${ic("calendar")} ${t("New market or festival", "سوق أو مهرجان جديد")}</h2><p class="note">${t("For an organiser who asked the Zabayen team to add their event. It shows on the Festivals page as soon as you save.", "لمنظم طلب من فريق زباين إضافة فعاليته. يظهر في صفحة المهرجانات فور الحفظ.")}</p>
      <h3 class="fsec">${ic("sparkle")} ${t("The event", "الفعالية")}</h3><div class="two"><div><label>${t("Name", "الاسم")} <span class="req">*</span></label><input id="mkEn" placeholder="${t("e.g. Ghayathi Winter Market", "مثال: سوق غياثي الشتوي")}"></div><div><label>${t("Name in Arabic (optional)", "الاسم بالعربي (اختياري)")}</label><input id="mkAr" dir="rtl"></div>
      <div><label>${t("Type", "النوع")}</label><select id="mkT">${[["market", "Market", "سوق"], ["festival", "Festival", "مهرجان"], ["popup", "Pop-up or weekend market", "سوق مؤقت أو نهاية أسبوع"], ["expo", "Exhibition", "معرض"]].map(([v, en, ar]) => `<option value="${v}">${t(en, ar)}</option>`).join("")}</select></div><div><label>${t("Opening hours", "أوقات الدوام")}</label><input id="mkH" placeholder="${t("e.g. 4 pm - 11 pm daily", "مثال: يومياً ٤ عصراً - ١١ مساءً")}"></div>
      <div><label>${t("Start date", "تاريخ البداية")} <span class="req">*</span></label><input id="mkS" type="date"></div><div><label>${t("End date", "تاريخ النهاية")} <span class="req">*</span></label><input id="mkE" type="date"></div></div>
      <h3 class="fsec">${ic("pin")} ${t("Location", "الموقع")}</h3><div class="two"><div><label>${t("Place", "المكان")} <span class="req">*</span></label><input id="mkP" placeholder="${t("e.g. Ghayathi corniche", "مثال: كورنيش غياثي")}"></div><div><label>${t("Emirate", "الإمارة")}</label><select id="mkEm">${ZABAYEN.emirates.map((x, i) => `<option value="${i}">${esc(t(x[0], x[1]))}</option>`).join("")}</select></div>
      <div><label>${t("Google Maps link (optional)", "رابط خرائط Google (اختياري)")}</label><input id="mkMap" placeholder="https://maps.google.com/..."></div><div><label>${t("Number of stalls", "عدد البسطات")}</label><input id="mkN" type="number" min="1" value="30"></div></div>
      <h3 class="fsec">${ic("users")} ${t("Who can join", "من يقدر ينضم")}</h3>
      <div class="segs two">${[["all", "Any home business in the UAE", "أي مشروع منزلي في الإمارات"], ["dhafra", "Al Dhafra businesses only", "مشاريع الظفرة فقط"]].map(([v, en, ar], i) => `<label class="seg radio"><input type="radio" name="mkWho" value="${v}" ${i ? "" : "checked"}> ${t(en, ar)}</label>`).join("")}</div>
      <label>${t("Categories allowed (leave all empty for every category)", "الفئات المسموحة (اتركها فاضية لكل الفئات)")}</label><div class="catpick">${Object.entries(ZABAYEN.categories).map(([v, x]) => `<label class="chip"><input type="checkbox" class="mkCat" value="${v}"> ${x.icon} ${t(x.en, x.ar)}</label>`).join("")}</div>
      <div class="two"><div><label>${t("Stall fee", "رسوم البسطة")}</label><input id="mkFee" placeholder="${t("e.g. Free, or AED 200 for all days", "مثال: مجاناً، أو ٢٠٠ درهم لكل الأيام")}"></div><div><label>${t("Requests close on (optional)", "آخر موعد للطلبات (اختياري)")}</label><input id="mkC" type="date"></div></div>
      <label class="check"><input type="checkbox" id="mkFood"> ${t("Food sellers need a food safety permit", "بائعو الأكل يحتاجون تصريح سلامة غذاء")}</label>
      <h3 class="fsec">${ic("calendar")} ${t("Who accepts the businesses", "من يقبل المشاريع")}</h3>
      <div class="segs">${[["zabayen", "control", "Zabayen team (us)", "فريق زباين (نحن)"], ["existing", "user", "An organiser account", "حساب منظم موجود"], ["new", "plus", "A new organiser login", "دخول منظم جديد"]].map(([v, i, en, ar]) => `<button type="button" class="seg ${by === v ? "on" : ""}" onclick="S.addBy='${v}';keepForm()">${ic(i)} ${t(en, ar)}</button>`).join("")}</div>
      ${by === "existing" ? (orgs.length ? `<label>${t("Organiser", "المنظم")}</label><select id="mkO">${orgs.map(o => `<option value="${o.username}">${esc(o.name)}${o.position ? " · " + esc(o.position) : ""}</option>`).join("")}</select>` : `<p class="note">${t("There are no organiser accounts yet. Choose a new organiser login.", "لا توجد حسابات منظمين بعد. اختر دخول منظم جديد.")}</p>`)
        : by === "new" ? `<div class="two"><div><label>${t("Organiser full name", "اسم المنظم الكامل")} <span class="req">*</span></label><input id="adN"></div><div><label>${t("Organisation", "الجهة")}</label><input id="adOrg"></div></div>${acct(tmpPw())}` : `<p class="note">${t("Requests come to the Festivals tab in the control room.", "تصل الطلبات إلى تبويب المهرجانات في غرفة التحكم.")}</p>`}
      <label>${t("About the event (optional)", "عن الفعالية (اختياري)")}</label><textarea id="mkAb" rows="2"></textarea>
      <label class="check"><input type="checkbox" id="mkOk"> ${t("The organiser asked us to add it, and gave these dates and details", "طلب المنظم إضافتها، وأعطانا هذه التواريخ والتفاصيل")}</label>
      <button class="btn green w" onclick="adminSaveMarket()">${ic("check")} ${t("Add to the Festivals page", "أضف إلى صفحة المهرجانات")}</button>`; }
  if (k === "support") form = `<h2>${ic("users")} ${t("New support member", "عضو دعم جديد")}</h2><div class="two"><div><label>${t("Full name", "الاسم الكامل")} <span class="req">*</span></label><input id="adN"></div><div><label>${t("Position", "المنصب")}</label><input id="adR" placeholder="${t("e.g. Business support", "مثال: دعم المشاريع")}"></div></div>
      ${acct(tmpPw())}<p class="note">${ic("shield")} ${t("Support members add home businesses and markets, and can add other support members. They can't see people's details, orders or the site settings.", "أعضاء الدعم يضيفون المشاريع المنزلية والأسواق، ويقدرون يضيفون أعضاء دعم آخرين. ولا يرون بيانات الأشخاص أو الطلبات أو إعدادات الموقع.")}${role() === "support" ? " " + t("An admin approves them first.", "يوافق عليهم مشرف أولاً.") : ""}</p>
      <button class="btn green w" onclick="adminSaveSupport()">${ic("check")} ${role() === "admin" ? t("Create the support login", "أنشئ دخول عضو الدعم") : t("Send for approval", "إرسال للموافقة")}</button>`;
  if (k === "admin") form = `<h2>${ic("control")} ${t("New Zabayen admin", "مشرف جديد في زباين")}</h2><div class="two"><div><label>${t("Full name", "الاسم الكامل")} <span class="req">*</span></label><input id="adN"></div><div><label>${t("Position", "المنصب")}</label><input id="adR" placeholder="${t("e.g. Business support", "مثال: دعم المشاريع")}"></div></div>
      ${acct(tmpPw())}<p class="note">${ic("shield")} ${t("For safety, another admin (not you) must approve a new admin before they can sign in.", "للأمان، يجب أن يوافق مشرف آخر (غيرك) على المشرف الجديد قبل أن يقدر يدخل.")}</p>
      <button class="btn green w" onclick="adminSaveAdmin()">${ic("check")} ${t("Send for approval", "إرسال للموافقة")}</button>`;
  return step1 + `<div class="card addform" id="addform">${form}</div>`;
}
/* keep what was typed when the form changes (e.g. switching who accepts the businesses) */
function keepForm() { const box = $("addform"), vals = {}; if (box) box.querySelectorAll("input,select,textarea").forEach(e => { if (e.id) vals[e.id] = e.type === "checkbox" ? e.checked : e.value; }); const cats = [...document.querySelectorAll(".mkCat:checked")].map(e => e.value), who = (document.querySelector("[name=mkWho]:checked") || {}).value;
  refreshKeep(); Object.entries(vals).forEach(([id, v]) => { const e = $(id); if (e) { if (e.type === "checkbox") e.checked = v; else e.value = v; } }); document.querySelectorAll(".mkCat").forEach(e => e.checked = cats.includes(e.value)); const r = document.querySelector(`[name=mkWho][value=${who}]`); if (r) r.checked = true; }
function newLogin(kind, extra) {
  const v = id => (($(id) || {}).value || "").trim(), un = v("adU").toLowerCase();
  if (!v("adN")) { toast("👤", t("Write the full name.", "اكتب الاسم الكامل.")); return null; }
  if (!/^[a-z0-9._-]{3,20}$/.test(un)) { toast("⚠️", t("Username: 3 to 20 English letters or numbers.", "اسم المستخدم: من 3 إلى 20 حرفاً إنجليزياً أو رقماً.")); return null; }
  if (v("adP").length < 6) { toast("⚠️", t("The password needs 6 characters or more.", "كلمة المرور تحتاج 6 أحرف أو أكثر.")); return null; }
  if (DB.users.some(x => x.username === un)) { toast("⚠️", t("This username is taken.", "اسم المستخدم مستخدم.")); return null; }
  const u = Object.assign({ name: v("adN").slice(0, 60), username: un, hash: hashPw(un, v("adP")), kind, roles: [kind], biz: [], position: "", mobile: v("adM"), dob: "", dobOk: false, contact: "whatsapp", photo: "", addr: null, status: "active", createdAt: iso(NOW()), by: me().username }, extra || {});
  DB.users.push(u); return { un, pw: v("adP") };
}
function doneModal(title, lines, login) {
  S.addKind = ""; S.addPick = ""; save();
  modal(`<div class="welcome"><div class="wic">✅</div><h2>${title}</h2>${lines}${login ? `<div class="logincard">${ic("lock")}<div><small>${t("Login to share privately", "بيانات دخول تُشارك بشكل خاص")}</small><b>${esc(login.un)}</b><b>${esc(login.pw)}</b></div><button class="iconbtn" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(login.un)} / ${esc(login.pw)}');toast('✔',t('Copied.','تم النسخ.'))" aria-label="${t("Copy", "نسخ")}">${ic("copy")}</button></div>` : ""}<button class="btn w" onclick="closeModal();render()">${t("Done", "تم")}</button></div>`);
}
function adminSaveBiz() {
  const v = id => (($(id) || {}).value || "").trim();
  if ((S.addWho || "owner") === "owner") {
    if (!v("adBn")) return toast("🧺", t("Write the business name.", "اكتب اسم المشروع."));
    const id = (v("adBn").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 14) || "biz") + Math.floor(Math.random() * 90 + 10), ok = $("adOk").checked;
    const login = newLogin("owner", { biz: [id] }); if (!login) return;
    DB.businesses.push({ id, owner: login.un, en: v("adBn"), ar: v("adBa") || v("adBn"), cat: v("adBc"), area: v("adBr"), whatsapp: v("adM") ? "971" + v("adM").replace(/\D/g, "").replace(/^0/, "") : "", email: "", logo: "", color: CATC[v("adBc")] || "#6B3E26", paused: false, socials: [],
      address: L(area(v("adBr"))), addressAr: L(area(v("adBr"))), map: "https://maps.google.com/?q=" + encodeURIComponent(area(v("adBr")).en), storyEn: "", storyAr: "", approved: ok, example: false, createdAt: iso(NOW()), bank: null, loyalty: { every: 5, gift: { en: "a free gift", ar: "هدية مجانية" } }, products: [], addedBy: me().username });
    return doneModal(t("Business added", "تمت إضافة المشروع"), `<p>${esc(v("adBn"))} · ${ok ? t("visible to buyers now", "ظاهر للمشترين الآن") : t("waiting for the licence check", "بانتظار التحقق من الرخصة")}. ${t("The QR card is ready in the owner's account.", "بطاقة QR جاهزة في حساب صاحب المشروع.")}</p>`, login);
  }
  const b = biz(v("adB")); if (!b) return toast("🧺", t("Choose the business.", "اختر المشروع."));
  const rel = RELS.find(r => r[0] === v("adR")) || RELS[RELS.length - 1];
  const login = newLogin("manager", { biz: [b.id], position: rel[1], rel: rel[0] }); if (!login) return;
  doneModal(t("Manager access created", "تم إنشاء صلاحية المدير"), `<p>${t(`Can now manage ${bname(b)} as: ${rel[1]}.`, `يقدر الآن يدير ${bname(b)} بصفته: ${rel[2]}.`)}</p>`, login);
}
function adminSaveMarket() {
  const v = id => (($(id) || {}).value || "").trim(), by = S.addBy || "zabayen";
  if (!v("mkEn") || !v("mkP") || !v("mkS") || !v("mkE")) return toast("🎪", t("Write the name, place, start and end dates.", "اكتب الاسم والمكان وتاريخ البداية والنهاية."));
  if (v("mkE") < v("mkS")) return toast("📅", t("The end date is before the start date.", "تاريخ النهاية قبل تاريخ البداية."));
  if (!$("mkOk").checked) return toast("⚠️", t("Please confirm the organiser asked for it.", "يرجى تأكيد أن المنظم طلب ذلك."));
  let organiser = "", login = null;
  if (by === "existing") { organiser = v("mkO"); if (!organiser) return toast("👤", t("Choose the organiser.", "اختر المنظم.")); }
  if (by === "new") { login = newLogin("organiser", { position: v("adOrg") }); if (!login) return; organiser = login.un; }
  const cats = [...document.querySelectorAll(".mkCat:checked")].map(e => e.value), who = (document.querySelector("[name=mkWho]:checked") || {}).value || "all", link = x => /^https:\/\//.test(x) ? x : "";
  const f = { id: v("mkEn").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16) + Math.floor(Math.random() * 90 + 10), en: v("mkEn"), ar: v("mkAr") || v("mkEn"), type: v("mkT"), place: v("mkP"), placeAr: v("mkP"), emirate: +v("mkEm") || 0,
    map: link(v("mkMap")) || "https://maps.google.com/?q=" + encodeURIComponent(v("mkP")), start: iso(new Date(v("mkS") + "T00:00").getTime()), end: iso(new Date(v("mkE") + "T00:00").getTime()), hours: v("mkH"), hoursAr: v("mkH"),
    stalls: +v("mkN") || 30, fee: v("mkFee"), feeAr: v("mkFee"), by: "", byAr: "", about: v("mkAb").slice(0, 500), aboutAr: v("mkAb").slice(0, 500), site: "", source: "", real: false, test: false, onZabayen: true, example: false,
    rules: { who, cats, food: $("mkFood").checked, closes: v("mkC") }, regOpen: true, regLink: "", organiser, managedBy: by === "zabayen" ? "zabayen" : "organiser", addedBy: me().username, apps: [] };
  DB.festivals.push(f);
  doneModal(t("Market added", "تمت إضافة السوق"), `<p>${esc(f.en)} · ${fRange(f)}<br>${by === "zabayen" ? t("The Zabayen team accepts the businesses.", "فريق زباين يقبل المشاريع.") : t("The organiser accepts the businesses from their account.", "المنظم يقبل المشاريع من حسابه.")}</p><p><a href="#/f/${f.id}" onclick="closeModal()">${t("Open its page", "افتح صفحته")}</a></p>`, login);
}
function adminSaveSupport() {
  const v = id => (($(id) || {}).value || "").trim(), byAdmin = role() === "admin", login = newLogin("support", { position: v("adR"), status: byAdmin ? "active" : "pending" }); if (!login) return;
  doneModal(byAdmin ? t("Support member added", "تمت إضافة عضو الدعم") : t("Support request created", "تم إنشاء طلب عضو الدعم"), `<p>${byAdmin ? t("They can sign in now.", "يقدر يدخل الآن.") : t("An admin must approve it before this login works.", "يجب أن يوافق مشرف عليه قبل أن يعمل هذا الدخول.")}</p>`, login);
}
function adminSaveAdmin() {
  const v = id => (($(id) || {}).value || "").trim(), login = newLogin("admin", { position: v("adR"), status: "pending" }); if (!login) return;
  doneModal(t("Admin request created", "تم إنشاء طلب المشرف"), `<p>${t("Another admin must approve it in People and access before this login works.", "يجب أن يوافق مشرف آخر عليه في الأشخاص والصلاحيات قبل أن يعمل هذا الدخول.")}</p>`, login);
}
function festReqs(id) {
  const f = fest(id), list = f.apps.slice().reverse();
  modal(`<h2>${ic("users")} ${esc(t(f.en, f.ar))}</h2><p class="note">${fRange(f)}</p>${list.map(a => { const b = biz(a.biz); return b ? `<div class="lrow">${bizLogo(b, "sm")}<div><b>${esc(bname(b))}</b><span class="note">${esc(L(cat(b.cat)))}${a.what ? " · " + esc(a.what) : ""}</span></div>${a.status === "pending" ? `<button class="btn sm green" onclick="festDecide('${f.id}','${b.id}','accepted');festReqs('${f.id}')">${t("Accept", "قبول")}</button><button class="btn sm ghost" onclick="festDecide('${f.id}','${b.id}','declined');festReqs('${f.id}')">${t("Decline", "اعتذار")}</button>` : `<span class="pill">${a.status === "accepted" ? t("Joined", "مشارك") : t("Declined", "معتذر")}</span>`}</div>` : ""; }).join("") || `<p class="note">${t("No requests yet.", "لا توجد طلبات بعد.")}</p>`}`);
}
function removeFest(id) {
  const f = fest(id), n = f.apps.filter(a => a.status !== "declined").length;
  if (!confirm(t(`Remove ${f.en} from Zabayen?${n ? ` ${n} businesses are linked to it; it disappears from their shops.` : ""} This cannot be undone.`, `حذف ${f.ar} من زباين؟${n ? ` مرتبط به ${n} مشاريع، وبيختفي من متاجرهم.` : ""} لا يمكن التراجع.`))) return;
  DB.festivals = DB.festivals.filter(x => x.id !== id); DB.events.forEach(e => { if (e.fest === id) e.fest = ""; }); DB.favs = DB.favs.filter(x => !(x.type === "festival" && x.id === id));
  save(); toast("🗑️", t("Removed from the Festivals page.", "تم حذفه من صفحة المهرجانات.")); render();
}
/* who can join a market added on Zabayen */
function joinRulesText(f) {
  const r = f.rules; if (!r) return "";
  const cats = r.cats && r.cats.length ? r.cats.map(c => cat(c).icon + " " + L(cat(c))).join(", ") : t("all categories", "كل الفئات");
  return `<div class="rules">${ic("users")} <div><b>${t("Who can join", "من يقدر ينضم")}:</b> ${r.who === "dhafra" ? t("Al Dhafra home businesses only", "مشاريع الظفرة المنزلية فقط") : t("any home business in the UAE", "أي مشروع منزلي في الإمارات")} · ${esc(cats)}${r.food ? " · " + t("food sellers need a food safety permit", "بائعو الأكل يحتاجون تصريح سلامة غذاء") : ""}${r.closes ? " · " + t("requests close on", "آخر موعد للطلبات") + " " + fdate(r.closes) : ""}</div></div>`;
}
function canJoin(f, p) {
  const r = f.rules; if (!r) return "";
  if (r.closes && iso(NOW()).slice(0, 10) > r.closes) return t("Requests for this market are closed.", "انتهى موعد الطلبات لهذا السوق.");
  if (r.who === "dhafra" && p.area === "other") return t("This market is for Al Dhafra home businesses only.", "هذا السوق لمشاريع الظفرة المنزلية فقط.");
  if (r.cats && r.cats.length && !r.cats.includes(p.cat)) return t("This market does not take your category this time.", "هذا السوق لا يقبل فئة مشروعك هذه المرة.");
  return "";
}

/* ---------- admin control room ---------- */
VIEWS.admin = function () {
  const u = me(), R = role(); if (!u || !["admin", "support"].includes(R)) return VIEWS.login();
  if (R === "support" && !["add", "biz", "fests"].includes(S.atab)) S.atab = "add";
  const admins = DB.users.filter(x => x.kind === "admin" && x.status === "active"), tab = S.atab, pend = DB.users.filter(x => x.status === "pending").length + DB.businesses.filter(b => !b.approved).length;
  const typeName = x => t(ROLES[x.kind].en, ROLES[x.kind].ar);
  let body = "";
  if (tab === "users") { const f = S.ufilter || "all", list = DB.users.filter(x => f === "all" || x.kind === f || (f === "pending" && x.status === "pending"));
    body = `<div class="tabs">${[["all", "All", "الكل"], ["pending", "Waiting", "بانتظار"], ["buyer", "Buyers", "المشترون"], ["owner", "Owners", "أصحاب المشاريع"], ["manager", "Managers", "المدراء"], ["organiser", "Organisers", "المنظمون"], ["support", "Support", "الدعم"], ["admin", "Admins", "المشرفون"]].map(([k, en, ar]) => `<button class="tab ${f === k ? "on" : ""}" onclick="S.ufilter='${k}';render()">${t(en, ar)}</button>`).join("")}</div>
    <div class="scroll"><table class="t"><tr><th>${t("Name", "الاسم")}</th><th>${t("Type", "النوع")}</th><th>${t("Business / position", "المشروع / المنصب")}</th><th>${t("Status", "الحالة")}</th><th></th></tr>
    ${list.map(x => `<tr><td><b>${esc(x.name)}</b><br><small class="note">@${esc(x.username)}${x.mobile ? " · " + esc(x.mobile) : ""}</small></td><td>${typeName(x)}</td><td>${(x.biz || []).map(id => esc(bname(biz(id)))).join(", ")}${x.position ? `<br><small class="note">${esc(x.position)}</small>` : ""}</td><td>${{ active: "✅ " + t("Active", "فعّال"), pending: "⏳ " + t("Waiting", "بانتظار"), disabled: "⛔ " + t("Stopped", "موقوف") }[x.status]}</td>
      <td>${x.username === u.username ? `<span class="note">${t("you", "أنت")}</span>` : x.status === "active" ? `<button class="btn sm ghost" onclick="setStatus('${x.username}','disabled')">${t("Stop access", "إيقاف")}</button>` : `<button class="btn sm green" onclick="setStatus('${x.username}','active')">${ic("check")} ${x.status === "pending" ? t("Approve", "موافقة") : t("Turn on", "تفعيل")}</button>`}${x.username !== u.username && !x.demo ? ` <button class="btn sm ghost" onclick="removeUser('${x.username}')">🗑️</button>` : ""}</td></tr>`).join("")}</table></div>
    `; }
  if (tab === "biz") body = DB.businesses.slice().sort((a, b) => (b.closing ? 1 : 0) - (a.closing ? 1 : 0)).map(b => { const o = DB.users.find(x => x.username === b.owner), mg = DB.users.filter(x => x.kind === "manager" && (x.biz || []).includes(b.id)), open = DB.orders.filter(x => x.biz === b.id && ["sent", "confirmed", "ready", "return_req"].includes(x.status)).length;
    return `<div class="item ${b.closing ? "closingreq" : ""}" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${bizLogo(b, "sm")}<div style="flex:1;min-width:200px"><b>${esc(bname(b))}</b>${b.example ? ` <span class="extag">${t("test", "تجريبي")}</span>` : ""}<div class="meta">${ic("store")} ${esc(o ? o.name : b.owner)}${mg.length ? " · 🤝 " + mg.map(m => esc(m.name)).join(", ") : ""} · ${b.products.length} ${t("products", "منتجات")} · ${DB.orders.filter(x => x.biz === b.id).length} ${t("orders", "طلبات")}</div>
      ${b.closing ? `<div class="meta warnline">${ic("ban")} ${t("Asked to close", "طلب الإغلاق")} ${when(b.closing.at)} · ${esc(b.closing.reason || "")} · ${open ? t(`${open} open orders`, `${open} طلبات مفتوحة`) : t("no open orders", "لا طلبات مفتوحة")}</div>` : ""}</div>
      ${R === "support" ? `<span class="badge" style="background:${b.closed ? "#7a7a7a" : b.approved ? "#3d8b3d" : "#d68910"}">${b.closed ? t("Closed", "مغلق") : b.approved ? t("Live", "ظاهر") : t("Waiting for an admin", "بانتظار مشرف")}</span>` : b.closed ? `<span class="badge" style="background:#7a7a7a">${t("Closed", "مغلق")}</span>` : b.closing ? `<button class="btn sm" style="background:#b23b2e" onclick="closeBizConfirm('${b.id}')" ${open ? "disabled" : ""}>${t("Confirm closing", "تأكيد الإغلاق")}</button><button class="btn sm ghost" onclick="closeBizKeep('${b.id}')">${t("Keep open", "إبقاؤه مفتوحاً")}</button>`
        : b.approved ? `<span class="badge" style="background:#3d8b3d">${t("Live", "ظاهر")}</span>` : `<button class="btn sm green" onclick="approve('${b.id}')">${ic("check")} ${t("Approve (licence checked)", "موافقة (تم التحقق من الرخصة)")}</button>`}<a class="btn sm ghost" href="#/p/${b.id}" aria-label="${t("View shop", "عرض المتجر")}">${ic("eye")}</a></div>`; }).join("");
  if (tab === "fests") body = `<div class="ptools"><h2>${ic("calendar")} ${t("Markets and festivals", "الأسواق والمهرجانات")}</h2><button class="btn sm green" onclick="S.addPick='market';S.addKind='market';S.atab='users';render();setTimeout(()=>{const f=$('addform');if(f)f.scrollIntoView({behavior:'smooth'})},80)">${ic("plus")} ${t("Add a market", "إضافة سوق")}</button></div>` + festSorted().map(f => festRow(f, R === "admin" ? true : "support")).join("");
  if (tab === "orders") { const team = teamBiz(), rows = DB.businesses.filter(b => !b.closed).map(b => { const O = DB.orders.filter(o => o.biz === b.id); return [b, O.length, O.filter(o => ["sent", "confirmed", "ready", "return_req"].includes(o.status)).length, O.filter(o => o.status === "done").length]; });
    body = `<div class="realnote">${ic("shield")}<p>${t("For privacy, the Zabayen team sees only the number of orders for each business. Full order details (names, mobiles, addresses) show only for businesses the team manages with the owner's agreement.", "للخصوصية، يرى فريق زباين عدد الطلبات فقط لكل مشروع. وتظهر تفاصيل الطلبات الكاملة (الأسماء والأرقام والعناوين) فقط للمشاريع التي يديرها الفريق بموافقة صاحبها.")}</p></div>
      <div class="scroll"><table class="t"><tr><th>${t("Business", "المشروع")}</th><th>${t("Orders", "الطلبات")}</th><th>${t("Open", "مفتوحة")}</th><th>${t("Delivered", "مسلّمة")}</th><th></th></tr>${rows.map(([b, n, o, d]) => `<tr><td>${bizLogo(b, "xs")} ${esc(bname(b))}</td><td>${n}</td><td>${o}</td><td>${d}</td><td>${team.includes(b.id) ? `<span class="pill">🤝 ${t("managed by the team", "يديره الفريق")}</span>` : ""}</td></tr>`).join("")}</table></div>
      ${team.map(id => `<h3 class="mh">${ic("receipt")} ${esc(bname(biz(id)))} · ${t("managed by the Zabayen team", "يديره فريق زباين")}</h3>` + DB.orders.filter(o => o.biz === id).slice(-10).reverse().map(o => orderItem(o, "", true)).join("")).join("")}`; }
  return `<div class="adminbar">${ic("control")} ${t("Logged in as", "مسجّل باسم")} <b>${esc(u.name)}</b>${u.position ? " · " + esc(u.position) : ""}<span class="others">${t("Admins", "المشرفون")}: ${admins.map(a => `<span class="achip ${a.username === u.username ? "me" : ""}">${esc(a.name.split(" ")[0])}</span>`).join("")}</span> ${R === "admin" ? "" : "<!--"}<button class="btn ghost sm" onclick="if(confirm(t('Reset demo data?','إعادة ضبط البيانات التجريبية؟'))){Promise.resolve(seed()).then(()=>{logout();});}">${ic("repeat")} ${t("Reset demo data", "إعادة ضبط البيانات")}</button>${R === "admin" ? "" : "-->"}</div>
    <div class="kpis"><div class="kpi"><b>${DB.businesses.length}</b>${t("businesses", "مشاريع")}</div><div class="kpi"><b>${DB.users.length}</b>${t("accounts", "حسابات")}</div><div class="kpi bad"><b>${pend}</b>${t("waiting for approval", "بانتظار الموافقة")}</div><div class="kpi"><b>${DB.orders.length}</b>${t("orders", "طلبات")}</div></div>
    <div class="tabs">${(R === "support" ? [["add", "plus", "Add", "إضافة"], ["biz", "store", "Businesses", "المشاريع"], ["fests", "calendar", "Markets and festivals", "الأسواق والمهرجانات"]] : [["users", "users", "People and access", "الأشخاص والصلاحيات"], ["biz", "store", "Businesses", "المشاريع"], ["fests", "calendar", "Festivals", "المهرجانات"], ["orders", "receipt", "Orders", "الطلبات"]]).map(([k, i, en, ar]) => `<button class="tab ${tab === k ? "on" : ""}" onclick="S.atab='${k}';render()">${ic(i)} ${t(en, ar)}</button>`).join("")}</div>${tab === "users" || tab === "add" ? adminAdd() : ""}${tab === "add" ? "" : `<div class="card">${body}</div>`}`;
};
VIEWS.site = function () {
  if (role() !== "admin") return VIEWS.login();
  const SI = DB.site = DB.site || { hide: {}, banner: {}, featured: {} }, sec = [["how", "list", "How it works", "كيف يعمل"], ["numbers", "chart", "Numbers (businesses, saves, orders, came back)", "الأرقام (المشاريع، الحفظ، الطلبات، العائدون)"], ["festivals", "calendar", "Festivals and markets", "المهرجانات والأسواق"], ["join", "heart", "Join free card", "بطاقة التسجيل المجاني"], ["businesses", "store", "Home businesses", "المشاريع المنزلية"]];
  const B = SI.banner || {}, F = SI.featured || {};
  return `<div class="adminbar">${ic("home")} ${t("Site settings", "إعدادات الموقع")} <span class="note">${t("Changes show on the home page straight away.", "التغييرات تظهر في الرئيسية مباشرة.")}</span><a class="btn sm ghost" style="margin-inline-start:auto" href="#/" onclick="S.sitePrev=1">${ic("eye")} ${t("See the home page", "شوف الرئيسية")}</a></div>
    <div class="sitegrid"><div class="card"><h2>${ic("eye")} ${t("Show or hide sections", "إظهار أو إخفاء الأقسام")}</h2><p class="note">${t("The top of the home page (title and logo) always shows.", "أعلى الرئيسية (العنوان والشعار) يظهر دائماً.")}</p>
      ${sec.map(([k, i, en, ar]) => `<label class="switchrow"><span>${ic(i)} ${t(en, ar)}</span><input type="checkbox" class="sw" ${SI.hide && SI.hide[k] ? "" : "checked"} onchange="siteSet('hide','${k}',!this.checked)"><i></i></label>`).join("")}</div>
    <div class="card"><h2>${ic("bell")} ${t("Announcement bar", "شريط الإعلان")}</h2><p class="note">${t("A line at the very top of the home page, e.g. a new market or a holiday break.", "سطر أعلى الرئيسية، مثل سوق جديد أو إجازة.")}</p>
      <label class="switchrow"><span>${t("Show the announcement", "أظهر الإعلان")}</span><input type="checkbox" class="sw" id="bnOn" ${B.on ? "checked" : ""}><i></i></label>
      <label>${t("Text in English", "النص بالإنجليزي")}</label><input id="bnEn" value="${esc(B.en || "")}" maxlength="120" placeholder="Meet 4 home businesses at Liwa Village this weekend">
      <label>${t("Text in Arabic", "النص بالعربي")}</label><input id="bnAr" dir="rtl" value="${esc(B.ar || "")}" maxlength="120" placeholder="قابل ٤ مشاريع منزلية في قرية ليوا هالويكند">
      <div class="two"><div><label>${t("Link (optional)", "الرابط (اختياري)")}</label><input id="bnLink" value="${esc(B.link || "")}" placeholder="#/f/liwa2027"></div><div><label>${t("Colour", "اللون")}</label><select id="bnTone">${[["sand", "Sand", "رملي"], ["green", "Green", "أخضر"], ["brown", "Brown", "بني"]].map(([v, en, ar]) => `<option value="${v}" ${B.tone === v ? "selected" : ""}>${t(en, ar)}</option>`).join("")}</select></div></div>
      <button class="btn" style="margin-top:10px" onclick="siteBanner()">${ic("check")} ${t("Save announcement", "حفظ الإعلان")}</button></div>
    <div class="card"><h2>${ic("star")} ${t("Featured on the home page", "مميز في الرئيسية")}</h2><p class="note">${t("Add a highlight under the top of the home page.", "أضف تمييزاً تحت أعلى الرئيسية.")}</p>
      <label>${t("Featured business", "مشروع مميز")}</label><select onchange="siteSet('featured','biz',this.value)"><option value="">${t("None", "بدون")}</option>${DB.businesses.filter(live).map(b => `<option value="${b.id}" ${F.biz === b.id ? "selected" : ""}>${esc(bname(b))}</option>`).join("")}</select>
      <label>${t("Featured festival or market", "مهرجان أو سوق مميز")}</label><select onchange="siteSet('featured','fest',this.value)"><option value="">${t("None", "بدون")}</option>${festSorted().filter(f => festState(f) !== "ended").map(f => `<option value="${f.id}" ${F.fest === f.id ? "selected" : ""}>${esc(t(f.en, f.ar))}</option>`).join("")}</select></div></div>`;
};
function siteSet(group, key, val) { DB.site[group] = DB.site[group] || {}; DB.site[group][key] = val; DB.site.at = iso(NOW()); DB.site.by = me().username; save(); toast("✔", t("Saved. The home page is updated.", "تم الحفظ وتحدّثت الرئيسية.")); }
function siteBanner() { DB.site.banner = { on: $("bnOn").checked, en: $("bnEn").value.trim(), ar: $("bnAr").value.trim(), link: $("bnLink").value.trim(), tone: $("bnTone").value }; save(); toast("✔", t("Announcement saved.", "تم حفظ الإعلان.")); }
function teamBiz() { const ids = new Set(); DB.users.filter(x => ["admin", "support"].includes(x.kind) || x.rel === "zteam").forEach(x => (x.biz || []).forEach(id => ids.add(id))); return [...ids].filter(id => biz(id)); }
function closeBizConfirm(id) {
  const b = biz(id); if (!confirm(t(`Close ${bname(b)} for good? Its products, photos and customer list are deleted. Past orders keep only items and totals for the buyers.`, `إغلاق ${bname(b)} نهائياً؟ تُحذف منتجاته وصوره وقائمة زبائنه، وتبقى الطلبات السابقة بالمنتجات والمبالغ فقط للمشترين.`))) return;
  Object.assign(b, { closed: true, paused: true, closing: null, products: b.products.map(x => Object.assign(x, { photos: [], available: false })), socials: [], whatsapp: "", email: "", logo: "", bank: null });
  DB.gifts = DB.gifts.filter(g => g.biz !== id); DB.festivals.forEach(f => f.apps = f.apps.filter(a => a.biz !== id));
  DB.users.forEach(u => { if ((u.biz || []).includes(id)) { u.biz = u.biz.filter(x => x !== id); if (!u.biz.length && ["owner", "manager"].includes(u.kind)) u.status = "disabled"; } });
  save(); toast("✔", t("The business account is closed.", "تم إغلاق حساب المشروع.")); render();
}
function closeBizKeep(id) { const b = biz(id); b.closing = null; b.paused = false; save(); toast("✔", t("The business stays open.", "المشروع باقٍ مفتوحاً.")); render(); }
function approve(id) { biz(id).approved = true; save(); toast("✔", t("Business approved and visible to buyers.", "تمت الموافقة على المشروع وأصبح ظاهراً.")); render(); }
function removeUser(un) { if (!confirm(t("Remove this account?", "حذف هذا الحساب؟"))) return; DB.users = DB.users.filter(x => x.username !== un); save(); render(); }

/* ---------- sign in / join ---------- */
VIEWS.login = function () {
  const mode = S.staffReq ? "staff" : S.showRegister ? "join" : "in";
  if (mode === "join" && S.loginKind === "owner") return VIEWS.joinbiz();
  const k = ["manager", "organiser", "admin"].includes(S.loginKind) ? S.loginKind : "manager";
  const tabs = `<div class="authtabs"><button class="${mode === "in" ? "on" : ""}" onclick="S.showRegister=false;S.staffReq=false;render()">${t("Sign in", "الدخول")}</button><button class="${mode === "join" ? "on" : ""}" onclick="S.showRegister=true;S.staffReq=false;S.loginKind='buyer';render()">${t("Join free", "سجّل مجاناً")}</button></div>`;
  const user = `<label>${t("Username", "اسم المستخدم")}</label><input id="lUser" autocomplete="username" autocapitalize="none" spellcheck="false">`;
  const pass = ev => `<label>${t("Password", "كلمة المرور")}</label><div class="pw"><input id="lPass" type="password" autocomplete="${mode === "in" ? "current-password" : "new-password"}" onkeydown="if(event.key==='Enter')${ev}"><button type="button" class="pweye" onclick="const i=$('lPass');i.type=i.type==='password'?'text':'password'" aria-label="${t("Show password", "إظهار كلمة المرور")}">${ic("eye")}</button></div>`;
  let head, body;
  if (mode === "in") {
    head = [ic("lock", "big"), t("Welcome back", "أهلاً بعودتك"), t("Sign in with your username and password. Zabayen opens the right page for your account.", "ادخل باسم المستخدم وكلمة المرور. زباين يفتح لك الصفحة المناسبة لحسابك.")];
    body = `${user}${pass("doLogin()")}<button class="btn w green" style="margin-top:14px" onclick="doLogin()">${t("Sign in", "الدخول")}</button>
      <p class="note center">${t("No account? You can still order.", "ما عندك حساب؟ تقدر تطلب عادي.")} <a href="#/businesses">${t("Browse businesses", "تصفح المشاريع")}</a></p>`;
  } else if (mode === "join") {
    head = [ic("heart", "big"), t("Join Zabayen free", "انضم إلى زباين مجاناً"), t("Keep your favourite businesses, products and festivals in one place, order again in one tap, and get loyalty and birthday gifts.", "احفظ مشاريعك ومنتجاتك ومهرجاناتك المفضلة في مكان واحد، واطلب مرة ثانية بضغطة، واحصل على هدايا الولاء وعيد الميلاد.")];
    body = `<label>${t("Your name", "اسمك")}</label><input id="rName" autocomplete="name">${user}${pass("doRegister()")}
      <div class="two"><div><label>${t("Mobile", "الجوال")}</label><input id="rMobile" inputmode="tel" autocomplete="tel" placeholder="05x xxx xxxx"></div><div><label>${t("Birthday (optional)", "تاريخ الميلاد (اختياري)")}</label><input id="rDob" type="date"></div></div>
      <label class="check"><input type="checkbox" id="rDobOk"> ${t("Businesses I order from may see my birthday to send a greeting or gift.", "يمكن للمشاريع التي أطلب منها رؤية تاريخ ميلادي لإرسال تهنئة أو هدية.")}</label>
      <p class="note" style="margin:4px 0 0">${ic("lock")} ${t("Your mobile goes only to businesses you order from.", "رقمك يذهب فقط للمشاريع التي تطلب منها.")}</p>
      <button class="btn w green" style="margin-top:14px" onclick="doRegister()">${t("Create my free account", "أنشئ حسابي المجاني")}</button>
      <button class="btn w ghost" style="margin-top:8px" disabled>G ${t("Continue with Google (coming soon)", "المتابعة بحساب Google (قريباً)")}</button>
      <p class="note center">${t("You can delete your account any time from Profile.", "تقدر تحذف حسابك في أي وقت من صفحة حسابي.")}</p>`;
  } else {
    head = [ic("users", "big"), t("Request access", "طلب صلاحية دخول"), t("For business managers, festival organisers and the Zabayen team. Every request is checked before it works.", "لمدراء حسابات المشاريع ومنظمي المهرجانات وفريق زباين. يُراجع كل طلب قبل تفعيله.")];
    const opt = r => `<button type="button" class="seg ${k === r ? "on" : ""}" onclick="S.loginKind='${r}';render()">${ic(ROLES[r].i)} ${t(ROLES[r].en, ROLES[r].ar)}</button>`;
    body = `<label>${t("Access needed", "نوع الدخول")}</label><div class="segs">${opt("manager")}${opt("organiser")}${opt("admin")}</div><p class="note" style="margin:4px 0 0">${esc(t(...ROLES[k].d))}</p>
      <label>${t("Full name", "الاسم الكامل")}</label><input id="rName" autocomplete="name">
      ${k === "manager" ? `<label>${t("Which business?", "أي مشروع؟")}</label><select id="rBiz">${DB.businesses.filter(live).map(b => `<option value="${b.id}">${esc(bname(b))}</option>`).join("")}</select><label>${t("Your relation to the owner", "صلتك بصاحب المشروع")}</label><input id="rPos" placeholder="${t("e.g. Son of the owner", "مثال: ابن صاحبة المشروع")}">`
        : k === "organiser" ? `<label>${t("Festival or organisation name", "اسم المهرجان أو الجهة")}</label><input id="rPos" placeholder="${t("e.g. Liwa events team", "مثال: فريق فعاليات ليوا")}">`
        : `<label>${t("Position in the Zabayen team", "منصبك في فريق زباين")}</label><input id="rPos" placeholder="${t("e.g. Business support", "مثال: دعم المشاريع")}">`}
      ${user}${pass("doRegister()")}<button class="btn w" style="margin-top:14px" onclick="doRegister()">${t("Send request", "أرسل الطلب")}</button>`;
  }
  return `<div class="auth"><div class="authcard"><div class="authhead"><span class="bigic">${head[0]}</span><h2>${head[1]}</h2><p>${head[2]}</p></div>
    ${mode === "staff" ? `<button class="linkbtn" onclick="S.staffReq=false;render()">${ic("arrow", "flip")} ${t("Back to sign in", "رجوع للدخول")}</button>` : tabs}
    <div class="authform">${body}</div>
    ${mode !== "staff" ? `<div class="authmore"><button class="linkbtn" onclick="S.staffReq=false;S.loginKind='owner';S.showRegister=true;render()">${ic("store")} ${t("Have a home business? Register it free", "عندك مشروع منزلي؟ سجّله مجاناً")}</button>
      <button class="linkbtn small" onclick="S.staffReq=true;S.showRegister=false;S.loginKind='organiser';render()">${t("Festival organiser, business manager or Zabayen team? Request access", "منظم مهرجان أو مدير مشروع أو من فريق زباين؟ اطلب الدخول")}</button></div>` : ""}</div></div>`;
};
VIEWS.joinbiz = function () {
  return `<div class="auth wide"><div class="authcard"><div class="authhead"><span class="bigic">${ic("store", "big")}</span><h2>${t("Register your home business", "سجّل مشروعك المنزلي")}</h2><p>${t("Your QR card is made straight away. We check your licence, then your shop goes live. Free during the pilot.", "بطاقة QR تجهز فوراً. نتحقق من رخصتك ثم يظهر متجرك. مجاني خلال التجربة.")}</p></div>
    ${isBuyer() ? `<a class="linkbtn" href="#/festivals">${ic("arrow", "flip")} ${t("Back", "رجوع")}</a>` : `<button class="linkbtn" onclick="S.showRegister=false;S.loginKind='buyer';render()">${ic("arrow", "flip")} ${t("Back to sign in", "رجوع للدخول")}</button>`}
    <div class="authform"><h3 class="fsec">${ic("store")} ${t("Your business", "مشروعك")}</h3>
    <div class="two"><div><label>${t("Business name", "اسم المشروع")} <span class="req">*</span></label><input id="bName" required></div><div><label>${t("Category", "الفئة")}</label><select id="bCat">${Object.entries(ZABAYEN.categories).map(([k, v]) => `<option value="${k}">${v.icon} ${t(v.en, v.ar)}</option>`).join("")}</select></div>
    <div><label>${t("Area", "المنطقة")}</label><select id="bArea">${Object.entries(ZABAYEN.areas).map(([k, v]) => `<option value="${k}">${t(v.en, v.ar)}</option>`).join("")}</select></div><div><label>${t("Shop address or pickup point", "عنوان المتجر أو نقطة الاستلام")}</label><input id="bAddr"></div>
    <div><label>${t("Mobile / WhatsApp (optional)", "الجوال / واتساب (اختياري)")}</label><input id="bWa" inputmode="tel" placeholder="05x xxx xxxx"></div><div><label>${t("Email (optional)", "البريد الإلكتروني (اختياري)")}</label><input id="bEmail" type="email" placeholder="name@example.com"></div></div>
    <label>${t("Logo (optional)", "الشعار (اختياري)")}</label><div class="logopick"><span id="bLogoPrev" class="blogo big" style="--c:#6B3E26">${ic("image")}</span><input id="bLogo" type="file" accept="image/*" onchange="pickLogo(this)"></div>
    <label>${t("One line about your business", "سطر عن مشروعك")}</label><input id="bStory" placeholder="${t("e.g. Fresh luqaimat made at home for gatherings", "مثال: لقيمات طازجة من البيت للعزايم")}">
    ${socEditor(S.socDraft || [{ type: "instagram", url: "" }])}
    ${isBuyer() ? `<h3 class="fsec">${ic("user")} ${t("Your account", "حسابك")}</h3><p class="note">${avatar(me().photo, me().name, "sm")} ${t(`Signed in as ${esc(me().name)}. Your business is added to this account, and you can still shop as a buyer. Switch any time from Profile.`, `مسجّل باسم ${esc(me().name)}. يُضاف مشروعك لهذا الحساب، وتقدر تتسوق كمشتري. بدّل في أي وقت من حسابي.`)}</p>` : `
    <h3 class="fsec">${ic("user")} ${t("Your account", "حسابك")}</h3><div class="two"><div><label>${t("Your name", "اسمك")} <span class="req">*</span></label><input id="rName"></div><div><label>${t("Username", "اسم المستخدم")} <span class="req">*</span></label><input id="lUser" autocapitalize="none"></div></div>
    <label>${t("Password", "كلمة المرور")} <span class="req">*</span></label><div class="pw"><input id="lPass" type="password" autocomplete="new-password"><button type="button" class="pweye" onclick="const i=$('lPass');i.type=i.type==='password'?'text':'password'" aria-label="${t("Show password", "إظهار كلمة المرور")}">${ic("eye")}</button></div>`}
    <p class="note">${t("Selling online in Abu Dhabi needs a Tajer licence. We will ask for it before your shop goes live.", "البيع عبر الإنترنت في أبوظبي يحتاج رخصة تاجر، وبنطلبها قبل تفعيل متجرك.")}</p>
    <button class="btn w green" style="margin-top:12px" onclick="doRegisterBiz()">${ic("store")} ${t("Register my business", "سجّل مشروعي")}</button></div></div></div>`;
};
let NEWLOGO = "";
async function pickLogo(inp) { const f = inp.files && inp.files[0]; if (!f) return; try { NEWLOGO = await compress(f, 360); $("bLogoPrev").outerHTML = `<img id="bLogoPrev" class="blogo big" src="${NEWLOGO}" alt="">`; } catch (e) { toast("📷", t("This picture could not be opened.", "ما قدرنا نفتح الصورة.")); } }
function doLogin() {
  const un = $("lUser").value.trim().toLowerCase(), pw = $("lPass").value, u = DB.users.find(x => x.username === un);
  if (!u || u.hash !== hashPw(un, pw)) return toast(t("Sign in", "الدخول"), t("Wrong username or password.", "اسم المستخدم أو كلمة المرور غير صحيحة."));
  if (u.status === "pending") return toast("⏳", t("Your account is waiting for approval.", "حسابك بانتظار الموافقة."));
  if (u.status === "disabled") return toast("⛔", t("This account was stopped.", "تم إيقاف هذا الحساب."));
  const rs = (u.roles || []).filter(r => ROLES[r]);
  if (!rs.length) return toast("⚠️", t("This account has no access yet. Ask an admin.", "هذا الحساب ما له صلاحية بعد. تواصل مع المشرف."));
  if (rs.length > 1) return chooseRole(u, rs);
  startAs(un, rs[0]);
}
function regBase() {
  const name = $("rName").value.trim(), un = $("lUser").value.trim().toLowerCase(), pw = $("lPass").value;
  if (!name || !un || !pw) { toast(t("Almost there", "باقي خطوة"), t("Fill in name, username and password.", "اكتب الاسم واسم المستخدم وكلمة المرور.")); return null; }
  if (!/^[a-z0-9._-]{3,20}$/.test(un)) { toast(t("Username", "اسم المستخدم"), t("Use 3 to 20 English letters or numbers.", "استخدم من 3 إلى 20 حرفاً إنجليزياً أو رقماً.")); return null; }
  if (pw.length < 6) { toast(t("Password", "كلمة المرور"), t("At least 6 characters.", "6 أحرف على الأقل.")); return null; }
  if (DB.users.some(x => x.username === un)) { toast(t("Username", "اسم المستخدم"), t("This username is taken.", "اسم المستخدم مستخدم من قبل.")); return null; }
  return { name: name.slice(0, 60), username: un, hash: hashPw(un, pw), createdAt: iso(NOW()), mobile: "", position: "", biz: [], dob: "", dobOk: false, contact: "whatsapp", photo: "", addr: null };
}
function doRegister() {
  const k = S.staffReq ? (["manager", "organiser", "admin"].includes(S.loginKind) ? S.loginKind : "manager") : "buyer", b = regBase(); if (!b) return; const v = id => (($(id) || {}).value || "").trim();
  if (k === "buyer") { DB.users.push(Object.assign(b, { kind: "buyer", roles: ["buyer"], mobile: v("rMobile"), dob: v("rDob"), dobOk: !!($("rDobOk") || {}).checked, status: "active" })); save(); S.showRegister = false; return startAs(b.username, "buyer"); }
  DB.users.push(Object.assign(b, { kind: k, roles: [k], biz: k === "manager" ? [v("rBiz")] : [], position: v("rPos"), status: "pending" })); save(); S.staffReq = false;
  modal(`<div class="welcome"><div class="wic">📨</div><h2>${t("Request sent", "تم إرسال الطلب")}</h2><p>${k === "manager" ? t("The business owner or a Zabayen admin will give you access. Then sign in with the same username.", "سيعطيك صاحب المشروع أو مشرف زباين الصلاحية، ثم ادخل بنفس اسم المستخدم.") : t("A Zabayen admin will approve you. Then sign in with the same username.", "سيوافق عليك مشرف في زباين، ثم ادخل بنفس اسم المستخدم.")}</p><button class="btn w" onclick="closeModal();render()">${t("OK", "حسناً")}</button></div>`);
}
function doRegisterBiz() {
  const v = id => (($(id) || {}).value || "").trim();
  if (!v("bName")) { $("bName").focus(); return toast("🧺", t("Write the business name.", "اكتب اسم المشروع.")); }
  if (v("bEmail") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("bEmail"))) return toast("✉️", t("Check the email address.", "تأكد من البريد الإلكتروني."));
  const me0 = isBuyer() ? me() : null, b = me0 || regBase(); if (!b) return;
  const id = (v("bName").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 14) || "biz") + Math.floor(Math.random() * 90 + 10), wa = v("bWa");
  DB.businesses.push({ id, owner: b.username, en: v("bName"), ar: v("bName"), cat: v("bCat"), area: v("bArea"), whatsapp: wa ? "971" + wa.replace(/\D/g, "").replace(/^0/, "") : "", email: v("bEmail"), logo: NEWLOGO, color: CATC[v("bCat")] || "#6B3E26", paused: false, socials: readSoc(),
    address: v("bAddr"), addressAr: v("bAddr"), map: "https://maps.google.com/?q=" + encodeURIComponent(v("bAddr") || L(area(v("bArea")))),
    storyEn: v("bStory"), storyAr: v("bStory"), approved: false, example: false, createdAt: iso(NOW()), bank: null, loyalty: { every: 5, gift: { en: "a free gift", ar: "هدية مجانية" } }, products: [] });
  NEWLOGO = "";
  if (me0) { me0.roles = [...new Set((me0.roles || ["buyer"]).concat("owner"))]; me0.biz = [...new Set((me0.biz || []).concat(id))]; save(); S.tab = "qr"; startAs(me0.username, "owner"); return; }
  DB.users.push(Object.assign(b, { kind: "owner", roles: ["owner"], biz: [id], mobile: wa, status: "active" })); save(); S.showRegister = false; S.tab = "qr";
  startAs(b.username, "owner");
}
function chooseRole(u, rs) {
  modal(`<h2>${t(`Welcome, ${esc(u.name)}`, `أهلاً ${esc(u.name)}`)}</h2><p>${t("Continue as:", "تابع بصفتك:")}</p>
    ${rs.map(r => `<button class="type" style="width:100%;margin-bottom:10px" onclick="startAs('${u.username}','${r}')"><span class="ric">${ic(ROLES[r].i)}</span><b>${t(ROLES[r].en, ROLES[r].ar)}</b></button>`).join("")}`);
}
function greet() { const h = new Date().getHours(); return h < 12 ? t("Good morning", "صباح الخير") : t("Good evening", "مساء الخير"); }
function startAs(un, r) {
  S.session = { username: un, role: r }; store.set("dy_session", S.session); closeModal(); S.view = "owner"; S.tab = r === "owner" && S.tab === "qr" ? "qr" : "orders"; S.atab = "users"; S.cartFor = null;
  location.hash = { admin: "#/admin", support: "#/admin", owner: "#/biz", manager: "#/biz", buyer: "#/saved", organiser: "#/fest" }[r]; render();
  welcome(r);
}
/* welcome: the person's photo, or the business logo; if there is none, they can add it here */
function welcome(r) {
  const u = me(), first = esc(u.name.split(" ")[0]), p = ["owner", "manager"].includes(r) ? myBiz() : null;
  const pic = p ? p.logo : u.photo, kind = p ? "logo" : "photo";
  const face = pic ? `<img class="wav" src="${pic}" alt="">` : `<label class="wav add">${ic("image")}<span>${p ? t("Add your logo", "أضف شعارك") : t("Add your photo", "أضف صورتك")}</span><input type="file" accept="image/*" hidden onchange="setPic(this,'${kind}',true)"></label>`;
  const favN = savedBy(u.username).length + DB.favs.filter(f => f.user === u.username).length, cartN = Object.keys(DB.carts[u.username] || {}).length, onway = DB.orders.filter(o => o.username === u.username && o.status === "ready").length;
  const body = {
    buyer: () => [t(`${greet()}, ${first}!`, `${greet()} يا ${first}!`), t("Good to see you again. Your favourite home businesses are waiting.", "حيّاك الله من جديد. مشاريعك المنزلية المفضلة بانتظارك."), `<button class="btn green" onclick="closeModal()">${ic("heart")} ${t("My favourites", "مفضلتي")}</button><a class="btn ghost" href="#/businesses" onclick="closeModal()">${ic("store")} ${t("Browse businesses", "تصفح المشاريع")}</a>`],
    owner: () => { const o = DB.orders.filter(x => x.biz === p.id && ["sent", "confirmed", "ready", "return_req"].includes(x.status)).length; return [t(`${greet()}, ${first}`, `${greet()} يا ${first}`), p.approved ? t(`${o} open orders and ${DB.saves.filter(s => s.biz === p.id && NOW() - new Date(s.at) < 7 * DAY).length} new saves this week for ${bname(p)}.`, `${o} طلبات مفتوحة و${DB.saves.filter(s => s.biz === p.id && NOW() - new Date(s.at) < 7 * DAY).length} حفظ جديد هذا الأسبوع لـ${bname(p)}.`) : t("Your QR card is ready. We will check your licence and turn your shop on soon.", "بطاقة QR جاهزة. سنتحقق من رخصتك ونفعّل متجرك قريباً."), `<button class="btn" onclick="closeModal()">${ic("store")} ${t("Open my business", "افتح مشروعي")}</button>`]; },
    manager: () => [t(`${greet()}, ${first}`, `${greet()} يا ${first}`), t(`You are managing ${bname(p)}.`, `أنت تدير ${bname(p)}.`), `<button class="btn" onclick="closeModal()">${ic("users")} ${t("Start", "ابدأ")}</button>`],
    organiser: () => { const mine = DB.festivals.filter(f => f.organiser === u.username), w = mine.reduce((a, f) => a + f.apps.filter(x => x.status === "pending").length, 0);
      return [t(`${greet()}, ${first}`, `${greet()} يا ${first}`), t(`You have ${mine.length} festivals and ${w} businesses waiting for your answer.`, `عندك ${mine.length} مهرجانات و${w} مشاريع بانتظار ردك.`), `<button class="btn" onclick="closeModal()">${ic("calendar")} ${t("My festivals", "مهرجاناتي")}</button>`]; },
    support: () => [t(`${greet()}, ${first}`, `${greet()} يا ${first}`), t("Add home businesses and markets, and follow the festivals.", "أضف المشاريع المنزلية والأسواق، وتابع المهرجانات."), `<button class="btn" onclick="closeModal()">${ic("plus")} ${t("Start adding", "ابدأ الإضافة")}</button>`],
    admin: () => [t(`${greet()}, ${first}`, `${greet()} يا ${first}`), t(`${DB.users.filter(x => x.status === "pending").length} people and ${DB.businesses.filter(b => !b.approved).length} businesses wait for approval. ${DB.businesses.filter(b => b.closing).length} closing requests.`, `${DB.users.filter(x => x.status === "pending").length} أشخاص و${DB.businesses.filter(b => !b.approved).length} مشاريع بانتظار الموافقة. ${DB.businesses.filter(b => b.closing).length} طلبات إغلاق.`), `<button class="btn" onclick="closeModal()">${ic("control")} ${t("Open the control room", "افتح غرفة التحكم")}</button>`]
  }[r]();
  modal(`<div class="welcome">${face}<div class="note">${t(ROLES[r].en, ROLES[r].ar)}${p ? " · " + esc(bname(p)) : ""}</div><h2>${body[0]}</h2><p>${body[1]}</p><div class="row" style="justify-content:center">${body[2]}</div>${pic ? "" : `<p class="note small">${t("Optional. You can add or change it later in Profile.", "اختياري. تقدر تضيفه أو تغيّره لاحقاً من حسابي.")}</p>`}</div>`);
}
function logout() { closeModal(); S.session = null; S.cartFor = null; S.drawer = null; store.set("dy_session", null); location.hash = "#/"; render(); }

/* ---------- festivals and markets ---------- */
/* The festivals are real (names, dates, places and official sources), but they are not registered with Zabayen.
   The home businesses shown at them are test data. One test event shows how an organiser uses Zabayen. */
const dayStart = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
function seedFestivals() {
  return ZABAYEN.festivals.map(f => { const s = new Date(f.start + "T00:00").getTime(), e = new Date(f.end + "T00:00").getTime();
    const apps = f.joined.map(b => ({ biz: b, status: "accepted", at: iso(s - 20 * DAY), needs: "stall", note: "", test: true }))
      .concat(f.waiting.map(b => ({ biz: b, status: "pending", at: iso(NOW() - 2 * DAY), needs: "table", note: "", test: true })));
    return { id: f.id, en: f.en, ar: f.ar, place: f.place, placeAr: f.placeAr, emirate: f.emirate, map: f.map, start: iso(s), end: iso(e), hours: f.hours, hoursAr: f.hoursAr,
      stalls: f.stalls || 0, fee: f.fee, feeAr: f.feeAr, by: f.by, byAr: f.byAr, about: f.about, aboutAr: f.aboutAr, site: f.site || "", source: f.source || "",
      real: !f.test, test: !!f.test, regOpen: e + DAY > NOW(), regLink: "", organiser: f.organiser || "", example: !!f.test, apps }; });
}
/* data saved by an older version: real festivals replace the made-up ones, and the Version 6 examples are added */
function upgradeData() {
  let ch = false;
  if (!DB.festivals || (DB.ver || 0) < 6) { const own = (DB.festivals || []).filter(f => !f.example && !f.real); DB.festivals = seedFestivals().concat(own); ch = true; }
  const n0 = DB.users.length; DB.users = DB.users.filter(u => !(u.demo && u.username === "judge")); if (DB.users.length !== n0) ch = true;
  ZABAYEN.demoAccounts.filter(a => !DB.users.some(u => u.username === a.username)).forEach(a => { DB.users.push(mkUser(a)); ch = true; });
  (DB.events || []).forEach(e => { if (e.fest === undefined || ["wintersouq", "heritagenights", "mirfasea", "ruwaisfair"].includes(e.fest)) { e.fest = /Liwa Village/.test(e.where || "") ? "liwa2027" : ""; ch = true; } });
  if ((DB.ver || 0) < 6) { seedV6(); ch = true; }
  if ((DB.ver || 0) < 7) { upgradeV7(); ch = true; }
  if ((DB.ver || 0) < 9) { upgradeV9(); ch = true; }
  if (ch) save();
}
/* Version 7: support accounts, the team manages one business (with the owner's agreement), site settings, and old names in saved data */
function upgradeV7() {
  DB.users.forEach(u => { if (u.demo && u.username === "support") { u.kind = "support"; u.roles = ["support"]; }
    if (u.demo && u.username === "admin" && !(u.biz || []).length) u.biz = ["nahal"]; });
  DB.site = DB.site || { hide: {}, banner: { on: false, en: "", ar: "", link: "", tone: "sand" }, featured: { biz: "", fest: "" } };
  const fix = x => typeof x === "string" ? x.replace(/Dayem/g, "Zabayen").replace(/دايم/g, "زباين") : Array.isArray(x) ? x.map(fix) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "hash" || /^data:/.test(v) ? v : fix(v)])) : x;
  ["users", "businesses", "festivals", "events"].forEach(k => { if (DB[k]) DB[k] = fix(DB[k]); });
  DB.ver = 7;
}

/* Version 9: product photos and details from the Zabayen example catalogue for the 5 example businesses.
   Photos are AI concept pictures (assets/products). Products the owner changed are left alone; nothing is added twice. */
const CATALOGUE_V9 = [
  ["umsaeed", "Khalas dates 1 kg", "002", "Khalas dates 1 kg", "تمر الخلاص 1 كجم", 45, null, "first10:10", "Amber dates with caramel notes, 1 kg"],
  ["umsaeed", "Khenaizi dates 1 kg", "005", "Khenaizi dates 500 g", "تمر الخنيزي 500 جم", 30, null, "", "Rich, naturally sweet reddish-brown dates, 500 g"],
  ["umsaeed", "Date paste 500 g", "043", "Date paste 500 g", "معجون التمر 500 جم", 20, null, "", "Smooth date paste for pastries and traditional desserts"],
  ["umsaeed", "Dates with tahini box", "045", "Dates with tahini box 400 g", "علبة تمر بالطحينة 400 جم", 45, null, "", "Gift box of dates filled with creamy sesame tahini"],
  ["umsaeed", "", "001", "Dabbas dates 1 kg", "تمر الدباس 1 كجم", 40, 20, "", "Small golden-brown dates, 1 kg"],
  ["umsaeed", "", "012", "Medjool dates 1 kg", "تمر المجهول 1 كجم", 45, 15, "", "Large soft dates, 1 kg"],
  ["umsaeed", "", "032", "Medjool gift box", "علبة تمر مجهول", 45, 10, "all:10", "Gift box of large dates"],
  ["umsaeed", "", "037", "Date syrup", "دبس التمر", 35, 15, "", "Sweet date syrup"],
  ["luqaimat", "Luqaimat tray (40 pcs)", "142", "Luqaimat tray (40 pcs)", "صينية لقيمات (40 حبة)", 35, null, "all:10", "Golden dumplings with date syrup"],
  ["luqaimat", "Balaleet tray", "143", "Balaleet tray", "صينية بلاليط", 40, null, "", "Sweet vermicelli with egg"],
  ["luqaimat", "Chebab (20 pcs)", "144", "Chebab (20 pcs)", "جباب (20 حبة)", 45, null, "", "Traditional pancakes"],
  ["luqaimat", "", "038", "Date maamoul", "معمول التمر", 40, 12, "", "Date-filled pastries, box"],
  ["oudmirfa", "Bukhoor 100 g", "066", "Oud muattar (bukhoor) 100 g", "عود معطر (بخور) 100 جم", 90, null, "", "Perfumed wood chips"],
  ["oudmirfa", "Oud oil 6 ml", "094", "Oud oil 6 ml", "دهن العود 6 مل", 105, null, "", "Concentrated fragrance oil"],
  ["oudmirfa", "Gift box", "241", "Bukhoor and oud oil gift box", "صندوق هدايا البخور ودهن العود", 185, 5, "first10:15", "Bukhoor 50 g, oud oil 6 ml and a traditional mabkhara in a beige and gold gift box. For Eid, weddings and Ramadan"],
  ["oudmirfa", "", "097", "Traditional mabkhara", "مبخرة تراثية", 95, 5, "", "Traditional incense burner"],
  ["nahal", "Sidr honey 500 g", "171", "Sidr honey 500 g", "عسل السدر 500 جم", 100, null, "", "Honey from Sidr blossoms"],
  ["nahal", "Samar honey 500 g", "172", "Samar honey 500 g", "عسل السمر 500 جم", 105, null, "", "Honey from Samar blossoms"],
  ["nahal", "Camel milk 1 L", "187", "Camel milk 1 L", "حليب الإبل 1 لتر", 30, null, "", "Fresh camel milk, pickup only"],
  ["nahal", "", "240", "Taste of Liwa box", "مذاق ليوا", 150, 5, "first10:15", "Dates, honey, syrup and coffee gift box"],
  ["bintsadu", "Sadu cushion cover", "107", "Sadu cushion cover", "غطاء وسادة سدو", 75, null, "", "Cushion cover with Sadu-style weave"],
  ["bintsadu", "Sadu tote bag", "108", "Sadu tote bag", "حقيبة سدو", 80, null, "", "Tote bag with Sadu-style weave"],
  ["bintsadu", "Sadu bookmark set", "109", "Sadu bookmark set", "فواصل كتب سدو", 85, null, "all:10", "Bookmark set with Sadu-style weave"],
  ["bintsadu", "", "127", "Makhrafah basket", "مخرافة", 55, 8, "", "Woven palm-leaf date basket"]
];
function upgradeV9() {
  const disc = d => { if (!d) return null; const [k, n] = d.split(":"); return k === "all" ? { pct: +n, firstN: 0, used: 0 } : { pct: +n, firstN: +k.replace("first", ""), used: 0 }; };
  CATALOGUE_V9.forEach(([bid, was, code, en, ar, price, qty, d, desc]) => {
    const p = biz(bid); if (!p) return;
    const f = { en, ar, price, desc: desc + " (AI photo)", discount: disc(d), photos: ["assets/products/DAY-" + code + ".jpg"] };
    if (was) { const x = p.products.find(y => (y.en === was || y.en === en) && !(y.photos || []).length); if (x) { Object.assign(x, f); if (qty && !x.stock) x.stock = qty; } }
    else if (!p.products.some(y => y.id === bid + "-day" + code || y.en === en)) p.products.push(Object.assign({ id: bid + "-day" + code, icon: cat(p.cat).icon, available: true, stock: qty }, f));
  });
  DB.ver = 9;
}
const fest = id => DB.festivals.find(f => f.id === id);
const festState = f => { const n = NOW(); return n < new Date(f.start).getTime() ? "soon" : n > new Date(f.end).getTime() + DAY - 1 ? "ended" : "on"; };
const festDays = f => Math.round((new Date(f.end) - new Date(f.start)) / DAY) + 1;
const festBiz = f => f.apps.filter(a => a.status === "accepted").map(a => biz(a.biz)).filter(live);
const buyerFests = un => [...new Set(DB.saves.filter(s => s.user === un && s.from).map(s => s.from).concat(DB.orders.filter(o => o.username === un && o.via).map(o => o.via)))];
function festChip(f) {
  const st = festState(f), n = NOW();
  if (st === "on") { const left = Math.ceil((new Date(f.end).getTime() + DAY - n) / DAY); return `<span class="fchip on">● ${t("On now", "قائم الآن")} · ${left === 1 ? t("last day", "آخر يوم") : t(`${left} days left`, `باقي ${left} أيام`)}</span>`; }
  if (st === "soon") { const d = Math.ceil((new Date(f.start).getTime() - n) / DAY); return `<span class="fchip soon">${ic("calendar")} ${d <= 1 ? t("Starts tomorrow", "يبدأ غداً") : t(`Starts in ${d} days`, `يبدأ بعد ${d} أيام`)}</span>`; }
  return `<span class="fchip ended">${t("Ended", "انتهى")}</span>`;
}
/* the small sign on a festival: the signed-in business is there (or was), or the buyer was there */
function festMark(f) {
  const r = role(), u = me(); if (!u) return "";
  if (["owner", "manager"].includes(r)) { const p = myBiz(), a = p && f.apps.find(x => x.biz === p.id);
    if (!a) return ""; if (a.status === "pending") return `<span class="fmark wait">⏳ ${t("Request sent", "الطلب مرسل")}</span>`;
    if (a.status === "accepted") return `<span class="fmark">${ic("check")} ${festState(f) === "ended" ? t("You were here", "كنت هنا") : t("You're in", "مشارك")}</span>`; return ""; }
  if (r === "buyer" && buyerFests(u.username).includes(f.id)) return `<span class="fmark">${ic("pin")} ${t("You were here", "كنت هنا")}</span>`;
  return "";
}
const fRange = f => `${fdate(f.start)} - ${fdate(f.end)} · ${festDays(f)} ${festDays(f) === 1 ? t("day", "يوم") : t("days", "أيام")}`;
function festCard(f) {
  const bs = festBiz(f), fav = isFav("festival", f.id);
  return `<div class="fcard ${festState(f)}" role="link" tabindex="0" onclick="location.hash='#/f/${f.id}'" onkeydown="if(event.key==='Enter')location.hash='#/f/${f.id}'"><div class="fctop">${festChip(f)}${f.test ? `<span class="extag">${t("test event", "فعالية تجريبية")}</span>` : f.onZabayen ? `<span class="realtag z">${ic("store")} ${t("on Zabayen", "في زباين")}</span>` : `<span class="realtag">${ic("check")} ${t("real dates", "تواريخ حقيقية")}</span>`}
      ${isBuyer() ? `<button class="heart sm ${fav ? "on" : ""}" onclick="toggleFav('festival','${f.id}',event)" aria-label="${t("Save festival", "احفظ المهرجان")}">${ic("heart", fav ? "fill" : "")}</button>` : ""}</div>
    <b class="fname">${esc(t(f.en, f.ar))}</b>${festMark(f)}<span class="fmeta">${ic("calendar")} ${fRange(f)}</span><span class="fmeta">${ic("pin")} ${esc(t(f.place, f.placeAr))}</span>
    <span class="fbiz"><span class="ficons">${bs.slice(0, 5).map(b => `<i title="${esc(bname(b))}">${cat(b.cat).icon}</i>`).join("")}</span>${bs.length} ${bs.length === 1 ? t("test business", "مشروع تجريبي") : t("test businesses", "مشاريع تجريبية")}</span></div>`;
}
const festSorted = () => DB.festivals.slice().sort((a, b) => ({ on: 0, soon: 1, ended: 2 }[festState(a)] - { on: 0, soon: 1, ended: 2 }[festState(b)]) || (festState(a) === "ended" ? b.start.localeCompare(a.start) : a.end.localeCompare(b.end)));
const realNote = () => `<div class="realnote">${ic("shield")}<p>${t("These festivals are real, with their real names, dates and places (each one links to its official source). They are <b>not registered with Zabayen</b> and are not partners. The home businesses shown at them are <b>test examples</b>. The one marked test event is made up, to show how an organiser uses Zabayen.", "هذه المهرجانات حقيقية بأسمائها وتواريخها وأماكنها الحقيقية (ولكل واحد رابط لمصدره الرسمي)، لكنها <b>غير مسجلة في زباين</b> وليست شريكة. والمشاريع المنزلية الظاهرة فيها <b>أمثلة تجريبية</b>. أما المعلَّمة كفعالية تجريبية فهي غير حقيقية، لعرض كيف يستخدم المنظم زباين.")}</p></div>`;
/* home page: where to find home businesses this season */
function festHome() {
  const list = festSorted().filter(f => festState(f) !== "ended").slice(0, 3);
  return `<section class="festhome"><div class="fhhead"><div><span class="fhkick">${ic("calendar")} ${t("Festivals and markets", "المهرجانات والأسواق")}</span><h2>${t("Where to meet them this season", "وين تلقاهم هالموسم")}</h2>
    <p>${t("See which festivals are on, where, for how many days, and which home businesses will be there.", "شوف أي المهرجانات قائمة، ووين، وكم يوم، وأي المشاريع المنزلية موجودة فيها.")}</p></div>
    <a class="btn ghost sm" href="#/festivals">${t("All festivals", "كل المهرجانات")} ${ic("arrow")}</a></div>
    <div class="fgrid">${list.map(festCard).join("") || `<p class="note">${t("No festivals coming up yet.", "لا توجد مهرجانات قادمة بعد.")}</p>`}</div>
    <p class="note fhcta">${ic("shield")} ${t("Real festival names and dates, not registered with Zabayen. The businesses at them are test data.", "أسماء وتواريخ مهرجانات حقيقية، غير مسجلة في زباين. والمشاريع فيها تجريبية.")}</p></section>`;
}
/* on a business page: the festivals it is at */
function findUsAt(p) {
  const fs = DB.festivals.filter(f => festState(f) !== "ended" && f.apps.some(a => a.biz === p.id && a.status === "accepted"));
  return fs.length ? `<div class="findus">${ic("pin")} <b>${t("Find us at", "تلقانا في")}:</b> ${fs.map(f => `<a href="#/f/${f.id}">${esc(t(f.en, f.ar))} <small>(${festState(f) === "on" ? t("on now", "قائم الآن") : fdate(f.start)})</small></a>`).join(" ")}</div>` : "";
}
function joinMenu() {
  const r = role(), o = (k, i, en, ar, den, dar) => `<button onclick="joinAs('${k}')"><span>${ic(i)}</span><div><b>${t(en, ar)}</b><small>${t(den, dar)}</small></div></button>`;
  const opts = !r ? o("fest", "calendar", "As a festival or market", "كمهرجان أو سوق", "Add your event and accept home businesses", "أضف فعاليتك واقبل المشاريع المنزلية") + o("biz", "store", "As a home business", "كمشروع منزلي", "Tell buyers which festivals you are at", "عرّف المشترين بالمهرجانات اللي أنت فيها")
    : r === "buyer" ? o("newbiz", "store", "Register my home business", "سجّل مشروعي المنزلي", "Keep this account for shopping too", "وتبقى تتسوق بنفس الحساب")
    : ["owner", "manager"].includes(r) ? o("biz", "store", "Join a market as my business", "انضم لسوق بمشروعي", "Choose a festival or market", "اختر مهرجاناً أو سوقاً")
    : r === "organiser" ? o("fest", "calendar", "Add a festival or market", "أضف مهرجاناً أو سوقاً", "From My festivals", "من مهرجاناتي")
    : o("market", "calendar", "Add a new market", "إضافة سوق جديد", "For an organiser who asked us", "لمنظم طلب منا") + o("teambiz", "users", "Add a business to a market", "إضافة مشروع إلى سوق", "Only businesses the team manages, with the owner's agreement", "فقط المشاريع التي يديرها الفريق، بموافقة صاحبها");
  if (r === "organiser") return `<a class="btn green" href="#/fest">${ic("plus")} ${t("Add a festival or market", "أضف مهرجاناً أو سوقاً")}</a>`;
  return `<div class="joinwrap"><button class="btn green" onclick="const m=$('jmenu');m.hidden=!m.hidden;event.stopPropagation()" aria-haspopup="true">${ic("plus")} ${["admin", "support"].includes(r) ? t("Add", "إضافة") : t("Join", "انضم")} ${ic("down")}</button><div class="jmenu" id="jmenu" hidden>${opts}</div></div>`;
}
document.addEventListener("click", () => { const m = $("jmenu"); if (m) m.hidden = true; });
function joinAs(kind) {
  const r = role();
  if (kind === "fest") { if (r === "organiser") { location.hash = "#/fest"; return; } S.staffReq = true; S.showRegister = false; S.loginKind = "organiser"; location.hash = "#/login"; return; }
  if (kind === "newbiz") { location.hash = "#/joinbiz"; return; }
  if (kind === "market") { S.addPick = "market"; S.addKind = "market"; S.atab = role() === "support" ? "add" : "users"; location.hash = "#/admin"; setTimeout(() => { const f = $("addform"); if (f) f.scrollIntoView({ behavior: "smooth" }); }, 120); return; }
  if (kind === "teambiz") return teamBizToMarket();
  if (["owner", "manager"].includes(r)) { const p = myBiz(), open = festSorted().filter(f => festState(f) !== "ended" && !f.apps.some(a => a.biz === p.id));
    return modal(`<h2>${ic("store")} ${t("Which festival?", "أي مهرجان؟")}</h2>${open.map(f => `<button class="lrow w" onclick="closeModal();joinFest('${f.id}')">${ic("calendar")}<div><b>${esc(t(f.en, f.ar))}</b><span class="note">${fRange(f)}</span></div>${ic("arrow")}</button>`).join("") || `<p class="note">${t("You are already in all the open festivals.", "أنت مشارك في كل المهرجانات المفتوحة.")}</p>`}`); }
  S.staffReq = false; S.loginKind = "owner"; S.showRegister = true; location.hash = "#/login";
}
/* admin or support: put a business the team manages (owner agreed) into a market */
function teamBizToMarket() {
  const bs = teamBiz().map(biz).filter(live), fs = festSorted().filter(f => festState(f) !== "ended");
  if (!bs.length) return modal(`<h2>${ic("users")} ${t("Add a business to a market", "إضافة مشروع إلى سوق")}</h2><p>${t("The Zabayen team doesn't manage any business yet. An owner first gives the team access (Who can manage), then the team can add the business to markets.", "فريق زباين لا يدير أي مشروع بعد. يعطي صاحب المشروع الفريق صلاحية (من يدير الحساب) أولاً، ثم يقدر الفريق يضيف المشروع للأسواق.")}</p>`);
  modal(`<h2>${ic("users")} ${t("Add a business to a market", "إضافة مشروع إلى سوق")}</h2><p class="note">${t("Only businesses the Zabayen team manages, after the owner agreed.", "فقط المشاريع التي يديرها فريق زباين، بعد موافقة صاحبها.")}</p>
    <label>${t("Business", "المشروع")}</label><select id="tbB">${bs.map(b => `<option value="${b.id}">${cat(b.cat).icon} ${esc(bname(b))}</option>`).join("")}</select>
    <label>${t("Market or festival", "السوق أو المهرجان")}</label><select id="tbF">${fs.map(f => `<option value="${f.id}">${esc(t(f.en, f.ar))} (${fdate(f.start)})</option>`).join("")}</select>
    <label>${t("Where is the stall? (optional)", "وين البسطة؟ (اختياري)")}</label><input id="tbW">
    <label class="check"><input type="checkbox" id="tbOk"> ${t("The owner agreed, and the stall is booked with the organiser", "وافق صاحب المشروع، والبسطة محجوزة مع المنظم")}</label>
    <button class="btn green w" style="margin-top:10px" onclick="teamBizSave()">${ic("check")} ${t("Add to the market", "أضف إلى السوق")}</button>`);
}
function teamBizSave() {
  if (!$("tbOk").checked) return toast("⚠️", t("Please confirm the owner agreed.", "يرجى تأكيد موافقة صاحب المشروع."));
  const f = fest($("tbF").value), id = $("tbB").value; if (f.apps.some(a => a.biz === id)) return toast("ℹ️", t("This business is already in that market.", "هذا المشروع موجود في السوق مسبقاً."));
  f.apps.push({ biz: id, status: "accepted", byTeam: me().username, at: iso(NOW()), where: $("tbW").value.trim().slice(0, 120) }); save(); closeModal(); toast("✅", t("Added. Buyers see it on the festival page and the shop.", "تمت الإضافة. يراه المشترون في صفحة المهرجان والمتجر.")); render();
}
VIEWS.festivals = function () {
  const r = role(), extra = r === "buyer" ? [["mine", "My festivals", "مهرجاناتي"]] : ["owner", "manager"].includes(r) ? [["mine", "My business is in", "مشروعي مشارك فيها"]] : [];
  const fl = S.ffilter || "all", ev = DB.events.filter(e => !e.fest && e.end >= iso(NOW()));
  return `<div class="card fpage"><div class="fphead"><h1>${ic("calendar")} ${t("Festivals and markets", "المهرجانات والأسواق")}</h1>${joinMenu()}</div>
    <p class="note">${t("Dates, places, opening hours and the home businesses at each one. Tap a festival for the map and the full list.", "التواريخ والأماكن وأوقات الدوام والمشاريع المنزلية في كل مهرجان. اضغط على المهرجان للخريطة والقائمة الكاملة.")}</p>
    ${realNote()}
    <div class="fsearch"><div class="searchbox">${ic("search")}<input id="fq" type="search" value="${esc(S.fq || "")}" placeholder="${t("Search a festival, a place or a business", "ابحث عن مهرجان أو مكان أو مشروع")}" oninput="S.fq=this.value;drawFests()"></div>
      <label class="datebox">${ic("calendar")}<span>${t("On this date", "في هذا التاريخ")}</span><input type="date" value="${esc(S.fdate || "")}" onchange="S.fdate=this.value;drawFests()"></label>
      <button class="linkbtn" onclick="S.fq='';S.fdate='';render()">${t("Clear", "مسح")}</button></div>
    <div class="chips">${[["all", "All", "الكل"], ["on", "On now", "قائم الآن"], ["soon", "Coming soon", "قريباً"], ["ended", "Ended", "انتهى"]].concat(extra).map(([k, en, ar]) => `<button class="chip ${fl === k ? "on" : ""}" onclick="S.ffilter='${k}';render()">${t(en, ar)}</button>`).join("")}</div>
    <p class="note" id="fcount"></p><div class="fgrid" id="fgrid"></div></div>
    ${ev.length ? `<div class="card"><h2>${ic("sparkle")} ${t("Other stall events", "فعاليات أخرى في البسطات")}</h2>${ev.map(evItem).join("")}</div>` : ""}`;
};
function drawFests() {
  const g = $("fgrid"); if (!g) return; const fl = S.ffilter || "all", q = (S.fq || "").trim().toLowerCase(), d = S.fdate ? new Date(S.fdate + "T12:00").getTime() : 0, u = me(), r = role();
  const mine = f => r === "buyer" ? (isFav("festival", f.id) || buyerFests(u.username).includes(f.id)) : ["owner", "manager"].includes(r) ? f.apps.some(a => myBiz() && a.biz === myBiz().id) : true;
  const list = festSorted().filter(f => (fl === "all" || (fl === "mine" ? mine(f) : festState(f) === fl))
    && (!d || (d >= new Date(f.start).getTime() && d <= new Date(f.end).getTime() + DAY))
    && (!q || [f.en, f.ar, f.place, f.placeAr, fdate(f.start), fdate(f.end)].concat(festBiz(f).map(b => b.en + " " + b.ar)).join(" ").toLowerCase().includes(q)));
  g.innerHTML = list.map(festCard).join("") || `<p class="note">${t("No festival matches. Try another word or date.", "لا يوجد مهرجان مطابق. جرّب كلمة أو تاريخ ثاني.")}</p>`;
  const bm = q && DB.businesses.filter(live).find(b => (b.en + " " + b.ar).toLowerCase().includes(q));
  $("fcount").innerHTML = `${list.length} ${t("festivals", "مهرجانات")}${bm ? ` · ${t("with", "فيها")} <a href="#/p/${bm.id}">${esc(bname(bm))}</a>` : ""}${d ? ` · ${t("open on", "قائمة في")} ${fdate(iso(d))}` : ""}`;
}
const evItem = e => { const p = biz(e.biz), n = iso(NOW()); return live(p) ? `<div class="item evitem"><div class="evtime">${e.start <= n ? `<span class="live">● ${t("LIVE", "مباشر")}</span>` : ftime(e.start)}</div><div style="flex:1"><b>${esc(t(e.en, e.ar))}</b><div class="meta">${cat(p.cat).icon} ${esc(bname(p))} · ${ic("pin")} ${esc(t(e.where, e.whereAr))}</div></div><a class="btn sm" href="#/p/${p.id}">${t("Open shop", "افتح المتجر")}</a></div>` : ""; };
VIEWS.f = function (r) {
  const f = fest(r.arg); if (!f) return `<div class="card"><p>${t("This festival was not found.", "لم يتم العثور على المهرجان.")}</p><a class="btn" href="#/festivals">${t("All festivals", "كل المهرجانات")}</a></div>`;
  const bs = festBiz(f), st = festState(f), ev = DB.events.filter(e => e.fest === f.id && e.end >= iso(NOW())), r0 = role(), u = me(), fav = isFav("festival", f.id);
  let join = "";
  if (["owner", "manager"].includes(r0)) { const p = myBiz(), ap = p && f.apps.find(a => a.biz === p.id);
    join = !p ? "" : ap ? `<div class="joinstate ${ap.status}">${{ accepted: "✅ " + (st === "ended" ? t("Your business was at this festival.", "مشروعك كان في هذا المهرجان.") : t("Your business shows at this festival.", "مشروعك ظاهر في هذا المهرجان.")), pending: "⏳ " + t("Your request was sent. The organiser will answer soon.", "تم إرسال طلبك. سيرد المنظم قريباً."), declined: "⛔ " + t("The organiser could not accept your request this time.", "لم يتمكن المنظم من قبول طلبك هذه المرة.") }[ap.status]}${ap.self ? ` <button class="linkbtn" onclick="leaveFest('${f.id}')">${t("Remove", "إزالة")}</button>` : ""}</div>`
      : st === "ended" ? "" : !p.approved ? `<p class="note">${t("Your shop must be approved before joining festivals.", "يجب الموافقة على متجرك قبل الانضمام للمهرجانات.")}</p>`
      : `<button class="btn green w" onclick="joinFest('${f.id}')">${ic("plus")} ${f.real ? t("I have a stall here", "عندي بسطة هنا") : t("Join this festival", "انضم للمهرجان")}</button>`; }
  else if (!r0 && st !== "ended") join = `<p class="note">${ic("store")} ${t("Have a home business?", "عندك مشروع منزلي؟")} <a href="#/login" onclick="S.staffReq=false;S.loginKind='owner';S.showRegister=true">${t("Register it, then show buyers you are here", "سجّله، ثم عرّف المشترين إنك هنا")}</a></p>`;
  const mine = r0 === "organiser" && u && f.organiser === u.username;
  const prev = /preview=1/.test(location.hash) && r0 === "organiser";
  return `${prev ? `<div class="prevbar">${ic("eye")} <span>${t("Preview: this is what visitors see.", "معاينة: هذا ما يراه الزوار.")}</span><a class="btn sm" href="#/fest">${ic("arrow", "flip")} ${t("Back to My festivals", "رجوع لمهرجاناتي")}</a></div>` : ""}<div class="fhero"><div class="fhtop">${festChip(f)}${f.test ? `<span class="extag">${t("test event", "فعالية تجريبية")}</span>` : f.onZabayen ? `<span class="realtag z">${ic("store")} ${t("added on Zabayen", "مضاف في زباين")}</span>` : `<span class="realtag">${ic("check")} ${t("real festival, not on Zabayen", "مهرجان حقيقي، غير مسجل في زباين")}</span>`}${festMark(f)}</div><h1>${esc(t(f.en, f.ar))}</h1>
    <div class="ffacts"><div>${ic("calendar")}<span><b>${fdate(f.start)} - ${fdate(f.end)}</b><small>${festDays(f)} ${t("days", "أيام")}</small></span></div>
    <div>${ic("bell")}<span><b>${esc(t(f.hours, f.hoursAr))}</b><small>${t("Opening hours", "أوقات الدوام")}</small></span></div>
    <div>${ic("pin")}<span><b>${esc(t(f.place, f.placeAr))}</b><small>${esc(t(...ZABAYEN.emirates[f.emirate || 0]))}</small></span></div>
    <div>${ic("store")}<span><b>${bs.length}${f.stalls ? " / " + f.stalls : ""}</b><small>${f.stalls ? t("test businesses / stalls", "مشاريع تجريبية / بسطات") : t("test businesses", "مشاريع تجريبية")}</small></span></div></div>
    <div class="row fbtns"><a class="btn" target="_blank" rel="noopener" href="${esc(f.map)}">${ic("directions")} ${t("Directions", "الاتجاهات")}</a>${st !== "ended" ? `<button class="btn ghost" onclick="icsFest('${f.id}')">${ic("calendar")} ${t("Add to calendar", "أضف للتقويم")}</button>` : ""}${isBuyer() ? `<button class="btn ghost ${fav ? "on" : ""}" onclick="toggleFav('festival','${f.id}')">${ic("heart", fav ? "fill" : "")} ${fav ? t("Saved", "محفوظ") : t("Save", "احفظ")}</button>` : ""}<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t(f.en, f.ar) + " · " + fdate(f.start) + " - " + fdate(f.end) + " · " + siteBase().replace(/#.*$/, "") + "#/f/" + f.id)}">${ic("chat")} ${t("Share", "مشاركة")}</a>${mine && !prev ? `<a class="btn ghost" href="#/fest" onclick="S.fsel='${f.id}'">${ic("edit")} ${t("Manage", "إدارة")}</a>` : ""}</div></div>
    <div class="shopgrid"><div><div class="card"><h2>${ic("sparkle")} ${t("About", "عن المهرجان")}</h2><p>${esc(t(f.about, f.aboutAr))}</p>${f.by ? `<p class="note">${ic("users")} ${esc(t(f.by, f.byAr))}</p>` : ""}${f.fee ? `<p class="note">${esc(t(f.fee, f.feeAr))}</p>` : ""}${joinRulesText(f)}
      ${f.site || f.source ? `<p class="srcs">${f.site ? `<a target="_blank" rel="noopener" href="${esc(f.site)}">${ic("globe")} ${t("Official website", "الموقع الرسمي")}</a>` : ""}${f.source ? `<a target="_blank" rel="noopener" href="${esc(f.source)}">${ic("link")} ${t("Source for the dates", "مصدر التواريخ")}</a>` : ""}</p>` : ""}${join}</div>
      ${ev.length ? `<div class="card"><h2>${ic("bell")} ${t("Happening at the stalls", "يحدث في البسطات")}</h2>${ev.map(evItem).join("")}</div>` : ""}</div>
    <div class="card"><h2>${ic("store")} ${t("Home businesses here", "المشاريع المنزلية هنا")} <span class="pill">${bs.length}</span></h2><p class="note">${t("Test businesses for the prototype.", "مشاريع تجريبية للنموذج الأولي.")}${st === "ended" && bs.length ? " " + t("The festival has ended, but you can still order from them all year.", "انتهى المهرجان، لكن تقدر تطلب منهم طول السنة.") : ""}</p>
      <div class="bnames">${bs.map(b => `<a href="#/p/${b.id}">${bizLogo(b, "xs")}<span>${esc(bname(b))}</span></a>`).join("") || `<p class="note">${t("No businesses yet.", "لا توجد مشاريع بعد.")}</p>`}</div></div></div>`;
};
function joinFest(id) {
  const f = fest(id), p = myBiz(), no = canJoin(f, p); if (no) return toast("⛔", no);
  if (f.real) return modal(`<h2>${ic("store")} ${t("Show buyers you are at", "عرّف المشترين إنك في")} ${esc(t(f.en, f.ar))}</h2>
    <p class="note">${t("This festival is not registered with Zabayen, so there is no organiser to accept you here. Book your stall with the organiser first, then add it here so your buyers can find you.", "هذا المهرجان غير مسجل في زباين، فما في منظم يقبلك هنا. احجز بسطتك من المنظم أولاً، ثم أضفها هنا عشان يلقاك المشترون.")}</p>
    ${f.site ? `<p><a target="_blank" rel="noopener" href="${esc(f.site)}">${ic("globe")} ${t("Official website", "الموقع الرسمي")}</a></p>` : ""}
    <label>${t("Where is your stall? (optional)", "وين بسطتك؟ (اختياري)")}</label><input id="jfWhere" placeholder="${t("e.g. Liwa Village, row B", "مثال: قرية ليوا، الصف ب")}">
    <label class="check"><input type="checkbox" id="jfOk"> ${t("I confirm I have a stall booked at this festival.", "أؤكد إن عندي بسطة محجوزة في هذا المهرجان.")}</label>
    <button class="btn green w" style="margin-top:10px" onclick="doJoinFest('${id}')">${t("Add to my shop", "أضفه لمتجري")}</button>`);
  modal(`<h2>${ic("calendar")} ${t("Join", "الانضمام إلى")} ${esc(t(f.en, f.ar))}</h2><p class="note">${fdate(f.start)} - ${fdate(f.end)} · ${esc(t(f.place, f.placeAr))}</p>
    <label>${t("Business", "المشروع")}</label><input value="${esc(bname(p))}" disabled>
    <label>${t("What will you sell?", "ماذا ستبيع؟")}</label><textarea id="jfWhat">${esc(p.products.filter(x => x.available).map(x => L(x)).join(", "))}</textarea>
    <label>${t("What do you need?", "ماذا تحتاج؟")}</label><select id="jfNeeds"><option value="table">${t("A table only", "طاولة فقط")}</option><option value="stall">${t("A small stall", "بسطة صغيرة")}</option><option value="power">${t("A stall with electricity (food or lights)", "بسطة مع كهرباء (أكل أو إضاءة)")}</option></select>
    <label>${t("Days you can attend", "الأيام التي تقدر تحضرها")}</label><select id="jfDays"><option value="all">${t("All days", "كل الأيام")}</option><option value="weekends">${t("Weekends only", "نهاية الأسبوع فقط")}</option><option value="some">${t("Some days (write in the note)", "بعض الأيام (اكتبها في الملاحظة)")}</option></select>
    <label>${t("Note to the organiser (optional)", "ملاحظة للمنظم (اختياري)")}</label><input id="jfNote">
    <label class="check"><input type="checkbox" id="jfOk"> ${t("I will follow the festival rules and keep my stall clean.", "ألتزم بقوانين المهرجان وأحافظ على نظافة بسطتي.")}</label>
    <button class="btn green w" style="margin-top:10px" onclick="doJoinFest('${id}')">${t("Send my request", "أرسل طلبي")}</button>`);
}
function doJoinFest(id) {
  if (!$("jfOk").checked) return toast("⚠️", t("Please tick the box first.", "يرجى التأشير على المربع أولاً."));
  const f = fest(id), p = myBiz(), v = k => (($(k) || {}).value || "").trim();
  if (f.real) { f.apps.push({ biz: p.id, status: "accepted", self: true, at: iso(NOW()), where: v("jfWhere").slice(0, 120) }); save(); closeModal(); toast("✅", t("Done. Buyers now see this festival on your shop.", "تم. المشترون يشوفون هذا المهرجان في متجرك.")); return render(); }
  f.apps.push({ biz: p.id, status: "pending", at: iso(NOW()), needs: v("jfNeeds"), days: v("jfDays"), what: v("jfWhat").slice(0, 300), note: v("jfNote").slice(0, 200) });
  save(); closeModal(); toast("📨", t("Request sent to the organiser.", "تم إرسال الطلب للمنظم.")); render();
}
function leaveFest(id) { const f = fest(id), p = myBiz(); f.apps = f.apps.filter(a => !(a.biz === p.id && a.self)); save(); render(); }

function icsFest(id) {
  const f = fest(id), d = x => new Date(x).toISOString().slice(0, 10).replace(/-/g, ""), end = d(new Date(f.end).getTime() + DAY);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Zabayen//Festivals//EN", "BEGIN:VEVENT", "UID:" + f.id + "@zabayen", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
    "DTSTART;VALUE=DATE:" + d(f.start), "DTEND;VALUE=DATE:" + end, "SUMMARY:" + f.en, "LOCATION:" + f.place, "DESCRIPTION:" + f.hours + ". " + f.about, "URL:" + f.map, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = f.id + ".ics"; a.click();
}
/* festival organiser dashboard */
function festRow(f, admin) {
  const c = k => f.apps.filter(a => a.status === k).length, o = DB.users.find(x => x.username === f.organiser);
  return `<div class="item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>${esc(t(f.en, f.ar))}</b> ${festChip(f)}<div class="meta">${fRange(f)} · ${ic("pin")} ${esc(t(f.place, f.placeAr))}${admin ? " · " + (o ? "🎪 " + esc(o.name) : f.managedBy === "zabayen" ? "🎛️ " + t("Zabayen team", "فريق زباين") : f.real ? t("not on Zabayen", "غير مسجل في زباين") : "") : ""}</div>
    <div class="meta">✅ ${c("accepted")} ${t("joined", "مشارك")} · ⏳ ${c("pending")} ${t("waiting", "بانتظار")} · ${f.regOpen ? t("Registration open", "التسجيل مفتوح") : t("Registration closed", "التسجيل مغلق")}</div></div>
    <a class="btn sm ghost" href="#/f/${f.id}${admin ? "" : "?preview=1"}" aria-label="${t("View", "عرض")}">${ic("eye")}${admin ? "" : " " + t("How visitors see it", "كيف يراه الزوار")}</a>${admin ? `${f.managedBy === "zabayen" ? `<button class="btn sm" onclick="festReqs('${f.id}')">${ic("users")} ${t("Requests", "الطلبات")} (${c("pending")})</button>` : ""}${admin === true ? "" : "<!--"}<button class="btn sm ghost danger" onclick="removeFest('${f.id}')">${ic("trash")} ${t("Remove", "حذف")}</button>${admin === true ? "" : "-->"}` : `<button class="btn sm" onclick="S.fsel='${f.id}';render()">${ic("users")} ${t("Requests", "الطلبات")}</button>`}</div>`;
}
VIEWS.fest = function () {
  const u = me(); if (!u || role() !== "organiser") return VIEWS.login();
  const mine = DB.festivals.filter(f => f.organiser === u.username), sel = mine.find(f => f.id === S.fsel);
  const needs = { table: t("Table only", "طاولة فقط"), stall: t("Small stall", "بسطة صغيرة"), power: t("Stall with electricity", "بسطة مع كهرباء") };
  const reqs = sel ? `<div class="card"><h2>${ic("users")} ${t("Requests for", "طلبات")} ${esc(t(sel.en, sel.ar))}</h2>
    <label class="check"><input type="checkbox" ${sel.regOpen ? "checked" : ""} onchange="fest('${sel.id}').regOpen=this.checked;save();render()"> ${t("Registration open for home businesses", "التسجيل مفتوح للمشاريع المنزلية")}</label>
    ${sel.apps.slice().reverse().map(a => { const b = biz(a.biz); return b ? `<div class="item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="font-size:28px">${cat(b.cat).icon}</span><div style="flex:1;min-width:180px"><b>${esc(bname(b))}</b><div class="meta">${esc(L(cat(b.cat)))} · ${needs[a.needs] || ""}${a.days ? " · " + ({ all: t("All days", "كل الأيام"), weekends: t("Weekends", "نهاية الأسبوع"), some: t("Some days", "بعض الأيام") }[a.days]) : ""} · ${when(a.at)}</div>${a.what ? `<div class="meta">🛍️ ${esc(a.what)}</div>` : ""}${a.note ? `<div class="meta">💬 ${esc(a.note)}</div>` : ""}</div>
      ${a.status === "pending" ? `<button class="btn sm green" onclick="festDecide('${sel.id}','${a.biz}','accepted')">${ic("check")} ${t("Accept", "قبول")}</button><button class="btn sm ghost" onclick="festDecide('${sel.id}','${a.biz}','declined')">${t("Decline", "اعتذار")}</button>`
        : `<span class="badge" style="background:${a.status === "accepted" ? "#3d8b3d" : "#8a8a8a"}">${a.status === "accepted" ? t("Joined", "مشارك") : t("Declined", "معتذر")}</span>`}
      <a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/${esc(b.whatsapp)}">${ic("chat")}</a></div>` : ""; }).join("") || `<p class="note">${t("No requests yet.", "لا توجد طلبات بعد.")}</p>`}</div>` : "";
  const em = ZABAYEN.emirates.map((x, i) => `<option value="${i}">${esc(t(x[0], x[1]))}</option>`).join("");
  return `<div class="adminbar">${ic("calendar")} ${t("Festival organiser", "منظم مهرجان")}: <b>${esc(u.name)}</b>${u.position ? " · " + esc(u.position) : ""}</div>
    <div class="kpis"><div class="kpi"><b>${mine.length}</b>${t("festivals", "مهرجانات")}</div><div class="kpi bad"><b>${mine.reduce((a, f) => a + f.apps.filter(x => x.status === "pending").length, 0)}</b>${t("waiting for your answer", "بانتظار ردك")}</div><div class="kpi"><b>${mine.reduce((a, f) => a + f.apps.filter(x => x.status === "accepted").length, 0)}</b>${t("businesses joined", "مشاريع مشاركة")}</div></div>
    <div class="card"><h2>${ic("calendar")} ${t("My festivals", "مهرجاناتي")}</h2>${mine.map(f => festRow(f)).join("") || `<p class="note">${t("No festivals yet. Add your first one below.", "لا توجد مهرجانات بعد. أضف أول مهرجان بالأسفل.")}</p>`}</div>${reqs}
    <div class="card sub"><h2>${ic("plus")} ${t("Add a festival or market", "أضف مهرجاناً أو سوقاً")}</h2><div class="two">
      <div><label>${t("Name in English", "الاسم بالإنجليزية")}</label><input id="fEn"></div><div><label>${t("Name in Arabic", "الاسم بالعربية")}</label><input id="fAr" dir="rtl"></div>
      <div><label>${t("Place", "المكان")}</label><input id="fPlace" placeholder="${t("e.g. Mirfa corniche", "مثال: كورنيش المرفأ")}"></div><div><label>${t("Emirate", "الإمارة")}</label><select id="fEm">${em}</select></div>
      <div><label>${t("Starts", "يبدأ")}</label><input id="fS" type="date"></div><div><label>${t("Ends", "ينتهي")}</label><input id="fE" type="date"></div>
      <div><label>${t("Opening hours", "أوقات الدوام")}</label><input id="fH" placeholder="${t("e.g. 4 pm - 11 pm daily", "مثال: يومياً ٤ عصراً - ١١ مساءً")}"></div><div><label>${t("Number of stalls", "عدد البسطات")}</label><input id="fN" type="number" value="30"></div>
      <div><label>${t("Google Maps link", "رابط خرائط Google")}</label><input id="fMap" placeholder="https://maps.google.com/..."></div><div><label>${t("Your own registration form (optional)", "نموذج التسجيل الخاص بك (اختياري)")}</label><input id="fReg" placeholder="https://"></div></div>
      <label>${t("About the festival", "عن المهرجان")}</label><textarea id="fAbout"></textarea>
      <button class="btn w" style="margin-top:10px" onclick="addFest()">${ic("plus")} ${t("Add festival", "أضف المهرجان")}</button></div>`;
};
function festDecide(id, b, st) { const a = fest(id).apps.find(x => x.biz === b); a.status = st; a.decidedAt = iso(NOW()); save(); toast(st === "accepted" ? "✅" : "✔", st === "accepted" ? t("Accepted. The business now shows on the festival page.", "تم القبول. يظهر المشروع الآن في صفحة المهرجان.") : t("Request declined.", "تم الاعتذار عن الطلب.")); render(); }
function addFest() {
  const v = id => (($(id) || {}).value || "").trim();
  if (!v("fEn") || !v("fS") || !v("fE") || !v("fPlace")) return toast("🎪", t("Write the name, place and dates.", "اكتب الاسم والمكان والتواريخ."));
  if (v("fE") < v("fS")) return toast("📅", t("The end date is before the start date.", "تاريخ النهاية قبل تاريخ البداية."));
  const link = x => /^https:\/\//.test(x) ? x : "";
  const f = { id: v("fEn").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16) + Math.floor(Math.random() * 90 + 10), en: v("fEn"), ar: v("fAr") || v("fEn"), place: v("fPlace"), placeAr: v("fPlace"), emirate: +v("fEm") || 0,
    map: link(v("fMap")) || "https://maps.google.com/?q=" + encodeURIComponent(v("fPlace")), start: iso(new Date(v("fS") + "T00:00").getTime()), end: iso(new Date(v("fE") + "T00:00").getTime()), hours: v("fH"), hoursAr: v("fH"),
    stalls: +v("fN") || 30, fee: "", feeAr: "", about: v("fAbout").slice(0, 500), aboutAr: v("fAbout").slice(0, 500), regOpen: true, regLink: link(v("fReg")), organiser: me().username, example: false, apps: [] };
  DB.festivals.push(f); S.fsel = f.id; save(); toast("🎪", t("Festival added. Visitors and businesses can see it now.", "تمت إضافة المهرجان ويظهر الآن للزوار والمشاريع.")); render();
}

if (!DB) seed();
upgradeData();
if (S.session && !me()) { S.session = null; store.set("dy_session", null); }
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
/* privacy, inside the app (the full version stays in docs/PRIVACY.md) */
VIEWS.privacy = function () {
  const row = (i, en, ar, den, dar) => `<div class="prow"><span class="tic2">${ic(i)}</span><div><b>${t(en, ar)}</b><p>${t(den, dar)}</p></div></div>`;
  return `<div class="card privacy"><h1>${ic("lock")} ${t("Privacy", "الخصوصية")}</h1><p class="note">${t("Last updated 13 Dec 2026. Zabayen is a prototype for Tatweer Hackathon Edition 2.", "آخر تحديث ١٣ ديسمبر ٢٠٢٦. زباين نموذج أولي لهاكاثون تطوير، النسخة الثانية.")}</p>
    <h2>${t("In short", "باختصار")}</h2>
    ${row("user", "No account needed to order", "لا يلزم حساب للطلب", "Buyers can browse and order without an account.", "تقدر تتصفح وتطلب بدون حساب.")}
    ${row("phone", "Saved on your device only", "محفوظ على جهازك فقط", "Today everything stays in this browser. Nothing is sent to a server yet.", "حالياً كل شيء يبقى في هذا المتصفح. لا يُرسل شيء لأي خادم بعد.")}
    ${row("lock", "Only the business you order from", "فقط المشروع اللي تطلب منه", "Your name, mobile and address go only to that business.", "اسمك ورقمك وعنوانك تروح فقط للمشروع اللي طلبت منه.")}
    <h2>${t("What Zabayen keeps and why", "ما يحفظه زباين ولماذا")}</h2>
    ${row("user", "Name and mobile", "الاسم والجوال", "So the business can confirm and prepare your order. That business and Zabayen admins only.", "حتى يؤكد المشروع طلبك ويجهزه. يراها المشروع ومشرفو زباين فقط.")}
    ${row("truck", "Delivery address", "عنوان التوصيل", "Only for delivery orders, to reach you.", "لطلبات التوصيل فقط، للوصول إليك.")}
    ${row("heart", "Saved businesses and birthday", "المشاريع المحفوظة وتاريخ الميلاد", "Businesses see only how many people saved them. Your birthday is shared only if you tick yes.", "المشاريع ترى فقط عدد من حفظها. تاريخ ميلادك لا يظهر إلا إذا وافقت.")}
    ${row("store", "Business details", "بيانات المشروع", "Licence and bank details are seen only by the owner and Zabayen admins.", "رقم الرخصة والبيانات البنكية يراها المالك ومشرفو زباين فقط.")}
    ${row("close", "Delete any time", "احذف في أي وقت", "Buyers: Profile, then Delete my account and data. Past orders keep only items and totals. Business owners: Profile, then Close my business account; the shop is hidden at once and the Zabayen team closes it within 7 days.", "المشترون: حسابي، ثم حذف حسابي وبياناتي، وتبقى الطلبات السابقة بالمنتجات والمبالغ فقط. أصحاب المشاريع: حسابي، ثم إغلاق حساب مشروعي، فيختفي المتجر فوراً ويغلقه فريق زباين خلال ٧ أيام.")}
    <p>${t("Zabayen does not use advertising cookies, and does not sell or share data.", "زباين لا يستخدم ملفات تعريف إعلانية، ولا يبيع البيانات أو يشاركها.")}</p>
    <p class="note">${t("A plain-language summary for a prototype, not legal advice.", "ملخص مبسط لنموذج أولي، وليس استشارة قانونية.")} <a href="https://github.com/yasminbudaham/zabayen-showcase/blob/main/docs/PRIVACY.md" target="_blank" rel="noopener">${t("Full version", "النسخة الكاملة")}</a></p>
    <div class="row"><a class="btn ghost" href="#/">${t("Back to home", "رجوع للرئيسية")}</a></div></div>`;
};

render();

/* ---------- How it works page (Version 10) ---------- */
function howPage(H) {
  return `<section class="howhero" style="--c:${H.color}"><h1>${t(H.title[0], H.title[1])}</h1><p>${t(H.sub[0], H.sub[1])}</p></section>
  <div class="howflow">${H.big.map((s, i) => `<div class="howbig"><span class="hownum">${i + 1}</span><div class="howemo">${s[0]}</div><b>${t(s[1], s[2])}</b><p>${t(s[3], s[4])}</p></div>${i < H.big.length - 1 ? `<span class="howarrow">${S.lang === "ar" ? "←" : "→"}</span>` : ""}`).join("")}</div>
  <h2 class="howh2">${t("Step by step, for each person", "خطوة بخطوة، لكل شخص")}</h2>
  <div class="howroles">${H.roles.map(r => `<article class="howrole" style="--c:${r.color}"><header><span>${r.emo}</span><div><b>${t(r.en, r.ar)}</b><small>${t(r.whoEn, r.whoAr)}</small></div></header>
    <ol>${r.steps.map(s => `<li><b>${t(s[0], s[1])}</b><span>${t(s[2], s[3])}</span></li>`).join("")}</ol>
    ${r.login ? `<div class="howtry">${t("Try it", "جرّبه")}: <code>${r.login}</code></div>` : `<div class="howtry">${t("No account needed", "بدون حساب")}</div>`}</article>`).join("")}</div>
  <div class="howfoot">${H.foot.map(f => `<div><span>${f[0]}</span><b>${t(f[1], f[2])}</b><p>${t(f[3], f[4])}</p></div>`).join("")}</div>`;
}

VIEWS.how = function () { return howPage({ color: "#6B3E26",
  title: ["How Zabayen works", "كيف يعمل زباين"], sub: ["Meet a home business at a festival, keep it all year.", "تعرّف على مشروع منزلي في المهرجان، وخلّه معك طول السنة."],
  big: [["🎪", "Meet at the festival", "في المهرجان", "The stall has a Zabayen QR card.", "البسطة فيها بطاقة QR من زباين."], ["📱", "Scan the card", "امسح البطاقة", "The shop opens. No app needed.", "يفتح المتجر. بدون تطبيق."], ["❤️", "Save the business", "احفظ المشروع", "Find it again any time.", "تلقاه متى ما تبي."], ["🛍️", "Order all year", "اطلب طول السنة", "Pickup or delivery, track with ZB-.", "استلام أو توصيل، وتابع برقم ZB-."]],
  roles: [
   { emo: "🛍️", color: "#2e7d32", en: "Buyer", ar: "المشتري", whoEn: "Anyone, no account needed", whoAr: "أي أحد، بدون حساب", steps: [["Open a shop", "افتح متجر", "Scan the QR card or pick from Businesses.", "امسح البطاقة أو اختر من المشاريع."], ["Add to the cart", "أضف للسلة", "See the price before and after discount.", "شوف السعر قبل وبعد الخصم."], ["Order", "اطلب", "Pickup or delivery; send it on WhatsApp too.", "استلام أو توصيل، وأرسله على واتساب بعد."], ["Track", "تابع", "Type only the number after ZB-.", "اكتب الرقم بعد ZB- فقط."]] },
   { emo: "🧺", color: "#6B3E26", en: "Home business owner", ar: "صاحب المشروع المنزلي", whoEn: "Registers free, shop shows after approval", whoAr: "يسجّل مجاناً، ويظهر المتجر بعد الموافقة", login: "umsaeed / Dates@2026", steps: [["Register", "سجّل", "Get your QR card straight away.", "تطلع لك بطاقة QR فوراً."], ["Add products", "أضف منتجاتك", "Photos, price, stock and discounts.", "صور وسعر وكمية وخصومات."], ["Confirm orders", "أكّد الطلبات", "Confirm, Ready, Delivered; tell the buyer.", "تأكيد، جاهز، تم التسليم، وبلّغ المشتري."], ["Keep customers", "حافظ على زبائنك", "Customers, gifts and reports.", "الزبائن والهدايا والتقارير."]] },
   { emo: "🎪", color: "#b7791f", en: "Festival organiser", ar: "منظم المهرجان", whoEn: "Adds festivals and accepts stalls", whoAr: "يضيف المهرجانات ويقبل البسطات", login: "organiser / Fest@2026", steps: [["Add a festival", "أضف مهرجان", "Dates, place and rules.", "التواريخ والمكان والشروط."], ["Accept businesses", "اقبل المشاريع", "Home businesses ask to join.", "المشاريع المنزلية تطلب الانضمام."], ["Share the list", "شارك القائمة", "Visitors see who is there.", "الزوار يشوفون منو موجود."], ["After the festival", "بعد المهرجان", "Buyers keep ordering.", "المشترون يكملون الطلب."]] }],
  foot: [["🆓", "Free for testing", "مجاني للتجربة", "The first businesses and buyers join free.", "أول المشاريع والمشترين ينضمون مجاناً."], ["🔒", "Private", "خصوصية", "Buyers share only what an order needs.", "المشتري يعطي فقط ما يحتاجه الطلب."], ["🧪", "Test data", "بيانات تجريبية", "Example businesses; product photos are AI concept pictures.", "مشاريع تجريبية، وصور المنتجات توضيحية بالذكاء الاصطناعي."]] }); };
