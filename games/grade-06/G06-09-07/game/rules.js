// Dünya Müziği — SAF kurallar (DOM ve ses yok). 20 görev, her biri ayrı bir eylem.
// Çalgı × tür bilgisi tek tablodan (TABLE) okunur; kaynaklar design/KAYNAK.md'de.
// Akış: tanı (örneği izle) → oyna → sonucu gör. Yardımsız ve ilk denemede çözülmeyen görev, başka bir örnekle
// hemen yinelenir; atlama yoktur.
(function () {
  'use strict';
  // Tek tablo: çalgı × tür → kaynak. Bütün görevler ve açıklamalar buradan okur; test de bunu denetler.
  // P: TYMM Müzik Programı s.79 · M: KTB mehter sayfası · W: en.wikipedia Kudüm · O: zenginleştirme seçimi (program dışı)
  const TABLE = {
    kos: { mehter: 'P M' }, nakkare: { mehter: 'P M' }, zurna: { mehter: 'P M', halk: 'P' }, davul: { mehter: 'P M', halk: 'P', bando: 'P' },
    zil: { mehter: 'P M', bando: 'P' }, kudum: { mehter: 'P', tasavvuf: 'P', sanat: 'W' },
    baglama: { halk: 'P' }, cura: { halk: 'P' }, kaval: { halk: 'P' }, kabak: { halk: 'P' }, kemence: { halk: 'P' },
    darbuka: { halk: 'P', sanat: 'P' }, def: { halk: 'P', sanat: 'P' },
    ud: { sanat: 'P' }, kanun: { sanat: 'P' }, keman: { sanat: 'P' }, tambur: { sanat: 'P' }, klarnet: { sanat: 'P', bando: 'P' },
    ney: { sanat: 'P', tasavvuf: 'P' }, rebap: { tasavvuf: 'P' }, bendir: { tasavvuf: 'P' },
    trompet: { bando: 'P' }, tuba: { bando: 'P' }, trampet: { bando: 'P' }, saksofon: { bando: 'P', caz: 'O' },
    gitar: { rock: 'O' }, bateri: { rock: 'O', pop: 'O', caz: 'O' }, klavye: { pop: 'O' }, kontrbas: { caz: 'O' },
  };
  const DOORS = ['mehter', 'halk', 'sanat', 'tasavvuf'];
  const KINDS = [...DOORS, 'bando'];
  const ENS = Object.fromEntries(KINDS.map((k) => [k, Object.keys(TABLE).filter((id) => TABLE[id][k])]));
  const homes = (id) => KINDS.filter((k) => TABLE[id][k]);
  const decided = (ids) => KINDS.filter((k) => ids.every((id) => TABLE[id][k]));
  const own = (k) => ENS[k].filter((id) => homes(id).length === 1);
  const HOME = Object.fromEntries(['kos', 'nakkare', 'zurna', 'davul', 'zil', 'trompet', 'tuba', 'trampet'].map((id) => [id, TABLE[id].mehter && TABLE[id].bando ? 'ortak' : TABLE[id].mehter ? 'mehter' : 'bando']));
  const SIDES = ['mehter', 'kopru', 'bando'];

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

  // 5. Avluda meşk: isteneni çalgıyı seçip doğru hareketle çaldır; her doğru seçim ezgiye bir katman ekler.
  const HOW = { ney: 'ufle', rebap: 'yay', kudum: 'cubuk', bendir: 'el' };
  const HOWS = ['ufle', 'yay', 'cubuk', 'el'];
  const MESK = Object.keys(HOW);
  W.bil = {
    codes: ['E_TASAVVUF_CALGI', 'E_TASAVVUF_CALIS'],
    make(r, n) { return { players: shuffle(r, MESK), clues: shuffle(r, MESK), set: n % 2, i: 0, sel: null, picks: [] }; },
    acts: (w) => (w.i < 4 ? [...w.players.filter((id) => !w.picks.some((p) => p[0] === id)).map((id) => 'p-' + id), ...(w.sel ? HOWS.map((h) => 'h-' + h) : [])] : []),
    apply(w, a) {
      const id = a.slice(2);
      if (a.startsWith('p-')) { w.sel = w.sel === id ? null : id; return; }
      w.picks.push([w.sel, id]); w.sel = null; w.i += 1;
    },
    ready: (w) => w.i === 4,
    check(w) {
      for (let i = 0; i < 4; i++) {
        const [id, how] = w.picks[i];
        if (id !== w.clues[i]) return no('E_TASAVVUF_CALGI', null, { id: w.clues[i] });
        if (how !== HOW[id]) return no('E_TASAVVUF_CALIS', 'E_TASAVVUF_CALIS.' + id);
      }
      return null;
    },
    next(w) {
      if (w.i === 4) return 'go';
      if (!w.sel) return 'p-' + (w.picks.some((p) => p[0] === w.clues[w.i]) ? w.players.find((id) => !w.picks.some((p) => p[0] === id)) : w.clues[w.i]);
      return 'h-' + HOW[w.sel];
    },
    fix(w) { w.i = 0; w.sel = null; w.picks = []; },
  };

  // 6. Dört kapı: yeterli kanıt görene kadar perdeyi aç, sonra kapıyı seç.
  W.kapi = {
    codes: ['E_KAPI_YANLIS', 'E_KAPI_KANIT'],
    make(r) {
      const cases = some(r, DOORS, 2).map((door) => {
        const shared = some(r, ENS[door].filter((id) => homes(id).length > 1), 1);
        return { door, cards: [...shared, ...some(r, own(door), 2)], shown: 1, pick: null };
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
        const set = c.cards.slice(0, c.shown), doors = decided(set);
        if (!doors.includes(c.pick)) return no('E_KAPI_YANLIS', doors.length > 1 ? 'E_KAPI_YANLIS.cok' : null, { doors, set, door: c.pick });
        if (doors.length > 1) return no('E_KAPI_KANIT', null, { doors, set });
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

  // 7. Kırık hava: dansçıların isteğine uyan kendi usulünü kur; her ölçüde yinele.
  W.vurus = {
    codes: ['E_VURUS_DUZEN', 'E_VURUS_ADIM'],
    make(r) { return { rest: 1 + Math.floor(r() * 3), count: 2 + Math.floor(r() * 2), pads: range(8).map(() => 0) }; },
    acts: () => range(8).map((i) => 'pad-' + i),
    apply(w, a) { const i = Number(a.slice(4)); w.pads[i] = 1 - w.pads[i]; },
    ready: (w) => w.pads.some(Boolean),
    check(w) {
      const bar = w.pads.slice(0, 4);
      if (bar.join('') !== w.pads.slice(4).join('')) return no('E_VURUS_DUZEN');
      return bar[0] && !bar[w.rest] && bar.filter(Boolean).length === w.count ? null : no('E_VURUS_ADIM', null, { r: w.rest + 1, n: w.count });
    },
    next(w) {
      const others = [1, 2, 3].filter((i) => i !== w.rest).slice(0, w.count - 1);
      const goal = range(4).map((i) => (i === 0 || others.includes(i) ? 1 : 0));
      const i = w.pads.findIndex((v, k) => v !== goal[k % 4]);
      return i < 0 ? 'go' : 'pad-' + i;
    },
  };

  // 8. İki söyleyiş: biri uzun hava, biri kırık hava isteği. Davula sen karar verir, ezgiyi sen kurarsın.
  const HAVA = { uzun: { davul: 0, demo: [3, 3, 2, 2, 1, 1, 0, 0] }, kirik: { davul: 1, demo: [1, 2, 3, 2, 1, 2, 3, 2] } };
  const holds = (c) => c.filter((v, i) => i && v === c[i - 1]).length;
  W.uzun = {
    codes: ['E_UZUN_USUL', 'E_UZUN_SEKIL', 'E_UZUN_UZAT'],
    make(r) { return { reqs: shuffle(r, ['uzun', 'kirik']), end: r() < 0.5 ? 0 : 3, i: 0, cells: [range(8).map(() => -1), range(8).map(() => -1)], davul: [null, null] }; },
    acts: (w) => [...range(8).flatMap((c) => range(4).filter((k) => w.cells[w.i][c] !== k).map((k) => `n-${c}-${k}`)), 'davul-0', 'davul-1', 'kart-' + (1 - w.i)],
    apply(w, a) {
      const [k, x, y] = a.split('-');
      if (k === 'kart') w.i = Number(x); else if (k === 'davul') w.davul[w.i] = Number(x); else w.cells[w.i][Number(x)] = Number(y);
    },
    ready: (w) => w.cells.every((c) => c.every((v) => v >= 0)) && w.davul.every((d) => d !== null),
    check(w) {
      for (let i = 0; i < 2; i++) {
        const q = w.reqs[i], c = w.cells[i], vars = { n: i + 1 };
        if (w.davul[i] !== HAVA[q].davul) return no('E_UZUN_USUL', 'E_UZUN_USUL.' + q, vars);
        if (q === 'uzun') {
          if (holds(c) < 2) return no('E_UZUN_UZAT', null, vars);
          if (c[7] !== w.end) return no('E_UZUN_SEKIL', 'E_UZUN_SEKIL.son' + w.end, vars);
        } else {
          if (holds(c)) return no('E_UZUN_SEKIL', 'E_UZUN_SEKIL.vurus', vars);
          if (c.slice(0, 4).join() !== c.slice(4).join()) return no('E_UZUN_SEKIL', 'E_UZUN_SEKIL.yinele', vars);
        }
      }
      return null;
    },
    next(w) {
      for (let i = 0; i < 2; i++) {
        const h = HAVA[w.reqs[i]], goal = w.reqs[i] === 'uzun' && w.end === 3 ? h.demo.map((v) => 3 - v) : h.demo, c = w.cells[i].findIndex((v, k) => v !== goal[k]);
        if (w.davul[i] === h.davul && c < 0) continue;
        if (w.i !== i) return 'kart-' + i;
        return w.davul[i] !== h.davul ? 'davul-' + h.davul : `n-${c}-${goal[c]}`;
      }
      return 'go';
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

  // 13. Meydanın köşeleri: her köşeye oraya yakışan biçimi çaldır; köşe canlanır ya da durur.
  const PLACES = { halay: 'kirikhava', coban: 'uzunhava', salon: 'pesrev', avlu: 'ilahi', kale: 'mehtermarsi', solo: 'taksim' };
  W.esle = {
    codes: ['E_ESLE'],
    make(r) { const places = some(r, Object.keys(PLACES), 4); return { places, tunes: shuffle(r, places.map((p) => PLACES[p])), at: {}, sel: null }; },
    acts: (w) => [...w.tunes.map((f) => 't-' + f), ...(w.sel ? w.places.map((p) => 'y-' + p) : [])],
    apply(w, a) {
      const id = a.slice(2);
      if (a.startsWith('t-')) { w.sel = w.sel === id ? null : id; return; }
      for (const p of Object.keys(w.at)) if (w.at[p] === w.sel) delete w.at[p];
      w.at[id] = w.sel; w.sel = null;
    },
    ready: (w) => !w.sel && Object.keys(w.at).length === w.places.length,
    check(w) { const bad = w.places.find((p) => w.at[p] !== PLACES[p]); return bad ? { ...no('E_ESLE', 'E_ESLE.' + bad, { piece: w.at[bad] }), who: bad } : null; },
    next(w) {
      if (w.sel) return 'y-' + w.places.find((p) => PLACES[p] === w.sel);
      const bad = w.places.find((p) => w.at[p] !== PLACES[p]);
      return bad ? 't-' + PLACES[bad] : 'go';
    },
  };

  // 14. Çürütme: konuk tek çalgıya bakıp tür söylüyor; aynı çalgıyla başka türden bir sahne kurup yanılttığını göster.
  const CLAIMS = [['def', 'halk'], ['ney', 'tasavvuf'], ['darbuka', 'sanat'], ['davul', 'mehter'], ['zurna', 'halk'], ['kudum', 'tasavvuf']];
  W.kanit = {
    codes: ['E_KANIT_KAPI', 'E_KANIT_IZ'],
    make(r) {
      const cases = some(r, CLAIMS, 2).map(([clue, said]) => {
        const to = one(r, homes(clue).filter((k) => k !== said));
        const third = one(r, DOORS.filter((k) => k !== said && k !== to && !TABLE[clue][k]));
        return { clue, said, to, cards: shuffle(r, [clue, ...some(r, own(to), 2), ...some(r, own(said), 2), one(r, own(third))]), on: [] };
      });
      return { cases, i: 0 };
    },
    acts(w) { const c = w.cases[w.i]; return c ? [...c.cards.map((id) => 'p-' + id), ...(c.on.length >= 2 ? ['tamam'] : [])] : []; },
    apply(w, a) { if (a === 'tamam') w.i += 1; else w.cases[w.i].on = flip(w.cases[w.i].on, a.slice(2)); },
    ready: (w) => w.i === w.cases.length,
    check(w) {
      for (const c of w.cases) {
        if (!c.on.includes(c.clue)) return no('E_KANIT_IZ', null, { id: c.clue });
        const doors = decided(c.on);
        if (!doors.length) return no('E_KANIT_KAPI', 'E_KANIT_KARISIK', { set: c.on });
        if (doors.includes(c.said)) return no('E_KANIT_KAPI', 'E_KANIT_HALA', { set: c.on, door: c.said });
      }
      return null;
    },
    next(w) {
      const c = w.cases[w.i];
      if (!c) return 'go';
      const goal = [c.clue, c.cards.find((id) => id !== c.clue && own(c.to).includes(id))];
      const bad = c.cards.find((id) => goal.includes(id) !== c.on.includes(id));
      return bad ? 'p-' + bad : 'tamam';
    },
    fix(w) { w.i = 0; for (const c of w.cases) c.on = []; },
  };

  // 15. Zaman yolu: yıl yıl yürü, geçtiğin kurum sesini ekler; isteğe uyan yılda dur.
  const YEAR = { mektep: 1924, derleme: 1926, ozsoy: 1934, konservatuvar: 1936 };
  const EVENTS = Object.keys(YEAR);
  const FIRST = 1923, LAST = 1938;
  const span = (q) => (q.b ? [YEAR[q.a], YEAR[q.b] - 1] : [YEAR[q.a], YEAR[q.a]]);
  W.yuru = {
    codes: ['E_ZAMAN'],
    make(r) {
      const between = EVENTS.slice(1).map((b, i) => ({ a: EVENTS[i], b }));
      return { reqs: shuffle(r, [...some(r, between, 2), { a: one(r, EVENTS) }]), i: 0, year: FIRST, stops: [] };
    },
    acts: (w) => (w.i < 3 ? [...(w.year > FIRST ? ['geri'] : []), ...(w.year < LAST ? ['ileri'] : []), 'dur'] : []),
    apply(w, a) { if (a === 'dur') { w.stops.push(w.year); w.i += 1; } else w.year += a === 'ileri' ? 1 : -1; },
    ready: (w) => w.i === 3,
    check(w) {
      for (let i = 0; i < 3; i++) {
        const q = w.reqs[i], [lo, hi] = span(q), y = w.stops[i];
        if (y < lo || y > hi) return no('E_ZAMAN', q.b ? 'E_ZAMAN.ara' : 'E_ZAMAN.yil', { year: y, event: q.a, later: q.b || q.a, a: YEAR[q.a], b: q.b ? YEAR[q.b] : YEAR[q.a] });
      }
      return null;
    },
    next(w) {
      if (w.i === 3) return 'go';
      const [lo, hi] = span(w.reqs[w.i]);
      return w.year < lo ? 'ileri' : w.year > hi ? 'geri' : 'dur';
    },
    fix(w) { w.i = 0; w.stops = []; },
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

  // 17. Radyo programı: her dinleyici sorusuna yayına bir haber koy, sonunda özeti seç; yayın kurulduğu sırayla çalar.
  const ANSWER = { yetistirme: ['mektep', 'konservatuvar'], koruma: ['derleme'], uretim: ['ozsoy'] };
  const NEWS = [...EVENTS, 'meclis', 'mehter'];
  const SUMS = ['tam', 'yeni', 'eski'];
  W.radyo = {
    codes: ['E_RADYO_OLGU', 'E_RADYO_OZET'],
    make(r) { return { qs: shuffle(r, Object.keys(ANSWER)), cards: shuffle(r, NEWS), sums: shuffle(r, SUMS), picks: [], sum: null }; },
    acts: (w) => [...(w.picks.length < 3 ? w.cards.filter((c) => !w.picks.includes(c)).map((c) => 'k-' + c) : SUMS.filter((x) => x !== w.sum).map((x) => 'o-' + x)), ...(w.picks.length ? ['sil'] : [])],
    apply(w, a) { if (a === 'sil') { w.picks.pop(); w.sum = null; } else if (a.startsWith('k-')) w.picks.push(a.slice(2)); else w.sum = a.slice(2); },
    ready: (w) => w.picks.length === 3 && !!w.sum,
    check(w) {
      const i = w.qs.findIndex((q, k) => !ANSWER[q].includes(w.picks[k]));
      if (i >= 0) return no('E_RADYO_OLGU', 'E_RADYO.' + w.qs[i]);
      return w.sum === 'tam' ? null : no('E_RADYO_OZET', 'E_RADYO.' + w.sum);
    },
    next(w) {
      const i = w.picks.findIndex((c, k) => !ANSWER[w.qs[k]].includes(c));
      if (i >= 0) return 'sil';
      if (w.picks.length < 3) return 'k-' + ANSWER[w.qs[w.picks.length]][0];
      return w.sum === 'tam' ? 'go' : 'o-tam';
    },
    fix(w) { w.picks = []; w.sum = null; },
  };

  // 18. Aynı ezgi, başka kılık: davulu ve ezgi çalgısını seçerek istenen türe çevir.
  const DRUMS = ['kos', 'davul', 'darbuka', 'def', 'bateri'], LEADS = ['zurna', 'baglama', 'kanun', 'gitar', 'klavye'];
  // Davul: tablodaki her vurmalı kabul edilir. Ezgi: o türün tablodaki ezgi çalgısı.
  const LEAD = { mehter: ['zurna'], halk: ['baglama', 'zurna'], sanat: ['kanun'], rock: ['gitar'], pop: ['klavye'] };
  const STYLE = Object.fromEntries(Object.keys(LEAD).map((k) => [k, { drum: DRUMS.filter((d) => TABLE[d][k]), lead: LEAD[k] }]));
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

  // Kayıt hangi görevin hangi biçimiyle alındığını taşır. Bir görevin w yapısı değişirse W[kind].rev artırılır.
  const stamp = (li) => ({ kind: LEVELS[li].kind, rev: W[LEVELS[li].kind].rev || 1 });
  function migrate(old) {
    if (!old || old.v !== 3 || !old.w || !Array.isArray(old.records) || !Array.isArray(old.events)) return null;
    const s = JSON.parse(JSON.stringify(old));
    const li = ORDER.indexOf(s.kind) >= 0 ? ORDER.indexOf(s.kind) : s.li;
    if (!LEVELS[li]) return null;
    s.li = li; s.events = [];
    if (s.done) return s;
    const keys = (w) => Object.keys(w).sort().join();
    // Görev değişmişse yalnız o görev baştan açılır; biten görevler korunur.
    if ((s.rev && s.rev !== stamp(li).rev) || keys(s.w) !== keys(fresh(s))) Object.assign(s, { step: 'learn', seen: false, help: 0, tries: 0, why: null, w: fresh(s) });
    Object.assign(s, stamp(li));
    return s;
  }
  function open(s, li) {
    Object.assign(s, { li, n: 0, step: 'learn', seen: false, help: 0, tries: 0, why: null });
    s.w = fresh(s);
    Object.assign(s, stamp(li));
    event(s, 'level_started', { phase: 'guided' });
  }
  function init(seed) {
    const s = { v: 3, seed: (seed || 1) >>> 0, done: false, records: [], events: [] };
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
    LEVELS, ERROR_TO_LEVEL, TASKS: W, HOME, SIDES, ENS, DOORS, TABLE, KINDS, HOW, HOWS, PLACES, ANSWER, FIRST, LAST, STYLE, DRUMS, LEADS, SUNG, FASIL, YEAR,
    want, homes, decided, own, gateOf, migrate, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => 'guided', step: (s) => ({ kind: s.done ? 'end' : `${LEVELS[s.li].kind}-${s.step}` }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : (s.li + (s.step === 'learn' ? 0 : s.step === 'play' ? 0.3 : 0.7)) / LEVELS.length),
    // Yalnız karar eylemi etiketlenir: "Dene".
    tags: (s, a) => (a.id === 'go' ? [`K1:${task(s).check(s.w) ? 'violate' : 'follow'}`] : []),
  };
})();
