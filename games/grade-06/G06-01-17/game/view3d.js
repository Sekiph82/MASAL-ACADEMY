// Şehir Mimarı (G06-01-17) — 3D görünüm (Three.js r187 + GLTFLoader r187, paket içi; CDN yok).
// YALNIZ GÖRÜNÜM: rules.js, __GA__ ve DOM data-ga-action düğmeleri değişmez. main.js her çizimde dünya birimiyle bir model verir
// (bölgeler, ızgara, kesim şeritleri, çit, kazıklar, nesneler, karakterler, bina sayısı); bu katman onu çizer, project() ile
// dünya → ekran eşlemesini verir ve sahnedeki dokunuşu (şerit, nesne, sıra) aynı DOM eylem yoluna iletir (onTap).
// Kaynak: Game-Anything 6f511d4 modes/guided/starters/3d (renderer-min r187, vendor/three/addons GLTFLoader, BufferGeometryUtils).
// Modeller (CC0, art/source/PROVENANCE.md): city.glb (Kenney City Kit Suburban + Roads), kit.glb (Kenney Car Kit + Platformer Kit),
// character-female-c / character-worker / character-male-c (Kenney Mini Characters 2.0). Ölçü öğeleri (parsel, ızgara, şerit, kazık) kodla çizilir.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';
import { codeDecor, GLB_REL } from './decor3d.js';

const COLORS = { soil: '#d9b27c', grass: '#4fae45', a: '#f2cf6a', b: '#8fcbea', hot: '#ffd84d', warn: '#e4685a', spill: '#7fcf4a', frame: '#f4ead2', ghost: '#bfe8a0', road: '#5d6270', carpet: '#c4615a', parquet: '#c99a5e', tiles: '#e8e1d2', mat: '#4f79c4', sand: '#e9d39a', court: '#d9854a', pitch: '#4a9a3c', asphalt: '#6b7180', key: '#b4533a', glass: '#bfe6f2', panel: '#e7d3a8' };
const HOUSES = ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-h', 'building-type-k', 'building-type-o'];
const SHADOW = /tower|atlas|building|tree|planter|light|cone|fence|character|truck|van|delivery|race|door|flag|crate|sign|block|platform|tractor|barrel/;
const ease = (k) => 1 - (1 - k) * (1 - k);

export function create({ container, reduced, fast, onFail, requestDraw, onCamera, onTap, quality }) {
  let renderer;
  try {
    const c = document.createElement('canvas');
    c.id = 'stage3d'; c.setAttribute('aria-hidden', 'true');
    renderer = new THREE.WebGLRenderer({ canvas: c, antialias: quality !== 'low', powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('webgl');
    container.prepend(c);
  } catch { return { ok: false, reason: 'webgl' }; }
  const canvas = renderer.domElement;
  const still = () => reduced.matches || fast;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'low' ? 1 : 2));
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.info.autoReset = false; let last = { calls: 0, triangles: 0 };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bde3f4');
  scene.fog = new THREE.Fog('#bde3f4', 34, 80);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.3, 200);
  scene.add(new THREE.HemisphereLight('#ffffff', '#6f8f5a', 1.5));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.3);
  sun.position.set(-9, 16, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
  scene.add(sun);
  const groundMat = new THREE.MeshLambertMaterial({ color: '#97c873' });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  const blue = document.createElement('canvas'); blue.width = blue.height = 128; { const q = blue.getContext('2d'); q.fillStyle = '#3d79b8'; q.fillRect(0, 0, 128, 128); q.strokeStyle = '#ffffff55'; q.lineWidth = 1; for (let i = 0; i < 128; i += 32) { q.beginPath(); q.moveTo(i + 0.5, 0); q.lineTo(i + 0.5, 128); q.moveTo(0, i + 0.5); q.lineTo(128, i + 0.5); q.stroke(); } q.strokeStyle = '#ffffff99'; q.lineWidth = 2; q.strokeRect(0, 0, 128, 128); }
  const blueTex = new THREE.CanvasTexture(blue); blueTex.colorSpace = THREE.SRGBColorSpace; blueTex.wrapS = blueTex.wrapT = THREE.RepeatWrapping; blueTex.anisotropy = 4;
  const table = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1), new THREE.MeshLambertMaterial({ map: blueTex })); // mavi plan kâğıdı // Proje Masası (transfer görevleri: maket masası)
  table.position.y = -0.09; table.receiveShadow = true; table.visible = false; scene.add(table);

  const G = {}; for (const k of ['regions', 'lines', 'tapes', 'fences', 'stakes', 'props', 'street', 'fx']) { G[k] = new THREE.Group(); scene.add(G[k]); }
  const mats = {}; const mat = (state) => (mats[state] ||= new THREE.MeshLambertMaterial({ color: COLORS[state] || COLORS.soil, transparent: state === 'ghost' || state === 'glass', opacity: state === 'ghost' ? 0.55 : state === 'glass' ? 0.5 : 1 }));
  const waterMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vP; uniform float t;
      void main(){ vec2 p = vP * 1.6; float w = sin(p.x * 2.1 + t * 1.3) * 0.5 + sin(p.y * 2.7 - t * 1.1) * 0.5 + sin((p.x + p.y) * 1.7 + t * 0.7) * 0.4;
        vec3 deep = vec3(0.09, 0.45, 0.78); vec3 light = vec3(0.45, 0.80, 0.97);
        vec3 c = mix(deep, light, 0.45 + 0.25 * w); c += smoothstep(0.8, 1.15, w) * 0.25; gl_FragColor = vec4(c, 0.95); }`,
    transparent: true,
  });
  // Deniz: geniş, yumuşak dalga (havuz deseni uzaktan nokta nokta görünür)
  const seaMat = new THREE.ShaderMaterial({ uniforms: waterMat.uniforms, vertexShader: waterMat.vertexShader,
    fragmentShader: `varying vec2 vP; uniform float t;
      void main(){ float w = sin(vP.x * 0.55 + vP.y * 0.18 + t * 0.7) + 0.6 * sin(vP.y * 0.42 - vP.x * 0.21 - t * 0.5) + 0.35 * sin((vP.x + vP.y) * 1.1 + t);
        vec3 c = mix(vec3(0.16, 0.52, 0.80), vec3(0.36, 0.72, 0.92), 0.5 + 0.24 * w); gl_FragColor = vec4(c, 1.0); }` });
  const tapeMats = { on: new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35 }), idle: new THREE.MeshLambertMaterial({ color: '#ffcf1f', emissive: '#ffcf1f', emissiveIntensity: 0.25 }), bad: new THREE.MeshLambertMaterial({ color: '#d93b2b', emissive: '#d93b2b', emissiveIntensity: 0.2 }) };
  const stakeMats = { height: new THREE.MeshLambertMaterial({ color: '#1d4e6f' }), cand: new THREE.MeshLambertMaterial({ color: '#ffcf1f' }), bad: new THREE.MeshLambertMaterial({ color: '#d93b2b' }) };
  const ringGeo = new THREE.RingGeometry(0.75, 1.0, 28); ringGeo.rotateX(-Math.PI / 2);
  const ringMats = { bad: new THREE.MeshBasicMaterial({ color: '#d93b2b' }), on: new THREE.MeshBasicMaterial({ color: '#ffd84d' }) };
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  // ------------------------------------------------------------ modeller
  const proto = {}; const chars = {}; let loaded = false;
  const loader = new GLTFLoader();
  const ready = Promise.all(['city', 'kit', 'character-female-c', 'character-worker', 'character-male-c'].map((n) => loader.loadAsync(`assets/models/${n}.glb`))).then(([city, kit, girl, worker, male]) => {
    for (const s of [...city.scenes, ...kit.scenes]) { proto[s.name] = s; s.traverse((o) => { if (o.geometry) o.geometry.userData.shared = true; }); } // klonlar geometriyi paylaşır: serbest bırakılmaz
    // Platformer Kit modelleri köşeden hizalı gelir: süs olanlar ortalanır, böylece dokunulan noktaya oturur
    for (const n of ['barrel', 'crate', 'crateStrong', 'flag', 'sign']) { const s = proto[n]; if (!s) continue; const bb = new THREE.Box3().setFromObject(s); const c = bb.getCenter(new THREE.Vector3()); for (const o of s.children) { o.position.x -= c.x; o.position.z -= c.z; o.position.y -= bb.min.y; } }
    landmarks();
    Object.assign(proto, codeDecor(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })));
    for (const [n, r] of Object.entries(GLB_REL)) if (proto[n]) proto[n].userData.rel = r;
    for (const [key, g] of [['ayla', girl], ['sari', worker], ['mavi', male]]) {
      const o = g.scene; o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      const bb = new THREE.Box3().setFromObject(o); o.scale.setScalar(1.8 / ((bb.max.y - bb.min.y) || 1));
      const mixer = new THREE.AnimationMixer(o); const acts = {};
      for (const clip of g.animations) acts[clip.name] = mixer.clipAction(clip);
      acts.idle?.play(); scene.add(o);
      chars[key] = { o, mixer, acts, cur: 'idle', from: new THREE.Vector3(), to: new THREE.Vector3(), t0: 0, dur: 0, placed: false };
    }
    loaded = true; sig = ''; requestDraw();
  }).catch((e) => { onFail(`gltf: ${e?.message || e}`); });
  // Kodla kurulan iki yer: Genelleme Kulesi (katlı kule) ve Yöntem Atlası (açık kitap)
  function landmarks() {
    const box = (g, w, h, d, c, x, y, z, rz = 0) => { const q = new THREE.BoxGeometry(w, h, d); q.userData.shared = true; const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; };
    const tower = new THREE.Group(); [[1.5, '#e7cfa4'], [1.25, '#f2dfbb'], [1.0, '#e7cfa4']].forEach(([w, c], k) => { box(tower, w, 0.9, w, c, 0, 0.45 + k, 0); box(tower, w + 0.22, 0.12, w + 0.22, '#8a5a34', 0, 0.96 + k, 0); box(tower, 0.24, 0.42, 0.04, '#3f7ea6', 0, 0.45 + k, w / 2 + 0.02); });
    const cg = new THREE.ConeGeometry(0.9, 0.9, 4); cg.userData.shared = true; const roof = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ color: '#b4472e' })); roof.position.y = 3.47; roof.rotation.y = Math.PI / 4; tower.add(roof);
    const atlas = new THREE.Group(); box(atlas, 3.5, 0.14, 2.5, '#7a2e12', 0, 0.1, 0); for (const s of [-1, 1]) { box(atlas, 1.6, 0.14, 2.3, '#fdf6e3', s * 0.82, 0.24, 0, s * 0.05); [['#f2cf6a', -0.6], ['#8fcbea', 0.45]].forEach(([c, z]) => box(atlas, 0.9, 0.04, 0.6, c, s * 0.82, 0.34, z, s * 0.05)); }
    proto.tower = tower; proto.atlas = atlas;
  }
  const make = (name) => { const p = proto[name]; if (!p) return null; const o = p.clone(true); o.traverse((m) => { if (m.isMesh) { m.castShadow = SHADOW.test(name) || p.userData.rel != null; m.receiveShadow = true; } }); return o; };
  const sizeCache = {};
  function fitModel(o, name, target) { // modeli hedef boya (dünya birimi) ölçekle
    if (!sizeCache[name]) { const bb = new THREE.Box3().setFromObject(proto[name]); sizeCache[name] = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) || 1; }
    o.scale.setScalar((target * (proto[name].userData.rel || 1)) / sizeCache[name]);
  }
  function mergedRow(name, placements) { // aynı modelin kopyalarını tek ağa birleştir (çizim çağrısı bütçesi)
    const p = proto[name]; if (!p || !placements.length) return null;
    p.updateMatrixWorld(true);
    const parts = []; let m0 = null;
    p.traverse((m) => { if (m.isMesh) { parts.push(m); m0 = m0 || m.material; } });
    const geos = [];
    for (const [x, z, rot, sx = 1, sy = 1, sz = 1] of placements) {
      const M = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot || 0), new THREE.Vector3(sx, sy, sz));
      for (const m of parts) {
        const g = new THREE.BufferGeometry();
        for (const [n, a] of Object.entries(m.geometry.attributes)) {
          const f = new Float32Array(a.count * a.itemSize);
          for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k);
          g.setAttribute(n, new THREE.BufferAttribute(f, a.itemSize));
        }
        if (m.geometry.index) g.setIndex(Array.from(m.geometry.index.array));
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, m.matrixWorld));
        geos.push(g);
      }
    }
    const merged = mergeGeometries(geos, false); if (!merged) return null;
    const mesh = new THREE.Mesh(merged, m0); mesh.receiveShadow = true; mesh.castShadow = true; return mesh;
  }

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onFail('context-lost'); });

  // ------------------------------------------------------------ yörünge kamerası (sınırlı) + yumuşak geçiş
  const box = { x: 0, y: 0, w: 1, h: 1 }; let VW = 1, VH = 1;
  const BASE = { yaw: -0.3, pitch: 0.6 }; const COUNT = { yaw: -0.2, pitch: 0.78 };
  const FACE = BASE.yaw; // karakter kameraya bakar
  const user = { yaw: 0, pitch: 0, zoom: 1, px: 0, pz: 0 };
  const cam = { yaw: BASE.yaw, pitch: BASE.pitch, dist: 14, tx: 0, tz: 0, sx: 0, sy: 0 }; const goal = { ...cam };
  let bounds = [-6, -5, 6, 5]; let padBottom = 0; let fitPts = null; let fitDist = { base: { d: 14, sx: 0, sy: 0 }, count: { d: 12, sx: 0, sy: 0 } }; let counting = false; let camMoved = true; let first = true;
  function camPose(c) {
    const cp = Math.cos(c.pitch);
    camera.position.set(c.tx + c.dist * cp * Math.sin(c.yaw), c.dist * Math.sin(c.pitch), c.tz + c.dist * cp * Math.cos(c.yaw));
    camera.lookAt(c.tx, 0, c.tz);
    camera.setViewOffset(VW, VH, VW / 2 - (box.x + box.w / 2) - (c.sx || 0), VH / 2 - (box.y + (box.h - padBottom) / 2) - (c.sy || 0), VW, VH);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const center = () => [(bounds[0] + bounds[2]) / 2, (bounds[1] + bounds[3]) / 2];
  function fitFor(a) { // sınır kutusunun köşeleri (ve 2.4 birim yükseklik) 3D kutusuna sığana kadar uzaklık (ikili arama)
    const [cx, cz] = center(); const pts = [];
    if (fitPts) for (const [x, y, z] of fitPts) pts.push(new THREE.Vector3(x, y, z)); // sahnedeki gerçek uç noktalar (parsel, ekip, nesne)
    else for (const [x, z] of [[bounds[0], bounds[1]], [bounds[2], bounds[1]], [bounds[0], bounds[3]], [bounds[2], bounds[3]]]) { pts.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, z === bounds[1] ? 0.9 : 1.9, z)); }
    const mx = fitPts ? 84 : 12, my = fitPts ? 34 : 10; // etiket ve düğme payı (px)
    // sahnenin ekran kutusu 3D alana sığar ve ortalanır (kaydırma görünüm penceresiyle yapılır): boş çim yerine parsel büyür
    const span = (d) => { camPose({ ...a, dist: d, tx: cx, tz: cz, sx: 0, sy: 0 }); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const s = toScreen(p); x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); } return [x0, y0, x1, y1]; };
    const H = box.h - my - padBottom; const ok = (d) => { const q = span(d); return q[2] - q[0] <= box.w - mx && q[3] - q[1] <= H && q[3] - q[1] > 0; };
    let lo = 4, hi = 120; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    const q = span(hi); return { d: hi, sx: box.x + box.w / 2 - (q[0] + q[2]) / 2, sy: box.y + my * 0.5 + H / 2 - (q[1] + q[3]) / 2 };
  }
  function fit() {
    VW = innerWidth; VH = innerHeight;
    renderer.setSize(VW, VH, false); canvas.style.width = `${VW}px`; canvas.style.height = `${VH}px`;
    camera.aspect = VW / VH;
    fitDist = { base: fitFor(BASE), count: fitFor(COUNT) };
    setGoal(); Object.assign(cam, goal); // çerçeve değişince kamera hemen yerleşir (dokunma hedefleri kaymaz); yalnız kullanıcı yörüngesi yumuşak
    camMoved = true;
  }
  const camFrom = { ...cam }; let camT0 = 0; const CAM_MS = 420; // süre tabanlı geçiş: yavaş cihazda da 0,42 sn'de biter (dokunma hedefi oturur)
  function setGoal() {
    Object.assign(camFrom, cam); camT0 = performance.now();
    const a = counting ? COUNT : BASE; const [cx, cz] = center();
    Object.assign(goal, { yaw: a.yaw + user.yaw, pitch: Math.min(1.25, Math.max(0.5, a.pitch + user.pitch)), dist: (counting ? fitDist.count : fitDist.base).d * user.zoom, sx: (counting ? fitDist.count : fitDist.base).sx, sy: (counting ? fitDist.count : fitDist.base).sy, tx: cx + user.px, tz: cz + user.pz });
  }
  function toScreen(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * VW, y: (1 - p.y) / 2 * VH }; }

  const ptrs = new Map(); let gesture = null;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() }); gesture = null; });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 1) {
      if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8 && !gesture) return;
      gesture = 'orbit'; user.yaw = Math.max(-0.7, Math.min(0.7, user.yaw - dx * 0.005)); user.pitch = Math.max(-0.22, Math.min(0.35, user.pitch + dy * 0.004));
    } else if (ptrs.size === 2) {
      gesture = 'pinch'; const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y); if (p.d0) user.zoom = Math.max(0.6, Math.min(1.35, user.zoom * (p.d0 / Math.max(d, 1))));
      for (const q of ptrs.values()) q.d0 = d;
      const hw = (bounds[2] - bounds[0]) / 2, hd = (bounds[3] - bounds[1]) / 2;
      user.px = Math.max(-hw, Math.min(hw, user.px - dx * 0.01)); user.pz = Math.max(-hd, Math.min(hd, user.pz - dy * 0.01));
    }
    setGoal();
  });
  const up = (e) => {
    const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
    if (p && !gesture && performance.now() - p.t0 < 500 && e.type === 'pointerup') pick(e.clientX, e.clientY);
    if (!ptrs.size) gesture = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); user.zoom = Math.max(0.6, Math.min(1.35, user.zoom * (e.deltaY > 0 ? 1.08 : 0.93))); setGoal(); }, { passive: false });
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  function pick(x, y) {
    if (!cur) return;
    ndc.set((x / VW) * 2 - 1, -(y / VH) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([...G.tapes.children, ...G.props.children], true).find((h) => actionOf(h.object));
    if (hit) return onTap(actionOf(hit.object));
    if (cur.tapRow != null) { const r = ray.intersectObjects(G.regions.children, false)[0]; if (r) onTap('lay-row'); }
  }
  const actionOf = (o) => { for (let q = o; q; q = q.parent) if (q.userData?.action) return q.userData.action; return null; };

  // ------------------------------------------------------------ model → sahne
  let sig = ''; let cur = null; const regionCache = new Map(); const dropAt = new Map(); const propCache = new Map(); let fenceT = 0; let cheerTok = -1; let builtShown = 0; let keyPrev = '';
  const ghosts = [];
  // Bellek: sahne değişince bu katmanın ürettiği geometriler serbest bırakılır (paylaşılan model geometrisi ve önbellekteki bölgeler hariç)
  function freeGroup(g) {
    const keep = new Set(regionCache.values());
    g.traverse((o) => { if (o.geometry && !o.geometry.userData.shared && !keep.has(o)) o.geometry.dispose(); });
    g.clear();
  }
  function regionMesh(r) {
    const k = `${r.state}|${r.lift}|${JSON.stringify(r.poly)}|${JSON.stringify(r.holes)}`;
    let m = regionCache.get(k);
    if (!m) {
      const sh = new THREE.Shape(r.poly.map(([x, z]) => new THREE.Vector2(x, -z)));
      for (const h of r.holes) sh.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
      if (r.water) { const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); m = new THREE.Mesh(g, r.sea ? seaMat : waterMat); m.position.y = 0.05 + r.lift; }
      else {
        const depth = r.state === 'soil' || r.state === 'frame' || r.state === 'road' ? 0.14 : 0.08;
        const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
        m = new THREE.Mesh(g, mat(r.state)); m.receiveShadow = true; m.castShadow = r.state !== 'soil' && r.state !== 'glass';
        m.userData.base = r.state === 'soil' || r.state === 'frame' || r.state === 'road' ? r.lift : 0.14 + r.lift; // yükseltilen zemin (büfe) toprakla aynı düzlemde titremesin
      }
      if (regionCache.size > 160) { const live = new Set(G.regions.children); for (const [kk, mm] of regionCache) if (!live.has(mm)) { mm.geometry.dispose(); regionCache.delete(kk); } }
      regionCache.set(k, m);
    }
    return m;
  }
  function placeRegions(M, now) {
    G.regions.clear();
    for (const r of M.regions) {
      const m = regionMesh(r); G.regions.add(m);
      if (r.water) { // havuz kenarı (beton) + su
        continue;
      }
      if (r.drop && !dropAt.has(r.key)) dropAt.set(r.key, still() ? 0 : now);
      m.userData.key = r.key; m.userData.drop = r.drop;
      m.position.y = m.userData.base;
    }
    for (const k of [...dropAt.keys()]) if (!M.regions.some((r) => r.key === k)) dropAt.delete(k);
  }
  function placeLines(M) {
    freeGroup(G.lines);
    if (M.grid?.length) {
      const pos = []; for (const [a, b, c, d] of M.grid) pos.push(a, 0.3, b, c, 0.3, d);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      G.lines.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#5b4a33', transparent: true, opacity: 0.45 })));
    }
    for (const [a, b, c, d] of M.paint || []) { const len = Math.hypot(c - a, d - b); const s = new THREE.Mesh(new THREE.BoxGeometry(len + 0.07, 0.02, 0.09), new THREE.MeshBasicMaterial({ color: '#ffffff' })); s.position.set((a + c) / 2, 0.31, (b + d) / 2); s.rotation.y = -Math.atan2(d - b, c - a); G.lines.add(s); }
    // cam panel / pano çerçevesi (metal ya da ahşap kenar)
    for (const [a, b, c, d, kind] of M.frame || []) { const s = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(c - a, d - b) + 0.22, 0.24, 0.22), mat(kind === 'glass' ? 'asphalt' : 'parquet')); s.position.set((a + c) / 2, 0.22, (b + d) / 2); s.rotation.y = -Math.atan2(d - b, c - a); s.castShadow = true; G.lines.add(s); }
    // havuz kenarı: deliklerin çevresine beton kenar (kodla, ölçü öğesi)
    for (const r of M.regions) if (r.water && !r.sea) {
      const pts = r.poly; for (let i = 0; i < pts.length; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; const len = Math.hypot(x1 - x0, z1 - z0);
        const w = new THREE.Mesh(new THREE.BoxGeometry(len + 0.12, 0.3, 0.1), new THREE.MeshLambertMaterial({ color: '#ece6d8' }));
        w.position.set((x0 + x1) / 2, 0.15, (z0 + z1) / 2); w.rotation.y = -Math.atan2(z1 - z0, x1 - x0); G.lines.add(w);
      }
    }
  }
  function placeTapes(M) {
    freeGroup(G.tapes);
    for (const tp of M.tapes) {
      const [x0, z0] = tp.a, [x1, z1] = tp.b; const len = Math.hypot(x1 - x0, z1 - z0); const rot = -Math.atan2(z1 - z0, x1 - x0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.14), tapeMats[tp.state] || tapeMats.idle); m.position.set((x0 + x1) / 2, 0.32, (z0 + z1) / 2); m.rotation.y = rot; G.tapes.add(m);
      if (tp.action) { const h = new THREE.Mesh(new THREE.BoxGeometry(len, 0.4, 0.7), hitMat); h.position.copy(m.position); h.rotation.y = rot; h.userData.action = tp.action; G.tapes.add(h); }
    }
  }
  function placeFences(M) {
    const k = JSON.stringify(M.fences);
    if (!loaded || G.fences.userData.k === k) return; G.fences.userData.k = k; freeGroup(G.fences);
    for (const poly of M.fences) {
      const pl = [];
      for (let i = 0; i < poly.length; i++) {
        const [x0, z0] = poly[i], [x1, z1] = poly[(i + 1) % poly.length]; const len = Math.hypot(x1 - x0, z1 - z0); const n = Math.max(1, Math.round(len / 0.9));
        for (let j = 0; j < n && pl.length < 90; j++) { const u = (j + 0.5) / n; pl.push([x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, -Math.atan2(z1 - z0, x1 - x0), (len / n) / 0.5, 1.8]); }
      }
      const m = mergedRow('fence-low', pl); if (m) G.fences.add(m);
    }
    fenceT = still() ? 0 : performance.now();
  }
  function placeStakes(M) {
    freeGroup(G.stakes);
    for (const s of M.stakes) {
      const [x0, z0] = s.from, [x1, z1] = s.to; const len = Math.hypot(x1 - x0, z1 - z0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.08), stakeMats[s.state] || stakeMats.height); m.position.set((x0 + x1) / 2, 0.36, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); G.stakes.add(m);
      if (s.state !== 'height') { const f = make('flag'); if (f) { fitModel(f, 'flag', 1.4); f.position.set(x1, 0.2, z1); G.stakes.add(f); } }
    }
  }
  function placeProps(M, now) {
    const keep = new Set();
    for (const p of M.props) {
      keep.add(p.key);
      let e = propCache.get(p.key);
      if (!e) {
        const o = make(p.model); if (!o) continue;
        if (p.step) { fitModel(o, p.model, 2.0); o.scale.y *= (p.sy || 1) / 1.6; } // basamak: yükseklik birim büyüklüğüyle
        else fitModel(o, p.model, (p.s || 1) * (p.model === 'light-square' ? 2.4 : p.model.startsWith('character') ? 2 : 1.8));
        if (/^house/.test(p.key)) paint(o, p.tint || 0);
        const holder = new THREE.Group(); holder.add(o); holder.userData.action = p.action || null;
        const ring = new THREE.Mesh(ringGeo, ringMats.bad); ring.position.y = 0.04; ring.visible = false; holder.add(ring);
        if (p.action) { const hb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 1.8), hitMat); hb.position.y = 1.2; holder.add(hb); }
        e = { holder, ring, born: p.rise && !still() ? now + p.rise : 0, grow: !!p.grow, state: '' }; // rise: açılışta sırayla yerden çıkar
        if (e.born) holder.scale.setScalar(0.001);
        propCache.set(p.key, e);
      }
      G.props.add(e.holder);
      if (p.life) e.t0 ??= now + p.life.delay; // yaşam sahnesi: konumu her karede aşağıda hesaplanır
      e.holder.position.set(p.pos[0], p.y || 0, p.pos[1]); e.holder.rotation.y = p.rot || (p.model === 'door' || p.model === 'sign' ? -0.35 : p.anim === 'drive' ? -Math.PI / 2 : 0);
      e.ring.visible = !p.step && (p.state === 'bad' || p.state === 'on'); e.ring.material = ringMats[p.state] || ringMats.bad;
      if (p.state === 'bad' && e.state !== 'bad') e.shake = still() ? 0 : now;
      e.state = p.state; e.p = p;
    }
    for (const [k, e] of propCache) if (!keep.has(k)) {
      e.holder.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); G.props.remove(e.holder);
      // doğru seçilen nesne kısa bir dünya eylemi yapar (sürüş, uçuş, basma, dikme, ışık)
      if (e.p && e.p.action && M.lastPick === e.p.action && !still()) { ghosts.push({ o: e.holder, anim: e.p.anim, t0: now, from: e.holder.position.clone(), to: new THREE.Vector3(...(M.focus3 || [0, 0, 0])) }); G.fx.add(e.holder); }
      propCache.delete(k);
    }
  }
  function placeStreet(M) {
    const n = Math.min(M.built, 8); const g = G.street;
    const k = `${M.town ? JSON.stringify(M.roads) : ''}${n}:${M.section}:${M.transfer}:${(M.streetZ ?? 0).toFixed(1)}:${bounds[3].toFixed(1)}`;
    if (!loaded || g.userData.k === k) return; g.userData.k = k; freeGroup(g);
    if (M.town) { townStreet(M, g); return; }
    if (M.transfer) return; // transfer görevi: Proje Masası maketi (kasaba arkada görünmez)
    const z = M.streetZ ?? bounds[1]; const slot = (i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.7; // ilk ev ortada, sonrakiler sırayla yanlara: kasaba göz önünde büyür
    const pl = []; for (let x = -16; x < 18; x++) pl.push([x + 0.5, z + 1.35, 0]);
    const road = mergedRow('road-straight', pl); if (road) g.add(road);
    for (let i = 0; i < n; i++) {
      const o = make(HOUSES[(M.built - n + i) % HOUSES.length]); if (!o) continue;
      paint(o, M.built - n + i); o.scale.setScalar(1.7); o.position.set(slot(i), 0, z); g.add(o);
      if (i === n - 1 && M.built > builtShown && !still()) { o.userData.build = performance.now(); o.scale.y = 0.01; }
    }
    for (const [x, name, s] of [[slot(n), 'tree-small', 2], [slot(n + 1), 'tree-large', 2.2]]) { const o = make(name); if (o) { o.scale.setScalar(s); o.position.set(x, 0, z + 0.4); g.add(o); } }
    scenery(g, z);
    builtShown = M.built;
  }
  // Çatı renkleri: aynı modelin doku paletinde yalnız yeşil çatı tonu değiştirilir (kiremit, mavi, mor, sarı)
  const roofMats = [];
  function paint(o, k) {
    const hue = [18, null, 215, 45, 330][k % 5]; if (hue == null) return;
    o.traverse((m) => {
      if (!m.isMesh || !m.material.map || !m.material.map.image) return;
      if (!roofMats[hue]) {
        const im = m.material.map.image; const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const q = cv.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0);
        const d = q.getImageData(0, 0, cv.width, cv.height); const c = new THREE.Color(), h = {};
        for (let i = 0; i < d.data.length; i += 4) { const [a, b2, e] = [d.data[i], d.data[i + 1], d.data[i + 2]]; if (b2 > a + 18 && b2 >= e) { c.setRGB(a / 255, b2 / 255, e / 255); c.getHSL(h); c.setHSL(hue / 360, Math.min(0.62, h.s + 0.12), Math.min(0.62, h.l + 0.06)); d.data[i] = c.r * 255; d.data[i + 1] = c.g * 255; d.data[i + 2] = c.b * 255; } }
        q.putImageData(d, 0, 0); const o0 = m.material.map; const tx = new THREE.CanvasTexture(cv); for (const f of ['colorSpace', 'flipY', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'channel']) tx[f] = o0[f]; roofMats[hue] = m.material.clone(); roofMats[hue].map = tx;
      }
      m.material = roofMats[hue];
    });
  }
  // Çevre: koru, çalılar, çimen lekeleri ve çiçekler (parselin dışında, birleşik ağlar)
  const patchMats = ['#a6d480', '#88bd66'].map((x) => new THREE.MeshLambertMaterial({ color: x })); const flowerGeo = new THREE.SphereGeometry(0.09, 6, 4); flowerGeo.userData.shared = true;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  function patches(g, z, near) {
    patchMats.forEach((mt, k) => { const gs = []; for (let i = 0; i < 9; i++) { const c = new THREE.CircleGeometry(1.4 + 2.2 * rnd(i + k * 31), 18); c.rotateX(-Math.PI / 2); c.scale(1.5, 1, 1); c.translate(-18 + 36 * rnd(i + k * 50 + 3), -0.012 + k * 0.004, z - 8 + (near - z + 14) * rnd(i + k * 70 + 9)); gs.push(c); } const m = new THREE.Mesh(mergeGeometries(gs), mt); m.receiveShadow = true; g.add(m); });
  }
  function scenery(g, z) {
    const wide = Math.max(9, bounds[2]) + 2.5; const near = bounds[3] + 1.6; const small = [], big = [], bush = [];
    for (let i = 0; i < 46; i++) { const x = -21 + 42 * rnd(i), q = z - 2.2 - 11 * rnd(i + 90) ** 1.3; (i % 3 ? small : big).push([x, q, i, 2 + rnd(i + 7) * 0.8, 2 + rnd(i + 5)]); }
    for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1; const x = side * (wide + 6 * rnd(i + 40)), q = z + 3 + (near - z) * rnd(i + 60); (i % 4 ? bush : small).push([x, q, i, 1.4, 1.4]); }
    for (let i = 0; i < 12; i++) bush.push([-15 + 30 * rnd(i + 200), near + 1.2 + 4 * rnd(i + 230), i, 1.5, 1.5]);
    for (const [n, a] of [['tree-small', small], ['tree-large', big], ['planter', bush]]) { const m = mergedRow(n, a); if (m) g.add(m); }
    patches(g, z, near);
    const N = 90; const fl = new THREE.InstancedMesh(flowerGeo, new THREE.MeshLambertMaterial(), N); const D = new THREE.Object3D(); const cs = ['#ffffff', '#ffd84d', '#f28fb0'].map((x) => new THREE.Color(x));
    for (let i = 0; i < N; i++) { const c = Math.floor(i / 6); const front = c % 2; const cx = front ? -13 + 26 * rnd(c + 300) : (c % 4 ? 1 : -1) * (wide + 4 * rnd(c + 320)); const cz = front ? near + 0.6 + 4 * rnd(c + 340) : z + 3 + (near - z) * rnd(c + 360); D.position.set(cx + rnd(i + 400) * 1.2, 0.07, cz + rnd(i + 500) * 0.9); D.updateMatrix(); fl.setMatrixAt(i, D.matrix); fl.setColorAt(i, cs[c % 3]); }
    g.add(fl);
  }
  // Kasaba: gerçek yollar, yol kenarı ağaçları ve gidip gelen araçlar (tek birleşik ağ + birkaç araç)
  const cars = [];
  const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  function painted(tris) { // [[renk, a, b, c], …] → tek ağ
    const pos = [], col = []; const cc = new THREE.Color(); for (const [c, ...pts] of tris) { cc.set(c); for (const q of pts) { pos.push(...q); col.push(cc.r, cc.g, cc.b); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const mesh = new THREE.Mesh(geo, PAINT); mesh.castShadow = true; return mesh;
  }
  const quad = (c, a, b, d, e) => [[c, a, b, d], [c, a, d, e]];
  function boat(sail) { // yelkenli: tekne + güverte + direk + iki yelken
    const T = [], hull = '#9a5b34', top = '#e9c08a'; const lo = [[-0.8, 0, -0.28], [0.7, 0, -0.28], [1.1, 0, 0], [0.7, 0, 0.28], [-0.8, 0, 0.28]], hi = [[-1.05, 0.5, -0.46], [0.8, 0.5, -0.46], [1.55, 0.58, 0], [0.8, 0.5, 0.46], [-1.05, 0.5, 0.46]];
    for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; T.push(...quad(hull, lo[i], lo[j], hi[j], hi[i])); }
    T.push([top, hi[0], hi[1], hi[2]], [top, hi[0], hi[2], hi[3]], [top, hi[0], hi[3], hi[4]]);
    T.push(...quad('#6b4326', [0.05, 0.5, 0], [0.15, 0.5, 0], [0.15, 2.7, 0], [0.05, 2.7, 0]), ...quad('#6b4326', [0.1, 0.5, -0.05], [0.1, 0.5, 0.05], [0.1, 2.7, 0.05], [0.1, 2.7, -0.05]));
    T.push([sail, [0, 0.8, 0.02], [0, 2.6, 0.02], [-1.15, 0.8, 0.3]], ['#fff7e6', [0.22, 0.8, 0.02], [0.22, 2.35, 0.02], [1.3, 0.75, 0.2]]);
    return painted(T);
  }
  function bunting([x, z]) { // meydanın dört lambası arasında renkli bayraklar
    const cs = ['#e4685a', '#ffd84d', '#3e9ad6', '#4fae45', '#f28fb0'], T = [], c = [[-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]];
    for (let e = 0; e < 4; e++) { const [a, b] = [c[e], c[(e + 1) % 4]]; const at = (u) => [x + a[0] + (b[0] - a[0]) * u, 1.75 - 1.4 * u * (1 - u), z + a[1] + (b[1] - a[1]) * u];
      for (let i = 0; i < 9; i++) { const p = at((i + 0.1) / 9), q = at((i + 0.9) / 9), m = at((i + 0.5) / 9); m[1] -= 0.42; T.push([cs[(i + e) % 5], p, q, m]); const p0 = at(i / 9), q0 = at((i + 1) / 9); T.push(...quad('#5b3a24', p0, q0, [q0[0], q0[1] + 0.04, q0[2]], [p0[0], p0[1] + 0.04, p0[2]])); } }
    return painted(T);
  }
  function townStreet(M, g) {
    cars.length = 0; const { x0, x1, z0, z1, zs, yards = [], quay, plaza } = M.roads; const pl = [], tr = [], tl = []; const W = 1.62;
    for (const z of zs) { for (const d of [-0.68, 0.68]) pl.push([d, z, 0, 0.38, 1, 1]); for (let x = 0.85 + W / 2; x < x1 + W / 2; x += W) pl.push([x, z, 0, W + 0.02, 1, 1]); for (let x = -0.85 - W / 2; x > x0 - W / 2; x -= W) pl.push([x, z, 0, W + 0.02, 1, 1]); }
    const cross = zs.map((z) => [0, z, 0, 1, 1, 1]); const cuts = [z0, ...[...zs].sort((p, q) => p - q).flatMap((z) => [z - 0.49, z + 0.49]), z1];
    for (let i = 0; i < cuts.length; i += 2) { const len = cuts[i + 1] - cuts[i], n = Math.max(1, Math.round(len)); for (let k = 0; k < n; k++) pl.push([0, cuts[i] + ((k + 0.5) * len) / n, Math.PI / 2, len / n + 0.01, 1, 1]); }
    for (const [n, a] of [['road-straight', pl], ['road-crossroad', cross]]) { const r = mergedRow(n, a); if (r) { r.castShadow = false; g.add(r); } }
    const by = {}; for (const [n, x, z, s] of yards) { if (!proto[n]) continue; if (!sizeCache[n]) fitModel(proto[n].clone(true), n, 1); const f = (s * (proto[n].userData.rel || 1)) / sizeCache[n]; (by[n] ||= []).push([x, z, x * 7, f, f, f]); }
    for (const [n, a] of Object.entries(by)) { const mm = mergedRow(n, a); if (mm) g.add(mm); }
    const zt = Math.min(...zs) - 6.4, zb = Math.max(...zs) + 1.7;
    for (let x = Math.max(-26, Math.floor(x0)), i = 0; x < Math.min(26, x1); x += 2.1, i++) { if (Math.abs(x) < 1.6) continue; (i % 3 ? tr : tl).push([x + 0.6 * Math.sin(i * 7), zt - Math.abs(Math.sin(i * 3)) * 2.4, i, 2.2, 2.2]); if (i % 2) tr.push([x, zb + 1.8 + Math.abs(Math.cos(i * 5)) * 1.6, i, 1.7, 1.7]); }
    for (const [n, a] of [['tree-small', tr], ['tree-large', tl]]) { const m = mergedRow(n, a); if (m) g.add(m); }
    if (quay) [[8.6, -2.6, '#e4685a', 0.45, 1.25], [12.4, 2.4, '#ffd84d', -0.3, 1.1], [6.6, 4.4, '#3e9ad6', 0.25, 0.95]].forEach(([dx, dz, col, v, s], i) => { const o = boat(col); o.scale.setScalar(s); o.position.set(quay[0] + dx, 0.06, quay[1] + dz); if (v < 0) o.rotation.y = Math.PI; g.add(o); cars.push({ o, dir: Math.sign(v), v: Math.abs(v), x0: quay[0] + 6.4, x1: quay[0] + 19, bob: i + 1 }); });
    if (plaza) g.add(bunting(plaza));
    patches(g, zt, zb);
    ['van', 'truck', 'delivery'].forEach((n, i) => { if (!zs.length) return; const o = make(n); if (!o) return; fitModel(o, n, 1.5); const dir = i % 2 ? -1 : 1; const [c0, c1] = [Math.max(-24, x0), Math.min(24, x1)]; o.position.set(c0 + (c1 - c0) * (0.2 + 0.3 * i), 0.05, zs[i % zs.length] + 0.32 * dir); o.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(o); cars.push({ o, dir, v: 1.3 + 0.3 * i, x0: c0, x1: c1 }); });
  }
  // Konfeti: parsel ya da bina açılınca bir kez (hareket azaltma açıksa yok)
  const CONF = 110; const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), CONF); conf.visible = false; conf.frustumCulled = false; scene.add(conf);
  const confP = []; let confT = 0; let partyKey = ''; const cD = new THREE.Object3D();
  { const cc = ['#e4685a', '#ffd84d', '#3e9ad6', '#4fae45', '#f28fb0'].map((x) => new THREE.Color(x)); for (let i = 0; i < CONF; i++) conf.setColorAt(i, cc[i % cc.length]); }
  function burst(c, w) { confT = performance.now(); conf.visible = true; confP.length = 0; for (let i = 0; i < CONF; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 2.6; confP.push({ x: c[0] + (Math.random() - 0.5) * w, y: 0.6, z: c[1], vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 4.5 + Math.random() * 3.2, r: Math.random() * 6 }); } }
  function stepConf(now) { const u = (now - confT) / 1000; if (u > 2.6) { conf.visible = false; return; } confP.forEach((p, i) => { const y = p.y + p.vy * u - 4.4 * u * u; cD.position.set(p.x + p.vx * u, Math.max(0.05, y), p.z + p.vz * u); cD.rotation.set(p.r + u * 5, p.r * 2 + u * 3, 0); cD.scale.setScalar(u > 2 ? Math.max(0.01, (2.6 - u) / 0.6) : 1); cD.updateMatrix(); conf.setMatrixAt(i, cD.matrix); }); conf.instanceMatrix.needsUpdate = true; }
  // Bina vitrini: seçilecek binanın küçük resmi (aynı model, ayrı küçük sahne)
  const thumbs = {};
  function thumb(name, tint = 0) {
    const tk = `${name}:${tint % 5}`; if (thumbs[tk]) return thumbs[tk]; if (!loaded || !proto[name] || lost) return null;
    const N = 220, H = 170; const sc = new THREE.Scene(); sc.background = new THREE.Color('#dff1f8'); sc.add(new THREE.HemisphereLight('#ffffff', '#8aa07a', 2)); const dl = new THREE.DirectionalLight('#fff1d6', 2.4); dl.position.set(3, 6, 5); sc.add(dl);
    const o = proto[name].clone(true); fitModel(o, name, 2); paint(o, tint); sc.add(o); const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(new THREE.Vector3()); const sz = bb.getSize(new THREE.Vector3()).length();
    const cm = new THREE.PerspectiveCamera(30, N / H, 0.1, 50); cm.position.set(c.x + sz * 1.0, c.y + sz * 0.75, c.z + sz * 1.55); cm.lookAt(c);
    const rt = new THREE.WebGLRenderTarget(N, H, { samples: 4 }); const px = new Uint8Array(N * H * 4);
    renderer.setRenderTarget(rt); renderer.render(sc, cm); renderer.readRenderTargetPixels(rt, 0, 0, N, H, px); renderer.setRenderTarget(null); rt.dispose();
    const cv = document.createElement('canvas'); cv.width = N; cv.height = H; const g2 = cv.getContext('2d'); const im = g2.createImageData(N, H);
    const enc = (v) => { const x = v / 255; return 255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055); };
    for (let y = 0; y < H; y++) for (let x = 0; x < N; x++) { const a = ((H - 1 - y) * N + x) * 4, b = (y * N + x) * 4; for (let k = 0; k < 3; k++) im.data[b + k] = enc(px[a + k]); im.data[b + 3] = 255; }
    g2.putImageData(im, 0, 0);
    // kısa blob adresi: küçük resimler DOM'a uzun veri metni yazmaz
    const png = Uint8Array.from(atob(cv.toDataURL('image/png').split(',')[1]), (ch) => ch.charCodeAt(0));
    return (thumbs[tk] = URL.createObjectURL(new Blob([png], { type: 'image/png' })));
  }
  function walkTo(c, to, now) { if (c.o.position.distanceTo(to) < 0.05) return; c.from.copy(c.o.position); c.to.copy(to); c.t0 = now; c.dur = still() ? 0 : Math.max(300, c.from.distanceTo(to) * 380); if (!c.dur) c.o.position.copy(to); play(c, c.dur ? 'walk' : 'idle'); }
  function play(c, name, once = false) {
    if (c.cur === name && !once) return; const a = c.acts[name]; if (!a) return;
    c.acts[c.cur]?.fadeOut(0.2); a.reset().fadeIn(0.2); if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
    a.play(); c.cur = name;
  }
  function update(M) {
        if (lost) return;
    const now = performance.now(); cur = M;
    canvas.style.visibility = M.exam ? 'hidden' : 'visible';
    if (M.exam || !M.key) return;
    const b = M.bounds || [-6, -4, 6, 4];
    const newScene = M.layout !== keyPrev; keyPrev = M.layout;
    const bk = `${b.map((v) => v.toFixed(2)).join(',')}|${M.padBottom || 0}|${M.fit ? M.fit.flat().map((x) => x.toFixed(1)).join() : ''}`; padBottom = M.padBottom || 0; fitPts = M.fit || null;
    if (bk !== sig || newScene) { bounds = b; sig = bk; if (newScene) { user.px = 0; user.pz = 0; } fit(); if (first || newScene && M.town && !M.party && !M.tour) { Object.assign(cam, goal); Object.assign(camFrom, goal); camPose(cam); camMoved = true; first = false; } } // kasaba haritası yerleşmiş açılır: arsa düğmeleri kayarken dokunulmaz
    if (counting !== !!M.counting) { counting = !!M.counting; setGoal(); }
    groundMat.color.set(M.transfer ? '#d9b889' : '#97c873');
    table.visible = !!M.transfer; if (M.transfer) { table.scale.set(b[2] - b[0] + 3, 1, b[3] - b[1] + 3); blueTex.repeat.set((b[2] - b[0] + 3) / 4, (b[3] - b[1] + 3) / 4); table.position.x = (b[0] + b[2]) / 2; table.position.z = (b[1] + b[3]) / 2; }
    M.focus3 = [0, 0.4, 0];
    if ((M.party || '') !== partyKey) { partyKey = M.party || ''; if (partyKey && !still()) { const p = M.town && M.chars.sari ? [M.chars.sari[0], M.chars.sari[1] - 2] : [0, 0]; burst(p, M.town ? 2 : Math.min(8, b[2] - b[0] - 3)); } }
    placeRegions(M, now); placeLines(M); placeTapes(M); placeFences(M); placeStakes(M); placeProps(M, now); placeStreet(M);
    if (loaded) {
      for (const [k, c] of Object.entries(chars)) c.o.visible = !!(M.chars && M.chars[k]); // sahnede olmayan karakter gizlenir
      for (const [k, pos] of Object.entries(M.chars || {})) {
        const c = chars[k]; if (!c) continue; const to = new THREE.Vector3(pos[0], 0, pos[1]);
        if (!c.placed || c.o.position.distanceTo(to) > 8 || newScene && (still() || M.town) || M.snap) { c.o.position.copy(to); c.placed = true; if (c.dur) { c.dur = 0; play(c, 'idle'); } c.o.rotation.y = FACE; } else walkTo(c, to, now);
      }
      if (M.cheer !== cheerTok) { if (cheerTok >= 0) for (const c of Object.values(chars)) { play(c, 'emote-yes', true); c.cheerUntil = now + (still() ? 0 : 1300); } cheerTok = M.cheer; }
    }
  }
  // Biten parseldeki küçük sahne: gidip gelen çocuk, seken top, büyüyen fide, gelen araba. Hareket azaltmada her şey yerinde durur.
  function live(e, now) {
    const { anim, to, from, delay } = e.p.life; const h = e.holder; const [x, z] = e.p.pos; const y = e.p.y || 0;
    if (still()) { h.position.set(x, y, z); h.scale.setScalar(1); return; }
    const t = Math.max(0, now - e.t0) / 1000;
    if (to) { // gidiş-dönüş: gittiği yöne bakar
      const u = (1 - Math.cos((t * Math.PI) / 2.6)) / 2; const forth = Math.sin((t * Math.PI) / 2.6) >= 0;
      h.position.set(x + (to[0] - x) * u, y + Math.abs(Math.sin(t * (anim === 'bounce' ? 6 : 8))) * (anim === 'bounce' ? 0.9 : 0.08), z + (to[1] - z) * u);
      h.rotation.y = Math.atan2((to[0] - x) * (forth ? 1 : -1), (to[1] - z) * (forth ? 1 : -1)) - (/car|van|duck/.test(e.p.model) ? Math.PI / 2 : 0);
    } else if (anim === 'hop') h.position.y = y + Math.abs(Math.sin(t * 4)) * 0.4;
    else if (anim === 'grow') { const k = Math.min(1, t / 2.4); h.scale.setScalar(0.15 + 0.85 * ease(k)); }
    else if (anim === 'rise') h.position.y = y + 0.9 * ease(Math.min(1, t / 2.2)) + 0.12 * Math.sin(t * 2.2) - delay * 0;
    else if (anim === 'flicker') h.scale.set(1 + 0.08 * Math.sin(t * 11), 1 + 0.18 * Math.sin(t * 9), 1 + 0.08 * Math.sin(t * 13));
    else if (anim === 'drive') { const k = ease(Math.min(1, t / 1.8)); h.position.set(from[0] + (x - from[0]) * k, y, from[1] + (z - from[1]) * k); }
  }
  const clock = new THREE.Clock(); let raf = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  function frameLoop() {
    raf = requestAnimationFrame(frameLoop);
    if (lost || document.hidden || canvas.style.visibility === 'hidden') return;
    const dt = Math.min(clock.getDelta(), 0.05); const now = performance.now();
    const kk = still() ? 1 : ease(Math.min(1, (now - camT0) / CAM_MS));
    let moved = false;
    for (const f of ['yaw', 'pitch', 'dist', 'tx', 'tz', 'sx', 'sy']) { const v = kk >= 1 ? goal[f] : lerp(camFrom[f], goal[f], kk); if (v !== cam[f]) moved = true; cam[f] = v; }
    camPose(cam); scene.fog.near = Math.max(34, cam.dist * 1.35); scene.fog.far = Math.max(80, cam.dist * 3.2); // sis uzaklıkla ölçeklenir: kasaba soluk görünmez
    const walking = Object.values(chars).some((c) => c.dur);
    if (moved || camMoved || walking) { camMoved = false; onCamera(); }
    waterMat.uniforms.t.value = still() ? 0 : now / 1000;
    for (const m of G.regions.children) if (m.userData.drop) { // bölge gökten iner (çim rulosu / karo sırası)
      const t0 = dropAt.get(m.userData.key) || 0; const k = Math.min(1, Math.max(0, (now - t0) / 420));
      m.position.y = m.userData.base + 1.6 * (1 - ease(k));
    }
    for (const c of Object.values(chars)) {
      if (!still()) c.mixer.update(dt);
      if (c.dur) {
        const k = Math.min(1, (now - c.t0) / c.dur); c.o.position.lerpVectors(c.from, c.to, k);
        c.o.rotation.y = Math.atan2(c.to.x - c.from.x, c.to.z - c.from.z);
        if (k >= 1) { c.dur = 0; play(c, 'idle'); c.o.rotation.y = FACE; }
      }
      if (c.cheerUntil && now > c.cheerUntil) { c.cheerUntil = 0; play(c, 'idle'); }
    }
    for (const e of propCache.values()) if (e.p?.life) live(e, now);
    for (const e of propCache.values()) if (e.born) { const k = Math.min(1, Math.max(0, (now - e.born) / (e.grow ? 1300 : 450))); const b = k < 1 ? ease(k) * (1 + 0.18 * Math.sin(Math.PI * k)) : 1; if (e.grow) e.holder.scale.set(1, Math.max(0.001, b), 1); else e.holder.scale.setScalar(Math.max(0.001, b)); if (k >= 1) e.born = 0; }
    if (conf.visible) stepConf(now);
    if (cur?.town && !still()) for (const c of cars) { c.o.position.x += c.dir * c.v * dt; if (c.bob) { c.o.position.y = 0.06 + 0.05 * Math.sin(now / 700 + c.bob * 2); c.o.rotation.z = 0.05 * Math.sin(now / 900 + c.bob); } if (c.o.position.x > c.x1) c.o.position.x = c.x0; else if (c.o.position.x < c.x0) c.o.position.x = c.x1; }
    for (const e of propCache.values()) if (e.shake) { const k = (now - e.shake) / 500; e.holder.rotation.z = k < 1 ? Math.sin(k * 20) * 0.12 * (1 - k) : 0; if (k >= 1) e.shake = 0; }
    for (let i = ghosts.length - 1; i >= 0; i--) { // seçilen nesnenin dünya eylemi
      const gh = ghosts[i]; const k = Math.min(1, (now - gh.t0) / 1000); const o = gh.o;
      if (gh.anim === 'fly') { o.position.lerpVectors(gh.from, gh.to, ease(k)); o.position.y = 3 * Math.sin(Math.PI * k) + 0.5; }
      else if (gh.anim === 'drop') { o.position.lerpVectors(gh.from, gh.to, ease(Math.min(1, k * 1.6))); o.position.y = k < 0.6 ? 2.2 : 2.2 * (1 - (k - 0.6) / 0.4); }
      else if (gh.anim === 'drive' || gh.anim === 'plant') o.position.lerpVectors(gh.from, gh.to, ease(k));
      else o.scale.setScalar(1 + 0.25 * Math.sin(Math.PI * k));
      if (k >= 1) { G.fx.remove(o); ghosts.splice(i, 1); }
    }
    for (const o of G.street.children) if (o.userData.build) { // yeni ev kat kat yükselir
      const k = Math.min(1, Math.max(0, (now - o.userData.build) / 900)); o.scale.y = 1.7 * Math.max(0.01, ease(k)); o.position.y = 0.6 * (1 - k);
      if (k >= 1) { o.userData.build = 0; o.scale.y = 1.7; o.position.y = 0; }
    }
    if (fenceT) { const k = Math.min(1, (now - fenceT) / 450); for (const o of G.fences.children) o.scale.y = Math.max(0.01, ease(k)); if (k >= 1) fenceT = 0; }
    renderer.info.reset(); renderer.render(scene, camera);
    last = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  }
  frameLoop();
  window.__VIEW3D__ = { camera: () => camera, scene: () => scene, renderer: () => renderer }; // test/ön kontrol kancası
  return {
    ok: true, ready, thumb,
    update,
    resize(b) { if (b.x !== box.x || b.y !== box.y || b.w !== box.w || b.h !== box.h || innerWidth !== VW || innerHeight !== VH) { Object.assign(box, b); sig = ''; } },
    resetCamera() { Object.assign(user, { yaw: 0, pitch: 0, zoom: 1, px: 0, pz: 0 }); setGoal(); },
    project(x, y, z) { return toScreen(new THREE.Vector3(x, y, z)); },
    debug() { return { cam: { ...cam }, goal: { ...goal }, fitDist, box: { ...box }, padBottom, bounds }; },
    charPos(k) { const c = chars[k]; return c && c.placed ? [c.o.position.x, c.o.position.z] : null; },
    stats() {
      let calls = 0, shadowCalls = 0, triangles = 0;
      scene.traverseVisible((o) => {
        if (!(o.isMesh || o.isLine || o.isSkinnedMesh) || (o.material && o.material.visible === false)) return; if (o.isInstancedMesh && o.count === 0) return;
        calls += 1; if (o.castShadow && renderer.shadowMap.enabled) shadowCalls += 1;
        const gm = o.geometry; const n = gm.index ? gm.index.count : gm.attributes.position.count; triangles += (n / 3) * (o.isInstancedMesh ? o.count : 1);
      });
      return { calls, shadowCalls, triangles: Math.round(triangles), info: last, loaded, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries };
    },
    dispose() { cancelAnimationFrame(raf); try { renderer.dispose(); } catch { /* yok */ } canvas.remove(); },
  };
}
