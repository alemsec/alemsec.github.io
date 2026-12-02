#!/usr/bin/env node
/* Haftalık trafik özeti → Telegram
   ─────────────────────────────────────────────────────────────
   Umami Cloud'dan son 7 günün sayılarını çeker, bir önceki haftayla karşılaştırır, Telegram botuyla yollar.
   Actions'ta (veri.yml):  node tools/trafik.mjs out prev
   Website ID: data/config.js → SAYAC.
   Umami'ye erişim (biri yeter):
     UMAMI_SHARE_URL  ücretsiz planda: Umami → Websites → siten → Edit → Share URL'i aç, adresi buraya (gizli anahtar olarak)
     UMAMI_API_KEY    Pro planda: Settings → API keys
   Telegram: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID. Eksik varsa sessizce atlar. */
import fs from "node:fs";
import path from "node:path";

const [outDir, prevDir] = process.argv.slice(2);
const CFG = fs.readFileSync("data/config.js", "utf8");
const SITE = (CFG.match(/^\s*SAYAC:\s*"([^"]*)"/m) || [])[1] || "";
const KEY = process.env.UMAMI_API_KEY;
const SHARE = process.env.UMAMI_SHARE_URL;
let API = (process.env.UMAMI_API || "https://api.umami.is/v1").replace(/\/$/, "");
let AUTH = KEY ? { "x-umami-api-key": KEY } : {};
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_ID;
const HAFTA = 6.5 * 24 * 3600e3;
const DOSYA = "trafik-durum.json";

const readJSON = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const prev = prevDir ? readJSON(path.join(prevDir, DOSYA)) : null;
const zorla = ["true", "1"].includes(process.env.LINK_ZORLA || "");
fs.mkdirSync(outDir || ".", { recursive: true });
const sakla = (o) => outDir && fs.writeFileSync(path.join(outDir, DOSYA), JSON.stringify(o));

if (!SITE || !(KEY || SHARE) || !TOKEN || !CHAT) {
  if (prev) sakla(prev);
  console.log("Trafik özeti: SAYAC (config.js) / UMAMI_SHARE_URL ya da UMAMI_API_KEY / TELEGRAM_* eksik, atlandı.");
  process.exit(0);
}
if (prev && !zorla && Date.now() - Date.parse(prev.son) < HAFTA) {
  sakla(prev);
  console.log("Trafik özeti: bu hafta gönderilmiş, atlandı.");
  process.exit(0);
}

const simdi = Date.now();
const bas = simdi - 7 * 864e5, oncekiBas = simdi - 14 * 864e5;
async function api(p, q) {
  const r = await fetch(`${API}/websites/${SITE}/${p}?` + new URLSearchParams(q), { headers: { Accept: "application/json", ...AUTH }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw Object.assign(new Error(p + " → " + r.status), { status: r.status });
  return r.json();
}
const val = (x) => (x && typeof x === "object" ? x.value : x) || 0;
/* Umami sürümüne göre sayfa yolu "path" ya da "url" adıyla istenir */
async function metric(types, q) { for (const t of types) { try { const j = await api("metrics", { ...q, type: t, limit: 8 }); if (Array.isArray(j)) return j; } catch (e) { if (e.status === 401 || e.status === 403) throw e; } } return []; }

/* paylaşım linki: /share/KOD → aynı yerdeki /api/share/KOD salt-okunur bir anahtar verir (paylaşım sayfası da böyle çalışır) */
async function shareLogin() {
  const m = String(SHARE).match(/^(https?:\/\/[^?#]*?)\/share\/([^/?#]+)/);
  if (!m) throw Object.assign(new Error("UMAMI_SHARE_URL bir paylaşım linki değil (…/share/… içermeli)"), { status: 400 });
  API = m[1] + "/api";
  const r = await fetch(`${API}/share/${m[2]}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw Object.assign(new Error("paylaşım linki açılmadı → " + r.status), { status: r.status });
  const j = await r.json();
  if (!j.token) throw new Error("paylaşım linkinden anahtar alınamadı");
  AUTH = { "x-umami-share-token": j.token };
}

let metin;
try {
  if (!KEY) await shareLogin();
  const bu = { startAt: bas, endAt: simdi }, once = { startAt: oncekiBas, endAt: bas };
  const [st, stOnce, sayfa, ref, ulke, olay, gun] = await Promise.all([
    api("stats", bu), api("stats", once),
    metric(["path", "url"], bu), metric(["referrer"], bu), metric(["country"], bu), metric(["event"], bu),
    api("pageviews", { ...bu, unit: "day", timezone: "Europe/Istanbul" }).catch(() => null),
  ]);
  const n = val(st.visitors), nOnce = val(stOnce.visitors), pv = val(st.pageviews);
  const fark = nOnce ? Math.round(((n - nOnce) / nOnce) * 100) : null;
  const gunluk = ((gun && (gun.sessions || gun.pageviews)) || []).map((x) => x.y);
  const tarih = new Date(simdi).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
  const ad = (p) => (!p || p === "/" ? "Ana sayfa" : p.replace(/^\//, "").replace(/\.html$/, ""));
  const ulkeAd = (c) => { try { return new Intl.DisplayNames(["tr"], { type: "region" }).of(c) || c; } catch { return c; } };
  const dis = olay.filter((e) => String(e.x).startsWith("dis:"));

  const s = [
    `📈 alemSecurity haftalık trafik, ${tarih}`,
    `Son 7 gün: ${n} ziyaretçi, ${pv} sayfa görüntüleme` + (fark === null ? "" : ` (önceki hafta ${nOnce} ziyaretçi, ${fark >= 0 ? "+" : ""}${fark}%)`),
  ];
  if (gunluk.length) s.push("Günlük: " + gunluk.join(" · "));
  if (sayfa.length) s.push("", "📄 En çok bakılan sayfalar", ...sayfa.slice(0, 6).map((h) => `• ${ad(h.x)}: ${h.y}`));
  if (ref.length) s.push("", "🔗 Nereden geldiler", ...ref.slice(0, 6).map((r) => `• ${r.x || "doğrudan"}: ${r.y}`));
  if (ulke.length) s.push("", "🌍 Ülkeler", ...ulke.slice(0, 6).map((r) => `• ${ulkeAd(r.x)}: ${r.y}`));
  if (dis.length) s.push("", "🚪 Siteden en çok tıklanan dış linkler", ...dis.slice(0, 8).map((h) => `• ${String(h.x).slice(4)}: ${h.y}`));
  s.push("", "Panel: cloud.umami.is");
  metin = s.join("\n");
} catch (e) {
  metin = e.status === 401 || e.status === 403
    ? "📈 Trafik özeti alınamadı: Umami erişimi kabul edilmedi (" + e.status + "). " + (KEY ? "API anahtarını kontrol et." : "Paylaşım linki (UMAMI_SHARE_URL) açık mı, doğru mu kontrol et.")
    : `📈 Trafik özeti alınamadı: ${e.message}.`;
}
console.log(metin);

const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ chat_id: CHAT, text: metin.slice(0, 4000), disable_web_page_preview: true }),
});
if (!r.ok) { const j = await r.json().catch(() => ({})); console.log("Telegram mesajı gitmedi:", r.status, j.description || ""); if (prev) sakla(prev); }
else sakla({ son: new Date(simdi).toISOString() });
