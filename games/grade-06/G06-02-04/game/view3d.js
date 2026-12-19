// Kuvvet Arenası (G06-02-04) — 3D görünüm katmanı (Three.js r187, paket içi: assets/three, CDN yok).
// YALNIZ GÖRÜNÜM: rules.js, görev içeriği, __GA__ ve DOM data-ga-action düğmeleri değişmez.
// Kaynak: Game-Anything 6f511d4 modes/guided/starters/3d (renderer-min r187, makeRenderer/makeChime düzeni,
// bağlam kaybında oyun sürer) + templates/balance-3d/game/scene.js (gökyüzü/zemin dekoru, gölge lekesi "blob",
// low-poly sahne parçaları, ödül konfetisi, kamera hedefi etrafında sabit çerçeve) — MASAL için uyarlandı.
//
// Koordinat sözleşmesi (doğruluk öğeleri için): 3D birim = 2D dünya birimi (1 m = 70). X = dünya x, Y = (FLOOR+4) − dünya y,
// Z kameraya doğru. Kamera -Z'ye bakar ve z=0 düzlemini main.js'in 2D kamerasıyla (cam.s, cam.ox, cam.oy) BİREBİR aynı
// ekrana izdüşürür. Bu yüzden 2D bindirmede çizilen kuvvet okları, değerler, kadranlar, halatlar ve robot kartları
// 3D sahnedeki cisimle hizalı kalır ve perspektiften etkilenmez. Kaydırma (izleyen kamera) = kamera ötelemesi.
import * as THREE from './assets/three/three.module.js';

const FOV = 34;            // derece; z=0 ölçeği her zaman cam.s'ye eşitlenir
const ZB = 900;            // uzak fon (onaylı arka plan görseli) derinliği
const STAGE = -14;         // pist çevresindeki sahne zemini (pist üstü = 0 = robot ayakları)
const TAU = Math.PI * 2;

const BG = {
  arena: { key: 'arena/bg-arena', floorV: 0.84, floor: ['#1a1150', '#46b4ff'], fog: '#241063', props: 'arena' },
  lab: { key: 'lab/bg-lab', floorV: 0.8, floor: ['#262a66', '#9ab8ff'], fog: '#221a5a', props: 'lab' },
  depot: { key: 'depot/bg-depot', floorV: 0.74, floor: ['#24305f', '#ffd43b'], fog: '#1d1b52', props: 'depot' },
};

function canvasTex(w, h, paint, { repeat = false, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c);
  if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; }
  tx.anisotropy = 4;
  return tx;
}

// ------------------------------------------------------------------ kodla çizilen dokular (görsellerde metin/rakam yok)
const TEX = {
  wood: () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d9822b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const x = (i * w) / 4; const grd = g.createLinearGradient(x, 0, x + w / 4, 0);
      grd.addColorStop(0, '#c56d1c'); grd.addColorStop(0.5, '#f0a040'); grd.addColorStop(1, '#c56d1c');
      g.fillStyle = grd; g.fillRect(x + 2, 0, w / 4 - 4, h);
      g.strokeStyle = '#a4561499'; g.lineWidth = 2;
      for (let k = 0; k < 5; k++) { g.beginPath(); const xx = x + 10 + k * 11; g.moveTo(xx, 0); g.bezierCurveTo(xx + 6, h * 0.3, xx - 6, h * 0.6, xx + 3, h); g.stroke(); }
    }
    g.fillStyle = '#7a3e0f'; for (let i = 1; i < 4; i++) g.fillRect((i * w) / 4 - 2, 0, 4, h);
  }),
  frameWood: () => canvasTex(64, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0); grd.addColorStop(0, '#e08a2c'); grd.addColorStop(0.5, '#ffb24d'); grd.addColorStop(1, '#c46a1a');
    g.fillStyle = grd; g.fillRect(0, 0, w, h); g.strokeStyle = '#a4561477'; g.lineWidth = 2;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(14 + k * 16, 0); g.lineTo(18 + k * 16, h); g.stroke(); }
  }),
  stripes: () => canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = '#ffc61a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f1b2e';
    for (let x = -h; x < w + h; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 24, 0); g.lineTo(x + 24 - h, h); g.lineTo(x - h, h); g.closePath(); g.fill(); }
    g.fillStyle = '#ffffff33'; g.fillRect(0, 4, w, 6);
  }, { repeat: true }),
  steel: () => canvasTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#aab3c5'); grd.addColorStop(0.5, '#8890a6'); grd.addColorStop(1, '#a3abbe');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff22'; g.lineWidth = 1; for (let y = 0; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 6); g.stroke(); }
    g.strokeStyle = '#5c6378aa'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 20); g.lineTo(w - 20, h - 20); g.moveTo(w - 20, 20); g.lineTo(20, h - 20); g.stroke();
  }),
  cart: () => canvasTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#ffc31f'); grd.addColorStop(1, '#f29b0c');
    g.fillStyle = grd; g.fillRect(0, 0, w, h); g.fillStyle = '#d97d0866';
    for (let i = 1; i < 4; i++) g.fillRect((i * w) / 4 - 2, 0, 4, h);
  }),
  toolbox: () => canvasTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#3f6fe0'); grd.addColorStop(1, '#2246b0');
    g.fillStyle = grd; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff30'; g.fillRect(0, 26, w, 10);
  }),
  ball: () => canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#f4f6ff'; g.fillRect(0, 0, w, h);
    const cols = ['#e8590c', '#1c7ed6', '#e8590c', '#1c7ed6'];
    cols.forEach((c, i) => { g.fillStyle = c; g.fillRect((i * w) / 4 + 6, 0, w / 8, h); });
  }),
  blob: () => canvasTex(128, 128, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    grd.addColorStop(0, 'rgba(8,4,30,0.62)'); grd.addColorStop(0.55, 'rgba(8,4,30,0.32)'); grd.addColorStop(1, 'rgba(8,4,30,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  }),
  chevron: () => canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = '#1b0d55e6'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 34); g.fill();
    g.lineWidth = 8; g.strokeStyle = '#ffd43b'; g.stroke();
    g.fillStyle = '#ffd43b';
    for (const x of [58, 128]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 52, h / 2); g.lineTo(x, h - 34); g.lineTo(x + 22, h / 2); g.closePath(); g.fill(); }
  }),
  runway: () => canvasTex(360, 280, (g, w, h) => {
    // 1 doku = 180 dünya birimi × 140 derinlik; şerit çizgileri 2D pistle aynı aralıkta (90 birimde 40 birim)
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#3b2a8f'); grd.addColorStop(0.7, '#4c37b0'); grd.addColorStop(1, '#5a44c4');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b1d6e'; g.fillRect(0, 0, 3, h); g.fillRect(w / 2, 0, 2, h);
    g.fillStyle = '#ffffffcc'; g.fillRect(0, 8, w, 5); g.fillRect(0, h - 22, w, 6);
    g.fillStyle = '#ffffffaa'; for (const x of [0, w / 2]) g.fillRect(x + 10, h - 58, 80, 9);
    g.fillStyle = '#ffffff12'; for (let y = 30; y < h - 70; y += 26) g.fillRect(0, y, w, 2);
  }, { repeat: true }),
};

function floorTex([base, line]) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const grd = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); grd.addColorStop(0, '#ffffff14'); grd.addColorStop(1, '#00000000');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = line; g.globalAlpha = 0.45; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
    g.globalAlpha = 0.18; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  }, { repeat: true });
}

// ------------------------------------------------------------------ sahne kurulumu
export function create({ world, assets, reduced, fast, quality: qParam, floorY, onFail, onTap, requestDraw = () => {} }) {
  const canvas = document.createElement('canvas');
  canvas.id = 'stage3d'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    const probe = canvas.getContext('webgl2', { antialias: qParam !== 'low' }) || null;
    if (!probe) throw new Error('webgl2-unavailable');
    renderer = new THREE.WebGLRenderer({ canvas, context: probe, antialias: qParam !== 'low', powerPreference: 'high-performance' });
  } catch (e) {
    return { ok: false, reason: String((e && e.message) || e) };
  }
  world.prepend(canvas);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const still = () => fast || reduced.matches;
  let tier = ['high', 'medium', 'low'].includes(qParam) ? qParam : 'high';
  const autoTier = !qParam;
  let failed = false;
  const fail = (why) => { if (failed) return; failed = true; try { onFail(why); } catch { /* yedek */ } };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('context-lost'); });

  const scene = new THREE.Scene();
  const sky = canvasTex(4, 256, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#2b1477'); s.addColorStop(0.55, '#3b1fa0'); s.addColorStop(1, '#140a3a'); g.fillStyle = s; g.fillRect(0, 0, w, h); });
  scene.background = sky;
  scene.fog = new THREE.Fog('#241063', 1400, 3200);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 6000);
  // ışık: tek ana yön sol üst 45° (ART_BIBLE), sıcak ışık + soğuk ortam
  scene.add(new THREE.HemisphereLight('#c9d6ff', '#2a1a5e', 1.9));
  const sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.position.set(-600, 900, 700); scene.add(sun);
  const rim = new THREE.DirectionalLight('#8fb8ff', 0.7); rim.position.set(700, 300, -400); scene.add(rim);

  const mats = new Map();
  const lam = (color, extra = {}) => { const k = color + JSON.stringify(Object.keys(extra)); if (!mats.has(k) || Object.keys(extra).length) { const m = new THREE.MeshLambertMaterial({ color, ...extra }); if (Object.keys(extra).length) return m; mats.set(k, m); } return mats.get(k); };
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
  const tex = {}; const T = (k) => (tex[k] = tex[k] || TEX[k]());

  // --- uzak fon: onaylı ERA arka plan görselleri (yeniden çizilmez; sabit değer/metin yok)
  const loader = new THREE.TextureLoader();
  const backdrops = {};
  for (const [kind, b] of Object.entries(BG)) {
    const a = assets[b.key]; if (!a) continue;
    const t = loader.load(a.src, () => { dirty = true; requestDraw(); }); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }));
    m.position.z = -ZB; m.visible = false; m.userData = { aspect: a.w / a.h, floorV: b.floorV };
    scene.add(m); backdrops[kind] = m;
  }
  // --- sahne zemini (fon görselinin zeminini örter; uzakta sise karışır)
  const floors = {};
  for (const [kind, b] of Object.entries(BG)) {
    const t = floorTex(b.floor); t.repeat.set(9000 / 160, (ZB + 1600) / 160);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9000, ZB + 1600), new THREE.MeshLambertMaterial({ map: t, color: '#ffffff' }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, STAGE, (1600 - ZB) / 2); m.visible = false; scene.add(m); floors[kind] = m;
  }
  // --- pist (2D şeritle aynı aralık): üst yüzey dokulu, ön yüz parlayan şerit
  const rwTex = T('runway'); rwTex.repeat.set(9000 / 180, 1);
  const rwSide = new THREE.MeshLambertMaterial({ color: '#2a1c70' });
  const rwFront = new THREE.MeshLambertMaterial({ color: '#2b1d6e', emissive: '#2fb6ff', emissiveIntensity: 0.55 });
  const runway = new THREE.Mesh(new THREE.BoxGeometry(9000, -STAGE, 140), [rwSide, rwSide, new THREE.MeshLambertMaterial({ map: rwTex }), rwSide, rwFront, rwSide]);
  runway.position.set(0, STAGE / 2, -20); scene.add(runway);

  // --- sahne aksesuarları (low-poly, kodla): her arka plan için ayrı küme, dünyaya sabit, P aralıkla tekrar
  const P = 2400;
  const propSets = {};
  function lightTower(parent, x, z) {
    box(10, 260, 10, lam('#1f1650'), x, STAGE + 130, z, parent);
    box(46, 22, 22, lam('#2a2060', { emissive: '#ffe08a', emissiveIntensity: 1.1 }), x, STAGE + 266, z + 4, parent);
  }
  function smallCrate(parent, x, y, z, s, kind = 'wood') {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = (x * 0.013) % 0.5; parent.add(g);
    const body = box(s, s, s, new THREE.MeshLambertMaterial({ map: T(kind === 'wood' ? 'wood' : 'cart') }), 0, s / 2, 0, g);
    const fr = lam(kind === 'wood' ? '#b85d14' : '#c9cfdb');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(s * 0.12, s * 1.02, s * 0.12, fr, sx * s * 0.47, s / 2, sz * s * 0.47, g);
    return body;
  }
  function cone(parent, x, z, h = 54) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const c = new THREE.Mesh(new THREE.ConeGeometry(h * 0.34, h, 12), lam('#ff7a1a')); c.position.y = h / 2 + 3; g.add(c);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.2, h * 0.25, h * 0.16, 12), lam('#ffffff')); band.position.y = h * 0.52; g.add(band);
    box(h * 0.8, 6, h * 0.8, lam('#ff7a1a'), 0, 3, 0, g);
    return g;
  }
  for (const copy of [-1, 0, 1]) {
    const ox = copy * P;
    for (const kind of Object.keys(BG)) {
      const set = propSets[kind] || (propSets[kind] = new THREE.Group());
      const g = new THREE.Group(); g.position.x = ox; set.add(g);
      if (kind === 'arena') {
        for (const [x, z] of [[-420, -380], [1420, -380], [-180, -620], [1180, -620]]) lightTower(g, x, z);
        for (const [x, z, n] of [[-300, -260, 2], [1300, -260, 2], [-520, -520, 1], [1530, -520, 1]]) for (let k = 0; k < n; k++) smallCrate(g, x + k * 12, STAGE + k * 70, z, 70);
        for (const x of [-120, 1120]) box(160, 34, 30, lam('#3b5bdb', { emissive: '#1c7ed6', emissiveIntensity: 0.35 }), x, STAGE + 17, -200, g);
      } else if (kind === 'lab') {
        for (const x of [-360, 1360]) {
          box(260, 80, 90, lam('#8f7ae6'), x, STAGE + 40, -320, g); box(276, 10, 100, lam('#e9e4ff'), x, STAGE + 85, -320, g);
          [['#ff6bd6', -80], ['#69db7c', -20], ['#ffa94d', 40], ['#74c0fc', 95]].forEach(([c, dx], i) => {
            const glass = new THREE.Mesh(new THREE.CylinderGeometry(13, 17, 46, 10), new THREE.MeshLambertMaterial({ color: '#dff3ff', transparent: true, opacity: 0.45 }));
            glass.position.set(x + dx, STAGE + 113, -320 + (i % 2) * 14); g.add(glass);
            const liq = new THREE.Mesh(new THREE.CylinderGeometry(11, 15, 24, 10), lam(c, { emissive: c, emissiveIntensity: 0.45 }));
            liq.position.set(x + dx, STAGE + 103, -320 + (i % 2) * 14); g.add(liq);
          });
        }
        for (const x of [-60, 1060]) { box(14, 200, 14, lam('#2a2f6b'), x, STAGE + 100, -560, g); box(120, 16, 40, lam('#3a3f8b', { emissive: '#d0bfff', emissiveIntensity: 0.9 }), x, STAGE + 205, -560, g); }
      } else {
        for (const [x, z] of [[-380, -300], [1380, -300], [-160, -560], [1160, -560]]) {
          box(150, 12, 110, lam('#8a5a2b'), x, STAGE + 6, z, g);
          smallCrate(g, x - 30, STAGE + 12, z, 62); smallCrate(g, x + 38, STAGE + 12, z + 6, 56, 'cart'); smallCrate(g, x, STAGE + 74, z, 54);
        }
        for (const x of [-560, 1560]) { for (const y of [0, 110, 220]) box(220, 10, 80, lam('#c0392b'), x, STAGE + 60 + y, -470, g); for (const dx of [-105, 105]) box(10, 300, 10, lam('#1f3b8a'), x + dx, STAGE + 150, -470, g); }
      }
    }
  }
  for (const s of Object.values(propSets)) { s.visible = false; scene.add(s); }
  // --- konik çiftleri (2D'deki sürüklenen koniler; pistin arka kenarında, robotların arkasında)
  const cones = new THREE.Group(); scene.add(cones);
  const coneMeshes = [];
  for (let i = 0; i < 6; i++) { const c = cone(cones, 0, -62); c.visible = false; coneMeshes.push(c); }
  // --- ışık hüzmeleri (yalnız Yüksek kademe)
  const beams = new THREE.Group(); scene.add(beams);
  const beamMat = new THREE.MeshBasicMaterial({ color: '#b9a5ff', transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.ConeGeometry(150, 900, 20, 1, true), beamMat);
    b.geometry.translate(0, -450, 0); b.position.set(0, 760, -420); b.userData.phase = i * 2.1; beams.add(b);
  }

  // --- gölge lekeleri (balance-3d "blob"): cisim ve 2D robot kartlarının ayak altı
  const blobMat = new THREE.MeshBasicMaterial({ map: T('blob'), transparent: true, depthWrite: false, fog: false });
  const blobs = [];
  const blob = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; scene.add(m); blobs.push(m); return m; };

  // --- ana cisim modelleri (onaylı sandık görsellerinin tasarımına sadık low-poly; ölçü 2D sprite kutusundan)
  const MODELLED = new Set(['crates/crate-wood', 'crates/crate-hazard', 'crates/crate-cart', 'crates/toolbox', 'crates/boxes-pallet', 'daily/ball']);
  const models = new Map();
  function frameBars(g, w, h, d, t, mat) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(t, h, t, mat, sx * (w - t) / 2, h / 2, sz * (d - t) / 2, g);
    for (const sy of [t / 2, h - t / 2]) for (const sz of [-1, 1]) box(w, t, t, mat, 0, sy, sz * (d - t) / 2, g);
    for (const sy of [t / 2, h - t / 2]) for (const sx of [-1, 1]) box(t, t, d - 2 * t, mat, sx * (w - t) / 2, sy, 0, g);
  }
  function brace(g, w, h, face, t, mat, d) {
    // çapraz destek (X) ön (+z) ya da yan (+x) yüzde
    const L = Math.hypot(w - 2 * t, h - 2 * t); const a = Math.atan2(h - 2 * t, w - 2 * t);
    for (const s of [-1, 1]) {
      const m = box(L, t * 0.8, t * 0.45, mat, 0, h / 2, 0, g); m.rotation.z = s * a;
      if (face === 'x') { m.rotation.set(0, -Math.PI / 2, s * a); m.position.set(w / 2 + t * 0.15, h / 2, 0); } else m.position.z = d / 2 + t * 0.15;
    }
  }
  function bolts(g, pts, r, color = '#e9ecf5') {
    const geo = new THREE.SphereGeometry(r, 8, 6); const im = new THREE.InstancedMesh(geo, lam(color), pts.length);
    const o = new THREE.Object3D(); pts.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); g.add(im);
  }
  function buildModel(key, ow, oh) {
    const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
    const info = { root, body, wheels: [], ball: null, yaw: -0.42, depth: 0 };
    if (key === 'daily/ball') {
      const r = oh / 2; const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshLambertMaterial({ map: T('ball') }));
      m.position.y = r; body.add(m); info.ball = m; info.r = r; info.yaw = 0; info.depth = r; return info;
    }
    // döndürülmüş kutunun silüeti ≈ w·cos + d·sin → 2D sprite genişliği (ow) ile aynı
    let w = ow / (Math.cos(0.42) + Math.sin(0.42)); let d = w; let h = oh * 0.8; let y0 = 0;
    if (key === 'crates/crate-cart') { info.yaw = -0.3; w = ow / (Math.cos(0.3) + 0.8 * Math.sin(0.3)); d = w * 0.8; h = oh * 0.6; y0 = oh * 0.2; }
    if (key === 'crates/toolbox') { w = ow / (Math.cos(0.42) + 0.62 * Math.sin(0.42)); d = w * 0.62; h = oh * 0.62; }
    if (key === 'crates/boxes-pallet') { h = oh * 0.82; }
    info.depth = d; body.position.y = y0;
    const t = Math.min(w, h) * 0.12;
    if (key === 'crates/crate-wood') {
      box(w - t, h - t, d - t, new THREE.MeshLambertMaterial({ map: T('wood') }), 0, h / 2, 0, body);
      const fm = new THREE.MeshLambertMaterial({ map: T('frameWood') });
      frameBars(body, w, h, d, t, fm); brace(body, w, h, 'z', t, fm, d); brace(body, d, h, 'x', t, fm, w);
      bolts(body, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => [sx * (w / 2 - t / 2), sy > 0 ? h - t / 2 : t / 2, d / 2 + 1]), t * 0.18, '#9aa3b5');
    } else if (key === 'crates/crate-hazard') {
      box(w - t, h - t, d - t, new THREE.MeshLambertMaterial({ map: T('steel') }), 0, h / 2, 0, body);
      const st = T('stripes'); const sm = new THREE.MeshLambertMaterial({ map: st });
      frameBars(body, w, h, d, t * 1.15, sm);
      const cap = lam('#c3cad8');
      for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1]) box(t * 1.45, t * 1.45, t * 1.45, cap, sx * (w / 2 - t / 2), sy ? h - t / 2 : t / 2, sz * (d / 2 - t / 2), body);
      bolts(body, [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([sx, sy]) => [sx * (w / 2 - t / 2), sy ? h - t / 2 : t / 2, d / 2 + t * 0.73]), t * 0.2, '#ffffff');
    } else if (key === 'crates/crate-cart') {
      box(w - t, h - t, d - t, new THREE.MeshLambertMaterial({ map: T('cart') }), 0, h / 2, 0, body);
      const fm = lam('#f7b32b'); frameBars(body, w, h, d, t, fm);
      const cap = lam('#aeb6c6');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(t * 1.5, t * 1.5, t * 1.5, cap, sx * (w / 2 - t / 2), h - t / 2, sz * (d / 2 - t / 2), body);
      box(w * 0.98, t * 0.6, d * 0.9, lam('#5f6680'), 0, -t * 0.2, 0, body);
      const R = oh * 0.13; const wg = new THREE.CylinderGeometry(R, R, R * 0.7, 18); const hub = new THREE.CylinderGeometry(R * 0.45, R * 0.45, R * 0.75, 12);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const wh = new THREE.Group(); wh.position.set(sx * (w / 2 - R * 0.9), -y0 + R, sz * (d / 2 - R * 0.2)); body.add(wh);
        const tyre = new THREE.Mesh(wg, lam('#22223a')); tyre.rotation.x = Math.PI / 2; wh.add(tyre);
        const hb = new THREE.Mesh(hub, lam('#d7dce8')); hb.rotation.x = Math.PI / 2; wh.add(hb);
        box(R * 0.2, R * 1.6, R * 0.78, lam('#9aa3b5'), 0, 0, 0, wh); // jant kolu: dönüş görünsün
        info.wheels.push(wh); info.R = R;
      }
    } else if (key === 'crates/toolbox') {
      box(w, h * 0.78, d, new THREE.MeshLambertMaterial({ map: T('toolbox') }), 0, h * 0.39, 0, body);
      box(w * 1.02, h * 0.24, d * 1.02, lam('#3459d1'), 0, h * 0.86, 0, body);
      const trim = lam('#d9dee9');
      for (const y of [0.03, 0.74]) box(w * 1.04, h * 0.06, d * 1.04, trim, 0, h * y, 0, body);
      for (const sx of [-1, 1]) { box(t * 0.5, h * 0.4, t * 0.5, lam('#f2c037'), sx * w * 0.28, h * 0.68, d / 2 + 2, body); box(t * 0.5, h * 0.36, t * 0.5, trim, sx * w * 0.3, h * 1.1, 0, body); }
      box(w * 0.66, t * 0.55, t * 0.6, lam('#1f3b8a'), 0, h * 1.28, 0, body);
    } else {
      box(w, h * 0.12, d, lam('#8a5a2b'), 0, h * 0.06, 0, body);
      const cb = lam('#d9a066'); const tape = lam('#b97a3f');
      [[-0.24, 0.12, 0.5, 0.42], [0.24, 0.12, 0.46, 0.4], [0, 0.54, 0.52, 0.44]].forEach(([x, y, s, hh]) => {
        box(w * s, h * hh, d * 0.8, cb, x * w, h * (y + hh / 2), 0, body); box(w * s * 0.18, h * hh + 0.5, d * 0.81, tape, x * w, h * (y + hh / 2), 0, body);
      });
    }
    return info;
  }
  function modelFor(key, ow, oh) {
    const k = `${key}|${Math.round(ow)}|${Math.round(oh)}`;
    if (!models.has(k)) { const m = buildModel(key, ow, oh); m.root.visible = false; scene.add(m.root); models.set(k, m); }
    return models.get(k);
  }

  // --- etkileşim ipuçları: "Deneyi Başlat" halkası, hedef pedi, yön pedleri, nokta vekilleri
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  ring.rotation.x = -Math.PI / 2; ring.renderOrder = 3; scene.add(ring);
  const targetPad = new THREE.Group(); scene.add(targetPad);
  const tpFill = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#e8590c', transparent: true, opacity: 0.4, depthWrite: false, fog: false }));
  const tpRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  for (const m of [tpFill, tpRing]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 2; targetPad.add(m); }
  const padMat = new THREE.MeshBasicMaterial({ map: T('chevron'), transparent: true, depthWrite: false, fog: false });
  const pads = { left: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), padMat), right: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), padMat) };
  for (const [side, m] of Object.entries(pads)) { m.rotation.x = -Math.PI / 2; if (side === 'left') m.rotation.z = Math.PI; m.renderOrder = 3; scene.add(m); }
  // --- ödül konfetisi (juice; azaltılmış harekette yok)
  const CONF = 70;
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 14), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), CONF);
  const confState = []; const cols = ['#ffd43b', '#b197fc', '#74c0fc', '#69db7c', '#ff8787'].map((c) => new THREE.Color(c));
  for (let i = 0; i < CONF; i++) { conf.setColorAt(i, cols[i % cols.length]); confState.push({}); }
  conf.visible = false; conf.frustumCulled = false; scene.add(conf);
  let confT = -1;

  // ------------------------------------------------------------------ kare
  let dirty = true; let lastKey = ''; let last = null; let pulse = 0; let squashUntil = 0;
  const proxyList = [];
  const v = new THREE.Vector3();
  const project = (x, y, z) => { v.set(x, y, z).project(camera); return [(v.x + 1) / 2 * last.cam.W, (1 - v.y) / 2 * last.cam.H]; };
  const rectOf = (pts, min = 48) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (x1 - x0 < min) { const c = (x0 + x1) / 2; x0 = c - min / 2; x1 = c + min / 2; }
    if (y1 - y0 < min) { const c = (y0 + y1) / 2; y0 = c - min / 2; y1 = c + min / 2; }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  const fps = { n: 0, t: 0, slow: 0, value: 0 };
  function applyTier() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(tier === 'high' ? dpr : tier === 'medium' ? Math.min(dpr, 1.5) : 1);
    beams.visible = tier === 'high';
    if (last) renderer.setSize(last.cam.W, last.cam.H, false);
    canvas.dataset.tier = tier; dirty = true;
  }
  applyTier();
  let size = '';

  function frame(info, now) {
    if (failed) return;
    const { cam } = info;
    const sz = `${cam.W}x${cam.H}`;
    if (sz !== size) { size = sz; renderer.setSize(cam.W, cam.H, false); canvas.style.width = `${cam.W}px`; canvas.style.height = `${cam.H}px`; dirty = true; }
    last = info;
    const kind = BG[info.bg] ? info.bg : 'arena';
    const F4 = floorY + 4; const Y = (wy) => F4 - wy;
    const scroll = info.scroll || 0;
    // kamera: z=0 düzlemi 2D dünya ile birebir
    const k = cam.s; const D = cam.H / 2 / (k * Math.tan((FOV * Math.PI) / 360));
    const Xc = (cam.W / 2 - cam.ox) / k + scroll; const Yc = Y((cam.H / 2 - cam.oy) / k);
    camera.aspect = cam.W / cam.H; camera.near = Math.max(5, D * 0.05); camera.far = D + ZB + 400; camera.updateProjectionMatrix();
    camera.position.set(Xc, Yc, D); camera.lookAt(Xc, Yc, 0);
    scene.fog.color.set(BG[kind].fog); scene.fog.near = D + 250; scene.fog.far = D + ZB * 1.45;
    // fon: ekranı kaplar, zemin çizgisi sahne zeminine oturur; 2D ile aynı yavaş paralaks (0.25)
    for (const [kk, m] of Object.entries(backdrops)) m.visible = kk === kind;
    const bd = backdrops[kind];
    if (bd) {
      const f = (D + ZB) / D; const visW = (cam.W / k) * f; const top = Yc + (cam.H / 2 / k) * f;
      const { aspect, floorV } = bd.userData;
      let hImg = (top - STAGE) / floorV; let wImg = hImg * aspect;
      if (wImg < visW * 1.12) { wImg = visW * 1.12; hImg = wImg / aspect; }
      const par = (((scroll * 0.25) % 80) + 80) % 80;
      bd.scale.set(wImg, hImg, 1); bd.position.set(Xc + (40 - par) * f, STAGE + hImg * floorV - hImg / 2, -ZB);
    }
    for (const [kk, m] of Object.entries(floors)) { m.visible = kk === kind; if (m.visible) m.position.x = Math.round(Xc / 160) * 160; }
    runway.visible = info.track !== false; runway.position.x = Math.round(Xc / 180) * 180;
    for (const [kk, s] of Object.entries(propSets)) { s.visible = kk === kind; s.position.x = P * Math.round(scroll / P); }
    // koniler: 2D'deki wrapX ile aynı dünya konumları (x0 − 50 + n·1100)
    let ci = 0;
    for (const x0 of info.cones || []) for (let n = Math.floor((Xc - 1700) / 1100); n <= Math.ceil((Xc + 1700) / 1100) && ci < coneMeshes.length; n++) { const c = coneMeshes[ci++]; c.visible = true; c.position.x = x0 - 50 + n * 1100; }
    for (; ci < coneMeshes.length; ci++) coneMeshes[ci].visible = false;
    // ışık hüzmeleri
    const tt = still() ? 0 : now / 1000;
    beams.children.forEach((b, i) => { b.position.x = Xc + (i - 1) * 520; b.rotation.z = Math.sin(tt * 0.5 + b.userData.phase) * 0.28; });
    // ana cisim
    for (const m of models.values()) m.root.visible = false;
    let bi = 0; const useBlob = (x, w, d = 36, z = 0) => { const b = blobs[bi] || blob(); bi++; b.visible = true; b.position.set(x, 0.6, z); b.scale.set(w, d, 1); };
    proxyList.length = 0;
    const o = info.obj;
    let mdl = null;
    if (o && MODELLED.has(o.key)) {
      mdl = modelFor(o.key, o.ow, o.oh);
      const x = o.cx + scroll; mdl.root.visible = true;
      mdl.root.position.set(x, Y(o.y ?? floorY + 4), -mdl.depth * 0.38); mdl.root.rotation.y = mdl.yaw;
      if (mdl.ball) mdl.ball.rotation.z = -((o.roll || 0) / mdl.r);
      for (const wh of mdl.wheels) wh.rotation.z = -((o.roll || 0) / mdl.R);
      const sq = squashUntil > now && !still() ? 1 - 0.06 * Math.sin(((squashUntil - now) / 180) * Math.PI) : 1;
      mdl.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      useBlob(x, o.ow * 1.15, mdl.depth * 0.9, -mdl.depth * 0.38);
    }
    for (const s of info.shadows || []) useBlob(s.x + scroll, s.w * 0.7, 34, 4);
    for (; bi < blobs.length; bi++) blobs[bi].visible = false;
    // Deneyi Başlat halkası: cisme dokunmak = "Deneyi Başlat" düğmesi
    ring.visible = !!(o && info.canRun);
    if (ring.visible) {
      const x = o.cx + scroll; const rr = o.ow * 0.72; const p = still() ? 0.5 : 0.5 + 0.5 * Math.sin(now / 260);
      ring.position.set(x, 0.9, mdl ? -mdl.depth * 0.38 : 0); ring.scale.set(rr * (1 + 0.06 * p), rr * 0.5 * (1 + 0.06 * p), 1); ring.material.opacity = 0.55 + 0.4 * p;
    }
    if (o && (info.canRun)) {
      const x = o.cx + scroll; const top = Y(o.y ?? floorY + 4) + o.oh;
      proxyList.push({ action: 'run', kind: 'object', ...rectOf([project(x - o.ow / 2, Y(o.y ?? floorY + 4), 0), project(x + o.ow / 2, top, 0)]) });
    }
    // hedef pedi (2D bitiş matı yerine; HEDEF etiketi ve bayrak 2D'de kalır)
    targetPad.visible = !!info.target;
    if (info.target) {
      targetPad.position.set(info.target.x + scroll, 0.8, -20); targetPad.scale.set(110, 1, 46);
      tpFill.material.color.set(info.target.there ? '#40c057' : '#e8590c'); tpFill.material.opacity = info.target.there ? 0.6 : 0.38;
    }
    // yön pedleri (yalnız tek yönü değiştirilebilen kuvvet varken): pede dokunmak = ilgili flip düğmesi
    for (const side of ['left', 'right']) {
      const id = info.pads && info.pads[side]; const m = pads[side]; m.visible = !!(id && o);
      if (!m.visible) continue;
      const x = o.cx + scroll + (side === 'left' ? -1 : 1) * (o.ow / 2 + 190); m.position.set(x, STAGE + 0.6, 105); m.scale.set(120, 74, 1);
      const p = still() ? 1 : 0.8 + 0.2 * Math.sin(now / 300); m.material.opacity = p;
      proxyList.push({ action: id, kind: 'pad', ...rectOf([project(x - 60, STAGE, 105 - 37), project(x + 60, STAGE, 105 + 37)]) });
    }
    // uygulama noktası vekilleri (A/B/C işaretleri 2D'de çizilir; burada yalnız dokunma hacmi)
    for (const p of info.pts || []) { const c = project(p.x + scroll, Y(p.y), 0); proxyList.push({ action: p.id, kind: 'point', ...rectOf([c], Math.max(48, 44 * k)) }); }
    // konfeti
    if (info.win && confT < 0 && !still() && o) {
      confT = now; conf.visible = true;
      confState.forEach((c) => Object.assign(c, { x: o.cx + scroll + (Math.random() - 0.5) * 80, y: o.oh + 60, z: (Math.random() - 0.5) * 80, vx: (Math.random() - 0.5) * 420, vy: 260 + Math.random() * 380, vz: (Math.random() - 0.5) * 300, r: Math.random() * 6, s: 2 + Math.random() * 6 }));
    }
    if (!info.win) confT = -1;
    if (conf.visible) {
      const age = (now - confT) / 1000; const m4 = new THREE.Object3D();
      if (confT < 0 || age > 2) conf.visible = false;
      else confState.forEach((c, i) => { m4.position.set(c.x + c.vx * age, c.y + c.vy * age - 520 * age * age, c.z + c.vz * age); m4.rotation.set(c.r + age * c.s, c.r * 2 + age * c.s, 0); m4.updateMatrix(); conf.setMatrixAt(i, m4.matrix); });
      conf.instanceMatrix.needsUpdate = true;
    }
    // çiz: yalnız değişince ya da animasyon sürerken (pil/ısı)
    const animating = (!still() && (beams.visible || ring.visible || pads.left.visible || pads.right.visible || conf.visible)) || squashUntil > now;
    const key = `${kind}|${cam.W}|${cam.H}|${k.toFixed(4)}|${cam.ox.toFixed(1)}|${cam.oy.toFixed(1)}|${scroll.toFixed(2)}|${JSON.stringify(o)}|${JSON.stringify(info.shadows)}|${JSON.stringify(info.target)}|${info.canRun}|${JSON.stringify(info.pads)}|${(info.cones || []).join()}`;
    if (!dirty && !animating && key === lastKey) return;
    dirty = false; lastKey = key;
    const t0 = performance.now();
    renderer.render(scene, camera);
    measure(now, performance.now() - t0);
  }

  function measure(now, cost) {
    if (!autoTier) return;
    if (fps.t && now - fps.t < 120) { fps.n += 1; fps.acc = (fps.acc || 0) + (now - fps.t); }
    fps.t = now;
    if (fps.n >= 90) {
      const avg = 1000 / (fps.acc / fps.n); fps.value = avg; fps.n = 0; fps.acc = 0;
      if (avg < 40 && tier === 'high') { tier = 'medium'; applyTier(); } else if (avg < 28 && tier === 'medium') { tier = 'low'; applyTier(); } else if (avg < 15 && tier === 'low') { if (++fps.slow >= 2) fail('slow'); } else fps.slow = 0;
    }
    void cost;
  }

  // ------------------------------------------------------------------ dokunma: 3D vekil → aynı DOM eylem düğmesi
  let down = null;
  const onDown = (e) => { if (e.isPrimary === false) return; down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const onUp = (e) => {
    const d = down; down = null; if (!d || d.id !== e.pointerId || failed) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || performance.now() - d.t > 900) return;
    const hit = pick(e.clientX, e.clientY); if (!hit) return;
    if (hit.kind === 'object') squashUntil = performance.now() + 180;
    onTap(hit.action);
  };
  const order = { point: 0, pad: 1, object: 2 };
  function pick(x, y) {
    return proxyList.filter((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h).sort((a, b) => order[a.kind] - order[b.kind])[0] || null;
  }
  world.addEventListener('pointerdown', onDown);
  world.addEventListener('pointerup', onUp);
  world.addEventListener('pointercancel', () => { down = null; });
  const onVis = () => { dirty = true; };
  document.addEventListener('visibilitychange', onVis);

  function dispose() {
    failed = true;
    world.removeEventListener('pointerdown', onDown); world.removeEventListener('pointerup', onUp); document.removeEventListener('visibilitychange', onVis);
    scene.traverse((n) => { if (n.geometry) n.geometry.dispose(); const m = n.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { if (x.map) x.map.dispose(); x.dispose(); }); });
    renderer.dispose(); canvas.remove();
  }

  return {
    ok: true,
    frame,
    dispose,
    models: (key) => MODELLED.has(key),
    proxies: () => proxyList.map((p) => ({ ...p })),
    pick,
    invalidate: () => { dirty = true; },
    stats: () => ({ revision: THREE.REVISION, tier, autoTier, fps: Math.round(fps.value), drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries }),
    loseContext: () => { const ext = renderer.getContext().getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); },
  };
}
