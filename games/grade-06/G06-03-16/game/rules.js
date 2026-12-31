// Kelime Fabrikası (G06-03-16) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
(() => {
  const C = window.KF_CONTENT;
  const GAME = 'G06-03-16';
  const L01 = `${GAME}-L01`;
  const LEVELS = [{ id: L01, n: 1, phase: 'guided', title: 'İlk Vardiya', skills: C.SKILLS.map((s) => s.id) }];
  const CODES = ['E_KOK_PARCALANDI', 'E_EK_PARCALANDI', 'E_BOLUNMEZ', 'E_EK_VAR', 'E_ANLAM', 'E_UYUM'];
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, L01]));

  const shuffle = (t, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const item = (S) => C.ITEMS[S.queue[S.i].key];
  const skill = (S) => C.SKILLS[S.queue[S.i].skill];
  const letters = (S) => Array.from(item(S).word);

  // Sonradan eklenen tekrarların kasa sırası: üreteç durumda tutulur, kayıtla birlikte aynı kalır.
  const ownRand = (S) => ({ rand: () => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; } });
  function emit(S, type, payload) { S.events.push({ type, payload }); }
  function openItem(S) {
    S.stage = 'work'; S.cuts = []; S.ropes = [true, true]; S.hint = 0; S.wrong = 0; S.bad = null;
    const it = item(S);
    S.order = it.kind === 'build' ? S.queue[S.i].order : null;
    S.fb = { key: S.queue[S.i].guided ? 'fb.guided' : it.kind === 'build' ? 'fb.build' : 'fb.work', tone: 'info' };
  }
  const entry = (t, key, sk, guided) => ({ key, skill: sk, guided, order: C.ITEMS[key].kind === 'build' ? shuffle(t, [0, 1, 2]) : null });

  function record(S, stepId, correct, code, response) {
    if (!correct) { S.wrong += 1; S.errors[code] = (S.errors[code] || 0) + 1; }
    const q = S.queue[S.i];
    emit(S, 'attempt', { levelId: L01, taskId: `${L01}-${skill(S).id}-${q.key}`, stepId, correct, errorCode: correct ? null : code, hintLevel: q.guided ? 1 : Math.min(3, S.hint), response: String(response).slice(0, 40) });
  }
  function solved(S) {
    const q = S.queue[S.i];
    const clean = !q.guided && S.hint === 0 && S.wrong === 0;
    S.stage = 'solved';
    S.run.total += 1; if (S.wrong === 0) { S.run.correct += 1; if (clean) S.run.independent += 1; }
    S.served += 1;
    emit(S, 'served', null);
    S.fb = { key: 'fb.solved', tone: 'ok' };
    // Becerinin son işi yardımsız değilse ya da bitiriş şartı sağlanmadıysa aynı becerinin yeni işi hemen arkasına eklenir.
    const next = S.queue[S.i + 1];
    if ((!next || next.skill !== q.skill) && !clean) {
      const sk = C.SKILLS[q.skill];
      const used = S.queue.filter((e) => e.skill === q.skill).map((e) => e.key);
      let pick = sk.pool.find((k) => !used.includes(k));
      if (!pick) pick = sk.pool[(sk.pool.indexOf(q.key) + 1) % sk.pool.length];
      S.queue.splice(S.i + 1, 0, entry(ownRand(S), pick, q.skill, false));
    } else if ((!next || next.skill !== q.skill) && clean) S.mastered[q.skill] = true;
  }
  function finish(S) {
    S.done = true; S.stage = 'done';
    const r = S.run;
    emit(S, 'level_completed', { levelId: L01, phase: LEVELS[0].phase, tasksTotal: r.total, tasksCorrect: r.correct, tasksIndependentCorrect: r.independent });
    emit(S, 'tutorial_completed', { levelId: L01 });
    S.fb = { key: 'ending.won', tone: 'ok' };
  }

  /** Doğru yoldaki eylemler (tags, doğrulama tanığı, testler). */
  function goodActions(S) {
    const g = new Set();
    if (S.done) return g;
    if (S.stage === 'solved') { g.add('next'); return g; }
    const it = item(S);
    if (it.kind === 'build') { g.add(`drop-${S.order.indexOf(it.options.findIndex((o) => !o.err))}`); return g; }
    if (it.cuts.length && !(S.ropes[0] && S.ropes[1])) { g.add('retie'); return g; }
    if (it.cuts.length) { for (const k of it.cuts) if (!S.cuts.includes(k)) g.add(`cut-${k}`); return g; }
    if (S.ropes[0]) g.add('rope-L'); if (S.ropes[1]) g.add('rope-R');
    return g;
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CODES, item, skill, letters,
    init(seed, t) {
      // Sonradan eklenen tekrarlar da aynı tohumdan: kuyruk için ayrı sayaç durumda tutulur.
      const S = { i: 0, queue: [], served: 0, errors: {}, mastered: {}, done: false, events: [], hintsUsed: 0, run: { total: 0, correct: 0, independent: 0 }, r2: (seed >>> 0) || 1 };
      C.SKILLS.forEach((sk, si) => {
        S.queue.push(entry(t, sk.first, si, true));
        let picks = sk.planned.map((list) => list[Math.floor(t.rand() * list.length)]);
        if (sk.shuffle) picks = shuffle(t, picks);
        for (const k of picks) S.queue.push(entry(t, k, si, false));
      });
      openItem(S);
      emit(S, 'level_started', { levelId: L01, phase: LEVELS[0].phase });
      return S;
    },
    actions(S) {
      const a = [];
      if (!S.done) {
        if (S.stage === 'solved') a.push({ id: 'next', type: 'next' });
        else {
          const it = item(S);
          if (it.kind === 'word') {
            const n = letters(S).length;
            // Tek ip kesikken kelime sallanır; bağ kesmek için önce ip bağlanır.
            if (S.ropes[0] && S.ropes[1]) for (let k = 1; k < n; k++) if (!S.cuts.includes(k)) a.push({ id: `cut-${k}`, type: 'cut' });
            if (S.ropes[0]) a.push({ id: 'rope-L', type: 'rope' });
            if (S.ropes[1]) a.push({ id: 'rope-R', type: 'rope' });
            if (!S.ropes[0] || !S.ropes[1]) a.push({ id: 'retie', type: 'retie' });
          } else for (let i = 0; i < it.options.length; i++) a.push({ id: `drop-${i}`, type: 'drop' });
          if (S.hint < (S.queue[S.i].guided ? 0 : 2)) a.push({ id: 'hint', type: 'hint' });
        }
      }
      a.push({ id: 'look', idle: true });
      return a;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'look' || S.done) return;
      if (id === 'next') {
        if (S.stage !== 'solved') return;
        if (S.i + 1 >= S.queue.length) return finish(S);
        S.i += 1; openItem(S); return;
      }
      if (S.stage !== 'work') return;
      const it = item(S);
      if (id === 'hint') {
        S.hint += 1; S.hintsUsed += 1;
        emit(S, 'hint_used', { levelId: L01, taskId: `${L01}-${skill(S).id}-${S.queue[S.i].key}`, hintLevel: S.hint });
        const vowels = Array.from(it.root || it.word).filter((c) => 'aeıioöuü'.includes(c));
        S.fb = it.kind === 'build'
          ? S.hint === 1 ? { key: 'hint.build1', tone: 'hint', vars: { say: it.clue } } : { key: 'hint.build2', tone: 'hint', vars: { root: it.root, v: vowels[vowels.length - 1] } }
          : S.hint === 1 ? { key: 'hint.word1', tone: 'hint', vars: { say: skill(S).clue } } : { key: 'hint.word2', tone: 'hint' };
        return;
      }
      if (id === 'retie') { S.ropes = [true, true]; S.fb = { key: 'fb.retied', tone: 'info' }; return; }
      if (id.startsWith('rope-')) {
        const side = id === 'rope-L' ? 0 : 1;
        if (!S.ropes[side]) return;
        S.ropes[side] = false;
        if (S.ropes[0] || S.ropes[1]) { S.fb = { key: 'fb.oneRope', tone: 'info' }; return; }
        if (!it.cuts.length) { record(S, 'drop', true, null, it.word); solved(S); return; }
        record(S, 'drop', false, 'E_EK_VAR', it.word);
        S.ropes = [true, true]; S.cuts = []; S.bad = { drop: true, n: S.wrong };
        S.fb = { key: 'fb.ekVar', tone: 'warn' };
        return;
      }
      if (id.startsWith('cut-')) {
        if (!S.ropes[0] || !S.ropes[1]) return;
        const k = Number(id.slice(4));
        if (S.cuts.includes(k) || !(k >= 1 && k < letters(S).length)) return;
        const left = letters(S).slice(0, k).join(''), right = letters(S).slice(k).join('');
        if (it.cuts.includes(k)) {
          S.cuts.push(k); record(S, 'cut', true, null, `${left}|${right}`);
          if (it.cuts.every((c) => S.cuts.includes(c))) return solved(S);
          S.fb = { key: 'fb.more', tone: 'ok' }; return;
        }
        const code = !it.cuts.length ? 'E_BOLUNMEZ' : k < it.cuts[0] ? 'E_KOK_PARCALANDI' : 'E_EK_PARCALANDI';
        record(S, 'cut', false, code, `${left}|${right}`);
        S.bad = { cut: k, n: S.wrong };
        const trap = it.traps[k];
        S.fb = trap ? { key: 'fb.trap', tone: 'warn', vars: { say: trap.say }, pic: trap.pic }
          : { key: `fb.${code}`, tone: 'warn', vars: { left, right } };
        return;
      }
      if (id.startsWith('drop-')) {
        const slot = Number(id.slice(5));
        const o = it.options[S.order[slot]];
        if (!o) return;
        if (!o.err) { record(S, 'drop', true, null, it.root + o.s); S.picked = slot; return solved(S); }
        record(S, 'drop', false, o.err, it.root + o.s);
        S.bad = { slot, n: S.wrong };
        S.fb = { key: 'fb.wrongCrate', tone: 'warn', vars: { made: it.root + o.s, say: o.say } };
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase() { return 'shift-1'; },
    progress(S) { return S.done ? 1 : Math.min(0.99, S.served / Math.max(S.queue.length, 1)); },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!['cut', 'rope', 'drop'].includes(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    solve(S0, limit = 500) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (!S.done && out.length < limit) { const g = goodActions(S); const a = RULES.actions(S).find((x) => g.has(x.id)); if (!a) break; RULES.apply(S, a); out.push(a.id); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
})();
