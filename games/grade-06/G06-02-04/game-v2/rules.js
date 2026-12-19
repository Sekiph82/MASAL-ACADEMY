// Kuvvet Arenası v2 (G06-02-04) — SAF kurallar (DOM yok). GAME_CONTRACT v1 / Game-Anything kernel sözleşmesi:
// init/actions/apply/status/progress/phase/tags + solve/jumpTo (MASAL). 3D dilim: seviye 11 "Zıt yönlü kuvvet farkı"
// (content/v9/science/force-arena/tasks.json görev 065–070, hepsi özgün) + özgün varyantlar.
// Dünya: buz arenası (sürtünme yok — tasks.json kapsamı). Her kuvvet bir halat çekişidir; ok halat halkasından başlar,
// boyu = büyüklük (1 blok = 1 N). Cevap dünyada eylemdir: kuvvet tutamacını kur → zıt blokları eşle → bileşke okunu
// sürükle → BIRAK. Fizik (physics) saf: görünüm ve testler aynı örnekleri kullanır.
(() => {
  const GAME = 'G06-02-04';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const MAXF = 16; const MAXN = 25; const MAXN_Y = 20; // bileşke tahmini a+b ifade edilebilmeli (x: 4+13=17, y: 6+14=20)
  const maxNet = (T) => (T.axis === 'y' ? MAXN_Y : MAXN);

  // ============================================================ FİZİK (nitel 6. sınıf modeli, sürtünmesiz öteleme)
  // Net kuvvet 0 → hız değişmez (duran durur). Net ≠ 0 → net yönünde düzgün hızlanır: x = ½·K·F·t².
  // Pist/vinç sınırında tampon durdurur (görsel sınır, kuralın parçası değil).
  // x: buz şeridi; y: vinç — K_y, en büyük bileşke (20 N) bile T içinde tampona/zemine değmeden hareket edecek biçimde seçildi (kesme yok)
  const PHYS = { K: { x: 0.12, y: 0.038 }, T: 2.6, DT: 0.3, LIM: { x: [-6.5, 6.5], y: [-2.8, 2.9] } };
  function simulate(net, axis = 'x', T = PHYS.T) {
    const [lo, hi] = PHYS.LIM[axis];
    const pos = (t) => Math.max(lo, Math.min(hi, 0.5 * PHYS.K[axis] * net * t * t));
    const marks = [];
    for (let t = PHYS.DT; t <= T + 1e-9; t += PHYS.DT) marks.push(+pos(t).toFixed(4));
    return { pos, end: pos(T), marks, moving: net !== 0, dir: Math.sign(net) };
  }

  // ============================================================ İÇERİK (dilim: L11)
  // forces: işaretli N (+x sağa / +y yukarı). setup: student|auto|preset · pair: student|auto|hint|none.
  // Fazlar GAME_CONTRACT §4 PHASES: model, guided, partial, independent (GDD-v2 §6 eşleme tablosu).
  const TASKS = [
    { id: '065', phase: 'model', axis: 'x', forces: [7, -4], setup: 'auto', pair: 'demo', narrate: true },
    { id: '066', phase: 'guided', axis: 'x', forces: [3, -7], setup: 'student', pair: 'student' },
    { id: '069', phase: 'guided', axis: 'x', forces: [9, -11], setup: 'student', pair: 'student', teams: true },
    { id: '067', phase: 'partial', axis: 'y', forces: [9, -4], setup: 'student', pair: 'hint', eq: true },
    { id: '068', phase: 'independent', axis: 'y', forces: [6, -14], setup: 'preset', pair: 'none' },
    { id: '070', phase: 'independent', axis: 'x', forces: [10, -4], setup: 'preset', pair: 'student' },
  ];
  // Bağımsız aşamada yanlış → farklı sayılı özgün varyant (en çok 3). Belirsizlik denetimi birim testinde: a+b, a, |a−b| farklı.
  const VARIANTS = [
    { id: 'v1', base: '070', axis: 'x', forces: [11, -4] },
    { id: 'v2', base: '068', axis: 'y', forces: [5, -15] },
    { id: 'v3', base: '070', axis: 'x', forces: [4, -13], teams: true },
    { id: 'v4', base: '068', axis: 'y', forces: [12, -1] },
  ].map((v) => ({ ...v, phase: 'independent', setup: 'preset', pair: 'none', variant: true }));
  const LEVELS = [{ n: 11, id: LV(11), phase: 'model', title: 'Zıt yönlü kuvvet farkı', count: TASKS.length }];
  // Hata kodları ve tam oyundaki onarım seviyeleri (eski masal.json errorToLevel ile aynı numaralar).
  const ERROR_TO_LEVEL = { E_OPP_ADD: LV(11), E_OPP_IGNORE: LV(11), E_OPP_CALC: LV(11), E_OPP_DIR: LV(6), E_UNBAL_START: LV(20) };
  const INDEPENDENT = new Set(['independent', 'transfer', 'exam', 'assessment']);
  const MAX_VARIANTS = 3;

  const answer = (T) => T.forces.reduce((a, b) => a + b, 0);
  /** Bileşke tahmini için hata sınıflaması (yalnız yanlışta çağrılır). */
  function classify(T, n) {
    const [p, q] = T.forces; const a = Math.max(Math.abs(p), Math.abs(q)); const b = Math.min(Math.abs(p), Math.abs(q)); const ans = answer(T);
    if (n === 0) return 'E_UNBAL_START';
    if (Math.abs(n) === a + b) return 'E_OPP_ADD';
    if (n === -ans) return 'E_OPP_DIR';
    if (Math.abs(n) === a) return 'E_OPP_IGNORE';
    return 'E_OPP_CALC';
  }

  const small = (T) => Math.min(...T.forces.map(Math.abs));
  const big = (T) => Math.max(...T.forces.map(Math.abs));
  // kısmi görev denklem kartları: büyük, küçük, fark, toplam (artan sıra; konum ipucu yok)
  const eqTiles = (T) => [...new Set([big(T), small(T), big(T) - small(T), big(T) + small(T)])].sort((a, b) => a - b);
  const eqNeed = (T) => [big(T), small(T), big(T) - small(T)];
  // G7 yöntem açıklaması (bağımsız doğru sonrası): sıra göreve göre döner (konum ipucu yok); doğru = sub
  const WHY = ['sub', 'add', 'big'];
  const whyOrder = (S) => WHY.map((_, k) => WHY[(k + S.ti) % 3]);
  const WHY_ERR = { add: 'E_OPP_ADD', big: 'E_OPP_IGNORE' };
  const level = (S) => LEVELS[0];
  const task = (S) => S.queue[S.ti];
  const independent = (S) => INDEPENDENT.has(task(S).phase);
  const maxHint = (S) => (independent(S) ? 1 : 3);
  const pairOpen = (S) => { const T = task(S); return T.pair === 'student' || (T.pair === 'hint' && S.taskHint >= 2); };
  function emit(S, ev) { S.events.push(ev); }

  function resetTask(S) {
    const T = task(S);
    S.vals = T.forces.map((f) => (T.setup === 'student' ? 0 : Math.abs(f)));
    S.paired = T.pair === 'auto'; S.pairs = S.paired ? small(T) : 0; S.explained = false; S.eq = { s: [null, null, null], dir: 0 }; S.sameTries = 0;
    S.net = 0; S.result = null; S.taskHint = 0; S.taskWrong = false; S.lastError = null; S.tries = 0;
    S.stage = T.setup === 'student' ? 'setup' : T.pair === 'student' ? 'pair' : T.pair === 'demo' ? 'demo' : 'net';
    S.feedback = { key: `intro.${T.id}`, tone: 'info' };
  }
  function attempt(S, correct, code, response) {
    if (!correct) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; S.lastError = { code }; } else S.lastError = null;
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: task(S).id, stepId: 'net', correct, errorCode: correct ? null : code, hintLevel: Math.min(3, S.taskHint), response: String(response) } });
  }
  function afterSetup(S) {
    const T = task(S);
    if (T.eq) { S.stage = 'eq'; S.feedback = { key: 'fb.eqStart', tone: 'ok' }; } else if (T.pair === 'student') { S.stage = 'pair'; S.feedback = { key: 'fb.setupOkPair', tone: 'ok' }; } else { S.stage = 'net'; S.feedback = { key: 'fb.setupOk', tone: 'ok' }; }
  }
  function finishTask(S) {
    const T = task(S); const run = S.run;
    run.total += 1;
    const clean = !S.taskWrong && S.taskHint === 0;
    if (!S.taskWrong) run.correct += 1;
    if (INDEPENDENT.has(T.phase)) {
      if (clean) { run.independent += 1; S.masteredTasks.push(T.id); }
      else if (S.variantsUsed < MAX_VARIANTS) { const v = VARIANTS.find((x) => !S.queue.some((q) => q.id === x.id)); if (v) { S.queue.push(v); S.variantsUsed += 1; } }
    }
    S.served += 1;
    emit(S, { type: 'served', payload: null });
    const prev = S.feedback;
    if (S.ti + 1 < S.queue.length) { S.ti += 1; resetTask(S); if (prev && prev.key.startsWith('fb.why')) S.feedback = { ...prev, more: `intro.${task(S).id}` }; return; }
    const lv = level(S); const mastered = S.masteredTasks.length >= 2; // ustalık = farklı iki bağımsız görev, yardımsız ve hatasız
    S.completed[lv.id] = true; S.mastered = mastered; S.mastery[lv.id] = mastered;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent, mastered } });
    emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    S.done = true; S.feedback = { key: mastered ? 'ending.mastered' : 'ending.practice', tone: mastered ? 'ok' : 'info' };
  }

  const DECISIVE = new Set(['set', 'pair', 'net', 'release', 'why', 'eq']);
  /** Doğru çözüme götüren eylemler (tanık, etiketler, testler). */
  function goodActions(S) {
    const good = new Set(); if (S.done) return good;
    const T = task(S);
    if (S.stage === 'setup') { const i = S.vals.findIndex((v, k) => v !== Math.abs(T.forces[k])); good.add(`f${i}=${Math.abs(T.forces[i])}`); }
    else if (S.stage === 'pair') good.add('link');
    else if (S.stage === 'demo') good.add('demo');
    else if (S.stage === 'eq') { const need = eqNeed(T); const k = S.eq.s.findIndex((v) => v == null); const bad = S.eq.s.some((v, j) => v != null && v !== need[j]);
      good.add(bad ? 'eq-clear' : k >= 0 ? `tile-${need[k]}` : S.eq.dir !== Math.sign(answer(T)) ? (answer(T) > 0 ? 'dir-pos' : 'dir-neg') : 'eq-check'); }
    else if (S.stage === 'net') good.add(S.net === answer(T) ? 'release' : `net=${answer(T)}`);
    else if (S.stage === 'result') good.add(S.result.ok || independent(S) ? 'next' : 'retry');
    else if (S.stage === 'explain') good.add('why-sub');
    return good;
  }

  const RULES = {
    LEVELS, TASKS, VARIANTS, ERROR_TO_LEVEL, PHYS, MAXF, MAXN, MAXN_Y, maxNet,
    init(seed) {
      const S = { queue: TASKS.map((t) => ({ ...t })), ti: 0, li: 0, unlocked: 0, served: 0, errors: {}, completed: {}, masteredTasks: [], mastery: {}, variantsUsed: 0,
        run: { total: 0, correct: 0, independent: 0 }, done: false, mastered: false, events: [], hintsUsed: 0 };
      resetTask(S);
      return S;
    },
    actions(S) {
      const acts = [];
      if (!S.done) {
        const T = task(S);
        if (S.stage === 'setup') T.forces.forEach((f, i) => {
          acts.push({ id: `f${i}-up`, type: 'set' }, { id: `f${i}-down`, type: 'set' });
          for (let k = 0; k <= MAXF; k++) acts.push({ id: `f${i}=${k}`, type: 'set', drag: true });
        });
        if (S.stage === 'demo') acts.push({ id: 'demo', type: 'pair' });
        if (S.stage === 'pair' || (S.stage === 'net' && !S.paired && pairOpen(S))) {
          acts.push({ id: 'link', type: 'pair' }, { id: 'link-same-0', type: 'pair', drag: true }, { id: 'link-same-1', type: 'pair', drag: true });
          if (S.pairs >= 2) acts.push({ id: 'pair-rest', type: 'pair' });
        }
        if (S.stage === 'eq') {
          for (const v of eqTiles(T)) { acts.push({ id: `tile-${v}`, type: 'eq' }); for (let k = 0; k < 3; k++) acts.push({ id: `eq-s${k}=${v}`, type: 'eq', drag: true }); }
          acts.push({ id: 'dir-pos', type: 'eq' }, { id: 'dir-neg', type: 'eq' }, { id: 'eq-clear', type: 'eq' });
          if (S.eq.s.every((v) => v != null) && S.eq.dir) acts.push({ id: 'eq-check', type: 'eq' });
        }
        if (S.stage === 'net') {
          acts.push({ id: 'net-up', type: 'net' }, { id: 'net-down', type: 'net' });
          for (let k = -maxNet(T); k <= maxNet(T); k++) acts.push({ id: `net=${k}`, type: 'net', drag: true });
          acts.push({ id: 'release', type: 'release' });
        }
        if (S.stage === 'explain') for (const w of whyOrder(S)) acts.push({ id: `why-${w}`, type: 'why' });
        if (S.stage === 'result') acts.push({ id: S.result.ok || independent(S) ? 'next' : 'retry', type: 'flow' });
        if (S.stage !== 'result' && S.stage !== 'explain' && S.stage !== 'demo' && S.taskHint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
      }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') { S.feedback = { key: `q.${task(S).id}`, tone: 'info', listen: true }; return; }
      if (S.done) return;
      const T = task(S);
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: T.id, hintLevel: Math.min(3, S.taskHint) } });
        S.feedback = { key: `hint.${S.stage}.${Math.min(S.taskHint, 3)}`, tone: 'hint' };
        return;
      }
      const m = /^f(\d)(?:=(\d+)|-(up|down))$/.exec(id);
      if (m && S.stage === 'setup') {
        const i = +m[1]; const v = m[2] != null ? +m[2] : S.vals[i] + (m[3] === 'up' ? 1 : -1);
        S.vals[i] = Math.max(0, Math.min(MAXF, v));
        if (S.vals.every((x, k) => x === Math.abs(T.forces[k]))) return afterSetup(S);
        const other = Math.abs(T.forces[1 - i]); const wrongTeam = S.vals[i] === other && other !== Math.abs(T.forces[i]);
        S.feedback = { key: wrongTeam ? `fb.wrongTeam.${Math.sign(T.forces[i]) > 0 ? 'pos' : 'neg'}` : S.vals[i] === Math.abs(T.forces[i]) ? 'fb.forceOk' : 'fb.forceSet', tone: wrongTeam ? 'hint' : 'info', vars: { n: S.vals[i], m: Math.abs(T.forces[i]) } };
        return;
      }
      if (id === 'demo' && S.stage === 'demo') { S.pairs = small(T); S.paired = true; S.stage = 'net'; S.feedback = { key: 'fb.demo', tone: 'info', vars: { b: small(T), r: Math.abs(answer(T)) } }; return; }
      if (id.startsWith('link-same-')) { S.sameTries += 1; const i = +id.slice(-1); S.feedback = { key: `fb.sameDir.${T.axis}`, tone: 'warn', vars: { c: i } }; return; }
      if (id === 'pair-rest') { S.pairs = small(T); }
      if (/^tile-\d+$/.test(id) && S.stage === 'eq') { const k = S.eq.s.findIndex((v) => v == null); if (k >= 0) S.eq.s[k] = +id.slice(5); S.feedback = { key: 'fb.eqFill', tone: 'info' }; return; }
      const qm = /^eq-s(\d)=(\d+)$/.exec(id); if (qm && S.stage === 'eq') { S.eq.s[+qm[1]] = +qm[2]; S.feedback = { key: 'fb.eqFill', tone: 'info' }; return; }
      if ((id === 'dir-pos' || id === 'dir-neg') && S.stage === 'eq') { S.eq.dir = id === 'dir-pos' ? 1 : -1; S.feedback = { key: 'fb.eqFill', tone: 'info' }; return; }
      if (id === 'eq-clear' && S.stage === 'eq') { S.eq = { s: [null, null, null], dir: 0 }; S.feedback = { key: 'fb.eqStart', tone: 'info' }; return; }
      if (id === 'eq-check' && S.stage === 'eq') {
        const [a, b, c] = S.eq.s; const need = eqNeed(T); const sg = Math.sign(answer(T));
        const ok = a === need[0] && b === need[1] && c === need[2] && S.eq.dir === sg;
        const code = ok ? null : c === big(T) + small(T) ? 'E_OPP_ADD' : (a === need[1] && b === need[0]) ? 'E_OPP_CALC' : c === need[2] && S.eq.dir !== sg ? 'E_OPP_DIR' : c === big(T) ? 'E_OPP_IGNORE' : 'E_OPP_CALC';
        if (!ok) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; }
        emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: T.id, stepId: 'eq', correct: ok, errorCode: code, hintLevel: Math.min(3, S.taskHint), response: `${a}-${b}=${c}:${S.eq.dir}` } });
        if (ok) { S.stage = 'net'; S.feedback = { key: 'fb.eqOk', tone: 'ok', vars: { a, b, c } }; } else S.feedback = { key: `fb.eq.${code}`, tone: 'warn' };
        return;
      }
      if (id === 'link' || id === 'pair-rest') {
        if (id === 'link') S.pairs = Math.min(small(T), S.pairs + 1); // her dokunuş bir blok çiftini siler (öğrenci yöntemi kendisi uygular)
        if (S.pairs < small(T)) { S.feedback = { key: T.narrate ? 'fb.pairStepModel' : 'fb.pairStep', tone: 'info', vars: { k: S.pairs, b: small(T) } }; return; }
        S.paired = true; if (S.stage === 'pair') S.stage = 'net';
        S.feedback = { key: T.phase === 'model' || T.phase === 'guided' ? 'fb.paired' : 'fb.pairedQuiet', tone: 'ok', vars: { b: small(T), r: Math.abs(answer(T)) } };
        return;
      }
      const n = /^net(?:=(-?\d+)|-(up|down))$/.exec(id);
      if (n && S.stage === 'net') {
        const v = n[1] != null ? +n[1] : S.net + (n[2] === 'up' ? 1 : -1);
        S.net = Math.max(-maxNet(T), Math.min(maxNet(T), v));
        S.feedback = { key: 'fb.netSet', tone: 'info', vars: { n: Math.abs(S.net) } };
        return;
      }
      if (id === 'release' && S.stage === 'net') {
        const ans = answer(T); const ok = S.net === ans; S.tries += 1;
        const code = ok ? null : classify(T, S.net);
        attempt(S, ok, code, S.net);
        S.result = { ok, code, predicted: S.net, actual: ans, tok: S.served * 10 + S.tries };
        S.stage = 'result';
        S.feedback = ok ? { key: independent(S) ? 'fb.okIndep' : `ok.${T.axis}`, tone: 'ok', vars: { r: Math.abs(ans) } }
          : { key: `err.${code}`, tone: 'warn', vars: { p: Math.abs(S.net) }, more: independent(S) ? 'fb.indepWrong' : 'fb.retry' };
        return;
      }
      if (id === 'retry' && S.stage === 'result') { S.stage = 'net'; S.result = null; S.feedback = { key: S.paired ? 'fb.retryPaired' : 'fb.retryPair', tone: 'hint' }; if (!S.paired && (T.pair === 'student' || T.pair === 'demo')) { S.paired = true; S.pairs = small(T); } return; }
      if (id === 'next' && S.stage === 'result') {
        if (S.result.ok && independent(S) && !S.explained) { S.stage = 'explain'; S.feedback = { key: 'fb.explain', tone: 'info' }; return; }
        return finishTask(S);
      }
      if (id.startsWith('why-') && S.stage === 'explain') {
        const w = id.slice(4); const ok = w === 'sub';
        S.taskWrong = S.taskWrong || !ok; if (!ok) S.errors[WHY_ERR[w]] = (S.errors[WHY_ERR[w]] || 0) + 1;
        emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: T.id, stepId: 'explain', correct: ok, errorCode: ok ? null : WHY_ERR[w], hintLevel: Math.min(3, S.taskHint), response: w } });
        S.explained = true;
        S.feedback = { key: ok ? 'fb.whyOk' : `fb.why.${w}`, tone: ok ? 'ok' : 'warn' };
        return finishTask(S);
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return S.done ? 'done' : task(S).phase; },
    progress(S) { return Math.min(1, S.served / Math.max(1, S.queue.length)); },
    tags(S, a) {
      const kind = a.type || a.id.split(/[-=]/)[0];
      if (!DECISIVE.has(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions, classify, answer, simulate,
    solve(S0, limit = 4000) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S); const a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break; this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li) { if (li !== 0) return false; const fresh = this.init(S.seed); Object.assign(S, fresh, { events: [] }); return true; },
    level, task, independent, pairOpen, maxHint, whyOrder, small, eqTiles,
  };
  window.GAME_RULES = RULES;
})();
