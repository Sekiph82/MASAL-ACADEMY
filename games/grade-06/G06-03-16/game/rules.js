// Kelime Fabrikası (G06-03-16) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
(() => {
  const C = window.KF_CONTENT;
  const GAME = 'G06-03-16';
  const lid = (i) => `${GAME}-L${String(i + 1).padStart(2, '0')}`;
  const phaseOf = (t) => (t.shift === 1 ? 'guided' : t.shift === 5 ? 'transfer' : 'independent');
  const LEVELS = C.TASKS.map((t, i) => ({ id: lid(i), n: i + 1, phase: phaseOf(t), title: t.title, task: t.id, shift: t.shift }));
  // Her hata kodu ilk öğretildiği seviyeye döner.
  const CODE_TASK = {
    E_KOK_PARCALANDI: 'kes', E_EK_PARCALANDI: 'kes', E_ANLAM: 'kur', E_UYUM: 'kur', E_BOLUNMEZ: 'butun', E_EK_VAR: 'butun',
    E_YAPIM_CEKIM: 'aile', E_SIRA: 'sira', E_AKRABA: 'yabanci', E_UNLU_NITELIK: 'unlu', E_UNSUZ_NITELIK: 'unsuz', E_PEKISTIRME: 'pekistir',
    E_KAYNASTIRMA: 'kaynas', E_YUMUSAMA: 'yumusa', E_UNLU_DUSMESI: 'dusme', E_BENZESME: 'benzes',
  };
  const CODES = Object.keys(CODE_TASK);
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, lid(C.TASKS.findIndex((t) => t.id === CODE_TASK[c]))]));

  const shuffle = (t, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  // Sonradan eklenen tekrarların kasa sırası: üreteç durumda tutulur, kayıtla birlikte aynı kalır.
  const ownRand = (S) => ({ rand: () => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; } });
  const item = (S) => C.ITEMS[S.queue[S.i].key];
  const task = (S) => C.TASKS[S.queue[S.i].t];
  const letters = (S) => Array.from(item(S).word);
  const chars = (s) => Array.from(s);

  /** Ekrandaki kasalar (yoksa null). */
  function crateList(it, step) {
    if (it.kind === 'crates') return it.crates;
    if (it.kind === 'repair') return step ? it.crates : null;
    if (it.kind === 'letter') return step ? it.crates.map((s) => ({ s, ok: s === it.to })) : null;
    return null;
  }
  const modeOf = (it) => (it.kind === 'crates' ? it.mode : 'one');
  const cratesAt = (S) => crateList(item(S), S.step);
  const entry = (r, key, t, guided) => {
    const it = C.ITEMS[key], n = (it.crates || []).length;
    return { key, t, guided, order: n ? shuffle(r, Array.from({ length: n }, (_, i) => i)) : null };
  };
  /** Kasaların kurduğu kelime: yuvadaki harfler + inen kasalar. */
  function made(it, list, picks) {
    const parts = picks.map((i) => list[i].s);
    return `${it.head || ''}${it.head ? parts.join('') : ''}${it.row || (it.kind === 'repair' ? it.root : '')}${it.head ? '' : parts.join('')}${it.tail || ''}`;
  }

  function emit(S, type, payload) { S.events.push({ type, payload }); }
  function openItem(S) {
    const q = S.queue[S.i], it = item(S);
    Object.assign(S, { stage: 'work', step: 0, cuts: [], ropes: [true, true], sel: [], done_: [], picked: null, hint: 0, wrong: 0, bad: null, dim: null });
    S.order = q.order;
    S.fb = { key: q.guided ? 'fb.guided' : `fb.${it.kind === 'crates' ? it.mode : it.kind === 'word' ? 'work' : it.kind}`, tone: 'info' };
  }
  function openTask(S) { S.run = { total: 0, correct: 0, independent: 0, extra: false }; emit(S, 'level_started', { levelId: LEVELS[S.queue[S.i].t].id, phase: LEVELS[S.queue[S.i].t].phase }); }

  function record(S, stepId, correct, code, response) {
    if (!correct) { S.wrong += 1; S.errors[code] = (S.errors[code] || 0) + 1; }
    const q = S.queue[S.i], L = LEVELS[q.t];
    emit(S, 'attempt', { levelId: L.id, taskId: `${L.id}-${q.key}`, stepId, correct, errorCode: correct ? null : code, hintLevel: q.guided ? 1 : Math.min(3, S.hint), response: String(response).slice(0, 40) });
  }
  function solved(S) {
    const q = S.queue[S.i], it = item(S), L = LEVELS[q.t];
    const clean = !q.guided && S.hint === 0 && S.wrong === 0;
    S.stage = 'solved';
    S.run.total += 1; if (S.wrong === 0) { S.run.correct += 1; if (clean) S.run.independent += 1; }
    S.served += 1; S.total.total += 1; if (clean) S.total.independent += 1;
    for (const w of it.made.split(', ')) if (!S.made.includes(w)) S.made.push(w);
    emit(S, 'served', null);
    S.fb = { key: 'fb.solved', tone: 'ok' };
    const next = S.queue[S.i + 1];
    if (next && next.t === q.t) return;
    // İş içinde bir yanlış olduysa, sonuncu doğru olsa bile hata sonrası bir yeni örnek daha gelir (yeniden ölçüm).
    const recheck = S.run.total > S.run.correct && !S.run.extra;
    if (clean && !recheck) {
      S.mastered[q.t] = true;
      emit(S, 'level_completed', { levelId: L.id, phase: L.phase, tasksTotal: S.run.total, tasksCorrect: S.run.correct, tasksIndependentCorrect: S.run.independent });
      if (q.t === 0) emit(S, 'tutorial_completed', { levelId: L.id });
      return;
    }
    S.run.extra = true;
    // İşin son örneği yardımsız ve hatasız değilse aynı işin başka örneği hemen arkasına eklenir.
    const task_ = C.TASKS[q.t];
    const used = S.queue.filter((e) => e.t === q.t).map((e) => e.key);
    let pick = task_.pool.find((k) => !used.includes(k));
    if (!pick) pick = task_.pool[(task_.pool.indexOf(q.key) + 1) % task_.pool.length];
    S.queue.splice(S.i + 1, 0, entry(ownRand(S), pick, q.t, false));
  }
  function finish(S) {
    S.done = true; S.stage = 'done';
    S.fb = { key: 'ending.won', tone: 'ok' };
  }
  function advance(S) {
    const q = S.queue[S.i], next = S.queue[S.i + 1];
    if (S.stage === 'shift') { S.made = []; S.i += 1; openItem(S); openTask(S); return; }
    if (!next) return finish(S);
    if (next.t !== q.t && C.TASKS[next.t].shift !== C.TASKS[q.t].shift) { S.stage = 'shift'; S.fb = { key: 'shift.end', tone: 'ok' }; return; }
    S.i += 1; openItem(S);
    if (next.t !== q.t) openTask(S);
  }

  /** Doğru yoldaki eylemler (tags, doğrulama tanığı, testler). */
  function goodActions(S) {
    const g = new Set();
    if (S.done) return g;
    if (S.stage !== 'work') { g.add('next'); return g; }
    const it = item(S), list = cratesAt(S);
    if (it.kind === 'letter' && !S.step) { g.add(it.change < 0 ? 'keep' : `pick-${it.change}`); return g; }
    if (list) {
      const slot = (i) => S.order.indexOf(i);
      const mode = modeOf(it);
      if (mode === 'set') {
        const wrong = S.sel.filter((i) => !list[i].ok);
        const missing = list.map((_, i) => i).filter((i) => list[i].ok && !S.sel.includes(i));
        if (wrong.length) wrong.forEach((i) => g.add(`hang-${slot(i)}`));
        else if (missing.length) missing.forEach((i) => g.add(`drop-${slot(i)}`));
        else g.add('send');
        return g;
      }
      const want = list.map((c, i) => ({ c, i })).filter(({ c }) => c.ok && (mode !== 'seq' || c.n === S.done_.length));
      if (want.length) g.add(`drop-${slot(want[0].i)}`);
      return g;
    }
    if (it.cuts.length && !(S.ropes[0] && S.ropes[1])) { g.add('retie'); return g; }
    if (it.cuts.length) { for (const k of it.cuts) if (!S.cuts.includes(k)) g.add(`cut-${k}`); return g; }
    if (S.ropes[0]) g.add('rope-L'); if (S.ropes[1]) g.add('rope-R');
    return g;
  }

  const VOWEL = (c) => C.VOWELS.includes(c);
  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CODES, item, task, letters, cratesAt, modeOf,
    /** Denetim araçları için: verilen işin ilk siparişine geçer. */
    jumpTo(S, li) {
      const at = S.queue.findIndex((e) => e.t === li);
      if (at < 0) return false;
      S.i = at; S.done = false; S.made = []; openItem(S); openTask(S);
      return true;
    },
    init(seed, t) {
      const S = { i: 0, queue: [], served: 0, errors: {}, mastered: {}, done: false, events: [], hintsUsed: 0, made: [], total: { total: 0, independent: 0 }, run: null, r2: (seed >>> 0) || 1 };
      C.TASKS.forEach((tk, ti) => {
        S.queue.push(entry(t, tk.first, ti, true));
        let picks = tk.planned.map((list) => list[Math.floor(t.rand() * list.length)]);
        if (picks.length > 1) picks = shuffle(t, picks);
        for (const k of picks) S.queue.push(entry(t, k, ti, false));
      });
      openItem(S); openTask(S);
      return S;
    },
    actions(S) {
      const a = [];
      if (!S.done) {
        if (S.stage !== 'work') a.push({ id: 'next', type: 'next' });
        else {
          const it = item(S), list = cratesAt(S);
          if (list) {
            for (let slot = 0; slot < list.length; slot++) {
              const i = S.order[slot];
              if (S.dim === i || S.done_.includes(i)) continue;
              if (S.sel.includes(i)) a.push({ id: `hang-${slot}`, type: 'hang' }); else a.push({ id: `drop-${slot}`, type: 'drop' });
            }
            if (modeOf(it) === 'set' && S.sel.length) a.push({ id: 'send', type: 'send' });
          } else if (it.kind === 'letter') {
            chars(it.root).forEach((_, i) => a.push({ id: `pick-${i}`, type: 'pick' }));
            a.push({ id: 'keep', type: 'keep' });
          } else {
            const n = letters(S).length;
            // Tek ip kesikken kelime sallanır; bağ kesmek için önce ip bağlanır.
            if (S.ropes[0] && S.ropes[1]) for (let k = 1; k < n; k++) if (!S.cuts.includes(k)) a.push({ id: `cut-${k}`, type: 'cut' });
            if (it.kind === 'word') {
              if (S.ropes[0]) a.push({ id: 'rope-L', type: 'rope' });
              if (S.ropes[1]) a.push({ id: 'rope-R', type: 'rope' });
              if (!S.ropes[0] || !S.ropes[1]) a.push({ id: 'retie', type: 'retie' });
            }
          }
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
      if (id === 'next') { if (S.stage !== 'work') advance(S); return; }
      if (S.stage !== 'work') return;
      const it = item(S), list = cratesAt(S), [verb, raw] = id.split('-'), num = Number(raw);
      if (id === 'hint') {
        if (S.hint >= (S.queue[S.i].guided ? 0 : 2)) return;
        S.hint += 1; S.hintsUsed += 1;
        const L = LEVELS[S.queue[S.i].t];
        emit(S, 'hint_used', { levelId: L.id, taskId: `${L.id}-${S.queue[S.i].key}`, hintLevel: S.hint });
        if (S.hint === 1) S.fb = { key: 'hint.clue', tone: 'hint', vars: { say: task(S).clue } };
        else if (list && modeOf(it) === 'set') S.fb = { key: 'hint.count', tone: 'hint', vars: { n: list.filter((c) => c.ok).length } };
        else if (list) {
          const wrong = list.map((c, i) => i).filter((i) => !list[i].ok && !S.done_.includes(i));
          S.dim = wrong.length ? wrong[Math.floor(ownRand(S).rand() * wrong.length)] : null;
          S.fb = { key: 'hint.dim', tone: 'hint' };
        } else if (it.kind === 'letter') S.fb = { key: it.code === 'E_UNLU_DUSMESI' ? 'hint.fall' : 'hint.soft', tone: 'hint' };
        else S.fb = { key: 'hint.glow', tone: 'hint' };
        return;
      }
      if (id === 'retie') { if (it.kind !== 'word' || (S.ropes[0] && S.ropes[1])) return; S.ropes = [true, true]; S.fb = { key: 'fb.retied', tone: 'info' }; return; }
      if (verb === 'rope') {
        if (list || it.kind !== 'word') return;
        const side = raw === 'L' ? 0 : 1;
        if (!S.ropes[side]) return;
        S.ropes[side] = false;
        if (S.ropes[0] || S.ropes[1]) { S.fb = { key: 'fb.oneRope', tone: 'info' }; return; }
        if (!it.cuts.length) { record(S, 'drop', true, null, it.word); solved(S); return; }
        record(S, 'drop', false, 'E_EK_VAR', it.word);
        S.ropes = [true, true]; S.cuts = []; S.bad = { drop: true, n: S.wrong };
        S.fb = { key: 'fb.ekVar', tone: 'warn' };
        return;
      }
      if (verb === 'cut') {
        if (list || !S.ropes[0] || !S.ropes[1] || it.kind === 'letter' || it.kind === 'crates') return;
        const w = chars(it.word);
        if (S.cuts.includes(num) || !(num >= 1 && num < w.length)) return;
        const left = w.slice(0, num).join(''), right = w.slice(num).join('');
        if (it.cuts.includes(num)) {
          S.cuts.push(num); record(S, 'cut', true, null, `${left}|${right}`);
          if (it.cuts.every((c) => S.cuts.includes(c))) {
            if (it.kind === 'repair') { S.step = 1; S.fb = { key: 'fb.repair2', tone: 'ok', vars: { say: it.say } }; return; }
            return solved(S);
          }
          S.fb = { key: 'fb.more', tone: 'ok' }; return;
        }
        const code = it.wrong || (!it.cuts.length ? 'E_BOLUNMEZ' : num < it.cuts[0] ? 'E_KOK_PARCALANDI' : 'E_EK_PARCALANDI');
        record(S, 'cut', false, code, `${left}|${right}`);
        S.bad = { cut: num, n: S.wrong };
        const trap = it.traps[num];
        S.fb = trap ? { key: 'fb.trap', tone: 'warn', vars: { say: trap.say }, pic: trap.pic }
          : { key: `fb.${code}`, tone: 'warn', vars: { left, right } };
        return;
      }
      if (verb === 'pick' || id === 'keep') {
        if (it.kind !== 'letter' || S.step) return;
        const w = chars(it.root);
        const right = id === 'keep' ? it.change < 0 : it.change === num;
        record(S, 'letter', right, it.code, id === 'keep' ? 'keep' : w[num]);
        if (!right) {
          S.bad = { pick: id === 'keep' ? -1 : num, n: S.wrong };
          const key = id === 'keep' ? 'fb.notKeep' : it.change < 0 ? 'fb.noChange' : !VOWEL(w[num]) && it.code === 'E_UNLU_DUSMESI' ? 'fb.notVowel' : it.code === 'E_UNLU_DUSMESI' ? 'fb.otherVowel' : 'fb.otherLetter';
          S.fb = { key, tone: 'warn', vars: { ch: id === 'keep' ? '' : w[num], made: it.made } };
          return;
        }
        S.picked = id === 'keep' ? null : num;
        if (it.change >= 0 && it.to) { S.step = 1; S.fb = { key: 'fb.newLetter', tone: 'ok', vars: { ch: w[num] } }; return; }
        return solved(S);
      }
      if (verb === 'hang') {
        const i = S.order?.[num];
        if (!S.sel.includes(i)) return;
        S.sel = S.sel.filter((x) => x !== i); S.fb = { key: 'fb.hung', tone: 'info' }; return;
      }
      if (id === 'send') {
        if (!list || modeOf(it) !== 'set' || !S.sel.length) return;
        const bad = S.sel.find((i) => !list[i].ok);
        const missing = list.map((_, i) => i).filter((i) => list[i].ok && !S.sel.includes(i));
        const resp = S.sel.map((i) => list[i].s).join(',');
        if (bad === undefined && !missing.length) { record(S, 'send', true, null, resp); return solved(S); }
        const code = bad !== undefined ? list[bad].err : it.crates.find((c) => !c.ok).err;
        record(S, 'send', false, code, resp);
        S.sel = []; S.bad = { send: true, n: S.wrong };
        S.fb = bad !== undefined ? { key: 'fb.setWrong', tone: 'warn', vars: { say: list[bad].say } } : { key: 'fb.setMissing', tone: 'warn' };
        return;
      }
      if (verb === 'drop') {
        if (!list) return;
        const i = S.order[num], c = list[i];
        if (!c || S.dim === i || S.sel.includes(i) || S.done_.includes(i)) return;
        const mode = modeOf(it);
        if (mode === 'set') { S.sel.push(i); S.fb = { key: 'fb.basket', tone: 'info', vars: { s: c.s } }; return; }
        const word = made(it, list, [...S.done_, i]);
        const right = c.ok && (mode !== 'seq' || c.n === S.done_.length);
        if (right) {
          record(S, 'drop', true, null, word); S.done_.push(i);
          if (mode === 'seq' && S.done_.length < list.filter((x) => x.ok).length) { S.fb = { key: 'fb.next', tone: 'ok' }; return; }
          return solved(S);
        }
        const code = c.ok ? 'E_SIRA' : c.err || (it.kind === 'letter' ? it.code : 'E_ANLAM');
        record(S, 'drop', false, code, word);
        S.bad = { slot: num, n: S.wrong };
        S.fb = c.ok ? { key: 'fb.order', tone: 'warn', vars: { made: c.s } }
          : it.kind === 'letter' ? { key: 'fb.wrongLetter', tone: 'warn', vars: { made: c.s } }
            : { key: 'fb.wrongCrate', tone: 'warn', vars: { say: c.say } };
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return S.done ? 'done' : `shift-${task(S).shift}`; },
    progress(S) { return S.done ? 1 : Math.min(0.99, S.served / Math.max(S.queue.length, 1)); },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!['cut', 'rope', 'drop', 'hang', 'pick', 'keep', 'send'].includes(kind)) return [];
      return [`K${task(S).shift}:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    solve(S0, limit = 2000) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (!S.done && out.length < limit) { const g = goodActions(S); const a = RULES.actions(S).find((x) => g.has(x.id)); if (!a) break; RULES.apply(S, a); out.push(a.id); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
})();
