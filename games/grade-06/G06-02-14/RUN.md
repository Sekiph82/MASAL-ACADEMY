# Renk Laboratuvarı (G06-02-14)

Boya dünyasında koşu ve ışık bulmacası. Tasarım: `design/GDD.md`. Dünya ve hareket Pip & Pigment'ten uyarlandı (MIT, `game/assets/pip/LICENSE`); alınan dosyalar `game/assets/manifest.json` içinde.

Durum: ilk oynanabilir dilim, dört bölüm. Öğretmen incelemesi, öğrenci denemesi ve SM-X810 ölçümü yapılmadı.

- Kurallar: `game/rules.js` · dünya: `game/world.js`, `game/gates.js`, `game/hero.js` · arayüz: `game/main.js`
- Görünüm seçenekleri: `?view=3d`, `?view=2d` (sade), `?q=lite` (hafif 3B). Yazılımla çizen tarayıcıda sade görünüm kendiliğinden açılır.
- Sahne `view3d.js` adını kullanmaz ve modeller koddan üretilir; bu yüzden ön denetimin 3B model kuralı bu oyunu ölçmez. 3B görünüm ayrıca gerçek GPU ile ekran görüntüsünden incelenmelidir.
- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-14.test.ts`
- Ön denetim: `npm run precheck -- G06-02-14` · Game-Anything: `node scripts/verify-games.mjs G06-02-14`
