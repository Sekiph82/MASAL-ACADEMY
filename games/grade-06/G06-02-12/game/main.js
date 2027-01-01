// Işık Dedektifi — görünüm. Kurallar rules.js'te, ışın hesabı optics.js'te; burası durumu çizer ve eylem iletir.
// Tahta tam tepeden görülür: eğik bakış açıları bozar, öğrenci açıyı ekranda ölçtüğü için kullanılmadı.
import * as ERA from './era-graphics.js';

const t = await window.GAI18n;
const R = window.GAME_RULES;
const C = window.ISIK_CASES;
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
const ART = ['lamp_off', 'lamp_on', 'base', 'wall', 'crates', 'catnap', 'fig_lodos', 'fig_reis', 'fig_cat', 'fig_leap', 'reis_row', 'cat_push',
  'obj_sign', 'obj_watch', 'obj_granny', 'obj_walker', 'obj_shop', 'obj_boat', 'obj_torch', 'obj_basket',
  ...['firin', 'saat', 'kediler', 'tekne'].flatMap((p) => [`${p}_dark`, `${p}_lit`]),
  ...['metal', 'water', 'marble', 'lacquer', 'stoneP', 'foilP', 'brick', 'paper', 'foilC', 'frost', 'stoneR', 'cloth'].map((k) => `sf_${k}`), 'st_foil', 'st_calm', 'st_wave', 'st_cork', 'st_wall'];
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
let ground = null, groundLevel = -1; // zemin her karede yeniden ölçeklenmesin diye önbellekte
let darkKey = '';
const dark = document.createElement('canvas');
const DK = 0.3;
function resize() {
  const box = $('world').getBoundingClientRect();
  view.W = Math.max(200, box.width); view.H = Math.max(200, box.height);
  view.BH = view.H - $('dock').offsetHeight; // alt kenar düğmelerin: tahta onun üstünde kalır
  ERA.configureCanvas2D(canvas, g, view.W, view.H, { quality: 'HIGH', reducedMotion: reduced.matches });
  view.c = Math.min((view.W - 16) / R.COLS, (view.BH - 16) / R.ROWS);
  view.ox = (view.W - view.c * R.COLS) / 2; view.oy = (view.BH - view.c * R.ROWS) / 2;
  dark.width = Math.ceil(view.W * DK); dark.height = Math.ceil(view.H * DK);
  ground = null; darkKey = '';
  if (anim.scene) place();
}
const sx = (x) => view.ox + (x + 0.5) * view.c;
const sy = (y) => view.oy + (y + 0.5) * view.c;
const unX = (px) => (px - view.ox) / view.c - 0.5;
const unY = (py) => (py - view.oy) / view.c - 0.5;

/** Her izin kendi liman köşesi; hepsi tam tepeden boyalı. */
const PLACES = ['town', 'boathouse', 'tower', 'market', 'workshop', 'lane', 'bridge', 'clockyard', 'cellar', 'engine', 'roof', 'archive', 'glassworks', 'smokehouse', 'pond', 'gate', 'street', 'garden', 'library', 'attic'];
const scenery = PLACES.map((n) => { const img = new Image(); img.src = `assets/art/${n}.jpg`; return img; });
const bgOf = (level) => scenery[level] ?? scenery[0];
function drawPlace(g, img) {
  const k = Math.max(view.W / img.naturalWidth, view.H / img.naturalHeight);
  g.drawImage(img, (view.W - img.naturalWidth * k) / 2, (view.H - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
}
/** Ayna yerleri için taşlara gömülü pirinç noktalar (ızgara). */
function drawStuds(o) {
  o.fillStyle = 'rgba(235, 200, 130, 0.5)';
  for (let i = 1; i < R.COLS; i++) for (let j = 1; j < R.ROWS; j++) { o.beginPath(); o.arc(view.ox + i * view.c, view.oy + j * view.c, 2.5, 0, 7); o.fill(); }
}

function makeGround(img) {
  const off = document.createElement('canvas'); off.width = canvas.width; off.height = canvas.height;
  const o = off.getContext('2d'); o.scale(canvas.width / view.W, canvas.height / view.H);
  drawPlace(o, img); drawStuds(o);
  return off;
}

// ------------------------------------------------------------ ışık animasyonu
const anim = { key: '', start: 0, beams: [], sounded: 0, scene: null, trace: null, level: -1, trail: [] };
const lampOn = (S) => ['ex-lit', 'shown', 'evidence', 'explained', 'level-done', 'done'].includes(S.stage);
const pathOf = (pts) => { const path = pts.map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p)); return { path, lengths: path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y)) }; };
function refreshBeam(S) {
  const sc = R.scene(S);
  const lit = lampOn(S), on = lit || sc.alwaysOn;
  const key = `${on}|${lit}|${S.level}|${S.round}|${S.cv}|${S.vi}|${S.level === 0 && S.round === 0 ? S.exTheta : ''}|${S.mirrors.join()}|${on ? JSON.stringify([S.ray, S.c]) : ''}`;
  if (lit && sc.reveal) sc.tiles.push({ type: 'target', id: 'reveal', x: sc.reveal.x, y: sc.reveal.y, look: sc.revealLook });
  anim.scene = sc;
  // Aydınlanan yer izin sonuna kadar aydınlık kalır.
  if (anim.level !== S.level) { anim.level = S.level; anim.trail = []; darkKey = ''; }
  if (key === anim.key) return;
  anim.key = key;
  anim.trace = on ? R.traceAll(sc) : null;
  let lists = [];
  if (on) lists = sc.beams ? [...sc.beams, ...(lit ? sc.after : [])] : [...anim.trace.traces.map((tr) => [tr.beams[0].points[0], ...tr.beams.map((b) => b.points[b.points.length - 1])]), ...(lit ? sc.after : [])];
  anim.beams = lists.map(pathOf);
  if (lit) for (const b of anim.beams) if (anim.trail.length < 24) anim.trail.push(b.path);
  darkKey = '';
  // Ölçüm sahnelerinde ışık açıktır; her çevirişte baştan yürümez.
  anim.start = sc.alwaysOn && !lit ? -1e9 : performance.now(); anim.sounded = sc.alwaysOn && !lit ? 99 : 0;
}
/** Işıkların şu ana kadar ilerlediği yollar (hareket azaltmada hemen tamamı). */
function beamSoFar(now) {
  const reach = reduced.matches ? 1e9 : ((now - anim.start) / 1000) * 5.5;
  let done = true, most = 0;
  const list = anim.beams.map(({ path, lengths }) => {
    let left = reach, passed = 0;
    const pts = path.slice(0, 1);
    for (let i = 0; i < lengths.length; i++) {
      const a = path[i], b = path[i + 1], len = lengths[i];
      if (left >= len) { pts.push(b); left -= len; passed += 1; continue; }
      pts.push({ x: a.x + (b.x - a.x) * (left / len), y: a.y + (b.y - a.y) * (left / len) });
      break;
    }
    if (passed < lengths.length) done = false;
    most = Math.max(most, Math.min(passed, lengths.length - 1));
    return pts;
  });
  while (anim.sounded < most) { A.bounce(anim.sounded); anim.sounded += 1; }
  return { list, done };
}

// ------------------------------------------------------------ çizim yardımcıları
function line(x1, y1, x2, y2, color, width, dash = []) {
  g.save(); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.setLineDash(dash);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
}
let queued2 = [], boxes = { labels: [], things: [] };
/** Ad etiketleri kare sonunda çizilir: ışığın ve gölgenin üstünde kalır. */
function label(text, x, y, color = '#fff', size = 19) { queued2.push({ text, x, y, color, size }); }
const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2)) * Math.max(0, Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2));
/** Nesnelerin ekrandaki kutuları (etiket bunların üstüne yazılmaz). */
function thingBoxes(sc) {
  const c = view.c, out = [], add = (x, y, w, h = w) => out.push({ x: sx(x), y: sy(y), w: w * c, h: h * c });
  for (const l of sc.lamps) add(l.x, l.y, l.small ? 0.5 : 0.68);
  for (const q of sc.tiles) if (q.id !== 'long' && !q.water) add(q.x, q.y, q.type === 'target' ? 0.85 : q.type === 'wall' ? 0.85 : 0.4);
  for (const it of sc.items) {
    if (it.p && it.kind !== 'spotmark' && it.kind !== 'badge') add(it.p[0], it.p[1], it.kind === 'surface' ? 1.15 : 0.7, it.kind === 'surface' ? 0.85 : 0.7);
    if (it.kind === 'marker') add(it.x, it.y, 0.4);
  }
  return out;
}
function flushLabels(sc) {
  boxes = { labels: [], things: thingBoxes(sc) };
  for (const q of queued2) {
    g.save(); g.font = `700 ${q.size}px ${/\d/.test(q.text) ? 'Arial, sans-serif' : getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(q.text).width + 14, h = q.size + 10;
    let best = null;
    // Önce istenen yer; doluysa yavaş yavaş uzaklaşan komşu yerler.
    for (let r = 0; r <= 8 && !(best && best.cost === 0); r++) {
      for (const [dx, dy] of r ? [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[0, 0]]) {
        const box = { x: Math.min(view.W - w / 2 - 2, Math.max(w / 2 + 2, q.x + dx * r * w * 0.3)), y: Math.min(view.BH - h / 2 - 2, Math.max(h / 2 + 2, q.y + dy * r * h * 0.55)), w, h };
        const cost = boxes.labels.reduce((n, b) => n + overlap(box, b) * 4, 0) + boxes.things.reduce((n, b) => n + overlap(box, b), 0);
        if (!best || cost < best.cost) best = { ...box, cost };
        if (cost === 0) break;
      }
    }
    boxes.labels.push({ ...best, text: q.text });
    g.fillStyle = 'rgba(9, 13, 36, 0.86)'; g.beginPath(); g.roundRect(best.x - w / 2, best.y - h / 2, w, h, 9); g.fill();
    g.fillStyle = q.color; g.fillText(q.text, best.x, best.y + 1); g.restore();
  }
  queued2 = [];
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
  const x = sx(m.x), y = sy(m.y), c = view.c, v = O.vec(m.angle), h = (m.half || O.HALF_MIRROR) * c;
  if (m.water) return; // su yüzeyi ayrıca çizilir
  if (m.foil) { // buruşuk folyonun bir kırığı: resmin üstünde parlayan küçük düz yüz
    g.save(); g.lineCap = 'round';
    line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, 'rgba(190, 225, 255, 0.35)', 14);
    line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, '#ffffff', 4);
    g.restore(); return;
  }
  if (m.pane) { // cam parçası: ayaksız
    line(x - v.x * h + 3, y - v.y * h + 5, x + v.x * h + 3, y + v.y * h + 5, 'rgba(0,0,0,0.45)', 14);
    line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, m.matte ? '#b9c6d8' : m.pane ? '#7fc4e8' : '#e8edf5', 12);
    line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, m.matte ? 'rgba(255,255,255,0.9)' : '#ffffff', 3, m.matte ? [2, 6] : []);
  } else {
    put('base', x, y, c * 0.78, (-m.angle * Math.PI) / 180);
    line(x - v.x * h + 3, y - v.y * h + 5, x + v.x * h + 3, y + v.y * h + 5, 'rgba(0,0,0,0.45)', 11);
    line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, '#8a6a34', 11);
    line(x - v.x * h, y - v.y * h, x + v.x * h, y + v.y * h, glow ? '#ffffff' : '#cfe9ff', 6);
  }
  for (const s of [-1, 1]) { g.fillStyle = '#e9bd68'; g.beginPath(); g.arc(x + s * v.x * h, y + s * v.y * h, 6, 0, 7); g.fill(); }
  if (m.ring) { g.strokeStyle = '#9be889'; g.lineWidth = 4; g.setLineDash([8, 8]); g.beginPath(); g.arc(x, y, c * 0.62, 0, 7); g.stroke(); g.setLineDash([]); }
}
function drawDarkness(S, beam) {
  const key = `${anim.key}|${beam ? beam.list.map((p) => { const tip = p[p.length - 1]; return `${tip.x.toFixed(2)},${tip.y.toFixed(2)}`; }).join(';') : ''}`;
  if (key === darkKey) { g.drawImage(dark, 0, 0, view.W, view.H); return; }
  darkKey = key;
  const d = dark.getContext('2d');
  d.setTransform(DK, 0, 0, DK, 0, 0);
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, view.W, view.H);
  d.fillStyle = 'rgba(3, 7, 28, 0.5)'; d.fillRect(0, 0, view.W, view.H);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => {
    const grd = d.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(0,0,0,${a})`); grd.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = grd; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill();
  };
  const along = (pts, r, a) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 0.4));
      for (let k = 0; k <= n; k++) hole(sx(p.x + ((q.x - p.x) * k) / n), sy(p.y + ((q.y - p.y) * k) / n), view.c * r, a);
    }
  };
  const sc = anim.scene;
  for (const l of sc.lamps) hole(sx(l.x), sy(l.y), view.c * 1.3, 0.85);
  for (const m of sc.tiles) if (m.type !== 'wall') hole(sx(m.x), sy(m.y), view.c * 1.6, 0.7);
  for (const it of sc.items) if (it.p) hole(sx(it.p[0]), sy(it.p[1]), view.c * 1.2, 0.75);
  for (const pts of anim.trail.slice(0, anim.trail.length - anim.beams.length)) along(pts, 1.1, 0.45);
  if (beam) for (const pts of beam.list) along(pts, 1.1, 0.6);
  g.drawImage(dark, 0, 0, view.W, view.H);
}
function strokePath(pts, color, width) {
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(sx(p.x), sy(p.y)) : g.moveTo(sx(p.x), sy(p.y)))); g.stroke();
}
function drawBeam(pts, now) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const flick = reduced.matches ? 1 : 1 + Math.sin(now / 130) * 0.06;
  strokePath(pts, 'rgba(255, 170, 60, 0.12)', 34 * flick);
  strokePath(pts, 'rgba(255, 190, 80, 0.28)', 18 * flick);
  strokePath(pts, 'rgba(255, 214, 120, 0.85)', 8);
  strokePath(pts, '#fffbe8', 3);
  for (let i = 1; i + 1 < pts.length; i++) {
    const x = sx(pts[i].x), y = sy(pts[i].y);
    const grd = g.createRadialGradient(x, y, 0, x, y, 30);
    grd.addColorStop(0, 'rgba(255,250,220,0.9)'); grd.addColorStop(1, 'rgba(255,180,60,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
  }
  if (!reduced.matches) { // ışıktaki toz zerreleri
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], dx = sx(b.x) - sx(a.x), dy = sy(b.y) - sy(a.y), len = Math.hypot(dx, dy) || 1;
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
  if (!on) for (const l of sc.lamps) glow(sx(l.x) + O.vec(l.dir).x * view.c * 0.3, sy(l.y) + O.vec(l.dir).y * view.c * 0.3, view.c * 0.55, 0.3 + 0.22 * Math.sin(time * 3));
  g.restore();
}
/** Sahnedeki dolu yerler (tahta birimi): düğmeler ve karakterler bunların üstüne konmaz. */
function occupied(sc) {
  const out = [];
  for (const l of sc.lamps) out.push({ x: l.x, y: l.y, r: 0.45 });
  for (const q of sc.tiles) if (q.id !== 'long') out.push({ x: q.x, y: q.y, r: q.type === 'target' ? 0.52 : 0.42 });
  for (const it of sc.items) {
    if (it.kind === 'claim') { const v = O.vec(it.dir); out.push({ x: it.H[0] + v.x * 1.55, y: it.H[1] + v.y * 1.55, r: 0.55 }); }
    if (it.p) out.push({ x: it.p[0], y: it.p[1], r: 0.48 });
    if (it.kind === 'marker') out.push({ x: it.x, y: it.y, r: 0.25 });
  }
  return out;
}
/** Karakterler tahtanın boş köşelerinde durur, nefes alır; ışık yerine varınca sevinir. */
function cast(S, sc, now, happy, buttons) {
  const taken = [...occupied(sc), ...buttons];
  const corners = [...(sc.items.some((i) => i.kind === 'water') ? [] : [[0, 4.85], [7, 4.85]]), [0, 0.1], [7, 0.1]].filter(([x, y]) => taken.every((p) => Math.hypot(p.x - x, p.y - y) > 1.15));
  const still = reduced.matches;
  const rowing = sc.items.some((i) => i.kind === 'water'), shove = S.level === 9 && S.stage === 'shown' && happy;
  if (rowing) {
    const k = still ? 0.7 : (Math.sin(now / 4200) + 1) / 2, bob = still ? 0 : Math.sin(now / 320) * 0.05;
    put('reis_row', sx(2.6 + k * 3.6), sy(4.4 + bob), view.c * 2, bob);
  }
  if (shove) {
    const k = still ? 1 : Math.min(1, Math.max(0, now - stageAt) / 1400);
    put('cat_push', sx(0.6 + k * 1.7), sy(4.1), view.c * 2, still || k === 1 ? 0 : Math.sin(now / 90) * 0.08);
  }
  const who = [['fig_lodos', 1.35], rowing ? ['', 0] : ['fig_reis', 1.35], shove ? ['', 0] : [happy ? 'fig_leap' : 'fig_cat', 1.0]];
  const wrong = S.stage === 'evidence', age = Math.max(0, now - stageAt), goal = sc.tiles.find((q) => q.type === 'target' && anim.trace?.lit.includes(q.id)) || sc.tiles.find((q) => q.type === 'mirror');
  who.forEach(([name, size], i) => {
    let at = corners[i]; if (!at || !name) return;
    // Kedi Kömür doğru cevapta ışığın vardığı yere koşar ve yanında zıplar.
    if (i === 2 && happy && goal) { const k = still ? 1 : Math.min(1, age / 900); at = [at[0] + (goal.x + 0.75 - at[0]) * k, at[1] + (goal.y + 0.1 - at[1]) * k]; }
    const hop = happy && !still ? Math.abs(Math.sin(now / 180 + i)) * 14 : 0;
    const sway = still ? 0 : wrong && i === 0 ? Math.sin(now / 90) * 0.14 : Math.sin(now / 900 + i * 2) * 0.045, breathe = still ? 0 : Math.sin(now / 520 + i) * 0.022;
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(sx(at[0]), sy(at[1]) + view.c * size * 0.45, view.c * size * 0.3, view.c * 0.1, 0, 0, 7); g.fill();
    put(name, sx(at[0]), sy(at[1]) - hop, view.c * size * (1 + breathe), sway);
    // Lodos ışığın gittiği yeri gösterir: doğruda hedefe, yanlışta vardığı yere.
    if (i === 0 && (happy || wrong)) {
      const q = anim.scene?.beams?.at(-1)?.at(-1) ?? anim.trace?.traces.at(-1)?.beams.at(-1)?.points.at(-1), last = Array.isArray(q) ? { x: q[0], y: q[1] } : q; const end = wrong ? last : goal && { x: goal.x, y: goal.y }; if (!end) return;
      const dx = end.x - at[0], dy = end.y - at[1], len = Math.hypot(dx, dy) || 1, from = [at[0] + (dx / len) * 0.55, at[1] + (dy / len) * 0.55], to = [at[0] + (dx / len) * 1.25, at[1] + (dy / len) * 1.25];
      line(sx(from[0]), sy(from[1]), sx(to[0]), sy(to[1]), wrong ? '#ff9b9b' : '#ffd27a', 5, [2, 9]);
      g.font = '700 30px Arial'; g.fillStyle = wrong ? '#ff9b9b' : '#ffd27a'; g.textAlign = 'center'; g.fillText(wrong ? '?' : '!', sx(at[0]), sy(at[1]) - view.c * size * 0.62);
    }
  });
}
const nameOf = { firin: 'name.firin', saat: 'name.saat', kediler: 'name.kediler', tekne: 'name.tekne', obj_granny: 'name.granny', obj_shop: 'name.window' };
function disc(x, y, r, lit) {
  if (lit) {
    g.save(); g.globalCompositeOperation = 'lighter';
    const grd = g.createRadialGradient(x, y, 0, x, y, r * 2.3);
    grd.addColorStop(0, 'rgba(255,200,100,0.55)'); grd.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, r * 2.3, 0, 7); g.fill(); g.restore();
  }
  g.strokeStyle = lit ? '#ffd27a' : 'rgba(170, 195, 255, 0.85)'; g.lineWidth = 3; g.setLineDash(lit ? [] : [7, 7]);
  g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.setLineDash([]);
}
function drawTarget(tile, lit) {
  const x = sx(tile.x), y = sy(tile.y), c = view.c, look = tile.look || 'firin';
  disc(x, y, c * O.TARGET_R, lit);
  if (look.startsWith('obj_')) put(look, x, y, c * 1.0, 0, lit ? 1 : 0.8);
  else put(`${look}_${lit ? 'lit' : 'dark'}`, x, y, c * 1.08);
  if (tile.tag) label(t('name.tagWindow', { tag: tile.tag }), x, y + c * 0.62, '#ffe4ad', 18);
  else if (nameOf[look]) label(t(nameOf[look]), x, y + c * 0.62, '#ffe4ad', 18);
}
const rrect = (x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); } };
/** Gerçek nesne resmi: tepsi, su kabı, tuğla, buruşuk kâğıt… çocuk yazıyı okumadan tanır. */
const thingPic = (x, y, size, key) => put(`sf_${key}`, x, y, size);
/** Uzun yüzey şeridi (folyo, su teknesi, pano): sol x, orta y, genişlik; at = resimdeki yüzey çizgisinin yeri (0-1). */
function strip(name, x0, y, w, at = 0.5) {
  const img = art[name]; if (!img?.naturalWidth) return;
  const h = (w * img.naturalHeight) / img.naturalWidth;
  g.drawImage(img, x0, y - h * at, w, h);
}
const dashArrow = (H, a, len, color) => arrow(H, a, len, color, 5, [3, 7]);
function drawWater(it) {
  const pts = window.ISIK_CASES.waterLine(it);
  strip(it.hits.some((h) => h.a) ? 'st_wave' : 'st_calm', sx(-0.45), sy(it.y), view.c * 5.5, 0.5);
  g.save(); g.strokeStyle = 'rgba(225, 245, 255, 0.9)'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.stroke();
  // Işığın çarptığı noktadaki eğim: kısa, ince bir çizgi.
  g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.lineCap = 'round';
  for (const h of it.hits) { const k = -Math.tan((h.a * Math.PI) / 180), d = it.half * 0.7; g.beginPath(); g.moveTo(sx(h.x - d), sy(it.y - k * d)); g.lineTo(sx(h.x + d), sy(it.y + k * d)); g.stroke(); }
  g.restore();
}

// ------------------------------------------------------------ büyüteç (yanlıştan sonra küçük adımlar)
const lens = () => ({ x: view.W / 2, y: view.BH / 2, R: Math.min(view.BH * 0.46, view.W * 0.34) });
const MAT = { water: '#2b7fb0', paint: '#8d4a35', glass: '#4f8f9d', foil: '#8f9bb0', mirror: '#8793b5', brick: '#8d4a35', paper: '#d8cda8', foilC: '#8f9bb0', frost: '#9fc4cf', stoneR: '#7a756c', cloth: '#6b5a8d',
  metal: '#aab4cc', marble: '#d9d4cc', lacquer: '#7a3d1f', stoneP: '#77808f', foilP: '#c4cde0' };
/** Büyüteçte çizilen yüzey, hesaplanan yüzeyin aynısıdır: orta parça düz ve tam o açıda. */
/** Yeni terimin tek cümlelik tanımı ve çözümlü örneğin ışını resmin üstünde. */
const TERMS = { 1: ['term.in', 'term.out'], 14: ['term.rough', 'term.diffuse'], 16: ['term.smooth'] };
function teach(S) {
  const b = R.hasDemo(S) && ['water', 'foil'].includes(R.round(S).k) && anim.scene.beams?.[0];
  if (!b) return;
  for (let i = 1; i < b.length; i++) line(sx(b[i - 1][0]), sy(b[i - 1][1]), sx(b[i][0]), sy(b[i][1]), '#ffd27a', 5, [10, 7]);
  label(t('demo.tag'), sx(b[1][0]), sy(b[1][1]) + view.c * 0.5, '#ffd27a', 18);
}

/** Büyüteç, yanlış yakışta ışık ve tepki görüldükten sonra açılır. */
let stageSeen = '', stageAt = 0;
function lensOn(S, now) {
  const key = `${S.stage}.${S.level}.${S.round}.${S.lit}`;
  if (key !== stageSeen) { stageSeen = key; stageAt = now; }
  return S.stage === 'explained' || S.stage === 'exam' || (S.stage === 'evidence' && (reduced.matches || now - stageAt > 1600 || S.ev !== 'normal' || S.normal !== null || drag !== null));
}
/** Pürüzlü çizimde k. ışının çarptığı nokta. */
const roughPivot = (k) => { const { x, y, R: r } = lens(); return { x: x + (k - 1) * r * 0.8, y: y + r * 0.34 }; };
/** Kâğıtta pürüzlü yüzey: üç paralel ışın, üç normal; yansıyan ışınları çocuk sırayla çizer. */
function drawRough(S, p, write, say, seg, head) {
  const { x, y, R: r } = lens(), rad = Math.PI / 180;
  const from = O.norm(p.in + 180), at = (q, a, len) => [q.x + Math.cos(a * rad) * len, q.y - Math.sin(a * rad) * len];
  const ends = p.rough.map((q, k) => { const c = roughPivot(k); return [at(c, q.normal + 90, r * 0.17), at(c, q.normal - 90, r * 0.17)]; });
  const line2 = [[x - r * 1.2, roughPivot(0).y], ...ends.flat(), [x + r * 1.2, roughPivot(2).y]];
  g.beginPath(); line2.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.strokeStyle = '#3b3846'; g.lineWidth = 4; g.stroke();
  for (let i = 1; i < line2.length; i++) for (let d = 0.2; d < 1; d += 0.34) { const q = [line2[i - 1][0] + (line2[i][0] - line2[i - 1][0]) * d, line2[i - 1][1] + (line2[i][1] - line2[i - 1][1]) * d]; line(q[0], q[1] + 4, q[0] - 10, q[1] + 16, 'rgba(59, 56, 70, 0.55)', 2); }
  const done = S.ev === 'reason' ? 3 : p.k;
  p.rough.forEach((q, k) => {
    const c = roughPivot(k), here = k === p.k && S.ev !== 'reason', tail = at(c, from, r * 0.86);
    seg(tail, [c.x, c.y], '#8a5a12', 5); head(at(c, from, r * 0.44), from + 180, '#8a5a12');
    seg([c.x, c.y], at(c, q.normal, r * 0.52), '#1b1440', 3, [8, 7]);
    const back = O.norm(2 * q.normal - from);
    if (k < done) { seg([c.x, c.y], at(c, back, r * 0.5), '#0c7a6e', 5); head(at(c, back, r * 0.5), back, '#0c7a6e'); }
    if (here) {
      for (let d = -90; d <= 90; d += 10) seg(at(c, q.normal + d, r * 0.25 - (d % 30 ? 5 : 10)), at(c, q.normal + d, r * 0.25), '#4a4160', d % 30 ? 1.5 : 3);
      // Sayı, ışının ya da komşu çizginin üstüne gelecekse yazılmaz (çentikler kalır).
      for (const d of [-60, -30, 30, 60]) { if (O.diff(q.normal + d, from) < 16) continue; const w = at(c, q.normal + d, r * 0.33); say(`${Math.abs(d)}°`, w[0], w[1]); }
      const a = drag?.kind === 'evray' && drag.angle !== null ? drag.angle : S.evRay;
      if (a !== null) { seg([c.x, c.y], at(c, a, r * 0.52), '#a8146f', 5, [12, 8]); head(at(c, a, r * 0.52), a, '#a8146f'); const w = at(c, a, r * 0.6); say(t('ui.yours'), w[0], w[1]); }
    }
    g.fillStyle = here ? '#a8146f' : '#1b1440'; g.beginPath(); g.arc(c.x, c.y, here ? 9 : 6, 0, 7); g.fill();
    const num = at(c, from, r * 0.94); say(`${k + 1}`, num[0], num[1]);
  });
  const nm = at(roughPivot(p.rough.length - 1), p.rough[2].normal, r * 0.6); say(t('ui.normal'), nm[0], nm[1]);
  say(t('lens.exam'), x - r * 0.98, y - r * 0.92);
  say(t('lens.in'), x - r * 0.1, y - r * 0.92);
  say(t('lens.paperRough'), x, y + r * 0.9);
  write();
}
function drawLens(S) {
  const paper = S.stage === 'exam';
  const p = R.proof(S), { x, y, R: r } = lens(), rad = Math.PI / 180;
  const surf = O.norm(p.normal - 90), u = O.vec(surf), n = O.vec(p.normal);
  const at = (a, len) => [x + Math.cos(a * rad) * len, y - Math.sin(a * rad) * len];
  // Yazılar çizgilerin ve birbirinin üstüne gelmez: her çizgi ve yazı yer kaplar.
  const taken = [];
  const occupy = (x0, y0, w, h) => taken.push({ x: x0, y: y0, w, h });
  const seg = (a, b, color, width, dash = []) => {
    line(a[0], a[1], b[0], b[1], color, width, dash);
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10);
    for (let i = 0; i <= n; i++) occupy(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 10, 10);
  };
  const words = [];
  const say = (text, px, py) => words.push({ text, px, py });
  const write = () => {
    g.save(); g.font = `700 18px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const q of words) {
      const w = g.measureText(q.text).width + 8, h = 22;
      let best = null;
      for (let d = 0; d <= 150 && !(best && best.cost === 0); d += 12) for (let k = 0; k < (d ? 12 : 1); k++) {
        const bx = { x: Math.min(view.W - w / 2, Math.max(w / 2, q.px + Math.cos((k * Math.PI) / 6) * d)), y: Math.min(view.BH - h / 2, Math.max(h / 2, q.py + Math.sin((k * Math.PI) / 6) * d)), w, h };
        const cost = taken.reduce((n, o) => n + overlap(bx, o), 0);
        if (!best || cost < best.cost) best = { ...bx, cost };
      }
      occupy(best.x, best.y, w, h);
      if (!paper) { g.lineWidth = 4; g.strokeStyle = 'rgba(9, 13, 36, 0.9)'; g.strokeText(q.text, best.x, best.y); }
      g.fillStyle = paper ? '#2a2438' : '#f6efd8'; g.fillText(q.text, best.x, best.y);
    }
    g.restore();
  };
  const head = (tip, a, color) => { for (const s of [150, -150]) seg(tip, [tip[0] + Math.cos((a + s) * rad) * 15, tip[1] - Math.sin((a + s) * rad) * 15], color, 5); };
  g.save();
  g.fillStyle = 'rgba(5, 8, 24, 0.95)'; g.fillRect(0, 0, view.W, view.H);
  // Büyüteç yuvarlaktır; dosya çizimi düz bir kâğıttır.
  const sheet = () => { g.beginPath(); if (paper) g.roundRect(x - r * 1.28, y - r * 1.04, r * 2.56, r * 2.08, 8); else g.arc(x, y, r, 0, 7); };
  sheet(); g.fillStyle = paper ? '#f6f0dc' : '#16204a'; g.fill(); g.save(); g.clip();
  if (paper) { g.strokeStyle = 'rgba(90, 120, 170, 0.18)'; g.lineWidth = 1; g.beginPath(); for (let k = y - r; k < y + r; k += 26) { g.moveTo(x - r * 1.28, k); g.lineTo(x + r * 1.28, k); } g.stroke(); }
  if (paper && p.rough) {
    g.restore(); sheet(); g.strokeStyle = '#8a7f63'; g.lineWidth = 2; g.stroke();
    drawRough(S, p, write, say, seg, head); g.restore();
    return;
  }
  if (paper) {
    // Kurşun kalemle yüzey çizgisi ve altında tarama.
    const at3 = (k, d) => [x + u.x * k + n.x * d, y + u.y * k + n.y * d];
    seg(at3(-r * 0.8, 0), at3(r * 0.8, 0), '#3b3846', 4);
    for (let k = -r * 0.78; k < r * 0.78; k += 18) line(...at3(k, -3), ...at3(k - 12, -17), 'rgba(59, 56, 70, 0.55)', 2);
  } else {
  // Yüzey profili: t yüzey boyunca, d normal yönünde.
  const at2 = (t, d) => [x + u.x * t + n.x * d, y + u.y * t + n.y * d];
  const flat = r * 0.5, rough = !!p.mat?.rough, pts = [[-r * 1.1, 0]];
  const bumps = [0.11, -0.08, 0.05, -0.13, 0.1, -0.05];
  if (rough) bumps.forEach((b, i) => pts.push([-r * 1.05 + (i * (r * 1.05 - flat)) / 6, b * r]));
  pts.push([-flat, 0], [flat, 0]);
  if (rough) bumps.forEach((b, i) => pts.push([flat + ((i + 1) * (r * 1.05 - flat)) / 6, -b * r]));
  pts.push([r * 1.1, 0]);
  g.beginPath(); pts.forEach(([t, d], i) => { const q = at2(t, d); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
  for (const t of [r * 1.1, -r * 1.1]) { const q = at2(t, -r * 1.6); g.lineTo(q[0], q[1]); }
  g.closePath(); g.fillStyle = paper ? '#c9b98f' : MAT[p.mat?.kind] || MAT.mirror; g.fill();
  g.strokeStyle = 'rgba(255, 255, 255, 0.55)'; g.lineWidth = 3; g.beginPath();
  pts.forEach(([t, d], i) => { const q = at2(t, d); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke();
  seg(at2(-flat, 0), at2(flat, 0), paper ? '#3a2a10' : '#ffe4ad', 8);
  }
  g.restore();
  sheet(); g.strokeStyle = paper ? '#8a7f63' : '#c99a4b'; g.lineWidth = paper ? 2 : 10; g.stroke();
  const from = O.norm(p.in + 180);
  const step = S.stage === 'explained' ? 'done' : S.ev === 'reason' ? 'ray' : S.ev;
  // Açıölçer, normal bulunduktan sonra: sıfırı normalde.
  if (step === 'angle' || step === 'ray') {
    const rr = r * 0.56;
    for (let d = -90; d <= 90; d += 5) seg(at(p.normal + d, rr - (d % 10 ? 6 : 12)), at(p.normal + d, rr), paper ? '#4a4160' : 'rgba(240, 232, 200, 0.85)', d % 30 ? 1.5 : 3);
    for (let d = -60; d <= 60; d += 30) { if (!d) continue; const q = at(p.normal + d, rr + 20); say(`${Math.abs(d)}°`, q[0], q[1]); }
  }
  // Gelen ışın: noktaya doğru.
  seg(at(from, r * 0.92), [x, y], paper ? '#8a5a12' : '#ffd27a', 7); { const m = at(from, r * 0.42); head(m, from + 180, paper ? '#8a5a12' : '#ffd27a'); }
  { const side = ((from - p.normal + 540) % 360) - 180 < 0 ? -1 : 1, q = at(from + side * 16, r * 0.8); say(t('lens.in'), q[0], q[1]); }
  const drawn = (a, len, color, dash) => { seg([x, y], at(a, len), color, 5, dash); };
  if (step === 'normal') {
    const a = drag?.kind === 'normal' && drag.angle !== null ? drag.angle : S.normal;
    if (a !== null) { drawn(a, r * 0.82, paper ? '#1b1440' : '#ffffff', [10, 8]); const q = at(a, r * 0.9); say(t('ui.yours'), q[0], q[1]); }
  } else {
    drawn(p.normal, r * 0.84, paper ? '#1b1440' : '#ffffff', [10, 8]); const q = at(p.normal, r * 0.9); say(t('ui.normal'), q[0], q[1]);
  }
  if (step === 'ray') {
    const a = drag?.kind === 'evray' && drag.angle !== null ? drag.angle : S.evRay;
    if (a !== null) { drawn(a, r * 0.86, paper ? '#a8146f' : '#ff9bd8', [12, 8]); head(at(a, r * 0.86), a, paper ? '#a8146f' : '#ff9bd8'); const q = at(a, r * 0.9); say(t('ui.yours'), q[0], q[1]); }
  }
  if (step === 'done') {
    const out = R.evOut(p), i = Math.round(p.i);
    seg([x, y], at(out, r * 0.9), '#66e3d4', 7); head(at(out, r * 0.6), out, '#66e3d4');
    const sweep = (to, radius, color) => { const d = ((to - p.normal + 540) % 360) - 180; g.save(); g.strokeStyle = color; g.lineWidth = 6; g.beginPath(); g.arc(x, y, radius, -p.normal * rad, -(p.normal + d) * rad, d > 0); g.stroke(); g.restore(); };
    if (i) { sweep(from, r * 0.3, '#ffd27a'); sweep(out, r * 0.42, '#66e3d4'); }
    say(`${t('ui.in')} ${i}°`, x - r * 0.45, y + r * 0.62);
    say(`${t('ui.out')} ${i}°`, x + r * 0.45, y + r * 0.62);
  }
  g.fillStyle = paper ? '#1b1440' : '#ffffff'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
  say(t(paper ? 'lens.exam' : 'lens.title'), x - r * 0.98, y - r * 0.9);
  // Yüzeyin adı yüzeyin arkasında durur: ışınların ve açı yazılarının olduğu yana karışmaz.
  { const q = paper ? [x, y + r - 24] : at(p.normal + 180, r * 0.55); say(t(paper ? 'lens.paper' : p.mat?.rough ? 'lens.rough' : 'lens.smooth'), q[0], q[1]); }
  write();
  g.restore();
}

function drawItem(it, S, sc, lit, now) {
  const c = view.c;
  if (it.kind === 'sprite') {
    const x = sx(it.p[0]), y = sy(it.p[1]);
    put(it.name, x, y, c * it.size);
    const name = { obj_watch: 'name.watch', obj_walker: 'name.walker', obj_shop: 'name.window' }[it.name];
    if (name) label(`${t(name)}${it.tag ? ` ${it.tag}` : ''}${it.mark ? ` ✔ ${t(`mark.${it.mark}`)}` : ''}`, x, y + c * it.size * 0.55, it.mark ? '#9be889' : '#ffe4ad', 18);
  } else if (it.kind === 'rail') {
    line(sx(it.x), sy(it.y0), sx(it.x), sy(it.y1), 'rgba(233,189,104,0.6)', 10);
    for (let y = it.y0; y <= it.y1; y++) { g.fillStyle = '#e9bd68'; g.beginPath(); g.arc(sx(it.x), sy(y), 6, 0, 7); g.fill(); }
  } else if (it.kind === 'tube') {
    rrect(sx(it.x) - c * 0.55, sy(it.y0) - c * 0.55, c * 1.1, sy(it.y1) - sy(it.y0) + c * 0.6, 18, 'rgba(12,18,48,0.35)', '#c99a4b');
  } else if (it.kind === 'walk') {
    for (let i = 0; i + 1 < it.pts.length; i++) line(sx(it.pts[i][0]), sy(it.pts[i][1]), sx(it.pts[i + 1][0]), sy(it.pts[i + 1][1]), 'rgba(233,189,104,0.5)', 5, [2, 10]);
    for (const p of it.pts) { g.strokeStyle = 'rgba(233,189,104,0.8)'; g.lineWidth = 2; g.beginPath(); g.arc(sx(p[0]), sy(p[1]), 7, 0, 7); g.stroke(); }
  } else if (it.kind === 'long') {
    line(sx(it.x - it.len / 2 - 0.4), sy(it.y) + 4, sx(it.x + it.len / 2 + 0.4), sy(it.y) + 4, 'rgba(0,0,0,0.4)', 10);
    line(sx(it.x - it.len / 2 - 0.4), sy(it.y), sx(it.x + it.len / 2 + 0.4), sy(it.y), '#cfe9ff', 7);
  } else if (it.kind === 'protractor') protractor({ x: it.H[0], y: it.H[1] }, it.normal);
  else if (it.kind === 'normal') normalLine({ x: it.H[0], y: it.H[1] }, it.a, '#ffffff', 1.3);
  else if (it.kind === 'arc') { if (!lit) arc({ x: it.H[0], y: it.H[1] }, it.from, it.to, 0.75, '#ffc45c', it.text); }
  else if (it.kind === 'given') {
    const H = { x: it.from[0], y: it.from[1] }, far = ray(H, it.dir, it.len);
    line(far.x, far.y, sx(H.x), sy(H.y), '#ffd27a', 5, [6, 8]);
    const mid = ray(H, it.dir, it.len * 0.55), head = it.arrow === 'in' ? it.dir + 180 : it.dir;
    for (const s of [150, -150]) { const v = O.vec(head + s); line(mid.x, mid.y, mid.x + v.x * 18, mid.y + v.y * 18, '#ffd27a', 5); }
    label(t(it.arrow === 'in' ? 'ui.in' : 'ui.out'), far.x, far.y - 14, '#ffd27a', 18);
  } else if (it.kind === 'path') {
    line(sx(it.pts[0][0]), sy(it.pts[0][1]), sx(it.pts[1][0]), sy(it.pts[1][1]), 'rgba(160, 220, 255, 0.95)', 5, [4, 12]);
  } else if (it.kind === 'claim') {
    const p = dashArrow({ x: it.H[0], y: it.H[1] }, it.dir, 1.35, '#ffe98a');
    label(t('ui.claim', { n: it.n }), p.x, p.y - 20, '#ffe98a', 18);
  } else if (it.kind === 'redend') {
    const e = O.vec(it.a), x = sx(it.H[0]) + e.x * O.HALF_MIRROR * c, y = sy(it.H[1]) + e.y * O.HALF_MIRROR * c;
    g.fillStyle = '#ff5a4d'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.stroke();
    label(t('ui.redEnd'), x + e.x * 62, y + e.y * 40, '#ffc2bc', 18);
  } else if (it.kind === 'foil') {
    strip('st_foil', sx(it.x0), sy(it.y) + c * 0.2, sx(it.x1) - sx(it.x0));
    label(t('name.foil'), sx(it.x0) + 10, sy(it.y) + c * 0.75, '#ffe4ad', 18);
  } else if (it.kind === 'spotmark') {
    const x = sx(it.p[0]), y = sy(it.p[1]);
    disc(Math.min(view.W - 26, Math.max(26, x)), Math.min(view.H - 26, Math.max(26, y)), 20, lit);
    if (it.tag) label(it.tag, Math.min(view.W - 26, Math.max(26, x)), Math.min(view.H - 26, Math.max(26, y)), '#ffffff', 22);
  } else if (it.kind === 'water') {
    drawWater(it);
    label(t(it.hits.some((h) => h.a) ? 'name.waves' : 'name.calm'), sx(Math.max(0.3, it.hits[0].x - 1)), sy(it.y) + c * 0.75, '#cfeeff', 18);
  } else if (it.kind === 'lantern') {
    // Işığı gönderen fener, yol bulunup yakılınca yerinde görünür.
    if (lit) put('lamp_on', sx(it.p[0]), sy(it.p[1]), c * 0.9, (-it.dir * Math.PI) / 180);
  } else if (it.kind === 'lightspot') {
    if (lit) disc(sx(it.p[0]), sy(it.p[1]), c * 0.17, true);
  } else if (it.kind === 'oldpath') {
    // Dün geceden kalan iz: oynatılmış aynayla ışığın gittiği yol. Ayna çevrildikçe değişmez.
    for (const pts of it.pts) for (let i = 1; i < pts.length; i++) line(sx(pts[i - 1].x), sy(pts[i - 1].y), sx(pts[i].x), sy(pts[i].y), 'rgba(170, 200, 255, 0.55)', 6, [2, 14]);
    const last = it.pts[it.pts.length - 1], m = last[0], n = last[1];
    label(t('name.oldpath'), sx((m.x + n.x) / 2), sy((m.y + n.y) / 2), '#cfe0ff', 18);
  } else if (it.kind === 'strip') {
    g.drawImage(art.st_wall, sx(-0.45), sy(it.y) - c * 0.3, c * 7.9, c * 0.55);
    for (let i = 0; i <= 14; i++) line(sx(i / 2), sy(it.y) + c * 0.12, sx(i / 2), sy(it.y) + c * 0.22, 'rgba(255,230,190,0.6)', 2);
  } else if (it.kind === 'sluice') {
    const x = sx(it.p[0]), y = sy(it.p[1]);
    // Savak: ahşap kapak aşağı inince su durulur.
    rrect(x - c * 0.42, y - c * 0.5, c * 0.84, c, 8, 'rgba(58, 36, 20, 0.9)', '#c99a4b'); thingPic(x, y + (it.closed ? c * 0.12 : -c * 0.22), c * 0.82, 'lacquer');
    label(t('name.sluice'), x, y - 50, '#ffe4ad', 18);
  } else if (it.kind === 'marker') {
    const x = sx(it.x), y = sy(it.y);
    g.fillStyle = ['#ff9bd8', '#66e3d4', '#ffd27a'][it.n - 1]; g.strokeStyle = '#1b1440'; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y - (it.n - 2) * 6, 15, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#1b1440'; g.font = '700 18px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(it.n), x, y - (it.n - 2) * 6 + 1);
  } else if (it.kind === 'post') {
    const x = sx(it.p[0]), y = sy(it.p[1]);
    put('obj_sign', x, y - c * 0.15, c * 1.15);
    if (it.surf !== null) thingPic(x, y - c * 0.2, c * 0.8, it.surf === 1 ? 'brick' : 'metal');
    label(t('name.sign'), x, y - c * 0.85, '#ffe4ad', 18);
  } else if (it.kind === 'plate') {
    const x = sx(it.p[0]), y = sy(it.p[1]);
    thingPic(x, y, c * 1.05, it.glass ? (it.rough ? 'frost' : 'foilP') : it.rough ? 'brick' : 'metal');
    label(`${t(it.rough ? 'ctl.rough' : 'ctl.smooth')}${it.used ? ' ✔' : ''}`, x, y + c * 0.68, it.used ? '#9be889' : '#ffe4ad', 18);
  } else if (it.kind === 'badge') {
    label(t('mark.duty'), sx(it.p[0]), sy(it.p[1]) - c * 0.7, '#ffc45c', 18);
  } else if (it.kind === 'surface') {
    const x = sx(it.p[0]), y = sy(it.p[1]);
    thingPic(x, y - c * 0.1, c * 1.3, it.s);
    label(`${t(`surf.${it.s}`)}${it.basket ? ` ✔ ${t(it.basket === 1 ? 'mark.smooth' : 'mark.rough')}` : ''}`, x, y + c * 0.62, it.sel || it.basket ? '#9be889' : '#ffe4ad', 18);
  } else if (it.kind === 'basket') {
    const x = sx(it.p[0]), y = sy(it.p[1]);
    put('obj_basket', x, y, c * 1.15);
    label(t(it.n === 1 ? 'name.basketSmooth' : 'name.basketRough'), x, y + c * 0.55, '#ffe4ad', 18);
    if (it.inside.length) label(it.inside.map((s) => t(`surf.${s}`)).join(', '), x, y - c * 0.7, '#cfe9ff', 18);
  } else if (it.kind === 'candidate') {
    const H = { x: it.p[0], y: it.p[1] };
    if (it.rough) strip('st_cork', sx(H.x) - c * 0.6, sy(H.y), c * 1.2); else mirrorAt({ x: H.x, y: H.y, angle: it.a, ring: it.sel }, lit);
    label(`${t(it.rough ? 'name.roughWall' : 'name.mirror')} ${it.n}`, sx(H.x), sy(H.y) + c * 0.5, it.sel ? '#9be889' : '#ffe4ad', 18);
  }
}
/** Aynanın normallerinin iki yönü de: ayna hangi yüzden aydınlanırsa aydınlansın aynı çizgi. */
const bothNormals = (m, len = 0.8) => { for (const a of [m.angle + 90, m.angle - 90]) normalLine(m, a, 'rgba(255,255,255,0.8)', len, false); };
/** Çocuğun çizdiği ışın: aynadan dışarı, pembe kesik ok. */
function childRay(H, a, text) {
  const p = arrow(H, a, 1.75, '#ff9bd8', 5, [11, 8]);
  if (text) label(text, p.x, p.y + (p.y < sy(H.y) ? -20 : 20), '#ffc3e8', 18);
}
/** Yanan sekmelerde normal ve iki açı. */
function bounceAngles(sc) {
  const seen = {};
  anim.trace.bounces.forEach((b) => {
    const tile = sc.tiles.find((x) => x.id === b.id); if (!tile || tile.matte) return; // pürüzlü camda tek bir açı çifti yoktur
    const n = O.facingNormal(b.inDir, tile.angle);
    const j = (seen[b.id] = (seen[b.id] ?? -1) + 1); // aynı aynaya ikinci ışın: yaylar dışarıda, etiketler ayrık
    const at = b.id === 'long' ? b.at : tile;
    normalLine(at, n, '#ffffff', 0.9 + j * 0.7, false);
    arc(at, n, b.inDir + 180, 0.46 + j * 0.62, '#ffc45c', `${Math.round(b.incidence)}°`);
    arc(at, n, b.outDir, 0.74 + j * 0.62, '#66e3d4', `${Math.round(b.incidence)}°`);
  });
}
function draw(now) {
  queued2 = [];
  paint(now);
  if (anim.scene) { rings(); teach(K.S); flushLabels(anim.scene); if (lensOn(K.S, now)) drawLens(K.S); }
}
/** Seçili (okların çevirdiği) nesne altın, seçilmiş cevap yeşil halkayla belli olur. */
function rings() {
  const S = K.S, list = caseControls(S);
  const ring = (p, color, r) => { g.save(); g.strokeStyle = color; g.lineWidth = 4; g.setLineDash([7, 7]); g.beginPath(); g.arc(sx(p[0]), sy(p[1]), view.c * r, 0, 7); g.stroke(); g.restore(); };
  for (const q of list) if (q.thing && (q.type === 'pick' || q.type === 'toggle') && (q.on ?? (q.type === 'toggle' ? !!S.c[q.id] : S.c[q.id] === q.value))) ring(q.thing, '#9be889', 0.62);
  const sel = selected(list);
  if (sel) ring(sel.thing, '#ffd27a', 0.6);
  if (S.stage === 'build') { const m = anim.scene.tiles.filter((x) => x.type === 'mirror')[selMirror]; if (m) ring([m.x, m.y], '#ffd27a', 0.6); }
}
const caseControls = (S) => (S.stage === 'case' && R.caseOf(S) ? R.caseOf(S).controls(R.variant(S), S.c) : []);
const adjustable = (list) => list.filter((q) => q.thing && (q.type === 'turn' || q.type === 'slide'));
let selId = null, selMirror = 0;
/** Seçili denetim; yoksa ilki. */
const selected = (list) => { const a = adjustable(list); return a.find((q) => q.id === selId) || a[0] || null; };
const sameThing = (a, b) => Math.abs(a.thing[0] - b.thing[0]) < 0.05 && Math.abs(a.thing[1] - b.thing[1]) < 0.05;
function paint(now) {
  const S = K.S; if (!anim.scene) return;
  const sc = anim.scene, r = R.round(S), k = r.k, v = R.variant(S), H = sc.hit, c = view.c, cs = R.caseOf(S);
  let img = bgOf(S.level);
  if (img.complete && !img.naturalWidth) img = scenery[0];
  if ((!ground || groundLevel !== S.level) && img.complete && img.naturalWidth) { ground = makeGround(img); groundLevel = S.level; }
  g.clearRect(0, 0, view.W, view.H);
  if (ground) g.drawImage(ground, 0, 0, view.W, view.H);
  const beam = anim.trace ? beamSoFar(now) : null;
  const lit = lampOn(S) && !!beam?.done;
  const happy = lit && !!(S.last?.ok || S.done);
  cast(S, sc, now, happy && S.stage !== 'ex-lit', buttonSpots());
  for (const tile of sc.tiles) if (tile.type === 'wall') put('crates', sx(tile.x), sy(tile.y), c * 1.02);
  for (const it of sc.items) if (['rail', 'tube', 'walk', 'long', 'water', 'strip', 'foil'].includes(it.kind)) drawItem(it, S, sc, lit, now);
  // Gidiş yönü belli olsun: lamba merceğin baktığı yöne döner.
  // Parlak fener gerçekten daha parlak görünsün.
  for (const l of sc.lamps) if (l.big) disc(sx(l.x), sy(l.y), c * 0.6, true);
  for (const l of sc.lamps) put(beam && !l.off ? 'lamp_on' : 'lamp_off', sx(l.x), sy(l.y), c * (l.big ? 1.35 : l.small ? 0.75 : 1.02), (-l.dir * Math.PI) / 180);
  for (const tile of sc.tiles) if (tile.type === 'mirror' && !tile.water && tile.id !== 'long') mirrorAt(tile, !!beam);
  for (const tile of sc.tiles) if (tile.id === 'long') mirrorAt(tile, !!beam);
  drawDarkness(S, beam);
  drawNight(now, sc, !!beam);
  for (const it of sc.items) if (!['rail', 'tube', 'walk', 'long', 'water', 'strip', 'foil'].includes(it.kind)) drawItem(it, S, sc, lit, now);
  for (const tile of sc.tiles) {
    if (tile.type !== 'target') continue;
    const got = lit && anim.trace.lit.includes(tile.id);
    if (tile.id === 'reveal' && !got) continue;
    if (tile.plain) { disc(sx(tile.x), sy(tile.y), c * 0.54, got); put(tile.look, sx(tile.x), sy(tile.y), c * 1.0); label(t('name.witness'), sx(tile.x), sy(tile.y) - c * 0.62, '#ffe4ad', 18); continue; }
    drawTarget(tile, got);
  }
  // Lamba sönükken: ışığın ilk aynaya kadar gideceği yol.
  if (!beam) for (const l of sc.lamps) {
    if (l.off) continue;
    const m = sc.tiles.filter((x) => x.type === 'mirror').sort((a, b) => O.diff(O.angleOf(a.x - l.x, a.y - l.y), l.dir) - O.diff(O.angleOf(b.x - l.x, b.y - l.y), l.dir))[0];
    const first = O.trace({ cols: R.COLS, rows: R.ROWS, lamp: l, tiles: m ? [m] : [] }).beams[0].points;
    const b = first[first.length - 1];
    line(sx(l.x) + O.vec(l.dir).x * c * 0.6, sy(l.y) + O.vec(l.dir).y * c * 0.6, sx(b.x), sy(b.y), 'rgba(255, 220, 150, 0.6)', 5, [3, 12]);
  }
  for (const p of sc.preview) line(sx(p[0][0]), sy(p[0][1]), sx(p[1][0]), sy(p[1][1]), 'rgba(255, 220, 150, 0.7)', 5, [3, 12]);
  if (beam) for (const pts of beam.list) if (pts.length > 1) drawBeam(pts, now);

  const helped = S.hint > 0, shown = ['shown', 'evidence', 'explained', 'level-done', 'done'].includes(S.stage);
  const mirrors = sc.tiles.filter((m) => m.type === 'mirror');
  if (S.stage === 'evidence' || S.stage === 'explained') return;
  if (k === 'ornek') {
    const n = O.facingNormal(0, S.exTheta), i = O.incidence(0, S.exTheta);
    if (beam) protractor(H, n);
    normalLine(H, n, '#ffffff');
    if (beam?.done) {
      arc(H, n, 180, 0.6, '#ffc45c', i ? `${t('ui.in')} ${i}°` : null);
      arc(H, n, O.reflect(0, S.exTheta), 0.95, '#66e3d4', i ? `${t('ui.out')} ${i}°` : `0°`);
    }
    return;
  }
  if (cs) {
    if (helped && !shown) for (const n of sc.normals) normalLine({ x: n.H[0], y: n.H[1] }, n.a, '#ffffff', 1.3, false);
    if (helped && !shown && !sc.normals.length) for (const m of mirrors) if (m.id !== 'long' && !m.water) bothNormals(m);
    for (const q of cs.controls(v, S.c)) {
      if (q.type !== 'ray') continue;
      const at = { x: q.pivot[0], y: q.pivot[1] };
      const a = drag?.kind === 'c' && drag.q.id === q.id && drag.angle !== null ? drag.angle : S.c[q.id];
      if (!shown) { g.strokeStyle = '#ff9bd8'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.arc(sx(at.x), sy(at.y), c * 0.34, 0, 7); g.stroke(); g.setLineDash([]); }
      if (a !== null) childRay(at, a, shown ? null : t('ui.yours'));
    }
    if (shown && beam?.done) bounceAngles(sc);
    return;
  }
  if (R.BUILD.includes(k)) {
    if (S.stage === 'build') {
      if (helped) for (const m of mirrors) bothNormals(m);
      if (S.hint > (r.help || 0)) { const [m1, m2] = sc.tiles, goal = sc.tiles.find((x) => x.id === 'goal'); line(sx(m1.x), sy(m1.y), sx(m2.x), sy(m2.y), '#9be889', 4, [3, 10]); line(sx(m2.x), sy(m2.y), sx(goal.x), sy(goal.y), '#9be889', 4, [3, 10]); }
      mirrors.forEach((m, i) => label(`${i + 1}. ${t('ui.mirror')}`, sx(m.x), sy(m.y) - c * 0.62, '#ffe4ad', 18));
    } else if (beam?.done) bounceAngles(sc);
    return;
  }
  // Çizim turları (1. iz).
  const nDrag = drag?.kind === 'normal' ? drag.angle : S.normal;
  const rDrag = drag?.kind === 'ray' ? drag.angle : S.ray;
  const w = R.answer(S);
  const given = helped || shown;
  const base = k === 'normal' ? nDrag : given ? w.normal : null;
  if (base !== null && given && !shown) protractor(H, O.diff(base, w.normal) <= 90 ? base : O.norm(base + 180));
  if (k === 'normal') {
    if (!shown && !given && nDrag !== null) protractor(H, O.diff(nDrag, w.normal) <= 90 ? nDrag : O.norm(nDrag + 180));
    if (nDrag !== null) normalLine(H, nDrag, shown ? '#ff9bd8' : '#ffffff');
  } else if (given) normalLine(H, w.normal, '#ffffff');
  if (k === 'tahmin' && given && !shown) arc(H, w.normal, w.in + 180, 0.58, '#ffc45c', `${t('ui.in')} ${w.i}°`);
  if (rDrag !== null) {
    const p = arrow(H, rDrag, 2.05, '#ff9bd8', 5, [11, 8]);
    if (!shown) label(`${t('ui.yours')}${k === 'tahmin' && given ? ` ${O.diff(rDrag, w.normal)}°` : ''}`, p.x, p.y + (p.y < sy(H.y) ? -20 : 20), '#ffc3e8', 18);
  }
  if (shown && beam?.done) {
    arc(H, w.normal, w.in + 180, 0.62, '#ffc45c', `${t('ui.in')} ${w.i}°`);
    arc(H, w.normal, w.out, 0.95, '#66e3d4', `${t('ui.out')} ${w.i}°`);
  }
}

// ------------------------------------------------------------ parmakla çizme ve çevirme
const snap = (a, step) => O.norm(Math.round(a / step) * step);
function pointerInfo(e) {
  const r = canvas.getBoundingClientRect();
  return { px: e.clientX - r.left, py: e.clientY - r.top };
}
const dist = (p, x, y) => Math.hypot(p[0] - x, p[1] - y);
canvas.addEventListener('pointerdown', (e) => {
  const S = K.S, sc = anim.scene, { px, py } = pointerInfo(e), x = unX(px), y = unY(py);
  const cs = R.caseOf(S);
  if (S.stage === 'aim') drag = { kind: S.tool, angle: null };
  else if (S.stage === 'evidence' || S.stage === 'exam') { if (S.ev === 'angle' || S.ev === 'reason') return; drag = { kind: S.ev === 'ray' ? 'evray' : 'normal', angle: null }; }
  else if (S.stage === 'build' || S.stage === 'ex-lit') {
    const mirrors = sc.tiles.filter((m) => m.type === 'mirror');
    const i = mirrors.findIndex((m) => Math.hypot(m.x - x, m.y - y) < 0.8);
    if (i < 0) return;
    drag = { kind: 'mirror', i, x0: px, y0: py, moved: false }; selMirror = i;
  } else if (S.stage === 'case') {
    const list = cs.controls(R.variant(S), S.c);
    // Sıra: tutulan nesne (çevir ya da kaydır), noktasından çizilen ışın, dokunulan seçenek.
    const near = (items, key) => items.map((q) => [dist(key(q), x, y), q]).sort((a, b) => a[0] - b[0])[0];
    const held = near(adjustable(list), (q) => q.thing);
    const rayQ = near(list.filter((q) => q.type === 'ray'), (q) => q.pivot);
    const pick = near(list.filter((q) => q.type === 'pick' || q.type === 'toggle'), (q) => q.thing || q.at);
    // Aynı noktada hem çevrilen ayna hem çizilen yol varsa sürükleme yolu çizer; dokunuş aynayı seçer.
    const shared = held && rayQ && dist(held[1].thing, rayQ[1].pivot[0], rayQ[1].pivot[1]) < 0.1;
    if (held && !shared && held[0] < 1) drag = { kind: 'thing', group: adjustable(list).filter((q) => sameThing(q, held[1])), d0: held[0], x0: px, y0: py, moved: false };
    else if (rayQ && rayQ[0] < 2.6) drag = { kind: 'c', q: rayQ[1], angle: null, x0: px, y0: py, pickAt: shared && held[0] < 0.6 ? held[1].id : null };
    else if (pick && pick[0] < 1.1) { K.api.step(pick[1].type === 'toggle' ? `c-${pick[1].id}-t` : `c-${pick[1].id}-${pick[1].value}`); return; }
    else return;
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
  if (drag.kind === 'thing') {
    if (Math.hypot(px - drag.x0, py - drag.y0) < 14 && !drag.moved) return;
    drag.moved = true;
    const turn = drag.group.find((q) => q.type === 'turn'), slide = drag.group.find((q) => q.type === 'slide');
    // Ortasından tutulan taşınır, ucundan tutulan döner.
    const q = drag.q ||= slide && (!turn || drag.d0 < 0.32) ? slide : turn;
    selId = q.id;
    const now = caseControls(K.S).find((x) => x.id === q.id); if (!now) return;
    if (now.drag) setControl(q.id, now.drag(unX(px), unY(py)));
    else {
      const x = sx(now.pivot[0]), y = sy(now.pivot[1]);
      if (Math.hypot(px - x, py - y) >= view.c * 0.25) setControl(q.id, snap(O.angleOf(px - x, py - y), now.step) % now.mod);
    }
    return;
  }
  if (drag.kind === 'c') {
    const q = drag.q, x = sx(q.pivot[0]), y = sy(q.pivot[1]);
    if (Math.hypot(px - drag.x0, py - drag.y0) < 14 || Math.hypot(px - x, py - y) < view.c * 0.5) return;
    const a = snap(O.angleOf(px - x, py - y), 5);
    if (a !== drag.angle) { drag.angle = a; A.chalk(); }
    return;
  }
  // Kayan parmak hata sayılmaz: aynanın dibindeki kısa dokunuş çizgi çizmez.
  const rough = K.S.stage === 'exam' ? R.proof(K.S).rough : null;
  const L = rough ? roughPivot(R.proof(K.S).k) : K.S.stage === 'evidence' || K.S.stage === 'exam' ? lens() : { x: sx(H.x), y: sy(H.y) };
  if (Math.hypot(px - L.x, py - L.y) < view.c * 0.55) return;
  const a = snap(O.angleOf(px - L.x, py - L.y), R.RAY_STEP);
  if (a !== drag.angle) { drag.angle = a; A.chalk(); }
}
canvas.addEventListener('pointermove', move);
canvas.addEventListener('pointerup', () => {
  const d = drag; if (!d) return;
  drag = null;
  if (d.kind === 'mirror') { selMirror = d.i; if (!d.moved) scheduleRender(); return; }
  if (d.kind === 'thing') { if (!d.moved) { selId = (d.group.find((q) => q.type === 'turn') || d.group[0]).id; A.chalk(); scheduleRender(); } return; }
  if (d.kind === 'c') {
    if (d.angle !== null) setControl(d.q.id, d.angle);
    else if (d.pickAt) { selId = d.pickAt; A.chalk(); scheduleRender(); }
    else say2('fb.short', 'info');
    return;
  }
  if (d.angle === null) { say2('fb.short', 'info'); return; }
  const hadNormal = K.S.normal !== null;
  setLine(d.kind, d.angle);
  if (d.kind === 'normal' && !hadNormal && K.S.stage === 'aim') K.api.step('tool-ray');
});
canvas.addEventListener('pointercancel', () => { drag = null; });
let batch = false;
function setLine(kind, goal) {
  batch = true;
  const at = () => K.S[kind === 'evray' ? 'evRay' : kind];
  if (at() === null) K.api.step(`${kind}-l`);
  for (let n = 0; n < 80 && at() !== goal; n++) K.api.step(`${kind}-${O.norm(goal - at()) <= 180 ? 'l' : 'r'}`);
  batch = false;
}
/** Vaka denetimini eylem adımlarıyla istenen değere götürür (kayıt ve sınama aynı yolu kullanır). */
function setControl(id, goal) {
  batch = true;
  for (let n = 0; n < 80 && K.S.c[id] !== goal; n++) {
    const q = R.caseOf(K.S).controls(R.variant(K.S), K.S.c).find((x) => x.id === id);
    if (!q) break;
    let plus;
    if (q.type === 'ray') plus = K.S.c[id] === null || O.norm(goal - K.S.c[id]) <= 180;
    else if (q.type === 'slide' || q.clamp) plus = goal > K.S.c[id];
    else plus = (goal - K.S.c[id] + q.mod) % q.mod <= q.mod / 2;
    if (!K.api.step(`c-${id}-${plus ? 'l' : 'r'}`)) break;
  }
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
const SPEAKER = {
  tahmin: ['lodos', 'lodos_smile'], normal: ['komur', 'cat_smug'], kur: ['reis', 'reis_smile'],
  back: ['lodos', 'lodos_smile'], gap: ['reis', 'reis_surprised'], chalk: ['komur', 'cat_smug'], note: ['lodos', 'lodos_think'], pair: ['reis', 'reis_smile'],
  rail: ['reis', 'reis_smile'], peri: ['lodos', 'lodos_smile'], path: ['lodos', 'lodos_think'], repair: ['reis', 'reis_surprised'], witness: ['komur', 'cat_smug'],
  data: ['lodos', 'lodos_smile'], fair: ['lodos', 'lodos_think'], foil: ['komur', 'cat_smug'], water: ['reis', 'reis_smile'], guards: ['reis', 'reis_surprised'],
  glare: ['lodos', 'lodos_puzzled'], hunt: ['lodos', 'lodos_smile'], casefile: ['lodos', 'lodos_think'], lab: ['reis', 'reis_smile'],
};
function speaker(S) {
  const r = R.round(S), k = r.k, cs = R.caseOf(S);
  if (S.stage === 'done') return ['reis', 'reis_smile', 'say.done'];
  if (S.stage === 'shown' && S.level === 9 && S.last?.ok) return ['komur', 'cat_startled', 'say.catMirror'];
  if (S.stage === 'intro') return ['reis', 'reis_surprised', `say.intro.${S.intro}`];
  if (S.stage === 'level-done') return ['lodos', 'lodos_joy', S.sus?.open ? 'say.see' : 'say.levelDone'];
  if (S.stage === 'free') return ['reis', 'reis_smile', 'say.free'];
  if (S.stage === 'verdict') return ['reis', 'reis_surprised', `say.verdict.${S.vstep}`];
  if (S.stage === 'exam') return ['reis', 'reis_smile', R.proof(S).rough && S.ev === 'ray' ? 'say.exam.rough' : S.ev === 'reason' && R.proof(S).rough ? 'say.exam.spread' : `say.exam.${S.ev}`];
  if (S.stage === 'evidence') return ['lodos', 'lodos_think', `say.ev.${S.ev}`];
  if (S.stage === 'shown') return S.last.ok ? ['lodos', 'lodos_joy', `say.ok.${k}`] : ['lodos', 'lodos_puzzled', 'say.why'];
  if (S.stage === 'explained') return ['reis', 'reis_smile', 'say.explained'];
  if (S.stage === 'ex-dark') return ['reis', 'reis_surprised', 'say.ex.dark'];
  if (S.stage === 'ex-lit') return ['lodos', 'lodos_think', 'say.ex.lit'];
  return [...SPEAKER[k], cs ? `say.${k}.${R.variant(S).sit}` : `say.${k}`];
}
// Parmak bir düğmenin üstündeyken panel yeniden kurulursa dokunuş kaybolur: kurma parmak kalkınca yapılır.
let pressed = false, waitingPanel = false;
addEventListener('pointerdown', (e) => { pressed = !!e.target.closest?.('button'); }, true);
const release = () => { if (!pressed) return; pressed = false; if (waitingPanel) { waitingPanel = false; setTimeout(renderPanel, 0); } };
addEventListener('pointerup', release, true); addEventListener('pointercancel', release, true);
function renderPanel() {
  if (pressed) { waitingPanel = true; return; }
  window.ISIK_STORY.sync(K.S);
  const S = K.S, legal = K.api.legalActions(), ids = new Set(legal.map((a) => a.id));
  const k = R.round(S).k;
  const [who, face, key] = speaker(S);
  $('face').src = `assets/art/${face}.png`;
  $('who').textContent = t(`who.${who}`);
  const name = nickname ? `${nickname}, ` : '';
  const first = key === 'say.intro.0' || key === 'say.ex.dark' || key === 'say.done' || key === 'say.levelDone';
  let text = t(key, { s: R.variant(S)?.s ?? '', who: S.sus ? t(`sus.${S.sus.who}`) : '' });
  if (first && name) text = `${name}${text.charAt(0).toLocaleLowerCase('tr')}${text.slice(1)}`;
  $('say').textContent = text;
  const fb = $('feedback'), f = note || S.feedback;
  // Yeni terimin tek cümlelik tanımı yan kartta durur, resmin üstünü kapatmaz.
  const terms = S.stage === 'ex-lit' || (S.stage === 'case' && R.round(S).help) ? TERMS[S.level + 1] || [] : [];
  $('term').textContent = terms.map((x) => t(x)).join(' ');
  const startLine = f.key.startsWith('fb.start.') || f.key === 'ending.won';
  fb.textContent = startLine && !note ? '' : t(f.key, f.vars?.who ? { ...f.vars, who: t(`sus.${f.vars.who}`) } : f.vars || {});
  fb.dataset.tone = f.tone;
  if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;

  const book = $('notebook'); book.replaceChildren(); book.className = '';
  checklist(S);
  const data = k === 'data' && S.stage === 'case';
  const rows = data ? S.c.rows.slice(-4) : S.records.slice(-4);
  const measuring = (k === 'ornek' && S.stage === 'ex-lit') || data;
  const quiet = !measuring && S.stage !== 'shown' && S.stage !== 'level-done' && S.stage !== 'done';
  const wrong = (S.stage === 'shown' && !S.last.ok) || S.stage === 'evidence';
  if (measuring || (rows.length && !wrong && !quiet && !R.caseOf(S) && S.stage !== 'level-done')) {
    book.classList.toggle('extra', !measuring); // alçak ekranda yalnız ölçüm sırasında görünür
    const table = document.createElement('table');
    table.innerHTML = `<caption></caption><thead><tr><th></th><th></th><th></th></tr></thead><tbody></tbody>`;
    table.querySelector('caption').textContent = t('book.title');
    table.querySelectorAll('th').forEach((th, i) => { th.textContent = t(`book.h${i}`); });
    const first = (data ? S.c.rows : S.records).length - rows.length;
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
  if (S.stage === 'case') {
    if (ids.has('hint')) button('hint', 'btn', t('ui.hint'), acts);
    const sc = anim.scene;
    const b = button('light', 'btn go', t(sc.alwaysOn || k === 'back' ? 'ui.checkMine' : sc.lamps.filter((l) => !l.off).length > 1 ? 'ui.lightAll' : 'ui.light'), acts);
    b.disabled = !ids.has('light'); b.dataset.gaPrompt = 'light';
  }
  if (S.stage === 'exam' && S.ev === 'reason') for (const n of S.exam.order) button(`reason-${n}`, 'btn reason', t(R.proof(S).rough ? `exam.rough${n}` : `exam.reason${n}`), acts);
  if (S.stage === 'intro') primary(legal[0].id, S.intro < 2 ? 'ui.continue' : 'ui.startCase');
  // Söz sınaması: ışını çevir ve gönder, sonra sözün ışığa uyup uymadığını söyle.
  if (S.sus?.open && (S.stage === 'level-done' || S.stage === 'verdict')) {
    if (S.sus.step === 'say') for (const id of ['stmt-yes', 'stmt-no']) button(id, 'btn reason', t(`ui.${id}`), acts);
    else {
      const row = document.createElement('div'); row.className = 'turnrow'; acts.append(row);
      for (const [id, icon, dir] of [['sray-l', '↺', 'ui.ccw'], ['sray-r', '↻', 'ui.cw']]) button(id, 'btn round', icon, row).setAttribute('aria-label', t('ui.turnLabel', { what: t('ui.tool.ray'), dir: t(dir) }));
      if (ids.has('send')) primary('send', 'ui.send');
    }
  }
  if (ids.has('to-who')) primary('to-who', 'ui.toWho');
  if (ids.has('mend')) primary('mend', 'ui.mend');
  if ((S.stage === 'shown' && S.last.ok) || S.stage === 'explained') primary('next', 'ui.next');
  else if (S.stage === 'level-done') {
    if (S.level === R.LEVELS.length - 1) S.made.forEach((_, n) => button(`open-${n}`, 'btn reason', t('ui.openPuzzle', { n: n + 1 }), acts));
    window.ISIK_STORY.controls(S, story(), acts, primary);
  }
  else if (S.stage === 'done' || S.stage === 'free') {
    if (S.stage === 'done') window.ISIK_STORY.controls(S, story(), acts, primary);
    const b = button(null, 'btn', t('ui.again'), acts);
    b.setAttribute('data-ga-restart', ''); b.setAttribute('data-ga-ui', 'restart');
  }
  if (S.stage === 'evidence' && S.ev === 'angle') for (const d of R.degChoices(Math.round(R.proof(S).i))) button(`deg-${d}`, 'btn chip', `${d}°`, acts);
  renderSpots(S, ids);
  window.ISIK_STORY.render(S, story());

  $('level').textContent = t('hud.level', { n: S.level + 1, name: t(`level.${S.level + 1}`) });
  $('goal').textContent = t(`goal.${S.stage === 'done' ? 'done' : S.stage === 'intro' ? `intro${S.intro}` : S.stage === 'level-done' ? (S.sus?.open ? 'see' : 'level') : S.stage === 'free' ? 'free' : S.stage === 'verdict' ? (S.vstep === 'check' && S.sus.open ? 'see' : S.vstep === 'who' ? 'who' : 'verdict') : S.stage === 'exam' ? `exam.${S.ev}` : S.stage === 'evidence' ? `ev.${S.ev}` : S.stage === 'explained' ? 'ev.done' : k === 'foil' && R.variant(S).mode === 'flat' ? 'foilFlat' : k}`);
  $('progress').textContent = t('hud.task', { i: S.level + 1, n: R.LEVELS.length });
  const places = $('places'); places.replaceChildren();
  for (const p of S.level === 0 ? ['firin', 'tekne', 'saat', 'kediler'] : []) {
    const lit = S.solved.some((key) => { const [l, n] = key.split('.').map(Number); return R.PLAN[l][n].place === p; });
    const img = document.createElement('img'); img.src = `assets/art/${p}_${lit ? 'lit' : 'dark'}.png`; img.alt = t(`place.${p}`); if (lit) img.className = 'on';
    places.append(img);
  }
}

/** İzler arasındaki sahneler story.js'te çizilir. */
const story = () => ({
  box: $('board'), t, button: (id, cls, text, parent) => button(id, cls, text, parent),
  redraw: () => renderPanel(),
  // Söz sınamasında sürüklenen yön, ok düğmeleriyle aynı yoldan kaydedilir.
  aim: (goal) => {
    batch = true;
    if (K.S.sus.ray === null) K.api.step('sray-l');
    for (let n = 0; n < 80 && K.S.sus.ray !== goal; n++) if (!K.api.step(`sray-${O.norm(goal - K.S.sus.ray) <= 180 ? 'l' : 'r'}`)) break;
    batch = false; A.chalk();
  },
  // Harita, dosya kapandıktan sonra açılır: biten oyundan tek tek izlere dönülür.
  toMap: () => { const s = K.api.snapshot(); Object.assign(s, { done: false, stage: 'free', feedback: { key: 'fb.free', tone: 'info' } }); K.api.restore(s); render(); },
});

/** Yapılanlar ve kalanlar: hangi iş bitti, hangisi bekliyor. */
function checklist(S) {
  const box = $('steps'); box.replaceChildren();
  let list = [];
  const k = R.round(S).k;
  if (S.stage === 'case') list = C.steps(R.caseOf(S), R.variant(S), S.c);
  else if (S.stage === 'aim') list = [...(k === 'normal' ? [{ key: 'normal', done: S.normal !== null }] : []), { key: 'ray1', done: S.ray !== null }];
  else if (S.stage === 'build') list = [{ key: 'mirror', done: S.turns > 0 }];
  else if (S.stage === 'ex-lit') list = [{ key: 'measure', done: S.records.length >= 3, n: `${Math.min(S.records.length, 3)}/3` }];
  else if (S.stage === 'evidence') list = ['normal', 'angle', 'reflect'].map((key, i) => ({ key, done: ['normal', 'angle', 'ray'].indexOf(S.ev) > i }));
  else if (S.stage === 'exam' && R.proof(S).rough) list = [{ key: 'reflect', done: S.ev === 'reason', n: `${S.ev === 'reason' ? 3 : R.proof(S).k}/3` }, { key: 'reason', done: false }];
  else if (S.stage === 'exam') list = ['normal', 'reflect', 'reason'].map((key, i) => ({ key, done: ['normal', 'ray', 'reason'].indexOf(S.ev) > i }));
  if (!list.length) return;
  if (['case', 'aim', 'build'].includes(S.stage)) list = [...list, { key: anim.scene.alwaysOn ? 'check' : 'light', done: false }];
  for (const it of list) {
    const li = document.createElement('li');
    li.className = it.done ? 'done' : '';
    li.textContent = `${it.done ? '✔' : '○'} ${t(`step.${it.key}`)}${it.n ? ` (${it.n})` : ''}`;
    box.append(li);
  }
}

// ------------------------------------------------------------ dünyadaki düğmeler (lamba, ayna ve nesne kolları)
let placedSpots = [];
/** Karakterler için: düğmelerin tahta üzerindeki yerleri. */
const buttonSpots = () => placedSpots;
/** Seçenek düğmeleri (Sil/Doğru) ait olduğu yere en yakın boş noktaya oturur; nesne düğmeleri tam nesnenin üstündedir. */
function place() {
  const sc = anim.scene;
  const blocks = occupied(sc).map((o) => { const x = sx(o.x), y = sy(o.y), h = o.r * view.c * 0.85; return { l: x - h, r: x + h, t: y - h, b: y + h, w: 1 }; });
  const cs = R.caseOf(K.S);
  if (cs && K.S.stage === 'case') for (const q of cs.controls(R.variant(K.S), K.S.c)) if (q.type === 'ray') { const x = sx(q.pivot[0]), y = sy(q.pivot[1]), h = view.c * 0.8; blocks.push({ l: x - h, r: x + h, t: y - h, b: y + h, w: 2 }); }
  placedSpots = [];
  const cover = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  for (const el of $('spots').children) {
    const x0 = sx(Number(el.dataset.x)), y0 = sy(Number(el.dataset.y));
    if (el.classList.contains('hit')) {
      const size = Math.max(56, Number(el.dataset.size) * view.c);
      el.style.width = el.style.height = `${size}px`;
      el.style.left = `${Math.min(view.W - size, Math.max(0, x0 - size / 2))}px`; el.style.top = `${Math.min(view.H - size, Math.max(0, y0 - size / 2))}px`;
      continue;
    }
    const w = el.offsetWidth, h = el.offsetHeight;
    let best = null;
    const tryAt = (x, y, cost) => {
      x = Math.min(view.W - w / 2 - 4, Math.max(w / 2 + 4, x)); y = Math.min(view.BH - h / 2 - 6, Math.max(h / 2 + 4, y));
      const box = { l: x - w / 2 - 3, r: x + w / 2 + 3, t: y - h / 2 - 3, b: y + h / 2 + 3 };
      const score = blocks.reduce((n, b) => n + cover(box, b) * b.w, 0) * 10 + cost;
      if (!best || score < best.score) best = { score, x, y, box };
    };
    if (el.classList.contains('lampspot')) tryAt(x0, y0, 0);
    else for (const d of [0, 0.35, 0.7, 1.05, 1.45]) for (let a = 0; a < (d ? 360 : 1); a += 45) {
      const v = O.vec(a); tryAt(x0 + v.x * d * view.c * 1.25, y0 + v.y * d * view.c, d * 900);
    }
    el.style.left = `${best.x - w / 2}px`; el.style.top = `${best.y - h / 2}px`;
    blocks.push({ ...best.box, w: 3 });
    placedSpots.push({ x: unX(best.x), y: unY(best.y), r: Math.max(0.35, w / view.c / 2.4) });
  }
}
function spot(el, x, y) { el.dataset.x = x; el.dataset.y = y; $('spots').append(el); return el; }
const group = () => { const bar = document.createElement('div'); bar.className = 'handles'; return bar; };
/** Çevirme ve kaydırma düğmeleri tahtanın altındaki tek yerdedir; yalnız seçili nesneninkiler görünür. */
function renderSpots(S, ids) {
  $('spots').replaceChildren(); placedSpots = [];
  const dock = $('dock'); dock.replaceChildren();
  const sc = anim.scene, k = R.round(S).k;
  const tag = (bar, text) => { const e = document.createElement('small'); e.textContent = text; bar.append(e); return e; };
  const tip = (key) => { const p = document.createElement('p'); p.textContent = t(key); dock.append(p); };
  const arrows = (bar, a, b, what, icons = ['↺', '↻'], dirs = ['ui.ccw', 'ui.cw'], cls = 'btn round') => {
    [a, b].forEach((id, i) => button(id, cls, icons[i], bar).setAttribute('aria-label', t('ui.turnLabel', { what, dir: t(dirs[i]) })));
  };
  const barFor = (what) => { const bar = group(); tag(bar, what); dock.append(bar); return bar; };
  const mirrors = sc.tiles.filter((m) => m.type === 'mirror');
  const lamp = sc.lamps[0];
  if (lamp && (S.stage === 'ex-dark' || S.stage === 'aim' || S.stage === 'build')) {
    const b = button('light', 'lampspot', '', $('spots')); b.disabled = !ids.has('light'); b.dataset.gaPrompt = 'light';
    const text = t('ui.light');
    b.setAttribute('aria-label', text);
    const pill = document.createElement('span'); pill.textContent = text; b.append(pill);
    if (lamp.dir % 180 === 0) b.classList.toggle('up', lamp.y > R.ROWS - 2.2);
    else if (lamp.dir % 90 === 0) b.classList.add('side');
    else b.classList.toggle('up', lamp.y > R.ROWS - 2.2);
    spot(b, lamp.x, lamp.y);
  }
  if (S.stage === 'ex-lit') {
    const bar = barFor(t('ui.mirrorOne'));
    arrows(bar, 'turn1-l', 'turn1-r', t('ui.mirrorOne'));
    for (const [id, key] of [['record', 'ui.record'], ['next', 'ui.startCase']]) {
      if (ids.has(id)) button(id, 'btn go small', t(key), bar).dataset.gaPrompt = id;
    }
  } else if (S.stage === 'case') {
    const list = R.caseOf(S).controls(R.variant(S), S.c);
    const name = (q) => (/^surface\d/.test(q.label) ? t('ctl.surface', { n: q.label.slice(-1) }) : t(`ctl.${q.label}`, { n: q.n1 ?? '' }));
    const bars = {};
    for (const q of list) {
      if ((q.type === 'pick' || q.type === 'toggle') && q.thing) {
        // Nesnenin kendisine dokunulur: adı tahtada bir kez yazar.
        const id = q.type === 'toggle' ? `c-${q.id}-t` : `c-${q.id}-${q.value}`;
        const on = q.type === 'toggle' ? !!S.c[q.id] : S.c[q.id] === q.value;
        const b = button(id, on && q.type === 'pick' ? 'hit on' : 'hit', '', $('spots'));
        b.setAttribute('aria-label', name(q)); b.setAttribute('aria-pressed', String(on)); b.dataset.size = 1.05;
        spot(b, q.thing[0], q.thing[1]);
      } else if (q.type === 'pick') {
        if (q.group && !bars[q.group]) { bars[q.group] = spot(group(), q.at[0], q.at[1]); tag(bars[q.group], t(`ui.group.${q.group}`)); }
        const bar = q.group ? bars[q.group] : spot(group(), q.at[0], q.at[1]);
        button(`c-${q.id}-${q.value}`, 'btn chip', name(q), bar).setAttribute('aria-pressed', String(q.on));
      } else if (q.type === 'cycle') {
        const bar = spot(group(), q.at[0], q.at[1]);
        const b = button(`c-${q.id}-t`, 'btn chip', name(q), bar);
        b.setAttribute('aria-pressed', String(q.on)); b.setAttribute('aria-label', t('ui.cycleLabel', { n: q.facet, x: q.n1 }));
      } else if (q.type === 'record' || q.type === 'save') button(`c-${q.id}-t`, 'btn go small', name(q), dock);
    }
    const sel = selected(list);
    if (sel) {
      selId = sel.id;
      for (const q of adjustable(list).filter((x) => sameThing(x, sel))) {
        const what = name(q), bar = barFor(what);
        const plus = `c-${q.id}-l`, minus = `c-${q.id}-r`, order = q.flip ? [minus, plus] : [plus, minus];
        const dirs = !q.icons ? ['ui.ccw', 'ui.cw'] : q.flip ? ['ui.minus', 'ui.plus'] : ['ui.plus', 'ui.minus'];
        arrows(bar, order[0], order[1], what, q.icons || ['↺', '↻'], dirs);
      }
      if (new Set(adjustable(list).map((q) => q.thing.join())).size > 1) tip('ui.dockOther');
    } else if (list.some((q) => q.type === 'ray')) tip('ui.dockDraw');
    else if (k === 'gap') tip('ui.dockPane');
    else if (k === 'foil') tip('ui.dockLetter');
    else if (list.some((q) => q.type === 'pick' && !q.thing)) tip('ui.dockDecide');
    else if (list.length) tip('ui.dockTap');
  } else if (S.stage === 'aim') {
    const bar = barFor(t(`ui.tool.${S.tool}`));
    if (k === 'normal') for (const kind of ['normal', 'ray']) button(`tool-${kind}`, 'btn chip', t(`ui.tool.${kind}`), bar).setAttribute('aria-pressed', String(S.tool === kind));
    arrows(bar, `${S.tool}-l`, `${S.tool}-r`, t(`ui.tool.${S.tool}`));
    tip('ui.dockDraw');
  } else if (S.stage === 'build') {
    if (selMirror >= mirrors.length) selMirror = 0;
    const what = mirrors.length > 1 ? `${selMirror + 1}. ${t('ui.mirror')}` : t('ui.mirrorOne');
    arrows(barFor(what), `turn${selMirror + 1}-l`, `turn${selMirror + 1}-r`, what);
    if (mirrors.length > 1) tip('ui.dockOther');
  } else if ((S.stage === 'evidence' && S.ev !== 'angle') || (S.stage === 'exam' && S.ev !== 'reason')) {
    const ray = S.ev === 'ray', what = t(ray ? 'ui.tool.ray' : 'ui.tool.normal'), bar = barFor(what);
    arrows(bar, ray ? 'evray-l' : 'normal-l', ray ? 'evray-r' : 'normal-r', what);
    if (ids.has('check')) button('check', 'btn go small', t(ray ? 'ui.checkRay' : 'ui.check'), bar).dataset.gaPrompt = 'check';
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
/** Kayıt bozuksa (eksik ya da yanlış alan) oyun baştan açılır; hiçbir zaman boş ekran kalmaz. */
function restoreSafe(snap) {
  const before = K.api.snapshot();
  try {
    const probe = JSON.parse(JSON.stringify(snap));
    const round = R.round(probe);
    if (!R.LEVELS[probe.level] || !round || !Number.isFinite(probe.order?.lay) || !Array.isArray(probe.records) || !probe.stats || !probe.slips || !Array.isArray(probe.solved) || !Array.isArray(probe.made) || typeof probe.clues !== 'object' || !Array.isArray(probe.cleared) || !Array.isArray(probe.pins)) return;
    R.actions(probe); R.scene(probe); R.goodAction(probe);
    K.api.restore(probe); refreshBeam(K.S); renderPanel(); paint(performance.now());
  } catch { K.api.restore(before); }
}
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  nickname = typeof p.profile?.nickname === 'string' ? p.profile.nickname.trim().slice(0, 24) : '';
  const saved = R.migrate(p.savedSnapshot);
  if (saved) restoreSafe(saved);
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

// ------------------------------------------------------------ eylem
let lastAction = null;
function onStep(action) {
  const S = K.S, id = action.id; lastAction = id; note = null;
  // Eylem hangi nesneyi değiştirdiyse düğmeler onda kalır.
  if (/^c-.+-[lr]$/.test(id)) selId = id.split('-')[1];
  if (/^turn\d/.test(id)) selMirror = Number(id[4]) - 1;
  if (id === 'listen') {
    try { speechSynthesis.cancel(); if (!muted) { const u = new SpeechSynthesisUtterance(`${$('say').textContent} ${$('feedback').textContent}`); u.lang = 'tr-TR'; speechSynthesis.speak(u); } } catch { /* ses yoksa metin yeter */ }
    return;
  }
  if (id.startsWith('turn')) { if (!batch) A.turn(); }
  else if (id === 'light') { A.lamp(); if (S.last) setTimeout(() => (S.last?.ok ? A.ok() : A.miss()), 900); }
  else if (id === 'record') A.note();
  else if (id === 'check') (S.stage === 'explained' || S.ev === 'angle' ? A.note : A.miss)();
  else if (id.startsWith('deg-')) (S.ev === 'ray' ? A.note : A.miss)();
  else if (id === 'c-rec-t') A.note();
  else if (id.startsWith('c-')) { if (!batch) (/-[lr]$/.test(id) ? A.turn : A.chalk)(); }
  else if (id === 'next' && (S.done || S.stage === 'level-done')) A.ok();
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
  else { lastAction = null; note = null; anim.key = ''; anim.level = -1; if (ev === 'reset') relay(K.S.events); }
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
  /** Test yardımcısı: son karedeki etiket ve nesne kutuları, denetimin nesnesi. */
  finish: () => { anim.start = -1e9; }, lens: () => { const r = canvas.getBoundingClientRect(), l = lens(), q = K.S.stage === 'exam' && R.proof(K.S).rough ? roughPivot(R.proof(K.S).k) : l; return { x: r.left + q.x, y: r.top + q.y, r: l.R * (q === l ? 1 : 0.6) }; }, boxes: () => boxes, thingOf: (id) => caseControls(K.S).find((q) => q.id === id)?.thing ?? null, render: () => { anim.key = ''; anim.level = -1; render(); },
  resetFrames: () => { frames.length = 0; }, frames: () => ERA.summarizeFrameTimes(frames),
  /** Test yardımcısı: bir tahta noktasının sayfa koordinatı. */
  point: (x, y) => { const r = canvas.getBoundingClientRect(); return { x: r.left + sx(x), y: r.top + sy(y) }; },
};

syncMute();
addEventListener('resize', () => { resize(); render(); });
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
K.api.reset(Number(params.get('seed')) || 1);
resize(); render();
// Yükleme ekranı: dünyanın gerçek resmi, logo, başlık, ilerleme ve ses düğmesi.
const waiting = [...scenery, ...Object.values(art)];
const tick = () => {
  const ready = waiting.filter((i) => i.complete).length;
  $('bar').style.width = `${Math.round((100 * ready) / waiting.length)}%`;
  if (ready >= waiting.length) { $('loading').hidden = true; anim.start = performance.now(); return; }
  setTimeout(tick, 60);
};
tick();
// Panel yerleşince tahtanın kutusu değişebilir.
new ResizeObserver(() => { resize(); }).observe($('world'));
let last = performance.now();
(function loop(now) {
  if (now !== last) { frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; }
  draw(now);
  requestAnimationFrame(loop);
})(performance.now());
