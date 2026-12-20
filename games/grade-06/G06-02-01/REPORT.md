# Uzay Kaptanı • G06-02-01 • Aşama 1 inceleme raporu

20 Aralık 2026 • kuvvet-arenasi • 6. sınıf Fen Bilimleri • Android Chrome yatay tablet

[Oyun girişi](game/index.html) · [Çalıştırma ve test komutları](RUN.md) · [GDD](design/GDD.md) · [Eğlence kontrolü](design/FUN_CHECKLIST.md) · [İçerik ve çakışma tablosu](../../../content/v9/science/solar-captain/SPEC.md) · [Claude için devir](NOTES-for-claude.md)

**Durum** — Yerel 3D dilim bağımsız incelemeye hazır. Erken inceleme puanı, eğlence ve sanat notları bilinmiyor. G6/G7, öğretmen, öğrenci ve gerçek cihaz kabulü açık. Ortak kayıtlara yazılmadı. Commit, push, dal değişikliği veya dağıtım yapılmadı.

## Kapsam ve kaynak

Yerel TYMM 2026–2027 FEN.pdf ile curriculum/grade-06/outcomes/FEN.json karşılaştırıldı. PDF SHA-256 değeri a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97. PDF depoya alınmadı. Aşağıdaki açıklamalar süreç özetidir.

| Sayfa | Çıktı | Oyundaki karşılığı |
|---|---|---|
|112|FB.6.1.1 • G6-FEN-1|a özellik belirleme, b ayırma, c gruplama, ç etiketleme. Sonda kaydıyla rota üyeliğini karşılaştırma ve ölçüte göre grubu kaydetme. Grup adını sistem verir.|
|112|FB.6.1.2 • G6-FEN-2|a bilimsel model önerme, b yeni bilgiyle modeli yenileme. Taramadan önce üç maketin sırasını belirleme, ilk izi görerek yer değiştirme ve iki uçtaki veriyi bağlama.|
|113|Öğretim uygulaması|Güneş'e yakınlık, göreli hacim, halka ve doğal uydu varlığı, karasal/gazsal sınıflama. Program uydu sayılarını dışarıda tuttuğu için yalnız varlık gösteriliyor. Asteroit kuşağı Mars ile Jüpiter arasında.|
|114|Zenginleştirme|Ölçekli hacim tasarımı ileri çalışma. Ekrandaki model sıralamayı gösterir. Ortak ölçekte çizim mümkün olsa da küçük gezegenlerin tablet ekranında seçilmesi güçleşir. Plüton bilgisi ek açıklamadır.|

FB.6.1.3 ve FB.6.1.4 kapsam dışında. G06-02-02 Gölge Avcısı ile G06-02-03 Ay Görevi için ayrılan hizalama, tutulma ve gölge mekanikleri kullanılmadı. Açık kalan içerik başlıkları ve yedi hata kodunun onarım eşlemesi SPEC içinde. Sınav soruları özgün. Resmî MEB değerlendirmesi için ayrı kaynak ve kullanım izni gerekiyor.

## Oyuncu ne yapıyor?

Kıvılcım'ın dönüş haritası bozuldu. Ada, Mars için ilk iddiayı gösteriyor. Kaptan gemiyi uçurup sondayı deniyor. Sonraki uçuşlarda öğrenci ölçüm kanalını ayarlıyor, gezegenlere rota işareti koyuyor veya maketleri sürükleyip sıralıyor. Tarama sırasında ilk tahmin kesik iz olarak sahnede kalıyor. Öğrenci ölçümle ters düşen bağlantıyı düzeltiyor ve iki kaydı kabloyla birleştirerek kararını gerekçelendiriyor. Onarılan röleler istasyonda birikiyor. Finalde sekiz gezegenli hareketli harita açılıyor.

Tek macerada altı ana görev var. L01 örnek, L02 rehberli, L03 azalan destek, L04 tanı, L05 iki bağımsız görev. L06 müze ve gözlemevi uygulamalarını, L07 iki ayrı sınav problemini ekliyor. Böylece 10 ana kayıt ve 18 alternatif üçlü bulunuyor. 28 kayıt, 28 farklı mekanik anlamına gelmiyor. Her hatalı veya yardımlı ana görevden sonra farklı bir görevle yeniden ölçüm yapılıyor. S.mastery yalnız L05'te iki hatasız ve yardımsız çözümle yazılıyor.

Önceki erken incelemelerden hareketle iddia uçuş önüne taşındı. Ölçümler gezegenlerin yanında görülüyor. Uçuşlarda son ürün bir ağ veya maket düzeni. Gerekçe, sensör ölçütü ve iki örnekle yapılandırılıyor. Serbest anlatım, öğrencinin kendi grup adını yazması ve serbest ölçekli sekiz cisim tasarımı bu dilimde yok. Gözlem sırasında ilk dakikadaki ilgi ve yaklaşık 30 saniyelik karar hedefi ayrıca ölçülmeli.

## Sahne, lisans ve çalışma zamanı

- [Kaynak kaydı](art/source/PROVENANCE.md) ve [varlık manifesti](game/assets/manifest.json) URL, tarih, lisans ve dosya özetlerini içeriyor. 13 GLB toplam 1.246.868 bayt. Ada, Kenney Mini Characters 2.0 CC0 paketinden yereldeki küçültülmüş karakter. Kıvılcım, platform, sonda, Güneş ve sekiz gezegen [yerel üreticiyle](tools/sculpt.py) oluşturulmuş 12 özgün CC0 ağ. Space Kit arşivinde glTF bulunmadığı için kullanılmadı. Arşivden kod çalıştırılmadı ve _dl kaldırıldı.
- Academy önbellek uzantılarında GLB bulunmadığı için aynı baytlar assets/models.js içinde de paketlendi. İki gösterim birlikte 2.909.553 bayt. Dosya denetiminde 36 özet ile 13 paketlenmiş model karşılaştırıldı.
- Perspektif eğimi 38°. Tek parmakla döndürme, iki parmakla yakınlaştırma, ortalama, window.__VIEW3D__.camera(), hareket azaltma, 2D yedek ve yerel kayıt var. Görev sırasında üç etkin gövdenin açısal hareketi sınırlı. Tam yörünge hareketi finalde görülüyor.
- Yerel masal-sfx üretimi, 6101 tohumu, sekiz tarif, 12 OGG, 143.871 bayt. Ses düğmesi #mute. Sesli okuma cihazdaki yerel Türkçe sese bağlı. İnsan dinleme testi ve Android ses motoru kontrolü yapılmadı.
- Yerel vendor/game-anything kopyasında https://github.com/HKUDS/Game-Anything kaydı, MIT, v0.1.3, 6f511d44e692e95e66f89361a54db726387dbc5b sabitlemesi incelendi. Ağ sınırı nedeniyle GitHub'a bağlanılmadı. Mevcut Node v24.22.3 ve harness/cli/ga.mjs kullanıldı. Tarayıcı, 3D, diorama, gerçek zamanlı sahne, Godot ve Unity seçeneklerinden yerel Three r187 ve GLTFLoader yolu seçildi. Trafik ve denge örneklerinin kuralları bu göreve uymuyor. Referans uygulamalardaki çekirdek, köprü, yerelleştirme ve arayüz kalıbı oyun içinde paketli. Başka oyuna çalışma zamanı bağımlılığı yok.

## Yerel doğrulama

[Ham ölçümler](qa/evidence/smoke.json) · [Ön kontrol ayrıntıları](qa/evidence/precheck-G06-02-01.json) · [Dokunma senaryosu](qa/smoke.mjs) · [Birim testleri](../../../tests/unit/games/G06-02-01.test.ts)

| Profil | CSS piksel / DPR | İlk yükleme | Örneklenen en yüksek çizim çağrısı / üçgen | Adım |
|---|---|---:|---:|---:|
|compact|1280×560 / 2|2.982 ms|64 / 95.478|89|
|sm-x810-landscape|1400×876 / 2, fiziksel 2800×1752|1.233 ms|64 / 95.478|89|

Ölçümler tek yerel Chrome koşusunun örnekleri. Çizim bütçesi 150. Gerçek SM-X810 FPS, ısınma, bellek ve açılış süresi ölçülmedi.

- Vitest 9/9. verify-games 7 PASS. ga.json beyanına göre determinism uygulanmadı. Ön kontrol 8 PASS, 3 WARN, 0 FAIL. İki çözünürlükte de dokunma boyutu ve taşma denetimleri geçti.
- Playwright tek tarayıcıyla sırayla çalıştı. Senaryo doğru hamleleri oyun kurallarından alıp dokunma hareketleriyle uyguluyor. Her iki profilde Mars'ı uydusuz sayan hatalı tahmin çevrimdışı yüklemede korundu. UK-21A onarımını UK-21B izledi. Ustalık yalnız L05'e yazıldı. Döndürme, yakınlaştırma, ortalama, sürükleme, kayıt ve ses düğmesi sınandı. 127.0.0.1 üzerindeki 46531 portunun serbest kaldığı doğrulandı.
- WebGL kapatılınca kayıttaki bağlam oluşturma hatası beklendiği gibi 2D görünümü açtı. Yedek akış oyun API'siyle sona ulaştı. Çevrimdışı sınama yerel bir service worker ile Academy uzantı listesini taklit ediyor. Gerçek PWA kurulum ve kabuk testi açık.
- **WARN 3** Sayısal alanlar arası kilitlenmeyi inceleyen denetim, rota ve takas girişlerini sınayamıyor. İlk düzen ve karşılaştırma bağlantısı yeniden düzenlenebiliyor.
- **WARN 4** Pay ve payda alanları yok. Gruplarda farklı üye sırası ve kanıt çiftinde ters bağlantı birim testinde ayrıca sınandı.
- **WARN 9** Ön kontrol API adımlarında ses başlangıcı gözlemedi. Dokunma senaryosunda her iki profilde 12 dosya çözüldü, ses açıkken üç kaynak ve sessizde sıfır yeni kaynak başladı. Bu sayaç duyulan sesin kalitesini ölçmüyor.

## Görsel inceleme

İki profilde aşağıdaki sekiz sahnenin her birini inceledim. İnceleme sırasında açılış yönlendirmesi, karakter ve etiket yerleşimi, müzenin görünümü ve İngilizce geçmiş alanı düzeltildi. Son karelerde metni örten nesne veya kesilmiş eylem görmedim. Sınavın düz sayfa olması bilinçli. Her kamera açısı ve her görev varyantı görsel olarak taranmadı.

| Sahne | Kompakt | Tablet |
|---|---|---|
|İlk iddia|[1280×560](qa/shots/compact-01-plan.png)|[SM-X810](qa/shots/sm-x810-landscape-01-plan.png)|
|Sonda|[1280×560](qa/shots/compact-02-probe.png)|[SM-X810](qa/shots/sm-x810-landscape-02-probe.png)|
|Çelişen uydu tahmini|[1280×560](qa/shots/compact-03-mismatch.png)|[SM-X810](qa/shots/sm-x810-landscape-03-mismatch.png)|
|Onarılan ağ|[1280×560](qa/shots/compact-04-online.png)|[SM-X810](qa/shots/sm-x810-landscape-04-online.png)|
|Maket takası|[1280×560](qa/shots/compact-05-swap.png)|[SM-X810](qa/shots/sm-x810-landscape-05-swap.png)|
|Müze|[1280×560](qa/shots/compact-06-museum.png)|[SM-X810](qa/shots/sm-x810-landscape-06-museum.png)|
|Özgün sınav|[1280×560](qa/shots/compact-07-exam.png)|[SM-X810](qa/shots/sm-x810-landscape-07-exam.png)|
|Sekiz gezegen|[1280×560](qa/shots/compact-08-final.png)|[SM-X810](qa/shots/sm-x810-landscape-08-final.png)|

## Açık incelemeler

Bilimsel veri ve öğretmen denetimi, bağımsız erken inceleme, gerçek cihaz ve öğrenci gözlemi, gecikmeli yeniden ölçüm, ön testle atlama ve izinli MEB değerlendirmesi bekliyor. Bu teslim v8 seviye envanterinin tamamını kapsamaz. Ortak dosya ihtiyaçları NOTES-for-claude.md içinde.

## Komut çıktıları

Aşağıda kaydedilmiş terminal metinleri aynen verilmiştir. RUN.md içindeki tools/evidence.cjs yalnız iki ortak kanıt dosyasının yazma hedefini bu oyunun qa/evidence dizinine yönlendiriyor. Ön kontrolün ekrana bastığı reports dizini betiğin varsayılan yoludur. Denetimlerin içeriği ve kararları değiştirilmedi.


### unit.txt

~~~text

 RUN  v5.1.2 C:/Users/sekip/Desktop/MASAL-ACADEMY


 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  10:45:17
   Duration  10.88s (environment 77%, tests 20%, transform 2%, import 1%)


~~~


### verify.txt

~~~text
PASS G06-02-01
  ✓ launch       PASS    loads, API complete, no errors
  ✓ render       PASS    drawn and alive on supported platforms
  ✓ input        PASS    live touch changed state on tablet-landscape
  · determinism  NOT_APPLICABLE opted out in ga.json claims
  ✓ restart      PASS    reset and snapshot/restore are exact
  ✓ readability  PASS    41 text elements readable (canvas text not checked)
  ✓ onboarding   PASS    shipped locales show the goal and an opening cue, then confirm the action and show the next cue on sampled devices
  ✓ world        PASS    world 62% of screen, actions in the world, median 47 words

~~~


### precheck.txt

~~~text

> masal-academy@0.1.0 precheck
> node scripts/precheck-game.mjs G06-02-01


Ön kontrol G06-02-01 — 81.6 sn
┌─────────┬────┬──────────────────────────────────────────────────────────────┬────────┬──────────────────────────────────────────────────────────────────────────────────────────────┐
│ (index) │ #  │ denetim                                                      │ durum  │ neden                                                                                        │
├─────────┼────┼──────────────────────────────────────────────────────────────┼────────┼──────────────────────────────────────────────────────────────────────────────────────────────┤
│ 0       │ 1  │ 'Ustalık: hatalı çözüm ✓ sayılmaz; hatasız bağımsız + farkl' │ 'PASS' │ ''                                                                                           │
│ 1       │ 2  │ 'Onarım sonrası tekrar ölçüm farklı görev kimlikleriyle'     │ 'PASS' │ ''                                                                                           │
│ 2       │ 3  │ 'Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağ' │ 'WARN' │ 'Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (18 ç' │
│ 3       │ 4  │ 'Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)'            │ 'WARN' │ 'İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı'                │
│ 4       │ 5  │ 'Uzunluk ipucu yok (doğru = en uzun/en kısa ≤ %45)'          │ 'PASS' │ ''                                                                                           │
│ 5       │ 6  │ 'Dokunma hedefleri ≥48 CSS px (her adım türü)'               │ 'PASS' │ ''                                                                                           │
│ 6       │ 7  │ 'Taşma/örtüşme/kırpılma yok (1400×876 ve 1280×560)'          │ 'PASS' │ ''                                                                                           │
│ 7       │ 8  │ 'Can/kalp/kayıp durumu veya zorlayıcı ödül yok'              │ 'PASS' │ ''                                                                                           │
│ 8       │ 9  │ 'Ses kapatma düğmesi var ve çalışıyor'                       │ 'WARN' │ 'Ses açıkken de oyun adımlarında ses başlatılması gözlenmedi; yalnız düğme durumu doğruland' │
│ 9       │ 10 │ '3D gerçekliği: data-view=3d, eğik perspektif kamera, glTF ' │ 'PASS' │ ''                                                                                           │
│ 10      │ 11 │ 'Sınav seviyesi: ipucu, dünya dekoru, çözüm yok'             │ 'PASS' │ ''                                                                                           │
└─────────┴────┴──────────────────────────────────────────────────────────────┴────────┴──────────────────────────────────────────────────────────────────────────────────────────────┘

[WARN] 3. Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağımlılar yeniden denetlenir)
  - Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (18 çoklu denetim, 0 desteklenmeyen) — denetim uygulanamadı

[WARN] 4. Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)
  - İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı
  - İçerik/kurallar eşdeğer cevap verisi bildirmiyor (equivalent/accept alanı yok)  @ content\v9\science\solar-captain

[WARN] 9. Ses kapatma düğmesi var ve çalışıyor
  - Ses açıkken de oyun adımlarında ses başlatılması gözlenmedi; yalnız düğme durumu doğrulandı  @ #mute

Rapor: reports\evidence\precheck-G06-02-01.json  (PASS 8 · WARN 3 · FAIL 0)

~~~


### smoke.txt

~~~text
compact 2982 [
  '3d',
  undefined,
  {
    calls: 23,
    triangles: 80988,
    models: 13,
    textures: 4,
    pitch: 38,
    zoom: 1,
    yaw: 0
  }
]
10 1 plan body-0
20 2 plan body-4
30 3 plan body-3
40 4 plan launch
50 4 plan launch
60 5 scan wire
70 5 scan wire
80 6 linked next
{"id":"compact","width":1280,"height":560,"dpr":2,"loadMs":2982,"soundStarts":3,"mutedStarts":0,"maxCalls":64,"maxTriangles":95478,"decoded":12,"steps":89,"visits":["UK-11A","UK-21A","UK-21B","UK-31A","UK-41A","UK-51A","UK-52A","UK-61A","UK-62A","UK-71A","UK-72A"],"mastery":{"G06-02-01-L05":true},"offlineReload":true,"restore":true,"rotate":true,"pinch":true,"mute":true}
sm-x810-landscape 1233 [
  '3d',
  undefined,
  {
    calls: 23,
    triangles: 80988,
    models: 13,
    textures: 4,
    pitch: 38,
    zoom: 1,
    yaw: 0
  }
]
10 1 plan body-0
20 2 plan body-4
30 3 plan body-3
40 4 plan launch
50 4 plan launch
60 5 scan wire
70 5 scan wire
80 6 linked next
{"id":"sm-x810-landscape","width":1400,"height":876,"dpr":2,"loadMs":1233,"soundStarts":3,"mutedStarts":0,"maxCalls":64,"maxTriangles":95478,"decoded":12,"steps":89,"visits":["UK-11A","UK-21A","UK-21B","UK-31A","UK-41A","UK-51A","UK-52A","UK-61A","UK-62A","UK-71A","UK-72A"],"mastery":{"G06-02-01-L05":true},"offlineReload":true,"restore":true,"rotate":true,"pinch":true,"mute":true}
fallback 518 [
  '2d',
  'Error: THREE.WebGLRenderer: Error creating WebGL context.',
  undefined
]
WebGL disabled • won

~~~


### ga-validate-G06-02-01.log

~~~text
✓ launch       PASS    loads, API complete, no errors
✓ render       PASS    drawn and alive on supported platforms
✓ input        PASS    live touch changed state on tablet-landscape
· determinism  NOT_APPLICABLE opted out in ga.json claims
✓ restart      PASS    reset and snapshot/restore are exact
✓ readability  PASS    41 text elements readable (canvas text not checked)
✓ onboarding   PASS    shipped locales show the goal and an opening cue, then confirm the action and show the next cue on sampled devices
✓ world        PASS    world 62% of screen, actions in the world, median 47 words

PASS
[ga] launch started (suite timeout 3600000 ms)
[ga] browser started: chromium (channel: chrome)
[ga] launch PASS in 7408 ms: loads, API complete, no errors
[ga] render started (suite timeout 3600000 ms)
[ga] render PASS in 7164 ms: drawn and alive on supported platforms
[ga] input started (suite timeout 3600000 ms)
[ga] input PASS in 6939 ms: live touch changed state on tablet-landscape
[ga] determinism started (suite timeout 3600000 ms)
[ga] determinism NOT_APPLICABLE in 0 ms: opted out in ga.json claims
[ga] restart started (suite timeout 3600000 ms)
[ga] restart PASS in 5162 ms: reset and snapshot/restore are exact
[ga] readability started (suite timeout 3600000 ms)
[ga] readability PASS in 3303 ms: 41 text elements readable (canvas text not checked)
[ga] onboarding started (suite timeout 3600000 ms)
[ga] opening: sampling tr through the first minute
[ga] onboarding PASS in 11974 ms: shipped locales show the goal and an opening cue, then confirm the action and show the next cue on sampled devices
[ga] world started (suite timeout 3600000 ms)
[ga] world PASS in 7251 ms: world 62% of screen, actions in the world, median 47 words

~~~
