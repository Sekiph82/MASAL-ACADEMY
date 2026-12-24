// Saf kurallar: Harfi'nin çarşı gezisi. Durum JSON; DOM yok, saat yok, kayıp yok.
(() => {
  'use strict';
  const C = window.IDIOM_CONTENT, { LEVELS, TASKS, KESE, ERROR_TO_LEVEL } = C;
  const TAPS = 3, INDEP = new Set(['independent', 'transfer']), HELP = { model: 3, guided: 2 };
  const level = (s) => LEVELS[s.li], cur = (s) => TASKS[s.q[s.qi]];
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  function shuffled(list, ...salt) {
    let h = 2166136261; for (const ch of salt.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => { h = (h + 0x6d2b79f5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
  }
  const salt = (s) => [s.seed, s.visits[level(s).id], s.q[s.qi]];
  // Söz taşları: sahnedeki izlerden, karttan ve yanıltıcı sözlerden. Sıra tohumla karışır.
  function stones(s) {
    const t = cur(s);
    return shuffled([...t.spots.filter((x) => x.stone).map((x) => ({ t: x.stone, err: x.err || null, why: x.why || null })),
      ...(t.words || []).map((w) => ({ t: w, err: null, why: null })), ...t.decoys], 'tas', ...salt(s));
  }
  const cards = (s) => shuffled(cur(s).cards, 'kart', ...salt(s));
  const fixed = (s) => (level(s).phase === 'model' || level(s).phase === 'guided' ? 2 : 0); // Ilgın Hanım ilk iki taşı koyar
  const needsProof = (s) => INDEP.has(level(s).phase);

  function begin(s, li) {
    s.li = li; const lv = LEVELS[li]; s.visits[lv.id] = (s.visits[lv.id] || 0) + 1;
    const n = s.visits[lv.id] - 1 + s.seed;
    if (lv.phase === 'transfer') { const other = lv.tasks[1 + (n % (lv.tasks.length - 1))]; s.q = n % 2 ? [lv.tasks[0], other] : [other, lv.tasks[0]]; }
    else s.q = Array.from({ length: lv.n }, (_, i) => lv.tasks[(n + i) % lv.tasks.length]);
    Object.assign(s, { qi: 0, right: 0, clean: 0, wrong: [], result: null });
    ev(s, 'level_started', { phase: lv.phase }); enter(s);
  }
  function enter(s) { Object.assign(s, { step: cur(s).kind === 'coz' ? 'hear' : 'look', found: [], sel: null, tried: [], live: 0, open: false, built: [], dropped: [], miss: 0, hint: 0, msg: null, oops: null }); }
  function toBuild(s) {
    s.step = 'build'; s.built = []; const list = stones(s);
    for (let i = 0; i < fixed(s); i++) s.built.push(list.findIndex((x) => x.t === cur(s).answer[i]));
  }
  function init(seed) {
    return { seed: seed || 1, visits: {}, completed: {}, mastered: {}, album: {}, unlocked: 0, events: [], done: false, step: 'map', li: 0, q: [], qi: 0, result: null,
      found: [], sel: null, tried: [], live: 0, open: false, built: [], dropped: [], miss: 0, hint: 0, msg: null, oops: null, right: 0, clean: 0, wrong: [] };
  }
  function actions(s) {
    const ids = [], add = (...x) => ids.push(...x);
    if (s.step === 'map') for (let i = 0; i <= s.unlocked; i++) add('place-' + i);
    else {
      const t = cur(s);
      if (s.step === 'hear') add('hear');
      if (s.step === 'look') t.spots.forEach((_, i) => { if (!s.found.includes(i)) add('spot-' + i); });
      if (s.step === 'card') { cards(s).forEach((c, i) => { if (!s.tried.includes(i) && s.sel !== i) add('card-' + i); }); if (s.sel !== null) add('send-card'); }
      if (s.step === 'live') add('live');
      if (s.step === 'build') { stones(s).forEach((_, i) => { if (!s.built.includes(i) && !s.dropped.includes(i)) add('stone-' + i); }); if (s.built.length > fixed(s)) add('back'); if (s.built.length >= 3) add('check'); }
      if (s.step === 'proof') t.spots.forEach((_, i) => { if (!s.tried.includes('p' + i)) add('proof-' + i); });
      if (s.step === 'done') add('onward');
      if (['card', 'build'].includes(s.step) && !s.hint && level(s).phase !== 'model') add('hint');
      add('leave');
    }
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  function attempt(s, stepId, err, why, response) {
    const good = !err; ev(s, 'attempt', { taskId: s.q[s.qi], stepId, correct: good, errorCode: err || null, hintLevel: Math.max(HELP[level(s).phase] || 0, s.hint), response });
    if (good) return;
    s.wrong.push(err); s.miss += 1; s.msg = { bad: true, t: why };
    // Bağımsız bölümde hata: aynı beceri, daha önce görülmemiş başka bir sahneyle yeniden ölçülür.
    if (INDEP.has(level(s).phase) && s.miss === 1) { const spare = level(s).tasks.find((k) => !s.q.includes(k)); if (spare) s.q.push(spare); }
  }
  function judge(s) {
    const t = cur(s), list = stones(s), w = s.built.map((i) => list[i].t), same = (a) => a.length === w.length && a.every((x, i) => x === w[i]);
    if (same(t.answer) || (t.accept || []).some(same)) return { err: null };
    const bad = s.built.filter((i) => list[i].err);
    if (bad.length) return { err: list[bad[0]].err, why: list[bad[0]].why, drop: bad };
    const lost = t.answer.filter((x) => !w.includes(x));
    if (lost.length) { const word = (t.words || []).includes(lost[0]) && t.kind === 'kur'; return { err: word ? 'E_FORM' : 'E_KERNEL', why: word ? `Deyim yarım kaldı. Kalıp “${t.idiom}”; bütün taşlarını koy.` : 'Cümlede bir bilgi eksik. Sahnede bulduğun bütün gerekli sözleri kullan.' }; }
    return { err: 'E_ORDER', why: 'Taşlar doğru, sıraları karışmış. Büyük harfle başlayan taş başa, noktalı taş sona gelir.' };
  }
  function success(s) { s.step = 'done'; s.right += 1; if (!s.miss && !s.hint) s.clean += 1; s.msg = null; const list = stones(s); s.album[s.q[s.qi]] = s.built.map((i) => list[i].t).join(' '); }
  function finish(s) {
    const lv = level(s), indep = INDEP.has(lv.phase), total = s.q.length;
    // Ustalık: iki ayrı sahnede yardımsız, hatasız çözüm.
    const master = indep && s.clean >= 2, open = !indep || master || s.visits[lv.id] >= 2;
    const count = {}; for (const w of s.wrong) count[ERROR_TO_LEVEL[w]] = (count[ERROR_TO_LEVEL[w]] || 0) + 1;
    const repair = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null;
    s.completed[lv.id] = { clean: s.clean, total }; if (master) s.mastered[lv.id] = true;
    if (open && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: total, tasksCorrect: s.right, tasksIndependentCorrect: indep ? s.clean : 0 });
    s.result = { li: s.li, clean: s.clean, total, indep, master, repair: repair ? LEVELS.findIndex((l) => l.id === repair) : null };
    s.step = 'map'; s.msg = null; s.oops = null;
    if (LEVELS.filter((l) => INDEP.has(l.phase)).every((l) => s.mastered[l.id])) s.done = true;
  }
  function apply(s, a) {
    const k = a.id, n = Number(k.split('-')[1]); s.events = [];
    if (k === 'listen') return;
    if (k.startsWith('place-')) { begin(s, n); return; }
    if (k === 'leave') { s.step = 'map'; s.result = null; s.msg = null; s.oops = null; return; }
    const t = cur(s);
    if (k === 'hint') { s.hint = 1; ev(s, 'hint_used', { taskId: s.q[s.qi], hintLevel: 1 }); return; }
    if (k === 'hear') { s.open = true; s.step = 'look'; return; }
    if (k.startsWith('spot-')) {
      s.found.push(n); s.msg = { t: t.spots[n].seen, spot: n };
      if (s.found.length === t.spots.length) { if (t.kind === 'coz') toBuild(s); else s.step = 'card'; }
      return;
    }
    s.msg = null; s.oops = null;
    if (k.startsWith('card-')) { s.sel = n; return; }
    if (k === 'send-card') {
      const c = cards(s)[s.sel]; attempt(s, 'unsur', c.err, c.why, c.idiom);
      if (c.err) { s.tried.push(s.sel); s.oops = c.idiom; s.msg.cry = c.cry; } else { s.step = 'live'; s.live = 0; }
      s.sel = null; return;
    }
    if (k === 'live') { s.live += 1; if (s.live >= TAPS) { s.open = true; toBuild(s); } return; }
    if (k.startsWith('stone-')) { s.built.push(n); return; }
    if (k === 'back') { s.built.pop(); return; }
    if (k === 'check') {
      const list = stones(s), j = judge(s); attempt(s, 'ifade', j.err, j.why, s.built.map((i) => list[i].t).join(' '));
      if (j.err) { if (j.drop) { s.dropped.push(...j.drop); s.built = s.built.filter((i) => !j.drop.includes(i)); } return; }
      if (needsProof(s)) { s.step = 'proof'; s.tried = []; } else success(s);
      return;
    }
    if (k.startsWith('proof-')) {
      const p = t.spots[n]; attempt(s, 'kanit', p.proof ? null : 'E_KERNEL', `“${p.seen}” Bu doğru ama deyimin anlamını göstermiyor. Anlamı, yani “${KESE[t.idiom]}” kısmını gösteren yeri bul.`, p.seen);
      if (p.proof) success(s); else s.tried.push('p' + n); return;
    }
    if (k === 'onward') { if (s.qi + 1 < s.q.length) { s.qi += 1; enter(s); } else finish(s); }
  }
  function expected(s) {
    if (s.step === 'map') return 'place-' + Math.max(0, LEVELS.findIndex((l) => (INDEP.has(l.phase) ? !s.mastered[l.id] : !s.completed[l.id])));
    const t = cur(s);
    if (s.step === 'look') return 'spot-' + t.spots.findIndex((_, i) => !s.found.includes(i));
    if (s.step === 'card') { const g = cards(s).findIndex((c) => c.ok); return s.sel === g ? 'send-card' : 'card-' + g; }
    if (s.step === 'build') {
      const list = stones(s), w = s.built.map((i) => list[i].t), path = [t.answer, ...(t.accept || [])].find((p) => w.every((x, i) => x === p[i]));
      if (!path) return 'back';
      return w.length === path.length ? 'check' : 'stone-' + list.findIndex((x) => x.t === path[w.length]);
    }
    if (s.step === 'proof') return 'proof-' + t.spots.findIndex((x) => x.proof);
    return { hear: 'hear', live: 'live', done: 'onward' }[s.step];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 400) { const a = expected(s); if (!actions(s).some((x) => x.id === a)) throw new Error(`${s.step}: ${a}`); route.push(a); apply(s, { id: a }); }
    return route;
  }
  const SPAN = { hear: 0, look: .1, card: .3, live: .45, build: .55, proof: .8, done: .95 };
  window.GAME_RULES = {
    LEVELS, TASKS, KESE, ERROR_TO_LEVEL, TAPS, init, actions, apply, level, cur, stones, cards, fixed, solve, expected,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(.99, s.step === 'map' ? Object.keys(s.completed).length / LEVELS.length : (s.li + (s.qi + SPAN[s.step]) / s.q.length) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; s.done = false; begin(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
    tags(s, a) {
      const n = Number(a.id.split('-')[1]);
      if (a.id.startsWith('card-')) return [`K2:${cards(s)[n].ok ? 'follow' : 'violate'}`];
      if (a.id === 'send-card') return [`K2:${cards(s)[s.sel].ok ? 'follow' : 'violate'}`];
      if (a.id === 'check') { const e = judge(s).err; return [`${e === 'E_CONTEXT' ? 'K4' : cur(s).kind === 'kur' ? 'K3' : 'K1'}:${e ? 'violate' : 'follow'}`]; }
      if (a.id.startsWith('proof-')) return [`K1:${cur(s).spots[n].proof ? 'follow' : 'violate'}`];
      return [];
    },
  };
})();
