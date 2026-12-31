// Gölge Atölyesi — birinci oda: ressamın gece atölyesi. Yalnız görünüm; doğruluk rules.js + shapes.js'te.
import * as THREE from 'three';
import * as ERA from './era-graphics.js';

const G = window.GOLGE_SHAPES;
const V = (a) => new THREE.Vector3(...a);

const COLOURS = {
  kure: ['#e8e1cf', '#8f8a7a'], silindir: ['#e8e1cf', '#8f8a7a'], koni: ['#e8e1cf', '#8f8a7a'], kase: ['#e8c27a', '#8a5a2a'],
  elma: ['#e4533c', '#8f1f1d'], testi: ['#d98a52', '#8a4424'], sise: ['#f7f3e6', '#aebfc9'], armut: ['#d6c455', '#7d8a24'],
  vazo: ['#3f93a8', '#163f5c'], fincan: ['#efe3cc', '#8d7c9e'], mum: ['#f2d596', '#b7652f'], caydanlik: ['#dd9055', '#7c3b22'],
  limon: ['#f4d94e', '#a8871f'], muz: ['#f0d455', '#9a7a22'], uzum: ['#9a63b8', '#43215e'], lale: ['#e8567a', '#7a1f4a'], fener: ['#f2a84a', '#8f3a1f'], surahi: ['#5fb6c9', '#1f4f72'],
  vazoSol: ['#3f93a8', '#163f5c'], vazoSag: ['#3f93a8', '#163f5c'], testiSag: ['#d98a52', '#8a4424'], surahiSag: ['#5fb6c9', '#1f4f72'],
  testiAyna: ['#d98a52', '#8a4424'], testiIki: ['#d98a52', '#8a4424'], caydanlikAyna: ['#d0683f', '#6f2c1c'], caydanlikKulp: ['#d0683f', '#6f2c1c'], vazoSagDar: ['#3f93a8', '#163f5c'], vazoSagAlt: ['#3f93a8', '#163f5c'], profilSol: ['#7b5aa8', '#33204f'], profilSag: ['#7b5aa8', '#33204f'],
};

// Sık değişen tuvaller işlemcide tutulur: ekran kartından geri okuma çözüm anında kareyi takıltıyordu.
const CPU = { willReadFrequently: true };
export function createRoom(canvas, { reducedMotion }) {
  const settings = { quality: 'HIGH', reducedMotion };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
  ERA.configureRenderer(THREE, renderer, settings);
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0d18');
  const camera = new THREE.PerspectiveCamera(34, 1.6, 0.3, 40);
  const HOME = { pos: V([0, 2.1, 9.2]), look: V([0, 1.9, 0]) };
  const CLOSE = { pos: V([-3.1, 3, 5.7]), look: V([-3.3, 3.2, 0]) };
  const eye = { pos: HOME.pos.clone(), look: HOME.look.clone(), goal: HOME, finale: false };

  // ---- dokular
  const loader = new THREE.TextureLoader();
  const picture = (name, repeat) => {
    const t = loader.load(`./assets/img/${name}.webp`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
  };
  const grain = ERA.createNoiseMaps(THREE, { seed: 7, size: 128, cells: 12, repeat: 5 });
  const std = (o) => new THREE.MeshStandardMaterial(o);

  // Metal ve cam için küçük bir çevre yansıması (sıcak lamba yanı, soğuk pencere yanı).
  {
    const env = new THREE.Scene();
    env.background = new THREE.Color('#1a1420');
    const panel = (col, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    panel('#ffd9a0', -4, 2, 3, 3, 3); panel('#6d86c8', 5, 1, 0, 2, 4); panel('#8a6a4a', 0, -4, 0, 8, 8); panel('#3a3148', 0, 5, 0, 8, 8); panel('#fff1d8', 1, 1.5, 5, 1.5, 1);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();
  }

  // ---- ışıklar: tek gölge veren lamba
  const lamp = new THREE.SpotLight('#ffca86', 0, 0, 0.47, 0.85, 0);
  lamp.position.copy(V(G.LAMP));
  lamp.target.position.set(G.WALL[0], G.WALL[1] - 0.15, 0);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1536, 1536);
  lamp.shadow.camera.near = 0.6;
  lamp.shadow.camera.far = 9;
  lamp.shadow.bias = -0.0006;
  lamp.shadow.normalBias = 0.02;
  lamp.shadow.radius = 2.2;
  const hemi = new THREE.HemisphereLight('#5566a8', '#2a1c12', 0.85);
  const moon = new THREE.DirectionalLight('#8fa8ee', 0.5);
  moon.position.set(5, 4, 3);
  const warm = new THREE.PointLight('#ffb46a', 0, 6, 1.4);
  warm.position.set(2.0, 2.1, 2.6);
  const shelfLight = new THREE.PointLight('#ffa95c', 0, 3.2, 1.2); // raftaki küçük mum ışığı
  shelfLight.position.set(-3.4, 2.5, 1.1);
  scene.add(lamp, lamp.target, hemi, moon, warm, shelfLight);

  const studio = new THREE.Group(), attic = new THREE.Group(), green = new THREE.Group(), stage = new THREE.Group(), roundTable = new THREE.Group();
  scene.add(studio, attic, green, stage, roundTable);
  let deco = scene; // süsleme parçaları hangi odaya ekleniyor
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = deco) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);

  // ---- duvar, lambri, zemin
  const wall = add(new THREE.PlaneGeometry(20, 9), std({ map: picture('wall', [5, 2.25]), color: '#e8d3b2', roughness: 0.96, normalMap: grain.normalMap, normalScale: new THREE.Vector2(0.25, 0.25) }), 0, 4.5, 0);
  wall.receiveShadow = true;
  const panelling = std({ color: '#27444a', roughness: 0.7, roughnessMap: grain.roughnessMap });
  box(20, 0.5, 0.05, panelling, 0, 0.25, 0.025).receiveShadow = true;
  box(20, 0.07, 0.12, std({ color: '#7a5130', roughness: 0.5 }), 0, 0.53, 0.06).receiveShadow = true;
  for (let x = -7; x <= 7; x += 1.4) box(1.05, 0.28, 0.02, std({ color: '#2f535a', roughness: 0.65 }), x, 0.25, 0.06).receiveShadow = true;
  const floor = add(new THREE.PlaneGeometry(20, 12), std({ map: picture('floor', [6, 3.6]), color: '#a98a6c', roughness: 0.62 }), 0, 0, 6);
  floor.rotation.x = -Math.PI / 2;

  const wood = std({ color: '#6b4326', roughness: 0.48 });
  const darkWood = std({ color: '#3d2616', roughness: 0.55 });
  const gilt = std({ color: '#b98d3f', metalness: 0.75, roughness: 0.32 });
  const brass = std({ color: '#c9964e', metalness: 0.8, roughness: 0.3 });

  deco = studio;
  // ---- galeri: bulunan gölge resimleri sol duvardaki iki çerçeveye asılır (cevap gösteren hazır tablo yok)
  const galleryArt = [0, 1].map(() => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 270;
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    return { c, map, mat: std({ map, roughness: 0.6, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.32 }) };
  });
  function paintGallery(hung) {
    galleryArt.forEach(({ c, map }, i) => {
      const x = c.getContext('2d', CPU), list = hung[i];
      const sky = x.createLinearGradient(0, 0, 0, c.height);
      sky.addColorStop(0, '#e9dcbc'); sky.addColorStop(0.68, '#d8bf94'); sky.addColorStop(0.69, '#8a6240'); sky.addColorStop(1, '#5d3f2a');
      x.fillStyle = sky; x.fillRect(0, 0, c.width, c.height);
      if (!list) { // henüz resim yok: boş tuval, füzenle birkaç deneme çizgisi
        x.strokeStyle = 'rgba(80,60,40,.35)'; x.lineWidth = 3;
        for (let n = 0; n < 5; n++) { x.beginPath(); x.moveTo(60 + n * 55, 150 + (n % 2) * 14); x.quadraticCurveTo(100 + n * 50, 60 + n * 8, 150 + n * 45, 150); x.stroke(); }
      } else {
        const polys = list.map((p) => G.SILHOUETTES[p.shape].map((poly) => { const f = Math.abs(p.roll) === 180 ? -1 : 1; return poly.map(([a, b]) => [p.x + a * f * p.k, p.y + b * f * p.k]); }));
        const all = polys.flat(2), xs = all.map((q) => q[0]), ys = all.map((q) => q[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const k = Math.min((c.width * 0.82) / (x1 - x0), (c.height * 0.8) / (y1 - y0));
        const px = (a) => c.width / 2 + (a - (x0 + x1) / 2) * k, py = (b) => c.height / 2 - (b - (y0 + y1) / 2) * k;
        list.forEach((p, n) => {
          const [light, dark] = COLOURS[p.shape];
          const g = x.createLinearGradient(0, py(p.y + p.k), 0, py(p.y - p.k)); g.addColorStop(0, light); g.addColorStop(1, dark);
          x.fillStyle = g;
          for (const poly of polys[n]) { x.beginPath(); poly.forEach(([a, b], m) => (m ? x.lineTo(px(a), py(b)) : x.moveTo(px(a), py(b)))); x.closePath(); x.fill(); }
        });
      }
      map.needsUpdate = true;
    });
  }
  function hang(i, x, y, w, h) {
    add(new THREE.PlaneGeometry(w, h), galleryArt[i].mat, x, y, 0.065, scene);
    const b = 0.09;
    for (const [fw, fh, dx, dy] of [[w + b * 2, b, 0, h / 2 + b / 2], [w + b * 2, b, 0, -h / 2 - b / 2], [b, h, -w / 2 - b / 2, 0], [b, h, w / 2 + b / 2, 0]]) box(fw, fh, 0.11, gilt, x + dx, y + dy, 0.06, scene);
  }

  hang(0, -3.15, 3.25, 1.3, 0.88);
  hang(1, -1.75, 3.62, 0.9, 0.61);
  paintGallery([]);

  // ---- raf ve kavanozlar
  box(1.7, 0.07, 0.32, wood, -3.2, 1.78, 0.17);
  for (const dx of [-0.6, 0.6]) box(0.07, 0.3, 0.24, darkWood, -3.2 + dx, 1.6, 0.14);
  const jar = (x, r, h, colour, glass) => {
    const pts = [[0, 0], [r, 0], [r, h * 0.72], [r * 0.55, h * 0.84], [r * 0.55, h], [r * 0.66, h * 1.03]].map((p) => new THREE.Vector2(...p));
    add(new THREE.LatheGeometry(pts, 24), std({ color: colour, roughness: glass ? 0.12 : 0.6, metalness: glass ? 0.2 : 0, side: THREE.DoubleSide }), x, 1.815, 0.17);
  };
  jar(-3.85, 0.13, 0.34, '#2e6a5c', true); jar(-3.52, 0.1, 0.24, '#a5532f'); jar(-3.22, 0.09, 0.45, '#31517a', true); jar(-2.62, 0.14, 0.27, '#c3a46e');
  for (let i = 0; i < 5; i++) { // fırçalar
    const g = new THREE.Group();
    g.position.set(-2.62, 2.08, 0.17); g.rotation.z = (i - 2) * 0.17; studio.add(g);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), wood, 0, 0.19, 0, g);
    add(new THREE.ConeGeometry(0.026, 0.1, 8), std({ color: ['#8a3b2a', '#2f4f7a', '#c9a35a', '#3f6b45', '#222'][i], roughness: 0.8 }), 0, 0.44, 0, g);
  }

  // ---- pencere (sağda, ay ışığı) ve perde
  const wx = 3.98, wy = 3.02;
  add(new THREE.PlaneGeometry(1.25, 1.85), new THREE.MeshBasicMaterial({ map: picture('window'), color: '#d8ddf0' }), wx, wy, 0.03);
  for (const [w, h, x, y, d] of [[1.45, 0.11, 0, 0.98, 0.14], [1.6, 0.11, 0, -0.98, 0.3], [0.1, 1.95, -0.67, 0, 0.14], [0.1, 1.95, 0.67, 0, 0.14], [0.05, 1.85, 0, 0, 0.08], [1.25, 0.05, 0, 0.22, 0.08]]) box(w, h, d, darkWood, wx + x, wy + y, d / 2);
  const curtain = (x, w, flip) => {
    const geo = new THREE.PlaneGeometry(w, 2.6, 40, 1);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * Math.PI * 7) * 0.07 * (1 - 0.3 * (p.getY(i) / 2.6)));
    geo.computeVertexNormals();
    add(geo, std({ color: '#6e2430', roughness: 0.92, side: THREE.DoubleSide }), x, 2.95, 0.22).scale.x = flip;
  };
  curtain(wx + 0.92, 0.55, 1);
  box(2.4, 0.06, 0.06, brass, wx + 0.1, 4.28, 0.25);

  // ---- natürmort masası (sağ önde) ve örtü
  const TABLE = V([2.55, 0.82, 1.15]);
  {
    const g = new THREE.Group(); g.position.set(TABLE.x, 0, TABLE.z); roundTable.add(g);
    add(new THREE.CylinderGeometry(0.92, 0.92, 0.07, 48), wood, 0, TABLE.y - 0.055, 0, g);
    add(new THREE.CylinderGeometry(0.07, 0.11, TABLE.y - 0.1, 16), darkWood, 0, (TABLE.y - 0.1) / 2, 0, g);
    add(new THREE.CylinderGeometry(0.42, 0.5, 0.07, 32), darkWood, 0, 0.04, 0, g);
    const cloth = new THREE.CylinderGeometry(0.95, 1.06, 0.36, 72, 4, true);
    const p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)), drop = (0.18 - p.getY(i)) / 0.36, r = 1 + Math.sin(a * 11) * 0.07 * drop;
      p.setXYZ(i, p.getX(i) * r, p.getY(i), p.getZ(i) * r);
    }
    cloth.computeVertexNormals();
    const linen = std({ color: '#d9ccae', roughness: 0.95, normalMap: grain.normalMap, side: THREE.DoubleSide });
    add(cloth, linen, 0, TABLE.y - 0.19, 0, g);
    add(new THREE.CircleGeometry(0.95, 72), linen, 0, TABLE.y - 0.008, 0, g).rotation.x = -Math.PI / 2;
  }

  { // masanın üstünde ressamın malzemeleri (yalnız dekor, oyuna katılmaz)
    const g = new THREE.Group(); g.position.set(TABLE.x, TABLE.y, TABLE.z); roundTable.add(g);
    const pot = (x, z, r, h, colour, rough) => add(new THREE.CylinderGeometry(r, r * 0.82, h, 24), std({ color: colour, roughness: rough }), x, h / 2, z, g);
    pot(0.36, -0.2, 0.14, 0.3, '#31517a', 0.2); pot(0.62, 0.12, 0.1, 0.17, '#a5532f', 0.5); pot(-0.52, 0.16, 0.09, 0.12, '#2e6a5c', 0.25);
    for (let i = 0; i < 5; i++) { const b = new THREE.Group(); b.position.set(0.36, 0.24, -0.2); b.rotation.z = (i - 2) * 0.2; g.add(b); add(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), darkWood, 0, 0.17, 0, b); add(new THREE.ConeGeometry(0.028, 0.1, 8), std({ color: ['#c9a35a', '#8a3b2a', '#eee3cc', '#3f6b45', '#2f4f7a'][i], roughness: 0.8 }), 0, 0.4, 0, b); }
    add(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 32), wood, -0.12, 0.012, 0.3, g).scale.z = 0.66;
    ['#d8452f', '#e6b93a', '#3a6fb0', '#f4efe2', '#3f8a55'].forEach((c, i) => { add(new THREE.SphereGeometry(0.035, 12, 8), std({ color: c, roughness: 0.3 }), -0.28 + i * 0.08, 0.03, 0.27 + (i % 2) * 0.08, g).scale.y = 0.45; });
  }

  // ---- çatı katı: kirişler, yuvarlak pencere, sandık, ters duran tuvaller
  deco = attic;
  for (const [x, rz] of [[-4.3, -0.62], [4.3, 0.62], [-0.5, -0.62], [1.9, 0.62]]) box(0.2, 3.4, 0.16, darkWood, x, Math.abs(x) > 4 ? 4.55 : 5.75, 0.1).rotation.z = rz;
  box(10, 0.2, 0.18, darkWood, 0, 4.55, 0.12);
  add(new THREE.CircleGeometry(0.66, 48), new THREE.MeshBasicMaterial({ map: picture('window'), color: '#c8d6ff' }), 3.95, 3.0, 0.03);
  add(new THREE.TorusGeometry(0.68, 0.07, 12, 56), darkWood, 3.95, 3.0, 0.06);
  box(1.34, 0.05, 0.08, darkWood, 3.95, 3.0, 0.05); box(0.05, 1.34, 0.08, darkWood, 3.95, 3.0, 0.05);
  box(1.3, 0.7, 0.6, wood, -3.5, 0.37, 0.5); box(1.36, 0.14, 0.66, darkWood, -3.5, 0.78, 0.5);
  for (const dx of [-0.45, 0.45]) box(0.08, 0.86, 0.68, brass, -3.5 + dx, 0.43, 0.5);
  // Sandığın üstünde boş tuvaller.
  for (const [w, h, x, y, z, rz] of [[0.9, 0.62, -3.62, 1.5, 0.1, 0.05], [0.84, 0.56, -3.2, 1.22, 0.34, -0.09]]) {
    const m = box(w + 0.1, h + 0.1, 0.06, darkWood, x, y, z), art = add(new THREE.PlaneGeometry(w, h), std({ color: '#cbbd9a', roughness: 0.9, emissive: '#cbbd9a', emissiveIntensity: 0.14 }), x, y, z + 0.04);
    m.rotation.z = art.rotation.z = rz;
  }
  // ---- sera: cam bölmeleri ve saksılar
  deco = green;
  const frameMat = std({ color: '#d7d2bd', roughness: 0.6 });
  for (const side of [-1, 1]) {
    const gx = side < 0 ? -5.05 : 4.2; // sol bölme galeri resimlerinin yanında durur
    add(new THREE.PlaneGeometry(1.9, 3.2), new THREE.MeshBasicMaterial({ map: picture('window'), color: '#8fc7b4' }), gx, 2.6, 0.02);
    for (const dx of [-0.95, -0.32, 0.32, 0.95]) box(0.06, 3.25, 0.08, frameMat, gx + dx, 2.6, 0.05);
    for (const dy of [-1.6, -0.55, 0.55, 1.6]) box(1.96, 0.06, 0.08, frameMat, gx, 2.6 + dy, 0.05);
  }
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.2, 0.22, 0.02, 0.62); leafShape.quadraticCurveTo(-0.2, 0.25, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape);
  const leaves = ['#3f7a4a', '#2f6340', '#5c9150'].map((c) => std({ color: c, roughness: 0.6, side: THREE.DoubleSide }));
  for (const [x, z, k] of [[-3.7, 0.55, 1.25], [-2.85, 0.4, 0.8], [3.75, 0.5, 1.15], [2.95, 0.3, 0.7]]) {
    add(new THREE.CylinderGeometry(0.24 * k, 0.17 * k, 0.42 * k, 24), std({ color: '#b4603a', roughness: 0.75 }), x, 0.21 * k, z);
    for (let i = 0; i < 16; i++) { const m = add(leafGeo, leaves[i % 3], x, 0.4 * k, z + (i % 5) * 0.03); m.rotation.z = ((i / 15) - 0.5) * 2.2; m.rotation.y = (i % 3 - 1) * 0.6; m.scale.setScalar(k * (0.9 + (i % 4) * 0.22)); }
  }
  // ---- sahne: kadife perdeler, saçak, ayak ışıkları
  deco = stage;
  const velvet = std({ color: '#7a1f2e', roughness: 0.95, side: THREE.DoubleSide });
  const drape = (x, y, w, h, waves) => {
    const geo = new THREE.PlaneGeometry(w, h, 60, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * Math.PI * waves) * 0.11);
    geo.computeVertexNormals();
    add(geo, velvet, x, y, 0.3);
  };
  drape(-4.85, 2.5, 1.7, 5, 9); drape(4.6, 2.5, 1.7, 5, 9); drape(0, 4.55, 10, 0.7, 34);
  box(10, 0.05, 0.06, brass, 0, 4.18, 0.45);
  for (let x = -3; x <= 3; x += 0.75) { add(new THREE.SphereGeometry(0.06, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffd999', toneMapped: false }), x, 0.6, 0.2); add(new THREE.CylinderGeometry(0.09, 0.11, 0.09, 16), brass, x, 0.54, 0.2); }
  deco = scene;

  // ---- gaz lambası: alevi tam ışık noktasında (gölge ışınları buradan çıkar)
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false });
  let glow, flame, lampBody, lampStand, lampFoot;
  {
    const g = new THREE.Group(); g.position.copy(V(G.LAMP)); scene.add(g);
    const lathe = (pts, mat) => add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 40), mat, 0, 0, 0, g);
    const body = std({ color: '#c99a4c', metalness: 0.85, roughness: 0.25, emissive: '#3a2108', side: THREE.DoubleSide });
    lathe([[0, -0.52], [0.17, -0.52], [0.18, -0.49], [0.06, -0.44], [0.05, -0.34], [0.14, -0.29], [0.16, -0.23], [0.12, -0.17], [0.055, -0.15], [0.065, -0.12], [0.075, -0.09], [0.05, -0.085]], body);
    lathe([[0.062, -0.1], [0.095, -0.045], [0.1, 0.02], [0.062, 0.1], [0.045, 0.19], [0.05, 0.27]], new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    add(new THREE.TorusGeometry(0.05, 0.007, 8, 32), body, 0, 0.27, 0, g).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(0.068, 0.012, 8, 32), body, 0, -0.095, 0, g).rotation.x = Math.PI / 2;
    flame = add(new THREE.SphereGeometry(0.03, 20, 14), bulbMat, 0, 0, 0, g);
    flame.scale.set(1, 1.9, 1);
    lampBody = g;
    lampStand = add(new THREE.CylinderGeometry(0.04, 0.05, 1, 12), darkWood, G.LAMP[0], 0, G.LAMP[2]);
    lampFoot = add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 32), darkWood, G.LAMP[0], 0.03, G.LAMP[2]);
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,224,160,0.85)'); gr.addColorStop(0.35, 'rgba(255,180,90,0.25)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    glow.position.copy(V(G.LAMP)); glow.scale.set(0.85, 0.85, 1); scene.add(glow);
  }

  // ---- ışıkta süzülen toz
  const dustGeo = new THREE.BufferGeometry();
  {
    const p = [];
    let s = 41; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 160; i++) {
      const t = 0.15 + r() * 0.8, a = r() * Math.PI * 2, q = Math.sqrt(r()) * 1.7 * t;
      p.push(G.LAMP[0] + (G.WALL[0] - G.LAMP[0]) * t + Math.cos(a) * q, G.LAMP[1] + (G.WALL[1] - G.LAMP[1]) * t + Math.sin(a) * q, G.LAMP[2] * (1 - t) + (r() - 0.5) * 0.4);
    }
    dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  }
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffd9a8', size: 0.017, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // ---- havada asılı heykeller (en çok üç parça). Malzeme odaya/seviyeye göre değişir.
  const MATS = {
    brass: { m: 0.75, r: 0.34, c: ['#d79a50', '#b9773f', '#e8b968', '#8f7a52'] },
    wood: { m: 0, r: 0.62, c: ['#a8703f', '#7a4a26', '#c29160', '#5d3a22'] },
    porcelain: { m: 0.05, r: 0.16, c: ['#f4efe3', '#f4efe3', '#2f5fa8', '#e6ddc8'] },
    copper: { m: 0.85, r: 0.28, c: ['#c96f45', '#8f4a2e', '#e0926a', '#4f8f7c'] },
    wire: { m: 0.9, r: 0.22, c: ['#c3c9d2', '#8d96a6', '#e2e6ec', '#6d7482'] },
    iron: { m: 0.65, r: 0.5, c: ['#7d7f88', '#53565f', '#9a8f80', '#6e4a3a'] },
  };
  const materials = Object.fromEntries(Object.entries(MATS).map(([k, v]) => [k, std({ color: '#ffffff', metalness: v.m, roughness: v.r, vertexColors: true, side: THREE.DoubleSide, flatShading: true, transparent: true })])); // saydamlık baştan açık: çözülünce gölgelendirici yeniden derlenmez
  const drop = (g) => { scene.remove(g); }; // geometriler önbellekte paylaşılır
  const EXTRA = [new THREE.TorusGeometry(0.75, 0.2, 8, 20), new THREE.OctahedronGeometry(0.9), new THREE.CylinderGeometry(0.26, 0.26, 2, 10), new THREE.ConeGeometry(0.7, 1.5, 8)];
  const geometries = new Map();
  function sculptureMesh(piece, mat) {
    const data = G.sculpture(piece.shape, G.shapeOpts(piece));
    const key = `${JSON.stringify(G.shapeOpts(piece))}:${piece.shape}:${mat}`;
    const C = data.centre;
    if (!geometries.has(key)) {
      const g = new THREE.BufferGeometry(), pos = new Float32Array(data.positions.length), col = new Float32Array(data.positions.length);
      const tones = MATS[mat].c.map((c) => new THREE.Color(c));
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] = data.positions[i] - C[0]; pos[i + 1] = data.positions[i + 1] - C[1]; pos[i + 2] = data.positions[i + 2] - C[2];
        const tone = tones[Math.abs(data.part[Math.floor(i / 9)]) % 4];
        col.set([tone.r, tone.g, tone.b], i);
      }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.computeVertexNormals();
      geometries.set(key, g);
    }
    const holder = new THREE.Group(); holder.matrixAutoUpdate = false; holder.userData.centre = C;
    const body = new THREE.Mesh(geometries.get(key), materials[mat]); body.castShadow = true; holder.add(body);
    data.extras.forEach((e, i) => {
      const m = new THREE.Mesh(EXTRA[e.kind], extraMats[i % 3]);
      m.position.set(e.position[0] - C[0], e.position[1] - C[1], e.position[2] - C[2]);
      m.scale.setScalar(e.size * 0.55); m.rotation.set(e.turn * 0.4, e.turn * 0.7, e.turn); m.castShadow = true;
      holder.add(m);
    });
    return holder;
  }
  const extraMats = [std({ color: '#c9a35a', metalness: 0.8, roughness: 0.3, transparent: true }), std({ color: '#5f6470', metalness: 0.7, roughness: 0.45, transparent: true }), std({ color: '#8a5a34', roughness: 0.6, transparent: true })];

  // Bulununca parçalar gözden silinir ama gölge vermeyi sürdürür.
  const pieceMats = [...Object.values(materials), ...extraMats];
  let seen = 1;
  function fade(dt) {
    const goal = sway || vanish ? 0 : 1; // bulunan resmin üstünde parça kalmaz; gölge vermeyi sürdürür
    if (seen === goal) return;
    seen = reducedMotion ? goal : seen + (goal - seen) * Math.min(1, dt * 2.6);
    if (Math.abs(seen - goal) < 0.01) seen = goal;
    for (const m of pieceMats) { m.opacity = seen; m.depthWrite = seen === 1; }
  }

  // Seçilecek parçalar sağda asılıdır (gölge vermez). Her biri gölgesini verecek yöne dönük durur:
  // dış çizgisi eskizle ya da hazır yarıyla karşılaştırılabilir. Dokunulan parça lambanın önüne geçer.
  const candMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
  let cands = [], candKey = '', candAt = [];
  function outlineMesh(piece) {
    const data = G.sculpture(piece.shape, { ...G.shapeOpts(piece), decoys: false });
    const pos = new Float32Array(data.positions.length), col = new Float32Array(data.positions.length);
    const tones = ['#fff2d2', '#e9c57e', '#ffe3a8', '#d5a862'].map((c) => new THREE.Color(c));
    for (let i = 0; i < pos.length; i += 3) {
      const z = data.positions[i + 2], k = G.LAMP[2] / (G.LAMP[2] - z);
      pos[i] = G.LAMP[0] + (data.positions[i] - G.LAMP[0]) * k; pos[i + 1] = G.LAMP[1] + (data.positions[i + 1] - G.LAMP[1]) * k; pos[i + 2] = z * 0.1;
      const tone = tones[Math.abs(data.part[Math.floor(i / 9)]) % 4];
      col.set([tone.r, tone.g, tone.b], i);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeBoundingBox();
    const size = g.boundingBox.getSize(new THREE.Vector3()), mid = g.boundingBox.getCenter(new THREE.Vector3());
    g.translate(-mid.x, -mid.y, -mid.z);
    const m = new THREE.Mesh(g, candMat); m.matrixAutoUpdate = false; m.userData.size = Math.max(size.x, size.y);
    return m;
  }
  function setCandidates(t, show) {
    const key = show ? `${t.choose.options}:${t.pieces[t.choose.i].k}` : '';
    if (key === candKey) return;
    candKey = key;
    for (const c of cands) { scene.remove(c); c.geometry.dispose(); }
    cands = !show ? [] : t.choose.options.map((shape) => { const m = outlineMesh({ ...t.pieces[t.choose.i], shape }); scene.add(m); return m; });
  }
  function placeCandidates() {
    const w = canvas.clientWidth, h = canvas.clientHeight, ray = new THREE.Raycaster();
    candAt = cands.map((c, i) => {
      const at = { x: w * 0.865, y: h * (0.23 + i * 0.205) };
      ray.setFromCamera(new THREE.Vector2((at.x / w) * 2 - 1, 1 - (at.y / h) * 2), camera);
      const p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, (1.3 - ray.ray.origin.z) / ray.ray.direction.z);
      const perUnit = Math.abs(project([p.x + 1, p.y, p.z]).x - at.x), s = (h * 0.15) / (c.userData.size * perUnit);
      c.matrix.makeScale(s, s, s).setPosition(p);
      c.matrixWorldNeedsUpdate = true;
      return at;
    });
  }
  // İkinci lamba: yalnız iki lambalı görevde görünür.
  const second = [lampBody, lampStand, lampFoot].map((m) => m.clone());
  for (const m of second) { m.visible = false; scene.add(m); }
  const stemB = Math.max(0.05, G.LAMP_B[1] - 0.55);
  second[0].position.set(...G.LAMP_B); second[1].position.set(G.LAMP_B[0], stemB / 2, G.LAMP_B[2]); second[1].scale.y = stemB; second[2].position.set(G.LAMP_B[0], 0.03, G.LAMP_B[2]);

  // ---- son seviye: duvardaki resme seçilen çerçeve
  const picFrame = new THREE.Group(); scene.add(picFrame);
  const frameMats = ['#c49a45', '#5a3620', '#2d6472'].map((c, i) => std({ color: c, metalness: i ? 0.1 : 0.75, roughness: 0.35 }));
  const frameBars = [[4.7, 0.14, 0, 1.55], [4.7, 0.14, 0, -1.3], [0.14, 2.85, -2.3, 0.12], [0.14, 2.85, 2.3, 0.12]].map(([w, h, x, y]) => box(w, h, 0.09, frameMats[0], G.WALL[0] + x, G.WALL[1] + y, 0.05, picFrame));
  picFrame.visible = false;

  // ---- duvar: ipucu çizgisi ve hedef halkası (ayrı düzlem); bulunan gölge ise duvarın kendisinde renklenir
  const WW = G.W * G.CELL, WH = G.H * G.CELL, PPU = 150;
  const sheetCanvas = () => { const c = document.createElement('canvas'); c.width = Math.round(WW * PPU); c.height = Math.round(WH * PPU); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return { c, t, ink: c.getContext('2d', CPU) }; };
  const lineSheet = sheetCanvas(), hueSheet = sheetCanvas();
  add(new THREE.PlaneGeometry(WW, WH), new THREE.MeshBasicMaterial({ map: lineSheet.t, transparent: true, depthWrite: false, toneMapped: false }), G.WALL[0], G.WALL[1], 0.012, scene);
  const hue = { uHue: { value: hueSheet.t }, uReveal: { value: 0 }, uTime: { value: 0 } };
  wall.material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, hue);
    sh.vertexShader = 'varying vec3 vSpot;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vSpot;\nuniform sampler2D uHue;\nuniform float uReveal;\nuniform float uTime;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
  #if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
  if (uReveal > 0.0) {
    vec2 q = (vSpot.xy - vec2(${G.WALL[0].toFixed(3)}, ${G.WALL[1].toFixed(3)})) / vec2(${WW.toFixed(3)}, ${WH.toFixed(3)}) + 0.5;
    if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
      SpotLightShadow sl = spotLightShadows[ 0 ];
      float open_ = getShadow( spotShadowMap[ 0 ], sl.shadowMapSize, sl.shadowIntensity, sl.shadowBias, sl.shadowRadius, vSpotLightCoord[ 0 ] );
      vec4 c = texture2D( uHue, q );
      // Boya alttan yukarı yürür; sonra gölgenin içinde ışıltı dolaşır.
      float risen = smoothstep( 0.0, 0.08, uReveal * 1.15 - q.y );
      float wave = 0.92 + 0.14 * sin( vSpot.y * 7.0 + vSpot.x * 3.0 - uTime * 2.2 );
      outgoingLight = mix( outgoingLight, c.rgb * wave, c.a * ( 1.0 - open_ ) * risen * 0.96 );
      outgoingLight += vec3( 1.0, 0.72, 0.32 ) * c.a * risen * open_ * ( 1.0 - open_ ) * ( 2.2 + 0.6 * sin( uTime * 3.0 ) );
    }
  }
  #endif
  #include <opaque_fragment>`);
  };
  const toPx = (x, y) => [(x + WW / 2) * PPU, (WH / 2 - y) * PPU];
  let wallSpec = null, wallKey = '', wallAge = 0;
  function trace(ink, polys) {
    ink.beginPath();
    for (const poly of polys) {
      let area = 0;
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; }
      const pts = area < 0 ? [...poly].reverse() : poly; // birleşim için aynı yön
      pts.forEach(([x, y], i) => { const [px, py] = toPx(x, y); if (i) ink.lineTo(px, py); else ink.moveTo(px, py); });
      ink.closePath();
    }
  }
  const placed = (p) => { const f = Math.abs(p.roll || 0) === 180 ? -1 : 1; return G.SILHOUETTES[p.shape].map((poly) => poly.map(([x, y]) => [x * f * p.k + p.at[0], y * f * p.k + p.at[1]])); };
  function outline(polys, colour, width, dash) {
    const ink = lineSheet.ink;
    ink.save();
    trace(ink, polys); ink.setLineDash(dash); ink.lineWidth = width; ink.strokeStyle = colour; ink.stroke();
    ink.globalCompositeOperation = 'destination-out'; ink.fill(); // iç çizgiler silinir
    ink.restore();
  }
  function paint() {
    const w = wallSpec, ink = lineSheet.ink, col = hueSheet.ink;
    ink.clearRect(0, 0, lineSheet.c.width, lineSheet.c.height);
    col.clearRect(0, 0, hueSheet.c.width, hueSheet.c.height);
    if (w.box) { const [px, py] = toPx(w.box[0] - w.box[2] / 2, w.box[1] + w.box[3] / 2); ink.setLineDash([]); ink.lineWidth = 5; ink.strokeStyle = 'rgba(255,230,180,.8)'; ink.strokeRect(px, py, w.box[2] * PPU, w.box[3] * PPU); }
    for (const m of w.mural || []) { // duvara boyanmış yarım resim
      const polys = placed(m).filter((_, i) => m.parts.includes(i));
      ink.save(); ink.setLineDash([]); ink.lineJoin = 'round';
      trace(ink, polys); ink.lineWidth = 9; ink.strokeStyle = 'rgba(58,32,16,.95)'; ink.stroke(); ink.fillStyle = COLOURS[m.shape][1]; ink.globalAlpha = 0.92; ink.fill();
      ink.restore();
    }
    if (w.gap) { trace(ink, [w.gap]); ink.save(); ink.setLineDash([]); ink.fillStyle = 'rgba(255,205,105,.82)'; ink.fill(); ink.lineWidth = 6; ink.strokeStyle = 'rgba(70,38,14,.95)'; ink.stroke(); ink.restore(); }
    if (w.sketch) { ink.save(); ink.setLineDash([]); ink.lineWidth = 4; for (const p of w.sketch) { const [light] = COLOURS[p.shape]; trace(ink, placed(p)); ink.strokeStyle = 'rgba(50,28,14,.9)'; ink.stroke(); ink.fillStyle = light; ink.fill(); } ink.restore(); }
    for (const c of w.circles || []) { const [px, py] = toPx(...c); ink.beginPath(); ink.arc(px, py, 22, 0, 7); ink.setLineDash([7, 7]); ink.lineWidth = 5; ink.strokeStyle = 'rgba(255,244,218,.75)'; ink.stroke(); ink.setLineDash([]); }
    for (const p of w.ghost || []) outline(placed(p), 'rgba(255,240,210,.75)', 8, [17, 12]);
    for (const p of w.paint || []) {
      const [light, dark] = COLOURS[p.shape], polys = placed(p), ys = polys.flat().map((q) => q[1]), [, y0] = toPx(0, Math.max(...ys)), [, y1] = toPx(0, Math.min(...ys)), [cx] = toPx(p.at[0], 0);
      const g = col.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, light); g.addColorStop(1, dark);
      col.save();
      col.fillStyle = col.strokeStyle = g; col.lineJoin = col.lineCap = 'round';
      trace(col, polys); col.lineWidth = 26; col.stroke(); // taşma payı: gerçek gölgenin kenarı da boyansın
      col.strokeStyle = 'rgba(48,24,12,.85)'; col.lineWidth = 11; col.stroke(); col.fill(); // koyu kenar: öndeki, arkadakinden ayrılır
      col.globalCompositeOperation = 'source-atop';
      const hi = col.createRadialGradient(cx - 30, y0 + (y1 - y0) * 0.35, 4, cx - 30, y0 + (y1 - y0) * 0.35, (y1 - y0) * 0.45);
      hi.addColorStop(0, 'rgba(255,250,232,.55)'); hi.addColorStop(1, 'rgba(255,250,232,0)');
      col.fillStyle = hi; col.fillRect(cx - (y1 - y0), y0, (y1 - y0) * 2, y1 - y0);
      col.restore();
    }
    lineSheet.t.needsUpdate = true; hueSheet.t.needsUpdate = true;
  }

  // ---- kompozisyon yardım çizgileri (üçgen ve simetri ekseni)
  const lines = new THREE.Group(); scene.add(lines);
  const gold = new THREE.MeshBasicMaterial({ color: '#ffd36b', toneMapped: false, depthTest: false, transparent: true });
  const red = new THREE.MeshBasicMaterial({ color: '#ff8a6b', toneMapped: false, depthTest: false, transparent: true });
  function rod(a, b, mat, dash) {
    const A = V(a), B = V(b), d = B.clone().sub(A), n = dash ? Math.ceil(d.length() / 0.14) : 1;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, d.length() / n * (dash ? 0.6 : 1), 6), mat);
      m.position.copy(A).addScaledVector(d, (i + 0.5) / n); m.quaternion.setFromUnitVectors(V([0, 1, 0]), d.clone().normalize()); m.renderOrder = 5;
      lines.add(m);
    }
  }
  let lineKey = '';
  /** spec: { pts: [[x,y,z]*3] | null, axis: {x, y0, y1, z, tilt} | null, bad } */
  function guides(spec) {
    const key = JSON.stringify(spec);
    if (key === lineKey) return;
    lineKey = key;
    for (const m of lines.children) m.geometry.dispose();
    lines.clear();
    if (!spec) return;
    if (spec.pts) spec.pts.forEach((p, i) => rod(p, spec.pts[(i + 1) % spec.pts.length], spec.bad ? red : gold));
    if (spec.axis) { const a = spec.axis, t = a.tilt || 0; rod([a.x - t / 2, a.y0, a.z], [a.x + t / 2, a.y1, a.z], spec.bad ? red : gold, true); }
  }

  // ---- oda havası
  const MOODS = {
    studio: { wall: '#e8d3b2', hemi: '#5566a8', ground: '#2a1c12', moon: '#8fa8ee', lamp: '#ffca86', warm: '#ffb46a', panel: '#27444a', mi: 0.5 },
    attic: { wall: '#98a3c8', hemi: '#6478c0', ground: '#1a1726', moon: '#9fb8ff', lamp: '#ffd8a6', warm: '#8fa0e8', panel: '#232c4a', mi: 0.95 },
    green: { wall: '#bfd0ae', hemi: '#6fa58c', ground: '#1f2a17', moon: '#a6e0c8', lamp: '#ffd595', warm: '#d9c87a', panel: '#2c4a32', mi: 0.7 },
    stage: { wall: '#d8b6a8', hemi: '#7a4a78', ground: '#2a1016', moon: '#c88ad8', lamp: '#ffdcae', warm: '#ff9a6a', panel: '#4a1c2a', mi: 0.45 },
  };
  let room = '';
  function setRoom(name) {
    if (name === room) return;
    room = name;
    const m = MOODS[name];
    wall.material.color.set(m.wall); hemi.color.set(m.hemi); hemi.groundColor.set(m.ground); moon.color.set(m.moon); moon.intensity = m.mi; lamp.color.set(m.lamp); warm.color.set(m.warm); panelling.color.set(m.panel);
    studio.visible = name === 'studio'; attic.visible = name === 'attic'; green.visible = name === 'green'; stage.visible = name === 'stage';
    dirty = true;
  }

  // ---- görev sahnesi
  let dirty = true, taskKey = '', hungKey = '', pieces = [], lit = 0, litGoal = 0, fit = 1, lampKey = '', sway = false, vanish = false, shown = [];
  const at2 = (p, o) => [p.at[0] + o.u, p.at[1] + o.v];
  function place(h, p, o) {
    h.matrix.set(...G.matrix(h.userData.centre, p.at, o));
    h.matrixWorldNeedsUpdate = true;
    dirty = true;
  }
  /** Kuralların durumundan sahneyi kurar; vis = ekrandaki (ara) değerler. */
  function sync(S, vis) {
    const t = S.task, info = window.GOLGE_LEVELS.LEVELS[S.lv];
    const key = `${S.lv}:${S.ti}:${t.pieces.map((p) => p.shape).join()}`;
    setRoom(info.room);
    if (key !== taskKey) {
      taskKey = key; dirty = true; shown = [];
      for (const p of pieces) drop(p);
      for (const g of geometries.values()) g.dispose(); // önceki görevin parçaları bellekten atılır
      geometries.clear();
      // Birden çok parça: her biri ayrı malzeme, hangisinin tutulduğu seçilsin.
      const mats = Object.keys(MATS), from = Math.max(0, mats.indexOf(info.mat));
      pieces = t.pieces.map((p, i) => sculptureMesh(p, i ? mats[(from + i * 2) % mats.length] : info.mat));
      for (const p of pieces) scene.add(p);
    }
    const found = S.stage === 'found' || S.stage === 'levelDone';
    sway = found && !reducedMotion && !t.lamp;
    vanish = found;
    pieces.forEach((h, i) => {
      const p = t.pieces[i], o = vis.pose[i] || { yaw: 0, pitch: 0, roll: 0, u: 0, v: 0, s: 1 };
      const sig = `${o.yaw},${o.pitch},${o.roll},${o.u},${o.v},${o.s}`;
      h.userData.pose = o; h.userData.piece = p;
      if (h.visible === !!p.none) { h.visible = !p.none; dirty = true; }
      if (shown[i] !== sig) { shown[i] = sig; place(h, p, o); }
    });
    setCandidates(t, S.stage === 'play' && !!t.choose?.blind);
    for (const m of second) m.visible = !!t.twin;
    const other = t.twin && S.side === 1;
    const l = t.lamp ? G.lampAt(vis.lamp) : other ? G.LAMP_B : G.LAMP;
    if (l.join() !== lampKey) {
      lampKey = l.join(); dirty = true;
      lamp.position.set(...l); glow.position.set(...l);
      const body = other ? G.LAMP : l, stem = Math.max(0.05, body[1] - 0.55); // ışık öteki lambadaysa ilk lamba yerinde durur
      lampBody.position.set(...body); lampStand.scale.y = stem; lampStand.position.set(body[0], stem / 2, body[2]); lampFoot.position.set(body[0], 0.03, body[2]);
    }
    lamp.angle = t.lamp ? 0.6 : 0.47;
    picFrame.visible = !!t.frame && !!S.frame && S.stage !== 'done';
    if (picFrame.visible) for (const b of frameBars) b.material = frameMats[S.frame - 1];
    const hk = JSON.stringify(S.hung);
    if (hk !== hungKey) { hungKey = hk; paintGallery(S.hung); }
  }

  function project(p) {
    const v = V(p).project(camera);
    return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight };
  }
  /** Parmağın tutabileceği yerler (ekran pikseli): parça (çevirir), gölgesi (taşır), lamba, eksen çizgisi. */
  function handles(S, vis) {
    const t = S.task, out = [], R = canvas.clientHeight * 0.13;
    if (t.lamp) return [{ kind: 'lamp', id: 0, r: R * 1.6, ...project(G.lampAt(vis.lamp)) }];
    pieces.forEach((h, i) => {
      const p = t.pieces[i], e = h.matrix.elements;
      if (p.lock || p.none) return;
      out.push({ kind: 'turn', id: i, r: R, ...project([e[12], e[13], e[14]]) });
      if (p.move) { const [x, y] = at2(p, vis.pose[i]); out.push({ kind: 'move', id: i, r: R, ...project([G.WALL[0] + x, G.WALL[1] + y, 0]) }); }
    });
    if (t.rule?.axis) out.push({ kind: 'axis', id: 'axis', r: R * 0.6, ...project([G.WALL[0] + S.axis, G.WALL[1] + 1.25, 0.05]) });
    return out;
  }
  const unitPx = () => Math.abs(project([G.WALL[0] + 1, G.WALL[1], 0]).x - project([G.WALL[0], G.WALL[1], 0]).x);

  function resize() {
    const w = canvas.clientWidth || 1400, h = canvas.clientHeight || 876;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Alçak ekranda sahne biraz yukarı kayar: lamba düğmelerin arkasında kalmaz.
    if (h < 640) camera.setViewOffset(w, h, 0, h * 0.085, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    fit = Math.max(1, 8.9 / (2 * HOME.pos.distanceTo(HOME.look) * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect));
    dirty = true;
  }
  renderer.shadowMap.autoUpdate = false; // gölge yalnız bir şey kımıldayınca yeniden çizilir
  function frame(dt, now) {
    lit += (litGoal - lit) * Math.min(1, dt * 2.4);
    lamp.intensity = 2.55 * lit; warm.intensity = 2.2 * lit; shelfLight.intensity = studio.visible ? 1.5 * lit : 0;
    bulbMat.color.setRGB(0.2 + 0.8 * lit, 0.15 + 0.8 * lit, 0.1 + 0.65 * lit);
    glow.material.opacity = lit;
    dust.material.opacity = 0.55 * lit;
    const k = reducedMotion ? 1 : Math.min(1, dt * 2.6);
    const goalPos = eye.goal.pos.clone().sub(eye.goal.look).multiplyScalar(fit).add(eye.goal.look);
    eye.pos.lerp(goalPos, k); eye.look.lerp(eye.goal.look, k);
    camera.position.copy(eye.pos); camera.lookAt(eye.look);
    if (cands.length) { camera.updateMatrixWorld(); placeCandidates(); }
    if (!reducedMotion) {
      flame.scale.set(1 + 0.06 * Math.sin(now * 13), 1.9 + 0.22 * Math.sin(now * 8.3) * Math.sin(now * 3.1), 1);
      dust.position.y = Math.sin(now * 0.23) * 0.06; dust.position.x = Math.sin(now * 0.11) * 0.08;
    }
    if (wallSpec?.paint?.length) wallAge += dt;
    hue.uReveal.value = wallSpec?.paint?.length ? (reducedMotion ? 1 : Math.min(1, wallAge / 1.4)) : 0;
    hue.uTime.value = reducedMotion ? 0 : now;
    // Bulununca parçalar hafifçe salınır: gerçek gölge duvarda kıpırdar.
    if (sway) pieces.forEach((h, i) => { const o = h.userData.pose; place(h, h.userData.piece, { ...o, roll: o.roll + 1.6 * Math.sin(wallAge * 2.1 + i * 2) * Math.min(1, wallAge) }); shown[i] = ''; });
    fade(dt);
    if (dirty) { renderer.shadowMap.needsUpdate = true; dirty = false; }
    renderer.render(scene, camera);
  }

  setRoom('studio');
  return {
    sync, frame, resize, project, handles, unitPx, guides,
    candidates: () => candAt,
    // QA: oynatılan parçaların, gölgelerinin ve küçük eskizin ekran kutuları.
    boxes(S, vis) {
      const t = S.task, box = (pts, what) => ({ what, x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), y1: Math.max(...pts.map((p) => p.y)) });
      const wallAt = (polys) => polys.flat().map(([x, y]) => project([G.WALL[0] + x, G.WALL[1] + y, 0])), out = [];
      pieces.forEach((h, i) => {
        const p = t.pieces[i];
        if (p.lock || p.none) return;
        const at = p.move ? at2(p, vis.pose[i]) : p.at, k = p.k * (vis.pose[i].s || 1);
        if (p.move) out.push(box(wallAt(placed({ shape: p.shape, k, at, roll: p.target?.roll })), `gölge ${i + 1}`));
        h.updateMatrixWorld(true);
        const body = h.children[0], a = body.geometry.attributes.position, pts = [];
        for (let n = 0; n < a.count; n += 7) pts.push(project(new THREE.Vector3().fromBufferAttribute(a, n).applyMatrix4(body.matrixWorld).toArray()));
        out.push(box(pts, `parça ${i + 1}`));
      });
      if (wallSpec?.sketch) out.push(box(wallAt(wallSpec.sketch.flatMap((p) => placed(p))), 'eskiz'));
      if (wallSpec?.box) { const [x, y, w, hh] = wallSpec.box; out.push(box(wallAt([[[x - w / 2, y - hh / 2], [x + w / 2, y + hh / 2]]]), 'eskiz')); }
      return out;
    },
    lamps: () => [project(G.LAMP), project(G.LAMP_B)],
    light(on, instant) { litGoal = on ? 1 : 0.55; if (instant || reducedMotion) lit = litGoal; },
    finale(on) { eye.finale = on; eye.goal = on ? CLOSE : HOME; for (const a of galleryArt) a.mat.emissiveIntensity = on ? 0.72 : 0.32; },
    wall(spec) {
      const key = JSON.stringify(spec);
      if (key === wallKey) return;
      const fresh = JSON.stringify(spec?.paint || []) !== JSON.stringify(wallSpec?.paint || []);
      wallKey = key; wallSpec = spec || {};
      if (fresh) wallAge = 0;
      paint();
    },
    info: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, calls: renderer.info.render.calls }),
  };
}
