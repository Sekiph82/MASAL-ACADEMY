// Devre Mühendisi (G06-02-21) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Çocuğun kararı (telin boyu, kalınlığı, cinsi, reostanın ucu ve sürgüsü) devreyi değiştirir; şalter inince lamba sonucu gösterir.
// Fizik: telin direnci boyuyla artar, dik kesit alanı büyüdükçe azalır, cinse bağlıdır. Direnç artınca lamba sönükleşir.
// Öğrenciye formül ve sayı hesabı sorulmaz (program s.139: matematiksel bağlantıya girilmez); aşağıdaki sayılar yalnız çizim içindir.
(() => {
  'use strict';
  const LID = 'G06-02-21-L01';
  // Yeni bölümler: her biri başka bir eylem (deneyle gizli teli bulma, arızalı parçayı bulup değiştirme, reosta bağlama).
  const EXTRA = [
    { id: 'G06-02-21-L02', kind: 'hid', prefix: 'B', errors: ['E_KANIT', 'E_GIZLI'] },
    { id: 'G06-02-21-L03', kind: 'seg', prefix: 'C', errors: ['E_YER', 'E_PARCA'] },
    { id: 'G06-02-21-L04', kind: 'knob', prefix: 'M', errors: ['E_SLIDE', 'E_TERS', 'E_ARALIK'] },
    { id: 'G06-02-21-L05', kind: 'log', prefix: 'D', errors: ['E_ADIL', 'E_SIRA', 'E_KAYIT'] },
  ];
  const LEVELS = [{ id: LID, phase: 'guided' }, ...EXTRA.map((l) => ({ id: l.id, phase: 'guided' }))];
  // Oyun modeli: oranların sırası gerçektir (bakır < demir < nikel-krom); büyüklükleri, farklar ekranda görülsün diye sıkıştırıldı.
  const RHO = { bakir: 1, demir: 3, nikel: 9 };
  const AREA = { cok: 0.5, ince: 1, kalin: 2, ckalin: 4 };
  const COIL = 8;
  // Birinci işte istenen loşluk: bundan kısa tel bebeği uyutmaz, bundan uzunu odayı karartır.
  const NIGHT = [5, 6];
  const resistance = (m, t, len) => (RHO[m] * len) / AREA[t];
  // Görünen parlaklık (0–1): dirençle hep azalır. Tablo, oyunda karşılaşılan direnç basamakları gözle ayrılsın diye kurulu.
  const GLOW = [[0, 1], [2, 0.95], [4, 0.88], [6, 0.82], [9, 0.74], [12, 0.67], [18, 0.55], [27, 0.43], [36, 0.33], [45, 0.25], [54, 0.18], [63, 0.12], [72, 0.07], [144, 0]];
  const bright = (rw) => {
    const i = GLOW.findIndex(([r]) => r >= rw);
    if (i <= 0) return i === 0 ? 1 : 0;
    const [r0, b0] = GLOW[i - 1], [r1, b1] = GLOW[i];
    return b0 + ((rw - r0) / (r1 - r0)) * (b1 - b0);
  };
  const spool = (id) => { const [m, t] = id.split('.'); return { m, t }; };
  const same = (a, b) => Math.abs(a - b) < 1e-9;

  const ERROR_TO_LEVEL = Object.fromEntries(['E_LEN', 'E_BRIGHT', 'E_DARK', 'E_UNCHANGED', 'E_MUCH', 'E_START', 'E_THICK', 'E_FAIR', 'E_SAMEKIND', 'E_KIND', 'E_COMP', 'E_END', 'E_RHEO', 'E_ORDER', 'E_COMBO', 'E_SPOT', 'E_COUNT'].map((k) => [k, LID]));
  for (const l of EXTRA) for (const k of l.errors) ERROR_TO_LEVEL[k] = l.id;
  // Tohumdan bağımsız görünen seçim: aynı tohum aynı sonucu verir, alanlar birbirine bağlanmaz.
  const mix = (v, salt, n) => { let x = Math.imul((v + 1) ^ Math.imul(salt + 1, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) % n; };
  const shuffled = (a, v, salt) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = mix(v, salt * 16 + i, i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // Bölüm içi tekrar: en az MIN iş; ilk iş gösterimli, ikincisi hatırlatmalı, sonrakiler yardımsız.
  // Yardımsız bir iş ilk denemede çözülene kadar aynı bölümde yeni durum gelir. Atlama yok.
  const MIN = 4, SITTING = 10;
  const VALUES = { m: ['bakir', 'demir', 'nikel'], t: ['cok', 'ince', 'kalin'], len: [2, 4, 6] };
  // Gizli tel: kutudaki telin yalnız bir özelliği saklı; rafta o özelliğin üç hali ve iki yanıltıcı makara.
  const HID_BASE = { m: [{ t: 'ince', len: 4 }, { t: 'kalin', len: 6 }], t: [{ m: 'nikel', len: 4 }, { m: 'nikel', len: 6 }], len: [{ m: 'nikel', t: 'ince' }, { m: 'demir', t: 'ince' }] };
  function hidJob(v, n) {
    const hide = ['m', 't', 'len'][(mix(v, 40, 3) + n) % 3];
    const value = VALUES[hide][mix(v, 41 + n, 3)];
    const base = HID_BASE[hide][n < 3 ? 0 : 1];
    const fair = VALUES[hide].map((x) => ({ ...base, [hide]: x }));
    // Yanıltıcılar: sorulandan başka bir özelliği de kutudan farklı olan makaralar.
    const other = hide === 'm' ? { t: base.t === 'ince' ? 'kalin' : 'ince' } : hide === 't' ? { m: 'demir' } : { t: 'kalin' };
    const traps = [0, 2].map((i) => ({ ...fair[i], ...other }));
    return { kind: 'hid', scene: 'curio', hide, value, box: { ...base, [hide]: value }, rack: shuffled([...fair, ...traps], v, 42 + n), answers: VALUES[hide] };
  }
  // Loş direk: dört parçanın dördü de farklı; biri akıma belirgin biçimde çok zorluk çıkarır. Görünüşe aldanmamak için
  // her tel deney lambasında denenebilir. Takımlarda "en uzun", "en ince" ya da "nikel-krom" alışkanlığı üçte birden fazla tutmaz.
  const wire = (m, t, len) => ({ m, t, len });
  const CHAINS = {
    len: [
      [wire('demir', 'ince', 8), wire('bakir', 'kalin', 8), wire('bakir', 'cok', 2), wire('nikel', 'ckalin', 2)],
      [wire('demir', 'ince', 8), wire('nikel', 'ckalin', 2), wire('bakir', 'cok', 2), wire('demir', 'ckalin', 6)],
    ],
    t: [
      [wire('demir', 'cok', 6), wire('bakir', 'ince', 4), wire('nikel', 'ckalin', 2), wire('bakir', 'kalin', 8)],
      [wire('demir', 'cok', 4), wire('bakir', 'kalin', 8), wire('bakir', 'cok', 2), wire('nikel', 'ckalin', 2)],
    ],
    m: [
      [wire('nikel', 'ince', 4), wire('bakir', 'cok', 2), wire('bakir', 'kalin', 6), wire('nikel', 'ckalin', 2)],
      [wire('nikel', 'kalin', 4), wire('bakir', 'kalin', 8), wire('bakir', 'cok', 2), wire('nikel', 'ckalin', 2)],
    ],
  };
  // Yedekler boşlukla aynı boydadır; ilki sağlam direk kadar parlatan tel, ötekiler akımı fazla zorlayan teller.
  const PROBES = 2;
  const SPARES = [['bakir.ince', 'nikel.kalin', 'demir.cok'], ['bakir.kalin', 'demir.cok', 'nikel.ince'], ['demir.ckalin', 'nikel.kalin', 'nikel.ince']];
  function segJob(v, n) {
    const fault = ['len', 't', 'm'][(mix(v, 50, 3) + n) % 3];
    const [culprit, ...others] = CHAINS[fault][(mix(v, 51, 2) + Math.floor(n / 3)) % 2];
    const segs = shuffled([culprit, ...others], v, 52 + n), bad = segs.indexOf(culprit);
    const rack = SPARES[(mix(v, 53, SPARES.length) + n) % SPARES.length].map((id) => ({ ...spool(id), len: culprit.len }));
    return { kind: 'seg', set: 2, scene: 'avenue', fault, bad, segs, good: rack[0], rack: shuffled(rack, v, 54 + n) };
  }
  // Ses ve ışık düğmesi: reostanın hangi iki bağlantısı ve hangi teli? Yön ve aralık her işte değişir.
  const KNOBS = [['radio', 'down', 'full'], ['lamp', 'up', 'half'], ['radio', 'up', 'slight'], ['lamp', 'down', 'full'], ['radio', 'down', 'half'], ['lamp', 'up', 'slight']];
  const COILS = ['bakir.ince', 'demir.ince', 'nikel.ince'];
  const RANGE = { slight: 'bakir.ince', half: 'demir.ince', full: 'nikel.ince' };
  function knobJob(v, n) {
    const [device, dir, range] = KNOBS[(mix(v, 60, KNOBS.length) + n) % KNOBS.length];
    return { kind: 'knob', scene: 'kiosk', device, dir, range, coils: shuffled(COILS, v, 61 + n), posts: ['a', 'c', 'b'] };
  }
  // Ölçüm defteri: devre kurulmaz, ölçülmüş kayıtlar okunur. Üç ayrı düşünme: adil iki kaydı seçme, ölçülmemiş telin
  // ışığını kestirme, sıraya uymayan yanlış kaydı bulma. Işık sayısı lambanın ölçülen parlaklığıdır.
  const light = (w) => Math.round(bright(resistance(w.m, w.t, w.len)) * 100);
  // Özellik değerleri az dirençliden çok dirençliye sıralıdır.
  const SWEEP = { m: ['bakir', 'demir', 'nikel'], t: ['ckalin', 'kalin', 'ince', 'cok'], len: [2, 4, 6, 8] };
  const GAP_BASE = { len: [{ m: 'nikel', t: 'ince' }, { m: 'demir', t: 'ince' }], t: [{ m: 'nikel', len: 4 }, { m: 'demir', len: 6 }], m: [{ t: 'ince', len: 4 }, { t: 'ince', len: 6 }] };
  const ERR_BASE = { len: [{ m: 'nikel', t: 'ince' }, { m: 'demir', t: 'cok' }, { m: 'nikel', t: 'kalin' }], t: [{ m: 'nikel', len: 4 }, { m: 'demir', len: 6 }] };
  function logJob(v, n) {
    const mode = ['pair', 'gap', 'err'][(mix(v, 70, 3) + n) % 3], turn = Math.floor(n / 3), job = { kind: 'log', scene: 'shop', mode };
    const pick = (salt, list) => list[(mix(v, salt, list.length) + turn) % list.length];
    const row = (w) => ({ ...w, light: light(w) });
    if (mode === 'pair') {
      const ask = pick(71, ['m', 't', 'len']), [p, o] = ['m', 't', 'len'].filter((k) => k !== ask);
      const vals = { m: SWEEP.m, t: ['kalin', 'ince', 'cok'], len: [2, 4, 6] };
      const x = { m: vals.m[mix(v, 72 + n, 3)], t: vals.t[mix(v, 73 + n, 3)], len: vals.len[mix(v, 74 + n, 3)] };
      const other = (w, k, salt) => { const list = vals[k].filter((a) => a !== w[k]); return { ...w, [k]: list[mix(v, salt + n, list.length)] }; };
      const y = other(x, ask, 75), rows = [x, y, other(y, p, 76), other(x, o, 77)];
      return { ...job, ask, rows: shuffled(rows, v, 78 + n).map(row) };
    }
    if (mode === 'gap') {
      // Cevabın yeri (ikisinden parlak, arada, ikisinden loş) üçte bir sıklıkla değişir.
      const ask = pick(80, ['m', 't', 'len']), base = pick(81, GAP_BASE[ask]), values = SWEEP[ask].filter((a) => a !== 'ckalin').slice(0, 3);
      const at = (mix(v, 82, 3) + turn + mix(v, 83 + n, 3)) % 3, all = values.map((a) => ({ ...base, [ask]: a }));
      const known = all.filter((_, i) => i !== at);
      return { ...job, ask, answers: ['over', 'between', 'under'], answer: ['over', 'between', 'under'][at], rows: [...shuffled(known, v, 84 + n), all[at]].map(row) };
    }
    const ask = pick(85, ['len', 't']), base = pick(86, ERR_BASE[ask]);
    const sorted = SWEEP[ask].map((a) => row({ ...base, [ask]: a })), at = (mix(v, 87, 4) + turn + mix(v, 88 + n, 4)) % 4;
    const l = sorted.map((w) => w.light), half = (a, b) => Math.round((a + b) / 2);
    // Yanlış sayı iki basamak öteye düşer: sırayı bozan tek kayıt odur.
    const wrong = [half(l[2], l[3]), Math.max(1, l[3] - 6), Math.min(99, l[0] + 8), half(l[0], l[1])][at];
    const rows = shuffled(sorted.map((w, i) => (i === at ? { ...w, light: wrong, truth: w.light } : w)), v, 89 + n);
    return { ...job, ask, rows, bad: rows.findIndex((w) => w.truth !== undefined) };
  }
  const only = (rows, picked) => (picked.length === 2 ? ['m', 't', 'len'].filter((k) => rows[picked[0]][k] !== rows[picked[1]][k]) : []);
  const JOB = { hid: hidJob, seg: segJob, knob: knobJob, log: logJob };
  function extraJob(v, level, n, help = Math.max(0, 2 - n)) {
    return { ...JOB[level.kind](v, n), id: level.prefix + (n + 1), lid: level.id, n, help, solo: help === 0, rule: 'K6' };
  }
  const extraTasks = (v) => EXTRA.flatMap((level) => Array.from({ length: MIN }, (_, n) => extraJob(v, level, n)));

  // Telafi işi: fener taşınır, tel uzar ya da kısalır; eski ışığı kalınlık geri getirir. Doğru makara her turda başka.
  const TELAFI = [
    { move: 'far2', ref: { wire: 'nikel.ince', len: 2 }, len: 4, start: 'nikel.ince' },
    { move: 'near2', ref: { wire: 'nikel.ince', len: 4 }, len: 2, start: 'nikel.ince' },
    { move: 'far4', ref: { wire: 'nikel.ince', len: 2 }, len: 8, start: 'nikel.ince' },
    { move: 'near4', ref: { wire: 'nikel.kalin', len: 8 }, len: 4, start: 'nikel.kalin' },
  ];
  // Parlaktan loşa: komşu teller tek özellikte, uçtakiler iki özellikte ayrılır; ikisi de aynı yönde etki eder.
  const ORDER_SETS = [
    [['bakir.kalin', 2], ['demir.kalin', 4], ['nikel.kalin', 4]],
    [['bakir.ince', 4], ['nikel.ince', 4], ['nikel.ince', 8]],
    [['demir.kalin', 4], ['demir.ince', 4], ['nikel.ince', 4]],
  ];
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

  // Görev kurulumu: tur numarası yön ve hedefleri değiştirir; doğru cevap hep aynı yerde durmaz.
  function makeTasks(seed) {
    const v = seed >>> 0;
    const rot = (a, n) => a.map((_, i) => a[(i + n) % a.length]);
    // Sabit kıskacın yeri turdan tura değişir: doğru delik hep aynı olmasın. Önemli olan iki kıskacın arasındaki teldir.
    const fix = [0, 8, 2][(v + 2) % 3];
    const tc = TELAFI[(v + (v >> 2)) % TELAFI.length];
    const set = ORDER_SETS[(v >> 1) % ORDER_SETS.length];
    return [
      ...darkTasks(v),
      { id: 'T1', kind: 'len', scene: 'bedroom', wire: 'nikel.ince', start: 2, fix, goal: 'night', rule: 'K1' },
      { id: 'T2', kind: 'spool', scene: 'theatre', len: 4, start: 'nikel.ince', goal: v % 2 ? 'dimmer' : 'brighter', want: v % 2 ? 'nikel.cok' : 'nikel.kalin',
        rack: rot(['nikel.ckalin', 'nikel.kalin', 'nikel.ince', 'nikel.cok'], v % 4), rule: 'K2' },
      // Kalın tellerde bakır ile demir lambası gözle ayrılmaz: üç cins yalnız ince telle eşitlenebilir.
      { id: 'T3', kind: 'fair', scene: 'shop', len: 4, predict: true, rack: rot(['demir.kalin', 'bakir.ince', 'nikel.cok', 'demir.ince', 'bakir.kalin', 'nikel.ince'], v % 6), rule: 'K3' },
      { id: 'T4', kind: 'spool', scene: 'bakery', len: 4, start: 'bakir.ince', goal: (v >> 1) % 2 ? 'min' : 'mid', want: (v >> 1) % 2 ? 'nikel.ince' : 'demir.ince',
        rack: rot(['nikel.ince', 'bakir.ince', 'demir.ince', 'nikel.kalin'], (v >> 2) % 4), rule: 'K4' },
      { id: 'T5', kind: 'spool', scene: 'boat', len: tc.len, start: tc.start, goal: 'same', move: tc.move, ref: tc.ref, predict: true,
        rack: rot(['nikel.ckalin', 'nikel.kalin', 'nikel.ince', 'nikel.cok'], (v >> 3) % 4), rule: 'K2' },
      { id: 'T6', kind: 'end', scene: 'theatre', wire: 'nikel.ince', slideRight: v % 4 < 2, goal: v % 2 ? 'brighter' : 'dimmer', part: (v >> 2) % 2, predict: true, rule: 'K5' },
      { id: 'T7', kind: 'rheo', scene: 'night', wire: 'nikel.ince', end: (v >> 1) % 2 ? 'b' : 'a', ref: [2, 6, 3, 5][v % 4], ref2: [3, 5, 2, 6][v % 4], start: 4, rule: 'K5' },
      // Yardımsız son iş: iki özellik birden değişen üç teli parlaklık sırasına koy (ipucu ve defter kapalı).
      { id: 'T8', kind: 'order', scene: 'street', dir: (v >> 2) % 2 ? 'up' : 'down', items: set.map(([wire, len]) => ({ wire, len })), rack: PERMS[(v + (v >> 3)) % PERMS.length], solo: true, rule: 'K6' },
      ...examTasks(v, 0),
    ];
  }
  // Ustalık sınavı: üç yeni durum; her birinde cins, kalınlık ve boy birlikte seçilir. İpucu, defter ve düzeltme yok.
  const PICKS = { m: ['bakir', 'demir', 'nikel'], t: ['cok', 'ince', 'kalin'], len: [2, 4, 6] };
  const BEST = { dim: { m: 'nikel', t: 'cok', len: 6 }, bright: { m: 'bakir', t: 'kalin', len: 2 } };
  function examTasks(v, round) {
    const first = (v + round) % 2 ? 'bright' : 'dim', other = first === 'dim' ? 'bright' : 'dim';
    const prop = ['m', 't', 'len'][((v >> 1) + round) % 3];
    const fixed = { prop, value: PICKS[prop][((v >> 2) + round) % 3] };
    const make = (n, goal, fix) => ({ id: 'E' + n, kind: 'exam', scene: 'street', goal, fixed: fix, round, solo: true, rule: 'K6',
      order: Object.fromEntries(Object.entries(PICKS).map(([k, list], i) => [k, list.map((_, j) => list[(j + v + n * (i + 1) + round) % 3])])) });
    return [make(1, first, null), make(2, other, null), make(3, (v >> 3) % 2 ? 'bright' : 'dim', fixed)];
  }
  const wrongProps = (q, pick) => ['len', 't', 'm'].filter((k) => !(q.fixed && q.fixed.prop === k) && pick[k] !== BEST[q.goal][k]);
  // Eksik kalan özelliği çalıştıran iş.
  const TRAIN = { len: 'T1', t: 'T2', m: 'T4' };

  // Açılış bölümü "Karanlık Şehir": Hatırlatma (5. sınıf, program s.138). 6. sınıf kazanımı sayılmaz.
  // Arızalı devrede bir yer seçilir, şalterle denenir. Her çocuk beş işin hepsini oynar (sahibin kuralı: atlama yok).
  const SPOTS = ['w1', 'w2', 'cells', 'sw', 'lamp'];
  const BRIDGE = { brighter: 'addcell', dimCells: 'addlamp', dimLamp: 'takecell' };
  const OPTS = ['addcell', 'takecell', 'addlamp'];
  function darkTasks(v) {
    // Hiçbir yer alışkanlıkla (hep aynı yere dokunarak) üçte birden fazla tutmaz.
    const fault = [['lamp', 'w1', 'w2', 'sw'][mix(v, 1, 4)], ['sw', 'empty'][mix(v, 2, 2)], 'flip', ['same', 'w2', 'lamp', 'sw'][mix(v, 3, 4)]];
    // Üçüncü işin arızası oyundan oyuna değişir: bir oyunda ters pil, ötekinde o oyunun başka işlerinde çıkmayan bir arıza.
    const free = ['lamp', 'sw', 'w1', 'w2'].filter((f) => !fault.includes(f));
    if (v % 2) fault[2] = free[mix(v, 5, free.length)];
    const jobs = fault.map((f, i) => ({ id: 'K' + (i + 1), kind: 'dark', scene: 'street', fault: f, rule: 'H1' }));
    const goal = ['brighter', 'dimCells', 'dimLamp'][mix(v, 6, 3)];
    return [...jobs, { id: 'K5', kind: 'dark', scene: 'street', goal, rack: shuffled(OPTS, v, 7), rule: 'H2' }];
  }
  const spotOf = (fault) => ({ w1: 'w1', w2: 'w2', same: 'w2', lamp: 'lamp', sw: 'sw', empty: 'cells', flip: 'cells' })[fault];
  // Pil sayısı artınca parlaklık artar, seri bağlı lamba sayısı artınca azalır.
  const glowOf = (cells, lamps) => [0, 0.42, 0.72, 1][cells] / (lamps === 2 ? 1.8 : 1);
  // Devrenin kendisi: telin uçları pilin hangi ucunda ('-' sol, '+' sağ), kopukluk, lamba, şalter, piller.
  // Parkta (K3) iki pil vardır; fırında (K2) yalnız pil eksikse ikinci yuva görünür.
  function broken(q) {
    const f = q.fault, two = q.id === 'K3' || f === 'empty';
    return { left: '-', right: f === 'same' ? '-' : '+', gap: f === 'w1' || f === 'w2' ? f : null, loose: f === 'lamp', open: f === 'sw',
      cells: two ? [1, f === 'empty' ? 0 : f === 'flip' ? -1 : 1] : [1] };
  }
  // Seçilen yerde eliyle yapılabilecek onarım. Orada bozuk bir şey yoksa devre değişmez.
  function repair(c, spot) {
    const n = { ...c, cells: c.cells.slice() }, sameEnd = c.left === c.right, other = (e) => (e === '-' ? '+' : '-');
    if (spot === 'sw') n.open = false;
    if (spot === 'lamp') n.loose = false;
    if (spot === 'w1') { if (c.gap === 'w1') n.gap = null; else if (sameEnd) n.left = other(c.left); }
    if (spot === 'w2') { if (c.gap === 'w2') n.gap = null; else if (sameEnd) n.right = other(c.right); }
    if (spot === 'cells') {
      if (c.cells.some((x) => x !== 1)) n.cells = c.cells.map(() => 1);
      else if (sameEnd) n.right = other(c.right);
    }
    return n;
  }
  // Lamba, yol tamamsa, iki teli pilin ayrı uçlarındaysa ve piller birbirini götürmüyorsa yanar.
  const works = (c) => !c.gap && !c.loose && !c.open && c.left !== c.right && c.cells.every((x) => x !== 0) && c.cells.reduce((a, x) => a + x, 0) !== 0;
  // Ekranda çizilen devre: arıza yalnız onaran yer seçilip şalter indirilince giderilir.
  function darkView(s) {
    const q = task(s), c = s.cfg, done = s.step === 'result' && s.res.ok;
    if (q.id === 'K5') {
      const n = c.spot === 'addcell' ? 3 : c.spot === 'takecell' ? 1 : 2, lamps = c.spot === 'addlamp' ? 2 : 1;
      const lit = c.spot === null || s.step === 'result';
      return { cells: Array(n).fill(1), lamps, gap: null, loose: false, open: !lit, same: false, swapped: false, lit, b: glowOf(n, lamps) };
    }
    const now = done ? repair(broken(q), c.spot) : broken(q);
    // same: iki tel de sol uçta; swapped: onarım sol teli sağ uca taşıdı.
    return { cells: now.cells, lamps: 1, gap: now.gap, loose: now.loose, open: now.open, same: now.left === now.right, swapped: now.left === '+' && now.right === '-', lit: done, b: glowOf(now.cells.length, 1) };
  }

  const task = (s) => s.tasks[s.ti];
  const itemBright = (x) => { const { m, t } = spool(x.wire); return bright(resistance(m, t, x.len)); };
  const holeLen = (q, hole) => Math.abs(hole - q.fix);
  const holes = (q) => Array.from({ length: COIL + 1 }, (_, n) => n).filter((n) => n !== q.fix);
  // Tahmin: şalterden önce ne olacağını söyler; puanı etkilemez, sonuçla karşılaştırılır.
  const guesses = (q) => (q.kind === 'fair' ? ['0', '1', '2'] : q.kind === 'spool' ? ['bright', 'same', 'dim'] : ['up', 'down']);
  function outcome(s) {
    const q = task(s), res = judge(s);
    if (q.kind === 'fair') { const top = Math.max(...res.lamps); return res.lamps.map((b, i) => (same(b, top) ? String(i) : null)).filter((x) => x !== null); }
    if (q.kind === 'spool') return [same(res.b, res.want) ? 'same' : res.b > res.want ? 'bright' : 'dim'];
    return [res.to > res.from ? 'up' : 'down'];
  }
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LID, ...payload } });

  function freshCfg(q) {
    return { len: q.kind === 'len' ? q.start : q.len || null, spool: q.kind === 'spool' ? q.start : null, slots: [], end: q.kind === 'rheo' ? q.end : null, pos: q.kind === 'rheo' ? q.start : null, guess: null, spot: null, second: false, tried: [], probed: [], last: null, answer: null, rows: [], extra: 0, seg: null, part: null, posts: [], coil: null, pick: q.kind === 'exam' ? { m: null, t: null, len: null, ...(q.fixed ? { [q.fixed.prop]: q.fixed.value } : {}) } : null, dirty: false };
  }
  function begin(s) { const q = task(s); s.cfg = freshCfg(q); s.step = 'build'; s.res = null; s.tries = 0; s.fails = 0; s.hint = q.help === 2 ? 1 : 0; }
  function init(seed) {
    const s = { v: 5, seed: seed || 1, tasks: [...makeTasks(seed || 1), ...extraTasks((seed || 1) >>> 0)], ti: 0, records: [], notes: [], events: [], miss: [], mastery: null, done: false };
    begin(s);
    event(s, 'level_started', { phase: LEVELS[0].phase });
    return s;
  }

  // Oturumlar: açılış bölümü, sekiz iş, sınav (ustalık yoksa bir de tekrar). Aralarında sakin bir durak vardır.
  const sitting = (q) => (q.lid ? `${q.kind}${Math.floor(q.n / SITTING)}` : q.kind === 'dark' ? 'chapter' : q.repeat || q.round === 1 ? 'again' : q.kind === 'exam' ? 'exam' : 'jobs');

  // Eski kayıt: görev tanımları kayıtta durduğu için bugünküyle yenilenir ve yarım kalan iş baştan kurulur.
  // Açılış bölümünden önceki kayıtlar baştan başlar: bölümü her çocuk oynar (sahibin kuralı).
  function migrate(snap) {
    if (!snap || !Array.isArray(snap.tasks) || !snap.tasks[snap.ti] || !snap.cfg) return null;
    if (snap.v === 5) return snap;
    // v4'te ölçüm defteri yoktu: işleri sona eklenir.
    if (snap.v === 4) return grow(snap, ['log']);
    if (snap.v === 3) return grow(renew(snap), ['log']);
    if (snap.v === 2) return grow(snap);
    if (snap.v !== 1) return null;
    const seed = snap.seed || 1, restart = () => ({ ...snap, ...init(seed) });
    if (snap.tasks[0].id !== 'K1') return restart();
    const base = makeTasks(seed), again = makeTasks(seed + 101), second = examTasks(seed >>> 0, 1);
    const tasks = snap.tasks.map((q) => {
      if (q.repeat) { const x = again.find((y) => y.id === q.id); return x && { ...x, repeat: true }; }
      return (q.round === 1 ? second : base).find((y) => y.id === q.id);
    });
    if (tasks.some((q) => !q)) return restart();
    const s = { ...snap, v: 2, tasks, events: [] };
    // İpucu ve yanlış sayısı korunur: yeniden yüklemek işi "temiz" yapmaz.
    if (!s.done) { begin(s); s.fails = snap.fails || 0; s.hint = snap.hint || 0; }
    return grow(s);
  }
  // Loş cadde yeniden kuruldu: ilk sürümün (v3) direk işleri aynı kimlik ve yardımla yenisiyle değişir;
  // yarım kalan direk işi baştan açılır (yanlış sayısı ve ipucu korunur), bitenler bitmiş kalır.
  function renew(snap) {
    const s = JSON.parse(JSON.stringify(snap)), level = EXTRA.find((l) => l.kind === 'seg');
    s.v = 4; s.events = [];
    s.tasks = s.tasks.map((q) => (q.kind === 'seg' && !q.set ? extraJob((s.seed || 1) >>> 0, level, q.n, q.help) : q));
    if (!s.done && task(s).kind === 'seg') {
      // Doğru çözülmüş ama ilerlenmemiş iş yeniden sorulmaz: sıradakine geçilir.
      if (s.step === 'result' && s.res?.ok) { apply(s, { id: 'next' }); s.events = []; }
      else { const { fails, hint, step } = s; begin(s); s.fails = fails; s.hint = hint; if (step === 'rest') s.step = 'rest'; }
    }
    return s;
  }
  // Yeni bölümler eski kayda sona eklenir: yarım iş olduğu yerde sürer; biten oyun yeni bölümlerden açılır.
  function grow(snap, kinds) {
    const s = JSON.parse(JSON.stringify(snap));
    s.v = 5; s.events = [];
    const added = s.tasks.length;
    s.tasks.push(...extraTasks((s.seed || 1) >>> 0).filter((q) => !kinds || kinds.includes(q.kind)));
    if (s.done) { s.done = false; s.ti = added; begin(s); s.step = 'rest'; }
    return s;
  }

  // Reostada devreye giren sarım sayısı: hangi uca bağlandıysa sürgü o uçtan sayılır.
  const coilLength = (end, pos) => (end === 'a' ? pos : COIL - pos);
  // Gösteride sürgü, seçilen delikten sabit 4 aralık çekilir. İstenen: sahnenin hangi ışıkta başlayıp hangisinde biteceği.
  const PULL = 4;
  const farEnd = (q, pos) => pos + (q.slideRight ? PULL : -PULL);
  const startPegs = (q) => (q.slideRight ? [0, 2, 4] : [8, 6, 4]);
  // Devreye girmesi istenen sargı (başta, sonda): gün batımında uzar, gün doğumunda kısalır.
  const wantCoil = (q) => (q.goal === 'dimmer' ? [[0, 4], [4, 8]] : [[4, 0], [8, 4]])[q.part];

  // Ay ışığı işinin iki sahnesi var: ikincisinde kablo öteki uca geçer ve örnek başka olur.
  const sampleLen = (s) => (s.cfg.second ? task(s).ref2 : task(s).ref);

  // Karar: doğru mu, hangi hata, lambalar ne kadar parlak. Görünüm yalnız bunu çizer.
  // Formül kullanmadan bilinen: hangi tel akımı daha çok zorlar? Bütün farklar aynı yöne bakıyorsa bellidir (1 ya da -1),
  // fark yoksa aynıdır (0), farklar ters yönlere bakıyorsa bakarak bilinemez (null).
  const PUSH = { m: (x, y) => RHO[x] - RHO[y], t: (x, y) => AREA[y] - AREA[x], len: (x, y) => x - y };
  function harder(a, b) {
    const ways = new Set(['m', 't', 'len'].map((k) => Math.sign(PUSH[k](a[k], b[k]))).filter((x) => x !== 0));
    return ways.size === 0 ? 0 : ways.size === 1 ? [...ways][0] : null;
  }
  // Denenen her makarada görülen sonuçla çelişen olasılık elenir.
  function possible(q, tried) {
    return q.answers.filter((value) => tried.every((i) => {
      const w = q.rack[i], known = harder({ ...q.box, [q.hide]: value }, w);
      const seen = Math.sign(resistance(q.box.m, q.box.t, q.box.len) - resistance(w.m, w.t, w.len));
      return known === null || known === seen;
    }));
  }

  function judge(s) {
    const q = task(s), c = s.cfg;
    if (q.kind === 'hid') {
      const lit = (w) => bright(resistance(w.m, w.t, w.len)), b = lit(q.box);
      // Kanıt: şimdiye dek görülen karşılaştırmalar (daha loş, aynı, daha parlak) geriye tek olasılık bırakıyor.
      const left = possible(q, c.tried), proof = left.length === 1 && left[0] === q.value;
      const right = c.answer === q.value, ok = right && proof;
      return { ok, err: ok ? null : right ? 'E_KANIT' : 'E_GIZLI', right, proof, b };
    }
    if (q.kind === 'log') {
      const ok = q.mode === 'pair' ? only(q.rows, c.rows).join() === q.ask : q.mode === 'gap' ? c.answer === q.answer : c.rows[0] === q.bad;
      return { ok, err: ok ? null : { pair: 'E_ADIL', gap: 'E_SIRA', err: 'E_KAYIT' }[q.mode], b: 0 };
    }
    if (q.kind === 'seg') {
      const rOf = (w) => resistance(w.m, w.t, w.len), sum = (list) => list.reduce((a, w) => a + rOf(w), 0);
      const now = q.segs.map((w, i) => (i === c.seg && c.part !== null ? q.rack[c.part] : w));
      const total = sum(now), was = sum(q.segs), ref = sum(q.segs.map((w, i) => (i === q.bad ? q.good : w)));
      const ok = c.seg === q.bad && c.part !== null && rOf(q.rack[c.part]) <= rOf(q.good);
      return { ok, err: ok ? null : c.seg !== q.bad ? 'E_YER' : 'E_PARCA', b: bright(total), was: bright(was), want: bright(ref) };
    }
    if (q.kind === 'knob') {
      const slides = c.posts.includes('c'), end = c.posts.find((p) => p !== 'c');
      const lit = (pos) => { if (!c.coil) return 0; const { m, t } = spool(c.coil); return bright(resistance(m, t, slides ? coilLength(end, pos) : COIL)); };
      const want = q.dir === 'down' ? 'a' : 'b';
      const err = !slides ? 'E_SLIDE' : end !== want ? 'E_TERS' : c.coil !== RANGE[q.range] ? 'E_ARALIK' : null;
      return { ok: !err, err, from: lit(0), to: lit(COIL), b: lit(COIL) };
    }
    if (q.kind === 'dark') {
      // Onarım adıyla değil devreyle ölçülür: seçilen yerde yapılan iş lambayı yakıyorsa doğrudur.
      const ok = q.id === 'K5' ? c.spot === BRIDGE[q.goal] : works(repair(broken(q), c.spot));
      return { ok, err: ok ? null : q.id === 'K5' ? 'E_COUNT' : 'E_SPOT', b: ok ? 0.72 : 0 };
    }
    if (q.kind === 'len') {
      const { m, t } = spool(q.wire), b = bright(resistance(m, t, c.len)), was = bright(resistance(m, t, q.start));
      const ok = NIGHT.includes(c.len);
      return { ok, err: ok ? null : c.len === q.start ? 'E_UNCHANGED' : c.len < q.start ? 'E_LEN' : c.len < NIGHT[0] ? 'E_BRIGHT' : 'E_DARK', b, was };
    }
    if (q.kind === 'spool') {
      const { m, t } = spool(c.spool), rw = resistance(m, t, q.len), b = bright(rw);
      const o = spool(q.start), was = bright(resistance(o.m, o.t, q.len));
      // İstenen ışık: ya taşınan fenerin eski hali (ref) ya da sahnedeki örnek lamba (want).
      const w = spool(q.ref ? q.ref.wire : q.want), goal = resistance(w.m, w.t, q.ref ? q.ref.len : q.len);
      const ok = same(rw, goal), dir = rw > goal ? 'dim' : 'bright';
      let err = null;
      if (!ok && q.id === 'T5') err = 'E_COMP';
      else if (!ok && c.spool === q.start) err = 'E_UNCHANGED';
      else if (!ok && q.id === 'T4') err = 'E_KIND';
      else if (!ok) err = (q.goal === 'brighter' ? b > was : b < was) ? 'E_MUCH' : 'E_THICK';
      return { ok, err, b, was, want: bright(goal), dir };
    }
    if (q.kind === 'fair') {
      const w = c.slots.map(spool), lamps = w.map((x) => bright(resistance(x.m, x.t, q.len)));
      const kinds = new Set(w.map((x) => x.m)).size, sizes = new Set(w.map((x) => x.t)).size;
      const err = kinds < 3 ? 'E_SAMEKIND' : sizes > 1 ? 'E_FAIR' : null;
      return { ok: !err, err, lamps, b: Math.max(...lamps) };
    }
    if (q.kind === 'order') {
      const lamps = c.slots.map((i) => itemBright(q.items[i])), sign = q.dir === 'down' ? 1 : -1;
      // İlk yanlış sıradaki komşu çift: geri bildirim o iki teli karşılaştırır.
      const at = lamps.findIndex((b, i) => i < lamps.length - 1 && sign * (b - lamps[i + 1]) <= 0);
      return { ok: at < 0, err: at < 0 ? null : 'E_ORDER', lamps, at, b: Math.max(...lamps) };
    }
    if (q.kind === 'exam') {
      const b = bright(resistance(c.pick.m, c.pick.t, c.pick.len)), wrong = wrongProps(q, c.pick);
      return { ok: !wrong.length, err: wrong.length ? 'E_COMBO' : null, wrong, b };
    }
    const { m, t } = spool(q.wire), at = (pos) => bright(resistance(m, t, coilLength(c.end, pos)));
    if (q.kind === 'end') {
      const last = farEnd(q, c.pos), from = at(c.pos), to = at(last);
      const used = [coilLength(c.end, c.pos), coilLength(c.end, last)], want = wantCoil(q);
      const ok = used[0] === want[0] && used[1] === want[1];
      return { ok, err: ok ? null : (used[1] > used[0]) === (want[1] > want[0]) ? 'E_START' : 'E_END', from, to, b: to };
    }
    const ref = sampleLen(s), len = coilLength(c.end, c.pos), b = bright(resistance(m, t, len)), was = bright(resistance(m, t, ref));
    return { ok: len === ref, err: len === ref ? null : 'E_RHEO', b, was, dir: len > ref ? 'dim' : 'bright' };
  }

  function ready(s) {
    const q = task(s);
    return built(s) && (!q.predict || s.cfg.guess !== null);
  }
  function built(s) {
    const q = task(s);
    if (q.kind === 'fair' || q.kind === 'order') return s.cfg.slots.length === 3;
    if (q.kind === 'dark') return s.cfg.spot !== null;
    if (q.kind === 'hid') return s.cfg.answer !== null && s.cfg.tried.length > 0;
    if (q.kind === 'seg') return s.cfg.seg !== null && s.cfg.part !== null;
    if (q.kind === 'log') return q.mode === 'gap' ? s.cfg.answer !== null : s.cfg.rows.length === (q.mode === 'pair' ? 2 : 1);
    if (q.kind === 'knob') return s.cfg.posts.length === 2 && s.cfg.coil !== null;
    if (q.kind === 'exam') return Object.values(s.cfg.pick).every((x) => x !== null);
    if (q.kind === 'end') return !!s.cfg.end && s.cfg.pos !== null;
    // Devreye dokunulmadan şalter beklemez: lamba zaten o telle yanıyor.
    return s.cfg.dirty;
  }

  function actions(s) {
    const ids = [];
    if (s.step === 'rest') ids.push('resume');
    if (s.step === 'build') {
      const q = task(s);
      if (q.kind === 'len') holes(q).forEach((n) => ids.push('len-' + n));
      if (q.kind === 'spool') q.rack.forEach((_, i) => ids.push('spool-' + i));
      if (q.kind === 'fair' || q.kind === 'order') { q.rack.forEach((id, i) => { if (s.cfg.slots.length < 3 && !s.cfg.slots.includes(id)) ids.push('put-' + i); }); s.cfg.slots.forEach((_, i) => ids.push('take-' + i)); }
      if (q.kind === 'end') { ids.push('end-a', 'end-b'); startPegs(q).forEach((n) => ids.push('pos-' + n)); }
      if (q.kind === 'rheo') for (let n = 0; n <= COIL; n++) ids.push('pos-' + n);
      if (q.kind === 'dark') (q.id === 'K5' ? q.rack : SPOTS).forEach((x) => ids.push('spot-' + x));
      if (q.kind === 'hid') { q.rack.forEach((_, i) => ids.push('try-' + i)); if (s.cfg.tried.length) q.answers.forEach((_, i) => ids.push('ans-' + i)); }
      if (q.kind === 'seg') { q.segs.forEach((_, i) => ids.push('seg-' + i)); q.rack.forEach((_, i) => ids.push('part-' + i)); if (s.cfg.last && !s.cfg.probed.includes(s.cfg.last) && s.cfg.probed.length < PROBES + (s.cfg.extra || 0)) ids.push('probe'); }
      if (q.kind === 'log') {
        if (q.mode === 'gap') q.answers.forEach((_, i) => ids.push('ans-' + i));
        else q.rows.forEach((_, i) => { if (q.mode === 'err' || s.cfg.rows.length < 2 || s.cfg.rows.includes(i)) ids.push('row-' + i); });
      }
      if (q.kind === 'knob') { q.posts.forEach((p) => { if (s.cfg.posts.length < 2 || s.cfg.posts.includes(p)) ids.push('post-' + p); }); q.coils.forEach((_, i) => ids.push('coil-' + i)); }
      if (q.kind === 'exam') Object.keys(PICKS).forEach((k) => { if (q.fixed?.prop !== k) q.order[k].forEach((_, i) => ids.push(`pick-${k}-${i}`)); });
      if (q.predict && built(s)) guesses(q).forEach((g) => ids.push('guess-' + g));
      if (!s.hint && !q.solo) ids.push('hint');
      if (ready(s)) ids.push('switch');
    }
    if (s.step === 'result') ids.push(s.res.ok || task(s).kind === 'exam' ? 'next' : 'fix');
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  const answer = (s) => { const q = task(s), c = s.cfg; if (q.kind === 'hid') return `${c.answer},try=${c.tried.length}`; if (q.kind === 'seg') return `seg=${c.seg},part=${c.part}`; if (q.kind === 'knob') return `${c.posts.join('')},${c.coil}`; if (q.kind === 'log') return q.mode === 'gap' ? c.answer : `rows=${c.rows.join('+')}`; if (q.kind === 'dark') return c.spot; if (q.kind === 'exam') return `${c.pick.m}.${c.pick.t},len=${c.pick.len}`; return q.kind === 'len' ? `len=${c.len}` : q.kind === 'spool' ? c.spool : q.kind === 'fair' || q.kind === 'order' ? c.slots.join(',') : q.kind === 'end' ? `end=${c.end},pos=${c.pos}` : `pos=${c.pos},end=${c.end}`; };

  function apply(s, a) {
    s.events = [];
    const id = a.id, n = Number(id.split('-')[1]), q = task(s), c = s.cfg;
    if (id === 'listen') return;
    if (id === 'resume') { s.step = 'build'; return; }
    if (id.startsWith('try-')) { c.now = n; if (!c.tried.includes(n)) c.tried.push(n); return; }
    if (id.startsWith('ans-')) { c.answer = q.answers[n]; return; }
    // Deney lambası son dokunulan tele bağlanır (hakkı sınırlıdır); gördüğü ışık telin üstünde kalır.
    if (id === 'probe') { c.probed.push(c.last); return; }
    if (id.startsWith('seg-')) { c.seg = n; c.last = 's' + n; return; }
    if (id.startsWith('part-')) { c.part = n; c.last = 'p' + n; return; }
    if (id.startsWith('row-')) { c.rows = q.mode === 'err' ? [n] : c.rows.includes(n) ? c.rows.filter((x) => x !== n) : [...c.rows, n]; return; }
    if (id.startsWith('post-')) { const p = id.slice(5); c.posts = c.posts.includes(p) ? c.posts.filter((x) => x !== p) : [...c.posts, p]; return; }
    if (id.startsWith('coil-')) { c.coil = q.coils[n]; return; }
    if (id.startsWith('spot-')) { c.spot = id.slice(5); c.dirty = true; return; }
    if (id.startsWith('pick-')) { const [, k, i] = id.split('-'); c.pick[k] = q.order[k][Number(i)]; return; }
    if (id.startsWith('guess-')) { c.guess = id.slice(6); return; }
    // Devre değişince eski tahmin düşer.
    if (/^(len|spool|put|take|end|pos)-/.test(id)) c.guess = null;
    if (id.startsWith('len-')) { c.len = holeLen(q, n); c.hole = n; c.dirty = true; return; }
    if (id.startsWith('spool-')) { c.spool = q.rack[n]; c.dirty = true; return; }
    if (id.startsWith('put-')) { c.slots.push(q.rack[n]); c.dirty = true; return; }
    if (id.startsWith('take-')) { c.slots.splice(n, 1); return; }
    if (id.startsWith('end-')) { c.end = id.slice(4); c.dirty = true; return; }
    if (id.startsWith('pos-')) { c.pos = n; c.dirty = true; return; }
    if (id === 'hint') { s.hint = 1; event(s, 'hint_used', { levelId: q.lid || LID, taskId: q.id, hintLevel: 1 }); return; }
    if (id === 'switch') {
      const res = judge(s);
      if (q.predict) res.guessed = outcome(s).includes(c.guess);
      s.res = res; s.step = 'result'; s.tries += 1;
      if (!res.ok) s.fails += 1;
      event(s, 'attempt', { levelId: q.lid || LID, taskId: q.id, stepId: 'switch', correct: res.ok, errorCode: res.ok ? null : res.err, hintLevel: s.hint, response: answer(s) });
      return;
    }
    if (id === 'fix') { s.step = 'build'; s.res = null; if (q.kind === 'dark') { c.spot = null; c.dirty = false; } if (q.kind === 'hid') c.answer = null; if (q.kind === 'seg') { c.seg = null; c.part = null; c.last = null; c.extra = (c.extra || 0) + 1; } if (q.kind === 'log') { c.rows = []; c.answer = null; } if (q.kind === 'knob') { c.posts = []; c.coil = null; } if (q.kind === 'fair' || q.kind === 'order') c.slots = []; c.guess = null; return; }
    if (id === 'next') {
      // İkinci sahne: kablo öteki uca geçer, sürgü olduğu yerde kalır.
      if (q.kind === 'rheo' && !c.second) {
        c.second = true; c.end = c.end === 'a' ? 'b' : 'a'; c.dirty = false; s.step = 'build'; s.res = null; return;
      }
      // Temiz: hiçbir şalterde yanlış yok ve ipucusuz. Deftere yalnız devrede görülen sonuç yazılır.
      // Gösterimli işte açıklama kendiliğinden açıktır; o iş yine yardımlı sayılır.
      const clean = s.fails === 0 && !s.hint;
      s.records.push({ id: q.id, clean, round: q.round || 0 });
      if (q.lid) s.notes.push({ id: q.id, kind: q.kind });
      else if (q.kind === 'exam') { if (!clean) s.miss.push(...s.res.wrong); } else s.notes.push(q.kind === 'dark' ? { id: q.id, fault: q.fault || q.goal } : q.kind === 'fair' ? { id: q.id, slots: c.slots.slice() } : { id: q.id, move: q.move });
      // Sınavın sonu: üçü de doğruysa ustalık; değilse eksik özelliğin işi ve yeni bir sınav (bir kez).
      if (q.id === 'E3') {
        s.mastery = s.records.slice(-3).every((r) => r.clean);
        if (!s.mastery && q.round === 0) {
          const again = makeTasks(s.seed + 101);
          const jobs = ['len', 't', 'm'].filter((k) => s.miss.includes(k)).map((k) => ({ ...again.find((x) => x.id === TRAIN[k]), repeat: true }));
          s.tasks.splice(s.ti + 1, 0, ...jobs, ...examTasks(s.seed >>> 0, 1));
        }
      }
      const lid = q.lid || LID, after = s.tasks[s.ti + 1];
      if (!after || (after.lid || LID) !== lid) {
        const mine = s.records.filter((r) => s.tasks.some((x) => x.id === r.id && (x.lid || LID) === lid));
        // Yeni bölümde yardımsız ve ilk denemede çözülen iş yoksa aynı bölümde bir durum daha gelir.
        if (q.lid && !mine.some((r) => r.clean && s.tasks.find((x) => x.id === r.id).help === 0)) {
          const level = EXTRA.find((l) => l.id === lid), stuck = q.help === 0 && mine.slice(-2).every((r) => !r.clean);
          s.tasks.splice(s.ti + 1, 0, extraJob(s.seed >>> 0, level, q.n + 1, stuck ? 1 : 0));
        } else {
          const counted = mine.filter((r) => r.id[0] !== 'K');
          const solo = q.lid ? counted.filter((r) => r.clean) : counted.filter((r) => r.id[0] === 'E' && r.round === 0 && r.clean);
          event(s, 'level_completed', { levelId: lid, phase: 'guided', tasksTotal: counted.length, tasksCorrect: counted.length, tasksIndependentCorrect: solo.length });
        }
      }
      if (s.ti + 1 < s.tasks.length) { s.ti += 1; begin(s); if (sitting(q) !== sitting(task(s))) s.step = 'rest'; return; }
      s.step = 'done'; s.done = true;
    }
  }

  // Doğrulama için: bulunulan durumdan sonraki doğru eylem.
  function goodList(s) {
    if (s.step === 'rest') return ['resume'];
    if (s.step === 'result') return [s.res.ok || task(s).kind === 'exam' ? 'next' : 'fix'];
    if (s.step !== 'build') return [];
    const q = task(s), legal = actions(s).map((a) => a.id);
    const tryOk = (patch) => judge({ ...s, cfg: { ...s.cfg, ...patch } }).ok;
    if (q.kind === 'dark') { const want = q.id === 'K5' ? BRIDGE[q.goal] : spotOf(q.fault); return [s.cfg.spot === want ? 'switch' : 'spot-' + want]; }
    if (q.kind === 'hid') {
      const at = q.rack.findIndex((w) => ['m', 't', 'len'].every((k) => w[k] === q.box[k]));
      if (!s.cfg.tried.includes(at)) return ['try-' + at];
      return [s.cfg.answer === q.value ? 'switch' : 'ans-' + q.answers.indexOf(q.value)];
    }
    if (q.kind === 'seg') {
      if (s.cfg.seg !== q.bad) return ['seg-' + q.bad];
      const fit = q.rack.findIndex((w) => resistance(w.m, w.t, w.len) <= resistance(q.good.m, q.good.t, q.good.len));
      return [s.cfg.part === fit ? 'switch' : 'part-' + fit];
    }
    if (q.kind === 'log') {
      if (built(s) && judge(s).ok) return ['switch'];
      if (q.mode === 'gap') return ['ans-' + q.answers.indexOf(q.answer)];
      if (q.mode === 'err') return ['row-' + q.bad];
      const want = [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].filter((j) => j > i).map((j) => [i, j])).find((p) => only(q.rows, p).join() === q.ask);
      const odd = s.cfg.rows.find((i) => !want.includes(i));
      return ['row-' + (odd ?? want.find((i) => !s.cfg.rows.includes(i)))];
    }
    if (q.kind === 'knob') {
      const want = ['c', q.dir === 'down' ? 'a' : 'b'];
      const odd = s.cfg.posts.find((p) => !want.includes(p));
      if (odd) return ['post-' + odd];
      const missing = want.find((p) => !s.cfg.posts.includes(p));
      if (missing) return ['post-' + missing];
      return [s.cfg.coil === RANGE[q.range] ? 'switch' : 'coil-' + q.coils.indexOf(RANGE[q.range])];
    }
    if (q.kind === 'exam') {
      const k = Object.keys(PICKS).find((x) => q.fixed?.prop !== x && s.cfg.pick[x] !== BEST[q.goal][x]);
      return k ? [`pick-${k}-${q.order[k].indexOf(BEST[q.goal][k])}`] : ['switch'];
    }
    if (q.kind === 'fair') {
      const bad = s.cfg.slots.findIndex((x, i) => spool(x).t !== 'ince' || s.cfg.slots.some((y, j) => j < i && spool(y).m === spool(x).m));
      if (bad >= 0) return ['take-' + bad];
    }
    if (q.kind === 'order') {
      const sign = q.dir === 'down' ? 1 : -1, want = [0, 1, 2].sort((x, y) => sign * (itemBright(q.items[y]) - itemBright(q.items[x])));
      const bad = s.cfg.slots.findIndex((x, i) => x !== want[i]);
      if (bad >= 0) return ['take-' + bad];
      return s.cfg.slots.length === 3 ? ['switch'] : ['put-' + q.rack.indexOf(want[s.cfg.slots.length])];
    }
    if (built(s) && judge(s).ok) return q.predict && s.cfg.guess === null ? ['guess-' + outcome(s)[0]] : ['switch'];
    if (q.kind === 'fair') return q.rack.map((id, i) => [id, i]).filter(([id, i]) => legal.includes('put-' + i) && spool(id).t === 'ince' && !s.cfg.slots.some((x) => spool(x).m === spool(id).m)).map(([, i]) => 'put-' + i);
    if (q.kind === 'len') return legal.filter((id) => id.startsWith('len-') && tryOk({ len: holeLen(q, Number(id.slice(4))) }));
    if (q.kind === 'spool') return q.rack.map((id, i) => [id, i]).filter(([id]) => tryOk({ spool: id })).map(([, i]) => 'spool-' + i);
    if (q.kind === 'end') {
      for (const e of ['a', 'b']) for (const n of startPegs(q)) if (tryOk({ end: e, pos: n })) return s.cfg.end !== e ? ['end-' + e] : ['pos-' + n];
    }
    return legal.filter((id) => id.startsWith('pos-') && tryOk({ pos: Number(id.slice(4)) }));
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 300) { const id = goodList(s)[0]; if (!actions(s).some((x) => x.id === id)) throw new Error(`${task(s).id} ${s.step}: ${id}`); route.push(id); apply(s, { id }); }
    return route;
  }

  window.GAME_RULES = {
    LEVELS, EXTRA, MIN, SITTING, PROBES, light, only, CHAINS, SPARES, harder, possible, RANGE, extraTasks, extraJob, ERROR_TO_LEVEL, RHO, AREA, COIL, NIGHT, ORDER_SETS, TELAFI, SPOTS, BRIDGE, spotOf, glowOf, darkView, darkTasks, broken, repair, works, migrate, sitting, itemBright, holeLen, holes, sampleLen, PICKS, BEST, TRAIN, examTasks, wrongProps, guesses, outcome, built, farEnd, startPegs, wantCoil, resistance, bright, spool, coilLength, makeTasks, task, judge, ready, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: (s) => (s && task(s).lid) || LID, step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : (s.ti + (s.step === 'result' ? 0.5 : 0)) / s.tasks.length),
    // Yalnız karar eylemi (şalter) etiketlenir: doğru devre kuralı izler, yanlış devre çiğner.
    tags(s, a) { return a.id === 'switch' ? [`${task(s).rule}:${judge(s).ok ? 'follow' : 'violate'}`] : []; },
  };
})();
