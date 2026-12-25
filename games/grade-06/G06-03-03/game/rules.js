// Saf kurallar: hangi sözcük yutulur, hangi dost yakalanır, neyi nereye taşımak doğrudur, ne öğrenildi.
// Yürüyüş ve kovalama labirent.js'tedir. Sıra (dizin) ile salon kimliği ayrıdır; kayıt kimlikle tutulur.
(() => {
  'use strict';
  const C = window.KE_CONTENT, { ITEMS, TASKS, GLOSS, HINT, LEVELS, FINAL, GROUPS, ERROR_TO_LEVEL, PROPS, put, fill } = C;
  const MEB = window.KE_MEB || { tests: [] };
  const MAPS = window.KE_MAZE.MAPS;
  const INDEP = new Set(['independent', 'transfer']);
  const TASK = Object.fromEntries(TASKS.map((t) => [t.id, t]));
  const INDEX = Object.fromEntries(LEVELS.map((l, i) => [l.id, i]));
  // Eski (beş salonlu) kayıtların sırası.
  const OLD = ['L01', 'L02', 'L03', 'L04', 'L05'].map((k) => 'G06-03-03-' + k);
  const MODE = { syn: 'eat', ant: 'fly', patch: 'patch', pair: 'pair', gate: 'gate', twin: 'twin', owl: 'owl', gap: 'gap', repeat: 'pair', fix: 'fix', letter: 'letter', sirala: 'sirala', ayikla: 'ayikla', sahne: 'sahne', kur: 'kur', zincir: 'zincir', iz: 'iz' };
  const EXAM = new Set(['L20']); // düz sınav sayfaları
  const BOARDS = new Set(['cift', 'hafiza']); // bütün çiftler aynı tahtada
  const DOORS = ['es', 'zit', 'ilgili'];
  const poolOf = (key) => TASKS.filter((t) => t.hall === key);
  const need = (n) => Math.ceil((n * 3) / 4);

  function rng(...n) { let a = n.reduce((h, x) => Math.imul(h ^ (x + 0x9e3779b9), 0x85ebca6b) >>> 0, 7) >>> 0; const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r(); r(); return { r, shuffle: (l) => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; } }; }

  // Salon ya da grubun ön denemesi (kimlik olarak grubun ilk salonu kullanılır).
  const PRE = (g) => { const first = LEVELS.find((l) => l.group === g); return { ...first, mech: 'deneme', phase: 'diagnostic', n: 3, words: 5, blots: 2, help: 0, intro: 1, pre: g }; };
  const level = (s) => (s.pre ? PRE(s.pre) : LEVELS[s.li]);
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });

  // --- görev ve madde
  const itemOf = (t) => (t.item && ITEMS[t.item]) || {};
  function view(id, order) {
    const t = TASK[id]; if (!t) return null;
    const it = itemOf(t), mode = EXAM.has(t.hall) ? 'exam' : MODE[t.kind];
    const out = { ...it, ...t, id: t.id, mode, key: t.item };
    if (mode === 'eat' || mode === 'fly') out.right = it[t.kind];
    if (mode === 'pair') { out.a = t.pair[0]; out.b = t.pair[1]; out.t = out.a; out.right = out.b; }
    if (mode === 'gate') { out.a = it.pair[0]; out.b = it.pair[1]; out.right = it.relation; }
    if (mode === 'patch') { out.bad = it.versions.findIndex((v) => !v.keeps); }
    if (mode === 'letter') { out.t = t.word; out.right = t.right; }
    if (mode === 'fix') out.broken = it.culprit;
    if (mode === 'exam') { out.choices = (order || it.choices.map((_, i) => i)).map((i) => it.choices[i]); out.options = out.choices.map((c) => c.w); out.right = out.choices.findIndex((c) => c.ok); }
    return out;
  }
  const cur = (s) => (s.ti < s.tasks.length ? view(s.tasks[s.ti], s.order) : null);

  // --- görev seçimi: görülmeyen önce; aynı cümle bir gelişte iki kez gelmez.
  const sentenceOf = (t) => { const it = itemOf(t); if (t.kind === 'letter') return t.id; return t.pair ? t.pair.join('/') : it.s || it.original || it.text || it.sentences?.[0].s || (it.pair && it.pair.join('/')) || t.id; };
  function ranked(s, list, R) { return R.shuffle(list).map((t, i) => [t, i]).sort((a, b) => (s.seen[a[0].id] || 0) - (s.seen[b[0].id] || 0) || a[1] - b[1]).map((a) => a[0]); }
  function take(list, n, taken = []) {
    const used = new Set(taken.map(sentenceOf)), out = [];
    for (const t of list) { if (out.length >= n) break; const k = sentenceOf(t); if (used.has(k)) continue; used.add(k); out.push(t); }
    return out;
  }
  function choose(s, lv, R) {
    if (lv.pre) {
      // Eş ve zıt soruları; metin grubunda bunlar yoktur, boşluk ve yineleme işleri sorulur.
      const keys = new Set(LEVELS.filter((l) => l.group === lv.pre).map((l) => l.key)), of = (kinds) => TASKS.filter((t) => keys.has(t.hall) && kinds.includes(t.kind)), plain = of(['syn', 'ant']);
      return take(ranked(s, plain.length >= 3 ? plain : of(['gap', 'repeat', 'owl']), R), 3);
    }
    const own = poolOf(lv.key);
    if (lv.mech === 'sinav') return take(ranked(s, own, R), lv.n);
    if (lv.mech === 'mektup' || BOARDS.has(lv.mech)) { // bir mektup ya da bir çift tahtası: hepsi birden
      const names = [...new Set(own.map((t) => t.item))], score = (c) => own.filter((t) => t.item === c).reduce((n, t) => n + (s.seen[t.id] || 0), 0);
      const best = R.shuffle(names).sort((a, b) => score(a) - score(b))[0];
      return own.filter((t) => t.item === best);
    }
    return take(ranked(s, own, R), lv.n);
  }

  function begin(s, li, pre) {
    s.pre = pre || null; if (!pre) s.li = li;
    const lv = level(s), key = pre ? 'P-' + pre : lv.id, v = (s.visits[key] = (s.visits[key] || 0) + 1), R = rng(s.seed, li + 1, v);
    const picked = lv.mech === 'meb' ? [] : choose(s, lv, R);
    Object.assign(s, { tasks: picked.map((t) => t.id), base: picked.length, ti: 0, li0: 0, step: 'lesson', board: [], labels: [], tried: [], cargo: null, stage: 0, filled: [], joined: [], note: null, praise: null, review: null, order: null, hint: 0, hinted: false, asked: false, missed: false, firstRight: 0, right: 0, indep: 0, wrong: [], eaten: [], result: null, deal: 0, ending: false, mt: null });
    if (lv.mech === 'meb') { openMeb(s); ev(s, 'level_started', { phase: lv.phase }); return; }
    if (picked.length) { deal(s); s.step = 'lesson'; }
    ev(s, 'level_started', { phase: lv.phase }); // her salon kendi kartıyla başlar
  }

  // --- koridora nesne dağıt
  const vw = (w) => ({ w, t: 'word', k: w });
  // Yuvalar birbirinden olabildiğince uzak seçilir: levhalar üst üste binmez. Yerinde duran nesne yerini korur.
  function seat(s, list, R) {
    const slots = MAPS[level(s).map].slots, old = new Map(s.board.filter((b) => !b.held).map((b) => [b.t + ':' + b.k, b.slot])), used = [];
    for (const o of list) { const at = o.slot ?? old.get(o.t + ':' + o.k); if (at !== undefined && !used.includes(at)) { o.slot = at; used.push(at); } else delete o.slot; }
    const gap = (i, j) => Math.abs(slots[i].x - slots[j].x) + Math.abs(slots[i].y - slots[j].y) * 2.5;
    for (const o of list) {
      if (o.slot !== undefined) continue;
      const free = R.shuffle([...slots.keys()].filter((i) => !used.includes(i)));
      free.sort((a, b) => Math.min(8, ...used.map((u) => gap(b, u))) - Math.min(8, ...used.map((u) => gap(a, u))));
      o.slot = free[0]; used.push(o.slot);
    }
    return list.sort((a, b) => a.slot - b.slot);
  }
  function deal(s) {
    const lv = level(s), t = cur(s), R = rng(s.seed, s.li + 31, s.visits[s.pre ? 'P-' + s.pre : lv.id], ++s.deal);
    s.seen[t.id] = (s.seen[t.id] || 0) + 1;
    if (t.mode === 'exam') s.order = R.shuffle(t.choices.map((_, i) => i));
    if (lv.mech === 'mektup' || BOARDS.has(lv.mech)) for (const id of s.tasks) s.seen[id] ||= 1;
    s.tried = []; s.note = null; s.cargo = null; s.stage = 0; s.filled = []; s.proof = false;
    // Çeldiriciler göreve özeldir (item.lure): aynı sözcük türünde, cümleye dilce uyan, anlamca yanlış sözcükler.
    if (t.mode === 'fly') {
      s.board = [];
      const must = [t.right, t.sense, t.syn, t.near].filter(Boolean), [first, ...rest] = t.lure || [];
      s.labels = R.shuffle([...new Set([...must, ...(first ? [first] : []), ...R.shuffle(rest)])].slice(0, 4));
      s.step = 'lens'; return;
    }
    s.labels = [];
    if (t.mode === 'exam') { s.board = []; s.review = null; s.step = 'page'; return; }
    let list = [];
    if (t.mode === 'eat') {
      const must = [t.right, t.ant, t.near, t.sense].filter(Boolean);
      const [first, ...rest] = t.lure || [];
      list = [...new Set([...must, ...(first ? [first] : []), ...R.shuffle(rest)])].slice(0, lv.words).map(vw);
    } else if (t.mode === 'pair') {
      const all = BOARDS.has(lv.mech) ? s.tasks.slice(s.ti).map(view) : [t];
      list = all.flatMap((x) => [vw(x.a), vw(x.b)]);
      const lone = R.shuffle(all.flatMap((x) => x.lone || [])).filter((w, i, a) => a.indexOf(w) === i);
      list.push(...lone.slice(0, Math.max(0, (lv.mech === 'cift' ? 9 : lv.mech === 'hafiza' ? 9 : t.text ? 5 : 4) - list.length)).map(vw));
    } else if (t.mode === 'patch') {
      list = R.shuffle([0, 1]).map((v, i) => ({ w: `${i + 1}. yama: ${t.versions[v].patch}`, t: 'patch', k: 'p' + i, v }));
      s.order = list.map((o) => o.v);
    } else if (t.mode === 'sirala') {
      list = [...t.cards.map((c) => vw(c.w)), { w: 'yes', t: 'basket', k: 'yes', fixed: true }, { w: 'no', t: 'basket', k: 'no', fixed: true }];
    } else if (t.mode === 'ayikla') {
      list = [...[...t.fit, ...t.no.map((x) => x.w)].map(vw), { w: 'Hazır', t: 'desk', k: 'ok', fixed: true }];
    } else if (t.mode === 'sahne') {
      list = [...new Set(t.parts.flatMap(([o, now, want]) => (now === want ? [PROPS[o][2 - now][0]] : [PROPS[o][1 + want][0], PROPS[o][1 + now][1]])))].map(vw);
    } else if (t.mode === 'kur') {
      list = [...t.slots, ...t.lure.map((x) => x.w)].map(vw);
    } else if (t.mode === 'zincir') {
      list = [...t.same, ...t.opp, ...t.lure].map(vw);
    } else if (t.mode === 'iz') {
      list = [t.clue.ok, ...t.clue.no].map(vw);
    } else if (t.mode === 'gate') {
      list = [{ w: `${t.a} · ${t.b}`, t: 'bundle', k: 'bundle' }, ...DOORS.map((d) => ({ w: d, t: 'door', k: d, fixed: true }))];
    } else if (t.mode === 'twin') {
      list = [...t.sentences.map((_, i) => ({ w: 'Masa ' + (i + 1), t: 'table', k: 'm' + i, v: i, rel: t.sentences[i].rel, fixed: true })), ...t.words.map(vw)];
    } else if (t.mode === 'owl') {
      const others = R.shuffle(poolOf('L11').map((x) => itemOf(x)).filter((it) => it.right && it.right !== t.right && it.s !== t.s).map((it) => it.right)).slice(0, 2);
      list = [{ w: t.owl, t: 'owl', k: 'owl', fixed: true }, ...[t.right, ...t.wrong.map((x) => x.w).filter((w) => w !== t.owl), ...others].map(vw)];
    } else if (t.mode === 'gap') {
      list = [{ w: 'Sayfa', t: 'page', k: 'page', fixed: true }, ...[t.right, ...t.wrong.map((x) => x.w)].map(vw)];
    } else if (t.mode === 'fix') {
      // Anlamı bozan sözcük ve metinden elle seçilmiş üç şüpheli.
      list = [t.broken, ...t.others].map(vw);
    } else if (t.mode === 'letter') {
      const all = s.tasks.map((id) => TASK[id]);
      list = [...all.map((x) => x.right), ...t.wrong.map((x) => x.w)].map(vw);
    }
    s.board = seat(s, [...new Map(list.map((o) => [o.t + ':' + o.k, o])).values()], R); s.step = 'maze';
  }
  // Yama sökülünce ya da bozuk sözcük çıkarılınca ikinci aşama: boşluk ve doğru sözcüğü taşıma.
  function stage2(s, holeSlot) {
    const t = cur(s), R = rng(s.seed, s.li + 77, ++s.deal);
    s.stage = 1; s.tried = []; s.cargo = null;
    const list = [{ w: 'boşluk', t: 'hole', k: 'hole', slot: holeSlot, fixed: true }, ...[t.right, ...t.wrong.map((x) => x.w)].map(vw)];
    s.board = []; s.board = seat(s, list, R);
  }

  function init(seed) {
    const s = { v: 2, seed: seed || 1, visits: {}, open: { [LEVELS[0].id]: true }, completed: {}, mastered: {}, star: {}, skipped: {}, fails: {}, seen: {}, miss: {}, codes: {}, meb: {}, day: 0, finalDay: 0, ended: false, events: [], done: false, li: 0 };
    begin(s, 0); return s;
  }
  // Eski kayıt (v yok): salon dizini beş salonlu sıraya göreydi. Kimlikler anlamını korur; açık salonlar yeni sırada açık kalır.
  function migrate(s) {
    if (!s) return s;
    if (s.v === 2) { // salonların işi değiştiyse yarım kalan geliş baştan başlar; bitenler ve yıldızlar aynı kalır
      const lv = level(s); if (s.step !== 'end' && lv.mech !== 'meb' && (s.tasks || []).some((id) => !TASK[id] || (!s.pre && TASK[id].hall !== lv.key))) { begin(s, s.li, s.pre); s.events = []; }
      return s;
    }
    const completed = s.completed || {}, reached = [...Object.keys(completed), ...OLD.slice(0, (s.unlocked || 0) + 1)];
    let far = Math.max(0, ...reached.map((id) => INDEX[id] ?? 0));
    const done = Math.max(-1, ...Object.keys(completed).map((id) => INDEX[id] ?? -1));
    far = Math.max(far, Math.min(LEVELS.length - 1, done + 1));
    const open = {}; for (let i = 0; i <= far; i++) open[LEVELS[i].id] = true;
    const li = INDEX[OLD[s.li]] ?? 0;
    const n = { v: 2, seed: s.seed || 1, visits: { ...s.visits }, open, completed: { ...completed }, mastered: { ...s.mastered }, star: { ...s.mastered }, skipped: {}, fails: { ...s.fails }, seen: {}, miss: {}, codes: {}, meb: {}, day: 0, finalDay: 0, ended: false, events: [], done: false, li };
    begin(n, li); n.events = [];
    for (const k of Object.keys(s)) delete s[k];
    return Object.assign(s, n);
  }

  // --- eylemler
  const usable = (s, b) => !b.held && !s.tried.includes(b.k);
  function actions(s) {
    const ids = [], lv = level(s);
    if (s.step === 'lesson') ids.push('learn');
    if (s.step === 'maze') s.board.forEach((b, i) => { if (usable(s, b)) ids.push('word-' + i); });
    if (s.step === 'lens') ids.push('lens');
    if (s.step === 'ant') s.labels.forEach((w, i) => { if (!s.tried.includes(w) && !s.joined.includes(i)) ids.push('fly-' + i); });
    if (s.step === 'page') { if (s.review) ids.push('next'); else cur(s).options.forEach((_, i) => ids.push('opt-' + i)); }
    if ((s.step === 'maze' || s.step === 'ant') && !s.hint && lv.phase !== 'transfer') ids.push('hint');
    if (s.step === 'meb') {
      const test = MEB.tests[s.mt];
      if (test) {
        const m = s.meb[test.title];
        if (!m.done) { for (const q of test.questions) for (const x of 'ABCD') ids.push(`meb-${q.no}-${x}`); if (test.questions.every((q) => m.ans[q.no])) ids.push('mebfinish'); }
        else { ids.push('mebretry'); const r = mebResult(s); if (r.repair) ids.push('mebrepair'); if (MEB.tests.length > 1) ids.push('again'); }
      }
    }
    if (s.step !== 'end' && s.step !== 'meb' && !(s.step === 'lesson' && !s.li0)) ids.push('restart');
    if (s.step === 'end') {
      const nx = nextOf(s); if (nx !== null) ids.push('onward');
      if (s.result.repair && s.result.repair !== lv.id) ids.push('repair');
      if (s.ending) { if (starless(s) !== null) ids.push('nostar'); if (unseenHall(s) !== null) ids.push('unseen'); ids.push('exam'); }
      ids.push('again');
    }
    LEVELS.forEach((l, i) => { if (s.open[l.id] && (i !== s.li || s.pre)) ids.push('level-' + i); });
    GROUPS.forEach((g) => { if (canPre(s, g)) ids.push('pre-' + g); });
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  // Ön deneme: grubun ilk salonunun kural kartında önerilir (grupta bitmemiş salon varsa).
  function canPre(s, g) {
    const halls = LEVELS.filter((l) => l.group === g);
    return !s.pre && s.step === 'lesson' && !s.li0 && s.li === INDEX[halls[0].id] && halls.some((l) => !s.completed[l.id] && !s.skipped[l.id]);
  }
  const nextOf = (s) => { if (s.pre) { const i = LEVELS.findIndex((l) => s.open[l.id] && !s.completed[l.id] && !s.skipped[l.id]); return i >= 0 ? i : null; } const i = s.li + 1; return i < LEVELS.length && s.open[LEVELS[i].id] ? i : null; };
  const starless = (s) => { const i = LEVELS.findIndex((l) => l.group !== 'sinav' && s.open[l.id] && !s.star[l.id]); return i >= 0 ? i : null; };
  const unseenOf = (s, lv) => poolOf(lv.key).filter((t) => !s.seen[t.id]).length;
  const unseenHall = (s) => { let best = null, n = 0; LEVELS.forEach((l, i) => { const u = l.group === 'sinav' || !s.open[l.id] ? 0 : unseenOf(s, l); if (u > n) { n = u; best = i; } }); return best; };

  // Doğrudan ısırılan işlerde (sahne, cümle kurma, zincir, iz sürme) yargı ve sıradaki doğru sözcük.
  const DIRECT = new Set(['sahne', 'kur', 'zincir', 'iz']);
  const wanted = (s, t) => (s.proof ? t.mean.ok : t.clue.ok);
  const links = (s, t) => { const last = s.filled.length ? s.filled[s.filled.length - 1] : t.t, g = t.opp.includes(last) ? 1 : 0, rel = t.steps[s.filled.length]; return { rel, ok: [[t.t, ...t.same], t.opp][rel === 'es' ? g : 1 - g].filter((w) => w !== t.t && !s.filled.includes(w)), last }; };
  const changes = (s, t, w) => t.parts.findIndex(([o, now, want], i) => now !== want && !s.filled.includes(i) && PROPS[o][1 + want][0] === w);
  function direct(s, t, w) {
    if (t.mode === 'iz') return w === wanted(s, t) ? '' : s.proof ? 'E_OTHER' : 'E_NEAR';
    if (t.mode === 'kur') return t.slots.includes(w) ? '' : t.lure.find((x) => x.w === w)?.code || 'E_OTHER';
    if (t.mode === 'zincir') { const l = links(s, t); if (l.ok.includes(w)) return ''; return [...t.same, ...t.opp].includes(w) ? (l.rel === 'es' ? 'E_OPPOSITE' : 'E_SAME') : 'E_NEAR'; }
    if (changes(s, t, w) >= 0) return '';
    if (t.parts.some(([o, now, want]) => now !== want && PROPS[o][1 + now][1] === w)) return 'E_SAME';
    return t.parts.some(([o, now, want]) => now === want && PROPS[o][2 - now][0] === w) ? 'E_OPPOSITE' : 'E_OTHER';
  }
  const collected = (s, t) => (t.fit.every((w) => s.filled.includes(w)) && s.filled.length === t.fit.length ? '' : s.filled.some((w) => !t.fit.includes(w)) ? 'E_NEAR' : 'E_OTHER');
  // Bir ısırığın yargısı (durumu değiştirmez): null = yargı değil (alma, boş bakış), '' = doğru, yoksa hata kodu.
  const EXAM_CODE = { opposite: 'E_SAME', sense: 'E_SENSE' };
  function judge(s, id) {
    const t = cur(s); if (!t) return null;
    const i = Number(id.split('-')[1]);
    if (id.startsWith('opt-')) return i === t.right ? '' : EXAM_CODE[t.kind] || 'E_NEAR';
    if (id.startsWith('fly-')) return word(t, s.labels[i]);
    const o = s.board[i]; if (!o || !usable(s, o)) return null;
    if (t.mode === 'eat') return word(t, o.w);
    if (DIRECT.has(t.mode)) return direct(s, t, o.w);
    if (t.mode === 'ayikla') return o.t === 'desk' && s.filled.length ? collected(s, t) : null;
    if (t.mode === 'letter') return s.tasks.some((id, k) => k >= s.ti && TASK[id].right === o.w) ? '' : wrongOf(t, o.w);
    if (t.mode === 'patch' && s.stage === 0) return o.v === t.bad ? '' : 'E_PATCH';
    if (t.mode === 'fix' && s.stage === 0) return o.w === (s.proof ? t.clue.ok : t.broken) ? '' : 'E_OTHER';
    if (o.t === 'word') return null; // sözcüğü ağza almak yargı değildir; yargı bırakınca verilir
    if (t.mode === 'pair') return null;
    const c = s.cargo; if (!c) return null;
    if (o.t === 'basket') { const card = t.cards.find((x) => x.w === c.w); return (o.k === 'yes') === card.yes ? '' : card.yes ? 'E_OTHER' : 'E_NEAR'; }
    if (o.t === 'door') { if (o.k === t.right) return ''; return o.k === 'es' ? 'E_SAME' : o.k === 'zit' ? 'E_OPPOSITE' : 'E_NEAR'; }
    if (o.t === 'table') { const se = t.sentences[o.v]; if (se.word === c.w) return ''; return t.sentences.some((x) => x.word === c.w) ? 'E_SENSE' : wrongOf(t, c.w); }
    if (o.t === 'owl' || o.t === 'hole' || o.t === 'page' || o.t === 'book') return c.w === t.right ? '' : wrongOf(t, c.w);
    return null;
  }
  // Çift avında yargı ikinci sözcükte verilir.
  function judgePair(s, id) {
    const t = cur(s), o = s.board[Number(id.split('-')[1])]; if (!t || t.mode !== 'pair' || !s.cargo || !o || !usable(s, o)) return null;
    return pairAt(s, s.cargo.w, o.w) >= 0 ? '' : 'E_OTHER';
  }
  const pairAt = (s, a, b) => s.tasks.findIndex((id, i) => { if (i < s.ti) return false; const p = TASK[id].pair; return p && p.includes(a) && p.includes(b); });
  const wrongOf = (t, w) => t.wrong?.find((x) => x.w === w)?.code || 'E_OTHER';
  // Yanlışın açıklaması: sözcüğe özel neden, yoksa görevin hata türü açıklaması.
  const whyOf = (t, w, code) => (t.mode === 'exam' ? t.choices[w]?.why : t.wrong?.find((x) => x.w === w)?.why || t.explain?.[code]) || '';
  const word = (t, w) => {
    if (w === t.right) return '';
    if (w === t.sense) return 'E_SENSE';
    if (t.kind === 'syn' && w === t.ant) return 'E_OPPOSITE';
    if (t.kind === 'ant' && w === t.syn) return 'E_SAME';
    return w === t.near ? 'E_NEAR' : 'E_OTHER';
  };
  const hintLevel = (s) => { const lv = level(s), t = cur(s); return Math.max(lv.help && (lv.help === 2 || t.kind === 'syn') ? 1 : 0, s.hinted ? 1 : 0); };
  function attempt(s, err, response) {
    const t = cur(s);
    ev(s, 'attempt', { taskId: t.id, stepId: 'pick', correct: !err, errorCode: err || null, hintLevel: hintLevel(s), response: String(response) });
  }
  function miss(s, err) {
    const t = cur(s), lv = level(s);
    s.wrong.push(err); s.miss[t.id] = (s.miss[t.id] || 0) + 1; s.codes[err] = (s.codes[err] || 0) + 1;
    if (!s.missed && INDEP.has(lv.phase) && lv.mech !== 'sinav' && s.tasks.length < s.base + 2) {
      const have = s.tasks.map((id) => TASK[id]), n = take(ranked(s, poolOf(lv.key).filter((x) => x.kind === t.kind && !s.tasks.includes(x.id) && lv.mech !== 'mektup' && !BOARDS.has(lv.mech)), rng(s.seed, s.deal, s.wrong.length)), 1, have)[0];
      if (n) s.tasks.push(n.id);
    }
    s.missed = true;
  }
  function solved(s, praise) {
    const t = cur(s);
    s.praise = { task: t.id, ...praise }; s.right += 1;
    const retest = s.ti >= s.base;
    if (!s.missed && !retest) s.firstRight += 1;
    if (!s.missed && !retest && !hintLevel(s)) s.indep += 1; // eklenen iş bağımsız sayıya girmez
    if (s.miss[t.id] && !s.missed) delete s.miss[t.id];
    s.ti += 1; s.hint = 0; s.hinted = false; s.missed = false;
    if (s.ti < s.tasks.length) { if ((t.mode === 'pair' && BOARDS.has(level(s).mech)) || t.mode === 'letter') { s.cargo = null; } else if (t.mode === 'exam') { s.review.done = true; } else deal(s); } else if (t.mode !== 'exam') finish(s);
  }

  function bite(s, id) {
    const t = cur(s), i = Number(id.split('-')[1]);
    if (id.startsWith('fly-')) {
      const w = s.labels[i], err = judge(s, id); attempt(s, err, w);
      if (err) { s.tried.push(w); s.note = { task: t.id, w, err }; return miss(s, err); }
      s.eaten.push(w);
      return solved(s, { w });
    }
    const o = s.board[i];
    if (t.mode === 'letter') {
      const err = judge(s, id); attempt(s, err, o.w);
      if (err) { s.tried.push(o.k); s.note = { task: t.id, w: o.w, err }; return miss(s, err); }
      const j = s.tasks.findIndex((x, k) => k >= s.ti && TASK[x].right === o.w); [s.tasks[s.ti], s.tasks[j]] = [s.tasks[j], s.tasks[s.ti]];
      o.held = true; s.eaten.push(o.w);
      return solved(s, { w: o.w });
    }
    if (t.mode === 'eat') {
      const err = judge(s, id); attempt(s, err, o.w);
      if (err) { s.tried.push(o.k); s.note = { task: t.id, w: o.w, err }; return miss(s, err); }
      s.eaten.push(o.w);
      return solved(s, { w: o.w });
    }
    if (DIRECT.has(t.mode)) {
      const err = judge(s, id); attempt(s, err, o.w);
      if (err) { if (t.mode !== 'zincir') s.tried.push(o.k); s.note = { task: t.id, w: o.w, err }; return miss(s, err); }
      if (t.mode === 'iz') {
        if (s.proof) return solved(s, { w: o.w });
        s.proof = true; s.tried = []; s.praise = { task: t.id, w: o.w, part: true }; s.board = [];
        s.board = seat(s, [t.mean.ok, ...t.mean.no].map(vw), rng(s.seed, s.li + 53, ++s.deal)); return;
      }
      o.held = true; s.filled.push(t.mode === 'sahne' ? changes(s, t, o.w) : o.w);
      const left = t.mode === 'sahne' ? t.parts.some(([, now, want], i) => now !== want && !s.filled.includes(i)) : s.filled.length < (t.mode === 'kur' ? t.slots : t.steps).length;
      if (left) { s.praise = { task: t.id, w: o.w, part: true }; return; }
      return solved(s, { w: o.w });
    }
    if (t.mode === 'ayikla') {
      if (o.t === 'word') { o.held = true; s.filled.push(o.w); return; }
      if (!s.filled.length) { s.note = { task: t.id, need: true }; return; }
      const err = judge(s, id), got = s.filled.join(', '); attempt(s, err, got);
      if (!err) return solved(s, { w: got });
      s.note = { task: t.id, w: s.filled.find((w) => !t.fit.includes(w)) || null, err };
      for (const b of s.board) b.held = false; s.filled = []; return miss(s, err);
    }
    if ((t.mode === 'patch' || t.mode === 'fix') && s.stage === 0) {
      const err = judge(s, id); attempt(s, err, o.w);
      if (err) { s.tried.push(o.k); s.note = { task: t.id, w: o.w, err, v: o.v }; return miss(s, err); }
      s.praise = { task: t.id, w: o.w, part: true, proof: s.proof };
      // Düzeltme gecesi: bozan sözcük bulununca önce onu ele veren sözler kanıt olarak gösterilir.
      if (t.mode === 'fix' && !s.proof) {
        s.proof = true; s.tried = []; s.board = [];
        s.board = seat(s, [t.clue.ok, ...t.clue.no].map(vw), rng(s.seed, s.li + 53, ++s.deal)); return;
      }
      return stage2(s, o.slot);
    }
    if (t.mode === 'pair') {
      if (!s.cargo) { o.held = true; s.cargo = { w: o.w, k: o.k }; return; }
      const err = judgePair(s, id), a = s.cargo.w; attempt(s, err, a + ' / ' + o.w);
      const back = () => { const b = s.board.find((x) => x.k === s.cargo.k && x.held); if (b) b.held = false; s.cargo = null; };
      if (err) { s.note = { task: t.id, w: o.w, a, err }; back(); return miss(s, err); }
      const j = pairAt(s, a, o.w); [s.tasks[s.ti], s.tasks[j]] = [s.tasks[j], s.tasks[s.ti]];
      o.held = true; s.cargo = null; s.eaten.push(a, o.w);
      return solved(s, { w: o.w, a });
    }
    // taşıma görevleri: sözcük ya da çift ağza alınır, hedefe bırakılır.
    if (o.t === 'word' || o.t === 'bundle') {
      if (s.cargo) { const b = s.board.find((x) => x.k === s.cargo.k && x.held); if (b) b.held = false; }
      o.held = true; s.cargo = { w: o.w, k: o.k }; return;
    }
    if (!s.cargo) { s.note = { task: t.id, need: true }; return; }
    const err = judge(s, id), c = s.cargo; if (err === null) return; attempt(s, err, c.w + ' → ' + o.w);
    const giveBack = () => { const b = s.board.find((x) => x.k === c.k && x.held); if (b) b.held = false; s.cargo = null; };
    if (err) {
      s.note = { task: t.id, w: c.w, err, target: o.k, v: o.v };
      if (o.t === 'door') s.tried.push(o.k); // çift ağızda kalır, o kapı kapanır
      else { if (o.t !== 'basket' && !(t.mode === 'twin' && t.sentences.some((x) => x.word === c.w))) s.tried.push(c.k); giveBack(); }
      return miss(s, err);
    }
    if (t.mode === 'sirala') {
      s.filled.push(c.w); s.cargo = null;
      if (s.filled.length < t.cards.length) { s.praise = { task: t.id, w: c.w, part: true }; return; }
    }
    if (t.mode === 'twin') {
      s.filled.push(o.v); o.held = true; s.cargo = null;
      if (s.filled.length < t.sentences.length) { s.praise = { task: t.id, w: c.w, v: o.v, part: true }; return; }
    }
    return solved(s, { w: c.w, v: o.v });
  }

  function openPage(s, id) {
    const t = cur(s), i = Number(id.split('-')[1]), err = judge(s, id);
    attempt(s, err, i);
    s.review = { task: t.id, pick: i, ok: !err, order: s.order };
    if (err) { miss(s, err); s.ti += 1; s.missed = false; return; }
    solved(s, { w: t.options[i] });
  }

  function finish(s) {
    const lv = level(s), n = s.base, indep = INDEP.has(lv.phase), pass = !indep || lv.mech === 'sinav' || s.firstRight >= need(n), count = {};
    for (const e of s.wrong) if (ERROR_TO_LEVEL[e]) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    // Yıldız: hatasız ve İpucu istemeden (ilk salonların hazır yardımı yıldızı engellemez). Ustalık yalnız bağımsız salonlardan.
    const star = !s.wrong.length && !s.asked && s.right >= n;
    s.step = 'end'; s.note = null; s.board = []; s.labels = []; s.cargo = null; s.review = null;
    s.result = { first: s.firstRight, base: n, pass, star, repair: Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null };
    if (s.pre) {
      // Ön deneme: üçü de ilk denemede doğruysa grubun salonları geçilmiş sayılır.
      const passed = s.firstRight === 3 && !s.wrong.length; s.result.pass = passed; s.result.repair = null;
      if (passed) {
        const halls = LEVELS.filter((l) => l.group === s.pre); for (const l of halls) { s.open[l.id] = true; if (!s.completed[l.id]) s.skipped[l.id] = true; }
        const after = INDEX[halls[halls.length - 1].id] + 1; if (LEVELS[after]) s.open[LEVELS[after].id] = true;
      }
      ev(s, 'level_completed', { phase: lv.phase, tasksTotal: n, tasksCorrect: s.right, tasksIndependentCorrect: 0 });
      return;
    }
    s.completed[lv.id] = { first: s.firstRight, base: n }; delete s.skipped[lv.id];
    if (star) s.star[lv.id] = true;
    // Mektup yolunda ustalık iki ayrı gelişte hatasız bitirmeyi ister: tek turda şansla ustalık olmaz.
    if (indep && star) { s.clean = s.clean || {}; s.clean[lv.id] = (s.clean[lv.id] || 0) + 1; if (lv.mech !== 'mektup' || s.clean[lv.id] >= 2) s.mastered[lv.id] = true; }
    // Üçüncü başarısız bitirişte yol açılır (yarıda baştan başlatmak sayılmaz): kimse kilitli kalmaz; yıldız yine hatasız bağımsız çözüm ister.
    if (!pass) s.fails[lv.id] = (s.fails[lv.id] || 0) + 1;
    const through = pass || s.fails[lv.id] >= 3;
    if (through && s.li + 1 < LEVELS.length) s.open[LEVELS[s.li + 1].id] = true;
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: n, tasksCorrect: s.right, tasksIndependentCorrect: indep ? s.indep : 0 });
    if (lv.id === FINAL && through && !s.ended) { s.ended = true; s.ending = true; s.done = true; s.finalDay = s.day; for (let i = s.li + 1; i < LEVELS.length; i++) s.open[LEVELS[i].id] = true; }
  }

  // --- MEB masası: soru metni oyunda yoktur; yalnız numara, harf, konu.
  function openMeb(s) {
    s.step = 'meb'; s.mt = null;
    if (!MEB.tests.length) return;
    for (const t of MEB.tests) s.meb[t.title] ||= { ans: {}, done: false, tries: 0 };
    const v = s.visits[LEVELS[s.li].id] - 1;
    const open = MEB.tests.findIndex((t) => !s.meb[t.title].done);
    s.mt = open >= 0 ? open : v % MEB.tests.length;
  }
  function mebResult(s) {
    const test = MEB.tests[s.mt], m = s.meb[test.title], topics = {};
    const rows = test.questions.map((q) => ({ no: q.no, given: m.ans[q.no], ok: m.ans[q.no] === q.answer, answer: q.answer, topic: q.topic, hall: q.repairHall }));
    for (const r of rows) { const x = (topics[r.topic] ||= { right: 0, total: 0, hall: r.hall }); x.total += 1; if (r.ok) x.right += 1; }
    const weak = Object.entries(topics).filter(([, x]) => x.right < x.total).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total || b[1].total - a[1].total)[0];
    const repair = weak ? LEVELS.findIndex((l) => l.key === weak[1].hall) : -1;
    return { rows, topics, weak: weak ? weak[0] : null, repair: repair >= 0 ? repair : null, showKey: m.tries >= 2 };
  }
  function meb(s, k) {
    const test = MEB.tests[s.mt], m = s.meb[test.title], lv = level(s);
    if (k === 'mebretry') { m.ans = {}; m.done = false; return; }
    if (k === 'mebrepair') { const r = mebResult(s); s.open[LEVELS[r.repair].id] = true; return go(s, r.repair); }
    if (k === 'mebfinish') {
      m.done = true; m.tries += 1;
      const r = mebResult(s); let right = 0;
      for (const row of r.rows) { if (row.ok) right += 1; else { ev(s, 'attempt', { taskId: `${lv.id}-M${s.mt + 1}-${row.no}`, stepId: 'pick', correct: false, errorCode: 'E_OTHER', hintLevel: 0, response: row.given }); } if (row.ok) ev(s, 'attempt', { taskId: `${lv.id}-M${s.mt + 1}-${row.no}`, stepId: 'pick', correct: true, errorCode: null, hintLevel: 0, response: row.given }); }
      s.completed[lv.id] = { first: right, base: r.rows.length };
      ev(s, 'level_completed', { phase: lv.phase, tasksTotal: r.rows.length, tasksCorrect: right, tasksIndependentCorrect: m.tries === 1 ? right : 0 });
      return;
    }
    const [, no, letter] = k.split('-'); m.ans[no] = letter;
  }

  function go(s, li, pre) { const e = s.events; s.done = false; s.events = []; begin(s, li, pre); s.events = e.concat(s.events); }
  function apply(s, a) {
    const k = a.id, n = Number(k.split('-')[1]); s.events = []; s.praise = null;
    if (k === 'listen') return;
    if (k !== 'hint') s.note = null;
    if (k === 'learn') { s.li0 += 1; if (s.li0 >= level(s).intro) { const t = cur(s); s.step = !t ? 'meb' : t.mode === 'fly' ? 'lens' : t.mode === 'exam' ? 'page' : 'maze'; } return; }
    if (k === 'hint') { s.hint = 1; s.hinted = true; s.asked = true; ev(s, 'hint_used', { taskId: cur(s).id, hintLevel: 1 }); return; }
    if (k === 'lens') { s.step = 'ant'; return; }
    if (k.startsWith('word-') || k.startsWith('fly-')) return bite(s, k);
    if (k.startsWith('opt-')) return openPage(s, k);
    if (k === 'next') { if (s.ti < s.tasks.length) deal(s); else finish(s); return; }
    if (k.startsWith('meb')) return meb(s, k);
    if (k.startsWith('level-')) return go(s, n);
    if (k.startsWith('pre-')) { const g = k.slice(4); return go(s, INDEX[LEVELS.find((l) => l.group === g).id], g); }
    if (k === 'onward') return go(s, nextOf(s));
    if (k === 'nostar') return go(s, starless(s));
    if (k === 'unseen') return go(s, unseenHall(s));
    if (k === 'exam') return go(s, INDEX['G06-03-03-L19']);
    if (k === 'again' || k === 'restart') return go(s, s.li, s.pre);
    if (k === 'repair') return go(s, INDEX[s.result.repair]);
  }

  // Bilen oyuncunun sıradaki hamlesi (ajan sürücüsü ve testler için).
  function expected(s) {
    if (s.step === 'lesson') return 'learn';
    if (s.step === 'lens') return 'lens';
    if (s.step === 'page') return s.review ? 'next' : 'opt-' + cur(s).right;
    if (s.step === 'end') return nextOf(s) !== null && !s.done ? 'onward' : 'again';
    if (s.step === 'meb') { const test = MEB.tests[s.mt]; if (!test) return 'level-0'; const m = s.meb[test.title]; if (m.done) return 'again'; const q = test.questions.find((x) => m.ans[x.no] !== x.answer); return q ? `meb-${q.no}-${q.answer}` : 'mebfinish'; }
    const t = cur(s);
    if (s.step === 'ant') return 'fly-' + s.labels.indexOf(t.right);
    const at = (f) => 'word-' + s.board.findIndex((b) => usable(s, b) && f(b));
    const carry = (w, target) => (s.cargo?.w === w ? at(target) : at((b) => b.t === 'word' && b.w === w));
    switch (t.mode) {
      case 'eat': return at((b) => b.w === t.right);
      case 'sirala': { if (s.cargo) return at((b) => b.k === (t.cards.find((c) => c.w === s.cargo.w).yes ? 'yes' : 'no')); return at((b) => b.t === 'word'); }
      case 'ayikla': { const w = t.fit.find((x) => !s.filled.includes(x)); return at((b) => (w ? b.w === w : b.t === 'desk')); }
      case 'sahne': { const [o, , want] = t.parts.find(([, now, w], i) => now !== w && !s.filled.includes(i)); return at((b) => b.w === PROPS[o][1 + want][0]); }
      case 'kur': return at((b) => t.slots.includes(b.w));
      case 'zincir': { const ok = links(s, t).ok; return at((b) => ok.includes(b.w)); }
      case 'iz': return at((b) => b.w === wanted(s, t));
      case 'letter': return at((b) => b.w === t.right);
      case 'pair': {
        if (!s.cargo) return at((b) => b.w === t.a);
        const other = s.tasks.slice(s.ti).map((id) => TASK[id].pair).find((p) => p.includes(s.cargo.w));
        return at((b) => b.w === (other ? other.find((w) => w !== s.cargo.w) : t.b));
      }
      case 'patch': return s.stage === 0 ? at((b) => b.v === t.bad) : carry(t.right, (b) => b.t === 'hole');
      case 'fix': return s.stage === 0 ? at((b) => b.w === (s.proof ? t.clue.ok : t.broken)) : carry(t.right, (b) => b.t === 'hole');
      case 'gate': return s.cargo ? at((b) => b.k === t.right) : at((b) => b.t === 'bundle');
      case 'twin': { const v = t.sentences.findIndex((_, i) => !s.filled.includes(i)); return carry(t.sentences[v].word, (b) => b.v === v && b.t === 'table'); }
      default: return carry(t.right, (b) => b.t === 'owl' || b.t === 'page' || b.t === 'book');
    }
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 600) { const a = expected(s); if (!actions(s).some((x) => x.id === a)) throw new Error(`${level(s).id} ${s.step}: ${a}`); route.push(a); apply(s, { id: a }); }
    return route;
  }
  const options = (s) => (s.step === 'maze' ? s.board.map((b) => b.w) : s.step === 'ant' ? s.labels : []);
  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, PROPS, links, ITEMS, TASKS, GLOSS, HINT, GROUPS, MEB, need, init, migrate, actions, apply, level, cur, view, options, whyOf, judge: (s, id) => (cur(s)?.mode === 'pair' ? judgePair(s, id) : judge(s, id)), solve, expected, put, fill, poolOf, unseenOf, mebResult, canPre, nextOf,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, Object.keys(s.completed).length / LEVELS.indexOf(LEVELS.find((l) => l.id === FINAL)) || 0)),
    jumpTo(s, i) { migrate(s); for (let k = 0; k <= Math.min(s.unlocked ?? -1, LEVELS.length - 1); k++) s.open[LEVELS[k].id] = true; /* denetim araçları `unlocked` ile salon açar */ if (!LEVELS[i] || !s.open[LEVELS[i].id]) return false; s.events = []; go(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
    tags(s, a) {
      if (!/^(word|fly|opt)-/.test(a.id)) return [];
      const r = cur(s)?.mode === 'pair' ? judgePair(s, a.id) : judge(s, a.id); if (r === null) return [];
      return [`K${level(s).phase === 'transfer' ? 3 : a.id[0] === 'w' ? 1 : 2}:${r ? 'violate' : 'follow'}`];
    },
  };
})();
