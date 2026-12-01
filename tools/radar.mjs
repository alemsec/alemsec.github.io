/* Oltalama Radarı: USOM listesine her gün eklenen YENİ adresleri sınıflandırır.
   Yalnızca sayılar yayınlanır; hiçbir adres, alan adı ya da link kaydedilmez.
   Bir önceki listeyi hatırlamak için alan adlarının 32 bitlik özetleri (usom-iz.bin) saklanır; özetten adres geri çıkarılamaz. */
import { gzipSync, gunzipSync } from "node:zlib";
import { domainToUnicode } from "node:url";

/* Dolandırıcılık temaları: ilk eşleşen kazanır (sıra önemli) */
export const THEMES = [
  ["yatirim", /aselsan|tupras|baykar|halka-?arz|yatirim|borsa|invest|hisse|kazanc|getiri|temettu|varlik-?fonu|varlkfonu|holding|kofinans/],
  ["yargi", /uyap|e-?dava|bilgidava|icra|haciz|mahkeme|savcilik|hgs|ogs|trafik|ceza|vergi|(^|[.-])gib|iade|tebligat|borc|odeme-?birim|sozlesme/],
  ["kamu", /e-?devlet|turkiye-?gov|gov-tr|sgk|mhrs|mhsr|mhes|alo-?182|r[ae]?n?d[ae]?v+u|rnvd|e-?nabiz|nvi|(^|[.-])egm|emniyet|hazine|destek-?odeme|sosyal-?yardim|ailedestek|tobb|tuvturk|tvvt|muayene/],
  ["banka", /ziraat|garanti|akbank|isbank|is-?bankasi|yapikredi|yapi-kredi|halkbank|vakif|vakfank|vakfbank|qnb|finansbank|denizbank|enpara|cepteteb|(^|[.-])teb[.-]|kuveyt|albaraka|ingbank|odeabank|sekerbank|hsbc|papara|ininal|kredi-?karti|kredikarti/],
  ["market", /a-?101|(^|[.-])101[a-z-]|101can|(^|[.-])bim[a-z]{0,3}[.-]|bimtr|bim-?market|migros|carrefour|sokmarket|sok-market|file-?market|tar[a-z]{0,3}k[a-z]{0,3}o?p|tarmkp|koprtf|kooperatif/],
  ["basvuru", /basvur|cepte-?onay|onay-?cepte|mobil-?onay|giris-?onay|kredi-?basvuru/],
  ["kargo", /(^|[.-])ptt|yurtici|yurt-ici|araskargo|aras-kargo|mngkargo|mng-kargo|suratkargo|hepsijet|kargo|teslimat/],
  ["arac", /rent-?a-?car|rentcar|rental|garenta|arac-?kirala|araba-?kirala|arackirala|kirala|(^|[.-])[a-z]{0,8}filo/],
  ["eticaret", /trendyol|hepsiburada|(^|[.-])n11|sahibinden|letgo|dolap|amazon|temu|getir|yemeksepeti|arzum|teknosa|vatanbilgisayar|mediamarkt|cicek|magaza|outlet|butik|avm|alisveris/],
  ["operator", /turkcell|vodafone|turk-?telekom|superonline|fatura/],
  ["sosyal", /instagram|facebook|whatsapp|telegram|tiktok|twitter|youtube|meta-?verif|teams|roblox|steam|discord|microsoft|office365|outlook|icloud|apple-?id/],
  ["kripto", /binance|btcturk|paribu|bitcoin|kripto|crypto|wallet|metamask|airdrop/],
  ["bahis", /bahis|casino|slot|(^|[.-])bet|bet[0-9-]|[0-9-]bet|betting|rulet|deneme-?bonus/],
  ["kampanya", /indirim|firsat|frsat|frst|kmpn|kampanya|hediye|cekilis|kazan|bedava|ucretsiz|bonus|puan|odul|bugune-?ozel|sanslar|ekstra/]
];
/* Taklit edilen markalar/kurumlar (görünen ad, desen) */
export const BRANDS = [
  ["A101", /a-?101|(^|[.-])101[a-z-]|101can/], ["BİM", /(^|[.-])bim[a-z]{0,3}[.-]|bimtr|bim-?market/], ["ŞOK", /sokmarket|sok-market/], ["Migros", /migros/],
  ["Tarım Kredi Market", /tar[a-z]{0,3}k[a-z]{0,3}o?p|tarmkp|koprtf|kooperatif/],
  ["Ziraat Bankası", /ziraat/], ["Garanti BBVA", /garanti/], ["Akbank", /akbank/], ["İş Bankası", /isbank|is-?bankasi/], ["Yapı Kredi", /yapikredi|yapi-kredi/],
  ["Halkbank", /halkbank/], ["VakıfBank", /vakif|vakfank|vakfbank/], ["QNB", /qnb|finansbank/], ["DenizBank", /denizbank/], ["Enpara", /enpara/], ["TEB", /cepteteb|(^|[.-])teb[.-]/],
  ["Kuveyt Türk", /kuveyt/], ["HSBC", /hsbc/], ["Papara", /papara/],
  ["PTT", /(^|[.-])ptt/], ["Yurtiçi Kargo", /yurtici|yurt-ici/], ["Aras Kargo", /araskargo|aras-kargo/], ["MNG Kargo", /mngkargo|mng-kargo/], ["Sürat Kargo", /suratkargo/],
  ["e-Devlet", /e-?devlet|turkiye-?gov/], ["SGK", /sgk/], ["MHRS (randevu)", /mhrs|mhsr|mhes|alo-?182|r[ae]?n?d[ae]?v+u|rnvd/], ["e-Nabız", /e-?nabiz/], ["TÜVTÜRK", /tuvturk|tvvt/],
  ["UYAP / e-Dava", /uyap|e-?dava|bilgidava/], ["HGS / OGS", /hgs|ogs/], ["GİB", /(^|[.-])gib/],
  ["ASELSAN", /aselsan/], ["Tüpraş", /tupras/], ["Baykar", /baykar/], ["Türkiye Varlık Fonu", /varlik-?fonu|varlkfonu/], ["Sabancı", /sabanci/],
  ["Trendyol", /trendyol/], ["Hepsiburada", /hepsiburada/], ["n11", /(^|[.-])n11/], ["Sahibinden", /sahibinden/], ["Temu", /temu/], ["Amazon", /amazon/], ["Arzum", /arzum/], ["Getir", /getir/],
  ["Turkcell", /turkcell/], ["Vodafone", /vodafone/], ["Türk Telekom", /turk-?telekom/],
  ["Instagram", /instagram/], ["WhatsApp", /whatsapp/], ["Facebook", /facebook/], ["Telegram", /telegram/], ["TikTok", /tiktok/], ["Microsoft", /teams|microsoft|office365|outlook/], ["Roblox", /roblox|roblx/],
  ["Binance", /binance/], ["BtcTurk", /btcturk/], ["Paribu", /paribu/]
];
/* Ücretsiz alt alan adı, dinamik DNS ve tünel servisleri: dolandırıcıya alan adı satın almadan adres verir */
export const FREE = /(^|\.)(duckdns\.org|my-homeip\.de|gleeze\.com|ooguy\.com|blogdns\.com|webredirect\.org|trycloudflare\.com|ngrok(-free)?\.(app|io|dev)|github\.io|pages\.dev|workers\.dev|vercel\.app|netlify\.app|web\.app|firebaseapp\.com|onrender\.com|glitch\.me|000webhostapp\.com|weebly\.com|wixsite\.com|blogspot\.com|herokuapp\.com|replit\.(app|dev)|repl\.co|surge\.sh|ddns\.net|hopto\.org|zapto\.org|sytes\.net|servehttp\.com|myftp\.(biz|org)|dynu\.net|freeddns\.org|kesug\.com|rf\.gd|infinityfreeapp\.com|opik\.net|mooo\.com|giize\.com|mywire\.org|ct\.ws|does-it\.net|istmein\.de|from-co\.net|dyndns\.tv|theworkpc\.com|myonlineportal\.ch|chickenkiller\.com|linkpc\.net|serveo\.net|loca\.lt|fly\.dev|azurewebsites\.net|r2\.dev|sites\.google\.com|framer\.(app|website)|webflow\.io|godaddysites\.com|square\.site|ukit\.me|mystrikingly\.com)$/;

export function host(raw) {
  let h = String(raw || "").trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, "").split(/[\/:?#\s]/)[0].replace(/^www\./, "").replace(/\.$/, "");
  return /^[a-z0-9.-]+\.[a-z0-9-]{2,}$/.test(h) && !/^\d+\.\d+\.\d+\.\d+$/.test(h) ? h : "";
}
/* harf oyunu: l→i, 1→i, 0→o, 3→e (lndirim, flrsat, g1ris...) */
const unTrick = h => h.replace(/[l1]/g, "i").replace(/0/g, "o").replace(/3/g, "e");
/* Türkçe karakterli (punycode) adlar okunur hâle getirilip ASCII'ye indirgenir: xn--turkiyevarlkfonu-… → türkiyevarlıkfonu → turkiyevarlikfonu */
const TRMAP = { "ı": "i", "İ": "i", "ş": "s", "ğ": "g", "ü": "u", "ö": "o", "ç": "c", "â": "a", "î": "i", "û": "u" };
const ascii = h => h.includes("xn--") ? domainToUnicode(h).toLowerCase().replace(/[ıİşğüöçâîû]/g, c => TRMAP[c]) : h;
const LURE = /indirim|firsat|giris|basvuru|odeme|kampanya|hediye|onay|guvenli|destek|iade/;
export function classify(h0) {
  const h = ascii(h0); let th = null;
  const u = unTrick(h), trick = u !== h && !LURE.test(h) && LURE.test(u);
  for (const [k, re] of THEMES) if (re.test(h)) { th = k; break; }
  if (!th && u !== h) for (const [k, re] of THEMES) if (re.test(u)) { th = k; break; }
  const src = th && u !== h && !THEMES.some(([, re]) => re.test(h)) ? u : h, br = [];
  for (const [n, re] of BRANDS) if (re.test(src)) br.push(n);
  const tld = "." + h0.split(".").pop();
  /* sınıflanamayan adlarda rastgele üretilmiş görünenler (uzun sayı ya da sesli harfsiz uzun dizi) */
  const rnd = !th && /\d{6,}|[bcdfghjklmnpqrstvwxyz]{5,}/.test(h.split(".")[0]);
  return { th: th || (rnd ? "rastgele" : "diger"), br, trick, free: FREE.test(h0), puny: h0.includes("xn--"), tr: /\.tr$/.test(h0), tld };
}
const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
export function stats(hosts) {
  const th = {}, br = {}, tld = {}; let free = 0, trick = 0, puny = 0, tr = 0;
  for (const h of hosts) {
    const c = classify(h); inc(th, c.th); c.br.forEach(b => inc(br, b)); inc(tld, c.tld);
    if (c.free) free++; if (c.trick) trick++; if (c.puny) puny++; if (c.tr) tr++;
  }
  return { n: hosts.length, th, br: Object.fromEntries(top(br, 15)), tld: Object.fromEntries(top(tld, 6)), free, trick, puny, tr };
}

/* FNV-1a 32 bit */
export function h32(s) { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); } return x >>> 0; }
export function index(hosts) { const a = new Uint32Array(hosts.length); hosts.forEach((h, i) => { a[i] = h32(h); }); return a.sort(); }
function has(a, v) { let lo = 0, hi = a.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m] === v) return true; if (a[m] < v) lo = m + 1; else hi = m - 1; } return false; }
export function diff(prevIdx, hosts) {
  const fresh = []; let kept = 0;
  for (const h of hosts) { if (has(prevIdx, h32(h))) kept++; else fresh.push(h); }
  return { fresh, removed: Math.max(0, prevIdx.length - kept) };
}
export const packIdx = a => gzipSync(Buffer.from(a.buffer, a.byteOffset, a.byteLength));
export function unpackIdx(buf) { try { const b = gunzipSync(buf); return new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); } catch { return null; } }
export function parseList(text) { return [...new Set(String(text || "").split(/\r?\n/).map(host).filter(Boolean))]; }
function fp(idx) { let a = idx.length >>> 0; for (let i = 0; i < idx.length; i += 97) a = (Math.imul(a, 31) + idx[i]) >>> 0; return a.toString(16); }

/* Bir gün = iki ardışık liste arasındaki fark. Kaynak biçimi değişirse (ör. resmî liste ↔ kopya) anormal büyük fark kaydedilmez. */
export function dayFrom(prevIdx, hosts, date) {
  const { fresh, removed } = diff(prevIdx, hosts);
  if (fresh.length > Math.max(5000, hosts.length * 0.02)) return { rebase: true, fresh: fresh.length };
  return { d: date, rm: removed, ...stats(fresh) };
}

/* hosts: güncel liste, date: listenin tarihi (YYYY-MM-DD), old: önceki radar.json, oldIdx: önceki özetler,
   backfill: [{date, hosts}] eskiden yeniye (ilk çalıştırmada geçmişi doldurmak için) */
export function buildRadar({ hosts, date, src, old, oldIdx, backfill = [], log = () => {} }) {
  const idx = index(hosts), f = fp(idx);
  let days = ((old && old.days) || []).slice();
  if (old && old.fp === f && oldIdx) return { radar: { ...old, checked: new Date().toISOString() }, idx: oldIdx, changed: false };
  if (!oldIdx && backfill.length > 1) {
    for (let i = 1; i < backfill.length; i++) {
      const r = dayFrom(index(backfill[i - 1].hosts), backfill[i].hosts, backfill[i].date);
      if (!r.rebase) { days = days.filter(x => x.d !== r.d); days.push(r); }
    }
    log("radar: geçmiş dolduruldu, " + days.length + " gün");
  } else if (oldIdx) {
    const r = dayFrom(oldIdx, hosts, date);
    if (r.rebase) log("radar: kaynak değişti (" + r.fresh + " fark), yeni başlangıç noktası alındı");
    else { days = days.filter(x => x.d !== r.d); days.push(r); log("radar:", date, r.n, "yeni,", r.rm, "çıkan"); }
  } else log("radar: ilk liste kaydedildi, fark yarın görünecek");
  days.sort((a, b) => a.d < b.d ? -1 : 1);
  const all = stats(hosts);
  return {
    radar: { updated: new Date().toISOString(), checked: new Date().toISOString(), listDate: date, src, total: hosts.length, fp: f,
      days: days.slice(-90), all: { th: all.th, br: all.br, free: all.free, trick: all.trick, tr: all.tr } },
    idx, changed: true
  };
}
