// Termal Mühendis (G06-02-18) — öğrenme ve oyun akışı. DOM yok. Sürüş surus.js'te, yamaç dunya.js'te.
// Kazanım: FB.6.5.1 (ısının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahmin).
(() => {
  'use strict';
  const ID = 'G06-02-18';
  const SU = () => window.SURUS;
  const FREE_SECONDS = 600; // her biten seviyeden sonra 10 dakika serbest iniş
  const I = () => window.ISLER;
  const lid = (no) => `${ID}-L${String(no).padStart(2, '0')}`;
  const JOBS = window.ISLER.JOBS;
  const LEVELS = JOBS.map((j, i) => ({ id: lid(i + 1), no: i + 1, phase: j.phase, errors: j.errors, job: j.id }));
  const ERROR_TO_LEVEL = Object.fromEntries(LEVELS.flatMap((l) => l.errors.map((e) => [e, l.id])));
  const TICKS = 8; // doğrulayıcı/klavye için bir eylem adımı (saniyenin yaklaşık yedide biri)

  const emit = (S, type, payload) => { S.events.push({ type, payload }); if (S.events.length > 40) S.events.shift(); };
  const level = (S) => LEVELS[S.li];
  const job = (S) => JOBS[S.li];
  const cond = (S) => job(S).conds[S.q % job(S).conds.length];
  // Sınav seviyesinde ilk deneme yardımsızdır.
  const help = (S) => Math.min(2, (S.round === 0 && job(S).phase !== 'exam' ? 1 : 0) + S.fails);
  // Görev kimliği koşulu gösterir; yeniden açılan seviye kaldığı yerden sonraki koşulla başlar.
  const taskId = (S) => `${level(S).id}-T${(S.q % job(S).conds.length) + 1}`;
  const unlocked = (S) => Math.min(LEVELS.length, S.done.lastIndexOf(true) + 2);
  const answer = (S) => {
    const j = job(S), v = S.gap;
    if (j.type === 'derz') return `${I().digits(v, 5, 3).join('-')}cm`;
    if (j.type === 'sec') return I().digits(v, 5, 2).join('-');
    if (j.type === 'uc') return I().digits(v, 32, 3).join('-');
    return String(v);
  };

  function init(seed) {
    return { screen: 'menu', li: 0, round: 0, q: 0, fails: 0, step: 'tahmin', sample: 0, gap: 0, guess: null, w: null, built: null, rideFails: 0, done: LEVELS.map(() => false), used: LEVELS.map(() => seed - 1), stats: { tasks: 0, ok: 0, alone: 0 }, free: 0, runs: 0, best: 0, seedNo: seed, events: [], note: null, why: null, wrong: null, finished: false };
  }

  function startLevel(S, li) {
    S.li = li; S.round = 0; S.q = S.used[li]; S.fails = 0; S.sample = 0; S.rideFails = 0; S.built = null; S.wrong = null; S.stats = { tasks: 0, ok: 0, alone: 0 }; S.note = null;
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
    S.screen = 'ride'; S.w = SU().make(job(S).course);
  }
  function toShelter(S) {
    const j = job(S);
    S.used[S.li] = S.q + 1;
    S.screen = 'shelter'; S.w = null; S.built = null; S.rideFails = 0; S.gap = j.start(); S.guess = null; S.note = null; S.wrong = null;
    S.step = S.round === 0 && j.predict && S.sample < j.observe[j.observe.length - 1] ? 'tahmin' : 'ayar';
  }
  function build(S) {
    const j = job(S), c = cond(S), code = j.judge(c, S.gap), ok = code === null;
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'kur', correct: ok, errorCode: code, hintLevel: help(S), response: answer(S) });
    // Yanlış kurulum: köprü, ray ve tel sürüşte bozulur; öbürleri sığınakta, nesnenin kendisinde görünür.
    if (!ok && !j.inRide) { S.wrong = code; S.step = 'yanlis'; S.fails += 1; return; }
    S.built = { built: S.gap, ok, hint: help(S), code, why: ok ? null : j.fault(c, S.gap) };
    cross(S);
  }
  const cross = (S) => {
    const C = window.DUNYA.COURSES[job(S).course];
    S.screen = 'ride';
    S.w = SU().make(C.id, { s: C.shelter + 1, v: 19, gap: 34, heat: job(S).id === 'bidon' ? 2 : 0, bridge: C.bridge ? { ok: S.built.ok, under: S.built.why !== 'aralik' && S.built.why !== 'ray_genis' && S.built.why !== 'tel_sarkik', why: S.built.why } : null });
  };

  /** Doğru kurulan yapıdan geçiş (ya da üç düşüşten sonra ders sayılır). */
  function passed(S) {
    S.stats.tasks += 1; S.stats.ok += 1;
    const alone = S.built.hint === 0;
    if (alone) S.stats.alone += 1;
    if (S.round === 0) emit(S, 'tutorial_completed', { levelId: level(S).id });
    S.w = null;
    // Ustalık: yardımsız ve farklı koşullu ikinci görev de gerekir (sınavda da).
    if (alone && S.round >= 1) {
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
    const C = window.DUNYA.COURSES[w.c];
    if (w.crash) {
      S.why = w.crash;
      if (S.built && S.built.ok) S.rideFails += 1;
      S.screen = 'crash';
    } else if (!S.built && w.s >= C.shelter) toShelter(S);
    else if (S.built && w.end) {
      // Yanlış kurulan yapı hiçbir yoldan geçilmiş sayılmaz.
      if (S.built.ok) passed(S); else { S.why = S.built.why; S.screen = 'crash'; }
    }
  }

  function tik(S, input) {
    if (!S.w || (S.screen !== 'ride' && S.screen !== 'free')) return;
    SU().tick(S.w, input);
    if (S.screen === 'free') { S.free = Math.max(0, S.free - SU().DT); if (S.free === 0 && !S.w.crash) S.w.end = true; }
    settle(S);
  }

  /** Düşüşten sonra: nereden devam edilir. Her zaman son sığınaktan, hemen. */
  function resume(S) {
    if (S.built && !S.built.ok) {
      // Yapı yanlış kurulmuştu: koşul değişir, yeniden kurulur.
      S.fails += 1; S.q += 1;
      return toShelter(S);
    }
    if (!S.built) { S.screen = 'ride'; S.w = SU().make(job(S).course); return; }
    // Kurulum doğruydu, sürüşte düşüldü: üçüncü düşüşte ders sayılır, ilerleme kaybolmaz.
    if (S.rideFails >= 3) { S.note = 'sayildi'; return passed(S); }
    cross(S);
  }
  function nextRound(S) { S.round += 1; S.q += 1; S.fails = 0; toShelter(S); }

  const RIDE = ['sol', 'sag', 'egil', 'zipla', 'hiz', 'tut'];
  function ids(S) {
    switch (S.screen) {
      case 'menu': return [...LEVELS.slice(0, unlocked(S)).map((l) => `level-${l.no}`), ...(S.done[0] ? ['serbest', 'bitir'] : []), 'bekle'];
      case 'ride': case 'free': return [...RIDE, 'geri', 'bekle'];
      case 'shelter': {
        if (S.step === 'tahmin') return ['tahmin-uzar', 'tahmin-kisalir', 'tahmin-ayni', 'geri', 'bekle'];
        if (S.step === 'deney') return ['isit', 'geri', 'bekle'];
        if (S.step === 'yanlis') return ['yeniden', 'geri', 'bekle'];
        return [...builds(S), ...(job(S).ready(S.gap) ? ['yola-cik'] : []), 'geri', 'bekle'];
      }
      case 'crash': return ['devam', 'geri', 'bekle'];
      case 'passed': return ['devam', 'geri', 'bekle'];
      case 'done': return ['serbest', ...(S.li + 1 < LEVELS.length ? [`level-${S.li + 2}`] : []), 'geri', 'bekle'];
      case 'freeOver': return S.free > 0 ? ['serbest', 'geri', 'bekle'] : ['geri', 'bekle'];
      default: return [];
    }
  }
  /** Sığınakta cevabı değiştiren eylemler: her iş türünün kendi dokunuşu. */
  function builds(S) {
    const j = job(S), v = S.gap;
    if (j.type === 'mark') return [...(v < j.max ? ['aralik-arti'] : []), ...(v > j.min ? ['aralik-eksi'] : [])];
    if (j.type === 'derz') return ['derz-0', 'derz-1', 'derz-2'];
    if (j.type === 'sec') return cond(S).flatMap((free, i) => free.map((o) => `sec-${i}-${o}`));
    const d = I().digits(v, 32, 3);
    return j.limits.flatMap(([lo, hi], i) => [...(d[i] < hi ? [`uc-${i}-arti`] : []), ...(d[i] > lo ? [`uc-${i}-eksi`] : [])]);
  }
  /** Bir kurma eyleminden sonraki cevap değeri. */
  function change(S, id) {
    const j = job(S), [kind, a, b] = id.split('-');
    if (kind === 'aralik') return Math.max(j.min, Math.min(j.max, S.gap + (a === 'arti' ? 1 : -1)));
    if (kind === 'derz') { const d = I().digits(S.gap, 5, 3); d[a] = (d[a] + 1) % 5; return I().pack(d, 5); }
    if (kind === 'sec') { const d = I().digits(S.gap, 5, 2); d[a] = Number(b); return I().pack(d, 5); }
    const d = I().digits(S.gap, 32, 3), [lo, hi] = j.limits[a];
    d[a] = Math.max(lo, Math.min(hi, d[a] + (b === 'arti' ? 1 : -1)));
    return I().pack(d, 32);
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
    if (id.startsWith('level-')) return startLevel(S, Number(id.slice(6)) - 1);
    if (id === 'serbest') { if (S.free <= 0) S.free = FREE_SECONDS; S.runs += 1; S.screen = 'free'; S.w = SU().make('serbest'); return; }
    if (id === 'devam') return S.screen === 'passed' ? nextRound(S) : resume(S);
    if (id === 'yeniden') { S.q += 1; const f = S.fails; toShelter(S); S.fails = f; return; }
    if (id.startsWith('tahmin-')) {
      const ok = id.slice(7) === job(S).predict;
      emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'yon', correct: ok, errorCode: ok ? null : level(S).errors[0], hintLevel: help(S), response: id.slice(7) });
      S.guess = id.slice(7); S.step = 'deney';
      if (!ok) S.fails += 1;
      return;
    }
    if (id === 'isit') { const steps = job(S).observe; S.sample = steps[Math.min(steps.length - 1, steps.indexOf(S.sample) + 1)]; if (S.sample === steps[steps.length - 1]) S.step = 'ayar'; return; }
    if (id === 'yola-cik') return build(S);
    S.gap = change(S, id);
  }

  /** Doğru cevaba götüren sıradaki kurma eylemi. */
  function solve(S) {
    const j = job(S), want = j.right(cond(S)), D = I().digits;
    if (S.gap === want) return 'yola-cik';
    if (j.type === 'mark') return S.gap < want ? 'aralik-arti' : 'aralik-eksi';
    if (j.type === 'derz') return `derz-${D(S.gap, 5, 3).findIndex((d, i) => d !== D(want, 5, 3)[i])}`;
    if (j.type === 'sec') { const i = D(S.gap, 5, 2).findIndex((d, k) => d !== D(want, 5, 2)[k]); return `sec-${i}-${D(want, 5, 2)[i]}`; }
    const d = D(S.gap, 32, 3), w = D(want, 32, 3), i = d.findIndex((x, k) => x !== w[k]);
    return `uc-${i}-${d[i] < w[i] ? 'arti' : 'eksi'}`;
  }

  /** Doğrulayıcının doğru oyuncusu. */
  function bot(S) {
    if (S.screen === 'menu') { const n = S.done.indexOf(false); return n < 0 ? 'bitir' : `level-${n + 1}`; }
    if (S.screen === 'shelter') {
      if (S.step === 'tahmin') return `tahmin-${job(S).predict}`;
      if (S.step === 'deney') return 'isit';
      if (S.step === 'yanlis') return 'yeniden';
      return solve(S);
    }
    if (S.screen === 'ride' || S.screen === 'free') {
      const a = SU().pilot(S.w);
      if (a.zipla) return 'zipla';
      if (a.duck) return 'egil';
      if (a.hiz) return 'hiz';
      // Kesikli adımda yön: istenen dönüşle şimdiki yön arasındaki fark.
      const d = a.x * 0.58 - S.w.head;
      return d > 0.16 ? 'sag' : d < -0.16 ? 'sol' : !S.w.air && Math.abs(a.x) < 0.35 ? 'egil' : 'bekle';
    }
    if (S.screen === 'done' || S.screen === 'freeOver') return 'geri';
    return 'devam';
  }

  const RULES = {
    id: ID, LEVELS, ERROR_TO_LEVEL,
    init, actions, apply, tik, help, job, cond, solve, unlocked,
    status: (S) => (S.finished ? 'won' : 'playing'),
    progress: (S) => (S.done.filter(Boolean).length + (S.done[S.li] || S.screen === 'menu' ? 0 : Math.min(0.9, (S.round * 2 + (S.built ? 1.5 : S.screen === 'shelter' ? 1 : 0)) / 4))) / LEVELS.length,
    phase: (S) => (S.screen === 'free' || S.screen === 'freeOver' ? 'serbest' : level(S).id),
    level,
    step: (S) => ({ kind: S.screen === 'ride' || S.screen === 'free' ? 'move' : S.screen === 'shelter' ? 'choice' : 'menu' }),
    jumpTo: (S, id) => { const i = typeof id === 'number' ? id : Math.max(0, LEVELS.findIndex((l) => l.id === id)); S.done = LEVELS.map((_, k) => k < i); startLevel(S, i); return true; },
    migrate: (snap) => (snap && typeof snap.screen === 'string' && Array.isArray(snap.done) ? { ...snap, done: LEVELS.map((_, i) => !!snap.done[i]), used: LEVELS.map((_, i) => snap.used?.[i] || 0) } : null),
    goodActions: (S) => new Set([bot(S)]),
    bot,
    tags: (S, a) => (S.screen === 'shelter' && a.id.startsWith('tahmin-') ? [a.id === `tahmin-${job(S).predict}` ? 'K1:follow' : 'K1:violate']
      : S.screen === 'shelter' && a.id === 'yola-cik' ? [job(S).judge(cond(S), S.gap) === null ? 'K2:follow' : 'K2:violate'] : []),
    structureWitness() {
      const seed = 1;
      const H = window.GAKernel(RULES);
      H.api.reset(seed);
      const route = [];
      for (let i = 0; i < 20000 && H.api.status() === 'playing'; i++) { const a = bot(H.S); route.push(a); H.api.step(a); }
      return { version: 1, fill: ID, routes: [{ seed, actions: route }] };
    },
  };
  window.GAME_RULES = RULES;
})();
