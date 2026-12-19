// Şehir Mimarı (G06-01-17) — 3D görünüm (Three.js r187 + GLTFLoader r187, paket içi; CDN yok).
// YALNIZ GÖRÜNÜM: rules.js, __GA__ ve DOM data-ga-action düğmeleri değişmez. main.js her çizimde bir "model" verir
// (hücre durumları, kesim şeritleri, çit, bina sayısı, sayma modu); bu katman onu çizer, project() ile ızgara → ekran
// eşlemesini verir ve sahnedeki dokunuşu (sıra / kesim şeridi) aynı DOM eylem yoluna iletir (onTap).
// Kaynak: Game-Anything 6f511d4 modes/guided/starters/3d (renderer-min r187, vendor/three/addons GLTFLoader,
// BufferGeometryUtils) — parsel/ızgara sahnesi, yörünge kamerası ve havuz suyu upstream'de yok, burada yazıldı.
// Modeller (CC0): assets/models/city.glb (Kenney City Kit Suburban + Roads), character-female-c.glb ve
// character-worker.glb (Kenney Mini Characters 2.0). Ölçü ızgarası kodla çizilir (doğruluk öğesi); modeller dünya/ödül.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';

const COLORS = { soil: '#cfa877', grass: '#4fae45', a: '#f2cf6a', b: '#9fd2ee', hot: '#ffd84d', warn: '#e4685a', spill: '#5fbf4f' };
const HOUSES = ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-h', 'building-type-k', 'building-type-o'];
const SHADOW = /building|tree|planter|light|cone|fence|character/;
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
  scene.fog = new THREE.Fog('#bde3f4', 26, 60);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.3, 160);
  scene.add(new THREE.HemisphereLight('#ffffff', '#6f8f5a', 1.5));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.4);
  sun.position.set(-9, 15, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshLambertMaterial({ color: '#97c873' }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);

  // Parsel hücreleri: tek InstancedMesh (bir çizim çağrısı). Çim karoları gökten iner (sıra sıra).
  const MAXN = 10 * 8;
  const tileGeo = new THREE.BoxGeometry(0.93, 0.16, 0.93); tileGeo.translate(0, 0.08, 0);
  const tiles = new THREE.InstancedMesh(tileGeo, new THREE.MeshLambertMaterial({ color: '#ffffff' }), MAXN);
  tiles.receiveShadow = true; tiles.castShadow = true; tiles.count = 0; scene.add(tiles);
  const tileCell = new Int16Array(MAXN);
  const groups = {}; for (const k of ['frame', 'cuts', 'decor', 'street', 'fences', 'basin']) { groups[k] = new THREE.Group(); scene.add(groups[k]); }

  // Havuz suyu: ucuz kayan dalga gölgelendiricisi (doku yok).
  const waterMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float t;
      void main(){ vec2 p = vUv * 6.0; float w = sin(p.x * 2.1 + t * 1.3) * 0.5 + sin(p.y * 2.7 - t * 1.1) * 0.5 + sin((p.x + p.y) * 1.7 + t * 0.7) * 0.4;
        vec3 deep = vec3(0.09, 0.45, 0.78); vec3 light = vec3(0.45, 0.80, 0.97);
        vec3 c = mix(deep, light, 0.45 + 0.25 * w); c += smoothstep(0.8, 1.15, w) * 0.25; gl_FragColor = vec4(c, 0.93); }`,
    transparent: true,
  });

  const proto = {}; const chars = {}; let loaded = false;
  const loader = new GLTFLoader();
  const ready = Promise.all(['city', 'character-female-c', 'character-worker'].map((n) => loader.loadAsync(`assets/models/${n}.glb`))).then(([city, girl, worker]) => {
    for (const s of city.scenes) proto[s.name] = s;
    for (const [key, g, x] of [['girl', girl, 0], ['worker', worker, 0]]) {
      const o = g.scene; o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      const bb = new THREE.Box3().setFromObject(o); o.scale.setScalar(0.95 / ((bb.max.y - bb.min.y) || 1)); o.position.x = x;
      const mixer = new THREE.AnimationMixer(o); const acts = {};
      for (const clip of g.animations) acts[clip.name] = mixer.clipAction(clip);
      acts.idle?.play(); scene.add(o);
      chars[key] = { o, mixer, acts, cur: 'idle', from: new THREE.Vector3(), to: new THREE.Vector3(), t0: 0, dur: 0 };
    }
    loaded = true; key = ''; requestDraw();
  }).catch((e) => { onFail(`gltf: ${e?.message || e}`); });
  const make = (name) => { const p = proto[name]; if (!p) return null; const o = p.clone(true); o.traverse((m) => { if (m.isMesh) { m.castShadow = SHADOW.test(name); m.receiveShadow = true; } }); return o; };
  /** Aynı modelin kopyalarını tek ağa birleştir (çizim çağrısı bütçesi). */
  function mergedRow(name, placements) {
    const p = proto[name]; if (!p || !placements.length) return null;
    p.updateMatrixWorld(true);
    const parts = []; let mat = null;
    p.traverse((m) => { if (m.isMesh) { parts.push(m); mat = mat || m.material; } });
    const geos = [];
    for (const [x, z, rot] of placements) {
      const M = new THREE.Matrix4().makeRotationY(rot || 0).setPosition(x, 0, z);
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
    const mesh = new THREE.Mesh(merged, mat); mesh.receiveShadow = true; return mesh;
  }

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onFail('context-lost'); });

  // ------------------------------------------------------------ yörünge kamerası (sınırlı) + yumuşak geçiş
  let W = 8, H = 5; const box = { x: 0, y: 0, w: 1, h: 1 }; let VW = 1, VH = 1;
  const cellPos = (cx, cy) => new THREE.Vector3(cx - W / 2, 0, cy - H / 2);
  const BASE = { yaw: -0.38, pitch: 0.74 };            // ≈42° eğim, hafif çapraz bakış
  const COUNT = { yaw: -0.12, pitch: 1.05 };           // sayma adımında daha dik (≈60°)
  const user = { yaw: 0, pitch: 0, zoom: 1, px: 0, pz: 0 };
  const cam = { yaw: BASE.yaw, pitch: BASE.pitch, dist: 14, tx: 0, tz: 0 }; const goal = { ...cam };
  let fitDist = { base: 14, count: 12 }; let counting = false; let camMoved = true;
  function camPose(c) {
    const cp = Math.cos(c.pitch);
    camera.position.set(c.tx + c.dist * cp * Math.sin(c.yaw), c.dist * Math.sin(c.pitch), c.tz + c.dist * cp * Math.cos(c.yaw));
    camera.lookAt(c.tx, 0, c.tz);
    camera.setViewOffset(VW, VH, VW / 2 - (box.x + box.w / 2), VH / 2 - (box.y + box.h / 2), VW, VH);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  function fitFor(a) {
    const pts = []; for (const [x, y] of [[-1.8, -1.6], [W + 1.8, -1.6], [-1.8, H + 2.0], [W + 1.8, H + 2.0]]) pts.push(cellPos(x, y));
    const ok = (d) => { camPose({ ...a, dist: d, tx: 0, tz: 0.3 }); return pts.every((p) => { const s = toScreen(p); return s.x >= box.x && s.x <= box.x + box.w && s.y >= box.y && s.y <= box.y + box.h; }); };
    let lo = 3, hi = 90; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    return hi;
  }
  function fit() {
    VW = innerWidth; VH = innerHeight;
    renderer.setSize(VW, VH, false); canvas.style.width = `${VW}px`; canvas.style.height = `${VH}px`;
    camera.aspect = VW / VH;
    fitDist = { base: fitFor(BASE), count: fitFor(COUNT) };
    setGoal(); if (still()) Object.assign(cam, goal);
    camMoved = true;
  }
  function setGoal() {
    const a = counting ? COUNT : BASE;
    Object.assign(goal, {
      yaw: a.yaw + user.yaw, pitch: Math.min(1.25, Math.max(0.55, a.pitch + user.pitch)),
      dist: (counting ? fitDist.count : fitDist.base) * user.zoom, tx: user.px, tz: 0.3 + user.pz,
    });
  }
  function toScreen(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * VW, y: (1 - p.y) / 2 * VH }; }

  // Dokunma: tek parmak sürükle = yörünge, iki parmak = yakınlaştır + kaydır, tekerlek = yakınlaştır; kısa dokunuş = eylem.
  const ptrs = new Map(); let gesture = null;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() }); gesture = null; });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 1) {
      if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8 && !gesture) return;
      gesture = 'orbit'; user.yaw = Math.max(-0.7, Math.min(0.7, user.yaw - dx * 0.005)); user.pitch = Math.max(-0.25, Math.min(0.35, user.pitch + dy * 0.004));
    } else if (ptrs.size === 2) {
      gesture = 'pinch'; const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y); if (p.d0) user.zoom = Math.max(0.65, Math.min(1.35, user.zoom * (p.d0 / Math.max(d, 1))));
      for (const q of ptrs.values()) q.d0 = d;
      user.px = Math.max(-W / 2, Math.min(W / 2, user.px - dx * 0.008)); user.pz = Math.max(-H / 2, Math.min(H / 2, user.pz - dy * 0.008));
    }
    setGoal();
  });
  const up = (e) => {
    const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
    if (p && !gesture && performance.now() - p.t0 < 500 && e.type === 'pointerup') pick(e.clientX, e.clientY);
    if (!ptrs.size) gesture = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); user.zoom = Math.max(0.65, Math.min(1.35, user.zoom * (e.deltaY > 0 ? 1.08 : 0.93))); setGoal(); }, { passive: false });
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  function pick(x, y) {
    if (!cur) return;
    ndc.set((x / VW) * 2 - 1, -(y / VH) * 2 + 1); ray.setFromCamera(ndc, camera);
    const tape = ray.intersectObjects(groups.cuts.children, false).find((h) => h.object.userData.action);
    if (tape) return onTap(tape.object.userData.action);
    const hit = ray.intersectObject(tiles, false)[0];
    if (cur.tapRow == null) return;
    if (hit) return onTap('lay-row'); // döşeme adımında parsele dokunuş sıradaki sırayı indirir (sıralar hep sırayla)
    const g = ray.intersectObject(ground, false)[0]; // parsel kenarına yakın dokunuş da sayılır (parmak payı)
    if (g && Math.abs(g.point.x) <= W / 2 + 1 && Math.abs(g.point.z) <= H / 2 + 1) onTap('lay-row');
  }

  // ------------------------------------------------------------ model → sahne
  let key = ''; let cur = null; let needFit = true; const pop = new Map(); let cheerTok = -1; let builtShown = 0; let fenceT = 0; let first = true;
  const col = new THREE.Color(); const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3(); const ps = new THREE.Vector3();
  function add(g, name, x, z, { rot = 0, s = 1 } = {}) { const o = make(name); if (!o) return null; o.position.set(x, 0, z); o.rotation.y = rot; o.scale.setScalar(s); g.add(o); return o; }
  function placeDecor(model) {
    const g = groups.decor; g.clear();
    const zr = H / 2 + 1.1; const xs = []; for (let x = -W / 2 - 6; x <= W / 2 + 6; x++) xs.push([x + 0.5, zr, Math.PI / 2]);
    const road = mergedRow('road-straight', xs); if (road) g.add(road);
    if (model.plot.shape === 'L') { const pl = []; for (let i = W - model.plot.nw; i < W; i++) for (let j = 0; j < model.plot.nh; j++) { const p = cellPos(i + 0.5, j + 0.5); pl.push([p.x, p.z, 0]); } const n = mergedRow('road-straight', pl); if (n) g.add(n); }
    for (const x of [-W / 2 - 1.6, W / 2 + 1.6]) add(g, 'light-square', x, zr - 0.75, { s: 1.5 });
    add(g, 'tree-large', -W / 2 - 2.6, -H / 2 + 1, { s: 2.4 }); add(g, 'tree-small', W / 2 + 2.4, H / 2 - 0.6, { s: 2.2 });
    add(g, 'tree-large', W / 2 + 3.2, -H / 2 - 0.4, { s: 2.0 }); add(g, 'planter', -W / 2 - 1.7, H / 2 - 0.3, { s: 1.6 });
    for (const [i, j] of [[0, 0], [W, 0], [0, H], [W, H]]) { if (model.plot.shape === 'L' && i === W && j === 0) continue; const p = cellPos(i, j); add(g, 'construction-cone', p.x, p.z, { s: 3 }); }
    // Parsel bordürü (L parselde iki dikdörtgen)
    const f = groups.frame; f.clear();
    const rects = model.plot.shape === 'L' ? [[0, 0, W - model.plot.nw, H], [W - model.plot.nw, model.plot.nh, W, H]] : [[0, 0, W, H]];
    for (const [x0, y0, x1, y1] of rects) {
      const fb = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.3, 0.1, y1 - y0 + 0.3), new THREE.MeshLambertMaterial({ color: '#8d6b47' }));
      fb.receiveShadow = true; const c = cellPos((x0 + x1) / 2, (y0 + y1) / 2); fb.position.set(c.x, -0.02, c.z); f.add(fb);
    }
    // Havuz: çukur havuz (beton kenar + taban + hareketli su)
    const b = groups.basin; b.clear();
    if (model.plot.shape === 'pool') {
      const { px, py, pw, ph } = model.plot; const c = cellPos(px + pw / 2, py + ph / 2);
      const conc = new THREE.MeshLambertMaterial({ color: '#e9e4d8' });
            for (const [dx, dz, sx, sz] of [[0, -ph / 2, pw + 0.16, 0.08], [0, ph / 2, pw + 0.16, 0.08], [-pw / 2, 0, 0.08, ph], [pw / 2, 0, 0.08, ph]]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.26, sz), conc); w.position.set(c.x + dx, 0.1, c.z + dz); w.receiveShadow = true; b.add(w);
      }
      const water = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.04, ph - 0.04), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(c.x, 0.06, c.z); b.add(water);
    }
  }
  function placeStreet(n) {
    const g = groups.street; g.clear();
    const z = -H / 2 - 2.6; const x0 = -W / 2 + 0.6;
    const span = Math.max(3, n + 1) * 2.6 + 2; const pl = []; for (let x = x0 - 2; x < x0 - 2 + span; x++) pl.push([x + 0.5, z + 1.35, Math.PI / 2]);
    const road = mergedRow('road-straight', pl); if (road) g.add(road); // sokak evlerle birlikte uzar
    for (let k = 0; k < n; k++) {
      const o = add(g, HOUSES[k % HOUSES.length], x0 + k * 2.6, z, { s: 1.7 });
      if (o) o.userData.build = k >= builtShown && !still() ? performance.now() + (k - builtShown) * 200 : 0;
      if (o && o.userData.build) o.scale.y = 0.01;
    }
    for (let k = 0; k <= n; k++) add(g, k % 2 ? 'tree-small' : 'planter', x0 - 1.3 + k * 2.6, z + 0.6, { s: k % 2 ? 1.6 : 1.2 });
    builtShown = n;
  }
  function placeFences(on) {
    const g = groups.fences;
    if (!on) { g.clear(); return; }
    if (g.children.length) return;
    const edge = (x, z, rot) => { const o = make('fence-low'); if (!o) return; o.scale.set(0.78, 2.2, 1); o.position.set(x, 0, z); o.rotation.y = rot; g.add(o); };
    const P = (i, j) => cellPos(i, j);
    for (let i = 0; i < W; i++) { edge(P(i + 0.5, 0).x, P(0, 0).z - 0.08, 0); edge(P(i + 0.5, 0).x, P(0, H).z + 0.08, Math.PI); }
    for (let j = 0; j < H; j++) { edge(P(0, 0).x - 0.08, P(0, j + 0.5).z, Math.PI / 2); edge(P(W, 0).x + 0.08, P(0, j + 0.5).z, -Math.PI / 2); }
    fenceT = still() ? 0 : performance.now();
  }
  function placeCuts(cuts) {
    const g = groups.cuts; g.clear();
    for (const c of cuts) {
      const color = c.state === 'bad' ? '#d93b2b' : c.state === 'ok' ? '#1f9a3e' : '#ffcf1f';
      const tape = new THREE.Mesh(new THREE.BoxGeometry(c.dir === 'v' ? 0.12 : W + 0.4, 0.06, c.dir === 'v' ? H + 0.4 : 0.12), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.25 }));
      const m = c.dir === 'v' ? cellPos(c.at, H / 2) : cellPos(W / 2, c.at); tape.position.set(m.x, 0.24, m.z);
      if (c.action) tape.userData.action = c.action;
      // dokunma kolaylığı: görünmez kalın vuruş kutusu
      const hitBox = new THREE.Mesh(new THREE.BoxGeometry(c.dir === 'v' ? 0.6 : W, 0.3, c.dir === 'v' ? H : 0.6), new THREE.MeshBasicMaterial({ visible: false }));
      hitBox.position.copy(tape.position); hitBox.userData.action = c.action; g.add(tape); if (c.action) g.add(hitBox);
    }
  }
  function drawTiles(model, now) {
    let n = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const s = model.cells[j * W + i]; if (s === 'none' || s === 'pool') continue;
      const id = `${i},${j}`; const raised = s === 'grass' || s === 'spill';
      if (raised && !pop.has(id)) pop.set(id, still() ? 0 : now + i * 22 + (s === 'spill' ? 0 : 0));
      if (!raised) pop.delete(id);
      const k = raised ? Math.min(1, Math.max(0, (now - (pop.get(id) || 0)) / 380)) : 1;
      const water = model.plot.shape === 'pool' && i >= model.plot.px && i < model.plot.px + model.plot.pw && j >= model.plot.py && j < model.plot.py + model.plot.ph;
      const y = (water ? 0.04 : 0) + (raised ? 1.6 * (1 - ease(k)) + 0.02 : 0);
      const p = cellPos(i + 0.5, j + 0.5); ps.set(p.x, y, p.z); sc.set(1, raised ? 1.25 : 1, 1); q.identity();
      m4.compose(ps, q, sc); tiles.setMatrixAt(n, m4); tiles.setColorAt(n, col.set(COLORS[s] || COLORS.soil)); tileCell[n] = j * W + i; n++;
    }
    tiles.count = n; tiles.instanceMatrix.needsUpdate = true; if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  }
  function walkTo(c, to, now) { c.from.copy(c.o.position); c.to.copy(to); c.t0 = now; c.dur = still() ? 0 : Math.max(300, c.from.distanceTo(to) * 420); play(c, c.dur ? 'walk' : 'idle'); }
  function play(c, name, once = false) {
    if (c.cur === name && !once) return; const a = c.acts[name]; if (!a) return;
    c.acts[c.cur]?.fadeOut(0.2); a.reset().fadeIn(0.2); if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
    a.play(); c.cur = name;
  }
  function update(model) {
    if (lost) return;
    const now = performance.now();
    const k = `${model.plot.shape}:${model.plot.W}x${model.plot.H}:${model.plot.nw ?? ''}:${model.plot.px ?? ''}:${model.built}:${loaded}`;
    W = model.plot.W; H = model.plot.H;
    if (counting !== !!model.counting) { counting = !!model.counting; setGoal(); }
    if (k !== key) {
      const newPlot = !key.startsWith(`${model.plot.shape}:${W}x${H}:${model.plot.nw ?? ''}:${model.plot.px ?? ''}:`);
      key = k; fit(); placeDecor(model); placeStreet(model.built); pop.clear(); groups.fences.clear(); needFit = false;
      if (newPlot) { user.px = 0; user.pz = 0; setGoal(); }
      if (first) { Object.assign(cam, goal); first = false; } // ilk açılışta kamera sabit: ilk dokunuş hedefi kaymaz
      if (chars.girl) { // kız parsele yürür, işçi parselin sağ önünde bekler
        const dest = cellPos(-0.9, H + 0.95);
        if (newPlot && model.cheer !== cheerTok && cheerTok >= 0 && !still()) chars.girl.pending = { to: dest, at: now + 1600 }; // önce sevin, sonra yeni parsele yürü
        else if (newPlot || !chars.girl.dur) walkTo(chars.girl, dest, now);
        chars.worker.o.position.copy(cellPos(W + 0.7, H + 0.4)); chars.worker.o.rotation.y = -0.6;
      }
    } else if (needFit) { fit(); needFit = false; }
    placeFences(model.fence); placeCuts(model.cuts || []);
    if (model.cheer !== cheerTok) { if (cheerTok >= 0 && chars.girl) { play(chars.girl, 'emote-yes', true); play(chars.worker, 'emote-yes', true); chars.girl.cheerUntil = now + (still() ? 0 : 1500); } cheerTok = model.cheer; }
    cur = model;
  }
  const clock = new THREE.Clock(); let raf = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  function frameLoop() {
    raf = requestAnimationFrame(frameLoop);
    if (lost || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05); const now = performance.now();
    // kamera hedefe yumuşak geçer
    const kk = still() ? 1 : 1 - Math.pow(0.002, dt);
    let moved = false;
    for (const f of ['yaw', 'pitch', 'dist', 'tx', 'tz']) { const v = lerp(cam[f], goal[f], kk); if (Math.abs(v - cam[f]) > 1e-4) moved = true; cam[f] = Math.abs(goal[f] - v) < 1e-4 ? goal[f] : v; }
    camPose(cam);
    if (moved || camMoved) { camMoved = false; onCamera(); }
    waterMat.uniforms.t.value = still() ? 0 : now / 1000;
    for (const c of Object.values(chars)) {
      if (!still()) c.mixer.update(dt);
      if (c.dur) {
        const k = Math.min(1, (now - c.t0) / c.dur); c.o.position.lerpVectors(c.from, c.to, k);
        c.o.rotation.y = Math.atan2(c.to.x - c.from.x, c.to.z - c.from.z);
        if (k >= 1) { c.dur = 0; play(c, 'idle'); c.o.rotation.y = 0.5; }
      }
      if (c.cheerUntil && now > c.cheerUntil) { c.cheerUntil = 0; play(c, 'idle'); }
      if (c.pending && now >= c.pending.at) { const to = c.pending.to; c.pending = null; c.cheerUntil = 0; walkTo(c, to, now); }
    }
    for (const o of groups.street.children) if (o.userData.build) { // yeni ev kat kat yükselir
      const k = Math.min(1, Math.max(0, (now - o.userData.build) / 900)); o.scale.y = 1.7 * Math.max(0.01, ease(k)); o.position.y = 0.6 * (1 - k);
      if (k >= 1) { o.userData.build = 0; o.scale.y = 1.7; o.position.y = 0; }
    }
    if (fenceT) { const k = Math.min(1, (now - fenceT) / 450); for (const o of groups.fences.children) o.scale.y = 2.2 * ease(k); if (k >= 1) fenceT = 0; }
    if (cur) drawTiles(cur, now);
    renderer.info.reset(); renderer.render(scene, camera);
    last = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  }
  frameLoop();
  return {
    ok: true, ready,
    update,
    resize(b) { if (b.x !== box.x || b.y !== box.y || b.w !== box.w || b.h !== box.h || innerWidth !== VW || innerHeight !== VH) { Object.assign(box, b); needFit = true; } },
    resetCamera() { Object.assign(user, { yaw: 0, pitch: 0, zoom: 1, px: 0, pz: 0 }); setGoal(); },
    project(cx, cy, y = 0) { const v = cellPos(cx, cy); v.y = y; return toScreen(v); },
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
