/* Oltalama Radarı sınıflandırması: hem veri işi (tools/radar.mjs) hem tarayıcı (assets/tehdit.js) kullanır.
   Yalnızca alan adının içindeki sözcüklere bakar; hiçbir adres kaydedilmez ya da gösterilmez. */
/* punycode (RFC 3492) çözücü: xn--turkiyevarlkfonu-kqc → türkiyevarlıkfonu */
function puny(s) {
  const B = 36, d = c => c - 48 < 10 ? c - 22 : c - 65 < 26 ? c - 65 : c - 97 < 26 ? c - 97 : B;
  let n = 128, i = 0, bias = 72, out = [], k = s.lastIndexOf("-");
  if (k > 0) out = [...s.slice(0, k)].map(c => c.charCodeAt(0));
  for (let p = k > 0 ? k + 1 : 0; p < s.length;) {
    const oi = i;
    for (let w = 1, t = B; ; t += B) {
      if (p >= s.length) return s;
      const dg = d(s.charCodeAt(p++)); if (dg >= B) return s;
      i += dg * w; const tt = t <= bias ? 1 : t >= bias + 26 ? 26 : t - bias;
      if (dg < tt) break; w *= B - tt;
    }
    let dl = i - oi; dl = Math.floor(oi === 0 ? dl / 700 : dl / 2); dl += Math.floor(dl / (out.length + 1));
    let kk = 0; while (dl > 455) { dl = Math.floor(dl / 35); kk += B; } bias = kk + Math.floor(36 * dl / (dl + 38));
    n += Math.floor(i / (out.length + 1)); i %= out.length + 1; out.splice(i++, 0, n);
  }
  return String.fromCodePoint(...out);
}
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
const ascii = h => h.includes("xn--") ? h.split(".").map(p => p.startsWith("xn--") ? puny(p.slice(4)) : p).join(".").toLowerCase().replace(/[ıİşğüöçâîû]/g, c => TRMAP[c]) : h;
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

