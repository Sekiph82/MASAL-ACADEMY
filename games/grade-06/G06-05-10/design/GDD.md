# Coğrafya Kâşifi — Oyun tasarımı (ilk dilim)

Çıktı: SB.6.2.2 (yalnız yer şekilleri ve insan yaşamı). İklim tipleri G06-05-09'un, kıta ve konum G06-05-08'in işidir.
Süre: 5–8 dakika hedeflenir (ajan tahmini, öğrenciyle ölçülmedi).

## Hayal
Kâşif Ela, genç Anka kuşu Alaz'ın sırtında uçar. Ellerindeki harita bomboştur. Halk bir şey ister; Ela uygun yeri havadan
tanıyıp Alaz'ı oraya indirir. Her doğru inişte o yer canlanır: vadide yol, platoda sürü, ovada şehir, deltada pirinç, koyda tekneler.

## 30 saniyelik döngü
1. İstek gelir. Yerin adını söylemez, gerekeni söyler.
2. Oyuncu haritadan bir ışığa dokunur ya da gökyüzünü sürükleyerek serbest uçar.
3. Aşağıya bakar; yükselti, eğim ve altındaki arazinin kesitini okur.
4. Uygunsa konar, değilse başka ışığa uçar.
5. Yer canlanır ya da parlayan kesit neden uymadığını gösterir.

## Bilgi ana hareketi nasıl yönetir
Hareket "nereye konacağım?" kararıdır. Işıkların hepsi aynı görünür; ayırt eden tek şey arazidir. Yükselti, eğim ve su
`land.js` işlevinden ölçülür; kural, görüntü ve test aynı sayıyı kullanır.

## Öğretimden aktarmaya
| Bölüm | Aşama | İstek | Destek |
|---|---|---|---|
| 1 Dağların arasındaki yol | öğretim | 1 (vadi) | Yükselti, eğim ve vadi gösterilir; 3 ipucu |
| 2 İki düzlük | rehberli | 2 (plato, ova) | Kesit karşılaştırması; 3 ipucuya kadar |
| 3 Kıyı ve yamaç | bağımsız | 3 (delta, yamaç ya da dağ, koy) | 1 ipucu; ipucu bağımsız başarı saymaz |
| 4 Kuzey kıyısı | aktarma | 3 | Dağları kıyıya paralel yeni bölge; yer adı gösterilmez |

Ustalık: en az iki istek ilk denemede ve ipucusuz, toplamın en az üçte ikisi. Yanlışta sıraya farklı bir istek eklenir.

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
