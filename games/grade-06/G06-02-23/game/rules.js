// Yeşil Dünya kuralları: saf, tohumlu durum makinesi.
// Tur akışı, olay günlüğü, şerit kapanması, ön/arka yuva ve "dene, puanla, en iyiyi seç" rakip yaklaşımı
// Latent Legends'tan uyarlandı: https://github.com/ilkerzg/latent-legends (commit 734473a, engine/rules.js, engine/rng.js, bots/greedy.js)
// Copyright (c) 2026 Ilker Izgi, MIT Lisansı. Tam metin: LICENSE-latent-legends.txt
(function () {
  'use strict';
  const { HAB, CARDS, T } = window.YD_CONTENT, G = 'G06-02-23-L0', MAX = 6, HAND = 8;
  const LAND = ['orman', 'gol', 'bozkir'], SEA = ['kumsal', 'cayir', 'kayalik'];
  const LEVELS = [
    { id: G + 1, pairs: 1, phase: 'model', lanes: LAND, active: 1, script: ['atik', 'kesim', 'ag'], hand: ['sazan', 'aritma', 'denetim', 'koruma', 'balikcil'], deck: ['mese', 'sincap', 'gelengi', 'kartal'], tags: true, hints: 3 },
    { id: G + 2, pairs: 1, phase: 'guided', lanes: LAND, active: 2, script: ['havuz', 'tarla', 'kurak', 'kokar'], hand: ['gelengi', 'topla', 'koruma', 'denetim', 'sazan'], deck: ['damla', 'enerji', 'mese', 'fidan', 'kartal', 'aritma', 'sincap', 'balikcil'], hints: 2 },
    { id: G + 3, pairs: 2, phase: 'independent', lanes: LAND, active: 3, pool: ['atik', 'ag', 'havuz', 'kurak', 'kesim', 'kokar', 'tarla', 'tuzak'], count: 6, late: true, hand: ['aritma', 'koruma', 'denetim', 'topla', 'sazan', 'gelengi'], deck: ['damla', 'mese', 'enerji', 'balikcil', 'fidan', 'kartal', 'sincap'], hints: 1, strict: true },
    { id: G + 4, pairs: 2, phase: 'transfer', lanes: SEA, active: 2, pool: ['isik', 'demir', 'bulanik', 'aslan', 'orfozavi'], count: 4, late: true, hand: ['koruma', 'perde', 'denetim', 'topla', 'papaz'], deck: ['denizcayiri', 'aritma', 'yengec', 'kaplumbaga', 'orfoz', 'marti'], hints: 1, strict: true },
  ];
  const ERROR_TO_LEVEL = { E_RESULT_AS_CAUSE: G + 1, E_UNCHANGED_AS_CAUSE: G + 1, E_TIMING: G + 3, E_WRONG_MEASURE: G + 1, E_ONE_FIX: G + 2, E_PLACE: G + 2, E_ORDER: G + 2, E_FOOD_LINK: G + 1 };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  // mulberry32: Latent Legends engine/rng.js ile aynı üreteç; konumu durumda taşınır.
  function rand(s) { s.rs = (s.rs + 0x6d2b79f5) >>> 0; let t = s.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const int = (s, a, b) => a + Math.floor(rand(s) * (b - a + 1));
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = int(s, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const level = (s) => LEVELS[s.li];
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  const fx = (s, k, o) => s.fx.push({ k, ...o, view: { lanes: clone(s.lanes), essence: s.essence } });
  const say = (s, tone, key, p) => { s.fb = { tone, key, p: p || {} }; };
  const lanesOpen = (s) => s.lanes.map((_, i) => i).filter((i) => !s.lanes[i].closed);

  // ---- saha verisi
  function table(s, id, late) {
    const d = T[id], [k1, a1, b1] = d.down, [k2, a2, b2] = d.up, st = d.step || [1.7 + rand(s) * 0.5, 2.8 + rand(s) * 0.9];
    const x = int(s, a1, b1), y = int(s, a2, b2);
    const rows = [{ k: k1, kind: 'result', v: [x, Math.round(x * (0.62 + rand(s) * 0.1)), Math.round(x * (0.3 + rand(s) * 0.12))] }, { k: k2, kind: 'cause', v: [y, Math.round(y * st[0]), Math.round(y * st[1])] }];
    const flat = shuffle(s, d.flat.slice()).slice(0, 2);
    flat.forEach(([k, a, b], i) => { const n = int(s, a, b), lateUp = late && i === 0 && k !== 'sicaklik' && k !== 'kumsalen'; rows.push({ k, kind: lateUp ? 'late' : 'flat', v: lateUp ? [n, n, Math.round(n * (k === 'yagissiz' ? 1.35 : 2.2))] : [n, n, n] }); });
    return shuffle(s, rows);
  }
  function arrive(s, id) {
    const lane = level(s).lanes.indexOf(T[id].hab), L = s.lanes[lane];
    s.tn += 1; s.used.push(id);
    L.threat = { id, n: s.tn, str: 2, age: 0, rows: table(s, id, level(s).late && s.tn % 2 === 0), proof: false, wrong: [], lock: false, eased: [], used: [], slip: false, hinted: 0 };
    fx(s, 'arrive', { lane });
  }
  const left = (s) => { const lv = level(s); return (lv.script ? lv.script.length : lv.count) - s.used.length; };
  // Rakip: açık seçenekleri kopyada dener, en çok zarar vereni seçer (Latent Legends bots/greedy.js yaklaşımı).
  function opponent(s) {
    const lv = level(s); if (left(s) <= 0 || s.lanes.filter((l) => l.threat).length >= lv.active) return false;
    const free = (id) => { const L = s.lanes[lv.lanes.indexOf(T[id].hab)]; return !L.closed && !L.threat; };
    let id = null;
    if (lv.script) { id = lv.script.find((x) => !s.used.includes(x) && free(x)) || null; if (!id) { const dead = lv.script.filter((x) => !s.used.includes(x) && s.lanes[lv.lanes.indexOf(T[x].hab)].closed); s.used.push(...dead); return false; } }
    else {
      let best = -1e9; const options = lv.pool.filter((x) => !s.used.includes(x) && free(x));
      for (const x of options) { const c = clone(s), i = lv.lanes.indexOf(T[x].hab); c.fx = []; c.events = []; c.lanes[i].threat = { id: x, str: 2 }; strike(c, i); const L = c.lanes[i], v = -L.hp * 2 - (L.front ? 2 : 0) - (L.back ? 1 : 0) + (s.last === T[x].hab ? -3 : 0) - (s.prev.includes(x) ? 4 : 0) + rand(s); if (v > best) { best = v; id = x; } }
      if (!id && !s.lanes.some((l) => l.threat) && lv.pool.every((x) => s.used.includes(x) || !free(x))) { s.used.push(...Array(Math.max(0, left(s))).fill('-')); return false; }
    }
    if (!id) return false;
    s.last = T[id].hab; arrive(s, id);
    // Adil dağıtım: gerekli önlem elde değilse sıradaki kart olur.
    const need = T[id].cure, at = s.deck.indexOf(need); if (!s.hand.includes(need) && at > 0) { s.deck.splice(at, 1); s.deck.unshift(need); }
    return true;
  }
  // ---- doğanın turu
  const bite = (t) => (t.str >= 3 ? 2 : 1);
  function strike(s, i) {
    const L = s.lanes[i], t = L.threat; if (!t) return;
    if (L.shield) { L.shield = false; fx(s, 'shield', { lane: i }); return; }
    if (L.front) {
      L.front.hp -= bite(t); fx(s, 'hit', { lane: i, at: 'front', n: bite(t) });
      if (L.front.hp <= 0) { const id = L.front.id; s.deck.push(id); L.front = null; fx(s, 'gone', { lane: i, id }); hungry(s, i); }
    } else { L.hp = Math.max(0, L.hp - bite(t)); fx(s, 'hit', { lane: i, at: 'land', n: bite(t) }); if (!L.hp) silence(s, i); }
  }
  function hungry(s, i) { const L = s.lanes[i]; if (!L.back || L.front) return; const id = L.back; L.back = null; L.charge = 0; s.hand.push(id); fx(s, 'leave', { lane: i, id }); }
  function silence(s, i) { const L = s.lanes[i]; L.closed = L.threat.id; if (L.back) s.hand.push(L.back); if (L.front) s.hand.push(L.front.id); L.front = L.back = L.threat = null; L.charge = 0; fx(s, 'silent', { lane: i }); }
  function draw(s) {
    // El doluysa yaşam alanlarında gerekmeyen en eski önlem desteye döner; tür kartları elde kalır.
    if (s.deck.length && s.hand.length >= HAND) { const need = s.lanes.filter((l) => l.threat).map((l) => T[l.threat.id].cause), i = s.hand.findIndex((id) => CARDS[id].type === 'measure' && !need.some((c) => CARDS[id].cure[c])); if (i >= 0) s.deck.push(s.hand.splice(i, 1)[0]); }
    // Adil dağıtım: gerekli önlem elde değilse desteden önce o gelir. El dörtten azsa dörde tamamlanır.
    for (const l of s.lanes) if (l.threat) for (const id of Object.keys(CARDS)) { const c = CARDS[id].cure?.[T[l.threat.id].cause], at = s.deck.indexOf(id); if (c && (c > 1 || T[l.threat.id].cause === 'kurak') && !l.threat.eased.includes(id) && at > 0) s.deck.unshift(s.deck.splice(at, 1)[0]); }
    do { if (s.deck.length && s.hand.length < HAND) { const id = s.deck.shift(); s.hand.push(id); s.fresh = id; } } while (s.deck.length && s.hand.length < 4);
  }
  function endTurn(s) {
    s.sel = null; s.look = null; s.fb = null;
    lanesOpen(s).forEach((i) => { strike(s, i); });
    lanesOpen(s).forEach((i) => hungry(s, i));
    for (const i of lanesOpen(s)) {
      const L = s.lanes[i]; if (L.threat) { L.threat.lock = false; L.threat.age += 1; if (L.threat.age === 3 && T[L.threat.id].cause !== 'kurak') { L.threat.str = 3; fx(s, 'grow', { lane: i }); } }
      if (L.front && L.back) { L.charge = Math.min(2, L.charge + 1); if (L.hp < MAX) { L.hp += 1; fx(s, 'heal', { lane: i, n: 1 }); } }
    }
    if (s.lanes.filter((l) => l.closed).length >= 2) return finish(s, false);
    opponent(s); check(s); if (s.step !== 'play') return;
    s.turnNo += 1; s.essence = Math.min(MAX, s.turnNo + 2); draw(s); fx(s, 'turn', {});
  }
  const pairs = (s) => s.lanes.filter((l) => l.front && l.back).length;
  const goal = (s) => Math.min(level(s).pairs, lanesOpen(s).length);
  function check(s) { if (s.step === 'play' && left(s) <= 0 && !s.lanes.some((l) => l.threat) && pairs(s) >= goal(s)) finish(s, true); }
  function finish(s, won) {
    const lv = level(s), indep = !!lv.strict, total = s.log2.length, first = s.log2.filter((x) => x.clean).length;
    s.look = null; s.sel = null; s.step = won ? 'report' : 'lost';
    const count = {}; for (const e of s.errs) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    const repair = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null;
    s.result = { won, total, first, repair, silent: s.lanes.map((l, i) => (l.closed ? { lane: i, id: l.closed } : null)).filter(Boolean), alive: pairs(s) };
    fx(s, won ? 'win' : 'lose', {});
    if (!won) return;
    if (indep && total && first === total && !s.result.silent.length) s.mastered[lv.id] = true;
    s.completed[lv.id] = { first, total }; s.unlocked = Math.max(s.unlocked, Math.min(s.li + 1, LEVELS.length - 1));
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: total, tasksCorrect: total, tasksIndependentCorrect: first });
    if (s.li === LEVELS.length - 1) s.done = true;
  }
  // ---- oyuncu
  const target = (s, card, i) => {
    const c = CARDS[card], L = s.lanes[i]; if (L.closed) return false;
    if (c.type === 'species') return c.hab === level(s).lanes[i] && !(c.slot === 'front' ? L.front : L.back);
    if (c.type === 'measure') return !!L.threat;
    return L.hp < MAX;
  };
  function playable(s, card) { return CARDS[card].cost <= s.essence && s.lanes.some((_, i) => target(s, card, i)); }
  function miss(s, code, taskId, stepId, hint, response) { s.errs.push(code); ev(s, 'attempt', { taskId, stepId, correct: false, errorCode: code, hintLevel: hint, response }); }
  function hit(s, taskId, stepId, hint, response) { ev(s, 'attempt', { taskId, stepId, correct: true, errorCode: null, hintLevel: hint, response }); }
  // Görev kimliği tehdidi ve onunla birlikte gelen yanıltıcı satırları içerir; tekrar oynayışta satırlar değişir.
  const task = (s, t) => `${level(s).id}-${t.id}-${t.rows.filter((r) => r.kind === 'flat' || r.kind === 'late').map((r) => r.k + (r.kind === 'late' ? '+' : '')).sort().join('.')}`;
  function mark(s, r) {
    const t = s.lanes[s.look].threat, row = t.rows[r];
    if (row.kind === 'cause') { t.proof = true; hit(s, task(s, t), 'evidence', t.hinted, row.k); say(s, 'good', 'proof', { row: row.k, threat: t.id }); fx(s, 'reveal', { lane: s.look }); return; }
    const code = { result: 'E_RESULT_AS_CAUSE', flat: 'E_UNCHANGED_AS_CAUSE', late: 'E_TIMING' }[row.kind];
    t.wrong.push(r); t.slip = true; miss(s, code, task(s, t), 'evidence', t.hinted, row.k);
    // Bağımsız bölümlerde satırlar sırayla denenmesin: yeni işaret bir sonraki tur.
    if (level(s).strict) t.lock = true;
    say(s, 'bad', 'row.' + row.kind, { row: row.k, down: t.rows.find((x) => x.kind === 'result').k, lock: t.lock });
  }
  function place(s, i) {
    const id = s.sel, c = CARDS[id], L = s.lanes[i]; s.sel = null; s.essence -= c.cost;
    const spend = (toDeck) => { s.hand.splice(s.hand.indexOf(id), 1); if (toDeck) s.deck.push(id); };
    if (c.type === 'species') {
      spend(false); if (c.slot === 'front') { L.front = { id, hp: c.hp }; say(s, 'good', 'placed.front', { card: id, pred: HAB[c.hab].pred }); }
      else { L.back = id; if (L.front) say(s, 'good', 'placed.pair', { card: id, prey: L.front.id }); else { miss(s, 'E_FOOD_LINK', `${level(s).id}-besin-${c.hab}`, 'food', 0, id); say(s, 'bad', 'placed.hungry', { card: id, prey: HAB[c.hab].prey }); } }
      fx(s, 'summon', { lane: i, id }); check(s); return;
    }
    if (c.type === 'restore') {
      const hab = level(s).lanes[i], tid = `${level(s).id}-fidan-${hab}`;
      if (hab !== 'orman') { miss(s, 'E_PLACE', tid, 'measure', 0, id); say(s, 'bad', hab === 'bozkir' ? 'tree.bozkir' : 'tree.gol'); fx(s, 'fizzle', { lane: i, id }); return; }
      if (L.threat && T[L.threat.id].cause === 'alan') { miss(s, 'E_ORDER', tid, 'measure', 0, id); say(s, 'bad', 'tree.cut'); fx(s, 'fizzle', { lane: i, id }); return; }
      spend(true); L.hp = Math.min(MAX, L.hp + 2); say(s, 'good', 'tree.ok'); fx(s, 'heal', { lane: i, n: 2 }); return;
    }
    const t = L.threat, cause = T[t.id].cause, power = c.cure[cause] || 0, tid = task(s, t);
    if (!power) { t.slip = true; miss(s, 'E_WRONG_MEASURE', tid, 'measure', t.hinted, id); say(s, 'bad', 'wrong', { card: id, proof: t.proof, threat: t.id }); fx(s, 'fizzle', { lane: i, id }); return; }
    if (t.eased.includes(id)) { t.slip = true; miss(s, 'E_ONE_FIX', tid, 'measure', t.hinted, id); say(s, 'bad', 'again.' + id); fx(s, 'fizzle', { lane: i, id }); return; }
    spend(true); hit(s, tid, 'measure', t.hinted, id);
    const n = t.proof ? Math.min(power, t.str) : 1; t.str -= n; if (power === 1) t.eased.push(id);
    t.used.push(id); fx(s, 'cure', { lane: i, id, n });
    if (t.str <= 0) { L.threat = null; s.log2.push({ id: t.id, cards: [...new Set(t.used)], clean: !t.slip && t.proof && !t.hinted }); say(s, 'good', 'solved', { threat: t.id }); fx(s, 'solved', { lane: i, id: t.id }); if (!s.lanes.some((l) => l.threat) && left(s) > 0) opponent(s); check(s); }
    else { if (!t.proof) t.slip = true; say(s, 'half', !t.proof ? 'noproof' : id === 'koruma' ? 'part.koruma' : 'part.' + id, { card: id }); }
  }
  function begin(s, li) {
    const lv = LEVELS[li];
    s.prev = s.li === li ? s.used : [];
    Object.assign(s, { li, step: 'play', turnNo: 1, essence: 3, hand: lv.hand.slice(), deck: lv.deck.slice(), lanes: lv.lanes.map((hab) => ({ hab, hp: MAX, front: null, back: null, charge: 0, shield: false, threat: null, closed: null })),
      used: [], tn: 0, last: null, sel: null, look: null, fb: null, fresh: null, log2: [], errs: [], result: null, done: false, hint: null });
    if (lv.pool) s.deck = shuffle(s, s.deck);
    ev(s, 'level_started', { phase: lv.phase }); opponent(s); s.fx = [];
  }
  function init(seed) { const s = { seed, used: [], rs: Math.imul(seed, 2654435761) >>> 0, events: [], fx: [], unlocked: 0, mastered: {}, completed: {} }; begin(s, 0); return s; }
  function actions(s) {
    const ids = [];
    if (s.step === 'play') {
      if (s.look !== null) { const t = s.lanes[s.look].threat; if (!t.proof && !t.lock) t.rows.forEach((_, r) => { if (!t.wrong.includes(r)) ids.push('row-' + r); }); ids.push('close'); if (!t.proof && t.hinted < level(s).hints) ids.push('hint'); }
      else {
        s.lanes.forEach((L, i) => { if (L.threat) ids.push('open-' + i); if (L.charge >= 2 && L.threat && !L.shield) ids.push('shield-' + i); });
        for (const c of s.hand) if (s.sel === c || playable(s, c)) ids.push('card-' + c);
        if (s.sel) s.lanes.forEach((_, i) => { if (target(s, s.sel, i)) ids.push('lane-' + i); });
        ids.push('end');
      }
    }
    if (s.step === 'report') { if (s.li + 1 < LEVELS.length) ids.push('onward'); if (s.result.repair && s.result.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    if (s.step === 'lost') ids.push('again');
    if (s.look === null) for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  function apply(s, a) {
    const [k, x] = a.id.split('-'), n = Number(x); s.events = []; s.fx = [];
    if (k === 'listen') return; s.fresh = null;
    if (k === 'open') { s.look = n; s.sel = null; s.fb = null; s.hint = null; }
    else if (k === 'close') { s.look = null; s.hint = null; if (s.fb?.tone === 'bad') s.fb = null; }
    else if (k === 'row') { s.hint = null; mark(s, n); }
    else if (k === 'hint') { const t = s.lanes[s.look].threat; t.hinted += 1; s.hint = t.hinted; s.fb = null; ev(s, 'hint_used', { taskId: task(s, t), hintLevel: t.hinted }); }
    else if (k === 'card') { s.sel = s.sel === x ? null : x; s.fb = null; }
    else if (k === 'lane') place(s, n);
    else if (k === 'shield') { s.lanes[n].charge = 0; s.lanes[n].shield = true; say(s, 'good', 'shield'); fx(s, 'guard', { lane: n }); }
    else if (k === 'end') endTurn(s);
    else begin(s, k === 'onward' ? s.li + 1 : k === 'again' ? s.li : k === 'repair' ? LEVELS.findIndex((l) => l.id === s.result.repair) : n);
  }
  function expected(s) {
    if (s.step === 'report') return s.li + 1 < LEVELS.length ? 'onward' : 'again';
    if (s.step === 'lost') return 'again';
    if (s.look !== null) { const t = s.lanes[s.look].threat; return t.proof || t.lock ? 'close' : 'row-' + t.rows.findIndex((r) => r.kind === 'cause'); }
    const ask = s.lanes.findIndex((l) => l.threat && !l.threat.proof && !l.threat.lock); if (ask >= 0 && !s.sel) return 'open-' + ask;
    const ok = (id) => s.hand.includes(id) && CARDS[id].cost <= s.essence, plan = [];
    s.lanes.map((l, i) => [l, i]).filter(([l]) => l.threat?.proof).sort((a, b) => a[0].hp - b[0].hp).forEach(([l, i]) => { const c = T[l.threat.id].cause; for (const id of Object.keys(CARDS)) if (CARDS[id].cure?.[c] && (CARDS[id].cure[c] > 1 || c === 'kurak') && !l.threat.eased.includes(id) && ok(id)) plan.push([id, i]); });
    s.lanes.forEach((l, i) => { const h = HAB[l.hab]; if (l.closed) return; if (!l.front && ok(h.prey)) plan.push([h.prey, i]); if (l.front && !l.back && ok(h.pred)) plan.push([h.pred, i]); if (l.hab === 'orman' && l.hp < MAX && !l.threat && ok('fidan')) plan.push(['fidan', i]); });
    if (s.sel) { const p = plan.find((q) => q[0] === s.sel); return p ? 'lane-' + p[1] : 'card-' + s.sel; }
    if (plan.length) return 'card-' + plan[0][0];
    const g = s.lanes.findIndex((l) => l.threat && l.charge >= 2 && !l.shield); return g >= 0 ? 'shield-' + g : 'end';
  }
  function solve(state) { const s = clone(state), route = []; while (!s.done && route.length < 600) { const a = expected(s); if (!actions(s).some((x) => x.id === a)) throw new Error(`${level(s).id}: ${a}`); route.push(a); apply(s, { id: a }); } return route; }
  function tags(s, a) {
    const [k, x] = a.id.split('-');
    if (k === 'row') return [`K1:${s.lanes[s.look].threat.rows[+x].kind === 'cause' ? 'follow' : 'violate'}`];
    if (k === 'lane') { const c = CARDS[s.sel], L = s.lanes[+x]; if (c.type === 'measure') return [`K2:${c.cure[T[L.threat.id].cause] && !L.threat.eased.includes(s.sel) ? 'follow' : 'violate'}`]; if (c.slot === 'back') return [`K3:${L.front ? 'follow' : 'violate'}`]; if (c.type === 'restore') return [`K4:${L.hab === 'orman' && !(L.threat && T[L.threat.id].cause === 'alan') ? 'follow' : 'violate'}`]; }
    return [];
  }
  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, CARDS, HAB, T, MAX, init, actions, apply, level, expected, solve, tags, target, left, pairs, goal,
    step: (s) => ({ kind: s.step === 'play' ? (s.look !== null ? 'notebook' : 'board') : s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => { if (s.done) return 1; const lv = level(s), n = lv.script ? lv.script.length : lv.count; return Math.min(0.99, (s.li + (s.step === 'report' ? 0.95 : Math.min(0.9, s.log2.length / n))) / LEVELS.length); },
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; begin(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
  };
})();
