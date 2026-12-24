// Kristal Madeni — görünüm (Phaser 4.3, MIT). Yalnız çizer ve canlandırır; kural bilmez, durumu değiştirmez.
// Hareket, patlama, düşme ve parçacık düzeni Phaser "Match 3" örneğinden uyarlandı (Board.js, Gem.js, Preloader.js; © Phaser Studio Inc., MIT).
(() => {
  'use strict';
  const COLOR = [0xffb52e, 0x2fd6c3, 0xff5d5d, 0x4fa8ff, 0x8ee04a, 0xc07bff, 0xff8a3c];
  const FONT = '"Atkinson Hyperlegible Next", "Trebuchet MS", sans-serif', TEX = 208, OK = 0x8ff0a4, NO = 0xffc14d;
  const LAMP = { idle: [.6, .1], point: [.43, .1], joy: [.52, .1], think: [.49, .1] };

  function create({ R, reduced, fast, snd, quality = 'auto', onQuality }) {
    const $ = (id) => document.getElementById(id), rect = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
    let sc, S = null, token = 0, busy = false, light = quality === 'light', taskKey = '', gems = new Map(), strip = [], over = [], temp = new Set(), wallImgs = [];
    let hero, glow, bg, shade, sparks, dust, frame, fxg, selRing, cart, slots = [], pose = 'idle', kick = 0, slow = [], ready;
    const dpr = () => (light ? 1 : Math.min(2, window.devicePixelRatio || 1)), T = (ms) => (reduced ? ms * .35 : ms);
    const whenReady = new Promise((ok) => { ready = ok; });

    class Mine extends Phaser.Scene {
      constructor() { super('Mine'); }
      preload() {
        this.load.setPath('assets/img/');
        for (const k of ['cave', 'shaft', 'tunnel', 'cart', 'drill', 'plank', 'bat1', 'bat2', 'idle', 'point', 'joy', 'think', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']) this.load.image(k, k + '.webp');
      }
      create() {
        sc = this; const c = this.cameras.main; c.setOrigin(0, 0).setZoom(dpr());
        soft('dot', 64); spark(); beamTex();
        bg = this.add.image(0, 0, 'cave').setOrigin(.5); shade = this.add.rectangle(0, 0, 10, 10, 0x070718, .5).setOrigin(0).setDepth(1);
        frame = this.add.graphics().setDepth(3); fxg = this.add.graphics().setDepth(9);
        selRing = this.add.graphics().setDepth(8);
        glow = this.add.image(0, 0, 'dot').setBlendMode('ADD').setTint(0xffe9a8).setDepth(13);
        hero = this.add.image(0, 0, 'idle').setOrigin(.5, 1).setDepth(12);
        sparks = this.add.particles(0, 0, 'spark', { speed: { min: 60, max: 230 }, angle: { min: 0, max: 360 }, scale: { start: 1.1, end: 0 }, alpha: { start: 1, end: 0 }, rotate: { min: 0, max: 180 }, gravityY: 260, lifespan: 520, blendMode: 'ADD', emitting: false }).setDepth(16);
        dust = this.add.particles(0, 0, 'dot', { x: { min: 0, max: innerWidth }, y: { min: 0, max: innerHeight }, speedX: { min: -8, max: 8 }, speedY: { min: -14, max: -3 }, scale: { min: .04, max: .13 }, alpha: { start: 0, end: .5, ease: (t) => Math.sin(t * Math.PI) }, lifespan: 6000, frequency: 260, tint: [0xffe0a0, 0x7ff0e8, 0xc9a0ff], blendMode: 'ADD' }).setDepth(2);
        if (light || reduced) dust.stop();
        ready();
      }
      update(t, dt) {
        const k = reduced ? 0 : Math.sin(t / 420); kick *= .9;
        if (hero.base) { hero.setScale(hero.base * (1 - k * .008 + kick * .1), hero.base * (1 + k * .014 - kick * .13)); const f = LAMP[pose]; glow.setPosition(hero.x + (f[0] - .5) * hero.displayWidth, hero.y - hero.displayHeight * (1 - f[1])).setScale(1.5 + (reduced ? 0 : Math.sin(t / 90) * .04 + Math.sin(t / 37) * .03)).setAlpha(.75); }
        const p = reduced ? .8 : .55 + .45 * Math.sin(t / 190); selRing.setAlpha(p);
        for (const g of gems.values()) if (g.hot) g.img.setScale(g.s * (1 + .06 * (reduced ? 0 : Math.sin(t / 170))));
        if (quality === 'auto' && !light && t > 2500) { slow.push(dt); if (slow.length > 90) { const m = slow.sort((a, b) => a - b)[45]; slow = []; if (m > 27) setQuality('light', true); } }
      }
    }
    const canvasTex = (key, w, h, draw) => { if (sc.textures.exists(key)) return key; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); sc.textures.addCanvas(key, c); return key; };
    function soft(key, r) { canvasTex(key, r * 2, r * 2, (x) => { const g = x.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); }); }
    function spark() { canvasTex('spark', 14, 14, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(7, 0); x.lineTo(14, 7); x.lineTo(7, 14); x.lineTo(0, 7); x.fill(); }); }
    function beamTex() { canvasTex('ray', 256, 64, (x) => { const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(1, 'rgba(255,225,140,.1)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 26); x.lineTo(256, 0); x.lineTo(256, 64); x.lineTo(0, 38); x.fill(); }); }
    // Şekil terimi: köşeden iki kola büyüyen L. Sayı yazılmaz; taşlar sayılır.
    function figure(x, n, cx, cy, box) {
      const up = Math.floor(n / 2), side = n - 1 - up, m = Math.max(up, side) + 1, u = Math.min(box / m, box * .24), w = u * m, X = cx - w / 2, Y = cy + w / 2;
      const stone = (i, j, pad, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(X + i * u + pad, Y - (j + 1) * u + pad, u - 2 * pad, u - 2 * pad, u * .24); x.fill(); };
      for (const [pad, col] of [[-5, 'rgba(16,14,44,.92)'], [2.5, '#fff']]) { for (let j = 0; j <= up; j++) stone(0, j, pad, col); for (let i = 1; i <= side; i++) stone(i, 0, pad, col); }  // koyu kenar + aralık: küçük ekranda da sayılır
    }
    // Tahtadaki kristal: aynı taşlar üçerli sıralarda. L kollarının eşitliği doğru terimi sayılmadan ele veriyordu; hem de taşlar burada daha iri.
    function heap(x, n, cx, cy, box) {
      const rows = Math.ceil(n / 3), u = box * .25, Y = cy + rows * u / 2;
      for (const [pad, col] of [[-5, 'rgba(16,14,44,.92)'], [3, '#fff']]) for (let i = 0; i < n; i++) { x.fillStyle = col; x.beginPath(); x.roundRect(cx - 1.5 * u + (i % 3) * u + pad, Y - (Math.floor(i / 3) + 1) * u + pad, u - 2 * pad, u - 2 * pad, u * .24); x.fill(); }
    }
    function gemTex(v, kind, fig, dark) {
      return canvasTex(`gem-${kind}-${fig ? (fig === 'heap' ? 'h' : 'f') : ''}${v}${dark ? 'd' : ''}`, TEX, TEX, (x) => {
        const im = sc.textures.get('g' + kind).getSourceImage(), k = (TEX - 8) / Math.max(im.width, im.height), dy = [0, 0, 0, 0, -12, 8, 0][kind];
        if (dark) x.filter = 'brightness(.32) saturate(.35)';
        x.drawImage(im, TEX / 2 - im.width * k / 2, TEX / 2 - im.height * k / 2, im.width * k, im.height * k); x.filter = 'none';
        if (fig && v !== '?') return (fig === 'heap' ? heap : figure)(x, v, TEX / 2, TEX / 2 + dy, TEX * .74);
        const s = String(v); x.font = `600 ${s.length > 2 ? 72 : 96}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 15; x.strokeStyle = 'rgba(16,14,44,.86)'; x.strokeText(s, TEX / 2, TEX / 2 + 6 + dy); x.fillStyle = dark ? '#aeb4d8' : '#fff'; x.fillText(s, TEX / 2, TEX / 2 + 6 + dy);
      });
    }
    const label = (x, y, s, size = 20, color = '#fff', depth = 14) => sc.add.text(x, y, s, { fontFamily: FONT, fontSize: size + 'px', color, fontStyle: '600', stroke: '#14122c', strokeThickness: 5 }).setOrigin(.5).setResolution(dpr()).setDepth(depth);
    function pill(x, y, s, good, list = strip) {
      const g = sc.add.graphics().setDepth(14), t = sc.add.text(x, y, s, { fontFamily: FONT, fontSize: '20px', color: '#1a1638', fontStyle: '600' }).setOrigin(.5).setResolution(dpr()).setDepth(15), w = Math.max(38, t.width + 18);
      g.fillStyle(0x14122c, 1).fillRoundedRect(x - w / 2 - 2, y - 17, w + 4, 34, 17).fillStyle(good === null ? 0xd9dcf5 : good ? OK : NO, 1).fillRoundedRect(x - w / 2, y - 15, w, 30, 15); list.push(g, t); return [g, t];
    }

    // ---- ölçüler: yerleşimi DOM kurar, tuval onu izler
    const B = () => { const b = rect($('board')), s = Math.floor(Math.min((b.w - 16) / R.COLS, (b.h - 16) / R.ROWS)); return { s, x: b.x + (b.w - s * R.COLS) / 2, y: b.y + (b.h - s * R.ROWS) / 2, b }; };
    const cell = (r, c, g = B()) => ({ x: g.x + (c + .5) * g.s, y: g.y + (r + .5) * g.s });
    function resize() {
      if (!sc) return; const z = dpr(); game.scale.setZoom(1 / z); game.scale.resize(innerWidth * z, innerHeight * z); sc.cameras.main.setZoom(z); finish(); if (S) sync(S);
    }
    function place() {
      const W = innerWidth, H = innerHeight; bg.setPosition(W / 2, H / 2).setScale(Math.max(W / bg.width, H / bg.height)); shade.setSize(W, H);
      const h = rect($('hero')); if (h.h > 84) { hero.setVisible(true); glow.setVisible(true); hero.base = Math.min((h.h - 4) / hero.height, (h.w - 10) / hero.width); hero.setPosition(h.x + h.w / 2, h.y + h.h).setScale(hero.base); } else { hero.setVisible(false); glow.setVisible(false); hero.base = 0; }
    }
    const setPose = (p) => { if (pose !== p) { pose = p; hero.setTexture(p); kick = 1; } };

    function clearList(l) { for (const o of l) o.destroy(); l.length = 0; }
    function drawStrip() {
      clearList(strip); slots = []; cart = null; const v = S.tasks[S.ti], k = R.level(S).kind, b = rect($('strip')); if (k === 'tunnel' || S.step === 'end') return;
      const well = k === 'well', n = well ? 5 : R.SHOWN + v.goal, right = well ? 20 : Math.min(230, b.w * .22), size = Math.min(b.h * (well ? .62 : .7), (b.w - right - 20) / n * .62), step = (b.w - right - 20 - size) / (n - 1), y = b.y + (well ? size / 2 + 6 : b.h / 2 - 6);
      const g = sc.add.graphics().setDepth(4); strip.push(g);
      g.fillStyle(0x100e28, .72).fillRoundedRect(b.x, b.y, b.w, b.h, 20).lineStyle(2, 0xffc766, .35).strokeRoundedRect(b.x, b.y, b.w, b.h, 20);
      if (!well) { g.lineStyle(5, 0x8b6a45, 1).lineBetween(b.x + 14, b.y + b.h - 13, b.x + b.w - 14, b.y + b.h - 13); for (let x = b.x + 24; x < b.x + b.w - 20; x += 34) g.lineStyle(6, 0x4d3b2c, 1).lineBetween(x, b.y + b.h - 8, x + 16, b.y + b.h - 8); }
      const vv = { op: '+', ...v };
      for (let i = 0; i < n; i++) {
        const x = b.x + 14 + size / 2 + i * step, val = R.term(vv, i), known = i < R.SHOWN || (!well && S.lit[i - R.SHOWN]), kind = well ? (i + v.a) % 7 : v.gem[val];
        if (well && i === 3) { strip.push(label(x, y, '…', 34, '#cfd4ff')); slots.push({ x, y, size }); continue; }
        const done = well && i === 4 && S.step === 'cleared', im = sc.add.image(x, y, gemTex(known ? val : done ? v.ans : '?', known || done ? kind : 3, v.fig, !known && !done)).setDepth(5); im.setScale(size / TEX); strip.push(im); slots.push({ x, y, size, im });
        if (known && i >= R.SHOWN || done) strip.push(sc.add.image(x, y, 'dot').setBlendMode('ADD').setTint(0xffe9a8).setDepth(4).setScale(size / 64).setAlpha(.55));
        if (well) { const o = i === 4 ? v.k : i + 1; strip.push(label(x, b.y + b.h - 17, `${o}. kristal`, 19, i === 4 ? '#ffd873' : '#e8eaff')); }
      }
      const gap = (i) => ({ x: (slots[i].x + slots[i + 1].x) / 2, y });
      const rule = (i) => (v.op === '×' ? '×' + v.n : '+' + v.n), diff = (i) => '+' + (R.term(vv, i + 1) - R.term(vv, i)), told = ['mine', 'cleared'].includes(S.step);
      if (well) { const show = S.ti === 0 || S.hint || S.step === 'cleared'; for (let i = 0; i < 2; i++) pill(gap(i).x, y, show ? '+' + v.n : '?', show ? true : null); if (show) pill((slots[3].x + slots[4].x) / 2, y, `${v.k - 1} adım`, null); }
      else for (let i = 0; i + 1 < n; i++) {
        const p = gap(i), lit = i + 1 < R.SHOWN || S.lit[i + 1 - R.SHOWN];
        if (S.beam && i < 2) { const l = S.beam.links[i], first = S.beam.links.findIndex((q) => !q.ok); if (i <= first || first < 0) pill(p.x, p.y, l.ok ? '✓' : `${l.got}?`, l.ok); else pill(p.x, p.y, '?', null); }
        else if (told && lit) pill(p.x, p.y, rule(i), true);
        else if (i < 2) { const show = S.li === 0 || S.hint; pill(p.x, p.y, show ? diff(i) : '?', show ? true : null); }
      }
      if (!well) {
        const cw = Math.min(right - 24, b.h * 1.25), cx = b.x + b.w - 16 - cw / 2, cy = b.y + b.h - 12, h = cw * sc.textures.get('cart').getSourceImage().height / sc.textures.get('cart').getSourceImage().width; cart = { x: cx, y: cy - h * .75 };
        const N = Math.min(12, S.cargo || 0); for (let i = 0; i < N; i++) { const im = sc.add.image(cx + ((i % 5) - 2) * cw * .145 + (i > 4 ? cw * .05 : 0), cy - h * .82 - Math.floor(i / 5) * cw * .1, 'g' + ((i * 3 + S.ti) % 7)).setDepth(5).setAngle(i * 37); im.setScale(cw * .2 / im.width); strip.push(im); }
        strip.push(sc.add.image(cx, cy, 'cart').setOrigin(.5, 1).setDisplaySize(cw, h).setDepth(6), label(cx, cy - h * .46, `${Math.min(S.cargo, v.load)}/${v.load}`, 22, '#fff', 7));
      }
    }
    function drawBoard() {
      frame.clear(); fxg.clear(); selRing.clear(); clearList(over); clearList(wallImgs); const kind = R.level(S).kind, want = kind === 'vein' ? 'cave' : kind === 'well' ? 'shaft' : 'tunnel';
      if (bg.texture.key !== want) { bg.setTexture(want); place(); }
      shade.setFillStyle(0x070718, .42 * (1 - Math.min(1, R.progress(S)))); $('board').dataset.kind = kind;
      if (S.step === 'end' || kind !== 'vein' || !S.grid) { for (const g of gems.values()) g.img.destroy(); gems.clear(); }
      if (S.step === 'end') return;
      if (kind === 'vein') vein(); else if (kind === 'well') well(); else tunnel();
    }
    function board() {
      const g = B(), w = g.s * R.COLS, h = g.s * R.ROWS;
      frame.fillStyle(0x0c0a22, .78).fillRoundedRect(g.x - 9, g.y - 9, w + 18, h + 18, 22).lineStyle(3, 0xffc766, .55).strokeRoundedRect(g.x - 9, g.y - 9, w + 18, h + 18, 22);
      for (let r = 0; r < R.ROWS; r++) for (let c = 0; c < R.COLS; c++) frame.fillStyle((r + c) % 2 ? 0x2b2a63 : 0x23224f, .62).fillRoundedRect(g.x + c * g.s + 2, g.y + r * g.s + 2, g.s - 4, g.s - 4, 12);
      return g;
    }
    function spawn(id, v, x, y, size) { const t = S.tasks[S.ti], img = sc.add.image(x, y, gemTex(v, t.gem[v], t.fig && 'heap')).setDepth(5), s = (size - 8) / TEX; img.setScale(s); const o = { img, v, s, kind: t.gem[v] }; gems.set(id, o); return o; }
    function vein() {
      const g = board(), live = new Set(); S.grid.forEach((row, r) => row.forEach((q, c) => {
        live.add(q.id); const p = cell(r, c, g); let o = gems.get(q.id); if (o && (o.v !== q.v || o.kind !== S.tasks[S.ti].gem[q.v])) { o.img.destroy(); o = null; } if (!o) o = spawn(q.id, q.v, p.x, p.y, g.s);
        o.s = (g.s - 8) / TEX; o.hot = false; o.img.setPosition(p.x, p.y).setScale(o.s).setAlpha(1).setAngle(0).setDepth(5).clearTint();
      }));
      for (const [id, o] of gems) if (!live.has(id)) { o.img.destroy(); gems.delete(id); }
      const ring = (p, col) => { const q = cell(p[0], p[1], g); selRing.lineStyle(5, col, 1).strokeRoundedRect(q.x - g.s / 2 + 3, q.y - g.s / 2 + 3, g.s - 6, g.s - 6, 14); };
      if (S.sel && S.step === 'mine') { ring(S.sel, 0xffe45e); const o = gems.get(S.grid[S.sel[0]][S.sel[1]].id); o.hot = true; o.img.setDepth(7); }
      if (S.point && S.step === 'mine') for (const p of S.point) { ring(p, 0x7ff5ff); gems.get(S.grid[p[0]][p[1]].id).hot = true; }
      if (S.bad) trace(S.bad, g);
    }
    // Yanlış dizide aradaki fark, tahtada göründüğü yerde kalır: takas edilmiş hâliyle küçük kristaller ve oklar.
    function trace(bad, g) {
      const a = cell(...bad.cells[0], g), z = cell(...bad.cells[2], g), hor = bad.cells[0][0] === bad.cells[2][0], s = g.s, pad = s * .5;
      fxg.fillStyle(0x100d2b, .93).fillRoundedRect(a.x - pad, a.y - pad, z.x - a.x + 2 * pad, z.y - a.y + 2 * pad, 16).lineStyle(3, NO, 1).strokeRoundedRect(a.x - pad, a.y - pad, z.x - a.x + 2 * pad, z.y - a.y + 2 * pad, 16);
      const t = S.tasks[S.ti]; bad.cells.forEach((q, i) => { const p = cell(...q, g), im = sc.add.image(p.x, p.y, gemTex(bad.vals[i], t.gem[bad.vals[i]], t.fig && 'heap')).setDepth(10); im.setScale(s * .66 / TEX); over.push(im); });
      bad.links.forEach((l, i) => { const p = cell(...bad.cells[i], g), q = cell(...bad.cells[i + 1], g); pill((p.x + q.x) / 2, (p.y + q.y) / 2 - (hor ? s * .3 : 0), l.t, l.ok, over); });
    }

    // ---- derin sondaj: cetvel gerçek sayı doğrusudur
    const ruler = () => { const b = rect($('board')), v = S.tasks[S.ti], top = b.y + 116, max = Math.max(...v.opts) + 1; return { x: b.x + b.w * .15, top, h: b.h - 142, y: (x) => top + (x - v.a) / (max - v.a) * (b.h - 142), b, v }; };
    let drill;
    function well() {
      const q = ruler(), v = q.v; frame.fillStyle(0x0c0a22, .6).fillRoundedRect(q.b.x, q.b.y, q.b.w * .3, q.b.h, 20).lineStyle(8, 0x5a4634, 1).lineBetween(q.x, q.top, q.x, q.top + q.h);
      drill = sc.add.image(q.x, q.top, 'drill').setOrigin(.5, .96).setDepth(11); drill.setScale(Math.min(74, q.b.w * .1) / drill.width); over.push(drill);
      const tick = (y, s, col, tc) => { frame.lineStyle(4, col, 1).lineBetween(q.x - 14, y, q.x + 14, y); if (s) over.push(label(q.x + 20, y, s, 18, tc).setOrigin(0, .5)); }, on = S.step === 'cleared';
      if (on) for (let i = 0; i < v.k; i++) tick(q.y(v.a + v.n * i), i === v.k - 1 || i === 0 ? `${i + 1}.` : '', OK, '#b9ffc6'); else if (S.ti === 0) [0, 1, 2].forEach((i) => tick(q.y(v.a + v.n * i), `${i + 1}.`, 0xcfd4ff, '#e8eaff'));
      for (const x of v.tried) { const k = (x - v.a) / v.n, t = Number.isInteger(k) && k >= 0; tick(q.y(x), t ? `${k + 1}. → ${x}` : `${x} yok`, NO, '#ffd873'); }
      if (on) drill.y = q.y(v.ans);
      document.querySelectorAll('#cells [data-spot]').forEach((e) => {
        const i = Number(e.dataset.spot), p = rect(e), x = v.opts[i], tried = v.tried.includes(x), win = on && x === v.ans, im = sc.add.image(p.x + p.w / 2, p.y + p.h / 2, gemTex(x, (i * 3 + v.a) % 7, false, tried || (on && !win))).setDepth(5);
        im.setScale(Math.min(p.w, p.h) * .96 / TEX); im.setAngle(0); wallImgs[i] = im;
        if (win) over.push(sc.add.image(im.x, im.y, 'dot').setBlendMode('ADD').setTint(0xffe9a8).setScale(p.h / 50).setDepth(4), label(im.x, im.y + Math.min(p.w, p.h) * .5 + 14, `${v.k}. kristal`, 20, '#ffd873'));
        else if (tried) { const k = (x - v.a) / v.n; over.push(label(im.x, im.y + Math.min(p.w, p.h) * .5 + 14, Number.isInteger(k) && k >= 0 ? `${k + 1}. kristal` : 'dizide yok', 18, '#ffd873')); }
      });
    }

    // ---- tünel: her kalas tek tek çizilir; bölme sayısı arttıkça ortak kalas bir kez sayılır
    function sides(shape, i, u, X, Y) {
      const L = (a, b, c, d) => [X + a * u, Y - b * u, X + c * u, Y - d * u];
      if (shape === 'triangle') { const h = .87, p = (j) => [j / 2, j % 2 ? h : 0], e = (a, b) => L(...p(a), ...p(b)); return i ? [e(i + 1, i + 2), e(i, i + 2)] : [e(0, 1), e(1, 2), e(0, 2)]; }
      if (shape === 'square') return [...(i ? [] : [L(0, 0, 0, 1)]), L(i, 1, i + 1, 1), L(i + 1, 0, i + 1, 1), L(i, 0, i + 1, 0)];
      if (shape === 'house') return [...(i ? [] : [L(0, 0, 0, .8)]), L(i, .8, i + .5, 1.25), L(i + .5, 1.25, i + 1, .8), L(i + 1, 0, i + 1, .8), L(i, 0, i + 1, 0)];
      return [...(i ? [] : [L(0, .29, 0, .87)]), L(i, .87, i + .5, 1.16), L(i + .5, 1.16, i + 1, .87), L(i + 1, .29, i + 1, .87), L(i, .29, i + .5, 0), L(i + .5, 0, i + 1, .29)];
    }
    const span = { triangle: (k) => (k + 1) / 2, square: (k) => k, house: (k) => k, hex: (k) => k }, tall = { triangle: .87, square: 1, house: 1.25, hex: 1.16 };
    const plank = ([a, b, c, d], u, list) => { const im = sc.add.image((a + c) / 2, (b + d) / 2, 'plank').setDepth(6), l = Math.hypot(c - a, d - b); im.setDisplaySize(l + u * .06, Math.max(7, u * .15)).setRotation(Math.atan2(d - b, c - a)); list.push(im); return im; };
    const hall = () => { const b = rect($('board')), v = S.tasks[S.ti], top = b.h * .4, u = Math.min((b.w - 60) / span[v.shape](v.k), (b.h - top - 92) / tall[v.shape]); return { b, v, top, u, x: b.x + (b.w - u * span[v.shape](v.k)) / 2, y: b.y + b.h - 44 }; };
    function tunnel() {
      const q = hall(), v = q.v, b = q.b; frame.fillStyle(0x0c0a22, .74).fillRoundedRect(b.x, b.y, b.w, q.top - 8, 20).fillStyle(0x0c0a22, .55).fillRoundedRect(b.x, b.y + q.top, b.w, b.h - q.top, 20).lineStyle(6, 0x6b5540, 1).lineBetween(b.x + 14, q.y + 7, b.x + b.w - 14, q.y + 7);
      const u = Math.min((b.w * .3) / span[v.shape](3), (q.top - 64) / tall[v.shape]);
      [1, 2, 3].forEach((n) => { const cx = b.x + b.w * (n - .5) / 3; for (let i = 0; i < n; i++) for (const s of sides(v.shape, i, u, cx - span[v.shape](n) * u / 2, b.y + q.top - 48)) plank(s, u, over); over.push(label(cx, b.y + q.top - 28, `${n} bölme`, 19, '#e8eaff')); });
      const built = S.built?.full || 0; for (let i = 0; i < built; i++) for (const s of sides(v.shape, i, q.u, q.x, q.y)) plank(s, q.u, over);
      const mid = (i) => q.x + q.u * (v.shape === 'triangle' ? (i + 1) / 2 : i + .5); for (let i = 0; i < v.k; i++) over.push(label(mid(i), q.y + 24, String(i + 1), 18, i < built ? '#b9ffc6' : '#aeb4d8'));
      if (S.built) { if (built < v.k) for (let i = built; i < v.k; i++) { fxg.lineStyle(3, NO, .55); for (const s of sides(v.shape, i, q.u, q.x, q.y)) fxg.lineBetween(...s); } pile(S.built.left, q); }
    }
    function pile(n, q) { if (!n) return; const y = q.b.y + q.top + 26, w = 46; for (let i = 0; i < n; i++) plank([q.b.x + 22 + (i % 12) * 12, y + Math.floor(i / 12) * 8, q.b.x + 22 + (i % 12) * 12 + w, y + Math.floor(i / 12) * 8], 60, over); over.push(label(q.b.x + Math.min(12, n) * 12 + 120, y + 2, `${n} kalas arttı`, 20, '#ffd873')); }

    function sync(s) {
      S = s; if (!sc) return; const key = `${R.phase(S)}:${S.visits[R.phase(S)]}:${S.ti}`, fresh = key !== taskKey && !busy; taskKey = key;
      place(); drawBoard(); drawStrip(); setPose(['cleared', 'end'].includes(S.step) ? 'joy' : S.bad || S.beam || S.note?.err || S.built?.err ? 'think' : S.step === 'mine' ? 'point' : 'idle');
      if (fresh && !fast && S.grid && S.step !== 'end') { drop(); batFly(); }
    }

    // ---- canlandırma
    const tween = (o) => { if (o.targets) sc.tweens.add({ ...o, duration: T(o.duration), delay: T(o.delay || 0) }); };
    const wait = (ms) => new Promise((ok) => sc.time.delayedCall(T(ms), ok));
    const hold = (o) => { temp.add(o); return o; }, drop1 = (o) => { temp.delete(o); o.destroy(); };
    const burst = (x, y, kind, n) => { if (reduced) return; sparks.setParticleTint(COLOR[kind]); sparks.explode(light ? Math.ceil(n / 3) : n, x, y); };
    function float(x, y, s, size = 26, col = '#fff') { const t = hold(label(x, y, s, size, col, 18)); t.setScale(.5); tween({ targets: t, scale: 1, duration: 160, ease: 'Back.easeOut' }); sc.tweens.add({ targets: t, y: y - 52, alpha: 0, delay: 520, duration: 520, ease: 'Quad.easeIn', onComplete: () => drop1(t) }); }
    function drop() {
      if (reduced) return; const g = B(); S.grid.forEach((row, r) => row.forEach((q, c) => { const o = gems.get(q.id), y = o.img.y; o.img.y = y - g.s * 2.4 - r * 14; o.img.alpha = 0; tween({ targets: o.img, y, alpha: { value: 1, duration: 160 }, duration: 380 + r * 25, delay: c * 24 + (R.ROWS - r) * 18, ease: 'Bounce.easeOut' }); }));
      sc.time.delayedCall(330, () => snd('land'));
    }
    function batFly() {
      if (reduced) return; const b = rect($('board')), im = hold(sc.add.image(b.x + b.w + 80, b.y + 50, 'bat1').setDepth(17)), s = Math.min(130, b.h * .24) / im.width; im.setScale(s);
      sc.tweens.add({ targets: im, x: b.x - 60, duration: 1500, ease: 'Sine.easeInOut', onUpdate: (t) => { im.y = b.y + 60 + Math.sin(t.progress * 9) * 26; im.setScale(s, s * (1 + .12 * Math.sin(t.progress * 60))); if (t.progress > .55) im.setTexture('bat2'); }, onComplete: () => drop1(im) });
    }
    const atCell = (p) => { const g = B(); let best = null, d = 1e9; const q = cell(p[0], p[1], g); for (const o of gems.values()) { const e = Math.hypot(o.img.x - q.x, o.img.y - q.y); if (e < d) { d = e; best = o; } } return best; };
    const steps = {
      async swap(f) {
        const A = atCell(f.a), Z = atCell(f.b), g = B(), a = cell(...f.a, g), b = cell(...f.b, g); snd('slide'); A.img.setDepth(7);
        tween({ targets: A.img, x: b.x, y: b.y, duration: 170, ease: 'Quad.easeOut' }); tween({ targets: Z.img, x: a.x, y: a.y, duration: 170, ease: 'Quad.easeOut' });
        for (const o of [A, Z]) tween({ targets: o.img, scaleX: o.s * 1.12, scaleY: o.s * .9, duration: 85, yoyo: true }); await wait(190);
      },
      async back(f) {
        setPose('think'); snd('back'); trace(f, B()); await wait(420);
        const A = atCell(f.a), Z = atCell(f.b), a = cell(...f.a), b = cell(...f.b); tween({ targets: A.img, x: b.x, y: b.y, duration: 220, ease: 'Back.easeInOut' }); tween({ targets: Z.img, x: a.x, y: a.y, duration: 220, ease: 'Back.easeInOut' }); await wait(240);
      },
      async clear(f) {
        const my = token, g = B(), v = S.tasks[S.ti]; let k = 0; setPose('joy');
        for (const [ri, run] of f.runs.entries()) for (let i = 0; i < run.length; i++) {                   // ışık damarı sırayla dolaşır
          const o = atCell(run[i]); if (!o) continue; const p = cell(...run[i], g); tween({ targets: o.img, scale: o.s * 1.16, duration: 110, delay: k * 75, yoyo: true, ease: 'Sine.easeOut' });
          const h = hold(sc.add.image(p.x, p.y, 'dot').setBlendMode('ADD').setDepth(6).setAlpha(0).setScale(g.s / 48)); tween({ targets: h, alpha: .95, duration: 120, delay: k * 75 });
          if (i) { const q = cell(...run[i - 1], g), L = []; pill((p.x + q.x) / 2, (p.y + q.y) / 2, v.op === '×' ? '×' + v.n : '+' + v.n, true, L); L.forEach((x) => { hold(x).setAlpha(0); tween({ targets: x, alpha: 1, duration: 90, delay: k * 75 }); }); }
          k++;
        }
        await wait(k * 75 + 230); if (my !== token) return; snd('shine', { step: Math.min(4, f.combo - 1) });
        for (const h of [...temp]) if (h.depth === 6 || h.depth === 14 || h.depth === 15) drop1(h);
        let cx = 0, cy = 0; const lit = new Map(f.lit.map((l) => [`${l.r},${l.c}`, l.i])), cells = [...new Map(f.runs.flat().map((p) => [p.join(), p])).values()], out = cells.map((p) => [p, atCell(p)]);
        for (const [p, o] of out) {
          const q = cell(...p, g); cx += q.x; cy += q.y; burst(q.x, q.y, o.kind, 9); for (const [id, x] of gems) if (x === o) gems.delete(id);
          const im = hold(o.img).setDepth(17), i = lit.get(p.join()), to = i !== undefined ? slots[R.SHOWN + i] : cart; if (!to || (light && i === undefined)) { tween({ targets: im, scaleX: o.s * 1.25, scaleY: o.s * 1.25, alpha: 0, duration: 180, ease: 'Back.easeIn' }); continue; }
          sc.tweens.add({ targets: im, x: to.x, duration: T(520), ease: 'Sine.easeIn', onComplete: () => { if (i !== undefined) { burst(to.x, to.y, o.kind, 14); snd('lit', { step: i }); } if (temp.has(im)) drop1(im); } }); sc.tweens.add({ targets: im, y: to.y, scale: i !== undefined ? to.size / TEX : o.s * .3, duration: T(520), ease: 'Back.easeIn' });
        }
        float(cx / out.length, cy / out.length, f.combo > 1 ? `Zincir ×${f.combo}!  +${f.gain}` : `+${f.gain}`, f.combo > 1 ? 34 : 26, f.combo > 1 ? '#ffe45e' : '#fff'); if (f.combo > 1 && !reduced) sc.cameras.main.shake(140, .0022 * f.combo);
        await wait(210); if (my !== token) return; let far = 200;
        if (f.shake) { snd('rumble'); batFly(); for (const o of gems.values()) o.img.destroy(); gems.clear(); }
        f.grid.forEach((row, r) => row.forEach(([id, val], c) => {                                          // Board.collapseAndRefill
          const p = cell(r, c, g); let o = gems.get(id), ms; if (o) { const d = Math.round((p.y - o.img.y) / g.s); if (Math.abs(p.y - o.img.y) < 1) return; ms = 140 + d * 45; }
          else { o = spawn(id, val, p.x, p.y - g.s * 2.2, g.s); o.img.alpha = 0; tween({ targets: o.img, alpha: 1, duration: 140, delay: 60 }); ms = 330 + r * 30; }
          far = Math.max(far, ms); tween({ targets: o.img, y: p.y, duration: ms, ease: 'Bounce.easeOut' });
        }));
        sc.time.delayedCall(T(150), () => snd('land')); await wait(far + 60); if (my === token) drawStrip();
      },
      async beam(f) {
        const my = token, n = f.links.findIndex((l) => !l.ok), end = n < 0 ? 2 : n; snd('beam'); setPose('point');
        const ray = hold(sc.add.image(glow.x, glow.y, 'ray').setOrigin(0, .5).setBlendMode('ADD').setDepth(11).setAlpha(.8));
        for (let i = 0; i <= end + (n < 0 ? 0 : 1); i++) {
          const s = slots[i]; if (!s) break; const d = Math.hypot(s.x - ray.x, s.y - ray.y); ray.setRotation(Math.atan2(s.y - ray.y, s.x - ray.x)).setDisplaySize(d, 90);
          if (i && f.links[i - 1].ok) { burst(s.x, s.y, 0, 8); snd('hop', { rate: 1 + i * .15 }); tween({ targets: s.im, scale: s.size / TEX * 1.15, duration: 120, yoyo: true }); } else if (i) { ray.setTint(0xff9d5c); snd('back'); tween({ targets: ray, alpha: 0, duration: 380 }); tween({ targets: s.im, x: s.x + 5, duration: 45, yoyo: true, repeat: 4 }); }
          await wait(i ? 380 : 200); if (my !== token) return;
        }
        if (f.ok) snd('rule'); drop1(ray);
      },
      async drill(f) {
        const my = token, q = ruler(), stepMs = Math.max(90, 300 - f.path.length * 14); over.forEach((o) => { if (o === drill) o.y = q.top; }); const x = q.v.opts[f.i];
        for (let i = 0; i < f.path.length; i++) {
          const y = q.y(f.path[i]); if (i) { tween({ targets: drill, y, duration: stepMs, ease: 'Quad.easeIn' }); tween({ targets: drill, x: q.x + (i % 2 ? 9 : -9), duration: stepMs / 2, yoyo: true }); await wait(stepMs + 40); if (my !== token) return; }
          snd('hop', { rate: 1 + i * .05 }); burst(q.x, y, 0, 5); frame.lineStyle(4, OK, 1).lineBetween(q.x - 14, y, q.x + 14, y); if (S.ti === 0 && i < 3) continue;                       // ilk üç çentik cetvelde zaten yazılı
          const t = hold(label(q.x - 26, y, `${i + 1}.`, 18, '#b9ffc6').setOrigin(1, .5)); t.hop = true; t.setAlpha(i === f.path.length - 1 || i % 2 === 0 ? 1 : .0);
        }
        if (!f.on) { tween({ targets: drill, y: q.y(x), duration: 160 }); await wait(180); if (my !== token) return; }
        const im = wallImgs[f.i]; if (f.ok) { burst(im.x, im.y, 0, 26); snd('vein'); setPose('joy'); if (!reduced) sc.cameras.main.shake(160, .004); } else { snd('back'); setPose('think'); tween({ targets: im, angle: 7, duration: 60, yoyo: true, repeat: 3 }); }
        await wait(420);
      },
      async build(f) {
        const my = token, q = hall(); clearList(over); clearList(strip); fxg.clear(); const keep = S.built; S.built = null; tunnel(); S.built = keep; let k = 0;
        for (let i = 0; i < f.full; i++) for (const s of sides(q.v.shape, i, q.u, q.x, q.y)) { const im = plank(s, q.u, over), y = im.y, r = im.rotation; if (reduced) continue; im.y = y - 150; im.alpha = 0; im.rotation = r + 1; sc.tweens.add({ targets: im, y, rotation: r, alpha: 1, duration: 220, delay: k * 38, ease: 'Back.easeOut' }); if (k % 2 === 0) sc.time.delayedCall(k * 38 + 150, () => my === token && snd('wood')); k++; }
        await wait(k * 38 + 320); if (my !== token) return; if (f.err) { snd('back'); setPose('think'); } else { snd('vein'); setPose('joy'); for (let i = 0; i < q.v.k; i++) burst(q.x + i * q.u, q.y - q.u * .5, i % 7, 8); await wait(300); }
      },
    };
    async function play(fx, s) {
      S = s; const my = ++token; if (!sc || fast) { busy = false; sync(s); return; }
      busy = true; document.documentElement.dataset.busy = '1'; fxg.clear(); selRing.clear(); clearList(over.filter((o) => o !== drill && R.level(S).kind === 'vein')); if (R.level(S).kind === 'vein') over = [];
      for (const o of gems.values()) { o.hot = false; }
      for (const f of fx) { await steps[f.k]?.(f); if (my !== token) return; }
      done();
    }
    function done() { busy = false; delete document.documentElement.dataset.busy; for (const o of [...temp]) if (o.type !== 'Text' || o.hop) drop1(o); sync(S); }
    function finish() { if (!busy) return; token++; sc.tweens.killAll(); for (const o of [...temp]) drop1(o); done(); }
    // Vagon dolu gider, yenisi gelir.
    function depart() { if (!sc || fast || reduced) return; snd('cart'); const b = rect($('strip')), im = hold(sc.add.image(b.x + b.w * .85, b.y + b.h - 12, 'cart').setOrigin(.5, 1).setDepth(17)); im.setScale(b.h * 1.2 / im.width); sc.tweens.add({ targets: im, x: innerWidth + 200, duration: 700, ease: 'Quad.easeIn', onComplete: () => drop1(im) }); }
    function party() { if (!sc || reduced || fast) return; for (let i = 0; i < 9; i++) sc.time.delayedCall(i * 170, () => burst(innerWidth * (.3 + .6 * Math.random()), innerHeight * (.2 + .4 * Math.random()), i % 7, 26)); }
    function setQuality(q, auto) { if (!auto) quality = q; const l = q === 'light'; if (l === light) return; light = l; slow = []; if (dust) l || reduced ? dust.stop() : dust.start(); resize(); onQuality?.(l); }

    const game = new Phaser.Game({
      type: Phaser.AUTO, parent: 'stage', width: innerWidth * dpr(), height: innerHeight * dpr(), backgroundColor: '#14122c', banner: false, disableContextMenu: true, audio: { noAudio: true },
      input: { mouse: false, touch: false, keyboard: false, gamepad: false }, scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr() }, render: { antialias: true, powerPreference: 'default' }, scene: Mine,
    });
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 120); });
    return { ready: whenReady, sync, play, finish, depart, party, resize, setQuality, busy: () => busy, isLight: () => light, forget: () => { taskKey = ''; }, game, sleep: (v) => (v ? game.loop.sleep() : game.loop.wake()) };
  }
  window.KRISTAL_VIEW = { create };
})();
