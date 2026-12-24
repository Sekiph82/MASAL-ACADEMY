// Coğrafya Kâşifi — saf kurallar (DOM yok). Yer bilgisi land.js'teki ölçülebilir araziye dayanır.
(() => {
  'use strict';
  const ID = 'G06-05-10';
  // yuk: çevresine göre yükselti · egim · su: akarsu/deniz ilişkisi
  const FORMS = {
    vadi: { yuk: 'cukur', egim: 'duz', su: 'akarsu', kar: false },
    plato: { yuk: 'yuksek', egim: 'duz', su: 'yarik', kar: false },
    ova: { yuk: 'alcak', egim: 'duz', su: 'akarsu', kar: false },
    delta: { yuk: 'alcak', egim: 'duz', su: 'agiz', kar: false },
    koy: { yuk: 'alcak', egim: 'duz', su: 'koy', kar: false },
    yamac: { yuk: 'orta', egim: 'dik', su: 'yok', kar: false },
    dag: { yuk: 'yuksek', egim: 'dik', su: 'yok', kar: true },
  };
  const ERR = { yuk: 'E_HEIGHT', egim: 'E_SLOPE', su: 'E_WATER', kar: 'E_HEIGHT' };
  const RULE = { yuk: 'K1', egim: 'K2', su: 'K3', kar: 'K1' };
  // need: istek bu özellikleri sırayla ister; ilk uymayan özellik yanlışın nedenidir.
  const T = (id, w, site, need, build) => ({ id, w, site, need, build });
  const TASKS = [
    T('vadi1', 0, 'vadi', { egim: ['duz'], yuk: ['cukur'], su: ['akarsu'] }, 'yol'),
    T('plato1', 0, 'plato', { yuk: ['yuksek'], egim: ['duz'] }, 'suru'), T('plato2', 0, 'plato', { yuk: ['yuksek'], egim: ['duz'] }, 'bugday'),
    T('ova1', 0, 'ova', { egim: ['duz'], yuk: ['alcak'], su: ['akarsu'] }, 'sehir'), T('ova2', 0, 'ova', { egim: ['duz'], yuk: ['alcak'], su: ['akarsu'] }, 'demiryolu'),
    T('delta1', 0, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'pirinc'), T('delta2', 0, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'bahce'),
    T('koy1', 0, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'balikci'), T('koy2', 0, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'liman'),
    T('yamac1', 0, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'bag'), T('yamac2', 0, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'zeytin'),
    T('dag1', 0, 'dag', { yuk: ['yuksek'], egim: ['dik'], kar: [true] }, 'kayak'), T('dag2', 0, 'dag', { yuk: ['yuksek'], egim: ['dik'], kar: [true] }, 'dagevi'),
    T('t-vadi1', 1, 'vadi', { egim: ['duz'], yuk: ['cukur'], su: ['akarsu'] }, 'yol'), T('t-vadi2', 1, 'vadi', { egim: ['duz'], yuk: ['cukur'], su: ['akarsu'] }, 'yol'),
    T('t-delta1', 1, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'kasaba'), T('t-delta2', 1, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'pirinc'),
    T('t-yamac1', 1, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'cay'), T('t-yamac2', 1, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'findik'),
    T('t-koy1', 1, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'liman'), T('t-koy2', 1, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'balikci'),
  ];
  const BY = Object.fromEntries(TASKS.map((t) => [t.id, t]));
  const ALL = ['E_HEIGHT', 'E_SLOPE', 'E_WATER'];
  const LEVELS = [
    { id: ID + '-L01', phase: 'model', w: 0, pick: [['vadi1']], maxHint: 3, errors: ALL },
    { id: ID + '-L02', phase: 'guided', w: 0, pick: [['plato1', 'plato2'], ['ova1', 'ova2']], maxHint: 3, errors: ALL },
    { id: ID + '-L03', phase: 'independent', w: 0, pick: [['delta1', 'delta2'], ['yamac1', 'yamac2', 'dag1', 'dag2'], ['koy1', 'koy2']], maxHint: 1, errors: ALL },
    { id: ID + '-L04', phase: 'transfer', w: 1, pick: [['t-vadi1', 't-vadi2'], ['t-delta1', 't-delta2'], ['t-yamac1', 't-yamac2', 't-koy1', 't-koy2']], maxHint: 1, errors: ALL },
  ];
  const ERROR_TO_LEVEL = { E_HEIGHT: ID + '-L02', E_SLOPE: ID + '-L02', E_WATER: ID + '-L01' };
  const SITES = [['vadi', 'plato', 'ova', 'delta', 'koy', 'yamac', 'dag'], ['vadi', 'plato', 'delta', 'koy', 'yamac', 'dag']];
  const INDEP = new Set(['independent', 'transfer']);

  const level = (S) => LEVELS[S.li];
  const cur = (S) => BY[S.q[S.qi]];
  // Uymayan ilk özellik; null ise yer isteğe uyar.
  function mismatch(task, site) { const f = FORMS[site]; for (const [k, ok] of Object.entries(task.need)) if (!ok.includes(f[k])) return k; return null; }
  const emit = (S, type, payload) => { S.events.push({ type, payload }); };

  // Oyuncu kendi sütunlarını seed'e bağlı sırayla görür; ad ve sıra ipucu vermez.
  function order(S, w) { const a = SITES[w].slice(); let r = (S.salt + w * 97 + 13) >>> 0; for (let i = a.length - 1; i > 0; i--) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; const j = r % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function openLevel(S, li) {
    S.li = li; S.qi = 0; S.wrongs = 0; S.hint = 0; S.at = null; S.err = null; S.landed = null; S.done = false;
    const L = LEVELS[li], n = (S.plays[L.id] = (S.plays[L.id] || 0) + 1) - 1;
    S.q = L.pick.map((pool, k) => pool[(S.salt + k * 3 + n) % pool.length]); S.base = S.q.length; S.clean = []; S.helped = false;
    S.sites = order(S, L.w); S.step = 'intro'; S.w = L.w;
    emit(S, 'level_started', { levelId: L.id, phase: L.phase });
  }
  function init(seed) {
    const S = { v: 1, salt: seed >>> 0, li: 0, plays: {}, mastered: {}, completed: {}, stars: {}, unlocked: 0, built: [], found: [], events: [], stats: { land: 0, wrong: 0 }, q: [], qi: 0 };
    openLevel(S, 0); return S;
  }
  function jumpTo(S, li) { if (li < 0 || li >= LEVELS.length || li > S.unlocked) return false; openLevel(S, li); return true; }

  const IDLE = { id: 'listen', idle: true };
  function actions(S) {
    if (S.done) return [{ id: 'again' }, IDLE];
    if (S.step === 'intro') return [{ id: 'start' }, IDLE];
    if (S.step === 'landed') return [{ id: 'next' }, IDLE];
    const a = S.sites.map((s, i) => ({ id: 'fly-' + (i + 1), site: s })).filter((x) => x.site !== S.at);
    if (S.at) a.unshift({ id: 'confirm-land' });
    if (S.hint < level(S).maxHint) a.push({ id: 'hint' });
    a.push(IDLE);
    return a;
  }
  const siteOf = (S, id) => S.sites[Number(id.slice(4)) - 1];
  function apply(S, a) {
    const id = a.id, L = level(S), t = cur(S); S.events = [];
    if (id === 'again') { openLevel(S, 0); S.built = []; return; }
    if (id === 'start') { S.step = 'fly'; return; }
    if (id === 'listen') return;
    if (id === 'hint') { S.hint++; S.helped = true; emit(S, 'hint_used', { levelId: L.id, taskId: ID + '-' + t.id, hintLevel: S.hint }); return; }
    if (id.startsWith('fly-')) { S.at = siteOf(S, id); S.err = null; return; }
    if (id === 'confirm-land') {
      const bad = mismatch(t, S.at), ok = bad === null; S.stats.land++;
      emit(S, 'attempt', { levelId: L.id, taskId: ID + '-' + t.id, stepId: 'yer', correct: ok, errorCode: ok ? null : ERR[bad], hintLevel: S.hint, response: S.at });
      S.landed = S.at; S.err = bad; S.step = 'landed';
      if (ok) {
        if (S.wrongs === 0 && S.hint === 0) S.clean.push(t.id);
        S.built.push({ w: L.w, site: S.at, build: t.build }); if (!S.found.includes(S.at)) S.found.push(S.at);
      } else {
        S.wrongs++; S.stats.wrong++;
        // Bağımsız bölümde yanıltan yer için sıraya farklı bir istek eklenir (en çok iki ek ölçüm).
        if (INDEP.has(L.phase) && S.wrongs === 1 && S.q.length < S.base + 2) { const alt = TASKS.find((x) => x.w === L.w && x.site === t.site && !S.q.includes(x.id)); if (alt) S.q.push(alt.id); }
        if (S.wrongs >= 2 && S.hint < L.maxHint) { S.hint++; S.helped = true; emit(S, 'hint_used', { levelId: L.id, taskId: ID + '-' + t.id, hintLevel: S.hint }); }
      }
      return;
    }
    if (id === 'next') {
      if (S.err) { S.step = 'fly'; S.at = null; S.landed = null; return; }
      S.qi++; S.wrongs = 0; S.hint = 0; S.at = null; S.landed = null; S.err = null; S.step = 'fly';
      if (S.qi < S.q.length) return;
      const total = S.q.length, ind = INDEP.has(L.phase) ? S.clean.length : 0;
      emit(S, 'level_completed', { levelId: L.id, phase: L.phase, tasksTotal: total, tasksCorrect: total, tasksIndependentCorrect: ind });
      if (L.phase === 'guided') emit(S, 'tutorial_completed', { levelId: L.id });
      S.completed[L.id] = true;
      // Ustalık: en az iki farklı istek ilk denemede ve ipucusuz, yanlış oranı en çok üçte bir.
      const ok = INDEP.has(L.phase) && ind >= 2 && ind * 3 >= total * 2; if (ok) S.mastered[L.id] = true;
      S.stars[L.id] = Math.max(S.stars[L.id] || 0, S.clean.length === total ? 3 : ok ? 2 : 1);
      S.unlocked = Math.max(S.unlocked, Math.min(LEVELS.length - 1, S.li + 1));
      if (S.li + 1 < LEVELS.length) openLevel(S, S.li + 1); else { S.done = true; S.step = 'end'; S.qi = S.q.length - 1; }
    }
  }
  const goodActions = (S) => {
    if (S.done) return new Set(['again']); if (S.step === 'intro') return new Set(['start']); if (S.step === 'landed') return new Set(['next']);
    const t = cur(S); return new Set([S.at === t.site ? 'confirm-land' : 'fly-' + (S.sites.indexOf(t.site) + 1)]);
  };
  function tags(S, a) {
    if (S.step !== 'fly' || S.done) return []; const t = cur(S);
    const site = a.id === 'confirm-land' ? S.at : a.id.startsWith('fly-') ? siteOf(S, a.id) : null; if (!site) return [];
    const bad = mismatch(t, site); return bad ? [RULE[bad] + ':violate'] : Object.keys(t.need).map((k) => RULE[k] + ':follow');
  }
  const total = LEVELS.reduce((n, l) => n + l.pick.length, 0);
  const progress = (S) => S.done ? 1 : (LEVELS.slice(0, S.li).reduce((n, l) => n + l.pick.length, 0) + Math.min(S.qi, level(S).pick.length)) / total;
  function witness(seed) { const S = init(seed), out = []; while (!S.done && out.length < 200) { const id = [...goodActions(S)][0]; out.push(id); apply(S, { id }); } return out; }
  window.GAME_RULES = {
    ID, FORMS, TASKS, LEVELS, ERROR_TO_LEVEL, SITES, init, actions, apply, tags, goodActions, mismatch, level, cur, jumpTo, progress,
    status: (S) => S.done ? 'won' : 'playing', phase: (S) => 'unit-' + (S.li + 1), step: (S) => ({ kind: S.step }),
    structureWitness: () => ({ version: 1, fill: 'none', routes: [1, 2, 3].map((seed) => ({ seed, actions: witness(seed) })) }),
  };
})();
