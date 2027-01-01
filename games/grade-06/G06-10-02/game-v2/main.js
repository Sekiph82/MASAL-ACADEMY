// Basketbol Koçu canlı sürüm (G06-10-02, game-v2): görünüm ve girdi. Kurallar saha.js'te.
import * as ERA from './era-graphics.js';

(async () => {
  const t = await window.GAI18n;
  const S = window.BKSAHA, SES = window.BKSES, { HOOP, BALL } = S;
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const params = new URLSearchParams(location.search);
  const CLEAN = params.has('temiz'); // yükleme resmi için: halka, ok ve gösterge çizilmez
  const MANUAL = params.has('manual'); // yalnız deneme: kareler elle ilerletilir
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settings = ERA.profile(params.get('kalite') || 'HIGH', { reducedMotion: reduced });
  const $ = (id) => document.getElementById(id);
  const canvas = $('court'), g = canvas.getContext('2d');

  // ------------------------------------------------------------------ yükleme
  const muteButtons = [$('mute'), $('lmute')];
  const muteLabel = () => { for (const b of muteButtons) { b.textContent = (SES.muted ? '🔇 ' : '🔊 ') + t(SES.muted ? 'ui.soundOff' : 'ui.soundOn'); b.setAttribute('aria-pressed', String(SES.muted)); } };
  for (const b of muteButtons) b.addEventListener('click', () => { SES.set(!SES.muted); muteLabel(); });
  muteLabel();
  const NAMES = ['kid_a', 'kid_b', 'kid_c', 'hall'];
  const IMG = {};
  let loaded = 0;
  await Promise.all(NAMES.map(async (n) => {
    const im = new Image(); im.src = `assets/img/${n}.webp`; await im.decode(); IMG[n] = im;
    loaded += 1; $('loadbar').style.width = `${Math.round((loaded / NAMES.length) * 100)}%`;
    $('loadbar').parentElement.setAttribute('aria-valuenow', String(Math.round((loaded / NAMES.length) * 100)));
  }));
  await document.fonts.load('800 30px "Atkinson Hyperlegible Next"', 'ığşİŞĞ0').catch(() => {});

  // Resim sayfası: 4×4, hücre 256, ayak (128, 250), ayakta boy 190 px.
  const FRAME = { run: [0, 1, 2, 3], ready: 4, chest: 5, bounce: 6, catch: 7, gather: 8, takeoff: 9, top: 10, land: 11, high: 12, low: 13, front: 14, joy: 15 };
  const TALL = 1.6; // ayakta boy, metre

  // ------------------------------------------------------------------ kamera
  let VW = 1, VH = 1;
  const cam = { cx: 7, camH: 5.4, camZ: 14, f: 1600, yh: 200 };
  let base = 100; // z=0'da 1 metre kaç piksel
  function resize() {
    VW = innerWidth; VH = innerHeight;
    ERA.configureCanvas2D(canvas, g, VW, VH, { quality: settings.name });
    base = Math.min(VW / 11, VH / 5.4);
  }
  const project = (x, y, z) => { const s = cam.f / (cam.camZ - z); return { x: VW / 2 + (x - cam.cx) * s, y: cam.yh + (cam.camH - y) * s, s }; };
  let zoom = 1;
  function camera(dt, snap) {
    const me = w.players[w.ctl], q = w.players[1 - w.ctl];
    const shot = w.phase === 'turnike' || w.phase === 'sut' || (w.layup && w.phase !== 'oyun');
    const zWant = shot && !reduced ? 1.22 : 1;
    const k = snap ? 1 : 1 - Math.exp(-3.5 * dt);
    zoom += (zWant - zoom) * k;
    const s0 = base * zoom, half = VW / 2 / s0;
    let want = w.level === 'pas' ? (me.x + q.x) / 2 + 0.2 : Math.min(me.x + 2.6, 9.4);
    if (shot) want = HOOP.x - 1.4;
    want = Math.max(Math.min(want, 14.2 - half), 1);
    if (!shot) want = Math.min(want, me.x + (VW / 2 - 270) / s0); // top süren, yön çubuğunun arkasında kalmaz
    cam.cx += (want - cam.cx) * k;
    cam.f = s0 * cam.camZ;
    // z=0 zemini ekranın %76'sında; yakınlaşınca pota üstte kalsın
    const floor = VH * (VH < 620 ? 0.73 : 0.76); // alçak ekranda ön kanattaki ayaklar kesilmesin
    cam.yh = floor - cam.camH * s0;
  }

  // ------------------------------------------------------------------ çizim
  const poly = (pts, fill, stroke, width) => {
    g.beginPath();
    pts.forEach(([x, y, z], i) => { const p = project(x, y, z); g[i ? 'lineTo' : 'moveTo'](p.x, p.y); });
    if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  };
  const ring = (cx, cz, r, a0 = 0, a1 = Math.PI * 2, y = 0, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; });
  function backdrop() {
    g.fillStyle = '#d9c7a8'; g.fillRect(0, 0, VW, VH);
    // salon resmi uzak duvar: oyunculardan küçük görünsün diye yan yana (aynalanarak) döşenir, kameradan yavaş kayar
    const Z = -4.6, a = project(0, 0, Z), im = IMG.hall, cut = im.height * 0.94;
    const width = base * zoom * 8.2, height = (width * cut) / im.width, shift = VW / 2 - (cam.cx - 7) * base * 0.55 - width / 2;
    for (let i = -2; i <= 2; i++) {
      const x = shift + i * width;
      if (x > VW || x + width < 0) continue;
      g.save(); g.translate(x + (i & 1 ? width : 0), a.y - height); if (i & 1) g.scale(-1, 1);
      g.drawImage(im, 0, 0, im.width, cut, 0, 0, width + 1, height); g.restore();
    }
    g.fillStyle = 'rgba(214,226,240,.16)'; g.fillRect(0, 0, VW, a.y);
    // tahta zemin
    const top = a.y - 1;
    const wood = g.createLinearGradient(0, top, 0, VH);
    wood.addColorStop(0, '#b9813f'); wood.addColorStop(0.35, '#d29b52'); wood.addColorStop(1, '#e0ad62');
    g.fillStyle = wood; g.fillRect(0, top, VW, VH - top);
    g.save(); g.beginPath(); g.rect(0, top, VW, VH - top); g.clip();
    for (let i = 0; i < 26; i++) { // döşeme çizgileri
      const z = Z + i * 0.38;
      poly([[-4, 0, z], [19, 0, z]], null, 'rgba(90,50,15,.16)', 1);
      for (let x = -4 + ((i * 7) % 5) * 0.5; x < 19; x += 2.6) poly([[x, 0, z], [x, 0, z + 0.38]], null, 'rgba(90,50,15,.18)', 1);
    }
    // saha çizgileri: dip çizgi, boyalı alan, serbest atış yarım dairesi, üç sayı yayı
    const L = 14, line = '#fdf6e6';
    poly([[HOOP.x - 4.1, 0, -1.6], [L, 0, -1.6], [L, 0, 1.6], [HOOP.x - 4.1, 0, 1.6]], 'rgba(190,60,45,.5)', line, 3);
    poly(ring(HOOP.x - 4.1, 0, 1.6, Math.PI / 2, Math.PI * 1.5), null, line, 3);
    poly([[L, 0, -3.4], ...ring(HOOP.x, 0, 4.8, Math.PI * 1.25, Math.PI * 0.75), [L, 0, 3.4]], null, line, 3);
    for (const z of [-3.9, 3.9]) poly([[-2, 0, z], [L, 0, z]], null, line, 3);
    poly([[L, 0, -3.9], [L, 0, 3.9]], null, line, 3);
    poly([[0.4, 0, -3.9], [0.4, 0, 3.9]], null, line, 3);
    poly(ring(0.4, 0, 1.6, -Math.PI / 2, Math.PI / 2), null, line, 3);
    g.restore();
  }
  let netSway = 0, rimShake = 0;
  function hoopBack() { // direk, pano ve çemberin arka yarısı
    const bx = HOOP.board, sh = Math.sin(clock * 60) * rimShake * 0.02;
    poly([[13.9, 0, 0], [13.9, 2.9, 0], [bx + 0.05, 3.0, 0]], null, '#33456b', 11);
    const pad = project(13.9, 0, 0); g.fillStyle = '#23365e'; g.fillRect(pad.x - pad.s * 0.18, pad.y - pad.s * 1.3, pad.s * 0.36, pad.s * 1.3);
    // pano: yandan bakışta hafif dönük görünür
    poly([[bx, 2.4, -0.75], [bx, 3.55, -0.75], [bx, 3.55, 0.75], [bx, 2.4, 0.75]], 'rgba(232,244,250,.88)', '#1d2b4a', 5);
    poly([[bx, 2.66, -0.25], [bx, 3.05, -0.25], [bx, 3.05, 0.25], [bx, 2.66, 0.25], [bx, 2.66, -0.25]], null, '#d9442f', 4);
    poly([[bx, HOOP.y, 0], [HOOP.x + HOOP.r, HOOP.y + sh, 0]], null, '#c2391f', 6);
    poly(ring(HOOP.x, 0, HOOP.r, Math.PI, Math.PI * 2, HOOP.y + sh), null, '#c2391f', 6);
  }
  function hoopFront() {
    const sh = Math.sin(clock * 60) * rimShake * 0.02, y = HOOP.y + sh;
    const sway = Math.sin(clock * 18) * netSway * 0.09;
    for (let i = 0; i <= 8; i++) { // file: önde görünen ipler
      const a = (Math.PI * i) / 8, b = (Math.PI * (i + 1.4)) / 8, c = (Math.PI * (i - 1.4)) / 8;
      for (const e of [b, c]) if (e >= 0 && e <= Math.PI) poly([[HOOP.x + Math.cos(a) * HOOP.r, y, Math.sin(a) * HOOP.r], [HOOP.x + Math.cos(e) * HOOP.r * 0.55 + sway, y - 0.48 - netSway * 0.06, Math.sin(e) * HOOP.r * 0.55]], null, 'rgba(255,255,255,.95)', 2.2);
    }
    poly(ring(HOOP.x + sway, 0, HOOP.r * 0.55, 0, Math.PI, y - 0.48 - netSway * 0.06), null, 'rgba(255,255,255,.9)', 2.2);
    poly(ring(HOOP.x, 0, HOOP.r, 0, Math.PI, y), null, '#f0542f', 7);
  }
  function shadow(x, z, r, a) {
    const p = project(x, 0, z);
    g.fillStyle = `rgba(60,30,10,${a})`; g.beginPath(); g.ellipse(p.x, p.y, r * p.s, r * p.s * 0.3, 0, 0, 7); g.fill();
  }
  function frameOf(p) {
    const moving = Math.hypot(p.vx, p.vz) > 0.4;
    const run = FRAME.run[Math.floor(phase[p.id]) % 4];
    if (p.act === 'turnike') {
      const a = w.layup.t;
      return a < 0.2 && !w.layup.released ? FRAME.gather : a < S.LAYUP.takeoff ? run : a < 0.66 ? FRAME.takeoff : a < 0.98 ? FRAME.top : FRAME.land;
    }
    if (p.act === 'pasGogus') return FRAME.chest;
    if (p.act === 'pasSektir') return FRAME.bounce;
    if (p.act === 'sevinc') return FRAME.joy;
    if (p.act === 'tut') return FRAME.catch;
    if (p.act === 'blok') return FRAME.high;
    if (p.act === 'kap') return FRAME.catch;
    if (p.team === 1) {
      if (w.ball.owner === p.id) return moving ? run : FRAME.ready;
      return p.guard === 'yukari' ? FRAME.high : FRAME.low;
    }
    if (moving) return run;
    return w.ball.owner === p.id ? FRAME.ready : FRAME.catch;
  }
  const phase = [0, 0, 0];
  const drawn = []; // ölçüm: oyuncuların ekrandaki kutuları
  function person(p, freeze) {
    const f = freeze ?? frameOf(p);
    const pos = project(p.x, p.y, p.z);
    const size = (TALL * pos.s * 256) / 190;
    const bob = p.team === 1 && Math.hypot(p.vx, p.vz) > 0.15 && p.act !== 'kap' ? Math.abs(Math.sin(clock * 9)) * pos.s * 0.04 : 0;
    g.save(); g.translate(pos.x, pos.y - bob);
    if (p.face < 0) g.scale(-1, 1);
    g.drawImage(IMG[`kid_${p.kid}`], (f % 4) * 256, Math.floor(f / 4) * 256, 256, 256, -size / 2, -size * (250 / 256), size, size);
    g.restore();
    drawn.push({ id: p.id, x: pos.x - size * 0.16, y: pos.y - size * 0.76, w: size * 0.32, h: size * 0.76 });
  }
  const ballSprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const grad = x.createRadialGradient(46, 40, 8, 64, 64, 64);
    grad.addColorStop(0, '#ffb45a'); grad.addColorStop(0.55, '#ea6a17'); grad.addColorStop(1, '#9c3a08');
    x.fillStyle = grad; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill();
    x.strokeStyle = '#2b1406'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.stroke();
    x.beginPath(); x.moveTo(4, 64); x.lineTo(124, 64); x.moveTo(64, 4); x.lineTo(64, 124); x.stroke();
    for (const d of [-1, 1]) { x.beginPath(); x.arc(64 + d * 78, 64, 58, d > 0 ? Math.PI * 0.72 : -Math.PI * 0.28, d > 0 ? Math.PI * 1.28 : Math.PI * 0.28); x.stroke(); }
    return c;
  })();
  const trail = [];
  function ball() {
    const b = w.ball, p = project(b.x, b.y, b.z), r = BALL * 1.15 * p.s;
    if (w.flight && !reduced) for (let i = 0; i < trail.length; i++) { const q = trail[i]; g.fillStyle = `rgba(255,190,110,${(0.22 * (i + 1)) / trail.length})`; g.beginPath(); g.arc(q.x, q.y, r * (0.5 + (0.4 * (i + 1)) / trail.length), 0, 7); g.fill(); }
    g.save(); g.translate(p.x, p.y); g.rotate(b.spin); g.drawImage(ballSprite, -r, -r, r * 2, r * 2); g.restore();
  }
  let clock = 0, sparks = [];
  function draw() {
    backdrop();
    const b = w.ball;
    for (const p of w.players) shadow(p.x, p.z, 0.42, 0.3);
    shadow(b.x, b.z, BALL * Math.max(0.6, 1.4 - b.y * 0.25), 0.35);
    if (w.level === 'pas' && (w.phase === 'oyun' || w.phase === 'pas')) { // pas yolu yerde görünür: rakip üstünde mi, yanında mı
      const a = w.phase === 'pas' ? w.pass.from : w.players[0], c = w.phase === 'pas' ? w.pass.to : w.players[1];
      g.setLineDash([16, 12]); poly([[a.x + 0.35, 0, a.z], [c.x - 0.35, 0, c.z]], null, 'rgba(23,35,63,.75)', 5); g.setLineDash([]);
    }
    // yönettiğin oyuncunun altında halka (cevabı göstermez: yalnız "sen busun")
    if (!CLEAN && w.phase !== 'kayip') poly(ring(w.players[w.ctl].x, w.players[w.ctl].z, 0.55), null, '#ffd326', 5);
    hoopBack();
    drawn.length = 0;
    const order = [...w.players].sort((a, c) => a.z - c.z);
    const handed = b.owner !== null;
    let ballDone = false;
    const behindHoop = b.z < 0 && b.x > HOOP.x - 0.6 && b.y > 1.8;
    if (behindHoop) { ball(); ballDone = true; }
    for (const p of order) {
      if (!ballDone && !handed && b.z < p.z - 0.05 && b.y < 2.2) { ball(); ballDone = true; }
      person(p);
      if (!ballDone && b.owner === p.id) { ball(); ballDone = true; }
    }
    if (!ballDone && b.x < HOOP.x - HOOP.r) { ball(); ballDone = true; }
    hoopFront();
    if (!ballDone) {
      // çemberin içinden düşen top filenin arkasında kalır
      ball();
      if (b.y < HOOP.y && b.y > HOOP.y - 0.6 && Math.hypot(b.x - HOOP.x, b.z) < HOOP.r) hoopFront();
    }
    for (const p of w.players) if (!CLEAN && p.id === w.ctl && w.phase !== 'kayip') { // küçük ok: baş üstünde
      const at = project(p.x, p.y + TALL + 0.18, p.z);
      g.fillStyle = '#ffd326'; g.strokeStyle = '#17233f'; g.lineWidth = 3; g.beginPath(); g.moveTo(at.x - 13, at.y - 14); g.lineTo(at.x + 13, at.y - 14); g.lineTo(at.x, at.y + 3); g.closePath(); g.fill(); g.stroke();
    }
    for (const s of sparks) { const p = project(s.x, s.y, s.z); g.strokeStyle = `rgba(255,240,180,${s.t * 3})`; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const a = i * 0.9, r0 = (0.4 - s.t) * p.s * 0.9 + 12; g.beginPath(); g.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); g.lineTo(p.x + Math.cos(a) * (r0 + 14), p.y + Math.sin(a) * (r0 + 14)); g.stroke(); } }
    if (!CLEAN) meterDraw();
  }
  function meterDraw() { // turnike göstergesi: zıplayan oyuncunun yanında dikey çubuk
    const m = S.meter(w) || (shotMark && clock - shotMark.at < 0.8 ? shotMark : null);
    if (!m) return;
    const p = w.players[w.ctl], at = project(p.x - 0.85, 2.0, p.z), h = 1.5 * at.s, x = at.x, y = at.y - h / 2;
    g.fillStyle = '#17233f'; g.fillRect(x - 14, y - 6, 28, h + 12);
    g.fillStyle = '#fbf3df'; g.fillRect(x - 9, y, 18, h);
    g.fillStyle = '#ffc531'; g.fillRect(x - 9, y + h * (1 - m.b), 18, h * (m.b - m.a));
    g.fillStyle = '#d9442f'; g.fillRect(x - 12, y + h * (1 - Math.min(1, m.k)) - 4, 24, 8);
  }
  let shotMark = null;

  // ------------------------------------------------------------------ dünya ve olaylar
  let w = S.make('pas', seedFor()), mode = 'start', nickname = '', freeze = 0, fbCode = null;
  function seedFor() { return Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1000); }
  const done = {};
  function hud() {
    $('lvl').textContent = t(`${w.level}.title`);
    $('goal').textContent = t(`${w.level}.goal`);
    $('how').textContent = t(`${w.level}.how`);
    const n = S.target(w);
    $('count').textContent = t(`${w.level}.count`, { n: w.streak, m: n });
    $('dots').innerHTML = Array.from({ length: n }, (_, i) => `<b class="${i < w.streak ? 'on' : ''}"></b>`).join('');
  }
  function feedback(text, ok) { const f = $('feedback'); f.textContent = text; f.hidden = !text; f.classList.toggle('ok', !!ok); $('how').hidden = !!text; }
  let toastT = 0;
  function toast(text) { $('toast').textContent = text; $('toast').classList.add('show'); toastT = 1.6; }
  function events() {
    for (const e of w.fx.splice(0)) {
      SES.play(e.k);
      if (e.k === 'iyi') { SES.play('iyi'); feedback(t(`${w.level}.win`), true); hud(); bridge.emit('answer_submitted', { levelId: levelId(), correct: true }); if (w.done) setTimeout(finish, MANUAL ? 0 : 1300); }
      else if (e.k === 'kayip') { SES.play('kayip'); fbCode = e.code; feedback(t(`why.${e.code}`), false); hud(); if (e.what === 'calma' && !reduced) freeze = 0.14; bridge.emit('answer_submitted', { levelId: levelId(), correct: false, errorCode: e.code }); }
      else if (e.k === 'demir' || e.k === 'cember') { rimShake = 1; sparks.push({ x: w.ball.x, y: w.ball.y, z: w.ball.z, t: 0.35 }); }
      else if (e.k === 'pano') rimShake = 0.6;
      else if (e.k === 'file') netSway = 1;
      else if (e.k === 'uzak') toast(t('iki.far'));
      else if (e.k === 'carp') sparks.push({ x: w.ball.x, y: w.ball.y, z: w.ball.z, t: 0.35 });
    }
  }
  const levelId = () => (w.level === 'pas' ? 'G06-10-02-C01' : 'G06-10-02-C09');

  // ------------------------------------------------------------------ girdi
  const held = {}, pulse = {}, stick = { x: 0, z: 0, id: null }, keys = new Set();
  const stickEl = $('stick'), buttonsEl = $('buttons');
  stickEl.innerHTML = '<span class="knob" aria-hidden="true"></span>';
  const knob = stickEl.firstChild;
  const DIRS = [['git-yukari', '▲', 'ui.up', 0, -1], ['git-sol', '◀', 'ui.left', -1, 0], ['bekle', '', 'ui.stay', 0, 0], ['git-sag', '▶', 'ui.right', 1, 0], ['git-asagi', '▼', 'ui.down', 0, 1]];
  for (const [id, mark, label] of DIRS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.gaAction = id; b.setAttribute('aria-label', t(label));
    if (id === 'bekle') b.append(knob); else b.textContent = mark;
    stickEl.append(b);
  }
  function steer(e) {
    const r = stickEl.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width * 0.32), z = (e.clientY - r.top - r.height / 2) / (r.height * 0.32);
    const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
    stick.x = x; stick.z = z; knob.style.transform = `translate(${x * 52}px, ${z * 52}px)`;
  }
  const letStick = () => { stick.id = null; stick.x = stick.z = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); steer(e); SES.unlock(); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) steer(e); });
  stickEl.addEventListener('pointerup', letStick); stickEl.addEventListener('pointercancel', letStick); stickEl.addEventListener('lostpointercapture', letStick);

  const ICON = {
    gogus: '<circle cx="34" cy="20" r="11" fill="#ea6a17" stroke="#2b1406" stroke-width="2.5"/><path d="M3 20h17M14 12l8 8-8 8" stroke="#17233f" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    sektir: '<path d="M4 6l18 27 10-16" stroke="#17233f" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="13" r="9" fill="#ea6a17" stroke="#2b1406" stroke-width="2.5"/><path d="M2 36h44" stroke="#a9772f" stroke-width="3"/>',
    turnike: '<path d="M27 12h19M30 12l3 9h9l3-9" stroke="#d9442f" stroke-width="3.5" fill="none"/><circle cx="18" cy="9" r="7" fill="#ea6a17" stroke="#2b1406" stroke-width="2.5"/><path d="M6 38l8-11 6 4 2-12" stroke="#17233f" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  function buttons() {
    const list = w.level === 'pas' ? ['sektir', 'gogus'] : ['sektir', 'gogus', 'turnike'];
    buttonsEl.innerHTML = '';
    for (const id of list) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.gaAction = id;
      b.innerHTML = `<svg viewBox="0 0 48 40" aria-hidden="true">${ICON[id]}</svg><span>${t(`btn.${id}`)}</span>`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); held[id] = true; pulse[id] = 3; b.classList.add('down'); SES.unlock(); });
      const up = () => { held[id] = false; b.classList.remove('down'); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      b.addEventListener('click', (e) => { if (e.detail === 0) pulse[id] = 3; }); // klavye / ekran okuyucu
      buttonsEl.append(b);
    }
  }
  const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyZ: 'sektir', KeyX: 'gogus', Space: 'turnike' };
  addEventListener('keydown', (e) => { if (KEY[e.code] && mode === 'play') { e.preventDefault(); keys.add(KEY[e.code]); SES.unlock(); } });
  addEventListener('keyup', (e) => keys.delete(KEY[e.code]));
  addEventListener('blur', () => { keys.clear(); letStick(); for (const k of Object.keys(held)) held[k] = false; });
  function input() {
    const i = { x: stick.x + (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0), z: stick.z + (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0) };
    for (const id of ['gogus', 'sektir', 'turnike']) i[id] = !!(held[id] || keys.has(id) || (pulse[id] > 0 && id !== 'turnike'));
    for (const id of Object.keys(pulse)) if (pulse[id] > 0) pulse[id]--;
    return i;
  }

  // ------------------------------------------------------------------ ekranlar
  const screen = $('screen');
  function show(html) { screen.innerHTML = html ? `<div class="sheet">${html}</div>` : ''; }
  function chrome(on) { $('hud').hidden = !on; stickEl.hidden = !on; buttonsEl.hidden = !on; }
  function menu() {
    mode = 'start'; chrome(false); $('toast').classList.remove('show');
    const row = (id) => `<button type="button" class="menu" data-ga-action="level-${id}" data-level="${id}"><b>${t(`${id}.menu`)}${done[id] ? ' ✓' : ''}</b><small>${t(`${id}.menuNote`)}</small></button>`;
    show(`<h1>${t('title')}</h1><p>${nickname ? t('hello', { ad: escape(nickname) }) : t('sub')}</p>${row('pas')}${row('iki')}`);
    for (const b of screen.querySelectorAll('[data-level]')) b.addEventListener('click', () => { SES.unlock(); SES.play('click'); intro(b.dataset.level); });
  }
  const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  function load(level) {
    w = S.make(level, seedFor()); fbCode = null; shotMark = null; trail.length = 0; sparks = [];
    zoom = 1; cam.cx = 7; camera(0, true); hud(); feedback(''); buttons();
  }
  function intro(level) {
    load(level); mode = 'intro'; chrome(false);
    // resim = [çocuk, kare, yer, yön]
    const fig = (id, ...who) => `<figure><canvas width="370" height="230" data-who='${JSON.stringify(who)}' aria-hidden="true"></canvas><figcaption>${t(id)}</figcaption></figure>`;
    const cases = level === 'pas' ? fig('pas.introHigh', ['c', FRAME.high, 165, 1]) + fig('pas.introLow', ['c', FRAME.low, 165, 1])
      : fig('iki.introA', ['a', FRAME.ready, 60, 1], ['c', FRAME.low, 150, 1], ['b', FRAME.catch, 310, -1]) + fig('iki.introB', ['a', FRAME.ready, 60, 1], ['c', FRAME.high, 235, 1], ['b', FRAME.catch, 310, -1]);
    show(`<h2>${t(`${level}.title`)}</h2><p>${t(`${level}.intro`)}</p><div class="cases">${cases}</div><p>${t(`${level}.introEnd`)}</p><button type="button" class="go" data-ga-action="start">${t('ui.start')}</button>`);
    for (const c of screen.querySelectorAll('canvas')) {
      const x = c.getContext('2d');
      for (const [kid, f, at, face] of JSON.parse(c.dataset.who)) {
        x.save(); x.translate(at, 0); x.scale(face, 1);
        x.drawImage(IMG[`kid_${kid}`], (f % 4) * 256, Math.floor(f / 4) * 256, 256, 256, -120, -8, 240, 240);
        x.restore();
      }
      if (c.dataset.who.includes('"a"')) x.drawImage(ballSprite, 78, 118, 30, 30);
    }
    screen.querySelector('.go').addEventListener('click', play);
  }
  function play() {
    mode = 'play'; show(''); chrome(true); SES.unlock(); SES.play('duduk');
    bridge.emit('level_started', { levelId: levelId() });
  }
  function finish() {
    if (!w.done || mode !== 'play') return;
    mode = 'end'; chrome(false); done[w.level] = true;
    bridge.emit('level_completed', { levelId: levelId() });
    const next = w.level === 'pas' ? `<button type="button" class="go" data-to="iki">${t('ui.next')}</button>` : `<button type="button" class="go" data-to="menu">${t('ui.menu')}</button>`;
    show(`<h2>${t('ui.learnt')} ✓</h2><p>${t(`${w.level}.done`)}</p><div class="row">${next}<button type="button" class="go plain" data-to="again">${t('ui.again')}</button></div>`);
    const level = w.level;
    for (const b of screen.querySelectorAll('[data-to]')) b.addEventListener('click', () => (b.dataset.to === 'menu' ? menu() : intro(b.dataset.to === 'again' ? level : b.dataset.to)));
  }
  $('menu').textContent = '☰ ' + t('ui.menu');
  $('menu').addEventListener('click', menu);

  // ------------------------------------------------------------------ döngü
  const times = [], costs = [];
  let last = 0, acc = 0;
  function step(inp) {
    S.tick(w, inp);
    clock += S.DT;
    events();
    for (const p of w.players) phase[p.id] += Math.hypot(p.vx, p.vz) * S.DT * 3.2;
    if (w.phase === 'turnike') { const m = S.meter(w); shotMark = { ...m, at: clock }; } else if (shotMark) shotMark.at = Math.min(shotMark.at, clock);
    rimShake = Math.max(0, rimShake - S.DT * 2.5); netSway = Math.max(0, netSway - S.DT * 1.4);
    for (const s of sparks) s.t -= S.DT;
    sparks = sparks.filter((s) => s.t > 0);
    if (toastT > 0) { toastT -= S.DT; if (toastT <= 0) $('toast').classList.remove('show'); }
    if (w.phase === 'oyun' && w.pt === 0 && fbCode === null && !$('feedback').hidden) feedback('');
  }
  function render(dt) {
    camera(dt, false);
    const b = w.ball;
    if (w.flight) { trail.push(project(b.x, b.y, b.z)); if (trail.length > 5) trail.shift(); } else trail.length = 0;
    draw();
  }
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); if (last) times.push(now - last); last = now;
    if (times.length > 600) times.shift();
    if (MANUAL) return;
    if (mode === 'play') {
      if (freeze > 0) freeze -= dt;
      else { acc += dt; while (acc >= S.DT) { step(input()); acc -= S.DT; } }
    }
    const a = performance.now(); render(dt); costs.push(performance.now() - a); if (costs.length > 600) costs.shift();
  }
  addEventListener('resize', () => { resize(); camera(0, true); if (MANUAL) draw(); });
  document.addEventListener('visibilitychange', () => (document.hidden ? SES.pause() : SES.resume()));
  bridge.on('init', (p) => { nickname = (p && p.profile && p.profile.nickname) || ''; if (p && p.muted) { SES.set(true); muteLabel(); } if (mode === 'start') menu(); });

  resize();
  load('pas');
  menu();
  render(0);
  $('loading').hidden = true;
  bridge.emit('ready', {});
  requestAnimationFrame(loop);

  // Deneme kancası: ölçüm ve kare kare ilerletme.
  window.__BK__ = {
    get world() { return w; }, get mode() { return mode; }, get boxes() { return drawn; }, times, costs, project, ERA,
    go(level) { intro(level); play(); camera(0, true); draw(); },
    step(n, inp = {}) { for (let i = 0; i < n; i++) { step(inp); camera(S.DT, false); } const b = w.ball; if (w.flight) { trail.push(project(b.x, b.y, b.z)); if (trail.length > 5) trail.shift(); } else trail.length = 0; draw(); },
  };
})();
