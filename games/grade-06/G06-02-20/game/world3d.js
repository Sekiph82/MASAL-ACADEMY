// Güneş Kasabası — kodla kurulan minyatür kasaba parçaları (Three.js r187). Yalnız görünüm.
// Engellerin ölçüsü rules.js'teki occ ile aynıdır: gölge hesabı ile görünen gölge aynı cisimden çıkar.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from './assets/three/addons/utils/BufferGeometryUtils.js';

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) >>> 0; return s / 4294967296; };
}
const mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...o }));
  return mats.get(key);
}
export const metal = (c = '#d9e1ea') => mat(c, { roughness: 0.28, metalness: 0.75 });
export function add(parent, geo, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m);
  return m;
}
// Uzaktaki evler düz kutularla kurulur (üçgen sayısı).
let plain = false;
export function rbox(w, h, d, r = 0.06) {
  if (plain) return new THREE.BoxGeometry(w, h, d);
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const b = Math.min(r, d / 4);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return g;
}
const slab = (p, color, w, h, d, x, y, z, r) => add(p, rbox(w, h, d, r), typeof color === 'string' ? mat(color) : color, x, y, z);
const cyl = (p, color, rt, rb, h, x, y, z, n = 16) => add(p, new THREE.CylinderGeometry(rt, rb, h, n), typeof color === 'string' ? mat(color) : color, x, y, z);
const ball = (p, color, r, x, y, z, n = 10) => add(p, new THREE.SphereGeometry(r, n, Math.max(8, n - 4)), typeof color === 'string' ? mat(color) : color, x, y, z);

// Köşe renkli, pürtüklü yaprak/kaya yığını: birçok küre tek geometriye birleştirilir.
function clump(list, colors, rand, rough = 0.12, detail = 1) {
  const parts = list.map(([x, y, z, r]) => {
    const raw = new THREE.IcosahedronGeometry(r, detail);
    raw.deleteAttribute('uv'); raw.deleteAttribute('normal');
    const g = mergeVertices(raw);
    const p = g.attributes.position, col = new THREE.Color(colors[Math.floor(rand() * colors.length)]);
    const c = [];
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + (Math.sin(v.x * 9 / r + x) * Math.sin(v.y * 11 / r + z) * Math.sin(v.z * 10 / r)) * rough;
      v.multiplyScalar(k);
      p.setXYZ(i, v.x + x, v.y + y, v.z + z);
      const shade = 0.84 + 0.28 * Math.max(0, (v.y / r + 1) / 2);
      c.push(col.r * shade, col.g * shade, col.b * shade);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  });
  return mergeGeometries(parts);
}
const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
const LEAF = ['#4f9d3a', '#5cae3f', '#6cbd45', '#478f38'];

export function roundTree(cx, cy, cz, r, seed, colors = LEAF) {
  const g = new THREE.Group(), R = rng(seed);
  cyl(g, '#8a5a36', r * 0.11, r * 0.17, cy, cx, cy / 2, cz, 10);
  for (const [dx, dz, a] of [[-0.35, 0.1, 0.7], [0.35, -0.05, -0.6]]) { const b = cyl(g, '#8a5a36', r * 0.05, r * 0.08, r * 0.8, cx + dx * r * 0.7, cy - r * 0.35, cz + dz * r, 8); b.rotation.z = a; }
  const list = [[cx, cy, cz, r * 0.72]];
  for (let i = 0; i < 15; i++) {
    const t = R() * Math.PI * 2, u = R() * 2 - 1, q = Math.sqrt(1 - u * u), d = r * (0.55 + R() * 0.12);
    list.push([cx + Math.cos(t) * q * d, cy + u * d * 0.85, cz + Math.sin(t) * q * d, r * (0.34 + R() * 0.12)]);
  }
  add(g, clump(list, colors, R), leafMat);
  return g;
}
export function bush(x, z, r, seed, flowers) {
  const g = new THREE.Group(), R = rng(seed);
  const list = [];
  for (let i = 0; i < 6; i++) list.push([x + (R() - 0.5) * r * 1.7, r * 0.45 + R() * r * 0.25, z + (R() - 0.5) * r * 1.1, r * (0.5 + R() * 0.25)]);
  add(g, clump(list, LEAF, R, 0.12, 1), leafMat);
  if (flowers) {
    const f = [];
    for (let i = 0; i < 14; i++) { const [bx, by, bz, br] = list[i % list.length]; const t = R() * Math.PI * 2; f.push([bx + Math.cos(t) * br * 0.7, by + br * 0.75, bz + Math.sin(t) * br * 0.7, 0.07]); }
    add(g, clump(f, [flowers], R, 0.02, 1), leafMat, 0, 0, 0, false);
  }
  return g;
}
export function rock(min, max, seed) {
  // Yumrulu kaya kütlesi; kapladığı hacim rules.js'teki gölge kutusuyla aynıdır.
  const R = rng(seed), w = max[0] - min[0], h = max[1] - min[1], d = max[2] - min[2];
  const tones = ['#a9998a', '#b7a693', '#978879', '#c3b09a'].map((c) => new THREE.Color(c)), moss = new THREE.Color('#6fae45');
  const lump = (cx, cy, cz, rx, ry, rz) => {
    const g = mergeVertices((() => { const raw = new THREE.IcosahedronGeometry(1, 3); raw.deleteAttribute('uv'); raw.deleteAttribute('normal'); return raw; })());
    const p = g.attributes.position, v = new THREE.Vector3(), k1 = R() * 6, k2 = R() * 6;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      // köşeli kırıklar: küreyi kutuya yaklaştır, sonra iri ve ince pürüz ekle
      const box = 1 / Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
      const f = 0.45 + 0.55 * Math.min(box, 1.32);
      const n = 1 + 0.16 * Math.sin(v.x * 3.1 + k1) * Math.sin(v.y * 4.2 + k2) + 0.09 * Math.sin(v.z * 7.3 + k1) * Math.sin(v.x * 6.1 + v.y * 5.3);
      p.setXYZ(i, cx + v.x * rx * f * n, cy + v.y * ry * f * n, cz + v.z * rz * f * n);
    }
    const flat = g.toNonIndexed(); flat.computeVertexNormals();
    const q = flat.attributes.position, nor = flat.attributes.normal, col = [];
    for (let i = 0; i < q.count; i += 3) {
      const c = nor.getY(i) > 0.75 && q.getY(i) > 0.8 ? moss : tones[Math.floor(R() * tones.length)];
      for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
    }
    flat.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return flat;
  };
  const parts = [], cz = min[2] + d / 2;
  const tops = [0.62, 0.9, 1, 0.72, 0.5];
  tops.forEach((t, i) => {
    const x = min[0] + (i + 0.5) * (w / tops.length);
    parts.push(lump(x, (h * t) / 2 - 0.2, cz + (R() - 0.5) * 0.25, (w / tops.length) * 0.78, (h * t) / 2 + 0.15, d * 0.54));
    parts.push(lump(x + (R() - 0.5) * 0.8, h * t * 0.28, cz + (R() < 0.5 ? -0.5 : 0.5), 0.6 + R() * 0.3, h * 0.2, 0.55 + R() * 0.25));
  });
  for (let i = 0; i < 9; i++) parts.push(lump(min[0] + R() * w, 0.16, max[2] + 0.15 + R() * 0.5, 0.2 + R() * 0.25, 0.18 + R() * 0.2, 0.2 + R() * 0.2));
  const g = new THREE.Group();
  add(g, mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
  return g;
}
export function hedge(o) {
  const g = new THREE.Group(), R = rng(Math.round(o.min[0] * 31 + 997));
  const list = [];
  const [x0, , z0] = o.min, [x1, h, z1] = o.max;
  for (let x = x0 + 0.4; x <= x1 - 0.3; x += 0.55) for (let y = 0.4; y <= h - 0.3; y += 0.6) list.push([x + (R() - 0.5) * 0.15, y, (z0 + z1) / 2 + (R() - 0.5) * 0.25, 0.46]);
  add(g, clump(list, ['#3f8a3a', '#4a9a40', '#56a845'], R, 0.14, 1), leafMat);
  return g;
}
export function pine(cx, cy, cz, r, seed) {
  const g = new THREE.Group();
  cyl(g, '#7c5032', r * 0.1, r * 0.16, cy, cx, cy / 2, cz, 10);
  const cols = ['#2f7d46', '#38894c', '#449654'];
  for (let i = 0; i < 4; i++) {
    const k = i / 3;
    add(g, new THREE.ConeGeometry(r * (1.12 - k * 0.55), r * 0.95, 12), mat(cols[i % 3], { flatShading: true }), cx, cy - r * 0.62 + i * r * 0.48, cz);
  }
  return g;
}

// ---------------------------------------------------------------- ev
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const tileCache = new Map();
function tileTex(color) {
  if (!tileCache.has(color)) {
    const t = canvasTex(128, 128, (q) => {
      q.fillStyle = color; q.fillRect(0, 0, 128, 128);
      for (let row = 0; row < 6; row++) for (let i = -1; i < 7; i++) {
        const x = i * 22 + (row % 2) * 11, y = row * 21.4;
        const gr = q.createLinearGradient(0, y, 0, y + 22);
        gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(90,30,0,.22)');
        q.fillStyle = gr; q.beginPath(); q.moveTo(x + 1, y); q.lineTo(x + 21, y); q.lineTo(x + 21, y + 14); q.quadraticCurveTo(x + 11, y + 27, x + 1, y + 14); q.closePath(); q.fill();
        q.strokeStyle = 'rgba(110,40,10,.35)'; q.lineWidth = 1.5; q.stroke();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    tileCache.set(color, t);
  }
  return tileCache.get(color);
}
// Üçgen alınlıklı, kiremit çatılı ev. Güney yüzü z = z1; çatı mahyası x boyunca. windows: gece yanacak camlar.
const roofMats = new Map();
export function house({ x0, x1, z0, z1, wall = 2.4, ridge = 3.8, color = '#ffd66b', roof = '#e2663a', door = '#9a5a36', chimney = true, windows = [], simple = false }) {
  plain = simple;
  const g = new THREE.Group();
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  slab(g, color, w, wall, d, cx, wall / 2, cz, 0.08);
  slab(g, '#f6efe2', w + 0.12, 0.3, d + 0.12, cx, 0.15, cz, 0.05);
  // alınlıklar
  const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, ridge - wall); tri.closePath();
  const gable = new THREE.ExtrudeGeometry(tri, { depth: w - 0.04, bevelEnabled: false });
  gable.rotateY(Math.PI / 2); gable.translate(x0 + 0.02, wall - 0.02, cz);
  add(g, gable, mat(color));
  // çatı yüzleri
  const run = d / 2, rise = ridge - wall, len = Math.hypot(run, rise), ang = Math.atan2(rise, run), over = 0.32;
  const tex = tileTex(roof);
  // Aynı renk ve ölçüdeki çatılar tek malzemeyi paylaşır (birlikte çizilsin).
  const roofKey = `${roof}:${w.toFixed(2)}:${len.toFixed(2)}`;
  if (!roofMats.has(roofKey)) { const map = tex.clone(); map.repeat.set((w + 0.6) / 1.5, (len + over) / 1.5); map.needsUpdate = true; roofMats.set(roofKey, new THREE.MeshStandardMaterial({ map, roughness: 0.7 })); }
  const roofMat = roofMats.get(roofKey);
  const houseGlass = new THREE.MeshStandardMaterial({ color: '#8fd0f2', roughness: 0.12, metalness: 0.25, emissive: '#ffc44a', emissiveIntensity: 0 });
  windows.push(houseGlass);
  for (const side of [1, -1]) {
    const geo = new THREE.BoxGeometry(w + 0.55, 0.16, len + over);
    const m = add(g, geo, roofMat, cx, wall + rise / 2 - (over / 2) * Math.sin(ang) + 0.06, cz + side * (run / 2 + (over / 2) * Math.cos(ang)));
    m.rotation.x = side * ang;
    for (const ex of [-1, 1]) { const e = slab(g, '#fff6e6', 0.13, 0.2, len + over, cx + ex * (w / 2 + 0.3), m.position.y + 0.02, m.position.z, 0.05); e.rotation.x = side * ang; }
  }
  const cap = cyl(g, '#c24f2b', 0.14, 0.14, w + 0.66, cx, ridge + 0.1, cz, 10); cap.rotation.z = Math.PI / 2;
  if (chimney) { slab(g, '#c9785a', 0.45, 1.1, 0.45, x0 + w * 0.18, ridge - 0.25, cz - 0.55, 0.04); slab(g, '#f1e3cf', 0.58, 0.14, 0.58, x0 + w * 0.18, ridge + 0.34, cz - 0.55, 0.03); }
  // kapı
  slab(g, '#fff6e6', 1.02, 1.62, 0.1, cx + w * 0.02, 0.83, z1 + 0.02, 0.1);
  slab(g, door, 0.82, 1.45, 0.12, cx + w * 0.02, 0.76, z1 + 0.05, 0.12);
  ball(g, metal('#f0c25a'), 0.05, cx + w * 0.02 + 0.24, 0.74, z1 + 0.13, 8);
  slab(g, '#d8cbb6', 1.3, 0.14, 0.4, cx + w * 0.02, 0.07, z1 + 0.25, 0.03);
  const sill = slab(g, roof, 1.25, 0.09, 0.55, cx + w * 0.02, 1.76, z1 + 0.22, 0.02); sill.rotation.x = 0.4;
  // pencereler
  const spots = [[cx - w * 0.3, 1.35, z1, 0], [cx + w * 0.33, 1.35, z1, 0], [x1, 1.35, cz, 1], [x0, 1.35, cz, -1]];
  for (const [x, y, z, side] of spots) {
    const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = side * Math.PI / 2; g.add(f);
    slab(f, '#ffffff', 0.92, 0.92, 0.08, 0, 0, 0.02, 0.08);
    add(f, new THREE.PlaneGeometry(0.72, 0.72), houseGlass, 0, 0, 0.075, false);
    slab(f, '#ffffff', 0.05, 0.72, 0.04, 0, 0, 0.085, 0.01); slab(f, '#ffffff', 0.72, 0.05, 0.04, 0, 0, 0.085, 0.01);
    for (const s of [-1, 1]) slab(f, roof, 0.18, 0.86, 0.06, s * 0.57, 0, 0.04, 0.03);
    if (!side && !simple) {
      slab(f, '#a7673f', 0.98, 0.2, 0.26, 0, -0.56, 0.12, 0.04);
      const R = rng(Math.round(x * 100 + 400));
      for (let i = 0; i < 7; i++) { ball(f, '#4f9d3a', 0.1, -0.39 + i * 0.13, -0.45, 0.14, 6); ball(f, ['#ff6f91', '#ffb02e', '#ff7a45', '#ffffff'][Math.floor(R() * 4)], 0.065, -0.39 + i * 0.13, -0.36, 0.17 + (i % 2) * 0.04, 6); }
    }
  }
  plain = false;
  return g;
}
export function hut({ x0, x1, z0, z1, wall = 2.4, windows = [] }) {
  const g = new THREE.Group(), w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  slab(g, '#b8804f', w - 0.1, wall, d - 0.1, cx, wall / 2, cz, 0.06);
  for (let y = 0.18; y < wall - 0.1; y += 0.34) for (const z of [z0 + 0.05, z1 - 0.05]) { const l = cyl(g, '#a86f41', 0.17, 0.17, w + 0.15, cx, y, z, 10); l.rotation.z = Math.PI / 2; }
  for (let y = 0.35; y < wall - 0.1; y += 0.34) for (const x of [x0 + 0.05, x1 - 0.05]) { const l = cyl(g, '#96603a', 0.17, 0.17, d + 0.15, x, y, cz, 10); l.rotation.x = Math.PI / 2; }
  slab(g, '#d8cbb6', w + 0.5, 0.22, d + 0.5, cx, wall + 0.11, cz, 0.05);
  slab(g, '#fff0d8', 0.95, 1.55, 0.12, cx - 0.7, 0.78, z1 + 0.14, 0.1);
  slab(g, '#6f4326', 0.75, 1.4, 0.14, cx - 0.7, 0.71, z1 + 0.17, 0.12);
  for (const [x, z, ry] of [[cx + 0.9, z1 + 0.14, 0], [x1 + 0.14, cz, Math.PI / 2], [x0 - 0.14, cz, -Math.PI / 2]]) {
    const f = new THREE.Group(); f.position.set(x, 1.35, z); f.rotation.y = ry; g.add(f);
    slab(f, '#fff0d8', 0.86, 0.78, 0.08, 0, 0, 0.02, 0.07);
    const glass = new THREE.MeshStandardMaterial({ color: '#8fd0f2', roughness: 0.12, metalness: 0.25, emissive: '#ffcc55', emissiveIntensity: 0 });
    add(f, new THREE.PlaneGeometry(0.68, 0.6), glass, 0, 0, 0.075, false);
    slab(f, '#fff0d8', 0.05, 0.6, 0.04, 0, 0, 0.085, 0.01);
    windows.push(glass);
  }
  return g;
}
export function awning(o) {
  const g = new THREE.Group(), [x0, , z0] = o.min, [x1, y1, z1] = o.max, w = x1 - x0, d = z1 - z0;
  const n = 7;
  for (let i = 0; i < n; i++) slab(g, i % 2 ? '#fff6e6' : '#e8574a', w / n + 0.005, 0.14, d, x0 + (i + 0.5) * (w / n), y1 - 0.07, (z0 + z1) / 2, 0.03);
  for (let i = 0; i < n; i++) { const s = ball(g, i % 2 ? '#fff6e6' : '#e8574a', w / n / 2, x0 + (i + 0.5) * (w / n), y1 - 0.1, z1, 10); s.scale.set(1, 0.9, 0.3); }
  for (const x of [x0 + 0.08, x1 - 0.08]) cyl(g, '#8a5a36', 0.06, 0.07, y1, x, y1 / 2, z1 - 0.1, 8);
  return g;
}
export function pergola(o) {
  const g = new THREE.Group(), [x0, , z0] = o.min, [x1, y1, z1] = o.max, R = rng(77);
  for (const x of [x0 + 0.1, x1 - 0.1]) for (const z of [z0 + 0.1, z1 - 0.1]) cyl(g, '#a2714a', 0.09, 0.11, y1, x, y1 / 2, z, 8);
  for (let z = z0 + 0.1; z <= z1; z += 0.55) slab(g, '#b78458', x1 - x0, 0.1, 0.12, (x0 + x1) / 2, y1 - 0.12, z, 0.02);
  const leaves = [];
  for (let x = x0 + 0.25; x < x1; x += 0.42) for (let z = z0 + 0.25; z < z1; z += 0.42) leaves.push([x + (R() - 0.5) * 0.15, y1 + 0.02, z + (R() - 0.5) * 0.15, 0.3]);
  const m = add(g, clump(leaves, ['#5aa53c', '#6cb646', '#4e9436'], R, 0.2, 1), leafMat);
  m.scale.y = 0.55; m.position.y = y1 * 0.45;
  const grapes = [];
  for (let i = 0; i < 26; i++) grapes.push([x0 + R() * (x1 - x0), y1 - 0.3 - R() * 0.12, z0 + R() * (z1 - z0), 0.09]);
  add(g, clump(grapes, ['#8b4fb0', '#7a3f9e'], R, 0.05, 1), leafMat, 0, 0, 0, false);
  return g;
}

// ---------------------------------------------------------------- güneş düzenekleri
const cellTex = () => canvasTex(256, 192, (q, w, h) => {
  q.fillStyle = '#dfe7f2'; q.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const x = 5 + i * 62, y = 5 + j * 61, gr = q.createLinearGradient(x, y, x + 58, y + 57);
    gr.addColorStop(0, '#2b66d9'); gr.addColorStop(0.5, '#153f9e'); gr.addColorStop(1, '#0d2a72');
    q.fillStyle = gr; q.fillRect(x, y, 58, 57);
    q.strokeStyle = 'rgba(190,215,255,.55)'; q.lineWidth = 1;
    for (let k = 1; k < 3; k++) { q.beginPath(); q.moveTo(x + k * 19.3, y); q.lineTo(x + k * 19.3, y + 57); q.stroke(); }
  }
});
let cells = null;
// Dönen tabla (group.userData.head) güneye 35° eğiktir; yön değişince grup y ekseninde döner.
export function panel(roofed) {
  const g = new THREE.Group(), head = new THREE.Group();
  cells ||= cellTex();
  const face = new THREE.MeshStandardMaterial({ map: cells, roughness: 0.18, metalness: 0.35, emissive: '#6fd2ff', emissiveIntensity: 0, emissiveMap: cells });
  const h = roofed ? 0.12 : 0.85;
  head.position.y = h; head.rotation.x = (35 * Math.PI) / 180; g.add(head);
  slab(head, metal(), 2.06, 1.52, 0.09, 0, 0, 0, 0.05).rotation.x = -Math.PI / 2;
  const f = add(head, new THREE.PlaneGeometry(1.94, 1.4), face, 0, 0.052, 0, false); f.rotation.x = -Math.PI / 2;
  if (!roofed) { cyl(g, metal('#aab6c4'), 0.07, 0.09, h, 0, h / 2, 0); cyl(g, '#cfd6dd', 0.45, 0.52, 0.12, 0, 0.06, 0, 24); }
  else for (const x of [-0.7, 0.7]) cyl(g, metal('#aab6c4'), 0.05, 0.05, 0.14, x, 0.05, 0);
  g.userData.face = face;
  return g;
}
export function battery() {
  const g = new THREE.Group();
  slab(g, '#2f9e6f', 0.62, 0.56, 0.4, 0, 0.3, 0, 0.09);
  slab(g, '#22303a', 0.5, 0.1, 0.3, 0, 0.6, 0, 0.03);
  for (const x of [-0.14, 0.14]) cyl(g, metal('#f0c25a'), 0.05, 0.05, 0.12, x, 0.69, 0, 8);
  const led = new THREE.MeshStandardMaterial({ color: '#39424a', emissive: '#7dff9a', emissiveIntensity: 0 });
  const leds = [0, 1, 2].map((i) => add(g, rbox(0.11, 0.17, 0.04, 0.02), led.clone(), -0.15 + i * 0.15, 0.3, 0.22, false));
  g.userData.leds = leds;
  return g;
}
export function heater(roofed) {
  const g = new THREE.Group(), head = new THREE.Group();
  const h = roofed ? 0.14 : 0.8;
  head.position.y = h; head.rotation.x = (35 * Math.PI) / 180; g.add(head);
  slab(head, '#eef3f8', 1.5, 0.08, 1.45, 0, -0.02, 0, 0.02);
  const glass = new THREE.MeshStandardMaterial({ color: '#2756b8', roughness: 0.1, metalness: 0.45, emissive: '#ff8a3c', emissiveIntensity: 0 });
  for (let i = 0; i < 7; i++) { const t = cyl(head, glass, 0.075, 0.075, 1.4, -0.6 + i * 0.2, 0.07, 0, 12); t.rotation.x = Math.PI / 2; ball(head, '#e8eef4', 0.085, -0.6 + i * 0.2, 0.07, 0.72, 10); }
  // depo: tüplerin üstünde (kuzey ucunda) yatık gümüş silindir
  const ty = h + 0.73 * Math.sin((35 * Math.PI) / 180) + 0.24, tz = -0.73 * Math.cos((35 * Math.PI) / 180) - 0.08;
  const tank = cyl(g, metal('#e6edf5'), 0.29, 0.29, 1.62, 0, ty, tz, 20); tank.rotation.z = Math.PI / 2;
  for (const x of [-0.83, 0.83]) { const c = cyl(g, '#dfe6ee', 0.3, 0.3, 0.08, x, ty, tz, 20); c.rotation.z = Math.PI / 2; }
  const band = new THREE.MeshStandardMaterial({ color: '#6fb6e8', emissive: '#ff6a2a', emissiveIntensity: 0 });
  const b = cyl(g, band, 0.3, 0.3, 0.3, 0, ty, tz, 20); b.rotation.z = Math.PI / 2;
  if (!roofed) for (const x of [-0.6, 0.6]) { cyl(g, metal('#aab6c4'), 0.045, 0.045, ty, x, ty / 2, tz, 8); cyl(g, metal('#aab6c4'), 0.045, 0.045, h, x, h / 2, 0.45, 8); }
  g.userData.glass = glass; g.userData.band = band;
  return g;
}
export function pot(color = '#d94a2e') {
  const g = new THREE.Group();
  const pts = [[0, 0], [0.22, 0], [0.28, 0.06], [0.29, 0.26], [0.31, 0.28], [0.28, 0.3]].map(([x, y]) => new THREE.Vector2(x, y));
  add(g, new THREE.LatheGeometry(pts, 24), mat(color, { side: THREE.DoubleSide, roughness: 0.4 }));
  const lid = add(g, new THREE.SphereGeometry(0.29, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(color, { roughness: 0.35 }), 0, 0.29, 0); lid.scale.y = 0.34;
  ball(g, '#2b2f38', 0.06, 0, 0.4, 0, 10);
  for (const x of [-0.33, 0.33]) slab(g, '#2b2f38', 0.1, 0.05, 0.09, x, 0.22, 0, 0.02);
  return g;
}
export function oven() {
  const g = new THREE.Group(), dish = new THREE.Group();
  dish.position.y = 0.95; g.add(dish);
  const pts = [];
  for (let i = 0; i <= 10; i++) { const r = (i / 10) * 0.92; pts.push(new THREE.Vector2(r, (r * r) / 1.9 - 0.32)); }
  const inner = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.12, metalness: 0.65, side: THREE.DoubleSide, emissive: '#ffd27a', emissiveIntensity: 0, flatShading: true });
  add(dish, new THREE.LatheGeometry(pts, 14), inner);
  add(dish, new THREE.TorusGeometry(0.92, 0.035, 8, 40), metal('#c9d2dc'), 0, 0.125, 0).rotation.x = Math.PI / 2;
  const p = pot(); p.position.y = 0.95; g.add(p);
  cyl(g, metal('#8c99a8'), 0.2, 0.2, 0.04, 0, 0.93, 0, 16);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; const l = cyl(g, metal('#aab6c4'), 0.04, 0.04, 1.1, Math.cos(a) * 0.72, 0.5, Math.sin(a) * 0.72, 8); l.rotation.set(Math.sin(a) * -0.4, 0, Math.cos(a) * 0.4); }
  g.userData.dish = dish; g.userData.inner = inner; g.userData.pot = p;
  return g;
}
export function tub() {
  const g = new THREE.Group();
  const pts = [[0, 0.05], [0.55, 0.05], [0.68, 0.6], [0.76, 0.66], [0.66, 0.7], [0.6, 0.62]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = add(g, new THREE.LatheGeometry(pts, 28), mat('#f7f4ee', { side: THREE.DoubleSide, roughness: 0.35 })); body.scale.x = 1.35;
  const water = new THREE.MeshStandardMaterial({ color: '#7fd3f7', roughness: 0.1, transparent: true, opacity: 0.92 });
  const w = add(g, new THREE.CircleGeometry(0.62, 28), water, 0, 0.55, 0, false); w.rotation.x = -Math.PI / 2; w.scale.x = 1.35;
  for (const x of [-0.6, 0.6]) for (const z of [-0.35, 0.35]) ball(g, metal('#f0c25a'), 0.08, x, 0.06, z, 8);
  g.userData.water = water;
  return g;
}
export function table(color = '#c98d58') {
  const g = new THREE.Group();
  slab(g, color, 1.5, 0.1, 0.9, 0, 0.72, 0, 0.03);
  for (const x of [-0.62, 0.62]) for (const z of [-0.32, 0.32]) cyl(g, '#8a5a36', 0.05, 0.05, 0.72, x, 0.36, z, 8);
  return g;
}
export function fan() {
  const g = new THREE.Group(), blades = new THREE.Group();
  cyl(g, '#44546a', 0.2, 0.24, 0.07, 0, 0.04, 0, 20); cyl(g, metal(), 0.04, 0.04, 0.55, 0, 0.34, 0, 8);
  blades.position.set(0, 0.66, 0.08); g.add(blades);
  for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.rotation.z = (i / 3) * Math.PI * 2; blades.add(h); const b = ball(h, '#ffb02e', 0.14, 0, 0.17, 0, 10); b.scale.set(0.7, 1.2, 0.18); }
  add(g, new THREE.TorusGeometry(0.34, 0.018, 6, 32), metal(), 0, 0.66, 0.08);
  ball(g, '#2b2f38', 0.08, 0, 0.66, 0.09, 10);
  g.userData.blades = blades;
  return g;
}
export function lantern() {
  const g = new THREE.Group();
  cyl(g, '#2f3a4a', 0.05, 0.07, 1.35, 0, 0.68, 0, 8);
  const glow = new THREE.MeshStandardMaterial({ color: '#f3ead0', emissive: '#ffd45a', emissiveIntensity: 0 });
  ball(g, glow, 0.17, 0, 1.52, 0, 14);
  add(g, new THREE.ConeGeometry(0.26, 0.2, 10), mat('#2f3a4a'), 0, 1.75, 0);
  g.userData.glow = glow;
  return g;
}
export function cat() {
  const g = new THREE.Group(), fur = mat('#e89138'), white = mat('#fff3e2');
  const body = ball(g, fur, 0.24, 0, 0.24, 0, 16); body.scale.set(1, 0.95, 1.3);
  ball(g, white, 0.14, 0, 0.2, 0.22, 12);
  const head = new THREE.Group(); head.position.set(0, 0.52, 0.22); g.add(head);
  ball(head, fur, 0.19, 0, 0, 0, 16);
  ball(head, white, 0.08, 0, -0.06, 0.14, 10);
  for (const s of [-1, 1]) { add(head, new THREE.ConeGeometry(0.07, 0.14, 4), fur, s * 0.11, 0.18, 0); ball(head, '#263040', 0.028, s * 0.07, 0.03, 0.17, 8); }
  const tail = add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.2, -0.28], [0.12, 0.3, -0.48], [0.18, 0.55, -0.45]].map((p) => new THREE.Vector3(...p))), 12, 0.05, 8), fur);
  g.userData.head = head; g.userData.tail = tail;
  return g;
}
export function flag(color = '#e8574a') {
  const g = new THREE.Group();
  cyl(g, metal(), 0.035, 0.05, 3.2, 0, 1.6, 0, 8);
  const f = slab(g, color, 0.8, 0.48, 0.03, 0.42, 2.9, 0, 0.02);
  g.userData.cloth = f;
  return g;
}
// Hasır örgü arı kovanı (kubbeli), önünde uçuş deliği ve arılar.
export function hive(x, z) {
  const g = new THREE.Group();
  slab(g, '#8a5a36', 0.95, 0.12, 0.85, 0, 0.26, 0, 0.03);
  for (const s of [-0.35, 0.35]) slab(g, '#6f4326', 0.1, 0.24, 0.7, s, 0.12, 0, 0.02);
  const rings = [0.4, 0.42, 0.4, 0.35, 0.27, 0.16];
  rings.forEach((r, i) => { const t = add(g, new THREE.TorusGeometry(Math.max(0.05, r - 0.08), 0.085, 8, 24), mat(i % 2 ? '#d99a32' : '#f0b84a'), 0, 0.4 + i * 0.12, 0); t.rotation.x = Math.PI / 2; });
  ball(g, '#e2a63c', 0.13, 0, 1.08, 0, 10);
  const hole = add(g, new THREE.CircleGeometry(0.09, 14), mat('#3a2412'), 0, 0.47, 0.435, false); hole.scale.y = 0.75;
  for (const [bx, by, bz] of [[0.45, 0.9, 0.35], [-0.5, 0.65, 0.3], [0.15, 1.3, 0.2]]) { const b = ball(g, '#ffd21f', 0.05, bx, by, bz, 8); b.scale.x = 1.4; ball(g, '#2b2f38', 0.035, bx - 0.05, by, bz, 6); }
  g.position.set(x, 0, z);
  return g;
}
// İki yönde de dolu, sık çit: gölge kutusunun tamamını kaplar.
export function wall(o) {
  // Selvi sırası: gölge kutusunu dolduran ince ağaçlar; tepeye doğru sivrilir.
  const g = new THREE.Group(), R = rng(Math.round(o.min[0] * 31 + o.min[2] * 7 + 997));
  const [x0, y0, z0] = o.min, [x1, h, z1] = o.max, list = [];
  const r = Math.min(0.5, (x1 - x0) * 0.68), cx = (x0 + x1) / 2, tall = h - y0;
  const n = Math.max(1, Math.round((z1 - z0) / (r * 1.7))), dz = (z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const z = z0 + dz * (i + 0.5), top = h - R() * 0.25;
    for (let y = y0 + r * 0.7; y <= top; y += r * 0.55) {
      const t = (y - y0) / tall, w = r * (t < 0.45 ? 0.8 + t * 0.45 : 1 - (t - 0.45) * 1.45);
      list.push([cx + (R() - 0.5) * 0.06, y, z + (R() - 0.5) * 0.08, Math.max(0.14, w)]);
    }
    cyl(g, '#8a5a36', 0.08, 0.11, y0 + 0.4, cx, (y0 + 0.4) / 2, z, 8);
  }
  add(g, clump(list, ['#2f7a3c', '#388844', '#41944a'], R, 0.16, 1), leafMat);
  return g;
}
export function cart(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  slab(g, '#c9773f', 1.1, 0.34, 0.66, 0, 0.55, 0, 0.05); slab(g, '#e8c170', 0.9, 0.2, 0.5, 0, 0.78, 0, 0.08);
  for (const s of [-0.38, 0.38]) { const w = cyl(g, '#4a3424', 0.27, 0.27, 0.1, -0.1, 0.27, s, 14); w.rotation.x = Math.PI / 2; }
  for (const s of [-0.24, 0.24]) slab(g, '#8a5a36', 0.8, 0.06, 0.06, 0.86, 0.6, s, 0.02);
  return g;
}
export function ladder(x, z, height) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.x = -0.22;
  for (const s of [-0.28, 0.28]) slab(g, '#d9a35e', 0.09, height, 0.09, s, height / 2, 0, 0.02);
  for (let y = 0.35; y < height; y += 0.38) slab(g, '#d9a35e', 0.56, 0.07, 0.07, 0, y, 0, 0.02);
  return g;
}
export function solarRoof(o) {
  const g = new THREE.Group(), [x0, y0, z0] = o.min, [x1, y1, z1] = o.max, tex = cellTex();
  for (const x of [x0 + 0.1, x1 - 0.1]) for (const z of [z0 + 0.1, z1 - 0.1]) cyl(g, metal('#aab6c4'), 0.06, 0.07, y0, x, y0 / 2, z, 8);
  slab(g, metal(), x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0.03);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.18, metalness: 0.35 });
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const f = add(g, new THREE.PlaneGeometry((x1 - x0) / 2 - 0.1, (z1 - z0) / 2 - 0.1), m, x0 + (i + 0.5) * (x1 - x0) / 2, y1 + 0.07, z0 + (j + 0.5) * (z1 - z0) / 2, false); f.rotation.x = -Math.PI / 2; }
  return g;
}
// Yön tabelası (Doğu / Batı).
export function sign(text, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  cyl(g, '#8a5a36', 0.05, 0.06, 0.9, 0, 0.45, 0, 8);
  const t = canvasTex(192, 80, (q) => { q.fillStyle = '#fffaf0'; q.fillRect(0, 0, 192, 80); q.strokeStyle = '#8a5a36'; q.lineWidth = 8; q.strokeRect(4, 4, 184, 72); q.fillStyle = '#23304a'; q.font = 'bold 44px system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, 96, 42); });
  const m = new THREE.MeshBasicMaterial({ map: t });
  add(g, new THREE.PlaneGeometry(1.2, 0.5), m, 0, 1.08, 0.02, false);
  return g;
}

// ---------------------------------------------------------------- avlu süsü (gölge hesabına girmeyen alçak parçalar)
export function fence(x0, z0, x1, z1, color = '#fff3dc') {
  const g = new THREE.Group(), dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), n = Math.max(2, Math.round(len / 0.42)), ry = -Math.atan2(dz, dx);
  for (let i = 0; i <= n; i++) { const p = slab(g, color, 0.14, 0.72, 0.07, x0 + (dx * i) / n, 0.36, z0 + (dz * i) / n, 0.05); p.rotation.y = ry; }
  for (const y of [0.24, 0.52]) { const r = slab(g, color, len, 0.09, 0.05, (x0 + x1) / 2, y, (z0 + z1) / 2, 0.02); r.rotation.y = ry; }
  return g;
}
export function patch(x, z, seed) {
  const g = new THREE.Group(), R = rng(seed), leaves = [], fruit = [];
  slab(g, '#9a6a42', 2.6, 0.12, 1.7, x, 0.06, z, 0.05);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
    const px = x - 1.05 + i * 0.42, pz = z - 0.55 + r * 0.55;
    leaves.push([px, 0.24, pz, 0.15 + R() * 0.05]);
    if (r !== 1) fruit.push([px + 0.06, 0.3, pz + 0.09, 0.07]); else leaves.push([px, 0.36, pz, 0.1]);
  }
  add(g, clump(leaves, ['#5cae3f', '#6cbd45', '#3f8a34'], R, 0.2, 1), leafMat);
  add(g, clump(fruit, ['#e8503a', '#ff9a2e'], R, 0.03, 1), leafMat);
  return g;
}
export function bench(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  slab(g, '#b9754a', 1.7, 0.1, 0.5, 0, 0.46, 0, 0.03); slab(g, '#b9754a', 1.7, 0.34, 0.08, 0, 0.82, -0.25, 0.03);
  for (const x2 of [-0.7, 0.7]) slab(g, '#5c6773', 0.1, 0.62, 0.45, x2, 0.31, -0.05, 0.02);
  return g;
}
export function well(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  cyl(g, '#c9bca6', 0.62, 0.68, 0.7, 0, 0.35, 0, 14); cyl(g, '#4aa7d8', 0.46, 0.46, 0.03, 0, 0.71, 0, 14);
  for (const x2 of [-0.55, 0.55]) slab(g, '#8a5a36', 0.1, 1.5, 0.1, x2, 0.95, 0, 0.02);
  const roof = add(g, new THREE.ConeGeometry(0.95, 0.55, 4), mat('#d9573a', { flatShading: true }), 0, 1.95, 0); roof.rotation.y = Math.PI / 4;
  return g;
}
export function laundry(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  for (const x2 of [-1.3, 1.3]) cyl(g, '#8a5a36', 0.05, 0.06, 1.5, x2, 0.75, 0, 8);
  cyl(g, '#f2ead8', 0.012, 0.012, 2.6, 0, 1.42, 0, 6).rotation.z = Math.PI / 2;
  const cloths = ['#ff7a8a', '#7fc3ff', '#ffd45c'].map((c, i) => slab(g, c, 0.55, 0.62 - (i % 2) * 0.16, 0.03, -0.78 + i * 0.78, 1.1 + (i % 2) * 0.08, 0, 0.02));
  g.userData.cloths = cloths;
  return g;
}
