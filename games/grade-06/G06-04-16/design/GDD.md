# Orman Kâşifi (Wildlife Explorer, G06-04-16) — tasarım

**Ders / tema:** İngilizce 6, ENG.6.7 "Life in Nature & Global Problems" (doğada etkinlikler, çevre sorunları ve çözümleri). Görev listesi **kısmi**; hayvanlar tek başına çıktı değildir.

## Çekirdek döngü
İngilizce ipucunu oku ve dinle → ormanda oraya git → eylemi yap → neden doğru/yanlış olduğunu gör → yanlışsa yeni ipucuyla tekrar.

| Göz | Dil işi | Ormandaki eylem |
|---|---|---|
| Sincap | eşya, iş ve yer sözlerini anlamak | koşar, tırmanır, atlar; doğru eşyayı doğru yerden alır |
| Kuş | bir sorunu anlatan cümleleri anlamak | ormanın üstünde uçar, sorunun olduğu yeri bildirir |
| İnsan | çözüm önermek (should / must) | aracı seçer, işi yapar, cümlesini kurar |

## Kurallar
- Yanından geçmek sayılmaz; yalnız büyük düğmeye dokunmak seçim yapar.
- Doğruyu gösteren işaret yok. Yol işareti en yakın **adayı** gösterir.
- Yanlışta neden açıklanır; aynı beceri **yeni ipucuyla**, Türkçe yardımla gelir; bölüm ancak yardımsız doğruyla biter. Eşyaların yeri her denemede karışır.
- Türkçe tam çeviri ilk bölümde istenince; L02'de sözcük listesi; L03–L04'te yalnız yanlıştan sonra sözcük listesi.
- Ölüm, can, süre, puan yarışı yok. Düşmek yumuşaktır. Bölümlerden sonra serbest palamut avı.
- Ses: İngilizce yönerge cihazın konuşma sesiyle; "Dinle", "Yavaş dinle"; ses kapalıyken yazı yeter. Mikrofon yok, konuşma puanlanmaz.
- Takma ad yalnız ekranda, başta ve sonda; kayda, günlüğe, olaylara girmez.

## Kaynaktan alınan / bizim
| Alınan (MIT) | Bizim |
|---|---|
| Orman, kovuk, devrik kütük, dallar, ışık ve gölge; sincap/kuş/insan gözü ve hareketi; pençe ve kanatlar; sesler; dokunma düzeni | Görevler, İngilizce ipuçları, kamp eşyaları, dört çevre sorunu, araçlar ve kutular (kodla kurulan geometri), cümle kurma, kayıt, kabuk köprüsü |

Çıkarılan: kaynakta yemlikler, çörekler ve insanın bulduğu 100 dolarlık banknot (bulunan parayı almak çocuk oyununa uygun değil); sis ve gece kipleri; "düşünce öl".

## Hafifletme
`?q=yaprak,döküntü,genişlik,msaa,ışın,gölge,yakınGölge` ölçüm içindir. Tablet/dizüstü profili: yaprak 0,25, döküntü %35, yosun %45, en çok 900 px genişlik, MSAA yok, gölge 2048/1024. Yazılım WebGL'inde (otomatik denetim) çok hafif profil. Panel açıkken kare seyrek çizilir.

## Harita ve yol göstergesi (sahip isteği)
- Köşedeki «Harita» düğmesi kâğıt kâşif haritasını açar; yeniden ya da kâğıdın dışına dokununca kapanır. Açıkken dünya bekler. Sürekli ekranda değildir.
- Ağaçlar, yuva, uzun dal, devrik kütük ve oyuncunun yeri/yönü dünyayla aynı veriden çizilir (`game/places.js`). Adlar İngilizce (nest, long branch, fallen log); dokununca okunur. Oyun dünyasında ırmak olmadığı için «river» yazılmaz.
- Hedef ve sorun yerleri işaretlenmez. Aynı görevde iki yanlıştan sonra arama bölgesi ışır (ipucu düzeyi 2, bağımsız sayılmaz); bağımsız/sınav aşamasında ışık yok.
- Yol göstergesi görevde yalnız alanın yönünü gösterir; nesneyi ve uzaklığı göstermez. Serbest gezide uzaklık ve kalan palamutlar açıktır.

## ERA grafik standardı
Uygulanan: kare süresi ölçümü (`summarizeFrameTimes`), uyarlanır çözünürlük. Uygulanmayan (N/A): ek son işlem ve ortak malzeme seti — kaynağın kendi ışık zinciri (bloom, ışın, AgX) zaten var ve yeni geçiş kare süresini artırır.
