// İyilik Şehri — 3B görünüm: yürüme, kamera, toplama, komşular, ihtiyaçlar, oda, İmece evi. Kurallar rules.js'te, metinler content.js'te.
// Oynayış düzeni mintdotgg/mint-playground “boulder-cove” (MIT, 6d6f979d) örneğinden uyarlandı; lisans: THIRD_PARTY/.
import * as THREE from './assets/three/three.module.js';
import * as ERA from './era-graphics.js';
import { makeKid } from './kid.js';
import * as W from './world.js';
import { SPOTS, itemModel, PEOPLE_ITEMS } from './sets.js';
import { makePlay } from './play.js';
import { makeAmbience } from './ambience.js';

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
const ambience = makeAmbience();
const play = (n) => audio?.play(n);
addEventListener('pointerdown', () => ambience.start());
addEventListener('keydown', () => ambience.start());
const syncMute = () => { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); ambience.setMuted(muted); };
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
scene.background = null;
scene.fog = new THREE.Fog(0xaee3f5, 60, 190);
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 420);
// Gökyüzü: gündüz mavi; akşama doğru altın sarısı ufuk, turuncu ve gül rengi tepe.
const skyCanvas = document.createElement('canvas'); skyCanvas.width = 4; skyCanvas.height = 128;
const skyTex = new THREE.CanvasTexture(skyCanvas); skyTex.colorSpace = THREE.SRGBColorSpace;
const DAY = [0x7fc4ee, 0xaee3f5, 0xd6f1f8], EVE = [0x8a5fa0, 0xf5824a, 0xffd27a], SUNSET = new THREE.Color(0xffb056);
let skyAt = -1;
function sky(dusk) {
  if (Math.abs(dusk - skyAt) < 0.02) return;
  skyAt = dusk;
  const c = skyCanvas.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 128);
  DAY.forEach((d, i) => g.addColorStop([0, 0.13, 0.26][i], `#${new THREE.Color(d).lerp(new THREE.Color(EVE[i]), dusk).getHexString()}`));
  c.fillStyle = g; c.fillRect(0, 0, 4, 128); skyTex.needsUpdate = true;
  scene.fog.color.setHex(DAY[1]).lerp(new THREE.Color(0xf7a866), dusk);
}
const hemi = new THREE.HemisphereLight(0xfff4d9, 0x55724a, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0cc, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
scene.background = skyTex; sky(0);
const island = W.buildIsland(scene, Object.values(SPOTS).map((x) => x.c));

// ------------------------------------------------------------ kişiler
const skin = 0xf0bf94;
const LOOKS = {
  player: { skin, hairColor: 0x3b2416, hair: 'short', shirt: 0xf2a23c, shorts: 0x2f6f8f, socks: 0xffffff, shoes: 0xd9534a, scale: 1.12 },
  nermin: { skin: 0xecb88e, hairColor: 0x4a2c1d, hair: 'hijab', scarf: 0x3f8f86, girl: true, shirt: 0xc8566a, shorts: 0x7a4a6a, skirt: 0x7a4a6a, sleeve: 0xc8566a, socks: 0x5a4a5a, shoes: 0x6b4a3a, scale: 1.48 },
  dede: { skin: 0xe6b288, hairColor: 0xd9d6cf, hair: 'crop', moustache: 0xe8e4da, glasses: true, shirt: 0x6f8f62, shorts: 0x5a5560, legs: 0x5a5560, socks: 0x5a5560, sleeve: 0x6f8f62, shoes: 0x4a3326, scale: 1.5 },
  deniz: { skin: 0xf3c7a0, hairColor: 0x5a3418, hair: 'curly', shirt: 0x5a8fd6, shorts: 0x394a66, socks: 0xffffff, shoes: 0x2f9f8f, scale: 1.08 },
  leyla: { skin: 0xf0c49c, hairColor: 0x2b1a12, hair: 'ponytail', girl: true, shirt: 0xf2c14e, shorts: 0x3f6f8f, skirt: 0x3f6f8f, sleeve: 0xf2c14e, socks: 0x3f4f6a, shoes: 0x6b4a3a, scale: 1.44 },
  hasan: { skin: 0xd9a67e, hairColor: 0x2e2018, hair: 'crop', moustache: 0x3a2a1e, shirt: 0xa5684a, shorts: 0x4a4038, legs: 0x4a4038, socks: 0x4a4038, sleeve: 0xe9e0cf, shoes: 0x3a2a20, scale: 1.5 },
  kemal: { skin: 0xe2ae86, hairColor: 0xf1efe9, hair: 'short', moustache: 0xf1efe9, shirt: 0x40618a, shorts: 0x4f5560, legs: 0x4f5560, socks: 0x4f5560, sleeve: 0x40618a, shoes: 0x2f2620, scale: 1.46 },
  sevim: { skin: 0xebb99a, hairColor: 0xe4e1dc, hair: 'bun', girl: true, glasses: true, shirt: 0x8a6bb0, shorts: 0x4f4a6a, skirt: 0x4f4a6a, sleeve: 0x8a6bb0, socks: 0x4f4a6a, shoes: 0x4a3326, scale: 1.4 },
};
const NAME = { nermin: 'Nermin Abla', dede: 'Rafet Dede', deniz: 'Deniz', sevim: 'Sevim Hanım', leyla: 'Leyla Abla', hasan: 'Hasan Usta', kemal: 'Kemal Amca' };
const HOME = { nermin: [3.4, -11.2, -0.3], dede: [-9.6, 4.2, 0.6], deniz: [-12.2, 11.4, 1.9], sevim: [7.6, 10.6, -2.6], leyla: [18.6, -4.2, -0.8], hasan: [17.6, -10.6, -0.4], kemal: [-9.4, -7.6, 0.5] };
// Karakterler gölge haritasına girmez (üçgen bütçesi); ayaklarının altında yumuşak bir leke durur.
const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1d2a10, transparent: true, opacity: 0.28, depthWrite: false }));
const person = (key, parent) => { const kid = makeKid({ ...LOOKS[key], low: key !== 'player' }); kid.root.traverse((o) => { o.castShadow = false; }); const b = blob.clone(); b.position.y = 0.04; kid.root.add(b); parent.add(kid.root); return { key, kid, root: kid.root, face: 0 }; };
const player = person('player', scene);
player.root.position.set(-4.4, 0, 5.4); player.root.rotation.y = Math.PI * 0.85;
const folk = Object.fromEntries(Object.keys(HOME).map((k) => { const p = person(k, scene); p.root.position.set(HOME[k][0], 0, HOME[k][1]); p.root.rotation.y = HOME[k][2]; return [k, p]; }));
// Sevim Hanım tekerlekli sandalye kullanır: her yerde sandalyesindedir.
{
  const c = new THREE.Group(), dark = W.mat(0x3f4a55), seat = W.mat(0x8a6bb0);
  W.box(0.62, 0.07, 0.6, seat, 0, 0.44, -0.04, c); W.box(0.62, 0.6, 0.07, seat, 0, 0.78, -0.36, c);
  for (const x of [-0.4, 0.4]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 22), dark); w.rotation.y = Math.PI / 2; w.position.set(x, 0.4, -0.08); c.add(w); W.cyl(0.02, 0.02, 0.7, dark, x, 0.4, -0.08, c, 5); W.cyl(0.09, 0.09, 0.07, dark, x * 0.85, 0.09, 0.42, c, 10).rotation.z = Math.PI / 2; }
  folk.sevim.root.add(c);
  const play0 = folk.sevim.kid.play; folk.sevim.kid.play = () => play0('wheel'); folk.sevim.kid.play();
}

// ------------------------------------------------------------ görsel parçalar
const texLoader = new THREE.TextureLoader(), texCache = new Map();
const ICON = {
  'i-kucak': '<path fill="#e9a06a" stroke="#6b3d0c" stroke-width="3" d="M6 34c6 2 10 10 18 12h14c6 0 6-7 0-7H28c8-2 24-6 28-2 4 6-12 20-22 21H20L6 52z"/><circle cx="32" cy="20" r="11" fill="#d8dde2" stroke="#6b3d0c" stroke-width="3"/>',
  'i-cagir': '<path fill="#f3c04b" stroke="#6b3d0c" stroke-width="3" d="M10 24h12l22-14v44L22 40H10z"/><path fill="none" stroke="#6b3d0c" stroke-width="4" d="M50 22q8 10 0 20"/>',
  'i-bekle': '<path fill="none" stroke="#2f635e" stroke-width="6" d="M16 8v28h30v10H16M16 36v22M46 46v12"/>',
  'i-zil': '<rect x="14" y="8" width="36" height="48" rx="8" fill="#e8d3a8"/><circle cx="32" cy="34" r="11" fill="#f3c04b"/>',
};
const iconURL = (a) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${ICON[a]}</svg>`)}`;
const ART = new Set('anne-kedi dede-bak dede-kirgin dede-mutlu deniz-mutlu deniz-top deniz-utanmis deniz-uzgun fidan-iyi fidan-kuru fidan-yatik i-araba i-cit i-elma i-ip i-iz i-kap i-kazik i-kova i-kutu i-simit i-su i-top i-torba kedi-islak kedi-kuru nermin-bak nermin-selam'.split(' '));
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
  fish: '<svg viewBox="0 0 24 24"><path d="M3 12c4-7 12-7 15 0-3 7-11 7-15 0z" fill="#4fa8d0"/><path d="m17 12 5-5v10z" fill="#3f8fb8"/><circle cx="8" cy="10" r="1.5" fill="#1d2a44"/></svg>',
  flower: '<svg viewBox="0 0 24 24"><g fill="#f2708f"><circle cx="12" cy="6" r="4"/><circle cx="18" cy="11" r="4"/><circle cx="15" cy="18" r="4"/><circle cx="9" cy="18" r="4"/><circle cx="6" cy="11" r="4"/></g><circle cx="12" cy="12" r="3.5" fill="#ffd25c"/></svg>',
  shell: '<svg viewBox="0 0 24 24"><path d="M12 21 3 10c2-9 16-9 18 0z" fill="#f7c6ae" stroke="#c07a60" stroke-width="1.5"/><path d="M12 21 8 6M12 21V4M12 21l4-15" stroke="#c07a60" stroke-width="1.2"/></svg>',
};
const gicon = (g) => `<i class="gi" aria-hidden="true">${GOOD_ICON[g]}</i>`;
const gname = (g) => t(`good.${g}`);

// ------------------------------------------------------------ ihtiyaç yerleri
const CENTERS = C.TASKS.map((task) => SPOTS[task.id].c);
/** content.js'teki düz sahne ölçüsünü (x%, y%) adadaki yere çevirir. */
const spot = (k, x, y) => ({ x: CENTERS[k][0] + (x - 50) * 0.15, z: CENTERS[k][1] + (y - 68) * 0.2 });
const local = (k, p) => ({ x: CENTERS[k][0] + p[0], z: CENTERS[k][1] + p[1], y: p[2] });
const setOf = (k) => SPOTS[C.TASKS[k].id];
const spotPos = (k, s) => (setOf(k).spots?.[s.id] ? local(k, setOf(k).spots[s.id]) : { ...spot(k, s.x, s.y + 8), y: 0 });
const PERSONS = new Set(Object.keys(HOME));
const needGroups = new Map();
const tickers = [];
let actorMove = null;
function actorModel(a, art) {
  if (a.id === 'kedi') return W.cat(art === 'kedi-islak' ? 0x9a8a80 : 0xf0a654, 0.85);
  if (a.id === 'fidan') return W.sapling(art === 'fidan-kuru' ? 'kuru' : art === 'fidan-yatik' ? 'yatik' : 'iyi');
  return null;
}
const itemPos = (k, i, n) => ({ x: CENTERS[k][0] + (i - (n - 1) / 2) * 1.75, z: CENTERS[k][1] + 2.8 });
/** Yerinde duran, sırada bekleyen ya da karenin dışına çıkan eşyanın yeri. */
function itemSpot(S, k, v, id) {
  const i = v.items.findIndex((x) => x.id === id), set = setOf(k), pl = S.placed[id];
  if (pl) {
    const s = v.spots.find((x) => x.id === pl.s), p = spotPos(k, s), mates = Object.keys(S.placed).filter((x) => S.placed[x].s === pl.s), m = mates.indexOf(id);
    return { x: p.x + (mates.length > 1 ? (m - (mates.length - 1) / 2) * 0.75 : 0), z: p.z + (mates.length > 2 && m % 2 ? 0.4 : 0), y: p.y || 0.02, r: pl.r };
  }
  if (set.rest && v.start?.[id]) { const n = Object.keys(v.start).indexOf(id); return { x: CENTERS[k][0] + set.rest[0] + (n % 2) * 0.5 - 0.25, z: CENTERS[k][1] + set.rest[1] + Math.floor(n / 2) * 0.4, y: 0.5, r: 0 }; }
  return { ...itemPos(k, i, v.items.length), y: 0.02, r: 0 };
}
const turnAngle = (task, r) => (task.id === 'ruzgar' ? [Math.PI / 2, 0, -Math.PI / 2][r] : r * (Math.PI / 2));
const turnable = (v, pl, id) => (v.items.find((i) => i.id === id)?.flat ? 1 : v.spots.find((s) => s.id === pl.s).turn || 1) > 1;
let carried = null;
/** İşin adadaki görüntüsü: bitmiş işler değişmiş hâliyle kalır. */
function needScene(k, vi, state, S) {
  const task = C.TASKS[k], v = task.variants[vi], g = new THREE.Group(), set = SPOTS[task.id];
  const happy = state === 'ok', live = S && state !== 'kept';
  const poses = happy || state === 'kept' ? v.good.poses : {};
  for (const a of task.actors) {
    const art = poses[a.id] ?? v.actorArt?.[a.id] ?? a.art, m = actorModel(a, art);
    if (!m) continue;
    const p = set.actors?.[a.id] ? local(k, set.actors[a.id]) : spot(k, a.x, a.y); m.position.set(p.x, 0, p.z); g.add(m);
  }
  const put = (art, x, y, h) => { if (!ART.has(art)) return; const p = spot(k, x, y), s = sprite(art, h); s.position.set(p.x, 0.02, p.z); g.add(s); };
  if (state !== 'kept') for (const p of v.props || []) if (!(happy && task.id === 'merdiven')) put(p.art, p.x, p.y, 0.55);
  if (happy || state === 'kept') for (const p of v.good.shows) {
    if (p.art === 'anne-kedi') { const q = spot(k, p.x, p.y), m = W.cat(0xd98a3c, 1.2); m.position.set(q.x, 0, q.z); g.add(m); } else put(p.art, p.x, p.y, Math.max(0.55, p.h * 0.055));
  }
  if (!live) return g;
  // İşe özgü sahne ve sonuç hareketi.
  if (set.build) {
    const scenery = new THREE.Group(); const moving0 = tickers.length;
    const solved = Object.fromEntries(v.solve.map(([i, s]) => [i, { s }]));
    set.build(scenery, { S: state === 'ok' && S.stage === 'card' && !Object.keys(S.placed).length ? null : S, v, vi, state, solved, tick: (f) => tickers.push({ f, at: clock }) });
    if (tickers.length === moving0) W.mergeStatic(scenery, new Set()); // hareketsiz sahne: az çizim çağrısı
    scenery.position.set(CENTERS[k][0], 0, CENTERS[k][1]); g.add(scenery);
  }
  if (set.actorMove) actorMove = { at: clock, f: (tm) => set.actorMove({ vi, state }, tm), k };
  const shown = S.stage !== 'explore' || S.notes.length >= R.MIN_NOTES;
  for (const it of v.items) {
    const pl = S.placed[it.id];
    if (PEOPLE_ITEMS[it.id] || (!pl && !shown)) continue;
    const m = itemModel(it);
    if (S.hold === it.id) { m.position.set(0, 0.85, 0.75); m.scale.setScalar(it.card ? 0.55 : 0.6); carried = m; player.root.add(m); continue; }
    const p = itemSpot(S, k, v, it.id);
    m.position.set(p.x, p.y, p.z); if (pl && turnable(v, pl, it.id)) m.rotation.y = turnAngle(task, pl.r); g.add(m);
  }
  if (S.stage === 'explore' && S.hold) for (const s of v.spots) { const p = spotPos(k, s), ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 32), W.mat(0xffe28a, { emissive: 0xffa51e, emissiveIntensity: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, (p.y || 0) + 0.08, p.z); ring.userData.pulse = 1; g.add(ring); }
  return g;
}
/** Sahneyi kurallardaki duruma göre yeniden kurar; komşuları işin başına ya da evine gönderir. */
let sceneKey = '';
function syncScene(S) {
  const key = [S.stage, S.k, S.vi, S.hold, S.notes.length >= R.MIN_NOTES, JSON.stringify(S.placed), S.done.length].join('|');
  if (key === sceneKey) return; sceneKey = key;
  for (const g of needGroups.values()) scene.remove(g);
  needGroups.clear(); tickers.length = 0; actorMove = null;
  if (carried) { player.root.remove(carried); carried = null; }
  // Bitmiş işlerin izi kalır (yalnız hayvan, fidan, küçük eşya).
  for (const d of S.done) if (d.k !== S.k) { const g = needScene(d.k, d.vi, 'kept'); needGroups.set(d.k, g); scene.add(g); }
  const active = ['explore', 'result', 'card'].includes(S.stage);
  if (active) { const state = S.stage === 'card' || (S.stage === 'result' && S.result.ok) ? 'ok' : S.stage === 'result' ? 'bad' : 'open'; const g = needScene(S.k, S.vi, state, S); needGroups.set(S.k, g); scene.add(g); }
  const task = C.TASKS[S.k], v = R.variant(S), set = setOf(S.k);
  for (const [id, p] of Object.entries(folk)) {
    const a = active && task.actors.find((x) => x.id === id);
    const item = active && PEOPLE_ITEMS[id] && v.items.find((i) => i.id === id), shown = item && (S.placed[id] || S.notes.length >= R.MIN_NOTES || S.stage !== 'explore');
    if (a) {
      const o = set.actors?.[id], q = o ? local(S.k, o) : spot(S.k, a.x, a.y), ok = S.stage === 'card' || (S.stage === 'result' && S.result.ok);
      p.root.position.set(q.x, 0, q.z); p.root.rotation.y = o ? o[2] : a.x > 55 ? -0.5 : 0.5;
      const art = (ok ? v.good.poses[id] : null) ?? v.actorArt?.[id] ?? a.art;
      p.kid.play(o?.[3] ?? (/uzgun|utanmis|kirgin/.test(art) ? (id === 'deniz' && !ok ? 'sit' : 'sad') : ok && /mutlu|top/.test(art) ? 'cheer' : S.stage === 'result' ? 'sad' : 'idle'));
    } else if (shown) {
      if (S.hold !== id) { const q = itemSpot(S, S.k, v, id); p.root.position.set(q.x, 0, q.z); p.root.rotation.y = 0; p.kid.play('idle'); }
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
const stones = Array.from({ length: R.GOAL }, (_, i) => { const n = i >> 1; const s = i % 2 ? W.box(1.3, 0.2, 0.3, W.mat(0xc58f5c), PLOT.x - 1.5 + (Math.floor(n / 4) % 2) * 0.1, 0.14 + (n % 4) * 0.22, PLOT.z - 0.9 + Math.floor(n / 4) * 0.45, plot) : W.box(0.55, 0.36, 0.45, W.mat(0xbdb6aa), PLOT.x + 0.3 + (n % 4) * 0.6, 0.19 + Math.floor(n / 4) * 0.38, PLOT.z - 0.6, plot); s.visible = false; return s; });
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
let inside = null, fading = 0, goal = null, moving = 0;
const keys = { up: false, down: false, left: false, right: false };
const blocked = (x, z) => {
  if (inside) return Math.abs(x - inside.x0) > 4.4 || z < -3.1 || z > 3.6 || inside.room.solid.some((b) => Math.hypot(x - b.x, z - b.z) < b.r);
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
  const hold = K.S.hold && K.S.stage === 'explore' && !PEOPLE_ITEMS[K.S.hold];
  player.kid.play(moving > 0 ? (hold ? 'holdwalk' : 'run') : hold ? 'hold' : 'idle');
}

// ------------------------------------------------------------ dokunulacak şeyler
const dist = (x, z) => Math.hypot(x - player.root.position.x, z - player.root.position.z);
const seen = (S, id) => S.notes.includes(`s-${id}`);
const nbrPos = (id) => folk[id].root.position;
const HAND = '<i class="mag" aria-hidden="true"><svg viewBox="0 0 24 24" fill="#c5852c"><circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="#c5852c" stroke-width="2"/></svg></i>';
const NEAR = 3.4;
/** Uzaktayken yalnız küçük bir iğne (nesneyi örtmez), yaklaşınca adı yazar. */
const tag = (m, label, icon) => { const near = dist(m.x, m.z) < NEAR; return { ...m, cls: `${m.cls}${near ? '' : ' pin'}`, aria: label, html: near ? `${icon || ''}<span>${esc(label)}</span>` : icon || (/^\d/.test(label) ? `<b>${esc(label)}</b>` : HAND) }; };
function markers(S) {
  const out = [], v = R.variant(S), task = C.TASKS[S.k], set = setOf(S.k), legal = new Set(R.actions(S).map((a) => a.id));
  if (inside) return inside.exit;
  const add = (m) => { if (legal.has(m.id) || m.run) out.push(m); };
  if (S.stage === 'explore') {
    if (!S.hold) for (const l of v.looks) {
      const actor = task.actors.find((a) => a.id === l.id) || task.actors.find((a) => Math.abs(a.x - l.x) < 3 && Math.abs(a.y - l.y) < 26 && a.id !== 'nermin');
      const o = set.looks?.[l.id];
      const q = o ? local(S.k, o) : actor ? spot(S.k, actor.x, actor.y) : spot(S.k, l.x, l.y + 8);
      const person = PERSONS.has(l.id) && folk[l.id];
      const tall = o ? o[2] : actor ? (PERSONS.has(actor.id) ? 2.15 * LOOKS[actor.id].scale : actor.id === 'fidan' ? (l.id === 'govde' ? 1 : l.id === 'toprak' ? 0.1 : 2.6) : 1.5) : l.y > 70 ? 0.1 : 0.9 + Math.max(0, 62 - l.y) * 0.06;
      const px = person && task.actors.some((a) => a.id === l.id) ? person.root.position : q;
      add(tag({ id: `look-${l.id}`, x: px.x, z: px.z, y: tall, cls: `look${seen(S, l.id) ? ' seen' : ''}`, stand: 1.5 }, l.label, MAG));
    }
    if (!S.hold && S.notes.length >= R.MIN_NOTES) for (const id of S.order) {
      if (S.placed[id]) continue;
      const i = v.items.findIndex((x) => x.id === id), p = itemSpot(S, S.k, v, id);
      add(tag({ id: `take-${id}`, x: p.x, z: p.z, y: -0.1, cls: 'item', stand: 0.9, low: i % 2 }, v.items[i].label));
    }
    if (S.hold) for (const s of v.spots) { const p = spotPos(S.k, s); add(tag({ id: `put-${s.id}`, x: p.x, z: p.z, y: (p.y || 0) + 0.45, cls: 'put', stand: 0.9 }, s.label)); }
    if (!S.hold) for (const [id, pl] of Object.entries(S.placed)) {
      const p = itemSpot(S, S.k, v, id), label = v.items.find((i) => i.id === id).label, here = dist(p.x, p.z) < NEAR;
      if (here && turnable(v, pl, id)) add({ id: `turn-${id}`, x: p.x, z: p.z, y: p.y + 1.7, cls: 'put', stand: 1.2, html: `<span>${esc(t('ui.turn', { how: task.turnNames?.[pl.r] ?? '' }))}</span>` });
      add(tag({ id: `take-${id}`, x: p.x, z: p.z, y: p.y + 0.9, cls: 'item', stand: 0.9 }, `${t('ui.takeBack')}: ${label}`));
    }
    if (!task.auto && legal.has('try')) { const p = local(S.k, [0, 1.2, 0.6]); add({ id: 'try', x: p.x, z: p.z, y: 0.6, cls: 'try', stand: 0.6, html: `<span>${esc(task.go || t('ui.try'))}</span>` }); }
  }
  for (const id of R.PEOPLE) { const w = S.wish[id]; if (w && legal.has(`give-${id}`)) { const p = nbrPos(id); add({ id: `give-${id}`, x: p.x, z: p.z, y: 2.3, cls: 'give', html: `${gicon(w.t)}<span>${esc(t('ui.give', { who: NAME[id] }))}</span>`, stand: 1.3 }); } }
  island.fruitTrees.forEach((tr, i) => { if (stock[i].n > 0 && dist(tr.x, tr.z) < 7 && legal.has(`get-${tr.kind}`)) out.push({ id: `get-${tr.kind}`, key: `tree${i}`, x: tr.x, z: tr.z, y: 2.3, cls: 'tree', html: `${gicon(tr.kind)}<span>${esc(t('ui.shake'))}</span>`, stand: 1.4, tree: i }); });
  shells.forEach((s, i) => { if (!s.back && dist(s.x, s.z) < 7 && legal.has('get-shell')) out.push({ id: 'get-shell', key: `shell${i}`, x: s.x, z: s.z, y: 0.5, cls: 'tree', html: `${gicon('shell')}<span>${esc(gname('shell'))}</span>`, stand: 0.3, shell: true }); });
  for (const d of DOORS) if (dist(d.at[0], d.at[1]) < 7) out.push({ id: `door-${d.id}`, x: d.at[0], z: d.at[1], y: 2.2, cls: 'door', html: esc(t(`door.${d.id}`)), run: () => travel(d), stand: 0.2 });
  out.push(...games.markers(S, legal));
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
    if (m.after) { if (K.api.step(m.id)) m.after(); return; }
    if (m.tree !== undefined) { shake(m.tree, clock); return; }
    if (m.shell) return;
    K.api.step(m.id);
  };
  const p = player.root.position, d = Math.hypot(m.x - p.x, m.z - p.z), stand = m.stand ?? 1.2;
  if (m.shell) return walkTo(m.x, m.z, null, 0.3);
  if (d <= stand + 0.9) { goal = null; act(); return; }
  walkTo(m.x + ((p.x - m.x) / d) * stand, m.z + ((p.z - m.z) / d) * stand, act);
}

// ------------------------------------------------------------ odalar
const DOORS = [
  { id: 'shop', x0: 300, at: [2, -12.7], out: [2, -11.6], who: 'nermin', room: null },
  { id: 'dede', x0: 330, at: [-7.4, 0.3], out: [-6.6, 1.5], who: 'dede', room: null, style: 'home' },
  { id: 'school', x0: 360, at: [-15.6, 1.9], out: [-15.4, 3.2], who: 'deniz', room: null, style: 'class' },
];
for (const d of DOORS) {
  d.room = W.buildRoom(scene, d.x0, d.style);
  d.room.root.visible = false;
  d.exit = [{ id: 'exit', x: d.room.exit.x, z: d.room.exit.z, y: 0.6, cls: 'door', html: esc(t('ui.leave')), run: () => travel(null) }];
}
function travel(door) {
  if (fading) return;
  const from = inside;
  fading = 1; goal = null; $('fade').classList.add('on'); play('select');
  setTimeout(() => {
    if (from) from.room.root.visible = false;
    inside = door;
    if (door) { door.room.root.visible = true; player.root.position.set(door.x0, 0, 1.2); } else player.root.position.set(from.out[0], 0, from.out[1]);
    player.root.rotation.y = door ? Math.PI : 0;
    sceneKey = ''; syncScene(K.S);
    if (door && !R.busy(K.S, door.who)) { const n = folk[door.who]; n.root.position.set(door.x0 - 2.4, 0, door.id === 'shop' ? -2.2 : 0.4); n.root.rotation.y = 0.4; say(NAME[door.who], t(`talk.${door.id}`)); }
    snap = true; hud();
    setTimeout(() => { $('fade').classList.remove('on'); fading = 0; }, 80);
  }, 260);
}

// ------------------------------------------------------------ işlerin arasındaki oyun: balık, böcek, dikim, kayıp eşya
const games = makePlay({ THREE, W, scene, player, K, R, t, esc, dist, gicon, play: (n) => play(n), toast: (x) => toast(x), say: (w, x) => say(w, x), NAME, folk, island, clock: () => clock, moving: () => moving > 0 });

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
  // Başlık üç satıra taşarsa altındaki konuşma kutusu da aşağı iner.
  $('say').style.top = innerWidth > 900 ? `${Math.max(80, document.querySelector('.brand').getBoundingClientRect().bottom - $('app').getBoundingClientRect().top + 8)}px` : '';
  let text = '';
  if (active) {
    if (S.say?.from === 'hint') text = S.say.id;
    else if (S.hold) text = t('fb.hold', { item: v.items.find((i) => i.id === S.hold).label });
    else if (S.notes.length >= R.MIN_NOTES) text = !task.auto && Object.keys(S.placed).length ? t('fb.try', { go: task.go || t('ui.try') }) : t('fb.items');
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
    out.innerHTML = `${ART.has(art) ? portrait(art) : ''}<div><h3>${esc(t('card.head', { word: c.word }))}</h3>${c.def ? `<p>“${esc(c.def)}” <small>${esc(t('card.src'))}</small></p>` : ''}<p class="why"><small>${esc(t('card.ours'))}</small> ${esc(c.ours)}</p><button type="button" class="big" data-ga-action="map">${esc(t('ui.stone'))}</button></div>`;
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
  el.innerHTML = `<header>${a && ART.has(v.actorArt?.[a.id] ?? a.art) && PERSONS.has(a.id) ? portrait(v.actorArt?.[a.id] ?? a.art) : ''}<b>${esc(l.label)}</b><button type="button" id="shut" aria-label="${esc(t('ui.close'))}">✕</button></header><p data-ga-feedback data-ga-confirmed="${esc(lastAction)}">${esc(line)}</p>`;
  for (const q of l.asks) { const b = document.createElement('button'); b.type = 'button'; b.className = `ask${S.notes.includes(`a-${q.id}`) ? ' asked' : ''}`; b.dataset.gaAction = `ask-${q.id}`; b.textContent = q.q; el.append(b); }
  el.hidden = false;
}
function finish(S) {
  $('end-title').textContent = t('ending.won', { name: childName ? ` ${childName}` : '' });
  $('end-sum').textContent = t('ending.sum', { n: S.done.length, clean: S.count.independent });
  $('album').replaceChildren(...S.done.map((d) => { const task = C.TASKS[d.k], v = task.variants[d.vi], a = task.actors[0], li = document.createElement('li'); const art = v.good.poses[a.id] ?? a.art; li.innerHTML = `${ART.has(art) ? portrait(art) : ART.has(a.art) ? portrait(a.art) : '<i class="star" aria-hidden="true">★</i>'}<b>${esc(task.card.word)}</b><span>${esc(task.title)}</span>`; return li; }));
  over(true);
}
/** Bitiş albümü açıkken arkadaki düğmeler gizlenir. */
const over = (on) => { $('end').hidden = !on; $('app').classList.toggle('over', on); };

// ------------------------------------------------------------ eylemden sonra
const relay = (events) => { for (const ev of events || []) bridge.emit(ev.type, ev.payload); };
let saveTimer = null;
function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
// Yeni oyunda ya da geri yüklemede eski dilek saatleri silinir.
let wishAt = {}, wishFor = null;
// Dilekler yalnız gerçek dokunuştan sonra kendiliğinden gelir; araçla (API) oynatımda sıra bozulmaz.
let touched = false;
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { touched = true; }, { capture: true });
function onStep(action) {
  const S = K.S, id = action.id, rest = id.slice(id.indexOf('-') + 1);
  if (!['get', 'wish', 'plant', 'water', 'find', 'return', 'bug'].includes(action.type)) { lastAction = id; started = true; $('start').hidden = true; }
  if (action.type === 'look') play('reveal');
  else if (action.type === 'ask') play('select');
  else if (action.type === 'take' || action.type === 'get') { play('pop'); if (action.type === 'get') toast(t('toast.got', { what: gname(rest) })); }
  else if (action.type === 'put') play('drop');
  else if (action.type === 'hint') play('hint');
  else if (action.type === 'give') { play('level-complete'); folk[rest].kid.play('cheer'); setTimeout(() => folk[rest].kid.play('idle'), 2400); say(NAME[rest], t(`thanks.${rest}`)); toast(t('toast.helped', { who: NAME[rest] })); wishAt[rest] = clock + 14; }
  else if (action.type === 'map') { play('correct'); toast(t('toast.stone')); }
  relay(S.events);
  if (action.type === 'turn') play('select');
  else if (action.type === 'drop') play('pop');
  else games.onStep(action);
  if (S.stage === 'result' && (action.type === 'put' || action.type === 'try')) play(S.result.ok ? 'correct' : 'try-again');
  if (action.type === 'map') { K.api.step('go'); return; }
  if (action.type === 'go' && S.stage === 'explore') toast(t('toast.next', { place: C.TASKS[S.k].place }));
  syncScene(S); hud(); save();
  if (S.stage === 'done' && rise < 0) { rise = 0; goal = null; if (inside) travel(null); play('level-complete'); toast(t('toast.raise')); for (const [i, id2] of Object.keys(folk).entries()) { folk[id2].root.position.set(PLOT.x - 6 + i * 2, 0, PLOT.z - 3.6 - (i % 2) * 0.5); folk[id2].root.rotation.y = 0; folk[id2].kid.play('cheer'); } player.root.position.set(PLOT.x, 0, PLOT.z - 5.6); player.root.rotation.y = 0; bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length }); setTimeout(() => finish(K.S), reduced ? 300 : 5200); }
}
K.on((ev, action) => { if (ev === 'step') onStep(action); else { if (K.S.stones || K.S.notes.length) { started = true; $('start').hidden = true; } sceneKey = ''; rise = K.S.stage === 'done' ? 9 : -1; syncScene(K.S); hud(); if (K.S.stage === 'done') finish(K.S); } });

// ------------------------------------------------------------ dokunma, tuşlar
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ga-restart]')) { over(false); player.root.position.set(-4.4, 0, 5.4); K.api.reset(Number(params.get('seed')) || 1); relay(K.S.events); save(); return; }
  if (e.target.closest('#keep')) { over(false); return; }
  if (e.target.closest('#start-go')) { begin(); return; }
  if (e.target.closest('#shut')) { $('bubble').hidden = true; $('say').hidden = !$('feedback').textContent; return; }
  const chip = e.target.closest('[data-nbr]');
  if (chip) { begin(); if (inside) return travel(null); const p = nbrPos(chip.dataset.nbr); walkTo(p.x + 1.2, p.z + 0.6); return; }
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
let drawn = 0, snap = true, clock = 0, last = performance.now(), frames = [];
const cam = new THREE.Vector3(), aim = new THREE.Vector3(), look = new THREE.Vector3(), v3 = new THREE.Vector3();
const marks = new Map();
function drawMarkers() {
  const S = K.S, W0 = canvas.clientWidth, H0 = canvas.clientHeight, list = $('end').hidden && !fading ? markers(S) : [];
  const keep = new Set(), placed = [];
  for (const id of ['say', 'bubble', 'outcome', 'start', 'wishes', 'side', 'pad', 'act', 'pocket', 'drop', 'sound-caption', 'banter']) { const el = $(id); if (el && !el.hidden) placed.push(el.getBoundingClientRect()); }
  near = null; let nearD = 2.6;
  for (const m of list) {
    const d = dist(m.x, m.z);
    if (d > 13) continue;
    if (d < nearD && !(m.cls === 'look seen')) { nearD = d; near = m; }
    v3.set(m.x, m.y, m.z).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.06 || v3.y < -1.04) continue; // görünmeyen şeyin etiketi de görünmez
    const key = m.key || m.id;
    let el = marks.get(key);
    if (!el) { el = document.createElement('button'); el.type = 'button'; marks.set(key, el); $('marks').append(el); }
    el.m = m; el.dataset.id = m.id; keep.add(key);
    const cls = `mk ${m.cls}`, html = m.html;
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
    if (m.aria) el.setAttribute('aria-label', m.aria); else el.removeAttribute('aria-label');
    if (el.className.replace(' cue', '') !== cls) el.className = cls;
    if (m.run) delete el.dataset.gaAction; else el.dataset.gaAction = m.id;
    const w = el.offsetWidth, h = el.offsetHeight;
    let x = Math.max(w / 2 + 6, Math.min(W0 - w / 2 - 6, ((v3.x + 1) / 2) * W0)), y = Math.max(70 + h / 2, Math.min(H0 - h / 2 - 8, ((1 - v3.y) / 2) * H0 + (m.low ? h + 4 : 0)));
    // Etiketler birbirini ve panelleri örtmesin: aşağı, yukarı ya da yana kaydır.
    const free = (px, py) => !placed.some((o) => px - w / 2 < o.right + 3 && px + w / 2 > o.left - 3 && py - h / 2 < o.bottom + 3 && py + h / 2 > o.top - 3) && px - w / 2 > 4 && px + w / 2 < W0 - 4 && py - h / 2 > 66 && py + h / 2 < H0 - 4;
    if (!free(x, y)) { search: for (let r = 1; r <= 6; r++) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const px = x + dx * r * Math.max(w * 0.45, 56), py = y + dy * r * (h * 0.6); if (free(px, py)) { x = px; y = py; break search; } } }
    // Yürüme düğmelerinin altında kalacaksa etiket hiç gösterilmez: çocuk yaklaşınca yerinde görünür.
    const under = [$('pad'), $('act')].some((o) => { const r = o.getBoundingClientRect(); return x - w / 2 < r.right && x + w / 2 > r.left && y - h / 2 < r.bottom && y + h / 2 > r.top; });
    el.style.visibility = under ? 'hidden' : '';
    if (under) continue;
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
  $('act').textContent = !near ? '●' : near.id.startsWith('look') ? t('act.look') : near.id.startsWith('take') ? t('act.take') : near.id.startsWith('put') ? t('act.put') : near.id.startsWith('give') ? t('act.give') : near.id === 'try' ? t('act.try') : near.id.startsWith('turn') ? t('act.turn') : near.act ? near.act : near.tree !== undefined ? t('act.shake') : near.run ? t('act.go') : '●';
  $('act').classList.toggle('ready', !!near);
}
function frame(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; clock += dt;
  const S = K.S;
  step(dt, clock);
  const p = player.root.position;
  player.kid.update(dt);
  for (const f of Object.values(folk)) f.kid.update(dt);
  island.update(clock, dt);
  for (const k of tickers) k.f(clock - k.at);
  if (actorMove) { const m = actorMove.f(clock - actorMove.at); if (m) { const c = CENTERS[actorMove.k], f = folk[m.id]; f.root.position.set(c[0] + m.x, m.y || 0, c[1] + m.z); f.root.rotation.y = m.ry; f.kid.play(m.pose); } }
  // Götürülen komşu arkadan yürür.
  if (S.stage === 'explore' && PEOPLE_ITEMS[S.hold]) { const f = folk[S.hold].root.position, dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz); if (d > 1.3) { const s = Math.min(d - 1.3, 6 * dt); f.x += (dx / d) * s; f.z += (dz / d) * s; if (d > 9) { f.x = p.x; f.z = p.z + 1.3; } folk[S.hold].root.rotation.y = Math.atan2(dx, dz); folk[S.hold].kid.play('walk'); } else folk[S.hold].kid.play('idle'); }
  for (const f of Object.values(folk)) f.root.visible = Math.hypot(f.root.position.x - p.x, f.root.position.z - p.z) < 22;
  games.update(clock, dt);
  ambience.update(moving > 0);
  island.see(camera.position, p);
  for (const g of needGroups.values()) g.traverse((o) => { if (o.userData.pulse) o.scale.setScalar(1 + 0.08 * Math.sin(clock * 4)); });
  if (inside) { inside.room.ring.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(clock * 4); if (!fading && dist(inside.room.exit.x, inside.room.exit.z) < 0.6 && moving > 0) travel(null); }
  else if (!fading && moving > 0) for (const d of DOORS) if (dist(d.at[0], d.at[1]) < 0.7) travel(d);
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
  if (S !== wishFor) { wishFor = S; wishAt = {}; }
  if (touched && S.stage !== 'done') for (const id of R.PEOPLE) if (!S.wish[id] && !R.busy(S, id)) { wishAt[id] ??= clock + 14; if (clock > wishAt[id]) { delete wishAt[id]; K.api.step(`wish-${id}`); } }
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
  const u = 0.5 - 0.5 * Math.cos((clock / 240) * Math.PI * 2), dusk = Math.max(rise >= 0 ? Math.min(1, rise) : 0, (u - 0.45) / 0.55, 0);
  sky(dusk);
  sun.color.setHex(0xfff0cc).lerp(SUNSET, dusk); sun.intensity = 2.1 - dusk * 0.35; hemi.intensity = 1.5 - dusk * 0.2;
  for (const l of island.lamps) l.emissiveIntensity = 0.15 + dusk * 1.6;
  sun.position.set(p.x - 9, 18, p.z + 9); sun.target.position.copy(p);
  // Kamera: arkadan ve yukarıdan, yumuşak takip.
  const show = rise >= 0 && rise < 2.4;
  if (inside) { const x0 = inside.x0; cam.set(x0 + (p.x - x0) * 0.4, 5.2, p.z * 0.4 + 7.4); aim.set(x0 + (p.x - x0) * 0.5, 1, p.z * 0.3 - 0.8); }
  else if (show) { cam.set(PLOT.x, 5.5, PLOT.z - 15); aim.set(PLOT.x, 3, PLOT.z); }
  else if (S.stage === 'result' || S.stage === 'card') { const c = CENTERS[S.k]; cam.set(c[0], 4.6, c[1] + 9.6); aim.set(c[0], -0.9, c[1]); } // sonuç, panelin üstünde görünsün
  else { cam.set(p.x, p.y + 6, p.z + 9.9); aim.set(p.x, p.y + 1.1, p.z - 2.6); }
  if (snap) { camera.position.copy(cam); look.copy(aim); snap = false; } else { const k = 1 - Math.pow(0.002, dt); camera.position.lerp(cam, k); look.lerp(aim, k); }
  camera.lookAt(look);
  camera.updateMatrixWorld();
  // Yazılımla çizimde her üç kareden biri çizilir; dokunuşlar beklemede kalmaz.
  if (!soft || (drawn++ % 3) === 0) renderer.render(scene, camera);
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
  where: (id) => { const S = K.S, v = R.variant(S), rest = id.slice(id.indexOf('-') + 1); if (id.startsWith('put-')) { const p = spotPos(S.k, v.spots.find((x) => x.id === rest)); return [p.x, p.z + 1]; } if (id.startsWith('turn-') || id.startsWith('take-')) { const p = itemSpot(S, S.k, v, rest); return [p.x, p.z + 1]; } return [CENTERS[S.k][0], CENTERS[S.k][1] + (id === 'try' ? 1.8 : 2.2)]; },
  sound: () => ambience.running,
  frames: () => { const a = [...frames].sort((x, y) => x - y); return { n: a.length, p50: a[a.length >> 1], p95: a[Math.floor(a.length * 0.95)], tris: renderer.info.render.triangles, calls: renderer.info.render.calls }; },
  resetFrames: () => { frames = []; },
  figures: () => Object.entries({ player, ...folk }).map(([k, p]) => ({ k, up: p.kid.upright(new THREE.Vector3()), pose: p.kid.pose().name, torso: p.kid.pose().torso, at: [p.root.position.x, p.root.position.z] })),
  get pos() { return { x: player.root.position.x, z: player.root.position.z, inside }; },
  walking: () => !!goal || fading > 0,
  walkTo: (x, z) => { begin(); walkTo(x, z); },
};
greet(); resize(); syncScene(K.S); hud();
requestAnimationFrame(frame);
document.documentElement.dataset.ready = '1';
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
bridge.emit('level_started', { levelId: R.LEVELS[K.S.k].id, phase: R.LEVELS[K.S.k].phase });
