// Şehir Mimarı (G06-01-17) — saf kurallar (DOM yok). GAME_CONTRACT.md v1 iskelesi (scripts/new-game.mjs).
// Game-Anything kernel sözleşmesi: init/actions/apply/status/progress/phase/tags + solve/jumpTo (MASAL).
// Motor (templates/masal-plain) + konuya özgü adım türleri: tile (sıra döşe), cut (parseli kes), field (m² siparişi).
(() => {
  const GAME = 'G06-01-17';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  
  // ============================================================ İÇERİK (oyuna özgü)
  // Kapsam: TYMM 2026 Ortaokul Matematik — MAT.6.4.3 (G6-MAT-18, s. 96) alanla modellenen gerçek yaşam problemi;
  // MAT.6.4.2 (a) (G6-MAT-17, s. 96) dikdörtgen alan bağıntısını gözden geçirme (s. 98 Temel Kabuller: ön bilgi).
  // Dünya: kasaba parseli 1 m × 1 m karelere bölünür. Cevap dünyada eylemdir: sıra döşe, kesme çizgisi seç, m² sipariş et.
  const LEVELS = [
    { n: 1, unit: 1, phase: 'model', count: 1, kind: 'rect' },
    { n: 2, unit: 1, phase: 'guided', count: 1, kind: 'rect' },
    { n: 3, unit: 2, phase: 'guided', count: 1, kind: 'L' },
    { n: 4, unit: 3, phase: 'guided', count: 1, kind: 'pool' },
    { n: 5, unit: 4, phase: 'independent', count: 2, kind: 'mix' },
  ].map((l) => ({ ...l, id: LV(l.n) }));

  const ERROR_TO_LEVEL = {
    E_PERIMETER: LV(1), E_ADD_SIDES: LV(1), E_CALC: LV(2),
    E_BAD_CUT: LV(3), E_BOUNDING_BOX: LV(3), E_PIECE_ONLY: LV(3),
    E_HOLE_IGNORED: LV(4), E_HOLE_ADDED: LV(4),
  };

  const field = (id, expect, label, extra = {}) => ({ kind: 'field', id, expect: String(expect), label, ...extra });
  // Belirsizlik denetimi yapılmış havuzlar (doğru cevap ile tanımlı yanlışlar birbirinden farklı; birim testi denetler).
  const RECTS = [[7, 4], [9, 4], [7, 6], [8, 6], [9, 3], [6, 5]];
  const LSHAPES = [[7, 5, 3, 2], [8, 5, 3, 2], [8, 6, 3, 3], [7, 6, 3, 3], [9, 5, 4, 2], [8, 7, 3, 2]];
  const POOLS = [[9, 7, 3, 2], [8, 6, 3, 2], [9, 6, 4, 2], [8, 7, 2, 3], [10, 7, 3, 3], [9, 8, 3, 2]];

  /** Bir dikdörtgenin alanı için tanımlı yanlışlar (çevre, en+boy). */
  const rectWrong = (w, h) => [
    { value: 2 * (w + h), error: 'E_PERIMETER', key: 'fb.perimeter', vars: { p: 2 * (w + h) } },
    { value: w + h, error: 'E_ADD_SIDES', key: 'fb.addSides', vars: { s: w + h } },
  ];
  function rectTask(id, unit, W, H, tile) {
    const steps = [];
    if (tile) steps.push({ kind: 'tile', id: 'tile', rows: H });
    steps.push(field('area', W * H, 'field.area', { wrong: rectWrong(W, H), why: 'fb.calc', error: 'E_CALC' }));
    return { id, unit, data: { shape: 'rect', W, H, area: W * H }, steps };
  }
  /** L parsel: W×H dikdörtgenin sağ-üst köşesinden nw×nh eksik (yol). Geçerli kesimler x=W−nw ve y=nh. */
  function lTask(t, id, unit, [W, H, nw, nh], indep) {
    const total = W * H - nw * nh;
    const far = (n, keep) => { let best = 1; for (let k = 1; k < n; k++) if (Math.abs(k - keep) > Math.abs(best - keep)) best = k; return best; };
    const cuts = shuffle(t, [
      { id: `v${W - nw}`, dir: 'v', at: W - nw, ok: true },
      { id: `h${nh}`, dir: 'h', at: nh, ok: true },
      { id: `v${far(W, W - nw)}`, dir: 'v', at: far(W, W - nw), ok: false },
      { id: `h${far(H, nh)}`, dir: 'h', at: far(H, nh), ok: false },
    ]);
    const pieces = [(W - nw) * H, nw * (H - nh), (W - nw) * nh, W * (H - nh)];
    const steps = [{ kind: 'cut', id: 'cut', cuts }];
    if (!indep) steps.push(field('a', 0, 'field.pieceA'), field('b', 0, 'field.pieceB'));
    steps.push(field('total', total, 'field.totalL', {
      why: 'fb.calc', error: 'E_CALC',
      wrong: [
        { value: W * H, error: 'E_BOUNDING_BOX', key: 'fb.bbox', vars: { bb: W * H } },
        ...[...new Set(pieces)].map((v) => ({ value: v, error: 'E_PIECE_ONLY', key: 'fb.pieceOnly', vars: { v } })),
        { value: 2 * (W + H), error: 'E_PERIMETER', key: 'fb.perimeter', vars: { p: 2 * (W + H) } },
      ],
    }));
    return { id, unit, data: { shape: 'L', W, H, nw, nh, total, cut: null }, steps };
  }
  /** Havuzlu park: W×H parsel içinde pw×ph havuz (çim gelmez). */
  function poolTask(id, unit, [W, H, pw, ph], indep) {
    const grass = W * H - pw * ph;
    const steps = [];
    if (!indep) steps.push(field('big', W * H, 'field.big', { wrong: rectWrong(W, H), why: 'fb.calc', error: 'E_CALC' }), field('pool', pw * ph, 'field.pool', { wrong: rectWrong(pw, ph), why: 'fb.calc', error: 'E_CALC' }));
    steps.push(field('grass', grass, 'field.grass', {
      why: 'fb.calc', error: 'E_CALC',
      wrong: [
        { value: W * H, error: 'E_HOLE_IGNORED', key: 'fb.holeIgnored', vars: { bb: W * H } },
        { value: W * H + pw * ph, error: 'E_HOLE_ADDED', key: 'fb.holeAdded', vars: { v: W * H + pw * ph } },
        { value: 2 * (W + H), error: 'E_PERIMETER', key: 'fb.perimeter', vars: { p: 2 * (W + H) } },
      ],
    }));
    const px = Math.floor((W - pw) / 2); const py = Math.floor((H - ph) / 2);
    return { id, unit, data: { shape: 'pool', W, H, pw, ph, px, py, big: W * H, pa: pw * ph, grass }, steps };
  }
  function buildTasks(t) {
    const rect = shuffle(t, RECTS); const ls = shuffle(t, LSHAPES); const ps = shuffle(t, POOLS);
    const tasks = {};
    const tid = (lv, i) => `${lv.id}-T${i + 1}`;
    const [l1, l2, l3, l4, l5] = LEVELS;
    tasks[l1.id] = [rectTask(tid(l1, 0), l1.unit, 8, 5, true)]; // katalog örneği: 8×5 = 40 m²
    tasks[l2.id] = [rectTask(tid(l2, 0), l2.unit, ...rect[0])];
    tasks[l3.id] = [lTask(t, tid(l3, 0), l3.unit, ls[0], false)];
    tasks[l4.id] = [poolTask(tid(l4, 0), l4.unit, ps[0], false)];
    tasks[l5.id] = [lTask(t, tid(l5, 0), l5.unit, ls[1], true), poolTask(tid(l5, 1), l5.unit, ps[1], true)];
    return tasks;
  }
  /** Geçerli kesim seçilince parça boyutları ve parça alanı adımları belirlenir (A = sol/üst parça). */
  function applyCut(T, c) {
    const { W, H, nw, nh } = T.data;
    const [aw, ah, bw, bh] = c.dir === 'v' ? [W - nw, H, nw, H - nh] : [W - nw, nh, W, H - nh];
    Object.assign(T.data, { cut: c.id, cutDir: c.dir, cutAt: c.at, aw, ah, bw, bh, A: aw * ah, B: bw * bh });
    for (const st of T.steps) {
      if (st.id === 'a') Object.assign(st, { expect: String(aw * ah), wrong: rectWrong(aw, ah), why: 'fb.calc', error: 'E_CALC' });
      if (st.id === 'b') Object.assign(st, { expect: String(bw * bh), wrong: rectWrong(bw, bh), why: 'fb.calc', error: 'E_CALC' });
    }
  }

  const DEFAULT_FIELD_ERROR = 'E_CALC';

  // ============================================================ MOTOR (ortak)
  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const level = (S) => LEVELS[S.li];
  const task = (S) => S.tasks[level(S).id][S.ti];
  const step = (S) => task(S).steps[S.si];
  const INDEPENDENT = new Set(['independent', 'transfer', 'exam', 'assessment']);
  const independent = (S) => INDEPENDENT.has(level(S).phase);
  const fieldSteps = (S) => task(S).steps.filter((x) => x.kind === 'field');
  /** Bağımsız modda yalnız-alan görevleri tek defter sayfası gibi gösterilir; çözüm gösterilmez. */
  const allFields = (S) => independent(S) && task(S).steps.every((x) => x.kind === 'field');
  const visibleFields = (S) => (allFields(S) ? fieldSteps(S) : [step(S)]);
  const maxHint = (S) => (independent(S) ? 1 : 3);
  function emit(S, ev) { S.events.push(ev); }

  function resetTask(S) {
    S.si = 0; S.values = {}; S.fieldOk = {}; S.focus = null; S.taskHint = 0; S.taskWrong = false; S.rows = 0; S.lastError = null; S.badCut = null;
    const st = step(S); if (st.kind === 'field') S.focus = st.id;
  }
  function startLevel(S, li) {
    S.li = li; S.ti = 0; S.levelRun = { total: 0, correct: 0, independent: 0 };
    resetTask(S);
    S.feedback = { key: `intro.${level(S).phase}`, tone: 'info' };
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }
  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) { S.errors[errorCode] = (S.errors[errorCode] || 0) + 1; S.taskWrong = true; S.lastError = { code: errorCode, step: stepId, n: (S.lastError?.n || 0) + 1 }; } else S.lastError = null;
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: task(S).id, stepId, correct, errorCode: correct ? null : errorCode, hintLevel: Math.min(3, S.taskHint), response: String(response).slice(0, 60) } });
  }
  function finishTask(S) {
    const run = S.levelRun;
    run.total += 1;
    if (!S.taskWrong) { run.correct += 1; if (S.taskHint === 0) run.independent += 1; }
    S.served += 1; S.built.push(task(S).data.shape);
    emit(S, { type: 'served', payload: null });
    if (S.ti + 1 < level(S).count) { S.ti += 1; resetTask(S); return; }
    const lv = level(S);
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent } });
    if (lv.phase === 'model' || lv.phase === 'guided') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    if (S.li + 1 < LEVELS.length) { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); S.feedback = { key: 'fb.levelUp', tone: 'ok' }; }
    else { S.done = true; S.feedback = { key: 'ending.won', tone: 'ok' }; }
  }
  function advanceStep(S) {
    if (S.si + 1 < task(S).steps.length) {
      S.si += 1; S.focus = null;
      const st = step(S); if (st.kind === 'field' && !S.fieldOk[st.id]) S.focus = st.id;
      return;
    }
    finishTask(S);
  }
  function checkField(S, f, raw) {
    if (raw === '') return { ok: false, error: null, key: 'fb.empty' };
    if (raw === String(f.expect)) return { ok: true };
    const hit = (f.wrong || []).find((w) => String(w.value) === raw);
    if (hit) return { ok: false, error: hit.error, key: hit.key, vars: hit.vars };
    return { ok: false, error: f.error || DEFAULT_FIELD_ERROR, key: f.why || 'fb.fieldWrong' };
  }

  const DECISIVE = new Set(['cut', 'focus', 'key', 'check']);
  /** Doğru çözüme götüren eylemler (etiketler, doğrulama tanığı ve testler kullanır). */
  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    const st = step(S);
    if (st.kind === 'tile') good.add('lay-row');
    if (st.kind === 'cut') good.add(`cut-${st.cuts.find((c) => c.ok).id}`);
    if (st.kind === 'field' || allFields(S)) {
      const list = visibleFields(S).filter((f) => !S.fieldOk[f.id]);
      const ready = (f) => (S.values[f.id] || '') === String(f.expect);
      const F = list.find((f) => f.id === S.focus);
      if (F && !ready(F)) {
        const v = S.values[F.id] || ''; const w = String(F.expect);
        good.add(w.startsWith(v) ? `key-${w[v.length]}` : 'key-del');
      } else {
        const next = list.find((f) => !ready(f));
        good.add(next ? `focus-${next.id}` : 'check');
      }
    }
    return good;
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, RECTS, LSHAPES, POOLS,
    init(seed, t) {
      const S = { tasks: buildTasks(t), li: 0, ti: 0, si: 0, unlocked: 0, served: 0, built: [], errors: {}, completed: {}, done: false, events: [], hintsUsed: 0 };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (!S.done) {
        const st = step(S);
        if (st.kind === 'tile') acts.push({ id: 'lay-row', type: 'lay' });
        if (st.kind === 'cut') for (const c of st.cuts) acts.push({ id: `cut-${c.id}`, type: 'cut' });
        if (st.kind === 'field' || allFields(S)) {
          for (const f of visibleFields(S)) if (f.id !== S.focus && !S.fieldOk[f.id]) acts.push({ id: `focus-${f.id}`, type: 'focus' });
          if (S.focus) { for (let k = 0; k <= 9; k++) acts.push({ id: `key-${k}`, type: 'key' }); acts.push({ id: 'key-del', type: 'key' }); }
          acts.push({ id: 'check', type: 'check' });
        }
        if (S.taskHint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
      }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') { S.feedback = { key: 'fb.listen', tone: 'info', vars: task(S).data }; return; }
      if (S.done) return;
      const st = step(S);
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: task(S).id, hintLevel: Math.min(3, S.taskHint) } });
        S.feedback = { key: hintKey(S), tone: 'hint', vars: task(S).data };
        return;
      }
      if (id === 'lay-row' && st.kind === 'tile') {
        S.rows += 1; S.lastError = null;
        if (S.rows < st.rows) { S.feedback = { key: 'fb.row', tone: 'info', vars: { ...task(S).data, r: S.rows, c: S.rows * task(S).data.W } }; return; }
        S.feedback = { key: 'fb.rowsDone', tone: 'ok', vars: task(S).data };
        return advanceStep(S);
      }
      if (id.startsWith('cut-') && st.kind === 'cut') {
        const c = st.cuts.find((x) => `cut-${x.id}` === id);
        attempt(S, st.id, c.ok, 'E_BAD_CUT', c.id);
        if (!c.ok) { S.badCut = c.id; S.feedback = { key: 'fb.badCut', tone: 'warn', vars: task(S).data }; return; }
        S.badCut = null; applyCut(task(S), c);
        S.feedback = { key: independent(S) ? 'fb.cutOkIndep' : 'fb.cutOk', tone: 'ok', vars: task(S).data };
        return advanceStep(S);
      }
      if (id.startsWith('focus-')) { S.focus = id.slice(6); return; }
      if (id.startsWith('key-')) {
        const cur = S.values[S.focus] || '';
        S.values[S.focus] = id === 'key-del' ? cur.slice(0, -1) : (cur + id.slice(4)).slice(0, 4);
        return;
      }
      if (id === 'check') {
        const list = visibleFields(S);
        let firstWrong = null;
        for (const f of list) {
          if (S.fieldOk[f.id]) continue;
          const r = checkField(S, f, S.values[f.id] || '');
          if (r.ok) { S.fieldOk[f.id] = true; attempt(S, f.id, true, null, S.values[f.id]); continue; }
          if (r.error) attempt(S, f.id, false, r.error, S.values[f.id] || '');
          firstWrong ??= { f, r };
          if (!independent(S)) break;
        }
        if (firstWrong) {
          S.focus = firstWrong.f.id;
          S.feedback = { key: firstWrong.r.key, tone: 'warn', vars: { ...task(S).data, ...(firstWrong.r.vars || {}) }, field: firstWrong.f.id };
          return;
        }
        S.feedback = { key: 'fb.stepOk', tone: 'ok' };
        if (allFields(S)) S.si = task(S).steps.length - 1;
        return advanceStep(S);
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return `unit-${level(S).unit}`; },
    progress(S) {
      const total = LEVELS.reduce((n, l) => n + l.count, 0);
      const part = S.done ? 0 : Math.min(0.99, S.si / Math.max(1, task(S).steps.length));
      return Math.min(1, (S.served + part) / total);
    },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!DECISIVE.has(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    /** Doğrulama tanığı: verilen durumdan oyun sonuna kadar doğru eylem dizisi (durumu değiştirmez). */
    solve(S0, limit = 5000) {
      const S = JSON.parse(JSON.stringify(S0));
      const out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S);
        const a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break;
        this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    /** Açık bir seviyeye atla (kabuk startLevelId veya seviye haritası). */
    jumpTo(S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.done = false; startLevel(S, li); return true;
    },
    level, task, step, independent, fieldSteps, visibleFields, hintKey,
  };
  /** İpucu anahtarı: alan adımında hint.<alan>.<n>, diğerlerinde hint.<tür><birim>.<n> (n=1..3). */
  function hintKey(S) {
    const st = step(S); const n = Math.max(1, Math.min(S.taskHint, 3));
    return st.kind === 'field' ? `hint.${S.focus || st.id}.${n}` : `hint.${st.kind}${task(S).unit}.${n}`;
  }
  window.GAME_RULES = RULES;
})();
