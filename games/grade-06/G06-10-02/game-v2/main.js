// Basketbol Koçu canlı sürüm (G06-10-02, game-v2): görünüm, ekranlar, girdi, kayıt. Kurallar saha.js ve rules.js'te.
import * as ERA from './era-graphics.js';
import { FRAME, ANCHOR, frameOf } from './pozlar.js';

(async () => {
  const t = await window.GAI18n;
  const S = window.BKSAHA, SES = window.BKSES, R = window.GAME_RULES, K = window.GAKernel(R), { HOOP, BALL } = S;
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
  for (const b of muteButtons) b.addEventListener('click', () => { SES.set(!SES.muted); muteLabel(); if (K.S) { K.S.mute = SES.muted; save(); } });
  muteLabel();
  const NAMES = ['kid_a', 'kid_b', 'kid_c', 'move_a', 'move_b', 'move_c', 'act_a', 'act_b', 'act_c', 'hall'];
  const IMG = {};
  let loaded = 0;
  const warm = document.createElement('canvas').getContext('2d');
  await Promise.all(NAMES.map(async (n) => {
    const im = new Image(); im.src = `assets/img/${n}.webp`; await im.decode();
    IMG[n] = window.createImageBitmap ? await createImageBitmap(im) : im; // çözme işi oyunda değil yüklemede (takılma olmasın)
    warm.drawImage(IMG[n], 0, 0, 8, 8);
    loaded += 1; $('loadbar').style.width = `${Math.round((loaded / NAMES.length) * 100)}%`;
    $('loadbar').parentElement.setAttribute('aria-valuenow', String(Math.round((loaded / NAMES.length) * 100)));
  }));
  await document.fonts.load('800 30px "Atkinson Hyperlegible Next"', 'ığşİŞĞ0').catch(() => {});
  const TALL = 1.6; // ayakta boy, metre
  const PX = TALL / 190; // resim hücresindeki bir pikselin metre karşılığı

  // ------------------------------------------------------------------ kamera
  let VW = 1, VH = 1, base = 100;
  const cam = { cx: 7, camH: 5.4, camZ: 14, s: 100, yh: 200, floor: 600 };
  function resize() {
    VW = innerWidth; VH = innerHeight;
    ERA.configureCanvas2D(canvas, g, VW, VH, { quality: settings.name });
    base = Math.min(VW / 10.5, VH / 5.4);
  }
  const project = (x, y, z) => { const s = (cam.s * cam.camZ) / (cam.camZ - z); return { x: VW / 2 + (x - cam.cx) * s, y: cam.yh + (cam.camH - y) * s, s }; };
  /** Topu, savunmacıyı, arkadaşı ve potayı birlikte gösterir; ön sıradakiler yön çubuğu ve düğmelerin altında kalmaz. */
  function camera(w, dt, snap) {
    const low = VH < 620;
    cam.floor = VH * (low ? 0.73 : 0.75);
    const pad = $('buttons').hidden ? 250 : $('buttons').offsetWidth + 34;
    const items = w.players.map((p) => ({ x: p.x, z: p.z, half: 0.55 }));
    items.push({ x: w.ball.x, z: w.ball.z, half: 0.25, ball: true });
    const hoop = ['turnike', 'sut', 'iki', 'verkac'].includes(w.level);
    if (hoop) items.push({ x: HOOP.board, z: 0, half: 0.15, high: true });
    if (w.level === 'sur') items.push({ x: 9.9, z: 0, half: 0.2, high: true });
    if (w.spot) items.push({ x: w.spot.x, z: w.spot.z, half: 0.4 });
    const top = low ? 100 : 118; // üstteki kartın altı
    const smax = Math.min(base, (cam.floor - top) / (hoop ? 3.5 : 2.1));
    let s = smax, lo = 0, hi = 0;
    for (let i = 0; i < 24; i++) {
      lo = -Infinity; hi = Infinity;
      for (const it of items) {
        const k = cam.camZ / (cam.camZ - it.z);
        const footY = cam.floor + cam.camH * s * (k - 1);
        const covered = !it.high && footY > VH - 225; // ayakları alt köşelerdeki kumandaların hizasında
        const L = covered ? 232 : 8, Rr = covered ? pad : 8;
        lo = Math.max(lo, it.x + it.half - (VW / 2 - Rr) / (s * k));
        hi = Math.min(hi, it.x - it.half + (VW / 2 - L) / (s * k));
      }
      if (lo <= hi) break;
      s *= 0.965;
    }
    const mid = w.players.reduce((a, p) => a + p.x, w.ball.x) / (w.players.length + 1) + (hoop ? 1.2 : 0.2);
    const want = lo <= hi ? Math.min(hi, Math.max(lo, mid)) : (lo + hi) / 2;
    const k = snap ? 1 : 1 - Math.exp(-5 * dt);
    cam.cx += (want - cam.cx) * k;
    cam.s += (s - cam.s) * (snap || s < cam.s ? k : k * 0.4);
    cam.yh = cam.floor - cam.camH * cam.s;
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
    const width = base * 8.2, height = (width * cut) / im.width, shift = VW / 2 - (cam.cx - 7) * base * 0.55 - width / 2;
    for (let i = -2; i <= 2; i++) {
      const x = shift + i * width;
      if (x > VW || x + width < 0) continue;
      g.save(); g.translate(x + (i & 1 ? width : 0), a.y - height); if (i & 1) g.scale(-1, 1);
      g.drawImage(im, 0, 0, im.width, cut, 0, 0, width + 1, height); g.restore();
    }
    g.fillStyle = 'rgba(214,226,240,.16)'; g.fillRect(0, 0, VW, a.y);
    const top = a.y - 1;
    const wood = g.createLinearGradient(0, top, 0, VH);
    wood.addColorStop(0, '#b9813f'); wood.addColorStop(0.35, '#d29b52'); wood.addColorStop(1, '#e0ad62');
    g.fillStyle = wood; g.fillRect(0, top, VW, VH - top);
    g.save(); g.beginPath(); g.rect(0, top, VW, VH - top); g.clip();
    for (let i = 0; i < 26; i++) {
      const z = Z + i * 0.38;
      poly([[-4, 0, z], [19, 0, z]], null, 'rgba(90,50,15,.16)', 1);
      for (let x = -4 + ((i * 7) % 5) * 0.5; x < 19; x += 2.6) poly([[x, 0, z], [x, 0, z + 0.38]], null, 'rgba(90,50,15,.18)', 1);
    }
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
  /** Bölüme özgü yer işaretleri ve (yalnız ilk denemelerde) nereye bakılacağını gösteren halka. */
  function marks(w, guided) {
    const d = w.players.find((p) => p.team === 1);
    if (w.level === 'sur') {
      const { x0, x1 } = S.LINE;
      poly([[x0, 0, -1.7], [x1, 0, -1.7], [x1, 0, 1.7], [x0, 0, 1.7]], 'rgba(23,148,143,.45)', '#0d6b67', 4);
    }
    if (w.spot) poly(ring(w.spot.x, w.spot.z, 0.36), 'rgba(255,197,49,.5)', '#17233f', 4);
    if (w.level === 'sut' && w.spot) poly([[w.spot.x + 0.45, 0, w.spot.z - 0.8], [w.spot.x + 0.45, 0, w.spot.z + 0.8]], null, '#fdf6e6', 7);
    if (w.level === 'perde' && w.screen && !w.screen.set) poly(ring(w.screen.x, w.screen.z, 0.36), null, 'rgba(23,35,63,.8)', 4);
    if (w.level === 'pas' && (w.phase === 'oyun' || w.phase === 'pas')) { // pas yolu yerde görünür
      const a = w.players[0], c = w.players[1];
      g.setLineDash([16, 12]); poly([[a.x + 0.35, 0, a.z], [c.x - 0.35, 0, c.z]], null, 'rgba(23,35,63,.75)', 5); g.setLineDash([]);
    }
    if (guided && !CLEAN && d && w.phase === 'oyun') { const k = reduced ? 0 : Math.sin(clock * 5) * 0.05; g.setLineDash([9, 9]); poly(ring(d.x, d.z, 0.62 + k), null, '#17233f', 4); g.setLineDash([]); }
  }
  let netSway = 0, rimShake = 0;
  function hoopBack() {
    const bx = HOOP.board, sh = Math.sin(clock * 60) * rimShake * 0.02;
    poly([[13.9, 0, 0], [13.9, 2.9, 0], [bx + 0.05, 3.0, 0]], null, '#33456b', 11);
    const pad = project(13.9, 0, 0); g.fillStyle = '#23365e'; g.fillRect(pad.x - pad.s * 0.18, pad.y - pad.s * 1.3, pad.s * 0.36, pad.s * 1.3);
    poly([[bx, 2.4, -0.75], [bx, 3.55, -0.75], [bx, 3.55, 0.75], [bx, 2.4, 0.75]], 'rgba(232,244,250,.88)', '#1d2b4a', 5);
    poly([[bx, 2.66, -0.25], [bx, 3.05, -0.25], [bx, 3.05, 0.25], [bx, 2.66, 0.25], [bx, 2.66, -0.25]], null, '#d9442f', 4);
    poly([[bx, HOOP.y, 0], [HOOP.x + HOOP.r, HOOP.y + sh, 0]], null, '#c2391f', 6);
    poly(ring(HOOP.x, 0, HOOP.r, Math.PI, Math.PI * 2, HOOP.y + sh), null, '#c2391f', 6);
  }
  function hoopFront() {
    const sh = Math.sin(clock * 60) * rimShake * 0.02, y = HOOP.y + sh;
    const sway = Math.sin(clock * 18) * netSway * 0.09;
    for (let i = 0; i <= 8; i++) {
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
  const drawn = []; // ölçüm: oyuncuların ekrandaki kutuları
  function person(w, p, pose) {
    const [sheet, i] = pose;
    const pos = project(p.x, p.y, p.z);
    const size = 256 * PX * pos.s;
    g.save(); g.translate(pos.x, pos.y);
    if (p.face < 0 && p.act !== 'perde') g.scale(-1, 1);
    g.drawImage(IMG[`${sheet}_${p.kid}`], (i % 4) * 256, Math.floor(i / 4) * 256, 256, 256, -size / 2, -size * (250 / 256), size, size);
    g.restore();
    drawn.push({ id: p.id, x: pos.x - size * 0.16, y: pos.y - size * 0.76, w: size * 0.32, h: size * 0.76 });
  }
  /** Elde duran top resimdeki elin yerine çizilir; sürerken elin altından yere iner. */
  function heldBall(w, p, pose) {
    const at = ANCHOR[p.kid]?.[pose[0] + pose[1]] || ANCHOR.a[pose[0] + pose[1]];
    const b = w.ball;
    let dx = b.x - p.x, y = b.y, z = b.z;
    if (at) { dx = p.face * (at[0] - 128) * PX; y = p.y + (250 - at[1]) * PX; z = p.z + 0.02; }
    const sided = w.level === 'sur' || w.level === 'pivot';
    if (sided) z = p.z + (w.hand || 1) * 0.85; // hangi yanda olduğu açıkça görünsün
    if (p.act === 'sur') { const k = Math.abs(Math.cos(S.dribblePhase(w) * Math.PI)); const hand = ANCHOR[p.kid]?.move4 || ANCHOR.a.move4; dx = p.face * (hand[0] - 128) * PX; y = BALL + k * ((250 - hand[1]) * PX - BALL); }
    return { x: p.x + dx, y, z };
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
  function ballAt(w, b) {
    const p = project(b.x, b.y, b.z), r = BALL * 1.15 * p.s;
    if (w.flight && !reduced) for (let i = 0; i < trail.length; i++) { const q = trail[i]; g.fillStyle = `rgba(255,190,110,${(0.22 * (i + 1)) / trail.length})`; g.beginPath(); g.arc(q.x, q.y, r * (0.5 + (0.4 * (i + 1)) / trail.length), 0, 7); g.fill(); }
    g.save(); g.translate(p.x, p.y); g.rotate(w.ball.spin); g.drawImage(ballSprite, -r, -r, r * 2, r * 2); g.restore();
  }
  let clock = 0, sparks = [], shotMark = null;
  function draw(w, guided) {
    backdrop();
    const owner = w.players.find((p) => p.id === w.ball.owner) || null;
    const poses = new Map(w.players.map((p) => [p.id, frameOf(w, p)]));
    const b = owner ? heldBall(w, owner, poses.get(owner.id)) : w.ball;
    for (const p of w.players) shadow(p.x, p.z, 0.42, 0.3);
    shadow(b.x, b.z, BALL * Math.max(0.6, 1.4 - b.y * 0.25), 0.35);
    marks(w, guided);
    const ctl = w.players[w.ctl];
    if (!CLEAN && w.phase !== 'kayip') poly(ring(ctl.x, ctl.z, 0.55), null, '#ffd326', 5); // "sen busun"
    hoopBack();
    drawn.length = 0;
    const order = [...w.players].sort((a, c) => a.z - c.z);
    let done = false;
    const put = () => { if (!done) { ballAt(w, b); done = true; } };
    if (b.z < 0 && b.x > HOOP.x - 0.6 && b.y > 1.8) put();
    for (const p of order) {
      if (!owner && b.z < p.z - 0.05 && b.y < 2.2) put();
      if (owner && p.id === owner.id && b.z < p.z - 0.1) put(); // uzak elde: gövdenin arkasında
      person(w, p, poses.get(p.id));
      if (owner && p.id === owner.id) put();
    }
    if (b.x < HOOP.x - HOOP.r) put();
    hoopFront();
    if (!done) { put(); if (b.y < HOOP.y && b.y > HOOP.y - 0.6 && Math.hypot(b.x - HOOP.x, b.z) < HOOP.r) hoopFront(); }
    if (!CLEAN && w.phase !== 'kayip') { // küçük ok: baş üstünde
      const at = project(ctl.x, ctl.y + TALL + 0.18, ctl.z);
      g.fillStyle = '#ffd326'; g.strokeStyle = '#17233f'; g.lineWidth = 3; g.beginPath(); g.moveTo(at.x - 13, at.y - 14); g.lineTo(at.x + 13, at.y - 14); g.lineTo(at.x, at.y + 3); g.closePath(); g.fill(); g.stroke();
    }
    for (const s of sparks) { const p = project(s.x, s.y, s.z); g.strokeStyle = `rgba(255,240,180,${s.t * 3})`; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const a = i * 0.9, r0 = (0.4 - s.t) * p.s * 0.9 + 12; g.beginPath(); g.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); g.lineTo(p.x + Math.cos(a) * (r0 + 14), p.y + Math.sin(a) * (r0 + 14)); g.stroke(); } }
    if (!CLEAN) meterDraw(w);
  }
  function meterDraw(w) { // atış göstergesi: atan oyuncunun arkasında dikey çubuk
    const m = S.meter(w) || (shotMark && clock - shotMark.at < 0.8 ? shotMark : null);
    if (!m) return;
    const p = w.players[w.ctl], at = project(p.x - 0.85, 2.0, p.z), h = 1.5 * at.s, x = at.x, y = at.y - h / 2;
    g.fillStyle = '#17233f'; g.fillRect(x - 14, y - 6, 28, h + 12);
    g.fillStyle = '#fbf3df'; g.fillRect(x - 9, y, 18, h);
    g.fillStyle = '#ffc531'; g.fillRect(x - 9, y + h * (1 - m.b), 18, h * (m.b - m.a));
    g.fillStyle = '#d9442f'; g.fillRect(x - 12, y + h * (1 - Math.min(1, m.k)) - 4, 24, 8);
  }

  // ------------------------------------------------------------------ dünya, olaylar, kayıt
  let idle = S.make('pas', 1); // menünün arkasındaki durağan saha
  let demo = null, nickname = '', freeze = 0, driven = false, shown = '', saved = '';
  let lastW = null; // bitiş kartının arkasında son oynanan saha kalır
  const world = () => demo || (K.S.w ? (lastW = K.S.w) : K.S.screen === 'done' && lastW) || idle;
  const guidedNow = () => !demo && K.S.screen === 'play' && R.help(K.S) === 1;
  function relay() { for (const e of K.S.events.splice(0)) bridge.emit(e.type, e.payload); }
  function save() {
    if (!bridge.embedded) return;
    const st = K.S, sig = `${st.screen}|${st.li}|${st.bitti}|${st.mute}|${st.stats.tasks}`;
    if (sig === saved) return;
    saved = sig; bridge.emit('save', { snapshot: K.api.snapshot() });
  }
  let toastT = 0;
  function toast(text, long) { $('toast').textContent = text; $('toast').classList.add('show'); toastT = long || 1.6; }
  function effects(w) {
    for (const e of w.fx.splice(0)) {
      SES.play(e.k);
      if (e.k === 'iyi') { SES.play(e.what === 'basket' ? 'seyirci' : 'alkis'); feedback(t(`${w.level}.win`), true); }
      else if (e.k === 'kayip') { SES.play('uff'); feedback(t(`why.${e.code}`), false); if (e.what === 'calma' && !reduced) freeze = 0.14; }
      else if (e.k === 'demir' || e.k === 'cember') { rimShake = 1; sparks.push({ x: w.ball.x, y: w.ball.y, z: w.ball.z, t: 0.35 }); }
      else if (e.k === 'pano') rimShake = 0.6;
      else if (e.k === 'file') netSway = 1;
      else if (e.k === 'uzak') toast(t(`${w.level}.far`));
      else if (e.k === 'carp') sparks.push({ x: w.ball.x, y: w.ball.y, z: w.ball.z, t: 0.35 });
    }
  }
  function feedback(text, ok) { const f = $('feedback'); f.textContent = text; f.hidden = !text; f.classList.toggle('ok', !!ok); hud(); }
  function hud() {
    const w = demo || K.S.w;
    if (!w) return;
    const id = w.level, told = !$('feedback').hidden;
    $('lvl').textContent = `${R.LEVELS.findIndex((l) => l.drill === id) + 1} · ${t(`${id}.title`)}`;
    $('goal').textContent = demo ? t('ui.watch') : t(`${id}.goal`);
    $('how').textContent = t(`${id}.how`);
    $('how').hidden = told || !(demo || guidedNow());
    $('progress').hidden = !!demo;
    const n = S.target(w);
    $('count').textContent = t(`${id}.count`, { n: w.streak, m: n });
    $('dots').innerHTML = Array.from({ length: n }, (_, i) => `<b class="${i < w.streak ? 'on' : ''}"></b>`).join('');
  }

  // ------------------------------------------------------------------ girdi
  const held = {}, pulse = {}, stick = { x: 0, z: 0, id: null }, keys = new Set();
  const stickEl = $('stick'), buttonsEl = $('buttons');
  stickEl.innerHTML = '<span class="knob" aria-hidden="true"></span>';
  const knob = stickEl.firstChild;
  const DIRS = [['git-yukari', '▲', 'ui.up'], ['git-sol', '◀', 'ui.left'], ['bekle', '', 'ui.stay'], ['git-sag', '▶', 'ui.right'], ['git-asagi', '▼', 'ui.down']];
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
  const wake = () => { driven = false; SES.unlock(); };
  stickEl.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); wake(); steer(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) steer(e); });
  stickEl.addEventListener('pointerup', letStick); stickEl.addEventListener('pointercancel', letStick); stickEl.addEventListener('lostpointercapture', letStick);

  const line = (d, w = 4.5, c = '#17233f') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ea6a17" stroke="#2b1406" stroke-width="2.5"/>`;
  const ICON = {
    gogus: dot(34, 20, 11) + line('M3 20h17M14 12l8 8-8 8'),
    sektir: line('M4 6l18 27 10-16', 4) + dot(37, 13, 9) + line('M2 36h44', 3, '#a9772f'),
    bas: dot(13, 10, 9) + line('M22 9c10-3 18 2 20 14M36 20l6 5 4-8') + line('M8 38l5-14 5 14', 3.5),
    turnike: line('M27 12h19M30 12l3 9h9l3-9', 3.5, '#d9442f') + dot(18, 9, 7) + line('M6 38l8-11 6 4 2-12'),
    sut: line('M27 10h19M30 10l3 9h9l3-9', 3.5, '#d9442f') + dot(9, 27, 7) + line('M9 18C12 2 30 0 36 8', 3),
    degistir: dot(24, 31, 7) + line('M8 18c8-12 24-12 32 0M8 18l1-9M8 18l9-1M40 18l-1-9M40 18l-9-1', 4),
    tut: dot(24, 21, 12) + line('M8 10c-5 8-5 16 0 22M40 10c5 8 5 16 0 22'),
    perde: line('M24 10v18M24 28l-9 11M24 28l9 11M13 18l22 8M35 18l-22 8') + '<circle cx="24" cy="5" r="5" fill="#17233f"/>',
    iste: line('M10 38V22M10 22V8M4 16c0 8 3 10 6 10s6-2 6-10', 4) + dot(34, 20, 10),
  };
  let buttonsFor = '';
  function buttons(list) {
    if (buttonsFor === list.join()) return;
    buttonsFor = list.join();
    buttonsEl.innerHTML = '';
    buttonsEl.classList.toggle('grid', list.length > 2);
    for (const id of list) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.gaAction = id;
      b.innerHTML = `<svg viewBox="0 0 48 40" aria-hidden="true">${ICON[id]}</svg><span>${t(`btn.${id}`)}</span>`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); held[id] = true; pulse[id] = 3; b.classList.add('down'); wake(); });
      const up = () => { held[id] = false; b.classList.remove('down'); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      b.addEventListener('click', (e) => { if (e.detail === 0) pulse[id] = 3; });
      buttonsEl.append(b);
    }
  }
  const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyZ: 0, KeyX: 1, KeyC: 2, Space: 3 };
  addEventListener('keydown', (e) => { if (e.code in KEY && K.S.screen === 'play') { e.preventDefault(); keys.add(e.code); wake(); } });
  addEventListener('keyup', (e) => keys.delete(e.code));
  const release = () => { keys.clear(); letStick(); for (const k of Object.keys(held)) held[k] = false; };
  addEventListener('blur', release);
  function input() {
    const list = R.level(K.S).buttons;
    const key = (id) => { const i = list.indexOf(id); return keys.has(['KeyZ', 'KeyX', 'KeyC'][i]) || (keys.has('Space') && (i === list.length - 1)); };
    const i = { x: stick.x + (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), z: stick.z + (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0) };
    for (const id of list) i[id] = !!(held[id] || key(id) || (pulse[id] > 0 && id !== 'turnike' && id !== 'sut'));
    for (const id of Object.keys(pulse)) if (pulse[id] > 0) pulse[id]--;
    return i;
  }

  // ------------------------------------------------------------------ ekranlar
  const screen = $('screen');
  const sheet = (html, wide) => { screen.innerHTML = html ? `<div class="sheet${wide ? ' wide' : ''}">${html}</div>` : ''; };
  function chrome(on, pad) { $('hud').hidden = false; $('hud').classList.toggle('bare', !on); /* ses düğmesi her ekranda durur */ stickEl.hidden = !pad; buttonsEl.hidden = !pad; }
  const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const press = (id) => { wake(); SES.play('click'); K.api.step(id); };
  const bind = () => { for (const b of screen.querySelectorAll('[data-ga-action]')) b.addEventListener('click', () => press(b.dataset.gaAction)); };
  function menu() {
    const st = K.S;
    const rows = R.LEVELS.map((l, i) => `<button type="button" class="menu" data-ga-action="level-${i + 1}"${st.open[i] ? '' : ' disabled'}><b>${i + 1} · ${t(`${l.drill}.title`)}${st.bitti[i] ? ' ✓' : ''}</b><small>${st.open[i] ? t(`${l.drill}.menuNote`) : t('ui.locked')}</small></button>`).join('');
    sheet(`<h1>${t('title')}</h1><p>${nickname ? t('hello', { ad: escape(nickname) }) : t('sub')}</p><div class="levels">${rows}</div>`, true);
    bind();
  }
  // Resimli örnek: [kim, [sayfa, kare], yer, yön, topu tutuyor mu]
  const PICTURES = {
    pas: [[['c', 'high', 185, 1]], [['c', 'low', 185, 1]]],
    sur: [[['c', 'lunge', 250, -1], ['a', 'drib0', 130, 1, 'far']], [['c', 'lunge', 250, -1], ['a', 'drib0', 130, 1, 'near']]],
    pivot: [[['a', 'pivot', 120, -1, 1], ['c', 'lowSlide', 240, -1]], [['a', 'overWind', 130, 1, 1], ['c', 'lowSlide', 240, -1]]],
    turnike: [[['a', 'top', 185, 1, 1]], [['a', 'gather', 185, 1, 1]]],
    sut: [[['a', 'dip', 185, 1, 1]], [['a', 'release', 185, 1]]],
    perde: [[['b', 'screen', 200, 1], ['c', 'low', 290, -1], ['a', 'drib0', 80, 1, 1]], [['b', 'run', 200, 1], ['c', 'low', 290, -1], ['a', 'drib0', 80, 1, 1]]],
    iki: [[['a', 'ready', 60, 1, 1], ['c', 'low', 160, 1], ['b', 'catch', 300, -1]], [['a', 'ready', 60, 1, 1], ['c', 'high', 225, 1], ['b', 'catch', 310, -1]]],
    verkac: [[['a', 'run', 60, 1], ['c', 'low', 190, 1], ['b', 'ready', 310, -1, 1]], [['c', 'low', 120, -1], ['a', 'catch', 220, -1], ['b', 'ready', 320, -1, 1]]],
  };
  function intro() {
    const id = R.level(K.S).drill;
    const fig = (n) => `<figure><canvas width="370" height="230" data-case="${n}" aria-hidden="true"></canvas><figcaption>${t(`${id}.case${n}`)}</figcaption></figure>`;
    const skip = K.S.bitti[K.S.li] ? `<button type="button" class="go plain" data-ga-action="hazir">${t('ui.play')}</button>` : '';
    sheet(`<h2>${t(`${id}.title`)}</h2><p>${t(`${id}.intro`)}</p><div class="cases">${fig(1)}${fig(2)}</div><p>${t(`${id}.introEnd`)}</p><div class="row"><button type="button" class="go" data-demo>${t('ui.demo')}</button>${skip}</div>`);
    for (const c of screen.querySelectorAll('canvas')) {
      const x = c.getContext('2d');
      const cast = PICTURES[id][Number(c.dataset.case) - 1], k = cast.length > 2 ? 0.8 : 1; // üç kişilik resim küçülür, üst üste binmesin
      for (const [kid, name, at, face, ball] of cast) {
        const [s, i] = FRAME[name];
        const foot = ball === 'far' || ball === 'near';
        const put = () => {
          if (!ball) return;
          const a = ANCHOR[kid]?.[s + i] || ANCHOR.a[s + i] || [175, 160];
          const bx = at + face * (a[0] - 128) * 0.9375 * k + (ball === 'far' ? 16 : 0), by = 226 - (250 - a[1]) * 0.9375 * k - (ball === 'far' ? 22 : ball === 'near' ? -14 : 0);
          x.drawImage(ballSprite, bx - 17 * k, (name === 'drib0' ? by + 20 : by) - 17 * k, 34 * k, 34 * k);
        };
        if (foot && ball === 'far') put();
        x.save(); x.translate(at, 0); x.scale(face, 1);
        x.drawImage(IMG[`${s}_${kid}`], (i % 4) * 256, Math.floor(i / 4) * 256, 256, 256, -120 * k, 226 - 240 * (250 / 256) * k, 240 * k, 240 * k);
        x.restore();
        if (ball !== 'far') put();
      }
    }
    screen.querySelector('[data-demo]').addEventListener('click', () => { wake(); SES.play('click'); startDemo(); });
    bind();
  }
  function startDemo() {
    const l = R.level(K.S);
    demo = S.make(l.drill, 3 + K.S.li); // doğru oyuncu bir kez oynar: örnek
    demoT = 0; shotMark = null;
    sheet(''); chrome(true, false); feedback(''); buttonsFor = ''; camera(demo, 0, true);
  }
  let demoT = 0;
  function demoStep() {
    if (demoT < 0.9) { demoT += S.DT; return; } // önce sahneye bakmak için kısa an
    S.tick(demo, S.bot(demo)); effects(demo);
    if (demo.wins >= 1 && demo.pt >= 1.1) endDemo();
    else { demoT += S.DT; if (demoT > 25) endDemo(); }
  }
  function endDemo() { demo = null; K.api.step('hazir'); toast(t('ui.yourTurn')); }
  function finished() {
    const li = K.S.li, id = R.level(K.S).drill;
    const next = li + 1 < R.LEVELS.length ? `<button type="button" class="go" data-ga-action="sonraki">${t('ui.next')}</button>` : `<button type="button" class="go" data-ga-action="geri">${t('ui.menu')}</button>`;
    sheet(`<h2>${t('ui.learnt')} ✓</h2><p>${t(`${id}.done`)}</p><div class="row">${next}<button type="button" class="go plain" data-ga-action="tekrar">${t('ui.again')}</button></div>`);
    bind();
  }
  /** Ekran değiştiyse yeniden kurar. */
  function sync() {
    const st = K.S, key = demo ? 'demo' : `${st.screen}|${st.li}|${st.plays}`;
    if (key === shown) return;
    shown = key;
    release();
    if (demo) return;
    if (st.screen === 'menu') { chrome(false, false); menu(); }
    else if (st.screen === 'intro') { chrome(false, false); $('toast').classList.remove('show'); intro(); }
    else if (st.screen === 'done') { chrome(false, false); finished(); }
    else {
      sheet(''); chrome(true, true); buttons(R.level(st).buttons); shotMark = null; trail.length = 0; sparks = [];
      feedback(''); camera(st.w, 0, true); SES.play('duduk');
    }
  }
  $('menu').textContent = '☰ ' + t('ui.menu');
  $('menu').addEventListener('click', () => { if (demo) { demo = null; shown = ''; } press('geri'); });
  K.on((ev) => {
    if (ev !== 'step') { shown = ''; buttonsFor = ''; sync(); return; }
    if (K.S.w) effects(K.S.w);
    sync(); relay(); save(); hud();
  });

  // ------------------------------------------------------------------ döngü
  const times = [], costs = [];
  let last = 0, acc = 0;
  function step() {
    const w = world();
    if (demo) demoStep();
    else if (K.S.screen === 'play') {
      const order = w.order;
      R.tik(K.S, input());
      if (K.S.w) effects(K.S.w);
      if (K.S.w && K.S.w.order !== order) { feedback(''); shotMark = null; camera(K.S.w, 0, false); } // yeni deneme
      relay(); save(); sync();
    }
    const now = world();
    clock += S.DT;
    if (now.phase === 'turnike') shotMark = { ...S.meter(now), at: clock }; else if (shotMark) shotMark.at = Math.min(shotMark.at, clock);
    rimShake = Math.max(0, rimShake - S.DT * 2.5); netSway = Math.max(0, netSway - S.DT * 1.4);
    for (const s of sparks) s.t -= S.DT;
    sparks = sparks.filter((s) => s.t > 0);
    if (toastT > 0) { toastT -= S.DT; if (toastT <= 0) $('toast').classList.remove('show'); }
    camera(now, S.DT, false);
  }
  function render() {
    const w = world(), b = w.ball;
    if (w.flight) { trail.push(project(b.x, b.y, b.z)); if (trail.length > 5) trail.shift(); } else trail.length = 0;
    draw(w, guidedNow());
  }
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); if (last) times.push(now - last); last = now;
    if (times.length > 600) times.shift();
    if (MANUAL) return;
    if (freeze > 0) freeze -= dt;
    else { acc += dt; while (acc >= S.DT) { if (!driven) step(); else { clock += S.DT; } acc -= S.DT; } }
    const a = performance.now(); render(); costs.push(performance.now() - a); if (costs.length > 600) costs.shift();
  }
  addEventListener('resize', () => { resize(); camera(world(), 0, true); render(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); SES.pause(); } else SES.resume(); });
  bridge.on('init', (p) => {
    nickname = (p && p.profile && p.profile.nickname) || '';
    const back = p && p.savedSnapshot ? R.restored(p.savedSnapshot) : null;
    if (back && K.S.screen === 'menu') { K.api.restore(back); if (back.mute) SES.set(true); }
    if (p && p.muted) SES.set(true);
    muteLabel(); shown = ''; sync();
  });
  bridge.on('set_muted', (p) => { SES.set(!!p.muted); muteLabel(); });
  bridge.on('pause', () => { release(); SES.pause(); save(); });
  bridge.on('resume', () => SES.resume());

  resize();
  K.api.structureWitness = () => R.structureWitness();
  // Oyun dışarıdan api.step ile sürülürken (doğrulayıcı) canlı saat, gerçek bir dokunuş ya da tuş gelene dek bekler.
  window.__GA__ = { ...K.api, step: (id) => { driven = true; return K.api.step(id); }, reset: (...a) => { driven = true; return K.api.reset(...a); } };
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { driven = false; }, true);
  K.api.reset(Number(params.get('seed')) || (MANUAL ? 1 : 1 + Math.floor(Math.random() * 100000)));
  driven = false;
  idle = S.make('pas', 5);
  sync(); camera(idle, 0, true); render();
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  $('loading').hidden = true;
  window.__ready = true;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.key) });
  requestAnimationFrame(loop);

  // Deneme kancası: ölçüm ve kare kare ilerletme.
  window.__BK__ = {
    get world() { return world(); }, get state() { return K.S; }, get demo() { return !!demo; }, get boxes() { return drawn; }, times, costs, project, ERA,
    go(n) { K.S.open.fill(true); demo = null; if (K.S.screen !== 'menu') K.api.step('geri'); K.api.step(`level-${n}`); K.api.step('hazir'); driven = false; camera(world(), 0, true); render(); },
    step(n, inp) {
      for (let i = 0; i < n; i++) {
        if (demo) demoStep();
        else if (K.S.screen === 'play') {
          const order = K.S.w.order;
          R.tik(K.S, inp || {}); if (K.S.w) effects(K.S.w);
          if (K.S.w && K.S.w.order !== order) { feedback(''); camera(K.S.w, 0, false); }
          relay(); sync();
        }
        const now = world(); clock += S.DT;
        if (now.phase === 'turnike') shotMark = { ...S.meter(now), at: clock };
        camera(now, S.DT, false);
        if (now.flight) { trail.push(project(now.ball.x, now.ball.y, now.ball.z)); if (trail.length > 5) trail.shift(); } else trail.length = 0;
      }
      draw(world(), guidedNow());
    },
  };
})();
