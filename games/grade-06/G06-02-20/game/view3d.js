// Güneş Kasabası — 3D görünüm (Three.js r187 + GLTFLoader, paket içi; CDN yok). YALNIZ GÖRÜNÜM.
// Güneşin yeri, gölgeler, panel parlaması, depo ısınması ve akşam sonucu rules.js'teki sunDir/lit/simulate'ten gelir.
// Modeller (CC0, art/source/PROVENANCE.md): Kenney Mini Characters, Kenney City Kit (çit, saksı, ağaç). Ev ve düzenekler kodla.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from './assets/three/addons/utils/SkeletonUtils.js';
import * as W from './world3d.js';

const deg = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));
const DIR_ROT = { guney: 0, dogu: Math.PI / 2, bati: -Math.PI / 2 };
const HOUSE_COLORS = { fatma: ['#ffd66b', '#e4663a'], elif: ['#9fd4f2', '#e4663a'], kemal: ['#f7a8b8', '#d9573a'], okul: ['#fff0cf', '#cf4f3c'], hamam: ['#b8e6c4', '#d9643a'] };
// Sahne: kimler nerede durur. [model, x, z, boy, yön]
const CAST = {
  meydan: [['male', -7.4, 1.6, 1.7, 0.5]],
  fatma: [['female', 1.9, 3.0, 1.55, -0.5], ['male', -2.9, 3.0, 1.05, 0.7]],
  elif: [['female', 1.6, 3.2, 1.2, -0.4]],
  kemal: [['male', -1.9, 3.0, 1.65, 0.5]],
  okul: [['female', -2.2, 3.0, 1.65, 0.5], ['male', 2.0, 3.0, 1.1, -0.5]],
  hamam: [['worker', 2.2, 3.0, 1.65, -0.5]],
  yayla: [['worker', 1.6, 2.2, 1.65, 0.6]],
};

export function create({ canvas, reduced, fast }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('webgl');
  } catch { return null; }
  const R = window.GAME_RULES;
  const still = () => reduced.matches || fast;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 400);
  scene.fog = new THREE.Fog('#bfe6fb', 55, 130);
  const hemi = new THREE.HemisphereLight('#ffffff', '#7fae5a', 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3da', 2.3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 2, far: 90 });
  scene.add(sun, sun.target);

  // ------------------------------------------------------------ gök
  const skyUni = { top: { value: new THREE.Color('#2f8fe8') }, low: { value: new THREE.Color('#cdefff') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyUni,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(0.0, 0.42, h)), 1.0); \n #include <colorspace_fragment>\n }' }));
  scene.add(sky);
  const starGeo = new THREE.BufferGeometry();
  { const R2 = W.rng(5), p = []; for (let i = 0; i < 420; i++) { const a = R2() * Math.PI * 2, y = 0.03 + R2() * 0.9, q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q * 160, y * 160, Math.sin(a) * q * 160); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff6d8', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
  scene.add(stars);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const g = q.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const sprite = (color, s, opacity = 1) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, fog: false })); m.scale.set(s, s, 1); return m; };
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff4cf', fog: false }));
  moon.position.set(-38, 30, -110); scene.add(moon);

  // ------------------------------------------------------------ zemin ve kasaba
  const grass = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), R2 = W.rng(9);
    q.fillStyle = '#82c94a'; q.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) { q.fillStyle = ['rgba(176,226,96,.55)', 'rgba(98,170,56,.45)', 'rgba(140,208,80,.6)'][i % 3]; const x = R2() * 512, y = R2() * 512, r = 1 + R2() * 4; q.beginPath(); q.ellipse(x, y, r * 0.45, r, (R2() - 0.5) * 1.2, 0, 7); q.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 16); t.anisotropy = 8; return t;
  })();
  const town = new THREE.Group(); scene.add(town);
  // Kasaba bir ada: çimen, kumsal ve deniz; üstte gökyüzü ve karşı tepeler görünür.
  const ground = new THREE.Mesh(new THREE.CircleGeometry(33, 80), new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; town.add(ground);
  const beach = new THREE.Mesh(new THREE.CylinderGeometry(33, 36.5, 1.0, 80, 1, true), W.mat('#f2dca2')); beach.position.y = -0.52; town.add(beach);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(175, 64), W.mat('#39a9df', { roughness: 0.25, metalness: 0.1 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.95; town.add(sea);
  const townWindows = [];
  { // dere, köprü, yollar, arka mahalle
    const flat = (color, w, d, x, z, y, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), W.mat(color)); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, ry, 0); m.position.set(x, y, z); m.receiveShadow = true; town.add(m); return m; };
    flat('#d8c394', 58, 3.3, 0, -13.4, 0.004);
    flat('#e9d7a8', 58, 2.7, 0, -13.4, 0.006);
    flat('#7fc3d8', 50, 4.4, 0, -20.5, 0.004);
    flat('#43aee0', 50, 3.6, 0, -20.5, 0.008);
    for (let i = 0; i < 14; i++) flat('#e9d7a8', 1.0, 0.75, 0.15 * Math.sin(i * 2), 4.9 + i * 1.0, 0.008, Math.sin(i) * 0.2);
    for (let i = -6; i <= 6; i++) W.add(town, W.rbox(0.62, 0.14, 4.8, 0.03), W.mat('#b78458'), -9 + i * 0.0, 0.25 - Math.abs(i) * 0.01, -20.5).position.x = -9 + i * 0.64;
    for (const z of [-22.6, -18.4]) for (let i = -6; i <= 6; i += 3) W.add(town, W.rbox(0.18, 0.9, 0.18, 0.04), W.mat('#8a5a36'), -9 + i * 0.64, 0.65, z);
    const cols = ['#ffd66b', '#9fd4f2', '#f7a8b8', '#b8e6c4', '#ffb98a', '#d6c2f5', '#fff0cf'];
    const places = [[-13, -9.2], [-7.2, -10.4], [6.4, -10.2], [12.8, -8.6], [-18, -3], [17.6, -2.4], [-1, -25.6], [9.4, -26.4], [-13.6, -26], [20, -16.6], [-21, -16], [1.6, -10.6], [18.4, 6], [-19, 6.4]];
    places.forEach(([x, z], i) => {
      const win = [];
      const s = i < 4 || i === 11 ? 0.82 : 1;
      const h = W.house({ x0: -2 * s, x1: 2 * s, z0: -1.6 * s, z1: 1.6 * s, wall: 2.0 * s, ridge: 3.3 * s, color: cols[i % cols.length], roof: i % 3 === 1 ? '#c9502f' : '#e4663a', windows: win });
      h.position.set(x, 0, z); h.rotation.y = x > 14 ? -0.5 : x < -14 ? 0.5 : (x % 2) * 0.05; town.add(h);
      townWindows.push(win);
    });
    const R3 = W.rng(31);
    const trees = [[-10.2, -6.6], [-10.6, -11], [-4, -10.8], [4, -11.2], [9.4, -9.8], [10.6, -5.6], [15.4, -9.8], [-16, -8], [-15, 1], [14.6, 1.6], [-4.6, -17], [4.6, -16.6], [13, -16.8], [-15, -16.4], [-24, -8], [23.4, -8], [-6, -28], [5, -28.6], [16, -27], [-20, -25], [26, -24], [-27, 2], [27, 3], [-12.6, 9.6], [12.4, 10]];
    trees.forEach(([x, z], i) => town.add(W.roundTree(x, 2.1 + R3() * 0.7, z, 1.25 + R3() * 0.55, 40 + i)));
    for (let i = 0; i < 46; i++) {
      const x = (R3() - 0.5) * 44, z = -15.6 - R3() * 2.4 + (i % 3 === 0 ? 7 + R3() * 1.5 : 0);
      if (Math.abs(x) < 8 && z > -9) continue;
      town.add(W.bush(x, z, 0.45 + R3() * 0.35, 100 + i, i % 2 ? ['#ff6f91', '#ffd24a', '#ffffff', '#ff8a45'][i % 4] : null));
    }
    for (const [x, z, s] of [[-30, -92, 17], [6, -112, 24], [44, -96, 18], [82, -72, 16], [-80, -68, 16]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(s, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), W.mat(s > 15 ? '#6db35a' : '#7cc060')); m.scale.y = 0.42; m.position.set(x, -0.3, z); town.add(m);
    }
    // ön kenar: çiçekler ve çalılar
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = side * (7.6 + R3() * 8), z = 3.4 + R3() * 7; town.add(W.bush(x, z, 0.35 + R3() * 0.4, 300 + i, ['#ff6f91', '#ffd24a', '#ffffff', '#c58cff'][i % 4])); }
    const petals = ['#ff6f91', '#ffd24a', '#ffffff', '#ff8a45'].map((c) => new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 5), W.mat(c), 70));
    const mtx = new THREE.Matrix4();
    for (const im of petals) { for (let i = 0; i < 70; i++) { let x = (R3() - 0.5) * 40, z = -7 + R3() * 18; if (Math.abs(x) < 7 && z > -5 && z < 4.4) x += 14 * Math.sign(x || 1); mtx.makeTranslation(x, 0.07, z); im.setMatrixAt(i, mtx); } town.add(im); }
  }
  const clouds = new THREE.Group(); scene.add(clouds);
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.35, fog: false });
  for (const [x, y, z, s] of [[-30, 14, -70, 2.6], [8, 19, -80, 3.2], [36, 12, -66, 2.2], [-6, 9, -90, 2]]) {
    const c = new THREE.Group();
    for (const [dx, dy, r] of [[0, 0, 1.6], [-1.6, -0.3, 1.1], [1.6, -0.3, 1.15], [0.7, 0.55, 1.1], [-0.8, 0.4, 0.95]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), cloudMat); m.position.set(dx, dy, 0); c.add(m); }
    c.position.set(x, y, z); c.scale.set(s, s * 0.8, s); clouds.add(c);
  }

  // ------------------------------------------------------------ modeller
  const loader = new GLTFLoader();
  const models = {};
  const ready = Promise.all([['female', 'character-female-c'], ['male', 'character-male-c'], ['worker', 'character-worker'], ['city', 'city']].map(([k, f]) => loader.loadAsync(`assets/models/${f}.glb`).then((g) => { models[k] = g; })))
    .then(() => {
      const find = (n) => models.city.scenes.find((s) => s.name === n);
      const fence = find('fence-low'), planter = find('planter'), small = find('tree-small');
      const fit = (src, width, x, z, ry = 0) => { if (!src) return; const o = src.clone(true); const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()); o.scale.setScalar(width / Math.max(sz.x, sz.z)); o.position.set(x, -bb.min.y * o.scale.y, z); o.rotation.y = ry; o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); town.add(o); };
      for (let i = 0; i < 6; i++) { fit(fence, 2.0, -12 + i * 2.05, -7.4); fit(fence, 2.0, 2.0 + i * 2.05, -7.4); }
      for (const x of [-8.6, 8.6]) { fit(planter, 1.3, x, 4.2); fit(planter, 1.1, x * 1.25, -0.5, 0.4); }
      for (const [x, z] of [[-11.6, 3], [11.6, 2.6], [-22, -11], [22, -11], [8, -24], [-9, -28]]) fit(small, 1.5, x, z);
    });

  // ------------------------------------------------------------ avlu
  let yardG = new THREE.Group(); scene.add(yardG);
  let cur = null; // { key, job, devices: [...], cast: [...], windows: [...], fx: [...] }
  const mixers = [];
  function disposeYard() {
    scene.remove(yardG);
    yardG.traverse((o) => { if (o.isMesh && !o.userData.keep && !o.isSkinnedMesh) o.geometry.dispose(); });
    yardG = new THREE.Group(); scene.add(yardG); mixers.length = 0;
  }
  function character(kind, x, z, height, ry) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; yardG.add(g);
    const src = models[kind];
    if (!src) return { g, x, z, act: () => {} };
    const o = skClone(src.scene);
    const bb = new THREE.Box3().setFromObject(src.scene), h = bb.max.y - bb.min.y;
    o.scale.setScalar(height / h); o.position.y = -bb.min.y * (height / h);
    o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; } });
    g.add(o);
    const mixer = new THREE.AnimationMixer(o); mixers.push(mixer);
    let playing = null;
    const act = (name) => {
      const clip = src.animations.find((a) => a.name === name);
      if (!clip || playing === name) return;
      mixer.stopAllAction(); mixer.clipAction(clip).play(); playing = name; if (still()) mixer.update(0.2);
    };
    act('idle');
    return { g, x, z, act };
  }
  function puffs(x, y, z, color, n = 6, size = 0.5) {
    const list = [];
    for (let i = 0; i < n; i++) { const s = sprite(color, size, 0); s.userData = { i: i / n, x, y, z, size }; yardG.add(s); list.push(s); }
    return { list, on: false };
  }
  function iceCubes(x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const m = new THREE.MeshStandardMaterial({ color: '#e9fbff', roughness: 0.05, transparent: true, opacity: 0.85, emissive: '#9fdcff', emissiveIntensity: 0.3 });
    [[-0.3, 0], [0.15, 0.2], [0.38, -0.15], [-0.05, -0.2]].forEach(([dx, dz], i) => { const c = W.add(g, W.rbox(0.22, 0.22, 0.22, 0.04), m, dx, 0, dz); c.rotation.set(i, i * 2, 0); });
    g.visible = false; yardG.add(g);
    return g;
  }
  function spotPos(spot) { return new THREE.Vector3(spot.p[0], spot.roof ? (spot.flat ? 2.62 : spot.p[1] + 0.03) : 0, spot.p[2]); }

  function buildYard(job) {
    disposeYard();
    const name = job.yard, m = job.mirrored ? -1 : 1;
    const c = { name, job, windows: [], devices: [], cast: [], rings: new Map(), lamps: [], steam: null, cold: null, tub: null, fan: null, cat: null, pot: null, night: [] };
    for (const o of job.occ) {
      if (o.art === 'house' || o.art === 'school') yardG.add(W.house({ x0: o.min[0], x1: o.max[0], z0: o.min[2], z1: o.max[2], wall: o.max[1], ridge: o.max[1] + 1.4, color: HOUSE_COLORS[name][0], roof: HOUSE_COLORS[name][1], chimney: o.art === 'house', windows: c.windows }));
      else if (o.art === 'hut') yardG.add(W.hut({ x0: o.min[0], x1: o.max[0], z0: o.min[2], z1: o.max[2], wall: o.max[1], windows: c.windows }));
      else if (o.art === 'walnut' || o.art === 'tree') yardG.add(W.roundTree(o.c[0], o.c[1], o.c[2], o.r, 11 + Math.round(o.r * 10)));
      else if (o.art === 'pine') yardG.add(W.pine(o.c[0], o.c[1], o.c[2], o.r, 7));
      else if (o.art === 'hedge') yardG.add(W.hedge(o));
      else if (o.art === 'awning') yardG.add(W.awning(o));
      else if (o.art === 'pergola') yardG.add(W.pergola(o));
      else if (o.art === 'cliff') yardG.add(W.rock(o.min, o.max, 12));
    }
    if (name === 'okul') { const f = W.flag(); f.position.set(-3.5 * m, 0, 0.3); yardG.add(f); }
    // yerler: ahşap döşeme ve halka
    for (const s of job.spots) {
      const p = spotPos(s);
      if (!s.roof) { const d = W.add(yardG, new THREE.CylinderGeometry(1.2, 1.26, 0.07, 32), W.mat('#e6cd9a'), p.x, 0.035, p.z); d.receiveShadow = true; }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(s.roof ? 0.78 : 1.12, 0.06, 8, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
      ring.rotation.x = s.roof && !s.flat ? -Math.PI / 2 + 35 * deg : -Math.PI / 2;
      ring.position.set(p.x, p.y + 0.14, p.z);
      yardG.add(ring); c.rings.set(s.id, ring);
    }
    // işe özgü eşyalar
    if (name === 'fatma' || name === 'hamam') {
      const t = W.tub(); t.position.set((name === 'hamam' ? 0 : -1.0) * m, 0, 3.0); if (name === 'hamam') t.scale.setScalar(1.35); yardG.add(t);
      c.tub = t; c.steam = puffs(t.position.x, name === 'hamam' ? 1.1 : 0.85, 3.0, '#ffffff', 8, 0.75); c.cold = iceCubes(t.position.x, name === 'hamam' ? 0.85 : 0.64, 3.0);
    }
    if (name === 'elif') {
      const tb = W.table(); tb.position.set(0.2, 0, 3.2); yardG.add(tb);
      const book = W.add(yardG, W.rbox(0.5, 0.08, 0.36, 0.02), W.mat('#b0413a'), 0.3, 0.82, 3.2); book.rotation.y = 0.3;
      const l = W.lantern(); l.position.set(-0.6, 0, 3.1); yardG.add(l); c.lamps.push({ g: l, on: false });
    }
    if (name === 'kemal') {
      const tb = W.table(); tb.position.set(0.1, 0, 3.0); yardG.add(tb);
      for (const [x, z] of [[-0.4, 3.15], [0.1, 2.85], [0.55, 3.15]]) { const b = W.add(yardG, new THREE.CylinderGeometry(0.17, 0.11, 0.12, 20), W.mat('#fff8ec'), x, 0.83, z); b.receiveShadow = true; }
      const k = W.cat(); k.position.set(2.2 * m, 0, 3.6); k.rotation.y = -0.8 * m; yardG.add(k); c.cat = k;
    }
    if (name === 'okul') {
      const tb = W.table('#e0a96a'); tb.position.set(0, 0, 3.0); yardG.add(tb);
      const f = W.fan(); f.position.set(-0.3, 0.77, 3.0); yardG.add(f); c.fan = f;
      const tab = W.add(yardG, W.rbox(0.42, 0.3, 0.04, 0.02), new THREE.MeshStandardMaterial({ color: '#2b3444', emissive: '#7fe3ff', emissiveIntensity: 0 }), 0.42, 0.95, 3.05); tab.rotation.x = -0.35; c.tablet = tab;
    }
    if (name === 'yayla') {
      for (const [x, z] of [[2.9, 2.6], [3.9, 2.9], [3.3, 3.9]]) yardG.add(W.hive(x * m, z));
      const l = W.lantern(); l.position.set(-0.2, 0, 0.45); yardG.add(l); c.lamps.push({ g: l, on: false });
    }
    if (name === 'meydan') {
      const items = [['panel', -5.4, false], ['panel', -1.8, true], ['isitici', 1.8, false], ['ocak', 5.4, false]];
      for (const [dev, x, aku] of items) {
        W.add(yardG, new THREE.CylinderGeometry(1.5, 1.65, 0.3, 40), W.mat('#efe1bf'), x, 0.15, 0).receiveShadow = true;
        const d = makeDevice(dev, false); d.position.set(x, 0.3, dev === 'panel' ? -0.3 : 0); yardG.add(d);
        const entry = { g: d, dev, aku, spot: { p: [x, 0.6, 0], own: false }, dir: 'guney', demo: true };
        if (dev === 'panel') {
          const l = W.lantern(); l.position.set(x + 0.95, 0.3, 0.7); yardG.add(l); entry.lamp = l;
          if (aku) { const b = W.battery(); b.position.set(x - 1.0, 0.3, 0.7); yardG.add(b); entry.battery = b; }
        }
        entry.steam = puffs(x, dev === 'isitici' ? 2.0 : 1.75, dev === 'isitici' ? -0.55 : 0, '#ffffff', 5, 0.55);
        c.devices.push(entry);
      }
      for (const x of [-9, 9]) yardG.add(W.roundTree(x, 2.4, -2.5, 1.7, 61));
    }
    for (const [kind, x, z, h, ry] of CAST[name] || []) c.cast.push(character(kind, x * m, z, h, ry * m));
    c.night = c.windows;
    cur = c;
    return c;
  }
  function makeDevice(dev, roofed) {
    return dev === 'panel' ? W.panel(roofed) : dev === 'isitici' ? W.heater(roofed) : W.oven();
  }
  let placed = null; // { key, entry }
  function place(job, b) {
    const spot = job.spots.find((s) => s.id === b.spot);
    const key = `${b.dev}@${b.spot}:${b.aku}:${b.dir}`;
    if (placed && placed.key === key && placed.yard === yardG) return;
    if (placed && placed.yard === yardG) for (const o of placed.objects) yardG.remove(o);
    placed = null; cur.devices = []; cur.steamDev = null;
    if (!spot) return;
    const p = spotPos(spot), objects = [];
    let entry = null;
    if (b.dev) {
      const roofed = !!spot.roof && !spot.flat;
      const d = makeDevice(b.dev, roofed);
      d.position.copy(p);
      if (b.dev !== 'ocak') d.rotation.y = DIR_ROT[b.dir];
      if (b.dev === 'ocak' && roofed) d.position.y -= 0.1;
      yardG.add(d); objects.push(d);
      entry = { g: d, dev: b.dev, aku: b.aku, spot, dir: b.dir };
      cur.devices.push(entry);
      cur.steamDev = puffs(p.x, p.y + (b.dev === 'ocak' ? 1.55 : 1.55), p.z - (b.dev === 'isitici' ? 0.5 : 0), '#ffffff', 5, 0.5);
      objects.push(...cur.steamDev.list);
      entry.pos = d.position.clone();
    }
    if (b.aku) {
      const bt = W.battery();
      if (spot.roof) bt.position.set(spot.flat ? 1.2 : 2.1, spot.flat ? 2.62 : 0, spot.flat ? -1.0 : 0.62); else bt.position.set(p.x + (p.x > 0 ? -1.15 : 1.15), 0, p.z + 0.7);
      yardG.add(bt); objects.push(bt); if (entry) entry.battery = bt;
    }
    placed = { key, objects, yard: yardG };
  }

  // ------------------------------------------------------------ güneş ve saat
  let time = 10, outcome = null, moodShown = null;
  const DAY = { top: '#2f8ce6', low: '#cfeeff' }, DUSK = { top: '#4b5fae', low: '#ffb27a' }, NIGHT = { top: '#0b1440', low: '#33468a' };
  function applyTime() {
    const t = time, s = R.sunDir(t), el = s[1];
    const day = clamp((el + 0.02) / 0.32), dusk = clamp(1 - Math.abs(el) / 0.3);
    const dark = clamp((-el) / 0.18);
    skyUni.top.value.copy(mix(NIGHT.top, DAY.top, day)).lerp(new THREE.Color(DUSK.top), dusk * 0.6);
    skyUni.low.value.copy(mix(NIGHT.low, DAY.low, day)).lerp(new THREE.Color(DUSK.low), dusk * 0.85);
    scene.fog.color.copy(skyUni.low.value);
    if (el > 0.02) {
      sun.position.set(s[0] * 40, s[1] * 40, s[2] * 40);
      sun.color.copy(mix('#ffab5c', '#fff3da', el * 2.6)); sun.intensity = 0.5 + 2.0 * clamp(el * 3.5);
    } else {
      sun.position.set(-14, 26, 18); sun.color.set('#b9ccff'); sun.intensity = 1.0 * dark + 0.3;
    }
    hemi.intensity = 1.05 + 0.2 * day;
    hemi.color.copy(mix('#98abf0', '#ffffff', day));
    stars.material.opacity = dark; moon.visible = dark > 0.2;
    cloudMat.emissiveIntensity = 0.05 + 0.3 * day; cloudMat.color.copy(mix('#7784b8', '#ffffff', day));
    const night = t >= 18.4;
    townWindows.forEach((win, i) => { for (const w of win) w.emissiveIntensity = night && i < litTown ? 0.95 : 0; });
    if (!cur) return;
    const job = cur.job;
    // pencereler: yalnız iş sonucu tuttuysa ya da elektrik/sıcak su evde işe yarıyorsa akşam yanar
    const lampOn = night && !!outcome && outcome.night > 0 && t < 18.4 + outcome.night;
    for (const w of cur.night) w.emissiveIntensity = lampOn ? 1 : 0;
    for (const l of cur.lamps) { l.g.userData.glow.emissiveIntensity = lampOn ? 1.6 : 0; l.on = lampOn; }
    for (const d of cur.devices) animateDevice(d, t, s);
    if (cur.fan) { const on = !!outcome && outcome.dev === 'panel' && outcome.day > 0 && powerNow(cur.devices[0], t) > 0.25; cur.fanOn = on; cur.tablet.material.emissiveIntensity = on ? 0.8 : 0; }
    if (cur.tub) {
      const evening = t >= 18.2 && !!outcome;
      const warm = evening && outcome.ok && outcome.temp >= R.LIMIT.sicak;
      const temp = outcome?.temp ?? 18;
      cur.tub.userData.water.color.copy(evening ? mix('#6fc9ff', '#ffd9b0', (temp - 22) / 30) : new THREE.Color('#7fd3f7'));
      cur.steam.on = warm; cur.cold.visible = evening && !warm;
    }
  }
  let litTown = 0;
  const powerNow = (d, t) => (d && d.dev === 'panel' && cur ? R.power(cur.job, d.spot, d.dir, t) : 0);
  const heatTo = (d, t) => { let a = 0, ref = 0; for (let x = 6.125; x < 18; x += 0.25) { const v = R.power(cur.job, d.spot, d.dir, x); if (x <= t) a += v; ref += R.power({ occ: [] }, d.spot, 'guney', x); } return a / ref; };
  function animateDevice(d, t, s) {
    const job = cur.job, sunny = t > 6 && t < 18 && R.lit(d.demo ? { occ: [] } : job, d.spot, t);
    const jobX = d.demo ? { occ: [] } : job;
    const stored = (() => { let a = 0, ref = 0; for (let x = 6.125; x < 18; x += 0.25) { if (x <= t) a += R.power(jobX, d.spot, d.dir, x); ref += R.power({ occ: [] }, d.spot, 'guney', x); } return a / ref; })();
    const nightHours = d.aku && d.dev === 'panel' ? R.lampHours(R.share(jobX, d.spot, d.dir)) : 0;
    const p = R.power(jobX, d.spot, d.dir, t);
    if (d.dev === 'panel') d.g.userData.face.emissiveIntensity = clamp(p) * 0.55;
    if (d.battery) d.battery.userData.leds.forEach((l, i) => { const used = t > 18.4 ? clamp((t - 18.4) / 6) : 0; l.material.emissiveIntensity = stored - used * 0.6 > (i + 0.4) / 3.6 ? 1.2 : 0; });
    if (d.lamp) d.lamp.userData.glow.emissiveIntensity = (d.aku ? t >= 18.4 && t < 18.4 + nightHours : sunny && p > 0.35) ? 1.6 : 0;
    if (d.dev === 'isitici') { d.g.userData.glass.emissiveIntensity = sunny ? clamp(p) * 0.35 : 0; d.g.userData.band.color.copy(mix('#6fb6e8', '#ff5a32', (stored - 0.15) / 0.75)); d.g.userData.band.emissiveIntensity = clamp((stored - 0.5) * 0.9); }
    if (d.dev === 'ocak') {
      const dish = d.g.userData.dish, dir = new THREE.Vector3(s[0], Math.max(0.25, s[1]), s[2]).normalize();
      const tilted = new THREE.Vector3(0, 1, 0).lerp(dir, 0.55).normalize();
      dish.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tilted);
      d.g.userData.inner.emissiveIntensity = sunny ? 0.28 : 0;
    }
    const st = d.demo ? d.steam : cur.steamDev;
    if (st) st.on = d.dev === 'ocak' ? sunny && t > 10.4 && t < 14.5 : d.dev === 'isitici' ? stored > 0.66 && t > 12 : false;
  }

  // ------------------------------------------------------------ kamera
  let area = null, view = { w: 1, h: 1 };
  function frameCamera() {
    const { w, h } = view;
    const a = area || { left: 0, top: 0, right: w, bottom: h };
    const fw = Math.max(200, a.right - a.left), fh = Math.max(160, a.bottom - a.top);
    const meydan = cur?.name === 'meydan';
    const needW = meydan ? 15.5 : 13.2, needH = meydan ? 6.4 : 7.4;
    const tan = Math.tan((camera.fov / 2) * deg);
    const dist = Math.max((needH * h) / fh / (2 * tan), (needW * w) / fw / (2 * tan * (w / h)));
    const az = (cur?.name === 'yayla' ? 76 : meydan ? 6 : 13) * (cur?.job.mirrored ? -1 : 1) * deg;
    const el = (cur?.name === 'yayla' ? 33 : meydan ? 24 : 26) * deg;
    const target = new THREE.Vector3(0, meydan ? 0.9 : 1.5, 0.6);
    camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist);
    camera.aspect = w / h;
    camera.lookAt(target);
    camera.setViewOffset(w, h, w / 2 - (a.left + a.right) / 2, h / 2 - (a.top + a.bottom) / 2, w, h);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w !== view.w || h !== view.h) { view = { w, h }; renderer.setSize(w, h, false); }
  }

  // ------------------------------------------------------------ döngü
  let last = 0, clock = 0, running = true, frames = 0;
  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);
    if (now - last < 30) return;
    const dt = Math.min(0.08, (now - last) / 1000 || 0.03); last = now;
    if (!still()) clock += dt;
    if (!still()) { for (const m of mixers) m.update(dt); clouds.children.forEach((c, i) => { c.position.x += dt * (0.25 + i * 0.07); if (c.position.x > 60) c.position.x = -60; }); }
    if (cur) {
      for (const [id, ring] of cur.rings) { const on = cur.selected === id; ring.material.color.set(on ? '#ffd21f' : '#ffffff'); ring.visible = cur.showRings; const k = on ? 1 + Math.sin(clock * 4) * 0.05 : 1; ring.scale.setScalar(k); ring.material.opacity = on ? 1 : 0.75; }
      const all = [cur.steam, cur.steamDev, ...cur.devices.map((d) => d.steam)].filter(Boolean);
      for (const p of all) for (const s of p.list) { const u = s.userData, k = (clock * 0.45 + u.i) % 1; s.material.opacity = p.on ? 0.75 * Math.sin(k * Math.PI) : 0; s.position.set(u.x + Math.sin(k * 5 + u.i * 9) * 0.18, u.y + k * 1.1, u.z); s.scale.setScalar(u.size * (0.6 + k)); }
      if (cur.fanOn && !still()) cur.fan.userData.blades.rotation.z += dt * 14;
      if (cur.cat) { cur.cat.userData.head.rotation.y = Math.sin(clock * 0.9) * 0.35; cur.cat.userData.tail.rotation.y = Math.sin(clock * 2) * 0.2; }
      const mood = moodShown;
      cur.cast.forEach((c, i) => {
        c.g.position.x = c.x + (mood === 'sad' && !still() ? Math.sin(clock * 34 + i) * 0.035 : 0);
        c.g.position.y = mood === 'happy' && !still() ? Math.abs(Math.sin(clock * 5 + i)) * 0.28 : 0;
      });
    }
    renderer.render(scene, camera);
    frames++;
  }
  requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => { const on = !document.hidden; if (on && !running) { running = true; requestAnimationFrame(tick); } else if (!on) running = false; });

  // ------------------------------------------------------------ küçük resimler
  const thumbs = {};
  function thumb(dev) {
    if (thumbs[dev]) return thumbs[dev];
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight('#ffffff', '#6a7f9a', 1.6));
    const l = new THREE.DirectionalLight('#fff0d0', 2.2); l.position.set(2, 4, 3); sc.add(l);
    const o = dev === 'aku' ? W.battery() : makeDevice(dev, false);
    if (dev === 'aku') o.scale.setScalar(1.9);
    sc.add(o);
    const cam = new THREE.PerspectiveCamera(28, 4 / 3, 0.1, 50);
    cam.position.set(2.6, 2.7, 4.4); cam.lookAt(0, 0.75, 0);
    const size = new THREE.Vector2(); renderer.getSize(size); const pr = renderer.getPixelRatio();
    renderer.setPixelRatio(1); renderer.setSize(240, 180, false);
    renderer.setClearColor('#000000', 0);
    renderer.render(sc, cam);
    const out = document.createElement('canvas'); out.width = 240; out.height = 180;
    out.getContext('2d').drawImage(renderer.domElement, 0, 0);
    thumbs[dev] = out.toDataURL('image/png');
    renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false);
    return thumbs[dev];
  }

  return {
    ready,
    thumb,
    // s: { key, job, build, res, step, selected, rings, town }
    sync(s) {
      resize();
      const rebuilt = !cur || cur.key !== s.key;
      if (rebuilt) { buildYard(s.job); cur.key = s.key; placed = null; }
      if (s.job.yard !== 'meydan') place(s.job, s.build);
      cur.selected = s.build?.spot || null; cur.showRings = !!s.rings;
      outcome = s.res; litTown = s.town || 0;
      area = s.area || null;
      frameCamera(); applyTime();
    },
    setTime(t) { time = t; applyTime(); },
    mood(m) { moodShown = m; if (cur) for (const c of cur.cast) c.act(m === 'happy' ? 'jump' : 'idle'); },
    project(p) {
      const v = new THREE.Vector3(p[0], p[1], p[2]).project(camera);
      return { x: ((v.x + 1) / 2) * view.w, y: ((1 - v.y) / 2) * view.h };
    },
    spotPoint(spot) { const p = spotPos(spot); return [p.x, p.y + (spot.roof ? 0.2 : 0.1), p.z + (spot.roof ? 0 : 0.6)]; },
    castPoint() { const c = cur?.cast[0]; return c ? [c.x, 2.3, c.z] : null; },
    camera: () => camera,
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, frames }),
    stop() { running = false; },
  };
}
