// Termal Mühendis (G06-02-18) — öğrenme ve oyun akışı. DOM yok. Sürüş surus.js'te, yamaç dunya.js'te.
// Kazanım: FB.6.5.1 (ısının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahmin).
(() => {
  'use strict';
  const ID = 'G06-02-18';
  const SU = () => window.SURUS;
  const FREE_SECONDS = 600; // her biten seviyeden sonra 10 dakika serbest iniş
  const L1 = `${ID}-L01`;
  const LEVELS = [{ id: L1, no: 1, phase: 'guided', errors: ['E_YON', 'E_ARALIK_DAR', 'E_ARALIK_GENIS'] }];
  const ERROR_TO_LEVEL = { E_YON: L1, E_ARALIK_DAR: L1, E_ARALIK_GENIS: L1 };
  // Köprü kirişi 80 m'lik modelde her 10 °C ısınmada 1 cm uzar (çeliğin gerçek değerine yakın).
  // İlk turlar sırayla; yanlıştan sonra koşul değişir, aynı soru bir daha gelmez.
  const HEATS = [30, 50, 40, 60, 80, 70, 90];
  const need = (dT) => dT / 10;
  const SAMPLES = [10, 20];
  const MAX_GAP = 12;
  const TICKS = 8; // doğrulayıcı/klavye için bir eylem adımı (saniyenin yaklaşık yedide biri)

  const emit = (S, type, payload) => { S.events.push({ type, payload }); if (S.events.length > 40) S.events.shift(); };
  const level = (S) => LEVELS[S.li];
  const help = (S) => Math.min(2, (S.round === 0 ? 1 : 0) + S.fails);
  const taskId = (S) => `${level(S).id}-T${S.q + 1}`;

  function init(seed) {
    return { screen: 'menu', li: 0, round: 0, q: 0, fails: 0, step: 'tahmin', sample: 0, gap: 0, guess: null, w: null, built: null, rideFails: 0, done: [false], stats: { tasks: 0, ok: 0, alone: 0 }, free: 0, runs: 0, best: 0, seedNo: seed, events: [], note: null, why: null, finished: false };
  }
  const dT = (S) => HEATS[S.q % HEATS.length];

  function startLevel(S) {
    S.round = 0; S.q = 0; S.fails = 0; S.rideFails = 0; S.built = null; S.stats = { tasks: 0, ok: 0, alone: 0 }; S.note = null;
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
    S.screen = 'ride'; S.w = SU().make('ders');
  }
  function toShelter(S) {
    S.screen = 'shelter'; S.w = null; S.built = null; S.rideFails = 0; S.gap = 0; S.guess = null; S.note = null;
    S.step = S.round === 0 && S.sample < 20 ? 'tahmin' : 'ayar';
  }
  function rideOut(S) {
    const want = need(dT(S)), ok = S.gap === want;
    const code = ok ? null : S.gap < want ? 'E_ARALIK_DAR' : 'E_ARALIK_GENIS';
    S.built = { built: S.gap, need: want, ok, dT: dT(S), hint: help(S) };
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'aralik', correct: ok, errorCode: code, hintLevel: S.built.hint, response: `${S.gap}cm/${dT(S)}C` });
    cross(S);
  }
  const cross = (S) => {
    S.screen = 'ride';
    S.w = SU().make('ders', { s: 206, v: 19, gap: 34, bridge: { built: S.built.built, need: S.built.need, ok: S.built.ok } });
  };

  /** Doğru kurulan köprüden geçiş (ya da üç düşüşten sonra ders sayılır). */
  function passed(S) {
    S.stats.tasks += 1; S.stats.ok += 1;
    const alone = S.built.hint === 0;
    if (alone) S.stats.alone += 1;
    if (S.round === 0) emit(S, 'tutorial_completed', { levelId: level(S).id });
    S.w = null;
    if (S.round >= 1 && alone) {
      S.done[S.li] = true; S.free = FREE_SECONDS; S.screen = 'done';
      emit(S, 'level_completed', { levelId: level(S).id, phase: level(S).phase, tasksTotal: S.stats.tasks, tasksCorrect: S.stats.ok, tasksIndependentCorrect: S.stats.alone });
      return;
    }
    S.screen = 'passed';
  }

  function settle(S) {
    const w = S.w;
    if (!w) return;
    if (S.screen === 'free') {
      if (w.crash || w.end) { S.best = Math.max(S.best, Math.round(w.score)); S.why = w.crash; S.screen = 'freeOver'; }
      return;
    }
    const C = window.DUNYA.COURSES.ders;
    if (w.crash) {
      S.why = w.crash;
      const bridge = w.crash === 'bukuldu' || w.crash === 'aralik';
      if (S.built && !bridge && S.built.ok) S.rideFails += 1;
      S.screen = 'crash';
    } else if (!S.built && w.s >= C.shelter) toShelter(S);
    else if (S.built && w.end) {
      // Yanlış kurulan köprü hiçbir yoldan geçilmiş sayılmaz.
      if (S.built.ok) passed(S); else { S.why = S.built.built < S.built.need ? 'bukuldu' : 'aralik'; S.screen = 'crash'; }
    }
  }

  function tik(S, input) {
    if (!S.w || (S.screen !== 'ride' && S.screen !== 'free')) return;
    SU().tick(S.w, input);
    if (S.screen === 'free') { S.free = Math.max(0, S.free - SU().DT); if (S.free === 0 && !S.w.crash) S.w.end = true; }
    settle(S);
  }

  /** Düşüşten sonra: nereden devam edilir. */
  function resume(S) {
    if (S.why === 'bukuldu' || S.why === 'aralik') {
      // Köprü yanlış kurulmuştu: koşul değişir, yeniden kurulur.
      S.fails += 1; S.q += 1;
      return toShelter(S);
    }
    if (!S.built) { S.screen = 'ride'; S.w = SU().make('ders'); return; }
    // Kurulum doğruydu, sürüşte düşüldü: üçüncü düşüşte ders sayılır, ilerleme kaybolmaz.
    if (S.built.ok && S.rideFails >= 3) { S.note = 'sayildi'; return passed(S); }
    cross(S);
  }
  function nextRound(S) { S.round += 1; S.q += 1; S.fails = 0; toShelter(S); }

  const RIDE = ['sol', 'sag', 'egil', 'zipla', 'hiz', 'tut'];
  function ids(S) {
    switch (S.screen) {
      case 'menu': return ['level-1', ...(S.done[0] ? ['serbest', 'bitir'] : []), 'bekle'];
      case 'ride': case 'free': return [...RIDE, 'geri', 'bekle'];
      case 'shelter':
        if (S.step === 'tahmin') return ['tahmin-uzar', 'tahmin-kisalir', 'tahmin-ayni', 'geri', 'bekle'];
        if (S.step === 'deney') return ['isit', 'geri', 'bekle'];
        return [...(S.gap < MAX_GAP ? ['aralik-arti'] : []), ...(S.gap > 0 ? ['aralik-eksi'] : []), 'yola-cik', 'geri', 'bekle'];
      case 'crash': return ['devam', 'geri', 'bekle'];
      case 'passed': return ['devam', 'geri', 'bekle'];
      case 'done': return ['serbest', 'geri', 'bekle'];
      case 'freeOver': return S.free > 0 ? ['serbest', 'geri', 'bekle'] : ['geri', 'bekle'];
      default: return [];
    }
  }
  const actions = (S) => ids(S).map((id) => (id === 'bekle' ? { id, idle: true } : { id }));

  function apply(S, act) {
    const id = act.id;
    if (S.screen === 'ride' || S.screen === 'free') {
      if (id === 'geri') { S.screen = 'menu'; S.w = null; return; }
      const input = { x: id === 'sol' ? -0.7 : id === 'sag' ? 0.7 : 0, egil: id === 'egil', zipla: id === 'zipla', hiz: id === 'hiz', tut: id === 'tut' };
      for (let i = 0; i < TICKS && (S.screen === 'ride' || S.screen === 'free'); i++) tik(S, input);
      return;
    }
    if (id === 'bekle') return;
    if (id === 'geri') { S.screen = 'menu'; S.w = null; return; }
    if (id === 'bitir') { S.finished = true; return; }
    if (id === 'level-1') { S.sample = 0; return startLevel(S); }
    if (id === 'serbest') { if (S.free <= 0) S.free = FREE_SECONDS; S.runs += 1; S.screen = 'free'; S.w = SU().make('serbest'); return; }
    if (id === 'devam') return S.screen === 'passed' ? nextRound(S) : resume(S);
    if (id.startsWith('tahmin-')) {
      const ok = id === 'tahmin-uzar';
      emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'yon', correct: ok, errorCode: ok ? null : 'E_YON', hintLevel: help(S), response: id.slice(7) });
      S.guess = id.slice(7); S.step = 'deney';
      if (!ok) S.fails += 1;
      return;
    }
    if (id === 'isit') { S.sample = SAMPLES[Math.min(SAMPLES.length - 1, SAMPLES.indexOf(S.sample) + 1)]; if (S.sample === 20) S.step = 'ayar'; return; }
    if (id === 'aralik-arti') { S.gap = Math.min(MAX_GAP, S.gap + 1); return; }
    if (id === 'aralik-eksi') { S.gap = Math.max(0, S.gap - 1); return; }
    if (id === 'yola-cik') return rideOut(S);
  }

  /** Doğrulayıcının doğru oyuncusu. */
  function bot(S) {
    if (S.screen === 'menu') return S.done[0] ? 'bitir' : 'level-1';
    if (S.screen === 'shelter') {
      if (S.step === 'tahmin') return 'tahmin-uzar';
      if (S.step === 'deney') return 'isit';
      const n = need(dT(S));
      return S.gap < n ? 'aralik-arti' : S.gap > n ? 'aralik-eksi' : 'yola-cik';
    }
    if (S.screen === 'ride' || S.screen === 'free') {
      const a = SU().pilot(S.w);
      if (a.hiz) return 'hiz';
      if (a.zipla) return 'zipla';
      // Kesikli adımda yön: istenen dönüşle şimdiki yön arasındaki fark.
      const d = a.x * 0.58 - S.w.head;
      return d > 0.16 ? 'sag' : d < -0.16 ? 'sol' : !S.w.air && Math.abs(a.x) < 0.35 ? 'egil' : 'bekle';
    }
    if (S.screen === 'done' || S.screen === 'freeOver') return 'geri';
    return 'devam';
  }

  const RULES = {
    id: ID, LEVELS, ERROR_TO_LEVEL, HEATS, need,
    init, actions, apply, tik, dT, help,
    status: (S) => (S.finished ? 'won' : 'playing'),
    progress: (S) => (S.done[0] ? 1 : Math.min(0.9, (S.round * 2 + (S.built ? 1.5 : S.screen === 'shelter' ? 1 : S.w ? S.w.s / 420 : 0)) / 4)),
    phase: (S) => (S.screen === 'free' || S.screen === 'freeOver' ? 'serbest' : level(S).id),
    level,
    step: (S) => ({ kind: S.screen === 'ride' || S.screen === 'free' ? 'move' : S.screen === 'shelter' ? 'choice' : 'menu' }),
    jumpTo: (S) => { S.done = [false]; S.sample = 0; startLevel(S); return true; },
    migrate: (snap) => (snap && typeof snap.screen === 'string' && Array.isArray(snap.done) ? snap : null),
    goodActions: (S) => new Set([bot(S)]),
    bot,
    tags: (S, a) => (S.screen === 'shelter' && a.id.startsWith('tahmin-') ? [a.id === 'tahmin-uzar' ? 'K1:follow' : 'K1:violate']
      : S.screen === 'shelter' && a.id === 'yola-cik' ? [S.gap === need(dT(S)) ? 'K2:follow' : 'K2:violate'] : []),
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
