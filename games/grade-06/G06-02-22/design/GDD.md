# Elektrik Dedektifi (G06-02-22) — kısa oyun tasarımı

Kazanım: **FB.6.6.1** (`G6-FEN-30`) "Maddelerin elektriği iletip iletmediğini deneyle gösterir." Resmî program s.138.
Kapsam dışı: direnç, ampul parlaklığını etkileyen değişkenler (G06-02-20 ve G06-02-21'in konusu).
Durum: 10 bölüm (2026-12-25). Öğretmen onayı ve öğrenci denemesi yok.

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

## Öğretim sırası (10 bölüm; kimlikler kalıcı, sıra oyun sırasıdır)
| Sıra | Kimlik | Bölüm | Aşama | Dedektiflik işi (cevap dünyadaki bir hareket) | Dövüşte yeni olan |
|---|---|---|---|---|---|
| 1 | L01 | Sönen fener | Öğretilir | Bakır ile yalıtkanı ölç, boşluğu kapat | Sönük vuruş, sonra ışıklı vuruş |
| 2 | L02 | Kabuklu gölgeler | Yardımlı | Kablo ve kalemin ucu ile dışını ayrı ölç | Kabuk yalnız kule ışığında açılır |
| 3 | L05 | Kararan sokak | Yardımlı | Takılı üç parçayı sök, ölç, bozanı kutuya at, yedeği tak | Yanan kule kendi sokağını süpürür; ikinci kule dövüşte bozulur |
| 4 | L03 | Kaçak yol | Bağımsız | Bir yeri kapat, bir yeri açık tut | Hızlı gölgeler |
| 5 | L06 | Yağmurlu değirmen | Yardımlı | Tuzlu su, şekerli su, yağ, kuru ve ıslak bez; yağmurda ıslanan bezi yeniden ölç | Yağmur ve reis; fener dövüşte söner |
| 6 | L07 | Güvenli asa | Bağımsız | İç yola iletken, sapı saran (yolda olmayan) kılıfa yalıtkan; iletken kılıfta lamba yanar ama asa reddedilir | Yapılan asanın rengiyle vuruş; üçüncü vuruş ışık dalgası |
| 7 | L08 | Karasis'in defteri | Bağımsız | Sözü çürüten eşyayı sayfaya tut; çürümeyene "Çürütemedim" mührü | Her çürüyen söz bir şeridin kalkanını kırar |
| 8 | L09 | Kapalı kutu | Bağımsız | Dört uçtan bağlı ikisini ölçerek bul, kule kablosunu oraya tak | İki kule nöbetleşe yanar |
| 9 | L10 | Gölge pazarı | Transfer | Üç eşyanın her biri iki yerinden: yeri seç, tahmin et, ölç; karar ölçülen parçanın adını taşır; yazı tura geçmez | Kesici gölge yolu keser |
| 10 | L04 | Büyük Karasis | Transfer | İkizleri ayır, üç yol; ipucu yok | İki reis, kabuklu, hızlı ve kesici gölgeler birlikte |

Keşfet bölümünde ve bağımsız/transfer bölümlerinde (defter ve kutu dışında) çantadaki her parça sınanmadan şalter kapanmaz: yazı tura ile ustalık alınmasın.

## Yanlışlar ve dünyanın cevabı
| Kod | Yanlış | Sahne ne gösterir | Döndüğü bölüm |
|---|---|---|---|
| E_NOTEST | Ölçmeden karar | Söz: iki yerine dokun, lambaya bak | L01 |
| E_READ | Lambayı ters okumak | Lamba ne yaptıysa o hatırlatılır, yeniden ölçülür | L01 |
| E_OPEN | Boşluğa yalıtkan | Bütün devre söner, kırmızı çarpı yalnız açık yerde | L01 |
| E_PART | Yanlış yeri ölçmek | Hangi parçaya dokunduğu adıyla söylenir | L02 |
| E_LEAK | Ayırıcıya iletken | Elektrik ayırıcıdan pile döner, fener yanmaz | L03 |
| E_FAULT | Sağlam parçayı bozuk saymak | Parça parlayıp yuvasına geri döner | L05 |
| E_WET | Kuru ile ıslağı bir tutmak | Yuvaya su damlar, damla sesi | L06 |
| E_GRIP | Tutulan yere iletken | Işıl elini geri çeker | L07 |
| E_CLAIM | Sözü çürütmeyen eşya | Sayfa mürekkeplenir, gölge güler | L08 |
| E_PAIR | Ölçmeden ya da yanmayan uçları bağlamak | Kutu tıkırdar, hiçbir yerde akım yok | L09 |

Saf su ve şekerli su ayırıcıya konabilir: test lambası ne diyorsa devre de onu söyler.
İki maddeli eşyaya (kalem, kablo, fiş, kaplı tel, saplı kaşık) bütün olarak iletken ya da yalıtkan denmez.
"Açık" sözcüğü her yerde elektrik geçmeyen, "kapalı" geçen yol demektir. İkisi ters kullanılmaz. Tahmin puanlanmaz.
Yanlış kararda ölçüm silinir. Öteki düğmeye basarak geçilemez.
"Bütün metaller iletir" sözü çürütülemez: en az üç metal ölçülür; oyun bunun kanıtı güçlendirdiğini ama kesin ispat olmadığını söyler.

## Kayıt
Kayıt kimlikle taşınır (`v: 2`). Dört bölümlük eski kayıt açılırken sıra numaraları kimliğe çevrilir; bitirilen bölümler bitmiş kalır; eski bölümleri bitmiş kalır. Bölüm atlanmaz: yalnız geçilenler, geçilmemiş ilk bölüm ve kayıtta yarım kalan bölüm oynanır. Geçilmeyen bağımsız bölümde tek ana yol, aynı bölümü yeni parçalarla hemen yeniden oynamaktır (kaç kez olursa olsun). Ayarlar ve bölüm sonunda "Bölümler" haritası vardır.

## Rahatlık
Çanta ve menü açıkken dövüş durur. "Rahat" ayarında gölgeler yavaşlar, işaretler uzun kalır, Işıl beklerken kendisi yürür. Son dalgada 10 saniye dokunulmazsa iki taraf da durur ve bir hamle beklenir; ceza yoktur. Meydanın ışığı biterse yalnız dalga tekrarlanır, malzeme kararı korunur. Süre sayacı, seri, satın alma yoktur. Vuran şey ışıktır, elektrik değildir. Oyunda "Prizle asla deney yapılmaz" yazar.

## Hanamori'den ne kaldı, ne değişti
Kaynak: Hanamori, Gokay Aydogan (gokayfem), MIT.
- **Kaldı:** WebGL2 çizici, gölgelendiriciler, arazi/su/ağaç üreteci, yol üzerinde yürüyüş, dövüş kamerası, vuruş duraksaması, üç vuruşlu zincir, atılma, dönme, Güneş Vuruşu, dokuz kuyruk koşusu, yer işaretleri ve karşı vuruş, reis kalkanı, kule atışları, davul düzeni.
- **Değişti:** Kahraman, düşmanlar, köy, kuleler, adlar ve öykü bizim. Tilki ruhun yerinde dokuz kuyruklu Anka uçar. Kule satın alma ve yükseltme kalktı; yerine malzeme deneyi geldi. Can yerine meydanın ışığı var. İngilizce arayüz, yazı tipleri ve tapınak öğeleri alınmadı.
