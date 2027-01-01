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
  /** Nesnenin üstünde bir yer seçilir: testerenin keseceği çizgi, tüpteki bayrak. 0: henüz seçilmedi. */
  const spotJob = (max, right, judge) => ({ type: 'nokta', min: 0, max, start: () => 0, right, judge(c, v) { return v === right(c) ? null : judge(c, v, right(c)); }, ready: (v) => v > 0 });

  /** Üç kiriş, dört yuva: her basamak (tabanı 5) o kirişin konduğu yuva, 4: henüz rafta. */
  const LEN = [40, 80, 160];
  const grows = (dT, i) => (LEN[i] / 80) * (dT / 10); // santimetre: boy iki katsa uzama iki kat

  /** Parçalar ve istasyonlar: 0 ocak, 1 buz kovası, 2 olduğu gibi. */
  const NEED = { percin: 0, cember: 0, pim: 1, takoz: 2 };
  /** Sürgü yuvaları: ocak başına milimetre (deneyde görülür). */
  const PUSH = [2, 1, 0]; // alüminyum, çelik, tahta
  /** Boru parçaları: düz, küçük dirsek, büyük dirsek; verdikleri yer (cm). */
  const BEND = [0, 1, 3];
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
      id: 'ray', phase: 'partial', course: 'ray', inRide: true, twice: true,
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
      id: 'balon', phase: 'independent', course: 'yan', twice: true,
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
    { // 9 — gece köprüsü levhası: gece boşluk açılacak; levhayı o boyda kes
      id: 'levha', phase: 'partial', course: 'koy',
      errors: ['E_GECE_YON', 'E_KAPAK_KISA', 'E_KAPAK_UZUN'],
      predict: 'kisalir', observe: [10, 20],
      conds: [20, 40, 10, 30, 60, 50].map((dT) => ({ dT })),
      ...spotJob(12, (c) => c.dT / 10, (c, v, want) => (v < want ? 'E_KAPAK_KISA' : 'E_KAPAK_UZUN')),
      fault: (c, v) => (v < c.dT / 10 ? 'delik' : 'cikinti'),
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_GECE_YON' },
    },
    { // 10 — uzun kiriş, kısa kiriş: her kirişi uzayacağı kadar boşluğu olan yuvaya koy (zenginleştirme: boy etkisi)
      id: 'kiris', phase: 'partial', course: 'bogaz', enrich: true,
      errors: ['E_BOY_YON', 'E_BOY_ETKISI', 'E_BOY_ORAN'],
      predict: 'uzar', observe: [10, 20],
      lengths: LEN, grows,
      // gaps: dört yuvanın boşluğu (cm); biri fazladır.
      conds: [{ dT: 20, gaps: [4, 1, 3, 2] }, { dT: 40, gaps: [4, 8, 2, 6] }, { dT: 20, gaps: [2, 4, 8, 1] },
        { dT: 40, gaps: [2, 6, 4, 8] }, { dT: 20, gaps: [3, 2, 4, 1] }, { dT: 40, gaps: [2, 8, 4, 1] }],
      type: 'esle', max: 124, start: () => pack([4, 4, 4], 5),
      right: (c) => pack([0, 1, 2].map((i) => c.gaps.indexOf(grows(c.dT, i))), 5),
      judge(c, v) {
        if (v === this.right(c)) return null;
        const d = digits(v, 5, 3).map((b) => c.gaps[b]);
        // Uzun kirişe daha geniş boşluk verildiyse sıra doğru, miktar yanlıştır.
        return d[0] < d[1] && d[1] < d[2] ? 'E_BOY_ORAN' : 'E_BOY_ETKISI';
      },
      ready: (v) => { const d = digits(v, 5, 3); return d.every((x) => x < 4) && new Set(d).size === 3; },
      fault: () => 'cikinti',
    },
    { // 11 — perçin ustası: her parçayı doğru yere götür (ocak, buz, olduğu gibi), sonra çekiçle
      id: 'percin', phase: 'independent', course: 'atolye',
      errors: ['E_PERCIN_SOGUK', 'E_PARCA_YON', 'E_GEREKSIZ_ISI'],
      predict: 'uzar', observe: [10, 20],
      conds: [['percin', 'pim'], ['cember', 'takoz'], ['pim', 'percin'], ['takoz', 'cember'], ['percin', 'takoz'], ['pim', 'cember']].map((parts) => ({ parts })),
      type: 'istasyon', max: 15, start: () => 15, hits: 3,
      right: (c) => pack(c.parts.map((p) => NEED[p]), 4),
      judge(c, v) {
        const d = digits(v, 4, 2), i = d.findIndex((x, k) => x !== NEED[c.parts[k]]);
        if (i < 0) return null;
        return c.parts[i] === 'takoz' ? 'E_GEREKSIZ_ISI' : c.parts[i] === 'percin' ? 'E_PERCIN_SOGUK' : 'E_PARCA_YON';
      },
      ready: (v) => digits(v, 4, 2).every((x) => x < 3),
      fault: () => 'cokme',
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_PARCA_YON' },
    },
    { // 12 — krater kenarı: iki yuvaya birer çubuk koy, ocakları yak; iki sürgü de tam çentiğe gelsin
      id: 'mandal', phase: 'independent', course: 'krater', enrich: true,
      errors: ['E_MADDE_AYNI', 'E_ISI_AZ', 'E_ISI_COK'],
      predict: 'uzar', observe: [10, 20],
      // need: sol ve sağ sürgünün gitmesi gereken milimetre.
      conds: [[2, 1], [2, 4], [6, 3], [4, 0], [1, 2], [3, 6]].map((need) => ({ need })),
      // v: [sol çubuk, sağ çubuk (0 alüminyum, 1 çelik, 2 tahta, 3 boş), yanan ocak 0..3], taban 4.
      type: 'ocak', max: 63, start: () => pack([3, 3, 0], 4), push: PUSH,
      right(c) {
        for (let n = 1; n <= 3; n++) { const a = PUSH.findIndex((p) => p * n === c.need[0]), b = PUSH.findIndex((p) => p * n === c.need[1]); if (a >= 0 && b >= 0) return pack([a, b, n], 4); }
        return -1;
      },
      judge(c, v) {
        const [a, b, n] = digits(v, 4, 3), got = [PUSH[a] * n, PUSH[b] * n];
        if (got[0] === c.need[0] && got[1] === c.need[1]) return null;
        // Aynı çubuk iki yuvaya, gereken boylar farklıyken: maddeler aynı sanılmış.
        if (a === b && c.need[0] !== c.need[1]) return 'E_MADDE_AYNI';
        return got[0] + got[1] < c.need[0] + c.need[1] ? 'E_ISI_AZ' : 'E_ISI_COK';
      },
      ready: (v) => { const [a, b, n] = digits(v, 4, 3); return a < 3 && b < 3 && n > 0; },
      fault: () => 'kapi',
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_MADDE_AYNI' },
    },
    { // 13 — dirsekli boru: iki boruya, uzayacakları kadar yer veren dirsekler döşe (zenginleştirme: boy değişimine pay)
      id: 'boru', phase: 'independent', course: 'magara', enrich: true,
      errors: ['E_BORU_YON', 'E_DUZ_BORU', 'E_FAZLA_DIRSEK'],
      predict: 'uzar', observe: [10, 20],
      conds: [[40, 10], [20, 50], [30, 20], [50, 30], [10, 40]].map((dT) => ({ dT })),
      // v: 8 yuva (üstte 4, altta 4), taban 3: 0 düz, 1 küçük dirsek (1 cm), 2 büyük dirsek (3 cm).
      type: 'boru', max: 3 ** 8 - 1, start: () => 0, bend: BEND,
      room: (v) => { const d = digits(v, 3, 8); return [0, 4].map((o) => d.slice(o, o + 4).reduce((a, p) => a + BEND[p], 0)); },
      right: (c) => pack(c.dT.flatMap((dT) => { const n = dT / 10, big = Math.floor(n / 3), small = n - 3 * big; return [...Array(big).fill(2), ...Array(small).fill(1), ...Array(4 - big - small).fill(0)]; }), 3),
      judge(c, v) {
        const got = this.room(v), i = got.findIndex((g, k) => g !== c.dT[k] / 10);
        return i < 0 ? null : got[i] < c.dT[i] / 10 ? 'E_DUZ_BORU' : 'E_FAZLA_DIRSEK';
      },
      ready: (v) => v > 0,
      fault: () => 'buhar',
    },
    { // 14 — termometreni yap: iki gözlem çizgisine bakıp sıvının duracağı çizgiyi işaretle
      id: 'termo', phase: 'independent', course: 'orman',
      errors: ['E_SIVI_INER', 'E_OLCEK', 'E_OLCEK_KAYDI', 'E_OLCEK_ALCAK'],
      predict: 'uzar', observe: [10, 20],
      // 0 °C'de 2. çizgi, 50 °C'de 12. çizgi: her 10 °C iki çizgi.
      conds: [30, 60, 20, 70, 40, 10].map((T) => ({ T })),
      ...spotJob(16, (c) => 2 + c.T / 5, (c, v, want) => (v === c.T / 5 ? 'E_OLCEK_KAYDI' : v < want ? 'E_OLCEK_ALCAK' : 'E_OLCEK')),
      // Alçak bayrak erken uyarır (kapı kapanır); yüksek bayrakta kazan püskürür.
      fault: (c, v) => (v < 2 + c.T / 5 ? 'erken' : 'kazan'),
      ask: { n: 3, variants: 3, keys: [1, 0, 2], code: 'E_OLCEK' },
    },
    { // 15 — tramvay derzi: kışın bırakılan derzin yazdaki hâlini iki ucu sürükleyerek çiz
      id: 'derz', phase: 'independent', course: 'tramvay', enrich: true,
      errors: ['E_DERZ_ACILIR', 'E_CIZIM_MIKTAR'],
      // g: kışın derz (cm); len: sol ve sağ rayın boyu (m). Her 80 m, 10 °C ısınınca 1 cm uzar.
      conds: [[4, [80, 80], 10], [6, [80, 160], 10], [6, [80, 80], 20], [8, [160, 80], 20], [5, [40, 80], 20], [7, [80, 160], 20]].map(([g, len, dT]) => ({ g, len, dT })),
      // v: [sol ucun ilerlediği cm + 4, sağ ucun + 4], taban 16.
      type: 'ciz', max: 255, lo: -3, hi: 5, start: () => pack([4, 4], 16),
      right: (c) => pack(c.len.map((m) => (m / 80) * (c.dT / 10) + 4), 16),
      judge(c, v) { const d = digits(v, 16, 2).map((x) => x - 4); if (d.some((x) => x < 0)) return 'E_DERZ_ACILIR'; return v === this.right(c) ? null : 'E_CIZIM_MIKTAR'; },
      ready: (v) => digits(v, 16, 2).every((x) => x !== 4),
      fault: () => 'cikinti',
    },
    { // 16 — yanlış onarım: altı yerden genleşmeye yer bırakmayanları bul ve boşalt
      id: 'onar', phase: 'diagnostic', course: 'onarim',
      errors: ['E_HATAYI_BULAMADI', 'E_SAGLAMA_DOKUNDU'],
      // 0, 1 yol derzi; 2, 3 tel; 4, 5 bidon.
      conds: [[0, 2], [1, 5], [3, 4], [0, 5], [1, 2, 4], [3]].map((bad) => ({ bad })),
      type: 'onar', max: 63, start: () => 0,
      right: (c) => c.bad.reduce((a, i) => a | (1 << i), 0),
      judge(c, v) { const want = this.right(c); return v === want ? null : want & ~v ? 'E_HATAYI_BULAMADI' : 'E_SAGLAMA_DOKUNDU'; },
      ready: (v) => v > 0,
      fault: () => 'cokme',
    },
    { // 17 — sıkışan halka ve tapa: meşaleyi ya da buz spreyini doğru parçada yeterince tut
      id: 'mesale', phase: 'transfer', course: 'yar',
      errors: ['E_MILI_ISITTI', 'E_DELIK_KUCULUR', 'E_SURE', 'E_SURE_FAZLA'],
      // need: kurtulması için gereken saniye; only: eldeki tek araç (0 meşale, 1 sprey).
      conds: [
        [{ kind: 'ring', need: 2 }, { kind: 'plug', need: 1, only: 1 }], [{ kind: 'plug', need: 3 }, { kind: 'ring', need: 1, only: 0 }],
        [{ kind: 'ring', need: 1, only: 1 }, { kind: 'plug', need: 2, only: 0 }], [{ kind: 'ring', need: 3, only: 0 }, { kind: 'ring', need: 2, only: 1 }],
        [{ kind: 'plug', need: 2, only: 1 }, { kind: 'plug', need: 3, only: 0 }],
      ].map((items) => ({ items })),
      // v: iki parça; her biri 0 (dokunulmadı) ya da 1 + hedef*6 + araç*3 + (saniye-1). hedef: 0 dıştaki, 1 içteki.
      type: 'mesale', max: 168, start: () => 0,
      good(c, o) { if (!o) return false; const x = o - 1, target = Math.floor(x / 6), tool = Math.floor(x / 3) % 2; return target === tool && (c.only === undefined || tool === c.only) && (x % 3) + 1 === c.need; },
      right: (c) => pack(c.items.map((x) => { const k = x.only ?? 0; return 1 + k * 6 + k * 3 + x.need - 1; }), 13),
      judge(c, v) {
        const d = digits(v, 13, 2), i = d.findIndex((o, k) => !this.good(c.items[k], o));
        if (i < 0) return null;
        const x = d[i] - 1, target = Math.floor(x / 6), tool = Math.floor(x / 3) % 2;
        return target === 1 && tool === 0 ? 'E_MILI_ISITTI' : target === 0 && tool === 1 ? 'E_DELIK_KUCULUR' : (x % 3) + 1 > c.items[i].need ? 'E_SURE_FAZLA' : 'E_SURE';
      },
      ready: (v) => digits(v, 13, 2).every((x) => x > 0),
      fault: () => 'kapi',
    },
    { // 18 — gece ve gündüz: iki kirişe de öğle ve gece için tek aralık bırak
      id: 'tek', phase: 'advanced', course: 'fener', enrich: true,
      errors: ['E_TEK_DURUM', 'E_PAY_FAZLA'],
      // up: öğlen ısınma, down: gece soğuma (°C). 80 m kiriş her 10 °C’de 1 cm değişir; 160 m iki katı.
      conds: [[30, 10], [20, 20], [40, 10], [20, 30], [50, 20], [10, 40]].map(([up, down]) => ({ up, down })),
      type: 'tek', max: 143, hi: 11, start: () => 0,
      right: (c) => pack([c.up / 10, (2 * c.up) / 10], 12),
      judge(c, v) { const d = digits(v, 12, 2), want = digits(this.right(c), 12, 2); return v === this.right(c) ? null : d.some((x, i) => x < want[i]) ? 'E_TEK_DURUM' : 'E_PAY_FAZLA'; },
      ready: (v) => digits(v, 12, 2).every((x) => x > 0),
      fault: (c, v) => (digits(v, 12, 2).some((x, i) => x < ((i + 1) * c.up) / 10) ? 'cikinti' : 'delik'),
    },
    { // 19 — kanıtını seç: altı gözlem kaydından savunmayı destekleyen ikisini iliştir
      id: 'kanit', phase: 'transfer', course: 'kaptan', twice: true,
      errors: ['E_ALAKASIZ_KANIT'],
      conds: [
        { claim: 'derz', cards: ['boya', 'rayYaz', 'balonBuz', 'uzun', 'demirBuz', 'agirlik'], right: [1, 3] },
        { claim: 'bidon', cards: ['benzinGunes', 'tasSert', 'rayYaz', 'suSise', 'renk', 'balonBuz'], right: [0, 3] },
        { claim: 'balon', cards: ['uzun', 'balonBuz', 'benzinGunes', 'siseBalon', 'boya', 'demirBuz'], right: [1, 3] },
        { claim: 'tel', cards: ['telKis', 'agirlik', 'suSise', 'tasSert', 'demirBuz', 'renk'], right: [0, 4] },
        { claim: 'termo', cards: ['renk', 'demirBuz', 'suSise', 'balonBuz', 'uzun', 'benzinGunes'], right: [2, 5] },
        { claim: 'kapak', cards: ['kapakSu', 'boya', 'siseBalon', 'rayYaz', 'tasSert', 'agirlik'], right: [0, 3] },
      ],
      type: 'kanit', max: 63, start: () => 0,
      right: (c) => c.right.reduce((a, i) => a | (1 << i), 0),
      judge(c, v) { return v === this.right(c) ? null : 'E_ALAKASIZ_KANIT'; },
      ready: (v) => digits(v, 2, 6).reduce((a, b) => a + b, 0) === 2,
      fault: () => 'cokme',
    },
    { // 20 — son köprü (sınav): dört parçanın ucu uzar mı, kısalır mı, aynı mı kalır
      id: 'son', phase: 'exam', course: 'guverte',
      errors: ['E_SON_ISINMA', 'E_SON_SOGUMA', 'E_SIVI_AYNI', 'E_SON_AYNI', 'E_SON_MIKTAR'],
      conds: [
        [['beam', -1], ['pipe', 1], ['drum', 1], ['balloon', -1]], [['beam', 1], ['pipe', -1], ['drum', -1], ['balloon', 1]],
        [['beam', -1], ['pipe', 0], ['drum', 1], ['balloon', 1]], [['beam', 1], ['pipe', 1], ['drum', -1], ['balloon', 0]],
        [['beam', 0], ['pipe', -1], ['drum', 1], ['balloon', -1]], [['beam', -1], ['pipe', 1], ['drum', 0], ['balloon', 1]],
      ].map((p) => ({ parts: p.map(([kind, t]) => ({ kind, t })) })),
      // v: dört parça, taban 4: 0 seçilmedi, 1 uzar/yükselir/büyür, 2 kısalır/alçalır/küçülür, 3 aynı kalır.
      type: 'son', max: 255, start: () => 0,
      right: (c) => pack(c.parts.map((x) => (x.t > 0 ? 1 : x.t < 0 ? 2 : 3)), 4),
      judge(c, v) {
        const d = digits(v, 4, 4), want = digits(this.right(c), 4, 4), i = d.findIndex((x, k) => x !== want[k]);
        if (i < 0) return null;
        const t = c.parts[i].t;
        return t === 0 ? 'E_SON_AYNI' : c.parts[i].kind === 'drum' && d[i] === 3 ? 'E_SIVI_AYNI' : t < 0 ? 'E_SON_SOGUMA' : 'E_SON_ISINMA';
      },
      ready: (v) => digits(v, 4, 4).every((x) => x > 0),
      fault: () => 'buhar',
      // Yön doğruysa bir de miktar: kaç tane 10 °C, kaç kat boy.
      ask: { n: 4, variants: 3, code: 'E_SON_MIKTAR' },
    },
  ];
  window.ISLER = { JOBS, digits, pack };
})();
