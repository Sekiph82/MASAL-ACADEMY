// İyilik Şehri (G06-06-07) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
// Döngü: bak / sor → arabandan bir şey al → dünyada bir yere götür → neye dayandığını defterinden göster → sonucu gör.
(() => {
  const C = window.IS_CONTENT;
  const GAME = 'G06-06-07';
  // Bir iş bir leveldir; dört level “Önce anla” bölümünü oluşturur.
  const LEVELS = C.TASKS.map((t, i) => ({ id: `${GAME}-L0${i + 1}`, n: i + 1, phase: t.phase, title: t.title }));
  const L01 = LEVELS[0].id;
  const CODES = ['E_IHTIYAC', 'E_ONUR', 'E_BEKLE', 'E_KANIT'];
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, L01]));
  const VERSION = 1;
  const MIN_NOTES = 2;

  const rnd = (S) => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (S, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  const task = (S) => C.TASKS[S.k];
  const variant = (S) => task(S).variants[S.vi];
  const guided = (S) => task(S).phase === 'guided';
  const levelId = (S) => LEVELS[S.k].id;
  const taskId = (S) => `${levelId(S)}-${task(S).id}-${S.vi + 1}`;
  const started = (S) => emit(S, 'level_started', { levelId: levelId(S), phase: LEVELS[S.k].phase });
  const emit = (S, type, payload) => S.events.push({ type, payload });
  const noteText = (v, id) => (id.startsWith('s-') ? v.spots.find((s) => `s-${s.id}` === id) : v.asks.find((a) => `a-${a.id}` === id))?.note;
  /** Yanlışın kaydı: önce “nesne@yer”, yoksa yalnız nesne. */
  const badOf = (v, item, target) => v.bad[`${item}@${target}`] || v.bad[item];

  function open(S) {
    Object.assign(S, { stage: 'explore', notes: [], item: null, target: null, hint: 0, result: null, say: null });
    S.order = shuffle(S, task(S).items.map((i) => i.id));
  }
  function init(seed) {
    const S = { v: VERSION, seed, r2: (seed >>> 0) || 1, k: 0, vi: 0, tries: 0, done: [], errors: {}, count: { total: 0, correct: 0, independent: 0 }, events: [] };
    open(S);
    started(S);
    return S;
  }
  /** Kayıt: sürüm ve içerik uyuyorsa aynen; uymuyorsa null. */
  function migrate(old) {
    if (!old || old.v !== VERSION || !Array.isArray(old.notes) || !Array.isArray(old.done) || !old.count || !old.errors) return null;
    if (!C.TASKS[old.k] || !C.TASKS[old.k].variants[old.vi]) return null;
    const v = C.TASKS[old.k].variants[old.vi];
    if (old.notes.some((n) => !noteText(v, n))) return null;
    return { ...JSON.parse(JSON.stringify(old)), events: [] };
  }

  /** Seçilen eylemin ve gerekçenin sonucu. */
  function judge(S, note) {
    const v = variant(S);
    const key = `${S.item}@${S.target}`;
    if (v.accept.includes(key)) {
      if (v.key.includes(note)) return { ok: true, code: null, pose: v.good.pose, shows: v.good.shows || [], text: v.good.text, why: v.good.why };
      return { ok: false, helped: true, code: 'E_KANIT', pose: v.good.pose, shows: v.good.shows || [], text: v.good.text, why: `İş oldu; ama gösterdiğin bilgi bunu anlatmıyor: “${noteText(v, note)}” Bunu yapmaya karar verdiren neydi?` };
    }
    const [code, text, why, pose] = badOf(v, S.item, S.target);
    return { ok: false, code, pose: pose || v.pose, text, why };
  }

  function submit(S, note) {
    const r = judge(S, note);
    const first = S.tries === 0;
    emit(S, 'attempt', { levelId: levelId(S), taskId: taskId(S), stepId: 'help', correct: r.ok, errorCode: r.code, hintLevel: guided(S) ? Math.max(1, S.hint) : S.hint, response: `${S.item}@${S.target}/${note}` });
    if (!r.ok) S.errors[r.code] = (S.errors[r.code] || 0) + 1;
    r.clean = r.ok && !guided(S) && S.hint === 0;
    r.first = first;
    Object.assign(S, { stage: 'result', result: r, say: null });
  }

  /** Sonuç ekranından sonra: öğrenildiyse kavram kartı, öğrenilmediyse aynı beceri yeni durumla. */
  function after(S) {
    const r = S.result;
    // Rehberli örnekte doğru yapmak yeter; ötekilerde yardımsız doğru çözüm gerekir (tekrar arkadan gelir).
    if (guided(S) ? r.ok : r.clean) {
      S.count.total += 1;
      if (S.tries === 0) S.count.correct += 1;
      if (r.clean) S.count.independent += 1;
      S.done.push({ k: S.k, vi: S.vi, item: S.item, target: S.target });
      if (guided(S)) emit(S, 'tutorial_completed', { levelId: levelId(S) });
      S.stage = 'card';
      return;
    }
    S.tries += 1;
    if (!guided(S)) S.vi = (S.vi + 1) % task(S).variants.length;
    open(S);
  }

  function goodActions(S) {
    if (S.stage === 'done') return new Set();
    if (S.stage === 'result') return new Set(['next']);
    if (S.stage === 'card') return new Set(['turn']);
    const v = variant(S);
    const [item, target] = v.accept[0].split('@');
    if (S.stage === 'why') return new Set(v.key.filter((n) => S.notes.includes(n)).map((n) => `why-${n}`).concat(v.key.some((n) => S.notes.includes(n)) ? [] : ['back']));
    const missing = v.key.find((n) => !S.notes.includes(n));
    const found = v.key.some((n) => S.notes.includes(n));
    const act = (n) => (n.startsWith('s-') ? `look-${n.slice(2)}` : `ask-${n.slice(2)}`);
    if (!found && missing) return new Set([act(missing)]);
    if (S.notes.length < MIN_NOTES) {
      const other = v.spots.find((s) => !S.notes.includes(`s-${s.id}`));
      return new Set([`look-${other.id}`]);
    }
    if (S.stage === 'explore') return new Set([`take-${item}`]);
    return new Set(S.item === item ? [`give-${target}`] : [`take-${item}`]);
  }

  const RULES = {
    LEVELS, CODES, ERROR_TO_LEVEL, VERSION, MIN_NOTES, task, variant, noteText, badOf, init, migrate, goodActions,
    actions(S) {
      const a = [];
      if (S.stage === 'explore' || S.stage === 'hold') {
        const v = variant(S);
        for (const s of v.spots) a.push({ id: `look-${s.id}`, type: 'look' });
        for (const q of v.asks) a.push({ id: `ask-${q.id}`, type: 'ask' });
        if (S.notes.length >= MIN_NOTES) for (const i of S.order) if (i !== S.item) a.push({ id: `take-${i}`, type: 'take' });
        if (S.stage === 'hold') { for (const t of task(S).targets) a.push({ id: `give-${t.id}`, type: 'give' }); a.push({ id: 'drop', type: 'drop' }); }
        if (!guided(S) && S.hint < (S.tries ? 2 : 1)) a.push({ id: 'hint', type: 'hint' });
      } else if (S.stage === 'why') {
        for (const n of S.notes) a.push({ id: `why-${n}`, type: 'why' });
        a.push({ id: 'back', type: 'back' });
      } else if (S.stage === 'result') a.push({ id: 'next', type: 'next' });
      else if (S.stage === 'card') a.push({ id: 'turn', type: 'turn' });
      a.push({ id: 'idle', idle: true });
      return a;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (!RULES.actions(S).some((x) => x.id === id) || id === 'idle') return;
      const v = variant(S);
      const note = (n) => { if (!S.notes.includes(n)) S.notes.push(n); };
      if (id.startsWith('look-')) { const n = `s-${id.slice(5)}`; note(n); S.say = { from: 'look', id: n }; }
      else if (id.startsWith('ask-')) { const n = `a-${id.slice(4)}`; note(n); S.say = { from: 'ask', id: n }; }
      else if (id.startsWith('take-')) Object.assign(S, { stage: 'hold', item: id.slice(5), say: null });
      else if (id === 'drop') Object.assign(S, { stage: 'explore', item: null, say: null });
      else if (id.startsWith('give-')) Object.assign(S, { stage: 'why', target: id.slice(5), say: null });
      else if (id === 'back') Object.assign(S, { stage: 'hold', target: null });
      else if (id.startsWith('why-')) submit(S, id.slice(4));
      else if (id === 'hint') {
        S.hint += 1;
        S.say = { from: 'hint', id: v.hints[S.hint - 1] };
        emit(S, 'hint_used', { levelId: levelId(S), taskId: taskId(S), hintLevel: S.hint });
      } else if (id === 'next') after(S);
      else if (id === 'turn') {
        emit(S, 'level_completed', { levelId: levelId(S), phase: LEVELS[S.k].phase, tasksTotal: 1, tasksCorrect: S.tries === 0 ? 1 : 0, tasksIndependentCorrect: S.result.clean && S.tries === 0 ? 1 : 0 });
        if (S.k < C.TASKS.length - 1) { Object.assign(S, { k: S.k + 1, vi: 0, tries: 0 }); open(S); started(S); return; }
        S.stage = 'done';
      }
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase(S) { return S.stage === 'done' ? 'done' : task(S).phase; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, (S.k + (S.stage === 'card' ? 1 : 0)) / C.TASKS.length); },
    tags(S, a) {
      if (!['take', 'give', 'why'].includes(a.type)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    solve(S0, limit = 400) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (S.stage !== 'done' && out.length < limit) { const id = [...goodActions(S)][0]; if (!id) break; RULES.apply(S, { id }); out.push(id); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
})();
