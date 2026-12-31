# Termal Mühendis (G06-02-18)

Yerel denetim: `node scripts/verify-games.mjs G06-02-18`, `npm run precheck -- G06-02-18`, `npx vitest run tests/unit/games/G06-02-18.test.ts`.
Elle oynama: `game/` klasörünü yerel sunucuyla açın. Denetim parametreleri: `?serbest` (serbest inişi açar), `?oto=1` (yardımcı sürer), `?seed=N`, `?kalite=LOW`.
Dosyalar: `game/dunya.js` yamaç, `surus.js` sürüş, `rules.js` akış ve öğretim (üçü saf), `sahne.js` dünya, `surucu.js` yolcu, `efekt.js` parçacık ve kül, `main.js` görünüm, `ses.js` ses.
Dış varlık: yalnız three.js r187 (MIT, `game/assets/three/LICENSE`). Model, kaplama, gölgelendirici ve sesler kodla üretilir. `assets/era/dunya.jpg` oyunun kendi ekran görüntüsüdür.
Yapım notları: Prompt and build notes by wood (@woodxbt).

## ERA grafik kiti
Kullanılan: kare gecikirse çözünürlüğü 1,25→1,0 düşüren uyarlama, ACES ton eşleme ve renk uzayı, yönlü gölge, üretilmiş gürültü/normal haritası, üstel uzaklık sisi, kare süresi özeti.
N/A: gerçek hacimsel sis ve bloom (tablet bütçesi; kül katı küme olarak çizilir), hareket bulanıklığı (hareket hassasiyeti), düzlemsel yansıma (ayna ikinci kamera ile), LOD (görüş parçalarla sınırlı), SSAO.
