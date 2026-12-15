// Kuvvet Arenası (G06-02-04) v9 — görünüm. Kurallar rules.js'te; görünüm durumu okur, eylemleri kernel'e iletir.
// Dünya: robot arenası (proje sahibinin görselleri, assets/imported). Kuvvet okları, cetvel ve ızgara fizik ölçeği
// doğru kalsın diye kodla çizilir. Her adım türünün dokunmatik kontrolü dünyadaki "etkileşim bandında" durur.
(async function () {
  const t0 = await window.GAI18n;
  const t = (k, v) => { try { return t0(k, v); } catch { return ''; } };
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const SP = window.KA_SPRITES;
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => FAST || reduced.matches;
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage'); const g = canvas.getContext('2d');
  const hot = $('hotspots'); const nbBody = $('nb-body'); const fb = $('feedback'); const tools = $('tools');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const FONT = '"Atkinson Hyperlegible Next", sans-serif';

  // ------------------------------------------------------------ görseller
  const img = {};
  const load = (name, src) => new Promise((res) => { const im = new Image(); im.onload = res; im.onerror = res; im.src = src; img[name] = im; });
  await Promise.all([...Object.entries(SP).map(([n, s]) => load(n, s.src)), load('arena', 'assets/backgrounds/arena.webp')]);
  const ready = (n) => img[n] && img[n].complete && img[n].naturalWidth > 0;
  /** Sprite'ı ayak noktası (pivot) (x, y)'ye h yüksekliğinde çiz. Tüm robot sprite'ları sağa bakar; flip sola çevirir. */
  function sprite(name, x, y, h, { flip = false, rot = 0, alpha = 1 } = {}) {
    const s = SP[name]; if (!s || !ready(name)) return;
    const k = h / s.h; g.save(); g.globalAlpha = alpha; g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1);
    g.drawImage(img[name], -s.px * k, -s.py * k, s.w * k, s.h * k); g.restore();
  }

  // ------------------------------------------------------------ ses: efekt ve müzik ayrı (WebAudio sentez; dosya/lisans yok)
  let muted = params.has('mute'); let musicOn = false; let ac = null;
  const actx = () => (ac = ac || new AudioContext());
  const tone = (f, d = 0.12, type = 'sine', v = 0.15, delay = 0, slide = 0) => {
    if (muted || FAST) return;
    try {
      const a = actx(); const o = a.createOscillator(), gn = a.createGain(); const ts = a.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, ts); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, ts + d);
      gn.gain.setValueAtTime(0.0001, ts); gn.gain.exponentialRampToValueAtTime(v, ts + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, ts + d);
      o.connect(gn).connect(a.destination); o.start(ts); o.stop(ts + d + 0.02);
    } catch { /* ses yoksa sessiz devam */ }
  };
  const noise = (d = 0.4, f0 = 400, f1 = 2400, v = 0.12) => {
    if (muted || FAST) return;
    try {
      const a = actx(); const len = Math.floor(a.sampleRate * d); const buf = a.createBuffer(1, len, a.sampleRate); const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = a.createBufferSource(); src.buffer = buf; const bp = a.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f0, a.currentTime); bp.frequency.exponentialRampToValueAtTime(f1, a.currentTime + d);
      const gn = a.createGain(); gn.gain.value = v; src.connect(bp).connect(gn).connect(a.destination); src.start();
    } catch { /* sessiz */ }
  };
  const sfx = {
    tick: () => tone(660, 0.05, 'triangle', 0.06),
    ok: () => { tone(659, 0.12); tone(988, 0.2, 'sine', 0.12, 0.09); },
    warn: () => tone(180, 0.25, 'triangle', 0.12, 0, 0.8),
    run: () => { noise(0.9, 300, 1800, 0.1); tone(110, 0.6, 'sawtooth', 0.04, 0, 1.6); },
    cheer: () => { noise(0.7, 900, 2600, 0.07); tone(784, 0.15, 'sine', 0.1, 0.05); tone(1175, 0.3, 'sine', 0.08, 0.18); },
  };
  const SCALE = [262, 294, 330, 392, 440, 523, 587]; const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 2, 4]; let beat = 0;
  setInterval(() => { if (!musicOn || muted || FAST || document.hidden) return; const n = PATTERN[beat++ % PATTERN.length]; tone(SCALE[n], 0.35, 'sine', 0.035); if (beat % 4 === 1) tone(SCALE[n] / 2, 0.6, 'triangle', 0.025); }, 420);
  const muteBtn = $('mute'), musicBtn = $('music');
  const syncAudio = () => {
    muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn');
    musicBtn.setAttribute('aria-pressed', String(!musicOn)); musicBtn.textContent = musicOn ? t('ui.musicOn') : t('ui.musicOff');
  };
  muteBtn.addEventListener('click', () => { muted = !muted; syncAudio(); });
  musicBtn.addEventListener('click', () => { musicOn = !musicOn; syncAudio(); });
  syncAudio();

  // ------------------------------------------------------------ kamera
  const REG = { x: 60, y: 110, w: 880, h: 650 };
  const cam = { s: 1, ox: 0, oy: 0, W: 0, H: 0, dpr: 1, box: { x: 0, y: 0, w: 1, h: 1 } };
  function resizeCanvas() {
    cam.dpr = Math.min(window.devicePixelRatio || 1, 2); cam.W = innerWidth; cam.H = innerHeight;
    canvas.width = Math.round(cam.W * cam.dpr); canvas.height = Math.round(cam.H * cam.dpr);
    canvas.style.width = `${cam.W}px`; canvas.style.height = `${cam.H}px`;
  }
  function fitCamera() {
    const portrait = cam.H > cam.W;
    const hud = $('hud').getBoundingClientRect(); const nb = $('notebook').getBoundingClientRect();
    const bar = document.querySelector('.band.bottom').getBoundingClientRect();
    document.documentElement.style.setProperty('--bar-h', `${Math.ceil(cam.H - bar.top)}px`);
    const top = hud.bottom + 4;
    const box = portrait ? { x: 0, y: top, w: cam.W, h: Math.max(160, nb.top - 6 - top) } : { x: 0, y: top, w: Math.max(200, nb.left - 8), h: Math.max(160, bar.top - 2 - top) };
    cam.box = box; cam.s = Math.min(box.w / REG.w, box.h / REG.h);
    cam.ox = box.x + (box.w - REG.w * cam.s) / 2 - REG.x * cam.s; cam.oy = box.y + (box.h - REG.h * cam.s) / 2 - REG.y * cam.s;
  }
  const toScreen = (x, y) => ({ x: cam.ox + x * cam.s, y: cam.oy + y * cam.s });

  // ------------------------------------------------------------ yerleşim (dünya birimi)
  const FLOOR = 440; const CX = 500; const BAND = 560; // etkileşim bandı 560–760
  const SQ = 34; // cetvel/ızgara karesi
  const pxPerN = (fs) => Math.min(30, 300 / Math.max(1, ...fs.map((f) => (f.q ? 4 : f.n))));

  // ------------------------------------------------------------ deney animasyonu (görünüm; kurallar yalnız sonucu bilir)
  const DUR = 1600;
  const anim = { at: null, start: 0, taskId: null, list: null, outcome2: null, trio: null, sparks: [], win: 0 };
  const animFor = (T) => anim.at !== null && anim.taskId === T.id;
  const elapsed = (T, now) => (animFor(T) ? (still() ? 1e9 : now - anim.start) : 0);
  /** Hız/konum profili. Aşamalar: still, startR/L, faster, slower, steady, stop. v0: −1/0/+1. */
  function kin(list, v0, ms) {
    let v = v0 * 160, x = 0; const dt = 1 / 30; const total = list.length * DUR / 1000; const tEnd = Math.min(ms / 1000, total);
    for (let tm = 0; tm < tEnd; tm += dt) {
      const seg = list[Math.min(list.length - 1, Math.floor(tm / (DUR / 1000)))]; const a = 220;
      if (seg === 'faster') v += Math.sign(v || 1) * a * dt;
      else if (seg === 'slower' || seg === 'stop') { const nv = v - Math.sign(v) * a * dt * (seg === 'stop' ? 1.8 : 0.8); v = Math.sign(nv) === Math.sign(v) ? nv : 0; }
      else if (seg === 'startR') v += a * dt;
      else if (seg === 'startL') v -= a * dt;
      x += v * dt;
    }
    return { v, x, done: ms / 1000 >= total };
  }
  const listFor = (T) => (animFor(T) ? anim.list : []);

  // ------------------------------------------------------------ çizim yardımcıları
  function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  /** Rozet stilli kuvvet oku (sheet'teki ok rozetleriyle uyumlu): kalın gövde, beyaz kontur, iç parlaklık. */
  function arrow(x0, y0, len, color, { axis = 'x', w = 14, dashed = false, alpha = 1, ticks = 0 } = {}) {
    if (!len) return;
    const d = Math.sign(len); const L = Math.abs(len); const head = Math.min(26, L * 0.6);
    g.save(); g.globalAlpha = alpha; g.translate(x0, y0); if (axis === 'y') g.rotate(-Math.PI / 2); g.scale(d, 1);
    g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(L - head, -w / 2); g.lineTo(L - head, -w); g.lineTo(L, 0); g.lineTo(L - head, w); g.lineTo(L - head, w / 2); g.lineTo(0, w / 2); g.closePath();
    if (dashed) g.setLineDash([10, 8]);
    g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = color; g.fill(); g.setLineDash([]);
    g.globalAlpha = alpha * 0.35; g.fillStyle = '#fff'; g.fillRect(2, -w / 2 + 2, Math.max(0, L - head - 4), w / 4); g.globalAlpha = alpha;
    if (ticks) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; for (let k = 1; k * ticks < L - head; k++) { g.beginPath(); g.moveTo(k * ticks, -w / 2); g.lineTo(k * ticks, w / 2); g.stroke(); } }
    g.restore();
  }
  function label(text, x, y, color = '#fff', bg = '#10243acc', size = 18) {
    g.save(); g.font = `700 ${size}px ${FONT}`; const w = g.measureText(text).width + 16;
    const lo = (cam.box.x - cam.ox) / cam.s + w / 2 + 4, hi = (cam.box.x + cam.box.w - cam.ox) / cam.s - w / 2 - 4;
    if (lo < hi) x = Math.max(lo, Math.min(hi, x));
    g.fillStyle = bg; rr(x - w / 2, y - size * 0.78, w, size * 1.5, 10); g.fill(); g.strokeStyle = '#ffffffaa'; g.lineWidth = 2; g.stroke();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); g.restore();
  }
  function wrap(text, x, y, maxW, lh, align = 'center') {
    g.textAlign = align; const words = String(text).split(' '); let line = '', yy = y;
    for (const w of words) { const tst = line ? `${line} ${w}` : w; if (g.measureText(tst).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = tst; }
    if (line) g.fillText(line, x, yy); return yy;
  }
  const COL = { pos: '#e03131', neg: '#1971c2', net: '#7048e8', bal: '#2f9e44', motion: '#2f9e44' };
  const fColor = (dir) => (dir > 0 ? COL.pos : COL.neg);
  const fLabel = (f) => `${f.label ? `${f.label} ` : ''}${f.q ? '?' : f.n} N`;

  // ------------------------------------------------------------ arka plan
  const BOARD = new Set(['lab', 'grid', 'compass', 'gauge', 'deform']);
  function drawBackground(scene) {
    g.fillStyle = '#0f2238'; g.fillRect(0, 0, cam.W, cam.H);
    g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
    if (ready('arena')) {
      const x0 = (0 - cam.ox) / cam.s, x1 = (cam.W - cam.ox) / cam.s;
      const w = Math.max(1200, x1 - x0 + 40); const h = w * img.arena.naturalHeight / img.arena.naturalWidth;
      const x = (x0 + x1) / 2 - w / 2; const y = FLOOR + 40 - h * 0.86;
      g.drawImage(img.arena, x, y, w, h);
      const fade = g.createLinearGradient(0, y + h - 120, 0, y + h); fade.addColorStop(0, '#0f223800'); fade.addColorStop(1, '#0f2238'); g.fillStyle = fade; g.fillRect(x, y + h - 120, w, 121);
      g.fillStyle = '#0f2238'; g.fillRect(x, y + h, w, 3000);
    }
    if (BOARD.has(scene)) { g.fillStyle = '#0b1a2bb8'; g.fillRect(-3000, -3000, 7000, 7000); }
    g.restore();
  }

  // ------------------------------------------------------------ sahneler
  /** Kuvvet kaynakları (robotlar): iten nesnenin arkasında, çeken halatla önünde. Sol takım mavi, sağ takım sarı. */
  function robotLayout(T, forces, cx) {
    const cnt = { L: 0, R: 0 };
    return forces.map((f) => {
      const role = f.role || (T.scene === 'push' || T.scene === 'push2' ? 'push' : 'pull');
      const side = role === 'push' ? -f.dir : f.dir; const key = side < 0 ? 'L' : 'R'; const k = cnt[key]++;
      const x = role === 'push' ? cx + side * (100 + k * 84) : cx + side * (190 + k * 84);
      return { x, side, role };
    });
  }
  const OBJ_H = { crate: 100, cart: 84, car: 64, boat: 70, sled: 56, 'crate-hang': 170, lift: 150, stone: 80 };
  const objName = (T) => T.obj || (T.scene === 'cart' ? 'cart' : T.scene === 'ball' ? 'ball' : 'crate');
  function drawBall(x, y, spin) {
    g.save(); g.translate(x, y - 34); g.rotate(spin); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.strokeStyle = '#10243a'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#10243a'; for (let i = 0; i < 5; i++) { const a = i * 1.257; g.beginPath(); g.arc(Math.cos(a) * 19, Math.sin(a) * 19, 7, 0, 7); g.fill(); } g.restore();
  }
  /** Kuvvet okları, uygulama noktasından başlar; aynı yöndekiler ayrı şeritlerde (6. sınıf gösterimi). */
  function forceArrows(forces, cx, y0, ppn, { reveal = true, max = 3 } = {}) {
    const lanes = { 1: 0, '-1': 0 };
    for (const f of forces) {
      if (f.on === false || (f.n === 0 && !f.q) || (f.hidden && !reveal)) continue;
      const lane = Math.min(max, lanes[f.dir]++); const y = y0 - lane * 42;
      const dir = f.drawnWrong && !reveal ? -f.dir : f.dir; const len = (f.q ? 4 : f.n) * ppn;
      const start = f.wrongStart && !reveal ? cx + dir * 110 : cx;
      arrow(start, y, dir * len, fColor(dir), { w: 14, ticks: ppn >= 14 ? ppn : 0, dashed: !!f.q });
      label(fLabel(f), start + dir * (len + 44), y, '#fff', fColor(dir), 17);
    }
  }
  const POINT_XY = { 'left-mid': [-60, -50], 'right-mid': [60, -50], top: [0, -104], center: [0, -50], floor: [-140, 4] };

  function drawHorizontal(S, T, st, now) {
    const name = objName(T); const moving = !!T.v0;
    const prof = kin(listFor(T), T.v0, elapsed(T, now));
    const dx = moving ? 0 : Math.max(-260, Math.min(260, prof.x));
    const cx = CX + dx;
    // zemin çizgileri: hareketli sahnede kamera nesneyi izler, zemin akar
    const v = moving ? (animFor(T) ? prof.v : T.v0 * 160) : 0;
    scroll += v * frameDt;
    g.strokeStyle = '#ffffff40'; g.lineWidth = 4;
    for (let i = -3; i < 16; i++) { const x = (((i * 100 - scroll) % 1500) + 1500) % 1500 - 300; g.beginPath(); g.moveTo(x, FLOOR + 16); g.lineTo(x + 44, FLOOR + 16); g.stroke(); }
    if (T.scene === 'door') {
      const open = S.si > 0;
      g.fillStyle = '#8d5524'; rr(cx - 50, FLOOR - 220, open ? 40 : 100, 220, 8); g.fill(); g.strokeStyle = '#5a3415'; g.lineWidth = 6; g.stroke();
      if (!open) { g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(cx + 30, FLOOR - 110, 9, 0, 7); g.fill(); }
      sprite('blue-walk', cx - 150, FLOOR, 150);
      label(t('world.door'), cx, FLOOR - 240, '#10243a', '#fff', 17);
      return;
    }
    const lay = robotLayout(T, S.f, cx);
    const pushing = animFor(T) && !prof.done;
    S.f.forEach((f, i) => { // ipler
      const p = lay[i]; if (f.on === false || p.role !== 'pull') return;
      g.strokeStyle = '#e9c46a'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + p.side * 52, FLOOR - 48); g.quadraticCurveTo((cx + p.x) / 2, FLOOR - 30, p.x - p.side * 26, FLOOR - 78); g.stroke();
    });
    S.f.forEach((f, i) => {
      const p = lay[i]; const on = f.on !== false && f.n > 0;
      const team = p.side < 0 ? 'blue' : 'yellow';
      const pose = !on ? `${team}-idle` : p.role === 'push' ? 'blue-push' : `${team}-pull`;
      const bob = still() ? 0 : Math.sin(now / 300 + i) * 2;
      sprite(pose, p.x, FLOOR + bob, 150, { flip: p.side > 0, alpha: f.on === false ? 0.8 : 1, rot: pushing && on ? p.side * 0.04 : 0 });
      label(f.id, p.x, FLOOR + 24, '#10243a', '#ffffffdd', 15);
    });
    if (name === 'ball') drawBall(cx, FLOOR, moving ? scroll / 34 : prof.x / 34); else sprite(name, cx, FLOOR, OBJ_H[name] || 100);
    if (moving) { // hareket yönü (kuvvet değil): kesikli yeşil + hız çizgileri
      arrow(cx - T.v0 * 70, FLOOR + 52, T.v0 * 140, COL.motion, { w: 8, dashed: true });
      label(t('world.motion'), cx + T.v0 * 140, FLOOR + 52, '#fff', COL.motion, 15);
      g.strokeStyle = '#ffffffaa'; g.lineWidth = 4; const sp = Math.min(70, Math.abs(v) / 4);
      for (let i = 0; i < 3; i++) { const x0 = cx - T.v0 * (90 + i * 14); g.beginPath(); g.moveTo(x0, FLOOR - 76 + i * 18); g.lineTo(x0 - T.v0 * sp, FLOOR - 76 + i * 18); g.stroke(); }
    }
    const ay = FLOOR - 52; const ppn = pxPerN(S.f);
    g.strokeStyle = '#ffffff99'; g.lineWidth = 2; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(cx, ay); g.lineTo(cx, 210); g.stroke(); g.setLineDash([]);
    forceArrows(S.f, cx, 300, ppn, { reveal: !(st && (st.k === 'point' || st.k === 'pick') && S.si === 0) });
    if (T.balancer && S.balance) { arrow(cx, 210, S.balance * ppn, COL.bal, { w: 14 }); label(`${t('world.balF')} ${Math.abs(S.balance)} N`, cx + Math.sign(S.balance) * (Math.abs(S.balance) * ppn + 80), 210, '#fff', COL.bal, 17); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, ay, 8, 0, 7); g.fill(); g.strokeStyle = '#10243a'; g.lineWidth = 3; g.stroke();
    if (st && st.k === 'point') st.pts.forEach((p) => { const [px, py] = POINT_XY[p]; g.strokeStyle = '#ffd43b'; g.lineWidth = 3; g.setLineDash([4, 4]); g.beginPath(); g.arc(cx + px, FLOOR + py, 28, 0, 7); g.stroke(); g.setLineDash([]); });
  }
  function drawLift(S, T, now) {
    const name = T.obj === 'lift' ? 'lift' : T.obj === 'crate' ? 'crate' : 'crate-hang';
    const prof = kin(listFor(T).map((s) => s), T.v0, elapsed(T, now));
    const yk = Math.max(-120, Math.min(120, -prof.x * 0.6));
    const cy = FLOOR + 10 + yk;
    if (name === 'crate-hang') { g.strokeStyle = '#ced4da'; g.lineWidth = 6; g.beginPath(); g.moveTo(CX, 120); g.lineTo(CX, cy - OBJ_H[name] + 6); g.stroke(); }
    else if (name === 'crate') { g.fillStyle = '#8d5524'; rr(CX - 150, FLOOR + 10, 300, 22, 6); g.fill(); }
    sprite(name, CX, cy, OBJ_H[name]);
    const ppn = Math.min(14, 120 / Math.max(1, ...S.f.map((f) => f.n)));
    const lanes = { 1: 0, '-1': 0 };
    for (const f of S.f) {
      if (f.on === false || (f.n === 0 && !f.q)) continue;
      const lane = lanes[f.dir]++; const x = CX + 110 + lane * 60; const len = (f.q ? 4 : f.n) * ppn; const y = cy - 70;
      arrow(x, y, f.dir * len, fColor(f.dir), { axis: 'y', w: 14 });
      label(fLabel(f), x, y - f.dir * (len + 22), '#fff', fColor(f.dir), 16);
    }
    if (T.balancer && S.balance) { const len = Math.abs(S.balance) * ppn; arrow(CX - 120, cy - 70, S.balance * ppn, COL.bal, { axis: 'y', w: 14 }); label(`${t('world.balF')} ${Math.abs(S.balance)} N`, CX - 120, cy - 70 - Math.sign(S.balance) * (len + 22), '#fff', COL.bal, 16); }
  }
  function drawRows(S, T, now) {
    const rows = T.scene === 'twin'
      ? [[S.f, T.v0, anim.list], [T.forces2 || [], T.v02, anim.outcome2 ? [anim.outcome2] : null]]
      : T.trio.map((fs, i) => [fs.map((f) => ({ ...f, on: true })), T.v0, anim.trio ? [anim.trio[i]] : null]);
    const gap = T.scene === 'twin' ? 170 : 112; const hh = T.scene === 'twin' ? 66 : 50;
    rows.forEach(([fs, v0, list], r) => {
      const y = 290 + r * gap - (T.scene === 'twin' ? 0 : 40);
      g.fillStyle = '#ffffff26'; rr(100, y + 6, 800, 10, 5); g.fill();
      label(String.fromCharCode(65 + r), 118, y - 26, '#10243a', '#ffd43b', 18);
      const prof = animFor(T) && list ? kin(list, v0, elapsed(T, now)) : { x: 0 };
      const x = CX + Math.max(-280, Math.min(280, prof.x * (v0 ? 0.5 : 1)));
      sprite(T.heavy2 && r === 1 ? 'stone' : 'cart', x, y, hh);
      if (v0) arrow(x - v0 * 40, y + 28, v0 * 80, COL.motion, { w: 6, dashed: true });
      forceArrows(fs, x, y - hh - 16, Math.min(14, 110 / Math.max(1, ...fs.map((f) => f.n))), { max: 1 });
    });
  }
  function drawGauge(S, T, st) {
    const G = T.gauge; const x = 380, top = 170, len = 230; const per = G.per || 1; const divs = G.divs || 10;
    g.strokeStyle = '#ced4da'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 118); g.lineTo(x, top - 50); g.stroke();
    g.fillStyle = '#e9ecef'; rr(x - 70, top - 34, 140, len + 70, 26); g.fill(); g.strokeStyle = '#1c3d5a'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(x, top - 48, 14, 0, 7); g.fill(); g.strokeStyle = '#1c3d5a'; g.lineWidth = 4; g.stroke();
    g.font = `700 18px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = '#10243a';
    for (let i = 0; i <= divs; i++) {
      const y = top + (i * len) / divs; g.strokeStyle = '#10243a'; g.lineWidth = i % 5 === 0 ? 4 : 2;
      g.beginPath(); g.moveTo(x + 22, y); g.lineTo(x + (i % 5 === 0 ? 50 : 40), y); g.stroke();
      if (G.unit !== '?' && (divs <= 10 || i % 2 === 0)) { g.textAlign = 'left'; g.fillText(String(i * per), x + 54, y); }
    }
    g.textAlign = 'center'; g.fillText(G.unit === '?' ? '?' : 'N', x + 52, top - 18);
    let mark = G.zero && S.zeroed ? 0 : G.mark ?? 0;
    if (G.pull && S.f[0]) mark = S.f[0].n / per;
    if (st && st.k === 'order' && S.ordered.length) mark = (parseInt(st.items[S.ordered[S.ordered.length - 1]], 10) || 0) / per;
    const py = top + (Math.max(0, Math.min(divs, mark)) * len) / divs;
    g.strokeStyle = '#868e96'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, top - 26); for (let i = 1; i <= 14; i++) g.lineTo(x + (i % 2 ? 12 : -12), top - 26 + (i * (py - top + 20)) / 14); g.stroke();
    g.fillStyle = '#e03131'; rr(x - 24, py - 6, 70, 12, 6); g.fill();
    g.strokeStyle = '#495057'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, py + 6); g.lineTo(x, top + len + 60); g.stroke();
    if (G.pull || G.mark || (st && st.k === 'order')) sprite('crate', x, top + len + 140, 84);
    sprite('pink-clip', 760, FLOOR + 60, 200);
    if (G.zero && S.zeroed) label(t('world.zeroed'), x + 190, top, '#fff', COL.bal, 17);
  }
  function drawGrid(T, st) {
    const scale = st && st.k === 'ruler' ? st.scale : T.scaleShow;
    g.fillStyle = '#fff'; rr(100, 140, 800, 350, 14); g.fill();
    g.strokeStyle = '#dbe4ff'; g.lineWidth = 1.5;
    for (let x = 126; x <= 876; x += SQ) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x, 480); g.stroke(); }
    for (let y = 150; y <= 480; y += SQ) { g.beginPath(); g.moveTo(110, y); g.lineTo(890, y); g.stroke(); }
    label(t('world.scale', { s: scale }), 230, 176, '#10243a', '#ffd43b', 18);
    (T.show || []).forEach((a, i) => {
      const y = 260 + i * 76; const x0 = 330;
      arrow(x0, y, a.dir * a.sq * SQ, fColor(a.dir), { w: 14, ticks: SQ });
      if (a.label) label(a.label, x0 + a.dir * (a.sq * SQ) / 2, y - 32, '#fff', fColor(a.dir), 16);
    });
    if (!(T.show || []).length) sprite('pink-clip', 790, 480, 170);
  }
  function drawCompass(T) {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(CX, 300, 150, 0, 7); g.fill(); g.strokeStyle = '#7048e8'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#10243a'; g.font = `700 24px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('K', CX, 176); g.fillText('G', CX, 424); g.fillText('D', CX + 126, 300); g.fillText('B', CX - 126, 300);
    const f = (T.forces || [])[0];
    if (f) { arrow(CX, 300, f.dir * Math.min(110, f.n * 9), fColor(f.dir), { w: 14 }); label(`${f.n} N`, CX + f.dir * 60, 258, '#fff', fColor(f.dir), 17); }
    else { arrow(CX - 10, 286, 100, COL.pos, { w: 12 }); arrow(CX + 10, 318, -100, COL.neg, { w: 12 }); }
    sprite('green-run', 820, FLOOR + 20, 140);
  }
  function drawDeform(S, st) {
    [['sponge', 220, 'Sünger'], ['squish', 500, 'Oyun hamuru'], ['spring', 780, 'Yay']].forEach(([n, x, name], i) => {
      const squash = st && st.k === 'sort' && S.placed[i] !== undefined ? 0.65 : 1;
      g.save(); g.translate(x, FLOOR - 120); g.scale(1, squash); sprite(n, 0, 0, 110); g.restore();
      label(name, x, FLOOR - 96, '#10243a', '#fff', 16);
    });
  }
  function drawLab(T) {
    sprite('pink-clip', 170, FLOOR + 40, 200);
    g.fillStyle = '#f8f9fa'; rr(300, 150, 560, 290, 22); g.fill(); g.strokeStyle = '#7048e8'; g.lineWidth = 6; g.stroke();
    sprite('ico-flask', 350, 214, 56);
    g.fillStyle = '#7048e8'; g.font = `700 26px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t('world.lab'), 600, 200);
    g.fillStyle = '#10243a'; g.font = `600 20px ${FONT}`; wrap(T.skill, 580, 262, 470, 28);
    sprite('dyn-spring', 820, 430, 150);
  }
  function drawRuler(S, st, now) {
    const target = st.ansN / st.scale; const col = st.bal ? COL.bal : COL.net;
    const pulse = still() ? 0.7 : 0.55 + 0.3 * Math.sin(now / 250); const ghost = R.ghost(S);
    if (st.axis === 'y') {
      const x = 800, y0 = 470; const m = R.MAX.y;
      g.fillStyle = '#ffffffe6'; rr(x - 42, y0 - m * SQ - 30, 84, 2 * m * SQ + 60, 16); g.fill();
      g.strokeStyle = '#1c3d5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0 - m * SQ); g.lineTo(x, y0 + m * SQ); g.stroke();
      for (let k = -m; k <= m; k++) { g.lineWidth = k ? 2 : 4; g.beginPath(); g.moveTo(x - 12, y0 - k * SQ); g.lineTo(x + 12, y0 - k * SQ); g.stroke(); }
      if (ghost) arrow(x, y0, target * SQ, col, { axis: 'y', w: 12, dashed: true, alpha: pulse });
      if (S.arrow) arrow(x, y0, S.arrow * SQ, col, { axis: 'y', w: 14, ticks: SQ });
      label(`${Math.abs(S.arrow) * st.scale} N`, x, y0 + m * SQ + 52, '#fff', col, 16);
      return;
    }
    const y = 650; const m = R.MAX.x;
    g.fillStyle = '#ffffffe6'; rr(CX - m * SQ - 30, y - 52, 2 * m * SQ + 60, 90, 16); g.fill();
    g.fillStyle = '#10243a'; g.font = `700 18px ${FONT}`; g.textBaseline = 'middle';
    g.textAlign = 'left'; g.fillText(t('ruler.left'), CX - m * SQ - 18, y - 32); g.textAlign = 'right'; g.fillText(t('ruler.right'), CX + m * SQ + 18, y - 32);
    g.textAlign = 'center'; g.fillText(t('world.scale', { s: st.scale }), CX, y - 32);
    g.strokeStyle = '#1c3d5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(CX - m * SQ, y); g.lineTo(CX + m * SQ, y); g.stroke();
    for (let k = -m; k <= m; k++) { g.lineWidth = k ? 2 : 4; g.beginPath(); g.moveTo(CX + k * SQ, y - 8); g.lineTo(CX + k * SQ, y + 12); g.stroke(); }
    if (ghost) arrow(CX, y, target * SQ, col, { w: 12, dashed: true, alpha: pulse });
    if (S.arrow) arrow(CX, y, S.arrow * SQ, col, { w: 14, ticks: SQ });
    label(S.arrow ? `${Math.abs(S.arrow)} kare × ${st.scale} N = ${Math.abs(S.arrow) * st.scale} N` : '0 N', CX, y + 28, '#fff', col, 16);
  }
  function drawClaim(T) {
    if (!T.claim) return;
    sprite('yellow-thumb', 130, 310, 140);
    g.font = `700 18px ${FONT}`; const w = 340;
    g.fillStyle = '#fff4e6'; rr(200, 124, w, 104, 16); g.fill(); g.strokeStyle = '#e8590c'; g.lineWidth = 3; g.setLineDash([8, 5]); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#10243a'; g.textBaseline = 'alphabetic'; wrap(`${t('world.claimer')}: ${T.claim}`, 214, 154, w - 28, 24, 'left');
  }
  function drawSparks() {
    for (const p of anim.sparks) { p.x += p.vx * frameDt; p.y += p.vy * frameDt; p.vy += 600 * frameDt; p.life -= frameDt; g.globalAlpha = Math.max(0, p.life); g.fillStyle = p.c; g.fillRect(p.x, p.y, 8, 8); }
    g.globalAlpha = 1; anim.sparks = anim.sparks.filter((p) => p.life > 0);
  }
  let scroll = 0, frameDt = 0, lastNow = performance.now(), dirty = true;
  function drawWorld(now) {
    const S = K.S; frameDt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
    g.setTransform(cam.dpr, 0, 0, cam.dpr, 0, 0);
    if (S.done) {
      drawBackground('arena'); g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
      sprite('ico-trophy', CX, 400, 200); sprite('blue-cheer', 270, FLOOR + 40, 180); sprite('pink-cheer', 730, FLOOR + 40, 180, { flip: true }); drawSparks(); g.restore(); return;
    }
    const T = R.task(S); const st = R.step(S);
    drawBackground(T.scene);
    g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
    switch (T.scene) {
      case 'lift': drawLift(S, T, now); break;
      case 'twin': case 'trio': drawRows(S, T, now); break;
      case 'gauge': drawGauge(S, T, st); break;
      case 'grid': drawGrid(T, st); break;
      case 'compass': drawCompass(T); break;
      case 'deform': drawDeform(S, st); break;
      case 'lab': drawLab(T); break;
      default: drawHorizontal(S, T, st, now);
    }
    drawClaim(T);
    if (st.k === 'ruler') drawRuler(S, st, now);
    if (anim.win > now) sprite('ico-star', 880, 200 - (anim.win - now) / 40, 70);
    drawSparks();
    g.restore();
  }

  // ------------------------------------------------------------ dünya eylemleri (hotspotlar)
  function place(el, wx, wy) { const p = toScreen(wx, wy); el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; return p; }
  function bubble(text, wx, wy, promptKey) {
    const q = document.createElement('p'); q.className = 'world-q'; q.textContent = text;
    const p = toScreen(wx, wy); q.style.left = `${p.x}px`; q.style.bottom = `${cam.H - p.y}px`;
    q.style.maxWidth = `${Math.min(cam.box.w - 16, 840 * cam.s)}px`;
    if (promptKey) q.dataset.gaPrompt = promptKey;
    hot.append(q); return q;
  }
  function button(action, cls, text, parent) {
    const b = document.createElement('button'); b.type = 'button'; b.className = cls; if (action) b.dataset.gaAction = action;
    if (text !== null && text !== undefined) b.textContent = text; parent.append(b); return b;
  }
  /** Öğeleri etkileşim bandında satır/sütun düzenine koy (dünya koordinatı, sol üst köşe). */
  function grid(n, y0, { cols = 3, h = 64, x0 = 80, x1 = 920, gap = 14 } = {}) {
    const c = Math.max(1, Math.min(cols, n)); const rows = Math.ceil(n / c); const w = (x1 - x0 - gap * (c - 1)) / c;
    return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / c); const inRow = Math.min(c, n - r * c); const off = ((c - inRow) * (w + gap)) / 2; return { x: x0 + off + (i % c) * (w + gap), y: y0 + r * (h + 10), w, h, rows }; });
  }
  function sign(action, text, pos, { pressed = null, ghost = false, cls = '', disabled = false } = {}) {
    const b = button(action, `sign ${cls}`, text, hot); place(b, pos.x, pos.y);
    b.style.width = `${pos.w * cam.s}px`; b.style.minHeight = `${Math.max(52, pos.h * cam.s)}px`;
    if (pressed !== null) b.setAttribute('aria-pressed', String(pressed));
    if (ghost) b.classList.add('ghost'); if (disabled) b.disabled = true;
    return b;
  }
  function checkBtn(ids, wx, wy) { if (!ids.has('check')) return null; const c = button('check', 'check-w', t('ui.check'), hot); place(c, wx, wy); return c; }
  const firstStep = (S) => !S.served && S.li === 0 && S.si === 0;
  const firstTask = (S) => !S.served && S.li === 0; // ilk görev: her adımda bir sonraki ipucu (onboarding)

  function layoutHotspots(S, legal) {
    hot.replaceChildren();
    if (S.done) return;
    const T = R.task(S); const st = R.step(S); const ids = new Set(legal.map((a) => a.id));
    const good = R.ghost(S) ? R.goodActions(S) : new Set();
    const askY = BAND - 10;
    switch (st.k) {
      case 'pick': case 'multi': {
        bubble(st.ask, CX, askY, firstStep(S) ? 'pick' : null);
        const n = st.opts.length; const pos = grid(n, BAND, { cols: n === 4 ? 2 : 3, h: n > 3 ? 54 : 70 });
        st.opts.forEach((o, i) => {
          const b = sign(`opt-${i}`, null, pos[i], { pressed: st.k === 'multi' ? S.sel.includes(i) : null, ghost: good.has(`opt-${i}`) });
          b.append(document.createTextNode(o));
        });
        if (st.k === 'multi') checkBtn(ids, CX, BAND + pos[0].rows * 64 + 34);
        break;
      }
      case 'num': bubble(st.ask, CX, askY + 70, null); break; // tuş takımı defterde (klavye yansıtmalı)
      case 'ruler': {
        const mk = (id, txt, wx, wy, aria) => { const b = button(ids.has(id) ? id : null, 'tip', txt, hot); b.setAttribute('aria-label', aria); if (!ids.has(id)) b.disabled = true; if (good.has(id)) b.classList.add('ghost'); place(b, wx, wy); };
        if (st.axis === 'y') {
          bubble(st.ask, 520, askY, null);
          mk('tip-u', '▲', 880, 330, t('ui.tipUp')); mk('tip-d', '▼', 880, 610, t('ui.tipDown')); checkBtn(ids, 780, 724);
        } else {
          bubble(st.ask, CX, 588, null);
          mk('tip-l', '◀', CX - 170, 735, t('ui.tipLeft')); mk('tip-r', '▶', CX + 170, 735, t('ui.tipRight')); checkBtn(ids, CX, 735);
        }
        break;
      }
      case 'set': case 'combo': case 'dirs': {
        bubble(st.ask, CX, askY, null);
        const items = S.f.map((f, i) => ({ f, i })).filter(({ f }) => f.adj || f.tog || f.flip);
        const wCtl = Math.min(840, items.length * 250); const pos = grid(items.length, BAND, { cols: 4, h: 104, x0: CX - wCtl / 2, x1: CX + wCtl / 2 });
        items.forEach(({ f, i }, k) => {
          const box = document.createElement('div'); box.className = 'ctl'; hot.append(box); place(box, pos[k].x, pos[k].y); box.style.width = `${pos[k].w * cam.s}px`;
          const head = document.createElement('p'); head.className = 'ctl-h';
          const arr = f.axis === 'y' ? (f.dir > 0 ? '↑' : '↓') : (f.dir > 0 ? '→' : '←');
          head.textContent = `${f.id} ${arr} ${f.on === false ? t('ui.off') : `${f.q ? '?' : f.n} N`}`; box.append(head);
          const row = document.createElement('div'); row.className = 'ctl-r'; box.append(row);
          const add = (id, txt, aria) => { const b = button(ids.has(id) ? id : null, 'mini', txt, row); b.setAttribute('aria-label', aria); if (!ids.has(id)) b.disabled = true; if (good.has(id)) b.classList.add('ghost'); };
          if (f.adj && st.k !== 'dirs') { add(`dec-${i}`, '−', t('ui.dec', { f: f.id })); add(`inc-${i}`, '+', t('ui.inc', { f: f.id })); }
          if (f.tog && st.k !== 'dirs') add(`tog-${i}`, f.on === false ? t('ui.add') : t('ui.remove'), t('ui.toggle', { f: f.id }));
          if (f.flip) add(`flip-${i}`, '⇄', t('ui.flip', { f: f.id }));
        });
        const yb = BAND + (pos[0] ? pos[0].rows : 1) * 114 + 24;
        const net = R.netOf(S.f) + (T.balancer ? S.balance : 0); const vert = T.scene === 'lift';
        const nl = document.createElement('p'); nl.className = 'net-live';
        nl.textContent = t('world.netLive', { n: Math.abs(net), d: net === 0 ? '' : vert ? (net > 0 ? '↑' : '↓') : (net > 0 ? '→' : '←') }) + (st.k === 'combo' ? ` · ${t('world.combos', { k: S.combos.length, n: st.count })}` : '');
        hot.append(nl); place(nl, 330, yb); checkBtn(ids, 720, yb);
        break;
      }
      case 'point': {
        bubble(st.ask, CX, askY, null);
        st.pts.forEach((p, i) => { const [dx, dy] = POINT_XY[p]; const b = button(`pt-${i}`, 'pt', String.fromCharCode(65 + i), hot); b.setAttribute('aria-label', `${String.fromCharCode(65 + i)}: ${st.labels[i]}`); if (good.has(`pt-${i}`)) b.classList.add('ghost'); place(b, CX + dx, FLOOR + dy); });
        const pos = grid(st.labels.length, BAND, { cols: 3, h: 60 });
        st.labels.forEach((l, i) => sign(`pt-${i}`, `${String.fromCharCode(65 + i)}: ${l}`, pos[i], { ghost: good.has(`pt-${i}`), cls: 'card' }));
        break;
      }
      case 'sort': {
        const left = st.show.filter((i) => S.placed[i] === undefined);
        const posI = grid(left.length, 445, { cols: 3, h: 50 });
        bubble(st.ask, CX, 435, null);
        left.forEach((i, k) => sign(ids.has(`item-${i}`) ? `item-${i}` : null, st.items[i], posI[k], { pressed: S.chosen === i, ghost: good.has(`item-${i}`), cls: 'card' }));
        const posB = grid(st.bins.length, 590, { cols: st.bins.length, h: 110 });
        st.bins.forEach((bn, j) => {
          const el = sign(ids.has(`bin-${j}`) ? `bin-${j}` : null, null, posB[j], { ghost: good.has(`bin-${j}`), cls: 'bin', disabled: !ids.has(`bin-${j}`) });
          const h = document.createElement('strong'); h.textContent = bn; el.append(h);
          for (const [i, bj] of Object.entries(S.placed)) if (bj === j) { const s = document.createElement('span'); s.className = 'chip'; s.textContent = st.items[i]; el.append(s); }
        });
        break;
      }
      case 'order': {
        bubble(st.ask, CX, askY, null);
        const left = st.show.filter((i) => !S.ordered.includes(i));
        const pos = grid(left.length, BAND, { cols: st.items.length > 4 ? 3 : 2, h: 52 });
        left.forEach((i, k) => sign(`item-${i}`, st.items[i], pos[k], { ghost: good.has(`item-${i}`), cls: 'card' }));
        const seq = document.createElement('p'); seq.className = 'seq';
        seq.textContent = S.ordered.length ? S.ordered.map((i, k) => `${k + 1}. ${st.items[i]}`).join(' → ') : t('world.orderEmpty');
        hot.append(seq); place(seq, CX, 700);
        break;
      }
      case 'build': {
        bubble(st.ask, CX, 470, null);
        const sp = document.createElement('p'); sp.className = 'sentence';
        sp.textContent = st.slots.map(([opts], i) => (S.slots[i] === undefined ? '……' : opts[S.slots[i]])).join(' ');
        hot.append(sp); place(sp, CX, 505);
        st.slots.forEach(([opts], i) => {
          const pos = grid(opts.length, 545 + i * 60, { cols: opts.length, h: 48, x0: 100, x1: 900 });
          opts.forEach((o, j) => sign(`slot-${i}-${j}`, o, pos[j], { pressed: S.slots[i] === j, ghost: good.has(`slot-${i}-${j}`), cls: 'chipbtn' }));
        });
        checkBtn(ids, CX, 545 + st.slots.length * 60 + 26);
        break;
      }
      case 'run': { bubble(st.ask, CX, askY + 40, firstTask(S) ? 'run' : null); const b = button('run', 'lever', t('ui.run'), hot); place(b, CX, 660); break; }
      case 'next': { bubble(t('ui.nextAsk'), CX, askY + 40, firstTask(S) ? 'next' : null); const b = button('next', 'lever', t('ui.next'), hot); place(b, CX, 660); break; }
      default: break;
    }
  }

  // ------------------------------------------------------------ deney defteri
  function renderNotebook(S, legal) {
    nbBody.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    const el = (tag, cls, text, parent = nbBody) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent.append(e); return e; };
    if (S.done) { el('p', 'prompt', t('ending')); examReport(S, el); return; }
    const T = R.task(S); const st = R.step(S); const lv = R.level(S);
    el('h2', null, t('nb.level', { n: lv.n, title: lv.title }));
    const card = el('div', 'task');
    el('p', 'tid', `${t('nb.task')} ${T.id}${T.variant ? ` · ${t('nb.variant')}` : ''} · ${t(`phase.${R.isExam(S) ? 'exam' : R.modelTask(S) ? 'model' : 'guided'}`)}`, card);
    el('p', 'q', T.question, card);
    if (R.isExam(S)) el('p', 'examnote', t('nb.examNote')); else el('p', 'rule', t(`rule.L${lv.n}`));
    if (S.f.length && !['lab', 'grid', 'compass'].includes(T.scene)) {
      const tab = el('table', 'ftab');
      for (const f of S.f) {
        const tr = document.createElement('tr'); const vert = f.axis === 'y';
        const dirW = t(`w.${vert ? (f.dir > 0 ? 'U' : 'D') : (f.dir > 0 ? 'R' : 'L')}`);
        for (const [c, txt] of [['', f.id], ['', f.label || t('nb.force')], ['arr', f.on === false ? t('ui.off') : `${f.q ? '?' : f.n} N ${dirW}`]]) { const td = document.createElement('td'); if (c) td.className = c; td.textContent = txt; tr.append(td); }
        tab.append(tr);
      }
      if (T.v0) { const tr = document.createElement('tr'); for (const txt of ['↔', t('nb.motion'), t(`w.${T.scene === 'lift' ? (T.v0 > 0 ? 'U' : 'D') : (T.v0 > 0 ? 'R' : 'L')}`)]) { const td = document.createElement('td'); td.textContent = txt; tr.append(td); } tab.append(tr); }
    }
    el('p', 'prompt', st.k === 'next' ? t('ui.nextAsk') : st.ask);
    if (st.k === 'num') {
      const fr = el('div', 'row'); el('span', null, t('nb.answer'), fr);
      el('span', 'val', `${S.val || '▍'}${st.unit ? ` ${st.unit}` : ''}`, fr);
      const pad = el('div', 'keypad'); pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', t('ui.keypad'));
      for (const k of ['7', '8', '9', 'del', '4', '5', '6', '0', '1', '2', '3', 'check']) {
        if (k === 'del') { const del = button('key-del', 'key', '⌫', pad); del.setAttribute('aria-label', t('ui.del')); del.setAttribute('aria-keyshortcuts', 'Backspace'); }
        else if (k === 'check') { const c = button('check', 'key check', '✓', pad); c.setAttribute('aria-label', t('ui.check')); c.setAttribute('aria-keyshortcuts', 'Enter'); }
        else button(`key-${k}`, 'key', k, pad).setAttribute('aria-keyshortcuts', k);
      }
      const good = R.ghost(S) ? R.goodActions(S) : new Set();
      for (const b of pad.querySelectorAll('button')) { if (!ids.has(b.dataset.gaAction)) b.disabled = true; if (good.has(b.dataset.gaAction)) b.classList.add('ghost'); }
    }
  }
  function examReport(S, el) {
    const ex = Object.entries(S.exam); if (!ex.length) return;
    el('p', 'rule', t('nb.examScore', { ok: ex.filter(([, v]) => v).length, n: ex.length }));
    const wrong = ex.filter(([, v]) => !v).map(([id]) => id.replace('v', ''));
    if (wrong.length) {
      const lv = [...new Set(wrong.flatMap((id) => R.CONTENT[id].reviewLevels || []))].sort((a, b) => a - b);
      el('p', 'examnote', t('nb.examReview', { ids: wrong.join(', '), levels: lv.join(', ') }));
    }
  }

  // ------------------------------------------------------------ HUD, araçlar, harita
  let lastAction = null;
  function fbText(f, S) {
    const v = f.vars || {};
    switch (f.key) {
      case 'why': return v.why;
      case 'say': return v.q;
      case 'solved': return t('fb.solved', { s: v.solution });
      case 'examWrong': return t('fb.examWrong', { m: v.misconception, r: v.repair, l: (v.reviewLevels || []).join(', ') });
      case 'hint1': return t(`rule.L${v.n}`);
      case 'hint2': return t(`hint.${v.k}`);
      case 'hint3': return t('hint.show');
      default: return t(f.key, v) || t('fb.try');
    }
  }
  function renderHud(S) {
    const lv = R.level(S);
    $('level').textContent = t('hud.level', { n: lv.n, phase: t(`phase.${S.done || R.isExam(S) ? 'exam' : R.modelTask(S) ? 'model' : 'guided'}`) });
    $('goal').textContent = lv.title;
    $('progress').textContent = S.done ? t('hud.done') : t('hud.task', { i: S.ti + 1, n: (lv.taskIds || S.retest).length });
    const f = S.feedback || { key: 'intro', tone: 'info', vars: {} };
    fb.textContent = fbText(f, S); fb.dataset.tone = f.tone;
    if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;
    const won = K.api.status() === 'won';
    $('result').hidden = !won; $('result').textContent = t('ending');
    const end = $('end-actions'); end.replaceChildren();
    if (won) { const b = button(null, 'ga-button tool', t('ui.again'), end); b.setAttribute('data-ga-restart', ''); b.setAttribute('data-ga-ui', 'restart'); }
  }
  function renderTools(S, legal) {
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (ids.has('hint')) button('hint', 'ga-button tool', t('ui.hint', { n: S.taskHint, m: R.maxHint(S) }), tools);
    button('listen', 'ga-button tool', t('ui.listen'), tools);
    button(null, 'ga-button tool', t('ui.map'), tools).addEventListener('click', openMap);
  }
  const mapDlg = $('map');
  function openMap() {
    const S = K.S; const list = $('map-list'); list.replaceChildren();
    for (const [i, l] of R.LEVELS.entries()) {
      const b = button(null, 'opt', `${l.n}. ${l.title} · ${t(`phase.${l.phase}`)}${S.completed[l.id] ? ' ✓' : ''}`, list);
      b.disabled = i > S.unlocked; b.addEventListener('click', () => { jump(i); mapDlg.close(); });
    }
    mapDlg.showModal();
  }
  $('map-close').addEventListener('click', () => mapDlg.close());
  function jump(li) { const snap = K.api.snapshot(); if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); render(); } }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncAudio();
    if (p.savedSnapshot) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
    render();
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncAudio(); });
  bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

  // ------------------------------------------------------------ eylem
  function onStep(action) {
    const S = K.S; const id = action.id; lastAction = id;
    const evs = S.events || [];
    if (/^(tip|key|inc|dec|flip|tog|slot|item)-/.test(id)) sfx.tick();
    if (evs.some((e) => e.type === 'sim') && S.sim) {
      anim.at = S.sim.at; anim.start = performance.now(); anim.taskId = S.sim.taskId;
      anim.list = S.sim.stages || [S.sim.outcome]; anim.outcome2 = S.sim.outcome2; anim.trio = S.sim.trio; sfx.run();
    }
    if (evs.some((e) => e.type === 'served')) { sfx.cheer(); anim.win = performance.now() + 1400; burst(); }
    else if (S.feedback?.tone === 'ok' && !evs.some((e) => e.type === 'sim')) sfx.ok();
    if (S.feedback?.tone === 'warn') sfx.warn();
    relay(evs); save();
  }
  function burst() {
    if (still()) return;
    for (let i = 0; i < 26; i++) anim.sparks.push({ x: CX, y: 340, vx: (Math.random() - 0.5) * 520, vy: -200 - Math.random() * 320, life: 1, c: ['#ffd43b', '#ff922b', '#74c0fc', '#69db7c'][i % 4] });
  }
  // Dokunmatik: eylem parmak kalkınca (pointerup) işlenir; ardından gelen sentetik click yok sayılır.
  let pressed = null, touchDone = 0;
  document.addEventListener('pointerdown', (e) => { pressed = e.pointerType === 'mouse' ? null : e.target.closest('[data-ga-action]'); });
  document.addEventListener('pointerup', (e) => {
    const b = pressed; pressed = null;
    if (!b || e.pointerType === 'mouse' || !b.isConnected || b.disabled) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    if (!hit || !b.contains(hit)) return;
    if (ac && ac.state === 'suspended') ac.resume();
    touchDone = performance.now(); K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('pointercancel', () => { pressed = null; });
  document.addEventListener('click', (e) => {
    if (ac && ac.state === 'suspended') ac.resume();
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (e.detail > 0 && performance.now() - touchDone < 700) return; // dokunuşun sentetik click'i
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  // Fiziksel klavye: rakam/Backspace/Enter tuş takımını; ok tuşları cetvel ucunu yansıtır.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const legal = new Set(K.api.legalActions().map((a) => a.id));
    const map = { ArrowLeft: 'tip-l', ArrowRight: 'tip-r', ArrowUp: 'tip-u', ArrowDown: 'tip-d', Backspace: 'key-del', Enter: 'check' };
    const id = /^[0-9]$/.test(e.key) ? `key-${e.key}` : map[e.key];
    if (id && legal.has(id)) { e.preventDefault(); K.api.step(id); }
  });
  let prevTask = null;
  function render() {
    const S = K.S; const legal = K.api.legalActions();
    const T = S.done ? null : R.task(S);
    if (T && T.id !== prevTask) { if (anim.taskId !== T.id) anim.at = null; prevTask = T.id; }
    renderHud(S); renderNotebook(S, legal); renderTools(S, legal);
    fitCamera(); layoutHotspots(S, legal);
    dirty = true;
  }
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else lastAction = null; scheduleRender(); });
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: 'kuvvet-arenasi', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  addEventListener('resize', () => { resizeCanvas(); render(); });
  resizeCanvas(); render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    if (dirty || !reduced.matches || anim.sparks.length) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
