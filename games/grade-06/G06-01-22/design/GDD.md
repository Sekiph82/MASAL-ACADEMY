# Takım Menajeri (G06-01-22) — oyun tasarımı

Durum: L01–L10 yapıldı (44 görev). L12–L22 yalnız plan; içerikleri yazılmadı. G6/G7 bağımsız incelemesi yapılmadı.

## Kaynak ve kazanımlar

- Kaynak oyun: Mint Hoops (mintdotgg/mint-playground, MIT). Alınan yalnız atış fiziği, sepet geçişi ve çek-bırak fikri (`upstream/manifest.json`). Model, görsel, ses ve ad alınmadı.
- MAT.6.5.1 (G6-MAT-22): kategorik/kesikli nicel veriyi toplar, düzenler, özetler, veriye dayanarak karar verir.
- MAT.6.5.2 (G6-MAT-23): başkalarının veriye dayalı sonuç ve yorumlarını eleştirel tartışır.
- Kaynak kayıt: `curriculum/grade-06/outcomes/MAT.json` (TYMM 2026, s.105–110).

## Fikir

Çocuk küçük bir okul takımının menajeridir. Dört oyuncu (Diken, Sırık, Kömür, Zıpır) parmakla geri-aşağı çekip bırakılan atışlarla oynatılır. Atışlar defterdeki veriye dönüşür; farklı sayıda atış karşılaştırılabilir hâle getirilir. Her bölüm kısa bir oynanan maçla biter: çocuk tabelayı bir kez yazar, atıcıyı seçer, kanıtını gösterir ve atışları kendisi yapar. Atış yelpazesi (el titremesi) seçilen oyuncunun kaydına bağlıdır; kanıt tutmazsa rakip savunmacı dibine gelir ve yelpaze daha da açılır. Yanlış seçim cezasız ve ucuzdur: ilk atıştan önce oyuncu değiştirilir. İyi seçimde de top kaçabilir; spiker "yanlış seçtin" der, çocuk kararın atıştan önceki veriye göre verildiğini savunur.

Döngü: at → kaydet → düzenle/eşitle → karşılaştır → karar ver ve savun → sahada sonucu gör → iddiayı yanıtla.

## Öğretim kuralları

- **Dürüstlük:** hiçbir atış sonucu ya da "eski kayıt" sonradan uydurulmaz. Eski kayıtlar görev kurulurken sabitlenir ve atıştan önce ekrandadır (kesik çerçeve); çocuğun atışı neyse o yazılır. L03'te ortalama her sonuçta tam ya da buçuk çıksın diye canlı seriden önce tek eski seri vardır.
- **Atış beceridir:** açı (5 kademe) ve güç (9 kademe) birlikte; her oyuncunun el titremesi farklıdır (tohumlu sapma, nişanda yelpaze olarak görünür). Aynı açı ve güç hep aynı sonucu vermez. Yalnız geri-aşağı çekiş atar; düğmeyle atış aynı benzetimi ve aynı titremeyi kullanır.
- **Sonuç sonda:** top havadayken kart, yazı, tik yok ve düğmeler kilitli; uçuş, file, yere sekme ve takım tepkisinden sonra pano güncellenir.
- **Maç atışı:** nişanı çocuk alır. Sepet olasılığı = kayıttaki oran × nişan niteliği (rahat açı ve güçte 1, saptıkça düşer; hiçbir ayar kaydın üstüne çıkmaz; savunma dipteyse ×0,7). Sonuca uyan uçuş el titremesiyle çizilir. "Defter böyle sürerse" tekrarı aynı olasılıkla 20 kez çekilir.
- **Maç durumları:** L01 farkı kapat (rakip 3, 3 atış) · L02 iki atıcı seç, sırayla atar (rakip 4) · L03 en iyi atıcı yorgun, yerine seç (rakip 3) · L04 uzatma (rakip 2, 2 atış) ve son saniye (20–21, tek atış). Kazanma, beraberlik ya da "bir dahaki maça" vardır; bölüm kaybedilmez. Doğru karar + kaçan atış ustalığı bozmaz.
- **Antrenörün sorusu:** kanıt ya da seçim tutmadıysa maç sonunda doğru kart (gerekirse doğru oyuncu) yeniden istenir.
- **Kayıt cümleleri:** bir doğru (dört cümleden biri) ve iki yanlış cümle; doğru cevap hep aynı tür cümle değildir.
- **Az veri:** karardan sonra kayıt notu adımı; kısa kaydın yön gösterdiği ama kesinlik vermediği söyletilir (MAT.6.5.2).
- Süre baskısı, can, puan serisi yok.
- Seçmeli adımda yanlışta neden söylenir ve görev yeni kayıtlarla yeniden kurulur; yanlış defter işareti aynı atışı yeniden gösterir.
- Yardımlı ya da hatalı görev bağımsız sayılmaz; bağımsız bölümde en çok 1 ipucu, yeni bağlam görevinde hiç. Seçmeli adımları sallayan, her bölümde en çok yaklaşık %4 olasılıkla ustalık alır (test).
- Dönüştürülmüş sayı, çocuk kendisi kurmadan hiçbir zaman gösterilmez (L04).
- Sayfa ekleme "aynı düzende atsaydı" tahminidir; ekranda böyle yazar.

## Seviye planı (22 seviye)

Görev = farklı karar/iş isteyen kurgu. Yalnız sayısı değişen üretimler (tohum varyantları) ayrı görev sayılmaz.

Örtüşen seviyeler şöyle ayrıldı: **L02/L04** (L02 atış sayısını eşitlemeyi öğretir; L04 tabloyu kullanıp kişi seçer, kanıtı ve sınırını söyler). **L01/L07** (L01 isabet/ıska kaydı; L07 atış türü gibi kategorik veriyi sınıflar, atış sayımı yapmaz). **L08–L09/L16** (L08 ve L09 gösterimi kurar ve okur; L16 bir soru için hangi gösterimin uygun olduğunu seçtirir, yeniden kurdurmaz). **L19/L21** (L19 başkasının yorumunu hangi verinin desteklediğini gösterir; L21 yeni veri toplayıp karşı örnekle kabul ya da çürütür). **L17/L22** (L17 takım bağlamında tam rapor kurar; L22 yeni bağlamda yardımsız tek karar, rapor kartları yoktur).

| Seviye | Ad | Evre | MAT.6.5 bileşeni | Sahada yapılan iş | Planlanan görev | Yapılan |
|---|---|---|---|---|---:|---:|
| L01 | Antrenman defteri | model | 5.1 ç | atışı kaydet; defterden say; eşit sayıdaki iki kaydı karşılaştır | 6 | 3 |
| L02 | Farklı defterler | guided | 5.1 d,e | canlı atışlar cevabı değiştirir; sayfaları top kulesine dökerek eşitle; maç: tabelayı 20 atışa dönüştür, atıcıyı seç, kanıtla, at | 8 | 3 |
| L03 | Seri kuleleri | guided | 5.1 d | seri say; kuleleri eşit paylaştır; ortalamayı yaz; iki oyuncunun kulelerini yan yana karşılaştır | 9 | 3 |
| L04 | Son saniye | independent | 5.1 e,f · 5.2 b | yeni bağlam (fidan); yanlış satırı bulup kulesini kur, seç, kanıtla, at; son maç: tabloyu kur, seç, kanıtla, kayıt notu, at, spikere cevap | 8 | 3 |
| L05 | Koçun derdi | model | 5.1 a, b (ve c: kim, nereden, ne sayılacak) | salona ve derde bakıp ne gerektiğine karar ver: göster, ya da soruyu kurup as ve dene | 7 | 5 |
| L06 | Planı denetle | guided | 5.1 c,g | bozuk antrenman planını sahada düzelt; sağlamsa dokunma | 6 | 5 |
| L07 | Rakip defteri | guided | 5.1 ç,d (tepe değer) | atış bölgesini deftere işle, en sık bölgeyi savun | 7 | 5 |
| L08 | Nokta duvarı | guided | 5.1 d | nokta grafiği as; tepe değer ve açıklığı işaretle; kurala göre atıcı seç | 8 | 5 |
| L09 | Kök-yaprak panosu | guided | 5.1 d | sayıları as (tekrar, tek basamak, boş kök); ortanca, tepe değer, açıklık işaretle | 7 | 5 |
| L10 | Denge tahtası | independent | 5.1 d,e | desteği ortalamaya koy; eksik topu yerleştir; ortalaması büyük olanı seç | 7 | 5 |
| L12 | Ortadaki oyuncu | guided | 5.1 d | sırala, ortancayı bul (tek/çift sayıda veri) | 10 | — |
| L13 | En sık skor | guided | 5.1 d | tepe değer; birden çok tepe değer; kategorik veride tepe değer | 8 | — |
| L14 | İniş çıkış | guided | 5.1 d,e | açıklığı bul; aynı ortalamalı iki oyuncunun yayılışını karşılaştır | 10 | — |
| L15 | Hangi özet? | partial | 5.1 d | amaca göre ortalama/ortanca/tepe değer/açıklık seç; aşırı değerin etkisini atışla gör | 10 | — |
| L16 | Hangi gösterim? | partial | 5.1 d | soruya uygun gösterimi seç ve gerekçesini kartla göster | 7 | — |
| L17 | Takım raporu | independent | 5.1 e,f | başkana rapor: grafik + özet + sonuç + sınırlılık kartları | 8 | — |
| L18 | Yeniden planla | independent | 5.1 g | az veriyle verilen kararı değerlendir; yeni veri topla; kararı koru ya da değiştir | 7 | — |
| L19 | Basın toplantısı | partial | 5.2 a | başkasının yorumunu destekleyen veriyi göster | 8 | — |
| L20 | Yanıltan pano | independent | 5.2 b | eksen, seçilmiş seriler, küçük örneklem ve yanlı ölçüm hatalarını bul ve düzelt | 8 | — |
| L21 | Kabul mü, çürüt mü? | transfer | 5.2 c | yeni veri topla; karşı örnekle iddiayı çürüt ya da kabul et | 8 | — |
| L22 | Yeni saha: koşu takımı | transfer | 5.1 · 5.2 | basket dışı bağlamda yardımsız tek karar ve gerekçe | 8 | — |
| **Toplam** | | | | | **165 özgün** | **42** |

### Zorunlu kapsam dışı: L11 "Eksik seri" (doğrulanacak)

Hedef ortalama için eksik seriyi bulmak, repodaki resmî program metninde (TYMM Ortaokul Matematik 2026, s.105–110) açıkça geçmiyor. Zorunlu 165'in dışında zenginleştirme adayıdır; öğretmen ya da program kaynağı doğrulanmadan yapılmaz. 8 görevlik bütçesi L12–L15'e dağıtıldı.

### L12–L14 kapsam doğrulaması

MAT.6.5.1 d süreç bileşeni "kök-yaprak gösterimi, nokta grafiği" ve "aritmetik ortalama, ortanca, tepe değer ve açıklık" araçlarını adıyla sayar (program s.105); öğrenme-öğretme uygulamaları ortanca, tepe değer ve açıklığı ayrıca işler (s.108). Repo kaydı: `curriculum/grade-06/outcomes/MAT.json`; kaynak PDF: `yerel/MEB-kaynak/`. L12, L13, L14 zorunlu kapsamdadır.

MEB bölümü: **15 yer ayrıldı, 0 soru yazıldı/eklendi** (`meb_pending`). İzinli ve eşlemesi doğrulanmış MEB sorusu olmadan doldurulmaz; özgün soru MEB diye etiketlenmez. Toplam bütçe 165 özgün + 15–20 MEB = 180–185.

**Bugünkü gerçek sayım (26 Aralık 2026):** 165 özgün görevin **42’si** yapıldı (L01–L04: 12, L05–L10: 30 görev türü; ayrıntı tabloda), MEB **0**. Açık: 123 özgün + 15–20 MEB. Yalnız sayısı ya da tohumu değişen üretim yeni görev sayılmaz. L06 ve L07’nin salona taşınması görevleri oynanır hâle getirdi; görev sayısını artırmadı.

## L05–L07 ustalık kuralı (27 Aralık 2026)

- Ustalık = her iş türü yardımsız çözülmüş **ve** son işlerin çoğu yardımsız: L05 son 8 işte 6 puan, L06–L07 son 5 işte 4 puan. Yardımsız iş 1, koçla yapılan yarım, yanlış ya da ipuçlu iş 0; gereksiz yeniden atış hesaba girmez. Ekranda “Yardımsız a/b”.
- Yanlışta koç nedeni söyler ve sıradaki iş başka bir durumdan gelir; kaçırılan tür sonra yine gelir. Arka arkaya iki yanlışta bir iş birlikte yapılır (sıradaki doğru yer parlar).
- İpucu, gereksiz atış ve koçlu iş yüzünden gelen tekrarda koç nedenini söyler. Bir turda en çok 10 iş; puan ve kalan işler sonraki tura taşınır.
- Model sonucu (gerçek çocuk değil): 40 işte: kurulumu bilip sonucu hep “A” diyen bot yaklaşık %5, öteki kör botlar %0 ustalık alır; işlerin %30’unda yanılan oyuncunun iş sayısı ortanca / en zor onda bir: L05 12/25, L06 9/23, L07 8/17.

## L08–L10 salon sahneleri: üçer fikir ve seçilen (27 Aralık 2026)

| Seviye | Fikirler | Seçilen ve nedeni |
|---|---|---|
| L08 nokta grafiği, tepe değer, açıklık | (1) **Top kuleleri:** her serinin topu o sayının konisinin üstüne dizilir; en yüksek kuleye taç, iki uçtaki koniye ip. (2) Tribün koltukları: her seri bir seyirciyi o sayının sırasına oturtur. (3) Sayı kapıları: oyuncu her seri için kapıdan top geçirir, kapıdaki sayaç döner. | (1). Kule zaten nokta grafiğidir; asma, tepe değer, açıklık ve kurala göre oyuncu seçme görevlerinin hepsi aynı nesneyle yapılır. (2) seyirciyi sayıyla karıştırır, (3) dağılımın biçimini göstermez. |
| L09 kök-yaprak, ortanca, tepe değer, açıklık | (1) **Top rafı:** raf gözü onlar basamağı, göze konan topun üstündeki sayı birler basamağı. (2) Soyunma dolapları: forma numarası dolaba asılır. (3) Skor merdiveni: oyuncu basamaklara kart dizer. | (1). Boş göz, tek basamaklı sayı ve tekrar eden yaprak gözle görülür; ortanca ve uçlar rafta toplara dokunarak işaretlenir. (2) sayıyı kimlik gibi gösterir, (3) kökü saklar. |
| L10 ortalama = denge | (1) **Tahterevalli:** toplar sayı cetvelindeki yerlerinde, destek kamasını çocuk koyar. (2) İki sepetli terazi: toplar kefelere paylaştırılır. (3) Halat çekme: her veri bir oyuncu, düğümün yeri ortalama. | (1). Uzaklık doğrudan tahtada okunur; destek koyma, eksik top koyma ve ortalaması büyük olanı seçme aynı düzenekle olur. (2) uzaklığı göstermez, (3) kalabalık olur. |

Her seviyenin işi ve sonucu ayrıdır: L08 toplar atıcıdan kuleye uçar, L09 toplar raf gözüne yerleşir, L10 tahta dengede kalır ya da devrilir ve toplar yuvarlanır. Doğruda oyuncu zıplar, koç sevinir, seyirci ayağa kalkar ve tabeladaki sonuç yanar; yanlışta kuleler ya da raf sallanır, tahta devrilir, koç başını tutar ve nedeni söylenir.

## Farklı görev ve tekrar görevi (dürüst sayım)

Kural (`docs/GOREV_HEDEFI.md` “Tekrar kuralı”): tekrar yalnız aynı bölümün içinde art arda gelir; aynı sorunun kopyası değildir; atlama yoktur. Daha önce yazılan “122 farklı” iyimserdi: bölüm içinde gerçekten ayrı karar isteyen kurgu sayısı yapılan bölümlerde 3–5’tir, yapılmayanlarda da en çok 3 varsayıldı. Bağımsız inceleme 27 iş türünün 20’sini, bugün 44 görevi yapılmış sayıyor (tablodaki “yapılan” L05’in iki yinelemesini saymaz: 42).

| Bölüm | Planlanan | Farklı görev | Tekrar görevi | Bugün yapılan farklı |
|---|---:|---:|---:|---:|
| L01 | 6 | 3 | 3 | 3 |
| L02 | 8 | 3 | 5 | 3 |
| L03 | 9 | 3 | 6 | 3 |
| L04 | 8 | 3 | 5 | 3 |
| L05 | 7 | 5 | 2 | 5 |
| L06 | 6 | 5 | 1 | 5 |
| L07 | 7 | 5 | 2 | 5 |
| L08 | 8 | 5 | 3 | 5 |
| L09 | 7 | 5 | 2 | 5 |
| L10 | 7 | 5 | 2 | 5 |
| L12 | 10 | 3 | 7 | 0 |
| L13 | 8 | 3 | 5 | 0 |
| L14 | 10 | 3 | 7 | 0 |
| L15 | 10 | 3 | 7 | 0 |
| L16 | 7 | 3 | 4 | 0 |
| L17 | 8 | 3 | 5 | 0 |
| L18 | 7 | 3 | 4 | 0 |
| L19 | 8 | 3 | 5 | 0 |
| L20 | 8 | 3 | 5 | 0 |
| L21 | 8 | 3 | 5 | 0 |
| L22 | 8 | 3 | 5 | 0 |
| **Toplam** | **165** | **75** | **90** | **42** |

MEB için 15 yer (0 soru) ile toplam hedef 180: **75 farklı + 90 tekrar + 15 MEB**.

Bugün kurulu olan tekrar: yalnız L05–L07. Yardımsız ve yanlışsız çözülmeyen iş türü aynı bölümde yeni verilerle geri gelir; bir turda en çok 10 iş, sonra koç kuralı söyler ve kalan işler yeni turda gelir. Bunlar sayısı çocuğa göre değişen tekrarlardır; tablodaki planlı tekrarlar henüz kurulmadı.

## Kaç gerçekten farklı iş var

| # | İş | Bölüm | Yapıldı mı |
|---:|---|---|---|
| 1 | Açı ve güçle atış yapıp sonucu deftere yazmak | 01, 02, 18 | evet |
| 2 | Seri boyunca sepetleri sayıp toplamı söylemek | 03 | evet |
| 3 | Defterden isabet saymak; eşit atışta iki oyuncuyu karşılaştırmak | 01 | evet |
| 4 | Sayfaları top kulesine döküp atış sayılarını eşitlemek | 02 | evet |
| 5 | Kulelerden oyuncuyu çizgiye sürüklemek | 02, 03 | evet |
| 6 | Seri kulelerini eşit paylaştırmak (bütün/yarım), ortalamayı yazmak | 03 | evet |
| 7 | Ortak atış sayısı seçip dönüşüm tablosu kurmak | 04 | evet |
| 8 | Yanlış satırı bulup o oyuncunun kulesini yeniden kurmak | 04 | evet |
| 9 | Kanıt kartını spikere sürüklemek | 04 | evet |
| 10 | Kayıt ne kadar güvenilir notunu vermek | 04 | evet |
| 11 | Maçta atışı kendin yapmak; tek atışın kanıt olmadığını savunmak | 04 | evet |
| 12 | Yeni bağlamda (fidan) yardımsız karşılaştırma ve sınır | 04 | evet |
| 13 | Araştırma sorusu kurmak | 05 | hayır (soru oyuna hazır gelir) |
| 14 | Veri toplama planı kurmak ve onarmak | 06, 18 | evet |
| 15 | Kategorik veriyi sınıflayıp sıklık defteri kurmak | 07, 13 | evet |
| 16 | Nokta grafiğine nokta yerleştirmek ve okumak | 08 | evet |
| 17 | Kök-yaprak panosu kurmak | 09 | evet |
| 18 | Denge noktasını kaydırmak | 10 | evet |
| 19 | Sıraya dizip ortancayı almak | 09, 12 | evet |
| 20 | En sık değeri toplamak | 08, 09, 13 | evet |
| 21 | Açıklığı ölçmek, yayılışı karşılaştırmak | 08, 09, 14 | evet |
| 22 | Amaca uygun özet ve gösterim seçmek | 15, 16 | hayır |
| 23 | Rapor kurmak | 17 | hayır |
| 24 | Yorumu destekleyen veriyi göstermek | 19 | hayır |
| 25 | Yanıltan panodaki hatayı bulup onarmak | 20 | hayır |
| 26 | Yeni veriyle çürütmek ya da kabul etmek | 21 | hayır |
| 27 | Yeni bağlamda yardımsız karar ve gerekçe (rapor) | 22 | hayır |

Planlanan farklı iş: 27. Yapılan: 20.

## İlk dilimin ön koşul ve sınırları

- L02 ve L04 oran/kat düşünmesi ister (kesir ön becerisi); oyun sayfa tekrarı ile somutlaştırır ama ayrı kesir öğretimi vermez.
- L01–L04 planlanan 31 görevin 12'sini içerir; kalan görevleri yazılacak. L05–L10 planlanan 42 göreve karşı tabloda 30 farklı görev içerir (L05 bir oturumda 7 görev oynatır, bunların 5’i farklıdır).

## L05–L10: her bölümün işi ve maç durumu

Kurallar `game/season.js` içindedir. Cevap sahada yapılan iştir. Yanlış işte neden açıklanır ve aynı görev yeni verilerle gelir; ceza ve süre yoktur. Yanlış yapılan görev o turda bağımsız sayılmaz; ustalık, bölüm yeni verilerle yanlışsız ve ipucusuz oynanınca verilir.

**Salon görünümü:** L05 (`game/hall-view.js`) ile L06–L07 (`game/hall-day.js`) salonda oynanır; pano ya da tablo salonu örtmez. L06’nın istatistik kararı “bu plandan çıkacak veri soruya cevap verir mi?”: oyuncular yerde, her birinin ayağında top sepeti, üstte yazıcı cümlesi vardır; uygulanınca atışlar uçar ve her başın üstünde yalnız yazıcının yazdığı kadar ✔/✕ birikir. L07’nin kararı “en sık bölge hangisi (eşitlik var mı)?”: rakip zeminde atar, kayıt zeminde top yığını olarak birikir, savunmacı olarak kendi oyuncularımız bölgeye geçer ve hücum oynanır. L08–L10 salon görünümü `hall-stats.js` dosyasındadır.

Kaynak: resmî Matematik (5–8) programı 2026, MAT.6.5.1 (s.105–108). Ortanca 5.1 d bileşenindedir (s.105); kök-yaprakta tekrar eden veri, boş yaprak ve kökten küçük veri s.108'de anılır.

| Bölüm | Çocuğun işi | Maç (o bölümün verisiyle) |
|---|---|---|
| L05 | takımdaki tartışmanın nasıl biteceğine karar ver: bakarak, dolu defterden ya da iki oyuncuyu attırarak (kim, nereden, ne sayılsın) | maçta yalnız kim ve nereden, rakip koşarken; karar deftere bakarak verilir |
| L06 | yardımcının planındaki bozuk yeri düzelt; defter kuralını seç | planı onar, defterle atıcı seç |
| L07 | rakibin atışını deftere işle; savunmacıları bölgeye koy ya da savunmayı yay | son hücumda rakibi savun (ayrı atış adımı yok) |
| L08 | serileri nokta olarak sütunlara as; taç (tepe değer) ve bant (açıklık) koy | iki nokta grafiğini kurup tepe değeri büyük olanı seç |
| L09 | sayıları kök satırlarına as; istenen yaprakları işaretle | iki panoyu kurup ortancası büyük olanı seç |
| L10 | desteği denge noktasına koy; eksik topu yerleştir | iki tahtayı dengeleyip ortalaması büyük olanı seç |

### L05 kararları (`game/hall5.js`)

Her görev bir tartışmayla açılır; açılış türü belli etmez. İki oyuncu iddialaşır, yarı yarıya üçüncü biri de lafa girer (tarafı değildir). Koçun yönergesi her görevde aynıdır. Çocuk üç yoldan birini seçer: **bakıp söyler**, **defteri açıp sayfadan okur** ya da **iki kişiyi attırır**. Üçü de her görevde açıktır; her görevde dört sayfalık bir defter vardır.

Altı iddia görevi (sırası her açılışta karışır) ve sonda son hücum:

| Tür (ekranda yazmaz) | Ne zaman | Çocuğun işi | Dokunuş |
|---|---|---|---|
| A · bakınca biter (2) | boy, top, şişe, forma, duvardaki liste | haklı olanı seç (konuşan biri ya da bir üçüncü), “Haklı: …” | 2 (liste gerekiyorsa 3) |
| B · defterde yazıyor (2) | aynı yer, aynı sayılan şey, aynı iki ad | defteri aç, doğru sayfada kazananı ya da “Eşit”i seç | 2 |
| C · atış gerek (2) | defterdeki sayfalar bir yönden tutmuyor | iki tartışanı seç, yeri ve ölçüyü kur, düdük; skoru oku | 7–8 |
| Son hücum | | antrenman tablosundan oyuncu ve yer | 3 |

**Sözler.** Yer birinin, ölçü ötekinin sözünden çıkar (yer başına en az 10, ölçü başına 8 cümle). Bir kısmı iki yere uyar (“geriden”, “iki sayılık”): savunma birini kapatır, salona bakmak gerekir. Hiçbir cümle düğme yazısını yinelemez.

**Defter.** Her özellik (yer, sayılan şey, ikili) dört sayfada ikişer kez geçer; cevabı olan ve olmayan defter aynı biçimdedir.

**Atışma.** İkisi sırayla atar, başlarındaki sayı büyür; yarı yolda “kim kazanır?” diye sorulur (puan yok, geçilebilir). Yarı yol, tahmin ve skor kayda yazılır; kapatılıp açılınca oradan sürer. İlk atışma ağır, sonrakiler hızlıdır; “Sonuca atla” her an vardır. Hareket azaltma açıkken tartışma durağan gösterilir, sayaç adım adım artar. “Az atış yanıltır” yalnız yarıda öndeki sonunda geçildiyse söylenir; 10 atışın “hep böyle” demek olmadığı için iletiler “bu 10 atışta” der.

**Son hücumda dürüstlük.** Tabloda bu bölümde gerçekten atılmış atışlar kullanılır (★). Yargılanan karardır (sağlam oyuncu, boş yer, tabloda en yüksek sayı; eşitlikte ikisi de); topun girip girmemesi 10’daki sayıya göre rastgeledir.

Sonraki turda (henüz yok): tek oyuncunun kendi hakkındaki iddiası (D), herkes hakkındaki iddia ve “Takımı çağır” (E), koçun bozuk kurduğu soruyu onarma (F). Gerçek çocukla denenmedi.

Eski L05 kaydı (bölüm ortası) ilk görevden başlar; görülmemiş görev ustalığa sayılmaz.

### L06–L10 için sonraki turun planı (kod yazılmadı)

Onaylanan kalıp: koşullar salondan okunur; ileti “gönderilen / gereken” der.

- **L06:** planların en az yarısı sağlamdır ve dokunulmaz; bozukluk sahada görünür.
- **L07:** süre baskısı yok; atışlar durdurulup yeniden izlenebilir; çetele bir sonuca bağlanır (yanlış sayım rakibe basket olarak döner).
- **L08/L09:** her amaç için başka oyuncu kazanır (istikrarlı, en iyi tek gün, alışılmış değer); amaç cümlesi düğmenin sözünü hiç içermez.
- **L10:** toplar konmadan önce tahmin yapılır; yanlış destek tahtayı devirir ve yeni veri getirir.

## Görsel ve ses

2.5D boyalı okul salonu; kodla çizilen pota, file, top ve skor tabelası; Codex ImageGen ile üretilen özgün hayvan sporcular, rakip takım, seyirciler ve spiker muhabbet kuşu (`art/`). Sesler WebAudio ile kodda üretilir; dosya yok.
