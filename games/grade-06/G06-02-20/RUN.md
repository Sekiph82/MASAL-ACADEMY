# Güneş Kasabası (G06-02-20)

Fen Bilimleri FB.6.4.7. Durum: geliştirmede; üç bölüm (L01: 8 iş, L02 onarım: 16, L03 gün planı: 13).

- Oyna: `game/index.html` yerel sunucuyla açılır (`?seed=3`, `?fast=1` günü atlar, `?no3d=1` düz zemin).
- Birim: `npx vitest run tests/unit/games/G06-02-20.test.ts tests/unit/games.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-02-20`; ön kontrol `npm run precheck -- G06-02-20`
- Dokunmatik oynanış (parçalı): `bash sira.sh browser node games/grade-06/G06-02-20/qa/play.mjs 1400x876 T1 T3` (ilk ve son iş kimliği: T1–T8, O1–O12, P1–P4, G1–G10, Q1–Q3; 1280x560; 2d)

Gerçek SM-X810, öğretmen ve öğrenci denemesi yapılmadı.
