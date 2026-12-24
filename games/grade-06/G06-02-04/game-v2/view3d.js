// Kuvvet Arenası v2 (G06-02-04) — 3D görünüm (Three.js r187 + GLTFLoader r187, paket içi; CDN yok).
// YALNIZ GÖRÜNÜM: rules.js, __GA__ ve DOM data-ga-action düğmeleri değişmez. main.js her çizimde bir "model" verir
// (kuvvetler, eşleme, bileşke tahmini, sonuç); bu katman onu çizer, point() ile dünya → ekran eşlemesini verir.
// Yöntem kaynağı: G06-01-17 Şehir Mimarı view3d (eğik yörünge kamera, mergedRow, karakter mikseri) ← Game-Anything
// 6f511d4 modes/guided/starters/3d (r187). Buz pisti, kuvvet blok-okları, halat/dinamometre, iz noktaları burada yazıldı.
// Modeller (CC0, Kenney): assets/models/arena.glb (Platformer Kit, Conveyor Kit, Toy Car Kit), çocuklar Mini Characters 2.0.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';
import { clone as cloneSkinned } from './assets/three/addons/utils/SkeletonUtils.js';

import { GEOM, COL, worldPoint, slot, BOARD } from './geom.js';
import { createBasics } from './view-basics.js';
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
  const MAXB = 24 + 24 + 25 + 25 + 8; // iki yön (uç uca) + bileşke + hedef çerçeve
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blocks = new THREE.InstancedMesh(blockGeo, new THREE.MeshLambertMaterial({ color: '#ffffff' }), MAXB);
  blocks.count = 0; blocks.castShadow = true; blocks.frustumCulled = false; scene.add(blocks);
  const coneGeo = new THREE.ConeGeometry(0.17, 0.32, 14); coneGeo.translate(0, 0.16, 0);
  const cones = [0, 1, 2, 3, 4, 5, 6].map((k) => { const mm = new THREE.Mesh(coneGeo, new THREE.MeshLambertMaterial({ color: '#fff' })); mm.castShadow = true; scene.add(mm); return mm; });
  // Halatlar (birim silindir, her karede iki nokta arasına yerleştirilir)
  const ropeGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 8); ropeGeo.translate(0, 0.5, 0);
  const ropes = Array.from({ length: 12 }, (_, k) => { const mm = new THREE.Mesh(ropeGeo, new THREE.MeshLambertMaterial({ color: k ? '#c96b1a' : '#2a62b8' })); mm.castShadow = true; scene.add(mm); return mm; });
  const gaugeGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.42, 14); gaugeGeo.rotateZ(Math.PI / 2);
  const gauges = Array.from({ length: 6 }, () => { const gm = new THREE.Mesh(gaugeGeo, new THREE.MeshLambertMaterial({ color: '#e9edf2' })); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 14).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#d63c3c' })); gm.add(band); gm.castShadow = true; scene.add(gm); return gm; });
  // Vinç: yükün ağırlığı (aşağı) ve kanca desteği (yukarı) — ince gri oklar (dengede; bileşkeye katılmaz)
  const wMat = new THREE.MeshLambertMaterial({ color: '#7b8492' });
  const wArrows = [-1, 1].map((sg) => { const g = new THREE.Group(); const L = GEOM.WEIGHT * GEOM.SY * 2.2; const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, L, 8), wMat); sh.position.y = L / 2; const hd = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 10), wMat); hd.position.y = L + 0.08; g.add(sh, hd); g.rotation.z = sg < 0 ? Math.PI : 0; g.visible = false; scene.add(g); return g; });
  // İz noktaları (eşit zaman aralıklı; aralık büyüyorsa hızlanıyor) — gerçek ve tahmin
  const markGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12);
  const marks = new THREE.InstancedMesh(markGeo, new THREE.MeshBasicMaterial({ color: '#56606e' }), 24); marks.count = 0; marks.frustumCulled = false; scene.add(marks);
  const gmarks = new THREE.InstancedMesh(markGeo, new THREE.MeshBasicMaterial({ color: COL.net, transparent: true, opacity: 0.6 }), 24); gmarks.count = 0; gmarks.frustumCulled = false; scene.add(gmarks);
  const tmpM = new THREE.Matrix4(); const tq = new THREE.Quaternion(); const tv = new THREE.Vector3(); const ts = new THREE.Vector3(); const tcol = new THREE.Color();
  const UP = new THREE.Vector3(0, 1, 0);
  function segment(mesh, a, b) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A); const L = d.length();
    mesh.position.copy(A); mesh.quaternion.setFromUnitVectors(UP, d.normalize()); mesh.scale.set(1, Math.max(0.001, L), 1); mesh.visible = L > 0.01;
  }

  // Efekt parçacıkları (tek Points): eşleme pufu, sandık kar püskürtmesi
  const FXN = 90; const fxPos = new Float32Array(FXN * 3).fill(-99); const fxVel = new Float32Array(FXN * 3); const fxLife = new Float32Array(FXN); let fxi = 0;
  const fxGeo = new THREE.BufferGeometry(); fxGeo.setAttribute('position', new THREE.BufferAttribute(fxPos, 3));
  const fx = new THREE.Points(fxGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.2, transparent: true, opacity: 0.95, depthWrite: false })); fx.frustumCulled = false; scene.add(fx);
  function emit(p, n, spread, up, vx = 0) { for (let k = 0; k < n; k++) { const i = fxi++ % FXN; fxPos.set([p[0] + (Math.random() - 0.5) * 0.2, p[1] + Math.random() * 0.15, p[2] + (Math.random() - 0.5) * 0.2], i * 3); fxVel.set([vx + (Math.random() - 0.5) * spread, up * (0.5 + Math.random()), (Math.random() - 0.5) * spread], i * 3); fxLife[i] = 0.55 + Math.random() * 0.35; } }
  function stepFx(dt) { const a = fxGeo.attributes.position; for (let i = 0; i < FXN; i++) { if (fxLife[i] <= 0) { a.array[i * 3 + 1] = -99; continue; } fxLife[i] -= dt; fxVel[i * 3 + 1] -= dt * 3.5; for (let j = 0; j < 3; j++) a.array[i * 3 + j] += fxVel[i * 3 + j] * dt; } a.needsUpdate = true; }
  // Hız çizgileri (doğru koşuda sandığın arkasında)
  const lineGeo = new THREE.BoxGeometry(1, 0.035, 0.035);
  const speed = new THREE.InstancedMesh(lineGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), 6); speed.count = 0; speed.frustumCulled = false; scene.add(speed);
  // Kalıcı kupa bayrakları: her temiz bağımsız görevde bir altın bayrak yükselir (puan/jeton yok)
  const trophies = []; let trophyN = 0;
  // Kar yağışı (tek Points)
  const SN = 260; const snowPos = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) { snowPos[i * 3] = (Math.random() - 0.5) * 34; snowPos[i * 3 + 1] = Math.random() * 12; snowPos[i * 3 + 2] = (Math.random() - 0.5) * 22 - 2; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); scene.add(snow);

  let VB = null; // temel seviyeler L01–L08 istasyonları (view-basics.js)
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
    // aynı yöne üçüncü çeken: aynı modelin iskeletli kopyası (çoklu kuvvet görevleri)
    for (const [nk, src] of [['b3', 'b1'], ['o3', 'o1']]) { const g = cs[Object.keys(CHAR).indexOf(src)]; const o = cloneSkinned(chars[src].o); const mixer = new THREE.AnimationMixer(o); const acts = {}; for (const clip of g.animations) acts[clip.name] = mixer.clipAction(clip); acts.idle?.play(); o.visible = false; scene.add(o); chars[nk] = { o, mixer, acts, cur: 'idle', until: 0 }; }
    buildDecor();
    VB = createBasics({ scene, make, chars, play, emit, segment, still });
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
    for (let i = 0; i < 26; i++) { const x = -18 + i * 1.45 + rnd() * 0.8; const z = cz - hd - 2.6 - rnd() * 3.2; if (Math.abs(x) < 11 && z > GEOM.CRANE_Z - 5) continue; trees.push([x, z, rnd() * 6, 2.4 + rnd() * 1.4]); }
    for (let i = 0; i < 14; i++) { const x = -17 + i * 2.6 + rnd(); if (Math.abs(x) < 11) continue; small.push([x, cz - hd - 1.5 - rnd() * 0.8, rnd() * 6, 1.6 + rnd() * 0.6]); }
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { trees.push([sx * (hw + 2.4 + rnd() * 3), cz - hd + 1.5 + i * 2.2, rnd() * 6, 2.2 + rnd() * 1.3]); }
    for (let i = 0; i < 12; i++) { const x = -17 + i * 3.1 + rnd(); if (Math.abs(x) > 9.5) hills.push([x, cz - hd - 6.4 - rnd() * 2, rnd() * 6, 3 + rnd() * 1.2]); }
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
    // Vinç kulesi (portal): iki sarı-siyah çelik direk + çapraz kuşaklar + kiriş; merdiven modeli değil
    { const H = GEOM.CRANE_TOP + 0.35, yel = new THREE.MeshLambertMaterial({ color: '#f2b51c' }), blk = new THREE.MeshLambertMaterial({ color: '#2b2f36' });
      for (const sx of [-1.3, 1.3]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.34, H, 0.34), yel); post.position.set(sx, H / 2, cz2); post.castShadow = true; g.add(post);
        for (let y = 0.4; y < H; y += 1.1) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.36), blk); st.position.set(sx, y, cz2); g.add(st); }
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.8), blk); foot.position.set(sx, 0.1, cz2); g.add(foot); }
      for (let y = 1.6; y < H - 1; y += 2.2) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, Math.hypot(2.6, 2.2), 0.1), blk); br.position.set(0, y + 1.1, cz2 - 0.2); br.rotation.z = Math.atan2(2.6, 2.2) * (Math.round(y) % 2 ? 1 : -1); g.add(br); } }
    // makara tekerleği (görünür) + kanca bloğu; avlu: sandık yığınları, varil, kar yığını (ağaç yok)
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 10, 24), new THREE.MeshLambertMaterial({ color: '#d23c2a' })); wheel.position.set(0, GEOM.CRANE_TOP, cz2 + 0.3); g.add(wheel);
    add(g, 'box-large', -3.6, cz2 + 0.4, { s: 1.2 }); add(g, 'box-large', -3.6, cz2 + 0.4, { s: 1.0, y: 1.2, rot: 0.4 }); add(g, 'crate', 3.4, cz2 + 0.8, { s: 1.4 }); add(g, 'barrel', 3.9, cz2 - 0.6, { s: 1.6 }); add(g, 'block-snow-large', -5.4, cz2 - 1.2, { s: 1.4, sy: 0.6 }); add(g, 'block-snow-large', 5.6, cz2 - 1.0, { s: 1.3, sy: 0.5 });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.34, 0.4), new THREE.MeshLambertMaterial({ color: '#f2b51c' })); beam.position.set(0, GEOM.CRANE_TOP + 0.2, cz2);
    const buf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 0.5), new THREE.MeshLambertMaterial({ color: '#2b2f36' })); buf.position.set(0, GEOM.crate.y.c[1] + GEOM.crate.y.h + GEOM.LIM_Y[1] + 0.13, cz2); buf.castShadow = true; g.add(buf); /* üst tampon (durdurucu) */ beam.castShadow = true; g.add(beam);
    craneDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 16).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#3a4652' })); craneDrum.position.set(0, GEOM.CRANE_TOP, cz2); g.add(craneDrum);
    add(g, 'block-snow-low-large', 0, cz2, { s: 0.85, sy: 1.6 });
    add(g, 'platform', 0, cz2 + 1.6, { s: 1.6 });
  }

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onFail('context-lost'); });

  // ------------------------------------------------------------ yörünge kamerası (sınırlı) + yumuşak geçiş
  const box = { x: 0, y: 0, w: 1, h: 1 }; let VW = 1, VH = 1;
  const BASES = { x: { yaw: -0.3, pitch: 0.56 }, y: { yaw: -0.22, pitch: 0.3 }, b: { yaw: -0.1, pitch: 0.2 }, c: { yaw: -0.22, pitch: 0.3 }, p: { yaw: -0.25, pitch: 0.5 } };   // ≈32° / ≈17° eğim, hafif çapraz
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
  const TGT = { x: { tx: 0, ty: 0.9, tz: GEOM.LANE_Z - 0.4 }, y: { tx: 0, ty: 5.5, tz: GEOM.CRANE_Z + 0.4 }, b: { tx: 0, ty: 2.7, tz: -0.9 }, c: { tx: 0, ty: 4.7, tz: GEOM.CRANE_Z + 0.9 }, p: { tx: 0, ty: 0.6, tz: GEOM.LANE_Z } };
  const FRAME = {
    x: [[-6.4, 0, GEOM.LANE_Z - 0.8], [6.4, 0, GEOM.LANE_Z - 0.8], [-6.4, 0, GEOM.LANE_Z + 1.4], [6.4, 0, GEOM.LANE_Z + 1.4], [0, 2.3, GEOM.LANE_Z], [-6, 1.8, GEOM.LANE_Z], [6, 1.8, GEOM.LANE_Z]],
    y: [[-1.6, 2.0, GEOM.CRANE_Z + 0.6], [1.6, 2.0, GEOM.CRANE_Z + 0.6], [-1.5, GEOM.CRANE_TOP + 0.4, GEOM.CRANE_Z], [1.5, GEOM.CRANE_TOP + 0.4, GEOM.CRANE_Z]],
    b: (() => { const W = (BOARD.cols * BOARD.cell) / 2 + 0.3, H = (BOARD.rows * BOARD.cell) / 2 + 0.3; return [[-W, BOARD.c[1] - H, BOARD.c[2]], [W, BOARD.c[1] - H, BOARD.c[2]], [-W, BOARD.c[1] + H, BOARD.c[2]], [W, BOARD.c[1] + H, BOARD.c[2]], [-3, 0, GEOM.LANE_Z + 0.9], [3, 0, GEOM.LANE_Z + 0.9]]; })(),
    p: [[-2.6, 0, GEOM.LANE_Z - 0.6], [2.6, 0, GEOM.LANE_Z - 0.6], [-2.6, 0, GEOM.LANE_Z + 1.0], [2.6, 0, GEOM.LANE_Z + 1.0], [0, 1.6, GEOM.LANE_Z]],
    c: [[-2.4, 1.5, GEOM.CRANE_Z + 1.6], [2.4, 1.5, GEOM.CRANE_Z + 1.6], [-1.4, 7.6, GEOM.CRANE_Z + 0.35], [1.4, 7.6, GEOM.CRANE_Z + 0.35]],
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
    fitD = { x: fitFor('x'), y: fitFor('y'), b: fitFor('b'), c: fitFor('c'), p: fitFor('p') };
    setGoal(); if (still()) Object.assign(cam, goal);
    camMoved = true;
  }
  function setGoal() {
    if (celebrating) { goal.yaw = BASES.x.yaw + user.yaw; goal.pitch = Math.min(1.2, Math.max(0.3, BASES.x.pitch + user.pitch)); return; }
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
  let celebrating = false; let popT = [0, 0]; let lastPairs = 0; let sameT = 0; let sameI = 0; let lastSame = 0; let demoT = 0;
  let wide = 0; // koşu sırasında gerçek ve hayalet sandık ayrışınca kamera geri çekilir
  const lim = (ax) => (ax === 'x' ? [-GEOM.LIM_X, GEOM.LIM_X] : GEOM.LIM_Y);
  const KK = (ax) => (ax === 'x' ? GEOM.PHYS_K : GEOM.PHYS_KY);
  // vinçte K_y, 25 N bile T içinde tampona değmeyecek biçimde: kesme yalnız tampon/zemin (görünür durdurucu)
  const sim = (net, ax, t) => { const [lo, hi] = lim(ax); return Math.max(lo, Math.min(hi, 0.5 * KK(ax) * net * t * t)); };
  // doğru koşu daha uzun sürer: sandık bitiş kapısına/tampona dek hızlanarak gider (aynı fizik, daha uzun süre)
  const runEnd = (r, ax) => { if (!r.ok || !r.net) return T; const [lo, hi] = lim(ax); const L = r.net > 0 ? hi : -lo; return Math.max(T, Math.min(6, Math.sqrt((2 * L) / (KK(ax) * Math.abs(r.net))))); };
  const runT = (r) => (still() ? r.tEnd : Math.max(0, Math.min(r.tEnd, (performance.now() - r.t0 - 450) / 1000)));
  function play(c, name, once = false) {
    if (!c || (c.cur === name && !once)) return; const a = c.acts[name]; if (!a) return;
    c.acts[c.cur]?.fadeOut(0.2); a.reset().fadeIn(0.2); if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
    a.play(); c.cur = name;
  }
  const TEAM = { pos: ['b1', 'b2', 'b3'], neg: ['o1', 'o2', 'o3'] }; const KIDS = ['b1', 'b2', 'b3', 'o1', 'o2', 'o3'];
  /** Her kuvveti çeken çocuk: yönünün sıradaki üyesi (teams → tek kuvvete iki çocuk). off: bağlı olmayan robot (halat yok). */
  function members(m) {
    const out = []; const used = { pos: 0, neg: 0 };
    m.forces.forEach((f, i) => { if (f.free && !f.val) return; const side = f.sign > 0 ? 'pos' : 'neg'; const n = m.teams ? 2 : 1;
      for (let q = 0; q < n; q++) { const r = used[side]++; const k = TEAM[side][r]; if (k) out.push({ k, i, r, s: f.sign > 0 ? 1 : -1, off: f.off }); } });
    return out;
  }
  const zOff = (r) => [0, 0.3, -0.3][r] || 0;
  /** Çocukları ve Ece'yi göreve göre yerleştir (d: sandığın yer değiştirmesi; halatlar sabit boyda çocuklarla birlikte kayar). */
  function placeChars(m, d) {
    if (!loaded) return;
    const used = new Set(); const mem = members(m); const base = worldPoint(m, 'crate', 0, null, d);
    if (m.axis === 'x') {
      for (const u of mem) { const c = chars[u.k]; used.add(u.k); c.o.visible = true; c.o.position.set(base[0] + u.s * (0.5 + GEOM.KID * GEOM.SX + 0.95 + u.r * GEOM.MEMBER), 0, GEOM.LANE_Z + zOff(u.r)); c.o.rotation.y = -u.s * Math.PI / 2; }
      let k2 = 0; for (const k of KIDS) if (!used.has(k)) { const c = chars[k]; if (k.endsWith('3')) { c.o.visible = false; continue; } c.o.visible = true; c.o.position.set((k2 < 2 ? -1 : 1) * (2.2 + (k2 % 2) * 0.9), 0, -4.9); c.o.rotation.y = 0.15; k2++; }
      chars.ece.o.position.set(2.6, 0, GEOM.LANE_Z - 3.6); chars.ece.o.rotation.y = -0.25;
    } else {
      for (const u of mem) if (u.s < 0) { const c = chars[u.k]; used.add(u.k); c.o.visible = true; c.o.position.set(-1.95 - u.r * 0.8, 0, GEOM.CRANE_Z + 0.25 + u.r * 0.35); c.o.rotation.y = Math.PI / 2; } // aşağı halatı makaradan çeken çocuk(lar)
      let k2 = 0; for (const k of KIDS) if (!used.has(k)) { const c = chars[k]; if (k.endsWith('3')) { c.o.visible = false; continue; } c.o.visible = true; c.o.position.set((k2 < 2 ? 1 : 1.9) + (k2 % 2) * 0.85, 0, GEOM.CRANE_Z + 0.9 + (k2 % 2) * 0.5); c.o.rotation.y = -0.5; k2++; }
      chars.ece.o.position.set(1.5, 0, GEOM.CRANE_Z + 1.9); chars.ece.o.rotation.y = -0.35;
    }
  }
  function setPose(m) {
    if (!loaded) return;
    const mem = members(m);
    for (const k of KIDS) { const c = chars[k]; if (performance.now() < c.until) continue; const u = mem.find((q) => q.k === k); const pull = !!u && !u.off && (m.axis === 'x' || u.s < 0); play(c, pull ? 'holding-both' : 'idle');
      // kuvvetle orantılı geriye yaslanma (büyük kuvvet = daha çok yaslanır)
      c.o.rotation.order = 'YXZ'; c.o.rotation.x = pull ? -Math.min(0.22, m.forces[u.i].val * 0.016) : 0; }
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
    // yön tarafları: aynı yöndeki oklar uç uca; eşleme her iki tarafta sandık yüzünden dışarı doğru sayar
    const side = [0, 0]; m.forces.forEach((f) => { side[f.sign > 0 ? 0 : 1] += f.val; });
    const small = m.find ? 0 : Math.min(...side); const bigS = side[0] >= side[1] ? 0 : 1;
    const dg = demoGone(m, now); const gone = dg != null ? dg : Math.min(small, m.pairs || 0);
    const seen = [0, 0]; let ci = 0;
    m.forces.forEach((f, i) => {
      const s = f.sign > 0 ? 1 : -1; const si = s > 0 ? 0 : 1; const a = worldPoint(m, 'app', i, null, d); const rank = slot(m, i, s).j;
      for (let k = 0; k < f.val; k++) {
        const K = seen[si] + k; const p = m.axis === 'x' ? [a[0] + s * k * S, a[1], a[2]] : [a[0], a[1] + s * k * S, a[2]];
        const popAge = now - (popT[si] || 0); const popping = K === gone - 1 && popAge < 380 && !still();
        const cancelled = K < gone && K < small && !popping; const rem = m.paired && m.glow && si === bigS && K >= small && small > 0;
        const shaking = now - sameT < 450 && si === sameI; const shake = shaking ? Math.sin(now / 25) * 0.06 : 0; if (shake) { if (m.axis === 'x') p[2] += shake; else p[0] += shake; }
        put(p, s, 1, popping ? '#ffffff' : shaking ? COL.bad : cancelled ? COL.gone : rem ? COL.glow : s > 0 ? (rank % 2 ? COL.pos2 : COL.pos) : (rank % 2 ? COL.neg2 : COL.neg), popping ? 1 + popAge / 250 : cancelled ? 0.55 : 1);
      }
      seen[si] += f.val;
      const cn = cones[ci++]; if (!cn) return; cn.visible = f.val > 0; const tip = worldPoint(m, 'tip', i, null, d);
      cn.position.set(...tip); cn.quaternion.setFromUnitVectors(UP, m.axis === 'x' ? new THREE.Vector3(s, 0, 0) : new THREE.Vector3(0, s, 0));
      cn.material.color.set(m.paired && small > 0 && seen[si] <= small ? COL.gone : s > 0 ? (rank % 2 ? COL.pos2 : COL.pos) : (rank % 2 ? COL.neg2 : COL.neg));
    });
    for (; ci < 5; ci++) cones[ci].visible = false;
    // Dikey: yükün ağırlığı (aşağı) ve kanca desteği (yukarı) — ince gri oklar, sandığın ön sağında (bileşkeyi değiştirmez)
    const w = worldPoint(m, 'weight', 0, null, d); const C = GEOM.crate[m.axis];
    wArrows.forEach((g, k) => { g.visible = false; // ağırlık/destek çizilmez: yanıltıcı serbest cisim resmi olmasın
      if (g.visible) if (g.visible) g.position.set(w[0], w[1] + (k ? C.h : -C.h), w[2]); });
    // Hedef bileşke (bilinmeyen kuvvet görevleri): lila çerçeve blokları; bileşke (mor) onun önünde
    const tb = m.find ? worldPoint(m, 'targetbase', 0, null, d) : null; const ts0 = Math.sign(m.target || 0);
    if (tb) for (let k = 0; k < Math.abs(m.target); k++) put(m.axis === 'x' ? [tb[0] + ts0 * k * S, tb[1], tb[2]] : [tb[0], tb[1] + ts0 * k * S, tb[2]], ts0, 1, COL.target, 0.8);
    const tc = cones[6]; tc.visible = !!tb && m.target !== 0;
    if (tc.visible) { tc.position.set(...worldPoint(m, 'target', 0, null, d)); tc.quaternion.setFromUnitVectors(UP, m.axis === 'x' ? new THREE.Vector3(ts0, 0, 0) : new THREE.Vector3(0, ts0, 0)); tc.material.color.set(COL.target); }
    const nb = worldPoint(m, 'netbase', 0, null, d); const ns = Math.sign(m.net); const shownNet = m.showNet;
    if (shownNet) for (let k = 0; k < Math.abs(m.net); k++) { const p = m.axis === 'x' ? [nb[0] + ns * k * S, nb[1], nb[2]] : [nb[0], nb[1] + ns * k * S, nb[2]]; put(p, ns, 1, m.result && !m.result.ok ? COL.bad : COL.net); }
    const nc = cones[5]; nc.visible = shownNet && m.net !== 0;
    if (nc.visible) { nc.position.set(...worldPoint(m, 'net', 0, null, d)); nc.quaternion.setFromUnitVectors(UP, m.axis === 'x' ? new THREE.Vector3(ns, 0, 0) : new THREE.Vector3(0, ns, 0)); nc.material.color.set(m.result && !m.result.ok ? COL.bad : COL.net); }
    blocks.count = n; blocks.instanceMatrix.needsUpdate = true; if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
  }
  function drawRig(m, d) {
    if (!crate) return;
    const c = worldPoint(m, 'crate', 0, null, d); const C = GEOM.crate[m.axis];
    crate.position.set(c[0], c[1] - C.h, c[2]); crate.scale.setScalar((C.h * 2) / 0.6);
    let ri = 0, gi = 0; const mem = members(m); const seenI = new Set();
    for (const u of mem) {
      if (u.off) continue; const s = u.s;
      if (m.axis === 'x') {
        const z = GEOM.LANE_Z + zOff(u.r); const kidX = c[0] + s * (0.5 + GEOM.KID * GEOM.SX + 0.95 + u.r * GEOM.MEMBER);
        segment(ropes[ri], [c[0] + s * C.h, 0.55, z], [kidX - s * 0.25, 0.72, z]); ropes[ri].material.color.set(s > 0 ? '#2a62b8' : '#c96b1a'); ropes[ri++].visible = true;
        if (!seenI.has(u.i) && gauges[gi]) { seenI.add(u.i); const g = gauges[gi++]; g.position.set(c[0] + s * (0.5 + GEOM.KID * GEOM.SX + 0.45 + u.r * GEOM.MEMBER), 0.62, z); g.rotation.set(0, 0, 0); g.visible = true; }
      } else {
        const ox = (u.r - 0.5) * 0.2 * (s > 0 ? 1 : 1); const a = [c[0] + ox, c[1] + s * C.h, c[2]];
        if (s > 0) { segment(ropes[ri], a, [ox, GEOM.CRANE_TOP, GEOM.CRANE_Z]); ropes[ri].material.color.set('#2a62b8'); ropes[ri++].visible = true; }
        else { const pul = [ox, 0.95, GEOM.CRANE_Z]; segment(ropes[ri], a, pul); ropes[ri].material.color.set('#c96b1a'); ropes[ri++].visible = true; segment(ropes[ri], pul, [-1.7 - u.r * 0.8, 0.72, GEOM.CRANE_Z + 0.25 + u.r * 0.35]); ropes[ri].material.color.set('#c96b1a'); ropes[ri++].visible = true; }
        if (!seenI.has(u.i) && gauges[gi]) { seenI.add(u.i); const g = gauges[gi++]; const end = s > 0 ? GEOM.CRANE_TOP : 0.95; g.position.set(ox, (a[1] + end) / 2 + (s > 0 ? 0.4 : 0), GEOM.CRANE_Z); g.rotation.set(0, 0, Math.PI / 2); g.visible = true; }
      }
    }
    for (; ri < ropes.length; ri++) ropes[ri].visible = false;
    for (; gi < gauges.length; gi++) gauges[gi].visible = false;
  }
  /** Takım halkaları: her oyuncunun altında takım rengi (mavi = sağa, turuncu = sola çeken) */
  const teamDisc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.46, 0.46, 0.02, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }), 6); teamDisc.count = 0; teamDisc.frustumCulled = false; scene.add(teamDisc);
  const discC = new THREE.Color();
  function drawTeams() {
    let n = 0; if (cur && !celebrating) for (const k of ['b1', 'b2', 'b3', 'o1', 'o2', 'o3']) { const c = chars[k]; if (!c || !c.o.visible) continue; const p = c.o.position; tq.identity(); tmpM.compose(tv.set(p.x, p.y + 0.02, p.z), tq, ts.set(1, 1, 1)); teamDisc.setMatrixAt(n, tmpM); teamDisc.setColorAt(n++, discC.set(k[0] === 'b' ? COL.pos : COL.neg)); }
    teamDisc.count = n; teamDisc.instanceMatrix.needsUpdate = true; if (teamDisc.instanceColor) teamDisc.instanceColor.needsUpdate = true;
  }
  /** Model görevde Ece yürür, halatı tutar, bloklar çift çift patlar, geri döner (öğretim gösterimi). */
  function demoPose(m, now) {
    const e = chars.ece; if (!e || !demoT || m.axis !== 'x') return;
    const t = (now - demoT) / 1000; const home = [2.6, 0, GEOM.LANE_Z - 3.6]; const at = [0.9, 0, GEOM.LANE_Z - 0.9];
    const small = sideSmall(m); const popEnd = 1.6 + small * 0.55;
    if (still() || t > popEnd + 1.6) { e.o.position.set(...home); e.o.rotation.y = -0.25; return; }
    const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    if (t < 1.4) { e.o.position.set(...lerp3(home, at, t / 1.4)); e.o.rotation.y = Math.atan2(at[0] - home[0], at[2] - home[2]); play(e, 'walk'); }
    else if (t < popEnd) { e.o.position.set(...at); e.o.rotation.y = 0; play(e, 'holding-both');
      const k = Math.floor((t - 1.6) / 0.55); if (k >= 0 && k !== e.demoK) { e.demoK = k; popT = [now, now]; if (k < small) for (const si of [0, 1]) emit(worldPoint(m, 'side', si, k + 0.5, 0), 7, 1.6, 1.4); } }
    else { const k2 = Math.min(1, (t - popEnd) / 1.4); e.o.position.set(...lerp3(at, home, k2)); e.o.rotation.y = Math.atan2(home[0] - at[0], home[2] - at[2]); play(e, k2 >= 1 ? 'idle' : 'walk'); }
  }
  /** Gösterimde patlamış blok sayısı (zamanla artar). */
  const sideSmall = (m) => { if (m.find) return 0; const sd = [0, 0]; m.forces.forEach((f) => { sd[f.sign > 0 ? 0 : 1] += f.val; }); return Math.min(...sd); };
  const demoGone = (m, now) => { if (!demoT || still()) return null; const small = sideSmall(m); const t = (now - demoT) / 1000; return Math.max(0, Math.min(small, Math.floor((t - 1.6) / 0.55) + 1)); };
  // Kupa rafı (dünyada kalıcı): ahşap raf + her temiz bağımsız görev için altın kupa (puan/jeton yok)
  const RACK = [-7.4, 0, GEOM.LANE_Z - 5.2]; let rack = null;
  const cupGeo = new THREE.LatheGeometry([[0, 0], [0.16, 0], [0.16, 0.05], [0.05, 0.08], [0.05, 0.22], [0.2, 0.3], [0.24, 0.55], [0.2, 0.56], [0.03, 0.34]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
  const cupMat = new THREE.MeshLambertMaterial({ color: '#ffcf3a', emissive: '#7a5200' });
  function buildRack() {
    if (rack || !loaded) return; rack = new THREE.Group(); rack.position.set(...RACK);
    const wood = new THREE.MeshLambertMaterial({ color: '#9b5d2e' });
    for (const y of [0.55, 1.25, 1.95]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.5), wood); sh.position.y = y; sh.castShadow = true; rack.add(sh); }
    for (const x of [-1.3, 1.3]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.5), wood); lg.position.set(x, 1.05, 0); rack.add(lg); }
    const sign = make('sign'); if (sign) { sign.position.set(1.7, 0, 0.2); sign.scale.setScalar(1.6); rack.add(sign); }
    scene.add(rack);
  }
  function setTrophies(n, now) {
    if (!loaded) return; buildRack();
    while (trophies.length < Math.min(9, n)) { const k = trophies.length; const o = new THREE.Mesh(cupGeo, cupMat); o.castShadow = true; o.scale.setScalar(1.5); const row = Math.floor(k / 3); o.userData.base = 0.6 + row * 0.7; o.position.set(RACK[0] - 0.85 + (k % 3) * 0.85, o.userData.base - 2, RACK[2]); scene.add(o); trophies.push({ o, t0: now }); emit([o.position.x, o.userData.base + 0.4, RACK[2]], 18, 2, 2.2); }
    trophyN = n;
  }
  function riseTrophies(now) { for (const tr of trophies) { const k = still() ? 1 : Math.min(1, (now - tr.t0) / 1200); const b = tr.o.userData.base; tr.o.position.y = b - (1 - Math.pow(k, 0.5)) * 1.2; tr.o.visible = k > 0.05; tr.o.rotation.y = now / 900; } }
  /** Bitiş sahnesinden oyuna dönüş (Baştan oyna, seviyeye dön, kayıttan devam): kutlama kamerası, konfeti ve fazla kupalar kalkar. */
  function endCelebration(n) {
    celebrating = false; key = ''; axis = ''; resTok = null; run = null;
    for (const c of Object.values(chars)) { c.until = 0; c.o.visible = true; play(c, 'idle'); }
    snow.material.vertexColors = false; snow.material.size = 0.09; snow.material.needsUpdate = true;
    trimTrophies(n);
  }
  function trimTrophies(n) { while (trophies.length > Math.min(9, n)) scene.remove(trophies.pop().o); }
  function update(model) {
    if (lost) return;
    const now = performance.now();
    if (celebrating) endCelebration(model.trophies || 0); else if ((model.trophies || 0) < trophyN) trimTrophies(model.trophies || 0);
    const camK = model.cam || model.axis; const k = `${model.taskId}:${camK}:${loaded}`;
    if (k !== key) {
      key = k; let cut = false; if (axis !== camK) { axis = camK; BASE = BASES[axis]; user.zoom = 1; cut = true; }
      follow = 0; wide = 0; run = null; resTok = null; lastPairs = model.pairs || 0; lastSame = model.sameTries || 0; demoT = 0; marks.count = 0; gmarks.count = 0; if (ghost) ghost.visible = false; lastPaired = model.paired; pairT = model.paired ? now - 10000 : 0;
      fit(); if (cut) { Object.assign(cam, goal); camMoved = true; } placeChars(model, 0); // istasyon değişince kesme: düğmeler geçişte kenara yığılmaz
    } else if (needFit) { fit(); needFit = false; }
    if (model.paired && !lastPaired) pairT = now; lastPaired = model.paired;
    // eşleme pufu: her yeni çift iki bloğu birden patlatır
    if ((model.pairs || 0) > lastPairs && !model.demoT) { const g = model.pairs; const n = g - lastPairs; popT = [now, now]; if (!still()) for (const si of [0, 1]) for (let k = g - n; k < g; k++) emit(worldPoint(model, 'side', si, k + 0.5, 0), 6, 1.6, 1.4); }
    lastPairs = model.pairs || 0;
    if ((model.sameTries || 0) > lastSame) { sameT = now; sameI = model.sameI || 0; if (chars.ece) { play(chars.ece, 'emote-no', true); chars.ece.until = now + 1200; } }
    lastSame = model.sameTries || 0;
    if (model.demoT && model.demoT !== demoT) { demoT = model.demoT; if (chars.ece) { chars.ece.demoK = -1; chars.ece.until = now + (3.4 + sideSmall(model) * 0.55) * 1000; } }
    if ((model.trophies || 0) !== trophyN) setTrophies(model.trophies || 0, now);
    const tok = model.result ? model.result.tok : null;
    if (tok !== resTok) {
      resTok = tok;
      if (model.result) {
        run = { t0: now, net: model.result.actual || 0, pred: model.result.predicted || 0, ok: model.result.ok, cheered: false, basic: !!model.basic }; run.tEnd = model.basic ? (model.basic.runs ? model.basic.dur || 3.2 : 0.01) : runEnd(run, model.axis); wide = 0;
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
    const own = !!(cur && cur.basic && cur.basic.own);
    if (cur && run && !own) {
      const tt = runT(run); const t = tt; const tg = Math.min(T, tt);
      d = sim(run.net, cur.axis, tt); const gd = sim(run.pred, cur.axis, tg);
      if (cur.axis === 'x') { follow = run.ok ? d * 0.8 : (d + gd) / 2 * 0.45; wide = run.ok ? 0 : Math.min(0.45, Math.abs(d - gd) / 12); } else follow = d;
      // iz noktaları: her 0,3 sn bir nokta (buzda; vinçte kancanın yanında)
      const put = (im, dist, count, upTo, dz) => { let n = 0; for (let k = 1; k <= count; k++) { const tk = k * 0.3; if (tk > upTo + 1e-6) break; const p = worldPoint(cur, 'crate', 0, null, sim(dist, cur.axis, tk)); if (cur.axis === 'x') tv.set(p[0], 0.02, p[2] - 0.8 + dz); else tv.set(p[0] - 0.62, p[1], p[2] + 0.5); tq.identity(); if (cur.axis === 'y') tq.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2); tmpM.compose(tv, tq, ts.set(1, 1, 1)); im.setMatrixAt(n++, tmpM); } im.count = n; im.instanceMatrix.needsUpdate = true; };
      put(marks, run.net, cur.axis === 'x' ? 20 : 10, tt, 0);
      if (!run.ok) put(gmarks, run.pred, 9, tg, cur.axis === 'x' ? GEOM.GHOST_DZ : 0); else gmarks.count = 0;
      if (ghost) { ghost.visible = !run.ok && tt > 0; const gp = worldPoint(cur, 'crate', 0, null, gd); const C = GEOM.crate[cur.axis]; ghost.position.set(gp[0], gp[1] - C.h, gp[2] + (cur.axis === 'x' ? GEOM.GHOST_DZ : 0.02)); /* hayalet ayrı kulvarda: çeken çocuğa çarpmaz */ ghost.scale.setScalar((C.h * 2) / 0.6); }
      // doğru koşu: hız çizgileri + kar püskürtmesi (hızla orantılı)
      const v = KK(cur.axis) * run.net * tt; const sp = Math.abs(v);
      if (run.ok && sp > 0.6 && !still() && t < run.tEnd) {
        const c0 = worldPoint(cur, 'crate', 0, null, d); const sg = Math.sign(run.net); let n = 0;
        for (let k = 0; k < 5; k++) { const L = Math.min(2.2, sp * 0.35) * (0.6 + 0.1 * k); if (cur.axis === 'x') tv.set(c0[0] - sg * (0.6 + L / 2 + k * 0.05), 0.15 + k * 0.17, c0[2] + (k % 2 ? 0.3 : -0.3)); else tv.set(c0[0] + (k - 2) * 0.22, c0[1] - sg * (0.6 + L / 2), c0[2] + 0.3); tq.identity(); if (cur.axis === 'y') tq.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2); tmpM.compose(tv, tq, ts.set(L, 1, 1)); speed.setMatrixAt(n++, tmpM); }
        speed.count = n; speed.instanceMatrix.needsUpdate = true;
        if (cur.axis === 'x' && Math.random() < 0.9) emit([c0[0] - sg * 0.5, 0.05, c0[2]], 2, 0.8, 1.2, -sg * Math.min(3, sp));
      } else speed.count = 0;
      if (t >= run.tEnd && !run.cheered) {
        speed.count = 0; if (run.ok && !still()) { const c0 = worldPoint(cur, 'crate', 0, null, d); emit([c0[0], c0[1], c0[2]], 24, 3, 2.2); }
        run.cheered = true;
        if (run.ok) { for (const k of ['ece', ...KIDS]) { const c = chars[k]; if (!c || !c.o.visible) continue; const winner = cur.axis === 'y' || k === 'ece' || (Math.sign(run.net) > 0 ? k[0] === 'b' : k[0] === 'o'); if (winner) { play(c, 'emote-yes', true); c.until = now + (still() ? 0 : 1600); } } }
        else if (chars.ece) { play(chars.ece, 'emote-no', true); chars.ece.until = now + (still() ? 0 : 1600); }
      }
      setGoal();
    }
    if (cur && loaded && !celebrating && own) {
      // temel istasyon: çekirdek düzen gizli, istasyon kendisi çizer (koşu süresi aynı saatle)
      if (crate) crate.visible = false; if (ghost) ghost.visible = false; blocks.count = 0; speed.count = 0; marks.count = 0; gmarks.count = 0;
      for (const o of [...ropes, ...cones, ...gauges, ...wArrows]) o.visible = false;
      { const fx = VB.frame(cur, now, run, run ? runT(run) : 0); const fw = axis === 'x' ? Math.max(-3, Math.min(3, fx * 0.7)) : 0; if (Math.abs(fw - follow) > 0.01) { follow = fw; setGoal(); } } if (run && !run.cheered && runT(run) >= run.tEnd) { run.cheered = true; if (chars.ece) { play(chars.ece, run.ok ? 'emote-yes' : 'emote-no', true); chars.ece.until = now + (still() ? 0 : 1600); }
        if (run.ok && !still()) { emit([fx, 1.1, GEOM.LANE_Z], 26, 3.2, 2.8); for (const k of KIDS) { const c = chars[k]; if (c && c.o.visible) { play(c, 'emote-yes', true); c.until = now + 1600; } } } }
    } else if (cur && loaded && !celebrating) { if (VB) VB.hide(); if (crate) crate.visible = true; if (cur.axis === 'x') placeChars(cur, d); drawRig(cur, d); drawArrows(cur, d, now); setPose(cur); demoPose(cur, now); }
    drawTeams(); stepFx(dt); riseTrophies(now);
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
    celebrate() { if (celebrating || !loaded) return; celebrating = true; key = ''; if (VB) VB.hide(); axis = 'x'; BASE = BASES.x; follow = 0; wide = 0; run = null; if (ghost) ghost.visible = false; buildRack(); blocks.count = 0; speed.count = 0; marks.count = 0; gmarks.count = 0; for (const o of [...ropes, ...cones, ...gauges, ...wArrows]) o.visible = false; for (const k of ['b3', 'o3']) if (chars[k]) chars[k].o.visible = false;
      // kazanan takım + Ece kupa rafının önünde; kamera rafı ve takımı birlikte çerçeveler
      ['ece', 'b1', 'b2', 'o1', 'o2'].forEach((k, i) => { const c = chars[k]; if (!c) return; c.o.visible = true; c.o.rotation.set(0, 0, 0); c.o.position.set(RACK[0] + 2.0 + i * 0.85, 0, RACK[2] + 0.9 + (i % 2) * 0.35); c.o.rotation.y = -0.35; });
      Object.assign(goal, { tx: RACK[0] + 2.2, ty: 1.0, tz: RACK[2] + 0.6, dist: fitD.x * 0.62 }); camMoved = true; const all = Object.values(chars); for (const c of all) { play(c, 'emote-yes'); c.until = performance.now() + 1e9; } const cols = new Float32Array(SN * 3); const pal = [[1, 0.82, 0.25], [0.18, 0.5, 0.88], [0.94, 0.5, 0.11], [0.55, 0.25, 0.85], [1, 1, 1]]; for (let i = 0; i < SN; i++) cols.set(pal[i % pal.length], i * 3); snowGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); snow.material.vertexColors = true; snow.material.size = 0.16; snow.material.needsUpdate = true; },
    trophies(n) { if (n !== trophyN) setTrophies(n, performance.now()); },
    resetCamera() { Object.assign(user, { yaw: 0, pitch: 0, zoom: 1 }); setGoal(); },
    /** dünya noktası → ekran (o anki yer değiştirme dahil) */
    point(kind, i = 0, v = null) { if (!cur) return { x: -999, y: -999 }; let d = 0; if (run) d = sim(run.net, cur.axis, runT(run)); return toScreen(new THREE.Vector3(...worldPoint(cur, kind, i, v, d))); },
    camera() { const d = new THREE.Vector3(); camera.getWorldDirection(d); return { perspective: !!camera.isPerspectiveCamera, pitch: Math.asin(-d.y) * 180 / Math.PI, fov: camera.fov, position: camera.position.toArray() }; },
    running() { return !!run && (performance.now() - run.t0 < 450 + run.tEnd * 1000) && !still(); },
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
