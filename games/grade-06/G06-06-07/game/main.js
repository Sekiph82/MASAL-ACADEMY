// İyilik Şehri — 3B görünüm: yürüme, kamera, toplama, komşular, ihtiyaçlar, oda, İmece evi. Kurallar rules.js'te, metinler content.js'te.
// Oynayış düzeni mintdotgg/mint-playground “boulder-cove” (MIT, 6d6f979d) örneğinden uyarlandı; lisans: THIRD_PARTY/.
import * as THREE from './assets/three/three.module.js';
import * as ERA from './era-graphics.js';
import { makeKid } from './kid.js';
import * as W from './world.js';
import { SPOTS, itemModel, signModel } from './sets.js';
import * as G from './grafik.js';
import { makeHands, ringHtml, WORD } from './hands.js';
import { makePlay } from './play.js';
const CPU = { willReadFrequently: true }; // GPU sıfırlanınca doku tuvalleri silinmesin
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
// Çocuğun ses seçimi saklanır: yeniden açılışta da, kabuk “init” gönderince de geçerli kalır.
const kept = (() => { try { return localStorage.getItem('G06-06-07-mute'); } catch { return null; } })();
const keep = (v) => { try { localStorage.setItem('G06-06-07-mute', v ? '1' : '0'); } catch { /* depo kapalıysa yalnız bu oturum */ } };
let muted = params.has('mute') || (window.__preMute ?? kept === '1'), choice = window.__preMute ?? (kept === null ? null : kept === '1'), audio = null;
if (window.__preMute !== undefined) keep(window.__preMute);
const loaded = (v) => { $('load-bar').value = v; };
loaded(60);
fetch('assets/audio/audio-manifest.json').then((r) => r.json()).then((manifest) => { audio = window.MasalAudio.create({ base: 'assets/audio/', manifest, muted, captionEl: null }); }).catch(() => {}); // ses altyazısı kutusu bir şey anlatmıyordu
const ambience = makeAmbience();
let captionT = 0;
// Ses altyazısı kısa süre görünür, sonra silinir.
const play = (n) => { audio?.play(n); clearTimeout(captionT); captionT = setTimeout(() => { $('sound-caption').textContent = ''; }, 2500); };
addEventListener('pointerdown', () => ambience.start());
addEventListener('keydown', () => ambience.start());
const syncMute = () => { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); ambience.setMuted(muted); };
$('mute').addEventListener('click', () => { muted = !muted; choice = muted; keep(muted); syncMute(); });
window.__mute = (v) => { muted = choice = v; keep(v); syncMute(); };
syncMute();

// ------------------------------------------------------------ sahne
const canvas = $('view');
// Yazılımla çizen (GPU'suz) ortamda gölge ve keskinlik kapatılır; oyun yine oynanır.
const soft = (() => { const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return true; const d = gl.getExtension('WEBGL_debug_renderer_info'), name = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ''; gl.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|llvmpipe|software/i.test(name); })();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !soft, powerPreference: 'high-performance' });
const quality = { quality: 'HIGH', reducedMotion: reduced };
ERA.configureRenderer(THREE, renderer, quality);
renderer.setPixelRatio(soft ? 0.5 : Math.min(devicePixelRatio, 1.5));
renderer.localClippingEnabled = true; // gizlenen tacın dalları kesilir
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = !soft; renderer.shadowMap.type = THREE.PCFShadowMap;
// Gölge haritası her karede değil, üç karede bir yenilenir (gölge düşüren şeyler durağan ya da çok yavaş).
renderer.shadowMap.autoUpdate = false;
G.grade();
if (reduced) G.U.wind.value = 0;
const scene = new THREE.Scene();
scene.background = null;
scene.fog = new THREE.Fog(0xaee3f5, 46, 172);
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 420);
// Gökyüzü: gündüz mavi; akşama doğru altın sarısı ufuk, turuncu ve gül rengi tepe.
const skyCanvas = document.createElement('canvas'); skyCanvas.width = 4; skyCanvas.height = 128;
const skyTex = new THREE.CanvasTexture(skyCanvas); skyTex.colorSpace = THREE.SRGBColorSpace;
const WARM = new THREE.Color(0xc98a2e);
const DAY = [0x7fc4ee, 0xaee3f5, 0xd6f1f8], EVE = [0x8a5fa0, 0xf5824a, 0xffd27a], SUNSET = new THREE.Color(0xffb056);
let skyAt = -1;
function sky(dusk) {
  if (Math.abs(dusk - skyAt) < 0.02) return;
  skyAt = dusk;
  const c = skyCanvas.getContext('2d', CPU), g = c.createLinearGradient(0, 0, 0, 128);
  DAY.forEach((d, i) => g.addColorStop([0, 0.13, 0.26][i], `#${new THREE.Color(d).lerp(new THREE.Color(EVE[i]), dusk).getHexString()}`));
  c.fillStyle = g; c.fillRect(0, 0, 4, 128); skyTex.needsUpdate = true;
  scene.fog.color.setHex(DAY[1]).lerp(new THREE.Color(0xf7a866), dusk);
}
const hemi = new THREE.HemisphereLight(0xfff4d9, 0x55724a, 0.95); scene.add(hemi);
// Ortam ışığı ve yansıma: kodla üretilen gündüz ve akşam gökyüzü.
const env = G.environment(renderer);
scene.environment = env.day; scene.environmentIntensity = 0.45;
// Grafik bağlamı düşerse (bellek darlığı, sürücü sıfırlanması) geri gelince dokular ve ortam ışığı yeniden kurulur.
const glLog = { lost: 0, restored: 0 };
$('view').addEventListener('webglcontextlost', (e) => { e.preventDefault(); glLog.lost++; });
$('view').addEventListener('webglcontextrestored', () => {
  glLog.restored++;
  const fresh = G.environment(renderer); env.day = fresh.day; env.eve = fresh.eve; scene.environment = env.day;
  scene.traverse((o) => { for (const m of [o.material].flat()) if (m) { for (const v of Object.values(m)) if (v?.isTexture && !v.isRenderTargetTexture) v.needsUpdate = true; m.needsUpdate = true; } });
  if (scene.background?.isTexture) scene.background.needsUpdate = true;
  renderer.shadowMap.needsUpdate = true;
});
const sun = new THREE.DirectionalLight(0xfff0cc, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3.5;
scene.add(sun, sun.target);
scene.background = skyTex; sky(0);
const island = W.buildIsland(scene, Object.values(SPOTS).map((x) => x.c), [{ x: SPOTS.gazi.c[0], z: SPOTS.gazi.c[1] - 1.2, w: 10.6, d: 5.8 }], [[3.4, -11.2], [-9.6, 4.2], [-12.2, 11.4], [7.6, 10.6], [18.6, -4.2], [17.6, -10.6], [-9.4, -7.6], [-2, 28]]);
// Canlılık: polen, ateş böceği, baca dumanı, su serpintisi, lamba parıltısı, ayak izi, yıldız serpintisi.
const lampGlow = G.halos(scene, island.lamps.map((l) => l.userData.at));
const pollen = G.particles({ count: 90, color: 0xfff2c4, size: 0.055, mode: 'drift', opacity: 0.8 });
const fireflies = G.particles({ count: 60, color: 0xd8ff7a, size: 0.13, mode: 'drift', opacity: 0, additive: true });
const smoke = G.particles({ count: 84, color: 0xf2efe8, size: 0.42, mode: 'smoke', opacity: 0.5, origins: W.CHIMNEYS });
const spray = G.particles({ count: 70, color: 0xeafcff, size: 0.11, mode: 'spray', origins: [...island.bow, [island.fountain[0], 1.75, island.fountain[1]]] });
if (!reduced && !soft) scene.add(pollen, fireflies, smoke, spray);
const prints = G.footprints(scene), stars = G.burst(scene);

// ------------------------------------------------------------ kişiler
const skin = 0xf0bf94;
const LOOKS = {
  player: { skin, hairColor: 0x3b2416, hair: 'short', shirt: 0xf2a23c, shorts: 0x2f6f8f, socks: 0xffffff, shoes: 0xd9534a, scale: 1.12, bag: 0x3f8f86, pockets: true },
  nermin: { skin: 0xecb88e, hairColor: 0x4a2c1d, hair: 'hijab', scarf: 0x3f8f86, girl: true, shirt: 0xc8566a, shorts: 0x7a4a6a, skirt: 0x7a4a6a, sleeve: 0xc8566a, socks: 0x5a4a5a, shoes: 0x6b4a3a, scale: 1.48, broad: 1.05, buttons: 0xf2d8c0 },
  dede: { skin: 0xe6b288, hairColor: 0xd9d6cf, hair: 'crop', moustache: 0xe8e4da, glasses: true, shirt: 0x6f8f62, shorts: 0x5a5560, legs: 0x5a5560, socks: 0x5a5560, sleeve: 0x6f8f62, shoes: 0x4a3326, scale: 1.5, broad: 1.09, buttons: 0xf2e6c8, pockets: true },
  deniz: { skin: 0xf3c7a0, hairColor: 0x5a3418, hair: 'curly', shirt: 0x5a8fd6, shorts: 0x394a66, socks: 0xffffff, shoes: 0x2f9f8f, scale: 1.08 },
  leyla: { skin: 0xf0c49c, hairColor: 0x2b1a12, hair: 'ponytail', girl: true, shirt: 0xf2c14e, shorts: 0x3f6f8f, skirt: 0x3f6f8f, sleeve: 0xf2c14e, socks: 0x3f4f6a, shoes: 0x6b4a3a, scale: 1.44 },
  hasan: { skin: 0xd9a67e, hairColor: 0x2e2018, hair: 'crop', moustache: 0x3a2a1e, shirt: 0xa5684a, shorts: 0x4a4038, legs: 0x4a4038, socks: 0x4a4038, sleeve: 0xe9e0cf, shoes: 0x3a2a20, scale: 1.5, broad: 1.12, buttons: 0x3a2a20, pockets: true },
  kemal: { skin: 0xe2ae86, hairColor: 0xf1efe9, hair: 'short', moustache: 0xf1efe9, shirt: 0x40618a, shorts: 0x4f5560, legs: 0x4f5560, socks: 0x4f5560, sleeve: 0x40618a, shoes: 0x2f2620, scale: 1.46, broad: 1.09, buttons: 0xdfe6f0, pockets: true },
  sevim: { skin: 0xebb99a, hairColor: 0xe4e1dc, hair: 'bun', girl: true, glasses: true, shirt: 0x8a6bb0, shorts: 0x4f4a6a, skirt: 0x4f4a6a, sleeve: 0x8a6bb0, socks: 0x4f4a6a, shoes: 0x4a3326, scale: 1.4 },
};
const NAME = { nermin: 'Nermin Abla', dede: 'Rafet Dede', deniz: 'Deniz', sevim: 'Sevim Hanım', leyla: 'Leyla Abla', hasan: 'Hasan Usta', kemal: 'Kemal Amca' };
const HOME = { nermin: [3.4, -11.2, -0.3], dede: [-9.6, 4.2, 0.6], deniz: [-12.2, 11.4, 1.9], sevim: [7.6, 10.6, -2.6], leyla: [18.6, -4.2, -0.8], hasan: [17.6, -10.6, -0.4], kemal: [-9.4, -7.6, 0.5] };
// Karakterler gölge haritasına girmez (üçgen bütçesi); ayaklarının altında yumuşak bir leke durur.
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: G.softShadow(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
const person = (key, parent) => { const kid = makeKid({ ...LOOKS[key], low: key !== 'player' }); kid.root.traverse((o) => { o.castShadow = false; }); const b = blob.clone(); b.position.y = 0.04; kid.root.add(b); parent.add(kid.root); return { key, kid, root: kid.root, face: 0 }; };
const player = person('player', scene);
player.root.position.set(-0.8, 0, 3.6); player.root.rotation.y = Math.PI * 0.85;
const folk = Object.fromEntries(Object.keys(HOME).map((k) => { const p = person(k, scene); p.root.position.set(HOME[k][0], 0, HOME[k][1]); p.root.rotation.y = HOME[k][2]; return [k, p]; }));
// Sevim Hanım tekerlekli sandalye kullanır: her yerde sandalyesindedir.
{
  const c = new THREE.Group(), dark = W.mat(0x3f4a55), seat = W.mat(0x8a6bb0);
  W.box(0.62, 0.07, 0.6, seat, 0, 0.44, -0.04, c); W.box(0.62, 0.6, 0.07, seat, 0, 0.78, -0.36, c);
  for (const x of [-0.4, 0.4]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 22), dark); w.rotation.y = Math.PI / 2; w.position.set(x, 0.4, -0.08); c.add(w); W.cyl(0.02, 0.02, 0.7, dark, x, 0.4, -0.08, c, 5); W.cyl(0.09, 0.09, 0.07, dark, x * 0.85, 0.09, 0.42, c, 10).rotation.z = Math.PI / 2; }
  folk.sevim.root.add(c);
  const play0 = folk.sevim.kid.play; folk.sevim.kid.play = (n) => play0(n === 'reach' ? 'reach' : 'wheel'); folk.sevim.kid.play();
}

// ------------------------------------------------------------ simgeler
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
/** İş merkezine göre [dx, dz] → ada konumu. */
const local = (k, p) => ({ x: CENTERS[k][0] + p[0], z: CENTERS[k][1] + p[1] });
const PERSONS = new Set(Object.keys(HOME));
/** Komşuların güler yüzlü resmi (balon, kart, albüm): adadaki üç boyutlu kişinin kendisinden, açılışta bir kez çizilir. */
const FACE = (() => {
  const out = {}, cv = renderer.domElement, studio = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 20), v = new THREE.Vector3();
  studio.background = new THREE.Color(0xfbe7c6); studio.environment = env.day; studio.environmentIntensity = 0.5;
  const key = new THREE.DirectionalLight(0xfff0cc, 1.7); key.position.set(1.5, 3, 4); studio.add(key, new THREE.HemisphereLight(0xfff4d9, 0x8a7a5a, 1.1));
  renderer.setSize(192, 192, false);
  for (const id of Object.keys(HOME)) {
    const kid = makeKid({ ...LOOKS[id] }); studio.add(kid.root); kid.play('smile'); kid.update(0.016, true); kid.root.updateMatrixWorld(true);
    const top = new THREE.Box3().setFromObject(kid.root).max.y, y = top - 0.24 * LOOKS[id].scale;
    cam.position.set(0.22, y + 0.05, 1.5 * LOOKS[id].scale); cam.lookAt(v.set(0, y, 0));
    renderer.render(studio, cam); out[id] = cv.toDataURL('image/png');
    studio.remove(kid.root); kid.root.traverse((o) => o.geometry?.dispose());
  }
  return out;
})();
const actorsOf = (task, v) => [...(task.actors || []), ...(v.actors || [])];
/** Bir şeyin yeri: komşunun yanı ya da işe göre ölçü. */
const posOf = (k, o) => (o.who ? { x: folk[o.who].root.position.x, z: folk[o.who].root.position.z } : local(k, o.at));
const needGroups = new Map();
const tickers = [];
let carried = null;
const shownBy = (p, did) => (!p.from || [].concat(p.from).some((d) => did.includes(d))) && !(p.until && [].concat(p.until).some((d) => did.includes(d)));
/** İşin adadaki görüntüsü: eylemler dünyayı değiştirir; bitmiş işler değişmiş hâliyle kalır. */
function needScene(k, vi, S) {
  const task = C.TASKS[k], v = task.variants[vi], g = new THREE.Group();
  // Bitmiş işte tanığın yolu yapılmış sayılır.
  const did = S ? S.did : v.ways[0].need.map((n) => [].concat(n)[0]);
  g.userData.boxes = [];
  const place = (model, at, o = {}) => {
    const m = itemModel(model, (f) => S && tickers.push({ f, at: clock })), q = local(k, at);
    m.position.set(q.x, o.y || 0, q.z); if (o.s) m.scale.setScalar(o.s); if (o.ry) m.rotation.y = o.ry; g.add(m);
    // Küçük şeylerin kutusu: halka ve etiketler üstlerine konmaz (ev, zemin gibi büyükler sayılmaz).
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
    if (S && Math.max(size.x, size.y, size.z) < 3.2) g.userData.boxes.push(box);
    return m;
  };
  for (const p of v.props || []) if (shownBy(p, did) && (S || (p.from && !p.once))) place(p.model, p.at, p);
  for (const s of v.signs || []) {
    const hit = Object.keys(s.done).find((d) => did.includes(d)), lines = hit ? s.done[hit] : S && s.base;
    if (!lines) continue;
    const m = signModel(lines[0], lines[1], s.y), q = local(k, s.at); m.position.set(q.x, 0, q.z); g.add(m);
    g.userData.boxes.push(new THREE.Box3(new THREE.Vector3(q.x - 1.05, s.y - 0.55, q.z - 0.1), new THREE.Vector3(q.x + 1.05, s.y + 0.55, q.z + 0.1)));
  }
  if (!S) return g;
  for (const th of v.things) {
    if (S.hold === th.id) {
      if (th.person) continue;
      const m = itemModel(th.model); m.position.set(0, 0.8, 0.75); m.scale.setScalar(0.85); carried = m; player.root.add(m); continue;
    }
    if (!th.given && !th.person && !(th.id in S.placed)) G.rim(place(th.model, th.at));
  }
  // Konan nesne konduğu yerde durur (bırakılan eylem onu saklamadıysa).
  for (const [id, d] of Object.entries(S.placed)) {
    const deed = v.deeds.find((x) => x.id === d), th = v.things.find((x) => x.id === id);
    if (deed.hide || !deed.at || th.person) continue;
    const q = local(k, deed.at); const m = itemModel(th.model); m.position.set(q.x, deed.y || 0.05, q.z); g.add(m);
  }
  // Sahnenin kımıldamayan parçaları tek ağlarda toplanır (çizim çağrısı azalır).
  W.mergeStatic(g, new Set(g.children.filter((c) => c.userData.live)));
  return g;
}
/** Sahneyi kurallardaki duruma göre yeniden kurar; komşuları işin başına ya da evine gönderir. */
let sceneKey = '';
function syncScene(S) {
  const key = [S.stage, S.why, S.k, S.vi, S.hold, S.did.join(), S.done.length].join('|');
  if (key === sceneKey) return; sceneKey = key;
  for (const g of needGroups.values()) { scene.remove(g); g.traverse((o) => o.geometry?.dispose()); }
  needGroups.clear(); tickers.length = 0;
  if (carried) { player.root.remove(carried); carried = null; }
  // Bitmiş işin izi, süren işin yerine taşmıyorsa görünür.
  for (const d of S.done) if (d.k !== S.k && Math.hypot(CENTERS[d.k][0] - CENTERS[S.k][0], CENTERS[d.k][1] - CENTERS[S.k][1]) > 10) { const g = needScene(d.k, d.vi); needGroups.set(d.k, g); scene.add(g); }
  const active = ['explore', 'result', 'card'].includes(S.stage);
  if (active) { const g = needScene(S.k, S.vi, S); needGroups.set(S.k, g); scene.add(g); }
  const task = C.TASKS[S.k], v = R.variant(S), ok = S.stage === 'card' || (S.stage === 'result' && S.result.ok);
  const cast = active ? Object.fromEntries(actorsOf(task, v).map((a) => [a.id, a])) : {};
  for (const [id, p] of Object.entries(folk)) {
    const a = cast[id], item = active && v.things.find((t) => t.person === id);
    if (item) {
      if (S.hold !== item.id) { const deed = v.deeds.find((d) => d.id === S.placed[item.id]), q = local(S.k, deed?.at || item.at); p.root.position.set(q.x, 0, q.z); p.root.rotation.y = 0; p.kid.play(ok ? 'cheer' : 'idle'); }
    } else if (a) {
      const q = local(S.k, a.at); p.root.position.set(q.x, 0, q.z); p.root.rotation.y = a.ry;
      p.kid.play(ok ? v.good.poses[id] || 'idle' : S.stage === 'result' ? 'sad' : a.pose || 'idle');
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
W.mergeStatic(myHouse, new Set());
for (const s of stones) s.castShadow = false;
myHouse.visible = false;
const plotBlock = { x: PLOT.x, z: PLOT.z, r: 0 }; island.solid.push(plotBlock);
let rise = -1;
const fireworks = [];
function firework(now) {
  const n = 70, pos = new Float32Array(n * 3), vel = [], c = new THREE.Color().setHSL(Math.random(), 0.9, 0.62);
  const x = PLOT.x + (Math.random() - 0.5) * 9, y = 6 + Math.random() * 3, z = PLOT.z - 5;
  for (let i = 0; i < n; i++) { pos.set([x, y, z], i * 3); const v = new THREE.Vector3().randomDirection().multiplyScalar(2.5 + Math.random() * 2); vel.push(v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: 0.3, map: G.dot(), transparent: true, depthWrite: false })); scene.add(p); fireworks.push({ p, vel, at: now });
}

// ------------------------------------------------------------ yürüme
let inside = null, fading = 0, goal = null, moving = 0;
// Bekleme: o yerde gerçekten durmak gerekir; yürüyünce bozulur.
let dwell = null;
const dwellRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 8, 40), W.mat(0xffe28a, { emissive: 0xffa51e, emissiveIntensity: 0.9 }));
dwellRing.rotation.x = Math.PI / 2; dwellRing.visible = false; scene.add(dwellRing);
const keys = { up: false, down: false, left: false, right: false };
// Dere geçişi: köprüden uzakta iki kıyıda birer sal.
const RAFT = [[W.RIVER.x0 - 0.9, W.RIVER.z + 7], [W.RIVER.x1 + 0.9, W.RIVER.z + 7]];
const raft = new THREE.Group(); scene.add(raft);
for (let i = 0; i < 5; i++) W.box(1.5, 0.12, 0.24, W.mat(0xb9804f), 0, 0.08, -0.52 + i * 0.26, raft);
raft.position.set((W.RIVER.x0 + W.RIVER.x1) / 2, 0.02, RAFT[0][1]);
let crossing = null;
function cross() {
  const p = player.root.position, from = Math.abs(p.x - RAFT[0][0]) < Math.abs(p.x - RAFT[1][0]) ? 0 : 1;
  crossing = { t: 0, a: RAFT[from], b: RAFT[1 - from] }; goal = null; play('drop'); toast('Kürek çektin: sal karşıya geçiyor.');
  return true;
}
/** İşler arasında küçük bir sürpriz: bir işe giderken kelebekler havalanır ya da dereden balık sıçrar. */
const wonders = [];
function surprise(k) {
  if (reduced || k % 2 === 0) return;
  const fish = k % 4 === 3, c = CENTERS[k], list = [];
  for (let i = 0; i < (fish ? 3 : 9); i++) {
    const g = new THREE.Group(); scene.add(g);
    if (fish) { W.ball(0.16, W.mat(0xf29a5a), 0, 0, 0, g, 10).scale.set(1.7, 0.8, 0.5); W.cyl(0, 0.13, 0.18, W.mat(0xe4573f), -0.34, 0, 0, g, 6).rotation.z = -Math.PI / 2; }
    else for (const s of [-1, 1]) W.ball(0.11, W.mat([0xf59ac0, 0xffd25c, 0xf29a3a][i % 3]), s * 0.09, 0, 0, g, 8).scale.set(1, 0.18, 0.8);
    list.push(g);
  }
  wonders.push({ t: 0, fish, list, x: fish ? (W.RIVER.x0 + W.RIVER.x1) / 2 : c[0], z: fish ? c[1] : c[1] });
  setTimeout(() => toast(fish ? 'Bak! Dereden balıklar sıçradı.' : 'Bak! Çayırdan kelebekler havalandı.'), 3400);
}
function alive(dt) {
  if (crossing) {
    crossing.t += dt / 2; const k = Math.min(1, crossing.t), x = crossing.a[0] + (crossing.b[0] - crossing.a[0]) * k;
    raft.position.set(x, 0.02 + Math.sin(k * 20) * 0.03, crossing.a[1]); player.root.position.set(x, 0.14, crossing.a[1]); goal = null;
    if (k >= 1) { player.root.position.y = 0; crossing = null; }
  }
  for (const w of [...wonders]) {
    w.t += dt;
    w.list.forEach((g, i) => {
      if (w.fish) { const k = (w.t - i * 0.5) % 2; g.visible = k > 0 && k < 1; g.position.set(w.x - 1 + k * 2, Math.sin(Math.PI * k) * 1.5, w.z - 2 + i * 2); g.rotation.z = (0.5 - k) * 2; }
      else { g.position.set(w.x + Math.cos(i * 2.1 + w.t) * (2 + i * 0.3), 0.6 + w.t * 0.5 + Math.sin(w.t * 9 + i) * 0.2, w.z - 1 + Math.sin(i * 1.7 + w.t * 0.8) * 2); g.scale.x = 0.4 + Math.abs(Math.sin(w.t * 14 + i)) * 0.6; }
    });
    if (w.t > 4.5) { for (const g of w.list) { scene.remove(g); g.traverse((o) => o.geometry?.dispose()); } wonders.splice(wonders.indexOf(w), 1); }
  }
}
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
  const hold = K.S.hold && K.S.stage === 'explore' && !R.variant(K.S).things.find((x) => x.id === K.S.hold)?.person;
  player.kid.play(moving > 0 ? (hold ? 'holdwalk' : 'run') : hold ? 'hold' : 'idle');
}

// ------------------------------------------------------------ dokunulacak şeyler
const dist = (x, z) => Math.hypot(x - player.root.position.x, z - player.root.position.z);
const seen = (S, id) => S.notes.includes(`s-${id}`);
const nbrPos = (id) => folk[id].root.position;
const HAND = '<i class="mag" aria-hidden="true"><svg viewBox="0 0 24 24" fill="#c5852c"><circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="#c5852c" stroke-width="2"/></svg></i>';
const NEAR = 3.4;
/** Uzaktayken yalnız küçük bir iğne (nesneyi örtmez), yaklaşınca adı yazar. */
const tag = (m, label) => ({ ...m, aria: label, html: `<span>${esc(label)}</span>` });
function allMarkers(S) {
  const out = [], v = R.variant(S), task = C.TASKS[S.k], legal = new Set(R.actions(S).map((a) => a.id));
  if (inside) return inside.exit;
  const add = (m) => { if (legal.has(m.id) || m.run) out.push(m); };
  // Kanıt adımı: iş bitti; kararı verdiren şeye sahnede dokunulur.
  if (S.stage === 'explore' && S.why) for (const l of v.looks) { const q = posOf(S.k, l); add(tag({ id: `why-${l.id}`, x: q.x, z: q.z, y: l.y ?? (l.who ? 2.15 * LOOKS[l.who].scale + 0.3 : 1.5), cls: 'look why', stand: 1.5 }, t('ui.show', { what: l.label }), MAG)); }
  if (S.stage === 'explore' && !S.why) {
    for (const l of v.looks) {
      if (S.hold && !l.who) continue;
      if (S.hold && v.deeds.some((d) => d.who === l.who && legal.has(`do-${d.id}`))) continue;
      const q = posOf(S.k, l);
      add(tag({ id: `look-${l.id}`, x: q.x, z: q.z, y: l.y ?? (l.who ? 2.15 * LOOKS[l.who].scale + 0.3 : 1.5), cls: `look${seen(S, l.id) ? ' seen' : ''}`, stand: 1.5 }, l.label, MAG));
    }
    if (!S.hold) for (const [i, th] of v.things.entries()) {
      if (S.placed[th.id] || th.given) continue;
      const q = th.person ? posOf(S.k, { who: th.person }) : local(S.k, th.at);
      add(tag({ id: `take-${th.id}`, x: q.x, z: q.z, y: th.person ? 1.2 : -0.1, cls: 'item', stand: 0.9, low: i % 2 }, th.label));
    }
    // Yapılacak iş yerinde yazar: uzaktayken küçük el, yaklaşınca adı.
    const stack = {};
    // Halkalar hedeflerinin durduğu yana konur: soldaki sola, sağdaki sağa.
    const order = v.deeds.filter((d) => d.hand && legal.has(`do-${d.id}`)).sort((a, b) => (a.stay ? local(S.k, a.at) : posOf(S.k, a)).x - (b.stay ? local(S.k, b.at) : posOf(S.k, b)).x).map((d) => d.id);
    const OFF = order.length < 2 ? [1.25] : order.length === 2 ? [-1.25, 1.25] : [-2.4, -1.1, 1.1, 2.4];
    // 5. işten sonra: aynı yere düşen halkalar iki yana açılır, tek halka yanda durur (kişinin üstünde değil).
    const where = (d) => (d.stay ? local(S.k, d.at) : posOf(S.k, d));
    const side = (d, q) => {
      if (S.k < 4) return OFF[order.indexOf(d.id) % OFF.length];
      const same = v.deeds.filter((e) => e.hand && legal.has(`do-${e.id}`) && Math.hypot(where(e).x - q.x, where(e).z - q.z) < 1);
      if (same.length === 1) return q.x < CENTERS[S.k][0] ? -1.25 : 1.25;
      return (same.indexOf(d) - (same.length - 1) / 2) * 2.3;
    };
    for (const d of v.deeds) {
      if (!legal.has(`do-${d.id}`)) continue;
      const q = d.stay ? local(S.k, d.at) : posOf(S.k, d), spot = `${Math.round(q.x * 2)}|${Math.round(q.z * 2)}`, n = (stack[spot] = (stack[spot] || 0) + 1) - 1;
      const count = d.reps && S.reps[d.id] ? ` ${S.reps[d.id]}/${d.reps}` : '';
      if (d.hand) {
        // Yazılı seçenek yok: hareket halkası işin yapılacağı yerde durur; ne yapacağını çocuğun eli seçer.
        // Halka kişinin ya da şeyin üstünde değil, yanındaki yerde durur.
        if (dist(q.x, q.z) < 6) add({ id: `do-${d.id}`, x: q.x, z: q.z, y: 0.05, px: q.x + side(d, q), pz: q.z + 0.75, ty: d.who ? 0.9 * LOOKS[d.who].scale : 0.35, cls: 'hand', hand: d.hand, aria: d.label, n: d.reps ? 1 : 0, html: `${ringHtml(d.hand, d.label)}${count ? `<em>${count}</em>` : ''}`, stand: d.stay ? 0.3 : 1.2, act: WORD[d.hand] });
        continue;
      }
      const m = { id: `do-${d.id}`, x: q.x, z: q.z, y: (d.who ? 2.15 * LOOKS[d.who].scale + 0.9 : 0.45) + n * 0.6, cls: `put${d.stay ? ' wait' : ''}`, stand: d.stay ? 0.1 : d.who ? 1.4 : 1, dwell: d.stay, act: d.stay ? t('act.wait') : t('act.do') };
      add(tag(m, `${d.label}${count}`));
    }
  }
  for (const id of R.PEOPLE) { const w = S.wish[id]; if (w && legal.has(`give-${id}`)) { const p = nbrPos(id); add({ id: `give-${id}`, x: p.x, z: p.z, y: 2.3, cls: 'give', html: `${gicon(w.t)}<span>${esc(t('ui.give', { who: NAME[id] }))}</span>`, stand: 1.3 }); } }
  island.fruitTrees.forEach((tr, i) => { if (stock[i].n > 0 && dist(tr.x, tr.z) < 7 && legal.has(`get-${tr.kind}`)) out.push({ id: `get-${tr.kind}`, key: `tree${i}`, x: tr.x, z: tr.z, y: 2.3, cls: 'tree', html: `${gicon(tr.kind)}<span>${esc(t('ui.shake'))}</span>`, stand: 1.4, tree: i }); });
  shells.forEach((s, i) => { if (!s.back && dist(s.x, s.z) < 7 && legal.has('get-shell')) out.push({ id: 'get-shell', key: `shell${i}`, x: s.x, z: s.z, y: 0.5, cls: 'tree', html: `${gicon('shell')}<span>${esc(gname('shell'))}</span>`, stand: 0.3, shell: true }); });
  // Dere geçişi: istersen köprüye dolanmadan salla geç (kürek hareketi).
  if ((S.stage === 'explore' || S.stage === 'free') && !S.hold) for (const [i, q] of RAFT.entries()) if (dist(q[0], q[1]) < 5) out.push({ id: 'cross', key: `raft${i}`, x: q[0], z: q[1], y: 0.3, cls: 'hand', hand: 'row', aria: 'Salla karşıya geç', html: ringHtml('row', 'Salla geç'), ty: 0.3, stand: 0.4 });
  for (const d of DOORS) if (dist(d.at[0], d.at[1]) < 7) out.push({ id: `door-${d.id}`, x: d.at[0], z: d.at[1], y: 2.2, cls: 'door', html: esc(t(`door.${d.id}`)), run: () => travel(d), stand: 0.2 });
  out.push(...games.markers(S, legal));
  return out;
}
/** Ekranda en çok üç yazılı balon: en yakın olanlar. Ötekiler küçük büyüteç; ağaç, kapı ve dilek balonu yalnız yanındayken. */
function markers(S) {
  const list = allMarkers(S).filter((m) => m.cls.startsWith('tree') ? dist(m.x, m.z) < 2.8 : m.cls.startsWith('door') && !inside ? dist(m.x, m.z) < 3.5 : true);
  const rank = (m) => (/^(look|item|put|hand)/.test(m.cls) ? 0 : 10) + dist(m.x, m.z);
  const named = list.slice().sort((a, b) => rank(a) - rank(b));
  const work = named.some((m) => /^(look|item|put)/.test(m.cls));
  const hands = list.filter((m) => m.cls === 'hand');
  let n = 0;
  return list.map((m) => {
    // Uzaktaki eylem ve eşya hiç balon açmaz: yaklaşınca görünür.
    if (/^(put|item)/.test(m.cls) && dist(m.x, m.z) > 6) return null;
    if (m.cls === 'hand') return m;
    const side = /^(tree|door|give)/.test(m.cls);
    // Boş iğne yok: balon ya adıyla görünür ya hiç görünmez.
    if (/^item/.test(m.cls)) return m; // alınacak eşya her zaman adıyla durur
    return !(side && work) && n++ < 6 ? m : null;
  }).filter(Boolean);
}
const MAG = '<i class="mag" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#2f635e" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></i>';

/** Bir dokunuş: oraya yürü, sonra yap. Ağaç ve kabukta toplama yürüyerek olur. */
function activate(m) {
  if (!started) begin();
  dwell = null;
  // Halkaya kısa dokunuş: yanına yürü; iş el hareketiyle yapılır.
  if (m.hand) { if (dist(m.x, m.z) > (m.stand ?? 1.2) + 0.9) { const p = player.root.position, d = dist(m.x, m.z); walkTo(m.x + ((p.x - m.x) / d) * m.stand, m.z + ((p.z - m.z) / d) * m.stand); } return; }
  const act = () => {
    const p = player.root.position;
    if (m.dwell) { dwell = { id: m.id, left: m.dwell, x: p.x, z: p.z }; toast(t('toast.wait')); return; }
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
const portrait = (src) => `<img class="face" src="${src}" alt="">`;
function hud() {
  const S = K.S, task = C.TASKS[S.k], v = R.variant(S);
  chips();
  // Görev satırı: ne oluyor, sırada ne var.
  const active = S.stage === 'explore';
  const got = (n) => [].concat(n).some((x) => S.did.includes(x));
  const [way, has] = v.ways.map((w) => [w, w.need.filter(got).length]).sort((a, b) => b[1] - a[1])[0];
  $('goal').textContent = S.stage === 'free' ? t('goal.free') : S.stage === 'done' ? t('goal.done') : S.why && S.stage === 'explore' ? v.neden.q : `${v.todo} · ${S.stage === 'explore' || (S.stage === 'result' && !S.result.ok) ? has : way.need.length}/${way.need.length}`;
  // Başlık üç satıra taşarsa altındaki konuşma kutusu da aşağı iner.
  $('say').style.top = innerWidth > 900 ? `${Math.max(80, document.querySelector('.brand').getBoundingClientRect().bottom - $('app').getBoundingClientRect().top + 8)}px` : '';
  let text = '';
  if (active) {
    if (S.say?.from === 'why') text = t('fb.why');
    else if (S.say?.from === 'miss') text = t('fb.miss', { what: v.looks.find((l) => l.id === S.say.id).note });
    else if (S.say?.from === 'hint') text = S.say.id;
    else if (S.say?.from === 'soft') { const d = v.deeds.find((x) => x.id === S.say.id).soft; text = `${d.text} ${d.why}`; }
    else if (S.hold && v.things.find((i) => i.id === S.hold).person) text = t('fb.lead', { item: v.things.find((i) => i.id === S.hold).label });
    // Olayı anlatan kart yalnız işin başında durur; ilk adımdan sonra görev satırı yeter.
    else if (!S.hold && !S.did.length && !S.notes.length) text = S.tries ? t('fb.repeat') : v.intro;
  } else if (S.stage === 'free') text = t('fb.free');
  $('feedback').textContent = text; $('say').hidden = !text && !R.actions(S).some((a) => a.id === 'hint');
  $('app').classList.toggle('task', active); $('say').dataset.tone = ['hint', 'soft'].includes(S.say?.from) ? 'hint' : '';
  $('hint').hidden = !R.actions(S).some((a) => a.id === 'hint');
  $('drop').hidden = !(active && S.hold);
  // Sonuç ve söz kartı.
  const out = $('outcome'); out.className = S.stage;
  if (S.stage === 'result') {
    const r = S.result, guided = task.phase === 'guided';
    const head = !r.ok ? 'res.no' : r.pass ? 'res.ok' : r.seen || guided ? 'res.again' : 'res.unseen';
    // Sonuç ve tek gerekçe: yanlış denemeden sonra yalnız “İlk denemede: …”.
    const why = r.pass || !r.ok ? r.why : r.slip ? t('res.slip', { why: r.slip }) : r.seen ? t(S.hint ? 'res.aided' : 'res.twice') : r.why;
    out.innerHTML = `<div><h3>${esc(t(head))}</h3><p>${esc(r.text)}</p><p class="why">${esc(why)}</p><button type="button" class="big" data-ga-action="next">${esc(t(r.pass ? 'ui.next' : guided ? 'ui.tryAgain' : 'ui.retry'))}</button></div>`;
  } else if (S.stage === 'card') {
    const c = task.card, art = FACE[actorsOf(task, v)[0]?.id];
    out.innerHTML = `${art ? portrait(art) : ''}<div><h3>${esc(t('card.head', { word: c.word }))}</h3>${c.def ? `<p>“${esc(c.def)}” <small>${esc(t('card.src'))}</small></p>` : ''}<p class="why"><small>${esc(t('card.ours'))}</small> ${esc(c.ours)}</p>${c.islam ? `<p class="why islam"><small>${esc(t('card.islam'))}</small> “${esc(c.islam.soz)}.” <small>(${esc(c.islam.kaynak)})</small></p>` : ''}<button type="button" class="big" data-ga-action="map">${esc(t('ui.stone'))}</button></div>`;
  } else out.innerHTML = '';
  out.hidden = !out.innerHTML;
  if (S.stage !== 'done') over(false);
  bubble(S);
}
function bubble(S) {
  const el = $('bubble'), v = R.variant(S);
  const l = S.stage === 'explore' && S.look && S.say && ['look', 'ask'].includes(S.say.from) && v.looks.find((x) => x.id === S.look);
  if (!l) { el.hidden = true; el.dataset.key = ''; return; }
  $('say').hidden = true;
  const key = `${S.k}|${S.vi}|${S.look}|${S.say.id}|${S.notes.length}`;
  if (el.dataset.key === key) return; el.dataset.key = key;
    const heard = S.say.from === 'ask' && l.asks.find((q) => q.id === S.say.id).a, line = !heard ? l.note : heard.includes('“') ? heard : `“${heard}”`;
  el.innerHTML = `<header>${FACE[l.who] ? portrait(FACE[l.who]) : ''}<b>${esc(l.label)}</b><button type="button" id="shut" aria-label="${esc(t('ui.close'))}">✕</button></header><p data-ga-feedback data-ga-confirmed="${esc(lastAction)}">${esc(line)}</p>`;
  for (const q of l.asks) { const b = document.createElement('button'); b.type = 'button'; b.className = `ask${S.notes.includes(`a-${q.id}`) ? ' asked' : ''}`; b.dataset.gaAction = `ask-${q.id}`; b.textContent = q.q; el.append(b); }
  el.hidden = false;
}
function finish(S) {
  $('end-title').textContent = t('ending.won', { name: childName ? ` ${childName}` : '' });
  $('end-sum').textContent = t('ending.sum', { n: S.done.length, clean: S.count.independent });
  $('album').replaceChildren(...S.done.map((d) => { const task = C.TASKS[d.k], art = FACE[actorsOf(task, task.variants[d.vi])[0]?.id], li = document.createElement('li'); li.innerHTML = `${art ? portrait(art) : '<i class="star" aria-hidden="true">★</i>'}<b>${esc(task.card.word)}</b><span>${esc(task.title)}</span>`; return li; }));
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
/** Yanlış iş, ondan etkilenen kişide görünür: yüzü düşer, başını eğer; nedeni üstteki kartta yazar. */
let upset = null;
function wrong(S, id) {
  const v = R.variant(S), d = v.deeds.find((x) => x.id === id), cast = actorsOf(C.TASKS[S.k], v);
  const here = d.at ? local(S.k, d.at) : null, far = (a) => (here ? Math.hypot(folk[a.id].root.position.x - here.x, folk[a.id].root.position.z - here.z) : 0);
  const who = d.who || [...cast].sort((a, b) => far(a) - far(b))[0]?.id || v.things.find((x) => x.person)?.person;
  upset = { root: who ? folk[who].root : player.root, kid: who ? folk[who].kid : player.kid, pose: cast.find((a) => a.id === who)?.pose || 'idle', until: 0 };
}
// Üzgün yüz balonu: poz küçük görünse de kimin kırıldığı ilk bakışta anlaşılır.
const frown = document.createElement('div'); frown.id = 'frown'; frown.hidden = true; frown.setAttribute('aria-hidden', 'true');
frown.innerHTML = '<svg viewBox="0 0 24 24" fill="#fffdf6" stroke="#c8566a" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 17c2-3 6-3 8 0M8.5 9.5h.1M15.5 9.5h.1"/></svg>';
document.getElementById('app').append(frown);
function react() { if (upset && !upset.until) { upset.kid.play('sad'); upset.until = clock + 3; } }
function onStep(action) {
  const S = K.S, id = action.id, rest = id.slice(id.indexOf('-') + 1);
  if (!['get', 'wish', 'plant', 'water', 'find', 'return', 'bug'].includes(action.type)) { lastAction = id; started = true; $('start').hidden = true; }
  if (action.type === 'look') play('reveal');
  else if (action.type === 'ask') play('select');
  else if (action.type === 'take' || action.type === 'get') { play('pop'); if (action.type === 'get') toast(t('toast.got', { what: gname(rest) })); }
  else if (action.type === 'do') { const said = R.variant(S).quiet && R.variant(S).deeds.find((d) => d.id === rest)?.say; if (said) toast(said); play(S.say?.from === 'soft' ? 'try-again' : 'drop'); if (S.stage === 'explore' && S.say?.from !== 'soft') player.kid.play('holdwalk'); }
  else if (action.type === 'hint') play('hint');
  else if (action.type === 'why') play(S.stage === 'result' ? 'correct' : 'try-again');
  else if (action.type === 'give') { play('level-complete'); folk[rest].kid.play('cheer'); setTimeout(() => folk[rest].kid.play('idle'), 2400); say(NAME[rest], t(`thanks.${rest}`)); toast(t('toast.helped', { who: NAME[rest] })); wishAt[rest] = clock + 14; }
  else if (action.type === 'map') { play('correct'); toast(t('toast.stone')); }
  // Vuruş duygusu: dünyada bir şey yapıldığında (yumuşak geri dönüş hariç).
  if (['do', 'give', 'plant', 'water', 'return'].includes(action.type) && S.say?.from !== 'soft') thump();
  relay(S.events);
  if (action.type === 'do' && S.stage === 'explore' && S.say?.from === 'soft') wrong(S, rest);
  if (action.type === 'drop') play('pop');
  else games.onStep(action);
  if (S.stage === 'result' && action.type === 'do') play(S.result.ok ? 'correct' : 'try-again');
  if (action.type === 'map') { K.api.step('go'); return; }
  if (action.type === 'go' && S.stage === 'explore') toast(t('toast.next', { place: C.TASKS[S.k].place }));
  if (action.type === 'do' && S.stage === 'result' && !S.result.ok) wrong(S, rest);
  if (action.type === 'go' && S.stage === 'explore') surprise(S.k);
  syncScene(S); react(); hud(); save();
  if (S.stage === 'done' && rise < 0) { rise = 0; goal = null; if (inside) travel(null); play('level-complete'); toast(t('toast.raise')); for (const [i, id2] of Object.keys(folk).entries()) { folk[id2].root.position.set(PLOT.x - 6 + i * 2, 0, PLOT.z - 3.6 - (i % 2) * 0.5); folk[id2].root.rotation.y = 0; folk[id2].kid.play('cheer'); } player.root.position.set(PLOT.x, 0, PLOT.z - 5.6); player.root.rotation.y = 0; bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length }); setTimeout(() => finish(K.S), reduced ? 300 : 5200); }
}
K.on((ev, action) => { if (ev === 'step') onStep(action); else { if (K.S.stones || K.S.notes.length) { started = true; $('start').hidden = true; } sceneKey = ''; rise = K.S.stage === 'done' ? 9 : -1; syncScene(K.S); hud(); if (K.S.stage === 'done') finish(K.S); } });

// ------------------------------------------------------------ dokunma, tuşlar
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ga-restart]')) { over(false); player.root.position.set(-0.8, 0, 3.6); K.api.reset(Number(params.get('seed')) || 1); relay(K.S.events); save(); return; }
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
/** Sürüklenirken eldeki eşya parmağı izler: halkanın içinde eşyanın kendisi görünür. */
function carry() {
  const held = document.getElementById('held');
  if (!held?.classList.contains('moving')) { carried.position.set(0, 0.8, 0.75); carried.scale.setScalar(0.85); return; }
  const r = held.getBoundingClientRect(), c = canvas.getBoundingClientRect();
  ray.setFromCamera({ x: ((r.left + r.width / 2 - c.left) / c.width) * 2 - 1, y: 1 - ((r.top + r.height / 2 - c.top) / c.height) * 2 }, camera);
  const at = ray.ray.at(camera.position.distanceTo(player.root.position) * 0.9, new THREE.Vector3());
  carried.position.copy(player.root.worldToLocal(at)); carried.position.y -= 0.25; carried.scale.setScalar(1.15);
}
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

// ------------------------------------------------------------ el hareketleri
const screenOf = (x, y, z) => { const s = new THREE.Vector3(x, y, z).project(camera); return { x: ((s.x + 1) / 2) * canvas.clientWidth, y: ((1 - s.y) / 2) * canvas.clientHeight }; };
const hands = makeHands({
  root: $('app'), step: (id) => (id === 'cross' ? cross() : K.api.step(id)), toast: (x) => toast(x), play: (n) => play(n),
  holding: () => { const S = K.S, th = S.hold && S.stage === 'explore' && R.variant(S).things.find((x) => x.id === S.hold); return th && !th.person ? th : null; },
  // Tutma halkası eldeki eşyanın üstünde durur.
  heldScreen: () => { const p = carried ? carried.getWorldPosition(new THREE.Vector3()) : player.root.position.clone().setY(player.root.position.y + 0.8); return screenOf(p.x, p.y + 0.15, p.z); },
  footScreen: () => { const p = player.root.position; return screenOf(p.x, 0.05, p.z + 0.05); },
  // “Yol çiz” hareketinin ucu: yanında yürüyen kişi; yoksa çocuk.
  followScreen: () => { const th = K.S.hold && R.variant(K.S).things.find((x) => x.id === K.S.hold), r = (th?.person ? folk[th.person] : player).root.position; return screenOf(r.x, 0.9, r.z); },
});
let walked = false;

// ------------------------------------------------------------ döngü
const shooting = params.has('load'); // yükleme ekranını görmek için
let drawn = 0, snap = true, clock = 0, last = performance.now(), frames = [];
const cam = new THREE.Vector3(), aim = new THREE.Vector3(), look = new THREE.Vector3(), v3 = new THREE.Vector3();
const marks = new Map();
let mustSee = [];
function drawMarkers() {
  const S = K.S, W0 = canvas.clientWidth, H0 = canvas.clientHeight, list = $('end').hidden && !fading ? markers(S) : [];
  const keep = new Set(), placed = [];
  for (const id of ['say', 'bubble', 'outcome', 'start', 'wishes', 'side', 'pad', 'act', 'pocket', 'drop', 'sound-caption', 'banter']) { const el = $(id); if (el && !el.hidden) placed.push(el.getBoundingClientRect()); }
  // Balonlar insanların üstüne de binmesin.
  const panels = placed.length;
  for (const kid of [player, ...Object.values(folk)]) {
    const r = kid.root.position;
    if (!kid.root.visible || dist(r.x, r.z) > 13) continue;
    const top = v3.set(r.x, 2.1, r.z).project(camera).y, low = v3.set(r.x, 0.1, r.z).project(camera), x = ((low.x + 1) / 2) * W0, y0 = ((1 - top) / 2) * H0, y1 = ((1 - low.y) / 2) * H0, half = Math.max(26, (y1 - y0) * 0.22);
    if (low.z < 1) placed.push({ left: x - half, right: x + half, top: y0, bottom: y1 });
  }
  const people = placed.length - panels;
  const things = placed.length;
  // Görevde adı geçen eşyaların ekrandaki kutuları.
  for (const box of needGroups.get(S.k)?.userData.boxes || []) {
    let l = 1e9, r = -1e9, t0 = 1e9, b = -1e9;
    for (let i = 0; i < 8; i++) { v3.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera); const x = ((v3.x + 1) / 2) * W0, y = ((1 - v3.y) / 2) * H0; l = Math.min(l, x); r = Math.max(r, x); t0 = Math.min(t0, y); b = Math.max(b, y); }
    if (v3.z < 1 && (r - l) * (b - t0) < W0 * H0 * 0.1) placed.push({ left: l, right: r, top: t0, bottom: b });
  }
  // Örtme denetimi için insanlar ve adı geçen şeyler.
  mustSee = placed.slice(things - people);
  near = null; let nearD = 2.6;
  for (const m of list) {
    const d = dist(m.x, m.z);
    if (d > 13) continue;
    if (d < nearD && !(m.cls === 'look seen')) { nearD = d; near = m; }
    v3.set(m.px ?? m.x, m.y, m.pz ?? m.z).project(camera);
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
    if (m.hand) { el.dataset.hand = m.hand; if (m.n) el.dataset.n = m.n; else delete el.dataset.n; const s = screenOf(m.x, m.ty, m.z); el.dataset.tx = Math.round(s.x); el.dataset.ty = Math.round(s.y); } else delete el.dataset.hand;
    const w = el.offsetWidth, h = el.offsetHeight;
    let x = Math.max(w / 2 + 6, Math.min(W0 - w / 2 - 6, ((v3.x + 1) / 2) * W0)), y = Math.max(70 + h / 2, Math.min(H0 - h / 2 - 8, ((1 - v3.y) / 2) * H0 + (m.low ? h + 4 : 0)));
    // Etiketler birbirini ve panelleri örtmesin: aşağı, yukarı ya da yana kaydır.
    const free = (px, py) => !placed.some((o) => px - w / 2 < o.right + 3 && px + w / 2 > o.left - 3 && py - h / 2 < o.bottom + 3 && py + h / 2 > o.top - 3) && px - w / 2 > 4 && px + w / 2 < W0 - 4 && py - h / 2 > 66 && py + h / 2 < H0 - 4;
    if (!free(x, y)) { search: for (let r = 1; r <= 12; r++) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const px = x + dx * r * Math.max(w * 0.45, 56), py = y + dy * r * (h * 0.6); if (free(px, py)) { x = px; y = py; break search; } } }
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
  $('act').textContent = !near ? t('act.near') : near.id.startsWith('look') ? t('act.look') : near.id.startsWith('take') ? t('act.take') : near.id.startsWith('give') ? t('act.give') : near.act ? near.act : near.tree !== undefined ? t('act.shake') : near.run ? t('act.go') : t('act.do');
  $('act').classList.toggle('ready', !!near);
}
// Doğru bir iş: kısa duraklama, yaylanma ve yıldız serpintisi (hareket azaltmada yok).
let thumpAt = -9;
function thump() {
  if (reduced) return;
  thumpAt = clock;
  const p = player.root.position, f = player.root.rotation.y;
  stars.at(p.x + Math.sin(f) * 0.8, p.y + 1.1, p.z + Math.cos(f) * 0.8);
}
let beat = 0;
const recent = []; // son 30 karenin üçgen sayısı (gölge yenilenen kareler dahil)
function frame(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; clock += dt;
  if (upset?.until && clock > upset.until) { upset.kid.play(upset.pose); upset = null; }
  frown.hidden = !upset;
  if (upset) { const r = upset.root.position, at = screenOf(r.x, 2.55, r.z); frown.style.translate = `${Math.round(at.x - 26)}px ${Math.max(58, Math.round(at.y - 52))}px`; }
  const S = K.S;
  step(dt, clock);
  const p = player.root.position;
  const since = clock - thumpAt, held = since < 0.07; // vuruş anında figür bir an durur
  player.kid.update(held ? 0 : dt);
  const squash = since < 0.55 ? Math.sin((since - 0.07) * 17) * Math.exp(-since * 7) * 0.16 : 0;
  player.root.scale.set(1 - squash * 0.6, 1 + squash, 1 - squash * 0.6);
  // Yanına gelen komşu başını çocuğa çevirir ve gülümser.
  for (const f of Object.values(folk)) {
    const q = f.root.position, near = Math.hypot(p.x - q.x, p.z - q.z);
    let turn = null;
    if (near < 4.2 && near > 0.3) { const a = Math.atan2(p.x - q.x, p.z - q.z) - f.root.rotation.y; turn = Math.atan2(Math.sin(a), Math.cos(a)); }
    f.kid.lookAt(turn !== null && Math.abs(turn) < 1.9 ? turn : null);
    f.kid.update(dt);
  }
  G.U.time.value = clock; island.update(clock, dt); island.near(player.root.position);
  stars.update(dt);
  prints(dt, !inside && moving > 0 && p.y < 0.05 ? p : null, player.root.rotation.y);
  for (const k of tickers) k.f(clock - k.at);
  // Götürülen komşu arkadan yürür.
  const led = S.stage === 'explore' && S.hold && R.variant(S).things.find((t) => t.id === S.hold)?.person;
  if (led) { const f = folk[led].root.position, dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz); if (d > 1.3) { const s = Math.min(d - 1.3, 6 * dt); f.x += (dx / d) * s; f.z += (dz / d) * s; if (d > 9) { f.x = p.x; f.z = p.z + 1.3; } folk[led].root.rotation.y = Math.atan2(dx, dz); folk[led].kid.play('walk'); } else folk[led].kid.play('idle'); }
  for (const f of Object.values(folk)) f.root.visible = Math.hypot(f.root.position.x - p.x, f.root.position.z - p.z) < 22;
  if (dwell) {
    if (Math.hypot(p.x - dwell.x, p.z - dwell.z) > 0.5 || S.stage !== 'explore') dwell = null;
    else if ((dwell.left -= dt) <= 0) { const id = dwell.id; dwell = null; K.api.step(id); }
  }
  dwellRing.visible = !!dwell;
  if (dwell) { dwellRing.position.set(p.x, 0.1, p.z); dwellRing.scale.setScalar(0.4 + Math.max(0, dwell.left) * 0.45); }
  games.update(clock, dt);
  ambience.update(moving > 0);
  island.see(camera.position, p, hands.busy());
  alive(dt);
  if (carried) carry();
  hands.update(dt);
  // Yanına varıp duran çocuk orada olanı görür: ayrıca bir simgeye dokunmaz.
  if (moving > 0) walked = true; else if (walked && !inside && !fading && S.stage === 'explore' && !S.look) { walked = false; const l = R.variant(S).looks.find((o) => !seen(S, o.id) && Math.hypot(posOf(S.k, o).x - p.x, posOf(S.k, o).z - p.z) < 2.2); if (l && started) K.api.step(`look-${l.id}`); }
  for (const g of needGroups.values()) g.traverse((o) => { if (o.userData.pulse) o.scale.setScalar(1 + 0.08 * Math.sin(clock * 4)); });
  if (inside) { inside.room.ring.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(clock * 4); if (!fading && dist(inside.room.exit.x, inside.room.exit.z) < 0.6 && moving > 0) travel(null); }
  // Yalnız tuşla yürürken kapıdan girilir: yere dokunup giden çocuk yol üstündeki eve dalmaz (kapı etiketine dokunmak yine girer).
  else if (!fading && moving > 0 && !goal) for (const d of DOORS) if (dist(d.at[0], d.at[1]) < 0.7) travel(d);
  // Ağaçlar: değince sallanır; meyveler yeniden çıkar.
  island.fruitTrees.forEach((tr, i) => {
    const st = stock[i];
    if (!inside && moving > 0 && dist(tr.x, tr.z) < 1.15) shake(i, clock);
    const k = clock - st.shake;
    // Kamera ile çocuk arasındaki ağacın tepesi çekilir.
    tr.crown.visible = !(tr.z > player.root.position.z + 0.5 && tr.z - player.root.position.z < 11 && Math.abs(tr.x - player.root.position.x) < (tr.kind === 'fig' ? 3.6 : 2.8));
    tr.cut.constant = tr.crown.visible ? 100 : 1.6;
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
  lampGlow.opacity = dusk * 0.9;
  // Lamba direği gizlenmişse parıltısı da gizlenir (gölgelendiricideki sınamanın aynısı).
  for (const s of lampGlow.userData.sprites) { const c = camera.position, rx = p.x - c.x, rz = p.z - c.z, al = ((s.position.x - c.x) * rx + (s.position.z - c.z) * rz) / Math.max(0.01, rx * rx + rz * rz); s.visible = !(al < 0.97 && Math.hypot(s.position.x - c.x - rx * al, s.position.z - c.z - rz * al) < 5); }
  const eve = dusk > 0.5;
  scene.environment = eve ? env.eve : env.day; scene.environmentIntensity = 0.45 - 0.25 * Math.max(0, 1 - Math.abs(dusk - 0.5) * 4) * 0.6;
  pollen.material.uniforms.uOpacity.value = 0.8 * (1 - dusk); fireflies.material.uniforms.uOpacity.value = dusk;
  W.windowMat().emissive.setHex(0x20485a).lerp(WARM, dusk);
  pollen.visible = fireflies.visible = smoke.visible = spray.visible = !inside;
  sun.position.set(p.x - 9, 18, p.z + 9); sun.target.position.copy(p);
  // Kamera: arkadan ve yukarıdan, yumuşak takip.
  const show = rise >= 0 && rise < 2.4;
  const closeUp = !inside && !show && (S.stage === 'card' || (S.stage === 'result' && S.result.ok)) && R.variant(S).good.focus;
  player.root.visible = !closeUp; // yakın planda çocuk işin önünde durmaz
  if (inside) { const x0 = inside.x0; cam.set(x0 + (p.x - x0) * 0.4, 5.2, p.z * 0.4 + 7.4); aim.set(x0 + (p.x - x0) * 0.5, 1, p.z * 0.3 - 0.8); }
  else if (show) { cam.set(PLOT.x, 5.5, PLOT.z - 15); aim.set(PLOT.x, 3, PLOT.z); }
  else if (!inside && !show && (S.stage === 'card' || (S.stage === 'result' && S.result.ok)) && R.variant(S).good.view) { const w = R.variant(S).good.view, f = local(S.k, w.at); cam.set(f.x, w.h, f.z + w.d); aim.set(f.x, w.y, f.z); } // levhalar okunacak kadar yakından
  else if (closeUp) { const f = local(S.k, closeUp); cam.set(f.x, 2.6, f.z + 4.4); aim.set(f.x, -0.35, f.z); } // yapılan işin kendisi yakından
  else if (S.stage === 'result' || S.stage === 'card') { const c = CENTERS[S.k]; cam.set(c[0], 4.6, c[1] + 9.6); aim.set(c[0], -0.9, c[1]); } // sonuç, panelin üstünde görünsün
  else {
    // Araya ev girerse kamera yukarıdan bakar.
    const tall = island.solid.some((b) => b.r > 2 && Math.abs(b.x - p.x) < 3.5 && b.z > p.z && b.z - p.z < 8);
    cam.set(p.x, p.y + (tall ? 11 : 6), p.z + (tall ? 6.5 : 9.9)); aim.set(p.x, p.y + 1.1, p.z - (tall ? 0.8 : 2.6));
  }
  if (snap) { camera.position.copy(cam); look.copy(aim); snap = false; } else { const k = 1 - Math.pow(0.002, dt); camera.position.lerp(cam, k); look.lerp(aim, k); }
  camera.lookAt(look);
  camera.updateMatrixWorld();
  // Yazılımla çizimde her üç kareden biri çizilir; dokunuşlar beklemede kalmaz.
  if (!soft || (drawn++ % 3) === 0) { renderer.shadowMap.needsUpdate = beat++ % 3 === 0; renderer.render(scene, camera); recent[beat % 30] = renderer.info.render.triangles; }
  drawMarkers();
  if ($('loading') && !shooting) $('loading').remove();
  requestAnimationFrame(frame);
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / Math.max(h, 1); camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);

// ------------------------------------------------------------ köprü ve kayıt
bridge.on('init', (p) => {
  muted = choice ?? !!p.muted; syncMute();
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
  /** Bir insanın ya da adı geçen şeyin beşte birinden çoğunu örten düğme. */
  covered: () => { const out = []; for (const el of [...marks.values(), ...($('bubble').hidden ? [] : [$('bubble')])]) { if (!el.getClientRects().length || el.style.visibility === 'hidden') continue; const m = el.getBoundingClientRect(); for (const r of mustSee) { const w = Math.min(m.right, r.right) - Math.max(m.left, r.left), h = Math.min(m.bottom, r.bottom) - Math.max(m.top, r.top), area = (r.right - r.left) * (r.bottom - r.top); if (w > 0 && h > 0 && area > 400 && (w * h) / area > 0.2) out.push(`${el.getAttribute('aria-label') || el.textContent.slice(0, 20) || el.id} %${Math.round((100 * w * h) / area)}`); } } return out; },
  /** Görüşün, çocuktan belirgin yakın ve boyunu aşan şeylerle kaplı payı (gölgelendiricinin kaldırdıkları sayılmaz). */
  cover: () => {
    const p = player.root.position, eye = camera.position, kid = Math.hypot(p.x - eye.x, p.y + 1 - eye.y, p.z - eye.z), act = hands.busy(), rc = new THREE.Raycaster(), n = new THREE.Vector2();
    const runX = p.x - eye.x, runZ = p.z - eye.z, run2 = runX * runX + runZ * runZ;
    const gone = (hit) => {
      const o = hit.object, base = o.geometry.attributes.aBase, m = o.material;
      if (!base || !hit.face) return false;
      const bx = base.getX(hit.face.a), bz = base.getY(hit.face.a);
      if (!bx && !bz) return false;
      const along = ((bx - eye.x) * runX + (bz - eye.z) * runZ) / run2, off = Math.hypot(bx - eye.x - runX * along, bz - eye.z - runZ * along);
      return m.userData.fore ? along < 0.97 && off < 5 : act && along < 0.85 && off < 16;
    };
    const solid = []; scene.traverseVisible((o) => { if (o.isMesh && o !== island.sea && !o.material.transparent) solid.push(o); });
    let bad = 0, all = 0;
    for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) {
      rc.setFromCamera(n.set((i + 0.5) / 12 - 1, (j + 0.5) / 7 - 1), camera); rc.far = kid - 2; all += 1;
      if (rc.intersectObjects(solid, false).some((h) => h.point.y > 1.2 && !gone(h))) bad += 1;
    }
    return bad / all;
  },
  follow: () => { const th = K.S.hold && R.variant(K.S).things.find((x) => x.id === K.S.hold), r = (th?.person ? folk[th.person] : player).root.position; return screenOf(r.x, 0.9, r.z); },
  where: (id) => { const S = K.S, v = R.variant(S), rest = id.slice(id.indexOf('-') + 1); const o = id.startsWith('do-') ? v.deeds.find((x) => x.id === rest) : id.startsWith('take-') ? v.things.find((x) => x.id === rest) : v.looks.find((x) => x.id === rest); if (!o) return [CENTERS[S.k][0], CENTERS[S.k][1] + 2.2]; const q = o.person ? posOf(S.k, { who: o.person }) : posOf(S.k, o); return [q.x, q.z + 1]; },
  sound: () => ambience.running,
  frames: () => { const a = [...frames].sort((x, y) => x - y); return { n: a.length, p50: a[a.length >> 1], p95: a[Math.floor(a.length * 0.95)], tris: Math.max(...recent, 0), base: recent.length ? Math.min(...recent) : 0, calls: renderer.info.render.calls }; },
  resetFrames: () => { frames = []; },
  figures: () => Object.entries({ player, ...folk }).map(([k, p]) => ({ k, up: p.kid.upright(new THREE.Vector3()), pose: p.kid.pose().name, torso: p.kid.pose().torso, at: [p.root.position.x, p.root.position.z] })),
  get pos() { return { x: player.root.position.x, z: player.root.position.z, inside }; },
  walking: () => !!goal || fading > 0,
  walkTo: (x, z) => { begin(); walkTo(x, z); },
  gl: () => ({ ...glLog }),
  /** Denetim: grafik bağlamını düşürüp geri getirir. */
  loseContext: (ms = 400) => { const x = renderer.getContext().getExtension('WEBGL_lose_context'); if (!x) return false; x.loseContext(); setTimeout(() => x.restoreContext(), ms); return true; },
  trees: () => island.fruitTrees.map((t) => [t.kind, t.x, t.z]),
};
greet(); resize(); syncScene(K.S); hud();
syncMute();
loaded(85);
requestAnimationFrame(frame);
document.documentElement.dataset.ready = '1';
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
bridge.emit('level_started', { levelId: R.LEVELS[K.S.k].id, phase: R.LEVELS[K.S.k].phase });
