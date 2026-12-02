/* ════════════════════════════════════════════════════════════════
   KATEGORİLER  ·  Gateway sayfasındaki başlıklar (ekrandaki sıra = buradaki sıra)
   ════════════════════════════════════════════════════════════════
   Bir satır = bir kategori. Alanlar  |  işaretiyle ayrılır:

     id | TR ad | EN ad | TR açıklama | EN açıklama | TR uyarı notu | EN uyarı notu
                                                      └──── son ikisi isteğe bağlı ────┘

   • id           : küçük harf, boşluksuz, benzersiz (links.js'te bu adla kullanılır)
   • alt başlık   : "ana/alt" biçiminde id yaz, ana kategorinin hemen altına koy.
                    Örnek:  malware/sandbox | Sandbox | Sandbox
   • uyarı notu   : doluysa kategori açılınca listenin üstünde tek satır görünür
   • # ile başlayan satır yorumdur, boş satır yok sayılır

   Yeni kategori = yeni satır.  Silmek = satırı sil (o kategorideki linkler görünmez olur).
   ════════════════════════════════════════════════════════════════ */
window.GW_CATEGORIES = String.raw`
methodology | Metodoloji | Methodology | Saldırı–savunma metodolojisi ve öğrenme platformları. | Attack–defense methodology and learning platforms.
malware | Malware | Malware | Zararlı yazılım analizi, örnek paylaşımı ve tersine mühendislik araçları. | Malware analysis, sample sharing and reverse-engineering tools. | Bu kategorideki bazı bağlantılar gerçek zararlı yazılım barındırır. Kırmızı ⚠ ile işaretlileri yalnızca izole bir sanal makinede aç. Ücretsiz sandboxlara yüklediğin dosya ve rapor herkese açık olur: şirket ya da kişisel dosya yükleme. | Some links in this category host real malware. Open the ones marked with a red ⚠ only inside an isolated virtual machine. Files sent to free sandboxes are made public along with the report: never upload company or personal files.
  malware/ornek | Örnek arşivleri | Sample archives
  malware/sandbox | Sandbox ve analiz | Sandbox and analysis
  malware/re | Tersine mühendislik | Reverse engineering
  malware/ioc | IOC ve takip | IOC and tracking
  malware/shell | Shell ve yetki yükseltme | Shells and privilege escalation
  malware/dev | Malware geliştirme | Malware development
cti | CTI (Siber Tehdit İstihbaratı) | CTI (Cyber Threat Intelligence) | CTI = Siber Tehdit İstihbaratı; OSINT = Açık Kaynak İstihbaratı. Tarama motorları, DNS, sızıntı ve analiz araçları. | CTI = Cyber Threat Intelligence; OSINT = Open-Source Intelligence. Scan engines, DNS, leak and analysis tools.
leak | Fidye & sızıntı takibi | Ransomware & leak tracking | Fidye yazılımı grupları, sızıntı siteleri ve veri ihlali sorgu servisleri. | Ransomware groups, leak sites and breach-lookup services.
link | Link analizi | Link analysis | Şüpheli linki açmadan inceleme, kısa link çözme, arşiv. | Inspect suspicious links safely: unshorten, trace, archive.
osint | OSINT | OSINT | Kullanıcı adı, hesap ve açık kaynak araştırma araçları. | Username, account and open-source research tools.
blog | Blog / Arşiv | Blog / Archive | Araştırma blogları, arşivler ve derleme (awesome) listeleri. | Research blogs, archives and curated (awesome) lists.
privacy | Gizlilik | Privacy | Gizlilik ve güvenlik araçları ile rehberleri. | Privacy and security tools and guides.
mail | E-posta | Email | Geçici adresler, takma adlar ve gizli posta servisleri. | Disposable addresses, aliases and private mail services.
tr | Türkiye / Resmî | Turkey / Official | Resmî kurumlar, bildirim ve ihbar adresleri. | Official agencies, reporting and advisory pages.
vds | VDS ve hosting | VDS and hosting | Sunucu ve VDS sağlayıcıları. | Server and VDS providers.
search | Arama motorları | Search engines | Alternatif ve gizlilik odaklı arama. | Alternative and privacy-focused search.
tg-malware | Telegram · Malware kanalları | Telegram · Malware channels | Malware odaklı Telegram kanalları. | Malware-focused Telegram channels.
telegram | Telegram · Siber güvenlik kanalları | Telegram · Cybersecurity channels | Pentest, OSINT, red/blue team ve Linux üzerine genel kanallar. | General channels on pentesting, OSINT, red/blue team and Linux.
tgk | Telegram keşif | Telegram discovery | Kanal bulma ve Telegram analiz araçları. | Channel discovery and Telegram analytics tools.
x | X (Twitter) hesapları | X (Twitter) accounts | Takip etmeye değer araştırmacılar: zararlı yazılım avcıları, tersine mühendisler ve exploit geliştiriciler. | Researchers worth following: malware hunters, reverse engineers and exploit developers.
  x/av | Malware ve tehdit avı | Malware and threat hunting
  x/re | Tersine mühendislik ve exploit | Reverse engineering and exploits
  x/genel | Diğer araştırmacılar | Other researchers
forum | Forum / topluluk | Forums / communities | Güvenlik ve teknoloji toplulukları. | Security and tech communities.
youtube | YouTube kanalları | YouTube channels | Siber güvenlik, yazılım, kriptoloji ve bilgi kanalları; konuya göre ayrılmış, her birinin yanında kısa not. | Cybersecurity, software, cryptology and general-knowledge channels, grouped by topic with a short note on each.
  youtube/bug | Bug bounty ve sızma testi | Bug bounty and pentesting
  youtube/malware | Malware ve tersine mühendislik | Malware and reverse engineering
  youtube/egitim | Siber güvenlik eğitimi ve blog | Security education and blogs
  youtube/belgesel | Belgesel, haber ve teknoloji | Documentaries, news and tech
  youtube/kripto | Kriptoloji ve matematik | Cryptology and mathematics
  youtube/yazilim | Yazılım, Linux ve mimari | Software, Linux and architecture
  youtube/genel | Finans, psikoloji ve diğer | Finance, psychology and more
mix | Karma listeler | Mixed lists | Her konudan bağlantıyı tek yerde toplayan derleme (aggregator) sayfaları: hacking, OSINT, gizlilik, self-hosting ve ücretsiz kaynaklar. | Aggregator pages that collect links on every topic in one place: hacking, OSINT, privacy, self-hosting and free resources.
index | Index | Index | Link dizinleri: awesome listeler, OSINT Framework, start.me sayfaları. | Link directories: awesome lists, OSINT Framework, start.me pages.
`;
