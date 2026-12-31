// Takım Menajeri (G06-10-04) — öğrenme kuralları. DOM yok; saha benzetimi saha.js'te (window.SAHA).
// Canlı oyun tik() ile saniyede 60 kez, doğrulayıcı ise apply() ile aynı yoldan ilerler.
(() => {
  'use strict';
  const G = 'G06-10-04';
  const SA = () => window.SAHA;
  const LEVELS = [
    { id: `${G}-L01`, no: 1, drill: 1, phase: 'guided', rounds: 3, errors: ['E_TOP_KACTI', 'E_KONI'] },
    { id: `${G}-L04`, no: 4, drill: 4, phase: 'partial', rounds: 3, errors: ['E_SUT_ERKEN', 'E_SUT_GEC', 'E_SUT_KALECI', 'E_SUT_AUT'] },
  ];
  const ERROR_TO_LEVEL = {};
  for (const l of LEVELS) for (const c of l.errors) ERROR_TO_LEVEL[c] = l.id;
  const MOVES = { 'git-sol': { x: -1 }, 'git-sag': { x: 1 }, 'git-yukari': { z: -1 }, 'git-asagi': { z: 1 } };

  const emit = (S, type, payload) => { S.events.push({ type, payload }); if (S.events.length > 40) S.events.shift(); };
  const level = (S) => LEVELS[S.li];
  /** Bu denemedeki yardım: ilk tur gösterilerek oynanır; yanlıştan sonra ipucu artar. */
  const help = (S) => Math.min(2, (S.round === 0 ? 1 : 0) + S.fails);

  function init(seed) {
    return { screen: 'menu', li: 0, round: 0, fails: 0, open: [true, false], done: [false, false], stats: { tasks: 0, ok: 0, alone: 0 }, strength: 'orta', w: null, matches: 0, seedNo: seed, events: [], last: null, finished: false };
  }
  function setup(S) {
    S.w = SA().drill(S.seedNo, level(S).drill, S.round);
    S.screen = 'drill'; S.last = null;
  }
  function startLevel(S, li) {
    S.li = li; S.round = 0; S.fails = 0; S.stats = { tasks: 0, ok: 0, alone: 0 };
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
    setup(S);
  }
  function startMatch(S, strength) {
    S.matches += 1; S.strength = strength;
    S.w = SA().match(S.seedNo + S.matches, strength);
    S.screen = 'match';
  }

  /** Alıştırma sonucu bir kez işlenir. */
  function settle(S) {
    const D = S.w.drill;
    if (!D || !D.result || D.seen) return;
    D.seen = true;
    const lv = level(S), hint = help(S), ok = D.result === 'ok';
    S.last = { ok, code: D.code, hint };
    emit(S, 'attempt', { levelId: lv.id, taskId: `${lv.id}-T${S.round + 1}`, stepId: lv.drill === 1 ? 'sur-hizlan' : 'sut', correct: ok, errorCode: ok ? null : D.code, hintLevel: hint, response: lv.drill === 1 ? D.stage : `${D.timing || 'yok'}:${D.aimZ === undefined ? '' : D.aimZ < -0.8 ? 'uzak' : D.aimZ > 0.8 ? 'yakin' : 'orta'}` });
    if (!ok) { S.fails += 1; return; }
    S.stats.ok += 1; if (hint === 0) S.stats.alone += 1;
    S.stats.tasks += 1;
    if (S.round === 0) emit(S, 'tutorial_completed', { levelId: lv.id });
  }

  function next(S) {
    if (!S.last?.ok) return setup(S); // aynı tur, daha çok yardımla
    const lv = level(S);
    // Planlanan turlar bitti ve son tur yardımsız çözüldü: seviye tamam. Yoksa yeni bir durumla bir tur daha.
    if (S.round + 1 >= lv.rounds && S.last.hint === 0) {
      S.done[S.li] = true; if (S.li + 1 < LEVELS.length) S.open[S.li + 1] = true;
      emit(S, 'level_completed', { levelId: lv.id, phase: lv.phase, tasksTotal: S.stats.tasks, tasksCorrect: S.stats.ok, tasksIndependentCorrect: S.stats.alone });
      S.screen = 'done'; S.w = null;
      return;
    }
    S.round += 1; S.fails = 0;
    setup(S);
  }

  function tik(S, input) {
    if (!S.w || (S.screen !== 'drill' && S.screen !== 'match')) return;
    SA().tick(S.w, input);
    settle(S);
  }
  function run(S, n, input, first) {
    for (let i = 0; i < n; i++) {
      if (S.w.drill?.result) break;
      tik(S, i === 0 && first ? { ...input, ...first } : input);
    }
  }

  const playIds = (S) => {
    if (S.screen === 'drill') return ['git-sol', 'git-sag', 'git-yukari', 'git-asagi', 'bekle', level(S).drill === 1 ? 'hiz' : 'sut'];
    return ['git-sol', 'git-sag', 'git-yukari', 'git-asagi', 'bekle', 'hiz', 'pas', 'ara', 'havadan', 'sut'];
  };
  function ids(S) {
    if (S.screen === 'menu') {
      const a = ['level-1'];
      if (S.open[1]) a.push('level-4');
      a.push('hizli');
      if (S.done.every(Boolean)) a.push('bitir');
      a.push('bekle');
      return a;
    }
    if (S.screen === 'zorluk') return ['mac-kolay', 'mac-orta', 'mac-zor', 'geri', 'bekle'];
    if (S.screen === 'done') return S.li + 1 < LEVELS.length ? ['hizli', 'sonraki', 'geri', 'bekle'] : ['hizli', 'geri', 'bekle'];
    if (S.screen === 'drill') return S.w.drill.result ? ['devam', 'geri', 'bekle'] : [...playIds(S), 'geri'];
    if (S.screen === 'match') return S.w.mode === 'son' ? ['tekrar', 'geri', 'bekle'] : [...playIds(S), 'geri'];
    return [];
  }
  const actions = (S) => ids(S).map((id) => (id === 'bekle' ? { id, idle: true } : { id }));

  function apply(S, act) {
    const id = act.id;
    // Alan dışındaki ekranlarda "bekle" hiçbir şeyi değiştirmez.
    if (id === 'bekle' && !((S.screen === 'drill' && !S.w.drill.result) || (S.screen === 'match' && S.w.mode !== 'son'))) return;
    if (id === 'level-1') return startLevel(S, 0);
    if (id === 'level-4') return startLevel(S, 1);
    if (id === 'sonraki') return startLevel(S, S.li + 1);
    if (id === 'hizli') { S.screen = 'zorluk'; S.w = null; return; }
    if (id.startsWith('mac-')) return startMatch(S, id.slice(4));
    if (id === 'tekrar') return startMatch(S, S.strength);
    if (id === 'geri') { S.screen = 'menu'; S.w = null; return; }
    if (id === 'bitir') { S.finished = true; return; }
    if (id === 'devam') return next(S);
    const w = S.w, charging = w.charge >= 0;
    if (MOVES[id]) return run(S, charging ? 12 : 15, { ...MOVES[id], sut: charging });
    if (id === 'bekle') return run(S, 15, { sut: charging });
    if (id === 'hiz') { const p = w.players[w.ctl]; return run(S, 30, { x: p.fx, z: p.fz }, { hiz: true }); }
    if (id === 'sut') {
      if (!charging) {
        const mine = w.ball.owner === w.ctl;
        return run(S, 18, mine ? { sut: true } : {}, mine ? null : { sut: true });
      }
      for (let i = 0; i < 90 && w.charge >= 0 && w.charge < SA().GOLD_A; i++) tik(S, { sut: true });
      return run(S, 150, {});
    }
    return run(S, 30, {}, { [id]: true });
  }

  /** Doğrulayıcının doğru oyuncusu: yalnız ekranda görüneni kullanır. */
  function bot(S) {
    if (S.screen === 'menu') return !S.done[0] ? 'level-1' : !S.done[1] ? 'level-4' : 'bitir';
    if (S.screen === 'done') return S.li + 1 < LEVELS.length ? 'sonraki' : 'geri';
    if (S.screen === 'zorluk') return 'geri';
    if (S.screen === 'match') return S.w.mode === 'son' ? 'geri' : 'pas';
    const w = S.w, D = w.drill, p = w.players[0];
    if (D.result) return 'devam';
    if (D.id === 4) {
      if (w.charge < 0) return 'sut';
      const want = D.keeper > 0 ? -2.4 : 2.4;
      if (Math.abs(w.aim.z - want) > 0.7) return w.aim.z > want ? 'git-yukari' : 'git-asagi';
      return 'sut';
    }
    if (D.stage === 'hiz') return p.burstCd > 0 ? 'bekle' : 'hiz';
    let tx = D.mark.x, tz = D.mark.z;
    const c = D.cone;
    if (c) {
      // Koni yolun üstündeyse yanından dolaş.
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1;
      const k = ((c.x - p.x) * dx + (c.z - p.z) * dz) / (d * d);
      const off = ((c.x - p.x) * dz - (c.z - p.z) * dx) / d;
      if (k > 0 && k < 1 && Math.abs(off) < 1.9) {
        const side = off > 0 ? -1 : 1;
        tx = c.x + (dz / d) * 2.4 * side; tz = c.z - (dx / d) * 2.4 * side;
      }
    }
    const dx = tx - p.x, dz = tz - p.z;
    return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'git-sag' : 'git-sol') : (dz > 0 ? 'git-asagi' : 'git-yukari');
  }

  const RULES = {
    id: G, LEVELS, ERROR_TO_LEVEL,
    init, actions, apply, tik,
    status: (S) => (S.finished ? 'won' : 'playing'),
    progress: (S) => (S.done.filter(Boolean).length + (S.screen === 'drill' ? Math.min(0.9, S.round / level(S).rounds) : 0)) / LEVELS.length,
    phase: (S) => (S.screen === 'match' ? 'match' : level(S).id),
    level, help,
    step: (S) => ({ kind: S.screen === 'drill' ? 'move' : 'menu' }),
    jumpTo: (S, li) => { startLevel(S, li); return true; },
    goodActions: (S) => new Set([bot(S)]),
    bot,
    tags: (S, a) => {
      if (S.screen !== 'drill' || S.w.drill.result || a.id === 'geri' || a.id === 'bekle') return [];
      const k = level(S).drill === 1 ? 'K1' : 'K2';
      return [a.id === bot(S) ? `${k}:follow` : `${k}:violate`];
    },
    /** Verilen tohumla oyunu baştan sona bitiren doğru eylem dizisi. */
    structureWitness() {
      const seed = 1;
      const H = window.GAKernel(RULES);
      H.api.reset(seed);
      const route = [];
      for (let i = 0; i < 600 && H.api.status() === 'playing'; i++) { const a = bot(H.S); route.push(a); H.api.step(a); }
      return { version: 1, fill: G, routes: [{ seed, actions: route }] };
    },
  };
  window.GAME_RULES = RULES;
})();
