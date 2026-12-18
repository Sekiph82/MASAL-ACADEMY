// Kuvvet Arenası (G06-02-04) v9 — saf kurallar (DOM yok).
// Seviyeler ve görevler: content/v9/science/force-arena/tasks.json (content-v9.js, birebir) +
// etkileşim tanımı task-spec.js. Tasarım: design/v9-engine.md.
// Fizik modeli: tek doğrultu (yatay x veya düşey y), sürtünmesiz; dengelenmiş kuvvetlerde duran cisim durur,
// hareketli cisim aynı süratle devam eder; dengelenmemişte bileşke yönünde hızlanır / ters yönde önce yavaşlar.
// Kernel sözleşmesi: init/actions/apply/status/progress/phase/tags + solve/jumpTo (GAME_CONTRACT.md v1).
(() => {
  const ROOT = typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis;
  const C = ROOT.KA_CONTENT; const SPEC = ROOT.KA_SPEC_PARTS[0];
  const GAME = 'G06-02-04';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const MAX = { x: 12, y: 5 };
  const EXAM_LEVELS = new Set([30, 31]);

  // Hata kodu → onu öğreten seviye.
  const CODE_LEVEL = {
    E_PUSHPULL: 1, E_EFFECT: 2, E_GAUGE: 3, E_POINT: 4, E_SIZE: 5, E_DIRLINE: 6, E_SCALE: 7, E_DIAGRAM: 8,
    E_SAME_SUB: 9, E_SAME_SOLVE: 10, E_OPP_ADD: 11, E_OPP_INFER: 12, E_GROUP: 13, E_NET_MODEL: 14, E_STRATEGY: 15,
    E_BALANCER: 16, E_UNKNOWN: 17, E_BAL_STILL: 18, E_BAL_MOVING: 19, E_UNBAL_START: 20, E_ACCEL: 21, E_BRAKE: 22,
    E_PREDICT: 23, E_HYPO: 24, E_VARS: 25, E_DATA: 26, E_INFER: 27, E_APPLY: 28,
  };
  const LEVEL_CODE = Object.fromEntries(Object.entries(CODE_LEVEL).map(([c, n]) => [n, c]));
  const ERROR_TO_LEVEL = Object.fromEntries(Object.entries(CODE_LEVEL).map(([c, n]) => [c, LV(n)]));

  const LEVELS = C.levels.map((l) => ({
    n: l.level, id: LV(l.level), title: l.title, taskIds: l.taskIds,
    phase: EXAM_LEVELS.has(l.level) ? 'exam' : 'guided', count: l.taskIds.length,
  }));
  const CONTENT = Object.fromEntries(C.tasks.map((t) => [t.id, t]));
  const RETEST = { n: 32, id: LV(31), title: 'Tekrar ölçüm', phase: 'exam', retest: true }; // olaylar L31 kimliğiyle; görev kimliği '-v' ekli

  // ---------------------------------------------------------------- fizik
  const sgn = (x) => (x > 0 ? 1 : x < 0 ? -1 : 0);
  const netOf = (fs) => fs.reduce((s, f) => s + (f.on === false ? 0 : f.dir * f.n), 0);
  /** Başlangıç hareketi v0 (−1/0/+1) ve bileşke → gözlenen ilk değişim. */
  function outcome(v0, net) {
    if (v0 === 0) return net === 0 ? 'still' : net > 0 ? 'startR' : 'startL';
    if (net === 0) return 'steady';
    return sgn(net) === v0 ? 'faster' : 'slower';
  }

  // ---------------------------------------------------------------- görev kurulumu
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function permute(n, r) { const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; }
  const FIXED_ORDER = (opts) => /^(Sağa|Sola|Sağ|Sol|Doğu|Batı|Evet|Hayır|Yukarı|Aşağı|İleri|Geri)$/.test(opts[0]) && opts.length <= 3;
  /** Seçenek sırasını görev ve tohuma göre karıştır (cevap hep ilk seçenek olmasın). */
  function prepStep(st0, r) {
    const st = JSON.parse(JSON.stringify(st0));
    if ((st.k === 'pick' || st.k === 'multi') && !FIXED_ORDER(st.opts)) {
      const p = permute(st.opts.length, r); // p[yeni] = eski
      const inv = {}; p.forEach((old, i) => { inv[old] = i; });
      const mapObj = (o) => (o ? Object.fromEntries(Object.entries(o).map(([k, v]) => [inv[k], v])) : o);
      st.opts = p.map((i) => st0.opts[i]);
      if (st0.fx) st.fx = p.map((i) => st0.fx[i]);
      if (st0.icons) st.icons = p.map((i) => st0.icons[i]);
      if (st0.diagrams) st.diagrams = p.map((i) => st0.diagrams[i]);
      st.ans = Array.isArray(st0.ans) ? st0.ans.map((a) => inv[a]).sort((a, b) => a - b) : inv[st0.ans];
      st.why = mapObj(st0.why); st.errs = mapObj(st0.errs);
    }
    if (st.k === 'build') {
      st.slots = st0.slots.map(([opts, ok]) => { const p = permute(opts.length, r); return [p.map((i) => opts[i]), p.indexOf(ok)]; });
    }
    if (st.k === 'order') { st.show = permute(st.items.length, r); if (st.show.every((v, i) => v === i)) st.show.reverse(); }
    if (st.k === 'sort') st.show = permute(st.items.length, r);
    if (st.k === 'point') { const p = permute(st.pts.length, r); st.pts = p.map((i) => st0.pts[i]); st.labels = p.map((i) => st0.labels[i]); st.ans = p.indexOf(st0.ans); }
    return st;
  }
  function makeTask(id, seed, variant = false) {
    const base = SPEC[id]; const src = variant ? { ...base, ...base.variant } : base;
    const r = rng(seed * 7919 + Number(id) * 104729 + (variant ? 31 : 0));
    const content = CONTENT[id];
    const steps = src.steps.map((s) => prepStep({ err: null, ...s }, r));
    if (steps[steps.length - 1].k === 'run') steps.push({ k: 'next' });
    return {
      id, variant, question: variant ? src.question : content.question, solution: content.solution, skill: content.skill,
      mode: content.mode, misconception: content.misconception, repair: content.repair, reviewLevels: content.reviewLevels,
      scene: src.scene || 'lab', obj: src.obj || null, claim: src.claim || null, target: src.target || 0,
      forces: (src.forces || []).map((f, i) => ({ ...f, id: `F${i + 1}`, on: !f.off })),
      forces2: src.forces2 ? src.forces2.map((f, i) => ({ ...f, id: `F${i + 1}`, on: !f.off })) : null,
      trio: src.trio || null, v0: src.v0 ?? 0, v02: src.v02 ?? src.v0 ?? 0,
      gauge: src.gauge || null, show: src.show || null, scaleShow: src.scaleShow || 1, stages: src.stages || null,
      balancer: !!src.balancer, big: !!src.big, table: !!src.table, heavy2: !!src.heavy2, exam: !!src.exam, steps,
    };
  }

  // ---------------------------------------------------------------- motor
  const level = (S) => (S.li === RETEST.n - 1 ? RETEST : LEVELS[S.li]);
  const taskIds = (S) => (S.li === RETEST.n - 1 ? S.retest : level(S).taskIds);
  const task = (S) => S.cur;
  const step = (S) => S.cur.steps[S.si];
  const isExam = (S) => level(S).phase === 'exam';
  const independent = isExam;
  const maxHint = (S) => (isExam(S) ? 0 : 3);
  const modelTask = (S) => !isExam(S) && S.ti === 0;
  /** Çözüm gösterimi: seviyenin ilk (model) görevinde ve 3. ipucunda. Sınavda asla. */
  const ghost = (S) => !isExam(S) && (modelTask(S) || S.taskHint >= 3);
  const emit = (S, ev) => S.events.push(ev);

  function loadTask(S) {
    const ids = taskIds(S); const id = ids[S.ti];
    S.cur = makeTask(id, S.seed, S.li === RETEST.n - 1);
    S.f = JSON.parse(JSON.stringify(S.cur.forces));
    S.si = 0; S.taskHint = 0; S.taskWrong = false; S.sim = null; S.balance = 0; S.zeroed = false;
    resetStep(S);
  }
  function resetStep(S) {
    S.val = ''; S.arrow = 0; S.sel = []; S.pick = null; S.placed = {}; S.chosen = null; S.ordered = []; S.slots = {}; S.combos = []; S.pt = null;
    const st = step(S);
    // çok aşamalı görev: adım yeni aşamanın kuvvetlerini getirir (sahne ve veri paneli o aşamayı gösterir)
    if (st && st.fs) S.f = st.fs.map((f, i) => ({ ...f, id: `F${i + 1}`, on: !f.off }));
    if (st && (st.k === 'set' || st.k === 'combo' || st.k === 'dirs')) S.stepBase = JSON.parse(JSON.stringify(S.f));
  }
  function startLevel(S, li) {
    S.li = li; S.ti = 0; S.levelRun = { total: 0, correct: 0, independent: 0 };
    loadTask(S);
    S.feedback = { key: 'intro', tone: 'info', vars: { n: level(S).n, title: level(S).title } };
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }
  function codeFor(S, st, override) {
    if (override) return override;
    if (isExam(S) && task(S).reviewLevels) return LEVEL_CODE[task(S).reviewLevels[0]] || 'E_APPLY';
    return st.err || LEVEL_CODE[Math.min(28, level(S).n)] || 'E_APPLY';
  }
  function attempt(S, correct, code, response) {
    const st = step(S);
    if (!correct) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; }
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, stepId: `s${S.si + 1}-${st.k}`, taskId: task(S).id + (task(S).variant ? '-v' : ''), correct, errorCode: correct ? null : code, hintLevel: Math.min(3, S.taskHint), response: String(response).slice(0, 60) } });
  }
  function finishTask(S) {
    const T = task(S); const run = S.levelRun; const lv = level(S);
    run.total += 1;
    if (!S.taskWrong) { run.correct += 1; if (S.taskHint === 0) run.independent += 1; }
    S.served += 1;
    // Ödül defteri (zorlayıcı değil, kaybedilmez): ipucusuz+hatasız 3, hatasız 2, aksi 1 yıldız; sınavda puan yok, yalnız katılım yıldızı.
    const stars = lv.phase === 'exam' ? 1 : S.taskWrong ? 1 : S.taskHint ? 2 : 3;
    S.taskStars = S.taskStars || {}; S.taskStars[T.id] = Math.max(S.taskStars[T.id] || 0, stars);
    S.stars = (S.stars || 0) + stars;
    if (lv.phase === 'exam') {
      S.exam[T.id + (T.variant ? 'v' : '')] = !S.taskWrong;
      if (S.taskWrong && !T.variant) S.pendingRetest.push(T.id);
    }
    S.last = { id: T.id, solution: T.solution, wrong: S.taskWrong && lv.phase === 'exam', misconception: T.misconception, repair: T.repair, reviewLevels: T.reviewLevels };
    emit(S, { type: 'served', payload: null });
    if (S.ti + 1 < taskIds(S).length) { S.ti += 1; loadTask(S); S.feedback = S.last.wrong ? { key: 'examWrong', tone: 'warn', vars: S.last } : { key: 'solved', tone: 'ok', vars: S.last }; return; }
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent } });
    if (lv.phase !== 'exam') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    const nextLi = S.li + 1;
    if (nextLi < LEVELS.length) { S.unlocked = Math.max(S.unlocked, nextLi); startLevel(S, nextLi); S.feedback = { key: 'levelUp', tone: 'ok', vars: { n: level(S).n, title: level(S).title } }; return; }
    if (!lv.retest && S.pendingRetest.length) { // yanlış maddeler: önerilen tekrar + farklı sayılarla yeniden ölçüm
      S.retest = S.pendingRetest.slice(); S.pendingRetest = [];
      S.unlocked = Math.max(S.unlocked, RETEST.n - 1); startLevel(S, RETEST.n - 1);
      S.feedback = { key: 'retest', tone: 'info', vars: { levels: [...new Set(S.retest.flatMap((id) => CONTENT[id].reviewLevels))].join(', ') } };
      return;
    }
    S.done = true; S.feedback = { key: 'ending', tone: 'ok' };
  }
  function advance(S) {
    if (S.si + 1 < task(S).steps.length) { S.si += 1; resetStep(S); return; }
    finishTask(S);
  }
  /** Sınavda her adım tek denemedir; öğrenmede doğru bulunana kadar geri bildirimle tekrar. */
  function wrong(S, code, key, vars) {
    attempt(S, false, code, vars?.resp ?? '');
    if (isExam(S)) { S.feedback = { key: 'examNoted', tone: 'info' }; return advance(S); }
    S.feedback = { key, tone: 'warn', vars };
  }
  function right(S, resp) { attempt(S, true, null, resp); S.feedback = isExam(S) ? { key: 'examNoted', tone: 'info' } : { key: 'ok', tone: 'ok' }; advance(S); } // sınavda doğruluk anında söylenmez

  // Sayı / ok cevabı için tipik hata çözümlemesi (kuvvetler sahnede varsa).
  function numericError(S, st, given, expected) {
    const fs = S.f.filter((f) => f.on !== false && !f.q);
    const mags = fs.map((f) => f.n); const sum = mags.reduce((a, b) => a + b, 0);
    const mixed = fs.some((f) => f.dir > 0) && fs.some((f) => f.dir < 0);
    const g = Math.abs(given);
    if (st.k === 'ruler' && given !== 0 && expected !== 0 && Math.abs(given) === Math.abs(expected) && sgn(given) !== sgn(expected)) return ['E_DIRLINE', 'fb.dir'];
    if (st.k === 'ruler' && st.scale > 1 && g === Math.abs(expected) * st.scale) return ['E_SCALE', 'fb.scale'];
    if (st.k === 'ruler' && st.scale > 1 && g * st.scale === Math.abs(expected) * st.scale * st.scale) return ['E_SCALE', 'fb.scale'];
    if (fs.length >= 2 && mixed && g === sum && sum !== Math.abs(expected)) return ['E_OPP_ADD', 'fb.oppAdd'];
    if (fs.length === 2 && !mixed && g === Math.abs(mags[0] - mags[1]) && g !== Math.abs(expected)) return ['E_SAME_SUB', 'fb.sameSub'];
    if (expected === 0 && given !== 0) return [st.bal ? 'E_BALANCER' : 'E_NET_MODEL', 'fb.zero'];
    return [null, st.k === 'ruler' ? (st.bal ? 'fb.bal' : 'fb.len') : 'fb.num'];
  }

  function goalMet(S, goal) {
    const net = netOf(S.f);
    if (goal.force) { const [i, v] = goal.force; if (S.f[i].n !== v) return false; }
    if (goal.on) { const want = new Set(goal.on); if (!S.f.every((f, i) => (f.on !== false) === want.has(i))) return false; }
    if ('net' in goal && net !== goal.net) return false;
    if (goal.netSign !== undefined && sgn(net) !== goal.netSign) return false;
    if ('netNot' in goal && net === goal.netNot) return false;
    if (goal.nonzero && !goal.nonzero.every((i) => S.f[i].n > 0)) return false;
    if (goal.oneChange) { const changed = S.f.filter((f, i) => f.n !== S.stepBase[i].n).length; if (changed !== 1) return false; }
    if (goal.netNot !== undefined && !(S.f.some((f) => f.dir > 0 && f.n > 0) && S.f.some((f) => f.dir < 0 && f.n > 0))) return false;
    return true;
  }
  const sig = (S) => S.f.map((f) => `${f.dir * f.n}:${f.on !== false}`).join('|');

  // ---------------------------------------------------------------- eylemler
  function stepActions(S) {
    const st = step(S); const T = task(S); const a = [];
    const push = (id, type) => a.push({ id, type });
    switch (st.k) {
      case 'pick': st.opts.forEach((_, i) => push(`opt-${i}`, 'pick')); break;
      case 'multi': st.opts.forEach((_, i) => push(`opt-${i}`, 'pick')); if (S.sel.length) push('check', 'check'); break;
      case 'num': for (let k = 0; k <= 9; k++) push(`key-${k}`, 'key'); push('key-del', 'key'); push('check', 'check'); break;
      case 'ruler': {
        const m = MAX[st.axis]; const [pos, neg] = st.axis === 'y' ? ['tip-u', 'tip-d'] : ['tip-r', 'tip-l'];
        if (S.arrow < m) push(pos, 'tip'); if (S.arrow > -m) push(neg, 'tip'); push('check', 'check'); break;
      }
      case 'set': case 'combo': case 'dirs': {
        const max = st.max || 12;
        S.f.forEach((f, i) => {
          if (st.k !== 'dirs' && f.adj) { if (f.n < max) push(`inc-${i}`, 'adj'); if (f.n > 0) push(`dec-${i}`, 'adj'); }
          if (st.k !== 'dirs' && f.tog) push(`tog-${i}`, 'adj');
          if (f.flip) push(`flip-${i}`, 'adj');
        });
        push('check', 'check'); break;
      }
      case 'point': st.pts.forEach((_, i) => push(`pt-${i}`, 'pick')); break;
      case 'sort':
        st.items.forEach((_, i) => { if (!(i in S.placed)) push(`item-${i}`, 'item'); });
        if (S.chosen !== null) st.bins.forEach((_, j) => push(`bin-${j}`, 'pick'));
        break;
      case 'order': st.items.forEach((_, i) => { if (!S.ordered.includes(i)) push(`item-${i}`, 'pick'); }); break;
      case 'build': st.slots.forEach(([opts], i) => opts.forEach((_, j) => push(`slot-${i}-${j}`, 'slot'))); if (Object.keys(S.slots).length === st.slots.length) push('check', 'check'); break;
      case 'run': push('run', 'run'); break;
      case 'next': push('next', 'next'); break;
      default: break;
    }
    void T;
    return a;
  }
  function goodActions(S) {
    const good = new Set(); if (S.done) return good;
    const st = step(S);
    switch (st.k) {
      case 'pick': good.add(`opt-${st.ans}`); break;
      case 'multi': { const want = new Set(st.ans); const diff = st.opts.map((_, i) => i).find((i) => want.has(i) !== S.sel.includes(i)); good.add(diff === undefined ? 'check' : `opt-${diff}`); break; }
      case 'num': { const v = S.val, w = st.ans; good.add(v === w ? 'check' : w.startsWith(v) ? `key-${w[v.length]}` : 'key-del'); break; }
      case 'ruler': { const target = st.ansN / st.scale; const [pos, neg] = st.axis === 'y' ? ['tip-u', 'tip-d'] : ['tip-r', 'tip-l']; good.add(S.arrow === target ? 'check' : S.arrow < target ? pos : neg); break; }
      case 'set': case 'combo': case 'dirs': { const g = solveAdjust(S, st); good.add(g); break; }
      case 'point': good.add(`pt-${st.ans}`); break;
      case 'sort': if (S.chosen === null) { const i = st.items.findIndex((_, k) => !(k in S.placed)); good.add(`item-${i}`); } else good.add(`bin-${st.ans[S.chosen]}`); break;
      case 'order': good.add(`item-${S.ordered.length}`); break;
      case 'build': { const i = st.slots.findIndex(([, ok], k) => S.slots[k] !== ok); good.add(i === -1 ? 'check' : `slot-${i}-${st.slots[i][1]}`); break; }
      case 'run': good.add('run'); break;
      case 'next': good.add('next'); break;
      default: break;
    }
    return good;
  }
  /** Ayar adımlarında hedefe giden bir sonraki eylem (çözücü ve hayalet için). */
  function solveAdjust(S, st) {
    if (goalMet(S, st.goal) && (st.k !== 'combo' || !S.combos.includes(sig(S)))) return 'check';
    const g = st.goal; const max = st.max || 12;
    if (g.on) { const i = S.f.findIndex((f, k) => f.tog && (f.on !== false) !== g.on.includes(k)); if (i >= 0) return `tog-${i}`; }
    if (g.force) { const [i, v] = g.force; if (S.f[i].n !== v) return S.f[i].n < v ? `inc-${i}` : `dec-${i}`; }
    if (st.k === 'dirs') { // 4,6,10 → 4 ve 6 bir yönde, 10 zıt (genel: aramayla)
      const flips = S.f.map((f, i) => (f.flip ? i : -1)).filter((i) => i >= 0);
      for (let m = 0; m < 1 << flips.length; m++) {
        const dirsTry = S.f.map((f) => f.dir); flips.forEach((i, b) => { if (m & (1 << b)) dirsTry[i] = -dirsTry[i]; });
        const net = S.f.reduce((s, f, i) => s + dirsTry[i] * f.n, 0);
        if ('net' in g && net === g.net) { const i = flips.find((k) => dirsTry[k] !== S.f[k].dir); return i === undefined ? 'check' : `flip-${i}`; }
      }
      return 'check';
    }
    // net hedefi: ayarlanabilir robotları sırayla (ilk farklı kombinasyon)
    const adj = S.f.map((f, i) => (f.adj ? i : -1)).filter((i) => i >= 0);
    const seen = new Set(S.combos); const cur = S.f.map((f) => f.n);
    let best = null;
    const rec = (k, vals) => {
      if (best) return;
      if (k === adj.length) {
        const trial = S.f.map((f, i) => ({ ...f, n: adj.includes(i) ? vals[adj.indexOf(i)] : f.n }));
        const SS = { f: trial, stepBase: S.stepBase };
        const sgn2 = trial.map((f) => `${f.dir * f.n}:${f.on !== false}`).join('|');
        if (goalMet(SS, g) && !seen.has(sgn2)) best = vals.slice();
        return;
      }
      for (let v = 0; v <= max; v++) { vals.push(v); rec(k + 1, vals); vals.pop(); }
    };
    if (adj.length <= 3) rec(0, []);
    if (!best) return 'check';
    for (let k = 0; k < adj.length; k++) { const i = adj[k]; if (cur[i] !== best[k]) return cur[i] < best[k] ? `inc-${i}` : `dec-${i}`; }
    return 'check';
  }

  function applyFx(S, fx) {
    if (!fx) return;
    if (fx.on) S.f.forEach((f, i) => { f.on = fx.on.includes(i) || (!f.off && f.on); });
    if (fx.dirs) fx.dirs.forEach((d, i) => { if (S.f[i]) S.f[i].dir = d; });
    if (fx.zero) S.zeroed = true;
    if (fx.balance) S.balance = fx.balance;
  }
  function simulate(S, stages) {
    const T = task(S);
    const net = netOf(S.f) + (T.balancer ? S.balance : 0);
    S.sim = { at: (S.simCount = (S.simCount || 0) + 1), outcome: outcome(T.v0, net), net, stages: stages || T.stages || null,
      forces: JSON.parse(JSON.stringify(S.f)), balance: S.balance, taskId: T.id,
      outcome2: T.forces2 ? outcome(T.v02, netOf(T.forces2)) : null,
      trio: T.trio ? T.trio.map((fs) => outcome(T.v0, fs.reduce((s, f) => s + f.dir * f.n, 0))) : null };
    emit(S, { type: 'sim', payload: null });
  }

  const RULES = {
    LEVELS, RETEST, ERROR_TO_LEVEL, CODE_LEVEL, CONTENT, MAX, outcome, netOf, makeTask,
    init(seed) {
      const S = { seed: seed || 1, li: 0, ti: 0, si: 0, unlocked: 0, served: 0, errors: {}, completed: {}, done: false, events: [],
        hintsUsed: 0, exam: {}, pendingRetest: [], retest: [], stars: 0, taskStars: {} };
      startLevel(S, 0); S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (!S.done) { acts.push(...stepActions(S)); if (S.taskHint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' }); }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = []; S.moves = (S.moves || 0) + 1;
      const id = a.id;
      if (id === 'listen') { S.heard = (S.heard || 0) + 1; S.feedback = { key: 'say', tone: 'info', vars: { q: task(S).question } }; return; }
      if (S.done) return;
      const T = task(S); const st = step(S);
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: T.id, hintLevel: Math.min(3, S.taskHint) } });
        S.feedback = { key: `hint${Math.min(3, S.taskHint)}`, tone: 'hint', vars: { n: level(S).n, k: st.k } };
        return;
      }
      if (id === 'run') { simulate(S); S.feedback = { key: `obs.${S.sim.outcome}`, tone: 'ok', vars: { net: Math.abs(S.sim.net) } }; return advance(S); }
      if (id === 'next') return advance(S);
      const n = (s) => Number(s.split('-').pop());
      switch (st.k) {
        case 'pick': case 'point': {
          const i = n(id); const ok = i === st.ans;
          if (st.fx) { const keep = JSON.parse(JSON.stringify(S.f)); applyFx(S, st.fx[i]); if (st.fx[i] && Object.keys(st.fx[i]).length) simulate(S, st.fx[i].stages); if (!ok) S.f = keep; }
          if (st.k === 'point') S.pt = i; else S.pick = i;
          if (ok) return right(S, st.k === 'point' ? st.pts[i] : st.opts[i]);
          return wrong(S, codeFor(S, st, st.errs?.[i]), st.why?.[i] ? 'why' : 'fb.pick', { why: st.why?.[i], resp: st.opts ? st.opts[i] : st.pts[i] });
        }
        case 'multi':
          if (id.startsWith('opt-')) { const i = n(id); S.sel = S.sel.includes(i) ? S.sel.filter((x) => x !== i) : [...S.sel, i].sort((x, y) => x - y); return; }
          if (JSON.stringify(S.sel) === JSON.stringify(st.ans)) return right(S, S.sel.join(','));
          return wrong(S, codeFor(S, st), S.sel.length < st.ans.length ? 'fb.multiMore' : 'fb.multi', { resp: S.sel.join(',') });
        case 'num':
          if (id.startsWith('key-')) { S.val = id === 'key-del' ? S.val.slice(0, -1) : (S.val + id.slice(4)).replace(/^0+(?=\d)/, '').slice(0, 5); return; }
          if (S.val === '') { S.feedback = { key: 'fb.empty', tone: 'warn' }; return; }
          if (S.val === st.ans) return right(S, S.val);
          { const [code, key] = numericError(S, st, Number(S.val), Number(st.ans)); return wrong(S, codeFor(S, st, code), st.wrong?.[S.val] ? 'why' : key, { why: st.wrong?.[S.val], resp: S.val, unit: st.unit }); }
        case 'ruler':
          if (id.startsWith('tip-')) { const d = id === 'tip-r' || id === 'tip-u' ? 1 : -1; S.arrow = Math.max(-MAX[st.axis], Math.min(MAX[st.axis], S.arrow + d)); return; }
          if (S.arrow * st.scale === st.ansN) { if (st.bal) S.balance = st.ansN; return right(S, S.arrow * st.scale); }
          { const [code, key] = numericError(S, st, S.arrow, st.ansN / st.scale);
            let k2 = key; if (st.bal && S.arrow !== 0 && sgn(S.arrow) === sgn(netOf(S.f))) k2 = 'fb.balSame';
            return wrong(S, codeFor(S, st, st.bal ? 'E_BALANCER' : code), k2, { resp: S.arrow * st.scale, sq: Math.abs(S.arrow), per: st.scale }); }
        case 'set': case 'combo': case 'dirs': {
          const i = n(id);
          if (id.startsWith('inc-')) { S.f[i].n += 1; S.f[i].q = false; return; }
          if (id.startsWith('dec-')) { S.f[i].n -= 1; S.f[i].q = false; return; }
          if (id.startsWith('tog-')) { S.f[i].on = S.f[i].on === false; return; }
          if (id.startsWith('flip-')) { S.f[i].dir = -S.f[i].dir; return; }
          // check
          if (!goalMet(S, st.goal)) return wrong(S, codeFor(S, st), `fb.${st.k}`, { resp: sig(S), net: netOf(S.f) });
          if (st.k === 'combo') {
            if (S.combos.includes(sig(S))) { S.feedback = { key: 'fb.comboSame', tone: 'warn' }; return; }
            S.combos.push(sig(S)); attempt(S, true, null, sig(S));
            if (S.combos.length < st.count) { S.feedback = { key: 'fb.comboMore', tone: isExam(S) ? 'info' : 'ok', vars: { left: st.count - S.combos.length } }; return; }
            S.feedback = { key: 'ok', tone: 'ok' }; return advance(S);
          }
          return right(S, sig(S));
        }
        case 'sort':
          if (id.startsWith('item-')) { S.chosen = n(id); return; }
          { const j = n(id); const i = S.chosen; S.chosen = null;
            if (st.ans[i] === j) { S.placed[i] = j; attempt(S, true, null, `${i}>${j}`); S.feedback = isExam(S) ? { key: 'examNoted', tone: 'info' } : { key: 'fb.sortOk', tone: 'ok' }; if (Object.keys(S.placed).length === st.items.length) advance(S); return; }
            if (isExam(S)) { S.placed[i] = j; attempt(S, false, codeFor(S, st), `${i}>${j}`); if (Object.keys(S.placed).length === st.items.length) advance(S); else S.feedback = { key: 'examNoted', tone: 'info' }; return; }
            attempt(S, false, codeFor(S, st), `${i}>${j}`); S.feedback = { key: 'fb.sort', tone: 'warn', vars: { item: st.items[i], bin: st.bins[j] } }; return; }
        case 'order': {
          const i = n(id); const want = S.ordered.length;
          if (i === want) { S.ordered.push(i); if (S.ordered.length === st.items.length) return right(S, S.ordered.join('>')); S.feedback = isExam(S) ? { key: 'examNoted', tone: 'info' } : { key: 'fb.orderOk', tone: 'ok' }; return; }
          return wrong(S, codeFor(S, st), 'fb.order', { item: st.items[i], resp: i });
        }
        case 'build':
          if (id.startsWith('slot-')) { const [, si, oj] = id.split('-').map(Number); S.slots[si] = oj; return; }
          if (st.slots.every(([, ok], i) => S.slots[i] === ok)) return right(S, Object.values(S.slots).join(''));
          return wrong(S, codeFor(S, st), 'fb.build', { resp: Object.values(S.slots).join('') });
        default: return undefined;
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return `level-${level(S).n}`; },
    progress(S) {
      const total = LEVELS.reduce((s, l) => s + l.count, 0);
      const part = S.done ? 0 : Math.min(0.99, S.si / Math.max(1, task(S).steps.length));
      return Math.min(1, (S.served + part) / total);
    },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!['pick', 'tip', 'check', 'key', 'adj', 'item', 'slot'].includes(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    solve(S0, limit = 20000) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S); const a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break; this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.done = false; startLevel(S, li); return true;
    },
    level, task, step, independent, isExam, ghost, maxHint, modelTask, sgn,
  };
  ROOT.GAME_RULES = RULES;
})();
