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

   Yeni link = yeni satır (herhangi bir yere yazabilirsin; kategoriye göre otomatik dağılır).
   Silmek      = satırı sil.      Geçici kapatmak = satırın başına  #  koy.
   Satırda  |  ve  `  karakterlerini metin içinde kullanma.
   Hatalı satır sadece kendini bozar; sayfanın geri kalanı çalışır.
   Hata bulmak için adres sonuna  ?duzenle  ekle:  gateway.html?duzenle
   ════════════════════════════════════════════════════════════════ */
window.GW_LINKS = String.raw`

# ───── Metodoloji (methodology) · 10 ─────
attack.mitre.org | MITRE ATT&CK | Saldırganlar nasıl saldırır? (TTP) | How do attackers operate? (TTPs) | methodology | sari
capec.mitre.org | CAPEC | Yaygın saldırı kalıpları | Common attack patterns | methodology
d3fend.mitre.org | MITRE D3FEND | Nasıl savunuruz? | How do we defend? | methodology
owasp.org/www-project-top-ten/ | OWASP Top 10 | Yaygın web zafiyetleri | Common web vulnerabilities | methodology | sari,yesil
tryhackme.com | TryHackMe | Hiçbir şey bilmiyorsan buradan başla | Start here if you’re new | methodology | sari,yesil
hackthebox.com | Hack The Box | Orta ve ileri seviye | Intermediate and advanced | methodology
portswigger.net/web-security | PortSwigger Academy | İleri seviye web güvenliği | Advanced web security | methodology | yesil
vulnhub.com | VulnHub | Canlı deneyim için zafiyetli makineler | Vulnerable VMs for hands-on practice | methodology | yesil
pentesterlab.com | PentesterLab | Kendini test et | Test yourself | methodology
pwn.college |  | Düşük seviye tersine mühendislik | Low-level reverse engineering | methodology | mor

# ───── Malware (malware) · 42 ─────
bazaar.abuse.ch |  | Zararlı örnek arşivi | Malware sample archive | malware/ornek | kirmizi
threatfox.abuse.ch |  | IOC paylaşım platformu | IOC sharing platform | malware/ioc
tria.ge |  | Ücretsiz sandbox | Free sandbox | malware/sandbox | yesil
intezer.com |  | Kod benzerlik analizi | Code similarity analysis | malware/sandbox
ghidra-sre.org |  | Tersine mühendislik aracı | Reverse engineering tool | malware/re | mor
vx-underground.org |  | Zararlı yazılım arşivi | Malware archive | malware/ornek | kirmizi
loldrivers.io |  | Zafiyetli sürücü listesi | Vulnerable driver list | malware/ioc
lolrmm.io |  | Kötüye kullanılan RMM | Abused RMM tools | malware/ioc
unpac.me |  | Otomatik unpacker | Automated unpacker | malware/sandbox | mor
koodous.com |  | Android zararlı analizi | Android malware analysis | malware/ornek
filescan.io |  | Dosya tarama sandbox’ı | File scan sandbox | malware/sandbox
malshare.com |  | Zararlı örnek deposu | Malware sample repo | malware/ornek | kirmizi
cybercrime-tracker.net |  | C2 sunucu takibi | C2 server tracker | malware/ioc
malpedia.caad.fkie.fraunhofer.de |  | Zararlı ansiklopedisi | Malware encyclopedia | malware/ioc
class.malware.re |  | Malware analiz dersi | Malware analysis course | malware/re | mor
revshells.com |  | Reverse shell üretici | Reverse shell generator | malware/shell
gtfobins.github.io |  | Yetki yükseltme listesi | Privilege escalation list | malware/shell
docguard.io |  | Zararlı belge analizi | Malicious document analysis | malware
capesandbox.com |  | CAPE sandbox’ı | CAPE sandbox | malware/sandbox
lolbas-project.github.io |  | LOLBAS listesi | LOLBAS list | malware/shell
offsec.tools |  | Offsec araç arama | Offsec tool search | malware/shell
dnspy.io |  | dnSpy .NET aracı | dnSpy .NET tool | malware/re
urlhaus.abuse.ch |  | Zararlı URL listesi | Malicious URL feed | malware/ioc,cti,link
feodotracker.abuse.ch |  | Botnet C2 listesi | Botnet C2 tracker | malware/ioc,cti
sslbl.abuse.ch |  | Kötü SSL sertifikaları | Bad SSL certificates | malware/ioc,cti
yaraify.abuse.ch |  | YARA ile tarama | YARA scanning | malware/ioc,cti
any.run |  | İnteraktif sandbox | Interactive sandbox | malware/sandbox,cti
hybrid-analysis.com |  | Ücretsiz sandbox | Free sandbox | malware/sandbox,cti
joesandbox.com |  | Detaylı sandbox | Deep sandbox | malware/sandbox,cti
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

# ───── CTI (Siber Tehdit İstihbaratı) (cti) · 106 ─────
shodan.io |  | İnternet cihaz arama | Internet device search | cti
censys.io |  | İnternet tarama motoru | Internet scan engine | cti
binaryedge.io |  | Saldırı yüzeyi taraması | Attack surface scanning | cti
onyphe.io |  | Siber savunma araması | Cyber defense search | cti
greynoise.io |  | Tarama gürültüsü analizi | Scan noise analysis | cti
fofa.info |  | Siber varlık arama | Cyber asset search | cti
zoomeye.org |  | Siber varlık arama | Cyber asset search | cti
netlas.io |  | İnternet tarama araması | Internet scan search | cti
fullhunt.io |  | Saldırı yüzeyi keşfi | Attack surface discovery | cti
leakix.net |  | Sızıntı ve açık servis | Leaks and exposed services | cti,leak
criminalip.io |  | Tehdit IP istihbaratı | Threat IP intelligence | cti
odin.io |  | İnternet tarama motoru | Internet scan engine | cti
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
bgpview.io |  | BGP ve ASN bilgisi | BGP and ASN info | cti
builtwith.com |  | Site teknoloji tespiti | Site tech detection | cti
publicwww.com |  | Kaynak kod arama | Source code search | cti
grep.app |  | Kod arama motoru | Code search engine | cti
searchcode.com |  | Kod arama motoru | Code search engine | cti
grayhatwarfare.com |  | Açık bucket arama | Open bucket search | cti
hunter.io |  | E-posta bulma | Email finder | cti
wigle.net |  | Kablosuz ağ haritası | Wi-Fi network map | cti
hackertarget.com |  | Çevrimiçi tarama araçları | Online scan tools | cti
clouddiff.org |  |  |  | cti
web-check.xyz |  | Site analiz aracı | Site analysis tool | cti
securityheaders.com |  | HTTP başlık kontrolü | HTTP header check | cti
district4labs.com |  |  |  | cti
ivre.rocks |  | Ağ keşif çerçevesi | Network recon framework | cti
intelligencesecurity.io |  |  |  | cti
behindtheemail.com |  | E-posta OSINT’i | Email OSINT | cti,osint
whatsmynameweb.netlify.app |  | Kullanıcı adı arama | Username search | cti,osint
osint.link |  | OSINT bağlantı dizini | OSINT link index | cti,index,osint
osintframework.com |  | OSINT araç dizini | OSINT tool index | cti,index,osint | yesil
osint.al |  | Bağlantı derlemesi | Link aggregator | cti,index
link-base.ms |  | OSINT bağlantı derlemesi | OSINT link aggregator | cti,index
bgpstream.com |  | BGP olay takibi | BGP event tracking | cti
leakradar.io |  | Sızıntı arama | Leak search | cti
breachsense.com |  | Sızıntı izleme | Breach monitoring | cti
spycloud.com |  | Sızıntı istihbaratı | Breach intelligence | cti
darksearch.io |  | Dark web arama | Dark web search | cti
ipsniper.info |  |  |  | cti
escape.tech |  | API güvenlik testi | API security testing | cti
leakcheck.io |  | Sızıntı kontrolü | Breach check | cti,osint
leak-lookup.com |  | Sızıntı arama | Breach lookup | cti,osint
breachdetective.com |  | Sızıntı kontrolü | Breach check | cti,osint
intelrepository.com |  |  |  | cti,osint
shhgit.com |  | GitHub sır taraması | GitHub secret scanning | cti
cisa.gov/known-exploited-vulnerabilities-catalog |  | Sömürülen açıklar listesi | Exploited vulns list | cti
first.org/epss |  | Sömürülme olasılığı | Exploit probability | cti
nvd.nist.gov |  | Ulusal zafiyet DB | National vuln database | cti
cve.org |  | CVE kayıtları | CVE records | cti
osv.dev |  | Açık kaynak zafiyetler | Open-source vulns | cti
exploit-db.com |  | Exploit arşivi | Exploit archive | cti
packetstormsecurity.com |  |  |  | cti
github.com/advisories |  |  |  | cti
shadowserver.org |  |  |  | cti
cwe.mitre.org |  |  |  | cti
phishtank.org |  | Oltalama URL DB | Phishing URL database | cti,link
openphish.com |  |  |  | cti,link
phishstats.info |  | Oltalama beslemesi | Phishing feed | cti
otx.alienvault.com |  | Topluluk tehdit verisi | Community threat intel | cti
maltiverse.com |  |  |  | cti
ransomware.live |  | Fidye yazılımı takibi | Ransomware tracker | cti,leak
ransomlook.io |  | Fidye grubu takibi | Ransom group tracker | cti,leak
github.com/montysecurity/C2-Tracker |  | C2 sunucu listesi | C2 server list | cti
malpedia.caad.fkie.fraunhofer.de/actors |  |  |  | cti
attack.mitre.org/groups |  |  |  | cti
github.com/BrewedIntel/apt-resources |  |  |  | cti
github.com/SigmaHQ/sigma |  |  |  | cti
github.com/Yara-Rules/rules |  |  |  | cti
malapi.io |  |  |  | cti
unprotect.it |  |  |  | cti
opencti.io |  | CTI platformu | CTI platform | cti
misp-project.org |  | Tehdit paylaşım platformu | Threat sharing platform | cti
thehive-project.org |  |  |  | cti
github.com/intelowlproject/IntelOwl |  |  |  | cti
github.com/smicallef/spiderfoot |  | OSINT otomasyonu | OSINT automation | cti
github.com/laramies/theHarvester |  | E-posta/alan adı keşfi | Email/domain recon | cti
usom.gov.tr |  | Ulusal siber olay merkezi | Turkey national CERT | cti,tr
siberkapan.org |  |  |  | cti,tr
sip.usom.gov.tr |  | Ulusal siber olay merkezi | Turkey national CERT | cti,tr
rapiddns.io |  |  |  | cti
bgp.tools |  |  |  | cti
haveibeenpwned.com |  | Sızıntıda mıyım? | Was I breached? | cti,leak
databreaches.net |  |  |  | cti,leak
ahmia.fi |  | Tor arama motoru | Tor search engine | cti

# ───── Fidye & sızıntı takibi (leak) · 4 ─────
github.com/joshhighet/ransomwatch |  | Fidye sitesi izleyici | Leak-site monitor | leak
x.com/DarkWebInformer | Dark Web Informer | Günlük sızıntı haberleri | Daily leak news | leak,cti
haveibeensold.app |  | Veri satışında mıyım? | Am I in sold data? | leak
cavalier.hudsonrock.com | Hudson Rock Cavalier | Infostealer sızıntı sorgusu | Infostealer leak lookup | leak,cti

# ───── Link analizi (link) · 3 ─────
web.archive.org | Wayback Machine | Sayfa arşivi | Page archive | link
unshorten.me |  | Kısa linki aç | Expand short links | link
wheregoes.com |  | Yönlendirme zinciri | Redirect tracer | link

# ───── OSINT (osint) · 4 ─────
blackbird-osint.herokuapp.com |  | Kullanıcı adı OSINT’i | Username OSINT | osint
accountanalysis.app |  | Hesap analizi | Account analysis | osint
truthnest.com |  | Sosyal medya analizi | Social media analysis | osint
social-searcher.com |  | Sosyal medya arama | Social media search | osint

# ───── Blog / Arşiv (blog) · 51 ─────
tmpout.sh |  | Tersine mühendislik zini | Reverse engineering zine | blog | mor
phrack.org |  | Hacker e-dergisi | Hacker e-zine | blog | mor
elhacker.info |  |  |  | blog
midnightcomputerlab.net/directory/ |  |  |  | blog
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
cocomelonc.github.io |  | Malware geliştirme yazıları | Malware dev posts | blog
blackfes.com |  |  |  | blog
ti.qianxin.com/blog/ |  | Tehdit istihbaratı blogu | Threat intel blog | blog
gokhansengun.com |  |  |  | blog
rapid7.com/blog/ |  | Şirket güvenlik blogu | Vendor security blog | blog
thedfirreport.com |  | Saldırı vaka raporları | Intrusion case reports | blog
reverse.put.as |  | Tersine mühendislik yazıları | Reverse engineering posts | blog | mor
labs.nettitude.com/blog/ |  | Kırmızı takım blogu | Red team blog | blog
windowsir.blogspot.com |  | Windows adli bilişim | Windows forensics | blog
securelist.com |  | Kaspersky araştırmaları | Kaspersky research | blog
thehackernews.com |  | Güvenlik haberleri | Security news | blog
schneier.com |  | Güvenlik yorumları | Security commentary | blog
polaryse.github.io |  |  |  | blog
infosecwriteups.com |  | Güvenlik yazıları | Security write-ups | blog
devilinside.me |  |  |  | blog
basriakkaya.com |  |  |  | blog
0xdf.gitlab.io/cheatsheets/offsec |  | Offsec kopya kâğıdı | Offsec cheat sheets | blog
blog.calif.io |  | Güvenlik araştırma blogu | Security research blog | blog
googleprojectzero.blogspot.com |  | Sıfırıncı gün araştırması | Zero-day research | blog | mor
acikkaynakfikirler.com/egitimler/ |  |  |  | blog
mirror.sibersunucu.com |  |  |  | blog
github.com/jivoi/awesome-osint |  | OSINT derleme listesi | OSINT curated list | blog,index
github.com/pluja/awesome-privacy |  | Gizlilik derleme listesi | Privacy curated list | blog,index
awesome-selfhosted.net |  | Kendi sunucunda barındır | Self-hosted apps | blog,index
github.com/0xor0ne/awesome-list |  |  |  | blog,index
github.com/t1Sh1n4/mlwr_blogs |  | Malware blog listesi | Malware blog list | blog,index
github.com/CyberMonitor/APT_CyberCriminal_Campagin_Collections |  | APT kampanya arşivi | APT campaign archive | blog,index
ttmo.re/kutuphane/ |  | Kütüphane dizini | Library index | blog,index
css.csail.mit.edu/6.5660/years.html |  | MIT güvenlik dersi | MIT security course | blog
overthewire.org |  | Wargame oyunları | Wargames | blog | yesil
reddit.com/r/hacking/wiki |  | Hacking wiki’si | Hacking wiki | blog,index
bleepingcomputer.com |  |  |  | blog
krebsonsecurity.com |  |  |  | blog
therecord.media |  |  |  | blog
cyberscoop.com |  |  |  | blog
isc.sans.edu |  |  |  | blog
helpnetsecurity.com |  |  |  | blog

# ───── Gizlilik (privacy) · 34 ─────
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

# ───── E-posta (mail) · 5 ─────
mail.tm |  | Geçici e-posta | Disposable email | mail | yesil
maildrop.cc |  | Hesapsız geçici posta | No-signup inbox | mail | yesil
addy.io |  | E-posta takma adları | Email aliases | mail | yesil
relay.firefox.com | Firefox Relay | Firefox e-posta maskesi | Firefox email masks | mail | yesil
mail-tester.com |  | E-posta spam testi | Email spam test | mail | yesil

# ───── Türkiye / Resmî (tr) · 4 ─────
siberguvenlik.gov.tr/zararli-baglantilar |  | Zararlı bağlantı bildir | Report malicious links | tr
siberguvenlik.gov.tr/guvenlik-bildirimleri |  | Güvenlik bildirimleri | Security advisories | tr
kvkk.gov.tr/veri-ihlali-bildirimi |  | Veri ihlali bildirimi | Data breach notice | tr
kap.org.tr |  | Kamuyu Aydınlatma Platformu | Public disclosure platform | tr

# ───── VDS ve hosting (vds) · 9 ─────
njal.la |  | Gizlilik odaklı hosting | Privacy-focused hosting | vds
shinjiru.com |  | Hosting sağlayıcısı | Hosting provider | vds
alexhost.com |  | Hosting sağlayıcısı | Hosting provider | vds
bitlaunch.io |  | Kripto ile VPS | VPS with crypto | vds
orangewebsite.com |  | İzlanda hosting’i | Iceland hosting | vds
hammervm.com |  | VPS sağlayıcısı | VPS provider | vds
crazyrdp.sh |  | Gizlilik VDS’i | Privacy VDS | vds
hetzner.com |  | Kaliteli VDS | High-quality VDS | vds
cockbox.org |  | VPS sağlayıcısı | VPS provider | vds

# ───── Arama motorları (search) · 3 ─────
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

# ───── Telegram · Siber güvenlik kanalları (telegram) · 66 ─────
t.me/AnonOperation |  |  |  | telegram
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
t.me/Pwn3rzs |  |  |  | telegram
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

# ───── Forum / topluluk (forum) · 2 ─────
codeby.net |  | Rus güvenlik topluluğu | Russian infosec community | forum
r10.net |  | Türk webmaster forumu | Turkish webmaster forum | forum

# ───── Index (index) · 10 ─────
start.me/p/aNrBJX/3-iter-bit |  | start.me dizin sayfası | start.me index page | index
reddit.com/r/selfhosted/wiki |  | Self-hosted wiki’si | Self-hosted wiki | index
digdeeper.club |  |  |  | index
open-slum.org |  |  |  | index
bellingcat.gitbook.io/toolkit |  |  |  | index
inteltechniques.com/tools |  | OSINT araçları | OSINT tools | index
start.me/p/L1rCVZ/osint-tools |  |  |  | index
tracelabs.org |  |  |  | index
osintcombine.com |  |  |  | index
github.com/fastfire/deepdarkCTI |  |  |  | index,leak
`;
