# Gölge Atölyesi (G06-08-05) — GDD

## 1. Fantezi
Gece, eski bir ressamın atölyesindesin. Tek lamba yanıyor; havada tuhaf pirinç parçalar süzülüyor. Onları doğru duruşa getirdiğinde duvardaki gölge bir natürmort nesnesine dönüşüyor. Bulduğun her nesne masaya iniyor; oda sonunda kendi natürmortun hazır.

Oynanış kararı (sahip, 31 Ara): çekirdek oyun Shadowmatic fikriyle birebirdir (nesneyi sürükle, gölge tanıdık biçime yaklaşır, ışıklar yanar, yerine oturur). Ad, nesne, siluet, oda, resim, ses ve kod bizimdir; Shadowmatic'ten hiçbir varlık, seviye veya ekran alınmadı, uygulaması indirilmedi.

## 2. Çekirdek döngü (30 sn)
Gölgeye bak → parmağınla çevir → gölge ve beş ışık değişir → yaklaşınca nesne kayıp yerine oturur → gölge boyanıp canlanır, adı ve temel biçimi söylenir → gerçek nesne masaya iner.

## 3. Büyüme (odalar)
| Oda | Yeni hareket | Işık / duvar / müzik |
|---|---|---|
| 1 Ressamın gecesi | tek eksen | sıcak sarı lamba, kireç sıva |
| 2 Sabah penceresi | iki eksen, serbest çevirme | soğuk gün ışığı, mavi badana |
| 3 Bakırcı köşesi | düzlemde döndürme (burgu) | turuncu mum ışığı, tuğla |
| 4 İkiz sehpalar | iki ve üç ayrı parça, çevir ve yaklaştır | iki renkli duvar |
| 5 Lamba odası | lamba oynar: büyüklük, uzama | koyu lacivert |
| 6 Sergi salonu | gerçek masa, çizim, kendi natürmortu | galeri |

## 4. Aşamalar ve yardım
Örnek (nesne kendiliğinden salınır, el işareti) → yardımla (7 sn takılınca ok, ipucu 2 adım) → tek başına (ışıklar; ipucu en çok 1) → yeni durum (yukarı-aşağı eksen). Tek başına ya da yeni durum ipucuyla çözülürse aynı tür görev yeni nesneyle hemen tekrar gelir. Atlama yok, süre yok.

## 5. Hata
Çevirmek keşiftir; bırakılan yanlış duruş hata sayılmaz, deneme olayı üretmez (parmak kayması cezalanmaz). 1. odada hata kodu yoktur. Ölçülen öğrenme: yardımsız çözüm sayısı. Kural denetleyen odalarda (üçgen, oran) "Bak" ile yapılan gerçek deneme E_EKSEN / E_TEPE / E_ARALIK / E_ORAN kodu üretir (bkz. LEVEL_PLAN).

## 6. Doğruluk
Gölge ve eşleşme aynı geometriden gelir: heykelin köşeleri lambadan hedef siluete giden ışınların üstündedir (game/shapes.js). Eşleşme, nesne ile hedefin duvardaki maskelerinin örtüşmesidir (0,80 ve üstü). Başka bir duruş da aynı gölgeyi verirse kabul edilir. Ekran pikseli okunmaz.

## 7. Görsel ve ses
Kendi 3B oda ve nesne kodumuz (dönel yüzeyler); doku ve tablolar Codex ImageGen; sesler masal-sfx (kendi tarifleri). Tek gölge veren ışık, 1536 gölge haritası. Ses kapalıyken her görev çözülür.

## 8. Yasaklar
Süre baskısı, kayıp durumu, sohbet, satın alma, reklam, kişisel veri yok. Ad yalnız ekranda.
