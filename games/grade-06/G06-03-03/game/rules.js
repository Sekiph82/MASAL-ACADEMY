// Saf kurallar: hangi sözcük yutulur, hangi leke yakalanır, ne öğrenildi. Yürüyüş ve kovalama labirent.js'tedir.
(() => {
  'use strict';
  const C = window.KE_CONTENT, { ITEMS, GLOSS, HINT, LEVELS, ERROR_TO_LEVEL, put } = C;
  const SLOTS = window.KE_MAZE.MAPS.map((m) => m.slots.length);
  const INDEP = new Set(['independent', 'transfer']);
  const NEED = 3; // bağımsız bölümlerde dört ilk denemeden en az üçü
  const level = (s) => LEVELS[s.li];
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  function rng(...n) { let a = n.reduce((h, x) => Math.imul(h ^ (x + 0x9e3779b9), 0x85ebca6b) >>> 0, 7) >>> 0; const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r(); r(); return { r, shuffle: (l) => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; } }; }
  const parse = (t) => { const [item, kind] = t.split(':'); return { item, kind }; };
  const cur = (s) => { const t = s.tasks[s.ti]; return t && { ...t, ...ITEMS[t.item], id: `${level(s).id}-${t.item}-${t.kind}`, right: ITEMS[t.item][t.kind] }; };

  function begin(s, li) {
    const lv = LEVELS[li], v = (s.visits[lv.id] = (s.visits[lv.id] || 0) + 1), R = rng(s.seed, li + 1, v), set = lv.sets[(s.seed + v) % lv.sets.length];
    // Karışık bölüm: iki eş, iki zıt; her madde bir kez. Yanlıştan sonra aynı türden, sorulmamış bir madde eklenir.
    let tasks, spare;
    if (set.mix) { const it = R.shuffle(set.items); tasks = it.map((x, i) => `${x}:${i % 2 ? 'ant' : 'syn'}`); spare = it.map((x, i) => `${x}:${i % 2 ? 'syn' : 'ant'}`); }
    else { tasks = set.shuffle ? R.shuffle(set.tasks) : set.tasks.slice(); spare = set.spare || []; }
    Object.assign(s, { li, map: lv.map, items: set.items, tasks: tasks.map(parse), spare, ti: 0, li0: 0, step: 'lesson', board: [], labels: [], tried: [], note: null, praise: null, hint: 0, hinted: false, missed: false, firstRight: 0, right: 0, indep: 0, wrong: [], eaten: [], result: null, deal: 0 });
    deal(s); s.step = 'lesson'; ev(s, 'level_started', { phase: lv.phase }); // her bölüm kendi kartıyla başlar
  }
  // Koridora sözcük dağıt: doğru + zıt + yakın + (aktarımda) öbür anlamın sözcüğü, kalanı bölümün öteki sözcükleri. Duran sözcük yerinde kalır.
  function deal(s) {
    const lv = level(s), t = cur(s), R = rng(s.seed, s.li + 31, s.visits[lv.id], ++s.deal), it = ITEMS[t.item];
    const all = [...new Set(s.items.flatMap((x) => ['syn', 'ant', 'near', 'sense'].map((k) => ITEMS[x][k])).filter(Boolean))];
    const same = (w) => !!it.not?.includes(w) || Object.values(ITEMS).some((x) => x.t === t.t && x !== it && (x.syn === w)); // aynı sözcüğün öbür anlamındaki eşi karışıklık yaratmasın
    s.tried = []; s.note = null;
    if (t.kind === 'ant') {
      const must = [it.ant, it.sense, it.syn, it.near].filter(Boolean), extra = R.shuffle(all.filter((w) => !must.includes(w) && w !== it.t && !same(w)));
      s.labels = R.shuffle([...must, ...extra].slice(0, 4)); s.board = []; s.step = 'lens'; return;
    }
    const must = [it.syn, it.ant, it.near, it.sense].filter(Boolean), keep = s.board.filter((b) => !s.eaten.includes(b.w));
    const pool = [...must, ...keep.map((b) => b.w).filter((w) => !must.includes(w) && !same(w)), ...R.shuffle(all.filter((w) => !must.includes(w) && !s.eaten.includes(w) && !same(w)))];
    const words = [...new Set(pool)].filter((w) => w !== it.t).slice(0, lv.words), used = new Set(), out = [];
    for (const w of words) { const b = keep.find((x) => x.w === w); if (b) { out.push(b); used.add(b.slot); } }
    const free = R.shuffle([...Array(SLOTS[s.map]).keys()].filter((i) => !used.has(i)));
    for (const w of R.shuffle(words.filter((x) => !out.some((b) => b.w === x)))) out.push({ w, slot: free.pop() });
    s.board = out.sort((a, b) => a.slot - b.slot); s.labels = []; s.step = 'syn';
  }
  function init(seed) { const s = { seed: seed || 1, visits: {}, completed: {}, mastered: {}, unlocked: 0, events: [], done: false }; begin(s, 0); return s; }
  const options = (s) => (s.step === 'syn' ? s.board.map((b) => b.w) : s.step === 'ant' ? s.labels : []);
  function actions(s) {
    const ids = [];
    if (s.step === 'lesson') ids.push('learn');
    if (s.step === 'syn') s.board.forEach((b, i) => { if (!s.tried.includes(b.w)) ids.push('word-' + i); });
    if (s.step === 'lens') ids.push('lens');
    if (s.step === 'ant') s.labels.forEach((w, i) => { if (!s.tried.includes(w)) ids.push('blot-' + i); });
    if ((s.step === 'syn' || s.step === 'ant') && !s.hint) ids.push('hint');
    if (s.step !== 'end' && !(s.step === 'lesson' && !s.li0)) ids.push('restart');
    if (s.step === 'end') { if (s.unlocked > s.li && s.li + 1 < LEVELS.length) ids.push('onward'); if (s.result.repair && s.result.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  function judge(s, w) {
    const t = cur(s), it = ITEMS[t.item];
    if (w === t.right) return null;
    if (w === it.sense) return 'E_SENSE';
    if (t.kind === 'syn' && w === it.ant) return 'E_OPPOSITE';
    if (t.kind === 'ant' && w === it.syn) return 'E_SAME';
    return w === it.near ? 'E_NEAR' : 'E_OTHER';
  }
  function pick(s, w) {
    const lv = level(s), t = cur(s), err = judge(s, w), hintLevel = Math.max(lv.help && (lv.help === 2 || t.kind === 'syn') ? 1 : 0, s.hinted ? 1 : 0);
    ev(s, 'attempt', { taskId: t.id, stepId: 'pick', correct: !err, errorCode: err, hintLevel, response: w });
    if (err) {
      s.tried.push(w); s.wrong.push(err); s.note = { w, err, item: t.item, kind: t.kind };
      if (!s.missed && INDEP.has(lv.phase) && s.tasks.length < lv.n + 2) { const i = s.spare.findIndex((x) => x.endsWith(':' + t.kind)), n = s.spare[i >= 0 ? i : 0]; if (n) { s.spare = s.spare.filter((x) => x !== n); s.tasks.push({ ...parse(n), retest: true }); } }
      s.missed = true; return;
    }
    s.praise = { w, item: t.item, kind: t.kind }; s.eaten.push(w); s.right += 1;
    if (!s.missed && !t.retest) s.firstRight += 1;
    if (!s.missed && !hintLevel) s.indep += 1;
    s.ti += 1; s.hint = 0; s.hinted = false; s.missed = false;
    if (s.ti < s.tasks.length) deal(s); else finish(s);
  }
  function finish(s) {
    const lv = level(s), n = s.tasks.length, indep = INDEP.has(lv.phase), pass = !indep || s.firstRight >= NEED, count = {};
    for (const e of s.wrong) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    s.step = 'end'; s.note = null; s.board = []; s.labels = [];
    s.result = { first: s.firstRight, base: lv.n, pass, repair: Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null };
    s.completed[lv.id] = { first: s.firstRight, base: lv.n };
    if (indep && !s.wrong.length && s.indep === n) s.mastered[lv.id] = true;
    // Üçüncü başarısız bitirişte yol açılır (yarıda baştan başlatmak sayılmaz): kimse kilitli kalmaz; yıldız yine hatasız bağımsız çözüm ister.
    s.fails = s.fails || {}; if (!pass) s.fails[lv.id] = (s.fails[lv.id] || 0) + 1;
    if ((pass || s.fails[lv.id] >= 3) && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: n, tasksCorrect: s.right, tasksIndependentCorrect: indep ? s.indep : 0 });
    if (lv.phase === 'transfer' && pass) s.done = true;
  }
  function start(s, li) { const e = s.events; s.done = false; s.events = []; begin(s, li); s.events = e.concat(s.events); }
  function apply(s, a) {
    const k = a.id, n = Number(k.split('-')[1]); s.events = []; s.praise = null;
    if (k === 'listen') return;
    if (k !== 'hint') s.note = null;
    if (k === 'learn') { s.li0 += 1; if (s.li0 >= level(s).intro) s.step = cur(s).kind === 'ant' ? 'lens' : 'syn'; return; }
    if (k === 'hint') { s.hint = 1; s.hinted = true; ev(s, 'hint_used', { taskId: cur(s).id, hintLevel: 1 }); return; }
    if (k === 'lens') { s.step = 'ant'; return; }
    if (k.startsWith('word-')) return pick(s, s.board[n].w);
    if (k.startsWith('blot-')) return pick(s, s.labels[n]);
    if (k.startsWith('level-')) return start(s, n);
    if (k === 'onward') return start(s, s.li + 1);
    if (k === 'again' || k === 'restart') return start(s, s.li);
    if (k === 'repair') return start(s, LEVELS.findIndex((l) => l.id === s.result.repair));
  }
  function expected(s) {
    if (s.step === 'lesson') return 'learn';
    if (s.step === 'syn') return 'word-' + s.board.findIndex((b) => b.w === cur(s).right);
    if (s.step === 'lens') return 'lens';
    if (s.step === 'ant') return 'blot-' + s.labels.indexOf(cur(s).right);
    return s.unlocked > s.li && s.li + 1 < LEVELS.length ? 'onward' : 'again';
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 200) { const a = expected(s); if (!actions(s).some((x) => x.id === a)) throw new Error(`${s.step}: ${a}`); route.push(a); apply(s, { id: a }); }
    return route;
  }
  // Yanlış sözcüğün açıklaması: sözcük cümlede denenir, sonra neden uymadığı söylenir. Doğru cevap söylenmez.
  function explain(n) {
    const it = ITEMS[n.item], tryout = put(n.item, n.w), g = GLOSS[n.w];
    return { tryout, err: n.err, gloss: g, why: n.err === 'E_SENSE' ? it.why : null, target: it.t, w: n.w };
  }
  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, ITEMS, GLOSS, HINT, NEED, init, actions, apply, level, cur, options, judge, solve, expected, explain, put,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'end' ? 0.95 : s.ti / s.tasks.length)) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; start(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
    tags(s, a) {
      const w = a.id.startsWith('word-') ? s.board[Number(a.id.slice(5))]?.w : a.id.startsWith('blot-') ? s.labels[Number(a.id.slice(5))] : null; if (!w) return [];
      return [`K${level(s).phase === 'transfer' ? 3 : a.id[0] === 'w' ? 1 : 2}:${judge(s, w) ? 'violate' : 'follow'}`];
    },
  };
})();
