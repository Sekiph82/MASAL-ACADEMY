# M04-T02 Kuvvet Arenası (G06-02-04) — v9: 31 seviye, 200 görev

Tarih: 2026-12-15. Ortam: Windows 11 geliştirme makinesi, Chromium headless (Playwright), Node yerel.
**Gerçek SM-X810 cihaz testi, gerçek öğrenci testi ve öğretmen onayı YAPILMADI.** Aşağıdakilerin hepsi otomatik/ajan testidir; öğrenci öğrenmesinin kanıtı değildir. Bu görev `done` değildir.

## Kapsam

- Seviyeler ve görevler: `content/v9/science/force-arena/tasks.json` (proje sahibinin `kuvvet-arenasi` dalı, commit e39fa68) ile **birebir**. 31 seviye, 200 görev; soru ve çözüm metinleri kelimesi kelimesine aynı (`game/content-v9.js`, `tools/sync-content.mjs` ile üretilir).
- Müfredat: çekirdek FB.6.2.1, FB.6.2.2. Görev 001–020 (seviye 1–3) önkoşul kısa tekrarıdır. FB.6.2.3 kapsam dışıdır.
- Bütün görevler özgündür (`source: original`). Hiçbiri MEB sorusu olarak etiketlenmez.
- Etkileşim: `game/task-spec.js`, 200 görevin her birini 13 adım türünden biriyle oynanır kılar: seçim, çoklu seçim, sayı tuş takımı, ölçekli ok cetveli (yatay/düşey), kuvvet ayarı, çok çözüm, yön çevirme, uygulama noktası, sınıflama, sıralama, cümle kurma, deney ve gözlem.
- Öğretim: seviye 1–29'da ilk görev modeldir (çözüm gösterilir); sonrakiler rehberlidir (3 aşamalı ipucu, gösterim yalnız 3. ipucunda). Seviye 30–31 bağımsız sınavdır: ipucu ve gösterim yoktur, her adım tek denemedir, doğruluk anında söylenmez. Görev bitince yanlış maddede yanılgı, onarım ve tekrar seviyesi gösterilir; yanlış maddeler sonda farklı sayılı varyantla yeniden ölçülür.
- Hata → seviye: 28 hata kodu, her biri onu öğreten seviyeye eşlenir (`masal.json errorToLevel`). Sınav maddelerinin hata kodu, maddenin `reviewLevels` ilk seviyesinden gelir.
- Görseller: proje sahibinin verdiği master görsel ve sprite sheet (`art/source/PROVENANCE.md`). 38 parça `ga assets import` ile kaynak manifestine işlendi. Kuvvet okları, cetvel, ızgara ve dinamometre ölçek doğru kalsın diye kodla çizilir.

## Komutlar ve sonuçlar (2026-12-15, yerel)

| Komut | Sonuç |
|---|---|
| `npx vitest run` | 8 dosya, 87/87 geçti (G06-02-04 testlerinden 22'si yeni) |
| `npm run typecheck` | hata yok |
| `npm run build` | başarılı; PWA ön belleğinde oyun dosyaları ve görseller (png/webp) var |
| `npx playwright test` | 72/72 geçti (8 tablet profili; G06-02-04 16/16) |
| `node scripts/verify-games.mjs G06-02-04` | PASS: launch, render, input (canlı dokunma), restart, readability, onboarding, world. determinism N/A (ga.json'da kapalı) |
| Başsız çözücü (tohum 1, 2, 3, 7, 42) | 200/200 görev, 31/31 seviye, ≈355 deneme, 0 yanlış |

G06-02-04 birim testleri şunları denetler:
- içerik tasks.json ile birebir;
- cetvel ve hareket tahmini cevapları fizik modeliyle tutarlı;
- son sayısal cevap tasks.json çözüm metnindeki sayıyla çelişmiyor;
- bütün olaylar SDK protokolüne uyuyor;
- seçenek sırası tohuma göre karışıyor;
- 5 tohumda, 6000'er rastgele dokunuşla oyun bitmiyor;
- sınavda ipucu ve gösterim yok;
- yanlışta yanılgı, onarım ve tekrar seviyesi gösteriliyor;
- varyant soru farklı.

E2E testi şunu denetler: her seviyede ve her adım türünde tüm yasal eylem düğmeleri ekranda, en az 48 px ve üstleri başka bir öğeyle örtülü değil.

## Bu oturumda düzeltilen gerçek hatalar

| Hata | Düzeltme |
|---|---|
| Dikey cetvel düğmeleri 800 px dikey ekranda görüntü dışındaydı | Cetvel ve düğmeler içeri alındı |
| Sınıflama kutuları içerik büyüyünce defterin altına taşıyordu (768×1024) | Kutular yukarı alındı, en büyük yükseklik sınırlandı |
| 6 seçenekli çoklu seçim ve 7 öğeli sıralamada Kontrol düğmesi alt çubuğun altında kalıyordu | 3 sütunlu düzen |
| Dikey ekranda araç çubuğu iki satıra kırılınca tuş takımını örtüyordu | Defterin altı, ölçülen çubuk yüksekliğine bağlandı (`--bar-h`) |
| Açılış rehberinde ilk seçimden sonra bir sonraki adımı gösteren işaret yoktu (GA onboarding FAIL) | İlk görevin her adımına sonraki ipucu eklendi |
| Sınavda doğru cevaba "Doğru!" deniyordu (bağımsız ölçümü bozar) | Sınavda nötr "Cevabın kaydedildi" |

## Ekran görüntüleri

`reports/evidence/shots/G06-02-04/`: L-001 (ilk görev), L-012 (sınıflama), L-055 (dikey cetvel), L-080 (çoklu kuvvet + tuş takımı), L-098 (dengeleyici ayarı), L-151 (çoklu seçim), L-161 (ikiz deney), L-197 (sınav), P-080 (dikey ekran).

## Dürüst G6 öz değerlendirmesi (ajan; insan incelemesi değil)

| Ölçüt | Puan | Gerekçe |
|---|---|---|
| Öğreticilik | 4/5 | Kural kartı, model görev, 3 aşamalı ipucu, nedenli geri bildirim, tekrar ölçüm var. Açık uçlu görevler cümle kurma ve sınıflamaya indirgendi; öğretmen rubriği onayı yok. |
| Etkileşim anlamı | 4/5 | Ok cetveli, kuvvet ayarı, yön çevirme ve deney mekaniğin içinde. Laboratuvar görevlerinin bir kısmı hâlâ seçim düğmesi. |
| Görsel/işitsel | 3–4/5 | Sahip görselleriyle arena, robotlar ve nesneler premium. Laboratuvar tahtası ve ikiz deney sahneleri sade. Ses sentezle üretiliyor. |
| Erişilebilirlik ve dokunma | 4/5 | En az 48 px hedefler, 8 profilde örtüşme yok, klavye eşlemesi, ses kapatma. Gerçek cihaz testi yok. |
| **Toplam** | ≈ 80/100 | **G6 eşiği (≥ 90, her ölçüt ≥ 4) geçilmedi.** İnsan oyun testi şart. |

## Açık konular (done için gerekli)

1. Gerçek SM-X810 (Android sürümü, performans, dokunma) testi.
2. Gerçek öğrenci oyun testi ve öğretmen içerik/rubrik onayı (tasks.json notu da "bağımsız öğretmen onayı ve oyun testi yok" diyor).
3. Görsellerin üretici aracı ve kullanım şartları sahip tarafından kayda geçirilmeli.
4. Laboratuvar (seviye 24–27) sahneleri için daha zengin, deneye özgü görseller.
5. MEB izinli değerlendirme sorularıyla ayrı ölçüm (kaynak ve hak doğrulaması bekliyor).
