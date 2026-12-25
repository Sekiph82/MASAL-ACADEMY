// Görünüm: Phaser 4.3.0 çizer, Matter fiziği meyveleri yuvarlar ve sıkıştırır. KURAL YOK: temas hiçbir şeyi birleştirmez.
// Kasa, fizik seçenekleri ve doğuş "pop"u phaserjs/examples "Fruit Merge" kodundan (MIT) uyarlandı: FruitContainer.js, MergeSystem.js.
(() => {
  'use strict';
  const TINT = [0xe5402f, 0xff8a1f, 0xffd92e, 0x8ccf2f, 0x6b4bd8, 0xffa25c, 0x2f9e44, 0xeccb8a];
  window.SM_SAHNE = function ({ parent, reduced, onQuality, onFrame }) {
    let sc = null, ready = false, crate = { x: 0, y: 0, w: 600, h: 360 }, quality = 'high', auto = true, dpr = 1, frames = 0, slow = 0, last = 0, walls = [], stats = [];
    const nodes = new Map(), low = () => quality === 'low';
    const dur = (ms) => (reduced ? 0 : ms);

    function preload() { sc = this; this.load.image('market', 'assets/img/market.webp'); for (let i = 0; i < 8; i++) this.load.image('f' + i, `assets/img/fruit-${i}.webp`); }
    function soft(key, size, stops) { const t = sc.textures.createCanvas(key, size, size), c = t.getContext(), g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); for (const [a, b] of stops) g.addColorStop(a, b); c.fillStyle = g; c.fillRect(0, 0, size, size); t.refresh(); }
    let bg, box, front, juice, stars, air;
    function create() {
      soft('dot', 32, [[0, 'rgba(255,255,255,1)'], [0.65, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]);
      soft('glow', 256, [[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]);
      sc.cameras.main.setOrigin(0, 0);
      bg = sc.add.image(0, 0, 'market').setDepth(0);
      box = sc.add.graphics().setDepth(1); front = sc.add.graphics().setDepth(40);
      juice = sc.add.particles(0, 0, 'dot', { speed: { min: 80, max: 360 }, angle: { min: 0, max: 360 }, scale: { start: 0.85, end: 0 }, lifespan: 620, gravityY: 620, emitting: false }).setDepth(45);
      stars = sc.add.particles(0, 0, 'dot', { speed: { min: 20, max: 190 }, scale: { start: 0.45, end: 0 }, lifespan: 700, tint: 0xfff2a8, blendMode: 'ADD', emitting: false }).setDepth(46);
      // Sabah havasında süzülen ışık tozları.
      air = sc.add.particles(0, 0, 'dot', { x: { min: 0, max: 1400 }, y: { min: 0, max: 700 }, speedY: { min: -9, max: -2 }, speedX: { min: -6, max: 8 }, scale: { min: 0.1, max: 0.28 }, alpha: { start: 0.55, end: 0 }, lifespan: 6000, frequency: 380, tint: 0xfff3c4, blendMode: 'ADD' }).setDepth(2);
      if (reduced) air.stop();
      sc.matter.world.on('collisionstart', (event) => {
        for (const pair of event.pairs) for (const b of [pair.bodyA, pair.bodyB]) { const n = b.smNode; if (n && b.speed > 2.4) n.squash = Math.min(0.16, b.speed / 60); }
      });
      ready = true; draw(); for (const n of nodes.values()) build(n);
    }
    function draw() {
      if (!ready) return;
      const W = innerWidth, H = innerHeight;
      dpr = low() ? 1 : Math.min(2, window.devicePixelRatio || 1);
      sc.scale.resize(Math.round(W * dpr), Math.round(H * dpr)); const cv = sc.game.canvas; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      sc.cameras.main.setZoom(dpr);
      const s = Math.max(W / bg.width, H / bg.height); bg.setPosition(W / 2, H / 2).setScale(s);
      const { x, y, w, h } = crate;
      box.clear(); front.clear();
      // Arkası gölgeli, tahtaları aralıklı kasa: pazar aralardan görünür, meyveler öne çıkar.
      box.fillStyle(0x2c1605, 0.3); box.fillRoundedRect(x - 14, y + 12, w + 28, h + 10, 20);
      box.fillStyle(0x3d200b, 0.46); box.fillRoundedRect(x - 8, y - 4, w + 16, h + 8, 12);
      const planks = 5, ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const py = y + i * ph + ph * 0.2, th = ph * 0.6;
        box.fillStyle(i % 2 ? 0xb9783d : 0xc88a4b, 0.93); box.fillRoundedRect(x - 6, py, w + 12, th, 9);
        box.fillStyle(0xffe0ae, 0.35); box.fillRoundedRect(x - 2, py + 3, w + 4, 5, 3);
        box.fillStyle(0x6e3f1c, 0.45); box.fillRect(x + 30, py + th * 0.46, w * 0.34, 2); box.fillRect(x + w * 0.55, py + th * 0.68, w * 0.36, 2); box.fillEllipse(x + w * (0.18 + ((i * 37) % 60) / 100), py + th * 0.55, 16, 8);
        box.fillStyle(0x3d200b, 0.9); box.fillCircle(x + 20, py + th / 2, 4); box.fillCircle(x + w - 20, py + th / 2, 4);
      }
      for (const px of [x - 14, x + w - 2]) { front.fillStyle(0x9a5d2a, 1); front.fillRoundedRect(px, y - 14, 16, h + 26, 6); front.fillStyle(0xffffff, 0.18); front.fillRect(px + 3, y - 8, 3, h + 10); }
      front.fillStyle(0xb97a3c, 1); front.fillRoundedRect(x - 18, y + h - 4, w + 36, 18, 7); front.fillStyle(0xffffff, 0.22); front.fillRect(x - 10, y + h, w + 20, 3);
      for (const b of walls) sc.matter.world.remove(b);
      const opt = { isStatic: true, friction: 0.3, restitution: 0.1 }, T = 80;
      walls = [sc.matter.add.rectangle(x - T / 2 + 2, y + h / 2 - 200, T, h + 420, opt), sc.matter.add.rectangle(x + w + T / 2 - 2, y + h / 2 - 200, T, h + 420, opt), sc.matter.add.rectangle(x + w / 2, y + h - 4 + T / 2, w + 2 * T, T, opt)];
    }
    function build(n) {
      if (!ready || n.img) return;
      n.shadow = sc.add.image(n.x, n.y, 'dot').setTint(0x1d0e02).setAlpha(0.28).setDepth(3);
      n.glow = sc.add.image(n.x, n.y, 'glow').setBlendMode('ADD').setTint(0xfff1a0).setDepth(4).setVisible(false);
      n.img = sc.add.image(n.x, n.y, 'f' + n.sp).setDepth(10);
      n.img.setOrigin(0.5, 1 - n.img.width / 2 / n.img.height); n.base = (n.r * 2.05) / n.img.width; n.img.setScale(n.base * n.grow);
      if (n.physical) body(n);
    }
    function body(n) {
      n.body = sc.matter.add.circle(n.x, n.y, n.r, { isStatic: !!n.pinned, restitution: 0.2, friction: 0.6, frictionStatic: 1, frictionAir: 0.03, slop: 0.4, density: 0.002 });
      n.body.smNode = n;
      sc.matter.body.setInertia(n.body, Infinity); // meyve yüzü dik durur ve yuvarlanıp kaymaz: etiketi dokunmadan önce yerine oturur
    }
    function unbody(n) { if (n.body) { sc.matter.world.remove(n.body); n.body = null; for (const m of nodes.values()) if (m.body) wake(m.body); } }
    function kill(n) { unbody(n); n.img?.destroy(); n.glow?.destroy(); n.shadow?.destroy(); }
    // Zincir çifti yerinden oynamaz: üstlerine düşen meyveler onları ayıramaz.
    function pin(id, on) { const n = nodes.get(id); if (!n || !!n.pinned === on) return; n.pinned = on; if (n.body) { sc.matter.world.remove(n.body); n.body = null; body(n); } }
    function setPhysical(id, on) { const n = nodes.get(id); if (!n || n.physical === on) return; n.physical = on; if (!ready) return; if (on) body(n); else unbody(n); }
    function moveTo(id, x, y, ms = 0, ease = 'Back.easeOut') {
      const n = nodes.get(id); if (!n) return; setPhysical(id, false); n.tween?.stop(); n.tween = null; n.flying = false;
      if (!ready || !dur(ms)) { n.x = x; n.y = y; return; }
      n.tween = sc.tweens.add({ targets: n, x, y, duration: ms, ease });
    }
    // Basamağa ya da tepsiye zıplayarak çıkar; orada durur (fizik devralmaz).
    function hop(id, x, y, ms = 300) {
      const n = nodes.get(id); if (!n) return; setPhysical(id, false); n.tween?.stop(); n.tween = null;
      if (!ready || !dur(ms)) { n.x = x; n.y = y; return; }
      const x0 = n.x, y0 = n.y, k = { t: 0 };
      n.tween = sc.tweens.add({ targets: k, t: 1, duration: ms, onUpdate: () => { n.x = x0 + (x - x0) * k.t; n.y = y0 + (y - y0) * k.t - Math.sin(Math.PI * k.t) * 46; }, onComplete: () => { n.squash = 0.14; } });
    }
    // Manav meyveyi kenardan atar: yay çizip kasaya iner, sonra fizik devralır.
    function toss(id, x, y, ms = 420) {
      const n = nodes.get(id); if (!n) return; setPhysical(id, false); n.tween?.stop(); n.tween = null;
      if (!ready || !dur(ms)) { n.x = x; n.y = y; setPhysical(id, true); return; }
      const x0 = n.x, y0 = n.y, k = { t: 0 }; n.flying = true;
      n.tween = sc.tweens.add({ targets: k, t: 1, duration: ms, onUpdate: () => { n.x = x0 + (x - x0) * k.t; n.y = y0 + (y - y0) * k.t - Math.sin(Math.PI * k.t) * 90; }, onComplete: () => { n.flying = false; if (nodes.get(id) === n) setPhysical(id, true); } });
    }
    const touching = (a, b) => { const p = nodes.get(a), q = nodes.get(b); return !!p && !!q && Math.hypot(p.x - q.x, p.y - q.y) <= p.r + q.r + 10; };
    function add(id, { sp, r, x, y, physical, pop = false, fall = false, gold = false }) {
      const n = { id, sp, r, x, y, physical, grow: 1, squash: 0, sel: false, gold, spark: 0, ph: Math.random() * 6 };
      nodes.set(id, n); build(n);
      if (ready && !reduced && pop) { n.grow = 0.35; sc.tweens.add({ targets: n, grow: 1, duration: 420, ease: 'Back.easeOut' }); }
      if (ready && !reduced && fall && !physical) { n.y = y - 70; n.tween = sc.tweens.add({ targets: n, y, duration: 380, ease: 'Bounce.easeOut' }); }
      return n;
    }
    // Sahneden çıkış: hedefe uçar (birleşme, tartı, manav) ve kaybolur.
    function remove(id, to, ms = 0) {
      const n = nodes.get(id); if (!n) return; nodes.delete(id); unbody(n);
      if (!ready || !to || !dur(ms)) { kill(n); return; }
      n.img.setDepth(35); sc.tweens.add({ targets: n, x: to.x, y: to.y, grow: to.grow ?? 0.3, duration: ms, ease: 'Quad.easeIn', onComplete: () => kill(n) });
    }
    function burst(x, y, sp, big) {
      if (!ready || reduced) return;
      juice.setParticleTint(TINT[sp]); juice.explode(low() ? 10 : big ? 46 : 26, x, y); stars.explode(low() ? 4 : 18, x, y);
      const ring = sc.add.image(x, y, 'glow').setBlendMode('ADD').setTint(0xfff6c0).setDepth(34).setScale(0.2);
      sc.tweens.add({ targets: ring, scale: big ? 2 : 1.3, alpha: 0, duration: 520, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
    }
    function nudge(a, b) {
      const p = nodes.get(a), q = nodes.get(b); if (!p || !q) return; p.squash = q.squash = 0.18;
      const dx = Math.sign(p.x - q.x) || 1;
      for (const [n, d] of [[p, dx], [q, -dx]]) if (n.body && !reduced) wake(n.body), sc.matter.body.setVelocity(n.body, { x: d * 4.5, y: -5 });
    }
    // Uyuyan gövdeler yakını kalkınca ya da dürtülünce yeniden hareket eder.
    function wake(b) { sc.matter.body.set?.(b, 'isSleeping', false); b.isSleeping = false; b.sleepCounter = 0; }
    function update(time, delta) {
      for (const n of nodes.values()) {
        if (!n.img) continue;
        if (n.body) { n.x = n.body.position.x; n.y = n.body.position.y; if (n.y > crate.y + crate.h + 60 || n.x < crate.x - 40 || n.x > crate.x + crate.w + 40) { sc.matter.body.setPosition(n.body, { x: crate.x + crate.w / 2, y: crate.y + 40 }); sc.matter.body.setVelocity(n.body, { x: 0, y: 0 }); } }
        const breathe = reduced ? 0 : Math.sin(time / 420 + n.ph) * 0.012, sq = reduced ? 0 : n.squash * Math.cos(time / 45), lift = n.sel && !reduced ? Math.sin(time / 160) * 3 - 4 : 0;
        n.squash *= Math.pow(0.9, delta / 16);
        const k = n.base * n.grow * (n.sel ? 1.07 : 1), tilt = n.body ? Math.max(-10, Math.min(10, n.body.velocity.x * 4)) : 0;
        n.img.setPosition(n.x, n.y + lift).setScale(k * (1 + sq + breathe), k * (1 - sq - breathe)).setAngle(n.img.angle + (tilt - n.img.angle) * 0.15);
        n.shadow.setPosition(n.x, n.y + n.r * 0.92).setDisplaySize(n.r * 1.7 * n.grow, n.r * 0.42 * n.grow);
        n.glow.setVisible(n.sel || n.gold).setTint(n.sel ? 0xfff1a0 : 0xffc21f).setPosition(n.x, n.y + lift).setScale((n.r * (n.sel ? 3.4 : 3)) / 256);
        if (n.gold && !reduced && !low() && (n.spark += delta) > 420) { n.spark = 0; stars.explode(2, n.x + (Math.random() - 0.5) * n.r * 1.6, n.y - n.r * 0.7); }
      }
      onFrame();
      if (auto && !low() && document.visibilityState === 'visible') {
        const now = performance.now(), d = Math.min(250, now - last); last = now; if (++frames > 6) slow += d;
        if (frames === 20 && slow / 14 > 80) set('low', true); else if (frames === 180) { const avg = slow / 174; stats.push(+avg.toFixed(1)); frames = 0; slow = 0; if (avg > 28) set('low', true); }
      }
    }
    function set(q, byAuto) { if (q === quality) return; quality = q; if (ready) { if (low() || reduced) air.stop(); else air.start(); draw(); } onQuality(q, byAuto); }
    const game = new Phaser.Game({ type: Phaser.AUTO, parent, width: innerWidth, height: innerHeight, backgroundColor: '#8fc6cf', banner: false, audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false, gamepad: false }, scale: { mode: Phaser.Scale.NONE }, physics: { default: 'matter', matter: { gravity: { y: 1.5 }, enableSleeping: true, debug: false } }, render: { antialias: true }, scene: { preload, create, update } });
    return {
      nodes, add, remove, moveTo, hop, setPhysical, pin, burst, nudge, toss, touching,
      has: (id) => nodes.has(id), get: (id) => nodes.get(id),
      select(id) { for (const n of nodes.values()) n.sel = n.id === id; },
      resize(rect) { crate = rect; draw(); },
      hit(x, y, skip) { let best = null, bd = 1e9; for (const n of nodes.values()) { if (n.id === skip) continue; const d = Math.hypot(n.x - x, n.y - y); if (d < n.r * 1.05 && d < bd) { best = n.id; bd = d; } } return best; },
      quality: (q) => { auto = q === 'auto'; frames = slow = 0; set(q === 'low' ? 'low' : 'high', false); },
      clear() { for (const n of nodes.values()) kill(n); nodes.clear(); },
      get ready() { return ready; }, info: () => ({ quality, dpr, stats, renderer: game.renderer?.type }),
    };
  };
})();
