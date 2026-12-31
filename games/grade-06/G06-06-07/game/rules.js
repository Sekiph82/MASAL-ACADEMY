// İyilik Şehri (G06-06-07) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
// Döngü: adada yürü → bak / sor → nesneyi al, yerine koy → sonucu gör → İmece taşı. Arada meyve ve deniz kabuğu toplayıp komşulara götür.
// Yirmi işin hepsi adada sırayla oynanır; 21-180 design/KALAN_LEVELLER.md’de.
(() => {
  const C = window.IS_CONTENT;
  const GAME = 'G06-06-07';
  const pad = (n) => String(n).padStart(2, '0');
  const N = C.TASKS.length;
  const LEVELS = C.TASKS.slice(0, N).map((t, i) => ({ id: `${GAME}-L${pad(i + 1)}`, n: i + 1, phase: t.phase, title: t.title }));
  const CODES = ['E_IHTIYAC', 'E_ONUR', 'E_BEKLE', 'E_SIRA', 'E_KANIT'];
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, LEVELS[0].id]));
  const VERSION = 3;
  const MIN_NOTES = 2;
  const GOAL = N + 4; // İmece: 20 ihtiyaç + 4 ayrı komşu
  const PEOPLE = ['nermin', 'dede', 'deniz', 'sevim'];
  const GOODS = ['apple', 'fig', 'shell', 'fish', 'flower'];
  // İşlerin arasındaki oyun (boulder-cove düzeni): dikme-sulama, kayıp eşya, böceğe bakıp bırakma. Öğrenme kanıtı değildir, İmece sayacını artırmaz.
  const PLOTS = 3, LOST = { gozluk: 'dede', oyuncak: 'deniz', atki: 'sevim' }, BUGS = ['kelebek', 'ugurbocegi', 'cekirge'];
  const WISHES = { nermin: [['fig', 1], ['flower', 1], ['apple', 2]], dede: [['apple', 2], ['fish', 1], ['shell', 2]], deniz: [['shell', 2], ['apple', 1], ['fish', 1]], sevim: [['apple', 1], ['flower', 1], ['shell', 1]] };
  const fresh = () => ({ garden: Array.from({ length: PLOTS }, () => null), lost: {}, bugs: [] });
  /** Süren ihtiyaçta rol alan komşu o sırada istek dilemez. */
  const busy = (S, id) => ['explore', 'result', 'card'].includes(S.stage) && C.TASKS[S.k].actors.some((a) => a.id === id);

  const rnd = (S) => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (S, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  const task = (S) => C.TASKS[S.k];
  const variant = (S) => task(S).variants[S.vi];
  const guided = (S) => task(S).phase === 'guided';
  const levelId = (S) => LEVELS[S.k].id;
  const taskId = (S) => `${levelId(S)}-${task(S).id}-${S.vi + 1}`;
  const emit = (S, type, payload) => S.events.push({ type, payload });
  const started = (S) => emit(S, 'level_started', { levelId: levelId(S), phase: LEVELS[S.k].phase });
  const look = (v, id) => v.looks.find((l) => l.id === id);
  const ask = (v, id) => v.looks.flatMap((l) => l.asks).find((q) => q.id === id);
  /** Not kimliği: 's-bakılan' ya da 'a-soru'. */
  const noteText = (v, n) => (n.startsWith('s-') ? look(v, n.slice(2)) : ask(v, n.slice(2)))?.note;
  const has = (S, id) => S.notes.includes(`s-${id}`) || S.notes.includes(`a-${id}`);
  const evidence = (S) => variant(S).need.every((n) => has(S, n));
  const spotOf = (S, item) => S.placed[item]?.s ?? '';
  const itemsAt = (S, spot) => Object.keys(S.placed).filter((i) => S.placed[i].s === spot);
  const capOf = (v, spot) => v.spots.find((s) => s.id === spot).cap || 1;
  const turns = (v, spot, item) => (v.items.find((i) => i.id === item)?.flat ? 1 : v.spots.find((s) => s.id === spot).turn || 1);

  /** İlk çiğnenen kural; hepsi tamamsa null. */
  function failing(S) {
    for (const r of variant(S).rules) {
      if (r.item) { if (!r.in.includes(spotOf(S, r.item))) return r; continue; }
      const here = itemsAt(S, r.at);
      if (r.rot) { if (here.some((i) => r.is.includes(i) && !r.rot.includes(S.placed[i].r))) return r; continue; }
      if (!r.is.some((i) => here.includes(i))) return r;
    }
    return null;
  }

  function open(S) {
    const v = variant(S);
    Object.assign(S, { stage: 'explore', notes: [], hold: null, look: null, hint: 0, result: null, say: null });
    S.placed = Object.fromEntries(Object.entries(v.start || {}).map(([i, s]) => [i, { s, r: 0 }]));
    S.order = shuffle(S, v.items.map((i) => i.id));
  }
  function init(seed) {
    const S = { v: VERSION, seed, r2: (seed >>> 0) || 1, k: 0, vi: 0, tries: 0, streak: 0, done: [], errors: {}, count: { total: 0, correct: 0, independent: 0 }, events: [],
      pocket: Object.fromEntries(GOODS.map((g) => [g, 0])), ...fresh(), wish: Object.fromEntries(PEOPLE.map((p) => [p, { t: WISHES[p][0][0], n: WISHES[p][0][1] }])), wishNo: Object.fromEntries(PEOPLE.map((p) => [p, 0])), helped: [], stones: 0 };
    open(S);
    started(S);
    return S;
  }
  /** Kayıt: sürüm ve içerik uyuyorsa aynen; uymuyorsa null. */
  function migrate(old) {
    if (!old || old.v !== VERSION || !old.pocket || !old.wish || !Array.isArray(old.helped) || !(old.k >= 0 && old.k < N) || !Array.isArray(old.notes) || !Array.isArray(old.done) || !old.count || !old.errors || !old.placed) return null;
    const v = C.TASKS[old.k]?.variants[old.vi];
    if (!v || old.notes.some((n) => !noteText(v, n))) return null;
    if (Object.entries(old.placed).some(([i, p]) => !v.items.some((x) => x.id === i) || !v.spots.some((s) => s.id === p.s))) return null;
    const S = { ...fresh(), ...JSON.parse(JSON.stringify(old)), events: [] };
    S.pocket = { ...Object.fromEntries(GOODS.map((g) => [g, 0])), ...S.pocket };
    // Dört işlik eski kayıt: ada büyüdü, sıradaki işten sürer.
    if ((S.stage === 'free' || S.stage === 'done') && S.done.length < N && S.k < N - 1) { Object.assign(S, { k: S.k + 1, vi: 0, tries: 0, streak: 0 }); open(S); S.events = []; }
    return S;
  }

  function submit(S) {
    const v = variant(S), bad = failing(S), ok = !bad;
    const r = ok
      ? { ok: true, code: null, text: v.good.text, why: v.good.why, seen: evidence(S) }
      : { ok: false, code: bad.code, text: bad.text, why: bad.why, seen: evidence(S) };
    if (ok && !r.seen) { r.code = 'E_KANIT'; r.why = 'İş oldu; ama karar verdiren şeye bakmamış ya da sormamıştın. Yeni durumda önce bak.'; }
    // “Kendi başına”: yardımsız, ipuçsuz ve dayanağı toplanmış. Yanlıştan sonra art arda iki farklı durum gerekir.
    r.clean = ok && r.seen && !guided(S) && S.hint === 0;
    r.pass = guided(S) ? ok : r.clean && (S.tries === 0 || S.streak >= 1);
    r.first = S.tries === 0;
    emit(S, 'attempt', { levelId: levelId(S), taskId: taskId(S), stepId: 'help', correct: ok && (guided(S) || r.seen), errorCode: r.code, hintLevel: guided(S) ? Math.max(1, S.hint) : S.hint, response: Object.entries(S.placed).map(([i, p]) => `${i}@${p.s}:${p.r}`).sort().join(',') });
    if (r.code) S.errors[r.code] = (S.errors[r.code] || 0) + 1;
    Object.assign(S, { stage: 'result', result: r, hold: null, say: null, look: null });
  }

  /** Sonuçtan sonra: öğrenildiyse kavram kartı; öğrenilmediyse aynı beceri başka durumla. */
  function after(S) {
    const r = S.result, n = task(S).variants.length;
    if (r.pass) {
      S.count.total += 1;
      if (r.first) S.count.correct += 1;
      if (r.clean && r.first) S.count.independent += 1;
      S.done.push({ k: S.k, vi: S.vi });
      if (guided(S)) emit(S, 'tutorial_completed', { levelId: levelId(S) });
      S.stage = 'card';
      return;
    }
    if (!guided(S)) { S.streak = r.clean ? S.streak + 1 : 0; S.vi = (S.vi + 1) % n; }
    S.tries += 1;
    open(S);
  }

  /** Tanıkların ve dünyanın gösterdiği yol: eksik dayanağa bak, yanlış duranı al, doğrusunu koy, dene. */
  function goodActions(S) {
    if (S.stage === 'done') return new Set();
    if (S.stage === 'result') return new Set(['next']);
    if (S.stage === 'card') return new Set(['map']);
    if (S.stage === 'map') return new Set(['go']);
    const v = variant(S);
    if (S.stage === 'free') {
      const p = PEOPLE.find((x) => !S.helped.includes(x));
      const w = p && S.wish[p];
      if (!p) return new Set();
      if (!w) return new Set([`wish-${p}`]);
      return new Set([S.pocket[w.t] >= w.n ? `give-${p}` : `get-${w.t}`]);
    }
    const miss = v.need.find((n) => !has(S, n)) ?? (S.notes.length < MIN_NOTES ? v.looks.find((l) => !has(S, l.id))?.id : null);
    if (miss) {
      if (look(v, miss)) return new Set([`look-${miss}`]);
      const owner = v.looks.find((l) => l.asks.some((q) => q.id === miss));
      return new Set([S.look === owner.id ? `ask-${miss}` : `look-${owner.id}`]);
    }
    const want = Object.fromEntries(v.solve.map(([i, s, r]) => [i, { s, r: r || 0 }]));
    if (S.hold && !want[S.hold]?.s) return new Set(['drop']);
    const wrong = Object.keys(S.placed).find((i) => { const w = want[i]; if (w) return !w.s; return !v.start?.[i]; });
    if (wrong) return new Set(S.hold === wrong ? ['drop'] : [`take-${wrong}`]);
    for (const [i, w] of Object.entries(want)) {
      if (!w.s) continue;
      const p = S.placed[i];
      if (!p || p.s !== w.s) {
        const squatter = itemsAt(S, w.s).length >= capOf(v, w.s) ? itemsAt(S, w.s).find((x) => want[x]?.s !== w.s) : null;
        if (squatter) return new Set([S.hold === squatter ? 'drop' : `take-${squatter}`]);
        return new Set(S.hold === i ? [`put-${w.s}`] : [`take-${i}`]);
      }
      if (turns(v, p.s, i) > 1 && p.r !== w.r) return new Set(S.hold ? ['drop'] : [`turn-${i}`]);
    }
    return new Set(['try']);
  }

  const RULES = {
    LEVELS, CODES, ERROR_TO_LEVEL, VERSION, MIN_NOTES, GOAL, PEOPLE, GOODS, PLOTS, LOST, BUGS, busy, task, variant, noteText, failing, evidence, init, migrate, goodActions,
    actions(S) {
      const a = [];
      if (S.stage === 'explore') {
        const v = variant(S), ready = S.notes.length >= MIN_NOTES;
        for (const l of v.looks) a.push({ id: `look-${l.id}`, type: 'look' });
        for (const q of look(v, S.look)?.asks || []) a.push({ id: `ask-${q.id}`, type: 'ask' });
        if (ready) {
          for (const i of S.order) if (i !== S.hold) a.push({ id: `take-${i}`, type: 'take' });
          if (S.hold) {
            for (const s of v.spots) if (spotOf(S, S.hold) !== s.id) a.push({ id: `put-${s.id}`, type: 'put' });
            a.push({ id: 'drop', type: 'drop' });
          } else {
            for (const [i, p] of Object.entries(S.placed)) if (turns(v, p.s, i) > 1) a.push({ id: `turn-${i}`, type: 'turn' });
            const changed = v.start ? Object.keys(v.start).length !== Object.keys(S.placed).length : Object.keys(S.placed).length > 0;
            if (changed && !task(S).auto) a.push({ id: 'try', type: 'try' });
          }
        }
        if (!guided(S) && S.hint < (S.tries ? 2 : 1)) a.push({ id: 'hint', type: 'hint' });
      } else if (S.stage === 'result') a.push({ id: 'next', type: 'next' });
      else if (S.stage === 'card') a.push({ id: 'map', type: 'map' });
      else if (S.stage === 'map') a.push({ id: 'go', type: 'go' });
      if (S.stage !== 'done') {
        for (const g of GOODS) if (S.pocket[g] < 6) a.push({ id: `get-${g}`, type: 'get' });
        S.garden.forEach((p, i) => { if (!p) { for (const g of ['apple', 'fig']) if (S.pocket[g] > 0) a.push({ id: `plant-${i}-${g}`, type: 'plant' }); } else if (p.water < 2) a.push({ id: `water-${i}`, type: 'water' }); });
        for (const k of Object.keys(LOST)) if (!S.lost[k]) a.push({ id: `find-${k}`, type: 'find' }); else if (S.lost[k] === 1) a.push({ id: `return-${k}`, type: 'return' });
        for (const k of BUGS) a.push({ id: `bug-${k}`, type: 'bug' });
        for (const p of PEOPLE) {
          if (busy(S, p)) continue;
          const w = S.wish[p];
          if (!w) a.push({ id: `wish-${p}`, type: 'wish' });
          else if (S.pocket[w.t] >= w.n) a.push({ id: `give-${p}`, type: 'give' });
        }
      }
      a.push({ id: 'idle', idle: true });
      return a;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (!RULES.actions(S).some((x) => x.id === id) || id === 'idle') return;
      const stone = () => { S.stones += 1; if (S.done.length >= N && S.stones >= GOAL) S.stage = 'done'; };
      if (id.startsWith('get-')) { S.pocket[id.slice(4)] += 1; return; }
      if (id.startsWith('plant-')) { const [, i, g] = id.split('-'); S.pocket[g] -= 1; S.garden[i] = { kind: g, water: 0 }; return; }
      if (id.startsWith('water-')) { S.garden[id.slice(6)].water += 1; return; }
      if (id.startsWith('find-')) { S.lost[id.slice(5)] = 1; return; }
      if (id.startsWith('return-')) { S.lost[id.slice(7)] = 2; return; }
      if (id.startsWith('bug-')) { if (!S.bugs.includes(id.slice(4))) S.bugs.push(id.slice(4)); return; }
      if (id.startsWith('wish-')) { const p = id.slice(5), w = WISHES[p][(S.wishNo[p] += 1) % WISHES[p].length]; S.wish[p] = { t: w[0], n: w[1] }; return; }
      if (id.startsWith('give-')) {
        const p = id.slice(5), w = S.wish[p];
        S.pocket[w.t] -= w.n; S.wish[p] = null;
        if (!S.helped.includes(p)) { S.helped.push(p); stone(); }
        return;
      }
      const v = variant(S);
      const note = (n) => { if (!S.notes.includes(n)) S.notes.push(n); };
      const rest = id.slice(id.indexOf('-') + 1);
      if (id.startsWith('look-')) { note(`s-${rest}`); S.look = rest; S.say = { from: 'look', id: `s-${rest}` }; }
      else if (id.startsWith('ask-')) { note(`a-${rest}`); S.say = { from: 'ask', id: rest }; }
      else if (id.startsWith('take-')) { delete S.placed[rest]; Object.assign(S, { hold: rest, say: null, look: null }); }
      else if (id === 'drop') Object.assign(S, { hold: null, say: null });
      else if (id.startsWith('put-')) {
        const here = itemsAt(S, rest);
        if (here.length >= capOf(v, rest)) delete S.placed[here[0]];
        S.placed[S.hold] = { s: rest, r: turns(v, rest, S.hold) > 1 ? 1 : 0 };
        Object.assign(S, { hold: null, say: null, look: null });
        if (task(S).auto) submit(S);
      } else if (id.startsWith('turn-')) { const p = S.placed[rest]; p.r = (p.r + 1) % turns(v, p.s, rest); Object.assign(S, { say: null, look: null }); }
      else if (id === 'try') submit(S);
      else if (id === 'hint') {
        S.hint += 1; S.look = null;
        S.say = { from: 'hint', id: v.hints[S.hint - 1] };
        emit(S, 'hint_used', { levelId: levelId(S), taskId: taskId(S), hintLevel: S.hint });
      } else if (id === 'next') after(S);
      else if (id === 'map') {
        const d = S.done[S.done.length - 1];
        emit(S, 'level_completed', { levelId: levelId(S), phase: LEVELS[d.k].phase, tasksTotal: 1, tasksCorrect: S.result.first ? 1 : 0, tasksIndependentCorrect: S.result.clean && S.result.first ? 1 : 0 });
        S.stage = 'map';
        S.stones += 1;
      } else if (id === 'go') {
        if (S.k < N - 1) { Object.assign(S, { k: S.k + 1, vi: 0, tries: 0, streak: 0 }); open(S); started(S); return; }
        S.stage = S.stones >= GOAL ? 'done' : 'free';
      }
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase(S) { return S.stage === 'done' ? 'done' : S.stage === 'free' ? 'free' : task(S).phase; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, S.stones / GOAL); },
    tags(S, a) {
      if (!['take', 'put', 'try'].includes(a.type)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    solve(S0, limit = 900) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (S.stage !== 'done' && out.length < limit) { const id = [...goodActions(S)][0]; if (!id) break; RULES.apply(S, { id }); out.push(id); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
})();
