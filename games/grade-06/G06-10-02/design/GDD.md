# Basketbol Koçu — Oyun tasarımı (G06-10-02)

Sürüm 0.6 (2027-01-01). Oynanabilir 20 maç bölümü ve 1 aktarım görevi (L21, hentbol). Kalan bölümlerin planı: `KALAN_LEVELLER.md`. Spor bilgisinin kaynakları: `KAYNAK.md`.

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
| | L11 Hızlı hücum 3'e 2 | koridor, top sürme, pas anı, bitiriş |
| | L13 Savunmada araya gir | savunmacıyı rakibin her hareketinde yerleştirir |
| | L14 Sabit ayak | ayak, dönüş yönü, pas |
| | L15 Düdük sende | faul / temiz, kimin faulü, adil davranış |
| | L16 Ribaund ve çıkış | eşleşme, düşen top, uzun pas |
| | L17 Mola: kim neyi duymalı? | sözü duruşu uyan arkadaşa götürür |
| Son | L20 Son saniyeler | 3 mü 2 mi, atış yeri, pas, şut |
| Maçtan sonra | L21 Yeni oyun: hentbol | hentbol sahasında kale alanı dışında boş yere sürükler, pas verir, kaleciyi gösterir; koç göstermez |

## Skor

Hatasız biten her hücum oyunu 2 sayı. Yıldızlar kendi hücumlarıyla, kendi düzeninde sayı atar; çocuğun yanlışı rakibe sayı yazmaz. Saha turu, hakemlik, mola, ısınma, değişiklik ve savunma bölümleri skoru değiştirmez. Son bölümde Yıldızlar 3 sayı öndedir: önce üçlük, sonra uzatma basketi.

## Koç gösterir, sonra çocuk yapar

Rehberli bölümlerin ilk durumunda koç başka bir dizilişte yöntemi oynatır ("Koç göstersin"); bu adımlar puanlanmaz. Tek başına oynanan ve aktarım bölümlerinde gösteri yoktur. Çocuk oyuncuyu parmağıyla sürükler, pas verir ya da sahadaki kişiye dokunur. İpucu ve yanlış açıklaması yalnız ekranda olan şeyi anar. Yalnız yanlış yapılan ya da yardım alınan adım, yeri değişmiş bir dizilişte bir kez daha sorulur; doğru yapılan adımları takım kendisi oynar.

## Yanlış ve yardım

Yanlış seçim sahada oynanır (top kapılır, rakip kapanır, şut panoda kalır, düdük çalar), koç nedenini söyler, herkes yerine döner. Süre baskısı yoktur. Hata yapılan bölüm başka dizilişle bir kez daha oynanır. İpucu rakiplerin yetişebildiği halkaları gösterir ve o bölümü "yardımlı" sayar.

## Sınırlar

Ekrandaki karar bedensel beceriyi ölçmez. Kazanım eşlemesi adaydır; beden eğitimi öğretmeni incelemesi ve gerçek cihaz (SM-X810) denemesi yapılmadı. MEB sorusu yoktur (kullanım hakkı doğrulanmadı). İsim yalnız ekranda görünür, kayda ve olaylara yazılmaz.

## Maç tablosu (skor ve saat)

Skor yalnız ekranda görülen basketlerden oluşur; saat her periyotta yalnız geriye akar ve kayıttan dönünce aynıdır (`rules.js` `BOARD`).

| Adım | Bölüm | Periyot | Saat | Önce | ERA | Yıldızlar | Sonra |
|---|---|---|---|---|---|---|---|
| 1 | L01 | 1. YARI | 10:00 | 0-0 | +2 | +2 | 2-2 |
| 2 | L02 | 1. YARI | 9:15 | 2-2 | +2 | +2 | 4-4 |
| 3 | L03 | 1. YARI | 8:30 | 4-4 | +2 | +2 | 6-6 |
| 4 | L04 | 1. YARI | 7:45 | 6-6 | +2 | +2 | 8-8 |
| 5 | L04 | 1. YARI | 7:00 | 8-8 | +2 | +2 | 10-10 |
| 6 | L05 | 1. YARI | 6:15 | 10-10 | +2 | +3 | 12-13 |
| 7 | L05 | 1. YARI | 5:30 | 12-13 | +2 | +2 | 14-15 |
| 8 | L07 | 1. YARI | 4:45 | 14-15 | - | - | 14-15 |
| 9 | L08 | 1. YARI | 4:00 | 14-15 | +2 | +2 | 16-17 |
| 10 | L09 | 1. YARI | 3:15 | 16-17 | - | - | 16-17 |
| 11 | L10 | 1. YARI | 2:30 | 16-17 | +2 | +2 | 18-19 |
| 12 | L10 | 1. YARI | 1:45 | 18-19 | +2 | +2 | 20-21 |
| 13 | L12 | 1. YARI | 1:00 | 20-21 | +2 | +3 | 22-24 |
| 14 | L18 | DEVRE ARASI | 0:00 | 22-24 | - | - | 22-24 |
| 15 | L06 | DEVRE ARASI | 0:00 | 22-24 | - | - | 22-24 |
| 16 | L06 | DEVRE ARASI | 0:00 | 22-24 | - | - | 22-24 |
| 17 | L19 | 2. YARI | 10:00 | 22-24 | - | - | 22-24 |
| 18 | L11 | 2. YARI | 8:40 | 22-24 | +2 | +2 | 24-26 |
| 19 | L11 | 2. YARI | 7:20 | 24-26 | +2 | +2 | 26-28 |
| 20 | L13 | 2. YARI | 6:00 | 26-28 | - | - | 26-28 |
| 21 | L14 | 2. YARI | 4:40 | 26-28 | +2 | +2 | 28-30 |
| 22 | L15 | 2. YARI | 3:20 | 28-30 | - | - | 28-30 |
| 23 | L16 | 2. YARI | 2:00 | 28-30 | +2 | +3 | 30-33 |
| 24 | L17 | 2. YARI | 1:10 | 30-33 | - | - | 30-33 |
| 25 | L20 | 2. YARI | 0:40 | 30-33 | +5 | - | 35-33 |
| 26 | L21 | YENİ OYUN | - | 35-33 | - | - | 35-33 |

Son dakika (L20): 30-33, saat 0:40, üçlük → 33-33; saat 0:20, ikilik → 35-33.
