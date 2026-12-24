// Renk Laboratuvarı kuralları: saf, tohumlu durum makinesi (DOM ve zaman yok).
// Tek bilim kuralı `look()`: bir yüzeyin göze dönen ışığı = gelen ışığın bileşenleri ∩ yüzeyin yansıttığı bileşenler.
// Görünüm (view3d.js) ve doğruluk aynı kuraldan çıkar. Boyalar idealleştirilmiştir (kırmızı taş yalnız kırmızıyı yansıtır).
(function () {
  'use strict';
  const G = 'G06-02-14-L0';
  // Bileşenler: [kırmızı, yeşil, mavi]
  const COLORS = { kirmizi: [1, 0, 0], yesil: [0, 1, 0], mavi: [0, 0, 1], beyaz: [1, 1, 1], siyah: [0, 0, 0], sari: [1, 1, 0], camgobegi: [0, 1, 1], eflatun: [1, 0, 1] };
  const BASIC = ['kirmizi', 'yesil', 'mavi'], LAMPS = ['kirmizi', 'yesil', 'mavi', 'beyaz'];
  // Tayf: yalnız adı geçen fener için hangi kalasın ışık aldığı. Beyaz ışıkta hepsi vardır.
  const BAND = ['kirmizi', 'turuncu', 'sari', 'yesil', 'mavi', 'mor'];
  const look = (surface, lamp) => COLORS[surface].map((x, i) => x * COLORS[lamp][i]);
  const nameOf = (rgb) => Object.keys(COLORS).find((k) => COLORS[k].every((x, i) => x === rgb[i]));
  const seen = (surface, lamp) => look(surface, lamp).some(Boolean);
  const amount = (surface, lamp) => COLORS[lamp].reduce((n, x, i) => n + (x && !COLORS[surface][i] ? 1 : 0), 0); // soğurulan bileşen sayısı

  const LEVELS = [
    { id: G + 1, phase: 'model', hints: 3, plan: [['path', { lamp: 'beyaz', rows: 2, intro: 'white' }], ['path', { lamp: 'kirmizi', rows: 2, intro: 'red' }]] },
    { id: G + 2, phase: 'guided', hints: 3, plan: [['path', { lamp: 'yesil', rows: 3 }], ['rays', { target: 'mavi', intro: 'rays' }], ['lamp', { mix: 1 }], ['prism', { intro: 'prism' }], ['ice', { lamp: 'beyaz', intro: 'ice' }]] },
    { id: G + 3, phase: 'independent', hints: 1, strict: true, plan: [['path', { lamp: 'mavi', rows: 4 }], ['rays', { pick: ['beyaz', 'siyah'] }], ['lamp', { mix: 3 }], ['planks', {}]] },
    { id: G + 4, phase: 'transfer', hints: 1, strict: true, plan: [['sign', {}], ['cape', {}], ['ice', { colored: true }]] },
  ];
  const ERROR_TO_LEVEL = { E_KEEPS_COLOR: G + 1, E_BLACK: G + 1, E_ONE_LAMP: G + 2, E_PRISM_ADDS: G + 2, E_BAND: G + 2, E_RAYS: G + 2, E_ABSORB: G + 2, E_SAME_COLOR: G + 1 };
  const MAX_RETEST = 2;

  // ---- tohumlu rastgelelik (mulberry32)
  function rand(s) { s.rs = (s.rs + 0x6d2b79f5) >>> 0; let t = s.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const pick = (s, a) => a[Math.floor(rand(s) * a.length)];
  function shuffle(s, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const level = (s) => LEVELS[s.li];
  const task = (s) => s.tasks[s.ti];
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });

  // ---- görev üretimi
  const make = {
    // Her sırada ışığı geri gönderen tek taş var: fener renginde ya da beyaz. Diğerleri ışığı tümüyle soğurur.
    path(s, o) {
      const dark = BASIC.filter((c) => c !== o.lamp), rows = [];
      const whites = new Set(shuffle(s, [...Array(o.rows).keys()]).slice(0, Math.floor(o.rows / 2)));
      for (let r = 0; r < o.rows; r++) {
        const good = o.lamp === 'beyaz' ? pick(s, BASIC) : whites.has(r) ? 'beyaz' : o.lamp;
        const rest = o.lamp === 'beyaz' ? ['siyah', 'siyah'] : r % 2 ? shuffle(s, dark) : [pick(s, dark), 'siyah'];
        rows.push(shuffle(s, [good, ...rest]));
      }
      return { lamp: o.lamp, rows, picks: rows.map(() => null), key: o.lamp + '-' + rows.map((r) => r.map((c) => c[0]).join('')).join('-') };
    },
    // Yoldaki BÜTÜN taşlar görünmeli. mix=1: tek renk + beyaz; mix=3: üç ayrı renk, yalnız beyaz ışık yeter.
    lamp(s, o) {
      const c = pick(s, BASIC), stones = o.mix === 1 ? shuffle(s, [c, 'beyaz', c]) : shuffle(s, [...shuffle(s, BASIC).slice(0, 2 + Math.floor(rand(s) * 2)), 'beyaz']);
      return { stones, options: o.mix === 1 ? BASIC.slice() : LAMPS.slice(), choice: null, key: stones.map((x) => x[0]).join('') };
    },
    prism: () => ({ options: LAMPS.slice(), choice: null, key: 'kopru' }),
    planks(s) { const lamp = pick(s, BASIC); return { lamp, on: [], key: lamp }; },
    rays(s, o) { const target = o.target || pick(s, o.pick); return { target, rays: [null, null, null], key: target }; },
    // Aynı üç buz, aynı ışık, üç ayrı örtü: en çok ışık soğuran örtü en çok ısınır.
    ice(s, o) {
      if (!o.colored) return { lamp: 'beyaz', options: shuffle(s, ['siyah', 'beyaz', 'kirmizi']), choice: null, key: 'beyaz' };
      const lamp = pick(s, BASIC), other = pick(s, BASIC.filter((c) => c !== lamp));
      return { lamp, options: shuffle(s, [lamp, 'beyaz', other]), choice: null, key: lamp + '-' + other };
    },
    // Baykuş gördüğünden ürker: pelerin bu ışıkta geriye ışık göndermemeli.
    cape(s) { const lamp = pick(s, BASIC), other = pick(s, BASIC.filter((c) => c !== lamp)); return { lamp, options: shuffle(s, [lamp, 'beyaz', other]), choice: null, key: lamp + '-' + other }; },
    // Beyaz tabelada iki ok: yanlış yolu gösteren okun rengindeki ışıkta o ok zeminle aynı görünür, öteki siyah kalır.
    sign(s) { const [bad, good] = shuffle(s, BASIC); return { bad, good, options: BASIC.slice(), choice: null, key: bad + '-' + good }; },
  };
  function build(s, kind, o, retest) {
    let t, guard = 0; do { t = make[kind](s, o); } while (guard++ < 30 && s.usedKeys.includes(kind + t.key));
    s.usedKeys.push(kind + t.key);
    return { kind, ...t, id: `${level(s).id}-${kind}-${t.key}${retest ? '-t' + retest : ''}`, opt: o, intro: retest ? null : o.intro || null, retest: !!retest, hinted: 0, tries: 0, slip: false, fail: null };
  }

  // ---- doğruluk
  const lampOk = (t, l) => t.stones.every((x) => seen(x, l));
  function correctOption(t, x) {
    if (t.kind === 'lamp') return lampOk(t, x);
    if (t.kind === 'prism') return x === 'beyaz';
    if (t.kind === 'ice') return amount(x, t.lamp) === Math.max(...t.options.map((c) => amount(c, t.lamp)));
    if (t.kind === 'cape') return !seen(x, t.lamp);
    if (t.kind === 'sign') return x === t.bad;
    return false;
  }
  const lit = (lamp) => BAND.map((c) => lamp === 'beyaz' || c === lamp);
  function ready(t) {
    if (t.kind === 'path') return t.picks.every((x) => x !== null);
    if (t.kind === 'rays') return t.rays.every((x) => x !== null);
    if (t.kind === 'planks') return t.on.length > 0;
    return t.choice !== null;
  }
  // Işık yandı: sonuç yalnız fizikten okunur.
  function judge(t) {
    if (t.kind === 'path') {
      for (let r = 0; r < t.rows.length; r++) { const c = t.rows[r][t.picks[r]]; if (!seen(c, t.lamp)) return { ok: false, code: c === 'siyah' ? 'E_BLACK' : 'E_KEEPS_COLOR', row: r, col: t.picks[r], surface: c, lamp: t.lamp }; }
      return { ok: true, lamp: t.lamp };
    }
    if (t.kind === 'rays') { const got = nameOf(t.rays); return { ok: got === t.target, code: 'E_RAYS', got, target: t.target }; }
    if (t.kind === 'planks') { const want = lit(t.lamp), ok = want.every((w, i) => w === t.on.includes(i)); return { ok, code: 'E_BAND', lamp: t.lamp, missing: !t.on.includes(BAND.indexOf(t.lamp)) }; }
    const ok = correctOption(t, t.choice), x = t.choice;
    if (t.kind === 'lamp') { const row = t.stones.findIndex((c) => !seen(c, x)), colors = new Set(t.stones.filter((c) => c !== 'beyaz')); return { ok, lamp: x, row, surface: t.stones[row], code: colors.size > 1 ? 'E_ONE_LAMP' : 'E_KEEPS_COLOR' }; }
    if (t.kind === 'prism') return { ok, lamp: x, code: 'E_PRISM_ADDS' };
    if (t.kind === 'ice') return { ok, lamp: t.lamp, surface: x, code: 'E_ABSORB' };
    if (t.kind === 'cape') return { ok, lamp: t.lamp, surface: x, code: 'E_KEEPS_COLOR' };
    return { ok, lamp: x, bad: t.bad, good: t.good, code: 'E_SAME_COLOR' };
  }
  const answerOf = (t) => (t.kind === 'path' ? t.picks.map((c, r) => t.rows[r][c]).join('.') : t.kind === 'rays' ? t.rays.join('') : t.kind === 'planks' ? t.on.slice().sort().map((i) => BAND[i]).join('.') : t.choice);

  function begin(s, li) {
    Object.assign(s, { li, ti: 0, tasks: [], done: false, retests: 0, errs: [], report: null });
    s.tasks = LEVELS[li].plan.map(([k, o]) => build(s, k, o));
    s.step = s.tasks[0].intro ? 'intro' : 'gate'; s.intro = 0;
    ev(s, 'level_started', { phase: level(s).phase });
  }
  function light(s) {
    const t = task(s), r = judge(t); t.tries += 1;
    ev(s, 'attempt', { taskId: t.id, stepId: t.kind, correct: r.ok, errorCode: r.ok ? null : r.code, hintLevel: t.hinted, response: answerOf(t) });
    if (r.ok) { t.fail = null; s.step = 'crossed'; s.result = r; return; }
    s.errs.push(r.code); s.step = 'missed'; s.result = r; t.fail = r;
    // Bağımsız bölümde takılan konu, farklı verili yeni bir geçitle yeniden ölçülür.
    if (!t.slip && level(s).strict && s.retests < MAX_RETEST) { s.retests += 1; s.tasks.push(build(s, t.kind, t.opt, s.retests)); }
    t.slip = true;
  }
  function back(s) { // yanlıştan sonra geçidin başına dön; ışığı geri göndermeyen seçim kalkar
    const t = task(s);
    if (t.kind === 'path') t.picks[t.fail.row] = null; else if (t.kind === 'rays') t.rays = [null, null, null]; else if (t.kind === 'planks') t.on = []; else t.choice = null;
    s.step = 'gate'; s.result = null;
  }
  function finish(s) {
    const lv = level(s), total = s.tasks.length, first = s.tasks.filter((t) => !t.slip && !t.hinted).length;
    const count = {}; for (const e of s.errs) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    const repair = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null;
    s.step = 'report'; s.result = null; s.report = { total, first, repair, code: s.errs[0] || null };
    if (lv.strict && first === total) s.mastered[lv.id] = true;
    s.completed[lv.id] = { first, total }; s.unlocked = Math.max(s.unlocked, Math.min(s.li + 1, LEVELS.length - 1));
    if (!lv.strict) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: total, tasksCorrect: total, tasksIndependentCorrect: lv.strict ? first : 0 });
    if (s.li === LEVELS.length - 1) s.done = true;
  }
  function init(seed) { const s = { seed, rs: Math.imul(seed, 2654435761) >>> 0, events: [], usedKeys: [], unlocked: 0, mastered: {}, completed: {} }; begin(s, 0); return s; }

  const INTRO = { white: 2, red: 3, rays: 2, prism: 1, ice: 2 };
  const optType = (t) => (t.kind === 'ice' || t.kind === 'cape' ? 'cloth' : 'lamp');
  function actions(s) {
    const ids = [], t = task(s);
    if (s.step === 'intro') ids.push('next');
    if (s.step === 'gate') {
      if (t.kind === 'path') t.rows.forEach((row, r) => row.forEach((_, c) => ids.push(`stone-${r}-${c}`)));
      else if (t.kind === 'rays') [0, 1, 2].forEach((i) => ids.push(`ray-${i}-1`, `ray-${i}-0`));
      else if (t.kind === 'planks') BAND.forEach((_, i) => ids.push('plank-' + i));
      else t.options.forEach((x) => ids.push(`${optType(t)}-${x}`));
      if (ready(t)) ids.push('submit');
      if (t.hinted < level(s).hints) ids.push('hint');
    }
    if (s.step === 'missed') ids.push('retry');
    if (s.step === 'crossed') ids.push('run');
    if (s.step === 'report') { if (s.li + 1 < LEVELS.length) ids.push('onward'); if (s.report.repair && s.report.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  function apply(s, a) {
    const [k, x, y] = a.id.split('-'), t = task(s); s.events = [];
    if (k === 'listen') return;
    if (k === 'next') { s.intro += 1; if (s.intro >= INTRO[t.intro]) { s.step = 'gate'; s.intro = 0; } }
    else if (k === 'stone') t.picks[+x] = t.picks[+x] === +y ? null : +y;
    else if (k === 'ray') t.rays[+x] = +y;
    else if (k === 'plank') t.on = t.on.includes(+x) ? t.on.filter((i) => i !== +x) : [...t.on, +x];
    else if (k === 'lamp' || k === 'cloth') t.choice = x;
    else if (k === 'submit') light(s);
    else if (k === 'hint') { t.hinted += 1; ev(s, 'hint_used', { taskId: t.id, hintLevel: t.hinted }); }
    else if (k === 'retry') back(s);
    else if (k === 'run') { s.result = null; if (s.ti + 1 >= s.tasks.length) finish(s); else { s.ti += 1; s.step = task(s).intro ? 'intro' : 'gate'; s.intro = 0; } }
    else begin(s, k === 'onward' ? s.li + 1 : k === 'again' ? s.li : k === 'repair' ? LEVELS.findIndex((l) => l.id === s.report.repair) : +x);
  }
  function expected(s) {
    const t = task(s);
    if (s.step !== 'gate') return { intro: 'next', missed: 'retry', crossed: 'run', report: s.li + 1 < LEVELS.length ? 'onward' : 'again' }[s.step];
    if (t.kind === 'path') { const r = t.rows.findIndex((row, i) => t.picks[i] === null || !seen(row[t.picks[i]], t.lamp)); return r < 0 ? 'submit' : `stone-${r}-${t.rows[r].findIndex((c) => seen(c, t.lamp))}`; }
    if (t.kind === 'rays') { const i = t.rays.findIndex((v, j) => v !== COLORS[t.target][j]); return i < 0 ? 'submit' : `ray-${i}-${COLORS[t.target][i]}`; }
    if (t.kind === 'planks') { const want = lit(t.lamp), i = want.findIndex((w, j) => w !== t.on.includes(j)); return i < 0 ? 'submit' : 'plank-' + i; }
    if (t.choice !== null && correctOption(t, t.choice)) return 'submit';
    return `${optType(t)}-${t.options.find((x) => correctOption(t, x))}`;
  }
  function solve(state) { const s = JSON.parse(JSON.stringify(state)), route = []; while (!s.done && route.length < 400) { const id = expected(s); if (!actions(s).some((a) => a.id === id)) throw new Error(`${level(s).id}: ${id}`); route.push(id); apply(s, { id }); } return route; }
  function tags(s, a) {
    const [k, x, y] = a.id.split('-'), t = task(s), tag = (n, ok) => [`K${n}:${ok ? 'follow' : 'violate'}`];
    if (k === 'stone') return tag(1, seen(t.rows[+x][+y], t.lamp));
    if (k === 'plank') return tag(3, lit(t.lamp)[+x] !== t.on.includes(+x));
    if (k === 'lamp' || k === 'cloth') return tag({ lamp: 1, prism: 3, ice: 4, cape: 1, sign: 5 }[t.kind], correctOption(t, x));
    if (k === 'ray') return tag(2, +y === COLORS[t.target][+x]);
    return [];
  }
  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, COLORS, BAND, INTRO, look, seen, nameOf, amount, lit, init, actions, apply, level, task, judge, ready, expected, solve, tags, optType,
    step: (s) => ({ kind: s.step === 'gate' ? task(s).kind : s.step }),
    phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'report' ? 0.97 : s.ti / s.tasks.length)) / LEVELS.length)),
    structureWitness: () => ({ version: 1, fill: 1, routes: [1, 2, 3].map((seed) => ({ seed, actions: solve(init(seed)) })) }),
    goodActions: (s) => new Set([expected(s)]),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; begin(s, i); return true; },
  };
})();
