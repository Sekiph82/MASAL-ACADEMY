# Kelime Eşleştirme — tasarım v0.1 (2026-12-24)

**Durum:** ilk oynanabilir dilim (5 bölüm, yaklaşık 7 dakika), `in_development`. Öğretmen incelemesi, gerçek SM-X810 ve öğrenci denemesi yapılmadı.
**Çıktı:** T.O.6.20 (program s.91): "Okuduğundan yola çıkarak söz varlığını (deyim, atasözü, anlam ilişkileri) geliştirir." Bu oyun yalnız eş ve zıt anlam ilişkisini işler.

## Düş
Gece, eski büyük kütüphane. Mürekkep hokkası devrildi; dört canlı leke raflara dağıldı, sözcükler koridorlara düştü. Sen gözlüklü kitap kurdu **Kıtır**'sın. Anlamı uyanı yedikçe uzarsın ve kütüphane aydınlanır.

## 30 saniyelik döngü
1. Tabeladaki sözcüğü ve cümlesini oku (hedef: **zengin**, "Zengin tüccar köye okul yaptırdı.").
2. Rotayı seç: anlamı uyan sözcük nerede, lekeler nerede? Yolda ışık kırıntılarını topla.
3. Sözcüğün önünde dünya durur; sözcük tabeladaki boşluğa uçar ve Kıtır onu ağzında tutar. Cümleyi onunla oku. Uyuyorsa ısır (sözcüğe dokun ya da aynı yöne bas), uymuyorsa bedavaya kenara it. Varmak hiçbir zaman ısırmaz.
4. Doğruysa Kıtır uzar ve hızlanır, mürekkep birkaç saniye kurur. Tabela değişir.
5. Yeşil fenerde kural tersine döner: lekeler şaşırır, her biri bir sözcük taşır; sen zıt anlamlıyı kovalarsın.

## Bilgi ana eylemi nasıl yönetir
Hedef sözcük rotayı belirler: altı sözcükten yalnız biri yenir, ötekiler yolu kapatır. Fener açıkken dört lekeden yalnız biri yakalanır. Soru kutusu, şık ya da "doğru mu?" ekranı yok; cevap yürüyüştür.

## Zaman
**Kıtır durunca zaman da durur** (lekeler, birikintiler, her şey). Yavaş okuyan hiçbir şey kaybetmez. Fenerin süresi yoktur. Kaynaktaki bitmeyen yürüyüş ve süreli güç bu yüzden değişti.

## Öğretim akışı
| Bölüm | Aşama | Ne olur | Destek |
|---|---|---|---|
| 1 Okuma masası | model | üç örnek (ufak, büyük, sevimli), sonra 2 sözcük, leke yok | önündeki sözcük tabeladaki cümlede yerine konur |
| 2 Uyanan lekeler | guided | 3 eş anlam, 2 leke | aynı destek |
| 3 Zıtlık feneri | partial | fener ve zıt anlam, 3 leke | cümlede deneme yalnız eş anlamda |
| 4 Gece nöbeti | independent | 2 eş + 2 zıt, 4 leke | yok; ilk denemede 3/4 gerekir |
| 5 İki anlamlı kapı | transfer | aynı sözcük iki cümlede iki anlamda (ağır sandık → hafif, ağır adım → yavaş) | yok; öbür anlamın sözcüğü tuzaktır |

Yanlıştan sonra aynı türden, sorulmamış bir görev eklenir. Üçüncü gelişte yol açılır ama yıldız verilmez.

## Yanlışlar ve dünyanın gösterdiği
| Kod | Yanlış | Dünya | Söz |
|---|---|---|---|
| E_OPPOSITE | eş ararken zıddı ısırdı | Kıtır yutamaz, gözlüğü kayar; levha söner, yol açılır | sözcük cümlede denenir: "Anlam tersine döndü." |
| E_SAME | zıt ararken eşi yakaladı | leke elinden kayar | "Anlam aynı kaldı." |
| E_NEAR | ilgili sözcük (zengin → cömert) | yutamaz | kısa anlam: "elindekini paylaşan" |
| E_OTHER | ilgisiz sözcük | yutamaz | kısa anlam |
| E_SENSE | sözcüğün öbür anlamına baktı | yutamaz | bu cümlede neyi anlattığı |
| (yakalanma) | bilgi yanlışı değil | mürekkep sıçrar, Kıtır masaya döner | ilerleme silinmez, lekeler yavaşlar |

Doğru cevap açıklamada söylenmez.

## Dört leke (mürekkep huyları)
Damla damlatır: birikintisi Kıtır'ı yavaşlatır. Leke birikinti olup bekler, düz koridorda görürse sıçrar. Kıvrık Kıtır'ın ayak izini sürer. Pıtır sözcükten sözcüğe dolaşıp nöbet tutar. Fenerde kaçmazlar; raflarda süzülüp sözcük taşırlar. Dokunarak gidişte Kıtır uyanık lekelerden sakınır; yol kapalıysa güvenli köşede durur. Aynı sözcükte iki yakalanmadan sonra lekeler uzakta ve geç uyanır, dördüncüde sözcük bitene kadar uyur.

## Yıldız, sürpriz ve arkadaş
24 yıldız lambayı doldurur: mürekkep bir süre kurur (cevaba dokunmaz). Art arda iki doğru: raflar ışır, gizli raf açılır (yalnız yol ekler). Üç doğru: Baykuş kanat çırpar, lekeler hokkaya döner. Baykuş labirentte durur ve dokununca ipucu verir.

## Kaynaktan kalan ve değişen
Kaynak: phaserjs/examples "Pacman" (kod MIT). Kalan: karo merkezinde yumuşak dönüş, dönüşü önceden saklama, anında geri dönüş, yoldaki her şeyi toplama, fenerle kovalayanın değişmesi. Örneğin takip hedefleri, dağılma/kovalama dalgaları, kaçan korkmuş düşman ve eve dönen gözler kaldırıldı.
Değişen: ad, dünya, karakterler, renkler, üç özgün labirent, ses, sözcükler; durunca duran zaman; dokunarak gitme; can ve puan yok; güç süreli değil; Kıtır yedikçe uzar.
Alınmayan: örneğin hiçbir görseli, sesi, yazı tipi, atlası, haritası.

## Yön vermeye göre geliştirme
Verilen "sözcükte durma" fikri bütün oyuna yayıldı: her duruşta zaman durur. Böylece tek kural hem okumayı hem yavaş refleksi korur ve çocuk bunu kaçış planı yapmak için de kullanır.

## Kumanda
Parmak kaydırma (raflar üstünde her yer), dört büyük ok + ortada Dur/Isır/Yakala, ya da sözcüğe veya yola dokunma (Kıtır yürür). Yürüyüş: Sakin (varsayılan) / Canlı.

## Bu dilimde olmayan
Yöntemi kendi sözüyle açıklama, sınav bölümü, izinli MEB soruları, 150+ görev, öğretmen onayı.
