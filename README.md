# alemSecurity

Statik site: GitHub Pages'te çalışır, sunucu ya da derleme gerekmez.

## En sık yapacakların (en kolay yol)

Her şeyi **github.com'dan tarayıcıyla** yapabilirsin (telefondan da): dosyayı aç → kalem simgesi → yaz → *Commit changes*. 1-2 dakikada yayına çıkar. Python, terminal, program gerekmez. Bilgisayarında yapmak istersen aynı dosyaları metin düzenleyicide aç, kaydet, GitHub'a yükle.

| Ne yapacaksın | Hangi dosya | Nasıl |
|---|---|---|
| **Link eklemek** | `data/links.js` | Yeni satır: `adres \| görünen ad \| kategori`. Örnek: `tryhackme.com \| TryHackMe \| methodology`. Açıklama ve renk istersen sonra eklersin. Kategori kimliklerini `gateway?duzenle` sayfasının en üstünde görürsün. |
| **YouTube kanalı eklemek** | `data/links.js` | Yeni satır: `youtube.com/@kanaladi \| Kanal adı \| TR açıklama \| EN açıklama \| youtube/bug`. Küçük YouTube simgesi adresten kendiliğinden gelir. Alt başlıklar: `bug` `malware` `egitim` `belgesel` `kripto` `yazilim` `genel` (yenisi için `data/categories.js`'e `youtube/yeni \| TR ad \| EN ad` satırı ekle). |
| **Yeni kategori açmak** | `data/categories.js` | Yeni satır: `id \| TR ad \| EN ad \| TR açıklama \| EN açıklama`. Sonra `links.js`'te o id'yi kullan. |
| **Ana sayfada bölüm gizlemek** | `data/config.js` | `HOME: { about: true, posts: true, gateway: true, contact: true }` satırında istediğini `false` yap. |
| **Link silmek** | `data/links.js` | Satırı sil (geçici kapatmak için başına `#` koy). |
| **Blog yazısı eklemek** | `posts/` klasörü + `posts/liste.txt` | 1) `posts/_sablon.md`'yi kopyala, yeni adla kaydet (`ag-izleme.md`). 2) En üstteki başlık, tarih, kategori, özeti doldur; altına yazını yaz. 3) `posts/` klasörüne yükle. Blog yeni dosyayı kendisi bulur, `liste.txt`'ye eklemek gerekmez. |
| **Fotoğraf eklemek** | `posts/` klasörüne yükle | github.com'da `posts` klasörünü aç → *Add file → Upload files* → resmi sürükle (küçük harf, boşluksuz ad: `foto.jpg`). Yazıda tek satır: `![Altta görünecek açıklama](foto.jpg)` |
| **Video eklemek** | yazının içine | YouTube linkini satırda **tek başına** yapıştır, video olur. Kendi dosyan için (mp4/webm) önce `posts/`'a yükle, yazıya `![açıklama](video.mp4)` yaz. |
| **Yazar eklemek / değiştirmek** | `data/config.js` → `AUTHORS` | Her yazar bir satır: `id`, `name`, `photo` (posts klasörüne yüklediğin foto adı, örn. `alem.jpg`), `bio`, `signal` (Signal bağlantısı). Yazının en üstüne `yazar: arkadas` yazarsan yazının **başında foto + ad**, **en altında Signal kutusu** çıkar. `yazar:` yazmazsan ilk kişi (alem) sayılır. Foto yoksa adın baş harfi görünür; Signal boşsa düğme görünmez. |
| **Yazıyı değiştirmek** | `posts/<ad>.md` | Aç, düzelt, kaydet. Başlık/tarih/kategori/özet aynı dosyanın en üstünde. |
| **Yazıyı gizlemek / silmek** | yazının kendisi ya da `posts/liste.txt` | Yazının üst bloğuna `taslak: evet` yaz, ya da `liste.txt`'ye `#hayat.md` gibi başına # koyarak yaz. Silmek için dosyayı sil. Şablondaki "Yazını buraya yaz" cümlesi duran yazılar taslak sayılır. |
| **Vizyon yazısını değiştirmek** | `sayfalar/vizyon.md` | Düz yazı dosyası, Türkçe. İngilizcesi `sayfalar/vizyon.en.md`. |
| **Menü, sosyal hesap, kanal** | `data/config.js` | Satır ekle/sil. |
| **Sitedeki diğer yazılar** | `data/texts.js` | `tr:` ve `en:` içindeki metni değiştir. |

Yazı dosyalarında kullanabileceklerin: `## Başlık`, `- madde`, `**kalın**`, `*eğik*`, `[yazı](https://link)`, `> alıntı`, kod için üç ters tırnak (kod bloğunun sağ üstünde otomatik **Kopyala** düğmesi çıkar; bloğa tıklayınca kopyalamaz, böylece kelime/satır seçebilirsin). Komut bloğunda her satır `$ ` ile başlıyorsa **Kopyala** `$ `'u almadan kopyalar; çıktı satırı karışıksa olduğu gibi kopyalar. Tek tırnakla yazdığın `kod` parçasına dokununca da kopyalanır. Uzun satırlar için çubuktaki satır-kır düğmesi var. Enter satırı alta geçirir, boş satır yeni paragraf açar. Yazarken hata varsa `blog?duzenle` adresi neyin yanlış olduğunu listeler.

## Klasörler: hangisine dokunacaksın?

```
index.html  gateway.html  blog.html  vizyon.html  404.html   sayfalar (genelde dokunma)
data/                                              ← SENİN DOSYALARIN (hepsini buradan düzenlersin)
  links.js        Gateway linkleri, bir satır = bir link
  categories.js   Gateway kategorileri
  texts.js        sitedeki tüm yazılar (TR/EN yan yana) + sorumluluk reddi metni
  config.js       menü, sosyal hesaplar, Telegram kanalları, blog kategorileri, yazarlar (foto + Signal)
assets/                                            ← KOD (dokunma)
  site.css / site.js      ortak: menü, alt bilgi, dil, arka plan
  index.* gateway.* blog.* vizyon.*  sayfaya özel stil ve kod
  md.js                   yazı listesi + markdown (resim, video)
  fonts/                  Dancing Script (el yazısı font, SIL OFL lisanslı; siteden dışarıya istek atılmaz)
  icons.js  vendor/       simgeler, markdown kütüphaneleri
posts/            blog yazıları: liste.txt (yedek liste + gizlenenler) + her yazı bir .md + resimler + _sablon.md
sayfalar/         vizyon.md ve vizyon.en.md (Vizyon sayfasının yazısı)
tools/linkkontrol.mjs     ölü link kontrolü (haftalık, Telegram'a bildirir)
tools/trafik.mjs          haftalık ve aylık ziyaretçi özeti (Umami → Telegram)
tools/sunucu.mjs          siteyi bilgisayarında açmak için küçük sunucu
tools/sayac-worker.js     sayaç aracısı (Cloudflare Worker'a yapıştırılır, siteye dahil değil)
robots.txt  sitemap.xml    arama motorları için (dokunma)
```

## Bilgisayarında açmak

`index.html`'e çift tıklamak çoğu şeyi gösterir ama blog ve son yazılar çalışmaz (tarayıcı `file://` ile dosya okutmaz). Doğru yol:

- Klasörde `node tools/sunucu.mjs` çalıştır → tarayıcıda `http://localhost:8000`. GitHub Pages gibi davranır, `/gateway` gibi temiz adresler de açılır.
- (Live Server ya da `python3 -m http.server` da olur ama menüdeki `/gateway` gibi `.html`'siz adresleri açamazlar.)

**Adresler `.html`'siz:** menü ve linkler `alemsec.github.io/gateway` biçiminde. GitHub Pages bunu `gateway.html` dosyasına kendisi bağlar. Eski `gateway.html` linkleri de çalışır, adres çubuğunda sessizce temizlenir. Yeni bir link yazarken de `.html` koyma.

Değişiklik sonrası **Ctrl+F5**.

## GitHub'a yüklemek

1. github.com → *New repository* (örn. `alemsecurity`), **Public**.
2. *Add file → Upload files* ile bu klasörün **içindekileri** sürükle (klasörün kendisini değil; `index.html` en üstte olmalı). Gizli dosyalar (`.nojekyll`) şart değil; site Actions ile yayınlanıyorsa gerekmez.
3. *Settings → Pages → Build and deployment*: Source = *Deploy from a branch*, Branch = `main` / `(root)` → Save.
4. 1-2 dakika sonra adres: `https://KULLANICIADI.github.io/alemsecurity/`.

Sonradan düzenleme: dosyayı github.com'da aç → kalem simgesi → değiştir → *Commit changes*. Yayına 1-2 dakikada yansır.

**Önemli:** dosya ve klasör adları **küçük harf** kalsın (GitHub büyük/küçük harfe duyarlı). Yollar zaten göreli yazıldı, alt klasör adıyla da çalışır.

## Link eklemek / silmek / "!" açıklamasını değiştirmek

Hepsi `data/links.js` içinde. **Bir satır = bir link:**

```
adres | görünen ad | TR açıklama | EN açıklama | kategori | renk
tria.ge | Tria.ge | Ücretsiz sandbox | Free sandbox | malware/sandbox | yesil
```

- **Ekle:** yeni bir satır yaz (herhangi bir yere, kategoriye göre kendiliğinden dağılır).
- **Sil:** satırı sil. **Geçici kapat:** satırın başına `#` koy.
- **"!" yazısını değiştir:** aynı satırın 3. (TR) ve 4. (EN) alanı.
- **Kategori:** `categories.js` içindeki id. Alt başlık için `malware/sandbox`. Birden fazlası için virgül: `malware,cti`.
- **Renk (isteğe bağlı):** `sari` ★ favori · `kirmizi` ⚠ canlı zararlı olabilir · `mor` ◆ ileri seviye · `yesil` ● ücretsiz/yeni başlayan. Virgülle birden fazla.
- **Kategoride en üstte durması:** kategori adının sonuna `!` koy, örneğin `cti!` ya da `forum!`. Favoriler (`sari`) sabitlenenlerin hemen altında görünür.
- **Güncelleme:** aynı adresi bir kez daha yazarsan **sonraki satır geçerli** olur. Eski satırı bulup değiştirmene gerek yok, yeni satırı en alta yapıştırman yeter.
- Metin içinde `|` ve `` ` `` kullanma.
- Bozuk satır yalnızca kendini atlatır, sayfa bozulmaz.

**Kolaylaştırıcı:** adresin sonuna `?duzenle` ekle (`gateway?duzenle`). Her linkin "!" kutusu yazılabilir olur; düzeltince *Satırı kopyala*, sonra `links.js`'te aynı satırın yerine yapıştır. Açıklaması boş linkler kesikli çerçeveyle görünür, "Eksikleri göster" yalnızca onları listeler. Hatalı satırlar da bu çubukta yazılır. (Bu mod hiçbir şeyi kaydetmez, sadece kopyalanacak metin üretir. Kapatmak için `config.js` → `EDIT_MODE: false`.)

## Kategori eklemek

`data/categories.js` içine bir satır:

```
id | TR ad | EN ad | TR açıklama | EN açıklama | (isteğe bağlı) TR uyarı notu | EN uyarı notu
```

Sıra, ekrandaki sıradır. Uyarı notu doluysa kategori açılınca listenin üstünde tek satır görünür (Malware'de var).

## Menü, sosyal hesaplar, yazılar

- **Menü:** `config.js` → `NAV`. Sayfa henüz yoksa `soon: true` (menüde "Yakında" olur, 404 vermez). `roadmap.html` şu an böyle; sayfayı yükleyince `soon: true`'yu sil.
- **Vizyon sayfası:** `sayfalar/vizyon.md` (Türkçe), `sayfalar/vizyon.en.md` (İngilizce). Düz yazı dosyası; `# başlık`, `## ara başlık`, paragraf, `> alıntı`. `- **Başlık.** açıklama` biçimindeki maddeler kart olur.
- **Sosyal hesaplar / kanallar:** `config.js` → `SOCIAL`, `CHANNELS`. Bir satır = bir buton. `SOCIAL` satırında `script: true` yazarsan alt yazı (`sub`) şık el yazısı fontuyla çıkar (Telegram butonundaki "Alem Security" böyle).
- **Sitedeki yazılar:** `texts.js`. `"anahtar": { tr: "…", en: "…" }`.
- **Sorumluluk reddi:** sayfa altındaki "Sorumluluk reddi" bağlantısı açar; metni `texts.js` içindeki `legal.*` satırları.
- **Blog yazısı:** aşağıdaki "Blog yazısı eklemek" bölümüne bak.
- **Otomatik gelenler (dokunma):** iç sayfaların en üstünde "← Ana sayfa" düğmesi, aşağı kayınca sağ altta "Yukarı çık" düğmesi çıkar. Sayfa, menü ve metinler hazır olana kadar (en fazla ~2 sn) küçük bir halkayla bekler, sonra tek seferde açılır; böylece telefonda ilk açılışta öğeler üst üste binmez.
- **"Yaptıklarım", e-posta, PGP:** `config.js` → `PROOF`, `CONTACT`. Boşsa görünmez.

## Blog yazısı eklemek

1. `posts/_sablon.md` dosyasını kopyala, yeni adla kaydet: `posts/ag-izleme.md` (küçük harf, boşluksuz, `.md` ile biter).
2. Dosyanın en üstündeki `---` arası bloğu doldur:

   ```
   ---
   baslik: Arch'ta ağ izleme
   tarih: 2026-11-28
   kategori: linux
   yazar: alem
   ozet: Listede görünen kısa özet.
   ---
   ```
   İngilizce başlık/özet istersen `baslik-en:` ve `ozet-en:` satırları ekle (boşsa Türkçesi görünür). Kategori: `malware`, `cti`, `linux`, `gizlilik`, `genel` (`data/config.js` → `BLOG_CATEGORIES`). `yazar:` değeri `data/config.js` → `AUTHORS` içindeki `id` ile aynı olmalı; boş bırakırsan ilk yazar sayılır.
3. Bloğun altına yazını yaz.
4. Dosyayı `posts/` klasörüne yükle. Blog, GitHub'daki `posts` klasörüne bakıp yeni yazıyı kendisi bulur (ziyaretçi tarayıcısı 10 dakikada bir yeniler). GitHub'a ulaşılamazsa sadece `liste.txt`'deki yazılar görünür, o yüzden adını oraya da yazmak zararsız bir yedektir. Sorunları görmek için `blog?duzenle` aç.

Sıra önemli değil; yazılar tarihe göre dizilir, ana sayfa en yeni 3 yazıyı gösterir.

**Affedici olması için:** `baslik:` yazmazsan başlık yazının içindeki ilk `# Başlık` satırından (kod bloğunun içindekiler sayılmaz), o da yoksa dosya adından yapılır. `ozet:` yazmazsan ilk paragraftan otomatik kısa özet çıkar. Üstteki `---` bloğunun kapanışını unutsan bile `anahtar: değer` satırları başlık sayılır. Tarih `2026-11-28` biçiminde yazılırsa sayfada "28 Kasım 2026" diye görünür; yanlış yazılırsa hiç gösterilmez. Bulunamayan resim ziyaretçide görünmez (`?duzenle` ile bakınca küçük bir uyarı çıkar).

- **Arkadaşın yazısı:** 1) Fotoğrafını `posts/` klasörüne yükle (örn. `zeynep.jpg`, kare ve 400×400 civarı iyi). 2) `data/config.js` → `AUTHORS` içindeki ikinci satırı doldur: `id: "zeynep"`, `name`, `photo: "zeynep.jpg"`, `signal: "https://signal.me/#eu/…"`. 3) Onun yazısının en üstüne `yazar: zeynep` yaz. İki kişi yazı yazınca blog kartlarında ve ana sayfada da yazar adı görünür.
- **Fotoğraf:** resmi `posts/` klasörüne yükle, yazıda `![açıklama](foto.jpg)`. Açıklama resmin altında yazı olarak görünür. Büyük fotoğrafları küçült (500 KB altı iyi olur), sayfa hızlı açılsın.
- **YouTube:** linki satırda tek başına yapıştır. Belirli saniyeden başlasın istersen `?t=90` gibi eklenmiş link de çalışır.
- **Kendi video dosyan:** `posts/`'a yükle, `![açıklama](video.mp4)`.
- **Gizlemek/silmek:** yazıya `taslak: evet` yaz ya da `liste.txt`'ye `#ag-izleme.md` satırı ekle. Silmek için dosyayı sil.
- **Hata bulmak:** `blog?duzenle` adresini aç; yazı bulunamadı, tarih yanlış, kategori yok gibi sorunları listeler (`EDIT_MODE` kapalıysa çalışmaz).
- Yazıyı yerelde görmek için siteyi sunucuyla aç (yukarıdaki "Bilgisayarında açmak"); çift tıklayınca blog `file://` ile çalışmaz. GitHub'da sorun olmaz.

## Ziyaretçi sayacı (Umami)

Site, ziyaretleri **Umami Cloud** ile sayar: çerez yok, kişisel veri yok, bu yüzden çerez uyarısı da gerekmez. Sayım kodu sitenin kendisinde (`assets/sayac.js`, dışarıdan kütüphane yüklenmez). Gönderilen: sayfa yolu (sorgu kısmı olmadan), nereden gelindiği, ekran boyutu, dil. Siteden dışarı giden tıklamalar (Gateway linkleri dahil) panelde **Events** altında `dis:alanadi` diye görünür.

**Kurulum (bir kere):**
1. cloud.umami.is → ücretsiz hesap aç → **Add website** → Domain: `alemsec.github.io`.
2. Sitenin ayarlarında **Website ID**'yi kopyala (gizli değil, sayfa kodunda zaten görünür) ve `data/config.js` → `SAYAC: "..."` satırına yaz, sonra `node tools/seo.mjs`. (İstersen ID'yi bana söyle, ben eklerim.)
3. Kendi ziyaretlerin sayılmasın: kendi tarayıcılarında bir kere `https://alemsec.github.io/#sayac-kapat` aç (geri açmak: `#sayac-ac`).
4. Haftalık özet Telegram'a gelsin: ücretsiz planda API yok, onun yerine paylaşım linki kullanılır. Umami → Websites → siten → **Edit** → **Share URL**'i aç, çıkan adresi kopyala → GitHub'da `UMAMI_SHARE_URL` gizli anahtarı olarak ekle. (Pro plandaysan `UMAMI_API_KEY` de olur.) Paylaşım linkini kimseyle paylaşma: bilen herkes sayıları görebilir.

**Reklam engelleyicilere takılmasın (isteğe bağlı):** engelleyiciler `umami.is` adresini engeller. Araya ücretsiz bir Cloudflare Worker konur: `tools/sayac-worker.js` dosyasının tamamını Cloudflare → Workers & Pages → Create → Hello World → Edit code'a yapıştır, Deploy. Çıkan `https://…workers.dev` adresini `data/config.js` → `SAYAC_HOST` satırına yaz, `node tools/seo.mjs` çalıştır. Worker kimseye doğrulama (captcha) göstermez; yalnızca bu sitenin sayım isteğini Umami'ye iletir, başka siteler kullanamaz. Worker'a adında `umami`, `analytics`, `stats` geçen bir isim verme, engelleyiciler bu sözcüklere bakar.

**Canlı Telegram bildirimi:** siteye dışarıdan biri girince Telegram'a anında "👀 Yeni ziyaretçi 🇹🇷 · Sayfa · Nereden · Cihaz" mesajı gelir; mesajda ziyaretçinin IP adresi, Cloudflare'in IP'den çıkardığı şehir/bölge/ülke ve operatörü de yazar (site içinde sayfa değiştirmek mesaj atmaz). IP sitede, sayaçta ya da repoda tutulmaz, yalnızca bu özel Telegram sohbetine gider ve gizlilik metninde belirtilir. IP satırlarını kapatmak için `TELEGRAM_IP` = `0`. Site içinde sayfa değiştirenlerin de mesaj atması için `TELEGRAM_HEPSI` = `1`. Cloudflare → worker → Settings → **Variables and Secrets** → tür *Secret* olarak `TELEGRAM_BOT_TOKEN` ve `TELEGRAM_CHAT_ID` ekle. Dış link tıklamaları da gelsin istersen `TELEGRAM_TIKLAMA` = `1`. Kapatmak için değişkenleri sil.

**Telegram komutları:** bota `/bugun`, `/trafik` (ya da `/trafik 30`), `/canli`, `/linkler`, `/radar` yazınca cevap verir; yalnızca sana (TELEGRAM_CHAT_ID). Worker değişkenlerine `UMAMI_SHARE_URL` (GitHub'dakinin aynısı) ve `TELEGRAM_WEBHOOK_SIR` (kendin uydurduğun uzun rastgele bir kelime) ekle, sonra tarayıcıda bir kere `https://alemsec-veri.alem-cve.workers.dev/tg-kur?k=<TELEGRAM_WEBHOOK_SIR>` aç. `/canli` için Umami'deki paylaşımda **Realtime** işaretli olmalı.

## Ölü link kontrolü (Telegram botu)

"Canlı veri" işi haftada bir Gateway'deki bütün linkleri dener ve sonucu Telegram'dan sana yollar: ölüler (404, alan adı yok, silinmiş Telegram kanalı), iki denemede de açılmayan şüpheliler ve bot engelleyen siteler (403/429; bunlar çoğu zaman sağlamdır). Geçen haftadan beri bozulanların yanında `YENİ` yazar. X hesapları giriş istediği için denenmez.

**Kurulum (bir kere):**
1. Telegram'da **@BotFather**'a yaz → `/newbot` → isim ver. Sana bir **token** verir. Anahtarı kimseye yazma.
2. Yeni botunu açıp **Başlat**'a bas (bot sana ancak böyle yazabilir).
3. **@userinfobot**'a herhangi bir şey yaz; sana kendi **Id** numaranı söyler.
4. GitHub → depo → Settings → Secrets and variables → Actions → New repository secret:
   - `TELEGRAM_BOT_TOKEN` = BotFather'ın verdiği token
   - `TELEGRAM_CHAT_ID` = userinfobot'un söylediği numara
5. Denemek için: Actions → "Canlı veri" → Run workflow → "Link kontrolünü şimdi yap" kutusunu işaretle → Run.

Kendi bilgisayarında: `node tools/linkkontrol.mjs` → sonuç `link-raporu.txt`'e yazılır (Telegram'a atmaz).

## Yayından önce son kontrol

- [ ] `config.js`'te GitHub, LinkedIn, Signal vb. adresleri doğru mu?
- [ ] Olmayan sayfa (`roadmap.html`) `soon: true` mu?
- [ ] `sayfalar/vizyon.md` metni senin istediğin gibi mi?
- [ ] `blog?duzenle` açınca "sorun yok ✓" yazıyor mu?
- [ ] `404.html` içinde "Proje sayfasıysa" notunu okudun mu? (`kullaniciadi.github.io/repo` ise `href="/repo/"` yap.)
- [ ] Telefonda aç: menü (☰), kategoriler, "!" kutuları, Sorumluluk reddi.

## Lisanslar

`assets/vendor/`: marked (MIT) ve DOMPurify (MPL-2.0 / Apache-2.0), blog yazılarını güvenle göstermek için yerel kopya.

`assets/fonts/`: Dancing Script (SIL Open Font License 1.1). Lisans metni `assets/fonts/DancingScript-OFL.txt`; klasörü silme.

## Tehdit Ağı (tehdit.html)

MITRE ATT&CK'teki tehdit gruplarını ve kullandıkları araçları örümcek ağı şeklinde gösteren sayfa. Menüde "Tehdit Ağı" olarak durur.

- **Veri:** `data/tehdit.json` (MITRE ATT&CK v20.1'den hazırlandı), `data/dunya.json` (harita), `data/kev-ozet.json` (CISA özeti yedeği; sayfa önce CISA'nın canlı listesini dener).
- **Metinler:** `data/texts.js` içindeki `tw.` ile başlayan satırlar (TR/EN).
- **Türkçe MITRE metinleri:** `data/mitre-tr.json` (grup ve yazılım açıklamaları, teknik adları; elle çevrildi). Sayfa Türkçe modundayken bunu, İngilizce modundayken MITRE'nin asıl metnini gösterir. Çevirisi olmayan bir kayıt çıkarsa İngilizcesi görünür. Yeni MITRE sürümünde yeni kayıtlar eklenince bu dosyaya da eklenmeli.
- **Kod ve stil:** `assets/tehdit.js`, `assets/tehdit.css`. Kütüphaneler sitenin içinde: `assets/vendor/d3.min.js`, `assets/vendor/topojson-client.min.js`.
- **Menüden kaldırmak istersen:** `data/config.js` içindeki `nav.threat` satırını sil.
- **MITRE yeni sürüm çıkarınca:** yeni `data/tehdit.json` dosyasını hazırlatıp eskisinin üstüne yükle; başka bir şeye dokunmak gerekmez.

## Canlı veri (haber akışı, fidye ve açık sayıları)

GitHub saatte bir `.github/workflows/veri.yml` görevini çalıştırır. Görev `tools/veri.mjs` ile:

- **haber.json:** son 48 saatin önemli haberlerini seçer. Birden fazla kaynakta geçen, sıfırıncı gün / aktif sömürü / fidye / sızıntı / APT gibi konular öne çıkar. Reklam, webinar ve tanıtım yazıları elenir. Sadece başlık, kaynak adı ve link saklanır.
- **canli.json:** fidye iddialarının sayısı (gruplara ve ülkelere göre, Türkiye için ayrıca grup ve sektör; **kurban adı yok**; son 100 kurban yalnızca ~3 günü kapsadığı için görev bu ve geçen ayın tam listelerini de çekmeye çalışır, sitede kapsanan gerçek gün sayısı yazar), ENISA EUVD ve VulnCheck sömürülen açık özetleri, Siber Güvenlik Başkanlığı'nın (eski USOM) engellediği zararlı adres sayıları (Türkiye'den erişilemezse GitHub'daki günlük kopyası kullanılır; **adres yok**, sadece toplam, günlük artış ve alan adındaki sözcüklere göre taklit edilen konular), abuse.ch'den botnet sunucusu, son 3 günde zararlı dağıtan adres, son 48 saatte en çok görülen zararlılar ve son saatte paylaşılan örneklerin aileleri (ThreatFox, URLhaus, MalwareBazaar, Feodo; **IP, adres ve hash yok**), CISA KEV'e son eklenen açıkların EPSS olasılıkları.
- **radar.json (Oltalama Radarı):** USOM listesine her gün eklenen **yeni** adreslerin sayısı; temaya (banka, market indirimi, araç kiralama, sahte yatırım…) ve taklit edilen markaya göre. **Hiçbir adres yayınlanmaz.** Önceki günü hatırlamak için yalnızca alan adlarının 32 bitlik özetleri `usom-iz.bin` dosyasında tutulur; özetten adres geri çıkarılamaz. Önce resmî liste, açılmazsa gün içinde birkaç kez güncellenen ayna (`flerabt/siberguvenlik`, dört parçanın hepsi gelirse), o da olmazsa günlük GitHub kopyası kullanılır; kopya gecikirse sitede uyarı çıkar. Aynı gün birden çok güncelleme olursa sayılar o güne eklenir. Aylık toplamlar (`months`) 90 günlük sınırdan sonra da saklanır, Aylık rapor sayfası bunları kullanır. Tema ve marka desenleri `assets/radar-sinif.mjs` içinde (veri işi ve tarayıcı aynı dosyayı kullanır).
  - **Canlı mod:** USOM API'si (`siberguvenlik.gov.tr/api/address/index`) yalnızca Türkiye'den açılıyor, GitHub sunucularından açılmıyor; ama tarayıcı isteklerine izin veriyor (`Access-Control-Allow-Origin: *`). Bu yüzden Türkiye'den giren ziyaretçinin tarayıcısı son 15 günü (30 gün seçilirse 31) doğrudan USOM'dan çeker, resmî kategori ve tespit kaynağıyla birlikte **yalnızca sayar**; adresler sayfaya yazılmaz. Sonuç 10 dakika tarayıcıda tutulur (USOM'u yormamak için). Erişemeyen ziyaretçiler saklanan `radar.json`'u görür. `tehdit.html` CSP'sinde `connect-src` bu adrese açıldı.

- **Haber başlıklarının Türkçesi:** görev yeni başlıkları Türkçeye çevirir (`haber.json` içindeki `tr` alanı). Her başlık yalnızca bir kez çevrilir, sonraki saatlerde önbellekten gelir. Çeviri için ek anahtar gerekmez: GitHub'ın kendi yapay zekâ servisi (GitHub Models) iş akışının belirteciyle kullanılır, bunun için `veri.yml` içinde `models: read` izni var. Daha iyi çeviri istersen `ANTHROPIC_API_KEY` adıyla bir anahtar eklersen Claude kullanılır. İkisi de çalışmazsa anahtarsız makine çevirisi denenir. Hiçbiri olmazsa haber İngilizce başlıkla, yanında küçük bir "EN" işaretiyle görünür.

Sonuç ana dala değil, `veri` adlı ayrı bir dala yazılır; site o dosyaları `raw.githubusercontent.com` üzerinden okur. Yani her saat siteyi yeniden yayınlamaz, senin yüklemelerinle çakışmaz.

**İlk çalıştırma:** GitHub'da Actions → "Canlı veri" → Run workflow. Yeşil tik gelince birkaç dakika içinde haber şeridi ve Tehdit Ağı'ndaki sayılar görünür.

**İsteğe bağlı anahtarlar** (Settings → Secrets and variables → Actions → New repository secret):

| Ad | Ne için | Nereden |
|---|---|---|
| `VULNCHECK_KEY` | VulnCheck KEV sekmesi | vulncheck.com, ücretsiz topluluk üyeliği → API token |
| `RANSOMWARE_LIVE_KEY` | Fidye iddiaları verisi (sitede kaynağın adı yazmaz) | kaynağın kendi hesap sayfası → API key |
| `ANTHROPIC_API_KEY` | Haber başlığı çevirisi için Claude (isteğe bağlı; yoksa GitHub Models kullanılır) | console.anthropic.com → API keys |
| `ABUSECH_KEY` | abuse.ch: ThreatFox, URLhaus ve MalwareBazaar (anahtarsız yalnızca Feodo açılır) | auth.abuse.ch → ücretsiz Auth-Key |

Anahtarlar sadece GitHub'da saklanır, site kodunda hiç görünmez. Anahtar yoksa o kısım atlanır, gerisi çalışır.

## Güvenlik önlemleri

- Her sayfada **İçerik Güvenlik Politikası** (CSP, `<meta http-equiv="Content-Security-Policy">`): yalnızca sitenin kendi betikleri çalışır; veri yalnızca GitHub'dan (`raw.githubusercontent.com`, `api.github.com`) çekilir; eklenti/`object` yok; formlar kapalı. Sayfalardaki tek satırlık satır içi betik (`rdy`) özetiyle (sha256) izinli; onu değiştirirsen CSP'deki özeti de güncelle (`printf '%s' 'BETİK' | openssl dgst -sha256 -binary | base64`).
- **Referrer politikası:** dış sitelere sadece alan adı gider, sayfa adresi gitmez. Dış linkler `rel="noopener noreferrer"` ile açılır.
- **Çerçeve koruması:** site başka bir sitenin iframe'i içinde açılırsa kendi penceresine geçer (GitHub Pages `X-Frame-Options` başlığına izin vermediği için kodla).
- Blog yazıları DOMPurify'dan geçer; canlı veriden gelen linkler yalnızca `https://` ise gösterilir.
- **security.txt:** `.well-known/security.txt` güvenlik bildirimi için iletişim yolunu gösterir. Son geçerlilik tarihi (Expires) 01.12.2027; o tarihten önce yenile.

## 404 oyunu

`404.html` + `assets/oyun.js`: çöp adam örümceği kovalar. Engelleri atlayıp (boşluk / ↑ / dokun) uçan ağ toplarının altından eğilerek (↓ / aşağı kaydır) örümceğe yaklaşırsın; yakalayınca seviye atlar, oyun hızlanır ve yeni engeller gelir. En yüksek skor tarayıcıda saklanır.

## Bu link güvenli mi? (kontrol.html)

Şüpheli bir linki (ya da SMS metninin tamamını) yapıştırınca:

1. **USOM sorgusu:** tarayıcı `siberguvenlik.gov.tr/api/address/index?url=…` adresine alan adını, üst alan adlarını ve tam linki sorar; eşleşme tarayıcıda sıkı kontrol edilir. API yalnızca Türkiye'den açılır; yurt dışında bu adım atlanır ve kullanıcıya söylenir.
2. **Belirtiler:** taklit edilen marka (resmî alan adı listesi `assets/kontrol.js` içinde `OFFICIAL`), ücretsiz alt alan adı/tünel, harf oyunu, Türkçe karakterli ad, `@` hilesi, IP adresi, kısaltılmış link, ucuz uzantı.
3. Linke **hiç bağlanılmaz**, sorgu hiçbir yere kaydedilmez.

Resmî alan adı listesine yalnızca emin olunan adresleri ekle: yanlış bir "resmî" kaydı, sahte bir siteyi güvenli gösterir.

**Telefondan paylaşarak kontrol:** site telefona "uygulama" olarak eklenebilir (`site.webmanifest`). Android'de ana ekrana ekledikten sonra SMS'teki linke basılı tutup **Paylaş → alemSec** denince kontrol sayfası o linkle açılır ve hemen kontrol eder. `kontrol?u=adres` biçiminde link de çalışır. Gelen link okunduktan sonra adres çubuğundan silinir (geçmişe ve sayaca gitmez). iPhone bu paylaşım menüsünü desteklemiyor; orada kopyala-yapıştır gerekir.

**Uyarıyı paylaş:** sonuçta *WhatsApp'a gönder*, *Paylaş* ve *Uyarıyı kopyala* düğmeleri var. Mesajda adres `ornek[.]com` biçiminde yazılır, tıklanabilir link olmasın diye.

## Aylık oltalama raporu (rapor.html)

`alemsec.github.io/rapor`: USOM listesine her ay eklenen yeni adreslerin özeti; en çok taklit edilen markalar, tuzak temaları, ücretsiz barındırma oranı, önceki aya göre değişim. Veri `radar.json` → `months`, her gün kendiliğinden güncellenir; senin bir şey yapman gerekmez. Bir ayı paylaşmak için `rapor#2026-12`.

## Telegram kanalına haftalık özet

Haftada bir, son 7 günün oltalama özeti (kaç yeni adres, en çok taklit edilen markalar, öne çıkan tuzaklar) senin kanalına herkese açık mesaj olarak gider. Adres ya da link yazılmaz.

**Kurulum:** 1) Kanalın → Yöneticiler → botunu ekle, sadece *Mesaj gönderme* yetkisi yeter. 2) GitHub'da `TELEGRAM_KANAL` gizli anahtarı: kanalın `@kullaniciadi` (ya da gizli kanalsa `-100…` numarası). İlk özet anahtarı ekledikten sonraki ilk çalışmada gider. Elle göndermek için Run workflow → "Kanal özetini şimdi kanala gönder".

## Arama motorları ve önbellek (tools/seo.mjs)

Sitede bir şey değiştikten sonra `node tools/seo.mjs` çalıştır (tekrar çalıştırmak zararsız):

- Her sayfaya canonical adres, paylaşım kartı (`og:` / `twitter:`, görsel `assets/og.png`) ve ana sayfaya JSON-LD yapılandırılmış bilgi yazar (`<!-- seo:basla -->` … `<!-- seo:bitir -->` arası; elle düzenleme).
- CSS/JS bağlantılarına `?v=<dosya özeti>` ekler: dosya değişince tarayıcı eski sürümü kullanmaz (GitHub Pages 10 dakika önbellekte tutar).
- `sitemap.xml`'i git geçmişindeki son değişiklik tarihleriyle yeniden yazar.

Google Search Console doğrulama etiketi (`google-site-verification`) `index.html` içinde, seo bloğunun dışında durur.

## Haber çevirisi (ücretsiz seçenekler)

`tools/veri.mjs` başlıkları sırayla şunlarla çevirmeyi dener; ilk çalışan kullanılır, çevrilen başlık bir sonraki çalışmada önbellekten gelir:

1. `ANTHROPIC_API_KEY` (ücretli, Claude Console)
2. `GEMINI_API_KEY` (ücretsiz: aistudio.google.com/apikey, kart gerekmez; ücretsiz katmanda metin Google'ın ürün geliştirmesinde kullanılabilir, burada yalnızca herkese açık haber başlıkları gider)
3. GitHub Models (`GITHUB_TOKEN`, ek anahtar gerekmez; şu an GitHub tarafında "OK" dönüyor)
4. MyMemory (anahtarsız; adressiz günde ~5.000 karakter, `MYMEMORY_EMAIL` secret'ı verilirse ~50.000)
5. Hiçbiri olmazsa başlık İngilizce kalır ("EN" rozeti)

