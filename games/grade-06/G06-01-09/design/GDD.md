# Süpermarket (G06-01-09): kısa tasarım

## Hayal
Mahalle pazarında dolu bir meyve kasası. Manav sıradaki meyveyi kenardan atar; dört müşteri (Rıza Amca, Elif Abla, Efe, Nermin Teyze) kendi nedeniyle bir ağırlık ister. Son bölüm süresiz bir akşam pazarı kuyruğu.

## 30 saniyelik döngü
Siparişi oku → eşit iki ağırlığı göster, birleşsin → yeni meyve eş ağırlığına yuvarlanıp zincirlenir → istenen ağırlığı teraziye koy. Bu döngü L1 ve L2'dedir; L3 vitrin dizme, L4 sepet toplamadır.

## Bilgi ana eylemi nasıl yönetir
- Birleşmeyi yalnız oyuncu başlatır ve yalnız eşit ağırlıkta olur. Zincir her eş ağırlıkla kurulur ve sipariş ağırlığı doğunca durur; ödüldür, kanıt sayılmaz. “a + b = ?” sorulurken toplam hiçbir yerde görünmez.
- Cins ve boy her bölümde ağırlıktan bağımsız rastgeledir.
- Sipariş geldiğinde o ağırlıkta hazır meyve yoktur; yanlış tartıda ya da sepette müşteri başka ağırlık ister. Meyveleri tek tek denemek satış yaptırmaz (testle doğrulanır).

## Tur 4 tasarım notu (daha basit, daha oyun)
- Tek kural: “Aynı ağırlıktaki iki meyve birleşir.” İşaret yok; yeni meyve eş ağırlığına kendiliğinden yuvarlanır (zincir).
- Her siparişte kasa baştan dizilir: biri siparişi kuran üç aile (çeyrek, çeyrek, yarım) ve karışık meyveler. Atılan meyve aynı havuzdan gelir; dolu kasa (18) atışı geri çevirir.
- L3: meyveler kasanın üstündeki beş basamağa çıkar. L4: meyveler tartı tepsisine çıkar; toplamı öğrenci çarklara yazmadan terazi göstermez ve zil çalınmaz.
- Sipariş değişince eski sayı tablosu kalkar, neden geçmiş zamanla bir cümleyle söylenir.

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
Hedef yalnız MAT.6.1.5. MAT.6.1.7'ye yalnız değinilir (ikiye katlama ve sepet toplamı); karşılandığı iddia edilmez. Ondalıkları toplamak MAT.6.1.7’ye aittir; bu oyun onu ölçtüğünü ya da karşıladığını iddia etmez. 3. bölümdeki vitrin sıralaması yalnız basamak değerlerini okutmak içindir; karşılaştırma kazanımı (Sayı Gezgini), kesir işlemleri (Pizza), ölçme problemleri (Pastane), yüzde (İndirim Avcısı) burada yok.

## Tur 5 tasarım notu (beşinci incelemeden sonra)

- **Basamak devri.** On sepet eklendi; çözüm iki meyvedir ve en az bir basamak 10’u geçer (0,06 + 0,04 = 0,10). Akşam pazarının 2. ve 4. sepeti bunlardan seçilir; her kasada tek çözüm vardır.
  Kapsam notu: MAT.6.1.5 “Ondalık gösterimdeki basamak değerlerini onluk, yüzlük, binlik kesirlerle ilişkilendirerek açıklar.” On yüzde birliğin bir onda birlik etmesi bu ilişkinin içindedir; devirli toplama ise araçtır ve MAT.6.1.7’ye yaklaşır. Kazanım kanıtı sayılıp sayılmayacağı öğretmen incelemesine bırakıldı.
- **Sondan başa düşünme.** İlk müşteriden sonra manav “X lazım, hangi iki eş meyve X yapar?” diye sesli düşünür; 2. bölümde yalnız ilk müşteride ve ipucundan sonra, kısa biçimde.
- **İki bölüm farklı.** 2. bölümde aileler u, u, 2u, 4u basamaklıdır: üç birleşmelik zincir kurulabilir ve pazara fener asılır. Zincir ağırlıkla yürür; atış yeri zinciri değiştirmez.
- **Toplam sorusu.** İki birleşmede bir, üç etiketli seçmeli soru çıkar (en çok 8 sn; başka yere dokununca kapanır, puanı etkilemez). Sipariş ağırlığı doğunca sorulmaz, balon boşalmaz.
- **Tepsi** beş meyve alır. **1. bölümde** aynı yazılışlı iki meyve bulunmaz.

## Tur 6 tasarım notu (altıncı incelemeden sonra)

- **Basamak bozma görünür.** Tepside toplam doğru yazılınca (yanlış yazılınca açıklama olarak) ve doğru sepetten sonra kısaca, sipariş kartındaki yüzlük kartla “10 yüzde birlik = 1 onda birlik” gösterilir (onda ve binde için de aynı kart). Toplam yazılmadan önce gösterilmez: cevabı vermesin.
- **Kazanım kanıtı.** MAT.6.1.5 kanıtı basamak değerleri ile 10, 100, 1000 paydalı kesirlerin ilişkisinden gelir: eş ağırlık birleştirme, siparişi çarklara basamak basamak yazma, tartma ve bozma. Ondalık toplama MAT.6.1.7’ye aittir; sepet toplamı yalnız araçtır.
- **Seçmeli soru.** Yanlışlar basamak kaymasıdır; doğrunun büyüklük sırası ve yeri kuradır. Sorulmayan birleşmede bitmiş cümle yazılır.
- **1. bölümün ikinci müşterisi** 10 meyveli kasayla başlar. **Canlılık:** meyve basamağa zıplar, tepsi dengeye göre eğilir, yanlış sepet sallanıp düşer, doğrusu müşteriye uçar; azaltılmış hareket ayarında bunlar kapalıdır.
