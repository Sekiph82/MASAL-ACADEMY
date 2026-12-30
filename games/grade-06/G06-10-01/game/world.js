// Spor Hakemi — üç boyutlu okul sahası. Yalnız durumu gösterir; kural ve karar rules.js'tedir.
import * as THREE from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from './assets/three/addons/utils/SkeletonUtils.js';
import * as ERA from './era-graphics.js';

const RED = 0xd23b2f, BLUE = 0x2465cf, YELLOW = 0xffd21f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
const ramp = (m, a, b) => Math.max(0, Math.min(1, (m - a) / (b - a)));
const CAST = {
  ref: ['character-male-f', YELLOW], deniz: ['character-female-a', RED], mert: ['character-male-b', RED],
  ece: ['character-female-d', BLUE], can: ['character-male-e', BLUE], ali: ['character-male-b', RED],
  sude: ['character-female-c', BLUE], ada: ['character-female-d', 0x1f9d55], hoca: ['character-male-f', 0x6b4f9a],
};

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
  const names = [...new Set(Object.values(CAST).map((c) => c[0]))];
  const [city, ...models] = await Promise.all([load('city'), ...names.map(load)]);
  const lib = Object.fromEntries(names.map((n, i) => [n, models[i]]));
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
    m.scale.setScalar(1.3);
    return m;
  }
  const oldBall = makeBall(0xb8a58a, 0x5d4a37); items.eskitop = oldBall;
  const loose = group('kale'); // gevşek kalenin arkasındaki (henüz) boş yer ve kum torbaları
  const bags = [-1, 1].map((z) => { const m = mesh(new THREE.CapsuleGeometry(0.16, 0.5, 4, 12), mat(0xc9a35f), 0.95, 0.16, z, loose); m.rotation.x = Math.PI / 2; return m; });
  const cone = group('huni'); prop('construction-cone', 0.55, 0, 0, 0, cone);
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
    const [model, color] = CAST[key], src = lib[model];
    const root = new THREE.Group(), body = cloneSkinned(src.scene);
    body.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(body);
    const height = key === 'hoca' ? 2.1 : key === 'ref' ? 1.8 : 1.6;
    const s = height / (b.max.y - b.min.y);
    body.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; } });
    const torso = body.getObjectByName('torso');
    if (torso) {
      const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.205, 0.14, 4, 1, true), new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide }));
      vest.rotation.y = Math.PI / 4; vest.scale.set(1.12, 1, 0.82); vest.position.set(0, 0.245, -0.015); vest.castShadow = true;
      body.add(vest); body.updateMatrixWorld(true); torso.attach(vest);
    }
    body.scale.setScalar(s);
    root.add(body); scene.add(root);
    // Takım rengi ayak altında da okunur.
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.5, 28), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.014; root.add(disc);
    const mixer = new THREE.AnimationMixer(body);
    const acts = Object.fromEntries(src.animations.map((a) => [a.name, mixer.clipAction(a)]));
    let cur = null;
    const p = {
      root, key,
      play(name, once = false) {
        if (cur === name || !acts[name]) return;
        const next = acts[name];
        next.reset();
        next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); next.clampWhenFinished = once;
        if (cur) next.crossFadeFrom(acts[cur], 0.18, false);
        next.play(); cur = name;
      },
      update(dt) { mixer.update(dt); },
      at(x, z, face) { root.visible = true; root.position.set(x, 0, z); if (face !== undefined) root.rotation.y = face; },
      face(x, z) { root.rotation.y = Math.atan2(x - root.position.x, z - root.position.z); },
      get pos() { return root.position; },
      anim: () => cur,
    };
    p.play('idle');
    return p;
  }
  const people = Object.fromEntries(Object.keys(CAST).map((k) => [k, makePerson(k)]));
  // Kırmızı ve mavi takım yeleklerinden ayrı olarak hakemin boynunda düdük.
  mesh(new THREE.SphereGeometry(0.035, 12, 8), mat(0xc8ced8, 0.3), 0, 0.82, 0.2, people.ref.root);
  const chair = new THREE.Group(); people.ada.root.add(chair);
  for (const x of [-0.42, 0.42]) { const w = mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 24), mat(0x26304a, 0.4), x, 0.38, -0.05, chair); w.rotation.y = Math.PI / 2; const f = mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 16), mat(0x26304a), x * 0.75, 0.13, 0.42, chair); f.rotation.y = Math.PI / 2; }
  box(0.66, 0.07, 0.5, 0x3d4d75, 0, 0.46, -0.02, chair); box(0.66, 0.5, 0.07, 0x3d4d75, 0, 0.75, -0.3, chair);

  const balls = { play: makeBall(0xffffff, 0x1c2540), extra: makeBall(0xffa62b, 0x7a3b08), behind: makeBall(0xffa62b, 0x7a3b08) };

  // ——— ilk yardım nesneleri (Deniz'in ayağında) ———
  const aid = { cold: new THREE.Group(), wrap: new THREE.Group(), raise: new THREE.Group() };
  Object.values(aid).forEach((g) => scene.add(g));
  box(0.3, 0.16, 0.34, 0xf4f1e8, 0, 0, 0, aid.cold); box(0.32, 0.07, 0.2, 0x58b7e8, 0, 0.09, 0, aid.cold);
  for (let i = 0; i < 4; i++) { const t = mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 20), mat(0xf7e9d2), 0, 0, -0.12 + i * 0.075, aid.wrap); t.scale.set(1, 1, 1.4); }
  box(0.6, 0.2, 0.42, 0x8d6cc4, 0, 0, 0, aid.raise);

  // Zemindeki seçim halkaları
  const ringMat = new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  const rings = Array.from({ length: 6 }, () => { const r = flat(new THREE.RingGeometry(0.62, 0.8, 36), ringMat, 0, 0.02, 0); r.visible = false; return r; });

  // ——— sahne kurguları ———
  const P = V(1.2, 0, 0.3);
  const VIEW_AT = { v1: V(-3.2, 0, 4.4), v2: V(5.4, 0, 3.8), v3: V(1.6, 0, -4.9) };
  const viewPos = (clip, v) => {
    const kind = clip.views[v], k = kind === 'far' ? 2.25 : 1;
    return V(P.x + (VIEW_AT[v].x - P.x) * k, 0, P.z + (VIEW_AT[v].z - P.z) * k);
  };
  const camFor = (ref) => {
    const d = V(P.x - ref.x, 0, P.z - ref.z).normalize(), side = V(-d.z, 0, d.x);
    return V(ref.x, 2.15, ref.z).addScaledVector(d, -0.9);
  };

  const spotFor = (S) => {
    const movable = [V(-4.6, 0, 2.6), V(-1.4, 0, -3), V(3.4, 0, 2.2)];
    const f = S.flip;
    return {
      su: movable[S.place.su].clone(), canta: movable[S.place.canta].clone(), eskitop: movable[S.place.eskitop].clone(),
      kale: V(f * 9, 0, 0), huni: V(f * 9, 0, 6), bank: V(-f * 4.5, 0, -7.6),
    };
  };

  const cam = { pos: V(0, 9, 16), look: V(0, 0, 0), wantPos: V(0, 9, 16), wantLook: V(0, 0, 0), yaw: 0 };
  let shown = 0, st = null, prevStep = '', labels = [], stageT = 0, lastAid = 0, wrongT = 0, wrongKind = '', first = true;
  const resetPeople = () => { Object.values(people).forEach((p) => { p.root.visible = false; }); Object.values(balls).forEach((b) => { b.visible = false; }); Object.values(aid).forEach((g) => { g.visible = false; }); rings.forEach((r) => { r.visible = false; }); };

  // Bir oyuncuyu yeni yerine yürütür; uzaklığa göre yürür ya da durur.
  function move(p, x, z, dt, speed = 4.2, idle = 'idle', face) {
    const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz);
    p.root.visible = true;
    if (first || d < 0.04) { p.pos.set(x, 0, z); if (face) p.face(face.x, face.z); p.play(idle); return true; }
    const stepLen = Math.min(d, speed * dt);
    p.pos.x += dx / d * stepLen; p.pos.z += dz / d * stepLen;
    p.root.rotation.y = Math.atan2(dx, dz);
    p.play(speed > 3 ? 'sprint' : 'walk');
    return false;
  }
  // Klip içi hareket: konum doğrudan ana bağlıdır (geri sarılabilir).
  function actor(p, x, z, moving, faceX, faceZ, idle = 'idle') {
    p.at(x, z); p.face(faceX, faceZ); p.play(moving ? 'sprint' : idle);
  }

  const world = {
    VIEW_AT,
    setState(S) { st = S; },
    orbit(d) { cam.yaw = Math.max(-0.9, Math.min(0.9, cam.yaw + d)); },
    labels: () => labels,
    project(v) {
      const p = v.clone().project(camera), w = canvas.clientWidth, h = canvas.clientHeight;
      return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, visible: p.z < 1 };
    },
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, profile: gfx.name, moment: shown }),
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h);
      camera.fov = camera.aspect < 1.4 ? 58 : 42; camera.updateProjectionMatrix();
    },
    frame(dt, t, playing) {
      if (!st) return;
      const S = st, task = window.GAME_RULES.TASKS[S.ti];
      const key = `${S.step === 'intro' ? 'intro' : task}:${S.ci}:${S.records.length}`;
      if (key !== prevStep) { prevStep = key; first = true; cam.yaw = 0; shown = S.moment; stageT = 0; lastAid = S.aid.length; resetPeople(); }
      stageT += dt;
      // Gösterilen an, kural anına yumuşakça yaklaşır.
      if (first || S.moment < shown) shown = S.moment; else shown = Math.min(S.moment, shown + dt / (playing || 0.45));
      const m = shown, moving = Math.abs(S.moment - shown) > 0.01;
      labels = [];
      const { ref } = people;
      goals[-1].rotation.z = 0; goals[1].rotation.z = 0;
      water.visible = bag.visible = oldBall.visible = false; bags.forEach((b) => { b.visible = false; });
      const spots = spotFor(S);
      cone.position.copy(spots.huni); bench.position.copy(spots.bank); loose.position.copy(spots.kale); loose.scale.x = S.flip;
      cone.visible = bench.visible = true;

      if (S.step === 'intro' || task === 'T1') {
        const done = (id) => S.resolved.includes(id);
        const sweep = V(spots.su.x, 0, spots.su.z);
        water.position.copy(sweep); water.visible = !done('su');
        bag.position.set(spots.canta.x, 0, done('canta') ? 6.9 : spots.canta.z); bag.visible = true;
        oldBall.position.set(done('eskitop') ? 7.1 : spots.eskitop.x, 0.22, done('eskitop') ? -7 : spots.eskitop.z); oldBall.visible = true;
        bags.forEach((b) => { b.visible = done('kale'); });
        const wob = done('kale') ? 0 : Math.sin(t * 2.4) * 0.035;
        goals[S.flip].rotation.z = wob;
        let target = V(0, 0, 4.2), at = V(0, 0, 0);
        if (S.sel) { const sp = spots[S.sel]; at = sp; target = V(sp.x + (sp.x > 0 ? -1.6 : 1.6), 0, sp.z < -6 ? sp.z + 1.6 : sp.z > 5 ? sp.z - 1.2 : sp.z + 0.3); if (S.sel === 'kale') target.set(sp.x - S.flip * 1.9, 0, 0.8); }
        const there = move(ref, target.x, target.z, dt, 5, S.step === 'judge' ? 'interact-right' : 'idle', S.sel ? at : V(0, 0, 10));
        if (there && S.step === 'kickoff') ref.play('holding-right');
        move(people.ada, 6.9, -7.1, dt, 1, 'wheelchair-sit', V(0, 0, 0));
        [['deniz', -2.4, -7.2], ['mert', -1.2, -7.4], ['ece', 0, -7.2], ['can', 1.2, -7.4], ['ali', 2.4, -7.2], ['sude', -3.6, -7.4]].forEach(([k, x, z], i) => move(people[k], x, z, dt, 2, i % 3 === 1 ? 'emote-yes' : 'idle', V(x, 0, 6)));
        if (S.sel) { cam.wantLook.set(at.x, 0.3, at.z); cam.wantPos.set(at.x * 0.72, 4.6, at.z + 6.4); }
        else { cam.wantLook.set(0, 0, -1.9); cam.wantPos.set(0, 9, 16.2); }
        if (S.step === 'walk' || S.step === 'judge') {
          window.GAME_RULES.ITEMS.forEach((it, i) => {
            if (done(it.id)) return;
            const sp = spots[it.id];
            rings[i].visible = true; rings[i].position.set(sp.x, 0.02, sp.z); rings[i].scale.setScalar(1 + Math.sin(t * 3 + i) * 0.06);
            labels.push({ action: `go-${it.id}`, at: V(sp.x, it.id === 'kale' ? 2.5 : 1.35, sp.z), hidden: S.sel === it.id });
          });
        }
      } else if (task === 'T2') {
        const e = S.ball.enter, sd = S.ball.side, hit = e + 4;
        const stopped = S.step === 'result';
        const mm = stopped ? S.call : m;
        // Mert topu sürerek yan çizgiye doğru koşar; Ece önünü kapatır.
        const k = ramp(mm, 0, hit), mx = lerp(-6, -0.6, k), mz = lerp(-sd * 1.2, sd * 1.2, k);
        const fell = mm > hit;
        actor(people.mert, mx, mz, moving && !fell, mx + 3, mz + sd, 'idle'); if (fell) people.mert.play('fall', true);
        balls.play.visible = true; balls.play.position.set(mx + 0.55, 0.22 + Math.abs(Math.sin(mm * 4)) * 0.05, mz + sd * 0.15);
        actor(people.ece, lerp(5, 2.4, ramp(mm, 0, 11)), lerp(sd * 3, sd * 0.6, ramp(mm, 0, 11)), moving, mx, mz);
        actor(people.can, lerp(3, 4.6, ramp(mm, 0, 11)), lerp(-sd * 3.5, -sd * 2.4, ramp(mm, 0, 11)), moving, mx, mz);
        actor(people.deniz, lerp(-4, 1, ramp(mm, 0, 11)), lerp(-sd * 4, -sd * 3, ramp(mm, 0, 11)), moving, mx, mz);
        actor(people.ali, -6.5, sd * 7.6, false, 0, 0, 'emote-no');
        // Birinci yabancı top kalenin arkasından, sahanın dışından geçer.
        balls.behind.visible = mm >= 0.5 && mm < 6.5; balls.behind.position.set(10.6, 0.22, lerp(-5.5, 5.5, ramp(mm, 0.5, 5.5))); balls.behind.rotation.x = mm * 3;
        const ez = sd * (6 + (e - mm) * 1.2);
        balls.extra.visible = mm >= e - 3; balls.extra.position.set(mx + 0.9 + (mm < hit ? (hit - mm) * 0.12 : 0.1), 0.22, mm < hit ? ez : sd * 1.25); balls.extra.rotation.x = -sd * mm * 3;
        move(people.ada, 6.9, -7.1, 0, 1, 'wheelchair-sit', V(0, 0, 0));
        ref.at(1.6, -sd * 2.2); ref.face(mx, mz); ref.play(stopped ? 'holding-right' : 'idle');
        cam.wantLook.set(1.2, 0, sd * 0.4); cam.wantPos.set(3.5, 7.4, -sd * 12);
      } else if (task === 'T3') {
        const c = S.clips[S.ci], victim = c.team === 'kirmizi' ? ['mert', 'ali'] : ['ece', 'can'], other = c.team === 'kirmizi' ? ['sude', 'can'] : ['ali', 'deniz'];
        const a = people[victim[0]], d = people[other[0]], sd = c.side;
        const contact = 6;
        // Topu süren x ekseninde gelir; savunmacı yandan yaklaşır.
        const ax = lerp(-4.6, P.x - (c.foul ? 0.15 : 0.75), ramp(m, 0, contact)) + (c.foul ? ramp(m, contact, 7) * 0.45 : ramp(m, contact, 11) * 3.2);
        const az = P.z - (c.foul ? 0 : ramp(m, contact, 9) * sd * 0.8);
        const dz = lerp(sd * 4.4, P.z + sd * (c.foul ? 0.42 : 1.15), ramp(m, 1.5, contact));
        const dx = P.x + (c.foul ? 0.05 : 0.35);
        actor(a, ax, az, moving && !(c.foul && m > contact), ax + 3, az);
        if (c.foul && m > contact + 0.15) a.play('fall', true);
        actor(d, dx, dz, moving && m < contact, dx, P.z - sd * 2);
        if (m >= contact - 0.4 && m < contact + 2.5) d.play('attack-kick-right', true);
        balls.play.visible = true;
        if (m <= contact) balls.play.position.set(ax + 0.6, 0.22, az);
        else if (c.foul) balls.play.position.set(ax + 0.6 + ramp(m, contact, 8) * 0.25, 0.22, az);
        else balls.play.position.set(lerp(P.x - 0.15, P.x + 2.4, ramp(m, contact, 10)), 0.22, lerp(P.z, P.z - sd * 3.6, ramp(m, contact, 10)));
        balls.play.rotation.z = -m * 2.4;
        move(people.ada, 6.9, -7.1, 0, 1, 'wheelchair-sit', V(0, 0, 0));
        const choosing = S.step === 'spot';
        const where = S.view ? viewPos(c, S.view) : V(-2, 0, 8.4);
        // Kapalı noktanın önünde iki oyuncu durur: görüş gerçekten kapanır.
        const blockedKey = Object.keys(c.views).find((v) => c.views[v] === 'blocked');
        const bref = viewPos(c, blockedKey), bc = camFor(bref);
        const dir = V(P.x - bc.x, 0, P.z - bc.z).normalize(), perp = V(-dir.z, 0, dir.x);
        const stand = V(bc.x, 0, bc.z).addScaledVector(dir, Math.hypot(P.x - bc.x, P.z - bc.z) * 0.56);
        ['sude', 'can', 'ali', 'deniz'].filter((k) => k !== other[0] && k !== victim[0]).slice(0, 2).forEach((k, i) => {
          const q = stand.clone().addScaledVector(perp, i ? 0.42 : -0.34).addScaledVector(dir, i * 0.3);
          actor(people[k], q.x, q.z, false, P.x, P.z, 'idle');
        });
        if (choosing) {
          move(ref, -2, 8.2, dt, 6, 'idle', P);
          ['v1', 'v2', 'v3'].forEach((v, i) => { const q = viewPos(c, v); rings[i].visible = true; rings[i].position.set(q.x, 0.02, q.z); labels.push({ action: `view-${v}`, at: V(q.x, 0.9, q.z) }); });
          rings[3].visible = true; rings[3].position.set(P.x, 0.02, P.z);
          cam.wantLook.set(P.x - 0.5, 0, P.z + 0.6); cam.wantPos.set(P.x - 0.5, 17, 13);
        } else {
          const there = move(ref, where.x, where.z, dt, 9, 'idle', P);
          if (there) { ref.face(P.x, P.z); if (S.step === 'signal') ref.play('interact-right'); }
          if (S.step === 'result') {
            if (S.choice === 'devam') ref.play('holding-both');
            else { const goalX = S.choice === 'kirmizi' ? 9 : -9; ref.face(goalX, ref.pos.z); ref.play('holding-right'); }
          }
          const cp = camFor(where);
          // İzlerken hakemin gözündeyiz (kendi gövdesi görünmez); işaret verirken geriden bakarız.
          if (S.step === 'clip') { ref.root.visible = false; cam.wantLook.set(P.x, 0.45, P.z); cam.wantPos.copy(cp); }
          else {
            const d = V(P.x - where.x, 0, P.z - where.z).normalize(), side = V(-d.z, 0, d.x);
            cam.wantLook.set(where.x + d.x * 1.3, 0.8, where.z + d.z * 1.3);
            cam.wantPos.set(where.x, 3.6, where.z).addScaledVector(d, -3.6).addScaledVector(side, 2.6);
          }
        }
      } else {
        const D = V(1.4, 0, 1.2), has = (k) => S.aid.includes(k);
        const fallK = Math.min(1, stageT / 1.1);
        if (fallK < 1 && !S.aid.length) { people.deniz.at(lerp(-1.6, D.x, fallK), D.z, Math.PI / 2); people.deniz.play(fallK > 0.55 ? 'fall' : 'sprint', fallK > 0.55); }
        else { people.deniz.at(D.x, D.z, 0.35); people.deniz.play(wrongKind === 'lift' && wrongT > 0 ? 'idle' : 'sit', true); }
        if (wrongKind === 'lift' && wrongT > 0) people.deniz.root.position.y = 0;
        const fwd = V(Math.sin(0.35), 0, Math.cos(0.35));
        const ankle = D.clone().addScaledVector(fwd, 0.62); ankle.y = has('raise') ? 0.42 : 0.2;
        aid.raise.visible = has('raise'); aid.raise.position.set(ankle.x, 0.13, ankle.z); aid.raise.rotation.y = 0.35;
        aid.wrap.visible = has('wrap'); aid.wrap.position.copy(ankle); aid.wrap.rotation.y = 0.35;
        aid.cold.visible = has('cold') && !has('wrap'); aid.cold.position.set(ankle.x, ankle.y + 0.08, ankle.z); aid.cold.rotation.y = 0.35;
        if (has('wrap')) { aid.cold.visible = true; aid.cold.position.y = ankle.y + 0.2; }
        const back = has('space');
        [['mert', -0.9, -0.5, -4.2, -2.4], ['ece', 0.2, -1.4, -1.6, -4], ['can', 2.7, -0.4, 5.4, -2.2], ['ali', -0.6, 2.3, -3.6, 3.8], ['sude', 2.9, 1.9, 5.8, 3.4]].forEach(([k, x, z, bx, bz]) => {
          const running = !has('whistle');
          if (running) { const a = stageT * 0.9 + x * 2; move(people[k], D.x + Math.cos(a) * 4.6, D.z + Math.sin(a) * 3.2, dt, 4.2, 'idle', D); }
          else move(people[k], back ? bx : x, back ? bz : z, dt, 3.5, 'idle', D);
        });
        const near = has('ask') ? V(D.x + 1.1, 0, D.z + 0.35) : V(D.x + 2.6, 0, D.z + 1.6);
        const there = move(ref, near.x, near.z, dt, 4, has('ask') ? 'crouch' : has('whistle') ? 'holding-right' : 'idle', D);
        if (there) ref.face(D.x, D.z);
        if (has('teacher')) move(people.hoca, D.x - 1.3, D.z + 0.2, dt, 3.6, 'idle', D); else { people.hoca.at(-6, 3); people.hoca.root.visible = false; }
        move(people.ada, has('cold') ? D.x + 0.4 : 6.9, has('cold') ? D.z - 1.5 : -7.1, dt, 4, 'wheelchair-sit', D);
        people.ada.play('wheelchair-sit');
        balls.play.visible = true; balls.play.position.set(-1.8, 0.22, D.z + 1.1);
        cam.wantLook.set(D.x + 0.3, 0.35, D.z); cam.wantPos.set(D.x + 1.2, 4.6, D.z + 6.4);
      }
      if (lastAid !== S.aid.length) lastAid = S.aid.length;
      wrongT = Math.max(0, wrongT - dt);

      // Kamera: ekran oranı darsa biraz geri çekilir; çocuk sola/sağa bakabilir.
      const want = cam.wantPos.clone().sub(cam.wantLook);
      if (camera.aspect < 2) want.multiplyScalar(Math.min(1.5, Math.max(1, 1.9 / camera.aspect)));
      else if (camera.aspect > 2.6) want.multiplyScalar(1.08);
      want.applyAxisAngle(V(0, 1, 0), cam.yaw).add(cam.wantLook);
      const k = first || reducedMotion ? 1 : 1 - Math.exp(-dt * 3.4);
      cam.pos.lerp(want, k); cam.look.lerp(cam.wantLook, k);
      camera.position.copy(cam.pos); camera.lookAt(cam.look);
      Object.values(people).forEach((p) => { if (p.root.visible) p.update(first ? 1 : dt * (task === 'T2' || task === 'T3' ? (moving || S.step === 'spot' || m > 0 && p.anim() === 'idle' ? 1 : p.anim() === 'idle' ? 1 : 0.25) : 1)); });
      first = false;
      // Ad etiketleri
      if (task === 'T4' && S.step !== 'intro') labels.push({ name: 'Deniz', at: V(people.deniz.pos.x, 1.75, people.deniz.pos.z) });
      if (ref.root.visible && S.step !== 'intro' && !S.done) labels.push({ name: 'ref', at: V(ref.pos.x, 2.2, ref.pos.z) });
      renderer.render(scene, camera);
    },
    wrong(kind) { wrongKind = kind; wrongT = 1.6; },
  };
  return world;
}
