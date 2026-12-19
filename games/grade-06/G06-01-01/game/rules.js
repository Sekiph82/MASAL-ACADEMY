// Faktör Fabrikası (G06-01-01) — saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// İçerik: window.FF_CONTENT (content-v9.js, tools/sync-content.mjs ile content/v9/math/factor-factory/tasks.json'dan üretilir).
// Doğruluk burada hesaplanır (çarpan, çift, kalan, çevre, varsayım); içerikteki cevap anahtarı birim testinde bununla eşitlenir.
(() => {
  const C = window.FF_CONTENT;
  if (!C) throw new Error('FF_CONTENT yok: content-v9.js rules.js\'ten önce yüklenmeli');
  const LEVELS = C.levels;
  const ERROR_TO_LEVEL = C.errorToLevel;

  // ------------------------------------------------------------ matematik (validate.py ile aynı)
  const divisors = (n) => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
  const pairs = (n) => divisors(n).filter((a) => a * a <= n).map((a) => [a, n / a]);
  const per = (a, b) => 2 * (a + b);
  function classifyList(n, lst) {
    const truth = divisors(n);
    if (lst.some((v) => n % v !== 0 || v < 1)) return 'E_NOT_FACTOR';
    if (new Set(lst).size !== lst.length) return 'E_DOUBLE_ROOT';
    const have = new Set(lst);
    const missing = truth.filter((d) => !have.has(d));
    if (!missing.length) return null;
    if (missing.includes(1) || missing.includes(n)) return 'E_ONE_SELF';
    const smalls = [...new Set(missing.map((m) => Math.min(m, n / m)))];
    const present = lst.map((v) => Math.min(v, n / v));
    const maxP = present.length ? Math.max(...present) : 0;
    if (smalls.every((s) => s > maxP && missing.includes(s) && missing.includes(n / s))) return 'E_STOP_EARLY';
    return 'E_MISSING_PAIR';
  }

  // ------------------------------------------------------------ görev → adımlar
  const flat = (inter) => (inter.type === 'adimli' ? inter.steps : [inter]);
  const HELPFUL = { full: 3, on_request: 3, none: 0 };
  function codesOf(x, out = new Set()) {
    if (Array.isArray(x)) { for (const v of x) codesOf(v, out); return out; }
    if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) {
      if (k === 'error' && typeof v === 'string') out.add(v);
      else if (k === 'errors' && v && typeof v === 'object') for (const c of Object.values(v)) out.add(c);
      else if (k === 'traps') for (const tr of v) out.add(tr.error);
      else codesOf(v, out);
    }
    return out;
  }
  const PREF = {
    varsayim: ['E_SOMETIMES', 'E_ONE_EXAMPLE', 'E_BIGGER_MORE', 'E_COUNTEREX'], pick: ['E_COUNTEREX', 'E_ONE_EXAMPLE', 'E_SOMETIMES'],
    plan: ['E_CONSTRAINT', 'E_REMAINDER'], planOut: ['E_REMAINDER', 'E_NOT_FACTOR', 'E_CONSTRAINT'], siniflama: ['E_ODD_COUNT', 'E_REMAINDER', 'E_SOMETIMES'],
    eslestirme: ['E_REMAINDER', 'E_ROW_COL', 'E_FACTOR_MULTIPLE'], siralama: ['E_STOP_EARLY', 'E_METHOD_SCOPE', 'E_ONE_EXAMPLE'],
    palet: ['E_MISSING_PAIR', 'E_STOP_EARLY', 'E_ROW_COL', 'E_REMAINDER'], sayi: ['E_REMAINDER', 'E_INVERSE', 'E_PERIMETER', 'E_ODD_COUNT'],
    onerme: ['E_PROPOSITION', 'E_SYMBOL', 'E_INVERSE'], cevre: ['E_PERIMETER'], tanilama: ['E_METHOD_SCOPE', 'E_ROW_COL'],
  };
  /** Hata kodu seçimi: görevin kendi kodlarından; yoksa seviyenin yedek kodu (masal.json errorCodes ile aynı küme). */
  function pickCode(T, L, preferred) {
    const own = T.codes;
    for (const c of [].concat(preferred || [])) if (c && own.includes(c)) return c;
    return own[0] || L.fallback;
  }

  function buildSteps(T) {
    const steps = [];
    flat(T.interaction).forEach((x, i) => {
      const base = { id: `s${i}`, label: x.label || '', prompt: x.prompt || '', role: x.role || null, src: x.type };
      switch (x.type) {
        case 'secim': case 'coklu_secim':
          steps.push({ ...base, kind: x.type === 'secim' ? 'choice' : 'multi', options: x.options.map((o) => ({ id: o.id, text: o.text, correct: !!o.correct, error: o.error || null })) });
          break;
        case 'kalan':
          steps.push({ ...base, kind: 'multi', n: x.n, tries: x.tries, options: x.tries.map((k) => ({ id: `k${k}`, text: `${k}`, value: k, correct: x.n % k === 0, error: x.n % k === 0 ? null : (x.errors?.remainder || 'E_REMAINDER') })), missErr: x.errors?.remainder || 'E_REMAINDER' });
          break;
        case 'plan': {
          if (x.ask === 'count') { steps.push({ ...base, kind: 'number', n: x.n, when: x.when, expect: String(x.answer), traps: [], pref: PREF.plan }); break; }
          const hi = Math.min(x.n, Math.max(36, ...x.answer));
          const cand = Array.from({ length: hi }, (_, k) => k + 1);
          const ok = new Set(x.answer);
          if (false) steps.push({ ...base, kind: 'number', expect: String(x.answer), traps: [], pref: PREF.plan });
          else steps.push({ ...base, kind: 'multi', n: x.n, when: x.when, options: cand.map((v) => ({ id: `v${v}`, text: `${v}`, value: v, correct: ok.has(v), error: ok.has(v) ? null : (x.n % v ? 'PLAN_OUT' : 'PLAN_CONSTRAINT') })), missErr: 'PLAN_CONSTRAINT' });
          break;
        }
        case 'liste':
          steps.push({ ...base, kind: 'list', n: x.n, answer: [...x.answer].sort((a, b) => a - b), errMap: x.errors || {} });
          break;
        case 'palet':
          if (x.mode === 'rows') steps.push({ ...base, kind: 'number', n: x.n, rows: x.rows, expect: String(x.n / x.rows), traps: [], pref: [x.errors?.remainder, 'E_REMAINDER', x.errors?.rotated], palet: true });
          else steps.push({ ...base, kind: 'palet', n: x.n, mode: x.mode, answer: x.answer, errMap: x.errors || {} });
          break;
        case 'sayi': case 'sayim':
          steps.push({ ...base, kind: 'number', n: x.n, expect: String(x.answer), traps: (x.traps || []).map((t) => ({ value: String(t.value), error: t.error })), pref: x.type === 'sayim' ? [x.errors?.odd, 'E_ODD_COUNT'] : PREF.sayi });
          break;
        case 'siniflama':
          steps.push({ ...base, kind: 'sort', bins: x.bins, items: x.items.map((it) => ({ text: it.text, bin: it.bin })) });
          break;
        case 'eslestirme':
          steps.push({ ...base, kind: 'match', left: x.left.map((l) => l.text), right: x.right.map((r) => r.text), answer: Object.fromEntries(x.answer.map(([a, b]) => [a, b])) });
          break;
        case 'siralama':
          steps.push({ ...base, kind: 'order', items: x.items, answer: x.answer });
          break;
        case 'onerme':
          steps.push({ ...base, kind: 'chips', chips: [...x.chips, ...x.decoys.map((d) => ({ ...d, decoy: true }))], answer: x.answer, sentence: x.sentence });
          break;
        case 'varsayim':
          steps.push({ ...base, id: `s${i}v`, kind: 'verdict', claim: x.claim, text: C.claims[x.claim], expect: x.verdict });
          if (x.pick) {
            const want = new Set(x.pick.answer);
            steps.push({ ...base, id: `s${i}p`, kind: 'multi', claim: x.claim, want: x.pick.want, label: x.pick.want === 'counter' ? 'Karşı örnekleri seç' : 'Destekleyen örnekleri seç',
              options: x.pick.from.map((v) => ({ id: `v${v}`, text: `${v}`, value: v, correct: want.has(v), error: want.has(v) ? null : 'PICK' })), missErr: 'PICK' });
          }
          break;
        case 'cevre': {
          const ps = pairs(x.n);
          const best = x.ask === 'min' ? Math.min(...ps.map(([a, b]) => per(a, b))) : Math.max(...ps.map(([a, b]) => per(a, b)));
          steps.push({ ...base, id: `s${i}a`, kind: 'choice', n: x.n, ask: x.ask, cevre: true, options: ps.map(([a, b]) => ({ id: `p${a}x${b}`, text: `${a} m × ${b} m`, correct: per(a, b) === best, error: per(a, b) === best ? null : (x.errors?.wrong_pair || 'E_PERIMETER') })) });
          steps.push({ ...base, id: `s${i}b`, kind: 'number', n: x.n, label: 'Çitin uzunluğu (m)', expect: String(best), traps: [{ value: String(x.n), error: x.errors?.area || 'E_PERIMETER' }], pref: ['E_PERIMETER'] });
          break;
        }
        case 'tanilama':
          steps.push({ ...base, kind: 'choice', robots: x.solutions.map((s) => ({ by: s.by, work: s.work })), options: x.solutions.map((s) => ({ id: s.by === 'Pırıl' ? 'piril' : 'tork', text: s.by, correct: s.by === x.wrong, error: s.by === x.wrong ? null : 'ROBOT' })), n: x.n });
          break;
        case 'yazma':
          steps.push({ ...base, kind: 'write', example: x.example });
          break;
        default:
          throw new Error(`bilinmeyen etkileşim ${x.type}`);
      }
    });
    return steps;
  }

  function buildTasks(t) {
    const tasks = {};
    for (const L of LEVELS) {
      tasks[L.id] = L.taskIds.map((tid) => {
        const c = C.tasks[tid];
        const T = { id: tid, unit: c.level, help: c.help, codes: [...codesOf(c.interaction)].sort(), steps: buildSteps(c) };
        for (const st of T.steps) if (st.options && (st.kind === 'choice' || st.kind === 'multi') && !st.robots && !st.cevre && st.src !== 'kalan' && st.src !== 'plan' && st.kind !== 'multi') st.options = shuffle(t, st.options);
        for (const st of T.steps) if (st.kind === 'chips') st.chips = shuffle(t, st.chips);
        for (const st of T.steps) if (st.kind === 'order') st.shown = shuffle(t, st.items.map((_, k) => k));
        return T;
      });
    }
    return tasks;
  }

  // ------------------------------------------------------------ motor
  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const level = (S) => LEVELS[S.li];
  const task = (S) => S.tasks[level(S).id][S.ti];
  const step = (S) => task(S).steps[S.si];
  const content = (S) => C.tasks[task(S).id];
  const INDEPENDENT = new Set(['independent', 'transfer', 'exam', 'assessment', 'advanced']);
  const independent = (S) => INDEPENDENT.has(level(S).phase);
  const maxHint = (S) => HELPFUL[task(S).help] ?? 0;
  const emit = (S, ev) => S.events.push(ev);

  function resetStep(S) {
    S.w = { value: '', sel: [], list: [], pairs: [], last: null, idx: 0, chips: [], ord: [], off: [] };
  }
  function resetTask(S) { S.si = 0; S.taskHint = 0; S.taskWrong = false; resetStep(S); }
  function startLevel(S, li) {
    S.li = li; S.ti = 0; S.levelRun = { total: 0, correct: 0, independent: 0, errors: {} };
    resetTask(S);
    S.feedback = { key: `intro.${level(S).part}`, tone: 'info' };
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }
  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) { S.errors[errorCode] = (S.errors[errorCode] || 0) + 1; S.levelRun.errors[errorCode] = (S.levelRun.errors[errorCode] || 0) + 1; S.taskWrong = true; }
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: `${GAME}-${task(S).id}`, stepId, correct, errorCode: correct ? null : errorCode, hintLevel: Math.min(3, S.taskHint), response: String(response).slice(0, 60) } });
  }
  const GAME = 'G06-01-01';
  function fail(S, st, code, extra = {}) {
    const T = task(S); const L = level(S);
    const c = T.codes.includes(code) ? code : pickCode(T, L, extra.pref || PREF[st.src]);
    attempt(S, st.id, false, c, extra.response ?? '');
    // Önce öğrencinin kendi cevabına özgü neden (extra.fb); içerik metni yalnız seçeneğe/tuzağa bağlı hatalarda.
    const own = extra.fb ? null : (extra.generic ? null : content(S).feedback[c]);
    S.feedback = extra.fb ? { ...extra.fb, tone: 'warn', code: c } : own ? { text: own, tone: 'warn', code: c } : { key: `why.${c}`, tone: 'warn', code: c };
    S.flash = { kind: 'warn', code: c, n: S.flash?.n + 1 || 1 };
  }
  function ok(S, st, response, msg) {
    attempt(S, st.id, true, null, response);
    S.feedback = msg || { key: 'fb.stepOk', tone: 'ok' };
    S.flash = { kind: 'ok', n: S.flash?.n + 1 || 1 };
    advanceStep(S);
  }
  function finishTask(S) {
    const run = S.levelRun;
    run.total += 1;
    if (!S.taskWrong) { run.correct += 1; if (S.taskHint === 0) run.independent += 1; }
    S.served += 1;
    S.solved[task(S).id] = !S.taskWrong && S.taskHint === 0 ? 'clean' : 'done';
    emit(S, { type: 'served', payload: null });
    if (S.ti + 1 < level(S).taskIds.length) { S.ti += 1; resetTask(S); return; }
    const lv = level(S);
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent } });
    if (lv.part === 'learn') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    // Ustalık seviyesinde hata varsa onarım önerisi (en sık hata → öğretici seviye).
    const errs = Object.entries(run.errors).sort((a, b) => b[1] - a[1]);
    S.repair = INDEPENDENT.has(lv.phase) && errs.length ? { code: errs[0][0], levelId: ERROR_TO_LEVEL[errs[0][0]] } : null;
    if (S.li + 1 < LEVELS.length) { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); S.feedback = S.repair ? { key: 'fb.levelUpRepair', tone: 'info', vars: { title: LEVELS.find((l) => l.id === S.repair.levelId).title } } : { key: 'fb.levelUp', tone: 'ok' }; }
    else { S.done = true; S.feedback = { key: 'ending.won', tone: 'ok' }; }
  }
  function advanceStep(S) {
    if (S.si + 1 < task(S).steps.length) { S.si += 1; resetStep(S); return; }
    finishTask(S);
  }

  // ------------------------------------------------------------ doğru eylemler (tanık, etiket, test)
  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    const st = step(S); const w = S.w;
    const typeTo = (target, finalId) => {
      const v = w.value;
      if (v === target) good.add(finalId);
      else good.add(target.startsWith(v) ? `key-${target[v.length]}` : 'key-del');
    };
    switch (st.kind) {
      case 'choice': good.add(`pick-${st.options.find((o) => o.correct).id}`); break;
      case 'multi': {
        const want = st.options.filter((o) => o.correct).map((o) => o.id);
        const wrongSel = w.sel.find((id) => !want.includes(id));
        const miss = want.find((id) => !w.sel.includes(id));
        if (wrongSel) good.add(`tog-${wrongSel}`); else if (miss) good.add(`tog-${miss}`); else good.add('check');
        break;
      }
      case 'number': typeTo(st.expect, 'check'); break;
      case 'list': {
        const miss = st.answer.find((v) => !w.list.includes(v));
        const extra = w.list.find((v) => !st.answer.includes(v));
        if (extra !== undefined) good.add(`rm-${extra}`);
        else if (miss !== undefined) typeTo(String(miss), 'add');
        else good.add('check');
        break;
      }
      case 'palet': {
        const target = st.mode === 'one' ? [st.answer[0]] : st.answer;
        const miss = target.find(([a]) => !w.pairs.some(([x, y]) => x === a || y === a));
        if (miss) typeTo(String(miss[0]), 'press'); else good.add('check');
        break;
      }
      case 'sort': good.add(`bin-${st.items[w.idx].bin}`); break;
      case 'match': good.add(`match-${st.answer[w.idx]}`); break;
      case 'order': good.add(`ord-${st.answer[w.ord.length]}`); break;
      case 'chips': {
        const k = w.chips.length;
        const prefixOk = w.chips.every((c, i) => c === st.answer[i]);
        if (!prefixOk) good.add('chip-del'); else if (k < st.answer.length) good.add(`chip-${st.answer[k]}`); else good.add('check');
        break;
      }
      case 'verdict': good.add(`ver-${st.expect}`); break;
      case 'write': good.add('save-note'); break;
      default: break;
    }
    return good;
  }

  const DECISIVE = new Set(['pick', 'tog', 'key', 'check', 'add', 'rm', 'press', 'bin', 'match', 'ord', 'chip', 'ver']);
  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CONTENT: C, divisors, pairs, per, classifyList,
    init(seed, t) {
      const S = { tasks: buildTasks(t), li: 0, ti: 0, si: 0, unlocked: 0, served: 0, errors: {}, completed: {}, solved: {}, notes: {}, done: false, events: [], hintsUsed: 0, repair: null, flash: null };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (!S.done) {
        const st = step(S); const w = S.w;
        const keypad = () => { for (let k = 0; k <= 9; k++) acts.push({ id: `key-${k}`, type: 'key' }); acts.push({ id: 'key-del', type: 'key' }); };
        switch (st.kind) {
          case 'choice': for (const o of st.options) if (!w.off.includes(o.id)) acts.push({ id: `pick-${o.id}`, type: 'pick' }); break;
          case 'multi': for (const o of st.options) acts.push({ id: `tog-${o.id}`, type: 'tog' }); acts.push({ id: 'check', type: 'check' }); break;
          case 'number': keypad(); acts.push({ id: 'check', type: 'check' }); break;
          case 'list': keypad(); acts.push({ id: 'add', type: 'add' }); for (const v of w.list) acts.push({ id: `rm-${v}`, type: 'rm' }); acts.push({ id: 'check', type: 'check' }); break;
          case 'palet': keypad(); acts.push({ id: 'press', type: 'press' }); if (st.mode === 'all') acts.push({ id: 'check', type: 'check' }); break;
          case 'sort': for (const b of st.bins) acts.push({ id: `bin-${b.id}`, type: 'bin' }); break;
          case 'match': st.right.forEach((_, j) => acts.push({ id: `match-${j}`, type: 'match' })); break;
          case 'order': for (const k of st.shown) if (!w.ord.includes(k)) acts.push({ id: `ord-${k}`, type: 'ord' }); break;
          case 'chips': for (const c of st.chips) acts.push({ id: `chip-${c.id}`, type: 'chip' }); acts.push({ id: 'chip-del', type: 'chip' }); acts.push({ id: 'check', type: 'check' }); break;
          case 'verdict': for (const v of ['her_zaman', 'bazen', 'hicbir_zaman']) if (!w.off.includes(v)) acts.push({ id: `ver-${v}`, type: 'ver' }); break;
          case 'write': if (!independent(S)) acts.push({ id: 'example-note', type: 'note' }); acts.push({ id: 'save-note', type: 'note' }); break;
          default: break;
        }
        if (S.taskHint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
        const L = level(S);
        if (L.part === 'learn' && S.ti === 0 && S.si === 0 && LEVELS[S.li + 1]?.part === 'master') acts.push({ id: 'skip', type: 'skip' });
        if (S.repair && S.repair.levelId && LEVELS.findIndex((l) => l.id === S.repair.levelId) <= S.unlocked) acts.push({ id: 'repair', type: 'repair' });
      }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') { S.feedback = { key: 'fb.listen', tone: 'info' }; return; }
      if (S.done) return;
      const st = step(S); const w = S.w; const T = task(S);
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: `${GAME}-${T.id}`, hintLevel: Math.min(3, S.taskHint) } });
        S.feedback = { text: content(S).hints[Math.min(S.taskHint, 3) - 1], tone: 'hint' };
        return;
      }
      if (id === 'skip') { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); S.feedback = { key: 'fb.skip', tone: 'info' }; return; }
      if (id === 'repair') { const li = LEVELS.findIndex((l) => l.id === S.repair.levelId); S.repair = null; startLevel(S, li); return; }
      if (id.startsWith('key-')) { w.value = id === 'key-del' ? w.value.slice(0, -1) : (w.value + id.slice(4)).replace(/^0+(?=\d)/, '').slice(0, 4); return; }
      switch (st.kind) {
        case 'choice': {
          const o = st.options.find((x) => `pick-${x.id}` === id); if (!o) return;
          if (o.correct) return ok(S, st, o.id);
          w.off.push(o.id);
          const code = o.error === 'ROBOT' ? pickCode(T, level(S), PREF.tanilama) : o.error;
          if (st.cevre) {
            const [a, b] = o.id.slice(1).split('x').map(Number);
            return fail(S, st, code, { response: o.id, fb: { key: st.ask === 'min' ? 'fb.fenceLonger' : 'fb.fenceShorter', vars: { a, b, p: per(a, b) } } });
          }
          return fail(S, st, code, { response: o.id });
        }
        case 'multi': {
          if (id.startsWith('tog-')) { const oid = id.slice(4); w.sel = w.sel.includes(oid) ? w.sel.filter((x) => x !== oid) : [...w.sel, oid]; return; }
          if (id !== 'check') return;
          if (!w.sel.length) { S.feedback = { key: 'fb.emptySel', tone: 'info' }; return; }
          const wrong = st.options.find((o) => w.sel.includes(o.id) && !o.correct);
          const miss = st.options.find((o) => !w.sel.includes(o.id) && o.correct);
          const resp = st.options.filter((o) => w.sel.includes(o.id)).map((o) => o.text).join(',');
          if (!wrong && !miss) return ok(S, st, resp);
          const raw = wrong ? wrong.error : st.missErr;
          const code = raw === 'PLAN_OUT' ? pickCode(T, level(S), PREF.planOut) : raw === 'PLAN_CONSTRAINT' ? pickCode(T, level(S), PREF.plan)
            : raw === 'PICK' ? pickCode(T, level(S), PREF.pick) : raw || pickCode(T, level(S), []);
          S.w.missing = !wrong && miss ? true : false;
          return fail(S, st, code, { response: resp });
        }
        case 'number': {
          if (id !== 'check') return;
          if (w.value === '') { S.feedback = { key: 'fb.empty', tone: 'info' }; return; }
          if (w.value === st.expect) return ok(S, st, w.value);
          const trap = st.traps.find((x) => x.value === w.value);
          if (trap) return fail(S, st, trap.error, { response: w.value });
          const v = Number(w.value);
          if (st.palet) {
            const p = st.rows * v;
            const fb = { key: p < st.n ? 'fb.colsShort' : 'fb.colsOver', vars: { r: st.rows, c: v, p, n: st.n, d: Math.abs(st.n - p) } };
            return fail(S, st, pickCode(T, level(S), st.pref), { response: w.value, fb });
          }
          return fail(S, st, pickCode(T, level(S), st.pref), { response: w.value, generic: true });
        }
        case 'list': {
          if (id === 'add') {
            const v = Number(w.value); w.value = '';
            if (!v) { S.feedback = { key: 'fb.empty', tone: 'info' }; return; }
            if (w.list.includes(v)) { S.feedback = { key: 'fb.already', tone: 'info', vars: { v } }; return; }
            w.list = [...w.list, v].sort((a, b) => a - b); w.last = v; return;
          }
          if (id.startsWith('rm-')) { const v = Number(id.slice(3)); w.list = w.list.filter((x) => x !== v); return; }
          if (id !== 'check') return;
          const cls = classifyList(st.n, w.list);
          if (!cls) return ok(S, st, w.list.join(','));
          const viaMap = { E_NOT_FACTOR: st.errMap.extra, E_MISSING_PAIR: st.errMap.missing, E_STOP_EARLY: st.errMap.missing, E_ONE_SELF: st.errMap.one_self, E_DOUBLE_ROOT: st.errMap.double };
          return fail(S, st, T.codes.includes(cls) ? cls : (viaMap[cls] || cls), { response: w.list.join(','), pref: [cls, viaMap[cls], 'E_MISSING_PAIR'] });
        }
        case 'palet': {
          if (id === 'press') {
            const r = Number(w.value); w.value = '';
            if (!r || r > st.n) { S.feedback = { key: 'fb.rowsRange', tone: 'info', vars: { n: st.n } }; return; }
            const q = Math.floor(st.n / r); const rem = st.n % r;
            w.last = { rows: r, cols: q, rem };
            if (rem) { S.feedback = { key: 'fb.remainder', tone: 'info', vars: { r, q, rem, n: st.n } }; return; }
            const key = [Math.min(r, q), Math.max(r, q)];
            if (w.pairs.some(([a, b]) => a === key[0] && b === key[1])) {
              if (T.codes.includes(st.errMap.rotated) || T.codes.includes('E_ROW_COL')) return fail(S, st, st.errMap.rotated || 'E_ROW_COL', { response: `${r}x${q}`, fb: { key: 'fb.rotatedErr', vars: { r, q } } });
              S.feedback = { key: 'fb.rotated', tone: 'info', vars: { r, q } }; return;
            }
            w.pairs = [...w.pairs, key].sort((a, b) => a[0] - b[0]);
            if (st.mode === 'one') return ok(S, st, `${r}x${q}`, { key: 'fb.pressOk', tone: 'ok', vars: { r, q, n: st.n } });
            S.feedback = { key: 'fb.pressOk', tone: 'ok', vars: { r, q, n: st.n } }; S.flash = { kind: 'ok', n: S.flash?.n + 1 || 1 };
            return;
          }
          if (id !== 'check') return;
          const flatL = [...new Set(w.pairs.flat())];
          const cls = classifyList(st.n, flatL);
          if (!cls) return ok(S, st, w.pairs.map((p) => p.join('x')).join(','));
          return fail(S, st, cls, { response: w.pairs.map((p) => p.join('x')).join(','), pref: [cls, st.errMap.missing, 'E_MISSING_PAIR', 'E_STOP_EARLY'] });
        }
        case 'sort': {
          const bin = id.slice(4); const it = st.items[w.idx];
          if (bin === it.bin) { w.idx += 1; if (w.idx >= st.items.length) return ok(S, st, 'sorted'); S.feedback = { key: 'fb.sortOk', tone: 'ok' }; return; }
          return fail(S, st, null, { response: `${it.text}:${bin}`, pref: PREF.siniflama });
        }
        case 'match': {
          const j = Number(id.slice(6));
          if (st.answer[w.idx] === j) { w.idx += 1; if (w.idx >= st.left.length) return ok(S, st, 'matched'); S.feedback = { key: 'fb.matchOk', tone: 'ok' }; return; }
          return fail(S, st, null, { response: `${w.idx}:${j}`, pref: PREF.eslestirme });
        }
        case 'order': {
          const k = Number(id.slice(4));
          if (st.answer[w.ord.length] === k) { w.ord = [...w.ord, k]; if (w.ord.length >= st.items.length) return ok(S, st, 'ordered'); return; }
          return fail(S, st, null, { response: String(k), pref: PREF.siralama });
        }
        case 'chips': {
          if (id === 'chip-del') { w.chips = w.chips.slice(0, -1); return; }
          if (id.startsWith('chip-')) { if (w.chips.length < 12) w.chips = [...w.chips, id.slice(5)]; return; }
          if (id !== 'check') return;
          if (w.chips.join('|') === st.answer.join('|')) return ok(S, st, w.chips.join(' '));
          const decoy = st.chips.find((c) => c.decoy && w.chips.includes(c.id));
          return fail(S, st, decoy ? decoy.error : null, { response: w.chips.join(' '), pref: PREF.onerme });
        }
        case 'verdict': {
          const v = id.slice(4);
          if (v === st.expect) return ok(S, st, v);
          w.off.push(v);
          const pref = st.expect === 'bazen' && v === 'her_zaman' ? ['E_ONE_EXAMPLE', 'E_SOMETIMES', 'E_BIGGER_MORE'] : PREF.varsayim;
          return fail(S, st, null, { response: v, pref });
        }
        case 'write': {
          // Yazı yalnız cihazda kalır (main.js yerel alan); kurallar metni görmez, köprüye gönderilmez.
          if (id === 'example-note') { w.example = true; S.feedback = { key: 'fb.example', tone: 'info', vars: { text: st.example } }; return; }
          if (id === 'save-note') { S.feedback = { key: 'fb.noteSaved', tone: 'ok' }; advanceStep(S); return; }
          return;
        }
        default: return;
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return level(S).id; },
    progress(S) {
      const total = LEVELS.reduce((n, l) => n + l.taskIds.length, 0);
      const part = S.done ? 0 : Math.min(0.99, S.si / Math.max(1, task(S).steps.length));
      return Math.min(1, (S.served + part) / total);
    },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!DECISIVE.has(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    solve(S0, limit = 20000) {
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
    jumpTo(S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.done = false; startLevel(S, li); return true;
    },
    level, task, step, content, independent, maxHint,
  };
  window.GAME_RULES = RULES;
})();
