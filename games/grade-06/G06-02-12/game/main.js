// Işık Dedektifi — görünüm. Kurallar rules.js'te, ışın hesabı optics.js'te; burası durumu çizer ve eylem iletir.
// Tahta tam tepeden görülür: eğik bakış açıları bozar, öğrenci açıyı ekranda ölçtüğü için kullanılmadı.
import * as ERA from './era-graphics.js';

const t = await window.GAI18n;
const R = window.GAME_RULES;
const O = window.ISIK_OPTICS;
const A = window.ISIK_AUDIO;
const K = window.GAKernel(R);
const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const canvas = $('stage');
const g = canvas.getContext('2d');
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let nickname = '';

// ------------------------------------------------------------ görseller
const art = {};
const ART = ['lamp_off', 'lamp_on', 'base', 'wall', 'crates', 'catnap',
  ...['firin', 'saat', 'kediler'].flatMap((p) => [`${p}_dark`, `${p}_lit`])];
for (const name of ART) { const img = new Image(); img.src = `assets/art/${name}.png`; art[name] = img; }
const put = (name, x, y, size, rot = 0, alpha = 1) => {
  const img = art[name]; if (!img?.complete || !img.naturalWidth) return;
  const k = size / Math.max(img.naturalWidth, img.naturalHeight);
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.globalAlpha = alpha;
  g.drawImage(img, -img.naturalWidth * k / 2, -img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k);
  g.restore();
};

// ------------------------------------------------------------ ses
let muted = params.has('mute');
A.setMuted(muted);
const muteBtn = $('mute');
const syncMute = () => { A.setMuted(muted); muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); };
muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
addEventListener('pointerdown', () => { if (!muted) A.start(); }, { once: true });

// ------------------------------------------------------------ tahta ölçüsü
const view = { W: 1, H: 1, c: 1, ox: 0, oy: 0 };
let paving = null;
let ground = null; // kasaba + ızgara: her karede yeniden ölçeklenmesin diye önbellekte
let darkKey = '';
const dark = document.createElement('canvas');
const DK = 0.3;
function resize() {
  const box = $('world').getBoundingClientRect();
  view.W = Math.max(200, box.width); view.H = Math.max(200, box.height);
  ERA.configureCanvas2D(canvas, g, view.W, view.H, { quality: 'HIGH', reducedMotion: reduced.matches });
  view.c = Math.min((view.W - 24) / R.COLS, (view.H - 24) / R.ROWS) * (view.H > 640 ? 0.94 : 1);
  view.ox = (view.W - view.c * R.COLS) / 2; view.oy = (view.H - view.c * R.ROWS) / 2;
  dark.width = Math.ceil(view.W * DK); dark.height = Math.ceil(view.H * DK);
  paving = makePaving();
  ground = null; darkKey = '';
  if (anim.scene) place();
}
const sx = (x) => view.ox + (x + 0.5) * view.c;
const sy = (y) => view.oy + (y + 0.5) * view.c;
const unX = (px) => (px - view.ox) / view.c - 0.5;
const unY = (py) => (py - view.oy) / view.c - 0.5;

/** Boyalı kasaba: resmin boş meydanı (tasarım ölçüsü 1586×992 içinde) tahtanın altına denk getirilir. */
const town = new Image(); town.src = 'assets/art/town.jpg';
const SQUARE = { cx: 730, cy: 505, w: 1040, h: 650 };
function drawTown(g) {
  if (!town.complete || !town.naturalWidth) return;
  const u = town.naturalWidth / 1586;
  const k = Math.max((view.c * R.COLS * 1.04) / SQUARE.w, (view.c * R.ROWS * 1.06) / SQUARE.h, view.W / 1586, view.H / 992);
  const x = Math.min(0, Math.max(view.W - 1586 * k, view.ox + (view.c * R.COLS) / 2 - SQUARE.cx * k));
  const y = Math.min(0, Math.max(view.H - 992 * k, view.oy + (view.c * R.ROWS) / 2 - SQUARE.cy * k));
  g.drawImage(town, 0, 0, 1586 * u, 992 * u, x, y, 1586 * k, 992 * k);
}
/** Meydandaki bulmaca ızgarası: bir kez çizilir. */
function makePaving() {
  const c = view.c, w = c * R.COLS, h = c * R.ROWS;
  const off = document.createElement('canvas'); off.width = Math.ceil(w * 1.5); off.height = Math.ceil(h * 1.5);
  const p = off.getContext('2d'); p.scale(1.5, 1.5);
  p.strokeStyle = 'rgba(175, 200, 255, 0.17)'; p.lineWidth = 1.5;
  for (let i = 1; i < R.COLS; i++) { p.beginPath(); p.moveTo(i * c, 8); p.lineTo(i * c, h - 8); p.stroke(); }
  for (let j = 1; j < R.ROWS; j++) { p.beginPath(); p.moveTo(8, j * c); p.lineTo(w - 8, j * c); p.stroke(); }
  p.fillStyle = 'rgba(215, 190, 130, 0.45)';
  for (let i = 1; i < R.COLS; i++) for (let j = 1; j < R.ROWS; j++) { p.beginPath(); p.arc(i * c, j * c, 2.5, 0, 7); p.fill(); }
  return off;
}

function makeGround() {
  const off = document.createElement('canvas'); off.width = canvas.width; off.height = canvas.height;
  const o = off.getContext('2d'); o.scale(canvas.width / view.W, canvas.height / view.H);
  const w = view.c * R.COLS, h = view.c * R.ROWS;
  drawTown(o);
  o.drawImage(paving, view.ox, view.oy, w, h);
  o.strokeStyle = 'rgba(224, 178, 96, 0.9)'; o.lineWidth = 3; o.beginPath(); o.roundRect(view.ox, view.oy, w, h, 22); o.stroke();
  return off;
}

// ------------------------------------------------------------ ışık animasyonu
const anim = { key: '', start: 0, path: [], lengths: [], total: 0, sounded: 0, scene: null, trace: null };
const lampOn = (S) => ['ex-lit', 'shown', 'explained', 'done'].includes(S.stage);
function refreshBeam(S) {
  const sc = R.scene(S);
  const on = lampOn(S);
  const key = `${on}|${S.round}|${S.vi}|${S.round === 0 ? S.exTheta : ''}|${S.mirrors.join()}`;
  if (on && sc.reveal) sc.tiles.push({ type: 'target', id: 'reveal', x: sc.reveal.x, y: sc.reveal.y });
  anim.scene = sc;
  if (key === anim.key) return;
  anim.key = key;
  anim.trace = on ? O.trace(sc) : null;
  anim.path = on ? [anim.trace.beams[0].points[0], ...anim.trace.beams.map((b) => b.points[b.points.length - 1])] : [];
  anim.lengths = anim.path.slice(1).map((p, i) => Math.hypot(p.x - anim.path[i].x, p.y - anim.path[i].y));
  anim.total = anim.lengths.reduce((a, b) => a + b, 0);
  anim.start = performance.now(); anim.sounded = 0;
}
/** Işığın şu ana kadar ilerlediği yol (hareket azaltmada hemen tamamı). */
function beamSoFar(now) {
  let left = reduced.matches ? anim.total : ((now - anim.start) / 1000) * 5.5;
  const pts = anim.path.slice(0, 1);
  let passed = 0;
  for (let i = 0; i < anim.lengths.length; i++) {
    const a = anim.path[i], b = anim.path[i + 1], len = anim.lengths[i];
    if (left >= len) { pts.push(b); left -= len; passed += 1; continue; }
    pts.push({ x: a.x + (b.x - a.x) * (left / len), y: a.y + (b.y - a.y) * (left / len) });
    break;
  }
  while (anim.sounded < Math.min(passed, anim.lengths.length - 1)) { A.bounce(anim.sounded); anim.sounded += 1; }
  return { pts, done: passed >= anim.lengths.length };
}

// ------------------------------------------------------------ çizim yardımcıları
function line(x1, y1, x2, y2, color, width, dash = []) {
  g.save(); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.setLineDash(dash);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
}
function label(text, x, y, color = '#fff', size = 19) {
  g.save(); g.font = `700 ${size}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 14;
  x = Math.min(view.W - w / 2 - 2, Math.max(w / 2 + 2, x)); y = Math.min(view.H - 14, Math.max(14, y));
  g.fillStyle = 'rgba(9, 13, 36, 0.86)'; g.beginPath(); g.roundRect(x - w / 2, y - size / 2 - 5, w, size + 10, 9); g.fill();
  g.fillStyle = color; g.fillText(text, x, y + 1); g.restore();
}
const ray = (H, a, len) => ({ x: sx(H.x) + O.vec(a).x * len * view.c, y: sy(H.y) + O.vec(a).y * len * view.c });
function arrow(H, a, len, color, width, dash) {
  const p = ray(H, a, len);
  line(sx(H.x), sy(H.y), p.x, p.y, color, width, dash);
  for (const s of [150, -150]) { const v = O.vec(a + s); line(p.x, p.y, p.x + v.x * 16, p.y + v.y * 16, color, width); }
  return p;
}
function normalLine(H, a, color, len = 1.85, named = true) {
  const p = ray(H, a, len);
  line(sx(H.x), sy(H.y), p.x, p.y, color, 3, [9, 8]);
  if (named) { const q = ray(H, a, len + 0.22); label(t('ui.normal'), q.x, q.y, color, 19); }
}
/** Normalden bir ışına açı yayı ve değeri. */
function arc(H, from, to, radius, color, text) {
  const d = ((to - from + 540) % 360) - 180;
  const rad = Math.PI / 180;
  g.save(); g.strokeStyle = color; g.lineWidth = 5; g.beginPath();
  g.arc(sx(H.x), sy(H.y), radius * view.c, -from * rad, -(from + d) * rad, d > 0); g.stroke(); g.restore();
  // Dar açılarda iki etiket üst üste binmesin: her biri kendi yanına kayar.
  if (text) { const narrow = Math.abs(d) < 25, q = ray(H, from + d / 2 + (narrow ? (d < 0 ? -24 : 24) : 0), radius + (narrow ? 0.8 : 0.34)); label(text, q.x, q.y, color, 19); }
}
function plain(text, x, y) {
  g.save(); g.font = `700 18px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 4; g.strokeStyle = 'rgba(9, 13, 36, 0.9)'; g.strokeText(text, x, y); g.fillStyle = '#f6efd8'; g.fillText(text, x, y); g.restore();
}
/** Açıölçer: sıfırı normalde; her 10°'de çentik, her 30°'de sayı. */
function protractor(H, n) {
  const r = 1.22 * view.c, x = sx(H.x), y = sy(H.y), rad = Math.PI / 180;
  g.save();
  g.fillStyle = 'rgba(240, 232, 200, 0.10)'; g.strokeStyle = 'rgba(240, 232, 200, 0.55)'; g.lineWidth = 2;
  g.beginPath(); g.arc(x, y, r, -(n + 90) * rad, -(n - 90) * rad); g.closePath(); g.fill(); g.stroke();
  for (let d = -90; d <= 90; d += 5) {
    const v = O.vec(n + d), inner = d % 10 ? r - 6 : r - 12;
    line(x + v.x * inner, y + v.y * inner, x + v.x * r, y + v.y * r, 'rgba(250, 244, 220, 0.85)', d % 10 ? 1 : 2);
  }
  g.restore();
  if (view.c >= 66) for (let d = -60; d <= 60; d += 30) { const v = O.vec(n + d); plain(`${Math.abs(d)}`, x + v.x * (r - 27), y + v.y * (r - 27)); }
}
function mirrorAt(m, glow) {
  const x = sx(m.x), y = sy(m.y), c = view.c, v = O.vec(m.angle), h = O.HALF_MIRROR * c;
  put('base', x, y, c * 0.78, (-m.angle * Math.PI) / 180);
  line(x - v.x * h + 3, y - v.y * h + 5, x + v.x * h + 3, y + v.y * h + 5, 'rgba(0,0,0,0.45)', 11);
  line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, '#8a6a34', 11);
  line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, glow ? '#ffffff' : '#cfe9ff', 6);
  for (const s of [-1, 1]) { g.fillStyle = '#e9bd68'; g.beginPath(); g.arc(x + s * v.x * h, y + s * v.y * h, 6, 0, 7); g.fill(); }
}

function drawDarkness(S, beam) {
  const tip = beam ? beam.pts[beam.pts.length - 1] : null;
  const key = `${anim.key}|${tip ? `${tip.x.toFixed(2)},${tip.y.toFixed(2)}` : ''}`;
  if (key === darkKey) { g.drawImage(dark, 0, 0, view.W, view.H); return; }
  darkKey = key;
  const d = dark.getContext('2d');
  d.setTransform(DK, 0, 0, DK, 0, 0);
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, view.W, view.H);
  d.fillStyle = 'rgba(3, 7, 28, 0.56)';
  d.beginPath(); d.roundRect(view.ox, view.oy, view.c * R.COLS, view.c * R.ROWS, 22); d.fill();
  d.fillStyle = 'rgba(3, 7, 28, 0.18)'; d.fillRect(0, 0, view.W, view.H);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => {
    const grd = d.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(0,0,0,${a})`); grd.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = grd; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill();
  };
  const sc = anim.scene;
  hole(sx(sc.lamp.x), sy(sc.lamp.y), view.c * 1.3, 0.85);
  for (const m of sc.tiles) if (m.type === 'mirror') hole(sx(m.x), sy(m.y), view.c * 1.7, 0.75);
  if (beam) {
    for (let i = 0; i + 1 < beam.pts.length; i++) {
      const a = beam.pts[i], b = beam.pts[i + 1], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.35);
      for (let k = 0; k <= n; k++) hole(sx(a.x + ((b.x - a.x) * k) / n), sy(a.y + ((b.y - a.y) * k) / n), view.c * 0.9, 0.55);
    }
  }
  g.drawImage(dark, 0, 0, view.W, view.H);
}
function strokePath(pts, color, width) {
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(sx(p.x), sy(p.y)) : g.moveTo(sx(p.x), sy(p.y)))); g.stroke();
}
function drawBeam(beam, now) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const flick = reduced.matches ? 1 : 1 + Math.sin(now / 130) * 0.06;
  strokePath(beam.pts, 'rgba(255, 170, 60, 0.12)', 34 * flick);
  strokePath(beam.pts, 'rgba(255, 190, 80, 0.28)', 18 * flick);
  strokePath(beam.pts, 'rgba(255, 214, 120, 0.85)', 8);
  strokePath(beam.pts, '#fffbe8', 3);
  for (let i = 1; i + 1 < beam.pts.length; i++) {
    const x = sx(beam.pts[i].x), y = sy(beam.pts[i].y);
    const grd = g.createRadialGradient(x, y, 0, x, y, 30);
    grd.addColorStop(0, 'rgba(255,250,220,0.9)'); grd.addColorStop(1, 'rgba(255,180,60,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
  }
  if (!reduced.matches) { // ışıktaki toz zerreleri
    for (let i = 0; i + 1 < beam.pts.length; i++) {
      const a = beam.pts[i], b = beam.pts[i + 1], dx = sx(b.x) - sx(a.x), dy = sy(b.y) - sy(a.y), len = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < len / 22; k++) {
        const seed = i * 97 + k * 31;
        const u = ((k * 22 + now / (40 + (seed % 30))) % len) / len;
        const off = Math.sin(now / 700 + seed) * (6 + (seed % 11));
        g.fillStyle = `rgba(255, 236, 180, ${0.25 + 0.35 * Math.abs(Math.sin(now / 500 + seed))})`;
        g.beginPath(); g.arc(sx(a.x) + dx * u - (dy / len) * off, sy(a.y) + dy * u + (dx / len) * off, 1.2 + (seed % 3) * 0.6, 0, 7); g.fill();
      }
    }
  }
  g.restore();
}

// ------------------------------------------------------------ sahne
let drag = null; // { kind: 'ray'|'normal'|'mirror', angle, ... }
const PLACE = (S) => R.ROUNDS[S.round].place;
function draw(now) {
  const S = K.S; if (!anim.scene) return;
  const sc = anim.scene, k = R.ROUNDS[S.round].key, v = R.variant(S), H = sc.hit, c = view.c;
  if (!ground && town.complete && town.naturalWidth) ground = makeGround();
  g.clearRect(0, 0, view.W, view.H);
  if (ground) g.drawImage(ground, 0, 0, view.W, view.H);
  const beam = anim.trace ? beamSoFar(now) : null;
  const on = !!beam;
  for (const tile of sc.tiles) {
    if (tile.type === 'wall') { put('crates', sx(tile.x), sy(tile.y), c * 1.02); }
  }
  // Gidiş yönü belli olsun: lamba merceğin baktığı yöne döner.
  put(on ? 'lamp_on' : 'lamp_off', sx(sc.lamp.x), sy(sc.lamp.y), c * 1.05, (-sc.lamp.dir * Math.PI) / 180);
  for (const tile of sc.tiles) if (tile.type === 'mirror') mirrorAt(tile, on);
  drawDarkness(S, beam);
  drawNight(now, sc, on);

  // Hedef (iki aynalı turda önceden görünür) ya da ışığın açığa çıkardığı yer.
  for (const tile of sc.tiles) {
    if (tile.type !== 'target') continue;
    const lit = beam?.done && anim.trace.lit.includes(tile.id);
    if (tile.id === 'reveal' && !lit) continue;
    const x = sx(tile.x), y = sy(tile.y);
    if (lit) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const grd = g.createRadialGradient(x, y, 0, x, y, c * 1.25);
      grd.addColorStop(0, 'rgba(255,200,100,0.55)'); grd.addColorStop(1, 'rgba(255,170,60,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, c * 1.25, 0, 7); g.fill(); g.restore();
    }
    put(`${PLACE(S)}_${lit ? 'lit' : 'dark'}`, x, y, c * 1.08);
    g.strokeStyle = lit ? '#ffd27a' : 'rgba(150, 175, 255, 0.75)'; g.lineWidth = 3; g.setLineDash(lit ? [] : [7, 7]);
    g.beginPath(); g.arc(x, y, c * 0.54, 0, 7); g.stroke(); g.setLineDash([]);
  }

  // Lamba sönükken: ışığın aynaya kadar gideceği yol (yalnız ilk aynaya kadar).
  if (!on) line(sx(sc.lamp.x) + O.vec(sc.lamp.dir).x * c * 0.55, sy(sc.lamp.y) + O.vec(sc.lamp.dir).y * c * 0.55, sx(H.x), sy(H.y), 'rgba(255, 214, 130, 0.9)', 4, [4, 12]);
  if (beam) drawBeam(beam, now);

  const inBack = (dir) => dir + 180;
  if (k === 'ornek') {
    const n = O.facingNormal(0, S.exTheta), i = O.incidence(0, S.exTheta);
    if (on) protractor(H, n);
    normalLine(H, n, '#ffffff');
    if (beam?.done) {
      arc(H, n, inBack(0), 0.6, '#ffc45c', i ? `${t('ui.in')} ${i}°` : null);
      arc(H, n, O.reflect(0, S.exTheta), 0.95, '#66e3d4', i ? `${t('ui.out')} ${i}°` : `0°`);
    }
  } else if (k === 'kur') {
    if (S.stage === 'build') {
      for (const m of sc.tiles) if (m.type === 'mirror') { for (const a of [m.angle + 90, m.angle - 90]) normalLine(m, a, 'rgba(255,255,255,0.75)', 0.75, false); }
      if (S.hint) {
        const [m1, m2] = sc.tiles, goal = sc.tiles[3];
        line(sx(m1.x), sy(m1.y), sx(m2.x), sy(m2.y), '#9be889', 4, [3, 10]);
        line(sx(m2.x), sy(m2.y), sx(goal.x), sy(goal.y), '#9be889', 4, [3, 10]);
      }
      sc.tiles.filter((m) => m.type === 'mirror').forEach((m, i) => label(`${i + 1}. ${t('ui.mirror')}`, sx(m.x), sy(m.y) - c * 0.62, '#ffe4ad', 19));
    } else if (beam?.done) {
      anim.trace.bounces.forEach((b) => {
        const tile = sc.tiles.find((x) => x.id === b.id), n = O.facingNormal(b.inDir, tile.angle);
        normalLine(tile, n, '#ffffff', 0.9, false);
        arc(tile, n, b.inDir + 180, 0.46, '#ffc45c', `${b.incidence}°`);
        arc(tile, n, b.outDir, 0.62, '#66e3d4', `${b.incidence}°`);
      });
    }
  } else {
    const shown = S.stage === 'shown' || S.stage === 'explained';
    const nDrag = drag?.kind === 'normal' ? drag.angle : S.normal;
    const rDrag = drag?.kind === 'ray' ? drag.angle : S.ray;
    const given = k === 'tahmin' || shown;
    const base = given ? v.normal : nDrag;
    if (base !== null) {
      // Çizilen normal iki yönde de çizgidir; açıölçer ışığın geldiği yüze bakar.
      const face = O.diff(base, v.normal) <= 90 ? base : O.norm(base + 180);
      if (!shown || k === 'normal') protractor(H, face);
    }
    if (k === 'tahmin') { normalLine(H, v.normal, '#ffffff'); if (!shown) arc(H, v.normal, v.in + 180, 0.58, '#ffc45c', `${t('ui.in')} ${v.i}°`); }
    else if (nDrag !== null) normalLine(H, nDrag, shown ? '#ff9bd8' : '#ffffff');
    if (rDrag !== null) {
      const p = arrow(H, rDrag, 2.05, '#ff9bd8', 5, [11, 8]);
      if (!shown) {
        const read = k === 'tahmin' ? ` ${O.diff(rDrag, v.normal)}°` : '';
        label(`${t('ui.yours')}${read}`, p.x, p.y + (p.y < sy(H.y) ? -20 : 20), '#ffc3e8', 19);
      }
    }
    if (shown && beam?.done) {
      if (k === 'normal' && !S.last.nOk) normalLine(H, v.normal, '#ffd27a');
      arc(H, v.normal, v.in + 180, 0.62, '#ffc45c', `${t('ui.in')} ${v.i}°`);
      arc(H, v.normal, v.out, 0.84, '#66e3d4', `${t('ui.out')} ${v.i}°`);
      if (!S.last.ok && S.ray !== null) { const p = ray(H, S.ray, 2.3); label(t('ui.yours'), p.x, p.y, '#ffc3e8', 19); }
    }
  }
}

const mote = document.createElement('canvas'); mote.width = mote.height = 64;
{ const m = mote.getContext('2d'), d = m.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255, 214, 120, 1)'); d.addColorStop(1, 'rgba(255, 180, 60, 0)'); m.fillStyle = d; m.fillRect(0, 0, 64, 64); }
/** Boşta da yaşayan gece: ateş böcekleri ve sönük merceğin nefesi. */
function drawNight(now, sc, on) {
  const time = reduced.matches ? 0 : now / 1000;
  g.save(); g.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, k) => { g.globalAlpha = Math.max(0, Math.min(1, k)); g.drawImage(mote, x - r, y - r, r * 2, r * 2); };
  for (let i = 0; i < 16; i++) {
    const x = ((i * 0.618) % 1) * view.W + Math.sin(time * 0.5 + i * 2.1) * 34;
    const y = ((i * 0.377 + 0.11) % 1) * view.H + Math.cos(time * 0.7 + i) * 26;
    glow(x, y, 9, 0.35 + 0.35 * Math.sin(time * 2.2 + i * 1.7));
  }
  if (!on) glow(sx(sc.lamp.x) + O.vec(sc.lamp.dir).x * view.c * 0.3, sy(sc.lamp.y) + O.vec(sc.lamp.dir).y * view.c * 0.3, view.c * 0.55, 0.3 + 0.22 * Math.sin(time * 3));
  g.restore();
}

// ------------------------------------------------------------ parmakla çizme ve çevirme
const snap = (a, step) => O.norm(Math.round(a / step) * step);
function pointerInfo(e) {
  const r = canvas.getBoundingClientRect();
  return { px: e.clientX - r.left, py: e.clientY - r.top };
}
canvas.addEventListener('pointerdown', (e) => {
  const S = K.S, sc = anim.scene, { px, py } = pointerInfo(e), x = unX(px), y = unY(py);
  if (S.stage === 'aim') {
    drag = { kind: S.tool, angle: null };
  } else if (S.stage === 'build' || S.stage === 'ex-lit') {
    const mirrors = sc.tiles.filter((m) => m.type === 'mirror');
    const i = mirrors.findIndex((m) => Math.hypot(m.x - x, m.y - y) < 0.8);
    if (i < 0) return;
    drag = { kind: 'mirror', i, x0: px, y0: py, moved: false };
  } else return;
  canvas.setPointerCapture(e.pointerId);
  move(e);
});
function move(e) {
  if (!drag) return;
  const { px, py } = pointerInfo(e), H = anim.scene.hit;
  if (drag.kind === 'mirror') {
    if (Math.hypot(px - drag.x0, py - drag.y0) < 14 && !drag.moved) return;
    drag.moved = true;
    if (K.S.stage !== 'build') return;
    const m = anim.scene.tiles.filter((x) => x.type === 'mirror')[drag.i];
    if (Math.hypot(px - sx(m.x), py - sy(m.y)) < view.c * 0.25) return;
    setMirror(drag.i, snap(O.angleOf(px - sx(m.x), py - sy(m.y)), R.MIRROR_STEP) % 180);
    return;
  }
  // Kayan parmak hata sayılmaz: aynanın dibindeki kısa dokunuş çizgi çizmez.
  if (Math.hypot(px - sx(H.x), py - sy(H.y)) < view.c * 0.55) return;
  const a = snap(O.angleOf(px - sx(H.x), py - sy(H.y)), R.RAY_STEP);
  if (a !== drag.angle) { drag.angle = a; A.chalk(); }
}
canvas.addEventListener('pointermove', move);
canvas.addEventListener('pointerup', () => {
  const d = drag; if (!d) return;
  drag = null;
  if (d.kind === 'mirror') { if (!d.moved) K.api.step(`turn${d.i + 1}-l`); return; }
  if (d.angle === null) { say2('fb.short', 'info'); return; }
  const hadNormal = K.S.normal !== null;
  setLine(d.kind, d.angle);
  if (d.kind === 'normal' && !hadNormal) K.api.step('tool-ray');
});
canvas.addEventListener('pointercancel', () => { drag = null; });
let batch = false;
function setLine(kind, goal) {
  batch = true;
  const S = () => K.S;
  if (S()[kind] === null) K.api.step(`${kind}-l`);
  for (let n = 0; n < 80 && S()[kind] !== goal; n++) K.api.step(`${kind}-${O.norm(goal - S()[kind]) <= 180 ? 'l' : 'r'}`);
  batch = false;
}
function setMirror(i, goal) {
  batch = true;
  for (let n = 0; n < 12 && K.S.mirrors[i] !== goal; n++) if (!K.api.step(`turn${i + 1}-${(goal - K.S.mirrors[i] + 180) % 180 <= 90 ? 'l' : 'r'}`)) break;
  batch = false;
}

// ------------------------------------------------------------ panel
let note = null; // görünümün kendi kısa uyarısı (kayıt ve olay değil)
function say2(key, tone) { note = { key, tone }; renderPanel(); }
function button(action, cls, text, parent) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = cls; if (action) b.dataset.gaAction = action;
  b.textContent = text; parent.append(b); return b;
}
function speaker(S) {
  const k = R.ROUNDS[S.round].key;
  if (S.stage === 'done') return ['reis', 'reis_smile', 'say.done'];
  if (S.stage === 'shown') return S.last.ok ? ['lodos', 'lodos_joy', `say.ok.${k}`] : ['lodos', 'lodos_puzzled', 'say.why'];
  if (S.stage === 'explained') return ['reis', 'reis_smile', 'say.explained'];
  return {
    'ex-dark': ['reis', 'reis_surprised', 'say.ex.dark'], 'ex-lit': ['lodos', 'lodos_think', 'say.ex.lit'],
    aim: k === 'tahmin' ? ['lodos', 'lodos_smile', 'say.tahmin'] : ['komur', 'cat_smug', 'say.normal'],
    build: ['reis', 'reis_smile', 'say.kur'],
  }[S.stage];
}
function renderPanel() {
  const S = K.S, legal = K.api.legalActions(), ids = new Set(legal.map((a) => a.id));
  const k = R.ROUNDS[S.round].key;
  const [who, face, key] = speaker(S);
  $('face').src = `assets/art/${face}.png`;
  $('who').textContent = t(`who.${who}`);
  const name = nickname ? `${nickname}, ` : '';
  const first = key === 'say.ex.dark' || key === 'say.done';
  let text = t(key);
  if (first && name) text = `${name}${text.charAt(0).toLocaleLowerCase('tr')}${text.slice(1)}`;
  $('say').textContent = text;
  const fb = $('feedback'), f = note || S.feedback;
  const startLine = f.key.startsWith('fb.start.') || f.key === 'ending.won';
  fb.textContent = startLine && !note ? '' : t(f.key, f.vars || {});
  fb.dataset.tone = f.tone;
  if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;

  const book = $('notebook'); book.replaceChildren(); book.className = '';
  const rows = S.records.slice(-4);
  const measuring = k === 'ornek' && S.stage === 'ex-lit';
  const wrong = S.stage === 'shown' && !S.last.ok;
  if (measuring || (rows.length && !wrong)) {
    book.classList.toggle('extra', !measuring); // alçak ekranda yalnız ölçüm sırasında görünür
    const table = document.createElement('table');
    table.innerHTML = `<caption></caption><thead><tr><th></th><th></th><th></th></tr></thead><tbody></tbody>`;
    table.querySelector('caption').textContent = t('book.title');
    table.querySelectorAll('th').forEach((th, i) => { th.textContent = t(`book.h${i}`); });
    const first = S.records.length - rows.length;
    for (let i = 0; i < Math.max(3, rows.length); i++) {
      const r = rows[i];
      const tr = table.tBodies[0].insertRow();
      for (const cell of [String(first + i + 1), r ? `${r.i}°` : '…', r ? `${r.r}°` : '…']) tr.insertCell().textContent = cell;
    }
    book.append(table);
  }

  const acts = $('actions'); acts.replaceChildren();
  const primary = (id, keyText) => { const b = button(id, 'btn go', t(keyText), acts); b.dataset.gaPrompt = id; };
  if ((S.stage === 'aim' || S.stage === 'build') && ids.has('hint')) button('hint', 'btn', t('ui.hint'), acts);
  if (S.stage === 'shown' && !S.last.ok) {
    for (const o of S.why) button(`why-${o}`, 'btn reason', t(`why.${o}`), acts);
  } else if (S.stage === 'shown' || S.stage === 'explained') primary('next', 'ui.next');
  else if (S.stage === 'done') {
    const b = button(null, 'btn go', t('ui.again'), acts);
    b.setAttribute('data-ga-restart', ''); b.setAttribute('data-ga-ui', 'restart');
  }
  renderSpots(S, ids);

  $('level').textContent = t('hud.level');
  $('goal').textContent = t(`goal.${S.stage === 'done' ? 'done' : k}`);
  $('progress').textContent = t('hud.task', { i: Math.min(S.round, 3), n: 3 });
  const tools = $('tools'); tools.replaceChildren();
  if (ids.has('listen')) button('listen', 'tool ga-button', t('ui.listen'), tools);
  const places = $('places'); places.replaceChildren();
  for (const p of ['firin', 'saat', 'kediler']) {
    const lit = S.solved.includes(p);
    const img = document.createElement('img'); img.src = `assets/art/${p}_${lit ? 'lit' : 'dark'}.png`; img.alt = t(`place.${p}`); if (lit) img.className = 'on';
    places.append(img);
  }
}

// ------------------------------------------------------------ dünyadaki düğmeler (lamba ve ayna kolları)
/** Tahta noktasına oturan katman; tahtanın dışına taşmaz. */
function place() {
  for (const el of $('spots').children) {
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = Math.min(view.W - w / 2 - 4, Math.max(w / 2 + 4, sx(Number(el.dataset.x))));
    const y = Math.min(view.H - h / 2 - 4, Math.max(h / 2 + 4, sy(Number(el.dataset.y))));
    el.style.left = `${x - w / 2}px`; el.style.top = `${y - h / 2}px`;
  }
}
function spot(el, x, y) { el.dataset.x = x; el.dataset.y = y; $('spots').append(el); return el; }
/** Aynanın arkasında (ışığın hiç gitmediği yanda) ya da altında duran küçük kol takımı. */
function handles(m, away) {
  const bar = document.createElement('div'); bar.className = 'handles';
  const v = away === null ? { x: 0, y: m.y > R.ROWS - 2 ? -1 : 1 } : O.vec(away);
  return spot(bar, m.x + v.x * 1.05, m.y + v.y * 1.05);
}
function renderSpots(S, ids) {
  $('spots').replaceChildren();
  const sc = anim.scene, k = R.ROUNDS[S.round].key;
  const turn = (bar, a, b, what) => {
    for (const [id, icon, dir] of [[a, '↺', 'ui.ccw'], [b, '↻', 'ui.cw']]) button(id, 'btn round', icon, bar).setAttribute('aria-label', t('ui.turnLabel', { what, dir: t(dir) }));
  };
  const mirrors = sc.tiles.filter((m) => m.type === 'mirror');
  if (S.stage === 'ex-dark' || S.stage === 'aim' || S.stage === 'build') {
    const b = button('light', 'lampspot', '', $('spots')); b.disabled = !ids.has('light'); b.dataset.gaPrompt = 'light';
    b.setAttribute('aria-label', t('ui.light'));
    const pill = document.createElement('span'); pill.textContent = t('ui.light'); b.append(pill);
    if (sc.lamp.dir % 180 === 0) b.classList.toggle('up', sc.lamp.y > R.ROWS - 2.2);
    else b.classList.add('side');
    spot(b, sc.lamp.x, sc.lamp.y);
  }
  if (S.stage === 'ex-lit') {
    const bar = document.createElement('div'); bar.className = 'handles stack';
    spot(bar, mirrors[0].x + 2.15, mirrors[0].y);
    turn(bar, 'turn1-l', 'turn1-r', t('ui.mirrorOne'));
    for (const [id, key] of [['record', 'ui.record'], ['next', 'ui.startCase']]) {
      if (ids.has(id)) button(id, 'btn go small', t(key), bar).dataset.gaPrompt = id;
    }
  } else if (S.stage === 'aim') {
    const bar = handles(sc.hit, O.facingNormal(R.variant(S).in, mirrors[0].angle) + 180);
    if (k === 'normal') for (const kind of ['normal', 'ray']) button(`tool-${kind}`, 'btn chip', t(`ui.tool.${kind}`), bar).setAttribute('aria-pressed', String(S.tool === kind));
    turn(bar, `${S.tool}-l`, `${S.tool}-r`, t(`ui.tool.${S.tool}`));
  } else if (S.stage === 'build') {
    mirrors.forEach((m, i) => turn(handles(m, null), `turn${i + 1}-l`, `turn${i + 1}-r`, `${i + 1}. ${t('ui.mirror')}`));
  }
  place();
}

// ------------------------------------------------------------ köprü ve kayıt
function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
let saveTimer = null;
function save() {
  if (!bridge.embedded) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250);
}
function render() { refreshBeam(K.S); renderPanel(); }
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  nickname = typeof p.profile?.nickname === 'string' ? p.profile.nickname.trim().slice(0, 24) : '';
  if (p.savedSnapshot?.stats) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

// ------------------------------------------------------------ eylem
let lastAction = null;
function onStep(action) {
  const S = K.S, id = action.id; lastAction = id; note = null;
  if (id === 'listen') {
    try { speechSynthesis.cancel(); if (!muted) { const u = new SpeechSynthesisUtterance(`${$('say').textContent} ${$('feedback').textContent}`); u.lang = 'tr-TR'; speechSynthesis.speak(u); } } catch { /* ses yoksa metin yeter */ }
    return;
  }
  if (id.startsWith('turn')) { if (!batch) A.turn(); }
  else if (id === 'light') { A.lamp(); if (S.last && S.stage === 'shown') setTimeout(() => (S.last?.ok ? A.ok() : A.miss()), 900); }
  else if (id === 'record') A.note();
  else if (id.startsWith('why-')) (S.stage === 'explained' ? A.note : A.miss)();
  else if (id === 'next' && S.done) A.ok();
  else if (!batch) A.chalk();
  relay(S.events); save();
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) K.api.step(b.dataset.gaAction);
});
let queued = false;
const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
K.on((ev, action) => {
  if (ev === 'step') onStep(action);
  else { lastAction = null; note = null; anim.key = ''; if (ev === 'reset') relay(K.S.events); }
  scheduleRender();
});
K.api.structureWitness = () => {
  const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
  return { version: 1, fill: 'G06-02-12', routes: [{ seed, actions: R.solve(H.S) }] };
};
window.__GA__ = K.api;

// Kare süreleri (ERA_GAME_GRAPHICS.md): son 600 kare.
const frames = [];
window.__ID__ = {
  resetFrames: () => { frames.length = 0; }, frames: () => ERA.summarizeFrameTimes(frames),
  /** Test yardımcısı: bir tahta noktasının sayfa koordinatı. */
  point: (x, y) => { const r = canvas.getBoundingClientRect(); return { x: r.left + sx(x), y: r.top + sy(y) }; },
};

syncMute();
addEventListener('resize', () => { resize(); render(); });
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
K.api.reset(Number(params.get('seed')) || 1);
resize(); render();
// Panel yerleşince tahtanın kutusu değişebilir.
new ResizeObserver(() => { resize(); }).observe($('world'));
let last = performance.now();
(function loop(now) {
  if (now !== last) { frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; }
  draw(now);
  requestAnimationFrame(loop);
})(performance.now());
