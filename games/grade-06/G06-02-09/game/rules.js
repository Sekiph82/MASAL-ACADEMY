// Yaşam Bahçesi (G06-02-09) — kurallar. Saf ve tohumlu: çizim, saat ve ses burada yok.
// Biyoloji tek yerde durur: tozlaşma (aynı tür, başçık → tepecik), döllenme (polen tüpü → yumurtalık),
// tohumun yayılması (yapı → taşıyıcı) ve çimlenme (su + uygun sıcaklık + oksijen; ışık şart değil).
(function () {
  'use strict';
  const P = 'G06-02-09-L0';
  const LEVELS = [
    { id: P + 1, phase: 'model', hints: 3 },
    { id: P + 2, phase: 'guided', hints: 3 },
    { id: P + 3, phase: 'partial', hints: 2 },
    { id: P + 4, phase: 'independent', hints: 1 },
    { id: P + 5, phase: 'transfer', hints: 1 },
  ];
  const ERROR_TO_LEVEL = {
    E_PART: P + 1, E_SPECIES: P + 2, E_TUBE: P + 1, E_CARRIER: P + 2,
    E_CONTROL: P + 3, E_VARIABLE: P + 3, E_CONCLUDE: P + 3, E_REPAIR: P + 3, E_POLLEN: P + 1,
  };
  const SPECIES = ['mercan', 'mavi', 'sari'];
  // Tohumun ya da meyvenin yapısı hangi taşıyıcıya uygun?
  const SEEDS = { tuylu: 'ruzgar', etli: 'hayvan', cengelli: 'kurk' };
  const CARRIERS = ['ruzgar', 'hayvan', 'kurk'];
  const VARS = ['su', 'isi', 'isik'];
  // Çimlenme koşulu. Işık burada bilerek yok: fasulye tohumu karanlıkta da çimlenir, filiz sonra ışık ister.
  const sprouts = (c) => !!(c.su && c.isi && c.hava !== false);
  const needed = (v) => !sprouts({ su: v !== 'su', isi: v !== 'isi', isik: v !== 'isik', hava: true });
  // Yeni durumlar: her yerde tek eksik var. Eksik, dünyadaki belirtilerden okunur.
  const PLACES = {
    sera: { tool: 'polen' },
    buz: { tool: 'isi', soil: { su: true, isi: false, isik: true, hava: true } },
    batak: { tool: 'hava', soil: { su: true, isi: true, isik: true, hava: false } },
    magara: { tool: 'isik', soil: { su: true, isi: true, isik: false, hava: true } },
    col: { tool: 'su', soil: { su: false, isi: true, isik: true, hava: true } },
  };
  const TOOLS = ['su', 'isi', 'hava', 'isik', 'polen'];

  const level = (s) => LEVELS[s.li];
  const indep = (s) => ['independent', 'transfer'].includes(level(s).phase);
  const task = (s) => s.tasks[s.li][s.ti];
  const ev = (s, type, payload) => s.events.push({ type, levelId: level(s).id, payload: { levelId: level(s).id, ...payload } });

  function rng(seed) {
    let a = Math.imul(seed + 11, 2654435761) >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(list, r) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Çiçek görevi: 0 numaralı çiçek uyuyor; ötekiler polen kaynağı. Kaynakların sırası tohumla karışır.
  function flowerTask(key, others, r) {
    const kinds = shuffle(SPECIES, r), target = kinds[0];
    return { key: `${key}-${target}`, kind: 'cicek', flowers: [target, ...shuffle([target, ...kinds.slice(1, 1 + others)], r)] };
  }
  // Deneyin değişkenini görev değil öğrenci seçer. Bağımsız bölümde yatak dağınık gelir:
  // seçilmeyen bir koşul farklıdır (mess sırasındaki ilk uygun koşul), önce o eşitlenmelidir.
  const trial = (n, r, messy) => ({ key: `deney-${n}`, kind: 'deney', mess: messy ? shuffle(VARS, r) : null });
  function build(li, seed, visit) {
    const r = rng(seed * 131 + li * 17 + visit * 7919);
    if (li === 0) return [flowerTask('cicek', 0, r)];
    if (li === 1) return [flowerTask('cicek', 1, r), ...shuffle(Object.keys(SEEDS), r).map((k) => ({ key: `tohum-${k}`, kind: 'yay', seed: k }))];
    if (li === 2) return [trial(1, r, false), { key: 'oksijen', kind: 'gosteri', open: true }];
    if (li === 3) return [flowerTask('cicek', 2, r), trial(1, r, true), trial(2, r, true)];
    return shuffle(['sera', ...shuffle(['buz', 'batak', 'magara', 'col'], r).slice(0, 3)], r).map((p) => ({ key: `yer-${p}`, kind: 'onar', place: p, tools: shuffle(TOOLS, r) }));
  }

  function enter(s) {
    const t = task(s);
    s.hint = 0; s.pollen = null; s.set = null; s.v = null; s.guess = null; s.run = null;
    s.step = { cicek: 'topla', yay: 'yay', deney: 'hipotez', gosteri: 'gosteri', onar: 'onar' }[t.kind];
    if (t.kind === 'deney') s.set = { su: true, isi: true, isik: true };
  }
  function begin(s, li) {
    const id = LEVELS[li].id;
    s.li = li; s.ti = 0; s.visits[id] = (s.visits[id] || 0) + 1; s.first = {}; s.fb = null; s.result = null;
    s.tested = li === 3 ? [s.v3 || 'su'] : []; // 4. bölümde 3. bölümden kalan iki koşul sınanır: üçü de görülmüş olur
    s.tasks[li] = build(li, s.seed, s.visits[id]);
    enter(s); s.step = 'intro';
    ev(s, 'level_started', {});
  }
  function init(seed) {
    const s = { ver: 2, seed, li: 0, ti: 0, unlocked: 0, visits: {}, tasks: [], completed: {}, mastered: {}, events: [], done: false };
    for (let i = 1; i < LEVELS.length; i++) s.tasks[i] = build(i, seed, 1);
    begin(s, 0); return s;
  }

  function actions(s) {
    const ids = [], t = task(s);
    const sources = () => t.flowers.slice(1).map((_, i) => `al-${i + 1}-bascik`);
    if (s.step === 'intro') ids.push('start');
    if (s.step === 'topla') t.flowers.forEach((_, i) => { if (i) { ids.push(`al-${i}-bascik`, `al-${i}-tepecik`); if (t.flowers.length === 2) ids.push(`al-${i}-tac`); } }); // her kaynakta aynı işaretler: sayı doğru türü ele vermez
    if (s.step === 'kondur') { ids.push('kon-tepecik', 'kon-bascik', 'kon-tac'); if (t.flowers.length > 2) ids.push(...sources().filter((x) => x !== `al-${s.pollen}-bascik`)); }
    if (s.step === 'tup') ids.push('tup-yumurtalik', 'tup-bascik', 'tup-tac');
    if (s.step === 'meyve') ids.push('ac');
    if (s.step === 'yay') CARRIERS.forEach((c) => ids.push(`yay-${c}`));
    if (s.step === 'hipotez') { ids.push(...VARS.filter((v) => !s.tested.includes(v)).map((v) => `sor-${v}`), 'tahmin-evet', 'tahmin-hayir'); if (s.v && s.guess !== null) ids.push('kurdum'); }
    if (s.step === 'deney') { VARS.forEach((v) => ids.push(`kur-${v}`)); ids.push('baslat'); }
    if (s.step === 'sonuc') ids.push('sonuc-destek', 'sonuc-yok');
    if (s.step === 'gosteri') ids.push('kapak');
    if (s.step === 'onar') t.tools.forEach((x) => ids.push(`onar-${x}`));
    if (s.step === 'bitti') ids.push('sonraki');
    if (['topla', 'kondur', 'tup', 'yay', 'deney', 'sonuc', 'onar'].includes(s.step) && s.hint < level(s).hints) ids.push('ipucu');
    if (s.step === 'end') { if (s.li + 1 < LEVELS.length && s.unlocked > s.li) ids.push('ileri'); if (s.result.repair && s.result.repair !== level(s).id) ids.push('onarim'); ids.push('tekrar'); }
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'dinle', idle: true }];
  }

  /** Bir eylemin doğruluğu: null = karar değil, '' = doğru, aksi hâlde hata kodu. */
  function judge(s, id) {
    const t = task(s), [a, b, c] = id.split('-');
    if (a === 'al') return s.step === 'topla' && c !== 'bascik' ? 'E_PART' : null;
    if (a === 'kon') return b !== 'tepecik' ? 'E_PART' : t.flowers[s.pollen] !== t.flowers[0] ? 'E_SPECIES' : '';
    if (a === 'tup') return b === 'yumurtalik' ? '' : 'E_TUBE';
    if (a === 'yay') return SEEDS[t.seed] === b ? '' : 'E_CARRIER';
    if (a === 'baslat') { const d = VARS.filter((v) => !s.set[v]); return d.length !== 1 ? 'E_CONTROL' : d[0] !== s.v ? 'E_VARIABLE' : ''; }
    if (a === 'sonuc') return (b === 'destek') === (s.run.b === s.guess) ? '' : 'E_CONCLUDE';
    if (a === 'onar') return PLACES[t.place].tool === b ? '' : t.place === 'sera' ? 'E_POLLEN' : 'E_REPAIR';
    return null;
  }
  // İlk deneme kaydedilir. Yardım alınan ya da örnek bölümde yapılan iş bağımsız sayılmaz.
  function attempt(s, stepId, err, response) {
    const t = task(s), help = level(s).phase === 'model' ? Math.max(1, s.hint) : s.hint;
    const f = s.first[t.key] || (s.first[t.key] = { ok: true, clean: true, err: null });
    if (err) { f.ok = false; f.clean = false; f.err = f.err || err; }
    if (help) f.clean = false;
    ev(s, 'attempt', { taskId: `${level(s).id}-v${s.visits[level(s).id]}-${t.key}`, stepId, correct: !err, errorCode: err || null, hintLevel: help, response });
  }
  function finish(s) {
    const lv = level(s), f = Object.values(s.first), total = f.length, right = f.filter((x) => x.ok).length, clean = f.filter((x) => x.clean).length, ind = indep(s);
    const pass = !ind || right >= Math.ceil(total * 0.75), count = {};
    for (const x of f) if (x.err) count[ERROR_TO_LEVEL[x.err]] = (count[ERROR_TO_LEVEL[x.err]] || 0) + 1;
    s.result = { right, total, pass, repair: pass ? null : Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null };
    s.completed[lv.id] = { right, total };
    if (ind && clean === total) s.mastered[lv.id] = true;
    const open = pass || s.visits[lv.id] >= 3; // üçüncü gelişte yol açılır; ustalık işareti verilmez
    if (open && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    if (!ind) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: total, tasksCorrect: right, tasksIndependentCorrect: ind ? clean : 0 });
    s.step = 'end'; if (pass && s.li === LEVELS.length - 1) s.done = true; // geçilmeyen son bölüm zafer sayılmaz
  }
  function next(s) { if (s.ti + 1 < s.tasks[s.li].length) { s.ti += 1; enter(s); } else finish(s); }
  const go = (s, li) => { s.done = false; begin(s, li); };

  function apply(s, action) {
    const id = action.id, [a, b, c] = id.split('-'); s.events = [];
    if (id === 'dinle') return;
    const t = task(s), err = judge(s, id); s.fb = null;
    if (id === 'start') { enter(s); return; }
    if (id === 'ipucu') { s.hint += 1; const f = s.first[t.key] || (s.first[t.key] = { ok: true, clean: true, err: null }); f.clean = false; ev(s, 'hint_used', { taskId: `${level(s).id}-v${s.visits[level(s).id]}-${t.key}`, hintLevel: s.hint }); s.fb = { k: 'hint', ok: true }; return; }
    if (id === 'ileri') return go(s, s.li + 1);
    if (id === 'tekrar') return go(s, s.li);
    if (id === 'onarim') return go(s, LEVELS.findIndex((l) => l.id === s.result.repair));
    if (id === 'sonraki') { next(s); return; }
    if (a === 'al') {
      if (err) { attempt(s, 'topla', err, id); s.fb = { k: 'al', err, part: c, flower: Number(b) }; return; }
      if (s.step === 'topla') attempt(s, 'topla', '', c);
      s.pollen = Number(b); s.step = 'kondur'; s.fb = { k: 'al', ok: true, flower: s.pollen }; return;
    }
    if (a === 'kon') {
      attempt(s, 'kondur', err, `${t.flowers[s.pollen]}:${b}`); s.fb = { k: 'kon', err, ok: !err, part: b, flower: s.pollen };
      if (err === 'E_SPECIES') { s.pollen = null; s.step = 'topla'; } else if (!err) s.step = 'tup';
      return;
    }
    if (a === 'tup') { attempt(s, 'tup', err, b); s.fb = { k: 'tup', err, ok: !err, part: b }; if (!err) s.step = 'meyve'; return; }
    if (a === 'ac') { s.fb = { k: 'ac', ok: true }; s.step = 'bitti'; return; }
    if (a === 'yay') { attempt(s, 'yay', err, b); s.fb = { k: 'yay', err, ok: !err, seed: t.seed, carrier: b }; if (!err) s.step = 'bitti'; return; }
    if (a === 'kur') { s.set[b] = !s.set[b]; s.run = null; return; }
    if (a === 'sor') { s.v = b; return; }
    if (a === 'tahmin') { s.guess = b === 'evet'; return; } // önerme puanlanmaz: amaç onu gözlemle karşılaştırmak
    if (id === 'kurdum') { if (t.mess) s.set[t.mess.find((x) => x !== s.v)] = false; s.step = 'deney'; return; }
    if (a === 'baslat') {
      s.run = { a: true, b: sprouts(s.set), set: { ...s.set }, guess: s.guess };
      attempt(s, 'duzenek', err, `${s.v}:${s.guess ? 'cimlenir' : 'cimlenmez'}|${VARS.filter((v) => !s.set[v]).join('+') || 'ayni'}`);
      s.fb = { k: 'baslat', err, ok: !err, diff: VARS.filter((v) => !s.set[v]) };
      if (!err) { s.step = 'sonuc'; s.tested.push(s.v); if (s.li === 2) s.v3 = s.v; }
      return;
    }
    if (a === 'sonuc') { attempt(s, 'sonuc', err, b); s.fb = { k: 'sonuc', err, ok: !err, v: s.v, held: s.run.b === s.guess }; if (!err) s.step = 'bitti'; return; }
    if (a === 'kapak') { s.fb = { k: 'kapak', ok: true }; s.step = 'bitti'; return; }
    if (a === 'onar') { attempt(s, 'onar', err, b); s.fb = { k: 'onar', err, ok: !err, tool: b, place: t.place }; if (!err) s.step = 'bitti'; }
  }

  /** Sıradaki doğru hamle: rehberin parıltısı, ipucu ve denetim tanığı bunu kullanır. */
  function expected(s) {
    const t = task(s);
    switch (s.step) {
      case 'intro': return 'start';
      case 'topla': return `al-${t.flowers.indexOf(t.flowers[0], 1)}-bascik`;
      case 'kondur': return t.flowers[s.pollen] === t.flowers[0] ? 'kon-tepecik' : `al-${t.flowers.indexOf(t.flowers[0], 1)}-bascik`;
      case 'tup': return 'tup-yumurtalik';
      case 'meyve': return 'ac';
      case 'yay': return `yay-${SEEDS[t.seed]}`;
      case 'hipotez': {
        if (!s.v) return `sor-${VARS.find((v) => !s.tested.includes(v))}`;
        return s.guess === null ? (needed(s.v) ? 'tahmin-hayir' : 'tahmin-evet') : 'kurdum';
      }
      case 'deney': { const off = VARS.find((v) => (v === s.v ? s.set[v] : !s.set[v])); return off ? `kur-${off}` : 'baslat'; }
      case 'sonuc': return s.run.b === s.guess ? 'sonuc-destek' : 'sonuc-yok';
      case 'gosteri': return 'kapak';
      case 'onar': return `onar-${PLACES[t.place].tool}`;
      case 'bitti': return 'sonraki';
      default: return s.li + 1 < LEVELS.length && s.unlocked > s.li ? 'ileri' : 'tekrar';
    }
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 300) { const id = expected(s); if (!actions(s).some((x) => x.id === id)) throw new Error(`${s.step}: ${id}`); route.push(id); apply(s, { id }); }
    return route;
  }
  const RULE = { al: 'K1', kon: 'K1', tup: 'K2', yay: 'K3', baslat: 'K4', sonuc: 'K5', onar: 'K6' };

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, SPECIES, SEEDS, VARS, PLACES, TOOLS,
    init, actions, apply, level, task, judge, expected, solve, sprouts, needed,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'end' ? 0.95 : s.ti / s.tasks[s.li].length)) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; go(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
    tags(s, a) { const e = judge(s, a.id), k = RULE[a.id.split('-')[0]]; return e === null || !k ? [] : [`${k}:${e ? 'violate' : 'follow'}`]; },
  };
})();
