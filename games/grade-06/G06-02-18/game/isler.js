// Termal Mühendis — seviyelerin işleri (saf veri ve yargı). DOM yok.
// Kazanım FB.6.5.1: ısının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahmin. Katı, sıvı ve gaz.
// Uzama miktarları oyun için yuvarlanmıştır (öğretmen onayı bekler).
(() => {
  'use strict';
  const digits = (v, base, n) => Array.from({ length: n }, (_, i) => Math.floor(v / base ** i) % base);
  const pack = (list, base) => list.reduce((a, d, i) => a + d * base ** i, 0);

  /**
   * İki parçalı "ibriği ya da buzu nereye tutarım" işi. Seçenek: 0 dıştakine/topa sıcak, 1 içtekine/halkaya sıcak,
   * 2 dıştakine/topa buz, 3 içtekine/halkaya buz; 4 henüz seçilmedi. good(c, i): i. parça için doğru seçenekler.
   */
  const pairJob = (good, code) => ({
    type: 'sec', max: 24,
    start: () => 24,
    // Koşulda tek araç varsa (only: 0 sıcak su, 1 buz) doğru yol o araçla olanıdır.
    right: (c) => pack([0, 1].map((i) => good(c, i).find((o) => c.only === undefined || o >> 1 === c.only)), 5),
    judge(c, v) {
      const d = digits(v, 5, 2), i = d.findIndex((o, k) => !good(c, k).includes(o) || (c.only !== undefined && o >> 1 !== c.only));
      return i < 0 ? null : code(c, i, d[i]);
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
    { // 3 — sıkışan kapak ve somun: kavanozda metal kapak dışta, cam ağız içte; somun dışta, cıvata içte
      id: 'kavanoz', phase: 'partial', course: 'tunel',
      errors: ['E_KAPAK_YON', 'E_ICI_ISITTI', 'E_DISI_SOGUTTU'],
      predict: 'uzar', observe: [10, 20],
      // Turlar: iki araç da var; yalnız buz; yalnız sıcak su. Doğru cevap her turda değişir.
      conds: [{ swap: 0 }, { swap: 1, only: 1 }, { swap: 0, only: 0 }],
      // Dıştakini ısıtmak ya da içtekini soğutmak gevşetir.
      ...pairJob(() => [0, 3], (c, i, o) => (o === 2 ? 'E_DISI_SOGUTTU' : 'E_ICI_ISITTI')),
      fault: () => 'karanlik',
      ask: { n: 4, code: 'E_KAPAK_YON' },
    },
    { // 4 — top ve halka: biri geçsin, biri kalsın (hangisi, koşula göre değişir)
      id: 'halka', phase: 'independent', course: 'yarik',
      errors: ['E_DELIK_YON', 'E_TOP_BUYUDU', 'E_HALKA_DARALDI'],
      predict: 'uzar', observe: [10, 20],
      conds: [[1, 0], [0, 1], [1, 1], [0, 0]].map((want) => ({ want })),
      // Geçmesi için topu soğut (2) ya da halkayı ısıt (1); kalması için topu ısıt (0) ya da halkayı soğut (3).
      ...pairJob((c, i) => (c.want[i] ? [2, 1] : [0, 3]), (c, i, o) => (o % 2 ? 'E_HALKA_DARALDI' : 'E_TOP_BUYUDU')),
      fault: () => 'kapi',
      ask: { n: 4, code: 'E_DELIK_YON' },
    },
    { // 5 — yakıt: 200 litrelik bidonda benzin, 10 °C'de yaklaşık 2 litre genleşir. v: 176 + 2v litre.
      id: 'bidon', phase: 'independent', course: 'ucurum',
      errors: ['E_SIVI_YON', 'E_SIVI_TASTI', 'E_SIVI_EKSIK'],
      predict: 'uzar', observe: [10, 20],
      conds: [30, 50, 40, 60, 20].map((dT) => ({ dT })),
      // Kapalı bidon ağzına kadar doldurulmaz: ısındıktan sonra 196 L güvenlik çizgisi, üstü hava payı.
      ...markJob(0, 0, 12, (c) => 10 - c.dT / 10, 'E_SIVI_EKSIK', 'E_SIVI_TASTI'),
      shown: (v) => 176 + 2 * v,
      fault: (c, v) => (v > 10 - c.dT / 10 ? 'tasti' : 'yakit'),
      ask: { n: 3, code: 'E_SIVI_YON' },
    },
    { // 6 — balon tıkaç: yaklaşık 90 cm'lik balon 10 °C'de yaklaşık 1 cm genişler (hava, sabit basınca yakın).
      id: 'balon', phase: 'independent', course: 'yan',
      errors: ['E_GAZ_YON', 'E_AZ_SIS', 'E_COK_SIS'],
      predict: 'uzar', observe: [10, 20],
      conds: [{ delik: 90, dT: 30 }, { delik: 88, dT: 40 }, { delik: 92, dT: 20 }, { delik: 89, dT: 50 }, { delik: 91, dT: 60 }],
      ...markJob(80, 80, 96, (c) => c.delik - c.dT / 10, 'E_AZ_SIS', 'E_COK_SIS'),
      // Yuvarlanmış "10 °C'de 1 cm" sonucu da, gaz yasasıyla (20 °C'den başlayan hava) hesaplanan tam değer de doğrudur.
      judge(c, v) {
        const simple = c.delik - c.dT / 10, exact = Math.round(c.delik / Math.cbrt((293 + c.dT) / 293));
        return v === simple || v === exact ? null : v < Math.min(simple, exact) ? 'E_AZ_SIS' : 'E_COK_SIS';
      },
      fault: () => 'baca',
      ask: { n: 3, code: 'E_GAZ_YON' },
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
      // v: [levha cm, yakıt basamağı (176 + 2v litre), balon çapı − 70 cm]
      // Gece her şey soğur: benzin de büzülür; soğuduktan sonra 186 L çizgisinde kalmalı.
      right: (c) => pack([c.t[0] / 10, 5 + c.t[1] / 10, 20 + c.t[2] / 10], 32),
      ask: { n: 3, code: 'E_LIMAN_SIVI' },
      judge(c, v) {
        const d = digits(v, 32, 3), want = digits(this.right(c), 32, 3);
        const i = d.findIndex((x, k) => x !== want[k]);
        return i < 0 ? null : this.errors[i];
      },
      ready: () => true,
      limits: [[0, 12], [0, 12], [10, 26]],
      fault: () => 'liman',
    },
  ];
  window.ISLER = { JOBS, digits, pack };
})();
