#!/usr/bin/env node
/* Haftalık trafik özeti → Telegram
   ─────────────────────────────────────────────────────────────
   GoatCounter'dan son 7 günün sayılarını çeker, bir önceki haftayla karşılaştırır, Telegram botuyla yollar.
   Actions'ta (veri.yml):  node tools/trafik.mjs out prev
   Gizli anahtarlar: GOATCOUNTER_TOKEN (GoatCounter → Settings → API, "Read statistics" yetkisi),
                     TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID. Biri yoksa sessizce atlar. */
import fs from "node:fs";
import path from "node:path";

const [outDir, prevDir] = process.argv.slice(2);
const SITE = process.env.GOATCOUNTER_SITE || "alemsec";
const GC = process.env.GOATCOUNTER_TOKEN;
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_ID;
const HAFTA = 6.5 * 24 * 3600e3;
const DOSYA = "trafik-durum.json";

const readJSON = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const prev = prevDir ? readJSON(path.join(prevDir, DOSYA)) : null;
const zorla = ["true", "1"].includes(process.env.LINK_ZORLA || "");
fs.mkdirSync(outDir || ".", { recursive: true });
const sakla = (o) => outDir && fs.writeFileSync(path.join(outDir, DOSYA), JSON.stringify(o));

if (!GC || !TOKEN || !CHAT) {
  if (prev) sakla(prev);
  console.log("Trafik özeti: GOATCOUNTER_TOKEN / TELEGRAM_* eksik, atlandı.");
  process.exit(0);
}
if (prev && !zorla && Date.now() - Date.parse(prev.son) < HAFTA) {
  sakla(prev);
  console.log("Trafik özeti: bu hafta gönderilmiş, atlandı.");
  process.exit(0);
}

const gun = (d) => d.toISOString().slice(0, 10);
const simdi = new Date();
const bas = new Date(simdi - 7 * 864e5), oncekiBas = new Date(simdi - 14 * 864e5);

async function api(p, q) {
  const u = `https://${SITE}.goatcounter.com/api/v0/${p}?` + new URLSearchParams(q);
  const r = await fetch(u, { headers: { Authorization: "Bearer " + GC, "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(p + " → " + r.status);
  return r.json();
}

let metin;
try {
  const bu = { start: gun(bas), end: gun(simdi) };
  const once = { start: gun(oncekiBas), end: gun(bas) };
  const [top, topOnce, hits, refs, yer] = await Promise.all([
    api("stats/total", bu),
    api("stats/total", once),
    api("stats/hits", { ...bu, limit: 40 }),
    api("stats/toprefs", { ...bu, limit: 6 }),
    api("stats/locations", { ...bu, limit: 6 }),
  ]);
  const n = top.total - (top.total_events || 0);
  const nOnce = topOnce.total - (topOnce.total_events || 0);
  const fark = nOnce ? Math.round(((n - nOnce) / nOnce) * 100) : null;
  const sayfa = (hits.hits || []).filter((h) => !h.event).slice(0, 6);
  const dis = (hits.hits || []).filter((h) => h.event && h.path.startsWith("dis/")).slice(0, 8);
  const gunluk = (top.stats || []).map((s) => s.daily || 0);
  const enIyi = (top.stats || []).reduce((a, s) => ((s.daily || 0) > (a?.daily || 0) ? s : a), null);
  const tarih = simdi.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
  const ad = (p) => (p === "/" || p === "" ? "Ana sayfa" : p.replace(/^\//, "").replace(/\.html$/, ""));

  const s = [
    `📈 alemSecurity haftalık trafik, ${tarih}`,
    `Son 7 gün: ${n} ziyaretçi` + (fark === null ? "" : ` (önceki hafta ${nOnce}, ${fark >= 0 ? "+" : ""}${fark}%)`),
  ];
  if (enIyi && enIyi.daily) s.push(`En yoğun gün: ${new Date(enIyi.day).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}, ${enIyi.daily} ziyaretçi`);
  if (gunluk.length) s.push("Günlük: " + gunluk.join(" · "));
  if (sayfa.length) s.push("", "📄 En çok bakılan sayfalar", ...sayfa.map((h) => `• ${ad(h.path)}: ${h.count}`));
  if (refs.stats?.length) s.push("", "🔗 Nereden geldiler", ...refs.stats.map((r) => `• ${r.name || "doğrudan / bilinmiyor"}: ${r.count}`));
  if (yer.stats?.length) s.push("", "🌍 Ülkeler", ...yer.stats.map((r) => `• ${r.name || "?"}: ${r.count}`));
  if (dis.length) s.push("", "🚪 Siteden en çok tıklanan dış linkler", ...dis.map((h) => `• ${h.path.slice(4)}: ${h.count}`));
  s.push("", `Panel: ${SITE}.goatcounter.com`);
  metin = s.join("\n");
} catch (e) {
  metin = `📈 Trafik özeti alınamadı: ${e.message}. GOATCOUNTER_TOKEN'ın "Read statistics" yetkisi var mı bak.`;
}
console.log(metin);

const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ chat_id: CHAT, text: metin.slice(0, 4000), disable_web_page_preview: true }),
});
if (!r.ok) { const j = await r.json().catch(() => ({})); console.log("Telegram mesajı gitmedi:", r.status, j.description || ""); if (prev) sakla(prev); }
else sakla({ son: simdi.toISOString() });
