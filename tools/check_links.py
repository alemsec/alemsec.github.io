#!/usr/bin/env python3
"""Ölü link kontrolü.

Kullanım (sitenin ana klasöründe):   python3 tools/check_links.py
  data/links.js dosyasındaki her adresi dener, sorunlu olanları link-raporu.txt dosyasına yazar.
  403 / 429 = site botları engelliyor olabilir (ölü olmayabilir), elle bak.
Bu araç siteyi etkilemez; sadece senin bilgisayarında çalışır."""
import re, sys, urllib.request, urllib.error, concurrent.futures as cf

src = open("data/links.js", encoding="utf-8").read()
body = src.split("String.raw`", 1)[1].rsplit("`", 1)[0]
urls = []
for line in body.splitlines():
    s = line.strip()
    if not s or s.startswith("#"):
        continue
    u = s.split("|")[0].strip()
    urls.append(u if u.startswith("http") else "https://" + u)

def chk(u):
    for m in ("HEAD", "GET"):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, method=m, headers={"User-Agent": "Mozilla/5.0 (link-check)"}), timeout=12)
            return u, r.status
        except urllib.error.HTTPError as e:
            if m == "GET" or e.code not in (403, 405, 501):
                return u, e.code
        except Exception as e:
            if m == "GET":
                return u, type(e).__name__

with cf.ThreadPoolExecutor(16) as ex:
    res = list(ex.map(chk, urls))
bad = [(u, c) for u, c in res if not (isinstance(c, int) and c < 400)]
open("link-raporu.txt", "w", encoding="utf-8").write("\n".join("%s  %s" % (c, u) for u, c in sorted(bad, key=lambda x: str(x[1]))))
print(len(urls), "link,", len(bad), "sorunlu -> link-raporu.txt")
