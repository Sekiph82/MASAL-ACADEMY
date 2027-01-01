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
- Kaynak oyunun gerilimi korunur (sahip kuralı): yüksekten düşen sincap yuvadan yeniden başlar; öğrenme durumu (çözülen adımlar, ipucu) silinmez. Tehlike yalnız çocuk yürürken vardır: ipucu, soru ve harita açıkken dünya durur. Can, süre, puan yarışı yok.
- Bölümler arasında serbest oyun molası YOK (sahip, 2026-12-31). Bölümler art arda gelir; palamut gezisi yalnız son bölümden sonra isteğe bağlı bir düğmedir.
- Gündüz, sis ve ay ışığı bölümlerin içindedir (L02, L07, L10, L15 sis; L06, L11, L18 gece); kuş yemlikleri ormanda asılıdır.
- Ses: İngilizce yönerge cihazın konuşma sesiyle; "Dinle", "Yavaş dinle"; ses kapalıyken yazı yeter. Mikrofon yok, konuşma puanlanmaz.
- Takma ad yalnız ekranda, başta ve sonda; kayda, günlüğe, olaylara girmez.

## Kaynaktan alınan / bizim
| Alınan (MIT) | Bizim |
|---|---|
| Orman, kovuk, devrik kütük, dallar, ışık ve gölge; sincap/kuş/insan gözü ve hareketi; pençe ve kanatlar; sesler; dokunma düzeni | Görevler, İngilizce ipuçları, kamp eşyaları, dört çevre sorunu, araçlar ve kutular (kodla kurulan geometri), cümle kurma, kayıt, kabuk köprüsü |

Çıkarılan: yalnız insanın bulduğu 100 dolarlık banknot (bulunan parayı almak çocuk oyununa uygun değil) ve çörek/puan sayacı.

## Hafifletme
`?q=yaprak,döküntü,genişlik,msaa,ışın,gölge,yakınGölge` ölçüm içindir. Tablet/dizüstü profili: yaprak 0,25, döküntü %35, yosun %45, en çok 900 px genişlik, MSAA yok, gölge 2048/1024. Yazılım WebGL'inde (otomatik denetim) çok hafif profil. Panel açıkken kare seyrek çizilir.

## Harita ve yol göstergesi (sahip isteği)
- Köşedeki «Harita» düğmesi kâğıt kâşif haritasını açar; yeniden ya da kâğıdın dışına dokununca kapanır. Açıkken dünya bekler. Sürekli ekranda değildir.
- Ağaçlar, sincabın dal yolları (boşluklar kesik kırmızı), devrik kütük, çadır ve oyuncunun yeri/yönü dünyayla aynı veriden çizilir (`game/places.js`). Adlar İngilizce (old oak, fallen log, tent, river); dokununca okunur. 
- Hedef ve sorun yerleri işaretlenmez. Aynı görevde iki yanlıştan sonra arama bölgesi ışır (ipucu düzeyi 2, bağımsız sayılmaz); bağımsız/sınav aşamasında ışık yok.
- Yol göstergesi görevde yalnız alanın yönünü gösterir; nesneyi ve uzaklığı göstermez. Serbest gezide uzaklık ve kalan palamutlar açıktır.

## ERA grafik standardı
Uygulanan: kare süresi ölçümü (`summarizeFrameTimes`), uyarlanır çözünürlük. Uygulanmayan (N/A): ek son işlem ve ortak malzeme seti — kaynağın kendi ışık zinciri (bloom, ışın, AgX) zaten var ve yeni geçiş kare süresini artırır.

## Üst kaynak dosyasında yapılan yerel değişiklik
- `game/forest/build.js` (MIT, opus-demos «Out on a limb»): yerdeki yapraklar aranacak eşyaların olduğu yerde küçülür (`uTidy`), sincap eşyaları görebilsin diye.

## Adım 3 (L1–L5): seçme ve geçme kuralı
- Sincap dünyasında eşya sincap boyundadır (en uzun kenar ~0,13 m; olta 0,2 m) ve yaşlı meşenin dalında durur.
- «Bunu al» yalnız nesnenin ekran kutusu genişliğin %8–45'i, bütünü ekranda, kart ve düğme altında değilken çıkar. Yanında durunca kamera geri çekilip nesneye bakar. Kovuğun içinden seçilmez.
- Geçme: tek seçimli görevde art arda iki ayrı ipucunda yardımsız doğru; çok seçimli görevde en az üç yardımsız doğru seçim. Yapılmış işi olan görevde yanlış yalnız o adımı yineletir.
- L4: dört ayrı çöp (bottle, tin, newspaper, jar) yer sözleriyle bulunur, her biri kendi kutusuna gider. Cümle parçaları küçük harfli; yanlış parçalar gerçek hatalardan (fiil biçimi, mustn't, a/some, yer sözü).
- Ses yoksa ya da kapalıysa duyuru okunur; yardım sayılmaz.
- Kanıt: `qa/pick.cjs` (her seçilebilir şeyin düğme anındaki kutusu).

## Adım 4 (L1–L5): beş ayrı iş ve dal yolu
| Bölüm | İş | Dil |
|---|---|---|
| L1 | Amaca göre bul: «Someone wants to…» cümlesinden gereken eşyayı ve ağacı çıkar | amaç, yer |
| L2 | İz sür: üç yere sözü edilen sırayla git ve bak (kuş evi, kovuk, yuva) | first/then/finally, yer sözleri |
| L3 | Kuş olup sorunu bul ve bildir | çevre sorunu cümleleri |
| L4 | Aracı seç, çöpleri topla, kutulara at, cümleni kur | should/must |
| L5 | Haber götür: notu al, doğru kampçıya bırak, kuralı ona doğrudan söyle | must/mustn't, yer sözü |

- Sincap yolu (`game/course.js`): yuvanın iki dalından üç uzak ağaca (yaşlı meşenin arkası, dere yanı, çadır önü). Her yolda yaklaşık 1 m gerçek boşluk vardır; koşup zıplanır, yanlış açı ya da erken zıplama düşürür, yuvadan yeniden başlanır (çözülen adımlar silinmez).
- Seçmeden önce hiçbir nesnenin adı yazmaz; alınınca İngilizce adı söylenir. Çöp kutularının levhaları kalır (hangi kutu olduğu oradan okunur).
- Oyun yalnız ses çalar; konuşmayı dinlemez, telaffuz puanlamaz. İngilizce öğretimde «listen» karşılanır, «say» yalnız sözcük parçalarını sıraya dizmektir.
