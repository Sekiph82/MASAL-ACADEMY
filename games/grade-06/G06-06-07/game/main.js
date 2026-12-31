// İyilik Şehri — 3B görünüm: yürüme, kamera, toplama, komşular, ihtiyaçlar, oda, İmece evi. Kurallar rules.js'te, metinler content.js'te.
// Oynayış düzeni mintdotgg/mint-playground “boulder-cove” (MIT, 6d6f979d) örneğinden uyarlandı; lisans: THIRD_PARTY/.
import * as THREE from './assets/three/three.module.js';
import * as ERA from './era-graphics.js';
import { makeKid } from './kid.js';
import * as W from './world.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, C = window.IS_CONTENT;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let childName = '', lastAction = '';

// ------------------------------------------------------------ ses
let muted = params.has('mute'), audio = null;
fetch('assets/audio/audio-manifest.json').then((r) => r.json()).then((manifest) => { audio = window.MasalAudio.create({ base: 'assets/audio/', manifest, muted, captionEl: $('sound-caption') }); }).catch(() => {});
const play = (n) => audio?.play(n);
const syncMute = () => { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); };
$('mute').addEventListener('click', () => { muted = !muted; syncMute(); });
syncMute();

// ------------------------------------------------------------ sahne
const canvas = $('view');
// Yazılımla çizen (GPU'suz) ortamda gölge ve keskinlik kapatılır; oyun yine oynanır.
const soft = (() => { const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return true; const d = gl.getExtension('WEBGL_debug_renderer_info'), name = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ''; gl.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|llvmpipe|software/i.test(name); })();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !soft, powerPreference: 'high-performance' });
const quality = { quality: 'HIGH', reducedMotion: reduced };
ERA.configureRenderer(THREE, renderer, quality);
renderer.setPixelRatio(soft ? 0.5 : Math.min(devicePixelRatio, 1.5));
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = !soft; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaee3f5);
scene.fog = new THREE.Fog(0xaee3f5, 60, 190);
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 420);
const hemi = new THREE.HemisphereLight(0xfff4d9, 0x55724a, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0cc, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const island = W.buildIsland(scene);
const ROOM_X = 300;
const room = W.buildRoom(scene, ROOM_X);

// ------------------------------------------------------------ kişiler
const skin = 0xf0bf94;
const LOOKS = {
  player: { skin, hairColor: 0x3b2416, hair: 'short', shirt: 0xf2a23c, shorts: 0x2f6f8f, socks: 0xffffff, shoes: 0xd9534a, scale: 1.12 },
  nermin: { skin: 0xecb88e, hairColor: 0x4a2c1d, hair: 'hijab', scarf: 0x3f8f86, girl: true, shirt: 0xc8566a, shorts: 0x7a4a6a, skirt: 0x7a4a6a, sleeve: 0xc8566a, socks: 0x5a4a5a, shoes: 0x6b4a3a, scale: 1.48 },
  dede: { skin: 0xe6b288, hairColor: 0xd9d6cf, hair: 'crop', moustache: 0xe8e4da, glasses: true, shirt: 0x6f8f62, shorts: 0x5a5560, legs: 0x5a5560, socks: 0x5a5560, sleeve: 0x6f8f62, shoes: 0x4a3326, scale: 1.5 },
  deniz: { skin: 0xf3c7a0, hairColor: 0x5a3418, hair: 'curly', shirt: 0x5a8fd6, shorts: 0x394a66, socks: 0xffffff, shoes: 0x2f9f8f, scale: 1.08 },
  sevim: { skin: 0xebb99a, hairColor: 0xe4e1dc, hair: 'bun', girl: true, glasses: true, shirt: 0x8a6bb0, shorts: 0x4f4a6a, skirt: 0x4f4a6a, sleeve: 0x8a6bb0, socks: 0x4f4a6a, shoes: 0x4a3326, scale: 1.4 },
};
const NAME = { nermin: 'Nermin Abla', dede: 'Rafet Dede', deniz: 'Deniz', sevim: 'Sevim Teyze' };
const HOME = { nermin: [3.4, -11.2, -0.3], dede: [-9.6, 4.2, 0.6], deniz: [-12.2, 11.4, 1.9], sevim: [7.6, 10.6, -2.6] };
// Karakterler gölge haritasına girmez (üçgen bütçesi); ayaklarının altında yumuşak bir leke durur.
const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1d2a10, transparent: true, opacity: 0.28, depthWrite: false }));
const person = (key, parent) => { const kid = makeKid(LOOKS[key]); kid.root.traverse((o) => { o.castShadow = false; }); const b = blob.clone(); b.position.y = 0.04; kid.root.add(b); parent.add(kid.root); return { key, kid, root: kid.root, face: 0 }; };
const player = person('player', scene);
player.root.position.set(-4.4, 0, 5.4); player.root.rotation.y = Math.PI * 0.85;
const folk = Object.fromEntries(Object.keys(HOME).map((k) => { const p = person(k, scene); p.root.position.set(HOME[k][0], 0, HOME[k][1]); p.root.rotation.y = HOME[k][2]; return [k, p]; }));

// ------------------------------------------------------------ görsel parçalar
const texLoader = new THREE.TextureLoader(), texCache = new Map();
const ICON = {
  'i-kucak': '<path fill="#e9a06a" stroke="#6b3d0c" stroke-width="3" d="M6 34c6 2 10 10 18 12h14c6 0 6-7 0-7H28c8-2 24-6 28-2 4 6-12 20-22 21H20L6 52z"/><circle cx="32" cy="20" r="11" fill="#d8dde2" stroke="#6b3d0c" stroke-width="3"/>',
  'i-cagir': '<path fill="#f3c04b" stroke="#6b3d0c" stroke-width="3" d="M10 24h12l22-14v44L22 40H10z"/><path fill="none" stroke="#6b3d0c" stroke-width="4" d="M50 22q8 10 0 20"/>',
  'i-bekle': '<path fill="none" stroke="#2f635e" stroke-width="6" d="M16 8v28h30v10H16M16 36v22M46 46v12"/>',
  'i-zil': '<rect x="14" y="8" width="36" height="48" rx="8" fill="#e8d3a8"/><circle cx="32" cy="34" r="11" fill="#f3c04b"/>',
};
const iconURL = (a) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${ICON[a]}</svg>`)}`;
const artURL = (a) => (ICON[a] ? iconURL(a) : `assets/${a}.webp`);
function texture(art) {
  if (!texCache.has(art)) { const tx = texLoader.load(artURL(art)); tx.colorSpace = THREE.SRGBColorSpace; texCache.set(art, tx); }
  return texCache.get(art);
}
/** Elle boyanmış nesne resmi, dünyada dik duran kart olarak. h: yükseklik. */
function sprite(art, h) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture(art), transparent: true, alphaTest: 0.05 }));
  s.center.set(0.5, 0); s.scale.set(h, h, 1);
  const fix = () => { const i = s.material.map.image; if (i?.width) s.scale.set((h * i.width) / i.height, h, 1); else setTimeout(fix, 120); };
  fix();
  return s;
}
const GOOD_ICON = {
  apple: '<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="8" fill="#e2453c"/><path d="M12 7V3" stroke="#6b4526" stroke-width="2"/><ellipse cx="16" cy="5" rx="3.5" ry="1.8" fill="#5aa84a"/></svg>',
  fig: '<svg viewBox="0 0 24 24"><path d="M12 3c1 3 8 7 8 12s-4 7-8 7-8-2-8-7 7-9 8-12z" fill="#7a4a9a"/><path d="M12 2v4" stroke="#6f8b3a" stroke-width="2.4"/></svg>',
  shell: '<svg viewBox="0 0 24 24"><path d="M12 21 3 10c2-9 16-9 18 0z" fill="#f7c6ae" stroke="#c07a60" stroke-width="1.5"/><path d="M12 21 8 6M12 21V4M12 21l4-15" stroke="#c07a60" stroke-width="1.2"/></svg>',
};
const gicon = (g) => `<i class="gi" aria-hidden="true">${GOOD_ICON[g]}</i>`;
const gname = (g) => t(`good.${g}`);

// ------------------------------------------------------------ ihtiyaç yerleri
const CENTERS = [[-4, 2], [-14.5, 7], [2, -9.5], [20, 3.5]];
/** content.js'teki düz sahne ölçüsünü (x%, y%) adadaki yere çevirir. */
const spot = (k, x, y) => ({ x: CENTERS[k][0] + (x - 50) * 0.15, z: CENTERS[k][1] + (y - 68) * 0.2 });
const PERSONS = new Set(Object.keys(HOME));
const needGroups = new Map();
function actorModel(a, art) {
  if (a.id === 'kedi') return W.cat(art === 'kedi-islak' ? 0x9a8a80 : 0xf0a654, 0.85);
  if (a.id === 'fidan') return W.sapling(art === 'fidan-kuru' ? 'kuru' : art === 'fidan-yatik' ? 'yatik' : 'iyi');
  return null;
}
/** İşin adadaki görüntüsü: bitmiş işler değişmiş hâliyle kalır. */
function needScene(k, vi, state, S) {
  const task = C.TASKS[k], v = task.variants[vi], g = new THREE.Group();
  const happy = state === 'ok', live = S && state !== 'kept';
  const poses = happy || state === 'kept' ? v.good.poses : {};
  for (const a of task.actors) {
    const art = poses[a.id] ?? v.actorArt?.[a.id] ?? a.art, m = actorModel(a, art);
    if (!m) continue;
    const p = spot(k, a.x, a.y); m.position.set(p.x, 0, p.z); g.add(m);
  }
  const put = (art, x, y, h) => { const p = spot(k, x, y), s = sprite(art, h); s.position.set(p.x, 0.02, p.z); g.add(s); return s; };
  if (state !== 'kept') for (const p of v.props || []) if (!(happy && task.id === 'merdiven')) put(p.art, p.x, p.y, 0.55);
  if (happy || state === 'kept') for (const p of v.good.shows) {
    if (p.art === 'anne-kedi') { const q = spot(k, p.x, p.y), m = W.cat(0xd98a3c, 1.2); m.position.set(q.x, 0, q.z); g.add(m); } else put(p.art, p.x, p.y, Math.max(0.55, p.h * 0.055));
  }
  if (live && !happy) for (const [id, pl] of Object.entries(S.placed)) {
    const it = v.items.find((i) => i.id === id), sp = v.spots.find((s) => s.id === pl.s), p = spot(k, sp.x, sp.y + 8), s = sprite(it.art, 1); s.position.set(p.x, 0.02, p.z); g.add(s);
  }
  if (live && S.stage === 'explore' && S.notes.length >= R.MIN_NOTES) S.order.filter((id) => !S.placed[id] && S.hold !== id).forEach((id) => {
    const i = v.items.findIndex((x) => x.id === id), p = itemPos(k, i, v.items.length), it = v.items[i];
    W.box(0.8, 0.34, 0.6, W.mat(0xc08a5a), p.x, 0.17, p.z, g);
    const s = sprite(it.art, 0.8); s.position.set(p.x, 0.36, p.z); g.add(s);
  });
  if (live && S.stage === 'explore' && S.hold) for (const s of v.spots) { const p = spot(k, s.x, s.y + 8), ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 32), W.mat(0xffe28a, { emissive: 0xffa51e, emissiveIntensity: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, 0.08, p.z); ring.userData.pulse = 1; g.add(ring); }
  return g;
}
const itemPos = (k, i, n) => ({ x: CENTERS[k][0] + (i - (n - 1) / 2) * 1.7, z: CENTERS[k][1] + 3.7 });
/** Sahneyi kurallardaki duruma göre yeniden kurar; komşuları işin başına ya da evine gönderir. */
let sceneKey = '';
function syncScene(S) {
  const key = [S.stage, S.k, S.vi, S.hold, S.notes.length >= R.MIN_NOTES, JSON.stringify(S.placed), S.done.length].join('|');
  if (key === sceneKey) return; sceneKey = key;
  for (const g of needGroups.values()) scene.remove(g);
  needGroups.clear();
  for (const d of S.done) if (!(d.k === S.k && S.stage === 'card')) { const g = needScene(d.k, d.vi, 'kept'); needGroups.set(d.k, g); scene.add(g); }
  const active = ['explore', 'result', 'card'].includes(S.stage);
  if (active) { const state = S.stage === 'card' || (S.stage === 'result' && S.result.ok) ? 'ok' : S.stage === 'result' ? 'bad' : 'open'; const g = needScene(S.k, S.vi, state, S); needGroups.set(S.k, g); scene.add(g); }
  const task = C.TASKS[S.k], v = R.variant(S);
  for (const [id, p] of Object.entries(folk)) {
    const a = active && task.actors.find((x) => x.id === id);
    if (a) {
      const q = spot(S.k, a.x, a.y), ok = S.stage === 'card' || (S.stage === 'result' && S.result.ok);
      p.root.position.set(q.x, 0, q.z); p.root.rotation.y = a.x > 55 ? -0.5 : 0.5;
      const art = (ok ? v.good.poses[id] : null) ?? v.actorArt?.[id] ?? a.art;
      p.kid.play(/uzgun|utanmis|kirgin/.test(art) ? (id === 'deniz' && !ok ? 'sit' : 'sad') : ok && /mutlu|top/.test(art) ? 'cheer' : S.stage === 'result' ? 'sad' : 'idle');
    } else {
      p.root.position.set(HOME[id][0], 0, HOME[id][1]); p.root.rotation.y = HOME[id][2]; p.kid.play('idle');
    }
  }
}

// ------------------------------------------------------------ toplanacaklar ve İmece evi
const drops = [];
const SHELLS = [[-9, 27.6], [-2, 28], [5, 27.4], [-18, 21], [-26, -6], [3, -27.6], [20, 19]];
const shells = SHELLS.map(([x, z]) => { const m = W.goods('shell'); m.scale.setScalar(1.4); m.position.set(x, 0.14, z); scene.add(m); return { m, x, z, back: 0 }; });
const stock = island.fruitTrees.map(() => ({ n: 3, back: 0, shake: 0 }));
function shake(i, now) {
  const tree = island.fruitTrees[i], st = stock[i];
  if (st.n <= 0 || now < st.shake + 1.2) return;
  st.shake = now; st.n -= 1; if (!st.n) st.back = now + 30;
  tree.fruit[st.n].visible = false;
  const base = Math.atan2(player.root.position.x - tree.x, player.root.position.z - tree.z) + (Math.random() - 0.5) * 1.6;
  const a = [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4].map((d) => base + d).find((q) => !blocked(tree.x + Math.sin(q) * 1.5, tree.z + Math.cos(q) * 1.5)) ?? base;
  const m = W.goods(tree.kind); m.position.set(tree.x, 2, tree.z); scene.add(m);
  drops.push({ m, kind: tree.kind, x0: tree.x, z0: tree.z, x: tree.x + Math.sin(a) * 1.5, z: tree.z + Math.cos(a) * 1.5, at: now });
  play('drop');
}
const PLOT = { x: 1.2, z: 14.5 };
const plot = new THREE.Group(); scene.add(plot);
const stones = Array.from({ length: R.GOAL }, (_, i) => { const s = i % 2 ? W.box(1.3, 0.22, 0.3, W.mat(0xc58f5c), PLOT.x - 1.4 + (i % 3) * 0.12, 0.16 + Math.floor(i / 2) * 0.23, PLOT.z - 0.6, plot) : W.box(0.65, 0.42, 0.5, W.mat(0xbdb6aa), PLOT.x + 0.4 + (i / 2) * 0.55, 0.22, PLOT.z - 0.6, plot); s.visible = false; return s; });
for (const [dx, dz] of [[-2.2, -2], [2.6, -2], [-2.2, 2], [2.6, 2]]) W.cyl(0.07, 0.07, 0.7, W.mat(0x9a6a46), PLOT.x + dx, 0.35, PLOT.z + dz, plot, 8);
const myHouse = W.house(scene, { x: PLOT.x, z: PLOT.z, ry: Math.PI, wall: 0xfff1d8, roof: 0xe4735a, door: 0x2f8f86 });
myHouse.visible = false;
const plotBlock = { x: PLOT.x, z: PLOT.z, r: 0 }; island.solid.push(plotBlock);
let rise = -1;
const fireworks = [];
function firework(now) {
  const n = 70, pos = new Float32Array(n * 3), vel = [], c = new THREE.Color().setHSL(Math.random(), 0.9, 0.62);
  const x = PLOT.x + (Math.random() - 0.5) * 9, y = 6 + Math.random() * 3, z = PLOT.z - 5;
  for (let i = 0; i < n; i++) { pos.set([x, y, z], i * 3); const v = new THREE.Vector3().randomDirection().multiplyScalar(2.5 + Math.random() * 2); vel.push(v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: 0.22, transparent: true })); scene.add(p); fireworks.push({ p, vel, at: now });
}

// ------------------------------------------------------------ yürüme
let inside = false, fading = 0, goal = null, moving = 0;
const keys = { up: false, down: false, left: false, right: false };
const blocked = (x, z) => {
  if (inside) return Math.abs(x - ROOM_X) > 4.4 || z < -3.1 || z > 3.6 || room.solid.some((b) => Math.hypot(x - b.x, z - b.z) < b.r);
  if (Math.hypot(x, z) > W.RADIUS) return true;
  if (x > W.RIVER.x0 - 0.2 && x < W.RIVER.x1 + 0.2 && Math.abs(z - W.RIVER.z) > W.RIVER.half - 0.3) return true;
  return island.solid.some((b) => b.r > 0 && Math.hypot(x - b.x, z - b.z) < b.r + 0.25);
};
const bridgeY = (x, z) => (!inside && x > W.RIVER.x0 - 0.7 && x < W.RIVER.x1 + 0.7 && Math.abs(z - W.RIVER.z) < W.RIVER.half + 0.3 ? Math.sin(Math.PI * ((x - W.RIVER.x0 + 0.7) / (W.RIVER.x1 - W.RIVER.x0 + 1.4))) * 1.25 : 0);
/** Gidilecek yere yol: ırmağın öbür yakasıysa köprüden. */
function walkTo(x, z, done, near = 0.25) {
  const p = player.root.position, side = (q) => (q < W.RIVER.x0 ? -1 : q > W.RIVER.x1 ? 1 : 0);
  const way = [];
  if (!inside && side(p.x) !== side(x)) { const a = [W.RIVER.x0 - 0.9, W.RIVER.z], b = [W.RIVER.x1 + 0.9, W.RIVER.z]; const s = side(p.x); if (s === -1) way.push(a, b); else if (s === 1) way.push(b, a); else way.push(side(x) === 1 ? b : a); }
  way.push([x, z]);
  goal = { way, done, near, stuck: 0, age: 0 };
}
function step(dt, now) {
  const p = player.root.position;
  let mx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), mz = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (mx || mz) goal = null;
  if (goal) {
    const [tx, tz] = goal.way[0], d = Math.hypot(tx - p.x, tz - p.z), last = goal.way.length === 1;
    if (d < (last ? goal.near : 0.35) || (last && goal.stuck > 0.35 && d < 1.8)) { goal.way.shift(); if (!goal.way.length) { const done = goal.done; goal = null; done?.(); } }
    else { mx = (tx - p.x) / d; mz = (tz - p.z) / d; }
    // Engeller arasında dönüp kalmasın: uzun süren yol hedefte biter.
    if (goal && (goal.age += dt) > 9) { const [gx, gz] = goal.way[goal.way.length - 1], done = goal.done; if (!blocked(gx, gz)) { p.x = gx; p.z = gz; } goal = null; done?.(); mx = 0; mz = 0; }
  }
  const len = Math.hypot(mx, mz);
  if (len && !fading) {
    mx /= len; mz /= len;
    const s = 5.4 * dt; let nx = p.x + mx * s, nz = p.z + mz * s;
    if (blocked(nx, nz)) {
      // Engelin yanından kay.
      const turn = [0.6, -0.6, 1.2, -1.2, 1.7, -1.7].find((a) => !blocked(p.x + (mx * Math.cos(a) - mz * Math.sin(a)) * s, p.z + (mx * Math.sin(a) + mz * Math.cos(a)) * s));
      if (turn === undefined) { nx = p.x; nz = p.z; } else { nx = p.x + (mx * Math.cos(turn) - mz * Math.sin(turn)) * s; nz = p.z + (mx * Math.sin(turn) + mz * Math.cos(turn)) * s; }
      if (goal) { goal.stuck += dt; if (goal.stuck > 2.5) { const [tx, tz] = goal.way[0]; nx = tx; nz = tz; } }
    }
    p.x = nx; p.z = nz;
    const want = Math.atan2(mx, mz); let da = want - player.root.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da));
    player.root.rotation.y += da * Math.min(1, dt * 14);
    moving = 0.12;
  }
  moving -= dt;
  p.y = bridgeY(p.x, p.z);
  const hold = K.S.hold && K.S.stage === 'explore';
  player.kid.play(moving > 0 ? (hold ? 'holdwalk' : 'run') : hold ? 'hold' : 'idle');
}

// ------------------------------------------------------------ dokunulacak şeyler
const dist = (x, z) => Math.hypot(x - player.root.position.x, z - player.root.position.z);
const seen = (S, id) => S.notes.includes(`s-${id}`);
const nbrPos = (id) => folk[id].root.position;
function markers(S) {
  const out = [], v = R.variant(S), task = C.TASKS[S.k], legal = new Set(R.actions(S).map((a) => a.id));
  if (inside) return [{ id: 'exit', x: room.exit.x, z: room.exit.z, y: 0.6, cls: 'door', html: esc(t('ui.leave')), run: () => travel(false) }];
  const add = (m) => { if (legal.has(m.id) || m.run) out.push(m); };
  if (S.stage === 'explore') {
    if (!S.hold) for (const l of v.looks) {
      const actor = task.actors.find((a) => a.id === l.id) || task.actors.find((a) => Math.abs(a.x - l.x) < 3 && Math.abs(a.y - l.y) < 26 && a.id !== 'nermin');
      const q = actor ? spot(S.k, actor.x, actor.y) : spot(S.k, l.x, l.y + 8);
      const tall = actor ? (PERSONS.has(actor.id) ? 2.15 * LOOKS[actor.id].scale : actor.id === 'fidan' ? (l.id === 'govde' ? 1 : l.id === 'toprak' ? 0.1 : 2.6) : 1.5) : l.y > 70 ? 0.1 : 0.9 + Math.max(0, 62 - l.y) * 0.06;
      add({ id: `look-${l.id}`, x: q.x, z: q.z, y: tall, cls: `look${seen(S, l.id) ? ' seen' : ''}`, html: `${MAG}<span>${esc(l.label)}</span>`, stand: 1.5 });
    }
    if (!S.hold && S.notes.length >= R.MIN_NOTES) for (const id of S.order) {
      if (S.placed[id] || S.hold === id) continue;
      const i = v.items.findIndex((x) => x.id === id), p = itemPos(S.k, i, v.items.length);
      add({ id: `take-${id}`, x: p.x, z: p.z, y: -0.1, cls: 'item', html: `<span>${esc(v.items[i].label)}</span>`, stand: 0.9, low: i % 2 });
    }
    if (S.hold) for (const s of v.spots) { const p = spot(S.k, s.x, s.y + 8); add({ id: `put-${s.id}`, x: p.x, z: p.z, y: 0.55, cls: 'put', html: `<span>${esc(s.label)}</span>`, stand: 0.8 }); }
    for (const [id, pl] of Object.entries(S.placed)) if (!S.hold) { const s = v.spots.find((x) => x.id === pl.s), p = spot(S.k, s.x, s.y + 8); add({ id: `take-${id}`, x: p.x, z: p.z, y: 0.9, cls: 'item', html: `<span>${esc(t('ui.takeBack'))}</span>`, stand: 0.9 }); }
  }
  for (const id of R.PEOPLE) { const w = S.wish[id]; if (w && legal.has(`give-${id}`)) { const p = nbrPos(id); add({ id: `give-${id}`, x: p.x, z: p.z, y: 2.3, cls: 'give', html: `${gicon(w.t)}<span>${esc(t('ui.give', { who: NAME[id] }))}</span>`, stand: 1.3 }); } }
  island.fruitTrees.forEach((tr, i) => { if (stock[i].n > 0 && dist(tr.x, tr.z) < 8 && legal.has(`get-${tr.kind}`)) out.push({ id: `get-${tr.kind}`, key: `tree${i}`, x: tr.x, z: tr.z, y: 2.3, cls: 'tree', html: `${gicon(tr.kind)}<span>${esc(t('ui.shake'))}</span>`, stand: 1.4, tree: i }); });
  shells.forEach((s, i) => { if (!s.back && dist(s.x, s.z) < 8 && legal.has('get-shell')) out.push({ id: 'get-shell', key: `shell${i}`, x: s.x, z: s.z, y: 0.5, cls: 'tree', html: `${gicon('shell')}<span>${esc(gname('shell'))}</span>`, stand: 0.3, shell: true }); });
  if (dist(2, -12.6) < 9) out.push({ id: 'door', x: 2, z: -13, y: 2.2, cls: 'door', html: esc(t('ui.enter')), run: () => travel(true), stand: 0.2 });
  return out;
}
const MAG = '<i class="mag" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#2f635e" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></i>';

/** Bir dokunuş: oraya yürü, sonra yap. Ağaç ve kabukta toplama yürüyerek olur. */
function activate(m) {
  if (!started) begin();
  const act = () => {
    const p = player.root.position;
    if (Math.hypot(m.x - p.x, m.z - p.z) > 0.3) player.root.rotation.y = Math.atan2(m.x - p.x, m.z - p.z);
    if (m.run) return m.run();
    if (m.tree !== undefined) { shake(m.tree, clock); return; }
    if (m.shell) return;
    K.api.step(m.id);
  };
  const p = player.root.position, d = Math.hypot(m.x - p.x, m.z - p.z), stand = m.stand ?? 1.2;
  if (m.shell) return walkTo(m.x, m.z, null, 0.3);
  if (d <= stand + 0.9) { goal = null; act(); return; }
  walkTo(m.x + ((p.x - m.x) / d) * stand, m.z + ((p.z - m.z) / d) * stand, act);
}

// ------------------------------------------------------------ oda
function travel(into) {
  if (fading) return;
  fading = 1; goal = null; $('fade').classList.add('on'); play('select');
  setTimeout(() => {
    inside = into;
    if (into) player.root.position.set(ROOM_X, 0, 1.2); else player.root.position.set(2, 0, -11.6);
    player.root.rotation.y = into ? Math.PI : 0;
    const n = folk.nermin;
    if (into && !activeActor(K.S, 'nermin')) { n.root.position.set(ROOM_X - 2.4, 0, -2.2); n.root.rotation.y = 0.2; say(NAME.nermin, t('talk.shop')); }
    else if (!into) sceneKey = '';
    snap = true; hud();
    setTimeout(() => { $('fade').classList.remove('on'); fading = 0; }, 80);
  }, 260);
}
const activeActor = (S, id) => R.busy(S, id);

// ------------------------------------------------------------ yazılar
let toastT = 0, sayT = 0, started = false;
function toast(text) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 3200); }
function say(who, line) { $('banter').innerHTML = `<b>${esc(who)}</b> ${esc(line)}`; $('banter').hidden = false; clearTimeout(sayT); sayT = setTimeout(() => { $('banter').hidden = true; }, 3800); }
function begin() { started = true; $('start').hidden = true; play('select'); }
const chips = () => {
  const S = K.S;
  $('wishes').innerHTML = R.PEOPLE.filter((id) => S.wish[id] && !R.busy(S, id) && S.stage !== 'done').map((id) => { const w = S.wish[id]; return `<button type="button" data-nbr="${id}" aria-label="${esc(`${NAME[id]}: ${w.n} ${gname(w.t)}`)}"><small>${esc(NAME[id].split(' ')[0])}</small>${gicon(w.t)}×${w.n}</button>`; }).join('');
  $('pocket').innerHTML = R.GOODS.filter((g) => S.pocket[g]).map((g) => `<span>${gicon(g)}<b>${S.pocket[g]}</b></span>`).join('');
  $('meter-n').textContent = `${Math.min(S.stones, R.GOAL)} / ${R.GOAL}`; $('meter-bar').style.width = `${Math.min(100, (S.stones / R.GOAL) * 100)}%`;
};
const portrait = (art) => `<img src="assets/${art}.webp" alt="">`;
function hud() {
  const S = K.S, task = C.TASKS[S.k], v = R.variant(S);
  chips();
  // Görev satırı: ne oluyor, sırada ne var.
  const active = S.stage === 'explore';
  $('goal').textContent = S.stage === 'free' ? t('goal.free') : S.stage === 'done' ? t('goal.done') : `${task.place} · ${task.title}`;
  let text = '';
  if (active) {
    if (S.say?.from === 'hint') text = S.say.id;
    else if (S.hold) text = t('fb.hold', { item: v.items.find((i) => i.id === S.hold).label });
    else if (S.notes.length >= R.MIN_NOTES) text = t('fb.items');
    else text = S.tries ? t('fb.repeat') : v.intro;
  } else if (S.stage === 'free') text = t('fb.free');
  $('feedback').textContent = text; $('say').hidden = !text; $('say').dataset.tone = S.say?.from === 'hint' ? 'hint' : '';
  $('hint').hidden = !R.actions(S).some((a) => a.id === 'hint');
  $('drop').hidden = !(active && S.hold);
  // Sonuç ve söz kartı.
  const out = $('outcome'); out.className = S.stage;
  if (S.stage === 'result') {
    const r = S.result, guided = task.phase === 'guided';
    const head = !r.ok ? 'res.no' : r.pass ? 'res.ok' : r.seen || guided ? 'res.again' : 'res.unseen';
    const why = r.pass || !r.ok ? r.why : r.seen ? t(S.hint ? 'res.aided' : 'res.twice') : r.why;
    out.innerHTML = `<div><h3>${esc(t(head))}</h3><p>${esc(r.text)}</p><p class="why">${esc(why)}</p><button type="button" class="big" data-ga-action="next">${esc(t(r.pass ? 'ui.next' : guided ? 'ui.tryAgain' : 'ui.retry'))}</button></div>`;
  } else if (S.stage === 'card') {
    const c = task.card, a = task.actors[0], art = v.good.poses[a.id] ?? v.actorArt?.[a.id] ?? a.art;
    out.innerHTML = `${portrait(art)}<div><h3>${esc(t('card.head', { word: c.word }))}</h3>${c.def ? `<p>“${esc(c.def)}” <small>${esc(t('card.src'))}</small></p>` : ''}<p class="why"><small>${esc(t('card.ours'))}</small> ${esc(c.ours)}</p><button type="button" class="big" data-ga-action="map">${esc(t('ui.stone'))}</button></div>`;
  } else out.innerHTML = '';
  out.hidden = !out.innerHTML;
  if (S.stage !== 'done') over(false);
  bubble(S);
}
function bubble(S) {
  const el = $('bubble'), v = R.variant(S);
  const l = S.stage === 'explore' && S.look && S.say && S.say.from !== 'hint' && v.looks.find((x) => x.id === S.look);
  if (!l) { el.hidden = true; el.dataset.key = ''; return; }
  $('say').hidden = true;
  const key = `${S.k}|${S.vi}|${S.look}|${S.say.id}|${S.notes.length}`;
  if (el.dataset.key === key) return; el.dataset.key = key;
  const task = C.TASKS[S.k], a = task.actors.find((x) => x.id === l.id);
  const line = S.say.from === 'ask' ? `“${l.asks.find((q) => q.id === S.say.id).a}”` : l.note;
  el.innerHTML = `<header>${a && PERSONS.has(a.id) ? portrait(v.actorArt?.[a.id] ?? a.art) : ''}<b>${esc(l.label)}</b><button type="button" id="shut" aria-label="${esc(t('ui.close'))}">✕</button></header><p data-ga-feedback data-ga-confirmed="${esc(lastAction)}">${esc(line)}</p>`;
  for (const q of l.asks) { const b = document.createElement('button'); b.type = 'button'; b.className = `ask${S.notes.includes(`a-${q.id}`) ? ' asked' : ''}`; b.dataset.gaAction = `ask-${q.id}`; b.textContent = q.q; el.append(b); }
  el.hidden = false;
}
function finish(S) {
  $('end-title').textContent = t('ending.won', { name: childName ? ` ${childName}` : '' });
  $('end-sum').textContent = t('ending.sum', { n: S.done.length, clean: S.count.independent });
  $('album').replaceChildren(...S.done.map((d) => { const task = C.TASKS[d.k], v = task.variants[d.vi], a = task.actors[0], li = document.createElement('li'); li.innerHTML = `${portrait(v.good.poses[a.id] ?? a.art)}<b>${esc(task.card.word)}</b><span>${esc(task.title)}</span>`; return li; }));
  over(true);
}
/** Bitiş albümü açıkken arkadaki düğmeler gizlenir. */
const over = (on) => { $('end').hidden = !on; $('app').classList.toggle('over', on); };

// ------------------------------------------------------------ eylemden sonra
const relay = (events) => { for (const ev of events || []) bridge.emit(ev.type, ev.payload); };
let saveTimer = null;
function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
const wishAt = {};
function onStep(action) {
  const S = K.S, id = action.id, rest = id.slice(id.indexOf('-') + 1);
  if (action.type !== 'get' && action.type !== 'wish') { lastAction = id; started = true; $('start').hidden = true; }
  if (action.type === 'look') play('reveal');
  else if (action.type === 'ask') play('select');
  else if (action.type === 'take' || action.type === 'get') { play('pop'); if (action.type === 'get') toast(t('toast.got', { what: gname(rest) })); }
  else if (action.type === 'put') play('drop');
  else if (action.type === 'hint') play('hint');
  else if (action.type === 'give') { play('level-complete'); folk[rest].kid.play('cheer'); setTimeout(() => folk[rest].kid.play('idle'), 2400); say(NAME[rest], t(`thanks.${rest}`)); toast(t('toast.helped', { who: NAME[rest] })); wishAt[rest] = clock + 14; }
  else if (action.type === 'map') { play('correct'); toast(t('toast.stone')); }
  relay(S.events);
  if (S.stage === 'result' && action.type === 'put') play(S.result.ok ? 'correct' : 'try-again');
  if (action.type === 'map') { K.api.step('go'); return; }
  if (action.type === 'go' && S.stage === 'explore') toast(t('toast.next', { place: C.TASKS[S.k].place }));
  syncScene(S); hud(); save();
  if (S.stage === 'done' && rise < 0) { rise = 0; goal = null; if (inside) travel(false); play('level-complete'); toast(t('toast.raise')); for (const [i, id2] of R.PEOPLE.entries()) { folk[id2].root.position.set(PLOT.x - 4 + i * 2.6, 0, PLOT.z - 3.6); folk[id2].root.rotation.y = 0; folk[id2].kid.play('cheer'); } player.root.position.set(PLOT.x, 0, PLOT.z - 5.6); player.root.rotation.y = 0; bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length }); setTimeout(() => finish(K.S), reduced ? 300 : 5200); }
}
K.on((ev, action) => { if (ev === 'step') onStep(action); else { if (K.S.stones || K.S.notes.length) { started = true; $('start').hidden = true; } sceneKey = ''; rise = K.S.stage === 'done' ? 9 : -1; syncScene(K.S); hud(); if (K.S.stage === 'done') finish(K.S); } });

// ------------------------------------------------------------ dokunma, tuşlar
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ga-restart]')) { over(false); player.root.position.set(-4.4, 0, 5.4); K.api.reset(Number(params.get('seed')) || 1); relay(K.S.events); save(); return; }
  if (e.target.closest('#keep')) { over(false); return; }
  if (e.target.closest('#start-go')) { begin(); return; }
  if (e.target.closest('#shut')) { $('bubble').hidden = true; $('say').hidden = !$('feedback').textContent; return; }
  const chip = e.target.closest('[data-nbr]');
  if (chip) { begin(); if (inside) return travel(false); const p = nbrPos(chip.dataset.nbr); walkTo(p.x + 1.2, p.z + 0.6); return; }
  const mk = e.target.closest('.mk');
  if (mk) { activate(mk.m); return; }
  if (e.target.closest('#guide')) { begin(); const c = CENTERS[K.S.k]; walkTo(c[0] - 0.5, c[1] + 2); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b) { begin(); K.api.step(b.dataset.gaAction); }
});
const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitAt = new THREE.Vector3();
canvas.addEventListener('pointerdown', (e) => {
  if (!started) begin();
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  if (ray.ray.intersectPlane(ground, hitAt)) walkTo(hitAt.x, hitAt.z);
});
for (const b of document.querySelectorAll('[data-dir]')) {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); begin(); keys[b.dataset.dir] = true; });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { keys[b.dataset.dir] = false; });
}
const KEY = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' };
addEventListener('keydown', (e) => { const k = KEY[e.key.toLowerCase()]; if (k) { e.preventDefault(); begin(); keys[k] = true; } else if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button')) { e.preventDefault(); doNear(); } });
addEventListener('keyup', (e) => { const k = KEY[e.key.toLowerCase()]; if (k) keys[k] = false; });
addEventListener('blur', () => { for (const k of Object.keys(keys)) keys[k] = false; });
let near = null;
const doNear = () => { if (near) activate(near); };
$('act').addEventListener('click', doNear);

// ------------------------------------------------------------ döngü
let snap = true, clock = 0, last = performance.now(), frames = [];
const cam = new THREE.Vector3(), aim = new THREE.Vector3(), look = new THREE.Vector3(), v3 = new THREE.Vector3();
const marks = new Map();
function drawMarkers() {
  const S = K.S, W0 = canvas.clientWidth, H0 = canvas.clientHeight, list = $('end').hidden && !fading ? markers(S) : [];
  const keep = new Set(), placed = [];
  for (const id of ['say', 'bubble', 'outcome', 'start', 'wishes', 'side', 'pad', 'act']) { const el = $(id); if (el && !el.hidden) placed.push(el.getBoundingClientRect()); }
  near = null; let nearD = 2.6;
  for (const m of list) {
    const d = dist(m.x, m.z);
    if (d > 13) continue;
    if (d < nearD && !(m.cls === 'look seen')) { nearD = d; near = m; }
    v3.set(m.x, m.y, m.z).project(camera);
    if (v3.z > 1) continue;
    const key = m.key || m.id;
    let el = marks.get(key);
    if (!el) { el = document.createElement('button'); el.type = 'button'; marks.set(key, el); $('marks').append(el); }
    el.m = m; keep.add(key);
    const cls = `mk ${m.cls}`, html = m.html;
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
    if (el.className.replace(' cue', '') !== cls) el.className = cls;
    if (m.run) delete el.dataset.gaAction; else el.dataset.gaAction = m.id;
    const w = el.offsetWidth, h = el.offsetHeight;
    let x = Math.max(w / 2 + 6, Math.min(W0 - w / 2 - 6, ((v3.x + 1) / 2) * W0)), y = Math.max(70 + h / 2, Math.min(H0 - h / 2 - 8, ((1 - v3.y) / 2) * H0 + (m.low ? h + 4 : 0)));
    // Etiketler birbirini ve panelleri örtmesin: aşağı, yukarı ya da yana kaydır.
    const free = (px, py) => !placed.some((o) => px - w / 2 < o.right + 3 && px + w / 2 > o.left - 3 && py - h / 2 < o.bottom + 3 && py + h / 2 > o.top - 3) && px - w / 2 > 4 && px + w / 2 < W0 - 4 && py - h / 2 > 66 && py + h / 2 < H0 - 4;
    if (!free(x, y)) { search: for (let r = 1; r <= 6; r++) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]]) { const px = x + dx * r * w * 0.45, py = y + dy * r * (h * 0.6); if (free(px, py)) { x = px; y = py; break search; } } }
    placed.push({ left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 });
    el.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y - h / 2)}px)`;
  }
  for (const [key, el] of marks) if (!keep.has(key)) { el.remove(); marks.delete(key); }
  // İlk işte sıradaki adım parlar.
  const task = C.TASKS[S.k], cue = task.phase === 'guided' && S.stage === 'explore' ? [...R.goodActions(S)][0] : null;
  for (const b of document.querySelectorAll('[data-ga-action]')) { const on = b.dataset.gaAction === cue; b.classList.toggle('cue', on); if (on) b.dataset.gaPrompt = cue; else delete b.dataset.gaPrompt; }
  const c = CENTERS[S.k], g = $('guide');
  g.hidden = !(S.stage === 'explore' && !inside && started && dist(c[0], c[1]) > 9);
  if (!g.hidden) { v3.set(c[0], 1, c[1]).project(camera); const behind = v3.z > 1; const dx = c[0] - player.root.position.x; g.textContent = `${dx > 3 ? '▶ ' : dx < -3 ? '◀ ' : c[1] < player.root.position.z ? '▲ ' : '▼ '}${task.place}`; if (behind) g.textContent = `▼ ${task.place}`; }
  $('act').textContent = !near ? '●' : near.id.startsWith('look') ? t('act.look') : near.id.startsWith('take') ? t('act.take') : near.id.startsWith('put') ? t('act.put') : near.id.startsWith('give') ? t('act.give') : near.tree !== undefined ? t('act.shake') : near.run ? t('act.go') : '●';
  $('act').classList.toggle('ready', !!near);
}
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05); frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; clock += dt;
  const S = K.S;
  step(dt, clock);
  const p = player.root.position;
  player.kid.update(dt);
  for (const f of Object.values(folk)) f.kid.update(dt);
  island.update(clock, dt);
  for (const g of needGroups.values()) g.traverse((o) => { if (o.userData.pulse) o.scale.setScalar(1 + 0.08 * Math.sin(clock * 4)); });
  room.ring.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(clock * 4);
  if (inside && !fading && dist(room.exit.x, room.exit.z) < 0.6 && moving > 0) travel(false);
  if (!inside && !fading && dist(2, -12.9) < 0.6 && moving > 0) travel(true);
  // Ağaçlar: değince sallanır; meyveler yeniden çıkar.
  island.fruitTrees.forEach((tr, i) => {
    const st = stock[i];
    if (!inside && moving > 0 && dist(tr.x, tr.z) < 1.15) shake(i, clock);
    const k = clock - st.shake;
    tr.crown.rotation.z = st.shake && k < 0.7 ? Math.sin(k * 30) * 0.08 * (1 - k / 0.7) : 0;
    if (!st.n && clock > st.back) { st.n = 3; tr.fruit.forEach((f) => { f.visible = true; }); }
  });
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i], k = Math.min(1, (clock - d.at) / 0.55);
    d.m.position.set(d.x0 + (d.x - d.x0) * k, 2.1 * (1 - k * k) + 0.2, d.z0 + (d.z - d.z0) * k);
    // Yakındaki meyve biraz sonra kendiliğinden cebe süzülür; uzaktaki yerde bekler, üstünden geçince alınır.
    if (k >= 1 && clock - d.at > 1 && K.S.pocket[d.kind] < 6 && dist(d.x, d.z) < 4) { const dx = player.root.position.x - d.x, dz = player.root.position.z - d.z, l = Math.hypot(dx, dz) || 1, v = Math.min(l, 6 * dt); d.x0 = d.x += (dx / l) * v; d.z0 = d.z += (dz / l) * v; }
    if (k >= 1 && dist(d.x, d.z) < 0.9 && K.S.pocket[d.kind] < 6) { scene.remove(d.m); drops.splice(i, 1); K.api.step(`get-${d.kind}`); }
  }
  for (const s of shells) {
    if (s.back) { if (clock > s.back) { s.back = 0; s.m.visible = true; } continue; }
    if (dist(s.x, s.z) < 0.9 && K.S.pocket.shell < 6 && K.api.step('get-shell')) { s.back = clock + 25; s.m.visible = false; }
  }
  if (!inside && moving > 0 && S.stage !== 'done') for (const id of R.PEOPLE) { const q = nbrPos(id); if (S.wish[id] && dist(q.x, q.z) < 1.3 && !R.busy(S, id)) K.api.step(`give-${id}`); }
  if (S.stage !== 'done') for (const id of R.PEOPLE) if (!S.wish[id] && !R.busy(S, id)) { wishAt[id] ??= clock + 14; if (clock > wishAt[id]) { delete wishAt[id]; K.api.step(`wish-${id}`); } }
  // İmece evi.
  stones.forEach((s, i) => { s.visible = i < S.stones && rise < 1.5; });
  if (rise >= 0) {
    rise += dt / (reduced ? 0.2 : 3.2);
    myHouse.visible = true; myHouse.scale.set(1, Math.max(0.02, Math.min(1, rise)), 1); plotBlock.r = 2.4;
    if (rise < 2.6 && Math.random() < dt * 3) firework(clock);
  } else { myHouse.visible = false; plotBlock.r = 0; }
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i], k = (clock - f.at) / 1.6, a = f.p.geometry.attributes.position;
    for (let j = 0; j < f.vel.length; j++) { const v = f.vel[j]; v.y -= dt * 2; a.setXYZ(j, a.getX(j) + v.x * dt, a.getY(j) + v.y * dt, a.getZ(j) + v.z * dt); }
    a.needsUpdate = true; f.p.material.opacity = 1 - k;
    if (k >= 1) { scene.remove(f.p); f.p.geometry.dispose(); f.p.material.dispose(); fireworks.splice(i, 1); }
  }
  // Gün: 240 saniyede sabahtan akşama ve geri; yalnız hava.
  const u = 0.5 - 0.5 * Math.cos((clock / 240) * Math.PI * 2), dusk = Math.max(0, (u - 0.45) / 0.55);
  scene.background.setHex(0xaee3f5).lerp(new THREE.Color(0xf7b98a), dusk); scene.fog.color.copy(scene.background);
  sun.color.setHex(0xfff0cc).lerp(new THREE.Color(0xff9a5a), dusk); sun.intensity = 2.1 - dusk * 0.7; hemi.intensity = 1.5 - dusk * 0.45;
  for (const l of island.lamps) l.emissiveIntensity = 0.15 + dusk * 1.6;
  sun.position.set(p.x - 9, 18, p.z + 9); sun.target.position.copy(p);
  // Kamera: arkadan ve yukarıdan, yumuşak takip.
  const sky = rise >= 0 && rise < 2.4;
  if (inside) { cam.set(ROOM_X + (p.x - ROOM_X) * 0.4, 5.2, p.z * 0.4 + 7.4); aim.set(ROOM_X + (p.x - ROOM_X) * 0.5, 1, p.z * 0.3 - 0.8); }
  else if (sky) { cam.set(PLOT.x, 5.5, PLOT.z - 15); aim.set(PLOT.x, 3, PLOT.z); }
  else if (S.stage === 'result' || S.stage === 'card') { const c = CENTERS[S.k]; cam.set(c[0], 4.6, c[1] + 9.6); aim.set(c[0], -0.9, c[1]); } // sonuç, panelin üstünde görünsün
  else { cam.set(p.x, p.y + 6, p.z + 9.9); aim.set(p.x, p.y + 1.1, p.z - 2.6); }
  if (snap) { camera.position.copy(cam); look.copy(aim); snap = false; } else { const k = 1 - Math.pow(0.002, dt); camera.position.lerp(cam, k); look.lerp(aim, k); }
  camera.lookAt(look);
  camera.updateMatrixWorld();
  renderer.render(scene, camera);
  drawMarkers();
  requestAnimationFrame(frame);
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / Math.max(h, 1); camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);

// ------------------------------------------------------------ köprü ve kayıt
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const snapshot = R.migrate(p.savedSnapshot);
  if (snapshot) K.api.restore(snapshot);
  if (snapshot && (snapshot.stones || snapshot.notes.length)) { started = true; $('start').hidden = true; }
  greet(); hud();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });
const greet = () => { $('start-title').textContent = t('start.hello', { name: childName ? ` ${childName}` : '' }); };

K.api.reset(Number(params.get('seed')) || 1);
window.__GA__ = K.api;
window.__IS__ = {
  frames: () => { const a = [...frames].sort((x, y) => x - y); return { n: a.length, p50: a[a.length >> 1], p95: a[Math.floor(a.length * 0.95)], tris: renderer.info.render.triangles, calls: renderer.info.render.calls }; },
  resetFrames: () => { frames = []; },
  get pos() { return { x: player.root.position.x, z: player.root.position.z, inside }; },
  walking: () => !!goal || fading > 0,
  walkTo: (x, z) => { begin(); walkTo(x, z); },
};
greet(); resize(); syncScene(K.S); hud();
requestAnimationFrame(frame);
document.documentElement.dataset.ready = '1';
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
bridge.emit('level_started', { levelId: R.LEVELS[K.S.k].id, phase: R.LEVELS[K.S.k].phase });
