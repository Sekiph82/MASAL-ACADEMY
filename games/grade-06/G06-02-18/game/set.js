// Termal Mühendis — tezgâhın durduğu yerler. İş havada durmaz: her sığınağın kendi duvarı, zemini ve
// çevresi vardır. Yerel eksen tezgâhla aynı: x sağa, y yukarı, kameraya +z; zemin y = -2,35.
import * as THREE from './assets/three/three.module.js';

const FLOOR = -2.35, BACK = -1.15;

function kit(tex) {
  const g = new THREE.Group(), made = new Map();
  /** Dokulu, akşam ışığında da okunan gereç. rx, ry: doku tekrarı. */
  const mat = (name, color, rx = 1, ry = 1, extra = {}) => {
    const key = `${name}|${color}|${rx}|${ry}`, { lift, ...more } = extra;
    if (!made.has(key)) {
      const m = { color, roughness: 0.92, ...more };
      if (name) { const t = tex[name].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; m.map = m.emissiveMap = t; m.emissive = new THREE.Color(color).multiplyScalar(lift ?? (name === 'rock' ? 0.75 : 0.22)); }
      made.set(key, new THREE.MeshStandardMaterial(m));
    }
    return made.get(key);
  };
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, seg = 16) => add(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);
  const tor = (r, t, m, x, y, z, arc = Math.PI * 2) => add(new THREE.TorusGeometry(r, t, 8, 32, arc), m, x, y, z);
  const glow = (color) => new THREE.MeshBasicMaterial({ color });
  /** Duvar: alt ucu zeminde, üst ucu `top`. */
  const wall = (x0, x1, top, m, z = BACK) => box(x1 - x0, top - FLOOR, 0.3, m, (x0 + x1) / 2, (top + FLOOR) / 2, z);
  const floor = (m, x0 = -6.4, x1 = 6.4) => box(x1 - x0, 0.3, 3.2, m, (x0 + x1) / 2, FLOOR - 0.15, 0.3);
  const lamp = (x, y, z = BACK + 0.35) => { box(0.05, 0.5, 0.05, mat(null, 0x3a2f2a), x, y + 0.34, z); box(0.4, 0.07, 0.25, mat(null, 0x3a2f2a), x, y + 0.12, z); add(new THREE.SphereGeometry(0.13, 12, 10), glow(0xffd28a), x, y, z); };
  /** Kesme taşlar: şaşırtmalı sıralar. */
  const blocks = (x0, x1, top, colors, z, w = 1.3, h = 0.62, depth = 0.4, lift) => {
    for (let row = 0, y = FLOOR + h / 2; y < top; row++, y += h) for (let x = x0 - (row % 2) * w / 2; x < x1; x += w) {
      const a = Math.max(x0, x), b = Math.min(x1, x + w - 0.05); if (b - a < 0.15) continue;
      const k = Math.abs(Math.sin(row * 12.9 + x * 7.7)) ;
      box(b - a, h - 0.05, depth + k * 0.16, mat('rock', colors[Math.floor(k * 97) % colors.length], 0.5, 0.3, { lift }), (a + b) / 2, y, z);
    }
  };
  return { g, mat, add, box, cyl, tor, glow, wall, floor, lamp, blocks };
}

/** Boş köy sokağı: sıvalı ev duvarları, pencereler, kapı, kiremit saçak, sokak feneri. */
function lane(K) {
  const { mat, box, wall, floor, lamp, glow } = K, plaster = mat('plaster', 0xe6c99a, 2.6, 1.6), plaster2 = mat('plaster', 0xc9d2c0, 1.4, 1.4);
  floor(mat('rock', 0xb9a894, 5, 1.2));
  wall(-5.6, 1.5, 2.15, plaster); wall(2.1, 6.4, 3.1, plaster2, BACK - 0.1);
  box(7.5, 0.32, 0.9, mat('plank', 0xb0563c, 5, 0.3), -2.05, 2.3, BACK + 0.15); box(7.2, 0.5, 0.35, mat('plank', 0x8c3f2e, 5, 0.4), -2.05, 2.68, BACK - 0.1);
  box(4.6, 0.3, 0.8, mat('plank', 0x6e4436, 3, 0.3), 4.25, 3.22, BACK + 0.05);
  for (const x of [-4.2, -1.4, 4.4]) { box(1.05, 1.0, 0.08, glow(0x2a1c20), x, 0.9, BACK + 0.17); box(0.9, 0.85, 0.06, glow(x === -1.4 ? 0xe9a75c : 0x47323a), x, 0.9, BACK + 0.2); box(0.06, 0.9, 0.04, mat('plank', 0x7a4c30), x, 0.9, BACK + 0.24); for (const s of [-1, 1]) box(0.34, 1.05, 0.07, mat('plank', 0x5f8a80), x + s * 0.72, 0.9, BACK + 0.22); }
  box(1.1, 2.1, 0.1, mat('plank', 0x8a5a34, 1, 2), 0.55, FLOOR + 1.05, BACK + 0.18);
  lamp(-5.0, 1.5); lamp(2.9, 1.9);
}

/** Köy boğazı: iki yanda kızıl kaya yarı, ortada boşluk ve uzakta gökyüzü; halatlı korkuluk. */
function gorge(K) {
  const { mat, box, cyl, blocks, floor, g } = K;
  floor(mat('rock', 0xc79a76, 2, 1.2), -6.4, -1.0); floor(mat('rock', 0xc79a76, 2, 1.2), 0.2, 6.4);
  blocks(-6.4, -0.9, 2.5, [0xd39a72, 0xbd8260, 0xe0ac82], BACK - 0.1, 1.5, 0.72, 0.4, 2.2);
  blocks(0.1, 6.4, 2.9, [0xd39a72, 0xbd8260, 0xe0ac82], BACK - 0.1, 1.5, 0.72, 0.4, 2.2);
  box(1.0, 0.1, 0.5, mat(null, 0x180d14), -0.4, FLOOR - 1.4, BACK);
  for (const y of [2.75, 3.2]) { const rope = box(13, 0.06, 0.06, mat(null, 0xb58a54), 0, y, BACK + 0.2); rope.rotation.z = 0.012; }
  for (const x of [-6, -3.6, -1.1, 0.4, 3, 5.8]) cyl(0.08, 1.0, mat('bark', 0xa87a52), x, 2.9, BACK + 0.2);
  void g;
}

/** Atölyenin içi: tahta duvar, kirişli tavan, asılı aletler, korlu pencere, tavan fenerleri. */
function workshop(K) {
  const { mat, box, cyl, tor, wall, floor, lamp, glow } = K, dark = mat('plank', 0x8a5c3c, 2, 0.4), iron = mat(null, 0x8b8894, 1, 1, { metalness: 0.5, roughness: 0.4 });
  floor(mat('plank', 0xa87a52, 5, 1.2));
  wall(-7, 7, 4.4, mat('plank', 0xc79462, 6, 3));
  box(14, 0.4, 0.6, dark, 0, 3.15, BACK + 0.35);
  for (const x of [-5.6, -1.6, 2.2, 5.9]) { box(0.3, 5.6, 0.25, dark, x, 0.4, BACK + 0.25); const brace = box(1.2, 0.18, 0.18, dark, x + 0.42, 2.72, BACK + 0.36); brace.rotation.z = 0.7; }
  box(3.4, 0.1, 0.1, iron, -3.6, 2.72, BACK + 0.3);
  for (const [i, x] of [-4.8, -4.2, -3.4, -2.6].entries()) {
    if (i < 2) { for (const s of [-1, 1]) { const arm = box(0.07, 0.95, 0.05, iron, x + s * 0.07, 2.25, BACK + 0.3); arm.rotation.z = s * 0.14; } }
    else if (i === 2) tor(0.27, 0.05, iron, x, 2.36, BACK + 0.3);
    else { box(0.1, 0.5, 0.08, mat('plank', 0x7a4c30), x, 2.46, BACK + 0.3); box(0.75, 0.24, 0.04, iron, x, 2.14, BACK + 0.3); }
  }
  box(1.5, 1.1, 0.1, glow(0x241410), 4.2, 1.9, BACK + 0.18); box(1.3, 0.9, 0.08, glow(0xff9a48), 4.2, 1.9, BACK + 0.2); box(0.08, 0.95, 0.04, dark, 4.2, 1.9, BACK + 0.27); box(1.35, 0.08, 0.04, dark, 4.2, 1.9, BACK + 0.27);
  for (const x of [-1, 1.4]) lamp(x, 2.62, BACK + 0.6);
  cyl(0.5, 1.1, mat('plank', 0x9a6a40, 2, 1), -5.7, FLOOR + 0.55, -0.4); tor(0.52, 0.04, iron, -5.7, FLOOR + 0.85, -0.4).rotation.x = Math.PI / 2;
}

/** Krater kapısı: kara bazalt duvar, aradan sızan kor, demir bantlı kemer. */
function crater(K) {
  const { mat, box, tor, blocks, floor, glow, add } = K, iron = mat(null, 0x6a626c, 1, 1, { metalness: 0.5, roughness: 0.45 });
  floor(mat('rock', 0x9a7680, 5, 1.2));
  blocks(-6.2, 6.2, 2.6, [0xb08a92, 0x96727e, 0xbe989a], BACK - 0.1, 1.5, 0.7, 0.4, 1.3);
  for (const [x, y, w] of [[-5.2, -1.65, 1.1], [-1.2, -0.95, 0.9], [2.4, -1.65, 1.4], [4.9, 0.45, 0.8]]) box(w, 0.07, 0.06, glow(0xff6a1e), x, y, BACK + 0.2);
  tor(6.0, 0.34, mat('rock', 0x80606c, 6, 0.4), 0, -0.9, BACK + 0.1, Math.PI);
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; add(new THREE.SphereGeometry(0.13, 10, 8), iron, Math.cos(a) * 6, -0.9 + Math.sin(a) * 6, BACK + 0.45); }
  for (const x of [-5.6, 5.6]) for (const y of [-1.2, 0.3, 1.8]) box(0.9, 0.16, 0.2, iron, x, y, BACK + 0.3);
}

/** Buhar mağarası: açık gri kaya duvar, sarkıtlar, iki fener. */
function cave(K) {
  const { mat, add, blocks, floor, lamp } = K;
  floor(mat('rock', 0x9c9488, 5, 1.2));
  blocks(-6.4, 6.4, 2.9, [0x8f97a8, 0x7c8496, 0xa0a6b4], BACK - 0.25, 1.9, 0.95, 0.5);
  for (let i = 0; i < 15; i++) { const x = -6 + i * 0.86, h = 0.5 + Math.abs(Math.sin(i * 7.3)) * 0.8; const c = add(new THREE.ConeGeometry(0.28, h, 7), mat('rock', 0x9a9eac, 0.4, 0.4), x, 3.25 - h / 2, BACK + 0.05); c.rotation.x = Math.PI; }
  lamp(-5.2, 1.6, BACK + 0.3); lamp(5.2, 1.6, BACK + 0.3);
}

/** Ak orman kazan evi: ağarmış tahta pano, perçinli kazan ve borusu, beyaz gövdeler. */
function forestHouse(K) {
  const { mat, box, cyl, tor, add, wall, floor, lamp } = K, brass = mat('brass', 0xd8a860, 2, 1, { metalness: 0.5, roughness: 0.4 });
  floor(mat('plank', 0xb49878, 5, 1.2), -5.2, 5.2);
  wall(-5.0, 2.6, 2.9, mat('plank', 0xd9cdb8, 3, 2));
  box(8, 0.28, 0.6, mat('plank', 0x8a6a4c, 4, 0.3), -1.2, 3.0, BACK + 0.2);
  cyl(1.25, 3.3, brass, 4.0, FLOOR + 1.65, BACK - 0.3, 28);
  add(new THREE.SphereGeometry(1.25, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), brass, 4.0, FLOOR + 3.3, BACK - 0.3);
  for (const y of [0.5, 2.2, 3.2]) tor(1.27, 0.06, mat(null, 0x5a4a3a), 4.0, FLOOR + y, BACK - 0.3).rotation.x = Math.PI / 2;
  cyl(0.16, 2.2, brass, 4.0, 2.9, BACK - 0.3);
  for (const x of [-6.2, -5.6, 5.9, 6.5]) cyl(0.2, 8, mat('bark', 0xf2eee6, 1, 4), x, FLOOR + 4, BACK - 0.6, 10);
  lamp(2.2, 2.2);
}

/** Öbür sığınakların iç duvarı: kesme taş, ahşap hatıllar, fener. */
function stoneRoom(K) {
  const { mat, box, blocks, floor, lamp } = K, wood = mat('plank', 0x9a6a44, 4, 0.3);
  floor(mat('rock', 0xa69c9a, 5, 1.2));
  blocks(-5.8, 5.8, 2.5, [0xc4b4a8, 0xae9e98, 0xd2c2b0], BACK - 0.15, 1.35, 0.62);
  box(12, 0.3, 0.6, wood, 0, 2.65, BACK + 0.1);
  for (const x of [-5.75, 5.75]) box(0.34, 5.2, 0.45, wood, x, 0.2, BACK + 0.15);
  lamp(-5.1, 1.7); lamp(5.1, 1.7);
}

/** Ormandaki tramvay durağı: saçaklı ahşap durak, tabela, beyaz gövdeler, ileri giden tel. */
function tramStop(K) {
  const { mat, box, cyl, floor, wall, lamp, glow } = K, wood = mat('plank', 0xa87a52, 3, 0.5), white = mat('bark', 0xf2eee6, 1, 4);
  floor(mat('rock', 0xcfcdd6, 5, 1.2));
  for (let i = 0; i < 16; i++) { const x = -7.4 + i * 0.98 + Math.sin(i * 5.3) * 0.25; cyl(0.14 + (i % 3) * 0.05, 9, white, x, FLOOR + 4.5, BACK - 1.4 - (i % 4) * 0.5, 10); }
  wall(-6.2, -4.4, 2.6, mat('plank', 0x9a6a44, 1.4, 2)); wall(4.4, 6.2, 2.6, mat('plank', 0x9a6a44, 1.4, 2));
  box(13, 0.35, 1.2, wood, 0, 3.05, BACK + 0.2); box(12.4, 0.12, 0.06, glow(0xffd28a), 0, 2.84, BACK + 0.75);
  box(2.6, 0.6, 0.1, mat('plank', 0x2f6f6a, 1, 0.3), 5.3, 1.9, BACK + 0.25);
  lamp(-5.3, 1.7, BACK + 0.35); lamp(5.3, 0.9, BACK + 0.35);
}

/** Usta tezgâhlarının köprü avlusu: taş yığını, ahşap iskele, halatlar. */
function yard(K) {
  const { mat, box, add, tor, floor, lamp } = K, wood = mat('plank', 0xb08458, 4, 0.4), stone = mat('rock', 0xb9aca4, 0.5, 0.5);
  floor(mat('rock', 0xb4a89a, 5, 1.2));
  for (const x of [-6, -3, 0, 3, 6]) { box(0.28, 5.4, 0.28, wood, x, FLOOR + 2.7, BACK - 0.2); const b = box(3.7, 0.16, 0.12, wood, x + 1.5, 1.3, BACK - 0.25); b.rotation.z = 0.5; }
  box(13, 0.28, 0.5, wood, 0, 3.0, BACK - 0.1); box(13, 0.16, 0.3, wood, 0, -0.05, BACK - 0.35);
  for (let i = 0; i < 16; i++) { const r = 0.2 + Math.abs(Math.sin(i * 3.1)) * 0.22, o = add(new THREE.DodecahedronGeometry(r), stone, (i % 2 ? 5.2 : -5.3) + Math.sin(i * 7) * 0.9, FLOOR + r * 0.6 + (i % 4) * 0.12, -0.6); o.rotation.set(i, i * 2, 0); }
  tor(0.4, 0.09, mat(null, 0xb58a54), -4.5, 2.2, BACK + 0.1); lamp(4.6, 2.1);
}

/** Deniz ufku: geniş su, köpük çizgileri, uzak ada. */
function sea(K, water = 0x2a6f86) {
  const { mat, box, add, glow } = K;
  box(60, 0.1, 16, mat(null, water, 1, 1, { roughness: 0.25, metalness: 0.35 }), 0, FLOOR - 0.5, -10);
  for (let i = 0; i < 14; i++) box(0.8 + (i % 3) * 0.6, 0.03, 0.08, glow(0xbfe6f0), Math.sin(i * 12.7) * 12, FLOOR - 0.42, -3 - (i % 7) * 1.7);
  add(new THREE.ConeGeometry(3, 2.2, 7), mat('rock', 0x8a6a78, 2, 1), -9, FLOOR + 0.5, -16);
}

/** Deniz yarı: taş rıhtım, baba, halatlı korkuluk, ardında açık deniz. */
function quay(K) {
  const { mat, box, cyl, floor, lamp, tor } = K, iron = mat(null, 0x6a6672, 1, 1, { metalness: 0.5, roughness: 0.4 });
  sea(K); floor(mat('rock', 0xc2b2a4, 5, 1.2));
  for (const x of [-6.2, -4.9, 4.9, 6.2]) { cyl(0.18, 2.4, mat('bark', 0x9a744e), x, FLOOR + 1.2, BACK - 0.1); tor(0.2, 0.05, iron, x, FLOOR + 1.9, BACK - 0.1).rotation.x = Math.PI / 2; }
  for (const x of [-5.55, 5.55]) { const r = box(1.4, 0.07, 0.07, mat(null, 0xb58a54), x, FLOOR + 2.1, BACK - 0.1); r.rotation.z = -0.03; }
  lamp(-5.5, 1.5, BACK); lamp(5.5, 1.5, BACK);
}

/** Aynı rıhtımın fenerli ucu: fener kulesi ve gece-gündüz direkleri. */
function lighthouse(K) {
  const { mat, box, cyl, add, glow } = K;
  quay(K);
  cyl(0.65, 4.6, mat('plaster', 0xf0e6d8, 2, 2), -5.6, FLOOR + 2.3, BACK - 1.2, 20);
  for (const y of [0.1, 1.5]) cyl(0.68, 0.5, mat(null, 0xb0463c), -5.6, y, BACK - 1.2, 20);
  box(0.9, 0.6, 0.9, glow(0xffd28a), -5.6, 2.55, BACK - 1.2); add(new THREE.ConeGeometry(0.8, 0.6, 12), mat(null, 0x7a3a34), -5.6, 3.15, BACK - 1.2);
}

/** Kaptan köşkü: tahta duvar, yuvarlak pencerelerden deniz, dümen. */
function cabin(K) {
  const { mat, box, cyl, tor, wall, floor, lamp, glow } = K, brass = mat('brass', 0xd8a860, 1, 1, { metalness: 0.5, roughness: 0.4 });
  floor(mat('plank', 0x9a744e, 5, 1.2));
  wall(-7, 7, 4.2, mat('plank', 0xa86f48, 6, 3));
  box(14, 0.4, 0.5, mat('plank', 0x6e4430, 6, 0.4), 0, 3.05, BACK + 0.3);
  for (const x of [-5.5, 5.5]) { const d = cyl(0.72, 0.06, glow(0x6fb4c8), x, 1.5, BACK + 0.18, 28); d.rotation.x = Math.PI / 2; box(1.42, 0.05, 0.02, glow(0x2a6f86), x, 1.2, BACK + 0.22); tor(0.75, 0.1, brass, x, 1.5, BACK + 0.22); }
  tor(0.6, 0.07, brass, -5.5, -0.7, BACK + 0.3); for (let i = 0; i < 4; i++) { const s = box(1.6, 0.07, 0.07, brass, -5.5, -0.7, BACK + 0.3); s.rotation.z = (i * Math.PI) / 4; }
  lamp(-2.6, 2.4, BACK + 0.5); lamp(3.4, 2.4, BACK + 0.5);
}

/** Güverte: tahta döşeme, küpeşte, direk ve yelken, ardında deniz. */
function deck(K) {
  const { mat, box, cyl, floor, lamp } = K, wood = mat('plank', 0xb08458, 5, 0.4);
  sea(K, 0x236178); floor(mat('plank', 0xc09468, 6, 1.4));
  box(13.4, 0.16, 0.18, wood, 0, FLOOR + 1.35, BACK - 0.1);
  for (let x = -6.4; x <= 6.5; x += 0.8) cyl(0.06, 1.3, wood, x, FLOOR + 0.68, BACK - 0.1, 8);
  cyl(0.24, 9, mat('bark', 0xa87a52, 1, 4), -5.6, FLOOR + 4.5, BACK - 0.4, 14);
  box(3.2, 2.6, 0.05, mat(null, 0xf0e4c8), -4.0, 2.4, BACK - 0.7); box(3.6, 0.12, 0.12, wood, -4.2, 3.8, BACK - 0.5);
  lamp(5.6, 0.7, BACK);
}

const PLACES = { derz: tramStop, onar: yard, mesale: quay, tek: lighthouse, kanit: cabin, son: deck, kopru: stoneRoom, levha: lane, kiris: gorge, percin: workshop, mandal: crater, boru: cave, termo: forestHouse, kavanoz: stoneRoom, halka: stoneRoom, bidon: stoneRoom, balon: stoneRoom };

/** İşin durduğu yer; açık arazide kurulan işlerde (ray, kablo, köprü, liman) yer yoktur. */
export function createSet(id, tex) {
  const make = PLACES[id];
  if (!make) return null;
  const K = kit(tex); make(K); return K.g;
}
