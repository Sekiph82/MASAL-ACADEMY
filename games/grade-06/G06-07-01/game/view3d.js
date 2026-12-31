// Buluş Atölyesi — tezgâhın 3D görünümü (Three.js r187, paket içi; CDN yok). YALNIZ GÖRÜNÜM: kural bilmez.
// Yerleşimi DOM belirler; kamera ortografik ve bir dünya birimi = bir CSS pikseli olduğundan her parça
// kendi DOM hücresinin tam üstünde durur. Dokunma DOM düğmelerindedir (data-ga-action), tuval dokunmayı geçirir.
import * as THREE from './assets/three/three.module.js';

const TILT = (52 * Math.PI) / 180;
const BASE = { govde: '#c98a4b', algilayici: '#2f9e8f', beyin: '#3b4252', guc: '#d9a520', baglanti: '#4a7bd0', hafiza: '#8a63b8', cikti: '#d9644a', cikti2: '#c9523a' };

const mats = new Map();
function mat(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.08, ...extra }));
  return mats.get(key);
}
const metal = (c = '#cfd6dd') => mat(c, { roughness: 0.3, metalness: 0.75 });
const glow = (c) => mat(c, { emissive: c, emissiveIntensity: 0.55 });
const glass = (c, o = 0.45) => mat(c, { transparent: true, opacity: o, roughness: 0.1 });

function mesh(geo, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent?.add(m);
  return m;
}
// Köşeleri yuvarlatılmış, pahlı levha; y ekseninde yükselir, tabanı y=0.
function slabGeo(w, d, h, r = 6, bevel = 2) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.5, h - 2 * bevel), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}
const slab = (p, color, w, d, h, x = 0, y = 0, z = 0, r) => mesh(slabGeo(w, d, h, r), typeof color === 'string' ? mat(color) : color, x, y, z, p);
const cyl = (p, color, r, h, x = 0, y = 0, z = 0, rt = r) => mesh(new THREE.CylinderGeometry(rt, r, h, 24), typeof color === 'string' ? mat(color) : color, x, y + h / 2, z, p);
const ball = (p, color, r, x, y, z) => mesh(new THREE.SphereGeometry(r, 24, 16), typeof color === 'string' ? mat(color) : color, x, y, z, p);
const ring = (p, color, R, t, x, y, z, rx = 0, ry = 0, arc = Math.PI * 2) => { const m = mesh(new THREE.TorusGeometry(R, t, 10, 36, arc), typeof color === 'string' ? mat(color) : color, x, y, z, p); m.rotation.set(rx, ry, 0); return m; };
const bar = (p, color, a, b, t = 2.5) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
  const m = mesh(new THREE.CylinderGeometry(t, t, d.length(), 10), typeof color === 'string' ? mat(color) : color, 0, 0, 0, p);
  m.position.copy(va).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
};
const pins = (p, y = 12) => { for (const sx of [-1, 1]) for (let i = -2; i <= 2; i++) slab(p, metal('#e3c466'), 9, 5, 3, sx * 30, y - 2, i * 10, 1); };

// Her modül 100×100 birimlik bir tabanın üstünde çizilir.
const BUILD = {
  kutu(g) { slab(g, '#e7b86f', 72, 56, 10); for (const [x, w, d, z] of [[0, 72, 6, -25], [0, 72, 6, 25], [-33, 6, 56, 0], [33, 6, 56, 0]]) slab(g, '#c8914f', w, d, 30, x, 10, z, 2); },
  bileklik(g) { ring(g, '#3f7a6a', 30, 8, 0, 34, 0, 0, Math.PI / 2 - 0.5); slab(g, '#22332f', 30, 16, 18, 0, 46, 24); slab(g, glow('#8ee6c8'), 20, 9, 4, 0, 64, 24, 2); },
  gozluk(g) { for (const sx of [-1, 1]) { ring(g, '#33415c', 18, 4, sx * 21, 36, 10); mesh(new THREE.CircleGeometry(17, 32), glass('#9fd8ff', 0.4), sx * 21, 36, 10, g); bar(g, '#33415c', [sx * 39, 36, 10], [sx * 41, 34, -34], 3.5); } bar(g, '#33415c', [-4, 40, 10], [4, 40, 10], 3.5); },
  baslik(g) { slab(g, '#2c3140', 70, 36, 40, 0, 16, 4, 12); slab(g, '#4a5166', 54, 6, 24, 0, 24, 23); ring(g, '#7b84a0', 34, 5, 0, 40, -10, -Math.PI / 2, 0, Math.PI); },
  tasma(g) { ring(g, '#9b3f3a', 32, 9, 0, 34, 0, 0.35); ball(g, metal('#e8c15a'), 13, 0, 8, 34); slab(g, '#5e2a28', 22, 12, 12, 0, 44, 30); },
  nem(g) { for (const sx of [-1, 1]) { slab(g, metal(), 9, 9, 42, sx * 14, 12, 6, 2); mesh(new THREE.ConeGeometry(6, 10, 4), metal('#aab4bd'), sx * 14, 56, 6, g); } slab(g, '#1f6f64', 46, 20, 12, 0, 12, -14); mesh(new THREE.ConeGeometry(9, 14, 20), glow('#4fc4ff'), 0, 42, -18, g); ball(g, glow('#4fc4ff'), 9, 0, 33, -18); },
  isi(g) { cyl(g, glass('#ffffff', 0.55), 8, 46, 0, 18, 0); cyl(g, '#e3463c', 4, 32, 0, 18, 0); ball(g, '#e3463c', 14, 0, 20, 0); for (let i = 0; i < 4; i++) slab(g, '#f4f1e6', 12, 3, 3, 14, 30 + i * 8, 0, 1); },
  isik(g) { cyl(g, '#e9e2cc', 26, 10, 0, 12, 0); mesh(new THREE.SphereGeometry(21, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass('#ffe9a3', 0.7), 0, 22, 0, g); slab(g, glow('#ff9d3c'), 16, 16, 6, 0, 22, 0, 2); },
  mesafe(g) { slab(g, '#1f4e79', 72, 14, 34, 0, 12, -6, 4); for (const sx of [-1, 1]) { const c = cyl(g, metal(), 15, 16, 0, 0, 0); c.rotation.x = Math.PI / 2; c.position.set(sx * 18, 30, 7); mesh(new THREE.CircleGeometry(10, 24), mat('#20252c'), sx * 18, 30, 15.5, g); } },
  hareket(g) { ball(g, glow('#ffd34d'), 9, 0, 36, 0); ring(g, metal(), 24, 3, 0, 36, 0, Math.PI / 2.2); ring(g, '#f08a5d', 24, 3, 0, 36, 0, 0, Math.PI / 4); ring(g, '#7bd3c4', 24, 3, 0, 36, 0, 0, -Math.PI / 4); },
  ses(g) { cyl(g, '#3a3f4b', 9, 22, 0, 12, 0); const head = ball(g, metal('#aeb7c2'), 19, 0, 48, 0); head.scale.y = 1.15; for (const y of [40, 48, 56]) ring(g, '#3a3f4b', y === 48 ? 19.5 : 17, 1.6, 0, y, 0, Math.PI / 2); },
  kamera(g) { slab(g, '#2e3240', 54, 32, 38, 0, 12, -4, 8); const c = cyl(g, metal('#59616f'), 17, 16, 0, 0, 0); c.rotation.x = Math.PI / 2; c.position.set(0, 31, 16); mesh(new THREE.CircleGeometry(12, 28), mat('#0e1b33', { roughness: 0.05 }), 0, 31, 24.5, g); ball(g, '#bfe6ff', 3.5, 5, 36, 25); slab(g, glow('#ff5a4f'), 7, 7, 4, 18, 50, -4, 2); },
  konum(g) { cyl(g, '#64708a', 7, 22, 0, 12, 0); const d = mesh(new THREE.SphereGeometry(30, 28, 12, 0, Math.PI * 2, 0, Math.PI / 3.2), mat('#e9eef5', { side: THREE.DoubleSide }), 0, 62, -6, g); d.rotation.x = Math.PI - 0.7; bar(g, metal(), [0, 36, 0], [0, 52, 14], 2); ball(g, glow('#ff6b57'), 5, 0, 54, 16); },
  kural(g) { slab(g, '#22262f', 48, 48, 14, 0, 12, 0, 5); pins(g); slab(g, '#f4f1e6', 16, 6, 3, 0, 26, 0, 1); },
  yz(g) { slab(g, '#2a1f4a', 56, 56, 16, 0, 12, 0, 8); pins(g); const pts = [[-16, -16], [14, -14], [0, 0], [-14, 14], [17, 15]]; for (const [a, b] of [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1], [3, 4]]) bar(g, glow('#b79bff'), [pts[a][0], 31, pts[a][1]], [pts[b][0], 31, pts[b][1]], 1.6); for (const [x, z] of pts) ball(g, glow('#7ff0ff'), 5.5, x, 32, z); },
  pilk(g) { cyl(g, '#e2b23a', 13, 40, 0, 12, 0); cyl(g, '#3a3f4b', 13.4, 10, 0, 12, 0); cyl(g, metal(), 5, 6, 0, 52, 0); },
  pilb(g) { for (const [x, z] of [[-18, -13], [18, -13], [-18, 16], [18, 16]]) { cyl(g, '#e2b23a', 14, 46, x, 12, z); cyl(g, '#3a3f4b', 14.4, 14, x, 12, z); cyl(g, metal(), 5, 5, x, 58, z); } slab(g, '#c0392b', 76, 66, 9, 0, 34, 2, 14).material = glass('#c0392b', 0.55); },
  gunes(g) { const panel = new THREE.Group(); panel.position.set(0, 34, 0); panel.rotation.x = 0.45; g.add(panel); slab(panel, metal(), 82, 60, 6, 0, 0, 0, 4); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) slab(panel, mat('#1d3f8f', { roughness: 0.15, metalness: 0.3 }), 17, 16, 3, -28.5 + i * 19, 6, -18 + j * 18, 2); bar(g, '#64708a', [0, 8, -16], [0, 38, -6], 4); },
  priz(g) { slab(g, '#eef0f2', 40, 30, 30, -8, 12, 0, 10); for (const z of [-7, 7]) bar(g, metal('#e3c466'), [12, 27, z], [32, 27, z], 3.5); const c = new THREE.CatmullRomCurve3([[-28, 26, 0], [-42, 24, 10], [-34, 14, 30], [0, 14, 34]].map((p) => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(c, 24, 4, 8), mat('#3a3f4b'), 0, 0, 0, g); },
  yok(g) { slab(g, '#9aa3ad', 52, 44, 8, 0, 12, 0); bar(g, '#d9483b', [-18, 24, -14], [18, 24, 14], 4); bar(g, '#d9483b', [18, 24, -14], [-18, 24, 14], 4); },
  kisa(g) { slab(g, '#26406e', 46, 30, 12, 0, 12, 8); bar(g, metal(), [0, 24, 8], [0, 44, 8], 3.5); ball(g, glow('#7fd0ff'), 6, 0, 46, 8); ring(g, glow('#7fd0ff'), 16, 2, 0, 46, 8, 0, 0, Math.PI); },
  ag(g) { slab(g, '#26406e', 46, 30, 12, -4, 12, 16); bar(g, metal(), [-16, 24, 16], [-16, 70, 16], 3.5); ball(g, glow('#ff8a5c'), 6, -16, 72, 16); ball(g, '#2e86de', 19, 14, 38, -8); for (const ry of [0, Math.PI / 2]) ring(g, '#dff1ff', 19.6, 1.4, 14, 38, -8, 0, ry); ring(g, '#dff1ff', 19.6, 1.4, 14, 38, -8, Math.PI / 2); },
  hyok(g) { slab(g, '#9aa3ad', 44, 36, 8, 0, 12, 0); bar(g, '#d9483b', [-13, 24, 0], [13, 24, 0], 4); },
  kart(g) { slab(g, '#6c4a9c', 42, 56, 9, 0, 14, 0, 6); for (let i = 0; i < 5; i++) slab(g, metal('#e3c466'), 5, 14, 3, -14 + i * 7, 23, -17, 1); slab(g, '#f4f1e6', 28, 18, 3, 0, 23, 9, 2); },
  bulut(g) { for (const [x, y, z, r] of [[-20, 36, 0, 15], [0, 46, 0, 21], [21, 36, 0, 16], [0, 32, 6, 17]]) ball(g, '#f5f9ff', r, x, y, z); bar(g, glow('#8a63b8'), [0, 34, 25], [0, 52, 22], 3); mesh(new THREE.ConeGeometry(8, 11, 14), glow('#8a63b8'), 0, 56, 21, g); },
  pompa(g) { cyl(g, '#2d7dd2', 22, 30, -10, 12, 4); cyl(g, metal(), 24, 6, -10, 42, 4); const c = new THREE.CatmullRomCurve3([[-10, 46, 4], [-4, 66, 2], [16, 66, 0], [28, 46, 0]].map((p) => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(c, 24, 6, 10), mat('#3fa66b'), 0, 0, 0, g); ball(g, glass('#4fc4ff', 0.9), 6, 30, 30, 0); },
  lamba(g) { cyl(g, '#6b7280', 15, 16, 0, 12, 0); ball(g, glow('#ffb52e'), 20, 0, 46, 0); cyl(g, metal(), 11, 6, 0, 26, 0); },
  hoparlor(g) { slab(g, '#7a4632', 52, 34, 46, 0, 12, -6, 10); const c = mesh(new THREE.CylinderGeometry(19, 8, 12, 28, 1, true), mat('#2b2f38', { side: THREE.DoubleSide }), 0, 36, 15, g); c.rotation.x = Math.PI / 2; ball(g, metal(), 6, 0, 36, 13); ring(g, metal('#e3c466'), 19, 2.5, 0, 36, 21); },
  mesaj(g) { slab(g, '#2e3240', 42, 16, 64, -6, 12, -4, 6); slab(g, glow('#8fd3ff'), 32, 3, 46, -6, 20, 5, 2); slab(g, '#ffffff', 34, 6, 22, 14, 40, 14, 3); bar(g, '#d9644a', [-1, 60, 18], [14, 49, 18], 1.8); bar(g, '#d9644a', [29, 60, 18], [14, 49, 18], 1.8); },
  ekran(g) { slab(g, '#2e3240', 72, 12, 48, 0, 18, -4, 5); slab(g, glow('#173a5e'), 62, 3, 38, 0, 23, 4, 2); for (let i = 0; i < 3; i++) slab(g, glow('#8ee6c8'), 40 - i * 8, 3, 4, -8 - i * 2, 50 - i * 10, 6, 1); cyl(g, '#64708a', 12, 8, 0, 10, -4); },
  ar(g) { ring(g, '#33415c', 24, 4.5, 0, 38, 0); mesh(new THREE.CircleGeometry(23, 36), glass('#9fd8ff', 0.35), 0, 38, 0, g); const k = mesh(new THREE.OctahedronGeometry(12), glow('#7ff0c8'), 12, 52, 10, g); k.rotation.y = 0.6; ball(g, glow('#7ff0c8'), 4, -10, 30, 6); cyl(g, '#64708a', 6, 12, 0, 8, 0); },
  vr(g) { slab(g, '#1f2330', 68, 30, 38, 0, 16, 0, 14); ball(g, '#4b3fa8', 13, -16, 36, 15).scale.z = 0.35; ball(g, '#4b3fa8', 13, 16, 36, 15).scale.z = 0.35; for (const [x, y, c] of [[-20, 40, '#ffd34d'], [-12, 32, '#ff6b9d'], [18, 40, '#7ff0c8']]) ball(g, glow(c), 3, x, y, 21); },
};

export function module3d(id, slot) {
  const g = new THREE.Group();
  if (slot !== 'govde') { slab(g, BASE[slot], 82, 74, 12, 0, 0, 0, 12); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, metal(), 3.5, 2, sx * 33, 12, sz * 29); }
  BUILD[id](g);
  return g;
}

export function create({ canvas, reduced }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    if (!renderer.getContext()) throw new Error('webgl');
  } catch { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const lights = (scene) => {
    scene.add(new THREE.HemisphereLight('#fff6e6', '#5a4636', 1.7));
    const sun = new THREE.DirectionalLight('#fff0d4', 2.1); sun.position.set(-3, 5, 3); scene.add(sun);
  };
  const scene = new THREE.Scene(); lights(scene);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000);
  camera.position.set(0, 3000 * Math.sin(TILT), 3000 * Math.cos(TILT)); camera.lookAt(0, 0, 0);
  const shadowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.22, depthWrite: false });
  const shadowGeo = new THREE.CircleGeometry(46, 32); shadowGeo.rotateX(-Math.PI / 2);
  const items = new Map();
  // Sahneden çıkan parçanın geometrisi ekran kartından silinir (malzemeler ve gölge ortaktır, kalır).
  const free = (o) => o.traverse((m) => { if (m.isMesh && m.geometry !== shadowGeo) m.geometry.dispose(); });
  let W = 1, H = 1, raf = 0, ghost = null, lost = false, ready = false;

  const place = (o, x, y) => o.position.set(x - W / 2, 0, (y - H / 2) / Math.sin(TILT));
  const draw = () => { if (!lost) renderer.render(scene, camera); };
  function tick(now) {
    raf = 0;
    let moving = false;
    for (const it of items.values()) {
      if (!it.t0) continue;
      const k = Math.min(1, (now - it.t0) / 420);
      // Yukarıdan düşer, yuvaya "tık" diye oturur.
      const drop = k < 0.7 ? (1 - (k / 0.7) ** 2) * 110 : Math.sin(((k - 0.7) / 0.3) * Math.PI) * 9;
      it.body.position.y = drop;
      it.body.rotation.y = it.yaw + (1 - k) * 0.7;
      if (k < 1) moving = true; else it.t0 = 0;
    }
    draw();
    if (moving) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  /** list: [{ key, id, slot, x, y, size, pop }] — x,y tuvale göre hücre merkezi (CSS px). */
  function sync(list, width, height) {
    W = width; H = height;
    renderer.setSize(W, H, false);
    camera.left = -W / 2; camera.right = W / 2; camera.top = H / 2; camera.bottom = -H / 2; camera.updateProjectionMatrix();
    const keep = new Set();
    for (const s of list) {
      keep.add(s.key);
      let it = items.get(s.key);
      if (!it || it.id !== s.id) {
        if (it) { scene.remove(it.root); free(it.root); }
        const root = new THREE.Group(), body = module3d(s.id, s.slot), shade = new THREE.Mesh(shadowGeo, shadowMat);
        shade.position.y = -1; root.add(shade, body); scene.add(root);
        it = { id: s.id, root, body, yaw: -0.22, t0: 0 };
        if (s.pop && ready && !reduced.matches) it.t0 = performance.now();
        body.rotation.y = it.yaw;
        items.set(s.key, it);
      }
      place(it.root, s.x, s.y + s.size * 0.2);
      it.root.scale.setScalar(s.size / 108);
    }
    for (const [k, it] of items) if (!keep.has(k)) { scene.remove(it.root); free(it.root); items.delete(k); }
    ready = true;
    draw(); kick();
  }
  function drag(id, slot, x, y, size) {
    if (ghost && ghost.userData.id !== id) { scene.remove(ghost); free(ghost); ghost = null; }
    if (!id) { draw(); return; }
    if (!ghost) { ghost = module3d(id, slot); ghost.userData.id = id; scene.add(ghost); }
    place(ghost, x, y + size * 0.2); ghost.position.y = 60; ghost.scale.setScalar(size / 100);
    draw();
  }
  // Kurulan cihazın küçük resmi: dünyada ve rafta aynen takılan parçalar görünür.
  const thumbs = new Map();
  function thumb(build) {
    const key = JSON.stringify(build);
    if (thumbs.has(key)) return thumbs.get(key);
    const s = new THREE.Scene(); lights(s);
    const body = build.govde || 'kutu';
    const shell = new THREE.Group(); s.add(shell);
    const parts = ['algilayici', 'beyin', 'guc', 'baglanti', 'hafiza', 'cikti', 'cikti2'].filter((k) => build[k] && build[k] !== 'yok' && build[k] !== 'hyok');
    const rows = Math.ceil(parts.length / 3), cols = Math.min(3, parts.length);
    const bw = cols * 92 + 30, bd = rows * 84 + 30;
    slab(shell, body === 'kutu' ? '#d7a15c' : body === 'tasma' ? '#9b3f3a' : body === 'bileklik' ? '#3f7a6a' : body === 'gozluk' ? '#33415c' : '#2c3140', bw, bd, 18, 0, -18, 0, 26);
    if (body === 'kutu') for (const [x, z, w, d] of [[0, -bd / 2 + 4, bw - 20, 8], [-bw / 2 + 4, 0, 8, bd - 20], [bw / 2 - 4, 0, 8, bd - 20]]) slab(shell, '#b97f42', w, d, 34, x, -4, z, 3);
    if (body === 'bileklik' || body === 'tasma') { const col = body === 'tasma' ? '#7d302c' : '#2f5f52'; for (const sx of [-1, 1]) { slab(shell, col, 70, bd * 0.55, 12, sx * (bw / 2 + 28), -18, 0, 16); for (let i = 0; i < 3; i++) cyl(shell, '#1d1d22', 6, 2, sx * (bw / 2 + 12 + i * 18), -6, 0); } if (body === 'tasma') ball(shell, metal('#e8c15a'), 20, 0, -18, bd / 2 + 18); }
    if (body === 'gozluk') { const g = module3d('gozluk', 'govde'); g.scale.setScalar(1.5); g.position.set(0, -40, bd / 2 + 4); shell.add(g); }
    if (body === 'baslik') ring(shell, '#7b84a0', bw / 2, 9, 0, -8, -bd / 2 + 10, -0.5, 0, Math.PI);
    parts.forEach((k, i) => { const m = module3d(build[k], k); const r = Math.floor(i / 3), n = Math.min(3, parts.length - r * 3); m.position.set(((i % 3) - (n - 1) / 2) * 92, 0, (r - (rows - 1) / 2) * 84); shell.add(m); });
    shell.rotation.y = -0.35;
    const cam = new THREE.PerspectiveCamera(30, 4 / 3, 1, 4000);
    const dist = Math.max(bw + (body === 'bileklik' || body === 'tasma' ? 170 : 0), bd * 1.5) * 1.75;
    cam.position.set(0, dist * 0.62, dist * 0.8); cam.lookAt(0, 8, 0);
    const pr = renderer.getPixelRatio();
    renderer.setPixelRatio(1); renderer.setSize(400, 300, false); renderer.render(s, cam);
    const url = canvas.toDataURL('image/png');
    renderer.setPixelRatio(pr); renderer.setSize(W, H, false); draw();
    free(s);
    thumbs.set(key, url);
    return url;
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; draw(); });
  return { sync, drag, thumb, info: () => ({ parts: items.size, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }) };
}
