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
| L13 | En sık skor | guided | 5.1 d | tepe değer; birden çok tepe değer; kategorik veride tepe değer | 9 | — |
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

MEB bölümü: **15 yer ayrıldı, 0 soru yazıldı/eklendi** (`meb_pending`). İzinli ve eşlemesi doğrulanmış MEB sorusu olmadan doldurulmaz; özgün soru MEB diye etiketlenmez. Toplam bütçe 165 + 15 = 180.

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
- L01–L04 planlanan 31 görevin 12'sini içerir; kalan görevleri yazılacak. L05–L10 planlanan 42 göreve karşı 32 görev içerir (L05: 7).

## L05–L10: her bölümün işi ve maç durumu

Kurallar `game/season.js` içindedir. Cevap sahada yapılan iştir. Yanlış işte neden açıklanır ve aynı görev yeni verilerle gelir; ceza ve süre yoktur. Yanlış yapılan görev o turda bağımsız sayılmaz; ustalık, bölüm yeni verilerle yanlışsız ve ipucusuz oynanınca verilir.

Kaynak: resmî Matematik (5–8) programı 2026, MAT.6.5.1 (s.105–108). Ortanca 5.1 d bileşenindedir (s.105); kök-yaprakta tekrar eden veri, boş yaprak ve kökten küçük veri s.108'de anılır.

| Bölüm | Çocuğun işi | Maç (o bölümün verisiyle) |
|---|---|---|
| L05 | salonu oku (sargılı oyuncu, rakip savunma, koçun derdi), soruyu koçun panosunda üç parçadan kur (kim, nereden, ne sayılsın), dene, deftere bak; antrenman gerekmiyorsa koça söyle; yardımcının antrenmanını durdurup onar; dolu defterin hangi derde cevap verdiğini seç | maçta yalnız kim ve nereden, rakip koşarken; karar deftere bakarak verilir |
| L06 | yardımcının planındaki bozuk yeri düzelt; defter kuralını seç | planı onar, defterle atıcı seç |
| L07 | rakibin atışını deftere işle; savunmacıları bölgeye koy ya da savunmayı yay | son hücumda rakibi savun (ayrı atış adımı yok) |
| L08 | serileri nokta olarak sütunlara as; taç (tepe değer) ve bant (açıklık) koy | iki nokta grafiğini kurup tepe değeri büyük olanı seç |
| L09 | sayıları kök satırlarına as; istenen yaprakları işaretle | iki panoyu kurup ortancası büyük olanı seç |
| L10 | desteği denge noktasına koy; eksik topu yerleştir | iki tahtayı dengeleyip ortalaması büyük olanı seç |

### L05 kararları (`game/hall5.js`)

Koşullar cümlede yazmaz, sahneden gelir: yer = rakip savunmacıların boş bıraktığı yer; sayılacak şey = koçun derdinden çıkar (dert, tabela düğmelerinin sözünü kullanmaz ve tek ölçüye uyar); oyuncular = kenardaki durumları (sargılı olan oynayamaz). İlk antrenman görevinde savunmacının bloğu bir kez gösterilir.

Yedi görev; sırası her açılışta karışır (maç sonda):

| Tür | Çocuğun işi | Cevabı değişen şey | Dokunuş |
|---|---|---|---|
| Bakış | boya, eldeki topa ya da şişeye bak, koça söyle | kimin sargılı olduğu, kimin elinde ne olduğu | 2 |
| Hazır bilgi | forma numarasına ya da “Bugünün işleri” listesine bak, koça söyle | numaralar, liste | 2 (liste açılırsa 3) |
| Tek oyuncu | top tutanı yaz, yeri ve sayılacak şeyi seç, işaretleri say | oyuncu, yer, ölçü, sayı | 5 |
| Deneme | oynayabilen herkesi yaz, yeri ve sayılacak şeyi seç, defterden söyle | sargılılar, yer, ölçü | 6–7 |
| Onarım | yardımcının antrenmanı sağlamsa sürdür, bozuksa durdur ve panodaki yanlış parçayı düzelt | yarı yarıya sağlam; kusur yer, ölçü ya da oyuncular | 2 / 4 |
| Dolu defter | defterin cevap verdiği notu seç | dört not iki yer × iki ölçü; defter yarı yarıya tek oyuncunun, o zaman adlı iki not da onu anar | 1 |
| Son hücum | antrenman tablosundan oyuncuyu ve yeri seç | sargılılar, boş yer, tablo; üçte bir eşitlik | 3 |

**Koçun panosu (kazanım 5.1 a, b, c).** Soru hazır kart olarak verilmez. Üç parça boş gelir: KİM (oyuncuya dokununca adı yazılır ve sahaya koşar), NEREDEN (yerdeki noktaya dokununca), NE SAYILSIN (panodaki üç düğme). Parçalar tamamlanınca pano soruyu cümle olarak yazar. Aynı şey iki kez girilmez; hiçbir parça kendiliğinden dolmaz. Eksik parçayla düdük çalmaz, hangi parçanın boş olduğu söylenir. Yanlış parça sahada sınanır ve hata kodu yazar.

**Son hücumda dürüstlük.** Yargılanan karardır (sağlam oyuncu, boş yer, tabloda en yüksek sayı; eşitlikte ikisi de). Topun girip girmemesi oyuncunun 10’daki sayısına göre rastgeledir: doğru karar ıskalayabilir, puan ya da ustalık kaybettirmez.

**Güldüren ve bir tur daha istetecek şey.** Atışta hayvanın başında kısa ses balonu (“Cup!”, “Tınn!”, “Ups!”), savunmada “Hop! Geçemez!”; yazılan oyuncu zıplayarak koşar, savunmacı yarım adım geri ve yana çekilir; doğru işte takım ve kenar zıplar, koçun yüzü güler, yanlışta yüzünü buruşturur. Hareket azaltma açıkken koşu, zıplama ve uçuş yoktur. Bu, gerçek çocukla denenmedi.

Eski L05 kaydı (bölüm ortası) ilk görevden başlar; görülmemiş görev ustalığa sayılmaz.

### L06–L10 için sonraki turun planı (kod yazılmadı)

Onaylanan kalıp: koşullar salondan okunur; ileti “gönderilen / gereken” der.

- **L06:** planların en az yarısı sağlamdır ve dokunulmaz; bozukluk sahada görünür.
- **L07:** süre baskısı yok; atışlar durdurulup yeniden izlenebilir; çetele bir sonuca bağlanır (yanlış sayım rakibe basket olarak döner).
- **L08/L09:** her amaç için başka oyuncu kazanır (istikrarlı, en iyi tek gün, alışılmış değer); amaç cümlesi düğmenin sözünü hiç içermez.
- **L10:** toplar konmadan önce tahmin yapılır; yanlış destek tahtayı devirir ve yeni veri getirir.

## Görsel ve ses

2.5D boyalı okul salonu; kodla çizilen pota, file, top ve skor tabelası; Codex ImageGen ile üretilen özgün hayvan sporcular, rakip takım, seyirciler ve spiker muhabbet kuşu (`art/`). Sesler WebAudio ile kodda üretilir; dosya yok.
