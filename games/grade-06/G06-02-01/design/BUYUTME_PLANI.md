# Uzay Kaptanı büyütme planı: 22 bölüm + MEB masası

25.12.2026. Neden: 7 bölüm ve 28 görev kimliği vardı; bir oyunda 10'u görülüyordu ve hepsi aynı dört adımdı (tahmin, alet, uçuş, kanıt).

## Dürüst sayım

İki öğrenme çıktısı bu oyuna **150–200 gerçekten farklı görev taşımıyor.** Sekiz gezegen ve beş kadar özellik var; fazlası gezegen adını değiştirmek olur.

| | Bölüm | Görev kimliği | Gerçekten farklı (tahmin) |
|---|---|---|---|
| Önceki sürüm | 7 | 28 | yaklaşık 10 |
| Bu dilimden sonra | 11 | 83 | yaklaşık 55 |
| Plan tamamlanınca | 22 | yaklaşık 160 | 105–130 (tablodaki tahminler üst sınırdır) |
| + izinli MEB masası | | +15–20 | 120–150 |

165 özgün hedefi tutmaz. Sahibin kararı gerekir: ya hedef bu oyun için yaklaşık 110–130 özgün + MEB olarak kabul edilir ya da eksik, **ayrı ve isteğe bağlı** zenginleştirmeyle (cüce gezegenler, uzay araçları, ölçekli model) doldurulur; bunlar çıktı kanıtı sayılmaz.

Bölüm sayısında da aynı dürüstlük: L05 (bağımsız), L07 (sınav) ve L22 (karma) yeni iş değil, ölçme bölümleridir.

## Dayanak

TYMM 2026–2027 Fen, s.112–114 (yerel program; kaynak kaydı `content/v9/science/solar-captain/SPEC.md`).

| Kod | Kayıt | Oyundaki anlamı |
|---|---|---|
| FB.6.1.1 a–ç | G6-FEN-1 | Özellik belirleme, ayırma, gruplama, etiketleme |
| FB.6.1.2 a–b | G6-FEN-2 | Bilimsel model önerme, yeni kanıtla yenileme |

**Zorunlu kapsama girmeyenler:** uydu sayıları, tutulmalar (FB.6.1.3–4, başka oyunlar), yörünge hızı ve çekim, gezegen sıcaklıkları, ölçekli hacim tasarımı (s.114, ileri çalışma: L14 zenginleştirme).

## Değişmezler

- Cevap dünyada bir iştir: ateş et, taşı, yerleştir, ele, geri çağır.
- Eski kimlikler L01–L07 anlamını korur; yeniler sona yazılır. Oyun sırası ayrı listedir (`order`), kayıt kimlikle açılır. Eski kayıtta ulaşılan yere kadarki yeni bölümler de açılır.
- Yeni bölümde 4 görevin en az 3'ü ilk seferde ve ipucu istemeden doğru olmalı; yoksa görülmemiş görevlerle yinelenir.
- Yardım azalır: 1. görevde açık yol gösterme, 2. görevde isteğe bağlı ipucu, 3.–4. görevde yok.
- Yanlışta neden söylenir. Halka, uydu, sıra cevabı soru cümlesinde ya da sahnede önceden görünmez.

## Bölümler

"Onarım" sütunu hatanın döndüğü bölümdür.

### Yapılmış

| Sıra | Kimlik | Ad | Dünyadaki iş | Mekanik | Görev (kimlik / farklı) | Çıktı | Tipik yanlış → onarım |
|---|---|---|---|---|---|---|---|
| 1 | L01 | İlk uçuş | Ada'nın iddiasını birlikte ölç | örnek uçuş | 1 / 1 | FEN-1 | E_METHOD → L01 |
| 2 | L02 | Sessiz duraklar | Uydusuz durakları seç | rota + radar | 3 / 1 | FEN-1 | E_MOON → L02 |
| 3 | L03 | İnce halkalar | Gizli halkaları bul | rota + tarayıcı | 3 / 1 | FEN-1 | E_RING → L03 |
| 4 | **L08** | **Kural avı** | Telsizden gelen genellemeyi bir örnekle boz ya da doğrula | tek atış, "Kural sağlam" | 16 / 16 | FEN-1 | E_RULE → L08 |
| 5 | L04 | Bozuk harita | Sırayı onar | takas + ışık saati | 3 / 2 | FEN-1/2 | E_DISTANCE → L04 |
| 6 | **L09** | **Model atölyesi** | Bozuk Güneş sistemi modelinde arızayı bul, doğru işlemle onar | 4 işlem (yer, halka, boy, çıkar) + "Model doğru" | 17 / 13 | FEN-2 | E_MODEL → L09 |
| 7 | **L10** | **İki alan** | Gezegenleri kesişen iki alana yerleştir; silinmiş alan adlarını tak | küme yerleştirme, etiketleme | 12 / 10 | FEN-1 (c, ç) | E_GROUP → L10 |
| 8 | L05 | Dönüş hattı | İki bağımsız görev | eski mekanik | 6 / 2 | FEN-1/2 | E_SURFACE → L01 |
| 9 | **L11** | **Kayıp sonda** | Bilinmeyen gezegeni sınırlı ölçümle bul | ölç, ele, geri çağır; bozuk aletler | 10 / 6 | FEN-1 (a, b) | E_CLUE → L11 |
| 10 | L06 | Bilim müzesi | Boy sırası ve gözlemevi | takas, rota | 6 / 2 | FEN-1/2 | E_SIZE → L04 |
| 11 | L07 | Bağımsız ölçüm | Düz tablo sınavı | işaretle, sütun seç | 6 / 2 | FEN-1/2 | E_METHOD → L01 |

### Planlanan (yapılmadı)

| Kimlik | Ad | Dünyadaki iş | Yeni mekanik | Farklı görev | Çıktı | Tipik yanlış → onarım | Yeniden kullanılan |
|---|---|---|---|---|---|---|---|
| L12 | Rota bilmecesi | "İki komşu dışarıda" türü ipuçlarıyla durağı bul, gemiyi oraya götür | yörüngeden yörüngeye atlama | 10 | FEN-1 | komşu karışması → L04 | model tahtası |
| L13 | Koridor modeli | Okul koridoruna gezegen panolarını aralıklarıyla as; iç dörtlü sık, dışlar seyrek | sürükle-bırak ölçek şeridi | 6 | FEN-2 | eşit aralık yanılgısı → L09 | final haritasının gerçek uzaklık görünümü |
| L14 | Meyve modeli (**zenginleştirme**) | Her gezegene boyuna uygun nesne seç | sepet eşleştirme | 5 (sayıma girmez) | — | boy–uzaklık → L06 | müze |
| L15 | Hangi model? | Bir soruya cevap verebilen modeli seç, eksik modeli tamamla | model karşılaştırma | 8 | FEN-2 | "model her şeyi gösterir" → L13 | L09 tahtası |
| L16 | Boş masa | Güneş, sekiz gezegen, kuşak ve Ay ile sıfırdan model kur | tam kurma | 6 | FEN-2 (a) | sıra/merkez → L09 | L09 tahtası |
| L17 | İki ambar | Ölçütü öğrenci seçer, bütün gezegenleri iki ambara ayırır, ambara ad verir | ölçütü seçip uygulama | 8 | FEN-1 (c, ç) | karışık ölçüt → L10 | L10 alanları |
| L18 | Yeni kanıt | Modele yeni bir ölçüm gelir; yalnız etkilenen parçayı yenile | kanıt kartı → güncelleme | 8 | FEN-2 (b) | kanıtı yok sayma → L09 | L09, sondalar |
| L19 | Göktaşı nöbeti | Cismi bulunduğu yere göre ayır: asteroit, meteor, meteorit (**öğretmen kapsam onayı gerekir**) | zaman içinde izleme | 8 | FEN-1 | adların karışması → L19 | kuşak |
| L20 | İkizler | Benzeyen iki gezegeni ayıran özelliği bul; hiçbirinin ayıramadığını söyle | çift karşılaştırma | 10 | FEN-1 (a, b) | ortak özelliği fark sanma → L11 | aletler |
| L21 | Ada'nın raporu | Ölçüm + karşılaştırma + sonuç parçalarından gerekçeyi kur | cümle kablosu | 10 | FEN-1/2 | ilgisiz gerekçe → L11 | kayıtlar |
| L22 | Görev kontrolü | Önceki işlerden yardımsız karma nöbet | karışık | yeni görev eklemez | FEN-1/2 | hatanın kendi bölümü | hepsi |

## İlk inceleme için açık sorular

- L08'de 16 kuralın bir kısmının cevabı aynı gezegene çıkıyor (ör. Mars). Ezberleme riski öğrenciyle sınanmadı.
- L11'de hedef gezegen değişince görev çok değişmiyor; gerçek çeşitlilik bozuk alet bileşiminden geliyor.
- MEB masası bu oyunun içine yapılmaz; bütün oyunlar için ortak bileşen ayrı hazırlanıyor.
