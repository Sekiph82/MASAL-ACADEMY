// Güneş Kasabası (G06-02-20) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Tek güneş: sunDir(saat). Gölge, panel üretimi, su sıcaklığı, çorbanın pişmesi ve yargı hep aynı işlevlerden çıkar;
// Yerdeki gölge resmi de aynı lit() ile boyanır (shadeMap). Koordinat: x doğu, y yukarı, z güney.
(() => {
  'use strict';
  const LID = 'G06-02-20-L01';
  const L2 = 'G06-02-20-L02', L3 = 'G06-02-20-L03';
  const LEVELS = [{ id: LID, phase: 'guided' }, { id: L2, phase: 'independent' }, { id: L3, phase: 'transfer' }];
  const LAT = (39 * Math.PI) / 180;
  const TILT = 35; // panel/kolektör eğimi; güney çatı yüzü de 35°'dir
  const DIRS = ['guney', 'bati', 'dogu'];
  // 'kuzey' yalnız bozuk (yanlış yöne çevrilmiş) kurulumlarda görülür; çocuk oraya çeviremez.
  const DIR_VEC = { kuzey: [0, -1], guney: [0, 1], bati: [-1, 0], dogu: [1, 0] }; // [x, z]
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
  // Her işin düzenleri ilk gerektiğinde hazırlanır (açılış beklemesin).
  const lazy = (target, id, make) => Object.defineProperty(target, id, { enumerable: true, configurable: true, get() { const value = make(); Object.defineProperty(target, id, { value, enumerable: true }); return value; } });
  const spotOf = (job, id) => job.spots.find((s) => s.id === id);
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
  // Gün dilimlerinde bir engelin bir noktayı kapatıp kapatmadığı (bir kez hesaplanır).
  const SUNS = TIMES.map(sunDir), UPS = SUNS.map((d) => d[1] > 0.001);
  const masks = new WeakMap();
  function maskOf(o, p) {
    let m = masks.get(o);
    if (!m) masks.set(o, (m = new WeakMap()));
    let v = m.get(p);
    if (!v) m.set(p, (v = SUNS.map((d, i) => UPS[i] && HIT[o.k](p, d, o))));
    return v;
  }
  // Noktanın güneş gördüğü dilimler.
  function clearOf(job, spot) {
    const list = [];
    for (const o of job.occ) if (!(spot.own && o.own)) list.push(maskOf(o, spot.p));
    const out = new Array(TIMES.length);
    for (let i = 0; i < TIMES.length; i++) { let on = UPS[i]; for (let k = 0; on && k < list.length; k++) on = !list[k][i]; out[i] = on; }
    return out;
  }
  // Gün boyunca toplanan pay: açık, güneye bakan yer = 1.
  function share(job, spot, dir, sky = 1) {
    const n = normal(dir), clear = clearOf(job, spot);
    let sum = 0;
    for (let i = 0; i < TIMES.length; i++) {
      if (!UPS[i]) continue;
      const direct = clear[i] ? Math.max(0, dot(n, SUNS[i])) : 0;
      sum += sky * direct * (sky < 1 ? sky : 1) + 0.1 * SUNS[i][1] * (sky < 1 ? 1.5 : 1);
    }
    return sum / REF;
  }
  function litHours(job, spot, a, b) {
    const clear = clearOf(job, spot);
    let n = 0;
    for (let i = 0; i < TIMES.length; i++) if (TIMES[i] > a && TIMES[i] < b && clear[i]) n++;
    return n * STEP;
  }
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
  // Arkadaki (kuzeydeki) ağaç: güneş güneyden geldiği için yeri hiç gölgelemez. Ağaç var diye yer kötü değildir.
  const BACK = [[1.5, 1.7, -2.2, 1.0], [0.1, 2.2, -2.6, 0.9]];
  // Ambar: ağaçsız ama gölge yapan yüksek tahta yapı. x sapması doğuya doğru; z aralığı yere göredir.
  const WALL = { gap: 1.0, w: 0.8, h: 3.6, z0: -1.6, z1: 2.8 };
  const shed = (spot, side) => {
    const x = spot.p[0] + side * WALL.gap, far = x + side * WALL.w;
    return { k: 'box', min: [Math.min(x, far), 0, spot.p[2] + WALL.z0], max: [Math.max(x, far), WALL.h, spot.p[2] + WALL.z1], art: 'shed', spot: spot.id, side };
  };
  const TREE_PROFILES = ['sabah', 'ogleden', 'az', 'tam', 'arka'];
  // Aynı yerin aynı düzeni hep aynı engel nesneleridir: gün boyu ışın sonuçları bir kez hesaplanır (tablet açılışı hızlı kalsın).
  const made = new Map();
  function trees(spot, profile) {
    const key = `${spot.id}:${spot.p}:${profile}`;
    if (!made.has(key)) made.set(key, build(spot, profile));
    return made.get(key);
  }
  function build(spot, profile) {
    const [x, y, z] = spot.p, base = spot.roof ? y - 0.15 : 0;
    if (profile === 'duvarD') return [shed(spot, 1)];
    if (profile === 'duvarB') return [shed(spot, -1)];
    if (profile === 'arasi') return [shed(spot, 1), shed(spot, -1)];
    const crown = (list, side) => list.map(([dx, dy, dz, r]) => ({ k: 'ball', c: [x - side * dx, base + 0.15 + dy - 0.15, z + dz], r, art: 'tree', spot: spot.id, side }));
    if (profile === 'sabah') return crown(SIDE, 1);
    if (profile === 'ogleden') return crown(SIDE, -1);
    if (profile === 'az') return [...crown(LOW, 1), ...crown(LOW, -1)];
    if (profile === 'tam') return [...crown(SIDE, 1), ...crown(SIDE, -1), ...crown(OVER, 1)];
    if (profile === 'arka') return crown(BACK, x < 0 ? 1 : -1);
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

  // ---------------------------------------------------------------- 2. bölüm: bozuk düzeni onar
  // Kurulu ama çalışmayan bir sistem gelir. Çocuk yürütüp ölçüleri okur, nedeni söyler, yalnız gerekeni düzeltir.
  const FAULTS = ['golge', 'toz', 'yon', 'akuyok', 'akueski', 'cihaz'];
  const TOOLS = { golge: 'tasi', toz: 'temizle', yon: 'cevir', akuyok: 'aku', akueski: 'yenile', cihaz: 'degis' };
  const DUST = 0.45; // tozlu yüzeye gelen güneşin işe yarayan payı
  const OLD_HOURS = 2; // eski akünün yakabildiği en çok lamba saati
  const rep_ = (id, who, yard, need, faults, extra = {}) => ({ id, lv: 1, kind: 'repair', phase: 'independent', who, yard, need, faults, ...extra });
  const pool_ = (id, lv, phase, of) => ({ id, lv, phase, pool: of });
  const REPAIR_JOBS = [
    rep_('O1', 'elif', 'elif', 'gece', ['golge'], { hours: 5 }),
    rep_('O2', 'fatma', 'fatma', 'sicak', ['golge']),
    rep_('O3', 'kemal', 'kemal', 'ogle', ['golge']),
    pool_('P1', 1, 'independent', ['O1', 'O2', 'O3']),
    rep_('O4', 'fatma', 'fatma', 'sicak', ['toz']),
    rep_('O5', 'elif', 'elif', 'gece', ['toz'], { hours: 5 }),
    rep_('O6', 'hasan', 'yayla', 'gece', ['yon'], { hours: 5 }),
    rep_('O7', 'kemal', 'kemal', 'sicak', ['yon']),
    pool_('P2', 1, 'independent', ['O4', 'O5', 'O6', 'O7']),
    rep_('O8', 'elif', 'elif', 'gece', ['akuyok'], { hours: 5 }),
    rep_('O9', 'hasan', 'yayla', 'gece', ['akueski'], { hours: 5 }),
    rep_('O10', 'selin', 'okul', 'gunduz', ['cihaz'], { when: 'sabah' }),
    pool_('P3', 1, 'independent', ['O8', 'O9', 'O10']),
    rep_('O11', 'hasan', 'yayla', 'gece', ['toz', 'golge'], { hours: 5 }),
    rep_('O12', 'elif', 'elif', 'gece', ['yon', 'akuyok'], { hours: 5 }),
    pool_('P4', 1, 'transfer', ['O11', 'O12']),
  ];
  const WANT = { sicak: 'isitici', gece: 'panel', ogle: 'ocak', gunduz: 'panel' };
  // Sistemin bir günü: kurulum + kusurlar -> ölçüler. Metin, sayı ve sahne yalnız buradan.
  function runSystem(job, sys) {
    const spot = spotOf(job, sys.spot);
    const f = share(job, spot, sys.dir) * (sys.dust ? DUST : 1);
    const window_ = WHEN[job.when] || null;
    const full = lampHours(f);
    const res = {
      dev: sys.dev, spot: sys.spot, aku: sys.aku, old: sys.old, dust: sys.dust, dir: sys.dir, share: f,
      sun: litHours(job, spot, 8, 16),
      temp: sys.dev === 'isitici' ? temperature(f) : 18,
      night: sys.dev === 'panel' && sys.aku ? (sys.old ? Math.min(full, OLD_HOURS) : full) : 0,
      day: sys.dev === 'panel' && window_ ? litHours(job, spot, window_[0], window_[1]) : 0,
      cook: sys.dev === 'ocak' ? litHours(job, spot, 10, 13) : 0,
      output: sys.dev === 'panel' || sys.dev === 'isitici' ? Math.round(100 * f) : null,
      ok: false, waste: false, err: null,
    };
    let err = null;
    if (sys.dev !== WANT[job.need]) err = 'E_CIHAZ';
    else if (job.need === 'sicak' && res.temp < LIMIT.sicak) err = sys.dust ? 'E_TOZ' : sys.dir !== 'guney' ? 'E_YON' : 'E_GOLGE';
    else if (job.need === 'gece' && !sys.aku) err = 'E_GECE';
    else if (job.need === 'gece' && res.night < job.hours) err = sys.old ? 'E_AKU_ESKI' : sys.dust ? 'E_TOZ' : sys.dir !== 'guney' ? 'E_YON' : 'E_GOLGE';
    else if (job.need === 'ogle' && res.cook < LIMIT.ogle) err = 'E_GOLGE';
    else if (job.need === 'gunduz' && res.day < LIMIT.gunduz) err = res.sun >= 3 ? 'E_SAAT' : 'E_GOLGE';
    return { ...res, ok: !err, err };
  }
  // Kusurlu kurulum.
  function broken(job, at) {
    const sys = { dev: WANT[job.need], spot: at, aku: job.need === 'gece', old: false, dust: false, dir: 'guney' };
    for (const f of job.faults) {
      if (f === 'toz') sys.dust = true;
      if (f === 'yon') sys.dir = 'kuzey';
      if (f === 'akuyok') sys.aku = false;
      if (f === 'akueski') sys.old = true;
      if (f === 'cihaz') sys.dev = job.need === 'sicak' ? 'panel' : 'isitici';
    }
    return sys;
  }
  // Takılan düzeltmeler uygulanmış kurulum.
  function repaired(job, at, fix) {
    const sys = broken(job, at), on = fix.tools;
    if (on.includes('temizle')) sys.dust = false;
    if (on.includes('cevir')) sys.dir = 'guney';
    if (on.includes('aku')) sys.aku = !sys.aku;
    if (on.includes('yenile')) sys.old = false;
    if (on.includes('degis') && fix.dev) sys.dev = fix.dev;
    if (on.includes('tasi') && fix.spot) sys.spot = fix.spot;
    return sys;
  }
  const neededTools = (job) => job.faults.map((f) => TOOLS[f]);

  // Onarım avluları: kusurlu hâli çalışmayan, gerekeni yapılınca çalışan düzenler. Gölge kusurunda tek doğru yer vardır.
  const REPAIR_LAYOUTS = {};
  {
    const SHADY = ['sabah', 'ogleden', 'duvarD', 'duvarB', 'arasi', 'tam'], SUNNY = ['acik', 'arka'], ALL = [...SUNNY, ...SHADY, 'az'];
    for (const j of REPAIR_JOBS) {
      if (j.pool) continue;
      lazy(REPAIR_LAYOUTS, j.id, () => {
      const roofId = j.yard === 'yayla' ? 'dam' : 'cati', golge = j.faults.includes('golge'), list = [];
      const ats = golge ? ['sol', 'sag'] : [roofId, 'sol', 'sag'];
      for (const at of ats) for (const sol of ALL) for (const sag of ALL) for (const roof of ['acik', 'sabah', 'ogleden', 'acik:onarim']) {
        const layout = { [roofId]: roof, sol, sag, ...(j.when ? { when: j.when } : {}) };
        const here = layout[at];
        if (golge ? !SHADY.includes(here) : !SUNNY.includes(here)) continue;
        // Arıza gölge değilse avlu sade kalır (ambar yok); gölge arızasında en çok bir ambar.
        const wallCount = [sol, sag].reduce((a, x) => a + (x === 'arasi' ? 2 : x.startsWith('duvar') ? 1 : 0), 0);
        if (wallCount > (golge ? 1 : 0)) continue;
        const q = { ...j, ...yardOf(j.yard, layout), when: j.when || null };
        if (runSystem(q, broken(q, at)).ok) continue;
        const places = golge ? q.spots.filter((x) => x.id !== at && !x.block) : [spotOf(q, at)];
        const good = places.filter((x) => runSystem(q, repaired(q, at, { tools: neededTools(j), spot: x.id, dev: WANT[j.need] })).ok);
        if (good.length !== 1) continue;
        // Kusurların her biri tek başına da gerekli olmalı: biri eksikken çalışmasın.
        if (j.faults.some((f) => runSystem(q, repaired(q, at, { tools: neededTools(j).filter((t) => t !== TOOLS[f]), spot: good[0].id, dev: WANT[j.need] })).ok)) continue;
        list.push({ ...layout, at, right: good[0].id });
      }
      return list;
      });
    }
  }

  // ---------------------------------------------------------------- 3. bölüm: az güneşli günü planla
  // Gün üç parçadır (sabah, öğle, ikindi); akşam güneş yoktur. Her parçada güneş kadar birim üretilir, fazlası aküye
  // dolar (akü dolunca boşa gider), eksiği aküden alınır. Akşam lambalar aküden yanar.
  const SLOTS = ['sabah', 'ogle', 'ikindi', 'aksam', 'yarin'];
  const SUN = { a: 4, p: 2, k: 1 }; // açık, parçalı bulutlu, kapalı
  const CARDS = { pompa: { c: 4 }, camasir: { c: 5 }, sarj: { c: 2 }, dikis: { c: 3 }, sut: { c: 3, by: 0 }, firin: { c: 6, by: 1 } };
  const day_ = (w, cards, o = {}) => ({ w, cards, b0: 2, lamp: 4, cap: 6, ...o });
  const DAYS = {
    G1: [day_('aaa', ['pompa', 'sarj', 'firin'], { b0: 4 }), day_('aaa', ['camasir', 'sarj', 'sut'], { b0: 6 }), day_('aaa', ['sarj','dikis','sut'], { b0: 2 }), day_('aaa', ['sarj','dikis','firin'], { b0: 4 })],
    G2: [day_('aka', ['pompa', 'sarj', 'sut'], { b0: 5 }), day_('aka', ['sarj', 'dikis', 'firin'], { b0: 6 }), day_('aka', ['sarj','sut','firin'], { b0: 5, lamp: 3 }), day_('aka', ['pompa','dikis','sut'], { b0: 5 })],
    G3: [day_('kaa', ['sarj', 'dikis', 'firin'], { b0: 6 }), day_('kaa', ['pompa', 'sarj', 'sut'], { b0: 6 }), day_('kaa', ['sarj','dikis','sut'], { b0: 5 }), day_('kaa', ['pompa','sarj','firin'], { b0: 6, lamp: 3 })],
    G4: [day_('aak', ['sarj', 'dikis', 'sut'], { b0: 4 }), day_('aak', ['pompa', 'sarj', 'sut'], { b0: 5 }), day_('aak', ['sarj','sut','firin'], { b0: 5, lamp: 3 }), day_('aak', ['pompa','dikis','sut'], { b0: 5 })],
    G5: [day_('pap', ['sarj', 'dikis', 'sut'], { b0: 6 }), day_('pap', ['pompa', 'sarj', 'sut'], { b0: 5 }), day_('pap', ['sarj','sut','firin'], { b0: 6, lamp: 3 }), day_('pap', ['pompa','dikis','sut'], { b0: 6 })],
    G6: [day_('kkk', ['pompa', 'sarj', 'dikis'], { b0: 6 }), day_('kkk', ['camasir', 'sarj', 'dikis'], { b0: 6 }), day_('kkk', ['sarj','dikis','sut'], { b0: 6 }), day_('kkk', ['pompa','camasir','sarj'], { b0: 6, lamp: 3 })],
    G7: [day_('kkk', ['pompa', 'sarj', 'sut'], { b0: 6 }), day_('kkk', ['camasir', 'sarj', 'sut'], { b0: 6 }), day_('kkk', ['sarj','dikis','sut'], { b0: 6 }), day_('kkk', ['pompa','dikis','sut'], { b0: 6, lamp: 3 })],
    G8: [day_('apa', ['pompa', 'sarj', 'firin'], { b0: 4 }), day_('apa', ['camasir', 'sarj', 'firin'], { b0: 5 }), day_('apa', ['sarj','dikis','firin'], { b0: 2 }), day_('apa', ['pompa','camasir','firin'], { b0: 6 })],
    G9: [day_('aap', ['pompa', 'camasir', 'sarj'], { b0: 5, lamp: 6 }), day_('aap', ['camasir', 'sarj', 'dikis'], { b0: 4, lamp: 6 }), day_('aap', ['sarj','dikis','firin'], { b0: 4, lamp: 6 }), day_('aap', ['sarj','dikis','sut'], { b0: 2, lamp: 6 })],
    G10: [day_('aka', ['sarj', 'dikis', 'sut'], { b0: 4, cap: 4 }), day_('kaa', ['pompa', 'sarj', 'sut'], { b0: 4, cap: 4 }), day_('aka', ['pompa','dikis','sut'], { b0: 4, lamp: 3, cap: 4 }), day_('aka', ['camasir','sarj','sut'], { b0: 4, lamp: 3, cap: 4 })],
  };
  const WHO_DAY = { G1: 'selin', G2: 'fatma', G3: 'kemal', G4: 'elif', G5: 'selin', G6: 'fatma', G7: 'elif', G8: 'kemal', G9: 'hasan', G10: 'cem' };
  const dj = (id, phase) => ({ id, lv: 2, kind: 'day', phase, who: WHO_DAY[id], yard: 'elif' });
  const DAY_JOBS = [
    dj('G1', 'independent'), dj('G2', 'independent'), dj('G3', 'independent'), dj('G4', 'independent'), pool_('Q1', 2, 'independent', ['G1', 'G2', 'G3', 'G4']),
    dj('G5', 'independent'), dj('G6', 'independent'), dj('G7', 'independent'), pool_('Q2', 2, 'independent', ['G5', 'G6', 'G7']),
    dj('G8', 'transfer'), dj('G9', 'transfer'), dj('G10', 'transfer'), pool_('Q3', 2, 'transfer', ['G8', 'G9', 'G10']),
  ];
  // Planı yürüt. Dönen kayıt: parça parça akü, üretim ve ilk aksayan yer.
  function flow(d, plan) {
    let b = d.b0;
    const blocks = [];
    let err = null, at = null, cards = [], by;
    const fail = (code, slot, who = []) => { if (!err) { err = code; at = slot; cards = who; by = who.length ? CARDS[who[0]].by : undefined; } };
    const tooLate = (list, i) => list.filter((c) => CARDS[c].by !== undefined && i > CARDS[c].by);
    for (let i = 0; i < 3; i++) {
      const slot = SLOTS[i], mine = d.cards.filter((c) => plan[c] === slot), use = mine.reduce((a, c) => a + CARDS[c].c, 0);
      const made = SUN[d.w[i]], bal = b + made - use;
      if (tooLate(mine, i).length) fail('E_GEC', slot, tooLate(mine, i).slice(0, 1));
      if (bal < 0) fail('E_BULUT', slot);
      const spill = Math.max(0, bal - d.cap);
      b = Math.max(0, Math.min(d.cap, bal));
      blocks.push({ slot, made, use, bat: b, spill, short: Math.max(0, -bal) });
    }
    const late = d.cards.filter((c) => plan[c] === 'aksam'), use = late.reduce((a, c) => a + CARDS[c].c, 0);
    if (tooLate(late, 3).length) fail('E_GEC', 'aksam', tooLate(late, 3).slice(0, 1));
    const left = b - use;
    if (left < 0) fail('E_AKSAM', 'aksam', late); else if (left < d.lamp) fail(late.length ? 'E_AKSAM' : 'E_LAMBA', 'aksam', late);
    blocks.push({ slot: 'aksam', made: 0, use, bat: Math.max(0, left), spill: 0, short: Math.max(0, -left) });
    const stale = d.cards.filter((c) => plan[c] === 'yarin' && CARDS[c].by !== undefined);
    if (stale.length) fail('E_BEKLEMEZ', 'yarin', stale.slice(0, 1));
    return { blocks, err, at, cards, by, lamp: err === 'E_LAMBA' || err === 'E_AKSAM' ? Math.max(0, Math.min(d.lamp, left)) : err ? 0 : d.lamp };
  }
  function allPlans(d) {
    const out = [];
    const walk = (i, plan) => {
      if (i === d.cards.length) { out.push({ ...plan }); return; }
      for (const s of SLOTS) { plan[d.cards[i]] = s; walk(i + 1, plan); }
    };
    walk(0, {});
    return out;
  }
  const waiting = (plan) => Object.values(plan).filter((x) => x === 'yarin').length;
  const planCache = new Map();
  // Geçerli planlar: aksamayan ve zorunlu olandan fazla işi yarına bırakmayan.
  function dayPlans(d) {
    const key = JSON.stringify(d);
    if (!planCache.has(key)) {
      const ok = allPlans(d).filter((p) => !flow(d, p).err), least = Math.min(...ok.map(waiting));
      planCache.set(key, { least, list: ok.filter((p) => waiting(p) === least) });
    }
    return planCache.get(key);
  }
  function simulateDay(d, plan) {
    const r = flow(d, plan);
    if (!r.err && waiting(plan) > dayPlans(d).least) { r.err = 'E_ERTELE'; r.at = 'yarin'; }
    return { ...r, ok: !r.err, waste: false };
  }

  const L1_JOBS = JOBS.slice();
  for (const j of L1_JOBS) j.lv = 0;
  JOBS.push(...REPAIR_JOBS, ...DAY_JOBS);
  const levelJobs = (lv) => JOBS.filter((j) => j.lv === lv);
  const mixSeed = (seed, n) => ((Math.imul((seed >>> 0) + 7, 2654435761) ^ Math.imul(n + 3, 1597334677)) >>> 0) >>> 9;
  function jobOf(entry) {
    let base = JOBS.find((j) => j.id === entry.id);
    if (base.pool) base = { ...JOBS.find((j) => j.id === (entry.of || base.pool[0])), id: base.id, phase: base.phase, pool: base.pool };
    if (base.kind === 'repair') {
      const spec = entry.of || entry.id, layout = REPAIR_LAYOUTS[spec][entry.v || 0], yard = yardOf(base.yard, layout);
      return { ...base, ...yard, at: layout.at, right: layout.right, layout: entry.v || 0, spec, when: layout.when || null, again: entry.again, coach: !!entry.coach };
    }
    if (base.kind === 'day') {
      const spec = entry.of || entry.id, d = DAYS[spec][entry.v || 0];
      const yard = yardOf('elif', { cati: 'acik', sol: 'acik', sag: 'arka' });
      return { ...base, ...yard, day: d, spec, layout: entry.v || 0, again: entry.again, coach: !!entry.coach };
    }
    if (base.kind === 'idea') {
      const idea = entry.idea || IDEA_IDS[0];
      const occ = idea === 'golgelik' ? [box(-2.2, 2.2, 2.4, -0.4, 2.4, { y0: 2.2, art: 'solar' })]
        : idea === 'agac' ? [{ k: 'ball', c: [0.3, 2.6, 3.0], r: 2, art: 'tree', side: -1 }] : [];
      return { ...base, idea, occ, spots: [], again: entry.again };
    }
    if (!base.need) return { ...base, occ: [], spots: [], again: entry.again };
    const layout = LAYOUTS[base.id][entry.v || 0], yard = yardOf(base.yard, layout);
    return { ...base, ...yard, layout: entry.v || 0, when: layout.when || null, again: entry.again, coach: !!entry.coach };
  }
  // Yeni avlu: önce doğru yer çekilir (yerler eşit şanslı), sonra o yerin ağaçlı mı ağaçsız mı olacağı, sonra bunu sağlayan
  // düzenlerden biri. Böylece "ağaçsız yeri seç" kestirmesi tutmaz. Aynı düzen art arda gelmez.
  const treeless = (l, id) => !TREE_PROFILES.includes(String(l[id]).split(':')[0]);
  function deal(id, seed, n, previous) {
    const list = LAYOUTS[id], salt_ = Number(id.slice(1));
    const all = list.map((l, i) => i).filter((i) => list[i].fresh && i !== previous);
    const rights = [...new Set(all.map((i) => list[i].right))].sort();
    const right = rights[mixSeed(seed, n * 7 + salt_) % rights.length];
    let pool = all.filter((i) => list[i].right === right);
    const narrow = (test) => { const some = pool.filter((i) => test(list[i])); if (some.length) pool = some; };
    // doğru yer on seferde altı kez ağaçlı; yanlış yerlerden en az biri ağaçsız
    const tree = mixSeed(seed, n * 17 + 5) % 10 < 6;
    narrow((l) => treeless(l, l.right) !== tree);
    narrow((l) => Object.keys(l).some((k) => ['cati', 'dam', 'sol', 'sag'].includes(k) && k !== l.right && treeless(l, k)));
    return pool[mixSeed(seed, n * 31 + salt_) % pool.length];
  }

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
  // Listenin başı eski düzenlerdir (kayıtlar düzenin sıra numarasını saklar); yeni dağıtım yalnız sonrakilerden (fresh) yapılır.
  const NEW_GROUND = ['arka', 'duvarD', 'duvarB', 'arasi'];
  const walls = (profile) => (profile === 'arasi' ? 2 : profile.startsWith('duvar') ? 1 : 0);
  for (const id of Object.keys(ROOFS)) lazy(LAYOUTS, id, () => {
    const base = JOBS.find((j) => j.id === id), roofId = base.yard === 'yayla' ? 'dam' : 'cati', list = [];
    for (const fresh of [false, true]) {
      const grounds = fresh ? [...GROUND, ...NEW_GROUND] : GROUND;
      for (const roof of ROOFS[id]) for (const sol of grounds) for (const sag of grounds) for (const when of id === 'T5' ? ['sabah', 'ikindi'] : [null]) {
        if (fresh && ![sol, sag].some((x) => NEW_GROUND.includes(x))) continue;
        const layout = { [roofId]: roof, sol, sag, ...(when ? { when } : {}) };
        if ([roof, sol, sag].filter((x) => /:(yol|onarim)/.test(x)).length > 1) continue;
        if ([sol, sag].filter((x) => x === 'tam' || x === 'arasi').length > 1) continue;
        if (fresh && walls(sol) + walls(sag) > 2) continue;
        const q = { ...base, ...yardOf(base.yard, layout), when };
        const sols = solutions(q);
        if (sols.length === 1) list.push(Object.assign(layout, { right: sols[0].spot, dir: sols[0].dir }, fresh ? { fresh: true } : {}));
      }
    }
    return list;
  });

  const CODES = ['E_PANEL_SU', 'E_SU_PANEL', 'E_CIHAZ', 'E_GOLGE', 'E_SAAT', 'E_GECE', 'E_ULASIM', 'E_YOL', 'E_ONARIM', 'E_BOSA', 'E_YON', 'E_FIKIR', 'E_GEREKCE', 'E_TANI', 'E_TOZ', 'E_AKU_ESKI', 'E_BULUT', 'E_GEC', 'E_AKSAM', 'E_LAMBA', 'E_BEKLEMEZ', 'E_ERTELE'];
  const LEVEL_CODES = { [L2]: ['E_TANI', 'E_TOZ', 'E_AKU_ESKI'], [L3]: ['E_BULUT', 'E_GEC', 'E_AKSAM', 'E_LAMBA', 'E_BEKLEMEZ', 'E_ERTELE'] };
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, c === 'E_TANI' || c === 'E_TOZ' || c === 'E_AKU_ESKI' ? L2 : LEVEL_CODES[L3].includes(c) ? L3 : LID]));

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
  const salt = (s) => (s.lv || 0) * 512 + Number(entry(s).id.slice(1)) * 8 + entry(s).again;
  const tray = (s) => shuffle(DEVICES, s.seed, salt(s));
  const whys = (s) => shuffle(WHY[entry(s).id] || [], s.seed, salt(s) + 90);
  const stamps = (s, part) => shuffle(IDEAS[job(s).idea][part], s.seed, salt(s) + (part === 'why' ? 40 : 60));
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LEVELS[s.lv || 0].id, ...payload } });
  // Yeni bir onarım ya da gün: aynı işin öncekinden farklı düzeni.
  function variant(s, spec, count) {
    const prev = s.last_v[spec];
    let v = mixSeed(s.seed, s.dealt++ * 11 + Number(spec.slice(1))) % count;
    // Günlerde sırayla dön: bütün sayı düzenleri görülmeden aynı bulmaca gelmez.
    if (DAYS[spec] && prev !== undefined) v = (prev + 1) % count;
    else if (count > 1 && v === prev) v = (v + 1) % count;
    s.last_v[spec] = v;
    return v;
  }
  function begin(s) {
    const e = entry(s), base = JOBS.find((j) => j.id === e.id);
    if (base.pool && !e.of) e.of = base.pool[mixSeed(s.seed, s.dealt * 5 + Number(e.id.slice(1)) + e.again) % base.pool.length];
    const real = base.pool ? JOBS.find((j) => j.id === e.of) : base;
    if (real.kind === 'repair' && e.v === undefined) e.v = variant(s, real.id, REPAIR_LAYOUTS[real.id].length);
    else if (real.kind === 'day' && e.v === undefined) e.v = variant(s, real.id, DAYS[real.id].length);
    else if (!real.kind && real.need && e.v === undefined) {
      e.v = deal(e.id, s.seed, s.dealt++, s.last_v[e.id]);
      s.last_v[e.id] = e.v;
    }
    if (real.kind === 'idea' && !e.idea) {
      // Fikirler sırayla gelir; altısı bitmeden hiçbiri yinelenmez, ikinci fikir işi ilk fikri hiç getirmez.
      const order = shuffle(IDEA_IDS, s.seed, 7);
      let idea = order[s.ideas++ % order.length];
      if (e.id === 'T8' && idea === order[0]) idea = order[s.ideas++ % order.length];
      e.idea = idea;
    }
    const q = job(s);
    s.step = q.kind === 'watch' ? 'watch' : q.kind === 'idea' ? 'verdict' : q.kind === 'repair' ? 'look' : q.kind === 'day' ? 'plan' : 'build';
    s.build = { dev: null, spot: null, aku: false, dir: 'guney' };
    s.fix = { tools: [], spot: null, dev: null, found: [] };
    s.plan = {}; s.pick = null;
    s.res = null; s.tries = 0; s.hint = e.coach ? 1 : 0; s.dirty = true; s.miss = false; s.last = null;
  }
  const firstStep = (s) => { const q = job(s); return q.kind === 'watch' ? 'watch' : q.kind === 'idea' ? 'verdict' : q.kind === 'repair' ? 'look' : q.kind === 'day' ? 'plan' : 'build'; };
  const levelOf = (s) => LEVELS[s.lv || 0];
  // Bir bölümü (yeniden) aç: sıraya o bölümün işleri gelir.
  function startLevel(s, lv) {
    s.lv = lv; s.top = Math.max(s.top || 0, lv);
    s.queue = levelJobs(lv).map((j) => ({ id: j.id, again: 0 })); s.ti = 0; s.done = false; s.fails = {}; s.sat = 0;
    s.records = s.records.filter((r) => (r.lv || 0) !== lv);
    begin(s);
    s.step = 'intro';
    event(s, 'level_started', { phase: LEVELS[lv].phase });
  }
  function init(seed) {
    const s = { v: 3, seed: seed || 1, lv: 0, top: 0, queue: [], ti: 0, records: [], events: [], done: false, dealt: 0, ideas: 0, last_v: {}, fails: {}, sat: 0 };
    startLevel(s, 0);
    return s;
  }
  // İpucu: birlikte yapılan işlerde her zaman; tek başına işlerde iki başarısız denemeden sonra.
  const hintable = (s) => { const q = job(s); return !s.hint && s.step === 'build' && (q.phase === 'guided' || s.tries >= 2); };
  const ready = (s) => {
    const q = job(s);
    if (q.kind === 'repair') return s.dirty && (s.fix.tools.length > 0) && (!s.fix.tools.includes('tasi') || !!s.fix.spot) && (!s.fix.tools.includes('degis') || !!s.fix.dev);
    if (q.kind === 'day') return s.dirty && q.day.cards.every((c) => s.plan[c]);
    return !!(s.build.dev && s.build.spot && s.dirty);
  };
  const clean = (s) => !s.miss && !s.hint;
  // Yardımsız ve yanlışsız çözülmeyen iş yeniden gelir; atlama yok.
  const willRepeat = (s) => job(s).kind !== 'watch' && !clean(s);
  const mastered = (s) => levelJobs(s.lv || 0).filter((j) => s.records.some((r) => r.id === j.id && r.clean)).map((j) => j.id);

  function actions(s) {
    if (s.done) return [];
    const q = job(s);
    const ids = [];
    if (s.step === 'intro') ids.push('start');
    else if (s.step === 'watch') ids.push('run');
    else if (s.step === 'watched' || s.step === 'said' || s.step === 'rest' || s.step === 'levelend') ids.push('next');
    else if (s.step === 'look') ids.push(s.res ? 'next' : 'run');
    else if (s.step === 'diagnose') ids.push(...shuffle(FAULTS, s.seed, salt(s) + 70).map((f) => 'cause-' + f));
    else if (s.step === 'plan') {
      q.day.cards.forEach((c) => ids.push('card-' + c));
      if (s.pick) SLOTS.forEach((x) => ids.push('slot-' + x));
      if (hintable(s)) ids.push('hint');
      if (ready(s)) ids.push('run');
    }
    else if (s.step === 'verdict') ids.push(...VERDICTS.map((v) => 'idea-' + v));
    else if (s.step === 'reason') ids.push(...stamps(s, 'why').map((w) => 'why-' + w));
    else if (s.step === 'more') ids.push(...stamps(s, 'more').map((w) => 'why-' + w));
    else if (s.step === 'build' && q.kind === 'repair') {
      Object.values(TOOLS).forEach((t) => ids.push('tool-' + t));
      if (s.fix.tools.includes('tasi')) q.spots.filter((p) => p.id !== q.at).forEach((p) => ids.push('spot-' + p.id));
      if (s.fix.tools.includes('degis')) DEVICES.filter((d) => d !== broken(q, q.at).dev).forEach((d) => ids.push('dev-' + d));
      if (hintable(s)) ids.push('hint');
      if (ready(s)) ids.push('run');
    } else if (s.step === 'build') {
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
    const q = job(s), e = entry(s), ok = q.kind === 'watch' || clean(s), lv = s.lv || 0;
    s.records.push({ id: e.id, lv, again: e.again, phase: q.phase, clean: ok, coach: !!e.coach });
    if (willRepeat(s)) {
      s.fails[e.id] = e.coach ? 0 : (s.fails[e.id] || 0) + 1;
      const next = { id: e.id, again: e.again + 1 };
      if (e.of) next.of = e.of; // pekiştirmede aynı tür iş, yeni düzen
      s.queue.splice(s.ti + 1, 0, s.fails[e.id] >= 2 ? { ...next, coach: true } : next);
    }
    s.sat += 1;
    if (s.ti + 1 < s.queue.length) {
      s.ti += 1; begin(s);
      if (s.sat >= SITTING) { s.sat = 0; s.step = 'rest'; }
      return;
    }
    const mine = s.records.filter((r) => (r.lv || 0) === lv);
    const solo = mine.filter((r) => r.clean && r.id !== 'T1').length;
    event(s, 'level_completed', { phase: LEVELS[lv].phase, tasksTotal: mine.length, tasksCorrect: mine.length, tasksIndependentCorrect: Math.min(solo, mine.length) });
    if (lv + 1 < LEVELS.length) { s.step = 'levelend'; s.sat = 0; return; }
    s.step = 'done'; s.done = true;
  }
  // Yerden kaynaklanan yanlışlar: aynı avluda sıradaki yeri denemek yok, avlu yeniden dağıtılır.
  const PLACE = ['E_GOLGE', 'E_SAAT', 'E_YOL', 'E_ONARIM', 'E_ULASIM', 'E_YON'];
  const redeal = (s) => s.step === 'result' && !s.res.ok && !job(s).kind && PLACE.includes(s.res.err);
  const taskId = (s) => `${entry(s).of || entry(s).id}${entry(s).again ? '-r' + entry(s).again : ''}`;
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
    if (s.step === 'levelend') { if (id === 'next') startLevel(s, (s.lv || 0) + 1); return; }
    const q = job(s);
    if (id === 'start') { s.step = firstStep(s); return; }
    if (head === 'cause') {
      const open = q.faults.filter((f) => !s.fix.found.includes(f)), ok = open.includes(arg);
      event(s, 'attempt', { taskId: taskId(s), stepId: 'cause', correct: ok, errorCode: ok ? null : 'E_TANI', hintLevel: s.hint, response: arg });
      s.last = arg;
      if (!ok) { s.miss = true; return; }
      s.fix.found.push(arg); s.last = null;
      if (s.fix.found.length === q.faults.length) { s.step = 'build'; s.res = null; }
      return;
    }
    if (head === 'tool') {
      const on = s.fix.tools;
      if (on.includes(arg)) on.splice(on.indexOf(arg), 1); else on.push(arg);
      if (arg === 'tasi' && !on.includes(arg)) s.fix.spot = null;
      if (arg === 'degis' && !on.includes(arg)) s.fix.dev = null;
      s.dirty = true; return;
    }
    if (q.kind === 'repair' && head === 'spot') { s.fix.spot = arg; s.dirty = true; return; }
    if (q.kind === 'repair' && head === 'dev') { s.fix.dev = arg; s.dirty = true; return; }
    if (head === 'card') { s.pick = arg; return; }
    if (head === 'slot') {
      if (!s.pick) return;
      s.plan[s.pick] = arg; s.dirty = true;
      s.pick = q.day.cards.find((c) => !s.plan[c]) || null;
      return;
    }
    if (head === 'idea') { choose(s, 'verdict', IDEAS[q.idea].verdict, arg, 'E_FIKIR', 'reason'); return; }
    // Cihaz değişince akü sökülür: eski seçim yeni düzeneğe taşınmaz.
    if (head === 'dev') { if (s.build.dev !== arg) s.build.aku = false; s.build.dev = arg; s.dirty = true; return; }
    if (head === 'spot') { s.build.spot = arg; s.dirty = true; return; }
    if (id === 'aku') { s.build.aku = !s.build.aku; s.dirty = true; return; }
    if (id === 'turn') { s.build.dir = DIRS[(DIRS.indexOf(s.build.dir) + 1) % DIRS.length]; s.dirty = true; return; }
    if (id === 'hint') { s.hint = 1; event(s, 'hint_used', { taskId: taskId(s), hintLevel: 1 }); return; }
    if (id === 'run') {
      if (q.kind === 'watch') { s.step = 'watched'; event(s, 'tutorial_completed', {}); return; }
      if (s.step === 'look') { s.res = runSystem(q, broken(q, q.at)); return; } // bozuk hâli izle
      let response;
      if (q.kind === 'repair') {
        const r = runSystem(q, repaired(q, q.at, s.fix));
        r.waste = r.ok && s.fix.tools.some((t) => !neededTools(q).includes(t)); // gerekmeyen parça değişti
        s.res = r; response = `${s.fix.tools.slice().sort().join('+')}:${r.spot}:${r.dev}`;
      } else if (q.kind === 'day') {
        s.res = simulateDay(q.day, s.plan); response = q.day.cards.map((c) => `${c}@${s.plan[c]}`).join(',');
      } else { s.res = simulate(q, s.build); response = answer(s.build); }
      s.tries += 1; s.dirty = false; s.step = 'result';
      const good = s.res.ok && !s.res.waste;
      if (!good) s.miss = true;
      event(s, 'attempt', { taskId: taskId(s), stepId: 'run', correct: good, errorCode: s.res.err || (s.res.waste ? 'E_BOSA' : null), hintLevel: s.hint, response });
      return;
    }
    if (id === 'fix') {
      if (redeal(s)) { finishJob(s); return; }
      s.last = s.res.err || 'E_BOSA';
      if (q.kind === 'repair') {
        // fazladan takılanlar sökülür
        if (s.res.ok) { s.fix.tools = s.fix.tools.filter((t) => neededTools(q).includes(t)); s.dirty = true; }
      } else if (q.kind !== 'day' && s.res.ok) { s.build.aku = false; s.dirty = true; } // "Aküsüz kur": akü gerçekten sökülür
      s.res = null; s.step = q.kind === 'day' ? 'plan' : 'build'; return;
    }
    if (id === 'ask') { s.step = 'why'; s.last = null; return; }
    if (head === 'why') {
      if (s.step === 'why') choose(s, 'why', WHY[entry(s).id][0], arg, 'E_GEREKCE', 'said');
      else choose(s, s.step, IDEAS[q.idea][s.step === 'reason' ? 'why' : 'more'][0], arg, 'E_GEREKCE', s.step === 'reason' ? 'more' : 'said');
      return;
    }
    if (id === 'next') {
      if (s.step === 'rest') { s.step = firstStep(s); return; }
      if (s.step === 'look') { s.step = 'diagnose'; s.last = null; return; }
      finishJob(s);
    }
  }

  // Doğrulama için: doğru yolun sıradaki eylemi.
  function goodList(s) {
    if (s.done) return [];
    const q = job(s);
    if (s.step === 'intro') return ['start'];
    if (s.step === 'levelend') return ['next'];
    if (s.step === 'look') return [s.res ? 'next' : 'run'];
    if (s.step === 'diagnose') return ['cause-' + q.faults.find((f) => !s.fix.found.includes(f))];
    if (s.step === 'plan') {
      const best = dayPlans(q.day).list[0];
      if (s.pick && s.plan[s.pick] !== best[s.pick]) return ['slot-' + best[s.pick]];
      const off = q.day.cards.find((c) => s.plan[c] !== best[c]);
      if (off) return ['card-' + off];
      return s.dirty ? ['run'] : ['card-' + q.day.cards[0]];
    }
    if (s.step === 'watch') return ['run'];
    if (s.step === 'watched' || s.step === 'said' || s.step === 'rest') return ['next'];
    if (s.step === 'verdict') return ['idea-' + IDEAS[q.idea].verdict];
    if (s.step === 'reason') return ['why-' + IDEAS[q.idea].why[0]];
    if (s.step === 'more') return ['why-' + IDEAS[q.idea].more[0]];
    if (s.step === 'result') return [s.res.ok && !s.res.waste ? (q.why ? 'ask' : 'next') : 'fix'];
    if (s.step === 'why') return ['why-' + WHY[entry(s).id][0]];
    if (q.kind === 'repair') {
      const need = neededTools(q), on = s.fix.tools;
      const extra = on.find((t) => !need.includes(t)); if (extra) return ['tool-' + extra];
      const miss = need.find((t) => !on.includes(t)); if (miss) return ['tool-' + miss];
      if (need.includes('tasi') && s.fix.spot !== q.right) return ['spot-' + q.right];
      if (need.includes('degis') && s.fix.dev !== WANT[q.need]) return ['dev-' + WANT[q.need]];
      return s.dirty ? ['run'] : ['tool-' + need[0]];
    }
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
    while (!s.done && route.length < 1600) {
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
    if (!['intro', 'watch', 'watched', 'verdict', 'reason', 'more', 'build', 'result', 'why', 'said', 'rest', 'look', 'diagnose', 'plan', 'levelend', 'done'].includes(s.step)) return false;
    if (s.lv !== undefined && !LEVELS[s.lv]) return false;
    return !!s.build && typeof s.build === 'object' && (s.step !== 'result' || !!s.res);
  }

  // Eski (tek bölümlük) kayıt: açılır; bitirmiş olan yeni bölümden devam eder, yarıda olan kaldığı yerden.
  function upgrade(snap) {
    const s = JSON.parse(JSON.stringify(snap));
    if (s.lv === undefined) {
      s.lv = 0; s.top = 0; s.records = s.records.map((r) => ({ ...r, lv: 0 }));
      s.fix = { tools: [], spot: null, dev: null, found: [] }; s.plan = {}; s.pick = null;
      if (s.done) { s.done = false; s.step = 'levelend'; s.sat = 0; }
    }
    return s;
  }
  // Değerlendirmeden gelen "şu bölüme dön": yalnız daha önce ulaşılmış bölüm açılır (atlama yok).
  function goLevel(state, levelId) {
    const lv = LEVELS.findIndex((l) => l.id === levelId);
    if (lv < 0 || lv === (state.lv || 0) || lv > (state.top || 0)) return null;
    const s = JSON.parse(JSON.stringify(state)); s.events = []; startLevel(s, lv);
    return s;
  }

  window.GAME_RULES = {
    upgrade, goLevel, levelJobs, FAULTS, TOOLS, REPAIR_LAYOUTS, DAYS, CARDS, SLOTS, SUN, runSystem, broken, repaired, neededTools, simulateDay, flow, dayPlans, allPlans,
    LEVELS, ERROR_TO_LEVEL, CODES, JOBS, LAYOUTS, PLACE, SITTING, redeal, mastered, deal, roofFace, roofMap, WHEN, WHY, IDEAS, VERDICTS, GRID, DEVICES, DIRS, COST, LIMIT, TILT, shadeMap, yardOf, stamps, willRepeat,
    sunDir, lit, power, share, litHours, temperature, lampHours, mirror, jobOf, simulate, combos, solutions,
    job, entry, tray, whys, hintable, ready, validSave, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: (s) => LEVELS[s?.lv || 0].id, step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : ((s.lv || 0) + (s.step === 'levelend' ? 1 : mastered(s).length / levelJobs(s.lv || 0).length)) / LEVELS.length),
    tags(s, a) {
      const tag = (k, ok) => [`${k}:${ok ? 'follow' : 'violate'}`];
      if (a.id === 'run' && s.step === 'build' && !job(s).kind) { const r = simulate(job(s), s.build); return tag('K1', r.ok && !r.waste); }
      if (a.id === 'run' && s.step === 'build') { const q = job(s), r = runSystem(q, repaired(q, q.at, s.fix)); return tag('K1', r.ok && s.fix.tools.every((t) => neededTools(q).includes(t))); }
      if (a.id === 'run' && s.step === 'plan') return tag('K1', simulateDay(job(s).day, s.plan).ok);
      if (a.id.startsWith('cause-')) return tag('K3', job(s).faults.includes(a.id.slice(6)));
      if (a.id.startsWith('idea-')) return tag('K2', a.id.slice(5) === IDEAS[job(s).idea].verdict);
      if (a.id.startsWith('why-')) { const q = job(s), list = s.step === 'why' ? WHY[q.id] : IDEAS[q.idea][s.step === 'reason' ? 'why' : 'more']; return tag('K3', a.id.slice(4) === list[0]); }
      return [];
    },
  };
})();
