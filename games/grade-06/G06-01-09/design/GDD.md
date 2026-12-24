# Süpermarket (G06-01-09): kısa tasarım

## Hayal
Mahalle pazarında dolu bir meyve kasası. Manav sıradaki meyveyi kenardan atar; dört müşteri (Rıza Amca, Elif Abla, Can, Nermin Teyze) kendi nedeniyle bir ağırlık ister. Son bölüm süresiz bir akşam pazarı kuyruğu.

## 30 saniyelik döngü
Siparişi oku → kasada (12-18 meyve) eşit iki ağırlık bul → ikisini göster, birleşsin → yeni meyve eşit birine değiyorsa zincirle o da erir → istenen ağırlık doğunca teraziye koy. Sıradaki meyve görünür; nereye atılacağı zinciri belirler. Altın meyve eriyince manav kasada yer açar.

## Bilgi ana eylemi nasıl yönetir
- Birleşmeyi yalnız oyuncu başlatır ve yalnız eşit ağırlıkta olur. Zincir yalnız doğru birleşmeden sonra, yalnız değen eşit meyvede olur; ödüldür, kanıt sayılmaz.
- Cins ve boy her bölümde ağırlıktan bağımsız rastgeledir.
- Sipariş geldiğinde o ağırlıkta hazır meyve yoktur; yanlış tartıda ya da sepette müşteri başka ağırlık ister. Meyveleri tek tek denemek satış yaptırmaz (testle doğrulanır).

## Öğretim sırası
1. L1 model: basamak tablosu kartı; seçilen meyvenin tablosu tahtada.
2. L2 yardımlı: kesir, söz, 150 px yüzlük kart; tablo yalnız “İpucu” ile.
3. L3 bağımsız: ipucu yok, binde birlikler; geçmek için 4 müşterinin 3'ü ilk denemede ve en çok 3 yanlış.
4. L4 aktarım: tek meyve yetmez; birkaç meyve teraziye konur, zile basılana kadar toplam görünmez.

## Yanlışta dünya ne gösterir
| Hata | Ne olur |
|---|---|
| E_PLACE (0,3 ile 0,03) | Meyveler seker ya da terazi reddeder; iki sayının basamakları alt alta |
| E_OTHER | Aynı tablo ve sözle okunuş |
| E_PART (parçayı tartıya koymak) | “Bu daha bir parça” |
| E_SUM (sepet) | Meyveler tezgâha döner, alt alta toplama |
Yanlış tartıdan sonra müşteri başka bir ağırlık ister.

## Kaynaktan (Phaser "Fruit Merge", MIT kod) korunan ve değişen
Korunan: kasaya düşen yuvarlak meyveler, Matter fiziği, yuvarlanma ve sıkışma, birleşme patlaması, zincir. Değişen: temasla birleşme yok (bilgi şart), taşınca oyun bitmez (manav üsttekileri alır), puan yerine müşteri, kendi görselleri, sesleri, adları. Tehlike çizgisi, meyve merdiveni ve skor yok; meyve yukarıdan değil manavın elinden yandan atılır, boy ağırlık göstermez.

## Kapsam sınırı
Hedef yalnız MAT.6.1.5. MAT.6.1.7'ye yalnız değinilir (ikiye katlama ve sepet toplamı); karşılandığı iddia edilmez. Karşılaştırma (Sayı Gezgini), kesir işlemleri (Pizza), ölçme problemleri (Pastane), yüzde (İndirim Avcısı) burada yok.
