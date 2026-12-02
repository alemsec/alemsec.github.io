// ═══════════════════════════════════════════════════════════════════
// alemSecurity · SAATLİK VERİ TOPLAYICI  (GitHub Actions çalıştırır: .github/workflows/veri.yml)
// Kullanım:  node tools/veri.mjs <çıktı-klasörü> [önceki-klasör]
// Yazdığı dosyalar:
//   haber.json : son 48 saatin gerçekten önemli siber güvenlik haberleri (başlık + kaynak + link)
//   canli.json : sayılar: fidye iddiaları (grup/ülke bazında, kurban adı YOK),
//                ENISA EUVD ve (anahtar varsa) VulnCheck sömürülen açık özetleri,
//                USOM zararlı bağlantı sayıları (adres YOK; sadece kategori/uzantı sayıları)
// Bir kaynak açılmazsa önceki çalışmadan kalan veri korunur. Dış paket kullanılmaz (Node 20+).
// İsteğe bağlı GitHub "secrets": RANSOMWARE_LIVE_KEY, VULNCHECK_KEY, ABUSECH_KEY, ANTHROPIC_API_KEY
// ═══════════════════════════════════════════════════════════════════
import { writeFile, readFile, mkdir } from "node:fs/promises";
import * as R from "./radar.mjs";
import { join } from "node:path";

const OUT = process.argv[2] || "out", PREV = process.argv[3] || "";
const UA = "alemSecurity-veri/1.0 (+https://alemsec.github.io)";
const NOW = Date.now();
const log = (...a) => console.log("[veri]", ...a);

async function get(url, opt = {}, tries = 2) {
  for (let n = 0; n < tries; n++) {
    try {
      const r = await fetch(url, { method: opt.body ? "POST" : "GET", body: opt.body, headers: { "User-Agent": UA, ...(opt.headers || {}) }, signal: AbortSignal.timeout(25000) });
      if (r.ok) return opt.json ? await r.json() : await r.text();
      log(url, "HTTP", r.status);
      if (r.status === 401 || r.status === 403 || r.status === 404) return null;
    } catch (e) { log(url, String(e.message || e)); }
    await new Promise(r => setTimeout(r, 1500));
  }
  return null;
}
async function prev(name) { if (!PREV) return null; try { return JSON.parse(await readFile(join(PREV, name), "utf8")); } catch { return null; } }

/* ── 1. Haberler ─────────────────────────────────────────────────── */
export const FEEDS = [
  ["The Hacker News", "https://feeds.feedburner.com/TheHackersNews"],
  ["BleepingComputer", "https://www.bleepingcomputer.com/feed/"],
  ["SecurityWeek", "https://www.securityweek.com/feed/"],
  ["The Record", "https://therecord.media/feed"],
  ["Krebs on Security", "https://krebsonsecurity.com/feed/"],
  ["Dark Reading", "https://www.darkreading.com/rss.xml"],
  ["Help Net Security", "https://www.helpnetsecurity.com/feed/"],
  ["CISA", "https://www.cisa.gov/cybersecurity-advisories/all.xml"]
];
const ent = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&#8217;|&rsquo;/g, "'").replace(/&#8216;|&lsquo;/g, "'").replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&#8211;|&ndash;/g, "–").replace(/&#8212;|&mdash;/g, "—").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, " ").trim();
const tag = (x, t) => { const m = x.match(new RegExp("<" + t + "[^>]*>([\\s\\S]*?)</" + t + ">", "i")); return m ? ent(m[1]) : ""; };
export function parseFeed(xml, src) {
  const out = [];
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const it of items) {
    const t = tag(it, "title");
    let u = tag(it, "link");
    if (!u) { const m = it.match(/<link[^>]*href="([^"]+)"/i); if (m) u = m[1]; }
    const d = Date.parse(tag(it, "pubDate") || tag(it, "published") || tag(it, "updated") || tag(it, "dc:date"));
    const desc = tag(it, "description") || tag(it, "summary");
    if (t && /^https:\/\//.test(u) && d) out.push({ t: t.slice(0, 200), u, src, d, x: desc.slice(0, 400) });
  }
  return out;
}
const STOP = new Set("a an the of to in on for and or with by from as at is are be new how why what this that its your you after over into about amid via up out more than says said report reports security cyber".split(" "));
const words = s => s.toLowerCase().replace(/[^a-z0-9\- ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
const cves = s => (s.match(/CVE-\d{4}-\d{4,7}/gi) || []).map(c => c.toUpperCase());
const KW = [
  [/zero[- ]day|0-day/i, 4, "0-day"], [/actively exploited|exploited in the wild|under active (attack|exploitation)/i, 4, "exploited"],
  [/known exploited|\bKEV\b/i, 3, "KEV"], [/ransomware/i, 2, "ransomware"], [/breach|data leak|leaked|stolen data|exposed/i, 2, "breach"],
  [/\bAPT\d*\b|state[- ]sponsored|nation[- ]state|espionage/i, 2, "APT"], [/supply[- ]chain/i, 2, "supply-chain"],
  [/critical|remote code execution|\bRCE\b|wormable/i, 2, ""], [/emergency (patch|update)|out-of-band/i, 2, ""],
  [/botnet|wiper|backdoor|malware/i, 1, ""], [/T[uü]rkiye|Turkey|Turkish|Iran|Israel|Middle East|Gulf|Saudi|UAE/i, 1, "ortadoğu"]
];
const JUNK = /webinar|sponsored|podcast|\bdeal\b|discount|giveaway|buyer'?s guide|top \d+|best .* (of|for) 20\d\d|how to (choose|pick)|week in review|funding|raises \$|acquires|hiring|job|award/i;
export function rank(all) {
  const recent = all.filter(i => NOW - i.d < 48 * 3600e3 && i.d <= NOW + 3600e3 && !JUNK.test(i.t));
  const cl = [];
  for (const i of recent) {
    const w = new Set(words(i.t)), c = cves(i.t + " " + i.x);
    let hit = null;
    for (const k of cl) {
      if (c.some(x => k.cves.has(x))) { hit = k; break; }
      let inter = 0; w.forEach(x => { if (k.w.has(x)) inter++; });
      const j = inter / (w.size + k.w.size - inter || 1);
      if (j >= .34 || inter >= 4) { hit = k; break; }
    }
    if (hit) { hit.items.push(i); w.forEach(x => hit.w.add(x)); c.forEach(x => hit.cves.add(x)); }
    else cl.push({ items: [i], w, cves: new Set(c) });
  }
  const ORDER = FEEDS.map(f => f[0]);
  const scored = cl.map(k => {
    const srcs = new Set(k.items.map(i => i.src)), txt = k.items.map(i => i.t + " " + i.x).join(" ");
    let s = (srcs.size - 1) * 3, tags = [];
    for (const [re, w, tg] of KW) if (re.test(txt)) { s += w; if (tg) tags.push(tg); }
    const best = k.items.slice().sort((a, b) => ORDER.indexOf(a.src) - ORDER.indexOf(b.src))[0];
    return { t: best.t, u: best.u, src: best.src, d: new Date(Math.max(...k.items.map(i => i.d))).toISOString(), n: srcs.size, tags: [...new Set(tags)].slice(0, 3), s };
  }).sort((a, b) => b.s - a.s || Date.parse(b.d) - Date.parse(a.d));
  /* önce gerçekten önemli olanlar; az kalırsa kalan en yüksek puanlılarla 8'e tamamlanır (akış boş kalmasın) */
  let keep = scored.filter(x => x.s >= 4).slice(0, 12);
  if (keep.length < 8) keep = keep.concat(scored.filter(x => x.s < 4).slice(0, 8 - keep.length));
  return keep.map(({ s, ...r }) => r);
}
/* Başlıkları Türkçeye çevirir. Her başlık yalnızca bir kez çevrilir: önceki çeviriler link üzerinden yeniden kullanılır.
   Sağlayıcı sırası: ANTHROPIC_API_KEY varsa Claude; yoksa GitHub Models (iş akışının kendi belirteci, ek anahtar gerekmez).
   Hiçbiri çalışmazsa haber İngilizce başlıkla yayınlanır (sitede "EN" işaretiyle). */
const TR_SYS = "Sen siber güvenlik haberlerini İngilizceden Türkçeye çeviren deneyimli bir teknik çevirmensin. "
  + "Kurallar: doğal ve akıcı Türkçe yaz, kelimesi kelimesine çevirme; şirket, ürün, zararlı yazılım, tehdit grubu adlarını ve CVE kodlarını olduğu gibi bırak; "
  + "yaygın terimleri Türkçe karşılığıyla yaz (ransomware: fidye yazılımı, data breach: veri ihlali, zero-day: sıfırıncı gün açığı, exploit: istismar, patch: yama, "
  + "vulnerability: zafiyet/açık, phishing: oltalama, supply chain attack: tedarik zinciri saldırısı, threat actor: tehdit aktörü); sayıları ve para birimlerini koru; "
  + "başlığa yorum, ek bilgi veya tırnak ekleme. Yanıt olarak yalnızca, girişle aynı sırada ve aynı uzunlukta bir JSON dizisi ver (örn. [\"...\", \"...\"]).";
export function parseTrReply(txt, n) {
  const m = String(txt || "").match(/\[[\s\S]*\]/); if (!m) return null;
  try { const a = JSON.parse(m[0]); if (Array.isArray(a) && a.length === n && a.every(x => typeof x === "string" && x.trim())) return a.map(x => x.trim().slice(0, 300)); } catch {}
  return null;
}
async function askModel(titles) {
  const user = JSON.stringify(titles);
  const ak = process.env.ANTHROPIC_API_KEY, gt = process.env.GITHUB_TOKEN;
  const tries = [];
  if (ak) tries.push(async () => {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: AbortSignal.timeout(60000),
      headers: { "content-type": "application/json", "x-api-key": ak, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.TR_MODEL || "claude-haiku-5-5", max_tokens: 1500, system: TR_SYS, messages: [{ role: "user", content: user }] }) });
    if (!r.ok) throw new Error("Anthropic HTTP " + r.status);
    const j = await r.json(); return j.content && j.content[0] && j.content[0].text;
  });
  /* Google Gemini: AI Studio'dan ücretsiz anahtar (kart gerekmez). Ücretsiz katmanda gönderilen metin Google'ın ürün geliştirmesinde kullanılabilir;
     burada yalnızca herkese açık haber başlıkları gönderiliyor. */
  const gk = process.env.GEMINI_API_KEY;
  if (gk) for (const model of [process.env.GEMINI_MODEL, "gemini-flash-lite-latest", "gemini-flash-latest"].filter(Boolean)) tries.push(async () => {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", { method: "POST", signal: AbortSignal.timeout(60000),
      headers: { "content-type": "application/json", "x-goog-api-key": gk },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: TR_SYS }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 2000 } }) });
    const raw = await r.text();
    if (!r.ok) throw new Error("Gemini " + model + " HTTP " + r.status + " " + raw.slice(0, 120).replace(/\s+/g, " "));
    let j; try { j = JSON.parse(raw); } catch { throw new Error("Gemini " + model + " JSON değil"); }
    return ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || "").join("");
  });
  if (gt) for (const model of [process.env.TR_MODEL_GH, "openai/gpt-4.1", "openai/gpt-4o"].filter(Boolean)) tries.push(async () => {
    const r = await fetch("https://models.github.ai/inference/chat/completions", { method: "POST", signal: AbortSignal.timeout(60000),
      headers: { "content-type": "application/json", authorization: "Bearer " + gt, accept: "application/json" },
      body: JSON.stringify({ model, temperature: 0.2, max_tokens: 1500, messages: [{ role: "system", content: TR_SYS }, { role: "user", content: user }] }) });
    const raw = await r.text();
    if (!r.ok) throw new Error("GitHub Models " + model + " HTTP " + r.status + " " + raw.slice(0, 120).replace(/\s+/g, " "));
    let j; try { j = JSON.parse(raw); } catch { throw new Error("GitHub Models " + model + " JSON değil: " + raw.slice(0, 120).replace(/\s+/g, " ")); }
    return j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  });
  for (const t of tries) {
    try { const out = parseTrReply(await t(), titles.length); if (out) return out; log("çeviri: yanıt biçimi geçersiz"); } catch (e) { log("çeviri:", String(e.message || e)); }
  }
  /* son çare: anahtarsız makine çevirisi (kalitesi daha düşük ama başlık İngilizce kalmaz) */
  const mm = await myMemory(titles);
  if (mm) { log("çeviri: MyMemory kullanıldı (" + mm.filter(Boolean).length + "/" + titles.length + ")"); return mm; }
  const mt = await machineTr(titles);
  if (mt) { log("çeviri: makine çevirisi kullanıldı"); return mt; }
  return null;
}
/* MyMemory: anahtarsız, ücretsiz (adressiz günde ~5.000, MYMEMORY_EMAIL verilirse ~50.000 karakter).
   Başlık başına bir istek; çevrilemeyen başlık İngilizce kalır, ötekiler yine Türkçe olur. */
export function mmText(j) {
  const t = j && j.responseData && j.responseData.translatedText, st = j && Number(j.responseStatus);
  if (!t || (st && st !== 200) || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR/i.test(t)) return null;
  return String(t).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim().slice(0, 300) || null;
}
async function myMemory(titles) {
  const em = process.env.MYMEMORY_EMAIL, out = [];
  for (const t of titles) {
    const q = String(t).replace(/\s+/g, " ").slice(0, 450);
    const j = await get("https://api.mymemory.translated.net/get?langpair=en%7Ctr&q=" + encodeURIComponent(q) + (em ? "&de=" + encodeURIComponent(em) : ""), { json: true }, 1);
    const s = mmText(j); out.push(s);
    if (!s && j && /MYMEMORY WARNING/i.test(JSON.stringify(j))) { log("çeviri: MyMemory günlük sınırı doldu"); break; }
    await new Promise(r => setTimeout(r, 350));
  }
  while (out.length < titles.length) out.push(null);
  return out.some(Boolean) ? out : null;
}
/* Tüm başlıklar tek istekte, satır satır: başlık başına istek atınca paylaşılan Actions IP'leri hemen 429 alıyor */
export function splitMt(j, n) {
  const s = Array.isArray(j) && Array.isArray(j[0]) ? j[0].map(x => (x && x[0]) || "").join("") : "";
  const a = s.split("\n").map(x => x.trim()).filter(Boolean);
  return a.length === n ? a.map(x => x.slice(0, 300)) : null;
}
async function machineTr(titles) {
  const q = titles.map(t => String(t).replace(/\s+/g, " ")).join("\n");
  for (let n = 0; n < 3; n++) {
    const j = await get("https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=tr&dt=t", { json: true, headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" }, body: "q=" + encodeURIComponent(q) }, 1);
    const out = splitMt(j, titles.length); if (out) return out;
    await new Promise(r => setTimeout(r, 4000 * (n + 1)));
  }
  return null;
}
export async function translate(items, old) {
  const cache = new Map(((old && old.items) || []).filter(x => x.tr).map(x => [x.u, x.tr]));
  items.forEach(x => { if (cache.has(x.u)) x.tr = cache.get(x.u); });
  const todo = items.filter(x => !x.tr);
  if (!todo.length) return items;
  const out = await askModel(todo.map(x => x.t));
  if (out) todo.forEach((x, i) => { if (out[i]) x.tr = out[i]; });
  log("çeviri:", out ? out.filter(Boolean).length + "/" + todo.length + " başlık çevrildi" : "yapılamadı, İngilizce kalacak", "(önbellekten " + (items.length - todo.length) + ")");
  return items;
}
async function news(old) {
  const res = await Promise.all(FEEDS.map(async ([src, url]) => { const x = await get(url); return x ? parseFeed(x, src) : []; }));
  const all = res.flat();
  log("haber: kaynaklardan", res.map((r, i) => FEEDS[i][0] + "=" + r.length).join(", "));
  if (!all.length) return null;
  /* Türkiye ile ilgili haberler: başlıkta VEYA kısa özette geçenler. Uluslararası güvenlik basını Türkiye'yi nadiren yazdığı için
     eski çalışmalardan kalanlar da 30 gün boyunca saklanır (kaynak akışları yalnızca son birkaç günü tutar). */
  const TRRE = /T[uü]rkiye|Turkey|Turkish|Istanbul|İstanbul|Ankara|TR-CERT|\bUSOM\b|\bBTK\b/i, seen = new Set(), DAYS = 30;
  const fresh = all.filter(x => TRRE.test(x.t + " " + x.x) && NOW - x.d < DAYS * 864e5).map(x => ({ t: x.t, u: x.u, src: x.src, d: new Date(x.d).toISOString() }));
  const kept = ((old && old.tr) || []).filter(x => x && /^https:\/\//.test(x.u) && NOW - Date.parse(x.d) < DAYS * 864e5);
  const trk = [...fresh, ...kept].filter(x => !seen.has(x.u) && seen.add(x.u)).sort((a, b) => Date.parse(b.d) - Date.parse(a.d)).slice(0, 10);
  log("haber: Türkiye ile ilgili", fresh.length, "yeni,", kept.length, "saklanan →", trk.length);
  const items = rank(all), oldAll = { items: [...((old && old.items) || []), ...((old && old.tr) || [])] };
  await translate([...items, ...trk], oldAll);
  return { updated: new Date(NOW).toISOString(), items, tr: trk };
}

/* ── 2. Fidye iddiaları: SADECE sayılar (kurban adları kaydedilmez) ── */
const ME = ["TR", "IR", "IQ", "SY", "LB", "IL", "PS", "JO", "SA", "AE", "QA", "KW", "BH", "OM", "YE", "EG"];
export function ransomAgg(list) {
  const g = {}, c = {}, me = {}, trg = {}, trd = {}; let n = 0, from = Infinity, to = 0;
  for (const v of list) {
    const d = Date.parse(v.discovered || v.attackdate || v.published || v.date || "");
    if (!d || NOW - d > 31 * 864e5) continue;
    n++; from = Math.min(from, d); to = Math.max(to, d);
    const grp = String(v.group || v.group_name || "?").toLowerCase().slice(0, 40), cc = String(v.country || "").toUpperCase().slice(0, 2);
    g[grp] = (g[grp] || 0) + 1;
    if (/^[A-Z]{2}$/.test(cc)) { c[cc] = (c[cc] || 0) + 1; if (ME.includes(cc)) me[cc] = (me[cc] || 0) + 1; }
    if (cc === "TR") { trg[grp] = (trg[grp] || 0) + 1; const sec = String(v.activity || v.sector || "").slice(0, 40); if (sec && sec !== "Not Found") trd[sec] = (trd[sec] || 0) + 1; }
  }
  const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
  return n ? { n, days: Math.max(1, Math.min(31, Math.ceil((NOW - from) / 864e5))), from: new Date(from).toISOString(), to: new Date(to).toISOString(), groups: top(g, 10), countries: top(c, 12), me: top(me, 16), tr: { n: c.TR || 0, groups: top(trg, 6), sectors: top(trd, 6) } } : null;
}
async function ransom() {
  const key = process.env.RANSOMWARE_LIVE_KEY, d = new Date(NOW), prevM = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1));
  const ym = x => x.getUTCFullYear() + "/" + String(x.getUTCMonth() + 1).padStart(2, "0");
  const pick = r => { const l = Array.isArray(r) ? r : r && (r.victims || r.data || r.results); return Array.isArray(l) && l.length ? l : null; };
  const H = { "X-API-KEY": key, Accept: "application/json" };
  /* "son 100 kurban" yalnızca ~3 günü kapsıyor: son 30 günü görmek için bu ve geçen ayın tam listeleri de alınır.
     Yol adları değişirse sıradaki denenir; hiçbiri açılmazsa elde kalan liste kullanılır ve sitede gerçek gün sayısı yazar. */
  const sets = [];
  const recent = (key && pick(await get("https://api-pro.ransomware.live/victims/recent?order=discovered", { json: true, headers: H }, 1)))
    || pick(await get("https://api.ransomware.live/v2/recentvictims", { json: true }));
  if (recent) sets.push(recent);
  for (const m of [d, prevM]) {
    const tries = [];
    if (key) tries.push(["https://api-pro.ransomware.live/victims/" + ym(m), H], ["https://api-pro.ransomware.live/victims/" + m.getUTCFullYear() + "/" + (m.getUTCMonth() + 1), H]);
    tries.push(["https://api.ransomware.live/v2/victims/" + ym(m), {}], ["https://api.ransomware.live/v2/victims/" + m.getUTCFullYear() + "/" + (m.getUTCMonth() + 1), {}]);
    for (const [u, h] of tries) { const l = pick(await get(u, { json: true, headers: h }, 1)); if (l) { sets.push(l); log("fidye: aylık liste", ym(m), l.length); break; } }
  }
  if (!sets.length) return null;
  /* aynı kayıt iki listede olabilir: grup + kurum + tarih bileşimiyle tekilleştir (anahtar sonuçta saklanmaz) */
  const seen = new Set(), list = [];
  for (const v of sets.flat()) { const k = [v.group || v.group_name, v.victim || v.post_title || v.name, v.discovered || v.attackdate || v.published].join("|"); if (!seen.has(k)) { seen.add(k); list.push(v); } }
  const a = ransomAgg(list);
  if (a) log("fidye:", list.length, "kayıt,", a.days, "günü kapsıyor");
  return a;
}

/* ── 2b. USOM (TR-CERT) zararlı bağlantılar: SADECE sayılar (adresler kaydedilmez) ── */
export function usomAgg(models, total, prevTotal) {
  const d24 = [], cat = {}, tld = {}, lvl = {};
  let d7 = 0;
  for (const m of models) {
    const d = Date.parse(String(m.date || "").replace(" ", "T") + (/[zZ+]/.test(m.date || "") ? "" : "+03:00"));
    if (!d) continue;
    const age = NOW - d;
    if (age < 7 * 864e5) d7++;
    if (age < 864e5) d24.push(m);
    if (age < 7 * 864e5) {
      const c = String(m.desc || m.type || "?").slice(0, 40); cat[c] = (cat[c] || 0) + 1;
      const h = String(m.url || "").replace(/^[a-z]+:\/\//i, "").split(/[\/:?#]/)[0].toLowerCase(), t = h.includes(".") ? "." + h.split(".").pop() : "";
      if (/^\.[a-z]{2,12}$/.test(t)) tld[t] = (tld[t] || 0) + 1;
      if (m.criticality_level != null) lvl[m.criticality_level] = (lvl[m.criticality_level] || 0) + 1;
    }
  }
  const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
  return { total: total || null, d24: d24.length, d7, cats: top(cat, 6), tlds: top(tld, 6), delta: prevTotal && total ? total - prevTotal : null, src: "USOM" };
}
/* Türkiye'deki oltalama/dolandırıcılık temaları: alan adında geçen sözcüklere göre (adresin kendisi kaydedilmez) */
export const THEMES = [
  ["banka", /ziraat|garanti|akbank|isbank|is-bank|yapikredi|yapi-kredi|halkbank|vakif|qnb|finansbank|denizbank|enpara|teb-|kuveyt|albaraka|ingbank|odeabank|sekerbank/],
  ["edevlet", /e-?devlet|turkiye-?gov|edevlet|gov-tr|egm-|nvi-|sgk-|mhrs/],
  ["kargo", /ptt|yurtici|yurt-ici|araskargo|aras-kargo|mngkargo|mng-kargo|suratkargo|kargo/],
  ["bahis", /bahis|casino|slot|bet[0-9-]|[0-9-]bet|betting|rulet/],
  ["ceza", /hgs|ogs|trafik|ceza|vergi|gib-|iade|e-?haciz/],
  ["eticaret", /trendyol|hepsiburada|n11|sahibinden|letgo|amazon|temu|getir|yemeksepeti/],
  ["sosyal", /instagram|facebook|whatsapp|telegram|tiktok|twitter|youtube/],
  ["kripto", /binance|btcturk|paribu|bitcoin|kripto|crypto|wallet|metamask/]
];
export function usomList(urls, ips) {
  const tld = {}, th = {}; let trn = 0;
  for (const raw of urls) {
    const h = raw.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split(/[\/:?#]/)[0]; if (!h) continue;
    const t = h.includes(".") ? "." + h.split(".").pop() : "";
    if (/^\.[a-z]{2,12}$/.test(t)) tld[t] = (tld[t] || 0) + 1;
    if (/\.tr$/.test(h)) trn++;
    for (const [k, re] of THEMES) if (re.test(h)) { th[k] = (th[k] || 0) + 1; break; }
  }
  const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
  return { domains: urls.length, ips: ips, tlds: top(tld, 6), trDomains: trn, themes: top(th, 8) };
}
let USOM_RAW = null;
/* GitHub kopyasının son birkaç günlük sürümleri: listenin gerçek tarihi ve radarın ilk geçmişi için */
async function mirrorCommits() {
  const h = process.env.GITHUB_TOKEN ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN } : {};
  const j = await get("https://api.github.com/repos/elliotwutingfeng/USOM-Blocklists/commits?path=urls.txt&per_page=6", { json: true, headers: { Accept: "application/vnd.github+json", ...h } }, 2);
  return Array.isArray(j) ? j.map(c => ({ sha: c.sha, date: String((c.commit && c.commit.committer && c.commit.committer.date) || "").slice(0, 10) })).filter(c => c.sha && c.date) : [];
}
const trDay = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
async function usomRadar() {
  if (!USOM_RAW) return null;
  const hosts = R.parseList(USOM_RAW.text);
  if (hosts.length < 100000) { log("radar: liste çok kısa (" + hosts.length + "), atlandı"); return null; }
  const old = await prev("radar.json");
  let oldIdx = null; try { oldIdx = PREV ? R.unpackIdx(await readFile(join(PREV, "usom-iz.bin"))) : null; } catch {}
  if (oldIdx && (!old || !old.fp)) oldIdx = null;
  /* güncel aynadan eski kopyaya geçici düşüşte radara dokunma: kaynak değişince fark anlamsızlaşır */
  if (old && old.src === "ayna" && USOM_RAW.src === "kopya") { log("radar: ayna açılmadı, eski kopya radar için kullanılmadı"); return null; }
  /* kaynak değiştiyse (ör. kopya → ayna) iki liste karşılaştırılamaz: yeni başlangıç noktası al, eski günler kalır */
  if (old && old.src && old.src !== USOM_RAW.src) { log("radar: kaynak", old.src, "→", USOM_RAW.src, ", fark bir sonraki güncellemede"); oldIdx = null; }
  let date = trDay(NOW), backfill = [];
  if (USOM_RAW.src === "kopya") {
    const cs = await mirrorCommits();
    if (cs[0]) date = cs[0].date;
    if (!oldIdx && cs.length > 1) {
      const olds = cs.slice(1).reverse();
      const texts = await Promise.all(olds.map(c => get("https://raw.githubusercontent.com/elliotwutingfeng/USOM-Blocklists/" + c.sha + "/urls.txt")));
      backfill = olds.map((c, i) => texts[i] ? { date: c.date, hosts: R.parseList(texts[i]) } : null).filter(Boolean);
      backfill.push({ date, hosts });
    }
  }
  return R.buildRadar({ hosts, date, src: USOM_RAW.src, old, oldIdx, backfill, log });
}
async function usom(prevTotal, prevU) {
  const models = []; let total = 0;
  /* USOM'un listesi artık Siber Güvenlik Başkanlığı'nda (siberguvenlik.gov.tr); eski adres de denenir */
  for (const base of ["https://siberguvenlik.gov.tr", "https://www.usom.gov.tr"]) {
    for (let p = 1; p <= 10; p++) {
      const r = await get(base + "/api/address/index?page=" + p, { json: true, headers: { Accept: "application/json" } }, 1);
      const arr = r && (r.models || r.data || r.items);
      if (!Array.isArray(arr) || !arr.length) break;
      total = r.totalCount || r.total || total;
      models.push(...arr);
      const last = Date.parse(String(arr[arr.length - 1].date || "").replace(" ", "T") + "+03:00");
      if (last && NOW - last > 7 * 864e5) break;
    }
    if (models.length) break;
  }
  let out = models.length ? usomAgg(models, total, prevTotal) : null;
  /* Türkiye dışından erişim kapalıysa: GitHub'daki günlük kopya (elliotwutingfeng/USOM-Blocklists) */
  const M = "https://raw.githubusercontent.com/elliotwutingfeng/USOM-Blocklists/main/";
  /* önce resmî metin listesi (Türkiye dışından kapalı olabilir), sonra GitHub kopyası */
  const off = await get("https://www.usom.gov.tr/url-list.txt", {}, 1);
  const offOk = off && off.split("\n").length > 100000;
  /* sonra gün içinde birkaç kez güncellenen ayna (flerabt/siberguvenlik, kritiklik 4-10 = listenin tamamına yakını).
     Dört parçanın hepsi gelmezse kullanılmaz; yarım liste radarda sahte "yeni adres" sayılırdı. */
  let ayna = null;
  if (!offOk) {
    const F = "https://raw.githubusercontent.com/flerabt/siberguvenlik/main/4/";
    const parts = await Promise.all([1, 2, 3, 4].map(i => get(F + "domainplusurllist_" + i + ".txt")));
    if (parts.every(x => x && x.length > 1000)) {
      const t = parts.join("\n");
      if (t.split("\n").length > 100000) ayna = { text: t, ips: await get(F + "iplist_1.txt") };
    }
  }
  const [ut, it] = await Promise.all([offOk ? off : ayna ? ayna.text : get(M + "urls.txt"), ayna && ayna.ips ? ayna.ips : get(M + "ips.txt")]);
  if (ut) USOM_RAW = { text: ut, src: offOk ? "resmi" : ayna ? "ayna" : "kopya" };
  if (ut) {
    const urls = ut.split(/\r?\n/).filter(l => l.trim()), ipn = it ? it.split(/\r?\n/).filter(l => l.trim()).length : null;
    const L = usomList(urls, ipn), n = urls.length + (ipn || 0);
    if (!out) out = { total: n, d24: null, d7: null, cats: [], tlds: L.tlds, delta: null, src: "USOM / Siber Güvenlik Başkanlığı (" + (ayna ? "güncel ayna" : "GitHub kopyası") + ")" };
    out.list = L;
    /* günlük toplam geçmişi: son 30 gün; fark buradan hesaplanır */
    const day = new Date(NOW).toISOString().slice(0, 10), hist = ((prevU && prevU.hist) || []).filter(x => x[0] !== day);
    hist.push([day, n]); out.hist = hist.slice(-30);
    const y = out.hist.length > 1 ? out.hist[out.hist.length - 2][1] : null;
    if (out.delta == null && y != null) out.delta = n - y;
    if (!out.total) out.total = n;
  }
  return out;
}

/* ── 2c. abuse.ch: botnet komuta sunucuları (Feodo), zararlı dağıtan adresler (URLhaus), göstergeler (ThreatFox)
   SADECE sayılar ve zararlı yazılım aile adları kaydedilir; IP/adres yayınlanmaz. ABUSECH_KEY varsa başlıkta gönderilir. */
const objList = j => Array.isArray(j) ? j : j && typeof j === "object" ? Object.values(j).flat() : [];
export function feodoAgg(list) {
  const m = {}, c = {}; let n = 0, on = 0;
  for (const x of list) { n++; if (String(x.status || "").toLowerCase() === "online") on++; const f = String(x.malware || "?").slice(0, 30), cc = String(x.country || "").toUpperCase(); m[f] = (m[f] || 0) + 1; if (/^[A-Z]{2}$/.test(cc)) c[cc] = (c[cc] || 0) + 1; }
  const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
  return n ? { n, online: on, malware: top(m, 6), countries: top(c, 8), tr: c.TR || 0 } : null;
}
export function famAgg(list, dateKey, famKey, hours) {
  const f = {}; let n = 0;
  for (const x of list) { const ds = String(x[dateKey] || "").replace(/\s*UTC$/i, "").replace(" ", "T"), d = Date.parse(ds + (/[zZ+]/.test(ds) ? "" : "Z")); if (!d || NOW - d > hours * 36e5) continue; n++; const k = famKey(x); if (k) f[k] = (f[k] || 0) + 1; }
  return n ? { n, top: Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 8) } : null;
}
async function abuse() {
  const k = process.env.ABUSECH_KEY;
  /* 2025'ten beri abuse.ch'in tüm API'leri ücretsiz Auth-Key ister. Feodo engelleme listesi anahtarsız da açılır. */
  const h = k ? { "Auth-Key": k } : {}, jh = { ...h, "Content-Type": "application/json" }, fh = { ...h, "Content-Type": "application/x-www-form-urlencoded" };
  if (!k) log("abuse.ch: ABUSECH_KEY yok, yalnızca Feodo denenecek");
  const [fe, uh, tf, mb] = await Promise.all([
    get("https://feodotracker.abuse.ch/downloads/ipblocklist.json", { json: true, headers: h }),
    k ? get("https://urlhaus-api.abuse.ch/v1/urls/recent/", { json: true, headers: h }) : null,
    k ? get("https://threatfox-api.abuse.ch/api/v1/", { json: true, headers: jh, body: JSON.stringify({ query: "get_iocs", days: 2 }) }) : null,
    k ? get("https://mb-api.abuse.ch/api/v1/", { json: true, headers: fh, body: "query=get_recent&selector=time" }) : null
  ]);
  const uhKey = x => String(x.threat || "").replace(/_/g, " ").slice(0, 30) + (Array.isArray(x.tags) && x.tags[0] ? " · " + String(x.tags[0]).slice(0, 24) : "");
  const arr = (j, key) => j && Array.isArray(j[key]) ? j[key] : null;
  const uhl = arr(uh, "urls"), tfl = arr(tf, "data"), mbl = arr(mb, "data");
  if (uh && !uhl) log("abuse.ch urlhaus yanıtı:", String(uh.query_status || "").slice(0, 40), "alanlar:", Object.keys(uh).slice(0, 6).join(","));
  if (uhl) log("abuse.ch urlhaus:", uhl.length, "kayıt, ilk tarih:", String((uhl[0] || {}).dateadded || "-").slice(0, 30));
  if (tf && !tfl) log("abuse.ch threatfox yanıtı:", String(tf.query_status || "").slice(0, 40));
  if (mb && !mbl) log("abuse.ch bazaar yanıtı:", String(mb.query_status || "").slice(0, 40));
  const out = {
    feodo: fe ? feodoAgg(objList(fe)) : null,
    /* uç nokta zaten son 3 günü verir; tarih biçimi değişirse pencere yerine tüm listeyi say */
    urlhaus: uhl && uhl.length ? (famAgg(uhl, "dateadded", uhKey, 72) || famAgg(uhl.map(x => ({ ...x, dateadded: new Date(NOW).toISOString() })), "dateadded", uhKey, 72)) : null,
    threatfox: tfl ? famAgg(tfl, "first_seen", x => String(x.malware_printable || x.malware || "").slice(0, 30), 48) : null,
    bazaar: mbl ? bazaarAgg(mbl) : null
  };
  if (out.urlhaus) out.urlhaus.online = uhl.filter(x => x.url_status === "online").length;
  log("abuse.ch:", "feodo", !!out.feodo, "urlhaus", !!out.urlhaus, "threatfox", !!out.threatfox, "bazaar", !!out.bazaar);
  return out.feodo || out.urlhaus || out.threatfox || out.bazaar ? out : null;
}
/* MalwareBazaar: son 60 dakikada paylaşılan örnekler; yalnızca aile ve dosya türü sayıları (hash yayınlanmaz) */
export function bazaarAgg(list) {
  const f = {}, t = {}; let n = 0;
  for (const x of list) { n++; const s = String(x.signature || "").slice(0, 30); if (s && s !== "null") f[s] = (f[s] || 0) + 1; const ft = String(x.file_type || "").toLowerCase().slice(0, 10); if (ft) t[ft] = (t[ft] || 0) + 1; }
  const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
  return n ? { n, fam: top(f, 8), types: top(t, 6) } : null;
}

/* ── 2d. EPSS (FIRST.org, anahtarsız): CISA KEV'e son eklenen açıkların önümüzdeki 30 günde istismar edilme olasılığı ── */
async function epss() {
  const kev = await get("https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json", { json: true });
  const v = kev && Array.isArray(kev.vulnerabilities) ? kev.vulnerabilities : null;
  if (!v) return null;
  const recent = v.slice().sort((a, b) => String(b.dateAdded).localeCompare(String(a.dateAdded))).slice(0, 40);
  const r = await get("https://api.first.org/data/v1/epss?cve=" + recent.map(x => x.cveID).join(","), { json: true });
  const sc = {}; ((r && r.data) || []).forEach(x => { sc[x.cve] = [+x.epss, +x.percentile]; });
  const rows = recent.filter(x => sc[x.cveID]).map(x => ({ cve: x.cveID, v: String(x.vendorProject || "").slice(0, 30), p: String(x.product || "").slice(0, 40), d: x.dateAdded, e: sc[x.cveID][0], pc: sc[x.cveID][1], rw: String(x.knownRansomwareCampaignUse || "").toLowerCase() === "known" }));
  if (!rows.length) return null;
  rows.sort((a, b) => b.e - a.e);
  return { top: rows.slice(0, 8), n: rows.length, src: "FIRST EPSS + CISA KEV" };
}

/* ── 3. Sömürülen açıklar: ENISA EUVD (anahtarsız) ve VulnCheck KEV (anahtar varsa) ── */
const topVend = (arr, f, k = 8) => { const o = {}; arr.forEach(x => { const v = f(x); if (v) o[v] = (o[v] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k); };
async function enisa() {
  const r = await get("https://euvdservices.enisa.europa.eu/api/search?exploited=true&size=100&page=0", { json: true })
    || await get("https://euvdservices.enisa.europa.eu/api/vulnerabilities?exploited=true&size=100&page=0", { json: true });
  const items = r && (r.items || r.content || (Array.isArray(r) ? r : null));
  if (!items || !items.length) return null;
  const vend = x => ((x.enisaIdVendor || [])[0] || {}).vendor?.name || "";
  return { total: r.total || items.length, recent30: items.filter(x => NOW - Date.parse(x.exploitedSince || x.datePublished || "") < 30 * 864e5).length, vendors: topVend(items, x => String(vend(x)).slice(0, 40)), src: "ENISA EUVD" };
}
async function vulncheck() {
  const key = process.env.VULNCHECK_KEY;
  if (!key) return null;
  const r = await get("https://api.vulncheck.com/v3/index/vulncheck-kev?limit=500&sort=date_added&order=desc", { json: true, headers: { Authorization: "Bearer " + key } });
  const d = r && r.data;
  if (!Array.isArray(d)) return null;
  return {
    total: (r._meta && (r._meta.total_documents || r._meta.total)) || d.length,
    rw: d.filter(x => String(x.knownRansomwareCampaignUse || "").toLowerCase() === "known").length,
    recent30: d.filter(x => NOW - Date.parse(x.date_added || "") < 30 * 864e5).length,
    vendors: topVend(d, x => String(x.vendorProject || "").slice(0, 40)), src: "VulnCheck KEV"
  };
}

/* ── çalıştır ── */
if (import.meta.url === "file://" + process.argv[1]) {
  await mkdir(OUT, { recursive: true });
  const ph = await prev("haber.json"), pc = (await prev("canli.json")) || {};
  const [h, rw, en, vc, us, ab, ep] = await Promise.all([news(ph), ransom(), enisa(), vulncheck(), usom(pc.usom && pc.usom.total, pc.usom), abuse(), epss()]);
  const haber = h && h.items.length ? h : ph || { updated: null, items: [] };
  const canli = { updated: new Date(NOW).toISOString(), ransom: rw || pc.ransom || null, enisa: en || pc.enisa || null, vulncheck: vc || pc.vulncheck || null, usom: us || pc.usom || null, abuse: ab || pc.abuse || null, epss: ep || pc.epss || null };
  const rd = await usomRadar().catch(e => { log("radar hata:", String(e.message || e)); return null; });
  const pr = await prev("radar.json");
  if (rd) { await writeFile(join(OUT, "radar.json"), JSON.stringify(rd.radar)); await writeFile(join(OUT, "usom-iz.bin"), R.packIdx(rd.idx)); }
  else if (pr && PREV) { /* liste alınamadıysa öncekiler korunur */
    await writeFile(join(OUT, "radar.json"), JSON.stringify(pr));
    try { await writeFile(join(OUT, "usom-iz.bin"), await readFile(join(PREV, "usom-iz.bin"))); } catch {}
  }
  await writeFile(join(OUT, "haber.json"), JSON.stringify(haber));
  await writeFile(join(OUT, "canli.json"), JSON.stringify(canli));
  log("yazıldı:", haber.items.length, "haber,", (haber.tr || []).length, "Türkiye haberi;", "fidye", !!canli.ransom, "enisa", !!canli.enisa, "vulncheck", !!canli.vulncheck, "usom", !!canli.usom, "abuse.ch", !!canli.abuse, "epss", !!canli.epss, "radar", rd ? (rd.radar.days.length + " gün, liste " + rd.radar.listDate) : "yok");
}
