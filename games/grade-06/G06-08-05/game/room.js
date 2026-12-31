// Gölge Atölyesi — birinci oda: ressamın gece atölyesi. Yalnız görünüm; doğruluk rules.js + shapes.js'te.
import * as THREE from 'three';
import * as ERA from './era-graphics.js';
import { createProp } from './props.js';

const G = window.GOLGE_SHAPES;
const V = (a) => new THREE.Vector3(...a);

const COLOURS = {
  kure: ['#e8e1cf', '#8f8a7a'], silindir: ['#e8e1cf', '#8f8a7a'], koni: ['#e8e1cf', '#8f8a7a'], kase: ['#e8c27a', '#8a5a2a'],
  elma: ['#e4533c', '#8f1f1d'], testi: ['#d98a52', '#8a4424'], sise: ['#4f9a78', '#123f34'], armut: ['#d6c455', '#7d8a24'],
  vazo: ['#3f93a8', '#163f5c'], fincan: ['#efe3cc', '#8d7c9e'], mum: ['#f2d596', '#b7652f'], caydanlik: ['#dd9055', '#7c3b22'],
};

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
  const CLOSE = { pos: V([2.55, 2.2, 6.4]), look: V([2.2, 1.45, 1]) };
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
  // ---- tablolar (sol duvar)
  function hang(name, x, y, w, h) {
    const art = picture(name);
    add(new THREE.PlaneGeometry(w, h), std({ map: art, roughness: 0.55, emissive: '#ffffff', emissiveMap: art, emissiveIntensity: 0.3 }), x, y, 0.05);
    const b = 0.09;
    for (const [fw, fh, dx, dy] of [[w + b * 2, b, 0, h / 2 + b / 2], [w + b * 2, b, 0, -h / 2 - b / 2], [b, h, -w / 2 - b / 2, 0], [b, h, w / 2 + b / 2, 0]]) box(fw, fh, 0.1, gilt, x + dx, y + dy, 0.06);
  }
  hang('painting-fruit', -3.15, 3.25, 1.35, 0.9);
  hang('painting-jug', -1.75, 3.62, 0.9, 0.6);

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
  const wx = 3.62, wy = 3.02;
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

  // ---- çatı katı: kirişler, yuvarlak pencere, sandık, ters duran tuvaller
  deco = attic;
  for (const [x, rz] of [[-3.9, -0.62], [3.9, 0.62], [-1.9, -0.62], [1.9, 0.62]]) box(0.2, 3.4, 0.16, darkWood, x, 4.55, 0.1).rotation.z = rz;
  box(10, 0.2, 0.18, darkWood, 0, 4.42, 0.12);
  add(new THREE.CircleGeometry(0.66, 48), new THREE.MeshBasicMaterial({ map: picture('window'), color: '#c8d6ff' }), 3.5, 3.0, 0.03);
  add(new THREE.TorusGeometry(0.68, 0.07, 12, 56), darkWood, 3.5, 3.0, 0.06);
  box(1.34, 0.05, 0.08, darkWood, 3.5, 3.0, 0.05); box(0.05, 1.34, 0.08, darkWood, 3.5, 3.0, 0.05);
  box(1.3, 0.7, 0.6, wood, -3.5, 0.37, 0.5); box(1.36, 0.14, 0.66, darkWood, -3.5, 0.78, 0.5);
  for (const dx of [-0.45, 0.45]) box(0.08, 0.86, 0.68, brass, -3.5 + dx, 0.43, 0.5);
  // Sandığa dayalı eski tablolar.
  for (const [name, x, y, w, h, z, rz] of [['painting-jug', -3.62, 1.5, 0.9, 0.62, 0.1, 0.05], ['painting-fruit', -3.2, 1.22, 0.84, 0.56, 0.34, -0.09]]) {
    const map = picture(name), m = box(w + 0.1, h + 0.1, 0.06, darkWood, x, y, z), art = add(new THREE.PlaneGeometry(w, h), std({ map, roughness: 0.6, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.18 }), x, y, z + 0.04);
    m.rotation.z = art.rotation.z = rz;
  }
  // ---- sera: cam bölmeleri ve saksılar
  deco = green;
  const frameMat = std({ color: '#d7d2bd', roughness: 0.6 });
  for (const side of [-1, 1]) {
    add(new THREE.PlaneGeometry(1.9, 3.2), new THREE.MeshBasicMaterial({ map: picture('window'), color: '#8fc7b4' }), side * 3.6, 2.6, 0.02);
    for (const dx of [-0.95, -0.32, 0.32, 0.95]) box(0.06, 3.25, 0.08, frameMat, side * 3.6 + dx, 2.6, 0.05);
    for (const dy of [-1.6, -0.55, 0.55, 1.6]) box(1.96, 0.06, 0.08, frameMat, side * 3.6, 2.6 + dy, 0.05);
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
  drape(-4.0, 2.5, 1.7, 5, 9); drape(4.0, 2.5, 1.7, 5, 9); drape(0, 4.55, 10, 0.7, 34);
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
  const materials = Object.fromEntries(Object.entries(MATS).map(([k, v]) => [k, std({ color: '#ffffff', metalness: v.m, roughness: v.r, vertexColors: true, side: THREE.DoubleSide, flatShading: true })]));
  const EXTRA = [new THREE.TorusGeometry(0.75, 0.2, 8, 20), new THREE.OctahedronGeometry(0.9), new THREE.CylinderGeometry(0.26, 0.26, 2, 10), new THREE.ConeGeometry(0.7, 1.5, 8)];
  const geometries = new Map();
  function sculptureMesh(piece, mat) {
    const data = G.sculpture(piece.shape, { style: piece.style, k: piece.k, tx: piece.at[0], ty: piece.at[1], decoys: piece.decoys });
    const key = `${piece.shape}:${piece.style}:${piece.k}:${piece.at}:${piece.decoys}:${mat}`;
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
    const holder = new THREE.Group(); holder.position.set(...C); holder.userData.centre = C;
    const body = new THREE.Mesh(geometries.get(key), materials[mat]); body.castShadow = true; holder.add(body);
    data.extras.forEach((e, i) => {
      const m = new THREE.Mesh(EXTRA[e.kind], extraMats[i % 3]);
      m.position.set(e.position[0] - C[0], e.position[1] - C[1], e.position[2] - C[2]);
      m.scale.setScalar(e.size * 0.55); m.rotation.set(e.turn * 0.4, e.turn * 0.7, e.turn); m.castShadow = true;
      holder.add(m);
    });
    return holder;
  }
  const extraMats = [std({ color: '#c9a35a', metalness: 0.8, roughness: 0.3 }), std({ color: '#5f6470', metalness: 0.7, roughness: 0.45 }), std({ color: '#8a5a34', roughness: 0.6 })];
  const qy = new THREE.Quaternion(), qp = new THREE.Quaternion(), qr = new THREE.Quaternion(), rayAxis = V(G.axisRay).normalize(), DEG = Math.PI / 180;

  // ---- masa düzeni: uzun tezgâh, duvar rafı, eskiz tahtası, galeri çerçevesi
  const bench = new THREE.Group(); scene.add(bench);
  const BENCH = { y: 0.82, z: 1.15, shelfY: 2.42, shelfZ: 0.32 };
  box(4.3, 0.09, 0.95, wood, 0, BENCH.y - 0.06, BENCH.z, bench).receiveShadow = true;
  for (const dx of [-1.95, 1.95]) for (const dz of [-0.35, 0.35]) box(0.11, BENCH.y - 0.1, 0.11, darkWood, dx, (BENCH.y - 0.1) / 2, BENCH.z + dz, bench);
  const runner = box(4.0, 0.012, 0.8, std({ color: '#d9ccae', roughness: 0.95, normalMap: grain.normalMap }), 0, BENCH.y - 0.008, BENCH.z, bench);
  runner.receiveShadow = true;
  const shelf = new THREE.Group(); bench.add(shelf);
  box(4.4, 0.07, 0.4, darkWood, 0, BENCH.shelfY - 0.035, BENCH.shelfZ, shelf);
  const board = new THREE.Group(); bench.add(board);
  box(4.0, 1.25, 0.04, std({ color: '#efe5cc', roughness: 0.96 }), 0, BENCH.y + 0.66, BENCH.z - 0.45, board).receiveShadow = true;
  box(4.1, 0.07, 0.1, wood, 0, BENCH.y + 1.32, BENCH.z - 0.44, board);
  const gallery = new THREE.Group(); bench.add(gallery);
  const frameMats = ['#b98d3f', '#4a2c1c', '#2d5560'].map((c) => std({ color: c, metalness: c === '#b98d3f' ? 0.75 : 0.1, roughness: 0.35 }));
  const galleryBars = [[4.5, 0.13, 0, 2.3], [4.5, 0.13, 0, 0.62], [0.13, 1.8, -2.2, 1.46], [0.13, 1.8, 2.2, 1.46]].map(([w, h, x, y]) => box(w, h, 0.1, frameMats[0], x, y, BENCH.z + 0.52, gallery));

  const graphite = std({ color: '#c9c2b4', roughness: 0.9 }), charcoal = new THREE.LineBasicMaterial({ color: '#2b2622' });
  const props = new Map();
  const drop = (g) => { scene.remove(g); g.traverse((o) => o.geometry?.dispose()); };
  function prop(id, shape, height, sketch) {
    let g = props.get(id);
    if (!g || g.userData.shape !== shape || g.userData.sketch !== sketch) {
      if (g) drop(g);
      const inner = createProp(shape), size = new THREE.Box3().setFromObject(inner).getSize(new THREE.Vector3());
      inner.scale.setScalar(height / size.y);
      // Taslak: açık kâğıt biçim, füzen kenar çizgisi.
      if (sketch) { const meshes = []; inner.traverse((o) => { if (o.isMesh) meshes.push(o); }); for (const o of meshes) { o.material = graphite; o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), charcoal)); } }
      inner.traverse((o) => { o.castShadow = true; });
      g = new THREE.Group(); g.add(inner); scene.add(g);
      g.userData = { shape, sketch, height };
      props.set(id, g);
    }
    return g;
  }

  // ---- lamba görevleri: ışığın önündeki kesme nesneler
  const cutouts = new THREE.Group(); scene.add(cutouts);
  const cutMat = std({ color: '#8a5a34', roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide });
  const CUT_AT = (n, i) => (n === 1 ? [0.1, 0] : [i ? 0.95 : -0.55, i ? -0.25 : 0.1]);
  const cutPos = (at) => { const s = G.DEPTH; return [G.LAMP[0] + s * (G.WALL[0] + at[0] - G.LAMP[0]), G.LAMP[1] + s * (G.WALL[1] + at[1] - G.LAMP[1]), G.LAMP[2] * (1 - s)]; };
  const lampAt = (l) => [G.LAMP[0] + l.x * 0.13, G.LAMP[1] + l.y * 0.11, G.LAMP[2] + l.d * 0.12];
  const cutK = (n) => (n === 1 ? 0.8 : 0.6);
  function setCutouts(shapes) {
    cutouts.clear();
    shapes.forEach((shape, i) => {
      const k = cutK(shapes.length) * G.DEPTH;
      const list = G.SILHOUETTES[shape].map((poly) => new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x * k, y * k))));
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(list, { depth: 0.04, bevelEnabled: false }), cutMat);
      m.position.set(...cutPos(CUT_AT(shapes.length, i))); m.position.z -= 0.02; m.castShadow = true;
      cutouts.add(m);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 3, 6), brass); cord.position.set(m.position.x, m.position.y + k * 1.1 + 1.5, m.position.z); cutouts.add(cord);
    });
  }
  /** Lamba verilen yerdeyken kesmelerin duvardaki gölge çokgenleri (duvar merkezine göre). */
  function lightShadow(shapes, lamp) {
    const L = lampAt(lamp), out = [];
    shapes.forEach((shape, i) => {
      const at = CUT_AT(shapes.length, i), c = cutPos(at), k = cutK(shapes.length) * G.DEPTH;
      for (const poly of G.SILHOUETTES[shape]) out.push(poly.map(([x, y]) => {
        const P = [c[0] + x * k, c[1] + y * k, c[2]], t = L[2] / (L[2] - P[2]);
        return [L[0] + (P[0] - L[0]) * t - G.WALL[0], L[1] + (P[1] - L[1]) * t - G.WALL[1]];
      }));
    });
    return out;
  }

  // ---- duvar resmi: canlanan gölge, ipucu çizgisi, hedef halkası
  const WW = G.W * G.CELL, WH = G.H * G.CELL, PPU = 180;
  const paintCanvas = document.createElement('canvas'); paintCanvas.width = Math.round(WW * PPU); paintCanvas.height = Math.round(WH * PPU);
  const ink = paintCanvas.getContext('2d');
  const paintTex = new THREE.CanvasTexture(paintCanvas); paintTex.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(WW, WH), new THREE.MeshBasicMaterial({ map: paintTex, transparent: true, depthWrite: false, toneMapped: false }), G.WALL[0], G.WALL[1], 0.012);
  const toPx = (x, y) => [(x + WW / 2) * PPU, (WH / 2 - y) * PPU];
  let wallSpec = null, wallKey = '', wallAge = 0, wallWait = 0;
  function trace(polys) {
    ink.beginPath();
    for (const poly of polys) {
      let area = 0;
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; }
      const pts = area < 0 ? [...poly].reverse() : poly; // birleşim için aynı yön
      pts.forEach(([x, y], i) => { const [px, py] = toPx(x, y); if (i) ink.lineTo(px, py); else ink.moveTo(px, py); });
      ink.closePath();
    }
  }
  const placed = (p) => G.SILHOUETTES[p.shape].map((poly) => poly.map(([x, y]) => [x * p.k + p.at[0], y * p.k + p.at[1]]));
  function outline(polys, colour, width, dash) {
    ink.save();
    trace(polys); ink.setLineDash(dash); ink.lineWidth = width; ink.strokeStyle = colour; ink.stroke();
    ink.globalCompositeOperation = 'destination-out'; ink.fill(); // iç çizgiler silinir
    ink.restore();
  }
  function paint() {
    ink.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
    const w = wallSpec, k = reducedMotion ? 1 : Math.min(1, wallAge / 1.3);
    for (const c of w.circles || []) { const [px, py] = toPx(...c); ink.beginPath(); ink.arc(px, py, 26, 0, 7); ink.setLineDash([8, 8]); ink.lineWidth = 6; ink.strokeStyle = 'rgba(255,244,218,.75)'; ink.stroke(); ink.setLineDash([]); }
    for (const p of w.ghost || []) outline(placed(p), 'rgba(255,240,210,.75)', 9, [20, 14]);
    if (w.target) outline(w.target, 'rgba(255,244,218,.85)', 9, [20, 14]);
    for (const p of w.paint || []) {
      const [light, dark] = COLOURS[p.shape], polys = placed(p), ys = polys.flat().map((q) => q[1]), [, y0] = toPx(0, Math.max(...ys)), [, y1] = toPx(0, Math.min(...ys)), [cx] = toPx(p.at[0], 0);
      ink.save();
      ink.globalAlpha = Math.min(1, k * 2);
      trace(polys); ink.shadowColor = '#ffcf7a'; ink.shadowBlur = 36; ink.lineWidth = 12; ink.strokeStyle = '#ffd98c'; ink.stroke(); ink.shadowBlur = 0;
      ink.clip();
      const g = ink.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, light); g.addColorStop(1, dark);
      ink.fillStyle = g; ink.fillRect(0, y0 - 10, paintCanvas.width, (y1 - y0 + 20) * k);
      const hi = ink.createRadialGradient(cx - 40, y0 + (y1 - y0) * 0.35, 4, cx - 40, y0 + (y1 - y0) * 0.35, (y1 - y0) * 0.5);
      hi.addColorStop(0, 'rgba(255,248,225,.42)'); hi.addColorStop(1, 'rgba(255,248,225,0)');
      ink.fillStyle = hi; ink.fillRect(0, y0, paintCanvas.width, (y1 - y0) * k);
      ink.restore();
    }
    if (w.paint?.length && !reducedMotion && wallAge < 4) {
      const p = w.paint[0];
      for (let i = 0; i < 18; i++) {
        const a = i * 2.39996, t = (wallAge * 0.35 + i / 18) % 1, rr = (0.45 + t * 0.8) * p.k * PPU, [cx, cy] = toPx(...p.at);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 1.15 - t * 80, q = (1 - t) * 11 + 2;
        ink.strokeStyle = `rgba(255,232,170,${(1 - t) * Math.max(0, 1 - wallAge / 4)})`; ink.lineWidth = 3;
        ink.beginPath(); ink.moveTo(x - q, y); ink.lineTo(x + q, y); ink.moveTo(x, y - q); ink.lineTo(x, y + q); ink.stroke();
      }
    }
    paintTex.needsUpdate = true;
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
    if (spec.pts) spec.pts.forEach((p, i) => rod(p, spec.pts[(i + 1) % 3], spec.bad ? red : gold));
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
  let dirty = true, taskKey = '', topKey = '', pieces = [], view = null, lit = 0, litGoal = 0, fit = 1, lampKey = '';
  const BENCH_CAM = { pos: V([0, 2.35, 7.3]), look: V([0, 1.5, 0.6]) };
  const trayX = (i, n) => (n > 1 ? -1.75 + (3.5 * i) / (n - 1) : 0);
  const PSCALE = 1.3;
  /** Kuralların durumundan sahneyi kurar; vis = ekrandaki (ara) değerler. */
  function sync(S, vis) {
    const t = S.task, info = window.GOLGE_LEVELS.LEVELS[S.lv], key = `${S.lv}:${S.ti}:${t.mech}`;
    setRoom(info.room);
    if (key !== taskKey) {
      taskKey = key; topKey = ''; dirty = true;
      for (const p of pieces) drop(p);
      // Birden çok parça: her biri ayrı malzeme, hangisinin tutulduğu seçilsin.
      const mats = Object.keys(MATS), from = Math.max(0, mats.indexOf(info.mat));
      pieces = t.mech === 'turn' ? t.pieces.map((p, i) => sculptureMesh(p, i ? mats[(from + i * 2) % mats.length] : info.mat)) : [];
      for (const p of pieces) scene.add(p);
      setCutouts(t.mech === 'light' ? t.shapes : []);
      for (const [, g] of props) drop(g);
      props.clear();
    }
    const placing = t.mech === 'place';
    const hung = S.stage !== 'play' && S.stage !== 'intro'; // düzen bitince raf ve kullanılmayanlar çekilir
    bench.visible = placing; shelf.visible = placing && !hung && !!(t.choose || t.platforms); board.visible = placing && t.view === 'sketch'; gallery.visible = placing && !!t.gallery && !!S.gallery.frame;
    if (gallery.visible) for (const b of galleryBars) b.material = frameMats[S.gallery.frame - 1];
    roundTable.visible = !placing && t.mech === 'turn' && !t.pieces.some((p) => p.move);
    eye.goal = placing ? BENCH_CAM : eye.finale ? CLOSE : HOME;
    pieces.forEach((h, i) => {
      h.visible = !t.choose || S.pick === t.pieces[0].shape;
      const o = vis.pose[i] || { yaw: 0, pitch: 0, roll: 0, u: 0, v: 0 }, C = h.userData.centre;
      qp.setFromAxisAngle(V([1, 0, 0]), o.pitch * DEG); qy.setFromAxisAngle(V([0, 1, 0]), o.yaw * DEG); qr.setFromAxisAngle(rayAxis, o.roll * DEG);
      // Bulununca heykel duvardaki resmi örtmesin: tek parça küçülüp aşağı süzülür, çok parça çekilir.
      const solved = S.stage !== 'play' && S.stage !== 'intro';
      h.userData.to = solved ? (t.pieces.length > 1 ? [0.001, -0.9] : [0.55, -0.55]) : [1, 0];
      const q = qr.clone().multiply(qy).multiply(qp), pos = [C[0] + o.u * G.DEPTH, C[1] + o.v * G.DEPTH + (h.userData.dy || 0), C[2]];
      h.userData.y0 = pos[1] - (h.userData.dy || 0);
      if (!q.equals(h.quaternion) || Math.abs(h.position.x - pos[0]) > 1e-4 || Math.abs(h.position.y - pos[1]) > 1e-4) { h.quaternion.copy(q); h.position.set(...pos); dirty = true; }
    });
    const l = t.mech === 'light' ? lampAt(vis.lamp) : G.LAMP;
    if (l.join() !== lampKey) {
      lampKey = l.join(); dirty = true;
      lamp.position.set(...l); lampBody.position.set(...l); glow.position.set(...l);
      const stem = Math.max(0.05, l[1] - 0.55);
      lampStand.scale.y = stem; lampStand.position.set(l[0], stem / 2, l[2]); lampFoot.position.set(l[0], 0.03, l[2]);
      lamp.angle = t.mech === 'light' ? 0.6 : 0.47;
    }
    // Yardımcı tabak (L9): seçilecek gerçek nesneler rafta / sehpada.
    if (t.mech === 'turn' && t.choose) t.choose.forEach((shape, i) => {
      const g = prop(`pick:${shape}`, shape, window.GOLGE_LEVELS.ITEM[shape][0] * 1.35, false);
      if (S.pick === shape) g.position.set(TABLE.x, TABLE.y, TABLE.z); else g.position.set(-2.1 + i * 0.95, 0.52, 1.7);
    });
    // Bulunan nesneler yuvarlak masaya iner: en yükseği ortada, ikisi yanlarda (simetrik üçgen).
    if (!placing && !t.choose && roundTable.visible) {
      const n = S.ti + (S.stage === 'play' || S.stage === 'intro' ? 0 : 1);
      const names = [...new Set(info.tasks.slice(0, n).flatMap((q) => (q.pieces ? q.pieces.map((p) => p.shape) : q.shapes || [])))];
      const tall = (x) => window.GOLGE_LEVELS.ITEM[x][0];
      names.sort((x, y) => tall(y) - tall(x));
      const pick = names.length > 3 ? [names[0], ...names.slice(-2)] : names;
      pick.forEach((shape, i) => {
        const g = prop(`top:${shape}`, shape, tall(shape) * 1.35, false);
        g.position.set(TABLE.x + [0, -0.55, 0.55][i], TABLE.y, TABLE.z + (i ? 0.12 : -0.1));
      });
      for (const [id, g] of props) if (id.startsWith('top:')) g.visible = pick.includes(id.slice(4));
      if (pick.join() !== topKey) { topKey = pick.join(); dirty = true; }
    }
    if (placing) {
      const all = [...t.items, ...(t.platforms || [])];
      const plats = t.platforms || [];
      for (const q of plats) {
        const g = prop(q.id, q.id, q.h * PSCALE, false), x = vis.px[q.id];
        const p = x === null ? [trayX(all.indexOf(q), all.length), BENCH.shelfY, BENCH.shelfZ] : [x, BENCH.y, BENCH.z - 0.04];
        if (g.visible !== !(hung && x === null)) { g.visible = !g.visible; dirty = true; }
        if (g.position.x !== p[0] || g.position.y !== p[1]) { g.position.set(...p); dirty = true; }
      }
      for (const o of t.items) {
        const h = window.GOLGE_LEVELS.ITEM[o.shape][0], g = prop(o.id, o.shape, h * PSCALE, t.view === 'sketch'), x = vis.x[o.id];
        const under = x === null ? null : plats.find((q) => S.px[q.id] !== null && Math.abs(S.px[q.id] - x) <= 0.2);
        const p = x === null ? [trayX(all.indexOf(o), all.length), BENCH.shelfY, BENCH.shelfZ] : [x, BENCH.y + (under ? under.h * PSCALE : 0), BENCH.z];
        const s = S.size[o.id] || 1;
        if (g.visible !== !(hung && x === null)) { g.visible = !g.visible; dirty = true; }
        if (g.position.x !== p[0] || g.position.y !== p[1] || g.scale.x !== s) { g.position.set(...p); g.scale.setScalar(s); dirty = true; }
      }

    }
  }
  const height = (id) => { const g = props.get(id); return g ? g.userData.height * g.scale.y : 0.4; };
  /** Masadaki düzenin yardım/neden çizgileri. */
  const benchPoint = (id) => { const g = props.get(id); return [g.position.x, g.position.y + height(id), BENCH.z + 0.3]; };

  function project(p) {
    const v = V(p).project(camera);
    return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight };
  }
  /** Parmağın tutabileceği yerler (ekran pikseli). */
  function handles(S, vis) {
    const t = S.task, out = [], R = canvas.clientHeight * 0.13;
    if (t.mech === 'turn') {
      pieces.forEach((h, i) => {
        if (!h.visible) return;
        const p = t.pieces[i];
        out.push({ kind: 'turn', id: i, r: R, ...project(h.position.toArray()) });
        if (p.move) out.push({ kind: 'move', id: i, r: R, ...project([G.WALL[0] + p.at[0] + vis.pose[i].u, G.WALL[1] + p.at[1] + vis.pose[i].v, 0]) });
      });
      if (t.choose) for (const shape of t.choose) { const g = props.get(`pick:${shape}`); if (g) out.push({ kind: 'pick', id: shape, r: R * 0.6, ...project([g.position.x, g.position.y + height(`pick:${shape}`) / 2, g.position.z]) }); }
    } else if (t.mech === 'light') out.push({ kind: 'lamp', id: 0, r: R * 1.6, ...project(lampAt(vis.lamp)) });
    else {
      for (const o of [...t.items, ...(t.platforms || [])]) {
        const g = props.get(o.id);
        if (g && !(t.fixed || []).includes(o.id)) out.push({ kind: 'item', id: o.id, r: R * 0.75, ...project([g.position.x, g.position.y + height(o.id) * 0.5, g.position.z]) });
      }
      if (t.rule?.axis) out.push({ kind: 'axis', id: 'axis', r: R * 0.5, ...project([S.axis, BENCH.y + 1.25, BENCH.z + 0.3]) });
    }
    return out;
  }
  // Ekrandaki yatay konumu tezgâh düzlemindeki x'e çevirir.
  function benchX(px) {
    const a = project([0, BENCH.y + 0.3, BENCH.z]).x, b = project([1, BENCH.y + 0.3, BENCH.z]).x;
    return (px - a) / (b - a);
  }
  const unitPx = () => Math.abs(project([G.WALL[0] + 1, G.WALL[1], 0]).x - project([G.WALL[0], G.WALL[1], 0]).x);

  function resize() {
    const w = canvas.clientWidth || 1400, h = canvas.clientHeight || 876;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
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
    if (!reducedMotion) {
      flame.scale.set(1 + 0.06 * Math.sin(now * 13), 1.9 + 0.22 * Math.sin(now * 8.3) * Math.sin(now * 3.1), 1);
      dust.position.y = Math.sin(now * 0.23) * 0.06; dust.position.x = Math.sin(now * 0.11) * 0.08;
    }
    if (wallSpec) { wallAge += dt; wallWait -= dt; if (wallSpec.paint?.length && wallAge < 4.2 && wallWait <= 0) { wallWait = 0.06; paint(); } }
    for (const h of pieces) {
      const [s, dy] = h.userData.to || [1, 0], now_ = h.scale.x, was = h.userData.dy || 0;
      if (Math.abs(now_ - s) < 0.002 && Math.abs(was - dy) < 0.002) continue;
      const e = reducedMotion ? 1 : Math.min(1, dt * 3.2);
      h.scale.setScalar(now_ + (s - now_) * e); h.userData.dy = was + (dy - was) * e; h.position.y = h.userData.y0 + h.userData.dy; dirty = true;
    }
    if (dirty) { renderer.shadowMap.needsUpdate = true; dirty = false; }
    renderer.render(scene, camera);
  }

  setRoom('studio');
  return {
    sync, frame, resize, project, handles, benchX, unitPx, guides, benchPoint, lightShadow, BENCH,
    light(on, instant) { litGoal = on ? 1 : 0.55; if (instant || reducedMotion) lit = litGoal; },
    finale(on) { eye.finale = on; },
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
