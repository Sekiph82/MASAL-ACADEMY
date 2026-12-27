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
  const SITTING = 10; // bu kadar işten sonra mola ekranı
  const LIMIT = { sicak: 45, ogle: 2.75, gunduz: 3 };

  // Ekinoks: güneş 06.00'da doğudan doğar, 12.00'de güneyde en yüksek (51°), 18.00'de batıdan batar.
  function sunDir(t) {
    const H = ((t - 12) * 15 * Math.PI) / 180;
    return [-Math.sin(H), Math.cos(LAT) * Math.cos(H), Math.sin(LAT) * Math.cos(H)];
  }
  const up = (t) => sunDir(t)[1] > 0.001;

  // Engeller: {k:'box', min, max}, {k:'ball', c, r} (ağaç tacı) ya da {k:'gable', min, max, wall} (beşik çatılı ev).
  // 'own' engel kendi çatısındaki noktayı gölgelemez.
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
  // Ev: duvar kutusu ile iki eğimli çatı yüzü (mahya doğu–batı). Işın, dışbükey cismin düzlemleriyle kırpılır.
  function hitGable(p, d, g) {
    const [x0, , z0] = g.min, [x1, h, z1] = g.max, k = (h - g.wall) / ((z1 - z0) / 2);
    const planes = [[[-1, 0, 0], -x0], [[1, 0, 0], x1], [[0, -1, 0], 0], [[0, 0, -1], -z0], [[0, 0, 1], z1],
      [[0, 1, k], g.wall + k * z1], [[0, 1, -k], g.wall - k * z0]];
    let t0 = 0.05, t1 = 1e9;
    for (const [n, c] of planes) {
      const nd = n[0] * d[0] + n[1] * d[1] + n[2] * d[2], left = c - (n[0] * p[0] + n[1] * p[1] + n[2] * p[2]);
      if (Math.abs(nd) < 1e-9) { if (left < 0) return false; continue; }
      if (nd > 0) t1 = Math.min(t1, left / nd); else t0 = Math.max(t0, left / nd);
      if (t0 > t1) return false;
    }
    return true;
  }
  const HIT = { box: hitBox, ball: hitBall, gable: hitGable };
  function lit(job, spot, t) {
    if (!up(t)) return false;
    const d = sunDir(t);
    return !job.occ.some((o) => !(spot.own && o.own) && HIT[o.k](spot.p, d, o));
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
  const lampHours = (f) => Math.min(6, Math.floor(f * 9));

  // ---------------------------------------------------------------- avlular
  // Her avluda üç yer vardır: çatı (ya da dam), batı köşesi, doğu köşesi. Yerin güneşi "profil" ile kurulur:
  // acik (gün boyu), sabah (batısında ağaç: yalnız öğleye kadar), ogleden (doğusunda ağaç), az (iki yanı alçak ağaç:
  // öğle güneşi), tam (ağaçların altında). ":" sonrası yerin kullanılamama nedenidir (yol, onarim, merdiven).
  // Engeller hem hesapta hem resimde bu listeden çıkar.
  const box = (x0, x1, y1, z0, z1, extra = {}) => ({ k: 'box', min: [x0, extra.y0 || 0, z0], max: [x1, y1, z1], ...extra });
  const HOUSE = { k: 'gable', min: [-2.5, 0, -4], max: [2.5, 3.8, 0], wall: 2.4, own: true, art: 'house' };
  const HUT = box(-2.0, 2.0, 2.6, -3.4, -0.4, { own: true, art: 'hut' });
  const PADS = { sol: [-5.4, 0.15, 1.2], sag: [5.4, 0.15, 1.2] };
  const ROOF = { id: 'cati', p: [0.9, 3.2, -1], own: true, roof: true };
  const DAM = { id: 'dam', p: [0, 2.62, -1.6], own: true, roof: true, flat: true };
  // [x sapması (batıya doğru), y, z, yarıçap]: ağaç taçları.
  const SIDE = [[2.4, 1.2, 0.6, 1.15], [2.3, 2.5, 1.9, 1.3], [1.1, 3.5, 2.8, 1.1]];
  const LOW = [[2.1, 1.2, 0.7, 0.9]];
  const OVER = [[0, 3.6, 2.4, 1.45]];
  function trees(spot, profile) {
    const [x, y, z] = spot.p, base = spot.roof ? y - 0.15 : 0;
    const crown = (list, side) => list.map(([dx, dy, dz, r]) => ({ k: 'ball', c: [x - side * dx, base + 0.15 + dy - 0.15, z + dz], r, art: 'tree', spot: spot.id, side }));
    if (profile === 'sabah') return crown(SIDE, 1);
    if (profile === 'ogleden') return crown(SIDE, -1);
    if (profile === 'az') return [...crown(LOW, 1), ...crown(LOW, -1)];
    if (profile === 'tam') return [...crown(SIDE, 1), ...crown(SIDE, -1), ...crown(OVER, 1)];
    return [];
  }
  function yardOf(kind, layout) {
    const yayla = kind === 'yayla';
    const spots = [yayla ? DAM : ROOF, { id: 'sol', p: PADS.sol }, { id: 'sag', p: PADS.sag }].map((s) => {
      const [profile, block] = layout[s.id].split(':');
      return { ...s, profile, block: block || null };
    });
    const occ = [yayla ? HUT : HOUSE];
    for (const s of spots) occ.push(...trees(s, s.profile));
    return { occ, spots };
  }
  // Doğu↔batı ayna: sabah gölgesi öğleden sonraya döner.
  function mirror(yard) {
    return {
      occ: yard.occ.map((o) => (o.k === 'ball' ? { ...o, c: [-o.c[0], o.c[1], o.c[2]] } : { ...o, min: [-o.max[0], o.min[1], o.min[2]], max: [-o.min[0], o.max[1], o.max[2]] })),
      spots: yard.spots.map((s) => ({ ...s, p: [-s.p[0], s.p[1], s.p[2]] })),
    };
  }

  // Evin güney çatı yüzü (ya da kulübenin düz damı): boyalı çatı gölgesi de aynı lit() ile sorulur.
  function roofFace(job) {
    const h = job.occ.find((o) => o.art === 'house' || o.art === 'hut');
    if (!h) return null;
    const flat = h.art === 'hut';
    const [x0, , z0] = h.min, [x1, top, z1] = h.max;
    const k = flat ? 0 : (top - h.wall) / ((z1 - z0) / 2);
    return { flat, x0: x0 - (flat ? 0.2 : 0.28), x1: x1 + (flat ? 0.2 : 0.28), z0: flat ? z0 - 0.2 : (z0 + z1) / 2, z1: z1 + 0.2, y: (z) => (flat ? 2.62 : h.wall + k * (z1 - z) + 0.1) };
  }
  function roofMap(job, t, nx, nz, out = new Uint8Array(nx * nz)) {
    const f = roofFace(job);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const z = f.z0 + ((j + 0.5) / nz) * (f.z1 - f.z0);
      out[j * nx + i] = up(t) && !lit(job, { p: [f.x0 + ((i + 0.5) / nx) * (f.x1 - f.x0), f.y(z), z], own: true }, t) ? 1 : 0;
    }
    return out;
  }

  // ---------------------------------------------------------------- işler
  // Avlu her seferinde yeniden dağıtılır: doğru yer üç yerden tohumla çekilir (öncekinden bağımsız), engeller ona göre gelir.
  const LAYOUTS = {};
  const WHEN = { sabah: [8, 12], ikindi: [13, 17] };
  const JOBS = [
    { id: 'T1', phase: 'model', kind: 'watch', who: 'muhtar', yard: 'meydan' },
    { id: 'T2', phase: 'guided', who: 'fatma', yard: 'fatma', need: 'sicak' },
    { id: 'T3', phase: 'guided', who: 'elif', yard: 'elif', need: 'gece', hours: 5 },
    { id: 'T4', phase: 'independent', who: 'kemal', yard: 'kemal', need: 'ogle' },
    { id: 'T5', phase: 'independent', who: 'selin', yard: 'okul', need: 'gunduz', why: true },
    { id: 'T6', phase: 'transfer', who: 'cem', yard: 'fikir', kind: 'idea' },
    { id: 'T7', phase: 'transfer', who: 'hasan', yard: 'yayla', need: 'gece', hours: 5, turn: true },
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
    sulama: { verdict: 'olur', why: ['depo', 'aku', 'isi'], more: ['bulut', 'gece', 'bakim'] },
    agac: { verdict: 'olmaz', why: ['isik', 'yaprak', 'akudol'], more: ['acik', 'akuek', 'ayna'] },
    dolap: { verdict: 'sart', why: ['aku', 'buyuk', 'sogut'], more: ['hat', 'bakim', 'kis'] },
  };
  const IDEA_IDS = Object.keys(IDEAS);

  const mixSeed = (seed, n) => ((Math.imul((seed >>> 0) + 7, 2654435761) ^ Math.imul(n + 3, 1597334677)) >>> 0) >>> 9;
  function jobOf(entry) {
    const base = JOBS.find((j) => j.id === entry.id);
    if (base.kind === 'idea') {
      const idea = entry.idea || IDEA_IDS[0];
      const occ = idea === 'golgelik' ? [box(-2.2, 2.2, 2.4, -0.4, 2.4, { y0: 2.2, art: 'solar' })]
        : idea === 'agac' ? [{ k: 'ball', c: [0.3, 3.1, 2.0], r: 1.7, art: 'tree', side: -1 }] : [];
      return { ...base, idea, occ, spots: [], again: entry.again };
    }
    if (!base.need) return { ...base, occ: [], spots: [], again: entry.again };
    const layout = LAYOUTS[base.id][entry.v || 0], yard = yardOf(base.yard, layout);
    return { ...base, ...yard, layout: entry.v || 0, when: layout.when || null, again: entry.again, coach: !!entry.coach };
  }
  // Yeni avlu: önce doğru yer çekilir (yerler eşit şanslı), sonra o yeri doğru yapan düzenlerden biri.
  // Aynı düzen art arda gelmez. Kapalı yerli (yol, onarım) düzenler yaklaşık üçte bir sıklıkta gelir.
  function deal(id, seed, n, previous) {
    const list = LAYOUTS[id];
    const rights = [...new Set(list.map((l) => l.right))].sort();
    const right = rights[mixSeed(seed, n * 7 + Number(id.slice(1))) % rights.length];
    const closed = (l) => !l.cati?.includes(':merdiven') && /:(yol|onarim)/.test(`${l.cati} ${l.dam} ${l.sol} ${l.sag}`);
    let pool = list.map((l, i) => i).filter((i) => list[i].right === right && i !== previous);
    const wantClosed = mixSeed(seed, n * 13 + 1) % 3 === 0;
    const some = pool.filter((i) => closed(list[i]) === wantClosed);
    if (some.length) pool = some;
    return pool[mixSeed(seed, n * 31 + Number(id.slice(1))) % pool.length];
  }
  const spotOf = (job, id) => job.spots.find((s) => s.id === id);

  // Zemindeki gölge resmi: her karenin ortasında aynı lit() sorulur (1 = gölge). Sahne ve düz plan bunu boyar.
  const GRID = { x0: -10.02, z0: -6.06, step: 0.12, nx: 167, nz: 109 }; // yer ortaları (±5.4, 1.2) tam bir karenin ortasıdır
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

  // Her iş için bütün avlu düzenleri sınanır; yalnız TEK doğru kurulumu olanlar kalır (yaylada yön de tektir).
  const ROOFS = { T2: ['acik', 'acik:onarim', 'sabah', 'ogleden'], T3: ['acik', 'acik:onarim', 'sabah', 'ogleden'], T4: ['acik:merdiven'], T5: ['acik', 'acik:onarim', 'sabah', 'ogleden'], T7: ['acik', 'acik:onarim', 'sabah', 'ogleden'] };
  const GROUND = ['acik', 'acik:yol', 'sabah', 'ogleden', 'az', 'tam'];
  for (const id of Object.keys(ROOFS)) {
    const base = JOBS.find((j) => j.id === id), roofId = base.yard === 'yayla' ? 'dam' : 'cati', list = [];
    for (const roof of ROOFS[id]) for (const sol of GROUND) for (const sag of GROUND) for (const when of id === 'T5' ? ['sabah', 'ikindi'] : [null]) {
      const layout = { [roofId]: roof, sol, sag, ...(when ? { when } : {}) };
      if ([roof, sol, sag].filter((x) => /:(yol|onarim)/.test(x)).length > 1) continue;
      if ([sol, sag].filter((x) => x === 'tam').length > 1) continue;
      const q = { ...base, ...yardOf(base.yard, layout), when };
      const sols = solutions(q);
      if (sols.length === 1) list.push(Object.assign(layout, { right: sols[0].spot, dir: sols[0].dir }));
    }
    LAYOUTS[id] = list;
  }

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
  const job = (s) => jobOf(entry(s));
  const salt = (s) => Number(entry(s).id.slice(1)) * 8 + entry(s).again;
  const tray = (s) => shuffle(DEVICES, s.seed, salt(s));
  const whys = (s) => shuffle(WHY[entry(s).id] || [], s.seed, salt(s) + 90);
  const stamps = (s, part) => shuffle(IDEAS[job(s).idea][part], s.seed, salt(s) + (part === 'why' ? 40 : 60));
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LID, ...payload } });
  function begin(s) {
    const e = entry(s), base = JOBS.find((j) => j.id === e.id);
    if (base.need && e.v === undefined) {
      e.v = deal(e.id, s.seed, s.dealt++, s.last_v[e.id]);
      s.last_v[e.id] = e.v;
    }
    if (base.kind === 'idea' && !e.idea) {
      // Fikirler sırayla gelir; altısı bitmeden hiçbiri yinelenmez, ikinci fikir işi ilk fikri hiç getirmez.
      const order = shuffle(IDEA_IDS, s.seed, 7);
      let idea = order[s.ideas++ % order.length];
      if (e.id === 'T8' && idea === order[0]) idea = order[s.ideas++ % order.length];
      e.idea = idea;
    }
    const q = job(s);
    s.step = q.kind === 'watch' ? 'watch' : q.kind === 'idea' ? 'verdict' : 'build';
    s.build = { dev: null, spot: null, aku: false, dir: 'guney' };
    s.res = null; s.tries = 0; s.hint = e.coach ? 1 : 0; s.dirty = true; s.miss = false; s.last = null;
  }
  function init(seed) {
    const s = { v: 3, seed: seed || 1, queue: JOBS.map((j) => ({ id: j.id, again: 0 })), ti: 0, records: [], events: [], done: false, dealt: 0, ideas: 0, last_v: {}, fails: {}, sat: 0 };
    begin(s);
    s.step = 'intro';
    event(s, 'level_started', { phase: LEVELS[0].phase });
    return s;
  }
  // İpucu: birlikte yapılan işlerde her zaman; tek başına işlerde iki başarısız denemeden sonra.
  const hintable = (s) => { const q = job(s); return !s.hint && s.step === 'build' && (q.phase === 'guided' || s.tries >= 2); };
  const ready = (s) => !!(s.build.dev && s.build.spot && s.dirty);
  const clean = (s) => !s.miss && !s.hint;
  // Yardımsız ve yanlışsız çözülmeyen iş yeniden gelir; atlama yok.
  const willRepeat = (s) => job(s).kind !== 'watch' && !clean(s);
  const mastered = (s) => JOBS.filter((j) => s.records.some((r) => r.id === j.id && r.clean)).map((j) => j.id);

  function actions(s) {
    if (s.done) return [];
    const q = job(s);
    const ids = [];
    if (s.step === 'intro') ids.push('start');
    else if (s.step === 'watch') ids.push('run');
    else if (s.step === 'watched' || s.step === 'said' || s.step === 'rest') ids.push('next');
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

  // Bitince: ilk denemede ve yardımsız çözülmeyen iş hemen ardından, yeniden dağıtılmış avluyla gelir.
  // İki yanlıştan sonra bir kez birlikte (yönlendirmeli) kurulur, sonra yine tek başına denenir.
  function finishJob(s) {
    const q = job(s), e = entry(s), ok = q.kind === 'watch' || clean(s);
    s.records.push({ id: e.id, again: e.again, phase: q.phase, clean: ok, coach: !!e.coach });
    if (willRepeat(s)) {
      s.fails[e.id] = e.coach ? 0 : (s.fails[e.id] || 0) + 1;
      s.queue.splice(s.ti + 1, 0, s.fails[e.id] >= 2 ? { id: e.id, again: e.again + 1, coach: true } : { id: e.id, again: e.again + 1 });
    }
    s.sat += 1;
    if (s.ti + 1 < s.queue.length) {
      s.ti += 1; begin(s);
      if (s.sat >= SITTING) { s.sat = 0; s.step = 'rest'; }
      return;
    }
    s.step = 'done'; s.done = true;
    const solo = s.records.filter((r) => r.clean && r.id !== 'T1').length;
    event(s, 'level_completed', { phase: 'guided', tasksTotal: s.records.length, tasksCorrect: s.records.length, tasksIndependentCorrect: Math.min(solo, s.records.length) });
  }
  // Yerden kaynaklanan yanlışlar: aynı avluda sıradaki yeri denemek yok, avlu yeniden dağıtılır.
  const PLACE = ['E_GOLGE', 'E_SAAT', 'E_YOL', 'E_ONARIM', 'E_ULASIM', 'E_YON'];
  const redeal = (s) => s.step === 'result' && !s.res.ok && PLACE.includes(s.res.err);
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
    if (id === 'fix') {
      if (redeal(s)) { finishJob(s); return; }
      s.last = s.res.err || 'E_BOSA';
      if (s.res.ok) { s.build.aku = false; s.dirty = true; } // "Aküsüz kur": akü gerçekten sökülür
      s.res = null; s.step = 'build'; return;
    }
    if (id === 'ask') { s.step = 'why'; s.last = null; return; }
    if (head === 'why') {
      if (s.step === 'why') choose(s, 'why', WHY[entry(s).id][0], arg, 'E_GEREKCE', 'said');
      else choose(s, s.step, IDEAS[q.idea][s.step === 'reason' ? 'why' : 'more'][0], arg, 'E_GEREKCE', s.step === 'reason' ? 'more' : 'said');
      return;
    }
    if (id === 'next') {
      if (s.step === 'rest') { s.step = q.kind === 'watch' ? 'watch' : q.kind === 'idea' ? 'verdict' : 'build'; return; }
      finishJob(s);
    }
  }

  // Doğrulama için: doğru yolun sıradaki eylemi.
  function goodList(s) {
    if (s.done) return [];
    const q = job(s);
    if (s.step === 'intro') return ['start'];
    if (s.step === 'watch') return ['run'];
    if (s.step === 'watched' || s.step === 'said' || s.step === 'rest') return ['next'];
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
    if (!s || s.v !== 3 || !Array.isArray(s.queue) || !Array.isArray(s.records) || !Number.isInteger(s.ti) || !s.queue[s.ti]) return false;
    if (!s.queue.every((e) => e && JOBS.some((j) => j.id === e.id) && Number.isInteger(e.again))) return false;
    if (!['intro', 'watch', 'watched', 'verdict', 'reason', 'more', 'build', 'result', 'why', 'said', 'rest', 'done'].includes(s.step)) return false;
    return !!s.build && typeof s.build === 'object' && (s.step !== 'result' || !!s.res);
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, CODES, JOBS, LAYOUTS, PLACE, SITTING, redeal, mastered, deal, roofFace, roofMap, WHEN, WHY, IDEAS, VERDICTS, GRID, DEVICES, DIRS, COST, LIMIT, TILT, shadeMap, yardOf, stamps, willRepeat,
    sunDir, lit, power, share, litHours, temperature, lampHours, mirror, jobOf, simulate, combos, solutions,
    job, entry, tray, whys, hintable, ready, validSave, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => LID, step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : mastered(s).length / JOBS.length),
    tags(s, a) {
      const tag = (k, ok) => [`${k}:${ok ? 'follow' : 'violate'}`];
      if (a.id === 'run' && s.step === 'build') { const r = simulate(job(s), s.build); return tag('K1', r.ok && !r.waste); }
      if (a.id.startsWith('idea-')) return tag('K2', a.id.slice(5) === IDEAS[job(s).idea].verdict);
      if (a.id.startsWith('why-')) { const q = job(s), list = s.step === 'why' ? WHY[q.id] : IDEAS[q.idea][s.step === 'reason' ? 'why' : 'more']; return tag('K3', a.id.slice(4) === list[0]); }
      return [];
    },
  };
})();
