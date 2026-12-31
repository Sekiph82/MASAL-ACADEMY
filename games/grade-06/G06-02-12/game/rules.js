// Işık Dedektifi (G06-02-12) — saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// Işın hesabı optics.js'tedir (Solstice Crypt'ten taşındı). Açılar: derece, 0 = sağ, saat yönünün tersine.
// Ölçme kuralı: lamba yakılmadan önce öğrenci yolu çizer, aynayı ya da lambayı kurar. Yanlış yakıştan sonra nedeni
// bulur (1. izde cümle, sonraki izlerde doğru normali kendisi çizer) ve aynı beceri yeni bir düzenle gelir.
(() => {
  const O = window.ISIK_OPTICS;
  const GAME = 'G06-02-12';
  const COLS = 8, ROWS = 6;
  const RAY_STEP = 5, MIRROR_STEP = 15, TOL = 6, NORMAL_TOL = 10;
  const PHASES = ['guided', 'guided', 'guided', 'independent', 'independent', 'transfer'];
  const LEVELS = PHASES.map((phase, i) => ({ id: `${GAME}-L0${i + 1}`, n: i + 1, phase }));
  const L1 = LEVELS[0].id;
  const ERROR_TO_LEVEL = { E_NORMAL: L1, E_SURFACE: L1, E_SAME_SIDE: L1, E_BEHIND: L1, E_ANGLE: LEVELS[1].id, E_MIRROR: LEVELS[2].id, E_CHECK: LEVELS[3].id, E_REASON: L1 };

  // ============================================================ İÇERİK
  // help: turun baştan açık yardımı (1 = normal ya da açıölçer görünür), 0 = tek başına.
  const PLAN = [
    [{ k: 'ornek', task: 'IZ-ORNEK' }, { k: 'tahmin', task: 'IZ-TAHMIN', place: 'firin' }, { k: 'normal', task: 'IZ-NORMAL', place: 'saat' }, { k: 'kur', task: 'IZ-KUR', place: 'kediler' }],
    [{ k: 'geri', task: 'IZ-GERI', place: 'tekne', help: 1 }, { k: 'geri', task: 'IZ-GERI', place: 'tekne' }],
    [{ k: 'kayip', task: 'IZ-KAYIP', place: 'saat', help: 1 }, { k: 'kayip', task: 'IZ-KAYIP', place: 'saat' }],
    [{ k: 'sil', task: 'IZ-SIL', place: 'firin', help: 1 }, { k: 'sil', task: 'IZ-SIL', place: 'firin' }],
    [{ k: 'not', task: 'IZ-NOT', place: 'kediler', help: 1 }, { k: 'not', task: 'IZ-NOT', place: 'kediler' }],
    [{ k: 'ortak', task: 'IZ-ORTAK', place: 'firin', help: 1 }, { k: 'ortak', task: 'IZ-ORTAK', place: 'firin' }],
  ];
  const AIM = ['tahmin', 'normal', 'geri', 'sil', 'not'];
  const BUILD = ['kur', 'kayip', 'ortak'];

  const along = (p, a, d) => [p[0] + O.vec(a).x * d, p[1] + O.vec(a).y * d];
  // Tek ayna: in = ışığın gidiş yönü, i = gelme açısı, s = gelen ışının normalin hangi yanında olduğu, H = aynadaki nokta.
  const single = (dirIn, i, s, H) => {
    const normal = O.norm(dirIn + 180 + s * i);
    return { in: dirIn, i, theta: O.norm(normal - 90) % 180, normal, out: O.norm(dirIn + 180 + 2 * s * i), H };
  };
  // Aynayı kur: her lamba aynaya gider, hedef yansıyan yolun üstündedir.
  const one = (dirs, theta, H, startOff, far = 2.3, near = 2.4) => ({
    lamps: dirs.map((d) => [...along(H, d + 180, near), d]), m: [H], targets: dirs.map((d) => along(H, O.reflect(d, theta), far)),
    walls: [], sol: [theta], start: [(theta + startOff) % 180],
  });
  // Kömür'ün tebeşirleri: üç ayna, biri yanlış. a = lambanın aynaya göre yönü, n = normal; claim = tebeşirdeki yol.
  const stations = (list, bad, kind) => ({
    bad,
    items: list.map(([H, n, i, s], k) => {
      const a = O.norm(n + s * i), out = O.norm(n - s * i);
      const wrong = kind === 'surface' ? O.norm(n - s * (90 - i)) : O.norm(n - s * (i > 40 ? i - 22 : i + 22));
      return { H, normal: n, theta: O.norm(n - 90) % 180, i, in: O.norm(a + 180), out, claim: k === bad ? wrong : out };
    }),
  });
  // Çırağın notu: theta = kırmızı ucun yönü, s = o uç ile gelen ışın arasındaki açı.
  const note = (theta, s, H) => ({ theta, s, H, normal: O.norm(theta + 90), lamp: O.norm(theta + s) });

  const VARIANTS = {
    tahmin: [single(0, 30, -1, [4, 3]), single(270, 60, 1, [4.6, 2.6]), single(180, 35, -1, [3, 2]), single(0, 60, 1, [3, 1.5])],
    normal: [single(90, 25, -1, [4, 1.6]), single(0, 65, 1, [3, 1.2]), single(180, 40, 1, [3.4, 3.6]), single(270, 55, -1, [2.4, 3])],
    kur: [
      { lamps: [[0, 4, 0]], m: [[3, 4], [4.73, 1]], targets: [[6.98, 2.3]], walls: [[5, 3.2]], sol: [30, 15], start: [90, 135] },
      { lamps: [[1, 0, 270]], m: [[1, 3], [3.6, 1.5]], targets: [[5.1, 4.1]], walls: [[3.05, 3.55]], sol: [150, 165], start: [60, 45] },
      { lamps: [[7, 0.8, 180]], m: [[3.8, 0.8], [1.95, 4]], targets: [[4.95, 4]], walls: [[4.4, 2.4]], sol: [30, 120], start: [120, 45] },
      { lamps: [[6, 5, 90]], m: [[6, 1.8], [3.4, 0.3]], targets: [[1.9, 2.9]], walls: [[3.95, 2.35]], sol: [120, 15], start: [30, 105] },
    ],
    geri: [single(300, 30, 1, [3.6, 3.6]), single(230, 55, -1, [4, 2.6]), single(40, 25, 1, [3.6, 1.8]), single(140, 65, -1, [3.8, 2.6])],
    kayip: [one([0], 60, [4, 3.6], 45), one([270], 30, [2.6, 3.4], 75), one([180], 105, [3.4, 2], 60), one([90], 150, [4.6, 2.2], 105)],
    sil: [
      stations([[[1.5, 4], 90, 30, 1], [[4, 1.9], 75, 60, 1], [[6.05, 4], 105, 35, -1]], 1, 'surface'),
      stations([[[1.5, 4], 105, 40, -1], [[4, 1.9], 90, 55, -1], [[6.05, 4], 75, 30, 1]], 2, 'unequal'),
      stations([[[1.5, 4], 75, 60, 1], [[4, 1.9], 105, 25, -1], [[6.05, 4], 90, 35, -1]], 0, 'surface'),
      stations([[[1.5, 4], 90, 55, 1], [[4, 1.9], 90, 30, -1], [[6.05, 4], 105, 50, -1]], 1, 'unequal'),
    ],
    not: [note(0, 20, [4, 4]), note(150, 60, [4, 2.6]), note(30, 70, [3.4, 3.8]), note(165, 25, [4.4, 3.4])],
    // İki ışın da tek aynanın iki yanından gelir; lambalar uzakta, pencereler yakında durur.
    ortak: [one([60, 150], 30, [4, 2.6], 30, 1.6, 2.7), one([180, 270], 150, [4, 3.6], 60, 1.6, 2.7), one([30, 300], 90, [4, 3], 75, 1.6, 2.7), one([0, 270], 60, [4, 3.6], 105, 1.6, 2.7)],
  };
  // Neden seçenekleri (yalnız 1. iz): yanlışın gerçek nedeni ile o çizim için doğru OLMAYAN iki cümle.
  const RAY_REASONS = ['surface', 'side', 'behind', 'unequal'];

  // ============================================================ MOTOR
  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const round = (S) => PLAN[S.level][S.round];
  const levelOf = (S) => LEVELS[S.level];
  const variant = (S) => {
    const k = round(S).k;
    return k === 'ornek' ? null : VARIANTS[k][S.order[k][S.vi % VARIANTS[k].length]];
  };
  const emit = (S, type, payload) => S.events.push({ type, payload });
  /** Çizim turlarında doğru cevap: hit noktasında normal, i, verilen ışın yönü (in) ve çizilecek yön (out). */
  function answer(S) {
    const v = variant(S), k = round(S).k;
    if (k === 'tahmin' || k === 'normal') return v;
    // Tersten: verilen yol hedefe giden ışın, çizilecek olan lambaya giden yol.
    if (k === 'geri') return { H: v.H, normal: v.normal, i: v.i, theta: v.theta, in: O.norm(v.out + 180), out: O.norm(v.in + 180) };
    if (k === 'sil') return v.items[S.wiped ?? v.bad];
    if (k === 'not') return { H: v.H, normal: v.normal, i: O.diff(S.lampA, v.normal), theta: v.theta, in: O.norm(S.lampA + 180), out: O.norm(2 * v.normal - S.lampA) };
    return null;
  }
  const mirrorOk = (v, k, a) => (a - v.sol[k] + 360) % 180 === 0;
  /** Kanıt adımında normali çizilecek ayna ve doğru normal. */
  function proof(S) {
    const v = variant(S), k = round(S).k;
    if (AIM.includes(k)) { const w = k === 'sil' ? v.items[v.bad] : answer(S); return { H: w.H, normal: w.normal, i: w.i }; }
    const m = v.m.length > 1 && mirrorOk(v, 0, S.mirrors[0]) ? 1 : 0;
    const inDir = m === 0 ? v.lamps[0][2] : O.reflect(v.lamps[0][2], v.sol[0]);
    return { H: v.m[m], normal: O.facingNormal(inDir, v.sol[m]), i: O.incidence(inDir, v.sol[m]), m };
  }

  /** Sahnenin optik tarifi: lambalar ve karolar. */
  function scene(S) {
    const k = round(S).k, base = { cols: COLS, rows: ROWS };
    const lamp = (p, dir) => ({ x: p[0], y: p[1], dir: O.norm(dir) });
    const mirror = (id, H, angle) => ({ type: 'mirror', id, x: H[0], y: H[1], angle });
    const target = (id, p) => ({ type: 'target', id, x: p[0], y: p[1] });
    let lamps = [], tiles = [], hit = null, reveal = null;
    if (k === 'ornek') {
      lamps = [lamp(along([4, 3], 180, 2.7), 0)];
      tiles = [mirror('m1', [4, 3], S.exTheta)];
    } else if (BUILD.includes(k)) {
      const v = variant(S);
      lamps = v.lamps.map((l) => lamp(l, l[2]));
      tiles = [...v.m.map((H, i) => mirror(`m${i + 1}`, H, S.mirrors[i])), ...v.walls.map((w, i) => ({ type: 'wall', id: `w${i}`, x: w[0], y: w[1] })),
        ...v.targets.map((p, i) => target(i ? `goal${i + 1}` : 'goal', p))];
    } else if (k === 'sil') {
      const v = variant(S);
      lamps = v.items.map((it) => lamp(along(it.H, it.in + 180, 1.7), it.in));
      tiles = v.items.map((it, i) => mirror(`m${i + 1}`, it.H, it.theta));
      hit = v.items[S.wiped ?? v.bad].H;
    } else if (k === 'geri') {
      const v = variant(S);
      // Lamba, çizilen yolun ucunda durur ve aynaya bakar; çizilmeden önce yoktur.
      if (S.ray !== null) lamps = [lamp(along(v.H, S.ray, 2.6), S.ray + 180)];
      tiles = [mirror('m1', v.H, v.theta), target('goal', along(v.H, v.out, 2.4))];
      hit = v.H;
    } else if (k === 'not') {
      const v = variant(S), a = S.lampA;
      lamps = [lamp(along(v.H, a, 2.6), a + 180)];
      tiles = [mirror('m1', v.H, v.theta)];
      hit = v.H;
      reveal = along(v.H, O.reflect(a + 180, v.theta), 2.3);
    } else {
      const v = variant(S);
      lamps = [lamp(along(v.H, v.in + 180, 2.6), v.in)];
      tiles = [mirror('m1', v.H, v.theta)];
      hit = v.H;
      reveal = along(v.H, v.out, 2.2);
    }
    if (!hit) { const m = tiles.find((x) => x.type === 'mirror'); hit = [m.x, m.y]; }
    if (S.stage === 'evidence') hit = proof(S).H;
    if (reveal) reveal = [Math.min(7, Math.max(0, reveal[0])), Math.min(5, Math.max(0, reveal[1]))];
    return { ...base, lamps, lamp: lamps[0] ?? null, tiles, hit: { x: hit[0], y: hit[1] }, reveal: reveal ? { x: reveal[0], y: reveal[1] } : null };
  }
  /** Bütün lambaların izi birlikte. */
  function traceAll(sc) {
    const out = { traces: [], bounces: [], lit: [] };
    for (const l of sc.lamps) {
      const t = O.trace({ ...sc, lamp: l });
      out.traces.push(t); out.bounces.push(...t.bounces);
      for (const id of t.lit) if (!out.lit.includes(id)) out.lit.push(id);
    }
    return out;
  }
  const solvedBuild = (S) => { const sc = scene(S), lit = traceAll(sc).lit; return sc.tiles.filter((x) => x.type === 'target').every((x) => lit.includes(x.id)); };

  const rayOk = (v, ray) => ray !== null && O.diff(ray, v.out) <= TOL;
  const normalOk = (v, n) => n !== null && Math.min(O.diff(n, v.normal), O.diff(n + 180, v.normal)) <= NORMAL_TOL;
  /** Çizilen ışın için hangi cümleler doğru? (neden sorusu ve hata kodu buradan) */
  function rayFacts(v, ray) {
    const n = O.vec(v.normal), r = O.vec(ray);
    const fromNormal = O.diff(ray, v.normal);
    const back = O.vec(v.in + 180);
    const side = (u) => Math.sign(n.x * u.y - n.y * u.x);
    const front = n.x * r.x + n.y * r.y > 0;
    return {
      behind: !front,
      side: front && side(r) === side(back) && fromNormal > TOL,
      surface: front && Math.abs(fromNormal - (90 - v.i)) <= TOL && side(r) !== side(back),
      unequal: Math.abs(fromNormal - v.i) > TOL,
    };
  }
  const primaryReason = (f) => (f.behind ? 'behind' : f.side ? 'side' : f.surface ? 'surface' : 'unequal');
  const CODE = { surface: 'E_SURFACE', side: 'E_SAME_SIDE', behind: 'E_BEHIND', unequal: 'E_ANGLE' };

  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) S.errors[errorCode] = (S.errors[errorCode] || 0) + 1;
    emit(S, 'attempt', { levelId: levelOf(S).id, taskId: round(S).task, stepId, correct, errorCode: correct ? null : errorCode, hintLevel: S.hint, response: String(response).slice(0, 60) });
  }

  function setup(S, extra) {
    S.ray = null; S.normal = null; S.turns = 0; S.last = null; S.why = null; S.wiped = null; S.moved = false;
    const r = round(S), k = r.k;
    S.hint = (r.help || 0) + (extra ? 1 : 0);
    S.stage = k === 'ornek' ? 'ex-dark' : BUILD.includes(k) ? 'build' : 'aim';
    S.tool = k === 'normal' ? 'normal' : 'ray';
    if (BUILD.includes(k)) S.mirrors = variant(S).start.slice();
    if (k === 'not') S.lampA = variant(S).normal;
    if (extra) emit(S, 'hint_used', { levelId: levelOf(S).id, taskId: r.task, hintLevel: S.hint });
  }

  const canLight = (S) => {
    const k = round(S).k;
    if (BUILD.includes(k)) return S.turns > 0;
    if (S.ray === null) return false;
    if (k === 'normal') return S.normal !== null;
    if (k === 'sil') return S.wiped !== null;
    if (k === 'not') return S.moved;
    return true;
  };

  /** Şu anki kurulum doğru mu? Yanlışsa ilk yanlışın nedeni. */
  function judge(S) {
    const v = variant(S), k = round(S).k;
    if (BUILD.includes(k)) {
      const bad = v.sol.map((_, i) => !mirrorOk(v, i, S.mirrors[i]));
      return { ok: solvedBuild(S), why: bad.length > 1 ? (bad[0] && bad[1] ? 'both' : bad[0] ? 'm1' : 'm2') : 'm1' };
    }
    const w = answer(S);
    const nOk = k !== 'normal' || normalOk(w, S.normal);
    const rOk = rayOk(w, S.ray);
    const lampOk = k !== 'not' || O.diff(S.lampA, v.lamp) <= TOL;
    const wipeOk = k !== 'sil' || S.wiped === v.bad;
    const facts = rayFacts(w, S.ray);
    const why = !wipeOk ? 'check' : !lampOk ? 'lamp' : !nOk ? 'normal' : primaryReason(facts);
    return { ok: nOk && rOk && lampOk && wipeOk, why, nOk, rOk, lampOk, wipeOk, facts, w };
  }

  function light(S) {
    const r = round(S), k = r.k, v = variant(S), j = judge(S);
    if (BUILD.includes(k)) attempt(S, 'ayna', j.ok, 'E_MIRROR', `a=${S.mirrors.join('/')}`);
    else {
      if (k === 'normal') attempt(S, 'normal', j.nOk, 'E_NORMAL', `n=${S.normal};g=${j.w.normal}`);
      if (k === 'sil') attempt(S, 'denetim', j.wipeOk, 'E_CHECK', `sildi=${S.wiped + 1}`);
      if (k === 'not') attempt(S, 'lamba', j.lampOk, O.diff(O.diff(S.lampA, v.normal), v.s) <= TOL ? 'E_SURFACE' : 'E_ANGLE', `lamba=${S.lampA};s=${v.s}`);
      attempt(S, 'yansiyan', j.rOk, j.rOk ? null : CODE[primaryReason(j.facts)], `ray=${S.ray};i=${j.w.i}`);
    }
    // Kanıt defteri: her yakışta ölçülen açılar yazılır (FB.6.4.2 veri kaydı).
    for (const b of traceAll(scene(S)).bounces) S.records.push({ i: Math.round(b.incidence), r: Math.round(b.incidence) });
    S.records = S.records.slice(-12);
    const key = `${S.level}.${S.round}`;
    if (!S.stats[key]) S.stats[key] = { correct: j.ok, independent: j.ok && S.hint === 0 };
    S.last = { ok: j.ok, why: j.ok ? null : j.why, nOk: j.nOk !== false };
    S.stage = 'shown';
    S.lit += 1;
    const i = BUILD.includes(k) ? 0 : j.w.i;
    if (j.ok) S.feedback = { key: S.hint > (r.help || 0) ? 'fb.okHelp' : `fb.ok.${k}`, vars: { i, s: v.s }, tone: 'ok' };
    else if (S.level === 0) S.feedback = { key: BUILD.includes(k) ? 'fb.miss.kur' : `fb.miss.${j.why}`, vars: { i, s: 90 - i }, tone: 'warn' };
    else {
      S.stage = 'evidence';
      S.last.normalStart = null; S.normal = null;
      S.feedback = { key: BUILD.includes(k) ? `fb.miss.${k}` : `fb.miss.${k}.${j.why === 'check' || j.why === 'lamp' ? j.why : 'ray'}`, vars: { s: v.s }, tone: 'warn' };
    }
  }
  function whyOptions(S, t) {
    const why = S.last.why, k = round(S).k;
    if (k === 'kur') return shuffle(t, ['m1', 'm2', 'both']);
    let pool = RAY_REASONS.concat(k === 'normal' ? ['normal'] : []);
    const truth = { ...rayFacts(variant(S), S.ray), normal: !S.last.nOk };
    pool = shuffle(t, pool.filter((x) => x !== why && !truth[x])).slice(0, 2);
    return shuffle(t, [why, ...pool]);
  }

  function nextStep(S) {
    const r = round(S), k = r.k;
    if (k === 'ornek') {
      emit(S, 'tutorial_completed', { levelId: levelOf(S).id });
      S.round = 1; S.vi = 0; setup(S, false);
      S.feedback = { key: 'fb.start.tahmin', tone: 'info' };
      return;
    }
    const ok = S.last.ok, helped = S.hint > (r.help || 0);
    if (ok && !helped) {
      S.solved.push(`${S.level}.${S.round}`);
      if (S.round + 1 < PLAN[S.level].length) {
        S.round += 1; S.vi = PLAN[S.level][S.round].k === k ? S.vi + 1 : 0; setup(S, false);
        S.feedback = { key: PLAN[S.level][S.round].k === k ? 'fb.again.alone' : 'fb.start.next', tone: 'info' };
        return;
      }
      const st = Object.entries(S.stats).filter(([key]) => Number(key.split('.')[0]) === S.level).map(([, x]) => x);
      emit(S, 'level_completed', {
        levelId: levelOf(S).id, phase: levelOf(S).phase, tasksTotal: st.length,
        tasksCorrect: st.filter((x) => x.correct).length, tasksIndependentCorrect: st.filter((x) => x.independent).length,
      });
      if (S.level + 1 < LEVELS.length) { S.stage = 'level-done'; S.feedback = { key: 'ending.level', tone: 'ok' }; }
      else { S.done = true; S.stage = 'done'; S.feedback = { key: 'ending.won', tone: 'ok' }; }
      return;
    }
    S.vi += 1; setup(S, !ok);
    S.feedback = { key: ok ? 'fb.again.alone' : 'fb.again.help', tone: 'info' };
  }

  function startLevel(S, n) {
    S.level = n; S.round = 0; S.vi = 0; S.records = []; setup(S, false);
    S.feedback = { key: `fb.start.${n ? 'next' : 'ornek'}`, tone: 'info' };
    emit(S, 'level_started', { levelId: levelOf(S).id, phase: levelOf(S).phase });
  }

  const DECISIVE = /^(light|why-|check)/;

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, PLAN, VARIANTS, COLS, ROWS, RAY_STEP, MIRROR_STEP, TOL, NORMAL_TOL, AIM, BUILD,
    round, variant, scene, traceAll, answer, proof, judge, rayFacts, rayOk, normalOk,
    jumpTo(S, n) { if (!LEVELS[n]) return false; S.done = false; startLevel(S, n); return true; },
    goodActions: (S) => new Set([RULES.goodAction(S)].filter(Boolean)),
    init(seed, t) {
      const order = {};
      for (const k of Object.keys(VARIANTS)) order[k] = shuffle(t, VARIANTS[k].map((_, i) => i));
      const S = {
        v: 2, order, level: 0, round: 0, vi: 0, exTheta: 60, records: [], solved: [], stats: {},
        errors: {}, events: [], done: false, lit: 0, served: 0, mirrors: [0, 0], lampA: 0, shuffleState: Math.floor(t.rand() * 1e9),
      };
      startLevel(S, 0);
      return S;
    },
    actions(S) {
      const acts = [];
      const add = (id, extra = {}) => acts.push({ id, ...extra });
      if (S.done) return acts;
      const k = round(S).k;
      if (S.stage === 'ex-dark') add('light');
      else if (S.stage === 'ex-lit') {
        add('turn1-l'); add('turn1-r');
        if (!S.records.some((r) => r.i === O.incidence(0, S.exTheta))) add('record');
        if (S.records.length >= 3) add('next');
      } else if (S.stage === 'aim') {
        if (k === 'normal') { add('tool-normal'); add('tool-ray'); add('normal-l'); add('normal-r'); }
        if (k === 'sil') { add('wipe-1'); add('wipe-2'); add('wipe-3'); }
        if (k === 'not') { add('lamp-l'); add('lamp-r'); }
        if (k !== 'sil' || S.wiped !== null) { add('ray-l'); add('ray-r'); }
        if (canLight(S)) add('light');
        if (S.hint < (round(S).help || 0) + 1) add('hint');
      } else if (S.stage === 'build') {
        for (let m = 1; m <= variant(S).m.length; m++) { add(`turn${m}-l`); add(`turn${m}-r`); }
        if (canLight(S)) add('light');
        if (S.hint < (round(S).help || 0) + 1) add('hint');
      } else if (S.stage === 'shown') {
        if (S.last.ok) add('next');
        else for (const o of S.why) add(`why-${o}`);
      } else if (S.stage === 'evidence') {
        add('normal-l'); add('normal-r');
        if (S.normal !== null) add('check');
      } else if (S.stage === 'explained') add('next');
      else if (S.stage === 'level-done') add('next-level');
      add('listen', { idle: true });
      return acts;
    },
    apply(S, a, t) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') return;
      if (id === 'next-level') { startLevel(S, S.level + 1); return; }
      const k = round(S).k;
      if (id === 'hint') {
        S.hint = (round(S).help || 0) + 1;
        emit(S, 'hint_used', { levelId: levelOf(S).id, taskId: round(S).task, hintLevel: S.hint });
        const w = AIM.includes(k) ? answer(S) : null;
        S.feedback = { key: `hint.${k}`, vars: { i: w ? w.i : 0, s: variant(S).s }, tone: 'info' };
      } else if (id === 'light') {
        if (k === 'ornek') { S.stage = 'ex-lit'; S.lit += 1; S.feedback = { key: 'fb.ex.lit', vars: { i: O.incidence(0, S.exTheta) }, tone: 'info' }; return; }
        light(S);
        if (S.stage === 'shown' && !S.last.ok) { S.shuffleState = (S.shuffleState + 7919) % 2147483647; S.why = whyOptions(S, lcg(S.shuffleState)); }
      } else if (id === 'record') {
        const i = O.incidence(0, S.exTheta);
        S.records.push({ i, r: O.diff(O.reflect(0, S.exTheta), O.facingNormal(0, S.exTheta)) });
        S.feedback = { key: S.records.length >= 3 ? 'fb.ex.done' : 'fb.ex.recorded', vars: { i, n: S.records.length }, tone: 'ok' };
      } else if (id === 'next') {
        nextStep(S);
      } else if (id === 'check') {
        const p = proof(S), right = normalOk(p, S.normal);
        attempt(S, 'kanit', right, 'E_NORMAL', `n=${S.normal};g=${p.normal}`);
        if (right) { S.stage = 'explained'; S.feedback = { key: `explain.${k}`, vars: { i: Math.round(p.i), s: variant(S).s }, tone: 'ok' }; }
        else S.feedback = { key: 'fb.proofWrong', tone: 'warn' };
      } else if (id.startsWith('why-')) {
        const pick = id.slice(4), right = pick === S.last.why;
        attempt(S, 'neden', right, 'E_REASON', pick);
        const v = variant(S);
        if (right) { S.stage = 'explained'; S.feedback = { key: `explain.${pick}`, vars: k === 'kur' ? {} : { i: v.i, s: 90 - v.i }, tone: 'ok' }; }
        else S.feedback = { key: 'fb.whyWrong', tone: 'warn' };
      } else if (id === 'tool-normal' || id === 'tool-ray') {
        S.tool = id.slice(5);
      } else if (id.startsWith('wipe-')) {
        const n = Number(id.slice(5)) - 1;
        if (S.wiped !== n) { S.wiped = n; S.ray = null; }
      } else if (id.startsWith('lamp-')) {
        // Lamba yalnız aynanın ön yüzünde, normalden en çok 80° uzakta gezer.
        const v = variant(S), next = O.norm(S.lampA + (id === 'lamp-l' ? RAY_STEP : -RAY_STEP));
        if (O.diff(next, v.normal) <= 80) { S.lampA = next; S.moved = true; S.ray = null; }
      } else if (id.startsWith('ray-')) {
        const base = S.ray ?? O.norm(answer(S).in + 180);
        S.ray = O.norm(base + (id === 'ray-l' ? RAY_STEP : -RAY_STEP)); S.tool = 'ray';
      } else if (id.startsWith('normal-')) {
        const base = S.normal ?? (S.stage === 'evidence' ? O.norm(proof(S).normal + 90) : O.norm(variant(S).in + 180));
        S.normal = O.norm(base + (id === 'normal-l' ? RAY_STEP : -RAY_STEP)); S.tool = 'normal';
      } else if (id.startsWith('turn')) {
        const m = Number(id[4]) - 1, d = id.endsWith('-l') ? MIRROR_STEP : -MIRROR_STEP;
        if (k === 'ornek') {
          S.exTheta = Math.min(150, Math.max(30, S.exTheta + d));
          S.feedback = { key: 'fb.ex.lit', vars: { i: O.incidence(0, S.exTheta) }, tone: 'info' };
        } else { S.mirrors[m] = (S.mirrors[m] + d + 180) % 180; S.turns += 1; }
      }
    },
    status: (S) => (S.done ? 'won' : 'playing'),
    progress: (S) => (S.done ? 1 : (S.level + S.round / PLAN[S.level].length) / LEVELS.length),
    phase: (S) => LEVELS[S?.level ?? 0].id,
    tags(S, a) {
      if (!DECISIVE.test(a.id)) return [];
      if (a.id.startsWith('why-')) return [`K1:${a.id.slice(4) === S.last?.why ? 'follow' : 'violate'}`];
      if (a.id === 'check') return [`K1:${normalOk(proof(S), S.normal) ? 'follow' : 'violate'}`];
      if (S.stage !== 'aim' && S.stage !== 'build') return [];
      return [`K1:${judge(S).ok ? 'follow' : 'violate'}`];
    },
    /** Doğru çözüme götüren bir sonraki eylem (doğrulama tanığı ve testler). */
    goodAction(S) {
      if (S.done) return null;
      if (S.stage === 'level-done') return 'next-level';
      const k = round(S).k;
      if (S.stage === 'ex-dark') return 'light';
      if (S.stage === 'ex-lit') {
        if (S.records.length >= 3) return 'next';
        if (!S.records.some((r) => r.i === O.incidence(0, S.exTheta))) return 'record';
        return S.records.length % 2 ? 'turn1-l' : 'turn1-r';
      }
      if (S.stage === 'shown') return S.last.ok ? 'next' : `why-${S.last.why}`;
      if (S.stage === 'explained') return 'next';
      const toward = (cur, goal, start, name) => {
        const base = cur ?? O.norm(start);
        if (base === goal) return cur === null ? `${name}-l` : null;
        return O.norm(goal - base) <= 180 ? `${name}-l` : `${name}-r`;
      };
      if (S.stage === 'evidence') { const p = proof(S); return toward(S.normal, p.normal, p.normal + 90, 'normal') || 'check'; }
      const v = variant(S);
      if (S.stage === 'build') {
        for (let m = 0; m < v.sol.length; m++) {
          const d = (v.sol[m] - S.mirrors[m] + 180) % 180;
          if (d) return `turn${m + 1}-${d <= 90 ? 'l' : 'r'}`;
        }
        return 'light';
      }
      if (k === 'sil' && S.wiped !== v.bad) return `wipe-${v.bad + 1}`;
      if (k === 'not') {
        if (S.lampA !== v.lamp) return O.norm(v.lamp - S.lampA) <= 180 ? 'lamp-l' : 'lamp-r';
      }
      const w = answer(S);
      if (k === 'normal') { const s = toward(S.normal, w.normal, v.in + 180, 'normal'); if (s) return s; }
      return toward(S.ray, w.out, w.in + 180, 'ray') || 'light';
    },
    solve(S, limit = 2000) {
      const c = JSON.parse(JSON.stringify(S)), path = [];
      while (path.length < limit && !c.done) {
        const id = RULES.goodAction(c);
        RULES.apply(c, { id }, lcg(1));
        path.push(id);
      }
      return path;
    },
  };
  function lcg(seed) {
    let s = seed >>> 0;
    return { rand: () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; } };
  }
  window.GAME_RULES = RULES;
})();
