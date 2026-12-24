// Saf kurallar: 5 sıra × 8 sütun bahçe. Bir tur = bir cevap; süre baskısı yoktur.
(() => {
  'use strict';
  const C = window.MONSTER_CONTENT, { LEVELS, ERROR_TO_LEVEL } = C;
  const ROWS = 5, COLS = 8, PLANT_COLS = 4;
  // hit: hangi çamurcuğa kaç güç. Listede olmayana etkisi yoktur (nar Mimi'nin üstünden geçer, çilek Lulu'nun bacak arasından yuvarlanır…).
  const CARDS = { cilek: { cost: 50, hp: 2, hit: { Mimi: 1, Bobo: 1 } }, nar: { cost: 100, hp: 2, hit: { Bobo: 1, Lulu: 1 } }, karpuz: { cost: 150, hp: 2, hit: { Gogo: 2, Bobo: 1 } },
    lale: { cost: 50, hp: 2 }, kabak: { cost: 50, hp: 5 } };
  const MOBS = { Mimi: 1, Bobo: 2, Lulu: 2, Gogo: 4 };
  const INDEP = new Set(['independent', 'transfer', 'exam']);
  const level = (s) => LEVELS[s.li];
  const cur = (s) => (s.why ? s.q[s.qi].reason : s.q[s.qi]);
  const isExam = (s) => level(s).phase === 'exam';
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  const plantAt = (s, r, c) => s.plants.find((p) => p.r === r && p.c === c);

  function begin(s, li) {
    s.li = li; const lv = LEVELS[li], id = lv.id;
    s.visits[id] = (s.visits[id] || 0) + 1;
    s.q = [];
    for (let i = 0; i < lv.n; i++) push(s, i);
    Object.assign(s, { firstRight: 0, qi: 0, step: lv.lesson ? 'lesson' : 'ask', picked: null, hint: 0, ok: null, err: null, built: [], why: false, hinted: 0, sun: 150, sel: null, mobs: [], fx: [], frames: null,
      plants: li < 3 ? [{ id: 1, r: 1, c: 0, k: 'nar', hp: 2 }, { id: 2, r: 3, c: 0, k: 'nar', hp: 2 }] : [], nid: 10, right: 0, indep: 0, wrong: [], result: null, turns: 0 });
    lanes(s);
    if (!isExam(s)) spawn(s, 1);
    ev(s, 'level_started', { phase: lv.phase });
  }
  function push(s, i, tpl) {
    const q = C.make(s.seed || 1, s.li, s.visits[level(s).id], i, s.seen.concat(s.q.map((x) => x.id)), tpl);
    s.q.push(q);
  }
  // Her sıranın kendi yolcusu vardır; dördü de her bölümde bulunur. Hangisinin nereden geleceğini İngilizce tabela söyler.
  function lanes(s) {
    const R = C.rng(s.seed || 1, s.li + 80, s.visits[level(s).id], 3), extra = R.pick(C.NAMES);
    if (s.li < 3) { const mid = R.shuffle(['Bobo', 'Lulu']), out = R.shuffle(['Mimi', 'Gogo', extra]); s.lanes = [out[0], mid[0], out[1], mid[1], out[2]]; } // baştaki iki nar işe yarar
    else s.lanes = R.shuffle([...C.NAMES, extra]);
    s.known = {}; s.came = {}; s.next = R.pick([1, 3]); s.swapped = null;
  }
  // Çamurcuk çamura bulanmış gelir; kim olduğunu tabela söyler. Bir bitki ona atış yapınca çamur akar ve sıra tanınır.
  function wash(s, r) { s.known[r] = true; for (const m of s.mobs) if (m.r === r) m.mud = false; }
  function spawn(s, n) {
    const R = C.rng(s.seed || 1, s.li + 50, s.visits[level(s).id], s.turns), rows = R.shuffle([0, 1, 2, 3, 4]);
    for (let i = 0; i < n && s.mobs.length < 10; i++) {
      const r = [s.next, ...rows].find((x) => freeCol(s, x) >= PLANT_COLS); if (r === undefined) break;
      const k = s.lanes[r]; s.mobs.push({ id: s.nid++, r, c: freeCol(s, r), k, hp: MOBS[k], max: MOBS[k], mud: !s.known[r] }); s.came[r] = true;
      // Sıradaki tabela: önce hiç gelinmemiş, sonra henüz tanınmamış yollar.
      s.next = rows.find((x) => !s.came[x]) ?? rows.find((x) => x !== r && !s.known[x]) ?? rows.find((x) => x !== r);
    }
  }
  // Son dalga: çamurcuksuz iki sıranın yolcusu yer değiştirir. Eski bitki yetmez; öğrenci yeni tabelayı okuyup yeniden diker.
  function swapLanes(s) {
    const free = [0, 1, 2, 3, 4].filter((r) => s.came[r] && !s.mobs.some((m) => m.r === r)), works = (r, k) => s.plants.some((p) => p.r === r && CARDS[p.k].hit?.[k]);
    let best = null, top = 0;
    for (const a of free) for (const b of free) if (a < b && s.lanes[a] !== s.lanes[b]) { const n = !works(a, s.lanes[b]) + !works(b, s.lanes[a]); if (n > top) { top = n; best = [a, b]; } }
    if (!best) return;
    const [a, b] = best; [s.lanes[a], s.lanes[b]] = [s.lanes[b], s.lanes[a]];
    for (const r of best) { s.known[r] = false; s.came[r] = false; }
    s.next = works(a, s.lanes[a]) ? b : a; s.swapped = best; s.gift = s.li === 5 ? 150 : 100; s.sun += s.gift; // yeniden dikmeye yetecek güneş
  }
  const clue = (s, r) => C.clue(s.lanes[r], s.li);
  // Sıranın en sağdaki boş karesi: iki çamurcuk aynı karede durmaz, hepsine dokunulabilir.
  const freeCol = (s, r) => { let c = COLS - 1; while (c > 0 && (s.mobs.some((m) => m.r === r && m.c === c) || plantAt(s, r, c))) c -= 1; return c; };
  const isFinal = (s) => s.qi >= s.q.length - 3;
  // Bahçenin bir adımı. Doğru cevapta bitkiler çalışır; yanlışta yalnız çamurcuklar yürür.
  function tick(s, armed, last) {
    s.fx = []; s.miss = null;
    if (armed) {
      for (const p of s.plants) {
        const d = CARDS[p.k];
        if (d.hit) {
          const row = s.mobs.filter((x) => x.r === p.r && x.hp > 0 && x.c >= p.c).sort((a, b) => a.c - b.c), m = row.find((x) => d.hit[x.k]);
          if (m) { m.hp -= d.hit[m.k]; wash(s, p.r); s.fx.push({ k: 'shot', p: p.k, r: p.r, from: p.c, to: m.c, mob: m.id }); }
          else if (row.length) { wash(s, p.r); s.fx.push({ k: 'miss', p: p.k, r: p.r, from: p.c, to: row[0].c, mob: row[0].id }); s.miss = { p: p.k, m: row[0].k, r: p.r }; }
        } else if (p.k === 'lale') { s.sun += 25; s.fx.push({ k: 'sun', r: p.r, c: p.c }); }
      }
      s.mobs = s.mobs.filter((m) => m.hp > 0);
    }
    for (const m of s.mobs.slice().sort((a, b) => a.c - b.c)) {
      if (m.home || (m.c > 0 && s.mobs.some((x) => x !== m && !x.home && x.r === m.r && x.c === m.c - 1))) continue; // önü dolu: bekler
      const p = plantAt(s, m.r, m.c - 1);
      if (p) { p.hp -= 1; s.fx.push({ k: 'hit', id: p.id }); s.plants = s.plants.filter((x) => x.hp > 0); }
      else m.c -= 1;
    }
    // Kapıya varan çamurcuk sıranın başına döner; kayıp yok ama sıra temizlenmemiş kalır.
    for (const m of s.mobs) if (m.c < 0) { s.fx.push({ k: 'home', r: m.r }); m.c = freeCol(s, m.r); if (last) m.home = true; } // son dalgada bir kez geçen durur
  }
  function init(seed) {
    const s = { seed: seed || 1, visits: {}, seen: [], completed: {}, mastered: {}, unlocked: 0, events: [], done: false };
    begin(s, 0); return s;
  }
  function actions(s) {
    const ids = [];
    if (s.step === 'lesson') ids.push('learn');
    if (s.step === 'ask') { const q = cur(s); if (q.tiles) { q.tiles.forEach((_, i) => { if (!s.built.includes(i) && s.built.length < q.answer.length) ids.push('word-' + i); }); if (s.built.length) ids.push('back'); if (s.built.length === q.answer.length) ids.push('check'); } else ids.push('ans-0', 'ans-1', 'ans-2'); if (!isExam(s) && s.hint < 1) ids.push('hint'); }
    if (s.step === 'feedback') ids.push('next');
    if (s.step === 'final') ids.push('finale');
    if (s.step === 'end') { if (s.li + 1 < LEVELS.length && s.unlocked > s.li) ids.push('onward'); if (s.result.repair && s.result.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    if (!isExam(s) && (s.step === 'ask' || s.step === 'feedback')) {
      for (const [k, d] of Object.entries(CARDS)) if (s.sun >= d.cost || s.sel === k) ids.push('card-' + k);
      if (s.sel) for (let r = 0; r < ROWS; r++) for (let c = 0; c < PLANT_COLS; c++) if (!plantAt(s, r, c) && !s.mobs.some((m) => m.r === r && m.c === c)) ids.push(`put-${r}-${c}`);
    }
    if (s.step !== 'final') for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  function finish(s) {
    const lv = level(s), total = s.q.length, base = lv.n, indep = INDEP.has(lv.phase), clean = !s.wrong.length;
    const count = {}; for (const w of s.wrong) count[ERROR_TO_LEVEL[w]] = (count[ERROR_TO_LEVEL[w]] || 0) + 1;
    const repair = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null;
    const pass = !indep || s.firstRight >= Math.ceil(base * 0.8);
    s.result = { first: s.firstRight, base, repair, pass, low: s.firstRight < Math.ceil(base * 0.8), clear: !s.mobs.length,
      left: isExam(s) ? [] : [0, 1, 2, 3, 4].filter((r) => s.mobs.some((m) => m.r === r)).map((r) => ({ r, m: s.lanes[r] })) };
    if (!isExam(s)) { s.garden ||= {}; s.garden[lv.id] = Math.max(s.garden[lv.id] || 0, 5 - s.result.left.length); }
    s.completed[lv.id] = { first: s.firstRight, base };
    if (indep && clean && s.indep === total) s.mastered[lv.id] = true;
    // Üçüncü ziyarette yol açılır: takılan öğrenci kilitli kalmaz, ustalık işareti yine verilmez.
    if ((pass || s.visits[lv.id] >= 3) && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    s.seen = s.seen.concat(s.q.map((q) => q.id)).slice(-60);
    if (['model', 'guided', 'partial'].includes(lv.phase)) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: total, tasksCorrect: s.right, tasksIndependentCorrect: indep ? s.indep : 0 });
    if (isExam(s) && pass) s.done = true;
  }
  function apply(s, a) {
    const k = a.id; s.events = []; s.fx = []; s.frames = null;
    if (k === 'listen') return;
    if (k === 'learn') { s.step = 'ask'; return; }
    if (k.startsWith('word-')) { s.built.push(Number(k.slice(5))); return; }
    if (k === 'back') { s.built.pop(); return; }
    if (k === 'hint') { s.hint = 1; ev(s, 'hint_used', { taskId: cur(s).id, hintLevel: 1 }); return; }
    if (k.startsWith('card-')) { const c = k.slice(5); s.sel = s.sel === c ? null : c; return; }
    if (k.startsWith('put-')) {
      const [, r, c] = k.split('-').map(Number), d = CARDS[s.sel];
      s.plants.push({ id: s.nid++, r, c, k: s.sel, hp: d.hp }); s.sun -= d.cost; s.sel = null; s.fx = [{ k: 'plant', r, c }]; return;
    }
    if (k.startsWith('level-')) { start(s, Number(k.slice(6))); return; }
    if (k === 'onward') { start(s, s.li + 1); return; }
    if (k === 'again') { start(s, s.li); return; }
    if (k === 'repair') { start(s, LEVELS.findIndex((l) => l.id === s.result.repair)); return; }
    if (k.startsWith('ans-') || k === 'check') {
      const q = cur(s), pick = k === 'check' ? judge(q, s.built) : q.opts[Number(k.slice(4))], good = !pick.err, lv = level(s);
      s.picked = k === 'check' ? null : Number(k.slice(4)); s.ok = good; s.err = pick.err; s.note = pick.note || null; s.sel = null; s.step = 'feedback'; s.turns += 1; s.hinted = Math.max(s.hinted, s.hint);
      const hintLevel = lv.phase === 'model' ? Math.max(1, s.hinted) : s.hinted;
      ev(s, 'attempt', { taskId: q.id, stepId: s.why ? 'reason' : 'answer', correct: good, errorCode: pick.err, hintLevel, response: pick.t });
      if (good && q.reason) { s.why = true; s.step = 'ask'; s.built = []; s.hint = 0; s.ok = null; s.picked = null; s.turns -= 1; return; } // cevap doğru: şimdi nedenini kur
      if (good) { s.right += 1; if (!hintLevel) s.indep += 1; if (!s.q[s.qi].retest && !s.hinted) s.firstRight += 1; }
      else {
        s.wrong.push(pick.err);
        // Aynı beceri, farklı soru: en çok üç ek ölçüm. Sınavda ek soru yok.
        if (!isExam(s) && s.q.length < lv.n + 3) { push(s, 100 + s.turns, q.tpl); s.q[s.q.length - 1].retest = true; }
      }
      if (!isExam(s)) { if (good) s.sun += 50; tick(s, good); if (isFinal(s) && !s.swapped && s.qi + 1 < s.q.length) swapLanes(s); spawn(s, isFinal(s) ? 2 : 1); }
      return;
    }
    if (k === 'next') {
      s.picked = null; s.hint = 0; s.hinted = 0; s.why = false; s.ok = null; s.err = null; s.built = [];
      if (s.qi + 1 < s.q.length) { s.qi += 1; s.step = 'ask'; } else if (isExam(s)) { finish(s); s.step = 'end'; } else s.step = 'final';
      return;
    }
    if (k === 'finale') {
      const frames = [];
      for (let i = 0; i < 24 && s.mobs.some((m) => !m.home); i++) { tick(s, true, true); frames.push(JSON.parse(JSON.stringify({ mobs: s.mobs, plants: s.plants, sun: s.sun, fx: s.fx }))); }
      s.fx = []; finish(s); s.step = 'end'; s.frames = frames;
    }
  }
  function judge(q, built) {
    const j = verdict(q, built); return j.err ? { ...j, note: C.buildNote(q, j.t.split(' '), j.err) } : j;
  }
  function verdict(q, built) {
    const w = built.map((i) => q.tiles[i]), t = w.join(' ');
    const x = w.indexOf(q.extra[0]);
    if (t === q.answer.join(' ')) return { t, err: null };
    // Kurallı cümle bilgiye uyuyorsa “doğru ama kanıt değil”, uymuyorsa okuma hatasıdır.
    if (x >= 0 && q.extra[1] === 'E_REASON') { const p = C.proofCase(q, w); return { t, err: p ? (p.yes ? 'E_REASON' : 'E_READ') : 'E_ORDER' }; }
    if (x >= 0) return { t, err: q.extra[1] };
    const [a, b] = q.swap, sw = w.slice(); [sw[a], sw[b]] = [sw[b], sw[a]];
    return { t, err: sw.join(' ') === q.answer.join(' ') ? 'E_READ' : 'E_ORDER' };
  }
  function start(s, li) { s.done = false; const e = s.events; begin(s, li); s.events = e.concat(s.events.filter((x) => !e.includes(x))); }
  function expected(s) {
    if (s.step === 'lesson') return 'learn';
    if (s.step === 'ask' && cur(s).tiles) {
      const q = cur(s), n = s.built.findIndex((x, i) => q.tiles[x] !== q.answer[i]);
      if (n >= 0) return 'back';
      return s.built.length === q.answer.length ? 'check' : 'word-' + q.tiles.indexOf(q.answer[s.built.length]);
    }
    if (s.step === 'ask') return 'ans-' + cur(s).opts.findIndex((x) => !x.err);
    if (s.step === 'feedback') return 'next';
    if (s.step === 'final') return 'finale';
    return s.unlocked > s.li && s.li + 1 < LEVELS.length ? 'onward' : 'again';
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 700) { const a = expected(s); if (!actions(s).some((x) => x.id === a)) throw new Error(`${s.step}: ${a}`); route.push(a); apply(s, { id: a }); }
    return route;
  }
  // Eski kayıtta sıra yolcusu yoktur: bahçe yeni düzenle kurulur, sorular ve ilerleme kalır.
  function migrate(s) {
    if (s.lanes) { s.came ||= { ...s.known }; return s; }
    lanes(s); s.why = false; s.hinted = s.hint || 0; s.mobs = [];
    if (!isExam(s) && ['lesson', 'ask', 'feedback'].includes(s.step)) { spawn(s, 1); }
    if (s.result && !s.result.left) s.result.left = [];
    return s;
  }
  const KN = { comp: 1, sup: 2, spell: 2, long: 3, irr: 3, got: 4, whose: 4, vocab: 5, read: 6 };
  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, CARDS, ROWS, COLS, PLANT_COLS, init, actions, apply, level, cur, isExam, isFinal, solve, expected, make: C.make, clue, leaks: C.leaks, migrate, MONSTERS: C.MONSTERS,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'end' ? 0.95 : s.qi / s.q.length)) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; start(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
    tags(s, a) { return a.id.startsWith('ans-') ? [`K${KN[cur(s).rule]}:${cur(s).opts[Number(a.id.slice(4))].err ? 'violate' : 'follow'}`] : []; },
  };
})();
