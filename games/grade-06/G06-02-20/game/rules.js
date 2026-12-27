// Güneş Kasabası (G06-02-20) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Tek güneş: sunDir(saat). Gölge, panel üretimi, su sıcaklığı, çorbanın pişmesi ve yargı hep aynı işlevlerden çıkar;
// Yerdeki gölge resmi de aynı lit() ile boyanır (shadeMap). Koordinat: x doğu, y yukarı, z güney.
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
  const LIMIT = { sicak: 45, ogle: 2.75, gunduz: 3 };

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
  // Her avluda üç yer vardır: çatı (ya da dam), batı köşesi, doğu köşesi. Yerin güneşi "profil" ile kurulur:
  // acik (gün boyu), tam (üstü örtülü), az (iki yanı kapalı: yalnız öğle), sabah (batısı kapalı), ogleden (doğusu kapalı).
  // ":" sonrası yerin kullanılamama nedenidir (yol, onarim, merdiven). Engeller hem hesapta hem resimde bu listeden çıkar.
  const box = (x0, x1, y1, z0, z1, extra = {}) => ({ k: 'box', min: [x0, extra.y0 || 0, z0], max: [x1, y1, z1], ...extra });
  const HOUSE = box(-2.5, 2.5, 2.4, -4, 0, { own: true, art: 'house' });
  const HUT = box(-2.0, 2.0, 2.4, -3.4, -0.4, { own: true, art: 'hut' });
  const PADS = { sol: [-5.4, 0.15, 1.2], sag: [5.4, 0.15, 1.2] };
  const ROOF = { id: 'cati', p: [0.9, 3.2, -1], own: true, roof: true };
  const DAM = { id: 'dam', p: [0, 2.62, -1.6], own: true, roof: true, flat: true };
  function walls(spot, profile, art) {
    const [x, y, z] = spot.p, roof = !!spot.roof;
    if (profile === 'tam') return [box(x - 2.2, x + 2.2, 2.2, z - 0.8, z + 3.2, { y0: 2.0, art: 'canopy', spot: spot.id })];
    // Yaylada sabah/öğleden: güneyi de kapatan yüksek kaya (öğle güneşi de kesilir).
    if (art === 'cliff' && profile !== 'az') {
      const s = profile === 'sabah' ? -1 : 1;
      return [box(Math.min(x - s * 1.2, x + s * 4.6), Math.max(x - s * 1.2, x + s * 4.6), 5.6, z + 2.3, z + 3.4, { art, spot: spot.id })];
    }
    const gap = profile === 'az' ? (roof ? 0.9 : 1.0) : (roof ? 1.5 : 1.4);
    const side = (s) => box(Math.min(x + s * gap, x + s * (gap + 0.6)), Math.max(x + s * gap, x + s * (gap + 0.6)),
      roof ? y + 2.8 : 3.2, roof ? z - 0.8 : z - 1.2, roof ? z + 3.4 : z + 2.8, { art, spot: spot.id });
    const out = [];
    if (profile === 'sabah' || profile === 'az') out.push(side(-1));
    if (profile === 'ogleden' || profile === 'az') out.push(side(1));
    return out;
  }
  function yardOf(kind, layout) {
    const yayla = kind === 'yayla';
    const spots = [yayla ? DAM : ROOF, { id: 'sol', p: PADS.sol }, { id: 'sag', p: PADS.sag }].map((s) => {
      const [profile, block] = layout[s.id].split(':');
      return { ...s, profile, block: block || null };
    });
    const occ = [yayla ? HUT : HOUSE];
    for (const s of spots) if (s.profile !== 'acik') occ.push(...walls(s, s.profile, yayla ? 'cliff' : 'hedge'));
    return { occ, spots };
  }
  // Doğu↔batı ayna: sabah gölgesi öğleden sonraya döner.
  function mirror(yard) {
    return {
      occ: yard.occ.map((o) => ({ ...o, min: [-o.max[0], o.min[1], o.min[2]], max: [-o.min[0], o.max[1], o.max[2]] })),
      spots: yard.spots.map((s) => ({ ...s, p: [-s.p[0], s.p[1], s.p[2]] })),
    };
  }

  // ---------------------------------------------------------------- işler
  // Bir işin birden çok avlu düzeni vardır; hangisinin geleceği tohuma bağlıdır ve her tekrarda sıradakine geçilir
  // (doğru yer de değişir). Çatı hiçbir işte çoğu zaman doğru değildir.
  const L = (cati, sol, sag, extra = {}) => ({ cati, sol, sag, ...extra });
  const Y = (dam, sol, sag, extra = {}) => ({ dam, sol, sag, ...extra });
  const LAYOUTS = {
    T2: [L('acik:onarim', 'acik', 'acik:yol'), L('acik', 'az', 'tam'), L('az', 'acik:yol', 'acik')],
    T3: [L('az', 'tam', 'acik'), L('acik', 'acik:yol', 'az'), L('acik:onarim', 'acik', 'tam')],
    T4: [L('acik:merdiven', 'acik', 'ogleden'), L('acik:merdiven', 'tam', 'acik'), L('acik:merdiven', 'acik:yol', 'sabah')],
    T5: [L('acik:onarim', 'sabah', 'ogleden', { when: 'sabah' }), L('acik:onarim', 'sabah', 'ogleden', { when: 'ikindi' }), L('sabah', 'ogleden', 'tam', { when: 'sabah' }), L('acik:onarim', 'tam', 'ogleden', { when: 'ikindi' })],
    T7: [Y('sabah', 'tam', 'tam'), Y('ogleden', 'tam', 'tam'), Y('az', 'tam', 'acik'), Y('acik:onarim', 'acik', 'az')],
  };
  const WHEN = { sabah: [8, 12], ikindi: [13, 17] };
  const JOBS = [
    { id: 'T1', phase: 'model', kind: 'watch', who: 'muhtar', yard: 'meydan' },
    { id: 'T2', phase: 'guided', who: 'fatma', yard: 'fatma', need: 'sicak' },
    { id: 'T3', phase: 'guided', who: 'elif', yard: 'elif', need: 'gece', hours: 5 },
    { id: 'T4', phase: 'independent', who: 'kemal', yard: 'kemal', need: 'ogle' },
    { id: 'T5', phase: 'independent', who: 'selin', yard: 'okul', need: 'gunduz', why: true },
    { id: 'T6', phase: 'transfer', who: 'cem', yard: 'fikir', kind: 'idea' },
    { id: 'T7', phase: 'transfer', who: 'hasan', yard: 'yayla', need: 'gece', hours: 4, turn: true },
    { id: 'T8', phase: 'transfer', who: 'cem', yard: 'fikir', kind: 'idea' },
  ];
  // Gerekçe damgaları: ilk anahtar doğrudur; ekranda tohuma göre karışır.
  const WHY = { T5: ['gunduz', 'geceye', 'azalir'] };
  // Kasabanın yeni fikirleri: karar (olur / şartla / olmaz), neden, yarar ya da sınır. İlk anahtar doğrudur.
  const VERDICTS = ['olur', 'sart', 'olmaz'];
  const IDEAS = {
    golgelik: { verdict: 'olur', why: ['ikiis', 'altgolge', 'akusart'], more: ['bulut', 'gece', 'agirlik'] },
    lamba: { verdict: 'sart', why: ['aku', 'buyuk', 'yon'], more: ['hat', 'bedava', 'parlak'] },
    altpanel: { verdict: 'olmaz', why: ['enerji', 'kucuk', 'uzak'], more: ['gunduz', 'ayna', 'ikinci'] },
  };
  const IDEA_IDS = Object.keys(IDEAS);

  const mixSeed = (seed, n) => ((Math.imul((seed >>> 0) + 7, 2654435761) ^ Math.imul(n + 3, 1597334677)) >>> 0) >>> 9;
  function jobOf(entry, seed = 1) {
    const base = JOBS.find((j) => j.id === entry.id);
    if (base.kind === 'idea') {
      const i = mixSeed(seed, 6) % 3 + (entry.id === 'T8' ? 1 : 0) + entry.again * 2;
      const idea = IDEA_IDS[i % 3];
      const occ = idea === 'golgelik' ? [box(-2.2, 2.2, 2.4, -0.4, 2.4, { y0: 2.2, art: 'solar' })] : [];
      return { ...base, idea, occ, spots: [], again: entry.again };
    }
    if (!LAYOUTS[base.id]) return { ...base, occ: [], spots: [], again: entry.again };
    const list = LAYOUTS[base.id], v = (mixSeed(seed, Number(base.id.slice(1))) + entry.again) % list.length;
    const layout = list[v], yard = yardOf(base.yard, layout);
    return { ...base, ...yard, layout: v, when: layout.when || null, again: entry.again };
  }
  const spotOf = (job, id) => job.spots.find((s) => s.id === id);

  // Zemindeki gölge resmi: her karenin ortasında aynı lit() sorulur (1 = gölge). Sahne ve düz plan bunu boyar.
  const GRID = { x0: -10, z0: -6, step: 0.125, nx: 160, nz: 104 };
  function shadeMap(job, t, grid = GRID, out = new Uint8Array(grid.nx * grid.nz)) {
    for (let j = 0; j < grid.nz; j++) for (let i = 0; i < grid.nx; i++) {
      out[j * grid.nx + i] = up(t) && !lit(job, { p: [grid.x0 + (i + 0.5) * grid.step, 0.15, grid.z0 + (j + 0.5) * grid.step] }, t) ? 1 : 0;
    }
    return out;
  }

  // Bir kurulumun sonucu. Metin, ses, sayı ve sahne yalnız buradan üretilir.
  function simulate(job, b) {
    const spot = spotOf(job, b.spot);
    const dir = job.turn ? b.dir || 'guney' : 'guney';
    const f = share(job, spot, dir);
    const window_ = WHEN[job.when] || null;
    const res = {
      dev: b.dev, spot: b.spot, aku: !!b.aku, dir, share: f,
      temp: b.dev === 'isitici' ? temperature(f) : 18,
      night: b.dev === 'panel' && b.aku ? lampHours(f) : 0,
      day: b.dev === 'panel' && window_ ? litHours(job, spot, window_[0], window_[1]) : 0,
      cook: b.dev === 'ocak' ? litHours(job, spot, 10, 13) : 0,
      sun: litHours(job, spot, 8, 16),
      ok: false, waste: false, err: null,
    };
    const fail = (code) => ({ ...res, err: code });
    const want = { sicak: 'isitici', gece: 'panel', ogle: 'ocak', gunduz: 'panel' }[job.need];
    if (b.dev !== want) return fail(job.need === 'sicak' && b.dev === 'panel' ? 'E_PANEL_SU' : (job.need === 'gece' || job.need === 'gunduz') && b.dev === 'isitici' ? 'E_SU_PANEL' : 'E_CIHAZ');
    if (spot.block) { res.temp = 18; res.night = 0; res.day = 0; return fail(spot.block === 'merdiven' ? 'E_ULASIM' : spot.block === 'yol' ? 'E_YOL' : 'E_ONARIM'); }
    if (job.need === 'gece' && !b.aku) return fail('E_GECE');
    const passes = (d) => {
      if (job.need === 'sicak') return temperature(share(job, spot, d)) >= LIMIT.sicak;
      if (job.need === 'gece') return lampHours(share(job, spot, d)) >= job.hours;
      if (job.need === 'ogle') return litHours(job, spot, 10, 13) >= LIMIT.ogle;
      return litHours(job, spot, window_[0], window_[1]) >= LIMIT.gunduz;
    };
    if (!passes(dir)) return fail(job.turn && DIRS.some(passes) ? 'E_YON' : job.need === 'gunduz' && res.sun >= 3 ? 'E_SAAT' : 'E_GOLGE');
    // İş görüyor; gereksiz akü yalnız boşa para demektir (sonuç yine "çalıştı").
    return { ...res, ok: true, waste: !!b.aku && job.need !== 'gece' };
  }
  // Bir işin bütün israfsız doğru kurulumları.
  function combos(job) {
    const out = [];
    for (const dev of DEVICES) for (const s of job.spots) for (const aku of [false, true]) for (const dir of job.turn ? DIRS : ['guney']) out.push({ dev, spot: s.id, aku, dir });
    return out;
  }
  const solutions = (job) => combos(job).filter((b) => { const r = simulate(job, b); return r.ok && !r.waste; });

  const CODES = ['E_PANEL_SU', 'E_SU_PANEL', 'E_CIHAZ', 'E_GOLGE', 'E_SAAT', 'E_GECE', 'E_ULASIM', 'E_YOL', 'E_ONARIM', 'E_BOSA', 'E_YON', 'E_FIKIR', 'E_GEREKCE'];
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
  const job = (s) => jobOf(entry(s), s.seed);
  const salt = (s) => Number(entry(s).id.slice(1)) * 8 + entry(s).again;
  const tray = (s) => shuffle(DEVICES, s.seed, salt(s));
  const whys = (s) => shuffle(WHY[entry(s).id] || [], s.seed, salt(s) + 90);
  const stamps = (s, part) => shuffle(IDEAS[job(s).idea][part], s.seed, salt(s) + (part === 'why' ? 40 : 60));
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LID, ...payload } });
  const MAX_JOBS = 11; // bir oturumda en çok bu kadar iş (izleme dahil)
  const MAX_AGAIN = 2;

  function begin(s) {
    const q = job(s);
    s.step = q.kind === 'watch' ? 'watch' : q.kind === 'idea' ? 'verdict' : 'build';
    s.build = { dev: null, spot: null, aku: false, dir: 'guney' };
    s.res = null; s.tries = 0; s.hint = 0; s.dirty = true; s.miss = false; s.last = null;
  }
  function init(seed) {
    const s = { v: 2, seed: seed || 1, queue: JOBS.map((j) => ({ id: j.id, again: 0 })), ti: 0, records: [], events: [], done: false };
    begin(s);
    s.step = 'intro';
    event(s, 'level_started', { phase: LEVELS[0].phase });
    return s;
  }
  // İpucu: birlikte yapılan işlerde her zaman; tek başına işlerde iki başarısız denemeden sonra.
  const hintable = (s) => { const q = job(s); return !s.hint && s.step === 'build' && (q.phase === 'guided' || s.tries >= 2); };
  const ready = (s) => !!(s.build.dev && s.build.spot && s.dirty);
  const clean = (s) => !s.miss && !s.hint;
  const willRepeat = (s) => job(s).kind !== 'watch' && !clean(s) && entry(s).again < MAX_AGAIN && s.queue.length < MAX_JOBS;

  function actions(s) {
    if (s.done) return [];
    const q = job(s);
    const ids = [];
    if (s.step === 'intro') ids.push('start');
    else if (s.step === 'watch') ids.push('run');
    else if (s.step === 'watched' || s.step === 'said') ids.push('next');
    else if (s.step === 'verdict') ids.push(...VERDICTS.map((v) => 'idea-' + v));
    else if (s.step === 'reason') ids.push(...stamps(s, 'why').map((w) => 'why-' + w));
    else if (s.step === 'more') ids.push(...stamps(s, 'more').map((w) => 'why-' + w));
    else if (s.step === 'build') {
      tray(s).forEach((d) => ids.push('dev-' + d));
      q.spots.forEach((p) => ids.push('spot-' + p.id));
      ids.push('aku');
      if (q.turn) ids.push('turn');
      if (hintable(s)) ids.push('hint');
      if (ready(s)) ids.push('run');
    } else if (s.step === 'result') {
      if (!s.res.ok) ids.push('fix');
      else { if (s.res.waste) ids.push('fix'); ids.push(q.why ? 'ask' : 'next'); }
    } else if (s.step === 'why') whys(s).forEach((w) => ids.push('why-' + w));
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  // Bitince: ilk denemede ve yardımsız çözülmeyen iş hemen ardından, başka bir avlu düzeniyle yeniden gelir.
  function finishJob(s) {
    const q = job(s), e = entry(s);
    s.records.push({ id: e.id, again: e.again, phase: q.phase, clean: q.kind === 'watch' || clean(s) });
    if (willRepeat(s)) s.queue.splice(s.ti + 1, 0, { id: e.id, again: e.again + 1 });
    if (s.ti + 1 < s.queue.length) { s.ti += 1; begin(s); return; }
    s.step = 'done'; s.done = true;
    const solo = s.records.filter((r) => r.clean && r.id !== 'T1').length;
    event(s, 'level_completed', { phase: 'guided', tasksTotal: s.records.length, tasksCorrect: s.records.length, tasksIndependentCorrect: Math.min(solo, s.records.length) });
  }
  const taskId = (s) => `${entry(s).id}${entry(s).again ? '-r' + entry(s).again : ''}`;
  const answer = (b) => `${b.dev}@${b.spot}${b.aku ? '+aku' : ''}:${b.dir}`;
  function choose(s, stepId, right, arg, code, after) {
    const ok = arg === right;
    event(s, 'attempt', { taskId: taskId(s), stepId, correct: ok, errorCode: ok ? null : code, hintLevel: s.hint, response: arg });
    s.last = arg;
    if (!ok) { s.miss = true; return; }
    s.step = after; s.last = null;
  }

  function apply(s, a) {
    s.events = [];
    const id = a.id, cut = id.indexOf('-'), head = cut < 0 ? id : id.slice(0, cut), arg = cut < 0 ? '' : id.slice(cut + 1);
    if (id === 'listen' || s.done) return;
    const q = job(s);
    if (id === 'start') { s.step = 'watch'; return; }
    if (head === 'idea') { choose(s, 'verdict', IDEAS[q.idea].verdict, arg, 'E_FIKIR', 'reason'); return; }
    // Cihaz değişince akü sökülür: eski seçim yeni düzeneğe taşınmaz.
    if (head === 'dev') { if (s.build.dev !== arg) s.build.aku = false; s.build.dev = arg; s.dirty = true; return; }
    if (head === 'spot') { s.build.spot = arg; s.dirty = true; return; }
    if (id === 'aku') { s.build.aku = !s.build.aku; s.dirty = true; return; }
    if (id === 'turn') { s.build.dir = DIRS[(DIRS.indexOf(s.build.dir) + 1) % DIRS.length]; s.dirty = true; return; }
    if (id === 'hint') { s.hint = 1; event(s, 'hint_used', { taskId: taskId(s), hintLevel: 1 }); return; }
    if (id === 'run') {
      if (q.kind === 'watch') { s.step = 'watched'; event(s, 'tutorial_completed', {}); return; }
      s.res = simulate(q, s.build); s.tries += 1; s.dirty = false; s.step = 'result';
      const good = s.res.ok && !s.res.waste;
      if (!good) s.miss = true;
      event(s, 'attempt', { taskId: taskId(s), stepId: 'run', correct: good, errorCode: s.res.err || (s.res.waste ? 'E_BOSA' : null), hintLevel: s.hint, response: answer(s.build) });
      return;
    }
    if (id === 'fix') { s.last = s.res.err || 'E_BOSA'; s.res = null; s.step = 'build'; return; }
    if (id === 'ask') { s.step = 'why'; s.last = null; return; }
    if (head === 'why') {
      if (s.step === 'why') choose(s, 'why', WHY[entry(s).id][0], arg, 'E_GEREKCE', 'said');
      else choose(s, s.step, IDEAS[q.idea][s.step === 'reason' ? 'why' : 'more'][0], arg, 'E_GEREKCE', s.step === 'reason' ? 'more' : 'said');
      return;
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
    if (s.step === 'verdict') return ['idea-' + IDEAS[q.idea].verdict];
    if (s.step === 'reason') return ['why-' + IDEAS[q.idea].why[0]];
    if (s.step === 'more') return ['why-' + IDEAS[q.idea].more[0]];
    if (s.step === 'result') return [s.res.ok && !s.res.waste ? (q.why ? 'ask' : 'next') : 'fix'];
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
  // Eski ya da bozuk kayıt: oyun çökmesin, baştan başlasın.
  function validSave(s) {
    if (!s || s.v !== 2 || !Array.isArray(s.queue) || !Array.isArray(s.records) || !Number.isInteger(s.ti) || !s.queue[s.ti]) return false;
    if (!s.queue.every((e) => e && JOBS.some((j) => j.id === e.id) && Number.isInteger(e.again))) return false;
    if (!['intro', 'watch', 'watched', 'verdict', 'reason', 'more', 'build', 'result', 'why', 'said', 'done'].includes(s.step)) return false;
    return !!s.build && typeof s.build === 'object' && (s.step !== 'result' || !!s.res);
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, CODES, JOBS, LAYOUTS, WHEN, WHY, IDEAS, VERDICTS, GRID, DEVICES, DIRS, COST, LIMIT, TILT, shadeMap, yardOf, stamps, willRepeat,
    sunDir, lit, power, share, litHours, temperature, lampHours, mirror, jobOf, simulate, combos, solutions,
    job, entry, tray, whys, hintable, ready, validSave, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => LID, step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : s.ti / s.queue.length),
    tags(s, a) {
      const tag = (k, ok) => [`${k}:${ok ? 'follow' : 'violate'}`];
      if (a.id === 'run' && s.step === 'build') { const r = simulate(job(s), s.build); return tag('K1', r.ok && !r.waste); }
      if (a.id.startsWith('idea-')) return tag('K2', a.id.slice(5) === IDEAS[job(s).idea].verdict);
      if (a.id.startsWith('why-')) { const q = job(s), list = s.step === 'why' ? WHY[q.id] : IDEAS[q.idea][s.step === 'reason' ? 'why' : 'more']; return tag('K3', a.id.slice(4) === list[0]); }
      return [];
    },
  };
})();
