/* ═══════════════════════════════════════════════════════════════════
   alemSecurity · 404 OYUNU: "Örümceği yakala"
   Çöp adam koşar, önünde bir örümcek kaçar. Engelleri atladıkça (ya da eğilerek geçtikçe) örümceğe yaklaşırsın;
   yakalayınca örümcek ipine tutunup kaçar ve bir sonraki seviye başlar (daha hızlı, yeni engeller).
   Kontroller: Boşluk / ↑ / W ya da dokunma = zıpla · ↓ / S ya da aşağı kaydırma = eğil · Esc = duraklat
   En yüksek skor tarayıcıda saklanır (localStorage "oyun404"). Dış kütüphane yok.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";
if (window.top !== window.self) { try { window.top.location.replace(window.location.href); } catch (e) { document.documentElement.style.display = "none"; } }
/* dil: sitenin seçimi (lg) ya da tarayıcı dili */
var l = null; try { l = localStorage.getItem("lg"); } catch (e) {}
if (l !== "tr" && l !== "en") l = /^tr/i.test(navigator.language) ? "tr" : "en";
var TX = {
  tr: { m: "Aradığın sayfa bulunamadı. Taşınmış ya da henüz yayınlanmamış olabilir. Beklerken örümceği yakalamayı dene.", start: "Başlamak için boşluk tuşuna bas ya da dokun", over: "Yakalandın! Tekrar için boşluk / dokun", lvl: "SEVİYE", best: "EN İYİ", up: "Yakaladın! Seviye ", pause: "Duraklatıldı", help: "Boşluk / ↑ zıpla · ↓ eğil · telefonda dokun: zıpla, aşağı kaydır: eğil", home: "Ana sayfaya dön", aria: "Örümcek kovalama oyunu" },
  en: { m: "Page not found. It may have moved or isn’t published yet. Try catching the spider while you’re here.", start: "Press space or tap to start", over: "Caught! Space / tap to retry", lvl: "LEVEL", best: "BEST", up: "Caught it! Level ", pause: "Paused", help: "Space / ↑ jump · ↓ duck · on phones tap to jump, swipe down to duck", home: "Back to the home page", aria: "Spider chase game" }
}[l];
document.documentElement.lang = l;
var $ = function (id) { return document.getElementById(id); };
$("m").textContent = TX.m; $("hint").textContent = TX.help; $("home").textContent = TX.home;
var cv = $("g"), g = cv.getContext("2d");
cv.setAttribute("aria-label", TX.aria);

/* mantıksal boyut: 640 × 180; ekrana göre ölçeklenir */
var LW = 640, LH = 180, GY = 150, DPR = 1, SC = 1;
function size() {
  var w = Math.min(cv.parentNode.clientWidth, 680); LW = w < 520 ? 420 : 640; SC = w / LW; DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = w + "px"; cv.style.height = LH * SC + "px"; cv.width = Math.round(w * DPR); cv.height = Math.round(LH * SC * DPR);
  draw();
}

var best = 0; try { best = +localStorage.getItem("oyun404") || 0; } catch (e) {}
var S, man, spi, obs, fx, bits, state = "idle", last = 0, msg = 0, msgT = "";
function reset() {
  S = { lvl: 1, speed: 5.2, dist: 0, score: 0, gap: 330, next: 60, cleared: 0 };
  man = { x: 70, y: GY, vy: 0, duck: false, ph: 0, air: false };
  spi = { x: 70 + 330, y: GY, ph: 0, hop: 0, silk: 0, throwAt: 140 };
  obs = []; fx = [];
  man.x = LW < 600 ? 50 : 70; spi.x = man.x + 330 * (LW / 640); S.gap = S.g0 = 330 * (LW / 640);
  bits = []; for (var i = 0; i < 14; i++) bits.push({ x: Math.random() * LW, y: 18 + Math.random() * 80, s: (Math.random() * 255 | 0).toString(16).padStart(2, "0"), v: .25 + Math.random() * .5 });
}
reset();

/* seviyeye göre engel üret */
function spawn() {
  var L = S.lvl, r = Math.random(), x = LW + 20;
  if (L >= 2 && r < .28) obs.push({ k: "bug", x: x, y: GY - 10, w: 26, h: 10 });                                  /* yerde sürünen böcek: zıpla */
  else if (L >= 3 && r < .45) { obs.push({ k: "wall", x: x, y: GY - 26, w: 14, h: 26 }); obs.push({ k: "wall", x: x + 18, y: GY - 34, w: 14, h: 34 }); }  /* çift duvar */
  else if (L >= 4 && r < .6) obs.push({ k: "pkt", x: x, y: GY - 58, w: 22, h: 14, vy: 0 });                        /* uçan paket: eğil */
  else { var h = 22 + Math.random() * (L >= 2 ? 18 : 10); obs.push({ k: "wall", x: x, y: GY - h, w: 16, h: h }); }  /* güvenlik duvarı */
  var minGap = Math.max(46, 92 - L * 6), base = minGap + Math.random() * 70;
  S.next = base * (S.speed / 5.2) * .9;
}
/* örümcek arada bir geriye ağ topu fırlatır (seviye 2+): baş hizasında gelir, eğilmek gerekir */
function webShot() { obs.push({ k: "web", x: spi.x - 8, y: GY - 44, w: 14, h: 14, v: 2.2 + S.lvl * .25 }); }

function jump() { if (state === "lvl") return; if (state !== "run") return go(); if (!man.air) { man.vy = -10.4; man.air = true; man.duck = false; } }
function duck(on) { if (state !== "run") return; man.duck = on; if (on && man.air) man.vy += 3; }
function go() { if (state === "run") return; if (state === "over" || state === "idle") reset(); state = "run"; last = 0; requestAnimationFrame(loop); }
function pause() { if (state === "run") { state = "pause"; draw(); } else if (state === "pause") { state = "run"; last = 0; requestAnimationFrame(loop); } }

function hit(a, b, s) { s = s || 3; return a.x + s < b.x + b.w && a.x + a.w - s > b.x && a.y + s < b.y + b.h && a.y + a.h - s > b.y; }
function box() { var h = man.duck && !man.air ? 22 : 38; return { x: man.x - 7, y: man.y - h, w: 15, h: h }; }

function loop(ts) {
  if (state !== "run" && state !== "lvl") return;
  var dt = last ? Math.min(2.5, (ts - last) / 16.7) : 1; last = ts;
  update(dt); draw();
  requestAnimationFrame(loop);
}
function update(dt) {
  var sp = S.speed * dt;
  bits.forEach(function (b) { b.x -= b.v * dt * (S.speed / 5); if (b.x < -20) { b.x = LW + 10; b.y = 18 + Math.random() * 80; } });
  if (state === "lvl") {                                     /* seviye geçişi: örümcek ipine tutunup yukarı çıkar */
    spi.silk += 3.2 * dt; man.ph += .3 * dt; fx.forEach(function (f) { f.t += dt; });
    if ((msg -= dt) <= 0) { state = "run"; spi.silk = 0; spi.x = man.x + S.gap; obs = []; S.next = 80; }
    return;
  }
  /* çöp adam */
  man.vy += .62 * dt; man.y += man.vy * dt; if (man.y >= GY) { man.y = GY; man.vy = 0; man.air = false; }
  man.ph += .32 * dt * (S.speed / 5);
  /* örümcek: arayı korur, engelin üstünden seker */
  spi.ph += .5 * dt; spi.x += ((man.x + S.gap) - spi.x) * .06 * dt;
  var near = obs.some(function (o) { return o.k !== "web" && o.x > spi.x - 6 && o.x < spi.x + 28; });
  spi.hop = near ? Math.min(30, spi.hop + 4 * dt) : Math.max(0, spi.hop - 3 * dt);
  if (S.lvl >= 2 && (spi.throwAt -= dt) <= 0) { webShot(); spi.throwAt = Math.max(70, 220 - S.lvl * 22) + Math.random() * 120; }
  /* engeller */
  if ((S.next -= sp) <= 0) spawn();
  var b = box();
  for (var i = obs.length - 1; i >= 0; i--) {
    var o = obs[i];
    o.x -= (o.k === "web" ? sp + o.v * dt : sp);
    if (o.k === "pkt") o.y = GY - 58 + Math.sin((o.x + S.dist) / 30) * 3;
    if (hit(b, o, o.k === "web" ? 4 : 3)) return die();
    if (!o.done && o.x + o.w < man.x - 8) { o.done = true; S.cleared++; S.gap -= o.k === "web" ? 26 : 18 + S.lvl * 1.5; S.score += o.k === "web" ? 25 : 10; }
    if (o.x < -40) obs.splice(i, 1);
  }
  S.dist += sp; S.score += sp * .05; S.speed += .0009 * dt;
  if (S.gap < 34) levelUp();
}
function levelUp() {
  S.lvl++; S.score += 100 * S.lvl; S.gap = S.g0 = Math.max(250, 340 - S.lvl * 8) * (LW / 640); S.speed = 5.2 + (S.lvl - 1) * .85;
  state = "lvl"; msg = 75; msgT = TX.up + S.lvl;
  fx = []; for (var i = 0; i < 16; i++) fx.push({ x: spi.x, y: GY - 10, a: Math.random() * 6.28, v: 1 + Math.random() * 2.5, t: 0 });
}
function die() {
  state = "over"; var sc = S.score | 0;
  if (sc > best) { best = sc; try { localStorage.setItem("oyun404", String(best)); } catch (e) {} }
  draw();
}

/* ── çizim ── */
function stick(x, y, ph, duck, air, dead) {
  g.save(); g.translate(x, y); g.strokeStyle = dead ? "#ff4d6d" : "#e1eaf5"; g.lineWidth = 2.4; g.lineCap = g.lineJoin = "round";
  var leg = air ? .55 : Math.sin(ph) * .85, arm = Math.sin(ph + 3.14), hy = duck ? -20 : -33, lean = duck ? 6 : 3;
  g.beginPath();
  g.moveTo(0, -12); g.lineTo(Math.sin(leg) * 9, -12 + Math.cos(leg) * 7); g.lineTo(Math.sin(leg) * 9 + 3, 0);
  g.moveTo(0, -12); g.lineTo(-Math.sin(leg) * 9, -12 + Math.cos(leg) * 7); g.lineTo(-Math.sin(leg) * 9 + 3, air ? -3 : 0);
  g.moveTo(0, -12); g.lineTo(lean, hy + 5);
  g.moveTo(lean * .8, hy + 9); g.lineTo(lean + arm * 7 + 3, hy + 15); g.lineTo(lean + arm * 7 + 9, hy + 12);
  g.moveTo(lean * .8, hy + 9); g.lineTo(lean - arm * 7, hy + 15); g.lineTo(lean - arm * 7 + 5, hy + 18);
  g.stroke(); g.beginPath(); g.arc(lean + 1, hy, 5, 0, 6.29); g.stroke();
  g.restore();
}
function spider(x, y, ph, s) {                              /* yandan görünüş: dizler gövdenin üstünde, ayaklar yerde */
  g.save(); g.translate(x, y); g.scale(s || 1, s || 1); g.lineCap = g.lineJoin = "round";
  for (var layer = 0; layer < 2; layer++) {
    g.strokeStyle = layer ? "#c9a45c" : "rgba(201,164,92,.5)"; g.lineWidth = layer ? 1.6 : 1.3; g.beginPath();
    for (var i = 0; i < 4; i++) { var o = Math.sin(ph + i * 1.7 + layer * 3.14) * 2.6, kx = -9 + i * 6 + (layer ? 1.5 : -1.5), fx2 = -15 + i * 9 + o;
      g.moveTo(-2 + i * 2, -8); g.lineTo(kx, -17 - Math.abs(o) * .6); g.lineTo(fx2, 0); }
    g.stroke();
  }
  g.strokeStyle = "#c9a45c"; g.lineWidth = 1.4; g.fillStyle = "#0b1018";
  g.beginPath(); g.ellipse(-4, -9, 7.5, 5.5, -.15, 0, 6.29); g.fill(); g.stroke();
  g.beginPath(); g.arc(6, -8, 3.8, 0, 6.29); g.fill(); g.stroke();
  g.fillStyle = "#ff3b4e"; g.beginPath(); g.arc(8, -9.2, 1, 0, 6.29); g.arc(8.3, -7, .9, 0, 6.29); g.fill();
  g.restore();
}
function draw() {
  g.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0); g.clearRect(0, 0, LW, LH);
  /* arka planda süzülen onaltılık baytlar */
  g.font = "600 10px ui-monospace,Menlo,Consolas,monospace"; g.fillStyle = "rgba(46,168,255,.16)";
  bits.forEach(function (b) { g.fillText(b.s, b.x, b.y); });
  /* zemin */
  g.strokeStyle = "rgba(201,164,92,.55)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, GY + .5); g.lineTo(LW, GY + .5); g.stroke();
  g.fillStyle = "rgba(201,164,92,.28)"; for (var i = 0; i < 26; i++) { var gx = ((i * 53 - S.dist * .999) % LW + LW) % LW; g.fillRect(gx, GY + 5 + (i % 3) * 4, 2 + (i % 4), 1); }
  /* engeller */
  obs.forEach(function (o) {
    if (o.k === "wall") { g.fillStyle = "#0d2747"; g.strokeStyle = "#2ea8ff"; g.lineWidth = 1.2; g.fillRect(o.x, o.y, o.w, o.h); g.strokeRect(o.x + .5, o.y + .5, o.w - 1, o.h - 1);
      g.beginPath(); for (var y = o.y + 6; y < o.y + o.h; y += 6) { g.moveTo(o.x, y); g.lineTo(o.x + o.w, y); } g.globalAlpha = .45; g.stroke(); g.globalAlpha = 1; }
    else if (o.k === "bug") { g.fillStyle = "#3ddc97"; g.beginPath(); g.ellipse(o.x + 13, o.y + 6, 12, 5, 0, 0, 6.29); g.fill(); g.strokeStyle = "#3ddc97"; g.lineWidth = 1.2; g.beginPath(); for (var k = 0; k < 4; k++) { var lx = o.x + 5 + k * 5, wv = Math.sin(S.dist / 6 + k) * 2; g.moveTo(lx, o.y + 8); g.lineTo(lx - 2 + wv, o.y + 11); } g.stroke(); }
    else if (o.k === "pkt") { g.fillStyle = "#b58cff"; g.fillRect(o.x, o.y, o.w, o.h); g.fillStyle = "#050b17"; g.font = "700 8px ui-monospace,monospace"; g.fillText("0x", o.x + 4, o.y + 10); }
    else if (o.k === "web") { g.strokeStyle = "rgba(225,234,245,.85)"; g.lineWidth = 1; g.beginPath(); var cx0 = o.x + 7, cy0 = o.y + 7; for (var a = 0; a < 6; a++) { g.moveTo(cx0, cy0); g.lineTo(cx0 + Math.cos(a) * 8, cy0 + Math.sin(a) * 8); } g.stroke(); g.beginPath(); g.arc(cx0, cy0, 4.5, 0, 6.29); g.arc(cx0, cy0, 7, 0, 6.29); g.stroke();
      g.strokeStyle = "rgba(225,234,245,.25)"; g.beginPath(); g.moveTo(o.x + 14, cy0); g.lineTo(o.x + 30, cy0); g.stroke(); }
  });
  /* örümcek (seviye geçişinde ipine tutunup yukarı çıkar) */
  if (state === "lvl") { g.strokeStyle = "rgba(225,234,245,.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(spi.x + 2, 0); g.lineTo(spi.x + 2, GY - 14 - spi.silk); g.stroke(); }
  spider(spi.x, GY - spi.hop - (state === "lvl" ? spi.silk : 0), spi.ph, 1.1);
  fx.forEach(function (f) { g.fillStyle = "rgba(201,164,92," + Math.max(0, 1 - f.t / 40) + ")"; g.fillRect(f.x + Math.cos(f.a) * f.v * f.t, f.y + Math.sin(f.a) * f.v * f.t - f.t * .4, 2, 2); });
  stick(man.x, man.y, man.ph, man.duck && !man.air, man.air, state === "over");
  /* üst bilgi */
  g.textAlign = "right"; g.font = "600 11px ui-monospace,Menlo,Consolas,monospace";
  g.fillStyle = "#7f97b5"; g.fillText(TX.best + " " + String(best).padStart(5, "0"), LW - 12, 18);
  g.fillStyle = "#c9a45c"; g.fillText(TX.lvl + " " + S.lvl + "   " + String(S.score | 0).padStart(5, "0"), LW - 12, 34);
  /* yakalama çubuğu: örümceğe ne kadar yaklaştın */
  var pr = Math.max(0, Math.min(1, 1 - (S.gap - 34) / (S.g0 - 34)));
  g.textAlign = "left"; g.fillStyle = "rgba(201,164,92,.18)"; g.fillRect(12, 12, 120, 5); g.fillStyle = "#ff4d6d"; g.fillRect(12, 12, 120 * pr, 5);
  /* ortadaki mesaj */
  var t = state === "idle" ? TX.start : state === "over" ? TX.over : state === "pause" ? TX.pause : state === "lvl" ? msgT : "";
  if (t) { g.textAlign = "center"; g.font = "600 13px ui-monospace,Menlo,Consolas,monospace"; var w = g.measureText(t).width + 24;
    g.fillStyle = "rgba(5,11,23,.85)"; g.fillRect(LW / 2 - w / 2, 62, w, 28); g.strokeStyle = state === "over" ? "#ff4d6d" : "#c9a45c"; g.strokeRect(LW / 2 - w / 2 + .5, 62.5, w - 1, 27);
    g.fillStyle = state === "over" ? "#ff8095" : "#e1eaf5"; g.fillText(t, LW / 2, 81); }
  g.textAlign = "left";
}

/* ── kontroller ── */
document.addEventListener("keydown", function (e) {
  if (e.target.closest && e.target.closest("a,input,textarea")) return;
  var k = e.key;
  if (k === " " || k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); if (!e.repeat) jump(); }
  else if (k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); duck(true); }
  else if (k === "Escape" || k === "p" || k === "P") pause();
});
document.addEventListener("keyup", function (e) { if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") duck(false); });
var ty = null, swiped = false;
cv.addEventListener("pointerdown", function (e) { ty = e.clientY; swiped = false; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", function (e) { if (ty != null && e.clientY - ty > 24 && !swiped) { swiped = true; duck(true); } });
cv.addEventListener("pointerup", function () { if (swiped) duck(false); else jump(); ty = null; });
cv.addEventListener("pointercancel", function () { duck(false); ty = null; });
document.addEventListener("visibilitychange", function () { if (document.hidden && state === "run") pause(); });
window.addEventListener("resize", size);
size();
})();
