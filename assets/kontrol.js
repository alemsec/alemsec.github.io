/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · BU LİNK GÜVENLİ Mİ?  (kontrol.html)
   1) USOM / Siber Güvenlik Başkanlığı listesinde var mı? (API yalnızca Türkiye'den açılır; tarayıcı doğrudan sorar)
   2) Oltalama belirtileri: taklit edilen marka, ücretsiz alt alan adı/tünel, harf oyunu, Türkçe karakterli ad, ucuz uzantı…
   Linke HİÇ bağlanılmaz; sorgu hiçbir yere kaydedilmez.
   ═══════════════════════════════════════════════════════════════════ */
import { classify, host as hostOf, FREE } from "./radar-sinif.mjs";
const { $, esc, T } = Site;
const API = "https://siberguvenlik.gov.tr/api/";

/* Markaların resmî alan adları (yalnızca emin olunanlar). Marka adı geçip bunlardan biri DEĞİLSE taklit sayılır. */
const OFFICIAL = {
  "A101": ["a101.com.tr"], "BİM": ["bim.com.tr"], "ŞOK": ["sokmarket.com.tr"], "Migros": ["migros.com.tr"],
  "Ziraat Bankası": ["ziraatbank.com.tr"], "Garanti BBVA": ["garantibbva.com.tr"], "Akbank": ["akbank.com"], "İş Bankası": ["isbank.com.tr"],
  "Yapı Kredi": ["yapikredi.com.tr"], "Halkbank": ["halkbank.com.tr"], "VakıfBank": ["vakifbank.com.tr"], "QNB": ["qnb.com.tr"], "DenizBank": ["denizbank.com"],
  "Enpara": ["enpara.com"], "TEB": ["teb.com.tr", "cepteteb.com.tr"], "Kuveyt Türk": ["kuveytturk.com.tr"], "HSBC": ["hsbc.com.tr"], "Papara": ["papara.com"],
  "PTT": ["ptt.gov.tr"], "Yurtiçi Kargo": ["yurticikargo.com"], "Aras Kargo": ["araskargo.com.tr"], "MNG Kargo": ["mngkargo.com.tr"], "Sürat Kargo": ["suratkargo.com.tr"],
  "e-Devlet": ["turkiye.gov.tr"], "SGK": ["sgk.gov.tr"], "MHRS (randevu)": ["mhrs.gov.tr"], "e-Nabız": ["enabiz.gov.tr"], "TÜVTÜRK": ["tuvturk.com.tr"],
  "UYAP / e-Dava": ["uyap.gov.tr"], "GİB": ["gib.gov.tr"], "ASELSAN": ["aselsan.com", "aselsan.com.tr"], "Tüpraş": ["tupras.com.tr"], "Türkiye Varlık Fonu": ["tvf.com.tr"],
  "Trendyol": ["trendyol.com"], "Hepsiburada": ["hepsiburada.com"], "n11": ["n11.com"], "Sahibinden": ["sahibinden.com"], "Temu": ["temu.com"],
  "Amazon": ["amazon.com.tr", "amazon.com"], "Arzum": ["arzum.com.tr"], "Getir": ["getir.com"], "Turkcell": ["turkcell.com.tr"], "Vodafone": ["vodafone.com.tr"],
  "Türk Telekom": ["turktelekom.com.tr"], "Instagram": ["instagram.com"], "WhatsApp": ["whatsapp.com"], "Facebook": ["facebook.com"], "Telegram": ["telegram.org", "t.me"],
  "TikTok": ["tiktok.com"], "Microsoft": ["microsoft.com", "live.com", "office.com", "microsoftonline.com"], "Roblox": ["roblox.com"],
  "Binance": ["binance.com", "binance.tr"], "BtcTurk": ["btcturk.com"], "Paribu": ["paribu.com"]
};
const ALL_OFF = Object.entries(OFFICIAL).flatMap(([b, ds]) => ds.map(d => [d, b]));
const SHORT = /^(bit\.ly|t\.ly|tinyurl\.com|cutt\.ly|is\.gd|s\.id|rb\.gy|shorturl\.at|ow\.ly|buff\.ly|t\.co|goo\.gl|tiny\.cc|rebrand\.ly|bl\.ink|lnkd\.in|v\.gd|qr\.ae|kisalt\.com|kisa\.link)$/;
const CHEAP = /\.(sbs|cfd|click|top|xyz|online|live|shop|store|site|lol|cyou|icu|buzz|rest|bond|cam|monster|help|work|fun|space|pro|world|casa|best|mobile|gifts|link|cloud|info)$/;
const under = (h, d) => h === d || h.endsWith("." + d);

/* yapıştırılan metinden ilk link/alan adını çıkar (SMS metninin tamamı yapıştırılabilir) */
function parse(raw) {
  const s = String(raw || "").trim(); if (!s) return null;
  const m = s.match(/(?:https?:\/\/|hxxps?:\/\/|www\.)[^\s<>"']+|[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s<>"']*)?/i); if (!m) return null;
  let u = m[0].replace(/^hxxp/i, "http").replace(/[),.;!?]+$/, "");
  const at = /^(?:https?:\/\/)?[^\/?#]*@/i.test(u);
  if (at) u = u.replace(/^(https?:\/\/)?[^\/?#]*@/i, "$1");   /* kullanıcı@ hilesi: @ öncesi göstermelik, asıl adres sonrası */
  const h = hostOf(u), ip = /^(?:https?:\/\/)?(\d{1,3}\.){3}\d{1,3}(?:[:\/]|$)/.test(u);
  const ipH = ip ? u.replace(/^https?:\/\//, "").split(/[:\/]/)[0] : "";
  if (!h && !ipH) return null;
  return { raw: u, host: h || ipH, ip, at, http: /^http:\/\//i.test(u) };
}

/* USOM: alan adı ve üst alan adları (a.b.ornek.com → b.ornek.com → ornek.com), ayrıca tam link; eşleşme tarayıcıda sıkı kontrol edilir */
async function usom(p) {
  const parts = p.host.split("."), qs = new Set([p.host]);
  if (!p.ip) for (let i = 1; i < parts.length - 1 && qs.size < 4; i++) { const d = parts.slice(i).join("."); if (!/^(com|net|org|gov|edu|gen|web|bel|k12|av|bbs|info|biz|name|tv)\.tr$/.test(d) && !FREE.test(d) && d.split(".").length >= 2) qs.add(d); }   /* ücretsiz servisin kendisi sorulmaz */
  if (p.raw.includes("/")) qs.add(p.raw.replace(/^https?:\/\//, "").slice(0, 300));
  const ask = q => { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
    return fetch(API + "address/index?url=" + encodeURIComponent(q), { signal: c.signal, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).finally(() => clearTimeout(t)); };
  const res = await Promise.allSettled([...qs].map(ask));
  if (res.every(r => r.status === "rejected")) return { reach: false };
  const hits = [];
  res.forEach(r => { if (r.status !== "fulfilled") return; ((r.value && r.value.models) || []).forEach(m => {
    const u = String(m.url || "").toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, ""), full = p.raw.toLowerCase().replace(/^https?:\/\//, "");
    if (u && (under(p.host, u) || (m.type === "url" && full.startsWith(u)))) hits.push(m); }); });
  return { reach: true, hits };
}
let NAMES = null;
async function names() {
  if (NAMES) return NAMES; NAMES = { desc: {} };
  try { const j = await fetch(API + "address-description/index", { credentials: "omit", referrerPolicy: "no-referrer" }).then(r => r.json());
    (j.models || []).forEach(x => { NAMES.desc[x.id] = { tr: x.tr_title, en: x.en_title || x.tr_title }; }); } catch {}
  return NAMES;
}

/* belirtiler: [ağırlık, metin anahtarı, değişkenler] */
function signs(p) {
  const c = p.ip ? null : classify(p.host), out = [], h = p.host;
  const off = ALL_OFF.find(([d]) => under(h, d));
  if (off) return { off: off[1], out, c };
  if (p.at) out.push([3, "lk.s.at"]);
  if (p.ip) out.push([2, "lk.s.ip"]);
  if (SHORT.test(h)) out.push([1, "lk.s.short"]);
  if (c) {
    const fake = c.br.filter(b => OFFICIAL[b]);
    if (c.br.length) out.push([3, "lk.s.brand", { b: c.br.join(", "), o: fake.length ? fake.map(b => OFFICIAL[b][0]).join(", ") : "" }]);
    if (c.free) out.push([2, "lk.s.free"]);
    if (c.trick) out.push([2, "lk.s.trick"]);
    if (c.puny) out.push([c.br.length ? 2 : 1, "lk.s.puny"]);
    if (!c.br.length && c.th !== "diger" && c.th !== "rastgele") out.push([1, "lk.s.theme", { t: T("tw.rd.th." + c.th) }]);
    if (c.th === "rastgele") out.push([1, "lk.s.rand"]);
    if (CHEAP.test(h)) out.push([1, "lk.s.tld", { t: c.tld }]);
    if ((h.match(/-/g) || []).length >= 3) out.push([1, "lk.s.dash"]);
    if (h.split(".").length >= 5) out.push([1, "lk.s.deep"]);
  }
  if (p.http) out.push([1, "lk.s.http"]);
  return { off: null, out, c };
}
const fill = (k, v) => Object.entries(v || {}).reduce((s, [a, b]) => s.split("{" + a + "}").join(b), T(k));

let busy = false, last = null;
async function run(raw) {
  const box = $("#lkr"), p = parse(raw);
  if (!p) { box.innerHTML = '<p class="lk-msg">' + esc(T("lk.bad")) + "</p>"; return; }
  if (busy) return; busy = true; last = raw;
  box.innerHTML = '<div class="lk-card wait"><p>' + esc(T("lk.wait")) + "</p></div>";
  const [u, nm] = await Promise.all([usom(p).catch(() => ({ reach: false })), names()]);
  const s = signs(p), score = s.out.reduce((a, x) => a + x[0], 0), hit = u.reach && u.hits.length ? u.hits[0] : null;
  const lv = hit ? "bad" : s.off ? "ok" : score >= 3 ? "warn" : "none";
  const cat = hit && (nm.desc[hit.desc] ? nm.desc[hit.desc][Site.L === "en" ? "en" : "tr"] : hit.desc);
  let h = '<div class="lk-card ' + lv + '"><p class="lk-h"><b>' + esc(T("lk.v." + lv)) + "</b></p>";
  h += '<p class="lk-host"><code>' + esc(p.host) + "</code></p>";
  if (hit) h += "<p>" + esc(fill("lk.usom.hit", { d: String(hit.date || "").slice(0, 10), c: cat || "?" })) + "</p>";
  else if (u.reach) h += "<p>" + esc(T(s.off ? "lk.usom.none.ok" : "lk.usom.none")) + "</p>";
  else h += '<p class="lk-mute">' + esc(T("lk.usom.noreach")) + "</p>";
  if (s.off) h += "<p>" + esc(fill("lk.off", { b: s.off })) + "</p>";
  if (s.out.length) h += '<p class="lk-l">' + esc(T("lk.signs")) + "</p><ul>" + s.out.sort((a, b) => b[0] - a[0]).map(([w, k, v]) => '<li class="w' + Math.min(w, 3) + '">' + esc(fill(k, v)) + (k === "lk.s.brand" && v.o ? " " + esc(fill("lk.s.brand.o", v)) : "") + "</li>").join("") + "</ul>";
  else if (!s.off && !hit) h += '<p class="lk-mute">' + esc(T("lk.nosigns")) + "</p>";
  h += '<p class="lk-tip">' + esc(T(lv === "ok" ? "lk.tip.ok" : lv === "none" ? "lk.tip.none" : "lk.tip.bad")) + "</p>";
  h += shareBox(lv, p.host, s.off) + "</div>";
  box.innerHTML = h; busy = false;
}

/* ── uyarıyı paylaş: WhatsApp / telefonun paylaş menüsü / kopyala ──
   Adres "nokta" yerine [.] ile yazılır ki mesajda tıklanabilir link olmasın. */
const SITE_URL = "https://alemsec.github.io/kontrol";
const defang = h => h.replace(/\./g, "[.]");
let shareText = "";
function shareBox(lv, h, off) {
  shareText = fill("lk.sh." + lv, { h: defang(h), b: off || "" }) + "\n\n" + T("lk.sh.tail") + " " + SITE_URL;
  return '<div class="lk-sh">' + (lv === "bad" || lv === "warn" ? '<p class="lk-l">' + esc(T("lk.sh.lead")) + "</p>" : "") +
    '<a class="btn fill" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(shareText) + '">' + esc(T("lk.sh.wa")) + "</a>" +
    (navigator.share ? '<button type="button" class="btn line" data-sh="share">' + esc(T("lk.sh.share")) + "</button>" : "") +
    '<button type="button" class="btn line" data-sh="copy">' + esc(T("lk.sh.copy")) + "</button></div>";
}
$("#lkr").addEventListener("click", async e => {
  const b = e.target.closest("[data-sh]"); if (!b) return;
  if (b.dataset.sh === "share") { try { await navigator.share({ text: shareText }); } catch (_) {} return; }
  try { await navigator.clipboard.writeText(shareText); b.textContent = "✓ " + T("lk.sh.copied"); setTimeout(() => { b.textContent = T("lk.sh.copy"); }, 1800); } catch (_) {}
});

/* ── telefondan "Paylaş → alemSec" ile ya da kontrol?u=… ile gelen link ──
   Link hemen kontrol edilir, sonra adres çubuğundan silinir (sayaca da, geçmişe de gitmesin). */
(function incoming() {
  let q; try { q = new URLSearchParams(location.search); } catch (_) { return; }
  const raw = ["u", "url", "text", "title"].map(k => q.get(k) || "").filter(Boolean).join(" ").trim();
  if (location.search) try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (_) {}
  if (!raw) return;
  $("#lkq").value = raw.slice(0, 2000);
  run(raw);
})();

/* ── "ana ekrana ekle" ipucu: paylaş menüsüne girebilmek için site telefona eklenmeli (Android / Chrome) ── */
let installEv = null;
function appTip() {
  const el = $("#lkapp"); if (!el) return;
  const standalone = matchMedia("(display-mode: standalone)").matches;
  const mobile = matchMedia("(pointer:coarse)").matches && !/iPhone|iPad|iPod/.test(navigator.userAgent);
  if (standalone || !mobile) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = "<p>" + esc(T("lk.app")) + "</p>" + (installEv ? '<button type="button" class="btn line" id="lkinst">' + esc(T("lk.app.btn")) + "</button>" : "");
  const bt = $("#lkinst"); if (bt) bt.onclick = async () => { const ev = installEv; installEv = null; ev.prompt(); try { await ev.userChoice; } catch (_) {} appTip(); };
}
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEv = e; appTip(); });
addEventListener("appinstalled", () => { installEv = null; appTip(); });
appTip();
$("#lkf").addEventListener("submit", e => { e.preventDefault(); run($("#lkq").value); });
function how() { const el = $("#lkhow"); if (el) el.innerHTML = T("lk.how.p").split("\n").map(x => "<p>" + esc(x) + "</p>").join(""); }
Site.onLang(() => { how(); appTip(); if (last) run(last); });
Site.start();
