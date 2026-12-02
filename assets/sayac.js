/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · ZİYARETÇİ SAYACI (Umami Cloud'a gönderir; kod sitenin kendisinde)
   Çerez yok, kişisel veri yok. Gönderilen: sayfa yolu (sorgu kısmı OLMADAN), nereden gelindiği,
   ekran boyutu, tarayıcı dili, sayfa başlığı. Kontrol edilen linkler, IP ya da kimlik gönderilmez.
   Ayar: data/config.js → SAYAC (Umami "Website ID"). Boşsa hiçbir şey gönderilmez.
   Kendi ziyaretlerin sayılmasın: kendi tarayıcında bir kere  alemsec.github.io/#sayac-kapat  aç
   (geri açmak için #sayac-ac).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  var ID = C.SAYAC, HOST = (C.SAYAC_HOST || "https://gateway.umami.is").replace(/\/$/, "");
  window.sayac = function () {};
  if (!ID || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || location.protocol === "file:") return;

  try {
    if (location.hash === "#sayac-kapat") { localStorage.setItem("sayac-kapat", "1"); alertOff(true); }
    if (location.hash === "#sayac-ac") { localStorage.removeItem("sayac-kapat"); alertOff(false); }
    if (localStorage.getItem("sayac-kapat")) return;
  } catch (e) {}
  function alertOff(off) {
    var d = document.createElement("div");
    d.textContent = off ? "Bu tarayıcıdaki ziyaretlerin artık sayılmıyor." : "Bu tarayıcıdaki ziyaretlerin yeniden sayılıyor.";
    d.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;padding:10px 16px;border-radius:8px;background:#0d1a2e;color:#e8eef7;border:1px solid #c9a45c;font:14px system-ui";
    (document.body || document.documentElement).appendChild(d);
    setTimeout(function () { d.remove(); }, 3500);
  }

  /* sayfa yolu: canonical varsa ondan (sorgu kısmı hiç gönderilmez) */
  function path() {
    var c = document.querySelector('link[rel="canonical"][href]');
    try { return new URL(c ? c.href : location.href).pathname || "/"; } catch (e) { return location.pathname || "/"; }
  }
  function ref() {
    var r = document.referrer || "";
    /* site içinden gelindiyse sadece yol ("/gateway"): Umami bunu dış kaynak saymaz, aracı da "site içi gezinme" anlar */
    try { var u = new URL(r); return u.host === location.host ? (u.pathname || "/") : u.origin + u.pathname; } catch (e) { return ""; }
  }
  function send(extra) {
    var p = {
      website: ID, hostname: location.hostname, url: path(), title: document.title,
      referrer: ref(), language: navigator.language || "", screen: (screen.width || 0) + "x" + (screen.height || 0)
    };
    for (var k in extra) p[k] = extra[k];
    try {
      /* doğrudan Umami'ye ya da araya konan aracıya (tools/sayac-worker.js, reklam engelleyicilere takılmasın diye) */
      var direct = /umami\.is$/.test(HOST.replace(/^https?:\/\//, ""));
      fetch(HOST + (direct ? "/api/send" : "/s"), {
        method: "POST", keepalive: true, credentials: "omit",
        /* Umami'nin kendi kodu da bu iki başlığı yollar; bulut sunucusu siteyi bunlarla bulur */
        headers: direct ? { "Content-Type": "application/json", "x-umami-website-id": ID, "x-umami-hostname": location.hostname } : { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "event", payload: p })
      }).catch(function () {});
    } catch (e) {}
  }
  /* olay saymak için:  sayac("ad", { ek: "bilgi" }) */
  window.sayac = function (name, data) { send({ name: String(name).slice(0, 50), data: data || undefined }); };

  if (document.visibilityState === "hidden") {
    document.addEventListener("visibilitychange", function f() { if (document.visibilityState !== "visible") return; document.removeEventListener("visibilitychange", f); send({}); });
  } else send({});
})();
