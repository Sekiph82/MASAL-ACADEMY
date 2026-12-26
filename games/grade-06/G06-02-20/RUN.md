# Güneş Kasabası (G06-02-20)

Fen Bilimleri FB.6.4.7. Durum: geliştirmede; tek dilim (L01, 7 iş).

- Oyna: `game/index.html` yerel sunucuyla açılır (`?seed=3`, `?fast=1` günü atlar, `?no3d=1` düz zemin).
- Birim: `npx vitest run tests/unit/games/G06-02-20.test.ts tests/unit/games.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-02-20`; ön kontrol `npm run precheck -- G06-02-20`
- Dokunmatik oynanış (parçalı): `bash sira.sh browser node games/grade-06/G06-02-20/qa/play.mjs 1400x876 0 2` (3-4, 5-6; 1280x560; 2d)

Gerçek SM-X810, öğretmen ve öğrenci denemesi yapılmadı.
