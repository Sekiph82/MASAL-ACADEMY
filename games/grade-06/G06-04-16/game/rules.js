// Wildlife Explorer (G06-04-16): saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// Cevap ormanda yapılan bir iştir: sincap ipucundaki şeyi alır, kuş anlatılan sorunu bildirir, insan sorunu çözer ve cümleyle anlatır.
// Yanlıştan sonra neden açıklanır, aynı beceri yeni bir ipucuyla (yardımlı) gelir; bölüm ancak yardımsız doğru çözümle biter.
(() => {
  const GAME = 'G06-04-16';
  const L = (n) => `${GAME}-L0${n}`;
  const CAMP = ['binoculars', 'compass', 'torch', 'rod'];
  const PROBLEMS = ['litter', 'fire', 'stumps', 'tap'];
  const BRANCH = [
    { thing: 'torch', place: 'branch' }, { thing: 'torch', place: 'ground' },
    { thing: 'compass', place: 'branch' }, { thing: 'compass', place: 'ground' },
  ];
  const BINS = ['paper', 'plastic', 'glass'];
  const TOOLS = ['bag', 'bucket', 'sapling'];
  const FIX = {
    litter: { tool: 'bag', works: ['collect-1', 'collect-2', 'collect-3', 'collect-4'], words: ['We should', 'put', 'to', 'the bottles', 'in the bin'], answer: [0, 1, 3, 4] },
    fire: { tool: 'bucket', works: ['pour'], words: ['We must', 'put out', 'to', 'the campfire'], answer: [0, 1, 3] },
    stumps: { tool: 'sapling', works: ['plant-1', 'plant-2', 'plant-3'], words: ['We should', 'plant', 'to', 'new trees'], answer: [0, 1, 3] },
  };
  const LEVELS = [
    { id: L(1), n: 1, who: 'squirrel', phase: 'guided', variants: CAMP, errorCodes: ['E_THING'], teachHint: true },
    { id: L(2), n: 2, who: 'squirrel', phase: 'partial', variants: BRANCH.map((_, i) => String(i)), errorCodes: ['E_THING', 'E_PLACE'] },
    { id: L(3), n: 3, who: 'jay', phase: 'partial', variants: PROBLEMS, errorCodes: ['E_PROBLEM'] },
    { id: L(4), n: 4, who: 'human', phase: 'partial', variants: Object.keys(FIX), errorCodes: ['E_SOLUTION', 'E_BIN', 'E_SENTENCE'] },
  ];
  const ERROR_TO_LEVEL = { E_THING: L(1), E_PLACE: L(2), E_PROBLEM: L(3), E_SOLUTION: L(4), E_BIN: L(4), E_SENTENCE: L(4) };

  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function lcg(seed) {
    let s = seed >>> 0;
    return { rand: () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; } };
  }

  const level = (S) => LEVELS[S.li];
  const variant = (S) => S.order[S.li][S.vi % S.order[S.li].length];
  const emit = (S, type, payload) => S.events.push({ type, payload });
  const taskId = (S) => `${level(S).id}-${variant(S)}`;

  /** Bu turda nesnelerin hangi yerde durduğu (yer sırası her denemede değişir). */
  function layout(S) {
    const t = lcg(S.shuffleSeed + S.li * 977 + S.vi * 131);
    if (S.li === 0) return { log: shuffle(t, CAMP) };
    if (S.li === 1) return { branch: shuffle(t, ['torch', 'compass']), ground: shuffle(t, ['torch', 'compass']) };
    if (S.li === 3) return { tools: shuffle(t, TOOLS), bins: shuffle(t, BINS), words: shuffle(t, FIX[variant(S)].words.map((_, i) => i)) };
    return {};
  }
  /** Seçilebilecek aday kimlikleri. */
  function candidates(S) {
    if (S.li === 0) return CAMP.slice();
    if (S.li === 1) return ['torch-branch', 'compass-branch', 'torch-ground', 'compass-ground'];
    if (S.li === 2) return PROBLEMS.slice();
    return [];
  }
  function target(S) {
    if (S.li === 1) { const b = BRANCH[Number(variant(S))]; return `${b.thing}-${b.place}`; }
    return variant(S);
  }

  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) { S.errors[errorCode] = (S.errors[errorCode] || 0) + 1; S.wrongs[S.li] = (S.wrongs[S.li] || 0) + 1; S.missed[S.li] = true; }
    S.tried[S.li] = S.tried[S.li] ?? { correct, independent: correct && S.hint === 0 };
    if (!correct) { S.tried[S.li].correct = false; S.tried[S.li].independent = false; }
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId, correct, errorCode: correct ? null : errorCode, hintLevel: S.hint, response: String(response).slice(0, 60) });
  }

  function setup(S, hint) {
    // aynı görevde iki yanlıştan sonraki yardımlı turda haritada arama alanı ışır (yalnız bul adımları)
    S.glow = !!hint && (S.wrongs[S.li] || 0) >= 2 && S.li < 3 && !['independent', 'transfer', 'exam', 'assessment'].includes(level(S).phase);
    S.hint = S.glow ? 2 : hint ? 1 : 0;
    S.stage = S.li === 3 ? 'tool' : 'find';
    S.done_work = []; S.said = []; S.last = null;
    S.round += 1;
    if (hint) emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint });
  }
  function startLevel(S, li) {
    S.li = li; S.vi = 0; S.stage = 'intro'; S.hint = 0; S.glow = false; S.done_work = []; S.said = []; S.last = null; S.round += 1;
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
  }

  function judge(S, ok, stepId, code, response, key, vars) {
    attempt(S, stepId, ok, code, response);
    S.last = { ok, key, vars: vars || {}, code: ok ? null : code };
    S.stage = ok ? 'right' : 'wrong';
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CAMP, BRANCH, PROBLEMS, BINS, TOOLS, FIX,
    level, variant, layout, candidates, target, taskId,
    init(seed, t) {
      const S = {
        order: LEVELS.map((l) => shuffle(t, l.variants)), shuffleSeed: Math.floor(t.rand() * 1e9),
        li: 0, vi: 0, stage: 'intro', hint: 0, done_work: [], said: [], last: null, round: 0,
        tried: {}, missed: {}, wrongs: {}, glow: false, errors: {}, solved: [], events: [], done: false,
      };
      startLevel(S, 0);
      return S;
    },
    actions(S) {
      const acts = [];
      const add = (id, extra = {}) => acts.push({ id, ...extra });
      if (S.done) return acts;
      const s = S.stage, lv = level(S);
      if (s === 'intro') add('ready');
      else if (s === 'find') for (const c of candidates(S)) add(`take-${c}`);
      else if (s === 'tool') for (const k of TOOLS) add(`tool-${k}`);
      else if (s === 'do') { for (const w of FIX[variant(S)].works) if (!S.done_work.includes(w)) add(w); }
      else if (s === 'bin') for (const b of BINS) add(`bin-${b}`);
      else if (s === 'tell') {
        FIX[variant(S)].words.forEach((_, i) => { if (!S.said.includes(i)) add(`word-${i}`); });
        if (S.said.length) add('undo');
        if (S.said.length === FIX[variant(S)].answer.length) add('say');
      } else if (s === 'right') add('next');
      else if (s === 'wrong') add('again');
      // Yardım: ilk iki bölümde istenince; sonraki bölümlerde yalnız o bölümde yanlış yapıldıysa.
      if (S.hint === 0 && ['find', 'tool', 'bin', 'tell'].includes(s) && (lv.n <= 2 || S.missed[S.li])) add('help');
      add('listen', { idle: true });
      if (['find', 'tool', 'do', 'bin'].includes(s)) add('slow');
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen' || id === 'slow') return;
      if (id === 'ready') { setup(S, false); return; }
      if (id === 'help') { S.hint = 1; emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: 1 }); return; }
      const v = variant(S);
      if (id.startsWith('take-')) {
        const pick = id.slice(5), want = target(S);
        if (S.li === 2) judge(S, pick === want, 'problem', 'E_PROBLEM', pick, pick === want ? `fb.ok.${want}` : 'fb.miss.problem', { here: pick, want });
        else if (S.li === 1) {
          const [thing, place] = pick.split('-'), [wt, wp] = want.split('-');
          const ok = pick === want, code = thing !== wt ? 'E_THING' : 'E_PLACE';
          judge(S, ok, 'take', code, pick, ok ? 'fb.ok.branch' : thing !== wt ? 'fb.miss.thing' : 'fb.miss.place', { got: thing, want: wt, at: place, wantAt: wp });
        } else judge(S, pick === want, 'take', 'E_THING', pick, pick === want ? `fb.ok.${want}` : 'fb.miss.thing', { got: pick, want });
      } else if (id.startsWith('tool-')) {
        const tool = id.slice(5), ok = tool === FIX[v].tool;
        attempt(S, 'tool', ok, 'E_SOLUTION', tool);
        if (ok) S.stage = 'do';
        else { S.stage = 'wrong'; S.last = { ok: false, key: 'fb.miss.tool', vars: { got: tool, problem: v }, code: 'E_SOLUTION' }; }
      } else if (id.startsWith('bin-')) {
        const bin = id.slice(4), ok = bin === 'plastic';
        attempt(S, 'bin', ok, 'E_BIN', bin);
        if (ok) S.stage = 'tell';
        else { S.stage = 'wrong'; S.last = { ok: false, key: 'fb.miss.bin', vars: { bin }, code: 'E_BIN' }; }
      } else if (FIX[v] && FIX[v].works.includes(id) && S.stage === 'do') {
        S.done_work.push(id);
        if (S.done_work.length === FIX[v].works.length) S.stage = v === 'litter' ? 'bin' : 'tell';
      } else if (id.startsWith('word-')) {
        const i = Number(id.slice(5));
        if (S.said.length < FIX[v].answer.length) S.said.push(i);
      } else if (id === 'undo') S.said.pop();
      else if (id === 'say') {
        const ok = S.said.join(',') === FIX[v].answer.join(',');
        const text = S.said.map((i) => FIX[v].words[i]).join(' ');
        // yanlış fiil biçimi ile yanlış sıra ayrı anlatılır
        const form = S.said.some((i) => !FIX[v].answer.includes(i));
        judge(S, ok, 'sentence', 'E_SENTENCE', text, ok ? `fb.ok.say.${v}` : form ? 'fb.miss.form' : 'fb.miss.order', { text });
      } else if (id === 'again') {
        S.vi += 1; setup(S, true);
      } else if (id === 'next') {
        if (S.hint > 0) { S.vi += 1; setup(S, false); return; } // yardımlı doğru: bir de yardımsız
        const lv = level(S), r = S.tried[S.li] || { correct: true, independent: false };
        S.solved.push(lv.id);
        emit(S, 'level_completed', { levelId: lv.id, phase: lv.phase, tasksTotal: 1, tasksCorrect: r.correct ? 1 : 0, tasksIndependentCorrect: r.independent ? 1 : 0 });
        if (lv.n === 1) emit(S, 'tutorial_completed', { levelId: lv.id });
        if (S.li + 1 < LEVELS.length) startLevel(S, S.li + 1);
        else { S.done = true; S.stage = 'done'; }
      }
    },
    status: (S) => (S.done ? 'won' : 'playing'),
    progress: (S) => (S.done ? 1 : S.li / LEVELS.length),
    phase: (S) => level(S).id,
    tags(S, a) {
      const k = (ok) => [`K1:${ok ? 'follow' : 'violate'}`];
      if (a.id.startsWith('take-')) return k(a.id.slice(5) === target(S));
      if (a.id.startsWith('tool-')) return k(a.id.slice(5) === FIX[variant(S)].tool);
      if (a.id.startsWith('bin-')) return k(a.id === 'bin-plastic');
      if (a.id === 'say') return k(S.said.join(',') === FIX[variant(S)].answer.join(','));
      return [];
    },
    /** Doğru çözüme götüren bir sonraki eylem (doğrulama tanığı ve testler). */
    goodAction(S) {
      if (S.done) return null;
      const s = S.stage;
      if (s === 'intro') return 'ready';
      if (s === 'find') return `take-${target(S)}`;
      if (s === 'tool') return `tool-${FIX[variant(S)].tool}`;
      if (s === 'do') return FIX[variant(S)].works.find((w) => !S.done_work.includes(w));
      if (s === 'bin') return 'bin-plastic';
      if (s === 'tell') {
        const ans = FIX[variant(S)].answer;
        if (S.said.some((x, i) => x !== ans[i])) return 'undo';
        return S.said.length < ans.length ? `word-${ans[S.said.length]}` : 'say';
      }
      return s === 'right' ? 'next' : 'again';
    },
    goodActions(S) { const g = RULES.goodAction(S); return new Set(g ? [g] : []); },
    solve(S, limit = 200) {
      const c = JSON.parse(JSON.stringify(S)), path = [];
      while (path.length < limit && !c.done) { const id = RULES.goodAction(c); RULES.apply(c, { id }); path.push(id); }
      return path;
    },
  };
  window.GAME_RULES = RULES;
})();
