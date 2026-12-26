// Güneş Kasabası (G06-02-20) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Tek güneş: sunDir(saat). Gölge, panel üretimi, su sıcaklığı, çorbanın pişmesi ve yargı hep aynı işlevlerden çıkar;
// 3D sahne de aynı güneşi ve aynı engel ölçülerini (occ) çizer. Koordinat: x doğu, y yukarı, z güney.
(() => {
  'use strict';
  const LID = 'G06-02-20-L01';
  const LEVELS = [{ id: LID, phase: 'guided' }];
  const LAT = (39 * Math.PI) / 180;
  const TILT = 35; // panel/kolektör eğimi; güney çatı yüzü de 35°'dir
  const DIRS = ['guney', 'bati', 'dogu'];
  const DIR_VEC = { guney: [0, 1], bati: [-1, 0], dogu: [1, 0] }; // [x, z]
  const DEVICES = ['panel', 'isitici', 'ocak'];
  const COST = { panel: 3, isitici: 3, ocak: 2, aku: 2 };
  // Gece işi: akünün yakabildiği lamba saati işin istediği saatten az olamaz (job.hours).
  const LIMIT = { sicak: 45, ogle: 2.75, gunduz: 0.8 };

  // Ekinoks: güneş 06.00'da doğudan doğar, 12.00'de güneyde en yüksek (51°), 18.00'de batıdan batar.
  function sunDir(t) {
    const H = ((t - 12) * 15 * Math.PI) / 180;
    return [-Math.sin(H), Math.cos(LAT) * Math.cos(H), Math.sin(LAT) * Math.cos(H)];
  }
  const up = (t) => sunDir(t)[1] > 0.001;

  // Engeller: {k:'box', min:[x,y,z], max:[x,y,z]} ya da {k:'ball', c:[x,y,z], r}. 'own' engel kendi çatısındaki noktayı gölgelemez.
  function hitBox(p, d, b) {
    let t0 = 0.05, t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-9) { if (p[i] < b.min[i] || p[i] > b.max[i]) return false; continue; }
      let a = (b.min[i] - p[i]) / d[i], c = (b.max[i] - p[i]) / d[i];
      if (a > c) { const x = a; a = c; c = x; }
      t0 = Math.max(t0, a); t1 = Math.min(t1, c);
      if (t0 > t1) return false;
    }
    return true;
  }
  function hitBall(p, d, s) {
    const o = [p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]];
    const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2];
    const c = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - s.r * s.r;
    const disc = b * b - c;
    return disc > 0 && -b + Math.sqrt(disc) > 0.05;
  }
  function lit(job, spot, t) {
    if (!up(t)) return false;
    const d = sunDir(t);
    return !job.occ.some((o) => !(spot.own && o.own) && (o.k === 'box' ? hitBox(spot.p, d, o) : hitBall(spot.p, d, o)));
  }
  function normal(dir) {
    const b = (TILT * Math.PI) / 180, v = DIR_VEC[dir];
    return [Math.sin(b) * v[0], Math.cos(b), Math.sin(b) * v[1]];
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // t anında eğik yüzeye gelen güneş (0..1): doğrudan (gölgedeyse yok) + az miktarda dağınık gök ışığı.
  function power(job, spot, dir, t, sky = 1) {
    if (!up(t)) return 0;
    const direct = lit(job, spot, t) ? Math.max(0, dot(normal(dir), sunDir(t))) : 0;
    return sky * direct * (sky < 1 ? sky : 1) + 0.1 * sunDir(t)[1] * (sky < 1 ? 1.5 : 1);
  }
  const STEP = 0.25;
  const TIMES = Array.from({ length: Math.round(12 / STEP) }, (_, i) => 6 + STEP / 2 + i * STEP);
  const REF = TIMES.reduce((a, t) => a + Math.max(0, dot(normal('guney'), sunDir(t))) + 0.1 * sunDir(t)[1], 0);
  // Gün boyunca toplanan pay: açık, güneye bakan yer = 1.
  const share = (job, spot, dir, sky = 1) => TIMES.reduce((a, t) => a + power(job, spot, dir, t, sky), 0) / REF;
  const litHours = (job, spot, a, b) => TIMES.filter((t) => t > a && t < b && lit(job, spot, t)).length * STEP;
  const temperature = (f) => Math.round(18 + 40 * f);
  const lampHours = (f) => Math.min(6, Math.floor(f * 8));

  // ---------------------------------------------------------------- avlular
  const box = (x0, x1, y1, z0, z1, extra = {}) => ({ k: 'box', min: [x0, extra.y0 || 0, z0], max: [x1, y1, z1], ...extra });
  const ball = (x, y, z, r, extra = {}) => ({ k: 'ball', c: [x, y, z], r, ...extra });
  const HOUSE = box(-2.5, 2.5, 2.4, -4, 0, { own: true, art: 'house' });
  const ROOF = { id: 'cati', p: [0.9, 3.2, -1], own: true, reach: false, roof: true };
  const YARD = {
    fatma: {
      occ: [HOUSE, ball(-4.6, 3.0, 1.9, 2.1, { art: 'walnut' }), box(2.9, 6.2, 3.2, 1.0, 1.9, { art: 'hedge' })],
      spots: [ROOF, { id: 'cinar', p: [-4.4, 0.6, 0.7], reach: true }, { id: 'duvar', p: [4.2, 0.6, 0.2], reach: true }],
    },
    elif: {
      occ: [HOUSE, box(-2.4, -0.2, 2.1, 0, 2.9, { y0: 1.9, art: 'awning' }), ball(5.3, 2.4, -0.6, 1.3, { art: 'tree' })],
      spots: [ROOF, { id: 'sacak', p: [-1.3, 0.5, 0.7], reach: true }, { id: 'bahce', p: [3.6, 0.6, 2.0], reach: true }],
    },
    kemal: {
      occ: [HOUSE, box(-6.0, -2.9, 2.3, -0.4, 3.0, { y0: 2.1, art: 'pergola' }), ball(-7.2, 2.6, 0.8, 1.4, { art: 'tree' })],
      spots: [ROOF, { id: 'teras', p: [3.6, 0.7, 1.8], reach: true }, { id: 'asma', p: [-4.4, 0.7, 1.2], reach: true }],
    },
    okul: {
      occ: [box(-3.0, 3.0, 2.6, -4.2, 0, { own: true, art: 'school' }), ball(5.6, 3.2, 1.9, 2.3, { art: 'pine' }), box(-6.4, -3.6, 3.2, 1.0, 1.9, { art: 'hedge' })],
      spots: [{ ...ROOF, p: [0.9, 3.4, -1] }, { id: 'cam', p: [4.6, 0.6, 0.9], reach: true }, { id: 'duvar', p: [-4.8, 0.6, 0.2], reach: true }],
    },
    hamam: {
      occ: [HOUSE, ball(4.7, 3.0, 1.9, 2.1, { art: 'walnut' }), box(-6.2, -2.9, 3.2, 1.0, 1.9, { art: 'hedge' })],
      spots: [ROOF, { id: 'cinar', p: [4.5, 0.6, 0.7], reach: true }, { id: 'duvar', p: [-4.2, 0.6, 0.2], reach: true }],
    },
    yayla: {
      occ: [box(-2.0, 2.0, 2.4, -3.4, -0.4, { own: true, art: 'hut' }), box(-7.0, 1.0, 7.0, 0.6, 2.6, { art: 'cliff' }), ball(0.6, 1.8, -4.6, 2.1, { art: 'pine' })],
      spots: [{ id: 'dam', p: [0, 2.9, -1.6], own: true, reach: true, roof: true, flat: true }, { id: 'kaya', p: [-3.6, 0.6, 0.6], reach: true }, { id: 'dere', p: [0.2, 0.6, -6.1], reach: true }],
    },
  };
  // Ayna görüntüsü avlu: tekrar görevinde engel ve yerler doğu↔batı yer değiştirir (sabah gölgesi öğleden sonraya döner).
  function mirror(yard) {
    return {
      occ: yard.occ.map((o) => (o.k === 'ball' ? { ...o, c: [-o.c[0], o.c[1], o.c[2]] } : { ...o, min: [-o.max[0], o.min[1], o.min[2]], max: [-o.min[0], o.max[1], o.max[2]] })),
      spots: yard.spots.map((s) => ({ ...s, p: [-s.p[0], s.p[1], s.p[2]] })),
    };
  }

  // ---------------------------------------------------------------- işler
  const JOBS = [
    { id: 'T1', phase: 'model', kind: 'watch', who: 'muhtar', yard: 'meydan' },
    { id: 'T2', phase: 'guided', who: 'fatma', yard: 'fatma', need: 'sicak' },
    { id: 'T3', phase: 'guided', who: 'elif', yard: 'elif', need: 'gece', hours: 5 },
    { id: 'T4', phase: 'independent', who: 'kemal', yard: 'kemal', need: 'ogle' },
    { id: 'T5', phase: 'independent', who: 'selin', yard: 'okul', need: 'gunduz', why: true },
    { id: 'T6', phase: 'transfer', who: 'cem', yard: 'hamam', need: 'sicak', idea: { dev: 'panel', spot: 'cati' }, why: true },
    { id: 'T7', phase: 'transfer', who: 'hasan', yard: 'yayla', need: 'gece', hours: 4, turn: true },
  ];
  // Gerekçe damgaları: ilk anahtar doğrudur; ekranda tohuma göre karışır.
  const WHY = { T5: ['gunduz', 'gecetoplar', 'susar'], T6: ['bulut', 'gecesicak', 'golgesicak'] };

  function jobOf(entry) {
    const base = JOBS.find((j) => j.id === entry.id);
    const yard = YARD[base.yard];
    if (!yard) return { ...base, occ: [], spots: [] };
    const y = entry.again % 2 ? mirror(yard) : yard;
    return { ...base, occ: y.occ, spots: y.spots, again: entry.again, mirrored: !!(entry.again % 2) };
  }
  const spotOf = (job, id) => job.spots.find((s) => s.id === id);

  // Bir kurulumun sonucu. Metin ve sahne yalnız buradan üretilir.
  function simulate(job, b) {
    const spot = spotOf(job, b.spot);
    const dir = job.turn ? b.dir || 'guney' : 'guney';
    const sky = 1;
    const f = share(job, spot, dir, sky);
    const res = {
      dev: b.dev, spot: b.spot, aku: !!b.aku, dir, share: f,
      temp: b.dev === 'isitici' ? temperature(f) : null,
      night: b.dev === 'panel' && b.aku ? lampHours(f) : 0,
      day: b.dev === 'panel' ? litHours(job, spot, 9, 15) / 6 : 0,
      cook: b.dev === 'ocak' ? litHours(job, spot, 10, 13) : 0,
      cloudTemp: b.dev === 'isitici' ? temperature(share(job, spot, dir, 0.3)) : null,
      ok: false, err: null,
    };
    const fail = (code) => ({ ...res, err: code });
    const want = { sicak: 'isitici', gece: 'panel', ogle: 'ocak', gunduz: 'panel' }[job.need];
    if (b.dev === 'ocak' && job.need === 'ogle' && !spot.reach) return fail('E_ULASIM');
    if (b.dev !== want) return fail(job.need === 'sicak' && b.dev === 'panel' ? 'E_PANEL_SU' : (job.need === 'gece' || job.need === 'gunduz') && b.dev === 'isitici' ? 'E_SU_PANEL' : 'E_CIHAZ');
    if (b.aku && b.dev !== 'panel') return fail('E_BOSA');
    if (job.need === 'gece' && !b.aku) return fail('E_GECE');
    const passes = (d) => {
      if (job.need === 'sicak') return temperature(share(job, spot, d)) >= LIMIT.sicak;
      if (job.need === 'gece') return lampHours(share(job, spot, d)) >= job.hours;
      if (job.need === 'ogle') return litHours(job, spot, 10, 13) >= LIMIT.ogle;
      return litHours(job, spot, 9, 15) / 6 >= LIMIT.gunduz;
    };
    if (!passes(dir)) return fail(job.turn && DIRS.some(passes) ? 'E_YON' : 'E_GOLGE');
    if (job.need === 'gunduz' && b.aku) return fail('E_BOSA');
    return { ...res, ok: true };
  }
  // Bir işin bütün doğru kurulumları.
  function combos(job) {
    const out = [];
    for (const dev of DEVICES) for (const s of job.spots) for (const aku of [false, true]) for (const dir of job.turn ? DIRS : ['guney']) out.push({ dev, spot: s.id, aku, dir });
    return out;
  }
  const solutions = (job) => combos(job).filter((b) => simulate(job, b).ok);

  const CODES = ['E_PANEL_SU', 'E_SU_PANEL', 'E_CIHAZ', 'E_GOLGE', 'E_GECE', 'E_ULASIM', 'E_BOSA', 'E_YON', 'E_FIKIR', 'E_GEREKCE'];
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, LID]));

  function shuffle(list, seed, salt) {
    const a = list.slice();
    let x = (Math.imul((seed >>> 0) + 1, 2654435761) ^ Math.imul(salt + 1, 1597334677)) >>> 0;
    for (let i = a.length - 1; i > 0; i--) {
      x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
      const j = (x >>> 7) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const entry = (s) => s.queue[s.ti];
  const job = (s) => jobOf(entry(s));
  const salt = (s) => Number(entry(s).id.slice(1)) * 8 + entry(s).again;
  const tray = (s) => shuffle(DEVICES, s.seed, salt(s));
  const whys = (s) => shuffle(WHY[entry(s).id] || [], s.seed, salt(s) + 90);
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LID, ...payload } });

  function begin(s) {
    const q = job(s);
    s.step = q.kind === 'watch' ? 'watch' : q.idea ? 'verdict' : 'build';
    s.build = q.idea ? { dev: q.idea.dev, spot: q.idea.spot, aku: false, dir: 'guney' } : { dev: null, spot: null, aku: false, dir: 'guney' };
    s.res = null; s.tries = 0; s.hint = 0; s.dirty = !q.idea; s.miss = false; s.last = null;
  }
  function init(seed) {
    const s = { v: 1, seed: seed || 1, queue: JOBS.map((j) => ({ id: j.id, again: 0 })), ti: 0, records: [], events: [], done: false };
    begin(s);
    s.step = 'intro';
    event(s, 'level_started', { phase: LEVELS[0].phase });
    return s;
  }
  // İpucu: birlikte yapılan işlerde her zaman; tek başına işlerde iki başarısız denemeden sonra.
  const hintable = (s) => { const q = job(s); return !s.hint && s.step === 'build' && (q.phase === 'guided' || s.tries >= 2); };
  const ready = (s) => !!(s.build.dev && s.build.spot && s.dirty);

  function actions(s) {
    if (s.done) return [];
    const q = job(s);
    const ids = [];
    if (s.step === 'intro') ids.push('start');
    else if (s.step === 'watch') ids.push('run');
    else if (s.step === 'watched') ids.push('next');
    else if (s.step === 'verdict') ids.push('idea-yes', 'idea-no');
    else if (s.step === 'build') {
      tray(s).forEach((d) => ids.push('dev-' + d));
      q.spots.forEach((p) => ids.push('spot-' + p.id));
      ids.push('aku');
      if (q.turn) ids.push('turn');
      if (hintable(s)) ids.push('hint');
      if (ready(s)) ids.push('run');
    } else if (s.step === 'result') ids.push(s.res.ok ? (q.why ? 'ask' : 'next') : 'fix');
    else if (s.step === 'why') whys(s).forEach((w) => ids.push('why-' + w));
    else if (s.step === 'said') ids.push('next');
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  // Bitince: hatasız çözülmeyen iş, seviyenin sonunda ayna görüntüsü avluda (yardımsız) yeniden gelir.
  function finishJob(s) {
    const q = job(s), e = entry(s);
    const clean = q.kind === 'watch' || (!s.miss && !s.hint);
    s.records.push({ id: e.id, again: e.again, phase: q.phase, clean });
    if (!clean && e.again < 2) s.queue.push({ id: e.id, again: e.again + 1 });
    if (s.ti + 1 < s.queue.length) { s.ti += 1; begin(s); return; }
    s.step = 'done'; s.done = true;
    const solo = s.records.filter((r) => r.clean && r.id !== 'T1').length;
    event(s, 'level_completed', { phase: 'guided', tasksTotal: s.records.length, tasksCorrect: s.records.length, tasksIndependentCorrect: Math.min(solo, s.records.length) });
  }
  const taskId = (s) => `${entry(s).id}${entry(s).again ? '-r' + entry(s).again : ''}`;
  const answer = (b) => `${b.dev}@${b.spot}${b.aku ? '+aku' : ''}:${b.dir}`;

  function apply(s, a) {
    s.events = [];
    const id = a.id, cut = id.indexOf('-'), head = cut < 0 ? id : id.slice(0, cut), arg = cut < 0 ? '' : id.slice(cut + 1);
    if (id === 'listen' || s.done) return;
    const q = job(s);
    if (id === 'start') { s.step = 'watch'; return; }
    if (head === 'idea') {
      const ok = arg === 'no';
      event(s, 'attempt', { taskId: taskId(s), stepId: 'verdict', correct: ok, errorCode: ok ? null : 'E_FIKIR', hintLevel: 0, response: arg });
      if (!ok) { s.miss = true; s.res = simulate(q, s.build); s.tries += 1; s.step = 'result'; return; }
      s.step = 'build'; return;
    }
    if (head === 'dev') { s.build.dev = arg; s.dirty = true; return; }
    if (head === 'spot') { s.build.spot = arg; s.dirty = true; return; }
    if (id === 'aku') { s.build.aku = !s.build.aku; s.dirty = true; return; }
    if (id === 'turn') { s.build.dir = DIRS[(DIRS.indexOf(s.build.dir) + 1) % DIRS.length]; s.dirty = true; return; }
    if (id === 'hint') { s.hint = 1; event(s, 'hint_used', { taskId: taskId(s), hintLevel: 1 }); return; }
    if (id === 'run') {
      if (q.kind === 'watch') { s.step = 'watched'; event(s, 'tutorial_completed', {}); return; }
      s.res = simulate(q, s.build); s.tries += 1; s.dirty = false; s.step = 'result';
      if (!s.res.ok) s.miss = true;
      event(s, 'attempt', { taskId: taskId(s), stepId: 'run', correct: s.res.ok, errorCode: s.res.err, hintLevel: s.hint, response: answer(s.build) });
      return;
    }
    if (id === 'fix') { s.last = s.res.err; s.res = null; s.step = 'build'; return; }
    if (id === 'ask') { s.step = 'why'; s.last = null; return; }
    if (head === 'why') {
      const ok = arg === WHY[entry(s).id][0];
      event(s, 'attempt', { taskId: taskId(s), stepId: 'why', correct: ok, errorCode: ok ? null : 'E_GEREKCE', hintLevel: s.hint, response: arg });
      if (!ok) { s.miss = true; s.last = arg; return; }
      s.last = arg; s.step = 'said'; return;
    }
    if (id === 'next') finishJob(s);
  }

  // Doğrulama için: doğru yolun sıradaki eylemi.
  function goodList(s) {
    if (s.done) return [];
    const q = job(s);
    if (s.step === 'intro') return ['start'];
    if (s.step === 'watch') return ['run'];
    if (s.step === 'watched' || s.step === 'said') return ['next'];
    if (s.step === 'verdict') return ['idea-no'];
    if (s.step === 'result') return [s.res.ok ? (q.why ? 'ask' : 'next') : 'fix'];
    if (s.step === 'why') return ['why-' + WHY[entry(s).id][0]];
    const sol = solutions(q)[0], b = s.build;
    if (b.dev !== sol.dev) return ['dev-' + sol.dev];
    if (b.spot !== sol.spot) return ['spot-' + sol.spot];
    if (b.aku !== sol.aku) return ['aku'];
    if (q.turn && b.dir !== sol.dir) return ['turn'];
    if (s.dirty) return ['run'];
    return ['aku'];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 400) {
      const id = goodList(s)[0];
      if (!actions(s).some((x) => x.id === id)) throw new Error(`${job(s).id} ${s.step}: ${id}`);
      route.push(id); apply(s, { id });
    }
    return route;
  }
  // Eski (Karanlık Şehir dahil) ya da bozuk kayıt: oyun çökmesin, baştan başlasın.
  function validSave(s) {
    if (!s || s.v !== 1 || !Array.isArray(s.queue) || !Array.isArray(s.records) || !Number.isInteger(s.ti) || !s.queue[s.ti]) return false;
    if (!s.queue.every((e) => e && JOBS.some((j) => j.id === e.id) && Number.isInteger(e.again))) return false;
    if (!['intro', 'watch', 'watched', 'verdict', 'build', 'result', 'why', 'said', 'done'].includes(s.step)) return false;
    return !!s.build && typeof s.build === 'object' && (s.step !== 'result' || !!s.res);
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, CODES, JOBS, YARD, WHY, DEVICES, DIRS, COST, LIMIT, TILT,
    sunDir, lit, power, share, litHours, temperature, lampHours, mirror, jobOf, simulate, combos, solutions,
    job, entry, tray, whys, hintable, ready, validSave, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => LID, step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : s.ti / s.queue.length),
    tags(s, a) {
      const tag = (k, ok) => [`${k}:${ok ? 'follow' : 'violate'}`];
      if (a.id === 'run' && s.step === 'build') return tag('K1', simulate(job(s), s.build).ok);
      if (a.id.startsWith('idea-')) return tag('K2', a.id === 'idea-no');
      if (a.id.startsWith('why-')) return tag('K3', a.id.slice(4) === WHY[entry(s).id][0]);
      return [];
    },
  };
})();
