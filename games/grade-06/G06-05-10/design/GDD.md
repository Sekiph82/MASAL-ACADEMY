# Coğrafya Kâşifi — Oyun tasarımı (ilk dilim)

Çıktı: SB.6.2.2 (yalnız yer şekilleri ve insan yaşamı). İklim tipleri G06-05-09'un, kıta ve konum G06-05-08'in işidir.
Süre: 8–10 dakika hedeflenir (ajan tahmini, öğrenciyle ölçülmedi).

## Hayal
Kâşif Ela, genç Anka kuşu Alaz'ın sırtında uçar. Ellerindeki harita bomboştur. Halk bir şey ister; Ela uygun yeri havadan
tanıyıp Alaz'ı oraya indirir. Her doğru inişte o yer canlanır: vadide yol, platoda sürü, ovada şehir, deltada pirinç, koyda tekneler.

## 30 saniyelik döngü
1. İstek gelir. Yerin adını söylemez, gerekeni söyler.
2. Oyuncu haritadan bir ışığa dokunur ya da gökyüzünü sürükleyerek serbest uçar.
3. Işık seçiliyken gösterge o ışığın yükseltisini, eğimini ve kesitini gösterir; serbest uçuşta Alaz'ın altını ölçer. Hangisi olduğu yazılıdır.
4. Uygunsa konar, değilse başka ışığa uçar.
5. Yer canlanır ya da parlayan kesit neden uymadığını gösterir.

## Bilgi ana hareketi nasıl yönetir
Hareket "nereye konacağım?" kararıdır. Işıkların hepsi aynı görünür; ayırt eden tek şey arazidir. Yükselti, eğim ve su
`land.js` işlevinden ölçülür; kural, görüntü ve test aynı sayıyı kullanır.

## Öğretimden aktarmaya
| Bölüm | Aşama | İstek | Destek |
|---|---|---|---|
| 1 Dağların arasındaki yol | öğretim | 1 (vadi) | Yükselti, eğim ve vadi gösterilir; 3 ipucu |
| 2 İki düzlük | rehberli | 2 (plato, ova) | Kesit karşılaştırması; 3 ipucuya kadar. Ova isteğinde ışıklar sönüktür: oyuncu sürükleyerek uçar |
| 3 Kıyı ve yamaç | bağımsız | 4 (delta, ova, yamaç ya da dağ, koy) | Boş harita; ova, plato ve vadi ışıkları yeni yerlerdedir. 1 ipucu; ipucu bağımsız başarı saymaz |
| 4 Kuzey kıyısı | aktarma | 4 (vadi, delta, plato, yamaç ya da koy) | Dağları kıyıya paralel yeni bölge; ilk istek serbest uçuş |

Ustalık: en az üç istek ilk denemede ve ipucusuz, toplamın en az üçte ikisi. Yanlışta sıraya, o bölümde hiç açılmamış başka bir
yer şekli eklenir (önce oyuncunun yanıldığı şekil); aynı yer yeniden sorulmaz. En çok iki ek istek.
Doğru inişten sonra kartta Türkiye'den gerçek bir örnek yazar (öğretmen doğrulaması bekliyor).

Sönük ışık: üstünden uçunca yanar. Sürükleyemeyen oyuncu için üç dokunuştan sonra bütün ışıklar yanar.
Altın tüy: her biri "Rüzgâr" düğmesine bir hızlanma ekler; akarsu boyunca dizilidir. Puan ya da şart değildir.

## Yanlışlar ve dünyanın cevabı
| Kod | Yanılgı | Dünyada görünen |
|---|---|---|
| E_HEIGHT | Düz olan her yer ovadır; yükselti okunmaz | Yanda kesit, deniz düzeyinden yükseklik çizgisi |
| E_SLOPE | Yüksek olan her yer diktir | Kesit çizgisinin düzlüğü ya da dikliği |
| E_WATER | Kıyıdaki her düzlük deltadır, her çukur vadidir | Kamera kıyı biçimini ve akarsuyu gösterir |
Çarpma, düşme, süre ve puan kaybı yoktur. Alaz yeniden havalanır.

## Kaynaktan korunan ve değişen
Korunan (Aerie, Gokay Aydogan, MIT): tüylü kanat ve hava akışı, kanat çırpma ritmi, yakın arka kamera, sıcak ışık ve pus,
yaprak kümeli ağaçlar, rüzgâr ve ezgi sesi, altın tüy toplama.
Değişen: raylı koridor yerine yaklaşık 24 km genişliğinde açık arazide serbest uçuş; kahraman, binici, hikâye, iki bölge, deniz, akarsu, yapılar
ve bütün amaç bize ait. Yarış ve parkur kaldırıldı.

## Sınırlar
İki bölge Türkiye'den esinlenir ama gerçek yer değildir. Kanyon, boğaz, karstik şekiller ve gerçek harita bu dilimde yok.

## 5.–12. bölümler: dünyada yapılan işler
Uçuş, kuş, Ela, kamera, ışık ve kart dili aynıdır; üstüne iş kartları eklendi. Yol döşeme, yanlış haritayı onarma, gezgin defterini çürütme,
akarsuyu izleme, nüfus yerleştirme, kanıtlı yerleşme, yaşamı uyarlama ve etkiyi tahmin etme. Kart seçilir, haritadaki yere dokunulur ya da
sürüklenir; “Denetle” sonrasında doğru yapı dünyada belirir, yanlışta neden ölçüyle birlikte gösterilir. İşlerin verisi `game/jobs.js`
dosyasındadır. Tam plan: `LEVEL_PLAN.md`.
