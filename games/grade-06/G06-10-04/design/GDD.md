# Takım Menajeri (G06-10-04) — oyun tasarımı

## Amaç ve rol
Çocuk, okul çıkışı mahalle parkında 4'e 4 maç yapan turkuaz takımda oynar. Alıştırmalarda bir hareketi öğrenir, sonra maçta kullanır.
Öğrenme sahadaki hamlenin kendisidir: hiçbir seviyede soru kartı yoktur.

Kaynak: MEB 6. sınıf Beden Eğitimi ve Spor, Hücum Oyunları (BES.6.5.1–6.5.4, curriculum/grade-06/outcomes/BES.json).
Seviye eşlemesi adaydır; öğretmen incelemesi yapılmadı. Ekrandaki başarı bedensel beceri kanıtı değildir.
Bu konu için kullanım hakkı doğrulanmış MEB sorusu yoktur; soru uydurulmaz.

## Referans ve sınır
Sahibin isteği: https://bicycle-kicks-e179jl.uat.rive.to/ oyununa birebir yakın oynanış (yan kamera, mahalle parkı, 4'e 4, dokuz alıştırma, hızlı maç, üç zorluk).
Alınan: oynanış fikri, ekran düzeni, alıştırma sırası. Alınmayan: kod, shader, resim, yazı tipi çizimi, ses, ad, logo. Sanat Codex ImageGen ile özgün üretildi; sesler oyunda WebAudio ile üretiliyor.

## Ana döngü
1. Alıştırma (süre sınırı yok, istenirse yavaş çekim): kart hareketi söyler, çocuk sahada yapar.
2. Olmazsa kart nedenini söyler, aynı durum daha çok yardımla yeniden kurulur. Atlama yoktur.
3. Turlar yardımsız çözülünce seviye biter ve "Maça çık" açılır.
4. Maç: 1:30, ilk 3 gol. Maç sonucu öğrenme sayılmaz. (10 dakikalık oyun süresi ikinci adımda eklenecek.)

## Etkileşimler
Serbest yön kolu (sol başparmak); sağda Şut, Pas, Ara pası, Havadan, Hız. Savunmada adlar değişir: Ayak uzat, Baskı, Kayarak al, Oyuncu değiştir.
Şut: basılı tut, yıldızı kolla köşeye götür, gösterge altınken bırak. Klavye: ok tuşları, S, W, A, D, boşluk.

## Takım arkadaşları ve rakipler
Topu olan takım genişliğe açılır ve pas yolu arar; savunan takımda en yakın oyuncu basar, diğerleri adamını kale tarafında tutar; kaleci topa göre yer alır ve şuta uzanır. Güç üç kademedir; en kolayında rakip yavaş düşünür ve uzakta durur.

## Öğretim ve yanlışlar
| Kod | Ne oldu | Ekranda söylenen |
|---|---|---|
| E_TOP_KACTI | top uzaklaştı / dışarı çıktı | topa yakın kal, sonra yön değiştir |
| E_KONI | top koniye çarptı | savunmacı gibi düşün, yanından geç |
| E_SUT_ERKEN | gösterge altın olmadan bırakıldı | altın olana dek tut |
| E_SUT_GEC | altın geçtikten sonra bırakıldı | altındayken bırak |
| E_SUT_KALECI | kalecinin köşesine | uzak köşeye nişan al |
| E_SUT_AUT | kaleyi bulmadı | yıldızı direklerin arasında tut |

## Karar görevleri (2, 3, 5–20)
Sayılan şey karardır: kime, nereye, ne zaman, neden. Doğru karar verilince hareketi oyun yapar; kol becerisi geçme ölçütü değildir. Süre sınırı yoktur, Yavaş çekim açıktır. İlk tur ipuçlu; yanlıştan sonra neden söylenir ve ipucu, ikinci yanlışta sahada doğru yer gösterilir. Seviye, yardımsız ve ilk seferde art arda 2 (tek düğmeli ya da az seçenekli olanlarda 3) doğru kararla biter. Her seviyeden sonra en çok 10 dakika serbest maç; çocuk istediği an çıkar.

## Kural kaynakları (7, 15, 16, 17)
IFAB Laws of the Game, theifab.com/laws/latest (2026-12-31’de okundu): Law 12 (dikkatsiz müdahale direkt serbest vuruş; kontrolsüz olan sarı, aşırı güç kırmızı), Law 8.1 (başlama vuruşunda herkes kendi yarısında; rakip en az 9,15 m), Law 15–17 (taç, kale vuruşu, korner), Law 1.10 (taşınabilir kaleler dahil sağlam sabitleme). Program: MEB Beden Eğitimi ve Spor öğretim programı (tymm.meb.gov.tr/assets/pdf/beden-egitimi-ve-spor-tegm.pdf, s. 54), BES.6.5.1–6.5.4. Oyundaki saha küçüktür; 9,15 m yerine orta daire kullanılır.

## Güvenlik ve erişilebilirlik
Süre baskısı yok (alıştırmalarda), reklam/sohbet/satın alma/seri yok, çevrimiçi oyun yok. Ad yalnız ekranda selamlamada. Ses kapatma kalıcı. Hareket azaltma tercihi yaprak ve sallanmayı kapatır. Dokunma hedefleri en az 64 px.

## ERA grafik standardı
Kullanılan: kalite profili (DPR tavanı), 2B katman için configureCanvas2D, noiseField (ağaç gölgesi dokusu), kare süresi özeti.
N/A: normal/roughness/AO, gölge haritası, clearcoat, yansıma, bloom, hacimsel sis, hareket bulanıklığı, ACES. Sahne boyalı resim kartlarından ve tek zemin düzleminden oluşur; ışık resimlerin içindedir.
