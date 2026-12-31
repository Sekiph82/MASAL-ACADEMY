// Baş Editör (G06-03-17) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
// Her iş ya “dizgi yerleri” (slots: seçenekli yerler) ya da “dizme” (seq: parçaları sırayla) sorusudur.
(() => {
  const C = window.BE_CONTENT;
  const GAME = 'G06-03-17';
  const PHASE = (n) => (n <= 4 ? 'guided' : n <= 16 ? 'partial' : n <= 19 ? 'independent' : 'transfer');
  const LEVELS = C.LEVELS.map((l) => ({ id: l.id, n: l.n, phase: PHASE(l.n), title: l.title }));
  const ERROR_TO_LEVEL = {};
  for (const l of C.LEVELS) for (const it of l.items) for (const s of it.slots || [{ c: l.code }]) if (!ERROR_TO_LEVEL[s.c]) ERROR_TO_LEVEL[s.c] = l.id;
  const CODES = Object.keys(ERROR_TO_LEVEL);
  const VERSION = 2;

  // Üreteç durumda tutulur: sonradan eklenen tekrarlar da kayıtla aynı kalır.
  const rnd = (S) => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
  const int = (S, n) => Math.floor(rnd(S) * n);
  const shuffle = (S, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = int(S, i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  const level = (S) => C.LEVELS[S.li];
  const item = (S) => level(S).items.find((it) => it.k === S.queue[S.i].k);
  const byKey = (li, k) => C.LEVELS[li].items.find((it) => it.k === k);
  /** Basılacak yazı. Seçilmemiş yer “…” görünür. */
  function textOf(it, val) {
    if (it.seq) return val.map((i) => it.seq.keys[i]).join(it.seq.words ? ' ' : '');
    return it.line.map((p) => (typeof p === 'number' ? (val[p] < 0 ? '…' : it.slots[p].o[val[p]]) : p)).join('');
  }
  const text = (S) => textOf(item(S), S.val);
  const answer = (it) => (it.seq ? it.seq.ans : textOf(it, it.slots.map((s) => s.a)));
  const wrongSlots = (it, val) => (it.seq ? [] : it.slots.map((_, i) => i).filter((i) => val[i] !== it.slots[i].a));
  const ready = (S) => (item(S).seq ? S.val.length > 0 : !S.val.includes(-1));
  const emit = (S, type, payload) => S.events.push({ type, payload });
  const taskId = (S) => `${level(S).id}-${S.queue[S.i].k}`;

  /** İşin açılış dizilişi. Doğru baskı açılıştan anlaşılmasın diye karışık, boş ya da bazen zaten doğru gelir. */
  function startOf(S, l, it, wrong) {
    if (it.seq) return [];
    if (l.start === 'unset') return it.slots.map(() => -1);
    const val = it.slots.map((s) => s.a);
    const flip = (i) => { val[i] = 1 - val[i]; };
    if (l.view === 'tray') { if (wrong) flip(it.daAt - 1); return val; }
    if (l.start === 'one') { flip(int(S, val.length)); return val; }
    if (l.start === 'some') { for (const i of shuffle(S, val.map((_, i) => i)).slice(0, wrong)) flip(i); return val; }
    if (!wrong) return val;
    val.forEach((_, i) => { if (rnd(S) < 0.5) flip(i); });
    if (it.slots.every((s, i) => val[i] === s.a)) flip(int(S, val.length));
    return val;
  }
  /** Düzen: yazıda her tuşun sırası da karışır (görünüm için); doğru seçenek hep aynı yerde durmaz. */
  const entry = (S, l, it, wrong, guided) => ({ k: it.k, guided, start: startOf(S, l, it, wrong), order: shuffle(S, (it.seq ? it.seq.keys : [0, 1, 2, 3, 4, 5]).map((_, i) => i)) });

  function plan(S) {
    const l = level(S), groups = l.n === 1 ? [1, 2, 3] : [1, 2];
    const of = (g) => l.items.filter((it) => it.g === g);
    const pick = (g) => { const a = of(g); return a[int(S, a.length)]; };
    const wrongs = l.start === 'some' ? shuffle(S, [1, 2, 0]) : shuffle(S, [1, 1, 0]);
    const first = entry(S, l, pick(0), l.start === 'some' ? 1 : 1, true);
    const rest = shuffle(S, groups.filter((g) => of(g).length).map(pick));
    return [first, ...rest.map((it, i) => entry(S, l, it, wrongs[i % 3], false))];
  }
  /** Yardımsız çözülene kadar gelen yeni örnek: en az görülmüş iş, az önceki değil. */
  function extra(S) {
    const l = level(S), seen = (k) => S.queue.filter((e) => e.k === k).length;
    const pool = l.items.filter((it) => it.k !== S.queue[S.i].k);
    const min = Math.min(...pool.map((it) => seen(it.k)));
    const least = pool.filter((it) => seen(it.k) === min);
    const wrong = l.start === 'some' ? int(S, 3) : rnd(S) < 0.67 ? 1 : 0;
    return entry(S, l, least[int(S, least.length)], wrong, false);
  }

  function open(S) {
    Object.assign(S, { stage: 'work', val: S.queue[S.i].start.slice(), hint: 0, wrong: 0, fb: { key: S.queue[S.i].guided ? 'fb.guided' : 'fb.work', tone: 'info' } });
  }
  function openLevel(S) {
    Object.assign(S, { i: 0, queue: [], streak: 0, rows: [], count: { total: 0, correct: 0, independent: 0 } });
    S.queue = plan(S);
    open(S);
    emit(S, 'level_started', { levelId: level(S).id, phase: LEVELS[S.li].phase });
  }

  function codeOf(l, it, val) {
    if (it.seq) return l.code;
    const w = wrongSlots(it, val);
    if (l.view === 'tray' && w.length > 1) return 'E_SINIR';
    return it.slots[w[0]].c;
  }
  function submit(S) {
    const l = level(S), it = item(S), q = S.queue[S.i], out = text(S);
    const right = out === answer(it);
    const code = right ? null : codeOf(l, it, S.val);
    emit(S, 'attempt', { levelId: l.id, taskId: taskId(S), stepId: 'press', correct: right, errorCode: code, hintLevel: q.guided ? 1 : Math.min(3, S.hint), response: out.slice(0, 40) });
    if (!right) {
      S.wrong += 1; S.streak = 0; S.errors[code] = (S.errors[code] || 0) + 1;
      Object.assign(S, { stage: 'misprint', fb: { key: `fb.${code}`, tone: 'warn' } });
      return;
    }
    const clean = !q.guided && S.hint === 0 && S.wrong === 0;
    for (const t of [S.total, S.count]) { t.total += 1; if (S.wrong === 0) t.correct += 1; if (clean) t.independent += 1; }
    S.streak = clean ? S.streak + 1 : 0;
    S.rows.push({ k: q.k, text: out });
    Object.assign(S, { stage: 'printed', fb: { key: 'fb.ok', tone: 'ok' } });
    if (q.guided && S.li === 0) emit(S, 'tutorial_completed', { levelId: l.id });
    if (S.i < S.queue.length - 1) return;
    // Sayfa, son işler yardımsız ve ilk baskıda doğru çıkınca kapanır.
    if (S.streak >= l.need) emit(S, 'level_completed', { levelId: l.id, phase: LEVELS[S.li].phase, tasksTotal: S.count.total, tasksCorrect: S.count.correct, tasksIndependentCorrect: S.count.independent });
    else S.queue.push(extra(S));
  }

  function init(seed) {
    const S = { v: VERSION, seed, r2: (seed >>> 0) || 1, li: 0, pages: [], errors: {}, total: { total: 0, correct: 0, independent: 0 }, events: [] };
    openLevel(S);
    return S;
  }
  /** Kayıt: sürüm ve içerik uyuyorsa aynen; uymuyorsa null (baştan başlanır). */
  function migrate(old) {
    if (!old || old.v !== VERSION || !Array.isArray(old.queue) || !Array.isArray(old.val) || !Array.isArray(old.pages) || !old.total || !old.queue[old.i] || !C.LEVELS[old.li]) return null;
    if (old.queue.some((e) => !byKey(old.li, e.k)) || old.pages.some((p, li) => !C.LEVELS[li] || p.rows.some((r) => !byKey(li, r.k)))) return null;
    return { ...JSON.parse(JSON.stringify(old)), events: [] };
  }

  /** Dizmede sıradaki doğru adım. */
  function nextKey(it, val) {
    const now = textOf(it, val), { keys, ans, words } = it.seq;
    if (now === ans) return 'go';
    if (words) {
      const want = ans.split(' ');
      if (val.some((i, n) => keys[i] !== want[n])) return 'back';
      return `add-${keys.indexOf(want[val.length])}`;
    }
    if (!ans.startsWith(now)) return 'back';
    const rest = ans.slice(now.length);
    const i = keys.map((_, k) => k).filter((k) => rest.startsWith(keys[k])).sort((a, b) => keys[b].length - keys[a].length)[0];
    return i === undefined ? 'back' : `add-${i}`;
  }
  function goodActions(S) {
    const one = { misprint: 'fix', printed: 'next', page: 'turn' }[S.stage];
    if (one) return new Set([one]);
    if (S.stage !== 'work') return new Set();
    const it = item(S);
    if (it.seq) return new Set([nextKey(it, S.val)]);
    const w = wrongSlots(it, S.val);
    return new Set(w.length ? w.map((i) => `s-${i}-${it.slots[i].a}`) : ['go']);
  }

  const RULES = {
    LEVELS, CODES, ERROR_TO_LEVEL, VERSION, level, item, byKey, text, textOf, answer, ready, init, migrate, goodActions,
    actions(S) {
      const a = [];
      if (S.stage === 'work') {
        const it = item(S);
        if (it.seq) {
          if (S.val.length < it.seq.ans.split(it.seq.words ? ' ' : '').length + 2) it.seq.keys.forEach((k, i) => { if (!it.seq.words || !S.val.includes(i)) a.push({ id: `add-${i}`, type: 'add' }); });
          if (S.val.length) a.push({ id: 'back', type: 'back' });
        } else it.slots.forEach((s, i) => s.o.forEach((_, o) => { if (S.val[i] !== o) a.push({ id: `s-${i}-${o}`, type: 'set' }); }));
        if (ready(S)) a.push({ id: 'go', type: 'go' });
        // İkinci ipucu cevabı açar; ancak bir yanlış baskıdan sonra gelir.
        if (!S.queue[S.i].guided && S.hint < (S.wrong ? 2 : 1)) a.push({ id: 'hint', type: 'hint' });
      } else if (S.stage === 'misprint') a.push({ id: 'fix', type: 'fix' });
      else if (S.stage === 'printed') a.push({ id: 'next', type: 'next' });
      else if (S.stage === 'page') a.push({ id: 'turn', type: 'turn' });
      a.push({ id: 'look', idle: true });
      return a;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (!RULES.actions(S).some((x) => x.id === id) || id === 'look') return;
      if (id === 'go') return submit(S);
      if (id === 'fix') { S.stage = 'work'; S.fb = { key: 'fb.again', tone: 'info' }; return; }
      if (id === 'next') {
        if (S.i < S.queue.length - 1) { S.i += 1; open(S); return; }
        S.pages.push({ rows: S.rows });
        Object.assign(S, { stage: 'page', fb: { key: 'fb.page', tone: 'ok' } });
        return;
      }
      if (id === 'turn') {
        if (S.li >= C.LEVELS.length - 1) { Object.assign(S, { stage: 'done', fb: { key: 'fb.page', tone: 'ok' } }); return; }
        S.li += 1; openLevel(S); return;
      }
      if (id === 'hint') {
        S.hint += 1;
        emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint });
        S.fb = { key: `hint.${S.hint}`, tone: 'hint' };
        return;
      }
      if (id === 'back') S.val.pop();
      else if (id.startsWith('add-')) S.val.push(Number(id.slice(4)));
      else { const [, slot, opt] = id.split('-').map(Number); S.val[slot] = opt; }
      S.fb = { key: S.queue[S.i].guided ? 'fb.guided' : 'fb.set', tone: 'info' };
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase(S) { return S.stage === 'done' ? 'done' : S.stage !== 'page' && S.queue[S.i].guided ? 'guided' : LEVELS[S.li].phase; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, (S.li + (S.stage === 'page' ? 1 : S.i / S.queue.length)) / C.LEVELS.length); },
    tags(S, a) {
      if (a.id === 'look') return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    solve(S0, limit = 4000) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (S.stage !== 'done' && out.length < limit) { const a = [...goodActions(S)][0]; if (!a) break; RULES.apply(S, { id: a }); out.push(a); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
})();
