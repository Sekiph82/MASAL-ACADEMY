# Kelime Eşleştirme: 21 bölüm, 185 görev

Neden: 5 salon ve 40 cümle vardı; oyuncu oyunun bittiğini anlamadan aynı salonları yineledi (sahip, 2026-12-25). Hedef `docs/level-plans/GAME_LEVELS.json` kaydı: 165 özgün görev + MEB soruları. Çıktı yalnız G6-TR-67 (T.O.6.20, anlam ilişkileri).

## Değişmezler
- Labirent, Kıtır, yıldız sayacı, duran zaman, lekeler (düşman, sözcük taşımaz, yalnız kazanılınca kurur), dört dost (sözcük taşır). Cevap yürüyüştür; şık ekranı yok (19–21 dışında).
- Eski kimlikler L01–L05 anlamını korur; yeni salonlar L06–L21 alır. Sıra ayrı alandadır, kayıt kimlikle tutulur. Eski kayıtlar açılmaya devam eder.
- Bir ziyarette 3–6 görev, 2–5 dakika. Havuzun kalanı yeniden gelişte gelir: görülmeyen önce. Bir oyunda aynı cümle, havuz bitmeden ikinci kez gelmez.
- Bilen çocuk atlayabilir: her bölüm grubunun başında kısa ön deneme (ilk denemede 3/3 ise grup geçilir).

## Salonlar
| Sıra | Kimlik | Salon ve iş | Aşama | Görev |
|---|---|---|---|---|
| 1 | L01 | Okuma masası: eş anlamlıyı ye | model | 5 |
| 2 | L02 | Uyanan lekeler: eş anlamlıyı ye, lekeden kaç | guided | 9 |
| 3 | L06 | Yanlış yama: iki yamalı cümleden anlamı değişeni bul, yamayı söküp doğrusunu taşı | diagnostic | 6 |
| 4 | L07 | Çift avı: tabela yok; bir sözcüğü ağzına al, eşinin yanına götür | independent | 11 |
| 5 | L03 | Zıtlık feneri: zıt anlamlıyı taşıyan dostu yakala | model | 5 |
| 6 | L08 | Dost treni: art arda üç tabelanın zıddını taşıyan dostları sırayla trene kat | guided | 9 |
| 7 | L09 | Üç kapı: ağzındaki çifti "eş", "zıt" ya da "yalnız ilgili" kapısından geçir | diagnostic | 6 |
| 8 | L04 | Gece nöbeti: eş ve zıt karışık, yardım yok | independent | 11 |
| 9 | L10 | İkiz cümleler: aynı sözcüğün iki cümlesi iki masada; sözcüğü doğru masaya götür | model | 5 |
| 10 | L05 | İki anlamlı kapı | guided | 9 |
| 11 | L11 | Şaşkın Baykuş: Baykuş öbür anlamın sözcüğünü takmış; yanlışını bul ve düzelt | diagnostic | 6 |
| 12 | L12 | Karanlık raflar: sözcükler yalnız lamba yakınında okunur | independent | 11 |
| 13 | L13 | Yırtık sayfa: 3–4 cümlelik metnin boşluğuna uyanı bul | model | 5 |
| 14 | L14 | Yazarın defteri: metinde yinelenen sözcüğün yerine geçeni bul | guided | 9 |
| 15 | L15 | Düzeltme gecesi: metnin anlamını bozan sözcüğü bul, yerine doğrusunu getir | diagnostic | 6 |
| 16 | L16 | Mektup yolu: metni oku; üç sözcüğün karşılığını topla, sırayı kendin seç | independent | 11 |
| 17 | L17 | Büyük Hokka: final kovalaması; her doğru çift Hokka'yı küçültür, bütün işler karışık | independent | 11 |
| 18 | L18 | Onarım atölyesi: çocuğun kendi yanlışlarından seçilen görevler | diagnostic | 6 |
| 19 | L19 | Gündüz masası: labirent yok, düz sınav sayfası, yeni metinler | transfer | 12 |
| 20 | L20 | Bir hafta sonra: görülmemiş maddelerle kalıcılık (3 gün geçmeden önerilmez, kilitlemez) | transfer | 12 |
| 21 | L21 | MEB masası: 20 resmî soru (`meb.json`). Soru MEB'in sayfasında açılır, cevap oyunda işaretlenir; konu konu sonuç ve eksik salona dönüş. Metin kopyalanmaz, oyunu kilitlemez | assessment | 20 |

165 özgün + 20 resmî soru. En az altı farklı labirent haritası; art arda iki salon aynı haritayı kullanmaz.

## Oyun bitti mi?
Salon haritası her salonu "yeni / bitti / yıldızlı" ve kalan yeni cümle sayısıyla gösterir. 17'den sonra bitiş sahnesi: "Kütüphane kurtuldu!" ve üç seçenek (yıldızsız salonlar, görülmemiş cümleler, sınav masası). "Yine" düğmesi artık baştan başlatır gibi görünmez.

## Kabul
Her görevde: cümle/metin, hedef, doğru, zıt/eş, yakın, varsa öbür anlam, kısa açıklama, hata kodu. İkinci doğru olmamalı. Yalnız sözcüğü değişen kopya sayılmaz. Erken inceleme: 3, 4, 7 ve 14. salon ilk dilim.
