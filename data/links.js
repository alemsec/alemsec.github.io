/* ════════════════════════════════════════════════════════════════
   LİNKLER  ·  Gateway sayfasındaki tüm bağlantılar
   ════════════════════════════════════════════════════════════════
   Bir satır = bir link. Alanlar  |  işaretiyle ayrılır:

     adres | görünen ad | TR açıklama (!) | EN açıklama (!) | kategori | renk

   • adres      : https:// yazmasan da olur.  Telegram için  t.me/kanaladi
   • görünen ad : boş bırakırsan adres görünür
   • açıklama   : linkin yanındaki "!" işaretine basınca/üzerine gelince çıkan 2-3 kelime.
                  EN boşsa TR gösterilir; ikisi de boşsa genel bir yazı görünür.
   • kategori   : categories.js'teki id.  Alt başlık için malware/sandbox.
                  Birden fazla kategori için virgül:  malware,cti
   • renk       : istersen, virgülle birden fazla:
                    sari     ★ favori (kategoride en üstte görünür)
                    kirmizi  ⚠ dikkat: canlı zararlı olabilir, sanal makinede aç
                    mor      ◆ ileri seviye
                    yesil    ● ücretsiz / yeni başlayana uygun

   KISA YAZIM (en kolayı):   adres | görünen ad | kategori
        örnek:   tryhackme.com | TryHackMe | methodology
        açıklama ve rengi sonra eklersin. Kategori kimlikleri için gateway?duzenle aç, en üstte yazar.

   • kategori sonuna !  : o kategoride en üstte durur.  Örnek:  cti!   forum!   (favoriler sari onların altında)
   • aynı adres 2 kez   : SON satır geçerli olur. Güncellemek için eskisini aramana gerek yok, yeni satırı alta yaz.

   Yeni link = yeni satır (herhangi bir yere yazabilirsin; kategoriye göre otomatik dağılır).
   Silmek      = satırı sil.      Geçici kapatmak = satırın başına  #  koy.
   Satırda  |  ve  `  karakterlerini metin içinde kullanma.
   Hatalı satır sadece kendini bozar; sayfanın geri kalanı çalışır.
   Hata bulmak için adres sonuna  ?duzenle  ekle:  gateway?duzenle
   ════════════════════════════════════════════════════════════════ */
window.GW_LINKS = String.raw`

# ───── Metodoloji (methodology) · 16 ─────
attack.mitre.org | MITRE ATT&CK | Saldırganlar nasıl saldırır? (TTP) | How do attackers operate? (TTPs) | methodology | sari
capec.mitre.org | CAPEC | Yaygın saldırı kalıpları | Common attack patterns | methodology
d3fend.mitre.org | MITRE D3FEND | Nasıl savunuruz? | How do we defend? | methodology
owasp.org/www-project-top-ten/ | OWASP Top 10 | Yaygın web zafiyetleri | Common web vulnerabilities | methodology | sari,yesil
tryhackme.com | TryHackMe | Hiçbir şey bilmiyorsan buradan başla | Start here if you’re new | methodology | sari,yesil
hackthebox.com | Hack The Box | Orta ve ileri seviye | Intermediate and advanced | methodology | sari
portswigger.net/web-security | PortSwigger Academy | Sıfırdan ileri seviyeye web güvenliği | Web security from beginner to advanced | methodology | sari,yesil
vulnhub.com | VulnHub | Canlı deneyim için zafiyetli makineler | Vulnerable VMs for hands-on practice | methodology | sari,yesil
pentesterlab.com | PentesterLab | Kendini test et | Test yourself | methodology
pwn.college |  | Düşük seviye tersine mühendislik | Low-level reverse engineering | methodology | sari,mor

gchq.github.io/CyberChef | CyberChef | Kod çözme, base64, XOR, hash ve veri dönüştürme için "siber İsviçre çakısı" | The "cyber Swiss Army knife" for decoding, base64, XOR, hashing and data transforms | methodology,malware/re | sari,yesil
github.com/swisskyrepo/PayloadsAllTheThings | PayloadsAllTheThings | Web ve pentest payload başvuru kaynağı | Reference collection of web and pentest payloads | methodology,malware/shell | sari
picoctf.org | picoCTF | Yeni başlayanlar için en iyi ücretsiz CTF ve pratik alanı | The best free CTF and practice ground for beginners | methodology | yesil
hacktricks.wiki | HackTricks | Pentest ve red team bilgi tabanı | Pentest and red-team knowledge base | methodology,blog | sari,mor
ost2.fyi/Learning-Paths.html | OpenSecurityTraining2 | Bedava, ciddi eğitim: öğrenme yolları; tersine mühendislik, Windows ve firmware güvenliği | Free, serious training: learning paths for reverse engineering, Windows and firmware security | methodology | sari,yesil
hackers-arise.com | Hackers-Arise | Master OTW’den etik hacking: ücretsiz yazılar, ücretli canlı kurslar | Ethical hacking from Master OTW: free articles, paid live courses | methodology,blog
detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html | The Pyramid of Pain | Göstergeleri saldırgana verdikleri zarara göre sıralar; temel çerçeve | Ranks indicators by the pain they cause the adversary; the foundational framework | methodology,cti | sari,yesil
medium.com/katies-five-cents/a-cyber-threat-intelligence-self-study-plan-part-1-968b5a8daf9a | CTI kendi kendine öğrenme planı · 1 | Katie Nickels: CTI’ye sıfırdan başlama planı, 1. bölüm | Katie Nickels: a self-study plan for getting into CTI, part 1 | methodology,cti | sari,yesil
medium.com/katies-five-cents/a-cyber-threat-intelligence-self-study-plan-part-2-d04b7a529d36 | CTI kendi kendine öğrenme planı · 2 | Katie Nickels: CTI öğrenme planının 2. bölümü | Katie Nickels: the self-study plan, part 2 | methodology,cti | yesil

# ───── Malware (malware) · 44 ─────
bazaar.abuse.ch | MalwareBazaar | Zararlı örnek çekmek için standart; API’si var | The standard place to pull samples; has an API | malware/ornek | kirmizi
threatfox.abuse.ch | ThreatFox | IOC paylaşım platformu (abuse.ch) | IOC sharing platform (abuse.ch) | malware/ioc,cti
tria.ge | Triage | Hızlı, ücretsiz sandbox; okunur rapor ve otomatik zararlı yapılandırması çıkarma. Gönderilenler herkese açık, silinemez | Fast, free sandbox with readable reports and automatic malware config extraction. Submissions are public and can't be deleted | malware/sandbox | yesil,sari
intezer.com |  | Kod benzerlik analizi | Code similarity analysis | malware/sandbox
ghidra-sre.org |  | Tersine mühendislik aracı | Reverse engineering tool | malware/re | mor
vx-underground.org |  | Zararlı yazılım arşivi | Malware archive | malware/ornek | kirmizi,sari
loldrivers.io |  | Zafiyetli sürücü listesi | Vulnerable driver list | malware/ioc
lolrmm.io |  | Kötüye kullanılan RMM | Abused RMM tools | malware/ioc
unpac.me |  | Otomatik unpacker | Automated unpacker | malware/sandbox | mor
koodous.com |  | Android zararlı analizi | Android malware analysis | malware/ornek
filescan.io |  | Dosya tarama sandbox’ı | File scan sandbox | malware/sandbox
malshare.com |  | Zararlı örnek deposu | Malware sample repo | malware/ornek | kirmizi
cybercrime-tracker.net |  | C2 sunucu takibi | C2 server tracker | malware/ioc
malpedia.caad.fkie.fraunhofer.de | Malpedia | Zararlı aile profilleri + YARA | Malware family profiles + YARA | malware/ioc
class.malware.re |  | Malware analiz dersi | Malware analysis course | malware/re | mor
revshells.com |  | Reverse shell üretici | Reverse shell generator | malware/shell
0xpat.github.io | 0xPat | Sıfırdan C++ loader, AV atlatma | A C++ loader from scratch, AV bypass | malware/dev,blog
github.com/rootkit-io/awesome-malware-development | Awesome Malware Development | Malware geliştirme kaynaklarının derlemesi; kalan her şeyin dizini | Curated malware-development resources; an index of everything else | malware/dev,index
gtfobins.github.io |  | Yetki yükseltme listesi | Privilege escalation list | malware/shell
docguard.io |  | Zararlı belge analizi | Malicious document analysis | malware
capesandbox.com | CAPE | Zararlıdan yapılandırma ve asıl yükü çıkarmada en iyisi; ücretsiz sürüm hesap açtıktan sonra elle onay ister | Best at extracting malware configs and payloads; the free instance needs manual account activation | malware/sandbox | mor
lolbas-project.github.io |  | LOLBAS listesi | LOLBAS list | malware/shell
offsec.tools |  | Offsec araç arama | Offsec tool search | malware/shell
dnspy.io |  | dnSpy .NET aracı | dnSpy .NET tool | malware/re
urlhaus.abuse.ch | URLhaus | Zararlı URL listesi (abuse.ch) | Malicious URL feed (abuse.ch) | malware/ioc,cti,link
feodotracker.abuse.ch |  | Botnet C2 listesi | Botnet C2 tracker | malware/ioc,cti
sslbl.abuse.ch |  | Kötü SSL sertifikaları | Bad SSL certificates | malware/ioc,cti
yaraify.abuse.ch |  | YARA ile tarama | YARA scanning | malware/ioc,cti
any.run | ANY.RUN | Etkileşimli sandbox: zararlıyı kendin tıklayarak çalıştırırsın. Ücretsiz planda analizler herkese açık | Interactive sandbox: you click through the malware yourself. Free-plan analyses are public | malware/sandbox,cti | yesil,sari
hybrid-analysis.com | Hybrid Analysis | CrowdStrike Falcon Sandbox altyapısıyla ücretsiz sandbox; ayda 30 dosya yükleme sınırı | Free sandbox powered by CrowdStrike Falcon Sandbox; 30 uploads a month | malware/sandbox,cti
opentip.kaspersky.com | Kaspersky OpenTIP | Kaspersky'nin ücretsiz tehdit portalı ve bulut sandbox'ı; ücretsizlerde nadir olan gizli gönderim seçeneği var | Kaspersky's free threat portal and cloud sandbox; offers private submission, rare among free tools | malware/sandbox,cti | sari
docguard.io | DocGuard | Word, Excel ve PDF eklerinde uzman yapısal analiz; VirusTotal'ın belge motorlarından biri | Structural analysis specialised in Office and PDF attachments; one of VirusTotal's document engines | malware/sandbox
metadefender.com | MetaDefender Cloud | OPSWAT'ın 20'den fazla antivirüs motoruyla dosya, URL ve IP taraması; hesap gerekmez | OPSWAT's scanner with 20+ antivirus engines for files, URLs and IPs; no account needed | malware/sandbox,cti | yesil
threat.zone | Threat.Zone | Malwation'ın hipervizör tabanlı sandbox'ı: Windows, Linux, macOS, Android; ücretsiz planda günde 50 analiz | Malwation's hypervisor-level sandbox for Windows, Linux, macOS and Android; free plan: 50 submissions a day | malware/sandbox,cti | sari
joesandbox.com | Joe Sandbox | En derin raporları veren sandbox; ücretsiz Cloud Basic sürümünde analizler herkese açık | The deepest reports of any sandbox; the free Cloud Basic tier publishes analyses | malware/sandbox,cti | sari
malware-traffic-analysis.net |  | Ağ trafiği vakaları | PCAP case studies | malware/sandbox
github.com/mandiant/capa |  | Yetenek tespiti | Capability detection | malware/re | mor
github.com/mandiant/flare-floss |  | Gizli string çıkarma | Hidden string extraction | malware/re
github.com/horsicq/Detect-It-Easy |  | Paketleyici tespiti | Packer detection | malware/re
github.com/kevoreilly/CAPEv2 |  | Zararlı config çıkarır | Malware config extractor | malware/sandbox | mor
github.com/volatilityfoundation/volatility3 |  | Bellek analizi | Memory forensics | malware/sandbox | mor
github.com/WithSecureLabs/chainsaw |  | Windows log avı | Windows log hunting | malware/sandbox
github.com/Yamato-Security/hayabusa |  | Olay günlüğü avı | Event log hunting | malware/sandbox | mor
docs.velociraptor.app |  | Uç nokta adli bilişim | Endpoint forensics | malware/sandbox
github.com/DidierStevens/DidierStevensSuite |  | PDF/Office analizi | PDF/Office analysis | malware/sandbox
github.com/zeek/zeek |  | Ağ izleme | Network monitoring | malware/sandbox
suricata.io |  | IDS/IPS motoru | IDS/IPS engine | malware/sandbox
arkime.com |  | Paket yakalama | Packet capture | malware/sandbox

# ───── CTI (Siber Tehdit İstihbaratı) (cti) · 100 ─────
shodan.io |  | İnternet cihaz arama | Internet device search | cti
www.cisa.gov/known-exploited-vulnerabilities-catalog | CISA KEV | Gerçekte sömürülen açıkların resmî listesi: yama önceliği için ilk bakılacak yer | Official list of vulnerabilities exploited in the wild: the first stop for patch priority | cti | sari
detection.fyi | detection.fyi | Hazır Sigma, YARA ve diğer tespit kurallarında arama | Search across ready-made Sigma, YARA and other detection rules | cti,malware/ioc | sari
censys.io |  | İnternet tarama motoru | Internet scan engine | cti
# KAPANDI (BinaryEdge 31.03.2025’te kapatıldı): binaryedge.io |  | Saldırı yüzeyi taraması | Attack surface scanning | cti
onyphe.io |  | Siber savunma araması | Cyber defense search | cti
greynoise.io |  | Tarama gürültüsü analizi | Scan noise analysis | cti
fofa.info |  | Siber varlık arama | Cyber asset search | cti
zoomeye.org |  | Siber varlık arama | Cyber asset search | cti
netlas.io |  | İnternet tarama araması | Internet scan search | cti
fullhunt.io |  | Saldırı yüzeyi keşfi | Attack surface discovery | cti
leakix.net |  | Sızıntı ve açık servis | Leaks and exposed services | cti,leak
criminalip.io |  | Tehdit IP istihbaratı | Threat IP intelligence | cti
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): odin.io |  | İnternet tarama motoru | Internet scan engine | cti
securitytrails.com |  | DNS geçmişi | DNS history | cti
scans.io |  | Tarama veri kümeleri | Scan datasets | cti
intelx.io |  | İstihbarat araması | Intelligence search | cti,leak
hudsonrock.com |  | Infostealer istihbaratı | Infostealer intelligence | cti,leak
fireintel.io |  |  |  | cti
threatmon.io |  | Tehdit izleme | Threat monitoring | cti
socradar.io |  | Tehdit istihbaratı | Threat intelligence | cti
brandefense.io |  | Dijital risk koruması | Digital risk protection | cti
pulsedive.com |  | Tehdit istihbaratı | Threat intelligence | cti
vulners.com |  | Zafiyet veritabanı | Vulnerability database | cti
crt.sh |  | Sertifika şeffaflığı | Certificate transparency | cti
certstream.calidog.io |  | Canlı sertifika akışı | Live certificate stream | cti
urlscan.io |  | URL tarama analizi | URL scan analysis | cti,link
virustotal.com |  | Dosya ve URL tarama | File and URL scan | cti,link | yesil
talosintelligence.com |  | Cisco tehdit istihbaratı | Cisco threat intel | cti
abuseipdb.com |  | Kötü IP veritabanı | Abusive IP database | cti
apivoid.com |  | Tehdit API’leri | Threat APIs | cti
phishtank.com |  | Oltalama veritabanı | Phishing database | cti
viewdns.info |  | DNS sorgu araçları | DNS lookup tools | cti
dnslytics.com |  | DNS analiz araçları | DNS analysis tools | cti
dnsviz.net |  | DNSSEC görselleştirme | DNSSEC visualization | cti
dnstwister.report |  | Alan adı benzetmeleri | Domain lookalikes | cti
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): bgpview.io |  | BGP ve ASN bilgisi | BGP and ASN info | cti
builtwith.com |  | Site teknoloji tespiti | Site tech detection | cti
publicwww.com |  | Kaynak kod arama | Source code search | cti
grep.app |  | Kod arama motoru | Code search engine | cti
searchcode.com |  | Kod arama motoru | Code search engine | cti
grayhatwarfare.com |  | Açık bucket arama | Open bucket search | cti
hunter.io |  | E-posta bulma | Email finder | cti
wigle.net |  | Kablosuz ağ haritası | Wi-Fi network map | cti
hackertarget.com |  | Çevrimiçi tarama araçları | Online scan tools | cti
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): clouddiff.org |  |  |  | cti
web-check.xyz |  | Site analiz aracı | Site analysis tool | cti
securityheaders.com |  | HTTP başlık kontrolü | HTTP header check | cti
district4labs.com |  |  |  | cti
ivre.rocks |  | Ağ keşif çerçevesi | Network recon framework | cti
intelligencesecurity.io |  |  |  | cti
behindtheemail.com |  | E-posta OSINT’i | Email OSINT | cti,osint
whatsmyname.app | WhatsMyName | Kullanıcı adını yüzlerce sitede arar (yeni adres) | Searches a username across hundreds of sites (new address) | cti,osint
osint.industries | OSINT Industries | E-posta, telefon ve kullanıcı adına bağlı hesapları anlık bulan ücretli OSINT servisi (araştırmacılar için) | Paid OSINT service that finds accounts tied to an email, phone or username in real time (for investigators) | cti,osint
osint.link |  | OSINT bağlantı dizini | OSINT link index | cti,index,osint
osintframework.com |  | OSINT araç dizini | OSINT tool index | cti,index,osint | yesil
osint.al |  | Bağlantı derlemesi | Link aggregator | cti,index
link-base.ms |  | OSINT bağlantı derlemesi, dikkatle aç | OSINT link collection, open with care | cti,index,forum! | kirmizi,sari
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): bgpstream.com |  | BGP olay takibi | BGP event tracking | cti
leakradar.io |  | Sızıntı arama | Leak search | cti
breachsense.com |  | Sızıntı izleme | Breach monitoring | cti
spycloud.com |  | Sızıntı istihbaratı | Breach intelligence | cti
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): darksearch.io |  | Dark web arama | Dark web search | cti
ipsniper.info |  |  |  | cti
escape.tech |  | API güvenlik testi | API security testing | cti
leakcheck.io |  | Sızıntı kontrolü | Breach check | cti,osint
leak-lookup.com |  | Sızıntı arama | Breach lookup | cti,osint
breachdetective.com |  | Sızıntı kontrolü | Breach check | cti,osint
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): intelrepository.com |  |  |  | cti,osint
shhgit.com |  | GitHub sır taraması | GitHub secret scanning | cti
cisagov.github.io/kev-data | CISA KEV | Aktif sömürülen açıklar listesi (CISA’nın GitHub kopyası; cisa.gov Türkiye’den engelli olabiliyor) | Known exploited vulns list (CISA’s GitHub mirror) | cti
vulncheck.com/kev | VulnCheck KEV | CISA’dan geniş ve erken sömürülen açık listesi, kanıt linkleriyle (ücretsiz üyelik) | Wider, earlier exploited-vuln list with evidence links (free sign-up) | cti
first.org/epss |  | Sömürülme olasılığı | Exploit probability | cti
nvd.nist.gov |  | Ulusal zafiyet veritabanı: CVSS puanı ve etkilenen ürünler | National vulnerability database: CVSS scores and affected products | cti,methodology | sari
cve.org |  | Zafiyetlere verilen resmî CVE numaraları | Official CVE IDs assigned to vulnerabilities | cti,methodology | sari
osv.dev |  | Açık kaynak zafiyetler | Open-source vulns | cti
exploit-db.com |  | Herkese açık exploit arşivi, kodları sanal makinede dene | Public exploit archive, test the code in a VM | cti,malware/shell | sari,kirmizi
packetstormsecurity.com |  |  |  | cti
github.com/advisories |  |  |  | cti
shadowserver.org |  |  |  | cti
cwe.mitre.org |  |  |  | cti
phishtank.org |  | Oltalama URL DB | Phishing URL database | cti,link
openphish.com |  |  |  | cti,link
phishstats.info |  | Oltalama beslemesi | Phishing feed | cti
otx.alienvault.com |  | Topluluk tehdit verisi | Community threat intel | cti
maltiverse.com |  |  |  | cti
ransomware.live |  | Fidye yazılımı gruplarını ve kurbanlarını canlı takip eder | Live tracker of ransomware groups and their victims | cti,leak,malware/ioc | sari,yesil
ransomlook.io | RansomLook | Açık ve API’li fidye grubu takibi | Open ransomware group tracker with an API | cti,leak
github.com/montysecurity/C2-Tracker |  | C2 sunucu listesi | C2 server list | cti
malpedia.caad.fkie.fraunhofer.de/actors |  |  |  | cti
attack.mitre.org/groups |  |  |  | cti
github.com/BrewedIntel/apt-resources |  |  |  | cti
github.com/SigmaHQ/sigma |  |  |  | cti
github.com/Yara-Rules/rules |  |  |  | cti
malapi.io |  |  |  | cti
unprotect.it |  |  |  | cti
opencti.io |  | CTI platformu | CTI platform | cti
misp-project.org | MISP | Açık kaynak tehdit paylaşım platformu | Open-source threat sharing platform | cti,methodology
thehive-project.org |  |  |  | cti
github.com/intelowlproject/IntelOwl |  |  |  | cti
github.com/smicallef/spiderfoot |  | OSINT otomasyonu | OSINT automation | cti
github.com/laramies/theHarvester |  | E-posta/alan adı keşfi | Email/domain recon | cti
siberkapan.org |  |  |  | cti,tr
rapiddns.io |  |  |  | cti
bgp.tools |  |  |  | cti
haveibeenpwned.com |  | Sızıntıda mıyım? | Was I breached? | cti,leak
databreaches.net |  |  |  | cti,leak
ahmia.fi |  | Tor arama motoru | Tor search engine | cti

# ───── Fidye & sızıntı takibi (leak) · 5 ─────
github.com/joshhighet/ransomwatch |  | Fidye sitesi izleyici | Leak-site monitor | leak
x.com/DarkWebInformer | Dark Web Informer | Günlük sızıntı haberleri | Daily leak news | leak,cti
haveibeensold.app |  | Veri satışında mıyım? | Am I in sold data? | leak
cavalier.hudsonrock.com | Hudson Rock Cavalier | Infostealer sızıntı sorgusu | Infostealer leak lookup | leak,cti
ransomwhere.org | Ransomwhere | Fidye ödemesi takibi; diğerlerinde yok | Ransom payment tracking, which the others lack | leak

# ───── Link analizi (link) · 3 ─────
web.archive.org | Wayback Machine | Sayfa arşivi | Page archive | link
unshorten.me |  | Kısa linki aç | Expand short links | link
wheregoes.com |  | Yönlendirme zinciri | Redirect tracer | link

# ───── OSINT (osint) · 3 ─────
github.com/p1ngul1n0/blackbird | Blackbird | Kullanıcı adı ve e-posta OSINT aracı (açık kaynak; eski Heroku adresi kapandı) | Username and email OSINT tool (open source; the old Heroku address is gone) | osint
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): accountanalysis.app |  | Hesap analizi | Account analysis | osint
truthnest.com |  | Sosyal medya analizi | Social media analysis | osint
social-searcher.com |  | Sosyal medya arama | Social media search | osint

# ───── Blog / Arşiv (blog) · 66 ─────
tmpout.sh |  | Tersine mühendislik zini | Reverse engineering zine | blog | mor
phrack.org |  | Hacker e-dergisi | Hacker e-zine | blog | mor
gynvael.coldwind.pl |  | Güvenlik araştırma blogu | Security research blog | blog
0xtoxin.github.io |  |  |  | blog
d01a.github.io |  |  |  | blog
hasherezade.github.io |  | Malware analiz blogu | Malware analysis blog | blog | mor
alchemistowl.org/pocorgtfo/ |  | PoC GTFO dergisi | PoC GTFO journal | blog
mehmetince.net/posts/ |  | Türkçe güvenlik yazıları | Turkish security posts | blog
vmfunc.re |  |  |  | blog
ducks.party |  |  |  | blog
itm4n.github.io |  | Windows güvenlik blogu | Windows security blog | blog
blog.coffinsec.com |  |  |  | blog
cocomelonc.github.io | cocomelonc | Kodla, adım adım; hem Linux hem Windows | Code-first, step by step; Linux and Windows | malware/dev,blog
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): blackfes.com |  |  |  | blog
ti.qianxin.com/blog/ |  | Tehdit istihbaratı blogu | Threat intel blog | blog
gokhansengun.com |  |  |  | blog
rapid7.com/blog/ |  | Şirket güvenlik blogu | Vendor security blog | blog
thedfirreport.com | The DFIR Report | Fidye yazılımı saldırılarının uçtan uca, IOC’li anlatımı | End-to-end ransomware intrusion write-ups, with IOCs | blog,cti | sari
reverse.put.as |  | Tersine mühendislik yazıları | Reverse engineering posts | blog | mor
labs.nettitude.com/blog/ |  | Kırmızı takım blogu | Red team blog | blog
windowsir.blogspot.com |  | Windows adli bilişim | Windows forensics | blog
securelist.com | Securelist | Kaspersky’nin APT ve zararlı yazılım raporları; en derin teknik detay | Kaspersky’s APT and malware reports, with the deepest technical detail | blog,cti | sari
thehackernews.com |  | Güvenlik haberleri | Security news | blog
schneier.com |  | Güvenlik yorumları | Security commentary | blog
polaryse.github.io |  |  |  | blog
malwaretech.com | MalwareTech | Marcus Hutchins: teknik anlatım + bağlam | Marcus Hutchins: technical depth plus context | blog
alisezisli.com.tr | Ali Sezişli | Linux sistem yöneticisinin kişisel sitesi: Linux, kabuk betikleri, açık kaynak | A Linux sysadmin’s personal site: Linux, shell scripting, open source | blog
infosecwriteups.com |  | Güvenlik yazıları | Security write-ups | blog
devilinside.me |  |  |  | blog
basriakkaya.com |  |  |  | blog
0xdf.gitlab.io/cheatsheets/offsec |  | Offsec kopya kâğıdı | Offsec cheat sheets | blog
blog.calif.io |  | Güvenlik araştırma blogu | Security research blog | blog
projectzero.google | Project Zero | Sıfırıncı gün araştırması (yeni adres) | Zero-day research (new address) | blog | sari,mor
acikkaynakfikirler.com/egitimler/ |  |  |  | blog
mirror.sibersunucu.com |  |  |  | blog
github.com/jivoi/awesome-osint |  | OSINT derleme listesi | OSINT curated list | blog,index
github.com/pluja/awesome-privacy |  | Gizlilik derleme listesi | Privacy curated list | blog,index
awesome-selfhosted.net |  | Kendi sunucunda barındır | Self-hosted apps | blog,index
github.com/0xor0ne/awesome-list |  |  |  | blog,index
github.com/t1Sh1n4/mlwr_blogs |  | Malware blog listesi | Malware blog list | blog,index
github.com/CyberMonitor/APT_CyberCriminal_Campagin_Collections |  | APT kampanya arşivi | APT campaign archive | blog,index
css.csail.mit.edu/6.5660/years.html |  | MIT güvenlik dersi | MIT security course | blog
overthewire.org |  | Wargame oyunları | Wargames | blog | yesil
reddit.com/r/hacking/wiki |  | Hacking wiki’si | Hacking wiki | blog,index
bleepingcomputer.com | BleepingComputer | Güvenlik haberleri ve yardım forumu | Security news and help forums | blog
krebsonsecurity.com | Krebs on Security | Siber suç ve veri ihlali haberciliği | Cybercrime and breach reporting | blog | sari
therecord.media | The Record | Siber politika ve tehdit haberleri | Cyber policy and threat news | blog
cyberscoop.com | CyberScoop | Siber güvenlik haberleri | Cybersecurity news | blog
isc.sans.edu | SANS ISC Günlüğü | Günlük tehdit gözlemleri | Daily threat handler diary | blog
helpnetsecurity.com | Help Net Security | Güvenlik haberleri ve incelemeler | Security news and reviews | blog

# ── Araştırma blogları · Kasım 2026'da eklendi (hepsi canlı, düzenli yayın yapıyor) ──
cloud.google.com/blog/topics/threat-intelligence | Google Threat Intelligence (Mandiant) | Mandiant ve GTIG’den saha vakaları, aktör raporları | Frontline cases and actor reports from Mandiant and GTIG | blog,cti | sari
portswigger.net/research | PortSwigger Research | Web güvenliğinde en yeni saldırı teknikleri | Cutting-edge web attack techniques | blog | sari
unit42.paloaltonetworks.com | Unit 42 | Palo Alto Networks tehdit araştırması; haftalık takibe uygun | Palo Alto Networks threat research; good for weekly tracking | blog,cti | sari
welivesecurity.com/en/eset-research/ | ESET Research | APT ve zararlı yazılım araştırmaları | APT and malware research | blog,malware/re
research.checkpoint.com | Check Point Research | Haftalık tehdit istihbaratı raporları | Weekly threat intelligence reports | blog,cti
elastic.co/security-labs | Elastic Security Labs | Malware analizi ve tespit kuralları | Malware analysis and detection rules | blog,cti,malware/re
sentinelone.com/labs | SentinelLABS | Malware, APT ve exploit araştırması | Malware, APT and exploit research | blog,malware/re
blog.trailofbits.com | Trail of Bits | Denetim, kriptografi ve güvenli kod | Audits, cryptography and secure code | blog | mor
troyhunt.com | Troy Hunt | Veri ihlalleri, Have I Been Pwned’in kurucusundan | Data breaches, from the creator of Have I Been Pwned | blog,leak
darknetdiaries.com | Darknet Diaries | Hacker ve siber suç hikâyeleri podcast’i | Hacker and cybercrime stories podcast | blog | yesil
citizenlab.ca | Citizen Lab | Casus yazılımların sivil topluma karşı kullanımını belgeler | Documents spyware abuse against civil society | blog,cti,privacy | sari
securitylab.amnesty.org | Amnesty Security Lab | Pegasus ve Predator gibi casus yazılımların adli analizi | Forensic analysis of Pegasus, Predator and other spyware | blog,privacy | sari
intel471.com/blog | Intel 471 | Suç ekonomisinin, broker’ların ve kitlerin gerçek haritası | A real map of the crime economy, brokers and kits | blog,cti
volexity.com/blog/ | Volexity | Devlet destekli sızmaların adli dökümü | Forensic write-ups of state-sponsored intrusions | blog,cti | sari
cisa.gov/news-events/cybersecurity-advisories | CISA Advisories | Resmî uyarılar ve aktif tehdit bültenleri; haftalık takibe uygun | Official alerts and active-threat advisories; good for weekly tracking | blog,cti | sari
mandiant.com/m-trends | M-Trends | Mandiant’ın yıllık olay müdahale raporu (Google Cloud’a yönlenebilir) | Mandiant’s annual incident response report (may redirect to Google Cloud) | cti,blog
verizon.com/business/resources/reports/dbir/ | Verizon DBIR | Yıllık veri ihlali araştırma raporu | Annual Data Breach Investigations Report | cti,blog

# ───── Gizlilik (privacy) · 36 ─────
awesome-privacy.xyz |  | Gizlilik araç listesi | Privacy tool list | privacy,index
thenewoil.org |  | Gizlilik rehberi | Privacy guide | privacy
prism-break.org |  | Gizlilik alternatifleri | Privacy alternatives | privacy,index
ssd.eff.org |  | EFF savunma rehberi | EFF defense guide | privacy | yesil
privacyguides.org |  | Gizlilik rehberleri | Privacy guides | privacy | yesil
techlore.tech |  | Gizlilik eğitimi | Privacy education | privacy
anonymousplanet.net |  | Anonimlik rehberi | Anonymity guide | privacy
qubes-os.org |  | İzole işletim sistemi | Compartmentalized OS | privacy | mor
tails.net |  | Anonim canlı sistem | Anonymous live OS | privacy
whonix.org |  | Tor’lu işletim sistemi | Tor-based OS | privacy | mor
grapheneos.org |  | Güvenli Android | Hardened Android | privacy
calyxos.org |  | Gizlilik Android’i | Privacy Android | privacy
mullvad.net |  | Gizlilik VPN’i | Privacy VPN | privacy
quad9.net |  | Güvenli DNS | Secure DNS | privacy
nextdns.io |  | DNS filtreleme | DNS filtering | privacy
geti2p.net |  | I2P anonim ağı | I2P anonymous network | privacy
torproject.org |  | Tor ağı | Tor network | privacy | yesil
librewolf.net |  | Gizlilik tarayıcısı | Privacy browser | privacy
signal.org |  | Şifreli mesajlaşma | Encrypted messaging | privacy | yesil
simplex.chat |  | Kimliksiz mesajlaşma | Identity-free messaging | privacy
getsession.org |  | Anonim mesajlaşma | Anonymous messaging | privacy
element.io |  | Matrix istemcisi | Matrix client | privacy
threema.com |  | Şifreli mesajlaşma | Encrypted messaging | privacy
briarproject.org |  | Çevrimdışı mesajlaşma | Offline messaging | privacy
delta.chat |  | E-posta tabanlı sohbet | Email-based chat | privacy
onionshare.org |  | Anonim dosya paylaşımı | Anonymous file sharing | privacy
proton.me |  | Şifreli e-posta | Encrypted email | privacy,mail
tuta.com |  | Şifreli e-posta | Encrypted email | privacy,mail
simplelogin.io |  | E-posta takma adı | Email aliases | privacy,mail
keepass.info |  | Yerel parola yöneticisi | Local password manager | privacy
veracrypt.io |  | Disk şifreleme | Disk encryption | privacy
cryptomator.org |  | Bulut şifreleme | Cloud encryption | privacy
bleachbit.org |  | Güvenli dosya silme | Secure file cleaner | privacy
privacytools.io |  | Gizlilik araçları | Privacy tools | privacy,index

# ── Risk altındakiler için dijital güvenlik · Kasım 2026'da eklendi ──
accessnow.org/digital-security/ | Access Now Yardım Hattı | Risk altındakilere 7/24 ücretsiz dijital güvenlik desteği | Free 24/7 digital security help for people at risk | privacy | yesil
securityinabox.org | Security in a Box | Risk altındakiler için adım adım güvenlik rehberi | Step-by-step security guides for people at risk | privacy | yesil

# ───── E-posta (mail) · 5 ─────
mail.tm |  | Geçici e-posta | Disposable email | mail | yesil
maildrop.cc |  | Hesapsız geçici posta | No-signup inbox | mail | yesil
addy.io |  | E-posta takma adları | Email aliases | mail | yesil
relay.firefox.com | Firefox Relay | Firefox e-posta maskesi | Firefox email masks | mail | yesil
mail-tester.com |  | E-posta spam testi | Email spam test | mail | yesil

# ───── Türkiye / Resmî (tr) · 11 ─────
siberguvenlik.gov.tr | Siber Güvenlik Başkanlığı | Eski USOM: ulusal siber olay merkezi, CVE ve ihbar | Formerly USOM: national CERT, CVEs and reports | tr,cti | sari
btk.gov.tr | BTK | Bilgi Teknolojileri ve İletişim Kurumu: internet ve haberleşme düzenleyicisi | Türkiye's ICT and telecom regulator | tr | sari
btkakademi.gov.tr | BTK Akademi | Ücretsiz, sertifikalı siber güvenlik ve yazılım eğitimleri | Free certified cybersecurity and software courses | tr,methodology | sari
ihbarweb.org.tr | İhbar Web | BTK'nin yasa dışı internet içeriği ihbar merkezi | BTK's hotline for illegal online content | tr
internetyardim.org.tr | İnternet Yardım Merkezi | Güvenli internet sorunlarına yardım; Alo 141 destek hattı | Help for online safety problems; Alo 141 helpline | tr
guvenliweb.org.tr | Güvenli Web | BTK'nin güvenli internet farkındalık sitesi | BTK's online safety awareness site | tr
internet.btk.gov.tr | BTK İnternet Portalı | İnternet mevzuatı, istatistikler ve hizmetler | Internet regulation, statistics and services | tr
siberguvenlik.gov.tr/zararli-baglantilar |  | Zararlı bağlantı bildir | Report malicious links | tr
siberguvenlik.gov.tr/guvenlik-bildirimleri |  | Güvenlik bildirimleri | Security advisories | tr
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): kvkk.gov.tr/veri-ihlali-bildirimi |  | Veri ihlali bildirimi | Data breach notice | tr
kap.org.tr |  | Kamuyu Aydınlatma Platformu | Public disclosure platform | tr

# ───── VDS ve hosting (vds) · 9 ─────
njal.la |  | Gizlilik odaklı hosting | Privacy-focused hosting | vds
shinjiru.com |  | Hosting sağlayıcısı | Hosting provider | vds
alexhost.com |  | Hosting sağlayıcısı | Hosting provider | vds
bitlaunch.io |  | Kripto ile VPS | VPS with crypto | vds
orangewebsite.com |  | İzlanda hosting’i | Iceland hosting | vds
hammervm.com |  | VPS sağlayıcısı | VPS provider | vds
crazyrdp.org | CrazyRDP | Gizlilik VDS’i | Privacy VDS | vds
hetzner.com |  | Kaliteli VDS | High-quality VDS | vds
cockbox.org |  | VPS sağlayıcısı | VPS provider | vds

# ───── Arama motorları (search) · 5 ─────
searx.space | SearXNG | Takip etmeyen, açık kaynak meta arama motoru: açık sunucuların listesi | Open-source metasearch that doesn't track you: list of public instances | search,privacy | yesil,sari
docs.searxng.org | SearXNG belgeleri | Kendi SearXNG sunucunu kurma rehberi | Guide to running your own SearXNG instance | search | yesil
kagi.com |  | Reklamsız arama | Ad-free search | search
yacy.net |  | Merkeziyetsiz arama | Decentralized search | search | yesil
perplexity.ai |  | Yapay zekâ arama | AI search | search

# ───── Telegram · Malware kanalları (tg-malware) · 7 ─────
t.me/vxunderground |  |  |  | tg-malware | kirmizi
t.me/vekils3c |  | Türkçe kanal | Turkish channel | tg-malware | kirmizi
t.me/malwr |  |  |  | tg-malware | kirmizi
t.me/defcon_news |  |  |  | tg-malware | kirmizi
t.me/GithubBox |  |  |  | tg-malware | kirmizi
t.me/MalwareResearch |  |  |  | tg-malware | kirmizi
t.me/androidMalware |  |  |  | tg-malware | kirmizi

# ───── Telegram · Siber güvenlik kanalları (telegram) · 71 ─────
t.me/faydalikaynak | faydalikaynak | Bu sitenin kanalı: beğenilen ve işe yarayan bağlantılar | This site’s channel: links worth keeping | telegram! | sari
t.me/SiberGuvenlikArsivi | Siber Güvenlik Arşivi | Her konudan siber güvenlik kaynağı bulabileceğin arşiv kanalı | An archive channel with cybersecurity resources on every topic | telegram | sari
t.me/osint_cti | osint_cti | OSINT ve CTI kanalı | OSINT and CTI channel | telegram,cti | sari
t.me/DS_100500 |  | “Dark” etiketli kanal; içeriğine dikkat et | Tagged “dark”; be careful with its content | telegram | kirmizi
t.me/+HSiTvdwHWrFlODA6 |  | “Dark” etiketli kanal (özel davet bağlantısı); içeriğine dikkat et | Tagged “dark” (private invite link); be careful with its content | telegram | kirmizi
t.me/xkeyscrape |  | “Dark” etiketli kanal; içeriğine dikkat et | Tagged “dark”; be careful with its content | telegram | kirmizi
t.me/activedirectorypentesting |  |  |  | telegram
t.me/cibsecurity |  |  |  | telegram
t.me/RalfHackerChannel |  |  |  | telegram
t.me/Social_engineering |  |  |  | telegram
t.me/cybersec_academy |  |  |  | telegram
t.me/WebHacking |  |  |  | telegram
t.me/Bl4ck_Room |  |  |  | telegram
t.me/kind_hack |  |  |  | telegram
t.me/BlueTeamKit |  |  |  | telegram
t.me/infosecmemes |  |  |  | telegram
t.me/bezopasno_soft |  |  |  | telegram
t.me/KiberTehlukesizlik |  |  |  | telegram
t.me/CyberSec_tg |  |  |  | telegram
t.me/CyberSec_TR |  | Türkçe kanal | Turkish channel | telegram
t.me/SiberEgitimler |  | Türkçe kanal | Turkish channel | telegram
t.me/CyberShieldAr |  |  |  | telegram
t.me/RedBlueTM |  |  |  | telegram
t.me/HackTheBox_Training |  |  |  | telegram
t.me/noobhackersyoutube |  |  |  | telegram
t.me/linux_read |  |  |  | telegram
t.me/bash_help |  |  |  | telegram
t.me/offenciveSec |  |  |  | telegram
t.me/xakep_ru |  |  |  | telegram
t.me/it_secur |  |  |  | telegram
t.me/true_secator |  |  |  | telegram
t.me/elliot_cybersec |  |  |  | telegram
t.me/hack_less |  |  |  | telegram
t.me/osint_pythons |  |  |  | telegram
t.me/lab_hack |  |  |  | telegram
t.me/infosec_globe |  |  |  | telegram
t.me/endermanch |  |  |  | telegram
t.me/cveNotify |  |  |  | telegram
t.me/cristallineforum |  |  |  | telegram
t.me/programming_guide |  |  |  | telegram
t.me/CyberSecurityTechnologies |  |  |  | telegram
t.me/github_repos |  |  |  | telegram
t.me/linuxkalii |  |  |  | telegram
t.me/secmedia |  |  |  | telegram
t.me/Professor_Technology |  |  |  | telegram
t.me/zpentestalliance |  |  |  | telegram
t.me/Cognitive_Security |  |  |  | telegram
t.me/Wireless_Cybersecurity |  |  |  | telegram
t.me/CVEDetector |  |  |  | telegram
t.me/brutsecurity |  |  |  | telegram
t.me/NewsDLM |  |  |  | telegram
t.me/GithubRedTeam |  |  |  | telegram
t.me/citsecurity |  |  |  | telegram
t.me/ShellSec |  |  |  | telegram
t.me/ZeroDayDiscussion |  |  |  | telegram
t.me/nsis_cybersec |  |  |  | telegram
t.me/infosec_work |  |  |  | telegram
t.me/thebugbountyhunter |  |  |  | telegram
t.me/a7madn1 |  |  |  | telegram
t.me/book_academ |  |  |  | telegram
t.me/library_Sec |  |  |  | telegram
t.me/Techlibrary_Ebooks |  |  |  | telegram
t.me/zer0day1ab |  |  |  | telegram
t.me/hackertoys |  |  |  | telegram
t.me/Pwn3rzs | Pwn3rzs | Siber güvenlik kanalı | Cybersecurity channel | telegram | sari
t.me/netsvault |  |  |  | telegram
t.me/dark_drg |  |  |  | telegram
t.me/officer_cia |  |  |  | telegram
t.me/proxy_bar |  |  |  | telegram
t.me/learningnets |  |  |  | telegram
t.me/CCNA_CCNP_HUAWEI |  |  |  | telegram

# ───── Telegram keşif (tgk) · 3 ─────
tgstat.com |  | Kanal istatistikleri | Channel analytics | tgk
telemetr.io |  | Telegram analitiği | Telegram analytics | tgk
tganaliz.com/tr |  | Türkçe Telegram analizi | Turkish Telegram analytics | tgk

# ───── Forum / topluluk (forum) · 4 ─────
codeby.net |  | Rus güvenlik topluluğu | Russian infosec community | forum
r10.net |  | Türk webmaster forumu | Turkish webmaster forum | forum
0x00sec.org | 0x00sec | Malware geliştirme ve tersine mühendislik forumu; kalite yüksek | Malware development and reverse-engineering forum; high quality | forum
kernelmode.info/forum/ | KernelMode.info | Eski ama rootkit arşivi hâlâ referans | Old, but its rootkit archive is still a reference | forum

# ───── Index (index) · 12 ─────
start.me/p/aNrBJX/3-iter-bit |  | start.me dizin sayfası | start.me index page | index
reddit.com/r/selfhosted/wiki |  | Self-hosted wiki’si | Self-hosted wiki | index
digdeeper.club |  |  |  | index
open-slum.org |  |  |  | index
bellingcat.gitbook.io/toolkit |  |  |  | index
inteltechniques.com/tools |  | OSINT araçları | OSINT tools | index
# ÖLÜ OLABİLİR (30.11.2026 link raporunda açılmadı; çalışıyorsa baştaki "# ÖLÜ… " kısmını sil): start.me/p/L1rCVZ/osint-tools |  |  |  | index
tracelabs.org |  |  |  | index
osintcombine.com |  |  |  | index
github.com/fastfire/deepdarkCTI |  |  |  | index,leak
elhacker.info | elhacker.INFO | İspanyolca kurs, kılavuz, kitap ve araç indirme dizini | Spanish-language download index of courses, manuals, books and tools | index | sari
midnightcomputerlab.net/directory/ | Midnight Computer Lab | Hacking, phreaking, virüs araştırması, zine ve eski bilgisayar kültürü için derlenmiş dizin | Curated directory on hacking, phreaking, virus research, zines and vintage computing | index | sari,mor
dr-farfar.com | Dr.FarFar | Kırılmış (crack) premium yazılım indirme sitesi; zararlı riski yüksek, açacaksan sanal makinede aç | Cracked premium-software download site; high malware risk, open only in a VM | index | kirmizi

# ───── YouTube (youtube) · 32 ─────
# Kanal eklemek: yeni satır →  youtube.com/@kanaladi | Ad | TR açıklama | EN açıklama | youtube/bug
# (YouTube simgesi adresten otomatik gelir; alt başlıklar: bug malware egitim belgesel kripto yazilim genel)
youtube.com/@gkhck | GKHCK | Bug bounty (zafiyet ödül programları) üzerine Türkçe içerik; zafiyet avına yönelenler için. | Turkish content on bug bounty programs, for people getting into vulnerability hunting. | youtube/bug
youtube.com/@mdisec | MDISEC | Türkçe siber güvenlik eğitimleri; web uygulama güvenliği ve sızma testi anlatımlarıyla tanınan profesyonel bir kanal. | Turkish security training known for web application security and penetration testing, aimed at professionals. | youtube/bug | sari
youtube.com/@nahamsec | NahamSec | Bug bounty avcısı NahamSec’in kanalı: keşif (recon) teknikleri, canlı hacking ve araştırmacı röportajları. İngilizce. | Bug bounty hunter NahamSec: recon techniques, live hacking sessions and interviews with researchers. | youtube/bug | sari
youtube.com/@ippsec | IppSec | Hack The Box makinelerinin adım adım çözümleri; sızma testinde nasıl düşünüleceğini görmek için en iyi kaynaklardan. İngilizce. | Step-by-step Hack The Box walkthroughs; one of the best ways to see how a pentester thinks. | youtube/bug | sari
youtube.com/@osmanbayraktar001 | Osman Bayraktar | Türkçe CTF içerikleri; yarışma soruları ve pratik yapmak isteyenler için. | Turkish CTF content: challenge solutions and practice for aspiring players. | youtube/bug
youtube.com/@shadowintel_ | Bughane | Türkçe bug bounty ve zafiyet avı içerikleri. | Turkish content on bug bounty and vulnerability hunting. | youtube/bug
youtube.com/@akaentropy | akaEntropy | Zararlı yazılım (malware) analizi üzerine siber güvenlik kanalı. | Cybersecurity channel focused on malware analysis. | youtube/malware
youtube.com/@yazilimanalizi | Yazılım Analizi | Tersine mühendislik (reverse engineering) ve yazılım analizi içerikleri. | Reverse engineering and software analysis content. | youtube/malware
youtube.com/@the_123_hacker6 | the_123_hacker6 | Tersine mühendislik içerikleri. | Reverse engineering content. | youtube/malware
youtube.com/@siberkampus | Siber Kampüs | Türkçe siber güvenlik eğitim içerikleri; konuları baştan öğrenmek isteyenler için. | Turkish cybersecurity education content, good for learning topics from the ground up. | youtube/egitim
youtube.com/@real_redjh0n | RedJh0n | Siber güvenlik blogu ve eğitim içerikleri. | Cybersecurity blog and education content. | youtube/egitim
youtube.com/@siberguvenlikbelgeselleri | Siber Güvenlik Belgeselleri | Siber güvenlik dünyasını anlatan belgesel tarzı videolar. | Documentary-style videos about the cybersecurity world. | youtube/belgesel
youtube.com/@baso | Baso | Belgesel tarzı anlatımlar. | Documentary-style storytelling. | youtube/belgesel
youtube.com/@candeger | Can Değer | Dijital dünya ve teknoloji haberleri; gündemi takip etmek için. | Digital world and tech news, to keep up with what is going on. | youtube/belgesel
youtube.com/@utkusenyoutube | Utku Şen | Dijital haberler ve teknoloji gündemi (Türkçe). | Digital news and the tech agenda (Turkish). | youtube/belgesel
youtube.com/@yusufipk | yusufipk | Teknoloji ve işletim sistemleri üzerine videolar (Linux, Windows, macOS). | Videos on tech and operating systems (Linux, Windows, macOS). | youtube/belgesel
youtube.com/@kemalbicakci | Prof. Dr. Kemal Bıçakcı | Profesör; bilgisayar güvenliği ve kriptografi üzerine akademik tarzda anlatımlar. | Professor; academic-style talks on computer security and cryptography. | youtube/kripto
youtube.com/@cihangirtezcan | Cihangir Tezcan | Kriptoloji ders anlatımları; şifreleme ve kriptanaliz meraklıları için. | Cryptology lectures, for anyone curious about encryption and cryptanalysis. | youtube/kripto
youtube.com/@bilgisayarbilimlerikriptoloji | Bilgisayar Bilimleri ve Kriptoloji | Bilgisayar bilimleri ve kriptoloji; ders havasında, sakin ve derinlemesine anlatım. | Computer science and cryptology in a calm, lecture-like and in-depth style. | youtube/kripto
youtube.com/@malumath | MaluMath | Matematik anlatımları; kriptoloji ve algoritmaların temelini sağlamlaştırmak isteyenler için. | Math lessons, useful for strengthening the foundations behind cryptology and algorithms. | youtube/kripto
youtube.com/@bk.berkantkaya | Berkant Kaya | Web geliştirme anlatımları (Türkçe). | Web development tutorials (Turkish). | youtube/yazilim
youtube.com/@fehmiuyarnet | Fehmi Uyar | Programlama anlatımları (Türkçe). | Programming tutorials (Turkish). | youtube/yazilim
youtube.com/@taylanbildik | Taylan Bildik | Linux ve açık kaynak üzerine Türkçe anlatımlar. | Turkish content on Linux and open source. | youtube/yazilim
youtube.com/@fatihlovestosimplify | Fatih Loves to Simplify | Karmaşık konuları sadeleştirerek anlatan, yazılım mimarisi odaklı kanal. | Software-architecture channel that explains complex topics in a simple way. | youtube/yazilim
youtube.com/@onikibinyedi | OnikiBinYedi | Yazılım mimarisi üzerine içerikler. | Content on software architecture. | youtube/yazilim
youtube.com/@muhammedalihoca | Muhammed Ali Hoca | Yazılım ve mimari üzerine anlatımlar. | Lessons on software and architecture. | youtube/yazilim
youtube.com/@cengiz.gungor | Cengiz Güngör | Yazılım mimarisi anlatımları. | Software architecture lessons. | youtube/yazilim
youtube.com/@profesyonel.amator | Profesyonel Amatör | Sürdürülebilir finans ve paranın tarihinden dijital paralara uzanan, “açıkta öğrenme” serisi. | A learning-in-public series covering sustainable finance and the history of money through to digital currencies. | youtube/genel
youtube.com/@berathacking | Berat Stock Exchange | Borsa ve yatırım üzerine anlatımlar. Yatırım tavsiyesi değildir. | Stock market and investing talks. Not investment advice. | youtube/genel
youtube.com/@rektmillionaire | Mr. Cassandra | Kişisel gelişim, bağımlılıkla mücadele ve Bitcoin üzerine anlatımlar. | Talks on personal growth, overcoming addiction and Bitcoin. | youtube/genel
youtube.com/@psikologhuseyinparlakyildiz | Psikolog Hüseyin Parlakyıldız | Psikoloji üzerine bilgilendirici anlatımlar. | Informative talks on psychology. | youtube/genel
youtube.com/@kafamkzd1861 | Kafam Kızdı | Projeler ve karışık içerikler; kafa dağıtmak için. | Projects and mixed content, for a break. | youtube/genel

# ───── Son eklenenler (karışık) · 2 ─────
github.com/VECERTUSA | VECERT | VECERT’in GitHub profili | VECERT’s GitHub profile | cti | sari
intelrecord.com | IntelRecord | Infostealer logları ve sızıntı veritabanları için arama motoru (ücretli) | Search engine for infostealer logs and breached databases (paid) | cti! | sari,mor

# ───── X (Twitter) hesapları (x) ─────
# Hesap eklemek: x.com/kullaniciadi | @kullaniciadi | TR açıklama | EN açıklama | x/av   (alt başlıklar: av re genel)
x.com/JAMESWT_WT | @JAMESWT_WT | Zararlı örnek ve IOC paylaşımları | Malware samples and IOCs | x/av
x.com/ViriBack | @ViriBack | C2 sunucu takibi (ViriBack C2 Tracker) | C2 server tracking (ViriBack C2 Tracker) | x/av
x.com/struppigel | @struppigel | Malware analizi; Karsten Hahn | Malware analysis; Karsten Hahn | x/av
x.com/WhichbufferArda | @WhichbufferArda | Malware ve tehdit istihbaratı; Arda Büyükkaya | Malware and threat intel; Arda Büyükkaya | x/av
x.com/masaomi346 | @masaomi346 | Malware ve oltalama araştırmaları | Malware and phishing research | x/av
x.com/Kostastsale | @Kostastsale | DFIR ve tehdit avı | DFIR and threat hunting | x/av
x.com/banthisguy9349 | @banthisguy9349 | Zararlı örnek paylaşımları | Malware sample shares | x/av
x.com/Jutsu0xdfir_mal | @Jutsu0xdfir_mal |  |  | x/av
x.com/Malwarehunterr | @Malwarehunterr |  |  | x/av
x.com/500mk500 | @500mk500 |  |  | x/av
x.com/58_158_177_102 | @58_158_177_102 |  |  | x/av
x.com/G60930953 | @G60930953 |  |  | x/av
x.com/bsforvt727 | @bsforvt727 |  |  | x/av
x.com/0x6rss | @0x6rss |  |  | x/av
x.com/malwrhunterteam | @malwrhunterteam | Yeni malware kampanyalarını çoğu zaman ilk yakalayan hesap | Often the first to spot new malware campaigns | x/av
x.com/vxunderground | @vxunderground | Malware örnek, kaynak kod ve makale arşivi; üslubu argo | Malware sample, source code and paper archive; crude tone | x/av
x.com/TheDFIRReport | @TheDFIRReport | Gerçek saldırıların baştan sona analizleri | End-to-end analyses of real intrusions | x/av
x.com/XenoKovah | @XenoKovah | OpenSecurityTraining2 kurucusu; firmware ve tersine mühendislik | OpenSecurityTraining2 founder; firmware and RE | x/re
x.com/chompie1337 | @chompie1337 | Windows çekirdek exploit geliştirme | Windows kernel exploit development | x/re
x.com/5aelo | @5aelo | Project Zero; tarayıcı motoru exploitleri | Project Zero; browser engine exploitation | x/re
x.com/ProjectZeroBugs | @ProjectZeroBugs | Google Project Zero hata kayıtları akışı | Google Project Zero bug feed | x/re
x.com/exploitsclub | @exploitsclub | Exploit araştırmaları bülteni | Exploit research newsletter | x/re
x.com/REhints | @REhints | Tersine mühendislik ipuçları | Reverse engineering tips | x/re
x.com/0xor0ne | @0xor0ne | Düşük seviye güvenlik makale ve araç paylaşımları | Low-level security papers and tools | x/re
x.com/rhotav | @rhotav | Tersine mühendislik | Reverse engineering | x/re
x.com/0xZ0F | @0xZ0F |  |  | x/re
x.com/5mukx | @5mukx | Malware geliştirme ve ofansif araçlar | Malware development and offensive tooling | x/re
x.com/satoki00 | @satoki00 | CTF ve web güvenliği | CTF and web security | x/re
x.com/maddiestone | @maddiestone | Zero-day araştırmaları | Zero-day research | x/re
x.com/wdormann | @wdormann | Zafiyet analizi; yamaların gerçekten işe yarayıp yaramadığı | Vulnerability analysis; whether patches really work | x/re
x.com/VulnCheck | @VulnCheck | Aktif sömürülen açıklar | Actively exploited vulnerabilities | x/re
x.com/kaganisildak | @kaganisildak |  |  | x/genel
x.com/habib_karatas | @habib_karatas |  |  | x/genel
x.com/skocherhan | @skocherhan |  |  | x/genel
x.com/CyberGhost13337 | @CyberGhost13337 |  |  | x/genel
x.com/askardyuss | @askardyuss |  |  | x/genel
x.com/MosheTov | @MosheTov |  |  | x/genel
x.com/0xabc0 | @0xabc0 |  |  | x/genel
x.com/luminaryxd | @luminaryxd |  |  | x/genel
x.com/ifsecure | @ifsecure |  |  | x/genel
x.com/campuscodi | @campuscodi | Günlük siber güvenlik haber özeti; Catalin Cimpanu | Daily security news digest; Catalin Cimpanu | x/genel
x.com/JohnHultquist | @JohnHultquist | Devlet destekli saldırgan grupları; Google Threat Intelligence | State-backed threat actors; Google Threat Intelligence | x/genel
x.com/MsftSecIntel | @MsftSecIntel | Microsoft Threat Intelligence | Microsoft Threat Intelligence | x/genel
x.com/threatinsight | @threatinsight | Proofpoint tehdit araştırmaları | Proofpoint threat research | x/genel
x.com/Volexity | @Volexity | APT ve olay müdahale raporları | APT and incident response reports | x/genel
x.com/IntelTechniques | @IntelTechniques | OSINT teknikleri | OSINT techniques | x/genel
x.com/dutch_osintguy | @dutch_osintguy | OSINT araştırmaları | OSINT research | x/genel
x.com/Sector035 | @Sector035 | Haftalık OSINT özeti | Weekly OSINT digest | x/genel
cyberplace.social/@GossiTheDog | Kevin Beaumont (Mastodon) | Güncel tehdit istihbaratı; X'i bırakıp Mastodon'a geçti | Current threat intel; moved from X to Mastodon | x/genel

# ───── Yeni eklenenler (01.12.2026) ─────
orcascanner.com | Orca Scanner | Kullanıcı adı, e-posta ve telefon numarasını birçok kaynakta arayıp tek rapor çıkarır | Searches usernames, emails and phone numbers across many sources and returns one report | osint,cti
maldevacademy.com | Maldev Academy | Malware geliştirme eğitimi (ücretli) | Malware development course (paid) | malware/dev | mor
osint.sx | osint.sx |  |  | osint

# ───── Karma listeler (mix) ─────
reddit.com/r/hacking/wiki | r/hacking wiki | Hacking’e başlayanlar için kaynak ve öğrenme listesi | Resources and learning list for getting into hacking | mix,blog,index
fmhy.net | FMHY | Ücretsiz film, yazılım, kitap ve araç kaynaklarının büyük dizini; telif durumunu kendin kontrol et | Huge index of free media, software, books and tools; check the copyright status yourself | mix
link-base.ms | Link-Base | OSINT bağlantı derlemesi, dikkatle aç | OSINT link collection, open with care | mix,cti,index,forum! | kirmizi,sari
osint.al | osint.al | OSINT bağlantı derlemesi | OSINT link aggregator | mix,cti,index
ttmo.re/kutuphane/ | TTMO Kütüphane | Türkçe kütüphane ve kaynak dizini | Turkish library and resource index | mix,blog,index
reddit.com/r/Piracy/wiki/megathread | r/Piracy megathread | Ücretsiz medya ve yazılım kaynaklarının dizini; telif durumunu kendin kontrol et, sanal makinede aç | Index of free media and software sources; check the copyright status yourself and open in a VM | mix | kirmizi
reddit.com/r/FREEMEDIAHECKEL | r/FREEMEDIAHECKEL | FMHY’nin Reddit topluluğu | FMHY’s Reddit community | mix
reddit.com/r/selfhosted/wiki | r/selfhosted wiki | Kendi sunucunda barındırma rehberi ve uygulama listesi | Self-hosting guide and app list | mix,index
awesome-selfhosted.net | awesome-selfhosted | Kendi sunucunda çalıştırabileceğin açık kaynak uygulamalar | Open-source apps you can host yourself | mix,blog,index
github.com/pluja/awesome-privacy | awesome-privacy | Gizlilik dostu uygulama ve servis alternatifleri | Privacy-respecting alternatives to popular apps and services | mix,blog,index
github.com/jivoi/awesome-osint | awesome-osint | Konuya göre ayrılmış büyük OSINT araç listesi | Large OSINT tool list grouped by topic | mix,blog,index
privacytools.io | PrivacyTools | Gizlilik araçları ve rehberleri | Privacy tools and guides | mix,privacy,index
digdeeper.club | DigDeeper | Gizlilik, yazılım ve internet üzerine yazılar ve araç listeleri | Articles and tool lists on privacy, software and the web | mix,index
open-slum.org | SLUM | Gölge kütüphanelerin (shadow library) erişilebilirlik takibi | Uptime monitor for shadow libraries | mix,index
`;
