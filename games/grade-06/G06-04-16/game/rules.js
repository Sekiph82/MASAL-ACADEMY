// Wildlife Explorer (G06-04-16): saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// Cevap ormanda yapılan bir iştir: sincap ipucundaki şeyi alır, kuş anlatılan sorunu bildirir, insan sorunu çözer ve cümleyle anlatır.
// Yanlıştan sonra neden açıklanır, aynı beceri yeni bir ipucuyla (yardımlı) gelir; bölüm ancak yardımsız doğru çözümle biter.
(() => {
  const GAME = 'G06-04-16';
  const L = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const CAMP = ['binoculars', 'compass', 'torch', 'rod', 'rope', 'flask'];
  const PROBLEMS = ['litter', 'fire', 'stumps', 'tap', 'noise', 'balloons'];
  const BINS = ['paper', 'plastic', 'glass', 'metal'];
  const TOOLS = ['bag', 'bucket', 'sapling', 'torch'];
  // cümle parçaları küçük harfle; baştaki `answer` sayısı kadarı cümlenin kendisi, gerisi gerçek hatalardan yanlış parçalar
  const FIX = {
    litter: { tool: 'bag', works: ['collect-1', 'collect-2', 'collect-3', 'collect-4'], words: ['we should', 'put', 'the litter', 'in the bins', 'puts', 'putting', 'under the bins', 'a litter', 'we mustn’t'], answer: [0, 1, 2, 3],
      alt: { words: ['we mustn’t', 'drop', 'litter', 'in the forest', 'we should', 'drops', 'a litter', 'under the forest'], answer: [0, 1, 2, 3] } },
    fire: { tool: 'bucket', works: ['pour'], words: ['we must', 'put out', 'the fire', 'we mustn’t', 'puts out', 'some fire', 'a water'], answer: [0, 1, 2],
      alt: { words: ['we mustn’t', 'leave', 'a fire burning', 'we must', 'leaves', 'a water burning'], answer: [0, 1, 2] } },
    stumps: { tool: 'sapling', works: ['plant-1', 'plant-2', 'plant-3'], words: ['we should', 'plant', 'new trees', 'planting', 'plants', 'a new trees', 'we mustn’t'], answer: [0, 1, 2],
      alt: { words: ['we mustn’t', 'cut down', 'young trees', 'we should', 'cuts down', 'a young trees'], answer: [0, 1, 2] } },
  };
  /** Cümle kurma hatasının türü: her tür ayrı kartla anlatılır. */
  const VERBS = ['hides', 'going', 'stands', 'puts', 'putting', 'puts out', 'planting', 'plants', 'lights', 'to light', 'takes', 'taking', 'feeds', 'drops', 'leaves', 'cuts down'];
  const ARTICLES = { 'some fire': 'some', 'a litter': 'uncount', 'a water': 'uncount', 'a water burning': 'uncount', 'a new trees': 'plural', 'a young trees': 'plural', 'an animals': 'plural' };
  function diagnose(words, answer, said) {
    const bad = said.filter((i) => !answer.includes(i)).map((i) => words[i]);
    const modal = bad.find((w) => /^(we|you) (must|mustn’t|should)$/.test(w));
    if (modal) return { kind: /mustn/.test(words[answer[0]]) ? 'needNot' : /must$/.test(words[answer[0]]) ? 'needMust' : 'needShould', bad: modal, good: words[answer[0]] };
    const verb = bad.find((x) => VERBS.includes(x)); if (verb) return { kind: 'verb', bad: verb };
    const art = bad.find((x) => ARTICLES[x]); if (art) return { kind: `article.${ARTICLES[art]}`, bad: art };
    const place = bad.find((w) => /^under /.test(w));
    if (place) return { kind: 'place', bad: place };
    return bad.length ? { kind: 'content', bad: bad[0] } : { kind: 'order', bad: '' };
  }
  const SITE_DECOYS = ['fire', 'stumps', 'litter'];
  // yerden toplanan dört çöp (collect-1..4 sırasıyla) ve her birinin kutusu
  const LITTER = ['bottle', 'can', 'newspaper', 'jar'];
  const BIN_OF = { bottle: 'plastic', can: 'metal', newspaper: 'paper', jar: 'glass' };
  const sentenceText = (words, ids) => { const x = ids.map((i) => words[i]).join(' '); return x.charAt(0).toUpperCase() + x.slice(1); };
  const LEVELS = [
    { id: L(1), n: 1, mode: 'day', who: 'squirrel', phase: 'guided', variants: CAMP, errorCodes: ['E_THING'], teachHint: true },
    { id: L(3), n: 3, mode: 'day', who: 'jay', phase: 'partial', variants: PROBLEMS, errorCodes: ['E_PROBLEM'] },
    { id: L(4), n: 4, mode: 'day', who: 'human', phase: 'partial', variants: Object.keys(FIX), errorCodes: ['E_SOLUTION', 'E_BIN', 'E_SENTENCE'] },
  ];
  const ERROR_TO_LEVEL = { E_THING: L(1), E_PLACE: L(2), E_TRAIL: L(2), E_PROBLEM: L(3), E_SOLUTION: L(4), E_BIN: L(4), E_SENTENCE: L(4) };

  // ---------------------------------------------------------- L05–L20: veri olarak görevler
  // p(seçenekler, doğru, hata) = tek seçim; any(seçenekler, küme, hata) = kümeden biri (sıra serbest); say = cümle kurma.
  const p = (opts, ans, code, who, verb) => ({ opts, ans: [ans], code, who, verb });
  const any = (opts, set, code, who, verb) => ({ opts, ans: set, code, who, verb });
  const say = (words, answer, code, who) => ({ words, answer, code: code || 'E_SENTENCE', who });
  const times = (n, step) => Array.from({ length: n }, () => step);
  const KIT6 = ['tent', 'torch', 'rod', 'bucket', 'paper_map', 'flask'];
  const PREP = ['on', 'under', 'behind', 'between'];
  const PEOPLE = ['hiker', 'angler', 'photographer'];
  const REASON = ['river', 'stumps', 'fire', 'tap'];
  const NEWS = ['river', 'fire', 'stumps', 'litter', 'tap'];
  const CAMPS = ['leaves', 'water', 'saplings', 'stones'];
  const PATHS = ['quiet', 'path', 'nest', 'feed'];
  const FACTS = ['river', 'oak', 'litter', 'tap', 'stumps', 'noise', 'balloons'];
  // iz sürme: aynı üç yer her adımda seçilebilir kalır; sırayı ipucu söyler
  // her ağaçta iki şey var: ağzındaki (kovuk, kuş evi, yuva: at_) ve daldaki tüy (br_)
  const PLACES = ['at_oak', 'at_river', 'at_tent', 'br_oak', 'br_river', 'br_tent'];
  const trail = (order) => order.map((x) => Object.assign(p(PLACES, x, 'E_TRAIL', null, 'ui.look'), { keep: true }));
  // haber götürme: notu al, doğru kampçıya bırak, haberciyi kendi cümlenle aktar
  const message = (note, camp, words) => [p(['note_river', 'note_oak'], `note_${note}`, 'E_NOTE', null, 'ui.takeNote'), p(['camp_tent', 'camp_oak'], `camp_${camp}`, 'E_CAMP', null, 'ui.dropNote'), say(words, [0, 1, 2], 'E_MODAL')];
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
  const HIDE = ['h_under', 'h_behind', 'h_between', 'h_in'];
  const SAFE = ['h_fire', 'h_water', 'h_saplings', 'h_rocks'];
  const ITEMS = ['torch', 'rope', 'rod', 'paper_map'];
  const hide = (spot, words, answer) => [p(HIDE, spot, 'E_PREP', null, 'ui.hide'), say(words, answer)];
  const fetch = (item, words, answer) => [p(ITEMS, item, 'E_NEED', null, 'ui.take'), say(words, answer)];
  const safe = (spot, words, answer) => [p(SAFE, spot, 'E_RULE', null, 'ui.hide'), say(words, answer)];
  const rescue = (spot, words, answer) => [p(['h_under', 'h_behind', 'h_in', 'h_on'], spot, 'E_RESCUE', null, 'ui.chick'), say(words, answer)];
  const escape = (spot, item, words, answer) => [p(HIDE, spot, 'E_ESCAPE', null, 'ui.hide'), p(['torch', 'rope', 'rod', 'flask'], item, 'E_NEED', null, 'ui.take'), say(words, answer)];
  const TASKS = {
    2: { who: 'squirrel', mode: 'day', variants: { a: trail(['at_river', 'br_tent', 'at_oak']), b: trail(['at_tent', 'br_oak', 'at_river']), c: trail(['br_oak', 'at_river', 'br_tent']), d: trail(['br_river', 'at_oak', 'at_tent']) } },
    5: { who: 'squirrel', mode: 'day', drill: true, variants: {
      a: message('river', 'tent', ['you mustn’t', 'light', 'a fire here', 'you must', 'lights', 'feed']),
      b: message('oak', 'oak', ['you must', 'take', 'your litter home', 'you mustn’t', 'taking', 'drop']),
      c: message('river', 'oak', ['you mustn’t', 'feed', 'the animals', 'you must', 'feeds', 'an animals']) } },
    // L6–L10 «atmaca avda»: sincap İngilizce sözü anlayıp saklanır, yük kaçırır, yavru kurtarır; sonra kendi cümlesini kurar
    6: { who: 'squirrel', mode: 'day', variants: {
      under: hide('h_under', ['I am', 'on', 'under', 'the big leaf'], [0, 2, 3]),
      behind: hide('h_behind', ['I am', 'behind', 'in', 'the mushroom'], [0, 1, 3]),
      between: hide('h_between', ['I am', 'between', 'under', 'the two rocks'], [0, 1, 3]),
      in: hide('h_in', ['I am', 'on', 'in', 'the log'], [0, 2, 3]) } },
    7: { who: 'squirrel', mode: 'night', variants: {
      torch: fetch('torch', ['We need', 'a torch', 'a rod', 'because', 'it is dark'], [0, 1, 3, 4]),
      rope: fetch('rope', ['We need', 'a rope', 'a torch', 'to tie', 'the tent'], [0, 1, 3, 4]),
      rod: fetch('rod', ['We need', 'a rod', 'a rope', 'to catch', 'fish'], [0, 1, 3, 4]),
      paper_map: fetch('paper_map', ['We need', 'a map', 'a rod', 'to find', 'the way'], [0, 1, 3, 4]) } },
    8: { who: 'squirrel', mode: 'day', variants: {
      rocks: safe('h_rocks', ['You mustn’t', 'hide', 'hides', 'near the fire'], [0, 1, 3]),
      saplings: safe('h_saplings', ['You mustn’t', 'go', 'going', 'near the water'], [0, 1, 3]),
      water: safe('h_water', ['You mustn’t', 'stand', 'stands', 'near the rocks'], [0, 1, 3]) } },
    9: { who: 'squirrel', mode: 'fog', variants: {
      in: rescue('h_in', ['Hide', 'on', 'in', 'the log'], [0, 2, 3]),
      under: rescue('h_under', ['Go', 'under', 'on', 'the big leaf'], [0, 1, 3]),
      behind: rescue('h_behind', ['Hide', 'behind', 'in', 'the mushroom'], [0, 1, 3]) } },
    10: { who: 'squirrel', mode: 'day', variants: {
      a: escape('h_behind', 'rope', ['First', 'I hid.', 'Then', 'I took', 'the rope', 'the rod'], [0, 1, 2, 3, 4]),
      b: escape('h_in', 'flask', ['First', 'I hid.', 'Then', 'I took', 'the bottle', 'the torch'], [0, 1, 2, 3, 4]),
      c: escape('h_between', 'torch', ['First', 'I hid.', 'Then', 'I took', 'the torch', 'the map'], [0, 1, 2, 3, 4]) } },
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
  const TASK_CODES = { E_TRAIL: 2, E_NOTE: 5, E_CAMP: 5, E_PREP: 6, E_RULE: 8, E_RESCUE: 9, E_ESCAPE: 10, E_NEED: 7, E_DETAIL: 11, E_NEG: 12, E_MODAL: 13, E_3R: 14, E_LINK: 15, E_SIGN: 16, E_TRANSFER: 18, E_MATCH: 19 };
  for (const [n, task] of Object.entries(TASKS)) {
    const codes = new Set();
    for (const v of Object.values(task.variants)) for (const s of v) codes.add(s.code);
    LEVELS.push({ id: L(Number(n)), n: Number(n), who: task.who, mode: task.mode, hidden: !!task.hidden, fixed: !!task.fixed, task: true, phase: task.phase || 'partial', variants: Object.keys(task.variants), errorCodes: [...codes] });
  }
  LEVELS.sort((a, b) => a.n - b.n);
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
  const optsOf = (S) => step(S).opts.filter((o) => step(S).keep || !S.done_work.includes(o));
  const rightOf = (S) => step(S).ans.filter((o) => step(S).keep || !S.done_work.includes(o));
  const whoOf = (S) => (level(S).task && step(S).who) || level(S).who;
  const sentence = (S) => (level(S).task ? step(S) : S.alt ? FIX[variant(S)].alt : FIX[variant(S)]);
  const drills = (S) => !!(level(S).task && TASKS[level(S).n].drill);
  /** Haber görevi (not → kampçı → cümle) tek bir iştir: not ile kampçı aynı ipucuna aittir, yarısı değiştirilemez. */
  const errand = (S) => level(S).n === 5;
  const newErrand = (S, hint) => { S.vi += 1; S.step = 0; S.done_work = []; S.said = []; S.last = null; S.back = null; S.hint = hint; S.asked = 0; S.round += 1; S.stage = stageFor(S); };
  const stageFor = (S) => (step(S).words ? 'tell' : 'find');

  /** Bu turda nesnelerin hangi yerde durduğu (yer sırası her denemede değişir). */
  function layout(S) {
    const t = lcg(S.shuffleSeed + S.li * 977 + S.vi * 131);
    if (S.li === 0) return { log: shuffle(t, CAMP) };
    if (level(S).task) {
      const all = steps(S), out = { opts: {}, words: [] };
      all.forEach((s, i) => { if (s.opts) { const k = s.opts.join(); out.opts[k] ||= TASKS[level(S).n] && level(S).fixed ? s.opts.slice() : shuffle(t, s.opts); } else out.words[i] = shuffle(t, s.words.map((_, j) => j)); });
      return out;
    }
    if (S.li === 3) {
      const f = sentence(S), wrong = shuffle(t, f.words.map((_, i) => i).slice(f.answer.length)).slice(0, 3);
      return { tools: shuffle(t, TOOLS), bins: shuffle(t, BINS), sort: shuffle(t, LITTER), words: shuffle(t, f.answer.concat(wrong)) };
    }
    return {};
  }
  /** Seçilebilecek aday kimlikleri. */
  function candidates(S) {
    if (S.li === 0) return CAMP.slice();
    if (S.li === 2) return PROBLEMS.slice();
    if (level(S).task) return step(S).opts ? optsOf(S) : [];
    return [];
  }
  function target(S) {
    if (level(S).task) return step(S).opts ? rightOf(S)[0] : null;
    return variant(S);
  }

  /** Bir turdaki ayrı seçim sayısı. */
  const real = (s) => !!s.words || s.opts.length > 1; // tek seçenekli adım (yapılacağı yer) seçim sayılmaz
  const choices = (S) => (level(S).task ? steps(S).filter(real).length : S.li === 3 ? (variant(S) === 'litter' ? 6 : 2) : 1);
  /**
   * Geçmek için gereken: tek seçimli görevde art arda üç ayrı ipucu, öteki görevlerde art arda en az üç seçim;
   * zincir görevinde (iz, not doğrulama) hatasız bir tur.
   */
  const chain = (S) => level(S).n === 2 || level(S).n === 17; // zincir görevi: yanlışta baştan, yeni ipucuyla
  const need = (S) => (chain(S) ? ((S.wrongs[S.li] || 0) >= (level(S).n === 2 ? 3 : 2) ? 2 : 1) : choices(S) === 1 ? 3 + Math.min(3, Math.floor((S.wrongs[S.li] || 0) / 3)) : 3 + ((S.wrongs[S.li] || 0) >= 4 ? 1 : 0));
  const litterNow = (S) => layout(S).sort[Math.min(S.sorted, LITTER.length - 1)];

  function attempt(S, stepId, correct, errorCode, response) {
    if (correct && S.hint === 0 && !chain(S) && (!level(S).task || real(step(S)))) S.clean += 1;
    else if (!correct) S.clean = 0;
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
    S.done_work = []; S.said = []; S.last = null; S.step = 0; S.sorted = 0; S.back = null; S.asked = 0; S.drill = 0; S.more = null; S.alt = false;
    S.stage = level(S).task ? stageFor(S) : S.li === 3 ? 'tool' : 'find';
    S.round += 1;
    if (hint) emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint });
  }
  function startLevel(S, li) {
    S.li = li; S.vi = 0; S.step = 0; S.clean = 0; S.sorted = 0; S.back = null; S.asked = 0; S.drill = 0; S.more = null; S.alt = false; S.stage = 'intro'; S.hint = 0; S.glow = false; S.done_work = []; S.said = []; S.last = null; S.round += 1;
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
  }

  function judge(S, ok, stepId, code, response, key, vars) {
    attempt(S, stepId, ok, code, response);
    S.last = { ok, key, vars: vars || {}, code: ok ? null : code };
    S.back = ok ? null : S.stage;
    S.stage = ok ? 'right' : 'wrong';
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CAMP, PROBLEMS, BINS, TOOLS, FIX, TASKS, step, steps, whoOf, sentence,
    level, variant, layout, candidates, target, taskId, choices, need, chain, LITTER, BIN_OF, litterNow, sentenceText, diagnose, drills, SITE_DECOYS,
    /** Kayıttan dönüş: sağlam kısım korunur, bozuk kısım o bölümün başından kurulur; hiç sağlam şey yoksa null. */
    restoreState(snap, fresh) {
      if (!snap || typeof snap !== 'object' || !Array.isArray(snap.order) || !Number.isInteger(snap.li) || snap.li < 0 || snap.li >= LEVELS.length) return null;
      const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
      const list = (x) => Array.isArray(x);
      const good = (o, i) => list(o) && o.length === LEVELS[i].variants.length && LEVELS[i].variants.every((v) => o.includes(v));
      const order = LEVELS.map((_, i) => (good(snap.order[i], i) ? snap.order[i].slice() : fresh.order[i]));
      const num = (x) => Number.isInteger(x) && x >= 0;
      const STAGES = ['intro', 'find', 'tool', 'do', 'bin', 'tell', 'right', 'wrong', 'done'];
      const whole = (snap.ver === 5 || ((snap.ver === 2 || snap.ver === 3 || snap.ver === 4) && (snap.li === 3 || snap.li === 4)) || (snap.ver === 4 && snap.li >= 5 && snap.li !== 16)) && good(snap.order[snap.li], snap.li) && STAGES.includes(snap.stage) && num(snap.vi) && num(snap.step) && num(snap.clean) && num(snap.sorted) && num(snap.round) && num(snap.hint)
        && list(snap.done_work) && list(snap.said) && list(snap.events) && list(snap.solved) && ((snap.stage !== 'right' && snap.stage !== 'wrong') || typeof snap.last?.key === 'string');
      const keep = { order, shuffleSeed: num(snap.shuffleSeed) ? snap.shuffleSeed : fresh.shuffleSeed, tried: obj(snap.tried), missed: obj(snap.missed), wrongs: obj(snap.wrongs), errors: obj(snap.errors),
        solved: list(snap.solved) ? snap.solved.filter((x) => typeof x === 'string') : [], done: snap.done === true && snap.stage === 'done', reading: snap.reading === true };
      if (whole) {
        const S = { ...fresh, ...snap, ...keep, ver: 5, events: [] };
        try {
          // eski kayıtta haber görevinin yarısı başka ipucuna geçmiş olabilir: görev notundan yeniden kurulur
          if (errand(S) && !['intro', 'done'].includes(S.stage)) {
            const all = steps(S);
            if (S.more === 'step') S.more = S.step >= all.length - 1 ? null : 'task';
            if (S.done_work.some((w, i) => !all[i]?.ans.includes(w)) || (S.more === 'task' && S.stage !== 'right')) { S.more = null; S.step = 0; S.done_work = []; S.said = []; S.back = null; S.last = null; S.stage = stageFor(S); }
          } const s = level(S).task ? step(S) : null; if (level(S).task && !s) return null; layout(S); RULES.actions(S); return S; } catch { /* aşağıda bölüm başından */ }
      }
      const S = { ...fresh, ...keep, events: [] };
      startLevel(S, snap.li); S.events = [];
      return S;
    },
    init(seed, t) {
      const S = {
        order: LEVELS.map((l) => shuffle(t, l.variants)), shuffleSeed: Math.floor(t.rand() * 1e9),
        li: 0, vi: 0, step: 0, stage: 'intro', hint: 0, done_work: [], said: [], last: null, round: 0,
        clean: 0, sorted: 0, back: null, asked: 0, drill: 0, more: null, alt: false, ver: 5, reading: false, tried: {}, missed: {}, wrongs: {}, glow: false, errors: {}, solved: [], events: [], done: false,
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
      else if (s === 'do') {
        for (const w of FIX[variant(S)].works) if (!S.done_work.includes(w)) add(w);
        if (!S.done_work.length) for (const p of SITE_DECOYS) if (p !== variant(S)) add(`try-${p}`);
      }
      else if (s === 'bin') for (const b of BINS) add(`bin-${b}`);
      else if (s === 'tell') {
        for (const i of layout(S).words) if (!S.said.includes(i)) add(`word-${i}`);
        if (S.said.length) add('undo');
        if (S.said.length === sentence(S).answer.length) add('say');
      } else if (s === 'right') add('next');
      else if (s === 'wrong') add('again');
      // Yardım: ilk iki bölümde istenince; sonraki bölümlerde yalnız o bölümde yanlış yapıldıysa.
      // bağımsız bölümlerde Türkçe yardım yok; sesli duyuruda 'yazıyı göster' de yardımdır
      // yardım hiçbir zaman kendiliğinden açılmaz: istenir. İlk bölümde iki kademeli (önce yer sözü, sonra eşya).
      if (S.asked < (lv.n === 1 ? 2 : 1) && ['find', 'tool', 'bin', 'tell'].includes(s) && lv.phase !== 'independent' && (lv.n <= 2 || lv.hidden || S.missed[S.li])) add('help');
      add('listen', { idle: true });
      // ses yoksa ya da kapalıysa sesli duyuru okunur: yardım sayılmaz, bölüm geçilebilir
      if (lv.hidden && !S.reading && ['find', 'tool', 'do', 'bin', 'tell'].includes(s)) add('nosound'); // boş eylem yalnız 'listen' (doğrulayıcı her adımda tek boş eylem ister)
      if (['find', 'tool', 'do', 'bin'].includes(s)) add('slow');
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen' || id === 'slow') return;
      if (id === 'nosound') { S.reading = true; return; }
      if (id === 'ready') { setup(S, false); return; }
      if (id === 'help') { S.asked += 1; S.hint = Math.max(1, S.hint); emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: 1 }); return; }
      const v = variant(S);
      if (level(S).task && (id.startsWith('take-') || id === 'say')) {
        const s = step(S), code = s.code;
        const advance = (key, vars) => {
          const last = S.step + 1 >= steps(S).length;
          // yanlıştan sonra haber görevi bir kez yardımla, bir kez de yeni notla yardımsız tamamlanır
          if (errand(S) && last && S.drill > 1) { S.drill = 1; S.more = 'task'; S.stage = 'right'; S.last = { ok: true, key, vars, code: null }; return; }
          if (!errand(S) && S.drill > 1) { S.drill -= 1; S.more = 'step'; S.stage = 'right'; S.last = { ok: true, key: 'fb.ok.again', vars, code: null }; return; }
          if (!errand(S) || last) S.drill = 0;
          if (S.step + 1 < steps(S).length) { S.step += 1; S.said = []; S.hint = 0; S.asked = 0; S.stage = stageFor(S); }
          else { S.stage = 'right'; S.last = { ok: true, key, vars, code: null }; if (chain(S)) S.clean += 1; }
        };
        const fail = (key, vars) => { S.back = S.stage; S.stage = 'wrong'; S.last = { ok: false, key, vars, code }; if (drills(S)) S.drill = 2; };
        if (id === 'say') {
          const ok = S.said.join(',') === s.answer.join(','), text = sentenceText(s.words, S.said);
          attempt(S, `say-${S.step + 1}`, ok, code, text);
          if (!ok) { const d = diagnose(s.words, s.answer, S.said); fail(d.kind === 'order' && level(S).n >= 6 && level(S).n <= 10 ? 'fb.miss.word.order' : `fb.miss.${d.kind}`, { text, bad: d.bad, good: d.good }); }
          else advance(`fb.ok.L${level(S).n}.${v}`, { text });
          return;
        }
        const pick = id.slice(5), ok = rightOf(S).includes(pick);
        attempt(S, `pick-${S.step + 1}`, ok, code, pick);
        if (!ok) { fail(`fb.miss.${code}`, { pick }); return; }
        S.done_work.push(pick);
        advance(`fb.ok.L${level(S).n}.${v}`, { pick });
        return;
      }
      if (id.startsWith('take-')) {
        const pick = id.slice(5), want = target(S);
        if (S.li === 2) judge(S, pick === want, 'problem', 'E_PROBLEM', pick, pick === want ? `fb.ok.${want}` : 'fb.miss.problem', { here: pick, want });
        else judge(S, pick === want, 'take', 'E_THING', pick, pick === want ? `fb.ok.${want}` : 'fb.miss.thing', { got: pick, want });
      } else if (id.startsWith('tool-')) {
        const tool = id.slice(5), ok = tool === FIX[v].tool;
        attempt(S, 'tool', ok, 'E_SOLUTION', tool);
        if (ok) { S.stage = 'do'; S.hint = 0; }
        else { S.back = S.stage; S.stage = 'wrong'; S.last = { ok: false, key: 'fb.miss.tool', vars: { got: tool, problem: v }, code: 'E_SOLUTION' }; }
      } else if (id.startsWith('bin-')) {
        const bin = id.slice(4), item = litterNow(S), ok = bin === BIN_OF[item];
        attempt(S, `bin-${S.sorted + 1}`, ok, 'E_BIN', `${item}>${bin}`);
        if (ok) { S.sorted += 1; S.hint = 0; if (S.sorted === LITTER.length) S.stage = 'tell'; }
        else { S.back = S.stage; S.stage = 'wrong'; S.last = { ok: false, key: 'fb.miss.bin', vars: { bin, item }, code: 'E_BIN' }; }
      } else if (id.startsWith('try-')) {
        const site = id.slice(4);
        attempt(S, 'site', false, 'E_SOLUTION', site);
        S.back = S.stage; S.stage = 'wrong'; S.last = { ok: false, key: 'fb.miss.site', vars: { here: site, problem: v }, code: 'E_SOLUTION' };
      } else if (FIX[v] && FIX[v].works.includes(id) && S.stage === 'do') {
        S.done_work.push(id);
        if (S.done_work.length === FIX[v].works.length) S.stage = v === 'litter' ? 'bin' : 'tell';
      } else if (id.startsWith('word-')) {
        const i = Number(id.slice(5));
        if (S.said.length < sentence(S).answer.length) S.said.push(i);
      } else if (id === 'undo') S.said.pop();
      else if (id === 'say') {
        const f = sentence(S), ok = S.said.join(',') === f.answer.join(','), text = sentenceText(f.words, S.said);
        const d = ok ? null : diagnose(f.words, f.answer, S.said);
        // cümlede yanlış yapıldıysa: aynı cümle yardımla, sonra yeni bir cümle yardımsız
        if (ok && S.drill > 1) { attempt(S, 'sentence', true, 'E_SENTENCE', text); S.drill = 1; S.more = 'alt'; S.stage = 'right'; S.last = { ok: true, key: 'fb.ok.sayAgain', vars: { text }, code: null }; }
        else { judge(S, ok, 'sentence', 'E_SENTENCE', text, ok ? `fb.ok.say.${S.alt ? 'alt' : v}` : `fb.miss.${d.kind}`, { text, bad: d?.bad, good: d?.good }); if (!ok) S.drill = 2; }
      } else if (id === 'again') {
        // iz sürme ve not görevinde yalnız kaçırılan adım, yeni bir ipucuyla yinelenir
        if (chain(S)) { const keep = S.clean; S.vi += 1; setup(S, false); S.clean = keep; }
        else if (errand(S) && S.back === 'find') {
          newErrand(S, 1);
          emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: 1 });
        } else if (drills(S) && !errand(S) && S.back) {
          S.vi += 1; S.stage = stageFor(S); S.back = null; S.said = []; S.done_work = S.done_work.slice(0, S.step); S.last = null; S.hint = 1; S.asked = 0; S.round += 1;
          emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: 1 });
        } else
        // yapılmış iş varsa yalnız yanlış adım yinelenir; bütün görev baştan başlamaz
        if (S.back && (S.step > 0 || S.sorted > 0 || S.done_work.length > 0 || S.back === 'tell')) {
          S.stage = S.back; S.back = null; S.said = []; S.last = null; S.hint = 1; S.round += 1;
          emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: 1 });
        } else { S.vi += 1; setup(S, true); }
      } else if (id === 'next') {
        if (S.more === 'task') { S.more = null; newErrand(S, 0); return; }
        if (S.more === 'step') { S.more = null; S.vi += 1; S.said = []; S.done_work = S.done_work.slice(0, S.step); S.hint = 0; S.asked = 0; S.last = null; S.round += 1; S.stage = stageFor(S); return; }
        if (S.more === 'alt') { S.more = null; S.alt = true; S.said = []; S.hint = 0; S.asked = 0; S.last = null; S.stage = 'tell'; return; }
        if (!drills(S) && S.clean < need(S)) { S.vi += 1; const keep = S.clean; setup(S, false); S.clean = choices(S) < 3 || chain(S) ? keep : 0; return; } // yeterince yardımsız doğru yok: yeni ipucu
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
      if (a.id.startsWith('bin-')) return k(a.id === `bin-${BIN_OF[litterNow(S)]}`);
      if (a.id.startsWith('try-')) return k(false);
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
      if (s === 'bin') return `bin-${BIN_OF[litterNow(S)]}`;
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
