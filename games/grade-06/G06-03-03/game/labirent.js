// Raf labirenti: saf hareket ve kovalama motoru (DOM ve Phaser yok; yalnız window.KE_MAZE).
// Kaynak: phaserjs/examples "Pacman" örneği (Pacman.js, Ghost.js, Game.js, Maze.js, directions.js), kod: Phaser Studio Inc., MIT.
// Alınan: karo merkezinde dönüş, dönüşü önceden saklama, anında geri dönüş, 4 birimlik alt adım, kovalama/dağılma dalgaları,
// dört takipçinin hedef seçimi, eve dönüş. Değişen: harita, sözcükte durma, dokunarak gitme, durunca zamanın durması, yakalanınca kayıp olmaması.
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
  ].map((rows) => {
    const slots = []; let desk, ink;
    rows.forEach((l, y) => [...l].forEach((c, x) => { if (c === 'w') slots.push({ x, y }); if (c === '@') desk = { x, y }; if (c === 'h') ink = { x, y }; }));
    return { rows, slots, desk, ink };
  });
  const WAVES = [{ mode: 'scatter', ms: 7000 }, { mode: 'chase', ms: 16000 }, { mode: 'scatter', ms: 6000 }, { mode: 'chase', ms: Infinity }];
  // Dört leke, dört huy: Damla peşten gelir, Leke önünü keser, Kıvrık yandan dolanır, Pıtır yaklaşınca utanıp kaçar.
  const BLOTS = [{ name: 'damla', wait: 1200, corner: { x: 19, y: 1 } }, { name: 'leke', wait: 4200, corner: { x: 1, y: 1 } }, { name: 'kivrik', wait: 8000, corner: { x: 19, y: 9 } }, { name: 'pitir', wait: 12000, corner: { x: 1, y: 9 } }];
  const mid = (t) => t * T + T / 2, tile = (v) => Math.floor(v / T), k = (x, y) => x + ',' + y;

  function create({ map = 0, words = [], blots = 4, tempo = 1, seed = 1 }) {
    const M = MAPS[map]; let rs = seed >>> 0;
    const rnd = () => { rs = (rs + 0x6d2b79f5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const events = [], emit = (type, data) => events.push({ type, ...data });
    const walk = (x, y) => y >= 0 && y < H && x >= 0 && x < W && M.rows[y][x] !== '#';
    const sim = { T, W, H, map: M, tempo, words: [], crumbs: new Set(), eaten: 0, lens: null, flip: false, labels: [], facing: null, moving: false, stun: 0, boost: 0, grace: 0, elapsed: 0, wave: 0, waveT: 0, mode: 'scatter', caught: 0, awake: blots, route: null };
    const hero = sim.hero = { x: mid(M.desk.x), y: mid(M.desk.y), dir: 'right', next: 'right' };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (walk(x, y) && !'w@'.includes(M.rows[y][x])) sim.crumbs.add(k(x, y));
    sim.total = sim.crumbs.size;
    const wordAt = (x, y) => (sim.flip ? undefined : sim.words.find((w) => w.on && w.x === x && w.y === y));
    // Kitap kurdunun üstüne ya da burnunun dibine sözcük düşmez: öyle bir yer boş bir yerle değişir.
    const setWords = (list) => {
      const p = { x: tile(hero.x), y: tile(hero.y) }, far = (s) => Math.abs(s.x - p.x) + Math.abs(s.y - p.y) * 2, taken = new Set(list.map((w) => w.slot));
      sim.words = list.map((w) => {
        let slot = w.slot; if (far(M.slots[slot]) < 3) { const free = M.slots.map((_, i) => i).filter((i) => !taken.has(i) && far(M.slots[i]) >= 3).sort((a, b) => far(M.slots[a]) - far(M.slots[b])); if (free.length) { slot = free[0]; taken.add(slot); } }
        return { ...w, slot, ...M.slots[slot], on: true };
      });
    };
    setWords(words);

    const ghosts = sim.ghosts = BLOTS.map((b, i) => ({ ...b, i }));
    function home(g) { g.x = mid(M.ink.x); g.y = mid(M.ink.y); g.state = 'house'; g.dir = 'left'; g.last = ''; g.since = sim.elapsed; g.pass = 0; g.tried = false; }
    ghosts.forEach(home);

    // Dokunulan yere en kısa yol; duran sözcüklerin üstünden geçmez.
    function path(from, to, through) {
      if (from.x === to.x && from.y === to.y) return null;
      const prev = { [k(from.x, from.y)]: 1 }, q = [from];
      for (let i = 0; i < q.length; i++) for (const d of PRIORITY) {
        const n = { x: q[i].x + VEC[d].x, y: q[i].y + VEC[d].y, d, p: q[i] }, key = k(n.x, n.y), hit = n.x === to.x && n.y === to.y;
        if (prev[key] || !walk(n.x, n.y) || (!through && !hit && wordAt(n.x, n.y))) continue;
        if (hit) { let c = n; while (c.p !== from) c = c.p; return c.d; }
        prev[key] = 1; q.push(n);
      }
      return undefined;
    }
    const heroTile = () => ({ x: tile(hero.x), y: tile(hero.y) });
    function travel(to) {
      if (!walk(to.x, to.y)) return false;
      if (sim.facing?.kind === 'word' && sim.facing.x === to.x && sim.facing.y === to.y) return bite();
      const here = heroTile(), d = path(here, to); if (!d) return false;
      letPass(); sim.facing = null; sim.route = to; hero.next = d; sim.moving = true;
      if (d !== hero.dir && d !== OPP[hero.dir] && Math.hypot(hero.x - mid(here.x), hero.y - mid(here.y)) > .5) { // merkez geçildiyse geri dönüp sap
        const dx = mid(here.x) - hero.x, dy = mid(here.y) - hero.y; if (dx * VEC[hero.dir].x + dy * VEC[hero.dir].y < 0) hero.dir = OPP[hero.dir];
      }
      return true;
    }
    const letPass = () => { if (sim.facing?.kind === 'blot') ghosts[sim.facing.i].pass = sim.elapsed + 1500; };
    function bite() { const f = sim.facing; if (!f) return false; sim.route = null; emit('bite', { kind: f.kind, i: f.i }); return true; }
    function press(d) {
      const f = sim.facing; sim.route = null;
      if (f && d === f.dir) return bite();
      const here = heroTile(), c = { x: mid(here.x), y: mid(here.y) }, off = Math.hypot(hero.x - c.x, hero.y - c.y) > .5;
      if (!sim.moving && !off && !walk(here.x + VEC[d].x, here.y + VEC[d].y)) return false; // duvara dönülmez, zaman akmaz
      letPass(); sim.facing = null; hero.next = d; sim.moving = true; return true;
    }
    const halt = () => { sim.moving = false; sim.route = null; };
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
            if (sim.route.x === tx && sim.route.y === ty) { hero.x = cx; hero.y = cy; return halt(); }
            const d = path({ x: tx, y: ty }, sim.route); if (!d) { hero.x = cx; hero.y = cy; return halt(); }
            hero.next = d;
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
    // Sözcüğün bir karo önünde dünya durur. Özellikle o sözcüğe dokunulduysa ısırılır.
    function meet(w) { const go = sim.route && sim.route.x === w.x && sim.route.y === w.y; face({ kind: 'word', i: w.i, dir: hero.dir, x: w.x, y: w.y }); if (go) bite(); }

    function target(g) {
        if (sim.mode === 'scatter') return g.corner;
      const p = heroTile(), v = VEC[hero.dir];
      if (g.name === 'damla') return p;
      if (g.name === 'leke') return { x: p.x + v.x * 4, y: p.y + v.y * 4 };
      if (g.name === 'kivrik') return { x: (p.x + v.x * 2) * 2 - tile(ghosts[0].x), y: (p.y + v.y * 2) * 2 - tile(ghosts[0].y) };
      return (tile(g.x) - p.x) ** 2 + (tile(g.y) - p.y) ** 2 > 36 ? p : g.corner;
    }
    function choose(g, tx, ty) {
      if (g.state === 'eaten') return path({ x: tx, y: ty }, M.ink, true) || g.dir;
      const back = OPP[g.dir], ok = PRIORITY.filter((d) => d !== back && walk(tx + VEC[d].x, ty + VEC[d].y));
      if (!ok.length) return back;
      if (sim.flip && g.state === 'out') { // şaşkın leke: öğrenciden ve öbür lekelerden uzağa, arada rastgele
        const p = heroTile(), far = (d) => { const x = tx + VEC[d].x, y = ty + VEC[d].y; return Math.min(Math.abs(x - p.x) + Math.abs(y - p.y), ...ghosts.filter((o) => o !== g && o.state === 'out').map((o) => (Math.abs(x - tile(o.x)) + Math.abs(y - tile(o.y))) * 1.2)); };
        return rnd() < 0.25 ? ok[Math.floor(rnd() * ok.length)] : ok.slice().sort((a, b) => far(b) - far(a))[0];
      }
      const t = target(g); let best = ok[0], bd = Infinity;
      for (const d of ok) { const q = (tx + VEC[d].x - t.x) ** 2 + (ty + VEC[d].y - t.y) ** 2; if (q < bd) { bd = q; best = d; } }
      return best;
    }
    function moveGhost(g, dt, base) {
      if (g.state === 'house') { if (sim.flip || (g.i < sim.awake && sim.elapsed - g.since >= g.wait)) { g.state = 'out'; g.last = ''; } else return; }
      let left = base * dt * (g.state === 'eaten' ? 2.4 : sim.flip ? 0.42 : Math.max(0.5, 0.8 - sim.caught * 0.08));
      while (left > 0) {
        const step = Math.min(left, 4); left -= step;
        const v = VEC[g.dir], px = g.x, py = g.y, nx = px + v.x * step, ny = py + v.y * step, tx = tile(px), ty = tile(py), cx = mid(tx), cy = mid(ty);
        const cross = v.x !== 0 ? (px <= cx && nx >= cx) || (px >= cx && nx <= cx) : (py <= cy && ny >= cy) || (py >= cy && ny <= cy);
        if (cross && g.last !== k(tx, ty)) {
          g.last = k(tx, ty);
          if (g.state === 'eaten' && tx === M.ink.x && ty === M.ink.y) { home(g); return; }
          const rest = Math.max(0, step - Math.abs(cx - px) - Math.abs(cy - py)); g.dir = choose(g, tx, ty);
          g.x = cx + VEC[g.dir].x * rest; g.y = cy + VEC[g.dir].y * rest;
        } else { g.x = nx; g.y = ny; }
      }
    }
    // Zaman yalnız kitap kurdu yürürken akar: okurken hiçbir şey kaçmaz.
    function update(ms) {
      if (!sim.moving || sim.facing) return;
      const dt = Math.min(ms, 40) / 1000, base = 56 * sim.tempo, bx = hero.x, by = hero.y;
      moveHero(dt, base * (sim.boost > 0 ? 1.3 : 1));
      if (sim.facing || (hero.x === bx && hero.y === by)) return;
      sim.elapsed += dt * 1000; for (const n of ['stun', 'boost', 'grace']) sim[n] = Math.max(0, sim[n] - dt * 1000);
      const p = heroTile(), key = k(p.x, p.y);
      if (sim.crumbs.delete(key)) { sim.eaten++; emit('crumb', { x: p.x, y: p.y, n: sim.eaten }); }
      if (sim.lens && sim.lens.x === p.x && sim.lens.y === p.y) { hero.x = mid(p.x); hero.y = mid(p.y); halt(); emit('lens', {}); return; }
      if (!sim.flip) { sim.waveT += dt * 1000; if (sim.waveT >= WAVES[sim.wave].ms) { sim.waveT = 0; sim.wave = Math.min(sim.wave + 1, WAVES.length - 1); sim.mode = WAVES[sim.wave].mode; for (const g of ghosts) if (g.state === 'out') { g.dir = OPP[g.dir]; g.last = ''; } } }
      for (const g of ghosts) if (sim.stun <= 0 || sim.flip || g.state === 'eaten') moveGhost(g, dt, base);
      for (const g of ghosts) {
        if (g.state !== 'out' || g.pass > sim.elapsed || Math.hypot(g.x - hero.x, g.y - hero.y) >= (sim.flip ? 15 : 11)) continue;
        if (sim.flip) {
          if (g.tried) continue;
          const dx = g.x - hero.x, dy = g.y - hero.y, go = sim.prey === g.i; sim.prey = null;
          face({ kind: 'blot', i: g.i, dir: Math.abs(dx) + Math.abs(dy) < 3 ? hero.dir : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up' });
          if (go) bite();
        } else if (sim.stun <= 0 && sim.grace <= 0) { sim.caught++; emit('caught', { i: g.i, x: hero.x, y: hero.y }); reset(); }
        return;
      }
      // Kovalanan leke seçildiyse yol her adımda ona göre yenilenir.
      if (sim.flip && sim.prey != null) { const g = ghosts[sim.prey]; sim.route = { x: tile(g.x), y: tile(g.y) }; }
    }
    function reset() { hero.x = mid(M.desk.x); hero.y = mid(M.desk.y); hero.dir = hero.next = 'right'; halt(); sim.facing = null; sim.grace = 1500; sim.wave = 0; sim.waveT = 0; sim.mode = 'scatter'; ghosts.forEach(home); }
    // Fener: dört leke birbirinden ve öğrenciden uzak dört köşeye dağılır, her biri bir sözcük taşır.
    function startFlip() {
      const p = heroTile(), spots = [];
      const cells = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (walk(x, y)) cells.push({ x, y });
      const D = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 1.6;
      while (spots.length < 4) spots.push(cells.filter((c) => D(c, p) >= 5).sort((a, b) => Math.min(...spots.map((s) => D(b, s)), D(b, p) + 1) - Math.min(...spots.map((s) => D(a, s)), D(a, p) + 1))[0]);
      sim.flip = true; sim.lens = null; sim.facing = null; sim.stun = 0; halt();
      ghosts.forEach((g, i) => { Object.assign(g, { x: mid(spots[i].x), y: mid(spots[i].y), state: 'out', last: '', tried: false, pass: 0 }); g.dir = PRIORITY.find((d) => walk(spots[i].x + VEC[d].x, spots[i].y + VEC[d].y)); });
    }
    function endFlip() { sim.flip = false; sim.facing = null; sim.prey = null; sim.route = null; for (const g of ghosts) { g.state = 'eaten'; g.last = ''; g.tried = false; } }
    function chase(i) { if (sim.facing?.kind === 'blot' && sim.facing.i === i) return bite(); const g = ghosts[i], ok = travel({ x: tile(g.x), y: tile(g.y) }); if (ok) sim.prey = i; return ok; }
    // Fenerin yeri: öğrenciye uzak, sözcük olmayan düğüm.
    function placeLens() { const p = heroTile(), c = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (walk(x, y) && !(x === M.ink.x && y === M.ink.y) && !(x === M.desk.x && y === M.desk.y)) c.push({ x, y }); c.sort((a, b) => Math.abs(Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - 9) - Math.abs(Math.abs(b.x - p.x) + Math.abs(b.y - p.y) - 9)); sim.lens = c[0]; }
    Object.assign(sim, { update, press: (d) => { sim.prey = null; return press(d); }, travel: (t) => { sim.prey = null; return travel(t); }, chase, bite, halt, reset, startFlip, endFlip, placeLens, setWords, walk, heroTile, wordAt, path, drain: () => events.splice(0),
      reward() { sim.facing = null; sim.stun = 3500; sim.boost = 3500; }, reject(kind, i) { halt(); sim.facing = null; if (kind === 'word') { const w = sim.words.find((x) => x.i === i); if (w) w.on = false; } else ghosts[i].tried = true; } });
    return sim;
  }
  window.KE_MAZE = { T, W, H, VEC, OPP, MAPS, BLOTS, create };
})();
