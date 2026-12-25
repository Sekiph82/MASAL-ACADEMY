// Raf labirenti: saf hareket ve kovalama motoru (DOM ve Phaser yok; yalnız window.KE_MAZE).
// Kaynak: phaserjs/examples "Pacman" örneği (Pacman.js, Ghost.js, Game.js, Maze.js, directions.js), kod: Phaser Studio Inc., MIT.
// Alınan: karo merkezinde dönüş, dönüşü önceden saklama, anında geri dönüş, 4 birimlik alt adım.
// Değişen: harita, sözcükte durma ve ağızda tutma, dokunarak lekeden sakınarak gitme, durunca zamanın durması, yakalanınca kayıp olmaması,
// (fenerde sözcükleri lekeler değil dört kanatlı dost taşır: leke her yerde düşmandır), dört lekenin kendi huyu (damlatan, pusu kuran, iz süren, sözcük bekçisi), yıldızlarla dolan lamba, açılan gizli raf.
(() => {
  'use strict';
  const T = 16, W = 21, H = 11;
  const VEC = { up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, down: { x: 0, y: 1 }, right: { x: 1, y: 0 } };
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  const PRIORITY = ['up', 'left', 'down', 'right'];
  // Kendi haritalarımız. w = sözcük yeri, @ = okuma masası, h = hokkanın önü, # = raf.
  const MAPS = [
    ['#####################',
     '#.........w.....w...#',
     '#.#########.#######.#',
     '#.###.....w...w.....#',
     '#.###.#####.###.###.#',
     '#..........h......w.#',
     '#.#######.###.###.###',
     '#...w.....###.w.....#',
     '#.###.#######.#####.#',
     '#@..w...w.....w.....#',
     '#####################'],
    ['#####################',
     '#.............w.....#',
     '#.#############.###.#',
     '#.w.........###.w..h#',
     '#.###.#.###.###.###.#',
     '#.....w.###.w.....w.#',
     '###.#############.###',
     '#...w.......w.......#',
     '#.###.###.#####.###.#',
     '#@....w.........w...#',
     '#####################'],
    ['#####################',
     '#.......w....hw...w.#',
     '#.#########.###.###.#',
     '#.###...w...w.....w.#',
     '#.###.###.#.#.#####.#',
     '#...w.###.w...w.....#',
     '#.###.#####.###.#####',
     '#.###...............#',
     '#.###.###.#########.#',
     '#@....w.......w.....#',
     '#####################'],
    [
      '#####################',
      '#...w....w......w...#',
      '#.###.#######.###.#.#',
      '#.#.w....w........w.#',
      '#.#.#.#####.#####.#.#',
      '#...#...#h.w......w.#',
      '###.#.#.#.#####.#.#.#',
      '#...#.#.....w...#.#.#',
      '#.###.#.#.#.#.#.#.#.#',
      '#@....#..w.....w....#',
      '#####################',],
    [
      '#####################',
      '#......w....w.......#',
      '#.#.###.###.###.#.#.#',
      '#.w.........#....w..#',
      '#.###.#.#####.###.#.#',
      '#.w...#....h...w....#',
      '###.#####.#.#.#.###.#',
      '#....w....#.w.#.....#',
      '#.#.#.#.#.#####.#.#.#',
      '#@....#.w.....w.#.w.#',
      '#####################',],
    [
      '#####################',
      '#..w...w..........w.#',
      '#.###.#######.###.#.#',
      '#.#......w....w.#.w.#',
      '#.#.###.###.#.#.#.#.#',
      '#....w...h.w....#.w.#',
      '#.#.#.#.#####.###.#.#',
      '#.....#.....w...w...#',
      '#.###########.#.###.#',
      '#@...............w..#',
      '#####################',],
  ].map((rows) => {
    const slots = []; let desk, ink;
    rows.forEach((l, y) => [...l].forEach((c, x) => { if (c === 'w') slots.push({ x, y }); if (c === '@') desk = { x, y }; if (c === 'h') ink = { x, y }; }));
    return { rows, slots, desk, ink };
  });
  // Dört leke, dört mürekkep huyu: Damla damlatır (birikinti yavaşlatır), Leke pusu kurup düz koridorda sıçrar,
  // Kıvrık ayak izini sürer, Pıtır sözcükten sözcüğe dolaşıp nöbet tutar.
  const BLOTS = [{ name: 'damla', wait: 2000 }, { name: 'leke', wait: 7000 }, { name: 'kivrik', wait: 8000 }, { name: 'pitir', wait: 12000 }];
  const FRIENDS = ['sayfa', 'isilti', 'turna', 'tuy']; // sözcük taşıyan dostlar: kanatlı kitap, ateş böceği, kâğıt turna, tüy kuşu
  const LAMP = 24; // bu kadar yıldız lambayı doldurur
  const HERO = 1.4; // kitap kurdu lekelerden hızlıdır: yol kısa sürer, kovalama yormaz
  const mid = (t) => t * T + T / 2, tile = (v) => Math.floor(v / T), k = (x, y) => x + ',' + y;

  function create({ map = 0, words = [], blots = 4, tempo = 1, seed = 1 }) {
    const M = { ...MAPS[map], rows: MAPS[map].rows.slice() }; let rs = seed >>> 0;
    const rnd = () => { rs = (rs + 0x6d2b79f5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const events = [], emit = (type, data) => events.push({ type, ...data });
    const walk = (x, y) => y >= 0 && y < H && x >= 0 && x < W && M.rows[y][x] !== '#';
    const sim = { T, W, H, map: M, tempo, words: [], crumbs: new Set(), eaten: 0, lens: null, flip: false, labels: [], facing: null, moving: false, stun: 0, stunMax: 1, scatter: 0, flyers: [], boost: 0, grace: 0, elapsed: 0, caught: 0, tries: 0, awake: blots, route: null, puddles: [], trail: [], opened: null, lamps: 0, charge: 0 };
    const hero = sim.hero = { x: mid(M.desk.x), y: mid(M.desk.y), dir: 'right', next: 'right' };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (walk(x, y) && !'w@'.includes(M.rows[y][x])) sim.crumbs.add(k(x, y));
    sim.total = sim.crumbs.size;
    const wordAt = (x, y) => (sim.flip ? undefined : sim.words.find((w) => w.on && !w.aside && w.x === x && w.y === y));
    // Kitap kurdunun üstüne ya da burnunun dibine sözcük düşmez: öyle bir yer boş bir yerle değişir.
    const setWords = (list) => {
      const p = { x: tile(hero.x), y: tile(hero.y) }, far = (s) => Math.abs(s.x - p.x) + Math.abs(s.y - p.y) * 2, taken = new Set(list.map((w) => w.slot));
      sim.words = list.map((w) => {
        let slot = w.slot; if (far(M.slots[slot]) < (w.fixed ? 1 : 3)) { const free = M.slots.map((_, i) => i).filter((i) => !taken.has(i) && far(M.slots[i]) >= 3).sort((a, b) => far(M.slots[a]) - far(M.slots[b])); if (free.length) { slot = free[0]; taken.add(slot); } }
        return { ...w, slot, ...M.slots[slot], on: true };
      });
    };
    setWords(words);

    const ghosts = sim.ghosts = BLOTS.map((b, i) => ({ ...b, i }));
    // Aynı sözcükte iki kez yakalanan için lekeler masadan uzak köşede ve geç uyanır; dördüncüde sözcük bitene kadar uyurlar.
    const FAR = [{ x: 19, y: 1 }, { x: 19, y: 9 }, { x: 9, y: 1 }, { x: 13, y: 1 }];
    function home(g) {
      const at = sim.tries >= 2 ? FAR[g.i] : M.ink;
      Object.assign(g, { x: mid(at.x), y: mid(at.y), state: 'house', dir: 'left', last: '', since: sim.elapsed, hold: sim.tries >= 4 ? Infinity : sim.tries >= 2 ? 5000 : 0, pass: 0, dash: false, rest: 0, goal: null });
    }
    ghosts.forEach(home);

    // Dokunulan yere en kısa yol; duran sözcüklerin ve (verilirse) tehlikeli karoların üstünden geçmez.
    function path(from, to, through, bad) {
      if (from.x === to.x && from.y === to.y) return null;
      const prev = { [k(from.x, from.y)]: 1 }, q = [from];
      for (let i = 0; i < q.length; i++) for (const d of PRIORITY) {
        const n = { x: q[i].x + VEC[d].x, y: q[i].y + VEC[d].y, d, p: q[i] }, key = k(n.x, n.y), hit = n.x === to.x && n.y === to.y;
        if (prev[key] || !walk(n.x, n.y) || (!through && !hit && wordAt(n.x, n.y)) || (bad && bad.has(key))) continue;
        if (hit) { let c = n; while (c.p !== from) c = c.p; return c.d; }
        prev[key] = 1; q.push(n);
      }
      return undefined;
    }
    const heroTile = () => ({ x: tile(hero.x), y: tile(hero.y) });
    const awakeBlots = () => (sim.stun > 0 ? [] : ghosts.filter((g) => g.state === 'out'));
    // Yol iki kez açılmadıysa lekeler mürekkep dökemez ve yolu kesemez: varamama kalmaz.
    const calm = () => sim.scatter > 0 && sim.trip?.more >= 2;
    function danger(r) {
      const bad = new Set(); if (calm()) return bad;
      for (const g of awakeBlots()) { const x = tile(g.x), y = tile(g.y); for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (Math.abs(dx) + Math.abs(dy) <= r) bad.add(k(x + dx, y + dy)); }
      return bad;
    }
    // Dokunarak gidişin sıradaki adımı. Güvenli yol yoksa lekelerden en uzak yakın köşe seçilir (hide); Kıtır orada bekler, yol açılınca gider.
    function plan(from, to) {
      for (const r of sim.scatter > 0 ? [1] : [2, 1]) { const d = path(from, to, false, danger(r)); if (d) return { d, to }; }
      if (path(from, to) === undefined) return null;
      const bad = danger(1), far = (c) => Math.min(99, ...awakeBlots().map((g) => Math.abs(c.x - tile(g.x)) + Math.abs(c.y - tile(g.y))));
      const q = [{ ...from, n: 0 }], seen = new Set([k(from.x, from.y)]); let best = null;
      for (let i = 0; i < q.length; i++) for (const d of PRIORITY) {
        const c = { x: q[i].x + VEC[d].x, y: q[i].y + VEC[d].y, n: q[i].n + 1, first: q[i].first || d }, key = k(c.x, c.y);
        if (c.n > 6 || seen.has(key) || !walk(c.x, c.y) || wordAt(c.x, c.y) || (bad.has(key) && q[i].n > 0)) continue;
        seen.add(key); q.push(c); c.score = far(c) * 10 - c.n; if (!best || c.score > best.score) best = c;
      }
      return best ? { d: best.first, to: { x: best.x, y: best.y }, hide: true } : { to: from, hide: true, stay: true };
    }
    function travel(to, chasing) {
      if (!walk(to.x, to.y)) return false;
      if (sim.facing?.kind === 'word' && sim.facing.x === to.x && sim.facing.y === to.y) return bite();
      const aside = sim.words.find((w) => w.x === to.x && w.y === to.y); if (aside) aside.aside = false;
      const here = heroTile(), pl = plan(here, to); if (!pl) return false;
      const same = chasing || (sim.want && sim.want.x === to.x && sim.want.y === to.y), waited = same && sim.waiting ? sim.waiting.ms : 0; // yeniden dokunmak bekleyişi sıfırlamaz
      if (!same || !sim.trip) sim.trip = { hid: 0, all: 0 };
      letPass(); sim.facing = null; sim.want = to; sim.waiting = null; if (pl.hide) emit('hide', {});
      if (pl.stay) { hide(); sim.waiting.ms = waited; return true; }
      sim.route = pl.to; sim.hiding = !!pl.hide; hero.next = pl.d; sim.moving = true;
      const d = pl.d;
      if (d !== hero.dir && d !== OPP[hero.dir] && Math.hypot(hero.x - mid(here.x), hero.y - mid(here.y)) > .5) { // merkez geçildiyse geri dönüp sap
        const dx = mid(here.x) - hero.x, dy = mid(here.y) - hero.y; if (dx * VEC[hero.dir].x + dy * VEC[hero.dir].y < 0) hero.dir = OPP[hero.dir];
      }
      return true;
    }
    const letPass = () => { if (sim.facing?.kind === 'fly') sim.flyers[sim.facing.i].pass = sim.elapsed + 1500; };
    function bite() { const f = sim.facing; if (!f) return false; sim.route = null; emit('bite', { kind: f.kind, i: f.i }); return true; }
    // Bedava ve hükümsüz: sözcük kenara itilir, Kıtır yanından geçebilir; uzaklaşınca yerine döner.
    function shove() { const f = sim.facing; if (!f) return false; if (f.kind === 'word') { const w = sim.words.find((x) => x.i === f.i); if (w) w.aside = true; } else letPass(); sim.facing = null; sim.prey = null; halt(); return true; }
    function press(d) {
      const f = sim.facing; sim.route = null;
      if (f && d === f.dir) return bite();
      const here = heroTile(), c = { x: mid(here.x), y: mid(here.y) }, off = Math.hypot(hero.x - c.x, hero.y - c.y) > .5;
      if (!sim.moving && !off && !walk(here.x + VEC[d].x, here.y + VEC[d].y)) return false; // duvara dönülmez, zaman akmaz
      letPass(); sim.facing = null; hero.next = d; sim.moving = true; return true;
    }
    const halt = () => { sim.moving = false; sim.route = null; sim.waiting = null; };
    // Güvenli köşede bekleyiş: zaman akar (lekeler yürür), bekleyen Kıtır yakalanmaz.
    const hide = () => { halt(); sim.hiding = false; sim.waiting = { ms: 0 }; };
    const face = (f) => { sim.facing = f; halt(); emit('face', f); };

    function moveHero(dt, speed) {
      if (hero.next === OPP[hero.dir]) hero.dir = hero.next;
      let left = speed * dt;
      while (left > 0 && sim.moving) {
        const step = Math.min(left, 4); left -= step;
        const v = VEC[hero.dir], px = hero.x, py = hero.y, nx = px + v.x * step, ny = py + v.y * step, tx = tile(px), ty = tile(py), cx = mid(tx), cy = mid(ty);
        const crossX = v.x !== 0 && ((px <= cx && nx >= cx) || (px >= cx && nx <= cx)), crossY = v.y !== 0 && ((py <= cy && ny >= cy) || (py >= cy && ny <= cy));
        if (crossX || crossY || (Math.abs(px - cx) < 0.5 && Math.abs(py - cy) < 0.5)) {
          const rest = Math.max(0, step - Math.abs(cx - px) - Math.abs(cy - py));
          if (sim.route) {
            if (sim.route.x === tx && sim.route.y === ty) { hero.x = cx; hero.y = cy; return sim.hiding ? hide() : halt(); }
            const pl = plan({ x: tx, y: ty }, sim.route); if (!pl) { hero.x = cx; hero.y = cy; return halt(); }
            if (pl.hide && !sim.hiding) { emit('hide', {}); if (pl.stay) { hero.x = cx; hero.y = cy; return hide(); } sim.hiding = true; sim.route = pl.to; }
            hero.next = pl.d;
          }
          if (hero.next !== hero.dir) {
            const n = VEC[hero.next];
            if (walk(tx + n.x, ty + n.y)) {
              hero.dir = hero.next; const w = wordAt(tx + n.x, ty + n.y);
              if (w) { hero.x = cx; hero.y = cy; return meet(w); }
              hero.x = cx + n.x * rest; hero.y = cy + n.y * rest; continue;
            }
          }
          const w = wordAt(tx + v.x, ty + v.y);
          if (w) { hero.x = cx; hero.y = cy; return meet(w); }
          if (!walk(tx + v.x, ty + v.y)) { hero.x = cx; hero.y = cy; hero.next = hero.dir; return halt(); }
        }
        hero.x = nx; hero.y = ny;
      }
    }
    // Dost treni: katılan dostlar Kıtır'ın ayak izinde sırayla gelir.
    function follow() {
      sim.flyers.filter((g) => g.joined).forEach((g, n) => { const at = sim.trail[sim.trail.length - 3 - n * 2] || sim.trail[0]; if (!at) return; g.x += (mid(at.x) - g.x) * 0.18; g.y += (mid(at.y) - g.y) * 0.18; });
    }
    const join = (i) => { const g = sim.flyers[i]; if (g) g.joined = true; sim.facing = null; sim.prey = null; halt(); };
    // Sözcüğün bir karo önünde dünya durur. Dokunarak gelinse bile ısırılmaz: önce cümlede okunur.
    function meet(w) { face({ kind: 'word', i: w.i, dir: hero.dir, x: w.x, y: w.y }); }

    const exits = (x, y) => PRIORITY.filter((d) => walk(x + VEC[d].x, y + VEC[d].y));
    // Düz koridorda g'den kitap kurduna kadar açık görüş varsa yönü.
    function sight(g, tx, ty) {
      const p = heroTile(); if (p.x !== tx && p.y !== ty) return null;
      const d = p.x === tx ? (p.y > ty ? 'down' : 'up') : p.x > tx ? 'right' : 'left', n = Math.abs(p.x - tx) + Math.abs(p.y - ty); if (!n || n > 7) return null;
      for (let i = 1; i <= n; i++) if (!walk(tx + VEC[d].x * i, ty + VEC[d].y * i)) return null;
      return d;
    }
    const toward = (tx, ty, ok, t) => ok.slice().sort((a, b) => Math.abs(tx + VEC[a].x - t.x) + Math.abs(ty + VEC[a].y - t.y) - Math.abs(tx + VEC[b].x - t.x) - Math.abs(ty + VEC[b].y - t.y))[0];
    function choose(g, tx, ty) {
      const all = exits(tx, ty), ok = all.filter((d) => d !== OPP[g.dir]), any = () => (ok.length ? ok[Math.floor(rnd() * ok.length)] : OPP[g.dir]);
      if (g.fly) return sim.prey === g.i && sim.trip?.more && ok.length ? toward(tx, ty, ok, heroTile()) : any(); // dostlar raf raf süzülür; kovalama uzarsa seçilen dost Kıtır'a doğru uçar
      if (sim.scatter > 0 && ok.length && g.away) { g.dash = false; return (g.away.x === tx && g.away.y === ty ? null : path({ x: tx, y: ty }, g.away, true)) || any(); }
      if (g.name === 'leke') {
        const s = sight(g, tx, ty);
        if (s) { if (!g.dash) { g.dash = true; emit('dash', { i: g.i }); } return s; }
        if (g.dash) { g.dash = false; g.rest = sim.elapsed + 1400; }
        return any();
      }
      if (!ok.length) return OPP[g.dir];
      if (g.name === 'damla') return rnd() < 0.5 ? toward(tx, ty, ok, heroTile()) : any();
      if (g.name === 'kivrik') { const t = sim.trail[0]; return t && rnd() < 0.85 ? (path({ x: tx, y: ty }, t, true) || any()) : any(); }
      const posts = sim.words.filter((w) => w.on);
      if (!g.goal || (g.goal.x === tx && g.goal.y === ty)) g.goal = posts.length ? posts[Math.floor(rnd() * posts.length)] : null;
      return (g.goal && path({ x: tx, y: ty }, g.goal, true)) || any();
    }
    function moveGhost(g, dt, base) {
      if (g.joined) return;
      if (g.state === 'house') { if (g.i < sim.awake && sim.elapsed - g.since >= g.wait + g.hold) { g.state = 'out'; g.last = ''; } else return; }
      if (!g.fly && g.rest > sim.elapsed) { // Leke birikinti olup bekler; koridorda görürse erken fırlamaz, dinlenmesi biter
        return;
      }
      const speed = g.fly ? 0.34 : g.name === 'leke' ? (g.dash ? 1.15 : 0.55) : g.name === 'damla' ? 0.62 : g.name === 'kivrik' ? 0.72 : 0.6;
      let left = base * dt * speed * (g.fly ? 1 : Math.max(0.7, 1 - sim.caught * 0.06));
      while (left > 0) {
        const step = Math.min(left, 4); left -= step;
        const v = VEC[g.dir], px = g.x, py = g.y, nx = px + v.x * step, ny = py + v.y * step, tx = tile(px), ty = tile(py), cx = mid(tx), cy = mid(ty);
        const cross = v.x !== 0 ? (px <= cx && nx >= cx) || (px >= cx && nx <= cx) : (py <= cy && ny >= cy) || (py >= cy && ny <= cy);
        if (cross && g.last !== k(tx, ty)) {
          g.last = k(tx, ty);
          if (g.name === 'damla' && rnd() < 0.3) { sim.puddles.push({ x: tx, y: ty, until: sim.elapsed + 9000 }); if (sim.puddles.length > 6) sim.puddles.shift(); }
          const rest = Math.max(0, step - Math.abs(cx - px) - Math.abs(cy - py)); g.dir = choose(g, tx, ty);
          g.x = cx + VEC[g.dir].x * rest; g.y = cy + VEC[g.dir].y * rest;
          if (g.rest > sim.elapsed) { g.x = cx; g.y = cy; return; }
        } else { g.x = nx; g.y = ny; }
      }
    }
    // Zaman yalnız kitap kurdu yürürken akar: okurken hiçbir şey kaçmaz.
    // Lekeler yalnız kazanılınca kurur: yıldız lambası dolunca ya da doğru sözcük bulununca.
    function dry(ms) { sim.stun = sim.stunMax = ms; sim.puddles = []; }
    // Bir sözcüğe gidiş uzarsa (saklanmakla 2,5 sn, toplam 6 sn) lekeler bir süre uzağa dolaşır: uyanık ve tehlikeli kalırlar ama yol açılır.
    function tooLong(ms, hid) {
      const p0 = sim.trip; if (!p0 || sim.stun > 0 || sim.scatter > 0) return; p0.all += ms; if (hid) p0.hid += ms;
      if (p0.hid >= (p0.more ? 600 : 1200) || p0.all >= 4000) { const more = p0.more || 0; sim.trip = { hid: 0, all: 0, more: more + 1 }; sim.scatter = 7000 + more * 5000; // yol yine açılmazsa daha uzun uzaklaşırlar
        const p = heroTile(), w = sim.want || p, far = (c) => Math.min(Math.abs(c.x - p.x) + Math.abs(c.y - p.y), Math.abs(c.x - w.x) + Math.abs(c.y - w.y));
        const nodes = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (walk(x, y)) nodes.push({ x, y }); nodes.sort((a, b) => far(b) - far(a)); ghosts.forEach((g, i) => { g.away = nodes[i % 2]; g.rest = 0; }); }
    }
    function wait(ms) {
      const dt = Math.min(ms, 40) / 1000; sim.elapsed += dt * 1000; sim.waiting.ms += dt * 1000; for (const n of ['stun', 'scatter']) sim[n] = Math.max(0, sim[n] - dt * 1000);
      if (sim.stun <= 0) for (const g of ghosts) moveGhost(g, dt, 56 * sim.tempo);
      for (const g of sim.flyers) moveGhost(g, dt, 56 * sim.tempo);
      const p = sim.prey != null && sim.flyers[sim.prey], here = heroTile(), to = p ? { x: tile(p.x), y: tile(p.y) } : sim.want, clear = () => path(here, to, false, danger(sim.scatter > 0 ? 1 : 2)) !== undefined;
      tooLong(dt * 1000, true);
      if (sim.waiting.ms >= 2600 && sim.scatter > 0 && sim.trip) sim.trip.more = Math.max(sim.trip.more || 0, 2); // bekleyiş uzadıysa lekeler yol kesmez
      if (sim.stun > 0 || clear()) travel(to, !!p);
    }
    function update(ms) {
      if (sim.waiting) return wait(ms);
      if (!sim.moving || sim.facing) return;
      const dt = Math.min(ms, 40) / 1000, base = 56 * sim.tempo, bx = hero.x, by = hero.y, wet = sim.puddles.some((q) => q.x === tile(bx) && q.y === tile(by));
      if (sim.route) tooLong(dt * 1000, sim.hiding);
      moveHero(dt, base * HERO * (sim.boost > 0 ? 1.3 : wet ? 0.6 : 1));
      if (sim.facing || (hero.x === bx && hero.y === by)) return;
      sim.elapsed += dt * 1000; for (const n of ['stun', 'boost', 'grace', 'scatter']) sim[n] = Math.max(0, sim[n] - dt * 1000);
      follow();
      sim.puddles = sim.puddles.filter((q) => q.until > sim.elapsed);
      const p = heroTile(), key = k(p.x, p.y), t = sim.trail[sim.trail.length - 1];
      if (!t || t.x !== p.x || t.y !== p.y) { sim.trail.push(p); if (sim.trail.length > 8) sim.trail.shift(); }
      for (const w of sim.words) if (w.aside && Math.abs(w.x - p.x) + Math.abs(w.y - p.y) >= 3) w.aside = false;
      if (sim.crumbs.delete(key)) {
        sim.eaten++; emit('crumb', { x: p.x, y: p.y, n: sim.eaten });
        if (++sim.charge >= LAMP) { sim.charge = 0; sim.lamps++; dry(4500); emit('lamp', {}); } // lamba dolunca mürekkep kurur; cevaba dokunmaz
      }
      if (sim.lens && sim.lens.x === p.x && sim.lens.y === p.y) { hero.x = mid(p.x); hero.y = mid(p.y); halt(); emit('lens', {}); return; }
      if (sim.stun <= 0) for (const g of ghosts) moveGhost(g, dt, base);
      for (const g of sim.flyers) moveGhost(g, dt, base);
      const near = (g, d) => Math.hypot(g.x - hero.x, g.y - hero.y) < d;
      if (sim.stun <= 0 && sim.grace <= 0 && !calm()) { const g = ghosts.find((q) => q.state === 'out' && near(q, 11)); if (g) { sim.caught++; sim.tries++; emit('caught', { i: g.i, x: hero.x, y: hero.y }); return reset(); } }
      const f = sim.flyers.find((q) => !q.tried && !q.joined && q.pass <= sim.elapsed && near(q, 15));
      if (f) { const dx = f.x - hero.x, dy = f.y - hero.y; sim.prey = null; return face({ kind: 'fly', i: f.i, dir: Math.abs(dx) + Math.abs(dy) < 3 ? hero.dir : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up' }); }
      // Kovalanan dost seçildiyse yol her adımda ona göre yenilenir; saklanırken köşe değişmez.
      if (sim.prey != null && sim.route && !sim.hiding) { const g = sim.flyers[sim.prey]; sim.route = { x: tile(g.x), y: tile(g.y) }; }
    }
    // Üst üste doğru yanıtta açılan kestirme: iki koridoru ayıran bir raf gözü yol olur (yalnız yol ekler).
    function openShelf() {
      if (sim.opened) return null;
      const c = []; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (!walk(x, y) && ((walk(x - 1, y) && walk(x + 1, y) && !walk(x, y - 1) && !walk(x, y + 1)) || (walk(x, y - 1) && walk(x, y + 1) && !walk(x - 1, y) && !walk(x + 1, y)))) c.push({ x, y });
      if (!c.length) return null;
      const p = heroTile(), q = c.sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - Math.abs(b.x - p.x) - Math.abs(b.y - p.y))[0];
      M.rows[q.y] = M.rows[q.y].slice(0, q.x) + '.' + M.rows[q.y].slice(q.x + 1); sim.crumbs.add(k(q.x, q.y)); sim.total++; sim.opened = q; return q;
    }
    // Baykuşun yeri: sözcük yerlerinden uzak bir raf üstü.
    function perch() {
      let best, score = -1; for (let y = 2; y <= 4; y += 2) for (let x = 3; x < W - 3; x++) { if (walk(x, y) || walk(x - 1, y) || walk(x + 1, y)) continue; const s = Math.min(...M.slots.map((a) => Math.abs(a.x - x) + Math.abs(a.y - y) * 2)) * 10 - Math.abs(x - 10); if (s > score) { score = s; best = { x, y }; } } return best;
    }
    function reset() { hero.x = mid(M.desk.x); hero.y = mid(M.desk.y); hero.dir = hero.next = 'right'; halt(); sim.facing = null; sim.prey = null; sim.scatter = 0; sim.grace = 1500; sim.trail = []; sim.puddles = []; ghosts.forEach(home); }
    // Fener: dört dost (Sayfa, Işıltı, Turna, Tüy) birbirinden ve öğrenciden uzak dört köşeden havalanır, her biri bir sözcük taşır. Lekeler oldukları yerde, uyanık kalır.
    function startFlip(n = 4) {
      const p = heroTile(), spots = [];
      const cells = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (walk(x, y)) cells.push({ x, y });
      const D = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 1.6;
      while (spots.length < n) spots.push(cells.filter((c) => D(c, p) >= 5).sort((a, b) => Math.min(...spots.map((s) => D(b, s)), D(b, p) + 1) - Math.min(...spots.map((s) => D(a, s)), D(a, p) + 1))[0]);
      sim.flip = true; sim.lens = null; sim.facing = null; halt();
      sim.flyers = spots.map((c, i) => ({ i, name: FRIENDS[i % FRIENDS.length], fly: true, x: mid(c.x), y: mid(c.y), state: 'out', last: '', tried: false, pass: 0, dir: PRIORITY.find((d) => walk(c.x + VEC[d].x, c.y + VEC[d].y)) }));
    }
    function endFlip() { sim.flip = false; sim.facing = null; sim.prey = null; sim.route = null; sim.flyers = []; }
    function chase(i) { if (sim.facing?.kind === 'fly' && sim.facing.i === i) return bite(); const g = sim.flyers[i], ok = travel({ x: tile(g.x), y: tile(g.y) }, sim.prey === i); if (ok) sim.prey = i; return ok; }
    // Fenerin yeri: öğrenciye uzak, sözcük olmayan düğüm.
    function placeLens() { const p = heroTile(), c = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (walk(x, y) && !(x === M.ink.x && y === M.ink.y) && !(x === M.desk.x && y === M.desk.y)) c.push({ x, y }); c.sort((a, b) => Math.abs(Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - 9) - Math.abs(Math.abs(b.x - p.x) + Math.abs(b.y - p.y) - 9)); sim.lens = c[0]; }
    Object.assign(sim, { join, update, press: (d) => { sim.prey = null; return press(d); }, travel: (t) => { sim.prey = null; return travel(t); }, chase, dry, bite, shove, openShelf, perch, danger, halt, reset, startFlip, endFlip, placeLens, setWords, walk, heroTile, wordAt, path, drain: () => events.splice(0),
      reward() { sim.facing = null; sim.want = null; dry(3500); sim.boost = 3500; sim.tries = 0; for (const g of ghosts) if (g.hold === Infinity) g.hold = 0; }, reject(kind, i) { halt(); sim.facing = null; if (kind === 'word') { const w = sim.words.find((x) => x.i === i); if (w) w.on = false; } else sim.flyers[i].tried = true; } });
    return sim;
  }
  window.KE_MAZE = { T, W, H, LAMP, VEC, OPP, MAPS, BLOTS, FRIENDS, create };
})();
