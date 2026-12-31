# Gölge Atölyesi (G06-08-05) — GDD

## 1. Fantezi
Gece, eski bir ressamın atölyesindesin. Tek lamba yanıyor; havada tuhaf pirinç parçalar süzülüyor. Onları doğru duruşa getirdiğinde duvardaki gölge bir natürmort nesnesine dönüşüyor. Gölgeleri duvarda simetrik üçgen olacak biçimde sen yerleştiriyorsun; bulunan gölge resmi galeri çerçevesine asılıyor. Parçalar hiçbir seviyede masaya ya da rafa dizilmez (sahip kararı 31 Ara).

Oynanış kararı (sahip, 31 Ara): çekirdek oyun Shadowmatic fikriyle birebirdir (nesneyi sürükle, gölge tanıdık biçime yaklaşır, ışıklar yanar, yerine oturur). Ad, nesne, siluet, oda, resim, ses ve kod bizimdir; Shadowmatic'ten hiçbir varlık, seviye veya ekran alınmadı, uygulaması indirilmedi.

## 2. Çekirdek döngü (30 sn)
Gölgeye bak → parmağınla çevir, iki parmakla burk ya da büyüt → gölge ve beş ışık değişir → yaklaşınca parça yerine oturur → duvardaki gerçek gölge renklenir ve kıpırdar, adı söylenir → gölge resmi galeriye asılır.

## 3. Büyüme (20 seviye, 20 ayrı fikir)
| Seviye | Fikir | Oda |
|---|---|---|
| 1–5 | duruşu bul; bir parça iki okuma; hangi parça bu gölgeyi verir; lambaya yaklaşan büyür (iki parmak); simetrik üçgen | akşam atölyesi |
| 6–10 | lamba uzaklığı; lamba yönü; üç yeni gölgeyle yardımsız simetrik üçgen; boşluk (negatif alan); örtme | tavan arası |
| 11–15 | yürüyen gölgeyi yakalama; ritim; iki lamba, aynı parçadan iki resim; duvardaki yarım resmi gölgeyle tamamlama; önde-arkada | sera |
| 16–20 | eskizdeki oran; ayna ve eksen; öteki yarı; küçük taslağı büyütme; kendi resmin | sahne |

Seçilecek parçalar sağda, gölge verecekleri yöne dönük asılı durur (dış çizgi karşılaştırılır; sıra tohuma göre karışır, hiçbiri seçili başlamaz; yanlış seçimde neyin farklı olduğu yazılır); çocuk parçanın kendisine dokunur, seçili olan halkalanır. Üst satırda görev n/m ve çok parçada tanınan gölge sayısı yazar. Üst üste binen gölgelerde arkadaki önce, öndeki en son boyanır (duvar ve galeri).

Asılı heykel malzemesi seviyeden seviyeye değişir. Bulununca parçalar saydamlaşır, gölgenin tamamı görünür.

## 4. Aşamalar ve yardım
Örnek (nesne kendiliğinden salınır, el işareti) → yardımla (takılınca ok) → tek başına (ışıklar) → yeni durum. İlk ipucu nereye bakılacağını, ikincisi hamleyi (parmak hareketiyle) söyler; ok tek adımı gösterir; o adım yapılınca ok kaybolur. Tek başına görev ipucuyla çözülürse aynı görev yeni parçayla bir kez daha gelir. Süre yok.

## 5. Hata
Çevirmek ve taşımak keşiftir; bırakılan yanlış duruş hata sayılmaz. Parça parmağın bıraktığı yerde kalır (adıma yuvarlanmaz). Gölge ancak parmak kaldırılıp 1,3 sn tutulunca oturur; kımıldatmayan dokunuş sayacı sıfırlamaz. Kural görevlerinde "Bak" gerçek denemedir; yanlışta neden kodu (E_TEPE, E_ARALIK, E_DENGE, E_TABAN, E_EKSEN, E_ORAN…) ve ölçülen çizgi gösterilir. Üçgen kendi içinde ölçülür: tepe iki yanın ortasında, yanlar aynı hizada; duvardaki yeri serbesttir.

## Gerçek hayat bağı ve sınır
Oyun sonunda tek cümle: aynı simetrik üçgen kâğıtta gerçek nesneleri çizerken de kullanılır. Çizimin kendisi (kalemle nesne resmi) oyunda yapılmaz; okulda uygulanır. Oyun yalnız yerleştirme, denge, oran ve biçim okuma bölümünü çalıştırır.

## 6. Doğruluk
Gölge ve eşleşme aynı geometriden gelir: heykelin köşeleri lambadan hedef siluete giden ışınların üstündedir (game/shapes.js). Taşıma ve büyütme her köşeyi derinliğiyle orantılı kaydırır, gölge parçalanmaz (birim testi). Eşleşme maske örtüşmesidir (0,93 ve üstü, ya da 0,66 üstü ve açı farkı en çok 4°). Kompozisyon ölçütü game/rules.js judge(). Ekran pikseli okunmaz.

## 7. Görsel ve ses
Kendi 3B oda ve nesne kodumuz (dönel yüzeyler); doku ve tablolar Codex ImageGen; sesler masal-sfx (kendi tarifleri). Tek gölge veren ışık, 1536 gölge haritası. Ses kapalıyken her görev çözülür.

## 8. Yasaklar
Süre baskısı, kayıp durumu, sohbet, satın alma, reklam, kişisel veri yok. Ad yalnız ekranda.
