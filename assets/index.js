/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · ANA SAYFA KODU  (sadece index.html)
   Terminal animasyonu, iletişim butonları, son yazılar, "yaptıklarım".
   Metinler: data/texts.js · hesaplar ve listeler: data/config.js
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
const { $, esc, T, pick } = Site;
const C = Site.config;

/* ana sayfa bölümleri: data/config.js içindeki HOME: { about:false } gibi satırlarla kapatılır */
const HOME = C.HOME || {};
[["about", "#hakkimda"], ["gateway", "#panel"], ["contact", "#iletisim"]].forEach(([k, sel]) => {
  if (HOME[k] !== false) return;
  const e = $(sel); if (e) e.remove();
  if (k === "about") { const d = $(".down"); if (d) d.hidden = true; }
});
/* mobilde "Kısaca ben" kısa görünür; "Devamını oku" ile açılır (masaüstünde hep açık) */
(function () {
  const am = $("#aboutMore"), hk = $("#hakkimda");
  if (!am || !hk) return;
  am.addEventListener("click", () => { const o = hk.classList.toggle("open"); am.setAttribute("aria-expanded", String(o)); });
})();

/* güvenli adres süzgeci: sadece http(s), mailto ve site içi yollar */
const okU = u => (/^(https?:\/\/|mailto:)/i.test(u) || /^[\w.\/%-]+(\?[\w=&%.-]*)?$/.test(u)) ? u : "";

/* ── İletişim butonları + Telegram kanalları (data/config.js) ── */
const cSoc = $("#contact-soc"), tgRow = $(".tgrow");               /* bölüm HOME ile kapatıldıysa yok */
if (cSoc) cSoc.innerHTML = (C.SOCIAL || []).filter(s => s.where !== "footer").map(Site.socialHTML).join("");
if (tgRow) tgRow.insertAdjacentHTML("beforeend", (C.CHANNELS || []).map(c =>
  '<a href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer"><svg class="tgi" aria-hidden="true"><use href="#tg"/></svg>' +
  (c.nameKey ? '<span data-i18n="' + esc(c.nameKey) + '"></span>' : esc(c.name)) + "</a>").join(""));

/* ── Hero terminali ── */
const term = $("#t");
const P1 = '<span class="kf">┌──(</span><span class="ku">alem㉿arch</span><span class="kf">)-[</span><span class="kp">~</span><span class="kf">]</span>\n';
const P2 = '<span class="kf">└─</span><span class="kd">$</span> ';
const PR = P1 + P2;
const gh = (C.SOCIAL || []).find(s => s.id === "gh");
const LK = [["blog", "blog.html", "#e0b45a"], ["gateway", "gateway.html", "#e0b45a"]].concat(gh ? [["github", gh.url, "#F0F6FC"]] : []);
const lkHTML = () => LK.map(([n, u, c]) => '<a class="lk" style="color:' + c + '" href="' + u + '"' + (/^http/.test(u) ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + n + "</a>").join("  ");
const SCRIPT = () => [
  { cmd: "whoami", out: esc(T("term.who")) },
  { cmd: "ls ~/links", out: lkHTML() },
  { cmd: T("term.contact"), link: "#iletisim" }
];
const st = { i: 0, n: 0, done: false };
function drawTerm() {
  if (!term.offsetParent) return;                    /* telefonda terminal gizli: boşuna çizme */
  let h = "";
  SCRIPT().forEach((it, k) => {
    if (!st.done && k > st.i) return;
    const typing = !st.done && k === st.i, c = typing ? it.cmd.slice(0, st.n) : it.cmd;
    const ready = !typing || st.n >= it.cmd.length;
    h += PR + (it.link && ready ? '<a class="tlink" href="' + it.link + '">' + esc(c) + "</a>" : esc(c)) + (typing ? '<span class="cur"></span>' : "") + "\n";
    if (!typing && it.out) h += it.out + "\n";
  });
  if (st.done) h += PR + '<span class="cur"></span>';
  term.innerHTML = h; term.scrollTop = term.scrollHeight;   /* köşedeki küçük pencerede en yeni satır görünsün */
}
function stepTerm() {
  if (!term.offsetParent) { setTimeout(stepTerm, 1500); return; }   /* gizliyken bekle (ekran döndürülünce devam eder) */
  const S = SCRIPT(), it = S[st.i];
  if (st.n < it.cmd.length) { st.n++; drawTerm(); setTimeout(stepTerm, 60 + Math.random() * 55); return; }
  drawTerm();
  setTimeout(() => {
    if (st.i < S.length - 1) { st.i++; st.n = 0; drawTerm(); setTimeout(stepTerm, 320); }
    else { st.done = true; drawTerm(); sahne(st.replay); st.replay = false; }
  }, it.out ? 450 : 250);
}

/* ── küçük sahne (assets/sahne.js): terminal bitince, "Hakkımda"nın üst çizgisinde kapı, göz, örümcek ve çöp adam.
   Oturum başına bir kez kendiliğinden oynar; logoya tıklayınca yeniden oynar. ── */
function sahne(force) {
  let seen = false;
  try { seen = sessionStorage.getItem("sahne") === "1"; } catch (e) {}
  if (seen && !force) return;
  const line = $("#hakkimda");
  const go = () => { if (window.Sahne && window.Sahne.play(line, { edge: "top" })) { try { sessionStorage.setItem("sahne", "1"); } catch (e) {} } };
  if (window.Sahne) return go();
  const s = document.createElement("script"); s.src = "assets/sahne.js"; s.onload = go; document.head.appendChild(s);
}
{
  /* telefonda terminal yok: başlık çözülünce sahne oynar (aşağıda, başlat kısmında) */
}

/* ── "Yaptıklarım", son yazılar, e-posta ── */
let POSTS = [];
function renderExtras() {
  const PROOF = C.PROOF || {}, CONTACT = C.CONTACT || {};
  let h = "";
  [["p", "proof.p"], ["w", "proof.w"], ["c", "proof.c"], ["s", "proof.s"]].forEach(([k, tk]) => {
    const a = PROOF[k] || [];
    if (!a.length) return;
    h += '<div class="pg"><h4>' + esc(T(tk)) + '</h4><div class="grid">' + a.map(x => {
      const u = okU(x.u || ""), d = pick(x.d);
      return (u ? '<a class="card" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' : '<div class="card">') + "<h3>" + esc(x.t) + "</h3>" + (d ? "<p>" + esc(d) + "</p>" : "") + (u ? "</a>" : "</div>");
    }).join("") + "</div></div>";
  });
  const pr = $("#proof");
  if (pr) { pr.hidden = !h; pr.innerHTML = h ? "<h3>" + esc(T("proof.h")) + "</h3>" + h : ""; }

  const ps = $("#yazilar");
  ps.hidden = !POSTS.length || HOME.posts === false;
  if (ps.hidden) { $("#plist").innerHTML = ""; } else $("#plist").innerHTML = POSTS.map(p => {
    const u = okU(p.url || p.link || ""), t = pick(p.title || p.baslik), d = pick(p.summary || p.ozet), dt = String(p.date || p.tarih || "");
    return (u ? '<a class="card" href="' + esc(u) + '"' + (/^http/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" : '<div class="card">') +
      (dt ? '<div class="h">' + esc(dt) + (p.by ? " · " + esc(p.by) : "") + "</div>" : "") + "<h3>" + esc(t) + "</h3>" + (d ? "<p>" + esc(d) + "</p>" : "") + (u ? "</a>" : "</div>");
  }).join("");

  let m = "";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT.email || "")) m += "<div><small>" + esc(T("mail.e")) + '</small><a href="mailto:' + esc(CONTACT.email) + '">' + esc(CONTACT.email) + "</a></div>";
  if (CONTACT.pgp) {
    const ku = okU(CONTACT.pgpUrl || "");
    m += "<div><small>" + esc(T("mail.p")) + "</small><code>" + esc(CONTACT.pgp) + "</code>" + (ku ? ' <a href="' + esc(ku) + '" target="_blank" rel="noopener noreferrer">' + esc(T("mail.k")) + "</a>" : "") + "</div>";
  }
  const mb = $("#mailbox");
  if (mb) { mb.hidden = !m; mb.innerHTML = m; }
}
/* son yazılar: posts/liste.txt'deki yazıların başlıklarını assets/md.js okur (burada yüklenir).
   Sayfa, liste gelene kadar (en fazla 2,2 sn) görünmez: "Son yazılar" bölümü sonradan belirip sayfayı kaydırmasın. */
{
  let done = () => {};
  Site.hold(new Promise(r => { done = r; }));
  if (typeof fetch === "function") {
    const ms = document.createElement("script");
    ms.src = "assets/md.js";
    ms.onload = () => Site.loadPosts().then(r => {
      const multi = Site.multiAuthor(r.posts);
      POSTS = r.posts.slice(0, 3).map(p => ({ title: p.title, summary: p.summary, date: p.date, by: multi ? (Site.author(p.author) || {}).name || "" : "", url: "blog.html?p=" + encodeURIComponent(p.id) }));
      renderExtras();
    }).catch(() => {}).then(() => done());
    ms.onerror = () => done();
    document.head.appendChild(ms);
  } else done();
}

/* ── dil değişince yeniden çiz, sonra başlat ── */
Site.onLang(() => { drawTerm(); renderExtras(); });
Site.start();
/* açılış (assets/acilis.js): perde → ASCII başlık çözülür → terminal yazar → sahne */
let termGo = 0;
function runTerm() {
  if (Site.reduceMotion()) { st.done = true; drawTerm(); return; }
  clearTimeout(termGo);
  if (!term.offsetParent) { termGo = setTimeout(() => sahne(st.replay), 900); return; }
  termGo = setTimeout(stepTerm, 350);
}
/* terminal penceresi: ✕ ya da — ile kapanır (eski monitör gibi söner), giriş tek sütuna geçip ortalanır,
   logo gelir ve başlık yeniden çözülür. "terminali aç" ile geri gelir. */
const hero = $(".hero"), tw = $(".hero .term"), reo = $("#reopen");
/* logo arada bir ana sayfada belirir: içerik olmayan boş bir noktada süzülüp parlar, birkaç saniye sonra kaybolur */
(function logoVisit() {
  if (Site.reduceMotion() || !window.SITE_LOGO) return;
  let n = 0;
  const free = (x, y) => { const el = document.elementFromPoint(x, y); return !el || el === document.body || el === document.documentElement || /^(MAIN|SECTION|CANVAS)$/.test(el.tagName) && !el.closest(".hero h1, .term, .cta, .lead, .sh, footer") || el.classList.contains("wrap") || el.classList.contains("hero"); };
  function show() {
    if (document.hidden || document.body.classList.contains("is-read")) return later();
    const s = innerWidth < 700 ? 54 : 78, hh = 70;
    for (let t = 0; t < 40; t++) {
      const x = s / 2 + Math.random() * (innerWidth - s), y = hh + s / 2 + Math.random() * (innerHeight - hh - s);
      if (![[0, 0], [-s / 2, -s / 2], [s / 2, -s / 2], [-s / 2, s / 2], [s / 2, s / 2]].every(([dx, dy]) => free(x + dx, y + dy))) continue;
      const l = document.createElement("div"); l.className = "lvisit"; l.setAttribute("aria-hidden", "true");
      l.style.cssText = "left:" + (x - s / 2) + "px;top:" + (y - s / 2) + "px;width:" + s + "px";
      l.innerHTML = window.SITE_LOGO("lv" + (++n), 30, 1.7); document.body.appendChild(l);
      setTimeout(() => l.remove(), 7600); break;
    }
    later();
  }
  function later() { setTimeout(show, 30000 + Math.random() * 35000); }
  setTimeout(show, 14000 + Math.random() * 10000);
})();
function solo(on) {
  const RMx = Site.reduceMotion();
  if (on) {
    tw.classList.add("off");
    setTimeout(() => {
      hero.classList.add("solo"); reo.hidden = false;
      $("#ban").dataset.max = "720";
      if (window.Acilis) { Acilis.refit(); if (!RMx) Acilis.decode(); }
      setTimeout(() => $("#tOpen").focus({ preventScroll: true }), 50);
    }, RMx ? 0 : 460);
  } else {
    hero.classList.remove("solo"); reo.hidden = true; $("#ban").dataset.max = "640";
    if (window.Acilis) Acilis.refit();
    tw.classList.remove("off"); tw.classList.add("on");
    setTimeout(() => tw.classList.remove("on"), 600);
    const b = tw.querySelector("[data-tw=x]"); if (b) b.focus({ preventScroll: true });
  }
}
tw.addEventListener("click", e => { if (e.target.closest("[data-tw]")) solo(true); });
$("#tOpen").addEventListener("click", () => solo(false));
if (window.Acilis && $("#ban")) {
  Acilis.mount($("#ban"));
  Acilis.play(false, runTerm);
} else runTerm();
})();
