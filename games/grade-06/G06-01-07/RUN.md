# Pizza İmparatorluğu (G06-01-07) — dikey dilim, birim 1–4

Çalıştırma (geliştirme): depo kökünden

```
node vendor/game-anything/harness/cli/ga.mjs serve games/grade-06/G06-01-07
```

ya da MASAL kabuğu içinde: `npm run build && npm run preview` → Matematik → Pizza İmparatorluğu.

Oynanış: müşterinin siparişindeki kesri pizzayı eş dilimlere keserek ve dilim seçerek hazırla.
Tarif defteri (sağ panel) yöntemi adım adım sorar: pay/payda, denk kesir, sadeleştirme, eş paydalı
ve farklı paydalı toplama (EKOK). Yanlış adımda neden yanlış olduğu açıklanır; ipucu düğmesi
aşamalı yardım verir (bağımsız seviyede en fazla 1).

Doğrulama:

- Birim testleri: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-01-07.test.ts`
- Game-Anything: `node vendor/game-anything/harness/cli/ga.mjs validate games/grade-06/G06-01-07`

Kapsam ve kaynak: `masal.json`, `design/knowledge.json`, `docs/PIZZA_GDD.md`.
