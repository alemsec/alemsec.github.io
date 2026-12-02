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
   IP adresi mesaja yazılmaz; yalnızca ülke, cihaz, sayfa ve nereden gelindiği. */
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
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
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
    if (r.ok && env && env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) ctx.waitUntil(notify(env, body.payload, ua, req.cf || {}).catch(() => {}));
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
async function notify(env, p, ua, cf) {
  if (p.name) {
    // dış link tıklaması: sadece adı "dis:" ile başlayanlar
    if (!String(p.name).startsWith("dis:")) return;
    if (env.TELEGRAM_TIKLAMA !== "1") return;   // tıklama bildirimi ayrıca açılır (TELEGRAM_TIKLAMA = 1)
    return send(env, `🚪 ${PAGE[p.url] || p.url} sayfasından ${String(p.name).slice(4)} linkine tıklandı`);
  }
  if (p.referrer && /^\//.test(p.referrer)) return;          // site içi gezinme: mesaj yok
  let from = "doğrudan / uygulama";
  try { if (p.referrer) from = new URL(p.referrer).hostname.replace(/^www\./, ""); } catch {}
  const t = [
    `👀 Yeni ziyaretçi ${FLAG(cf.country)} ${cf.country || ""}`.trim(),
    `Sayfa: ${PAGE[p.url] || p.url || "?"}`,
    `Nereden: ${from}`,
    device(ua),
  ].join("\n");
  return send(env, t);
}
async function send(env, text) {
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true, disable_notification: false }),
  });
}
