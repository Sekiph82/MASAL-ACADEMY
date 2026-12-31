# Gölge Atölyesi (G06-08-05) — GDD

## 1. Fantezi
Gece, eski bir ressamın atölyesindesin. Tek lamba yanıyor; havada tuhaf pirinç parçalar süzülüyor. Onları doğru duruşa getirdiğinde duvardaki gölge bir natürmort nesnesine dönüşüyor. Gölgeleri duvarda simetrik üçgen olacak biçimde sen yerleştiriyorsun; bulunan gölge resmi galeri çerçevesine asılıyor. Parçalar hiçbir seviyede masaya ya da rafa dizilmez (sahip kararı 31 Ara).

Oynanış kararı (sahip, 31 Ara): çekirdek oyun Shadowmatic fikriyle birebirdir (nesneyi sürükle, gölge tanıdık biçime yaklaşır, ışıklar yanar, yerine oturur). Ad, nesne, siluet, oda, resim, ses ve kod bizimdir; Shadowmatic'ten hiçbir varlık, seviye veya ekran alınmadı, uygulaması indirilmedi.

## 2. Çekirdek döngü (30 sn)
Gölgeye bak → parmağınla çevir → gölge ve beş ışık değişir → yaklaşınca parça yerine oturur → duvardaki gerçek gölge renklenir ve kıpırdar, adı söylenir → gölge resmi galeriye asılır.

## 3. Büyüme (20 seviye, dört oda havası)
| Seviye | Bulmaca | Oda |
|---|---|---|
| 1–3 | tek eksen; iki eksen; burma ve aynı parçanın iki okuması (kâse / çan) | akşam atölyesi |
| 4–5 | yakın-uzak iki parça; üç gölgeden üçgen | akşam atölyesi |
| 6–7 | lamba uzaklığı; lamba yönü (zenginleştirme) | tavan arası |
| 8–10 | temel biçim gölgeleri; iki parçadan tek gölge; iki parça tek lamba | tavan arası |
| 11–15 | bağlı parçalar; üçgen kurma; kayan parçayı onarma; alçak gölgeyi yükseltme; tepeyi seçme | sera |
| 16–20 | oran (lambaya yaklaştır/uzaklaştır); simetri ekseni; eş parçayı seçme; sıralı natürmort; kendi resmin | sahne |

Asılı heykel malzemesi seviyeden seviyeye değişir: pirinç, ahşap, porselen, bakır, tel, demir.

## 4. Aşamalar ve yardım
Örnek (nesne kendiliğinden salınır, el işareti) → yardımla (takılınca ok, ipucu 2 adım) → tek başına (ışıklar; ipucu en çok 1) → yeni durum. İpucu tek bir adımın yönünü gösterir; o adım yapılınca ok kaybolur. Tek başına görev ipucuyla çözülürse aynı görev yeni parçayla bir kez daha gelir. Süre yok.

## 5. Hata
Çevirmek ve taşımak keşiftir; bırakılan yanlış duruş hata sayılmaz. Parça parmağın bıraktığı yerde kalır (adıma yuvarlanmaz). Gölge ancak parmak kaldırılıp 1 sn tutulunca oturur. Kural görevlerinde "Bak" gerçek denemedir; yanlışta neden kodu (E_TEPE, E_ARALIK, E_DENGE, E_TABAN, E_EKSEN, E_ORAN…) ve ölçülen çizgi gösterilir. Üçgen kendi içinde ölçülür: tepe iki yanın ortasında, yanlar aynı hizada; duvardaki yeri serbesttir.

## Gerçek hayat bağı ve sınır
Oyun sonunda tek cümle: aynı simetrik üçgen kâğıtta gerçek nesneleri çizerken de kullanılır. Çizimin kendisi (kalemle nesne resmi) oyunda yapılmaz; okulda uygulanır. Oyun yalnız yerleştirme, denge, oran ve biçim okuma bölümünü çalıştırır.

## 6. Doğruluk
Gölge ve eşleşme aynı geometriden gelir: heykelin köşeleri lambadan hedef siluete giden ışınların üstündedir (game/shapes.js). Taşıma ve büyütme her köşeyi derinliğiyle orantılı kaydırır, gölge parçalanmaz (birim testi). Eşleşme maske örtüşmesidir (0,76 ve üstü); aynı gölgeyi veren başka duruş da kabul edilir. Kompozisyon ölçütü game/rules.js judge(). Ekran pikseli okunmaz.

## 7. Görsel ve ses
Kendi 3B oda ve nesne kodumuz (dönel yüzeyler); doku ve tablolar Codex ImageGen; sesler masal-sfx (kendi tarifleri). Tek gölge veren ışık, 1536 gölge haritası. Ses kapalıyken her görev çözülür.

## 8. Yasaklar
Süre baskısı, kayıp durumu, sohbet, satın alma, reklam, kişisel veri yok. Ad yalnız ekranda.
