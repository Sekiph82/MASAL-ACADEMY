# Batıyor mu? · Aşama 1 inceleme raporu

19 Aralık 2026 · G06-02-17 · kuvvet-arenasi · in_development

**Oynanabilir dilim, incelemeye hazır.** Bir kıyı laboratuvarı, altı özgün görev ve sekiz hata kodu var. G6 ve G7 açık. Fiziksel SM-X810, Android sürümü, 20 dakikalık performans, öğrenci, öğretmen ve bağımsız insan incelemesi doğrulanmadı. Tasarım hedefleri arasındaki ilk dakika ilgisi ve her 30 saniyede karar ritmi insanla ölçülmedi. Ustalık, yayın veya öğrenme etkisi iddiası yok.

[Oyunu çalıştırma](RUN.md) · [Tasarım](design/GDD.md) · [Eğlence kontrolü](design/FUN_CHECKLIST.md) · [Kaynak ve çakışma tablosu](../../../content/v9/science/sink-float/SPEC.md) · [Claude notları](NOTES-for-claude.md)

## 1. Program doğrulaması

Yerel FEN.pdf ve curriculum/grade-06/outcomes/FEN.json kaynak özeti aynı. SHA-256 a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97. PDF depoya alınmadı. Metin hakları unverified. 2026–2027 kaydıyla karşılaştırılan TYMM Fen s.131–136 beşinci üniteyi kapsıyor.

- s.132–133 kütle ve hacim bilgisi ile kütle ölçümü ön öğrenme. Hacmi taşırmayla ölçmek s.134’te gösteriliyor. Önceki sınıf numarası bu ifadede belirtilmiyor.
- s.132, 134–135 FB.6.5.3 (G6-FEN-26) önerme, veri karşılaştırma, hesap, tahmin ve kontrol. FB.6.5.4 (G6-FEN-27) hipotez kurma, deney ve yeni duruma uygulama. Ana akış bu iki çıktıdan seçildi. Kaldırma kuvveti s.135’te açıkça dışarıda bırakıldığı için eklenmedi.
- s.132, 135–136 FB.6.5.5 (G6-FEN-28) için buzun suya göre daha az yoğun olması ve yüzey buzunun canlılara etkisi kısa gözlem. Buz Krallığı’nın sıcaklık, enerji ve hâl değişimi deneyleri yok.
- s.132, 136 FB.6.5.6 (G6-FEN-29) öğrencinin modeli önermesini ve değiştirmesini gerektiriyor. Hazır bir oyuncağı yüzdürme bu kanıtı sağlamıyor. Atom Atölyesi’nin tanecik ve genleşme mekaniği yok. Su ve zeytinyağı katmanı programda var, sonraki tasarıma ayrıldı. Tuzlu su eklenmedi.

## 2. Deney akışı

Ada kütüğü tarttırır, tam batırmayla yer değiştiren suyu gösterir. Öğrenci hacmi okur, oranı ve birimi kurar, karşılaştırma aracına ölçüyü bağlar. Su üzerindeki nesneyi sürükleyerek veya yükseklik işaretine dokunarak bayrağı yerleştirir. Serbest bırakma gerçek sonucu gösterir. Yanlışta bayrak yerinde kalır, sarı halka gözlemi işaretler. Düzeltme yardımsız başarı sayılmaz. Aynı kütlede taş, dengeli kapalı oyuncak, daha ağır elma, havuç ve göl buzu farklı çıkarımlar gerektirir. Üstteki sayılar görev konumudur.

L01 model, rehberli, azalan yardım, iddia sınama ve iki bağımsız deneyi içerir. Aktif kontrol, hata ve yeniden deneme eşlemeleri [GDD §5–7](design/GDD.md) içinde. Ayrı transfer ve sınav yalnız tasarımda. Gözlemi kendi cümlesiyle savunma, gecikmeli tekrar, onaylı resmî soru ve eksik kazanım raporu tamamlanmadı. Genel precheck bu yüzden ayrı bağımsız seviye, yeni ölçüm ve sınavı doğrulayamıyor. İki diğer uyarı çok alanlı işlem ve kesir eşdeğerliği denetimlerinin bu giriş biçimine uymamasıyla ilgili. Ondalık eşdeğerliği Vitest’te ayrıca sınandı.

## 3. Motor, model ve lisans

- Yerel upstream remote https://github.com/HKUDS/Game-Anything ve HEAD 6f511d44e692e95e66f89361a54db726387dbc5b kilit dosyasıyla eşleşti. Sürüm 0.1.3, MIT. Sadece yerel inceleme yapıldı. README kurulumunda npm install, mevcut kurulumda Node 24.22.3 ve Chromium kullanıldı. Plain HTML çekirdeği, ga validate, flat-vector yazı ailesi, 3d/renderer-min Three.js r187, 3d/game/vendor/three/addons ve MASAL köprüsü paket içinde. Godot ve Unity dışa aktarımı gerekmiyor. balance-3d torku, traffic-3d araç akışını ele alıyor. Yoğunluk, ölçüm ve tahmin için özel kurallar ve görünümler yazıldı. 9af5ffb Şehir Mimarı kalıbı incelendi. Çalışma zamanı oyunlar arası import içermiyor.
- 18 GLB, 484.260 bayt. Kenney Mini Characters, Food Kit, Survival Kit, Watercraft Kit ve Nature Kit CC0-1.0. Karakter kararlı örneğin küçültülmüş yerel kopyası. Diğer dört arşivin OpenGameArt yükleyicisi kenney ve CC0 kaydı kontrol edildi. Paketlerden kod çalıştırılmadı. Arşivler ve geçici açılımlar doğrulanarak silindi. [Model bazında kaynaklar ve lisanslar](art/source/PROVENANCE.md) ile [SHA-256 manifesti](game/assets/manifest.json) ektedir.
- npx --offline --no-install @gltf-transform/cli --version komutu ENOTCACHED döndürdü. Ağ sınırı nedeniyle npm indirmesi yapılmadı. Karakter glTF Transform 4.5.1 ile önceden küçültülmüş. Diğer 17 model için tools/pack.py gereksiz tamponları ayıklayıp renk haritalarını gömdü. Yeni modellerde istenen CLI zinciri çalıştırılamadı. Bu sapma açıkça denetime bırakıldı.
- Sahne ve örnekler gerçek GLB. Ölçüye bağlı kefeler, kaplar ve saydam tank özel geometridir. Oyun hidrodinamik çözücü kullanmaz. Denge türü yoğunluk kıyasından gelir, izlenen hareket ve suya gömülme miktarı temsili. Buz, Nature Kit kayasının malzemesi değiştirilmiş bir görselleştirmesidir. Ses yerel sentez. Müzik yok.

## 4. Ölçüm ve görsel kontrol

| Chromium / SwiftShader | İlk 3D kare | En çok çizim çağrısı | En çok üçgen |
|---|---:|---:|---:|
| sm-x810-landscape · 1400×876 CSS, DPR 2 | 1.087 ms | 125 | 36.170 |
| compact · 1280×560 CSS, DPR 1, azaltılmış hareket | 1.863 ms | 126 | 36.370 |

Süre sayfa başlangıcından ilk WebGL çizimi sonuna kadar performance.now() ile tek geçişte ölçüldü. Çizim ve üçgen değerleri senaryoda örneklenen karelerin üst sınırı, tüm kamera açıları için garanti yok. Precheck küçük ekranı ayrıca DPR 2 ile çalıştırdı. Önceki eşzamanlı derleme ve test turunda 3.527 ms de görüldü. Gerçek tablette FPS, bellek, ısı ve ilk etkileşim süresi ölçülmedi.

[İki sütunlu görsel inceleme](qa/shots/overview.jpg). Aşağıdaki sekiz sahne iki profilde de gözle incelendi. Dar ekranda defter taşması, ölçek karşıtlığı, ada zemini, kamera geçişi ve yüzey çakışması düzeltildi. Ölçüm yakın planında tankın bir kısmı bilerek kadraj dışında kalır. Perspektif ölçü yerine okunmaz.

| Sahne | SM-X810 emülasyonu | Küçük ekran |
|---|---|---|
| Genel | [Tank](qa/shots/sm-x810-landscape-01-tank.png) | [Tank](qa/shots/compact-01-tank.png) |
| Terazi | [Tartım](qa/shots/sm-x810-landscape-02-scale.png) | [Tartım](qa/shots/compact-02-scale.png) |
| Ölçüm masası | [Taşırma](qa/shots/sm-x810-landscape-03-volume.png) | [Taşırma](qa/shots/compact-03-volume.png) |
| İşlem | [Yoğunluk](qa/shots/sm-x810-landscape-04-density.png) | [Yoğunluk](qa/shots/compact-04-density.png) |
| Tahmin | [Bayrak](qa/shots/sm-x810-landscape-05-flag.png) | [Bayrak](qa/shots/compact-05-flag.png) |
| Yanlış | [Gözlem](qa/shots/sm-x810-landscape-06-wrong.png) | [Gözlem](qa/shots/compact-06-wrong.png) |
| Kutlama | [Kayıt](qa/shots/sm-x810-landscape-07-cheer.png) | [Kayıt](qa/shots/compact-07-cheer.png) |
| Buz | [Yüzey](qa/shots/sm-x810-landscape-08-lake.png) | [Yüzey](qa/shots/compact-08-lake.png) |

## 5. Kanıt ve sınırlar

İlk görevde dokunmatik düğmeler, ölçü girme, yanlış bayrağı düzeltme ve görünür hedefler kontrol edildi. Devamındaki hızlı geçişler aynı kuralların çözüm rotasıyla yapıldı. GL bağlamı oluşturma hatası, yedek testi için bilerek devre dışı bırakılan WebGL’den gelir. PWA testi ayrı olarak gerçek derlenmiş service worker ile ağ kapandıktan sonra ilk açılış, yenileme, kamera, parmakla tahmin ve bağlam kaybını denedi. SW denetiminde yerel models.js içinden GLB baytları, bağımsız modda yerel .glb dosyaları yüklenir.

Git dalı değiştirilmedi. Commit, push ve dağıtım yapılmadı. Ortak kaynaklar ve PWA çıktı dizini korunarak derleme qa/.build altındaki geçici kopyada çalıştırıldı. Kopya daha sonra kaldırıldı. QA yönlendirmesi yalnız varsayılan ortak rapor dosyalarının yerini değiştirir. Koşullar aynıdır. Ön kontrolün [tam JSON çıktısı](qa/precheck-G06-02-17.json) ve [konsol metni](qa/precheck.txt) kayıtlı. Aşağıdaki bloklar son başarılı koşuların standart çıktılarıdır.

## 6. Test çıktıları

Oyun dizini toplam 2.230.259 bayt. Bunun 646.002 baytı PWA için saklanan çevrimdışı model modülü. 18 GLB bayt bayt karşılaştırıldı. İçerik doğrulayıcısı ve üreticisi de çalıştırıldı.

~~~text
OK 6 özgün görev
OK content-v9.js 6
~~~

### vitest

~~~text
node node_modules/vitest/vitest.mjs run --no-cache --configLoader native tests/unit/games/G06-02-17.test.ts tests/unit/games.test.ts -t "Batıyor mu|G06-02-17"

 RUN  v5.1.2 C:/Users/sekip/Desktop/MASAL-ACADEMY


 Test Files  2 passed (2)
      Tests  19 passed | 25 skipped (44)
   Start at  21:42:37
   Duration  17.60s (environment 89%, tests 7%, transform 2%, import 1%, worker 1%)

~~~

### verify

~~~text
node scripts/verify-games.mjs G06-02-17
PASS G06-02-17
  ✓ launch       PASS    loads, API complete, no errors
  ✓ render       PASS    drawn and alive on supported platforms
  ✓ input        PASS    live touch changed state on tablet-landscape
  · determinism  NOT_APPLICABLE opted out in ga.json claims
  ✓ restart      PASS    Player Restart works and reset and snapshot/restore are exact
  ✓ readability  PASS    70 text elements readable (canvas text not checked)
  ✓ onboarding   PASS    shipped locales show the goal and an opening cue, then confirm the action and show the next cue on sampled devices
  ✓ world        PASS    world 57% of screen, actions in the world, median 20 words
~~~

### build

~~~text
npm run build

> masal-academy@0.1.0 build
> npm run sync:games && npm run build -w @masal/academy


> masal-academy@0.1.0 sync:games
> node scripts/sync-games.mjs

catalog.json: 150 aday, 5 oynanabilir oyun

> @masal/academy@0.1.0 build
> vite build

vite v8.4.3 building client environment for production...
transforming...
✓ 28 modules transformed.
rendering chunks...
computing gzip size...
dist/registerSW.js                0.13 kB
dist/manifest.webmanifest         0.47 kB
dist/index.html                   0.96 kB │ gzip:  0.49 kB
dist/assets/index-DtTcKqIV.css    2.08 kB │ gzip:  0.93 kB
dist/assets/index-CwKcbmYS.js   234.71 kB │ gzip: 74.20 kB │ map: 1,124.38 kB

✓ built in 9.45s

PWA v2.0.0
mode      generateSW
precache  616 entries (28340.16 KiB)
files generated
  dist/sw.js.map
  dist/sw.js
  dist/workbox-d8ed3718.js.map
  dist/workbox-d8ed3718.js
~~~

### smoke

~~~text
node games/grade-06/G06-02-17/qa/smoke.mjs
sm-x810-landscape { masalGame: 'G06-02-17', gaFlow: 'off', view: '3d' }
01-tank {
  calls: 121,
  peak: 121,
  triangles: 35110,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
02-scale {
  calls: 108,
  peak: 121,
  triangles: 35110,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
03-volume {
  calls: 111,
  peak: 121,
  triangles: 35110,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
04-density {
  calls: 121,
  peak: 121,
  triangles: 35110,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
05-flag {
  calls: 123,
  peak: 123,
  triangles: 35466,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
06-wrong {
  calls: 124,
  peak: 124,
  triangles: 36170,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
07-cheer {
  calls: 123,
  peak: 124,
  triangles: 36170,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
08-lake {
  calls: 124,
  peak: 125,
  triangles: 36170,
  firstFrameMs: 1087,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
sm-x810-landscape offline finish OK
compact { masalGame: 'G06-02-17', gaFlow: 'off', view: '3d' }
01-tank {
  calls: 123,
  peak: 123,
  triangles: 35310,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
02-scale {
  calls: 111,
  peak: 123,
  triangles: 35310,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
03-volume {
  calls: 114,
  peak: 123,
  triangles: 35310,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
04-density {
  calls: 123,
  peak: 123,
  triangles: 35310,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
05-flag {
  calls: 125,
  peak: 125,
  triangles: 35666,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
06-wrong {
  calls: 126,
  peak: 126,
  triangles: 36370,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
07-cheer {
  calls: 125,
  peak: 126,
  triangles: 36370,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
08-lake {
  calls: 126,
  peak: 126,
  triangles: 36370,
  firstFrameMs: 1863,
  yaw: 0.23,
  zoom: 1,
  pitch: 0.63,
  models: 18
}
compact offline finish OK
THREE.WebGLRenderer: THREE.WebGLRenderer: Error creating WebGL context.
fallback {
  masalGame: 'G06-02-17',
  gaFlow: 'off',
  view: '2d',
  reason: 'Error: THREE.WebGLRenderer: Error creating WebGL context.'
}
WebGL disabled: won
~~~

### offline

~~~text
node games/grade-06/G06-02-17/qa/offline.mjs
Offline launch { controller: true, models: 18 }
Orbit, pinch, recenter OK
Offline reload restored the weighing step OK
Touch drag planted sink flag OK
Context loss preserves prediction in 2D OK
~~~

### precheck

~~~text
node scripts/precheck-game.mjs G06-02-17

Ön kontrol G06-02-17 — 67.2 sn
┌─────────┬────┬──────────────────────────────────────────────────────────────┬────────┬──────────────────────────────────────────────────────────────────────────────────────────────┐
│ (index) │ #  │ denetim                                                      │ durum  │ neden                                                                                        │
├─────────┼────┼──────────────────────────────────────────────────────────────┼────────┼──────────────────────────────────────────────────────────────────────────────────────────────┤
│ 0       │ 1  │ 'Ustalık: hatalı çözüm ✓ sayılmaz; hatasız bağımsız + farkl' │ 'WARN' │ 'Bağımsız aşamalı seviye yok (LEVELS[].phase ∈ independent/transfer/exam/assessment/advance' │
│ 1       │ 2  │ 'Onarım sonrası tekrar ölçüm farklı görev kimlikleriyle'     │ 'WARN' │ 'Bağımsız seviye yok; tekrar ölçüm denenemedi'                                               │
│ 2       │ 3  │ 'Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağ' │ 'WARN' │ 'Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (0 ço' │
│ 3       │ 4  │ 'Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)'            │ 'WARN' │ 'İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı'                │
│ 4       │ 5  │ 'Uzunluk ipucu yok (doğru = en uzun/en kısa ≤ %45)'          │ 'PASS' │ ''                                                                                           │
│ 5       │ 6  │ 'Dokunma hedefleri ≥48 CSS px (her adım türü)'               │ 'PASS' │ ''                                                                                           │
│ 6       │ 7  │ 'Taşma/örtüşme/kırpılma yok (1400×876 ve 1280×560)'          │ 'PASS' │ ''                                                                                           │
│ 7       │ 8  │ 'Can/kalp/kayıp durumu veya zorlayıcı ödül yok'              │ 'PASS' │ ''                                                                                           │
│ 8       │ 9  │ 'Ses kapatma düğmesi var ve çalışıyor'                       │ 'PASS' │ ''                                                                                           │
│ 9       │ 10 │ '3D gerçekliği: data-view=3d, eğik perspektif kamera, glTF ' │ 'PASS' │ ''                                                                                           │
│ 10      │ 11 │ 'Sınav seviyesi: ipucu, dünya dekoru, çözüm yok'             │ 'WARN' │ "phase='exam' seviye yok"                                                                    │
└─────────┴────┴──────────────────────────────────────────────────────────────┴────────┴──────────────────────────────────────────────────────────────────────────────────────────────┘

[WARN] 1. Ustalık: hatalı çözüm ✓ sayılmaz; hatasız bağımsız + farklı ikinci görev
  - Bağımsız aşamalı seviye yok (LEVELS[].phase ∈ independent/transfer/exam/assessment/advanced)  @ rules.js LEVELS

[WARN] 2. Onarım sonrası tekrar ölçüm farklı görev kimlikleriyle
  - Bağımsız seviye yok; tekrar ölçüm denenemedi

[WARN] 3. Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağımlılar yeniden denetlenir)
  - Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (0 çoklu denetim, 0 desteklenmeyen) — denetim uygulanamadı

[WARN] 4. Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)
  - İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı
  - İçerik/kurallar eşdeğer cevap verisi bildirmiyor (equivalent/accept alanı yok)  @ content\v9\science\sink-float

[WARN] 11. Sınav seviyesi: ipucu, dünya dekoru, çözüm yok
  - phase='exam' seviye yok  @ rules.js LEVELS

Rapor: reports\evidence\precheck-G06-02-17.json  (PASS 6 · WARN 5 · FAIL 0)
~~~
