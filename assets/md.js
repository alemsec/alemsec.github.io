/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · YAZI YÜKLEYİCİ + MARKDOWN  (blog, ana sayfa ve vizyon kullanır)
   ───────────────────────────────────────────────────────────────────
   Burada bir şey değiştirmen gerekmez. Nasıl çalışır:

   • posts/liste.txt   → blogda görünecek yazı dosyalarının adları (satır = yazı)
   • posts/<ad>.md     → yazının kendisi; en üstteki  --- ... ---  bloğu başlık,
                         tarih, kategori ve özeti taşır.
   • Yazıdaki resim/videolar yazının yanına konur, sadece dosya adı yazılır.
   • Satırda tek başına duran YouTube linki otomatik video olur.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
const { $$, norm } = Site;
const C = Site.config;
const LIST_URL = C.POSTS_LIST || "posts/liste.txt";
const DIR = LIST_URL.replace(/[^\/]*$/, "");

/* ── yazının başındaki  --- anahtar: değer ---  bloğu ── */
function parseFront(text) {
  text = String(text).replace(/^﻿/, "").replace(/\r\n?/g, "\n").replace(/^\s*\n/, "");      /* baştaki boş satırlar sorun olmasın */
  const meta = {};
  let block, rest;
  const m = text.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (m) { block = m[1]; rest = text.slice(m[0].length); }
  else if (/^---[ \t]*\n[^\n:]{1,40}:/.test(text)) {            /* kapanış --- unutulmuşsa: ilk boş satıra kadar olan "anahtar: değer" satırları başlıktır */
    const L = text.split("\n").slice(1), n = L.findIndex(l => !/^\s*([^\s:#][^:]{0,40}:.*|#.*)$/.test(l));
    const k = n < 0 ? L.length : n;
    block = L.slice(0, k).join("\n"); rest = L.slice(k).join("\n").replace(/^\n+/, "");
  } else return { meta, body: text };
  block.split("\n").forEach(l => {
    const i = l.indexOf(":");
    if (i < 1 || /^\s*#/.test(l)) return;                      /* # ile başlayan satır not satırıdır */
    let v = l.slice(i + 1).trim();
    if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
    meta[norm(l.slice(0, i).trim())] = v;                      /* "Özet" ve "ozet" aynı sayılır */
  });
  return { meta: meta, body: rest };
}

/* ── başlık / özet yardımcıları ── */
/* kod bloklarının içindeki satırlar başlık sayılmasın (ör. bash yorumu "# yorum") */
function outsideCode(body) {
  let fence = "";
  return body.split("\n").map(l => {
    const f = l.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = ""; return null; }
    return fence ? null : l;
  });
}
function firstH1(body) {
  const L = outsideCode(body);
  const i = L.findIndex(l => l !== null && /^#[ \t]+\S/.test(l));
  return i < 0 ? null : { i: i, text: L[i].replace(/^#[ \t]+/, "").replace(/[ \t]+#*[ \t]*$/, "").trim() };
}
const dropLine = (body, i) => body.split("\n").filter((_, k) => k !== i).join("\n").replace(/^\n+/, "");
function prettyName(id) {                                         /* "ag-izleme" → "Ag izleme" */
  const t = String(id).replace(/[-_]+/g, " ").trim();
  return t ? t.charAt(0).toLocaleUpperCase("tr") + t.slice(1) : String(id);
}
/* ozet: yazılmadıysa ilk paragraftan kısa bir önizleme çıkar */
function autoSummary(body) {
  const L = outsideCode(body);
  for (const l of L) {
    if (l === null) continue;
    let t = l.trim();
    if (!t || /^(#|>|[-*+] |\d+[.)] |\||!\[|<|---|===)/.test(t)) continue;
    t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`~]/g, "").trim();
    if (t.length < 8) continue;
    return t.length > 150 ? t.slice(0, 150).replace(/\s+\S*$/, "") + "…" : t;
  }
  return "";
}
/* 2026-11-28 → "28 Kasım 2026" / "Nov 28, 2026"; geçersizse boş */
function fmtDate(d) {
  const m = String(d || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (isNaN(t) || t.getUTCMonth() !== +m[2] - 1) return "";
  try { return t.toLocaleDateString(Site.L === "tr" ? "tr-TR" : "en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); } catch (e) { return d; }
}

/* ── yazarlar: data/config.js → AUTHORS ── */
const AUTHORS = (C.AUTHORS || []).filter(a => a && a.id).map(a => Object.assign({}, a, { id: String(a.id).toLowerCase() }));
const author = id => AUTHORS.find(a => a.id === String(id || "").toLowerCase()) || AUTHORS[0] || null;     /* yazı yazar belirtmediyse ilk yazar */
const photoUrl = u => { u = String(u || "").trim(); return !u ? "" : /^(?:https?:|\/|data:image\/|posts\/|assets\/)/i.test(u) ? u : DIR + u; };
const signalUrl = u => { u = String(u || "").trim(); return /^https:\/\/signal\.(me|group)\//i.test(u) ? u : ""; };   /* sadece signal.me / signal.group */
/* yuvarlak profil fotoğrafı; foto yoksa ya da açılmazsa adın baş harfi görünür */
function avatar(a, cls) {
  const s = document.createElement("span");
  s.className = "av" + (cls ? " " + cls : ""); s.setAttribute("aria-hidden", "true");
  s.textContent = (String(a && a.name || "?").match(/[\p{L}\p{N}]/u) || ["?"])[0].toUpperCase();
  const src = photoUrl(a && a.photo);
  if (src) {
    const i = new Image();
    i.alt = ""; i.decoding = "async";
    i.onload = () => s.classList.add("ph"); i.onerror = () => i.remove();
    i.src = src; s.appendChild(i);
  }
  return s;
}
/* birden fazla yazar yazı yazdıysa kartlarda yazar adı görünür; tek kişiyse gereksiz tekrar olmasın */
const multiAuthor = posts => new Set(posts.map(p => (author(p.author) || {}).id)).size > 1;

/* ── liste.txt → tüm yazılar (başlıklarıyla) ── */
let cache;
const wait = ms => new Promise(r => setTimeout(r, ms));
/* Ağ bir an takılırsa ziyaretçiye hata göstermeden 2 kez daha dener. 404 = dosya gerçekten yok, tekrar denenmez. */
async function getText(url) {
  let last;
  for (let n = 0; n < 3; n++) {
    try {
      const r = await fetch(url, { cache: n ? "reload" : "no-cache" });
      if (r.ok) return { ok: true, status: r.status, text: await r.text() };
      if (r.status === 404 || r.status === 410) return { ok: false, status: r.status };
      last = r.status;
    } catch (e) { last = 0; }
    if (n < 2) await wait(350 * (n + 1));
  }
  return { ok: false, status: last || 0, net: true };
}
/* ── yazıları bul: posts klasörü (GitHub üzerinden) + posts/liste.txt ──
   Yeni yazıyı posts klasörüne yüklemek yeterli; liste.txt'ye eklemek gerekmez.
   Gizlemek için: dosya adı "_" ile başlasın, ya da en üst bloğa  taslak: evet  yaz,
   ya da liste.txt'de adının başına # koy (örn.  #hayat.md ).
   Şablon metni ("Buraya yazını yaz") duran yazılar yarım sayılır ve yayınlanmaz. */
const REPO = C.REPO || (/\.github\.io$/i.test(location.hostname) ? location.hostname.split(".")[0] + "/" + location.hostname : "");
const DRAFT = /Buraya yazını yaz|Yazını buraya yaz|Write your post here/i;
async function repoList() {
  if (!REPO || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)) return null;   /* bilgisayarda önizlerken sadece liste.txt + yereldeki dosyalar */
  const key = "posts:" + REPO;
  try { const c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && Date.now() - c.t < 6e5) return c.n; } catch (e) {}
  try {
    const r = await fetch("https://api.github.com/repos/" + REPO + "/contents/" + DIR.replace(/\/$/, ""), { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) return null;
    const a = await r.json(); if (!Array.isArray(a)) return null;
    const n = a.filter(f => f.type === "file" && /\.md$/i.test(f.name) && f.name[0] !== "_" && !/\.en\.md$/i.test(f.name)).map(f => f.name);
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), n })); } catch (e) {}
    return n;
  } catch (e) { return null; }
}
function loadPosts(again) {
  if (again) cache = null;
  if (cache) return cache;
  cache = (async () => {
    const posts = [], problems = [];
    const [lr, found] = await Promise.all([getText(LIST_URL), repoList()]);
    if (!lr.ok && !lr.net && !found) problems.push(LIST_URL + " bulunamadı ve posts klasörü okunamadı");
    if (!lr.ok && lr.net && !found) { cache = null; return { posts, problems, failed: true }; }   /* başarısız sonuç saklanmaz: "Tekrar dene" yeniden yükler */

    const names = [], hidden = new Set();
    const add = l => { if (!/\.md$/i.test(l)) l += ".md"; if (names.indexOf(l) < 0 && !hidden.has(l)) names.push(l); };
    if (lr.ok) lr.text.replace(/^﻿/, "").split(/\r?\n/).forEach(l => {
      l = l.trim(); if (!l) return;
      if (l[0] === "#") { const h = l.slice(1).trim(); if (/^[\w.\-]+$/.test(h)) hidden.add(/\.md$/i.test(h) ? h : h + ".md"); return; }   /* "#yazi.md" = gizli */
      add(l);
    });
    (found || []).forEach(n => { if (!hidden.has(n)) add(n); });
    const cats = (C.BLOG_CATEGORIES || []).map(c => c.id);

    let netFail = 0;
    await Promise.all(names.map(async name => {
      const r = await getText(DIR + encodeURI(name));
      if (!r.ok) {
        if (r.net) { netFail++; problems.push(name + ": okunamadı (bağlantı sorunu)"); }
        else problems.push(name + ": dosya bulunamadı (posts klasöründe mi? ad harf harf aynı mı, küçük harf mi?)");
        return;
      }
      const raw = r.text;
      const f = parseFront(raw), g = k => (f.meta[k] || "").trim();
      const id = name.replace(/\.md$/i, "");
      let body = f.body;
      if (/^(evet|yes|true|1)$/i.test(g("taslak")) || DRAFT.test(body)) { problems.push(name + ": taslak, yayınlanmadı (" + (DRAFT.test(body) ? "şablondaki \"Buraya yazını yaz\" metni duruyor" : "taslak: evet") + ")"); return; }
      const h1 = firstH1(body);                                        /* kod bloğundaki "# yorum" sayılmaz */
      const title = g("baslik") || (h1 && h1.text) || prettyName(id);
      if (!g("baslik")) problems.push(name + ": en üstteki bloğa  baslik: ...  satırı eklenmemiş (başlık " + (h1 ? "ilk # satırından" : "dosya adından") + " alındı)");
      if (h1 && (!g("baslik") || norm(h1.text) === norm(title) || norm(h1.text) === norm(g("baslik-en")))) body = dropLine(body, h1.i);   /* başlık yazının içinde bir daha tekrar etmesin */
      const date = g("tarih");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) problems.push(name + ": tarih  2026-11-28  biçiminde yazılmalı" + (date ? " (şu an: " + date + ")" : ""));
      const au = (g("yazar") || g("author")).toLowerCase();
      if (au && AUTHORS.length && !AUTHORS.some(a => a.id === au)) problems.push(name + ": '" + au + "' yazarı data/config.js → AUTHORS içinde yok");
      const cat = g("kategori") || "genel";
      if (cats.length && cats.indexOf(cat) < 0) problems.push(name + ": '" + cat + "' kategorisi data/config.js → BLOG_CATEGORIES içinde yok");
      posts.push({
        id: id, file: name, date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "", category: cat, body: body, enFile: g("en-dosya"), author: au,
        title: { tr: title, en: g("baslik-en") || title },
        summary: { tr: g("ozet") || autoSummary(body), en: g("ozet-en") || g("ozet") || autoSummary(body) }
      });
    }));
    if (names.length && !posts.length && netFail === names.length) { cache = null; return { posts, problems, failed: true }; }

    posts.sort((a, b) => String(b.date).localeCompare(String(a.date)) || a.id.localeCompare(b.id));
    problems.forEach(p => { try { console.warn("[blog] " + p); } catch (e) {} });
    return { posts, problems, failed: false };
  })();
  return cache;
}

/* ── YouTube bağlantısından video kimliği ── */
function ytParse(href) {
  let u;
  try { u = new URL(href); } catch (e) { return null; }
  const h = u.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id = "";
  if (h === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (h === "youtube.com" || h === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v") || "";
    else { const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/); if (m) id = m[1]; }
  }
  if (!/^[\w-]{11}$/.test(id)) return null;
  let start = 0;
  const t = u.searchParams.get("t") || u.searchParams.get("start") || "";
  if (/^\d+$/.test(t)) start = +t;
  else { const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/); if (m && t) start = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); }
  return { id: id, start: start };
}

/* ── panoya kopyala (https/localhost'ta modern yol, http://192.168… gibi yerlerde yedek yol) ── */
function copyText(t) {
  return new Promise(res => {
    const legacy = () => {
      const a = document.createElement("textarea");
      a.value = t; a.setAttribute("readonly", "");
      a.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
      document.body.appendChild(a); a.focus(); a.select();
      try { a.setSelectionRange(0, t.length); } catch (e) {}
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      a.remove(); res(ok);
    };
    try {
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(t).then(() => res(true), legacy); return; }
    } catch (e) {}
    legacy();
  });
}

/* ── her kod bloğuna başlık çubuğu + "Kopyala" düğmesi; bloğun kendisine tıklamak da kopyalar ── */
const CP = { tr: { b: "Kopyala", ok: "Kopyalandı", er: "Kopyalanamadı", ef: "Olmadı", k: "kod", wr: "Uzun satırları kır", sel: "Kopyalamak için dokun" }, en: { b: "Copy", ok: "Copied", er: "Copy failed", ef: "Failed", k: "code", wr: "Wrap long lines", sel: "Tap to copy" } };
const SVG = d => '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
const CP_ICO = SVG('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>');   /* kopya simgesi */
const CP_TICK = SVG('<path d="M4.5 12.5l5 5L19.5 7"/>');                                                    /* kopyalandı: küçük tik */
const CP_WRAP = SVG('<path d="M3 6h18M3 12h13a3 3 0 0 1 0 6h-4"/><path d="M14 15.5l-2.5 2.5 2.5 2.5"/>');                      /* satır kır simgesi */
const CP_FAIL = SVG('<path d="M6 6l12 12M18 6L6 18"/>');                                                    /* kopyalanamadı */
/* Komut bloğunda her satır "$ komut" ise panoya "$ " olmadan gider (terminale yapıştırınca çalışsın).
   Çıktı satırı karışıksa ya da dil komut dili değilse metin olduğu gibi kopyalanır. */
const SHELL = /^(bash|sh|shell|zsh|fish|console|terminal|shell-?session|sh-?session)$/i;
function copyPayload(txt, lang) {
  if (lang && !SHELL.test(lang)) return txt;
  const L = txt.split("\n"), out = [];
  let cont = false;
  for (const l of L) {
    if (!l.trim()) { out.push(l); cont = false; continue; }
    const m = l.match(/^(\s*)\$ (.*)$/);
    if (m) { out.push(m[1] + m[2]); cont = /\\\s*$/.test(m[2]); }
    else if (cont) { out.push(l); cont = /\\\s*$/.test(l); }          /* "\" ile devam eden satır */
    else return txt;                                                      /* "$ " olmayan satır var: dokunma */
  }
  return out.some(l => l.trim()) && txt.indexOf("$ ") > -1 ? out.join("\n") : txt;
}
function codeBlocks(el) {
  const W = CP[Site.L] || CP.en;
  $$("pre", el).forEach(pre => {
    if (pre.parentNode.classList && pre.parentNode.classList.contains("code")) return;
    const code = pre.querySelector("code");
    const lg = code && (String(code.className).match(/language-([\w+#.-]+)/) || [])[1];
    const wrap = document.createElement("div"), bar = document.createElement("div");
    const name = document.createElement("span"), btn = document.createElement("button");
    wrap.className = "code"; bar.className = "code-bar"; name.className = "code-lang";
    name.textContent = lg || W.k;
    btn.type = "button"; btn.className = "code-copy";
    const say = document.createElement("span");                  /* ekran okuyucular için görünmez durum bildirimi */
    say.className = "code-sr"; say.setAttribute("role", "status");
    /* Düğmenin içi BİR KEZ kurulur, sonra hiç yeniden yazılmaz (innerHTML yok): basış sırasında alt eleman
       DOM'dan çıkarsa tarayıcı "click"i düşürür; hızlı arka arkaya basışlar bu yüzden kaçıyordu.
       Simge ve yazı, bloğun .ok / .err sınıfıyla CSS'ten değişir. */
    btn.innerHTML = '<span class="ci ci-n">' + CP_ICO + '</span><span class="ci ci-ok">' + CP_TICK + '</span><span class="ci ci-er">' + CP_FAIL + '</span>' +
      '<span class="cl"><span class="cl-n">' + W.b + '</span><span class="cl-ok">' + W.ok + '</span><span class="cl-er">' + W.ef + '</span></span>';
    btn.title = W.b;
    const show = (state) => {
      wrap.classList.remove("ok", "err");
      void wrap.offsetWidth;                                   /* animasyon her basışta baştan oynasın (sınırsız basış) */
      if (state) wrap.classList.add(state);
      say.textContent = "";
      if (state) setTimeout(() => { say.textContent = state === "ok" ? W.ok : W.er; }, 30);
    };
    const wr = document.createElement("button");               /* uzun satırları kır / kaydır (telefonda işe yarar) */
    wr.type = "button"; wr.className = "code-wrap"; wr.innerHTML = CP_WRAP; wr.title = W.wr;
    wr.setAttribute("aria-label", W.wr); wr.setAttribute("aria-pressed", "false");
    wr.addEventListener("click", () => { const on = wrap.classList.toggle("is-wrapped"); wr.setAttribute("aria-pressed", String(on)); });
    bar.append(name, wr, btn, say);
    pre.classList.add("code-pre"); pre.tabIndex = 0;
    pre.parentNode.replaceChild(wrap, pre);
    wrap.append(bar, pre);

    let timer = 0;
    const go = async () => {
      const txt = copyPayload(((code || pre).textContent || "").replace(/\n$/, ""), lg);
      const ok = await copyText(txt);
      clearTimeout(timer);
      show(ok ? "ok" : "err");
      timer = setTimeout(() => show(""), 1800);
    };
    btn.addEventListener("click", go);
    /* Bloğa tıklamak artık kopyalamaz: kelime/satır seçmeyi bozuyordu. Ctrl/⌘+A kod bloğundayken sadece kodu seçer. */
    pre.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "a" || e.key === "A")) {
        const r = document.createRange(); r.selectNodeContents(code || pre);
        const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); e.preventDefault();
      }
    });
  });
}

/* satır içi `kod`: dokununca / tıklayınca kopyalanır (metin seçiliyorsa karışmaz) */
function inlineCode(el) {
  const W = CP[Site.L] || CP.en;
  $$("code", el).forEach(c => {
    if (c.closest("pre") || c.dataset.cp) return;
    c.dataset.cp = "1"; c.tabIndex = 0; c.title = W.sel; c.dataset.ok = W.ok;
    let t = 0;
    const go = async () => {
      const ok = await copyText(c.textContent || "");
      c.dataset.ok = ok ? W.ok : W.er;
      c.classList.remove("done"); void c.offsetWidth; c.classList.add("done");
      clearTimeout(t); t = setTimeout(() => c.classList.remove("done"), 1200);
    };
    c.addEventListener("click", () => { if (String(window.getSelection && window.getSelection())) return; go(); });
    c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
}

/* ── markdown → güvenli HTML, sonra resim / video düzeltmeleri ──
   baseDir: yazının bulunduğu klasör (resim ve videolar göreli olarak oradan aranır) */
function renderMd(el, text, baseDir) {
  baseDir = baseDir || DIR;
  if (!(window.marked && window.DOMPurify)) { el.textContent = text; return; }
  el.innerHTML = DOMPurify.sanitize(marked.parse(String(text), { gfm: true, breaks: true }));

  /* dosya adı ya da göreli yol → yazının yanındaki dosya.  https://, / ve posts/ assets/ ile başlayanlar olduğu gibi kalır */
  const fix = u => /^(?:[a-z][a-z0-9+.-]*:|\/|#|posts\/|assets\/|sayfalar\/)/i.test(u) ? u : baseDir + u;

  $$("img", el).forEach(img => {
    const src = img.getAttribute("src") || "";
    if (/\.(mp4|webm|ogv)(?:[?#]|$)/i.test(src)) {                         /* ![](video.mp4) → oynatıcı */
      const v = document.createElement("video");
      v.controls = true; v.playsInline = true; v.preload = "metadata"; v.src = fix(src);
      if (img.alt) v.setAttribute("aria-label", img.alt);
      v.dataset.cap = img.alt || "";
      img.replaceWith(v);
    } else {
      img.addEventListener("error", () => {                                /* resim yoksa tarayıcının bozuk-resim simgesi görünmesin */
        const fig = img.closest("figure"), s = document.createElement("span");
        s.className = "imgmiss"; s.textContent = "▢ " + (img.getAttribute("alt") || src.split("/").pop() || "image");
        img.replaceWith(s); if (fig) fig.classList.add("imgmiss-fig");
      }, { once: true });
      img.src = fix(src); img.loading = "lazy"; img.decoding = "async";
    }
  });

  $$("a[href^=http]", el).forEach(a => { a.target = "_blank"; a.rel = "noopener noreferrer"; });

  $$("p", el).forEach(p => {
    const kids = Array.from(p.childNodes).filter(n => !(n.nodeType === 3 && !n.textContent.trim()));
    if (kids.length !== 1) return;
    const n = kids[0];
    if (n.tagName === "A") {                                                /* tek başına YouTube linki → video */
      const y = ytParse(n.getAttribute("href") || "");
      if (y) {
        const box = document.createElement("div"), fr = document.createElement("iframe");
        box.className = "vid";
        fr.src = "https://www.youtube-nocookie.com/embed/" + y.id + (y.start ? "?start=" + y.start : "");
        fr.title = n.textContent.trim() && n.textContent.trim() !== n.getAttribute("href") ? n.textContent.trim() : "YouTube";
        fr.loading = "lazy"; fr.allowFullscreen = true;
        fr.referrerPolicy = "strict-origin-when-cross-origin";
        fr.allow = "encrypted-media; picture-in-picture; fullscreen";
        box.appendChild(fr);
        p.replaceWith(box);
        return;
      }
    }
    const media = n.tagName === "IMG" || n.tagName === "VIDEO" ? n
      : (n.tagName === "A" && n.children.length === 1 && n.firstElementChild.tagName === "IMG" ? n : null);
    if (media) {                                                            /* tek başına resim/video → alt yazılı şekil */
      const fig = document.createElement("figure");
      const src = media.tagName === "A" ? media.firstElementChild : media;
      const cap = src.tagName === "VIDEO" ? src.dataset.cap : src.getAttribute("alt");
      fig.appendChild(media);
      if (cap) { const fc = document.createElement("figcaption"); fc.textContent = cap; fig.appendChild(fc); }
      p.replaceWith(fig);
    }
  });

  codeBlocks(el);
  inlineCode(el);
}

Site.parseFront = parseFront; Site.fmtDate = fmtDate;
Site.loadPosts = loadPosts;
Site.renderMd = renderMd;
Site.postDir = DIR;
Site.author = author; Site.avatar = avatar; Site.signalUrl = signalUrl; Site.multiAuthor = multiAuthor;
})();
