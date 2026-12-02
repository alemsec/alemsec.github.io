/* Oltalama Radarı: USOM listesine her gün eklenen YENİ adresleri sınıflandırır.
   Yalnızca sayılar yayınlanır; hiçbir adres, alan adı ya da link kaydedilmez.
   Bir önceki listeyi hatırlamak için alan adlarının 32 bitlik özetleri (usom-iz.bin) saklanır; özetten adres geri çıkarılamaz. */
import { gzipSync, gunzipSync } from "node:zlib";
import { THEMES, BRANDS, FREE, host, classify, stats } from "../assets/radar-sinif.mjs";
export { THEMES, BRANDS, FREE, host, classify, stats };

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

/* iki gün kaydını topla (sayılar ve sayı sözlükleri) */
export function mergeDay(a, b) {
  const o = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (k === "d") continue;
    if (typeof v === "number") o[k] = (o[k] || 0) + v;
    else if (v && typeof v === "object") { const m = { ...(o[k] || {}) }; for (const [kk, vv] of Object.entries(v)) m[kk] = (m[kk] || 0) + vv; o[k] = m; }
  }
  return o;
}

/* Aylık özet (aylık rapor sayfası ve Telegram kanalı için). Günler 90 günde silinir, aylar kalır:
   günlerden hesaplanan ay, eski kayıttan küçükse (günlerin bir kısmı silinmişse) eski kayıt korunur. */
export function monthsFrom(days, oldMonths) {
  const by = {};
  for (const x of days) { const m = x.d.slice(0, 7); by[m] = by[m] ? mergeDay(by[m], x) : { ...x }; by[m].g = (by[m].g || 0) + 1; }
  for (const m of Object.keys(by)) { delete by[m].d; by[m].m = m; by[m].g = days.filter(x => x.d.startsWith(m)).length; }
  for (const o of oldMonths || []) if (!by[o.m] || (o.n || 0) > (by[o.m].n || 0)) by[o.m] = o;
  return Object.values(by).sort((a, b) => a.m < b.m ? -1 : 1).slice(-36);
}

/* hosts: güncel liste, date: listenin tarihi (YYYY-MM-DD), old: önceki radar.json, oldIdx: önceki özetler,
   backfill: [{date, hosts}] eskiden yeniye (ilk çalıştırmada geçmişi doldurmak için) */
export function buildRadar({ hosts, date, src, old, oldIdx, backfill = [], log = () => {} }) {
  const idx = index(hosts), f = fp(idx);
  let days = ((old && old.days) || []).slice();
  if (old && old.fp === f && oldIdx) return { radar: { ...old, months: old.months || monthsFrom(old.days || []), checked: new Date().toISOString() }, idx: oldIdx, changed: false };
  if (!oldIdx && backfill.length > 1) {
    for (let i = 1; i < backfill.length; i++) {
      const r = dayFrom(index(backfill[i - 1].hosts), backfill[i].hosts, backfill[i].date);
      if (!r.rebase) { days = days.filter(x => x.d !== r.d); days.push(r); }
    }
    log("radar: geçmiş dolduruldu, " + days.length + " gün");
  } else if (oldIdx) {
    const r = dayFrom(oldIdx, hosts, date);
    if (r.rebase) log("radar: kaynak değişti (" + r.fresh + " fark), yeni başlangıç noktası alındı");
    else {
      /* aynı gün içinde birden çok güncelleme olabilir: o günün sayılarına eklenir, üzerine yazılmaz */
      const same = days.find(x => x.d === r.d);
      days = days.filter(x => x.d !== r.d); days.push(same ? mergeDay(same, r) : r);
      log("radar:", date, r.n, "yeni,", r.rm, "çıkan");
    }
  } else log("radar: ilk liste kaydedildi, fark yarın görünecek");
  days.sort((a, b) => a.d < b.d ? -1 : 1);
  const all = stats(hosts);
  const months = monthsFrom(days, old && old.months);
  return {
    radar: { updated: new Date().toISOString(), checked: new Date().toISOString(), listDate: date, src, total: hosts.length, fp: f,
      days: days.slice(-90), months, all: { th: all.th, br: all.br, free: all.free, trick: all.trick, tr: all.tr } },
    idx, changed: true
  };
}
