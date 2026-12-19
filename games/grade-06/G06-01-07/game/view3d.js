// Pizza İmparatorluğu — 3D görünüm (Three.js r187, upstream game-anything 6f511d4 starters/3d paketinden kopya).
// YALNIZ GÖRÜNÜM: rules.js'i okumaz/değiştirmez; main.js her durumda update(S) çağırır. Dokunma → raycast → aynı DOM
// data-ga-action düğmesine tıklama (onTap). Kesir doğruluğu: dilimler 2D ile aynı sliceAngle açılarıyla kama geometrisi;
// kamera ORTOGRAFİK (paralel izdüşüm = afin dönüşüm) → dilim alan oranları ekranda birebir korunur. Etiketler (sipariş,
// seçilen/toplam) main.js'te DOM bindirmedir; görsellere kesim çizgisi/rakam gömülmez.
import * as THREE from './assets/three/three.module.js';

// 2D dünya (main.js, px) → 3D: 100 px = 1 birim; tezgâh üstü y=0; 2D y ekseni tezgâh derinliğine (Z) gider.
// Eğik bakış derinliği sin(ELEVATION) kadar sıkıştırır; yerleşim (pizza merkezleri, dokunma noktaları) bunu telafi
// etmek için derinlikte DEPTH ile açılır → ekrandaki merkez aralıkları 2D yerleşimle aynı kalır, pizzalar üst üste binmez.
// Pizzanın kendisi ölçeklenmez (tam daire; ortografik izdüşümde alan oranları korunur).
export const UNIT = 100;
export const ELEVATION = (56 * Math.PI) / 180; // kamera yükseliş açısı
export const DEPTH = 1 / Math.sin(ELEVATION);
export const toWorld = (x, y, h = 0) => new THREE.Vector3((x - 500) / UNIT, h, ((y - 330) / UNIT) * DEPTH);
export const YAW = (-7 * Math.PI) / 180; // hafif yan bakış (afin kalır)
// Görünmesi gereken bölge (tezgâh ön kenarı … duvar üstü). Kutunun içine sığdırılır.
// ön kenar ≈ 2D y 830 (bıçak sırası/sayaç payı), üst ≈ müşteri başı; duvar panosu kutuya göre ayrıca yerleşir
const FIT = [[-5.2, 0, 6.4], [5.2, 0, 6.4], [-5.2, 2.9, -1.45], [5.2, 2.9, -1.45]];

/** Ortografik eğik kamera (birim testte de kullanılır). */
export function makeCamera() {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const d = 30;
  cam.position.set(Math.sin(YAW) * Math.cos(ELEVATION) * d, Math.sin(ELEVATION) * d, Math.cos(YAW) * Math.cos(ELEVATION) * d + 2.0);
  cam.lookAt(0, 0, 2.0);
  cam.updateMatrixWorld(true);
  return cam;
}

/** Kamerayı ekrandaki kutuya (CSS px) sığdırır; ölçeği (px/birim) döndürür. */
export function fitCamera(cam, box, W, H) {
  const inv = cam.matrixWorldInverse;
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const p of FIT) {
    const q = new THREE.Vector3(...p).applyMatrix4(inv);
    u0 = Math.min(u0, q.x); u1 = Math.max(u1, q.x); v0 = Math.min(v0, q.y); v1 = Math.max(v1, q.y);
  }
  const s = Math.min(box.w / (u1 - u0), box.h / (v1 - v0));
  const left = u0 - (box.x + (box.w - (u1 - u0) * s) / 2) / s;
  const top = v1 + (box.y + (box.h - (v1 - v0) * s) / 2) / s;
  cam.left = left; cam.right = left + W / s; cam.top = top; cam.bottom = top - H / s;
  cam.updateProjectionMatrix();
  return s;
}

/** Dünya noktasını ekran CSS px'ine izdüşürür. */
export function projectTo(cam, v, W, H) {
  const p = v.clone().project(cam);
  return { x: (p.x + 1) * W / 2, y: (1 - p.y) * H / 2 };
}

/** Birim yarıçaplı dilim şekli (2D açılar; x=cos a, y=sin a → Z). Tepsi: dikdörtgen şerit. */
export function sliceShape(n, i, unequal, tray, sliceAngle) {
  const sh = new THREE.Shape();
  if (tray) {
    // eş şeritler; n>1 ise her şerit iki yandan aynı payla daraltılır (kesim çizgisi) → şerit alanları yine eşit
    const w = 2.1 / Math.max(1, n || 1), x0 = -1.05 + i * w, g = n > 1 ? 0.016 : 0;
    sh.moveTo(x0 + g, -0.75); sh.lineTo(x0 + w - g, -0.75); sh.lineTo(x0 + w - g, 0.75); sh.lineTo(x0 + g, 0.75); sh.closePath();
    return sh;
  }
  if (!n) { sh.moveTo(1, 0); for (let k = 1; k < 96; k++) sh.lineTo(Math.cos((k * Math.PI) / 48), Math.sin((k * Math.PI) / 48)); sh.closePath(); return sh; }
  const [a0, a1] = sliceAngle(n, i, unequal);
  const seg = Math.max(4, Math.ceil(((a1 - a0) / (Math.PI * 2)) * 96));
  sh.moveTo(0, 0);
  for (let k = 0; k <= seg; k++) { const a = a0 + ((a1 - a0) * k) / seg; sh.lineTo(Math.cos(a), Math.sin(a)); }
  sh.closePath();
  return sh;
}

// ---------------------------------------------------------------- dokular (üretilmiş görsel yoksa kodla çizilir)
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function drawPizzaTop(g, w, h, tray) {
  // tam, kesilmemiş pizza üstü (kesim çizgisi YOK; kesimler geometriden gelir)
  g.fillStyle = '#d99a52'; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2;
  const R = tray ? null : w / 2;
  const inner = (pad) => { g.beginPath(); if (tray) { const ry = (h * 0.75) / 1.05 / 2; g.rect(pad, cy - ry + pad, w - 2 * pad, 2 * ry - 2 * pad); } else g.arc(cx, cy, R - pad, 0, 7); };
  const cr = g.createRadialGradient(cx, cy, w * 0.3, cx, cy, w * 0.52); cr.addColorStop(0, '#efc27c'); cr.addColorStop(1, '#b96e2e');
  g.fillStyle = cr; inner(0); g.fill();
  g.fillStyle = '#c8462b'; inner(w * 0.07); g.fill();
  g.fillStyle = '#f7dc8f'; inner(w * 0.095); g.fill();
  for (let k = 0; k < 140; k++) { const a = k * 2.399, d = 0.43 * Math.sqrt((k + 0.5) / 140); g.fillStyle = k % 2 ? '#fbe7a8' : '#f2c96a'; g.beginPath(); g.arc(cx + Math.cos(a) * d * w, cy + Math.sin(a) * d * (tray ? h * 0.7 : w), w * 0.018, 0, 7); g.fill(); }
  for (let k = 0; k < 30; k++) {
    const a = k * 2.399 + 0.4, d = 0.38 * Math.sqrt((k + 0.5) / 30);
    const x = cx + Math.cos(a) * d * w, y = cy + Math.sin(a) * d * (tray ? h * 0.62 : w);
    if (k % 3) { g.fillStyle = '#a3241c'; g.beginPath(); g.arc(x, y, w * 0.038, 0, 7); g.fill(); g.fillStyle = '#7d1712'; g.beginPath(); g.arc(x + w * 0.008, y + w * 0.008, w * 0.012, 0, 7); g.fill(); }
    else { g.fillStyle = '#3a6357'; g.beginPath(); g.ellipse(x, y, w * 0.03, w * 0.014, a, 0, 7); g.fill(); }
  }
}
function drawWood(g, w, h) {
  g.fillStyle = '#c38b58'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) { g.fillStyle = r % 2 ? '#b97f4e' : '#c99460'; g.fillRect(0, (r * h) / 8, w, h / 8 - 2); g.fillStyle = '#8c5a3a55'; g.fillRect(0, ((r + 1) * h) / 8 - 2, w, 2); }
  g.strokeStyle = '#8c5a3a33'; g.lineWidth = 2;
  for (let k = 0; k < 40; k++) { const y = (k * 37) % h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6, (2 * w) / 3, y - 6, w, y); g.stroke(); }
}
function drawTiles(g, w, h) {
  g.fillStyle = '#e8d2ae'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { g.fillStyle = (x + y) % 3 ? '#f6e5c6' : '#f2d9b4'; g.fillRect(x * (w / 4) + (y % 2 ? w / 8 : 0) + 3, y * (h / 8) + 3, w / 4 - 6, h / 8 - 6); }
}

async function loadTex(url) {
  return new Promise((res) => {
    new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null));
  });
}

// ---------------------------------------------------------------- görünüm
export async function createView3D(opts) {
  const { canvas, R, sliceAngle, pizzaSlots, reduced, fast, onTap, onLost, quality: forced, assetBase = 'assets/pizza3d/' } = opts;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch { return null; }
  if (!renderer.getContext()) return null;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;

  // kalite kademeleri: yüksek (DPR≤2), orta (1.5), düşük (1, 30 FPS)
  const TIERS = ['high', 'mid', 'low'];
  let tier = TIERS.includes(forced) ? forced : 'high';
  const dprFor = () => Math.min(window.devicePixelRatio || 1, tier === 'high' ? 2 : tier === 'mid' ? 1.5 : 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f3dcb6');
  const cam = makeCamera();
  const hemi = new THREE.HemisphereLight('#fff4dc', '#7a5a3e', 1.5);
  const key = new THREE.DirectionalLight('#ffe9c6', 1.9); key.position.set(-6, 9, 6);
  const fire = new THREE.PointLight('#ff9a3c', 6, 6, 1.6); fire.position.set(-3.4, 1.2, -1.4);
  scene.add(hemi, key, fire);

  // --- dokular: önce üretilmiş görseller (codex-imagegen, manifestte), yoksa kodla çizilmiş
  const [gPizza, gTray, gWood, gTile, gBack, gCards] = await Promise.all(
    ['pizza-round.webp', 'pizza-tray.webp', 'tex-wood.webp', null, 'backdrop-kitchen.webp', 'card-customers.webp'].map((f) => (f ? loadTex(assetBase + f) : null)));
  const pizzaTex = gPizza || canvasTex(512, 512, (g, w, h) => drawPizzaTop(g, w, h, false));
  const trayTex = gTray || canvasTex(512, 512, (g, w, h) => drawPizzaTop(g, w, h, true));
  for (const [t, sx, sy] of [[pizzaTex, 0.5, 0.5], [trayTex, 1 / 2.1, 1 / 2.1]]) { t.repeat.set(sx, -sy); t.offset.set(0.5, 0.5); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; }
  const woodTex = gWood || canvasTex(512, 512, drawWood); woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(8, 5.4);
  const tileTex = gTile || canvasTex(512, 512, drawTiles); tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(4, 1.4);

  const lam = (o) => new THREE.MeshLambertMaterial(o);
  const M = {
    counter: lam({ map: woodTex, color: '#d8c6b2' }), counterEdge: lam({ color: '#8c5a3a' }), wall: lam({ map: tileTex }),
    board: lam({ map: woodTex, color: '#e0b07c' }), boardEdge: lam({ color: '#7a4a2a' }),
    crust: lam({ color: '#c98a45' }), crustSel: new THREE.MeshBasicMaterial({ color: '#ffd23f' }), plate: new THREE.MeshBasicMaterial({ color: '#4a2410' }), shadow: new THREE.MeshBasicMaterial({ color: '#3b2212', transparent: true, opacity: 0.22, depthWrite: false }),
  };
  const topMat = (tex, sel) => new THREE.MeshLambertMaterial({ map: tex, emissive: sel ? '#6b3a00' : '#000000', emissiveIntensity: sel ? 0.55 : 0 });
  const TOP = { round: [topMat(pizzaTex, false), topMat(pizzaTex, true)], tray: [topMat(trayTex, false), topMat(trayTex, true)] };
  const DIM = { round: topMat(pizzaTex, false), tray: topMat(trayTex, false) };
  DIM.round.color.set('#b9ab9a'); DIM.tray.color.set('#b9ab9a');

  // --- set: tezgâh, arka tezgâh, duvar, fırın/raf (üretilmiş arka plan varsa onda; kodla ikilenmez)
  const set = new THREE.Group(); scene.add(set);
  let backdrop = null;
  // tezgâh kadrajdan geniş: kısa yatay/dikey ekranda kenarı ve altındaki boşluk görünmez (arka kenar z −0.8'de sabit)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(40, 0.5, 21.6), [M.counterEdge, M.counterEdge, M.counter, M.counterEdge, M.counterEdge, M.counterEdge]);
  counter.position.set(0, -0.25, 10); set.add(counter);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(40, 0.55, 0.5), [M.counterEdge, M.counterEdge, M.counter, M.counterEdge, M.counter, M.counterEdge]);
  ledge.position.set(0, 0.0, -1.0); set.add(ledge);
  if (gBack) {
    // arka plan görseli: duvarın tamamı (fırın, raflar resimde) — kodla fırın/raf çizilmez
    // kameraya bağlı düz pano (ortografik → bozulmasız): genişliği oyun kutusunu kaplar, resmin zemin çizgisi
    // (alttan %25) arka tezgâhın üst kenarına oturur. Resmin alt şeridi tezgâhın arkasında kalır.
    backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: gBack, toneMapped: false, depthWrite: false }));
    backdrop.renderOrder = -1; backdrop.userData.asp = gBack.image.width / gBack.image.height;
    cam.add(backdrop); scene.add(cam);
    fire.position.set(-3.6, 0.9, -1.6);
  } else {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), M.wall); wall.position.set(0, 2, -2.6); set.add(wall);
    // fırın (low-poly kubbe + ağız)
    const brick = lam({ color: '#9a5634', flatShading: true });
    const oven = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), brick); oven.position.set(-3.6, 0.3, -2.0); oven.scale.set(1, 1.15, 0.8); set.add(oven);
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 1.6), brick); base.position.set(-3.6, -0.1, -2.0); set.add(base);
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.62, 16, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffb347' })); mouth.position.set(-3.6, 0.32, -0.81); set.add(mouth);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 0.5), lam({ color: '#8c5a3a' })); shelf.position.set(0.9, 2.3, -2.35); set.add(shelf);
    ['#c0392b', '#e9b949', '#4c8f4a', '#d35400', '#7f8c8d'].forEach((c, i) => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 10), lam({ color: c })); jar.position.set(-1.1 + i * 1.0, 2.66, -2.35); set.add(jar);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 10), lam({ color: '#5a3a24' })); lid.position.set(-1.1 + i * 1.0, 3.0, -2.35); set.add(lid);
    });
  }

  // --- müşteri: üretilmiş 2.5D kart (4 müşteri × nötr/mutlu) ya da low-poly gövde
  const customer = new THREE.Group(); scene.add(customer);
  const cpos = toWorld(880, 300); cpos.z = -1.45; cpos.y = -0.35;
  customer.position.copy(cpos);
  let card = null, cardMats = null;
  if (gCards) {
    gCards.wrapS = gCards.wrapT = THREE.ClampToEdgeWrapping;
    cardMats = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const t = gCards.clone(); t.repeat.set(0.25, 0.5); t.offset.set(c * 0.25, r === 0 ? 0.5 : 0); t.needsUpdate = true;
      cardMats.push(new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5, toneMapped: false }));
    }
    const asp = (gCards.image.width / 4) / (gCards.image.height / 2);
    card = new THREE.Mesh(new THREE.PlaneGeometry(3.0 * asp, 3.0), cardMats[0]);
    card.position.y = 1.25; card.rotation.order = 'YXZ'; card.rotation.set(-ELEVATION * 0.6, YAW, 0); customer.add(card);
  } else {
    const skin = lam({ color: '#f1c27d', flatShading: true });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.3, 8), lam({ color: '#3a6357', flatShading: true })); body.position.y = 0.55; customer.add(body);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), skin); head.position.y = 1.55; customer.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.44, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: '#3b2a1e', flatShading: true })); hair.position.y = 1.62; customer.add(hair);
    customer.userData.body = body; customer.userData.hair = hair;
    customer.scale.setScalar(1.45);
  }
  customer.traverse((o) => { o.userData.action = 'listen'; });

  // --- pizzalar
  const pizzas = new THREE.Group(); scene.add(pizzas);
  const geoCache = new Map();
  const sliceGeo = (n, i, unequal, tray) => {
    const k = `${n}:${i}:${unequal ? 1 : 0}:${tray ? 1 : 0}`;
    if (!geoCache.has(k)) {
      const g = new THREE.ExtrudeGeometry(sliceShape(n, i, unequal, tray, sliceAngle), { depth: 0.14, bevelEnabled: false, curveSegments: 1 });
      g.rotateX(Math.PI / 2); g.translate(0, 0.14, 0); // şekil y → Z, üst yüz y=0.14
      geoCache.set(k, g);
    }
    return geoCache.get(k);
  };
  const boardRound = new THREE.CylinderGeometry(1.1, 1.1, 0.1, 40);
  const boardTray = new THREE.BoxGeometry(2.3, 0.1, 1.7);
  const blob = new THREE.CircleGeometry(1, 32); blob.rotateX(-Math.PI / 2);
  const plateRound = new THREE.CircleGeometry(0.985, 64); plateRound.rotateX(-Math.PI / 2);
  const plateTray = new THREE.PlaneGeometry(2.08, 1.48); plateTray.rotateX(-Math.PI / 2);
  let layoutKey = '';
  let slices = []; // {mesh, p, i, mid:[dx,dz], lift}

  function rebuild(S) {
    const T = R.task(S);
    const slots = pizzaSlots(S);
    const k = `${S.li}:${S.ti}:${slots.map((s) => S.cut[s.p] || 0).join(',')}`;
    if (k === layoutKey) return;
    layoutKey = k;
    pizzas.clear(); slices = [];
    const tray = T.rep === 'tray';
    for (const slot of slots) {
      const r = slot.r / UNIT;
      const g = new THREE.Group(); g.position.copy(toWorld(slot.x, slot.y)); pizzas.add(g);
      const sh = new THREE.Mesh(blob, M.shadow); sh.position.y = 0.005; sh.scale.set(r * (tray ? 1.25 : 1.18), 1, r * (tray ? 0.92 : 1.18)); g.add(sh);
      const board = new THREE.Mesh(tray ? boardTray : boardRound, [M.boardEdge, M.board, M.boardEdge]);
      if (tray) board.material = M.board;
      board.scale.set(r, 1, r); board.position.y = 0.05; g.add(board);
      // koyu alt tabaka: dilimler arasındaki kesim aralığı koyu çizgi olarak okunur (çizgi = geometri, görselde kesim yok)
      const n0 = S.cut[slot.p] || 0;
      if (n0 > 1) { const pl = new THREE.Mesh(tray ? plateTray : plateRound, M.plate); pl.scale.set(r, 1, r); pl.position.y = 0.102; g.add(pl); }
      const n = S.cut[slot.p] || 0;
      const unequal = T.kind === 'judge' && T.data.unequal && slot.p === 0;
      for (let i = 0; i < Math.max(1, n); i++) {
        const mats = [TOP[tray ? 'tray' : 'round'][0], M.crust];
        const m = new THREE.Mesh(sliceGeo(n, i, unequal, tray), mats);
        m.scale.set(r, 1, r); m.position.y = 0.1;
        let dx = 0, dz = 0;
        if (n > 1) {
          if (tray) { dx = 0; dz = -1; } // tepsi şeridi seçilince geriye/yukarı kalkar
          else { const [a0, a1] = sliceAngle(n, i, unequal); const md = (a0 + a1) / 2; dx = Math.cos(md); dz = Math.sin(md); }
        }
        // kesim aralığı: dilim kendi orta açısı boyunca kayar (alan değişmez) → koyu tahta kesim çizgisi gibi görünür
        const gap = n > 1 && !tray ? 0.035 : 0;
        m.userData = { action: `slice-${slot.p}-${i}`, base: [dx * gap * r, dz * gap * r], dir: [dx, dz], tray, i, n, r };
        g.add(m);
        slices.push({ mesh: m, p: slot.p, i, lift: 0 });
      }
    }
  }

  // --- kazanma konfetisi (reduced-motion: sabit halka)
  const confetti = new THREE.Group(); scene.add(confetti); confetti.visible = false;
  const confGeo = new THREE.PlaneGeometry(0.16, 0.1);
  for (let i = 0; i < 48; i++) {
    const c = new THREE.Mesh(confGeo, new THREE.MeshBasicMaterial({ color: ['#ffd166', '#ef476f', '#3a6357', '#e9b44c'][i % 4], side: THREE.DoubleSide }));
    c.userData.seed = i; confetti.add(c);
  }

  // --- durum
  let W = innerWidth, H = innerHeight, s = 1;
  let S = null, won = false, pulse = null, dirty = true, alive = true, paused = false;
  let lastActive = performance.now(); // ortam animasyonu son etkileşimden 8 sn sonra uyur (pil/ısı); dokunuşla uyanır
  const IDLE_MS = 8000;
  let wasStill = false, lost = false;
  const sel = (p, i) => !!S && (S.sel[p] || []).includes(i);

  function resize(box, w, h) {
    W = w; H = h;
    renderer.setPixelRatio(dprFor());
    renderer.setSize(W, H, false);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    s = fitCamera(cam, box, W, H);
    if (backdrop) {
      const ledgeV = new THREE.Vector3(0, 0.28, -1.25).applyMatrix4(cam.matrixWorldInverse).y;
      const w = (box.w / s) * 1.04, h = w / backdrop.userData.asp;
      backdrop.scale.set(w, h, 1);
      backdrop.position.set(cam.left + (box.x + box.w / 2) / s, ledgeV + 0.25 * h - 0.17 * h, -60); // fırın ağzı görünsün
    }
    dirty = true;
  }
  function update(state, extra) {
    S = state; won = !!extra?.won; pulse = extra?.pulse || null; lastActive = performance.now();
    rebuild(S);
    // seçilen dilim parlak; görevde seçim adımı değilken diğerleri sönük değil (yalnız seçili vurgulanır)
    for (const sl of slices) {
      const tray = sl.mesh.userData.tray;
      sl.mesh.material[0] = sel(sl.p, sl.i) ? TOP[tray ? 'tray' : 'round'][1] : TOP[tray ? 'tray' : 'round'][0];
      sl.mesh.material[1] = sel(sl.p, sl.i) ? M.crustSel : M.crust; // seçili dilimin kenarı parlak sarı: yalnız kalkma değil, renkle de ayrılır
    }
    if (cardMats) {
      const ci = (S.ti * 3 + S.li) % 4;
      const happy = pulse && pulse.kind === 'ok' && performance.now() - pulse.start < 1200;
      card.material = cardMats[ci + (happy || won ? 4 : 0)];
    } else if (customer.userData.body) {
      const hue = (S.ti * 67 + S.li * 31) % 360;
      customer.userData.body.material.color.setHSL(hue / 360, 0.42, 0.42);
    }
    dirty = true;
  }

  // --- dokunma: raycast → eylem kimliği → aynı DOM düğmesi
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  function pick(x, y) {
    ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hits = ray.intersectObjects([...pizzas.children, customer], true);
    for (const h of hits) { const a = h.object.userData.action; if (a) return a; }
    return null;
  }
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; lastActive = performance.now(); });
  canvas.addEventListener('pointercancel', () => { down = null; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) { down = null; return; }
    down = null;
    const a = pick(e.clientX, e.clientY);
    if (a) onTap(a);
  });

  // bağlam kaybı olayının içinde GL kaynakları serbest bırakılmaz (yazılım GL'de kilitlenme); 2D geçişi sonraki göreve ertelenir
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); alive = false; lost = true; setTimeout(() => onLost && onLost(), 0); });
  document.addEventListener('visibilitychange', () => { paused = document.hidden; });

  // --- kare döngüsü + FPS ölçer (kademe düşürme; geri yükseltme yok → salınım yok)
  let acc = 0, frames = 0, last = performance.now(), lastDraw = 0;
  function frame(now) {
    if (!alive || paused || !S) return;
    const still = reduced.matches || fast || now - lastActive > IDLE_MS;
    if (still !== wasStill) { wasStill = still; dirty = true; } // uykuya geçişte son kare durağan konumla çizilir
    const minDt = tier === 'low' ? 1000 / 31 : 0;
    if (now - lastDraw < minDt) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    // dilim kaldırma (yumuşak; reduced-motion'da anında)
    let moving = false;
    for (const sl of slices) {
      const want = sel(sl.p, sl.i) ? 1 : 0;
      const nv = still ? want : sl.lift + (want - sl.lift) * Math.min(1, dt * 12);
      if (Math.abs(nv - sl.lift) > 0.001) moving = true;
      sl.lift = Math.abs(nv - want) < 0.002 ? want : nv;
      const u = sl.mesh.userData, r = u.r;
      sl.mesh.position.set(u.base[0] + u.dir[0] * sl.lift * 0.12 * r, 0.1 + sl.lift * 0.16, u.base[1] + u.dir[1] * sl.lift * 0.12 * r);
    }
    const t = now / 1000;
    customer.position.y = cpos.y + (still ? 0 : Math.sin(t * 2.6) * 0.04);
    fire.intensity = still ? 6 : 6 + Math.sin(t * 7.3) * 0.8 + Math.sin(t * 13.1) * 0.5;
    const pk = pulse && now - pulse.start < 600 ? pulse.kind : null;
    hemi.color.set(pk === 'ok' ? '#f3ffe6' : pk === 'warn' ? '#ffe2da' : '#fff4dc');
    confetti.visible = won;
    if (won) {
      confetti.children.forEach((c, i) => {
        const a = (i / 48) * Math.PI * 2 + (still ? 0 : t * 0.5);
        const fall = still ? 0.5 : ((t * 0.35 + (i * 0.137) % 1) % 1);
        c.position.set(Math.cos(a) * 3.2, 3.2 - fall * 3.4, 1.6 + Math.sin(a) * 2.2);
        c.rotation.set(still ? 0 : t * 3 + i, still ? 0 : t * 2 + i, 0);
      });
    }
    const animating = !still || moving || (won && now - lastActive < IDLE_MS) || pk;
    if (!dirty && !animating) return;
    // yalnız ortam animasyonu (müşteri, fırın ışığı) varsa 30 FPS yeter: pil/ısı tasarrufu; dokunma tepkisi 60 FPS
    if (!dirty && !moving && !pk && now - lastDraw < 1000 / 31) return;
    dirty = false;
    renderer.render(scene, cam);
    lastDraw = now;
    // FPS kademe: 2 sn pencerede ort. < 45 FPS → bir kademe düş
    acc += dt; frames++;
    if (acc >= 2) {
      const fps = frames / acc; acc = 0; frames = 0;
      if (!TIERS.includes(forced) && fps < 45 && tier !== 'low' && animating) {
        tier = TIERS[TIERS.indexOf(tier) + 1];
        renderer.setPixelRatio(dprFor()); renderer.setSize(W, H, false);
        document.documentElement.dataset.quality = tier;
      }
    }
  }

  document.documentElement.dataset.quality = tier;
  return {
    resize, update, frame,
    project: (x, y, h = 0) => projectTo(cam, toWorld(x, y, h), W, H),
    projectWorld: (v) => projectTo(cam, v, W, H),
    customerHead: () => projectTo(cam, new THREE.Vector3(cpos.x, cpos.y + (card ? 2.4 : 2.0), cpos.z), W, H),
    /** dünya px → ekran px ölçeği (2D cam.s karşılığı); eğik bakışta derinlik sıkışması için en küçük eksen */
    scale: () => (s / UNIT) * 0.97, // DEPTH telafisiyle iki eksen ≈ eşit; yan bakış payı %3
    pick,
    /** test kancası: eylem kimliğine ait 3D nesnenin üstünde (DOM düğmesi dışında kalan) bir ekran noktası */
    pointFor(id) {
      const sl = slices.find((x) => x.mesh.userData.action === id);
      if (sl) {
        const u = sl.mesh.userData; const g = sl.mesh.parent;
        const off = u.tray ? new THREE.Vector3(0, 0.25, (u.i % 2 ? -0.62 : 0.62) * u.r) : new THREE.Vector3(u.dir[0] * 0.9 * u.r, 0.25, u.dir[1] * 0.9 * u.r);
        if (u.tray) { const w = 2.1 / u.n; off.x = (-1.05 + (u.i + 0.5) * w) * u.r; }
        if (!u.tray && u.n <= 1) off.set(0.6 * u.r, 0.25, 0.6 * u.r);
        return projectTo(cam, g.position.clone().add(off), W, H);
      }
      if (id === 'listen') return projectTo(cam, new THREE.Vector3(cpos.x, cpos.y + 0.6, cpos.z), W, H);
      return null;
    },
    tier: () => tier,
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries, tier, dpr: renderer.getPixelRatio(), generated: { pizza: !!gPizza, tray: !!gTray, wood: !!gWood, tile: !!gTile, backdrop: !!gBack, cards: !!gCards } }),
    dispose() { alive = false; if (!lost) renderer.dispose(); },
  };
}
