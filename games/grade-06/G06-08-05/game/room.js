// Gölge Atölyesi — birinci oda: ressamın gece atölyesi. Yalnız görünüm; doğruluk rules.js + shapes.js'te.
import * as THREE from 'three';
import * as ERA from './era-graphics.js';
import { createProp } from './props.js';

const G = window.GOLGE_SHAPES;
const V = (a) => new THREE.Vector3(...a);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const COLOURS = {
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
  const eye = { pos: HOME.pos.clone(), look: HOME.look.clone(), goal: HOME };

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

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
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

  // ---- tablolar (sol duvar)
  function frame(name, x, y, w, h) {
    const art = picture(name);
    add(new THREE.PlaneGeometry(w, h), std({ map: art, roughness: 0.55, emissive: '#ffffff', emissiveMap: art, emissiveIntensity: 0.3 }), x, y, 0.05);
    const b = 0.09;
    for (const [fw, fh, dx, dy] of [[w + b * 2, b, 0, h / 2 + b / 2], [w + b * 2, b, 0, -h / 2 - b / 2], [b, h, -w / 2 - b / 2, 0], [b, h, w / 2 + b / 2, 0]]) box(fw, fh, 0.1, gilt, x + dx, y + dy, 0.06);
  }
  frame('painting-fruit', -3.15, 3.25, 1.35, 0.9);
  frame('painting-jug', -1.75, 3.62, 0.9, 0.6);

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
    g.position.set(-2.62, 2.08, 0.17); g.rotation.z = (i - 2) * 0.17; scene.add(g);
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
    const g = new THREE.Group(); g.position.set(TABLE.x, 0, TABLE.z); scene.add(g);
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

  // ---- gaz lambası: alevi tam ışık noktasında (gölge ışınları buradan çıkar)
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false });
  let glow, flame;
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
    add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 32), darkWood, G.LAMP[0], G.LAMP[1] - 0.545, G.LAMP[2]);
    add(new THREE.CylinderGeometry(0.04, 0.05, G.LAMP[1] - 0.55, 12), darkWood, G.LAMP[0], (G.LAMP[1] - 0.55) / 2, G.LAMP[2]);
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

  // ---- havadaki heykel
  const C = G.centre();
  const holder = new THREE.Group(); holder.position.set(...C); scene.add(holder);
  const sculptMat = std({ color: '#d79a50', metalness: 0.72, roughness: 0.34, roughnessMap: null, side: THREE.DoubleSide, flatShading: true });
  const geometries = new Map();
  let sculpt = null, sculptKey = '';
  function geometry(shape, axis) {
    const key = `${shape}:${axis}`;
    if (!geometries.has(key)) {
      const m = G.sculpture(shape, axis), g = new THREE.BufferGeometry(), pos = new Float32Array(m.positions.length), col = new Float32Array(m.positions.length);
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] = m.positions[i] - C[0]; pos[i + 1] = m.positions[i + 1] - C[1]; pos[i + 2] = m.positions[i + 2] - C[2];
        // Her şerit biraz başka tonda: eski pirinç, bakır, koyu metal.
        const band = Math.abs(Math.floor((axis === 'y' ? pos[i + 2] : pos[i + 2]) * 17)) % 4;
        col.set([[1, 1, 1], [0.86, 0.66, 0.56], [1.08, 1.02, 0.82], [0.7, 0.74, 0.72]][band], i);
      }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.computeVertexNormals();
      geometries.set(key, g);
    }
    return geometries.get(key);
  }
  sculptMat.vertexColors = true;
  function setSculpture(shape, axis) {
    const key = `${shape}:${axis}`;
    if (key === sculptKey) return false;
    if (sculpt) holder.remove(sculpt);
    sculpt = new THREE.Mesh(geometry(shape, axis), sculptMat);
    sculpt.castShadow = true;
    holder.add(sculpt);
    sculptKey = key;
    return true;
  }

  // ---- canlanan gölge ve ipucu çizgisi (duvarda)
  const SIZE = 3.4, PX = 768;
  const paintCanvas = document.createElement('canvas'); paintCanvas.width = paintCanvas.height = PX;
  const ink = paintCanvas.getContext('2d');
  const paintTex = new THREE.CanvasTexture(paintCanvas); paintTex.colorSpace = THREE.SRGBColorSpace;
  const painted = add(new THREE.PlaneGeometry(SIZE, SIZE), new THREE.MeshBasicMaterial({ map: paintTex, transparent: true, depthWrite: false, toneMapped: false }), G.WALL[0], G.WALL[1], 0.012);
  painted.visible = false;
  let wallArt = null; // { shape, ghost, t }
  function trace(polys) {
    ink.beginPath();
    for (const poly of polys) {
      // Birleşim için bütün çokgenler aynı yönde çizilir.
      let area = 0;
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; }
      const pts = area < 0 ? [...poly].reverse() : poly;
      pts.forEach(([x, y], i) => { const px = PX / 2 + (x * PX) / SIZE, py = PX / 2 - (y * PX) / SIZE; if (i) ink.lineTo(px, py); else ink.moveTo(px, py); });
      ink.closePath();
    }
  }
  function paint(now) {
    const { shape, ghost } = wallArt, polys = G.SILHOUETTES[shape];
    ink.clearRect(0, 0, PX, PX);
    // Boyama bitince boyalı şekil bir kez saklanır; sonrasında yalnız kıvılcımlar yeniden çizilir (tablet için ucuz).
    if (!ghost && wallArt.still) { ink.drawImage(still, 0, 0); sparks(now, 1); paintTex.needsUpdate = true; return; }
    if (ghost) {
      ink.save();
      trace(polys);
      ink.setLineDash([14, 14]); ink.lineDashOffset = -now * 30; ink.lineWidth = 7; ink.strokeStyle = 'rgba(255,232,180,0.85)';
      ink.stroke();
      ink.globalCompositeOperation = 'destination-out'; ink.setLineDash([]); ink.fill(); // iç çizgiler silinsin
      ink.restore();
    } else {
      const age = reducedMotion ? 3 : wallArt.t;
      const [light, dark] = COLOURS[shape];
      // altın kenar ışıması
      ink.save();
      trace(polys);
      ink.shadowColor = '#ffd27a'; ink.shadowBlur = 38; ink.lineJoin = 'round';
      ink.strokeStyle = `rgba(255,214,130,${Math.min(1, age * 1.6)})`; ink.lineWidth = 16;
      ink.setLineDash([Math.max(1, age * 2400), 6000]);
      ink.stroke();
      ink.restore();
      const g = ink.createLinearGradient(PX * 0.28, PX * 0.2, PX * 0.72, PX * 0.82);
      g.addColorStop(0, light); g.addColorStop(1, dark);
      ink.save();
      ink.globalAlpha = Math.max(0, Math.min(1, (age - 0.35) * 1.2));
      trace(polys); ink.fillStyle = g; ink.fill();
      ink.clip();
      // sulu boya lekeleri ve lambadan gelen parlaklık
      let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 70; i++) {
        ink.fillStyle = i % 2 ? 'rgba(255,246,220,0.07)' : 'rgba(30,10,30,0.06)';
        ink.beginPath(); ink.arc(r() * PX, r() * PX, 12 + r() * 46, 0, 7); ink.fill();
      }
      const hl = ink.createRadialGradient(PX * 0.42, PX * 0.45, 4, PX * 0.42, PX * 0.45, PX * 0.17);
      hl.addColorStop(0, 'rgba(255,255,240,0.6)'); hl.addColorStop(1, 'rgba(255,255,240,0)');
      ink.fillStyle = hl; ink.fillRect(0, 0, PX, PX);
      ink.restore();
      if (age > 1.6) { still.getContext('2d').clearRect(0, 0, PX, PX); still.getContext('2d').drawImage(paintCanvas, 0, 0); wallArt.still = true; }
      sparks(now, age);
    }
    paintTex.needsUpdate = true;
  }
  function sparks(now, age) {
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4 + now * 0.25, rad = PX * (0.3 + 0.13 * ((i * 7) % 5) / 5), tw = Math.max(0, Math.sin(now * 2.2 + i * 1.7));
        const x = PX / 2 + Math.cos(a) * rad, y = PX / 2 + Math.sin(a) * rad * 0.95, q = 3 + 9 * tw * Math.min(1, age);
        ink.strokeStyle = `rgba(255,236,190,${tw * 0.9})`; ink.lineWidth = 3;
        ink.beginPath(); ink.moveTo(x - q, y); ink.lineTo(x + q, y); ink.moveTo(x, y - q); ink.lineTo(x, y + q); ink.stroke();
      }
  }
  const still = document.createElement('canvas'); still.width = still.height = PX;
  function setWallArt(shape, ghost) {
    if (!shape) { wallArt = null; painted.visible = false; return; }
    if (wallArt && wallArt.shape === shape && wallArt.ghost === ghost) return;
    wallArt = { shape, ghost, t: 0 };
    painted.visible = true;
  }

  // ---- bulunan nesneler masada / pervazda
  const found = new Map(), flights = [];
  const SPOTS = {
    elma: [TABLE.x - 0.56, TABLE.y, TABLE.z + 0.2], sise: [TABLE.x, TABLE.y, TABLE.z - 0.05], armut: [TABLE.x + 0.56, TABLE.y, TABLE.z + 0.2],
    testi: [wx - 0.28, wy - 0.925, 0.2], caydanlik: [-3.3, 0.57, 0.5], vazo: [-2.7, 0.57, 0.45], mum: [wx + 0.3, wy - 0.925, 0.2], fincan: [-3.9, 0.57, 0.55],
  };
  box(1.9, 0.06, 0.5, wood, -3.3, 0.54, 0.4);
  function setFound(shapes, animate) {
    for (const [name, o] of found) if (!shapes.includes(name)) { scene.remove(o); o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose?.(); }); found.delete(name); }
    for (const name of shapes) {
      if (found.has(name)) continue;
      const o = createProp(name); const to = V(SPOTS[name]);
      o.position.copy(to); if (name === 'testi' || name === 'mum') o.scale.setScalar(0.72);
      scene.add(o); found.set(name, o);
      if (animate && !reducedMotion) flights.push({ o, from: V([G.WALL[0], G.WALL[1] - 0.4, 0.3]), to, t: -1.3, s: o.scale.x });
    }
    for (const f of flights) if (f.t < 0) f.o.visible = false;
  }

  // ---- bölüm sonu: simetrik üçgen çizgileri
  const lines = new THREE.Group(); scene.add(lines); lines.visible = false;
  {
    const goldLine = new THREE.MeshBasicMaterial({ color: '#ffd777', toneMapped: false, depthTest: false, transparent: true });
    const stick = (a, b) => {
      const d = b.clone().sub(a), m = add(new THREE.CylinderGeometry(0.012, 0.012, d.length(), 8), goldLine, 0, 0, 0, lines);
      m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V([0, 1, 0]), d.normalize()); m.renderOrder = 5;
    };
    const z = TABLE.z + 0.3, top = V([TABLE.x, TABLE.y + 1.16, z]), left = V([TABLE.x - 0.84, TABLE.y - 0.01, z]), right = V([TABLE.x + 0.84, TABLE.y - 0.01, z]);
    stick(top, left); stick(top, right); stick(left, right);
    for (let y = TABLE.y - 0.12; y < TABLE.y + 1.3; y += 0.13) stick(V([TABLE.x, y, z + 0.01]), V([TABLE.x, y + 0.07, z + 0.01]));
  }

  let lit = 0, litGoal = 0, aside = 0;
  const api = {
    setSculpture, setWallArt, setFound,
    setAngle(axis, deg) { holder.rotation.set(axis === 'x' ? (deg * Math.PI) / 180 : 0, axis === 'y' ? (deg * Math.PI) / 180 : 0, 0); },
    // Girişte lamba kısık yanar.
    light(on, instant) { litGoal = on ? 1 : 0.55; if (instant || reducedMotion) lit = litGoal; },
    finale(on) { eye.goal = on ? CLOSE : HOME; lines.visible = on; holder.visible = !on; },
    frame(dt, now) {
      lit += (litGoal - lit) * Math.min(1, dt * 3.5);
      lamp.intensity = 2.55 * lit; warm.intensity = 2.2 * lit; shelfLight.intensity = 1.5 * lit;
      // Gölge boyanınca heykel kenara çekilir, gerçek gölgesini de bırakır.
      const done = wallArt && !wallArt.ghost && wallArt.t > 0.9;
      aside += ((done ? 1 : 0) - aside) * (reducedMotion ? 1 : Math.min(1, dt * 2.4));
      holder.position.x = C[0] - 0.42 * aside;
      if (sculpt) sculpt.castShadow = !done; glow.material.opacity = lit; dust.material.opacity = 0.55 * lit;
      bulbMat.color.setRGB(0.2 + 0.8 * lit, 0.15 + 0.8 * lit, 0.1 + 0.65 * lit);
      if (!reducedMotion) {
        flame.scale.set(1 + 0.06 * Math.sin(now * 13), 1.9 + 0.22 * Math.sin(now * 8.3) * Math.sin(now * 3.1), 1);
        holder.position.y = C[1] + 0.006 * Math.sin(now * 1.1); // havada asılı duruş (gölgeyi bozmayacak kadar az)
        dust.position.y = 0.04 * Math.sin(now * 0.23); dust.position.x = 0.03 * Math.sin(now * 0.17);
        lamp.intensity *= 1 + 0.012 * Math.sin(now * 9) * Math.sin(now * 4.3);
      }
      const k = reducedMotion ? 1 : Math.min(1, dt * 1.8);
      eye.pos.lerp(eye.goal.pos, k); eye.look.lerp(eye.goal.look, k);
      camera.position.copy(eye.pos); camera.lookAt(eye.look);
      // Duvar resmi saniyede en çok ~20 kez yenilenir.
      if (wallArt) { wallArt.t += dt; wallArt.wait = (wallArt.wait || 0) - dt; if (wallArt.wait <= 0) { wallArt.wait = 0.05; paint(now); } }
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        f.t += dt;
        if (f.t < 0) continue;
        const t = Math.min(1, f.t / 1.1), e = ease(t);
        f.o.visible = true;
        f.o.position.lerpVectors(f.from, f.to, e); f.o.position.y += Math.sin(Math.PI * e) * 0.5;
        f.o.scale.setScalar(f.s * (0.3 + 0.7 * e));
        if (t === 1) { flights.splice(i, 1); api.onLand?.(); }
      }
      renderer.render(scene, camera);
    },
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // En az 8,8 birim genişlik görünsün.
      camera.fov = Math.max(34, (2 * Math.atan(4.45 / 9.2 / camera.aspect) * 180) / Math.PI);
      camera.updateProjectionMatrix();
    },
    /** Dünya noktasının ekrandaki yeri. */
    project(p) { const v = V(p).project(camera); return { x: ((v.x + 1) / 2) * canvas.clientWidth, y: ((1 - v.y) / 2) * canvas.clientHeight }; },
    info() { return { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    onLand: null,
  };
  return api;
}
