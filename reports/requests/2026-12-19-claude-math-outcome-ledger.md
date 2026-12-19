# İstek: Matematik kazanım defteri (content/v9/math/OUTCOME_LEDGER.json)

- Kimden: Faktör Fabrikası (G06-01-01) içerik hattı, 2026-12-19.
- Neden: LEVEL_PLAN_STANDARD §1 ders başına kazanım defteri ister; matematikte yok. `masal-content-qa ledger --root content/v9/math` defter bulamadığı için çalışmıyor (FileNotFoundError).
- Geçici karar (Faktör Fabrikası SPEC §2, §4, §8.1): MAT.6.1.1 (s. 67, sha256 75f52f93…) bileşenleri a–f; **çarpan yönü** birincil sahibi G06-01-01; kat yönü G06-01-02; MAT.6.1.2 → G06-01-03; MAT.6.1.3 → G06-01-04; MAT.6.1.4 ortak bölen → G06-01-05, ortak kat → G06-01-06 (`docs/GAME_CATALOG.json` konu alanından).
- İstenen: platform Claude'un defteri bu bölüşümle (ya da düzelterek) yazması; MAT.json süreç bileşeni harflerinin (a–f) eklenmesi.
