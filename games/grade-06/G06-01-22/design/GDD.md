# Takım Menajeri (G06-01-22) — oyun tasarımı

Durum: L01–L10 yapıldı (54 görev). L12–L22 yalnız plan; içerikleri yazılmadı. G6/G7 bağımsız incelemesi yapılmadı.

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
| L05 | Menajerin sorusu | model | 5.1 a,b | değişkenlik içeren araştırma sorusunu seç/kur | 6 | 7 |
| L06 | Veri planı | guided | 5.1 c | kim, kaç atış, nereden, ne kaydedilecek; adil olmayan planı onar | 6 | 7 |
| L07 | Atış türü defteri | guided | 5.1 ç | kategorik veriyi (atış türü) sınıfla, sıklık defteri kur | 7 | 7 |
| L08 | Nokta duvarı | guided | 5.1 d | seri sonuçlarını nokta grafiğine yerleştir ve oku | 8 | 7 |
| L09 | Kök-yaprak panosu | guided | 5.1 d | antrenman puanlarını kök ve yaprağa as; anahtar yaz | 7 | 7 |
| L10 | Denge tahtası | guided | 5.1 d | ortalamayı denge noktası olarak bul; tam sayı olmayan ortalama | 7 | 7 |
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
| **Toplam** | | | | | **165 özgün** | **54** |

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
| 13 | Araştırma sorusu kurmak | 05 | evet |
| 14 | Veri toplama planı kurmak ve onarmak | 06, 18 | evet |
| 15 | Kategorik veriyi sınıflayıp sıklık defteri kurmak | 07, 13 | evet |
| 16 | Nokta grafiğine nokta yerleştirmek ve okumak | 08 | evet |
| 17 | Kök-yaprak panosu kurmak | 09 | evet |
| 18 | Denge noktasını kaydırmak | 10 | evet |
| 19 | Sıraya dizip ortancayı almak | 12 | evet |
| 20 | En sık değeri toplamak | 13 | hayır |
| 21 | Açıklığı ölçmek, yayılışı karşılaştırmak | 14 | hayır |
| 22 | Amaca uygun özet ve gösterim seçmek | 15, 16 | hayır |
| 23 | Rapor kurmak | 17 | hayır |
| 24 | Yorumu destekleyen veriyi göstermek | 19 | hayır |
| 25 | Yanıltan panodaki hatayı bulup onarmak | 20 | hayır |
| 26 | Yeni veriyle çürütmek ya da kabul etmek | 21 | hayır |
| 27 | Yeni bağlamda yardımsız karar ve gerekçe (rapor) | 22 | hayır |

Planlanan farklı iş: 27. Yapılan: 19.

## İlk dilimin ön koşul ve sınırları

- L02 ve L04 oran/kat düşünmesi ister (kesir ön becerisi); oyun sayfa tekrarı ile somutlaştırır ama ayrı kesir öğretimi vermez.
- L01–L04 planlanan 31 görevin 12'sini içerir; kalan görevleri yazılacak. L05–L10 planlanan 41 göreve karşı 42 görev içerir.

## L05–L10: her bölümün işi ve maç durumu

Kurallar `game/season.js` içindedir; her görev her kuruluşta yeni veri ya da yeni sıra ile gelir, sayı/seçenek/denge yanlışında aynı görev yeni verilerle yeniden kurulur.

| Bölüm | Çocuğun işi | Maç durumu |
|---|---|---|
| L05 | soruları “tek cevaplı / veri toplanır” diye ayır; araştırma sorusunu kim-ne-ne soruluyor kartlarıyla kur; soruya cevap veren veriyi seç | teknik mola: spikere soru, sonra defterle atıcı seç ve at |
| L06 | planı kim-kaç kez-koşul-kayıt kartlarıyla kur; plandaki adil olmayan satırı bul | seçme maçı: adil planı seç, sonra atıcıyı seç ve at |
| L07 | atış noktalarını ve oy kâğıtlarını sütunlara yerleştir (çetele); sıklık defterinden oku | rakip pota altını kapattı: açık türlerden oranı yüksek olanı seç ve at |
| L08 | seri sonuçlarını nokta duvarına koy; en sık sonucu, sayıları ve farkı oku; yanlış noktayı bul | en az 3 sepet lazım: 3 ve üstü daha sık olanı seç ve at |
| L09 | sayıları kök-yaprak panosuna as; anahtarı, en büyük/küçük değeri, yanlış yaprağı oku | 30 sayılık oyun lazım: 30’u daha sık geçeni seç ve at |
| L10 | dayanağı denge noktasına kaydır; hedef ortalama için top koy; uzaklıkları topla | şampiyonluk: iki oyuncuyu dengele, ortalaması büyük olanı seç ve at |
- MEB istasyonu için ortak `meb-oyun.js` teması, eşleme listesine bu oyun girince gerekecek (ortak dosya, bu turda dokunulmadı).

## Görsel ve ses

2.5D boyalı okul salonu; kodla çizilen pota, file, top ve skor tabelası; Codex ImageGen ile üretilen özgün hayvan sporcular, rakip takım, seyirciler ve spiker muhabbet kuşu (`art/`). Sesler WebAudio ile kodda üretilir; dosya yok.
