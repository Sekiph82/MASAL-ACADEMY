// Işık Dedektifi — ışın izleyici (DOM yok).
// Solstice Crypt'ten taşındı: game.js içindeki SolsticeGame.updateBeams (BFS ışın kuyruğu, ziyaret kümesi,
// MAX_BEAM_SEGMENTS sınırı, karo türüne göre davranış). MIT (c) 2026 kanyingidickson — bkz. LICENSE-SolsticeCrypt.txt.
// Değişen: kaynakta ışın kareden kareye dört yönde yürür ve ayna yalnız "/" ya da "\" olur. Burada ışın sürekli
// geometridir ve ayna her açıda durur; yansıma r = d − 2(d·n)n ile hesaplanır (gelme açısı = yansıma açısı).
// Prizma, renk süzgeci, ışınlanma kapısı ve süreli kayma taşınmadı.
(() => {
  const MAX_SEGMENTS = 500;
  const HALF_MIRROR = 0.42;
  const HALF_WALL = 0.46;
  const TARGET_R = 0.45;
  const RAD = Math.PI / 180;

  const norm = (a) => ((a % 360) + 360) % 360;
  /** Açı (derece, saat yönünün tersine; 0 = sağ) → ekran vektörü (y aşağı). */
  const vec = (a) => ({ x: Math.cos(a * RAD), y: -Math.sin(a * RAD) });
  const angleOf = (x, y) => norm(Math.atan2(-y, x) / RAD);
  const diff = (a, b) => { const d = norm(a - b); return d > 180 ? 360 - d : d; };
  /** Ayna çizgisinin açısı θ iken, `inDir` yönünde giden ışının yansıdıktan sonraki yönü. */
  const reflect = (inDir, theta) => norm(2 * theta - inDir);
  /** Işının geldiği yüze bakan normalin açısı. */
  function facingNormal(inDir, theta) {
    const d = vec(inDir), n = vec(theta + 90);
    return d.x * n.x + d.y * n.y < 0 ? norm(theta + 90) : norm(theta + 270);
  }
  /** Gelme açısı: geldiği yöne ters bakan ışın ile normal arasında. */
  const incidence = (inDir, theta) => diff(inDir + 180, facingNormal(inDir, theta));

  function hitSegment(p, d, a, b) {
    const ex = b.x - a.x, ey = b.y - a.y, den = d.x * ey - d.y * ex;
    if (Math.abs(den) < 1e-9) return null;
    const t = ((a.x - p.x) * ey - (a.y - p.y) * ex) / den;
    const u = ((a.x - p.x) * d.y - (a.y - p.y) * d.x) / den;
    return t > 1e-6 && u >= 0 && u <= 1 ? t : null;
  }
  function hitBox(p, d, c, h) {
    let lo = -Infinity, hi = Infinity;
    for (const k of ['x', 'y']) {
      if (Math.abs(d[k]) < 1e-9) { if (Math.abs(p[k] - c[k]) > h) return null; continue; }
      const t1 = (c[k] - h - p[k]) / d[k], t2 = (c[k] + h - p[k]) / d[k];
      lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
    }
    return lo <= hi && lo > 1e-6 ? lo : null;
  }
  function hitCircle(p, d, c, r) {
    const fx = c.x - p.x, fy = c.y - p.y, along = fx * d.x + fy * d.y;
    if (along <= 0) return null;
    const off2 = fx * fx + fy * fy - along * along;
    return off2 <= r * r ? along : null;
  }

  /**
   * scene = { cols, rows, lamp: {x,y,dir}, tiles: [{type:'mirror'|'wall'|'target', id, x, y, angle}] }
   * → { beams: [{points}], bounces: [{id, at, inDir, outDir, incidence}], lit: [targetId], end }
   */
  function trace(scene) {
    const beams = [], bounces = [], lit = [];
    const visited = new Set();
    const queue = [{ x: scene.lamp.x, y: scene.lamp.y, dir: norm(scene.lamp.dir), from: null, points: [{ x: scene.lamp.x, y: scene.lamp.y }] }];
    const min = -0.5, maxX = scene.cols - 0.5, maxY = scene.rows - 0.5;
    let segments = 0, end = null;
    while (queue.length && segments < MAX_SEGMENTS) {
      const ray = queue.shift();
      const key = `${ray.from},${Math.round(ray.dir * 100)},${Math.round(ray.x * 100)},${Math.round(ray.y * 100)}`;
      if (visited.has(key)) continue;
      visited.add(key);
      const d = vec(ray.dir), p = { x: ray.x, y: ray.y };
      // Tahta kenarı
      let best = Math.min(
        d.x > 1e-9 ? (maxX - p.x) / d.x : d.x < -1e-9 ? (min - p.x) / d.x : Infinity,
        d.y > 1e-9 ? (maxY - p.y) / d.y : d.y < -1e-9 ? (min - p.y) / d.y : Infinity,
      );
      let tile = null;
      for (const t of scene.tiles) {
        if (t.id === ray.from) continue;
        let hit = null;
        if (t.type === 'mirror') {
          const m = vec(t.angle);
          const half = t.half || HALF_MIRROR;
          hit = hitSegment(p, d, { x: t.x - m.x * half, y: t.y - m.y * half }, { x: t.x + m.x * half, y: t.y + m.y * half });
        } else if (t.type === 'wall') hit = hitBox(p, d, t, HALF_WALL);
        else if (t.type === 'target') hit = hitCircle(p, d, t, TARGET_R);
        if (hit !== null && hit < best) { best = hit; tile = t; }
      }
      const at = { x: p.x + d.x * best, y: p.y + d.y * best };
      ray.points.push(at);
      segments += 1;
      beams.push({ points: ray.points });
      end = { at, dir: ray.dir, tile: tile ? tile.id : null, type: tile ? tile.type : 'edge' };
      if (!tile) continue;
      if (tile.type === 'target') { if (!lit.includes(tile.id)) lit.push(tile.id); continue; }
      if (tile.type !== 'mirror') continue; // duvar: ışık durur
      const out = reflect(ray.dir, tile.angle);
      bounces.push({ id: tile.id, at, inDir: ray.dir, outDir: out, incidence: incidence(ray.dir, tile.angle) });
      queue.push({ x: at.x, y: at.y, dir: out, from: tile.id, points: [at] });
    }
    return { beams, bounces, lit, end };
  }

  window.ISIK_OPTICS = { trace, reflect, facingNormal, incidence, vec, angleOf, norm, diff, TARGET_R, HALF_MIRROR, HALF_WALL, MAX_SEGMENTS };
})();
