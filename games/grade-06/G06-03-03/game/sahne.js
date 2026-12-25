// Görünüm: Phaser 4.3.0 yalnız çizer ve canlandırır. Kural yok; konumlar labirent.js'ten okunur.
(() => {
  'use strict';
  const IMG = ['hall', 'floor', 'books', 'head-calm', 'head-bite', 'head-chew', 'head-dizzy', 'head-back', 'head-joy', 'seg', 'tail', 'damla', 'leke', 'kivrik', 'pitir', 'damla-kuru', 'leke-kuru', 'kivrik-kuru', 'pitir-kuru', 'sayfa-1', 'sayfa-2', 'isilti-1', 'isilti-2', 'turna-1', 'turna-2', 'tuy-1', 'tuy-2', 'lantern', 'inkwell', 'desk', 'candle', 'star', 'fern', 'baykus'];
  const INK = { damla: 0x24407e, leke: 0x1f5a45, kivrik: 0x8a5420, pitir: 0x5a5470 };
  window.KE_SAHNE = function ({ parent, reduced, tick, onQuality, onReady }) {
    let sc, sim = null, ox = 0, oy = 0, P = 40, W = 0, H = 0, dpr = 1, quality = 'high', auto = true, ready = false, light = 0, mood = '', moodT = 0, bite = 0, frames = 0, slow = 0, last = 0, stats = [], dead = false;
    const o = {}; let puddles = [], trail = [], segs = [], crumbs = new Map(), glows = [], flames = [], segN = 4;
    const X = (v) => ox + (v / 16) * P, Y = (v) => oy + (v / 16) * P, cell = (n) => (n + 0.5) * 16, low = () => quality === 'low';

    function soft(key, size, stops) { const t = sc.textures.createCanvas(key, size, size), c = t.getContext(), g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); for (const [a, b] of stops) g.addColorStop(a, b); c.fillStyle = g; c.fillRect(0, 0, size, size); t.refresh(); }
    function preload() { sc = this; for (const n of IMG) this.load.image(n, `assets/img/${n}.webp`); }
    function create() {
      soft('glow', 256, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.42)'], [1, 'rgba(255,255,255,0)']]);
      soft('dot', 32, [[0, 'rgba(255,255,255,1)'], [0.7, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]);
      { const t = sc.textures.createCanvas('page', 28, 36), c = t.getContext(); c.fillStyle = '#f6e7c4'; c.fillRect(1, 1, 26, 34); c.fillStyle = 'rgba(120,86,48,.35)'; for (let i = 0; i < 6; i++) c.fillRect(5, 6 + i * 5, i % 3 === 2 ? 11 : 18, 1.6); t.refresh(); }
      o.hall = sc.add.image(0, 0, 'hall').setOrigin(0.5).setDepth(0);
      o.veil = sc.add.rectangle(0, 0, 10, 10, 0x070d22, 0.38).setOrigin(0).setDepth(1);
      o.maze = sc.add.image(0, 0, 'glow').setOrigin(0).setDepth(2);
      o.dark = sc.add.rectangle(0, 0, 10, 10, 0x081030, 0.5).setOrigin(0).setDepth(3);
      o.halo = sc.add.image(0, 0, 'glow').setDepth(4).setBlendMode('ADD').setTint(0xffc46b).setAlpha(0.42);
      // Karanlık salon: Kıtır'ın lambasının dışı gece. Lekeler karanlığın üstünde kalır.
      { const t = sc.textures.createCanvas('night', 1024, 1024), c = t.getContext(), g = c.createRadialGradient(512, 512, 64, 512, 512, 128); g.addColorStop(0, 'rgba(3,6,20,0)'); g.addColorStop(1, 'rgba(3,6,20,.82)'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); t.refresh(); }
      o.night = sc.add.image(0, 0, 'night').setDepth(8.5).setVisible(false);
      o.hokkaGlow = sc.add.image(0, 0, 'glow').setDepth(5).setBlendMode('ADD').setTint(0x6f8cff).setVisible(false);
      o.hokka = sc.add.image(0, 0, 'inkwell').setDepth(8.8).setOrigin(0.5, 0.8).setVisible(false);
      o.lensGlow = sc.add.image(0, 0, 'glow').setDepth(5).setBlendMode('ADD').setTint(0x3fe0d0).setVisible(false);
      o.lens = sc.add.image(0, 0, 'lantern').setDepth(8).setVisible(false);
      o.ring = sc.add.image(0, 0, 'glow').setDepth(6).setBlendMode('ADD').setVisible(false);
      o.shadow = sc.add.image(0, 0, 'dot').setTint(0x02040c).setAlpha(0.45).setDepth(9);
      for (let i = 0; i < 16; i++) segs.push(sc.add.image(0, 0, 'seg').setDepth(20 - i * 0.1).setVisible(false));
      o.head = sc.add.image(0, 0, 'head-calm').setDepth(21);
      o.blots = window.KE_MAZE.BLOTS.map((b) => ({ s: sc.add.image(0, 0, 'dot').setTint(0x02040c).setAlpha(0.4).setDepth(9), g: sc.add.image(0, 0, b.name).setDepth(15), rim: sc.add.image(0, 0, b.name).setDepth(14.5).setTint(0xff5136).setTintMode(Phaser.TintModes.FILL), glow: sc.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(0xff3b2e).setAlpha(0.62).setDepth(5.5).setVisible(false) }));
      o.clock = sc.add.graphics().setDepth(17);
      o.flyers = [0, 1, 2, 3, 4, 5].map(() => ({ g: sc.add.image(0, 0, 'sayfa-1').setDepth(16).setVisible(false), glow: sc.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(0xffe9a0).setAlpha(0.42).setDepth(5.6).setVisible(false) }));
      o.bits = sc.add.particles(0, 0, 'page', { speed: { min: 40, max: 260 }, angle: { min: 0, max: 360 }, rotate: { min: 0, max: 360 }, scale: { start: 0.55, end: 0.05 }, lifespan: 750, gravityY: 220, emitting: false }).setDepth(30);
      o.sparks = sc.add.particles(0, 0, 'dot', { speed: { min: 20, max: 170 }, scale: { start: 0.34, end: 0 }, lifespan: 520, tint: 0xffd96b, blendMode: 'ADD', emitting: false }).setDepth(31);
      o.ink = sc.add.particles(0, 0, 'dot', { speed: { min: 40, max: 320 }, scale: { start: 0.8, end: 0.05 }, lifespan: 700, gravityY: 420, tint: 0x24407e, emitting: false }).setDepth(30);
      o.air = sc.add.particles(0, 0, 'page', { x: { min: 0, max: 100 }, y: -30, speedY: { min: 14, max: 34 }, speedX: { min: -16, max: 16 }, rotate: { start: 0, end: 260 }, scale: { min: 0.35, max: 0.7 }, alpha: { start: 0.42, end: 0.12 }, lifespan: 26000, frequency: 2400 }).setDepth(1.5);
      if (reduced) o.air.stop();
      ready = true; onReady();
    }
    // --- raf labirentini tek resme pişir
    function bake() {
      if (!ready || !sim) return;
      const key = 'maze-baked', p = Math.round(P), w = p * sim.W, h = p * sim.H; o.maze.setTexture('glow'); if (sc.textures.exists(key)) sc.textures.remove(key);
      const t = sc.textures.createCanvas(key, w, h), c = t.getContext(), src = (n) => sc.textures.get(n).getSourceImage(), wall = (x, y) => x < 0 || y < 0 || x >= sim.W || y >= sim.H || !sim.walk(x, y);
      const fl = document.createElement('canvas'), fs = p * 4; fl.width = fl.height = fs; fl.getContext('2d').drawImage(src('floor'), 0, 0, fs, fs);
      c.fillStyle = c.createPattern(fl, 'repeat'); c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(70,120,190,.20)'; c.fillRect(0, 0, w, h);
      const R = p * 0.26, shape = (x, y, y0 = 0, y1 = p) => { const X0 = x * p, Y0 = y * p, u = wall(x, y - 1), d = wall(x, y + 1), l = wall(x - 1, y), r = wall(x + 1, y), tl = !u && !l && !y0 ? R : 0, tr = !u && !r && !y0 ? R : 0, br = !d && !r && y1 === p ? R * 0.7 : 0, bl = !d && !l && y1 === p ? R * 0.7 : 0; c.beginPath(); c.roundRect(X0 - (l ? 0.5 : 0), Y0 + y0, p + (l ? 0.5 : 0) + (r ? 0.5 : 0), y1 - y0 + (d && y1 === p ? 0.5 : 0), [tl, tr, br, bl]); };
      c.imageSmoothingQuality = 'high'; const walls = []; for (let y = 0; y < sim.H; y++) for (let x = 0; x < sim.W; x++) if (wall(x, y)) walls.push([x, y]);
      c.save(); c.shadowColor = 'rgba(0,2,14,.95)'; c.shadowBlur = p * 0.32; c.shadowOffsetY = p * 0.2; c.fillStyle = '#1d110b'; for (const [x, y] of walls) { shape(x, y); c.fill(); } c.restore();
      const top = p * 0.4, bk = src('books'), bh = p - top, bw = (bk.width / bk.height) * bh;
      for (const [x, y] of walls) {
        const open = y < sim.H - 1 && x > 0 && x < sim.W - 1;
        shape(x, y); c.save(); c.clip();
        const g = c.createLinearGradient(0, y * p, 0, y * p + (open ? top : p)); g.addColorStop(0, wall(x, y - 1) ? '#6b4026' : '#7d4c2d'); g.addColorStop(1, '#6b4026'); c.fillStyle = g; c.fillRect(x * p - 1, y * p, p + 2, p + 1);
        c.fillStyle = 'rgba(34,17,8,.20)'; for (let i = 0; i < 4; i++) c.fillRect(x * p - 1, y * p + p * (0.13 + i * 0.25) + (((x * 7 + i * 3) % 3) * p) / 40, p + 2, Math.max(1, p * 0.018));
        if (open) {
          const off = (x * p + y * 131) % bw, sy = y * p + top; for (let q = -off; q < p; q += bw) c.drawImage(bk, x * p + q, sy, bw, bh);
          const s = c.createLinearGradient(0, sy, 0, sy + bh); s.addColorStop(0, 'rgba(10,4,2,.62)'); s.addColorStop(0.35, 'rgba(10,4,2,.05)'); s.addColorStop(1, 'rgba(10,4,2,.28)'); c.fillStyle = s; c.fillRect(x * p - 1, sy, p + 2, bh);
          c.fillStyle = '#a8703f'; c.fillRect(x * p - 1, sy - p * 0.045, p + 2, p * 0.055);
        }
        c.restore();
        c.strokeStyle = 'rgba(224,160,96,.75)'; c.lineWidth = Math.max(1.5, p * 0.04); const l = !wall(x - 1, y) ? R : 0, r = !wall(x + 1, y) ? R : 0;
        if (!wall(x, y - 1)) { c.beginPath(); c.moveTo(x * p + l, y * p + 1.5); c.lineTo((x + 1) * p - r, y * p + 1.5); c.stroke(); }
      }
      c.strokeStyle = 'rgba(236,184,108,.55)'; c.lineWidth = Math.max(1.5, p * 0.045); c.beginPath(); c.roundRect(p * 0.14, p * 0.14, w - p * 0.28, h - p * 0.28, p * 0.3); c.stroke(); c.globalCompositeOperation = 'destination-in'; c.fillStyle = '#000'; c.beginPath(); c.roundRect(0, 0, w, h, p * 0.4); c.fill(); c.globalCompositeOperation = 'source-over';
      // Raf üstü süsler: yol üstünde durmaz, yalnız raf hücrelerinde.
      for (const f of flames) f.destroy(); flames = []; const spot = (x, y, n, s, dy = 0) => { const im = src(n), iw = p * s, ih = (im.height / im.width) * iw; c.drawImage(im, (x + 0.5) * p - iw / 2, (y + 0.52 + dy) * p - ih, iw, ih); };
      const deco = walls.filter(([x, y]) => x > 0 && x < sim.W - 1 && y > 1 && y < sim.H - 1 && wall(x - 1, y) && wall(x + 1, y) && !wall(x, y + 1)); let seed = sim.map.slots.length * 7 + 3;
      const used = []; for (let i = 0; i < 60 && used.length < 9; i++) { seed = (seed * 73 + 41) % 9973; const [x, y] = deco[seed % deco.length]; if (used.some((u) => Math.abs(u[0] - x) + Math.abs(u[1] - y) * 2 < 5)) continue; used.push([x, y]); if (used.length % 3) { spot(x, y, 'candle', 0.72); flames.push(mk(x, y - 0.35, 0xffb14a, 2.3)); } else spot(x, y, 'fern', 0.74); }
      for (const x of [3, 10, 17]) { spot(x, sim.H - 1, 'candle', 0.72, 0.1); flames.push(mk(x, sim.H - 1.3, 0xffb14a, 2.6)); }
      const D = sim.map.desk; spot(D.x - 1, D.y, 'desk', 1.12, 0.36); flames.push(mk(D.x - 0.7, D.y - 0.3, 0xffd27a, 3.4));
      const I = sim.map.ink; c.save(); c.translate((I.x + 0.5) * p, (I.y + 0.62) * p); c.fillStyle = 'rgba(16,24,66,.85)'; c.beginPath(); c.ellipse(0, 0, p * 0.62, p * 0.3, 0, 0, 7); c.ellipse(p * 0.62, p * 0.12, p * 0.14, p * 0.08, 0, 0, 7); c.ellipse(-p * 0.7, -p * 0.05, p * 0.1, p * 0.06, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(120,160,255,.35)'; c.beginPath(); c.ellipse(-p * 0.18, -p * 0.09, p * 0.22, p * 0.06, -0.2, 0, 7); c.fill(); c.restore();
      const iw = [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0]].find(([a, b]) => wall(I.x + a, I.y + b)); spot(I.x + iw[0], I.y + iw[1], 'inkwell', 1.0, 0.25);
      t.refresh(); o.maze.setTexture(key).setPosition(ox, oy).setDisplaySize(P * sim.W, P * sim.H); o.dark.setPosition(ox, oy).setSize(P * sim.W, P * sim.H);
    }
    const mk = (x, y, tint, s) => { const f = sc.add.image(X(cell(x)), Y(cell(y)), 'glow').setBlendMode('ADD').setTint(tint).setDepth(5).setAlpha(0.3); f.base = (P * s) / 256; f.setScale(f.base); f.ph = Math.random() * 9; return f; };
    function dress() { // kırıntılar ve ışıklı yol
      for (const s of crumbs.values()) s.destroy(); crumbs.clear(); for (const g of glows) g.destroy(); glows = []; if (!ready || !sim) return;
      for (const key of sim.crumbs) { const [x, y] = key.split(',').map(Number), s = sc.add.image(X(cell(x)), Y(cell(y)), 'star').setDepth(7); s.base = (P * 0.3) / s.width; s.setScale(s.base); s.ph = (x * 1.7 + y * 2.3) % 6.28; crumbs.set(key, s); }
      const full = []; for (let y = 0; y < sim.H; y++) for (let x = 0; x < sim.W; x++) if (sim.walk(x, y) && !sim.crumbs.has(x + ',' + y) && !'w@'.includes(sim.map.rows[y][x])) full.push([x, y]); if (!low()) for (const [x, y] of full) lit(x, y); for (const b of sim.beacons || []) beacon(b.x, b.y);
    }
    // Doğru yanıtın lambası: sözcüğün alındığı koridor salon bitene kadar aydınlık kalır.
    const beacon = (x, y) => { for (const [s, a, tint] of [[9, 0.5, 0xffb95c], [3.2, 0.55, 0xffe7a8]]) glows.push(sc.add.image(X(x), Y(y), 'glow').setBlendMode('ADD').setTint(tint).setAlpha(a).setDepth(4).setScale((P * s) / 256)); };
    const lit = (x, y) => { const g = sc.add.image(X(cell(x)), Y(cell(y)), 'glow').setBlendMode('ADD').setTint(0xffa94d).setAlpha(0.16).setDepth(4).setScale((P * 2.1) / 256); glows.push(g); };
    function resize(r) {
      dpr = low() ? 1 : Math.min(2, window.devicePixelRatio || 1); W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr); P = r.tile * dpr; ox = r.x * dpr; oy = r.y * dpr;
      if (!ready) return; sc.scale.resize(W, H); const cv = sc.game.canvas; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
      const s = Math.max(W / o.hall.width, H / o.hall.height); o.hall.setPosition(W / 2, H / 2).setScale(s); o.veil.setSize(W, H); o.air.particleX = { min: 0, max: W }; o.air.setConfig?.({ x: { min: 0, max: W }, y: -30, speedY: { min: 14 * dpr, max: 34 * dpr }, speedX: { min: -16, max: 16 }, rotate: { start: 0, end: 260 }, scale: { min: 0.4 * dpr, max: 0.75 * dpr }, alpha: { start: 0.42, end: 0.12 }, lifespan: 26000, frequency: 2400, emitting: !reduced && !low() });
      const base = (n, w) => (P * w) / sc.textures.get(n).getSourceImage().width; o.k = { head: base('head-calm', 1.2), seg: base('seg', 1), lens: base('lantern', 0.95) };
      bake(); dress(); snap();
    }
    function snap() { trail = []; }
    function bind(s) { sim = s; light = 0; o.hk = 0; segN = 4; if (ready) { bake(); dress(); snap(); } }
    function body(now) {
      const h = sim.hero, last = trail[0]; if (!last || Math.hypot(last.x - h.x, last.y - h.y) > 40) { trail = []; for (let i = 0; i < 260; i++) trail.push({ x: h.x - i * 0.35 * (i < 40 ? 1 : 0), y: h.y }); } else if (Math.hypot(last.x - h.x, last.y - h.y) >= 1) { trail.unshift({ x: h.x, y: h.y }); if (trail.length > 260) trail.pop(); }
      const n = Math.min(segs.length, segN), at = (d) => { let a = { x: h.x, y: h.y }, left = d; for (const b of trail) { const q = Math.hypot(a.x - b.x, a.y - b.y); if (q >= left) return { x: a.x + ((b.x - a.x) * left) / (q || 1), y: a.y + ((b.y - a.y) * left) / (q || 1) }; left -= q; a = b; } return a; };
      for (let i = 0; i < segs.length; i++) { const s = segs[i]; if (i >= n) { s.setVisible(false); continue; } const p = at(8 + i * 5.6), wave = reduced ? 0 : Math.sin(now / 110 - i * 1.1) * (sim.moving ? 0.07 : 0.025), size = (0.74 - (i / n) * 0.26) * (s.pop ? 1 + s.pop : 1); if (s.pop) s.pop = Math.max(0, s.pop - 0.04); s.setVisible(true).setTexture(i === n - 1 ? 'tail' : 'seg').setPosition(X(p.x), Y(p.y) + P * 0.13).setScale(o.k.seg * size * (1 + wave), o.k.seg * size * (1 - wave)); }
      const step = reduced ? 0 : Math.sin(now / 110) * (sim.moving ? 0.05 : 0.02), up = h.dir === 'up' && (sim.moving || sim.facing); let face = up ? 'head-back' : 'head-calm';
      if (moodT > now) face = 'head-' + mood; else if (bite > now && !up) face = 'head-bite'; else if (sim.facing && !up) face = 'head-bite';
      const lean = { left: -8, right: 8, up: 0, down: 0 }[h.dir], dizzy = mood === 'dizzy' && moodT > now && !reduced ? Math.sin(now / 90) * 14 : 0;
      o.head.setTexture(face).setPosition(X(h.x), Y(h.y) - P * 0.12).setScale(o.k.head * (1 + step), o.k.head * (1 - step)).setAngle(lean + dizzy);
      o.shadow.setPosition(X(h.x), Y(h.y) + P * 0.4).setDisplaySize(P * 0.95, P * 0.34);
      o.halo.setPosition(X(h.x), Y(h.y)).setScale(((sim.boost > 0 ? 7 : 5.4) * P) / 256 * (reduced ? 1 : 1 + Math.sin(now / 400) * 0.03)).setTint(sim.flip ? 0x5ff0e0 : 0xffc46b);
    }
    function draw(now) {
      if (!sim) return; body(now);
      o.dark.setAlpha(0.5 * (1 - light * 0.92)); const want = sim.eaten / sim.total; light += (want - light) * 0.03;
      sim.ghosts.forEach((g, i) => {
        const b = o.blots[i], out = g.state === 'out', home = g.state === 'house', seen = !(home && i >= sim.awake), dry = sim.stun > 0 && out, waking = dry && sim.stun < 1300, flat = out && !dry && g.rest > sim.elapsed, t = now / 260 + i * 1.7, w = reduced || dry ? 0 : Math.sin(t) * 0.06, sq = home ? 0.5 : 1.12;
        const name = g.name, im = b.g.setVisible(seen).setTexture(dry && !(waking && !reduced && Math.floor(sim.stun / 220) % 2) ? name + '-kuru' : name), k = (P * sq) / Math.max(im.width, im.height), dx = home ? (i - 1.5) * 4.5 : 0, bob = reduced ? 0 : Math.sin(t * 1.3) * P * 0.05;
        const sx = flat ? 1.25 : g.dash ? 1.15 : 1, sy = flat ? 0.55 : g.dash ? 0.9 : 1;
        im.setPosition(X(g.x + dx) + (waking && sim.moving && !reduced ? Math.sin(now / 28) * P * 0.05 : 0), Y(g.y) - P * (flat ? 0 : 0.12) + (dry ? 0 : bob)).setScale(k * sx * (1 + w), k * sy * (1 - w)).setAlpha(1).setAngle(reduced || dry ? 0 : (window.KE_MAZE.VEC[g.dir].x || 0) * 7);
        b.s.setVisible(seen).setPosition(X(g.x + dx), Y(g.y) + P * 0.38).setDisplaySize(P * 0.85 * sq, P * 0.28 * sq); b.rim.setVisible(out && !dry).setTexture(name).setPosition(im.x, im.y).setScale(im.scaleX * 1.13, im.scaleY * 1.13).setAngle(im.angle); b.glow.setVisible(out && !dry).setPosition(X(g.x), Y(g.y) + P * 0.1).setScale((P * 2.7) / 256);
      });
      // Kuruyan lekenin üstünde kalan süre halkası; Kıtır durunca halka da durur.
      o.clock.clear(); if (sim.stun > 0) for (const g of sim.ghosts) if (g.state === 'out') { const x = X(g.x), y = Y(g.y) - P * 0.92, r = P * 0.2, a = -Math.PI / 2; o.clock.fillStyle(0x0b1230, 0.85).fillCircle(x, y, r * 1.35); o.clock.fillStyle(sim.stun < 1300 ? 0xff7a4d : 0xffe08a, 1).slice(x, y, r, a, a + Math.PI * 2 * Math.min(0.999, sim.stun / sim.stunMax), false).fillPath(); }
      o.flyers.forEach((b, i) => {
        const g = sim.flyers[i], on = !!g; b.g.setVisible(on); b.glow.setVisible(on && !g.tried); if (!on) return;
        const t = now / 150 + i * 2, im = b.g.setTexture(!reduced && Math.sin(t) < 0 ? g.name + '-2' : g.name + '-1'), k = (P * 1.55) / 200, y = Y(g.y) + P * 0.62 + (reduced ? 0 : Math.sin(t) * P * 0.06);
        im.setPosition(X(g.x), y).setScale(k).setOrigin(0.5, 1).setAlpha(g.tried ? 0.35 : 1).setAngle(reduced ? 0 : (window.KE_MAZE.VEC[g.dir].x || 0) * 6); b.glow.setPosition(X(g.x), Y(g.y)).setScale((P * 3) / 256);
      });
      o.night.setVisible(!!sim.dark); if (sim.dark) o.night.setPosition(X(sim.hero.x), Y(sim.hero.y)).setScale((P * 4.6) / 112);
      // Büyük Hokka: her doğru işte küçülür.
      o.hokka.setVisible(!!sim.hokka); o.hokkaGlow.setVisible(!!sim.hokka);
      if (sim.hokka) { const at = sim.map.ink, want = (P * 3.2 * sim.hokka) / o.hokka.width; o.hk = o.hk ? o.hk + (want - o.hk) * 0.04 : want; o.hokka.setPosition(X(cell(at.x)), Y(cell(at.y)) + P * 0.3).setScale(o.hk).setAngle(reduced ? 0 : Math.sin(now / 340) * 4); o.hokkaGlow.setPosition(X(cell(at.x)), Y(cell(at.y))).setScale((P * 6 * sim.hokka) / 256).setAlpha(0.35); }
      // Damla'nın birikintileri
      while (puddles.length < sim.puddles.length) puddles.push(sc.add.image(0, 0, 'dot').setTint(0x1c2f6b).setDepth(6));
      puddles.forEach((im, i) => { const q = sim.puddles[i]; im.setVisible(!!q); if (q) im.setPosition(X(cell(q.x)), Y(cell(q.y)) + P * 0.18).setDisplaySize(P * 0.9, P * 0.42).setAlpha(Math.min(0.85, (q.until - sim.elapsed) / 2000)); });
      const L = sim.lens; o.lens.setVisible(!!L); o.lensGlow.setVisible(!!L); if (L) { const b = reduced ? 0 : Math.sin(now / 300) * P * 0.07; o.lens.setPosition(X(cell(L.x)), Y(cell(L.y)) - P * 0.2 + b).setScale(o.k.lens); o.lensGlow.setPosition(X(cell(L.x)), Y(cell(L.y))).setScale((P * (3.6 + Math.sin(now / 240) * 0.3)) / 256).setAlpha(0.6); }
      if (!reduced) { for (const f of flames) f.setAlpha(0.3 + Math.sin(now / 130 + f.ph) * 0.035 + Math.sin(now / 57 + f.ph * 3) * 0.02); if (!low()) for (const s of crumbs.values()) s.setScale(s.base * (1 + Math.sin(now / 420 + s.ph) * 0.12)); }
    }
    function update(time, delta) {
      if (dead) return; tick(delta); if (sim && o.k) draw(time);
      if (auto && !low() && document.visibilityState === 'visible') { // çok yavaşsa hemen, biraz yavaşsa ölçtükten sonra hafif görüntü
        const now = performance.now(), d = Math.min(250, now - last); last = now; if (++frames > 6) slow += d;
        if (frames === 14 && slow / 8 > 90) setQuality('low', true); else if (frames === 160) { const avg = slow / 154; stats.push(+avg.toFixed(1)); if (stats.length > 20) stats.shift(); frames = 0; slow = 0; if (avg > 27) setQuality('low', true); }
      }
    }
    function setQuality(q, byAuto) { if (q === quality) return; quality = q; onQuality(q, !!byAuto); if (ready) window.dispatchEvent(new Event('resize')); }
    const burst = (e, n, x, y, tint) => { if (reduced) return; if (tint !== undefined) e.setParticleTint?.(tint); e.explode(low() ? Math.ceil(n / 3) : n, X(x), Y(y)); };
    const feel = (m, ms) => { mood = m; moodT = sc.time.now + ms; };
    const fx = {
      crumb(e) { const s = crumbs.get(e.x + ',' + e.y); if (s) { crumbs.delete(e.x + ',' + e.y); if (reduced) s.destroy(); else { s.setDepth(25); sc.tweens.add({ targets: s, y: s.y - P * 0.4, alpha: 0, scale: s.base * 1.9, duration: 220, onComplete: () => s.destroy() }); } } if (!low()) lit(e.x, e.y); if (e.n % 2) bite = sc.time.now + 110; },
      right(x, y) { (sim.beacons ||= []).push({ x, y }); beacon(x, y); feel('chew', 700); burst(o.bits, 26, x, y); burst(o.sparks, 34, x, y); segN += 1; if (segs[0]) segs.slice(0, segN).forEach((s, i) => sc.time.delayedCall(i * 60, () => { s.pop = 0.5; })); wave(x, y, 0xffd96b); },
      fly(x, y) { (sim.beacons ||= []).push({ x, y }); beacon(x, y); feel('joy', 900); burst(o.bits, 30, x, y); burst(o.sparks, 34, x, y); segN += 1; wave(x, y, 0x5ff0e0); if (!reduced) sc.cameras.main.shake(160, 0.004); },
      wrong() { feel('dizzy', 900); },
      caught(e) { o.ink.setParticleTint?.(INK[window.KE_MAZE.BLOTS[e.i].name]); burst(o.ink, 40, e.x, e.y); feel('dizzy', 1100); snap(); if (!reduced) sc.cameras.main.shake(200, 0.005); burst(o.sparks, 16, sim.hero.x, sim.hero.y); },
      lamp() { wave(sim.hero.x, sim.hero.y, 0xffe08a, 16); for (const g of sim.ghosts) if (g.state === 'out') burst(o.sparks, 14, g.x, g.y); },
      dash(e) { const g = sim.ghosts[e.i]; o.ink.setParticleTint?.(INK[window.KE_MAZE.BLOTS[e.i].name]); burst(o.ink, 14, g.x, g.y); },
      // Art arda doğru: kitaplar havalanır, rafların üstü ışır.
      shine(n) { for (let i = 0; i < Math.min(10, 3 * n); i++) { const x = 16 + ((i * 97) % (sim.W * 16 - 32)), y = 16 + ((i * 53) % (sim.H * 16 - 32)); if (!low()) lit(Math.floor(x / 16), Math.floor(y / 16)); sc.time.delayedCall(reduced ? 0 : i * 90, () => burst(o.bits, 9, x, y)); } },
      friend() {
        for (const g of sim.ghosts) if (g.state === 'out') { burst(o.ink, 18, g.x, g.y); g.state = 'house'; g.x = cell(sim.map.ink.x); g.y = cell(sim.map.ink.y); g.since = sim.elapsed; }
        if (reduced) return; const im = sc.add.image(ox - P, oy + P * 4, 'baykus').setDepth(40); im.setScale((P * 3) / im.width);
        sc.tweens.add({ targets: im, x: ox + P * (sim.W + 1), duration: 1900, ease: 'Sine.InOut', onUpdate: (tw) => { im.y = oy + P * (4 - Math.sin(tw.progress * Math.PI) * 2 + Math.sin(tw.progress * 25) * 0.15); }, onComplete: () => im.destroy() });
      },
      lens() { wave(sim.hero.x, sim.hero.y, 0x5ff0e0, 14); feel('joy', 900); queueMicrotask(() => { for (const g of sim.flyers) burst(o.sparks, 14, g.x, g.y); }); },
      win() { feel('joy', 4000); light = Math.max(light, 0.9); if (!reduced) for (let i = 0; i < 6; i++) sc.time.delayedCall(i * 180, () => burst(o.bits, 12, 30 + Math.random() * 270, 20 + Math.random() * 90)); },
    };
    function wave(x, y, tint, size = 8) { if (reduced) return; const r = o.ring.setVisible(true).setTint(tint).setPosition(X(x), Y(y)).setAlpha(0.9).setScale(0.1); sc.tweens.killTweensOf(r); sc.tweens.add({ targets: r, scale: (P * size) / 256, alpha: 0, duration: 700, ease: 'Cubic.Out', onComplete: () => r.setVisible(false) }); }
    const game = new Phaser.Game({ type: Phaser.AUTO, parent, width: innerWidth, height: innerHeight, backgroundColor: '#0a1128', banner: false, audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false, gamepad: false }, scale: { mode: Phaser.Scale.NONE }, render: { antialias: true, powerPreference: 'high-performance' }, scene: { preload, create, update } });
    return { resize, bind, rebake: () => { bake(); dress(); }, fx: (n, ...a) => { if (ready && sim && o.k) fx[n]?.(...a); }, quality: (q) => { auto = q === 'auto'; frames = slow = 0; setQuality(q === 'low' ? 'low' : 'high'); }, get ready() { return ready; }, info: () => ({ quality, dpr, stats, renderer: game.renderer?.type }), snap };
  };
})();
