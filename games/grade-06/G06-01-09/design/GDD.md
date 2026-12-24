# Süpermarket (G06-01-09): kısa tasarım

## Hayal
Mahalle pazarında dolu bir meyve kasası. Manav sıradaki meyveyi kenardan atar; dört müşteri (Rıza Amca, Elif Abla, Efe, Nermin Teyze) kendi nedeniyle bir ağırlık ister. Son bölüm süresiz bir akşam pazarı kuyruğu.

## 30 saniyelik döngü
Siparişi oku → eşit iki ağırlığı göster, birleşsin → yeni meyve aynı işaretli eşiyle zincirlenir → istenen ağırlığı teraziye koy. Bu döngü L1 ve L2'dedir; L3 vitrin dizme, L4 sepet toplamadır.

## Bilgi ana eylemi nasıl yönetir
- Birleşmeyi yalnız oyuncu başlatır ve yalnız eşit ağırlıkta olur. Zincir yalnız aynı işaretli eşle kurulur (yer ve değme rol oynamaz); ödüldür, kanıt sayılmaz. “a + b = ?” sorulurken toplam hiçbir yerde görünmez.
- Cins ve boy her bölümde ağırlıktan bağımsız rastgeledir.
- Sipariş geldiğinde o ağırlıkta hazır meyve yoktur; yanlış tartıda ya da sepette müşteri başka ağırlık ister. Meyveleri tek tek denemek satış yaptırmaz (testle doğrulanır).

## Tur 3 tasarım notu (yerleşim cevabı vermesin, iş öğrencide olsun)
Her bölümde oyuncunun yaptığı iş farklıdır; her biri tek cümleyle anlatılır.
1. L1 Tezgâh: eşleri birleştir, zinciri kur, tart (model).
2. L2 Terazi ayarı: sipariş kesir, sözle ya da yüzlük kartla gelir; teraziyi basamak çarklarıyla (tam, onda, yüzde, binde) sen kurarsın, sonra meyveyi yapıp tartarsın.
3. L3 Vitrin: beş meyveyi istenen yönde ağırlığa göre dizersin (karşılaştırma).
4. L4 Akşam pazarı: sepeti birkaç meyveyle tamamlarsın (toplama).
Zincir yerleşimle değil işaretle kurulur: kasada üç işaretli çift vardır (yarım + çeyrek), yalnız biri istenen ağırlığa çıkar; meyveler her kasada rastgele yerdedir. Yanlış birleştirme üç olunca manav kasayı yeniden dizer, müşteri başka ağırlık ister. Süre yoktur.

## Öğretim sırası
1. L1 model: basamak tablosu kartı; seçilen meyvenin tablosu tahtada.
2. L2 terazi ayarı: kesir, söz, yüzlük kart; öğrenci siparişi basamak çarklarına kurar; tablo yalnız “İpucu” ile.
3. L3 vitrin: beş meyveyi hafiften ağıra ya da ağırdan hafife dizme; ipucu yok; 4 dizinin 3'ü ilk denemede ve en çok 2 yanlış.
4. L4 aktarım: birkaç meyve teraziye konur, zile basılana kadar toplam görünmez.

## Yanlışta dünya ne gösterir
| Hata | Ne olur |
|---|---|
| E_PLACE (0,3 ile 0,03) | Meyveler seker ya da terazi reddeder; iki sayının basamakları alt alta |
| E_OTHER | Aynı tablo ve sözle okunuş |
| E_PART (parçayı tartıya koymak) | “Bu daha bir parça” |
| E_ORDER (vitrin sırası) | Dizilen sıra basamak tablosuna döker; yeni dizi gelir |
| E_SUM (sepet) | Meyveler tezgâha döner, alt alta toplama |
Yanlış tartıdan sonra müşteri başka bir ağırlık ister.

## Kaynaktan (Phaser "Fruit Merge", MIT kod) korunan ve değişen
Korunan: kasaya düşen yuvarlak meyveler, Matter fiziği, yuvarlanma ve sıkışma, birleşme patlaması, zincir. Değişen: temasla birleşme yok (bilgi şart), taşınca oyun bitmez (manav üsttekileri alır), puan yerine müşteri, kendi görselleri, sesleri, adları. Tehlike çizgisi, meyve merdiveni ve skor yok; meyve yukarıdan değil manavın elinden yandan atılır, boy ağırlık göstermez.

## Kapsam sınırı
Hedef yalnız MAT.6.1.5. MAT.6.1.7'ye yalnız değinilir (ikiye katlama ve sepet toplamı); karşılandığı iddia edilmez. Karşılaştırma (Sayı Gezgini), kesir işlemleri (Pizza), ölçme problemleri (Pastane), yüzde (İndirim Avcısı) burada yok.
