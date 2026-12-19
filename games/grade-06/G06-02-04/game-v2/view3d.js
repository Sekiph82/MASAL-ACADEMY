// Kuvvet Arenası v2 (G06-02-04) — 3D görünüm (Three.js r187 + GLTFLoader r187, paket içi; CDN yok).
// YALNIZ GÖRÜNÜM: rules.js, __GA__ ve DOM data-ga-action düğmeleri değişmez. main.js her çizimde bir "model" verir
// (kuvvetler, eşleme, bileşke tahmini, sonuç); bu katman onu çizer, point() ile dünya → ekran eşlemesini verir.
// Yöntem kaynağı: G06-01-17 Şehir Mimarı view3d (eğik yörünge kamera, mergedRow, karakter mikseri) ← Game-Anything
// 6f511d4 modes/guided/starters/3d (r187). Buz pisti, kuvvet blok-okları, halat/dinamometre, iz noktaları burada yazıldı.
// Modeller (CC0, Kenney): assets/models/arena.glb (Platformer Kit, Conveyor Kit, Toy Car Kit), çocuklar Mini Characters 2.0.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';

import { GEOM, COL, worldPoint } from './geom.js';
const SHADOW = /tree|crate|flag|gate|structure|barrel|sign|character|poles/;

export function create({ container, reduced, fast, onFail, requestDraw, onCamera, quality }) {
  let renderer;
  try {
    const cv = document.createElement('canvas');
    cv.id = 'stage3d'; cv.setAttribute('aria-hidden', 'true');
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: quality !== 'low', powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('webgl');
    container.prepend(cv);
  } catch { return { ok: false, reason: 'webgl' }; }
  const canvas = renderer.domElement;
  const still = () => reduced.matches || fast;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'low' ? 1 : 2));
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.info.autoReset = false; let last = { calls: 0, triangles: 0 };

  const scene = new THREE.Scene();
  { // gökyüzü degradesi (doku 2×256, dosya yok)
    const c = document.createElement('canvas'); c.width = 2; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6fb6ea'); gr.addColorStop(0.55, '#bfe2f7'); gr.addColorStop(1, '#eef7fc');
    g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx;
  }
  scene.fog = new THREE.Fog('#dceef8', 30, 70);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.3, 160);
  scene.add(new THREE.HemisphereLight('#ffffff', '#9fb6c8', 1.55));
  const sun = new THREE.DirectionalLight('#fff4e0', 2.3);
  sun.position.set(-8, 16, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 50 });
  scene.add(sun);

  // Kar zemini + buz pisti (ucuz gölgelendirici: parlak buz, ince çizikler, ışık yansıması; doku yok)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshLambertMaterial({ color: '#f4f8fb' }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.03; ground.receiveShadow = true; scene.add(ground);
  const RINK = { w: 22, d: 9.4, cz: -0.7 };
  const iceMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, sun: { value: new THREE.Vector3(-0.4, 0.8, 0.5) } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vUv; varying vec3 vW; uniform float t;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec2 p = vW.xz; float cl = n(p * 0.35) * 0.6 + n(p * 1.7) * 0.4;
        float scr = smoothstep(0.985, 1.0, sin((p.x * 0.9 + p.y * 2.3) * 6.0 + n(p * 3.0) * 6.0)) * 0.25;
        vec3 deep = vec3(0.70, 0.86, 0.95); vec3 lite = vec3(0.93, 0.98, 1.0);
        vec3 c = mix(deep, lite, cl); c += scr;
        vec3 v = normalize(cameraPosition - vW); float sp = pow(max(0.0, dot(reflect(-normalize(vec3(-0.4,0.8,0.5)), vec3(0,1,0)), v)), 24.0);
        c += sp * 0.35; c = mix(c, vec3(0.8, 0.9, 0.98), smoothstep(0.42, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5))) * 0.6);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(RINK.w, RINK.d), iceMat);
  ice.rotation.x = -Math.PI / 2; ice.position.set(0, 0.005, RINK.cz); scene.add(ice);
  // Pist çizgileri (ölçek referansı: her 1 m bir çentik) — doğruluk/ölçü öğesi, kodla
  {
    const lm = new THREE.MeshBasicMaterial({ color: '#7fb4dc', transparent: true, opacity: 0.55 });
    const geos = [];
    const line = new THREE.PlaneGeometry(RINK.w - 1, 0.05); line.rotateX(-Math.PI / 2); line.translate(0, 0.012, GEOM.LANE_Z + 0.95); geos.push(line);
    const l2 = line.clone(); l2.translate(0, 0, -1.9); geos.push(l2);
    for (let x = -10; x <= 10; x++) { const tk = new THREE.PlaneGeometry(0.05, x % 5 ? 0.25 : 0.5); tk.rotateX(-Math.PI / 2); tk.translate(x, 0.012, GEOM.LANE_Z + 0.95); geos.push(tk); }
    const red = new THREE.PlaneGeometry(0.12, RINK.d - 0.4); red.rotateX(-Math.PI / 2); red.translate(0, 0.011, RINK.cz);
    scene.add(new THREE.Mesh(mergeGeometries(geos), lm));
    scene.add(new THREE.Mesh(red, new THREE.MeshBasicMaterial({ color: '#e86a6a', transparent: true, opacity: 0.45 })));
  }

  // ------------------------------------------------------------ dinamik öğeler
  const groups = {}; for (const k of ['decor', 'rig', 'arrows', 'marks']) { groups[k] = new THREE.Group(); scene.add(groups[k]); }
  // Kuvvet blokları: tek InstancedMesh (bir çizim çağrısı); renk örnek başına
  const MAXB = 16 + 16 + 25 + 4;
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blocks = new THREE.InstancedMesh(blockGeo, new THREE.MeshLambertMaterial({ color: '#ffffff' }), MAXB);
  blocks.count = 0; blocks.castShadow = true; blocks.frustumCulled = false; scene.add(blocks);
  const coneGeo = new THREE.ConeGeometry(0.17, 0.32, 14); coneGeo.translate(0, 0.16, 0);
  const cones = [0, 1, 2].map((k) => { const mm = new THREE.Mesh(coneGeo, new THREE.MeshLambertMaterial({ color: '#fff' })); mm.castShadow = true; scene.add(mm); return mm; });
  // Halatlar (birim silindir, her karede iki nokta arasına yerleştirilir)
  const ropeGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 8); ropeGeo.translate(0, 0.5, 0);
  const ropes = [0, 1, 2].map((k) => { const mm = new THREE.Mesh(ropeGeo, new THREE.MeshLambertMaterial({ color: k ? '#c96b1a' : '#2a62b8' })); mm.castShadow = true; scene.add(mm); return mm; });
  const gaugeGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.42, 14); gaugeGeo.rotateZ(Math.PI / 2);
  const gauges = [0, 1].map(() => { const gm = new THREE.Mesh(gaugeGeo, new THREE.MeshLambertMaterial({ color: '#e9edf2' })); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 14).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#d63c3c' })); gm.add(band); gm.castShadow = true; scene.add(gm); return gm; });
  // İz noktaları (eşit zaman aralıklı; aralık büyüyorsa hızlanıyor) — gerçek ve tahmin
  const markGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12);
  const marks = new THREE.InstancedMesh(markGeo, new THREE.MeshBasicMaterial({ color: '#1d5fa8' }), 12); marks.count = 0; marks.frustumCulled = false; scene.add(marks);
  const gmarks = new THREE.InstancedMesh(markGeo, new THREE.MeshBasicMaterial({ color: COL.net, transparent: true, opacity: 0.6 }), 12); gmarks.count = 0; gmarks.frustumCulled = false; scene.add(gmarks);
  const tmpM = new THREE.Matrix4(); const tq = new THREE.Quaternion(); const tv = new THREE.Vector3(); const ts = new THREE.Vector3(); const tcol = new THREE.Color();
  const UP = new THREE.Vector3(0, 1, 0);
  function segment(mesh, a, b) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A); const L = d.length();
    mesh.position.copy(A); mesh.quaternion.setFromUnitVectors(UP, d.normalize()); mesh.scale.set(1, Math.max(0.001, L), 1); mesh.visible = L > 0.01;
  }

  // Kar yağışı (tek Points)
  const SN = 260; const snowPos = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) { snowPos[i * 3] = (Math.random() - 0.5) * 34; snowPos[i * 3 + 1] = Math.random() * 12; snowPos[i * 3 + 2] = (Math.random() - 0.5) * 22 - 2; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); scene.add(snow);

  const proto = {}; const chars = {}; let loaded = false; let crate = null; let ghost = null; let craneDrum = null;
  const loader = new GLTFLoader();
  const CHAR = { ece: 'character-female-d', b1: 'character-male-b', b2: 'character-female-a', o1: 'character-male-e', o2: 'character-male-f' };
  const ready = Promise.all([loader.loadAsync('assets/models/arena.glb'), ...Object.values(CHAR).map((n) => loader.loadAsync(`assets/models/${n}.glb`))]).then(([arena, ...cs]) => {
    for (const s of arena.scenes) proto[s.name] = s;
    Object.keys(CHAR).forEach((key, k) => {
      const g = cs[k]; const o = g.scene; o.traverse((mm) => { if (mm.isMesh) mm.castShadow = true; });
      const bb = new THREE.Box3().setFromObject(o); o.scale.setScalar((key === 'ece' ? 1.3 : 1.2) / ((bb.max.y - bb.min.y) || 1));
      const mixer = new THREE.AnimationMixer(o); const acts = {};
      for (const clip of g.animations) acts[clip.name] = mixer.clipAction(clip);
      acts.idle?.play(); scene.add(o);
      chars[key] = { o, mixer, acts, cur: 'idle', until: 0 };
    });
    buildDecor();
    crate = make('crate-strong'); crate.scale.setScalar(1 / 0.6); scene.add(crate);
    ghost = make('crate-strong'); ghost.scale.setScalar(1 / 0.6);
    ghost.traverse((mm) => { if (mm.isMesh) { mm.material = mm.material.clone(); mm.material.transparent = true; mm.material.opacity = 0.38; mm.material.color = new THREE.Color('#c9a6ff'); mm.castShadow = false; mm.material.depthWrite = false; } });
    ghost.visible = false; scene.add(ghost);
    loaded = true; key = ''; requestDraw();
  }).catch((e) => { onFail(`gltf: ${e?.message || e}`); });
  const make = (name) => { const p = proto[name]; if (!p) return null; const o = p.clone(true); o.traverse((mm) => { if (mm.isMesh) { mm.castShadow = SHADOW.test(name); mm.receiveShadow = true; } }); return o; };
  /** Aynı modelin kopyalarını tek ağa birleştir (çizim çağrısı bütçesi). placements: [x, z, rotY, scale] */
  function mergedRow(name, placements) {
    const p = proto[name]; if (!p || !placements.length) return null;
    p.updateMatrixWorld(true);
    const parts = []; let mat = null;
    p.traverse((mm) => { if (mm.isMesh) { parts.push(mm); mat = mat || mm.material; } });
    const geos = [];
    for (const [x, z, rot, s = 1, y = 0] of placements) {
      const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, rot || 0), new THREE.Vector3(s, s, s));
      for (const mm of parts) {
        const g = new THREE.BufferGeometry();
        for (const [n, a] of Object.entries(mm.geometry.attributes)) {
          const f = new Float32Array(a.count * a.itemSize);
          for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k);
          g.setAttribute(n, new THREE.BufferAttribute(f, a.itemSize));
        }
        if (mm.geometry.index) g.setIndex(Array.from(mm.geometry.index.array));
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, mm.matrixWorld));
        geos.push(g);
      }
    }
    const merged = mergeGeometries(geos, false); if (!merged) return null;
    const mesh = new THREE.Mesh(merged, mat); mesh.receiveShadow = true; mesh.castShadow = SHADOW.test(name); return mesh;
  }
  function add(g, name, x, z, { rot = 0, s = 1, y = 0, sy } = {}) { const o = make(name); if (!o) return null; o.position.set(x, y, z); o.rotation.y = rot; o.scale.set(s, sy ?? s, s); g.add(o); return o; }
  function buildDecor() {
    const g = groups.decor; g.clear();
    const hw = RINK.w / 2, hd = RINK.d / 2, cz = RINK.cz; const FS = 1.4;
    // Pist bariyeri: Kenney çiti, dört kenar, birleştirilmiş (model z∈[0.3,0.5] → kenara kaydırılır)
    const fence = [];
    for (let x = -hw + FS / 2; x < hw; x += FS) { fence.push([x, cz - hd - 0.55, 0, FS]); fence.push([x, cz + hd + 0.55, Math.PI, FS]); }
    for (let z = -hd + FS / 2; z < hd; z += FS) { fence.push([-hw - 0.55, cz + z, Math.PI / 2, FS]); fence.push([hw + 0.55, cz + z, -Math.PI / 2, FS]); }
    const fm = mergedRow('fence-straight', fence); if (fm) g.add(fm);
    // Karlı çam ormanı + kar tepeleri (arka ve yanlar; önde kamera görüşü açık)
    const trees = [], small = [], hills = [], rocks = [];
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) { const x = -18 + i * 1.45 + rnd() * 0.8; const z = cz - hd - 2.6 - rnd() * 3.2; if (Math.abs(x) < 4.6 && z > GEOM.CRANE_Z - 2.4) continue; trees.push([x, z, rnd() * 6, 2.4 + rnd() * 1.4]); }
    for (let i = 0; i < 14; i++) { const x = -17 + i * 2.6 + rnd(); if (Math.abs(x) < 4.6) continue; small.push([x, cz - hd - 1.5 - rnd() * 0.8, rnd() * 6, 1.6 + rnd() * 0.6]); }
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { trees.push([sx * (hw + 2.4 + rnd() * 3), cz - hd + i * 2.2, rnd() * 6, 2.2 + rnd() * 1.3]); }
    for (let i = 0; i < 12; i++) { const x = -17 + i * 3.1 + rnd(); if (Math.abs(x) > 2.4) hills.push([x, cz - hd - 6.4 - rnd() * 2, rnd() * 6, 3 + rnd() * 1.2]); }
    const hm = mergedRow('tree-pine-snow', hills); if (hm) g.add(hm);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) rocks.push([sx * (hw + 1.4 + rnd()), cz + hd + 0.8 - i * 1.6, rnd() * 6, 1.6]);
    for (const [name, list] of [['tree-pine-snow', trees], ['tree-pine-snow-small', small], ['rocks', rocks]]) { const mm = mergedRow(name, list); if (mm) g.add(mm); }
    // Bayraklar bariyerde, bitiş kapıları şerit uçlarında, tabela
    const flags = []; for (let x = -hw + 1; x <= hw - 1; x += 2.75) flags.push([x, cz - hd - 0.75, 0, 1.6, 0.35]);
    const fl = mergedRow('flag', flags); if (fl) g.add(fl);
    add(g, 'gate-finish', hw - 1.4, GEOM.LANE_Z, { rot: Math.PI / 2, s: 2.2 }); add(g, 'gate-finish', -hw + 1.4, GEOM.LANE_Z, { rot: Math.PI / 2, s: 2.2 });
    for (const sx of [-1, 1]) add(g, 'barrel', sx * (hw - 0.6), cz + hd - 0.5, { s: 1.6 });
    add(g, 'sign', -hw + 0.9, cz - hd + 0.6, { s: 2.2, rot: 0.3 });
    // Vinç kulesi (Conveyor Kit sarı yapı, üst üste) + makara kirişi + yere kar yığını
    const cz2 = GEOM.CRANE_Z;
    for (const sx of [-1.25, 1.25]) for (let k = 0; k < 3; k++) add(g, 'structure-yellow-tall', sx, cz2, { s: 1, sy: 1, y: k * 2, rot: Math.PI / 2 });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.26, 0.34), new THREE.MeshLambertMaterial({ color: '#f2b51c' })); beam.position.set(0, 6.05, cz2); beam.castShadow = true; g.add(beam);
    craneDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 16).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#3a4652' })); craneDrum.position.set(0, 5.85, cz2); g.add(craneDrum);
    add(g, 'block-snow-low-large', 0, cz2, { s: 0.85, sy: 1.6 });
    add(g, 'platform', 0, cz2 + 1.6, { s: 1.6 });
  }

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onFail('context-lost'); });

  // ------------------------------------------------------------ yörünge kamerası (sınırlı) + yumuşak geçiş
  const box = { x: 0, y: 0, w: 1, h: 1 }; let VW = 1, VH = 1;
  const BASES = { x: { yaw: -0.3, pitch: 0.56 }, y: { yaw: -0.22, pitch: 0.3 } };   // ≈32° / ≈17° eğim, hafif çapraz
  let BASE = BASES.x;
  const user = { yaw: 0, pitch: 0, zoom: 1 };
  const cam = { yaw: BASE.yaw, pitch: BASE.pitch, dist: 14, tx: 0, ty: 0.8, tz: 0.6 }; const goal = { ...cam };
  let fitD = { x: 14, y: 14 }; let axis = 'x'; let follow = 0; let camMoved = true;
  function camPose(c) {
    const cp = Math.cos(c.pitch);
    camera.position.set(c.tx + c.dist * cp * Math.sin(c.yaw), c.ty + c.dist * Math.sin(c.pitch), c.tz + c.dist * cp * Math.cos(c.yaw));
    camera.lookAt(c.tx, c.ty, c.tz);
    camera.setViewOffset(VW, VH, VW / 2 - (box.x + box.w / 2), VH / 2 - (box.y + box.h / 2), VW, VH);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const TGT = { x: { tx: 0, ty: 0.9, tz: GEOM.LANE_Z - 0.4 }, y: { tx: 0, ty: 2.9, tz: GEOM.CRANE_Z + 0.4 } };
  const FRAME = {
    x: [[-6.4, 0, GEOM.LANE_Z - 0.8], [6.4, 0, GEOM.LANE_Z - 0.8], [-6.4, 0, GEOM.LANE_Z + 1.4], [6.4, 0, GEOM.LANE_Z + 1.4], [0, 2.3, GEOM.LANE_Z], [-6, 1.8, GEOM.LANE_Z], [6, 1.8, GEOM.LANE_Z]],
    y: [[-2.2, 0.3, GEOM.CRANE_Z + 0.6], [2.2, 0.3, GEOM.CRANE_Z + 0.6], [-2.2, 6.3, GEOM.CRANE_Z], [2.2, 6.3, GEOM.CRANE_Z]],
  };
  function fitFor(ax) {
    const pts = FRAME[ax].map((p) => new THREE.Vector3(...p));
    const ok = (d) => { camPose({ ...BASES[ax], dist: d, ...TGT[ax] }); return pts.every((p) => { const s = toScreen(p); return s.x >= box.x + 8 && s.x <= box.x + box.w - 8 && s.y >= box.y + 8 && s.y <= box.y + box.h - 8; }); };
    let lo = 3, hi = 90; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    return hi;
  }
  function fit() {
    VW = innerWidth; VH = innerHeight;
    renderer.setSize(VW, VH, false); canvas.style.width = `${VW}px`; canvas.style.height = `${VH}px`;
    camera.aspect = VW / VH;
    fitD = { x: fitFor('x'), y: fitFor('y') };
    setGoal(); if (still()) Object.assign(cam, goal);
    camMoved = true;
  }
  function setGoal() {
    const t = TGT[axis];
    Object.assign(goal, { yaw: BASE.yaw + user.yaw, pitch: Math.min(1.2, Math.max(0.3, BASE.pitch + user.pitch)), dist: fitD[axis] * user.zoom * (1 + wide), tx: t.tx + (axis === 'x' ? follow : 0), ty: t.ty + (axis === 'y' ? follow * 0.6 : 0), tz: t.tz });
  }
  function toScreen(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * VW, y: (1 - p.y) / 2 * VH }; }

  // Dokunma: tek parmak sürükle = yörünge, iki parmak = yakınlaştır, tekerlek = yakınlaştır (tutamaçlar DOM'da, burada değil).
  const ptrs = new Map();
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 1) { user.yaw = Math.max(-0.8, Math.min(0.8, user.yaw - dx * 0.005)); user.pitch = Math.max(-0.2, Math.min(0.55, user.pitch + dy * 0.004)); }
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (p.d0) user.zoom = Math.max(0.6, Math.min(1.4, user.zoom * (p.d0 / Math.max(d, 1)))); for (const q of ptrs.values()) q.d0 = d; }
    setGoal();
  });
  const up = (e) => { ptrs.delete(e.pointerId); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); user.zoom = Math.max(0.6, Math.min(1.4, user.zoom * (e.deltaY > 0 ? 1.08 : 0.93))); setGoal(); }, { passive: false });

  // ------------------------------------------------------------ model → sahne
  let key = ''; let cur = null; let run = null; let pairT = 0; let resTok = null; let needFit = true; let lastPaired = false;
  let wide = 0; // koşu sırasında gerçek ve hayalet sandık ayrışınca kamera geri çekilir
  const sim = (net, ax, t) => { const [lo, hi] = ax === 'x' ? [-GEOM.LIM_X, GEOM.LIM_X] : [-1.6, 0.9]; return Math.max(lo, Math.min(hi, 0.5 * GEOM.PHYS_K * net * t * t)); };
  function play(c, name, once = false) {
    if (!c || (c.cur === name && !once)) return; const a = c.acts[name]; if (!a) return;
    c.acts[c.cur]?.fadeOut(0.2); a.reset().fadeIn(0.2); if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
    a.play(); c.cur = name;
  }
  /** Çocukları ve Ece'yi göreve göre yerleştir (d: sandığın yer değiştirmesi; halatlar sabit boyda çocuklarla birlikte kayar). */
  function placeChars(m, d) {
    if (!loaded) return;
    const team = (i) => (m.forces[i].sign > 0 ? ['b1', 'b2'] : ['o1', 'o2']);
    const all = ['b1', 'b2', 'o1', 'o2'];
    if (m.axis === 'x') {
      const used = new Set();
      m.forces.forEach((f, i) => {
        const s = Math.sign(f.sign); const n = m.teams ? 2 : 1; const base = worldPoint(m, 'crate', 0, null, d);
        team(i).slice(0, n).forEach((k, j) => { const c = chars[k]; used.add(k); c.o.visible = true; c.o.position.set(base[0] + s * (0.5 + GEOM.KID * GEOM.SX + 0.95 + j * 0.85), 0, GEOM.LANE_Z + (j ? 0.25 : 0)); c.o.rotation.y = -s * Math.PI / 2; });
      });
      for (const k of all) if (!used.has(k)) { const c = chars[k]; c.o.visible = true; const idx = all.indexOf(k); c.o.position.set((idx < 2 ? -1 : 1) * (2.2 + (idx % 2) * 0.9), 0, -4.9); c.o.rotation.y = 0.15; }
      chars.ece.o.position.set(2.6, 0, GEOM.LANE_Z - 3.6); chars.ece.o.rotation.y = -0.25;
    } else {
      all.forEach((k, idx) => { const c = chars[k]; c.o.visible = true; c.o.position.set((idx < 2 ? -1 : 1) * (2.3 + (idx % 2) * 0.85), 0, GEOM.CRANE_Z + 0.9 + (idx % 2) * 0.5); c.o.rotation.y = (idx < 2 ? 0.5 : -0.5); });
      chars.ece.o.position.set(1.5, 0, GEOM.CRANE_Z + 1.5); chars.ece.o.rotation.y = -0.35;
      const o = chars.o1; o.o.position.set(-1.95, 0, GEOM.CRANE_Z + 0.25); o.o.rotation.y = Math.PI / 2; // aşağı halatı makaradan çeken çocuk
    }
  }
  function setPose(m) {
    if (!loaded) return;
    const pulling = m.axis === 'x';
    for (const k of ['b1', 'b2', 'o1', 'o2']) { const c = chars[k]; if (performance.now() < c.until) continue; const pull = (pulling && c.o.position.z > GEOM.LANE_Z - 0.5) || (!pulling && k === 'o1'); play(c, pull ? 'holding-both' : 'idle');
      // kuvvetle orantılı geriye yaslanma (büyük kuvvet = daha çok yaslanır)
      c.o.rotation.order = 'YXZ'; const fi = m.forces.findIndex((f) => (f.sign > 0) === (k[0] === 'b')); c.o.rotation.x = pull && fi >= 0 ? -Math.min(0.42, m.forces[fi].val * 0.028) : 0; }
    if (performance.now() >= chars.ece.until) play(chars.ece, 'idle');
  }
  function drawArrows(m, d, now) {
    let n = 0; const S = m.axis === 'x' ? GEOM.SX : GEOM.SY;
    const put = (p, dir, len, color, k = 1) => {
      // blok: eksen boyunca S*0.82 uzun; dir = +1/-1
      const ax = m.axis; tv.set(...p); ts.set(ax === 'x' ? S * 0.86 : 0.32 * k, ax === 'x' ? 0.28 * k : S * 0.82, ax === 'x' ? 0.3 * k : 0.32 * k);
      if (ax === 'x') tv.x += dir * S * 0.5; else tv.y += dir * S * 0.5;
      tq.identity(); tmpM.compose(tv, tq, ts); blocks.setMatrixAt(n, tmpM); blocks.setColorAt(n, tcol.set(color)); n++;
    };
    const mags = m.forces.map((f) => f.val); const small = Math.min(...mags); const bigI = mags[0] >= mags[1] ? 0 : 1;
    const pk = m.paired ? 1 : 0; const gone = Math.min(small, m.pairs || 0); // her dokunuş bir çift (öğrenci eşler)
    m.forces.forEach((f, i) => {
      const s = Math.sign(f.sign); const a = worldPoint(m, 'app', i, null, d);
      for (let k = 0; k < f.val; k++) {
        const p = m.axis === 'x' ? [a[0] + s * k * S, a[1], a[2]] : [a[0], a[1] + s * k * S, a[2]];
        const cancelled = m.paired && k < gone && k < small; const rem = m.paired && m.glow && i === bigI && k >= small;
        put(p, s, 1, cancelled ? COL.gone : rem ? COL.glow : s > 0 ? COL.pos : COL.neg, cancelled ? 0.55 : 1);
      }
      const tip = worldPoint(m, 'tip', i, null, d); const cn = cones[i]; cn.visible = f.val > 0;
      cn.position.set(...tip); cn.quaternion.setFromUnitVectors(UP, m.axis === 'x' ? new THREE.Vector3(s, 0, 0) : new THREE.Vector3(0, s, 0));
      cn.material.color.set(m.paired && pk >= 1 && i !== bigI ? COL.gone : s > 0 ? COL.pos : COL.neg);
    });
    // Bileşke tahmini (mor) — sandığın üstünde/yanında
    const nb = worldPoint(m, 'netbase', 0, null, d); const ns = Math.sign(m.net); const shownNet = m.showNet;
    if (shownNet) for (let k = 0; k < Math.abs(m.net); k++) { const p = m.axis === 'x' ? [nb[0] + ns * k * S, nb[1], nb[2]] : [nb[0], nb[1] + ns * k * S, nb[2]]; put(p, ns, 1, m.result && !m.result.ok ? COL.bad : COL.net); }
    const nc = cones[2]; nc.visible = shownNet && m.net !== 0;
    if (nc.visible) { nc.position.set(...worldPoint(m, 'net', 0, null, d)); nc.quaternion.setFromUnitVectors(UP, m.axis === 'x' ? new THREE.Vector3(ns, 0, 0) : new THREE.Vector3(0, ns, 0)); nc.material.color.set(m.result && !m.result.ok ? COL.bad : COL.net); }
    blocks.count = n; blocks.instanceMatrix.needsUpdate = true; if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
  }
  function drawRig(m, d) {
    if (!crate) return;
    const c = worldPoint(m, 'crate', 0, null, d); const C = GEOM.crate[m.axis];
    crate.position.set(c[0], c[1] - C.h, c[2]); crate.scale.setScalar((C.h * 2) / 0.6);
    m.forces.forEach((f, i) => {
      const s = Math.sign(f.sign); const a = worldPoint(m, 'app', i, null, d); const g = worldPoint(m, 'gauge', i, null, d);
      let end;
      if (m.axis === 'x') { const kidX = c[0] + s * (0.5 + GEOM.KID * GEOM.SX + 0.95); end = [kidX - s * 0.25, 0.72, GEOM.LANE_Z]; segment(ropes[i], [a[0], 0.55, a[2]], end); gauges[i].position.set(c[0] + s * (0.5 + GEOM.KID * GEOM.SX + 0.45), 0.62, GEOM.LANE_Z); gauges[i].rotation.set(0, 0, 0); }
      else { end = s > 0 ? [0, 5.85, GEOM.CRANE_Z] : [0, 0.95, GEOM.CRANE_Z]; segment(ropes[i], a, end); if (s < 0) { segment(ropes[2], end, [-1.7, 0.72, GEOM.CRANE_Z + 0.25]); ropes[2].material.color.set('#c96b1a'); } gauges[i].position.set(0, s > 0 ? (a[1] + end[1]) / 2 + 0.4 : (a[1] + end[1]) / 2, GEOM.CRANE_Z); gauges[i].rotation.set(0, 0, Math.PI / 2); }
      ropes[i].material.color.set(s > 0 ? '#2a62b8' : '#c96b1a'); gauges[i].visible = true; void g;
    });
  }
  function update(model) {
    if (lost) return;
    const now = performance.now();
    const k = `${model.taskId}:${model.axis}:${loaded}`;
    if (k !== key) {
      key = k; if (axis !== model.axis) { axis = model.axis; BASE = BASES[axis]; user.zoom = 1; }
      follow = 0; run = null; resTok = null; marks.count = 0; gmarks.count = 0; if (ghost) ghost.visible = false; lastPaired = model.paired; pairT = model.paired ? now - 10000 : 0;
      fit(); placeChars(model, 0);
    } else if (needFit) { fit(); needFit = false; }
    if (model.paired && !lastPaired) pairT = now; lastPaired = model.paired;
    const tok = model.result ? model.result.tok : null;
    if (tok !== resTok) {
      resTok = tok;
      if (model.result) {
        run = { t0: now, net: model.result.actual, pred: model.result.predicted, ok: model.result.ok, cheered: false };
        if (chars.ece) { play(chars.ece, 'interact-right', true); chars.ece.until = now + 700; }
      } else { run = null; follow = 0; marks.count = 0; gmarks.count = 0; if (ghost) ghost.visible = false; placeChars(model, 0); setGoal(); }
    }
    cur = model; setGoal();
  }
  const clock = new THREE.Clock(); let raf = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  const T = GEOM.PHYS_T;
  function frameLoop() {
    raf = requestAnimationFrame(frameLoop);
    if (lost || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05); const now = performance.now();
    let d = 0;
    if (cur && run) {
      const t = still() ? T : Math.min(T, (now - run.t0 - 450) / 1000); const tt = Math.max(0, t);
      d = sim(run.net, cur.axis, tt); const gd = sim(run.pred, cur.axis, tt);
      if (cur.axis === 'x') { follow = (d + (run.ok ? d : gd)) / 2 * 0.45; wide = run.ok ? 0 : Math.min(0.45, Math.abs(d - gd) / 12); } else follow = d;
      // iz noktaları: her 0,3 sn bir nokta (buzda; vinçte kancanın yanında)
      const put = (im, dist, count) => { let n = 0; for (let k = 1; k <= count; k++) { const tk = k * 0.3; if (tk > tt + 1e-6) break; const p = worldPoint(cur, 'crate', 0, null, sim(dist, cur.axis, tk)); if (cur.axis === 'x') tv.set(p[0], 0.02, p[2] - 0.8); else tv.set(p[0] - 0.62, p[1], p[2] + 0.5); tq.identity(); if (cur.axis === 'y') tq.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2); tmpM.compose(tv, tq, ts.set(1, 1, 1)); im.setMatrixAt(n++, tmpM); } im.count = n; im.instanceMatrix.needsUpdate = true; };
      put(marks, run.net, 8);
      if (!run.ok) put(gmarks, run.pred, 8); else gmarks.count = 0;
      if (ghost) { ghost.visible = !run.ok && tt > 0; const gp = worldPoint(cur, 'crate', 0, null, gd); const C = GEOM.crate[cur.axis]; ghost.position.set(gp[0], gp[1] - C.h, gp[2] + (cur.axis === 'x' ? -0.02 : 0.02)); ghost.scale.setScalar((C.h * 2) / 0.6); }
      if (t >= T && !run.cheered) {
        run.cheered = true;
        if (run.ok) { for (const k of ['ece', 'b1', 'b2', 'o1', 'o2']) { const c = chars[k]; if (!c) continue; const winner = cur.axis === 'y' || k === 'ece' || (Math.sign(run.net) > 0 ? k[0] === 'b' : k[0] === 'o'); if (winner) { play(c, 'emote-yes', true); c.until = now + (still() ? 0 : 1600); } } }
        else if (chars.ece) { play(chars.ece, 'emote-no', true); chars.ece.until = now + (still() ? 0 : 1600); }
      }
      setGoal();
    }
    if (cur && loaded) { if (cur.axis === 'x') placeChars(cur, d); drawRig(cur, d); drawArrows(cur, d, now); setPose(cur); }
    if (craneDrum && cur) craneDrum.rotation.x = -d * 4;
    // kamera hedefe yumuşak geçer
    const kk = still() ? 1 : 1 - Math.pow(0.004, dt);
    let moved = false;
    for (const f of ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz']) { const v = lerp(cam[f], goal[f], kk); if (Math.abs(v - cam[f]) > 1e-4) moved = true; cam[f] = Math.abs(goal[f] - v) < 1e-4 ? goal[f] : v; }
    camPose(cam);
    if (moved || camMoved || run) { camMoved = false; onCamera(); }
    for (const c of Object.values(chars)) { if (!still()) c.mixer.update(dt); if (c.until && now > c.until) { c.until = 0; } }
    if (!still()) { const a = snowGeo.attributes.position; for (let i = 0; i < SN; i++) { let y = a.array[i * 3 + 1] - dt * (0.6 + (i % 5) * 0.12); if (y < 0) y += 12; a.array[i * 3 + 1] = y; a.array[i * 3] += Math.sin(now / 900 + i) * dt * 0.1; } a.needsUpdate = true; }
    iceMat.uniforms.t.value = now / 1000;
    renderer.info.reset(); renderer.render(scene, camera);
    last = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  }
  frameLoop();
  return {
    ok: true, ready,
    update,
    resize(b) { if (b.x !== box.x || b.y !== box.y || b.w !== box.w || b.h !== box.h || innerWidth !== VW || innerHeight !== VH) { Object.assign(box, b); needFit = true; if (cur) { fit(); needFit = false; } } },
    celebrate() { const all = Object.values(chars); for (const c of all) { play(c, 'emote-yes'); c.until = performance.now() + 1e9; } const cols = new Float32Array(SN * 3); const pal = [[1, 0.82, 0.25], [0.18, 0.5, 0.88], [0.94, 0.5, 0.11], [0.55, 0.25, 0.85], [1, 1, 1]]; for (let i = 0; i < SN; i++) cols.set(pal[i % pal.length], i * 3); snowGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); snow.material.vertexColors = true; snow.material.size = 0.16; snow.material.needsUpdate = true; },
    resetCamera() { Object.assign(user, { yaw: 0, pitch: 0, zoom: 1 }); setGoal(); },
    /** dünya noktası → ekran (o anki yer değiştirme dahil) */
    point(kind, i = 0, v = null) { if (!cur) return { x: -999, y: -999 }; let d = 0; if (run) { const t = still() ? T : Math.max(0, Math.min(T, (performance.now() - run.t0 - 450) / 1000)); d = sim(run.net, cur.axis, t); } return toScreen(new THREE.Vector3(...worldPoint(cur, kind, i, v, d))); },
    camera() { const d = new THREE.Vector3(); camera.getWorldDirection(d); return { perspective: !!camera.isPerspectiveCamera, pitch: Math.asin(-d.y) * 180 / Math.PI, fov: camera.fov, position: camera.position.toArray() }; },
    running() { return !!run && (performance.now() - run.t0 < 450 + T * 1000) && !still(); },
    stats() {
      let calls = 0, shadowCalls = 0, triangles = 0;
      scene.traverseVisible((o) => {
        if (!(o.isMesh || o.isLine || o.isSkinnedMesh || o.isPoints) || (o.material && o.material.visible === false)) return; if (o.isInstancedMesh && o.count === 0) return;
        calls += 1; if (o.castShadow && renderer.shadowMap.enabled) shadowCalls += 1;
        const gm = o.geometry; const n = gm.index ? gm.index.count : gm.attributes.position.count; triangles += o.isPoints ? 0 : (n / 3) * (o.isInstancedMesh ? o.count : 1);
      });
      return { calls, shadowCalls, triangles: Math.round(triangles), info: last, loaded, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries };
    },
    dispose() { cancelAnimationFrame(raf); try { renderer.dispose(); } catch { /* yok */ } canvas.remove(); },
  };
}
