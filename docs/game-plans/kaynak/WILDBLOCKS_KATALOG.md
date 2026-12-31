# Wildblocks: oyunun tamamı ve bizde kullanımı

Kaynak: https://github.com/a-better-life/wildblocks (commit `8bcd299e`), MIT, © 2026 Brandon Turner. Oyun: https://a-better-life.github.io/wildblocks/
İnceleme: 2026-12-31. Kod okundu; oyun yerel kopyada, oyunun kendi test robotuyla (`test/bot.js`) ekransız tarayıcıda oynatıldı. Resimler yerelde: `yerel/kaynaklar/wildblocks/` (depoda değil).
Hedef: Matematik Adası (G06-01-24), 6. sınıf konuları.

## 1. Bir adanın akışı

1. Dünya grileşmiş, patron renkleri yemiş. Çocuk her odayı bitirdikçe renk geri gelir.
2. Ada 5–6 parçadan oluşur: başlangıç → canavar meydanı → özel oda ya da parkur → canavar meydanı → çıkış kapısı. Dört ada düzeni vardır; aynı düzen aynı odayla arka arkaya gelmez (`js/world.js`, `planStage`).
3. Parçalar arası geçiş dört türlüdür: açık yol, atlama taşları, **sayı köprüsü**, **iki yollu geçit** (köprüyü kur ve altın sandık al, ya da atla ve elmas topla).
4. Meydana girince taş bekçiler kapıyı kapatır. Dalga dalga canavar gelir, meydan bitince kapı açılır ve üç güç kartından biri seçilir.
5. Dünya başına 5 ada, beşincisi patron adası. Toplam 6 dünya, 30 ada.

## 2. Sorular nasıl gelir

- Canavar soruyu **başının üstünde** taşır; çocuk canavarı seçince aynı soru alttaki büyük karta gelir.
- İki cevap yolu sırayla kullanılır: karttaki bloklara dokun ve fırlat, ya da **adaya düşen sayı küplerinden doğrusunu bul, taşı, canavara ver**. İkinci adadan sonra meydanların yaklaşık yarısı ikinci yolla oynanır.
- Küplerden biri sandığın içinde ya da yüksekte olabilir (kır, zıpla).
- Doğruda canavar şişer, geğirir, yuttuğu hayvan kurtulur; yeşil şeritte işlemin tamamı yazar.
- Yanlışta canavar küpü geri tükürür, nedeni kısa yazılır, resimli yardım açılır. İkinci yanlıştan sonra doğru küp parlar.
- Bekleyen canavar saldırır; çocuk düşünürken saldırı durur ya da yavaşlar.

## 3. Canavar türleri: her biri ayrı bir soru biçimi (`js/foes.js`)

| Canavar | Çocuk ne yapar | 6. sınıfta karşılığı |
|---|---|---|
| Gulper | Eksik kadarını verir | Eksik çarpan, bütünü 1'e ya da %100'e tamamlama |
| İkizler, üçüzler | Toplamı tek blokla verir | Kesir ve ondalık toplama, işlem önceliği |
| Çift (pair) | Birlikte hedefi yapan iki blok seçer | Çarpımı ya da ebobu verilen iki sayı |
| Blockhead | Bir kısmı kırılır, kalanı bulur | Kesir çıkarma, bir çokluğun kesri |
| Chonk | Onluk ve birlikle besler | Asal çarpanla besleyerek sayıyı kurma |
| Sürü (pack) | Kaç grup, kaçar tane | Çarpma, oran |
| Paylaştıran (sharer) | Eşit paylaştırır | Bölme, oranla paylaştırma |
| Seçici (greedy) | İstediği özelliğe uyanı verir | Bölünebilme, kat, bölen, büyük/küçük karşılaştırma |
| Hikâyeci (story) | Hikâyeyi dinler, sonucu verir | Problem çözme |
| Sayan solucan (worm) | Sıradakini bulur | Örüntü ve kuralı |
| Uçan (floater) | Sayı doğrusunda iğneyi yerine kaydırır | Kesir, ondalık, yüzde ve tam sayının yeri |

Bazı canavarlar gözlü büyük sandığın içinde saklanır; önce sandık kırılır.

## 4. Özel odalar (`js/stage.js`)

| Oda | Oynanış | Tur | 6. sınıfta karşılığı |
|---|---|---|---|
| Futbol | Üç kaleden doğru sayılı olana şut; ileride kaleci canavar girer | 3 | Eşit kesir, yüzde, işlem sonucu |
| Maden | Satır-sütun duvarı akıllıca say, TNT'yi doğru sayıyla kur, patlat | 3 | Alan, çarpanlar, hacim |
| Kasa | Seçenek yok: rakam çarklarını kendisi çevirir | 3 | Tahminle çözülemez; bağımsız ölçüm için en uygun oda |
| Taşlar | Doğru taşa zıpla; yanlış taş batar | 4 | Örüntü, katlar, bölünebilme |

## 5. Koşu ve yapı parçaları

- **Sayı köprüsü:** uzunluğu sayı olan tahtalar toplamı tam hedefi verince köprü kurulur. Kesirli tahtalara çok uygun (1/2 + 1/4 + 1/4 = 1).
- **Parkur:** süre yok, kayıt bayrağı var, matematik yok; dinlenme.
- **Geğirme koşusu:** yalnız iyi bilinen işlemler, 26 saniye. Süreyle yarış; bizde **değiştirilecek**: süre çubuğu yok, art arda altı bilinen soru.
- **Güç kartları:** 11 güç (dev vuruş, roket çizme, mıknatıs, balon, gök gürültüsü, şanslı elmas, yavaş çekim, koruyucu bloklar, dev, gökkuşağı koşusu, kalp), her biri üç kademe.
- **WILD düğmesi:** art arda doğrularla dolar; kısa süre canavarlar kaçar.

## 6. Dünyalar ve oyuncakları

| Dünya | Oyuncak | Patron | Patronun saldırısı |
|---|---|---|---|
| Sunny Stacks (çayır) | zıplama platformu | Big Burpo | yer dalgası, balçık yağmuru, kovalama |
| Splash Cove (kumsal) | su fıskiyesi | Captain Gulpbeard | gelgit: sağa ya da sola kaç |
| Glow Grove (parlak mantarlar) | zıplatan mantar | Gloopzilla | küçük balçıklara bölünme |
| Frosty Peaks (kar) | kaygan buz | The Abominable Snack-Man | dev kartopu; geri vurulur |
| Ember Forge (lav) | patlayan karolar | Sir Scorch-a-Lot | ateş şeritleri; güvenli yolu bul |
| Starfall Station (uzay) | düşük yer çekimi | King Zilch | yıldız kareleri |

Patron önce saldırır, yorulunca acıkır ve soru sorar; düşünürken saldırmaz. Balçığı üç kez geri vurursan sonraki doğru iki sayılır.

## 7. Ada dışı

- **Harita:** 30 ada, her adada üç yıldız. Hepsi bitince **30 Altın Ada**.
- **Bugünün adası:** beş özel oyun (Futbol Kupası, Sandık Avı, Gökyüzü Tırmanışı, Geğirme Partisi, Patron Rövanşı) × altı değişiklik (minik, ay zıplaması, altın sandık, dev canavar, WILD başlama, dev geğirme).
- **Sonsuz mod:** kat kat; her beş katta patron; üç hak.
- **Günlük üç görev:** 12 çeşit.
- **Kendi adası:** 17 çeşit blokla inşa, futbol topu, hayvanlar, patron heykelleri, altı oyuncak (trampolin, geğirme makinesi, top, disko, altın patron, uçan roket).
- **Yumurta ve 21 hayvan:** her hayvanın bir gücü var.
- **Şapka, blok ve oyuncak dükkânı**, yıldız ödülleri, kupalar, çıkartma defteri, açılan büyük final.

## 8. Ağaç Ev Okulu (`js/school/`)

- 6 yıl × 36 hafta = 216 hafta. Hafta beş kısa gün; ilk açılışta "Blip'i Besle" ile seviye bulunur.
- Konuyu dokunulabilir panolarla anlatır (onluk çerçeve, kesir çubuğu, terazi, sayı doğrusu, açı, grafik ve başkaları; `js/school/BOARDS.md`).
- Hız yarışı: kendi rekoruna karşı, balina yüzer.
- Alan gezisi: okuldaki konu adada oynanır.
- Yazdırılabilir kâğıt sayfalar ve sene sonu belgesi.
- **43 bulmaca türü:** Number Tower, Ring of Secrets, Magic Lines, Sum Square, Magic Square, Monster Cages, Snack Shelf, Number Snake, Snack Trail, Swamp Stones, Mountain Climb, Torn Chart, Tiptoe Hops, Eaten Digits, Secret Code, Pair Up, Scale Mystery, Picture Sums, Snack Table, Hit the Target, Digit Cards, Fence Farm, Dragon Pen, Twin Pieces, Hiding Cubes, Two Shadows, Shape Hunt, Fold and Peek, Line Up, Who Has What, Who Did It, Who Am I, Blip Tells a Fib, Leftover Riddle, Which One, Burp Machine, Rewind Machine, Coin Trick, Clock Riddle, Treasure Map, Two Jugs, Crumbs on the Plate, Angle Riddle.

## 9. Yetişkin sayfası ve öğrenme motoru

- Hedef doğru oranı %75–90; altına inerse kolaylaşır ve resim artar, üstüne çıkarsa ilerler.
- Bilinen işlem yarım gün, 2, 6, 14, 30 gün sonra yeniden sorulur.
- Veli ayarları: canavar saldırısı (yok, yumuşak, normal, vahşi), mola hatırlatma, ses, seviye.

## 10. Matematik Adası için karar

**Alınacak, sırayla:**
1. Bölüm 1–2'deki akış: bekçi kapısı, soru taşıyan canavar, iki cevap yolu, hayvan kurtarma, güç kartı.
2. Dört özel oda. Her 20 levelin içinde dördü de en az iki kez görünür.
3. Kesir tahtalı sayı köprüsü ve iki yollu geçit.
4. Canavar türleri: ilk 20 levelde en az sekiz tür, her biri bölüm 3'teki 6. sınıf karşılığıyla.
5. Dünya başına bir patron; her dünyanın kendi oyuncağı.
6. Leveller arası serbest oyun: kendi adası, inşa, top, trampolin, roket.
7. Bulmacalar: 6. sınıfa uyanlar Matematik Adası'nda ayrı oda ya da başka matematik oyunlarında. İlk adaylar: Two Jugs, Monster Cages, Scale Mystery, Burp/Rewind Machine, Hit the Target, Fence Farm, Hiding Cubes, Two Shadows, Angle Riddle, Treasure Map.

**Değiştirilecek:**
- Yumurtadan çıkan hayvan şansa bağlı ve "nadir" etiketli. Bizde hangi hayvanın geleceği baştan görünür ve öğrenilen konuyla açılır.
- Geğirme koşusundaki süre ve günlük görev/çıkartma sayacı: süre ve "her gün gel" baskısı kalkar.
- Kasa odasındaki "Skip the vault" düğmesi: bizde atlama yok.
- Sayılar ve konular 6. sınıf; anasınıfı–5. sınıf işlemleri değil.

**Alınmayacak:** yapay zekâ öğretmeni (`js/teacher/`), aile sunucusu (`api/`). Dış servise veri gider.
