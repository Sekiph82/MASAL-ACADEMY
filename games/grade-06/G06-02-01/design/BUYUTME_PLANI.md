# Uzay Kaptanı büyütme planı

26.12.2026. Hedef: **yaklaşık 105 gerçekten farklı özgün görev + eşli MEB soruları** (şişirme yok). “Aynı iş, başka gezegen ya da sayı” bir kez sayılır.

## Şimdiki sayım (dosyalardan; canlı sürüm 96f337a)

`content/v9/science/solar-captain/tasks.json`: 11 bölüm, 28 (L01–L07) + 55 (L08–L11) = 83 görev kimliği.

| Bölüm | Kimlik | Farklı karar | Neden |
|---|---|---|---|
| L01 | 1 | 0 | izlenen örnek uçuş |
| L02–L07 | 27 | 5 | uydusuzları seç, halkalıları seç, uzaklığa diz, katı zemin, boya diz; L06–L07 bunları başka gezegenlerle yineler |
| L08 Kural avı | 16 | 12 | aynı iki özelliği aynı gezegenlerle sınayan kurallar bir sayıldı |
| L09 Model atölyesi | 17 | 11 | arıza türü: sıra, merkez, kuşak, fazla cisim, eksik cisim, Ay, halka, boy, sağlam model, Güneşsiz, sahte gezegen |
| L10 İki alan | 12 | 9 | farklı ölçüt çifti |
| L11 Kayıp sonda | 10 | 5 | hangi aletlerin kaldığı planı değiştiriyor |
| **Toplam** | **83** | **42** | önceki planın “yaklaşık 55” tahmini cömertti |

**MEB:** oyun içi ortak durakta bu oyuna 22 soru eşli (`apps/academy/public/giris/meb-eslesme.json` 12, `meb-baglanti.json` 10). Görseller ve metinler depoda değil. 26.12’de 22 soru tek tek görüldü: açıkça dışarıda kalan yok; **sınırda** olanlar `FEN-1-02` (gezegen–uydu ayrımı), `FEN-1-05` (dönme ve dolanma süreleri; s.113 listesinde yok), `FEN-1-11` (uydu sayıları; program sayıya girmez). Öğretmen baksın.

## Dayanak (yerel `20268149031570-Fen Bilimleri (3-8) DÖP.pdf`, 2026–2027)

- **s.112, FB.6.1.1** “Güneş sistemindeki gezegenleri niteliklerine göre sınıflandırabilme” (a belirler, b ayrıştırır, c gruplandırır, ç etiketler).
- **s.112, FB.6.1.2** “Güneş sistemi ile ilgili bilimsel model oluşturabilme” (a model önerir, b yeni kanıtlarla yeniler).
- **s.113:** “gezegenlerin uydu sayılarına girilmeden Güneş’e yakınlıkları, uydu ve halkalarının olup olmama durumu, birbirlerine göre hacimsel büyüklükleri, karasal ve gazsal olmaları”; ayrıca asteroit kuşağı, gök taşı / meteor / meteorit / meteor çukuru ve Biruni’nin Güneş merkezli anlatımı adıyla geçiyor.
- **s.114, zenginleştirme:** hacimsel büyüklüklerin ölçekli modeli, canlılık araştırması. Sayıma girmez.

## Yeni bölümler

Ölçüt: **“bir kuralı oku, gezegeni göster” görev sayılmaz.** Her bölümde (1) birinin bir ihtiyacı ya da bozulan bir şey vardır, (2) çocuk gemiyle, ışıkla ya da yörüngeyle bir iş yapar, (3) sonuç gezegende ya da uzayda görünür, (4) yanlışın çaresi yer değiştirmek değildir. “Görev” sütunu tahmin ve üst sınırdır.

| Kimlik | Ad | Çıktı | Çocuğun yaptığı ve karar | Görünen sonuç | Görev |
|---|---|---|---|---|---|
| **L12** | **Kargo seferi** (yapıldı) | FB.6.1.1 (s.112–113) | Rotanın tamamını planlar, sonra uçurur: ihtiyaçtan durağı bulur; yakıt, geçiş izni, buz, numune, dönüş sırayı karar yapar | büyük sahne: sandık açılır ve araç çalışır, gaza gömülür, boşa gider; gemi üsse döner | **6** |
| L14 | Meyve modeli (**zenginleştirme**) | s.114 | Meyveleri boya göre yerleştirir | ölçekli boy | sayılmaz |
| L15 | Model neyi anlatır | FB.6.1.2 a | Ziyaretçinin sorusuna modeli cevap verdirir: büyütür, halka takar, merkezi değiştirir; hangi düzeltmenin gerektiğine karar verir | ziyaretçinin feneri modelde cevabı bulur ya da karanlıkta kalır | 6 |
| L16 | Halka ve uydu atölyesi | FB.6.1.1 a, c | Sisli gezegene yaklaşıp dolanan parçaları izler; gördüğüne göre uydu yörüngesi ya da halka çizer (kural okumaz, gözler) | çizilen halka dağılır ya da tutar; sis açılınca gerçeğiyle üst üste biner | 6 |
| L17 | Ayırma ışını | FB.6.1.1 b–c | Işınla sistemi ikiye böler; hedef iki istasyonun ihtiyacıdır (“bu yana iniş ekibi gidecek”), kural cümlesi değil | yanlış tarafta kalan ekip inemez, geri döner | 4 |
| L18 | Yeni kanıt | FB.6.1.2 b | Sonda görüntü ve ölçüm getirir; yalnız etkilenen parçayı bulup değiştirir | model yeni ölçümle çakışır ya da fark parlar | 8 |
| L19 | Göktaşı nöbeti (**öğretmen kapsam yanıtı bekliyor**) | FB.6.1.1 uygulaması | Kuşaktaki taşı bırakır, atmosferde parlayanı ışınla izler, yere düşeni gezginle toplar | aynı taş üç yerde üç ad alır | 8 |
| L20 | İkiz sondalar | FB.6.1.1 a | İki sisli gezegeni ayıracak manevrayı seçip uçurur | iki sonda aynı ya da farklı veri gönderir | 8 |
| L21 | Güneş merkezde | FB.6.1.2 a | Cismi savurur; neyin çevresinde dolanacağına karar verir | yanlış merkezde cisim kaçar, gölge ve gündüz bozulur | 5 |
| L22 | Sistem kurtarma | FB.6.1.1–2 | Arızayı onarır, sonra onarılmış modelde kargo uçurur | yanlış onarım kargo rotasını bozar | 6 |

**L13 “Sapanla kur” bırakıldı:** sapan yalnız bir sayı (yörünge) seçmeyi yineliyordu; yeni karar getirmiyordu.

**Kâğıtta değişenler:** L12 (sıra bilmecesi → ihtiyaçlı teslimat), L15, L16, L17 ve L21’in ilk hâli aynı “kural oku, gezegeni göster” zayıflığını taşıyordu; yukarıdaki gibi değiştirildi ve sayıları düşürüldü. L18, L19, L20, L22 eylem ve görünür sonuç içeriyor; L20 ile L22 ilk görevde ayrıca denetlenmeli.

**Toplam:** 42 + 6 + 6 + 6 + 4 + 8 + 8 + 8 + 5 + 6 = **99** farklı (L14 hariç). L19 onaylanmazsa 91.

## L12 ihtiyaç, kabul edilen gezegen, yanlış metni, kaynak

Dünya üs olduğu için durak değildir. Kaynak kısaltmaları: **MEB** = DÖP 2026–2027 s.113 (yakınlık, uydu/halka var-yok, hacimsel büyüklük, karasal/gazsal); **NASA** = science.nasa.gov “facts” sayfası (26.12.2026’da okundu).

| İhtiyaç | Kabul edilen | Yanlışta söylenen (özet) | Kaynak |
|---|---|---|---|
| Sert zemin | Merkür, Venüs, Mars | gazsaldır, basacak zemin yok | MEB; NASA Jupiter/Saturn/Uranus/Neptune: gerçek yüzey yok |
| Gazın içine dalma | Jüpiter, Satürn, Uranüs, Neptün | karasaldır, sonda zemine çarptı | MEB; aynı NASA sayfaları |
| Doğal uydu | Mars, Jüpiter, Satürn, Uranüs, Neptün | doğal uydusu yok | MEB; NASA Mercury/Venus: uydu yok, Mars: iki uydu |
| Uydusuz gökyüzü (+ sert zemin) | Merkür, Venüs | doğal uydusu var | NASA Mercury, Venus |
| Halka | Jüpiter, Satürn, Uranüs, Neptün | halkasızdır | MEB; NASA Mercury/Venus/Mars: halka yok |
| Buz ve kaya parçalı parlak halka numunesi | **yalnız Satürn** | böyle bir halka yok | NASA Saturn: buz ve kaya parçaları; Jupiter: küçük koyu toz; Uranus: çoğu dar, koyu; Neptune: toz yayları |
| Güneş’e en yakın | Merkür | en yakın gezegen değil | MEB; NASA Mercury |
| En sıcak | Venüs | en sıcak değil | NASA Venus (yaklaşık 467 °C) |
| Güneş’e en uzak | Neptün | daha dışta gezegen var | MEB; NASA Neptune |
| En büyük / ikinci / en küçük | Jüpiter / Satürn / Merkür | o sırada değil | MEB; NASA Jupiter, Saturn, Mercury |
| Kuşağın hemen dışı | Jüpiter | kuşağın hemen dışında değil | MEB (kuşak Mars–Jüpiter arası); NASA Jupiter |
| Sert zemin + uydu | Mars | hem sert zeminli hem uydulu değil | yukarıdaki iki satır |

Yanlış gezegende sahne ve harita aynı tek cümlelik nedeni verir (`ORBIT_ROUTE.why`): yalnız o gezegenin verisi, aranan gezegenin adı yok; birim testi her kural–gezegen çiftinde cümlenin doğruluğunu veriden sınar. Sahne kuralı: gaz devinde hiçbir araç “yerde” durmaz (yanında süzülür, gaz sondası içine dalar, halka sondası ve halka numunesi halkaya gider); numuneyi tekerleksiz uçan toplayıcı alır. Uçuşta bilim ve oyun kuralları yakıttan önce denetlenir; yalnız doğru ama yakıtı yetmeyen planda yola çıkmadan bir uyarı gelir ve yanlış sayılmaz. Bölüm yinelenince her görevin sıradaki düzeni gelir.

Oyun kuralı olan (bilim iddiası olmayan) sınırlar: yakıt miktarı, asteroit kuşağını **bir kez geçme izni** (kuşak tehlikeli ve sık diye gösterilmez, çarpışma yoktur), soğutucunun Dünya yörüngesinin içine yetmemesi, her gezegende tek iskele.

“Az yakıt” görevi “İlk sefer” ile aynı kararı (yakıta göre sıra) sorduğu için çıkarıldı.

Çözülebilirlik: 6 görev × 3 düzen = 18 durumun hepsi birim testinde yakıt sınırı içinde çözülüyor; bir düzenin planı sonraki düzende geçmiyor. Bir ziyarette 6 görevin hepsi gelir; en az 5’i temiz ya da son 3’ü yardımsız doğruysa bölüm geçilir.

## L02–L07 için not

Canlı sürümdeki bu bölümler de “seç / sırala” türündedir; bu turda dokunulmadı.

## Değişmezler

- Cevap dünyada bir iştir: ateş et, taşı, yerleştir, ele, geri çağır.
- Eski kimlikler L01–L07 anlamını korur; yeniler sona yazılır. Oyun sırası ayrı listedir (`order`), kayıt kimlikle açılır. Eski kayıtta ulaşılan yere kadarki yeni bölümler de açılır.
- Yeni bölümde 4 görevin en az 3'ü (L12’de 6 görevin en az 5’i ya da son 3’ü) ilk seferde ve ipucu istemeden doğru olmalı; yoksa görülmemiş görevlerle yinelenir.
- Yardım azalır: 1. görevde açık yol gösterme, 2. görevde isteğe bağlı ipucu, 3.–4. görevde yok.
- Yanlışta neden söylenir. Cevap soru cümlesinde verilmez. Özelliğin kendisini soran bölümlerde halka ve uydu önceden görünmez; ilişki soran L12 ve sonrasında sahnede kanıt olarak görünür.

Her kimlik kalıcıdır; yeniler sona yazılır, oyun sırası `order` listesindedir.
