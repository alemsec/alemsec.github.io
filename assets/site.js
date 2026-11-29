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
    const label = '<span data-i18n="' + esc(n.k) + '">' + esc(T(n.k)) + "</span>";
    if (n.soon) return '<li><a class="soon" aria-disabled="true" data-soon="' + esc(T("soon")) + '">' + label + "</a></li>";
    let href = n.href;
    if (href.indexOf(here + "#") === 0) href = href.slice(here.length);        /* aynı sayfadaysa sadece #bölüm */
    if (n.page === "home" && page === "home") href = "#top";                    /* ana sayfadayken "Ana sayfa" yukarı kaydırır */
    return '<li><a href="' + esc(href) + '"' + (n.page && n.page === page ? ' aria-current="page"' : "") + ">" + label + "</a></li>";
  }).join("");
  hdr.innerHTML =
    '<div class="wrap"><nav class="nav" aria-label="Menu">' +
    '<a class="brand" href="' + (page === "home" ? "#top" : "index.html") + '" data-i18n-aria="nav.home" aria-label="' + esc(T("nav.home")) + '">' +
    '<svg viewBox="0 0 24 24" fill="#2ea8ff" aria-hidden="true"><path d="' + (window.SITE_ARCH || "") + '"/></svg><span>alem<b>Security</b></span></a>' +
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
    '<button type="button" class="legal-link" id="legal-open" data-i18n="foot.legal">' + esc(T("foot.legal")) + "</button></div></div>";
  $("#legal-open").onclick = legalOpen;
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
  const cv = document.createElement("canvas");
  cv.id = "net"; cv.setAttribute("aria-hidden", "true");
  const sp = document.createElement("div");
  sp.className = "spot"; sp.setAttribute("aria-hidden", "true");
  document.body.prepend(cv, sp);
  if (reduceMotion()) return;
  const cx = cv.getContext("2d"), star = $("#star");
  const LINK = 11000, BK = 4;                        /* bağlantı mesafesi² ve çizgi şeffaflık grubu sayısı */
  let W, H, D = Math.min(devicePixelRatio || 1, 1.5), P = [], cap = 60, m = { x: -999, y: -999 }, t = { x: innerWidth * .7, y: innerHeight * .25 }, c = { x: t.x, y: t.y }, ang = 0;
  function size() {
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); cx.setTransform(D, 0, 0, D, 0, 0);
    const n = Math.min(W < 700 ? 30 : cap, Math.round(W * H / 20000)); P = [];
    for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28, g: i % 3 === 0 });
  }
  let lw = innerWidth; size();
  addEventListener("resize", () => { if (innerWidth !== lw) { lw = innerWidth; size(); } });
  addEventListener("pointermove", e => { m.x = t.x = e.clientX; m.y = t.y = e.clientY; });
  document.addEventListener("pointerleave", () => { m.x = m.y = -999; });
  let last = 0, ema = 0, nf = 0, off = false, sx = -1, sy = -1;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (ts - last < 30 || document.documentElement.classList.contains("dlg-lock")) return;   /* ~30 fps; pencere açıkken durur */
    const dt = Math.min((ts - last) / 16.7, 3); last = ts;
    const t0 = performance.now();
    const k = 1 - Math.pow(.92, dt);
    c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k;
    if (Math.abs(c.x - sx) + Math.abs(c.y - sy) > .4) { sx = c.x; sy = c.y; sp.style.setProperty("--mx", c.x.toFixed(1) + "px"); sp.style.setProperty("--my", c.y.toFixed(1) + "px"); }
    ang += .12 * dt;
    const dx = c.x / W - .5, dy = c.y / H - .5;
    if (star) star.style.transform = "perspective(900px) translate(" + (-dx * 20).toFixed(1) + "px," + (-dy * 8).toFixed(1) + "px) rotateX(" + (-dy * 10).toFixed(1) + "deg) rotateY(" + (Math.sin(ang * .05) * 12 + dx * 26).toFixed(1) + "deg)";
    if (!off) {
      cx.clearRect(0, 0, W, H);
      const L = [], dots = [[], []];
      for (let i = 0; i < P.length; i++) {
        const p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const mdx = p.x - m.x, mdy = p.y - m.y, md2 = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md2 < 140 && md2 > 1) { p.x += mdx / md2 * .5; p.y += mdy / md2 * .5; }
        dots[p.g ? 1 : 0].push(p);
        for (let j = i + 1; j < P.length; j++) {
          const q = P[j], ax = p.x - q.x, ay = p.y - q.y, d = ax * ax + ay * ay;
          if (d < LINK) { const b = Math.min(BK - 1, (1 - d / LINK) * BK | 0); (L[b] || (L[b] = [])).push(p.x, p.y, q.x, q.y); }
        }
        if (md2 < 170) { cx.strokeStyle = "rgba(76,195,255," + (.5 * (1 - md2 / 170)).toFixed(2) + ")"; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(m.x, m.y); cx.stroke(); }
      }
      for (let b = 0; b < BK; b++) {
        const a = L[b]; if (!a) continue;
        cx.strokeStyle = "rgba(46,168,255," + (.2 * (b + .5) / BK).toFixed(3) + ")"; cx.beginPath();
        for (let i = 0; i < a.length; i += 4) { cx.moveTo(a[i], a[i + 1]); cx.lineTo(a[i + 2], a[i + 3]); }
        cx.stroke();
      }
      [["rgba(76,195,255,.6)", dots[0]], ["rgba(201,164,92,.75)", dots[1]]].forEach(([col, arr]) => {
        cx.fillStyle = col; cx.beginPath();
        arr.forEach(p => { cx.moveTo(p.x + 1.3, p.y); cx.arc(p.x, p.y, 1.3, 0, 6.283); });
        cx.fill();
      });
      /* yavaş bilgisayar: kare süresi uzunsa parçacıkları azalt, çok uzunsa ağı kapat */
      ema = ema ? ema * .9 + (performance.now() - t0) * .1 : performance.now() - t0;
      if (++nf % 40 === 0 && ema > 9) {
        if (P.length > 24) { cap = Math.max(24, Math.floor(P.length * .7)); P.length = cap; }
        else if (ema > 16) { off = true; cx.clearRect(0, 0, W, H); }
      }
    }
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
function start() {
  document.body.insertAdjacentHTML("afterbegin", window.SITE_ICONS || "");
  buildHeader();
  buildFooter();
  background();
  tilt();
  navAids();
  apply();                                            /* (onLang kancaları burada çalışır; Site.hold çağrıları da burada toplanır) */
  Promise.race([Promise.all(holds), new Promise(r => setTimeout(r, 2200))]).then(reveal);   /* menü + metinler hazır: içerik görünsün (site.css → .rdy) */
}

window.Site = {
  config: C, $, $$, esc, norm, md, T, pick, i18n, socialHTML, hscroll, reduceMotion,
  get L() { return L; },
  setLang, start, hold,
  onLang: f => { hooks.push(f); }
};
})();
