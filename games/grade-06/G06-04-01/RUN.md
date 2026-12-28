# My Daily Adventure — kaynak başlangıcı

Durum: geliştirme öncesi kaynak baseline. Bu paket henüz ERA oyunu veya öğretici bir level değildir.

Cozy Room: https://github.com/kiuckhuang/cozy-room, commit 92816c185f0454721ba20f9ee13d923faea4e56d. MIT lisansı ve üçüncü taraf bildirimleri source/ içindedir. three.js MIT, Quicksand OFL-1.1.

Çalıştırma: bu dizindeki game/ klasörünü yerel HTTP sunucusunda aç. Başlangıç kodu fare ve klavye kullanır. Android dokunmatik adaptasyonu, Türkçe arayüz, eğitim içeriği, ERA grafik kiti, Game-Anything, MASAL köprüsü ve kayıt henüz eklenmemiştir.

Kaynak test komutu: `node tests/smoke.mjs --w=960 --h=540 --wait=120000`, Chrome yolu ve BASE_URL ortam değişkenleri ile. Orijinal kaynak ve bu paketin bundle kopyasında ayrı çalıştırıldı, her ikisinde 34 PASS, 0 FAIL, 0 WARN. Test yazılım WebGL ve simüle klavye kullanır, gerçek cihaz testi değildir.

Windows Node 24 üzerinde kaynak `npm run build` `spawnSync node_modules/.bin/esbuild.cmd EINVAL` verdi. Bundle, aynı argümanlarla esbuild JS CLI çağrılarak üretildi. Kaynak kodu source/src altında, 1.1 MB bundle game/bundle.js altındadır.

Henüz 0 özgün öğretici görev, 0 izinli MEB sorusu, 0 gerçek tablet/öğrenci/öğretmen testi. G0–G7 kabulü ve 150–180 level hedefi açık. Ekran görüntüsü qa/source-baseline-1400x876.png, med profil, DPR 1, Chromium SwiftShader. Başlangıç görüntüsü arayüzde nostart=1 ile kaydedildi.

Müfredat araştırması: https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752 ve https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753. Okul yaşamı ve sınıf/günlük rutin temaları erişilebilir. Kesin çıktı-alt görev/rubrik eşlemesi ve öğretmen incelemesi açık. MEB soru metinlerinin erişimi, hakları ve güncel hedefle eşleşmesi doğrulanmadan içeriğe alınmayacak.

Sonraki iş: kaynak kamera ve nesneleri koruyarak Android touch, ERA kiti, öğrenme akışı, SDK köprüsü ve bağımsız değerlendirme geliştir. Aynı kamera/görevde önce-sonra çekimleri, 120 kare süre ölçümü ve hedef cihaz testi gereklidir. Ajan oynatması öğrenci öğrenmesi değildir.
