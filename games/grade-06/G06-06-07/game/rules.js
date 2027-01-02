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
  // Her hata, o beceriyi öğreten işe döner: onur L01, ihtiyaç L02, bekleme L03, dayanak L04, sıra L07.
  const ERROR_TO_LEVEL = Object.fromEntries(Object.entries({ E_IHTIYAC: 2, E_ONUR: 1, E_BEKLE: 3, E_SIRA: 7, E_KANIT: 4 }).map(([c, n]) => [c, LEVELS[n - 1].id]));
  const VERSION = 5;
  const MIN_NOTES = 2;
  const GOAL = N + 4; // İmece: 20 ihtiyaç + 4 ayrı komşu
  const PEOPLE = ['nermin', 'dede', 'deniz', 'sevim'];
  const GOODS = ['apple', 'fig', 'shell', 'fish', 'flower'];
  // İşlerin arasındaki oyun (boulder-cove düzeni): dikme-sulama, kayıp eşya, böceğe bakıp bırakma. Öğrenme kanıtı değildir, İmece sayacını artırmaz.
  const PLOTS = 3, LOST = { gozluk: 'dede', oyuncak: 'deniz', atki: 'sevim' }, BUGS = ['kelebek', 'ugurbocegi', 'cekirge'];
  const WISHES = { nermin: [['fig', 1], ['flower', 1], ['apple', 2]], dede: [['apple', 2], ['fish', 1], ['shell', 2]], deniz: [['shell', 2], ['apple', 1], ['fish', 1]], sevim: [['apple', 1], ['flower', 1], ['shell', 1]] };
  const fresh = () => ({ garden: Array.from({ length: PLOTS }, () => null), lost: {}, bugs: [] });
  /** Süren ihtiyaçta rol alan komşu o sırada istek dilemez. */
  const busy = (S, id) => ['explore', 'result', 'card'].includes(S.stage) && [...C.TASKS[S.k].actors, ...(C.TASKS[S.k].variants[S.vi].actors || [])].some((a) => a.id === id);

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

  function open(S) {
    const v = variant(S);
    Object.assign(S, { stage: 'explore', notes: [], hold: null, look: null, hint: 0, result: null, say: null, did: [], reps: {}, placed: {}, slips: [], why: false, miss: null });
    S.order = shuffle(S, v.things.map((i) => i.id));
  }

  // ------------------------------------------------------------ eylemler (deed): dünyada yapılan iş
  const deedOf = (v, id) => v.deeds.find((d) => d.id === id);
  /** Bu eylem şu an yapılabilir mi (elde ne var, daha önce yapıldı mı, aynı yerde başka karar verildi mi). */
  const open2 = (S, d) => (d.with || null) === (S.hold || null) && !S.did.includes(d.id) && !(d.group && S.did.some((x) => deedOf(variant(S), x).group === d.group)) && (d.if || []).every((x) => got(S, x)) && !(d.unless && got(S, d.unless));
  /** Dayanak bir eylem ya da “bunlardan biri” listesidir. */
  const got = (S, n) => [].concat(n).some((x) => S.did.includes(x));
  const wayDone = (S) => variant(S).ways.find((w) => w.need.every((n) => got(S, n)));
  function act(S, d) {
    // Zararı olmayan yanlış: sonucu görülür, iş sürer; ama bu deneme “kendi başına” sayılmaz.
    if (d.soft) {
      if (!S.slips.includes(d.id)) { S.slips.push(d.id); S.errors[d.soft.code] = (S.errors[d.soft.code] || 0) + 1; }
      // “stays”: yanlışın izi dünyada kalır ve sonradan giderilir.
      if (d.stays && !S.did.includes(d.id)) S.did.push(d.id);
      S.say = { from: 'soft', id: d.id }; S.look = null;
      return;
    }
    if (d.reps) { S.reps[d.id] = (S.reps[d.id] || 0) + 1; if (S.reps[d.id] < d.reps) return; }
    S.did.push(d.id);
    if (d.with && !d.keep) { S.placed[d.with] = d.id; S.hold = null; }
    if (d.gives) S.hold = d.gives;
    Object.assign(S, { say: null, look: null });
    if (d.bad) return submit(S, d.bad);
    const i = (d.after || []).findIndex((a) => !got(S, a));
    if (i >= 0) return submit(S, d.early[[].concat(d.after[i])[0]] || d.early);
    if (wayDone(S)) finishWay(S);
  }
  /** İş oldu: kararı verdiren şeyi sahnede göstersin, sonuç sonra. */
  function finishWay(S) {
    if (variant(S).neden) Object.assign(S, { why: true, say: { from: 'why' }, look: null }); else submit(S);
  }
  /** Kanıtı gösterme: yanlış yer açıklanır, çocuk yine arar; ilk seferde bilemezse “kendi başına” sayılmaz. */
  function point(S, id) {
    const v = variant(S);
    if (v.neden.ids.includes(id)) return submit(S);
    S.miss = S.miss || id;
    S.say = { from: 'miss', id };
    S.errors.E_KANIT = (S.errors.E_KANIT || 0) + 1;
  }
  /** Tanığın yolu: önce dayanak, sonra ilk yolun eksik eylemi (gerekiyorsa eşyayı al ya da bırak). */
  function nextDeed(S) {
    const v = variant(S);
    const first = (n) => [].concat(n).map((x) => deedOf(v, x)).find((x) => !(x.with && !x.keep && S.placed[x.with]) && !(x.unless && got(S, x.unless)));
    let d = first(v.ways[0].need.find((n) => !got(S, n)) ?? []);
    for (let pre; d && (pre = [...(d.if || []), ...(d.after || [])].find((a) => !got(S, a))); ) d = first(pre);
    if (!d) return null;
    if ((d.with || null) === (S.hold || null)) return `do-${d.id}`;
    if (S.hold) return 'drop';
    const giver = v.deeds.find((x) => x.gives === d.with);
    return giver && !S.did.includes(giver.id) ? `do-${giver.id}` : `take-${d.with}`;
  }
  function init(seed) {
    const S = { v: VERSION, seed, r2: (seed >>> 0) || 1, k: 0, vi: 0, tries: 0, streak: 0, done: [], errors: {}, count: { total: 0, correct: 0, independent: 0 }, events: [],
      pocket: Object.fromEntries(GOODS.map((g) => [g, 0])), ...fresh(), wish: Object.fromEntries(PEOPLE.map((p) => [p, { t: WISHES[p][0][0], n: WISHES[p][0][1] }])), wishNo: Object.fromEntries(PEOPLE.map((p) => [p, 0])), helped: [], stones: 0 };
    open(S);
    started(S);
    return S;
  }
  /** Kayıt: sürümü tanınan kayıtta geçerli olan her şey korunur; yalnız bozuk alan onarılır. Tanınmayan kayıt null. */
  function migrate(old) {
    const obj = (o) => o && typeof o === 'object' && !Array.isArray(o);
    if (!obj(old) || ![3, 4, VERSION].includes(old.v)) return null;
    const base = init(Number(old.seed) || 1);
    const S = { ...base, ...JSON.parse(JSON.stringify(old)), events: [] };
    // Bozuk alanlar tek tek onarılır; ilerleme (biten işler, taşlar, cep, komşular) silinmez.
    for (const k of ['pocket', 'wish', 'wishNo', 'count', 'errors']) if (!obj(S[k])) S[k] = base[k];
    if (!Array.isArray(S.helped)) S.helped = base.helped;
    S.done = Array.isArray(S.done) ? S.done.filter((d) => C.TASKS[d?.k]?.variants[d.vi]) : [];
    if (!(Number.isInteger(S.k) && S.k >= 0 && S.k < N)) { S.k = Math.min(N - 1, S.done.length); S.vi = 0; S.stage = 'map'; }
    if (!C.TASKS[S.k].variants[S.vi]) { S.vi = 0; if (S.stage === 'result') S.stage = 'explore'; S.notes = null; }
    if (!['explore', 'result', 'card', 'map', 'free', 'done'].includes(S.stage)) S.stage = 'explore';
    if (!Number.isFinite(S.stones)) S.stones = base.stones + S.done.length;
    const v = C.TASKS[S.k].variants[S.vi];
    for (const k of Object.keys(fresh())) if (!S[k] || typeof S[k] !== typeof base[k]) S[k] = base[k];
    if (!Array.isArray(S.garden)) S.garden = base.garden;
    if (!Array.isArray(S.bugs)) S.bugs = base.bugs;
    S.pocket = { ...base.pocket, ...S.pocket };
    const sound = old.v === VERSION && Array.isArray(S.notes) && S.notes.every((n) => typeof n === 'string' && noteText(v, n))
      && Array.isArray(S.slips) && S.slips.every((d) => deedOf(v, d)?.soft) && Array.isArray(S.did) && S.did.every((d) => deedOf(v, d)) && obj(S.placed) && obj(S.reps) && Array.isArray(S.order) && S.order.every((i) => v.things.some((t) => t.id === i))
      && (S.hold === null || v.things.some((t) => t.id === S.hold))
      && (S.stage !== 'result' || (obj(S.result) && typeof S.result.text === 'string'));
    S.v = VERSION;
    // Eski sürüm ya da bozuk iş durumu: ilerleme korunur, süren iş baştan açılır.
    if (!sound) { if (['explore', 'result'].includes(S.stage)) open(S); else if (S.stage === 'card') { S.stage = 'map'; S.stones += 1; } else Object.assign(S, { notes: [], did: [], slips: [], placed: {}, reps: {}, hold: null, result: null, order: v.things.map((t) => t.id) }); }
    // Dört işlik eski kayıt: ada büyüdü, sıradaki işten sürer.
    if (['free', 'done', 'map'].includes(S.stage) && S.done.length < N && S.k < N - 1) { Object.assign(S, { k: S.k + 1, vi: 0, tries: 0, streak: 0 }); open(S); }
    S.events = [];
    return S;
  }

  function submit(S, bad) {
    const v = variant(S), ok = !bad, way = ok ? wayDone(S) : null;
    const r = ok
      ? { ok: true, code: null, text: [way.text, ...(v.quiet ? [] : S.did.map((d) => deedOf(v, d).say))].filter(Boolean).join(' '), why: way.why, way: v.ways.indexOf(way), seen: evidence(S) }
      : { ok: false, code: bad.code, text: bad.text, why: bad.why, seen: evidence(S) };
    if (ok && !r.seen) { r.code = 'E_KANIT'; r.why = 'İş oldu; ama karar verdiren şeye bakmamış ya da sormamıştın. Yeni durumda önce bak.'; }
    // “Kendi başına”: yardımsız, ipuçsuz ve dayanağı toplanmış. Yanlıştan sonra art arda iki farklı durum gerekir.
    r.clean = ok && r.seen && !guided(S) && S.hint === 0 && !S.slips.length && !S.miss;
    r.slip = ok && S.slips.length ? deedOf(v, S.slips[0]).soft.why : ok && S.miss ? 'Kararını verdiren yeri ilk seferde gösteremedin.' : null;
    r.pass = guided(S) ? ok : r.clean && (S.tries === 0 || S.streak >= 1);
    r.first = S.tries === 0;
    emit(S, 'attempt', { levelId: levelId(S), taskId: taskId(S), stepId: 'help', correct: ok && (guided(S) || r.seen), errorCode: r.code, hintLevel: guided(S) ? Math.max(1, S.hint) : S.hint, response: S.did.join(',') });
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
    if (S.why) return new Set([`why-${v.neden.ids[0]}`]);
    const miss = v.need.find((n) => !has(S, n)) ?? (S.notes.length < MIN_NOTES ? v.looks.find((l) => !has(S, l.id))?.id : null);
    if (miss) {
      if (look(v, miss)) return new Set([`look-${miss}`]);
      const owner = v.looks.find((l) => l.asks.some((q) => q.id === miss));
      return new Set([S.look === owner.id ? `ask-${miss}` : `look-${owner.id}`]);
    }
    const n = nextDeed(S);
    return new Set(n ? [n] : []);
  }

  const RULES = {
    LEVELS, CODES, ERROR_TO_LEVEL, VERSION, MIN_NOTES, GOAL, PEOPLE, GOODS, PLOTS, LOST, BUGS, busy, task, variant, noteText, deedOf, evidence, init, migrate, goodActions,
    actions(S) {
      const a = [];
      if (S.stage === 'explore' && S.why) {
        for (const l of variant(S).looks) a.push({ id: `why-${l.id}`, type: 'why' });
      } else if (S.stage === 'explore') {
        const v = variant(S), ready = S.notes.length >= MIN_NOTES;
        for (const l of v.looks) a.push({ id: `look-${l.id}`, type: 'look' });
        for (const q of look(v, S.look)?.asks || []) a.push({ id: `ask-${q.id}`, type: 'ask' });
        if (ready) {
          for (const i of S.order) if (i !== S.hold && !(i in S.placed) && !S.hold && !v.things.find((x) => x.id === i).given) a.push({ id: `take-${i}`, type: 'take' });
          if (S.hold) a.push({ id: 'drop', type: 'drop' });
          for (const d of v.deeds) if (open2(S, d)) a.push({ id: `do-${d.id}`, type: 'do' });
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
      else if (id.startsWith('why-')) point(S, rest);
      else if (id.startsWith('ask-')) { note(`a-${rest}`); S.say = { from: 'ask', id: rest }; }
      else if (id.startsWith('take-')) Object.assign(S, { hold: rest, say: null, look: null });
      else if (id === 'drop') { S.did = S.did.filter((x) => deedOf(v, x).gives !== S.hold); Object.assign(S, { hold: null, say: null }); }
      else if (id.startsWith('do-')) act(S, deedOf(v, rest));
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
      if (!['take', 'do'].includes(a.type)) return [];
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
