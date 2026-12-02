#!/usr/bin/env node
/* Siteyi bilgisayarında açmak için küçük sunucu:  node tools/sunucu.mjs   →  http://localhost:8000
   GitHub Pages gibi davranır: /gateway adresi gateway.html dosyasını açar, olmayan sayfa 404.html'i gösterir. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = +(process.env.PORT || process.argv[2] || 8000);
const TUR = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
  ".xml": "application/xml", ".mp4": "video/mp4", ".webm": "video/webm", ".bin": "application/octet-stream",
};

function bul(u) {
  let p = path.normalize(decodeURIComponent(u.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) return null;
  for (const c of [f, path.join(f, "index.html"), f + ".html"]) {
    try { if (fs.statSync(c).isFile()) return c; } catch {}
  }
  return null;
}

http.createServer((req, res) => {
  const f = bul(req.url);
  const dosya = f || path.join(ROOT, "404.html");
  res.writeHead(f ? 200 : 404, { "Content-Type": TUR[path.extname(dosya).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(dosya).pipe(res);
}).listen(PORT, () => console.log(`alemSecurity → http://localhost:${PORT}   (durdurmak için Ctrl+C)`));
