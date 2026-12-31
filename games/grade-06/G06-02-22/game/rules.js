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
    tuzlu: { pts: [[0.36, 0.42, 'su'], [0.64, 0.42, 'su'], [0.16, 0.62, 'cam'], [0.75, 0.62, 'cam']], main: [0, 1], cond: ['su'], shell: 'cam' },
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
    // Yağmurlu değirmen: saf suyla yapılmış şekerli su, yağ, kuru bez ve tuzlu suyla ıslanmış bez.
    seker: { pts: [[0.36, 0.42, 'su'], [0.64, 0.42, 'su'], [0.17, 0.62, 'cam'], [0.73, 0.62, 'cam']], main: [0, 1], cond: [], shell: 'cam' },
    yag: { pts: [[0.36, 0.42, 'yag'], [0.64, 0.42, 'yag'], [0.17, 0.62, 'cam'], [0.83, 0.62, 'cam']], main: [0, 1], cond: [], shell: 'cam' },
    bez: { ...two('bez', 0.3, 0.7), cond: [] },
    islakBez: { ...two('islakbez', 0.3, 0.7), cond: ['islakbez'] },
    lastik: { ...two('kaucuk', 0.24, 0.76), cond: [] },
    civi: { ...two('celik', 0.18, 0.82), cond: ['celik'] },
    // Gölge pazarı: iki maddeli yeni eşyalar. Hangi parçanın yola değeceğini tezgâhın yuvası belirler.
    // Fiş: iki metal nokta aynı parçada (beyaz yalıtkan halkanın aynı yanında), iki plastik nokta siyah tutma yerinde.
    fis: { pts: [[0.45, 0.5, 'halkaM'], [0.64, 0.5, 'halkaM'], [0.12, 0.5, 'halkaP'], [0.29, 0.5, 'halkaP']], main: [0, 1], cond: ['halkaM'] },
    atas: { pts: [[0.1, 0.5, 'celik'], [0.9, 0.5, 'celik'], [0.36, 0.5, 'kapli'], [0.64, 0.5, 'kapli']], main: [0, 1], cond: ['celik'] },
    kasikSap: { pts: [[0.13, 0.5, 'sap'], [0.36, 0.5, 'sap'], [0.66, 0.5, 'celik'], [0.84, 0.5, 'celik']], main: [2, 3], cond: ['celik'] },
  };
  // Defterdeki sözleri sınamak için eşyanın görünen özellikleri. İletip iletmediği burada yazmaz: onu deney söyler.
  const PROPS = {
    bakir: { metal: 1, shiny: 1 }, kasik: { metal: 1, shiny: 1, hard: 1 }, anahtar: { metal: 1, shiny: 1, hard: 1 }, folyo: { metal: 1, shiny: 1 }, civi: { metal: 1, shiny: 1, hard: 1 },
    cubukG: { black: 1, hard: 1 }, cubukP: { black: 1, hard: 1 }, cam: { shiny: 1, hard: 1 }, seramik: { shiny: 1, hard: 1 }, tahta: { hard: 1 }, lastik: { black: 1 }, ip: {},
    tuzlu: { liquid: 1 }, saf: { liquid: 1 }, seker: { liquid: 1 }, yag: { liquid: 1 },
  };
  // İki maddeli eşyalar: "iletir / iletmez" hiçbir zaman eşyanın tamamına değil, ölçülen parçasına denir.
  const MIXED = ['kalem', 'kablo', 'fis', 'atas', 'kasikSap'];
  const METALS = ['bakir', 'kasik', 'anahtar', 'folyo', 'civi'];
  // Sözler: bir eşya sözü ancak söze UYMADIĞINI deneyle gösterirse çürütür. 'allmetal' çürütülemez.
  const CLAIMS = {
    onlymetal: (p, c) => !p.metal && c, shiny: (p, c) => !!p.shiny && !c, black: (p, c) => !!p.black && c,
    hard: (p, c) => !!p.hard && !c, liquid: (p, c) => !!p.liquid && !c, allmetal: (p, c) => !!p.metal && !c,
  };
  const CLAIM_PROP = { onlymetal: null, shiny: 'shiny', black: 'black', hard: 'hard', liquid: 'liquid', allmetal: 'metal' };
  const ID = 'G06-02-22';
  // paths: { pad: haritadaki kule ya da 'isil' (kahramanın feneri), gaps: 'il' (yol kapanmalı) | 'ya' (ayırıcı, yol açık kalmalı) }
  // skin: iki maddeli eşyanın elle tutulan dışı da ölçülür. guess: ölçmeden önce kısa tahmin (puanlanmaz).
  // cut: dalganın ortasında Işıl'ın feneri kopar; dövüş durur, yol yeniden kapatılır.
  // wave: görünüm için dalga reçetesi. shell: kabuğu yalnız o kulenin ışığında açılan gölge sayısı.
  // Dizi sırası OYUN sırasıdır. Kimlikler kalıcıdır: eski L01–L04 aynı işi gösterir, yeni bölümler L05–L10'dur.
  // Yol türleri: (yok) boşluk doldurma · 'fault' takılı parçalardan bozanı ayırma · 'wet' yağmurda ıslanan parça ·
  // 'tool' asa yapma · 'claim' defterdeki sözü sınama · 'box' kapalı kutunun bağlı uçlarını bulma.
  // cut: dövüşün ortasında yeni bir yol açılır. true = Işıl'ın feneri kopar.
  const LEVELS = [
    { id: `${ID}-L01`, phase: 'model', hints: 2, all: true, paths: [{ pad: 'isil', gaps: ['il'] }], wave: { rows: 11, abreast: 2, hp: 120, shell: 0, chief: 0 } },
    { id: `${ID}-L02`, phase: 'guided', hints: 2, cut: true, skin: true, paths: [{ pad: 1, gaps: ['il'] }], wave: { rows: 17, abreast: 3, hp: 150, shell: 5, chief: 1 } },
    { id: `${ID}-L05`, phase: 'guided', hints: 2, cut: { pad: 3, type: 'fault' }, paths: [{ pad: 1, type: 'fault' }], wave: { rows: 16, abreast: 3, hp: 155, shell: 0, chief: 0, sweep: true } },
    { id: `${ID}-L03`, phase: 'independent', hints: 1, all: true, cut: true, guess: true, paths: [{ pad: 3, gaps: ['il', 'ya'] }], wave: { rows: 20, abreast: 3, hp: 185, shell: 6, chief: 1, swift: true } },
    { id: `${ID}-L06`, phase: 'guided', hints: 2, all: true, cut: { pad: 2, type: 'wet' }, paths: [{ pad: 0, gaps: ['il', 'ya'] }], wave: { rows: 17, abreast: 3, hp: 165, shell: 0, chief: 1, boss: true, rain: true } },
    { id: `${ID}-L07`, phase: 'independent', hints: 1, all: true, guess: true, paths: [{ pad: 'isil', type: 'tool', gaps: ['il', 'ya'] }], wave: { rows: 18, abreast: 3, hp: 175, shell: 0, chief: 1, staff: true } },
    { id: `${ID}-L08`, phase: 'independent', hints: 1, book: true, paths: [0, 1, 2, 3].map(() => ({ pad: 'defter', type: 'claim' })), wave: { rows: 15, abreast: 3, hp: 160, shell: 0, chief: 0, seals: 3 } },
    { id: `${ID}-L09`, phase: 'independent', hints: 1, paths: [{ pad: 1, type: 'box' }, { pad: 3, type: 'box' }], wave: { rows: 18, abreast: 3, hp: 170, shell: 5, chief: 0, turns: [1, 3] } },
    { id: `${ID}-L10`, phase: 'transfer', hints: 1, all: true, guess: true, plan: true, cut: { pad: 2, gaps: ['il'], cutter: true }, paths: [{ pad: 2, gaps: ['il', 'ya'] }], wave: { rows: 18, abreast: 3, hp: 180, shell: 0, chief: 1, swift: true } },
    { id: `${ID}-L04`, phase: 'transfer', hints: 0, all: true, cut: true, guess: true, paths: [{ pad: 2, gaps: ['ya', 'il'] }, { pad: 0, gaps: ['il'] }], wave: { rows: 25, abreast: 3, hp: 215, shell: 7, chief: 2, swift: true, mixed: true } },
  ];
  const OLD_ORDER = ['L01', 'L02', 'L03', 'L04'].map((x) => `${ID}-${x}`);
  const ERROR_TO_LEVEL = {
    E_NOTEST: `${ID}-L01`, E_READ: `${ID}-L01`, E_OPEN: `${ID}-L01`,
    E_PART: `${ID}-L02`, E_LEAK: `${ID}-L03`, E_FAULT: `${ID}-L05`, E_WET: `${ID}-L06`, E_GRIP: `${ID}-L07`, E_CLAIM: `${ID}-L08`, E_PAIR: `${ID}-L09`,
  };
  const indexOfId = (id) => LEVELS.findIndex((l) => l.id === id);
  const INDEP = new Set(['independent', 'transfer']);

  function rng(...seeds) {
    let h = 2166136261; for (const x of seeds) h = Math.imul(h ^ (x + 77), 16777619) >>> 0;
    const next = () => { h = (h + 0x6d2b79f5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next();
    return { next, shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  }
  // Tekrar gelişte başka nesneler çıkar: ziyaret sayısı listeyi döndürür.
  const take = (list, n, turn) => Array.from({ length: n }, (_, i) => list[(turn * n + i) % list.length]);
  const blank = (k, extra) => ({ k, ev: [], shelf: null, skin: null, guess: null, in: null, tries: 0, ...extra });
  // Pazar eşyasının yuvada tutulan yeri (m): iletken ya da yalıtkan parça.
  const GRIPS = { kalem: [[0, 3], [1, 2]], fis: [[0, 1], [2, 3]], atas: [[0, 1], [2, 3]], kasikSap: [[2, 3], [0, 1]] };
  function stock(s, li) {
    const lv = LEVELS[li], turn = s.visits[lv.id] - 1, R = rng(s.seed, li, turn), at = turn + (s.seed % 5), n = lv.id.slice(-3);
    const kinds = {
      L01: () => [['bakir', 'cetvel'], ['kasik', 'tahta'], ['folyo', 'cam'], ['anahtar', 'ip']][turn % 4],
      L02: () => ['kablo', 'kalem', ...take(['tahta', 'silgi', 'kagit'], 2, at)],
      L03: () => [...take(['anahtar', 'folyo', 'kasik', 'bakir'], 2, at), ...take(['cam', 'ip', 'seramik', 'silgi', 'tahta'], 2, at)],
      L04: () => ['tuzlu', 'saf', 'kasikM', 'kasikP', 'cubukG', 'cubukP'],
      L06: () => ['tuzlu', 'seker', 'yag', 'bez', 'islakBez'],
      L07: () => [...take(['bakir', 'folyo', 'civi', 'cubukG'], 2, at), ...take(['lastik', 'tahta', 'cam', 'silgi'], 2, at)],
      L08: () => ['bakir', ...take(['kasik', 'anahtar', 'civi'], 1, at), 'folyo', 'cubukG', 'tuzlu', ...take(['seker', 'yag', 'saf'], 1, at), ...take(['cam', 'seramik'], 1, at), 'cubukP'],
    }[n];
    if (n === 'L10') {
      // Üç eşya, her biri iki ayrı yerinden tutulur: aynı eşya bir yerde iletir, öbür yerde iletmez.
      const three = R.shuffle(['kalem', 'fis', 'atas', 'kasikSap']).slice(0, 3);
      return R.shuffle(three.flatMap((k) => GRIPS[k].map((m) => blank(k, { m }))));
    }
    if (!kinds) return []; // bozuk parça ve kutu yolları kendi parçalarını getirir
    const list = kinds(); return (n === 'L01' ? list : R.shuffle(list)).map((k) => blank(k));
  }
  /** Bir yolu kurar; gerekiyorsa o yola ait takılı ve yedek parçaları çantaya ekler. */
  function addPath(s, def, extra) {
    const i = s.paths.length, id = level(s).id, visit = s.visits[id], R = rng(s.seed, s.li, visit, i + 11), at = visit - 1 + (s.seed % 5) + i;
    const p = { pad: def.pad, type: def.type || null, need: (def.gaps || []).slice(), lit: false, fault: null, tries: 0, ...extra };
    p.put = p.need.map(() => null);
    const add = (k, o) => s.items.push(blank(k, { p: i, ...o })) - 1;
    if (p.type === 'fault') {
      const good = take(['bakir', 'folyo', 'anahtar', 'kasik', 'civi'], 3, at), bad = take(['seramik', 'cam', 'tahta', 'ip', 'silgi'], 2, at);
      p.need = ['il', 'il', 'il'];
      p.put = R.shuffle([good[0], good[1], bad[0]]).map((k, g) => add(k, { in: [i, g], from: g }));
      R.shuffle([good[2], bad[1]]).forEach((k) => add(k));
    }
    if (p.type === 'wet') {
      // Yağmurdan önce kuru olan ayırıcı bez ıslandı: eski ölçüm artık bu bez için kanıt değildir.
      p.need = ['ya']; p.put = [add('islakBez', { in: [i, 0], from: 0 })];
      R.shuffle(['bez', take(['lastik', 'seramik', 'cam'], 1, at)[0], 'islakBez']).forEach((k) => add(k));
    }
    if (p.type === 'claim') {
      const three = rng(s.seed, s.li, visit).shuffle(['onlymetal', 'shiny', 'black', 'hard', 'liquid']).slice(0, 3);
      p.claim = i < 3 ? three[i] : 'allmetal';
    }
    if (p.type === 'box') {
      const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
      p.wire = pairs[(Math.floor(rng(s.seed, s.li, visit).next() * 6) + i * (1 + (visit % 4))) % 6]; p.tested = []; p.cable = [];
    }
    s.paths.push(p); return p;
  }

  const level = (s) => LEVELS[s.li];
  const isIndep = (s) => INDEP.has(level(s).phase);
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  /** İki noktanın arasında kapalı bir iletken yol var mı? */
  function conducts(kind, a, b) { const K = KINDS[kind], p = K.pts[a][2]; return a !== b && p === K.pts[b][2] && K.cond.includes(p); }
  /** Nesne devreye takılınca yolu kapatır mı? */
  const closes = (kind) => conducts(kind, ...KINDS[kind].main);
  const mainPart = (kind) => KINDS[kind].pts[KINDS[kind].main[0]][2];
  /** Takılan eşyanın yola değen noktaları: pazarda yuva belirler. */
  const gripOf = (it) => it.m || KINDS[it.k].main;
  const gripPart = (it) => KINDS[it.k].pts[gripOf(it)[0]][2];
  const closesIt = (it) => KINDS[it.k].cond.includes(gripPart(it));
  const connected = (p, a, b) => a !== b && p.wire.includes(a) && p.wire.includes(b);
  const partOf = (kind, i) => KINDS[kind].pts[i][2];
  /** Kanıt yeterli mi: devreye girecek parçanın iki noktası arasında ölçüm yapıldı mı? */
  const measured = (it) => it.ev.some((e) => partOf(it.k, e[0]) === gripPart(it) && partOf(it.k, e[1]) === gripPart(it));

  /** Eşyanın elle tutulan dışı (kılıf, tahta) ölçüldü mü? Ölçülmeden parça yola takılmaz: yalıtkanın işi burada görülür. */
  const skinSeen = (it) => it.ev.some((e) => partOf(it.k, e[0]) === KINDS[it.k].shell && partOf(it.k, e[1]) === KINDS[it.k].shell);
  const needSkin = (s, it) => !!level(s).skin && !!KINDS[it.k].shell && it.shelf === 'il' && !it.skin;
  const needPlan = (s, it) => !!level(s).plan && !it.plan && !it.shelf;
  const needGuess = (s, it) => !!level(s).guess && !it.guess && !it.shelf && !it.ev.length && !needPlan(s, it);

  /** Keşfet ve bağımsız bölümlerde çantadaki her parça sınanır: keşfette karşılaştırmak için, bağımsızda yazı tura ile geçilmesin diye. */
  const untested = (s) => !!level(s).all && s.items.some((it) => !it.shelf && it.p === undefined);
  /** Bu yolun çantasında görünen eşyalar. */
  const trayOf = (s, p) => s.items.map((it, i) => i).filter((i) => { const it = s.items[i]; return (p.type === 'fault' || p.type === 'wet' ? it.p === s.cur : it.p === undefined) && !it.gone; });
  const cutDef = (lv) => (lv.cut === true ? { pad: 'isil', gaps: ['il'] } : lv.cut || null);
  const dark = (s) => s.paths.findIndex((p) => !p.lit);
  /** Işıl'ın fenerine ışık geliyor mu? Bu bölümde onun için açık bir iş yoksa önceki onarım sürer. */
  const heroLit = (s) => s.paths.every((p) => p.pad !== 'isil' || p.lit);
  function begin(s, li) {
    const lv = LEVELS[li]; s.li = li; s.visits[lv.id] = (s.visits[lv.id] || 0) + 1;
    Object.assign(s, { step: 'intro', cur: null, sel: null, probe: [], reading: null, items: stock(s, li), hint: 0, hinted: false, fb: null, fight: null, result: null, first: {}, paths: [] });
    lv.paths.forEach((p) => addPath(s, p));
    ev(s, 'level_started', { phase: lv.phase });
  }
  function init(seed) { const s = { v: 2, seed: seed || 1, visits: {}, open: { [LEVELS[0].id]: true }, completed: {}, mastered: {}, events: [], done: false }; begin(s, 0); return s; }
  /** Dört bölümlük eski kayıt: sıra numaraları kimliğe çevrilir, biten bölümler biter kalır. */
  function migrate(s) {
    release(upgrade(s));
    return s;
  }
  /** Başka bir yol onarılırken yarım bırakılan yolun parçaları çantaya döner: hiçbir parça erişilemez yerde kalmaz.
      Aynı kuralı taşıyan eski kayıtlarda kilitlenmiş durum da böyle açılır. */
  function release(s) {
    if (!s || !s.paths || s.step !== 'work') return;
    s.paths.forEach((p, i) => {
      if (i === s.cur || p.lit || (p.type && p.type !== 'tool')) return;
      p.put.forEach((x, g) => { if (x !== null) { s.items[x].in = null; p.put[g] = null; p.fault = null; } });
    });
  }
  function upgrade(s) {
    if (!s || s.v === 2) return s;
    const completed = s.completed || {}, finished = !!s.done || !!completed[OLD_ORDER[3]], open = {};
    // Açık ya da bitmiş en ileri bölümden (son bölüm sayılmaz) öncekiler de açılır: araya giren yeni bölümler kilitli kalmaz.
    const reached = Math.max(0, ...[...Object.keys(completed), ...OLD_ORDER.slice(0, (s.unlocked || 0) + 1)].map(indexOfId).filter((i) => i >= 0 && i < LEVELS.length - 1));
    LEVELS.forEach((l, i) => { if (finished || i <= reached) open[l.id] = true; });
    OLD_ORDER.slice(0, (s.unlocked || 0) + 1).forEach((id) => { open[id] = true; });
    const li = indexOfId(OLD_ORDER[s.li] || OLD_ORDER[0]); open[LEVELS[li].id] = true;
    Object.assign(s, { v: 2, old: true, li, open, completed, done: false });
    delete s.unlocked;
    if (s.fight) s.fight.n = s.fight.cut ? 1 : 0;
    return s;
  }
  const firstLeft = (s) => LEVELS.findIndex((l) => !s.completed[l.id]);
  /** Bölüm atlanmaz: yalnız geçilenler, sıradaki ilk geçilmemiş bölüm ve kayıtta yarım kalan bölüm oynanır. */
  const playable = (s, i) => !!LEVELS[i] && (!!s.completed[LEVELS[i].id] || i === s.li || i === firstLeft(s));
  /** Sıradaki bölüm: geçilmemiş ilk bölüm (eski kayıtta araya girenler dahil), hepsi geçildiyse sıradaki. */
  function nextOf(s) {
    const left = firstLeft(s);
    if (left >= 0) return left === s.li ? null : left;
    return s.li + 1 < LEVELS.length ? s.li + 1 : null;
  }

  // Bir işin ilk denemesi kaydedilir; ipucu kullanıldıysa bağımsız sayılmaz.
  function attempt(s, task, stepId, err, response) {
    const taskId = `${level(s).id}-v${s.visits[level(s).id]}-m${s.seed % 5}-${task}`, help = level(s).phase === 'model' ? Math.max(1, s.hint) : s.hint;
    if (!(task in s.first)) s.first[task] = { ok: !err, err, clean: !err && !help, step: stepId };
    ev(s, 'attempt', { taskId, stepId, correct: !err, errorCode: err, hintLevel: help, response });
  }
  const isCloth = (k) => k === 'bez' || k === 'islakBez';
  const fixes = (p) => p.type === 'fault' || p.type === 'wet';
  function judgeShelf(it, say) {
    if (!it.ev.length) return 'E_NOTEST';
    if (!measured(it)) return 'E_PART';
    return (say === 'il') === closesIt(it) ? null : isCloth(it.k) ? 'E_WET' : 'E_READ';
  }
  /** Dış kısım: iki noktası da dışta olan ölçüm ister. Doğru okuma her zaman ölçümün kendisidir. */
  function judgeSkin(it, say) {
    if (!it.ev.length) return 'E_NOTEST';
    if (!skinSeen(it)) return 'E_PART';
    return (say === 'il') === KINDS[it.k].cond.includes(KINDS[it.k].shell) ? null : 'E_READ';
  }
  /** Takılı parçayı "bozuk" diye kutuya atmak: parça o yerde işini gerçekten yapamıyorsa doğrudur. */
  function judgeBin(p, it) {
    if (!it.ev.length) return 'E_NOTEST';
    if (!measured(it)) return 'E_PART';
    return closesIt(it) !== (p.need[it.from] === 'il') ? null : isCloth(it.k) ? 'E_WET' : 'E_FAULT';
  }
  /** Defter: eşya sözü ancak söze uymadığını deneyle gösterirse çürütür. */
  function judgeClaim(claim, it) {
    if (!it.ev.length) return 'E_NOTEST';
    if (!measured(it)) return 'E_PART';
    return CLAIMS[claim](PROPS[it.k] || {}, closesIt(it)) ? null : 'E_CLAIM';
  }
  /** "Çürütemedim" mührü yalnız çürütülemeyen sözde ve en az üç ayrı metal denendikten sonra doğrudur. */
  const metalsTried = (s) => s.items.filter((it) => METALS.includes(it.k) && it.p === undefined && measured(it)).length;
  const judgeStamp = (s, p) => (p.claim === 'allmetal' && metalsTried(s) >= 3 ? null : 'E_CLAIM');
  /** Kutunun iki ucunu bağlamak: o çift ölçülmüş ve lambayı yakmış olmalı. */
  function judgePair(p) {
    const [a, b] = p.cable, seen = p.tested.find((e) => e[0] === Math.min(a, b) && e[1] === Math.max(a, b));
    return !seen ? ['E_PAIR', 'untested'] : seen[2] ? [null, null] : ['E_PAIR', 'unlit'];
  }
  function judgeSwitch(s, t) {
    if (t.type === 'box') { const [e, why] = judgePair(t); return [e, null, why]; }
    if (fixes(t)) {
      const bad = t.put.findIndex((i, g) => { const it = s.items[i]; return it.from !== g && !measured(it); }); if (bad >= 0) return ['E_NOTEST', bad];
      const wrong = t.put.findIndex((i, g) => closesIt(s.items[i]) !== (t.need[g] === 'il'));
      if (wrong >= 0) return [isCloth(s.items[t.put[wrong]].k) ? 'E_WET' : t.need[wrong] === 'il' ? 'E_OPEN' : 'E_LEAK', wrong];
      // Yol tutuyor olsa da çıkarılan parça hakkında karar verilmeden iş bitmez: deneme yanılma sayılmasın.
      const left = s.items.findIndex((it) => it.p === s.cur && it.from !== undefined && !it.gone && it.in === null);
      return left >= 0 ? ['E_NOTEST', null, 'left', left] : [null, null];
    }
    const bad = t.put.findIndex((i) => !s.items[i].shelf); if (bad >= 0) return ['E_NOTEST', bad];
    const open = t.need.findIndex((n, g) => n === 'il' && !closesIt(s.items[t.put[g]]));
    const leak = t.need.findIndex((n, g) => n === 'ya' && closesIt(s.items[t.put[g]]));
    const code = (g, e) => (isCloth(s.items[t.put[g]].k) ? 'E_WET' : e);
    // Asada tutulan yer pil yoluna girmez: önce iç yol, sonra sap. Devrede ise pile yakın olan yer belirler.
    if (t.type === 'tool') return open >= 0 ? ['E_OPEN', open] : leak >= 0 ? ['E_GRIP', leak] : [null, null];
    // Pile yakın olan yer belirler: açık boşluk önceyse hiçbir yerde akım yoktur; kaçak önceyse elektrik pile oradan döner.
    if (open >= 0 && (leak < 0 || open < leak)) return [code(open, 'E_OPEN'), open];
    if (leak >= 0) return [code(leak, 'E_LEAK'), leak];
    return [null, null];
  }
  /** Pil yolunda seri duran yuvalar: yalnız 'yol kapansın' boşlukları. Ayırıcı kola, sap kılıfı yolun parçası değildir. */
  const inSeries = (t, g) => t.need[g] === 'il';
  /** Şalter kapanınca lamba yanar mı: seri yuvaların hepsi iletiyorsa (ve kaçak kolu yoksa). Sap kılıfı lambayı etkilemez. */
  const lampOn = (s, t) => t.put.every((i, g) => (inSeries(t, g) ? i !== null && closesIt(s.items[i]) : t.type === 'tool' || i === null || !closesIt(s.items[i])));
  function finish(s) {
    // Yuva yeri seçimi ('yer') puana ve geçme kuralına girmez: ayrı, dostça bir notla anılır.
    const lv = level(s), f = Object.values(s.first).filter((x) => x.step !== 'yer'), total = f.length, right = f.filter((x) => x.ok).length, clean = f.filter((x) => x.clean).length, indep = isIndep(s);
    const count = {}; for (const x of f) if (x.err) count[ERROR_TO_LEVEL[x.err]] = (count[ERROR_TO_LEVEL[x.err]] || 0) + 1;
    // Pazarda her karar ilk denemede lambayla uyuşmalı: ölçüp yazı tura atarak geçilmesin.
    const pass = lv.plan ? f.every((x) => x.step !== 'kanit' || x.ok) : !indep || right >= Math.ceil(total * 0.8);
    s.result = { right, total, pass, repair: pass ? null : Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null };
    const fresh = !s.completed[lv.id];
    if (indep && total && clean === total) s.mastered[lv.id] = true;
    // Geçilmeyen bölüm bitmiş sayılmaz ve arkası açılmaz: aynı bölüm yeni parçalarla hemen yeniden oynanır.
    if (pass) {
      s.completed[lv.id] = { right, total };
      const after = LEVELS.slice(s.li + 1);
      for (const l of [after[0], after.find((x) => !s.completed[x.id])]) if (l) s.open[l.id] = true;
    }
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: total, tasksCorrect: right, tasksIndependentCorrect: indep ? clean : 0 });
    s.step = 'end'; if (pass && (fresh || s.li === LEVELS.length - 1) && firstLeft(s) < 0) s.done = true;
  }
  const go = (s, li) => { s.done = false; begin(s, li); };

  function actions(s) {
    migrate(s);
    const ids = [];
    if (s.step === 'intro') ids.push('start');
    if (s.step === 'road') { s.paths.forEach((t, i) => { if (!t.lit) ids.push('lantern-' + i); }); ids.push('wave'); }
    // Dövüş: bütün yollar kapalıysa dalga ilerler (advance, görünüm dalga bitince bildirir); karanlık yol varsa tek çıkış çantadır.
    if (s.step === 'fight') ids.push(dark(s) < 0 ? 'advance' : 'bench');
    if (s.step === 'work') {
      const t = s.paths[s.cur], it = s.sel === null ? null : s.items[s.sel];
      if (t.type === 'box') { for (const k of ['t', 'c']) for (let n = 0; n < 4; n++) ids.push(`${k}-${n}`); if (t.cable.length === 2) ids.push('switch'); }
      else {
        for (const i of trayOf(s, t)) if (s.items[i].in === null) ids.push('item-' + i);
        if (it && needGuess(s, it)) ids.push('guess-il', 'guess-ya');
        else if (it) {
          KINDS[it.k].pts.forEach((_, p) => ids.push('probe-' + p));
          if ((!t.type || t.type === 'tool') && !needPlan(s, it) && (!it.shelf || needSkin(s, it))) ids.push('shelf-il', 'shelf-ya');
        }
        if (t.type === 'claim') { if (it) ids.push('show'); ids.push('stamp'); }
        else {
          t.put.forEach((p, g) => { if (p !== null || (it && !needSkin(s, it))) ids.push('gap-' + g); });
          if (fixes(t) && it && it.from !== undefined) ids.push('bin');
          if (t.put.every((p) => p !== null) && ((t.type && t.type !== 'tool') || !untested(s))) ids.push('switch');
        }
      }
      if (s.hint < level(s).hints) ids.push('hint');
      ids.push('leave');
    }
    if (s.step === 'end') { if (s.result.pass !== false && nextOf(s) !== null && !s.done) ids.push('onward'); ids.push('again'); }
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  function apply(s, a) {
    migrate(s); act(s, a); release(s);
  }
  function act(s, a) {
    const id = a.id, n = Number(id.split('-')[1]); s.events = []; if (id === 'listen') return;
    s.fb = null;
    const open = (i) => { s.step = 'work'; s.cur = i; s.sel = null; s.probe = []; s.reading = null; };
    const close = () => { s.cur = null; s.sel = null; s.probe = []; s.reading = null; s.step = s.fight ? 'fight' : 'road'; };
    const reset = () => { s.probe = []; s.reading = null; };
    // İlk bölüm fenersiz açılır: önce vuruşun neden sönük olduğu görülür, sonra çanta. Defter bölümü de dalganın içinde başlar.
    if (id === 'start') {
      if ((s.li === 0 && s.visits[LEVELS[0].id] === 1) || level(s).book) { s.step = 'fight'; s.fight = { cut: true }; } else s.step = 'road';
      return;
    }
    if (id.startsWith('lantern-')) { open(n); return; }
    if (id === 'bench') { open(dark(s)); return; }
    if (id === 'leave') { close(); return; }
    if (id.startsWith('item-')) { s.sel = n; reset(); return; }
    if (id.startsWith('probe-')) {
      const it = s.items[s.sel]; if (s.probe.length === 2) reset();
      if (s.probe.includes(n)) { s.probe = []; return; }
      s.probe.push(n);
      if (s.probe.length < 2) return;
      const task = it.m ? `${it.k}-${gripPart(it)}` : it.k;
      if (needPlan(s, it)) {
        // Önce hangi ölçümün gerektiği seçilir: yuvanın tuttuğu yerin iki noktası.
        const ok = s.probe.every((p) => partOf(it.k, p) === gripPart(it)), err = ok ? null : 'E_PART';
        attempt(s, `${task}-yer`, 'yer', err, s.probe.map((p) => partOf(it.k, p)).join('+')); s.fb = { k: 'plan', err, item: it.k, i: s.sel, ok }; if (ok) it.plan = true; reset(); return;
      }
      const lit = conducts(it.k, ...s.probe); s.reading = { lit, parts: s.probe.map((p) => partOf(it.k, p)) };
      if (!it.ev.some((e) => e[0] === Math.min(...s.probe) && e[1] === Math.max(...s.probe))) it.ev.push([Math.min(...s.probe), Math.max(...s.probe), lit]);
      return;
    }
    if (id.startsWith('t-')) {
      const t = s.paths[s.cur]; if (s.probe.length === 2) reset();
      if (s.probe.includes(n)) { s.probe = []; return; }
      s.probe.push(n);
      if (s.probe.length === 2) { const [x, y] = [Math.min(...s.probe), Math.max(...s.probe)], lit = connected(t, x, y); s.reading = { lit }; if (!t.tested.some((e) => e[0] === x && e[1] === y)) t.tested.push([x, y, lit]); }
      return;
    }
    if (id.startsWith('c-')) { const t = s.paths[s.cur]; t.fault = null; t.cable = t.cable.includes(n) ? t.cable.filter((x) => x !== n) : [...t.cable, n].slice(-2); return; }
    if (id.startsWith('guess-')) { s.items[s.sel].guess = id.slice(6); return; } // tahmin yanlış sayılmaz; ölçümle karşılaştırılır
    if (id.startsWith('shelf-') && needSkin(s, s.items[s.sel])) {
      const it = s.items[s.sel], say = id.slice(6), err = judgeSkin(it, say);
      attempt(s, it.k + '-dis', 'kanit', err, say); s.fb = { k: 'skin', err, item: it.k, i: s.sel, say, ok: !err };
      if (err) it.ev = []; else it.skin = say;
      reset(); return;
    }
    if (id.startsWith('shelf-')) {
      const it = s.items[s.sel], say = id.slice(6), err = judgeShelf(it, say); it.tries += 1;
      attempt(s, it.m ? `${it.k}-${gripPart(it)}` : it.k, 'kanit', err, say); s.fb = { k: 'shelf', err, item: it.k, i: s.sel, say, ok: !err, guess: it.guess, at: it.ev.length ? it.ev[it.ev.length - 1].slice(0, 2).map((p) => partOf(it.k, p)).find((p) => p !== gripPart(it)) || null : null };
      if (!err) it.shelf = say; else it.ev = []; // tahminle ayrılamaz: kanıt silinir, yeniden ölçülür
      reset(); return;
    }
    if (id === 'bin') {
      const t = s.paths[s.cur], it = s.items[s.sel], err = judgeBin(t, it);
      attempt(s, `ariza${s.cur + 1}-${it.from}`, 'ariza', err, it.k); s.fb = { k: 'bin', err, item: it.k, i: s.sel, ok: !err };
      if (!err) { it.gone = true; s.sel = null; reset(); return; }
      // Sağlam parça kutuda kalmaz: yerine geri döner (yer boşsa).
      if ((err === 'E_FAULT' || err === 'E_WET') && t.put[it.from] === null) { t.put[it.from] = s.sel; it.in = [s.cur, it.from]; s.sel = null; reset(); }
      return;
    }
    if (id === 'show' || id === 'stamp') {
      const t = s.paths[s.cur], it = id === 'show' ? s.items[s.sel] : null, err = it ? judgeClaim(t.claim, it) : judgeStamp(s, t);
      attempt(s, `soz-${t.claim}`, 'soz', err, it ? it.k : 'curutemedim'); t.tries += 1;
      s.fb = { k: 'claim', err, claim: t.claim, item: it ? it.k : null, i: it ? s.sel : null, ok: !err };
      if (!err) { t.lit = true; t.by = it ? it.k : null; s.hint = 0; close(); }
      return;
    }
    if (id.startsWith('gap-')) {
      const t = s.paths[s.cur], old = t.put[n]; t.fault = null;
      if (old !== null) s.items[old].in = null;
      if (s.sel !== null && s.sel !== old && !needSkin(s, s.items[s.sel])) { t.put[n] = s.sel; s.items[s.sel].in = [s.cur, n]; s.sel = null; }
      else { t.put[n] = null; if (fixes(t) && old !== null) s.sel = old; } // takılı parça sökülünce deney tezgâhına gelir
      reset(); return;
    }
    if (id === 'switch') {
      const t = s.paths[s.cur], [err, g, why, left] = judgeSwitch(s, t); t.tries += 1;
      attempt(s, `yol${s.cur + 1}`, 'devre', err, t.type === 'box' ? t.cable.join('-') : t.put.map((i) => s.items[i].k).join('+'));
      s.fb = { k: 'switch', err, why: why || null, path: s.cur, gap: g, item: left !== undefined ? s.items[left].k : g === null ? null : s.items[t.put[g]].k, i: left !== undefined ? left : g === null ? null : t.put[g], ok: !err };
      if (err) { t.fault = { g, err }; return; }
      t.lit = true; t.fault = null; s.hint = 0; close(); return;
    }
    if (id === 'hint') { s.hint += 1; ev(s, 'hint_used', { taskId: `${level(s).id}-yol${s.cur + 1}`, hintLevel: s.hint }); s.fb = { k: 'hint', ok: true }; return; }
    if (id === 'wave') { s.step = 'fight'; s.fight = { cut: !level(s).cut }; s.fb = dark(s) < 0 ? null : { k: 'dark', path: dark(s), ok: false }; return; }
    if (id === 'advance') {
      if (s.fight.cut) { s.fight = null; finish(s); return; }
      s.fight.cut = true; const d = cutDef(level(s)); addPath(s, d, { torn: true }); s.fb = { k: 'cut', type: d.type || (d.cutter ? 'cutter' : null), ok: false }; return;
    }
    if (id === 'onward') return go(s, nextOf(s));
    if (id === 'again') return go(s, s.li);
  }

  /** Sıradaki doğru hamle (rehber, ipucu ve denetim tanığı kullanır). */
  function expected(s) {
    migrate(s);
    if (s.step === 'intro') return 'start';
    if (s.step === 'end') return s.result.pass !== false && nextOf(s) !== null && !s.done ? 'onward' : 'again';
    if (s.step === 'road') return dark(s) < 0 ? 'wave' : 'lantern-' + dark(s);
    if (s.step === 'fight') return dark(s) < 0 ? 'advance' : 'bench';
    const t = s.paths[s.cur];
    const pairOn = (k, have, m) => (have.length === 1 && m.includes(have[0]) ? `${k}-${m.find((p) => p !== have[0])}` : `${k}-${have.length === 1 ? have[0] : m[0]}`);
    if (t.type === 'box') {
      const hit = t.tested.find((e) => e[2]);
      if (!hit) return pairOn('t', s.probe, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].find(([x, y]) => !t.tested.some((e) => e[0] === x && e[1] === y)));
      const off = t.cable.find((x) => x !== hit[0] && x !== hit[1]); if (off !== undefined) return 'c-' + off;
      const miss = [hit[0], hit[1]].find((x) => !t.cable.includes(x)); return miss !== undefined ? 'c-' + miss : 'switch';
    }
    const tray = trayOf(s, t);
    const measure = (it, i) => (s.sel !== i ? 'item-' + i : needGuess(s, it) ? (closesIt(it) ? 'guess-il' : 'guess-ya') : pairOn('probe', s.probe, gripOf(it)));
    if (t.type === 'claim') {
      if (t.claim === 'allmetal') {
        if (metalsTried(s) >= 3) return 'stamp';
        const i = tray.find((j) => METALS.includes(s.items[j].k) && !measured(s.items[j])); return measure(s.items[i], i);
      }
      const ok = (j) => CLAIMS[t.claim](PROPS[s.items[j].k] || {}, closesIt(s.items[j]));
      const i = tray.find((j) => ok(j) && measured(s.items[j])) ?? tray.find(ok), it = s.items[i];
      return s.sel === i && measured(it) ? 'show' : measure(it, i);
    }
    const bad = (it, g) => closesIt(it) !== (t.need[g] === 'il');
    if (fixes(t)) {
      const out = tray.find((i) => s.items[i].from !== undefined && s.items[i].in === null);
      if (out !== undefined) { const it = s.items[out]; if (!measured(it) || s.sel !== out) return measure(it, out); return bad(it, it.from) ? 'bin' : 'gap-' + it.from; }
      // Ölçmeden takılmış yedek de sökülür: şalter onu kabul etmez.
      const g = t.put.findIndex((i, at) => i !== null && (bad(s.items[i], at) || (s.items[i].from !== at && !measured(s.items[i])))); if (g >= 0) return 'gap-' + g;
      const hole = t.put.findIndex((i) => i === null); if (hole < 0) return 'switch';
      const i = tray.find((j) => s.items[j].from === undefined && s.items[j].in === null && !bad(s.items[j], hole)), it = s.items[i];
      return measured(it) && s.sel === i ? 'gap-' + hole : measure(it, i);
    }
    const fits = (it, g) => !bad(it, g);
    const wrong = t.put.findIndex((i, g) => i !== null && (!fits(s.items[i], g) || !s.items[i].shelf)); if (wrong >= 0) return 'gap-' + wrong;
    let g = t.put.findIndex((i) => i === null); if (g < 0 && ((t.type && t.type !== 'tool') || !untested(s))) return 'switch';
    const rest = g < 0, free = tray.map((i) => [s.items[i], i]).filter(([it]) => it.in === null && (rest ? !it.shelf : fits(it, g)));
    const [it, i] = free.find(([x]) => x.shelf) || free[0];
    if (s.sel !== i) return 'item-' + i;
    const skin = needSkin(s, it);
    if (it.shelf && !skin) return 'gap-' + g;
    if (needPlan(s, it)) return pairOn('probe', s.probe, gripOf(it));
    if (needGuess(s, it)) return closesIt(it) ? 'guess-il' : 'guess-ya';
    if (skin && skinSeen(it)) return 'shelf-ya';
    if (skin || !measured(it)) { const K = KINDS[it.k]; return pairOn('probe', s.probe, skin ? K.pts.map((_, p) => p).filter((p) => K.pts[p][2] === K.shell) : gripOf(it)); }
    return closesIt(it) ? 'shelf-il' : 'shelf-ya';
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 2000) { const id = expected(s); if (!actions(s).some((x) => x.id === id)) throw new Error(`${level(s).id} ${s.step}: ${id}`); route.push(id); apply(s, { id }); }
    return route;
  }

  window.GAME_RULES = {
    KINDS, PROPS, CLAIMS, MIXED, inSeries, lampOn, LEVELS, ERROR_TO_LEVEL, init, migrate, actions, apply, level, conducts, closes, closesIt, gripOf, gripPart, measured, mainPart, partOf, judgeShelf, expected, solve, heroLit, dark, untested, trayOf, nextOf, metalsTried, needSkin, needGuess, needPlan, playable,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'end' ? 0.95 : s.paths.filter((t) => t.lit).length / (s.paths.length + 1))) / LEVELS.length)),
    jumpTo(s, i) { migrate(s); if (!playable(s, i)) return false; s.events = []; go(s, i); return true; },
    // Tahminin iyisi kötüsü yok: ikisi de öğrenciyi ölçüme götürür.
    goodActions: (s) => { const id = expected(s); return new Set(id.startsWith('guess-') ? ['guess-il', 'guess-ya'] : [id]); },
    tags(s, a) {
      const tag = (k, e) => [`${k}:${e ? 'violate' : 'follow'}`];
      if (a.id.startsWith('shelf-')) { const it = s.items[s.sel], e = (needSkin(s, it) ? judgeSkin : judgeShelf)(it, a.id.slice(6)); return tag(isCloth(it.k) ? 'K7' : KINDS[it.k].shell ? 'K3' : e === 'E_NOTEST' ? 'K1' : 'K2', e); }
      if (a.id === 'bin') { const it = s.items[s.sel]; return tag(isCloth(it.k) ? 'K7' : 'K6', judgeBin(s.paths[s.cur], it)); }
      if (a.id === 'show') return tag('K9', judgeClaim(s.paths[s.cur].claim, s.items[s.sel]));
      if (a.id === 'stamp') return tag('K9', judgeStamp(s, s.paths[s.cur]));
      if (a.id === 'switch') { const t = s.paths[s.cur], [e] = judgeSwitch(s, t); return tag(t.type === 'box' ? 'K10' : t.type === 'fault' ? 'K6' : t.type === 'wet' ? 'K7' : t.type === 'tool' ? 'K8' : t.need.includes('ya') ? 'K5' : 'K4', e); }
      return [];
    },
  };
})();
