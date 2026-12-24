// Kuvvet Arenası v2 (G06-02-04) — hareket ve bilimsel süreç seviyeleri L18–L29 (tasks.json görev 107–180, hepsi özgün). SAF kurallar, DOM yok.
// basics.js adım motorunu genişletir (KA_BASICS): yeni adım türleri
//  mv  hareket deneyi: buz pistinde araba/sandık (başlangıç hareketi v0: −1 sola, 0 duruyor, +1 sağa); öğrenci kuvvetleri tutamaçla kurar
//      ve sonucu TAHMİN BAYRAĞIYLA seçer (kıpırdamaz / aynı hızla sürer / hızlanır / yavaşlar / sağa ya da sola başlar); BIRAK → araba
//      gerçek fizikle koşar, 0,3 sn iz noktaları hızın değişimini dünyada gösterir.
//  plan kuvvet planı: eşit zaman dilimlerinin her birine net kuvvet kartı (← 0 →); hız dilim dilim değişir, plan bitince bileşke 0'dır
//  crew kadro: oyuncuları ipe bağla (toplam kuvvet) · lift vinç motoru: seçilen motor yükü kaldırır ya da kaldıramaz
//  cut fren zaman tutamacı: ters net kuvvet ne zaman kesilecek? Öğrenci pistteki zaman çentiklerinden birini seçer; araba yavaşlar,
//      erken keserse yavaş sürer, geç keserse durur ve GERİ döner (dünyada görünür).
// Var olan türler de kullanılır: words (hipotez panosu, değişken rozetleri, rapor kartları), sort (sınıflama), arrow (şema), num (tablo).
(() => {
  const KB = window.KA_BASICS; if (!KB) return;
  const base = { ...KB };
  // ---------------------------------------------------------------- fizik (görünüm aynı işlevi kullanır)
  const V0 = 1.2;           // başlangıç hızı (birim/sn)
  const KF = 0.16;          // ivme / N (aynı kütle)
  const TT = 2.7;           // koşu süresi (sn) = 9 çentik
  const TICK = 0.3;
  const FLAGS = ['rest', 'const', 'faster', 'slower', 'startR', 'startL'];
    // Yanılgı seçenekleri bilerek kalır (durur sanmak E_ZERO_STOP, başlamaz sanmak E_UNBAL_START): altı bayrak hep sunulur, sıra duruma göre.
  const flagsFor = (s) => (s.trail ? ['faster', 'const', 'rest', 'slower'] : s.v0 ? ['const', 'faster', 'slower', 'rest', 'startR', 'startL'] : ['rest', 'startR', 'startL', 'const', 'faster', 'slower']);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  /** adımdaki sağ/sol kuvvet toplamları (sabit + öğrencinin kurduğu) */
  function sides(s, st) { const R = sum(s.fixR || []) + (s.adj && s.adj.includes(0) ? st.v[0] : 0); const L = sum(s.fixL || []) + (s.adj && s.adj.includes(1) ? st.v[1] : 0); return [R, L]; }
  const netOf = (s, st) => { const [R, L] = sides(s, st); return R - L; };
  /** sonuç sınıfı (ilk değişim) */
  function outcome(v0, net) {
    if (!net) return v0 ? 'const' : 'rest';
    if (!v0) return net > 0 ? 'startR' : 'startL';
    return Math.sign(net) === Math.sign(v0) ? 'faster' : 'slower';
  }
  /** konum x(t): hareket deneyi (mv) ve fren (cut: kuvvet yalnız kesilene dek) */
  function mvPath(s, net, t, cutAt) {
    const v0 = (s.v0 || 0) * V0; const a = KF * net; const x0 = s.v0 ? -Math.sign(s.v0) * 3.2 : 0;
    const on = cutAt == null ? t : Math.min(t, cutAt);
    let x = x0 + v0 * on + 0.5 * a * on * on; const v1 = v0 + a * on;
    if (t > on) x += v1 * (t - on);
    return { x: Math.max(-5.4, Math.min(5.4, x)), v: t > on ? v1 : v0 + a * t };
  }
  /** koşu içinde (2,7 sn) ters kuvvet hızı sıfırlayıp yönü çevirir mi? (kuvvet sürdükçe: yavaşlar, durur, geri döner) */
  const reverses = (s, net) => !!s.v0 && Math.sign(net) === -Math.sign(s.v0) && KF * Math.abs(net) * TT > V0;
  /** fren: durma çentiği k* (v0 + a·t = 0) → a = V0 / (k*·TICK) */
  const VC = 3.0; // fren görevlerinde başlangıç hızı (durma yolu görünür olsun)
  const cutAcc = (s) => VC / (s.stopAt * TICK);
  function cutPath(s, k, t) { const sg = Math.sign(s.v0) || 1; const a = -sg * cutAcc(s); const x0 = -sg * 4.6; const on = Math.min(t, k * TICK); const v0 = sg * VC;
    const v1 = v0 + a * on; const x = x0 + v0 * on + 0.5 * a * on * on + (t > on ? v1 * (t - on) : 0); return { x: Math.max(-5.4, Math.min(5.4, x)), v: t > on ? v1 : v0 + a * t }; }
  /** kuvvet planı: birim hız 1; her dilimde (SEG sn) → +1, ← −1, 0 aynı hız; plan bitince bileşke 0: hız korunur (0 ise durur kalır) */
  const SEG = 0.9; const PU = 1.3; const PSG = { R: 1, L: -1, 0: 0 };
  function planPath(s, p, t) {
    let x = s.x0, v = s.v0, rem = t;
    for (let k = 0; k < s.n && rem > 1e-9; k++) { const u = Math.min(rem, SEG) / SEG; const a = PSG[p[k]] || 0; x += PU * (v * u + 0.5 * a * u * u); v += a * u; rem -= SEG; }
    if (rem > 1e-9) x += PU * v * rem / SEG;
    if (Math.abs(v) < 1e-6) v = 0;
    return { x: Math.max(-5.4, Math.min(5.4, x)), v };
  }
  const planEnd = (s, p) => { let u = 0, v = s.v0; for (let k = 0; k < s.n; k++) { const a = PSG[p[k]] || 0; u += v + a / 2; v += a; } return { u, v }; };
  /** vinç: duran yük (platformda); ip kuvveti ağırlıktan büyükse bileşke yukarı, değilse yük yerinde (kalanı platform taşır) */
  const liftPath = (s, m, t) => Math.min(2.2, 0.5 * 0.06 * Math.max(0, m - s.weight) * t * t);
  const crewSum = (s, st) => sum(s.pool.filter((_, i) => st.c[i]));
  // ---------------------------------------------------------------- görevler
  const mv = (o) => ({ t: 'mv', pred: true, ...o });
  const W = (slots, ok, code) => ({ t: 'words', slots, ok, code });
  const T = [
    // L18 Duran cisimlerin dengesi: kuvvet VAR ama bileşke 0 → duran sandık kıpırdamaz
    { id: '107', lv: 18, phase: 'model', demo: true, why: 'bal0', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], ok: [5, 5] })] },
    { id: '108', lv: 18, phase: 'guided', why: 'bal0', steps: [mv({ v0: 0, adj: [0, 1], init: [6, 9], ok: [12, 12] })] },
    { id: '109', lv: 18, phase: 'guided', why: 'bal0', steps: [mv({ v0: 0, fixR: [4, 6], fixL: [10] }), { t: 'num', ans: 0, code: 'E_MULTI_CALC' }] },
    { id: '110', lv: 18, phase: 'partial', why: 'bal0', st: 'board', steps: [{ t: 'arrow', per: 5, arrows: [{ n: 20, ok: { d: 'U', len: 4 } }, { n: 20, ok: { d: 'D', len: 4 } }] }] },
    { id: '111', lv: 18, phase: 'independent', why: 'bal0', steps: [mv({ v0: 0, fixR: [], fixL: [] }), mv({ v0: 0, fixR: [7], fixL: [7] }), W({ same: ['ssame', 'sdiff'], net: [0, 7, 14] }, { same: 'ssame', net: 0 }, 'E_BAL_ZERO')],
      alts: [{ steps: [mv({ v0: 0, fixR: [], fixL: [] }), mv({ v0: 0, fixR: [11], fixL: [11] }), W({ same: ['ssame', 'sdiff'], net: [0, 11, 22] }, { same: 'ssame', net: 0 }, 'E_BAL_ZERO')] }] },
    { id: '112', lv: 18, phase: 'transfer', why: 'bal0', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], ok: [8, 8] })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_BAL_ZERO' } },
    // L19 Hareketli cisimlerin dengesi: bileşke 0 → hareketli araba DURMAZ, aynı hızla sürer
    { id: '113', lv: 19, phase: 'model', demo: true, obj: 'car', why: 'bal0', steps: [mv({ v0: 1, adj: [0, 1], init: [0, 0], ok: [4, 4] })] },
    { id: '114', lv: 19, phase: 'guided', obj: 'car', why: 'bal0', steps: [mv({ v0: 1, adj: [0, 1], init: [5, 5], ok: [0, 0] })] },
    { id: '115', lv: 19, phase: 'guided', obj: 'car', why: 'bal0', steps: [mv({ v0: -1, adj: [0, 1], init: [0, 0], ok: [7, 7] })] },
    { id: '116', lv: 19, phase: 'partial', obj: 'car', why: 'bal0', steps: [mv({ v0: 1, fixR: [8], fixL: [8] }), { t: 'num', ans: 0, code: 'E_OPP_ADD' }] },
    { id: '117', lv: 19, phase: 'independent', obj: 'car', why: 'bal0', steps: [mv({ v0: 0, fixR: [6], fixL: [6] }), mv({ v0: 1, fixR: [6], fixL: [6] }), W({ rest: ['stays', 'moves'], mov: ['keeps', 'stops'] }, { rest: 'stays', mov: 'keeps' }, 'E_ZERO_STOP')],
      alts: [{ steps: [mv({ v0: 0, fixR: [9], fixL: [9] }), mv({ v0: -1, fixR: [9], fixL: [9] }), W({ rest: ['stays', 'moves'], mov: ['keeps', 'stops'] }, { rest: 'stays', mov: 'keeps' }, 'E_ZERO_STOP')] }] },
    { id: '118', lv: 19, phase: 'transfer', obj: 'car', why: 'bal0', steps: [mv({ v0: 1, adj: [0, 1], init: [0, 0], ok: [6, 6] })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_ZERO_STOP' } },
    // L20 Duran cisimde dengesizlik: bileşke 0 değilse duran cisim bileşke yönünde harekete başlar
    { id: '119', lv: 20, phase: 'model', demo: true, why: 'unb', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], ok: [5, 2] })] },
    { id: '120', lv: 20, phase: 'guided', obj: 'car', why: 'unb', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], ok: [4, 9] })] },
    { id: '121', lv: 20, phase: 'guided', why: 'unb', steps: [mv({ v0: 0, adj: [0], fixL: [5], init: [5, 0], ok: [8] })] },
    { id: '122', lv: 20, phase: 'partial', why: 'unb', steps: [mv({ v0: 0, adj: [0, 1], init: [10, 10], ok: [10, 0] })] },
    { id: '123', lv: 20, phase: 'independent', obj: 'car', why: 'unb', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'L', combos: 3 })],
      alts: [{ steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'R', combos: 3 })] }] },
    { id: '124', lv: 20, phase: 'transfer', why: 'unb', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'R', both: true })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_UNBAL_START' } },
    // L21 Hızlanma ve yavaşlama: net kuvvet hareketle aynı yönde → hızlanır; zıt → yavaşlar
    { id: '125', lv: 21, phase: 'model', demo: true, obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [5], fixL: [] })] },
    { id: '126', lv: 21, phase: 'guided', obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [], fixL: [5] })] },
    { id: '127', lv: 21, phase: 'guided', obj: 'car', why: 'acc', steps: [mv({ v0: -1, fixR: [], fixL: [6] })] },
    { id: '128', lv: 21, phase: 'partial', obj: 'car', why: 'acc', steps: [mv({ v0: -1, fixR: [6], fixL: [] })] },
    { id: '129', lv: 21, phase: 'independent', obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [2], fixL: [] }), mv({ v0: 1, fixR: [6], fixL: [] }), W({ more: ['n6', 'n2', 'nsame'] }, { more: 'n6' }, 'E_MAG_CMP')],
      alts: [{ steps: [mv({ v0: -1, fixR: [], fixL: [3] }), mv({ v0: -1, fixR: [], fixL: [7] }), W({ more: ['n7', 'n3', 'nsame'] }, { more: 'n7' }, 'E_MAG_CMP')] }] },
    { id: '130', lv: 21, phase: 'transfer', obj: 'car', why: 'acc', steps: [mv({ v0: 1, adj: [1], fixR: [], init: [0, 0], want: 'L' })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_DIR_MOTION' } },
    // L22 Frenleme ve yön değiştirme: ters net kuvvet önce yavaşlatır, sürerse durdurur ve geri döndürür
    { id: '131', lv: 22, phase: 'model', demo: true, obj: 'car', why: 'brake', steps: [{ t: 'cut', v0: 1, stopAt: 4, goal: 'stop', f: 5 }] },
    { id: '132', lv: 22, phase: 'guided', obj: 'car', why: 'brake', steps: [mv({ v0: 1, fixR: [], fixL: [8] }), W({ s1: ['slower', 'back', 'stop'], s2: ['stop', 'slower', 'back'], s3: ['back', 'stop', 'slower'] }, { s1: 'slower', s2: 'stop', s3: 'back' }, 'E_REVERSE_NOW')] },
    { id: '133', lv: 22, phase: 'guided', obj: 'car', why: 'brake', steps: [{ t: 'cut', v0: -1, stopAt: 5, goal: 'stop', f: 4 }] },
    { id: '134', lv: 22, phase: 'partial', obj: 'car', why: 'brake', steps: [{ t: 'cut', v0: 1, stopAt: 6, goal: 'slow', f: 3 }] },
    { id: '135', lv: 22, phase: 'independent', obj: 'car', why: 'brake', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'R' }), { t: 'cut', v0: 1, stopAt: 5, goal: 'stop', f: 4 }],
      alts: [{ steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'L' }), { t: 'cut', v0: -1, stopAt: 4, goal: 'stop', f: 5 }] }] },
    { id: '136', lv: 22, phase: 'transfer', obj: 'car', why: 'brake', steps: [{ t: 'cut', v0: 1, stopAt: 4, goal: 'stop', f: 6 }], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_REVERSE_NOW' } },
    // L23 Hareket tahminleri: aynı kuvvetler, farklı başlangıç hareketi → farklı değişim
    { id: '137', lv: 23, phase: 'model', demo: true, obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [9], fixL: [4] })] },
    { id: '138', lv: 23, phase: 'guided', obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [4], fixL: [9], trail: true })] },
    { id: '139', lv: 23, phase: 'guided', obj: 'car', why: 'acc', steps: [mv({ v0: -1, fixR: [8], fixL: [3], trail: true })] },
    { id: '140', lv: 23, phase: 'partial', obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [6], fixL: [6], trail: true })] },
    { id: '141', lv: 23, phase: 'independent', st: 'board', obj: 'car', why: 'acc', steps: [{ t: 'sort', items: ['movR', 'movL', 'rest0'], bins: ['poss', 'imposs'], ok: { movR: 'poss', movL: 'poss', rest0: 'poss' }, code: 'E_DIR_MOTION' }],
      alts: [{ steps: [mv({ v0: 1, fixR: [2], fixL: [7] }), mv({ v0: -1, fixR: [2], fixL: [7] })] }] },
    { id: '142', lv: 23, phase: 'transfer', obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [3], fixL: [7] }), mv({ v0: 0, fixR: [3], fixL: [7] }), mv({ v0: -1, fixR: [3], fixL: [7] })] },
    // L24 Araştırma sorusu ve hipotez (hipotez panosu: kartlardan sınanabilir cümle)
    { id: '143', lv: 24, phase: 'model', demo: true, st: 'board', why: 'sci', steps: [W({ var: ['balanced', 'color'], out: ['speed', 'beauty'] }, { var: 'balanced', out: 'speed' }, 'E_HYP')] },
    { id: '144', lv: 24, phase: 'guided', st: 'board', obj: 'car', why: 'sci', steps: [W({ pred: ['slower', 'faster', 'nochange'], cause: ['oppdir', 'samedir'] }, { pred: 'slower', cause: 'oppdir' }, 'E_DIR_MOTION'), mv({ st: 'lane', v0: 1, adj: [1], init: [0, 0], want: 'L', pred: false, okKey: 'ok.b.144' })] }, // hipotez pistte sınanır
    { id: '145', lv: 24, phase: 'guided', st: 'board', why: 'sci', steps: [W({ h: ['hbeauty', 'hmeasure', 'hcolor'] }, { h: 'hmeasure' }, 'E_HYP')] },
    { id: '146', lv: 24, phase: 'partial', st: 'board', why: 'sci', steps: [W({ iv: ['bigger', 'colorch'], dv: ['more', 'less'] }, { iv: 'bigger', dv: 'more' }, 'E_HYP'), mv({ st: 'lane', v0: 0, adj: [0], init: [0, 0], ok: [7, null], over: 3, rival: 3, pred: false, okKey: 'ok.b.146' })] }, // eşit sandıkla karşılaştırma
    { id: '147', lv: 24, phase: 'independent', st: 'board', why: 'sci', steps: [W({ h1: ['zkeeps', 'zstops'], h2: ['nzchg', 'nznone'] }, { h1: 'zkeeps', h2: 'nzchg' }, 'E_HYP')],
      alts: [{ steps: [W({ h1: ['zstops', 'zkeeps'], h2: ['nznone', 'nzchg'] }, { h1: 'zkeeps', h2: 'nzchg' }, 'E_HYP')] }] },
    { id: '148', lv: 24, phase: 'transfer', st: 'board', why: 'sci', steps: [{ t: 'sort', items: ['sq', 'sh', 'so', 'sc'], bins: ['bq', 'bh', 'bo', 'bc'], ok: { sq: 'bq', sh: 'bh', so: 'bo', sc: 'bc' }, code: 'E_HYP' }] },
    // L25 Deney değişkenleri ve düzenek (değişken rozetleri, düzenek tezgâhı)
    { id: '149', lv: 25, phase: 'model', demo: true, st: 'board', why: 'sci', steps: [W({ ivar: ['vforce', 'vmass', 'vtrack'] }, { ivar: 'vforce' }, 'E_CONTROL')] },
    { id: '150', lv: 25, phase: 'guided', st: 'board', why: 'sci', steps: [W({ dvar: ['vspeedch', 'vcolor', 'vforce'] }, { dvar: 'vspeedch' }, 'E_CONTROL')] },
    { id: '151', lv: 25, phase: 'guided', obj: 'car', why: 'sci', steps: [{ t: 'sort', items: ['mass', 'track', 'force', 'time'], bins: ['keep', 'change'], ok: { mass: 'keep', track: 'keep', force: 'change', time: 'keep' }, code: 'E_CONTROL' }] },
    { id: '152', lv: 25, phase: 'partial', obj: 'car', why: 'sci', steps: [W({ fix: ['fmass', 'fforce', 'fboth'] }, { fix: 'fmass' }, 'E_CONTROL'), mv({ v0: 0, fixR: [6], fixL: [] })] },
    { id: '153', lv: 25, phase: 'independent', obj: 'car', why: 'sci', steps: [{ t: 'sort', items: ['car', 'dyn', 'rope', 'track', 'thermo'], bins: ['use', 'nouse'], ok: { car: 'use', dyn: 'use', rope: 'use', track: 'use', thermo: 'nouse' }, code: 'E_CONTROL' }, mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'L' })],
      alts: [{ steps: [{ t: 'sort', items: ['car', 'dyn', 'rope', 'track', 'ruler2'], bins: ['use', 'nouse'], ok: { car: 'use', dyn: 'use', rope: 'use', track: 'use', ruler2: 'nouse' }, code: 'E_CONTROL' }, mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'R' })] }] },
    { id: '154', lv: 25, phase: 'transfer', why: 'sci', steps: [W({ pair: ['p55_83', 'p55_55'], keep: ['samecar', 'diffcar'] }, { pair: 'p55_83', keep: 'samecar' }, 'E_CONTROL'), mv({ v0: 0, fixR: [5], fixL: [5] }), mv({ v0: 0, fixR: [8], fixL: [3] })] },
    // L26 Deney ve veri kaydı: koşudan sonra bileşke ve gözlem tabloya (öğrenci yazar)
    { id: '155', lv: 26, obj: 'car', table: true, phase: 'model', demo: true, why: 'sci', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], ok: [5, 5] }), { t: 'num', ans: 0, code: 'E_DATA' }, W({ obs: ['orest', 'ostartR', 'ostartL'] }, { obs: 'orest' }, 'E_DATA')] },
    { id: '156', lv: 26, table: true, phase: 'guided', obj: 'car', why: 'sci', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], ok: [8, 3] }), { t: 'num', ans: 5, code: 'E_DATA' }, W({ obs: ['ostartR', 'orest', 'ostartL'] }, { obs: 'ostartR' }, 'E_DATA')] },
    { id: '157', lv: 26, table: true, phase: 'guided', obj: 'car', why: 'sci', steps: [mv({ v0: 1, adj: [0, 1], init: [0, 0], ok: [4, 4] }), { t: 'num', ans: 0, code: 'E_DATA' }, W({ obs: ['oconst', 'ostop', 'ofaster'] }, { obs: 'oconst' }, 'E_DATA')] },
    { id: '158', lv: 26, table: true, phase: 'partial', obj: 'car', why: 'sci', steps: [mv({ v0: 1, adj: [0, 1], init: [0, 0], ok: [3, 7] }), { t: 'num', ans: 4, code: 'E_DATA' }, W({ obs: ['oslower', 'ofaster', 'oconst'] }, { obs: 'oslower' }, 'E_DATA')] },
    // 159: tekrar = aynı düzeneği YENİDEN KURMAK; üçüncü denemede koşul değişmiş → tutarsızlığın nedeni kontrol (anlamlı varyasyon, üç özdeş koşu değil)
    { id: '159', lv: 26, phase: 'independent', obj: 'car', why: 'sci', table: true, steps: [mv({ v0: 0, fixR: [6], fixL: [2] }), mv({ v0: 0, adj: [0, 1], init: [0, 0], ok: [6, 2] }), mv({ v0: 0, fixR: [6], fixL: [5] }), W({ cons: ['ccons', 'c12', 'crand'], why: ['csame', 'cchanged', 'cluck'] }, { cons: 'c12', why: 'cchanged' }, 'E_CONTROL')],
      alts: [{ steps: [mv({ v0: 1, fixR: [3], fixL: [7] }), mv({ v0: 1, adj: [0, 1], init: [0, 0], ok: [3, 7] }), mv({ v0: 1, fixR: [7], fixL: [7] }), W({ cons: ['crand', 'c12', 'ccons'], why: ['cluck', 'csame', 'cchanged'] }, { cons: 'c12', why: 'cchanged' }, 'E_CONTROL')] }] },
    { id: '160', lv: 26, table: true, phase: 'transfer', why: 'sci', steps: [mv({ v0: 0, fixR: [9], fixL: [4] }), { t: 'num', ans: 5, code: 'E_OPP_ADD' }, W({ ndir: ['dR', 'dL'] }, { ndir: 'dR' }, 'E_OPP_DIR')] },
    // L27 Bilimsel çıkarım ve rapor
    { id: '161', lv: 27, phase: 'model', demo: true, st: 'board', obj: 'car', why: 'sci', steps: [W({ rest: ['stays', 'moves'], mov: ['keeps', 'stops'] }, { rest: 'stays', mov: 'keeps' }, 'E_ZERO_STOP')] },
    { id: '162', lv: 27, phase: 'guided', obj: 'car', why: 'acc', steps: [mv({ v0: 1, fixR: [5], fixL: [] }), mv({ v0: 1, fixR: [], fixL: [5] })] },
    { id: '163', lv: 27, phase: 'guided', st: 'board', why: 'sci', steps: [W({ act: ['arepeat', 'achange', 'aignore'] }, { act: 'arepeat' }, 'E_DATA_FIX')] },
    { id: '164', lv: 27, phase: 'partial', st: 'board', why: 'sci', steps: [W({ p1: ['rq', 'rc'], p2: ['rh', 'ro'], p3: ['rp', 'rh'], p4: ['rc', 'rq'] }, { p1: 'rq', p2: 'rh', p3: 'rp', p4: 'rc' }, 'E_HYP')] },
    { id: '165', lv: 27, phase: 'independent', st: 'board', why: 'sci', steps: [{ t: 'sort', items: ['vk', 'vq', 'vo', 'vr'], bins: ['bk', 'bq', 'bo', 'br'], ok: { vk: 'bk', vq: 'bq', vo: 'bo', vr: 'br' }, code: 'E_HYP' }],
      alts: [{ steps: [{ t: 'sort', items: ['vo', 'vk', 'vr', 'vq'], bins: ['bk', 'bq', 'bo', 'br'], ok: { vk: 'bk', vq: 'bq', vo: 'bo', vr: 'br' }, code: 'E_HYP' }] }] },
    { id: '166', lv: 27, phase: 'transfer', st: 'board', why: 'sci', steps: [W({ strong: ['ra', 'rb'], because: ['brep', 'bonce'] }, { strong: 'ra', because: 'brep' }, 'E_CONTROL')] },
    // L28 Günlük hayat ve mühendislik
    { id: '167', lv: 28, phase: 'model', demo: true, why: 'eng', steps: [mv({ v0: 0, fixR: [28], fixL: [35] }), { t: 'num', ans: 7, code: 'E_OPP_CALC' }] },
    { id: '168', lv: 28, phase: 'guided', obj: 'cart', why: 'eng', steps: [mv({ v0: 1, fixR: [18], fixL: [6] }), { t: 'num', ans: 12, code: 'E_OPP_CALC' }] },
    { id: '169', lv: 28, phase: 'guided', obj: 'bike', why: 'eng', steps: [mv({ v0: 1, adj: [1], fixR: [15], init: [0, 0], ok: [null, 15], pred: false })] },
    { id: '170', lv: 28, phase: 'partial', st: 'board', obj: 'elevator', why: 'eng', steps: [{ t: 'arrow', per: 1000, arrows: [{ n: 6000, fixed: true, ok: { d: 'U', len: 6 } }, { n: 6000, ok: { d: 'D', len: 6 } }] }, W({ net: ['e0', 'e6', 'e12'], mov: ['econst', 'efaster'] }, { net: 'e0', mov: 'econst' }, 'E_ZERO_STOP')] },
    { id: '171', lv: 28, phase: 'independent', hint: 'lift', st: 'crane', axis: 'y', why: 'eng', steps: [{ t: 'lift', weight: 100, opts: [100, 120, 80], ok: 120 }],
      alts: [{ steps: [{ t: 'lift', weight: 70, opts: [75, 50, 70], ok: 75 }] }] },
    { id: '172', lv: 28, phase: 'independent', obj: 'car', why: 'eng', steps: [mv({ v0: 1, fixR: [40], fixL: [55] }), { t: 'num', ans: 15, code: 'E_OPP_CALC' }],
      alts: [{ steps: [mv({ v0: 1, fixR: [30], fixL: [42] }), { t: 'num', ans: 12, code: 'E_OPP_CALC' }] }] },
    { id: '173', lv: 28, phase: 'independent', why: 'eng', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'R' }), { t: 'cut', v0: 1, stopAt: 5, goal: 'stop', f: 4 }],
      alts: [{ steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'L' }), { t: 'cut', v0: -1, stopAt: 6, goal: 'stop', f: 3 }] }] },
    { id: '174', lv: 28, phase: 'transfer', st: 'board', why: 'eng', steps: [{ t: 'sort', items: ['xrope', 'xlamp', 'xbook', 'xcar', 'xkick', 'xbrake'], bins: ['bal', 'unbal'], ok: { xrope: 'bal', xlamp: 'bal', xbook: 'bal', xcar: 'unbal', xkick: 'unbal', xbrake: 'unbal' }, code: 'E_BAL_ZERO' }] },
    // L29 Kavram yanılgısı kapıları: karşı örneği dünyada kur, sonra iddiayı düzelt
    { id: '175', lv: 29, phase: 'repair', obj: 'car', why: 'mis', steps: [mv({ v0: 1, adj: [0, 1], init: [0, 0], ok: [6, 6] })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_ZERO_STOP' } },
    { id: '176', lv: 29, phase: 'repair', obj: 'car', why: 'mis', steps: [mv({ v0: 1, fixR: [], fixL: [5] })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_DIR_MOTION' } },
    { id: '177', lv: 29, phase: 'repair', why: 'mis', steps: [mv({ v0: 0, adj: [0, 1], init: [0, 0], want: 'R', both: true })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_BAL_ZERO' } },
    { id: '178', lv: 29, phase: 'repair', st: 'board', why: 'mis', steps: [{ t: 'arrow', per: 1, eqopp: true, arrows: [{ n: 3, ok: { d: 'R', len: 3 } }, { n: 3, ok: { d: 'L', len: 3 } }] }], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_DIR_LINE' } },
    { id: '179', lv: 29, phase: 'independent', why: 'mis', steps: [mv({ v0: 0, adj: [1], fixR: [9], init: [0, 0], ok: [null, 9] })], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_BAL_SAME' },
      alts: [{ steps: [mv({ v0: 0, adj: [1], fixR: [13], init: [0, 0], ok: [null, 13] })] }] },
    { id: '180', lv: 29, phase: 'independent', why: 'sci', steps: [W({ mass: ['msame', 'mdiff'], track: ['tsame', 'tdiff'], force: ['fchange', 'fsame'] }, { mass: 'msame', track: 'tsame', force: 'fchange' }, 'E_CONTROL')],
      alts: [{ steps: [W({ mass: ['mdiff', 'msame'], track: ['tdiff', 'tsame'], force: ['fsame', 'fchange'] }, { mass: 'msame', track: 'tsame', force: 'fchange' }, 'E_CONTROL')] }] },
  ].map((t) => ({ st: 'lane', obj: 'crate', axis: 'x', forces: [], ...t, basic: true, motion: true }));
  // Seviye sonu MEYDAN OKUMA (isteğe bağlı, ustalığa sayılmaz, süre yok). Altı seviyede altı FARKLI hedef; hepsi seviyenin fiziğiyle çözülür:
  // ch18 kadro kur, sandık kıpırdamasın · ch19 fenerlerin ritmi (hız sabit kalsın) · ch20 kızak yarışı (daha büyük bileşke) ·
  // ch21 iz dedektifi (verilen izi kuvvet planıyla üret) · ch22 fren planı (gerçekten dur: önce kuvvet, sonra fren, sonra bileşke 0) · ch23 geri dön ve park et.
  const CH = (id, lv, obj, step) => ({ id, lv, phase: 'bonus', bonus: true, why: 'ch', hint: id, st: 'lane', obj, axis: 'x', forces: [], basic: true, motion: true, steps: [step] });
  T.push(CH('ch18', 18, 'crate', { t: 'crew', v0: 0, fixL: [3, 4], pool: [2, 5, 4] }),
    CH('ch19', 19, 'car', mv({ v0: 1, adj: [0], init: [0, 0], fixR: [3], fixL: [8], ok: [5, null], pred: false, chal: 'beat' })),
    CH('ch20', 20, 'crate', mv({ v0: 0, adj: [0], init: [0, 0], fixL: [6], ok: [11, null], pred: false, chal: 'race', rival: 4 })),
    CH('ch21', 21, 'car', { t: 'plan', v0: 1, x0: -4.6, n: 3, goal: 'match', sol: ['R', '0', 'L'] }),
    CH('ch22', 22, 'car', { t: 'plan', v0: 1, x0: -4.6, n: 3, goal: 'stop', sol: ['R', 'L', 'L'] }),
    CH('ch23', 23, 'car', { t: 'plan', v0: -1, x0: 1.2, n: 4, goal: 'stop', sol: ['R', 'R', '0', 'L'] }));
  const ALTS = T.flatMap((t) => (t.alts || []).map((a, k) => ({ ...t, ...a, id: `${t.id}a${k + 1}`, base: t.id, alt: true, variant: true, alts: undefined, claim: a.steps.some((s) => s.t === 'mv') ? t.claim : undefined })));
  const ERR = { E_BAL_ZERO: 18, E_ZERO_STOP: 19, E_UNBAL_START: 20, E_DIR_MOTION: 21, E_REVERSE_NOW: 22, E_BRAKE: 22, E_HYP: 24, E_CONTROL: 25, E_DATA: 26, E_DATA_FIX: 27, E_MV_SET: 20 };
  // G7 yöntem cümleleri
  const WHY = {
    bal0: { slots: { rest: ['moves', 'stays'], mov: ['stops', 'keeps'] }, ok: { rest: 'stays', mov: 'keeps' }, code: (w) => (w.rest !== 'stays' ? 'E_BAL_ZERO' : 'E_ZERO_STOP') },
    unb: { slots: { need: ['nzero', 'nonly'], dir: ['dnet', 'dany'] }, ok: { need: 'nzero', dir: 'dnet' }, code: () => 'E_UNBAL_START' },
    acc: { slots: { same: ['slower', 'faster'], opp: ['faster', 'slower'] }, ok: { same: 'faster', opp: 'slower' }, code: () => 'E_DIR_MOTION' },
    brake: { slots: { first: ['back', 'slower'], then: ['tstay', 'back'] }, ok: { first: 'slower', then: 'back' }, code: () => 'E_REVERSE_NOW' },
    sci: { slots: { hyp: ['vague', 'testable'], ctrl: ['allvar', 'onevar'] }, ok: { hyp: 'testable', ctrl: 'onevar' }, code: (w) => (w.hyp !== 'testable' ? 'E_HYP' : 'E_CONTROL') },
    eng: { slots: { cv: ['big', 'zero'], lift: ['equal', 'bigger'] }, ok: { cv: 'zero', lift: 'bigger' }, code: (w) => (w.cv !== 'zero' ? 'E_ZERO_STOP' : 'E_UNBAL_START') },
    ch: { slots: { need: ['nzero', 'nonly'], dir: ['dnet', 'dany'] }, ok: { need: 'nzero', dir: 'dnet' }, code: () => 'E_OPP_CALC' },
    mis: { slots: { zero: ['stops', 'keeps'], dir: ['dmotion', 'dchange'] }, ok: { zero: 'keeps', dir: 'dchange' }, code: (w) => (w.zero !== 'keeps' ? 'E_ZERO_STOP' : 'E_DIR_MOTION') },
  };
  // ---------------------------------------------------------------- adım motoru genişlemesi
  const MAXF = 60; const MAXK = 9;
  const comboKey = (s, st) => (s.t === 'mv' ? sides(s, st).join(',') : base.comboKey ? base.comboKey(s, st) : st.r ? st.r[0].mode : '');
  function stepInit(s) {
    if (s.t === 'mv') return { v: (s.init || [0, 0]).slice(), f: null, combos: [] };
    if (s.t === 'cut') return { k: 0 };
    if (s.t === 'plan') return { p: Array(s.n).fill(null) };
    if (s.t === 'crew') return { c: s.pool.map(() => false) };
    if (s.t === 'lift') return { m: null };
    return base.stepInit(s);
  }
  /** mv: kurulacak doğru kuvvetler (varsa) */
  function mvTarget(s, st) {
    if (s.ok) return [s.ok[0] ?? st.v[0], s.ok[1] ?? st.v[1]];
    if (!s.want) return st.v.slice();
    const used = (st.combos || []).map((c) => c);
    const cand = [];
    for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) { if (!s.adj.includes(0) && a !== st.v[0]) continue; if (!s.adj.includes(1) && b !== st.v[1]) continue;
      const R = sum(s.fixR || []) + (s.adj.includes(0) ? a : 0), L = sum(s.fixL || []) + (s.adj.includes(1) ? b : 0); const n = R - L;
      if ((s.want === 'R' ? n > 0 : n < 0) && (!s.both || (a > 0 && b > 0)) && !used.includes(`${R},${L}`)) cand.push([a, b]); }
    cand.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[0] - q[0]); return cand[0] || st.v.slice();
  }
  function solution(s, st) {
    if (s.t === 'mv') { const v = mvTarget(s, st); const net = sides(s, { v }); return { v, f: s.pred ? outcome(s.v0, net[0] - net[1]) : null }; }
    if (s.t === 'cut') return { k: s.goal === 'slow' ? Math.max(1, s.stopAt - 2) : s.stopAt };
    if (s.t === 'plan') return { p: s.sol.slice() };
    if (s.t === 'crew') { const L = sum(s.fixL); for (let b = 1; b < 1 << s.pool.length; b++) { const c = s.pool.map((_, i) => !!(b & (1 << i))); if (crewSum(s, { c }) === L) return { c }; } }
    if (s.t === 'lift') return { m: s.ok };
    if (s.t === 'num' && s.ans != null) return { v: s.ans };
    return base.solution(s, st);
  }
  function ready(s, st) {
    if (s.t === 'mv') return !s.pred || !!st.f;
    if (s.t === 'cut') return st.k > 0;
    if (s.t === 'plan') return st.p.every((x) => x);
    if (s.t === 'crew') return st.c.some((x) => x);
    if (s.t === 'lift') return st.m != null;
    return base.ready(s, st);
  }
  function predCode(want, got, v0) {
    if (want === 'rest') return 'E_BAL_ZERO';
    if (want === 'const') return 'E_ZERO_STOP';
    if (want === 'startR' || want === 'startL') return got === 'rest' || got === 'const' ? 'E_UNBAL_START' : 'E_OPP_DIR';
    if (got === 'const' || got === 'rest') return v0 ? 'E_ZERO_STOP' : 'E_UNBAL_START';
    return 'E_DIR_MOTION';
  }
  function evaluate(s, st) {
    const no = (code, resp) => ({ ok: false, code, resp: String(resp) });
    const yes = (resp) => ({ ok: true, code: null, resp: String(resp) });
    if (s.t === 'mv') {
      const [R, L] = sides(s, st); const net = R - L; const resp = `${R}/${L}:${st.f || ''}`;
      const n = Math.abs(net); const mk = (code, key, x = {}) => ({ ...no(code, resp), key, n, ...x }); // key: dünyada olanı anlatan metin (yanlış fizik anlatmasın)
      if (s.chal === 'beat') return net === 0 ? { ...yes(resp), okKey: 'ok.b.beat' } : mk('E_BAL_ZERO', net > 0 ? 'mv.beat.fast' : 'mv.beat.slow', { vars: { l: L, r: R } });
      if (s.chal === 'race') { const v = { l: L, r: R, q: s.rival }; return net === s.rival + 1 ? { ...yes(resp), okKey: 'ok.b.race', n, vars: v } : net > s.rival ? mk('E_MAG_CMP', 'mv.race.much', { vars: v }) : net === s.rival ? mk('E_MAG_CMP', 'mv.race.tie', { vars: v }) : net > 0 ? mk('E_MAG_CMP', 'mv.race.lose', { vars: v }) : mk('E_UNBAL_START', net ? 'mv.race.back' : 'mv.race.rest', { vars: v }); }
      if (s.over != null) return net > s.over ? { ...yes(resp), okKey: s.okKey, n } : mk('E_MAG_CMP', net === s.over ? 'mv.over.tie' : 'mv.over.low', { vars: { q: s.over } });
      if (s.ok) { const want = mvTarget(s, st); if (st.v[0] !== want[0] || st.v[1] !== want[1]) { const wn = (s.ok[0] ?? st.v[0]) - (s.ok[1] ?? st.v[1]); return wn === 0 ? mk('E_BAL_MAG', net === 0 ? 'mv.balWrongPair' : 'mv.balNot') : mk('E_MV_SET', 'mv.setOff'); } }
      if (s.want) { if (s.want === 'R' ? net <= 0 : net >= 0) return net === 0 ? mk('E_BAL_ZERO', 'mv.want0') : mk('E_OPP_DIR', 'mv.wantOpp'); if (s.both && !(st.v[0] > 0 && st.v[1] > 0)) return no('E_MV_SET', resp); if (s.combos && (st.combos || []).includes(`${R},${L}`)) return no('E_DESIGN_SAME', resp); }
      if (s.pred) { const o = outcome(s.v0, net); if (st.f !== o) return mk(predCode(o, st.f, s.v0), `mv.saw.${o}${reverses(s, net) ? 'Back' : ''}`, { pre: `mv.got.${st.f === 'rest' && s.v0 ? 'restM' : st.f}` }); }
      return s.okKey ? { ...yes(resp), okKey: s.okKey, n } : yes(resp);
    }
    if (s.t === 'cut') { const ok = s.goal === 'slow' ? st.k >= 1 && st.k <= s.stopAt : st.k === s.stopAt; if (ok) return { ...yes(st.k), okKey: st.k < s.stopAt ? 'ok.b.cutSlow' : 'ok.b.cut' }; return no(st.k > s.stopAt ? 'E_REVERSE_NOW' : 'E_BRAKE', st.k); }
    if (s.t === 'plan') {
      const resp = st.p.join(' '); const bad = s.sol.findIndex((x, i) => x !== st.p[i]); const e = planEnd(s, st.p), w = planEnd(s, s.sol);
      if (s.goal === 'match') return bad < 0 ? { ...yes(resp), okKey: 'ok.b.match' } : { ...no('E_DIR_MOTION', resp), key: 'plan.match', vars: { k: bad + 1 } };
      if (e.v) return { ...no('E_BRAKE', resp), key: e.v > 0 ? 'plan.movR' : 'plan.movL' };
      return e.u === w.u ? { ...yes(resp), okKey: s.v0 < 0 ? 'ok.b.uturn' : 'ok.b.park' } : { ...no('E_BRAKE', resp), key: e.u < w.u ? 'plan.before' : 'plan.after' };
    }
    if (s.t === 'crew') { const R = crewSum(s, st), L = sum(s.fixL); const vars = { r: R, l: L, n: Math.abs(R - L) }; return R === L ? { ...yes(R), okKey: 'ok.b.crew', vars } : { ...no('E_BAL_MAG', R), key: R > L ? 'crew.right' : 'crew.left', vars }; }
    if (s.t === 'lift') { const vars = { m: st.m, w: s.weight, n: Math.abs(st.m - s.weight) }; return st.m > s.weight ? { ...yes(st.m), okKey: 'ok.b.lift', vars } : { ...no('E_UNBAL_START', st.m), key: st.m === s.weight ? 'lift.eq' : 'lift.less', vars }; }
    if (s.t === 'num' && s.ans != null) return st.v === s.ans ? yes(st.v) : no(s.code || 'E_DATA', st.v);
    if (s.t === 'words' && s.code) { const k = Object.keys(s.ok).find((q) => st.w[q] !== s.ok[q]); return k ? no(s.code, Object.values(st.w).join(' ')) : yes(Object.values(st.w).join(' ')); }
    return base.evaluate(s, st);
  }
  function actions(s, st) {
    if (s.t === 'mv') {
      const a = []; const push = (id, type = 'set', drag = false) => a.push({ id, type, ...(drag ? { drag: true } : {}) });
      for (const j of s.adj || []) { push(`m${j}-up`); push(`m${j}-down`); for (let k = 0; k <= 20; k++) push(`m${j}=${k}`, 'set', true); }
      if (s.pred) for (const f of flagsFor(s)) push(`fl-${f}`); // dokunmatikte gösterilen bayraklarla aynı
      if (ready(s, st)) push('run', 'release'); if (s.chal) push('skip', 'nav'); return a;
    }
    if (['plan', 'crew', 'lift'].includes(s.t)) {
      const ids = s.t === 'plan' ? st.p.flatMap((_, i) => ['L', '0', 'R'].map((d) => `p${i}-${d}`)) : s.t === 'crew' ? s.pool.map((_, i) => `crew-${i}`) : s.opts.map((o) => `lift-${o}`);
      const a = ids.map((id) => ({ id, type: 'set' })); if (ready(s, st)) a.push({ id: 'run', type: 'release' }); if (s.t !== 'lift') a.push({ id: 'skip', type: 'nav' }); return a;
    }
    if (s.t === 'cut') { const a = []; for (let k = 1; k <= MAXK; k++) a.push({ id: `k=${k}`, type: 'set', drag: true }); a.push({ id: 'k-up', type: 'set' }, { id: 'k-down', type: 'set' }); if (ready(s, st)) a.push({ id: 'run', type: 'release' }); return a; }
    if (s.t === 'num' && s.ans != null) { const a = [{ id: 'v-up', type: 'set' }, { id: 'v-down', type: 'set' }]; for (let k = 0; k <= MAXF; k++) a.push({ id: `v=${k}`, type: 'set', drag: true }); a.push({ id: 'check', type: 'check' }); return a; }
    return base.actions(s, st);
  }
  function good(s, st) {
    if (s.t === 'mv') { const sol = solution(s, st); const j = (s.adj || []).find((q) => st.v[q] !== sol.v[q]); if (j != null) return `m${j}=${sol.v[j]}`; if (s.pred && st.f !== sol.f) return `fl-${sol.f}`; return 'run'; }
    if (s.t === 'plan') { const i = s.sol.findIndex((x, q) => st.p[q] !== x); return i < 0 ? 'run' : `p${i}-${s.sol[i]}`; }
    if (s.t === 'crew') { const c = solution(s, st).c; const i = c.findIndex((x, q) => st.c[q] !== x); return i < 0 ? 'run' : `crew-${i}`; }
    if (s.t === 'lift') return st.m === s.ok ? 'run' : `lift-${s.ok}`;
    if (s.t === 'cut') { const k = solution(s, st).k; return st.k === k ? 'run' : `k=${k}`; }
    if (s.t === 'num' && s.ans != null) return st.v === s.ans ? 'check' : `v=${s.ans}`;
    return base.good(s, st);
  }
  function select(s, st, id) {
    let m;
    if (s.t === 'mv') {
      if ((m = /^m([01])(?:=(\d+)|-(up|down))$/.exec(id)) && (s.adj || []).includes(+m[1])) { const j = +m[1]; st.v[j] = Math.max(0, Math.min(20, m[2] != null ? +m[2] : st.v[j] + (m[3] === 'up' ? 1 : -1))); return true; }
      if ((m = /^fl-(\w+)$/.exec(id)) && s.pred && FLAGS.includes(m[1])) { st.f = m[1]; return true; }
      return false;
    }
    if (s.t === 'plan') { if ((m = /^p(\d)-([RL0])$/.exec(id)) && +m[1] < s.n) { st.p[+m[1]] = m[2]; return true; } return false; }
    if (s.t === 'crew') { if ((m = /^crew-(\d)$/.exec(id)) && +m[1] < s.pool.length) { st.c[+m[1]] = !st.c[+m[1]]; return true; } return false; }
    if (s.t === 'lift') { if ((m = /^lift-(\d+)$/.exec(id)) && s.opts.includes(+m[1])) { st.m = +m[1]; return true; } return false; }
    if (s.t === 'cut') { if ((m = /^k(?:=(\d+)|-(up|down))$/.exec(id))) { st.k = Math.max(1, Math.min(MAXK, m[1] != null ? +m[1] : st.k + (m[2] === 'up' ? 1 : -1))); return true; } return false; }
    if (s.t === 'num' && s.ans != null) { if ((m = /^v(?:=(\d+)|-(up|down))$/.exec(id))) { st.v = Math.max(0, Math.min(MAXF, m[1] != null ? +m[1] : st.v + (m[2] === 'up' ? 1 : -1))); return true; } return false; }
    return base.select(s, st, id);
  }
  function demoFill(s, st) { if (['mv', 'cut', 'plan', 'crew', 'lift'].includes(s.t) || (s.t === 'num' && s.ans != null)) { const sol = solution(s, st); for (const k of Object.keys(sol)) st[k] = JSON.parse(JSON.stringify(sol[k])); return; } base.demoFill(s, st); }
  const runs = (s) => ['mv', 'cut', 'plan', 'crew', 'lift'].includes(s.t) || base.runs(s);
  Object.assign(KB, {
    TASKS: [...base.TASKS, ...T], ALTS: [...base.ALTS, ...ALTS], ERR: { ...base.ERR, ...ERR }, WHY: { ...base.WHY, ...WHY },
    stepInit, solution, ready, evaluate, actions, good, select, demoFill, runs, comboKey,
    FLAGS, flagsFor, outcome, reverses, sides, mvPath, cutPath, planPath, planEnd, liftPath, crewSum, SEG, mvTarget, V0, VC, TT, TICK, MAXK, tickX: (k) => -4.4 + (k - 1) * 1.1,
  });
})();
