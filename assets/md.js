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
  text = String(text).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const meta = {}, m = text.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!m) return { meta, body: text };
  m[1].split("\n").forEach(l => {
    const i = l.indexOf(":");
    if (i < 1 || /^\s*#/.test(l)) return;                      /* # ile başlayan satır not satırıdır */
    let v = l.slice(i + 1).trim();
    if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
    meta[norm(l.slice(0, i).trim())] = v;                      /* "Özet" ve "ozet" aynı sayılır */
  });
  return { meta: meta, body: text.slice(m[0].length) };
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
function loadPosts() {
  if (cache) return cache;
  cache = (async () => {
    const posts = [], problems = [];
    let txt;
    try {
      const r = await fetch(LIST_URL, { cache: "no-cache" });
      if (r.status === 404) { problems.push(LIST_URL + " bulunamadı (posts klasöründe liste.txt olmalı)"); return { posts, problems, failed: false }; }
      if (!r.ok) throw 0;
      txt = await r.text();
    } catch (e) { return { posts, problems, failed: true }; }

    const names = [];
    txt.replace(/^﻿/, "").split(/\r?\n/).forEach(l => {
      l = l.trim();
      if (!l || l[0] === "#") return;
      if (!/\.md$/i.test(l)) l += ".md";
      if (names.indexOf(l) < 0) names.push(l);
    });
    const cats = (C.BLOG_CATEGORIES || []).map(c => c.id);

    await Promise.all(names.map(async name => {
      let raw;
      try {
        const r = await fetch(DIR + encodeURI(name), { cache: "no-cache" });
        if (!r.ok) { problems.push(name + ": dosya bulunamadı (posts klasöründe mi? ad harf harf aynı mı, küçük harf mi?)"); return; }
        raw = await r.text();
      } catch (e) { problems.push(name + ": okunamadı"); return; }

      const f = parseFront(raw), g = k => (f.meta[k] || "").trim();
      const id = name.replace(/\.md$/i, "");
      const h1 = (f.body.match(/^#\s+(.+)$/m) || [])[1];
      const title = g("baslik") || h1 || id;
      if (!g("baslik")) problems.push(name + ": en üstteki bloğa  baslik: ...  satırı eklenmemiş");
      const date = g("tarih");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) problems.push(name + ": tarih  2026-11-28  biçiminde yazılmalı" + (date ? " (şu an: " + date + ")" : ""));
      const au = (g("yazar") || g("author")).toLowerCase();
      if (au && AUTHORS.length && !AUTHORS.some(a => a.id === au)) problems.push(name + ": '" + au + "' yazarı data/config.js → AUTHORS içinde yok");
      const cat = g("kategori") || "genel";
      if (cats.length && cats.indexOf(cat) < 0) problems.push(name + ": '" + cat + "' kategorisi data/config.js → BLOG_CATEGORIES içinde yok");
      posts.push({
        id: id, file: name, date: date, category: cat, body: f.body, enFile: g("en-dosya"), author: au,
        title: { tr: title, en: g("baslik-en") || title },
        summary: { tr: g("ozet"), en: g("ozet-en") || g("ozet") }
      });
    }));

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
      img.src = fix(src); img.loading = "lazy"; img.decoding = "async";
    }
  });

  $$("a[href^=http]", el).forEach(a => { a.target = "_blank"; a.rel = "noopener"; });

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

Site.parseFront = parseFront;
Site.loadPosts = loadPosts;
Site.renderMd = renderMd;
Site.postDir = DIR;
Site.author = author; Site.avatar = avatar; Site.signalUrl = signalUrl; Site.multiAuthor = multiAuthor;
})();
