/* Dirtna maps
   1. "Drawn" map: the real Al Dhafra coastline (Natural Earth 1:10m, public domain), drawn offline, so it always works.
   2. "Street" and "Satellite": live maps (Esri street map / Esri satellite) when the phone is online, using Leaflet (BSD licence).
   Place positions are approximate. */
const DHAFRA_LAND = "M27.5,-5L27.1,-3.3L26.3,-2.2L25.5,0.4L23.2,2.2L21.6,6.2L20.0,15.3L17.7,18.6L8.4,23.4L6.8,24.8L6.0,29.9L2.9,33.2L-0.2,35.8L-1.7,39.1L-4.9,35.8L-4.1,32.9L-1.7,29.2L-1.0,24.8L-2.5,22.6L-5,22.2L-5,-5ZM-5,48.3L-3.3,47.1L2.1,37.6L5.3,34.7L8.4,33.2L9.9,30.7L9.9,25.5L13.0,27.0L16.9,27.4L20.0,28.1L21.6,30.7L23.2,33.6L25.5,33.9L28.6,33.9L31.7,36.1L31.7,37.6L28.6,39.1L23.9,40.2L20.0,42.3L18.5,45.6L17.7,45.6L13.0,50.7L11.5,52.2L10.7,55.1L9.9,56.6L-3.3,65.3L-4.9,67.9L-5,68.1L-5,48.3ZM-5,97.5L-1.0,97.8L3.7,96.7L6.8,95.3L8.4,93.8L10.7,92.7L13.8,92.4L27.8,94.9L31.7,97.8L37.9,104.0L47.3,106.6L52.0,100.8L52.0,91.3L48.1,83.2L52.7,78.9L54.3,82.5L59.0,88.7L59.7,93.1L59.7,105.5L61.3,113.2L64.4,115.0L67.5,111.7L69.9,102.2L71.4,104.8L73.0,111.3L74.5,113.5L76.1,114.3L77.6,114.3L80.0,113.9L80.8,112.8L80.8,111.7L80.0,111.3L84.7,102.2L88.5,99.3L93.2,105.5L93.2,110.3L90.9,124.1L91.7,128.9L94.0,139.8L94.8,142.0L94.0,149.3L94.8,151.5L96.3,155.9L97.1,158.1L99.4,162.1L104.1,163.2L115.0,163.6L117.3,164.3L119.7,165.4L122.8,168.7L125.1,169.8L126.7,169.8L127.5,168.7L125.9,167.2L125.9,164.7L130.6,164.3L143.0,164.7L144.6,164.3L145.4,164.7L148.5,167.2L155.5,170.1L157.0,170.1L166.4,168.3L169.5,169.4L171.8,168.3L174.2,169.4L177.3,167.9L181.2,167.6L185.1,167.9L189.0,167.9L192.8,166.5L200.6,161.7L204.5,161.4L211.5,161.4L214.6,160.6L217.0,158.8L219.3,156.3L222.4,154.1L225.5,153.0L228.7,152.2L233.3,150.8L236.4,148.6L238.0,146.4L239.6,143.8L245.8,141.3L248.9,139.1L252.0,136.2L255.9,133.6L259.8,131.8L262.1,130.7L264.5,129.2L265.2,125.6L265.2,121.6L266.0,119.0L270.7,116.8L274.6,118.3L277.7,121.2L285.5,130.7L287.8,131.8L288.6,131.1L289.4,130.0L291.7,129.2L296.4,129.2L304.9,131.8L309.6,132.5L312.7,131.8L317.4,130.0L319.7,129.2L322.1,129.2L323.6,130.0L325.2,130.3L326.7,130.7L345.4,132.5L347.7,131.8L354.8,129.2L356.3,128.5L356.3,127.4L357.1,126.3L357.9,126.3L359.4,127.0L360.2,127.8L360.2,128.9L361.0,129.2L367.2,134.0L371.1,135.8L379.7,132.5L384.3,134.0L388.2,135.8L392.1,135.1L389.0,133.6L388.2,131.4L388.2,129.2L387.4,126.3L392.1,125.2L398.3,127.8L403.0,131.4L406.9,135.1L410.0,139.8L411.6,140.9L423.3,141.3L451.3,136.2L452.8,136.2L455.2,137.3L458.3,140.6L460.6,142.0L463.7,142.7L466.8,142.4L469.2,141.3L473.1,143.8L475.4,145.3L477.0,145.7L478.5,146.4L480.9,150.4L482.4,151.5L484.0,151.9L487.1,151.9L489.4,151.5L492.5,149.7L494.9,150.4L497.2,151.1L498.8,151.5L505.8,148.6L507.3,147.9L508.9,146.8L510.4,147.1L512.8,148.2L515.1,148.6L541.6,148.6L547.0,148.2L549.3,146.4L562.6,139.8L575.8,137.6L580.5,135.4L585.2,134.7L590.6,132.5L596.8,131.4L599.2,130.7L602.3,129.2L606.2,126.3L610.1,123.0L611.6,119.7L613.2,118.3L628.0,114.3L638.9,106.6L641.2,106.2L642.8,103.7L646.6,103.7L656.0,107.0L657.5,104.8L665.3,98.9L669.2,93.8L677.8,78.1L677.0,72.6L677.8,70.1L680.9,68.6L678.6,67.5L677.8,67.2L677.8,65.3L681.7,65.7L686.3,67.9L689.5,68.6L688.7,65.7L684.8,62.1L684.0,59.5L687.1,61.0L691.0,62.1L694.1,63.2L695.7,65.3L697.2,65.3L696.5,59.9L692.6,58.0L686.3,57.7L680.9,56.6L668.4,48.9L663.0,47.8L663.0,46.4L666.1,45.6L668.4,44.2L670.8,42.0L670.8,43.1L671.6,44.9L673.9,46.4L673.1,44.2L673.9,42.3L676.2,39.1L677.8,39.1L679.3,44.9L684.0,50.7L689.5,54.4L694.1,53.7L693.4,52.9L689.5,50.7L692.6,50.7L697.2,52.2L698.8,52.2L699.6,51.5L701.1,48.6L702.7,47.8L710.5,32.9L707.4,31.4L705.0,29.6L705.8,27.7L709.7,27.0L712.0,25.9L712.8,23.0L713.6,19.7L718.3,18.2L718.3,16.8L715.9,15.7L715.1,13.5L714.4,10.6L713.6,7.7L714.4,6.2L712.8,5.5L711.3,3.6L712.0,0.4L714.4,-1.8L719.2,-5L805,-5L805,480.7L-5,480.7ZM614.0,113.2L612.4,109.2L607.7,107.3L602.3,105.9L597.6,103.3L595.3,97.8L597.6,93.5L602.3,91.6L603.8,92.4L605.4,93.8L610.8,99.3L614.0,102.2L616.3,107.3ZM498.8,127.8L494.9,127.4L492.5,126.7L492.5,124.9L495.6,121.9L498.0,120.5L498.8,120.5L504.2,118.6L506.5,117.6L510.4,114.3L511.2,113.5L512.8,112.4L514.3,112.1L516.7,111.3L518.2,111.3L522.1,112.8L523.7,113.2L524.4,112.4L529.9,108.4L536.1,106.2L538.5,105.1L540.0,102.6L541.6,105.5L540.8,105.9L540.0,107.0L542.3,110.6L543.1,111.3L548.6,114.6L549.3,115.0L557.1,116.5L558.7,117.2L563.4,118.6L565.7,124.9L562.6,130.0L555.6,131.8L547.8,131.8L541.6,129.2L542.3,127.4L540.8,124.5L537.7,123.8L535.3,127.8L536.9,129.2L531.4,132.9L524.4,134.0L517.4,133.3L510.4,130.7L506.5,128.9L505.0,128.1ZM426.4,105.5L423.3,101.9L420.1,101.9L416.2,99.7L414.7,103.0L406.1,101.9L403.0,101.5L398.3,102.2L397.6,102.6L396.8,102.6L396.8,101.5L396.8,100.0L397.6,98.6L398.3,97.1L399.1,96.7L406.9,98.2L409.2,97.8L414.7,95.6L415.5,94.6L417.0,93.8L424.0,91.3L427.9,89.4L430.3,89.4L431.8,93.1L434.1,94.2L435.7,93.1L436.5,90.9L436.5,88.3L434.9,86.2L442.7,75.2L446.6,73.0L447.4,74.1L448.2,76.3L448.2,77.4L453.6,79.9L452.1,88.3L448.9,90.9L440.4,94.6L436.5,97.1L431.8,97.8L428.7,99.7L428.7,102.2ZM630.3,98.6L628.7,100.0L626.4,100.8L624.9,101.5L622.5,101.5L621.0,100.8L617.1,96.7L614.7,94.9L612.4,94.2L611.6,92.7L613.2,89.4L614.7,87.3L617.1,85.8L620.2,84.7L623.3,84.7L624.9,88.3L627.2,91.6L631.9,96.7ZM643.5,81.4L645.1,83.6L645.9,86.5L643.5,92.7L639.6,94.2L634.2,84.7L633.4,83.2L635.0,83.2L637.3,83.6L639.6,85.1L640.4,85.4L640.4,84.3L639.6,83.2L636.5,81.0L635.8,78.9L638.9,78.9ZM207.6,45.6L212.3,48.6L213.9,53.7L210.8,58.4L208.4,59.1L205.3,57.7L204.5,56.6L203.0,55.9L201.4,54.8L201.4,51.8L203.7,49.3L205.3,46.7ZM141.5,107.3L143.8,106.6L146.1,109.2L146.1,109.9L145.4,110.6L146.1,111.3L144.6,114.6L142.3,116.5L141.5,116.1L139.9,115.4L139.1,114.6L139.9,113.2L139.9,111.0ZM80.8,30.7L83.1,32.5L83.9,34.3L83.9,35.8L83.9,36.5L83.1,38.3L82.3,39.8L80.8,39.1L80.8,36.1L81.5,35.0L80.8,35.4L80.8,34.3L80.8,33.6L80.0,33.9L80.0,34.3L79.2,34.3L80.0,35.0L78.4,33.9L78.4,32.1L80.0,30.7ZM264.5,87.6L267.6,84.3L273.0,81.4L277.7,82.9L280.0,86.2L281.6,92.0L280.8,95.3L276.1,100.8L272.2,104.0L268.4,107.3L266.0,104.4L263.7,101.1L260.6,95.6L261.3,91.6ZM656.0,67.2L645.1,64.3L645.1,60.6L654.4,53.3L657.5,49.3L658.3,49.3L657.5,53.7L659.1,57.7L662.2,60.2L670.8,64.3L674.7,67.9L674.7,70.1L671.6,71.2L666.1,70.1Z";
const MAPB = { w: 51.35, n: 24.75, k: 800 / ((55.05 - 51.35) * Math.PI / 180), h: 476 };
const proj = (lat, lng) => [(lng - MAPB.w) * Math.PI / 180 * MAPB.k, (MAPB.n - lat) * Math.PI / 180 * MAPB.k];
const TOWNS = [
  { en: "Abu Dhabi", ar: "أبوظبي", lat: 24.47, lng: 54.37 }, { en: "Ghayathi", ar: "غياثي", lat: 23.84, lng: 52.81 }, { en: "Liwa (Mezaira'a)", ar: "ليوا (مزيرعة)", lat: 23.13, lng: 53.79 }];
const LABEL = { jd: [-12, -26, "end"], ruwais: [0, 22, "middle"], sila: [0, 22, "middle"], mirfa: [0, 22, "middle"], zayed: [0, 22, "middle"], moreeb: [-14, -26, "end"], hameem: [6, 24, "middle"] };
const LIWA = [[23.10, 53.55], [23.13, 53.70], [23.14, 53.85], [23.12, 54.00], [23.08, 54.15], [23.02, 54.30], [22.98, 54.45], [22.95, 54.60]];
const ST = {
  clean:  { c: "#2e8b57", shape: "●", pub: ["Clean", "نظيف"], staff: ["No open reports", "لا بلاغات مفتوحة"] },
  open:   { c: "#d68910", shape: "▲", pub: ["Being cleaned", "قيد التنظيف"], staff: ["Being handled", "قيد المعالجة"] },
  urgent: { c: "#c0392b", shape: "■", pub: ["Reported, team informed", "تم التبليغ، والفريق على علم"], staff: ["Urgent open", "عاجل مفتوح"] }
};
const mapMode = () => store.get("nq_mapmode", "drawn");
const MF = { st: "", kind: "" }; // map filters: status and place kind
let MAPS = [];
const gmaps = p => p ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}` : "https://www.google.com/maps/search/?api=1&query=Al+Dhafra+Region";
const gdir = p => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
const showPlace = p => (!MF.kind || p.kind === MF.kind) && (!MF.st || placeStatus(p.id).cls === MF.st);
/* redraw only the maps, without jumping to the top of the page */
function refreshMaps() {
  MAPS = [];
  document.querySelectorAll(".mapwrap").forEach(w => { const k = w.dataset.kind, d = document.createElement("div"); d.innerHTML = mapView(k); w.replaceWith(d.firstElementChild); });
  initMaps();
}
function setMapMode(m) { store.set("nq_mapmode", m); refreshMaps(); }
function setMF(key, v) { MF[key] = MF[key] === v ? "" : v; refreshMaps(); }

function mapView(kind) { // kind: "public" | "staff"
  const id = "map" + Math.random().toString(36).slice(2, 7), mode = mapMode();
  MAPS.push({ id, kind, mode });
  const tabs = [["drawn", "map", "Drawn", "مرسومة"], ["street", "pin", "Street", "شوارع"], ["sat", "globe", "Satellite", "قمر صناعي"]]
    .map(([k, i, en, ar]) => `<button class="mtab ${mode === k ? "on" : ""}" onclick="setMapMode('${k}')">${ic(i)} ${t(en, ar)}</button>`).join("")
    + `<a class="mtab gm" target="_blank" rel="noopener" href="${gmaps()}">${ic("external")} ${t("Google Maps", "خرائط Google")}</a>`;
  const chip = (key, v, inner) => `<button class="lchip ${MF[key] === v ? "on" : ""}" onclick="setMF('${key}','${v}')" aria-pressed="${MF[key] === v}">${inner}</button>`;
  const leg = ["clean", "open", "urgent"].map(s => chip("st", s, `<i class="dot" style="background:${ST[s].c}"></i>${esc(t(...ST[s][kind === "public" ? "pub" : "staff"]))}`)).join("")
    + chip("kind", "beach", `${ic("beach")} ${t("Beach", "شاطئ")}`) + chip("kind", "camp", `${ic("tent")} ${t("Desert camp", "مخيم صحراوي")}`)
    + (MF.st || MF.kind ? `<button class="lchip clear" onclick="MF.st='';MF.kind='';refreshMaps()">${ic("close")} ${t("Show all", "عرض الكل")}</button>` : "");
  return `<div class="mapwrap" data-kind="${kind}"><div class="mtabs">${tabs}</div><div id="${id}" class="map ${mode !== "drawn" ? "live" : ""}">${drawnMap(kind)}</div>
    <div class="legend" role="group" aria-label="${t("Filter the map", "تصفية الخريطة")}">${leg}</div>
    <div id="${id}-info" class="mapinfo">${t("Tap a place on the map to see its status. Tap the colours or place types above to filter.", "اضغط على مكان في الخريطة لترى حالته، واضغط على الألوان أو أنواع الأماكن لتصفية الخريطة.")}</div></div>`;
}
function drawnMap(kind) {
  const towns = TOWNS.map(tw => { const [x, y] = proj(tw.lat, tw.lng); return `<circle cx="${x}" cy="${y}" r="3" fill="#6b5a3a"/><text x="${x + 6}" y="${y - 5}" class="town">${esc(t(tw.en, tw.ar))}</text>`; }).join("");
  const liwa = LIWA.map(([a, b]) => { const [x, y] = proj(a, b); return `<circle cx="${x}" cy="${y}" r="7" fill="#7aa95c" opacity=".55"/>`; }).join("");
  const pins = DIRTNA.places.filter(p => !p.test && showPlace(p)).map(p => {
    const [x, y] = proj(p.lat, p.lng), st = placeStatus(p.id), s = ST[st.cls];
    return `<g class="pin ${st.cls === "urgent" ? "pulse" : ""}" onclick="mapInfo(this,'${p.id}','${kind}')" tabindex="0" role="button" aria-label="${esc(L(p))}: ${esc(t(...s[kind === "public" ? "pub" : "staff"]))}">
      <circle cx="${x}" cy="${y}" r="${st.n ? 16 : 11}" fill="${s.c}" opacity=".22"/>
      <path d="M${x} ${y + 2} c-8 -10 -11 -14 -11 -20 a11 11 0 0 1 22 0 c0 6 -3 10 -11 20z" fill="${s.c}" stroke="#fff" stroke-width="2"/>
      <svg x="${x - 7}" y="${y - 25}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[kindIcon(p)]}</svg>
      <text x="${x + (LABEL[p.id] || [0])[0]}" y="${y + (LABEL[p.id] || [0, 19])[1]}" text-anchor="${(LABEL[p.id] || [0, 0, "middle"])[2]}" class="plabel">${esc(L(p))}${kind === "staff" && st.n ? " (" + st.n + ")" : ""}</text></g>`;
  }).join("");
  const [sx] = proj(23, 52), [sx2] = proj(23, 52 + 50 / 102.5);
  return `<svg viewBox="0 0 800 ${MAPB.h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${t("Map of Al Dhafra", "خريطة الظفرة")}">
  <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7dbe8"/><stop offset="1" stop-color="#6cc0d4"/></linearGradient>
  <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e4be"/><stop offset=".55" stop-color="#ecd29b"/><stop offset="1" stop-color="#e0b870"/></linearGradient>
  <pattern id="dunes" width="46" height="20" patternUnits="userSpaceOnUse"><path d="M0 16 q11 -11 23 0 t23 0" fill="none" stroke="#c99a4a" stroke-width="1.2" opacity=".4"/></pattern>
  <pattern id="waves" width="40" height="14" patternUnits="userSpaceOnUse"><path d="M0 7 q10 -6 20 0 t20 0" fill="none" stroke="#fff" stroke-width="1" opacity=".35"/></pattern>
  <clipPath id="landclip"><path d="${DHAFRA_LAND}"/></clipPath></defs>
  <rect width="800" height="${MAPB.h}" fill="url(#sea)"/><rect width="800" height="200" fill="url(#waves)"/>
  <path d="${DHAFRA_LAND}" fill="url(#sand)" stroke="#caa66a" stroke-width="1.2"/>
  <g clip-path="url(#landclip)"><rect y="250" width="800" height="${MAPB.h - 250}" fill="url(#dunes)"/>${liwa}</g>
  <text x="380" y="40" class="sea">${t("Arabian Gulf", "الخليج العربي")}</text><text x="18" y="30" class="country">${t("Qatar", "قطر")}</text>
  <text x="18" y="${MAPB.h - 16}" class="country">${t("Saudi Arabia", "السعودية")}</text>
  <text x="${proj(23.0, 53.6)[0]}" y="${proj(23.0, 53.6)[1] + 26}" class="region">${t("Liwa oasis", "واحة ليوا")}</text>
  ${towns}${pins}
  <g transform="translate(772,300)"><path d="M0 -18 L7 4 L0 0 L-7 4Z" fill="#17312b"/><text y="18" text-anchor="middle" class="town">N</text></g>
  <g transform="translate(600,${MAPB.h - 22})"><rect width="${sx2 - sx}" height="5" fill="#17312b"/><text y="-5" class="town">50 km</text></g></svg>`;
}
function placeHTML(id, kind) {
  const p = place(id), st = placeStatus(id), s = ST[st.cls];
  const last = DB.reports.filter(r => r.place === id && r.status === "cleared").map(r => r.history.find(h => h.status === "cleared")).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at))[0];
  let h = `<div class="mi"><b class="tline">${ic(kindIcon(p))} ${esc(L(p))}</b> <span class="badge" style="background:${s.c}">${s.shape} ${esc(t(...s[kind === "public" ? "pub" : "staff"]))}</span>`;
  if (last) h += `<div class="note">${t("Last cleared", "آخر تنظيف")}: ${when(last.at)}</div>`;
  if (kind === "staff") {
    const open = DB.reports.filter(r => r.place === id && !["cleared", "rejected"].includes(r.status));
    h += open.length ? open.map(r => `<div class="note">${esc(L(type(r.type)))} · ${esc(r.code)} · ${esc(stName(r.status))}${r.urgent ? " · " + t("URGENT", "عاجل") : ""} · ${when(r.createdAt)}</div>`).join("") : `<div class="note">${t("No open reports.", "لا بلاغات مفتوحة.")}</div>`;
  }
  h += `<div class="mibtns">${kind === "public" ? `<a class="btn sm green" href="#/report?p=${id}">${ic("camera")} ${t("Report here", "بلّغ هنا")}</a>` : ""}<a class="btn sm ghost" target="_blank" rel="noopener" href="${gmaps(p)}">${ic("external")} ${t("Open in Google Maps", "افتح في خرائط Google")}</a><a class="btn sm ghost" target="_blank" rel="noopener" href="${gdir(p)}">${ic("directions")} ${t("Directions", "الاتجاهات")}</a></div>`;
  return h + `</div>`;
}
function mapInfo(el, id, kind) { const box = el.closest(".mapwrap").querySelector(".mapinfo"); box.innerHTML = placeHTML(id, kind); }
function initMaps() {
  const list = MAPS; MAPS = [];
  list.forEach(m => {
    if (m.mode === "drawn") return;
    const el = $(m.id); if (!el) return;
    if (!window.LF || !navigator.onLine) { el.classList.remove("live"); el.insertAdjacentHTML("afterbegin", `<p class="note">${t("Live map needs internet. Showing the drawn map.", "الخريطة المباشرة تحتاج إنترنت. نعرض الخريطة المرسومة.")}</p>`); return; }
    const svg = el.innerHTML; el.innerHTML = "";
    const map = LF.map(el, { scrollWheelZoom: false, attributionControl: true }).fitBounds([[22.8, 51.6], [24.4, 54.8]]);
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    const layer = m.mode === "sat"
      ? LF.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" })
      : LF.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Map © Esri, HERE, Garmin, © OpenStreetMap contributors" });
    let errs = 0; layer.on("tileerror", () => { if (++errs === 4) { map.remove(); el.classList.remove("live"); el.innerHTML = svg; } });
    layer.addTo(map);
    DIRTNA.places.filter(showPlace).forEach(p => {
      const st = placeStatus(p.id), s = ST[st.cls];
      const icon = LF.divIcon({ className: "lpin", html: `<div style="background:${s.c}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[kindIcon(p)]}</svg></div>`, iconSize: [34, 34], iconAnchor: [17, 34] });
      LF.marker([p.lat, p.lng], { icon, title: L(p) }).addTo(map).bindPopup(placeHTML(p.id, m.kind));
    });
    /* the test place is outside Al Dhafra, so a small button jumps to it */
    const tp = DIRTNA.places.find(p => p.test);
    if (tp) { const C = LF.Control.extend({ onAdd() { const b = LF.DomUtil.create("button", "lfbtn"); b.type = "button"; b.innerHTML = ic("pin") + " " + t("Test place", "مكان التجربة");
      let there = false; b.onclick = e => { e.stopPropagation(); there = !there; if (there) map.flyTo([tp.lat, tp.lng], 15); else map.flyToBounds([[22.8, 51.6], [24.4, 54.8]]); b.innerHTML = ic("pin") + " " + (there ? t("Back to Al Dhafra", "رجوع للظفرة") : t("Test place", "مكان التجربة")); }; return b; } });
      new C({ position: "topright" }).addTo(map); }
  });
}
