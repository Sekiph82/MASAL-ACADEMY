// Saf kurallar (DOM ve Phaser yok). Bütün ağırlıklar binde birlik kg cinsinden TAM SAYIDIR: 0,3 kg = 300.
// İki meyve yalnız oyuncu ikisini de gösterince ve ağırlıkları eşitse birleşir; temas hiçbir şey birleştirmez.
(() => {
  'use strict';
  const MAX = 9; // kasada en çok bu kadar meyve; fazlasını manav alır (yenilgi yok)
  const LEVELS = [
    { id: 'G06-01-09-L01', phase: 'model', cards: 2, help: 2, kinds: ['d', 'z', 'f'], orders: [[400, 'd'], [60, 'f']] },
    { id: 'G06-01-09-L02', phase: 'guided', cards: 1, help: 1, kinds: ['d', 'z', 'f', 'w', 'h'], orders: [[800, 'w'], [500, 'h']] },
    { id: 'G06-01-09-L03', phase: 'independent', cards: 1, help: 0, kinds: ['d', 'z', 'zz', 'f', 'w', 'h'], pool: [600, 240, 1200, 80, 360, 200, 40, 520], n: 3, need: 2, slips: 3 },
    { id: 'G06-01-09-L04', phase: 'transfer', cards: 1, help: 0, kinds: ['d', 'z', 'f', 'w'], basket: true, n: 2, need: 2, slips: 2 },
  ];
  // Aktarım sepetleri: tek meyve yetmez, birkaç meyve tartıda toplanır. Her listede istenen toplama giden TEK yol vardır (test denetler).
  const BASKETS = [
    { v: 305, k: 'w', sol: [300, 5], extra: [30, 50, 500, 3] },
    { v: 1040, k: 'd', sol: [1000, 40], extra: [400, 4, 100, 14] },
    { v: 620, k: 'f', sol: [600, 20], extra: [60, 200, 2, 6] },
    { v: 235, k: 'w', sol: [200, 30, 5], extra: [300, 3, 50, 20] },
    { v: 508, k: 'f', sol: [500, 8], extra: [50, 80, 5, 800] },
    { v: 1203, k: 'w', sol: [1000, 200, 3], extra: [20, 30, 100, 2000] },
  ];
  const INDEP = new Set(['independent', 'transfer']);
  const ERROR_TO_LEVEL = { E_PLACE: 'G06-01-09-L01', E_OTHER: 'G06-01-09-L01', E_PART: 'G06-01-09-L02', E_SUM: 'G06-01-09-L04' };

  // --- sayı yazımları (yalnız tam sayı aritmetiği)
  const dec = (t, places = 0) => {
    let f = String(t % 1000).padStart(3, '0').replace(/0+$/, '');
    while (f.length < places) f += '0';
    return String(Math.floor(t / 1000)) + (f ? ',' + f : '');
  };
  const den = (t) => (t % 100 === 0 ? 10 : t % 10 === 0 ? 100 : 1000);
  const NAMES = { 10: 'onda birlik', 100: 'yüzde birlik', 1000: 'binde birlik' };
  const fraction = (t) => ({ n: t / (1000 / den(t)), d: den(t) });
  const words = (t) => {
    if (t >= 1000) return `${Math.floor(t / 1000)} tam` + (t % 1000 ? ` ${words(t % 1000)}` : '');
    const q = fraction(t);
    return `${q.n} ${NAMES[q.d]}`;
  };
  // [birler, onda birler, yüzde birler, binde birler]
  const digits = (t) => [Math.floor(t / 1000), Math.floor(t / 100) % 10, Math.floor(t / 10) % 10, t % 10];
  // Meyve etiketi: k = yazım türü. 'h' yüzlük kart (görünüm kareleri boyar).
  function write(t, k) {
    const places = dec(t).split(',')[1]?.length || 0;
    if (k === 'z') return dec(t, Math.min(3, places + 1));
    if (k === 'zz') return dec(t, 3);
    if (k === 'f') { const q = fraction(t); return `${q.n}/${q.d}`; }
    if (k === 'w') return words(t);
    if (k === 'h') return `${t / 10}/100`;
    return dec(t);
  }
  const fits = (t, k) => (k === 'h' ? t < 1000 && t % 10 === 0 : k === 'z' ? (dec(t).split(',')[1]?.length || 0) < 3 : k === 'zz' ? t % 100 === 0 : true);

  function hash(...n) { let a = n.reduce((h, x) => Math.imul(h ^ (x + 0x9e3779b9), 0x85ebca6b) >>> 0, 11) >>> 0; a ^= a >>> 15; a = Math.imul(a, 0x2c1b3c6d) >>> 0; a ^= a >>> 13; return (Math.imul(a, 0x297a2d39) >>> 0); }
  const roll = (s, n) => hash(s.seed, s.li, s.visits[LEVELS[s.li].id] || 0, ++s.rolls) % n;
  const shuffle = (s, list) => { const o = list.slice(); for (let i = o.length - 1; i > 0; i--) { const j = roll(s, i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };

  const level = (s) => LEVELS[s.li];
  const order = (s) => s.tasks[s.ti] || null;
  const item = (s, id) => s.items.find((x) => x.id === id);
  const held = (s) => s.items.find((x) => x.held);
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  const taskId = (s) => `${level(s).id}-${order(s).v}-${order(s).k}${order(s).retest ? '-r' : ''}`;

  // Yazım türü seç: siparişin yazımı ile aynı görünmesin, aynı ağırlıktaki meyvelerle de mümkünse aynı olmasın.
  function kindFor(s, t) {
    const lv = level(s), o = order(s);
    let ks = lv.kinds.filter((k) => fits(t, k));
    if (o && t === o.v && ks.length > 1) ks = ks.filter((k) => write(t, k) !== write(o.v, o.k));
    const used = new Set(s.items.filter((x) => x.t === t).map((x) => write(t, x.k)));
    const fresh = ks.filter((k) => !used.has(write(t, k)));
    const list = fresh.length ? fresh : ks.length ? ks : ['d'];
    return list[roll(s, list.length)];
  }
  function make(s, t, extra) {
    const x = { id: s.nextId++, t, k: kindFor(s, t), sp: level(s).basket || INDEP.has(level(s).phase) ? roll(s, 8) : hash(t) % 8, ...extra };
    s.items.push(x);
    return x;
  }
  // Tahterevalli ikizi: aynı rakam, başka basamak (0,3 ↔ 0,03).
  const twin = (w) => (w % 10 === 0 && w / 10 >= 5 ? w / 10 : w * 10);
  const chain = (v) => [v / 4, v / 2, v];
  const chainSum = (s, v) => s.items.filter((x) => chain(v).includes(x.t)).reduce((a, x) => a + x.t, 0);
  // Manavın verdiği meyve: kasadakiler istenen ağırlığa yetmiyorsa eksik parça, arada bir basamak ikizi.
  function deal(s) {
    const v = order(s).v, sum = chainSum(s, v);
    s.deals += 1;
    const half = v / 2, quarter = v / 4;
    const odd = (w) => s.items.filter((x) => x.t === w).length % 2 === 1;
    let t;
    if (sum >= v || s.deals % 3 === 0) t = twin(roll(s, 2) ? half : quarter);
    else if (odd(quarter)) t = quarter;
    else if (odd(half) && v - sum >= half) t = half;
    else t = v - sum >= half && roll(s, 2) ? half : quarter;
    make(s, t, { held: true });
  }
  // Sipariş gelir gelmez kasada karar verilecek bir şeyler olsun.
  function stock(s) {
    const v = order(s).v;
    const have = (w) => s.items.filter((x) => x.t === w).length;
    // Kasada kalan meyve yeni siparişin yazımıyla aynı görünüyorsa etiketi başka yazıma döner.
    for (const x of s.items) if (x.t === v && write(x.t, x.k) === write(v, order(s).k)) x.k = kindFor(s, x.t);
    if (!s.items.length) for (const t of shuffle(s, [v / 2, v / 4, twin(v / 2)])) make(s, t);
    else if (!have(twin(v / 2)) && !have(twin(v / 4))) make(s, twin(v / 2));
    trim(s);
    if (!held(s)) deal(s);
  }
  // Dolu kasa: manav en üstteki (en son konan) işe yaramayan meyveleri alır.
  function trim(s) {
    const crate = s.items.filter((x) => !x.held);
    if (crate.length <= MAX) return;
    const v = order(s).v, gone = new Set();
    const newest = crate.slice().reverse();
    for (const x of newest) if (crate.length - gone.size > MAX - 3 && !chain(v).includes(x.t)) gone.add(x.id);
    for (const x of newest) if (crate.length - gone.size > MAX) gone.add(x.id);
    s.items = s.items.filter((x) => !gone.has(x.id));
    if (gone.has(s.sel)) s.sel = null;
    s.last = { type: 'cleared', ids: [...gone] };
  }

  function basket(s) {
    const o = order(s), b = BASKETS.find((x) => x.v === o.v);
    s.items = []; s.scale = [];
    for (const t of shuffle(s, [...b.sol, ...b.extra])) make(s, t);
  }

  function begin(s, li) {
    const lv = LEVELS[li];
    s.li = li; s.visits[lv.id] = (s.visits[lv.id] || 0) + 1; s.rolls = 0;
    let tasks;
    if (lv.basket) {
      const all = shuffle(s, BASKETS);
      tasks = all.slice(0, lv.n).map((b) => ({ v: b.v, k: b.k })); s.spare = all.slice(lv.n).map((b) => ({ v: b.v, k: b.k }));
    } else if (lv.pool) {
      const all = shuffle(s, lv.pool), ks = shuffle(s, ['w', 'f', 'z', 'd', 'zz', 'h']);
      const pick = (v, i) => { const k = ks[i % ks.length]; return { v, k: fits(v, k) ? k : 'w' }; };
      tasks = all.slice(0, lv.n).map(pick); s.spare = all.slice(lv.n).map((v, i) => pick(v, i + lv.n));
    } else { tasks = lv.orders.map(([v, k]) => ({ v, k })); s.spare = []; }
    Object.assign(s, { tasks, ti: 0, li0: 0, step: 'lesson', items: [], scale: [], sel: null, note: null, praise: null, last: null, hint: 0, hinted: false, missed: false, clean: 0, right: 0, indep: 0, wrong: [], result: null, deals: 0 });
    open(s); s.step = 'lesson';
    ev(s, 'level_started', { phase: lv.phase });
  }
  function open(s) {
    s.sel = null; s.hint = 0; s.hinted = false; s.missed = false;
    if (level(s).basket) { s.step = 'basket'; basket(s); } else { s.step = 'play'; stock(s); }
  }
  function init(seed) {
    const s = { seed: seed || 1, visits: {}, completed: {}, mastered: {}, unlocked: 0, events: [], done: false, nextId: 1 };
    begin(s, 0);
    return s;
  }

  function actions(s) {
    const ids = [];
    if (s.step === 'lesson') ids.push('learn');
    if (s.step === 'play') {
      for (const x of s.items) ids.push('f-' + x.id);
      if (held(s)) ids.push('crate');
      if (s.sel !== null) ids.push('scale');
    }
    if (s.step === 'basket') { for (const x of s.items) ids.push('f-' + x.id); if (s.scale.length) ids.push('bell'); }
    if ((s.step === 'play') && level(s).help === 1 && !s.hint) ids.push('hint');
    if (s.step === 'end') { if (s.unlocked > s.li && s.li + 1 < LEVELS.length) ids.push('onward'); if (s.result.repair && s.result.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  // Yanlışın türü: aynı rakamlar başka basamakta mı, yoksa başka bir ağırlık mı?
  const shifted = (a, b) => a !== b && [10, 100, 1000].some((m) => a * m === b || b * m === a);
  const judgeMerge = (a, b) => (a === b ? null : shifted(a, b) ? 'E_PLACE' : 'E_OTHER');
  const judgeScale = (t, v) => (t === v ? null : shifted(t, v) ? 'E_PLACE' : t === v / 2 || t === v / 4 ? 'E_PART' : 'E_OTHER');
  function judgeBasket(s) {
    const o = order(s), sol = BASKETS.find((b) => b.v === o.v).sol, on = s.scale.map((id) => item(s, id).t);
    if (on.reduce((a, b) => a + b, 0) === o.v) return null;
    return on.some((t) => !sol.includes(t) && sol.some((w) => shifted(t, w) && !on.includes(w))) ? 'E_PLACE' : 'E_SUM';
  }

  const hintLevel = (s) => (level(s).help === 2 || s.hinted ? 1 : 0);
  function attempt(s, stepId, err, response) {
    ev(s, 'attempt', { taskId: taskId(s), stepId, correct: !err, errorCode: err, hintLevel: hintLevel(s), response });
    if (!err) return;
    s.wrong.push(err);
    const lv = level(s);
    if (!s.missed && INDEP.has(lv.phase) && s.tasks.filter((t) => t.retest).length < 2 && s.spare.length) s.tasks.push({ ...s.spare.shift(), retest: true });
    s.missed = true;
  }
  function served(s) {
    s.right += 1;
    if (!s.missed) s.clean += 1;
    if (!s.missed && !hintLevel(s)) s.indep += 1;
    s.ti += 1;
    if (s.ti < s.tasks.length) open(s); else finish(s);
  }
  function finish(s) {
    const lv = level(s), n = s.tasks.length, indep = INDEP.has(lv.phase);
    const pass = !indep || (s.clean >= lv.need && s.wrong.length <= lv.slips), count = {};
    for (const e of s.wrong) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    s.step = 'end'; s.items = []; s.scale = []; s.sel = null;
    s.result = { clean: s.clean, total: n, pass, repair: Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null };
    s.completed[lv.id] = { clean: s.clean, total: n };
    if (indep && !s.wrong.length && s.indep === n) s.mastered[lv.id] = true;
    // Üçüncü gelişte yol açılır: kimse kilitli kalmaz; ustalık yıldızı yine hatasız bağımsız çözüm ister.
    if ((pass || s.visits[lv.id] >= 3) && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: n, tasksCorrect: s.right, tasksIndependentCorrect: indep ? s.indep : 0 });
    if (lv.phase === 'transfer' && pass) s.done = true;
  }
  function start(s, li) { const e = s.events; s.done = false; s.events = []; begin(s, li); s.events = e.concat(s.events); }

  function merge(s, a, b) {
    const err = judgeMerge(a.t, b.t);
    attempt(s, 'merge', err, `${a.t}+${b.t}`);
    s.sel = null;
    if (err) { s.note = { type: 'merge', err, a: { t: a.t, k: a.k }, b: { t: b.t, k: b.k } }; s.last = { type: 'bounce', ids: [a.id, b.id] }; return; }
    const usedHeld = a.held || b.held;
    s.items = s.items.filter((x) => x !== a && x !== b);
    // Yeni meyve ikinci gösterilenin yerinde doğar; havadakine dokunulduysa kasadakinin yerinde.
    const at = b.held ? a : b;
    const x = make(s, a.t + b.t);
    s.praise = { type: 'merge', a: { t: a.t, k: a.k }, b: { t: b.t, k: b.k }, t: x.t };
    s.last = { type: 'merge', ids: [a.id, b.id], at: at.id, born: x.id };
    if (usedHeld) deal(s);
    trim(s);
  }

  function apply(s, act) {
    const id = act.id, n = Number(id.split('-')[1]);
    s.events = []; s.last = null;
    if (id === 'listen') return;
    s.praise = null;
    if (id !== 'hint') s.note = null;
    if (id === 'learn') { s.li0 += 1; if (s.li0 >= level(s).cards) s.step = level(s).basket ? 'basket' : 'play'; return; }
    if (id === 'hint') { s.hint = 1; s.hinted = true; ev(s, 'hint_used', { taskId: taskId(s), hintLevel: 1 }); return; }
    if (id === 'crate') {
      const h = held(s); if (!h) return;
      h.held = false; if (s.sel === h.id) s.sel = null;
      s.last = { type: 'park', ids: [h.id] };
      deal(s); trim(s); return;
    }
    if (id === 'scale') {
      const x = item(s, s.sel); if (!x) return;
      const o = order(s), err = judgeScale(x.t, o.v);
      attempt(s, 'scale', err, String(x.t)); s.sel = null;
      if (err) { s.note = { type: 'scale', err, a: { t: x.t, k: x.k }, b: { t: o.v, k: o.k } }; s.last = { type: 'refuse', ids: [x.id] }; return; }
      s.items = s.items.filter((y) => y !== x);
      s.praise = { type: 'serve', a: { t: x.t, k: x.k }, b: { t: o.v, k: o.k } };
      s.last = { type: 'serve', ids: [x.id] };
      served(s); return;
    }
    if (id === 'bell') {
      const o = order(s), err = judgeBasket(s), on = s.scale.map((i) => item(s, i)), total = on.reduce((a, x) => a + x.t, 0);
      attempt(s, 'basket', err, on.map((x) => x.t).join('+'));
      const parts = on.map((x) => ({ t: x.t, k: x.k }));
      if (err) { s.note = { type: 'sum', err, parts, total, b: { t: o.v, k: o.k } }; s.scale = []; s.last = { type: 'refuse', ids: on.map((x) => x.id) }; return; }
      s.praise = { type: 'basket', parts, b: { t: o.v, k: o.k } };
      s.last = { type: 'serve', ids: on.map((x) => x.id) };
      served(s); return;
    }
    if (id.startsWith('f-')) {
      const x = item(s, n); if (!x) return;
      if (s.step === 'basket') { s.scale = s.scale.includes(n) ? s.scale.filter((i) => i !== n) : [...s.scale, n]; return; }
      if (s.sel === null) s.sel = n;
      else if (s.sel === n) s.sel = null;
      else merge(s, item(s, s.sel), x);
      return;
    }
    if (id.startsWith('level-')) return start(s, n);
    if (id === 'onward') return start(s, s.li + 1);
    if (id === 'again') return start(s, s.li);
    if (id === 'repair') return start(s, LEVELS.findIndex((l) => l.id === s.result.repair));
  }

  // Bilen oyuncunun sıradaki hamlesi (tanık, ön kontrol ve test için).
  function expected(s) {
    if (s.step === 'lesson') return 'learn';
    if (s.step === 'end') return s.unlocked > s.li && s.li + 1 < LEVELS.length ? 'onward' : 'again';
    if (s.step === 'basket') {
      const want = BASKETS.find((b) => b.v === order(s).v).sol;
      const extra = s.scale.find((i) => !want.includes(item(s, i).t));
      if (extra !== undefined) return 'f-' + extra;
      for (const t of want) if (!s.scale.some((i) => item(s, i).t === t)) return 'f-' + s.items.find((x) => x.t === t).id;
      return 'bell';
    }
    const v = order(s).v, sel = s.sel === null ? null : item(s, s.sel);
    const done = s.items.find((x) => x.t === v);
    if (done) return sel?.id === done.id ? 'scale' : 'f-' + (sel ? sel.id : done.id);
    for (const w of [v / 4, v / 2]) {
      const two = s.items.filter((x) => x.t === w);
      if (two.length < 2) continue;
      if (!sel) return 'f-' + two[0].id;
      if (sel.t === w) return 'f-' + two.find((x) => x.id !== sel.id).id;
      return 'f-' + sel.id;
    }
    return sel ? 'f-' + sel.id : 'crate';
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 400) { const a = expected(s); if (!actions(s).some((x) => x.id === a)) throw new Error(`${s.step}: ${a}`); route.push(a); apply(s, { id: a }); }
    return route;
  }

  window.GAME_RULES = {
    LEVELS, BASKETS, ERROR_TO_LEVEL, MAX, dec, write, words, fraction, digits, den, fits, twin,
    init, actions, apply, level, order, item, held, expected, solve, judgeMerge, judgeScale, judgeBasket, taskId,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'end' ? 0.95 : s.ti / s.tasks.length)) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i]) return false; s.events = []; s.unlocked = Math.max(s.unlocked, i); start(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
    tags(s, a) {
      const lv = level(s), K = lv.basket ? 3 : null;
      if (a.id === 'bell') return [`K3:${judgeBasket(s) ? 'violate' : 'follow'}`];
      if (a.id === 'scale') { const x = item(s, s.sel); return x ? [`K2:${judgeScale(x.t, order(s).v) ? 'violate' : 'follow'}`] : []; }
      if (!K && s.step === 'play' && a.id.startsWith('f-') && s.sel !== null) {
        const b = item(s, Number(a.id.slice(2)));
        if (b && b.id !== s.sel) return [`K1:${judgeMerge(item(s, s.sel).t, b.t) ? 'violate' : 'follow'}`];
      }
      return [];
    },
  };
})();
