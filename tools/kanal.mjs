#!/usr/bin/env node
/* Haftalık oltalama özeti → senin Telegram KANALINA (herkese açık mesaj)
   ─────────────────────────────────────────────────────────────
   radar.json'daki son 7 günü toplar: kaç yeni zararlı adres, en çok taklit edilen markalar, öne çıkan tuzaklar.
   Adres, alan adı ya da link YAZILMAZ; yalnızca sayılar ve marka adları.
   Actions'ta (veri.yml):  node tools/kanal.mjs out prev
   Gizli anahtarlar: TELEGRAM_BOT_TOKEN ve TELEGRAM_KANAL (@kanaladi ya da -100… numarası).
   Bot kanala YÖNETİCİ olarak eklenmiş olmalı ("Mesaj gönderme" yetkisi yeter). Biri yoksa sessizce atlar. */
import fs from "node:fs";
import path from "node:path";

const [outDir, prevDir] = process.argv.slice(2);
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const KANAL = process.env.TELEGRAM_KANAL;
const DOSYA = "kanal-durum.json";
const HAFTA = 6.5 * 24 * 3600e3;
const readJSON = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const prev = prevDir ? readJSON(path.join(prevDir, DOSYA)) : null;
const zorla = ["true", "1"].includes(process.env.LINK_ZORLA || "");
const sakla = (o) => outDir && fs.writeFileSync(path.join(outDir, DOSYA), JSON.stringify(o));

if (!TOKEN || !KANAL) { if (prev) sakla(prev); console.log("Kanal özeti: TELEGRAM_KANAL / TELEGRAM_BOT_TOKEN yok, atlandı."); process.exit(0); }
if (prev && !zorla && Date.now() - Date.parse(prev.son) < HAFTA) { sakla(prev); console.log("Kanal özeti: bu hafta gönderilmiş, atlandı."); process.exit(0); }

const radar = readJSON(path.join(outDir || ".", "radar.json")) || readJSON(path.join(prevDir || ".", "radar.json"));
const days = (radar && radar.days) || [];
const son = days.slice(-7);
// eski veri (radar bir haftadır güncellenmediyse) yayınlanmaz
if (!son.length || Date.now() - Date.parse(son[son.length - 1].d + "T23:59:59+03:00") > 3 * 864e5) {
  if (prev) sakla(prev);
  console.log("Kanal özeti: radar verisi güncel değil, gönderilmedi.");
  process.exit(0);
}

const topla = (k) => { const o = {}; for (const d of son) for (const [a, b] of Object.entries(d[k] || {})) o[a] = (o[a] || 0) + b; return o; };
const top = (o, k, skip = []) => Object.entries(o).filter(([x]) => !skip.includes(x)).sort((a, b) => b[1] - a[1]).slice(0, k);
const n = son.reduce((a, d) => a + (d.n || 0), 0);
const free = son.reduce((a, d) => a + (d.free || 0), 0);
const br = top(topla("br"), 5), th = top(topla("th"), 3, ["diger", "rastgele"]);
const TH = {
  yatirim: "sahte yatırım (ASELSAN, halka arz, borsa)", yargi: "ceza, borç ve dava (HGS, icra, vergi)", kamu: "e-Devlet ve kamu (SGK, MHRS, e-Nabız)",
  banka: "banka", market: "market indirimi (A101, BİM, Migros)", basvuru: "başvuru ve onay", kargo: "kargo (PTT, Yurtiçi…)",
  arac: "araç kiralama", eticaret: "alışveriş ve sahte mağaza", operator: "operatör ve fatura", sosyal: "sosyal medya hesapları",
  kripto: "kripto", bahis: "bahis", kampanya: "kampanya ve hediye",
};
const thName = (k) => TH[k] || k;
const tarih = (d) => new Date(d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" });

const s = [
  `🎣 Haftalık oltalama özeti (${tarih(son[0].d)} - ${tarih(son[son.length - 1].d)})`,
  "",
  `Siber Güvenlik Başkanlığı (USOM) bu hafta ${n.toLocaleString("tr-TR")} yeni zararlı adresi engelledi.`,
];
if (br.length) s.push("", "En çok taklit edilenler:", ...br.map(([b, c]) => `• ${b}: ${c}`));
if (th.length) s.push("", "Öne çıkan tuzaklar:", ...th.map(([t, c]) => `• ${thName(t)}: ${c}`));
if (n && free) s.push("", `Her 100 sahte siteden ${Math.round((free / n) * 100)} tanesi ücretsiz barındırma servislerinde açılmış.`);
s.push(
  "",
  "SMS, WhatsApp ya da e-postayla gelen linke tıklamadan önce kontrol et:",
  "https://alemsec.github.io/kontrol",
  "",
  "Aylık rapor: https://alemsec.github.io/rapor",
);
const metin = s.join("\n");
console.log(metin);

const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ chat_id: KANAL, text: metin, disable_web_page_preview: true }),
});
if (!r.ok) {
  const j = await r.json().catch(() => ({}));
  console.log("Kanal mesajı gitmedi:", r.status, j.description || "", "(bot kanalda yönetici mi?)");
  if (prev) sakla(prev);
  process.exit(0);
}
sakla({ son: new Date().toISOString() });
console.log("Kanal özeti gönderildi.");
