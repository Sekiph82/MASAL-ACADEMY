# Aynalar Sarayı · yerel inceleme

Depo kökünde PowerShell ile başlatın.

```powershell
$g = 'games/grade-06/G06-02-13'
python -B -m http.server 9133 --bind 127.0.0.1 --directory "$g/game"
```

Yerel adres `http://127.0.0.1:9133/index.html`. Kayıtsız sabit tur için `?seed=1`, yedek görünüm için `?view=2d&seed=1`. Sunucuyu Ctrl+C ile durdurun. Otomatik smoke kendi sunucusunu açıp kapatır. Aynı anda elle çalışan sunucu olmamalı.

İlk harekette fenerin üzerindeki düğmeye dokunun. Beyaz noktadan elmasa yönü çizin. İzi sabitleyin. Merkezden yüzeye dik bir çizgi çekin ve ışığı yakın. Açı pergelini merkezden bir ışına sürükleyin. Altın kanadı yatay sürüklemek aynayı döndürür. Boşlukta tek parmak kamerayı döndürür, iki parmak yakınlaştırır. Yön düğmeleri çizim ve sürüklemenin dokunma alternatifidir. Sesli okuma kurulu bir çevrimdışı Türkçe ses gerektirir.

## Tek iş parçacığıyla yerel kontrol

```powershell
$g = 'games/grade-06/G06-02-13'
$env:PYTHONDONTWRITEBYTECODE = '1'
$env:npm_config_offline = 'true'
$env:npm_config_logs_max = '0'
$env:NO_COLOR = '1'
node node_modules/vitest/vitest.mjs run --no-cache --maxWorkers=1 tests/unit/games/G06-02-13.test.ts tests/unit/games.test.ts -t G06-02-13
node "$g/qa/smoke.mjs"
node "$g/qa/smoke.mjs" --startup
$env:NODE_OPTIONS = "--import=./$g/qa/local-output.mjs"
node scripts/verify-games.mjs G06-02-13
npm run precheck -- G06-02-13
Remove-Item Env:NODE_OPTIONS
```

`qa/local-output.mjs` yalnız bu oyunun iki paylaşılan kanıt dosyasını yerel qa altına yönlendirir. Test içeriğini değiştirmez. CLI ekranda varsayılan rapor yolunu yazmaya devam eder.

## Tekrar üretim

```powershell
python -B "$g/tools/palace.py"
python -B "$g/tools/sound.py"
node "$g/tools/sync.mjs"
node "$g/tools/assets.mjs"
```

Python, numpy, ffmpeg ve kurulu depo bağımlılıkları kullanılır. Hazır karakterin kaynağı art/source içinde. Testler ve oyun için üretimi tekrarlamak gerekmez.