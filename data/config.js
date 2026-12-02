/* ════════════════════════════════════════════════════════════════
   SİTE AYARLARI  ·  menü, sosyal hesaplar, kanallar, yazı/proje listesi
   ════════════════════════════════════════════════════════════════
   Bu dosya SENİN dosyan: burada yaptığın her değişiklik iki sayfaya
   (ana sayfa + gateway) birden yansır. Kod dosyalarına (assets/) dokunma.

   Kural: her satır virgülle biter, tırnaklar " ile açılıp kapanır.
   Kaydettikten sonra tarayıcıda Ctrl+F5 (mobilde sayfayı yenile).
   ════════════════════════════════════════════════════════════════ */
window.SITE_CONFIG = {

  name: "alemSecurity",

  /* GitHub deposu (kullanıcı/depo). Blog yeni yazıları buradaki posts klasöründen kendisi bulur. */
  REPO: "alemsec/alemsec.github.io",
  /* Saatlik veri (haber akışı, fidye/açık sayıları) bu daldan okunur: .github/workflows/veri.yml yazar */
  DATA_BRANCH: "veri",

  /* Ziyaretçi sayacı (Umami Cloud, çerezsiz). cloud.umami.is → Websites → siten → "Website ID" buraya.
     Boş bırakırsan sayaç hiç çalışmaz. Değiştirdikten sonra  node tools/seo.mjs  çalıştır. */
  SAYAC: "7b260748-3cff-43e0-acfb-72aa2ab285f9",
  SAYAC_HOST: "https://alemsec-veri.alem-cve.workers.dev",   /* aracı: tools/sayac-worker.js (Cloudflare). Doğrudan Umami için: https://gateway.umami.is */

  /* ── ÜST MENÜ ──────────────────────────────────────────────────
     k    : data/texts.js içindeki metin anahtarı (TR/EN yazı orada)
     href : gidilecek adres
     page : sayfa kimliği (o sayfadayken menüde altın renkli görünür)
     soon : true yaparsan "Yakında" olur ve tıklanmaz (sayfayı yükleyince bu ifadeyi sil;
            yoksa GitHub'da 404 hatası verir)
     Menüden bir öğeyi kaldırmak için satırı sil, sırayı değiştirmek için yerlerini değiştir. */
  NAV: [
    { k: "nav.home",    href: "./",           page: "home" },
    { k: "nav.about",   href: "./#hakkimda" },
    { k: "nav.vision",  href: "vizyon",       page: "vision" },
    { k: "nav.blog",    href: "blog",         page: "blog" },
    { k: "nav.roadmap", href: "roadmap",      page: "roadmap", soon: true },
    { k: "nav.gateway", href: "gateway",      page: "gateway" },
    { k: "nav.threat",  href: "tehdit",       page: "threat" },
    { k: "nav.check",   href: "kontrol",      page: "check" },
    { k: "nav.contact", href: "./#iletisim" }
  ],

  /* ── SOSYAL HESAPLAR ───────────────────────────────────────────
     id     : simge adı (assets/icons.js içinde: tg li md sg xx ig gh)
     name   : butonda görünen ad
     url    : adres
     sub    : altındaki küçük yazı (düz metin)   — ya da —
     script : true yazarsan sub yazısı şık el yazısı fontuyla çıkar
     subKey : altındaki yazı için texts.js anahtarı (TR/EN çeviri istersen)
     color  : marka rengi,  glow: parlama şiddeti (0-1)
     where  : "contact" = İletişim bölümü,  "footer" = sayfa altı          */
  SOCIAL: [
    { id: "tg", name: "Telegram",  url: "https://t.me/Kernelnode",
      sub: "Alem Security", script: true, color: "#26A5E4", glow: 0.40, where: "contact" },
    { id: "li", name: "LinkedIn",  url: "https://www.linkedin.com/in/kaptan-%C4%B1-derya-3305a728b",
      subKey: "soc.li", color: "#0A66C2", glow: 0.55, where: "contact" },
    { id: "md", name: "Medium",    url: "https://medium.com/@Alemsec",
      subKey: "soc.md", color: "#F0F6FC", glow: 0.22, where: "contact" },
    { id: "sg", name: "Signal",    url: "https://signal.me/#eu/qmLaUszmiZDl92x0Z0GUwWTdyHJuGOgJR5Gw7Id3sZVxQmohqcNED6Wkvpp5M9fL",
      subKey: "soc.sg", color: "#3A76F0", glow: 0.50, where: "contact" },
    { id: "xx", name: "X",         url: "https://x.com/alems3c",
      color: "#F0F6FC", glow: 0.22, where: "contact" },
    { id: "ig", name: "Instagram", url: "https://www.instagram.com/alem.cve",
      color: "#E1306C", glow: 0.50, where: "contact" },
    { id: "gh", name: "GitHub",    url: "https://github.com/alemsec",
      subKey: "soc.gh", color: "#F0F6FC", glow: 0.22, where: "footer" }
  ],

  /* ── TELEGRAM KANALLARI (ana sayfada "Telegram'da" satırı) ─────
     name   : görünen ad   — ya da —   nameKey : texts.js anahtarı      */
  CHANNELS: [
    { name: "alem Security",  url: "https://t.me/alemsec" },
    { name: "faydalikaynak",  url: "https://t.me/faydalikaynak" },
    { nameKey: "library",     url: "https://t.me/+pktnOi5D6uIzYzZk" }
  ],


  /* ── YAZARLAR (blogdaki yazar bilgisi) ─────────────────────────
     Bir yazının en üstüne  yazar: arkadas  yazarsan, o kişinin fotoğrafı + adı yazının başında,
     Signal bağlantısı da yazının en altında görünür. "yazar:" yazmazsan ilk kişi (alem) sayılır.
       id     : yazıdaki  yazar:  satırıyla aynı olmalı (küçük harf, boşluksuz)
       name   : görünen ad
       photo  : posts klasörüne yüklediğin fotoğrafın adı (örn. alem.jpg) ya da https:// adresi.
                Boş bırakırsan adın baş harfi yuvarlak içinde görünür. Kare fotoğraf en iyisi.
       bio    : yazının altındaki kutuda görünen kısa tanıtım, { tr: "…", en: "…" }  (boş olabilir)
       signal : Signal bağlantısı (https://signal.me/#eu/…). Boşsa düğme görünmez.
     Yeni yazar = yeni satır (virgüle dikkat). */
  AUTHORS: [
    { id: "alem",    name: "alem",          photo: "",
      bio:    { tr: "alemSecurity’nin sahibi. Siber güvenlik, malware ve Linux üzerine notlar tutuyor.", en: "Runs alemSecurity. Keeps notes on cybersecurity, malware and Linux." },
      signal: "https://signal.me/#eu/qmLaUszmiZDl92x0Z0GUwWTdyHJuGOgJR5Gw7Id3sZVxQmohqcNED6Wkvpp5M9fL" },
    { id: "arkadas", name: "Arkadaşımın adı", photo: "",
      bio:    { tr: "", en: "" },
      signal: "" }
  ],

  /* ── BLOG KATEGORİLERİ (blog.html'deki filtre düğmeleri) ───────
     Yeni kategori = yeni satır. id, yazının başındaki  kategori:  satırıyla aynı olmalı. */
  BLOG_CATEGORIES: [
    { id: "malware",  name: { tr: "Malware",  en: "Malware" } },
    { id: "cti",      name: { tr: "CTI",      en: "CTI" } },
    { id: "linux",    name: { tr: "Linux",    en: "Linux" } },
    { id: "gizlilik", name: { tr: "Gizlilik", en: "Privacy" } },
    { id: "genel",    name: { tr: "Genel",    en: "General" } }
  ],

  /* ── BLOG YAZILARI ───────────────────────────────────────────
     Hangi yazıların görüneceği:  posts/liste.txt   (ana sayfa en yeni 3 yazıyı oradan alır;
     yazı yoksa bölüm gizli kalır). Yeni yazı nasıl eklenir: README.md → "En sık yapacakların" */

  /* ── "YAPTIKLARIM" (boşsa bölüm hiç görünmez) ──────────────────
     p projeler · w write-up · c CTF/HTB · s sertifikalar
     öğe: { t: "Başlık", u: "https://…", d: { tr: "kısa not", en: "short note" } }
     (u ve d isteğe bağlı)  Örnek:
       p: [ { t: "Proje adı", u: "https://github.com/alemsec/proje", d: { tr: "Ne işe yarar", en: "What it does" } } ]   */
  PROOF: { p: [], w: [], c: [], s: [] },

  /* ── ANA SAYFA BÖLÜMLERİ ──────────────────────────────────────
     Bir bölümü gizlemek için true yerine false yaz (silme, sadece değiştir):
       about   = "Kısaca ben"        posts   = "Son yazılar"
       gateway = Gateway tanıtımı    contact = "Bana ulaş"
     (Menüdeki "Hakkımda"/"İletişim" bağlantısı bölüm kapalıyken boşa gider; onu da NAV'dan sil.) */
  HOME: { about: true, posts: true, gateway: true, contact: true },

  /* ── E-POSTA / PGP (boşsa görünmez) ──────────────────────────── */
  CONTACT: { email: "", pgp: "", pgpUrl: "" },

  /* Gateway'de adrese ?duzenle ekleyince açılan düzenleme modu.
     Sadece kopyalanacak satır üretir, sunucuya hiçbir şey kaydetmez.
     Herkese kapatmak istersen false yap. */
  EDIT_MODE: true
};
