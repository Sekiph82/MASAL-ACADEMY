// __TITLE__ (__GAME_ID__) — saf kurallar (DOM yok). GAME_CONTRACT.md v1 iskelesi (scripts/new-game.mjs).
// Game-Anything kernel sözleşmesi: init/actions/apply/status/progress/phase/tags + solve/jumpTo (MASAL).
// YAZAR NOTU: "İÇERİK" bölümünü konuya özgü seviye ve görevlerle değiştir. Motor bölümü ortak davranıştır:
// aşamalar, yardım düzeyi, hata kodu, deneme olayları, bağımsız mod, doğrulama tanığı. Motoru değiştirirsen testleri güncelle.
(() => {
  const GAME = '__GAME_ID__';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

  // ============================================================ İÇERİK (oyuna özgü)
  // Seviye tablosu: birim, aşama (DEEP_LEARNING.md), görev sayısı. Aşamalar: model → guided → diagnostic → independent …
  const LEVELS = [
    { n: 1, unit: 1, phase: 'model', count: 2 },
    { n: 2, unit: 1, phase: 'guided', count: 3 },
    { n: 3, unit: 1, phase: 'independent', count: 4 },
  ].map((l) => ({ ...l, id: LV(l.n) }));

  // Hata kodu → onu öğreten seviye (masal.json errorToLevel ile aynı olmalı; test denetler).
  const ERROR_TO_LEVEL = { E_DEMO_ADD: LV(1), E_DEMO_ORDER: LV(2) };

  // Adım yardımcıları. field: tuş takımıyla sayı; choice: tek seçim. wrong: belirli yanlış cevap → hata kodu + açıklama.
  const field = (id, expect, label, extra = {}) => ({ kind: 'field', id, expect: String(expect), label, ...extra });
  const choice = (id, prompt, options) => ({ kind: 'choice', id, prompt, options });

  /** Örnek görev üreticisi (YER TUTUCU): "a grup, her grupta b nesne → toplam?" Gerçek oyunda konuya özgü yaz. */
  function buildTasks(t) {
    const pool = [];
    for (let a = 2; a <= 6; a++) for (let b = 2; b <= 6; b++) if (a !== b) pool.push({ a, b });
    const order = shuffle(t, pool);
    const tasks = {};
    let k = 0;
    for (const lv of LEVELS) {
      tasks[lv.id] = [];
      for (let i = 0; i < lv.count; i++) {
        const { a, b } = order[k++ % order.length];
        const steps = [];
        if (lv.phase !== 'independent') {
          steps.push(choice('how', { key: 'prompt.how', vars: { a, b } }, shuffle(t, [
            { id: 'mul', text: 'opt.mul', correct: true },
            { id: 'add', text: 'opt.add', correct: false, error: 'E_DEMO_ADD', why: 'why.add' },
          ])));
        }
        steps.push(field('total', a * b, 'field.total', { vars: { a, b }, wrong: [{ value: a + b, error: 'E_DEMO_ADD', key: 'fb.addNotMul' }] }));
        tasks[lv.id].push({ id: `${lv.id}-T${i + 1}`, unit: lv.unit, data: { a, b }, steps });
      }
    }
    return tasks;
  }

  /** Yanlış alan cevabının genel hata kodu (wrong listesinde yoksa). */
  const DEFAULT_FIELD_ERROR = 'E_DEMO_ORDER';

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
    S.si = 0; S.values = {}; S.fieldOk = {}; S.focus = null; S.taskHint = 0; S.taskWrong = false;
    const st = step(S); if (st.kind === 'field') S.focus = st.id;
  }
  function startLevel(S, li) {
    S.li = li; S.ti = 0; S.levelRun = { total: 0, correct: 0, independent: 0 };
    resetTask(S);
    S.feedback = { key: `intro.${level(S).phase}`, tone: 'info' };
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }
  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) { S.errors[errorCode] = (S.errors[errorCode] || 0) + 1; S.taskWrong = true; }
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: task(S).id, stepId, correct, errorCode: correct ? null : errorCode, hintLevel: Math.min(3, S.taskHint), response: String(response).slice(0, 60) } });
  }
  function finishTask(S) {
    const run = S.levelRun;
    run.total += 1;
    if (!S.taskWrong) { run.correct += 1; if (S.taskHint === 0) run.independent += 1; }
    S.served += 1;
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

  const DECISIVE = new Set(['pick', 'focus', 'key', 'check']);
  /** Doğru çözüme götüren eylemler (etiketler, doğrulama tanığı ve testler kullanır). */
  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    const st = step(S);
    if (st.kind === 'choice') good.add(`pick-${st.options.find((o) => o.correct).id}`);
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
    // İSKELE işareti: içerik yazılınca bu satırı ve masal.json "scaffold" alanını kaldır (ortak test denetler).
    SCAFFOLD: true,
    LEVELS, ERROR_TO_LEVEL, gcd,
    init(seed, t) {
      const S = { tasks: buildTasks(t), li: 0, ti: 0, si: 0, unlocked: 0, served: 0, errors: {}, completed: {}, done: false, events: [], hintsUsed: 0 };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (!S.done) {
        const st = step(S);
        if (st.kind === 'choice') for (const o of st.options) acts.push({ id: `pick-${o.id}`, type: 'pick' });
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
      if (id.startsWith('pick-')) {
        const o = st.options.find((x) => `pick-${x.id}` === id);
        attempt(S, st.id, o.correct, o.error, o.id);
        if (!o.correct) { S.feedback = { key: o.why, tone: 'warn', vars: task(S).data }; return; }
        S.feedback = { key: 'fb.stepOk', tone: 'ok' };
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
