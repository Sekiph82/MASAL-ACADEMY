// Elektrik Dedektifi (G06-02-22) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Nesne ölçülür → kanıtla ayrılır → pil yolunun boşluğuna takılır → şalter → ışık → dövüş. Dövüş görünümde (dunya.js) oynanır;
// dalganın ilerleyip ilerleyemeyeceğine buradaki yollar karar verir: karanlık bir yol varken 'advance' yasal değildir.
(() => {
  'use strict';
  // Nesnenin dokunma noktaları: [x, y, parça]. x ve y, resmin 0–1 oranıdır. Parça iletiyorsa o parçanın iki noktası arasında yol kapanır.
  // main: nesne devreye takılınca maşaların tuttuğu iki nokta.
  const two = (part, xa = 0.14, xb = 0.86, y = 0.5) => ({ pts: [[xa, y, part], [xb, y, part]], main: [0, 1] });
  const KINDS = {
    bakir: { ...two('bakir'), cond: ['bakir'] },
    kasik: { ...two('celik'), cond: ['celik'] },
    anahtar: { ...two('pirinc'), cond: ['pirinc'] },
    folyo: { ...two('aluminyum'), cond: ['aluminyum'] },
    kalem: { pts: [[0.09, 0.5, 'grafit'], [0.36, 0.5, 'tahta'], [0.64, 0.5, 'tahta'], [0.91, 0.5, 'grafit']], main: [0, 3], cond: ['grafit'], shell: 'tahta' },
    kablo: { pts: [[0.12, 0.5, 'tel'], [0.38, 0.5, 'kilif'], [0.62, 0.5, 'kilif'], [0.88, 0.5, 'tel']], main: [0, 3], cond: ['tel'], shell: 'kilif' },
    tuzlu: { pts: [[0.36, 0.42, 'su'], [0.64, 0.42, 'su'], [0.16, 0.62, 'cam'], [0.84, 0.62, 'cam']], main: [0, 1], cond: ['su'], shell: 'cam' },
    saf: { pts: [[0.36, 0.42, 'su'], [0.64, 0.42, 'su'], [0.16, 0.62, 'cam'], [0.84, 0.62, 'cam']], main: [0, 1], cond: [], shell: 'cam' },
    cetvel: { ...two('plastik'), cond: [] },
    tahta: { ...two('tahta'), cond: [] },
    cam: { ...two('cam'), cond: [] },
    silgi: { ...two('kaucuk', 0.24, 0.76), cond: [] },
    ip: { ...two('pamuk'), cond: [] },
    seramik: { ...two('seramik'), cond: [] },
    kagit: { ...two('kagit'), cond: [] },
    // Görünüşü aynı ikizler: ayıran tek şey deneydir.
    kasikM: { ...two('metal'), cond: ['metal'], look: 'kasikX' },
    kasikP: { ...two('plastik'), cond: [], look: 'kasikX' },
    cubukG: { ...two('grafit'), cond: ['grafit'], look: 'cubukX' },
    cubukP: { ...two('plastik'), cond: [], look: 'cubukX' },
  };
  const ID = 'G06-02-22';
  // paths: { pad: haritadaki kule ya da 'isil' (kahramanın feneri), gaps: 'il' (yol kapanmalı) | 'ya' (ayırıcı, yol açık kalmalı) }
  // skin: iki maddeli eşyanın elle tutulan dışı da ölçülür. guess: ölçmeden önce kısa tahmin (puanlanmaz).
  // cut: dalganın ortasında Işıl'ın feneri kopar; dövüş durur, yol yeniden kapatılır.
  // wave: görünüm için dalga reçetesi. shell: kabuğu yalnız o kulenin ışığında açılan gölge sayısı.
  const LEVELS = [
    { id: `${ID}-L01`, phase: 'model', hints: 2, all: true, paths: [{ pad: 'isil', gaps: ['il'] }], wave: { rows: 11, abreast: 2, hp: 120, shell: 0, chief: 0 } },
    { id: `${ID}-L02`, phase: 'guided', hints: 2, cut: true, skin: true, paths: [{ pad: 1, gaps: ['il'] }], wave: { rows: 17, abreast: 3, hp: 150, shell: 5, chief: 1 } },
    { id: `${ID}-L03`, phase: 'independent', hints: 1, cut: true, guess: true, paths: [{ pad: 3, gaps: ['il', 'ya'] }], wave: { rows: 20, abreast: 3, hp: 185, shell: 6, chief: 1, swift: true } },
    { id: `${ID}-L04`, phase: 'transfer', hints: 1, cut: true, guess: true, paths: [{ pad: 2, gaps: ['ya', 'il'] }, { pad: 0, gaps: ['il'] }], wave: { rows: 25, abreast: 3, hp: 215, shell: 7, chief: 2, swift: true } },
  ];
  const ERROR_TO_LEVEL = {
    E_NOTEST: `${ID}-L01`, E_READ: `${ID}-L01`, E_OPEN: `${ID}-L01`,
    E_PART: `${ID}-L02`, E_LEAK: `${ID}-L03`,
  };
  const INDEP = new Set(['independent', 'transfer']);

  function rng(...seeds) {
    let h = 2166136261; for (const x of seeds) h = Math.imul(h ^ (x + 77), 16777619) >>> 0;
    const next = () => { h = (h + 0x6d2b79f5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next();
    return { next, shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  }
  // Tekrar gelişte başka nesneler çıkar: ziyaret sayısı listeyi döndürür.
  const take = (list, n, turn) => Array.from({ length: n }, (_, i) => list[(turn * n + i) % list.length]);
  function stock(s, li) {
    const turn = s.visits[LEVELS[li].id] - 1, R = rng(s.seed, li, turn), at = turn + (s.seed % 5);
    const kinds = [
      () => [['bakir', 'cetvel'], ['kasik', 'tahta'], ['folyo', 'cam'], ['anahtar', 'ip']][turn % 4],
      () => ['kablo', 'kalem', ...take(['tahta', 'silgi', 'kagit'], 2, at)],
      () => [...take(['anahtar', 'folyo', 'kasik', 'bakir'], 2, at), ...take(['cam', 'ip', 'seramik', 'silgi', 'tahta'], 2, at)],
      () => ['tuzlu', 'saf', 'kasikM', 'kasikP', 'cubukG', 'cubukP'],
    ][li]();
    return (li === 0 ? kinds : R.shuffle(kinds)).map((k) => ({ k, ev: [], shelf: null, skin: null, guess: null, in: null, tries: 0 }));
  }

  const level = (s) => LEVELS[s.li];
  const isIndep = (s) => INDEP.has(level(s).phase);
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  /** İki noktanın arasında kapalı bir iletken yol var mı? */
  function conducts(kind, a, b) { const K = KINDS[kind], p = K.pts[a][2]; return a !== b && p === K.pts[b][2] && K.cond.includes(p); }
  /** Nesne devreye takılınca yolu kapatır mı? */
  const closes = (kind) => conducts(kind, ...KINDS[kind].main);
  const mainPart = (kind) => KINDS[kind].pts[KINDS[kind].main[0]][2];
  const partOf = (kind, i) => KINDS[kind].pts[i][2];
  /** Kanıt yeterli mi: devreye girecek parçanın iki noktası arasında ölçüm yapıldı mı? */
  const measured = (it) => it.ev.some((e) => partOf(it.k, e[0]) === mainPart(it.k) && partOf(it.k, e[1]) === mainPart(it.k));

  /** Eşyanın elle tutulan dışı (kılıf, tahta) ölçüldü mü? Ölçülmeden parça yola takılmaz: yalıtkanın işi burada görülür. */
  const skinSeen = (it) => it.ev.some((e) => partOf(it.k, e[0]) === KINDS[it.k].shell && partOf(it.k, e[1]) === KINDS[it.k].shell);
  const needSkin = (s, it) => !!level(s).skin && !!KINDS[it.k].shell && it.shelf === 'il' && !it.skin;
  const needGuess = (s, it) => !!level(s).guess && !it.guess && !it.shelf && !it.ev.length;

  /** Keşfet bölümünde karşılaştırma için iki parça da ölçülür: yanan ve yanmayan lamba görülür. */
  const untested = (s) => !!level(s).all && s.items.some((it) => !it.shelf);
  const makePath = (p, extra) => ({ pad: p.pad, need: p.gaps.slice(), put: p.gaps.map(() => null), lit: false, fault: null, tries: 0, ...extra });
  const dark = (s) => s.paths.findIndex((p) => !p.lit);
  /** Işıl'ın fenerine ışık geliyor mu? Bu bölümde onun için açık bir iş yoksa önceki onarım sürer. */
  const heroLit = (s) => s.paths.every((p) => p.pad !== 'isil' || p.lit);
  function begin(s, li) {
    const lv = LEVELS[li]; s.li = li; s.visits[lv.id] = (s.visits[lv.id] || 0) + 1;
    Object.assign(s, { step: 'intro', cur: null, sel: null, probe: [], reading: null, items: stock(s, li), hint: 0, hinted: false, fb: null, fight: null, result: null, first: {},
      paths: lv.paths.map((p) => makePath(p)) });
    ev(s, 'level_started', { phase: lv.phase });
  }
  function init(seed) { const s = { seed: seed || 1, visits: {}, unlocked: 0, completed: {}, mastered: {}, events: [], done: false }; begin(s, 0); return s; }

  function actions(s) {
    const ids = [];
    if (s.step === 'intro') ids.push('start');
    if (s.step === 'road') { s.paths.forEach((t, i) => { if (!t.lit) ids.push('lantern-' + i); }); ids.push('wave'); }
    // Dövüş: bütün yollar kapalıysa dalga ilerler (advance, görünüm dalga bitince bildirir); karanlık yol varsa tek çıkış çantadır.
    if (s.step === 'fight') ids.push(dark(s) < 0 ? 'advance' : 'bench');
    if (s.step === 'work') {
      const t = s.paths[s.cur];
      s.items.forEach((it, i) => { if (it.in === null) ids.push('item-' + i); });
      const it = s.sel === null ? null : s.items[s.sel];
      if (it && needGuess(s, it)) ids.push('guess-il', 'guess-ya');
      else if (it) { KINDS[it.k].pts.forEach((_, p) => ids.push('probe-' + p)); if (!it.shelf || needSkin(s, it)) ids.push('shelf-il', 'shelf-ya'); }
      t.put.forEach((p, g) => { if (p !== null || (it && !needSkin(s, it))) ids.push('gap-' + g); });
      if (t.put.every((p) => p !== null) && !untested(s)) ids.push('switch');
      if (s.hint < level(s).hints) ids.push('hint');
      ids.push('leave');
    }
    if (s.step === 'end') { if (s.li + 1 < LEVELS.length && s.unlocked > s.li) ids.push('onward'); if (s.result.repair && s.result.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  // Bir işin ilk denemesi kaydedilir; ipucu kullanıldıysa bağımsız sayılmaz.
  function attempt(s, task, stepId, err, response) {
    const taskId = `${level(s).id}-v${s.visits[level(s).id]}-m${s.seed % 5}-${task}`, help = level(s).phase === 'model' ? Math.max(1, s.hint) : s.hint;
    if (!(task in s.first)) s.first[task] = { ok: !err, err, clean: !err && !help };
    ev(s, 'attempt', { taskId, stepId, correct: !err, errorCode: err, hintLevel: help, response });
  }
  function judgeShelf(it, say) {
    if (!it.ev.length) return 'E_NOTEST';
    if (!measured(it)) return 'E_PART';
    return (say === 'il') === closes(it.k) ? null : 'E_READ';
  }
  /** Dış kısım: iki noktası da dışta olan ölçüm ister. Doğru okuma her zaman ölçümün kendisidir. */
  function judgeSkin(it, say) {
    if (!it.ev.length) return 'E_NOTEST';
    if (!skinSeen(it)) return 'E_PART';
    return (say === 'il') === KINDS[it.k].cond.includes(KINDS[it.k].shell) ? null : 'E_READ';
  }
  function judgeSwitch(s, t) {
    const bad = t.put.findIndex((i) => !s.items[i].shelf); if (bad >= 0) return ['E_NOTEST', bad];
    const open = t.need.findIndex((n, g) => n === 'il' && !closes(s.items[t.put[g]].k)); 
    const leak = t.need.findIndex((n, g) => n === 'ya' && closes(s.items[t.put[g]].k)); 
    // Pile yakın olan yer belirler: açık boşluk önceyse hiçbir yerde akım yoktur; kaçak önceyse elektrik pile oradan döner.
    if (open >= 0 && (leak < 0 || open < leak)) return ['E_OPEN', open];
    if (leak >= 0) return ['E_LEAK', leak];
    // Saf su göstergeyi yakmaz ama açık kapta hemen kirlenir: ayırıcı olarak güvenilmez. Hata sayılmaz, nedeni söylenir.
    const wet = t.need.findIndex((n, g) => n === 'ya' && s.items[t.put[g]].k === 'saf'); if (wet >= 0) return ['WET', wet];
    return [null, null];
  }
  function finish(s) {
    const lv = level(s), f = Object.values(s.first), total = f.length, right = f.filter((x) => x.ok).length, clean = f.filter((x) => x.clean).length, indep = isIndep(s);
    const count = {}; for (const x of f) if (x.err) count[ERROR_TO_LEVEL[x.err]] = (count[ERROR_TO_LEVEL[x.err]] || 0) + 1;
    const pass = !indep || right >= Math.ceil(total * 0.8);
    s.result = { right, total, pass, repair: pass ? null : Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null };
    s.completed[lv.id] = { right, total };
    if (indep && clean === total) s.mastered[lv.id] = true;
    // Üçüncü gelişte yol açılır: takılan öğrenci kapıda kalmaz. Ustalık işareti yine verilmez.
    if ((pass || s.visits[lv.id] >= 3) && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: total, tasksCorrect: right, tasksIndependentCorrect: indep ? clean : 0 });
    s.step = 'end'; if (s.li === LEVELS.length - 1 && (pass || s.visits[lv.id] >= 3)) s.done = true;
  }
  const go = (s, li) => { s.done = false; begin(s, li); };

  function apply(s, a) {
    const id = a.id, n = Number(id.split('-')[1]); s.events = []; if (id === 'listen') return;
    s.fb = null;
    const open = (i) => { s.step = 'work'; s.cur = i; s.sel = null; s.probe = []; s.reading = null; };
    const close = () => { s.cur = null; s.sel = null; s.probe = []; s.reading = null; s.step = s.fight ? 'fight' : 'road'; };
    // İlk bölüm fenersiz açılır: önce vuruşun neden sönük olduğu görülür, sonra çanta.
    if (id === 'start') { if (s.li === 0 && s.visits[LEVELS[0].id] === 1) { s.step = 'fight'; s.fight = { cut: true }; } else s.step = 'road'; return; }
    if (id.startsWith('lantern-')) { open(n); return; }
    if (id === 'bench') { open(dark(s)); return; }
    if (id === 'leave') { close(); return; }
    if (id.startsWith('item-')) { s.sel = n; s.probe = []; s.reading = null; return; }
    if (id.startsWith('probe-')) {
      const it = s.items[s.sel]; if (s.probe.length === 2) { s.probe = []; s.reading = null; }
      if (s.probe.includes(n)) { s.probe = []; return; }
      s.probe.push(n);
      if (s.probe.length === 2) { const lit = conducts(it.k, ...s.probe); s.reading = { lit, parts: s.probe.map((p) => partOf(it.k, p)) }; if (!it.ev.some((e) => e[0] === Math.min(...s.probe) && e[1] === Math.max(...s.probe))) it.ev.push([Math.min(...s.probe), Math.max(...s.probe), lit]); }
      return;
    }
    if (id.startsWith('guess-')) { s.items[s.sel].guess = id.slice(6); return; } // tahmin yanlış sayılmaz; ölçümle karşılaştırılır
    if (id.startsWith('shelf-') && needSkin(s, s.items[s.sel])) {
      const it = s.items[s.sel], say = id.slice(6), err = judgeSkin(it, say);
      attempt(s, it.k + '-dis', 'kanit', err, say); s.fb = { k: 'skin', err, item: it.k, say, ok: !err };
      if (err) it.ev = []; else it.skin = say;
      s.probe = []; s.reading = null; return;
    }
    if (id.startsWith('shelf-')) {
      const it = s.items[s.sel], say = id.slice(6), err = judgeShelf(it, say); it.tries += 1;
      attempt(s, it.k, 'kanit', err, say); s.fb = { k: 'shelf', err, item: it.k, say, ok: !err, guess: it.guess, at: it.ev.length ? it.ev[it.ev.length - 1].slice(0, 2).map((p) => partOf(it.k, p)).find((p) => p !== mainPart(it.k)) || null : null };
      if (!err) { it.shelf = say; s.probe = []; s.reading = null; }
      else { it.ev = []; s.probe = []; s.reading = null; } // tahminle ayrılamaz: kanıt silinir, yeniden ölçülür
      return;
    }
    if (id.startsWith('gap-')) {
      const t = s.paths[s.cur], old = t.put[n]; t.fault = null;
      if (old !== null) s.items[old].in = null;
      if (s.sel !== null && s.sel !== old && !needSkin(s, s.items[s.sel])) { t.put[n] = s.sel; s.items[s.sel].in = [s.cur, n]; s.sel = null; } else t.put[n] = null;
      s.probe = []; s.reading = null; return;
    }
    if (id === 'switch') {
      const t = s.paths[s.cur], [err, g] = judgeSwitch(s, t); t.tries += 1;
      if (err !== 'WET') attempt(s, `yol${s.cur + 1}`, 'devre', err, t.put.map((i) => s.items[i].k).join('+'));
      s.fb = { k: 'switch', err, path: s.cur, gap: g, item: g === null ? null : s.items[t.put[g]].k, ok: !err };
      if (err) { t.fault = { g, err }; return; }
      t.lit = true; t.fault = null; s.hint = 0; close(); return;
    }
    if (id === 'hint') { s.hint += 1; ev(s, 'hint_used', { taskId: `${level(s).id}-yol${s.cur + 1}`, hintLevel: s.hint }); s.fb = { k: 'hint', ok: true }; return; }
    if (id === 'wave') { s.step = 'fight'; s.fight = { cut: !level(s).cut }; s.fb = dark(s) < 0 ? null : { k: 'dark', path: dark(s), ok: false }; return; }
    if (id === 'advance') {
      if (s.fight.cut) { s.fight = null; finish(s); return; }
      s.fight.cut = true; s.paths.push(makePath({ pad: 'isil', gaps: ['il'] }, { torn: true })); s.fb = { k: 'cut', ok: false }; return;
    }
    if (id === 'onward') return go(s, s.li + 1);
    if (id === 'again') return go(s, s.li);
    if (id === 'repair') return go(s, LEVELS.findIndex((l) => l.id === s.result.repair));
  }

  /** Sıradaki doğru hamle (rehber, ipucu ve denetim tanığı kullanır). */
  function expected(s) {
    if (s.step === 'intro') return 'start';
    if (s.step === 'end') return s.li + 1 < LEVELS.length && s.unlocked > s.li ? 'onward' : 'again';
    if (s.step === 'road') return dark(s) < 0 ? 'wave' : 'lantern-' + dark(s);
    if (s.step === 'fight') return dark(s) < 0 ? 'advance' : 'bench';
    const t = s.paths[s.cur], fits = (it, g) => closes(it.k) === (t.need[g] === 'il') && !(t.need[g] === 'ya' && it.k === 'saf');
    const wrong = t.put.findIndex((i, g) => i !== null && (!fits(s.items[i], g) || !s.items[i].shelf)); if (wrong >= 0) return 'gap-' + wrong;
    let g = t.put.findIndex((i) => i === null); if (g < 0 && !untested(s)) return 'switch';
    const rest = g < 0, free = s.items.map((it, i) => [it, i]).filter(([it]) => it.in === null && (rest ? !it.shelf : fits(it, g)));
    const [it, i] = free.find(([x]) => x.shelf) || free[0];
    if (s.sel !== i) return 'item-' + i;
    const skin = needSkin(s, it);
    if (it.shelf && !skin) return 'gap-' + g;
    if (needGuess(s, it)) return closes(it.k) ? 'guess-il' : 'guess-ya';
    if (skin && skinSeen(it)) return 'shelf-ya';
    if (skin || !measured(it)) { const K = KINDS[it.k], m = skin ? K.pts.map((_, p) => p).filter((p) => K.pts[p][2] === K.shell) : K.main; return s.probe.length === 1 && m.includes(s.probe[0]) ? 'probe-' + m.find((p) => p !== s.probe[0]) : 'probe-' + (s.probe.length === 1 ? s.probe[0] : m[0]); }
    return closes(it.k) ? 'shelf-il' : 'shelf-ya';
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 600) { const id = expected(s); if (!actions(s).some((x) => x.id === id)) throw new Error(`${s.step}: ${id}`); route.push(id); apply(s, { id }); }
    return route;
  }

  window.GAME_RULES = {
    KINDS, LEVELS, ERROR_TO_LEVEL, init, actions, apply, level, conducts, closes, measured, mainPart, partOf, judgeShelf, expected, solve, heroLit, dark, untested, needSkin, needGuess,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'end' ? 0.95 : s.paths.filter((t) => t.lit).length / (s.paths.length + 1))) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; go(s, i); return true; },
    // Tahminin iyisi kötüsü yok: ikisi de öğrenciyi ölçüme götürür.
    goodActions: (s) => { const id = expected(s); return new Set(id.startsWith('guess-') ? ['guess-il', 'guess-ya'] : [id]); },
    tags(s, a) {
      if (a.id.startsWith('shelf-')) { const it = s.items[s.sel], e = (needSkin(s, it) ? judgeSkin : judgeShelf)(it, a.id.slice(6)); return [`${KINDS[it.k].shell ? 'K3' : e === 'E_NOTEST' ? 'K1' : 'K2'}:${e ? 'violate' : 'follow'}`]; }
      if (a.id === 'switch') { const t = s.paths[s.cur], [e] = judgeSwitch(s, t); return [`${t.need.includes('ya') ? 'K5' : 'K4'}:${e ? 'violate' : 'follow'}`]; }
      return [];
    },
  };
})();
