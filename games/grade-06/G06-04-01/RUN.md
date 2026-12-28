# My Daily Adventure — kaynak başlangıcı

Durum: geliştirme öncesi kaynak baseline. Bu paket henüz ERA oyunu veya öğretici bir level değildir.

Cozy Room: https://github.com/kiuckhuang/cozy-room, commit 92816c185f0454721ba20f9ee13d923faea4e56d. MIT lisansı ve üçüncü taraf bildirimleri source/ içindedir. three.js MIT, Quicksand OFL-1.1.

Çalıştırma: bu dizindeki game/ klasörünü yerel HTTP sunucusunda aç. Başlangıç kodu fare ve klavye kullanır. Android dokunmatik adaptasyonu, Türkçe arayüz, eğitim içeriği, ERA grafik kiti, Game-Anything, MASAL köprüsü ve kayıt henüz eklenmemiştir.

Kaynak test komutu: `node tests/smoke.mjs --w=960 --h=540 --wait=120000`, Chrome yolu ve BASE_URL ortam değişkenleri ile. Orijinal kaynak ve bu paketin bundle kopyasında ayrı çalıştırıldı, her ikisinde 34 PASS, 0 FAIL, 0 WARN. Test yazılım WebGL ve simüle klavye kullanır, gerçek cihaz testi değildir.

Windows Node 24 üzerinde kaynak `npm run build` `spawnSync node_modules/.bin/esbuild.cmd EINVAL` verdi. Bundle, aynı argümanlarla esbuild JS CLI çağrılarak üretildi. Kaynak kodu source/src altında, 1.1 MB bundle game/bundle.js altındadır.

Henüz 0 özgün öğretici görev, 0 izinli MEB sorusu, 0 gerçek tablet/öğrenci/öğretmen testi. G0–G7 kabulü ve 150–180 level hedefi açık. Ekran görüntüsü qa/source-baseline-1400x876.png, med profil, DPR 1, Chromium SwiftShader. Başlangıç görüntüsü arayüzde nostart=1 ile kaydedildi.

Müfredat araştırması: https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752 ve https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753. Okul yaşamı ve sınıf/günlük rutin temaları erişilebilir. Kesin çıktı-alt görev/rubrik eşlemesi ve öğretmen incelemesi açık. MEB soru metinlerinin erişimi, hakları ve güncel hedefle eşleşmesi doğrulanmadan içeriğe alınmayacak.

Sonraki iş: kaynak kamera ve nesneleri koruyarak Android touch, ERA kiti, öğrenme akışı, SDK köprüsü ve bağımsız değerlendirme geliştir. Aynı kamera/görevde önce-sonra çekimleri, 120 kare süre ölçümü ve hedef cihaz testi gereklidir. Ajan oynatması öğrenci öğrenmesi değildir.

## İlk tablet ve öğretim denemesi

Çalışan kaynak oyun üzerine ERA `configureRenderer` eklendi. Normal haritalama kaynak render ayarlarını korur. Dokuz erişilebilir dokunma düğmesi özgün kamera ve çarpışma kodunu kullanır. Yukarı/aşağı bakış ve dokunma serbest bırakılınca hareketin durması eklendi. Ajanın bulduğu yatay yönle sınırlı görüş hatası giderildi. Oyun kaynaklı ses ve görsel bileşenler korunuyor. `source/build.mjs` Windows'ta kaynak paketi yeniden derler, önce `cd source; npm ci`, sonra `node build.mjs`.

Özgün bir rehberli prototip tavan anahtarına bağlandı. Öğrenci İngilizce örneği görür, nesneyi kullanınca ışık değişir, yanlış seçeneğin anlamı açıklanır. Bu tek çalışma rutinlerin tamamını, bağımsız üretimi, ustalığı veya transferi doğrulamaz. 150–180 hedefi ve geri kalan öğretim içeriği açıktır. Kaynak oyundaki peluş toplama bitişi ile öğretim henüz bütünleşmemiştir.

`node qa/tablet-smoke.mjs`: Chromium 1400×876 DPR 1, touch emülasyonu, SwiftShader. Dönüş, hareket, dokunma bırakılınca tuş temizlenmesi geçti. `node qa/learning-touch.mjs`: kaynak ışık anahtarı staging ile hedeflendi, dokunma gerçek onUse işlevini kullandı ve ışığı değiştirdi, yanlış/doğru yanıtlar denetlendi. Staging gerçek navigasyon testi değildir. qa/tablet-touch-1400x876.png farklı kamera konumudur, birebir önce/sonra karşılaştırması değildir. Fiziksel Tab S9+ FPS ve dokunma hâlâ ölçülmedi. Açılış ekranı ve kaynak metinlerin çoğu hâlâ İngilizce. Game-Anything kernel, MASAL köprüsü, offline kayıt, değerlendirme, ses ayarları ve G0–G7 tamamlanmadı.

Müfredat araştırması `curriculum-specialist` görevlendirmesiyle yapıldı (istenen model gpt-6.2-sol, medium; çalışma zamanı model telemetrisi ayrıca görülmedi). Güncel temalar School Life ve Classroom Life. https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752 ve https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753 . Kaynak göreve ayrıntılı kazanım ve rubrik bağlantısı henüz yapılmadı. https://tymm.meb.gov.tr/assets/pdf/ingilizce-dersi-6sinif-calisma-kitabi_20260930_124530_359.pdf#page=2 sayfasında MEB sorularının yeniden yayımlanmasına ilişkin açık kısıt var. ERA PWA kullanımı için hakları doğrulanan soru 0/20; izin alınmadan soru eklenmedi.

Ajan kayıtları: `game_developer` için istenen gpt-6.1-terra/medium, `test_engineer` için gpt-6.1-terra/medium, `curriculum_specialist` için gpt-6.2-sol/medium ve `quality_auditor` için gpt-6.3-astra/medium. Astra denetimi dikey bakış ve bayat bundle hatalarını tespit etti; ikisi üzerinde düzeltme ve tekrar test yapıldı. Diğer eksikler açıktır. Bu araçlar fiilî model ve reasoning telemetrisi göstermediğinden istenen değerleri kaydeder, bağımsız doğrulama iddiası taşımaz.

## En son devam checkpoint'i — müfredat matrisi

`docs/GAME_CURRICULUM_MAP_2026.md` bu oyunu ENG.6.1 School Life ve ENG.6.2 Classroom Life ile eşleştiriyor. MEB'nin 2026–2027 resmi tema sayfaları kontrol edildi; ilgili kapsam 46 çıktı (her temada 23) ve sayfalardaki bütün süreç bileşenleridir. `design/level-outcome-matrix.json` 135 otomatik taslak içeriyor, 14 alanı yapısal olarak taşıyor fakat benzer/tekrarlı eylemler nedeniyle satırların tamamı `review_required`; kabul edilen özgün seviye 0. Taslaklarda ENG.6.2.S6 eksikti ve süreç sayımı kaynakla tam kapanmıyordu. `design/reviewed-level-candidates.json` içinde 17 ayrı elle yazılmış tasarım adayı var; ENG.6.2.S6.a/b için RC17 eklendi. Bu adayların hiçbiri uygulanmış veya öğretmen tarafından kabul edilmiş değil, dolayısıyla kabul edilen/oynanabilir seviye sayısı hâlâ 0. Süreç bileşeni ve hak denetimi tamamlanmalı; 150–180 seviyesi gerçek farklılık ve pedagojik kabul ölçütüyle planlanmadan üretime başlanmamalı.

Luna geliştirici ajanı kullanım kotası mesajıyla durdu. Kredi satın alınmadı. Sonraki oturumda Luna kullanılabilir olduğunda iki JSON matrisini kaynak süreç kodlarıyla satır satır karşılaştır; ENG.6.1 ve ENG.6.2 kapsamını, bütün süreç bileşenlerini ve her satırın telafi/bağımsız görev alanlarını doğrula. Tekrarlı 135 satırı sayı hedefi için kabul etme. Ardından 150–180 farklı seviye planını tamamla ve pedagojik incelemeden sonra var olan oynanış prototipine devam et. 0/20 hak doğrulanmış MEB sorusu, 0 fiziksel tablet/öğrenci/öğretmen kabulü ve G0–G7 kapıları açık.

Yerel başlatma: oyun klasöründe `python -m http.server 4189 --bind 127.0.0.1 --directory game`, ardından `http://127.0.0.1:4189/`. Bu erken prototip Academy kabuğuna henüz bağlı değildir. Dokunma testleri bu adresi kullanır. `qa/learning-touch.mjs` giriş ve staging sonrası gerçek dokunmayı test eder. Duraklatma ve fotoğraf denemeleri oyun test API'si ile tetiklendi. `qa/tablet-smoke.mjs` emüle hareket, yön ve bırakma kontrolünü doğrular. Son bundle'da her ikisi geçti; fiziksel cihaz yoktur.

## SDK integration checkpoint

`source/src/main.js` loads the pinned-project Game-Anything kernel and attaches the guided light-switch task to the real Cozy Room `ceilingSwitch.onUse` flow. `source/src/academy.js` gates actions until MASAL `init` in an embedded session, validates a small lesson-only snapshot, and restores without emitting learner events. `source/build.mjs` embeds `packages/game-sdk/game/masal-bridge.js` into the game bundle so direct game-folder hosting still works. No profile is read, no `game_completed` or `level_completed` event is sent, and no MEB content/API is used. The kernel copy is SHA-256-identical to the checked-in G06-04-12 kernel; this worktree has the pinned lock but not the upstream checkout for independent source comparison. License note is in `source/THIRD_PARTY_NOTICES.md`.

Verification on the local 4189 server: `node source/build.mjs` passed; `node qa/learning-touch.mjs` passed with Chromium touch emulation and real `onUse` switch behavior; `node qa/academy-bridge.mjs` passed embedded init, save and silent restore. Restore emitted only a new `ready`; it did not replay `level_started`, `attempt`, or save. These are emulator results, not SM-X810 or student acceptance. The activity is one guided prototype; independent transfer, full curriculum coverage, assessment, offline PWA caching and G0–G7 remain open.

Upstream doğrulaması: ana çalışma ağacındaki `vendor/game-anything` HEAD `6f511d44e692e95e66f89361a54db726387dbc5b`. `modes/guided/starters/browser/game/ga-kernel.js` ile bu oyundaki `source/src/ga-kernel.js` SHA-256 değeri aynı `C9B9F990E11503585DCFC1EA2CCA52692A5373CFA6D66EB1D59A67744BFB6A45`. Bu kernel kaynak eşleşmesidir, oyunun tüm GA kabul testleri değildir. Kayıt sınamasında öğretim aşaması geri geliyor, odanın ışık durumunun da geri gelmesi henüz doğrulanmadı. Tek rehberli prototipin `won` durumu tüm oyunun tamamlandığı anlamına gelmez ve düzeltilmesi açıktır.

## 2026-12-28 — user-requested scene and topic updates

- Startup and intro branding now use the checked-in ERA Academy logo asset; the in-game HUD also shows the logo. The original Cozy Room starter label is removed from the boot screen.
- The five-pals side objective is removed from the visible HUD and startup toast. Plush pals remain as room scenery; their glow sprites, orbiting sparkle trail and pickup interactions are disabled.
- Desktop answer controls now release pointer lock when the lesson question becomes available, suppress the pause-on-unlock behavior during the question, and keep canvas clicks from re-locking the mouse until the answer is resolved. Buttons sit above overlays and accept pointer input.
- The room uses a stronger teal, cobalt, coral and gold palette with more directional contrast. Matched Chromium captures: `qa/source-baseline-1400x876.png` (before), `qa/era-bright-study-1400x876.png` (after); `qa/era-intro-1400x876.png` captures the logo intro.
- `design/teacher-speaking-topics-levels.json` maps the teacher's ten user-provided prompts to two optional consecutive five-level tracks plus ten targeted repair levels. Game interactions are visual/sorting/sentence-building; no speaking, recording or scoring is required. These are not MEB questions. Exact permission and must/mustn't chunk status remains for teacher review as possible prompt enrichment.
- Verification: source bundle built with `node build.mjs`; `node qa/learning-mouse.mjs`, `node qa/learning-touch.mjs`, and `node qa/tablet-smoke.mjs` PASS in local Chromium emulation. Mouse test clicked a wrong-answer button after pointer unlock and confirmed feedback, logo load, hidden five-pals counter, and no page errors. Touch test exercised the real switch action and answer feedback; tablet smoke checked touch movement, rotation, and release. These are emulator checks, not physical Galaxy Tab S9+ acceptance.
- The 150–180 level matrix is still not accepted: baseline 135 rows remain review_required and repetitive; 17 manual candidates and 20 teacher-prompt rows are not implemented or accepted. MEB rights-verified questions remain 0/20; no physical SM-X810, student or teacher acceptance.
