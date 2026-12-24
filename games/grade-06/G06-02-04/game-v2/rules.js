// Kuvvet Arenası v2 (G06-02-04) — SAF kurallar (DOM yok). GAME_CONTRACT v1 / Game-Anything kernel sözleşmesi:
// init/actions/apply/status/progress/phase/tags + solve/jumpTo (MASAL). Çekirdek bileşke seviyeleri L09–L17
// (content/v9/science/force-arena/tasks.json görev 053–106, hepsi özgün) + L11 bağımsız kökü + L30 sınavı.
// Dünya: buz arenası ve vinç (sürtünme yok — tasks.json kapsamı). Her kuvvet bir halat çekişidir; ok halat halkasından
// başlar, boyu = büyüklük (1 blok = 1 N); aynı yöndeki kuvvetler uç uca dizilir. Cevap dünyada eylemdir: kuvvet
// tutamacını kur → zıt blokları eşle → bileşke okunu sürükle (ya da bilinmeyen kuvveti kur) → BIRAK.
(() => {
  const GAME = 'G06-02-04';
  const KB = window.KA_BASICS; // temel seviyeler L01–L08 (basics.js)
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const MAXF = 20; const MAXN = 25; const MAXN_Y = 20; // tek kuvvet ≤ 20 N (kadran 0–20); bileşke tahmini ±25 / ±20
  const maxNet = (T) => (T.axis === 'y' ? MAXN_Y : MAXN);

  // ============================================================ FİZİK (nitel 6. sınıf modeli, sürtünmesiz öteleme)
  // Net kuvvet 0 → hız değişmez (duran durur). Net ≠ 0 → net yönünde düzgün hızlanır: x = ½·K·F·t².
  const PHYS = { K: { x: 0.12, y: 0.038 }, T: 2.6, DT: 0.3, LIM: { x: [-6.5, 6.5], y: [-2.8, 2.9] } };
  function simulate(net, axis = 'x', T = PHYS.T) {
    const [lo, hi] = PHYS.LIM[axis];
    const pos = (t) => Math.max(lo, Math.min(hi, 0.5 * PHYS.K[axis] * net * t * t));
    const marks = [];
    for (let t = PHYS.DT; t <= T + 1e-9; t += PHYS.DT) marks.push(+pos(t).toFixed(4));
    return { pos, end: pos(T), marks, moving: net !== 0, dir: Math.sign(net) };
  }

  // ============================================================ İÇERİK
  // forces: işaretli N (+x sağa / +y yukarı). mode 'net' (bileşkeyi tahmin et) | 'find' (bilinmeyen kuvvet(ler)i kur, hedef bileşke goal).
  // setup: student|preset|auto · pair: student|demo|hint|none · from: değişim görevinde başlangıç değerleri · net0: düzeltilecek yanlış ok
  // find: unk (bilinmeyen yuvalar), free (yön de seçilir), pick (robot bağla/çöz), flip (yön çevir), init, nz (sıfır olamaz),
  // onlyOne (yalnız bir kuvvet değişir), combos (farklı kombinasyon sayısı), sols (çözücü için geçerli çözümler), bal (denge).
  // claim: koşudan sonra iddia sınama (seçenekler, doğru, hata kodu). alts: bağımsız yanlışta gelen farklı sayılı özgün varyantlar.
  // L11 görevleri (dilim) — birim testleri ve L11-B havuzu bunlara bağlı.
  const TASKS = [
    { id: '065', phase: 'model', axis: 'x', forces: [7, -4], setup: 'auto', pair: 'demo', narrate: true },
    { id: '066', phase: 'guided', axis: 'x', forces: [3, -7], setup: 'student', pair: 'student' },
    { id: '069', phase: 'guided', axis: 'x', forces: [9, -11], setup: 'student', pair: 'student', teams: true },
    { id: '067', phase: 'partial', axis: 'y', forces: [9, -4], setup: 'student', pair: 'hint', eq: true },
    { id: '068', phase: 'independent', axis: 'y', forces: [6, -14], setup: 'preset', pair: 'none' },
    { id: '070', phase: 'independent', axis: 'x', forces: [10, -4], setup: 'preset', pair: 'student' },
  ].map((t) => ({ ...t, lv: 11 }));
  const VARIANTS = [
    { id: 'v1', base: '070', axis: 'x', forces: [11, -4] },
    { id: 'v2', base: '068', axis: 'y', forces: [5, -15] },
    { id: 'v3', base: '070', axis: 'x', forces: [4, -13], teams: true },
    { id: 'v4', base: '068', axis: 'y', forces: [12, -1] },
  ].map((v) => ({ ...v, lv: 11, phase: 'independent', setup: 'preset', pair: 'none', variant: true }));
  const IND_POOLS = [['v4', 'v3'], ['068', '070'], ['v2', 'v1']];
  // Çekirdek bileşke seviyeleri (GDD-v2 §Aşama 2 adım 2). Sayılar görev metniyle birebir (birim testi denetler).
  const CORE = [
    // L09 Aynı yönlü iki kuvvet: oklar uç uca → bileşke = toplam, yön aynı
    { id: '053', lv: 9, phase: 'model', forces: [3, 4], setup: 'auto', pair: 'demo', narrate: true },
    { id: '054', lv: 9, phase: 'guided', forces: [-5, -6], setup: 'student', pair: 'none' },
    { id: '055', lv: 9, phase: 'guided', axis: 'y', forces: [8, 7], pair: 'none' },
    { id: '056', lv: 9, phase: 'partial', forces: [2, 9], setup: 'student', pair: 'none', eq: true },
    { id: '057', lv: 9, phase: 'independent', forces: [6, 6], pair: 'none', equiv: true, alts: [{ forces: [5, 8] }, { forces: [-7, -4] }] },
    { id: '058', lv: 9, phase: 'transfer', forces: [5, 1], pair: 'none', claim: { opts: ['yes', 'no'], ok: 'no', code: 'E_SAME_SUB' } },
    // L10 Aynı yönde eksik kuvvet: hedef bileşkeye ulaşmak için ikinci kuvveti kur
    { id: '059', lv: 10, phase: 'model', mode: 'find', forces: [9, 6], unk: [1], goal: 15, demo: true },
    { id: '060', lv: 10, phase: 'guided', mode: 'find', axis: 'y', forces: [10, 14], unk: [1], goal: 24 },
    { id: '061', lv: 10, phase: 'guided', mode: 'find', forces: [8, 10], unk: [0, 1], goal: 18, combos: 2, sols: [[8, 10], [6, 12]] },
    { id: '062', lv: 10, phase: 'partial', mode: 'find', forces: [4, 7, 5], unk: [0, 1, 2], pick: true, goal: 11, sols: [[4, 7, 0]] },
    { id: '063', lv: 10, phase: 'independent', forces: [8, 3], pair: 'none', net0: 5, alts: [{ forces: [9, 4], net0: 5 }, { forces: [-7, -5], net0: -2 }] },
    { id: '064', lv: 10, phase: 'transfer', forces: [12, 5], pair: 'none', claim: { opts: ['c17', 'c12', 'c7', 'flip'], ok: 'c12', code: 'E_SAME_SUB' } },
    // L12 Zıt kuvvet değişince bileşke
    { id: '071', lv: 12, phase: 'model', forces: [12, -8], from: [12, -5], setup: 'student', pair: 'student', narrate: true },
    { id: '072', lv: 12, phase: 'guided', forces: [13, -10], from: [6, -10], setup: 'student', pair: 'student' },
    { id: '073', lv: 12, phase: 'guided', forces: [9, -9], pair: 'student' },
    { id: '074', lv: 12, phase: 'partial', forces: [14, -6], pair: 'hint', net0: 20 },
    { id: '075', lv: 12, phase: 'independent', forces: [6, -4], pair: 'none', claim: { opts: ['always', 'onlyEqual'], ok: 'onlyEqual', code: 'E_BAL_ZERO' }, alts: [{ forces: [5, -3] }] },
    { id: '076', lv: 12, phase: 'transfer', mode: 'find', forces: [7, -11], unk: [1], goal: -4 },
    // L13 Çoklu kuvvet: önce her yönü topla, sonra farkı al
    { id: '077', lv: 13, phase: 'model', forces: [2, 4, 6], setup: 'auto', pair: 'demo', narrate: true },
    { id: '078', lv: 13, phase: 'guided', forces: [5, 7, -4], pair: 'student' },
    { id: '079', lv: 13, phase: 'guided', forces: [10, -3, -9], pair: 'student' },
    { id: '080', lv: 13, phase: 'partial', forces: [4, 6, -2, -5], pair: 'hint', eq: true },
    { id: '081', lv: 13, phase: 'independent', axis: 'y', forces: [8, 6, -5, -4], pair: 'none', alts: [{ forces: [7, 5, -6, -3] }, { forces: [4, 9, -2, -5] }] },
    { id: '082', lv: 13, phase: 'transfer', forces: [3, 7, -4, -6], pair: 'none', alts: [{ forces: [2, 8, -3, -5] }] },
    // L14 Bileşke = tek eşdeğer kuvvet
    { id: '083', lv: 14, phase: 'model', forces: [4, 5, 6], setup: 'auto', pair: 'demo', equiv: true, narrate: true },
    { id: '084', lv: 14, phase: 'guided', forces: [8, 3, -5], pair: 'student', equiv: true },
    { id: '085', lv: 14, phase: 'guided', forces: [4, -5, -7], pair: 'student', equiv: true },
    { id: '086', lv: 14, phase: 'partial', forces: [7, -7], pair: 'hint', net0: 5, equiv: true },
    { id: '087', lv: 14, phase: 'independent', mode: 'find', forces: [5, 3], unk: [0, 1], free: true, goal: 8, combos: 2, sols: [[5, 3], [12, -4]], alts: [{ goal: 6, forces: [4, 2], sols: [[4, 2], [9, -3]] }] },
    { id: '088', lv: 14, phase: 'transfer', forces: [6, -2], pair: 'none', claim: { opts: ['same', 'dirDiff'], ok: 'dirDiff', code: 'E_OPP_DIR' } },
    // L15 Bileşke tasarımı
    { id: '089', lv: 15, phase: 'model', mode: 'find', forces: [6, -2, 6], unk: [2], goal: 10, demo: true },
    { id: '090', lv: 15, phase: 'guided', mode: 'find', forces: [18, -9], unk: [0, 1], init: [18, -12], goal: 9, onlyOne: true, sols: [[18, -9]] },
    { id: '091', lv: 15, phase: 'guided', forces: [3, 5, 7, -4, -6], pair: 'student' },
    { id: '092', lv: 15, phase: 'partial', mode: 'find', forces: [6, -2, 4, -4], unk: [2, 3], free: true, nz: [2, 3], goal: 4 },
    { id: '093', lv: 15, phase: 'independent', mode: 'find', forces: [7, 5, 0], unk: [0, 1, 2], free: true, goal: 12, combos: 3, sols: [[7, 5, 0], [15, -3, 0], [8, 6, -2]], alts: [{ goal: 10, forces: [6, 4, 0], sols: [[6, 4, 0], [13, -3, 0], [7, 5, -2]] }] },
    { id: '094', lv: 15, phase: 'transfer', mode: 'find', forces: [4, 6, -10], unk: [0, 1, 2], flip: true, init: [4, 6, 10], goal: 0 },
    // L16 Dengeleyici kuvvet: bileşkeye eşit büyüklükte, zıt yönde
    { id: '095', lv: 16, phase: 'model', mode: 'find', forces: [8, -8], unk: [1], free: true, bal: true, goal: 0, demo: true },
    { id: '096', lv: 16, phase: 'guided', mode: 'find', forces: [-13, 13], unk: [1], free: true, bal: true, goal: 0 },
    { id: '097', lv: 16, phase: 'guided', mode: 'find', axis: 'y', forces: [9, -9], unk: [1], free: true, bal: true, goal: 0 },
    { id: '098', lv: 16, phase: 'partial', mode: 'find', forces: [12, -5, -7], unk: [2], free: true, bal: true, goal: 0 },
    { id: '099', lv: 16, phase: 'independent', mode: 'find', forces: [10, -10], unk: [1], free: true, bal: true, goal: 0, init: [10, 10], alts: [{ forces: [7, -7], init: [7, 7] }, { forces: [-12, 12], init: [-12, -12] }] },
    { id: '100', lv: 16, phase: 'transfer', mode: 'find', forces: [5, -2, -3], unk: [1, 2], free: true, bal: true, nz: [1, 2], goal: 0 },
    // L17 Bileşkeden bilinmeyen kuvvet
    { id: '101', lv: 17, phase: 'model', mode: 'find', forces: [8, 12], unk: [1], goal: 20, demo: true },
    { id: '102', lv: 17, phase: 'guided', mode: 'find', forces: [15, -9], unk: [1], goal: 6 },
    { id: '103', lv: 17, phase: 'guided', mode: 'find', forces: [-14, 10], unk: [1], goal: -4 },
    { id: '104', lv: 17, phase: 'partial', mode: 'find', forces: [7, 5, -12], unk: [2], goal: 0 },
    { id: '105', lv: 17, phase: 'independent', mode: 'find', forces: [10, -3, -9], unk: [2], goal: -2, alts: [{ forces: [9, -2, -11], goal: -4 }, { forces: [-8, 3, 11], goal: 6 }] },
    { id: '106', lv: 17, phase: 'transfer', mode: 'find', forces: [6, -10], unk: [1], goal: -4 },
  ].map((t) => ({ axis: 'x', setup: 'preset', pair: 'none', mode: 'net', ...t }));
  // varyantlar: bağımsız/aktarım görevinde yanlış → aynı türden farklı sayılı özgün görev (metin oyun içinde üretilir)
  const ALTS0 = CORE.flatMap((t) => (t.alts || []).map((a, k) => ({ ...t, sols: undefined, init: undefined, ...a, id: `${t.id}a${k + 1}`, base: t.id, alt: true, variant: true, alts: undefined })));
  const ALTS = [...ALTS0, ...KB.ALTS];
  // Sınav: tasks.json seviye 30'daki özgün bağımsız ölçme görevlerinden tek sayısal cevaplı olanlar (MEB sorusu değil). Dünya sahnesi yok, ipucu yok.
  const EXAM = [
    { id: '184', axis: 'ew', forces: [18, -11], kind: 'pair' },
    { id: '185', axis: 'x', forces: [7, 9, -4, -6], kind: 'multi', code: 'E_MULTI_CALC' },
    { id: '187', axis: 'x', forces: [14, -19], ans: -19, kind: 'unknown', code: 'E_UNKNOWN' },
    { id: '186', axis: 'x', forces: [-15], ans: 15, kind: 'balancer', code: 'E_BAL_SAME' },
  ].map((e) => ({ ...e, phase: 'exam', exam: true }));
  // Sınav: denge/hareket ve bilimsel süreç — iddia + kanıt cümlesi kurma (rakam değil). Her yuva yanlışı kendi onarım seviyesine gider.
  // Konu başına iki özgün soru: tohuma göre biri sorulur, yanlışsa öteki tekrar ölçümde gelir (farklı soruyla yeniden ölçme).
  const cq = (id, topic, slots, ok, codes) => ({ id, topic, kind: `cq-${topic}`, cq: true, slots, ok, codes, forces: [], axis: 'x', phase: 'exam', exam: true });
  const EXAM_CQ = [
    cq('188', 'bal', { c: ['startR', 'stay', 'startL'], r: ['r10', 'zero', 'r20'] }, { c: 'stay', r: 'zero' }, { c: 'E_BAL_ZERO', r: 'E_BAL_ZERO' }),
    cq('189', 'bal', { c: ['stop', 'slower', 'const'], r: ['zero', 'needF', 'r16'] }, { c: 'const', r: 'zero' }, { c: 'E_ZERO_STOP', r: 'E_ZERO_STOP' }),
    cq('190', 'mot', { c: ['faster', 'const', 'slower'], r: ['l8', 'r8', 'r20'] }, { c: 'slower', r: 'l8' }, { c: 'E_DIR_MOTION', r: 'E_OPP_IGNORE' }),
    cq('191', 'mot', { c: ['turn', 'stopStay', 'slowStopRight'], r: ['sameDir', 'oppDir', 'noF'] }, { c: 'slowStopRight', r: 'oppDir' }, { c: 'E_REVERSE_NOW', r: 'E_DIR_MOTION' }),
    cq('195', 'sci', { i: ['change', 'force', 'mass'], d: ['force', 'mass', 'change'] }, { i: 'force', d: 'change' }, { i: 'E_CONTROL', d: 'E_CONTROL' }),
    cq('196', 'sci', { c: ['yes', 'no'], r: ['bigF', 'twoVar', 'heavy'] }, { c: 'no', r: 'twoVar' }, { c: 'E_CONTROL', r: 'E_CONTROL' }),
  ];
  const EXAM_VARIANTS = [
    { id: 'x1', axis: 'x', forces: [5, -13], kind: 'pair' },
    { id: 'x2', axis: 'x', forces: [6, 8, -3, -5], kind: 'multi', code: 'E_MULTI_CALC' },
    { id: 'x3', axis: 'x', forces: [9, -16], ans: -16, kind: 'unknown', code: 'E_UNKNOWN' },
    { id: 'x4', axis: 'x', forces: [12, -12], kind: 'zero', code: 'E_BAL_ZERO' },
  ].map((e) => ({ ...e, phase: 'exam', exam: true, variant: true }));
  const lvT = (n) => ({ n, id: LV(n), phase: 'guided', titleKey: `lv.t${String(n).padStart(2, '0')}` });
  const LEVELS = [
    lvT(1), lvT(2), lvT(3), lvT(4), lvT(5), lvT(6), lvT(7), lvT(8), lvT(9), lvT(10),
    { n: 11, id: LV(11), phase: 'guided', title: 'Zıt yönlü kuvvet farkı', titleKey: 'lv.learn' },
    { n: 11, id: `${LV(11)}-B`, phase: 'independent', title: 'Zıt yönlü kuvvet farkı · Tek başına', titleKey: 'lv.indep' },
    lvT(12), lvT(13), lvT(14), lvT(15), lvT(16), lvT(17),
    lvT(18), lvT(19), lvT(20), lvT(21), lvT(22), lvT(23), lvT(24), lvT(25), lvT(26), lvT(27), lvT(28), lvT(29), // hareket ve bilimsel süreç (motion.js)
    { n: 30, id: LV(30), phase: 'exam', title: 'Bağımsız sınav (özgün sorular)', titleKey: 'lv.exam' },
  ];
  const L11 = LEVELS.findIndex((l) => l.id === LV(11));
  const pickPool = (seed) => IND_POOLS[((Math.floor(Number(seed) || 0) % 3) + 3) % 3];
  function buildQueue(seed) {
    const q = [];
    LEVELS.forEach((L, li) => {
      if (L.phase === 'exam') {
        const sd = Math.floor(Number(seed) || 0); const off = ((sd % EXAM.length) + EXAM.length) % EXAM.length; // tohuma göre bir soru dışarıda kalır ve sıra döner
        const num = EXAM.map((_, k) => EXAM[(k + off) % EXAM.length]).slice(0, EXAM.length - 1);
        const cqs = ['bal', 'mot', 'sci'].map((tp) => EXAM_CQ.filter((x) => x.topic === tp)[((sd % 2) + 2) % 2]);
        [num[0], cqs[0], num[1], cqs[1], num[2], cqs[2]].forEach((e) => q.push({ ...e, li }));
      } else if (L.id === LV(11)) TASKS.filter((t) => !INDEPENDENT_IDS.has(t.id)).forEach((t) => q.push({ ...t, li }));
      else if (L.id === `${LV(11)}-B`) { const all = [...TASKS, ...VARIANTS]; pickPool(seed).forEach((id) => q.push({ ...all.find((t) => t.id === id), li })); }
      else [...KB.TASKS, ...CORE].filter((t) => t.lv === L.n).forEach((t) => q.push({ ...t, li }));
    });
    return q;
  }
  // Hata kodları ve onarım seviyeleri (sınav raporu ve tekrar yönlendirmesi)
  // Planlanan onarım seviyesi henüz oyunda yoksa en yakın kurulu seviyeye yönlendir (kurulunca kendiliğinden asıl hedefe döner).
  const BUILT = new Set(LEVELS.map((L) => L.n).filter((n) => n != null));
  const FALLBACK = { 18: 16, 20: 16 }; // denge (L18) / başlangıçta dengesiz (L20) → dengeleyici kuvvet L16
  const route = (n) => LV(BUILT.has(n) ? n : FALLBACK[n]);
  const ERROR_TO_LEVEL = { E_OPP_ADD: LV(11), E_OPP_IGNORE: LV(11), E_OPP_CALC: LV(11), E_OPP_DIR: LV(6), E_UNBAL_START: route(20),
    E_MULTI_CALC: LV(13), E_UNKNOWN: LV(17), E_BAL_ZERO: route(18), E_SAME_SUB: LV(9), E_SAME_CALC: LV(9), E_FIND_SUM: LV(10), E_PICK: LV(10),
    E_DESIGN_SAME: LV(15), E_DESIGN_ZERO: LV(15), E_ONLY_ONE: LV(15), E_BAL_SAME: LV(16), E_BAL_MAG: LV(16),
    ...Object.fromEntries(Object.entries(KB.ERR).map(([k, n]) => [k, LV(n)])) };
  const INDEPENDENT_IDS = new Set(['068', '070']);
  const INDEPENDENT = new Set(['independent', 'transfer', 'exam', 'assessment']);
  const MAX_VARIANTS = 3;

  const sideSums = (fs) => fs.reduce((s, f) => { if (f > 0) s[0] += f; else s[1] -= f; return s; }, [0, 0]);
  const answer = (T) => (T.ans != null ? T.ans : T.mode === 'find' ? T.goal : T.forces.reduce((a, b) => a + b, 0));
  /** Bileşke tahmini için hata sınıflaması (yalnız yanlışta çağrılır). */
  function classify(T, n) {
    const ans = answer(T); const [P, N] = sideSums(T.forces); const mags = T.forces.map(Math.abs);
    if (n === 0 && ans !== 0) return 'E_UNBAL_START';
    if (ans === 0) return 'E_BAL_ZERO';
    if (!P || !N) { // aynı yönlü
      if (n === -ans) return 'E_OPP_DIR';
      if (mags.length === 2 && Math.abs(n) === Math.abs(mags[0] - mags[1])) return 'E_SAME_SUB';
      return mags.length > 2 ? 'E_MULTI_CALC' : 'E_SAME_CALC';
    }
    if (Math.abs(n) === P + N) return 'E_OPP_ADD';
    if (n === -ans) return 'E_OPP_DIR';
    if (mags.length > 2) return 'E_MULTI_CALC';
    if (Math.abs(n) === Math.max(P, N)) return 'E_OPP_IGNORE';
    return 'E_OPP_CALC';
  }

  const small = (T) => (T.basic ? 0 : Math.min(...sideSums(T.forces)));
  const big = (T) => Math.max(...sideSums(T.forces));
  /** Seçenek sırası: tohum + görev + yuva ile karıştırılır (doğru cevabın yeri sabit değil; aynı oturumda aynı kalır). */
  const hash = (str) => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; };
  function order(S, slot, arr, T = task(S)) { let h = hash(`${S.seed}/${T.id}/${slot}`); const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { h = hash(`${h}:${i}`); const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const eqOp = (T) => (small(T) === 0 ? '+' : '-');
  // kısmi görev denklem kartları: aynı yönlü □ + □ = □; zıt/çoklu □ − □ = □ (yön toplamları) — artan sıra, konum ipucu yok
  const eqNeed = (T) => { if (eqOp(T) === '+') { const [a, b] = T.forces.map(Math.abs); return [Math.max(a, b), Math.min(a, b), a + b]; } return [big(T), small(T), big(T) - small(T)]; };
  const eqTiles = (T) => { const [a, b, c] = eqNeed(T); return [...new Set([a, b, c, eqOp(T) === '+' ? a - b : a + b])].sort((x, y) => x - y); };
  // G7 yöntem kurma (seçmek değil üretmek): görev türüne göre boşluklu cümle; her kutu iki seçenek arasında değişir
  const WHY = {
    opp: { slots: { a: ['big', 'small'], op: ['plus', 'minus'], b: ['big', 'small'], dir: ['big', 'small'] }, ok: { a: 'big', op: 'minus', b: 'small', dir: 'big' },
      code: (w) => (w.op === 'plus' ? 'E_OPP_ADD' : w.dir !== 'big' ? 'E_OPP_DIR' : w.a === w.b ? 'E_OPP_IGNORE' : 'E_OPP_CALC') },
    same: { slots: { op: ['diff', 'sum'], dir: ['opp', 'same'] }, ok: { op: 'sum', dir: 'same' }, code: (w) => (w.op !== 'sum' ? 'E_SAME_SUB' : 'E_OPP_DIR') },
    multi: { slots: { s1: ['sub', 'add'], s2: ['sum', 'diff'], dir: ['small', 'big'] }, ok: { s1: 'add', s2: 'diff', dir: 'big' }, code: (w) => (w.s1 !== 'add' ? 'E_MULTI_CALC' : w.s2 !== 'diff' ? 'E_OPP_ADD' : 'E_OPP_DIR') },
    find: { slots: { a: ['known', 'goal'], op: ['plus', 'minus'], b: ['goal', 'known'] }, ok: { a: 'goal', op: 'minus', b: 'known' }, code: (w) => (w.op === 'plus' ? 'E_FIND_SUM' : 'E_UNKNOWN') },
    bal: { slots: { mag: ['neq', 'eq'], dir: ['same', 'opp'] }, ok: { mag: 'eq', dir: 'opp' }, code: (w) => (w.dir !== 'opp' ? 'E_BAL_SAME' : 'E_BAL_MAG') },
    ...KB.WHY,
  };
  function whyKind(T) {
    if (T.why) return T.why;
    if (T.mode === 'find') return T.bal || T.flip ? 'bal' : T.combos || T.pick || T.unk.length > 1 ? 'multi' : 'find';
    const [P, N] = sideSums(T.forces); if (!P || !N) return 'same';
    return T.forces.length > 2 ? 'multi' : 'opp';
  }
  const WHY_SLOTS = WHY.opp.slots; // geriye uyum (L11)
  const level = (S) => LEVELS[(S.queue[S.ti] || S.queue[S.queue.length - 1]).li];
  const levelSpan = (S, li = task(S).li) => { const a = S.queue.findIndex((q) => q.li === li); let b = a; while (b + 1 < S.queue.length && S.queue[b + 1].li === li) b++; return [a, b]; };
  const task = (S) => S.queue[S.ti];
  const independent = (S) => INDEPENDENT.has(task(S).phase);
  const maxHint = (S) => (S.pre ? 0 : independent(S) ? 1 : 3); // ön testte ipucu yok (yardımlı çözüm ustalık sayılmaz)
  const pairOpen = (S) => { const T = task(S); return small(T) > 0 && (T.pair === 'student' || (T.pair === 'hint' && S.taskHint >= 2)); };
  const isFind = (T) => T.mode === 'find';
  const sv = (S, i) => S.sg[i] * S.vals[i];
  const netOf = (S) => S.vals.reduce((a, v, i) => a + S.sg[i] * v, 0);
  const sols = (T) => T.sols || [T.forces];
  const comboKey = (S, T) => T.unk.map((i) => sv(S, i)).filter((v) => v).sort((a, b) => a - b).join(',');
  function emit(S, ev) { S.events.push(ev); }

  const bstep = (S, T = task(S)) => T.steps[S.b.si];
  const OBJ = { crate: 'sandık', car: 'araba', cart: 'alışveriş arabası', bike: 'bisiklet', elevator: 'asansör' };
  const coreObj = (T) => (T.axis === 'y' ? 'yük' : 'sandık');
  const objName = (T) => OBJ[T.obj] || 'cisim'; // geri bildirimde dünyadaki nesnenin adı
  function basicReset(S, T) {
    S.sg = []; S.vals = []; S.paired = true; S.pairs = 0; S.explained = false; S.claimed = false; S.combos = []; S.net = 0; S.result = null; S.taskHint = 0; S.taskWrong = false; S.lastError = null; S.tries = 0; S.sameTries = 0;
    S.why = Object.fromEntries(Object.keys(WHY[whyKind(T)].slots).map((k) => [k, null])); S.eq = { s: [null, null, null], dir: 0 }; S.exam = { mag: '', dir: 0 };
    S.b = { si: 0, st: KB.stepInit(T.steps[0]) }; S.stage = T.demo ? 'demo' : 'act';
    S.feedback = { key: T.alt ? 'intro.alt' : `intro.${T.id}`, tone: 'info' };
  }
  /** Temel görevde adım bitti: sonraki adım → iddia → yöntem (bağımsız) → görev sonu. */
  function basicAdvance(S, T) {
    S.result = null;
    { const s0 = bstep(S, T); S.b.log = [...(S.b.log || []), { t: s0.t, st: JSON.parse(JSON.stringify(S.b.st)), rl: s0.t === 'mv' ? KB.sides(s0, S.b.st) : null }]; } // veri tablosu: önceki adımların kaydı
    if (S.b.si + 1 < T.steps.length) { S.b.si += 1; S.b.st = KB.stepInit(bstep(S, T)); S.stage = 'act'; S.feedback = { key: `step.b.${T.base || T.id}.${S.b.si}`, tone: 'info' }; return; }
    if (T.claim && !S.claimed) { S.stage = 'claim'; S.feedback = { key: `claim.${T.base || T.id}.q`, tone: 'info' }; return; }
    if (independent(S) && !S.explained) { S.stage = 'explain'; S.feedback = { key: S.taskWrong ? 'fb.explainW' : T.steps.some((q) => q.t === 'mv' && q.pred) ? 'fb.explain' : 'fb.explainOk', tone: 'info' }; return; }
    finishTask(S);
  }
  function resetTask(S) {
    const T = task(S); S.b = null;
    if (T.basic) return basicReset(S, T);
    S.sg = T.forces.map((f, i) => (T.init ? Math.sign(T.init[i]) || 1 : T.flip ? 1 : Math.sign(f) || 1));
    if (isFind(T)) S.vals = T.forces.map((f, i) => (!T.unk.includes(i) ? Math.abs(f) : T.init ? Math.abs(T.init[i]) : T.flip ? Math.abs(f) : 0));
    else S.vals = T.forces.map((f, i) => (T.from ? Math.abs(T.from[i]) : T.setup === 'student' ? 0 : Math.abs(f)));
    S.paired = T.pair === 'auto'; S.pairs = S.paired ? small(T) : 0; S.explained = false; S.claimed = false; S.combos = [];
    S.why = Object.fromEntries(Object.keys(WHY[whyKind(T)].slots).map((k) => [k, null])); S.eq = { s: [null, null, null], dir: 0 }; S.sameTries = 0;
    S.net = T.net0 != null ? T.net0 : 0; S.result = null; S.taskHint = 0; S.taskWrong = false; S.lastError = null; S.tries = 0;
    S.stage = T.exam ? 'exam' : isFind(T) ? (T.demo ? 'demo' : 'find') : T.setup === 'student' ? 'setup' : T.pair === 'demo' ? 'demo' : T.pair === 'student' && small(T) > 0 ? 'pair' : 'net';
    S.exam = { mag: '', dir: 0, sel: {} };
    S.feedback = T.exam ? { key: 'fb.exam', tone: 'info' } : { key: T.alt ? 'intro.alt' : `intro.${T.id}`, tone: 'info' };
  }
  function attempt(S, correct, code, response, stepId = 'net') {
    if (!correct) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; S.lastError = { code }; } else S.lastError = null;
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: task(S).id, stepId, correct, errorCode: correct ? null : code, hintLevel: Math.min(3, S.taskHint), response: String(response) } });
  }
  function afterSetup(S) {
    const T = task(S);
    if (T.eq) { S.stage = 'eq'; S.feedback = { key: eqOp(T) === '+' ? 'fb.eqStartSum' : 'fb.eqStart', tone: 'ok' }; } else if (T.pair === 'student' && small(T) > 0) { S.stage = 'pair'; S.feedback = { key: 'fb.setupOkPair', tone: 'ok' }; } else { S.stage = 'net'; S.feedback = { key: small(T) ? 'fb.setupOk' : 'fb.setupOkSame', tone: 'ok' }; }
  }
  /** Bilinmeyen kuvvet görevinde yanlışın nedeni (dünyada: sandık hedef bayrağına gitmez). */
  function findCode(T, S, net) {
    const known = T.forces.reduce((a, f, i) => a + (T.unk.includes(i) ? 0 : f), 0);
    if (T.bal || T.flip) { const ks = Math.sign(known); return ks && T.unk.some((i) => S.vals[i] && S.sg[i] === ks) ? 'E_BAL_SAME' : 'E_BAL_MAG'; }
    if (T.pick) return 'E_PICK';
    if (net === -T.goal && net) return 'E_OPP_DIR';
    if (T.unk.length === 1 && T.goal && Math.abs(sv(S, T.unk[0])) === Math.abs(T.goal)) return 'E_FIND_SUM';
    return T.unk.length > 1 ? 'E_MULTI_CALC' : 'E_UNKNOWN';
  }
  /** Ön test (DEEP_LEARNING: ustalıkla atlama): seviyenin başında, bağımsız/aktarım görevleri doğrudan; hepsi yardımsız doğruysa seviye geçilir. */
  function canPre(S) {
    if (S.done) return false; const L = LEVELS[S.li]; const T = task(S); if (!L || L.phase !== 'guided' || L.n === 11 || T.exam) return false;
    const [a, b] = levelSpan(S); if (S.ti !== a || S.tries || S.pre || ['result', 'claim', 'explain'].includes(S.stage)) return false;
    return S.queue.slice(a, b + 1).some((q) => INDEPENDENT.has(q.phase));
  }
  function startPre(S) {
    const [a, b] = levelSpan(S); const k = S.queue.slice(a, b + 1).findIndex((q) => INDEPENDENT.has(q.phase));
    S.mapOpen = false; S.pre = { li: S.li, start: a }; S.ti = a + k; resetTask(S);
    S.feedback = { key: 'fb.preStart', tone: 'info', more: task(S).alt ? 'intro.alt' : `intro.${task(S).id}` };
  }
  /** Harita: daha önce ulaşılan seviyeye dön (tekrar ya da onarım) */
  function goLevel(S, li) {
    if (LEVELS[li].phase === 'exam') { // sınav yeniden: farklı sorularla tekrar ölçüm
      S.examRound = (S.examRound || 0) + 1; S.examLog = []; S.examVariants = 0;
      S.queue = [...S.queue.filter((q) => q.li !== li), ...buildQueue(S.seed + S.examRound).filter((q) => q.li === li)];
    }
    S.mapOpen = false; S.pre = null; S.li = li; S.ti = S.queue.findIndex((q) => q.li === li); S.run = { total: 0, correct: 0, independent: 0 }; S.levelWrong = false; S.variantsUsed = 0;
    resetTask(S); emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } }); S.feedback = { key: `lvstart.${level(S).phase}`, tone: 'ok', more: S.feedback.key };
  }
  /** Bitişte ustalık: sınav dışındaki BÜTÜN seviyeler (yalnız biri değil) yardımsız ve yöntemiyle geçilmiş olmalı. */
  function endRun(S) {
    const lvls = LEVELS.map((L, li) => ({ L, li })).filter((x) => x.L.phase !== 'exam'); const open = lvls.filter((x) => !S.mastery[x.L.id]).map((x) => x.li);
    const rep = lvls.filter((x) => S.mastery[x.L.id] === 'repaired').length; const badExam = S.examLog.filter((e) => !e.ok);
    S.mastered = !open.length; S.done = true; S.review = false; S.unlocked = LEVELS.length - 1;
    const rec = []; for (const li of [...badExam.map((e) => LEVELS.findIndex((L) => L.id === e.repair)), ...open]) if (li >= 0 && !rec.includes(li)) rec.push(li);
    S.end = { open, rep, wrong: badExam.length, rec };
    const k = open.length ? (badExam.length ? 'ending.practiceBoth' : 'ending.practice') : badExam.length ? 'ending.masteredExam' : rep ? 'ending.repaired' : 'ending.mastered';
    S.feedback = { key: k, tone: open.length ? 'info' : 'ok', vars: { k: lvls.length - open.length, n: lvls.length } };
  }
  /** Bitişten sonra bir seviyeye dön (tekrar/onarım); o seviye bitince yine bitiş ekranı. */
  function resumeAt(S, li) { if (!S.done || !(li >= 0 && li < LEVELS.length)) return false; S.events = []; S.done = false; S.review = true; goLevel(S, li); return true; }
  function finishTask(S) {
    const T = task(S); const run = S.run;
    if (T.bonus) { const skipped = S.taskSkipped; S.taskSkipped = false; if (!skipped && !S.taskWrong && S.taskHint === 0) S.badges = { ...S.badges, [level(S).id]: true }; } // meydan okuma: sayıma girmez, yıldız yalnız kendi başına ilk denemede
    else run.total += 1;
    const clean = !S.taskWrong && S.taskHint === 0;
    if (S.pre && S.pre.li === T.li && !clean && !T.bonus) { // ön test geçilmedi: seviyeye baştan, öğretimle (yanlışın nedeni zaten gösterildi)
      S.ti = S.pre.start; S.pre = null; S.run = { total: 0, correct: 0, independent: 0 }; S.levelWrong = false; resetTask(S);
      S.feedback = { key: 'fb.preFail', tone: 'warn', more: `intro.${task(S).id}` }; return;
    }
    if (!S.taskWrong && !T.bonus) run.correct += 1;
    if (INDEPENDENT.has(T.phase)) {
      if (!clean) S.levelWrong = true;
      if (clean) { run.independent += 1; if (!S.masteredTasks.includes(T.id)) S.masteredTasks.push(T.id); }
      else if (!T.exam && S.variantsUsed < MAX_VARIANTS) {
        const pool = level(S).id === `${LV(11)}-B` ? [...VARIANTS, ...TASKS.filter((t) => INDEPENDENT_IDS.has(t.id))] : ALTS.filter((a) => a.base === (T.base || T.id));
        const v = pool.find((x) => !S.queue.some((q) => q.id === x.id));
        if (v) { S.queue.splice(levelSpan(S)[1] + 1, 0, { ...v, phase: T.phase, li: T.li, variant: true }); S.variantsUsed += 1; }
      }
    }
    S.served += 1;
    emit(S, { type: 'served', payload: null });
    const prev = S.feedback;
    const lv = level(S); const nextLi = S.ti + 1 < S.queue.length ? S.queue[S.ti + 1].li : null;
    if (nextLi === T.li) { S.ti += 1; resetTask(S); if (prev && (prev.key.startsWith('fb.why') || prev.key.startsWith('claim.'))) S.feedback = { ...prev, more: task(S).alt ? 'intro.alt' : `intro.${task(S).id}` }; return; }
    // seviye bitti: ustalık = seviyenin bağımsız görevleri yardımsız ve hatasız (L11-B: farklı iki bağımsız görev); sınav ayrı raporlanır
    const need = S.queue.filter((q) => q.li === T.li && INDEPENDENT.has(q.phase) && !q.variant && !q.exam).length;
    const mastered = lv.phase === 'independent' ? run.independent >= 2 : lv.phase === 'exam' || !need ? run.correct === run.total : run.independent >= need;
    // onarımla gelen ustalık ayrı işaretlenir ('repaired'): hatasız ustalıkla aynı sayılmaz
    const now = mastered && S.levelWrong ? 'repaired' : mastered; const was = S.mastery[lv.id];
    S.completed[lv.id] = true; S.mastery[lv.id] = was === true || now === true ? true : now || was || false; // tekrar oynamak kazanılmış ustalığı silmez
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent, mastered } });
    if (lv.phase !== 'exam') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    if (nextLi != null && !S.review) {
      S.ti += 1; S.li = nextLi; S.unlocked = Math.max(S.unlocked, nextLi); S.run = { total: 0, correct: 0, independent: 0 }; S.levelWrong = false; S.variantsUsed = 0; S.pre = null;
      resetTask(S); emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
      S.feedback = { key: `lvstart.${level(S).phase}`, tone: 'ok', more: S.feedback.key }; return;
    }
    endRun(S);
  }

  const DECISIVE = new Set(['set', 'pair', 'net', 'release', 'why', 'eq', 'exam', 'claim', 'check']);
  const okVars = (s, st) => ({ n: st.v != null && !Array.isArray(st.v) ? st.v : '', ans: s.ans != null ? s.ans : s.div != null ? s.div * s.per : s.n != null && s.unit ? s.n / s.unit : '', div: s.div ?? '', per: s.per ?? '', mode: st.r ? st.r[0].mode : '', k: st.k ?? '' });
  /** Doğru çözüme götüren eylemler (tanık, etiketler, testler). */
  function goodActions(S) {
    const good = new Set(); if (S.mapOpen) { good.add('map'); return good; } if (S.done) return good;
    const T = task(S);
    if (S.stage === 'setup') { const i = S.vals.findIndex((v, k) => v !== Math.abs(T.forces[k])); good.add(`f${i}=${Math.abs(T.forces[i])}`); }
    else if (S.stage === 'pair') good.add('link');
    else if (S.stage === 'demo') good.add('demo');
    else if (S.stage === 'act') good.add(KB.good(bstep(S, T), S.b.st));
    else if (S.stage === 'find') {
      const sol = sols(T).find((x) => !S.combos.includes(T.unk.map((i) => x[i]).filter((v) => v).sort((a, b) => a - b).join(','))) || sols(T)[0];
      const i = T.unk.find((k) => sv(S, k) !== sol[k] && !(T.flip && sv(S, k) === sol[k]));
      if (i == null) good.add('run');
      else good.add(T.pick ? `tog-${i}` : T.flip ? `flip-${i}` : `f${i}=${T.free ? sol[i] : Math.abs(sol[i])}`);
    }
    else if (S.stage === 'eq') { const need = eqNeed(T); const k = S.eq.s.findIndex((v) => v == null); const bad = S.eq.s.some((v, j) => v != null && v !== need[j]);
      good.add(bad ? 'eq-clear' : k >= 0 ? `tile-${need[k]}` : S.eq.dir !== Math.sign(answer(T)) ? (answer(T) > 0 ? 'dir-pos' : 'dir-neg') : 'eq-check'); }
    else if (S.stage === 'net') good.add(S.net === answer(T) ? 'run' : `net=${answer(T)}`);
    else if (S.stage === 'result') good.add(S.result.ok || independent(S) ? 'next' : 'retry');
    else if (S.stage === 'claim') good.add(`claim-${T.claim.ok}`);
    else if (S.stage === 'exam' && T.cq) { const k = Object.keys(T.slots).find((q) => S.exam.sel[q] !== T.ok[q]); good.add(k ? `xs-${k}-${T.ok[k]}` : 'check'); }
    else if (S.stage === 'exam') { const a = String(Math.abs(answer(T))); const d = Math.sign(answer(T));
      good.add(!a.startsWith(S.exam.mag) ? 'key-del' : S.exam.mag !== a ? `key-${a[S.exam.mag.length]}` : d && S.exam.dir !== d ? (d > 0 ? 'xdir-pos' : 'xdir-neg') : 'check'); }
    else if (S.stage === 'explain') { const W = WHY[whyKind(T)]; const k = Object.keys(W.ok).find((q) => S.why[q] !== W.ok[q]); good.add(k ? `why-${k}-${W.ok[k]}` : 'why-check'); }
    return good;
  }
  function startRun(S, T, ok, code, pred, actual) {
    S.result = { ok, code, predicted: pred, actual, tok: S.served * 10 + S.tries, find: isFind(T) };
    S.stage = 'result';
  }

  const RULES = {
    LEVELS, TASKS, VARIANTS, CORE, ALTS, ERROR_TO_LEVEL, objName, PHYS, MAXF, MAXN, MAXN_Y, maxNet, L11,
    init(seed) {
      const S = { queue: buildQueue(seed), ti: 0, li: 0, seed, examLog: [], examVariants: 0, unlocked: 0, served: 0, mapOpen: false, pre: null, errors: {}, completed: {}, masteredTasks: [], mastery: {}, badges: {}, variantsUsed: 0,
        run: { total: 0, correct: 0, independent: 0 }, done: false, mastered: false, events: [], hintsUsed: 0 };
      resetTask(S);
      return S;
    },
    actions(S) {
      const acts = [];
      if (S.mapOpen) { // seviye haritası açık: yalnız harita eylemleri (sahne örtülü)
        acts.push({ id: 'map', type: 'nav' }); LEVELS.forEach((_, li) => { if (li <= S.unlocked && li !== S.li) acts.push({ id: `map-${li}`, type: 'nav' }); });
        if (canPre(S)) acts.push({ id: 'pretest', type: 'nav' }); acts.push({ id: 'listen', idle: true }); return acts;
      }
      if (!S.done && S.stage !== 'exam') acts.push({ id: 'map', type: 'nav' }); // sınavda harita yok: bağımsız ölçüm
      if (canPre(S)) acts.push({ id: 'pretest', type: 'nav' }); // seviye başında: biliyorum → ön testle tekrar eden kurulumu atla
      if (!S.done) {
        const T = task(S);
        if (S.stage === 'setup') T.forces.forEach((f, i) => {
          acts.push({ id: `f${i}-up`, type: 'set' }, { id: `f${i}-down`, type: 'set' });
          for (let k = 0; k <= MAXF; k++) acts.push({ id: `f${i}=${k}`, type: 'set', drag: true });
        });
        if (S.stage === 'find') {
          for (const i of T.unk) {
            if (T.pick) acts.push({ id: `tog-${i}`, type: 'set' });
            else if (T.flip) acts.push({ id: `flip-${i}`, type: 'set' });
            else { acts.push({ id: `f${i}-up`, type: 'set' }, { id: `f${i}-down`, type: 'set' }); for (let k = T.free ? -MAXF : 0; k <= MAXF; k++) acts.push({ id: `f${i}=${k}`, type: 'set', drag: true }); }
          }
          acts.push({ id: 'run', type: 'release' });
        }
        if (S.stage === 'demo') acts.push({ id: 'demo', type: 'pair' });
        if (S.stage === 'act') { const s = bstep(S, T); const cards = (T.motion || T.st === 'lane') && s.t === 'sort' && !s.arrows; acts.push(...KB.actions(s, S.b.st).map((a) => (cards && a.id.startsWith('sort-') ? { ...a, drag: true } : a))); } // dünyadaki kart: sürükle ya da dokun-seç-dokun-bırak
        if (S.stage === 'pair' || (S.stage === 'net' && !S.paired && pairOpen(S))) {
          acts.push({ id: 'link', type: 'pair' }, { id: 'link-same-0', type: 'pair', drag: true }, { id: 'link-same-1', type: 'pair', drag: true });
          if (S.pairs >= 2 && !independent(S)) acts.push({ id: 'pair-rest', type: 'pair' });
        }
        if (S.stage === 'eq') {
          for (const v of eqTiles(T)) { acts.push({ id: `tile-${v}`, type: 'eq' }); for (let k = 0; k < 3; k++) acts.push({ id: `eq-s${k}=${v}`, type: 'eq', drag: true }); }
          acts.push({ id: 'dir-pos', type: 'eq' }, { id: 'dir-neg', type: 'eq' }, { id: 'eq-clear', type: 'eq' });
          if (S.eq.s.every((v) => v != null) && S.eq.dir) acts.push({ id: 'eq-check', type: 'eq' });
        }
        if (S.stage === 'net') {
          acts.push({ id: 'net-up', type: 'net' }, { id: 'net-down', type: 'net' });
          for (let k = -maxNet(T); k <= maxNet(T); k++) acts.push({ id: `net=${k}`, type: 'net', drag: true });
          acts.push({ id: 'run', type: 'release' });
        }
        if (S.stage === 'exam' && T.cq) {
          for (const [k, vs] of Object.entries(T.slots)) for (const v of vs) acts.push({ id: `xs-${k}-${v}`, type: 'exam' });
          if (Object.keys(T.slots).every((k) => S.exam.sel[k])) acts.push({ id: 'check', type: 'exam' });
        } else if (S.stage === 'exam') {
          for (let k = 0; k <= 9; k++) acts.push({ id: `key-${k}`, type: 'exam' });
          acts.push({ id: 'key-del', type: 'exam' }, { id: 'xdir-pos', type: 'exam' }, { id: 'xdir-neg', type: 'exam' });
          if (S.exam.mag !== '' && (S.exam.mag === '0' || S.exam.dir)) acts.push({ id: 'check', type: 'exam' });
        }
        if (S.stage === 'claim') for (const o of T.claim.opts) acts.push({ id: `claim-${o}`, type: 'claim' });
        if (S.stage === 'explain') { for (const [k, vs] of Object.entries(WHY[whyKind(T)].slots)) for (const v of vs) acts.push({ id: `why-${k}-${v}`, type: 'why' }); if (Object.values(S.why).every((v) => v)) acts.push({ id: 'why-check', type: 'why' }); }
        if (S.stage === 'result') acts.push({ id: S.result.ok || independent(S) ? 'next' : 'retry', type: 'flow' });
        if (S.stage === 'result' && T.bonus && !S.result.ok) acts.push({ id: 'skip', type: 'nav' }); // meydan okuma isteğe bağlı
        if (!['result', 'explain', 'demo', 'exam', 'claim'].includes(S.stage) && S.taskHint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
      }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') { S.feedback = { key: `q.${task(S).id}`, tone: 'info', listen: true }; return; }
      if (id === 'map') { if (S.stage === 'exam' && !S.mapOpen) return; S.mapOpen = !S.mapOpen; return; }
      let mm;
      if (S.mapOpen && (mm = /^map-(\d+)$/.exec(id))) { const li = +mm[1]; if (li <= S.unlocked && li < LEVELS.length) goLevel(S, li); return; }
      if (S.mapOpen && id === 'pretest' && canPre(S)) { startPre(S); return; }
      if (S.mapOpen) return;
      if (S.done) return;
      if (id === 'pretest' && canPre(S)) { startPre(S); return; }
      const T = task(S);
      if (id === 'skip' && T.bonus && ['act', 'result'].includes(S.stage)) { S.taskSkipped = true; S.result = null; finishTask(S); return; } // meydan okumayı geç: puan/ustalık etkilenmez
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: T.id, hintLevel: Math.min(3, S.taskHint) } });
        if (T.basic) { S.feedback = { key: `hint.b.${T.hint || T.why}.${Math.min(S.taskHint, 3)}`, tone: 'hint' }; return; }
        const hk = whyKind(T); const sub = (S.stage === 'net' || S.stage === 'find') && !['opp', 'find'].includes(hk) ? `.${hk}` : '';
        S.feedback = { key: `hint.${S.stage}${sub}.${Math.min(S.taskHint, 3)}`, tone: 'hint' };
        return;
      }
      if (T.basic && S.stage === 'demo' && id === 'demo') { KB.demoFill(bstep(S, T), S.b.st); S.stage = 'act'; S.feedback = { key: `demo.b.${T.id}`, tone: 'info' }; return; }
      if (T.basic && S.stage === 'act') {
        const s = bstep(S, T); const st = S.b.st;
        if (KB.select(s, st, id)) {
          if (KB.auto(s) && KB.autoDone(s, st)) { basicAdvance(S, T); return; }
          S.feedback = { key: KB.auto(s) ? `fb.b.${s.t}.${id}` : s.trail ? 'fb.b.mv.setT' : s.t === 'mv' && !s.pred ? 'fb.b.mv.setN' : `fb.b.${s.t}.set`, tone: 'info', vars: { n: st.v != null && !Array.isArray(st.v) ? st.v : '' } }; return;
        }
        if ((id === 'run' || id === 'check') && KB.ready(s, st)) {
          const r = KB.evaluate(s, st); S.tries += 1;
          if (s.t !== 'show') attempt(S, r.ok, r.code, r.resp, `${s.t}${S.b.si}`);
          if (s.t === 'show') { basicAdvance(S, T); return; }
          S.result = { ok: r.ok, code: r.code, basic: true, si: S.b.si, step: s.t, tok: S.served * 10 + S.tries, snap: JSON.parse(JSON.stringify(st)) };
          if (r.ok && s.combos) st.combos.push(KB.comboKey ? KB.comboKey(s, st) : st.r[0].mode);
          S.stage = 'result';
          const more = s.combos && r.ok && st.combos.length < s.combos;
          S.feedback = r.ok ? { key: more ? 'fb.b.comboMore' : (r.okKey ? r.okKey : s.t === 'mv' && !s.pred ? 'ok.b.mvs' : s.t === 'mv' && KB.reverses(s, KB.sides(s, st)[0] - KB.sides(s, st)[1]) ? 'ok.b.mvBack' : `ok.b.${s.t}${s.ans != null ? 'a' : ''}`), tone: 'ok', vars: { ...okVars(s, st), ...(r.n != null ? { n: r.n } : {}), obj: objName(T), ...(r.vars || {}) } } : { key: r.key || `err.${r.code}`, pre: r.pre, tone: 'warn', vars: { ...okVars(s, st), p: r.n ?? '', n: r.n ?? '', obj: objName(T), ...(r.vars || {}) }, more: independent(S) ? 'fb.indepWrong' : 'fb.b.retry' };
          return;
        }
        return;
      }
      if (T.basic && S.stage === 'result') {
        const s = bstep(S, T); const st = S.b.st;
        if (id === 'retry' && !S.result.ok) { S.result = null; S.stage = 'act'; S.feedback = { key: 'fb.b.retry', tone: 'hint' }; return; }
        if (id === 'next' && (S.result.ok || independent(S))) {
          if (S.result.ok && s.combos && st.combos.length < s.combos) { S.b.st = { ...KB.stepInit(s), combos: st.combos }; S.result = null; S.stage = 'act'; S.feedback = { key: 'fb.b.comboNext', tone: 'info' }; return; }
          return basicAdvance(S, T);
        }
        return;
      }
      if (S.stage === 'find') {
        const fm = /^f(\d)(?:=(-?\d+)|-(up|down))$/.exec(id); const tg = /^(tog|flip)-(\d)$/.exec(id);
        if (fm || tg) {
          const i = +(fm ? fm[1] : tg[2]); if (!T.unk.includes(i)) return;
          if (tg && tg[1] === 'tog') S.vals[i] = S.vals[i] ? 0 : Math.abs(T.forces[i]);
          else if (tg) S.sg[i] = -S.sg[i];
          else if (T.free) { const v = Math.max(-MAXF, Math.min(MAXF, fm[2] != null ? +fm[2] : sv(S, i) + (fm[3] === 'up' ? 1 : -1))); S.vals[i] = Math.abs(v); if (v) S.sg[i] = Math.sign(v); }
          else S.vals[i] = Math.max(0, Math.min(MAXF, fm[2] != null ? +fm[2] : S.vals[i] + (fm[3] === 'up' ? 1 : -1)));
          const live = !independent(S) && T.phase !== 'partial'; const n = netOf(S);
          S.feedback = live ? { key: 'fb.findLive', tone: 'info', vars: { p: Math.abs(n), pd: Math.sign(n), ax: T.axis } } : { key: 'fb.findSet', tone: 'info' };
          return;
        }
        if (id === 'run') {
          const n = netOf(S); S.tries += 1; const key = comboKey(S, T);
          let code = null;
          if (n !== T.goal) code = findCode(T, S, n);
          else if (T.nz && T.nz.some((i) => !S.vals[i])) code = 'E_DESIGN_ZERO';
          else if (T.onlyOne && T.unk.filter((i) => sv(S, i) !== (T.init ? T.init[i] : 0)).length !== 1) code = 'E_ONLY_ONE';
          else if (T.combos && S.combos.includes(key)) code = 'E_DESIGN_SAME';
          const ok = !code; attempt(S, ok, code, T.unk.map((i) => sv(S, i)).join(','), 'find');
          if (ok && T.combos) S.combos.push(key);
          startRun(S, T, ok, code, T.goal, n);
          S.feedback = ok ? { key: T.combos && S.combos.length < T.combos ? 'fb.comboMore' : n === 0 ? 'fb.ok0' : independent(S) ? 'fb.okIndepFind' : 'fb.findOk', tone: 'ok', vars: { k: S.combos.length, n: T.combos, r: Math.abs(n), p: Math.abs(n), pd: Math.sign(n), ax: T.axis, obj: coreObj(T) } }
            : { key: `err.${code}`, tone: 'warn', vars: { p: Math.abs(n), pd: Math.sign(n), ax: T.axis, g: Math.abs(T.goal), gd: Math.sign(T.goal) }, more: independent(S) ? 'fb.indepWrong' : 'fb.retryFind' };
          return;
        }
      }
      const m = /^f(\d)(?:=(\d+)|-(up|down))$/.exec(id);
      if (m && S.stage === 'setup') {
        const i = +m[1]; const v = m[2] != null ? +m[2] : S.vals[i] + (m[3] === 'up' ? 1 : -1);
        S.vals[i] = Math.max(0, Math.min(MAXF, v));
        if (S.vals.every((x, k) => x === Math.abs(T.forces[k]))) return afterSetup(S);
        const others = T.forces.filter((_, k) => k !== i).map(Math.abs); const wrongTeam = T.forces.length === 2 && !T.from && S.vals[i] === others[0] && others[0] !== Math.abs(T.forces[i]);
        S.feedback = { key: wrongTeam ? `fb.wrongTeam.${Math.sign(T.forces[i]) > 0 ? 'pos' : 'neg'}` : S.vals[i] === Math.abs(T.forces[i]) ? 'fb.forceOk' : 'fb.forceSet', tone: wrongTeam ? 'hint' : 'info', vars: { n: S.vals[i], m: Math.abs(T.forces[i]) } };
        return;
      }
      if (id === 'demo' && S.stage === 'demo') {
        if (isFind(T)) { for (const i of T.unk) { S.vals[i] = Math.abs(T.forces[i]); S.sg[i] = Math.sign(T.forces[i]) || 1; } S.stage = 'find';
          const known = T.forces.reduce((acc, f, i) => acc + (T.unk.includes(i) ? 0 : f), 0); const u = T.forces[T.unk[0]];
          S.feedback = { key: T.bal ? 'fb.demoBal' : 'fb.demoFind', tone: 'info', vars: { g: Math.abs(T.goal), gd: Math.sign(T.goal), k: Math.abs(known), kd: Math.sign(known), u: Math.abs(u), ud: Math.sign(u), ax: T.axis } }; return; }
        if (small(T) === 0) { S.stage = 'net'; S.paired = true; S.feedback = { key: T.forces.length > 2 ? 'fb.demoMulti' : 'fb.demoSum', tone: 'info', vars: { a: Math.abs(T.forces[0]), b: Math.abs(T.forces[1]), r: Math.abs(answer(T)) } }; return; }
        S.pairs = small(T); S.paired = true; S.stage = 'net'; S.feedback = { key: 'fb.demo', tone: 'info', vars: { b: small(T), r: Math.abs(answer(T)) } }; return;
      }
      if (id.startsWith('link-same-')) { S.sameTries += 1; const i = +id.slice(-1); S.feedback = { key: `fb.sameDir.${T.axis}`, tone: 'warn', vars: { c: i } }; return; }
      if (id === 'pair-rest') { S.pairs = small(T); }
      if (/^tile-\d+$/.test(id) && S.stage === 'eq') { const k = S.eq.s.findIndex((v) => v == null); if (k >= 0) S.eq.s[k] = +id.slice(5); S.feedback = { key: 'fb.eqFill', tone: 'info' }; return; }
      const qm = /^eq-s(\d)=(\d+)$/.exec(id); if (qm && S.stage === 'eq') { S.eq.s[+qm[1]] = +qm[2]; S.feedback = { key: 'fb.eqFill', tone: 'info' }; return; }
      if ((id === 'dir-pos' || id === 'dir-neg') && S.stage === 'eq') { S.eq.dir = id === 'dir-pos' ? 1 : -1; S.feedback = { key: 'fb.eqFill', tone: 'info' }; return; }
      if (id === 'eq-clear' && S.stage === 'eq') { S.eq = { s: [null, null, null], dir: 0 }; S.feedback = { key: 'fb.eqStart', tone: 'info' }; return; }
      if (id === 'eq-check' && S.stage === 'eq') {
        const [a, b, c] = S.eq.s; const need = eqNeed(T); const sg = Math.sign(answer(T)); const plus = eqOp(T) === '+';
        const nums = plus ? (a === need[0] && b === need[1]) || (a === need[1] && b === need[0]) : a === need[0] && b === need[1];
        const ok = nums && c === need[2] && S.eq.dir === sg;
        const code = ok ? null : plus ? (c === need[0] - need[1] ? 'E_SAME_SUB' : nums && c === need[2] ? 'E_OPP_DIR' : 'E_SAME_CALC')
          : c === big(T) + small(T) ? 'E_OPP_ADD' : (a === need[1] && b === need[0]) ? (T.forces.length > 2 ? 'E_MULTI_CALC' : 'E_OPP_CALC') : c === need[2] && S.eq.dir !== sg ? 'E_OPP_DIR' : c === big(T) ? 'E_OPP_IGNORE' : T.forces.length > 2 ? 'E_MULTI_CALC' : 'E_OPP_CALC';
        if (!ok) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; }
        emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: T.id, stepId: 'eq', correct: ok, errorCode: code, hintLevel: Math.min(3, S.taskHint), response: `${a}${plus ? '+' : '-'}${b}=${c}:${S.eq.dir}` } });
        if (ok) { S.stage = 'net'; S.feedback = { key: plus ? 'fb.eqOkSum' : 'fb.eqOk', tone: 'ok', vars: { a, b, c } }; } else S.feedback = { key: `fb.eq.${code}`, tone: 'warn' };
        return;
      }
      if (id === 'link' || id === 'pair-rest') {
        if (id === 'link') S.pairs = Math.min(small(T), S.pairs + 1); // her dokunuş bir blok çiftini siler (öğrenci yöntemi kendisi uygular)
        if (S.pairs < small(T)) { S.feedback = { key: T.narrate ? 'fb.pairStepModel' : 'fb.pairStep', tone: 'info', vars: { k: S.pairs, b: small(T) } }; return; }
        S.paired = true; if (S.stage === 'pair') S.stage = 'net';
        S.feedback = { key: T.phase === 'model' ? 'fb.paired' : T.phase === 'guided' ? 'fb.pairedCount' : 'fb.pairedQuiet', tone: 'ok', vars: { b: small(T), r: Math.abs(answer(T)) } };
        return;
      }
      const n = /^net(?:=(-?\d+)|-(up|down))$/.exec(id);
      if (n && S.stage === 'net') {
        const v = n[1] != null ? +n[1] : S.net + (n[2] === 'up' ? 1 : -1);
        S.net = Math.max(-maxNet(T), Math.min(maxNet(T), v));
        S.feedback = { key: 'fb.netSet', tone: 'info', vars: { n: Math.abs(S.net) } };
        return;
      }
      if (id === 'run' && S.stage === 'net') {
        const ans = answer(T); const ok = S.net === ans; S.tries += 1;
        const code = ok ? null : classify(T, S.net);
        attempt(S, ok, code, S.net);
        startRun(S, T, ok, code, S.net, ans);
        S.feedback = ok ? { key: ans === 0 ? 'fb.ok0' : independent(S) && !T.claim ? 'fb.okIndep' : small(T) ? `ok.${T.axis}` : 'ok.same', tone: 'ok', vars: { r: Math.abs(ans), obj: coreObj(T) } }
          : { key: `err.${code}`, tone: 'warn', vars: { p: Math.abs(S.net), pd: Math.sign(S.net), ax: T.axis }, more: independent(S) ? 'fb.indepWrong' : 'fb.retry' };
        return;
      }
      if (id === 'retry' && S.stage === 'result') {
        S.result = null;
        if (isFind(T)) { S.stage = 'find'; S.feedback = { key: 'fb.retryFind', tone: 'hint' }; return; }
        S.stage = 'net'; S.feedback = { key: S.paired || small(T) === 0 ? 'fb.retryPaired' : 'fb.retryPair', tone: 'hint' }; if (!S.paired && (T.pair === 'student' || T.pair === 'demo')) { S.paired = true; S.pairs = small(T); } return;
      }
      if (id === 'next' && S.stage === 'result') {
        if (S.result.ok && T.combos && S.combos.length < T.combos) { // tasarım: bir kombinasyon daha (farklı olmalı)
          for (const i of T.unk) { S.vals[i] = T.init ? Math.abs(T.init[i]) : 0; S.sg[i] = T.init ? Math.sign(T.init[i]) || 1 : Math.sign(T.forces[i]) || 1; }
          S.result = null; S.stage = 'find'; S.feedback = { key: 'fb.comboNext', tone: 'info', vars: { k: S.combos.length + 1, n: T.combos } }; return;
        }
        if (S.result.ok && T.claim && !S.claimed) { S.stage = 'claim'; S.feedback = { key: `claim.${T.base || T.id}.q`, tone: 'info' }; return; }
        if (S.result.ok && independent(S) && !S.explained && !T.claim) { S.stage = 'explain'; S.feedback = { key: isFind(T) ? 'fb.explainOk' : 'fb.explain', tone: 'info' }; return; }
        return finishTask(S);
      }
      if (S.stage === 'claim' && id.startsWith('claim-')) {
        const o = id.slice(6); const ok = o === T.claim.ok; const code = ok ? null : T.claim.code;
        attempt(S, ok, code, o, 'claim');
        S.feedback = { key: `claim.${T.base || T.id}.${ok ? 'ok' : 'no'}`, tone: ok ? 'ok' : 'warn' };
        if (ok || independent(S)) { S.claimed = true; if (T.basic && independent(S) && !S.explained) { S.stage = 'explain'; S.feedback = { key: ok ? `claim.${T.base || T.id}.ok` : `claim.${T.base || T.id}.no`, tone: ok ? 'ok' : 'warn', more: 'fb.explainW' }; return; } return finishTask(S); }
        return; // rehberli: açıklamayı oku, yeniden seç
      }
      if (S.stage === 'exam' && T.cq) {
        // iddia + kanıt cümlesi: yuvaları seç, Denetle; doğru/yanlış sınav sonunda soru bazında
        const mx = /^xs-(\w+)-(\w+)$/.exec(id);
        if (mx && T.slots[mx[1]] && T.slots[mx[1]].includes(mx[2])) { S.exam.sel = { ...S.exam.sel, [mx[1]]: mx[2] }; return; }
        if (id !== 'check' || !Object.keys(T.slots).every((k) => S.exam.sel[k])) return;
        const bad = Object.keys(T.slots).find((k) => S.exam.sel[k] !== T.ok[k]); const ok = !bad; const code = ok ? null : T.codes[bad];
        if (!ok) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; }
        const resp = Object.keys(T.slots).map((k) => S.exam.sel[k]).join(' ');
        emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: T.id, stepId: 'exam', correct: ok, errorCode: code, hintLevel: 0, response: resp } });
        S.examLog.push({ id: T.id, ok, code, repair: code ? ERROR_TO_LEVEL[code] : null });
        if (!ok && S.examVariants < 2) { const v = EXAM_CQ.find((x) => x.topic === T.topic && !S.queue.some((q) => q.id === x.id)); if (v) { S.queue.splice(levelSpan(S)[1] + 1, 0, { ...v, li: T.li, variant: true }); S.examVariants += 1; } }
        S.feedback = { key: 'fb.examSaved', tone: 'info' };
        return finishTask(S);
      }
      if (S.stage === 'exam') {
        // sınav: rakam tuşları + yön; denetimde doğru/yanlış gösterilmez (sınav sonunda soru bazında rapor)
        if (/^key-\d$/.test(id)) { if (S.exam.mag.length < 3) S.exam.mag = S.exam.mag === '0' ? id.slice(4) : S.exam.mag + id.slice(4); return; }
        if (id === 'key-del') { S.exam.mag = S.exam.mag.slice(0, -1); return; }
        if (id === 'xdir-pos' || id === 'xdir-neg') { S.exam.dir = id === 'xdir-pos' ? 1 : -1; return; }
        if (id !== 'check' || S.exam.mag === '') return;
        const nn = Number(S.exam.mag) * (Number(S.exam.mag) ? S.exam.dir : 0); const ans = answer(T); const ok = nn === ans;
        const code = ok ? null : T.kind === 'balancer' ? (Math.abs(nn) === Math.abs(ans) ? 'E_BAL_SAME' : 'E_BAL_MAG') : Math.abs(nn) === Math.abs(ans) && ans ? 'E_OPP_DIR' : T.code || classify(T, nn);
        if (!ok) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; }
        emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: T.id, stepId: 'exam', correct: ok, errorCode: code, hintLevel: 0, response: String(nn) } });
        S.examLog.push({ id: T.id, ok, code, repair: code ? ERROR_TO_LEVEL[code] : null });
        if (!ok && S.examVariants < 2) { const v = EXAM_VARIANTS.find((x) => x.kind === T.kind && !S.queue.some((q) => q.id === x.id)) || EXAM_VARIANTS.find((x) => !S.queue.some((q) => q.id === x.id)); if (v) { S.queue.splice(levelSpan(S)[1] + 1, 0, { ...v, li: T.li }); S.examVariants += 1; } }
        S.feedback = { key: 'fb.examSaved', tone: 'info' };
        return finishTask(S);
      }
      if (id.startsWith('why-') && S.stage === 'explain') {
        const W = WHY[whyKind(T)]; const m2 = /^why-(\w+)-(\w+)$/.exec(id);
        if (m2 && W.slots[m2[1]]) { S.why[m2[1]] = m2[2]; S.feedback = { key: 'fb.whyFill', tone: 'info' }; return; }
        if (id !== 'why-check' || !Object.values(S.why).every((v) => v)) return;
        const ok = Object.keys(W.ok).every((q) => S.why[q] === W.ok[q]); const code = ok ? null : W.code(S.why);
        S.taskWrong = S.taskWrong || !ok; if (!ok) S.errors[code] = (S.errors[code] || 0) + 1;
        emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: T.id, stepId: 'explain', correct: ok, errorCode: code, hintLevel: Math.min(3, S.taskHint), response: Object.values(S.why).join(' ') } });
        S.explained = true;
        S.feedback = { key: ok ? 'fb.whyOk' : `fb.why.${code}`, tone: ok ? 'ok' : 'warn' };
        return finishTask(S);
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return S.done ? 'done' : task(S).phase; },
    progress(S) { return Math.min(1, S.served / Math.max(1, S.queue.length)); },
    tags(S, a) {
      const kind = a.type || a.id.split(/[-=]/)[0];
      if (!DECISIVE.has(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions, classify, answer, KB, bstep, simulate, netOf, sideSums, whyKind, WHY, eqOp,
    solve(S0, limit = 8000) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S); const a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break; this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li) {
      if (li < 0 || li >= LEVELS.length) return false;
      const fresh = this.init(S.seed); Object.assign(S, fresh, { events: [] });
      S.ti = S.queue.findIndex((q) => q.li === li); S.li = li; S.unlocked = Math.max(S.unlocked, li); resetTask(S); return true;
    },
    order, resumeAt, canPre, level, task, independent, pairOpen, maxHint, small, eqTiles, WHY_SLOTS, EXAM, EXAM_CQ, EXAM_VARIANTS, levelSpan, buildQueue,
  };
  window.GAME_RULES = RULES;
})();
