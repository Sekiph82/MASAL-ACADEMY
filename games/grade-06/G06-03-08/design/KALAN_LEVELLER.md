# G06-03-08 Görev Planlayıcısı — kalan leveller (21–180)

Şimdi oynanan: 20 ayrı görev, üçer biçim (oyunda 15 seviye; bağımsız ve aktarım seviyelerinde ikişer görev). Yapılan işler: uçuş yolu çizme, sıraya dizme, durdurup onarma, arılara dağıtma, gerekmeyeni bırakma, acili öne çekme, her anda iş seçme, iki arının işini değiştirme, iki planı çalıştırıp seçme, dönüş yerini kesme, bilgi kaynağına bakma, sürprize göre yön değiştirme, boş saati doldurma, bozulacağı yeri tahmin etme, bayrak dikme, notu güncelleme, fikri deneyip alma, bağlayan sözle anlatma, nedeni geriye izleme, bekleyeni sonraya bırakma. Aşağıdaki 160 görev **plandır**, yazılmış oyun içeriği değildir.

Her bölüm başlığındaki kazanım kodu, oyundaki eylem, hata kodu, yanlışın nedeni, tekrarın nasıl değişeceği ve gereken görsel/ses o bölümdeki sekiz görevin hepsi için geçerlidir. Her görev üç biçimle yazılır; yanlışta bir sonraki biçim hemen ardından gelir. Üç şıklı soru kullanılmaz: cevap haritada yapılan bir iştir, doğru yerin sabit bir köşesi yoktur. Metin en çok 45 sözcüktür ve bütün koşullar metnin içindedir.

Kodlar program PDF'sine göredir: G6-TR-71 = T.O.6.24, G6-TR-22 = T.D.6.22 (yalnız insan sesi kaydı varken kanıt sayılır), G6-TR-53 = T.O.6.6, G6-TR-55 = T.O.6.8, G6-TR-57 = T.O.6.10. T.Y.6.17 kanıtı sayılmaz: 6. sınıf bağlantı sözleri (sınırlandırma, varsayım, vurgulama, kesinlik, şart, zıtlık, olasılık) henüz bir levelde çalışılmıyor; bunları soran leveller ayrıca yazılmalıdır.

Oynanan görevlerin eşlemesi `hivebound/public/rules.js` içindeki OUTCOMES tablosudur ve aşağıdaki şablon başlığındaki koddan önce gelir.

Yardım: her bölümün ilk iki görevi rehberli, sonraki iki görevi yarı yardımlı, son dört görevi bağımsız ve yeni bağlamda.

## 1. Uçuş planı: yol, güneş, kese
- Kazanım: G6-TR-71
- Eylem: haritada durakları sırayla kurar
- Hata: E_SUN_LATE / E_POUCH_WASTE — uzak yerler aynı sefere konur; kese boşaltılmadan gidilir
- Tekrar: yerler, damla sayıları, güneş ve kese sınırı değişir
- Görsel/ses: yeni çiçek biçimleri; kanat sesi

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 21 | Kese 3 damla; 6 damla için üç çiçek iki yönde | aynı yöndekiler birlikte, iki sefer |
| 22 | Bir yol üstünde su birikintisi var, üstünden uçulmuyor | dolanan yolu hesaba katan sıra |
| 23 | Bir çiçek yalnız öğleden önce açık | önce o çiçek, sonra ötekiler |
| 24 | İki misafir sofrasına ayrı ayrı nektar | her sofranın miktarı ayrı tamamlanır |
| 25 | Yardımcı arı ikinci keseyi taşıyabiliyor | iki arıya yakın iki küme |
| 26 | Dönüşte rüzgâr: karşı yön bir adım fazla | rüzgâr altındaki küme sona |
| 27 | Üç küçük çiçek ya da bir uzak büyük çiçek | güneşe sığan küçük çiçekler |
| 28 | Bir çiçek arkadaş arıya ayrılmış (notta) | o çiçeğe uğramadan yeterli damla |

**MEB sorusu yeri 1** (level 28'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 2. İşlerin sırası
- Kazanım: G6-TR-71
- Eylem: işlere yapılacağı sırayla dokunur
- Hata: E_ORDER — bir iş, ön koşulu olan işten önce yapılır
- Tekrar: iş üçlüsü ve ön koşul zinciri değişir
- Görsel/ses: iş nesneleri (kazan, sepet, fırça); yerine oturma sesi

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 29 | Mum boyanacak, kurutulacak, asılacak | boya, kurut, as |
| 30 | Tohum: çukur, tohum, su | çukur aç, koy, sula |
| 31 | Köprü: ölç, yaprak seç, bağla | ölç, seç, bağla |
| 32 | Davet: liste, not, dağıt | liste, not, dağıt |
| 33 | Kap: yıka, kurut, bal koy | yıka, kurut, doldur |
| 34 | Harita: keşfet, çiz, paylaş | keşfet, çiz, paylaş |
| 35 | Fener: fitil, yağ, yak | fitil, yağ, yak |
| 36 | Kış odası: süpür, kapla, taşın | süpür, kapla, taşın |

**MEB sorusu yeri 2** (level 36'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 3. En acil iş
- Kazanım: G6-TR-71
- Eylem: beklemeyecek işi en öne çeker
- Hata: E_PRIORITY — bekleyebilen iş, bekleyemeyenin önüne konur
- Tekrar: acil durum ve diğer işler değişir
- Görsel/ses: yavru, hasta, sızıntı görselleri; uyarı tınısı

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 37 | Bal sızıyor; pano boyanacak | önce sızıntı |
| 38 | Misafir yavru kayboldu; masa süslenecek | önce yavruyu bul |
| 39 | Kapıya yaprak düşüp yolu kapadı; polen sayılacak | önce yol |
| 40 | Su kabı devrildi, petek ıslanıyor; şarkı provası | önce kabı kaldır |
| 41 | Kanadı incinen arı; yeni oda planı | önce yardım çağır |
| 42 | Yağmur başladı, polen dışarıda; raf silinecek | önce poleni içeri al |
| 43 | Fener söndü, gece nöbeti; kap dizilecek | önce fener |
| 44 | Kraliçenin suyu bitti; davet yazılacak | önce su |

**MEB sorusu yeri 3** (level 44'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 4. Gözden kaçan koşul
- Kazanım: G6-TR-71
- Eylem: koşula uyan yerleri seçer
- Hata: E_CONDITION — metindeki yasak ya da sayı atlanır
- Tekrar: yasaklı yer ve istenen sayı değişir
- Görsel/ses: tabela ve not görselleri

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 45 | Boyalı çite konma | diğer iki yer |
| 46 | Yalnız gölgedeki çiçeklerden | gölgedeki iki çiçek |
| 47 | Aynı türden iki tane alma | iki ayrı tür |
| 48 | Kovanın doğusundan topla | doğudaki iki yer |
| 49 | Sarı çiçek dışında | sarı olmayanlar |
| 50 | Sabah kapalı olana gitme | açık olanlar |
| 51 | En çok bir kez su kenarına | bir su, bir kara yeri |
| 52 | Kuş yuvasına yakın olma | uzaktaki iki yer |

**MEB sorusu yeri 4** (level 52'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 5. Kim neyi yapabilir
- Kazanım: G6-TR-71
- Eylem: her işe bir arı seçer
- Hata: E_SKILL — iş, beceriye bakılmadan verilir
- Tekrar: arı becerileri ve işler değişir
- Görsel/ses: arı rozetleri

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 53 | Gece görebilen yalnız Vızvız; nöbet, yük, süs | Vızvız nöbet |
| 54 | Okuyabilen yavru değil; liste işi | büyük arı listeyi okur |
| 55 | Tombik dar geçide sığmıyor | küçük arı geçide |
| 56 | Minnoş su kenarına yaklaşamıyor | suyu başkası |
| 57 | Pıtır yüksek sesle konuşamıyor | duyuru başkasına |
| 58 | Yalnız bir arı mum ölçebiliyor | ölçme ona |
| 59 | Kanadı sargılı arı uçamıyor | oturarak yapılan iş |
| 60 | Yeni gelen arı yolu bilmiyor | yol bilen haberci |

**MEB sorusu yeri 5** (level 60'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 6. Adil paylaşım
- Kazanım: G6-TR-71
- Eylem: işleri arılara dağıtır
- Hata: E_UNFAIR — yük bir arıya yığılır ya da biri boş kalır
- Tekrar: iş sayısı ve sınır değişir
- Görsel/ses: iş kartları

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 61 | Altı iş, üç arı, eşit | ikişer |
| 62 | Ağır iki iş aynı arıya verilmesin | ağırlar ayrı |
| 63 | Dün çok çalışan bugün en çok bir iş | ona bir iş |
| 64 | Yeni arı bir iş, yanında deneyimli | birlikte bölüşüm |
| 65 | Sabah ve akşam nöbeti aynı arıya olmasın | ayrı arılar |
| 66 | Herkes bir sevdiği işi alsın | tercihe uyan dağılım |
| 67 | Beş iş üç arı: en çok iki | 2-2-1 |
| 68 | Hasta arı dinlensin, diğerleri bölüşsün | hastaya iş yok |

**MEB sorusu yeri 6** (level 68'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 7. Hava ve süre payı
- Kazanım: G6-TR-71
- Eylem: süreye sığan işleri seçer
- Hata: E_NO_MARGIN — bütün süre doldurulur, pay bırakılmaz
- Tekrar: süreler ve risk değişir
- Görsel/ses: bulut, rüzgâr; yağmur sesi

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 69 | Sel olabilir, son bir saat | bir saat boş |
| 70 | Güneş erken batıyor (kış) | kısa günlük plan |
| 71 | Misafir erken gelebilir | hazırlık önce, süs sona |
| 72 | Balmumu soğuyabilir | işleme payı bırak |
| 73 | Köprü akşam kapanıyor | dönüşü erkene al |
| 74 | Sis bekleniyor | uzak işi çıkar |
| 75 | Sıcak öğle: uçuş yok | sabah ve akşam işleri |
| 76 | Yol ilk kez denenecek | yanlış dönüş için pay |

**MEB sorusu yeri 7** (level 76'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 8. Çatışan iki amaç
- Kazanım: G6-TR-71
- Eylem: iki amacı koruyan sırayı kurar
- Hata: E_GOAL_CONFLICT — iki istek aynı ana konur
- Tekrar: amaç çifti değişir
- Görsel/ses: ikili simgeler

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 77 | Sessiz ders ve davul provası | önce ders |
| 78 | Temiz zemin ve polen taşıma | önce taşı, sonra sil |
| 79 | Taze hava ve soğuk yavru odası | yavruyu ört, sonra aç |
| 80 | Işık isteyen boya ve uyuyan nöbetçi | nöbetçi kalkınca |
| 81 | Sürpriz hazırlığı ve açık kapı | önce kapıyı kapat |
| 82 | Su tasarrufu ve temizlik | kirli suyu son işte kullan |
| 83 | Hızlı teslim ve dikkatli sayım | say, sonra taşı |
| 84 | Oyun alanı ve kurutulan yapraklar | yapraklar toplanınca oyun |

**MEB sorusu yeri 8** (level 84'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 9. Pahalı ama çalışan plan
- Kazanım: G6-TR-71
- Eylem: daha az kaynakla yeten parçaları seçer
- Hata: E_COST — sonuç yeter sanılır, kaynak hesaba katılmaz
- Tekrar: kaynak türü ve miktarı değişir
- Görsel/ses: ölçü küpleri

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 85 | Bütün rafı yenilemek ya da kırık ayağı onarmak | ayağı onar |
| 86 | Her arıya yeni kap ya da yıkanan eski kap | yıka |
| 87 | Uzun tur ya da iki komşu durak | komşu duraklar |
| 88 | On davet yaprağı ya da bir pano | pano |
| 89 | Bütün balı ikram ya da kâse başı ölçü | ölçülü ikram |
| 90 | Üç nöbetçi ya da çan ipi | çan ve bir nöbetçi |
| 91 | Yeni yol ya da taş adımlar | iki taş |
| 92 | Tüm odayı havalandırmak ya da ıslak köşeyi kurutmak | köşeyi kurut |

**MEB sorusu yeri 9** (level 92'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 10. Neden mi sonuç mu
- Kazanım: G6-TR-71
- Eylem: haritada sonuçtan nedene halka halka geri gider, sonra gideren işleri sıralar
- Hata: E_CAUSE — sonuç neden sanılır
- Tekrar: olay zinciri değişir
- Görsel/ses: sebep okları

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 93 | Arılar geç kalıyor; yol tabelası ters | tabelayı düzelt |
| 94 | Yavru ağlıyor; oda soğuk | ısıt |
| 95 | Polen küflü; kap ıslak konmuş | kabı kurut |
| 96 | Fener sönük; yağ bitmiş | yağ koy |
| 97 | Kapı sıkışıyor; eşik şişmiş | eşiği kurut |
| 98 | Şarkı karışıyor; herkes farklı başlıyor | işaret belirle |
| 99 | Yer çizik; yük sürükleniyor | sedyeyle taşı |
| 100 | Su azalıyor; kap çatlak | çatlağı kapat |

**MEB sorusu yeri 10** (level 100'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 11. Önce sorulacak bilgi
- Kazanım: G6-TR-71
- Eylem: eksik bilgiyi seçer, cevaba göre plan kurar
- Hata: E_MISSING_INFO — bilinmeyen varsayılıp işe başlanır
- Tekrar: mesaj ve cevap değişir
- Görsel/ses: soru balonu

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 101 | “Kap getir” - kaç tane? | sayıyı sor |
| 102 | “Toplanalım” - nerede? | yeri sor |
| 103 | “Süsle” - hangi gün için? | günü sor |
| 104 | “Yardım et” - hangi iş? | işi sor |
| 105 | “Yolu aç” - hangi kapı? | kapıyı sor |
| 106 | “Hediye hazırla” - kime? | kişiyi ve sevdiğini sor |
| 107 | “Erken gel” - saat kaçta? | saati sor |
| 108 | “Onar” - ne bozuldu? | bozulanı sor |

**MEB sorusu yeri 11** (level 108'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 12. İki iyi plandan seçim
- Kazanım: G6-TR-71
- Eylem: her yeni durumda ölçüte uyan yere dokunur; sürprizde planını değiştirir
- Hata: E_CRITERION — kendi sevdiği ölçüt nottakinin yerine konur
- Tekrar: ölçüt (hız, güvenlik, sessizlik, tasarruf) değişir
- Görsel/ses: iki rota çizgisi

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 109 | Sessiz yol ya da kısa yol; yavru uyuyor | sessiz |
| 110 | Bir büyük ya da iki küçük kap; kapı dar | iki küçük |
| 111 | Sabah ya da akşam; sıcak istemiyor | sabah |
| 112 | Tek usta ya da iki çırak; öğrenme isteniyor | çıraklar |
| 113 | Yeni ya da bilinen yol; acele yok, keşif isteniyor | yeni |
| 114 | Sözlü ya da yazılı haber; unutulmasın | yazılı |
| 115 | Boyalı ya da sade pano; boya az | sade |
| 116 | Uzun dayanıklı ya da hızlı onarım; fırtına bekleniyor | hızlı |

**MEB sorusu yeri 12** (level 116'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 13. Beklerken iş yapmak
- Kazanım: G6-TR-71
- Eylem: bekleyen işi önce başlatır
- Hata: E_WAITING — kendi kendine olan işin başında beklenir
- Tekrar: bekleme süreleri değişir
- Görsel/ses: kum saati

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 117 | Yaprak kurur; bu arada sepet örülür | önce ser |
| 118 | Su durulur; bu arada raf silinir | önce bırak |
| 119 | Boya kurur; bu arada not yazılır | önce boya |
| 120 | Mum donar; bu arada fitil kesilir | önce dök |
| 121 | Tohum ıslanır; bu arada çukur açılır | önce ıslat |
| 122 | Haberci yoldayken sofra kurulur | önce yolla |
| 123 | Hamur dinlenir; kaplar yıkanır | önce yoğur |
| 124 | Oda havalanır; örtüler katlanır | önce aç |

**MEB sorusu yeri 13** (level 124'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 14. Denetlenmemiş varsayım
- Kazanım: G6-TR-71
- Eylem: önce denetleyen sırayı kurar
- Hata: E_UNCHECKED — eski bilgi hâlâ doğru sayılır
- Tekrar: varsayım konusu değişir
- Görsel/ses: büyüteç

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 125 | Köprü dün sağlamdı | önce bak |
| 126 | Havuzda su vardı | önce kontrol |
| 127 | Tombik evdedir | önce sor |
| 128 | Sepet sığar | önce ölç |
| 129 | Fenerde yağ var | önce bak |
| 130 | Misafir sayısı geçen yılki gibi | önce say |
| 131 | Kapı açıktır | önce dene |
| 132 | Harita güncel | önce karşılaştır |

**MEB sorusu yeri 14** (level 132'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 15. Dinle: duyuru
- Kazanım: G6-TR-22 (ses kaydıyla)
- Eylem: duyduğu koşullara uyan yolu kurar
- Hata: E_DETAIL — duyurunun bir bölümü kaçırılır
- Tekrar: yer, zaman ve yasak değişir
- Görsel/ses: insan sesiyle kayıt; duyuru zili

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 133 | Kitap köşesi taşındı | yeni yer |
| 134 | Toplantı saati öne alındı | yeni saat |
| 135 | Sol raf ıslak | sağ raf |
| 136 | Arka kapı yalnız yük için | ön kapı |
| 137 | Sarı kaplar ayrılmış | öteki kaplar |
| 138 | Oyun alanı öğlene kadar kapalı | öğleden sonra |
| 139 | Gruplar renklere göre giriyor | kendi rengi |
| 140 | Atıklar iki ayrı sepete | doğru sepet |

**MEB sorusu yeri 15** (level 140'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 16. Yeni not eskisini değiştirir
- Kazanım: G6-TR-71
- Eylem: güncel kayda göre sırayı kurar
- Hata: E_OLD_INFO — ilk görülen not uygulanır
- Tekrar: değişen ayrıntı (yer, kap, gün) değişir
- Görsel/ses: tarihli notlar

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 141 | Buluşma günü değişti | yeni gün |
| 142 | Anahtar kavanozdan rafa alındı | raf |
| 143 | Menü değişti | yeni menü |
| 144 | Nöbet sırası güncellendi | yeni sıra |
| 145 | Yol onarımda | yan yol |
| 146 | Kitap iadesi öne alındı | erken iade |
| 147 | Sulama saati akşama alındı | akşam |
| 148 | Grup sorumlusu değişti | yeni sorumlu |

**MEB sorusu yeri 16** (level 148'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 17. Çözümün yan etkisi
- Kazanım: G6-TR-71
- Eylem: yeni sorun doğurmayan işleri seçer
- Hata: E_SIDE_EFFECT — yalnız ilk soruna bakılır
- Tekrar: sorun ve yan etki değişir
- Görsel/ses: önce/sonra görünümü

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 149 | Gürültüyü kesmek için kapıyı kapatmak: hava kalmaz | perde |
| 150 | Çabuk kurutmak için güneş: bal erir | gölgede rüzgâr |
| 151 | Yolu kısaltmak için fideleri ezmek | patika |
| 152 | Parlaklık için bütün fenerler: yağ biter | iki fener |
| 153 | Sineği kovmak için duman: arılar rahatsız | örtü |
| 154 | Rafa yığmak: raf çöker | iki rafa böl |
| 155 | Hız için hepsini birden taşımak: dökülür | iki sefer |
| 156 | Serinlik için su dökmek: petek küflenir | gölgelik |

**MEB sorusu yeri 17** (level 156'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 18. Dinle: konuşma
- Kazanım: G6-TR-22 (ses kaydıyla)
- Eylem: konuşmadaki sırayı kurar
- Hata: E_ORDER — yalnız ilk söz akılda kalır
- Tekrar: konuşanlar ve düzeltme cümlesi değişir
- Görsel/ses: iki ayrı insan sesi

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 157 | Önce ölçelim, sonra keselim | ölç, kes |
| 158 | Davetten önce listeyi soralım | sor, yaz |
| 159 | Boyadan önce tozunu al | sil, boya |
| 160 | Taşımadan önce yolu aç | aç, taşı |
| 161 | Saymadan önce ayır | ayır, say |
| 162 | Sulamadan önce toprağa bak | bak, sula |
| 163 | Anlatmadan önce resmini hazırla | hazırla, anlat |
| 164 | Kapatmadan önce içini kontrol et | bak, kapat |

**MEB sorusu yeri 18** (level 164'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 19. Sınırlı taşıma, iki ihtiyaç
- Kazanım: G6-TR-71
- Eylem: sepete sığan ve isteneni seçer
- Hata: E_CAPACITY — gösterişli şey zorunlunun yerini alır
- Tekrar: ölçüler ve istek değişir
- Görsel/ses: ölçülü sepet

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 165 | Piknik: su ve yiyecek, ağır oyuncak | su, yiyecek |
| 166 | Onarım: mum ve ip, süs | mum, ip |
| 167 | Keşif: harita ve su, kalın örtü | harita, su |
| 168 | Ziyaret: ilaç yaprağı ve not | ikisi ve küçük hediye |
| 169 | Ders: kalem ve yaprak, davul | kalem, yaprak |
| 170 | Bahçe: tohum ve su, taş | tohum, su |
| 171 | Gece: fener ve yağ, büyük küp | fener, yağ |
| 172 | Şenlik: kâse ve bal, ayna | kâse, bal |

**MEB sorusu yeri 19** (level 172'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## 20. Dinle: son süre
- Kazanım: G6-TR-22 (ses kaydıyla)
- Eylem: süreye yetişmesi gerekenleri seçer
- Hata: E_DEADLINE — bekleyebilen iş öne alınır
- Tekrar: işler ve süre değişir
- Görsel/ses: haberci sesi

| Level | Örnek görev | Doğru cevap / ölçüt |
|---|---|---|
| 173 | Öğlene kadar iki iş | iki şart iş |
| 174 | Yağmurdan önce örtü ve polen | ikisi |
| 175 | Misafirden önce su ve temizlik | ikisi |
| 176 | Gün batmadan nöbet listesi | liste ve haber |
| 177 | Yarın için yalnız davet acil | davet |
| 178 | Bir saat: tek iş seçilir | sızıntı |
| 179 | Üç saat: iki iş, biri iki saatlik | iki şart |
| 180 | Kapı kapanmadan yük | yük önce |

**MEB sorusu yeri 20** (level 180'den sonra): bu tür için izinli gerçek MEB sorusu. Kaynak ve kullanım hakkı doğrulanmadan soru konmaz; uydurma ya da özgün soru MEB diye etiketlenmez. Durum: BLOCKED (kaynak yok).

## Ek malzeme
- Eski kovan istekleri (`hivebound/app/utils/requests.ts`) ve eski 180 satırlık tasarım dosyaları yalnız fikir kaynağıdır; oyun yolunda soru olarak kullanılmaz.
