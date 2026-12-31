// Kelime Fabrikası — görünüm. Kurallar rules.js'te; burada yalnız çizim, ip benzetimi (sim.js), dokunuş, ses ve köprü var.
import * as ERA from './era-graphics.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, S0 = window.KF_SIM, C = window.KF_CONTENT;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (id) => document.getElementById(id);
const canvas = $('stage'), g = canvas.getContext('2d'), world = $('world'), hot = $('hot');
const H = 800;
let W = 1280, scale = 1, ox = 0, oy = 0, childName = '';

// ------------------------------------------------------------ görseller
const images = {};
const img = (name) => {
  if (!images[name]) { const i = new Image(); i.src = `assets/${name}.webp`; i.onload = () => { dirty = true; }; images[name] = i; }
  return images[name];
};
const ready = (i) => i.complete && i.naturalWidth > 0;
for (const n of ['bg', 'civi-idle', 'civi-cheer', 'civi-puzzled', 'civi-point', 'machine', 'block', 'crate']) img(n);

// ------------------------------------------------------------ ses
let muted = params.has('mute'), audio = null;
fetch('assets/audio/audio-manifest.json').then((r) => r.json()).then((manifest) => {
  audio = window.MasalAudio.create({ base: 'assets/audio/', manifest, muted, captionEl: $('caption') });
}).catch(() => {});
const play = (n) => audio?.play(n);
const muteBtn = $('mute');
const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); };
muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
syncMute();

// ------------------------------------------------------------ yerleşim
const RAIL = 118;
let L = {};
function resize() {
  const vw = innerWidth, vh = innerHeight;
  W = Math.round(Math.min(1900, Math.max(1150, H * vw / vh)));
  scale = Math.min(vw / W, vh / H); ox = (vw - W * scale) / 2; oy = (vh - H * scale) / 2;
  ERA.configureCanvas2D(canvas, g, vw, vh, { quality: 'HIGH', reducedMotion: reduced.matches });
  canvas.style.width = `${vw}px`; canvas.style.height = `${vh}px`;
  world.style.width = `${W}px`; world.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
  const mw = 360;
  L = {
    civi: { x: 8, y: 540, w: 210, h: 250 },
    bubble: { x: 228, y: 646, w: Math.min(W - mw - 240, 760), h: 146 },
    machine: { x: W - mw - 4, y: 290, w: mw, h: 508 },
    wordCx: (W - mw) / 2 + 40,
    bin: { y: 540 },
  };
  const b = L.bubble; Object.assign($('bubble').style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
  place($('next'), b.x + b.w - 244, b.y + b.h / 2 - 38); place($('retie'), b.x + b.w - 244, b.y + b.h / 2 - 38);
  Object.assign($('end').style, { left: `${W / 2 - 340}px`, top: '190px', width: '680px' });
  built = null; back = null; sprites.clear(); dirty = true;
}
const place = (el, x, y) => { el.style.left = `${x}px`; el.style.top = `${y}px`; };

// ------------------------------------------------------------ sahne kurulumu
let built = null, V = null, dirty = true, timers = [];
const later = (ms, fn) => timers.push(setTimeout(fn, ms));
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
const itemKey = (S) => `${S.i}:${S.queue[S.i].key}:${W}`;

function build(S) {
  clearTimers();
  const it = R.item(S);
  built = itemKey(S);
  V = { it, sim: null, crates: [], falling: false, bad: 0, sleep: 0, sparks: [] };
  if (it.kind === 'word') {
    const n = Array.from(it.word).length, pitch = Math.min(100, 700 / n);
    V.tile = pitch * 0.94;
    V.sim = S0.settle(S0.makeWord({ n, pitch, cx: L.wordCx, railY: RAIL, ropeLen: 190 }));
    V.rest = V.sim.pts.map((p) => ({ x: p.x, y: p.y }));
    if (S.stage === 'solved') {
      if (!it.cuts.length) { V.sim.pts.forEach((p) => { p.y = p.py = L.bin.y; }); S0.cutRope(V.sim, 0); S0.cutRope(V.sim, 1); V.binned = true; }
      else { for (const k of it.cuts) S0.cut(V.sim, k); V.sim.pts.forEach((p, i) => { const q = apart(i, it.cuts); p.x = p.px = q.x; p.y = p.py = q.y; }); S0.winch(V.sim, targets(it.cuts)); }
    } else {
      for (const k of S.cuts) S0.cut(V.sim, k);
      S.ropes.forEach((on, i) => { if (!on) S0.cutRope(V.sim, i); });
      if (S.ropes.some((on) => !on)) S0.settle(V.sim, 900, L.bin.y + 4);
    }
  } else {
    const n = Array.from(it.root).length, p = 78;
    const xs = [0.2, 0.47, 0.74].map((f) => Math.round((W - L.machine.w) * f + 90));
    V.tile = p * 0.94;
    V.rootPts = Array.from({ length: n }, (_, i) => ({ x: L.wordCx - ((n + 2) * p) / 2 + p / 2 + i * p, y: 500 }));
    V.dock = { x: V.rootPts[n - 1].x + p / 2 + 74, y: 500 };
    V.crates = it.options.map((_, i) => i).map((slot) => {
      const o = it.options[S.order[slot]];
      const ax = xs[slot], len = 190, a = -0.42;
      const c = { slot, s: o.s, ax, ay: RAIL, len, x: ax + Math.sin(a) * len, y: RAIL + Math.cos(a) * len, held: true, vx: 0, vy: 0, a };
      c.hx = c.x; c.hy = c.y; return c;
    });
    if (S.stage === 'solved') { const c = V.crates[S.picked]; if (c) { c.held = false; c.docked = true; c.x = V.dock.x; c.y = V.dock.y; } }
  }
  buildButtons(S);
}
/** Kesilen parçaların ayrı ve düz duracağı yerler. */
function apart(i, cuts) {
  const part = cuts.filter((k) => k <= i).length;
  return { x: V.rest[i].x + (part - cuts.length / 2) * 84, y: V.rest[i].y + 10 };
}
const targets = (cuts) => V.sim.pts.map((_, i) => apart(i, cuts));

// ------------------------------------------------------------ dokunma hedefleri (benzetim noktalarını izler)
let buttons = [];
function buildButtons(S) {
  hot.replaceChildren(); buttons = [];
  if (S.done || S.stage !== 'work') return;
  const add = (action, label, w, h, at) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.gaAction = action;
    b.setAttribute('aria-label', label); b.style.width = `${w}px`; b.style.height = `${h}px`;
    hot.append(b); const o = { b, w, h, at }; buttons.push(o); return o;
  };
  const it = V.it, legal = new Set(K.api.legalActions().map((a) => a.id));
  if (it.kind === 'word') {
    const ch = Array.from(it.word);
    for (let k = 1; k < ch.length; k++) if (legal.has(`cut-${k}`)) add(`cut-${k}`, t('ui.cutGap', { a: ch[k - 1], b: ch[k] }), Math.min(88, V.sim.pitch), V.tile + 36,
      () => mid(V.sim.pts[k - 1], V.sim.pts[k], 0, -14));
    for (const [side, key] of [['L', 'ui.ropeL'], ['R', 'ui.ropeR']]) if (legal.has(`rope-${side}`)) add(`rope-${side}`, t(key), 84, 84, () => ropeTag(side === 'L' ? 0 : 1));
  } else for (const c of V.crates) add(`drop-${c.slot}`, t('ui.crate', { s: c.s }), 176, 190, () => ({ x: c.x, y: c.y - 38 }));
  // Yalnız en baştaki rehberli örnekte, hiç yanlış yokken: kesilecek bağın üstünde yanıp sönen parmak izi.
  if (S.i === 0 && S.wrong === 0) for (const k of it.cuts || []) {
    const b = hot.querySelector(`[data-ga-action="cut-${k}"]`); if (!b) continue;
    const cue = document.createElement('span'); cue.className = 'cue'; cue.dataset.gaFirstCue = `cut-${k}`; b.append(cue);
  }
  syncButtons();
}
const mid = (a, b, dx = 0, dy = 0) => ({ x: (a.x + b.x) / 2 + dx, y: (a.y + b.y) / 2 + dy });
const ropeTag = (i) => { const r = V.sim.ropes[i], p = V.sim.pts[r.p]; return { x: r.ax + (p.x - r.ax) * 0.3, y: r.ay + (p.y - r.ay) * 0.3 }; };
function syncButtons() {
  for (const o of buttons) { const p = o.at(); o.b.style.left = `${p.x - o.w / 2}px`; o.b.style.top = `${p.y - o.h / 2}px`; }
}

// ------------------------------------------------------------ kural adımına görsel karşılık
function react(S, id) {
  if (!V) return;
  if (id.startsWith('cut-')) {
    const k = Number(id.slice(4)); spark(mid(V.sim.pts[k - 1], V.sim.pts[k])); play('cut');
    S0.winch(V.sim, null); S0.cut(V.sim, k); V.sleep = 0;
    // Kesilen uçlar birbirinden itilir: sallanma görülsün.
    for (let i = 0; i < V.sim.pts.length; i++) V.sim.pts[i].px += i < k ? 1.6 : -1.6;
    if (R.item(S).cuts.includes(k)) {
      if (S.stage === 'solved') later(reduced.matches ? 0 : 1100, () => { S0.winch(V.sim, targets(V.it.cuts)); V.sleep = 0; play('join'); });
    } else later(1500, () => { S0.join(V.sim, k); S0.winch(V.sim, V.rest); V.sleep = 0; play('join'); later(900, () => { S0.winch(V.sim, null); }); });
  } else if (id.startsWith('rope-')) {
    const side = id === 'rope-L' ? 0 : 1; spark(ropeTag(side)); play('cut'); S0.winch(V.sim, null); S0.cutRope(V.sim, side); V.sleep = 0;
    if (S.stage === 'solved') { V.binned = true; later(700, () => play('clack')); }
    else if (S.ropes[0] && S.ropes[1]) { V.bounce = true; later(1000, () => { V.bounce = false; S0.tieAll(V.sim); for (const k of V.it.cuts) S0.join(V.sim, k); S0.winch(V.sim, V.rest); V.sleep = 0; play('join'); later(1100, () => S0.winch(V.sim, null)); }); }
  } else if (id === 'retie') { S0.tieAll(V.sim); S0.winch(V.sim, V.rest); V.sleep = 0; later(800, () => S0.winch(V.sim, null)); play('join'); }
  else if (id.startsWith('drop-')) {
    const c = V.crates[Number(id.slice(5))]; if (!c) return;
    spark({ x: c.x - 55, y: c.y }); play('cut'); c.held = false; c.w = 0; c.t = 0; V.sleep = 0;
    c.back = S.stage !== 'solved';
    later(reduced.matches ? 0 : 520, () => play('clack'));
  }
}
function spark(p) { V.sparks.push({ x: p.x, y: p.y, t: 0 }); }

function stepCrates() {
  for (const c of V.crates) {
    if (c.held) continue;
    c.t += S0.DT;
    if (c.docked) continue;
    if (c.t < 0.45) { c.w += (-2000 / c.len) * Math.sin(c.a) * S0.DT; c.a += c.w * S0.DT; c.x = c.ax + Math.sin(c.a) * c.len; c.y = c.ay + Math.cos(c.a) * c.len; }
    else if (!c.back || c.t < 1.7) { c.x += (V.dock.x - c.x) * 0.09; c.y += (V.dock.y - c.y) * 0.09; if (!c.back && Math.abs(c.x - V.dock.x) < 1) c.docked = true; }
    else { c.x += (c.hx - c.x) * 0.08; c.y += (c.hy - c.y) * 0.08; if (Math.abs(c.x - c.hx) < 1 && Math.abs(c.y - c.hy) < 1) { c.held = true; c.a = -0.42; c.x = c.hx; c.y = c.hy; } }
  }
}

// ------------------------------------------------------------ çizim
function fit(name, x, y, w, h, bottom = true) { const i = img(name); if (!ready(i)) return null; const k = Math.min(w / i.naturalWidth, h / i.naturalHeight); const r = { w: i.naturalWidth * k, h: i.naturalHeight * k }; r.x = x + (w - r.w) / 2; r.y = bottom ? y + h - r.h : y + (h - r.h) / 2; g.drawImage(i, r.x, r.y, r.w, r.h); return r; }
function rope(x1, y1, x2, y2, sag = 0) {
  g.lineCap = 'round';
  g.strokeStyle = '#3a2412'; g.lineWidth = 11; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2); g.stroke();
  g.strokeStyle = '#d9a85c'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#8a5f2c'; g.lineWidth = 6; g.setLineDash([3, 8]); g.stroke(); g.setLineDash([]);
}
function scissors(x, y, r = 19) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#fff4dc'; g.strokeStyle = '#7a5327'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#2b1c14'; g.lineWidth = 3;
  g.beginPath(); g.arc(-7, 7, 4, 0, 7); g.stroke(); g.beginPath(); g.arc(7, 7, 4, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-5, 4); g.lineTo(7, -10); g.moveTo(5, 4); g.lineTo(-7, -10); g.stroke();
  g.restore();
}
const sprites = new Map();
function sprite(key, w, h, paint) {
  const k = Math.max(1, scale * (canvas.width / innerWidth));
  const id = `${key}|${k.toFixed(3)}`;
  let c = sprites.get(id);
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(w / 2, h / 2); paint(x); sprites.set(id, c);
  }
  return c;
}
function block(x, y, size, angle, letter, glow) {
  const i = img('block'), box = size + 60;
  const c = sprite(`b|${letter}|${size.toFixed(1)}|${glow ? 1 : 0}|${ready(i) ? 1 : 0}`, box, box, (p) => {
    p.shadowColor = glow ? '#ffd23c' : 'rgba(0,0,0,.45)'; p.shadowBlur = glow ? 28 : 12; p.shadowOffsetY = glow ? 0 : 9;
    if (ready(i)) p.drawImage(i, -size / 2, -size / 2, size, size); else { p.fillStyle = '#e8c48a'; p.fillRect(-size / 2, -size / 2, size, size); }
    p.shadowColor = 'transparent';
    if (glow) { p.strokeStyle = '#ffb300'; p.lineWidth = 6; p.strokeRect(-size / 2 + 3, -size / 2 + 3, size - 6, size - 6); }
    p.fillStyle = '#2b1c14'; p.font = `600 ${Math.round(size * 0.6)}px KF, system-ui`; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(letter, 0, 2);
  });
  g.save(); g.translate(x, y); g.rotate(angle); g.drawImage(c, -box / 2, -box / 2, box, box); g.restore();
}
let back = null;
function backdrop(dpr) {
  const bg = img('bg');
  if (back && back.ok === ready(bg)) return back.c;
  const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
  const x = c.getContext('2d'); x.scale(dpr, dpr); x.fillStyle = '#241a14'; x.fillRect(0, 0, innerWidth, innerHeight);
  if (ready(bg)) { const k = Math.max(innerWidth / bg.naturalWidth, innerHeight / bg.naturalHeight); x.drawImage(bg, (innerWidth - bg.naturalWidth * k) / 2, (innerHeight - bg.naturalHeight * k) / 2, bg.naturalWidth * k, bg.naturalHeight * k); }
  x.translate(ox, oy); x.scale(scale, scale);
  const gr = x.createLinearGradient(0, RAIL - 14, 0, RAIL + 8); gr.addColorStop(0, '#8d98a3'); gr.addColorStop(1, '#3c444d');
  x.fillStyle = gr; x.fillRect(-400, RAIL - 14, W + 800, 20);
  x.fillStyle = '#c9913a'; for (let px = 40; px < W; px += 120) { x.beginPath(); x.arc(px, RAIL - 4, 5, 0, 7); x.fill(); }
  back = { c, ok: ready(bg) };
  return c;
}
function tag(x, y, text) {
  g.font = '600 24px KF, system-ui'; const w = g.measureText(text).width + 30;
  g.fillStyle = '#16655f'; g.beginPath(); g.roundRect(x - w / 2, y - 19, w, 38, 12); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1);
}
function platform(x, y, w) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + w / 2, y + 26, w / 2 + 12, 16, 0, 0, 7); g.fill();
  const gr = g.createLinearGradient(0, y, 0, y + 30); gr.addColorStop(0, '#b98a4e'); gr.addColorStop(1, '#6d4a22');
  g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, 28, 10); g.fill();
}
function draw(now) {
  const S = K.S, it = V.it;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const dpr = canvas.width / innerWidth;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#241a14'; g.fillRect(0, 0, innerWidth, innerHeight);
  g.drawImage(backdrop(dpr), 0, 0, innerWidth, innerHeight);
  g.translate(ox, oy); g.scale(scale, scale);
  // Çivi ve makine
  const pose = S.done ? 'cheer' : S.fb.tone === 'warn' ? 'puzzled' : S.stage === 'solved' ? 'cheer' : S.fb.tone === 'hint' || S.queue[S.i].guided ? 'point' : 'idle';
  const bob = reduced.matches ? 0 : Math.sin(now / 600) * 3;
  fit(`civi-${pose}`, L.civi.x, L.civi.y + bob, L.civi.w, L.civi.h - bob);
  const m = fit('machine', L.machine.x, L.machine.y, L.machine.w, L.machine.h);
  if (m) Object.assign($('screenbox').style, { left: `${m.x + m.w * SCREEN.x}px`, top: `${m.y + m.h * SCREEN.y}px`, width: `${m.w * SCREEN.w}px`, height: `${m.h * SCREEN.h}px` });
  if (m && !S.done) tag(m.x + m.w / 2, m.y + 8, t('ui.machine'));
  if (it.kind === 'word') drawWord(S, it); else drawBuild(S, it);
  for (const s of V.sparks) {
    const k = s.t / 0.45; if (k >= 1) continue;
    g.strokeStyle = `rgba(255,222,110,${1 - k})`; g.lineWidth = 5;
    for (let a = 0; a < 6.2; a += 0.785) { g.beginPath(); g.moveTo(s.x + Math.cos(a) * (10 + 30 * k), s.y + Math.sin(a) * (10 + 30 * k)); g.lineTo(s.x + Math.cos(a) * (22 + 50 * k), s.y + Math.sin(a) * (22 + 50 * k)); g.stroke(); }
  }
}
const SCREEN = { x: 0.115, y: 0.33, w: 0.77, h: 0.43 };
function drawWord(S, it) {
  const w = V.sim, p = w.pts, ch = Array.from(it.word);
  const work = S.stage === 'work';
  // bütün kelime sandığı: her kelime işinde aynı yerde durur
  const binW = ch.length * w.pitch + 90;
  const c = img('crate'); if (ready(c)) g.drawImage(c, L.wordCx - binW / 2, L.bin.y - 6 + (V.bounce ? -10 : 0), binW, 96);
  for (let i = 0; i < w.ropes.length; i++) {
    const r = w.ropes[i], q = p[r.p];
    g.fillStyle = '#c9913a'; g.beginPath(); g.arc(r.ax, r.ay, 12, 0, 7); g.fill();
    if (r.on && !w.winch) rope(r.ax, r.ay, q.x, q.y - V.tile / 2 + 8);
    else if (r.on) rope(r.ax, r.ay, q.x, q.y - V.tile / 2 + 8, 10);
    else rope(r.ax, r.ay, r.ax + Math.sin(performance.now() / 300) * 8, r.ay + 60);
    if (r.on && work) { const m = ropeTag(i); scissors(m.x, m.y, 21); }
  }
  for (let i = 0; i < w.links.length; i++) if (w.links[i].on) {
    const a = p[i], b = p[i + 1];
    g.strokeStyle = '#5b3b1c'; g.lineWidth = 9; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  const rootLen = Array.from(it.root).length;
  const glow = work && (S.queue[S.i].guided && it.cuts.length || S.hint >= 2);
  p.forEach((q, i) => {
    const a = i > 0 && w.links[i - 1].on ? i - 1 : i, b = a === i && i < p.length - 1 ? i + 1 : i;
    const ang = a === b ? 0 : Math.atan2(p[b].y - p[a].y, p[b].x - p[a].x);
    block(q.x, q.y, V.tile, ang * 0.35, ch[i], glow && i < rootLen);
  });
  if (work && w.links.every((l) => l.on) && w.ropes.every((r) => r.on)) for (let k = 1; k < ch.length; k++) { const m = mid(p[k - 1], p[k]); scissors(m.x, m.y - V.tile / 2 - 22, 15); g.strokeStyle = 'rgba(255,244,220,.9)'; g.setLineDash([5, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(m.x, m.y - V.tile / 2 - 7); g.lineTo(m.x, m.y + V.tile / 2); g.stroke(); g.setLineDash([]); }
  if (S.stage !== 'work') {
    const parts = [0, ...it.cuts, ch.length];
    for (let j = 0; j < parts.length - 1; j++) {
      const a = parts[j], b = parts[j + 1];
      const x = (p[a].x + p[b - 1].x) / 2, y = Math.max(p[a].y, p[b - 1].y) + V.tile / 2 + 30;
      tag(x, y, it.cuts.length ? (j === 0 ? `${t('ui.root')}: ${ch.slice(a, b).join('')}` : `${t('ui.suffix')}: -${ch.slice(a, b).join('')}`) : t('ui.whole'));
    }
  }
}
function drawBuild(S, it) {
  const rootCh = Array.from(it.root);
  const x0 = V.rootPts[0].x - V.tile / 2 - 20;
  platform(x0, V.rootPts[0].y + V.tile / 2, rootCh.length * 78 + 200);
  // kenetlenme yuvası
  g.strokeStyle = '#fff4dc'; g.setLineDash([9, 8]); g.lineWidth = 4; g.beginPath(); g.roundRect(V.dock.x - 70, V.dock.y - 42, 140, 84, 14); g.stroke(); g.setLineDash([]);
  V.rootPts.forEach((q, i) => block(q.x, q.y, V.tile, 0, rootCh[i], false));
  tag((V.rootPts[0].x + V.rootPts.at(-1).x) / 2, V.rootPts[0].y + V.tile / 2 + 52, `${t('ui.root')}: ${it.root}`);
  for (const c of V.crates) {
    g.fillStyle = '#c9913a'; g.beginPath(); g.arc(c.ax, c.ay, 12, 0, 7); g.fill();
    if (c.held) {
      rope(c.ax, c.ay, c.x, c.y - 36);
      const hx = c.x - 112, hy = c.y - 34;
      g.fillStyle = '#4a5560'; g.fillRect(hx - 8, RAIL, 10, hy - RAIL + 8); g.beginPath(); g.arc(hx - 3, hy, 11, 0, 7); g.fill();
      rope(hx, hy, c.x - 66, c.y);
      if (S.stage === 'work') scissors(c.x - 90, c.y - 17, 21);
    } else if (!c.docked) rope(c.ax, c.ay, c.ax + Math.sin(performance.now() / 300) * 8, c.ay + 60);
    board(c);
  }
  if (S.stage !== 'work') tag(V.dock.x, V.dock.y + V.tile / 2 + 52, `${t('ui.suffix')}: -${V.crates[S.picked]?.s ?? it.answer}`);
}
function board(c) {
  const sp = sprite(`c|${c.s}`, 180, 124, (p) => {
    p.shadowColor = 'rgba(0,0,0,.45)'; p.shadowBlur = 10; p.shadowOffsetY = 8;
    const gr = p.createLinearGradient(0, -38, 0, 38); gr.addColorStop(0, '#f2d9a6'); gr.addColorStop(1, '#c99655');
    p.fillStyle = gr; p.beginPath(); p.roundRect(-66, -38, 132, 76, 13); p.fill(); p.shadowColor = 'transparent';
    p.strokeStyle = '#7a5327'; p.lineWidth = 5; p.stroke();
    p.fillStyle = '#c9913a'; for (const [dx, dy] of [[-54, -26], [54, -26], [-54, 26], [54, 26]]) { p.beginPath(); p.arc(dx, dy, 4, 0, 7); p.fill(); }
    p.fillStyle = '#2b1c14'; p.font = '600 46px KF, system-ui'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(c.s, 0, 2);
  });
  g.drawImage(sp, c.x - 90, c.y - 62, 180, 124);
}

// ------------------------------------------------------------ HUD ve metin
let lastAction = null;
function render() {
  const S = K.S;
  if (built !== itemKey(S)) build(S); else buildButtons(S);
  const it = R.item(S), sk = R.skill(S), q = S.queue[S.i];
  $('shift').textContent = t('ui.shift');
  $('order').textContent = it.kind === 'build' ? it.order : t(`order.${sk.id}`, { word: it.word });
  const dots = $('dots'); dots.replaceChildren(...S.queue.map((_, i) => { const li = document.createElement('li'); li.className = i < S.i || (i === S.i && S.stage !== 'work') ? 'done' : i === S.i ? 'now' : ''; return li; }));
  const legal = new Set(K.api.legalActions().map((a) => a.id));
  $('hint').disabled = !legal.has('hint');
  $('next').hidden = !legal.has('next'); $('retie').hidden = !legal.has('retie');
  $('bubble').classList.toggle('with-button', legal.has('next') || legal.has('retie'));
  // İlk siparişten sonraki yönlendirme: sıradaki sipariş düğmesi.
  const first = S.i === 0 && !S.done;
  if (first && S.stage === 'solved') $('next').dataset.gaPrompt = 'next'; else delete $('next').dataset.gaPrompt;
  const fb = S.fb;
  let text = t(fb.key, { tip: sk.tip, name: childName ? ` ${childName}` : '', ...(fb.vars || {}) });
  if (S.i === 0 && S.cuts.length === 0 && fb.key === 'fb.guided' && S.wrong === 0) text = t('fb.hello', { name: childName ? ` ${childName}` : '', tip: sk.tip });
  $('feedback').textContent = text.replace(/“-/g, '“-\u2060');
  $('bubble').dataset.tone = fb.tone;
  if (lastAction) $('feedback').dataset.gaConfirmed = lastAction; else delete $('feedback').dataset.gaConfirmed;
  // Anlam Makinesi: çalışırken kökün/kelimenin resmi, çözülünce anlam cümlesi, tuzakta parçanın resmi.
  const solved = S.stage !== 'work';
  const trapPic = !solved && fb.pic;
  const pic = trapPic || (it.kind === 'build' ? (solved ? it.pic : it.rootPic) : it.pic);
  const el = $('pic'); const src = `assets/p-${pic}.webp`;
  if (el.getAttribute('src') !== src) el.src = src;
  el.style.height = solved ? '42%' : '68%';
  $('mean').textContent = solved ? it.mean.replace(/“-/g, '“-\u2060') : trapPic ? t('ui.cutWas', {}) : it.kind === 'build' ? `${it.root}` : it.word;
  $('screenbox').classList.toggle('warn', !!trapPic);
  const end = $('end'); end.hidden = !S.done;
  if (S.done) { $('endTitle').textContent = t('ending.won', { name: childName ? ` ${childName}` : '' }); $('endSum').textContent = t('ending.sum', { total: S.run.total, clean: S.run.independent }); $('bubble').hidden = true; $('screenbox').hidden = true; }
  else { $('bubble').hidden = false; $('screenbox').hidden = false; }
  dirty = true;
}

// ------------------------------------------------------------ köprü ve kayıt
function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
let saveTimer = null;
function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  childName = String(p.profile?.nickname || '').trim();
  if (p.savedSnapshot?.queue) { try { K.api.restore(p.savedSnapshot); built = null; } catch { /* bozuk kayıt: baştan */ } }
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

// ------------------------------------------------------------ eylem: dokunma ve sürükleyip kesme
function onStep(action) {
  const S = K.S; lastAction = action.id;
  react(S, action.id);
  const ev = S.events || [];
  if (ev.some((e) => e.type === 'served')) later(700, () => play('correct'));
  else if (S.fb.tone === 'warn') later(500, () => play('try-again'));
  else if (action.id === 'hint') play('hint');
  if (ev.some((e) => e.type === 'level_completed')) { play('level-complete'); relay(ev); bridge.emit('game_completed', { levelsCompleted: 1, levelsTotal: 1 }); }
  else relay(ev);
  save();
}
let swiped = false, from = null;
document.addEventListener('click', (e) => {
  if (swiped) { swiped = false; return; }
  if (e.target.closest('[data-ga-restart]')) { built = null; K.api.reset(Number(params.get('seed')) || 1); save(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) K.api.step(b.dataset.gaAction);
});
const toWorld = (e) => ({ x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale });
const crosses = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b); };
addEventListener('pointerdown', (e) => { from = e.target.closest('#bar, #next, #retie, #end') ? null : toWorld(e); swiped = false; });
addEventListener('pointerup', (e) => {
  if (!from || !V) return;
  const a = from, b = toWorld(e); from = null;
  if (Math.hypot(b.x - a.x, b.y - a.y) < 40 || K.S.stage !== 'work') return;
  swiped = true; setTimeout(() => { swiped = false; }, 0);
  const lines = [];
  if (V.sim) {
    const p = V.sim.pts;
    for (let k = 1; k < p.length; k++) { const m = mid(p[k - 1], p[k]); lines.push([`cut-${k}`, { x: m.x, y: m.y - V.tile / 2 - 30 }, { x: m.x, y: m.y + V.tile / 2 }]); }
    V.sim.ropes.forEach((r, i) => lines.push([`rope-${i ? 'R' : 'L'}`, { x: r.ax, y: r.ay }, { x: p[r.p].x, y: p[r.p].y - V.tile / 2 }]));
  } else for (const c of V.crates) lines.push([`drop-${c.slot}`, { x: c.x - 115, y: c.y - 34 }, { x: c.x - 66, y: c.y }]);
  const legal = new Set(K.api.legalActions().map((x) => x.id));
  const hit = lines.find(([id, c, d]) => legal.has(id) && crosses(a, b, c, d));
  if (hit) K.api.step(hit[0]);
});

// ------------------------------------------------------------ döngü
let queued = false;
const schedule = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
K.on((ev, action) => {
  if (ev === 'step') { if (action.id !== 'next') { if (built !== itemKey(K.S)) build(K.S); onStep(action); } else onStep(action); }
  else { lastAction = null; built = null; }
  schedule();
});
K.api.structureWitness = () => {
  const seed = K.S.seed; const Hk = window.GAKernel(R); Hk.api.reset(seed);
  return { version: 1, fill: 'G06-03-16', routes: [{ seed, actions: R.solve(Hk.S) }] };
};
const frames = [];
window.__KF__ = { resetFrames: () => { frames.length = 0; }, frames: () => ERA.summarizeFrameTimes(frames), view: () => V };
window.__GA__ = K.api;
K.api.reset(Number(params.get('seed')) || 1);
addEventListener('resize', () => { resize(); render(); });
resize(); render();
await document.fonts.load('600 40px KF', 'göz ışık'); sprites.clear();
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
document.documentElement.dataset.ready = '1';
let last = performance.now(), acc = 0;
(function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); if (now > last) frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; acc += dt;
  while (acc >= S0.DT) {
    acc -= S0.DT;
    if (!V) continue;
    if (V.sim) { S0.step(V.sim, L.bin.y + 4); } // alt sınır: tek ipte sarkan parça sandığın ağzına yaslanır
    else stepCrates();
    for (const s of V.sparks) s.t += S0.DT;
  }
  if (V) { V.sparks = V.sparks.filter((s) => s.t < 0.45); syncButtons(); draw(now); }
  requestAnimationFrame(loop);
})(last);
