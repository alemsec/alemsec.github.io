/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · BLOG KODU  (sadece blog.html)
   Yazı listesi: posts/liste.txt · yazılar: posts/*.md (başlık bilgisi .md'nin en üstünde)
   Yükleme ve markdown işi: assets/md.js · Kategoriler: data/config.js → BLOG_CATEGORIES
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
const { $, $$, esc, norm, T, pick } = Site;
const C = Site.config;
const CATS = C.BLOG_CATEGORIES || [];
const EDIT = !!C.EDIT_MODE && /[?&](duzenle|edit)(=|&|$)/.test(location.search);
let posts = [], problems = [], cur = "all", words = [], failed = false, loaded = false;
const list = $("#plist"), art = $("#post"), chips = $("#chips");
const baseTitle = document.title;
const catName = id => { const c = CATS.find(x => x.id === id); return c ? pick(c.name) : (id || ""); };

function problemBox() {
  if (!EDIT) return "";
  return '<div class="bwarn"><b>Düzenleme modu</b> · ' + posts.length + " yazı" +
    (problems.length ? "<ul>" + problems.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>" : " · sorun yok ✓") +
    "<small>Yeni yazı: posts/ klasörüne .md dosyası koy, adını posts/liste.txt'ye bir satır olarak yaz.</small></div>";
}
function renderList() {
  const multi = Site.multiAuthor(posts);                  /* 2+ yazar varsa kartlarda küçük yazar satırı */
  const m = posts.filter(p => (cur === "all" || p.category === cur) &&
    words.every(w => norm([pick(p.title), pick(p.summary), catName(p.category)].join(" ")).indexOf(w) > -1));
  list.innerHTML = problemBox() + (failed ? '<div class="none">' + esc(T("blog.err")) + "</div>" :
    m.length ? m.map(p => '<a class="card" href="blog.html?p=' + encodeURIComponent(p.id) + '" data-a="' + esc((Site.author(p.author) || {}).id || "") + '"><div class="h">' + esc(catName(p.category)) + (p.date ? " · " + esc(p.date) : "") + "</div><h3>" + esc(pick(p.title)) + "</h3><p>" + esc(pick(p.summary)) + "</p>" + (multi ? '<span class="cby"></span>' : "") + "</a>").join("") :
    '<div class="none">' + esc(T("blog.none")) + "</div>");
  if (multi) $$(".card[data-a]", list).forEach(c => {
    const a = Site.author(c.dataset.a), by = $(".cby", c);
    if (!a || !by) return;
    const n = document.createElement("span"); n.textContent = a.name;
    by.append(Site.avatar(a, "av-s"), n);
  });
}
function renderChips() {
  chips.innerHTML = "";
  /* yazısı olmayan kategori düğmesi gösterilmez; 2'den az kategori kullanılıyorsa filtre satırı hiç görünmez */
  const used = new Set(posts.map(p => p.category));
  const live = EDIT ? CATS : CATS.filter(c => used.has(c.id));
  chips.style.display = live.length < 2 && !EDIT ? "none" : "";
  if (cur !== "all" && !live.some(c => c.id === cur)) cur = "all";
  [{ id: "all", name: T("blog.all") }].concat(live).forEach(c => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = pick(c.name); b.setAttribute("aria-pressed", c.id === cur);
    b.onclick = () => { cur = c.id; renderChips(); renderList(); };
    chips.appendChild(b);
  });
}
/* yazının başında: foto + ad.  En altta: yazar kutusu (kısa tanıtım + Signal) */
function authorBlocks(p) {
  const a = Site.author(p.author), pav = $("#pav"), pn = $("#pname"), card = $("#pcard");
  pav.hidden = pn.hidden = !a;
  if (!a) { card.hidden = true; return; }
  pav.replaceChildren(Site.avatar(a, "av-m")); pn.textContent = a.name;
  const bio = pick(a.bio), sig = Site.signalUrl(a.signal);
  card.hidden = !bio && !sig;                             /* ne tanıtım ne Signal varsa alttaki kutu hiç görünmez */
  if (card.hidden) return;
  $("#cav").replaceChildren(Site.avatar(a, "av-l")); $("#cname").textContent = a.name;
  const cb = $("#cbio"); cb.hidden = !bio; cb.textContent = bio;
  $("#ccta").hidden = !sig; if (sig) $("#csig").href = sig;
}
let shown = 0;
async function showPost(id) {
  const my = ++shown;
  const p = posts.find(x => x.id === id);
  $("#home").hidden = true; art.hidden = false;
  document.body.classList.add("is-read"); progress();
  if (!p) { $("#ptitle").textContent = ""; $("#pmeta").textContent = ""; $("#pav").hidden = $("#pname").hidden = $("#pcard").hidden = true; $("#pbody").textContent = T("blog.nf"); return; }
  $("#ptitle").textContent = pick(p.title);
  const mins = Math.max(1, Math.round(String(p.body || "").split(/\s+/).filter(Boolean).length / 200));
  $("#pmeta").textContent = catName(p.category) + (p.date ? " · " + p.date : "") + " · " + mins + " " + T("blog.min");
  document.title = pick(p.title) + " · alemSecurity";
  authorBlocks(p);
  let text = p.body;
  if (Site.L === "en" && p.enFile) {                      /* isteğe bağlı İngilizce metin: başlıkta  en-dosya: ad.en.md */
    try {
      if (p.enBody == null) {
        const r = await fetch(Site.postDir + encodeURI(p.enFile), { cache: "no-cache" });
        p.enBody = r.ok ? Site.parseFront(await r.text()).body : "";
      }
      if (p.enBody) text = p.enBody;
    } catch (e) {}
  }
  if (my !== shown) return;
  Site.renderMd($("#pbody"), text, Site.postDir);
  progress();
}
// Yazıda ne kadar ilerlediğini üstteki ince çizgi gösterir
const bar = $("#rp i");
function progress() {
  if (!bar) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = document.body.classList.contains("is-read") && max > 40 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  bar.style.transform = "scaleX(" + p + ")";
}
let tick = 0;
const onScroll = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; progress(); }); };
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

function route() {
  if (!loaded) return;
  const id = new URLSearchParams(location.search).get("p");
  if (id) showPost(id);
  else { document.title = baseTitle; document.body.classList.remove("is-read"); $("#home").hidden = false; art.hidden = true; renderChips(); renderList(); }
}
$("#q").addEventListener("input", e => { words = norm(e.target.value).split(/\s+/).filter(Boolean); renderList(); });
Site.hscroll(chips);
Site.onLang(route);
Site.hold(Site.loadPosts().then(r => { posts = r.posts; problems = r.problems; failed = r.failed; loaded = true; route(); }));
Site.start();
})();
