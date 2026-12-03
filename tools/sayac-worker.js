/* alemSecurity sayaç aracısı: Cloudflare Workers (ücretsiz)
   ─────────────────────────────────────────────────────────────
   Reklam engelleyiciler umami.is adresini engeller. Site sayımı bu adrese yollar, bu kod da Umami'ye iletir.
   Kimseye doğrulama (captcha) göstermez, sayfa açmaz; yalnızca sitenin sayım isteğini iletir.
   Kurulum: Cloudflare → Workers & Pages → Create → "Hello World" worker → Edit code → bu dosyanın tamamını yapıştır → Deploy.
   Sonra çıkan adresi (…workers.dev) data/config.js → SAYAC_HOST satırına yaz.

   CANLI TELEGRAM BİLDİRİMİ (isteğe bağlı): siteye biri girince Telegram'a kısa mesaj.
   Worker → Settings → Variables and Secrets → Add → tür "Secret":
     TELEGRAM_BOT_TOKEN = BotFather'ın verdiği token
     TELEGRAM_CHAT_ID   = @userinfobot'un söylediği numara
   Sadece siteye DIŞARIDAN girişte mesaj gelir (site içinde sayfa değiştirmek mesaj atmaz). Kapatmak için değişkenleri sil.
   Mesajda IP adresi, IP'den tahmin edilen şehir/ülke, operatör, cihaz, sayfa ve nereden gelindiği yazar. IP hiçbir yere kaydedilmez.
   IP satırlarını kapatmak için Text değişkeni ekle:  TELEGRAM_IP = 0
   Site içinde sayfa değiştirenler de mesaj atsın istersen:  TELEGRAM_HEPSI = 1

   TELEGRAM KOMUTLARI (isteğe bağlı): bota /trafik, /bugun, /canli, /linkler, /radar yazınca cevap verir.
   Ek değişkenler (Secret):
     UMAMI_SHARE_URL       GitHub'dakinin aynısı (Umami paylaşım linki)
     TELEGRAM_WEBHOOK_SIR  kendin uydur: uzun, rastgele bir kelime (ör. 30 harf/rakam). Kimseyle paylaşma.
   Sonra tarayıcıda bir kere aç:  https://alemsec-veri.alem-cve.workers.dev/tg-kur?k=<TELEGRAM_WEBHOOK_SIR>
   Bot yalnızca TELEGRAM_CHAT_ID'deki kişiye (sana) cevap verir, başkası yazarsa susar. */
const SITE = "7b260748-3cff-43e0-acfb-72aa2ab285f9";      // Umami Website ID: başka siteler bu aracıyı kullanamaz
const ORIGIN = "https://alemsec.github.io";
const UMAMI = "https://gateway.umami.is/api/send";

export default {
  async fetch(req, env, ctx) {
    const cors = {
      "Access-Control-Allow-Origin": ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    };
    const yol = new URL(req.url).pathname;
    if (yol === "/tg" || yol === "/tg-kur") return bot(req, env, yol);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (yol === "/") return new Response("alemSecurity", { headers: { "Content-Type": "text/plain; charset=utf-8" } });   // kodun yüklü olduğunu görmek için
    if (req.method !== "POST" || new URL(req.url).pathname !== "/s") return new Response("", { status: 404 });
    if ((req.headers.get("origin") || "") !== ORIGIN) return new Response("", { status: 403 });

    let body;
    try { body = await req.json(); } catch { return new Response("", { status: 400, headers: cors }); }
    if (!body || typeof body.payload !== "object" || body.payload.website !== SITE) return new Response("", { status: 400, headers: cors });

    /* Umami ülkeyi ve tekil ziyaretçiyi IP'den çıkarır (saklamaz); aracı olmasa bunu tarayıcıdan zaten görürdü */
    const ip = req.headers.get("cf-connecting-ip") || "";
    const ua = req.headers.get("user-agent") || "";
    body.payload.ip = ip;
    body.payload.userAgent = ua;

    const r = await fetch(UMAMI, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": ua, "x-umami-client-ip": ip },
      body: JSON.stringify({ type: "event", payload: body.payload }),
    });
    if (r.ok && env && env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) ctx.waitUntil(notify(env, body.payload, ua, req.cf || {}, ip).catch(() => {}));
    return new Response(await r.text(), { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
  },
};

/* ── canlı bildirim ── */
const FLAG = (cc) => (/^[A-Z]{2}$/.test(cc || "") ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐");
function device(ua) {
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad|iPod/i.test(ua) ? "iPhone" : /Windows/i.test(ua) ? "Windows" : /Mac OS X/i.test(ua) ? "Mac" : /Linux/i.test(ua) ? "Linux" : "?";
  const br = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "?";
  const mob = /Mobi|Android|iPhone|iPad/i.test(ua) ? "📱" : "💻";
  return `${mob} ${os}, ${br}`;
}
const PAGE = { "/": "Ana sayfa", "/kontrol": "Link kontrol", "/tehdit": "Tehdit Ağı", "/gateway": "Gateway", "/blog": "Blog", "/vizyon": "Vizyon", "/rapor": "Aylık rapor" };
async function notify(env, p, ua, cf, ip) {
  if (p.name) {
    // dış link tıklaması: sadece adı "dis:" ile başlayanlar
    if (!String(p.name).startsWith("dis:")) return;
    if (env.TELEGRAM_TIKLAMA !== "1") return;   // tıklama bildirimi ayrıca açılır (TELEGRAM_TIKLAMA = 1)
    return send(env, `🚪 ${PAGE[p.url] || p.url} sayfasından ${String(p.name).slice(4)} linkine tıklandı`);
  }
  const ici = !!(p.referrer && /^\//.test(p.referrer));
  if (ici && env.TELEGRAM_HEPSI !== "1") return;              // site içi gezinme: mesaj yok (TELEGRAM_HEPSI = 1 ile açılır)
  let from = "doğrudan / uygulama";
  try { if (p.referrer) from = ici ? "site içi: " + (PAGE[p.referrer] || p.referrer) : new URL(p.referrer).hostname.replace(/^www\./, ""); } catch {}
  const t = [
    `${ici ? "🔁 Sayfa değiştirdi" : "👀 Yeni ziyaretçi"} ${FLAG(cf.country)} ${cf.country || ""}`.trim(),
    `Sayfa: ${PAGE[p.url] || p.url || "?"}`,
    `Nereden: ${from}`,
    device(ua),
  ];
  if (env.TELEGRAM_IP !== "0") {                               // kapatmak için TELEGRAM_IP = 0
    const yer = [cf.city, cf.region, (cf.country ? ULKE(cf.country) : "")].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");
    t.push("", `IP: ${ip || "?"}`, `Yer: ${yer || "?"} (IP'den tahmini)`);
    if (cf.asOrganization) t.push(`Operatör: ${cf.asOrganization}${cf.asn ? " (AS" + cf.asn + ")" : ""}`);
  }
  return send(env, t.join("\n"));
}
async function send(env, text) {
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true, disable_notification: false }),
  });
}

/* ══════════════ TELEGRAM KOMUTLARI ══════════════ */
const RAW = "https://raw.githubusercontent.com/alemsec/alemsec.github.io/veri/";
const SITE_URL = "https://alemsec.github.io";
const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json" } });

async function bot(req, env, yol) {
  const sir = env.TELEGRAM_WEBHOOK_SIR;
  const yazi = (t, st = 200) => new Response(t, { status: st, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  /* kurulum: botu bu adrese bağla ve komut listesini Telegram'a tanıt */
  if (yol === "/tg-kur") {
    const eksik = ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "TELEGRAM_WEBHOOK_SIR", "UMAMI_SHARE_URL"].filter((k) => !env[k]);
    if (eksik.length) return yazi("Olmadı: worker'da şu değişkenler yok ya da boş: " + eksik.join(", ") + ". Settings → Variables and Secrets'tan ekle, sonra Deploy.", 400);
    if ((new URL(req.url).searchParams.get("k") || "").trim() !== String(sir).trim()) return yazi("Olmadı: adresin sonundaki şifre TELEGRAM_WEBHOOK_SIR ile aynı değil. Büyük-küçük harfe dikkat.", 403);
    if (!/^[A-Za-z0-9_-]{1,256}$/.test(String(sir))) return yazi("Olmadı: TELEGRAM_WEBHOOK_SIR'da izin verilmeyen karakter var. Yalnızca İngilizce harf (a-z, A-Z), rakam, _ ve - olabilir; boşluk, Türkçe harf (ç ğ ı ö ş ü) ve diğer işaretler olmaz. Cloudflare'de bu Secret'ı Edit ile yeniden yaz, Deploy et, adresi yeni şifreyle aç.", 400);
    const api = (m, b) => fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${m}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const w = await api("setWebhook", { url: new URL("/tg", req.url).href, secret_token: sir, allowed_updates: ["message"], drop_pending_updates: true });
    await api("setMyCommands", { commands: KOMUTLAR.map(([c, d]) => ({ command: c, description: d })) });
    return yazi(w.ok ? "Tamam: bot bağlandı. Telegram'da botuna /yardim yaz." : "Olmadı, Telegram şunu dedi: " + (w.description || "bilinmeyen hata") + (/token|unauthorized|not found/i.test(w.description || "") && !/secret/i.test(w.description || "") ? " (TELEGRAM_BOT_TOKEN doğru mu?)" : ""));
  }

  if (!sir || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return new Response("", { status: 404 });
  /* Telegram'dan gelen mesaj: gizli başlık tutmuyorsa ya da yazan sen değilsen sessizce yok say */
  if (req.method !== "POST" || req.headers.get("x-telegram-bot-api-secret-token") !== sir) return new Response("", { status: 404 });
  const u = await req.json().catch(() => null);
  const m = u && u.message;
  if (!m || String(m.chat && m.chat.id) !== String(env.TELEGRAM_CHAT_ID)) return new Response("");
  const komut = String(m.text || "").trim().split(/\s+/)[0].replace(/@.*$/, "").toLowerCase();
  let cevap;
  try { cevap = await (ISLER[komut] || ISLER["/yardim"])(env, m.text || ""); }
  catch (e) { cevap = "⚠️ " + (e && e.message ? e.message : "bir şey ters gitti"); }
  // webhook cevabının içinde gönder: ek istek gerekmez
  return json({ method: "sendMessage", chat_id: m.chat.id, text: String(cevap).slice(0, 4000), disable_web_page_preview: true });
}

const KOMUTLAR = [
  ["bugun", "Bugünün ziyaretçileri"],
  ["trafik", "Son 7 gün (ör. /trafik 30)"],
  ["canli", "Şu an sitede kaç kişi var"],
  ["linkler", "Son ölü link kontrolü"],
  ["radar", "Son 7 günün oltalama özeti"],
  ["yardim", "Komutlar"],
];

/* ── Umami (paylaşım linkiyle, salt okunur) ── */
let UM = null;
async function umami(env) {
  if (UM && UM.t > Date.now() - 6 * 36e5) return UM;
  const s = String(env.UMAMI_SHARE_URL || "").trim();
  const mm = s.match(/^(https?:\/\/[^?#]*?)\/(?:share|s)\/([^/?#\s]+)/);
  if (!mm) throw new Error("UMAMI_SHARE_URL worker değişkenlerinde yok ya da paylaşım linki değil.");
  const kok = mm[1].replace(/\/analytics\/(eu|us)$/, "");
  for (const a of [...new Set([mm[1] + "/api", kok + "/analytics/eu/api", kok + "/analytics/us/api", kok + "/api"])]) {
    const r = await fetch(`${a}/share/${mm[2]}`, { headers: { Accept: "application/json" } }).catch(() => null);
    if (r && r.ok) { const j = await r.json().catch(() => null); if (j && j.token) return (UM = { api: a, site: j.websiteId, token: j.token, t: Date.now() }); }
  }
  throw new Error("Umami paylaşım linki açılmadı.");
}
async function uget(env, p, q) {
  const U = await umami(env);
  const r = await fetch(`${U.api}/websites/${U.site}/${p}?` + new URLSearchParams(q), { headers: { Accept: "application/json", "x-umami-share-token": U.token, "x-umami-share-context": "1" } });
  if (!r.ok) { UM = null; throw new Error("Umami cevap vermedi (" + r.status + ")."); }
  return r.json();
}
const v = (x) => (x && typeof x === "object" ? x.value : x) || 0;
async function metr(env, types, q, n = 5) { for (const t of types) { try { const j = await uget(env, "metrics", { ...q, type: t, limit: n }); if (Array.isArray(j)) return j; } catch {} } return []; }
const ULKE = (c) => { try { return new Intl.DisplayNames(["tr"], { type: "region" }).of(c) || c; } catch { return c; } };
const SAYFA_AD = (p) => PAGE[p] || (p || "?").replace(/^\//, "");
/* İstanbul saatiyle bugünün başı */
const bugunBasi = () => { const n = new Date(Date.now() + 3 * 36e5); n.setUTCHours(0, 0, 0, 0); return n.getTime() - 3 * 36e5; };

async function ozet(env, bas, son, baslik) {
  const q = { startAt: bas, endAt: son };
  const [st, sayfa, ref, ulke, olay] = await Promise.all([
    uget(env, "stats", q), metr(env, ["path", "url"], q), metr(env, ["referrer"], q), metr(env, ["country"], q), metr(env, ["event"], q, 8),
  ]);
  const t = [baslik, `${v(st.visitors)} ziyaretçi, ${v(st.pageviews)} sayfa görüntüleme`];
  if (sayfa.length) t.push("", "📄 Sayfalar", ...sayfa.map((x) => `• ${SAYFA_AD(x.x)}: ${x.y}`));
  if (ref.length) t.push("", "🔗 Nereden", ...ref.map((x) => `• ${x.x || "doğrudan"}: ${x.y}`));
  if (ulke.length) t.push("", "🌍 Ülkeler", ...ulke.map((x) => `• ${FLAG(x.x)} ${ULKE(x.x)}: ${x.y}`));
  const dis = olay.filter((x) => String(x.x).startsWith("dis:"));
  if (dis.length) t.push("", "🚪 Tıklanan dış linkler", ...dis.slice(0, 5).map((x) => `• ${String(x.x).slice(4)}: ${x.y}`));
  return t.join("\n");
}

const ISLER = {
  "/start": async () => ISLER["/yardim"](),
  "/yardim": async () => ["alemSecurity botu", "", ...KOMUTLAR.map(([c, d]) => `/${c}  ${d}`)].join("\n"),
  "/bugun": async (env) => ozet(env, bugunBasi(), Date.now(), "📅 Bugün"),
  "/trafik": async (env, text) => {
    const g = Math.min(90, Math.max(1, parseInt(String(text).split(/\s+/)[1], 10) || 7));
    return ozet(env, Date.now() - g * 864e5, Date.now(), `📈 Son ${g} gün`);
  },
  "/canli": async (env) => {
    const a = await uget(env, "active", {});
    const n = typeof a === "number" ? a : v(a.visitors ?? a.x ?? a);
    return `🟢 Şu an sitede ${n} kişi var (son 5 dakika).`;
  },
  "/linkler": async () => {
    const d = await fetch(RAW + "link-durum.json?t=" + Date.now()).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (!d) return "Henüz link kontrolü sonucu yok.";
    const t = [`🔗 Son link kontrolü: ${new Date(d.son).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}`];
    t.push(d.olu && d.olu.length ? `\n🔴 Ölü (${d.olu.length})\n` + d.olu.map((u) => "• " + u.replace(/^https:\/\//, "")).join("\n") : "\n🔴 Ölü link yok");
    if (d.supheli && d.supheli.length) t.push(`\n🟠 Şüpheli (${d.supheli.length})\n` + d.supheli.map((u) => "• " + u.replace(/^https:\/\//, "")).join("\n"));
    return t.join("\n");
  },
  "/radar": async () => {
    const r = await fetch(RAW + "radar.json?t=" + Date.now()).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    const g = (r && r.days ? r.days : []).slice(-7);
    if (!g.length) return "Radar verisi yok.";
    const top = (k) => { const o = {}; for (const d of g) for (const [a, b] of Object.entries(d[k] || {})) o[a] = (o[a] || 0) + b; return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const n = g.reduce((a, d) => a + (d.n || 0), 0);
    return [
      `🎣 Son ${g.length} gün (${g[0].d} - ${g[g.length - 1].d})`,
      `USOM ${n} yeni zararlı adres engelledi.`,
      "", "En çok taklit edilen:", ...top("br").slice(0, 5).map(([b, c]) => `• ${b}: ${c}`),
      "", "Tuzaklar:", ...top("th").filter(([t]) => t !== "diger" && t !== "rastgele").slice(0, 4).map(([t, c]) => `• ${t}: ${c}`),
      "", SITE_URL + "/rapor",
    ].join("\n");
  },
};
