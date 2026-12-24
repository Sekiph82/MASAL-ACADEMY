# Elektrik Dedektifi (G06-02-22) — kısa oyun tasarımı

Kazanım: **FB.6.6.1** (`G6-FEN-30`) "Maddelerin elektriği iletip iletmediğini deneyle gösterir." Resmî program s.138.
Kapsam dışı: direnç, ampul parlaklığını etkileyen değişkenler (G06-02-20 ve G06-02-21'in konusu).
Durum: ilk oynanabilir dilim, 4 bölüm. Seri görev içeriği yazılmadı.

## Hayal
Fenerköy'ün ışıkları sönmüş. Karasis gölgeleri köprüden meydana yürüyor. On iki yaşındaki Işıl'ın elinde fener asası, çantasında pil ve test lambası var. Gölgeyi yalnız ışık dağıtır, ışık da yalnız **kapalı bir yoldan** gelir.

## 30 saniyelik döngü
1. Gölgeler gelir. Işıl koşar, zincir vurur, atılır, döner; kabuklu gölgeyi kule ışığına çeker.
2. Fenerin ya da kulenin yolu açılır: vuruş sönükleşir, tel boyunca hiçbir yerde ışık tanesi kalmaz, yalnız kopuk yer işaretlidir.
3. Çanta açılır, dövüş durur. Parçanın iki yerine dokunulur, test lambasına bakılır, "iletir / iletmez" denir, boşluğa takılır, şalter kapanır.
4. Yol kapandıysa ışık patlar, gölgeler savrulur, dövüş güçle sürer.

## Bilgi ana eylemi nasıl yönetir
| Bilgi | Dövüşteki karşılığı |
|---|---|
| Yol iletkenle kapanır | Işıl'ın vuruşu hasar verir, Güneş ve Anka çalışır |
| Kule yolu kapanır | Kabuklu gölgenin kabuğu yalnız kule ışığıyla açılır |
| Yalıtkan ayırır | Kaçak yol açık kalır, elektrik fenerden geçer |
| Yol açık | Vuruş gölgeyi savurmaz, dalga bitmez. `advance` kurallarda yasal değildir |

Hızlı dokunmak yetmez: karanlıkta 240 saniyelik otomatik dövüşte tek gölge bile dağılmadı.

## Öğretim sırası
| Bölüm | Aşama | Öğrenci ne yapar | Yeni olan |
|---|---|---|---|
| 1 Sönen fener | Öğretilir | Önce sönük vuruşu görür, sonra bakır ile plastiği ölçer | Kapalı yol, test lambası |
| 2 Kabuklu gölgeler | Yardımlı | Kablo ve kurşun kalemin ucu ile dışını ayrı ölçer; elle tutulan dışın iletmediğini de ölçüp söyler; dalgada fener kopar, yeniden onarır | Bir eşyada iki madde |
| 3 Kaçak yol | Bağımsız | Ölçmeden önce tahmin eder, sonra karşılaştırır. Bir boşluğu kapatır, bir boşluğu açık tutar | Yalıtkanın görevi |
| 4 Büyük Karasis | Transfer | Görünüşü aynı iki kaşığı, iki siyah çubuğu ve iki suyu deneyle ayırır, üç yolu kurar | Görünüş kanıt değildir |

## Yanlışlar ve dünyanın cevabı
| Kod | Yanlış | Sahne ne gösterir | Döndüğü bölüm |
|---|---|---|---|
| E_NOTEST | Ölçmeden karar | Söz: iki yerine dokun, lambaya bak | 1 |
| E_READ | Lambayı ters okumak | Lamba ne yaptıysa o hatırlatılır, yeniden ölçülür | 1 |
| E_OPEN | Boşluğa yalıtkan | Bütün devre söner, hiçbir yerde akım yoktur; kırmızı çarpı yalnız açık yeri gösterir | 1 |
| E_PART | Kalemin tahtasını ölçüp ucunu söylemek | Hangi parçaya dokunduğu adıyla söylenir | 2 |
| E_LEAK | Ayırıcıya iletken | Işık ayırıcıdan geçip pile döner, fener yanmaz | 3 |

Saf su ayırıcıya konursa hata yazılmaz. Lamba yanmaz ama açık kaptaki suyun kolayca kirlendiği söylenir.
"Açık" sözcüğü her yerde elektrik geçmeyen, "kapalı" geçen yol demektir. İkisi ters kullanılmaz. Tahmin puanlanmaz.
Yanlış kararda ölçüm silinir. Öteki düğmeye basarak geçilemez.

## Rahatlık
Çanta ve menü açıkken dövüş durur. "Rahat" ayarında gölgeler yavaşlar, işaretler uzun kalır, Işıl beklerken kendisi yürür. Son dalgada 10 saniye dokunulmazsa iki taraf da durur ve bir hamle beklenir; ceza yoktur. Meydanın ışığı biterse yalnız dalga tekrarlanır, malzeme kararı korunur. Süre sayacı, seri, satın alma yoktur. Vuran şey ışıktır, elektrik değildir. Oyunda "Prizle asla deney yapılmaz" yazar.

## Hanamori'den ne kaldı, ne değişti
Kaynak: Hanamori, Gokay Aydogan (gokayfem), MIT.
- **Kaldı:** WebGL2 çizici, gölgelendiriciler, arazi/su/ağaç üreteci, yol üzerinde yürüyüş, dövüş kamerası, vuruş duraksaması, üç vuruşlu zincir, atılma, dönme, Güneş Vuruşu, dokuz kuyruk koşusu, yer işaretleri ve karşı vuruş, reis kalkanı, kule atışları, davul düzeni.
- **Değişti:** Kahraman, düşmanlar, köy, kuleler, adlar ve öykü bizim. Tilki ruhun yerinde dokuz kuyruklu Anka uçar. Kule satın alma ve yükseltme kalktı; yerine malzeme deneyi geldi. Can yerine meydanın ışığı var. İngilizce arayüz, yazı tipleri ve tapınak öğeleri alınmadı.
