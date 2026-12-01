/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · TEHDİT AĞI  (sadece tehdit.html)
   Veri: data/tehdit.json (MITRE ATT&CK'ten hazırlandı), data/mitre-tr.json (Türkçe çeviriler), data/dunya.json (harita), data/kev-ozet.json (CISA yedeği).
   Metinler data/texts.js içindeki tw.* anahtarlarında. Kütüphaneler: assets/vendor/d3, topojson-client.
   İçindekiler: 1 Ayarlar · 2 Veri · 3 Filtreler · 4 Arama · 5 Örümcek ağı · 6 Seçim ve detay · 7 Karşılaştırma · 8 Harita · 9 Matris · 10 CISA özeti · 11 Başlat
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
const { $, esc, T } = Site;
const RM = Site.reduceMotion();

/* ── 1. Ayarlar ── */
const COL = { ru: "#ff4d6d", cn: "#c9a45c", kp: "#b58cff", ir: "#3ddc97", xx: "#ff9f43", cr: "#ff6fb1", na: "#2ea8ff" };
const ORDER = ["ru", "cr", "na", "cn", "kp", "xx", "ir"];
const PRE = ["all", "me", "st", "cr"];
const ME_CC = [376, 422, 275, 784, 760, 792];
const ME_MAP = [792, 364, 368, 760, 422, 376, 275, 400, 682, 784, 634, 414, 48, 512, 887, 818];
const CCN = { 643: ["Rusya", "Russia"], 156: ["Çin", "China"], 408: ["Kuzey Kore", "North Korea"], 364: ["İran", "Iran"], 704: ["Vietnam", "Vietnam"], 586: ["Pakistan", "Pakistan"], 356: ["Hindistan", "India"], 422: ["Lübnan", "Lebanon"], 112: ["Belarus", "Belarus"], 792: ["Türkiye", "Türkiye"], 376: ["İsrail", "Israel"], 275: ["Filistin", "Palestine"], 784: ["BAE", "UAE"], 760: ["Suriye", "Syria"], 410: ["Güney Kore", "South Korea"], 398: ["Kazakistan", "Kazakhstan"] };
const TAC = { "reconnaissance": ["Keşif", "Reconnaissance"], "resource-development": ["Kaynak geliştirme", "Resource development"], "initial-access": ["İlk erişim", "Initial access"], "execution": ["Çalıştırma", "Execution"], "persistence": ["Kalıcılık", "Persistence"], "privilege-escalation": ["Yetki yükseltme", "Privilege escalation"], "stealth": ["Gizlenme", "Stealth"], "defense-impairment": ["Savunmayı bozma", "Defense impairment"], "defense-evasion": ["Savunma atlatma", "Defense evasion"], "credential-access": ["Kimlik bilgisi", "Credential access"], "discovery": ["İç keşif", "Discovery"], "lateral-movement": ["Yanal hareket", "Lateral movement"], "collection": ["Toplama", "Collection"], "command-and-control": ["Komuta-kontrol", "Command and control"], "exfiltration": ["Dışarı sızdırma", "Exfiltration"], "impact": ["Etki", "Impact"] };
const SEC = { "Devlet": "Government", "Savunma": "Defense", "Enerji": "Energy", "Finans": "Finance", "Sağlık": "Health", "Telekom": "Telecom", "Eğitim": "Education", "Teknoloji": "Technology", "Üretim": "Manufacturing", "Medya": "Media", "STK / aktivist": "NGO / activists", "Havacılık": "Aviation", "Kripto": "Crypto", "Perakende": "Retail" };
const tr = () => Site.L !== "en";
const two = a => a ? (tr() ? a[0] : a[1]) : "";
const cName = k => T("tw.c." + k);
const ccName = c => two(CCN[c]) || "#" + c;
const tacName = s => two(TAC[s]) || s;
const secName = s => tr() ? s : (SEC[s] || s);
/* MITRE metinlerinin Türkçesi: data/mitre-tr.json. Çeviri yoksa İngilizce asıl metin gösterilir. */
let M = { t: {}, g: {}, s: {} };
const tN = (id, en) => (tr() && M.t[id]) || en;
const descOf = o => { const k = o.id[0] === "G" ? "g" : "s"; return tr() && M[k][o.id] ? { t: M[k][o.id], tr: true } : { t: o.d, tr: false }; };
const descHtml = (o, extra) => { const d = descOf(o), note = [d.tr ? T("tw.p.trnote") : "", extra || ""].filter(Boolean).join(" "); return '<p lang="' + (d.tr ? "tr" : "en") + '">' + esc(d.t) + "</p>" + (note ? '<p class="n">' + esc(note) + "</p>" : ""); };

/* ── 2. Veri ── */
let D = null, WORLD = null, G = [], byId = {}, nodes = [], PAIRS = [];
const F = { c: new Set(), pre: "all", tech: null, cc: null };
let vis = new Set(), view = "web", sel = null, cmpA = null, cmpB = null, picking = false;
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2400); };
const tip = $("#tip");
function showTip(e, html, col) { tip.innerHTML = html; tip.style.setProperty("--c", col || "#c9a45c"); tip.style.left = Math.min(e.clientX + 14, innerWidth - 310) + "px"; tip.style.top = Math.min(e.clientY + 14, innerHeight - 80) + "px"; tip.classList.add("on"); }
const hideTip = () => tip.classList.remove("on");

Site.hold(Promise.all([fetch("data/tehdit.json").then(r => r.json()), fetch("data/dunya.json").then(r => r.json()), fetch("data/mitre-tr.json").then(r => r.json()).catch(() => null)])
  .then(([d, w, m]) => { D = d; WORLD = w; if (m) M = m; init(); })
  .catch(() => { $("#load").textContent = T("tw.err"); }));

function init() {
  G = D.g;
  G.forEach(g => { const n = { id: g.id, k: "g", o: g, c: g.c, r: 3.2 + Math.sqrt(g.s.length) * 1.15, on: true }; nodes.push(n); byId[g.id] = n; });
  D.s.forEach(s => { const n = { id: s.id, k: "s", o: s }; nodes.push(n); byId[s.id] = n; });
  nodes.forEach(n => { n.nb = new Set(); });
  G.forEach(g => g.s.forEach(sid => { const s = byId[sid]; if (s) { byId[g.id].nb.add(s); s.nb.add(byId[g.id]); } }));
  nodes.forEach(n => { if (n.k === "s") { const cs = {}; n.nb.forEach(g => { cs[g.c] = (cs[g.c] || 0) + 1; }); n.c = Object.keys(cs).sort((a, b) => cs[b] - cs[a])[0] || "na"; } });
  const gl = G.map(g => byId[g.id]);
  for (let a = 0; a < gl.length; a++) for (let b = a + 1; b < gl.length; b++) { let sh = 0; gl[a].o.s.forEach(s => { if (gl[b].o.s.indexOf(s) >= 0) sh++; }); if (sh) PAIRS.push({ a: gl[a], b: gl[b], n: sh }); }
  $("#bar").textContent = "tehdit-agi // MITRE ATT&CK v" + D.meta.v;
  layout(); $("#sG").textContent = G.length; $("#sS").textContent = D.s.length;
  $("#load").hidden = true;
  filters(); apply(); zoomSetup(); fit(false); requestAnimationFrame(loop); kev(); trgDraw();
  setTimeout(() => { resize(); if (!touched && !sel) fit(false); }, 350);
  const h = decodeURIComponent(location.hash.slice(1)); if (h && byId[h]) setTimeout(() => select(byId[h]), RM ? 0 : 2400);
}

/* ── 3. Filtreler ── */
function filters() {
  $("#pre").innerHTML = PRE.map(p => '<button type="button" data-p="' + p + '" aria-pressed="' + (F.pre === p) + '">' + esc(T("tw.pre." + p)) + "</button>").join("");
  const cnt = {}; G.forEach(g => { cnt[g.c] = (cnt[g.c] || 0) + 1; });
  $("#cats").innerHTML = ORDER.filter(k => cnt[k]).map(k => '<button type="button" data-c="' + k + '" aria-pressed="' + F.c.has(k) + '" style="--c:' + COL[k] + '"><i></i>' + esc(cName(k)) + " <small>" + cnt[k] + "</small></button>").join("");
}
function pass(g) {
  if (F.c.size && !F.c.has(g.c)) return false;
  if (F.pre === "me" && !(g.me || g.c === "ir" || ME_CC.indexOf(g.cc) >= 0)) return false;
  if (F.pre === "st" && g.mot !== "st") return false;
  if (F.pre === "cr" && g.mot !== "cr") return false;
  if (F.tech && g.tp.indexOf(F.tech) < 0) return false;
  if (F.cc && g.cc !== F.cc) return false;
  return true;
}
function apply() {
  vis = new Set(G.filter(pass).map(g => g.id));
  nodes.forEach(n => { if (n.k === "g") n.on = vis.has(n.id); });
  $("#sV").textContent = vis.size;
  list();
  if (view === "map") renderMap();
  if (view === "mx") renderMx();
}
function list() {
  const arr = G.filter(g => vis.has(g.id)).sort((a, b) => b.s.length - a.s.length);
  /* etkin filtreler: tek satırda küçük etiketler; × ile tek tek, "temizle" ile hepsi kalkar */
  const tags = [];
  if (F.tech) tags.push('<button type="button" class="ftag" data-clr="t" title="' + esc(T("tw.clear")) + '">' + esc(F.tech + " " + (D.tech[F.tech] ? tN(F.tech, D.tech[F.tech].n) : "")) + " ×</button>");
  if (F.cc) tags.push('<button type="button" class="ftag" data-clr="cc" title="' + esc(T("tw.clear")) + '">' + esc(ccName(F.cc)) + " ×</button>");
  const many = tags.length + F.c.size + (F.pre !== "all" ? 1 : 0) > 1;
  const extra = tags.length || many ? '<div class="fbar">' + tags.join("") + (many ? '<button type="button" class="lnk" data-clr="all">' + esc(T("tw.clearall")) + "</button>" : "") + "</div>" : "";
  $("#glist").innerHTML = extra + (arr.length ? arr.map(g => '<button type="button" data-go="' + g.id + '" style="--c:' + COL[g.c] + '" class="' + (sel && sel.id === g.id ? "on" : "") + '"><i></i><span>' + esc(g.n) + "</span><small>" + g.s.length + "</small></button>").join("") : '<p class="none">' + esc(T("tw.none")) + "</p>");
}
$("#pre").addEventListener("click", e => { const b = e.target.closest("[data-p]"); if (!b) return; F.pre = b.dataset.p; if (F.pre === "all") { F.c.clear(); F.tech = null; F.cc = null; } filters(); apply(); if (F.pre === "me" && view === "map") region("me"); });
$("#cats").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; const k = b.dataset.c; F.c.has(k) ? F.c.delete(k) : F.c.add(k); filters(); apply(); });
$("#glist").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.clr === "t") { F.tech = null; apply(); } else if (b.dataset.clr === "cc") { F.cc = null; apply(); } else if (b.dataset.clr === "all") { F.pre = "all"; F.c.clear(); F.tech = null; F.cc = null; filters(); apply(); } else if (b.dataset.go) select(byId[b.dataset.go]); });
document.querySelectorAll(".vt [data-v]").forEach(b => b.addEventListener("click", () => setView(b.dataset.v)));
function setView(v) {
  view = v;
  document.querySelectorAll(".vt [data-v]").forEach(b => b.setAttribute("aria-selected", b.dataset.v === v));
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  if (v === "map") renderMap(); if (v === "mx") renderMx(); if (v === "web") { resize(); if (sel) flyTo(sel); else if (!touched) fit(false); }
}

/* ── 4. Arama (diğer adlar ve teknik kodları da) ── */
const q = $("#q"), sug = $("#sug"); let res = [], ri = -1;
const nm = s => Site.norm(s).replace(/[^a-z0-9.]/g, "");
q.addEventListener("input", () => {
  const v = nm(q.value); res = []; if (v.length < 2) { sug.classList.remove("on"); return; }
  nodes.forEach(n => { const a = nm(n.o.n); let hit = a.indexOf(v) >= 0 ? n.o.n : null; if (!hit && n.k === "g") for (const x of n.o.a) if (nm(x).indexOf(v) >= 0) { hit = x; break; } if (hit) res.push({ n, h: hit, sc: (a.indexOf(v) === 0 ? 0 : 1) + (n.k === "g" ? 0 : .5) }); });
  Object.keys(D.tech).forEach(id => { const t = D.tech[id]; const tn = tN(id, t.n); if (nm(id).indexOf(v) === 0 || nm(t.n).indexOf(v) >= 0 || nm(tn).indexOf(v) >= 0) res.push({ t: id, h: tn, sc: 2 }); });
  res.sort((a, b) => a.sc - b.sc); res = res.slice(0, 8); ri = -1;
  sug.innerHTML = res.length ? res.map((r, i) => r.t ? '<button type="button" data-i="' + i + '"><span>' + esc(r.t + " " + r.h) + "</span><small>" + esc(T("tw.s.tech")) + "</small></button>"
    : '<button type="button" data-i="' + i + '"><span>' + esc(r.n.o.n) + "</span><small>" + (r.h !== r.n.o.n ? "= " + esc(r.h) + "<br>" : "") + esc(r.n.k === "g" ? cName(r.n.c) : T(r.n.o.y === "m" ? "tw.s.mal" : "tw.s.tool")) + "</small></button>").join("") : '<button type="button" disabled><small>' + esc(T("tw.none")) + "</small></button>";
  sug.classList.add("on");
});
q.addEventListener("keydown", e => { if (!res.length) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); ri = (ri + (e.key === "ArrowDown" ? 1 : -1) + res.length) % res.length; [...sug.children].forEach((b, i) => b.classList.toggle("on", i === ri)); } if (e.key === "Enter") { e.preventDefault(); go(res[Math.max(0, ri)]); } });
sug.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) go(res[+b.dataset.i]); });
document.addEventListener("click", e => { if (!e.target.closest(".srch")) sug.classList.remove("on"); });
function go(r) {
  sug.classList.remove("on"); q.blur();
  if (r.t) { q.value = ""; F.tech = r.t; apply(); toast(r.t + " · " + vis.size + " " + T("tw.groups")); if (view === "web") fit(true); return; }
  q.value = r.n.o.n; if (r.n.k === "g" && !vis.has(r.n.id)) { F.pre = "all"; F.c.clear(); F.tech = null; F.cc = null; filters(); apply(); }
  select(r.n);
}

/* ── 5. Örümcek ağı ── */
const cv = $("#cv"), cx = cv.getContext("2d"), DPR = Math.min(devicePixelRatio || 1, 2);
let W = 0, H = 0, tf = d3.zoomIdentity, zoom, hover = null, t0 = 0, touched = false;
const SP = [], RINGS = [], RR = 520; let ripples = [], glints = [];
const SPR = {};
function sprite(c) { if (SPR[c]) return SPR[c]; const s = 64, k = document.createElement("canvas"); k.width = k.height = s; const g = k.getContext("2d"), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, c); gr.addColorStop(.25, c + "aa"); gr.addColorStop(1, c + "00"); g.fillStyle = gr; g.fillRect(0, 0, s, s); return SPR[c] = k; }
function resize() { const r = $("#v-web").getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; }
new ResizeObserver(() => { const ow = W, oh = H; resize(); if (zoom && !touched && !sel && (ow !== W || oh !== H)) fit(false); }).observe($("#stage"));
function layout() {
  resize(); const NR = 7, by = {};
  G.forEach(g => (by[g.c] = by[g.c] || []).push(byId[g.id]));
  const spk = ORDER.filter(k => by[k]).map(k => [k, Math.max(2, Math.ceil(by[k].length / NR))]);
  const S = spk.reduce((a, b) => a + b[1], 0);
  for (let j = 0; j < NR; j++) RINGS.push(RR * (.25 + j * .105)); RINGS.push(RR);
  let si = 0;
  spk.forEach(([k, cnt]) => {
    const arr = by[k].sort((a, b) => b.o.s.length - a.o.s.length), first = si;
    for (let i = 0; i < cnt; i++) { SP.push({ a: -Math.PI / 2 + (si + .5) / S * Math.PI * 2, c: k }); si++; }
    arr.forEach((n, i) => { const ring = Math.floor(i / cnt); let sp = first + (i % cnt); if (ring % 2) sp = first + cnt - 1 - (i % cnt); n.si = sp; const A = SP[sp].a, R = RINGS[ring] * (1 + ((i * 37) % 7 - 3) * .006); n.fx = Math.cos(A) * R; n.fy = Math.sin(A) * R; });
  });
}
function zoomSetup() { zoom = d3.zoom().scaleExtent([.25, 8]).on("zoom", e => { tf = e.transform; if (e.sourceEvent) touched = true; }); d3.select(cv).call(zoom).on("dblclick.zoom", null); }
function fit(anim) { if (!W) resize(); const k = Math.min(W, H) / (RR * 2.42 + 30); d3.select(cv).transition().duration(anim && !RM ? 900 : 0).call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(k)); }
function flyTo(n) {
  if (view !== "web") return;
  const pts = n.k === "g" ? [n] : [...n.nb]; if (!pts.length) return;
  const dw = $("#drw").classList.contains("on") && innerWidth > 600 ? Math.min(370, W) : 0;
  const x0 = d3.min(pts, p => p.fx), x1 = d3.max(pts, p => p.fx), y0 = d3.min(pts, p => p.fy), y1 = d3.max(pts, p => p.fy);
  const k = pts.length > 1 ? Math.min(2.2, (W - dw) * .7 / Math.max(x1 - x0, 80), H * .7 / Math.max(y1 - y0, 80)) : Math.max(tf.k, 1.8);
  d3.select(cv).transition().duration(RM ? 0 : 1100).call(zoom.transform, d3.zoomIdentity.translate((W - dw) / 2 - (x0 + x1) / 2 * k, H / 2 - (y0 + y1) / 2 * k).scale(k));
}
$("#zin").onclick = () => d3.select(cv).transition().duration(300).call(zoom.scaleBy, 1.5);
$("#zout").onclick = () => d3.select(cv).transition().duration(300).call(zoom.scaleBy, 1 / 1.5);
$("#zre").onclick = () => { touched = false; fit(true); };
function pick(ex, ey) { const r = cv.getBoundingClientRect(), p = tf.invert([ex - r.left, ey - r.top]); let best = null, bd = 1e9; nodes.forEach(n => { if (n.k !== "g") return; const dx = n.fx - p[0], dy = n.fy - p[1], d = dx * dx + dy * dy, rr = n.r + 9 / tf.k; if (d < rr * rr && d < bd) { bd = d; best = n; } }); return best; }
cv.addEventListener("pointermove", e => { const n = pick(e.clientX, e.clientY); if (n && n !== hover) ripple(n.fx, n.fy, .6); hover = n; if (n) { showTip(e, esc(n.o.n) + "<small>" + esc(cName(n.c)) + " · " + n.o.s.length + " " + esc(T("tw.tools")) + " · " + n.o.t.length + " " + esc(T("tw.tech")) + "</small>", COL[n.c]); cv.style.cursor = "pointer"; } else { hideTip(); cv.style.cursor = ""; } });
cv.addEventListener("pointerleave", () => { hover = null; hideTip(); });
cv.addEventListener("click", e => { const n = pick(e.clientX, e.clientY); if (n) select(n); else { const r = cv.getBoundingClientRect(), p = tf.invert([e.clientX - r.left, e.clientY - r.top]); ripple(p[0], p[1], 1); if (sel) close(); } });
/* titreşim */
function ripple(x, y, s) { if (RM) return; ripples.push({ x, y, t: performance.now(), s: s || 1 }); if (ripples.length > 6) ripples.shift(); }
function disp(x, y, now) { let o = 0; for (const r of ripples) { const dt = (now - r.t) / 1000; if (dt > 2.2) continue; const d = Math.hypot(x - r.x, y - r.y); o += Math.sin(d * .045 - dt * 14) * Math.exp(-dt * 2.2) * Math.exp(-d / 380) * 7 * r.s; } return o; }
function pt(a, R, now) { const x = Math.cos(a) * R, y = Math.sin(a) * R, o = disp(x, y, now); return [x + Math.cos(a) * o, y + Math.sin(a) * o]; }
/* örümcek */
const spi = { x: 0, y: 0, path: null, t: 0, d: 1, ang: -Math.PI / 2, moving: 0 };
function spiderTo(n) {
  const path = [[spi.x, spi.y]];
  if (Math.hypot(spi.x, spi.y) > 8) path.push([0, 0]);
  if (n && n.k === "g") path.push([n.fx, n.fy]); else if (path.length === 1) path.push([0, 0]);
  let L = 0; for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  spi.path = path; spi.t = performance.now(); spi.d = RM ? 1 : Math.max(900, L * 2.2);
}
function spiderStep(now) {
  if (!spi.path) return; const p = spi.path, k = Math.min(1, (now - spi.t) / spi.d), Ls = [0]; let tot = 0;
  for (let i = 1; i < p.length; i++) { tot += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); Ls.push(tot); }
  const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, dd = e * tot;
  for (let j = 1; j < p.length; j++) if (dd <= Ls[j]) { const f = (dd - Ls[j - 1]) / Math.max(1e-6, Ls[j] - Ls[j - 1]); spi.ang = Math.atan2(p[j][1] - p[j - 1][1], p[j][0] - p[j - 1][0]); spi.x = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * f; spi.y = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * f; break; }
  spi.moving = k < 1; if (k >= 1) { spi.x = p[p.length - 1][0]; spi.y = p[p.length - 1][1]; spi.path = null; }
}
function spider(now) {
  const s = Math.max(.7, 1.6 / Math.sqrt(tf.k)) * 1.6; cx.save(); cx.translate(spi.x, spi.y); cx.rotate(spi.ang + Math.PI / 2); cx.scale(s, s);
  const w = spi.moving ? Math.sin(now / 45) * 1.6 : Math.sin(now / 600) * .4;
  cx.strokeStyle = "#c9a45c"; cx.lineWidth = .9; cx.lineCap = "round"; cx.beginPath();
  for (let q2 = -1; q2 <= 1; q2 += 2) for (let j = 0; j < 4; j++) { const yy = -2.4 + j * 1.7, w2 = (j % 2 ? w : -w) * q2; cx.moveTo(q2 * 1.4, yy); cx.lineTo(q2 * 5.4, yy - 2.4 + w2); cx.lineTo(q2 * 7.6, yy + 1.4 + w2); }
  cx.stroke(); cx.fillStyle = "#121b28"; cx.beginPath(); cx.ellipse(0, 1.6, 2.6, 3.3, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.arc(0, -2.9, 1.8, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = "#ff4d6d"; cx.fillRect(-1, -3.6, .7, .7); cx.fillRect(.3, -3.6, .7, .7); cx.restore();
}
setInterval(() => { if (document.hidden || view !== "web" || RM || !SP.length) return; const s = SP[Math.random() * SP.length | 0]; glints.push({ a: s.a, t: performance.now(), d: 1600 + Math.random() * 1400, dir: Math.random() < .5 ? 1 : -1 }); }, 420);
function related(hl, n) { return PAIRS.some(p => (p.a === hl && p.b === n) || (p.b === hl && p.a === n)); }
function loop(now) {
  requestAnimationFrame(loop); if (view !== "web" || !W) return; if (!t0) t0 = now;
  const el = (now - t0) / 1000, E = RM ? 1 : 1 - Math.pow(1 - Math.min(1, el / 2.2), 3);
  ripples = ripples.filter(r => now - r.t < 2300);
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.fillStyle = "#050d1c"; cx.fillRect(0, 0, W, H);
  const hl = hover || sel, cmp = cmpA && cmpB; let hs = null;
  if (cmp) hs = new Set([cmpA, cmpB]); else if (hl) { hs = new Set([hl]); if (hl.k === "s") hl.nb.forEach(g => hs.add(g)); }
  cx.setTransform(DPR * tf.k, 0, 0, DPR * tf.k, DPR * tf.x, DPR * tf.y);
  const lw = Math.max(.45, .9 / tf.k);
  SP.forEach((s, i) => { const on = Math.min(1, Math.max(0, E * 1.4 - i / SP.length * .4)); if (on <= 0) return; cx.strokeStyle = COL[s.c] + (hs ? "26" : "50"); cx.lineWidth = lw * 1.1; cx.beginPath(); for (let k = 0; k <= 10; k++) { const p = pt(s.a, RR * 1.08 * on * k / 10, now); k ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); } cx.stroke(); });
  RINGS.forEach((R, j) => {
    const on = Math.min(1, Math.max(0, (E - .15 - j * .06) * 2.2)); if (on <= 0) return; const last = j === RINGS.length - 1;
    cx.strokeStyle = last ? "rgba(201,164,92," + (hs ? .14 : .32) + ")" : "rgba(143,208,255," + (hs ? .06 : .15) + ")"; cx.lineWidth = lw * (last ? 1.2 : .8); cx.beginPath();
    const n = Math.ceil(SP.length * on);
    for (let i = 0; i < n; i++) { const a1 = SP[i].a; let a2 = SP[(i + 1) % SP.length].a; if (i === SP.length - 1) a2 += Math.PI * 2; const p1 = pt(a1, R, now), p3 = pt(a2, R, now), c = pt((a1 + a2) / 2, R * (last ? .985 : .93), now); i ? cx.lineTo(p1[0], p1[1]) : cx.moveTo(p1[0], p1[1]); cx.quadraticCurveTo(c[0], c[1], p3[0], p3[1]); }
    cx.stroke();
  });
  cx.strokeStyle = "rgba(201,164,92," + (.45 * E).toFixed(2) + ")"; cx.lineWidth = lw; for (let h = 1; h <= 3; h++) { cx.beginPath(); cx.arc(0, 0, RINGS[0] * .12 * h, 0, 6.283); cx.stroke(); }
  if (E > .9) PAIRS.forEach(p => {
    let col = null, w = .6;
    if (cmp) { if ((p.a === cmpA && p.b === cmpB) || (p.a === cmpB && p.b === cmpA)) { col = "rgba(232,200,130,.95)"; w = 1 + p.n * .5; } }
    else if (hl && hl.k === "g") { if (p.a === hl || p.b === hl) { col = COL[hl.c] + "bb"; w = .6 + p.n * .35; } }
    else if (hl && hl.k === "s") { if (hs.has(p.a) && hs.has(p.b) && p.a.o.s.indexOf(hl.id) >= 0 && p.b.o.s.indexOf(hl.id) >= 0) col = "rgba(255,214,219,.55)"; }
    else if (p.n >= 5) col = "rgba(143,208,255,.09)";
    if (!col || !p.a.on || !p.b.on) return;
    cx.strokeStyle = col; cx.lineWidth = w / tf.k * Math.min(tf.k, 1.4); cx.beginPath(); cx.moveTo(p.a.fx, p.a.fy); cx.quadraticCurveTo((p.a.fx + p.b.fx) * .275, (p.a.fy + p.b.fy) * .275, p.b.fx, p.b.fy); cx.stroke();
  });
  cx.globalCompositeOperation = "lighter";
  glints = glints.filter(g => { const k = (now - g.t) / g.d; if (k > 1) return false; const p = pt(g.a, RR * 1.05 * (g.dir > 0 ? k : 1 - k), now), s = 4 / Math.sqrt(tf.k); cx.globalAlpha = hs ? .2 : .55; cx.drawImage(sprite("#8fd0ff"), p[0] - s, p[1] - s, s * 2, s * 2); cx.globalAlpha = 1; return true; });
  nodes.forEach(n => { if (n.k !== "g" || !n.on) return; const lit = hs ? hs.has(n) || (hl && hl.k === "g" && related(hl, n)) : true; if (!lit) return; const o = disp(n.fx, n.fy, now), A = SP[n.si].a, gs = n.r * (hs && hs.has(n) ? 5 : 3) * E; cx.globalAlpha = .8; cx.drawImage(sprite(COL[n.c]), n.fx + Math.cos(A) * o - gs, n.fy + Math.sin(A) * o - gs, gs * 2, gs * 2); cx.globalAlpha = 1; });
  cx.globalCompositeOperation = "source-over";
  const lab = [];
  nodes.forEach(n => {
    if (n.k !== "g") return; const o = disp(n.fx, n.fy, now), A = SP[n.si].a, x = n.fx * E + Math.cos(A) * o, y = n.fy * E + Math.sin(A) * o, col = COL[n.c]; n.x = x; n.y = y;
    if (!n.on) { cx.strokeStyle = "rgba(110,135,165,.5)"; cx.lineWidth = .9 / tf.k; cx.beginPath(); cx.arc(x, y, Math.max(2.2, n.r * .6), 0, 6.283); cx.stroke(); return; }
    const rel = hs ? (hs.has(n) || (hl && hl.k === "g" && related(hl, n))) : true;
    cx.globalAlpha = rel ? 1 : .26; cx.fillStyle = "#061019"; cx.beginPath(); cx.arc(x, y, n.r, 0, 6.283); cx.fill(); cx.lineWidth = Math.max(.9, 1.6 / tf.k); cx.strokeStyle = col; cx.stroke(); cx.fillStyle = col; cx.beginPath(); cx.arc(x, y, n.r * .42, 0, 6.283); cx.fill(); cx.globalAlpha = 1;
    if (rel) lab.push(n);
  });
  [sel, cmpB].forEach((s2, idx) => { if (!s2 || s2.k !== "g") return; const rr = s2.r + 9 / tf.k, a0 = el * .8 * (idx ? -1 : 1); cx.strokeStyle = idx ? "#c9a45c" : (cmpB ? "#2ea8ff" : COL[s2.c]); cx.lineWidth = 1.4 / tf.k; cx.setLineDash([6 / tf.k, 5 / tf.k]); cx.beginPath(); for (let j = 0; j <= 6; j++) { const a = a0 + j * Math.PI / 3; cx[j ? "lineTo" : "moveTo"](s2.x + Math.cos(a) * rr, s2.y + Math.sin(a) * rr); } cx.stroke(); cx.setLineDash([]); });
  if (E > .6) { spiderStep(now); spider(now); }
  /* etiketler: ekran koordinatında, çakışanlar atlanır */
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.textAlign = "center"; cx.textBaseline = "top";
  const cand = lab.filter(n => (hs && (hs.has(n) || (hl && hl.k === "g"))) || tf.k > 1.15 || n.o.s.length >= 16).map(n => ({ n, p: (hs && hs.has(n) ? 1e6 : 0) + n.o.s.length })).sort((a, b) => b.p - a.p);
  const boxes = [];
  cand.forEach(({ n }) => {
    const sx = n.x * tf.k + tf.x, sy = (n.y + n.r) * tf.k + tf.y + 3; if (sx < -60 || sx > W + 60 || sy < -20 || sy > H + 20) return;
    const big = hs && hs.has(n), fs = big ? 13 : 10.5; cx.font = (big ? "600 " : "500 ") + fs + "px " + getComputedStyle(document.body).getPropertyValue("--mono");
    const w = cx.measureText(n.o.n).width + 6, b = [sx - w / 2, sy, sx + w / 2, sy + fs + 2];
    for (const q2 of boxes) if (b[0] < q2[2] && b[2] > q2[0] && b[1] < q2[3] && b[3] > q2[1]) return; boxes.push(b);
    cx.fillStyle = "rgba(5,13,28,.7)"; cx.fillRect(b[0], b[1], w, fs + 2); cx.fillStyle = n === cmpA && cmpB ? "#8fd0ff" : n === cmpB ? "#e8c882" : big ? "#fff" : "rgba(214,228,245,.92)"; cx.fillText(n.o.n, sx, sy + 1);
  });
  if (E > .95) { const seen = {}; SP.forEach(s => { if (seen[s.c]) return; seen[s.c] = 1; const grp = SP.filter(x => x.c === s.c), am = (grp[0].a + grp[grp.length - 1].a) / 2, R = RR * 1.13; cx.font = "700 10.5px " + getComputedStyle(document.body).getPropertyValue("--mono"); cx.fillStyle = COL[s.c]; cx.textBaseline = "middle"; const txt = cName(s.c).toLocaleUpperCase(tr() ? "tr" : "en"), tw2 = cx.measureText(txt).width / 2 + 6; cx.fillText(txt, Math.max(tw2, Math.min(W - tw2, Math.cos(am) * R * tf.k + tf.x)), Math.sin(am) * R * tf.k + tf.y); }); }
}

/* ── 6. Seçim ve detay ── */
function select(n) {
  if (!n) return;
  if (picking && n.k === "g" && cmpA && n !== cmpA) { cmpB = n; picking = false; $("#cmpbar").classList.remove("on"); spiderTo(n); ripple(n.fx, n.fy, 1.2); compare(); return; }
  sel = n; cmpB = null; if (n.k === "g") cmpA = n; if (n.fx != null) ripple(n.fx, n.fy, 1.4); spiderTo(n); detail(n); flyTo(n); list(); if (view === "mx") renderMx();
  try { history.replaceState(null, "", "#" + n.id); } catch (e) {}
}
function close() { sel = null; cmpB = null; picking = false; $("#cmpbar").classList.remove("on"); $("#drw").classList.remove("on"); spiderTo(null); list(); if (view === "mx") renderMx(); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}  touched = false; if (view === "web") fit(true); }
$("#dx").onclick = close;
addEventListener("keydown", e => { if (e.key === "Escape" && $("#drw").classList.contains("on")) close(); });
function bars(o, col) { const tc = Object.keys(o.tc).map(k => [k, o.tc[k]]).sort((a, b) => b[1] - a[1]); if (!tc.length) return ""; const mx = tc[0][1]; return '<div class="tac" style="--c:' + col + '">' + tc.map((x, i) => "<div><span>" + esc(tacName(x[0])) + '</span><i style="width:' + (x[1] / mx * 100).toFixed(0) + "%;animation-delay:" + i * 35 + 'ms"></i><b>' + x[1] + "</b></div>").join("") + "</div>"; }
function detail(n) {
  const o = n.o, c = COL[n.c], dw = $("#drw"); dw.style.setProperty("--c", c); let h = "", top = "";
  if (n.k === "g") {
    top = '<div class="id">' + esc(o.id) + " · " + esc(T("tw.p.group")) + "</div><h3>" + esc(o.n) + '</h3><span class="tag" style="--c:' + c + '"><i></i>' + esc(cName(n.c)) + "</span>" + (o.me ? '<span class="tag" style="--c:#3ddc97"><i></i>' + esc(T("tw.pre.me")) + "</span>" : "") +
      '<div class="acts"><button type="button" data-a="cmp">' + esc(T("tw.p.cmp")) + '</button><button type="button" data-a="mx">' + esc(T("tw.p.mx")) + '</button><button type="button" data-a="link">' + esc(T("tw.p.link")) + "</button></div>";
    h += '<div class="nums"><div><b>' + o.s.length + "</b><span>" + esc(T("tw.tools")) + "</span></div><div><b>" + o.t.length + "</b><span>" + esc(T("tw.tech")) + "</span></div><div><b>" + o.k.length + "</b><span>" + esc(T("tw.camp")) + "</span></div></div>";
    if (o.a.length) h += "<h4>" + esc(T("tw.p.alias")) + '</h4><div class="chips">' + o.a.map(a => "<span>" + esc(a) + "</span>").join("") + "</div>";
    h += "<h4>" + esc(T("tw.p.desc")) + "</h4>" + descHtml(o, T("tw.p.note"));
    if (o.sec.length) h += "<h4>" + esc(T("tw.p.sec")) + '</h4><div class="chips">' + o.sec.map(s => "<span>" + esc(secName(s)) + "</span>").join("") + "</div>";
    h += "<h4>" + esc(T("tw.p.tac")) + "</h4>" + bars(o, c);
    if (o.s.length) h += "<h4>" + esc(T("tw.p.sw")) + '</h4><div class="chips">' + o.s.map(sid => { const s = byId[sid]; return s ? '<button type="button" data-go="' + sid + '" class="' + (s.o.y === "m" ? "m" : "") + '">' + esc(s.o.n) + "</button>" : ""; }).join("") + "</div>";
    if (o.k.length) h += "<h4>" + esc(T("tw.camp")) + '</h4><div class="chips">' + o.k.map(k => "<span>" + esc(k) + "</span>").join("") + "</div>";
    if (o.t.length) h += "<details><summary>" + esc(T("tw.p.techs")) + " (" + o.t.length + ')</summary><ul class="tl2">' + o.t.map(t => '<li><a href="https://attack.mitre.org/techniques/' + t[0].replace(".", "/") + '/" target="_blank" rel="noopener"><span>' + t[0] + "</span>" + esc(tN(t[0], t[1])) + "</a></li>").join("") + "</ul></details>";
  } else {
    top = '<div class="id">' + esc(o.id) + " · " + esc(T(o.y === "m" ? "tw.s.mal" : "tw.s.tool")) + "</div><h3>" + esc(o.n) + '</h3><span class="tag" style="--c:' + c + '"><i></i>' + o.g + " " + esc(T("tw.groups")) + '</span><div class="acts"><button type="button" data-a="link">' + esc(T("tw.p.link")) + "</button></div>";
    h += "<h4>" + esc(T("tw.p.desc")) + "</h4>" + descHtml(o);
    if (o.p.length) h += "<h4>" + esc(T("tw.p.plat")) + '</h4><div class="chips">' + o.p.map(p => "<span>" + esc(p) + "</span>").join("") + "</div>";
    h += "<h4>" + esc(T("tw.p.users")) + '</h4><div class="chips">' + [...n.nb].sort((a, b) => a.o.n.localeCompare(b.o.n)).map(g => '<button type="button" data-go="' + g.id + '">' + esc(g.o.n) + "</button>").join("") + "</div>";
  }
  h += '<a class="out" href="' + esc(o.u) + '" target="_blank" rel="noopener">' + esc(T("tw.p.open")) + "</a>";
  $("#dh").innerHTML = top; $("#db").innerHTML = h; $("#db").scrollTop = 0; dw.classList.add("on");
}
$("#dh").addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
  if (a === "cmp") { picking = true; $("#cmpt").textContent = T("tw.cmp.pick"); $("#cmpbar").classList.add("on"); if (innerWidth <= 600) $("#drw").classList.remove("on"); }
  if (a === "mx") setView("mx");
  if (a === "end") $("#cmpx").click();
  if (a === "link") { const u = location.href.split("#")[0] + "#" + (cmpB ? cmpA.id : sel.id); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast(T("tw.p.copied")), () => toast(u)); }
});
$("#db").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b && byId[b.dataset.go]) select(byId[b.dataset.go]); });
$("#cmpx").onclick = () => { cmpB = null; picking = false; $("#cmpbar").classList.remove("on"); if (sel) detail(sel); if (view === "mx") renderMx(); };

/* ── 7. Karşılaştırma ── */
function compare() {
  const a = cmpA.o, b = cmpB.o, dw = $("#drw"); dw.style.setProperty("--c", "#c9a45c");
  const sb = new Set(b.s), tb = new Set(b.tp), ss = a.s.filter(x => sb.has(x)), ts = a.tp.filter(x => tb.has(x)), all = new Set(a.tp.concat(b.tp)).size;
  $("#dh").innerHTML = '<div class="id">' + esc(T("tw.cmp.t")) + "</div><h3>" + esc(a.n) + " × " + esc(b.n) + '</h3><div class="acts"><button type="button" data-a="mx">' + esc(T("tw.p.mx")) + '</button><button type="button" data-a="end">' + esc(T("tw.cmp.end")) + "</button></div>";
  let h = "<h4>" + esc(T("tw.cmp.common")) + '</h4><div class="ven"><div><b style="color:#2ea8ff">' + (a.tp.length - ts.length) + "</b><span>" + esc(a.n) + "</span></div><div><b>" + ts.length + "</b><span>" + esc(T("tw.cmp.both")) + '</span></div><div><b style="color:#c9a45c">' + (b.tp.length - ts.length) + "</b><span>" + esc(b.n) + "</span></div></div>";
  h += "<h4>" + esc(T("tw.cmp.sw")) + " (" + ss.length + ")</h4>" + (ss.length ? '<div class="chips">' + ss.map(sid => '<button type="button" class="both" data-go="' + sid + '">' + esc(byId[sid].o.n) + "</button>").join("") + "</div>" : "<p>" + esc(T("tw.cmp.nosw")) + "</p>");
  h += "<h4>" + esc(T("tw.cmp.sim")) + '</h4><p><b style="font:700 1.4rem var(--mono)">%' + Math.round(ts.length / Math.max(1, all) * 100) + '</b></p><p class="n">' + esc(T("tw.cmp.simnote")) + "</p>";
  h += "<h4>" + esc(a.n) + "</h4>" + bars(a, "#2ea8ff") + "<h4>" + esc(b.n) + "</h4>" + bars(b, "#c9a45c");
  $("#db").innerHTML = h; dw.classList.add("on");
  if (view === "mx") renderMx();
  if (view === "web") { const mx = (cmpA.fx + cmpB.fx) / 2, my = (cmpA.fy + cmpB.fy) / 2, d = Math.hypot(cmpA.fx - cmpB.fx, cmpA.fy - cmpB.fy), dwid = innerWidth > 600 ? Math.min(370, W) : 0, k = Math.min(2.2, (W - dwid) * .6 / Math.max(d, 60)); d3.select(cv).transition().duration(RM ? 0 : 1100).call(zoom.transform, d3.zoomIdentity.translate((W - dwid) / 2 - mx * k, H / 2 - my * k).scale(k)); }
}

/* ── 8. Harita ── */
let mapG = null, reg = "w";
function renderMap() {
  if (!WORLD) return; const svg = d3.select("#map"), r = $("#v-map").getBoundingClientRect(); if (!r.width) return;
  svg.attr("viewBox", "0 0 " + r.width + " " + r.height).attr("aria-label", T("tw.map.help"));
  const feats = topojson.feature(WORLD, WORLD.objects.countries).features, counts = {};
  G.forEach(g => { if (vis.has(g.id) && g.cc) counts[g.cc] = (counts[g.cc] || 0) + 1; });
  const mx = d3.max(Object.values(counts)) || 1, mob = innerWidth <= 600;
  const proj = d3.geoNaturalEarth1().fitExtent([[16, 52], [r.width - (mob ? 16 : 290), r.height - (mob ? 150 : 16)]], { type: "FeatureCollection", features: reg === "me" ? feats.filter(f => ME_MAP.indexOf(+f.id) >= 0) : feats });
  const path = d3.geoPath(proj), col = d3.scaleSequentialSqrt([0, mx], t => d3.interpolateRgb("#123459", "#ff4d6d")(t));
  if (!mapG) { svg.append("path").attr("class", "sph"); mapG = svg.append("g"); }
  svg.select(".sph").datum({ type: "Sphere" }).attr("d", path).attr("fill", "#061226").attr("stroke", "#12305a");
  mapG.selectAll("path.c").data(feats, d => d.id).join(enter => enter.append("path").attr("class", "c")
    .on("pointermove", (e, d) => { const n = counts[+d.id] || 0, gs = G.filter(g => vis.has(g.id) && g.cc === +d.id).map(g => g.n); showTip(e, esc(d.properties.name) + "<small>" + (n ? n + " " + esc(T("tw.groups")) + ": " + esc(gs.slice(0, 5).join(", ")) + (gs.length > 5 ? "…" : "") : esc(T("tw.map.nogroup"))) + "</small>", n ? "#ff4d6d" : "#2ea8ff"); })
    .on("pointerleave", hideTip)
    .on("click", (e, d) => { const id = +d.id; if (!counts[id]) { toast(T("tw.map.nogroup")); return; } F.cc = F.cc === id ? null : id; apply(); }))
    .classed("sel", d => +d.id === F.cc).transition().duration(RM ? 0 : 600).attr("d", path)
    .attr("fill", d => counts[+d.id] ? col(counts[+d.id]) : (reg === "me" && ME_MAP.indexOf(+d.id) >= 0 ? "#163a63" : "#0a1a33"))
    .attr("stroke", d => reg === "me" && ME_MAP.indexOf(+d.id) >= 0 ? "#3d6797" : null);
  /* Orta Doğu görünümünde ülke adları */
  const lab = svg.selectAll("text.ml").data(reg === "me" ? feats.filter(f => ME_MAP.indexOf(+f.id) >= 0 && path.area(f) > 260) : [], d => d.id);
  lab.join("text").attr("class", "ml").attr("text-anchor", "middle").attr("x", d => path.centroid(d)[0]).attr("y", d => path.centroid(d)[1]).text(d => CCN[+d.id] ? ccName(+d.id) : d.properties.name);
  const meG = G.filter(g => vis.has(g.id) && (g.me || g.c === "ir")), top = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 6);
  let h = "<h4>" + esc(T(reg === "me" ? "tw.map.me" : "tw.map.world")) + "</h4><p>" + esc(T("tw.map.help")) + "</p>";
  if (reg === "me" && LIVE && LIVE.ransom && LIVE.ransom.me.length) h += "<h4>" + esc(T("tw.rw.mec")) + "</h4>" + LIVE.ransom.me.slice(0, 8).map(([c, n]) => '<div class="bar"><span>' + esc((() => { try { return new Intl.DisplayNames([Site.L === "tr" ? "tr" : "en"], { type: "region" }).of(c); } catch (e) { return c; } })()) + '</span><i style="width:' + (n / LIVE.ransom.me[0][1] * 100) + '%"></i><b>' + n + "</b></div>").join("");
  if (reg === "me") h += "<h4>" + esc(T("tw.map.megroups")) + " (" + meG.length + ')</h4><div class="chips">' + meG.slice(0, 40).map(g => '<button type="button" data-go="' + g.id + '">' + esc(g.n) + "</button>").join("") + "</div>";
  else h += "<h4>" + esc(T("tw.map.top")) + "</h4>" + top.map(c => '<div class="bar"><span>' + esc(ccName(+c)) + '</span><i style="width:' + (counts[c] / counts[top[0]] * 100) + '%"></i><b>' + counts[c] + "</b></div>").join("");
  $("#mside").innerHTML = h;
}
$("#mside").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) { setView("web"); select(byId[b.dataset.go]); } });
function region(r) { reg = r; document.querySelectorAll(".mseg [data-r]").forEach(b => b.setAttribute("aria-pressed", b.dataset.r === r)); renderMap(); }
document.querySelectorAll(".mseg [data-r]").forEach(b => b.addEventListener("click", () => region(b.dataset.r)));
new ResizeObserver(() => { if (view === "map") renderMap(); }).observe($("#stage"));

/* ── 9. Matris ── */
function renderMx() {
  const gs = G.filter(g => vis.has(g.id)), cnt = {}; gs.forEach(g => g.tp.forEach(t => { cnt[t] = (cnt[t] || 0) + 1; })); let mx = 1; for (const k in cnt) mx = Math.max(mx, cnt[k]);
  const A = cmpA && sel ? new Set(cmpA.o.tp) : null, B = cmpB ? new Set(cmpB.o.tp) : null;
  $("#mxh").innerHTML = A && B ? '<b style="color:#2ea8ff">' + esc(cmpA.o.n) + '</b> · <b style="color:#c9a45c">' + esc(cmpB.o.n) + "</b>" : A ? "<b>" + esc(cmpA.o.n) + "</b> · " + esc(T("tw.mx.sel")) + " (" + A.size + ")" : esc(T("tw.mx.help")) + " <b>" + gs.length + "</b> " + esc(T("tw.groups")) + ".";
  $("#grid").innerHTML = D.tac.map(t => {
    const ids = Object.keys(D.tech).filter(id => D.tech[id].t.indexOf(t.s) >= 0).sort((a, b) => (cnt[b] || 0) - (cnt[a] || 0) || tN(a, D.tech[a].n).localeCompare(tN(b, D.tech[b].n), tr() ? "tr" : "en"));
    return '<div class="col"><h4>' + esc(tacName(t.s)) + "<small>" + ids.length + "</small></h4>" + ids.map(id => { const c = cnt[id] || 0; let cls = ""; if (A) { const a = A.has(id), b = B && B.has(id); cls = a && b ? "ab" : a ? "a" : b ? "b" : ""; }
      return '<button type="button" class="cell ' + cls + (F.tech === id ? " sel" : "") + '" data-t="' + id + '" style="--h:' + (A ? .04 : (c / mx).toFixed(3)) + '">' + esc(tN(id, D.tech[id].n)) + "<small>" + id + (A ? "" : " · " + c) + "</small></button>"; }).join("") + "</div>";
  }).join("");
}
$("#grid").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; const id = b.dataset.t; F.tech = F.tech === id ? null : id; apply(); toast(F.tech ? id + " · " + vis.size + " " + T("tw.groups") : T("tw.clear")); });
$("#grid").addEventListener("pointermove", e => { const b = e.target.closest("[data-t]"); if (!b) { hideTip(); return; } const id = b.dataset.t, us = G.filter(g => vis.has(g.id) && g.tp.indexOf(id) >= 0).map(g => g.n); showTip(e, esc(id + " " + tN(id, D.tech[id].n)) + "<small>" + us.length + " " + esc(T("tw.groups")) + (us.length ? ": " + esc(us.slice(0, 6).join(", ")) + (us.length > 6 ? "…" : "") : "") + "</small>"); });
$("#grid").addEventListener("pointerleave", hideTip);

/* ── 10. CISA özeti (önce canlı GitHub kopyası, olmazsa siteye kayıtlı özet) ── */
let K = null, kLive = false;
function kev() {
  fetch("https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json").then(r => { if (!r.ok) throw 0; return r.json(); })
    .then(k => { const v = k.vulnerabilities, rw = v.filter(x => x.knownRansomwareCampaignUse === "Known"), c = {}; rw.forEach(x => { c[x.vendorProject] = (c[x.vendorProject] || 0) + 1; });
      K = { ver: k.catalogVersion, total: v.length, rw: rw.length, vendors: Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 8).map(x => [x, c[x]]) }; kLive = true; kevDraw(); })
    .catch(() => fetch("data/kev-ozet.json").then(r => r.json()).then(k => { K = k; kLive = false; kevDraw(); }).catch(() => {}));
}
/* sömürülen açık özetleri: CISA (tarayıcıdan canlı) + ENISA ve VulnCheck (saatlik veri dalından, varsa) */
var KS = {}, ksel = "cisa", LIVE = null;
function kevDraw() {
  if (K) KS.cisa = { total: K.total, rw: K.rw, vendors: K.vendors, src: "CISA KEV · " + K.ver + " · " + T(kLive ? "tw.kev.live" : "tw.kev.copy"), url: "https://cisagov.github.io/kev-data/" };
  if (LIVE && LIVE.enisa) KS.enisa = { total: LIVE.enisa.total, r30: LIVE.enisa.recent30, vendors: LIVE.enisa.vendors, src: "ENISA EUVD", url: "https://euvd.enisa.europa.eu/" };
  if (LIVE && LIVE.vulncheck) KS.vc = { total: LIVE.vulncheck.total, rw: LIVE.vulncheck.rw, r30: LIVE.vulncheck.recent30, vendors: LIVE.vulncheck.vendors, src: "VulnCheck KEV", url: "https://vulncheck.com/kev" };
  const keys = ["cisa", "enisa", "vc"].filter(k => KS[k]);
  if (!keys.length) return;
  if (!KS[ksel]) ksel = keys[0];
  const S = KS[ksel], top = S.vendors && S.vendors[0] ? S.vendors[0][1] : 1;
  const tabs = keys.length > 1 ? '<div class="ktabs" role="tablist">' + keys.map(k => '<button type="button" role="tab" data-k="' + k + '" aria-selected="' + (k === ksel) + '">' + esc(KS[k].src.split(" · ")[0]) + "</button>").join("") + "</div>" : "";
  const second = S.rw != null ? [S.rw, T("tw.kev.rw")] : [S.r30, T("tw.kev.r30")];
  $("#kevb").innerHTML = tabs + '<div class="kn"><div><b>' + S.total + "</b><span>" + esc(T("tw.kev.total")) + '</span></div><div class="r"><b>' + (second[0] != null ? second[0] : "–") + "</b><span>" + esc(second[1]) + "</span></div></div>" +
    '<p class="mut" style="margin-bottom:6px">' + esc(T(S.rw != null ? "tw.kev.vend" : "tw.kev.vend2")) + "</p>" + (S.vendors || []).map(([v, n]) => '<div class="bar"><span>' + esc(v) + '</span><i style="width:' + (n / top * 100) + '%"></i><b>' + n + "</b></div>").join("") +
    '<a class="out" href="' + S.url + '" target="_blank" rel="noopener">' + esc(T("tw.kev.open")) + '</a><p class="src">' + esc(S.src) + "</p>";
}
$("#kevb").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) { ksel = b.dataset.k; kevDraw(); } });
/* fidye iddiaları: son 30 gün, sadece sayılar (kurban adı yok) */
function ransomDraw() {
  const R = LIVE && LIVE.ransom, box = $("#rwb");
  if (!box) return;
  if (!R) { box.innerHTML = '<p class="mut">' + esc(T("tw.rw.none")) + "</p>"; return; }
  const bars = (arr, lab) => { const m = arr[0] ? arr[0][1] : 1; return arr.map(([k, n]) => '<div class="bar"><span>' + esc(lab(k)) + '</span><i style="width:' + (n / m * 100) + '%"></i><b>' + n + "</b></div>").join(""); };
  const cn = c => { try { return new Intl.DisplayNames([Site.L === "tr" ? "tr" : "en"], { type: "region" }).of(c) || c; } catch (e) { return c; } };
  box.innerHTML = '<div class="kn"><div><b>' + R.n + "</b><span>" + esc(T("tw.rw.n")) + '</span></div><div class="r"><b>' + R.me.reduce((a, x) => a + x[1], 0) + "</b><span>" + esc(T("tw.rw.me")) + "</span></div></div>" +
    '<p class="mut" style="margin-bottom:6px">' + esc(T("tw.rw.groups")) + "</p>" + bars(R.groups.slice(0, 6), k => k) +
    (R.me.length ? '<p class="mut" style="margin:12px 0 6px">' + esc(T("tw.rw.mec")) + "</p>" + bars(R.me, cn) : "") +
    '<p class="src">' + esc(R.src || "") + " · " + esc(new Date(R.to).toLocaleDateString(Site.L === "tr" ? "tr-TR" : "en-US")) + "</p>";
}
/* ortak yardımcılar: sayı biçimi, çubuk listesi, ülke adı */
const loc = () => Site.L === "tr" ? "tr-TR" : "en-US";
const fmt = n => n == null ? "–" : Number(n).toLocaleString(loc());
const barList = (arr, lab, col) => { const m = arr[0] ? arr[0][1] : 1; return arr.map(([k, n]) => '<div class="bar"><span>' + esc(lab ? lab(k) : k) + '</span><i style="width:' + (n / m * 100) + "%" + (col ? ";background:linear-gradient(90deg," + col + ",transparent)" : "") + '"></i><b>' + fmt(n) + "</b></div>").join(""); };
const regName = c => { try { return new Intl.DisplayNames([Site.L === "tr" ? "tr" : "en"], { type: "region" }).of(c) || c; } catch (e) { return c; } };
const when = d => esc(new Date(d).toLocaleString(loc(), { dateStyle: "short", timeStyle: "short" }));
const none = (box, k) => { box.innerHTML = '<p class="mut">' + esc(T(k)) + "</p>"; };
/* engellenen zararlı adresler (Siber Güvenlik Başkanlığı / USOM): sadece sayılar */
function usomDraw() {
  const U = LIVE && LIVE.usom, box = $("#usb");
  if (!box) return;
  if (!U) return none(box, "tw.rw.none");
  const Ls = U.list, recent = U.d24 != null ? [U.d24, T("tw.us.d24")] : [U.delta, T("tw.us.delta")];
  const th = k => { const v = T("tw.us.th." + k); return v.indexOf("tw.") === 0 ? k : v; };
  box.innerHTML = '<div class="kn"><div><b>' + fmt(U.total) + "</b><span>" + esc(T("tw.us.total")) + '</span></div><div class="r"><b>' + (recent[0] > 0 ? "+" : "") + fmt(recent[0]) + "</b><span>" + esc(recent[1]) + "</span></div></div>" +
    (U.hist && U.hist.length > 2 ? spark(U.hist) : "") +
    (Ls && Ls.themes && Ls.themes.length ? '<p class="mut" style="margin-bottom:6px">' + esc(T("tw.us.themes")) + "</p>" + barList(Ls.themes, th, "#c9a45c") : "") +
    (U.cats && U.cats.length ? '<p class="mut" style="margin:12px 0 6px">' + esc(T("tw.us.cats")) + "</p>" + barList(U.cats, null, "#2ea8ff") : "") +
    (Ls ? '<p class="mini">' + fmt(Ls.trDomains) + " " + esc(T("tw.us.tr")) + " · " + fmt(Ls.ips) + " " + esc(T("tw.us.ips")) + "</p>" : "") +
    '<a class="out" href="https://www.usom.gov.tr/zararli-baglantilar/1.html" target="_blank" rel="noopener">' + esc(T("tw.us.open")) + '</a><p class="src">' + esc(U.src || "USOM") + " · " + when(LIVE.updated) + "</p>";
}
/* küçük çizgi grafik: günlük toplam */
function spark(h) {
  const v = h.map(x => x[1]), mn = Math.min(...v), mx = Math.max(...v), W = 260, H = 34, sx = W / Math.max(1, v.length - 1);
  const pts = v.map((y, i) => (i * sx).toFixed(1) + "," + (H - 3 - (mx > mn ? (y - mn) / (mx - mn) : .5) * (H - 6)).toFixed(1)).join(" ");
  return '<svg class="spark" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '"/></svg>';
}
/* abuse.ch: botnet sunucuları + dağıtılan zararlılar */
function abDraw() {
  const A = LIVE && LIVE.abuse, box = $("#abb");
  if (!box) return;
  if (!A) return none(box, "tw.ab.none");
  const F = A.feodo;
  box.innerHTML = (F ? '<div class="kn"><div><b>' + fmt(F.n) + "</b><span>" + esc(T("tw.ab.c2")) + '</span></div><div class="r"><b>' + fmt(F.online) + "</b><span>" + esc(T("tw.ab.on")) + "</span></div></div>" +
      '<p class="mut" style="margin-bottom:6px">' + esc(T("tw.ab.fam")) + "</p>" + barList(F.malware.slice(0, 4), null, "#ff4d6d") : "") +
    (A.threatfox ? '<p class="mut" style="margin:12px 0 6px">' + esc(T("tw.ab.tf")) + "</p>" + barList(A.threatfox.top.slice(0, 5), null, "#b58cff") : "") +
    (A.urlhaus && !A.threatfox ? '<p class="mut" style="margin:12px 0 6px">' + esc(T("tw.ab.uh")) + "</p>" + barList(A.urlhaus.top.slice(0, 5), null, "#b58cff") : "") +
    '<a class="out" href="https://abuse.ch/" target="_blank" rel="noopener">abuse.ch</a><p class="src">Feodo Tracker · ThreatFox · URLhaus · ' + when(LIVE.updated) + "</p>";
}
/* EPSS: en riskli açıklar */
function epDraw() {
  const E = LIVE && LIVE.epss, box = $("#epb");
  if (!box) return;
  if (!E) return none(box, "tw.ep.none");
  box.innerHTML = '<ol class="eps">' + E.top.slice(0, 6).map(x => '<li><a href="https://nvd.nist.gov/vuln/detail/' + esc(x.cve) + '" target="_blank" rel="noopener"><b>' + esc(x.cve) + "</b><span>" + esc(x.v + " " + x.p) + "</span>" + (x.rw ? '<i class="rw">' + esc(T("tw.ep.rw")) + "</i>" : "") +
    '<em style="--p:' + (x.e * 100).toFixed(1) + '%"><u></u>' + (x.e * 100).toFixed(x.e < .1 ? 1 : 0) + "%</em></a></li>").join("") + "</ol>" +
    '<p class="src">' + esc(E.src) + " · " + esc(T("tw.ep.prob")) + " = EPSS · " + when(LIVE.updated) + "</p>";
}
/* Türkiye: fidye iddiaları + Türkiye'deki botnet sunucuları */
function trrDraw() {
  const R = LIVE && LIVE.ransom, A = LIVE && LIVE.abuse, box = $("#trrb");
  if (!box) return;
  if (!R) return none(box, "tw.rw.none");
  const tr = R.tr || { n: (R.countries.find(x => x[0] === "TR") || [0, 0])[1], groups: [], sectors: [] };
  const rank = R.countries.findIndex(x => x[0] === "TR") + 1;
  const c2 = A && A.feodo ? A.feodo.tr : null;
  box.innerHTML = '<div class="kn"><div class="r"><b>' + fmt(tr.n) + "</b><span>" + esc(T("tw.trr.n")) + "</span></div><div><b>" + (rank ? "#" + rank : c2 != null ? fmt(c2) : "–") + "</b><span>" + esc(T(rank ? "tw.trr.rank" : "tw.trr.c2")) + "</span></div></div>" +
    (!tr.n ? '<p class="mut">' + esc(T("tw.trr.zero")) + "</p>" : "") +
    (tr.groups && tr.groups.length ? '<p class="mut" style="margin-bottom:6px">' + esc(T("tw.trr.groups")) + "</p>" + barList(tr.groups, null, "#ff4d6d") : "") +
    (tr.sectors && tr.sectors.length ? '<p class="mut" style="margin:12px 0 6px">' + esc(T("tw.trr.sec")) + "</p>" + barList(tr.sectors) : "") +
    (rank && c2 != null ? '<p class="mini">' + fmt(c2) + " " + esc(T("tw.trr.c2")) + "</p>" : "") +
    '<p class="src">' + esc(R.src || "") + (c2 != null ? " · Feodo Tracker" : "") + " · " + when(LIVE.updated) + "</p>";
}
/* Türkiye gündemi: haber.json içindeki "tr" listesi (başlıklar Türkçeye çevrilmiş olabilir) */
let HB = null;
function trnDraw() {
  const box = $("#trnb");
  if (!box || !HB) return;
  const it = (HB.tr || []).filter(x => /^https:\/\//.test(x.u));
  if (!it.length) return none(box, "tw.trn.none");
  const tr = Site.L === "tr";
  box.innerHTML = '<ul class="tnews">' + it.slice(0, 6).map(x => { const own = tr && x.tr; return '<li><a href="' + esc(x.u) + '" target="_blank" rel="noopener"><span' + (tr && !own ? ' lang="en"' : "") + ">" + esc(own ? x.tr : x.t) + "</span><small>" + esc(x.src) + " · " + esc(new Date(x.d).toLocaleDateString(loc(), { day: "numeric", month: "short" })) + "</small></a></li>"; }).join("") + "</ul>";
}
/* MITRE: açıklamasında Türkiye geçen gruplar */
function trgDraw() {
  const box = $("#trgb");
  if (!box || !D) return;
  const re = /\bTurk(ey|ish)\b|Türkiye/i, linked = /Türkiye-linked|Turkey-based|Turkish-speaking|Turkish actors/i;
  const gs = G.filter(g => re.test(g.d)).sort((a, b) => b.s.length - a.s.length);
  box.innerHTML = '<div class="chips">' + gs.map(g => '<button type="button" data-tg="' + g.id + '" style="--c:' + COL[g.c] + '"><i></i>' + esc(g.n) + (linked.test(g.d) ? " · " + esc(T("tw.trg.linked")) : "") + "</button>").join("") + "</div>";
}
$("#trgb").addEventListener("click", e => { const b = e.target.closest("[data-tg]"); if (!b || !byId[b.dataset.tg]) return; const n = byId[b.dataset.tg]; if (!vis.has(n.id)) { F.pre = "all"; F.c.clear(); F.tech = null; F.cc = null; filters(); apply(); } setView("web"); select(n); $(".panel").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); });
let liveTried = false;
const drawLive = () => { kevDraw(); if (!liveTried) return; ransomDraw(); usomDraw(); abDraw(); epDraw(); trrDraw(); };
Site.data("canli.json").then(d => { LIVE = d; liveTried = true; drawLive(); if (view === "map") renderMap(); });
Site.data("haber.json").then(h => { HB = h; trnDraw(); });

/* ── 11. Başlat ── */
Site.onLang(() => {
  $("#bar").textContent = "tehdit-agi // MITRE ATT&CK" + (D ? " v" + D.meta.v : "");
  drawLive(); trnDraw();
  if (!D) return; filters(); list(); trgDraw(); if (view === "map") renderMap(); if (view === "mx") renderMx();
  if ($("#drw").classList.contains("on")) { if (cmpB) compare(); else if (sel) detail(sel); }
});
Site.start();
})();
