/* Shared database (optional).
   When config.js has the Supabase Project URL and the publishable (anon) key, every device
   that opens the app shares the same data. When config.js is empty, the app keeps working
   with this browser's storage only, as before.
   Each record (an order, a report, an account...) is one row in the table "items".
   No library is needed: it talks to Supabase with plain fetch(). */
(function () {
  const C = window.CLOUD_CONFIG || {};
  const CLOUD = window.CLOUD = { on: false, status: "local", last: "" };
  if (!C.url || !C.key || typeof DB === "undefined") return;
  CLOUD.on = true; CLOUD.status = "connecting";
  const API = C.url.replace(/\/+$/, "") + "/rest/v1/items", APP = C.app, MAPS = C.maps || [], LOCAL = C.localKey;
  const H = { apikey: C.key, "Content-Type": "application/json" };
  if (/^eyJ/.test(C.key)) H.Authorization = "Bearer " + C.key; // older "anon" keys are JWTs; new "sb_publishable_" keys go in apikey only
  const mirror = new Map(); // "kind|id" -> JSON text as it is in the cloud
  let since = "", n = 0, waits = 0, busy = false, again = false, timer = null, dirtyRender = false;

  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const idOf = x => x && typeof x === "object" ? String(x.id ?? x.code ?? x.username ?? (x.user != null && x.biz != null ? x.user + "|" + x.biz + "|" + (x.at || "") : hash(JSON.stringify(x)))) : String(x);

  /* DB -> rows */
  function toRows(db) {
    const out = new Map();
    Object.entries(db).forEach(([k, v]) => {
      if (Array.isArray(v)) { const seen = {}; v.forEach((x, o) => { let id = idOf(x); if (seen[id]) id += "#" + seen[id]++; else seen[id] = 1; out.set(k + "|" + id, { kind: k, id, data: { o, v: x } }); }); }
      else if (MAPS.includes(k) && v && typeof v === "object") Object.entries(v).forEach(([id, x]) => out.set("map:" + k + "|" + id, { kind: "map:" + k, id, data: { v: x } }));
      else out.set("_meta|" + k, { kind: "_meta", id: k, data: { v } });
    });
    return out;
  }
  /* rows -> DB */
  function fromMirror() {
    const db = {}, lists = {};
    mirror.forEach((txt, key) => { const i = key.indexOf("|"), kind = key.slice(0, i), id = key.slice(i + 1), d = JSON.parse(txt);
      if (kind === "_sys") return;
      if (kind === "_meta") db[id] = d.v;
      else if (kind.startsWith("map:")) { const k = kind.slice(4); (db[k] = db[k] || {})[id] = d.v; }
      else (lists[kind] = lists[kind] || []).push(d); });
    Object.entries(lists).forEach(([k, a]) => { db[k] = a.sort((x, y) => x.o - y.o).map(x => x.v); });
    MAPS.forEach(k => { db[k] = db[k] || {}; });
    return db;
  }
  async function req(method, q, body, extra) {
    const r = await fetch(API + q, { method, headers: Object.assign({}, H, extra || {}), body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error(r.status + " " + (await r.text()).slice(0, 200));
    return r.status === 204 ? null : r.json().catch(() => null);
  }
  async function pull(all) {
    const q = `?app=eq.${encodeURIComponent(APP)}&select=kind,id,data,updated_at&order=updated_at.asc` + (since && !all ? `&updated_at=gt.${encodeURIComponent(since)}` : "");
    let rows = [], page; // Supabase sends at most 1000 rows at a time, so read page by page
    do { page = await req("GET", q + `&limit=1000&offset=${rows.length}`) || []; rows = rows.concat(page); } while (page.length === 1000);
    let changed = false;
    if (all && rows.length) { const seen = new Set(rows.map(r => r.kind + "|" + r.id)); [...mirror.keys()].forEach(k => { if (!seen.has(k)) { mirror.delete(k); changed = true; } }); } // rows removed in the dashboard
    (rows || []).forEach(r => { const key = r.kind + "|" + r.id;
      if (r.data === null) { if (mirror.delete(key)) changed = true; }
      else { const txt = JSON.stringify(r.data); if (mirror.get(key) !== txt) { mirror.set(key, txt); changed = true; } }
      if (r.updated_at > since) since = r.updated_at; });
    return { rows: rows || [], changed };
  }
  async function push() {
    const now = toRows(DB), up = [], gone = [];
    now.forEach((r, key) => { const txt = JSON.stringify(r.data); if (mirror.get(key) !== txt) { up.push({ app: APP, kind: r.kind, id: r.id, data: r.data }); mirror.set(key, txt); } });
    mirror.forEach((_, key) => { if (!now.has(key) && !key.startsWith("_sys|")) { const i = key.indexOf("|"); gone.push({ app: APP, kind: key.slice(0, i), id: key.slice(i + 1), data: null }); } });
    gone.forEach(g => mirror.delete(g.kind + "|" + g.id));
    const all = up.concat(gone);
    for (let i = 0; i < all.length; i += 200) // deleted records are kept as empty rows so other devices also remove them
      await req("POST", "?on_conflict=app,kind,id", all.slice(i, i + 200), { Prefer: "resolution=merge-duplicates,return=minimal" });
    return all.length;
  }
  async function markReady() { await req("POST", "?on_conflict=app,kind,id", [{ app: APP, kind: "_sys", id: "ready", data: { v: new Date().toISOString() } }], { Prefer: "resolution=merge-duplicates,return=minimal" }); mirror.set("_sys|ready", "{}"); }
  function apply() {
    DB = fromMirror();
    try { localStorage.setItem(LOCAL, JSON.stringify(DB)); } catch (e) { }
    const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    const modalOpen = document.querySelector(".modal:not([hidden])");
    if (typing || modalOpen) dirtyRender = true; else render();
  }
  async function sync(first) {
    if (busy) { again = true; return; } busy = true;
    try {
      if (first) {
        const { rows } = await pull(true);
        if (!rows.length) { await push(); await markReady(); }   // empty cloud: upload this device's demo data once
        else if (!mirror.has("_sys|ready") && ++waits < 4) { busy = false; CLOUD.status = "connecting"; setBadge(); setTimeout(() => sync(true), 3000); return; } // another device is still uploading
        else if (!mirror.has("_sys|ready")) { await push(); await markReady(); } // an upload was left half done: this device's data replaces it
        else { apply(); if (typeof C.afterLoad === "function") C.afterLoad(); await push(); }
      } else {
        await push(); const full = ++n % 10 === 0, { rows, changed } = await pull(full);
        if (full && !rows.length) { mirror.clear(); await push(); await markReady(); }   // the cloud was emptied: this device uploads its data again
        else if (changed) apply();
      } // every 10th check reads everything again, in case a change arrived late
      CLOUD.status = "on"; CLOUD.last = new Date().toISOString(); setBadge();
    } catch (e) { CLOUD.status = "error"; CLOUD.error = String(e.message || e); setBadge(); console.warn("Shared database:", e); }
    busy = false; if (again) { again = false; sync(); }
  }
  function setBadge() {
    let b = document.getElementById("cloudbadge");
    if (!b) { b = document.createElement("div"); b.id = "cloudbadge"; b.setAttribute("role", "status"); document.body.appendChild(b); }
    const ar = document.documentElement.lang === "ar";
    b.className = "cloudbadge " + CLOUD.status;
    b.textContent = CLOUD.status === "on" ? (ar ? "● متصل بقاعدة البيانات المشتركة" : "● Shared database on") : CLOUD.status === "error" ? (ar ? "● تعذر الاتصال، يعمل على هذا الجهاز" : "● Offline: saving on this device") : (ar ? "● جارٍ الاتصال..." : "● Connecting...");
    b.title = CLOUD.error || "";
  }
  /* every save on this device is sent to the cloud shortly after */
  const save0 = window.save;
  window.save = save = function () { save0.apply(this, arguments); clearTimeout(timer); timer = setTimeout(() => sync(), 700); };
  document.addEventListener("focusout", () => { if (dirtyRender) setTimeout(() => { if (!document.querySelector(".modal:not([hidden])") && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { dirtyRender = false; render(); } }, 300); });
  setInterval(() => { if (!document.hidden) sync(); }, (C.every || 20) * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  window.addEventListener("online", () => sync());
  setBadge(); sync(true);
})();
