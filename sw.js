// Keeps Naqaa working offline after the first visit.
const CACHE = "naqaa-v2";
const FILES = ["./", "index.html", "styles.css", "app.js", "data.js", "vendor/qrcode.js", "manifest.json", "assets/app-icon-64.png", "assets/logo-full.png", "assets/app-icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => { if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request))); });
