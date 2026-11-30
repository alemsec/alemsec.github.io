---
# ┌─ BU DOSYA ŞABLONDUR. Kopyala, yeni adla kaydet (örn. ag-izleme.md), doldur.
# │  "#" ile başlayan bu satırlar not satırıdır, sitede görünmez.
# │  Dosyayı posts klasörüne yüklemen yeterli, blog kendisi bulur (liste.txt'ye eklemek gerekmez).
# │  "Yazını buraya yaz" cümlesi durdukça yazı taslak sayılır, yayınlanmaz.
# │  taslak    : evet yazarsan yazı gizli kalır                    (isteğe bağlı)
# │
# │  baslik    : yazının başlığı                                   (zorunlu)
# │  tarih     : 2026-11-28 biçiminde                              (zorunlu)
# │  kategori  : malware, cti, linux, gizlilik, genel              (config.js → BLOG_CATEGORIES)
# │  yazar     : yazarın kimliği (config.js → AUTHORS). Boş = ilk yazar. Başta foto+ad, en altta Signal çıkar.
# │  ozet      : blog listesinde görünen 1-2 cümle
# │  baslik-en, ozet-en : İngilizce başlık/özet, isteğe bağlı (boşsa Türkçesi görünür)
# │  en-dosya  : İngilizce metin ayrı dosyadaysa adı, isteğe bağlı (örn. ag-izleme.en.md)
# └─
baslik: Yazının başlığı
baslik-en:
tarih: 2026-11-28
kategori: genel
yazar: alem
ozet: Listede görünen kısa özet.
ozet-en:
---
## İlk ara başlık

Yazını buraya yaz. Enter satırı alta geçirir, boş satır yeni paragraf açar.
**kalın** ve *eğik* yazabilirsin. [Link yazısı](https://ornek.com) böyle eklenir.

- madde işareti
- bir madde daha

> Alıntı böyle yazılır.

```bash
# kod böyle yazılır; okuyucu Kopyala düğmesine basınca kopyalar
ls -la
```

Komutların başına `$ ` yazarsan Kopyala düğmesi `$ ` işaretini atar, yapıştırınca doğrudan çalışır:

```bash
$ sudo pacman -Syu
$ ls -la
```

### Fotoğraf

Fotoğrafı posts klasörüne yükle (örn. foto.jpg), sonra tek satırda:

![Altta görünecek açıklama](foto.jpg)

### Video

YouTube linkini satırda **tek başına** bırak, video olur:

https://www.youtube.com/watch?v=BURAYA_VIDEO_KIMLIGI

Kendi video dosyan için (mp4 ya da webm, posts klasörüne yükle):

![Video açıklaması](video.mp4)
