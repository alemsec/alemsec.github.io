/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · ARAMA MOTORU VE ÖNBELLEK HAZIRLIĞI
   Çalıştır:  node tools/seo.mjs        (sitede bir şey değişince; tekrar çalıştırmak zararsızdır)

   1) Her sayfanın <head> kısmına: canonical adres, paylaşım kartı (og: / twitter:) ve görsel
   2) Ana sayfaya Google'ın okuduğu yapılandırılmış bilgi (JSON-LD: WebSite + kişi/marka)
   3) CSS/JS bağlantılarına ?v=<dosya özeti>: dosya değişince tarayıcı eskisini kullanmaz
      (GitHub Pages dosyaları 10 dakika önbellekte tutar; yeni logo/kod hemen görünsün)
   4) sitemap.xml: tüm sayfalar ve son değişiklik tarihleri (git geçmişinden)
   ═══════════════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://alemsec.github.io/";
/* görsel değişince adres de değişsin: Telegram, X ve WhatsApp önizlemeyi adrese göre önbelleğe alır */
const OG = SITE + "assets/og.png?v=" + createHash("sha1").update(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "assets/og.png"))).digest("hex").slice(0, 8);
/* arama sonuçlarında öne çıkacak sayfalar önce; 404 haritaya girmez */
/* Ziyaretçi sayacı (Umami, çerezsiz): data/config.js → SAYAC (Website ID) ve SAYAC_HOST. Boşsa sayaç eklenmez. */
const CFG = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "data/config.js"), "utf8");
const SAYAC = (CFG.match(/^\s*SAYAC:\s*"([^"]*)"/m) || [])[1] || "";
const SAYAC_HOST = SAYAC ? ((CFG.match(/^\s*SAYAC_HOST:\s*"([^"]*)"/m) || [])[1] || "https://gateway.umami.is").replace(/\/$/, "") : "";
const PAGES = ["index.html", "kontrol.html", "tehdit.html", "rapor.html", "gateway.html", "blog.html", "vizyon.html"];
const PRIO = { "index.html": "1.0", "kontrol.html": "0.9", "tehdit.html": "0.9", "rapor.html": "0.8", "gateway.html": "0.8", "blog.html": "0.6", "vizyon.html": "0.5" };

const hash = f => createHash("sha1").update(readFileSync(join(ROOT, f))).digest("hex").slice(0, 8);
const url = p => p === "index.html" ? SITE : SITE + p.replace(/\.html$/, "");   /* temiz adres: /gateway (GitHub Pages .html'i kendisi bulur) */
const lastmod = p => { try { return execSync("git log -1 --format=%cs -- " + p, { cwd: ROOT }).toString().trim() || new Date().toISOString().slice(0, 10); } catch { return new Date().toISOString().slice(0, 10); } };
const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function social() {
  const cfg = readFileSync(join(ROOT, "data/config.js"), "utf8");
  return [...cfg.matchAll(/url:\s*"(https:\/\/(?:x\.com|github\.com|medium\.com|www\.linkedin\.com|t\.me|www\.instagram\.com)[^"]*)"/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i).slice(0, 8);
}

function head(file, html) {
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "alemSecurity";
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const ogDesc = desc.split(" · ")[0];
  const block = [
    '<!-- seo:basla (tools/seo.mjs yazar; elle düzenleme) -->',
    file === "404.html" ? '<meta name="robots" content="noindex">' : '<link rel="canonical" href="' + url(file) + '">',
    '<meta property="og:site_name" content="alemSecurity"><meta property="og:locale" content="tr_TR"><meta property="og:locale:alternate" content="en_US">',
    file === "404.html" ? "" : '<meta property="og:url" content="' + url(file) + '">',
    '<meta property="og:image" content="' + OG + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="alemSecurity">',
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@alems3c"><meta name="twitter:title" content="' + attr(title) + '"><meta name="twitter:description" content="' + attr(ogDesc) + '"><meta name="twitter:image" content="' + OG + '">',
    file === "index.html" ? '<script type="application/ld+json">' + JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebSite", "@id": SITE + "#site", name: "alemSecurity", alternateName: ["alem Security", "alemsec"], url: SITE, inLanguage: ["tr", "en"], publisher: { "@id": SITE + "#me" } },
        { "@type": "Person", "@id": SITE + "#me", name: "alemSecurity", url: SITE, sameAs: social() },
        { "@type": "WebApplication", name: "Bu link güvenli mi?", url: SITE + "kontrol", applicationCategory: "SecurityApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" }, inLanguage: "tr" }
      ]
    }) + "</script>" : "",
    '<link rel="manifest" href="/site.webmanifest"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">',
    SAYAC ? '<script defer src="assets/sayac.js"></script>' : "",
    '<!-- seo:bitir -->'
  ].filter(Boolean).join("\n");
  html = html.replace(/<!-- seo:basla[\s\S]*?<!-- seo:bitir -->\n?/, "");
  /* eski tekil og:image/og:url varsa çakışmasın */
  html = html.replace(/<meta property="og:(?:url|image)" content="[^"]*">/g, "");
  /* sayaca izin: CSP connect-src içinde sayaç adresi olsun (yoksa tarayıcı engeller); eski goatcounter adresi silinir */
  html = html.replace(/(connect-src [^;"]*?)((?: https:\/\/[a-z0-9-]+\.(?:goatcounter\.com|umami\.is))*)(;|")/, (m, a, old, b) => a + (SAYAC_HOST ? " " + SAYAC_HOST : "") + b);
  return html.replace(/<title>/, block + "\n<title>");
}

function versions(html) {
  return html.replace(/((?:href|src)=")((?:assets|data)\/[a-z0-9._-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")/g, (m, a, f, b) => existsSync(join(ROOT, f)) ? a + f + "?v=" + hash(f) + b : m);
}

/* google…html / yandex_…html / BingSiteAuth: arama motoru doğrulama dosyaları birebir kalmalı, dokunulmaz */
for (const f of readdirSync(ROOT).filter(f => f.endsWith(".html") && !/^(google[0-9a-f]+|yandex_[0-9a-f]+)\.html$/.test(f))) {
  const p = join(ROOT, f), before = readFileSync(p, "utf8");
  const after = versions(head(f, before));
  if (after !== before) { writeFileSync(p, after); console.log("güncellendi:", f); }
}
const sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  PAGES.map(p => "  <url><loc>" + url(p) + "</loc><lastmod>" + lastmod(p) + "</lastmod><priority>" + PRIO[p] + "</priority></url>").join("\n") + "\n</urlset>\n";
writeFileSync(join(ROOT, "sitemap.xml"), sm);
console.log("sitemap.xml:", PAGES.length, "sayfa");
