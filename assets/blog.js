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
if (EDIT) document.documentElement.dataset.edit = "1";
const SKEL = '<div class="card sk" aria-hidden="true"><i></i><i></i><i></i></div>'.repeat(3);   /* yüklenirken iskelet kartlar */
const failBox = () => '<div class="none errbox" role="alert"><p>' + esc(T("blog.err")) + "</p>" +
  (location.protocol === "file:" ? '<p class="dev">' + esc(T("blog.err.dev")) + "</p>" : "") +
  '<button type="button" class="retry" data-retry>' + esc(T("blog.retry")) + "</button></div>";
const catName = id => { const c = CATS.find(x => x.id === id); return c ? pick(c.name) : ""; };       /* tanımsız kategori: ziyaretçiye ham kod gösterilmez (düzenleme modu uyarır) */
const join = a => a.filter(Boolean).join(" · ");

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
  list.innerHTML = problemBox() + (failed ? failBox() :
    m.length ? m.map(p => '<a class="card" href="blog.html?p=' + encodeURIComponent(p.id) + '" data-a="' + esc((Site.author(p.author) || {}).id || "") + '"><div class="h">' + esc(join([catName(p.category), p.date && (Site.fmtDate(p.date) || p.date)])) + "</div><h3>" + esc(pick(p.title)) + "</h3><p>" + esc(pick(p.summary)) + "</p>" + (multi ? '<span class="cby"></span>' : "") + "</a>").join("") :
    '<div class="none">' + esc(T(posts.length ? "blog.none" : "blog.empty")) + "</div>");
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
  art.removeAttribute("aria-busy");
  if (failed || !p) {                                     /* yükleme hatası ya da böyle bir yazı yok: sade, anlaşılır bir mesaj */
    $("#ptitle").textContent = ""; $("#pmeta").textContent = "";
    $("#pav").hidden = $("#pname").hidden = $("#pcard").hidden = true;
    document.title = baseTitle;
    if (failed) $("#pbody").innerHTML = failBox();
    else $("#pbody").textContent = T("blog.nf");
    return;
  }
  $("#ptitle").textContent = pick(p.title);
  const mins = Math.max(1, Math.round(String(p.body || "").split(/\s+/).filter(Boolean).length / 200));
  $("#pmeta").textContent = join([catName(p.category), p.date && (Site.fmtDate(p.date) || p.date), mins + " " + T("blog.min")]);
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
  if (!String(text || "").trim()) { $("#pbody").innerHTML = '<p class="none"></p>'; $("#pbody").firstChild.textContent = T("blog.blank"); }
  else Site.renderMd($("#pbody"), text, Site.postDir);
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
  else {
    document.title = baseTitle; document.body.classList.remove("is-read"); $("#home").hidden = false; art.hidden = true;
    $("#q").hidden = failed || !posts.length;             /* yazı yokken boş bir arama kutusu göstermeyelim */
    renderChips(); renderList();
  }
}
const apply = r => { posts = r.posts; problems = r.problems; failed = r.failed; loaded = true; route(); };
/* "Tekrar dene": listeyi yeniden okur */
function retry() {
  loaded = false; failed = false;
  if (EARLY) $("#pbody").textContent = ""; else list.innerHTML = SKEL;
  Site.loadPosts(true).then(apply);
}
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-retry]")) retry(); });
$("#q").addEventListener("input", e => { words = norm(e.target.value).split(/\s+/).filter(Boolean); renderList(); });
Site.hscroll(chips);
Site.onLang(route);
/* sayfa yazı bağlantısıyla açıldıysa liste ekranı hiç görünmesin (yavaş ağda "liste → yazı" sıçraması olmasın) */
const EARLY = new URLSearchParams(location.search).get("p");
if (EARLY) { $("#home").hidden = true; art.hidden = false; art.setAttribute("aria-busy", "true"); document.body.classList.add("is-read"); }
else list.innerHTML = SKEL;
Site.hold(Site.loadPosts().then(apply));
Site.start();
})();
