// Mini oyun ekranı: benzetimi çizer. Kurallar rules.js'te; burada yalnız görüntü ve küçük efektler.
window.StudioView = (() => {
  'use strict';
  const names = ['world', 'studio', 'run1', 'run2', 'jump', 'fall', 'f1', 'f2', 'f3', 'f4', 'sock', 'sockjump', 'star', 'door', 'dooropen', 'plank',
    'rifki', 'nevin', 'pitir', 'rifki-no', 'nevin-no', 'pitir-no'];
  const img = {};
  const ready = Promise.all(names.map((n) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = `assets/${n}.webp`; img[n] = i; })));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let parts = [];
  const pop = (x, y, text, color) => { parts.push({ x, y, text, color, life: 28, vx: (Math.random() - 0.5) * 2, vy: -2.6 }); if (parts.length > 40) parts.shift(); };
  const WORDS = { jump: ['HOP!', '#fff6e6'], score: ['+1', '#ffc43d'], turn: ['DÖN', '#1fb5a8'], sockjump: ['AY!', '#ff6b57'], door: ['KLİK', '#ffc43d'], plank: ['TAK', '#fff6e6'], sound_boing: ['♪ boing', '#1fb5a8'], sound_pling: ['♫ pling', '#ffc43d'] };
  function events(sim) {
    for (const e of sim.events) {
      const w = WORDS[e]; if (!w) continue;
      const who = (e === 'sockjump' || (e === 'turn' && sim.sock)) && sim.sock ? sim.sock : sim.hero || sim.sock;
      const x = e === 'door' ? sim.door.x : e === 'plank' ? sim.gap.x + sim.planks * 60 - 30 : who ? who.x : 480;
      pop(Math.max(60, Math.min(900, x)) + (Math.random() - 0.5) * 30, e === 'door' ? 300 : e === 'plank' ? 420 : Math.max(90, (who ? who.y : 300) - 90), w[0], w[1]);
    }
  }
  const sprite = (c, n, x, y, h, flip, squash = 1) => {
    const i = img[n]; if (!i || !i.naturalWidth) { c.fillStyle = '#ff6b57'; c.fillRect(x - h / 3, y - h, h * 0.66, h); return; }
    const w = h * i.naturalWidth / i.naturalHeight;
    c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1); c.drawImage(i, -w / (2 * squash), -h * squash, w / squash, h * squash); c.restore();
  };
  function draw(canvas, sim, frame, overlay) {
    const c = canvas.getContext('2d'), W = 960, H = 540, G = 440;
    if (img.world?.naturalWidth) c.drawImage(img.world, 0, 0, W, H); else { c.fillStyle = '#5aa9c9'; c.fillRect(0, 0, W, H); }
    // muhallebi çukuru ve zemin
    const gap = sim.gap;
    const slab = (x, w) => {
      c.fillStyle = '#8a4b2f'; c.fillRect(x, G, w, H - G);
      c.fillStyle = '#2fae66'; c.fillRect(x, G, w, 18);
      c.fillStyle = '#5fd18a'; for (let i = x + 12; i < x + w - 8; i += 34) { c.beginPath(); c.arc(i, G + 4, 9, Math.PI, 0); c.fill(); }
      c.fillStyle = '#6e3823'; for (let i = x + 20; i < x + w - 16; i += 70) { c.beginPath(); c.arc(i, G + 55 + (i % 3) * 8, 7, 0, 7); c.fill(); }
      c.strokeStyle = '#22132e'; c.lineWidth = 4; c.strokeRect(x, G, w, H - G + 4);
    };
    if (gap) {
      c.fillStyle = '#ffd98a'; c.fillRect(gap.x, G + 48, gap.w, H - G);
      c.fillStyle = '#fff0c2'; c.beginPath(); c.moveTo(gap.x, G + 56);
      for (let x = 0; x <= gap.w; x += 8) c.lineTo(gap.x + x, G + 50 + Math.sin((x + frame * 3) / 17) * 5);
      c.lineTo(gap.x + gap.w, H); c.lineTo(gap.x, H); c.fill();
      slab(-10, gap.x + 10); slab(gap.x + gap.w, W - gap.x - gap.w + 10);
      for (let k = 0; k < sim.planks; k++) {
        const fits = gap.w / 60, over = k - fits;
        const x = over < 0 ? gap.x + k * 60 : gap.x + gap.w - 34, y = over < 0 ? G - 2 : G - 26 - over * 26;
        if (img.plank?.naturalWidth) c.drawImage(img.plank, x - 2, y, 64, 24); else { c.fillStyle = '#c98a45'; c.fillRect(x, y, 60, 20); }
      }
    } else slab(-10, W + 20);
    if (sim.door) sprite(c, sim.door.open ? 'dooropen' : 'door', sim.door.x + 26, G + 4, 150);
    for (const x of sim.crates) {
      c.fillStyle = '#d9964a'; c.strokeStyle = '#22132e'; c.lineWidth = 4;
      c.beginPath(); c.roundRect(x - 24, G - 46, 48, 46, 6); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - 20, G - 42); c.lineTo(x + 20, G - 4); c.moveTo(x + 20, G - 42); c.lineTo(x - 20, G - 4); c.stroke();
    }
    for (const s of sim.stars) if (!s.gone) sprite(c, 'star', s.x, s.y + 24 + (reduce ? 0 : Math.sin(frame / 7 + s.x) * 4), 48);
    const k = sim.sock;
    if (k) {
      const sc = window.GAME_RULES.TASKS[sim.key].scene.sock;
      for (const x of [sc.min - 46, sc.max + 46]) { // duvarlar
        c.fillStyle = '#c4573f'; c.strokeStyle = '#22132e'; c.lineWidth = 4;
        for (let y = G - 30; y >= G - 90; y -= 30) { c.fillRect(x - 16, y, 32, 30); c.strokeRect(x - 16, y, 32, 30); }
      }
      sprite(c, k.y < G - 4 ? 'sockjump' : 'sock', k.x, k.y + 4, 104, k.dir < 0, !reduce && k.y >= G ? 1 + Math.sin(frame / 3) * 0.04 : 1);
    }
    const h = sim.hero;
    if (h) {
      const bonk = sim.end === 'crate' || sim.end === 'blocked';
      const n = bonk || (!h.ground && h.vy > 3) ? 'fall' : !h.ground ? 'jump' : Math.floor(frame / 5) % 2 ? 'run1' : 'run2';
      sprite(c, sim.end === 'win' ? 'f4' : n, h.x, h.y + 6, sim.end === 'win' ? 132 : 108, h.dir < 0, bonk && !reduce ? 0.85 : 1);
    }
    if (window.GAME_RULES.TASKS[sim.key].scene.hud) {
      c.fillStyle = 'rgba(34,19,46,.85)'; c.beginPath(); c.roundRect(14, 14, 190, 54, 27); c.fill();
      sprite(c, 'star', 46, 60, 40);
      c.fillStyle = sim.score > 3 ? '#ff6b57' : '#fff6e6'; c.font = '800 30px sans-serif'; c.textAlign = 'left'; c.fillText(`Puan: ${sim.score}`, 76, 52);
    }
    c.textAlign = 'center'; c.font = '900 30px sans-serif'; c.lineWidth = 6; c.strokeStyle = '#22132e';
    parts = parts.filter((p) => p.life-- > 0);
    for (const p of parts) { if (!reduce) { p.x += p.vx; p.y += p.vy; p.vy += 0.08; } c.strokeText(p.text, p.x, p.y); c.fillStyle = p.color; c.fillText(p.text, p.x, p.y); }
    const END = { crate: 'PAT!', fell: 'ŞLOP!', blocked: 'TOK TOK?', left: 'Nereye?!', sockgone: 'Çorap kaçtı!', win: 'YAŞA!' };
    if (END[sim.end]) { c.font = '900 64px sans-serif'; c.lineWidth = 12; c.strokeText(END[sim.end], 480, 170); c.fillStyle = sim.end === 'win' ? '#ffc43d' : '#ff6b57'; c.fillText(END[sim.end], 480, 170); }
    if (overlay?.finger && h) { c.font = '64px sans-serif'; c.fillText('👆', Math.min(900, h.x + 70), 300); }
  }
  return { ready, draw, events, clear: () => { parts = []; }, img };
})();
