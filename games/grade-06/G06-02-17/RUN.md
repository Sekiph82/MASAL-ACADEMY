# Yerel çalıştırma

Depo kökünde kurulu bağımlılıklarla aşağıdaki komutu çalıştır. Tarayıcıda komutun yazdığı yerel adresi aç. ES modülleri ve dil dosyası için HTTP gerekir.

```powershell
node vendor/game-anything/harness/cli/ga.mjs serve games/grade-06/G06-02-17
```

Kamerayı tek parmakla çevir, iki parmakla yaklaş. Önce bayrağını dik, sonra ölç. Cismi kefeye ve suya sürükleyebilir ya da üstündeki düğmeyi kullanabilirsin. Ağırlıklara dokunarak teraziyi dengele. Bağımsız çalıştırmada parametresiz adres kaydı sürdürür. ?seed=1 temiz test oturumu, ?view=2d teknik yedektir.

## Denetim

```powershell
$g = "games/grade-06/G06-02-17"
node node_modules/vitest/vitest.mjs run --no-cache --configLoader native tests/unit/games/G06-02-17.test.ts tests/unit/games.test.ts -t "Batıyor mu|G06-02-17"
node "$g/qa/smoke.mjs"
$env:NODE_OPTIONS = "--import=" + ([uri](Resolve-Path "$g/qa/redirect.mjs").Path).AbsoluteUri
node scripts/verify-games.mjs G06-02-17
node scripts/precheck-game.mjs G06-02-17
Remove-Item Env:NODE_OPTIONS
```

Yalıtılmış derleme için depo kökünden `node "$g/qa/build-copy.mjs"` komutu boş bir qa/.build kopyası hazırlar. Bu kopya içinde `npm run build`, ardından depo kökünde `node "$g/qa/offline.mjs"` çalışır. Kök node_modules ve yerel Playwright Chromium gerekir. Üretilen geçici kopya teslimat parçası değildir. Araç yeni çalıştırmada mevcut kopyanın üzerine yazmaz.

Tezgâh bölümleri (L08–L17 ve MEB masası; `12 13 son eski` gibi parça parça da) gerçek dokunuşla: `bash <sira.sh> browser node games/grade-06/G06-02-17/qa/tezgah.mjs` (`BOY=tablet|kisa`). Ekrandaki sayıların üstü örtülü mü, bütün bölümlerde: `node games/grade-06/G06-02-17/qa/kapali.mjs`.

MEB soru listesi `design/meb-uret.py` ile yerel eşlemeden `game/meb.js` dosyasına yazılır; soru metni ve görseli depoya girmez.
