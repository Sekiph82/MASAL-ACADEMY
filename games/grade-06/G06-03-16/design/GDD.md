# Kelime Fabrikası (G06-03-16) — Oyun tasarımı

Durum: erken inceleme dilimi. Görünüm: 2.5D (2B tuval, boyalı sanat). Kazanım: DYS.DO.6.1, 6.2, 6.3, 6.5, 6.6, DYS.KY.6.2.

## Kural kaynağı
Yalnız "ipe asılı bir şey vardır, hangi bağı keseceğine sen karar verirsin, kesince sallanır ve düşer" kuralı alındı. Başka bir oyunun adı, karakteri, çizimi, bölümü, sesi ya da kodu yoktur. Fizik kendi küçük, belirlenimci benzetimimizdir (`game/sim.js`).

## Üç fikir
| Fikir | Özet | Karar |
|---|---|---|
| A. **Kesim tezgâhı** | Kelime, harf kasalarından bir zincir olarak iki ipe asılıdır. Harflerin arasındaki bağı ya da ipi kesersin. Parçalar sallanır; Anlam Makinesi parçanın ne demek olduğunu gösterir. Ek kasaları ipte bekler, ipini kestiğin kasa köke çarpıp kenetlenir. | **Seçildi** |
| B. Ek vinci | Sallanan ek kasasını doğru iskelenin üstündeyken bırakırsın. | Reddedildi: zamanlama ve nişan ister; ıskalamak dil hatası gibi görünür. |
| C. Kaydırak bandı | Kasaları rampalarla yönlendirirsin. | Reddedildi: dil kararı rampa bulmacasının arkasında kalır. |

A'nın gerekçesi: kök–ek sınırı elle tutulur bir bağdır; yanlış kesimin sonucu görünür ve kendini anlatır ("bal" çıkınca makine bal kavanozu gösterir); nişan ve hız gerekmez; her iş aynı iki elle yapılır: **kes** ve **indir**.
Kelime Eşleştirme (kart eşleme), Deyimler Ülkesi (hikâye sahnesi) ve Mini Oyun Stüdyosu (blok kodlama) ile ortak eylemi yoktur.

## Oyuncu ve dünya
"Sen fabrikanın yeni vardiya ustasısın; siparişleri yetiştirmek için kelimeleri parçalarından ayırıp yeni kelimeler kuruyorsun." Yanında kirpi ustabaşı **Çivi** vardır (özgün karakter).

## Döngü
Sipariş oku → anlamı düşün → kes ya da indir → parçalar sallanır → Anlam Makinesi resmi ve cümleyi gösterir → sıradaki sipariş.
Bölüm = bir vardiya (4 farklı iş + tekrarları, 4–8 dk). Beş vardiya = 20 iş. Süre, can, puan yarışı yoktur.

## Dokunmatik
- Bağı kesmek: harflerin arasındaki makas düğmesine dokun ya da parmağını bağın üstünden geçir.
- İpi kesmek: ipteki düğüm etiketine dokun ya da ipin üstünden geçir. İki ip de kesilince kelime bütün olarak sandığa düşer. Tek ip kesikken bağ kesilmez; "İpi bağla" ile geri alınır.
- Ek kasası indirmek: kasanın yan ipine dokun.
- Nişan almak, beklemek ya da hızlı davranmak gerekmez.

## Yardım azalışı ve tekrar
1. İlk iş: Çivi yöntemi söyler, kökün harfleri parlar.
2. Tekrar: parlama yok. "İpucu" 1: soru; 2: kök parlar.
3. Yardımsız ve hatasız çözülene kadar aynı işin yeni kelimeli tekrarı arka arkaya gelir. Aynı kelime tekrar sorulmaz. Atlama yoktur.

## Hata → dünya
| Kod | Ne olur | Açıklama |
|---|---|---|
| E_KOK_PARCALANDI | parçalar sallanır, makine duman çıkarır; parça gerçek bir kelimeyse onun resmini gösterir | Kök, kelimeyle anlamca bağlı en küçük parçadır. |
| E_EK_PARCALANDI | ek ikiye ayrılır, geri kenetlenir | Ek bir bütündür. |
| E_BOLUNMEZ | bütün kelime kesilince makine sol parçanın ilgisiz anlamını gösterir | Anlam bağı yoksa ek de yoktur. |
| E_EK_VAR | ekli kelime sandığa düşer, sandık geri iter | İçinde ek var. |
| E_ANLAM | kasa kenetlenir, makine çıkan kelimeyi gösterir, kasa geri döner | Bu ek o anlamı vermedi. |
| E_UYUM | kasa tak diye oturmaz, titreşir | Ünlü uyumu bozuldu. |

## Aşama eşlemesi
İlk iş `guided`, tekrarlar `partial`; sonraki vardiyalarda `independent` ve `transfer`. Bağımsız aşamada yardım en çok 1.

## Sanat ve ses
Codex ImageGen: fabrika arka planı, Çivi pozları, Anlam Makinesi, anlam resimleri. Harfler, ipler, makaslar ve kasalar kodla çizilir (görselde yazı yok). Sesler `masal-sfx` sentezi: ip kesme, tahta çarpma, kenetlenme, makine, doğru, tekrar dene. Ses düğmesi ve altyazı yerine her olayın görsel karşılığı vardır.

## ERA grafik standardı
2B tuval: `ERA.configureCanvas2D` (DPR tavanı) ve kare süresi ölçümü (`summarizeFrameTimes`). 3B teknikler (normal/pürüzlülük haritası, gölge haritası, ACES, bloom, yansıma, sis, hareket bulanıklığı, LOD) **N/A**: sahne 3B değil. Derinlik, boyalı arka plan ve tuvalde yumuşak gölgeyle verilir.

## MEB yeri
Her vardiya bitince ortak MEB durağı (köprü, `level_started`) açılır. Özgün işler MEB sorusu olarak etiketlenmez.

## Yasaklar
Süre baskısı, kayıp durumu, sohbet, satın alma, reklam, kişisel veri yok. Takma ad yalnız ekranda, başta ve sonda.

## Adım 2: beş vardiya, 20 ayrı iş (2026-12-31)
- Mekânlar: Ana Atölye, Boya Atölyesi, Depo, Çatı, Gece Vardiyası. Her birinde kendi arka planı, küçük canlısı (boya damlası, fare, güvercin, ateş böceği) ve Çivi'nin bir şakası.
- Eylemler: bağ kesme, iki ip kesme, tek kasa indirme, seçip “Gönder”, sırayla indirme, bozuk eki koparıp onarma, resim indirme, harfe dokunup değiştirme/koparma, ön parçaya harf takma.
- Bağımsız inceleme (56/100) sonrası: kesim iki adımdır (işaretle, sonra “Kes”); parmak kayması yanlış sayılmaz. İpucu parlaması yalnız istenen kesimi gösterir. İstenen biçim cevaptan önce ekrana yazılmaz.
- Yeniden kurulan altı iş: dilekten kelime, sökme, iki makine, yanlış tabela, aile, ses kapısı. Her yanlış eylem makinede kendi anlamını gösterir. Kalan on dört iş aynı kalıba sonraki partide geçecek.
- Vardiya sonunda Anlam Makinesi o vardiyada yapılan bütün kelimeleri listeler.
- Kök yalnız en baştaki örnekte, yanlıştan sonra ya da ikinci ipucunda parlar. Makine karar verilmeden kelimenin anlamını yazmaz.
- Vardiya 2-5 yerleşimi 1. vardiyayla aynı kuralı izler; iş listesi `LEVEL_PLAN.md`.


## Vardiya 6: ip bölümleri (2026-12-31, sahip kararı)

Kural ve his “Cut the Rope” gibidir; kod, çizim, karakter ve düzenler bizimdir. Parmakla ip kesilir; kasa ağırlığıyla sallanır ve uçar. Yutak (bakır çorba kazanı) kasa yaklaşınca ağzını açar. Üç yıldız süs ödülüdür, ilerlemeye etkisi yoktur. Baloncuk kasayı kaldırır (dokununca patlar), körük iter, yuvarlak çivi yaklaşan kasaya ip atar. Kaçan kasa hemen yeniden asılır; can, süre, puan yoktur. Klavye ve yardımcı teknoloji için her kasanın görünmez dokunuş geçirmeyen bir düğmesi vardır. ERA grafik kiti: 2D tuval, yalnız tuval ayarı ve kare ölçümü kullanılır; 3D etkileri N/A.

İp kuralı (2026-12-31 düzeltmesi): her seferde tek kasa. İki kasa birden boşta kalırsa Yutak ağzını kapatır ve hiçbir şey kaydedilmez. Her ip bölümünde üç kasa ve en az bir inandırıcı yanlış vardır. 4. bölümde körük, düşen kasayı hava yastığında tutar: üfle-kes ve kes-üfle pencereleri yaklaşık yarım saniyedir.
