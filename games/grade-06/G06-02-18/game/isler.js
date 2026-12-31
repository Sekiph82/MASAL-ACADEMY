// Termal Mühendis — seviyelerin işleri (saf veri ve yargı). DOM yok.
// Kazanım FB.6.5.1: ısının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahmin. Katı, sıvı ve gaz.
// Uzama miktarları oyun için yuvarlanmıştır (öğretmen onayı bekler).
(() => {
  'use strict';
  const digits = (v, base, n) => Array.from({ length: n }, (_, i) => Math.floor(v / base ** i) % base);
  const pack = (list, base) => list.reduce((a, d, i) => a + d * base ** i, 0);

  /** İki parçalı "neyi ısıtır / soğuturum" işi. Seçenek: 0 dışı ısıt, 1 içi ısıt, 2 dışı soğut, 3 içi soğut. */
  const LOOSEN = [0, 3], TIGHTEN = [1, 2];
  const pairJob = (goals, codes) => ({
    type: 'sec', max: 24,
    start: () => 24,                                   // 4 = henüz seçilmedi (her parça için)
    right: (c) => pack(c.map((free, i) => free.find((o) => goals[i].includes(o))), 5),
    judge(c, v) {
      const d = digits(v, 5, 2);
      for (let i = 0; i < 2; i++) if (!c[i].includes(d[i]) || !goals[i].includes(d[i])) return codes[d[i] === 4 ? 0 : LOOSEN.includes(goals[i][0]) ? (d[i] === 1 ? 0 : 1) : (d[i] === 1 ? 1 : 0)];
      return null;
    },
    ready: (v) => digits(v, 5, 2).every((d) => d < 4),
  });
  const markJob = (start, min, max, right, under, over) => ({
    type: 'mark', min, max, start: () => start, right,
    judge: (c, v) => (v === right(c) ? null : v < right(c) ? under : over),
    ready: () => true,
  });

  const JOBS = [
    { // 1 — köprü: ısınan çelik kiriş
      id: 'kopru', phase: 'guided', course: 'ders', inRide: true,
      errors: ['E_YON', 'E_ARALIK_DAR', 'E_ARALIK_GENIS'],
      predict: 'uzar', observe: [10, 20],
      conds: [30, 50, 40, 60, 80, 70, 90].map((dT) => ({ dT })),
      ...markJob(0, 0, 12, (c) => c.dT / 10, 'E_ARALIK_DAR', 'E_ARALIK_GENIS'),
      fault: (c, v) => (v < c.dT / 10 ? 'bukuldu' : 'aralik'),
    },
    { // 2 — ray derzleri: her parça farklı ısınır, her ek yerine kendi boşluğu
      id: 'ray', phase: 'partial', course: 'ray', inRide: true,
      errors: ['E_RAY_YON', 'E_DERZ_DAR', 'E_DERZ_GENIS'],
      predict: 'uzar', observe: [10, 20],
      conds: [[20, 40, 10], [30, 10, 40], [40, 20, 30], [10, 30, 20], [40, 30, 10]].map((heat) => ({ heat })),
      type: 'derz', max: 124, start: () => 0,
      right: (c) => pack(c.heat.map((t) => t / 10), 5),
      judge(c, v) {
        const d = digits(v, 5, 3);
        if (d.some((g, i) => g < c.heat[i] / 10)) return 'E_DERZ_DAR';
        return d.some((g, i) => g > c.heat[i] / 10) ? 'E_DERZ_GENIS' : null;
      },
      ready: () => true,
      fault: (c, v) => (digits(v, 5, 3).some((g, i) => g < c.heat[i] / 10) ? 'ray_dar' : 'ray_genis'),
    },
    { // 3 — sıkışan kapak ve somun
      id: 'kavanoz', phase: 'partial', course: 'tunel',
      errors: ['E_KAPAK_YON', 'E_ICI_ISITTI', 'E_DISI_SOGUTTU'],
      predict: 'uzar', observe: [10, 20],
      conds: [[[0, 1, 2], [1, 2, 3]], [[1, 2, 3], [0, 1, 2]], [[0, 1, 2], [0, 1, 2]], [[1, 2, 3], [1, 2, 3]]],
      ...pairJob([LOOSEN, LOOSEN], ['E_ICI_ISITTI', 'E_DISI_SOGUTTU']),
    },
    { // 4 — top ve halka: biri geçsin, biri kalsın
      id: 'halka', phase: 'independent', course: 'yarik',
      errors: ['E_DELIK_YON', 'E_TOP_BUYUDU', 'E_HALKA_DARALDI'],
      predict: 'uzar', observe: [10, 20],
      conds: [[[0, 1, 3], [0, 1, 2]], [[0, 2, 3], [1, 2, 3]], [[0, 1, 3], [1, 2, 3]], [[0, 2, 3], [0, 1, 2]]],
      // 0 topu ısıt, 1 halkayı ısıt, 2 topu soğut, 3 halkayı soğut
      type: 'sec', max: 24, start: () => 24,
      right: (c) => pack([c[0].find((o) => o === 1 || o === 2), c[1].find((o) => o === 0 || o === 3)], 5),
      judge(c, v) {
        const d = digits(v, 5, 2);
        if (!c[0].includes(d[0]) || !(d[0] === 1 || d[0] === 2)) return d[0] === 3 ? 'E_HALKA_DARALDI' : 'E_TOP_BUYUDU';
        if (!c[1].includes(d[1]) || !(d[1] === 0 || d[1] === 3)) return d[1] === 1 ? 'E_HALKA_DARALDI' : 'E_TOP_BUYUDU';
        return null;
      },
      ready: (v) => digits(v, 5, 2).every((d) => d < 4),
    },
    { // 5 — yakıt bidonu: sıvı ısınınca yükselir
      id: 'bidon', phase: 'independent', course: 'ucurum',
      errors: ['E_SIVI_YON', 'E_SIVI_TASTI', 'E_SIVI_EKSIK'],
      predict: 'uzar', observe: [10, 20],
      conds: [20, 40, 30, 60, 50].map((dT) => ({ dT })),
      ...markJob(0, 0, 12, (c) => 12 - c.dT / 10, 'E_SIVI_EKSIK', 'E_SIVI_TASTI'),
    },
    { // 6 — balon tıkaç: gaz ısınınca genişler
      id: 'balon', phase: 'independent', course: 'yan',
      errors: ['E_GAZ_YON', 'E_AZ_SIS', 'E_COK_SIS'],
      predict: 'uzar', observe: [10, 20],
      conds: [{ delik: 20, dT: 30 }, { delik: 18, dT: 40 }, { delik: 22, dT: 20 }, { delik: 19, dT: 50 }, { delik: 21, dT: 60 }],
      ...markJob(10, 8, 24, (c) => c.delik - c.dT / 10, 'E_AZ_SIS', 'E_COK_SIS'),
    },
    { // 7 — kışlık tel: soğuyan büzülür, uzun tel daha çok
      id: 'kablo', phase: 'independent', course: 'kablo', inRide: true,
      errors: ['E_SOGUMA_YON', 'E_TEL_GERGIN', 'E_TEL_SARKIK'],
      predict: 'kisalir', observe: [10, 20],
      conds: [{ dT: 20, kat: 2 }, { dT: 30, kat: 1 }, { dT: 40, kat: 2 }, { dT: 30, kat: 2 }, { dT: 50, kat: 1 }],
      ...markJob(0, 0, 12, (c) => (c.dT / 10) * c.kat, 'E_TEL_GERGIN', 'E_TEL_SARKIK'),
      fault: (c, v) => (v < (c.dT / 10) * c.kat ? 'tel_koptu' : 'tel_sarkik'),
    },
    { // 8 — gece limanı: yardım yok; katı büzülür, sıvı genleşir, gaz büzülür
      id: 'liman', phase: 'exam', course: 'liman', inRide: true,
      errors: ['E_LIMAN_KAPAK', 'E_LIMAN_SIVI', 'E_LIMAN_BALON'],
      predict: null, observe: null,
      conds: [[30, 20, 40], [20, 40, 30], [50, 30, 20], [40, 50, 30], [60, 20, 50]].map((t) => ({ t })),
      type: 'uc', max: 32 ** 3 - 1,
      start: () => pack([0, 0, 20], 32),
      right: (c) => pack([c.t[0] / 10, 12 - c.t[1] / 10, 20 + c.t[2] / 10], 32),
      judge(c, v) {
        const d = digits(v, 32, 3), want = digits(this.right(c), 32, 3);
        const i = d.findIndex((x, k) => x !== want[k]);
        return i < 0 ? null : this.errors[i];
      },
      ready: () => true,
      limits: [[0, 12], [0, 12], [14, 28]],
      fault: () => 'liman',
    },
  ];
  window.ISLER = { JOBS, digits, pack };
})();
