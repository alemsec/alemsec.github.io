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
/* haftalık: 6,5 günde bir.  aylık: ayın ilk günlerinde, biten ayın özeti (bir kez) */
const trAy = (t) => new Date(t + 3 * 36e5).toISOString().slice(0, 7);
const buAy = trAy(Date.now());
const gecenAy = (() => { const [y, m] = buAy.split("-").map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`; })();
const haftalik = zorla || !prev || !prev.son || Date.now() - Date.parse(prev.son) >= HAFTA;
const aylik = prev && prev.son && prev.ay !== gecenAy && trAy(Date.parse(prev.son)) <= gecenAy;   // ilk kurulumda geçmiş ay için rapor yok
if (!haftalik && !aylik) {
  sakla(prev);
  console.log("Trafik özeti: bu hafta gönderilmiş, ay raporu da gönderilmiş; atlandı.");
  process.exit(0);
}

const simdi = Date.now();
async function api(p, q) {
  const r = await fetch(`${API}/websites/${SITE}/${p}?` + new URLSearchParams(q), { headers: { Accept: "application/json", ...AUTH }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) { console.log("umami:", p, "→", r.status, (await r.text().catch(() => "")).slice(0, 160).replace(/ey[\w-]{20,}\.[\w-]+\.[\w-]+/g, "[anahtar]")); throw Object.assign(new Error(p + " → " + r.status), { status: r.status }); }
  return r.json();
}
const val = (x) => (x && typeof x === "object" ? x.value : x) || 0;
/* Umami sürümüne göre sayfa yolu "path" ya da "url" adıyla istenir */
async function metric(types, q) { for (const t of types) { try { const j = await api("metrics", { ...q, type: t, limit: 8 }); if (Array.isArray(j)) return j; } catch (e) { if (e.status === 401 || e.status === 403) throw e; } } return []; }

/* paylaşım linki: /share/KOD → aynı yerdeki /api/share/KOD salt-okunur bir anahtar verir (paylaşım sayfası da böyle çalışır) */
async function shareLogin() {
  let u = String(SHARE).trim().replace(/^["'<]+|["'>]+$/g, "");
  if (!/^https?:\/\//.test(u)) u = "https://" + u.replace(/^\/+/, "");
  const m = u.match(/^(https?:\/\/[^?#]*?)\/(?:share|s)\/([^/?#\s]+)/);
  if (!m) {
    const ne = /\/websites\//.test(u) ? "panel adresi yapıştırılmış, paylaşım linki değil"
      : /^https?:\/\/[^/]+\/?$/.test(u) ? "sadece site adresi var"
      : "içinde /share/ geçmiyor";
    throw Object.assign(new Error("UMAMI_SHARE_URL paylaşım linki değil (" + ne + "). Umami → Websites → siten → Edit → Share URL'i açıp çıkan linki kopyala"), { status: 400 });
  }
  /* bulutta API, linkin kökünde ya da bölge yolunda (/analytics/eu, /analytics/us) olabilir: sırayla dene */
  const kok = m[1].replace(/\/analytics\/(eu|us)$/, "");
  const adaylar = [...new Set([m[1] + "/api", kok + "/analytics/eu/api", kok + "/analytics/us/api", kok + "/api"])];
  let j = null, son = 0;
  for (const a of adaylar) {
    const r = await fetch(`${a}/share/${m[2]}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20000) }).catch(() => null);
    son = r ? r.status : 0;
    console.log("paylaşım:", a.replace(/^https?:\/\/[^/]+/, ""), "→", son || "bağlantı yok");   // kod/anahtar yazılmaz
    if (r && r.ok) { const x = await r.json().catch(() => null); if (x && x.token) { j = x; API = a; break; } }
  }
  if (!j) throw Object.assign(new Error("paylaşım linki açılmadı → " + son), { status: son === 401 || son === 403 ? son : 0 });
  AUTH = { "x-umami-share-token": j.token, "x-umami-share-context": "1" };   // Umami paylaşım sayfası da ikisini birlikte yollar
}

const tarihStr = (t) => new Date(t).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" });
/* İstanbul saatiyle ayın 1'i 00:00 */
const ayBasi = (ym) => Date.parse(ym + "-01T00:00:00+03:00");

async function rapor(baslik, aralik, bu, once, gunBirim) {
  const [st, stOnce, sayfa, ref, ulke, olay, gun] = await Promise.all([
    api("stats", bu), api("stats", once),
    metric(["path", "url"], bu), metric(["referrer"], bu), metric(["country"], bu), metric(["event"], bu),
    api("pageviews", { ...bu, unit: gunBirim, timezone: "Europe/Istanbul" }).catch(() => null),
  ]);
  const n = val(st.visitors), nOnce = val(stOnce.visitors), pv = val(st.pageviews);
  const fark = nOnce ? Math.round(((n - nOnce) / nOnce) * 100) : null;
  const ham = (gun && (gun.sessions || gun.pageviews)) || [], seri = ham.map((x) => x.y);
  const ad = (p) => (!p || p === "/" ? "Ana sayfa" : p.replace(/^\//, "").replace(/\.html$/, ""));
  const ulkeAd = (c) => { try { return new Intl.DisplayNames(["tr"], { type: "region" }).of(c) || c; } catch { return c; } };
  const dis = olay.filter((e) => String(e.x).startsWith("dis:"));
  const s = [
    baslik,
    `${aralik}: ${n} ziyaretçi, ${pv} sayfa görüntüleme` + (fark === null ? "" : ` (öncekinde ${nOnce} ziyaretçi, ${fark >= 0 ? "+" : ""}${fark}%)`),
  ];
  if (seri.length && seri.length <= 8) s.push("Günlük: " + seri.join(" · "));
  else if (seri.length) { const mx = Math.max(...seri); const i = seri.indexOf(mx); const gx = Date.parse(String(ham[i].x).replace(" ", "T")); s.push(`En yoğun gün: ${isNaN(gx) ? i + 1 + ". gün" : tarihStr(gx)}, ${mx} ziyaretçi; günlük ortalama ${Math.round(seri.reduce((a, b) => a + b, 0) / seri.length)}`); }
  if (sayfa.length) s.push("", "📄 En çok bakılan sayfalar", ...sayfa.slice(0, 6).map((h) => `• ${ad(h.x)}: ${h.y}`));
  if (ref.length) s.push("", "🔗 Nereden geldiler", ...ref.slice(0, 6).map((r) => `• ${r.x || "doğrudan"}: ${r.y}`));
  if (ulke.length) s.push("", "🌍 Ülkeler", ...ulke.slice(0, 6).map((r) => `• ${ulkeAd(r.x)}: ${r.y}`));
  if (dis.length) s.push("", "🚪 Siteden en çok tıklanan dış linkler", ...dis.slice(0, 8).map((h) => `• ${String(h.x).slice(4)}: ${h.y}`));
  s.push("", "Panel: cloud.umami.is");
  return s.join("\n");
}

async function gonder(metin) {
  console.log(metin, "\n");
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT, text: metin.slice(0, 4000), disable_web_page_preview: true }),
  });
  if (!r.ok) { const j = await r.json().catch(() => ({})); console.log("Telegram mesajı gitmedi:", r.status, j.description || ""); }
  return r.ok;
}

const durum = { ...(prev || {}) };
try {
  if (!KEY) await shareLogin();
  if (haftalik) {
    const bas = simdi - 7 * 864e5;
    const m = await rapor(`📈 alemSecurity haftalık trafik (${tarihStr(bas)} - ${tarihStr(simdi)})`, "Son 7 gün",
      { startAt: bas, endAt: simdi }, { startAt: simdi - 14 * 864e5, endAt: bas }, "day");
    if (await gonder(m)) durum.son = new Date(simdi).toISOString();
  }
  if (aylik) {
    const b = ayBasi(gecenAy), e = ayBasi(buAy) - 1, ob = ayBasi(trAy(b - 864e5));
    const ayAd = new Date(b + 12 * 36e5).toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
    const m = await rapor(`🗓 alemSecurity aylık trafik: ${ayAd}`, ayAd, { startAt: b, endAt: e }, { startAt: ob, endAt: b - 1 }, "day");
    if (await gonder(m)) durum.ay = gecenAy;
  }
} catch (e) {
  await gonder(e.status === 401 || e.status === 403
    ? "📈 Trafik özeti alınamadı: Umami erişimi kabul edilmedi (" + e.status + "). " + (KEY ? "API anahtarını kontrol et." : "Paylaşım linki (UMAMI_SHARE_URL) açık mı, doğru mu kontrol et.")
    : `📈 Trafik özeti alınamadı: ${e.message}.`);
}
if (!durum.ay) durum.ay = gecenAy;   // ilk kurulum: geçen ay için geriye dönük rapor yok, bir sonraki ay başında gelir
sakla(durum);
