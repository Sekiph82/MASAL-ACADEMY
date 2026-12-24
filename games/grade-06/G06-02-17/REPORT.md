# Batıyor mu? · 2. tur raporu

24 Aralık 2026 · G06-02-17 · in_development

**Oynanabilir ikinci dilim, bağımsız incelemeye hazır.** Yedi seviye ve 19 özgün görev var. Bu rapor puan vermez. Gerçek SM-X810, öğrenci, öğretmen ve gecikmeli öğrenme ölçümü yapılmadı. G6 ve G7 açık.

[Çalıştırma](RUN.md) · [Tasarım](design/GDD.md) · [Şartname ve değer tablosu](../../../content/v9/science/sink-float/SPEC.md) · [Kaynaklar](art/source/PROVENANCE.md) · [Notlar](NOTES-for-claude.md)

## 1. Erken incelemenin on düzeltmesi

| # | İstek | Durum | Karşılığı |
|---|---|---|---|
| 1 | Tahmin en başta | yapıldı | Bayrak ve gerekçe ölçümden önce, sayı görünmeden seçilir. Hesaptan sonra bayrak korunur ya da taşınır, sonra kıskaç açılır. |
| 2 | Harf ve işaret seçimi yerine kanıt | yapıldı | Kanıt kartı bayrakla uyuşmalı. Çelişen kart nedeni söylenerek geri döner. Kart sürüklenmez, dokunularak takılır. |
| 3 | Dünyada ölçme | yapıldı | Öğrenci ağırlıkları koyar, kol eğilir. Hacim 3D silindirden yakın kamerayla okunur. HTML cetvel yalnız 2D yedekte. |
| 4 | Buz ve göl | yapıldı | Kırık yüzeyli saydam buz, bardakta donma, yüzeyden donan göl, altta balıklar ve buzun battığı hayalî karşılaştırma. |
| 5 | Bırakmadan önce tutucu | yapıldı | Cisim görünür kıskaçta, suyun üstünde. |
| 6 | Gerçekçi değerler | yapıldı, kaynak zayıf | Cam misket 2,5, silgi 1,3, kapalı kapsül 1,0. Tablo SPEC §2’de. Değerler arama özetinden, elma ve kil için sayı bulunamadı. |
| 7 | Aynı madde | yapıldı | 60 g / 120 cm³ ve 30 g / 60 cm³ kütük, yoğunluk tablosu. |
| 8 | Son − ilk farkı | yapıldı | L01’de öğretilir, L04 ve L06’da sorulur. |
| 9 | Meta hedef | yapıldı | Her seviye fener şamandırasına parça ekler. Sonda fener yanar, serbest tank açılır. |
| 10 | Ses ve bayrak hizası | yapıldı | 18 yerel ses, kapatma düğmesi, gerçek yüksekliğe hizalı çizgiler. Sesleri insan dinlemedi. |

## 2. Müfredat ve G7 maddeleri

| Madde | Durum | Karşılığı ya da neden |
|---|---|---|
| Önce önerme, sonra geçerliğini sorgulama | yapıldı | FB.6.5.3a/ç, 6.5.4a. L01. |
| Ayırt edici özellik ve tablo | yapıldı | L01 yarım kütük. |
| Fark yöntemi | yapıldı | L01, L04, L06. |
| Su ve buz | yapıldı | L03, FB.6.5.5. |
| Yağ ve su | kısmen | L05 çizim görevinde. 3D iki sıvı deneyi yok, bu dilimde ayrı kap ve etkileşim kurulmadı. |
| Taka | yapıldı | L07, FB.6.5.6, s.136. Kuvvet hesabı yok. |
| Değerler | yapıldı | Bkz. 1. bölüm, 6. satır. |
| Ayrı bağımsız, transfer, sınav | yapıldı | L04, L05, L06. Dörder görevlik küçük havuz. |
| Farklı görevle yeniden ölçme | yapıldı | Yanlış veya ipuçlu görev yerine başka kimlikli görev gelir. |
| Ustalık | yapıldı | Yalnız aynı turda iki farklı, hatasız ve yardımsız çözüm. |
| Yöntem açıklaması | kısmen | Kanıt kartıyla. Öğrencinin kendi cümlesi alınmıyor, güvenilir yerel değerlendirme yok. |
| İzinli MEB sorusu, gecikmeli ölçüm | yapılmadı | Kullanım hakkı ve gerçek öğrenci gerekir. |
| Tam görev bütçesi | yapılmadı | Hat önce dilim incelemesini ister. 19 görev 150–200 hedefi değildir. |

## 3. Ölçümler

Yerel Chromium, ekran kartıyla. Gerçek tabletin FPS, ısı ve bellek değeri değildir.

| Görünüm | Dokunuş, tüm oyun | İlk 3D kare | Son karede çizim çağrısı | En çok çağrı | Üçgen |
|---|---:|---:|---:|---:|---:|
| 1400×876 | 198 | 1033 ms | 129 | 129 | 59660 |
| 1280×560 | 198 | 350 ms | 130 | 130 | 59980 |

masal-3d-kit sınırı 150 çizim çağrısıdır.

## 4. Denetimler

Bütün çıktılar 24 Aralık 2026 tarihli son koşulardandır. İlk yükleme yarışı bu turda bulundu: ilk düğme 2B yerinden 3B yerine kayıyordu, onboarding denetimi bu yüzden zaman zaman kalıyordu. Düğme artık baştan varacağı yerde durur ve smoke bunu ölçer. Bilgisayar aynı anda başka işlerle doluyken önceki koşularda ekran görüntüsü zaman aşımları ve 21 saniyeye varan ilk kare de görüldü. Çevrimdışı test, çizim sayfasında ses yazısını gizleyen tek satırlık son değişiklikten hemen önceki derlemede koştu.

Precheck uyarıları kapatılmadı, nedenleri:

- **1:** L06 sınavı yanlış çözülünce de L07 açılır. Bilerek böyle, sınav öğrenciyi kilitlemez. Hatalı sınavda ustalık yazılmaz, araç bu durumda işaret göremediği için uyarır. Birim testi hatasız koşulu ayrıca sınar.
- **3 ve 4:** Oyunda çok alanlı kesir girişi yok, denetimler uygulanamıyor.
- **9:** Precheck adımları dokunmadan oynatır, ses ise ilk dokunuşla açılır. Smoke gerçek dokunuşla ses kaynaklarının başladığını ve ses kapalıyken artmadığını doğrular.

Birim testleri (`vitest run tests/unit/games/G06-02-17.test.ts tests/unit/games.test.ts`):

```text
Test Files  2 passed (2)
      Tests  111 passed (111)
   Duration  1.64s (environment 73%, tests 24%, import 2%, transform 1%)
```

Smoke (`SMOKE_GPU=1`, gerçek dokunuş, üç profil):

```text
ilk düğme 132 500.828125 yükleniyor → 128 500.828125 3d
sm-x810-landscape { masalGame: 'G06-02-17', gaFlow: 'off', view: '3d' }
çalan ses kaynağı 2
SF-01/claim → {"flag":"sink","why":"mass"}
SF-01/read → E_READ
SF-01/density → E_DIVIDE_ORDER
SF-01/verdict → E_MASS_ONLY
SF-03/tune → E_TUNE
SF-06/shape → E_SHAPE
sm-x810-landscape dokunuş 198 ustalık G06-02-17-L04 G06-02-17-L05 G06-02-17-L06 {"calls":129,"peak":129,"triangles":59660,"firstFrameMs":1033,"bakeMs":26,"yaw":0,"zoom":1,"pitch":0.3,"models":14,"y":null}
ilk düğme 123 326 yükleniyor → 119 326 3d
compact { masalGame: 'G06-02-17', gaFlow: 'off', view: '3d' }
çalan ses kaynağı 2
SF-01/claim → {"flag":"sink","why":"mass"}
SF-01/read → E_READ
SF-01/density → E_DIVIDE_ORDER
SF-01/verdict → E_MASS_ONLY
SF-03/tune → E_TUNE
SF-06/shape → E_SHAPE
compact dokunuş 198 ustalık G06-02-17-L04 G06-02-17-L05 G06-02-17-L06 {"calls":130,"peak":130,"triangles":59980,"firstFrameMs":350,"bakeMs":24,"yaw":0,"zoom":1,"pitch":0.3,"models":14,"y":null}
THREE.WebGLRenderer: THREE.WebGLRenderer: Error creating WebGL context.
fallback {
  masalGame: 'G06-02-17',
  gaFlow: 'off',
  view: '2d',
  reason: 'Error: THREE.WebGLRenderer: Error creating WebGL context.'
}
WebGL kapalı, 2D yedek: won
```

`node scripts/verify-games.mjs G06-02-17`:

```text
PASS G06-02-17
  ✓ launch       PASS    loads, API complete, no errors
  ✓ render       PASS    drawn and alive on supported platforms
  ✓ input        PASS    live touch changed state on tablet-landscape
  · determinism  NOT_APPLICABLE opted out in ga.json claims
  ✓ restart      PASS    Player Restart works and reset and snapshot/restore are exact
  ✓ readability  PASS    50 text elements readable (canvas text not checked)
  ✓ onboarding   PASS    shipped locales show the goal and an opening cue, then confirm the action and show the next cue on sampled devices
  ✓ world        PASS    world 56% of screen, actions in the world, median 34 words
```

`npm run precheck -- G06-02-17`:

```text
> masal-academy@0.1.0 precheck
> node scripts/precheck-game.mjs G06-02-17


Ön kontrol G06-02-17 — 110.9 sn
┌─────────┬────┬──────────────────────────────────────────────────────────────┬────────┬──────────────────────────────────────────────────────────────────────────────────────────────┐
│ (index) │ #  │ denetim                                                      │ durum  │ neden                                                                                        │
├─────────┼────┼──────────────────────────────────────────────────────────────┼────────┼──────────────────────────────────────────────────────────────────────────────────────────────┤
│ 0       │ 1  │ 'Ustalık: hatalı çözüm ✓ sayılmaz; hatasız bağımsız + farkl' │ 'WARN' │ 'G06-02-17-L06: durumda ustalık işareti bulunamadı; hatalı çözüm de sonraki seviyeyi açıyor' │
│ 1       │ 2  │ 'Onarım sonrası tekrar ölçüm farklı görev kimlikleriyle'     │ 'PASS' │ ''                                                                                           │
│ 2       │ 3  │ 'Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağ' │ 'WARN' │ 'Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (0 ço' │
│ 3       │ 4  │ 'Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)'            │ 'WARN' │ 'İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı'                │
│ 4       │ 5  │ 'Uzunluk ipucu yok (doğru = en uzun/en kısa ≤ %45)'          │ 'PASS' │ ''                                                                                           │
│ 5       │ 6  │ 'Dokunma hedefleri ≥48 CSS px (her adım türü)'               │ 'PASS' │ ''                                                                                           │
│ 6       │ 7  │ 'Taşma/örtüşme/kırpılma yok (1400×876 ve 1280×560)'          │ 'PASS' │ ''                                                                                           │
│ 7       │ 8  │ 'Can/kalp/kayıp durumu veya zorlayıcı ödül yok'              │ 'PASS' │ ''                                                                                           │
│ 8       │ 9  │ 'Ses kapatma düğmesi var ve çalışıyor'                       │ 'WARN' │ 'Ses açıkken de oyun adımlarında ses başlatılması gözlenmedi; yalnız düğme durumu doğruland' │
│ 9       │ 10 │ '3D gerçekliği: data-view=3d, eğik perspektif kamera, glTF ' │ 'PASS' │ ''                                                                                           │
│ 10      │ 11 │ 'Sınav seviyesi: ipucu, dünya dekoru, çözüm yok'             │ 'PASS' │ ''                                                                                           │
└─────────┴────┴──────────────────────────────────────────────────────────────┴────────┴──────────────────────────────────────────────────────────────────────────────────────────────┘

[WARN] 1. Ustalık: hatalı çözüm ✓ sayılmaz; hatasız bağımsız + farklı ikinci görev
  - G06-02-17-L06: durumda ustalık işareti bulunamadı; hatalı çözüm de sonraki seviyeyi açıyor (kabuk yalnız level_completed sayılarına bakıyorsa sorun yok)  @ G06-02-17-L06

[WARN] 3. Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağımlılar yeniden denetlenir)
  - Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (0 çoklu denetim, 0 desteklenmeyen) — denetim uygulanamadı

[WARN] 4. Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)
  - İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı
  - İçerik/kurallar eşdeğer cevap verisi bildirmiyor (equivalent/accept alanı yok)  @ content\v9\science\sink-float

[WARN] 9. Ses kapatma düğmesi var ve çalışıyor
  - Ses açıkken de oyun adımlarında ses başlatılması gözlenmedi; yalnız düğme durumu doğrulandı  @ #mute

Rapor: reports\evidence\precheck-G06-02-17.json  (PASS 7 · WARN 4 · FAIL 0)
```

Çevrimdışı ilk açılış ve kayıt (`qa/offline.mjs`):

```text
Offline launch { controller: true, models: 14 }
Orbit, pinch, recenter OK
Offline reload restored the claim step OK
Touch drag planted sink flag OK
Context loss preserves prediction in 2D OK
```

## 5. Görüntüler

qa/shots içinde iki boyut için aynı adımlar: iddia 02, terazi 03, okuma 04, çürüyen iddia 05, buz 10, göl 11, taka 17 ve 18, fener 19.
