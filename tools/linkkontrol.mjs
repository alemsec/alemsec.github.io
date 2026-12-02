#!/usr/bin/env node
/* Ölü link kontrolü + Telegram bildirimi
   ─────────────────────────────────────────────────────────────
   data/links.js içindeki her adresi dener; ölü ve şüpheli olanları Telegram botuyla sana yollar.

   Actions'ta (veri.yml):  node tools/linkkontrol.mjs out prev
     · Haftada bir çalışır (son kontrol prev/link-durum.json içinde). Elle zorlamak için:
       Actions → "Canlı veri" → Run workflow → "Link kontrolünü şimdi yap" kutusunu işaretle.
     · TELEGRAM_BOT_TOKEN ve TELEGRAM_CHAT_ID gizli anahtarları yoksa mesaj atmaz, sadece raporu yazar.
   Kendi bilgisayarında:   node tools/linkkontrol.mjs
     · Her zaman çalışır, sonucu link-raporu.txt dosyasına yazar (Telegram'a atmaz).

   Sınıflar
     ölü      404 / 410, alan adı yok, Telegram kanalı/kullanıcısı silinmiş
     şüpheli  zaman aşımı, 5xx, sertifika ya da bağlantı hatası (iki denemede de)
     engel    401 / 403 / 429: site botları engelliyor olabilir, ölü demek değil
     x.com adresleri giriş istediği için denenmez. */
import fs from "node:fs";
import path from "node:path";

const [outDir, prevDir] = process.argv.slice(2);
const CI = !!outDir;
const HAFTA = 6.5 * 24 * 3600e3;          // cron her saat tutmadığı için 7 yerine 6,5 gün
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

/* ── önceki durum: bu hafta zaten bakıldıysa dokunma ── */
const readJSON = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const prev = prevDir ? readJSON(path.join(prevDir, "link-durum.json")) : null;
const zorla = process.env.LINK_ZORLA === "true" || process.env.LINK_ZORLA === "1";
if (CI) fs.mkdirSync(outDir, { recursive: true });
if (CI && prev && !zorla && Date.now() - Date.parse(prev.son) < HAFTA) {
  fs.writeFileSync(path.join(outDir, "link-durum.json"), JSON.stringify(prev));
  console.log("Link kontrolü: son kontrol", prev.son, "- bu hafta yapılmış, atlandı.");
  process.exit(0);
}

/* ── linkleri oku ── */
const src = fs.readFileSync("data/links.js", "utf8");
const body = src.split("String.raw`", 2)[1].split("`")[0];
const seen = new Set();
const links = [];
for (const line of body.split("\n")) {
  const s = line.trim();
  if (!s || s.startsWith("#")) continue;
  const f = s.split("|").map((x) => x.trim());
  const url = f[0].startsWith("http") ? f[0] : "https://" + f[0];
  if (seen.has(url)) continue;
  seen.add(url);
  links.push({ url, ad: f[1] || "", kat: (f[4] || "").split(",")[0] });
}

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

/* ── tek link denemesi ── */
async function dene(l, sure) {
  const h = host(l.url);
  const sig = () => AbortSignal.timeout(sure);
  try {
    if (h === "t.me" || h === "telegram.me") {
      // Telegram silinmiş kanal için de 200 döner; sayfada başlık yoksa kanal/kullanıcı yok demektir
      const p = new URL(l.url).pathname.replace(/^\/s\//, "/");
      const r = await fetch("https://t.me" + p, { headers: { "User-Agent": UA }, signal: sig() });
      if (r.status >= 400) return { sinif: r.status === 404 ? "olu" : "supheli", kod: String(r.status) };
      const html = await r.text();
      return /tgme_page_title/.test(html) ? { sinif: "ok" } : { sinif: "olu", kod: "kanal yok" };
    }
    let r = await fetch(l.url, { method: "HEAD", redirect: "follow", headers: { "User-Agent": UA }, signal: sig() });
    if (r.status >= 400) {
      // bazı siteler HEAD'e kızar, GET ile bir daha dene
      r = await fetch(l.url, { method: "GET", redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,*/*" }, signal: sig() });
      r.body?.cancel().catch(() => {});
    }
    const k = r.status;
    if (k < 400) return { sinif: "ok" };
    if ([401, 403, 429, 451, 999].includes(k)) return { sinif: "engel", kod: String(k) };
    if (k === 404 || k === 410) return { sinif: "olu", kod: String(k) };
    return { sinif: "supheli", kod: String(k) };
  } catch (e) {
    const c = e?.cause?.code || e?.name || "hata";
    if (c === "ENOTFOUND") return { sinif: "olu", kod: "alan adı yok" };
    if (c === "TimeoutError" || /TIMEOUT/.test(c)) return { sinif: "supheli", kod: "zaman aşımı" };
    if (/CERT|SSL|TLS/i.test(c)) return { sinif: "supheli", kod: "sertifika" };
    return { sinif: "supheli", kod: c };
  }
}

async function havuz(list, n, fn) {
  const res = new Array(list.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < list.length) { const j = i++; res[j] = await fn(list[j]); }
  }));
  return res;
}

const denenecek = links.filter((l) => !["x.com", "twitter.com"].includes(host(l.url)));
const atlanan = links.length - denenecek.length;
console.log("Link kontrolü:", denenecek.length, "link deneniyor…");
let sonuc = await havuz(denenecek, 24, (l) => dene(l, 12000));

/* ── sorunlulara bir şans daha: geçici hatalar elensin ── */
const tekrar = denenecek.map((l, i) => [l, i]).filter(([, i]) => sonuc[i].sinif === "olu" || sonuc[i].sinif === "supheli");
if (tekrar.length) {
  await new Promise((r) => setTimeout(r, 20000));
  const ikinci = await havuz(tekrar, 8, ([l]) => dene(l, 20000));
  tekrar.forEach(([, i], k) => { sonuc[i] = ikinci[k]; });
}

const grup = { olu: [], supheli: [], engel: [] };
denenecek.forEach((l, i) => { const s = sonuc[i]; if (grup[s.sinif]) grup[s.sinif].push({ ...l, kod: s.kod }); });
const oncekiSorunlu = new Set([...(prev?.olu || []), ...(prev?.supheli || [])]);
const trNot = (l) => (/\.tr$/.test(host(l.url)) && l.kod === "zaman aşımı" ? " (.tr, yurt dışından kapalı olabilir)" : "");

/* ── rapor ── */
const tarih = new Date().toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
const satir = (l) => `• ${l.ad ? l.ad + " - " : ""}${l.url.replace(/^https:\/\//, "")}  [${l.kod}]${trNot(l)}${oncekiSorunlu.size && !oncekiSorunlu.has(l.url) ? "  YENİ" : ""}`;
const parca = [
  `🕸 alemSecurity link kontrolü, ${tarih}`,
  `${denenecek.length} link denendi: ${denenecek.length - grup.olu.length - grup.supheli.length - grup.engel.length} sağlam, ${grup.olu.length} ölü, ${grup.supheli.length} şüpheli, ${grup.engel.length} bot engeli.` +
    (atlanan ? ` ${atlanan} X hesabı giriş istediği için denenmedi.` : ""),
];
if (grup.olu.length) parca.push("", `🔴 Ölü (${grup.olu.length})`, ...grup.olu.map(satir));
if (grup.supheli.length) parca.push("", `🟠 Şüpheli, iki denemede de açılmadı (${grup.supheli.length})`, ...grup.supheli.map(satir));
if (grup.engel.length) parca.push("", `⚪ Bot engeli, büyük ihtimalle sağlam; istersen elle bak (${grup.engel.length})`, ...grup.engel.map(satir));
if (!grup.olu.length && !grup.supheli.length) parca.push("", "Ölü link yok 👌");
// linklerin yarıya yakını birden açılmıyorsa sorun linklerde değil, çalıştığı makinenin internetindedir
const agSorunu = CI && grup.olu.length + grup.supheli.length > denenecek.length * 0.4;
const metin = agSorunu
  ? `${parca[0]}\n⚠️ ${grup.olu.length + grup.supheli.length} / ${denenecek.length} link açılmadı. Bu kadarı ölü olamaz; kontrolün çalıştığı makinede ağ sorunu var, rapor güvenilmez. Gelecek hafta tekrar denenecek, beklemek istemezsen elle çalıştır.`
  : parca.join("\n");
console.log(metin);

if (!CI) {
  fs.writeFileSync("link-raporu.txt", metin + "\n");
  console.log("\n→ link-raporu.txt");
  process.exit(0);
}

const durum = () => fs.writeFileSync(path.join(outDir, "link-durum.json"), JSON.stringify({
  son: new Date().toISOString(),
  olu: agSorunu ? prev?.olu || [] : grup.olu.map((l) => l.url),
  supheli: agSorunu ? prev?.supheli || [] : grup.supheli.map((l) => l.url),
}));
const eskiDurum = () => { if (prev) fs.writeFileSync(path.join(outDir, "link-durum.json"), JSON.stringify(prev)); };

/* ── Telegram ── */
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_ID;
if (!TOKEN || !CHAT) {
  console.log("Telegram ayarlı değil (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID), mesaj atılmadı.");
  durum();
  process.exit(0);
}
// Telegram tek mesajda 4096 karakter alır; satır bölmeden parçala
const mesajlar = [];
let cur = "";
for (const s of metin.split("\n")) {
  if ((cur + "\n" + s).length > 3900) { mesajlar.push(cur); cur = s; } else cur = cur ? cur + "\n" + s : s;
}
if (cur) mesajlar.push(cur);
let gitti = 0;
for (const m of mesajlar) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT, text: m, disable_web_page_preview: true }),
  });
  if (r.ok) { gitti++; continue; }
  const j = await r.json().catch(() => ({}));
  console.log("Telegram mesajı gitmedi:", r.status, j.description || "");
  if (/bot can't send messages to the bot/.test(j.description || "")) console.log("→ TELEGRAM_CHAT_ID botun kendi numarası olmuş; @userinfobot'tan KENDİ numaranı al.");
  if (/chat not found|bot was blocked|initiate conversation/.test(j.description || "")) console.log("→ Telegram'da botunu açıp Başlat'a bas.");
  break;
}
// mesaj gitmediyse kontrol "yapılmamış" sayılır: bir sonraki çalışmada (ayar düzelince) tekrar denenir
if (gitti) durum(); else eskiDurum();
console.log("Telegram:", gitti, "/", mesajlar.length, "mesaj gönderildi.");
