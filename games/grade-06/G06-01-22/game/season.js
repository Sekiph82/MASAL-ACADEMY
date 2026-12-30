// Takım Menajeri — L05–L10. Cevap sahada yapılan iştir: antrenmanı kur, rakibi kaydet, savunmayı yerleştir,
// nokta duvarını / kök-yaprak panosunu as, denge tahtasını dengele. Çocuğun topladığı ya da kurduğu veri
// o bölümün maçında kullanılır. Saf kurallar, DOM yok; metinler game/i18n/tr.json içindedir.
// L05 ayrı dosyadadır (hall5.js). Kazanım: MAT.6.5.1 (resmî program 2026, s.105–108). L06 c,g · L07 ç,d (tepe değer) ·
// L08 d (nokta grafiği, tepe değer, açıklık) · L09 d (kök-yaprak, ortanca) · L10 d,e (ortalama: denge).
(() => {
  'use strict';
  window.TM_SEASON = (H) => {
    const { int, shuffle, pickOne, sum, attempt, say, next, nameOf, IDS, fmt } = H;
    const LEVELS = [5, 6, 7, 8, 9, 10].map((n) => ({ n, phase: n === 5 ? 'model' : n === 10 ? 'independent' : 'guided', count: n === 5 ? 7 : 5 }));
    const hall = window.TM_HALL({ int, shuffle, pickOne, attempt, say, next, nameOf, IDS });
    const ERRORS = {
      ...Object.fromEntries(hall.ERRORS.map((code) => [code, 5])),
      E_PLAN_WHO: 6, E_PLAN_SAME: 6, E_PLAN_COUNT: 6, E_PLAN_NOTE: 6, E_PLAN_PICK: 6,
      E_CLASS: 7, E_MOST: 7,
      E_DOT: 8, E_MODE: 8, E_RANGE: 8, E_DOT_PICK: 8,
      E_STEM: 9, E_MEDIAN: 9, E_STEM_MODE: 9, E_STEM_RANGE: 9, E_STEM_PICK: 9,
      E_BALANCE: 10, E_ADD_POINT: 10, E_BALANCE_PICK: 10,
    };
    const SPOTS = ['far', 'line', 'near'], BALLS = [5, 10, 20], NOTES = ['every', 'hits', 'memory'];

    // ------------------------------------------------------------ veri yardımcıları
    const many = (n, f) => Array.from({ length: n }, f);
    const count = (list, v) => list.filter((x) => x === v).length;
    const sorted = (v) => v.slice().sort((a, b) => a - b);
    const max = (v) => Math.max(...v), min = (v) => Math.min(...v), mean = (v) => sum(v) / v.length;
    const range = (v) => max(v) - min(v);
    const median = (v) => { const s = sorted(v), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const middles = (v) => { const s = sorted(v), m = s.length >> 1; return s.length % 2 ? [s[m]] : [s[m - 1], s[m]]; };
    /** En sık değerler; her değer aynı sayıda ise tepe değer yoktur. */
    function modes(v) {
      const set = [...new Set(v)], top = max(set.map((x) => count(v, x)));
      return set.every((x) => count(v, x) === top) && set.length > 1 ? [] : sorted(set.filter((x) => count(v, x) === top));
    }
    const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
    /**
     * Kök-yaprakta doğru işaret: tepe değerin her tekrarı; açıklıkta en küçük ve en büyük (eşit uçların
     * kaç kopyasının işaretlendiği sayılmaz); ortancada ortadaki yaprak ya da iki yaprak.
     */
    function marksRight(ask, data, marked) {
      if (ask === 'median') return same(marked, middles(data));
      if (ask === 'mode') { const m = modes(data); return same(marked, data.filter((v) => m.includes(v))); }
      return same([...new Set(marked)], [...new Set([min(data), max(data)])]);
    }
    /** Doğru oynayanın işaretleyeceği yapraklar (veri sırasındaki yerleri). */
    function marksWanted(ask, data, marks) {
      if (ask === 'mode') { const m = modes(data); return data.flatMap((v, k) => (m.includes(v) ? [k] : [])); }
      const want = ask === 'median' ? middles(data) : [...new Set([min(data), max(data)])], pick = [];
      // açıklıkta zaten işaretli bir uç kopyası doğrudur; yenisi istenmez
      if (ask === 'range') for (const k of marks) if (want.includes(data[k])) pick.push(k);
      const left = ask === 'range' ? want.filter((v) => !pick.some((k) => data[k] === v)) : want.slice();
      data.forEach((v, k) => { const at = left.indexOf(v); if (at >= 0 && !pick.includes(k)) { left.splice(at, 1); pick.push(k); } });
      return pick;
    }
    /**
     * İki veri kümesinden doğru olan (a) kestirme bakışlarla ele vermesin: “uzun liste, büyük sayı, büyük toplam,
     * büyük en küçük” hepsi tek bir yazı-turaya bağlıdır; yarı yarıya doğruyu ya da yanlışı gösterir.
     * Tek tek yazı-tura atılmaz: bazı birleşimler olanaksızdır (uzun, küçük toplamlı ama yüksek ortalamalı liste).
     */
    function fairPair(S, gen, better, extra = []) {
      const base = [(d) => d.length, (d) => max(d), (d) => sum(d), (d) => min(d)], coin = int(S, 0, 1);
      const want = extra.map(() => int(S, 0, 1));
      const fits = (f, a, b, w) => f(a) !== f(b) && (f(a) > f(b)) === !!w;
      // bir kez üretilen havuzdan eşleştirilir: tablette bekletmez
      const pool = Array.from({ length: 160 }, () => { const v = gen(); return { v, f: base.concat(extra).map((f) => f(v)) }; });
      for (const c of [coin, 1 - coin]) for (let use = extra.length; use >= 0; use--) {
        const wants = base.map(() => c).concat(want.slice(0, use));
        for (const a of pool) {
          const match = pool.filter((b) => wants.every((w, k) => a.f[k] !== b.f[k] && (a.f[k] > b.f[k]) === !!w) && better(a.v, b.v));
          if (match.length) return [a.v, pickOne(S, match).v];
        }
      }
      throw new Error('veri üretilemedi');
    }

    // ------------------------------------------------------------ L05 · L06 antrenman planı
    /** Sahadaki nokta ve oyuncuya göre gerçek isabet oranı; her noktada dört oyuncu farklıdır. */
    function skills(S) {
      const out = Object.fromEntries(IDS.map((p) => [p, {}]));
      for (const spot of SPOTS) shuffle(S, [0.2, 0.4, 0.6, 0.8]).forEach((v, i) => { out[IDS[i]][spot] = v; });
      return out;
    }
    const bestOf = (skill, who, spot) => who.reduce((m, p) => (skill[p][spot] > skill[m][spot] ? p : m), who[0]);
    function court(S, kind, level6, size, spot, flaws, isMatch) {
      const who = sorted(shuffle(S, [0, 1, 2, 3]).slice(0, size)).map((i) => IDS[i]), skill = skills(S);
      const need = { who, spot, balls: 10, note: 'every' };
      const plan = {}; let note = null;
      if (level6) {
        // yardımcının planı: önce adil kurulur, sonra istenen kadar yeri bozulur
        who.forEach((p) => { plan[p] = { spot, balls: 10 }; });
        note = 'every';
        for (const flaw of flaws) {
          const p = pickOne(S, Object.keys(plan));
          if (flaw === 'spot') plan[p].spot = pickOne(S, SPOTS.filter((x) => x !== spot));
          else if (flaw === 'count') { if (int(S, 0, 1)) plan[p].balls = 5; else Object.values(plan).forEach((e) => { e.balls = 5; }); }
          else if (flaw === 'note') note = pickOne(S, ['hits', 'memory']);
          else if (flaw === 'who') {
            const out = IDS.filter((x) => !who.includes(x));
            if (out.length && int(S, 0, 1)) plan[pickOne(S, out)] = { spot, balls: 10 };
            else delete plan[p];
          }
        }
      }
      const code = level6 ? { who: 'E_PLAN_WHO', spot: 'E_PLAN_SAME', count: 'E_PLAN_COUNT', note: 'E_PLAN_NOTE', pick: 'E_PLAN_PICK' }
        : { who: 'E_GROUP', spot: 'E_OFF_TOPIC', count: 'E_FEW', note: 'E_FEW', pick: 'E_ASK_PICK' };
      const steps = [{ k: 'court', need, skill, init: plan, note, code, level6 }];
      if (isMatch) steps.push({ k: 'who', p: who, best: bestOf(skill, who, spot), code: code.pick, show: { type: 'data' } }, { k: 'play', n: 2 });
      const rows = isMatch ? IDS.map((p) => ({ p, shots: [], power: skill[p][spot] })) : [];
      return { kind, rows, steps, ...(isMatch ? { us: 0, them: 2, team: 1 } : {}) };
    }
    /** Planın ilk kusuru; null = soruya cevap verecek adil plan. */
    function planFault(st, plan, note) {
      const ids = Object.keys(plan);
      if (!same(ids.map((p) => IDS.indexOf(p)), st.need.who.map((p) => IDS.indexOf(p)))) return 'who';
      if (ids.some((p) => plan[p].spot !== st.need.spot)) return 'spot';
      if (ids.some((p) => plan[p].balls < st.need.balls || plan[p].balls !== plan[ids[0]].balls)) return 'count';
      return note === 'every' ? null : 'note';
    }
    /** Plandan çıkan defter: kötü plan kötü defter verir ve çocuk bunu görür. */
    function collect(S, st, plan, note) {
      return IDS.filter((p) => plan[p]).map((p) => {
        const e = plan[p], h = Math.round(st.skill[p][e.spot] * e.balls);
        if (note === 'hits') return { p, spot: e.spot, shots: many(h, () => 1) };
        if (note === 'memory') { const n = int(S, 2, 4); return { p, spot: e.spot, shots: shuffle(S, many(n, (_, i) => (i < int(S, 1, n) ? 1 : 0))) }; }
        return { p, spot: e.spot, shots: shuffle(S, many(e.balls, (_, i) => (i < h ? 1 : 0))) };
      });
    }

    // ------------------------------------------------------------ L07 rakip gözlemi
    function scout(S, kind, shape, extra = {}) {
      const zones = shuffle(S, SPOTS);
      const [a, b, c] = shape === 'one' ? pickOne(S, [[4, 1, 1], [3, 2, 1], [4, 2, 1]]) : shape === 'two' ? pickOne(S, [[3, 3, 1], [2, 2, 1], [3, 3, 2]]) : [2, 2, 2];
      const seq = shuffle(S, [...many(a, () => zones[0]), ...many(b, () => zones[1]), ...many(c, () => zones[2])]);
      return { kind, rows: [], steps: [{ k: 'watch', seq }, { k: 'guard', seq }], ...extra };
    }
    const topZones = (list) => {
      const c = SPOTS.map((z) => count(list, z)), top = max(c);
      return c.every((n) => n === top) ? [] : SPOTS.filter((z, i) => c[i] === top);
    };

    // ------------------------------------------------------------ L08 nokta duvarı
    const series = (S, n) => () => many(n || int(S, 5, 8), () => int(S, 0, 5));
    const oneModeSeries = (S) => { for (;;) { const v = series(S)(); if (modes(v).length === 1 && (modes(v)[0] !== max(v) || !int(S, 0, 4))) return v; } };
    function wall(S, kind, ask, sets, pick) {
      const walls = sets.map((s) => ({ p: s.p, v: s.v }));
      const st = { k: 'wall', walls, ask, code: { build: 'E_DOT', mode: 'E_MODE', range: 'E_RANGE' } };
      const steps = [st];
      if (pick) steps.push({ k: 'who', p: walls.map((w) => w.p), best: pick.best, code: 'E_DOT_PICK', show: { type: 'walls' }, rule: pick.rule, need: pick.need });
      return { kind, rows: [], steps };
    }
    function wallPair(S, kind, rule, isMatch) {
      const need = 3;
      const value = rule === 'steady' ? (v) => -range(v) : rule === 'atleast' ? (v) => v.filter((x) => x >= need).length / v.length : (v) => modes(v)[0];
      const gen = () => (rule === 'mode' ? oneModeSeries(S) : series(S)());
      const [va, vb] = fairPair(S, gen, (a, b) => value(a) > value(b), [mean, (d) => d.filter((x) => x >= need).length]);
      const [a, b] = shuffle(S, IDS), order = shuffle(S, [{ p: a, v: va }, { p: b, v: vb }]);
      const ask = rule === 'steady' ? 'range' : rule === 'mode' ? 'mode' : null;
      const t = wall(S, kind, ask, order, { best: a, rule, need });
      t.rows = order.map((o) => ({ p: o.p, series: o.v }));
      if (!isMatch) return t;
      // maçta sepet olasılığı gerçek serilerden gelir
      t.steps.push({ k: 'play', n: 2 });
      return { ...t, us: 0, them: 2, team: 1 };
    }

    // ------------------------------------------------------------ L09 kök-yaprak
    const STEMS = [0, 1, 2, 3, 4];
    /** Tekrarlı ve tek basamaklı sayılar içeren, bir kökü boş kalan liste. */
    function scores(S, n, need = () => true) {
      for (let i = 0; i < 500; i++) {
        const empty = pickOne(S, [1, 2, 3]), stems = STEMS.filter((s) => s !== empty);
        const v = many(n - 2, () => pickOne(S, stems) * 10 + int(S, 0, 9));
        v.push(int(S, 2, 9), pickOne(S, v));
        const out = shuffle(S, v);
        if (need(out)) return out;
      }
      throw new Error('liste üretilemedi');
    }
    function stem(S, kind, ask, v) {
      return { kind, rows: [], steps: [{ k: 'stem', sets: [{ v }], ask }] };
    }
    function stemMatch(S, kind) {
      const gen = () => many(pickOne(S, [5, 7]), () => int(S, 3, 45));
      const [va, vb] = fairPair(S, gen, (a, b) => median(a) > median(b) + 2, [mean]);
      const [a, b] = shuffle(S, IDS), order = shuffle(S, [{ p: a, v: va }, { p: b, v: vb }]);
      const rows = [{ p: a, shots: [], power: 0.8 }, { p: b, shots: [], power: 0.4 }];
      return { kind, rows, us: 0, them: 2, team: 1, steps: [{ k: 'stem', sets: order, ask: 'median' },
        { k: 'who', p: order.map((s) => s.p), best: a, code: 'E_STEM_PICK', show: { type: 'stems' } }, { k: 'play', n: 2 }] };
    }

    // ------------------------------------------------------------ L10 denge tahtası
    const half = (v) => Math.abs(mean(v) * 2 - Math.round(mean(v) * 2)) < 1e-9;
    /** Veriler rastgele bir aralıktan gelir: ortalama hep tahtanın ortasında çıkmaz. */
    function points(S, n, want) {
      for (;;) { const lo = int(S, 0, 4), v = many(n, () => int(S, lo, lo + 6)); if (want(v)) return v; }
    }
    /** Ortalama; ortanca ya da uçların orta noktası ile aynı değil. */
    const notShortcut = (v) => mean(v) !== median(v) && mean(v) !== (max(v) + min(v)) / 2;
    const beam = (kind, values, extra = {}) => ({ k: 'beam', values, mode: 'pivot', target: mean(values), kind, ...extra });
    function beamTask(S, kind, values) { return { kind, rows: [], steps: [beam(kind, values)] }; }
    function beamMatch(S, kind) {
      const gen = () => { for (;;) { const v = many(int(S, 3, 6), () => int(S, 0, 10)); if (half(v)) return v; } };
      const [va, vb] = fairPair(S, gen, (a, b) => mean(a) >= mean(b) + 0.5, [median]);
      const [a, b] = shuffle(S, IDS), order = shuffle(S, [{ p: a, v: va }, { p: b, v: vb }]);
      const rows = [{ p: a, shots: [], power: 0.8 }, { p: b, shots: [], power: 0.4 }];
      return { kind, rows, us: 0, them: 2, team: 1, steps: [...order.map((s) => beam(kind, s.v, { p: s.p })),
        { k: 'who', p: order.map((s) => s.p), best: a, code: 'E_BALANCE_PICK', show: { type: 'pivots' } }, { k: 'play', n: 2 }] };
    }

    /** Dört plandan biri sağlamdır (yanlıştan sonra gelen de): “bozuk yok” da bir cevaptır. */
    const maybe = (S, flaw) => (!int(S, 0, 3) ? [] : [flaw]);
    const anySpot = (S) => pickOne(S, SPOTS), someone = (S) => int(S, 2, 4);
    const tasks = {
      fixSpot: (S) => court(S, 'fixSpot', true, someone(S), anySpot(S), maybe(S, 'spot')),
      fixCount: (S) => court(S, 'fixCount', true, someone(S), anySpot(S), maybe(S, 'count')),
      fixNote: (S) => court(S, 'fixNote', true, someone(S), anySpot(S), maybe(S, 'note')),
      // bazen plan zaten adildir: her planda bir şey değiştirmek de yanlış olur
      fixMixed: (S) => court(S, 'fixMixed', true, someone(S), anySpot(S), pickOne(S, [[], ['who', 'spot'], ['who'], ['count', 'note']])),
      fixMatch: (S) => court(S, 'fixMatch', true, pickOne(S, [2, 3]), anySpot(S), pickOne(S, [[], ['spot'], ['count'], ['note'], ['who']]), true),

      scoutOne: (S) => scout(S, 'scoutOne', 'one'),
      scoutTwo: (S) => scout(S, 'scoutTwo', 'two'),
      scoutAny: (S) => scout(S, 'scoutAny', pickOne(S, ['none', 'one', 'two'])),
      scoutHalf: (S) => scout(S, 'scoutHalf', pickOne(S, ['one', 'two', 'none'])),
      scoutMatch: (S) => scout(S, 'scoutMatch', pickOne(S, ['one', 'two']), { us: 6, them: 5 }),

      wallMode: (S) => wall(S, 'wallMode', 'mode', [{ v: oneModeSeries(S) }]),
      wallRange: (S) => wall(S, 'wallRange', 'range', [{ v: series(S, int(S, 7, 9))() }]),
      wallSteady: (S) => wallPair(S, 'wallSteady', 'steady'),
      wallAtLeast: (S) => wallPair(S, 'wallAtLeast', 'atleast'),
      wallMatch: (S) => wallPair(S, 'wallMatch', 'mode', true),

      stemOdd: (S) => stem(S, 'stemOdd', 'median', scores(S, 9)),
      stemEven: (S) => stem(S, 'stemEven', 'median', scores(S, 10)),
      stemMode: (S) => stem(S, 'stemMode', 'mode', scores(S, 9, (v) => modes(v).length >= 1 && modes(v).length <= 2)),
      stemRange: (S) => stem(S, 'stemRange', 'range', scores(S, 9)),
      stemMatch: (S) => stemMatch(S, 'stemMatch'),

      beamWhole: (S) => beamTask(S, 'beamWhole', points(S, int(S, 4, 5), (v) => Number.isInteger(mean(v)) && range(v) >= 4 && notShortcut(v))),
      beamHalf: (S) => beamTask(S, 'beamHalf', points(S, pickOne(S, [4, 6]), (v) => !Number.isInteger(mean(v)) && half(v) && range(v) >= 4 && notShortcut(v))),
      beamMissing: (S) => {
        for (;;) {
          const lo = int(S, 0, 4), v = many(int(S, 3, 4), () => int(S, lo, lo + 6)), x = int(S, 0, 10), all = [...v, x];
          if (half(all) && Math.abs(x - mean(all)) >= 2) return { kind: 'beamMissing', rows: [], steps: [{ k: 'beam', values: v, mode: 'add', target: mean(all), answer: x }] };
        }
      },
      beamSkew: (S) => {
        for (;;) {
          // birbirine yakın değerler ve uzakta tek bir değer
          const lo = int(S, 0, 1), v = many(int(S, 4, 5), () => int(S, lo, lo + 2));
          v.push(int(S, 8, 10));
          const out = int(S, 0, 1) ? v.map((x) => 10 - x) : v;
          if (half(out) && Math.abs(mean(out) - median(out)) >= 1) return beamTask(S, 'beamSkew', shuffle(S, out));
        }
      },
      beamMatch: (S) => beamMatch(S, 'beamMatch'),
    };

    Object.assign(tasks, hall.tasks);
    const PLAN = {
      5: hall.PLAN,
      6: ['fixSpot', 'fixCount', 'fixNote', 'fixMixed', 'fixMatch'],
      7: ['scoutOne', 'scoutTwo', 'scoutAny', 'scoutHalf', 'scoutMatch'],
      8: ['wallMode', 'wallRange', 'wallSteady', 'wallAtLeast', 'wallMatch'],
      9: ['stemOdd', 'stemEven', 'stemMode', 'stemRange', 'stemMatch'],
      10: ['beamWhole', 'beamHalf', 'beamMissing', 'beamSkew', 'beamMatch'],
    };
    const KINDS = new Set(['hall', 'court', 'watch', 'guard', 'wall', 'stem', 'beam', 'who']);
    const current = (S) => S.task.steps[S.si];
    const hasPick = (S) => S.task.steps.some((s) => s.k === 'who');

    /** Adım başı durum. Görev boyunca kurulanlar (defter, duvar, pano, denge) S.made içinde kalır. */
    function reset(S, st) {
      if (st.k === 'hall') return hall.reset(S);
      if (S.si === 0) S.made = { fault: null, vars: null, data: null, walls: null, stems: null, pivots: {} };
      if (st.k === 'court') { S.plan = JSON.parse(JSON.stringify(st.init)); S.note = st.note; S.sel = null; }
      if (st.k === 'watch') { S.at = 0; S.rec = []; }
      if (st.k === 'guard') { S.guards = []; S.attack = null; }
      if (st.k === 'wall') { S.tool = 'dot'; S.made.walls = st.walls.map((w) => ({ p: w.p, placed: [], crown: [], tape: [] })); }
      if (st.k === 'stem') S.made.stems = st.sets.map((s) => ({ p: s.p, hung: [], marks: [] }));
      if (st.k === 'beam') { S.pivot = null; S.tip = 0; }
    }
    /** Görev sonu: yanlışsa açıklama ekranda kalır, “Devam” yeni verilerle aynı görevi getirir. */
    function finish(S, code, okKey, vars) {
      if (code) { S.task.failed = true; S.taskWrong = true; }
      return next(S, code ? `why.${code}` : okKey, code ? { ...vars, ...S.made.vars } : vars);
    }
    function judge(S, stepId, code, response) { attempt(S, stepId, !code, code, response); }

    function apply(S, id) {
      const st = current(S), part = id.split('-'), arg = part[1];
      if (st.k === 'hall') return hall.apply(S, id);
      if (st.k === 'court') {
        if (part[0] === 'sel') { S.sel = S.sel === arg ? null : arg; return; }
        if (part[0] === 'spot') {
          if (!S.sel) return;
          if (arg === 'bench') delete S.plan[S.sel]; else S.plan[S.sel] = { spot: arg, balls: S.plan[S.sel]?.balls || 5 };
          S.sel = null; return;
        }
        if (part[0] === 'balls') { const e = S.plan[arg]; e.balls = BALLS[(BALLS.indexOf(e.balls) + 1) % BALLS.length]; return; }
        if (part[0] === 'note') { S.note = arg; return; }
        if (id !== 'run') return;
        if (!Object.keys(S.plan).length || (st.level6 && !S.note)) { say(S, 'fb.emptyCourt', 'warn'); return; }
        const note = st.level6 ? S.note : 'every', fault = planFault(st, S.plan, note);
        S.made.fault = fault ? st.code[fault] : null;
        S.made.data = collect(S, st, S.plan, note);
        const few = fault === 'count' && new Set(Object.values(S.plan).map((e) => e.balls)).size === 1;
        judge(S, 'court', S.made.fault, `${Object.entries(S.plan).map(([p, e]) => `${p}.${e.spot}.${e.balls}`).join(' ')} ${note}`);
        const vars = { spot: `s.spot.${st.need.spot}`, who: st.need.who.map(nameOf).join(', ') };
        S.made.vars = vars;
        // maçta plan sessizce uygulanır: sonucu defter ve saha gösterir
        if (hasPick(S)) { if (S.made.fault) { S.task.failed = true; S.taskWrong = true; } return next(S, 'fb.collected', vars); }
        if (few && st.level6) { S.task.failed = true; S.taskWrong = true; return next(S, 'why.E_PLAN_COUNT.few', vars); }
        return finish(S, S.made.fault, st.level6 ? 'fb.planOk' : 'fb.askOk', vars);
      }
      if (st.k === 'watch') {
        if (part[0] !== 'rec' || S.at >= st.seq.length) return;
        S.rec.push(arg); S.at += 1;
        if (S.at < st.seq.length) { say(S, 'fb.noted', 'info', { left: st.seq.length - S.at }); return; }
        return next(S, 'fb.scouted');
      }
      if (st.k === 'guard') {
        if (part[0] === 'zone') { S.guards = S.guards.includes(arg) ? S.guards.filter((z) => z !== arg) : [...S.guards, arg]; return; }
        // yaymak = üç bölgeye birer savunmacı; hangi sırayla konduğu önemli değildir
        if (id === 'spread') S.guards = [...SPOTS]; else if (id !== 'run') return;
        if (id === 'run' && !S.guards.length) { say(S, 'fb.emptyGuard', 'warn'); return; }
        // dalga hâlinde atılır: atışların sırası değil, her bölgeden kaç tane yazıldığı önemlidir
        const off = SPOTS.some((z) => count(S.rec, z) !== count(st.seq, z)), top = topZones(st.seq);
        const code = off ? 'E_CLASS' : same(S.guards.map((z) => SPOTS.indexOf(z)), (top.length ? top : SPOTS).map((z) => SPOTS.indexOf(z))) ? null : 'E_MOST';
        const blocked = st.seq.filter((z) => S.guards.includes(z)).length;
        S.attack = { blocked: !code };
        if (code && S.task.them !== undefined) S.task.them = S.score + 1; else if (!code && S.task.them !== undefined) S.task.them = S.score - 1;
        judge(S, 'guard', code, S.guards.join(' ') || 'spread');
        return finish(S, code, 'fb.blocked', { b: blocked, s: st.seq.length - blocked, far: count(st.seq, 'far'), line: count(st.seq, 'line'), near: count(st.seq, 'near'),
          rfar: count(S.rec, 'far'), rline: count(S.rec, 'line'), rnear: count(S.rec, 'near') });
      }
      if (st.k === 'wall') {
        const walls = S.made.walls;
        if (part[0] === 'tool') { S.tool = arg; return; }
        if (part[0] === 'undo') { walls[Number(arg)].placed.pop(); walls[Number(arg)].crown = []; walls[Number(arg)].tape = []; return; }
        if (part[0] === 'col') {
          const w = walls[Number(arg)], v = Number(part[2]), data = st.walls[Number(arg)].v;
          if (S.tool === 'dot') { if (w.placed.length < data.length) w.placed.push(v); return; }
          const list = w[S.tool === 'crown' ? 'crown' : 'tape'], at = list.indexOf(v);
          if (at >= 0) list.splice(at, 1); else list.push(v);
          return;
        }
        if (id !== 'run') return;
        if (walls.some((w, i) => w.placed.length < st.walls[i].v.length)) { say(S, 'fb.emptyWall', 'warn'); return; }
        let code = null, vars = {};
        walls.forEach((w, i) => {
          const data = st.walls[i].v, bad = [0, 1, 2, 3, 4, 5].find((v) => count(w.placed, v) !== count(data, v));
          const found = bad !== undefined ? [st.code.build, { c: bad, x: count(data, bad), y: count(w.placed, bad) }]
            : st.ask === 'mode' && !same(w.crown, modes(data)) ? [st.code.mode, {}]
              : st.ask === 'range' && !same(w.tape, [min(data), max(data)]) ? [st.code.range, {}] : null;
          if (found && !code) [code, vars] = found;
        });
        judge(S, 'wall', code, walls.map((w) => w.placed.join('')).join(' '));
        S.made.fault = code; S.made.vars = vars;
        if (hasPick(S)) { if (code) { S.task.failed = true; S.taskWrong = true; } return next(S, 'fb.hung'); }
        return finish(S, code, `fb.${st.ask}`, st.ask === 'mode' ? { m: modes(st.walls[0].v).join(' ve ') } : { a: min(st.walls[0].v), b: max(st.walls[0].v), r: range(st.walls[0].v) });
      }
      if (st.k === 'stem') {
        const sets = S.made.stems;
        if (part[0] === 'stem') { const w = sets[Number(arg)], data = st.sets[Number(arg)].v; if (w.hung.length < data.length) w.hung.push(Number(part[2])); return; }
        if (part[0] === 'undo') { const w = sets[Number(arg)]; w.hung.pop(); w.marks = []; return; }
        if (part[0] === 'mark') { const w = sets[Number(arg)], i = Number(part[2]); w.marks = w.marks.includes(i) ? w.marks.filter((x) => x !== i) : [...w.marks, i]; return; }
        if (id !== 'run') return;
        if (sets.some((w, i) => w.hung.length < st.sets[i].v.length)) { say(S, 'fb.emptyWall', 'warn'); return; }
        let code = null, vars = {};
        sets.forEach((w, i) => {
          const data = st.sets[i].v;
          const bad = w.hung.findIndex((s, k) => s !== Math.floor(data[k] / 10));
          const marked = w.marks.map((k) => w.hung[k] * 10 + (data[k] % 10));
          const found = bad >= 0 ? ['E_STEM', { v: data[bad], s: Math.floor(data[bad] / 10) }]
            : !marksRight(st.ask, data, marked) ? [st.ask === 'median' ? 'E_MEDIAN' : st.ask === 'mode' ? 'E_STEM_MODE' : 'E_STEM_RANGE', { n: data.length }] : null;
          if (found && !code) [code, vars] = found;
        });
        judge(S, 'stem', code, sets.map((w) => w.hung.join('')).join(' '));
        S.made.fault = code; S.made.vars = vars;
        if (hasPick(S)) { if (code) { S.task.failed = true; S.taskWrong = true; } return next(S, 'fb.hung'); }
        const v = st.sets[0].v;
        return finish(S, code, `fb.stem.${st.ask}`, { m: fmt(median(v)), t: modes(v).join(' ve '), a: min(v), b: max(v), r: range(v) });
      }
      if (st.k === 'beam') {
        if (part[0] === 'at') { S.pivot = Number(arg) / 2; return; }
        if (id !== 'run') return;
        if (S.pivot === null) { say(S, 'fb.emptyBeam', 'warn'); return; }
        const want = st.mode === 'add' ? st.answer : st.target;
        const code = Math.abs(S.pivot - want) < 1e-9 ? null : st.mode === 'add' ? 'E_ADD_POINT' : 'E_BALANCE';
        const values = st.mode === 'add' ? [...st.values, S.pivot] : st.values, at = st.mode === 'add' ? st.target : S.pivot;
        const left = sum(values.filter((v) => v < at).map((v) => at - v)), right = sum(values.filter((v) => v > at).map((v) => v - at));
        S.tip = Math.sign(right - left);
        if (st.p) S.made.pivots[st.p] = S.pivot;
        judge(S, 'beam', code, S.pivot);
        const vars = { l: fmt(left), r: fmt(right), m: fmt(st.target) };
        if (hasPick(S)) { if (code) { S.made.fault = code; S.made.vars = vars; S.task.failed = true; S.taskWrong = true; } return next(S, 'fb.hung'); }
        return finish(S, code, 'fb.balanced', vars);
      }
      if (st.k === 'who') {
        if (part[0] !== 'line' || !candidates(S).includes(arg)) return;
        const ok = arg === st.best, code = S.made.fault || (ok ? null : st.code);
        judge(S, 'who', ok ? null : st.code, arg);
        if (S.task.them === undefined) return finish(S, code, 'fb.picked', { ...S.made.vars, name: nameOf(arg) });
        // maç: sepet şansı gerçek veriden gelir; yanlış kayıt ya da seçimde savunmacı dibe gelir
        S.chosen = arg; S.team = [arg]; S.guard = !!code;
        if (code) { S.task.failed = true; S.taskWrong = true; S.made.verdict = code; }
        return next(S, code ? 'fb.guarded' : 'fb.guardBack', { name: nameOf(arg) });
      }
    }
    /** Maç atışları bitti: karar sağlamsa sonuç, değilse neden yanlış olduğu. */
    function afterPlay(S, endKey, vars) {
      return next(S, S.made.verdict ? `why.${S.made.verdict}` : endKey, { ...vars, ...S.made.vars });
    }
    /** Seçim adımında sahaya sürüklenebilecek oyuncular. Plan maçında yalnız defterde kaydı olanlar. */
    function candidates(S) {
      const st = current(S);
      if (!S.made.data) return st.p;
      const rows = S.made.data.map((r) => r.p);
      return rows.length ? rows : st.p;
    }

    function actions(S, add) {
      const st = current(S);
      if (st.k === 'hall') return hall.actions(S, add);
      if (st.k === 'court') {
        for (const p of IDS) add(`sel-${p}`);
        if (S.sel) { for (const s of SPOTS) if (S.plan[S.sel]?.spot !== s) add(`spot-${s}`); if (S.plan[S.sel]) add('spot-bench'); }
        for (const p of Object.keys(S.plan)) add(`balls-${p}`);
        if (st.level6) for (const n of NOTES) if (S.note !== n) add(`note-${n}`);
        add('run');
      } else if (st.k === 'watch') { for (const z of SPOTS) add(`rec-${z}`); }
      else if (st.k === 'guard') { for (const z of SPOTS) add(`zone-${z}`); add('spread'); add('run'); }
      else if (st.k === 'wall') {
        for (const tool of ['dot', st.ask === 'mode' ? 'crown' : st.ask === 'range' ? 'tape' : null]) if (tool && S.tool !== tool) add(`tool-${tool}`);
        S.made.walls.forEach((w, i) => {
          if (S.tool !== 'dot' || w.placed.length < st.walls[i].v.length) for (let v = 0; v <= 5; v++) add(`col-${i}-${v}`);
          if (w.placed.length) add(`undo-${i}`);
        });
        add('run');
      } else if (st.k === 'stem') {
        S.made.stems.forEach((w, i) => {
          if (w.hung.length < st.sets[i].v.length) for (const s of STEMS) add(`stem-${i}-${s}`);
          else w.hung.forEach((_, k) => add(`mark-${i}-${k}`));
          if (w.hung.length) add(`undo-${i}`);
        });
        add('run');
      } else if (st.k === 'beam') {
        const top = st.mode === 'add' ? 10 : 10;
        for (let h = 0; h <= top * 2; h += st.mode === 'add' ? 2 : 1) add(`at-${h}`);
        add('run');
      } else if (st.k === 'who') for (const p of candidates(S)) add(`line-${p}`);
    }

    /** Doğru oynayan bir çocuğun sıradaki hamlesi (kendi kurduğu veriye bakmadan, görevin istediğine göre). */
    function good(S) {
      const st = current(S);
      if (st.k === 'hall') return hall.good(S);
      if (st.k === 'court') {
        const need = st.need, extra = Object.keys(S.plan).find((p) => !need.who.includes(p));
        if (extra) return S.sel === extra ? 'spot-bench' : `sel-${extra}`;
        const move = need.who.find((p) => S.plan[p]?.spot !== need.spot);
        if (move) return S.sel === move ? `spot-${need.spot}` : `sel-${move}`;
        const top = max(need.who.map((p) => S.plan[p].balls));
        const low = need.who.find((p) => S.plan[p].balls < need.balls || S.plan[p].balls !== Math.max(need.balls, top));
        if (low) return `balls-${low}`;
        return st.level6 && S.note !== 'every' ? 'note-every' : 'run';
      }
      if (st.k === 'watch') { const owed = st.seq.slice(); for (const z of S.rec) { const i = owed.indexOf(z); if (i >= 0) owed.splice(i, 1); } return `rec-${owed[0] || st.seq[S.at]}`; }
      if (st.k === 'guard') {
        const top = topZones(st.seq);
        if (!top.length) return S.guards.length === 3 ? 'run' : 'spread';
        const extra = S.guards.find((z) => !top.includes(z)) || top.find((z) => !S.guards.includes(z));
        return extra ? `zone-${extra}` : 'run';
      }
      if (st.k === 'wall') {
        for (let i = 0; i < st.walls.length; i++) {
          const w = S.made.walls[i], data = st.walls[i].v;
          if (w.placed.some((v, k) => v !== data[k])) return `undo-${i}`;
          if (w.placed.length < data.length) return S.tool === 'dot' ? `col-${i}-${data[w.placed.length]}` : 'tool-dot';
          const want = st.ask === 'mode' ? modes(data) : st.ask === 'range' ? [...new Set([min(data), max(data)])] : [];
          const have = st.ask === 'mode' ? w.crown : w.tape;
          if (st.ask) {
            const target = st.ask === 'range' && min(data) === max(data) ? [min(data)] : want;
            const fix = have.find((v) => !target.includes(v)) ?? target.find((v) => !have.includes(v));
            const tool = st.ask === 'mode' ? 'crown' : 'tape';
            if (fix !== undefined) return S.tool === tool ? `col-${i}-${fix}` : `tool-${tool}`;
          }
        }
        return 'run';
      }
      if (st.k === 'stem') {
        for (let i = 0; i < st.sets.length; i++) {
          const w = S.made.stems[i], data = st.sets[i].v;
          if (w.hung.some((s, k) => s !== Math.floor(data[k] / 10))) return `undo-${i}`;
          if (w.hung.length < data.length) return `stem-${i}-${Math.floor(data[w.hung.length] / 10)}`;
          const pick = marksWanted(st.ask, data, w.marks);
          const fix = w.marks.find((k) => !pick.includes(k)) ?? pick.find((k) => !w.marks.includes(k));
          if (fix !== undefined) return `mark-${i}-${fix}`;
        }
        return 'run';
      }
      if (st.k === 'beam') { const want = st.mode === 'add' ? st.answer : st.target; return S.pivot === want ? 'run' : `at-${want * 2}`; }
      const can = candidates(S);
      return `line-${can.includes(st.best) ? st.best : can[0]}`;
    }
    return { planFault, hall, LEVELS, ERRORS, PLAN, tasks, KINDS, SPOTS, STEMS, NOTES, reset, apply, actions, good, afterPlay, candidates, median, modes, mean, range, topZones };
  };
})();
