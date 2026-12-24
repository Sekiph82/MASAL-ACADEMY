# Uzay Kaptanı • yerel çalışma

Depo kökünde yerel bir statik sunucuyla games/grade-06/G06-02-01/game/index.html açılır. ES modülleri ve sesler için HTTP gerekir. Öğrenci hedefi Android Chrome yatay tablet. Tek başına açıldığında cihazda kayıt tutulur. Tekrarlanabilir başlangıç için ?seed=1, teknik 2D yedek için ?view=2d&seed=1 kullanılabilir.

## Doğrulama

PowerShell'de depo kökünden çalıştır. qa/smoke.mjs kendi geçici sunucusunu yalnız 127.0.0.1:46531 üzerinde açar, tek tarayıcıyla sırayla koşar ve finally ile kapatır. Tam PWA derlemez. Kanıt yönlendirmesi yalnız verify ve precheck'in ortak dosya çıktıları içindir. Terminalde bu komutlardan sonra eski NODE_OPTIONS geri gelir.

~~~powershell
$g = "games/grade-06/G06-02-01"
node node_modules/vitest/vitest.mjs run tests/unit/games/G06-02-01.test.ts --maxWorkers=1 --no-cache --configLoader native
$old = $env:NODE_OPTIONS
try {
  $env:NODE_OPTIONS = "--require=./$g/tools/evidence.cjs"
  node scripts/verify-games.mjs G06-02-01
  npm.cmd run precheck -- G06-02-01
} finally {
  $env:NODE_OPTIONS = $old
}
node "$g/qa/smoke.mjs"
~~~

## Yeniden üretme

- content/v9/science/solar-captain/tasks.json değişirse node games/grade-06/G06-02-01/tools/sync.mjs çalıştır. İçerik, aşamalar ve tasarım bildirimleri yenilenir.
- Güneş, gezegen, halka ve bulutsu yüzeyleri tools/textures.py ile üretilir (NumPy, SciPy, Pillow).
- Özgün modeller tools/sculpt.py ile üretilir. Python ve NumPy yeterli. Kenney karakteri ayrı, kaynak kaydı art/source içinde.
- Ses tarifleri audio/recipes.json. Yerel NumPy ve FFmpeg/libopus ile tools/skills/masal-sfx/scripts/sfxgen.py build komutuna tarif, geçici çıktı klasörü, --seed 6101 --formats ogg verilir. Yalnız .ogg ve audio-manifest.json oyun paketine girer.
- Model veya ses güncellendikten sonra node games/grade-06/G06-02-01/tools/manifest.mjs çalıştır. GLB önbellek modülü, varlık özetleri ve kaynak kaydı yeniden hesaplanır.
