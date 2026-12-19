// Faktör Fabrikası — 3D görünüm (Three.js r187, upstream game-anything 6f511d4 modes/guided/starters/3d paketinden kopya).
// YALNIZ GÖRÜNÜM: rules.js'i okumaz/değiştirmez. main.js sahne modelini (sceneOf) verir: sipariş sayısı, palet ızgarası
// (satır × sütun), kalan sandıklar, Çarpan Duvarı çiftleri. Matematik doğruluğu: her sandık bir kutu; satır×sütun ve kalan
// modeldeki sayılarla birebir; rakam/yazı görsele gömülmez (DOM etiketleri main.js'te).
// Dokunma: pres düğmesi → raycast → aynı DOM data-ga-action düğmesi (onTap).
import * as THREE from './assets/three/three.module.js';

const CELL = 0.46; // sandık aralığı (birim)
const BOX = 0.4; // sandık kenarı
const MAXC = 160; // en çok sandık (içerikte en büyük sipariş 144)

function loadTex(url) {
  return new Promise((res) => new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null)));
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function drawCrate(g, w, h) {
  g.fillStyle = '#d9a566'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c48a4a'; for (let i = 1; i < 4; i++) g.fillRect(0, (h * i) / 4 - 3, w, 6);
  g.strokeStyle = '#8a5a2b'; g.lineWidth = w * 0.1; g.strokeRect(w * 0.05, h * 0.05, w * 0.9, h * 0.9);
}

export async function createView3D(opts) {
  const { canvas, reduced, fast, onTap, onLost, quality: forced, assetBase = 'assets/ff3d/' } = opts;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch { return null; }
  if (!renderer.getContext()) return null;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const TIERS = ['high', 'mid', 'low'];
  let tier = TIERS.includes(forced) ? forced : 'high';
  const dprFor = () => Math.min(window.devicePixelRatio || 1, tier === 'high' ? 2 : tier === 'mid' ? 1.5 : 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#cfe3ea');
  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#4a5a66', 1.6));
  const key = new THREE.DirectionalLight('#ffe8c8', 2.0); key.position.set(-6, 10, 7); scene.add(key);

  const [gBack, gFloor, gCrate] = await Promise.all(['backdrop-factory.webp', 'floor-factory.webp', 'crate-wood.webp'].map((f) => loadTex(assetBase + f)));
  const crateTex = gCrate || canvasTex(256, 256, drawCrate);
  const floorTex = gFloor || canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa3a6'; g.fillRect(0, 0, w, h); g.fillStyle = '#8c9598'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(6, 4);
  const lam = (o) => new THREE.MeshLambertMaterial(o);
  const M = {
    floor: lam({ map: floorTex }), pallet: lam({ color: '#b9824a' }), palletEdge: lam({ color: '#7d5230' }),
    steel: lam({ color: '#1f7a8c' }), navy: lam({ color: '#13293d' }), amber: lam({ color: '#f2a541' }),
    belt: lam({ color: '#5b6b7a' }), stripe: lam({ color: '#45525f' }), bin: lam({ color: '#e4572e' }),
    ghost: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false }),
    shadow: new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.18, depthWrite: false }),
  };
  const crateMat = lam({ map: crateTex });
  const remMat = lam({ map: crateTex, color: '#ffb08a', emissive: '#5a1a00', emissiveIntensity: 0.25 });

  // --- set: zemin, arka duvar (üretilmiş görsel varsa), pres, bant, kalan kovası
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), M.floor); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  let backdrop = null;
  if (gBack) {
    backdrop = new THREE.Mesh(new THREE.PlaneGeometry(30, 15), new THREE.MeshBasicMaterial({ map: gBack, toneMapped: false }));
    backdrop.position.set(0, 5.4, -6.5); scene.add(backdrop);
  } else {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), lam({ color: '#a9c6cf' })); wall.position.set(0, 8, -9); scene.add(wall);
    for (let i = -3; i <= 3; i++) { const beam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 16, 0.4), M.steel); beam.position.set(i * 5, 8, -8.7); scene.add(beam); }
  }
  // palet tablası (boyutu ızgaraya göre ayarlanır)
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(1, 0.18, 1), M.pallet); pallet.position.y = 0.09; scene.add(pallet);
  // pres: iki sütun + üst kiriş + düğme
  const press = new THREE.Group(); scene.add(press);
  const colL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.8, 0.28), M.steel), colR = colL.clone();
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1, 0.4, 0.5), M.navy);
  press.add(colL, colR, beam);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.3, 20), M.amber);
  const btnBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.0), M.navy);
  btn.userData.action = 'press'; scene.add(btnBase, btn);
  // bant + kalan kovası (sağda)
  const belt = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 0.7), M.belt); scene.add(belt);
  const bin = new THREE.Group(); scene.add(bin);
  const binFloor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 2.2), M.bin); bin.add(binFloor);
  for (const [x, z, w, d] of [[-1.05, 0, 0.1, 2.2], [1.05, 0, 0.1, 2.2], [0, -1.05, 2.2, 0.1], [0, 1.05, 2.2, 0.1]]) {
    const wl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, d), M.bin); wl.position.set(x, 0.35, z); bin.add(wl);
  }
  // sandıklar (instanced): palet ızgarası + kalan + yığın
  const crateGeo = new THREE.BoxGeometry(BOX, BOX, BOX);
  const crates = new THREE.InstancedMesh(crateGeo, crateMat, MAXC); crates.count = 0; scene.add(crates);
  const rems = new THREE.InstancedMesh(crateGeo, remMat, MAXC); rems.count = 0; scene.add(rems);
  const ghosts = new THREE.InstancedMesh(new THREE.BoxGeometry(BOX, 0.04, BOX), M.ghost, MAXC); ghosts.count = 0; scene.add(ghosts);
  const dummy = new THREE.Object3D();

  let W = 1, H = 1, box = { x: 0, y: 0, w: 1, h: 1 };
  let model = null; let anim = null; let alive = true;
  const layout = { cx: 0, pw: 4, pd: 3, binX: 5 };

  function setLayout(m) {
    const g = m.grid;
    const rows = g ? g.rows : 1, cols = g ? g.cols : Math.min(m.n || 1, 12);
    const pw = Math.max(2.4, cols * CELL + 0.4), pd = Math.max(1.6, rows * CELL + 0.4);
    layout.pw = pw; layout.pd = pd; layout.cx = -1.6;
    pallet.scale.set(pw, 1, pd); pallet.position.set(layout.cx, 0.09, 0);
    colL.position.set(layout.cx - pw / 2 - 0.3, 1.4, -pd / 2 - 0.3); colR.position.set(layout.cx + pw / 2 + 0.3, 1.4, -pd / 2 - 0.3);
    beam.scale.set(pw + 0.9, 1, 1); beam.position.set(layout.cx, 2.8, -pd / 2 - 0.3);
    layout.binX = layout.cx + pw / 2 + 2.6;
    belt.position.set(layout.binX - 1.45, 0.13, 1.2); bin.position.set(layout.binX, 0, -0.3);
    btnBase.position.set(layout.cx - pw / 2 - 1.6, 0.55, pd / 2 + 0.6); btn.position.set(layout.cx - pw / 2 - 1.6, 1.25, pd / 2 + 0.6);
    fit();
  }
  function fit() {
    // kamerayı sahneyi (palet+pres+kova) kutuya sığdıracak şekilde geri çek
    const spanX = (layout.binX + 1.6) - (layout.cx - layout.pw / 2 - 2.6);
    const spanZ = Math.max(layout.pd, 2.2) + 3.6;
    // görünür yükseklik H px'i kaplar; sahne yalnız kutuya (box) sığmalı
    const ext = Math.max((spanX * 1.02 * H) / Math.max(1, box.w), (Math.max(spanZ, 4.2) * 1.15 * H) / Math.max(1, box.h));
    const dist = (ext / 2) / Math.tan((cam.fov * Math.PI) / 360);
    const midX = ((layout.binX + 1.6) + (layout.cx - layout.pw / 2 - 2.6)) / 2;
    cam.position.set(midX, dist * 0.5, dist * 0.87);
    cam.lookAt(midX, 0.9, -0.6);
    // ekran kutusu: kameranın görüntü merkezini kutu merkezine kaydır
    cam.aspect = W / H;
    cam.setViewOffset(W, H, -(box.x + box.w / 2 - W / 2), -(box.y + box.h / 2 - H / 2), W, H);
    cam.updateProjectionMatrix();
  }
  function resize(b, w, h) {
    box = b; W = w; H = h;
    renderer.setPixelRatio(dprFor()); renderer.setSize(W, H, false);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    fit();
  }
  const sig = (m) => JSON.stringify([m.n, m.grid, m.pile, m.preview]);
  let lastSig = '';
  function update(m) {
    model = m;
    const s = sig(m);
    if (s === lastSig) return; lastSig = s;
    setLayout(m);
    const placed = [];
    const g = m.grid;
    const x0 = layout.cx - ((g ? g.cols : 1) - 1) * CELL / 2, z0 = -((g ? g.rows : 1) - 1) * CELL / 2;
    let nCr = 0, nRem = 0, nGh = 0;
    if (g) {
      const fill = Math.min(g.rows * g.cols, g.filled ?? g.rows * g.cols);
      for (let k = 0; k < g.rows * g.cols && k < MAXC; k++) {
        const r = Math.floor(k / g.cols), c = k % g.cols;
        if (k < fill) { placed.push({ mesh: crates, i: nCr++, x: x0 + c * CELL, z: z0 + r * CELL, y: 0.18 + BOX / 2, d: k }); }
        else { dummy.position.set(x0 + c * CELL, 0.2, z0 + r * CELL); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); ghosts.setMatrixAt(nGh++, dummy.matrix); }
      }
      for (let k = 0; k < (g.rem || 0) && k < MAXC; k++) {
        const c = k % 4, r = Math.floor(k / 4) % 4, lv = Math.floor(k / 16);
        placed.push({ mesh: rems, i: nRem++, x: layout.binX - 0.69 + c * CELL, z: -0.3 - 0.69 + r * CELL, y: 0.12 + BOX / 2 + lv * BOX, d: fill + k });
      }
    } else if (m.pile) {
      // düzensiz yığın: sipariş henüz dizilmedi (sayı gizlenmez ama dikdörtgen ipucu yok)
      let seed = m.pile * 97;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let k = 0; k < Math.min(m.pile, MAXC); k++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * Math.min(2.2, 0.5 + Math.sqrt(m.pile) * 0.16);
        placed.push({ mesh: crates, i: nCr++, x: layout.cx + Math.cos(a) * rr, z: Math.sin(a) * rr * 0.7, y: 0.18 + BOX / 2 + (k % 3 === 2 ? BOX : 0), d: k, rot: rnd() * 0.8 });
      }
    }
    crates.count = nCr; rems.count = nRem; ghosts.count = nGh;
    ghosts.instanceMatrix.needsUpdate = true;
    const animate = !reduced.matches && !fast && placed.length <= MAXC;
    anim = { start: performance.now(), placed, animate };
    place(performance.now());
  }
  function place(now) {
    if (!anim) return;
    let busy = false;
    for (const p of anim.placed) {
      let y = p.y;
      if (anim.animate) {
        const t = Math.min(1, Math.max(0, (now - anim.start - p.d * 18) / 260));
        if (t < 1) busy = true;
        y = p.y + (1 - t * t) * 2.2;
      }
      dummy.position.set(p.x, y, p.z); dummy.rotation.set(0, p.rot || 0, 0); dummy.updateMatrix();
      p.mesh.setMatrixAt(p.i, dummy.matrix);
    }
    crates.instanceMatrix.needsUpdate = true; rems.instanceMatrix.needsUpdate = true;
    if (!busy) anim = null;
  }

  // --- dokunma: raycast → pres düğmesi
  const ray = new THREE.Raycaster();
  function pick(x, y) {
    const v = new THREE.Vector2((x / W) * 2 - 1, -(y / H) * 2 + 1);
    ray.setFromCamera(v, cam);
    const hit = ray.intersectObjects([btn, btnBase], false)[0];
    return hit ? 'press' : null;
  }
  canvas.addEventListener('pointerup', (e) => { const id = pick(e.offsetX, e.offsetY); if (id) onTap(id); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); alive = false; onLost(); });

  // --- çerçeve + kalite kademesi
  let last = 0, acc = 0, frames = 0;
  function frame(now) {
    if (!alive) return;
    const dt = last ? (now - last) / 1000 : 0; last = now;
    if (tier === 'low' && dt < 1 / 32 && !anim) return;
    place(now);
    btn.visible = btnBase.visible = !!(model && model.pressable);
    if (btn.visible && !reduced.matches) btn.position.y = 1.25 + Math.sin(now / 300) * 0.04;
    renderer.render(scene, cam);
    acc += dt; frames += 1;
    if (acc >= 2) {
      const fps = frames / acc; acc = 0; frames = 0;
      if (!TIERS.includes(forced) && fps < 45 && tier !== 'low') {
        tier = TIERS[TIERS.indexOf(tier) + 1]; renderer.setPixelRatio(dprFor()); renderer.setSize(W, H, false);
        document.documentElement.dataset.quality = tier;
      }
    }
  }
  const project = (v) => { const p = v.clone().project(cam); return { x: (p.x + 1) * W / 2, y: (1 - p.y) * H / 2 }; };
  document.documentElement.dataset.quality = tier;
  return {
    resize, update, frame, pick,
    /** ekran noktaları (DOM etiketleri için): palet üstü, kova üstü */
    anchors: () => ({
      pallet: project(new THREE.Vector3(layout.cx, 0.2, -layout.pd / 2 - 0.1)),
      palletFront: project(new THREE.Vector3(layout.cx, 0.2, layout.pd / 2 + 0.2)),
      bin: project(new THREE.Vector3(layout.binX, 0.9, -0.3)),
    }),
    pointFor: (id) => (id === 'press' && btn.visible ? project(btn.position.clone().add(new THREE.Vector3(0, 0.15, 0))) : null),
    tier: () => tier,
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, textures: renderer.info.memory.textures, tier, dpr: renderer.getPixelRatio(), crates: crates.count, rem: rems.count, generated: { backdrop: !!gBack, floor: !!gFloor, crate: !!gCrate } }),
    dispose() { alive = false; renderer.dispose(); },
  };
}
