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

const COLORS = { soil: '#d9b27c', grass: '#4fae45', a: '#f2cf6a', b: '#8fcbea', hot: '#ffd84d', warn: '#e4685a', spill: '#7fcf4a', frame: '#f4ead2', ghost: '#bfe8a0', road: '#5d6270', carpet: '#c4615a', parquet: '#c99a5e', tiles: '#e8e1d2', mat: '#4f79c4', sand: '#e9d39a' };
const HOUSES = ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-h', 'building-type-k', 'building-type-o'];
const SHADOW = /building|tree|planter|light|cone|fence|character|truck|van|delivery|race|door|flag|crate|sign|block|platform|tractor|barrel/;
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
  const table = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1), new THREE.MeshLambertMaterial({ color: '#b98a5a' })); // Proje Masası (transfer görevleri: maket masası)
  table.position.y = -0.12; table.receiveShadow = true; table.visible = false; scene.add(table);

  const G = {}; for (const k of ['regions', 'lines', 'tapes', 'fences', 'stakes', 'props', 'street', 'fx']) { G[k] = new THREE.Group(); scene.add(G[k]); }
  const mats = {}; const mat = (state) => (mats[state] ||= new THREE.MeshLambertMaterial({ color: COLORS[state] || COLORS.soil, transparent: state === 'ghost', opacity: state === 'ghost' ? 0.55 : 1 }));
  const waterMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vP; uniform float t;
      void main(){ vec2 p = vP * 1.6; float w = sin(p.x * 2.1 + t * 1.3) * 0.5 + sin(p.y * 2.7 - t * 1.1) * 0.5 + sin((p.x + p.y) * 1.7 + t * 0.7) * 0.4;
        vec3 deep = vec3(0.09, 0.45, 0.78); vec3 light = vec3(0.45, 0.80, 0.97);
        vec3 c = mix(deep, light, 0.45 + 0.25 * w); c += smoothstep(0.8, 1.15, w) * 0.25; gl_FragColor = vec4(c, 0.95); }`,
    transparent: true,
  });
  const tapeMats = { idle: new THREE.MeshLambertMaterial({ color: '#ffcf1f', emissive: '#ffcf1f', emissiveIntensity: 0.25 }), bad: new THREE.MeshLambertMaterial({ color: '#d93b2b', emissive: '#d93b2b', emissiveIntensity: 0.2 }) };
  const stakeMats = { height: new THREE.MeshLambertMaterial({ color: '#1d4e6f' }), cand: new THREE.MeshLambertMaterial({ color: '#ffcf1f' }), bad: new THREE.MeshLambertMaterial({ color: '#d93b2b' }) };
  const ringGeo = new THREE.RingGeometry(0.75, 1.0, 28); ringGeo.rotateX(-Math.PI / 2);
  const ringMats = { bad: new THREE.MeshBasicMaterial({ color: '#d93b2b' }), on: new THREE.MeshBasicMaterial({ color: '#ffd84d' }) };
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  // ------------------------------------------------------------ modeller
  const proto = {}; const chars = {}; let loaded = false;
  const loader = new GLTFLoader();
  const ready = Promise.all(['city', 'kit', 'character-female-c', 'character-worker', 'character-male-c'].map((n) => loader.loadAsync(`assets/models/${n}.glb`))).then(([city, kit, girl, worker, male]) => {
    for (const s of [...city.scenes, ...kit.scenes]) { proto[s.name] = s; s.traverse((o) => { if (o.geometry) o.geometry.userData.shared = true; }); } // klonlar geometriyi paylaşır: serbest bırakılmaz
    for (const [key, g] of [['ayla', girl], ['sari', worker], ['mavi', male]]) {
      const o = g.scene; o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      const bb = new THREE.Box3().setFromObject(o); o.scale.setScalar(2.1 / ((bb.max.y - bb.min.y) || 1));
      const mixer = new THREE.AnimationMixer(o); const acts = {};
      for (const clip of g.animations) acts[clip.name] = mixer.clipAction(clip);
      acts.idle?.play(); scene.add(o);
      chars[key] = { o, mixer, acts, cur: 'idle', from: new THREE.Vector3(), to: new THREE.Vector3(), t0: 0, dur: 0, placed: false };
    }
    loaded = true; sig = ''; requestDraw();
  }).catch((e) => { onFail(`gltf: ${e?.message || e}`); });
  const make = (name) => { const p = proto[name]; if (!p) return null; const o = p.clone(true); o.traverse((m) => { if (m.isMesh) { m.castShadow = SHADOW.test(name); m.receiveShadow = true; } }); return o; };
  const sizeCache = {};
  function fitModel(o, name, target) { // modeli hedef boya (dünya birimi) ölçekle
    if (!sizeCache[name]) { const bb = new THREE.Box3().setFromObject(proto[name]); sizeCache[name] = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) || 1; }
    o.scale.setScalar(target / sizeCache[name]);
  }
  function mergedRow(name, placements) { // aynı modelin kopyalarını tek ağa birleştir (çizim çağrısı bütçesi)
    const p = proto[name]; if (!p || !placements.length) return null;
    p.updateMatrixWorld(true);
    const parts = []; let m0 = null;
    p.traverse((m) => { if (m.isMesh) { parts.push(m); m0 = m0 || m.material; } });
    const geos = [];
    for (const [x, z, rot, sx = 1, sy = 1] of placements) {
      const M = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot || 0), new THREE.Vector3(sx, sy, 1));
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
  const BASE = { yaw: -0.34, pitch: 0.62 }; const COUNT = { yaw: -0.2, pitch: 0.84 };
  const FACE = BASE.yaw; // karakter kameraya bakar
  const user = { yaw: 0, pitch: 0, zoom: 1, px: 0, pz: 0 };
  const cam = { yaw: BASE.yaw, pitch: BASE.pitch, dist: 14, tx: 0, tz: 0 }; const goal = { ...cam };
  let bounds = [-6, -5, 6, 5]; let padBottom = 0; let fitDist = { base: 14, count: 12 }; let counting = false; let camMoved = true; let first = true;
  function camPose(c) {
    const cp = Math.cos(c.pitch);
    camera.position.set(c.tx + c.dist * cp * Math.sin(c.yaw), c.dist * Math.sin(c.pitch), c.tz + c.dist * cp * Math.cos(c.yaw));
    camera.lookAt(c.tx, 0, c.tz);
    camera.setViewOffset(VW, VH, VW / 2 - (box.x + box.w / 2), VH / 2 - (box.y + (box.h - padBottom) / 2), VW, VH);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const center = () => [(bounds[0] + bounds[2]) / 2, (bounds[1] + bounds[3]) / 2];
  function fitFor(a) { // sınır kutusunun köşeleri (ve 2.4 birim yükseklik) 3D kutusuna sığana kadar uzaklık (ikili arama)
    const [cx, cz] = center(); const pts = [];
    for (const [x, z] of [[bounds[0], bounds[1]], [bounds[2], bounds[1]], [bounds[0], bounds[3]], [bounds[2], bounds[3]]]) { pts.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 2.4, z)); }
    const ok = (d) => { camPose({ ...a, dist: d, tx: cx, tz: cz }); return pts.every((p) => { const s = toScreen(p); return s.x >= box.x + 6 && s.x <= box.x + box.w - 6 && s.y >= box.y + 6 && s.y <= box.y + box.h - 4 - padBottom; }); };
    let lo = 3, hi = 120; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    return hi;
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
    Object.assign(goal, { yaw: a.yaw + user.yaw, pitch: Math.min(1.25, Math.max(0.5, a.pitch + user.pitch)), dist: (counting ? fitDist.count : fitDist.base) * user.zoom, tx: cx + user.px, tz: cz + user.pz });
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
      if (r.water) { const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); m = new THREE.Mesh(g, waterMat); m.position.y = 0.05; }
      else {
        const depth = r.state === 'soil' || r.state === 'frame' || r.state === 'road' ? 0.14 : 0.08;
        const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
        m = new THREE.Mesh(g, mat(r.state)); m.receiveShadow = true; m.castShadow = r.state !== 'soil';
        m.userData.base = r.state === 'soil' || r.state === 'frame' || r.state === 'road' ? 0 : 0.14 + r.lift;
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
    // havuz kenarı: deliklerin çevresine beton kenar (kodla, ölçü öğesi)
    for (const r of M.regions) if (r.water) {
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
        const holder = new THREE.Group(); holder.add(o); holder.userData.action = p.action || null;
        const ring = new THREE.Mesh(ringGeo, ringMats.bad); ring.position.y = 0.04; ring.visible = false; holder.add(ring);
        if (p.action) { const hb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 1.8), hitMat); hb.position.y = 1.2; holder.add(hb); }
        e = { holder, ring, born: still() ? 0 : now, state: '' };
        propCache.set(p.key, e);
      }
      G.props.add(e.holder);
      e.holder.position.set(p.pos[0], 0, p.pos[1]); e.holder.rotation.y = p.model === 'door' || p.model === 'sign' ? -0.35 : p.anim === 'drive' ? -Math.PI / 2 : 0;
      e.ring.visible = p.state === 'bad' || p.state === 'on'; e.ring.material = ringMats[p.state] || ringMats.bad;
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
    const k = `${n}:${M.section}:${M.transfer}:${(M.streetZ ?? 0).toFixed(1)}`;
    if (!loaded || g.userData.k === k) return; g.userData.k = k; freeGroup(g);
    if (M.transfer) return; // transfer görevi: Proje Masası maketi (kasaba arkada görünmez)
    const z = M.streetZ ?? bounds[1]; const x0 = -8;
    const pl = []; for (let x = -16; x < 18; x++) pl.push([x + 0.5, z + 1.35, Math.PI / 2]);
    const road = mergedRow('road-straight', pl); if (road) g.add(road);
    for (let i = 0; i < n; i++) {
      const o = make(HOUSES[(M.built - n + i) % HOUSES.length]); if (!o) continue;
      o.scale.setScalar(1.7); o.position.set(x0 + i * 2.6, 0, z); g.add(o);
      if (i === n - 1 && M.built > builtShown && !still()) { o.userData.build = performance.now(); o.scale.y = 0.01; }
    }
    for (const [x, name, s] of [[x0 - 2.4, 'tree-large', 2.2], [x0 + n * 2.6 + 0.6, 'tree-small', 2], [x0 + n * 2.6 + 2.4, 'planter', 1.4]]) { const o = make(name); if (o) { o.scale.setScalar(s); o.position.set(x, 0, z + 0.4); g.add(o); } }
    builtShown = M.built;
  }
  function walkTo(c, to, now) { if (c.o.position.distanceTo(to) < 0.05) return; c.from.copy(c.o.position); c.to.copy(to); c.t0 = now; c.dur = still() ? 0 : Math.max(300, c.from.distanceTo(to) * 380); if (!c.dur) c.o.position.copy(to); play(c, c.dur ? 'walk' : 'idle'); }
  function play(c, name, once = false) {
    if (c.cur === name && !once) return; const a = c.acts[name]; if (!a) return;
    c.acts[c.cur]?.fadeOut(0.2); a.reset().fadeIn(0.2); if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
    a.play(); c.cur = name;
  }
  function update(M) {
    scene.fog.near = M.town ? 70 : 34; scene.fog.far = M.town ? 150 : 80; // kasaba haritası uzaktan görülür: sis soluklaştırmasın
    if (lost) return;
    const now = performance.now(); cur = M;
    canvas.style.visibility = M.exam ? 'hidden' : 'visible';
    if (M.exam || !M.key) return;
    const b = M.bounds || [-6, -4, 6, 4];
    const newScene = M.layout !== keyPrev; keyPrev = M.layout;
    const bk = `${b.map((v) => v.toFixed(2)).join(',')}|${M.padBottom || 0}`; padBottom = M.padBottom || 0;
    if (bk !== sig || newScene) { bounds = b; sig = bk; if (newScene) { user.px = 0; user.pz = 0; } fit(); if (first) { Object.assign(cam, goal); first = false; } }
    if (counting !== !!M.counting) { counting = !!M.counting; setGoal(); }
    groundMat.color.set(M.transfer ? '#cfe3c0' : '#97c873');
    table.visible = !!M.transfer; if (M.transfer) { table.scale.set(b[2] - b[0] + 2, 1, b[3] - b[1] + 2); table.position.x = (b[0] + b[2]) / 2; table.position.z = (b[1] + b[3]) / 2; }
    M.focus3 = [0, 0.4, 0];
    placeRegions(M, now); placeLines(M); placeTapes(M); placeFences(M); placeStakes(M); placeProps(M, now); placeStreet(M);
    if (loaded) {
      for (const [k, c] of Object.entries(chars)) c.o.visible = !!(M.chars && M.chars[k]); // sahnede olmayan karakter gizlenir
      for (const [k, pos] of Object.entries(M.chars || {})) {
        const c = chars[k]; if (!c) continue; const to = new THREE.Vector3(pos[0], 0, pos[1]);
        if (!c.placed || newScene && still()) { c.o.position.copy(to); c.placed = true; c.o.rotation.y = FACE; } else walkTo(c, to, now);
      }
      if (M.cheer !== cheerTok) { if (cheerTok >= 0) for (const c of Object.values(chars)) { play(c, 'emote-yes', true); c.cheerUntil = now + (still() ? 0 : 1300); } cheerTok = M.cheer; }
    }
  }
  const clock = new THREE.Clock(); let raf = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  function frameLoop() {
    raf = requestAnimationFrame(frameLoop);
    if (lost || document.hidden || canvas.style.visibility === 'hidden') return;
    const dt = Math.min(clock.getDelta(), 0.05); const now = performance.now();
    const kk = still() ? 1 : ease(Math.min(1, (now - camT0) / CAM_MS));
    let moved = false;
    for (const f of ['yaw', 'pitch', 'dist', 'tx', 'tz']) { const v = kk >= 1 ? goal[f] : lerp(camFrom[f], goal[f], kk); if (v !== cam[f]) moved = true; cam[f] = v; }
    camPose(cam);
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
    ok: true, ready,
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
