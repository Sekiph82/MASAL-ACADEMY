// Güneş Kasabası — 3D görünüm (Three.js r187 + GLTFLoader, paket içi; CDN yok). YALNIZ GÖRÜNÜM.
// Güneşin yeri, gölgeler, panel parlaması, depo ısınması ve akşam sonucu rules.js'teki sunDir/lit/simulate'ten gelir.
// Modeller (CC0, art/source/PROVENANCE.md): Kenney City Kit (çit, saksı, ağaç). Ev ve düzenekler kodla; kişiler kendi çizimimiz (ayakta duran resimler).
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';
import * as W from './world3d.js';

const deg = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));
const DIR_ROT = { guney: 0, dogu: Math.PI / 2, bati: -Math.PI / 2, kuzey: Math.PI };
const SKY_OF = { a: 0, p: 0.55, k: 1 };
const HOUSE_COLORS = { fatma: ['#ffd66b', '#e4663a'], elif: ['#9fd4f2', '#e4663a'], kemal: ['#f7a8b8', '#d9573a'], okul: ['#fff0cf', '#cf4f3c'] };
// Sahne: işi isteyen kişi nerede durur. [x, z, boy]
const CAST = { meydan: [-7.7, 1.5, 2.3], fatma: [2.0, 3.4, 2.15], elif: [1.7, 3.5, 1.85], kemal: [-1.8, 3.3, 2.25], okul: [-2.2, 3.3, 2.25], yayla: [1.6, 2.6, 2.25], fikir: [-3.4, 3.0, 2.35] };
// Akşam ışığının yere düştüğü noktalar (ev kapısı ve pencereler).
const DOORS = { fatma: [[-1.5, 0.7], [0.1, 0.8], [1.7, 0.7]], elif: [[-1.5, 0.7], [0.1, 0.8], [1.7, 0.7]], kemal: [[-1.5, 0.7], [0.1, 0.8], [1.7, 0.7]], okul: [[-2, 0.8], [0.1, 0.9], [2, 0.8]], yayla: [[-0.7, 0.4], [0.9, 0.4]], meydan: [], fikir: [] };

export function create({ canvas, reduced, fast }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('webgl');
  } catch { return null; }
  const R = window.GAME_RULES;
  const still = () => reduced.matches || fast;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  // Ekran kartının gölgesi yok: yerdeki her gölge rules.js'teki lit() ile boyanır (resim = kural).
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 400);
  scene.fog = new THREE.Fog('#bfe6fb', 48, 150);
  const hemi = new THREE.HemisphereLight('#ffffff', '#7fae5a', 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3da', 2.3);
  scene.add(sun, sun.target);

  // ------------------------------------------------------------ gök
  const skyUni = { top: { value: new THREE.Color('#1f7fe0') }, mid: { value: new THREE.Color('#62b8f5') }, low: { value: new THREE.Color('#d8f3ff') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyUni,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying float h; void main(){ vec3 c = mix(low, mid, smoothstep(0.0, 0.09, h)); gl_FragColor = vec4(mix(c, top, smoothstep(0.07, 0.3, h)), 1.0); \n #include <colorspace_fragment>\n }' }));
  scene.add(sky);
  const starGeo = new THREE.BufferGeometry();
  { const R2 = W.rng(5), p = []; for (let i = 0; i < 700; i++) { const a = R2() * Math.PI * 2, y = 0.02 + R2() * R2() * 0.9, q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q * 160, y * 160, Math.sin(a) * q * 160); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff6d8', size: 2.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
  scene.add(stars);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const g = q.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const sprite = (color, s, opacity = 1) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, fog: false })); m.scale.set(s, s, 1); return m; };
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff4cf', fog: false }));
  moon.position.set(-26, 16, -105); scene.add(moon);
  const moonGlow = sprite('#cfd8ff', 22, 0); moonGlow.position.copy(moon.position); scene.add(moonGlow);

  // ------------------------------------------------------------ zemin ve kasaba
  const grass = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), R2 = W.rng(9);
    q.fillStyle = '#82c94a'; q.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) { q.fillStyle = ['rgba(176,226,96,.55)', 'rgba(98,170,56,.45)', 'rgba(140,208,80,.6)'][i % 3]; const x = R2() * 512, y = R2() * 512, r = 1 + R2() * 4; q.beginPath(); q.ellipse(x, y, r * 0.45, r, (R2() - 0.5) * 1.2, 0, 7); q.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(72, 72); t.anisotropy = 8; return t;
  })();
  const town = new THREE.Group(); scene.add(town);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(150, 72), new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; town.add(ground);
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
    const places = [[-13, -9.2], [-7.2, -10.4], [6.4, -10.2], [12.8, -8.6], [-33, -14], [33, -13], [-10, -29], [17, -30], [-27, -27], [30, -26], [-18, -3], [17.6, -2.4], [-1, -25.6], [9.4, -26.4], [-13.6, -26], [20, -16.6], [-21, -16], [1.6, -10.6], [18.4, 6], [-19, 6.4]];
    places.forEach(([x, z], i) => {
      const win = [];
      const s = i < 4 || i === 17 ? 0.82 : 1;
      const h = W.house({ x0: -2 * s, x1: 2 * s, z0: -1.6 * s, z1: 1.6 * s, wall: 2.0 * s, ridge: 3.3 * s, color: cols[i % cols.length], roof: i % 3 === 1 ? '#c9502f' : '#e4663a', windows: win, simple: true });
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
    // yuvarlak tepeler: yakın koyu, uzak açık (derinlik)
    for (const [x, z, r, sy, color] of [[-30, -46, 14, 0.46, '#72bd45'], [2, -54, 17, 0.4, '#86cb52'], [33, -45, 13, 0.5, '#6fb843'], [-58, -52, 20, 0.5, '#7fc54e'], [58, -48, 19, 0.52, '#82c850'],
      [-34, -88, 30, 0.42, '#8fcf7a'], [14, -96, 34, 0.38, '#9ad587'], [62, -84, 28, 0.46, '#90cd80'], [-84, -70, 30, 0.5, '#97d384']]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), W.mat(color)); m.scale.y = sy; m.position.set(x, -0.4, z); town.add(m);
    }
    for (let i = 0; i < 34; i++) { const x = -52 + i * 3.1 + R3() * 2, z = -31 - R3() * 8; town.add(W.roundTree(x, 1.7 + R3() * 0.6, z, 0.9 + R3() * 0.6, 500 + i)); }
    // ön kenar: çiçekler ve çalılar
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = side * (7.6 + R3() * 8), z = 3.4 + R3() * 7; town.add(W.bush(x, z, 0.35 + R3() * 0.4, 300 + i, ['#ff6f91', '#ffd24a', '#ffffff', '#c58cff'][i % 4])); }
    const petals = ['#ff6f91', '#ffd24a', '#ffffff', '#ff8a45'].map((c) => new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 5), W.mat(c), 70));
    const mtx = new THREE.Matrix4();
    for (const im of petals) { for (let i = 0; i < 70; i++) { let x = (R3() - 0.5) * 40, z = -7 + R3() * 18; if (Math.abs(x) < 7 && z > -5 && z < 4.4) x += 14 * Math.sign(x || 1); mtx.makeTranslation(x, 0.07, z); im.setMatrixAt(i, mtx); } town.add(im); }
  }
  const clouds = new THREE.Group(); scene.add(clouds);
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.35, fog: false });
  for (const [x, y, z, s] of [[-34, 15, -80, 2.6], [10, 19, -92, 3.2], [40, 13, -76, 2.2], [-8, 16, -110, 2.6], [-60, 20, -88, 3]]) {
    const c = new THREE.Group();
    for (const [dx, dy, r] of [[0, 0, 1.6], [-1.6, -0.3, 1.1], [1.6, -0.3, 1.15], [0.7, 0.55, 1.1], [-0.8, 0.4, 0.95]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), cloudMat); m.position.set(dx, dy, 0); c.add(m); }
    c.position.set(x, y, z); c.scale.set(s, s * 0.8, s); clouds.add(c);
  }

  // Kıpırdamayan kasaba parçalarını malzemeye göre tek çizimde birleştir (tablet için çizim sayısı).
  // Hazır modellerde sıkıştırılmış (tamsayı) köşe verisi olur; dönüştürmeden önce ondalığa çevrilir.
  const floats = (g) => {
    for (const [name, a] of Object.entries(g.attributes)) {
      if (a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) continue;
      const out = new Float32Array(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
      g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
    }
    return g;
  };
  function mergeStatic(root) {
    root.updateMatrixWorld(true);
    const groups = new Map(), old = [];
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o === ground) return;
      const key = `${o.material.uuid}|${Object.keys(o.geometry.attributes).sort().join()}|${o.castShadow}`;
      if (!groups.has(key)) groups.set(key, { material: o.material, cast: o.castShadow, list: [] });
      const g = floats(o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
      g.applyMatrix4(o.matrixWorld); g.clearGroups();
      groups.get(key).list.push(g); old.push(o);
    });
    for (const o of old) o.parent.remove(o);
    for (const { material, cast, list } of groups.values()) {
      const merged = mergeGeometries(list);
      list.forEach((g) => g.dispose());
      if (!merged) continue;
      const m = new THREE.Mesh(merged, material); m.castShadow = cast; m.receiveShadow = true; root.add(m);
    }
  }

  // ------------------------------------------------------------ modeller
  const loader = new GLTFLoader();
  const models = {};
  const ready = loader.loadAsync('assets/models/city.glb').then((gltf) => {
    models.city = gltf;
    const find = (n) => models.city.scenes.find((s) => s.name === n);
    const fence = find('fence-low'), planter = find('planter'), small = find('tree-small');
    const fit = (src, width, x, z, ry = 0) => { if (!src) return; const o = src.clone(true); const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()); o.scale.setScalar(width / Math.max(sz.x, sz.z)); o.position.set(x, -bb.min.y * o.scale.y, z); o.rotation.y = ry; o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); town.add(o); };
    for (let i = 0; i < 6; i++) { fit(fence, 2.0, -12 + i * 2.05, -7.4); fit(fence, 2.0, 2.0 + i * 2.05, -7.4); }
    for (const x of [-8.6, 8.6]) { fit(planter, 1.3, x, 4.2); fit(planter, 1.1, x * 1.25, -0.5, 0.4); }
    for (const [x, z] of [[-11.6, 3], [11.6, 2.6], [-22, -11], [22, -11], [8, -24], [-9, -28]]) fit(small, 1.5, x, z);
    mergeStatic(town);
  });

  // ------------------------------------------------------------ gün boyu canlılık
  // Yerdeki gölge: kuralın gölge haritası, avlunun üstüne serilen yarı saydam bir örtü.
  const GR = R.GRID, shadeCv = document.createElement('canvas'); shadeCv.width = GR.nx; shadeCv.height = GR.nz;
  const shadeCtx = shadeCv.getContext('2d'), shadeImg = shadeCtx.createImageData(GR.nx, GR.nz), cells = new Uint8Array(GR.nx * GR.nz);
  const softCv = document.createElement('canvas'); softCv.width = GR.nx * 2; softCv.height = GR.nz * 2;
  const softCtx = softCv.getContext('2d');
  const shadeMapTex = new THREE.CanvasTexture(softCv); shadeMapTex.colorSpace = THREE.SRGBColorSpace;
  // Çatı (ya da dam) yüzü: aynı lit() ile bütün yüz boyanır.
  const RN = 56, RM = 28, roofCv = document.createElement('canvas'); roofCv.width = RN; roofCv.height = RM;
  const roofCtx = roofCv.getContext('2d'), roofImg = roofCtx.createImageData(RN, RM), roofCells = new Uint8Array(RN * RM);
  const roofSoft = document.createElement('canvas'); roofSoft.width = RN * 4; roofSoft.height = RM * 4;
  const roofSoftCtx = roofSoft.getContext('2d');
  const roofTex = new THREE.CanvasTexture(roofSoft); roofTex.colorSpace = THREE.SRGBColorSpace;
  const roofMat2 = new THREE.MeshBasicMaterial({ map: roofTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const soften = (to, ctx2, from, px) => { ctx2.clearRect(0, 0, to.width, to.height); ctx2.filter = `blur(${px}px)`; ctx2.drawImage(from, 0, 0, to.width, to.height); ctx2.filter = 'none'; };
  const overlayMat = new THREE.MeshBasicMaterial({ map: shadeMapTex, transparent: true, depthWrite: false });
  const overlay = new THREE.Mesh(new THREE.PlaneGeometry(GR.nx * GR.step, GR.nz * GR.step), overlayMat);
  overlay.rotation.x = -Math.PI / 2; overlay.position.set(GR.x0 + (GR.nx * GR.step) / 2, 0.095, GR.z0 + (GR.nz * GR.step) / 2); overlay.renderOrder = 1; scene.add(overlay);
  let shadedAt = null;
  function paintShade(job, t) {
    const key = `${job.id}:${job.layout ?? job.idea}:${job.again}:${Math.round(t * 10)}`;
    if (key === shadedAt) return;
    shadedAt = key;
    R.shadeMap(job, t, GR, cells);
    const d = shadeImg.data;
    for (let i = 0; i < cells.length; i++) { d[i * 4] = 14; d[i * 4 + 1] = 30; d[i * 4 + 2] = 70; d[i * 4 + 3] = cells[i] ? 128 : 0; }
    shadeCtx.putImageData(shadeImg, 0, 0); soften(softCv, softCtx, shadeCv, 2); shadeMapTex.needsUpdate = true;
    if (cur?.roofShade) {
      R.roofMap(job, t, RN, RM, roofCells);
      const r = roofImg.data;
      for (let i = 0; i < roofCells.length; i++) { r[i * 4] = 14; r[i * 4 + 1] = 30; r[i * 4 + 2] = 70; r[i * 4 + 3] = roofCells[i] ? 128 : 0; }
      roofCtx.putImageData(roofImg, 0, 0); soften(roofSoft, roofSoftCtx, roofCv, 2); roofTex.needsUpdate = true;
    }
  }
  // Çatı örtüsü: köşeleri rules.js'teki çatı yüzünden gelir (sütun x, satır z).
  function roofOverlay(job) {
    const f = R.roofFace(job);
    if (!f) return null;
    const g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position;
    const lift = f.flat ? 0.05 : 0.09;
    [[f.x0, f.z0], [f.x1, f.z0], [f.x0, f.z1], [f.x1, f.z1]].forEach(([x, z], i) => p.setXYZ(i, x, f.y(z) + lift, z));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, roofMat2); m.renderOrder = 1; m.userData.keepMaterial = true;
    yardG.add(m); return m;
  }
  // Bulutlu gün planı: avlunun üstünden geçen bulutlar (yalnız gün işlerinde görünür).
  const dayClouds = new THREE.Group(); scene.add(dayClouds);
  const greyMat = new THREE.MeshStandardMaterial({ color: '#b9c2d0', roughness: 1, emissive: '#8a94a8', emissiveIntensity: 0.25, fog: false });
  [[-4.6, 5.9, -5.5], [3.4, 6.4, -6.5], [-0.6, 6.9, -8], [7.4, 5.8, -5], [-8.4, 6.6, -7]].forEach(([x, y, z]) => {
    const c = new THREE.Group();
    for (const [dx, dy, r] of [[0, 0, 0.9], [-0.9, -0.2, 0.62], [0.9, -0.2, 0.66], [0.4, 0.34, 0.6], [-0.46, 0.26, 0.54]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), greyMat); m.position.set(dx, dy, 0); c.add(m); }
    c.position.set(x, y, z); c.visible = false; dayClouds.add(c);
  });
  const flutter = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: ['#ff7ab0', '#ffd21f', '#8fd0ff'][i % 3], side: THREE.DoubleSide });
    for (const side of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), m); w.position.x = side * 0.1; w.userData.side = side; w.rotation.x = -Math.PI / 2; g.add(w); }
    g.userData = { x: (i % 2 ? 1 : -1) * (3.6 + i * 0.7), z: 1.5 + (i % 3) * 1.4, i }; scene.add(g); flutter.push(g);
  }
  const birds = [];
  { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.6, 0.25, 0, 0, 0, 0, -0.1, -0.08, 0, 0, 0, 0, 0.6, 0.25, 0, 0.1, -0.08, 0], 3));
    const m = new THREE.MeshBasicMaterial({ color: '#33415c', side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(geo, m); b.userData.i = i; scene.add(b); birds.push(b); } }
  const flyGeo = new THREE.BufferGeometry(), flyBase = [];
  { const R4 = W.rng(17); for (let i = 0; i < 46; i++) flyBase.push([(R4() - 0.5) * 17, 0.35 + R4() * 1.7, -1 + R4() * 8, R4() * 6]); flyGeo.setAttribute('position', new THREE.Float32BufferAttribute(flyBase.flatMap((p) => p.slice(0, 3)), 3)); }
  const flies = new THREE.Points(flyGeo, new THREE.PointsMaterial({ color: '#e9ff6a', size: 0.22, map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(flies);
  // Akşam ışığı: yere yayılan sıcak havuzlar ve iki küçük ışık (kişiyi ve kapıyı aydınlatır).
  const poolMat = new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffb640', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  const pool = (x, z, r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), poolMat); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.09, z); m.visible = false; return m; };
  const warm = [0, 1].map(() => { const l = new THREE.PointLight('#ffb35a', 0, 9, 1.4); scene.add(l); return l; });
  const shadeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); const g = q.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(10,30,10,.55)'); g.addColorStop(1, 'rgba(10,30,10,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const texLoader = new THREE.TextureLoader(), standCache = new Map();
  const standTex = (who, pose) => {
    const k = `${who}-${pose}`;
    if (!standCache.has(k)) { const t = texLoader.load(`assets/stand-${k}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; standCache.set(k, t); }
    return standCache.get(k);
  };

  // ------------------------------------------------------------ avlu
  let yardG = new THREE.Group(); scene.add(yardG);
  let cur = null; // { key, job, devices: [...], person, windows: [...] }
  // Sahneden çıkan nesnenin kendi geometrisi bırakılır (userData.keep: paylaşılan).
  const freeGeo = (root) => root.traverse((o) => { if ((o.isMesh || o.isLineSegments) && !o.userData.keep) o.geometry.dispose(); });
  function disposeYard() {
    scene.remove(yardG); shadedAt = null;
    freeGeo(yardG);
    if (cur) cur.roofShade = null;
    yardG = new THREE.Group(); scene.add(yardG);
  }
  // Ayakta duran kişi: üç pozlu resim, kameraya döner, ayağının altında yumuşak gölge.
  function person(who, x, z, height) {
    const g = new THREE.Group(); g.position.set(x, 0, z); yardG.add(g);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(height * 0.32, 24), new THREE.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false }));
    shade.rotation.x = -Math.PI / 2; shade.position.y = 0.085; shade.scale.y = 0.6; g.add(shade);
    const mat = new THREE.MeshBasicMaterial({ map: standTex(who, 'wait'), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.PlaneGeometry(height * 2 / 3, height), mat); body.position.y = height / 2; body.renderOrder = 2; g.add(body);
    standTex(who, 'ok'); standTex(who, 'no');
    let pose = 'wait';
    const act = (p) => { if (p !== pose) { pose = p; mat.map = standTex(who, p); } };
    return { g, body, mat, x, z, height, act };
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
    const name = job.yard;
    const c = { name, job, windows: [], devices: [], person: null, rings: new Map(), lamps: [], pools: [], steam: null, cold: null, tub: null, fan: null, cat: null, night: [], roofShade: null, wavers: [], crowns: [], sheds: [], pads: [] };
    const still3 = new THREE.Group(); yardG.add(still3);
    const crowns = new Map();
    for (const o of job.occ) {
      if (o.art === 'house') still3.add(W.house({ x0: o.min[0], x1: o.max[0], z0: o.min[2], z1: o.max[2], wall: o.wall, ridge: o.max[1], color: HOUSE_COLORS[name][0], roof: HOUSE_COLORS[name][1], chimney: name !== 'okul', windows: c.windows }));
      else if (o.art === 'hut') still3.add(W.hut({ x0: o.min[0], x1: o.max[0], z0: o.min[2], z1: o.max[2], wall: 2.4, windows: c.windows }));
      else if (o.art === 'tree') { const k = `${o.spot}:${o.side}`; if (!crowns.has(k)) crowns.set(k, []); crowns.get(k).push(o); }
      else if (o.art === 'solar') yardG.add(W.solarRoof(o));
      else if (o.art === 'shed') { const m = W.shed(o); m.userData.box = o; yardG.add(m); c.sheds.push(m); } // yeri örterse saydamlaşır
    }
    const house = job.occ.some((o) => o.art === 'house' || o.art === 'hut');
    for (const list of crowns.values()) {
      const tree = W.treeCrowns(list, { house });
      for (const m of tree.children.filter((x) => x.userData.ball)) { yardG.add(m); c.crowns.push(m); } // taçlar ayrı kalır
      still3.add(tree);
    }
    c.pads = job.spots.filter((sp) => !sp.roof).map((sp) => sp.p);
    if (job.idea === 'agac') c.pads.push([0.3, 0.15, 1.6]); // gölgedeki panel tacın içinden seçilsin
    c.roofShade = roofOverlay(job);
    if (name === 'okul') { const f = W.flag(); f.position.set(-3.5, 0, 0.3); yardG.add(f); }
    // yerler: ahşap döşeme ve halka
    for (const s of job.spots) {
      const p = spotPos(s);
      if (!s.roof) { const d = W.add(yardG, new THREE.CylinderGeometry(1.2, 1.26, 0.07, 32), W.mat('#e6cd9a'), p.x, 0.035, p.z); d.receiveShadow = true; }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(s.roof ? 0.78 : 1.12, 0.06, 8, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
      ring.rotation.x = s.roof && !s.flat ? -Math.PI / 2 + 35 * deg : -Math.PI / 2;
      ring.position.set(p.x, p.y + 0.14, p.z);
      yardG.add(ring); c.rings.set(s.id, ring);
      // yeri kullanılamaz yapan şey görünür
      if (s.block === 'yol') { const road = W.add(yardG, new THREE.PlaneGeometry(3.4, 1.5), W.mat('#b9925c'), p.x, 0.082, p.z + 0.2, false); road.rotation.x = -Math.PI / 2; yardG.add(W.cart(p.x + (p.x > 0 ? 0.9 : -0.9), p.z + 0.9, p.x > 0 ? 0.3 : Math.PI - 0.3), W.sign('yol', p.x + (p.x > 0 ? 1.85 : -1.85), p.z - 0.2)); }
      if (s.block === 'onarim') { const tarp = W.add(yardG, W.rbox(1.5, 0.08, 1.2, 0.03), W.mat('#d9cdb0'), p.x - 0.6, p.y + 0.08, p.z + 0.15); tarp.rotation.x = s.flat ? 0 : 35 * deg; const note = W.sign('onarım', p.x - 0.6, p.z + 0.45); note.position.y = p.y - 0.5; yardG.add(W.ladder(p.x - 1.5, 0.75, 2.9), note); }
      if (s.block === 'merdiven') yardG.add(W.ladder(p.x + 0.9, 0.75, 3.0));
    }
    // işe özgü eşyalar
    if (name === 'fatma') {
      const t = W.tub(); t.position.set(-1.0, 0, 3.2); yardG.add(t);
      c.tub = t; c.steam = puffs(t.position.x, 0.85, 3.2, '#ffffff', 8, 0.75); c.cold = iceCubes(t.position.x, 0.64, 3.2);
    }
    if (name === 'elif') {
      const tb = W.table(); tb.position.set(0.2, 0, 3.2); yardG.add(tb);
      const book = W.add(yardG, W.rbox(0.5, 0.08, 0.36, 0.02), W.mat('#b0413a'), 0.3, 0.82, 3.2); book.rotation.y = 0.3;
      const l = W.lantern(); l.position.set(-0.6, 0, 3.1); yardG.add(l); const lp = pool(-0.6, 3.1, 2.6); yardG.add(lp); c.lamps.push({ g: l, pool: lp, on: false });
    }
    if (name === 'kemal') {
      const tb = W.table(); tb.position.set(0.1, 0, 3.0); yardG.add(tb);
      for (const [x, z] of [[-0.4, 3.15], [0.1, 2.85], [0.55, 3.15]]) { const b = W.add(yardG, new THREE.CylinderGeometry(0.17, 0.11, 0.12, 20), W.mat('#fff8ec'), x, 0.83, z); b.receiveShadow = true; }
    }
    if (name === 'okul') {
      const tb = W.table('#e0a96a'); tb.position.set(0, 0, 3.0); yardG.add(tb);
      const f = W.fan(); f.position.set(-0.3, 0.77, 3.0); yardG.add(f); c.fan = f;
      const tab = W.add(yardG, W.rbox(0.42, 0.3, 0.04, 0.02), new THREE.MeshStandardMaterial({ color: '#2b3444', emissive: '#7fe3ff', emissiveIntensity: 0 }), 0.42, 0.95, 3.05); tab.rotation.x = -0.35; c.tablet = tab;
    }
    if (name === 'yayla') {
      for (const [x, z] of [[2.9, 2.6], [3.9, 2.9], [3.3, 3.9]]) yardG.add(W.hive(x, z));
      const l = W.lantern(); l.position.set(-0.2, 0, 0.45); yardG.add(l); const lp = pool(-0.2, 0.8, 2.6); yardG.add(lp); c.lamps.push({ g: l, pool: lp, on: false });
    }
    if (name === 'meydan') {
      const items = [['panel', -5.4, false], ['panel', -1.8, true], ['isitici', 1.8, false], ['ocak', 5.4, false]];
      for (const [dev, x, aku] of items) {
        W.add(yardG, new THREE.CylinderGeometry(1.5, 1.65, 0.3, 40), W.mat('#efe1bf'), x, 0.15, 0).receiveShadow = true;
        const d = makeDevice(dev, false); d.position.set(x, 0.3, dev === 'panel' ? -0.3 : 0); yardG.add(d);
        const entry = { g: d, dev, aku, spot: { p: [x, 0.6, 0], own: false }, dir: 'guney', demo: true };
        if (dev === 'panel') {
          const l = W.lantern(); l.position.set(x + 0.95, 0.3, 0.7); yardG.add(l); entry.lamp = l; entry.pool = pool(x + 0.95, 1.2, 1.7); yardG.add(entry.pool);
          if (aku) { const b = W.battery(); b.position.set(x - 1.0, 0.3, 0.7); yardG.add(b); entry.battery = b; }
        }
        entry.steam = puffs(x, dev === 'isitici' ? 2.0 : 1.75, dev === 'isitici' ? -0.55 : 0, '#ffffff', 5, 0.55);
        c.devices.push(entry);
      }
      for (const x of [-9, 9]) yardG.add(W.roundTree(x, 2.4, -2.5, 1.7, 61));
    }
    if (name === 'final') return buildFinale(c, still3);
    if (name === 'fikir') buildIdea(c, job);
    const [px, pz, ph] = CAST[name];
    c.person = person(job.who, px, pz, ph);
    if (name !== 'meydan') {
      const k = W.cat(); k.position.set(2.8, 0, 4.6); yardG.add(k); c.cat = k;
      // avluyu dolduran alçak süsler (yerlerden uzakta)
      still3.add(W.fence(-9.4, 6.2, -3.4, 6.2), W.fence(3.4, 6.2, 9.4, 6.2));
      still3.add(W.patch(8.4, 5.0, 5));
      if (name !== 'yayla') { still3.add(W.bench(-7.8, 4.6, 0.35)); const la = W.laundry(8.6, -2.2); yardG.add(la); c.laundry = la; still3.add(W.well(-8.8, -2.4)); }
      else still3.add(W.patch(-8.4, 5.0, 9));
      yardG.add(W.sign('Batı', -7.6, 5.0), W.sign('Doğu', 8.6, 4.2));
      const R5 = W.rng(name.length * 13 + 3);
      for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1; still3.add(W.bush(side * (2.2 + R5() * 7.5), 6.6 + R5() * 0.6 + (i % 3) * 0.55, 0.22 + R5() * 0.16, 700 + i, ['#ff6f91', '#ffd24a', '#ffffff', '#ff8a45'][i % 4])); }
    }
    for (const [x, z] of DOORS[name]) { const p = pool(x, z + 0.35, 1.25); yardG.add(p); c.pools.push(p); }
    mergeStatic(still3);
    c.night = c.windows;
    cur = c;
    return c;
  }
  // Akşam: yardım edilen bütün evler ışıklı, sular buharlı, herkes el sallıyor.
  function buildFinale(c, still3) {
    const homes = [['fatma', -9.6, -0.6], ['elif', -4.8, -1.8], ['kemal', 0, -2.4], ['selin', 4.8, -1.8], ['hasan', 9.6, -0.6]];
    homes.forEach(([who, x, z], i) => {
      const colors = HOUSE_COLORS[who === 'selin' ? 'okul' : who];
      if (who === 'hasan') still3.add(W.hut({ x0: x - 1.6, x1: x + 1.6, z0: z - 2.6, z1: z, wall: 2.4, windows: c.windows }));
      else still3.add(W.house({ x0: x - 1.9, x1: x + 1.9, z0: z - 2.8, z1: z, wall: 2.3, ridge: 3.6, color: colors[0], roof: colors[1], chimney: false, windows: c.windows }));
      const p = pool(x, z + 0.7, 1.8); yardG.add(p); c.pools.push(p);
      const who2 = person(who, x - 0.5, z + 2.5, 2.1); c.wavers.push({ ...who2, i }); who2.act('ok');
      if (who === 'fatma') { const t = W.tub(); t.position.set(x + 1.1, 0, z + 2.3); yardG.add(t); t.userData.water.color.set('#ffd9b0'); c.steam = puffs(x + 1.1, 0.85, z + 2.3, '#ffffff', 8, 0.75); c.steam.on = true; }
      if (who === 'elif' || who === 'hasan') { const l = W.lantern(); l.position.set(x + 1.0, 0, z + 2.2); yardG.add(l); const lp = pool(x + 1.0, z + 2.5, 2.0); yardG.add(lp); c.lamps.push({ g: l, pool: lp, on: false }); }
      const dev = who === 'fatma' ? 'isitici' : who === 'kemal' ? 'ocak' : 'panel';
      const d = makeDevice(dev, false); d.scale.setScalar(0.8); d.position.set(x + (who === 'kemal' ? 1.2 : 1.4), 0, z + (who === 'fatma' ? 0.7 : who === 'kemal' ? 2.3 : 0.9)); yardG.add(d);
      if (who === 'elif' || who === 'hasan') { const b = W.battery(); // Selin'in dersliği aküsüz (T5)
        b.position.set(x + 2.3, 0, z + 1.8); yardG.add(b); b.userData.leds.forEach((l) => { l.material.emissiveIntensity = 1.2; }); }
      if (who === 'kemal') { const tb = W.table(); tb.position.set(x + 0.9, 0, z + 1.0); tb.scale.setScalar(0.8); yardG.add(tb); }
    });
    c.person = { g: new THREE.Group(), body: new THREE.Mesh(), mat: new THREE.MeshBasicMaterial(), x: 0, z: 0, height: 2, act() {} };
    for (const x of [-13.4, 13.4]) yardG.add(W.roundTree(x, 2.4, -2.5, 1.7, 61));
    mergeStatic(still3);
    c.night = c.windows;
    cur = c;
    return c;
  }
  // Yeni fikir meydanı: fikrin kendisi kurulu durur, karar verilince nasıl çalıştığı görülür.
  function buildIdea(c, job) {
    const put = (o, x, y, z) => { o.position.set(x, y, z); yardG.add(o); return o; };
    const lampAt = (x, z) => { const l = put(W.lantern(), x, 0, z); const p = pool(x, z + 0.3, 2.3); yardG.add(p); c.lamps.push({ g: l, pool: p, on: false }); };
    c.idea = job.idea;
    if (job.idea === 'golgelik') { put(W.cart(0, 0), -0.6, 0, 1.0); put(W.bench(0, 0), 1.2, 0, 0.2); lampAt(3.0, 2.4); }
    else if (job.idea === 'sulama' || job.idea === 'agac' || job.idea === 'dolap') {
      const d = put(W.panel(false), job.idea === 'agac' ? 0.3 : -1.6, 0, job.idea === 'agac' ? 1.6 : 1.2); c.ideaPanel = d;
      if (job.idea === 'sulama') { put(W.table('#8fb8d8'), 1.4, 0, 0.6); put(W.tub(), 1.4, 0.85, 0.6).scale.setScalar(0.75); for (let i = 0; i < 7; i++) yardG.add(W.bush(0.4 + (i % 4) * 0.8, 3.0 + Math.floor(i / 4) * 0.8, 0.3, 900 + i, '#ff8a45')); }
      if (job.idea === 'dolap') { const box = put(new THREE.Group(), 1.2, 0, 1.2); W.add(box, W.rbox(1.0, 1.5, 0.8, 0.08), W.mat('#f2f6fa'), 0, 0.75, 0); W.add(box, W.rbox(0.08, 0.5, 0.08, 0.02), W.mat('#8c99a8'), 0.3, 0.9, 0.45); W.add(box, W.rbox(0.5, 0.14, 0.06, 0.02), W.mat('#e0453a'), -0.1, 1.2, 0.42); W.add(box, W.rbox(0.14, 0.5, 0.06, 0.02), W.mat('#e0453a'), -0.1, 1.2, 0.42); const b = put(W.battery(), -0.2, 0, 2.2); b.visible = false; c.ideaBattery = b; }
    } else {
      lampAt(0.6, 1.0);
      const d = put(W.panel(false), job.idea === 'lamba' ? -1.5 : 0.6, 0, job.idea === 'lamba' ? 0.6 : 2.4); d.scale.setScalar(0.85);
      c.ideaPanel = d;
      if (job.idea === 'lamba') { const b = put(W.battery(), -0.5, 0, 2.2); b.visible = false; c.ideaBattery = b; }
    }
    for (const x of [-8, 8]) yardG.add(W.roundTree(x, 2.4, -2.5, 1.7, 61));
  }
  // Yanan lambanın çevresinde yumuşak hale.
  function halo(lantern, on) {
    const u = lantern.userData;
    if (!u.halo) { u.halo = sprite('#ffcf6a', 2.4, 0.85); u.halo.position.copy(u.glowAt || (u.glowAt = new THREE.Vector3(0, 1.55, 0))); lantern.add(u.halo); }
    u.halo.visible = on;
  }
  function makeDevice(dev, roofed) {
    return dev === 'panel' ? W.panel(roofed) : dev === 'isitici' ? W.heater(roofed) : W.oven();
  }
  let placed = null; // { key, entry }
  function place(job, b) {
    const spot = job.spots.find((s) => s.id === b.spot);
    const key = `${b.dev}@${b.spot}:${b.aku}:${b.dir}:${!!b.old}:${!!b.dust}`;
    if (spot?.block === 'onarim') b = { ...b, dev: null, aku: false }; // onarımdaki çatıya düzenek konmaz
    if (placed && placed.key === key && placed.yard === yardG) return;
    if (placed && placed.yard === yardG) {
      for (const o of placed.objects) { yardG.remove(o); freeGeo(o); if (o.isSprite) o.material.dispose(); }
      for (const m of placed.mats) m.dispose(); // yalnız bu kurulum için kopyalananlar
    }
    placed = null; cur.devices = []; cur.steamDev = null;
    if (!spot) return;
    const p = spotPos(spot), objects = [], mats = [];
    let entry = null;
    if (b.dev) {
      const roofed = !!spot.roof && !spot.flat;
      const d = makeDevice(b.dev, roofed);
      const paints = [], copies = new Map();
      d.traverse((o) => { if (!o.isMesh) return; if (!copies.has(o.material)) { const n = o.material.clone(); copies.set(o.material, n); paints.push([n, n.color.clone()]); } o.material = copies.get(o.material); });
      for (const [k, v] of Object.entries(d.userData)) if (copies.has(v)) d.userData[k] = copies.get(v);
      mats.push(...copies.values());
      d.position.copy(p);
      if (b.dev !== 'ocak') d.rotation.y = DIR_ROT[b.dir];
      if (b.dev === 'ocak' && roofed) d.position.y -= 0.1;
      if (b.dust && b.dev !== 'ocak') { const skin = W.dust(b.dev === 'panel' ? 1.94 : 1.5, b.dev === 'panel' ? 1.4 : 1.42); skin.position.y = b.dev === 'panel' ? 0.065 : 0.165; d.children[0].add(skin); mats.push(skin.material); }
      yardG.add(d); objects.push(d);
      entry = { g: d, dev: b.dev, aku: b.aku, old: !!b.old, spot, dir: b.dir, paints };
      cur.devices.push(entry);
      cur.steamDev = puffs(p.x, p.y + (b.dev === 'ocak' ? 1.55 : 1.55), p.z - (b.dev === 'isitici' ? 0.5 : 0), '#ffffff', 5, 0.5);
      objects.push(...cur.steamDev.list);
      entry.pos = d.position.clone();
    }
    if (b.aku) {
      const bt = W.battery();
      if (spot.roof) bt.position.set(spot.flat ? 1.2 : 2.1, spot.flat ? 2.62 : 0, spot.flat ? -1.0 : 0.62); else bt.position.set(p.x + (p.x > 0 ? -1.15 : 1.15), 0, p.z + 0.7);
      if (b.old) bt.traverse((o) => { if (o.isMesh && !bt.userData.leds.includes(o)) { o.material = o.material.clone(); o.material.color.multiply(new THREE.Color('#b9a26a')); } });
      yardG.add(bt); objects.push(bt); if (entry) entry.battery = bt;
      for (const led of bt.userData.leds) mats.push(led.material);
    }
    placed = { key, objects, mats, yard: yardG };
    clearView();
  }

  // ------------------------------------------------------------ güneş ve saat
  let time = 10, outcome = null, moodShown = null;
  const SKY = { day: ['#1f7fe0', '#62b8f5', '#d8f3ff'], gold: ['#4f74c8', '#ff9e62', '#ffd66e'], dusk: ['#2c2f78', '#c4567e', '#ff9255'], night: ['#050a2a', '#14225e', '#34539a'] };
  const STOPS = [[5, 'night'], [6.2, 'dusk'], [7.2, 'gold'], [8.6, 'day'], [15, 'day'], [16.9, 'gold'], [18.1, 'dusk'], [19.3, 'night']];
  function skyAt(t) {
    let i = 0; while (i < STOPS.length - 2 && t > STOPS[i + 1][0]) i++;
    const [a, A] = STOPS[i], [b, B] = STOPS[i + 1], k = clamp((t - a) / (b - a));
    return SKY[A].map((c, n) => mix(c, SKY[B][n], k));
  }
  let night = 0;
  function applyTime() {
    const t = time, s = R.sunDir(t), el = s[1];
    const [top, mid, low] = skyAt(t);
    skyUni.top.value.copy(top); skyUni.mid.value.copy(mid); skyUni.low.value.copy(low);
    scene.fog.color.copy(mid).lerp(low, 0.5);
    night = clamp((t - 18) / 1.2);
    const gold = clamp((t - 14.8) / 2) * (1 - night);
    if (el > 0.02) {
      sun.position.set(s[0] * 40, Math.max(0.06, s[1]) * 40, s[2] * 40);
      sun.color.copy(mix('#ff8a34', '#fff3da', (el - 0.08) * 2.2)); sun.intensity = 0.7 + 1.9 * clamp(el * 3.2);
    } else {
      sun.position.set(-14, 26, 18); sun.color.set('#8fa6ff'); sun.intensity = 0.15 + 0.85 * night;
    }
    hemi.intensity = 1.25 + 0.7 * night - 0.1 * gold;
    hemi.color.copy(mix('#ffffff', '#ffd9a0', gold)).lerp(new THREE.Color('#bac7ff'), night);
    hemi.groundColor.copy(mix('#7fae5a', '#6173ad', night));
    stars.material.opacity = clamp((t - 18.3) / 0.9); moon.visible = t > 18.6; moonGlow.material.opacity = 0.55 * clamp((t - 18.6) / 0.8);
    cloudMat.emissiveIntensity = 0.3 * (1 - night) + 0.03; cloudMat.color.copy(mix('#ffffff', '#ffb590', gold)).lerp(new THREE.Color('#46528c'), night);
    const dark = t >= 18.4;
    townWindows.forEach((win, i) => { for (const w of win) w.emissiveIntensity = dark && i < litTown ? 1.6 : 0; });
    const block = cur?.job.day && t < 18 ? cur.job.day.w[t < 10 ? 0 : t < 13 ? 1 : 2] : null;
    const cover = block ? SKY_OF[block] : 0;
    dayClouds.children.forEach((c, i) => { c.visible = cover > 0 && (cover === 1 || i < 2); c.scale.setScalar(cover === 1 ? 1.25 : 1); });
    if (cover) { sun.intensity *= 1 - 0.7 * cover; hemi.intensity *= 1 - 0.18 * cover; skyUni.mid.value.lerp(new THREE.Color('#93a3b8'), 0.75 * cover); skyUni.top.value.lerp(new THREE.Color('#687a96'), 0.75 * cover); }
    overlayMat.opacity = 1 - 0.85 * cover; roofMat2.opacity = 1 - 0.85 * cover;
    if (!cur) return;
    const job = cur.job;
    // pencereler ve lamba: yalnız iş sonucu gece ışık verdiyse ya da akşamki sıcak su tuttuysa yanar
    paintShade(cur.job, t);
    overlay.visible = el > 0.02;
    if (cur.roofShade) cur.roofShade.visible = el > 0.02;
    const lampOn = dark && !!outcome && outcome.night > 0 && t < 18.4 + outcome.night;
    const homeOn = lampOn || (dark && !!outcome && outcome.ok);
    for (const w of cur.night) w.emissiveIntensity = homeOn ? 1.7 : 0;
    for (const p of cur.pools) p.visible = homeOn;
    for (const l of cur.lamps) { l.g.userData.glow.emissiveIntensity = lampOn ? 2.4 : 0; l.pool.visible = lampOn; halo(l.g, lampOn); l.on = lampOn; }
    const lamp = cur.lamps[0];
    if (lamp) { warm[0].position.set(lamp.g.position.x, 1.9, lamp.g.position.z + 0.3); warm[0].intensity = lampOn ? 14 : 0; }
    else { warm[0].position.set(cur.person.x * 0.6, 2, 2.2); warm[0].intensity = homeOn ? 9 : 0; }
    // Gece düzenek seçilebilsin: üstünde yumuşak bir ışık.
    const dev = cur.devices[0];
    if (dev?.pos) { warm[1].position.set(dev.pos.x, dev.pos.y + 2.2, dev.pos.z + 1.2); warm[1].color.set('#dfe6ff'); warm[1].intensity = 11 * night; }
    else { warm[1].position.set(0, 1.7, 1.2); warm[1].color.set('#ffb35a'); warm[1].intensity = homeOn ? 7 : 0; }
    if (cur.ideaBattery) cur.ideaBattery.visible = !!outcome?.solved;
    if (cur.ideaPanel) cur.ideaPanel.userData.face.emissiveIntensity = t > 6 && t < 18 ? 0.35 : 0;
    cur.person.mat.color.copy(mix('#ffffff', '#ffd2a0', gold)).lerp(new THREE.Color(homeOn ? '#ffe2bd' : '#aab4e8'), night);
    for (const d of cur.devices) animateDevice(d, t, s);
    if (cur.fan) { const on = !!outcome && outcome.dev === 'panel' && outcome.day > 0 && powerNow(cur.devices[0], t) > 0.25; cur.fanOn = on; cur.tablet.material.emissiveIntensity = on ? 0.8 : 0; }
    if (cur.tub) {
      const evening = t >= 18.2 && !!outcome;
      const isWarm = evening && outcome.ok && outcome.temp >= R.LIMIT.sicak;
      const temp = outcome?.temp ?? 18;
      // Üç ayrı görünüm: soğuk (buz), ılık (buzsuz, buharsız), sıcak (buhar).
      cur.tub.userData.water.color.set(!evening ? '#7fd3f7' : temp >= R.LIMIT.sicak ? '#ffd9b0' : temp >= 30 ? '#a9d9c9' : '#6fc9ff');
      cur.steam.on = isWarm; cur.cold.visible = evening && temp < 30;
    }
  }
  let litTown = 0;
  const powerNow = (d, t) => (d && d.dev === 'panel' && cur ? R.power(cur.job, d.spot, d.dir, t) : 0);
  const heatTo = (d, t) => { let a = 0, ref = 0; for (let x = 6.125; x < 18; x += 0.25) { const v = R.power(cur.job, d.spot, d.dir, x); if (x <= t) a += v; ref += R.power({ occ: [] }, d.spot, 'guney', x); } return a / ref; };
  function animateDevice(d, t, s) {
    const job = cur.job, blocked = !!d.spot.block, sunny = !blocked && t > 6 && t < 18 && R.lit(d.demo ? { occ: [] } : job, d.spot, t);
    if (d.paints) { const dim = t > 6 && t < 18 && !sunny && !blocked ? 0.45 : 1; for (const [m, base] of d.paints) m.color.copy(base).multiplyScalar(m.map || m.emissive ? Math.max(dim, 0.45) : dim); if (d.dev === 'isitici') d.g.userData.band.color.multiplyScalar(dim); }
    const jobX = d.demo ? { occ: [] } : job;
    const stored = (() => { let a = 0, ref = 0; for (let x = 6.125; x < 18; x += 0.25) { if (x <= t) a += R.power(jobX, d.spot, d.dir, x); ref += R.power({ occ: [] }, d.spot, 'guney', x); } return a / ref; })();
    const nightHours = d.aku && d.dev === 'panel' ? R.lampHours(R.share(jobX, d.spot, d.dir)) : 0;
    const p = R.power(jobX, d.spot, d.dir, t);
    if (d.dev === 'panel') d.g.userData.face.emissiveIntensity = clamp(p) * 0.55;
    if (d.battery) d.battery.userData.leds.forEach((l, i) => { const used = t > 18.4 ? clamp((t - 18.4) / (d.old ? 2 : 6)) : 0; l.material.emissiveIntensity = stored - used * (d.old ? 1 : 0.6) > (i + 0.4) / 3.6 ? 1.2 : 0; });
    if (d.lamp) { const on = d.aku ? t >= 18.4 && t < 18.4 + nightHours : sunny && p > 0.35; d.lamp.userData.glow.emissiveIntensity = on ? 2.4 : 0; d.pool.visible = on && t >= 18.4; halo(d.lamp, on && t >= 18.4); }
    if (d.dev === 'isitici') { d.g.userData.glass.emissiveIntensity = sunny ? clamp(p) * 0.35 : 0; d.g.userData.band.color.copy(mix('#6fb6e8', '#ff5a32', (stored - 0.15) / 0.75)); d.g.userData.band.emissiveIntensity = clamp((stored - 0.5) * 0.9); }
    if (d.dev === 'ocak') {
      const dish = d.g.userData.dish, dir = new THREE.Vector3(s[0], Math.max(0.25, s[1]), s[2]).normalize();
      const tilted = new THREE.Vector3(0, 1, 0).lerp(dir, 0.55).normalize();
      dish.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tilted);
      d.g.userData.inner.emissiveIntensity = sunny ? 0.28 : 0;
    }
    const st = d.demo ? d.steam : cur.steamDev;
    if (st) st.on = blocked ? false : d.dev === 'ocak' ? sunny && t > 10.4 && t < 14.5 : d.dev === 'isitici' ? stored > 0.66 && t > 12 : false;
  }

  // ------------------------------------------------------------ kamera
  let area = null, view = { w: 1, h: 1 };
  // Kamera güneyden bakar (doğu sağda).
  function lookFrom() {
    const name = cur?.name;
    return { az: (name === 'meydan' || name === 'final' ? 4 : name === 'fikir' ? 11 : 0) * deg, el: (name === 'yayla' ? 27 : name === 'meydan' ? 15 : name === 'final' ? 20 : 25) * deg };
  }
  // Örten ambar ayrıntısız, soluk bir gövde ve dış çizgileriyle görünür: "orada bir ambar var" okunur.
  const ghostMat = new THREE.MeshBasicMaterial({ color: '#b3573a', transparent: true, opacity: 0.24, depthWrite: false });
  const roofGhost = new THREE.MeshBasicMaterial({ color: '#6d4a35', transparent: true, opacity: 0.55, depthWrite: false });
  const edgeMat = new THREE.LineBasicMaterial({ color: '#5a2c1c' });
  function ghost(g, on) {
    if (on && !g.userData.edges) {
      const [x0, y0, z0] = g.userData.box.min, [x1, y1, z1] = g.userData.box.max, box = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(box), edgeMat);
      const body = new THREE.Mesh(box, ghostMat);
      for (const o of [e, body]) { o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.userData.ghost = true; g.add(o); }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.16, 0.16, z1 - z0 + 0.16), roofGhost);
      roof.position.set((x0 + x1) / 2, y1 - 0.08, (z0 + z1) / 2); roof.userData.ghost = true; g.add(roof);
      g.userData.edges = e;
    }
    for (const o of g.children) o.visible = o.userData.ghost ? on : !on;
  }
  // Noktadan kameraya giden doğru kutudan geçiyor mu?
  function crosses(from, box) {
    const d = camera.position.clone().sub(from).normalize();
    let t0 = 0, t1 = 1e9;
    for (const [i, k] of ['x', 'y', 'z'].entries()) {
      const a = (box.min[i] - from[k]) / (d[k] || 1e-9), b = (box.max[i] - from[k]) / (d[k] || 1e-9);
      t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
    }
    return t0 <= t1;
  }
  function clearView() {
    if (!cur) return;
    // Görünmesi gereken yerler: yer halkaları ve takılı düzenek (çatıdaki de), aküsü ve deposuyla birlikte.
    const at = cur.pads.map((p) => new THREE.Vector3(p[0], 0, p[2]));
    for (const d of cur.devices) if (d.pos) at.push(d.pos);
    const points = at.flatMap((p) => [-1.2, -0.6, 0, 0.6, 1.2].flatMap((dx) => [0.2, 0.9, 1.6].map((h) => new THREE.Vector3(p.x + dx, p.y + h, p.z))));
    for (const g of cur.sheds) ghost(g, points.some((q) => crosses(q, g.userData.box)));
    for (const m of cur.crowns) {
      const b = m.userData.ball;
      W.seeThrough(m, points.some((q) => {
        const o = [q.x - b.c[0], q.y - b.c[1], q.z - b.c[2]];
        const d = camera.position.clone().sub(q).normalize();
        const along = o[0] * d.x + o[1] * d.y + o[2] * d.z, disc = along * along - (o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - b.r ** 2);
        return disc > 0 && -along + Math.sqrt(disc) > 0;
      }));
    }
  }
  function frameCamera() {
    const { w, h } = view;
    const a = area || { left: 0, top: 0, right: w, bottom: h };
    const fw = Math.max(200, a.right - a.left), fh = Math.max(160, a.bottom - a.top);
    const meydan = cur?.name === 'meydan', final = cur?.name === 'final';
    const needW = final ? 25 : meydan ? 16.4 : 15.6, needH = final ? 7.5 : meydan ? 6.6 : 8.4;
    const tan = Math.tan((camera.fov / 2) * deg);
    const dist = Math.max((needH * h) / fh / (2 * tan), (needW * w) / fw / (2 * tan * (w / h)));
    // Alçak bakış: ufuk, gök ve güneşin yolu görünür.
    const { az, el } = lookFrom();
    const target = new THREE.Vector3(0, meydan ? 1.2 : 1.9, 0.8);
    camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist);
    camera.aspect = w / h;
    camera.lookAt(target);
    camera.setViewOffset(w, h, w / 2 - (a.left + a.right) / 2, h / 2 - (a.top + a.bottom) / 2 - fh * 0.06, w, h);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    clearView();
  }
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w !== view.w || h !== view.h) { view = { w, h }; renderer.setSize(w, h, false); }
  }

  // ------------------------------------------------------------ döngü
  let last = 0, clock = 0, running = true, frames = 0, busy = 0;
  // Kedi güneşte yatar: güneş yer değiştirdikçe en yakın güneşli noktaya yürür.
  const SUNNY = [[2.6, 4.2], [-3.0, 4.3], [4.4, 2.2], [-4.6, 2.4], [0.9, 5.0], [-6.2, 4.6], [5.8, 4.8]];
  function catGoal() {
    const k = cur.cat;
    if (time >= 18.2) return [0.9, 1.6];
    let best = null, far = 1e9;
    for (const [x, z] of SUNNY) {
      if (!R.lit(cur.job, { p: [x, 0.3, z] }, clamp(time, 7, 17))) continue;
      const d = (x - k.position.x) ** 2 + (z - k.position.z) ** 2;
      if (d < far) { far = d; best = [x, z]; }
    }
    return best || [k.position.x, k.position.z];
  }
  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);
    if (now - last < 15) return;
    const t0 = performance.now();
    const dt = Math.min(0.08, (now - last) / 1000 || 0.03); last = now;
    const move = !still();
    if (move) clock += dt;
    if (move) clouds.children.forEach((c, i) => { c.position.x += dt * (0.25 + i * 0.07); if (c.position.x > 70) c.position.x = -70; });
    const day = time < 17.8;
    flutter.forEach((f) => { const u = f.userData; f.visible = day; f.position.set(u.x + Math.sin(clock * 0.7 + u.i * 2) * 1.1, 0.9 + Math.sin(clock * 2.3 + u.i) * 0.25, u.z + Math.cos(clock * 0.9 + u.i) * 0.7); for (const w of f.children) w.rotation.y = w.userData.side * Math.abs(Math.sin(clock * 13 + u.i)) * 1.1; });
    birds.forEach((b) => { const i = b.userData.i; b.visible = time < 18.6; b.position.set(((clock * 1.6 + i * 3.1 + 14) % 60) - 30, 9.6 + Math.sin(i * 2.2) * 0.9 + Math.sin(clock + i) * 0.2, -26 - i * 1.4); b.scale.set(1, 0.5 + Math.abs(Math.sin(clock * 6 + i)), 1); });
    flies.material.opacity = night;
    if (night > 0) { const p = flyGeo.attributes.position; flyBase.forEach(([x, y, z, k], i) => p.setXYZ(i, x + Math.sin(clock * 0.8 + k) * 0.6, y + Math.sin(clock * 1.7 + k * 3) * 0.25, z + Math.cos(clock * 0.6 + k) * 0.5)); p.needsUpdate = true; }
    if (cur) {
      for (const [id, ring] of cur.rings) { const on = cur.selected === id; ring.material.color.set(on ? '#ffd21f' : '#ffffff'); ring.visible = cur.showRings; const k = on ? 1 + Math.sin(clock * 4) * 0.05 : 1; ring.scale.setScalar(k); ring.material.opacity = on ? 1 : 0.75; }
      const all = [cur.steam, cur.steamDev, ...cur.devices.map((d) => d.steam)].filter(Boolean);
      for (const p of all) for (const s of p.list) { const u = s.userData, k = (clock * 0.45 + u.i) % 1; s.material.opacity = p.on ? 0.75 * Math.sin(k * Math.PI) : 0; s.position.set(u.x + Math.sin(k * 5 + u.i * 9) * 0.18, u.y + k * 1.1, u.z); s.scale.setScalar(u.size * (0.6 + k)); }
      if (cur.fanOn && move) cur.fan.userData.blades.rotation.z += dt * 14;
      if (cur.laundry && move) cur.laundry.userData.cloths.forEach((c, i) => { c.rotation.x = Math.sin(clock * 2.1 + i) * 0.14; });
      if (cur.cat) {
        const k = cur.cat, [gx, gz] = catGoal(), dx = gx - k.position.x, dz = gz - k.position.z, d = Math.hypot(dx, dz);
        if (d > 0.08) { const step = move ? Math.min(d, dt * 1.7) : d; k.position.x += (dx / d) * step; k.position.z += (dz / d) * step; k.position.y = move ? Math.abs(Math.sin(clock * 11)) * 0.07 : 0; k.rotation.y = Math.atan2(dx, dz); }
        else k.position.y = 0;
        k.userData.head.rotation.y = Math.sin(clock * 0.9) * 0.35; k.userData.tail.rotation.y = Math.sin(clock * 2) * 0.3;
      }
      const p = cur.person, sad = moodShown === 'sad', happy = moodShown === 'happy';
      p.g.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
      p.g.position.x = p.x + (sad && move ? Math.sin(clock * 30) * 0.03 : 0);
      p.body.position.y = p.height / 2 + (happy && move ? Math.abs(Math.sin(clock * 5)) * 0.3 : 0);
      p.body.scale.y = move && !happy ? 1 + Math.sin(clock * 2.2) * 0.012 : 1;
      // Bitişte herkes el sallar gibi salınır.
      for (const q of cur.wavers) {
        q.g.rotation.y = Math.atan2(camera.position.x - q.x, camera.position.z - q.z);
        q.body.rotation.z = move ? Math.sin(clock * 4.5 + q.i * 1.3) * 0.07 : 0;
        q.body.position.y = q.height / 2 + (move ? Math.abs(Math.sin(clock * 3 + q.i)) * 0.14 : 0);
        q.mat.color.copy(mix('#ffffff', '#ffe2bd', night));
      }
    }
    renderer.render(scene, camera);
    busy += performance.now() - t0; frames++;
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
      if (s.build) place(s.job, s.build);
      cur.selected = s.build?.spot || null; cur.showRings = !!s.rings;
      outcome = s.res; litTown = s.town || 0;
      area = s.area || null;
      frameCamera(); applyTime();
    },
    setTime(t) { time = t; applyTime(); },
    mood(m) { moodShown = m; cur?.person.act(m === 'happy' ? 'ok' : m === 'sad' || m === 'still' ? 'no' : 'wait'); },
    project(p) {
      const v = new THREE.Vector3(p[0], p[1], p[2]).project(camera);
      return { x: ((v.x + 1) / 2) * view.w, y: ((1 - v.y) / 2) * view.h };
    },
    // Düğme yeri örtmesin: zeminde yerin önünde (altında), çatıda yerin üstünde durur.
    spotPoint(spot) { const p = spotPos(spot); return spot.roof ? [p.x, p.y + 1.15, p.z] : [p.x, 0.1, p.z + 1.55]; },
    // Ekran denetimi: ekrandaki gölge resminde bu noktanın karesi gölgeli mi?
    shadeAt(x, z) { const i = Math.floor((x - GR.x0) / GR.step), j = Math.floor((z - GR.z0) / GR.step); return shadeCtx.getImageData(i, j, 1, 1).data[3] > 60; },
        camera: () => camera,
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries, frames, frameMs: frames ? Math.round((busy / frames) * 10) / 10 : 0 }),
    stop() { running = false; },
  };
}
