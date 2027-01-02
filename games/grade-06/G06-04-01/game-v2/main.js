// My Daily Adventure v2: yürüyerek yaşanan okul. Kurallar rules.js'te; burada dünya, yürüme, iki oyunun sahnesi.
import * as THREE from './assets/three/three.module.js';
import * as ERA from './era-graphics.js';
import { buildSchool, foodMesh, rbox, signTex, BOUNDS } from './school.js';
import { loadModels, makePerson, makeCat } from './people.js';
import { speak, sfx, muted, setMuted, voice } from './audio.js';

const R = window.GAME_RULES, C = window.MDA_CONTENT;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const $ = (id) => document.getElementById(id);
const T = await fetch('./i18n/tr.json').then((r) => r.json());
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = T[e.dataset.i18n]; });

// ——— ses düğmesi ———
const muteBtn = $('mute');
const paintMute = () => { muteBtn.textContent = muted ? '🔇' : '🔊'; muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.setAttribute('aria-label', muted ? T.unmute : T.mute); };
muteBtn.addEventListener('click', () => { setMuted(!muted); paintMute(); if (ui.started) paintLine(); });
paintMute();

// ——— sahne ———
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const quality = { quality: 'HIGH', reducedMotion: reduced };
ERA.configureRenderer(THREE, renderer, quality);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe3ee');
scene.fog = new THREE.Fog('#bfe3ee', 24, 44);
const camera = new THREE.PerspectiveCamera(39, 1.6, 0.1, 80);
scene.add(new THREE.HemisphereLight('#fff4e2', '#b0805a', 1.55));
const sun = new THREE.DirectionalLight('#ffe8c2', 1.75);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
scene.add(sun, sun.target);
const lamp = (x, z, col) => { const l = new THREE.PointLight(col, 5, 8, 1.8); l.position.set(x, 2.6, z); scene.add(l); };
lamp(-6.5, -6, '#fff0d0'); lamp(7, -5.5, '#ffdcae');

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w / h > 2 ? 35 : 39; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ——— yükleme ———
let loaded = 0;
const step = () => { $('load-bar').value = 10 + ++loaded * 15; };
const texLoader = new THREE.TextureLoader();
const loadTex = async (n) => { const t = await texLoader.loadAsync(`./assets/tex/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; step(); return t; };
await document.fonts.load('800 40px Atkinson', 'ığşİĞŞ abc').catch(() => {});
const [plank, yard, art] = await Promise.all(['plank', 'yard', 'art'].map(loadTex));
await loadModels(step);
const school = buildSchool(scene, { plank, yard, art });

// ——— insanlar ve kedi ———
const friendIds = ['ece', 'nora', 'leo', 'sam'];
const actors = {};
const nameTag = (text, col) => {
  const t = signTex(text, col, '#fff', 256, 96);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(0.56, 0.21, 1); s.position.y = 1.78; s.renderOrder = 5; return s;
};
const COL = { ece: '#c9325a', nora: '#0f8282', leo: '#2f62b8', sam: '#3f8a34', gul: '#d2651f', demir: '#6a3f9e' };
for (const id of ['me', ...friendIds, 'gul', 'demir']) {
  const a = makePerson(id); actors[id] = a; scene.add(a.root);
  if (id !== 'me') { const tag = nameTag(id === 'gul' ? 'Gül Hanım' : id === 'demir' ? 'Ms Demir' : C.FRIENDS[id].name, COL[id]); if (id === 'gul' || id === 'demir') tag.position.y = 2.08; a.root.add(tag); a.tag = tag; }
}
const me = actors.me;
const cat = makeCat(); scene.add(cat.root);
// sınıfta kedinin sepeti
const basket = new THREE.Group();
{
  const m = new THREE.MeshStandardMaterial({ color: '#b5793f', roughness: 0.9 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 10, 28), m); ring.rotation.x = Math.PI / 2; ring.position.y = 0.13; ring.castShadow = true;
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 28), new THREE.MeshStandardMaterial({ color: '#e8486b', roughness: 1 })); pad.position.y = 0.06;
  basket.add(ring, pad); basket.position.set(-12.1, 0, -6.6); scene.add(basket);
}
// yön oku (yemekhaneye yürüyüş)
const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 4), new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#c98a00', emissiveIntensity: 0.6 }));
arrow.rotation.x = Math.PI; arrow.visible = false; scene.add(arrow);

// ——— yiyecekler, tepsi ———
const FOOD_IDS = Object.keys(C.FOODS);
const COUNTER = { x: 8.6, z: -6.65 };
const foodStand = {};
const hitMat = new THREE.MeshBasicMaterial({ visible: false });
FOOD_IDS.forEach((id, i) => {
  const g = new THREE.Group(), m = foodMesh(id);
  m.scale.setScalar(1.35); g.add(m);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.03, 24), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 })); plate.position.y = -0.015; plate.receiveShadow = true; g.add(plate);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.6), hitMat); hit.position.y = 0.24; hit.userData.food = id; g.add(hit);
  g.position.set(COUNTER.x + (i - 3.5) * 0.6, 1.03, -6.82); g.userData.mesh = m;
  scene.add(g); foodStand[id] = { g, hit, mesh: m };
});
const tray = new THREE.Group();
{
  const mat = new THREE.MeshStandardMaterial({ color: '#c8424e', roughness: 0.45 });
  const base = new THREE.Mesh(rbox(1.24, 0.04, 0.5, 0.018), mat); base.castShadow = base.receiveShadow = true; tray.add(base);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(rbox(1.24, 0.07, 0.04, 0.015), mat); a.position.set(0, 0.03, s * 0.24); tray.add(a); const b = new THREE.Mesh(rbox(0.04, 0.07, 0.5, 0.015), mat); b.position.set(s * 0.6, 0.03, 0); tray.add(b); }
}
const trayItems = new THREE.Group(); tray.add(trayItems); scene.add(tray); tray.visible = false;
const TRAY_HOME = new THREE.Vector3(COUNTER.x, 1.04, -6.14);
function fillTray(content) {
  trayItems.clear();
  let i = 0;
  for (const id of FOOD_IDS) for (let n = 0; n < (content[id] || 0); n++) {
    const m = foodMesh(id); m.scale.setScalar(0.86); m.position.set(-0.48 + (i % 5) * 0.24, 0.025, i < 5 ? 0.06 : -0.13); m.userData.food = id; trayItems.add(m); i++;
  }
}
function trayTo(where) {
  const parent = where === 'hands' ? me.root : scene;
  if (tray.parent !== parent) parent.add(tray);
  tray.visible = where !== 'none';
  if (where === 'hands') { tray.position.set(0, 0.80, 0.34); tray.scale.setScalar(0.62); tray.rotation.set(0, 0, 0); }
  else if (where === 'counter') { tray.position.copy(TRAY_HOME); tray.scale.setScalar(1); tray.rotation.set(0, 0, 0); }
}

// ——— parçacıklar: kutlama ve toz ———
const N = 140;
const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), N);
const bits = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0, life: 0, s: 1 }));
conf.frustumCulled = false; conf.count = N; scene.add(conf);
const dummy = new THREE.Object3D(); let bitAt = 0;
function burst(x, y, z, n, colors, up = 3, size = 1) {
  if (reduced) return;
  for (let i = 0; i < n; i++) { const b = bits[bitAt++ % N]; b.p.set(x, y, z); b.v.set((Math.random() - 0.5) * 2.2, Math.random() * up, (Math.random() - 0.5) * 2.2); b.life = 1.1 + Math.random() * 0.5; b.s = size; conf.setColorAt((bitAt - 1) % N, new THREE.Color(colors[i % colors.length])); }
  if (conf.instanceColor) conf.instanceColor.needsUpdate = true;
}
function updateBits(dt) {
  let any = false;
  bits.forEach((b, i) => {
    if (b.life > 0) { b.life -= dt; b.v.y -= 5 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < 0.03) { b.p.y = 0.03; b.v.set(0, 0, 0); } b.r += dt * 7; any = true; }
    dummy.position.copy(b.p); dummy.rotation.set(b.r, b.r * 0.7, 0); dummy.scale.setScalar(b.life > 0 ? b.s : 0); dummy.updateMatrix(); conf.setMatrixAt(i, dummy.matrix);
  });
  conf.instanceMatrix.needsUpdate = true; conf.visible = any;
}

// ——— yürüme: ızgara + A* ———
const CELL = 0.25, RADIUS = 0.24;
const GW = Math.ceil((BOUNDS.x1 - BOUNDS.x0) / CELL), GH = Math.ceil((BOUNDS.z1 - BOUNDS.z0) / CELL);
const blocked = (x, z) => x < BOUNDS.x0 || x > BOUNDS.x1 || z < BOUNDS.z0 || z > BOUNDS.z1 || school.colliders.some((c) => x > c.x0 - RADIUS && x < c.x1 + RADIUS && z > c.z0 - RADIUS && z < c.z1 + RADIUS);
const grid = new Uint8Array(GW * GH);
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) grid[j * GW + i] = blocked(BOUNDS.x0 + (i + 0.5) * CELL, BOUNDS.z0 + (j + 0.5) * CELL) ? 1 : 0;
const cellOf = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x - BOUNDS.x0) / CELL))), Math.max(0, Math.min(GH - 1, Math.floor((z - BOUNDS.z0) / CELL)))];
const center = (i, j) => [BOUNDS.x0 + (i + 0.5) * CELL, BOUNDS.z0 + (j + 0.5) * CELL];
function freeNear(i, j) {
  for (let r = 0; r < 14; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    const a = i + di, b = j + dj;
    if (a >= 0 && b >= 0 && a < GW && b < GH && !grid[b * GW + a]) return [a, b];
  }
  return [i, j];
}
const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.12); for (let k = 1; k <= n; k++) if (blocked(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; };
function route(from, to) {
  const [si, sj] = freeNear(...cellOf(...from)), [gi, gj] = freeNear(...cellOf(...to));
  const start = sj * GW + si, goal = gj * GW + gi;
  const g = new Float32Array(GW * GH).fill(Infinity), prev = new Int32Array(GW * GH).fill(-1), done = new Uint8Array(GW * GH);
  const open = [[0, start]]; g[start] = 0;
  const push = (f, k) => { open.push([f, k]); let c = open.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (open[p][0] <= open[c][0]) break; [open[p], open[c]] = [open[c], open[p]]; c = p; } };
  const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let c = 0; for (;;) { let m = c; const l = 2 * c + 1, r = l + 1; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === c) break; [open[m], open[c]] = [open[c], open[m]]; c = m; } } return top; };
  while (open.length) {
    const [, k] = pop();
    if (k === goal) break;
    if (done[k]) continue;
    done[k] = 1;
    const i = k % GW, j = (k / GW) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= GW || b >= GH || grid[b * GW + a] || (di && dj && (grid[j * GW + a] || grid[b * GW + i]))) continue;
      const n = b * GW + a, cost = g[k] + (di && dj ? 1.414 : 1);
      if (cost < g[n]) { g[n] = cost; prev[n] = k; push(cost + Math.hypot(a - gi, b - gj), n); }
    }
  }
  if (start !== goal && prev[goal] < 0) return [];
  const cells = [];
  for (let k = goal; k >= 0; k = prev[k]) { cells.push(center(k % GW, (k / GW) | 0)); if (k === start) break; }
  cells.reverse();
  if (!blocked(...to)) cells.push(to);
  const out = []; let at = from, n = 0;
  while (n < cells.length) { let far = n; for (let k = cells.length - 1; k > n; k--) if (clear(at, cells[k])) { far = k; break; } at = cells[far]; out.push(at); n = far + 1; }
  return out;
}
const pos = (a) => [a.root.position.x, a.root.position.z];
const place = (a, x, z, yaw = 0) => { a.root.position.set(x, 0, z); a.path = null; a.want = yaw; a.snap(); };
function walkTo(a, x, z, { speed = 2.5, done = null } = {}) { a.path = route(pos(a), [x, z]); a.speed = speed; a.done = done; if (!a.path.length) { a.path = null; done?.(); } }
function walkAsync(a, x, z, speed) { return new Promise((res) => walkTo(a, x, z, { speed, done: res })); }
function stepActor(a, dt) {
  if (!a.path) return false;
  let left = a.speed * dt;
  while (left > 0 && a.path.length) {
    const [tx, tz] = a.path[0], dx = tx - a.root.position.x, dz = tz - a.root.position.z, d = Math.hypot(dx, dz);
    if (d > 0.001) a.want = Math.atan2(dx, dz);
    if (d <= left) { a.root.position.x = tx; a.root.position.z = tz; left -= d; a.path.shift(); }
    else { a.root.position.x += (dx / d) * left; a.root.position.z += (dz / d) * left; left = 0; }
  }
  if (!a.path.length) { a.path = null; const f = a.done; a.done = null; f?.(); }
  return true;
}

// ——— arayüz ———
const ui = { started: false, busy: false, showText: false, serve: false, sneak: null, demo: false, focus: null, nick: '', gen: 0, endShown: false };
const wait = (s) => { const gen = ui.gen; return new Promise((res) => { timers.push({ t: s, res: () => { if (gen === ui.gen) res(); } }); }); };
const timers = [];
let toastT = 0;
const toast = (text, s = 2.6) => { $('toast').textContent = text; $('toast').hidden = false; toastT = s; };
const withName = (s) => s.replace('{name}', ui.nick ? ', ' + ui.nick : '');
const goal = (s) => { $('goal').textContent = withName(s); };
const S = () => K.api.state();
const taskOf = () => K.S.task;

function say(speaker, text, { mode = 'alone', gloss = [] } = {}) {
  ui.line = { speaker, text, mode, gloss };
  ui.showText = false;
  $('say').hidden = false;
  paintLine();
  utter();
}
function utter() {
  const l = ui.line; if (!l) return;
  const a = actors[l.speaker];
  a?.say(Math.min(4, l.text.length * 0.065));
  l.heard = speak(l.text, l.speaker === 'gul' || C.FRIENDS[l.speaker]?.girl) || l.heard;
}
function paintLine() {
  const l = ui.line; if (!l) return;
  const text = l.mode !== 'alone' || muted || !voice() || ui.showText;
  $('name').textContent = l.speaker === 'gul' ? 'Gül Hanım' : C.FRIENDS[l.speaker].name;
  $('face').style.background = COL[l.speaker];
  $('line').textContent = text ? l.text : T.listening;
  $('line').lang = text ? 'en' : 'tr';
  $('line').classList.toggle('hidden-text', !text);
  $('show').hidden = text;
  const task = taskOf();
  const words = l.gloss.length ? l.gloss : [];
  $('gloss').hidden = !words.length || !text;
  $('gloss').textContent = words.map((h) => `${h.en} = ${h.tr}`).join(' · ');
  $('hint').hidden = !task || l.mode === 'show' || task.hint;
}
$('again').addEventListener('click', utter);
$('show').addEventListener('click', () => { ui.showText = true; paintLine(); });
$('hint').addEventListener('click', () => {
  const task = taskOf(); if (!task || task.hint || ui.busy) return;
  dispatch('hint');
  ui.showText = true; ui.line.gloss = R.hintFor(K.S.task); paintLine();
});

function card(title, en, text, button) {
  return new Promise((res) => {
    const gen = ui.gen;
    $('card-title').textContent = title; $('card-en').textContent = en || ''; $('card-en').hidden = !en; $('card-text').textContent = text; $('card-text').hidden = !text;
    $('card-go').textContent = button || T.go; $('card').hidden = false; $('acts').style.visibility = 'hidden'; $('stick').style.visibility = 'hidden';
    $('card-go').onclick = () => { $('card').hidden = true; $('acts').style.visibility = ''; $('stick').style.visibility = ''; sfx.tap(); if (gen === ui.gen) res(); };
  });
}

// ——— kayıt ve olaylar ———
const SAVE = 'mda2-save';
let sentEvents = new Set();
function flush() {
  for (const e of K.S.events) {
    const key = JSON.stringify(e) + (e.type === 'level_completed' ? '' : '');
    if (sentEvents.has(key)) continue;
    sentEvents.add(key);
    if (e.type === 'attempt') bridge.emit('attempt', { levelId: e.levelId, taskId: e.taskId, stepId: 'act', correct: e.correct, errorCode: e.errorCode, hintLevel: e.hintLevel, response: e.correct ? 'right' : e.errorCode });
    else {
      const L = R.LEVELS.find((l) => l.levelId === e.levelId);
      if (L.mode === 'show') bridge.emit('tutorial_completed', { levelId: e.levelId });
      bridge.emit('level_completed', { levelId: e.levelId, phase: L.mode === 'show' ? 'model' : L.mode === 'together' ? 'guided' : 'independent', tasksTotal: L.need, tasksCorrect: L.need, tasksIndependentCorrect: L.mode === 'alone' ? L.need : 0 });
    }
  }
}
function save() { const snapshot = K.api.snapshot(); localStorage.setItem(SAVE, JSON.stringify(snapshot)); bridge.emit('save', { snapshot }); }
function dispatch(id) {
  const k = K.S.k;
  const ok = K.api.step(id);
  if (!ok) return false;
  flush(); save();
  if (K.S.k !== k && R.LEVELS[K.S.k]) bridge.emit('level_started', { levelId: R.LEVELS[K.S.k].levelId, phase: K.api.phase() });
  return true;
}
function header() {
  const L = R.LEVELS[K.S.k];
  $('top').hidden = false;
  if (!L) { $('chip').textContent = '★'; $('pips').innerHTML = ''; return; }
  $('chip').textContent = `${L.game === 'cat' ? T.cat : T.canteen} · ${L.mode === 'show' ? T.titleShow : L.mode === 'together' ? T.titleTogether : T.titleAlone}`;
  $('pips').innerHTML = Array.from({ length: L.need }, (_, i) => `<i class="${i < K.S.streak ? 'on' : ''}"></i>`).join('');
}

// ——— arkadaşların boş zaman işleri ———
function idleFriends() {
  const task = taskOf();
  for (const id of friendIds) { const a = actors[id]; a.job = null; a.tag.visible = true; }
  const speaker = task?.speaker;
  const spots = [[-1.2, 3.7, 'wave'], [2.0, 1.3, 'talk'], [11.6, 2.4, 'drink'], [-11.0, 2.2, 'talk']];
  let i = 0;
  for (const id of friendIds) {
    const a = actors[id];
    if (id === speaker) { a.job = 'follow'; if (Math.hypot(a.root.position.x - me.root.position.x, a.root.position.z - me.root.position.z) > 5) { const [x, z] = near(me, 1.4); place(a, x, z); } continue; }
    const s = spots[i++];
    if (i === 1) { a.job = 'stroll'; place(a, -2, 3.4); } else { a.job = s[2] === 'drink' ? 'wave' : s[2]; place(a, s[0], s[1], 0); a.play(a.job === 'talk' ? 'talk' : 'wave'); }
  }
}
const near = (a, d) => { for (const [dx, dz] of [[d, 0.3], [-d, 0.3], [d, -0.6], [-d, -0.6], [0, d]]) { const x = a.root.position.x + dx, z = a.root.position.z + dz; if (!blocked(x, z)) return [x, z]; } return pos(a); };
function seatFriends(task) {
  friendIds.forEach((id) => {
    const a = actors[id];
    const idx = Object.values(task.seats).indexOf(task.seats[id]);
    const seatIndex = friendIds.indexOf(id);
    const seat = school.seats[seatIndex];
    a.job = 'seat'; a.seat = seatIndex; a.act = task.seats[id]; void idx;
    place(a, seat.x, seat.z, 0);
    a.play(a.act === 'reading' ? 'read' : a.act === 'drawing' ? 'draw' : a.act === 'drinking' ? 'drink' : 'wave');
    props(a);
  });
}
// elde/masada işin eşyası: kitap, kâğıt ve boya kalemi, bardak
const propMat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
function prop(color, w, h, d, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(rbox(w, h, d, Math.min(w, h, d) * 0.3), propMat(color)); m.position.set(x, y, z); m.castShadow = true; return m; }
function props(a) {
  if (a.prop) { a.prop.parent.remove(a.prop); a.prop = null; }
  if (a.job !== 'seat') return;
  const g = new THREE.Group();
  if (a.act === 'reading') {
    const book = new THREE.Group(); for (const s of [-1, 1]) { const c = prop('#2f62b8', 0.2, 0.27, 0.03, s * 0.095, 0, 0); c.rotation.y = -s * 0.35; const pg = prop('#fffaf0', 0.17, 0.23, 0.012, s * 0.09, 0.0, -0.022); pg.rotation.y = -s * 0.35; book.add(c, pg); }
    book.position.set(0, 0.86, 0.38); book.rotation.x = -0.35; g.add(book);
  } else if (a.act === 'drawing') {
    g.add(prop('#ffffff', 0.46, 0.012, 0.34, -0.02, 0.745, 0.56)); g.add(prop('#e8486b', 0.14, 0.006, 0.1, -0.08, 0.755, 0.54), prop('#4fae45', 0.08, 0.006, 0.14, 0.08, 0.755, 0.58));
    ['#d9342b', '#3f7be0', '#ffd23f', '#4fae45'].forEach((c, i) => g.add(prop(c, 0.03, 0.03, 0.2, 0.34 + i * 0.045, 0.76, 0.6)));
  } else if (a.act === 'drinking') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.13, 16), propMat('#ffffff')); const h = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 8, 14), propMat('#ffffff')); h.position.x = 0.065; cup.add(h); g.add(cup);
    a.cup = cup;
  }
  a.root.add(g); a.prop = g;
}
function clearSeats() { for (const id of friendIds) { const a = actors[id]; if (a.prop) { a.prop.parent.remove(a.prop); a.prop = null; } a.cup = null; } }

// ——— görev kurulumu ———
function showCat(spotId) {
  const s = school.spots[spotId];
  cat.root.visible = true; if (cat.root.parent !== scene) scene.add(cat.root);
  cat.root.position.set(...s.cat); cat.root.scale.setScalar(1.12 * s.scale); cat.want = s.yaw; cat.snap(); cat.play('sit'); cat.path = null;
}
const hideCat = () => { cat.root.visible = false; cat.path = null; cat.run = null; };
function catInBasket() { if (cat.root.parent !== scene) scene.add(cat.root); cat.root.visible = true; cat.path = null; cat.root.position.set(basket.position.x, 0.06, basket.position.z); cat.root.scale.setScalar(0.95); cat.want = 0.9; cat.play('sit'); }

async function enterTask() {
  const gen = ui.gen;
  ui.sneak = null; ui.serve = false; ui.demo = false; ui.focus = null; ui.line = null; ui.close = false;
  $('say').hidden = true; $('meter').hidden = true; $('shout').hidden = true; arrow.visible = false;
  header();
  const state = K.S;
  if (K.api.status() === 'won') return finish();
  if (state.walk) return startWalk();
  const task = state.task, L = R.LEVELS[state.k];
  if (task.game === 'cat') {
    clearSeats(); trayTo('none'); hideCat(); idleFriends();
    actors.gul.root.visible = true; place(actors.gul, 8.6, -7.6); actors.gul.play('idle');
    if (task.stage === 'sneak') { const a = school.spots[task.spot].approach; place(me, ...a); showCat(task.spot); return startSneak(); }
    if (L.mode === 'show') return demoCat(task);
    goal(T.goalFind);
    say(task.speaker, task.text, { mode: L.mode, gloss: L.mode === 'together' ? R.hintFor(task).slice(0, 1) : [] });
    if (task.hint) { ui.line.gloss = R.hintFor(task); paintLine(); }
    ui.busy = false;
  } else {
    if (state.k >= 3) catInBasket();
    seatFriends(task);
    place(actors.gul, 8.6, -7.65); actors.gul.play('idle');
    if (task.stage === 'carry') { fillTray(task.tray); trayTo('hands'); goal(T.goalCarry); ui.busy = false; say('gul', task.text, { mode: L.mode, gloss: L.mode === 'together' ? R.hintFor(task).slice(0, 1) : [] }); return; }
    fillTray(task.tray); trayTo('counter');
    if (L.mode === 'show') return demoCanteen(task, gen);
    goal(nearCounter() ? T.goalCounter : T.goalToCounter);
    say('gul', task.text, { mode: L.mode, gloss: L.mode === 'together' ? R.hintFor(task).slice(0, 1) : [] });
    ui.busy = false;
  }
}

async function demoCat(task) {
  ui.busy = true; ui.demo = true;
  goal(T.goalShow);
  const who = actors[task.speaker]; who.job = 'demo';
  const [x, z] = school.spots[task.spot].approach;
  const [mx, mz] = near({ root: { position: { x: x + 1.5, z: z + 0.5 } } }, 0.2);
  if (Math.hypot(me.root.position.x - x, me.root.position.z - z) > 6) place(me, mx, mz, Math.PI);
  place(who, ...near(me, 1.2));
  ui.focus = who;
  say(task.speaker, task.text, { mode: 'show', gloss: R.hintFor(task) });
  await wait(2.2);
  walkTo(me, mx, mz, { speed: 2.6 });
  await walkAsync(who, x, z, 1.9);
  who.face(school.spots[task.spot].cat[0], school.spots[task.spot].cat[2]); who.play('crouch');
  await wait(0.8);
  showCat(task.spot); stepAside(who, task.spot); sfx.meow(); burst(...school.spots[task.spot].cat, 14, ['#ffd23f', '#ffffff'], 2, 0.7);
  ui.focus = { root: { position: new THREE.Vector3(school.spots[task.spot].cat[0], 0, school.spots[task.spot].cat[2]) } }; ui.close = true;
  await wait(1.4);
  await card(T.foundTitle, task.text, `Arkadaşın söylenen yere gitti: ${C.SPOTS[task.spot].tr}.`, T.myturn);
  ui.close = false; ui.focus = who;
  who.job = 'follow'; who.play('idle');
  const [ax, az] = school.spots[task.spot].approach;
  walkTo(who, ...near({ root: { position: { x: ax, z: az } } }, 1.5), { speed: 2.8 });
  await walkAsync(me, ax, az, 2.6);
  ui.demo = false;
  dispatch('watched');
  startSneak();
}

// bulunca bakan çocuk yana çekilir: kedi arada örtülü kalmaz
function stepAside(who, spotId) {
  const s = school.spots[spotId], [ax, az] = s.approach, [cx, , cz] = s.cat;
  // yalnız sağa ya da sola: duvarın öbür yanına geçmesin; kediden uzak olan yan önce
  const first = cx >= ax ? -1 : 1;
  for (const side of [first, -first]) for (const dist of [0.95, 1.25]) {
    const x = ax + side * dist;
    if (!blocked(x, az) && Math.abs(x - cx) > 0.7) { place(who, x, az); who.face(cx, cz); who.snap(); return [x, az]; }
  }
  return [ax, az];
}

// ——— yaklaşma: Go / Stop ———
function startSneak() {
  const task = taskOf(), s = school.spots[task.spot];
  const from = stepAside(me, task.spot);
  goal(T.goalSneak);
  me.face(s.cat[0], s.cat[2]); me.play('crouch');
  actors[task.speaker].job = 'follow';
  ui.focus = { root: { position: new THREE.Vector3((s.cat[0] + s.approach[0]) / 2, 0, (s.cat[2] + s.approach[1]) / 2) } };
  ui.sneak = { p: 0, go: true, t: 2.4, bad: 0, from, to: [from[0] + (s.cat[0] - from[0]) * 0.35, from[1] + (s.cat[2] - from[1]) * 0.35], held: false };
  ui.busy = false;
  $('say').hidden = true; $('meter').hidden = false; $('meter').setAttribute('aria-label', T.meter);
  shout(true);
}
function shout(go) {
  const el = $('shout'); el.hidden = false; el.textContent = go ? 'Go!' : 'Stop!'; el.className = go ? 'go' : 'stop';
  speak(go ? 'Go!' : 'Stop!');
  actors[taskOf().speaker]?.say(0.6);
}
function updateSneak(dt) {
  const n = ui.sneak; if (!n || ui.busy || !$('card').hidden) return;
  const task = taskOf(), s = school.spots[task.spot];
  n.t -= dt;
  if (n.t <= 0) { n.go = !n.go; n.t = n.go ? 1.7 + Math.random() * 0.9 : 1.5 + Math.random() * 0.8; n.bad = 0; shout(n.go); }
  if (n.go) { cat.want = s.yaw + 2.4; cat.play('sit'); } else { cat.face(me.root.position.x, me.root.position.z); cat.play('idle'); }
  $('meter').classList.toggle('warn', !n.go);
  if (n.held) {
    me.play('sneak', 0.12);
    if (n.go) {
      n.p = Math.min(1, n.p + dt / 3.2);
      n.stepT = (n.stepT || 0) - dt; if (n.stepT <= 0) { sfx.step(); n.stepT = 0.4; }
    } else { n.bad += dt; if (n.bad > 0.9) return scared(); }
  } else me.play('crouch', 0.15);
  me.root.position.x = n.from[0] + (n.to[0] - n.from[0]) * n.p;
  me.root.position.z = n.from[1] + (n.to[1] - n.from[1]) * n.p;
  $('meter').firstElementChild.style.width = n.p * 100 + '%';
  if (n.p >= 1) caught();
}
async function catRunsAway(from) {
  const s = school.spots[from];
  showCat(from); sfx.meow();
  cat.root.scale.setScalar(1.12); cat.root.position.y = 0;
  const [x, z] = s.approach;
  cat.root.position.x = x + (s.cat[0] - x) * 0.35; cat.root.position.z = z + (s.cat[2] - z) * 0.35;
  cat.play('run', 0.08);
  walkTo(cat, x + (x > 0 ? -4.5 : 4.5), Math.abs(z - 2.4) < 4 ? 2.6 : z, { speed: 5.5 });
  burst(cat.root.position.x, 0.2, cat.root.position.z, 10, ['#f4e2c4', '#ffffff'], 1.4, 1.2);
  await wait(1.3);
  hideCat();
}
async function scared() {
  const task = taskOf(), spot = task.spot, L = R.LEVELS[K.S.k];
  ui.busy = true; ui.sneak = null; $('act').classList.remove('held'); $('meter').hidden = true; $('shout').hidden = true;
  me.play('sad');
  if (L.mode === 'show') { // örnekte ceza yok: yeniden dene
    await card(T.wrongTitle, 'Stop!', R.reason(task, 'E_STOP'));
    return startSneak();
  }
  dispatch('scare');
  sfx.bad(); await catRunsAway(spot);
  await card(T.fledTitle, 'Stop!', K.S.last.why);
  enterTask();
}
async function caught() {
  const task = taskOf(), who = actors[task.speaker];
  ui.busy = true; ui.sneak = null; $('act').classList.remove('held'); $('meter').hidden = true; $('shout').hidden = true;
  me.root.add(cat.root); cat.root.position.set(0.02, 0.62, 0.3); cat.root.scale.setScalar(0.85); cat.want = 0; cat.snap(); cat.play('idle');
  me.play('carry'); me.want = 0;
  sfx.good(); sfx.meow(); burst(me.root.position.x, 1.5, me.root.position.z, 40, ['#ffd23f', '#6ee06a', '#ff7aa2', '#5bbcd6']);
  who.play('cheer');
  dispatch('catch');
  const last = K.S.walk;
  header();
  await card(T.caughtTitle, 'You got her!', last ? T.caughtLast : T.caughtText);
  scene.add(cat.root); hideCat();
  enterTask();
}

// ——— bakma ———
const lookSpot = () => {
  let best = null, d = 1.05;
  for (const [id, s] of Object.entries(school.spots)) { const x = Math.hypot(me.root.position.x - s.approach[0], me.root.position.z - s.approach[1]); if (x < d) { d = x; best = id; } }
  return best;
};
async function look() {
  const task = taskOf(); if (!task || task.game !== 'cat' || task.stage !== 'search' || ui.busy) return;
  const spot = lookSpot();
  me.path = null;
  if (!spot) { toast(T.nothing); me.play('crouch'); ui.look = 1; return; }
  const s = school.spots[spot];
  ui.busy = true;
  me.face(school.things[s.thing].x, school.things[s.thing].z); me.play('crouch'); sfx.tap();
  await wait(0.9);
  const old = task.spot;
  dispatch('look:' + spot);
  if (spot === old) {
    showCat(spot); stepAside(me, spot); ui.close = true; ui.focus = { root: { position: new THREE.Vector3(s.cat[0], 0, s.cat[2]) } }; sfx.meow(); sfx.pop(); burst(...s.cat, 16, ['#ffd23f', '#ffffff'], 2, 0.7);
    actors[task.speaker].say(1.5);
    toast(T.foundTitle, 1.6);
    await wait(1.3);
    return startSneak();
  }
  sfx.bad(); me.play('sad');
  await catRunsAway(old);
  header();
  await card(T.fledTitle, K.S.last.task.text, K.S.last.why);
  enterTask();
}

// ——— yürüyüş: yemekhaneye ———
function startWalk() {
  ui.busy = false; catInBasket(); trayTo('none'); clearSeats();
  goal(T.goalWalk); $('chip').textContent = T.lunch; $('pips').innerHTML = '';
  sfx.bell(); toast(T.lunch, 3);
  place(actors.gul, 8.6, -7.65);
  friendIds.forEach((id, i) => { const a = actors[id]; a.job = 'go'; const seat = school.seats[i]; walkTo(a, seat.x, seat.z - 0.55, { speed: 2.4, done: () => { place(a, seat.x, seat.z); a.job = 'sitidle'; a.play('sit'); } }); });
  ui.line = null; $('say').hidden = true;
  speak('It is lunch time. Let’s go to the canteen.');
}

// ——— tezgâh ———
const nearCounter = () => me.root.position.x > 5.6 && me.root.position.x < 11.6 && me.root.position.z < -4.9;
function enterServe() {
  ui.serve = true; me.path = null; place(me, 8.6, -5.35, Math.PI); me.root.visible = false; me.play('idle');
}
function leaveServe() { ui.serve = false; me.root.visible = true; }
function putFood(id) {
  if (!dispatch('put:' + id)) return;
  sfx.pop(); fillTray(taskOf().tray);
  const m = [...trayItems.children].reverse().find((x) => x.userData.food === id);
  if (m) fly(m, tray.worldToLocal(foodStand[id].g.position.clone()));
}
const flights = [];
function fly(m, from) { const to = m.position.clone(); m.position.copy(from); flights.push({ m, from, to, t: 0 }); }
function takeFood(id) { if (dispatch('take:' + id)) { sfx.tap(); fillTray(taskOf().tray); } }

async function demoCanteen(task) {
  ui.busy = true; ui.demo = true; goal(T.goalCounterShow);
  me.root.visible = true; if (me.root.position.z > -0.5 || me.root.position.x < 1) place(me, 6.0, -5.4, Math.PI);
  walkTo(me, 5.6, -5.6, { speed: 2.4 });
  ui.serve = true;
  say('gul', task.text, { mode: 'show', gloss: R.hintFor(task) });
  await wait(3);
  const gul = actors.gul;
  const shown = {};
  for (const [id, n] of Object.entries(task.order)) for (let i = 0; i < n; i++) {
    shown[id] = (shown[id] || 0) + 1; fillTray(shown); sfx.pop(); gul.play('point'); gul.face(foodStand[id].g.position.x, 0);
    const m = [...trayItems.children].reverse().find((x) => x.userData.food === id); fly(m, tray.worldToLocal(foodStand[id].g.position.clone()));
    await wait(1.1);
  }
  ui.serve = false;
  const seat = school.seats[friendIds.indexOf(task.who)];
  ui.focus = gul;
  gul.root.add(tray); tray.position.set(0, 0.76, 0.34); tray.scale.setScalar(0.52);
  await walkAsync(gul, 5.5, -7.5, 2.6);
  await walkAsync(gul, seat.x - 1.0, seat.z + 0.5, 2.4);
  gul.face(seat.x, seat.z);
  placeOnTable(seat);
  sfx.good(); burst(seat.x, 1.3, seat.z + 0.5, 30, ['#ffd23f', '#6ee06a', '#ff7aa2']);
  actors[task.who].say(1.6); speak('Thank you!', C.FRIENDS[task.who].girl);
  await wait(1);
  await card(T.servedTitle, task.text, `${C.FRIENDS[task.who].name} şu an ${C.ACTS[task.seats[task.who]]}: sipariş onundu.`, T.myturn);
  trayTo('counter'); ui.demo = false;
  place(me, 8.6, -5.35, Math.PI); // örnekten sonra çocuk tezgâhın başında başlar
  dispatch('watched');
  enterTask();
}
function placeOnTable(seat) { scene.add(tray); tray.visible = true; tray.position.set(seat.x, 0.75, seat.z + 0.66); tray.scale.setScalar(0.74); tray.rotation.set(0, 0, 0); }
const friendSpot = (id) => { const s = school.seats[friendIds.indexOf(id)]; return [s.x - 0.98, s.z + 0.45]; };
const nearFriend = () => {
  let best = null, d = 1.25;
  for (const id of friendIds) { const s = school.seats[friendIds.indexOf(id)]; for (const [x, z] of [friendSpot(id), [s.x, s.z + 1.35], [s.x + 0.98, s.z + 0.45]]) { const k = Math.hypot(me.root.position.x - x, me.root.position.z - z); if (k < d) { d = k; best = id; } } }
  return best;
};
async function give(id) {
  const task = taskOf(); if (!task || task.stage !== 'carry' || ui.busy) return;
  ui.busy = true; me.path = null;
  const seat = school.seats[friendIds.indexOf(id)];
  me.face(seat.x, seat.z); placeOnTable(seat); me.play('idle'); sfx.tap();
  await wait(0.7);
  const carried = { ...task.tray };
  dispatch('give:' + id);
  const friend = actors[id], girl = C.FRIENDS[id].girl;
  header();
  if (K.S.last?.ok !== false) {
    sfx.good(); burst(seat.x, 1.4, seat.z + 0.5, 40, ['#ffd23f', '#6ee06a', '#ff7aa2', '#5bbcd6']);
    friend.play('cheer'); friend.say(1.4); speak('Thank you! That’s right.', girl); me.play('cheer');
    await wait(1.2);
    const done = K.api.status() === 'won';
    await card(T.servedTitle, 'Thank you! That’s right.', done ? '' : T.servedText);
  } else {
    const code = K.S.last.code, t = K.S.last.task;
    const line = code === 'E_PERSON' ? `That isn’t my order. I’m ${t.seats[id]}!`
      : code === 'E_USUAL' ? `I don’t want ${C.FOODS[t.usual].one} today, thank you.`
        : code === 'E_NUMBER' ? 'Oh, that’s not the right number.' : 'Sorry, I didn’t order that.';
    void carried;
    sfx.bad(); friend.say(2); speak(line, girl); friend.play('sad'); me.play('sad');
    ui.focus = friend;
    await wait(0.9);
    await card(T.wrongTitle, `${C.FRIENDS[id].name}: ${line}`, K.S.last.why);
  }
  me.play('idle'); trayTo('none');
  enterTask();
}
async function drop() {
  const task = taskOf(), ids = Object.keys(task.tray); if (!ids.length) return;
  const id = ids[Math.floor(Math.random() * ids.length)];
  dispatch('back'); dispatch('take:' + id); fillTray(taskOf().tray);
  sfx.crash(); toast(T.dropped, 3.4);
  const m = foodMesh(id); m.position.set(me.root.position.x + 0.35, 0.02, me.root.position.z + 0.3); m.rotation.z = 1.3; scene.add(m);
  burst(m.position.x, 0.2, m.position.z, 18, ['#ff9a2e', '#ffffff', '#d9342b'], 1.6, 0.8);
  setTimeout(() => scene.remove(m), 5000);
}

async function finish() {
  ui.busy = true; if (ui.endShown) return; ui.endShown = true;
  goal(T.goalEnd); header(); catInBasket(); me.root.visible = true; me.play('cheer'); $('say').hidden = true;
  sfx.good(); burst(me.root.position.x, 2, me.root.position.z, 100, ['#ffd23f', '#6ee06a', '#ff7aa2', '#5bbcd6'], 4);
  await wait(1.5);
  await card(T.endTitle, '', T.endText, T.again2);
  localStorage.removeItem(SAVE); K.api.reset(Date.now() % 100000); sentEvents = new Set(); ui.gen++; ui.endShown = false;
  place(me, -3, 2.6, 0); enterTask();
}

// ——— dokunma ———
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const toScreen = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
function cast(e) { ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera); }
let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!ui.started || ui.busy || !$('card').hidden) return;
  cast(e);
  const task = taskOf();
  if (ui.serve && task?.stage === 'counter') {
    const hit = ray.intersectObjects(FOOD_IDS.map((id) => foodStand[id].hit))[0];
    if (hit) { const id = hit.object.userData.food; const ghost = foodMesh(id); ghost.scale.setScalar(1.35); ghost.position.copy(foodStand[id].g.position); ghost.visible = false; scene.add(ghost); drag = { id, ghost, x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); return; }
    const onTray = ray.intersectObjects(trayItems.children)[0];
    if (onTray) return takeFood(onTray.object.userData.food);
  }
  drag = { tap: true, x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag?.ghost) return;
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 18) drag.moved = true;
  if (drag.moved) { cast(e); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.3), p)) { drag.ghost.position.copy(p); drag.ghost.visible = true; } }
});
canvas.addEventListener('pointerup', (e) => {
  const d = drag; drag = null;
  if (!d || ui.busy) return;
  if (d.ghost) {
    scene.remove(d.ghost);
    if (!d.moved) return putFood(d.id);
    const [tx, ty] = toScreen(TRAY_HOME);
    if (Math.abs(e.clientX - tx) < innerWidth * 0.22 && Math.abs(e.clientY - ty) < innerHeight * 0.16) putFood(d.id);
    return;
  }
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 22) return;
  cast(e);
  const task = taskOf();
  if (ui.serve) return;
  if (ui.sneak) return;
  // arkadaşa (ya da masasına) dokunma
  if (task?.game === 'canteen' && task.stage === 'carry') {
    for (const id of friendIds) {
      const s = school.seats[friendIds.indexOf(id)];
      const box = new THREE.Box3(new THREE.Vector3(s.x - 0.65, 0, s.z - 0.35), new THREE.Vector3(s.x + 0.65, 1.7, s.z + 0.95));
      if (ray.ray.intersectsBox(box)) { sfx.tap(); return walkTo(me, ...friendSpot(id), { speed: 2.2, done: () => { const f = actors[id]; me.face(f.root.position.x, f.root.position.z); } }); }
    }
  }
  // eşyaya dokunma: ön yüzüne yürü
  const objs = Object.values(school.things).map((t) => t.group);
  const hit = ray.intersectObjects(objs, true)[0];
  const p = new THREE.Vector3(); const onFloor = ray.ray.intersectPlane(floor, p);
  if (hit && (!onFloor || hit.distance < ray.ray.origin.distanceTo(p) - 0.1)) {
    const entry = Object.entries(school.things).find(([, t]) => { let o = hit.object; while (o) { if (o === t.group) return true; o = o.parent; } return false; });
    const [tid, t] = entry;
    const front = Object.values(school.spots).filter((s) => s.thing === tid && s.approach[1] > t.z)[0];
    sfx.tap(); return walkTo(me, front ? front.approach[0] : t.x, front ? front.approach[1] : t.z + 1.0);
  }
  if (onFloor) { sfx.tap(); walkTo(me, p.x, Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, p.z))); mark.position.set(p.x, 0.05, p.z); mark.scale.setScalar(1); }
});
canvas.addEventListener('pointercancel', () => { if (drag?.ghost) scene.remove(drag.ghost); drag = null; });
const mark = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
mark.rotation.x = -Math.PI / 2; mark.scale.setScalar(0); scene.add(mark);

// oyun kolu
const stick = { x: 0, y: 0, id: null };
const stickEl = $('stick');
const stickMove = (e) => {
  const r = stickEl.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  stick.x = x; stick.y = y; stickEl.firstElementChild.style.transform = `translate(${x * 40}px,${y * 40}px)`;
};
stickEl.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); me.path = null; stickMove(e); });
stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) stickMove(e); });
const stickEnd = () => { stick.id = null; stick.x = stick.y = 0; stickEl.firstElementChild.style.transform = ''; };
stickEl.addEventListener('pointerup', stickEnd); stickEl.addEventListener('pointercancel', stickEnd);
const keys = new Set();
addEventListener('keydown', (e) => keys.add(e.key)); addEventListener('keyup', (e) => keys.delete(e.key));

// eylem düğmesi
const act = $('act'), act2 = $('act2');
let actKind = '';
act.addEventListener('pointerdown', (e) => { if (actKind === 'sneak' && ui.sneak) { ui.sneak.held = true; act.classList.add('held'); act.setPointerCapture(e.pointerId); } });
const release = () => { if (ui.sneak) ui.sneak.held = false; act.classList.remove('held'); };
act.addEventListener('pointerup', release); act.addEventListener('pointercancel', release); act.addEventListener('lostpointercapture', release);
// dokunuşta pointerup, klavyede click: sürüklemeden hemen sonraki dokunuş da sayılır
act.addEventListener('pointerup', () => { if (actKind !== 'sneak') press(); });
act.addEventListener('click', (e) => { if (e.detail === 0) press(); });
function press() {
  if (ui.busy) return;
  if (actKind === 'look') look();
  else if (actKind === 'give') { const id = nearFriend(); if (id) give(id); }
  else if (actKind === 'lift') { if (dispatch('lift')) { leaveServe(); trayTo('hands'); goal(T.goalCarry); sfx.pop(); $('hint').hidden = taskOf().hint; } }
}
act2.addEventListener('click', () => { if (!ui.busy && dispatch('back')) { goal(T.goalCounter); } });
function buttons() {
  const task = taskOf();
  let kind = '', second = false;
  if (ui.started && !ui.busy && $('card').hidden && !K.S.walk && task) {
    if (ui.sneak) kind = 'sneak';
    else if (task.game === 'cat' && task.stage === 'search') kind = 'look';
    else if (task.game === 'canteen') {
      if (task.stage === 'counter' && ui.serve && Object.keys(task.tray).length) kind = 'lift';
      if (task.stage === 'carry') { if (nearFriend()) kind = 'give'; second = !ui.serve; }
    }
  }
  if (kind !== actKind) { actKind = kind; act.hidden = !kind; if (kind) act.textContent = T[kind]; act.dataset.gaAction = kind === 'look' ? 'look' : kind === 'sneak' ? 'catch' : kind; }
  if (act2.hidden === second) { act2.hidden = !second; act2.textContent = T.back; }
  stickEl.hidden = !ui.started || ui.serve || !!ui.sneak || ui.demo;
}

// ——— döngü ———
const clock = new THREE.Clock();
const camFocus = new THREE.Vector3(-3, 0.7, 1.5), camPos = new THREE.Vector3(-3, 7, 9), camLook = new THREE.Vector3();
const frames = [];
let wobble = 0, last = [0, 0], warned = false, hold = false;
function tick() {
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05);
  if (ui.started && !hold) { frames.push(raw * 1000); if (frames.length > 900) frames.shift(); }
  for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) timers.splice(i, 1)[0].res(); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').hidden = true; }

  // oyuncu: oyun kolu
  let jx = stick.x + (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), jy = stick.y + (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
  const m = Math.hypot(jx, jy);
  const carrying = taskOf()?.stage === 'carry' && !K.S.walk;
  let moving = false;
  if (ui.started && !ui.busy && !ui.serve && !ui.sneak && m > 0.15 && $('card').hidden) {
    me.path = null;
    const speed = 3.3 * Math.min(1, m), ux = jx / m, uz = jy / m, p = me.root.position;
    if (!blocked(p.x + ux * speed * dt, p.z)) p.x += ux * speed * dt;
    if (!blocked(p.x, p.z + uz * speed * dt)) p.z += uz * speed * dt;
    me.want = Math.atan2(ux, uz); moving = true;
    if (carrying) { const turn = Math.hypot(ux - last[0], uz - last[1]); if (m > 0.86) wobble += dt; if (turn > 0.9 && m > 0.5) wobble += 0.35; }
    last = [ux, uz];
  }
  if (stepActor(me, dt)) moving = true;
  if (!ui.busy && !ui.sneak && me.root.visible) {
    if (ui.look > 0) ui.look -= dt;
    else if (moving) me.play(carrying ? 'carrywalk' : m > 0.86 ? 'run' : 'walk', 0.15, carrying ? 1 : 1.1);
    else me.play(carrying ? 'carry' : 'idle', 0.2);
  } else if (me.path) me.play('walk');
  if (moving && (me.stepT = (me.stepT || 0) - dt) <= 0) { sfx.step(); me.stepT = 0.36; }
  // tepsi sallanması
  wobble = Math.max(0, wobble - dt * 0.55);
  if (carrying) {
    tray.rotation.z = Math.sin(clock.elapsedTime * 16) * Math.min(1, wobble) * 0.16;
    if (wobble > 0.55 && !warned) { toast(T.slow, 1.4); warned = true; }
    if (wobble < 0.2) warned = false;
    if (wobble > 1.35 && !ui.busy) { wobble = 0; drop(); }
  }

  // arkadaşlar
  for (const id of [...friendIds, 'gul']) {
    const a = actors[id];
    const walked = stepActor(a, dt);
    if (a.job === 'follow' && !ui.sneak) {
      const d = Math.hypot(a.root.position.x - me.root.position.x, a.root.position.z - me.root.position.z);
      a.repath = (a.repath || 0) - dt;
      if (d > 2.1 && a.repath <= 0 && !ui.demo) { const [x, z] = near(me, 1.35); walkTo(a, x, z, { speed: d > 5 ? 4.5 : 2.9 }); a.repath = 0.6; }
      if (!walked) { a.face(me.root.position.x, me.root.position.z); a.play(a.talk > 0 ? 'talk' : 'idle'); } else a.play(a.speed > 3.5 ? 'run' : 'walk');
    } else if (a.job === 'stroll') {
      if (!a.path) { a.turn = -(a.turn || -1); walkTo(a, a.turn * 2.4, 3.5, { speed: 1.1 }); }
      a.play('walk', 0.2, 0.7);
    } else if (walked) a.play(id === 'gul' && tray.parent === a.root ? 'carrywalk' : 'walk');
    else if (a.job === 'go' || (id === 'gul' && ui.demo && tray.parent === a.root)) a.play(tray.parent === a.root ? 'carry' : 'idle');
    if (a.prop && a.act === 'drinking' && a.cup) { const h = a.bone('handR'); const w = new THREE.Vector3(0, 0.05, 0); h.localToWorld(w); a.root.worldToLocal(w); a.cup.position.set(w.x, w.y + 0.04, w.z + 0.04); }
  }
  if (!ui.demo && taskOf()?.game === 'canteen' && !K.S.walk && !actors.gul.path && actors.gul.name !== 'point' && $('card').hidden) actors.gul.play(actors.gul.talk > 0 ? 'talk' : 'idle');
  stepActor(cat, dt);
  updateSneak(dt);
  { // yakın çekimde kediyle kamera arasına arkadaş girmesin
    const spot = (ui.sneak || ui.close) && school.spots[taskOf()?.spot || ui.spot];
    for (const id of friendIds) { const r = actors[id].root; r.visible = !(ui.serve && !ui.demo) && !(spot && Math.hypot(r.position.x - spot.cat[0], r.position.z - spot.cat[2]) < 2.2); }
    if (actors.gul.tag) actors.gul.tag.visible = !ui.serve;
    $('say').style.visibility = ui.close ? 'hidden' : '';
  }

  // yemekhaneye varış
  if (ui.started && K.S.walk && !ui.busy && nearCounter()) { dispatch('arrive'); enterTask(); }
  const task = taskOf();
  if (ui.started && !ui.busy && !K.S.walk && task?.game === 'canteen' && task.stage === 'counter') {
    if (!ui.serve && nearCounter()) { enterServe(); goal(T.goalCounter); }
  } else if (ui.serve && !ui.demo) leaveServe();
  if (ui.serve && !ui.demo) me.root.visible = false; else if (!me.root.visible) me.root.visible = true;

  arrow.visible = !!K.S.walk && ui.started;
  if (arrow.visible) { const inside = me.root.position.z < -0.3 && me.root.position.x > 0; arrow.position.set(inside ? 8.6 : 3, inside ? 2.2 : 2.9 , inside ? -5.4 : 0.4); arrow.position.y += Math.sin(clock.elapsedTime * 4) * 0.15; arrow.rotation.y += dt * 2; }

  for (const a of Object.values(actors)) a.update(dt);
  cat.update(dt);
  for (const id of FOOD_IDS) foodStand[id].mesh.position.y = 0;
  for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; f.t = Math.min(1, f.t + dt * 2.6); f.m.position.lerpVectors(f.from, f.to, f.t); f.m.position.y += Math.sin(f.t * Math.PI) * 0.35; if (f.t >= 1) flights.splice(i, 1); }
  updateBits(dt);
  if (mark.scale.x > 0) mark.scale.setScalar(Math.max(0, mark.scale.x - dt * 1.4));

  // kamera: yumuşak izleme
  const f = ui.focus?.root.position || me.root.position;
  let want, lookAt;
  if (ui.serve) { lookAt = new THREE.Vector3(COUNTER.x, innerHeight < 700 ? 1.75 : 1.38, -6.45); want = new THREE.Vector3(COUNTER.x, 4.15, -2.35); }
  else if (ui.sneak || ui.close) { // arkasında: yukarıdan, altında: alçaktan bakılır; kedi görünür
    const id = taskOf()?.spot || ui.spot || '', [cy, cz] = /behind/.test(id) ? [5.5, 2.7] : /under/.test(id) ? [2.7, 4.5] : [3.9, 4.1];
    lookAt = new THREE.Vector3(f.x, 0.4, f.z); want = new THREE.Vector3(f.x, cy, f.z + cz); }
  else { lookAt = new THREE.Vector3(Math.max(-8.4, Math.min(8.4, f.x)), 0.65, Math.max(-5.6, Math.min(1.7, f.z - 0.5))); want = lookAt.clone().add(new THREE.Vector3(0, 6.6, 7.4)); }
  const k = reduced ? 1 : 1 - Math.exp(-(ui.serve || ui.sneak ? 5 : 3.5) * dt);
  camPos.lerp(want, k); camLook.lerp(lookAt, k);
  camera.position.copy(camPos); camera.lookAt(camLook);
  camFocus.lerp(new THREE.Vector3(f.x, 0, f.z - 1), 0.1);
  sun.position.set(camFocus.x - 4.5, 10, camFocus.z + 5.5); sun.target.position.copy(camFocus);
  school.update(dt, me.root.position, camera);
  buttons();
  renderer.render(scene, camera);
}

// ——— görünürlük ölçümü (testler): nesne ekranda kaç pikselle, ne kadarı açık ———
function objectOf(id) {
  if (school.things[id]) return school.things[id].group;
  if (actors[id]) return actors[id].body;
  if (id === 'cat') return cat.root;
  if (id === 'tray') return tray;
  if (id === 'basket') return basket;
  if (foodStand[id]) return foodStand[id].g.userData.mesh;
  return null;
}
function visible(id) {
  const target = objectOf(id); if (!target) return null;
  const W = 350, H = Math.round(350 / camera.aspect);
  const rt = new THREE.WebGLRenderTarget(W, H), buf = new Uint8Array(W * H * 4);
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }), black = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
  const mine = new Set(); target.traverse((o) => mine.add(o));
  const saved = [], hidden = [];
  scene.traverse((o) => {
    if (o.isSprite || (o.isMesh && o.material?.visible === false)) { if (o.visible) { hidden.push(o); o.visible = false; } }
    else if (o.isMesh) { saved.push([o, o.material]); o.material = mine.has(o) ? white : black; }
  });
  const bg = scene.background; scene.background = new THREE.Color(0x000000);
  const count = () => { renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); let n = 0; for (let i = 0; i < buf.length; i += 4) if (buf[i] > 128) n++; return n; };
  const seen = count();
  for (const [o] of saved) if (!mine.has(o) && o.visible) { hidden.push(o); o.visible = false; }
  const all = count();
  renderer.setRenderTarget(null); scene.background = bg;
  for (const o of hidden) o.visible = true;
  for (const [o, mat] of saved) o.material = mat;
  rt.dispose();
  return { pixels: Math.round(seen * (innerWidth / W) ** 2), open: all ? seen / all : 0 };
}

// ——— başlangıç ———
let hostInit = null;
bridge.on('init', (p) => { hostInit = p; if (p.muted !== undefined && p.muted) { setMuted(true); paintMute(); } ui.nick = (p.profile?.nickname || '').slice(0, 24); });
bridge.on('set_muted', (p) => { setMuted(p.muted); paintMute(); });
bridge.on('pause', () => { release(); stickEnd(); if (ui.started) save(); });
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.levelId) });

function begin() {
  if (ui.started) return;
  let snap = hostInit?.savedSnapshot;
  if (!snap) { try { snap = JSON.parse(localStorage.getItem(SAVE)); } catch { snap = null; } }
  K.api.reset(Number(params.get('seed')) || (Date.now() % 100000) + 1);
  if (snap && typeof snap.k === 'number' && snap.used) { K.api.restore(snap); K.S.events = []; }
  ui.started = true;
  $('loading').hidden = true;
  place(me, -3.2, 2.8, 0);
  if (K.S.k >= 3 && !K.S.walk) place(me, 7.0, -3.2, Math.PI);
  if (K.api.status() !== 'won') bridge.emit('level_started', { levelId: R.LEVELS[K.S.k].levelId, phase: K.api.phase() });
  const fresh = K.S.k === 0 && K.S.serial === 1;
  enterTask();
  if (fresh) toast(withName(T.hello), 3.2);
}
$('load-start').addEventListener('click', () => { sfx.tap(); begin(); });

// yükleme görüntüsünün arkasında sahneyi bir kez ısıt
K.api.reset(1);
idleFriends(); place(me, -3.2, 2.8, 0); place(actors.demir, -7.2, -7.9, 0.3); actors.demir.play('talk'); place(actors.gul, 8.6, -7.65); hideCat();
renderer.setAnimationLoop(tick);
$('load-bar').value = 100;
$('loading').classList.add('ready'); $('load-start').textContent = T.start; $('load-start').hidden = false;
document.documentElement.dataset.ready = '1';

window.__MDA__ = {
  state: () => K.api.state(), ui: () => ({ busy: ui.busy, serve: ui.serve, sneak: ui.sneak && { p: ui.sneak.p, go: ui.sneak.go }, demo: ui.demo, card: !$('card').hidden, walking: !!me.path }),
  walk: (x, z) => walkTo(me, x, z), pos: () => pos(me), spots: () => school.spots, seats: () => school.seats,
  screen: (x, y, z) => toScreen(new THREE.Vector3(x, y, z)),
  foodScreen: (id) => toScreen(foodStand[id].g.position.clone().add(new THREE.Vector3(0, 0.15, 0))),
  traySlot: () => toScreen(TRAY_HOME),
  visible, frames: () => frames.slice(), info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  resetFrames: () => { frames.length = 0; }, hold: (v) => { hold = v; },
};
