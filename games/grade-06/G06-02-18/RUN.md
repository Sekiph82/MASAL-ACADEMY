# Termal Mühendis (G06-02-18)

Yerel denetim: `node scripts/verify-games.mjs G06-02-18`, `npm run precheck -- G06-02-18`, `npx vitest run tests/unit/games/G06-02-18.test.ts`, `node games/grade-06/G06-02-18/qa/success-view.cjs` (sonuç görünümü, başsız tarayıcı).
Elle oynama: `game/` klasörünü yerel sunucuyla açın. Denetim parametreleri: `?serbest` (serbest inişi açar), `?oto=1` (yardımcı sürer), `?seed=N`, `?kalite=LOW`.
Dosyalar: `game/dunya.js` yamaç, `surus.js` sürüş, `isler.js` yirmi sığınak işi, `rules.js` akış ve öğretim (dördü saf), `tezgah.js` (1–8) ve `tezgah2.js` (9–14), `tezgah3.js` (15–20) sığınaktaki deney ve iş tezgâhları, `sahne.js` dünya, `manzara.js` kaya/kül/gök/deniz/dağ/lav gereçleri, `surucu.js` yolcu, `efekt.js` parçacık ve kül, `main.js` görünüm, `ses.js` ses.
Dış varlık: yalnız three.js r187 (MIT, `game/assets/three/LICENSE`). Model, gölgelendirici ve sesler kodla üretilir; dokuz kaplama (`rock, ash, suit, clouds, brass, drum, plank, bark, plaster`) bu oyun için Codex ImageGen ile üretildi (istemler `art/imagegen.json`, `art/imagegen-koy-orman.json`). `assets/era/dunya.jpg` oyunun kendi ekran görüntüsüdür.
Yapım notları: Prompt and build notes by wood (@woodxbt).

## ERA grafik kiti
30 tekniğin kullanıldı / N/A listesi: `design/ERA_GRAFIK.md`.

Yazılımla çizimde (ekran kartı yok; yalnız otomatik denetim) çözünürlük, gölge ve ayna kapanır, sahne seyrek çizilir.

## Seviye 15–20 (2027-01-01)

Tezgâhlar `game/tezgah3.js`, yerler `game/set.js`, iniş parçaları `game/dunya.js` (dalga: `C.waves`, kural devrilen ağaçla aynı). Kayıt sürümü 7. Kalan planlar `design/KALAN_LEVELLER.md`.
