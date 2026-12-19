// Şehir Mimarı (G06-01-17) — 3D görünüm (Three.js r187 + GLTFLoader r187, paket içi; CDN yok).
// YALNIZ GÖRÜNÜM: rules.js, __GA__ ve DOM data-ga-action düğmeleri değişmez. main.js her çizimde bir "model" verir
// (hücre renkleri, kesim çizgileri, çit, bina sayısı); bu katman onu çizer ve project() ile ızgara → ekran eşlemesini verir.
// Kaynak: Game-Anything 6f511d4 modes/guided/starters/3d (renderer-min r187, vendor/three/addons GLTFLoader,
// vendor/kaykit/Traveler.glb) — parsel/ızgara sahnesi upstream'de yok, burada yazıldı.
// Modeller: assets/models/city.glb (Kenney City Kit Suburban + Roads, CC0; gltf-transform ile birleştirildi/küçültüldü),
// assets/models/citizen.glb (KayKit Traveler, CC0). Ölçü ızgarası kodla çizilir (doğruluk öğesi), modeller dekor/ödül.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';

const MAXW = 10, MAXH = 8;
const COLORS = { soil: '#d8b98b', grass: '#5cae4c', pool: '#3e9ad6', a: '#f2d37a', b: '#bfe0f2', hot: '#ffe066', warn: '#e4685a', spill: '#c9e7a0' };
const HOUSES = ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-h', 'building-type-k', 'building-type-o'];

export function create({ container, reduced, fast, onFail, requestDraw, quality }) {
  let renderer;
  try {
    const c = document.createElement('canvas');
    c.id = 'stage3d'; c.setAttribute('aria-hidden', 'true');
    renderer = new THREE.WebGLRenderer({ canvas: c, antialias: quality !== 'low', powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('webgl');
    container.prepend(c);
  } catch (e) { return { ok: false, reason: 'webgl' }; }
  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'low' ? 1 : 2));
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.info.autoReset = false; let last = { calls: 0, triangles: 0 };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bfe4f2');
  scene.fog = new THREE.Fog('#bfe4f2', 30, 70);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 200);
  scene.add(new THREE.HemisphereLight('#ffffff', '#6f8f5a', 1.6));
  const sun = new THREE.DirectionalLight('#fff3dc', 2.2);
  sun.position.set(-8, 16, 10); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
  scene.add(sun);

  // Zemin (kodla; dekor değil, sahne tabanı)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshLambertMaterial({ color: '#9ccc78' }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);

  // Parsel ızgarası: hücre başına kutu (InstancedMesh, tek çizim çağrısı)
  const tileGeo = new THREE.BoxGeometry(0.94, 0.12, 0.94); tileGeo.translate(0, 0.06, 0);
  const tiles = new THREE.InstancedMesh(tileGeo, new THREE.MeshLambertMaterial({ color: '#ffffff' }), MAXW * MAXH);
  tiles.receiveShadow = true; tiles.count = 0; scene.add(tiles);
  const frameMat = new THREE.MeshLambertMaterial({ color: '#8a6a45' });
  const frame = new THREE.Group(); scene.add(frame);
  const cutGroup = new THREE.Group(); scene.add(cutGroup);
  const decor = new THREE.Group(); scene.add(decor);
  const street = new THREE.Group(); scene.add(street);
  const fences = new THREE.Group(); scene.add(fences);

  const proto = {}; let citizen = null; let mixer = null; const acts = {}; let loaded = false;
  const loader = new GLTFLoader();
  const ready = Promise.all([loader.loadAsync('assets/models/city.glb'), loader.loadAsync('assets/models/citizen.glb')]).then(([city, cit]) => {
    for (const s of city.scenes) { s.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); proto[s.name] = s; }
    citizen = cit.scene;
    citizen.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const bb = new THREE.Box3().setFromObject(citizen); const h = bb.max.y - bb.min.y || 1;
    citizen.scale.setScalar(1.15 / h); scene.add(citizen);
    mixer = new THREE.AnimationMixer(citizen);
    for (const clip of cit.animations) acts[clip.name] = mixer.clipAction(clip);
    acts.Walking_A?.play();
    loaded = true; key = ''; requestDraw();
  }).catch((e) => { onFail(`gltf: ${e?.message || e}`); });
  const make = (name) => { const p = proto[name]; return p ? p.clone(true) : null; };

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onFail('context-lost'); });

  let W = 8, H = 5; const box = { x: 0, y: 0, w: 1, h: 1 }; let VW = 1, VH = 1;
  const cellPos = (cx, cy) => new THREE.Vector3(cx - W / 2, 0, cy - H / 2); // ızgara köşe koordinatı → dünya
  function fit() {
    VW = innerWidth; VH = innerHeight;
    renderer.setSize(VW, VH, false); canvas.style.width = `${VW}px`; canvas.style.height = `${VH}px`;
    camera.aspect = VW / VH;
    const dir = new THREE.Vector3(0, Math.sin(0.98), Math.cos(0.98));
    const back = box.h < 460 ? -2.2 : -3.2; const corners = [[-2.2, back], [W + 2.2, back], [-2.2, H + 1.8], [W + 2.2, H + 1.8]].map(([x, y]) => cellPos(x, y));
    const ok = (d) => {
      camera.position.copy(dir).multiplyScalar(d); camera.lookAt(0, 0, 0.3);
      camera.setViewOffset(VW, VH, VW / 2 - (box.x + box.w / 2), VH / 2 - (box.y + box.h / 2), VW, VH);
      camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      return corners.every((p) => { const s = toScreen(p); return s.x >= box.x && s.x <= box.x + box.w && s.y >= box.y && s.y <= box.y + box.h; });
    };
    let lo = 4, hi = 80; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    ok(hi);
  }
  function toScreen(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * VW, y: (1 - p.y) / 2 * VH }; }

  // ------------------------------------------------------------ model → sahne
  let key = ''; const pop = new Map(); let cheerUntil = 0; let walkT = 0;
  const col = new THREE.Color(); const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3(); const ps = new THREE.Vector3();
  function placeDecor(model) {
    decor.clear();
    const add = (name, x, z, { rot = 0, s = 1 } = {}) => { const o = make(name); if (!o) return null; o.position.set(x, 0, z); o.rotation.y = rot; o.scale.setScalar(s); decor.add(o); return o; };
    // Ön yol (parselin altında), köşede kavşak; eksik köşe (L parsel) yol karoları.
    const zr = H / 2 + 1.0;
    for (let x = -W / 2 - 3; x <= W / 2 + 3; x++) add(x === Math.round(-W / 2 - 1) ? 'road-crossroad' : 'road-straight', x + 0.5, zr, { rot: Math.PI / 2 });
    if (model.plot.shape === 'L') for (let i = W - model.plot.nw; i < W; i++) for (let j = 0; j < model.plot.nh; j++) { const p = cellPos(i + 0.5, j + 0.5); add('road-straight', p.x, p.z); }
    for (const x of [-W / 2 - 1.5, W / 2 + 1.5]) add('light-square', x, zr - 0.7, { s: 1.4 });
    add('tree-large', -W / 2 - 2.2, -H / 2 + 0.5, { s: 2.2 }); add('tree-small', W / 2 + 2.0, H / 2 - 0.5, { s: 2.0 });
    add('planter', -W / 2 - 1.6, H / 2 - 0.2, { s: 1.6 });
    for (const [i, j] of [[0, 0], [W, 0], [0, H], [W, H]]) { if (model.plot.shape === 'L' && i === W && j === 0) continue; const p = cellPos(i, j); add('construction-cone', p.x, p.z, { s: 3 }); }
  }
  function placeStreet(n) {
    street.clear();
    const z = -H / 2 - 2.4;
    for (let k = 0; k < Math.max(n, 0); k++) {
      const o = make(HOUSES[k % HOUSES.length]); if (!o) continue;
      o.scale.setScalar(1.7); o.position.set(-W / 2 + 1 + k * 2.6, 0, z); o.rotation.y = 0; street.add(o);
      o.userData.drop = k === n - 1 && !reduced.matches && !fast ? performance.now() : 0;
    }
    for (let k = 0; k < 6; k++) { const o = make(k % 2 ? 'tree-small' : 'planter'); if (o) { o.scale.setScalar(k % 2 ? 1.6 : 1.3); o.position.set(-W / 2 - 0.3 + k * 2.6, 0, z + 1.4); street.add(o); } }
  }
  function placeFences(on) {
    fences.clear(); if (!on) return;
    const edge = (x, z, rot) => { const o = make('fence-low'); if (!o) return; o.scale.set(0.78, 2, 1); o.position.set(x, 0, z); o.rotation.y = rot; fences.add(o); };
    const P = (i, j) => cellPos(i, j);
    for (let i = 0; i < W; i++) { edge(P(i + 0.5, 0).x, P(0, 0).z - 0.05, 0); edge(P(i + 0.5, 0).x, P(0, H).z + 0.05, Math.PI); }
    for (let j = 0; j < H; j++) { edge(P(0, 0).x - 0.05, P(0, j + 0.5).z, Math.PI / 2); edge(P(W, 0).x + 0.05, P(0, j + 0.5).z, -Math.PI / 2); }
  }
  function placeCuts(cuts) {
    cutGroup.clear();
    for (const c of cuts) {
      const a = c.dir === 'v' ? cellPos(c.at, 0) : cellPos(0, c.at); const b = c.dir === 'v' ? cellPos(c.at, H) : cellPos(W, c.at);
      a.y = b.y = 0.16;
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      const color = c.state === 'bad' ? '#d93b2b' : c.state === 'ok' ? '#1f7a33' : '#ffffff';
      const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color, dashSize: 0.25, gapSize: 0.15, linewidth: 2 }));
      line.computeLineDistances(); cutGroup.add(line);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(c.dir === 'v' ? 0.08 : W, 0.04, c.dir === 'v' ? H : 0.08), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: c.state ? 0.9 : 0.55 }));
      bar.position.set((a.x + b.x) / 2, 0.15, (a.z + b.z) / 2); cutGroup.add(bar);
    }
  }
  let cur = null; let needFit = true;
  function drawTiles(model) {
    const now = performance.now(); let n = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const s = model.cells[j * W + i]; if (s === 'none') continue;
      const id = `${i},${j}`;
      const raised = s === 'grass' || s === 'spill';
      if (raised && !pop.has(id)) pop.set(id, reduced.matches || fast ? 0 : now + (i + j) * 18);
      if (!raised) pop.delete(id);
      const t0 = pop.get(id) || 0; const k2 = raised ? Math.min(1, Math.max(0, (now - t0) / 260)) : 1;
      const y = s === 'pool' ? -0.04 : raised ? 0.02 + 0.08 * Math.sin(k2 * Math.PI) : 0;
      const p = cellPos(i + 0.5, j + 0.5);
      ps.set(p.x, y, p.z); sc.set(1, raised ? 0.6 + 0.4 * k2 + 0.6 : 1, 1); q.identity();
      m4.compose(ps, q, sc); tiles.setMatrixAt(n, m4);
      tiles.setColorAt(n, col.set(COLORS[s] || COLORS.soil)); n++;
    }
    tiles.count = n; tiles.instanceMatrix.needsUpdate = true; if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  }
  function update(model) {
    if (lost) return;
    const k = `${model.plot.shape}:${model.plot.W}x${model.plot.H}:${model.plot.nw ?? ''}:${model.built}:${loaded}`;
    W = model.plot.W; H = model.plot.H;
    if (k !== key) {
      key = k; W = model.plot.W; H = model.plot.H; fit(); placeDecor(model); placeStreet(model.built);
      frame.clear();
      const rects = model.plot.shape === 'L' ? [[0, 0, W - model.plot.nw, H], [W - model.plot.nw, model.plot.nh, W, H]] : [[0, 0, W, H]];
      for (const [x0, y0, x1, y1] of rects) {
        const fb = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.3, 0.06, y1 - y0 + 0.3), frameMat); fb.receiveShadow = true;
        const c = cellPos((x0 + x1) / 2, (y0 + y1) / 2); fb.position.set(c.x, 0, c.z); frame.add(fb);
      }
      pop.clear(); needFit = false;
    } else if (needFit) { fit(); needFit = false; }
    placeFences(model.fence); placeCuts(model.cuts || []);
    cur = model;
    if (model.cheer && model.cheer !== cheerUntil && acts.Cheer) {
      cheerUntil = model.cheer; acts.Walking_A?.fadeOut(0.2); acts.Cheer.reset().setLoop(THREE.LoopOnce, 1).fadeIn(0.2).play();
      acts.Cheer.clampWhenFinished = true;
      setTimeout(() => { acts.Cheer.fadeOut(0.3); acts.Walking_A?.reset().fadeIn(0.3).play(); }, fast ? 0 : 1600);
    }
  }
  const clock = new THREE.Clock(); let raf = 0;
  function frameLoop() {
    raf = requestAnimationFrame(frameLoop);
    if (lost || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (mixer && !reduced.matches) mixer.update(dt);
    if (citizen) { // vatandaş ön yolda yürür; sevinirken durur
      const cheering = acts.Cheer && acts.Cheer.isRunning();
      if (!cheering && !reduced.matches) walkT += dt * 0.12;
      const span = W + 4; const u = (walkT % 2); const dirR = u < 1; const x = -span / 2 + span * (dirR ? u : 2 - u);
      citizen.position.set(x, 0, H / 2 + 1.0 - 0.25); citizen.rotation.y = cheering ? 0 : (dirR ? Math.PI / 2 : -Math.PI / 2);
    }
    const now = performance.now();
    for (const o of street.children) if (o.userData.drop) { const k = Math.min(1, (now - o.userData.drop) / 600); o.position.y = 3 * (1 - k) * (1 - k); if (k >= 1) o.userData.drop = 0; }
    if (cur) drawTiles(cur);
    renderer.info.reset(); renderer.render(scene, camera);
    last = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  }
  frameLoop();
  return {
    ok: true, ready,
    update,
    resize(b) { if (b.x !== box.x || b.y !== box.y || b.w !== box.w || b.h !== box.h || innerWidth !== VW || innerHeight !== VH) { Object.assign(box, b); needFit = true; } },
    project(cx, cy, y = 0) { const v = cellPos(cx, cy); v.y = y; return toScreen(v); },
    stats() { // sahne taraması: görünür çizim nesneleri (ana geçiş) + gölge geçişi ve üçgenler (renderer.info son çıktı geçişini sayar)
      let calls = 0, shadowCalls = 0, triangles = 0;
      scene.traverseVisible((o) => {
        if (!(o.isMesh || o.isLine)) return; if (o.isInstancedMesh && o.count === 0) return;
        calls += 1; if (o.castShadow && renderer.shadowMap.enabled) shadowCalls += 1;
        if (o.isMesh) { const gm = o.geometry; const n = gm.index ? gm.index.count : gm.attributes.position.count; triangles += (n / 3) * (o.isInstancedMesh ? o.count : 1); }
      });
      return { calls, shadowCalls, triangles: Math.round(triangles), info: last, loaded, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries };
    },
    dispose() { cancelAnimationFrame(raf); try { renderer.dispose(); } catch { /* yok */ } canvas.remove(); },
  };
}
