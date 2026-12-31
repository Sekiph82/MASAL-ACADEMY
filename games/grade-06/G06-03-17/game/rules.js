// Baş Editör (G06-03-17) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
(() => {
  const C = window.BE_CONTENT;
  const GAME = 'G06-03-17';
  const L1 = `${GAME}-L01`;
  const LEVELS = [{ id: L1, n: 1, phase: 'guided', title: 'Fotoğraf altyazısı: -da mı, da mı?' }];
  const CODES = ['E_DA_AYRI', 'E_DA_BITISIK', 'E_SINIR'];
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, L1]));
  const VERSION = 1;

  // Üreteç durumda tutulur: sonradan eklenen tekrarlar da kayıtla aynı kalır.
  const rnd = (S) => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (S, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  const item = (S) => C.ITEMS[S.queue[S.i].key];
  const target = (S) => C.split(item(S).good);
  const text = (S) => C.join(target(S).letters, S.spaces);
  const diff = (S) => {
    const want = target(S).spaces, out = [];
    for (let k = 1; k < target(S).letters.length; k++) if (want.includes(k) !== S.spaces.includes(k)) out.push(k);
    return out;
  };
  const emit = (S, type, payload) => S.events.push({ type, payload });

  function open(S) {
    const q = S.queue[S.i], it = item(S), t = target(S);
    let spaces = t.spaces.slice();
    // Kurşun harf kalıbı bitişik de ayrı da gelebilir; gelişi doğru yazımı ele vermez.
    if (q.wrongStart) spaces = spaces.includes(it.daAt) ? spaces.filter((k) => k !== it.daAt) : [...spaces, it.daAt].sort((a, b) => a - b);
    Object.assign(S, { stage: 'work', spaces, hint: 0, wrong: 0, fb: { key: q.guided ? 'fb.guided' : 'fb.work', tone: 'info' } });
  }

  /** Planlı tekrarlar: üç yeni fotoğraf; ikisinde kalıp yanlış gelir, birinde doğru gelir; iki yazım da sorulur. */
  function plan(S) {
    const rest = C.PAIRS.map((p) => p.id).filter((id) => id !== C.ITEMS[C.GUIDED].pair);
    const pairs = shuffle(S, rest);
    const kinds = shuffle(S, ['bag', 'ek', rnd(S) < 0.5 ? 'ek' : 'bag']);
    const starts = shuffle(S, [true, true, false]);
    return [{ key: C.GUIDED, wrongStart: true, guided: true }, ...pairs.map((p, i) => ({ key: `${p}-${kinds[i]}`, wrongStart: starts[i], guided: false }))];
  }
  /** Yardımsız çözülene kadar gelen yeni örnek: en az görülmüş cümle, aynı fotoğraf çifti arka arkaya değil. */
  function extra(S) {
    const seen = (k) => S.queue.filter((e) => e.key === k).length;
    const last = C.ITEMS[S.queue[S.i].key].pair;
    const pool = Object.keys(C.ITEMS).filter((k) => C.ITEMS[k].pair !== last);
    const min = Math.min(...pool.map(seen));
    const least = pool.filter((k) => seen(k) === min);
    return { key: least[Math.floor(rnd(S) * least.length)], wrongStart: rnd(S) < 0.67, guided: false };
  }

  function record(S, correct, code, response) {
    const q = S.queue[S.i];
    emit(S, 'attempt', { levelId: L1, taskId: `${L1}-${q.key}`, stepId: 'press', correct, errorCode: code, hintLevel: q.guided ? 1 : Math.min(3, S.hint), response: String(response).slice(0, 40) });
  }
  function press(S) {
    const d = diff(S), it = item(S), q = S.queue[S.i];
    if (d.length) {
      const code = d.length > 1 || d[0] !== it.daAt ? 'E_SINIR' : S.spaces.includes(it.daAt) ? 'E_DA_AYRI' : 'E_DA_BITISIK';
      S.wrong += 1; S.errors[code] = (S.errors[code] || 0) + 1;
      record(S, false, code, text(S));
      S.stage = 'misprint';
      S.fb = { key: `fb.${code}`, tone: 'warn' };
      return;
    }
    record(S, true, null, text(S));
    const clean = !q.guided && S.hint === 0 && S.wrong === 0;
    S.stage = 'printed';
    S.total.total += 1; if (S.wrong === 0) S.total.correct += 1; if (clean) S.total.independent += 1;
    S.streak = clean ? S.streak + 1 : 0;
    S.made.push(it.good);
    S.fb = { key: 'fb.ok', tone: 'ok' };
    if (q.guided) emit(S, 'tutorial_completed', { levelId: L1 });
    if (S.i < S.queue.length - 1) return;
    // Sayfa, son iki altyazı yardımsız ve ilk baskıda doğru çıkınca kapanır.
    if (S.streak >= 2) emit(S, 'level_completed', { levelId: L1, phase: LEVELS[0].phase, tasksTotal: S.total.total, tasksCorrect: S.total.correct, tasksIndependentCorrect: S.total.independent });
    else S.queue.push(extra(S));
  }

  function init(seed) {
    const S = { v: VERSION, seed, r2: (seed >>> 0) || 1, i: 0, queue: [], spaces: [], stage: 'work', hint: 0, wrong: 0, streak: 0, errors: {}, made: [], total: { total: 0, correct: 0, independent: 0 }, events: [], fb: null };
    S.queue = plan(S);
    open(S);
    emit(S, 'level_started', { levelId: L1, phase: LEVELS[0].phase });
    return S;
  }
  /** Kayıt: sürüm ve içerik uyuyorsa aynen; uymuyorsa null (baştan başlanır). */
  function migrate(old) {
    if (!old || old.v !== VERSION || !Array.isArray(old.queue) || !old.total || !old.queue[old.i]) return null;
    if (old.queue.some((e) => !C.ITEMS[e.key])) return null;
    return { ...JSON.parse(JSON.stringify(old)), events: [] };
  }

  function goodActions(S) {
    if (S.stage === 'misprint') return new Set(['fix']);
    if (S.stage === 'printed') return new Set(['next']);
    if (S.stage !== 'work') return new Set();
    const d = diff(S);
    return new Set(d.length ? d.map((k) => `gap-${k}`) : ['press']);
  }

  const RULES = {
    LEVELS, CODES, ERROR_TO_LEVEL, VERSION, item, text, diff, init, migrate, goodActions,
    actions(S) {
      const a = [];
      if (S.stage === 'work') {
        for (let k = 1; k < target(S).letters.length; k++) a.push({ id: `gap-${k}`, type: 'gap' });
        a.push({ id: 'press', type: 'press' });
        if (!S.queue[S.i].guided && S.hint < 2) a.push({ id: 'hint', type: 'hint' });
      } else if (S.stage === 'misprint') a.push({ id: 'fix', type: 'fix' });
      else if (S.stage === 'printed') a.push({ id: 'next', type: 'next' });
      a.push({ id: 'look', idle: true });
      return a;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (!RULES.actions(S).some((x) => x.id === id) || id === 'look') return;
      if (id === 'press') return press(S);
      if (id === 'fix') { S.stage = 'work'; S.fb = { key: 'fb.again', tone: 'info' }; return; }
      if (id === 'next') {
        if (S.i >= S.queue.length - 1) { S.stage = 'done'; S.fb = { key: 'ending.won', tone: 'ok' }; return; }
        S.i += 1; open(S); return;
      }
      if (id === 'hint') {
        S.hint += 1;
        emit(S, 'hint_used', { levelId: L1, taskId: `${L1}-${S.queue[S.i].key}`, hintLevel: S.hint });
        S.fb = { key: `hint.${S.hint}`, tone: 'hint' };
        return;
      }
      const k = Number(id.slice(4));
      S.spaces = S.spaces.includes(k) ? S.spaces.filter((x) => x !== k) : [...S.spaces, k].sort((x, y) => x - y);
      S.fb = { key: S.spaces.includes(k) ? 'fb.cut' : 'fb.joined', tone: 'info' };
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase(S) { return S.stage === 'done' ? 'done' : S.queue[S.i].guided ? 'guided' : 'partial'; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, S.made.length / Math.max(S.queue.length, 1)); },
    tags(S, a) {
      if (!['gap', 'press'].includes(a.type || a.id.split('-')[0])) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    solve(S0, limit = 400) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (S.stage !== 'done' && out.length < limit) { const a = [...goodActions(S)][0]; if (!a) break; RULES.apply(S, { id: a }); out.push(a); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
})();
