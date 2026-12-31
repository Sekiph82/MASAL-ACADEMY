// Işık Dedektifi — 7-20. izlerin kuralları (DOM yok). Her iz ayrı bir iş ister; ortak motor rules.js'tedir.
// Vaka tarifi: variants (sit 'g' = yardımlı, 'a'/'b' = yardımsız değişen durum), init(v) → c,
// controls(v,c), scene(v,c) → {lamps,tiles,beams,items,hit}, judge(v,c,lit) → {parts}, goal(v,c) → hedef değerler, proof(v,c).
(() => {
  const O = window.ISIK_OPTICS;
  const along = (p, a, d) => [p[0] + O.vec(a).x * d, p[1] + O.vec(a).y * d];
  const lamp = (p, dir, extra = {}) => ({ x: p[0], y: p[1], dir: O.norm(dir), ...extra });
  const mirror = (id, H, angle, extra = {}) => ({ type: 'mirror', id, x: H[0], y: H[1], angle: O.norm(angle) % 180, ...extra });
  const target = (id, p, extra = {}) => ({ type: 'target', id, x: p[0], y: p[1], ...extra });
  const wall = (id, p) => ({ type: 'wall', id, x: p[0], y: p[1] });
  const pt = (p) => [p.x, p.y];
  const dirTo = (a, b) => O.angleOf(b[0] - a[0], b[1] - a[1]);
  const TOL = 6;
  const snap5 = (a) => O.norm(Math.round(a / 5) * 5);
  const near = (a, b) => a !== null && a !== undefined && O.diff(a, b) <= TOL;
  const COLS = 8, ROWS = 6;
  /** Noktadan çıkan ışının tahta kenarında bittiği yer. */
  function edge(p, a) {
    const d = O.vec(a);
    const t = Math.min(
      d.x > 1e-9 ? (COLS - 0.5 - p[0]) / d.x : d.x < -1e-9 ? (-0.5 - p[0]) / d.x : 1e9,
      d.y > 1e-9 ? (ROWS - 0.5 - p[1]) / d.y : d.y < -1e-9 ? (-0.5 - p[1]) / d.y : 1e9,
    );
    return along(p, a, t);
  }
  /** Bir yüzeye gelip yansıyan tek ışın: gelen uç → nokta → yansıyan uç. */
  const bounce = (H, inDir, theta, len = 2.2, out = 9) => {
    const o = O.reflect(inDir, theta);
    const end = along(H, o, out), e = edge(H, o);
    return [along(H, inDir + 180, len), H, Math.hypot(end[0] - H[0], end[1] - H[1]) < Math.hypot(e[0] - H[0], e[1] - H[1]) ? end : e];
  };
  // Büyüteçte açılar 5°'lik adımlarla okunur ve çizilir.
  const proofAt = (H, dir, theta, mat) => { const d = snap5(dir); return { H, normal: O.facingNormal(d, theta), i: O.incidence(d, theta), in: d, mat: mat || null }; };
  // Büyüteç, tahtada o an görülen aynayı gösterir; ayna ışığa paralel kaldıysa (yansıma yoksa) doğru açıyı.
  const drawnAngle = (dir, now, goal) => (O.incidence(dir, now) > 80 ? goal : now);
  // Pürüzlü yüzeyde büyüteçteki küçük düz parçanın açısı (ışık ona 20° gelme açısıyla çarpar).
  const bumpOf = (inDir) => (O.norm(inDir) > 270 ? 40 : 140);
  const angle = (step = 15, mod = 180) => ({ type: 'turn', step, mod });
  const lit = (sc) => {
    const out = { lit: [], bounces: [] };
    for (const l of sc.lamps) { const t = O.trace({ cols: COLS, rows: ROWS, lamp: l, tiles: sc.tiles }); out.bounces.push(...t.bounces); out.lit.push(...t.lit); }
    return out;
  };
  const part = (step, ok, code) => ({ step, ok, code });
  const rayCode = (w, ray) => {
    const n = O.vec(w.normal), r = O.vec(ray), back = O.vec(w.in + 180);
    const side = (u) => { const k = n.x * u.y - n.y * u.x; return Math.abs(k) < 1e-6 ? 0 : Math.sign(k); };
    if (n.x * r.x + n.y * r.y <= 0) return 'E_BEHIND';
    const fn = O.diff(ray, w.normal);
    if (side(back) !== 0 && side(r) === side(back) && fn > 0.5) return 'E_SAME_SIDE';
    return Math.abs(fn - (90 - w.i)) <= TOL ? 'E_SURFACE' : 'E_ANGLE';
  };
  const rayPart = (step, H, inDir, theta, ray) => {
    const w = { in: inDir, i: O.incidence(inDir, theta), normal: O.facingNormal(inDir, theta) }, out = O.reflect(inDir, theta);
    const ok = near(ray, out);
    return part(step, ok, ok ? null : rayCode(w, ray ?? inDir));
  };

  // ------------------------------------------------------------ 7 · Çakılı aynalar: feneri rayda gezdir, yönünü ver
  const RAIL_AIMS = [315, 330, 345, 0, 15, 30, 45];
  const railLamp = (v, c) => lamp([0, c.pos], RAIL_AIMS[c.aim]);
  const rail = {
    task: 'IZ-CAKILI', name: 'rail',
    variants: [
      { sit: 'g', m: [[[4, 1], 135]], t: [4, 4], w: [], sol: { pos: 1, aim: 3 }, start: { pos: 3, aim: 3 } },
      { sit: 'a', m: [[[3.46, 1], 0]], t: [6.06, 2.5], w: [[3, 3.6]], sol: { pos: 3, aim: 5 }, start: { pos: 1, aim: 3 } },
      { sit: 'b', m: [[[3, 4], 45], [[3, 1], 45]], t: [6, 1], w: [[5, 3]], sol: { pos: 4, aim: 3 }, start: { pos: 1, aim: 2 } },
    ],
    init: (v) => ({ ...v.start }),
    controls: (v, c) => [
      { id: 'pos', type: 'slide', n: 5, at: [1.1, c.pos], thing: [0, c.pos], drag: (x, y) => Math.round(y), icons: ['▲', '▼'], flip: true, label: 'lamp' },
      { id: 'aim', type: 'turn', step: 1, mod: 7, clamp: true, at: [1.1, c.pos > 2 ? c.pos - 1.1 : c.pos + 1.1], icons: ['⟳', '⟲'], flip: true, label: 'aim', thing: [0, c.pos],
        drag: (x, y) => { const d = O.angleOf(x, y - c.pos); return RAIL_AIMS.reduce((b, q, i) => (O.diff(d, q) < O.diff(d, RAIL_AIMS[b]) ? i : b), 0); } },
    ],
    scene: (v, c) => ({
      lamps: [railLamp(v, c)],
      tiles: [...v.m.map(([H, a], i) => mirror(`m${i + 1}`, H, a)), ...v.w.map((p, i) => wall(`w${i}`, p)), target('goal', v.t, { look: 'saat' })],
      items: [{ kind: 'rail', x: 0, y0: 0, y1: 4 }], hit: v.m[0][0],
    }),
    need: ['pos', 'aim'],
    judge: (v, c) => ({ parts: [part('fener', lit(rail.scene(v, c)).lit.includes('goal'), 'E_PATH')] }),
    goal: (v) => v.sol,
    proof: (v) => proofAt(v.m[0][0], RAIL_AIMS[v.sol.aim], v.m[0][1]),
  };

  // ------------------------------------------------------------ 8 · Periskop: aynayı borudaki yerine koy, iki aynayı kur
  const PERI_Y = [1, 2, 3, 4];
  const peri = {
    task: 'IZ-PERI', name: 'peri',
    variants: [
      { sit: 'g', y1: 1, lx: 0, x: 2, t: [6, 4], w: [[4, 1]], sol: { m1: 135, y: 3, m2: 135 }, start: { m1: 45, y: 1, m2: 45 } },
      { sit: 'a', y1: 0, lx: 0, x: 3, t: [6, 3], w: [[5, 0]], sol: { m1: 135, y: 2, m2: 135 }, start: { m1: 90, y: 3, m2: 90 } },
      { sit: 'b', y1: 4, lx: 0, x: 3, t: [6, 1], w: [[5, 4]], sol: { m1: 45, y: 0, m2: 45 }, start: { m1: 135, y: 2, m2: 0 } },
    ],
    init: (v) => ({ ...v.start }),
    controls: (v, c) => [
      { id: 'm1', ...angle(), at: [v.x - 1, v.y1], pivot: [v.x, v.y1], label: 'mirror1', thing: [v.x, v.y1] },
      { id: 'y', type: 'slide', n: 4, at: [v.x + 1.15, PERI_Y[c.y]], drag: (x, y) => PERI_Y.indexOf(Math.min(4, Math.max(1, Math.round(y)))), icons: ['▲', '▼'], flip: true, label: 'height', thing: [v.x, PERI_Y[c.y]] },
      { id: 'm2', ...angle(), at: [v.x - 1, PERI_Y[c.y]], pivot: [v.x, PERI_Y[c.y]], label: 'mirror2', thing: [v.x, PERI_Y[c.y]] },
    ],
    scene: (v, c) => ({
      lamps: [lamp([v.lx, v.y1], 0)],
      tiles: [mirror('m1', [v.x, v.y1], c.m1), mirror('m2', [v.x, PERI_Y[c.y]], c.m2), ...v.w.map((p, i) => wall(`w${i}`, p)), target('goal', v.t, { look: 'obj_granny' })],
      items: [{ kind: 'tube', x: v.x, y0: Math.min(v.y1, 1), y1: 4.4 }], hit: [v.x, v.y1],
    }),
    need: ['m1', 'm2'],
    judge: (v, c) => ({ parts: [part('periskop', lit(peri.scene(v, c)).lit.includes('goal'), 'E_MIRROR')] }),
    goal: (v) => v.sol,
    proof: (v, c) => proofAt([v.x, v.y1], 0, drawnAngle(0, c.m1, v.sol.m1)),
  };
  // b düzeninde boru aşağıdan yukarı bakar: yükseklik seçenekleri 0'ı da kapsar.
  peri.variants[2].ys = true;

  // ------------------------------------------------------------ 9 · Bütün yol: iki aynadaki iki ışını sırayla çiz
  const pathFacts = (v) => {
    const first = O.reflect(v.in, v.a1);
    const tr = O.trace({ cols: COLS, rows: ROWS, lamp: { x: v.H[0], y: v.H[1], dir: first }, tiles: [mirror('long', v.M, v.a2, { half: 2.7 })] });
    const H2 = tr.bounces[0] ? pt(tr.bounces[0].at) : v.M;
    return { first, H2, second: O.reflect(first, v.a2) };
  };
  const along2 = (v, r1) => {
    if (r1 === null) return null;
    const tr = O.trace({ cols: COLS, rows: ROWS, lamp: { x: v.H[0], y: v.H[1], dir: r1 }, tiles: [mirror('long', v.M, v.a2, { half: 2.7 })] });
    return tr.bounces[0] ? pt(tr.bounces[0].at) : null;
  };
  const path = {
    task: 'IZ-KOSE', name: 'path',
    variants: [
      { sit: 'g', in: 330, H: [2.6, 4], a1: 0, M: [6.5, 2.5], a2: 90 },
      { sit: 'a', in: 220, H: [4.4, 4], a1: 0, M: [0.5, 2.5], a2: 90 },
      { sit: 'b', in: 315, H: [2.5, 4], a1: 0, M: [6, 2.5], a2: 120 },
    ],
    init: () => ({ r1: null, r2: null }),
    controls: (v, c) => {
      const out = [{ id: 'r1', type: 'ray', at: [v.H[0], v.H[1] + 0.85], pivot: v.H, from: v.in + 180, label: 'ray1' }];
      const H2 = along2(v, c.r1);
      if (H2) out.push({ id: 'r2', type: 'ray', at: [H2[0] + (v.M[0] > 3 ? -1.2 : 1.2), H2[1] - 0.2], pivot: H2, from: c.r1 + 180, label: 'ray2' });
      return out;
    },
    scene: (v, c) => ({
      lamps: [lamp(along(v.H, v.in + 180, 2.3), v.in)],
      tiles: [mirror('m1', v.H, v.a1), mirror('long', v.M, v.a2, { half: 2.7 })], items: [], hit: v.H,
    }),
    need: ['r1', 'r2'],
    judge: (v, c) => {
      const f = pathFacts(v);
      return { parts: [rayPart('birinci', v.H, v.in, v.a1, c.r1), rayPart('ikinci', f.H2, f.first, v.a2, c.r2)] };
    },
    goal: (v) => ({ r1: pathFacts(v).first, r2: pathFacts(v).second }),
    proof: (v, c) => {
      const f = pathFacts(v);
      return near(c.r1, f.first) ? proofAt(f.H2, f.first, v.a2) : proofAt(v.H, v.in, v.a1);
    },
  };

  // ------------------------------------------------------------ 10 · Kurcalanan ağ: oynatılan aynayı bul, yalnız onu düzelt
  const repair = {
    task: 'IZ-KURCA', name: 'repair',
    variants: [
      { sit: 'g', lamp: [0, 1, 0], m: [[[3, 1], 135], [[3, 4], 135]], t: [6, 4], bad: 1, was: 105 },
      { sit: 'a', lamp: [0, 4, 0], m: [[[2, 4], 45], [[2, 1], 45], [[5, 1], 135]], t: [5, 4], bad: 1, was: 75 },
      { sit: 'b', lamp: [7, 1, 180], m: [[[4, 1], 45], [[4, 4], 45]], t: [1, 4], bad: 0, was: 75 },
    ],
    init: () => ({ which: null, a: null }),
    controls: (v, c) => [
      ...v.m.map(([H], i) => ({ id: 'which', type: 'pick', value: i, at: [H[0] + (H[0] > 3.5 ? 0.9 : -0.9), H[1]], thing: H, label: `mirror${i + 1}` })),
      ...(c.which === null ? [] : [{ id: 'a', ...angle(), at: [v.m[c.which][0][0], v.m[c.which][0][1] + (v.m[c.which][0][1] > 2.5 ? -1 : 1)], pivot: v.m[c.which][0], label: 'mirror', thing: v.m[c.which][0] }]),
    ],
    angles: (v, c) => v.m.map(([, a], i) => {
      const now = i === v.bad ? v.was : a;
      return c.which === i && c.a !== null ? c.a : now;
    }),
    start: (v, c) => (c.which === v.bad ? v.was : v.m[c.which][1]),
    scene: (v, c) => {
      const as = repair.angles(v, c);
      return {
        lamps: [lamp([v.lamp[0], v.lamp[1]], v.lamp[2])],
        tiles: [...v.m.map(([H], i) => mirror(`m${i + 1}`, H, as[i], { ring: c.which === i })), target('goal', v.t, { look: 'obj_shop' })],
        items: [{ kind: 'oldpath', pts: O.trace({ cols: COLS, rows: ROWS, lamp: lamp([v.lamp[0], v.lamp[1]], v.lamp[2]), tiles: [...v.m.map(([H, a], i) => mirror(`m${i + 1}`, H, i === v.bad ? v.was : a)), target('goal', v.t)] }).beams.map((b) => b.points) }],
        hit: v.m[v.bad][0],
      };
    },
    need: ['which', 'a'],
    judge: (v, c) => ({
      parts: [part('hangisi', c.which === v.bad, 'E_WHICH'), part('onarim', lit(repair.scene(v, c)).lit.includes('goal'), 'E_MIRROR')],
    }),
    goal: (v) => ({ which: v.bad, a: v.m[v.bad][1] }),
    proof: (v, c) => {
      // Büyüteçte tahtada şu an görülen ayna açısı gösterilir.
      let dir = v.lamp[2];
      const as = repair.angles(v, c);
      for (let i = 0; i < v.bad; i++) dir = O.reflect(dir, as[i]);
      return proofAt(v.m[v.bad][0], dir, as[v.bad]);
    },
  };

  // ------------------------------------------------------------ 11 · Kim görür? Tanığı parıltıyı göreceği yere götür
  const witness = {
    task: 'IZ-TANIK', name: 'witness',
    variants: [
      { sit: 'g', M: [3.5, 1], a: 0, in: 45, line: [[0.5, 4], [1.5, 4], [2.5, 4], [3.5, 4], [4.5, 4], [5.5, 4], [6.5, 4]], sol: 6, start: 2 },
      { sit: 'a', M: [4.5, 1.5], a: 0, in: 135, line: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4]], sol: 2, start: 5 },
      { sit: 'b', M: [1, 2], a: 90, in: 210, line: [[5, 0.3], [5, 1.3], [5, 2.3], [5, 3.3], [5, 4.3]], sol: 4, start: 1 },
    ],
    init: (v) => ({ w: v.start, moved: 0 }),
    controls: (v, c) => {
      const p = v.line[c.w], vertical = v.line[0][0] === v.line[1][0];
      return [{ id: 'w', type: 'slide', n: v.line.length, at: [vertical ? p[0] + 1.15 : p[0], vertical ? p[1] : p[1] + 0.9],
        drag: (x, y) => v.line.reduce((b, q, i) => (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(v.line[b][0] - x, v.line[b][1] - y) ? i : b), 0),
        icons: vertical ? ['▲', '▼'] : ['◀', '▶'], flip: vertical, label: 'witness', thing: p }];
    },
    scene: (v, c) => ({
      lamps: [lamp(along(v.M, v.in + 180, 2.6), v.in)],
      tiles: [mirror('m1', v.M, v.a), target('goal', v.line[c.w], { look: 'obj_granny', plain: true })],
      items: [{ kind: 'walk', pts: v.line }], hit: v.M,
    }),
    need: ['w'],
    judge: (v, c) => ({ parts: [part('tanik', c.w === v.sol, 'E_ANGLE')] }),
    goal: (v) => ({ w: v.sol }),
    proof: (v) => proofAt(v.M, v.in, v.a),
  };

  // ------------------------------------------------------------ 12 · Kendi verin: açıları ölç, deftere yaz, yeni açıyı bil
  const M1 = [1.8, 4], M2 = [5.6, 4];
  const inOf = (i) => O.norm(270 + i); // soldan yukarıdan gelen ışın, gelme açısı i
  const m2 = (v) => v.M2 || M2;
  const data = {
    task: 'IZ-VERI', name: 'data',
    variants: [
      { sit: 'g', need: 3, p: 55, back: false },
      { sit: 'a', need: 4, p: 65, back: false },
      { sit: 'b', need: 4, p: 35, back: true },
    ],
    init: () => ({ i: 2, rows: [], ray: null }),
    controls: (v, c) => {
      const out = [
        { id: 'i', type: 'turn', step: 1, mod: 7, clamp: true, at: [0.7, 2.2], label: 'aim', thing: along(M1, inOf((c.i + 1) * 10) + 180, 2.4), drag: (x, y) => Math.max(0, Math.min(6, Math.round(O.diff(O.angleOf(x - M1[0], y - M1[1]), 90) / 10) - 1)) },
        { id: 'rec', type: 'record', at: [2.9, 2.2], label: 'record' },
      ];
      if (c.rows.length >= v.need) out.push({ id: 'ray', type: 'ray', at: [m2(v)[0], m2(v)[1] + 0.85], pivot: m2(v), from: v.back ? O.reflect(inOf(v.p), 0) : inOf(v.p) + 180, label: v.back ? 'rayIn' : 'ray1' });
      return out;
    },
    scene: (v, c) => {
      const i = (c.i + 1) * 10, ready = c.rows.length >= v.need, inDir = inOf(v.p);
      const items = [{ kind: 'long', x: 3.7, y: 4, len: 3.4 }, { kind: 'protractor', H: M1, normal: 90 }];
      if (ready) items.push({ kind: 'given', from: m2(v), dir: v.back ? O.reflect(inDir, 0) : inDir + 180, len: 2.3, arrow: v.back ? 'out' : 'in' }, { kind: 'normal', H: m2(v), a: 90 });
      return {
        lamps: [lamp(along(M1, inOf(i) + 180, 2.4), inOf(i), { on: true })],
        tiles: [mirror('m1', M1, 0)], beams: [bounce(M1, inOf(i), 0, 2.4, 2.6)], items, hit: ready ? m2(v) : M1, alwaysOn: true, keepBeams: true,
        after: ready ? [bounce(m2(v), inDir, 0, 2.3, 2.6)] : [],
      };
    },
    need: ['ray'],
    judge: (v, c) => {
      const inDir = inOf(v.p);
      const out = v.back ? O.norm(inDir + 180) : O.reflect(inDir, 0);
      const ok = near(c.ray, out);
      return { parts: [part(v.back ? 'gelen' : 'yansiyan', ok, ok ? null : 'E_DATA')] };
    },
    goal: (v) => ({ ray: v.back ? O.norm(inOf(v.p) + 180) : O.reflect(inOf(v.p), 0) }),
    proof: (v) => proofAt(m2(v), inOf(v.p), 0),
  };

  // ------------------------------------------------------------ 13 · Adil deney: yalnız bir şeyi farklı bırak
  const FA = [1.8, 3.8], FB = [5.4, 3.8];
  const fair = {
    task: 'IZ-ADIL', name: 'fair',
    variants: [
      { sit: 'g', s: 30, diffThing: 'size' },
      { sit: 'a', s: 50, diffThing: 'bright' },
      { sit: 'b', s: 40, diffThing: 'far' },
    ],
    init: (v) => ({ i: v.s === 30 ? 5 : 1, ray: null }),
    controls: (v, c) => [
      { id: 'i', type: 'turn', step: 1, mod: 7, clamp: true, at: [FB[0] - 1.5, FB[1] - 0.6], label: 'aim', thing: along(FB, inOf((c.i + 1) * 10) + 180, v.diffThing === 'far' ? 3.2 : 2.3), drag: (x, y) => Math.max(0, Math.min(6, Math.round(O.diff(O.angleOf(x - FB[0], y - FB[1]), 90) / 10) - 1)) },
      { id: 'ray', type: 'ray', at: [FB[0], FB[1] + 0.9], pivot: FB, from: inOf((c.i + 1) * 10) + 180, label: 'ray1' },
    ],
    scene: (v, c) => {
      const ia = v.s, ib = (c.i + 1) * 10, len = v.diffThing === 'far' ? 3.2 : 2.3;
      return {
        lamps: [lamp(along(FA, inOf(ia) + 180, 2.3), inOf(ia), { on: true }), lamp(along(FB, inOf(ib) + 180, len), inOf(ib), { big: v.diffThing === 'bright' })],
        tiles: [mirror('m1', FA, 0, { half: v.diffThing === 'size' ? 0.34 : 0.55 }), mirror('m2', FB, 0, { half: v.diffThing === 'size' ? 0.85 : 0.55 })],
        beams: [bounce(FA, inOf(ia), 0, 2.3, 2.4)], after: [bounce(FB, inOf(ib), 0, len, 2.4)],
        items: [{ kind: 'arc', H: FA, from: 90, to: 90 + ia, text: `${ia}°` }, { kind: 'normal', H: FA, a: 90 }, { kind: 'normal', H: FB, a: 90 }], hit: FB, keepBeams: true,
      };
    },
    need: ['i', 'ray'],
    judge: (v, c) => {
      const ib = (c.i + 1) * 10;
      return { parts: [part('adil', ib === v.s, 'E_FAIR'), rayPart('yansiyan', FB, inOf(ib), 0, c.ray)] };
    },
    goal: (v) => ({ i: v.s / 10 - 1, ray: O.reflect(inOf(v.s), 0) }),
    proof: (v) => proofAt(FB, inOf(v.s), 0),
  };

  // ------------------------------------------------------------ 14 · Buruşuk folyo: her noktada ayrı normal
  const XS = [1.6, 3.6, 5.6];
  const facet = (i) => [XS[i], 3.8];
  /** Üç lekenin yeri ve soldan sağa adları (A, B, C); doğru harf: kırığın lekesinin sırası. */
  const spotsOf = (v) => v.a.map((a) => edge(facet(v.a.indexOf(a)), O.reflect(270, a)));
  const lettersOf = (v) => { const xs = spotsOf(v).map((p) => p[0]), sorted = [...xs].sort((a, b) => a - b); return xs.map((x) => sorted.indexOf(x)); };
  const flatOf = (v) => (270 + v.out) / 2 % 180;
  const foil = {
    task: 'IZ-FOLYO', name: 'foil',
    variants: [{ sit: 'g', a: [20, 0, 160], mode: 'match' }, { sit: 'a', a: [155, 30, 15], mode: 'match' }, { sit: 'b', a: [30, 150, 45], mode: 'flat', out: 60 }],
    init: (v) => (v.mode === 'match' ? { s0: null, s1: null, s2: null } : { a0: v.a[0], a1: v.a[1], a2: v.a[2] }),
    controls: (v, c) => (v.mode === 'match'
      ? XS.map((x, i) => ({ id: `s${i}`, type: 'cycle', at: [x, 4.8], label: 'letter', n1: c[`s${i}`] === null ? '?' : 'ABC'[c[`s${i}`]], facet: i + 1, on: c[`s${i}`] !== null }))
      : XS.map((x, i) => ({ id: `a${i}`, ...angle(), at: [x, 4.75], pivot: facet(i), thing: facet(i), label: `facet${i + 1}` }))),
    scene: (v, c) => {
      const as = XS.map((_, i) => (v.mode === 'match' ? v.a[i] : c[`a${i}`]));
      const spots = v.mode === 'match' ? spotsOf(v) : XS.map((_, i) => edge(facet(i), v.out));
      const letters = v.mode === 'match' ? lettersOf(v) : null;
      return {
        lamps: XS.map((x) => lamp([x, 0.5], 270)),
        tiles: as.map((a, i) => mirror(`m${i + 1}`, facet(i), a, { foil: true })),
        items: [{ kind: 'foil', y: 3.8, x0: 0.9, x1: 6.3 }, ...spots.map((p, i) => ({ kind: 'spotmark', p, tag: letters ? 'ABC'[letters[i]] : null }))],
        beams: XS.map((x, i) => bounce(facet(i), 270, as[i], 3.3, 9)), hit: facet(0),
      };
    },
    need: null,
    judge: (v, c) => ({
      parts: XS.map((_, i) => (v.mode === 'match'
        ? part(`nokta${i + 1}`, c[`s${i}`] === lettersOf(v)[i], 'E_SCATTER')
        : part(`yuzey${i + 1}`, c[`a${i}`] === flatOf(v), 'E_SCATTER'))),
    }),
    goal: (v) => Object.fromEntries(XS.map((_, i) => (v.mode === 'match' ? [`s${i}`, lettersOf(v)[i]] : [`a${i}`, flatOf(v)]))),
    proof: (v, c) => {
      const want = v.mode === 'match' ? lettersOf(v) : null;
      const i = Math.max(0, XS.findIndex((_, n) => (want ? c[`s${n}`] !== want[n] : c[`a${n}`] !== flatOf(v))));
      const drawn = want ? v.a[i] : c[`a${i}`];
      return proofAt(facet(i), 270, drawn % 180 === 90 ? flatOf(v) : drawn, { kind: 'foil' });
    },
  };

  // ------------------------------------------------------------ 15 · Dalgalanan liman: lekeler nereye düşecek?
  const WX = [1.2, 2.4, 3.6], WY = 4, WALLY = 0.4;
  const CELLS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7];
  const WAVE = [30, 0, 15];
  const wxOf = (v) => v.wx || WX;
  const spotX = (x, a) => { const o = O.reflect(315, a), d = O.vec(o); return x + d.x * ((WY - WALLY) / -d.y); };
  /** Su yüzeyi: her çarpma noktasında hesaptaki eğimle aynı, düz bir parça; aralar yumuşak bağlanır. */
  function waterLine(it) {
    const slope = (a) => -Math.tan((a * Math.PI) / 180);
    const lo = Math.max(-0.45, it.hits[0].x - 1.1), hi = Math.min(7.45, it.hits[it.hits.length - 1].x + 1.1);
    const knots = [{ x: lo, y: it.y, m: 0 }];
    for (const h of it.hits) for (const d of [-it.half, it.half]) knots.push({ x: h.x + d, y: it.y + slope(h.a) * d, m: slope(h.a) });
    knots.push({ x: hi, y: it.y, m: 0 });
    const pts = [];
    for (let k = 1; k < knots.length; k++) {
      const p = knots[k - 1], q = knots[k], w = q.x - p.x;
      for (let j = k === 1 ? 0 : 1; j <= 12; j++) {
        const u = j / 12, u2 = u * u, u3 = u2 * u;
        const y = (2 * u3 - 3 * u2 + 1) * p.y + (u3 - 2 * u2 + u) * w * p.m + (-2 * u3 + 3 * u2) * q.y + (u3 - u2) * w * q.m;
        pts.push([p.x + u * w, y]);
      }
    }
    return pts;
  }
  /** Yansıyan ışın arka duvara (tahtanın içinde) varıyor mu? */
  const onWall = (s, a) => O.vec(O.reflect(315, a)).y < 0 && s >= -0.45 && s <= 7.45;
  const water = {
    task: 'IZ-SU', name: 'water',
    variants: [
      { sit: 'g', waves: [0, 0, 0], sluice: false },
      { sit: 'a', waves: WAVE, sluice: false },
      { sit: 'b', waves: [25, 10, 5], sluice: true },
    ],
    init: () => ({ s0: 0, s1: 1, s2: 2, set: [], calm: 0 }),
    controls: (v, c) => [
      ...wxOf(v).map((_, i) => ({ id: `s${i}`, type: 'slide', n: CELLS.length, at: [CELLS[c[`s${i}`]], WALLY + 0.75 + i * 0.62], marker: [CELLS[c[`s${i}`]], WALLY], thing: [CELLS[c[`s${i}`]], WALLY],
        drag: (x) => Math.max(0, Math.min(CELLS.length - 1, Math.round(x * 2))), icons: ['◀', '▶'], flip: true, label: `spot${i + 1}`, n1: i + 1 })),
      ...(v.sluice ? [{ id: 'calm', type: 'toggle', at: [6.4, 4.6], thing: [6.4, 3.9], label: 'sluice' }] : []),
    ],
    waves: (v, c) => (v.sluice && c.calm ? [0, 0, 0] : v.waves),
    scene: (v, c) => {
      const a = water.waves(v, c);
      return {
        lamps: wxOf(v).map((x) => lamp(along([x, WY], 135, 1.9), 315)),
        tiles: wxOf(v).map((x, i) => mirror(`m${i + 1}`, [x, WY], a[i], { water: true, half: 0.42 })),
        items: [{ kind: 'water', y: WY, half: 0.42, hits: wxOf(v).map((x, i) => ({ x, a: a[i] })) }, { kind: 'strip', y: WALLY },
          ...wxOf(v).map((x, i) => ({ kind: 'normal', H: [x, WY], a: O.norm(a[i] + 90) })),
          ...wxOf(v).flatMap((x, i) => (onWall(spotX(x, a[i]), a[i]) ? [{ kind: 'lightspot', p: [spotX(x, a[i]), WALLY] }] : [])),
          ...(v.sluice ? [{ kind: 'sluice', p: [6.4, 3.9], closed: !!c.calm }] : []),
          ...wxOf(v).map((_, i) => ({ kind: 'marker', x: CELLS[c[`s${i}`]], y: WALLY, n: i + 1 }))],
        beams: wxOf(v).map((x, i) => (onWall(spotX(x, a[i]), a[i]) ? [along([x, WY], 135, 1.9), [x, WY], [spotX(x, a[i]), WALLY]] : bounce([x, WY], 315, a[i], 1.9, 6))), hit: [wxOf(v)[0], WY],
      };
    },
    need: ['s0', 's1', 's2'],
    judge: (v, c) => {
      const a = water.waves(v, c);
      return { parts: [
        ...(v.sluice ? [part('durgunlastir', !!c.calm, 'E_SCATTER')] : []),
        ...wxOf(v).map((x, i) => part(`leke${i + 1}`, Math.abs(CELLS[c[`s${i}`]] - spotX(x, a[i])) <= 0.45, 'E_SCATTER')),
      ] };
    },
    goal: (v, c) => {
      const a = v.sluice ? [0, 0, 0] : v.waves;
      const out = Object.fromEntries(wxOf(v).map((x, i) => [`s${i}`, Math.round(spotX(x, a[i]) * 2)]));
      return v.sluice ? { calm: 1, ...out } : out;
    },
    proof: (v, c) => {
      const a = water.waves(v, c);
      const i = Math.max(0, WX.findIndex((x, n) => Math.abs(CELLS[c[`s${n}`]] - spotX(x, a[n])) > 0.45));
      return proofAt([wxOf(v)[i], WY], 315, a[i], { kind: 'water' });
    },
  };

  // ------------------------------------------------------------ 16 · Üç nöbetçi: doğru yüzeyi direğe tak, kim görecek?
  const SIGN = [3.5, 1.4];
  const WATCH = [along(SIGN, 240, 3.5), along(SIGN, 270, 3.2), along(SIGN, 300, 3.5)];
  const sg = (v) => v.S || SIGN;
  const watchOf = (v) => WATCH.map((p) => [p[0] + sg(v)[0] - SIGN[0], p[1] + sg(v)[1] - SIGN[1]]);
  const PLATES = [[6.6, 0.9], [6.6, 2.4]]; // 0 = parlak levha, 1 = pürüzlü boyalı tahta
  const ROUGH_DIRS = [215, 240, 270, 300, 325];
  const guards = {
    task: 'IZ-NOBET', name: 'guards',
    variants: [
      { sit: 'g', in: 330, only: null },
      { sit: 'a', in: 330, only: 2 },
      { sit: 'b', in: 210, only: 0 },
    ],
    init: () => ({ surf: null, a: 0, k0: 0, k1: 0, k2: 0 }),
    controls: (v, c) => [
      ...PLATES.map((p, i) => ({ id: 'surf', type: 'pick', value: i, at: [p[0], p[1] + 0.75], thing: p, label: i ? 'rough' : 'smooth' })),
      ...(c.surf === 0 ? [{ id: 'a', ...angle(), at: [sg(v)[0] + 1.5, sg(v)[1] - 0.6], pivot: sg(v), thing: sg(v), label: 'plate' }] : []),
      ...watchOf(v).map((p, i) => ({ id: `k${i}`, type: 'toggle', at: [p[0] + (i === 0 ? -0.2 : i === 2 ? 0.2 : 0), p[1] - 0.85], thing: p, label: `watch${i + 1}` })),
    ],
    sees: (v, c) => watchOf(v).map((p) => c.surf === 1 || (c.surf === 0 && O.diff(O.reflect(v.in, c.a), dirTo(sg(v), p)) <= 7)),
    scene: (v, c) => {
      const from = along(sg(v), v.in + 180, 3);
      const beams = c.surf === 1 ? ROUGH_DIRS.map((d) => [from, sg(v), along(sg(v), d, 3.3)]) : c.surf === 0 ? [bounce(sg(v), v.in, c.a, 3, 3.4)] : [[from, sg(v)]];
      return {
        lamps: [lamp(from, v.in)],
        tiles: c.surf === 0 ? [mirror('m1', sg(v), c.a, { half: 0.6 })] : [],
        items: [{ kind: 'post', p: sg(v), surf: c.surf, a: c.a }, ...PLATES.map((p, i) => ({ kind: 'plate', p, rough: i === 1, used: c.surf === i })),
          ...watchOf(v).map((p, i) => ({ kind: 'sprite', name: 'obj_watch', p, size: 1.15, tag: i + 1, mark: c[`k${i}`] ? 'sees' : null })),
          ...(v.only !== null ? [{ kind: 'badge', p: watchOf(v)[v.only] }] : [])],
        beams, hit: sg(v),
      };
    },
    need: ['surf'],
    truth: (v) => (v.only === null ? [true, true, true] : [0, 1, 2].map((i) => i === v.only)),
    judge: (v, c) => {
      const want = guards.truth(v), sees = guards.sees(v, c);
      return { parts: [
        part('yuzey', c.surf === (v.only === null ? 1 : 0), 'E_SCATTER'),
        part('yon', want.every((w, i) => w === sees[i]), v.only === null ? 'E_SCATTER' : 'E_ANGLE'),
        part('tahmin', sees.every((s, i) => s === !!c[`k${i}`]), 'E_WHO'),
      ] };
    },
    goal: (v) => {
      const want = guards.truth(v);
      const marks = { k0: +want[0], k1: +want[1], k2: +want[2] };
      if (v.only === null) return { surf: 1, ...marks };
      const d = dirTo(sg(v), watchOf(v)[v.only]);
      return { surf: 0, a: Math.round(((v.in + d) / 2) / 15) * 15 % 180, ...marks };
    },
    proof: (v, c) => (c.surf === 0 ? proofAt(sg(v), v.in, c.a, { kind: 'mirror' }) : proofAt(sg(v), v.in, bumpOf(v.in), { kind: 'paint', rough: true })),
  };

  // ------------------------------------------------------------ 17 · Göz alan vitrin
  const WIN = [3.8, 1.8];
  const winOf = (v) => v.W || WIN;
  const walkerAt = (v, d, r = 2.9) => along(winOf(v), d, r);
  const glare = {
    task: 'IZ-VITRIN', name: 'glare',
    variants: [
      { sit: 'g', in: 240, walkers: [210], a0: 45, fixed: false },
      { sit: 'a', in: 240, walkers: [210, 255, 300], a0: 45, fixed: true },
      { sit: 'b', in: 300, walkers: [330], a0: 135, fixed: false },
    ],
    init: (v) => (v.fixed ? { glass: null, k0: 0, k1: 0, k2: 0 } : { a: v.a0, ray: null }),
    controls: (v, c) => (v.fixed
      ? [{ id: 'glass', type: 'pick', value: 0, at: [6.4, 1.3], thing: [6.4, 0.6], label: 'smooth' }, { id: 'glass', type: 'pick', value: 1, at: [6.4, 2.9], thing: [6.4, 2.2], label: 'rough' },
        ...v.walkers.map((d, i) => ({ id: `k${i}`, type: 'toggle', at: [walkerAt(v, d)[0], walkerAt(v, d)[1] + 0.75], thing: walkerAt(v, d), label: `walker${i + 1}` }))]
      : [{ id: 'a', ...angle(), at: [winOf(v)[0] + (v.in < 270 ? -1.5 : 1.5), winOf(v)[1] - 0.9], pivot: winOf(v), thing: winOf(v), label: 'window' },
        { id: 'ray', type: 'ray', at: [winOf(v)[0] + (v.in < 270 ? 1.3 : -1.3), winOf(v)[1] + 0.5], pivot: winOf(v), from: v.in + 180, label: 'ray1' }]),
    dazzled: (v, c) => v.walkers.map((d) => !(v.fixed && c.glass === 1) && O.diff(O.reflect(v.in, v.fixed ? v.a0 : c.a), d) <= 22),
    scene: (v, c) => {
      const from = along(winOf(v), v.in + 180, 2.4), a = v.fixed ? v.a0 : c.a;
      const rough = v.fixed && c.glass === 1;
      return {
        lamps: [lamp(from, v.in)], tiles: [mirror('m1', winOf(v), a, { half: 0.7, pane: true, matte: rough })],
        items: [...v.walkers.map((d, i) => ({ kind: 'sprite', name: 'obj_walker', p: walkerAt(v, d), size: 1.1, tag: v.walkers.length > 1 ? i + 1 : null, mark: c[`k${i}`] ? 'dazzle' : null })),
          ...(v.fixed ? [[6.4, 0.6], [6.4, 2.2]].map((p, i) => ({ kind: 'plate', p, glass: true, rough: i === 1, used: c.glass === i })) : [])],
        beams: rough ? [185, 215, 250, 285, 320].map((d) => [from, winOf(v), along(winOf(v), d, 1.7)]) : [bounce(winOf(v), v.in, a, 2.4, 3.6)], hit: winOf(v),
      };
    },
    need: null,
    judge: (v, c) => {
      const dz = glare.dazzled(v, c);
      if (v.fixed) return { parts: [part('yuzey', c.glass === 1, 'E_SCATTER'), part('tahmin', dz.every((z, i) => z === !!c[`k${i}`]), 'E_WHO')] };
      // Cam ışığa paralele yakınsa ışık yansımaz, sıyırıp geçer: bu bir çözüm değildir.
      const graze = O.incidence(v.in, c.a) > 80;
      return { parts: [...(graze ? [part('siyirma', false, 'E_ANGLE')] : []), part('parilti', !dz.some(Boolean), 'E_ANGLE'), rayPart('yansiyan', winOf(v), v.in, c.a, c.ray)] };
    },
    goal: (v) => {
      if (v.fixed) return { glass: 1 };
      const a = [0, 15, 165, 30, 150].find((q) => v.walkers.every((d) => O.diff(O.reflect(v.in, q), d) > 40) && O.vec(O.reflect(v.in, q)).y < 0);
      return { a, ray: O.reflect(v.in, a) };
    },
    proof: (v, c) => (v.fixed && c.glass === 1 ? proofAt(winOf(v), v.in, bumpOf(v.in), { kind: 'glass', rough: true }) : proofAt(winOf(v), v.in, v.fixed ? v.a0 : c.a, { kind: 'glass' })),
  };

  // ------------------------------------------------------------ 18 · Yüzey avı: fener tut, sepete ayır
  const HX = [0.9, 2.7, 4.5, 6.3], HY = 2.2;
  const BASKET = { 1: [1.8, 4.5], 2: [5.4, 4.5] };
  const FACETS = [25, 165, 40];
  const SMOOTH = { metal: true, water: true, marble: true, lacquer: true, stoneP: true, foilP: true, brick: false, paper: false, foilC: false, frost: false, stoneR: false, cloth: false };
  const hunt = {
    task: 'IZ-AV', name: 'hunt',
    variants: [
      { sit: 'g', items: ['metal', 'brick', 'water', 'paper'] },
      { sit: 'a', items: ['frost', 'marble', 'foilC', 'lacquer'] },
      { sit: 'b', items: ['stoneR', 'foilP', 'stoneP', 'cloth'] },
    ],
    init: () => ({ test: null, seen: [], b0: 0, b1: 0, b2: 0, b3: 0 }),
    controls: (v, c) => [
      ...HX.map((x, i) => ({ id: 'test', type: 'pick', value: i, at: [x, HY + 0.85], thing: [x, HY + 0.1], label: v.items[i] })),
      ...(c.test === null ? [] : [1, 2].map((n) => ({ id: `b${c.test}`, type: 'pick', value: n, at: [BASKET[n][0], BASKET[n][1] - 0.2], thing: BASKET[n], label: n === 1 ? 'basketSmooth' : 'basketRough' }))),
    ],
    scene: (v, c) => {
      const beams = [];
      if (c.test !== null) {
        const x = HX[c.test], smooth = SMOOTH[v.items[c.test]];
        [-0.28, 0, 0.28].forEach((dx, i) => {
          const H = [x + dx, HY];
          beams.push([along(H, 135, 2.2), H, along(H, smooth ? 45 : O.reflect(315, FACETS[i]), 1.9)]);
        });
      }
      return {
        lamps: c.test === null ? [] : [lamp(along([HX[c.test], HY], 135, 2.4), 315, { small: true })],
        tiles: [], beams, alwaysOn: true, keepBeams: true,
        items: [...v.items.map((s, i) => ({ kind: 'surface', p: [HX[i], HY + 0.12], s, sel: c.test === i, basket: c[`b${i}`] })),
          ...[1, 2].map((n) => ({ kind: 'basket', p: BASKET[n], n, inside: v.items.filter((_, i) => c[`b${i}`] === n) }))],
        hit: [HX[c.test ?? 0], HY],
      };
    },
    need: ['b0', 'b1', 'b2', 'b3'],
    judge: (v, c) => ({ parts: v.items.map((s, i) => part(`sirala${i + 1}`, c[`b${i}`] === (SMOOTH[s] ? 1 : 2), 'E_SORT')) }),
    goal: (v) => v.items.flatMap((s, i) => [['test', i], [`b${i}`, SMOOTH[s] ? 1 : 2]]),
    proof: (v, c) => {
      const i = Math.max(0, v.items.findIndex((s, n) => c[`b${n}`] !== (SMOOTH[s] ? 1 : 2)));
      const rough = !SMOOTH[v.items[i]];
      return proofAt([HX[i], HY], 315, rough ? FACETS[0] : 0, { kind: v.items[i], rough });
    },
  };

  // ------------------------------------------------------------ 19 · Büyük dosya: hangi yüzey yaptı, ışın nereden geçti?
  const caseV = (sit, lampAt, spots, win, who) => ({ sit, lampAt, spots, win, who });
  const casefile = {
    task: 'IZ-DOSYA', name: 'casefile',
    // spots: [nokta, açı, pürüzlü]; who: doğru yüzey
    variants: [
      caseV('g', [0.3, 1.2], [[[2, 4], 0, false], [[3.8, 3.4], 0, false], [[5.6, 4], 0, true]], null, 1),
      caseV('a', [0.3, 1], [[[2.2, 3.8], 0, false], [[3.8, 4], 165, false], [[5.4, 3.6], 0, true]], 'wide', 2),
      caseV('b', [6.7, 1], [[[5, 4], 0, false], [[3.4, 3.6], 15, false], [[1.6, 4], 0, true]], null, 1),
    ],
    inDir: (v, i) => dirTo(v.lampAt, v.spots[i][0]),
    out: (v) => O.reflect(casefile.inDir(v, v.who), v.spots[v.who][1]),
    window: (v) => (v.win === 'wide' ? [[1.2, 0.3], [5.8, 0.3]] : [along(v.spots[v.who][0], casefile.out(v), 3)]),
    init: () => ({ which: null, ray: null }),
    controls: (v, c) => [
      ...v.spots.map(([p], i) => ({ id: 'which', type: 'pick', value: i, at: [p[0], p[1] + 0.85], thing: p, label: `surface${i + 1}` })),
      ...(c.which === null || v.spots[c.which][2] && v.win !== 'wide' ? [] : [{ id: 'ray', type: 'ray', at: [v.spots[c.which][0][0] + 0.95, v.spots[c.which][0][1] - 0.2], pivot: v.spots[c.which][0], from: casefile.inDir(v, c.which) + 180, label: v.win === 'wide' ? 'rayAny' : 'ray1' }]),
    ],
    scene: (v, c) => {
      const i = c.which ?? v.who, [p, a, rough] = v.spots[i];
      const wins = casefile.window(v), din = casefile.inDir(v, i);
      const beams = rough ? wins.map((w) => [v.lampAt, p, w]) : [bounce(p, din, a, Math.hypot(p[0] - v.lampAt[0], p[1] - v.lampAt[1]), 3.6)];
      return {
        lamps: [lamp(v.lampAt, din)],
        tiles: [],
        items: [...v.spots.map(([q, b, r], n) => ({ kind: 'candidate', p: q, a: b, rough: r, n: n + 1, sel: c.which === n })),
          ...wins.map((w) => ({ kind: 'sprite', name: 'obj_shop', p: w, size: 1.05 }))],
        beams: c.which === null ? [] : beams, hit: p, preview: c.which === null ? [] : [[v.lampAt, p]],
      };
    },
    need: ['which'],
    judge: (v, c) => {
      const wins = casefile.window(v);
      if (v.win !== 'wide' && c.which !== null && v.spots[c.which][2]) return { parts: [part('puruzlu', false, 'E_SCATTER')] };
      const parts = [part('yuzey', c.which === v.who, v.win === 'wide' ? 'E_SCATTER' : 'E_WHICH')];
      if (v.win === 'wide') {
        const p = v.spots[v.who][0];
        parts.push(part('isin', wins.some((w) => near(c.ray, dirTo(p, w))), 'E_SCATTER'));
      } else parts.push(part('isin', near(c.ray, casefile.out(v)), 'E_ANGLE'));
      return { parts };
    },
    goal: (v) => ({ which: v.who, ray: v.win === 'wide' ? Math.round(dirTo(v.spots[v.who][0], casefile.window(v)[0]) / 5) * 5 : Math.round(casefile.out(v) / 5) * 5 }),
    proof: (v) => {
      const [p, a, rough] = v.spots[v.who], din = casefile.inDir(v, v.who);
      return rough ? proofAt(p, din, bumpOf(din), { kind: 'paint', rough: true }) : proofAt(p, din, a);
    },
  };

  // ------------------------------------------------------------ 20 · Yaratıcı laboratuvar: kendi bulmacanı kur, sonra çöz
  const GOALS = [[1, 0], [3, 0], [4, 0], [5, 0], [6, 0], [6, 2], [6, 3], [7, 1], [6, 1], [2, 1]];
  const lab = {
    task: 'IZ-LAB', name: 'lab',
    variants: [{ sit: 'g', two: false, wall: false }, { sit: 'a', two: true, wall: false }, { sit: 'b', two: false, wall: true }],
    init: (v) => ({ t: 0, m1: 90, x: 3, m2: 90, wx: 0, wy: 0, ...(v.start || {}), built: 0 }),
    X: [1, 2, 3, 4, 5],
    // Önce bulmaca kurulur ve kaydedilir; sonra yer kilitlenir, aynalarla çözülür.
    controls: (v, c) => (c.built ? [
      { id: 'm1', ...angle(), at: [lab.X[c.x], 3], pivot: [lab.X[c.x], 4], thing: [lab.X[c.x], 4], label: 'mirror1' },
      ...(v.two ? [{ id: 'm2', ...angle(), at: [lab.X[c.x] + (c.x > 2 ? -1.2 : 1.2), 1], pivot: [lab.X[c.x], 1], thing: [lab.X[c.x], 1], label: 'mirror2' }] : []),
      { id: 'built', type: 'save', at: [6, 4.9], label: 'rebuild' },
    ] : [
      { id: 't', type: 'slide', n: GOALS.length, at: [GOALS[c.t][0] + (GOALS[c.t][0] > 5 ? -1.2 : 1.2), GOALS[c.t][1] + 0.05], drag: (x, y) => GOALS.reduce((b, q, i) => (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(GOALS[b][0] - x, GOALS[b][1] - y) ? i : b), 0), icons: ['◀', '▶'], label: 'window', thing: GOALS[c.t] },
      { id: 'x', type: 'slide', n: 5, at: [lab.X[c.x], 4.95], drag: (x) => Math.max(0, Math.min(4, Math.round(x) - 1)), icons: ['◀', '▶'], label: 'place', thing: [lab.X[c.x], 4] },
      ...(v.wall ? [{ id: 'wx', type: 'slide', n: 7, at: [5.5, 3], drag: (x) => Math.max(0, Math.min(6, Math.round(x))), icons: ['◀', '▶'], label: 'wall', thing: [c.wx, 2] }] : []),
      ...(!v.wall || lab.blocks(c) ? [{ id: 'built', type: 'save', at: [6, 4.9], label: 'save' }] : []),
    ]),
    scene: (v, c) => {
      const g = GOALS[c.t], x = lab.X[c.x];
      const tiles = [mirror('m1', [x, 4], c.m1), target('goal', g, { look: 'obj_shop' })];
      if (v.two) tiles.push(mirror('m2', [x, 1], c.m2));
      if (v.wall) tiles.push(wall('w0', [c.wx, 2]));
      return { lamps: [lamp([0, 4], 0)], tiles, items: [], hit: [x, 4] };
    },
    need: ['built', 'm1'],
    // Duvar, fenerden pencereye çizilen düz yolu kesmeli: kısa yol gerçekten kapalı olsun.
    blocks: (c) => { const g = GOALS[c.t]; const u = (2 - 4) / (g[1] - 4); return u > 0 && u <= 1 && Math.abs(u * g[0] - c.wx) <= 0.5; },
    judge: (v, c) => {
      const r = lit(lab.scene(v, c));
      const ok = r.lit.includes('goal') && r.bounces.length >= (v.two ? 2 : 1);
      return { parts: [...(v.wall ? [part('engel', lab.blocks(c), 'E_PATH')] : []), part('cozum', ok, 'E_MIRROR')] };
    },
    goal: (v) => {
      const w = v.sol || (v.two ? { t: 8, x: 2, m1: 45, m2: 45 } : v.wall ? { t: 2, x: 3, wx: 2, m1: 45 } : { t: 2, x: 3, m1: 45 });
      const { m1, m2, ...place } = w;
      return { ...place, built: 1, m1, ...(v.two ? { m2 } : {}) };
    },
    proof: (v, c) => proofAt([lab.X[c.x], 4], 0, c.m1 % 180 ? c.m1 : 45),
  };

  // ------------------------------------------------------------ 2 · Tersten iz: yansıyan yol belli, geleni geriye doğru çiz
  const wallHit = (v, r1) => {
    if (r1 === null || r1 === undefined) return null;
    const tr = O.trace({ cols: COLS, rows: ROWS, lamp: { x: v.H[0], y: v.H[1], dir: r1 }, tiles: [mirror('long', v.M, 90, { half: 2.7 })] });
    return tr.bounces[0] ? pt(tr.bounces[0].at) : null;
  };
  const back = {
    task: 'IZ-GERI', name: 'back',
    variants: [
      { sit: 'g', H: [3.6, 3.6], theta: 0, out: 60 },
      { sit: 'a', H: [4, 4], theta: 0, out: 40, M: [0.5, 2.5] },
      { sit: 'b', H: [3, 4], theta: 0, out: 140, M: [6.5, 2.5] },
    ],
    init: (v) => (v.M ? { r1: null, r2: null } : { r1: null }),
    first: (v) => O.norm(2 * v.theta - v.out + 180), // aynadan ışığın geldiği yöne doğru
    controls: (v, c) => {
      const out = [{ id: 'r1', type: 'ray', at: [v.H[0], v.H[1] + 0.85], pivot: v.H, from: v.out, label: 'ray1' }];
      const H2 = v.M ? wallHit(v, c.r1) : null;
      if (H2) out.push({ id: 'r2', type: 'ray', at: [H2[0] + (v.M[0] > 3 ? -1.2 : 1.2), H2[1] - 0.2], pivot: H2, from: c.r1 + 180, label: 'ray2' });
      return out;
    },
    scene: (v, c) => {
      const t = along(v.H, v.out, 2.6);
      return {
        lamps: [], beams: [], alwaysOn: false,
        tiles: [mirror('m1', v.H, v.theta), ...(v.M ? [mirror('long', v.M, 90, { half: 2.7 })] : []), target('goal', t, { look: 'tekne' })],
        items: [{ kind: 'path', pts: [v.H, t] },
          ...(() => { const d = back.first(v); return [{ kind: 'lantern', p: v.M ? along(wallHit(v, d), 180 - d, 2.2) : along(v.H, d, 2.6), dir: v.M ? d - 180 : O.norm(d + 180) }]; })()], hit: v.H,
        after: v.M ? (() => { const d = back.first(v), H2 = wallHit(v, d); return [[along(H2, 180 - d, 2.2), H2, v.H, t]]; })() : [[along(v.H, back.first(v), 2.6), v.H, t]],
      };
    },
    need: null,
    judge: (v, c) => {
      const d = back.first(v);
      const one = (step, w, ray, want) => part(step, near(ray, want), near(ray, want) ? null : rayCode(w, ray ?? v.out));
      const w1 = proofAt(v.H, O.norm(v.out + 180), v.theta); // geriye giden ışık da aynı yasaya uyar
      const parts = [one('birinci', { ...w1, in: O.norm(v.out + 180) }, c.r1, d)];
      if (v.M) parts.push(one('ikinci', { in: d, normal: O.facingNormal(d, 90), i: O.incidence(d, 90) }, c.r2, O.reflect(d, 90)));
      return { parts };
    },
    goal: (v) => (v.M ? { r1: back.first(v), r2: O.reflect(back.first(v), 90) } : { r1: back.first(v) }),
    proof: (v, c) => (v.M && near(c.r1, back.first(v)) ? proofAt(wallHit(v, back.first(v)), back.first(v), 90) : proofAt(v.H, O.norm(v.out + 180), v.theta)),
  };

  // ------------------------------------------------------------ 3 · Hangi pencere? Fener sönükken ışığın gideceği pencereyi bil
  /** Aynalardan geçen yol: her aynada gelen yön, sonunda çıkan yön. */
  const chain = (v) => { let dir = v.lamp[2]; const ins = []; for (const [, a] of v.m) { ins.push(dir); dir = O.reflect(dir, a); } return { ins, out: dir }; };
  /** İlk aynadaki gelme açısı için üç seçenek: doğrusu, yüzeyle yapılan açı ve bir komşusu. */
  const degs = (i) => { const set = new Set([i]); for (const x of [90 - i, i >= 45 ? i - 15 : i + 15, i + 30, i - 30]) if (set.size < 3 && x >= 0 && x <= 90) set.add(x); return [...set].sort((a, b) => a - b); };
  const gapDeg = (v) => Math.round(O.incidence(v.lamp[2], v.m[0][1]));
  const gap = {
    task: 'IZ-KAYIP', name: 'gap',
    // w: dört pencere (sırayla A, B, C, D); sol: ışığın gerçekten vardığı pencere.
    variants: [
      { sit: 'g', lamp: [0, 3.6, 0], m: [[[4.5, 3.6], 60]], w: [[6.9, 3.6], [4.5, 0.4], [5.018, 1.668], [3.3, 1.522]], sol: 3 },
      { sit: 'a', lamp: [0.5, 4, 0], m: [[[4.5, 4], 75], [[2.248, 2.7], 75]], w: [[4.086, 0.862], [4.848, 2.7], [2.248, 4.7], [-0.004, 1.4]], sol: 1 },
      { sit: 'b', lamp: [7, 1, 180], m: [[[4, 1], 60], [[5.5, 3.598], 45]], w: [[3.768, 4.598], [2.409, 4.426], [7, 1], [2.902, 2.098]], sol: 3 },
    ],
    init: () => ({ w: null, deg: null }),
    controls: (v, c) => [
      ...v.w.map((p, i) => ({ id: 'w', type: 'pick', value: i, at: [p[0], p[1] + 0.8], thing: p, label: 'pane', n1: 'ABCD'[i] })),
      ...degs(gapDeg(v)).map((d, k) => ({ id: 'deg', type: 'pick', value: d, at: [v.m[0][0][0] + (k - 1) * 0.95, v.m[0][0][1] + (v.m[0][0][1] > 2.5 ? 0.95 : -0.95)], text: 'deg', n1: d, label: 'deg', group: 'deg', on: c.deg === d })),
    ],
    scene: (v, c) => ({
      lamps: [lamp([v.lamp[0], v.lamp[1]], v.lamp[2])],
      tiles: [...v.m.map(([H, a], i) => mirror(`m${i + 1}`, H, a)), ...v.w.map((p, i) => target(`w${i}`, p, { look: 'obj_shop', tag: 'ABCD'[i] }))],
      items: [], hit: v.m[0][0],
    }),
    need: ['w', 'deg'],
    judge: (v, c) => ({ parts: [part('pencere', c.w !== null && lit(gap.scene(v, c)).lit.includes(`w${c.w}`), 'E_MIRROR'), part('aci', c.deg === gapDeg(v), 'E_ANGLE')] }),
    goal: (v) => ({ w: v.sol, deg: gapDeg(v) }),
    proof: (v, c) => {
      const k = c.deg === gapDeg(v) && v.m.length > 1 ? 1 : 0;
      return proofAt(v.m[k][0], chain(v).ins[k], v.m[k][1]);
    },
  };

  // ------------------------------------------------------------ 4 · Sahte ölçüm: yanlış tebeşirleri bul (iki de olabilir, hiç de)
  const stations = (list, bad, kind) => ({
    bad,
    items: list.map(([H, n, i, s], k) => {
      const a = O.norm(n + s * i), out = O.norm(n - s * i);
      const wrong = kind === 'surface' ? O.norm(n - s * (90 - i)) : O.norm(n - s * (i > 40 ? i - 22 : i + 22));
      return { H, normal: n, theta: O.norm(n - 90) % 180, i, in: O.norm(a + 180), out, claim: bad.includes(k) ? wrong : out };
    }),
  });
  const chalk = {
    task: 'IZ-SIL', name: 'chalk',
    variants: [
      { sit: 'g', ...stations([[[1.5, 4], 90, 30, 1], [[4, 1.9], 75, 60, 1], [[6.05, 4], 105, 35, -1]], [1], 'surface') },
      { sit: 'a', ...stations([[[1.5, 4], 105, 40, -1], [[4, 1.9], 90, 55, -1], [[6.05, 4], 75, 30, 1]], [0, 2], 'unequal') },
      { sit: 'b', ...stations([[[1.5, 4], 75, 60, 1], [[4, 1.9], 105, 25, -1], [[6.05, 4], 90, 35, -1]], [], 'surface') },
    ],
    // w: 0 = karar verilmedi, 1 = silindi (yenisi çizilecek), 2 = doğru bulundu.
    init: () => ({ w0: 0, w1: 0, w2: 0, r0: null, r1: null, r2: null }),
    controls: (v, c) => v.items.flatMap((it, i) => [
      { id: `w${i}`, type: 'pick', value: 1, at: [it.H[0] - 0.55, it.H[1] + 0.85], text: 'wipe', n1: i + 1, label: 'wipe', on: c[`w${i}`] === 1 },
      { id: `w${i}`, type: 'pick', value: 2, at: [it.H[0] + 0.55, it.H[1] + 0.85], text: 'keep', n1: i + 1, label: 'keep', on: c[`w${i}`] === 2 },
      ...(c[`w${i}`] === 1 ? [{ id: `r${i}`, type: 'ray', at: [it.H[0], it.H[1] - 0.85], pivot: it.H, from: it.in + 180, label: 'ray1' }] : []),
    ]),
    scene: (v, c) => ({
      lamps: v.items.map((it) => lamp(along(it.H, it.in + 180, 1.7), it.in)),
      tiles: v.items.map((it, i) => mirror(`m${i + 1}`, it.H, it.theta)),
      items: v.items.flatMap((it, i) => (c[`w${i}`] === 1 ? [] : [{ kind: 'claim', H: it.H, dir: it.claim, n: i + 1 }])),
      hit: v.items[0].H, normals: v.items.map((it) => ({ H: it.H, a: it.normal })),
    }),
    need: null,
    judge: (v, c) => ({ parts: [
      part('denetim', v.items.every((_, i) => c[`w${i}`] === (v.bad.includes(i) ? 1 : 2)), 'E_CHECK'),
      ...v.bad.map((i) => rayPart(`yansiyan${i + 1}`, v.items[i].H, v.items[i].in, v.items[i].theta, c[`r${i}`])),
    ] }),
    goal: (v) => Object.fromEntries(v.items.flatMap((it, i) => (v.bad.includes(i) ? [[`w${i}`, 1], [`r${i}`, it.out]] : [[`w${i}`, 2]]))),
    proof: (v, c) => {
      const i = [0, 1, 2].find((n) => c[`w${n}`] !== (v.bad.includes(n) ? 1 : 2) || (v.bad.includes(n) && !near(c[`r${n}`], v.items[n].out))) ?? 0;
      return { H: v.items[i].H, normal: v.items[i].normal, i: v.items[i].i, in: v.items[i].in, mat: null };
    },
  };

  // ------------------------------------------------------------ 5 · Çırağın notu: açıyı nereden ölçmüş?
  // g: sağdaki uçtan, a: öbür uçtan, b: normalden ölçülmüş not.
  const noteV = (sit, theta, s, H) => {
    const normal = O.norm(theta + 90);
    const lampAt = sit === 'g' ? theta + s : sit === 'a' ? theta + 180 - s : normal + s;
    return { sit, theta, s, H, normal, lamp: O.norm(lampAt), red: sit === 'a' ? O.norm(theta + 180) : theta };
  };
  const lampDir = (v, c) => O.norm(v.normal - 80 + 5 * c.l);
  const note = {
    task: 'IZ-NOT', name: 'note',
    variants: [noteV('g', 0, 20, [4, 4]), noteV('a', 30, 30, [3.6, 3.6]), noteV('b', 150, 50, [4, 2.6])],
    init: () => ({ l: 16, ray: null }),
    controls: (v, c) => [
      { id: 'l', type: 'slide', n: 33, at: along(v.H, lampDir(v, c), 3.4).map((q, i) => Math.max(0, Math.min(i ? 5 : 7, q))), icons: ['⟲', '⟳'], label: 'lamp', icon: 'lamp', thing: along(v.H, lampDir(v, c), 2.6),
        drag: (x, y) => { let best = 16; for (let n = 0; n < 33; n++) if (O.diff(O.angleOf(x - v.H[0], y - v.H[1]), v.normal - 80 + 5 * n) < O.diff(O.angleOf(x - v.H[0], y - v.H[1]), v.normal - 80 + 5 * best)) best = n; return best; } },
      { id: 'ray', type: 'ray', at: along(v.H, v.normal + 180, 1.15), pivot: v.H, from: lampDir(v, c), label: 'ray1', icon: 'pen' },
    ],
    scene: (v, c) => ({
      lamps: [lamp(along(v.H, lampDir(v, c), 2.6), lampDir(v, c) + 180)],
      tiles: [mirror('m1', v.H, v.theta)],
      items: [{ kind: 'redend', H: v.H, a: v.red }, { kind: 'protractor', H: v.H, normal: v.normal }, { kind: 'normal', H: v.H, a: v.normal }], hit: v.H,
      reveal: along(v.H, O.reflect(lampDir(v, c) + 180, v.theta), 2.3), revealLook: 'kediler',
    }),
    need: null,
    judge: (v, c) => {
      const d = lampDir(v, c), lampOk = d === v.lamp;
      const code = v.sit === 'b' ? 'E_ANGLE' : O.diff(O.diff(d, v.normal), v.s) <= TOL ? 'E_SURFACE' : 'E_ANGLE';
      return { parts: [part('lamba', lampOk, code), rayPart('yansiyan', v.H, d + 180, v.theta, c.ray)] };
    },
    goal: (v) => ({ l: Math.round((((v.lamp - v.normal + 80 + 360) % 360)) / 5), ray: O.reflect(v.lamp + 180, v.theta) }),
    proof: (v) => ({ H: v.H, normal: v.normal, i: O.diff(v.lamp, v.normal), in: O.norm(v.lamp + 180), mat: null }),
  };

  // ------------------------------------------------------------ 6 · İki ev, tek ayna
  const two = (sit, H, theta, dirs, ys, startA) => ({ sit, H, theta, dirs, ys, start: startA,
    lamps: dirs.map((d) => along(H, d + 180, 2.7)), windows: dirs.map((d) => along(H, O.reflect(d, theta), 1.6)) });
  const pair = {
    task: 'IZ-ORTAK', name: 'pair',
    variants: [
      two('g', [4, 2.6], 30, [60, 150], null, 60),
      two('a', [4, 3], 90, [30, 300], [2, 3, 4], 165),
      { ...two('b', [4, 3.6], 150, [180, 270], null, 30), one: true },
    ],
    at: (v, c) => (v.ys ? [v.H[0], v.ys[c.y]] : v.H),
    init: (v) => ({ m: v.start, ...(v.ys ? { y: 0 } : {}), ...(v.one ? { ray: null } : {}) }),
    controls: (v, c) => {
      const H = pair.at(v, c);
      return [
        { id: 'm', ...angle(), at: [H[0] - 1.1, H[1] + 0.2], pivot: H, thing: H, label: 'mirror' },
        ...(v.ys ? [{ id: 'y', type: 'slide', n: v.ys.length, at: [H[0] + 1.15, H[1] + 0.2], drag: (x, y) => v.ys.reduce((b, q, i) => (Math.abs(q - y) < Math.abs(v.ys[b] - y) ? i : b), 0), icons: ['▲', '▼'], flip: true, label: 'height', thing: H }] : []),
        ...(v.one ? [{ id: 'ray', type: 'ray', at: [H[0] + 0.3, H[1] + 0.95], pivot: H, from: v.dirs[1] + 180, label: 'ray2' }] : []),
      ];
    },
    scene: (v, c) => {
      const H = pair.at(v, c);
      return {
        lamps: v.lamps.map((l, i) => lamp(l, v.dirs[i], v.one && i === 1 ? { off: true } : {})),
        tiles: [mirror('m1', H, c.m), ...v.windows.map((w, i) => target(i ? 'goal2' : 'goal', w, { look: i ? 'saat' : 'firin' }))],
        items: v.ys ? [{ kind: 'walk', pts: v.ys.map((y) => [v.H[0], y]) }] : [], hit: H,
      };
    },
    need: null,
    judge: (v, c) => {
      const sc = pair.scene(v, c);
      if (v.one) {
        const only = lit({ ...sc, lamps: sc.lamps.slice(0, 1) }).lit.includes('goal');
        return { parts: [part('ayna', only, 'E_MIRROR'), rayPart('ikinci', pair.at(v, c), v.dirs[1], c.m, c.ray)] };
      }
      const got = lit(sc).lit;
      return { parts: [part('ayna', got.includes('goal') && got.includes('goal2'), 'E_MIRROR')] };
    },
    goal: (v) => (v.ys ? { y: v.ys.indexOf(v.H[1]), m: v.theta } : v.one ? { m: v.theta, ray: O.reflect(v.dirs[1], v.theta) } : { m: v.theta }),
    proof: (v, c) => proofAt(pair.at(v, c), v.dirs[0], drawnAngle(v.dirs[0], c.m, v.theta)),
  };

  const LIST = [back, gap, chalk, note, pair, rail, peri, path, repair, witness, data, fair, foil, water, guards, glare, hunt, casefile, lab];
  const CASES = Object.fromEntries(LIST.map((k) => [k.name, k]));

  /** Bir denetimin bir adımlık yeni değeri (eylem kimliği `c-<id>-<l|r|t|sayı>`). */
  function act(k, v, c, id) {
    const [, key, how] = id.split('-');
    const ctl = k.controls(v, c).find((q) => q.id === key && (q.type !== 'pick' || String(q.value) === how));
    if (!ctl) return false;
    if (ctl.type === 'record') {
      const i = (c.i + 1) * 10;
      if (!c.rows.some((r) => r.i === i)) c.rows.push({ i, r: i });
      return true;
    }
    if (ctl.type === 'pick') {
      if (c[key] !== ctl.value) {
        c[key] = ctl.value;
        if (key === 'which' && 'a' in c) c.a = k.start(v, c);
        if (key === 'which' && 'ray' in c) c.ray = null;
        if (key === 'surf') { c.k0 = 0; c.k1 = 0; c.k2 = 0; }
        if (/^w\d$/.test(key)) c[`r${key[1]}`] = null;
      }
      (c.touched ||= {})[key] = 1;
      return true;
    }
    if (ctl.type === 'save') { c[key] = c[key] ? 0 : 1; c.m1 = 90; c.m2 = 90; c.touched = c[key] ? { built: 1 } : {}; return true; }
    if (ctl.type === 'toggle') { c[key] = c[key] ? 0 : 1; (c.touched ||= {})[key] = 1; return true; }
    if (ctl.type === 'cycle') { c[key] = c[key] === null ? 0 : (c[key] + 1) % 3; (c.touched ||= {})[key] = 1; return true; }
    const plus = how === 'l';
    if (ctl.type === 'ray') {
      const base = c[key] ?? snap5(ctl.from);
      c[key] = O.norm(base + (plus ? 5 : -5));
      if (key === 'r1') c.r2 = null;
    } else if (ctl.type === 'slide') c[key] = Math.max(0, Math.min(ctl.n - 1, c[key] + (plus ? 1 : -1)));
    else if (ctl.clamp) c[key] = Math.max(0, Math.min(ctl.mod - 1, c[key] + (plus ? ctl.step : -ctl.step)));
    else c[key] = (c[key] + (plus ? ctl.step : -ctl.step) + ctl.mod) % ctl.mod;
    if (key === 'i' && 'ray' in c && !('rows' in c)) c.ray = null;
    (c.touched ||= {})[key] = 1;
    return true;
  }
  /** Şu an basılabilecek denetim eylemleri. */
  function actions(k, v, c) {
    const out = [];
    for (const q of k.controls(v, c)) {
      if (q.type === 'pick') out.push(`c-${q.id}-${q.value}`);
      else if (q.type === 'toggle' || q.type === 'record' || q.type === 'cycle' || q.type === 'save') out.push(`c-${q.id}-t`);
      else out.push(`c-${q.id}-l`, `c-${q.id}-r`);
    }
    return out;
  }
  /** Gerekli adımlar ve hangisinin yapıldığı. */
  function steps(k, v, c) {
    const t = c.touched || {};
    if (k.name === 'back') return v.M ? [{ key: 'ray1', done: c.r1 !== null }, { key: 'ray2', done: c.r2 !== null }] : [{ key: 'ray1', done: c.r1 !== null }];
    if (k.name === 'gap') return [{ key: 'pane', done: c.w !== null }, { key: 'angle', done: c.deg !== null }];
    if (k.name === 'chalk') { const n = [0, 1, 2].filter((i) => c[`w${i}`]).length, w = [0, 1, 2].filter((i) => c[`w${i}`] === 1); return [{ key: 'decide', done: n === 3, n: `${n}/3` }, { key: 'redraw', done: n === 3 && w.every((i) => c[`r${i}`] !== null) }]; }
    if (k.name === 'note') return [{ key: 'lamp', done: !!t.l }, { key: 'ray1', done: c.ray !== null }];
    if (k.name === 'pair') return [...(v.ys ? [{ key: 'height', done: !!t.y }] : []), { key: 'mirror', done: !!t.m }, ...(v.one ? [{ key: 'ray2', done: c.ray !== null }] : [])];
    if (k.name === 'data') return [{ key: 'measure', done: c.rows.length >= v.need, n: `${Math.min(c.rows.length, v.need)}/${v.need}` }, { key: v.back ? 'rayIn' : 'ray1', done: c.ray !== null }];
    if (k.name === 'path') return [{ key: 'ray1', done: c.r1 !== null }, { key: 'ray2', done: c.r2 !== null }];
    if (k.name === 'foil') return [0, 1, 2].map((i) => (v.mode === 'match' ? { key: `match${i + 1}`, done: c[`s${i}`] !== null } : { key: `facet${i + 1}`, done: !!t[`a${i}`] }));
    if (k.name === 'glare') return v.fixed ? [{ key: 'surface', done: c.glass !== null }, { key: 'who', done: v.walkers.some((_, i) => t[`k${i}`]) }] : [{ key: 'window', done: !!t.a }, { key: 'ray1', done: c.ray !== null }];
    if (k.name === 'guards') return [{ key: 'surface', done: c.surf !== null }, { key: 'who', done: [0, 1, 2].some((i) => t[`k${i}`]) }];
    if (k.name === 'hunt') { const n = [0, 1, 2, 3].filter((i) => c[`b${i}`]).length; return [{ key: 'sort', done: n === 4, n: `${n}/4` }]; }
    if (k.name === 'casefile') return [{ key: 'surface', done: c.which !== null }, ...(c.which !== null && v.win !== 'wide' && v.spots[c.which][2] ? [] : [{ key: 'ray1', done: c.ray !== null }])];
    if (k.name === 'water') return [...[0, 1, 2].map((i) => ({ key: `spot${i + 1}`, done: !!t[`s${i}`] })), ...(v.sluice ? [{ key: 'sluice', done: !!c.calm }] : [])];
    if (k.name === 'repair') return [{ key: 'pick', done: c.which !== null }, { key: 'turn', done: !!t.a }];
    if (k.name === 'peri') return [{ key: 'mirror1', done: !!t.m1 }, { key: 'mirror2', done: !!t.m2 }];
    if (k.name === 'rail') return [{ key: 'lamp', done: !!t.pos }, { key: 'aim', done: !!t.aim }];
    if (k.name === 'fair') return [{ key: 'aim', done: !!t.i }, { key: 'ray1', done: c.ray !== null }];
    if (k.name === 'witness') return [{ key: 'witness', done: !!t.w }];
    if (k.name === 'lab') return [{ key: 'build', done: !!c.built }, { key: 'mirror1', done: !!c.built && !!t.m1 }];
    return [{ key: 'window', done: !!t.t }, { key: 'mirror1', done: !!t.m1 }];
  }
  /** Fener yakılabilir mi: gerekli adımlar yapıldı mı? */
  const ready = (k, v, c) => {
    if (k.name === 'chalk') return [0, 1, 2].every((i) => c[`w${i}`] === 2 || (c[`w${i}`] === 1 && c[`r${i}`] !== null));
    if (k.name === 'pair') return !!(c.touched?.m) && (!v.one || c.ray !== null);
    if (k.name === 'rail') return !!(c.touched?.pos || c.touched?.aim);
    if (k.name === 'peri') return !!(c.touched?.m1 || c.touched?.m2 || c.touched?.y);
    if (k.name === 'guards') return c.surf !== null && [0, 1, 2].some((i) => c.touched?.[`k${i}`]);
    if (k.name === 'glare' && v.fixed) return c.glass !== null;
    if (k.name === 'lab') return !!(c.built && c.touched?.m1 && (!v.two || c.touched?.m2));
    // Pürüzlü yüzey seçilince çizilecek tek bir yol yoktur; o cevap da yakılıp açıklanır.
    if (k.name === 'casefile') return c.which !== null && (c.ray !== null || (v.win !== 'wide' && v.spots[c.which][2]));
    if (k.name === 'water') return [0, 1, 2].every((i) => c.touched?.[`s${i}`]);
    return steps(k, v, c).every((s) => s.done);
  };
  /** Doğrulama tanığı: hedef değerlere götüren bir sonraki eylem. */
  function next(k, v, c) {
    const controls = k.controls(v, c);
    if (k.name === 'data' && c.rows.length < v.need) return c.rows.some((r) => r.i === (c.i + 1) * 10) ? (c.i < 6 ? 'c-i-l' : 'c-i-r') : 'c-rec-t';
    if (k.name === 'hunt') {
      const i = v.items.findIndex((s, n) => c[`b${n}`] !== (SMOOTH[s] ? 1 : 2));
      if (i < 0) return 'light';
      return c.test !== i ? `c-test-${i}` : `c-b${i}-${SMOOTH[v.items[i]] ? 1 : 2}`;
    }
    const goal = k.goal(v, c);
    for (const [key, want] of Object.entries(goal)) {
      const q = controls.find((x) => x.id === key && (x.type !== 'pick' || x.value === want));
      if (!q) continue;
      if (q.type === 'pick') { if (c[key] !== want) return `c-${key}-${want}`; continue; }
      if (q.type === 'toggle' || q.type === 'cycle' || q.type === 'save') { if (c[key] !== want) return `c-${key}-t`; continue; }
      if (q.type === 'ray') {
        const base = c[key] ?? snap5(q.from);
        if (base === want) { if (c[key] === null) return `c-${key}-l`; continue; }
        return O.norm(want - base) <= 180 ? `c-${key}-l` : `c-${key}-r`;
      }
      if (c[key] === want) continue;
      if (q.type === 'slide' || q.clamp) return `c-${key}-${want > c[key] ? 'l' : 'r'}`;
      return `c-${key}-${(want - c[key] + q.mod) % q.mod <= q.mod / 2 ? 'l' : 'r'}`;
    }
    // Hedef zaten kurulu ama adım sayılmadıysa bir kez dokun.
    if (!ready(k, v, c)) {
      const s = steps(k, v, c).find((x) => !x.done);
      const q = controls.find((x) => x.label === s?.key) || controls.find((x) => x.type !== 'pick');
      if (q?.type === 'toggle') return `c-${q.id}-t`;
      if (q) return `c-${q.id}-l`;
    }
    return 'light';
  }

  window.ISIK_CASES = { waterLine, CASES, LIST, act, actions, steps, ready, next, lit, edge, along, SMOOTH };
})();
