/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · ANA SAYFA AÇILIŞI  (sadece index.html, index.js'ten önce yüklenir)
   1) Açılış perdesi: logo çizilir, göz açılır, örümcek iner, logo menüdeki yerine uçar.
      Oturum başına bir kez oynar; tıklayınca ya da bir tuşa basınca geçilir.
   2) ASCII başlık: "alem" blok harflerle, altında "security"; harfler hex karakterlerden
      çözülerek belirir, imleç üstünden geçince kısa süre hex'e döner. Canvas'ta hücre hücre
      çizilir, yazı tipi gerektirmez.
   Acilis.play(force, done): perde (gerekirse) → başlık çözülür → done()
   Hareket azaltma ayarı açıksa perde ve çözülme atlanır.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var RM = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /* ── 2. ASCII başlık ── */
  var A = [" █████╗ ██╗     ███████╗███╗   ███╗", "██╔══██╗██║     ██╔════╝████╗ ████║", "███████║██║     █████╗  ██╔████╔██║", "██╔══██║██║     ██╔══╝  ██║╚██╔╝██║", "██║  ██║███████╗███████╗██║ ╚═╝ ██║", "╚═╝  ╚═╝╚══════╝╚══════╝╚═╝     ╚═╝"];
  /* SECURITY: ALEM'le aynı kalın piksel dilinde, yarım bloklarla (▀ ▄) 3×5 piksellik harfler; ALEM'in altında ortalı */
  var S = (function () {
    var F = { S: ["█▀▀", "▀▀█", "▀▀▀"], E: ["█▀▀", "█▀▀", "▀▀▀"], C: ["█▀▀", "█  ", "▀▀▀"], U: ["█ █", "█ █", "▀▀▀"],
      R: ["█▀▄", "█▀▄", "▀ ▀"], I: ["▀█▀", " █ ", "▀▀▀"], T: ["▀█▀", " █ ", " ▀ "], Y: ["█ █", "▀█▀", " ▀ "] };
    return [0, 1, 2].map(function (r) { return "SECURITY".split("").map(function (ch) { return F[ch][r]; }).join(" "); });
  })();
  var DIR = { "═": "LR", "║": "UD", "╗": "LD", "╔": "RD", "╝": "LU", "╚": "RU", "─": "LR", "│": "UD", "┌": "RD", "┐": "LD", "└": "RU", "┘": "LU", "├": "UDR", "┤": "UDL", "┬": "LRD", "┴": "LRU", "┼": "LRUD" };
  var HB = { "▀": 0, "▄": 1 };
  var DBL = "═║╗╔╝╚", SH = { "░": .25, "▒": .5, "▓": .78 }, GL = "0123456789abcdef░▒▓", HEX = "0123456789abcdef";
  var cv, c0, COLS = A[0].length, ROWS = [], cells = [], cw = 12, chh = 24, anim = 0;
  (function () {
    var pad = Math.max(0, Math.round((A[0].length - S[0].length) / 2));
    A.forEach(function (l) { ROWS.push({ s: l, k: "a" }); });
    ROWS.push({ s: "", k: "gap" });
    S.forEach(function (l) { ROWS.push({ s: new Array(pad + 1).join(" ") + l, k: "s" }); });
    ROWS.forEach(function (r, y) { for (var x = 0; x < r.s.length; x++) { var ch = r.s[x]; if (ch !== " ") cells.push({ x: x, y: y, ch: ch, k: r.k, show: ch, until: 0, done: 1 }); } });
  })();
  function fit() {
    if (!cv) return;
    var w = cv.parentElement.clientWidth, bw = Math.min(w, +(cv.dataset.max || 560)), dpr = Math.min(devicePixelRatio || 1, 2);
    cw = Math.max(4, Math.floor(bw / COLS)); chh = cw * 2;
    cv.width = COLS * cw * dpr; cv.height = ROWS.length * chh * dpr;
    cv.style.width = COLS * cw + "px"; cv.style.height = ROWS.length * chh + "px";
    c0.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }
  function bar(x1, y1, x2, y2, th) { c0.fillRect(Math.min(x1, x2) - th / 2, Math.min(y1, y2) - th / 2, Math.abs(x2 - x1) + th, Math.abs(y2 - y1) + th); }
  function box(s, X, Y) {
    var d = DIR[s]; if (!d) return false;
    var dbl = DBL.indexOf(s) > -1, cx = X + cw / 2, cy = Y + chh / 2, th = Math.max(1.2, cw * (dbl ? .12 : .16)), g = dbl ? cw * .2 : 0, offs = dbl ? [-g, g] : [0];
    offs.forEach(function (o) {
      if (d.indexOf("L") > -1) bar(X, cy + o, cx + (d.indexOf("R") < 0 ? (dbl ? -o : 0) : 0), cy + o, th);
      if (d.indexOf("R") > -1) bar(cx - (d.indexOf("L") < 0 ? (dbl ? o : 0) : 0), cy + o, X + cw, cy + o, th);
      if (d.indexOf("U") > -1) bar(cx + o, Y, cx + o, cy + (d.indexOf("D") < 0 ? (dbl ? -o : 0) : 0), th);
      if (d.indexOf("D") > -1) bar(cx + o, cy - (d.indexOf("U") < 0 ? (dbl ? o : 0) : 0), cx + o, Y + chh, th);
    });
    return true;
  }
  function draw() {
    if (!c0) return;
    c0.clearRect(0, 0, COLS * cw, ROWS.length * chh);
    var now = performance.now();
    /* SECURITY'ye koyu altın gölge: ALEM'in mavi çerçevesine denk bir derinlik */
    var o = Math.max(1, cw * .28); c0.fillStyle = "#5a4214";
    cells.forEach(function (c) {
      if (c.k !== "s" || !c.done || c.until > now) return;
      var X = c.x * cw + o, Y = c.y * chh + o;
      if (c.show === "█") c0.fillRect(X, Y, cw + .5, chh + .5); else if (HB[c.show] != null) c0.fillRect(X, Y + HB[c.show] * chh / 2, cw + .5, chh / 2 + .5);
    });
    cells.forEach(function (c) {
      var X = c.x * cw, Y = c.y * chh, gl = c.until > now, s = gl ? c.g : c.show;
      var base = c.k === "s" ? "#e3b65e" : (c.ch === "█" ? "#e9f2fb" : "#1f7fd0");
      c0.fillStyle = gl ? (c.red ? "#ff3b4e" : "#8fd0ff") : (c.done ? base : "#8fd0ff");
      if (s === "█") { c0.fillRect(X, Y, cw + .5, chh + .5); return; }
      if (HB[s] != null) { c0.fillRect(X, Y + HB[s] * chh / 2, cw + .5, chh / 2 + .5); return; }
      if (SH[s] != null) { c0.globalAlpha = SH[s]; c0.fillRect(X, Y, cw + .5, chh + .5); c0.globalAlpha = 1; return; }
      if (box(s, X, Y)) return;
      c0.font = "600 " + Math.round(cw * 1.45) + "px ui-monospace,Menlo,Consolas,monospace"; c0.textAlign = "center"; c0.textBaseline = "middle";
      c0.fillText(s, X + cw / 2, Y + chh / 2);
    });
  }
  function hide() { cells.forEach(function (c) { c.done = 0; c.show = GL[Math.random() * GL.length | 0]; }); c0.globalAlpha = 1; draw(); if (cv) cv.style.opacity = "0"; }
  function decode(done) {
    if (!cv) { if (done) done(); return; }
    cv.style.opacity = "";
    if (RM()) { cells.forEach(function (c) { c.done = 1; c.show = c.ch; }); draw(); if (done) done(); return; }
    var t0 = performance.now();
    cells.forEach(function (c) { c.done = 0; c.d = 150 + Math.random() * 600 + c.x * 22 + c.y * 26; c.show = GL[Math.random() * GL.length | 0]; });
    (function dec() {
      var t = performance.now() - t0, left = 0;
      cells.forEach(function (c) { if (c.done) return; if (t > c.d) { c.show = c.ch; c.done = 1; } else { left++; if (Math.random() < .3) c.show = GL[Math.random() * GL.length | 0]; } });
      draw();
      if (left) requestAnimationFrame(dec); else if (done) done();
    })();
  }
  function tick() { draw(); if (cells.some(function (c) { return c.until > performance.now(); })) anim = requestAnimationFrame(tick); else anim = 0; }
  function hover(e) {
    var r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, R = cw * 3.4, now = performance.now(), hit = 0;
    if (mx < -R || my < -R || mx > r.width + R || my > r.height + R) return;
    cells.forEach(function (c) {
      if (!c.done) return;
      var dx = c.x * cw + cw / 2 - mx, dy = c.y * chh + chh / 2 - my;
      if (dx * dx + dy * dy < R * R && now > c.until - 150) { c.g = Math.random() < .5 ? HEX[Math.random() * 16 | 0] : "▓▒░"[Math.random() * 3 | 0]; c.red = Math.random() < .05; c.until = now + 260 + Math.random() * 320; hit = 1; }
    });
    if (hit && !anim) anim = requestAnimationFrame(tick);
  }

  /* ── 1. Açılış perdesi ── */
  var sp = null;
  function curtain(done) {
    var brand = document.querySelector(".brand .alg");
    if (!brand || !window.SITE_LOGO) { done(); return; }
    var d = document.createElement("div");
    d.className = "acilis"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = '<div class="ac-lg">' + window.SITE_LOGO("ac", 30, 1.7) + '</div><small data-i18n="intro.skip"></small>';
    var sm = d.querySelector("small"); sm.textContent = (window.Site && Site.T("intro.skip")) || "";
    document.body.appendChild(d);
    document.documentElement.classList.add("ac-on");
    var lg = d.querySelector(".ac-lg"), ended = false, timers = [];
    requestAnimationFrame(function () { d.classList.add("go"); });
    function fly() {
      if (ended) return; ended = true;
      timers.forEach(clearTimeout);
      var a = lg.querySelector(".alg").getBoundingClientRect(), b = brand.getBoundingClientRect();
      var s = b.width / a.width, tx = (b.left + b.width / 2) - (a.left + a.width / 2), ty = (b.top + b.height / 2) - (a.top + a.height / 2);
      lg.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + s.toFixed(3) + ")";
      d.classList.add("out");
      setTimeout(function () {
        document.documentElement.classList.remove("ac-on");
        d.remove(); sp = null;
        removeEventListener("keydown", key); done();
      }, 520);
    }
    function key(e) { if (e.key !== "Tab") fly(); }
    d.addEventListener("click", fly); addEventListener("keydown", key);
    timers.push(setTimeout(fly, 1700));
    sp = d;
  }

  window.Acilis = {
    mount: function (canvas) {
      cv = canvas; c0 = cv.getContext("2d");
      fit(); addEventListener("resize", fit);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      if (!RM() && matchMedia("(hover:hover)").matches) addEventListener("pointermove", hover, { passive: true });
    },
    /* terminal kapanınca başlık büyür: yeniden sığdır ve harfleri tekrar çöz */
    refit: function () { fit(); },
    decode: function (done) { if (!sp) decode(done); },
    play: function (force, done) {
      if (sp) return;
      var seen = false;
      try { seen = sessionStorage.getItem("acilis") === "1"; } catch (e) {}
      if (RM() || (seen && !force)) { decode(done); return; }
      try { sessionStorage.setItem("acilis", "1"); } catch (e) {}
      hide();
      curtain(function () { decode(done); });
    }
  };
})();
