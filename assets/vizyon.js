/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · VİZYON KODU  (sadece vizyon.html)
   Sayfanın yazısı:  sayfalar/vizyon.md  (Türkçe)  ·  sayfalar/vizyon.en.md  (İngilizce)
   Burada bir şey değiştirmen gerekmez; yazıyı o dosyalardan düzenle.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
const { $, $$, esc, pick } = Site;
const BASE = "sayfalar/";
const FILE = { tr: "vizyon.md", en: "vizyon.en.md" };
const ERR = {
  tr: "Sayfa yüklenemedi. Siteyi bir web sunucusundan aç (GitHub Pages ya da python3 -m http.server); çift tıklayarak açınca dosya okunamaz.",
  en: "Could not load the page. Open the site from a web server (GitHub Pages or python3 -m http.server); opening the file directly can't read it."
};
const cache = {};
async function get(name) {                         /* metin | null (dosya yok) | undefined (okunamadı) */
  if (name in cache) return cache[name];
  try {
    const r = await fetch(BASE + name, { cache: "no-cache" });
    cache[name] = r.ok ? Site.parseFront(await r.text()).body : (r.status === 404 ? null : undefined);
  } catch (e) { cache[name] = undefined; }
  return cache[name];
}

let run = 0;
async function render() {
  const my = ++run, box = $("#vbody");
  let txt = Site.L === "en" ? await get(FILE.en) : null;      /* İngilizce dosya yoksa Türkçesi gösterilir */
  if (txt == null) txt = await get(FILE.tr);
  if (my !== run) return;
  if (txt == null) { box.innerHTML = '<p class="none">' + esc(pick(ERR)) + "</p>"; return; }
  Site.renderMd(box, txt, BASE);

  const h1 = $("h1", box);
  if (h1) {
    document.title = h1.textContent + " · " + (Site.config.name || "alemSecurity");
    const nx = h1.nextElementSibling;
    if (nx && nx.tagName === "P") nx.classList.add("lead");           /* başlığın altındaki ilk paragraf = giriş cümlesi */
  }

  /* "- **Başlık.** açıklama" maddeleri kart olur (hepsi kalın başlıkla başlıyorsa) */
  $$("ul", box).forEach(ul => {
    const lis = Array.from(ul.children), inner = li => (li.children.length === 1 && li.firstElementChild.tagName === "P") ? li.firstElementChild : li;
    if (!lis.length || !lis.every(li => { const n = inner(li); return n.firstChild && n.firstChild.tagName === "STRONG"; })) return;
    const grid = document.createElement("div");
    grid.className = "pr";
    lis.forEach((li, i) => {
      const n = inner(li).cloneNode(true), st = n.firstChild;
      const card = document.createElement("div"), no = document.createElement("span"), h = document.createElement("h3");
      card.className = "pc"; no.className = "pn"; no.textContent = String(i + 1).padStart(2, "0");
      h.innerHTML = st.innerHTML.replace(/[.:]\s*$/, "");
      n.removeChild(st);
      if (n.firstChild && n.firstChild.nodeType === 3) n.firstChild.textContent = n.firstChild.textContent.replace(/^[\s—–:.\-·]+/, "");
      card.append(no, h);
      if (n.textContent.trim()) { const p = document.createElement("p"); p.innerHTML = n.innerHTML; card.appendChild(p); }
      grid.appendChild(card);
    });
    ul.replaceWith(grid);
  });

  /* alıntının son satırı "— kaynak" ise küçük yazılır */
  $$("blockquote", box).forEach(q => {
    const l = q.lastElementChild;
    if (l && l.tagName === "P" && /^\s*[—–]/.test(l.textContent)) l.classList.add("cite");
  });
}

let first = true;
Site.onLang(() => { const p = render(); if (first) { first = false; Site.hold(p); } });   /* ilk metin gelmeden sayfa açılmasın */
Site.start();
})();
