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

  // Bağımsız bölümlerde `need`: bir turda ilk denemede geçilmesi gereken geçit sayısı. Tutmazsa yeni geçitlerle yeni tur.
  const LEVELS = [
    { id: G + 1, phase: 'model', hints: 3, plan: [['path', { lamp: 'beyaz', rows: 2, intro: 'white' }], ['path', { lamp: 'kirmizi', rows: 2, intro: 'red' }]] },
    { id: G + 2, phase: 'guided', hints: 3, plan: [['path', { lamp: 'yesil', rows: 3 }], ['rays', { target: 'mavi', intro: 'rays' }], ['lamp', { mix: 3 }], ['prism', { intro: 'prism' }], ['planks', {}], ['ice', { lamp: 'beyaz', intro: 'ice' }]] },
    { id: G + 3, phase: 'independent', hints: 1, strict: true, need: 3, plan: [['shade', {}], ['clue', {}], ['which', {}], ['rays', { reverse: true }]] },
    { id: G + 4, phase: 'transfer', hints: 1, strict: true, need: 3, plan: [['sign', {}], ['cape', {}], ['ice', { colored: true }]] },
  ];
  const ERROR_TO_LEVEL = { E_KEEPS_COLOR: G + 1, E_BLACK: G + 1, E_ONE_LAMP: G + 2, E_PRISM_ADDS: G + 2, E_BAND: G + 2, E_RAYS: G + 2, E_ABSORB: G + 2, E_SAME_COLOR: G + 1 };
  const STONES = ['kirmizi', 'yesil', 'mavi', 'beyaz'];
  const ROWS = ['clue', 'which', 'sign'];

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
    // reverse: taş, görünmemesi gereken iki fenerle anlatılır; öğrenci taşın hangi ışığı yansıtacağını çıkarır.
    rays(s, o) { const target = o.target || pick(s, BASIC); return { target, reverse: !!o.reverse, dark: BASIC.filter((c) => c !== target), rays: [null, null, null], key: target }; },
    // Ters soru: fener belli, karanlıkta kaybolacak taşların HEPSİ işaretlenir.
    shade(s) {
      const lamp = pick(s, BASIC), [a, b] = shuffle(s, BASIC.filter((c) => c !== lamp)), [v, w] = shuffle(s, [lamp, 'beyaz']);
      const rows = [shuffle(s, [v, a, pick(s, ['siyah', b])]), shuffle(s, [w, b, 'siyah'])];
      return { lamp, rows, marks: [], key: lamp + '-' + rows.map((r) => r.map((c) => c[0]).join('')).join('-') };
    },
    // Ters soru: iki taşın karanlıkta nasıl göründüğü verilir, fener bulunur. İki siyah → üçüncü renk; ikisi de kendi renginde → beyaz.
    clue(s) {
      const rows = shuffle(s, LAMPS).slice(0, 2).map((l) => { const two = l === 'beyaz' ? shuffle(s, BASIC).slice(0, 2) : shuffle(s, BASIC.filter((c) => c !== l)); return { clues: two.map((c) => [c, nameOf(look(c, l))]), stones: shuffle(s, [...two, 'beyaz']), options: LAMPS.slice() }; });
      return { rows, picks: [null, null], key: rows.map((r) => r.clues.map((c) => c.join('.')).join('+')).join('-') };
    },
    // Ters soru: adı silinmiş taşın iki fenerde nasıl göründüğü verilir, taşın gerçek rengi bulunur.
    which(s) {
      const rows = shuffle(s, STONES).slice(0, 2).map((c) => { const two = c === 'beyaz' ? shuffle(s, BASIC).slice(0, 2) : shuffle(s, BASIC.filter((x) => x !== c)); return { clues: two.map((l) => [l, nameOf(look(c, l))]), options: STONES.slice() }; });
      return { rows, picks: [null, null], key: rows.map((r) => r.clues.map((x) => x.join('.')).join('+')).join('-') };
    },
    // Aynı üç buz, aynı ışık, üç ayrı örtü: en çok ışık soğuran örtü en çok ısınır.
    ice(s, o) {
      if (!o.colored) return { lamp: 'beyaz', options: shuffle(s, ['siyah', 'beyaz', 'kirmizi']), choice: null, key: 'beyaz' };
      const lamp = pick(s, BASIC), other = pick(s, BASIC.filter((c) => c !== lamp));
      return { lamp, options: shuffle(s, [lamp, 'beyaz', other]), choice: null, key: lamp + '-' + other };
    },
    // Bu ışıkta geriye ışık göndermeyen (Pırıl'ı gizleyen) pelerinlerin hepsi işaretlenir.
    cape(s) { const lamp = pick(s, BASIC), options = shuffle(s, STONES); return { lamp, options, marks: [], last: null, key: lamp + '-' + options.map((c) => c[0]).join('') }; },
    // Beyaz tabelalarda iki ok da kapkara okunmalı: ok, tabelayla aynı görünürse kaybolur.
    sign(s) { const rows = shuffle(s, BASIC).slice(0, 2).map((l) => ({ arrows: shuffle(s, BASIC.filter((c) => c !== l)), options: LAMPS.slice() })); return { rows, picks: [null, null], key: rows.map((r) => r.arrows.map((c) => c[0]).join('')).join('-') }; },
  };
  function build(s, kind, o, retest) {
    let t, guard = 0; do { t = make[kind](s, o); } while (guard++ < 30 && s.usedKeys.includes(kind + t.key));
    s.usedKeys.push(kind + t.key);
    return { kind, ...t, id: `${level(s).id}-${kind}-${t.key}${retest ? '-t' + s.usedKeys.length : ''}`, opt: o, intro: retest ? null : o.intro || null, retest: !!retest, hinted: 0, tries: 0, slip: false, fail: null };
  }

  // ---- doğruluk: bütün cevaplar ışık modelinden hesaplanır.
  const lampOk = (t, l) => t.stones.every((x) => seen(x, l));
  function rowOk(kind, row, x) {
    if (kind === 'clue') return row.clues.every(([c, v]) => nameOf(look(c, x)) === v); // x: fener
    if (kind === 'which') return row.clues.every(([l, v]) => nameOf(look(x, l)) === v); // x: taşın rengi
    return seen('beyaz', x) && row.arrows.every((a) => !seen(a, x)); // tabela görünür, iki ok kapkara
  }
  const hides = (t) => t.options.filter((c) => !seen(c, t.lamp));
  function correctOption(t, x) {
    if (t.kind === 'lamp') return lampOk(t, x);
    if (t.kind === 'prism') return x === 'beyaz';
    if (t.kind === 'ice') return amount(x, t.lamp) === Math.max(...t.options.map((c) => amount(c, t.lamp)));
    if (t.kind === 'cape') return !seen(x, t.lamp);
    return false;
  }
  const lit = (lamp) => BAND.map((c) => lamp === 'beyaz' || c === lamp);
  function ready(t) {
    if (t.kind === 'path' || ROWS.includes(t.kind)) return t.picks.every((x) => x !== null);
    if (t.kind === 'rays') return t.rays.every((x) => x !== null);
    if (t.kind === 'planks') return t.on.length > 0;
    if (t.marks) return t.marks.length > 0;
    return t.choice !== null;
  }
  // Işık yandı: sonuç yalnız fizikten okunur.
  function judge(t) {
    if (t.kind === 'path') {
      for (let r = 0; r < t.rows.length; r++) { const c = t.rows[r][t.picks[r]]; if (!seen(c, t.lamp)) return { ok: false, code: c === 'siyah' ? 'E_BLACK' : 'E_KEEPS_COLOR', row: r, col: t.picks[r], surface: c, lamp: t.lamp }; }
      return { ok: true, lamp: t.lamp };
    }
    if (t.kind === 'shade') {
      for (let r = 0; r < t.rows.length; r++) for (let c = 0; c < t.rows[r].length; c++) { const surface = t.rows[r][c], marked = t.marks.includes(r + '-' + c); if (marked === seen(surface, t.lamp)) return { ok: false, code: surface === 'siyah' ? 'E_BLACK' : 'E_KEEPS_COLOR', row: r, col: c, surface, marked, lamp: t.lamp }; }
      return { ok: true, lamp: t.lamp };
    }
    if (t.kind === 'cape') {
      const bad = t.options.find((c) => t.marks.includes(c) === seen(c, t.lamp));
      return bad ? { ok: false, code: 'E_KEEPS_COLOR', surface: bad, marked: t.marks.includes(bad), lamp: t.lamp } : { ok: true, lamp: t.lamp, surface: t.marks[0] };
    }
    if (ROWS.includes(t.kind)) {
      const i = t.rows.findIndex((row, r) => !rowOk(t.kind, row, t.picks[r])); if (i < 0) return { ok: true, row: 0 };
      const row = t.rows[i], x = t.picks[i], out = { ok: false, row: i, choice: x, code: { clue: 'E_KEEPS_COLOR', which: 'E_RAYS', sign: 'E_SAME_COLOR' }[t.kind] };
      if (t.kind === 'clue') { const [c, v] = row.clues.find(([c2, v2]) => nameOf(look(c2, x)) !== v2); return { ...out, lamp: x, surface: c, got: nameOf(look(c, x)), want: v }; }
      if (t.kind === 'which') { const [l, v] = row.clues.find(([l2, v2]) => nameOf(look(x, l2)) !== v2); return { ...out, lamp: l, surface: x, got: nameOf(look(x, l)), want: v }; }
      return { ...out, lamp: x, surface: row.arrows.find((a) => seen(a, x)) };
    }
    if (t.kind === 'rays') { const got = nameOf(t.rays); return { ok: got === t.target, code: 'E_RAYS', got, target: t.target }; }
    if (t.kind === 'planks') { const want = lit(t.lamp), ok = want.every((w, i) => w === t.on.includes(i)); return { ok, code: 'E_BAND', lamp: t.lamp, missing: !t.on.includes(BAND.indexOf(t.lamp)) }; }
    const ok = correctOption(t, t.choice), x = t.choice;
    if (t.kind === 'lamp') { const row = t.stones.findIndex((c) => !seen(c, x)), colors = new Set(t.stones.filter((c) => c !== 'beyaz')); return { ok, lamp: x, row, surface: t.stones[row], code: colors.size > 1 ? 'E_ONE_LAMP' : 'E_KEEPS_COLOR' }; }
    if (t.kind === 'prism') return { ok, lamp: x, code: 'E_PRISM_ADDS' };
    return { ok, lamp: t.lamp, surface: x, code: 'E_ABSORB' };
  }
  const answerOf = (t) => (t.kind === 'path' ? t.picks.map((c, r) => t.rows[r][c]).join('.') : t.kind === 'rays' ? t.rays.join('') : t.kind === 'planks' ? t.on.slice().sort().map((i) => BAND[i]).join('.') : t.marks ? t.marks.slice().sort().join('.') : t.picks ? t.picks.join('.') : t.choice);

  const addRound = (s) => { for (const [k, o] of level(s).plan) s.tasks.push(build(s, k, o, s.round > 1)); };
  function begin(s, li) {
    Object.assign(s, { li, ti: 0, tasks: [], done: false, round: 1, errs: [], report: null });
    addRound(s);
    s.step = s.tasks[0].intro ? 'intro' : 'gate'; s.intro = 0;
    ev(s, 'level_started', { phase: level(s).phase });
  }
  function light(s) {
    const t = task(s), r = judge(t); t.tries += 1;
    ev(s, 'attempt', { taskId: t.id, stepId: t.kind, correct: r.ok, errorCode: r.ok ? null : r.code, hintLevel: t.hinted, response: answerOf(t) });
    if (r.ok) { t.fail = null; s.step = 'crossed'; s.result = r; s.lanterns += 1; return; }
    s.errs.push(r.code); s.step = 'missed'; s.result = r; t.fail = r; t.slip = true;
  }
  // Yanlıştan sonra karanlık sahne cevabı göstermiş olur: bağımsız bölümde aynı konudan yeni bir geçit gelir,
  // öbürlerinde seçimler silinir ve taşların yeri karışır.
  function back(s) {
    const t = task(s); s.step = 'gate'; s.result = null;
    if (level(s).strict) { s.tasks[s.ti] = { ...build(s, t.kind, t.opt, true), slip: true }; return; }
    if (t.kind === 'path') { t.rows = t.rows.map((row) => shuffle(s, row)); t.picks = t.picks.map(() => null); }
    else if (t.kind === 'rays') t.rays = [null, null, null];
    else if (t.kind === 'planks') t.on = [];
    else { t.choice = null; if (t.stones) t.stones = shuffle(s, t.stones); t.options = shuffle(s, t.options); }
    t.id = `${t.id.split('~')[0]}~${t.tries}`; t.fail = null;
  }
  function tally(s) {
    // Rapor bütün turları sayar (hata sonrası temiz tur ustalık vermez); geçiş şartı yalnız son tura bakar.
    const lv = level(s), list = s.tasks, round = lv.strict ? s.tasks.slice(-lv.plan.length) : s.tasks;
    const count = {}; for (const e of s.errs) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    const repair = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null;
    // Rapor notu ile "Tekrar çalış" düğmesi aynı bölümü göstersin.
    return { total: list.length, first: list.filter((t) => !t.slip && !t.hinted).length, clean: round.filter((t) => !t.slip).length, of: round.length, need: lv.need || 0, repair, code: s.errs.find((e) => ERROR_TO_LEVEL[e] === repair) || null };
  }
  function finish(s) {
    const lv = level(s), r = tally(s);
    if (lv.strict && r.clean < r.need) { s.step = 'round'; s.result = null; s.report = r; return; }
    s.step = 'report'; s.result = null; s.report = r;
    if (lv.strict && r.first === r.total) s.mastered[lv.id] = true;
    s.completed[lv.id] = { first: r.first, total: r.total }; s.unlocked = Math.max(s.unlocked, Math.min(s.li + 1, LEVELS.length - 1));
    if (!lv.strict) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: r.total, tasksCorrect: r.total, tasksIndependentCorrect: lv.strict ? r.first : 0 });
    if (s.li === LEVELS.length - 1) s.done = true;
  }
  function init(seed) { const s = { seed, rs: Math.imul(seed, 2654435761) >>> 0, events: [], usedKeys: [], unlocked: 0, mastered: {}, completed: {}, lanterns: 0 }; begin(s, 0); return s; }

  const INTRO = { white: 2, red: 3, rays: 2, prism: 1, ice: 2 };
  const optType = (t) => (t.kind === 'ice' || t.kind === 'cape' ? 'cloth' : 'lamp');
  function actions(s) {
    const ids = [], t = task(s);
    if (s.step === 'intro') ids.push('next');
    if (s.step === 'gate') {
      if (t.kind === 'path' || t.kind === 'shade') t.rows.forEach((row, r) => row.forEach((_, c) => ids.push(`stone-${r}-${c}`)));
      else if (ROWS.includes(t.kind)) t.rows.forEach((row, r) => row.options.forEach((x) => ids.push(`pick-${r}-${x}`)));
      else if (t.kind === 'rays') [0, 1, 2].forEach((i) => ids.push(`ray-${i}-1`, `ray-${i}-0`));
      else if (t.kind === 'planks') BAND.forEach((_, i) => ids.push('plank-' + i));
      else t.options.forEach((x) => ids.push(`${optType(t)}-${x}`));
      if (ready(t)) ids.push('submit');
      if (t.hinted < level(s).hints) ids.push('hint');
    }
    if (s.step === 'missed') ids.push('retry');
    if (s.step === 'crossed') ids.push('run');
    if (s.step === 'round') { ids.push('more'); if (s.report.repair && s.report.repair !== level(s).id) ids.push('repair'); }
    if (s.step === 'report') { if (s.li + 1 < LEVELS.length) ids.push('onward'); if (s.report.repair && s.report.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  const toggle = (a, x) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
  function apply(s, a) {
    const [k, x, y] = a.id.split('-'), t = task(s); s.events = [];
    if (k === 'listen') return;
    if (k === 'next') { s.intro += 1; if (s.intro >= INTRO[t.intro]) { s.step = 'gate'; s.intro = 0; } }
    else if (k === 'stone') { if (t.kind === 'shade') t.marks = toggle(t.marks, x + '-' + y); else t.picks[+x] = t.picks[+x] === +y ? null : +y; }
    else if (k === 'pick') t.picks[+x] = y;
    else if (k === 'ray') t.rays[+x] = +y;
    else if (k === 'plank') t.on = toggle(t.on, +x);
    else if (k === 'cloth' && t.kind === 'cape') { t.marks = toggle(t.marks, x); t.last = t.marks.includes(x) ? x : t.marks[t.marks.length - 1] || null; }
    else if (k === 'lamp' || k === 'cloth') t.choice = x;
    else if (k === 'submit') light(s);
    else if (k === 'hint') { t.hinted += 1; ev(s, 'hint_used', { taskId: t.id, hintLevel: t.hinted }); }
    else if (k === 'retry') back(s);
    else if (k === 'run') { s.result = null; if (s.ti + 1 >= s.tasks.length) finish(s); else { s.ti += 1; s.step = task(s).intro ? 'intro' : 'gate'; s.intro = 0; } }
    else if (k === 'more') { s.round += 1; s.report = null; addRound(s); s.ti += 1; s.step = 'gate'; }
    else begin(s, k === 'onward' ? s.li + 1 : k === 'again' ? s.li : k === 'repair' ? LEVELS.findIndex((l) => l.id === s.report.repair) : +x);
  }
  function expected(s) {
    const t = task(s);
    if (s.step !== 'gate') return { intro: 'next', missed: 'retry', crossed: 'run', round: 'more', report: s.li + 1 < LEVELS.length ? 'onward' : 'again' }[s.step];
    if (t.kind === 'path') { const r = t.rows.findIndex((row, i) => t.picks[i] === null || !seen(row[t.picks[i]], t.lamp)); return r < 0 ? 'submit' : `stone-${r}-${t.rows[r].findIndex((c) => seen(c, t.lamp))}`; }
    if (t.kind === 'shade') { for (let r = 0; r < t.rows.length; r++) for (let c = 0; c < t.rows[r].length; c++) if (t.marks.includes(r + '-' + c) === seen(t.rows[r][c], t.lamp)) return `stone-${r}-${c}`; return 'submit'; }
    if (t.kind === 'cape') { const c = t.options.find((x) => t.marks.includes(x) === seen(x, t.lamp)); return c ? 'cloth-' + c : 'submit'; }
    if (ROWS.includes(t.kind)) { const r = t.rows.findIndex((row, i) => t.picks[i] === null || !rowOk(t.kind, row, t.picks[i])); return r < 0 ? 'submit' : `pick-${r}-${t.rows[r].options.find((x) => rowOk(t.kind, t.rows[r], x))}`; }
    if (t.kind === 'rays') { const i = t.rays.findIndex((v, j) => v !== COLORS[t.target][j]); return i < 0 ? 'submit' : `ray-${i}-${COLORS[t.target][i]}`; }
    if (t.kind === 'planks') { const want = lit(t.lamp), i = want.findIndex((w, j) => w !== t.on.includes(j)); return i < 0 ? 'submit' : 'plank-' + i; }
    if (t.choice !== null && correctOption(t, t.choice)) return 'submit';
    return `${optType(t)}-${t.options.find((x) => correctOption(t, x))}`;
  }
  function solve(state) { const s = JSON.parse(JSON.stringify(state)), route = []; while (!s.done && route.length < 400) { const id = expected(s); if (!actions(s).some((a) => a.id === id)) throw new Error(`${level(s).id}: ${id}`); route.push(id); apply(s, { id }); } return route; }
  function tags(s, a) {
    const [k, x, y] = a.id.split('-'), t = task(s), tag = (n, ok) => [`K${n}:${ok ? 'follow' : 'violate'}`];
    if (k === 'stone') return tag(1, t.kind === 'shade' ? t.marks.includes(x + '-' + y) === seen(t.rows[+x][+y], t.lamp) : seen(t.rows[+x][+y], t.lamp));
    if (k === 'pick') return tag({ clue: 1, which: 2, sign: 5 }[t.kind], rowOk(t.kind, t.rows[+x], y));
    if (k === 'plank') return tag(3, lit(t.lamp)[+x] !== t.on.includes(+x));
    if (k === 'cloth' && t.kind === 'cape') return tag(1, t.marks.includes(x) === seen(x, t.lamp));
    if (k === 'lamp' || k === 'cloth') return tag({ lamp: 1, prism: 3, ice: 4 }[t.kind], correctOption(t, x));
    if (k === 'ray') return tag(2, +y === COLORS[t.target][+x]);
    return [];
  }
  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, COLORS, BAND, INTRO, ROWS, rowOk, hides, look, seen, nameOf, amount, lit, init, actions, apply, level, task, judge, ready, expected, solve, tags, optType,
    step: (s) => ({ kind: s.step === 'gate' ? task(s).kind : s.step }),
    phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'report' ? 0.97 : s.ti / s.tasks.length)) / LEVELS.length)),
    structureWitness: () => ({ version: 1, fill: 1, routes: [1, 2, 3].map((seed) => ({ seed, actions: solve(init(seed)) })) }),
    goodActions: (s) => new Set([expected(s)]),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; begin(s, i); return true; },
  };
})();
