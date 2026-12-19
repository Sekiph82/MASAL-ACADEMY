# Aynalar Sarayı · G06-02-13 · Aşama 1

20 Aralık 2026 • kuvvet-arenasi • in_development • bağımsız incelemeye sunulacak dilim

## Kapsam ve deney

Fen Bilimleri 2026–2027 TYMM, s. 127, FB.6.4.1–3 a/b/c, uygulama sınırları s. 128–129. G6-FEN-17, 18 ve 19. Yerel FEN.pdf SHA-256 a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97. Belge kopyalanmadı. Süreçler, kapsam dışı alanlar, çakışma, hata kodları ve örnekler [SPEC](../../../content/v9/science/mirror-palace/SPEC.md) içinde.

[Oyun tasarımı](design/GDD.md) ve [eğlence kontrolü](design/FUN_CHECKLIST.md). Altı özgün sahne görevi ve ayrı bir sınav şablonu aynı salonda yedi fazla yürür. Öğrenci tahminini ışık yanmadan önce çizer. İkinci çizim gerekçe olarak değerlendirilen normaldir. Pano, açı pergeli, kıvrımlı folyo, üç kilit ve uzaktan değişen ayna görüntüsü gözlem araçlarıdır. Yanlış denemede hayalet iz gerçek sonuçla birlikte kalır. Kapı ile ustalık ayrıdır. Ustalık için L05'te iki, L06'da üç, L07'de iki temiz ve yardımsız uygulama gerekir. Gerçek MEB sorusu sunulmadı.

## Yerel upstream doğrulaması

`git -C vendor/game-anything remote -v` ile https://github.com/HKUDS/Game-Anything, `git -C vendor/game-anything rev-parse HEAD` ile 6f511d44e692e95e66f89361a54db726387dbc5b doğrulandı. vendor/game-anything.lock.json ile eşleşti. Yerel paket 0.1.3, MIT. README kurulumu npm install. Mevcut kurulum kullanıldı, ağdan kurulum yapılmadı. Plain çekirdek, flat-vector yazı paketi, 3d/renderer-min r187, GLTFLoader, SkeletonUtils, BufferGeometryUtils, MASAL köprüsü ve ga validate kullanıldı. Godot/Unity web dışa aktarımına ihtiyaç yok. balance-3d tork, traffic-3d araç akışı sunduğundan yansıma için özel geometrik kural ve dokunma katmanı uygulandı. Ortak 3D şablon yoktu. Önceki oyunların kalıpları incelendi. Oyunlar arası çalışma zamanı bağımlılığı yok.

## Varlıklar ve ölçüm

[Kaynaklar](art/source/PROVENANCE.md) • [SHA-256 ve lisans manifesti](game/assets/manifest.json). Kenney Mini Characters 2.0 yerel CC0 kopyası ve on özgün CC0 GLB. Saray kemeri, döşeme, giriş ve kanat, fener, prizma, ayna gövdesi, düz ve kıvrımlı yüzey, pano çerçevesi. Toplam 335.852 bayt. Three.js ve eklentileri MIT, Atkinson Hyperlegible Next OFL-1.1. Ses altı olay için 18 yerel Opus varyantı, ses dizini 172.743 bayt. masal-sfx 0.2, tohum 613. Tepe ve RMS kayıtları [ses manifestinde](game/assets/audio/audio-manifest.json). İnsan dinlemesi yapılmadı.

| Playwright Chromium | CSS ve DPR | 3D veya 2D görünüm hazır (ms) | Örneklenen en yüksek çizim çağrısı | Üçgen | Sayfa hatası |
|---|---|---:|---:|---:|---:|
| sm-x810-landscape | 1400×876 @2 | 3362 | 64 | 24432 | 0 |
| sm-x810-chrome-ui | 1280×560 @2 | 3914 | 64 | 24432 | 0 |
| fallback | 1280×560 @2 | 694 | 0 | 0 | 0 |

Ana kamera perspektif ve 39°. İlk profil 2800×1752 fiziksel piksel. Sayaçlar belirli sahnelerden alınmıştır. Fiziksel cihaz FPS, sıcaklık, bellek ve pil kanıtı yok. Tam tur koşusundaki iki 3D açılışta 3 saniye hedefi aşıldı. Son açılış kontrolünde 737 ve 451 ms ölçüldü. Sistem yükü kaydedilmediğinden ölçümler arasındaki fark için neden çıkarılamaz. Bu ölçüm, ilk gezinmeden görünüm hazır işaretine kadar geçen süredir. Önbellekten etkileşim süresi ayrıca ölçülmedi.

## Kanıt ve sınırlar

- `node games/grade-06/G06-02-13/qa/smoke.mjs` seri Playwright Chromium, 127.0.0.1:9133. Dokunma ile fener, kasıtlı E_RETURN, normal, onarım, pergel, ayna sürükleme, yörünge, ortalama, sessiz ve kayıt geri yükleme denendi. İlerleyen adımlarda çözücünün önerdiği görünür DOM düğmeleri tıklandı. Uzaklık kontrolü dokunmayla kullanıldı. 18 ses dosyası iki profilde de çözüldü. Ses açıkken 20 kaynak, sessize aldıktan sonra 0 ek kaynak görüldü. Bu sayaç duyulabilirlik deneyi sayılmaz.
- Yerel kayıt yüklemesinin ardından bağlantı kesilip tur sonuna varıldı. 2D görünüm `?view=2d` ve azaltılmış hareketle bitirildi. Kabukta kurulum, soğuk çevrimdışı açılış, gerçek WebGL çökmesi, gerçek tablette iki parmak ve çevrimdışı Türkçe TTS kabulü açık.
- Görsel inceleme iki profilde açılış, yanlış tahmin, ölçüm, rehberli açı, folyo, bağımsız gerekçe, tümsek ve uzak çukur ayna, sınav ve finali kapsadı. Kısa görünümde fener konumları ve finalde İngilizce geçmiş paneli düzeltildi. İlk iki doğru ölçüm artık 50° ve 45°. Tam turdan sonra model yüklemesi sırasında düğmenin yer değiştirmesi giderildi. İlk oynanabilir kare 3D hazır olunca gösteriliyor. Açılış ve ilk hareket yeniden ga validate ile sınandı.
- Son başlatma deneyi her iki profilde 3D açılış ve fener eylemi, iki parmakla 1,24× yakınlaştırma ve 1× ortalama, ardından WEBGL_lose_context ile yapay bağlam kaybı ve aynı adımda 2D iz değişimini doğruladı. Donanım arızası denenmedi.
- 3 ve 4 numaralı WARN için çoklu sayısal giriş ve pay/payda çifti bulunmuyor. 5 için üç şıklı tek doğru adımı yok. 9 için denetim ses açıldığında bir başlangıç göremedi. Ek dokunma testi yukarıdaki ses sayaçlarını verdi. Nihai sonuçlar aşağıda.
- Optik model niteldir. Eğimler ve örnek ışınlar ayrık adımlarla temsil edilir. Küresel aynalar ikinci bir sahneyi eğri yüzeyde gösterir. Günlük kullanımlar görev metniyle bağlanır, her bağlam için ayrı araç veya muayene odası modeli yoktur. Özgür sözlü anlatımın niteliği, gerçek öğrenci öğrenmesi ve eğlence puanı otomatik testle belirlenemez. G6, G7, öğretmen incelemesi, izinli MEB değerlendirmesi, bağımsız erken inceleme ve gerçek SM-X810 kabulü açıktır. Commit, push ve dağıtım yapılmadı.

## Ekran görüntüleri
- [sm-x810-chrome-ui-01-entry.png](qa/shots/sm-x810-chrome-ui-01-entry.png)
- [sm-x810-chrome-ui-02-miss.png](qa/shots/sm-x810-chrome-ui-02-miss.png)
- [sm-x810-chrome-ui-03-measure.png](qa/shots/sm-x810-chrome-ui-03-measure.png)
- [sm-x810-chrome-ui-04-angle.png](qa/shots/sm-x810-chrome-ui-04-angle.png)
- [sm-x810-chrome-ui-05-foil.png](qa/shots/sm-x810-chrome-ui-05-foil.png)
- [sm-x810-chrome-ui-06-reason.png](qa/shots/sm-x810-chrome-ui-06-reason.png)
- [sm-x810-chrome-ui-07-mirror.png](qa/shots/sm-x810-chrome-ui-07-mirror.png)
- [sm-x810-chrome-ui-07b-distant.png](qa/shots/sm-x810-chrome-ui-07b-distant.png)
- [sm-x810-chrome-ui-08-exam.png](qa/shots/sm-x810-chrome-ui-08-exam.png)
- [sm-x810-chrome-ui-09-end.png](qa/shots/sm-x810-chrome-ui-09-end.png)
- [sm-x810-landscape-01-entry.png](qa/shots/sm-x810-landscape-01-entry.png)
- [sm-x810-landscape-02-miss.png](qa/shots/sm-x810-landscape-02-miss.png)
- [sm-x810-landscape-03-measure.png](qa/shots/sm-x810-landscape-03-measure.png)
- [sm-x810-landscape-04-angle.png](qa/shots/sm-x810-landscape-04-angle.png)
- [sm-x810-landscape-05-foil.png](qa/shots/sm-x810-landscape-05-foil.png)
- [sm-x810-landscape-06-reason.png](qa/shots/sm-x810-landscape-06-reason.png)
- [sm-x810-landscape-07-mirror.png](qa/shots/sm-x810-landscape-07-mirror.png)
- [sm-x810-landscape-07b-distant.png](qa/shots/sm-x810-landscape-07b-distant.png)
- [sm-x810-landscape-08-exam.png](qa/shots/sm-x810-landscape-08-exam.png)
- [sm-x810-landscape-09-end.png](qa/shots/sm-x810-landscape-09-end.png)

## Test çıktıları

Komut sırası ve yazma yönlendirmesi [RUN.md](RUN.md) içinde. Ortak rapor dizinine giden iki çıktı qa dizinine yönlendirildi. Terminalde görünen varsayılan rapor yolu değişmez. [Tam GA günlüğü](qa/ga-validate-G06-02-13.log) ve [ön kontrol JSON](qa/precheck-G06-02-13.json) yerel kanıttır. Vitest filtre dışındaki ortak oyun testlerini atlar. GA determinism kendi denetiminde kapsam dışı, belirlenimcilik birim testinde ayrıca sınandı.

### `node node_modules/vitest/vitest.mjs run --no-cache --maxWorkers=1 tests/unit/games/G06-02-13.test.ts tests/unit/games.test.ts -t G06-02-13`

```text
RUN  v5.1.2 C:/Users/sekip/Desktop/MASAL-ACADEMY


 Test Files  2 passed (2)
      Tests  14 passed | 37 skipped (51)
   Start at  01:04:38
   Duration  13.90s (environment 97%, transform 1%, tests 1%, import 1%)

Environment  jsdom was created 2 times · 10.78s total, 97% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

### `node scripts/verify-games.mjs G06-02-13`

```text
PASS G06-02-13
  ✓ launch       PASS    loads, API complete, no errors
  ✓ render       PASS    drawn and alive on supported platforms
  ✓ input        PASS    live touch changed state on tablet-landscape
  · determinism  NOT_APPLICABLE opted out in ga.json claims
  ✓ restart      PASS    reset and snapshot/restore are exact
  ✓ readability  PASS    28 text elements readable (canvas text not checked)
  ✓ onboarding   PASS    shipped locales show the goal and an opening cue, then confirm the action and show the next cue on sampled devices
  ✓ world        PASS    world 64% of screen, actions in the world, median 45 words
```

### `npm run precheck -- G06-02-13`

```text
> masal-academy@0.1.0 precheck
> node scripts/precheck-game.mjs G06-02-13


Ön kontrol G06-02-13 — 48.1 sn
┌─────────┬────┬──────────────────────────────────────────────────────────────┬────────┬──────────────────────────────────────────────────────────────────────────────────────────────┐
│ (index) │ #  │ denetim                                                      │ durum  │ neden                                                                                        │
├─────────┼────┼──────────────────────────────────────────────────────────────┼────────┼──────────────────────────────────────────────────────────────────────────────────────────────┤
│ 0       │ 1  │ 'Ustalık: hatalı çözüm ✓ sayılmaz; hatasız bağımsız + farkl' │ 'PASS' │ ''                                                                                           │
│ 1       │ 2  │ 'Onarım sonrası tekrar ölçüm farklı görev kimlikleriyle'     │ 'PASS' │ ''                                                                                           │
│ 2       │ 3  │ 'Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağ' │ 'WARN' │ 'Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (11 ç' │
│ 3       │ 4  │ 'Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)'            │ 'WARN' │ 'İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı'                │
│ 4       │ 5  │ 'Uzunluk ipucu yok (doğru = en uzun/en kısa ≤ %45)'          │ 'WARN' │ '≥3 seçenekli tek doğrulu seçim adımı ölçülemedi'                                            │
│ 5       │ 6  │ 'Dokunma hedefleri ≥48 CSS px (her adım türü)'               │ 'PASS' │ ''                                                                                           │
│ 6       │ 7  │ 'Taşma/örtüşme/kırpılma yok (1400×876 ve 1280×560)'          │ 'PASS' │ ''                                                                                           │
│ 7       │ 8  │ 'Can/kalp/kayıp durumu veya zorlayıcı ödül yok'              │ 'PASS' │ ''                                                                                           │
│ 8       │ 9  │ 'Ses kapatma düğmesi var ve çalışıyor'                       │ 'WARN' │ 'Ses açıkken de oyun adımlarında ses başlatılması gözlenmedi; yalnız düğme durumu doğruland' │
│ 9       │ 10 │ '3D gerçekliği: data-view=3d, eğik perspektif kamera, glTF ' │ 'PASS' │ ''                                                                                           │
│ 10      │ 11 │ 'Sınav seviyesi: ipucu, dünya dekoru, çözüm yok'             │ 'PASS' │ ''                                                                                           │
└─────────┴────┴──────────────────────────────────────────────────────────────┴────────┴──────────────────────────────────────────────────────────────────────────────────────────────┘

[WARN] 3. Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağımlılar yeniden denetlenir)
  - Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (11 çoklu denetim, 0 desteklenmeyen) — denetim uygulanamadı

[WARN] 4. Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)
  - İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı
  - İçerik/kurallar eşdeğer cevap verisi bildirmiyor (equivalent/accept alanı yok)  @ content\v9\science\mirror-palace

[WARN] 5. Uzunluk ipucu yok (doğru = en uzun/en kısa ≤ %45)
  - ≥3 seçenekli tek doğrulu seçim adımı ölçülemedi

[WARN] 9. Ses kapatma düğmesi var ve çalışıyor
  - Ses açıkken de oyun adımlarında ses başlatılması gözlenmedi; yalnız düğme durumu doğrulandı  @ #mute

Rapor: reports\evidence\precheck-G06-02-13.json  (PASS 7 · WARN 4 · FAIL 0)
```

### `node games/grade-06/G06-02-13/qa/smoke.mjs • yapılandırılmış sonuç`

```text
[
  {
    "name": "sm-x810-landscape",
    "width": 1400,
    "height": 876,
    "dpr": 2,
    "first": 3362,
    "errors": [],
    "log": [
      1,
      2,
      4,
      5,
      6
    ],
    "sound": {
      "played": 20,
      "extraMuted": 0
    },
    "maxCalls": 64,
    "maxTriangles": 24432,
    "mastery": [
      "G06-02-13-L05",
      "G06-02-13-L06",
      "G06-02-13-L07"
    ]
  },
  {
    "name": "sm-x810-chrome-ui",
    "width": 1280,
    "height": 560,
    "dpr": 2,
    "first": 3914,
    "errors": [],
    "log": [
      1,
      2,
      4,
      5,
      6
    ],
    "sound": {
      "played": 20,
      "extraMuted": 0
    },
    "maxCalls": 64,
    "maxTriangles": 24432,
    "mastery": [
      "G06-02-13-L05",
      "G06-02-13-L06",
      "G06-02-13-L07"
    ]
  },
  {
    "name": "fallback",
    "width": 1280,
    "height": 560,
    "dpr": 2,
    "first": 694,
    "errors": [],
    "log": [
      1,
      2,
      4,
      5,
      6
    ],
    "sound": null,
    "maxCalls": 0,
    "maxTriangles": 0,
    "mastery": [
      "G06-02-13-L05",
      "G06-02-13-L06",
      "G06-02-13-L07"
    ]
  }
]
```

### `node games/grade-06/G06-02-13/qa/smoke.mjs --startup • yapılandırılmış sonuç`

```text
[
  {
    "name": "sm-x810-landscape",
    "first": 737,
    "zoom": 1.24,
    "recenter": true,
    "continuedAfterContextLoss": true,
    "errors": []
  },
  {
    "name": "sm-x810-chrome-ui",
    "first": 451,
    "zoom": 1.24,
    "recenter": true,
    "continuedAfterContextLoss": true,
    "errors": []
  },
  {
    "name": "fallback",
    "first": 298,
    "errors": []
  }
]
```
