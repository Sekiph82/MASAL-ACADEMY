# Takım Menajeri (G06-01-22) — oyun tasarımı

Durum: ilk dilim (L01–L04) yapıldı. L05–L22 yalnız plan; içerikleri yazılmadı. G6/G7 bağımsız incelemesi yapılmadı.

## Kaynak ve kazanımlar

- Kaynak oyun: Mint Hoops (mintdotgg/mint-playground, MIT). Alınan yalnız atış fiziği, sepet geçişi ve çek-bırak fikri (`upstream/manifest.json`). Model, görsel, ses ve ad alınmadı.
- MAT.6.5.1 (G6-MAT-22): kategorik/kesikli nicel veriyi toplar, düzenler, özetler, veriye dayanarak karar verir.
- MAT.6.5.2 (G6-MAT-23): başkalarının veriye dayalı sonuç ve yorumlarını eleştirel tartışır.
- Kaynak kayıt: `curriculum/grade-06/outcomes/MAT.json` (TYMM 2026, s.105–110).

## Fikir

Çocuk küçük bir okul takımının menajeridir. Dört oyuncu (Diken, Sırık, Kömür, Zıpır) parmakla geriye çekip bırakılan atışlarla oynatılır. Atışlar defterdeki veriye dönüşür; farklı sayıda atış karşılaştırılabilir hâle getirilir; maçın son atışını kimin yapacağı bu veriyle seçilir. Seçilen oyuncu kayıttaki oranıyla atar: kaçırabilir. Spiker "yanlış seçtin" der; çocuk, kararın atıştan önceki veriye göre verildiğini ve tek atışın onu kanıtlamadığını ya da çürütmediğini savunur. Girerse de "her zaman sokar" iddiası aynı biçimde sınanır.

Döngü: at → kaydet → düzenle/eşitle → karşılaştır → karar ver ve savun → sahada sonucu gör → iddiayı yanıtla.

## Öğretim kuralları

- Son atışta çekiş gücü sonucu belirlemez: sonuç, seçilen oyuncunun kayıttaki oranından (tohumlu) çekilir ve top ona uyan bir yol izler. Ekranda böyle yazar.
- Süre baskısı, can, puan serisi yok.
- Yanlışta neden söylenir; seçmeli kararlarda yeni sayılarla yeniden kurulur, yanlış kayıt aynı atışı yeniden gösterir.
- Yardımlı ya da hatalı görev bağımsız sayılmaz; bağımsız bölümde en çok 1 ipucu. Rastgele oynama ustalık vermez (test edildi).
- Dönüştürülmüş sayı, çocuk kendisi kurmadan hiçbir zaman gösterilmez (L04).
- Sayfa çoğaltma "aynı düzende atsaydı" tahminidir; ekranda böyle yazar.

## Seviye planı (22 seviye)

Görev = farklı karar/iş isteyen kurgu. Yalnız sayısı değişen üretimler (tohum varyantları) ayrı görev sayılmaz.

| Seviye | Ad | Evre | MAT.6.5 bileşeni | Sahada yapılan iş | Planlanan görev | Yapılan |
|---|---|---|---|---|---:|---:|
| L01 | Antrenman defteri | model | 5.1 ç | atışı kaydet; defterden say; eşit sayıdaki iki kaydı karşılaştır | 6 | 3 |
| L02 | Eşit atış | guided | 5.1 d,e | atış at; sayfa çoğaltarak atış sayısını eşitle; dönüştürülmüş isabeti karşılaştır (oran; kesir becerisi ön koşul) | 8 | 3 |
| L03 | Seri kuleleri | guided | 5.1 d | seri say; topları taşıyıp eşitle; ortalamayı yaz; farklı seri sayılı iki oyuncuyu karşılaştır | 9 | 3 |
| L04 | Son saniye | independent | 5.1 e,f · 5.2 b | ortak atış tablosunu kur; yanlış satırı bul; oyuncu ve gerekçe seç; son atışı at; spikeri yanıtla | 8 | 2 |
| L05 | Menajerin sorusu | model | 5.1 a,b | değişkenlik içeren araştırma sorusunu seç/kur; yanıtı sahada toplanacak veriye bağla | 6 | — |
| L06 | Veri planı | guided | 5.1 c | kim, kaç atış, nereden, ne kaydedilecek; adil olmayan planı onar; deneyip gör | 6 | — |
| L07 | Kayıt türleri | guided | 5.1 ç | kategorik (atış türü) ve kesikli nicel (seri sepeti) veriyi ayrı defterlere topla ve sırala | 7 | — |
| L08 | Nokta duvarı | guided | 5.1 d | seri sonuçlarını nokta grafiğine yerleştir; grafikten seri sayısı ve sepet oku | 8 | — |
| L09 | Kök-yaprak panosu | guided | 5.1 d | antrenman puanlarını kök ve yaprağa as; anahtar yaz; sıralı okuma | 7 | — |
| L10 | Denge tahtası | guided | 5.1 d | ortalamayı denge noktası olarak bul; tam sayı olmayan ortalama | 7 | — |
| L11 | Eksik seri | independent | 5.1 d,e | hedef ortalama için gereken seriyi bul ve sahada dene (ulaşılamaz olanı ayırt et) | 8 | — |
| L12 | Ortadaki oyuncu | guided | 5.1 d | sırala, ortancayı bul (tek/çift sayıda veri) | 8 | — |
| L13 | En sık skor | guided | 5.1 d | tepe değer; birden çok tepe değer; kategorik veride tepe değer | 7 | — |
| L14 | İniş çıkış | guided | 5.1 d,e | açıklığı bul; aynı ortalamalı iki oyuncunun yayılışını karşılaştır | 8 | — |
| L15 | Hangi özet? | partial | 5.1 d | amaca göre ortalama/ortanca/tepe değer/açıklık seç; aşırı değerin etkisini atışla gör | 8 | — |
| L16 | Gösterim seçimi | partial | 5.1 d | aynı veri için nokta grafiği/kök-yaprak seç ve eksik grafiği tamamla | 7 | — |
| L17 | Takım raporu | independent | 5.1 e,f | başkana rapor: grafik + özet + sonuç + sınırlılık kartlarından kur | 8 | — |
| L18 | Yeniden planla | independent | 5.1 g | az veriyle verilen kararı değerlendir; yeni veri topla; kararı koru ya da değiştir | 7 | — |
| L19 | Basın toplantısı | partial | 5.2 a | başkasının yorumunu veriye bağlayarak temellendir | 8 | — |
| L20 | Yanıltan pano | independent | 5.2 b | eksen, seçilmiş seriler, küçük örneklem ve yanlı ölçüm hatalarını bul ve panoyu düzelt | 8 | — |
| L21 | Kabul mü, çürüt mü? | transfer | 5.2 c | karşı örnek veri göstererek iddiayı çürüt ya da kabul et | 8 | — |
| L22 | Yeni saha: koşu takımı | transfer | 5.1 · 5.2 | basket dışı bağlamda (koşu, ok, kitap okuma) yardımsız karar ve gerekçe | 8 | — |
| **Toplam** | | | | | **165 özgün** | **11** |

MEB bölümü: **15 yer ayrıldı, 0 soru yazıldı/eklendi** (`meb_pending`). İzinli ve eşlemesi doğrulanmış MEB sorusu olmadan doldurulmaz; özgün soru MEB diye etiketlenmez. Toplam bütçe 165 + 15 = 180.

## Kaç gerçekten farklı iş var

| # | İş | Bölüm | Yapıldı mı |
|---:|---|---|---|
| 1 | Parmakla atış yapıp sonucu deftere yazmak | 01–04, 07, 18 | evet |
| 2 | Seri boyunca sepetleri sayıp toplamı söylemek | 03, 07 | evet |
| 3 | Defterden isabet saymak ve eşit atışta iki oyuncuyu karşılaştırmak | 01 | evet |
| 4 | Sayfa çoğaltıp atış sayılarını eşitlemek | 02 | evet |
| 5 | Topları taşıyıp seri kulelerini eşitlemek (bütün/yarım) | 03 | evet |
| 6 | Ortalamayı yazmak; farklı seri sayılı oyuncuları karşılaştırmak | 03 | evet |
| 7 | Ortak atış sayısı seçip dönüşüm tablosu kurmak | 04 | evet |
| 8 | Yardımcının yanlış satırını bulup düzeltmek | 04 | evet |
| 9 | Oyuncu seçip gerekçesini savunmak, son atışı atmak | 04 | evet |
| 10 | Kaçan/giren atıştan sonra iddiaya cevap vermek | 04 | evet |
| 11 | Araştırma sorusu kurmak | 05 | hayır |
| 12 | Veri toplama planı kurmak ve onarmak | 06, 18 | hayır |
| 13 | Kategorik veriyi sınıflayıp sıklık defteri kurmak | 07, 13 | hayır |
| 14 | Nokta grafiğine nokta yerleştirmek ve okumak | 08, 16 | hayır |
| 15 | Kök-yaprak panosu kurmak | 09, 16 | hayır |
| 16 | Denge noktasını kaydırmak | 10 | hayır |
| 17 | Hedef ortalama için eksik seriyi bulup denemek | 11 | hayır |
| 18 | Oyuncuları/skorları sıraya dizip ortancayı almak | 12 | hayır |
| 19 | En sık değeri toplamak | 13 | hayır |
| 20 | Açıklığı ölçmek, yayılışı karşılaştırmak | 14 | hayır |
| 21 | Amaca uygun özet ve gösterim seçmek | 15, 16 | hayır |
| 22 | Rapor kurmak | 17 | hayır |
| 23 | Yorumu veriyle temellendirmek | 19 | hayır |
| 24 | Yanıltan panodaki hatayı bulup onarmak | 20 | hayır |
| 25 | Karşı örnekle çürütmek ya da kabul etmek | 21 | hayır |
| 26 | Yeni bağlamda yardımsız karar ve gerekçe | 22 | hayır |

Planlanan farklı iş: 26. Yapılan: 10.

## İlk dilimin ön koşul ve sınırları

- L02 ve L04 oran/kat düşünmesi ister (kesir ön becerisi); oyun sayfa tekrarı ile somutlaştırır ama ayrı kesir öğretimi vermez.
- L01–L04 planlanan 31 görevin 11'ini içerir; her bölümün kalan görevleri yazılacak.
- MEB istasyonu için ortak `meb-oyun.js` teması, eşleme listesine bu oyun girince gerekecek (ortak dosya, bu turda dokunulmadı).

## Görsel ve ses

2.5D boyalı okul salonu; kodla çizilen pota, file ve top; Codex ImageGen ile üretilen özgün hayvan sporcular ve spiker muhabbet kuşu (`art/`). Sesler WebAudio ile kodda üretilir; dosya yok.
