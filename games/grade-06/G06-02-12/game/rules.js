// Işık Dedektifi (G06-02-12) — saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// Işın hesabı optics.js'tedir (Solstice Crypt'ten taşındı). Açılar: derece, 0 = sağ, saat yönünün tersine.
// Ölçme kuralı: lamba yakılmadan önce öğrenci yansıyan ışını / normali çizer ya da aynayı kurar; yanlış yakıştan sonra
// neden sorulur ve aynı beceri yeni bir düzenle gelir. Yardımsız doğru çözülmeden tur geçilmez.
(() => {
  const O = window.ISIK_OPTICS;
  const GAME = 'G06-02-12';
  const LEVEL = { id: `${GAME}-L01`, n: 1, phase: 'guided' };
  const LEVELS = [LEVEL];
  const ERROR_TO_LEVEL = { E_NORMAL: LEVEL.id, E_SURFACE: LEVEL.id, E_SAME_SIDE: LEVEL.id, E_BEHIND: LEVEL.id, E_ANGLE: LEVEL.id, E_MIRROR: LEVEL.id, E_REASON: LEVEL.id };
  const COLS = 8, ROWS = 6;
  const RAY_STEP = 5, MIRROR_STEP = 15, TOL = 6, NORMAL_TOL = 10;

  // ============================================================ İÇERİK
  const ROUNDS = [
    { key: 'ornek', task: 'IZ-ORNEK' },
    { key: 'tahmin', task: 'IZ-TAHMIN', place: 'firin' },
    { key: 'normal', task: 'IZ-NORMAL', place: 'saat' },
    { key: 'kur', task: 'IZ-KUR', place: 'kediler' },
  ];
  // Tek ayna: in = ışığın gidiş yönü, i = gelme açısı, s = gelen ışının normalin hangi yanında olduğu, H = aynadaki nokta.
  const single = (dirIn, i, s, H) => {
    const normal = O.norm(dirIn + 180 + s * i);
    return { in: dirIn, i, theta: O.norm(normal - 90) % 180, normal, out: O.norm(dirIn + 180 + 2 * s * i), H };
  };
  const VARIANTS = {
    tahmin: [single(0, 30, -1, [4, 3]), single(270, 60, 1, [4.6, 2.6]), single(180, 35, -1, [3, 2]), single(0, 60, 1, [3, 1.5])],
    normal: [single(90, 25, -1, [4, 1.6]), single(0, 65, 1, [3, 1.2]), single(180, 40, 1, [3.4, 3.6]), single(270, 55, -1, [2.4, 3])],
    // İki ayna: lamba, iki aynanın yeri, hedef ve duvar. sol = her aynanın doğru açısı.
    kur: [
      { lamp: [0, 4, 0], m: [[3, 4], [4.73, 1]], target: [6.98, 2.3], wall: [5, 3.2], sol: [30, 15], start: [90, 135] },
      { lamp: [1, 0, 270], m: [[1, 3], [3.6, 1.5]], target: [5.1, 4.1], wall: [3.05, 3.55], sol: [150, 165], start: [60, 45] },
      { lamp: [7, 0.8, 180], m: [[3.8, 0.8], [1.95, 4]], target: [4.95, 4], wall: [4.4, 2.4], sol: [30, 120], start: [120, 45] },
      { lamp: [6, 5, 90], m: [[6, 1.8], [3.4, 0.3]], target: [1.9, 2.9], wall: [3.95, 2.35], sol: [120, 15], start: [30, 105] },
    ],
  };
  // Neden seçenekleri: yanlışın gerçek nedeni ile o çizim için doğru OLMAYAN iki cümle birlikte sunulur.
  const RAY_REASONS = ['surface', 'side', 'behind', 'unequal'];

  // ============================================================ MOTOR
  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const round = (S) => ROUNDS[S.round];
  const variant = (S) => {
    const k = round(S).key;
    if (k === 'ornek') return null;
    return VARIANTS[k][S.order[k][S.vi % VARIANTS[k].length]];
  };
  const emit = (S, type, payload) => S.events.push({ type, payload });
  const along = (p, a, d) => [p[0] + O.vec(a).x * d, p[1] + O.vec(a).y * d];

  /** Sahnenin optik tarifi: lamba ve karolar. */
  function scene(S) {
    const base = { cols: COLS, rows: ROWS };
    if (round(S).key === 'ornek') {
      const lp = along([4, 3], 180, 2.7);
      return { ...base, lamp: { x: lp[0], y: lp[1], dir: 0 }, hit: { x: 4, y: 3 }, tiles: [{ type: 'mirror', id: 'm1', x: 4, y: 3, angle: S.exTheta }] };
    }
    const v = variant(S);
    if (round(S).key === 'kur') {
      return {
        ...base, lamp: { x: v.lamp[0], y: v.lamp[1], dir: v.lamp[2] }, hit: { x: v.m[0][0], y: v.m[0][1] },
        tiles: [
          { type: 'mirror', id: 'm1', x: v.m[0][0], y: v.m[0][1], angle: S.mirrors[0] },
          { type: 'mirror', id: 'm2', x: v.m[1][0], y: v.m[1][1], angle: S.mirrors[1] },
          { type: 'wall', id: 'w', x: v.wall[0], y: v.wall[1] },
          { type: 'target', id: 'goal', x: v.target[0], y: v.target[1] },
        ],
      };
    }
    const lp = along(v.H, v.in + 180, 2.6);
    const place = along(v.H, v.out, 2.2);
    return {
      ...base, lamp: { x: lp[0], y: lp[1], dir: v.in }, hit: { x: v.H[0], y: v.H[1] },
      tiles: [{ type: 'mirror', id: 'm1', x: v.H[0], y: v.H[1], angle: v.theta }],
      reveal: { x: place[0], y: place[1] },
    };
  }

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
  const CODE = { surface: 'E_SURFACE', side: 'E_SAME_SIDE', behind: 'E_BEHIND', unequal: 'E_ANGLE', normal: 'E_NORMAL', m1: 'E_MIRROR', m2: 'E_MIRROR', both: 'E_MIRROR' };
  const mirrorOk = (v, k, a) => (a - v.sol[k] + 360) % 180 === 0;

  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) S.errors[errorCode] = (S.errors[errorCode] || 0) + 1;
    emit(S, 'attempt', { levelId: LEVEL.id, taskId: round(S).task, stepId, correct, errorCode: correct ? null : errorCode, hintLevel: S.hint, response: String(response).slice(0, 60) });
  }

  function setup(S, hint) {
    S.ray = null; S.normal = null; S.turns = 0; S.last = null; S.why = null;
    S.hint = hint ? 1 : 0;
    const k = round(S).key;
    S.stage = k === 'ornek' ? 'ex-dark' : k === 'kur' ? 'build' : 'aim';
    S.tool = k === 'normal' ? 'normal' : 'ray';
    if (k === 'kur') S.mirrors = variant(S).start.slice();
    if (hint) emit(S, 'hint_used', { levelId: LEVEL.id, taskId: round(S).task, hintLevel: 1 });
  }

  function light(S) {
    const v = variant(S), k = round(S).key;
    let ok, why, facts = null;
    if (k === 'kur') {
      const t = O.trace(scene(S));
      ok = t.lit.includes('goal');
      const bad = [!mirrorOk(v, 0, S.mirrors[0]), !mirrorOk(v, 1, S.mirrors[1])];
      why = bad[0] && bad[1] ? 'both' : bad[0] ? 'm1' : 'm2';
      attempt(S, 'ayna', ok, 'E_MIRROR', `a=${S.mirrors.join('/')}`);
    } else {
      const nOk = k !== 'normal' || normalOk(v, S.normal);
      const rOk = rayOk(v, S.ray);
      facts = rayFacts(v, S.ray);
      ok = nOk && rOk;
      why = !nOk ? 'normal' : primaryReason(facts);
      if (k === 'normal') attempt(S, 'normal', nOk, 'E_NORMAL', `n=${S.normal};g=${v.normal}`);
      attempt(S, 'yansiyan', rOk, rOk ? null : CODE[primaryReason(facts)], `ray=${S.ray};i=${v.i}`);
    }
    // Kanıt defteri: her yakışta ölçülen açılar yazılır (FB.6.4.2 veri kaydı).
    for (const b of O.trace(scene(S)).bounces) S.records.push({ i: Math.round(b.incidence), r: Math.round(b.incidence) });
    const st = S.stats[S.round];
    if (!st.tried) { st.tried = true; st.correct = ok; st.independent = ok && S.hint === 0; }
    S.last = { ok, why: ok ? null : why, nOk: k !== 'normal' || normalOk(v, S.normal) };
    S.stage = 'shown';
    S.lit = (S.lit || 0) + 1;
    if (ok) {
      S.feedback = { key: S.hint ? 'fb.okHelp' : `fb.ok.${k}`, vars: { i: v.i }, tone: 'ok' };
    } else {
      S.feedback = { key: k === 'kur' ? 'fb.miss.kur' : `fb.miss.${why}`, vars: k === 'kur' ? {} : { i: v.i, s: 90 - v.i }, tone: 'warn' };
    }
  }
  function whyOptions(S, t) {
    const why = S.last.why, v = variant(S), k = round(S).key;
    if (k === 'kur') return shuffle(t, ['m1', 'm2', 'both']);
    let pool = RAY_REASONS.concat(k === 'normal' ? ['normal'] : []);
    const facts = rayFacts(v, S.ray);
    const truth = { ...facts, normal: !S.last.nOk };
    pool = shuffle(t, pool.filter((r) => r !== why && !truth[r])).slice(0, 2);
    return shuffle(t, [why, ...pool]);
  }

  function nextStep(S) {
    const k = round(S).key;
    if (k === 'ornek') {
      emit(S, 'tutorial_completed', { levelId: LEVEL.id });
      S.round = 1; S.vi = 0; setup(S, false);
      S.feedback = { key: 'fb.start.tahmin', tone: 'info' };
      return;
    }
    const ok = S.last.ok, helped = S.hint > 0;
    if (ok && !helped) {
      S.solved.push(round(S).place);
      if (S.round + 1 < ROUNDS.length) {
        S.round += 1; S.vi = 0; setup(S, false);
        S.feedback = { key: `fb.start.${round(S).key}`, tone: 'info' };
        return;
      }
      const st = S.stats.slice(1);
      emit(S, 'level_completed', {
        levelId: LEVEL.id, phase: LEVEL.phase, tasksTotal: st.length,
        tasksCorrect: st.filter((x) => x.correct).length, tasksIndependentCorrect: st.filter((x) => x.independent).length,
      });
      S.done = true; S.stage = 'done';
      S.feedback = { key: 'ending.won', tone: 'ok' };
      return;
    }
    S.vi += 1; setup(S, !ok);
    S.feedback = { key: ok ? 'fb.again.alone' : 'fb.again.help', tone: 'info' };
  }

  const DECISIVE = /^(light|why-)/;

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, ROUNDS, VARIANTS, COLS, ROWS, RAY_STEP, MIRROR_STEP, TOL,
    NORMAL_TOL, round, variant, scene, rayFacts, rayOk, normalOk,
    init(seed, t) {
      const order = {};
      for (const k of Object.keys(VARIANTS)) order[k] = shuffle(t, VARIANTS[k].map((_, i) => i));
      const S = {
        order, round: 0, vi: 0, exTheta: 60, records: [], solved: [], stats: ROUNDS.map(() => ({ tried: false })),
        errors: {}, events: [], done: false, lit: 0, served: 0, mirrors: [0, 0], shuffleState: Math.floor(t.rand() * 1e9),
      };
      setup(S, false);
      S.feedback = { key: 'fb.start.ornek', tone: 'info' };
      emit(S, 'level_started', { levelId: LEVEL.id, phase: LEVEL.phase });
      return S;
    },
    actions(S) {
      const acts = [];
      const add = (id, extra = {}) => acts.push({ id, ...extra });
      if (S.done) return acts;
      const k = round(S).key;
      if (S.stage === 'ex-dark') add('light');
      else if (S.stage === 'ex-lit') {
        add('turn1-l'); add('turn1-r');
        if (!S.records.some((r) => r.i === O.incidence(0, S.exTheta))) add('record');
        if (S.records.length >= 3) add('next');
      } else if (S.stage === 'aim') {
        if (k === 'normal') { add('tool-normal'); add('tool-ray'); add('normal-l'); add('normal-r'); }
        add('ray-l'); add('ray-r');
        if (S.ray !== null && (k !== 'normal' || S.normal !== null)) add('light');
        if (S.hint < 1) add('hint');
      } else if (S.stage === 'build') {
        add('turn1-l'); add('turn1-r'); add('turn2-l'); add('turn2-r');
        if (S.turns > 0) add('light');
        if (S.hint < 1) add('hint');
      } else if (S.stage === 'shown') {
        if (S.last.ok) add('next');
        else for (const o of S.why) add(`why-${o}`);
      } else if (S.stage === 'explained') add('next');
      add('listen', { idle: true });
      return acts;
    },
    apply(S, a, t) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') return;
      const k = round(S).key;
      if (id === 'hint') {
        S.hint = 1;
        emit(S, 'hint_used', { levelId: LEVEL.id, taskId: round(S).task, hintLevel: 1 });
        S.feedback = { key: `hint.${k}`, vars: k === 'kur' ? {} : { i: variant(S).i }, tone: 'info' };
      } else if (id === 'light') {
        if (k === 'ornek') { S.stage = 'ex-lit'; S.lit += 1; S.feedback = { key: 'fb.ex.lit', vars: { i: O.incidence(0, S.exTheta) }, tone: 'info' }; return; }
        light(S);
        if (!S.last.ok) { S.shuffleState = (S.shuffleState + 7919) % 2147483647; S.why = whyOptions(S, lcg(S.shuffleState)); }
      } else if (id === 'record') {
        const i = O.incidence(0, S.exTheta);
        const out = O.reflect(0, S.exTheta);
        S.records.push({ i, r: O.diff(out, O.facingNormal(0, S.exTheta)) });
        S.feedback = { key: S.records.length >= 3 ? 'fb.ex.done' : 'fb.ex.recorded', vars: { i, n: S.records.length }, tone: 'ok' };
      } else if (id === 'next') {
        nextStep(S);
      } else if (id.startsWith('why-')) {
        const pick = id.slice(4), right = pick === S.last.why;
        attempt(S, 'neden', right, 'E_REASON', pick);
        const v = variant(S);
        if (right) { S.stage = 'explained'; S.feedback = { key: `explain.${pick}`, vars: k === 'kur' ? {} : { i: v.i, s: 90 - v.i }, tone: 'ok' }; }
        else S.feedback = { key: 'fb.whyWrong', tone: 'warn' };
      } else if (id === 'tool-normal' || id === 'tool-ray') {
        S.tool = id.slice(5);
      } else if (id.startsWith('ray-')) {
        const base = S.ray ?? O.norm(variant(S).in + 180);
        S.ray = O.norm(base + (id === 'ray-l' ? RAY_STEP : -RAY_STEP)); S.tool = 'ray';
      } else if (id.startsWith('normal-')) {
        const base = S.normal ?? O.norm(variant(S).in + 180);
        S.normal = O.norm(base + (id === 'normal-l' ? RAY_STEP : -RAY_STEP)); S.tool = 'normal';
      } else if (id.startsWith('turn')) {
        const m = id[4] === '1' ? 0 : 1, d = id.endsWith('-l') ? MIRROR_STEP : -MIRROR_STEP;
        if (k === 'ornek') {
          S.exTheta = Math.min(150, Math.max(30, S.exTheta + d));
          S.feedback = { key: 'fb.ex.lit', vars: { i: O.incidence(0, S.exTheta) }, tone: 'info' };
        } else { S.mirrors[m] = (S.mirrors[m] + d + 180) % 180; S.turns += 1; }
      }
    },
    status: (S) => (S.done ? 'won' : 'playing'),
    progress: (S) => (S.done ? 1 : S.round / ROUNDS.length),
    phase: () => LEVEL.id,
    tags(S, a) {
      if (!DECISIVE.test(a.id)) return [];
      if (a.id.startsWith('why-')) return [`K1:${a.id.slice(4) === S.last?.why ? 'follow' : 'violate'}`];
      if (S.stage !== 'aim' && S.stage !== 'build') return [];
      const v = variant(S), k = round(S).key;
      const ok = k === 'kur' ? O.trace(scene(S)).lit.includes('goal') : rayOk(v, S.ray) && (k !== 'normal' || normalOk(v, S.normal));
      return [`K1:${ok ? 'follow' : 'violate'}`];
    },
    /** Doğru çözüme götüren bir sonraki eylem (doğrulama tanığı ve testler). */
    goodAction(S) {
      if (S.done) return null;
      const k = round(S).key;
      if (S.stage === 'ex-dark') return 'light';
      if (S.stage === 'ex-lit') {
        if (S.records.length >= 3) return 'next';
        if (!S.records.some((r) => r.i === O.incidence(0, S.exTheta))) return 'record';
        return S.records.length % 2 ? 'turn1-l' : 'turn1-r';
      }
      if (S.stage === 'shown') return S.last.ok ? 'next' : `why-${S.last.why}`;
      if (S.stage === 'explained') return 'next';
      const v = variant(S);
      const toward = (cur, goal, name) => {
        const base = cur ?? O.norm(v.in + 180);
        if (cur !== null && base === goal) return null;
        if (base === goal) return `${name}-l`;
        return O.norm(goal - base) <= 180 ? `${name}-l` : `${name}-r`;
      };
      if (S.stage === 'aim') {
        if (k === 'normal') { const s = toward(S.normal, v.normal, 'normal'); if (s) return s; }
        return toward(S.ray, v.out, 'ray') || 'light';
      }
      for (let m = 0; m < 2; m++) {
        const d = (v.sol[m] - S.mirrors[m] + 180) % 180;
        if (d) return `turn${m + 1}-${d <= 90 ? 'l' : 'r'}`;
      }
      return 'light';
    },
    solve(S, limit = 600) {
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
