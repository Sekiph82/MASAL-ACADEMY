# Bakım notları

- Tek veri kaynağı content/v9/science/sink-float/tasks.json. validate.py, build.py, sonra birim testi.
- rules.js saf kurallardır. goodActions çözüm yolunu, jumpTo test atlamasını verir. main.js arayüz, sheet.js düz çizim, view3d.js yalnız görünümdür.
- view3d.js içindeki LEVEL yükseklikleri bayrak düğmelerinin main.js içindeki yükseklikleriyle aynıdır. Biri değişirse diğeri de değişmeli.
- Buz, taka ve kapsül görünümleri task.kind değerine bağlıdır.
- PWA denetimindeki sayfa GLB yerine assets/models.js açar. Ses ve model listesi tools/assets.mjs ile yenilenir. audio/build yerel üretimdir, depoya girmez. Yeniden üretim audio/recipes.json ile masal-sfx üzerinden yapılır.
- Katalog kartı, tasks.md ve reports/status.md merkezi akışta güncellenmeli.
- Ortak kodda engel bulunmadı.
- Düğmeler `labels` kamerasına, yani varılacak kadraja göre yerleşir. Dokunma ve sürükleme gerçek kamerayı kullanır.
- `bake()` birlikte duran parçaları tek ağda birleştirir. Sonradan hareket edecek yeni bir parça eklenirse `bake(scene, ...)` atlama listesine de yazılmalı, yoksa yerinde donar.
- qa/peek.mjs istenen görev ve adımı görüntüler, kabul testi değildir. `SMOKE_GPU=1` smoke testini yerel ekran kartıyla çalıştırır.
