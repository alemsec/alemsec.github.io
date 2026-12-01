/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · ORTAK KOD  (her sayfada, sayfa kodundan ÖNCE yüklenir)
   Menü, alt bilgi, dil (TR/EN), arka plan, sürükle-kaydır, sorumluluk penceresi.
   Düzenlenecek şeyler burada değil: data/config.js ve data/texts.js içinde.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";

const C = window.SITE_CONFIG || {};
const TX = window.TEXTS || {};
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ı/g, "i");
const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");          /* **kalın** */
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── dil ── */
let L;
try { L = localStorage.getItem("lg"); } catch (e) {}
if (L !== "tr" && L !== "en") L = /^tr/i.test(navigator.language) ? "tr" : "en";
const T = k => { const o = TX[k]; return o ? (o[L] || o.tr || k) : k; };
const pick = v => (v && typeof v === "object") ? (v[L] || v.tr || "") : (v || "");
const hooks = [];

function i18n(root) {
  $$("[data-i18n]", root).forEach(e => { e.textContent = T(e.dataset.i18n); });
  $$("[data-i18n-ph]", root).forEach(e => { const v = T(e.dataset.i18nPh); e.placeholder = v; e.setAttribute("aria-label", v); });
  $$("[data-i18n-aria]", root).forEach(e => e.setAttribute("aria-label", T(e.dataset.i18nAria)));
}
function apply() {
  document.documentElement.lang = L;
  i18n(document);
  const b = $("#lang");
  if (b) b.textContent = L === "en" ? "TR" : "EN";
  $$(".menu a.soon").forEach(a => { a.dataset.soon = T("soon"); });
  if (dlg && dlg.open) legalRender();
  hooks.forEach(f => f(L));
}
function setLang(l) {
  if (l !== "tr" && l !== "en") l = L === "en" ? "tr" : "en";
  L = l;
  try { localStorage.setItem("lg", L); } catch (e) {}
  apply();
}

/* ── sosyal buton ── */
const okColor = c => /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#F0F6FC";
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(",");
function socialHTML(s) {
  const c = okColor(s.color), g = s.glow == null ? 0.4 : s.glow;
  const sub = s.subKey ? '<small data-i18n="' + esc(s.subKey) + '">' + esc(T(s.subKey)) + "</small>" : (s.sub ? "<small" + (s.script ? ' class="sc"' : "") + ">" + esc(s.sub) + "</small>" : "");
  return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" style="--c:' + c + ";--g:rgba(" + rgb(c) + "," + g + ')">' +
    '<svg class="si" aria-hidden="true"><use href="#' + esc(s.id) + '"/></svg><span><b>' + esc(s.name) + "</b>" + sub + "</span></a>";
}

/* ── üst menü ── */
let hdr, burger, scrim;
function buildHeader() {
  hdr = $("#site-header");
  if (!hdr) return;
  const page = document.body.dataset.page || "";
  const here = location.pathname.split("/").pop() || "index.html";
  const items = (C.NAV || []).map(n => {
    const label = '<span data-i18n="' + esc(n.k) + '">' + esc(T(n.k)) + "</span>" +
      (n.page === "threat" && window.SITE_SPIDER ? '<i class="nsp" aria-hidden="true"><b></b>' + window.SITE_SPIDER() + "</i>" : "");   /* Tehdit Ağı'ndan sallanan örümcek */
    if (n.soon) return '<li><a class="soon" aria-disabled="true" data-soon="' + esc(T("soon")) + '">' + label + "</a></li>";
    let href = n.href;
    if (href.indexOf(here + "#") === 0) href = href.slice(here.length);        /* aynı sayfadaysa sadece #bölüm */
    if (n.page === "home" && page === "home") href = "#top";                    /* ana sayfadayken "Ana sayfa" yukarı kaydırır */
    return '<li><a href="' + esc(href) + '"' + (n.page && n.page === page ? ' aria-current="page"' : "") + ">" + label + "</a></li>";
  }).join("");
  hdr.innerHTML =
    '<div class="wrap"><nav class="nav" aria-label="Menu">' +
    '<a class="brand" href="' + (page === "home" ? "#top" : "index.html") + '" data-i18n-aria="nav.home" aria-label="' + esc(T("nav.home")) + '">' +
    (window.SITE_LOGO ? window.SITE_LOGO("hl", 30, 2.4) : "") + '<span>alem<b>Security</b></span></a>' +
    '<ul class="menu" id="menu">' + items + "</ul>" +
    '<button id="lang" type="button" aria-label="Language">EN</button>' +
    '<button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu" data-i18n-aria="menu" aria-label="' + esc(T("menu")) + '"><i></i><i></i><i></i></button>' +
    "</nav></div>";

  scrim = document.createElement("div");
  scrim.className = "scrim";
  scrim.setAttribute("aria-hidden", "true");
  document.body.appendChild(scrim);
  burger = $("#burger");
  burger.onclick = () => menuSet(!hdr.classList.contains("open"));
  scrim.onclick = () => menuSet(false);
  $("#menu").addEventListener("click", e => { if (e.target.closest("a")) menuSet(false); });
  $("#lang").onclick = () => setLang();
  addEventListener("keydown", e => { if (e.key === "Escape" && hdr.classList.contains("open")) { menuSet(false); burger.focus(); } });
  const wide = matchMedia("(min-width:901px)");
  const off = e => { if (e.matches) menuSet(false); };
  wide.addEventListener ? wide.addEventListener("change", off) : wide.addListener(off);
}
function menuSet(open) {
  hdr.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  scrim.classList.toggle("on", open);
}

/* ── alt bilgi + sorumluluk reddi ── */
let dlg;
function buildFooter() {
  const f = $("#site-footer");
  if (!f) return;
  const soc = (C.SOCIAL || []).filter(s => s.where === "footer").map(socialHTML).join("");
  f.innerHTML = '<div class="wrap">' + (soc ? '<div class="soc fsoc">' + soc + "</div>" : "") +
    '<div class="copy"><span>© <span id="y">' + new Date().getFullYear() + "</span> " + esc(C.name || "alemSecurity") + "</span>" +
    '<span class="sep" aria-hidden="true">·</span>' +
    '<button type="button" class="legal-link" id="legal-open" data-i18n="foot.legal">' + esc(T("foot.legal")) + "</button>" +
    (window.SITE_ARCH ? '<span class="sep" aria-hidden="true">·</span><span class="archb" title="Arch Linux"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + window.SITE_ARCH + '"/></svg>Arch Linux</span>' : "") +
    "</div></div>";
  $("#legal-open").onclick = legalOpen;
  f.dataset.web = f.dataset.web || "tr sp";
}
/* ── köşe ağları: data-web="tl|tr|bl|br [sp]" olan bölümlerin köşesine ince bir örümcek ağı çizer ── */
function webs() {
  if (!window.SITE_WEB) return;
  $$("[data-web]").forEach(el => {
    if (el.querySelector(":scope > .webw")) return;
    const o = el.dataset.web.split(/\s+/), w = document.createElement("div");
    w.className = "webw " + (o[0] || "tl"); w.setAttribute("aria-hidden", "true");
    w.innerHTML = window.SITE_WEB(o.indexOf("sp") > -1);
    el.classList.add("has-web"); el.insertBefore(w, el.firstChild);
  });
}
/* ── sorumluluk reddi penceresi (cam görünüm; stil: site.css → ".dlg") ──────────────
   Metinler data/texts.js içindeki legal.* ve close anahtarlarından gelir.
   legalRender(true)  → açılış animasyonuyla çizer, legalRender() → animasyonsuz (dil değişince). */
const WARN = h => h.replace(/⚠\uFE0F?/g, '<span class="dlg-warn">⚠&#xFE0E;</span>');
function legalRender(animate) {
  const had = dlg.contains(document.activeElement) && document.activeElement.dataset.l;
  const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.1-7.5 9.5-4.4-1.4-7.5-4.9-7.5-9.5V6L12 3z"/><path d="M12 8.5v4.2M12 16h.01"/></svg>';
  const R = i => ' dlg-rise" style="--i:' + i;
  dlg.classList.toggle("still", !animate);
  dlg.innerHTML = '<div class="dlg-in"><span class="dlg-edge" aria-hidden="true"></span><span class="dlg-glow" aria-hidden="true"></span>' +
    '<div class="dlg-sc" tabindex="-1"><div class="dlg-grab" aria-hidden="true"></div>' +
    '<div class="dlg-bar' + R(0) + '" aria-hidden="true"><span class="dlg-dots"><i></i><i></i><i></i></span><span class="dlg-path"><b>$</b>cat disclaimer.txt</span></div>' +
    '<div class="dlg-top' + R(1) + '"><span class="dlg-ico" aria-hidden="true">' + ICO + '</span><h2 class="dlg-t" id="legal-t">' + esc(T("legal.t")) + "</h2>" +
    '<div class="dlg-seg" role="group" aria-label="Dil / Language">' +
    ["tr", "en"].map(l => '<button type="button" data-l="' + l + '" aria-pressed="' + (L === l) + '">' + l.toUpperCase() + "</button>").join("") + "</div></div>" +
    '<p class="dlg-b' + R(2) + '">' + esc(T("legal.b")) + "</p>" +
    '<ol class="dlg-l">' + ["legal.1", "legal.2", "legal.3"].map((k, i) => '<li class="dlg-rise' + (i === 0 ? " dlg-crit" : "") + '" style="--i:' + (3 + i) + '"><span class="dlg-n">0' + (i + 1) + "</span><span>" + WARN(md(T(k))) + "</span></li>").join("") + "</ol>" +
    '<button type="button" class="dlg-ok' + R(6) + '"><span>' + esc(T("close")) + '</span><kbd aria-hidden="true">esc</kbd></button></div></div>';
  $$(".dlg-seg button", dlg).forEach(b => { b.onclick = () => { if (b.dataset.l !== L) setLang(b.dataset.l); }; });
  if (had) { const x = $('.dlg-seg [data-l="' + L + '"]', dlg); if (x) x.focus(); }
}
function legalClose() {
  if (!dlg || !dlg.open || dlg.classList.contains("is-out")) return;
  const fin = () => { dlg.classList.remove("is-out", "swipe"); if (dlg.open) dlg.close(); };
  if (reduceMotion()) return fin();
  dlg.classList.add("is-out");
  setTimeout(fin, 210);
}
function legalSwipe(e) {                              /* telefonda tutamaçtan / üst çubuktan aşağı çekince kapanır */
  const box = $(".dlg-in", dlg);
  if (!box || !matchMedia("(max-width:720px)").matches || !e.target.closest(".dlg-grab,.dlg-bar,.dlg-top") || e.target.closest("button")) return;
  const y0 = e.clientY, t0 = performance.now(); let dy = 0;
  box.classList.add("drag");
  const mv = ev => { dy = Math.max(0, ev.clientY - y0); box.style.transform = "translateY(" + dy + "px)"; };
  const up = () => {
    removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    box.classList.remove("drag");
    if (dy > 110 || (dy > 30 && dy / Math.max(1, performance.now() - t0) > .5)) { dlg.classList.add("swipe"); box.style.transform = "translateY(100%)"; legalClose(); }
    else box.style.transform = "";
  };
  addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
}
function legalOpen() {
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.className = "dlg";
    dlg.setAttribute("aria-labelledby", "legal-t");
    document.body.appendChild(dlg);
    dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".dlg-ok")) legalClose(); });
    dlg.addEventListener("cancel", e => { e.preventDefault(); legalClose(); });   /* Esc */
    dlg.addEventListener("close", () => { dlg.classList.remove("is-out", "swipe"); document.documentElement.classList.remove("dlg-lock"); });
    dlg.addEventListener("pointerdown", legalSwipe);
    let raf = 0;                                       /* imleci izleyen altın ışık (yalnızca fareyle) */
    dlg.addEventListener("pointermove", e => {
      const box = e.pointerType === "mouse" && !raf && e.target.closest(".dlg-in");
      if (!box) return;
      raf = requestAnimationFrame(() => { raf = 0; const r = box.getBoundingClientRect(); box.style.setProperty("--mx", (e.clientX - r.left) + "px"); box.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
  }
  dlg.classList.remove("is-out", "swipe");
  legalRender(true);
  document.documentElement.classList.add("dlg-lock");
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  const sc = $(".dlg-sc", dlg);                       /* odak kaydırma alanında: ok tuşları kaydırır, düğmelerde kalın çerçeve görünmez */
  if (sc) sc.focus({ preventScroll: true });
}

/* ── yatay şeritler: fare ile sürükle, kenarda solma ── */
function hscroll(el) {
  if (!el || el._hs) return;
  el._hs = 1;
  let down = false, moved = false, sx = 0, sl = 0;
  const fade = () => {
    const over = el.scrollWidth > el.clientWidth + 1;
    el.classList.toggle("hs", over);
    const l = over && el.scrollLeft > 2, r = over && el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    el.dataset.fade = (l ? "l" : "") + (r ? "r" : "");
  };
  el.addEventListener("scroll", fade, { passive: true });
  addEventListener("resize", fade);
  if (window.ResizeObserver) new ResizeObserver(fade).observe(el);
  if (window.MutationObserver) new MutationObserver(fade).observe(el, { childList: true, subtree: true });
  el.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0 || el.scrollWidth <= el.clientWidth + 1) return;
    down = true; moved = false; sx = e.clientX; sl = el.scrollLeft;
  });
  addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add("drag"); }
    if (moved) el.scrollLeft = sl - dx;
  });
  const end = () => {
    if (!down) return;
    down = false;
    if (!moved) return;
    el.classList.remove("drag");
    const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };       /* sürükleme sonunda yanlışlıkla tıklamasın */
    el.addEventListener("click", stop, true);
    setTimeout(() => el.removeEventListener("click", stop, true), 0);
  };
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
  fade();
}

/* ── arka plan: hareketli ağ + imleç ışığı + arch eğimi ──────────────────────────────
   Hafif tutuldu: saniyede ~30 kare, çizgiler tek seferde (kalınlık/renk grupları), parçacık sayısı
   ekrana göre ve bilgisayar yavaşsa kendiliğinden azalır. Hareketi azalt ayarı açıksa hiç çalışmaz. */
function background() {
  /* arka plan: köşelerde birkaç büyük, soluk örümcek ağı.
     - ağlarda küçük örümcekler gezer: iplerin üstünden bir kesişimden ötekine yürür, durur, etrafı kollar;
       imleç yaklaşınca hızlanıp kaçar
     - büyük ağın ortasındaki örümcek, ağa tıklanınca/dokunulunca oraya koşar, sonra merkezine döner
     - arada bir ekranın kenarından bir örümcek ipiyle sarkar, sallanır, geri tırmanır
     - imleç bir ipe yaklaşınca ağ titrer; ipin üstünden çiy damlası kayar
     Ağın kendisi bir kez çizilip saklanır (titreşim yokken her karede yeniden hesaplanmaz). */
  const cv = document.createElement("canvas");
  cv.id = "net"; cv.setAttribute("aria-hidden", "true");
  const sp = document.createElement("div");
  sp.className = "spot"; sp.setAttribute("aria-hidden", "true");
  document.body.prepend(cv, sp);
  const cx = cv.getContext("2d"), RMo = reduceMotion();
  const bc = document.createElement("canvas"), bx = bc.getContext("2d");   /* ağın saklanan hali */
  let W, H, D = Math.min(devicePixelRatio || 1, 1.5), webs = [], rip = [], dew = [], crawl = [], hang = [], m = { x: -999, y: -999 }, t = { x: innerWidth * .7, y: innerHeight * .25 }, c = { x: t.x, y: t.y };
  const rnd = (a, b) => a + Math.random() * (b - a), TAU = 6.283;
  function make(x, y, R, n) {
    const A = [], a0 = rnd(0, TAU);
    for (let i = 0; i < n; i++) A.push(a0 + i / n * TAU + rnd(-.12, .12));
    const rings = []; let r = R * .06;
    while (r < R) { rings.push(r); r *= rnd(1.13, 1.2); r += R * .018; }
    return { x, y, R, A, rings };
  }
  /* titreşim: noktayı merkezden dışa doğru iter (sönen sinüs dalgası) */
  function off(x, y, now) {
    let o = 0;
    for (const r of rip) { const dt = (now - r.t) / 1000; if (dt > 1.8) continue; const d = Math.hypot(x - r.x, y - r.y), ph = d / 140 - dt * 5; if (ph > 0 || ph < -3.5) continue; o += Math.sin(ph * 3.14) * 6 * r.s * Math.exp(-dt * 2) * Math.exp(-d / 420); }
    return o;
  }
  function P(w, a, R, now) { const x = w.x + Math.cos(a) * R, y = w.y + Math.sin(a) * R, o = rip.length && now ? off(x, y, now) : 0; return [x + Math.cos(a) * o, y + Math.sin(a) * o]; }
  function webs2(g, now) {
    g.lineWidth = 1;
    webs.forEach(w => {
      g.strokeStyle = "rgba(150,186,224,.13)"; g.beginPath();
      w.A.forEach(a => { const p0 = P(w, a, 0, now), p1 = P(w, a, w.R, now); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); });
      g.stroke();
      w.rings.forEach((r, k) => {
        g.strokeStyle = k % 4 === 2 ? "rgba(201,164,92,.15)" : "rgba(150,186,224,.11)"; g.beginPath();
        for (let i = 0; i <= w.A.length; i++) {
          const a1 = w.A[i % w.A.length], a2 = w.A[(i + 1) % w.A.length] + (i + 1 >= w.A.length ? TAU : 0), p1 = P(w, a1, r, now);
          if (i === 0) g.moveTo(p1[0], p1[1]);
          if (i === w.A.length) break;
          const p2 = P(w, a2, r, now), mid = (a1 + a2) / 2, q = P(w, mid, r * .9, now);
          g.quadraticCurveTo(q[0], q[1], p2[0], p2[1]);
        }
        g.stroke();
      });
    });
  }
  function size() {
    W = innerWidth; H = innerHeight;
    for (const k of [cv, bc]) { k.width = Math.round(W * D); k.height = Math.round(H * D); }
    cx.setTransform(D, 0, 0, D, 0, 0); bx.setTransform(D, 0, 0, D, 0, 0);
    const S = Math.max(W, H), mob = W < 700;
    webs = [make(W * (mob ? .92 : .9), H * .1, S * (mob ? .5 : .42), mob ? 14 : 18), make(W * .04, H * .96, S * (mob ? .34 : .3), mob ? 12 : 15)];
    if (!mob) webs.push(make(W * .02, H * .3, S * .16, 11));
    bx.clearRect(0, 0, W, H); webs2(bx, 0);
    /* örümcekler: 0 = büyük ağın merkezindeki (ev sahibi), diğerleri gezgin */
    crawl = [{ w: 0, j: 0, k: 0, home: true, s: mob ? .8 : 1 }];
    const n = RMo ? 0 : mob ? 1 : 3;
    for (let i = 0; i < n; i++) { const wi = i % webs.length, w = webs[wi]; crawl.push({ w: wi, j: Math.random() * w.A.length | 0, k: (w.rings.length * rnd(.35, .8)) | 0, s: rnd(.42, .6) }); }
    crawl.forEach(q => { q.mode = "wait"; q.until = performance.now() + rnd(400, 2600); q.ph = rnd(0, TAU); q.ang = 0; const p = jpos(q, 0); q.x = p[0]; q.y = p[1]; });
    hang = [];
    draw(performance.now());
  }
  /* bir örümceğin ağ üstündeki yeri: radyal ipte (j) ve halkada (k) bir kesişim; yürürken ikisi arasında */
  const ringR = (w, k) => k <= 0 ? 0 : w.rings[Math.min(k, w.rings.length) - 1];
  function jpos(q, now) {
    const w = webs[q.w];
    if (q.mode !== "walk") return P(w, w.A[q.j], ringR(w, q.k), now);
    const e = Math.min(1, (now - q.t0) / q.dur), f = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
    if (q.j === q.j2) return P(w, w.A[q.j], ringR(w, q.k) + (ringR(w, q.k2) - ringR(w, q.k)) * f, now);
    let a1 = w.A[q.j], a2 = w.A[q.j2], d = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
    return P(w, a1 + d * f, ringR(w, q.k) * (1 - Math.sin(f * 3.14) * .05), now);
  }
  function step(q, now, scared) {
    const w = webs[q.w], n = w.A.length, K = w.rings.length;
    let j2 = q.j, k2 = q.k;
    if (q.goal) {                                          /* ev sahibi: hedefe; önce merkeze yakın halkada dön, sonra dışa yürü */
      const g = q.goal; if (q.j !== g.j && q.k > 1) k2 = q.k - 1; else if (q.j !== g.j) { const d = (g.j - q.j + n) % n; j2 = q.k === 0 ? g.j : (q.j + (d <= n / 2 ? 1 : -1) + n) % n; } else if (q.k !== g.k) k2 = q.k + Math.sign(g.k - q.k); else { q.goal = null; q.back = now + rnd(1400, 2600); return false; }
    } else if (q.home && q.back && now > q.back) { q.goal = { j: q.j, k: 0 }; q.back = 0; return step(q, now, scared); }
    else if (q.home) return false;
    else if (scared) { k2 = Math.min(K, q.k + 1); if (k2 === q.k) j2 = (q.j + 1) % n; }
    else if (Math.random() < .55) j2 = (q.j + (Math.random() < .5 ? 1 : -1) + n) % n;
    else k2 = Math.max(2, Math.min(K - 1, q.k + (Math.random() < .5 ? 1 : -1)));
    if (j2 === q.j && k2 === q.k) return false;
    const a = jpos(q, now); q.j2 = j2; q.k2 = k2; q.mode = "walk"; q.t0 = now;
    const b = P(w, w.A[j2], ringR(w, k2), 0), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    q.dur = Math.max(260, len / ((scared ? 120 : q.home ? 95 : 34) * q.s) * 1000 * (q.home ? .6 : 1));
    q.to = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return true;
  }
  /* örümcek çizimi: yürürken bacaklar dalga gibi kıpırdar */
  function bug(x, y, ang, s, ph, moving, al) {
    cx.save(); cx.translate(x, y); cx.rotate(ang + 1.571); cx.scale(s, s); cx.globalAlpha = al;
    cx.strokeStyle = "rgba(201,164,92,.6)"; cx.lineWidth = 1.3 / Math.max(s, .5); cx.lineCap = "round"; cx.beginPath();
    [[-4,-2,-11,-7,-13,-13],[-4.5,0,-13,0,-16,4],[-4,2,-11,7,-12.5,13],[-3,4.5,-7,12,-7,17]].forEach((l, i) => {
      for (const sg of [1, -1]) { const o = moving ? Math.sin(ph + i * 1.6 + (sg > 0 ? 0 : 3.14)) * 2.2 : Math.sin(ph * .3 + i) * .4;
        cx.moveTo(l[0] * sg, l[1]); cx.lineTo(l[2] * sg, l[3] + o); cx.lineTo(l[4] * sg, l[5] + o * 1.4); } });
    cx.stroke(); cx.fillStyle = "#0b1018"; cx.beginPath(); cx.ellipse(0, 2, 5, 6, 0, 0, TAU); cx.fill(); cx.stroke();
    cx.beginPath(); cx.arc(0, -6, 3.4, 0, TAU); cx.fill(); cx.stroke();
    cx.fillStyle = "rgba(255,59,78,.85)"; cx.beginPath(); cx.arc(-1.3, -6.6, .9, 0, TAU); cx.arc(1.3, -6.6, .9, 0, TAU); cx.fill();
    cx.restore(); cx.globalAlpha = 1;
  }
  function draw(now) {
    cx.clearRect(0, 0, W, H);
    if (rip.length) webs2(cx, now); else cx.drawImage(bc, 0, 0, W, H);
    /* çiy damlaları */
    dew = dew.filter(d => { const k = (now - d.t) / d.dur; if (k > 1) return false; const w = webs[d.w], p = P(w, w.A[d.s], w.R * (.15 + k * .8), now), al = Math.sin(k * 3.14) * .7;
      cx.fillStyle = "rgba(201,164,92," + al.toFixed(2) + ")"; cx.beginPath(); cx.arc(p[0], p[1], 1.6, 0, TAU); cx.fill(); return true; });
    /* ağdaki örümcekler */
    crawl.forEach(q => { const w = webs[q.w]; if (!w || w.x > W + 40) return; bug(q.x, q.y, q.ang, q.s, q.ph, q.mode === "walk", q.home ? 1 : .8); });
    /* ipiyle sarkan örümcekler */
    hang.forEach(h => {
      const sw = Math.sin(now / 520 + h.ph) * h.sw, x = h.x + sw, y = h.y;
      cx.strokeStyle = "rgba(170,200,232,.22)"; cx.lineWidth = .8; cx.beginPath(); cx.moveTo(h.x, 0); cx.lineTo(x, y - 6); cx.stroke();
      bug(x, y, 1.571 + sw * .02, h.s, now / 140, h.st !== "dangle", .85);
    });
  }
  let lw = innerWidth; size();
  addEventListener("resize", () => { if (innerWidth !== lw || Math.abs(innerHeight - H) > 120) { lw = innerWidth; size(); } });
  if (RMo) return;
  let lastR = 0;
  const near = (x, y) => webs.findIndex(w => Math.hypot(x - w.x, y - w.y) < w.R);
  function callHost(x, y) {                                /* ev sahibi tıklanan yere en yakın kesişime koşar */
    const q = crawl[0], w = webs[0]; if (!q) return;
    const a = Math.atan2(y - w.y, x - w.x), r = Math.hypot(x - w.x, y - w.y);
    let j = 0, bd = 9; w.A.forEach((A, i) => { const d = Math.abs(Math.atan2(Math.sin(A - a), Math.cos(A - a))); if (d < bd) { bd = d; j = i; } });
    let k = 1; w.rings.forEach((R, i) => { if (Math.abs(R - r) < Math.abs(ringR(w, k) - r)) k = i + 1; });
    q.goal = { j, k: Math.min(k, w.rings.length) }; q.back = 0; if (q.mode !== "walk") q.until = 0;
  }
  addEventListener("pointermove", e => {
    m.x = t.x = e.clientX; m.y = t.y = e.clientY;
    const now = performance.now();
    if (now - lastR < 140) return;
    if (near(e.clientX, e.clientY) >= 0) { lastR = now; rip.push({ x: e.clientX, y: e.clientY, t: now, s: .7 }); if (rip.length > 5) rip.shift(); }
  }, { passive: true });
  document.addEventListener("pointerleave", () => { m.x = m.y = -999; });
  addEventListener("pointerdown", e => {
    const i = near(e.clientX, e.clientY); if (i < 0) return;
    rip.push({ x: e.clientX, y: e.clientY, t: performance.now(), s: 1.6 });
    if (i === 0 && !e.target.closest("a,button,input,textarea,select,label,summary,[role=button]")) callHost(e.clientX, e.clientY);
  }, { passive: true });
  setInterval(() => { if (document.hidden || !webs.length) return; const k = Math.random() * webs.length | 0; dew.push({ w: k, s: Math.random() * webs[k].A.length | 0, t: performance.now(), dur: rnd(2600, 4200) }); }, 2400);
  /* arada bir kenardan sarkan örümcek */
  setInterval(() => {
    if (document.hidden || hang.length || Math.random() < .35) return;
    const left = Math.random() < .5, x = W < 700 ? (left ? rnd(10, 30) : W - rnd(10, 30)) : (left ? rnd(W * .02, W * .1) : rnd(W * .9, W * .98));
    hang.push({ x, y: -12, to: rnd(H * .18, H * .42), st: "down", t: performance.now(), s: rnd(.5, .7), sw: rnd(3, 7), ph: rnd(0, TAU) });
  }, 9000);
  let last = 0, sx = -1, sy = -1;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (ts - last < 32 || document.hidden || document.documentElement.classList.contains("dlg-lock")) return;
    const dt = Math.min((ts - last) / 16.7, 3); last = ts;
    const k = 1 - Math.pow(.92, dt);
    c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k;
    if (Math.abs(c.x - sx) + Math.abs(c.y - sy) > .4) { sx = c.x; sy = c.y; sp.style.setProperty("--mx", c.x.toFixed(1) + "px"); sp.style.setProperty("--my", c.y.toFixed(1) + "px"); }
    const now = performance.now();
    rip = rip.filter(r => now - r.t < 1800);
    crawl.forEach(q => {
      const scared = !q.home && Math.hypot(m.x - q.x, m.y - q.y) < 90;
      if (q.mode === "walk") { if (now - q.t0 >= q.dur) { q.j = q.j2; q.k = q.k2; q.mode = "wait"; q.until = now + (q.goal ? 60 : scared ? 80 : q.home ? 300 : rnd(500, 3200)); } q.ph += .55 * dt; }
      else if (now >= q.until || scared) { if (!step(q, now, scared)) q.until = now + rnd(800, 2400); }
      const p = jpos(q, now); q.x = p[0]; q.y = p[1];
      const want = q.mode === "walk" ? q.to : q.home && !q.goal ? Math.atan2(m.y - q.y, m.x - q.x) : q.ang;
      if (want != null && !isNaN(want)) { const d = Math.atan2(Math.sin(want - q.ang), Math.cos(want - q.ang)); q.ang += d * (q.mode === "walk" ? .35 : .06) * dt; }
    });
    hang = hang.filter(h => {
      const e = now - h.t;
      if (h.st === "down") { h.y = -12 + (h.to + 12) * Math.min(1, e / 1600); if (e > 1600) { h.st = "dangle"; h.t = now; h.hold = rnd(2200, 4200); } }
      else if (h.st === "dangle") { if (Math.hypot(m.x - h.x, m.y - h.y) < 70) h.hold = 0; if (e > h.hold) { h.st = "up"; h.t = now; h.y0 = h.y; } }
      else { h.y = h.y0 - (h.y0 + 20) * Math.min(1, e / 1300); if (e > 1300) return false; }
      return true;
    });
    draw(now);
  }
  requestAnimationFrame(loop);
}

/* ── kartların imleçle hafif eğilmesi (sadece fareli cihazlarda) ── */
function tilt() {
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  document.addEventListener("pointermove", e => {
    const k = e.target.closest && e.target.closest(".card");
    if (!k) return;
    const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, S = k.style;
    S.setProperty("--gx", x * 100 + "%"); S.setProperty("--gy", y * 100 + "%");
    if (r.height > 220 || r.width > 520) return;                 /* büyük kartlar eğilmez: yazı kayar gibi görünüyordu */
    S.setProperty("--rx", (.5 - y) * 10 + "deg"); S.setProperty("--ry", (x - .5) * 12 + "deg"); S.setProperty("--ty", "-2px");
  });
  document.addEventListener("pointerout", e => {
    const k = e.target.closest && e.target.closest(".card");
    if (!k || k.contains(e.relatedTarget)) return;
    const S = k.style; S.removeProperty("--rx"); S.removeProperty("--ry"); S.removeProperty("--ty");
  });
}

/* ── gezinme yardımcıları: iç sayfalarda "← Ana sayfa" hapı + her sayfada "Yukarı çık" düğmesi ── */
function navAids() {
  const pg = document.body.dataset.page, main = document.querySelector("main");
  if (main && pg && pg !== "home") {
    const a = document.createElement("a");
    a.className = "backpill"; a.href = "index.html"; a.dataset.i18n = "nav.back"; a.textContent = T("nav.back");
    main.insertBefore(a, main.firstChild);
  }
  const b = document.createElement("button");
  b.type = "button"; b.className = "to-top"; b.dataset.i18nAria = "gw.up";
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>';
  b.addEventListener("click", () => { try { window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" }); } catch (e) { window.scrollTo(0, 0); } });
  document.body.appendChild(b);
  let t = 0;
  const upd = () => { t = 0; b.classList.toggle("on", (window.scrollY || 0) > 420); };
  addEventListener("scroll", () => { if (!t) t = requestAnimationFrame(upd); }, { passive: true });
  upd();
}

/* ── ilk açılış kapısı ──
   Sayfa, menü + metinler + (varsa) yazı listesi hazır olana kadar gizli kalır, sonra TEK SEFERDE görünür;
   böylece telefonda ilk yarım saniyede her şeyin üst üste binip sonra yerine oturması görünmez.
   Sayfanın internetten bir şey beklemesi gerekiyorsa (yazı listesi, vizyon metni) Site.hold(söz) ile bildirir.
   En fazla 2,2 sn beklenir; takılırsa yine de açılır. */
const holds = [];
const hold = p => { holds.push(Promise.resolve(p).then(() => {}, () => {})); };
function reveal() {
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("rdy")));
  go();
}

/* ── başlat: sayfa kodu Site.onLang(...) ile kancalarını ekledikten sonra çağırır ── */
/* ── saatlik veri (veri dalı): Site.data("haber.json") → JSON ya da null ──
   GitHub'daki "veri" dalından okunur; 10 dakikada bir tazelenir. Ulaşılamazsa null döner, sayfa bozulmaz. */
const dataCache = {};
function data(name) {
  if (dataCache[name]) return dataCache[name];
  const repo = C.REPO || "", br = C.DATA_BRANCH || "veri";
  if (!repo || typeof fetch !== "function") return Promise.resolve(null);
  const u = "https://raw.githubusercontent.com/" + repo + "/" + br + "/" + name + "?t=" + Math.floor(Date.now() / 6e5);
  return dataCache[name] = fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
}
/* ── haber akışı: [data-haber] olan kutuya son önemli haberleri yatay akan şerit olarak koyar ── */
function ticker() {
  const box = $("[data-haber]");
  if (!box) return;
  let items = null;
  /* başlık: Türkçe çeviri varsa o; yoksa İngilizce asıl başlık (lang="en" ve küçük "EN" işaretiyle) */
  const render = () => {
    if (!items) return;
    const ago = d => { const m = Math.max(1, Math.round((Date.now() - Date.parse(d)) / 6e4)); return m < 60 ? m + T("hb.min") : Math.round(m / 60) + T("hb.hour"); };
    const tag = t => { const k = "hb.t." + t; const v = T(k); return v === k ? t : v; };
    const one = x => {
      const tr = L === "tr", own = tr && x.tr, title = own ? x.tr : x.t;
      return '<a href="' + esc(x.u) + '" target="_blank" rel="noopener"><b>' + esc(x.src) + "</b>" +
        (x.tags || []).slice(0, 2).map(t => '<i class="t-' + esc(t.replace(/[^a-z0-9-]/gi, "")) + '">' + esc(tag(t)) + "</i>").join("") +
        "<span" + (tr && !own ? ' lang="en"' : "") + ">" + esc(title) + "</span>" + (tr && !own ? '<i class="en" title="' + esc(T("hb.en.t")) + '">EN</i>' : "") +
        "<small>" + esc(ago(x.d)) + (x.n > 1 ? " · " + x.n + T("hb.src") : "") + "</small></a>";
    };
    const row = items.map(one).join("");
    box.innerHTML = '<span class="hb-l">' + esc(T("hb.label")) + '</span><div class="hb-w"><div class="hb-r">' + row + '<span aria-hidden="true" class="hb-dup">' + row.replace(/<a /g, '<a tabindex="-1" ') + "</span></div></div>";
    box.querySelector(".hb-r").style.setProperty("--hb-t", Math.max(40, items.length * 9) + "s");
    box.hidden = false;
  };
  hooks.push(render);
  data("haber.json").then(h => {
    items = h && Array.isArray(h.items) ? h.items.filter(x => x && /^https:\/\//.test(x.u) && x.t).slice(0, 10) : [];
    if (items.length) render();
  });
}
/* ── logo: [data-logo] yerlerine logoyu koy; göz imleci izler ── */
function logos() {
  $$("[data-logo]").forEach((el, i) => { if (window.SITE_LOGO) el.innerHTML = window.SITE_LOGO("lg" + i, +el.dataset.logo || 0, +el.dataset.spider || 1); });
  if (reduceMotion()) return;
  /* menüdeki logonun örümceği: gerçek sarkaç gibi; fare yatay hızı ve sayfa kaydırması onu sallar */
  const hsp = $(".brand .lg-sp");
  if (hsp) {
    let th = .25, om = 0, lx = null, ly = scrollY, run = 0, last = 0;
    const push = v => { om += v; if (!run) { run = 1; last = 0; requestAnimationFrame(step); } };
    function step(t) {
      const dt = last ? Math.min((t - last) / 16.7, 3) : 1; last = t;
      om += -Math.sin(th) * .012 * dt; om *= Math.pow(.985, dt); th += om * dt;
      th = Math.max(-1.1, Math.min(1.1, th));
      hsp.style.transform = "rotate(" + (th * 57.3).toFixed(2) + "deg)";
      if (Math.abs(om) < .0004 && Math.abs(th) < .004) { run = 0; return; }
      requestAnimationFrame(step);
    }
    addEventListener("pointermove", e => { if (lx !== null) push(-(e.clientX - lx) * .0006); lx = e.clientX; }, { passive: true });
    addEventListener("scroll", () => { const y = scrollY; push((y - ly) * .0008); ly = y; }, { passive: true });
    push(.02);
  }
  let raf = 0, px = 0, py = 0;
  addEventListener("pointermove", e => {
    px = e.clientX; py = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      $$(".lg-pu").forEach(p => {
        const r = p.ownerSVGElement.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .39), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * 3.2;
        p.setAttribute("transform", "translate(" + (dx / d * k).toFixed(2) + " " + (dy / d * k).toFixed(2) + ")");
      });
    });
  }, { passive: true });
}
function start() {
  document.body.insertAdjacentHTML("afterbegin", window.SITE_ICONS || "");
  buildHeader();
  buildFooter();
  webs();
  logos();
  ticker();
  background();
  tilt();
  navAids();
  apply();                                            /* (onLang kancaları burada çalışır; Site.hold çağrıları da burada toplanır) */
  Promise.race([Promise.all(holds), new Promise(r => setTimeout(r, 2200))]).then(reveal);   /* menü + metinler hazır: içerik görünsün (site.css → .rdy) */
}

window.Site = {
  config: C, $, $$, esc, norm, md, T, pick, i18n, socialHTML, hscroll, reduceMotion,
  get L() { return L; },
  setLang, start, hold, data,
  onLang: f => { hooks.push(f); }
};
})();
