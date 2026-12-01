/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · KÜÇÜK SAHNE  (çizgi üstünde kapı, göz, örümcek, çöp adam)
   Kullanım:  Sahne.play(cizgiEl, { edge: "top" | "bottom" })
     cizgiEl : sahnenin üstünde geçeceği çizgiyi taşıyan öğe (örn. bir bölümün üst kenarı)
     edge    : çizgi öğenin üst kenarında mı alt kenarında mı
   Sahne ~19 sn sürer; çizgi titreyen bir ipe dönüşür, içinden bir kapı çıkar, göz bakınır,
   örümcek iner, gözden bir el uzanır, adam çıkıp örümceği kovalar ve açıkta dövüşürler:
   örümcek üstüne atlar (adam eğilir), adam tekme atar, örümcek ağ fırlatıp adamı çeker,
   adam yumruğu basar, toz bulutu, ağ patlar, örümcek uçar; adam kapıya döner, kapı ipe batar. Hareket azaltma ayarı açıksa hiç oynamaz.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var RM = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var SPI = '<ellipse rx="5" ry="6" fill="#141d29" stroke="#d4ac5b" stroke-width="1.4"/><circle cy="-7.4" r="3.4" fill="#141d29" stroke="#d4ac5b" stroke-width="1.4"/><circle cx="-1.3" cy="-8" r="1" fill="#ff3b4e"/><circle cx="1.3" cy="-8" r="1" fill="#ff3b4e"/><path d="M-4-2-11-7-13-13M4-2 11-7 13-13M-4.5 0-13 0-16 4M4.5 0 13 0 16 4M-4 2-11 7-12.5 13M4 2 11 7 12.5 13M-3 4.5-7 12-7 17M3 4.5 7 12 7 17" fill="none" stroke="#d4ac5b" stroke-width="1.6" stroke-linecap="round"/>';
  var KEY = "M0 -34a19 19 0 0 1 10.5 34.8L16 34H-16l5.5-33.2A19 19 0 0 1 0 -34Z";
  var HEX = "M0 -58L50.23 -29L50.23 29L0 58L-50.23 29L-50.23 -29Z";
  var MARKUP =
    '<defs><clipPath id="sh-dclip" clipPathUnits="userSpaceOnUse"><rect id="sh-dcr" x="-10" y="-10" width="5000" height="10"/></clipPath><clipPath id="sh-dkc"><path d="' + KEY + '"/></clipPath>' +
    '<radialGradient id="sh-gl"><stop offset="0" stop-color="#ff3b4e" stop-opacity=".7"/><stop offset="1" stop-color="#ff3b4e" stop-opacity="0"/></radialGradient></defs>' +
    '<g clip-path="url(#sh-dclip)"><g id="sh-door" opacity="0">' +
    '<path d="' + HEX + '" fill="#2ea8ff" stroke="#d4ac5b" stroke-width="7" stroke-linejoin="round"/><path d="M0 0L44.17 -25.5L44.17 25.5L0 51Z" fill="#1f8fe6"/>' +
    '<path d="' + KEY + '" fill="#03070d"/><g clip-path="url(#sh-dkc)"><circle cx="0" cy="22" r="22" fill="url(#sh-gl)"/><g id="sh-iris"><circle cx="0" cy="-15" r="11" fill="#160a0d" stroke="#d4ac5b" stroke-width="2.2"/><circle id="sh-pup" cx="0" cy="-15" r="4.6" fill="#ff3b4e"/><circle cx="-2" cy="-17" r="1.3" fill="#fff" opacity=".9"/></g>' +
    '<rect id="sh-lid" x="-22" y="-60" width="44" height="46" fill="#03070d"/></g><path d="' + KEY + '" fill="none" stroke="#d4ac5b" stroke-width="3" stroke-linejoin="round"/></g></g>' +
    '<path id="sh-rope" fill="none" stroke="rgba(201,164,92,.7)" stroke-width="1.3" opacity="0"/>' +
    '<g id="sh-arm" opacity="0" stroke="#ffd84a" stroke-linecap="round" fill="none"><path id="sh-armp"/><g id="sh-hand"><circle r="2.6" fill="#ffd84a" stroke="none"/><path id="sh-fing"/></g></g>' +
    '<g id="sh-web" stroke="#2ea8ff" stroke-width=".9" opacity="0"></g><line id="sh-thr" stroke="#d4ac5b" stroke-width="1.1" opacity="0"/><path id="sh-silk" fill="none" stroke="#e8eef6" stroke-width="1.2" stroke-dasharray="3 2" opacity="0"/><g id="sh-hit" fill="#ffd84a" stroke="#ffd84a" stroke-width="1.6" stroke-linecap="round"></g>' +
    '<g id="sh-spd" opacity="0"><g transform="scale(.62)">' + SPI + '</g></g>' +
    '<g id="sh-cloud" opacity="0"><path id="sh-cpath" fill="#0e1826" stroke="#8da2ba" stroke-width="1.3" stroke-linejoin="round"/><g id="sh-climbs" stroke-linecap="round" stroke-width="1.8"></g><g id="sh-stars" fill="#ffd84a"></g></g>' +
    '<g id="sh-man" opacity="0" stroke="#ffd84a" stroke-width="2" stroke-linecap="round" fill="none"><circle id="sh-mh" fill="#ffd84a" stroke="none"/><line id="sh-mb"/><line id="sh-mla"/><line id="sh-mra"/><line id="sh-mll"/><line id="sh-mrl"/></g>' +
    '<g id="sh-shards" stroke="#2ea8ff" stroke-width="1"></g>';

  var ov, E = {}, show = null, raf = 0, host = null, hostEdge = "top", saved = null;
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function seg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
  function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function L_(el, x1, y1, x2, y2) { el.setAttribute("x1", x1.toFixed(1)); el.setAttribute("y1", y1.toFixed(1)); el.setAttribute("x2", x2.toFixed(1)); el.setAttribute("y2", y2.toFixed(1)); }

  function build() {
    if (ov) return;
    ov = document.createElementNS(NS, "svg");
    ov.setAttribute("aria-hidden", "true");
    ov.setAttribute("class", "sahne");
    ov.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:45;overflow:visible";
    ov.innerHTML = MARKUP;
    document.body.appendChild(ov);
    ["door", "iris", "pup", "lid", "dcr", "rope", "arm", "armp", "hand", "fing", "web", "thr", "silk", "hit", "spd", "cloud", "cpath", "climbs", "stars", "man", "mh", "mb", "mla", "mra", "mll", "mrl", "shards"]
      .forEach(function (k) { E[k] = ov.querySelector("#sh-" + k); });
    size(); addEventListener("resize", size);
  }
  function size() { if (ov) ov.setAttribute("viewBox", "0 0 " + innerWidth + " " + innerHeight); }

  /* ── ip (çizgi): yaylı noktalar ── */
  var RS = 8, X0 = 0, X1 = 0, RY = [], RV = [], RF = [];
  function ropeInit() { var n = Math.ceil((X1 - X0) / RS) + 2; RY = new Array(n).fill(0); RV = new Array(n).fill(0); RF = new Array(n).fill(0); }
  function load(x, w) { var i = (x - X0) / RS, i0 = Math.floor(i); for (var k = -3; k <= 4; k++) { var j = i0 + k; if (j < 1 || j >= RY.length - 1) continue; var d = (j - i) / 2.2; RF[j] += w * Math.exp(-d * d); } }
  function kick(x, v) { var i = Math.round((x - X0) / RS); for (var k = -4; k <= 4; k++) { var j = i + k; if (j > 0 && j < RY.length - 1) RV[j] += v * Math.exp(-k * k / 8); } }
  function ropeStep() { for (var it = 0; it < 2; it++) { for (var j = 1; j < RY.length - 1; j++) { var a = .22 * (RY[j - 1] + RY[j + 1] - 2 * RY[j]) - .012 * RY[j] + RF[j] * .5; RV[j] = (RV[j] + a) * .93; } for (var j2 = 1; j2 < RY.length - 1; j2++) RY[j2] += RV[j2]; } RF.fill(0); }
  function ry(x) { var i = (x - X0) / RS, i0 = cl(Math.floor(i), 0, RY.length - 2), f = cl(i - i0, 0, 1); return RY[i0] * (1 - f) + RY[i0 + 1] * f; }
  function ropeDraw(base) { var d = ""; for (var j = 0; j < RY.length; j++) d += (j ? "L" : "M") + Math.min(X1, X0 + j * RS).toFixed(1) + " " + (base + RY[j]).toFixed(1); E.rope.setAttribute("d", d); }

  /* ── çöp adam: (x,y)=ayak, d=yön, s=ölçek ── */
  function pose(x, y, p, ph, d, s) {
    var lean = 0, la, ra, ll, rl, S = Math.sin(ph);
    if (p === "run") { lean = 3; ll = [S * 8, 13]; rl = [-S * 8, 13]; la = [-S * 7, 8]; ra = [S * 7, 8]; y -= Math.abs(Math.cos(ph)) * 2 * s; }
    else if (p === "jump") { ll = [-6, 8]; rl = [6, 8]; la = [-8, -7]; ra = [8, -7]; }
    else if (p === "win") { ll = [-4, 13]; rl = [4, 13]; la = [-6, -11]; ra = [6, -11 + S * 3]; }
    else if (p === "guard") { lean = 2; ll = [-6, 13]; rl = [5, 13]; la = [6, -3 + S]; ra = [9, -6 - S]; y -= Math.abs(S) * .8 * s; }
    else if (p === "duck") { lean = 7; y += 5 * s; ll = [-8, 8]; rl = [7, 8]; la = [-7, 2]; ra = [6, 1]; }
    else if (p === "kick") { lean = -5; ll = [-3, 13]; rl = [14, -2]; la = [-9, -1]; ra = [5, -6]; }
    else if (p === "punch") { lean = 5; ll = [-7, 13]; rl = [7, 13]; la = [5, -2]; ra = [14, -3]; }
    else if (p === "pull") { lean = -7; ll = [-8, 13]; rl = [6, 13]; la = [11, 1]; ra = [11, 3]; y += Math.sin(ph * 3) * .6 * s; }
    else if (p === "hit") { lean = -9; ll = [-3, 13]; rl = [8, 12]; la = [-8, -8]; ra = [-2, -11]; }
    else { ll = [-4, 13]; rl = [4, 13]; la = [-5, 10]; ra = [5, 10]; }
    var hip = [x, y - 13 * s], sh = [x + lean * .8 * s * d, y - 25 * s];
    E.mh.setAttribute("cx", (x + lean * s * d).toFixed(1)); E.mh.setAttribute("cy", (y - 30.5 * s).toFixed(1)); E.mh.setAttribute("r", (4.4 * s).toFixed(2));
    L_(E.mb, sh[0], sh[1], hip[0], hip[1]);
    L_(E.mla, sh[0], sh[1], sh[0] + la[0] * s * d, sh[1] + la[1] * s); L_(E.mra, sh[0], sh[1], sh[0] + ra[0] * s * d, sh[1] + ra[1] * s);
    L_(E.mll, hip[0], hip[1], hip[0] + ll[0] * s * d, hip[1] + ll[1] * s); L_(E.mrl, hip[0], hip[1], hip[0] + rl[0] * s * d, hip[1] + rl[1] * s);
    E.man.setAttribute("stroke-width", (2.6 * s).toFixed(2));
  }
  function cloudDraw(t, x, y, R) {
    var d = "", n = 14;
    for (var i = 0; i <= n; i++) { var a = i / n * Math.PI * 2, r = R + Math.sin(a * 3 + t * 30) * R * .18 + Math.random() * R * .12; d += (i ? "L" : "M") + (x + Math.cos(a) * r * 1.25).toFixed(1) + " " + (y + Math.sin(a) * r).toFixed(1); }
    E.cpath.setAttribute("d", d + "Z");
    var h = "";
    for (var k = 0; k < 5; k++) { var a2 = Math.random() * Math.PI * 2, r1 = R * .9, r2 = R * (1.35 + Math.random() * .4), c = k % 2 ? "#ffd84a" : "#d4ac5b"; h += '<line x1="' + (x + Math.cos(a2) * r1 * 1.25).toFixed(1) + '" y1="' + (y + Math.sin(a2) * r1).toFixed(1) + '" x2="' + (x + Math.cos(a2) * r2 * 1.25).toFixed(1) + '" y2="' + (y + Math.sin(a2) * r2).toFixed(1) + '" stroke="' + c + '"/>'; }
    E.climbs.innerHTML = h;
    if (Math.random() < .22) {
      var sx = x + (Math.random() - .5) * R * 3, sy = y - R - Math.random() * R, q = R * .22;
      E.stars.insertAdjacentHTML("beforeend", '<path d="M' + sx + " " + (sy - q) + "L" + (sx + q * .3) + " " + (sy - q * .3) + "L" + (sx + q) + " " + sy + "L" + (sx + q * .3) + " " + (sy + q * .3) + "L" + sx + " " + (sy + q) + "L" + (sx - q * .3) + " " + (sy + q * .3) + "L" + (sx - q) + " " + sy + "L" + (sx - q * .3) + " " + (sy - q * .3) + 'Z"/>');
      if (E.stars.children.length > 6) E.stars.removeChild(E.stars.firstChild);
    }
  }
  function webAt(x, y, R) {
    var h = "", N = 10;
    for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2; h += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + Math.cos(a) * R) + '" y2="' + (y + Math.sin(a) * R) + '"/>'; }
    [.35, .6, .85].forEach(function (f) { for (var i = 0; i < N; i++) { var a1 = i / N * Math.PI * 2, a2 = (i + 1) / N * Math.PI * 2; h += '<line x1="' + (x + Math.cos(a1) * R * f) + '" y1="' + (y + Math.sin(a1) * R * f) + '" x2="' + (x + Math.cos(a2) * R * f) + '" y2="' + (y + Math.sin(a2) * R * f) + '"/>'; } });
    E.web.innerHTML = h;
  }
  var SH = [];
  function explode(x, y) {
    SH = []; E.shards.innerHTML = "";
    [].forEach.call(E.web.querySelectorAll("line"), function (l) {
      var x1 = +l.getAttribute("x1"), y1 = +l.getAttribute("y1"), x2 = +l.getAttribute("x2"), y2 = +l.getAttribute("y2"), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = mx - x, dy = my - y, dd = Math.hypot(dx, dy) || 1, sp = 1.5 + Math.random() * 3.5;
      var e = document.createElementNS(NS, "line"); E.shards.appendChild(e);
      SH.push({ e: e, x: mx, y: my, hx: (x2 - x1) / 2, hy: (y2 - y1) / 2, vx: dx / dd * sp, vy: dy / dd * sp - 1.2, r: (Math.random() - .5) * .3, a: 0, o: 1 });
    });
    E.web.setAttribute("opacity", 0);
  }
  function shardStep() {
    SH.forEach(function (s) { s.x += s.vx; s.y += s.vy; s.vy += .1; s.a += s.r; s.o -= .02; var c = Math.cos(s.a), n = Math.sin(s.a), hx = s.hx * c - s.hy * n, hy = s.hx * n + s.hy * c; L_(s.e, s.x - hx, s.y - hy, s.x + hx, s.y + hy); s.e.setAttribute("opacity", Math.max(0, s.o).toFixed(2)); });
    if (SH.length && SH[0].o <= 0) { E.shards.innerHTML = ""; SH = []; }
  }

  /* darbe efekti: kısa süreli yıldız + çizgiler */
  var HITS = [];
  function hitFx(x, y, now) { HITS.push({ x: x, y: y, t: now }); }
  function hitDraw(now) {
    HITS = HITS.filter(function (h) { return now - h.t < 380; });
    var out = "";
    HITS.forEach(function (h) { var k = (now - h.t) / 380, r = 4 + k * 12, q = r * .45, o = (1 - k).toFixed(2);
      out += '<g opacity="' + o + '"><path stroke="none" d="M' + h.x + " " + (h.y - r) + "L" + (h.x + q * .4) + " " + (h.y - q * .4) + "L" + (h.x + r) + " " + h.y + "L" + (h.x + q * .4) + " " + (h.y + q * .4) + "L" + h.x + " " + (h.y + r) + "L" + (h.x - q * .4) + " " + (h.y + q * .4) + "L" + (h.x - r) + " " + h.y + "L" + (h.x - q * .4) + " " + (h.y - q * .4) + 'Z"/>';
      for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2 + .3, r1 = r * 1.2, r2 = r * 1.9; out += '<line x1="' + (h.x + Math.cos(a) * r1).toFixed(1) + '" y1="' + (h.y + Math.sin(a) * r1).toFixed(1) + '" x2="' + (h.x + Math.cos(a) * r2).toFixed(1) + '" y2="' + (h.y + Math.sin(a) * r2).toFixed(1) + '"/>'; }
      out += "</g>"; });
    E.hit.innerHTML = out;
  }
  function lineBox() { var r = host.getBoundingClientRect(); return { y: (hostEdge === "bottom" ? r.bottom : r.top) - .5, l: r.left, r: r.right, top: r.top }; }
  function hideLine(on) {
    if (on) { saved = { bi: host.style.borderImage, bc: host.style.borderTopColor, bb: host.style.borderBottomColor }; host.style.borderImage = "none"; if (hostEdge === "bottom") host.style.borderBottomColor = "transparent"; else host.style.borderTopColor = "transparent"; }
    else if (saved) { host.style.borderImage = saved.bi; host.style.borderTopColor = saved.bc; host.style.borderBottomColor = saved.bb; saved = null; }
  }
  function stop() {
    if (!show) return;
    show = null; cancelAnimationFrame(raf); raf = 0;
    ["door", "arm", "man", "rope", "cloud", "thr", "silk", "spd", "web"].forEach(function (k) { E[k].setAttribute("opacity", 0); });
    E.shards.innerHTML = ""; SH = []; HITS = []; if (E.hit) E.hit.innerHTML = ""; hideLine(false);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!show) return;
    var B = lineBox(), base = B.y;
    if (show.pending) {
      if (base > 90 && base < innerHeight - 30) {                 /* çizgi ekranda görünene kadar bekle */
        X0 = Math.max(0, B.l); X1 = Math.min(innerWidth, B.r); ropeInit();
        show = { t0: now, fly: null }; hideLine(true); E.rope.setAttribute("opacity", 1);
      } else return;
    }
    var t = (now - show.t0) / 1000, span = X1 - X0, mob = span < 640, s = mob ? .8 : .95, ds = mob ? .34 : .42;
    var dx = cl(X0 + span * .22, X0 + 60, X1 - 230), sx = dx + (mob ? 62 : 84);
    var hh = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hh")) || 56);
    var topY = Math.max(hh + 8, base - 240);
    /* kapı yükselir */
    var rise = t < .9 ? ease(seg(t, 0, .9)) : (t < 17.9 ? 1 : 1 - ease(seg(t, 17.9, 18.7)));
    var dh = 58 * ds + 3.5 * ds, shake = 0, hop = 0, bul = 1;
    [[2.4, 0], [3.15, 1], [3.95, 2]].forEach(function (p) { var k = seg(t, p[0], p[0] + .42); if (k > 0 && k < 1) { var e = Math.sin(k * Math.PI); shake = Math.sin(k * Math.PI * 6) * 7 * e; hop = -e * (4 + p[1] * 2); bul = 1 + e * (.28 + p[1] * .08); if (!show["p" + p[1]] && k > .5) { show["p" + p[1]] = 1; kick(dx, 6 + p[1] * 2); } } });
    if (!show.land && t > .9) { show.land = 1; kick(dx, 7); }
    E.door.setAttribute("opacity", t < 18.7 ? 1 : 0);
    E.door.setAttribute("transform", "translate(" + dx.toFixed(1) + " " + (base + ry(dx) - dh * rise + hop).toFixed(1) + ") rotate(" + shake.toFixed(1) + ") scale(" + ds + ")");
    E.dcr.setAttribute("height", (base + ry(dx) + .5 + 10).toFixed(1));
    if (t < 18.7 && rise > .5) load(dx, .55);
    var look = [0, 0], tgt = null;
    if (t < 2.2) look = t < 1.3 ? [-1, 0] : (t < 1.8 ? [1, -.2] : [0, .3]);
    var spX = sx, spY = base - 62, thrOn = 0, spOn = 0, spRot = 0, low = base - 58 * (mob ? .85 : 1);
    /* örümcek iner ve alay eder */
    if (t >= 4.4 && t < 8.4) {
      thrOn = 1; spOn = 1;
      var y0 = topY + 30 + (low - topY - 30) * ease(seg(t, 4.4, 5.6)), bob = t > 5.6 ? Math.sin((t - 5.6) * 5) * 4 : 0;
      var up1 = Math.sin(seg(t, 6.45, 6.95) * Math.PI) * -38, up2 = Math.sin(seg(t, 7.55, 8.05) * Math.PI) * -42, dn = ease(seg(t, 7.95, 8.3)) * 14;
      spY = y0 + bob + up1 + up2 + dn; spX = sx + Math.sin(t * 1.7) * 3; tgt = [spX, spY];
    }
    var lidC = (t > 1.9 && t < 2.05) || (t > 17.4 && t < 17.55) ? 1 : 0;
    /* gözden el uzanır */
    var armOn = 0, ax = 0, ay = 0, hx2 = 0, hy2 = 0, grab = 0, kc = [dx, base + ry(dx) - dh + (-15) * ds + hop];
    var reachTo = function (k, tx, ty) { ax = kc[0]; ay = kc[1]; hx2 = ax + (tx - ax) * k; hy2 = ay + (ty - ay) * k; armOn = 1; };
    if (t >= 6.0 && t < 6.6) reachTo(ease(seg(t, 6.0, 6.6)) * .92, spX, spY + 8);
    else if (t >= 6.6 && t < 7.3) reachTo(.92 - .3 * seg(t, 6.6, 7.0), spX, spY + 30);
    else if (t >= 7.3 && t < 7.8) reachTo(.62 + .33 * ease(seg(t, 7.3, 7.65)), spX, spY + 8);
    else if (t >= 7.8 && t < 8.3) reachTo(.75 + .2 * ease(seg(t, 8.0, 8.3)), spX, spY + 6);
    else if (t >= 8.3 && t < 9.0) { grab = 1; var kp = ease(seg(t, 8.3, 8.9)); spX = sx + (dx + 16 - sx) * kp; spY = (low + 14) + (base - 18 - (low + 14)) * kp; thrOn = 1; spOn = 1; reachTo(1, spX, spY + 6); }
    if (armOn) {
      var mx = (ax + hx2) / 2 + 8, my = (ay + hy2) / 2 + 6;
      E.armp.setAttribute("d", "M" + ax.toFixed(1) + " " + ay.toFixed(1) + "Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + hx2.toFixed(1) + " " + hy2.toFixed(1));
      E.arm.setAttribute("stroke-width", (2.2 * s).toFixed(2));
      E.hand.setAttribute("transform", "translate(" + hx2.toFixed(1) + " " + hy2.toFixed(1) + ") scale(" + s + ")");
      E.fing.setAttribute("d", grab ? "M-2-1-3 2M0-2 0 2M2-1 3 2" : "M-2-1-5-5M0-2 0-7M2-1 5-5");
      tgt = [hx2, hy2];
    }
    E.arm.setAttribute("opacity", armOn);
    /* adam çıkar, örümcek kaçar, kovalamaca */
    var mvis = 0, ex1 = dx - 34 * (mob ? .8 : 1);
    if (t >= 8.9 && t < 9.35) { var kq = seg(t, 8.9, 9.35); mvis = 1; var xx = kc[0] + (ex1 - kc[0]) * kq, yy = kc[1] + (base + ry(ex1) - kc[1]) * kq - Math.sin(kq * Math.PI) * 34; pose(xx, yy, "jump", 0, -1, s * (.3 + .7 * kq)); if (kq > .95 && !show.ml) { show.ml = 1; kick(ex1, 6); } }
    var fx = dx + 16, run0 = 9.6, run1 = 10.9, end = Math.min(X1 - 40, dx + (mob ? 170 : 260));
    if (t >= 9.0 && t < run1) { spOn = 1; thrOn = 0; var kr = ease(seg(t, run0, run1)); spX = fx + (end - fx) * kr; spY = base + ry(spX) - 7 * s; spRot = Math.sin(t * 40) * 8; load(spX, .25); if (!show.sl) { show.sl = 1; kick(fx, 5); } }
    if (t >= 9.35 && t < run1) { mvis = 1; var km = ease(seg(t, 9.5, run1)), mx2 = ex1 + (end - 40 - ex1) * km; if (t < 9.6) pose(ex1, base + ry(ex1), "stand", 0, 1, s); else { pose(mx2, base + ry(mx2), "run", t * 20, 1, s); load(mx2, .35); } tgt = [mx2, base]; }
    /* dövüş (açıkta, ~4,9 sn): M = adamın yeri, S = örümceğin yeri; örümcek sağda */
    var FX = 3.5, f0 = run1, ft = t - f0, M = end - 40;
    var gy = function (x) { return base + ry(x); }, sgy = function (x) { return base + ry(x) - 7 * s; };
    if (t >= f0 && t < f0 + 4.9) {
      spOn = 1; mvis = 1; var sxp = end, syp = sgy(end), rot = 0, mp = "guard", md = 1, mxp = M, silk = 0;
      if (ft < .5) { rot = -seg(ft, 0, .5) * 30; syp -= Math.sin(seg(ft, 0, .5) * Math.PI) * 4; }                       /* örümcek şahlanır */
      else if (ft < 1.1) { var kl = seg(ft, .5, 1.1); sxp = end + (M - 34 - end) * kl; syp = sgy(sxp) - Math.sin(kl * Math.PI) * 46 * s; rot = -30 - kl * 330; mp = ft > .6 ? "duck" : "guard"; if (kl > .97 && !show.l1) { show.l1 = 1; kick(M - 34, 7); } }
      else if (ft < 1.4) { sxp = M - 34; syp = sgy(sxp); mp = "guard"; md = ft < 1.22 ? 1 : -1; }                        /* adam döner */
      else if (ft < 1.75) { var kc2 = ease(seg(ft, 1.4, 1.75)); sxp = M - 34 + 20 * kc2; syp = sgy(sxp); md = -1; mp = ft > 1.55 ? "kick" : "guard"; rot = Math.sin(ft * 40) * 8; }
      else if (ft < 2.3) { var kb2 = ease(seg(ft, 1.75, 2.3)); sxp = M - 14 - 56 * kb2; syp = sgy(sxp) - Math.sin(kb2 * Math.PI) * 18; rot = 120 * kb2 * 3; md = -1; mp = ft < 1.95 ? "kick" : "guard";   /* tekme: örümcek geri savrulur */
        if (!show.h1) { show.h1 = 1; hitFx(M - 16, sgy(M - 16) - 4, now); kick(M - 14, 9); } }
      else if (ft < 2.9) { sxp = M - 70; syp = sgy(sxp); md = -1; silk = seg(ft, 2.3, 2.55); mp = ft > 2.55 ? "hit" : "guard"; rot = -20; }   /* ağ fırlatır, kola dolanır */
      else if (ft < 3.5) { var kt = ease(seg(ft, 2.9, 3.5)); sxp = M - 70 + 46 * kt; syp = sgy(sxp); md = -1; mp = "pull"; silk = 1; rot = Math.sin(ft * 30) * 10; load(sxp, .3); }   /* adam çeker */
      else if (ft < 3.75) { sxp = M - 24; syp = sgy(sxp); md = -1; mp = ft > 3.58 ? "punch" : "pull"; silk = ft < 3.6 ? 1 : 0; if (ft > 3.62 && !show.h2) { show.h2 = 1; hitFx(M - 22, sgy(M - 22) - 6, now); kick(M - 24, 10); } }
      else { spOn = 0; mvis = 0; var cxx = M - 12 + Math.sin(t * 3) * 6, cyy = gy(cxx) - 11 * s * 1.5;                    /* toz bulutu, ağ örülür */
        E.cloud.setAttribute("opacity", 1); cloudDraw(t, cxx, cyy, 10 * s * 1.5); load(cxx, .6);
        if (Math.random() < .25) kick(cxx + (Math.random() - .5) * 30, (Math.random() - .3) * 5);
        show.cx = cxx; show.cy = cyy;
        if (ft > 4.2) { E.web.setAttribute("opacity", (seg(ft, 4.2, 4.7) * .6).toFixed(2)); if (!show.webbed) { show.webbed = 1; webAt(cxx, cyy - 6, 48 * s); } } }
      if (ft < 3.75) { E.cloud.setAttribute("opacity", 0); spX = sxp; spY = syp; spRot = rot; pose(mxp, gy(mxp), mp, t * 14, md, s); load(mxp, .35); load(sxp, .25); tgt = [(sxp + mxp) / 2, base - 10]; }
      else tgt = [show.cx, show.cy];
      if (silk) { var hx3 = mxp - 11 * s, hy3 = gy(mxp) - 24 * s, k5 = Math.min(1, silk), ex = sxp + (hx3 - sxp) * k5, ey = syp + (hy3 - syp) * k5, sag = 8 * (1 - k5) + (ft > 2.9 ? 2 : 6);
        E.silk.setAttribute("d", "M" + sxp.toFixed(1) + " " + syp.toFixed(1) + "Q" + ((sxp + ex) / 2).toFixed(1) + " " + ((syp + ey) / 2 + sag).toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1)); }
      E.silk.setAttribute("opacity", silk ? .9 : 0);
    } else { E.cloud.setAttribute("opacity", 0); E.silk.setAttribute("opacity", 0); }
    hitDraw(now);
    if (t >= 12.3 + FX && !show.exploded) { show.exploded = 1; E.stars.innerHTML = ""; explode(show.cx, show.cy - 6); show.fly = { x: show.cx, y: show.cy, vx: 2.4, vy: -9, a: 0 }; kick(show.cx, 10); }
    if (t >= 12.3 + FX && t < 13.0 + FX) { mvis = 1; pose(show.cx, base + ry(show.cx), "win", t * 14, 1, s); tgt = [show.cx, base]; }
    if (t >= 13.0 + FX && t < 14.0 + FX) { mvis = 1; var kb = ease(seg(t, 13.0 + FX, 13.8 + FX)), bx = show.cx + (ex1 + 6 - show.cx) * kb; pose(bx, base + ry(bx), t < 13.8 + FX ? "run" : "win", t * 20, -1, s); load(bx, .35); tgt = [bx, base]; }
    if (t >= 14.0 + FX && t < 14.45 + FX) { var kj = seg(t, 14.0 + FX, 14.45 + FX), jx = ex1 + 6 + (kc[0] - ex1 - 6) * kj, jy = base + ry(ex1) + (kc[1] - base) * kj - Math.sin(kj * Math.PI) * 30; mvis = 1; pose(jx, jy, "jump", 0, 1, s * (1 - .7 * kj)); }
    E.man.setAttribute("opacity", mvis);
    /* örümcek */
    E.thr.setAttribute("opacity", thrOn); E.spd.setAttribute("opacity", spOn || show.fly ? 1 : 0);
    if (thrOn) L_(E.thr, sx, topY, spX, spY - 6 * s);
    if (spOn) E.spd.setAttribute("transform", "translate(" + spX.toFixed(1) + " " + spY.toFixed(1) + ") rotate(" + spRot.toFixed(1) + ") scale(" + (s * 1.5).toFixed(2) + ")");
    if (show.fly) { var f = show.fly; f.x += f.vx; f.y += f.vy; f.vy += .32; f.a += 20; E.spd.setAttribute("transform", "translate(" + f.x.toFixed(1) + " " + f.y.toFixed(1) + ") rotate(" + f.a + ") scale(" + (s * 1.5).toFixed(2) + ")"); if (f.y > innerHeight + 40) show.fly = null; }
    /* kapıdaki göz */
    if (tgt) { var vx = tgt[0] - dx, vy = tgt[1] - kc[1], vd = Math.hypot(vx, vy) || 1; look = [vx / vd, vy / vd]; }
    E.iris.setAttribute("transform", "translate(" + (look[0] * 5).toFixed(1) + " " + (look[1] * 4).toFixed(1) + ") translate(0 -15) scale(" + bul.toFixed(2) + ") translate(0 15)");
    E.pup.setAttribute("r", bul > 1.05 ? 3.2 : 4.6);
    E.lid.setAttribute("y", (-60 + 46 * (lidC || (rise < 1 && t < 1 ? 1 - rise : 0))).toFixed(1));
    ropeStep(); ropeDraw(base); shardStep();
    if (t >= 19.1) { stop(); if (show === null && typeof onEnd === "function") { var cb = onEnd; onEnd = null; cb(); } }
  }
  var onEnd = null;

  window.Sahne = {
    play: function (el, o) {
      if (RM() || !el || show) return false;
      o = o || {};
      build(); host = el; hostEdge = o.edge || "top"; onEnd = o.done || null;
      show = { pending: 1 };
      if (!raf) raf = requestAnimationFrame(frame);
      return true;
    },
    stop: stop,
    playing: function () { return !!show; }
  };
})();
