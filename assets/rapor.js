/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · TÜRKİYE OLTALAMA RAPORU  (rapor.html)
   Veri: veri dalındaki radar.json → months (tools/radar.mjs her gün yazar).
   Adres, alan adı ya da link gösterilmez; yalnızca sayılar.
   Bir ayı paylaşmak için adresin sonuna #2026-12 gibi ay eklenir.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
const { $, esc, T } = Site;
let RD = null, MONTHS = [], sel = null;

const loc = () => Site.L === "en" ? "en-US" : "tr-TR";
const fmt = n => Number(n || 0).toLocaleString(loc());
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const fill = (k, v) => Object.entries(v || {}).reduce((s, [a, b]) => s.split("{" + a + "}").join(b), T(k));
const monthName = m => { const [y, mo] = m.split("-").map(Number); return new Date(y, mo - 1, 15).toLocaleDateString(loc(), { month: "long", year: "numeric" }); };
const daysIn = m => { const [y, mo] = m.split("-").map(Number); return new Date(y, mo, 0).getDate(); };
const top = (o, k, skip) => Object.entries(o || {}).filter(([x]) => !(skip || []).includes(x)).sort((a, b) => b[1] - a[1]).slice(0, k);
const thName = k => { const t = T("tw.rd.th." + k); return t === "tw.rd.th." + k ? k : t; };

/* radar.json'da months yoksa (eski veri) günlerden hesapla */
function monthsOf(d) {
  if (d.months && d.months.length) return d.months;
  const by = {};
  for (const x of d.days || []) {
    const m = x.d.slice(0, 7), o = by[m] || (by[m] = { m, g: 0 });
    o.g++;
    for (const [k, v] of Object.entries(x)) {
      if (k === "d") continue;
      if (typeof v === "number") o[k] = (o[k] || 0) + v;
      else if (v && typeof v === "object") { o[k] = o[k] || {}; for (const [a, b] of Object.entries(v)) o[k][a] = (o[k][a] || 0) + b; }
    }
  }
  return Object.values(by).sort((a, b) => a.m < b.m ? -1 : 1);
}

function bars(arr, lab, total) {
  const mx = Math.max(1, ...arr.map(x => x[1]));
  return '<div class="rp-bars">' + arr.map(([k, n]) =>
    '<div class="rp-bar"><span>' + esc(lab ? lab(k) : k) + '</span><i style="width:' + (n / mx * 100).toFixed(1) + '%"></i><b>' + fmt(n) +
    (total ? '<small>' + pct(n, total) + "%</small>" : "") + "</b></div>").join("") + "</div>";
}

function tabs() {
  $("#rpm").innerHTML = MONTHS.length > 1 ? MONTHS.slice().reverse().map(o =>
    '<button type="button" role="tab" data-m="' + o.m + '" aria-selected="' + (o.m === sel) + '">' + esc(monthName(o.m)) + "</button>").join("") : "";
}

function draw() {
  const box = $("#rpb");
  if (!RD) { box.innerHTML = '<p class="rp-mute">' + esc(T("rp.none")) + "</p>"; return; }
  const i = MONTHS.findIndex(o => o.m === sel), M = MONTHS[i], P = MONTHS[i - 1];
  if (!M) { box.innerHTML = '<p class="rp-mute">' + esc(T("rp.none")) + "</p>"; return; }
  const cur = RD.listDate && RD.listDate.startsWith(M.m), g = M.g || 1, n = M.n || 0, avg = n / g;
  let h = '<div class="rp-head"><p class="rp-mo">' + esc(monthName(M.m)) + "</p>" +
    '<p class="rp-n"><b>' + fmt(n) + "</b> " + esc(T("rp.new")) + "</p>";
  const notes = [];
  if (cur && g < daysIn(M.m)) notes.push(fill("rp.ongoing", { g }));
  else if (g < daysIn(M.m)) notes.push(fill("rp.partial", { g, t: daysIn(M.m) }));
  if (P && P.n && (P.g || 0) >= 7 && g >= 3) {
    const pa = P.n / (P.g || 1), ch = Math.round((avg - pa) / pa * 100);
    notes.push(fill(ch >= 0 ? "rp.up" : "rp.down", { a: fmt(Math.round(avg)), x: Math.abs(ch), p: monthName(P.m) }));
  } else notes.push(fill("rp.avg", { a: fmt(Math.round(avg)) }));
  h += '<p class="rp-sub">' + notes.map(esc).join(" ") + "</p></div>";

  /* temalar: önce anlamlı olanlar, "sınıflanamadı" ve "rastgele ad" en sonda */
  const SKIP = ["diger", "rastgele"];
  const br = top(M.br, 10), th = top(M.th, 10, SKIP).concat(top(M.th, 99).filter(x => SKIP.includes(x[0]))), thMain = top(M.th, 1, ["diger", "rastgele"])[0];
  /* özet cümle */
  const s = [];
  if (br[0]) s.push(fill(br[1] ? (br[2] ? "rp.s.br3" : "rp.s.br2") : "rp.s.br1", { a: br[0][0], n: fmt(br[0][1]), b: br[1] ? br[1][0] : "", c: br[2] ? br[2][0] : "" }));
  if (thMain) s.push(fill("rp.s.th", { t: thName(thMain[0]), p: pct(thMain[1], n) }));
  if (M.free) s.push(fill("rp.s.free", { p: pct(M.free, n) }));
  if (s.length) h += '<p class="rp-sum">' + esc(s.join(" ")) + "</p>";
  if (g < 3) h += '<p class="rp-mute">' + esc(T("rp.thin")) + "</p>";

  h += '<div class="rp-grid">';
  if (br.length) h += '<div><h3>' + esc(T("rp.brands")) + "</h3>" + bars(br) + "</div>";
  if (th.length) h += '<div><h3>' + esc(T("rp.themes")) + "</h3>" + bars(th, thName, n) + "</div>";
  h += "</div>";

  const tl = top(M.tld, 6);
  h += '<div class="rp-facts">' +
    '<div><b>' + pct(M.free || 0, n) + '%</b><span>' + esc(T("rp.f.free")) + "</span></div>" +
    '<div><b>' + fmt(M.trick || 0) + '</b><span>' + esc(T("rp.f.trick")) + "</span></div>" +
    '<div><b>' + fmt(M.tr || 0) + '</b><span>' + esc(T("rp.f.tr")) + "</span></div>" +
    (tl.length ? '<div><b>' + esc(tl.slice(0, 3).map(x => x[0]).join(" ")) + '</b><span>' + esc(T("rp.f.tld")) + "</span></div>" : "") +
    "</div>";

  h += '<div class="rp-cta"><p>' + esc(T("rp.cta")) + '</p><a class="btn fill" href="kontrol">' + esc(T("rp.cta.btn")) + '</a><a class="btn line" href="tehdit">' + esc(T("rp.radar")) + "</a></div>";
  h += '<p class="rp-src">' + esc(fill("rp.src", { d: RD.listDate ? new Date(RD.listDate + "T12:00:00").toLocaleDateString(loc(), { day: "numeric", month: "long", year: "numeric" }) : "?" })) + "</p>";
  box.innerHTML = h;
  document.title = T("rp.t") + ": " + monthName(M.m) + " · alemSecurity";
}

function pick(m, push) {
  if (!MONTHS.some(o => o.m === m)) m = MONTHS.length ? MONTHS[MONTHS.length - 1].m : null;
  sel = m; tabs(); draw();
  if (push && m) try { history.replaceState(null, "", "#" + m); } catch (_) {}
}

$("#rpm").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) pick(b.dataset.m, true); });
addEventListener("hashchange", () => pick(location.hash.slice(1), false));
Site.onLang(() => { tabs(); draw(); });
Site.data("radar.json").then(d => {
  RD = d && d.days ? d : null;
  MONTHS = RD ? monthsOf(RD).filter(o => o.n) : [];
  pick(location.hash.slice(1), false);
});
Site.start();
})();
