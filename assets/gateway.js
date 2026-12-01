/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · GATEWAY KODU  (sadece gateway.html)
   Kategoriler: data/categories.js · Linkler: data/links.js · Yazılar: data/texts.js
   Bu dosyada düzenlenecek bir şey yok; sadece çalışma mantığı var.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
const { $, $$, esc, norm, T, pick } = Site;
const C = Site.config;

/* ═══ 1. VERİYİ OKU (satır satır; bozuk satır sadece kendini atlatır) ═══ */
const ERR = [];                                   /* hatalı satırlar, düzenleme modunda listelenir */
const bad = (t, why) => { ERR.push({ t: t, why: why }); try { console.warn("[gateway] " + why + " → " + t); } catch (e) {} };
const rows = src => String(src || "").split(/\r?\n/).map(s => s.trim()).filter(s => s && s[0] !== "#");
const cut = s => s.split("|").map(x => x.trim());

const CATS = [], CAT = {};
rows(window.GW_CATEGORIES).forEach(s => {
  const f = cut(s), id = f[0];
  if (!/^[a-z0-9_-]+(\/[a-z0-9_-]+)?$/i.test(id)) return bad(s, "kategori kimliği geçersiz");
  if (id.indexOf("/") > -1) {                      /* alt başlık: ana/alt */
    const pa = id.split("/")[0], su = id.split("/")[1];
    if (!CAT[pa]) return bad(s, "ana kategori bulunamadı: " + pa);
    (CAT[pa].subs = CAT[pa].subs || []).push({ id: su, name: { tr: f[1] || su, en: f[2] || f[1] || su } });
    return;
  }
  if (CAT[id]) return bad(s, "bu kategori kimliği zaten var");
  const c = { id: id, name: { tr: f[1] || id, en: f[2] || f[1] || id }, desc: { tr: f[3] || "", en: f[4] || f[3] || "" }, note: { tr: f[5] || "", en: f[6] || f[5] || "" } };
  CATS.push(c); CAT[id] = c;
});

/* renk etiketleri: simge + renk (anahtar adları links.js'te kullanılır) */
const COL = {
  sari:    ['<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l2 4.3 4.7.5-3.5 3.2 1 4.6L8 11.7 3.8 14l1-4.6L1.3 6.3 6 5.8z"/></svg>', "#d6b25e"],
  kirmizi: ['<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M8 1.8L15 14H1L8 1.8zM7.2 6.4v3.7h1.6V6.4H7.2zm0 4.8v1.5h1.6v-1.5H7.2z"/></svg>', "#e5646f"],
  mor:     ['<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6 6.5-6 6.5L2 8z"/></svg>', "#a78bfa"],
  yesil:   ['<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.2"/></svg>', "#4fd1a1"]
};
const PRI = ["kirmizi", "sari", "mor", "yesil"];  /* satırda soldaki şerit ve simge sırası */
const LEGO = ["sari", "kirmizi", "mor", "yesil"]; /* filtre şeridindeki sıra */
const TGI = '<svg class="tgi" aria-hidden="true"><use href="#tg"/></svg>';
const YTI = '<svg class="yti" aria-hidden="true"><use href="#yt"/></svg>';
const XI = '<svg class="xi" aria-hidden="true"><use href="#xx"/></svg>';     /* x.com / twitter.com adresleri küçük X simgesi alır */   /* YouTube adresleri otomatik küçük simge alır */
const WARN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M8 1.8L15 14H1L8 1.8zM7.2 6.4v3.7h1.6V6.4H7.2zm0 4.8v1.5h1.6v-1.5H7.2z"/></svg>';

const ITEMS = [];
let DUPS = 0;                                       /* aynı adresle yeniden yazılıp güncellenen satır sayısı */
rows(window.GW_LINKS).forEach(s => {
  let f = cut(s);
  /* kısa yazım:  adres | görünen ad | kategori   (3. alan bir kategori kimliğiyse açıklama ve renk boş sayılır) */
  if (f.length === 3 && f[2] && f[2].split(",").every(x => CAT[x.trim().replace(/!$/, "").split("/")[0]])) f = [f[0], f[1], "", "", f[2], ""];
  const u = f[0], label = f[1] || "", dtr = f[2] || "", den = f[3] || "", cs = f[4] || "", co = f[5] || "";
  if (!u || /\s/.test(u)) return bad(s, "adres yok ya da boşluk içeriyor");
  if (!cs) return bad(s, "kategori yazılmamış (5. alan)");
  const cats = cs.split(",").map(x => x.trim()).filter(Boolean).map(x => { const pin = /!$/.test(x), p = x.replace(/!$/, "").split("/"); return { c: p[0], s: p[1], pin: pin }; });   /* "forum!" = forumda en üstte */
  const okc = cats.filter(x => CAT[x.c]);
  if (!okc.length) return bad(s, "kategori bulunamadı: " + cs);
  if (okc.length < cats.length) bad(s, "bilinmeyen kategori yok sayıldı");
  const cols = co.split(",").map(x => x.trim()).filter(x => x);
  const okcol = cols.filter(x => COL[x]);
  if (okcol.length < cols.length) bad(s, "bilinmeyen renk yok sayıldı (sari, kirmizi, mor, yesil)");
  const url = /^https?:/.test(u) ? u : "https://" + u, tg = /^https?:\/\/t\.me\//.test(url), yt = /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(url), xx = /^https?:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\//i.test(url);
  const lb = label || (tg || yt ? url.replace(/[?#].*$/, "").replace(/\/$/, "").split("/").pop() : url.replace(/^https?:\/\//, "").replace(/\/$/, ""));
  const it = {
    raw: [u, label, dtr, den, cs, co], url: url, label: lb, tg: tg, yt: yt, xx: xx, cats: okc, cols: okcol, fav: okcol.indexOf("sari") > -1,
    d: { tr: dtr, en: den || dtr },
    hay: norm([lb, url, dtr, den, okc.map(x => CAT[x.c].name.tr + " " + CAT[x.c].name.en).join(" ")].join(" "))
  };
  /* aynı adres ikinci kez yazıldıysa sonraki satır geçerli olur (eskisinin yerine geçer): güncelleme = yeni satırı alta yapıştır */
  const dk = url.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, ""), at = ITEMS.findIndex(x => x.dk === dk);
  it.dk = dk;
  if (at > -1) { ITEMS[at] = it; DUPS++; } else ITEMS.push(it);
});

/* ═══ 2. DURUM ═══ */
const EDIT = !!C.EDIT_MODE && /[?&](duzenle|edit)(=|&|$)/.test(location.search);
if (EDIT) document.body.classList.add("edit");
let key = (() => { let k = null; try { k = new URLSearchParams(location.search).get("k"); } catch (e) {} return CAT[k] ? k : null; })();
let words = [], col = null, uid = 0, onlyMiss = false;
const res = $("#res"), cb = $("#cats"), inp = $("#q"), leg = $("#leg"), eb = $("#eb"), tabs = [];
const hasD = i => !!(i.d.tr || i.d.en);
const inCat = (i, id) => i.cats.some(x => x.c === id);
const pinned = (i, id) => !!id && i.cats.some(x => x.pin && x.c === id);
const favFirst = (a, id) => a.filter(i => pinned(i, id)).concat(a.filter(i => !pinned(i, id) && i.fav), a.filter(i => !pinned(i, id) && !i.fav));
const match = i => (!col || i.cols.indexOf(col) > -1) && (!onlyMiss || !hasD(i)) && words.every(w => i.hay.indexOf(w) > -1);

/* ═══ 3. ÇİZİM ═══ */
const rowText = (a) => { const f = a.slice(); while (f.length > 2 && !f[f.length - 1]) f.pop(); return f.join(" | "); };

function row(i, showCats) {
  const id = "t" + (++uid), real = pick(i.d), d = real || T(i.tg ? "gw.tgd" : i.yt ? "gw.ytd" : "gw.gen");
  const st = PRI.find(c => i.cols.indexOf(c) > -1);
  const mk = PRI.filter(c => i.cols.indexOf(c) > -1).map(c => '<i class="mk" style="--c:' + COL[c][1] + '" role="img" aria-label="' + esc(T("gw.l." + c)) + '">' + COL[c][0] + "</i>").join("");
  const tip = EDIT
    ? '<div class="tip ed" id="' + id + '" role="group" aria-label="' + esc(T("gw.edit")) + '"><label>TR<input class="ed-tr" value="' + esc(i.d.tr) + '"></label><label>EN<input class="ed-en" value="' + esc(i.d.en) + '"></label><button type="button" class="ed-cp">' + esc(T("gw.copyrow")) + "</button><small>" + esc(T("gw.edhint")) + "</small></div>"
    : '<span class="tip" role="tooltip" id="' + id + '">' + esc(d) + "</span>";
  return '<div class="it' + (EDIT && !real ? " miss" : "") + '" data-ix="' + ITEMS.indexOf(i) + '"' + (st ? ' style="--c:' + COL[st][1] + '"' : "") + '>' +
    '<a href="' + esc(i.url) + '" target="_blank" rel="noopener noreferrer"><b>' + (i.tg ? TGI : i.yt ? YTI : i.xx ? XI : "") + esc(i.label) + mk + "</b>" +
    (showCats ? "<small>" + esc(i.cats.map(x => pick(CAT[x.c].name)).join(" · ")) + "</small>" : "") + "</a>" +
    '<button type="button" class="ib" aria-label="' + esc(T("gw.info")) + '" aria-expanded="false" aria-describedby="' + id + '">!</button>' + tip + "</div>";
}
const grid = a => '<div class="rg">' + a.map(i => row(i)).join("") + "</div>";
const addTile = (k, s) => EDIT ? '<button type="button" class="add" data-k="' + k + '" data-s="' + s + '">+ link ekle</button>' : "";

function renderEB() {
  if (!EDIT) return;
  const m = ITEMS.filter(i => !hasD(i)).length;
  eb.hidden = false;
  eb.innerHTML = "<b>Düzenleme modu</b><span>" + ITEMS.length + " link · " + m + " açıklama eksik" + (DUPS ? " · " + DUPS + " satır aynı adresle güncellendi (sonraki geçerli)" : "") + "</span>" +
    '<button type="button" class="lg" id="ebm" aria-pressed="' + onlyMiss + '">Eksikleri göster</button>' +
    '<button type="button" class="lg" id="ebc">+ yeni kategori satırı</button>' +
    "<small class=\"ebk\">Kategori kimlikleri: <code>" + CATS.map(c => esc(c.id)).join("</code> <code>") + "</code><br>Kısa link satırı: <code>adres | görünen ad | kategori</code> · Kategori sonuna <code>!</code> koyarsan (<code>forum!</code>) o kategoride en üstte durur · Aynı adresi tekrar yazarsan son satır geçerli olur</small>" +
    (ERR.length ? "<ul>" + ERR.map(e => "<li><b>" + esc(e.why) + "</b>: " + esc(e.t.slice(0, 90)) + "</li>").join("") + "</ul>" : "");
}

let legSig = "";
/* kategori işaretleri: Türkiye için bayrak, platform kategorileri için kendi logoları (simgeler assets/icons.js'te) */
const FLAG = (function () {
  /* Türk Bayrağı Kanunu oranları (G = yükseklik = 20): A=G/2, B=G/2, C=G/16, D=0,4G, E=G/3, F=G/4, boy 1,5G */
  const G = 20, cx = G / 2, r1 = G / 4, cx2 = cx + G / 16, r2 = 0.2 * G, R = G / 8, sx = cx2 - r2 + G / 3 + R, ri = R * Math.sin(Math.PI / 10) / Math.sin(7 * Math.PI / 10);
  const pts = []; for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, rr = i % 2 ? ri : R; pts.push((sx + rr * Math.cos(a)).toFixed(3) + "," + (cx + rr * Math.sin(a)).toFixed(3)); }
  return '<svg viewBox="0 0 30 20" aria-hidden="true" focusable="false"><rect width="30" height="20" fill="#e30a17"/><circle cx="' + cx + '" cy="' + cx + '" r="' + r1 + '" fill="#fff"/><circle cx="' + cx2 + '" cy="' + cx + '" r="' + r2 + '" fill="#e30a17"/><polygon points="' + pts.join(" ") + '" fill="#fff"/></svg>';
})();
const MARK = { tr: "flag", x: "xx", telegram: "tg", "tg-malware": "tg", tgk: "tg", youtube: "yt" };
const markSvg = k => { const m = MARK[k]; return !m ? "" : m === "flag" ? FLAG : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#' + m + '"/></svg>'; };
const markCls = k => MARK[k] ? " mk-" + MARK[k] : "";

function render() {
  let h = "", n = 0;
  renderEB();
  document.body.classList.toggle("gw-ov", !key && !words.length && !col && !onlyMiss);   /* sadece kategori listesi görünüyor (mobilde sade görünüm için) */
  const LIVE = ["sari"];                           /* tıklanabilir etiketler; diğerleri sadece anahtar */
  const lsig = Site.L + "|" + col;                 /* şerit sadece dil/seçim değişince yenilenir; yazarken animasyon sıfırlanmasın */
  if (lsig !== legSig) { legSig = lsig;
  leg.innerHTML = LEGO.map(k => LIVE.indexOf(k) > -1
    ? '<button type="button" class="lg" style="--c:' + COL[k][1] + '" data-c="' + k + '" title="' + esc(T("gw.l." + k)) + '" aria-pressed="' + (col === k) + '"><i>' + COL[k][0] + "</i>" + esc(T("gw.s." + k)) + "</button>"
    : '<span class="lg frz" style="--c:' + COL[k][1] + '" title="' + esc(T("gw.l." + k)) + '"><i>' + COL[k][0] + "</i>" + esc(T("gw.s." + k)) + "</span>").join(""); }
  if (words.length || ((col || onlyMiss) && !key)) {
    const m = favFirst(ITEMS.filter(match)); n = m.length;
    h = '<p class="cnt">' + n + " " + esc(T("gw.res")) + "</p>" + (n ? '<div class="rg">' + m.map(i => row(i, 1)).join("") + "</div>" : '<div class="none">' + esc(T("gw.none")) + "</div>");
  } else if (key) {
    const c = CAT[key], m = ITEMS.filter(i => inCat(i, key) && match(i)); n = m.length;
    h = (MARK[key] ? '<div class="cmk' + markCls(key) + '" aria-hidden="true">' + markSvg(key) + "</div>" : "") + '<button type="button" class="bk"><span aria-hidden="true">←</span> ' + esc(T("gw.all")) + '</button><h3 class="ct">' + esc(pick(c.name)) + " <i>" + n + "</i></h3><p class=\"cd\">" + esc(pick(c.desc)) + "</p>";
    const nt = pick(c.note);
    if (nt) h += '<p class="cw">' + WARN + "<span>" + esc(nt) + "</span></p>";
    if (!n) h += '<div class="none">' + esc(T("gw.none")) + "</div>" + addTile(key, "");
    else if (c.subs) {
      c.subs.concat([{ id: "", name: { tr: "Diğer", en: "Other" } }]).forEach(s => {
        const g = favFirst(m.filter(i => i.cats.some(x => x.c === key && (s.id ? x.s === s.id : !x.s || !c.subs.some(y => y.id === x.s)))), key);
        if (g.length || EDIT) h += '<div class="grp"><h4>' + esc(pick(s.name)) + " <i>" + g.length + "</i></h4>" + (g.length ? grid(g) : "") + addTile(key, s.id) + "</div>";
      });
    } else h += grid(favFirst(m, key)) + addTile(key, "");
  } else {
    n = ITEMS.length;
    h = '<div class="cg">' + CATS.map(c => '<a class="cc' + markCls(c.id) + '" href="?k=' + c.id + '" data-k="' + c.id + '">' + (MARK[c.id] ? '<span class="ccm" aria-hidden="true">' + markSvg(c.id).replace("<svg ", MARK[c.id] === "flag" ? '<svg preserveAspectRatio="xMinYMid slice" ' : "<svg ") + "</span>" : "") + "<h3>" + esc(pick(c.name)) + (EDIT ? '<span class="cid">' + c.id + "</span>" : "") + '</h3><span class="n">' + ITEMS.filter(i => inCat(i, c.id)).length + " " + esc(T("gw.links")) + "</span><p>" + esc(pick(c.desc)) + "</p></a>").join("") + "</div>";
  }
  res.innerHTML = h;
  $("#sV").textContent = n;
}

function pulse() {
  res.classList.remove("anim"); void res.offsetWidth;
  $$("#res .cc,#res .it").forEach((el, i) => el.style.setProperty("--n", Math.min(i, 14)));
  res.classList.add("anim");
  setTimeout(() => res.classList.remove("anim"), 1200);
}

function openCat(k, push) {
  key = k && CAT[k] ? k : null;
  if (push) {
    try {
      const u = new URLSearchParams(location.search);
      key ? u.set("k", key) : u.delete("k");
      const q = u.toString();
      history.pushState({ k: key }, "", q ? "?" + q : location.pathname);
    } catch (e) {}
  }
  tabs.forEach(b => b.setAttribute("aria-pressed", b._c.id === (key || "all")));
  render(); pulse();
  const at = tabs.find(b => b._c.id === (key || "all"));                                  /* mobilde seçili sekme şeritte görünür kalsın */
  if (at && cb.scrollTo) { try { cb.scrollTo({ left: Math.max(0, at.getBoundingClientRect().left - cb.getBoundingClientRect().left + cb.scrollLeft - 16), behavior: Site.reduceMotion() ? "auto" : "smooth" }); } catch (e) {} }
  if (push) { try { $(".pbar").scrollIntoView({ behavior: Site.reduceMotion() ? "auto" : "smooth", block: "start" }); } catch (e) {} }
}

/* kategori sekmeleri (yan menü / mobilde üst şerit) */
[{ id: "all", name: { tr: T("gw.cats"), en: T("gw.cats") } }].concat(CATS).forEach(c => {
  const b = document.createElement("button");
  b.type = "button"; b._c = c;
  b.setAttribute("aria-pressed", c.id === (key || "all"));
  b.onclick = () => openCat(c.id === "all" ? null : c.id, true);
  cb.appendChild(b); tabs.push(b);
});
$("#sN").textContent = ITEMS.length;
$("#sC").textContent = CATS.length;
Site.hscroll(cb);
Site.hscroll(leg);

/* ═══ 4. OLAYLAR ═══ */
inp.addEventListener("input", () => { words = norm(inp.value).split(/\s+/).filter(Boolean); render(); });
leg.addEventListener("click", e => { const b = e.target.closest(".lg"); if (!b || !b.dataset.c) return; col = col === b.dataset.c ? null : b.dataset.c; render(); });

function closeTips(except) {
  $$(".it.open").forEach(it => {
    if (except && it === except.parentNode) return;
    it.classList.remove("open"); it.querySelector(".ib").setAttribute("aria-expanded", "false");
  });
}
function fb(t) { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); }
function copyTxt(t) { try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).catch(() => fb(t)); return; } } catch (e) {} fb(t); }
function flash(b, msg) { const o = b.textContent; b.textContent = msg; setTimeout(() => { b.textContent = o; }, 1800); }

/* "!" kutusu ekrandan taşarsa yukarı aç / sola kaydır */
function placeTip(it) {
  const t = it.querySelector(".tip");
  if (!t) return;
  requestAnimationFrame(() => {
    if (getComputedStyle(t).display === "none") return;
    t.classList.remove("up"); t.style.left = ""; t.style.right = "";
    const r = t.getBoundingClientRect(), ir = it.getBoundingClientRect();
    if (r.bottom > innerHeight - 8 && ir.top > r.height + 12) t.classList.add("up");
    const r2 = t.getBoundingClientRect();
    if (r2.left < 8) { t.style.right = "auto"; t.style.left = "0"; }
  });
}
res.addEventListener("mouseover", e => { const it = e.target.closest(".it"); if (it) placeTip(it); });
res.addEventListener("focusin", e => { const it = e.target.closest(".it"); if (it) placeTip(it); });

eb.addEventListener("click", e => {
  if (e.target.closest("#ebm")) { onlyMiss = !onlyMiss; render(); return; }
  const c = e.target.closest("#ebc");
  if (c) { copyTxt("yeni-kategori | TR ad | EN ad | TR açıklama | EN açıklama"); flash(c, "✓ kopyalandı · data/categories.js içine yapıştır"); }
});
res.addEventListener("click", e => {
  const ad = e.target.closest(".add");
  if (ad) { copyTxt(" |  |  |  | " + ad.dataset.k + (ad.dataset.s ? "/" + ad.dataset.s : "")); flash(ad, "✓ kopyalandı · data/links.js içine yapıştır"); return; }
  const cp = e.target.closest(".ed-cp");
  if (cp) {
    const x = ITEMS[+cp.closest(".it").dataset.ix], t = cp.parentNode;
    copyTxt(rowText([x.raw[0], x.raw[1], t.querySelector(".ed-tr").value.trim(), t.querySelector(".ed-en").value.trim(), x.raw[4], x.raw[5]]));
    flash(cp, "✓ " + T("gw.copied")); return;
  }
  if (e.target.closest(".bk")) { openCat(null, true); return; }
  const cc = e.target.closest("a.cc");
  if (cc) { e.preventDefault(); openCat(cc.dataset.k, true); return; }
  const b = e.target.closest(".ib");
  closeTips(b);
  if (b) { const it = b.parentNode, o = !it.classList.contains("open"); it.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); if (o) placeTip(it); }
});
document.addEventListener("click", e => { if (!e.target.closest(".it")) closeTips(); });
addEventListener("keydown", e => { if (e.key === "Escape") { const o = $(".it.open"); if (o) { const b = o.querySelector(".ib"); closeTips(); b.focus(); } } });
addEventListener("popstate", () => { let k = null; try { k = new URLSearchParams(location.search).get("k"); } catch (e) {} openCat(k, false); });

/* ═══ 5. ARAMA ÖRNEKLERİ (dönen placeholder) + YUKARI ÇIK + SAAT ═══ */
const PH = {
  tr: ["nmap, shodan, sandbox…", "Tor, VPN, şifreli mesajlaşma…", "tria.ge, ghidra, yara…", "OSINT, kullanıcı adı arama…", "CTI, tehdit istihbaratı…", "Linux, Arch, pentest…"],
  en: ["nmap, shodan, sandbox…", "Tor, VPN, encrypted messaging…", "tria.ge, ghidra, yara…", "OSINT, username search…", "CTI, threat intelligence…", "Linux, Arch, pentest…"]
};
let pi = 0, pt = null;
function phSet() { const a = PH[Site.L] || PH.tr; inp.placeholder = T("gw.ph") + " " + a[pi % a.length]; }
function phLoop() {
  clearInterval(pt);
  if (Site.reduceMotion()) return;
  pt = setInterval(() => { if (document.activeElement === inp || inp.value) return; inp.classList.add("po"); setTimeout(() => { pi++; phSet(); inp.classList.remove("po"); }, 300); }, 2800);
}
const clk = $("#clk"), tick = () => { clk.textContent = new Date().toLocaleTimeString(Site.L === "en" ? "en-GB" : "tr-TR"); };
setInterval(tick, 1000);

/* ═══ 6. DİL DEĞİŞİNCE ═══ */
Site.onLang(() => {
  tabs.forEach(b => { const t = b._c.id === "all" ? T("gw.cats") : pick(b._c.name); b.innerHTML = (MARK[b._c.id] ? '<span class="tbm' + markCls(b._c.id) + '">' + markSvg(b._c.id) + "</span>" : "") + "<span>" + esc(t) + "</span>"; });
  render(); tick(); phSet();
});
Site.start();
phLoop();
setTimeout(pulse, 0);
})();
