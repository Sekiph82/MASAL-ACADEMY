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

  /** Üç şeyden birine dokunulan işler. v: 0..2, 3 henüz seçilmedi. */
  const pickJob = (right, code) => ({ type: 'pick', max: 3, start: () => 3, right, judge(c, v) { return v === right(c) ? null : code(c, v); }, ready: (v) => v < 3 });
  const SWELL = { hot: 1, cold: -1, same: 0 }; // balondaki hava: ısınır, soğur, değişmez
  const GROWTH = { alu: 23, bakir: 17, celik: 12, cam: 9 }; // 1 m'lik parça, 100 °C: milimetrenin onda biri
  const JOBS = [
    { // 1 — köprü: ısınan çelik kiriş
      id: 'kopru', phase: 'guided', course: 'ders', inRide: true,
      errors: ['E_YON', 'E_ARALIK_DAR', 'E_ARALIK_GENIS'],
      predict: 'uzar', observe: [10, 20],
      conds: [30, 50, 40, 60, 20, 70].map((dT) => ({ dT })),
      ...markJob(0, 0, 12, (c) => c.dT / 10, 'E_ARALIK_DAR', 'E_ARALIK_GENIS'),
      fault: (c, v) => (v < c.dT / 10 ? 'bukuldu' : 'aralik'),
      // Yazılı yeni durum (ders nesnesi yok): köprünün yol ek yeri. keys: her durumun doğru seçeneği.
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_YON' },
    },
    { // 2 — ray: güneşte ısınacak parçalardan hangisi ek yerinde sıkışır (gözlemden tahmin)
      id: 'ray', phase: 'partial', course: 'ray', inRide: true,
      errors: ['E_DERZ_EKSIK', 'E_DERZ_SICAKLIK', 'E_DERZ_BOSLUK'],
      predict: 'uzar', observe: [10, 20],
      // sun: parçanın aldığı güneş (1 gölge, 2 yarı gölge, 3 tam güneş) = uzama; gap: yanındaki boşluk (1 dar, 3 geniş).
      // Parça güneş sayısı kadar santimetre uzar (deneyde görülür); boşluk da santimetredir.
      // at: ikinci adımda sorulan ek yeri. Sıkışmayan bir yer de sorulur; cevap 0, 1, 2 ve 3 cm olabilir.
      conds: [{ sun: [1, 3, 2], gap: [2, 2, 2], at: 1 }, { sun: [2, 1, 3], gap: [2, 2, 1], at: 0 }, { sun: [3, 1, 2], gap: [0, 2, 3], at: 0 },
        { sun: [3, 3, 3], gap: [3, 3, 1], at: 2 }, { sun: [2, 2, 2], gap: [2, 1, 3], at: 2 }, { sun: [1, 2, 3], gap: [2, 3, 0], at: 2 }],
      ...pickJob((c) => c.sun.findIndex((s, i) => s > c.gap[i]), (c) => (new Set(c.sun).size === 1 ? 'E_DERZ_BOSLUK' : 'E_DERZ_SICAKLIK')),
      fault: () => 'ray_dar',
      // İkinci adım: sıkışan yerde kaç santimetre yer eksik (seçenek metni santimetrenin kendisi).
      ask: { n: 4, code: 'E_DERZ_EKSIK', right: (c) => Math.max(0, c.sun[c.at] - c.gap[c.at]) },
      // İki yanlıştan sonra küçük yönlendirmeli adım: tek bir ek yeri, başka sayılarla.
      guide: { n: 2, cases: [{ sun: 3, gap: 2 }, { sun: 1, gap: 2 }, { sun: 2, gap: 1 }, { sun: 2, gap: 3 }], right: (x) => (x.sun > x.gap ? 1 : 0) },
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
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_KAPAK_YON' },
    },
    { // 4 — top ve halka: biri geçsin, biri kalsın (hangisi, koşula göre değişir)
      id: 'halka', phase: 'independent', course: 'yarik',
      errors: ['E_DELIK_YON', 'E_TOP_BUYUDU', 'E_HALKA_DARALDI'],
      predict: 'uzar', observe: [10, 20],
      conds: [[1, 0], [0, 1], [1, 1], [0, 0]].map((want) => ({ want })),
      // Geçmesi için topu soğut (2) ya da halkayı ısıt (1); kalması için topu ısıt (0) ya da halkayı soğut (3).
      ...pairJob((c, i) => (c.want[i] ? [2, 1] : [0, 3]), (c, i, o) => (o % 2 ? 'E_HALKA_DARALDI' : 'E_TOP_BUYUDU')),
      fault: () => 'kapi',
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_DELIK_YON' },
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
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_SIVI_YON' },
    },
    { // 6 — balon tıkaç: taş sıcak, soğuk ya da aynı sıcaklıkta; hangi balon sonunda deliğe tam uyar?
      id: 'balon', phase: 'independent', course: 'yan',
      errors: ['E_GAZ_YON', 'E_AZ_SIS', 'E_COK_SIS'],
      predict: 'uzar', observe: [10, 20],
      // say: aynı fiziğin başka durumu (güneşte kızan taş, buz tutan taş, balonla aynı serinlik).
      conds: [{ env: 'hot' }, { env: 'cold' }, { env: 'same' }, { env: 'hot', say: 'sun' }, { env: 'cold', say: 'ice' }, { env: 'same', say: 'still' }],
      // v: 0 küçük, 1 tam delik boyunda, 2 büyük balon.
      ...pickJob((c) => 1 - SWELL[c.env], (c, v) => (v - 1 + SWELL[c.env] < 0 ? 'E_AZ_SIS' : 'E_COK_SIS')),
      fault: () => 'baca',
      // İkinci adım: aynı balonla başka bir durum (0 büyür, 1 küçülür, 2 aynı kalır, 3 önce büyür sonra küçülür).
      ask: { n: 4, variants: 4, keys: [1, 3, 2, 0], code: 'E_GAZ_YON' },
      guide: { n: 3, cases: [{ env: 'hot' }, { env: 'cold' }, { env: 'same' }], right: (x) => ({ hot: 0, cold: 1, same: 2 })[x.env] },
    },
    { // 7 — tel seçimi: dört maddeyi soğutup gözle, sonra üçünü büzülme miktarına göre sırala
      id: 'kablo', phase: 'independent', course: 'kablo', inRide: true,
      errors: ['E_SOGUMA_YON', 'E_TEL_SIRA_TERS', 'E_TEL_SIRA'],
      predict: 'kisalir', observe: [10, 20],
      conds: [{ set: ['alu', 'cam', 'bakir'], dir: 'azalan' }, { set: ['celik', 'alu', 'cam'], dir: 'artan' }, { set: ['bakir', 'celik', 'alu'], dir: 'artan' },
        { set: ['cam', 'bakir', 'celik'], dir: 'azalan' }, { set: ['bakir', 'alu', 'celik'], dir: 'artan' }, { set: ['cam', 'alu', 'celik'], dir: 'azalan' }],
      type: 'order', max: 63, start: () => 0,
      // v: dokunma sırası; her basamak (tabanı 4) o sırada seçilen telin numarası + 1.
      right: (c) => pack([0, 1, 2].sort((a, b) => (c.dir === 'artan' ? 1 : -1) * (GROWTH[c.set[a]] - GROWTH[c.set[b]])).map((i) => i + 1), 4),
      judge(c, v) {
        const want = this.right(c);
        if (v === want) return null;
        return v === pack(digits(want, 4, 3).reverse(), 4) ? 'E_TEL_SIRA_TERS' : 'E_TEL_SIRA';
      },
      ready: (v) => digits(v, 4, 3).every((d) => d > 0),
      fault: () => 'tel_koptu',
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_SOGUMA_YON' },
    },
    { // 8 — gece limanı: yardım yok; katı büzülür, sıvı genleşir, gaz büzülür
      id: 'liman', phase: 'exam', course: 'liman', inRide: true,
      errors: ['E_LIMAN_KAPAK', 'E_LIMAN_SIVI', 'E_LIMAN_BALON'],
      predict: null, observe: null,
      conds: [[30, 20, 40], [20, 40, 30], [50, 30, 20], [40, 50, 30], [60, 40, 50]].map((t) => ({ t })),
      type: 'uc', max: 32 ** 3 - 1,
      start: () => pack([0, 0, 20], 32),
      // v: [levha cm, yakıt basamağı (176 + 2v litre), balon çapı − 70 cm]
      // Gece her şey soğur: benzin de büzülür; soğuduktan sonra 186 L çizgisinde kalmalı.
      right: (c) => pack([c.t[0] / 10, 5 + c.t[1] / 10, 20 + c.t[2] / 10], 32),
      // Yardımsız yazılı yeni durum: sıvı, katı ya da gaz (tur numarasıyla döner).
      ask: { n: 4, variants: 3, code: ['E_LIMAN_SIVI', 'E_LIMAN_KAPAK', 'E_LIMAN_BALON'] },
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
