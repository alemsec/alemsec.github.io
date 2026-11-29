/* ════════════════════════════════════════════════════════════════
   METİNLER  ·  sitedeki TÜM yazılar burada, Türkçe ve İngilizce yan yana
   ════════════════════════════════════════════════════════════════
   Biçim:   "anahtar": { tr: "Türkçe yazı", en: "English text" },

   • Bir yazıyı değiştirmek için sadece tr: veya en: içindeki metni düzelt.
   • HTML'deki  data-i18n="anahtar"  bu dosyadaki aynı anahtarı gösterir.
   • Yeni metin: HTML'e data-i18n="yeni.anahtar" ekle, buraya satırını yaz.
   • **kalın** yazmak istersen ** işaretleri kullan (sadece sorumluluk penceresinde).
   • Metnin içinde çift tırnak lazımsa  \"  yaz.  Her satır virgülle biter.
   • Linklerin "!" açıklamaları burada DEĞİL, data/links.js içinde.
   ════════════════════════════════════════════════════════════════ */
window.TEXTS = {

  /* ── ÜST MENÜ ── */
  "soon": { tr: "Yakında", en: "Soon" },
  "nav.about": { tr: "Hakkımda", en: "About" },
  "nav.vision": { tr: "Vizyon", en: "Vision" },
  "nav.blog": { tr: "Blog", en: "Blog" },
  "nav.roadmap": { tr: "Roadmap", en: "Roadmap" },
  "nav.gateway": { tr: "Gateway", en: "Gateway" },
  "nav.contact": { tr: "İletişim", en: "Contact" },
  "nav.home": { tr: "Ana sayfa", en: "Home" },
  "menu": { tr: "Menü", en: "Menu" },

  /* ── ANA SAYFA · giriş ve "kısaca ben" ── */
  "read-the-blog": { tr: "Yazıları oku", en: "Read the posts" },
  "notes-resources-and-posts": { tr: "Siber güvenlik, Linux ve açık kaynak: öğrendikçe not alıyor, işe yarayanı burada paylaşıyorum.", en: "Cybersecurity, Linux and open source: I take notes as I learn and share what turns out useful." },
  "someone-who-wonders-digs": { tr: "Bir şeyin nasıl çalıştığını öğrenmeden rahat edemem.", en: "I can’t rest until I know how something works." },
  "i-turn-what-i": { tr: "Siber güvenlikte öğrendiğim her şeyi önce kendime not alıyorum, sonra Telegram’da yazıya ve kaynak listesine çeviriyorum. Arch Linux kullanıyorum; sistemi kendi ellerimle kurmak, nasıl çalıştığını anlamanın en dürüst yolu.", en: "Whatever I learn in security goes into my own notes first, then into posts and resource lists on Telegram. I run Arch Linux; building the system by hand is the most honest way I know to understand it." },
  "beyond-technical-knowledge-im": { tr: "Teknik işlerin dışında tarihe ve kültüre de düşkünüm. Kütüphane kanalımda yazılımdan İslam tarihine uzanan bir arşiv var.", en: "Outside the technical work, I’m drawn to history and culture. My library channel holds an archive that runs from software to Islamic history." },
  "when-one-door-closes": { tr: "Bir kapı kapanırsa, bir kapı açılır; mühim olan aramaktır.", en: "When one door closes, another opens; what matters is to keep searching." },
  "knowledge-grows-when-shared": { tr: "Bilgi, paylaştıkça çoğalır.", en: "Knowledge grows when shared." },
  "alankabut-69": { tr: "Ankebût, 69 · Elmalılı M. Hamdi Yazır meali", en: "Al-Ankabut, 69" },
  "as-for-those-who": { tr: "Bizim uğrumuzda mücahede edenlere gelince, elbette biz onlara yollarımızı gösteririz ve şüphesiz ki Allah, her halde muhsinlerle beraberdir.", en: "As for those who strive in Our cause, We will surely show them Our ways, and indeed Allah is with those who do good." },
  "scroll": { tr: "Aşağı kaydır", en: "Scroll down" },
  "hero.contact": { tr: "Bana ulaş", en: "Get in touch" },
  "about.h": { tr: "Kısaca ben", en: "About me" },

  /* ── ANA SAYFA · terminal ── */
  "term.who": { tr: "alemSecurity — öğrenir, not alır, paylaşırım", en: "alemSecurity — I learn, take notes, share" },
  "term.contact": { tr: "iletisim --bana-yaz", en: "contact --write-me" },

  /* ── ANA SAYFA · Gateway tanıtımı ve kanallar ── */
  "library": { tr: "Kütüphane", en: "Library" },
  "gw.teaser": { tr: "Malware, CTI, blog ve Telegram kanalları; konu konu ayrılmış, aranabilir bir kaynak arşivi. Favorilerimi yıldızla işaretledim.", en: "A searchable archive of malware, CTI, blog and Telegram links, sorted by topic. My favorites carry a star." },
  "gw.open": { tr: "Arşivi aç", en: "Open the archive" },
  "gw.mal.t": { tr: "Zararlı yazılım analizi", en: "Malware analysis" },
  "gw.mal.d": { tr: "Sandbox’lar, örnek arşivleri ve tersine mühendislik araçları.", en: "Sandboxes, sample archives and reverse-engineering tools." },
  "gw.cti.t": { tr: "Siber tehdit istihbaratı", en: "Cyber threat intelligence" },
  "gw.cti.d": { tr: "Tarama motorları, DNS ve sertifika araçları, OSINT siteleri.", en: "Scan engines, DNS and certificate tools, OSINT sites." },
  "gw.blog.t": { tr: "Blog ve arşivler", en: "Blogs and archives" },
  "gw.blog.d": { tr: "Araştırmacıların yazıları, vaka raporları ve eski klasikler.", en: "Researcher write-ups, case reports and old classics." },
  "gw.tgrow": { tr: "Telegram’da", en: "On Telegram" },

  /* ── ANA SAYFA · yazılar, yaptıklarım, e-posta ── */
  "posts.h": { tr: "Son yazılar", en: "Latest posts" },
  "more": { tr: "Devamını oku", en: "Read more" },
  "less": { tr: "Daha az", en: "Show less" },
  "blog.min": { tr: "dk okuma", en: "min read" },
  "posts.all": { tr: "Tüm yazılar", en: "All posts" },
  "proof.h": { tr: "Yaptıklarım", en: "What I’ve done" },
  "proof.p": { tr: "Projeler", en: "Projects" },
  "proof.w": { tr: "Write-up’lar", en: "Write-ups" },
  "proof.c": { tr: "CTF ve HTB", en: "CTF and HTB" },
  "proof.s": { tr: "Sertifikalar", en: "Certificates" },
  "mail.e": { tr: "E-posta", en: "Email" },
  "mail.p": { tr: "PGP parmak izi", en: "PGP fingerprint" },
  "mail.k": { tr: "Anahtarı indir", en: "Download key" },

  /* ── İLETİŞİM ve sosyal hesaplar ── */
  "contact": { tr: "Konuşalım", en: "Let’s talk" },
  "get-in-touch": { tr: "Soru, öneri ya da iş birliği: hangisi sana yakınsa oradan yaz.", en: "Questions, ideas or collaboration: write wherever suits you." },
  "soc.li": { tr: "Profesyonel profilim", en: "My professional profile" },
  "soc.sg": { tr: "Uçtan uca şifreli", en: "End-to-end encrypted" },
  "soc.gh": { tr: "Kodlarım ve açık kaynak işlerim", en: "My code and open-source work" },
  "soc.md": { tr: "Uzun yazılarım", en: "Long reads" },

  /* ── ALT BİLGİ ve sorumluluk reddi ── */
  "foot.legal": { tr: "Sorumluluk reddi", en: "Disclaimer" },
  "legal.t": { tr: "Sorumluluk reddi", en: "Disclaimer" },
  "legal.b": { tr: "Bu sitedeki bağlantılar öğrenme ve araştırma amacıyla derlenmiştir. Kullanmadan önce:", en: "The links on this site are collected for learning and research. Before you use them:" },
  "legal.1": { tr: "**Kırmızı ⚠ ile işaretli bağlantılar** gerçek zararlı yazılım örnekleri barındırabilir. Bunları yalnızca **izole bir sanal makinede** aç; indirdiğin dosyaları ana sisteminde çalıştırma.", en: "**Links marked with a red ⚠** may host real malware samples. Open them only in **an isolated virtual machine**, and never run downloaded files on your main system." },
  "legal.2": { tr: "Listelenen sitelerle bir bağım yok ve içeriklerinden sorumlu değilim.", en: "I have no affiliation with the listed sites and I am not responsible for their content." },
  "legal.3": { tr: "**Kullanımdan doğan sorumluluk sana aittir.** Yasal ve etik sınırlar içinde kal.", en: "**You are responsible for how you use them.** Stay within legal and ethical limits." },

  /* ── BLOG sayfası ── */
  "blog.h": { tr: "Blog", en: "Blog" },
  "blog.sub": { tr: "Öğrendikçe yazdıklarım: notlar, rehberler, bazen de yanlış yaptıklarım.", en: "Things I write as I learn: notes, guides, and the odd mistake." },
  "blog.all": { tr: "Hepsi", en: "All" },
  "blog.by": { tr: "Yazar", en: "Author" },
  "blog.talk": { tr: "Bu yazı hakkında konuşmak ister misin?", en: "Want to talk about this post?" },
  "blog.sig": { tr: "Signal’den yaz", en: "Message on Signal" },
  "nav.back": { tr: "← Ana sayfa", en: "← Home" },
  "blog.back": { tr: "← Tüm yazılar", en: "← All posts" },
  "blog.none": { tr: "Bu aramaya uygun yazı yok.", en: "No posts match." },
  "blog.err": { tr: "Yazılar şu an yüklenemedi. Bağlantını kontrol edip tekrar dene.", en: "Posts could not be loaded right now. Check your connection and try again." },
  "blog.err.dev": { tr: "Sayfayı bir web sunucusundan aç (GitHub Pages ya da python -m http.server); file:// ile yazılar yüklenmez.", en: "Open the page from a web server (GitHub Pages or python -m http.server); posts do not load over file://." },
  "blog.retry": { tr: "Tekrar dene", en: "Try again" },
  "blog.empty": { tr: "Henüz yazı yok. Yakında burada olacak.", en: "No posts yet. They’ll show up here soon." },
  "blog.blank": { tr: "Bu yazının içeriği henüz boş.", en: "This post has no content yet." },
  "blog.ph": { tr: "Yazılarda ara…", en: "Search posts…" },
  "blog.nf": { tr: "Bu yazı bulunamadı. Taşınmış ya da kaldırılmış olabilir.", en: "This post was not found. It may have been moved or removed." },

  /* ── GATEWAY sayfası ── */
  "faydalikaynak-resource-gateway-malware": { tr: "Beğendiğim ve işime yarayan bağlantılar; malware, CTI, blog ve Telegram kanalları konu konu ayrıldı.", en: "Links I like and actually use, sorted by topic: malware, CTI, blogs and Telegram channels." },
  "resources": { tr: "kaynak", en: "resources" },
  "categories": { tr: "kategori", en: "categories" },
  "shown": { tr: "görünen", en: "shown" },
  "close": { tr: "Kapat", en: "Close" },
  "gw.search": { tr: "Ara: ad, URL veya açıklama (nmap, owasp, linux…)", en: "Search name, URL or description (nmap, owasp, linux…)" },
  "gw.cats": { tr: "Kategoriler", en: "Categories" },
  "gw.none": { tr: "Sonuç yok. Başka bir kelime dene ya da kanalda ara.", en: "No results. Try another word or search the channel." },
  "gw.all": { tr: "Kategoriler", en: "Categories" },
  "gw.links": { tr: "link", en: "links" },
  "gw.res": { tr: "sonuç", en: "results" },
  "gw.info": { tr: "Ne işe yarar?", en: "What is it for?" },
  "gw.tgd": { tr: "Telegram kanalı", en: "Telegram channel" },
  "gw.ytd": { tr: "YouTube kanalı", en: "YouTube channel" },
  "gw.gen": { tr: "Güvenlik kaynağı", en: "Security resource" },
  "gw.lgd": { tr: "Renk filtresi", en: "Color filter" },
  "gw.l.sari": { tr: "Favori", en: "Favorite" },
  "gw.l.kirmizi": { tr: "Dikkat: canlı zararlı içerebilir, sanal makinede aç", en: "Caution: live malware, open in a VM" },
  "gw.l.mor": { tr: "İleri seviye", en: "Advanced" },
  "gw.l.yesil": { tr: "Ücretsiz, yeni başlayanlara uygun", en: "Free, beginner friendly" },
  "gw.s.sari": { tr: "Favori", en: "Favorite" },
  "gw.s.kirmizi": { tr: "Dikkat: VM’de aç", en: "Caution: use a VM" },
  "gw.s.mor": { tr: "İleri seviye", en: "Advanced" },
  "gw.s.yesil": { tr: "Ücretsiz", en: "Free" },
  "gw.ph": { tr: "Ara:", en: "Search:" },
  "gw.up": { tr: "Yukarı çık", en: "Back to top" },
  "gw.edit": { tr: "Açıklamayı düzenle", en: "Edit description" },
  "gw.copyrow": { tr: "Satırı kopyala", en: "Copy row" },
  "gw.copied": { tr: "kopyalandı", en: "copied" },
  "gw.edhint": { tr: "Kopyala, sonra dosyada aynı adresli satırın yerine yapıştır.", en: "Copy it, then paste it over the row with the same address in the file." }
};
