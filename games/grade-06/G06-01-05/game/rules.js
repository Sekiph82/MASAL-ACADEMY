// Hazine Paylaşımı (G06-01-05) — öğrenme akışı. DOM yok. Koşu kos.js'te.
// Kazanım: MAT.6.1.4 (günlük problemlerde iki sayının ortak bölenlerini yorumlar).
(() => {
  'use strict';
  const ID = 'G06-01-05';
  const K = () => window.KOS;
  const G = () => window.GOREV;
  const SAVE_V = 3;
  const TICKS = 6; // doğrulayıcı/klavye için bir eylem adımı (0,1 sn)
  const BOATS = { min: 2, max: 12 };
  // 1: rıhtımda paylaşım (burada); 2–5: gorev.js.
  const LEVELS = [{ id: `${ID}-L01`, no: 1, phase: 'guided', errors: ['E_ARTAN_KALDI', 'E_AZ_KAYIK'] },
    ...G().SPECS.map((p, i) => ({ id: `${ID}-L0${i + 2}`, no: i + 2, phase: p.phase, errors: p.errors }))];
  const ERROR_TO_LEVEL = Object.fromEntries(LEVELS.flatMap((l) => l.errors.map((e) => [e, l.id])));
  const LAST = LEVELS.length - 1;
  const ctx = (S) => ({ emit, levelId: LEVELS[S.lv].id });
  // Her yanlış ya da doğru paylaşımdan sonra yeni sayılar gelir; ilki koşuda toplanan meyvedir.
  const FLEETS = [
    { a: 24, p: 36, min: 5 }, { a: 30, p: 45, min: 4 }, { a: 32, p: 40, min: 3 }, { a: 18, p: 42, min: 4 },
    { a: 28, p: 42, min: 3 }, { a: 20, p: 50, min: 4 }, { a: 27, p: 45, min: 4 }, { a: 33, p: 44, min: 2 },
  ];
  const NEEDED = 2; // art arda, ilk seçtiği kayık sayısıyla ve yardımsız doğru paylaşım: deneyerek bulmak sayılmaz.

  const emit = (S, type, payload) => { S.events.push({ type, payload }); if (S.events.length > 40) S.events.shift(); };
  const fleet = (S) => FLEETS[S.q % FLEETS.length];
  const taskId = (S) => `${LEVELS[0].id}-T${(S.q % FLEETS.length) + 1}`;

  /** Paylaşımın gerçek sonucu: her kayığa eşit sayıda dağıtılır, dağıtılamayan artar. */
  function share(f, n) {
    const out = { n, eachA: Math.floor(f.a / n), eachP: Math.floor(f.p / n), leftA: f.a % n, leftP: f.p % n };
    out.code = out.leftA || out.leftP ? 'E_ARTAN_KALDI' : n < f.min ? 'E_AZ_KAYIK' : null;
    out.ok = out.code === null;
    return out;
  }

  // Elle dağıtım: S.ea / S.ep dağıtılan tur sayısı; tepside kalan = toplam − tur × kayık.
  const onPier = (S) => ({ a: fleet(S).a - S.ea * S.n, p: fleet(S).p - S.ep * S.n });
  /** Bir tur daha yetiyor mu: 'a' elma, 'p' erik. */
  const can = (S, kind) => onPier(S)[kind] >= S.n;
  /** Dağıtılacak tur kalmadı: kalan (varsa) artık görünür. */
  const ended = (S) => !can(S, 'a') && !can(S, 'p');
  /** Yeni kayık sayısı: meyve tepsiye döner. Dağıtmaya başlandıysa bu filo artık "deneyerek" sayılır. */
  function regroup(S, n) {
    if (n === S.n) return;
    if (S.ea || S.ep) S.spoiled = true;
    S.n = n; S.ea = 0; S.ep = 0;
  }
  /** Son tur bittiğinde gerçek sonuç ortaya çıkar: kayıt burada tutulur. */
  function settle(S) {
    const r = share(fleet(S), S.n);
    S.tries += 1;
    emit(S, 'attempt', { levelId: LEVELS[0].id, taskId: taskId(S), stepId: 'filo', correct: r.ok, errorCode: r.code, hintLevel: S.hint ? 1 : 0, response: String(S.n) });
    if (r.ok) { S.right += 1; if (!S.hint && !S.spoiled) S.alone += 1; if (S.tries === 1) emit(S, 'tutorial_completed', { levelId: LEVELS[0].id }); }
    else { S.spoiled = true; S.streak = 0; }
  }

  function init(seed) {
    return { v: SAVE_V, lv: 0, stage: 'alone', val: 1, part: 0, d: 0, sel: -1, put: [], fork: 0, wrongs: 0, shut: [], miss: null, last: null, serial: 0, screen: 'title', w: null, crashes: 0, q: 0, n: BOATS.min, hint: false, ea: 0, ep: 0, spoiled: false, streak: 0, tries: 0, right: 0, alone: 0, result: null, reached: false, done: false, finished: false, events: [], seedNo: seed >>> 0 || 1 };
  }
  const int = (x, lo, hi, other) => (Number.isInteger(x) && x >= lo && x <= hi ? x : other);
  /** Cihaz kaydı alan alan doğrulanır. Yarım koşu baştan başlar; rıhtıma varılmışsa paylaşımdan sürer. */
  function migrate(snap) {
    if (!snap || typeof snap !== 'object' || ![2, SAVE_V].includes(snap.v)) return null;   // 2: yalnız ilk görevli eski kayıt; aynen sürer
    const seed = int(snap.seedNo, 1, 4294967295, 1), S = init(seed);
    S.crashes = int(snap.crashes, 0, 1e6, 0); S.q = int(snap.q, 0, 1e6, 0); S.n = int(snap.n, BOATS.min, BOATS.max, BOATS.min);
    S.streak = int(snap.streak, 0, NEEDED, 0); S.tries = int(snap.tries, 0, 1e6, 0); S.right = int(snap.right, 0, S.tries, 0); S.alone = int(snap.alone, 0, S.right, 0);
    S.reached = snap.reached === true; S.done = snap.done === true && S.streak >= NEEDED; S.finished = S.done && snap.finished === true;
    S.hint = snap.hint === true; S.spoiled = snap.spoiled === true;
    S.lv = int(snap.lv, 0, LAST, 0);
    if (S.lv) {
      // Yarım görev aynı turdan sürer; sonuç ekranında kapatıldıysa sıradaki tur gelir.
      S.stage = ['example', 'guided', 'alone'].includes(snap.stage) ? snap.stage : 'example';
      S.streak = int(snap.streak, 0, 2, 0); S.done = snap.done === true; S.finished = S.done && S.lv === LAST && snap.finished === true;
      G().fresh(S);
      const p = G().spec(S);
      S.spoiled = snap.spoiled === true; S.hint = snap.hint === true;
      if (p.type === 'gates') {
        S.fork = int(snap.fork, 0, G().roundOf(S).forks.length - 1, 0); S.wrongs = int(snap.wrongs, 0, 1, 0);
        S.shut = Array.isArray(snap.shut) ? snap.shut.filter((a) => ['kapi0', 'kapi1', 'kapi2'].includes(a)).slice(0, 1) : [];
      } else if (p.type === 'quay') {
        // Koşu yarıda kaldıysa aynı sayılarla ilk boşluktan, geri sayımla yeniden başlar.
      } else if (p.type === 'piers') {
        if (Array.isArray(snap.put) && snap.put.length === S.put.length) S.put = snap.put.map((k) => int(k, -1, 2, -1));
      } else {
        S.val = int(snap.val, 1, 30, 1);
        const r = G().roundOf(S);
        if (p.type === 'lamps' && snap.part === 1 && snap.d === G().gcd(r.x, r.y)) { S.part = 1; S.d = snap.d; }
      }
      if (snap.screen === 'result' && !S.done) {
        if (S.stage === 'guided') { if (snap.result?.ok === true) { S.stage = 'alone'; S.q = 0; } } else S.q += 1;
        G().fresh(S);
      }
      return { _rng: int(snap._rng, 0, 4294967295, seed), seed: int(snap.seed, 1, 4294967295, seed), turn: int(snap.turn, 0, 1e9, 0), log: [], ...S };
    }
    const f = fleet(S);
    S.ea = int(snap.ea, 0, Math.floor(f.a / S.n), 0); S.ep = int(snap.ep, 0, Math.floor(f.p / S.n), 0);
    // Sonuç ekranında kapatıldıysa o filo bitmiştir: sıradaki filo gelir, aynı soru yinelenmez.
    if (snap.screen === 'result' && !S.done) { S.q += 1; fresh(S); }
    return { _rng: int(snap._rng, 0, 4294967295, seed), seed: int(snap.seed, 1, 4294967295, seed), turn: int(snap.turn, 0, 1e9, 0), log: [], ...S };
  }

  /** Yeni filo: tepsiler dolu, kayıklar boş. */
  function fresh(S) { S.n = BOATS.min; S.hint = false; S.ea = 0; S.ep = 0; S.spoiled = false; S.result = null; }
  function run(S) { S.screen = 'run'; S.w = K().make(); emit(S, 'level_started', { levelId: LEVELS[0].id, phase: LEVELS[0].phase }); }
  function arrive(S) { S.reached = true; S.screen = 'share'; S.w = null; S.result = null; }

  function tik(S, input) {
    if (S.screen !== 'run' || !S.w) return;
    K().tick(S.w, input);
    if (S.w.dead) { S.screen = 'crash'; S.crashes += 1; S.dead = S.w.dead; }
    else if (S.w.banked) { S.screen = 'bank'; }
  }

  function ids(S) {
    switch (S.screen) {
      case 'title': return ['basla', 'bekle'];
      case 'run': return ['sol', 'sag', 'zipla', 'kay', 'bekle'];
      case 'crash': return ['yeniden', 'bekle'];
      case 'bank': return ['paylas', 'bekle'];
      case 'share': return [...(can(S, 'a') ? ['elma'] : []), ...(can(S, 'p') ? ['erik'] : []), ...(ended(S) ? ['bolustur'] : []),
        ...(S.n > BOATS.min ? ['az'] : []), ...(S.n < BOATS.max ? ['cok'] : []), ...(S.hint ? [] : ['ipucu']), 'bekle'];
      case 'result': return ['devam', 'bekle'];
      case 'task': return [...G().ids(S), 'bekle'];
      case 'done': return S.lv < LAST ? ['sonraki', 'bekle'] : ['bitir', 'yine', 'bekle'];
      default: return [];
    }
  }
  const actions = (S) => ids(S).map((id) => (id === 'bekle' ? { id, idle: true } : { id }));

  function apply(S, act) {
    const id = act.id;
    if (S.screen === 'run') {
      const input = { left: id === 'sol', right: id === 'sag', jump: id === 'zipla', slide: id === 'kay' };
      for (let i = 0; i < TICKS && S.screen === 'run'; i++) tik(S, i ? {} : input);
      return;
    }
    if (id === 'bekle') return;
    if (id === 'basla') return S.done ? void (S.screen = 'done') : S.lv ? void (S.screen = 'task') : S.reached ? arrive(S) : run(S);
    if (id === 'sonraki') {
      if (S.screen !== 'done' || S.lv >= LAST) return;
      G().enter(S, S.lv + 1); emit(S, 'level_started', { levelId: LEVELS[S.lv].id, phase: LEVELS[S.lv].phase }); return;
    }
    if (S.lv && (S.screen === 'task' || S.screen === 'result')) return G().apply(S, id, ctx(S));
    if (id === 'yeniden') return run(S);
    if (id === 'paylas') return arrive(S);
    if (id === 'az') return regroup(S, Math.max(BOATS.min, S.n - 1));
    if (id === 'cok') return regroup(S, Math.min(BOATS.max, S.n + 1));
    if (id === 'ipucu') { S.hint = true; emit(S, 'hint_used', { levelId: LEVELS[0].id, taskId: taskId(S), hintLevel: 1 }); return; }
    if (id === 'elma' || id === 'erik') {
      const kind = id === 'elma' ? 'a' : 'p';
      if (S.screen !== 'share' || !can(S, kind)) return;
      if (kind === 'a') S.ea += 1; else S.ep += 1;
      if (ended(S)) settle(S);
      return;
    }
    if (id === 'bolustur') {
      if (S.screen !== 'share' || !ended(S)) return;
      const r = share(fleet(S), S.n);
      S.result = { ...r, tried: S.spoiled }; S.screen = 'result';
      S.streak = r.ok && !S.hint && !S.spoiled ? S.streak + 1 : 0;
      if (S.streak >= NEEDED && !S.done) {
        S.done = true;
        emit(S, 'level_completed', { levelId: LEVELS[0].id, phase: LEVELS[0].phase, tasksTotal: S.tries, tasksCorrect: S.right, tasksIndependentCorrect: S.alone });
      }
      return;
    }
    if (id === 'devam') {
      if (S.done) { S.screen = 'done'; return; }
      S.q += 1; S.screen = 'share'; fresh(S); return;
    }
    if (id === 'bitir') { S.finished = true; return; }
    if (id === 'yine') { S.lv = 0; S.stage = 'alone'; S.done = false; S.finished = false; S.streak = 0; S.reached = false; S.q += 1; fresh(S); return run(S); }
  }

  const answers = (f) => { const out = []; for (let n = BOATS.min; n <= BOATS.max; n++) if (share(f, n).ok) out.push(n); return out; };
  /** Doğrulayıcının doğru oyuncusu. */
  function bot(S) {
    switch (S.screen) {
      case 'title': return 'basla';
      case 'run': {
        // Eylem adımı 6 karedir: pilot her adımda bir kez karar verir.
        const a = K().pilot(S.w);
        return a.jump ? 'zipla' : a.slide ? 'kay' : a.left ? 'sol' : a.right ? 'sag' : 'bekle';
      }
      case 'crash': return 'yeniden';
      case 'bank': return 'paylas';
      case 'share': { const want = answers(fleet(S))[0]; return S.n < want ? 'cok' : S.n > want ? 'az' : can(S, 'a') ? 'elma' : can(S, 'p') ? 'erik' : 'bolustur'; }
      case 'task': return G().bot(S);
      case 'result': return 'devam';
      default: return S.lv < LAST ? 'sonraki' : 'bitir';
    }
  }

  const RULES = {
    id: ID, LEVELS, ERROR_TO_LEVEL, FLEETS, BOATS, NEEDED,
    init, actions, apply, migrate, tik, fleet, share, answers, bot, taskId, onPier, can, ended,
    status: (S) => (S.finished ? 'won' : 'playing'),
    progress: (S) => (S.lv + (S.done ? 1 : S.lv ? 0.3 * S.streak : S.screen === 'run' && S.w ? 0.4 * (S.w.s / K().FLAG) : S.reached ? 0.5 + 0.2 * S.streak : 0)) / LEVELS.length,
    phase: (S) => LEVELS[S.lv].id,
    level: (S) => LEVELS[S?.lv ?? 0],
    step: (S) => ({ kind: S.screen === 'run' ? 'move' : S.screen === 'share' || S.screen === 'task' ? 'choice' : 'menu' }),
    jumpTo: (S) => { arrive(S); return true; },
    goodActions: (S) => new Set([bot(S)]),
    tags: (S, a) => (S.screen === 'share' && a.id === 'bolustur' ? [share(fleet(S), S.n).ok ? 'K1:follow' : 'K1:violate'] : []),
    structureWitness() {
      const seed = 1;
      const H = window.GAKernel(RULES);
      H.api.reset(seed);
      const route = [];
      for (let i = 0; i < 4000 && H.api.status() === 'playing'; i++) { const a = bot(H.S); route.push(a); H.api.step(a); }
      return { version: 1, fill: ID, routes: [{ seed, actions: route }] };
    },
  };
  window.GAME_RULES = RULES;
})();
