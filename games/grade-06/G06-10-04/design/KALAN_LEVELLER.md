# Takım Menajeri — kalan 160 seviye (21–180)

Oyunda oynanabilir 20 seviye var (1–20). Aşağıdakiler **yazılmadı, oynanmaz**; bütün oyunlar bittikten sonra yapılacak (20 seviye kuralı).
180 = bu oyunun planlanan farklı görev sayısı. Aynalanmış ya da yeri değişmiş tekrarlar bu sayıya girmez.

Ortak kurallar: karar sayılır, kol becerisi sayılmaz; yavaş çekim yardım olarak açık; yanlıştan sonra neden söylenir ve yardım artar; seviye, yardımsız ilk seferde art arda doğru kararla biter; atlama yok; her seviyeden sonra en çok 10 dakika serbest maç.
Basketbol ve hentbol temaları (M, N) kazanımın “futbol, basketbol vb.” ifadesine dayanır; yapılmadan önce o oyunların resmî kural metinleri ayrıca doğrulanacak. Futbol kuralları: IFAB Laws of the Game (theifab.com).

MEB sorusu yeri: her temanın sonunda bir soru istasyonu (16 istasyon). Kullanım hakkı doğrulanmış gerçek MEB sorusu yoksa istasyon boş kalır (BLOCKED); özgün soru MEB diye etiketlenmez.

## A. Pas şekli ve pas gücü

- Kazanım: BES.6.5.3
- Çocuğun eylemi: Arkadaşa dokunur, pas türünü ve (yeni) kısa/uzun vuruşu seçer.
- Tekrarlar: Arkadaşların ve savunmacının yeri aynalanır; doğru arkadaş yer değiştirir; 2. tekrarda yardım halkası yok.
- Görsel/ses: ıslak çimen dokusu, rüzgâr bayrağı, su sesi
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 21 | Islak çimen | Yağmurdan sonra yerde su var, arkadaş 8 m ötede | sert yerden pas yerine kısa iki pas | E_ISLAK: top suda yavaşladı |
| 22 | Yavaş top | Arkadaş 14 m ötede, yol açık | uzun sert yerden pas | E_ZAYIF: yumuşak pas yolda kaldı |
| 23 | Sert top | Arkadaş 3 m ötede, dar alan | yumuşak pas | E_SERT: top ayaktan sekti |
| 24 | Kaleciye geri | Üstünde baskı var, ileri yol kapalı, kaleci boş | kaleciye yumuşak geri pas, kale ağzının yanına | E_KALE_AGZI: geri pas kalenin içine doğruydu |
| 25 | Göğse pas | Arkadaşın önünde savunmacı, arkası boş | arkasındaki ayağa havadan kısa pas | E_GOGUS: top rakibe indi |
| 26 | Ayağın hangisine | Arkadaşın sağında rakip var | pası rakipten uzak yana ver | E_YAKIN_AYAK: rakibin tarafındaki ayağa gitti |
| 27 | Rüzgâra karşı | Bayrak rüzgârı gösteriyor, uzun hava topu gerekiyor | yerden iki pas | E_RUZGAR: havadaki top geri düştü |
| 28 | Sırtı dönük arkadaş | Arkadaşın sırtı kaleye dönük, arkasında rakip | ayağına kısa pas, ara pası değil | E_GORMEDI: arkadaşın topu göremezdi |
| 29 | Çapraz pas | İki savunmacı düz yolu kapatmış | çaprazdaki arkadaş | E_PAS_KESILDI: düz yol kapalıydı |
| 30 | Üçüncü adam | Hedef arkadaş kapalı, ona açık olan üçüncü biri var | önce üçüncüye, o hedefe | E_ZORLA: kapalı arkadaşa zorladın |

## B. Top kontrolü ve sürme yönü

- Kazanım: BES.6.5.2, BES.6.5.3
- Çocuğun eylemi: Topu teslim alırken ve sürerken yönü seçer (kol + İlk dokunuş düğmesi).
- Tekrarlar: Rakibin geldiği yön ve boşluk değişir; doğru yön her turda başka tarafta.
- Görsel/ses: ok izleri, ayakkabı tozu, top sesi
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 31 | İlk dokunuşla dön | Top gelirken rakip arkandan sağdan yaklaşıyor | ilk dokunuşu sola al | E_RAKIBE_DOKUNUS: topu rakibin üstüne aldın |
| 32 | Boşluğa dokun | Önünde boş çimen, yanında rakip | ilk dokunuş boşluğa uzun | E_AYAK_DIBI: top ayak dibinde kaldı |
| 33 | Kalabalıkta yakın | Üç rakip dar alanda | kısa dokunuşlarla sür | E_ACIK_TOP: topu uzağa açtın |
| 34 | Boş alanda uzun | Önünde 15 m kimse yok | uzun dokunuş ve Hız | E_YAVAS_SURUS: kısa dokunuşla yetişildin |
| 35 | Bedenle koru | Rakip bir yandan bastırıyor | vücudu top ile rakip arasına al | E_ACIK_YAN: top rakibin yanında kaldı |
| 36 | Çizgi boyunca | Kanatta, iç taraf kapalı | çizgi boyunca sür | E_ICE_GIRIS: kalabalığa girdin |
| 37 | İçe kat | Kanat kapalı, iç taraf boş | içeri dön | E_CIZGIYE: çizgiye sıkıştın |
| 38 | Duraksa ve geç | Rakip hızla üstüne koşuyor | yaklaşınca yön değiştir | E_ERKEN_DONUS: rakip yetişip döndü |
| 39 | Geri dön | İki rakip önde, arkada boş arkadaş yolu | topu geri çek ve pas yolu aç | E_ZORLA_GEC: iki kişinin arasına girdin |
| 40 | Kaleciyle karşı karşıya | Kaleci öne çıktı | yanından sür | E_KALECIYE: topu kaleciye kaptırdın |

## C. Topsuz koşular

- Kazanım: BES.6.5.2
- Çocuğun eylemi: Topsuz oyuncuyu koşturur, doğru anda İste’ye basar.
- Tekrarlar: Koşulacak boşluk ve savunmacı hattı değişir; yanlış kanat her turda öbür yanda.
- Görsel/ses: ayak izi, BANA! yazısı
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 41 | Arkaya sarkma | Savunma hattı önde | hat ile kale arasına, pas çıkarken koş | E_ERKEN_KOSU: top çıkmadan savunma döndü |
| 42 | Ayağa gel | Arkadaş sıkıştı | ona doğru yaklaşıp iste | E_UZAKLASTIN: baskıdaki arkadaştan kaçtın |
| 43 | Bindirme | Kanatta arkadaş topta | arkadaşının dışından geç | E_IC_KOSU: aynı alana girdin |
| 44 | İçten bindirme | Kanat oyuncusu çizgide | iç boşluktan koş | E_DIS_KOSU: çizgide yer yoktu |
| 45 | Boşaltma koşusu | Arkadaşın girmek istediği yerde sen varsın | savunmacıyı peşine alıp uzaklaş | E_YERDE_KALDIN: boşluk açılmadı |
| 46 | Arka direk | Orta kanattan geliyor | arka direğe koş | E_AYNI_DIREK: iki kişi aynı yerde |
| 47 | Geri hat | Orta dibe iniyor | ceza alanı ağzında bekle | E_KALE_DIBI: geri gelen topa kimse yoktu |
| 48 | Üçgen kur | İki arkadaş düz hatta | üçüncü köşeye geç | E_DUZ_HAT: tek rakip iki yolu kapattı |
| 49 | Gölgeden çık | Savunmacı seni takip ediyor | ani yön değiştirip iste | E_GOLGE: hâlâ rakibin arkasındasın |
| 50 | Bekle | Boş yerdesin, arkadaş henüz hazır değil | yerinde kal, arkadaş bakınca iste | E_BOSU_BIRAKTI: boş yeri bıraktın |

## D. İki ve üç kişilik hücum kalıpları

- Kazanım: BES.6.5.4
- Çocuğun eylemi: İki-üç ardışık karar: kime, sonra nereye koşacağın.
- Tekrarlar: Savunmacı sayısı ve tarafı değişir; kalıp aynı kalsa da doğru arkadaş değişir.
- Görsel/ses: numaralı pas çizgileri (çözüldükten sonra)
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 51 | Duvar pası | Savunmacı önünde, arkadaş yanda | ver, arkasına koş, tek pasla geri al | E_DURDUN: pası verip bekledin |
| 52 | Üst üste bindirme | Arkadaş içe sürüyor | dışından koşup topu iste | E_AYNI_YON: onunla çarpıştın |
| 53 | Çapraz değişim | İki arkadaş aynı savunmacıda | topu bırakıp yer değiştir | E_BIRAKMADIN: savunmacı ikinizi tuttu |
| 54 | Üçüncü adam koşusu | A topta, B kapalı | A→C, C→koşan B | E_ACELE: B’ye doğrudan attın |
| 55 | İkiye karşı bir kaleci | Kaleci sende | yana boş arkadaşa | E_BENCIL: kaleciye vurdun |
| 56 | Üçe iki | Savunmacı ortaya kaydı | boş kalan kanat | E_KAPALI_KANAT: savunmacının tarafına |
| 57 | Geri çek-vur | Dipten dönüş | geri pasla gelen arkadaşa | E_KALE_AGZI_KALABALIK: kalabalığa ortaladın |
| 58 | Yön aldatma | Savunma sağa yığıldı | sağa göster, sola ver | E_YIGILMAYA: yığılan tarafa verdin |
| 59 | Orta sahadan çıkış | Kaleci topu veriyor | kanattan üçgenle çık | E_ORTADAN_RISK: kale önünde kaptırdın |
| 60 | Oyunu yavaşlat | Arkadaşlar henüz gelmedi | topu koru, destek gelince ver | E_TEK_BASINA: desteksiz daldın |

## E. Şut kararı ve şut türü

- Kazanım: BES.6.5.3, BES.6.5.4
- Çocuğun eylemi: Şut mu pas mı; hangi köşe, hangi vuruş (yerden, aşırtma, gelişine).
- Tekrarlar: Kalecinin yeri aynalanır; açık köşe her turda değişir.
- Görsel/ses: yıldız nişan, ağ sesi
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 61 | Kaleci öndeyse | Kaleci kale çizgisinden 4 m önde | aşırtma vuruş | E_GOVDEYE: yerden vuruş kaleciye çarptı |
| 62 | Kaleci yerde | Kaleci yana yattı | öbür yana yerden | E_ASIRI: üstten auta gitti |
| 63 | Dar açı | Çizgiye yakınsın | arkadaşa çevir | E_DAR_ACI: yan ağa vurdun |
| 64 | Uzaktan mı | 20 m, önünde savunmacı | pas ver, yaklaş | E_UZAK_SUT: kaleci kolayca aldı |
| 65 | Ribaund | Kaleci topu sektirdi | ilk yetişenle boş köşeye | E_BEKLEDIN: rakip uzaklaştırdı |
| 66 | Vole mi kontrol mü | Yüksek top, üstünde rakip yok | indirip vur | E_ACELE_VOLE: top üstten gitti |
| 67 | Kafa | Orta baş hizasında | kafayla yere doğru | E_KAFA_YUKARI: top havalandı |
| 68 | Rövaşata güvenliği | Sırtın kaleye dönük, yanında rakip başı | rövaşata yapma, geri ver | E_TEHLIKELI: ayağın rakibin başına geliyordu |
| 69 | Köşe seçimi | Savunmacı yakın direği kapatıyor | uzak köşe | E_BLOK: savunmacıya çarptı |
| 70 | Boş arkadaş daha iyi | Sen zor açıdasın, arkadaş boş kale önünde | pas | E_SUT_KACTI_PAS: boş arkadaşı görmedin |

## F. Topu kazanma ve hücuma dönme

- Kazanım: BES.6.5.4, BES.6.5.1
- Çocuğun eylemi: Savunmada yer alır, topu kazanınca ilk hücum kararını verir.
- Tekrarlar: Rakibin yönü ve ilk boşluk değişir.
- Görsel/ses: kırmızı-turkuaz geçiş halkası
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 71 | Geri koşu | Top kaybedildi, kale boş | topla kale arasına koş | E_TOPA_KOSTUN: arkan boş kaldı |
| 72 | Geciktir | Tek savunmacı, iki hücumcu | dalmadan geri çekil | E_DALDIN: bir pasla geçildin |
| 73 | Yolu kapat | Rakip kanatta | iç yolu kapatıp çizgiye yönlendir | E_ICI_ACTIN: ortaya girdi |
| 74 | Adam paylaşımı | İki arkadaş aynı rakibe gidiyor | boştaki rakibi tut | E_IKILI: biri boş kaldı |
| 75 | Pas arası | Rakip hazırlanıyor | pas yoluna gir | E_ADAMA_YAPISIK: yol açık kaldı |
| 76 | İlk pas ileri | Topu kazandın, ileride boş arkadaş | hemen ara pası | E_GEC_KALDI: rakip yerleşti |
| 77 | İlk pas güvene | Topu kazandın, ileri kapalı | yana güvenli pas | E_ZORLA_ILERI: hemen geri kaptırdın |
| 78 | Omuz mücadelesi | Yan yana koşu | kolsuz, omuz omuza | E_ITME: faul |
| 79 | Arkadan gelme | Rakip sırtı dönük | bekle, dönüşte al | E_ARKADAN: arkadan temas faul |
| 80 | Kaleci çıkışı | Uzun top geliyor | yetişebiliyorsan çık, yoksa bekle | E_BOS_KALE: yetişemeden çıktın |

## G. Duran toplar

- Kazanım: BES.6.5.1, BES.6.5.4
- Çocuğun eylemi: Atışı kurar: yer, kullanan, arkadaşların yerleri, ilk pas.
- Tekrarlar: Duran topun tarafı ve rakip dizilişi değişir.
- Görsel/ses: köşe bayrağı, düdük
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 81 | Kısa korner | Ceza alanı kalabalık, köşede boş arkadaş | kısa kullan | E_KALABALIGA: savunma uzaklaştırdı |
| 82 | Uzun korner | Arka direkte uzun boylu boş arkadaş | arka direğe havadan | E_ON_DIREK: ilk savunmacı aldı |
| 83 | Hızlı taç | Rakip henüz yerleşmedi | hemen boş arkadaşa at | E_BEKLEDIN_TAC: rakip yerleşti |
| 84 | Taçta destek | Kimse yaklaşmıyor | bir arkadaşı yaklaştır, sonra at | E_UZAK_TAC: rakip aldı |
| 85 | Kale vuruşu çıkışı | Rakip önde basıyor | boş kanattan uzun | E_BASKIYA: kale önünde kaptırdın |
| 86 | Serbest vuruş mesafesi | Rakip topa çok yakın duruyor | hakemden mesafe beklenir, sonra kullan | E_ERKEN_KULLANIM: rakibe çarptı |
| 87 | Barajı geç | Baraj yakın köşeyi kapatıyor | uzak köşe | E_BARAJ: baraja vurdun |
| 88 | Penaltı hazırlığı | Penaltı: kim nerede durur | yalnız atıcı ve kaleci ceza alanında | E_ALAN_IHLALI: tekrar |
| 89 | Başlama vuruşu planı | Rakip ortada yığılmış | kanada açılarak başla | E_ORTAYA: hemen kaptırdın |
| 90 | Avantaj | Faul oldu ama arkadaş boş kaleye gidiyor | oyunu sürdür | E_DURDURDUN: gol fırsatı gitti |

## H. Oyun alanı ve güvenlik

- Kazanım: BES.6.5.1
- Çocuğun eylemi: Maçtan önce alanı ve arkadaşları denetler; tehlikeyi seçip giderir.
- Tekrarlar: Tehlikeli eşyanın yeri ve güvenli eşyalar değişir.
- Görsel/ses: bahçe eşyaları çizimleri
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 91 | Ayakkabı bağı | Bir arkadaşın bağı çözük | oyuna başlamadan bağlat | E_BAG: takılıp düştü |
| 92 | Takı ve saat | Kolunda saat olan oyuncu | çıkarsın | E_TAKI: başkasını çizebilir |
| 93 | Isınma | Maç hemen başlıyor | önce ısınma sırası kur | E_ISINMASIZ: kas zorlandı |
| 94 | Su molası | Hava çok sıcak | gölgede su molası | E_SICAK: oyuncular yoruldu |
| 95 | Saha sınırı | Sınır duvara bitişik | hunileri içeri al | E_DUVAR: duvara çarpma riski |
| 96 | Kaygan bölge | Çamur köşesi | alanı küçült | E_CAMUR: kayıldı |
| 97 | Yabancı eşya | Sahaya top kaçtı | oyunu durdur, topu al | E_IKI_TOP: çarpışma |
| 98 | Yaralanma | Arkadaş yerde | oyunu durdur, büyüğe haber ver | E_DEVAM: yaralıya çarpıldı |
| 99 | Işık | Akşam, sahanın bir yanı karanlık | aydınlık yarıda oyna | E_KARANLIK: görülmedi |
| 100 | Küçük çocuklar | Kenarda küçük çocuklar | onları uzak banka yönlendir | E_SEYIRCI: top çarpabilir |

## I. Kurallar ve adil oyun

- Kazanım: BES.6.5.1
- Çocuğun eylemi: Durumu izler, hakem gibi kararı sahada gösterir (atış türü, yer, takım).
- Tekrarlar: Olay sahanın öbür yanında ve öbür takımla tekrarlanır.
- Görsel/ses: düdük, kart çizimleri (kendi çizimimiz)
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 101 | Top çizgide | Topun yarısı çizginin dışında | oyun sürer | E_ERKEN_DUDUK: topun tamamı çıkmadı |
| 102 | Elle oynama | Saha oyuncusu topu eliyle durdurdu | rakibe serbest vuruş | E_DEVAM_EL: elle oynama fauldür |
| 103 | Kaleci alanı | Kaleci ceza alanı dışında eliyle aldı | rakibe serbest vuruş | E_KALECI_EL: alan dışında el yok |
| 104 | İtme | Koşarken sırttan itti | serbest vuruş | E_ITME_YOK_SAY: itme fauldür |
| 105 | Dikkatsiz mi tehlikeli mi | Geç kalan kayma, temas sert | faul ve kart | E_KARTSIZ: tehlikeli girişte kart gerekir |
| 106 | Gol oldu mu | Top direkten döndü, çizgiyi tam geçmedi | gol değil | E_GOL_SAY: tamamı geçmeli |
| 107 | Taç hatalı | Top atılırken ayak havada | atış rakibe geçer | E_TAC_HATA: iki ayak yerde olmalı |
| 108 | Korner mi kale vuruşu mu | Kaleciden sekip çıktı | korner | E_SON_DOKUNAN: son dokunan savunma |
| 109 | Özür ve yardım | Rakip düştü | oyunu durdurup kaldır | E_ALDIRMADI: adil oyun |
| 110 | İtiraz | Arkadaş hakeme bağırıyor | arkadaşı sakinleştir, oyuna dön | E_TARTISMA: oyun durdu, fırsat gitti |

## J. Diziliş ve alan paylaşımı

- Kazanım: BES.6.5.4, BES.6.5.2
- Çocuğun eylemi: Takımı sahaya yerleştirir, sonra oyunu başlatıp bir pas verir.
- Tekrarlar: Rakibin dizilişi aynalanır ve sayısı 2–4 arasında değişir.
- Görsel/ses: taktik tahtası görünümü
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 111 | 2’ye 2 yerleşim | İki saha oyuncusu | biri geride biri ileride çapraz | E_YAN_YANA: tek pas yolu |
| 112 | 3’e 3 üçgen | Üç saha oyuncusu | üçgen | E_DUZ_CIZGI: ara yol kapalı |
| 113 | 4’e 4 baklava | Dört oyuncu | baklava biçimi | E_YIGIN: aynı bölgede iki kişi |
| 114 | Geniş hücum | Top sizde | kanatları aç | E_DAR: tek savunmacı yetti |
| 115 | Dar savunma | Top rakipte | ortayı kapat | E_GENIS_SAVUNMA: ortadan geçildi |
| 116 | Üstünlük bölgesi | Bir kanatta rakip az | oraya bir kişi daha | E_KALABALIGA_GIT: sayı azdı |
| 117 | Kaleci oyun kurar | Rakip tek kişiyle basıyor | kaleciyle üçgen | E_UZUN_RASTGELE: top kaybedildi |
| 118 | Skor öndeyken | 1–0 öndesin, az süre | bir kişi geride, topu sakla | E_HEPSI_ILERI: kontra yedin |
| 119 | Skor gerideyken | 0–1 | bir oyuncu daha ileri | E_HEPSI_GERI: atak yok |
| 120 | Eksik kişi | Bir arkadaş dışarıda | alanı küçült, ortayı tut | E_ESKI_DUZEN: boşluk kaldı |

## K. Oyunu okuma: ne zaman

- Kazanım: BES.6.5.4
- Çocuğun eylemi: Hareketli sahnede doğru anda tek düğmeye basar.
- Tekrarlar: Hareket hızı ve açılma anı değişir; doğru an her turda başka.
- Görsel/ses: yavaş tekrar şeridi
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 121 | Açılma anı | Savunmacı ileri geri yürüyor | yol açılınca Pas | E_KAPALIYKEN: erken ya da geç |
| 122 | Ofsaytsız koşu anı | Küçük saha kuralında arka koşu | pas anında koşmaya başla | E_ERKEN_KOSU: savunma döndü |
| 123 | Orta anı | Arkadaşlar kaleye koşuyor | ikinci koşucu alana girince | E_BOS_ALANA: kimse yetişmedi |
| 124 | Baskı anı | Rakip kötü ilk dokunuş yaptı | o an bas | E_ERKEN_BASKI: kolay geçildin |
| 125 | Kayma anı | Rakip topu uzağa açtı | top ayağından uzakken | E_AYAKTAYKEN: faul |
| 126 | Kaleci dağıtımı anı | Rakipler geri dönerken | hemen oyuna sok | E_YERLESTI: yol kapandı |
| 127 | Aşırtma anı | Kaleci yeni öne çıktı | o an | E_KALECI_DONDU: kaleci geri gitti |
| 128 | Ver-kaç anı | Rakip ağırlığını verdi | o an ver | E_ERKEN_VER: rakip döndü |
| 129 | Yön değiştirme anı | Savunma bir yana kaydı | kayma bitmeden öbür yana | E_GEC_CEVIRME: savunma yetişti |
| 130 | Saati kullanma | Son saniyeler öndesin | köşede topu koru | E_RISKLI_SUT: top rakibe geçti |

## L. Hata bulma ve düzeltme

- Kazanım: BES.6.5.4
- Çocuğun eylemi: Tekrarı izler, hatalı anı durdurur, doğru hamleyi oynar.
- Tekrarlar: Aynı hata başka bölgede; doğru çözüm başka arkadaş.
- Görsel/ses: TEKRAR yazısı, soluk renk
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 131 | Kalabalığa pas | Tekrarda pas üç kişinin arasına gidiyor | pastan önce dur, kanada ver | E_GEC_DURDUR |
| 132 | Aynı yere koşu | İki arkadaş aynı boşluğa | koşu başlarken dur, birini yönlendir | E_AYNI_KOSU |
| 133 | Boş kaleye dalma | Sürmeye devam edip kaptırıyor | önce dur, şut | E_GEC_SUT |
| 134 | Geç geri dönüş | Top kaybında kimse dönmüyor | kayıp anında dur, geri koştur | E_GEC_DONUS |
| 135 | Erken şut | Uzaktan vuruyor | vuruştan önce dur, pas | E_ERKEN_SUT |
| 136 | Kaleye geri pas | Geri pas kale ağzına | pastan önce dur, yana | E_KALE_AGZI |
| 137 | Faullü giriş | Arkadan kayma | kaymadan önce dur, yol kes | E_ARKADAN |
| 138 | Taçta acele | Kimse hazır değilken atış | atıştan önce dur | E_ACELE_TAC |
| 139 | Tek başına | Üç rakibe dalıyor | dalmadan dur, destek iste | E_DESTEKSIZ |
| 140 | Kanatta sıkışma | Çizgide top kaybı | sıkışmadan dur, geri çevir | E_CIZGI |

## M. Başka hücum oyunlarına aktarım: basketbol

- Kazanım: BES.6.5.2–6.5.4 (program “futbol, basketbol vb.” der)
- Çocuğun eylemi: Aynı kararları basketbol yarı sahasında verir.
- Tekrarlar: Savunma yerleri aynalanır; pota tarafı değişir.
- Görsel/ses: basket sahası zemini, pota, turuncu top (yeni çizim)
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 141 | Göğüs pası | Yol açık arkadaş | düz pas | E_KESILDI |
| 142 | Yerden sektirme pası | Savunmacının elleri yukarıda | sektirerek | E_ELE_CARPTI |
| 143 | Başüstü pas | Arada kısa savunmacı | üstten | E_BLOK |
| 144 | Ver-git (give and go) | Savunmacı topa bakıyor | ver ve potaya kes | E_DURDUN |
| 145 | Perde | Arkadaşın savunmacısı yakın | yanında sabit dur | E_HAREKETLI_PERDE: faul |
| 146 | Boş alana açıl | Arkadaş sıkıştı | üçgen noktasına | E_GOLGE |
| 147 | Pivot | Top sende, sürme bitti | pivot ayağıyla dön | E_ADIM: kural ihlali |
| 148 | Turnike kararı | Pota altı boş | içeri gir | E_UZAKTAN |
| 149 | Ribaunt yeri | Şut çıktı | rakiple pota arasına | E_ARKADA_KALDIN |
| 150 | Faulsüz savunma | Şutör yükseliyor | elleri dik, temas yok | E_TEMAS |

## N. Başka hücum oyunları: hentbol ve korfbol benzeri alan oyunları

- Kazanım: BES.6.5.2–6.5.4
- Çocuğun eylemi: Elle oynanan hücum oyununda pas, koşu ve atış kararı.
- Tekrarlar: Atış alanı ve savunma duvarı değişir.
- Görsel/ses: hentbol sahası ve kale alanı yayı (yeni çizim)
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 151 | Üç adım | Top elinde | üç adımda pas ya da atış | E_ADIM |
| 152 | Kale alanı | Atış için alana girmek | çizgi gerisinden sıçrayarak | E_ALAN |
| 153 | Duvarı çevirme | Savunma ortada yığılmış | kanada iki pas | E_ORTADAN |
| 154 | Pivot besleme | Pivot iki savunmacı arasında döndü | yerden sektirme | E_HAVADAN_KESILDI |
| 155 | Hızlı hücum | Kaleci topu aldı, arkadaş önde | uzun pas | E_GEC |
| 156 | Çapraz koşu | İki oyun kurucu | yer değiştir | E_AYNI_SERIT |
| 157 | Aldatma atışı | Savunmacı zıpladı | indikten sonra at | E_BLOK |
| 158 | Kaleci yeri | Kaleci bir köşeye kaydı | öbür köşe | E_KALECI |
| 159 | Serbest atış | Faul sonrası | hemen boş arkadaşa | E_BEKLE |
| 160 | Topu üç saniye | Top sende bekliyor | üç saniyede karar | E_SURE_IHLALI: süre yavaş çekimle gösterilir, baskı yapmaz |

## O. Menajer görevleri: maç planı

- Kazanım: BES.6.5.4, BES.6.5.1
- Çocuğun eylemi: Rakibi izler, planı tahtada kurar, planın işlediği anı yönetir.
- Tekrarlar: Rakip dizilişi, saha koşulu ve skor her turda yeni.
- Görsel/ses: menajer defteri sayfaları
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 161 | Rakibi izle | Rakip hep sağdan geliyor | savunmayı sağa kaydır | E_YANLIS_YAN |
| 162 | Zayıf yanı bul | Rakip kaleci sol köşeye geç | planı sol köşeye kur | E_GUCLU_YAN |
| 163 | Görev dağılımı | Dört arkadaş, dört görev | hızlıyı kanada, sakini geriye | E_GOREV |
| 164 | Herkes oynar | Yedek arkadaş bekliyor | sırayla değiştir | E_YEDEK_KALDI |
| 165 | Yorgunluk | Bir arkadaş yavaşladı | yer değiştir | E_YORGUN |
| 166 | Devre arası | İki hata görüldü | ikisine uygun iki değişiklik | E_ILGISIZ_DEGISIKLIK |
| 167 | Küçük saha planı | Alan daraldı | kısa pas planı | E_UZUN_TOP |
| 168 | Büyük saha planı | Alan büyüdü | genişlik ve koşu | E_DAR_PLAN |
| 169 | Takım sözü | Maç öncesi kural seç | güvenlik ve adil oyun maddeleri | E_EKSIK_MADDE |
| 170 | Planı savun | “Neden bu diziliş?” | sahadaki kanıtı göster (boş kanat, yavaş savunmacı) | E_KANITSIZ |

## P. Aktarım: yeni sahada bağımsız çözüm

- Kazanım: BES.6.5.1–6.5.4
- Çocuğun eylemi: Yardımsız, ipucusuz karışık durum; hangi becerinin gerektiğini kendisi seçer.
- Tekrarlar: Her tur başka tema bileşimi; hiçbir tur öncekinin aynası değil.
- Görsel/ses: deniz kenarı, okul bahçesi, kapalı salon zeminleri (yeni çizim)
- MEB sorusu yeri: bu temanın son seviyesinden sonra (kaynak bekliyor).

| # | Seviye | Örnek durum | Doğru cevap / ölçüt | Hata kodu ve nedeni |
|---|---|---|---|---|
| 171 | Okul bahçesi maçı | Dar, duvarlı alan | güvenlik + kısa pas | E_KARMA_GUVENLIK |
| 172 | Kumsal | Top yerde yavaşlıyor | havadan paslar | E_KUM |
| 173 | Kapalı salon | Top hızlı ve sekiyor | yumuşak paslar | E_SALON |
| 174 | Üç dakikalık senaryo 1 | 0–1, rakip yerleşik | çevir ve ara pası | E_PLAN1 |
| 175 | Üç dakikalık senaryo 2 | 1–0, rakip baskıda | topu sakla, kontra | E_PLAN2 |
| 176 | Sayı eksikliği | 3’e 4 | alanı daralt, hızlı çık | E_EKSIK |
| 177 | Sayı fazlalığı | 4’e 3 | genişlik, boş adamı bul | E_FAZLA |
| 178 | Yeni kuralla oyun | “Golden önce üç pas” kuralı | üç güvenli pas kur | E_UC_PAS |
| 179 | Küçük kale | Kale yarı boy | yerden köşe | E_YUKSEK |
| 180 | Final turnuvası | Üç ayrı an arka arkaya | üçü de yardımsız | E_FINAL |

## Aynı tablette iki kişi

Yapılmadı: 11 inç tablette iki yön kolu ve on düğme sahayı kapatıyor, iki çocuk rahat tutamıyor. İleride sıra tabanlı (bir seviyeyi sen, birini arkadaşın) biçim düşünülecek. Çevrimiçi oyun yapılmayacak.
