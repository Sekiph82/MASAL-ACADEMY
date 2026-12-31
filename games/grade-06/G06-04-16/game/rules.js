// Wildlife Explorer (G06-04-16): saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// Cevap ormanda yapılan bir iştir: sincap ipucundaki şeyi alır, kuş anlatılan sorunu bildirir, insan sorunu çözer ve cümleyle anlatır.
// Yanlıştan sonra neden açıklanır, aynı beceri yeni bir ipucuyla (yardımlı) gelir; bölüm ancak yardımsız doğru çözümle biter.
(() => {
  const GAME = 'G06-04-16';
  const L = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const CAMP = ['binoculars', 'compass', 'torch', 'rod'];
  const PROBLEMS = ['litter', 'fire', 'stumps', 'tap'];
  const BRANCH = [
    { thing: 'torch', place: 'branch' }, { thing: 'torch', place: 'ground' },
    { thing: 'compass', place: 'branch' }, { thing: 'compass', place: 'ground' },
  ];
  const BINS = ['paper', 'plastic', 'glass', 'metal'];
  const TOOLS = ['bag', 'bucket', 'sapling', 'torch'];
  const FIX = {
    litter: { tool: 'bag', works: ['collect-1', 'collect-2', 'collect-3', 'collect-4'], words: ['We should', 'put', 'to', 'the bottles', 'in the bin'], answer: [0, 1, 3, 4] },
    fire: { tool: 'bucket', works: ['pour'], words: ['We must', 'put out', 'to', 'the campfire'], answer: [0, 1, 3] },
    stumps: { tool: 'sapling', works: ['plant-1', 'plant-2', 'plant-3'], words: ['We should', 'plant', 'to', 'new trees'], answer: [0, 1, 3] },
  };
  const LEVELS = [
    { id: L(1), n: 1, mode: 'day', who: 'squirrel', phase: 'guided', variants: CAMP, errorCodes: ['E_THING'], teachHint: true },
    { id: L(2), n: 2, mode: 'fog', who: 'squirrel', phase: 'partial', variants: BRANCH.map((_, i) => String(i)), errorCodes: ['E_THING', 'E_PLACE'] },
    { id: L(3), n: 3, mode: 'day', who: 'jay', phase: 'partial', variants: PROBLEMS, errorCodes: ['E_PROBLEM'] },
    { id: L(4), n: 4, mode: 'day', who: 'human', phase: 'partial', variants: Object.keys(FIX), errorCodes: ['E_SOLUTION', 'E_BIN', 'E_SENTENCE'] },
  ];
  const ERROR_TO_LEVEL = { E_THING: L(1), E_PLACE: L(2), E_PROBLEM: L(3), E_SOLUTION: L(4), E_BIN: L(4), E_SENTENCE: L(4) };

  // ---------------------------------------------------------- L05–L20: veri olarak görevler
  // p(seçenekler, doğru, hata) = tek seçim; any(seçenekler, küme, hata) = kümeden biri (sıra serbest); say = cümle kurma.
  const p = (opts, ans, code, who, verb) => ({ opts, ans: [ans], code, who, verb });
  const any = (opts, set, code, who, verb) => ({ opts, ans: set, code, who, verb });
  const say = (words, answer, code, who) => ({ words, answer, code: code || 'E_SENTENCE', who });
  const times = (n, step) => Array.from({ length: n }, () => step);
  const KIT5 = ['rope', 'flask', 'paper_map', 'compass'];
  const KIT6 = ['tent', 'torch', 'rod', 'bucket', 'paper_map', 'flask'];
  const PREP = ['on', 'under', 'behind', 'between'];
  const PEOPLE = ['hiker', 'angler', 'photographer'];
  const REASON = ['river', 'stumps', 'fire', 'tap'];
  const NEWS = ['river', 'fire', 'stumps', 'litter', 'tap'];
  const CAMPS = ['leaves', 'water', 'saplings', 'stones'];
  const PATHS = ['quiet', 'path', 'nest', 'feed'];
  const FACTS = ['river', 'oak', 'litter', 'tap', 'stumps'];
  const seq = (order) => order.map((x) => p(KIT5, x, 'E_ORDER'));
  const two = (a, b) => times(2, any(KIT6, [a, b], 'E_THING'));
  // insan görevleri: yürü, al (elde taşınır), götür, yap. «use_x» = x'in yanında işi yapmak; «board_n» = posterdeki yer.
  const DISTURB = ['radio', 'lamp', 'balloons', 'book'];
  const WRONGS = ['tap', 'fire', 'litter', 'stumps'];
  const TOOLS4 = ['wrench', 'bucket', 'bag', 'sapling'];
  const lift = (opts, ans, code) => Object.assign(p(opts, ans, code, null, 'ui.lift'), { carry: true });
  const put = (opts, ans, code, verb) => Object.assign(p(opts, ans, code, null, verb), { put: true });
  const use = (target, verb) => p([`use_${target}`], `use_${target}`, 'E_SOLUTION', null, verb);
  const sign = (signs, good, place) => [lift(signs, good, 'E_NEG'), put(['flowers', 'water', 'leaves', 'saplings'], place, 'E_PLACE', 'ui.plantSign')];
  const DO = { tap: ['wrench', 'ui.turnTap'], fire: ['bucket', 'ui.pour'], litter: ['bag', 'ui.collect'], stumps: ['sapling', 'ui.plant'] };
  const fix = (what, code, words, answer, sayCode) => [p(WRONGS, what, code, null, 'ui.this'), lift(TOOLS4, DO[what][0], 'E_SOLUTION'), use(what, DO[what][1]), say(words, answer, sayCode)];
  const must = (what, words, answer) => fix(what, 'E_MODAL', words, answer);
  const so = (what, words, answer) => fix(what, 'E_PROBLEM', words, answer, 'E_LINK');
  const r3 = (thing, station) => [lift(['jar', 'newspaper', 'bottle', 'can'], thing, 'E_THING'), put(['pot', 'paperbin', 'plasticbin', 'metalbin'], station, 'E_3R', 'ui.putIn')];
  const calm = (what, verb, words, answer) => [p(DISTURB, what, 'E_TRANSFER', null, 'ui.this'), use(what, verb), say(words, answer)];
  const TITLES = ['t_river', 't_trees', 't_fire', 't_quiet'];
  const SUGGEST = ['s_rubbish', 's_clean', 's_plant', 's_keep', 's_water', 's_matches'];
  const board = (n) => put([`board_${n}`], `board_${n}`, 'E_MATCH', 'ui.plantSign');
  const ideas = (title, good) => [lift(TITLES, title, 'E_MATCH'), board(1), Object.assign(any(SUGGEST, good, 'E_MATCH', null, 'ui.lift'), { carry: true }), board(2), Object.assign(any(SUGGEST, good, 'E_MATCH', null, 'ui.lift'), { carry: true }), board(3)];
  const finale = (item, problem, words, answer) => [p(['torch', 'compass', 'rope', 'flask'], item, 'E_THING', 'squirrel'), p(['fire', 'litter', 'river', 'stumps'], problem, 'E_PROBLEM', 'jay', 'ui.report'), say(words, answer, 'E_SENTENCE', 'human')];
  const TASKS = {
    5: { who: 'squirrel', mode: 'day', variants: { a: seq(['rope', 'flask', 'paper_map']), b: seq(['paper_map', 'rope', 'flask']), c: seq(['flask', 'paper_map', 'rope']) } },
    6: { who: 'squirrel', mode: 'night', variants: { a: two('tent', 'torch'), b: two('rod', 'bucket'), c: two('paper_map', 'flask') } },
    7: { who: 'squirrel', mode: 'fog', fixed: true, variants: Object.fromEntries(['behind', 'between', 'under', 'on'].map((x) => [x, [p(PREP, x, 'E_PREP')]])) },
    8: { who: 'jay', mode: 'day', variants: { a: [p(CAMPS, 'stones', 'E_RULE', null, 'ui.camp')], b: [p(CAMPS, 'water', 'E_RULE', null, 'ui.camp')], c: [p(CAMPS, 'saplings', 'E_RULE', null, 'ui.camp')] } },
    9: { who: 'jay', mode: 'day', variants: Object.fromEntries(PEOPLE.map((x) => [x, [p(PEOPLE, x, 'E_ACTIVITY', null, 'ui.person')]])) },
    10: { who: 'jay', mode: 'fog', variants: Object.fromEntries(REASON.map((x) => [x, [p(REASON, x, 'E_CAUSE', null, 'ui.report')]])) },
    11: { who: 'jay', mode: 'night', hidden: true, variants: { a: [p(NEWS, 'fire', 'E_DETAIL', null, 'ui.report'), p(NEWS, 'litter', 'E_DETAIL', null, 'ui.report')], b: [p(NEWS, 'river', 'E_DETAIL', null, 'ui.report'), p(NEWS, 'tap', 'E_DETAIL', null, 'ui.report')], c: [p(NEWS, 'stumps', 'E_DETAIL', null, 'ui.report'), p(NEWS, 'fire', 'E_DETAIL', null, 'ui.report')] } },
    12: { who: 'human', mode: 'day', variants: { a: sign(['nopick', 'yespick', 'noswim', 'nothrow'], 'nopick', 'flowers'), b: sign(['nothrow', 'yesthrow', 'nopick', 'nofire'], 'nothrow', 'water'), c: sign(['nofire', 'yesfire', 'noswim', 'nopick'], 'nofire', 'leaves') } },
    13: { who: 'human', mode: 'day', variants: {
      a: must('tap', ['We must', 'turn off', 'to', 'the tap'], [0, 1, 3]),
      b: must('fire', ['We must', 'put out', 'to', 'the fire'], [0, 1, 3]),
      c: must('litter', ['We must', 'pick up', 'to', 'the litter'], [0, 1, 3]) } },
    14: { who: 'human', mode: 'day', variants: { a: r3('jar', 'pot'), b: r3('newspaper', 'paperbin'), c: r3('bottle', 'plasticbin') } },
    15: { who: 'human', mode: 'fog', variants: {
      a: so('fire', ['There is a fire,', 'so we should', 'because', 'put it out'], [0, 1, 3]),
      b: so('litter', ['There is litter,', 'so we should', 'because', 'pick it up'], [0, 1, 3]),
      c: so('stumps', ['There are no trees,', 'so we should', 'because', 'plant some'], [0, 1, 3]) } },
    16: { who: 'squirrel', mode: 'day', phase: 'independent', variants: Object.fromEntries(PATHS.map((x) => [x, [p(PATHS, x, 'E_SIGN', null, 'ui.this')]])) },
    17: { who: 'jay', mode: 'day', phase: 'independent', variants: {
      a: times(3, any(FACTS, ['river', 'oak', 'litter'], 'E_DETAIL', null, 'ui.this')),
      b: times(3, any(FACTS, ['tap', 'stumps', 'river'], 'E_DETAIL', null, 'ui.this')),
      c: times(3, any(FACTS, ['oak', 'tap', 'litter'], 'E_DETAIL', null, 'ui.this')) } },
    18: { who: 'human', mode: 'night', phase: 'transfer', variants: {
      a: calm('radio', 'ui.turnDown', ['We should', 'turn down', 'turn up', 'the radio'], [0, 1, 3]),
      b: calm('lamp', 'ui.turnOff', ['We should', 'turn off', 'turn on', 'the lamp'], [0, 1, 3]),
      c: calm('balloons', 'ui.takeDown', ['We should', 'take down', 'leave', 'the balloons'], [0, 1, 3]) } },
    19: { who: 'human', mode: 'day', phase: 'transfer', variants: { a: ideas('t_river', ['s_rubbish', 's_clean']), b: ideas('t_trees', ['s_plant', 's_keep']), c: ideas('t_fire', ['s_water', 's_matches']) } },
    20: { who: 'squirrel', mode: 'day', phase: 'independent', variants: {
      a: finale('torch', 'fire', ['We must', 'put out', 'puts', 'the fire'], [0, 1, 3]),
      b: finale('rope', 'litter', ['We should', 'pick up', 'picking', 'the litter'], [0, 1, 3]),
      c: finale('flask', 'river', ['We should', 'clean', 'cleans', 'the river'], [0, 1, 3]) } },
  };
  const TASK_CODES = { E_ORDER: 5, E_PREP: 7, E_RULE: 8, E_ACTIVITY: 9, E_CAUSE: 10, E_DETAIL: 11, E_NEG: 12, E_MODAL: 13, E_3R: 14, E_LINK: 15, E_SIGN: 16, E_TRANSFER: 18, E_MATCH: 19 };
  for (const [n, task] of Object.entries(TASKS)) {
    const codes = new Set();
    for (const v of Object.values(task.variants)) for (const s of v) codes.add(s.code);
    LEVELS.push({ id: L(Number(n)), n: Number(n), who: task.who, mode: task.mode, hidden: !!task.hidden, fixed: !!task.fixed, task: true, phase: task.phase || 'partial', variants: Object.keys(task.variants), errorCodes: [...codes] });
  }
  for (const [code, n] of Object.entries(TASK_CODES)) ERROR_TO_LEVEL[code] = L(n);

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

  /** Şimdiki görev adımı (L05+); eski bölümlerde null. */
  const step = (S) => (level(S).task ? TASKS[level(S).n].variants[variant(S)][Math.min(S.step, TASKS[level(S).n].variants[variant(S)].length - 1)] : null);
  const steps = (S) => (level(S).task ? TASKS[level(S).n].variants[variant(S)] : null);
  /** Adımda hâlâ seçilebilecekler ve doğru olanlar. */
  const optsOf = (S) => step(S).opts.filter((o) => !S.done_work.includes(o));
  const rightOf = (S) => step(S).ans.filter((o) => !S.done_work.includes(o));
  const whoOf = (S) => (level(S).task && step(S).who) || level(S).who;
  const sentence = (S) => (level(S).task ? step(S) : FIX[variant(S)]);
  const stageFor = (S) => (step(S).words ? 'tell' : 'find');

  /** Bu turda nesnelerin hangi yerde durduğu (yer sırası her denemede değişir). */
  function layout(S) {
    const t = lcg(S.shuffleSeed + S.li * 977 + S.vi * 131);
    if (S.li === 0) return { log: shuffle(t, CAMP) };
    if (S.li === 1) return { branch: shuffle(t, ['torch', 'compass']), ground: shuffle(t, ['torch', 'compass']) };
    if (level(S).task) {
      const all = steps(S), out = { opts: {}, words: [] };
      all.forEach((s, i) => { if (s.opts) { const k = s.opts.join(); out.opts[k] ||= TASKS[level(S).n] && level(S).fixed ? s.opts.slice() : shuffle(t, s.opts); } else out.words[i] = shuffle(t, s.words.map((_, j) => j)); });
      return out;
    }
    if (S.li === 3) return { tools: shuffle(t, TOOLS), bins: shuffle(t, BINS), words: shuffle(t, FIX[variant(S)].words.map((_, i) => i)) };
    return {};
  }
  /** Seçilebilecek aday kimlikleri. */
  function candidates(S) {
    if (S.li === 0) return CAMP.slice();
    if (S.li === 1) return ['torch-branch', 'compass-branch', 'torch-ground', 'compass-ground'];
    if (S.li === 2) return PROBLEMS.slice();
    if (level(S).task) return step(S).opts ? optsOf(S) : [];
    return [];
  }
  function target(S) {
    if (level(S).task) return step(S).opts ? rightOf(S)[0] : null;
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
    if (level(S).task) S.glow = false;
    S.hint = S.glow ? 2 : hint ? 1 : 0;
    S.done_work = []; S.said = []; S.last = null; S.step = 0;
    S.stage = level(S).task ? stageFor(S) : S.li === 3 ? 'tool' : 'find';
    S.round += 1;
    if (hint) emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint });
  }
  function startLevel(S, li) {
    S.li = li; S.vi = 0; S.step = 0; S.stage = 'intro'; S.hint = 0; S.glow = false; S.done_work = []; S.said = []; S.last = null; S.round += 1;
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
  }

  function judge(S, ok, stepId, code, response, key, vars) {
    attempt(S, stepId, ok, code, response);
    S.last = { ok, key, vars: vars || {}, code: ok ? null : code };
    S.stage = ok ? 'right' : 'wrong';
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CAMP, BRANCH, PROBLEMS, BINS, TOOLS, FIX, TASKS, step, steps, whoOf, sentence,
    level, variant, layout, candidates, target, taskId,
    init(seed, t) {
      const S = {
        order: LEVELS.map((l) => shuffle(t, l.variants)), shuffleSeed: Math.floor(t.rand() * 1e9),
        li: 0, vi: 0, step: 0, stage: 'intro', hint: 0, done_work: [], said: [], last: null, round: 0,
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
      else if (s === 'tell' && lv.task) {
        step(S).words.forEach((_, i) => { if (!S.said.includes(i)) add(`word-${i}`); });
        if (S.said.length) add('undo');
        if (S.said.length === step(S).answer.length) add('say');
      }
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
      // bağımsız bölümlerde Türkçe yardım yok; sesli duyuruda 'yazıyı göster' de yardımdır
      if (S.hint === 0 && ['find', 'tool', 'bin', 'tell'].includes(s) && lv.phase !== 'independent' && (lv.n <= 2 || lv.hidden || S.missed[S.li])) add('help');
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
      if (level(S).task && (id.startsWith('take-') || id === 'say')) {
        const s = step(S), code = s.code;
        if (id === 'say') {
          const ok = S.said.join(',') === s.answer.join(','), text = S.said.map((i) => s.words[i]).join(' ');
          const form = S.said.some((i) => !s.answer.includes(i));
          attempt(S, `say-${S.step + 1}`, ok, code, text);
          if (!ok) { S.stage = 'wrong'; S.last = { ok: false, key: form ? 'fb.miss.word' : 'fb.miss.order', vars: { text }, code }; }
          else if (S.step + 1 < steps(S).length) { S.step += 1; S.said = []; S.stage = stageFor(S); }
          else { S.stage = 'right'; S.last = { ok: true, key: `fb.ok.L${level(S).n}.${v}`, vars: { text }, code: null }; }
          return;
        }
        const pick = id.slice(5), ok = rightOf(S).includes(pick);
        attempt(S, `pick-${S.step + 1}`, ok, code, pick);
        if (!ok) { S.stage = 'wrong'; S.last = { ok: false, key: `fb.miss.${code}`, vars: { pick }, code }; return; }
        S.done_work.push(pick);
        if (S.step + 1 < steps(S).length) { S.step += 1; S.stage = stageFor(S); }
        else { S.stage = 'right'; S.last = { ok: true, key: `fb.ok.L${level(S).n}.${v}`, vars: { pick }, code: null }; }
        return;
      }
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
        if (S.said.length < sentence(S).answer.length) S.said.push(i);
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
      if (a.id.startsWith('take-')) return k(level(S).task ? rightOf(S).includes(a.id.slice(5)) : a.id.slice(5) === target(S));
      if (a.id.startsWith('tool-')) return k(a.id.slice(5) === FIX[variant(S)].tool);
      if (a.id.startsWith('bin-')) return k(a.id === 'bin-plastic');
      if (a.id === 'say') return k(S.said.join(',') === sentence(S).answer.join(','));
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
        const ans = sentence(S).answer;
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
