# Basketbol Koçu — Oyun tasarımı (G06-10-02)

Sürüm 0.7 (2027-01-01). Oynanabilir 20 maç bölümü ve 1 aktarım görevi (L21, hentbol). Kalan bölümlerin planı: `KALAN_LEVELLER.md`. Spor bilgisinin kaynakları: `KAYNAK.md`.

## Oyuncuya söz

"Okul takımının koçusun. Rakibe bak, karar ver, sahada ne olduğunu gör; maçı kazan."

## Dünya

Üç boyutlu okul spor salonu: tahta saha, iki pota, tribünde iki takımın taraftarları ve pankartlar, yedek kulübesi, koç. ERA mavi, Yıldızlar kırmızı forma giyer. Kamera koçun tarafından bakar ve karara giren bütün oyuncuları gösterebildiği kadar yaklaşır; turnike nişanında potaya, ayak ve hakem kararlarında oyuncuya iner.

## Maç akışı

Tek maç, tek skor. Kayıt bitmiş bölümü bitmiş tutar.

| Sıra | Bölüm | Çocuğun yaptığı |
|---|---|---|
| 1. yarı | L01 Bir pas, bir boşluk | alıcıya, koşu yerine, engelleyen rakibe dokunur |
| | L02 Baskıyı okuyup topu sür | yol noktalarını adım adım seçer |
| | L03 Gövdeni kalkan yap | her adımda topu süreceği eli seçer |
| | L04 Perde, kat, pas | perde yeri, koşu yeri, alıcı |
| | L05 Turnike: yol ve pano | giriş yolu, panoda nişan noktası |
| | L07 Pas türünü seç | rakibin kollarına bakar, göğüs / sektirme / baş üstü pası atar |
| | L08 Oyunun yönünü değiştir | üç paslık güvenli zincir |
| | L09 Serbest atış dizilişi | atışı kimin kullandığına bakıp iki arkadaşını şeritteki yerine sürükler (FIBA Diyagram 7) |
| | L10 Yardım savunmasını zamanla | topu sürer ya da arkadaşını kat ettirir (sürükleme) |
| | L12 Alan savunmasını çöz | aralığa koşu, iki kapanan rakip, dışarı pas |
| Devre arası | L18 Isın ve soğu | durakları sıraya koyar |
| 2. yarı | L06 Saha güvenliği kontrolü | riski bulur, koça söyler, söyleyecek kişiyi seçer |
| | L19 Oyuncu değişikliği | yorulanı bulur, masaya gönderir, bekletir |
| | L11 Hızlı hücum 3'e 2 | koridor, top sürme, pas anı; turnike oyunun sonunda oynanır |
| | L13 Savunmada araya gir | savunmacıyı rakibin her hareketinde yerleştirir |
| | L14 Sabit ayak | ayak, dönüş yönü, pas |
| | L15 Düdük sende | faul / temiz, kimin faulü, adil davranış |
| | L16 Ribaund ve çıkış | eşleşme, düşen top, uzun pas |
| | L17 Mola: kim neyi duymalı? | sözü duruşu uyan arkadaşa götürür |
| Son | L20 Son saniyeler | 3 mü 2 mi, atış yeri, pas, şut |
| Maçtan sonra | L21 Yeni oyun: hentbol | hentbol sahasında kale alanı dışında boş yere sürükler, savunma yer değiştirince rakipsiz arkadaşını bulup pas verir; koç göstermez |

## Skor

Başarıyla biten hücum adımı ERA sayısıdır (maç tablosu). Yıldızlar yalnız bizim hücumumuzdan önce, kendi düzeninde sayı atar; çocuğun yanlışı rakibe sayı yazmaz. Saha turu, hakemlik, mola, ısınma, değişiklik ve savunma bölümleri skoru değiştirmez. Son bölümde Yıldızlar 3 sayı öndedir: önce üçlük, sonra uzatma basketi.

## Koç gösterir, sonra çocuk yapar

Rehberli bölümlerin ilk durumunda koç başka bir dizilişte yöntemi oynatır ("Koç göstersin"); bu adımlar puanlanmaz. Tek başına oynanan ve aktarım bölümlerinde gösteri yoktur. Çocuk oyuncuyu parmağıyla sürükler, pas verir ya da sahadaki kişiye dokunur. İpucu ve yanlış açıklaması yalnız ekranda olan şeyi anar. Yalnız yanlış yapılan ya da yardım alınan adım, yeri değişmiş bir dizilişte bir kez daha sorulur; doğru yapılan adımları takım kendisi oynar.

## Yanlış ve yardım

Yanlış seçim sahada oynanır (top kapılır, rakip kapanır, şut panoda kalır, düdük çalar), koç nedenini söyler, herkes yerine döner. Süre baskısı yoktur. Hata yapılan bölüm başka dizilişle bir kez daha oynanır. İpucu rakiplerin yetişebildiği halkaları gösterir ve o bölümü "yardımlı" sayar.

## Sınırlar

Ekrandaki karar bedensel beceriyi ölçmez. Kazanım eşlemesi adaydır; beden eğitimi öğretmeni incelemesi ve gerçek cihaz (SM-X810) denemesi yapılmadı. MEB sorusu yoktur (kullanım hakkı doğrulanmadı). İsim yalnız ekranda görünür, kayda ve olaylara yazılmaz.

## Maç tablosu (skor ve saat)

Skor yalnız ekranda görülen basketlerden oluşur; saat her periyotta yalnız geriye akar ve kayıttan dönünce aynıdır (`rules.js` `BOARD`).
Yıldızlar yalnız bazı adımlarda ve çocuğun hücumundan ÖNCE sayı atar ("Yıldızlar 2 sayı attı, sıra sende"); tabela küçük bir bildirimle değişir.
ERA'nın sayısı ise görevin sonunda oynanır: top filede, takım ve tribün sevinir, tabela top fileden geçtikten sonra değişir. Bu sırada dokunuş alınmaz.
ERA önce önde gider, sonra geride kalır, 30-30 ve 33-33 beraberlik olur, maç son hücumda kazanılır.

| Adım | Bölüm | Periyot | Saat | Yıldızlar (önce) | Skor | ERA (başarınca) | Sonra |
|---|---|---|---|---|---|---|---|
| 1 | L01 | 1. YARI | 10:00 | - | 0-0 | +2 | 2-0 |
| 2 | L02 | 1. YARI | 9:15 | +3 | 2-3 | +2 | 4-3 |
| 3 | L03 | 1. YARI | 8:30 | - | 4-3 | +2 | 6-3 |
| 4 | L04 | 1. YARI | 7:45 | - | 6-3 | +2 | 8-3 |
| 5 | L04 | 1. YARI | 7:00 | +2 | 8-5 | +2 | 10-5 |
| 6 | L05 | 1. YARI | 6:15 | +3 | 10-8 | +2 | 12-8 |
| 7 | L05 | 1. YARI | 5:30 | - | 12-8 | +2 | 14-8 |
| 8 | L07 | 1. YARI | 4:45 | - | 14-8 | - | 14-8 |
| 9 | L08 | 1. YARI | 4:00 | +3 | 14-11 | +3 | 17-11 |
| 10 | L09 | 1. YARI | 3:15 | - | 17-11 | +1 | 18-11 |
| 11 | L10 | 1. YARI | 2:30 | +2 | 18-13 | +2 | 20-13 |
| 12 | L10 | 1. YARI | 1:45 | +3 | 20-16 | +2 | 22-16 |
| 13 | L12 | 1. YARI | 1:00 | +3 | 22-19 | +2 | 24-19 |
| 14 | L18 | DEVRE ARASI | 0:00 | - | 24-19 | - | 24-19 |
| 15 | L06 | DEVRE ARASI | 0:00 | - | 24-19 | - | 24-19 |
| 16 | L06 | DEVRE ARASI | 0:00 | - | 24-19 | - | 24-19 |
| 17 | L19 | 2. YARI | 10:00 | +2 | 24-21 | - | 24-21 |
| 18 | L11 | 2. YARI | 8:40 | +3 | 24-24 | +2 | 26-24 |
| 19 | L11 | 2. YARI | 7:20 | +3 | 26-27 | +2 | 28-27 |
| 20 | L13 | 2. YARI | 6:00 | - | 28-27 | - | 28-27 |
| 21 | L14 | 2. YARI | 4:40 | +3 | 28-30 | +2 | 30-30 |
| 22 | L15 | 2. YARI | 3:20 | - | 30-30 | - | 30-30 |
| 23 | L16 | 2. YARI | 2:00 | +3 | 30-33 | +3 | 33-33 |
| 24 | L17 | 2. YARI | 1:10 | - | 33-33 | - | 33-33 |
| 25 | L20 | 2. YARI | 0:40 | +3 | 33-36 | +5 | 38-36 |
| 26 | L21 | YENİ OYUN | - | - | 38-36 | - | 38-36 |

Son dakika (L20): 33-36, saat 0:40, üçlük → 36-36; saat 0:20 (ikinci hücum), ikilik → 38-36.
