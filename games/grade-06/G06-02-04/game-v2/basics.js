// Kuvvet Arenası v2 (G06-02-04) — temel seviyeler L01–L08 (tasks.json görev 001–052, hepsi özgün). SAF kurallar, DOM yok.
// Her görev bir ya da daha çok dünya ADIMI'dır (steps); cevap dünyada eylemdir: robotu sandığın bir yanına koy ve it/çek,
// kızağa kuvvet uygula, yayı sık, dinamometreyi seç/oku/sıfırla, halatı kancaya tak, ok ucunu şema tahtasında sürükle.
// rules.js bu modülü çağırır (ctx: attempt, independent, finish). Adım türleri:
//  pp itme/çekme · eff hareket etkisi · press/sort şekil değişimi ve sınıflama · pick dünyada seçim · num ölçek okuma
//  zero sıfır ayarı · hang yük asma (gözlem) · pt uygulama noktası + yön · order büyüklük sırası · count ölçek birimi
//  set kuvvet kur · arrow şema tahtasında ok çiz/düzelt · words özellikleri adlandır.
(() => {
  const D4 = ['R', 'L', 'U', 'D'];
  const OPP = { R: 'L', L: 'R', U: 'D', D: 'U' };
  const LINE = { R: 'H', L: 'H', U: 'V', D: 'V' };
  // ---------------------------------------------------------------- görevler (sayılar/yönler görev metniyle birebir)
  const B = [
    // L01 İtme ve çekme: itme kuvveti cismi iten robottan UZAĞA, çekme kuvveti çeken robota DOĞRU götürür
    { id: '001', lv: 1, phase: 'model', demo: true, steps: [{ t: 'pp', target: 1, need: 'push' }] },
    { id: '002', lv: 1, phase: 'guided', steps: [{ t: 'pp', target: -1, need: 'pull' }] },
    { id: '003', lv: 1, phase: 'guided', steps: [{ t: 'sort', items: ['cart', 'drawer', 'haul', 'door'], bins: ['push', 'pull'], ok: { cart: 'push', drawer: 'pull', haul: 'pull', door: 'push' }, code: 'E_PP_SORT' }] },
    { id: '004', lv: 1, phase: 'partial', steps: [{ t: 'pp', target: 1, combos: 2 }] },
    { id: '005', lv: 1, phase: 'independent', steps: [{ t: 'pp', target: 1, wall: 'L' }], alts: [{ steps: [{ t: 'pp', target: -1, wall: 'R' }] }] },
    { id: '006', lv: 1, phase: 'transfer', steps: [{ t: 'pp', n: 2, target: -1, distinct: true }], alts: [{ steps: [{ t: 'pp', n: 2, target: 1, distinct: true }] }] },
    // L02 Kuvvetin etkileri: harekete başlatma, durdurma, hızlandırma, yavaşlatma, yön değiştirme; şekil değişimi
    { id: '007', lv: 2, phase: 'model', demo: true, obj: 'car', steps: [{ t: 'eff', v0: 0, goal: 'start', zone: 1 }] },
    { id: '008', lv: 2, phase: 'guided', obj: 'ball', steps: [{ t: 'eff', v0: 1.6, goal: 'stop' }] },
    { id: '009', lv: 2, phase: 'guided', obj: 'car', steps: [{ t: 'eff', v0: 1.2, goal: 'faster' }] },
    { id: '010', lv: 2, phase: 'partial', obj: 'car', steps: [{ t: 'eff', v0: -2.2, goal: 'slower' }] },
    { id: '011', lv: 2, phase: 'independent', obj: 'ball', steps: [{ t: 'eff', v0: 1.6, goal: 'turn' }], alts: [{ obj: 'car', steps: [{ t: 'eff', v0: -1.6, goal: 'slower' }] }, { obj: 'ball', steps: [{ t: 'eff', v0: -1.4, goal: 'faster' }] }] },
    { id: '012', lv: 2, phase: 'transfer', st: 'bench', steps: [{ t: 'press', items: ['sponge', 'clay', 'spring'] }, { t: 'sort', items: ['sponge', 'clay', 'spring'], bins: ['tmp', 'perm'], ok: { sponge: 'tmp', clay: 'perm', spring: 'tmp' }, code: 'E_SHAPE' }] },
    // L03 Dinamometre: kuvvet ölçme aracı, birim N, bölme × bir bölmenin değeri, ölçüm sınırı, sıfır ayarı, uzama
    { id: '013', lv: 3, phase: 'model', demo: true, st: 'crane', steps: [{ t: 'pick', opts: ['ruler', 'thermo', 'scale', 'dyn'], ok: 'dyn', code: 'E_TOOL', scene: 'tools' }] },
    { id: '014', lv: 3, phase: 'guided', st: 'crane', steps: [{ t: 'pick', opts: ['kg', 'N', 'm', 'C'], ok: 'N', code: 'E_UNIT', scene: 'unit' }] },
    { id: '015', lv: 3, phase: 'guided', st: 'crane', steps: [{ t: 'num', div: 4, per: 1 }] },
    { id: '016', lv: 3, phase: 'partial', st: 'crane', steps: [{ t: 'num', div: 5, per: 2 }] },
    { id: '017', lv: 3, phase: 'independent', st: 'crane', steps: [{ t: 'num', div: 7, per: 1 }], alts: [{ steps: [{ t: 'num', div: 6, per: 2 }] }, { steps: [{ t: 'num', div: 3, per: 5 }] }] },
    { id: '018', lv: 3, phase: 'independent', st: 'crane', steps: [{ t: 'pick', caps: [5, 10, 30], load: 18, code: 'E_CAPACITY', scene: 'cap' }], alts: [{ steps: [{ t: 'pick', caps: [5, 20, 3], load: 12, code: 'E_CAPACITY', scene: 'cap' }] }] },
    { id: '019', lv: 3, phase: 'independent', st: 'crane', steps: [{ t: 'zero', off: 2 }], alts: [{ steps: [{ t: 'zero', off: -1 }] }, { steps: [{ t: 'zero', off: 3 }] }] },
    { id: '020', lv: 3, phase: 'transfer', st: 'crane', steps: [{ t: 'hang', ws: [3, 6, 9] }], claim: { opts: ['more', 'same', 'less'], ok: 'more', code: 'E_SPRING' } },
    // L04 Uygulama noktası: kuvvet oku kuvvetin uygulandığı noktadan (temas/kanca) başlar; nokta ve yön ayrı özelliklerdir
    { id: '021', lv: 4, phase: 'model', demo: true, steps: [{ t: 'pt', scene: 'push', ok: ['L'] }] },
    { id: '022', lv: 4, phase: 'guided', steps: [{ t: 'pt', ok: ['L'], dir: ['R'] }] },
    { id: '023', lv: 4, phase: 'guided', obj: 'car', steps: [{ t: 'pt', scene: 'rope', ok: ['R'], dir: ['R'] }] },
    { id: '024', lv: 4, phase: 'partial', steps: [{ t: 'pt', scene: 'rope', ok: ['L'], dir: ['L'], init: ['C'], initDir: ['L'] }] },
    { id: '025', lv: 4, phase: 'independent', steps: [{ t: 'pt', scene: 'two', ok: ['L', 'R'], dir: ['R', 'L'] }], alts: [{ steps: [{ t: 'pt', scene: 'two', ok: ['L', 'R'], dir: ['R', 'R'] }] }] },
    { id: '026', lv: 4, phase: 'transfer', st: 'board', steps: [{ t: 'pick', opts: ['d1', 'd2', 'd3'], ok: 'd2', code: 'E_POINT', scene: 'diagrams' }] },
    // L05 Kuvvetin büyüklüğü: N ile ölçülür, karşılaştırılır, okun boyu büyüklüğü gösterir (ölçekli)
    { id: '027', lv: 5, phase: 'model', demo: true, steps: [{ t: 'set', init: 3, ok: 6 }] },
    { id: '028', lv: 5, phase: 'guided', steps: [{ t: 'pick', opts: ['r0', 'r1'], forces: [-4, 9], ok: 'r1', code: 'E_MAG_CMP', scene: 'robots' }] },
    { id: '029', lv: 5, phase: 'guided', steps: [{ t: 'order', vals: [2, 7, 5] }] },
    { id: '030', lv: 5, phase: 'partial', st: 'board', steps: [{ t: 'arrow', per: 2, arrows: [{ n: 8, ok: { d: 'R', len: 4 } }] }] },
    { id: '031', lv: 5, phase: 'independent', steps: [{ t: 'set', pair: true, ok: [6, 6] }], claim: { opts: ['eq', 'right', 'left'], ok: 'eq', code: 'E_MAG_EQ' }, alts: [{ steps: [{ t: 'set', pair: true, ok: [9, 9] }] }] },
    { id: '032', lv: 5, phase: 'transfer', st: 'board', steps: [{ t: 'count', n: 12, unit: 4 }], alts: [{ steps: [{ t: 'count', n: 15, unit: 5 }] }] },
    // L06 Yön ve doğrultu: doğrultu = okun üzerinde durduğu çizgi (yatay/düşey); yön = okun ucunun gösterdiği taraf
    { id: '033', lv: 6, phase: 'model', demo: true, st: 'board', steps: [{ t: 'arrow', per: 1, arrows: [{ n: 5, ok: { d: 'R', len: 5 } }] }, { t: 'words', slots: { yon: D4 }, ok: { yon: 'R' } }] },
    { id: '034', lv: 6, phase: 'guided', st: 'board', steps: [{ t: 'arrow', per: 1, arrows: [{ n: 5, ok: { d: 'L', len: 5 } }] }, { t: 'words', slots: { dogr: ['H', 'V'] }, ok: { dogr: 'H' } }] },
    { id: '035', lv: 6, phase: 'guided', st: 'board', steps: [{ t: 'arrow', per: 1, arrows: [{ n: 8, ok: { d: 'U', len: 8 } }] }, { t: 'words', slots: { dogr: ['H', 'V'], yon: D4 }, ok: { dogr: 'V', yon: 'U' } }] },
    { id: '036', lv: 6, phase: 'partial', st: 'board', steps: [{ t: 'sort', items: ['U', 'R', 'D'], bins: ['H', 'V'], ok: { U: 'V', R: 'H', D: 'V' }, code: 'E_DIR_LINE', arrows: true }] },
    { id: '037', lv: 6, phase: 'independent', st: 'board', steps: [{ t: 'sort', items: ['R', 'U', 'L', 'D'], bins: ['H', 'V'], ok: { R: 'H', U: 'V', L: 'H', D: 'V' }, code: 'E_DIR_LINE', arrows: true }], alts: [{ steps: [{ t: 'sort', items: ['D', 'L', 'U', 'R'], bins: ['H', 'V'], ok: { D: 'V', L: 'H', U: 'V', R: 'H' }, code: 'E_DIR_LINE', arrows: true }] }] },
    { id: '038', lv: 6, phase: 'independent', st: 'board', steps: [{ t: 'words', show: ['R', 'L'], compass: true, slots: { yonc: ['same', 'opp'], dogrc: ['same', 'diff'] }, ok: { yonc: 'opp', dogrc: 'same' } }], alts: [{ steps: [{ t: 'words', show: ['U', 'D'], compass: true, slots: { yonc: ['same', 'opp'], dogrc: ['same', 'diff'] }, ok: { yonc: 'opp', dogrc: 'same' } }] }] },
    { id: '039', lv: 6, phase: 'independent', st: 'board', steps: [{ t: 'show', show: ['R', 'L'], lens: [4, 4] }], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_DIR_LINE' }, alts: [{ steps: [{ t: 'show', show: ['U', 'D'], lens: [4, 4] }] }] },
    { id: '040', lv: 6, phase: 'transfer', st: 'board', steps: [{ t: 'words', show: ['R', 'U', 'L', 'D'], lens: [3, 4, 5, 6], per: 1, focus: 2, slots: { nokta: ['tip', 'start'], mag: [3, 4, 6], yon: D4, dogr: ['H', 'V'] }, ok: { nokta: 'start', mag: 4, yon: 'U', dogr: 'V' } }, { t: 'words', show: ['R', 'U', 'L', 'D'], lens: [3, 4, 5, 6], per: 1, focus: 3, slots: { nokta: ['start', 'tip'], mag: [3, 5, 6], yon: D4, dogr: ['H', 'V'] }, ok: { nokta: 'start', mag: 5, yon: 'L', dogr: 'H' } }] },
    // L07 Ölçekli kuvvet oku: kare sayısı = kuvvet ÷ bir karenin değeri
    { id: '041', lv: 7, phase: 'model', demo: true, st: 'board', steps: [{ t: 'arrow', per: 1, arrows: [{ n: 5, ok: { d: 'R', len: 5 } }] }] },
    { id: '042', lv: 7, phase: 'guided', st: 'board', steps: [{ t: 'arrow', per: 2, arrows: [{ n: 10, ok: { d: 'L', len: 5 } }] }] },
    { id: '043', lv: 7, phase: 'guided', st: 'board', steps: [{ t: 'arrow', per: 3, arrows: [{ n: 12, ok: { d: 'U', len: 4 } }] }] },
    { id: '044', lv: 7, phase: 'partial', st: 'board', steps: [{ t: 'arrow', per: 2, arrows: [{ n: 4, ok: { d: 'R', len: 2 } }, { n: 8, ok: { d: 'R', len: 4 } }] }] },
    { id: '045', lv: 7, phase: 'independent', st: 'board', steps: [{ t: 'arrow', per: 1, eqopp: true, arrows: [{ ok: { d: 'R' } }, { ok: { d: 'L' } }] }], alts: [{ steps: [{ t: 'arrow', per: 1, eqopp: true, arrows: [{ ok: { d: 'U' } }, { ok: { d: 'D' } }] }] }] },
    { id: '046', lv: 7, phase: 'transfer', st: 'board', steps: [{ t: 'num', board: { d: 'R', len: 6 }, div: 6, per: 2 }], alts: [{ steps: [{ t: 'num', board: { d: 'U', len: 5 }, div: 5, per: 3 }] }] },
    // L08 Şema okuma ve düzeltme: büyüklük-ölçek-yön-uygulama noktası birlikte; düzeltilen şemayla sandık yeniden koşar
    { id: '047', lv: 8, phase: 'model', demo: true, st: 'board', steps: [{ t: 'words', show: ['R'], lens: [3], per: 2, slots: { mag: [3, 6, 5], yon: D4, dogr: ['H', 'V'] }, ok: { mag: 6, yon: 'R', dogr: 'H' } }] },
    { id: '048', lv: 8, phase: 'guided', st: 'board', steps: [{ t: 'arrow', per: 1, run: true, arrows: [{ n: 4, fixed: true, ok: { d: 'R', len: 4 } }, { n: 8, init: { d: 'R', len: 4 }, ok: { d: 'R', len: 8 } }] }] },
    { id: '049', lv: 8, phase: 'guided', st: 'board', steps: [{ t: 'arrow', per: 1, run: true, arrows: [{ n: 5, init: { d: 'R', len: 5 }, ok: { d: 'L', len: 5 } }] }] },
    { id: '050', lv: 8, phase: 'partial', st: 'board', steps: [{ t: 'arrow', per: 2, pts: true, run: true, arrows: [{ n: 6, ok: { d: 'L', len: 3, pt: 'L' } }] }] },
    { id: '051', lv: 8, phase: 'independent', st: 'board', steps: [{ t: 'arrow', pers: [1, 2], arrows: [{ n: 8, ok: { d: 'R', len: 8 } }, { n: 8, ok: { d: 'R', len: 4 } }] }], claim: { opts: ['eq', 'first', 'second'], ok: 'eq', code: 'E_SCALE_LEN' }, alts: [{ steps: [{ t: 'arrow', pers: [1, 3], arrows: [{ n: 6, ok: { d: 'R', len: 6 } }, { n: 6, ok: { d: 'R', len: 2 } }] }] }] },
    { id: '052', lv: 8, phase: 'transfer', st: 'board', steps: [{ t: 'show', show: ['R', 'R'], lens: [3, 7] }], claim: { opts: ['agree', 'fix'], ok: 'fix', code: 'E_DIAG' } },
  ].map((t) => ({ st: 'lane', obj: 'crate', axis: t.st === 'crane' ? 'y' : 'x', why: ['pp', 'eff', 'dyn', 'pt', 'mag', 'dir', 'grid', 'fix'][t.lv - 1], forces: [], ...t, basic: true }));
  const ALTS = B.flatMap((t) => (t.alts || []).map((a, k) => ({ ...t, ...a, id: `${t.id}a${k + 1}`, base: t.id, alt: true, variant: true, alts: undefined })));
  const ERR = { E_PP_DIR: 1, E_PP_MODE: 1, E_PP_REACH: 1, E_PP_POS: 1, E_PP_COMBO: 1, E_PP_SORT: 1, E_EFF_SAME: 2, E_EFF_OPP: 2, E_EFF_SIDE: 2, E_EFF_LINE: 2, E_EFF_DIR: 2, E_SHAPE: 2,
    E_TOOL: 3, E_UNIT: 3, E_READ: 3, E_READ_DIV: 3, E_CAPACITY: 3, E_ZERO: 3, E_SPRING: 3, E_POINT: 4, E_DIR: 4, E_MAG_CMP: 5, E_MAG_SET: 5, E_MAG_EQ: 5, E_SCALE: 5,
    E_DIR_WORD: 6, E_DIR_LINE: 6, E_LEN: 7, E_SCALE_LEN: 7, E_DIAG: 8 };
  // Yöntem cümleleri (G7): bağımsız görevden sonra öğrenci kuralı kendi kurar
  const WHY = {
    pp: { slots: { push: ['toward', 'away'], pull: ['away', 'toward'] }, ok: { push: 'away', pull: 'toward' }, code: () => 'E_PP_DIR' },
    eff: { slots: { same: ['slower', 'faster'], opp: ['faster', 'slower'], side: ['faster', 'turn'] }, ok: { same: 'faster', opp: 'slower', side: 'turn' }, code: (w) => (w.side !== 'turn' ? 'E_EFF_LINE' : w.same !== 'faster' ? 'E_EFF_SAME' : 'E_EFF_OPP') },
    dyn: { slots: { val: ['div', 'divper'], unit: ['kg', 'N'] }, ok: { val: 'divper', unit: 'N' }, code: (w) => (w.unit !== 'N' ? 'E_UNIT' : 'E_READ_DIV') },
    pt: { slots: { start: ['any', 'app'], shows: ['pdist', 'pdir'] }, ok: { start: 'app', shows: 'pdir' }, code: (w) => (w.start !== 'app' ? 'E_POINT' : 'E_DIR') },
    mag: { slots: { len: ['short', 'long'], cnt: ['n', 'nper'] }, ok: { len: 'long', cnt: 'nper' }, code: (w) => (w.len !== 'long' ? 'E_MAG_CMP' : 'E_SCALE') },
    dir: { slots: { line: ['ldiff', 'lsame'], yon: ['ysame', 'yopp'] }, ok: { line: 'lsame', yon: 'yopp' }, code: (w) => (w.line !== 'lsame' ? 'E_DIR_LINE' : 'E_DIR_WORD') },
    grid: { slots: { op: ['gmul', 'gdiv'], tip: ['tstart', 'tdir'] }, ok: { op: 'gdiv', tip: 'tdir' }, code: (w) => (w.op !== 'gdiv' ? 'E_SCALE_LEN' : 'E_DIR_WORD') },
    fix: { slots: { len: ['fdist', 'fmag'], same: ['fdiff', 'fsame'] }, ok: { len: 'fmag', same: 'fsame' }, code: (w) => (w.len !== 'fmag' ? 'E_DIAG' : 'E_SCALE_LEN') },
  };
  const WORD_CODE = { yon: 'E_DIR_WORD', dogr: 'E_DIR_LINE', yonc: 'E_DIR_WORD', dogrc: 'E_DIR_LINE', mag: 'E_SCALE_LEN', nokta: 'E_POINT' };
  const CAPS = (s) => s.caps.map((c) => `c${c}`);
  const capOk = (s) => `c${s.caps.filter((c) => c >= s.load).sort((a, b) => a - b)[0]}`;
  const opts = (s) => (s.caps ? CAPS(s) : s.opts);
  const pickOk = (s) => (s.caps ? capOk(s) : s.ok);
  const nrob = (s) => s.n || 1;
  const pers = (s, j) => (s.pers ? s.pers[j] : s.per);
  /** itme/çekme sonucu: itme robottan uzağa, çekme robota doğru */
  const ppDir = (r) => (r.mode === 'push' ? (r.side === 'L' ? 1 : -1) : (r.side === 'L' ? -1 : 1));
  const MAXLEN = 12; const MAXNUM = 60;

  function stepInit(s) {
    switch (s.t) {
      case 'pp': return { r: Array.from({ length: nrob(s) }, () => ({ side: null, mode: null })), combos: [] };
      case 'eff': return { f: null };
      case 'press': return { p: [] };
      case 'sort': return { s: {} };
      case 'pick': return { o: null };
      case 'num': return { v: 0 };
      case 'zero': return { z: s.off };
      case 'hang': return { h: [], w: 0 };
      case 'pt': return { pt: (s.init || s.ok.map(() => null)).slice(), dir: (s.initDir || s.ok.map(() => null)).slice() };
      case 'order': return { o: [] };
      case 'count': return { v: 0 };
      case 'set': return { v: s.pair ? [0, 0] : [s.init || 0] };
      case 'arrow': return { a: s.arrows.map((a) => ({ d: a.init ? a.init.d : a.fixed ? a.ok.d : null, len: a.init ? a.init.len : a.fixed ? a.ok.len : 0, pt: null })) };
      case 'words': return { w: {} };
      default: return {};
    }
  }
  /** Adımın doğru son durumu (gösterim ve tanık için). */
  function solution(s, st) {
    switch (s.t) {
      case 'pp': {
        const all = [];
        for (const side of ['L', 'R']) for (const mode of ['push', 'pull']) { const r = { side, mode }; if (ppDir(r) === s.target && side !== s.wall && (!s.need || mode === s.need)) all.push(r); }
        if (nrob(s) === 2) { const a = all.find((r) => r.side === 'L'); const b = all.find((r) => r.side === 'R'); return { r: [a, b] }; }
        const fresh = all.find((r) => !(st.combos || []).includes(r.mode)) || all[0]; return { r: [fresh] };
      }
      case 'eff': return { f: s.goal === 'turn' ? 'Z' : s.goal === 'start' ? (s.zone > 0 ? 'R' : 'L') : (s.goal === 'faster') === (s.v0 > 0) ? 'R' : 'L' };
      case 'sort': return { s: { ...s.ok } };
      case 'pick': return { o: pickOk(s) };
      case 'num': return { v: s.div * s.per };
      case 'zero': return { z: 0 };
      case 'pt': return { pt: s.ok.slice(), dir: s.dir ? s.dir.slice() : st.dir };
      case 'order': return { o: [...s.vals].sort((a, b) => a - b) };
      case 'count': return { v: s.n / s.unit };
      case 'set': return { v: s.pair ? s.ok.slice() : [s.ok] };
      case 'arrow': return { a: s.arrows.map((a, j) => ({ d: a.ok.d, len: s.eqopp ? 3 : a.ok.len, pt: a.ok.pt || null })) };
      case 'words': return { w: { ...s.ok } };
      default: return {};
    }
  }
  const ready = (s, st) => {
    switch (s.t) {
      case 'pp': return st.r.every((r) => r.side && r.mode);
      case 'eff': return !!st.f;
      case 'sort': return s.items.every((i) => st.s[i]);
      case 'pick': return !!st.o;
      case 'pt': return st.pt.every((p) => p) && (!s.dir || st.dir.every((d) => d));
      case 'order': return st.o.length === s.vals.length;
      case 'arrow': return st.a.every((a, j) => a.d && a.len > 0 && (!s.pts || a.pt));
      case 'words': return Object.keys(s.slots).every((k) => st.w[k] != null);
      default: return true;
    }
  };
  /** Değerlendir: { ok, code, resp } — yanlışın nedeni hata koduyla (dünyada görünür sonuç main/view'da). */
  function evaluate(s, st) {
    const no = (code, resp) => ({ ok: false, code, resp: String(resp) });
    const yes = (resp) => ({ ok: true, code: null, resp: String(resp) });
    switch (s.t) {
      case 'pp': {
        const resp = st.r.map((r) => `${r.side}:${r.mode}`).join(',');
        if (st.r.some((r) => r.side === s.wall)) return no('E_PP_REACH', resp);
        if (s.distinct && st.r[0].side === st.r[1].side) return no('E_PP_POS', resp);
        if (st.r.some((r) => ppDir(r) !== s.target)) return no('E_PP_DIR', resp);
        if (s.need && st.r.some((r) => r.mode !== s.need)) return no('E_PP_MODE', resp);
        if (s.combos && st.combos.includes(st.r[0].mode)) return no('E_PP_COMBO', resp);
        return yes(resp);
      }
      case 'eff': {
        const f = st.f; const fwd = s.v0 > 0 ? 'R' : 'L';
        if (s.goal === 'start') return f === (s.zone > 0 ? 'R' : 'L') ? yes(f) : no('E_EFF_DIR', f);
        if (s.goal === 'turn') return f === 'Z' ? yes(f) : no('E_EFF_LINE', f);
        if (f === 'Z') return no('E_EFF_SIDE', f);
        if (s.goal === 'faster') return f === fwd ? yes(f) : no('E_EFF_OPP', f);
        return f !== fwd ? yes(f) : no('E_EFF_SAME', f); // stop / slower
      }
      case 'sort': { const bad = s.items.filter((i) => st.s[i] !== s.ok[i]); return bad.length ? no(s.code, bad.join(',')) : yes(s.items.map((i) => st.s[i]).join(',')); }
      case 'pick': return st.o === pickOk(s) ? yes(st.o) : no(s.code, st.o);
      case 'num': { const ans = s.div * s.per; return st.v === ans ? yes(st.v) : no(st.v === s.div && s.per !== 1 ? (s.board ? 'E_SCALE_LEN' : 'E_READ_DIV') : s.board ? 'E_SCALE_LEN' : 'E_READ', st.v); }
      case 'zero': return st.z === 0 ? yes(0) : no('E_ZERO', st.z);
      case 'pt': {
        const resp = st.pt.map((p, j) => `${p}${st.dir[j] || ''}`).join(',');
        if (st.pt.some((p, j) => p !== s.ok[j])) return no('E_POINT', resp);
        if (s.dir && st.dir.some((d, j) => d !== s.dir[j])) return no('E_DIR', resp);
        return yes(resp);
      }
      case 'order': { const want = [...s.vals].sort((a, b) => a - b); return st.o.every((v, k) => v === want[k]) ? yes(st.o.join('<')) : no('E_MAG_CMP', st.o.join('<')); }
      case 'count': return st.v === s.n / s.unit ? yes(st.v) : no('E_SCALE', st.v);
      case 'set': { const want = s.pair ? s.ok : [s.ok]; return st.v.every((v, k) => v === want[k]) ? yes(st.v.join(',')) : no(s.pair ? 'E_MAG_EQ' : 'E_MAG_SET', st.v.join(',')); }
      case 'arrow': {
        const resp = st.a.map((a) => `${a.pt || ''}${a.d}${a.len}`).join(',');
        if (s.eqopp) { const [a, b] = st.a; if (LINE[a.d] !== LINE[b.d]) return no('E_DIR_LINE', resp); if (a.d === b.d) return no('E_DIR_WORD', resp); return a.len === b.len ? yes(resp) : no('E_LEN', resp); }
        for (let j = 0; j < s.arrows.length; j++) {
          const A = s.arrows[j], a = st.a[j]; const per = pers(s, j);
          if (s.pts && a.pt !== A.ok.pt) return no('E_POINT', resp);
          if (a.d !== A.ok.d) return no(LINE[a.d] === LINE[A.ok.d] ? 'E_DIR_WORD' : 'E_DIR_LINE', resp);
          if (a.len !== A.ok.len) return no(per > 1 && a.len === A.n ? 'E_SCALE_LEN' : s.t === 'arrow' && A.init ? 'E_DIAG' : 'E_LEN', resp);
        }
        return yes(resp);
      }
      case 'words': { const k = Object.keys(s.ok).find((q) => st.w[q] !== s.ok[q]); return k ? no(WORD_CODE[k] || 'E_DIR_WORD', Object.values(st.w).join(' ')) : yes(Object.values(st.w).join(' ')); }
      default: return yes('');
    }
  }
  // ---------------------------------------------------------------- eylemler
  function actions(s, st) {
    const a = []; const push = (id, type = 'set', drag = false) => a.push({ id, type, ...(drag ? { drag: true } : {}) });
    switch (s.t) {
      case 'pp': st.r.forEach((_, j) => { for (const x of ['L', 'R']) push(`r${j}-side-${x}`); for (const m of ['push', 'pull']) push(`r${j}-mode-${m}`); }); if (ready(s, st)) push('run', 'release'); break;
      case 'eff': for (const f of ['R', 'L', 'Z']) push(`ef-${f}`); if (ready(s, st)) push('run', 'release'); break;
      case 'press': for (const i of s.items) if (!st.p.includes(i)) push(`press-${i}`); break;
      case 'sort': for (const i of s.items) for (const b of s.bins) push(`sort-${i}-${b}`); if (ready(s, st)) push('check', 'check'); break;
      case 'pick': for (const o of opts(s)) push(`pick-${o}`); if (ready(s, st)) push('run', 'release'); break;
      case 'num': push('v-up'); push('v-down'); for (let k = 0; k <= MAXNUM; k++) push(`v=${k}`, 'set', true); push('check', 'check'); break;
      case 'zero': push('z-up'); push('z-down'); push('check', 'check'); break;
      case 'hang': for (const w of s.ws) if (!st.h.includes(w)) push(`hang-${w}`); break;
      case 'pt': st.pt.forEach((_, j) => { for (const p of ['L', 'R', 'T', 'C']) push(`pt${j}-${p}`); if (s.dir) for (const d of D4) push(`dir${j}-${d}`); }); if (ready(s, st)) push('check', 'check'); break;
      case 'order': for (const v of s.vals) if (!st.o.includes(v)) push(`ord-${v}`); if (st.o.length) push('ord-clear'); if (ready(s, st)) push('check', 'check'); break;
      case 'count': push('v-up'); push('v-down'); for (let k = 0; k <= 12; k++) push(`v=${k}`, 'set', true); push('check', 'check'); break;
      case 'set': st.v.forEach((_, j) => { push(`s${j}-up`); push(`s${j}-down`); for (let k = 0; k <= 20; k++) push(`s${j}=${k}`, 'set', true); }); push('check', 'check'); break;
      case 'arrow': s.arrows.forEach((A, j) => { if (A.fixed) return; for (const d of D4) for (let k = 0; k <= MAXLEN; k++) push(`a${j}=${d}${k}`, 'set', true); push(`a${j}-up`); push(`a${j}-down`); for (const d of D4) push(`a${j}-d-${d}`); if (s.pts) for (const p of ['L', 'R']) push(`a${j}-pt-${p}`); }); if (ready(s, st)) push(s.run ? 'run' : 'check', s.run ? 'release' : 'check'); break;
      case 'words': for (const [k, vs] of Object.entries(s.slots)) for (const v of vs) push(`w-${k}-${v}`); if (ready(s, st)) push('check', 'check'); break;
      case 'show': push('check', 'check'); break;
      default: break;
    }
    return a;
  }
  /** Tanık: doğru son duruma götüren ilk eylem. */
  function good(s, st) {
    const sol = solution(s, st);
    switch (s.t) {
      case 'pp': { const j = st.r.findIndex((r, k) => r.side !== sol.r[k].side || r.mode !== sol.r[k].mode); if (j < 0) return 'run'; return st.r[j].side !== sol.r[j].side ? `r${j}-side-${sol.r[j].side}` : `r${j}-mode-${sol.r[j].mode}`; }
      case 'eff': return st.f === sol.f ? 'run' : `ef-${sol.f}`;
      case 'press': return `press-${s.items.find((i) => !st.p.includes(i))}`;
      case 'sort': { const i = s.items.find((q) => st.s[q] !== s.ok[q]); return i ? `sort-${i}-${s.ok[i]}` : 'check'; }
      case 'pick': return st.o === sol.o ? 'run' : `pick-${sol.o}`;
      case 'num': case 'count': return st.v === sol.v ? 'check' : `v=${sol.v}`;
      case 'zero': return st.z === 0 ? 'check' : st.z > 0 ? 'z-down' : 'z-up';
      case 'hang': return `hang-${s.ws.find((w) => !st.h.includes(w))}`;
      case 'pt': { const j = st.pt.findIndex((p, k) => p !== sol.pt[k]); if (j >= 0) return `pt${j}-${sol.pt[j]}`; const k = s.dir ? st.dir.findIndex((d, q) => d !== s.dir[q]) : -1; return k >= 0 ? `dir${k}-${s.dir[k]}` : 'check'; }
      case 'order': { const k = st.o.findIndex((v, q) => v !== sol.o[q]); if (k >= 0) return 'ord-clear'; return st.o.length < sol.o.length ? `ord-${sol.o[st.o.length]}` : 'check'; }
      case 'set': { const j = st.v.findIndex((v, k) => v !== sol.v[k]); return j < 0 ? 'check' : `s${j}=${sol.v[j]}`; }
      case 'arrow': {
        const j = st.a.findIndex((a, k) => !s.arrows[k].fixed && (a.d !== sol.a[k].d || a.len !== sol.a[k].len || (s.pts && a.pt !== sol.a[k].pt)));
        if (j < 0) return s.run ? 'run' : 'check';
        if (s.pts && st.a[j].pt !== sol.a[j].pt) return `a${j}-pt-${sol.a[j].pt}`;
        return `a${j}=${sol.a[j].d}${sol.a[j].len}`;
      }
      case 'words': { const k = Object.keys(s.ok).find((q) => st.w[q] !== s.ok[q]); return k ? `w-${k}-${s.ok[k]}` : 'check'; }
      case 'show': return 'check';
      default: return 'check';
    }
  }
  /** Durumu değiştiren seçim eylemi (değerlendirme değil). true dönerse eylem işlendi. */
  function select(s, st, id) {
    let m;
    if ((m = /^r(\d)-(side|mode)-(\w+)$/.exec(id)) && s.t === 'pp') { st.r[+m[1]][m[2]] = m[3]; return true; }
    if ((m = /^ef-([RLZ])$/.exec(id)) && s.t === 'eff') { st.f = m[1]; return true; }
    if ((m = /^press-(\w+)$/.exec(id)) && s.t === 'press') { if (!st.p.includes(m[1])) st.p.push(m[1]); return true; }
    if ((m = /^sort-(\w+)-(\w+)$/.exec(id)) && s.t === 'sort') { st.s[m[1]] = m[2]; return true; }
    if ((m = /^pick-(\w+)$/.exec(id)) && s.t === 'pick') { st.o = m[1]; return true; }
    if ((m = /^v(?:=(\d+)|-(up|down))$/.exec(id)) && (s.t === 'num' || s.t === 'count')) { const hi = s.t === 'num' ? MAXNUM : 12; st.v = Math.max(0, Math.min(hi, m[1] != null ? +m[1] : st.v + (m[2] === 'up' ? 1 : -1))); return true; }
    if ((m = /^z-(up|down)$/.exec(id)) && s.t === 'zero') { st.z = Math.max(-5, Math.min(5, st.z + (m[1] === 'up' ? 1 : -1))); return true; }
    if ((m = /^hang-(\d+)$/.exec(id)) && s.t === 'hang') { const w = +m[1]; if (!st.h.includes(w)) st.h.push(w); st.w = w; return true; }
    if ((m = /^pt(\d)-([LRTC])$/.exec(id)) && s.t === 'pt') { st.pt[+m[1]] = m[2]; return true; }
    if ((m = /^dir(\d)-([RLUD])$/.exec(id)) && s.t === 'pt') { st.dir[+m[1]] = m[2]; return true; }
    if ((m = /^ord-(\d+)$/.exec(id)) && s.t === 'order') { if (!st.o.includes(+m[1])) st.o.push(+m[1]); return true; }
    if (id === 'ord-clear' && s.t === 'order') { st.o = []; return true; }
    if ((m = /^s(\d)(?:=(\d+)|-(up|down))$/.exec(id)) && s.t === 'set') { const j = +m[1]; st.v[j] = Math.max(0, Math.min(20, m[2] != null ? +m[2] : st.v[j] + (m[3] === 'up' ? 1 : -1))); return true; }
    if (s.t === 'arrow' && (m = /^a(\d)(?:=([RLUD])(\d+)|-(up|down)|-d-([RLUD])|-pt-([LR]))$/.exec(id))) {
      const a = st.a[+m[1]]; if (!a || s.arrows[+m[1]].fixed) return true;
      if (m[2]) { a.d = m[2]; a.len = Math.min(MAXLEN, +m[3]); } else if (m[4]) { a.len = Math.max(0, Math.min(MAXLEN, a.len + (m[4] === 'up' ? 1 : -1))); if (!a.d) a.d = 'R'; } else if (m[5]) { a.d = m[5]; if (!a.len) a.len = 1; } else a.pt = m[6];
      return true;
    }
    if ((m = /^w-(\w+)-(\w+)$/.exec(id)) && s.t === 'words') { const k = m[1]; if (!s.slots[k]) return true; const v = s.slots[k].find((x) => String(x) === m[2]); st.w[k] = v; return true; }
    return false;
  }
  /** Gösterim (model görev): Ece doğru seçimi yapar; öğrenci izler, sonra BIRAK/Denetle'ye kendisi basar. */
  function demoFill(s, st) { const sol = solution(s, st); for (const k of Object.keys(sol)) st[k] = JSON.parse(JSON.stringify(sol[k])); }
  const auto = (s) => s.t === 'press' || s.t === 'hang';
  const autoDone = (s, st) => (s.t === 'press' ? st.p.length === s.items.length : s.t === 'hang' ? st.h.length === s.ws.length : false);
  const runs = (s) => ['pp', 'eff', 'pick'].includes(s.t) || (s.t === 'arrow' && s.run);

  window.KA_BASICS = { TASKS: B, ALTS, ERR, WHY, D4, OPP, LINE, ppDir, stepInit, solution, ready, evaluate, actions, good, select, demoFill, auto, autoDone, runs, opts, pickOk, pers, MAXLEN };
})();
