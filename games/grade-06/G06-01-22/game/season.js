// Takım Menajeri — L05–L10 (araştırma sorusu, veri planı, sıklık defteri, nokta grafiği, kök-yaprak, denge noktası).
// Saf kurallar, DOM yok. rules.js bunu yardımcılarıyla çağırır. Metinler game/i18n/tr.json içindedir (s.*).
// Her görev her kuruluşta yeni veriyle gelir; yanlıştan sonra aynı görev yeni verilerle yeniden kurulur.
(() => {
  'use strict';
  window.TM_SEASON = (H) => {
    const { int, shuffle, pickOne, strip, sum, attempt, say, next, emit, resetStep, level, step, nameOf, IDS, fmt } = H;
    const LEVELS = [
      { n: 5, phase: 'model', count: 7 }, { n: 6, phase: 'guided', count: 7 }, { n: 7, phase: 'guided', count: 7 },
      { n: 8, phase: 'guided', count: 7 }, { n: 9, phase: 'guided', count: 7 }, { n: 10, phase: 'independent', count: 7 },
    ];
    const ERRORS = {
      E_ONE_ANSWER: 5, E_OFF_TOPIC: 5, E_GROUP: 5, E_SOURCE: 5, E_ASK_PICK: 5,
      E_PLAN_WHO: 6, E_PLAN_COUNT: 6, E_PLAN_SAME: 6, E_PLAN_NOTE: 6, E_PLAN_PICK: 6,
      E_CLASS: 7, E_FREQ: 7, E_MOST: 7, E_TYPE_PICK: 7,
      E_DOT: 8, E_DOT_READ: 8, E_DOT_TOTAL: 8, E_DOT_PICK: 8,
      E_STEM: 9, E_KEY: 9, E_STEM_READ: 9, E_STEM_PICK: 9,
      E_BALANCE: 10, E_ADD_POINT: 10, E_DISTANCE: 10, E_BALANCE_PICK: 10,
    };

    const many = (S, n, f) => Array.from({ length: n }, f);
    const count = (list, v) => list.filter((x) => x === v).length;
    /** n değer; en sık değer tektir (tepe değer sorulabilsin). */
    function oneMode(S, n, lo, hi) {
      for (;;) {
        const v = many(S, n, () => int(S, lo, hi));
        const counts = v.map((x) => count(v, x)), top = Math.max(...counts);
        if (top >= 2 && new Set(v.filter((x) => count(v, x) === top)).size === 1) return v;
      }
    }
    const modeOf = (v) => v.reduce((m, x) => (count(v, x) > count(v, m) ? x : m), v[0]);
    const opts = (S, list) => shuffle(S, list).map((o, i) => ({ ...o, id: i }));
    const O = (key, vars, code) => ({ text: { key, vars: vars || {} }, ok: !code, code: code || null });
    const slot = (S, id, ok, bad) => ({ id, ok, opts: shuffle(S, [ok, ...bad.map((b) => b[0])]), codes: Object.fromEntries(bad) });
    const shots = (S, n, h) => strip(S, h, n);
    const task = (kind, steps, extra = {}) => ({ kind, rows: [], steps, ...extra });
    const match = (kind, rows, steps, them) => ({ kind, rows, steps: [...steps, { k: 'play', n: 2 }], us: 0, them, team: 1 });

    // ---------------- L05 · Menajerin sorusu
    /** Soru cümlelerini ayır: cevabı tek olan / veri toplanıp değişkenlik beklenen. */
    function qSort(S, kind, pool) {
      const items = [...shuffle(S, pool.stat).slice(0, 3).map((q) => ({ q, bin: 'stat' })), ...shuffle(S, pool.one).slice(0, 3).map((q) => ({ q, bin: 'one' }))];
      return task(kind, [{ k: 'sort', view: 'q', bins: ['stat', 'one'], items: shuffle(S, items), code: 'E_ONE_ANSWER' }]);
    }
    function qBuild(S, kind) {
      return task(kind, [{ k: 'slots', slots: [
        slot(S, 'who', `${kind}.who`, [[`${kind}.who.x`, 'E_GROUP'], [`${kind}.who.y`, 'E_GROUP']]),
        slot(S, 'what', `${kind}.what`, [[`${kind}.what.x`, 'E_OFF_TOPIC'], [`${kind}.what.y`, 'E_OFF_TOPIC']]),
        slot(S, 'ask', `${kind}.ask`, [[`${kind}.ask.x`, 'E_ONE_ANSWER'], [`${kind}.ask.y`, 'E_ONE_ANSWER']]),
      ] }]);
    }
    const tasks = {
      qSortTeam: (S) => qSort(S, 'qSortTeam', { stat: ['s1', 's2', 's3', 's4'], one: ['o1', 'o2', 'o3', 'o4'] }),
      qLine: (S) => qBuild(S, 'qLine'),
      qWarm: (S) => qBuild(S, 'qWarm'),
      qType: (S) => qBuild(S, 'qType'),
      qSource: (S) => {
        const sc = pickOne(S, ['a', 'b', 'c']);
        return task('qSource', [{ k: 'opt', q: { key: `s.qSource.${sc}.q` }, opts: opts(S, [
          O(`s.qSource.${sc}.ok`), O(`s.qSource.${sc}.x`, {}, 'E_SOURCE'), O(`s.qSource.${sc}.y`, {}, 'E_SOURCE'),
        ]) }]);
      },
      qSortSchool: (S) => qSort(S, 'qSortSchool', { stat: ['s5', 's6', 's7', 's8'], one: ['o5', 'o6', 'o7', 'o8'] }),
      qMatch: (S) => {
        const [a, b] = shuffle(S, IDS), n = 10, ha = int(S, 6, 9), hb = int(S, 2, ha - 3);
        const rows = [{ p: a, shots: shots(S, n, ha) }, { p: b, shots: shots(S, n, hb) }];
        return match('qMatch', shuffle(S, rows), [
          { k: 'opt', q: { key: 's.qMatch.q' }, opts: opts(S, [O('s.qMatch.ok'), O('s.qMatch.x', {}, 'E_ONE_ANSWER'), O('s.qMatch.y', {}, 'E_OFF_TOPIC')]) },
          { k: 'who', p: shuffle(S, [a, b]), best: a, code: 'E_ASK_PICK', show: 'books' },
        ], 2);
      },

      // ---------------- L06 · Veri planı
      planFree: (S) => planSlots(S, 'planFree'),
      planWater: (S) => planSlots(S, 'planWater'),
      planVote: (S) => planSlots(S, 'planVote'),
      flawPlace: (S) => flaw(S, 'flawPlace', 'E_PLAN_SAME'),
      flawCount: (S) => flaw(S, 'flawCount', 'E_PLAN_COUNT'),
      flawNote: (S) => flaw(S, 'flawNote', 'E_PLAN_NOTE'),
      planMatch: (S) => {
        const [a, b] = shuffle(S, IDS), ha = int(S, 7, 9), hb = int(S, 3, ha - 3);
        const rows = [{ p: a, shots: shots(S, 10, ha) }, { p: b, shots: shots(S, 10, hb) }];
        const v = { a: nameOf(a), b: nameOf(b) };
        return match('planMatch', shuffle(S, rows), [
          { k: 'opt', q: { key: 's.planMatch.q' }, opts: opts(S, [O('s.planMatch.ok', v), O('s.planMatch.x', v, 'E_PLAN_SAME'), O('s.planMatch.y', v, 'E_PLAN_COUNT')]) },
          { k: 'who', p: shuffle(S, [a, b]), best: a, code: 'E_PLAN_PICK', show: 'books' },
        ], 2);
      },

      // ---------------- L07 · Atış türü defteri (kategorik veri)
      typeTally: (S) => tally(S, 'typeTally', 'court', ['near', 'line', 'far'], 9, 'most'),
      typeLess: (S) => tally(S, 'typeLess', 'court', ['near', 'line', 'far'], 9, 'diff'),
      voteSnack: (S) => tally(S, 'voteSnack', 'vote', ['ayran', 'su', 'meyve'], 9, 'most'),
      voteDrill: (S) => tally(S, 'voteDrill', 'vote', ['pas', 'dribling', 'sut'], 9, 'count'),
      typeRate: (S) => {
        const rows = shuffle(S, [[10, 8], [8, 4], [12, 3]]), types = shuffle(S, ['near', 'line', 'far']);
        const table = types.map((c, i) => ({ c, n: rows[i][0], h: rows[i][1] }));
        const best = table.reduce((m, r) => (r.h / r.n > m.h / m.n ? r : m)).c;
        return task('typeRate', [{ k: 'opt', q: { key: 's.typeRate.q' }, show: { type: 'rates', table },
          opts: opts(S, types.map((c) => O(`s.cat.${c}`, {}, c === best ? null : 'E_TYPE_PICK'))) }]);
      },
      typeTable: (S) => {
        const types = ['near', 'line', 'far'], n = [int(S, 9, 14), int(S, 5, 8), int(S, 2, 4)];
        const order = shuffle(S, types), table = types.map((c) => ({ c, n: n[order.indexOf(c)] }));
        const total = sum(n);
        return task('typeTable', [
          { k: 'num', q: { key: 's.typeTable.q1' }, ans: total, code: 'E_FREQ', show: { type: 'freq', table } },
          { k: 'num', q: { key: 's.typeTable.q2' }, ans: Math.max(...n) - Math.min(...n), code: 'E_FREQ', show: { type: 'freq', table } },
        ]);
      },
      typeMatch: (S) => {
        const p = pickOne(S, IDS), types = shuffle(S, ['near', 'line', 'far']);
        // pota altı kapalı: kalan iki tür içinde oranı yüksek olan, en çok isabeti olan değildir
        const set = pickOne(S, [[[5, 4], [20, 11]], [[10, 8], [20, 13]], [[4, 3], [16, 8]]]);
        const open = types.filter((c) => c !== 'near');
        const table = [{ c: 'near', n: 10, h: 9 }, { c: open[0], n: set[0][0], h: set[0][1] }, { c: open[1], n: set[1][0], h: set[1][1] }];
        const rows = [{ p, shots: shots(S, set[0][0], set[0][1]) }];
        return match('typeMatch', rows, [
          { k: 'opt', q: { key: 's.typeMatch.q', vars: { name: nameOf(p) } }, show: { type: 'rates', table: shuffle(S, table) },
            opts: opts(S, [O(`s.cat.${open[0]}`), O(`s.cat.${open[1]}`, {}, 'E_TYPE_PICK'), O('s.cat.near', {}, 'E_TYPE_PICK')]), pick: p },
        ], 2);
      },

      // ---------------- L08 · Nokta duvarı
      dotMode: (S) => dots(S, 'dotMode', oneMode(S, 9, 0, 5), 'mode'),
      dotAtLeast: (S) => dots(S, 'dotAtLeast', oneMode(S, 9, 1, 5), 'atleast'),
      dotBooks: (S) => dots(S, 'dotBooks', oneMode(S, 8, 0, 4), 'atmost'),
      dotTotal: (S) => {
        const v = many(S, int(S, 11, 15), () => int(S, 0, 5));
        return task('dotTotal', [
          { k: 'num', q: { key: 's.dotTotal.q1' }, ans: v.length, code: 'E_DOT_TOTAL', show: { type: 'dots', walls: [{ v }] } },
          { k: 'num', q: { key: 's.dotTotal.q2' }, ans: Math.max(...v) - Math.min(...v), code: 'E_DOT_READ', show: { type: 'dots', walls: [{ v }] } },
        ]);
      },
      dotWrong: (S) => {
        const v = many(S, 10, () => int(S, 1, 4)), shown = v.slice(), i = int(S, 0, v.length - 1);
        const to = pickOne(S, [1, 2, 3, 4].filter((x) => x !== v[i])); shown[i] = to;
        return task('dotWrong', [{ k: 'opt', q: { key: 's.dotWrong.q' }, show: { type: 'dots', walls: [{ v: shown }], list: v },
          opts: opts(S, [to, ...shuffle(S, [0, 1, 2, 3, 4, 5].filter((x) => x !== to && x !== v[i])).slice(0, 2)].map((c) => O('s.column', { c }, c === to ? null : 'E_DOT'))) }]);
      },
      dotSteady: (S) => dotPair(S, 'dotSteady', false),
      dotMatch: (S) => dotPair(S, 'dotMatch', true),

      // ---------------- L09 · Kök-yaprak panosu
      stemHang: (S) => stemTask(S, 'stemHang', 'high'),
      stemKey: (S) => stemTask(S, 'stemKey', 'key'),
      stemThirty: (S) => stemTask(S, 'stemThirty', 'count'),
      stemLow: (S) => {
        const v = scores(S, 12);
        return task('stemLow', [
          { k: 'num', q: { key: 's.stemLow.q1' }, ans: Math.min(...v), code: 'E_STEM_READ', show: { type: 'stem', plots: [{ v }] } },
          { k: 'num', q: { key: 's.stemLow.q2' }, ans: Math.max(...v) - Math.min(...v), code: 'E_STEM_READ', show: { type: 'stem', plots: [{ v }] } },
        ]);
      },
      stemWrong: (S) => {
        const v = scores(S, 10), i = int(S, 0, v.length - 1), stem = Math.floor(v[i] / 10);
        const wrong = stem * 10 + pickOne(S, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !v.includes(stem * 10 + d)));
        const shown = v.slice(); shown[i] = wrong;
        const others = shuffle(S, shown.filter((x) => x !== wrong && v.includes(x))).slice(0, 2);
        return task('stemWrong', [{ k: 'opt', q: { key: 's.stemWrong.q' }, show: { type: 'stem', plots: [{ v: shown }], list: v },
          opts: opts(S, [wrong, ...others].map((x) => O('s.leaf', { s: Math.floor(x / 10), l: x % 10 }, x === wrong ? null : 'E_STEM'))) }]);
      },
      stemCompare: (S) => stemPair(S, 'stemCompare', false),
      stemMatch: (S) => stemPair(S, 'stemMatch', true),

      // ---------------- L10 · Denge tahtası
      balWhole: (S) => balance(S, 'balWhole', pickOne(S, [[1, 2, 2, 5, 5], [0, 2, 2, 4], [2, 4, 4, 5, 5], [0, 0, 1, 3], [1, 3, 4, 4]])),
      balHalf: (S) => balance(S, 'balHalf', pickOne(S, [[0, 2, 3, 5], [1, 1, 3, 5], [2, 3, 4, 5], [0, 1, 1, 4], [1, 4, 4, 5], [0, 0, 1, 5]])),
      balSkew: (S) => balance(S, 'balSkew', pickOne(S, [[1, 1, 1, 1, 1, 5, 5, 5, 5, 5], [0, 0, 0, 5, 5], [1, 4, 4, 4, 5, 5, 5, 4], [0, 0, 0, 0, 5]])),
      balAdd: (S) => {
        const set = pickOne(S, [{ v: [1, 2, 3], t: 2.5 }, { v: [2, 2, 5], t: 3 }, { v: [4, 4, 4], t: 3.5 }, { v: [0, 3, 3], t: 2.5 }, { v: [1, 1, 4], t: 2.5 }, { v: [5, 3, 4], t: 3.5 }]);
        return task('balAdd', [{ k: 'balance', mode: 'add', values: shuffle(S, set.v), target: set.t }]);
      },
      balDistance: (S) => {
        const set = pickOne(S, [[0, 1, 4, 7], [1, 2, 3, 10], [0, 5, 6, 9], [2, 2, 3, 9], [0, 2, 8, 10]]), m = sum(set) / set.length;
        const left = sum(set.filter((x) => x < m).map((x) => m - x));
        return task('balDistance', [{ k: 'num', q: { key: 's.balDistance.q', vars: { m: fmt(m) } }, ans: left, code: 'E_DISTANCE', show: { type: 'beam', values: set, pivot: m } }]);
      },
      balTwo: (S) => balPair(S, 'balTwo', false),
      balMatch: (S) => balPair(S, 'balMatch', true),
    };
    function planSlots(S, kind) {
      return task(kind, [{ k: 'slots', slots: [
        slot(S, 'group', `${kind}.group`, [[`${kind}.group.x`, 'E_PLAN_WHO'], [`${kind}.group.y`, 'E_PLAN_WHO']]),
        slot(S, 'times', `${kind}.times`, [[`${kind}.times.x`, 'E_PLAN_COUNT'], [`${kind}.times.y`, 'E_PLAN_COUNT']]),
        slot(S, 'same', `${kind}.same`, [[`${kind}.same.x`, 'E_PLAN_SAME'], [`${kind}.same.y`, 'E_PLAN_SAME']]),
        slot(S, 'note', `${kind}.note`, [[`${kind}.note.x`, 'E_PLAN_NOTE'], [`${kind}.note.y`, 'E_PLAN_NOTE']]),
      ] }]);
    }
    /** Planın dört satırından adil olmayanı bul. Hatalı satırın yeri ve öteki satırların içeriği her seferinde değişir. */
    function flaw(S, kind, code) {
      const bad = pickOne(S, ['a', 'b', 'c']), [p, q] = shuffle(S, IDS), v = { p: nameOf(p), q: nameOf(q), n: pickOne(S, [10, 12, 15]), k: int(S, 2, 4) };
      const good = shuffle(S, ['g1', 'g2', 'g3', 'g4']).slice(0, 3);
      return task(kind, [{ k: 'opt', q: { key: `s.${kind}.q` }, opts: opts(S, [O(`s.${kind}.${bad}`, v), ...good.map((g) => O(`s.fair.${g}`, v, code))]) }]);
    }
    /** Kategorik veri: her kaydı sütununa yerleştir, sonra sıklık defterini oku. */
    function tally(S, kind, view, cats, n, ask) {
      let list;
      do { list = many(S, n, () => pickOne(S, cats)); } while (new Set(list.map((c) => count(list, c))).size < 3 || cats.some((c) => !count(list, c)));
      const items = list.map((bin) => ({ bin, x: int(S, 0, 8), y: int(S, 0, 4), made: int(S, 0, 1) }));
      const sorted = cats.slice().sort((a, b) => count(list, b) - count(list, a));
      const table = { type: 'freq', table: cats.map((c) => ({ c, n: count(list, c) })), hidden: true };
      const q = ask === 'diff' ? { k: 'num', q: { key: `s.${kind}.q`, vars: { a: `s.cat.${sorted[0]}`, b: `s.cat.${sorted[2]}` } }, ans: count(list, sorted[0]) - count(list, sorted[2]), code: 'E_FREQ', show: table }
        : ask === 'count' ? { k: 'num', q: { key: `s.${kind}.q`, vars: { a: `s.cat.${sorted[1]}` } }, ans: count(list, sorted[1]), code: 'E_FREQ', show: table }
          : { k: 'opt', q: { key: `s.${kind}.q` }, show: table, opts: opts(S, cats.map((c) => O(`s.cat.${c}`, {}, c === sorted[0] ? null : 'E_MOST'))) };
      return task(kind, [{ k: 'sort', view, bins: cats, items, code: 'E_CLASS' }, q]);
    }
    /** Seri sonuçlarını nokta grafiğine yerleştir, sonra grafiği oku. */
    function dots(S, kind, v, ask) {
      const show = { type: 'dots', walls: [{ v }] };
      const q = ask === 'mode' ? { k: 'num', q: { key: `s.${kind}.q` }, ans: modeOf(v), traps: { [count(v, modeOf(v))]: 'E_DOT_READ' }, code: 'E_DOT_READ', show }
        : ask === 'atleast' ? { k: 'num', q: { key: `s.${kind}.q` }, ans: v.filter((x) => x >= 3).length, code: 'E_DOT_READ', show }
          : { k: 'num', q: { key: `s.${kind}.q` }, ans: v.filter((x) => x <= 1).length, code: 'E_DOT_READ', show };
      return task(kind, [{ k: 'sort', view: 'dots', bins: [0, 1, 2, 3, 4, 5].map(String), items: v.map((x) => ({ bin: String(x), v: x })), code: 'E_DOT' }, q]);
    }
    /** İki grafik: “en az 3 sepet” daha sık kimde? Sık olanın ortalaması ya da en büyük serisi daha yüksek olmayabilir. */
    function dotPair(S, kind, isMatch) {
      const set = pickOne(S, [{ a: [3, 3, 3, 3, 4, 2, 3, 2], b: [5, 5, 5, 1, 1, 2, 2, 3] }, { a: [3, 4, 3, 3, 2, 3, 4, 2], b: [5, 5, 4, 0, 2, 2, 2, 5] }, { a: [3, 3, 4, 3, 1, 3, 3, 2], b: [5, 5, 5, 2, 2, 1, 2, 4] }]);
      const [a, b] = shuffle(S, IDS), order = shuffle(S, [a, b]);
      const va = shuffle(S, set.a).slice(0, 7), vb = shuffle(S, set.b).slice(0, 7), power = (v) => v.filter((x) => x >= 3).length / v.length;
      const rows = [{ p: a, series: va, power: power(va) }, { p: b, series: vb, power: power(vb) }];
      const walls = order.map((p) => ({ p, v: p === a ? va : vb }));
      const steps = [{ k: 'num', q: { key: 's.dotCount.q', vars: { name: nameOf(b) } }, ans: vb.filter((x) => x >= 3).length, code: 'E_DOT_READ', show: { type: 'dots', walls } },
        { k: 'who', p: order, best: a, code: 'E_DOT_PICK', show: { type: 'dots', walls } }];
      return isMatch ? match(kind, rows, steps, 2) : { ...task(kind, steps), rows };
    }
    function scores(S, n) {
      for (;;) { const v = shuffle(S, many(S, 30, (_, i) => 12 + i)).slice(0, n); if (new Set(v.map((x) => Math.floor(x / 10))).size === 3) return v; }
    }
    function stemTask(S, kind, ask) {
      const v = scores(S, 9), show = { type: 'stem', plots: [{ v }] };
      let q;
      if (ask === 'high') q = { k: 'num', q: { key: `s.${kind}.q` }, ans: Math.max(...v), code: 'E_STEM_READ', traps: { [Math.max(...v) % 10]: 'E_KEY' }, show };
      else if (ask === 'count') q = { k: 'num', q: { key: `s.${kind}.q` }, ans: v.filter((x) => x >= 30).length, code: 'E_STEM_READ', show };
      else {
        const x = pickOne(S, v.filter((y) => y % 10 && y % 10 !== Math.floor(y / 10))), s = Math.floor(x / 10), l = x % 10;
        q = { k: 'opt', q: { key: `s.${kind}.q`, vars: { s, l } }, show, opts: opts(S, [
          O('s.stemKey.n', { v: x }), O('s.stemKey.n', { v: l * 10 + s }, 'E_KEY'), O('s.stemKey.n', { v: s + l }, 'E_KEY')]) };
      }
      return task(kind, [{ k: 'sort', view: 'stem', bins: ['1', '2', '3', '4'], items: v.map((x) => ({ bin: String(Math.floor(x / 10)), v: x })), code: 'E_STEM' }, q]);
    }
    /** İki oyuncunun antrenman sayıları: barajı daha sık geçen seçilir; en yüksek tek sayı ötekinde. */
    function stemPair(S, kind, isMatch) {
      const bar = 30, [a, b] = shuffle(S, IDS), order = shuffle(S, [a, b]);
      const low = (n) => shuffle(S, many(S, 17, (_, i) => 13 + i)).slice(0, n), high = (n, lo, hi) => shuffle(S, many(S, hi - lo + 1, (_, i) => lo + i)).slice(0, n);
      const na = int(S, 5, 6), nb = int(S, 2, 3);
      const va = shuffle(S, [...high(na, 30, 36), ...low(8 - na)]), vb = shuffle(S, [...high(nb - 1, 30, 36), ...high(1, 41, 48), ...low(8 - nb)]);
      const rows = [{ p: a, shots: [], power: na / 8 }, { p: b, shots: [], power: nb / 8 }];
      const plots = order.map((p) => ({ p, v: p === a ? va : vb }));
      const steps = [{ k: 'num', q: { key: 's.stemCount.q', vars: { name: nameOf(a), bar } }, ans: na, code: 'E_STEM_READ', show: { type: 'stem', plots } },
        { k: 'who', p: order, best: a, code: 'E_STEM_PICK', show: { type: 'stem', plots } }];
      return isMatch ? match(kind, rows, steps, 2) : { ...task(kind, steps), rows };
    }
    function balance(S, kind, values) {
      return task(kind, [{ k: 'balance', mode: 'pivot', values: shuffle(S, values), target: sum(values) / values.length }]);
    }
    /** İki oyuncunun seri sayıları farklı: her birinin denge noktasını bul, sonra seç. */
    function balPair(S, kind, isMatch) {
      const set = pickOne(S, [{ a: [3, 4, 3, 4], b: [5, 1, 5, 1, 3, 3] }, { a: [4, 5, 3], b: [3, 3, 2, 4, 3, 3] }, { a: [2, 3, 4, 5], b: [5, 0, 4, 1, 5, 3] }, { a: [5, 4, 3], b: [2, 3, 3, 4, 2, 4] }, { a: [3, 4, 3, 4], b: [4, 0, 4, 0] }, { a: [4, 2, 3], b: [3, 3, 1, 3] }, { a: [3, 4, 3, 4], b: [5, 1, 5, 0, 4, 0] }]);
      const [a, b] = shuffle(S, IDS), order = shuffle(S, [a, b]);
      const rows = [{ p: a, series: shuffle(S, set.a) }, { p: b, series: shuffle(S, set.b) }];
      const values = (p) => rows.find((r) => r.p === p).series;
      const steps = [...order.map((p) => ({ k: 'balance', mode: 'pivot', p, values: values(p), target: sum(values(p)) / values(p).length })),
        { k: 'who', p: order, best: a, code: 'E_BALANCE_PICK', show: { type: 'means', order } }];
      return isMatch ? match(kind, rows, steps, 2) : { ...task(kind, steps), rows };
    }

    const PLAN = {
      5: ['qSortTeam', 'qLine', 'qWarm', 'qSource', 'qType', 'qSortSchool', 'qMatch'],
      6: ['planFree', 'flawPlace', 'planWater', 'flawCount', 'planVote', 'flawNote', 'planMatch'],
      7: ['typeTally', 'voteSnack', 'typeLess', 'voteDrill', 'typeTable', 'typeRate', 'typeMatch'],
      8: ['dotMode', 'dotAtLeast', 'dotTotal', 'dotBooks', 'dotWrong', 'dotSteady', 'dotMatch'],
      9: ['stemHang', 'stemKey', 'stemLow', 'stemThirty', 'stemWrong', 'stemCompare', 'stemMatch'],
      10: ['balWhole', 'balHalf', 'balSkew', 'balAdd', 'balDistance', 'balTwo', 'balMatch'],
    };
    const KINDS = new Set(['sort', 'slots', 'opt', 'num', 'balance', 'who']);

    /** Adım başı durum. */
    function reset(S, st) {
      S.at = 0; S.pick = {}; S.pivot = st.mode === 'add' ? null : st.k === 'balance' ? int(S, 0, 1) * (Math.max(...st.values)) : null;
      if (st.k === 'num') S.focus = 'num';
    }
    /** Yanlıştan sonra: aynı görev yeni verilerle, aynı adımdan; önceki adımlar hazır. */
    function redo(S, key, vars) {
      S.taskWrong = true;
      // yalnız sırası değişmiş aynı sayılar yeni veri sayılmaz
      const data = (t) => JSON.stringify(t, (k, v) => (k === 'values' ? [...v].sort() : v));
      const si = S.si, name = S.task.kind, old = data(S.task);
      let fresh;
      for (let i = 0; i < 30; i++) { fresh = tasks[name](S); if (data(fresh) !== old) break; }
      S.variant += 1; S.task = fresh; S.match = null; S.si = si; S.guard = false;
      resetStep(S);
      S.fresh = (S.fresh || 0) + 1;
      say(S, key, 'warn', { ...vars, again: 1 });
    }
    const balanceAt = (st, S) => (st.mode === 'add' ? (S.pivot === null ? null : (sum(st.values) + S.pivot) / (st.values.length + 1)) : S.pivot);
    const sides = (values, p) => [sum(values.filter((v) => v < p).map((v) => p - v)), sum(values.filter((v) => v > p).map((v) => v - p))];

    function apply(S, id) {
      const st = step(S), arg = id.slice(id.indexOf('-') + 1);
      if (st.k === 'sort') {
        const item = st.items[S.at], ok = arg === item.bin;
        attempt(S, `sort-${S.at}`, ok, st.code, arg);
        if (!ok) { say(S, `why.${st.code}.${st.view}`, 'warn', { v: item.v ?? '', s: Math.floor((item.v || 0) / 10) }); return; }
        S.at += 1;
        if (S.at < st.items.length) { say(S, 'fb.placed', 'ok', { left: st.items.length - S.at }); return; }
        return next(S, 'fb.sorted');
      }
      if (st.k === 'slots') {
        if (id.startsWith('set-')) { const [, s, i] = id.split('-'); S.pick[s] = st.slots.find((x) => x.id === s).opts[Number(i)]; return; }
        if (id !== 'check') return;
        if (st.slots.some((s) => !S.pick[s.id])) { say(S, 'fb.emptySlot', 'warn'); return; }
        const bad = st.slots.find((s) => S.pick[s.id] !== s.ok);
        attempt(S, 'slots', !bad, bad?.codes[S.pick[bad.id]], Object.values(S.pick).join(' '));
        if (!bad) return next(S, `fb.slots.${S.task.kind.startsWith('q') ? 'q' : 'plan'}`);
        const chip = S.pick[bad.id];
        delete S.pick[bad.id];
        bad.opts = shuffle(S, bad.opts);
        say(S, `why.${bad.codes[chip]}`, 'warn', { c: chip });
        return;
      }
      if (st.k === 'opt') {
        const o = st.opts.find((x) => String(x.id) === arg);
        if (!o) return;
        attempt(S, 'opt', o.ok, o.code, o.text.key);
        if (!o.ok) return redo(S, `why.${o.code}`);
        if (st.pick) { S.chosen = st.pick; S.team = [st.pick]; }
        return next(S, 'fb.right');
      }
      if (st.k === 'num') {
        if (id.startsWith('key-')) {
          const cur = S.values.num || '';
          S.values.num = arg === 'del' ? cur.slice(0, -1) : arg === 'comma' ? (cur && !cur.includes(',') ? `${cur},` : cur) : (cur + arg).slice(0, 4);
          return;
        }
        if (id !== 'check') return;
        const v = H.parse(S.values.num);
        if (Number.isNaN(v)) { say(S, 'fb.empty', 'warn'); return; }
        const code = v === st.ans ? null : st.traps?.[v] || st.code;
        attempt(S, 'num', !code, code, S.values.num);
        if (code) return redo(S, `why.${code}`);
        return next(S, 'fb.right');
      }
      if (st.k === 'balance') {
        if (id === 'move-l' || id === 'move-r') { const max = Math.max(5, ...st.values); S.pivot = Math.max(0, Math.min(max, S.pivot + (id === 'move-r' ? 0.5 : -0.5))); return; }
        if (id.startsWith('at-')) { S.pivot = Number(arg); return; }
        if (id !== 'check') return;
        if (S.pivot === null) { say(S, 'fb.emptySlot', 'warn'); return; }
        const got = balanceAt(st, S), ok = Math.abs(got - st.target) < 1e-9, code = st.mode === 'add' ? 'E_ADD_POINT' : 'E_BALANCE';
        attempt(S, 'balance', ok, code, S.pivot);
        if (!ok) {
          // açıklama denenen tahtayı anlatır; sonra yeni toplarla yeniden
          if (st.mode === 'add') { const [l, r] = sides([...st.values, S.pivot], st.target); return redo(S, 'why.E_ADD_POINT', { l: fmt(l), r: fmt(r), t: fmt(st.target) }); }
          const [l, r] = sides(st.values, S.pivot);
          return redo(S, l < r ? 'why.E_BALANCE.right' : 'why.E_BALANCE.left', { l: fmt(l), r: fmt(r) });
        }
        return next(S, 'fb.balanced', { m: fmt(st.target) });
      }
      if (st.k === 'who') {
        if (!st.p.includes(arg)) return;
        const ok = arg === st.best, match_ = S.task.them !== undefined;
        if (st.review) {
          if (!ok) { say(S, `why.${st.code}`, 'warn'); return; }
          return next(S, `fb.coach.${st.code}`);
        }
        attempt(S, 'who', ok, st.code, arg);
        if (!match_) { if (!ok) return redo(S, `why.${st.code}`); return next(S, 'fb.right'); }
        // maçta yanlış seçim sahada görünür: savunmacı dibe gelir
        S.chosen = arg; S.team = [arg]; S.guard = !ok;
        if (!ok) S.taskWrong = true;
        return next(S, ok ? 'fb.guardBack' : `why.${st.code}`);
      }
    }
    function actions(S, add) {
      const st = step(S);
      const keys = () => { for (let k = 0; k <= 9; k++) add(`key-${k}`); add('key-comma'); add('key-del'); add('check'); };
      if (st.k === 'sort') for (const b of st.bins) add(`bin-${b}`);
      else if (st.k === 'slots') { for (const s of st.slots) s.opts.forEach((o, i) => { if (S.pick[s.id] !== o) add(`set-${s.id}-${i}`); }); add('check'); }
      else if (st.k === 'opt') for (const o of st.opts) add(`opt-${o.id}`);
      else if (st.k === 'num') keys();
      else if (st.k === 'balance') {
        if (st.mode === 'add') { for (let v = 0; v <= 5; v++) add(`at-${v}`); } else { add('move-l'); add('move-r'); }
        add('check');
      } else if (st.k === 'who') for (const p of st.p) add(`line-${p}`);
    }
    function good(S) {
      const st = step(S);
      if (st.k === 'sort') return `bin-${st.items[S.at].bin}`;
      if (st.k === 'slots') { const s = st.slots.find((x) => S.pick[x.id] !== x.ok); return s ? `set-${s.id}-${s.opts.indexOf(s.ok)}` : 'check'; }
      if (st.k === 'opt') return `opt-${st.opts.find((o) => o.ok).id}`;
      if (st.k === 'num') {
        const want = fmt(st.ans), v = S.values.num || '';
        if (v === want) return 'check';
        return want.startsWith(v) ? (want[v.length] === ',' ? 'key-comma' : `key-${want[v.length]}`) : 'key-del';
      }
      if (st.k === 'balance') {
        if (st.mode === 'add') { const v = st.target * (st.values.length + 1) - sum(st.values); return S.pivot === v ? 'check' : `at-${v}`; }
        return S.pivot === st.target ? 'check' : S.pivot < st.target ? 'move-r' : 'move-l';
      }
      return `line-${st.best}`;
    }
    return { LEVELS, ERRORS, PLAN, tasks, KINDS, reset, apply, actions, good, balanceAt, sides, level, emit };
  };
})();
