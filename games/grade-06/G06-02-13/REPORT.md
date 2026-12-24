# Aynalar Sarayı · G06-02-13 · Tur 2

24 Aralık 2026 • kuvvet-arenasi • in_development • bağımsız ikinci incelemeye sunuluyor. Burada öz puan yok.

Kaynak: Fen Bilimleri 2026–2027 TYMM, s. 127 FB.6.4.1–3 a/b/c, uygulama sınırları s. 128–129. Yerel FEN.pdf SHA-256 a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97. Ayrıntı [SPEC](../../../content/v9/science/mirror-palace/SPEC.md), tasarım [GDD](design/GDD.md).

## İnceleme maddeleri

| # | Madde | Durum | Ne yapıldı, ne kaldı |
|---|---|---|---|
| 1 | Aynanın yansıtıcı yüzü ışığa dönük | Yapıldı | Aynalar salonun arkasında, fener, kristal ve kamera camın önünde. Işın yalnız d·n < 0 iken yansır, arkadan gelen durur. Test: her çözüm, her sekme. |
| 2 | Dağınık yansıma nişan yelpazesi olmasın | Yapıldı | Dokuz örnek parça düzensiz yönlere yansıtır, giden ışınlar soluk çizilir. Lâl folyonun karşısında durur ve kendini pürüzsüz ve buruşuk folyoda görür. Işınlar gövdesinin içinden geçmez, testli. Model niteldir. |
| 3 | Bulmaca derinliği | Yapıldı | İki ve üç aynalı yol, sütun, üç yuvaya iki ayna, tek hamlelik onarım. Bitişten sonra Işık bahçesi: canlı ışık, üç ayna, istenen sayıda sekme, sınırsız üretilen düzen. Bahçe ustalık ve kayıt yazmaz. Sınavlı bölümlerin havuzu küçük. |
| 4 | Boy tahmini nitel, uzaklık gözlemi zorunlu | Yapıldı | Küçük, aynı, büyük ve düz, ters. İki uzaklık görülmeden deftere yazılamaz. |
| 5 | Cevap sahnede görünmesin | Yapıldı | İz öğrencinin elini izler, kendiliğinden dönmez. Kadran çizgileri eşit aralıklı. Yalnız ilk örnekte normal verilir. |
| 6 | Sınav üç kazanımı ölçsün, ikili seçim kalksın | Yapıldı | İki çizim + sayı, yüzey sorusu, ayna türü sorusu. Üçer seçenek, geri bildirim sonda. |
| 7 | Yöntem açıklaması | Yapıldı | L02, L04, L06, L08 sonunda üç parçalı cümle kurma. Serbest yazı yok. |
| 8 | Ana girdi dünyada, ışınlar 3D | Yapıldı | Kristal, normal, pergel, ayna, fener, folyo, Lâl sürüklenir. Işın, yay ve etiket 3D. Görüntü ve açıklama seçimleri düğmeyle. |
| 9 | Lâl yürüsün, başlık bağlama uysun, İbn-i Heysem | Yapıldı | Lâl yürür, aynadaki görüntüsü aynı hareketi yapar. Her günlük aynanın adı ayrı. İbn-i Heysem notu L02 kartında. |
| 10 | Ortam sesi, müzik, ilk açılış ≤3 s | Kısmen | Ortam ve müzik ayrı düzeyde. Açılış süresi aşağıda. **İnsan dinlemesi yapılmadı.** |

| Müfredat bulgusu | Durum |
|---|---|
| FB.6.4.1 kendi görüntüsünü gözleme ve sınavda ölçme | Yapıldı, öğrencinin yerine Lâl’in görüntüsü |
| FB.6.4.2 kaydı ve genellemeyi öğrencinin yapması | Yapıldı, ölçümü pergelle alır, kuralı cümleyle kurar |
| FB.6.4.3 uzaklık tablosu ve sınav | Yapıldı |
| Ambulans yazısı bağlamı | Yapıldı, L07 düz ayna açıklamasında kısa not |

| Kısa talimatın diğer maddeleri | Durum |
|---|---|
| Hatadan ilgili salona gerçek yönlendirme ve dönüş | Yapıldı, testli |
| Gecikmeli ölçüm | Yapıldı, 20 saat sonra hazır bildirimi ve yeni sorularla tur. Zorunlu değil, gerçek öğrenciyle denenmedi |
| İzinli MEB değerlendirmesi | Yapılmadı, kaynak ve hak doğrulaması gerekir. Sorular özgün |

## Yerel upstream doğrulaması

`git -C vendor/game-anything remote -v` ile https://github.com/HKUDS/Game-Anything, `git -C vendor/game-anything rev-parse HEAD` ile 6f511d44e692e95e66f89361a54db726387dbc5b doğrulandı. vendor/game-anything.lock.json ile eşleşti. Yerel paket 0.1.3, MIT. README kurulumu npm install. Mevcut kurulum kullanıldı, ağdan kurulum yapılmadı. Plain çekirdek, flat-vector yazı paketi, 3d/renderer-min r187, GLTFLoader, SkeletonUtils, BufferGeometryUtils, MASAL köprüsü ve ga validate kullanıldı. Godot/Unity web dışa aktarımına ihtiyaç yok. balance-3d tork, traffic-3d araç akışı sunduğundan yansıma için özel geometrik kural ve dokunma katmanı uygulandı. Ortak 3D şablon yoktu. Önceki oyunların kalıpları incelendi. Oyunlar arası çalışma zamanı bağımlılığı yok.

## Varlıklar

[Kaynaklar](art/source/PROVENANCE.md) • [SHA-256 ve lisans manifesti](game/assets/manifest.json). Kenney Mini Characters 2.0 (CC0) ve kodla üretilen özgün CC0 GLB’ler. Yeni: sütun, kristal kaidesi, yenilenen zemin. Kodla sentezlenen 22 ses, üç ezgi parçası ve salon uğultusu dahil. Harici görsel servisi kullanılmadı.

## Test sonuçları

| Komut | Sonuç |
|---|---|
| vitest G06-02-13.test.ts + games.test.ts | 98 testin 96’sı geçti. Bu oyunun bütün testleri geçti. Kalan 2 hata G06-02-22’nin bitmemiş iskeletinden, bu oyunla ilgisiz |
| `node qa/smoke.mjs` | Üç profil geçti (1400×876, 1280×560, 2D yedek). Konsol hatası ve dış istek yok. En çok 81 çizim çağrısı, 33 878 üçgen |
| `node scripts/verify-games.mjs G06-02-13` | PASS, determinism denetimi ga.json’da kapalı |
| `npm run precheck -- G06-02-13` | 8 PASS, 3 WARN, 0 FAIL |

Uyarılar: 3 ve 4 bu oyunda olmayan girdi türlerini arıyor (çok alanlı sayı, kesir). 9, araç oyunu dokunmadan ilerlettiği için ses duymuyor. Dokunmatik smoke sesin çaldığını (84 ve 76 kez), kapatınca durduğunu ölçtü.

Açılış, son turda soğuk 0,70 s ve 0,90 s, ikinci açılış 1,62 s ve 0,75 s. Aynı gün, makinede başka işler çalışırken 16,3 s ve 5,4 s de ölçüldü. Değerler masaüstü yazılım WebGL’indendir, ≤3 s hedefi tablette doğrulanmadı.

## Sınırlar

- Tüm tarayıcı kanıtları masaüstünde Playwright Chromium’dan. SM-X810, dokunma hissi, FPS, ısı ve pil ölçülmedi.
- Sesleri insan dinlemedi. Öğretmen incelemesi ve öğrenci denemesi yok.
- Folyo parçaları ve küresel ayna görüntüleri nitel canlandırmadır.
- İçerik havuzu 9 bölümde sınırlı, v8’in 150–200 görev hedefi bu dilimde yok.
