// Spor Hakemi — üç boyutlu okul sahası. Yalnız durumu gösterir; kural ve karar rules.js'tedir.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { makeKid } from './kid.js';
import * as ERA from './era-graphics.js';
import { createScenes } from './scenes.js';

const RED = 0xd23b2f, BLUE = 0x2465cf, YELLOW = 0xffd21f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
const ramp = (m, a, b) => Math.max(0, Math.min(1, (m - a) / (b - a)));
const DARK = 0x1b1f2e;
// Takım forması = gövde rengi. Hakem, açılış resmindeki kız: kıvırcık saç, sarı forma, siyah şort, kol saati, düdük.
const CAST = {
  ref: { skin: 0xdca57c, hair: 'curly', hairColor: 0x3b2316, girl: true, shirt: YELLOW, trim: DARK, shorts: DARK, socks: DARK, shoes: 0x23283a, watch: true, whistle: true, scale: 1.04 },
  deniz: { number: '7', skin: 0xb87a52, hair: 'ponytail', hairColor: 0x24150e, girl: true, shirt: RED, shorts: 0x2b3147, socks: 0xf2f2f2, shoes: 0x3a4568 },
  mert: { number: '10', skin: 0xe2ac84, hair: 'crop', hairColor: 0x4a2c18, shirt: RED, shorts: 0x2b3147, socks: RED, shoes: 0x20242f },
  ece: { number: '8', skin: 0xf0c3a0, hair: 'hijab', hairColor: 0x3a241a, scarf: 0x27324f, girl: true, shirt: BLUE, sleeve: 0x27324f, legs: 0x27324f, shorts: 0x27324f, socks: BLUE, shoes: 0xe8e8ee, scale: 0.98 },
  can: { number: '5', skin: 0xeab894, hair: 'short', hairColor: 0x2b1a10, glasses: true, shirt: BLUE, shorts: 0x2b3147, socks: 0xf2f2f2, shoes: 0x20242f, scale: 0.97 },
  ali: { number: '4', skin: 0x9a6242, hair: 'curly', hairColor: 0x17100b, shirt: RED, shorts: 0x2b3147, socks: RED, shoes: 0xe8e8ee, scale: 1.01 },
  sude: { number: '9', skin: 0xd9a078, hair: 'bun', hairColor: 0x6b3f1f, girl: true, shirt: BLUE, shorts: 0x2b3147, socks: BLUE, shoes: 0x20242f, scale: 0.99 },
  ada: { skin: 0xf2cbaa, hair: 'bob', hairColor: 0x7a4a22, girl: true, shirt: 0x1f9d55, shorts: 0x2b3147, socks: 0xf2f2f2, shoes: 0x3a4568, scale: 0.97 },
  little: { skin: 0xeab894, hair: 'bob', hairColor: 0x3b2316, shirt: 0xff8a3d, shorts: 0x3d5a80, socks: 0xf2f2f2, shoes: 0xd23b2f, scale: 0.66 },
  hoca: { skin: 0xc99470, hair: 'short', hairColor: 0x2a2a2e, shirt: 0x6b4f9a, sleeve: 0x6b4f9a, legs: 0x2b3147, shorts: 0x2b3147, socks: 0x2b3147, shoes: 0x20242f, scale: 1.22 },
};
const PAIRS = [['mert', 'ece'], ['ece', 'mert'], ['ali', 'sude']]; // [kırmızı ya da mavi süren, savunan]

export async function createWorld(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const settings = { quality: 'HIGH', reducedMotion };
  const gfx = ERA.configureRenderer(THREE, renderer, { ...settings, exposure: 1.05 });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7fb4e8);
  const camera = new THREE.PerspectiveCamera(42, 2, 0.1, 200);

  const texLoader = new THREE.TextureLoader();
  const tex = async (name, rep) => {
    const t = await texLoader.loadAsync(`assets/${name}.webp`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  };
  const [sky, grass, paving] = await Promise.all([tex('backdrop'), tex('grass', [6, 4]), tex('paving', [14, 14])]);
  sky.wrapS = THREE.MirroredRepeatWrapping; sky.repeat.set(4, 1);

  scene.add(new THREE.HemisphereLight(0xdfefff, 0x7a6a4a, 1.5));
  const sun = new THREE.DirectionalLight(0xffedc8, 2.0);
  sun.position.set(-12, 18, 9);
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  ERA.configureDirectionalShadow(sun, settings);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const mats = new Map();
  const mat = (color, rough = 0.85) => {
    const k = `${color}:${rough}`;
    if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough }));
    return mats.get(k);
  };
  function mesh(geo, material, x = 0, y = 0, z = 0, parent = scene, cast = true) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m);
    return m;
  }
  const box = (w, h, d, color, x, y, z, parent, cast) => mesh(new THREE.BoxGeometry(w, h, d), mat(color), x, y, z, parent, cast);
  const flat = (geo, material, x, y, z, parent = scene) => { const m = mesh(geo, material, x, y, z, parent, false); m.rotation.x = -Math.PI / 2; return m; };

  // ——— zemin, çizgiler, çevre ———
  flat(new THREE.PlaneGeometry(56, 56), new THREE.MeshStandardMaterial({ map: paving, roughness: 0.95 }), 0, -0.02, 0);
  flat(new THREE.PlaneGeometry(19.2, 13.2), new THREE.MeshStandardMaterial({ map: grass, roughness: 0.92 }), 0, 0, 0);
  const white = mat(0xf6f3e6, 0.9);
  const line = (w, d, x, z) => flat(new THREE.PlaneGeometry(w, d), white, x, 0.006, z);
  line(18, 0.09, 0, -6); line(18, 0.09, 0, 6); line(0.09, 12, -9, 0); line(0.09, 12, 9, 0); line(0.09, 12, 0, 0);
  flat(new THREE.RingGeometry(1.75, 1.84, 48), white, 0, 0.007, 0);
  for (const sx of [-1, 1]) { line(2.6, 0.09, sx * 7.7, -3); line(2.6, 0.09, sx * 7.7, 3); line(0.09, 6, sx * 6.4, 0); }

  const cyl = mesh(new THREE.CylinderGeometry(26, 26, 27, 64, 1, true), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, toneMapped: false, fog: false }), 0, 13.2, 0, scene, false);
  cyl.receiveShadow = false;

  const goals = {};
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 9, 0, 0); scene.add(g);
    const post = (h, x, y, z, rx, rz) => { const m = mesh(new THREE.CylinderGeometry(0.07, 0.07, h, 12), mat(0xffffff, 0.5), x, y, z, g); m.rotation.x = rx || 0; m.rotation.z = rz || 0; };
    for (const z of [-1.5, 1.5]) { post(2, 0, 1, z); post(1.25, sx * 0.55, 0.55, z, 0, sx * 0.9); }
    post(3.1, 0, 2, 0, Math.PI / 2);
    const pts = [];
    for (let z = -1.5; z <= 1.51; z += 0.3) pts.push(V(0, 2, z), V(sx * 1.05, 0, z));
    for (let t = 0; t <= 1.01; t += 0.2) pts.push(V(sx * 1.05 * t, 2 * (1 - t), -1.5), V(sx * 1.05 * t, 2 * (1 - t), 1.5));
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })));
    goals[sx] = g;
  }

  // Kenney CC0 şehir parçaları: ağaç, bina, çit, huni.
  const loader = new GLTFLoader();
  const load = (n) => loader.loadAsync(`assets/models/${n}.glb`);
  const city = await load('city');
  function prop(name, height, x, z, rot = 0, parent = scene) {
    const src = city.scene.getObjectByName(name);
    if (!src) return null;
    const o = src.clone(true), holder = new THREE.Group();
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); holder.add(o); holder.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(holder), s = height / (b.max.y - b.min.y);
    o.position.y -= b.min.y; holder.scale.setScalar(s); holder.position.set(x, 0, z); holder.rotation.y = rot;
    o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    parent.add(holder);
    return holder;
  }
  for (const [x, z, h] of [[-13, -9, 4.2], [13, -9.5, 4.6], [-14.5, 3, 3.8], [14.5, 6, 4], [-11, 12, 3.4], [11, 12.5, 4.2]]) prop('tree-large', h, x, z);
  for (const [x, z] of [[-11, -10.5], [11.5, -12], [-12, 8], [12, 9]]) prop('tree-small', 1.7, x, z);
  for (let x = -10.5; x <= 10.5; x += 3.5) { prop('fence-low', 0.8, x, -8.6); }
  for (const [x, z] of [[-9, -6], [9, -6], [-9, 6]]) prop('construction-cone', 0.55, x, z);

  // Okul sahasına ait her şey bir arada: başka salon ya da saha gösterilirken gizlenir.
  const yardEnv = new THREE.Group();
  const sky360 = cyl;
  scene.children.filter((o) => o !== sky360 && (o.isMesh || o.isGroup)).forEach((o) => yardEnv.add(o));
  scene.add(yardEnv);

  // ——— T1 eşyaları ———
  const items = {};
  const group = (name) => { const g = new THREE.Group(); scene.add(g); items[name] = g; return g; };
  const water = group('su');
  const wm = new THREE.MeshPhysicalMaterial({ color: 0x6fc3ff, roughness: 0.06, metalness: 0.15, clearcoat: 1, transparent: true, opacity: 0.82 });
  [[0, 0, 0.8], [0.62, 0.28, 0.46], [-0.55, -0.32, 0.4], [0.2, -0.55, 0.26]].forEach(([x, z, r], i) => flat(new THREE.CircleGeometry(r, 28), wm, x, 0.012 + i * 0.001, z, water));
  const hose = mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 32, Math.PI * 1.7), mat(0x2e9e57), -1.15, 0.06, 0.2, water); hose.rotation.x = Math.PI / 2;
  const bag = group('canta');
  box(0.62, 0.72, 0.34, 0xe2602c, 0, 0.38, 0, bag); box(0.46, 0.34, 0.12, 0xf08a3c, 0, 0.28, 0.21, bag); box(0.5, 0.14, 0.36, 0x9c3a16, 0, 0.72, 0, bag);
  for (const x of [-0.18, 0.18]) { const t = mesh(new THREE.TorusGeometry(0.28, 0.035, 6, 24, Math.PI), mat(0x3a2b25), x, 0.03, 0.45, bag); t.rotation.x = Math.PI / 2; }
  // Desenli top tek parça çizilir (çizim sayısı düşük kalır).
  function makeBall(color, dark) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const x = c.getContext('2d'), css = (n) => `#${n.toString(16).padStart(6, '0')}`;
    x.fillStyle = css(color); x.fillRect(0, 0, 256, 128); x.fillStyle = css(dark);
    for (const [u, v] of [[20, 34], [105, 30], [190, 36], [62, 68], [148, 66], [232, 70], [20, 100], [105, 98], [190, 102]]) { x.beginPath(); x.ellipse(u, v, 15, 12, 0, 0, Math.PI * 2); x.fill(); }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const m = mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshStandardMaterial({ map, roughness: 0.45 }));
    m.scale.setScalar(0.9);
    return m;
  }
  const oldBall = makeBall(0xb8a58a, 0x5d4a37); items.eskitop = oldBall;
  const loose = group('kale'); // gevşek kalenin arkasındaki (henüz) boş yer ve kum torbaları
  const bags = [-1, 1].map((z) => { const m = mesh(new THREE.CapsuleGeometry(0.16, 0.5, 4, 12), mat(0xc9a35f), 0.95, 0.16, z, loose); m.rotation.x = Math.PI / 2; return m; });
  const cone = group('huni'); prop('construction-cone', 0.55, 0, 0, 0, cone);
  const hole = group('cukur');
  flat(new THREE.CircleGeometry(0.42, 22), mat(0x4a3622, 1), 0, 0.012, 0, hole);
  flat(new THREE.RingGeometry(0.4, 0.56, 22), mat(0x8a6a44, 1), 0, 0.014, 0, hole);
  for (let i = 0; i < 6; i++) mesh(new THREE.DodecahedronGeometry(0.08), mat(0x7a5c3a), Math.cos(i) * 0.55, 0.05, Math.sin(i) * 0.55, hole);
  const rope = group('ip');
  const curve = new THREE.CatmullRomCurve3([V(-0.8, 0.04, 0), V(-0.3, 0.04, 0.35), V(0, 0.04, -0.25), V(0.35, 0.04, 0.3), V(0.8, 0.04, -0.05)]);
  mesh(new THREE.TubeGeometry(curve, 48, 0.035, 8), mat(0xd64550), 0, 0, 0, rope);
  for (const e of [0, 1]) { const q = curve.getPoint(e); mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 10), mat(0x2f6fd0), q.x, 0.07, q.z, rope).rotation.z = Math.PI / 2; }
  const bottles = group('matara');
  for (const [x, z, a, col] of [[-0.3, 0, 1.4, 0x35b6c9], [0.25, 0.2, -0.6, 0xe86aa0]]) { const b = mesh(new THREE.CapsuleGeometry(0.11, 0.34, 4, 14), mat(col, 0.35), x, 0.12, z, bottles); b.rotation.set(0, a, Math.PI / 2); }
  const flag = group('bayrak');
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 8), mat(0xf2f2f2), 0, 0.6, 0, flag);
  box(0.42, 0.26, 0.03, 0xffc531, 0.22, 1.05, 0, flag);
  const bench = group('bank');
  for (const z of [-0.18, 0.06]) box(2.2, 0.1, 0.2, 0xb5793f, 0, 0.55, z, bench);
  box(2.2, 0.2, 0.08, 0xc98a4b, 0, 0.95, -0.34, bench);
  for (const x of [-0.95, 0.95]) { box(0.1, 0.55, 0.4, 0x45506a, x, 0.27, -0.05, bench); box(0.08, 0.5, 0.08, 0x45506a, x, 0.82, -0.32, bench); }

  // sağlık masası
  const table = new THREE.Group(); table.position.set(5.6, 0, -7.2); scene.add(table);
  box(1.7, 0.09, 0.8, 0xf3efe4, 0, 0.9, 0, table);
  for (const x of [-0.75, 0.75]) for (const z of [-0.3, 0.3]) box(0.08, 0.9, 0.08, 0x8a93a8, x, 0.45, z, table);
  box(0.55, 0.32, 0.32, 0x1f9d55, -0.3, 1.11, 0, table); box(0.2, 0.06, 0.02, 0xffffff, -0.3, 1.12, 0.17, table);
  for (const x of [0.25, 0.5]) mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 14), mat(0x7fd0f0, 0.3), x, 1.1, 0, table);

  // ——— oyuncular ———
  function makePerson(key) {
    const kid = makeKid(CAST[key]), root = kid.root;
    scene.add(root);
    // Takım rengi ayak altında da okunur.
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 28), new THREE.MeshBasicMaterial({ color: CAST[key].shirt, transparent: true, opacity: 0.8 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.014; root.add(disc);
    return {
      root, key, kid, disc,
      play: (n) => kid.play(n), anim: () => kid.anim(), update: (dt, snap) => kid.update(dt, snap),
      at(x, z, face) { root.visible = true; root.position.set(x, 0, z); if (face !== undefined) root.rotation.y = face; },
      face(x, z) { root.rotation.y = Math.atan2(x - root.position.x, z - root.position.z); },
      get pos() { return root.position; },
    };
  }
  const people = Object.fromEntries(Object.keys(CAST).map((k) => [k, makePerson(k)]));
  const chair = new THREE.Group(); people.ada.root.add(chair);
  for (const x of [-0.34, 0.34]) { const w = mesh(new THREE.TorusGeometry(0.33, 0.045, 8, 28), mat(0x26304a, 0.4), x, 0.37, -0.1, chair); w.rotation.y = Math.PI / 2; const f = mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 16), mat(0x26304a), x * 0.75, 0.12, 0.34, chair); f.rotation.y = Math.PI / 2; box(0.05, 0.05, 0.5, 0x8a93a8, x * 0.7, 0.5, 0.02, chair); }
  box(0.52, 0.06, 0.42, 0x3d4d75, 0, 0.47, -0.04, chair); box(0.52, 0.46, 0.06, 0x3d4d75, 0, 0.73, -0.27, chair); box(0.4, 0.04, 0.18, 0x3d4d75, 0, 0.13, 0.42, chair);

  const balls = { play: makeBall(0xffffff, 0x1c2540), extra: makeBall(0xffa62b, 0x7a3b08), behind: makeBall(0xffa62b, 0x7a3b08) };
  const disc = new THREE.Group(); scene.add(disc);
  mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.07, 28), mat(0xff4f9a, 0.4), 0, 0, 0, disc);
  mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 28), mat(0xffffff, 0.4), 0, 0.045, 0, disc).rotation.x = Math.PI / 2;

  // ——— ilk yardım nesneleri ———
  const aid = { cold: new THREE.Group(), wrap: new THREE.Group(), raise: new THREE.Group(), bag: new THREE.Group() };
  Object.values(aid).forEach((g) => scene.add(g));
  box(0.26, 0.13, 0.2, 0xf4f1e8, 0, 0, 0, aid.cold); box(0.27, 0.06, 0.12, 0x58b7e8, 0, 0.07, 0, aid.cold);
  for (let i = 0; i < 4; i++) { const t = mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 18), mat(0xf7e9d2), 0, 0, -0.09 + i * 0.056, aid.wrap); t.scale.set(1, 1.15, 1); }
  box(0.46, 0.16, 0.34, 0x8d6cc4, 0, 0, 0, aid.raise);
  box(0.72, 0.42, 0.42, 0xd32f2f, 0, 0.22, 0, aid.bag); box(0.3, 0.09, 0.02, 0xffffff, 0, 0.26, 0.22, aid.bag); box(0.09, 0.3, 0.02, 0xffffff, 0, 0.26, 0.22, aid.bag);
  const grip = mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 18, Math.PI), mat(0x22283a), 0, 0.44, 0, aid.bag); grip.castShadow = true;

  // Zemindeki seçim halkaları
  const ringMat = new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  const rings = Array.from({ length: 6 }, () => { const r = flat(new THREE.RingGeometry(0.62, 0.8, 36), ringMat, 0, 0.02, 0); r.visible = false; return r; });

  const scenes = createScenes({ THREE, scene, people, balls, disc, yardEnv, mesh, box, mat, flat });

  // ——— sahne kurguları ———
  const P = V(1.2, 0, 0.3);
  const VIEW_AT = { v1: V(-2.6, 0, 3.7), v2: V(5.3, 0, 2.6), v3: V(1.4, 0, -4.4) };
  const viewPos = (clip, v) => {
    const kind = clip.views[v], k = kind === 'far' ? 2.3 : 1;
    return V(P.x + (VIEW_AT[v].x - P.x) * k, 0, P.z + (VIEW_AT[v].z - P.z) * k);
  };
  const toP = (from) => V(P.x - from.x, 0, P.z - from.z).normalize();
  const camFor = (from) => V(from.x, 1.05, from.z).addScaledVector(toP(from), 0.3);
  const LOOSE = [V(-5, 0, 2.7), V(-2.2, 0, -3.1), V(3.6, 0, 2.4), V(4.6, 0, -2.8), V(-5.4, 0, -1.6), V(1.2, 0, 3.4)];
  const spotFor = (sc) => {
    const out = { kale: V(sc.flip * 9, 0, 0), huni: V(sc.flip * 9, 0, 6), bank: V(-sc.flip * 4.5, 0, -7.6), bayrak: V(-sc.flip * 9, 0, 6) };
    Object.entries(sc.place).forEach(([id, i]) => { out[id] = LOOSE[i]; });
    return out;
  };
  const AT = [V(1.2, 0, 1), V(-4, 0, -0.6), V(3.8, 0, -1.2), V(-1.6, 0, 1.6)]; // sakatlanmanın yeri
  let anchors = {};

  const cam = { pos: V(0, 9, 16), look: V(0, 0, 0), wantPos: V(0, 9, 16), wantLook: V(0, 0, 0), yaw: 0 };
  let shown = 0, st = null, prevStep = '', labels = [], stageT = 0, wrongT = 0, wrongKind = '', first = true;
  const resetPeople = () => { Object.values(people).forEach((p) => { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.disc.visible = true; }); Object.values(balls).forEach((b) => { b.visible = false; }); disc.visible = false; Object.values(aid).forEach((g) => { g.visible = false; }); rings.forEach((r) => { r.visible = false; }); };

  // Bir oyuncuyu yeni yerine yürütür; uzaklığa göre yürür ya da durur.
  function move(p, x, z, dt, speed = 4.2, idle = 'idle', face) {
    const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz);
    p.root.visible = true;
    if (first || d < 0.04) { p.pos.set(x, 0, z); if (face) p.face(face.x, face.z); p.play(idle); return true; }
    const stepLen = Math.min(d, speed * dt);
    p.pos.x += dx / d * stepLen; p.pos.z += dz / d * stepLen;
    p.root.rotation.y = Math.atan2(dx, dz);
    p.play(idle === 'wheel' ? 'wheel' : speed > 3 ? 'run' : 'walk');
    return false;
  }
  // Klip içi hareket: konum doğrudan ana bağlıdır (geri sarılabilir).
  function actor(p, x, z, pose, faceX, faceZ) { p.at(x, z); p.face(faceX, faceZ); p.play(pose); }
  const sitting = (p) => { p.disc.visible = false; };

  const world = {
    anchor: (name) => anchors[name] || null,
    setState(S) { st = S; },
    orbit(d) { cam.yaw = Math.max(-0.9, Math.min(0.9, cam.yaw + d)); },
    labels: () => labels,
    project(v) {
      const p = v.clone().project(camera), w = canvas.clientWidth, h = canvas.clientHeight;
      return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, visible: p.z < 1 };
    },
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, profile: gfx.name, moment: shown }),
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h);
      camera.fov = camera.aspect < 1.4 ? 58 : 42; camera.updateProjectionMatrix();
    },
    frame(dt, t, playing) {
      if (!st) return;
      const S = st, sc = S.sc, task = window.GAME_RULES.TASKS[S.ti];
      const key = `${S.step === 'intro' ? 'intro' : task}:${S.ci}:${S.round}:${S.records.length}`;
      if (key !== prevStep) { prevStep = key; first = true; cam.yaw = 0; shown = S.moment; stageT = 0; resetPeople(); }
      stageT += dt;
      // Gösterilen an, kural anına yumuşakça yaklaşır.
      if (first || S.moment < shown) shown = S.moment; else shown = Math.min(S.moment, shown + dt / (playing || 0.45));
      const m = shown, moving = Math.abs(S.moment - shown) > 0.01;
      labels = []; anchors = {};
      const { ref, ada } = people;
      goals[-1].rotation.z = 0; goals[1].rotation.z = 0;
      Object.values(items).forEach((o) => { o.visible = false; }); bags.forEach((b) => { b.visible = false; });
      cone.visible = bench.visible = flag.visible = true;
      const generic = S.step !== 'intro' && window.GAME_RULES.DEF[task];
      if (!generic) scenes.hide();
      const adaHome = () => move(ada, 6.9, -7.1, dt, 1, 'wheel', V(0, 0, 0));

      if (S.step === 'intro') {
        // Açılış: hakem önde, takım arkasında.
        ref.at(-1.6, 2.6, 0.15); ref.play('wave');
        [['deniz', 0.6, -0.6], ['mert', 1.9, -1.2], ['ece', -0.3, -1.4], ['can', -1.6, -1.6], ['sude', -4.4, -0.2], ['ali', -3, -0.9]].forEach(([k, x, z], i) => move(people[k], x, z, dt, 2, i % 2 ? 'cheer' : 'idle', V(x, 0, 12)));
        adaHome();
        cone.visible = bench.visible = flag.visible = false;
        balls.play.visible = true; balls.play.position.set(-0.6, 0.22, 2.9);
        cam.wantLook.set(0.2, 0.85, 1.2); cam.wantPos.set(0.2, 2.0, 7.3);
      } else if (generic) {
        cone.visible = bench.visible = flag.visible = false;
        scenes.frame({ S, task, m, moving, stageT, first, dt, anchors, cam, reducedMotion, rings });
      } else if (task === 'T1') {
        const done = (id) => S.resolved.includes(id), spots = spotFor(sc);
        cone.position.copy(spots.huni); bench.position.copy(spots.bank); flag.position.copy(spots.bayrak); loose.position.copy(spots.kale); loose.scale.x = sc.flip;
        sc.items.forEach((id) => {
          const o = items[id], sp = spots[id];
          if (!o || id === 'kale' || id === 'huni' || id === 'bank' || id === 'bayrak') return;
          o.visible = !(done(id) && (id === 'su' || id === 'cukur'));
          o.position.set(sp.x, id === 'eskitop' ? 0.22 : 0, sp.z);
          if (done(id)) o.position.z = 7.3 + (id === 'ip' ? 0.3 : 0);
        });
        bags.forEach((b) => { b.visible = sc.items.includes('kale') && done('kale'); });
        goals[sc.flip].rotation.z = sc.items.includes('kale') && !done('kale') ? Math.sin(t * 2.4) * 0.035 : 0;
        let target = V(0, 0, 4.2), at = V(0, 0, 0);
        if (S.sel) { const sp = spots[S.sel]; at = sp; target = V(sp.x + (sp.x > 0 ? -1.5 : 1.5), 0, sp.z < -6 ? sp.z + 1.4 : sp.z > 5 ? sp.z - 1.2 : sp.z + 0.3); if (S.sel === 'kale') target.set(sp.x - sc.flip * 1.9, 0, 0.8); }
        const there = move(ref, target.x, target.z, dt, 5, S.step === 'judge' ? 'idle' : 'ready', S.sel ? at : V(0, 0, 10));
        if (there && S.step === 'kickoff') ref.play('whistle');
        move(ada, 6.9, -7.1, dt, 1, 'wheel', V(0, 0, 0));
        [['deniz', -2.4, -7.2], ['mert', -1.2, -7.4], ['ece', 0, -7.2], ['can', 1.2, -7.4], ['ali', 2.4, -7.2], ['sude', -3.6, -7.4]].forEach(([k, x, z], i) => move(people[k], x, z, dt, 2, i % 3 === 1 ? 'cheer' : 'idle', V(x, 0, 6)));
        if (S.sel) { cam.wantLook.set(at.x, 0.4, at.z); cam.wantPos.set(at.x * 0.8, 3.9, at.z + 5.4); }
        else { cam.wantLook.set(0, 0, -1.2); cam.wantPos.set(0, 9.4, 14.6); }
        if (S.step === 'walk' || S.step === 'judge') {
          sc.items.forEach((id, i) => {
            if (done(id)) return;
            const sp = spots[id];
            rings[i].visible = true; rings[i].position.set(sp.x, 0.02, sp.z); rings[i].scale.setScalar(1 + Math.sin(t * 3 + i) * 0.06);
            anchors[`go-${id}`] = V(sp.x, id === 'kale' ? 2.4 : id === 'bayrak' ? 1.5 : 1, sp.z);
          });
          if (S.sel) anchors.menu = V(at.x, 0.6, at.z);
        }
        if (S.step === 'kickoff') anchors.menu = V(ref.pos.x, 1, ref.pos.z);
      } else if (task === 'T2') {
        const clip = sc.clips[S.ci], e = clip.enter, sd = sc.side, hit = Math.min(e + 3, 10), run = people[sc.runner];
        const stopped = S.step === 'result', quiet = clip.none;
        const mm = stopped ? S.call ?? 11 : m;
        // Topu süren yan çizgiye doğru koşar; savunan önünü kapatır.
        const k = ramp(mm, 0, hit), mx = lerp(-6, -0.6, k), mz = lerp(-sd * 1.2, sd * 1.2, k);
        const fell = !quiet && mm > hit;
        actor(run, mx, mz, fell ? 'trip' : moving ? 'run' : 'dribble', mx + 3, mz + sd);
        balls.play.visible = true; balls.play.position.set(mx + 0.6, 0.22 + Math.abs(Math.sin(mm * 4)) * 0.05, mz + sd * 0.15);
        const others = ['ece', 'can', 'deniz', 'ali', 'mert'].filter((k2) => k2 !== sc.runner);
        const go = moving ? 'run' : 'ready';
        actor(people[others[0]], lerp(5, 2.4, ramp(mm, 0, 11)), lerp(sd * 3, sd * 0.6, ramp(mm, 0, 11)), go, mx, mz);
        actor(people[others[1]], lerp(3, 4.6, ramp(mm, 0, 11)), lerp(-sd * 3.5, -sd * 2.4, ramp(mm, 0, 11)), go, mx, mz);
        actor(people[others[2]], lerp(-4, 1, ramp(mm, 0, 11)), lerp(-sd * 4, -sd * 3, ramp(mm, 0, 11)), go, mx, mz);
        actor(people[others[3]], -6.5, sd * 7.6, 'wave', 0, 0);
        const fr = sc.object === 'frizbi', extra = fr ? disc : balls.extra, y = fr ? 0.3 : 0.22;
        // Birinci yabancı cisim kalenin arkasından, sahanın dışından geçer.
        const behind = fr ? disc : balls.behind;
        if (mm >= 0.5 && mm < (quiet ? 6 : Math.min(6, e - 1))) { behind.visible = true; behind.position.set(10.6, y, lerp(-5.5, 5.5, ramp(mm, 0.5, 5.5))); }
        const ez = sd * (6 + (e - mm) * 1.2);
        if (!quiet && mm >= e - 1.5) { extra.visible = true; extra.position.set(mx + 0.9 + (mm < hit ? (hit - mm) * 0.12 : 0.1), y, mm < hit ? ez : sd * 1.25); extra.rotation.y = mm * 3; }
        move(ada, 6.9, -7.1, 0, 1, 'wheel', V(0, 0, 0));
        ref.at(1.6, -sd * 2.2); ref.face(mx, mz); ref.play(stopped && !quiet ? 'whistle' : 'ready');
        cam.wantLook.set(0.6, 0.2, sd * 0.6); cam.wantPos.set(2.8, 6.4, -sd * 10.5);
        if (!stopped && S.step === 'clip') anchors.whistle = V(ref.pos.x, 0.9, ref.pos.z);
      } else if (task === 'T3') {
        const c = sc.clips[S.ci], pair = PAIRS[c.pair], red = c.team === 'kirmizi';
        const attName = red === (CAST[pair[0]].shirt === RED) ? pair[0] : pair[1];
        const defName = attName === pair[0] ? pair[1] : pair[0];
        const a = people[attName], d = people[defName];
        const nearKey = Object.keys(c.views).find((v) => c.views[v] === 'near');
        const near = viewPos(c, nearKey), fwd = toP(near);
        // Pozisyon, yakın noktadan tam yandan görünecek biçimde kurulur: u koşu yönü, fwd derinlik.
        const u = V(fwd.z, 0, -fwd.x).multiplyScalar(c.side);
        const at = (along, depth) => V(P.x, 0, P.z).addScaledVector(u, along).addScaledVector(fwd, depth);
        // Karar verildikten sonra ayaklar yakından, yavaşça yeniden oynatılır.
        const contact = c.contact, replay = (S.step === 'result' || S.step === 'explain') && S.msg?.code !== 'E_GORUS';
        // Yavaş tekrar temas anında donar: ayakların değdiği (ya da değmediği) an ekranda kalır.
        const cm = !replay ? m : reducedMotion ? contact : Math.min(contact, contact - 2 + stageT * 0.9);
        // Faulde savunmacının ayağı koşanın ayağına takılır; temizde yalnız topa değer ve arada boşluk kalır.
        const stopAt = c.foul ? -0.2 : -0.95;
        const aa = cm <= contact ? lerp(-4.4, stopAt, ramp(cm, 0, contact)) : lerp(stopAt, c.foul ? 0.6 : -1.15, ramp(cm, contact, contact + 1.4));
        // Düşen oyuncu savunmacıdan öteye, izleyene doğru devrilir: gövdeler birbirine girmez, yalnız ayaklar değer.
        const fall = c.foul ? ramp(cm, contact, contact + 1.4) : 0;
        const ap = at(aa - fall * 0.55, -fall * 0.8);
        const dp = at(lerp(3.4, c.foul ? 0.5 : 0.55, ramp(cm, 1, contact)), lerp(1.4, c.foul ? 0.2 : 0.06, ramp(cm, 1, contact)));
        const running = replay || moving;
        actor(a, ap.x, ap.z, c.foul && cm > contact + 0.2 ? 'trip' : !c.foul && cm > contact + 0.4 ? 'ready' : running && cm < contact - 0.6 ? 'run' : 'dribble', ap.x + u.x - fwd.x * fall * 1.3, ap.z + u.z - fwd.z * fall * 1.3);
        const aim = at(stopAt, 0);
        actor(d, dp.x, dp.z, cm >= contact - 0.5 ? 'tackle' : running ? 'run' : 'ready', c.foul ? aim.x : dp.x - u.x, c.foul ? aim.z : dp.z - u.z);
        balls.play.visible = true;
        const bp = cm <= contact - 1 ? at(aa + 0.55, 0)
          : cm <= contact ? at(lerp(aa + 0.55, c.foul ? 0.95 : -0.05, ramp(cm, contact - 1, contact)), 0)
          : c.foul ? at(0.95, -ramp(cm, contact, contact + 2) * 0.9)
            : at(lerp(-0.05, -0.5, ramp(cm, contact, contact + 3)), lerp(0, 3.2, ramp(cm, contact, contact + 3)));
        balls.play.position.set(bp.x, 0.22, bp.z); balls.play.rotation.z = -cm * 2.4;
        const touch = at(c.foul ? 0.05 : -0.05, c.foul ? 0.08 : 0);
        move(ada, 6.9, -7.1, 0, 1, 'wheel', V(0, 0, 0));
        const choosing = S.step === 'spot';
        const where = S.view ? viewPos(c, S.view) : V(-2, 0, 8.4);
        // Kapalı noktanın önünde iki oyuncu durur: görüş gerçekten kapanır.
        const blockedKey = Object.keys(c.views).find((v) => c.views[v] === 'blocked');
        const bref = viewPos(c, blockedKey), bc = camFor(bref);
        const dir = toP(bc), perp = V(-dir.z, 0, dir.x);
        const stand = V(bc.x, 0, bc.z).addScaledVector(dir, Math.hypot(P.x - bc.x, P.z - bc.z) * 0.52);
        ['can', 'sude', 'ali', 'deniz'].filter((k) => k !== attName && k !== defName).slice(0, 2).forEach((k, i) => {
          const q = stand.clone().addScaledVector(perp, i ? 0.3 : -0.26).addScaledVector(dir, i * 0.3);
          // Pozisyon yaklaşırken izleyiciler kenara çekilir: hiçbir gövde düşen ya da kayan oyuncunun içinden geçmez.
          for (const o of [ap, dp]) {
            const dx = q.x - o.x, dz = q.z - o.z, gap = Math.hypot(dx, dz) || 0.01;
            if (gap < 1.25) { q.x = o.x + dx / gap * 1.25; q.z = o.z + dz / gap * 1.25; }
          }
          actor(people[k], q.x, q.z, 'idle', P.x, P.z);
        });
        if (choosing) {
          move(ref, -2, 8, dt, 6, 'ready', P);
          ['v1', 'v2', 'v3'].forEach((v, i) => { const q = viewPos(c, v); rings[i].visible = true; rings[i].position.set(q.x, 0.02, q.z); anchors[`view-${v}`] = V(q.x, 0.7, q.z); });
          rings[3].visible = true; rings[3].position.set(P.x, 0.02, P.z);
          cam.wantLook.set(P.x - 0.4, 0, P.z + 0.8); cam.wantPos.set(P.x - 0.4, 15, 12);
        } else {
          const there = move(ref, where.x, where.z, dt, 9, 'ready', P);
          if (there) { ref.face(P.x, P.z); if (S.step === 'signal') ref.play('whistle'); }
          if (S.step === 'result') {
            if (S.choice === 'devam') ref.play('ready');
            else { ref.face(S.choice === 'kirmizi' ? 9 : -9, ref.pos.z); ref.play('point'); }
          }
          // İzlerken hakemin gözündeyiz (kendi gövdesi görünmez); işaret verirken geriden bakarız.
          if (replay) {
            ref.root.visible = false;
            ['can', 'sude', 'ali', 'deniz'].filter((k) => k !== attName && k !== defName).forEach((k) => { people[k].root.visible = false; });
            rings[0].visible = true; rings[0].position.set(touch.x, 0.02, touch.z); rings[0].scale.setScalar(0.6);
            cam.wantLook.set(touch.x, 0.55, touch.z); cam.wantPos.set(touch.x, 1.7, touch.z).addScaledVector(fwd, -3.7);
            labels.push({ name: 'ui.replay', at: V(touch.x, 1.1, touch.z).addScaledVector(u, -1.75) });
          } else if (S.step === 'clip') { ref.root.visible = false; cam.wantLook.set(P.x, 0.4, P.z); cam.wantPos.copy(camFor(where)); }
          else {
            const d2 = toP(where), side = V(-d2.z, 0, d2.x);
            cam.wantLook.set(where.x + d2.x * 1.3, 0.8, where.z + d2.z * 1.3);
            cam.wantPos.set(where.x, 2.8, where.z).addScaledVector(d2, -3).addScaledVector(side, 2.4);
            if (S.step === 'signal') anchors.menu = V(ref.pos.x, 0.9, ref.pos.z);
          }
        }
      } else {
        const D = AT[sc.spot], has = (k) => S.aid.includes(k), rel = (x, z) => V(D.x + x, 0, D.z + z);
        const hurt = people[sc.hurt], turn = 0.45;
        const fallK = Math.min(1, stageT / 1);
        if (fallK < 1 && !S.aid.length) { hurt.at(lerp(D.x - 2.4, D.x, fallK), D.z, Math.PI / 2); hurt.play(fallK > 0.55 ? 'trip' : 'run'); }
        else { hurt.at(D.x, D.z, turn); hurt.play(wrongT > 0 && ['press', 'rub', 'pull', 'lift', 'stand', 'walk', 'bend', 'hop', 'drag', 'jump', 'turnfoot'].includes(wrongKind) ? 'rest' : has('raise') ? 'rest' : 'sit'); }
        sitting(hurt);
        // Yanlış uygulamada Deniz sarsılır: sonuç görünür.
        if (wrongT > 0.9) hurt.root.position.x += Math.sin(wrongT * 40) * 0.04;
        const fwd = V(Math.sin(turn), 0, Math.cos(turn)), right = V(-fwd.z, 0, fwd.x);
        const ankle = D.clone().addScaledVector(fwd, has('raise') ? 0.55 : 0.47).addScaledVector(right, sc.leg === 'sağ' ? 0.1 : -0.02);
        ankle.y = has('raise') ? 0.27 : 0.1;
        aid.raise.visible = has('raise'); aid.raise.position.set(ankle.x, 0.08, ankle.z); aid.raise.rotation.y = turn;
        aid.wrap.visible = has('wrap'); aid.wrap.position.copy(ankle); aid.wrap.rotation.y = turn;
        aid.cold.visible = has('cold'); aid.cold.position.set(ankle.x, ankle.y + (has('wrap') ? 0.17 : 0.1), ankle.z); aid.cold.rotation.y = turn;
        const bagAt = rel(-2.3, 0.9);
        aid.bag.visible = true; aid.bag.position.copy(bagAt); aid.bag.rotation.y = 0.3;
        const friends = [sc.hurt === 'mert' ? 'deniz' : 'mert', sc.hurt === 'ece' ? 'deniz' : 'ece', 'can', 'ali', 'sude'].filter((k, i, all) => all.indexOf(k) === i);
        const close = [[1.0, -0.9], [0.1, -1.3], [-0.9, -0.9], [1.7, -0.3], [-1.3, -0.1]], wide = [[2.6, -1.9], [3.4, -1.2], [2.0, -2.5], [4.1, -0.5], [1.2, -2.9]];
        friends.forEach((k, i) => {
          // Düdükten önce koşanlar arkada kalır: çanta, öğretmen ve seçenekler örtülmez.
          if (!has('whistle')) { const a = stageT * 0.9 + i * 1.3; move(people[k], D.x + Math.cos(a) * 4.4, D.z - 3.3 + Math.sin(a) * 0.9, dt, 4.2, 'ready', D); }
          else { const q = has('space') ? wide[i] : close[i]; move(people[k], D.x + q[0], D.z + q[1], dt, 3.5, has('space') ? 'idle' : 'ready', D); }
        });
        const rp = has('ask') ? rel(1.15, 0.35) : rel(2.3, 1.1);
        const there = move(ref, rp.x, rp.z, dt, 4, has('ask') ? 'kneel' : has('whistle') ? 'whistle' : 'ready', D);
        if (there) ref.face(D.x, D.z);
        const tp = has('teacher') ? rel(-1.15, 0.1) : rel(-2.9, -1.5);
        const came = move(people.hoca, tp.x, tp.z, dt, 3.2, 'idle', D);
        if (has('teacher') && came) people.hoca.play('kneel');
        move(ada, D.x - 4.9, D.z + 0.3, dt, 4, 'wheel', D);
        balls.play.visible = true; balls.play.position.set(D.x - 0.4, 0.22, D.z + 2.3);
        cam.wantLook.set(D.x + 0.1, 0.45, D.z - 0.1); cam.wantPos.set(D.x + 0.4, 3.4, D.z + 5.5);
        if (S.step === 'care') {
          anchors['obj-ref'] = V(ref.pos.x + 0.15, has('ask') ? 1.25 : 1.7, ref.pos.z);
          anchors['obj-friends'] = V(people[friends[0]].pos.x + 0.3, 1.7, people[friends[0]].pos.z);
          anchors['obj-hurt'] = V(D.x, 1.15, D.z);
          anchors['obj-teacher'] = V(people.hoca.pos.x, has('teacher') ? 1.5 : 2.1, people.hoca.pos.z);
          anchors['obj-bag'] = V(bagAt.x, 0.75, bagAt.z);
          anchors['obj-foot'] = V(ankle.x + 0.05, 0.05, ankle.z + 0.55);
          if (S.focus) anchors.menu = anchors[`obj-${S.focus}`] || (S.focus === 'ref' ? V(ref.pos.x, 1, ref.pos.z) : null);
        }
        anchors.hurt = V(D.x, 1.5, D.z);
      }
      wrongT = Math.max(0, wrongT - dt);

      // Kamera: ekran oranı darsa biraz geri çekilir; çocuk sola/sağa bakabilir.
      const want = cam.wantPos.clone().sub(cam.wantLook);
      if (camera.aspect < 2) want.multiplyScalar(Math.min(1.5, Math.max(1, 1.9 / camera.aspect)));
      else if (camera.aspect > 2.6) want.multiplyScalar(1.08);
      want.applyAxisAngle(V(0, 1, 0), cam.yaw).add(cam.wantLook);
      const k = first || reducedMotion ? 1 : 1 - Math.exp(-dt * 3.4);
      cam.pos.lerp(want, k); cam.look.lerp(cam.wantLook, k);
      camera.position.copy(cam.pos); camera.lookAt(cam.look);
      Object.values(people).forEach((p) => { if (p.root.visible) p.update(dt, first || reducedMotion); });
      first = false;
      renderer.render(scene, camera);
    },
    wrong(kind) { wrongKind = kind; wrongT = 1.6; },
  };
  return world;
}
