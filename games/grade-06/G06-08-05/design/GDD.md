# Gölge Atölyesi (G06-08-05) — GDD

## 1. Fantezi
Gece, eski bir ressamın atölyesindesin. Tek lamba yanıyor; havada tuhaf pirinç parçalar süzülüyor. Onları doğru duruşa getirdiğinde duvardaki gölge bir natürmort nesnesine dönüşüyor. Bulduğun her nesne masaya iniyor; oda sonunda kendi natürmortun hazır.

Oynanış kararı (sahip, 31 Ara): çekirdek oyun Shadowmatic fikriyle birebirdir (nesneyi sürükle, gölge tanıdık biçime yaklaşır, ışıklar yanar, yerine oturur). Ad, nesne, siluet, oda, resim, ses ve kod bizimdir; Shadowmatic'ten hiçbir varlık, seviye veya ekran alınmadı, uygulaması indirilmedi.

## 2. Çekirdek döngü (30 sn)
Gölgeye bak → parmağınla çevir → gölge ve beş ışık değişir → yaklaşınca nesne kayıp yerine oturur → gölge boyanıp canlanır, adı ve temel biçimi söylenir → gerçek nesne masaya iner.

## 3. Büyüme (20 seviye, dört oda havası)
| Seviye | Yeni hareket | Oda |
|---|---|---|
| 1–5 | tek eksen, iki eksen, burgu, iki ve üç parça | akşam atölyesi |
| 6–10 | lamba oynar, biçimlerle kurma, sahibini bulma | mehtaplı tavan arası |
| 11–15 | rafta ve masada simetrik üçgen, onarım, yükselti, örtü | sera |
| 16–20 | oran, taslak ve eksen, seçme, sipariş, galeri | sahne |

Asılı heykel malzemesi seviyeden seviyeye değişir: pirinç, ahşap, porselen, bakır, tel, demir.

## 4. Aşamalar ve yardım
Örnek (nesne kendiliğinden salınır, el işareti) → yardımla (7 sn takılınca ok, ipucu 2 adım) → tek başına (ışıklar; ipucu en çok 1) → yeni durum (yukarı-aşağı eksen). Tek başına ya da yeni durum ipucuyla çözülürse aynı tür görev yeni nesneyle hemen tekrar gelir. Atlama yok, süre yok.

## 5. Hata
Çevirmek keşiftir; bırakılan yanlış duruş hata sayılmaz, deneme olayı üretmez. Gölge ancak parmak kaldırılıp 1 sn tutulunca oturur. Kural görevlerinde "Bak" gerçek denemedir; yanlışta neden kodu (E_TEPE, E_ARALIK, E_DENGE, E_EKSEN, E_ORAN…) ve ölçülen çizgi gösterilir.

## 6. Doğruluk
Gölge ve eşleşme aynı geometriden gelir: heykelin köşeleri lambadan hedef siluete giden ışınların üstündedir (game/shapes.js). Eşleşme maske örtüşmesidir (0,76 ve üstü); aynı gölgeyi veren başka duruş da kabul edilir. Kompozisyon ölçütü game/rules.js judge(). Ekran pikseli okunmaz.

## 7. Görsel ve ses
Kendi 3B oda ve nesne kodumuz (dönel yüzeyler); doku ve tablolar Codex ImageGen; sesler masal-sfx (kendi tarifleri). Tek gölge veren ışık, 1536 gölge haritası. Ses kapalıyken her görev çözülür.

## 8. Yasaklar
Süre baskısı, kayıp durumu, sohbet, satın alma, reklam, kişisel veri yok. Ad yalnız ekranda.
