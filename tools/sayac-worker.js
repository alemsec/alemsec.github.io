/* alemSecurity sayaç aracısı: Cloudflare Workers (ücretsiz)
   ─────────────────────────────────────────────────────────────
   Reklam engelleyiciler umami.is adresini engeller. Site sayımı bu adrese yollar, bu kod da Umami'ye iletir.
   Kimseye doğrulama (captcha) göstermez, sayfa açmaz; yalnızca sitenin sayım isteğini iletir.
   Kurulum: Cloudflare → Workers & Pages → Create → "Hello World" worker → Edit code → bu dosyanın tamamını yapıştır → Deploy.
   Sonra çıkan adresi (…workers.dev) data/config.js → SAYAC_HOST satırına yaz. */
const SITE = "7b260748-3cff-43e0-acfb-72aa2ab285f9";      // Umami Website ID: başka siteler bu aracıyı kullanamaz
const ORIGIN = "https://alemsec.github.io";
const UMAMI = "https://gateway.umami.is/api/send";

export default {
  async fetch(req) {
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
    return new Response(await r.text(), { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
  },
};
