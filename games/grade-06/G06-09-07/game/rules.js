// Dünya Müziği — Şenlik Meydanı. SAF kurallar (DOM ve ses yok).
// Çalgı listeleri TYMM Müzik Dersi Öğretim Programı s.79'daki MÜZ.6.2.3 uygulamasından alındı:
// mehter takımı: kudüm, nakkare, zurna, kös, davul, zil vb.; bando: flüt, obua, klarnet, fagot, saksafon, korno, trompet, tuba, trampet, davul, zil vb.
(function () {
  'use strict';
  const L1 = 'G06-09-07-L01';
  const INSTRUMENTS = ['kos', 'nakkare', 'zurna', 'davul', 'zil', 'trompet', 'tuba', 'trampet'];
  const HOME = { kos: 'mehter', nakkare: 'mehter', zurna: 'mehter', davul: 'ortak', zil: 'ortak', trompet: 'bando', tuba: 'bando', trampet: 'bando' };
  const SIDES = ['mehter', 'kopru', 'bando'];
  const want = (id) => (HOME[id] === 'ortak' ? 'kopru' : HOME[id]);
  const roster = (side) => INSTRUMENTS.filter((id) => HOME[id] === side || HOME[id] === 'ortak');
  const LEVELS = [{ id: L1, phase: 'guided' }];
  const ERROR_TO_LEVEL = { E_MEHTER_OZEL: L1, E_BANDO_OZEL: L1, E_ORTAK: L1, E_GOLGE_ORTAK: L1, E_GOLGE_AYIRT: L1 };

  const shuffle = (rand, list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const pickOne = (rand, list) => list[Math.floor(rand() * list.length)];
  // Perde arkası durumu: yalnız ortak çalgılar (iki takım da olabilir) ya da ayırt ettiren bir çalgı.
  const SHARED = [['davul'], ['zil'], ['davul', 'zil']];
  const only = (side) => INSTRUMENTS.filter((id) => HOME[id] === side);
  function makeRound(rand, type, used = []) {
    const fresh = (sets) => { const left = sets.filter((s) => !used.includes(s.join('+'))); return pickOne(rand, left.length ? left : sets); };
    const sets = type === 'kopru' ? SHARED : only(type).flatMap((id) => [...SHARED, []].map((s) => [...s, id]));
    const base = fresh(sets);
    return { type, set: shuffle(rand, base), key: base.join('+') };
  }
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

  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: L1, ...payload } });

  function init(seed) {
    const n = (seed || 1) >>> 0, rand = mix(n, 1);
    const types = shuffle(rand, [...SIDES, pickOne(rand, SIDES)]);
    const rounds = [];
    for (const type of types) rounds.push(makeRound(rand, type, rounds.map((r) => r.key)));
    const s = {
      v: 1, seed: n, step: 'show', seen: { mehter: false, bando: false }, order: shuffle(rand, INSTRUMENTS),
      place: Object.fromEntries(INSTRUMENTS.map((id) => [id, 'yard'])), sel: null, help: 0, fails: 0, wrong: null,
      rounds, ri: 0, answer: null, records: [], done: false, events: [],
    };
    event(s, 'level_started', { phase: 'guided' });
    return s;
  }

  const placedAll = (s) => INSTRUMENTS.every((id) => s.place[id] !== 'yard');
  const firstWrong = (s) => s.order.find((id) => s.place[id] !== want(id)) || null;
  const errorFor = (id) => (HOME[id] === 'ortak' ? 'E_ORTAK' : HOME[id] === 'mehter' ? 'E_MEHTER_OZEL' : 'E_BANDO_OZEL');

  function actions(s) {
    const a = (id) => ({ id });
    const out = [{ id: 'listen', idle: true }];
    if (s.step === 'show') {
      out.push(a('watch-mehter'), a('watch-bando'));
      if (s.seen.mehter && s.seen.bando) out.push(a('start'));
    } else if (s.step === 'build') {
      out.push(a('watch-mehter'), a('watch-bando'), ...INSTRUMENTS.map((id) => a('pick-' + id)));
      if (s.sel) out.push(...[...SIDES, 'yard'].filter((p) => s.place[s.sel] !== p).map((p) => a('to-' + p)));
      if (placedAll(s)) out.push(a('march'));
    } else if (s.step === 'judged') out.push(a(s.wrong ? 'fix' : 'curtain'));
    else if (s.step === 'curtain') out.push(...SIDES.map((p) => a('gate-' + p)));
    else if (s.step === 'gated') out.push(a('next'));
    return out;
  }

  function finish(s) {
    s.step = 'end'; s.done = true;
    const clean = s.records.filter((r) => r.clean).length;
    event(s, 'level_completed', { phase: 'guided', tasksTotal: s.records.length, tasksCorrect: s.records.filter((r) => r.ok).length, tasksIndependentCorrect: clean });
  }

  function apply(s, action) {
    s.events = [];
    const id = action.id;
    if (id === 'listen') return;
    if (id.startsWith('watch-')) {
      const side = id.slice(6);
      // Kurarken gösteriyi yeniden izlemek yardımdır: o iş yardımsız sayılmaz.
      if (s.step === 'build') { s.help = 1; s.sel = null; event(s, 'hint_used', { taskId: 'kur', hintLevel: 1 }); } else s.seen[side] = true;
      return;
    }
    if (id === 'start') { s.step = 'build'; event(s, 'tutorial_completed', {}); return; }
    if (id.startsWith('pick-')) { const x = id.slice(5); s.sel = s.sel === x ? null : x; return; }
    if (id.startsWith('to-')) { s.place[s.sel] = id.slice(3); s.sel = null; return; }
    if (id === 'march') {
      const bad = firstWrong(s);
      s.wrong = bad; s.sel = null; s.step = 'judged';
      event(s, 'attempt', { taskId: 'kur', stepId: 'gecit', correct: !bad, errorCode: bad ? errorFor(bad) : null, hintLevel: s.help, response: s.order.map((x) => `${x}:${s.place[x]}`).join(',') });
      if (bad) s.fails += 1;
      else s.records.push({ id: 'kur', ok: true, clean: s.fails === 0 && s.help === 0 });
      return;
    }
    if (id === 'fix') { s.step = 'build'; s.wrong = null; return; }
    if (id === 'curtain') { s.step = 'curtain'; return; }
    if (id.startsWith('gate-')) {
      const pick = id.slice(5), round = s.rounds[s.ri], ok = pick === round.type;
      s.answer = pick; s.step = 'gated';
      const err = ok ? null : round.type === 'kopru' ? 'E_GOLGE_ORTAK' : 'E_GOLGE_AYIRT';
      event(s, 'attempt', { taskId: 'golge' + (s.ri + 1), stepId: 'sancak', correct: ok, errorCode: err, hintLevel: 0, response: pick });
      s.records.push({ id: 'golge' + (s.ri + 1), ok, clean: ok });
      // Yanlışta aynı türden, başka çalgılarla bir perde daha gelir (atlama yok).
      if (!ok) s.rounds.push(makeRound(mix(s.seed, 100 + s.rounds.length), round.type, s.rounds.map((r) => r.key)));
      return;
    }
    if (id === 'next') {
      s.answer = null;
      if (s.ri + 1 < s.rounds.length) { s.ri += 1; s.step = 'curtain'; } else finish(s);
    }
  }

  function goodList(s) {
    if (s.step === 'show') return [!s.seen.mehter ? 'watch-mehter' : !s.seen.bando ? 'watch-bando' : 'start'];
    if (s.step === 'build') {
      if (s.sel) return [s.place[s.sel] === want(s.sel) ? 'pick-' + s.sel : 'to-' + want(s.sel)];
      const bad = firstWrong(s);
      return [bad ? 'pick-' + bad : 'march'];
    }
    if (s.step === 'judged') return [s.wrong ? 'fix' : 'curtain'];
    if (s.step === 'curtain') return ['gate-' + s.rounds[s.ri].type];
    if (s.step === 'gated') return ['next'];
    return [];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 200) { const id = goodList(s)[0]; route.push(id); apply(s, { id }); }
    return route;
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, INSTRUMENTS, HOME, SIDES, want, roster, firstWrong, placedAll, makeRound, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => 'guided', step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : ({ show: 0, build: 0.1, judged: 0.4, curtain: 0.5, gated: 0.55 }[s.step] + (s.step === 'curtain' || s.step === 'gated' ? 0.45 * (s.ri / s.rounds.length) : 0))),
    // Yalnız karar eylemleri etiketlenir: geçit (K1) ve sancak (K2).
    tags(s, a) {
      if (a.id === 'march') return [`K1:${firstWrong(s) ? 'violate' : 'follow'}`];
      if (a.id.startsWith('gate-')) return [`K2:${a.id.slice(5) === s.rounds[s.ri].type ? 'follow' : 'violate'}`];
      return [];
    },
  };
})();
