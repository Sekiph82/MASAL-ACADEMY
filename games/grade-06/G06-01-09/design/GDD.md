# Süpermarket (G06-01-09): kısa tasarım

## Hayal
Mahalle pazarında bir meyve tezgâhı. Meyvelerin yüzü ve ağırlık etiketi var. Müşteri bir ağırlık ister; oyuncu manavın yanında, aynı ağırlıktaki meyveleri birleştirip o ağırlığı yapar ve teraziye koyar. Manav ve dört müşteri özgün karakterdir.

## 30 saniyelik döngü
Siparişi oku → kasada eş ağırlıklı iki meyve bul (yazılışları farklı) → birine, sonra eşine dokun (ya da sürükle) → şap diye birleşir, ağırlık iki katı → istenen oldu mu teraziye koy → müşteri sevinir, yenisi gelir. Arada havadaki meyveyi eşinin üstüne bırakmak ya da kasaya saklamak.

## Bilgi ana eylemi nasıl yönetir
Birleşme temasla olmaz; iki meyveyi oyuncu gösterir ve yalnız ağırlıklar eşitse birleşir. Eşitliği görmek için basamak değerini bilmek gerekir (0,3 = 0,30 = 3/10; 0,03 değil). Rastgele bırakmak hiçbir şey birleştirmez.

## Öğretim sırası
1. L1 model: kart (basamak tablosu), seçilen meyvenin tablosu tahtada, boy ağırlığa göre.
2. L2 yardımlı: kesir, söz, yüzlük kart; tablo yalnız “İpucu” ile.
3. L3 bağımsız: boylar eşit, meyve cinsi rastgele, ipucu yok, binde birlikler.
4. L4 aktarım: tek meyve yetmez; birkaç meyve teraziye konur, zile basılana kadar toplam görünmez (“3 onda + 5 binde” = 0,305).

## Yanlışta dünya ne gösterir
| Hata | Ne olur |
|---|---|
| E_PLACE (0,3 ile 0,03) | Meyveler seker, etiketler sallanır, tahtada iki sayının basamakları alt alta; yardımlı bölümlerde başka bir örnek |
| E_OTHER | Seker, tablo ve sözle okunuş |
| E_PART (yarım parçayı tartıya koymak) | Terazi kabul etmez; “bu daha bir parça” |
| E_SUM (sepet) | Meyveler kasaya döner, tahtada alt alta toplama |
Bağımsız bölümlerde hatalı müşteriden sonra başka ağırlıklı yeni müşteri eklenir.

## Kaynaktan (Phaser "Fruit Merge", MIT kod) korunan ve değişen
Korunan: kasaya düşen yuvarlak meyveler, Matter fiziği, yuvarlanma ve sıkışma, birleşme patlaması, büyüyen meyve. Değişen: temasla birleşme yok (bilgi şart), taşınca oyun bitmez (manav üsttekileri alır), puan yerine müşteri, kendi görselleri, sesleri, adları. Danger çizgisi ve rastgele skor kaldırıldı.

## Kapsam sınırı
MAT.6.1.5 ana hedef. MAT.6.1.7’den yalnız ondalık toplama. Karşılaştırma (Sayı Gezgini), kesir işlemleri (Pizza), ölçme problemleri (Pastane), yüzde (İndirim Avcısı) burada yok.
