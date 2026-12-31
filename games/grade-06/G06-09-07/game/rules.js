// Dünya Müziği — SAF kurallar (DOM ve ses yok). 20 görev, her biri ayrı bir eylem.
// Çalgı ve biçim listeleri TYMM Müzik Dersi Öğretim Programı s.77–79'dan; olgu kaynakları design/KAYNAKLAR.md'de.
// Akış: tanı (örneği izle) → oyna → sonucu gör. Yardımsız ve ilk denemede çözülmeyen görev, başka bir örnekle
// hemen yinelenir; atlama yoktur.
(function () {
  'use strict';
  const HOME = { kos: 'mehter', nakkare: 'mehter', zurna: 'mehter', davul: 'ortak', zil: 'ortak', trompet: 'bando', tuba: 'bando', trampet: 'bando' };
  const SIDES = ['mehter', 'kopru', 'bando'];
  // Program s.79'daki topluluk listeleri (oyunda resmi olan çalgılar).
  const ENS = {
    mehter: ['kos', 'nakkare', 'zurna', 'davul', 'zil', 'kudum'],
    halk: ['baglama', 'cura', 'kaval', 'kabak', 'kemence', 'zurna', 'davul', 'darbuka', 'def'],
    sanat: ['ud', 'kanun', 'keman', 'tambur', 'klarnet', 'ney', 'darbuka', 'def'],
    tasavvuf: ['ney', 'kudum', 'rebap', 'bendir'],
  };
  const DOORS = Object.keys(ENS);
  const homes = (id) => DOORS.filter((e) => ENS[e].includes(id));
  const decided = (ids) => DOORS.filter((e) => ids.every((id) => ENS[e].includes(id)));

  const mix = (seed, salt) => {
    let s = Math.imul((seed >>> 0) + salt, 2654435761) >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const shuffle = (r, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const some = (r, list, n) => shuffle(r, list).slice(0, n);
  const one = (r, list) => list[Math.floor(r() * list.length)];
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const flip = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const no = (code, key, vars = {}) => ({ code, key: key || code, vars });

  // Her görev: make(rastgele, örnekNo) → durum; acts → geçerli dokunuşlar; apply; ready → "Dene" açık mı;
  // check → null (doğru) ya da yanlışın nedeni; next → doğruya götüren dokunuş.
  const W = {};

  // 1. Mehter ve bando: çalgıcıyı sahneye ya da köprüye koy; kimi hiçbirine ait değil.
  const want = (id) => (HOME[id] === 'ortak' ? 'kopru' : HOME[id] || 'yard');
  W.kur = {
    codes: ['E_MEHTER_OZEL', 'E_BANDO_OZEL', 'E_ORTAK', 'E_DISARI', 'E_EKSIK'],
    make(r) {
      const ids = [...some(r, ['kos', 'nakkare', 'zurna'], 2 + Math.floor(r() * 2)), ...some(r, ['trompet', 'tuba', 'trampet'], 2 + Math.floor(r() * 2)),
        ...some(r, ['davul', 'zil'], 1 + Math.floor(r() * 2)), ...some(r, ['baglama', 'ud', 'kanun', 'kaval'], 1 + Math.floor(r() * 2))];
      const order = shuffle(r, ids);
      return { order, place: Object.fromEntries(order.map((id) => [id, 'yard'])), sel: null };
    },
    acts: (w) => [...w.order.map((id) => 'p-' + id), ...(w.sel ? [...SIDES, 'yard'].filter((p) => w.place[w.sel] !== p).map((p) => 'to-' + p) : [])],
    apply(w, a) {
      if (a.startsWith('p-')) w.sel = w.sel === a.slice(2) ? null : a.slice(2);
      else { w.place[w.sel] = a.slice(3); w.sel = null; }
    },
    ready: (w) => !w.sel && w.order.filter((id) => w.place[id] !== 'yard').length >= 4,
    check(w) {
      const bad = w.order.find((id) => w.place[id] !== 'yard' && w.place[id] !== want(id));
      if (bad) return { ...no(!HOME[bad] ? 'E_DISARI' : HOME[bad] === 'ortak' ? 'E_ORTAK' : HOME[bad] === 'mehter' ? 'E_MEHTER_OZEL' : 'E_BANDO_OZEL', !HOME[bad] ? 'E_DISARI' : 'E_KUR.' + bad), who: bad };
      return w.order.some((id) => w.place[id] !== want(id)) ? no('E_EKSIK') : null;
    },
    next(w) {
      if (w.sel) return w.place[w.sel] === want(w.sel) ? 'p-' + w.sel : 'to-' + want(w.sel);
      const bad = w.order.find((id) => w.place[id] !== want(id));
      return bad ? 'p-' + bad : 'go';
    },
  };

  // 2. Perde arkası: üç gölge provası, her birine sancak.
  const gateOf = (set) => (set.some((id) => HOME[id] === 'mehter') ? 'mehter' : set.some((id) => HOME[id] === 'bando') ? 'bando' : 'kopru');
  W.golge = {
    codes: ['E_GOLGE_ORTAK', 'E_GOLGE_AYIRT'],
    make(r) {
      const qs = shuffle(r, SIDES).map((type) => {
        const base = one(r, [['davul'], ['zil'], ['davul', 'zil']]);
        return { type, set: shuffle(r, type === 'kopru' ? base : [...(r() < 0.3 ? [] : base), one(r, Object.keys(HOME).filter((id) => HOME[id] === type))]) };
      });
      return { qs, i: 0, picks: [] };
    },
    acts: (w) => (w.i < w.qs.length ? SIDES.map((s) => 'gate-' + s) : []),
    apply(w, a) { w.picks.push(a.slice(5)); w.i += 1; },
    ready: (w) => w.i === w.qs.length,
    check(w) {
      const i = w.qs.findIndex((q, k) => w.picks[k] !== q.type);
      if (i < 0) return null;
      const t = w.qs[i].type;
      return { ...no(t === 'kopru' ? 'E_GOLGE_ORTAK' : 'E_GOLGE_AYIRT', 'E_GOLGE.' + t, { n: i + 1, set: w.qs[i].set }), at: i };
    },
    next: (w) => (w.i < w.qs.length ? 'gate-' + gateOf(w.qs[w.i].set) : 'go'),
    fix(w) { w.i = 0; w.picks = []; },
  };

  // 3. Horon takımı: kalabalıktan halk çalgıcılarını çağır.
  const HALK = ENS.halk;
  W.davet = {
    codes: ['E_DAVET_YABANCI', 'E_DAVET_EKSIK'],
    make(r) {
      const n = 4 + Math.floor(r() * 2);
      return { crowd: shuffle(r, [...some(r, ['baglama', 'cura', 'kaval', 'kabak', 'kemence', 'zurna', 'davul', 'def'], n), ...some(r, ['trompet', 'tuba', 'trampet', 'kanun', 'klarnet'], 8 - n)]), in: [] };
    },
    acts: (w) => w.crowd.map((id) => 'p-' + id),
    apply(w, a) { w.in = flip(w.in, a.slice(2)); },
    ready: (w) => w.in.length >= 2,
    check(w) {
      const bad = w.in.find((id) => !HALK.includes(id));
      if (bad) return { ...no('E_DAVET_YABANCI', 'E_DAVET_YABANCI', { id: bad }), who: bad };
      return w.crowd.some((id) => HALK.includes(id) && !w.in.includes(id)) ? no('E_DAVET_EKSIK') : null;
    },
    next(w) {
      const bad = w.in.find((id) => !HALK.includes(id)) || w.crowd.find((id) => HALK.includes(id) && !w.in.includes(id));
      return bad ? 'p-' + bad : 'go';
    },
  };

  // 4. Fasıl takımına karışanları bul ve doğrusuyla değiştir.
  const SANAT = ENS.sanat;
  W.yabanci = {
    codes: ['E_FASIL_YABANCI'],
    make(r) {
      const good = shuffle(r, SANAT), odd = shuffle(r, ['trompet', 'tuba', 'trampet', 'kos', 'kaval', 'kabak', 'zurna', 'baglama']);
      return { stage: shuffle(r, [...good.slice(0, 3), ...odd.slice(0, 2)]), bench: shuffle(r, [...good.slice(3, 5), ...odd.slice(2, 4)]), sel: null, swaps: 0 };
    },
    acts: (w) => [...w.stage.map((id) => 'p-' + id), ...(w.sel ? w.bench.map((id) => 'r-' + id) : [])],
    apply(w, a) {
      const id = a.slice(2);
      if (a.startsWith('p-')) w.sel = w.sel === id ? null : id;
      else { w.stage[w.stage.indexOf(w.sel)] = id; w.bench[w.bench.indexOf(id)] = w.sel; w.sel = null; w.swaps += 1; }
    },
    ready: (w) => !w.sel && w.swaps > 0,
    check(w) {
      const bad = w.stage.find((id) => !SANAT.includes(id));
      return bad ? { ...no('E_FASIL_YABANCI', 'E_FASIL_YABANCI', { id: bad }), who: bad } : null;
    },
    next(w) {
      const bad = w.stage.find((id) => !SANAT.includes(id));
      if (!bad) return w.sel ? 'p-' + w.sel : 'go';
      return w.sel === bad ? 'r-' + w.bench.find((id) => SANAT.includes(id)) : 'p-' + bad;
    },
  };

  // 5. Tasavvuf avlusu: tarifi oku, çalgıyı seç.
  W.bil = {
    codes: ['E_TASAVVUF_CALGI'],
    make(r, n) { return { players: shuffle(r, ENS.tasavvuf), clues: shuffle(r, ENS.tasavvuf), set: n % 2, i: 0, picks: [] }; },
    acts: (w) => (w.i < 4 ? w.players.map((id) => 'p-' + id) : []),
    apply(w, a) { w.picks.push(a.slice(2)); w.i += 1; },
    ready: (w) => w.i === 4,
    check(w) {
      const i = w.clues.findIndex((id, k) => w.picks[k] !== id);
      return i < 0 ? null : no('E_TASAVVUF_CALGI', 'E_TASAVVUF_CALGI', { id: w.clues[i] });
    },
    next: (w) => (w.i < 4 ? 'p-' + w.clues[w.i] : 'go'),
    fix(w) { w.i = 0; w.picks = []; },
  };

  // 6. Dört kapı: yeterli kanıt görene kadar perdeyi aç, sonra kapıyı seç.
  W.kapi = {
    codes: ['E_KAPI_YANLIS', 'E_KAPI_KANIT'],
    make(r) {
      const cases = some(r, DOORS, 2).map((door) => {
        const shared = some(r, ENS[door].filter((id) => homes(id).length > 1), 1);
        const own = some(r, ENS[door].filter((id) => homes(id).length === 1), 2);
        return { door, cards: [...shared, ...own], shown: 1, pick: null };
      });
      return { cases, i: 0 };
    },
    acts(w) {
      const c = w.cases[w.i];
      return c ? [...(c.shown < c.cards.length ? ['more'] : []), ...DOORS.map((d) => 'gate-' + d)] : [];
    },
    apply(w, a) {
      const c = w.cases[w.i];
      if (a === 'more') c.shown += 1; else { c.pick = a.slice(5); w.i += 1; }
    },
    ready: (w) => w.i === w.cases.length,
    check(w) {
      for (const c of w.cases) {
        if (c.pick !== c.door) return no('E_KAPI_YANLIS', 'E_KAPI_YANLIS', { door: c.door, set: c.cards.slice(0, c.shown) });
        if (decided(c.cards.slice(0, c.shown)).length > 1) return no('E_KAPI_KANIT', 'E_KAPI_KANIT', { set: c.cards.slice(0, c.shown) });
      }
      return null;
    },
    next(w) {
      const c = w.cases[w.i];
      if (!c) return 'go';
      return decided(c.cards.slice(0, c.shown)).length > 1 ? 'more' : 'gate-' + c.door;
    },
    fix(w) { w.i = 0; for (const c of w.cases) { c.pick = null; c.shown = 1; } },
  };

  // 7. Kırık hava: dansçıların adımına uyan, ölçüden ölçüye yinelenen vuruşu diz.
  W.vurus = {
    codes: ['E_VURUS_DUZEN', 'E_VURUS_ADIM'],
    make(r) { return { target: one(r, [[1, 0, 1, 1], [1, 1, 0, 1], [1, 0, 0, 1], [1, 1, 1, 0], [1, 0, 1, 0]]), pads: range(8).map(() => 0) }; },
    acts: () => range(8).map((i) => 'pad-' + i),
    apply(w, a) { const i = Number(a.slice(4)); w.pads[i] = 1 - w.pads[i]; },
    ready: (w) => w.pads.some(Boolean),
    check(w) {
      if (w.pads.slice(0, 4).join('') !== w.pads.slice(4).join('')) return no('E_VURUS_DUZEN');
      return w.pads.slice(0, 4).join('') === w.target.join('') ? null : no('E_VURUS_ADIM');
    },
    next(w) { const i = w.pads.findIndex((v, k) => v !== w.target[k % 4]); return i < 0 ? 'go' : 'pad-' + i; },
  };

  // 8. Uzun hava: ezginin yolunu parmağınla çiz, davulu sustur.
  const SHAPES = {
    in: { ok: (c) => c[0] >= 2 && c[7] === 0, demo: [3, 3, 2, 2, 1, 1, 0, 0] },
    cik: { ok: (c) => c[0] === 0 && c[7] === 3, demo: [0, 0, 1, 1, 2, 2, 3, 3] },
    tepe: { ok: (c) => c[0] <= 1 && c[7] <= 1 && c.slice(2, 6).includes(3), demo: [0, 1, 2, 3, 3, 2, 1, 1] },
  };
  W.uzun = {
    codes: ['E_UZUN_USUL', 'E_UZUN_SEKIL', 'E_UZUN_UZAT'],
    make(r, n) { return { shape: ['in', 'tepe', 'cik'][(Math.floor(r() * 3) + n) % 3], cells: range(8).map(() => -1), davul: 1 }; },
    acts: (w) => [...range(8).flatMap((c) => range(4).filter((k) => w.cells[c] !== k).map((k) => `n-${c}-${k}`)), 'davul'],
    apply(w, a) { if (a === 'davul') w.davul = 1 - w.davul; else { const [, c, k] = a.split('-').map(Number); w.cells[c] = k; } },
    ready: (w) => w.cells.every((v) => v >= 0),
    check(w) {
      if (w.davul) return no('E_UZUN_USUL');
      if (!SHAPES[w.shape].ok(w.cells)) return no('E_UZUN_SEKIL', 'E_UZUN_SEKIL.' + w.shape);
      return w.cells.some((v, i) => i && v === w.cells[i - 1]) ? null : no('E_UZUN_UZAT');
    },
    next(w) {
      if (w.davul) return 'davul';
      const d = SHAPES[w.shape].demo, i = w.cells.findIndex((v, k) => v !== d[k]);
      return i < 0 ? 'go' : `n-${i}-${d[i]}`;
    },
  };

  // 9. Sözlü mü, sözsüz mü: söyleyiciyi yalnız sözlü biçimlere çağır.
  const SUNG = ['sarki', 'gazel', 'turku', 'ilahi', 'kaside', 'uzunhava'], PLAYED = ['taksim', 'pesrev', 'semai'];
  W.sozlu = {
    codes: ['E_SOZ_VAR', 'E_SOZ_YOK'],
    make(r, n) { const s = 2 + ((n + Math.floor(r() * 2)) % 2); return { pieces: shuffle(r, [...some(r, SUNG, s), ...some(r, PLAYED, 5 - s)]), on: [] }; },
    acts: (w) => w.pieces.map((p) => 's-' + p),
    apply(w, a) { w.on = flip(w.on, a.slice(2)); },
    ready: (w) => w.on.length > 0,
    check(w) {
      const extra = w.on.find((p) => !SUNG.includes(p));
      if (extra) return { ...no('E_SOZ_YOK', 'E_SOZ_YOK', { piece: extra }), who: extra };
      const miss = w.pieces.find((p) => SUNG.includes(p) && !w.on.includes(p));
      return miss ? { ...no('E_SOZ_VAR', 'E_SOZ_VAR', { piece: miss }), who: miss } : null;
    },
    next(w) {
      const bad = w.pieces.find((p) => SUNG.includes(p) !== w.on.includes(p));
      return bad ? 's-' + bad : 'go';
    },
  };

  // 10. Fasıl gecesi: programı sıraya diz (açılış, ağırdan kıvrağa, kapanış).
  const FASIL = ['pesrev', 'agir', 'orta', 'kivrak', 'semai'];
  W.fasil = {
    codes: ['E_FASIL_ACILIS', 'E_FASIL_KAPANIS', 'E_FASIL_HIZ'],
    make(r, n) { const cards = n % 2 ? FASIL : FASIL.filter((c) => c !== 'orta'); let o = shuffle(r, cards); if (o.join() === cards.join()) o = [...o].reverse(); return { cards: o, seq: [] }; },
    acts: (w) => [...w.cards.filter((c) => !w.seq.includes(c)).map((c) => 'c-' + c), ...(w.seq.length ? ['undo'] : [])],
    apply(w, a) { if (a === 'undo') w.seq.pop(); else w.seq.push(a.slice(2)); },
    ready: (w) => w.seq.length === w.cards.length,
    check(w) {
      if (w.seq[0] !== 'pesrev') return no('E_FASIL_ACILIS');
      if (w.seq[w.seq.length - 1] !== 'semai') return no('E_FASIL_KAPANIS');
      return w.seq.join() === FASIL.filter((c) => w.cards.includes(c)).join() ? null : no('E_FASIL_HIZ');
    },
    next(w) {
      const goal = FASIL.filter((c) => w.cards.includes(c)), i = w.seq.findIndex((c, k) => c !== goal[k]);
      if (i >= 0) return 'undo';
      return w.seq.length === goal.length ? 'go' : 'c-' + goal[w.seq.length];
    },
  };

  // 11. Taksim: tek çalgı öne çıkar, ötekiler ve usul susar.
  W.taksim = {
    codes: ['E_TAKSIM_YALNIZ', 'E_TAKSIM_KIM'],
    make(r) { const lead = some(r, ['ney', 'tambur', 'kanun', 'ud', 'klarnet', 'keman'], 4); return { players: shuffle(r, [...lead, one(r, ['def', 'darbuka'])]), want: one(r, lead), off: [] }; },
    acts: (w) => w.players.map((id) => 'p-' + id),
    apply(w, a) { w.off = flip(w.off, a.slice(2)); },
    ready: (w) => w.off.length > 0,
    check(w) {
      if (w.off.includes(w.want)) return no('E_TAKSIM_KIM', 'E_TAKSIM_KIM', { id: w.want });
      const loud = w.players.find((id) => id !== w.want && !w.off.includes(id));
      return loud ? { ...no('E_TAKSIM_YALNIZ', 'E_TAKSIM_YALNIZ', { id: loud }), who: loud } : null;
    },
    next(w) {
      const bad = w.players.find((id) => (id === w.want) === w.off.includes(id));
      return bad ? 'p-' + bad : 'go';
    },
  };

  // 12. İlahi ve kaside: ses sayısını ve usulü ayarla.
  W.ilahi = {
    codes: ['E_ILAHI', 'E_KASIDE'],
    make(r) { const reqs = shuffle(r, ['ilahi', 'kaside', one(r, ['ilahi', 'kaside'])]); return { reqs, ses: [0, 0, 0], usul: [1, 1, 1] }; },
    acts: () => range(3).flatMap((i) => ['ses-' + i, 'usul-' + i]),
    apply(w, a) { const [k, i] = a.split('-'); w[k][i] = 1 - w[k][i]; },
    ready: (w) => w.ses.some((v) => v) || w.usul.some((v) => !v),
    check(w) {
      const i = w.reqs.findIndex((q, k) => (q === 'ilahi' ? !(w.ses[k] && w.usul[k]) : w.ses[k] || w.usul[k]));
      return i < 0 ? null : no(w.reqs[i] === 'ilahi' ? 'E_ILAHI' : 'E_KASIDE', null, { n: i + 1 });
    },
    next(w) {
      for (let i = 0; i < 3; i++) {
        const v = w.reqs[i] === 'ilahi' ? 1 : 0;
        if (w.ses[i] !== v) return 'ses-' + i;
        if (w.usul[i] !== v) return 'usul-' + i;
      }
      return 'go';
    },
  };

  // 13. Biçim ve tarif arasında ip ger.
  const FORMS = ['oyunhavasi', 'pesrev', 'gazel', 'uzunhava', 'kirikhava', 'taksim', 'semai', 'ilahi', 'mehtermarsi'];
  W.esle = {
    codes: ['E_ESLE'],
    make(r) { const forms = some(r, FORMS, 4); return { forms, descs: shuffle(r, forms), pairs: {}, sel: null }; },
    acts: (w) => [...w.forms.map((f) => 'f-' + f), ...(w.sel ? w.descs.map((d) => 'd-' + d) : [])],
    apply(w, a) {
      const id = a.slice(2);
      if (a.startsWith('f-')) { w.sel = w.sel === id ? null : id; return; }
      for (const f of Object.keys(w.pairs)) if (w.pairs[f] === id) delete w.pairs[f];
      w.pairs[w.sel] = id; w.sel = null;
    },
    ready: (w) => !w.sel && Object.keys(w.pairs).length === w.forms.length,
    check(w) { const bad = w.forms.find((f) => w.pairs[f] !== f); return bad ? { ...no('E_ESLE', 'E_ESLE', { piece: bad }), who: bad } : null; },
    next(w) {
      if (w.sel) return 'd-' + w.sel;
      const bad = w.forms.find((f) => w.pairs[f] !== f);
      return bad ? 'f-' + bad : 'go';
    },
  };

  // 14. Kanıtlı kapı: sahneye bak, kapıyı seç ve seni ikna eden çalgıcıyı göster.
  W.kanit = {
    codes: ['E_KANIT_KAPI', 'E_KANIT_IZ'],
    make(r) {
      const cases = some(r, DOORS, 2).map((door) => ({
        door, cards: shuffle(r, [...some(r, ENS[door].filter((id) => homes(id).length > 1), 2), one(r, ENS[door].filter((id) => homes(id).length === 1))]), pick: null, clue: null,
      }));
      return { cases, i: 0 };
    },
    acts(w) { const c = w.cases[w.i]; return c ? [...DOORS.map((d) => 'gate-' + d), ...c.cards.map((id) => 'p-' + id)] : []; },
    apply(w, a) {
      const c = w.cases[w.i];
      if (a.startsWith('gate-')) c.pick = a.slice(5); else c.clue = a.slice(2);
      if (c.pick && c.clue) w.i += 1;
    },
    ready: (w) => w.i === w.cases.length,
    check(w) {
      for (const c of w.cases) {
        if (c.pick !== c.door) return no('E_KANIT_KAPI', null, { door: c.door });
        if (homes(c.clue).length > 1) return no('E_KANIT_IZ', null, { id: c.clue });
      }
      return null;
    },
    next(w) {
      const c = w.cases[w.i];
      if (!c) return 'go';
      return c.pick !== c.door ? 'gate-' + c.door : 'p-' + c.cards.find((id) => homes(id).length === 1);
    },
    fix(w) { w.i = 0; for (const c of w.cases) { c.pick = null; c.clue = null; } },
  };

  // 15. Zaman yolu: her durakta o yıl olanı seçip yürü.
  const YEAR = { mektep: 1924, ozsoy: 1934, konservatuvar: 1936, derleme: 1937 };
  const EVENTS = Object.keys(YEAR);
  W.yuru = {
    codes: ['E_ZAMAN'],
    make(r, n) {
      const path = n % 2 ? [...EVENTS].reverse() : EVENTS;
      return { path, opts: path.map((e) => shuffle(r, [e, ...some(r, EVENTS.filter((x) => x !== e), 2)])), i: 0, picks: [] };
    },
    acts: (w) => (w.i < w.path.length ? w.opts[w.i].map((e) => 'o-' + e) : []),
    apply(w, a) { w.picks.push(a.slice(2)); w.i += 1; },
    ready: (w) => w.i === w.path.length,
    check(w) {
      const i = w.path.findIndex((e, k) => w.picks[k] !== e);
      return i < 0 ? null : no('E_ZAMAN', null, { year: YEAR[w.path[i]], event: w.path[i] });
    },
    next: (w) => (w.i < w.path.length ? 'o-' + w.path[w.i] : 'go'),
    fix(w) { w.i = 0; w.picks = []; },
  };

  // 16. Hafıza: olay kartı ile türünü eşleştir.
  W.hafiza = {
    codes: ['E_HAFIZA'],
    make(r) { return { deck: shuffle(r, [...EVENTS.map((e) => 'o:' + e), ...EVENTS.map((e) => 'k:' + e)]), open: [], done: [], miss: 0 }; },
    acts: (w) => range(8).filter((i) => !w.done.includes(i) && !(w.open.length === 1 && w.open[0] === i)).map((i) => 'k-' + i),
    apply(w, a) {
      const i = Number(a.slice(2));
      if (w.open.length === 2) w.open = [];
      w.open.push(i);
      if (w.open.length < 2) return;
      const [x, y] = w.open.map((k) => w.deck[k]);
      if (x.slice(2) === y.slice(2) && x[0] !== y[0]) { w.done.push(...w.open); w.open = []; } else w.miss += 1;
    },
    ready: (w) => w.done.length === 8,
    check: (w) => (w.miss > 6 ? no('E_HAFIZA') : null),
    next(w) {
      if (w.done.length === 8) return 'go';
      const pair = (i) => w.deck.findIndex((c, k) => k !== i && c.slice(2) === w.deck[i].slice(2));
      if (w.open.length === 1) return 'k-' + pair(w.open[0]);
      return 'k-' + range(8).find((i) => !w.done.includes(i));
    },
    fix(w) { w.open = []; w.done = []; w.miss = 0; },
  };

  // 17. Radyo yayını: cümlelerin boşluklarını doldurup kendi özetini kur.
  const LINES = { okul: 0, derleme: 1, ozsoy: 2, ozet: 0, konservatuvar: 1, meclis: 2 };
  W.radyo = {
    codes: ['E_RADYO_OLGU', 'E_RADYO_OZET'],
    make(r, n) {
      const lines = n % 2 ? ['meclis', 'konservatuvar', 'derleme', 'ozet'] : ['okul', 'derleme', 'ozsoy', 'ozet'];
      return { lines, opts: lines.map(() => shuffle(r, [0, 1, 2])), picks: lines.map(() => null) };
    },
    acts: (w) => w.lines.flatMap((_, i) => [0, 1, 2].map((k) => `b-${i}-${k}`)),
    apply(w, a) { const [, i, k] = a.split('-').map(Number); w.picks[i] = k; },
    ready: (w) => w.picks.every((v) => v !== null),
    check(w) {
      const i = w.lines.findIndex((id, k) => w.picks[k] !== LINES[id]);
      return i < 0 ? null : no(w.lines[i] === 'ozet' ? 'E_RADYO_OZET' : 'E_RADYO_OLGU', 'E_RADYO.' + w.lines[i]);
    },
    next(w) { const i = w.lines.findIndex((id, k) => w.picks[k] !== LINES[id]); return i < 0 ? 'go' : `b-${i}-${LINES[w.lines[i]]}`; },
  };

  // 18. Aynı ezgi, başka kılık: davulu ve ezgi çalgısını seçerek istenen türe çevir.
  const DRUMS = ['kos', 'davul', 'darbuka', 'bateri'], LEADS = ['zurna', 'baglama', 'kanun', 'gitar', 'klavye'];
  const STYLE = { mehter: { drum: ['kos'], lead: ['zurna'] }, halk: { drum: ['davul'], lead: ['baglama', 'zurna'] }, sanat: { drum: ['darbuka'], lead: ['kanun'] }, rock: { drum: ['bateri'], lead: ['gitar'] }, pop: { drum: ['bateri'], lead: ['klavye'] } };
  W.donustur = {
    codes: ['E_DONUS_DAVUL', 'E_DONUS_EZGI'],
    make(r) { return { targets: some(r, Object.keys(STYLE), 2), drum: [null, null], lead: [null, null], i: 0 }; },
    acts: (w) => [...DRUMS.map((d) => 'davul-' + d), ...LEADS.map((l) => 'ezgi-' + l), ...[0, 1].filter((i) => i !== w.i).map((i) => 'kart-' + i)],
    apply(w, a) {
      const [k, v] = a.split('-');
      if (k === 'kart') w.i = Number(v); else w[k === 'davul' ? 'drum' : 'lead'][w.i] = v;
    },
    ready: (w) => [...w.drum, ...w.lead].every(Boolean),
    check(w) {
      for (let i = 0; i < 2; i++) {
        const s = w.targets[i];
        if (!STYLE[s].drum.includes(w.drum[i])) return no('E_DONUS_DAVUL', 'E_DONUS_DAVUL.' + s);
        if (!STYLE[s].lead.includes(w.lead[i])) return no('E_DONUS_EZGI', 'E_DONUS_EZGI.' + s);
      }
      return null;
    },
    next(w) {
      for (let i = 0; i < 2; i++) {
        const s = STYLE[w.targets[i]], d = s.drum.includes(w.drum[i]), l = s.lead.includes(w.lead[i]);
        if (d && l) continue;
        if (w.i !== i) return 'kart-' + i;
        return d ? 'ezgi-' + s.lead[0] : 'davul-' + s.drum[0];
      }
      return 'go';
    },
  };

  // 19. Caz: salınımı ayarla, çağrıya kendi cevabını doğaçla.
  W.caz = {
    codes: ['E_CAZ_SALINIM', 'E_CAZ_AYNI', 'E_CAZ_EV'],
    make(r) { return { call: [one(r, [0, 2]), one(r, [1, 2, 3]), one(r, [1, 2, 3]), one(r, [1, 2])], swing: 0, answer: [] }; },
    acts: (w) => [...[0, 1, 2].filter((i) => i !== w.swing).map((i) => 'swing-' + i), ...(w.answer.length < 4 ? [0, 1, 2, 3].map((k) => 'n-' + k) : []), ...(w.answer.length ? ['undo'] : [])],
    apply(w, a) { if (a === 'undo') w.answer.pop(); else if (a.startsWith('swing-')) w.swing = Number(a.slice(6)); else w.answer.push(Number(a.slice(2))); },
    ready: (w) => w.answer.length === 4,
    check(w) {
      if (w.swing !== 2) return no('E_CAZ_SALINIM');
      if (w.answer.join() === w.call.join()) return no('E_CAZ_AYNI');
      return w.answer[3] === 0 ? null : no('E_CAZ_EV');
    },
    next(w) {
      if (w.swing !== 2) return 'swing-2';
      const goal = [1, 3, 1, 0], i = w.answer.findIndex((v, k) => v !== goal[k]);
      if (i >= 0) return 'undo';
      return w.answer.length === 4 ? 'go' : 'n-' + goal[w.answer.length];
    },
  };

  // 20. Anadolu rock: bağlamanın ezgisini elektro gitarla yankıla, sonra sahneyi kur.
  const BAND = ['baglama', 'gitar', 'bateri'];
  W.yanki = {
    codes: ['E_YANKI_EZGI', 'E_YANKI_TAKIM'],
    make(r) { return { riff: range(6).map(() => Math.floor(r() * 3)), play: [], crew: shuffle(r, ['baglama', 'gitar', 'bateri', 'kanun', 'trompet', 'ney']), in: [] }; },
    acts: (w) => [...(w.play.length < 6 ? [0, 1, 2].map((k) => 'tel-' + k) : []), ...(w.play.length ? ['undo'] : []), ...w.crew.map((id) => 'p-' + id)],
    apply(w, a) { if (a === 'undo') w.play.pop(); else if (a.startsWith('p-')) w.in = flip(w.in, a.slice(2)); else w.play.push(Number(a.slice(4))); },
    ready: (w) => w.play.length === 6 && w.in.length > 0,
    check(w) {
      if (w.play.join() !== w.riff.join()) return no('E_YANKI_EZGI');
      return w.in.length === 3 && BAND.every((id) => w.in.includes(id)) ? null : no('E_YANKI_TAKIM');
    },
    next(w) {
      const i = w.play.findIndex((v, k) => v !== w.riff[k]);
      if (i >= 0) return 'undo';
      if (w.play.length < 6) return 'tel-' + w.riff[w.play.length];
      const bad = w.crew.find((id) => BAND.includes(id) !== w.in.includes(id));
      return bad ? 'p-' + bad : 'go';
    },
  };

  const ORDER = ['kur', 'golge', 'davet', 'yabanci', 'bil', 'kapi', 'vurus', 'uzun', 'sozlu', 'fasil', 'taksim', 'ilahi', 'esle', 'kanit', 'yuru', 'hafiza', 'radyo', 'donustur', 'caz', 'yanki'];
  const LEVELS = ORDER.map((kind, i) => ({ id: `G06-09-07-L${String(i + 1).padStart(2, '0')}`, kind, phase: 'guided', enrichment: i >= 17 }));
  const ERROR_TO_LEVEL = Object.fromEntries(LEVELS.flatMap((l) => W[l.kind].codes.map((c) => [c, l.id])));

  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LEVELS[s.li].id, ...payload } });
  const fresh = (s) => W[LEVELS[s.li].kind].make(mix(s.seed, s.li * 101 + s.n * 7 + 1), s.n);

  function open(s, li) {
    Object.assign(s, { li, n: 0, step: 'learn', seen: false, help: 0, tries: 0, why: null });
    s.w = fresh(s);
    event(s, 'level_started', { phase: 'guided' });
  }
  function init(seed) {
    const s = { v: 2, seed: (seed || 1) >>> 0, done: false, records: [], events: [] };
    open(s, 0);
    return s;
  }
  const task = (s) => W[LEVELS[s.li].kind];

  function actions(s) {
    const a = (id) => ({ id });
    const out = [{ id: 'listen', idle: true }];
    if (s.step === 'learn') { out.push(a('demo')); if (s.seen) out.push(a('start')); }
    else if (s.step === 'play') { out.push(...task(s).acts(s.w).map(a), a('demo')); if (task(s).ready(s.w)) out.push(a('go')); }
    else if (s.step === 'judged') out.push(a(s.why ? 'fix' : 'next'));
    return out;
  }

  function apply(s, action) {
    s.events = [];
    const id = action.id, T = s.done ? null : task(s);
    if (id === 'listen' || s.done) return;
    if (id === 'demo') {
      // Oynarken örneğe dönmek yardımdır: o örnek yardımsız sayılmaz.
      if (s.step === 'play') { s.help = 1; event(s, 'hint_used', { taskId: `${s.li + 1}-${s.n}`, hintLevel: 1 }); } else s.seen = true;
      return;
    }
    if (id === 'start') { s.step = 'play'; if (s.li === 0) event(s, 'tutorial_completed', {}); return; }
    if (id === 'go') {
      s.why = T.check(s.w); s.step = 'judged';
      event(s, 'attempt', { taskId: `${s.li + 1}-${s.n}`, stepId: LEVELS[s.li].kind, correct: !s.why, errorCode: s.why?.code ?? null, hintLevel: s.help, response: JSON.stringify(s.w).slice(0, 300) });
      if (s.why) s.tries += 1;
      return;
    }
    if (id === 'fix') { s.step = 'play'; s.why = null; T.fix?.(s.w); return; }
    if (id === 'next') {
      const clean = !s.tries && !s.help;
      s.records[s.li] = { id: LEVELS[s.li].id, clean: s.records[s.li] ? false : clean, repeats: s.n };
      if (!clean) { Object.assign(s, { n: s.n + 1, step: 'play', help: 0, tries: 0, why: null }); s.w = fresh(s); return; }
      s.records[s.li].clean = s.n === 0;
      event(s, 'level_completed', { phase: 'guided', tasksTotal: s.n + 1, tasksCorrect: s.n + 1, tasksIndependentCorrect: 1 });
      if (s.li + 1 < LEVELS.length) open(s, s.li + 1); else { s.done = true; s.step = 'end'; }
      return;
    }
    T.apply(s.w, id);
  }

  function goodList(s) {
    if (s.done) return [];
    if (s.step === 'learn') return [s.seen ? 'start' : 'demo'];
    if (s.step === 'play') return [task(s).next(s.w)];
    return [s.why ? 'fix' : 'next'];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 1500) { const id = goodList(s)[0]; route.push(id); apply(s, { id }); }
    return route;
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, TASKS: W, HOME, SIDES, ENS, DOORS, SHAPES, STYLE, DRUMS, LEADS, SUNG, FASIL, YEAR, LINES,
    want, homes, decided, gateOf, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => 'guided', step: (s) => ({ kind: s.done ? 'end' : `${LEVELS[s.li].kind}-${s.step}` }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : (s.li + (s.step === 'learn' ? 0 : s.step === 'play' ? 0.3 : 0.7)) / LEVELS.length),
    // Yalnız karar eylemi etiketlenir: "Dene".
    tags: (s, a) => (a.id === 'go' ? [`K1:${task(s).check(s.w) ? 'violate' : 'follow'}`] : []),
  };
})();
