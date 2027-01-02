// Manzara: arazi, su, uzak sırtlar, mahalleler, ormanlar, kıyı ve gölge. Her yer kendi "place" tanımıyla
// aynı sistemden kurulur (Boğaz oyunda; yüksek dağ vadisi deneme görünümünde). Kod ve görseller bize özgüdür.
import * as THREE from './assets/three/three.module.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';

const U = window.UCUS;
const { sin, cos, abs, min, max, hypot, sqrt, floor, PI, atan2 } = Math;
const cl = (x, a, b) => max(a, min(b, x));
const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const seeded = (seed) => { let a = seed; return () => ((a = (a * 16807) % 2147483647) / 2147483647); };
const hash = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s); };
const vnoise = (x, z) => {
  const i = floor(x), j = floor(z), u = ss(0, 1, x - i), v = ss(0, 1, z - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
const fbm = (x, z) => 0.55 * vnoise(x, z) + 0.3 * vnoise(x * 2.3, z * 2.3) + 0.15 * vnoise(x * 5.1, z * 5.1);
export const SUNDIR = new THREE.Vector3(0.62, 0.42, 0.55).normalize();

// ---------------------------------------------------------------- yerler
export const PLACES = {
  bogaz: {
    centre: U.centre, half: U.half, ground: U.ground, z0: -500, z1: 3600, river: false, snow: 1e9,
    colours: { meadow: '#6f7c3c', dry: '#9c8e54', forest: '#3f5230', earth: '#87704f', rock: '#93897a', sand: '#b3a47d', yard: '#8f8466', snow: '#e8ecf2' },
    walls: [[1.05, 0.97, 0.84], [1.12, 1.08, 1.02], [1.08, 0.86, 0.58], [1.04, 0.8, 0.72], [0.86, 0.92, 0.9]],
    roofs: [[1, 1, 1], [0.86, 0.8, 0.8], [1.05, 0.95, 0.8], [0.74, 0.66, 0.62], [0.9, 0.9, 0.92]],
    towns: [0, 330, 640, 960, 1260, 1500, 1900, 2150, 2480, 2820, 3150], heights: [62, 80, 101, 126, 152], timber: 0.16, flats: 0.08,
    ridges: [[1250, 210], [1800, 245], [2600, 300], [3500, 380]], north: true, mid: 1500,
    woods: (x, z) => fbm(x / 120 + 11, z / 120) - 0.5,
  },
  dag: (() => {
    const centre = (z) => 70 * sin(z / 310) + 30 * sin(z / 120 + 1);
    const half = (z) => 15 + 6 * sin(z / 140) + 4 * sin(z / 47);
    const ground = (x, z) => {
      const off = x - centre(z), d = abs(off) - half(z);
      if (d <= 0) return 0;
      const ridged = 1 - abs(fbm(x / 210 + 3, z / 190) * 2 - 1), dere = sqrt(abs(sin(z / 71 + 1.6 * sin(d / 83 + z / 199) + (off < 0 ? 2 : 0))));
      return 1.5 + 16 * ss(0, 70, d) + 45 * ss(62, 78, d) * max(0, sin(z / 130 + (off < 0 ? 3 : 0)))
        + ss(40, 420, d) * (190 + 360 * ridged * ridged) * (0.7 + 0.3 * dere);
    };
    return {
      centre, half, ground, z0: -400, z1: 2600, river: true, snow: 400,
      colours: { meadow: '#5d7a3a', dry: '#8c8a55', forest: '#2c4430', earth: '#72604a', rock: '#8a8780', sand: '#a7a08c', yard: '#7d765f', snow: '#eef2f8' },
      walls: [[0.95, 0.92, 0.86], [1.05, 1, 0.9], [0.8, 0.74, 0.66]],
      roofs: [[0.42, 0.55, 0.72], [0.5, 0.6, 0.7], [0.72, 0.62, 0.55]],
      towns: [500, 1150, 1700], heights: [6, 13, 21], timber: 0.4, flats: 0,
      ridges: [[900, 520], [1400, 700], [2200, 860], [3300, 1000]], north: false, mid: 1100,
      woods: (x, z) => fbm(x / 140, z / 140 + 5) - 0.38,
    };
  })(),
};

// ---------------------------------------------------------------- ev atlası
/** Atlasın koyu camlarının yerinde, pencerelerin yalnız bir bölümü için sıcak ışık. */
function litTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1254; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 1254, 1254);
  const q = [[[70, 268, 465], [90, 370], 100, 135], [[712, 910, 1108], [85, 368], 64, 158], [[712, 915, 1118], [735, 1003], 70, 92]];
  let n = 0;
  for (const [xs, ys, w, h] of q) for (const px of xs) for (const py of ys) {
    n++; if (hash(n, 7) > 0.36) continue;
    x.fillStyle = hash(n, 3) > 0.5 ? '#ffc56a' : '#ffdf9e'; x.fillRect(px + 8, py + 8, w - 16, h - 16);
    x.fillStyle = '#000'; x.fillRect(px + w / 2 - 4, py, 8, h); x.fillRect(px, py + h / 2 - 4, w, 8);
  }
  const s = document.createElement('canvas'); s.width = s.height = 512; s.getContext('2d').drawImage(c, 0, 0, 512, 512);
  const t = new THREE.CanvasTexture(s); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- evler
// Atlas: sol üst sıva, sağ üst ahşap, sol alt kiremit, sağ alt taş. Her duvar dörtlüsü 3 sütun × 2 sıra pencere.
const FACADE = { plaster: [0, 0.5], timber: [0.5, 0.5], stone: [0.5, 0] };
const FLOOR = 3.3;
function makeBuilder() {
  const pos = [], uv = [], col = [], nor = [];
  const M = new THREE.Matrix4(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (p, t, c) => {
    const w = p.map((q) => v.set(q[0], q[1], q[2]).applyMatrix4(M).clone());
    n.copy(a.subVectors(w[1], w[0]).cross(b.subVectors(w[2], w[0]))).normalize();
    for (let i = 0; i < 3; i++) { pos.push(w[i].x, w[i].y, w[i].z); uv.push(t[i][0], t[i][1]); col.push(c[0], c[1], c[2]); nor.push(n.x, n.y, n.z); }
  };
  /** p0 sol alt, p1 sağ alt, p2 sağ üst, p3 sol üst; r = [u0, v0, u1, v1]. */
  const quad = (p0, p1, p2, p3, r, c) => {
    tri([p0, p1, p2], [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]]], c);
    tri([p0, p2, p3], [[r[0], r[1]], [r[2], r[3]], [r[0], r[3]]], c);
  };
  return {
    quad, tri, M,
    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeBoundingSphere(); return g;
    },
    get count() { return pos.length / 9; },
  };
}
const PLAIN = { plaster: [0.012, 0.735, 0.03, 0.75], timber: [0.51, 0.735, 0.53, 0.75], stone: [0.505, 0.21, 0.53, 0.23] };
const DARK = [0.42, 0.36, 0.33];

/** Gövde: kat kat pencereli dört duvar (x genişlik, z derinlik, y0 taban). */
function walls(B, cx, cz, w, d, y0, floors, kind, tint, off = 0) {
  const [qu, qv] = FACADE[kind], x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const faces = [[[x0, z1], [x1, z1], w], [[x1, z1], [x1, z0], d], [[x1, z0], [x0, z0], w], [[x0, z0], [x0, z1], d]];
  // Atlasın her karesi iki katlıdır: iki kat tek dörtlüyle kaplanır (az üçgen, aynı görünüş).
  for (let f = 0; f < floors; f += 2) {
    const n = min(2, floors - f), y = y0 + f * FLOOR, row = n === 2 ? 0 : off % 2;
    faces.forEach(([p, q, len], i) => {
      const cols = cl(Math.round(len / 3.6), 1, 3), first = (i + off + f) % (4 - cols);
      const u0 = qu + (first / 3) * 0.5 + 0.001, u1 = qu + ((first + cols) / 3) * 0.5 - 0.001, v0 = qv + row * 0.25 + 0.002, v1 = qv + (row + n) * 0.25 - 0.002;
      const c = i === 2 || i === 3 ? tint.map((t) => t * 0.93) : tint;
      B.quad([p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + n * FLOOR, q[1]], [p[0], y + n * FLOOR, p[1]], [u0, v0, u1, v1], c);
    });
  }
}
const roofUV = (len, run) => [0.004, 0.004, 0.004 + min(0.49, len / 30), 0.004 + min(0.49, run / 15)];

/** Beşik (hip=0) ya da kırma çatı; saçaklı, mahyalı. Sırt x yönünde. */
function roof(B, cx, cz, w, d, y, rise, tint, { hip = 0, eave = 0.8, wall, wallKind = 'plaster', detail = true } = {}) {
  const x0 = cx - w / 2 - eave, x1 = cx + w / 2 + eave, z0 = cz - d / 2 - eave, z1 = cz + d / 2 + eave;
  const ex = min(hip, (x1 - x0) / 2 - 0.4), rx0 = x0 + ex, rx1 = x1 - ex, ye = y - 0.25, yr = y + rise, run = hypot(d / 2 + eave, rise);
  const uvr = roofUV(x1 - x0, run);
  B.quad([x0, ye, z1], [x1, ye, z1], [rx1, yr, cz], [rx0, yr, cz], uvr, tint);
  B.quad([x1, ye, z0], [x0, ye, z0], [rx0, yr, cz], [rx1, yr, cz], uvr, tint.map((t) => t * 0.88));
  if (hip) {
    for (const [xe, xr, za, zb, k] of [[x1, rx1, z1, z0, 0.94], [x0, rx0, z0, z1, 0.84]]) {
      B.tri([[xe, ye, za], [xe, ye, zb], [xr, yr, cz]], [[uvr[0], uvr[1]], [uvr[2], uvr[1]], [(uvr[0] + uvr[2]) / 2, uvr[3]]], tint.map((t) => t * k));
    }
  } else if (wall) {
    const p = PLAIN[wallKind], gx = w / 2;
    B.tri([[cx + gx, y, cz + d / 2], [cx + gx, y, cz - d / 2], [cx + gx, yr - 0.2, cz]], [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]]], wall);
    B.tri([[cx - gx, y, cz - d / 2], [cx - gx, y, cz + d / 2], [cx - gx, yr - 0.2, cz]], [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]]], wall);
  }
  if (!detail) return;
  const dk = tint.map((t) => t * 0.42), pl = PLAIN.plaster, h = 0.32;
  // saçak alnı ve mahya
  B.quad([x0, ye - h, z1], [x1, ye - h, z1], [x1, ye, z1], [x0, ye, z1], pl, DARK);
  B.quad([x1, ye - h, z0], [x0, ye - h, z0], [x0, ye, z0], [x1, ye, z0], pl, DARK);
  if (hip) {
    B.quad([x1, ye - h, z1], [x1, ye - h, z0], [x1, ye, z0], [x1, ye, z1], pl, DARK);
    B.quad([x0, ye - h, z0], [x0, ye - h, z1], [x0, ye, z1], [x0, ye, z0], pl, DARK);
  }
  B.quad([rx0, yr + 0.12, cz + 0.35], [rx1, yr + 0.12, cz + 0.35], [rx1, yr + 0.12, cz - 0.35], [rx0, yr + 0.12, cz - 0.35], [0.01, 0.01, 0.06, 0.03], dk);
}
function box(B, cx, cz, w, d, y0, y1, c, uvr = PLAIN.plaster, lid = true) {
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  B.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], uvr, c); B.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], uvr, c);
  B.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], uvr, c); B.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], uvr, c);
  if (lid) B.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], uvr, c);
}

/** Altı biçim. Ön yüz +z. detail=false uzak kopyadır (duvar + çatı). */
export const FORMS = {
  besik(B, h, o) { const w = 9, d = 7.5; walls(B, 0, 0, w, d, 0, 2, h.kind, h.wall, h.off); roof(B, 0, 0, w, d, 2 * FLOOR, 3, h.roof, { wall: h.wall, wallKind: h.kind, ...o }); if (o.detail) box(B, 2.4, -1.4, 0.9, 0.9, 7.2, 10, [0.8, 0.6, 0.5], PLAIN.stone); },
  kirma(B, h, o) {
    const w = 10, d = 9; walls(B, 0, 0, w, d, 0, 2, h.kind, h.wall, h.off); roof(B, 0, 0, w, d, 2 * FLOOR, 2.8, h.roof, { hip: 4, ...o });
    if (o.detail) { box(B, 0, d / 2 + 0.6, 5, 1.2, FLOOR - 0.15, FLOOR + 0.15, [0.8, 0.76, 0.7]); box(B, 0, d / 2 + 1.15, 5, 0.12, FLOOR + 0.15, FLOOR + 1.1, DARK); box(B, -2.6, 1.5, 0.9, 0.9, 7, 9.6, [0.85, 0.65, 0.55], PLAIN.stone); }
  },
  elli(B, h, o) {
    walls(B, -1.5, 0, 10, 6.5, 0, 2, h.kind, h.wall, h.off); walls(B, 2, 4.6, 5, 4, 0, 1, h.kind, h.wall, h.off + 1);
    roof(B, -1.5, 0, 10, 6.5, 2 * FLOOR, 2.7, h.roof, { wall: h.wall, wallKind: h.kind, ...o });
    roof(B, 2, 4.3, 5, 4.4, FLOOR, 1.7, h.roof, { hip: 2, eave: 0.6, ...o });
  },
  yali(B, h, o) {
    const w = 12, d = 8; walls(B, 0, 0, w, d, 0, 2, 'timber', h.wall, h.off);
    walls(B, 0, d / 2 + 0.7, 6, 1.4, FLOOR, 1, 'timber', h.wall, h.off + 1); // cumba
    roof(B, 0, 0.3, w, d + 0.6, 2 * FLOOR, 2.6, h.roof, { hip: 4.5, eave: 1.5, ...o });
    if (o.detail) { roof(B, 0, d / 2 + 0.7, 6, 1.6, 2 * FLOOR + 0.1, 1, h.roof, { hip: 1.4, eave: 0.6, detail: false }); box(B, 0, d / 2 + 0.7, 6.2, 1.5, FLOOR - 0.3, FLOOR, DARK); box(B, 3.5, -2, 0.9, 0.9, 7, 9.8, [0.85, 0.65, 0.55], PLAIN.stone); }
  },
  apartman(B, h, o) {
    const w = 10.5, d = 9; walls(B, 0, 0, w, d, 0, 3, h.kind, h.wall, h.off); roof(B, 0, 0, w, d, 3 * FLOOR, 2.2, h.roof, { hip: 3.6, eave: 0.6, ...o });
    if (o.detail) for (const f of [1, 2]) { box(B, 0, d / 2 + 0.5, w * 0.8, 1, f * FLOOR - 0.12, f * FLOOR + 0.1, [0.85, 0.8, 0.74]); box(B, 0, d / 2 + 0.95, w * 0.8, 0.1, f * FLOOR + 0.1, f * FLOOR + 1, DARK); }
  },
  kulube(B, h, o) { const w = 7, d = 6; walls(B, 0, 0, w, d, 0, 1, h.kind, h.wall, h.off); roof(B, 0, 0, w, d, FLOOR, 2.6, h.roof, { wall: h.wall, wallKind: h.kind, ...o }); if (o.detail) box(B, 1.8, -0.8, 0.8, 0.8, 4, 6.4, [0.8, 0.6, 0.5], PLAIN.stone); },
};
const SIZE = { besik: 6, kirma: 7, elli: 8, yali: 8, apartman: 7, kulube: 5 };

// ---------------------------------------------------------------- yerleşim
function occupancy() {
  const cells = new Map(), key = (x, z) => `${floor(x / 16)},${floor(z / 16)}`;
  return {
    free(x, z, r) {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of cells.get(key(x + i * 16, z + j * 16)) || []) if (hypot(o[0] - x, o[1] - z) < o[2] + r) return false;
      return true;
    },
    add(x, z, r) { const k = key(x, z); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([x, z, r]); },
    near(x, z, pad) {
      let best = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of cells.get(key(x + i * 16, z + j * 16)) || []) best = max(best, 1 - ss(o[2], o[2] + pad, hypot(o[0] - x, o[1] - z)));
      return best;
    },
  };
}

/** Sokaklar eş yükseltiyi ve kıyıyı izler; evler iki yanlarında, suya yakın sık, yamaçta seyrek. */
function planTown(place, free, rnd) {
  const { centre, half, ground } = place, houses = [], lanes = [], trees = [], walls3 = [], occ = occupancy();
  const put = (form, x, z, ry, detail, s = 1) => {
    const r = SIZE[form] * s * 0.86;
    if (!free(x, z, r) || !occ.free(x, z, r)) return false;
    occ.add(x, z, r);
    const fx = cos(ry) * r * 0.6, fz = sin(ry) * r * 0.6;
    const hs = [ground(x, z), ground(x + fx, z + fz), ground(x - fx, z - fz), ground(x + fz, z - fx), ground(x - fz, z + fx)];
    if (max(...hs) - min(...hs) > 6.5) return false;
    const y = max(0.9, (hs[0] * 2 + hs[1] + hs[2] + hs[3] + hs[4]) / 6);
    const timber = form === 'yali', kind = timber ? 'timber' : rnd() < (place.timber > 0.3 ? 0.65 : 0.18) ? 'stone' : 'plaster';
    const wall = timber ? [[1.1, 1.05, 1], [0.82, 0.66, 0.54], [1.18, 1.16, 1.12], [0.9, 0.72, 0.56]][floor(rnd() * 4)] : kind === 'stone' ? [1, 0.97, 0.92] : place.walls[floor(rnd() * place.walls.length)];
    houses.push({ form, x, y, z, ry, s, kind, wall, roof: place.roofs[floor(rnd() * place.roofs.length)], off: floor(rnd() * 3), detail, low: min(...hs) });
    return true;
  };
  const pick = (d) => { const r = rnd(); return r < place.flats && d < 120 ? 'apartman' : r < 0.3 ? 'besik' : r < 0.56 ? 'kirma' : r < 0.72 ? 'elli' : r < 0.86 ? 'kulube' : 'besik'; };
  const xAt = (side, z, d) => centre(z) + side * (half(z) + d);
  /** Kıyıdan uzaklık: verilen yükseltiyi veren ilk d. */
  const contour = (side, z, h) => {
    let lo = 14, hi = 460;
    if (ground(xAt(side, z, lo), z) > h || ground(xAt(side, z, hi), z) < h) return null;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (ground(xAt(side, z, m), z) < h) lo = m; else hi = m; }
    return lo;
  };
  /** Sokak çizgisi boyunca evler: at(z) -> d. */
  const street = (side, z0, z1, at, p, gap, both) => {
    const line = [];
    for (let z = z0; z <= z1; z += 9) { const d = at(z); if (d === null || (line.length && abs(d - line[line.length - 1][2]) > 26)) { if (line.length > 2 && both.length > 1) lanes.push([...line]); line.length = 0; if (d === null) continue; } line.push([xAt(side, z, d), z, d]); }
    if (line.length > 2 && both.length > 1) lanes.push([...line]);
    let along = rnd() * gap;
    for (let z = z0; z <= z1; z += 3) {
      const d = at(z); if (d === null) continue;
      along += 3 * hypot(1, (xAt(side, z + 3, at(z + 3) ?? d) - xAt(side, z, d)) / 3);
      if (along < gap) continue;
      along = rnd() * 3;
      const tx = xAt(side, z + 5, at(z + 5) ?? d) - xAt(side, z - 5, at(z - 5) ?? d), tl = hypot(tx, 10), nx = (10 / tl) * side, nz = (-tx / tl) * side; // yamaç yukarı
      for (const up of both) {
        if (rnd() > p) { if (rnd() < 0.5) trees.push([xAt(side, z, d) + nx * up * 9, z + nz * up * 9, 0.5 + rnd() * 0.5]); continue; }
        const off = up * (up < 0 ? 8.5 : 9) + (rnd() - 0.5) * 2.5, x = xAt(side, z, d) + nx * off, zz = z + nz * off;
        const dd = abs(x - centre(zz)) - half(zz);
        if (dd < 7) continue;
        // ön yüz suya (yamaç aşağı) bakar
        const ry = atan2(-nx, -nz) + (rnd() - 0.5) * 0.18, form = dd < 34 && rnd() < place.timber ? 'yali' : pick(dd);
        if (put(form, x, zz, ry, dd < 30, 0.86 + rnd() * 0.24) && rnd() < 0.5) {
          trees.push([x - nz * 8, zz + nx * 8, 0.45 + rnd() * 0.5]);
          if (rnd() < 0.45) walls3.push([x - nx * 6.2, zz - nz * 6.2, ry, 8 + rnd() * 4]);
        }
      }
    }
  };
  for (const side of [1, -1]) {
    if (!place.river) street(side, place.z0 + 250, place.z1 - 250, (z) => 24 + 2 * sin(z / 83), 0.9, 13.5, [-1, 1]);
    for (const z0 of place.towns) {
      const len = 95 + rnd() * 80, mid = z0 + (rnd() - 0.5) * 90 + (side > 0 ? 0 : 130);
      place.heights.forEach((h, k) => street(side, mid - len * (1 - k * 0.1), mid + len * (1 - k * 0.1), (z) => contour(side, z, h + 5 * sin(z / 53 + k)), [0.9, 0.76, 0.56, 0.38, 0.2][k], 13.5 + k * 2.5, k < 2 ? [-1, 1] : [rnd() < 0.5 ? -1 : 1]));
    }
    for (let i = 0; i < 40; i++) { // yamaçta tek tük evler
      const z = place.z0 + 300 + rnd() * (place.z1 - place.z0 - 700), d = 40 + rnd() * (place.river ? 40 : 300), x = xAt(side, z, d);
      put(pick(d), x, z, side > 0 ? -PI / 2 + (rnd() - 0.5) : PI / 2 + (rnd() - 0.5), false, 0.85 + rnd() * 0.2);
    }
  }
  return { houses, lanes, trees, walls: walls3, occ };
}

function townMeshes(place, plan, tex) {
  const mat = new THREE.MeshLambertMaterial({ map: tex.evler, vertexColors: true, emissive: '#ffffff', emissiveMap: litTexture(), emissiveIntensity: 0.9, side: THREE.DoubleSide });
  const chunks = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (const h of plan.houses) {
    const key = `${h.x > place.centre(h.z) ? 1 : 0}:${floor(h.z / 900)}`;
    if (!chunks.has(key)) chunks.set(key, makeBuilder());
    const B = chunks.get(key);
    B.M.compose(new THREE.Vector3(h.x, h.y, h.z), q.setFromAxisAngle(Y, h.ry), new THREE.Vector3(h.s, h.s, h.s));
    FORMS[h.form](B, h, { detail: h.detail });
    // Yamaçta ev boşta durmaz: taş temel toprağa iner.
    const w = SIZE[h.form] * 1.35, depth = (h.y - h.low) / h.s + 1.2;
    box(B, 0, 0, w, w * 0.8, -depth, 0.15, [0.74, 0.7, 0.64], PLAIN.stone, false);
  }
  // bahçe duvarları
  for (const [x, z, ry, len] of plan.walls) {
    const key = `${x > place.centre(z) ? 1 : 0}:${floor(z / 900)}`, B = chunks.get(key); if (!B) continue;
    const y = place.ground(x, z);
    B.M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(Y, ry), new THREE.Vector3(1, 1, 1));
    box(B, 0, 0, len, 0.5, -1.5, 1.2, [0.86, 0.82, 0.72], PLAIN.stone);
  }
  void M;
  return [...chunks.values()].map((B) => new THREE.Mesh(B.geometry(), mat));
}

// ---------------------------------------------------------------- zemin lekeleri: temas karaltısı ve uzun gölge
function softTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 8, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
function contactPatches(place, plan) {
  const pos = [], uv = [], idx = [];
  const len = hypot(SUNDIR.x, SUNDIR.z), sx = -SUNDIR.x / len, sz = -SUNDIR.z / len;
  plan.houses.forEach((h, i) => {
    const r = SIZE[h.form] * h.s, cx = h.x + sx * r * 0.45, cz = h.z + sz * r * 0.45, L = r * 1.3, W = r * 0.95;
    const pts = [[-L, -W], [L, -W], [L, W], [-L, W]].map(([a, b]) => [cx + sx * a - sz * b, cz + sz * a + sx * b]);
    for (const [x, z] of pts) pos.push(x, max(place.ground(x, z), h.low) + 0.45, z);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    const k = i * 4; idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#141c3a', alphaMap: softTexture(), transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
}

// ---------------------------------------------------------------- yollar ve arabalar
function laneMesh(place, plan) {
  const pos = [], col = [], idx = [];
  const add = (line, width, c, lift) => {
    const base = pos.length / 3;
    line.forEach(([x, z], i) => {
      const a = line[max(0, i - 1)], b = line[min(line.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], tl = hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
      for (const s of [-1, 1]) { const px = x + nx * s * width / 2, pz = z + nz * s * width / 2; pos.push(px, place.ground(px, pz) + lift, pz); col.push(...c); }
      if (i) { const p = base + (i - 1) * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
    });
  };
  const lin = (h) => new THREE.Color(h).toArray();
  for (const l of plan.lanes) add(l.map(([x, z]) => [x, z]), 3.4, lin('#837663'), 0.6);
  for (const side of [1, -1]) { // kıyı yolu: açık banket, koyu asfalt
    const road = [];
    for (let z = place.z0 + 100; z <= place.z1 - 100; z += 14) road.push([place.centre(z) + side * (place.half(z) + (place.river ? 9 : 10)), z]);
    add(road, place.river ? 5.5 : 7, lin('#b3a58a'), 0.75); add(road, place.river ? 4 : 5, lin('#626268'), 0.95);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
}
function cars(place) {
  const paint = (g, c) => { const n = g.attributes.position.count, a = []; const k = new THREE.Color(c); for (let i = 0; i < n; i++) a.push(k.r, k.g, k.b); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return g; };
  const body = paint(new THREE.BoxGeometry(2.2, 1, 4.6), '#ffffff'); body.translate(0, 0.9, 0);
  const cabin = paint(new THREE.BoxGeometry(2, 0.8, 2.3), '#46525e'); cabin.translate(0, 1.8, -0.2);
  const n = place.river ? 8 : 46, im = new THREE.InstancedMesh(mergeGeometries([body, cabin]), new THREE.MeshLambertMaterial({ vertexColors: true }), n);
  for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(['#e9e4d6', '#3a6f9e', '#d79a2c', '#6a7078', '#86a36a'][i % 5]));
  im.frustumCulled = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0), span = place.z1 - place.z0 - 240;
  return {
    mesh: im,
    drive(time) {
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1, dir = i % 4 < 2 ? 1 : -1, z = place.z0 + 120 + (((i * 331 + dir * time * (9 + (i % 5))) % span) + span) % span;
        const at = (zz) => place.centre(zz) + side * (place.half(zz) + (place.river ? 9 : 10) + dir * side * 1.5);
        p.set(at(z), place.ground(at(z), z) + 0.9, z); q.setFromAxisAngle(Y, atan2((at(z + 6) - at(z - 6)) * dir, 12 * dir)); im.setMatrixAt(i, m.compose(p, q, one));
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- iskeleler, rıhtım ve bağlı tekneler
function shore(place, rnd) {
  const pos = [], col = [], idx = [];
  const lin = (h) => new THREE.Color(h).toArray();
  const solid = (pts, faces, c) => { const b = pos.length / 3; for (const p of pts) { pos.push(...p); col.push(...c); } for (const f of faces) idx.push(b + f[0], b + f[1], b + f[2], b + f[0], b + f[2], b + f[3]); };
  const block = (x, z, ry, w, l, y0, y1, c) => {
    const ca = cos(ry), sa = sin(ry), at = (a, b, y) => [x + a * ca + b * sa, y, z - a * sa + b * ca];
    solid([at(-w / 2, -l / 2, y0), at(w / 2, -l / 2, y0), at(w / 2, l / 2, y0), at(-w / 2, l / 2, y0), at(-w / 2, -l / 2, y1), at(w / 2, -l / 2, y1), at(w / 2, l / 2, y1), at(-w / 2, l / 2, y1)], [[4, 7, 6, 5], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], c);
  };
  const hull = (x, z, ry, len, c) => {
    const ca = cos(ry), sa = sin(ry), at = (a, b, y) => [x + a * ca + b * sa, y, z - a * sa + b * ca], w = len * 0.18;
    solid([at(-w, -len / 2, 1), at(w, -len / 2, 1), at(w, len * 0.2, 1), at(0, len / 2, 1.25), at(-w, len * 0.2, 1), at(-w * 0.6, -len / 2, -0.4), at(w * 0.6, -len / 2, -0.4), at(w * 0.6, len * 0.2, -0.4), at(0, len * 0.42, -0.4), at(-w * 0.6, len * 0.2, -0.4)], [[0, 4, 2, 1], [4, 3, 2, 4], [0, 1, 6, 5], [1, 2, 7, 6], [2, 3, 8, 7], [3, 4, 9, 8], [4, 0, 5, 9]], c);
    block(x - sa * len * 0.08, z - ca * len * 0.08, ry, w * 1.1, len * 0.28, 1, 2.3, lin('#e8e2d2'));
  };
  if (!place.river) for (const side of [1, -1]) {
    for (let z = place.z0 + 200; z < place.z1 - 200; z += 12) { // yer yer taş rıhtım
      if (fbm(z / 140, side * 7) < 0.45) continue;
      const x = place.centre(z) + side * (place.half(z) + 0.6), dx = place.centre(z + 12) + side * place.half(z + 12) - place.centre(z) - side * place.half(z), ry = atan2(dx, 12);
      block(x + dx / 2, z + 6, ry, 3.2, hypot(dx, 12) + 0.6, -2, 2.2, lin('#b8b0a0'));
    }
    for (let z = place.z0 + 230; z < place.z1 - 260; z += 95 + rnd() * 80) {
      const x = place.centre(z) + side * (place.half(z) - 9);
      block(x, z, 0, 22, 4, 0.5, 1.3, lin('#8a6a48'));
      for (let i = -2; i <= 2; i++) block(x + i * 4.6, z, 0, 0.7, 4.6, -2, 0.6, lin('#5d4631'));
      for (let i = 0; i < 3; i++) if (rnd() < 0.7) hull(x - side * (i * 7 - 6), z + (rnd() < 0.5 ? 6 : -6), PI / 2 + (rnd() - 0.5) * 0.3, 7 + rnd() * 5, lin(['#3a6a8a', '#d8d2c0', '#2f5e55', '#a8743c'][floor(rnd() * 4)]));
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }));
}

// ---------------------------------------------------------------- arazi
const meanLum = (tex) => {
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(tex.image, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data; let s = 0;
  for (let i = 0; i < d.length; i += 4) s += 0.2126 * (d[i] / 255) ** 2.2 + 0.7152 * (d[i + 1] / 255) ** 2.2 + 0.0722 * (d[i + 2] / 255) ** 2.2;
  return max(0.02, s / 256);
};

/** Güneşi tepeler kesiyorsa 0'a yaklaşır (yükleme sırasında bir kez pişirilir). */
function sunlight(place, x, z, h) {
  const len = hypot(SUNDIR.x, SUNDIR.z), dx = SUNDIR.x / len, dz = SUNDIR.z / len;
  let block = 0;
  for (const s of [14, 28, 48, 75, 115, 170, 250, 360]) block = max(block, place.ground(x + dx * s, z + dz * s) - h - s * 0.36);
  return 1 - ss(0, 14, block);
}

function terrain(place, tex, plan) {
  const C = Object.fromEntries(Object.entries(place.colours).map(([k, v]) => [k, new THREE.Color(v)]));
  const zs = []; for (let z = place.z0; z <= place.z1; z += 18) zs.push(z);
  const off = [-5, -0.5, 2.5, 5, 8];
  for (let d = 13; d < 74; d += 5) off.push(d);
  for (let d = 76; d < 200; d += 13) off.push(d);
  for (let d = 204; d < 520; d += 28) off.push(d);
  for (let d = 540; d <= 900; d += 90) off.push(d);
  off.push(1200);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.meadow });
  const lm = meanLum(tex.meadow), lr = meanLum(tex.rock);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRock = { value: tex.rock };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRock; varying float vRock; varying vec3 vWp; varying vec3 vWn;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvRock = aRock; vWp = (modelMatrix*vec4(transformed,1.)).xyz; vWn = normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uRock; varying float vRock; varying vec3 vWp; varying vec3 vWn;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `
        // Dokudan yalnız ayrıntı alınır; renk köşelerden gelir. İki ölçek ve döndürme tekrarı kırar.
        float ince = dot(texture2D(map, vWp.xz/11.0).rgb, vec3(0.2126,0.7152,0.0722)) / ${lm.toFixed(4)};
        float iri = dot(texture2D(map, mat2(0.8,-0.6,0.6,0.8)*vWp.xz/73.0).rgb, vec3(0.2126,0.7152,0.0722)) / ${lm.toFixed(4)};
        float leke = vn(vWp.xz/9.0)*0.5 + vn(vWp.xz/41.0)*0.5;
        float ot = mix(1.0, ince, 0.4) * mix(1.0, iri, 0.35) * (0.76 + 0.48*leke);
        vec3 nw = abs(normalize(vWn)); nw /= (nw.x+nw.y+nw.z);
        vec3 kx = texture2D(uRock, vWp.zy/vec2(46.0,34.0)).rgb, ky = texture2D(uRock, vWp.xz/57.0).rgb, kz = texture2D(uRock, vWp.xy/vec2(46.0,34.0)).rgb;
        vec3 kaya = (kx*nw.x + ky*nw.y + kz*nw.z) / ${lr.toFixed(4)};
        float katman = 0.86 + 0.28*vn(vec2(vWp.y/4.5, (vWp.x+vWp.z)/60.0));
        float cizik = vn(vec2((vWp.x+vWp.z)/3.5, vWp.y/23.0));
        katman *= 0.88 + 0.24*cizik;
        float r = smoothstep(0.25, 0.75, vRock + (leke-0.5)*1.1 + (cizik-0.5)*0.4);
        diffuseColor.rgb *= mix(vec3(ot), mix(vec3(1.0), kaya, 0.75)*katman, r);`);
  };
  const meshes = [], c = new THREE.Color();
  for (const side of [1, -1]) {
    for (let a = 0; a < zs.length - 1; a += 40) {
      const rows = zs.slice(a, a + 41), n = off.length, pos = [], uv = [], rock = [], idx = [];
      for (const z of rows) for (const d of off) {
        const x = place.centre(z) + side * (place.half(z) + d), h = d >= 1200 ? -9 : d < -1 ? -5 : d < 0 ? -0.6 : place.ground(x, z) + (d < 3 ? 0.5 : 0);
        pos.push(x, h, z); uv.push(x / 14, z / 14);
      }
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
        const p = i * n + j, q = p + n;
        if (side > 0) idx.push(p, q, p + 1, p + 1, q, q + 1); else idx.push(p, p + 1, q, p + 1, q + 1, q);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const nor = g.attributes.normal, col = [];
      rows.forEach((z, i) => off.forEach((d, j) => {
        const k = i * n + j, x = pos[k * 3], h = pos[k * 3 + 1], ny = abs(nor.getY(k));
        const n1 = fbm(x / 90, z / 90), n2 = fbm(x / 37 + 9, z / 37), w = place.woods(x, z);
        c.copy(C.meadow).lerp(C.dry, ss(0.46, 0.68, n1) + 0.35 * ss(150, 280, h)).lerp(C.earth, ss(0.62, 0.78, n2) * 0.8);
        if (d > 20) c.lerp(C.forest, ss(-0.02, 0.08, w));
        // Düzlüklerde şerit şerit ekili tarlalar.
        if (ny > 0.9 && d > 150 && d < 500 && fbm(x / 260, z / 260 + 3) > 0.6) { const band = abs(floor((x * 0.8 + z * 0.35) / 55)) % 3; c.copy(band === 0 ? C.dry : C.meadow).lerp(C.earth, band === 2 ? 0.45 : 0); }
        c.lerp(C.yard, plan.occ.near(x, z, 13) * 0.8);
        if (d < 3) c.copy(C.sand).multiplyScalar(d < 1 ? 0.5 : 0.8);
        else if (d < 7) c.lerp(C.sand, 0.45);
        let r = d < -1 ? 0 : cl(((place.river ? 0.66 : 0.76) - ny - (n2 - 0.5) * 0.5) * 4, 0, 1) + (place.river && h > 90 ? ss(0.5, 0.75, n2) * 0.6 : 0);
        if (r > 0.3) c.lerp(C.rock, min(1, r * 1.2));
        if (r > 0.3 && n1 * n2 > 0.27) { c.lerp(C.forest, 0.75); r *= 0.25; } // kaya basamaklarında ot öbekleri
        if (h > place.snow - 60) { const s = ss(place.snow - 40, place.snow + 50, h + (n2 - 0.5) * 130) * ss(0.35, 0.7, ny); c.lerp(C.snow, s); r *= 1 - s; }
        // Vadi tabanları ve dereler kendi gölgesinde kalır.
        const round = (place.ground(x + 30, z) + place.ground(x - 30, z) + place.ground(x, z + 30) + place.ground(x, z - 30)) / 4;
        c.multiplyScalar(1 - cl((round - h) / 38, 0, 0.34) + cl((h - round) / 70, 0, 0.12));
        const sun = d < 3 ? 1 : sunlight(place, x, z, h + 1);
        col.push(c.r * (0.7 + 0.44 * sun), c.g * (0.74 + 0.36 * sun), c.b * (0.9 + 0.14 * sun));
        rock.push(r);
      }));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aRock', new THREE.Float32BufferAttribute(rock, 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; meshes.push(m);
    }
  }
  return meshes;
}

// ---------------------------------------------------------------- kayalar (uçuş hattına yakın çıkıntılar, dere taşları)
function rocks(place, tex, rnd, free) {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.7 + 0.6 * hash(Math.round(x * 9) + Math.round(z * 31), Math.round(y * 17)); p.setXYZ(i, x * k, y * k * 0.8, z * k); }
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: tex.rock, color: place.river ? '#b4b2ad' : '#8d8371', flatShading: true });
  const spots = [], { centre, half, ground } = place;
  for (let i = 0; i < 1600 && spots.length < 190; i++) {
    const side = rnd() < 0.5 ? 1 : -1, z = place.z0 + 200 + rnd() * (place.z1 - place.z0 - 500), d = 3 + rnd() * (place.river ? 230 : 80), x = centre(z) + side * (half(z) + d);
    const slope = abs(ground(x + side * 5, z) - ground(x - side * 5, z)) / 10;
    if (slope < 0.8 || !free(x, z, 10)) continue;
    const k = 3 + rnd() * rnd() * 11;
    spots.push([x, ground(x, z) - k * 0.5, z, rnd() * 7, k, k * (0.6 + rnd() * 0.9)]);
  }
  for (let i = 0; i < (place.river ? 130 : 60); i++) { // kıyı taşları ve dere yatağı
    const side = rnd() < 0.5 ? 1 : -1, z = place.z0 + 200 + rnd() * (place.z1 - place.z0 - 500), k = 0.8 + rnd() * (place.river ? 2.4 : 2);
    const d = place.river ? -rnd() * half(z) * 0.9 : -rnd() * 2;
    spots.push([centre(z) + side * (half(z) + d), -0.3, z, rnd() * 7, k, k * 0.7]);
  }
  const im = new THREE.InstancedMesh(geo, mat, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  spots.forEach(([x, y, z, r, w, h], i) => im.setMatrixAt(i, m.compose(v.set(x, y, z), q.setFromAxisAngle(Y, r), s.set(w, h, w))));
  im.computeBoundingSphere(); return im;
}

// ---------------------------------------------------------------- ormanlar: ProcThreeTree uzak kartları (selvi/çam ve geniş yapraklı)
function forests(place, cards, plan, rnd, free) {
  const { centre, half, ground } = place, out = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const lists = [new Map(), new Map()];
  const add = (kind, x, z, k, shade) => { const key = floor(z / 1000); if (!lists[kind].has(key)) lists[kind].set(key, []); lists[kind].get(key).push([x, ground(x, z) - 1, z, k, shade]); };
  let n = 0;
  for (let i = 0; i < 90000 && n < 4200; i++) {
    const side = rnd() < 0.5 ? 1 : -1, z = place.z0 + rnd() * (place.z1 - place.z0), d = 14 + rnd() ** 1.6 * 520, x = centre(z) + side * (half(z) + d);
    const w = place.woods(x, z);
    if (w < 0.02 && rnd() > 0.025) continue;
    if (!free(x, z, 4) || !plan.occ.free(x, z, 3) || ground(x, z) > place.snow - 70) continue;
    const conifer = fbm(x / 170 + 21, z / 170) > (place.river ? 0.36 : 0.56);
    add(conifer ? 0 : 1, x, z, (conifer ? 1.2 : 1) * (2 + rnd() * 1.7), sunlight(place, x, z, ground(x, z) + 6)); n++;
  }
  for (const [x, z, k] of plan.trees) if (free(x, z, 2) && plan.occ.free(x, z, 1)) add(rnd() < 0.35 ? 0 : 1, x, z, k * 1.9, 1);
  const tints = [['#ffffff', '#cfe0bd', '#b7c9a8'], ['#ffffff', '#e6dca2', '#b9d09a']];
  lists.forEach((m, kind) => {
    for (const list of m.values()) {
      const im = new THREE.InstancedMesh(cards[kind].geo, cards[kind].mat, list.length);
      list.forEach(([x, y, z, k, sun], i) => {
        im.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromAxisAngle(Y, rnd() * 7), s.set(k, k, k)));
        c.set(tints[kind][i % 3]); c.r *= 0.72 + 0.28 * sun; c.g *= 0.76 + 0.24 * sun; c.b *= 0.9 + 0.1 * sun; im.setColorAt(i, c);
      });
      im.computeBoundingSphere(); out.push(im);
    }
  });
  return out;
}

// ---------------------------------------------------------------- su
function shoreTexture(place) {
  const N = 1024, data = new Uint16Array(N * 4);
  for (let i = 0; i < N; i++) { const z = place.z0 + ((place.z1 - place.z0) * i) / (N - 1); data[i * 4] = THREE.DataUtils.toHalfFloat(place.centre(z)); data[i * 4 + 1] = THREE.DataUtils.toHalfFloat(place.half(z)); }
  const t = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function water(place, haze) {
  const len = place.z1 - place.z0 + 800, g = new THREE.PlaneGeometry(1200, len, 24, 96); g.rotateX(-PI / 2); g.translate(0, 0, place.z0 - 400 + len / 2);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uSun: { value: SUNDIR.clone() }, uHaze: { value: haze.clone() }, uRiver: { value: place.river ? 1 : 0 }, uShore: { value: null }, uZ: { value: new THREE.Vector2(place.z0, place.z1) } }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec3 p = position; p.y = -0.15; vW = (modelMatrix*vec4(p,1.)).xyz;
        vec4 mvPosition = viewMatrix*vec4(vW,1.); gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uTime; uniform vec3 uSun; uniform vec3 uHaze; uniform float uRiver; uniform sampler2D uShore; uniform vec2 uZ; varying vec3 vW;
      #include <fog_pars_fragment>
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      void main(){
        vec2 sh = texture2D(uShore, vec2(clamp((vW.z-uZ.x)/(uZ.y-uZ.x),0.,1.), 0.5)).rg;
        float d = sh.y - abs(vW.x - sh.x) + (vn(vW.xz*0.09)-0.5)*4.0; // kıyıya uzaklık (içeride artı)
        float yakin = 1.0 - smoothstep(60.0, 650.0, cameraPosition.y);
        vec2 q = vW.xz*0.14, akis = vec2(0.0, uTime*mix(0.4,2.4,uRiver));
        vec2 rip = vec2(vn(q+akis+uTime*0.3)-vn(q*1.9-akis), vn(q.yx-uTime*0.45)-vn(q*2.3+akis));
        vec2 iri = vec2(vn(vW.xz*0.031+uTime*0.12)-0.5, vn(vW.zx*0.027-uTime*0.1)-0.5);
        vec3 n = normalize(vec3(rip.x*0.24*yakin + iri.x*0.1, 1.0, rip.y*0.24*yakin + iri.y*0.1));
        vec3 V = normalize(cameraPosition - vW); float fres = pow(1.0-clamp(dot(n,V),0.,1.),3.0);
        float derin = smoothstep(2.0, mix(46.0, 14.0, uRiver), d);
        vec3 c = mix(mix(vec3(0.075,0.17,0.15), vec3(0.09,0.19,0.13), uRiver), mix(vec3(0.006,0.042,0.058), vec3(0.015,0.08,0.075), uRiver), derin);
        c *= 0.85 + 0.3*vn(vW.xz*0.011 + vec2(0.0, uTime*0.03));
        c = mix(vec3(0.22,0.19,0.12)*(0.7+0.6*vn(vW.xz*0.5)), c, smoothstep(0.0, 7.0, d)); // sığda taş ve kum görünür
        vec3 R = reflect(-V,n);
        vec3 gok = mix(vec3(0.09,0.20,0.36), uHaze*0.8, pow(1.0-max(R.y,0.),4.0));
        float tepe = (1.0 - smoothstep(8.0, mix(85.0, 30.0, uRiver), d + (rip.x+iri.x)*14.0)) * (1.0 - smoothstep(0.35, 0.9, V.y));
        gok = mix(gok, vec3(0.035,0.065,0.035), tepe*0.85); // kıyı tepelerinin yansısı
        c = mix(c, gok, clamp(fres*0.85+0.1, 0., 1.));
        float ay = max(dot(R, uSun), 0.0);
        float pul = step(0.62, vn(vW.xz*0.7 + akis*2.0)) * step(0.5, vn(vW.xz*0.23 - uTime));
        c += vec3(1.5,1.0,0.55)*(pow(ay, 300.0)*1.1 + pow(ay, 90.0)*pul*0.6);
        float kopuk = (1.0 - smoothstep(0.4, 4.5, d)) * smoothstep(0.42, 0.75, vn(vW.xz*0.45 + vec2(uTime*0.35, sin(uTime*0.6+d))));
        float akkopuk = uRiver * smoothstep(0.62, 0.82, vn(vec2(vW.x*0.28, vW.z*0.07 - uTime*1.6))*0.6 + vn(vec2(vW.x*0.8, vW.z*0.3 - uTime*4.0))*0.4) * smoothstep(-0.1, 0.2, sin(vW.z*0.031) + sin(vW.z*0.013));
        c = mix(c, vec3(0.62,0.68,0.66), clamp(kopuk*0.75 + akkopuk*0.85, 0.0, 1.0));
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }));
}

// ---------------------------------------------------------------- uzak dağlar: ufka kadar süren tek kabartı; uzaklaştıkça solar, mavileşir, vadide pus birikir
function farRidges(place, haze) {
  const pos = [], col = [], idx = [], c = new THREE.Color(), n = new THREE.Vector3();
  const base = new THREE.Color(place.river ? '#33472f' : '#4c5a31'), rockC = new THREE.Color(place.colours.rock), snow = new THREE.Color('#dfe6f0'), blue = new THREE.Color('#8f9fc0');
  const rings = [0, 400, 700, 950, 1150, 1330, 1500, 1680, 1860, 2060, 2270, 2500, 2750, 3000, 3280, 3580, 3900, 4250, 4600], NS = 180;
  const edge = place.river ? 650 : 900, peaks = place.ridges.map(([, H]) => H);
  const height = (x, z) => {
    const r = hypot(x, (z - place.mid) / 1.5), H = r < 2500 ? peaks[0] + (peaks[2] - peaks[0]) * ss(1200, 2500, r) : peaks[2] + (peaks[3] - peaks[2]) * ss(2500, 3800, r);
    const ridge = 1 - abs(fbm(x / 640 + 7, z / 640) * 2 - 1), fine = fbm(x / 190, z / 190 + 2);
    const north = place.north ? ss(place.z1 - 600, place.z1 + 500, z) * (1 - ss(700, 1700, abs(x))) : 0; // Karadeniz ağzı açık kalır
    const rise = ss(edge, edge + 450, max(abs(x), place.river ? r : max(place.z0 - z, z - place.z1) + 700)) * (1 - north);
    return -9 + rise * H * (0.06 + 0.8 * ridge * ridge * ridge + 0.26 * fine);
  };
  rings.forEach((r) => {
    for (let i = 0; i < NS; i++) {
      const a = (i / NS) * PI * 2, x = sin(a) * r, z = place.mid + cos(a) * r * 1.5, y = height(x, z);
      pos.push(x, y, z);
      n.set(height(x - 60, z) - height(x + 60, z), 120, height(x, z - 60) - height(x, z + 60)).normalize();
      const facing = cl((n.dot(SUNDIR) - 0.1) * 1.25, 0, 1), dist = cl((r - 900) / 3400, 0, 1);
      c.copy(base).lerp(rockC, ss(0.35, 0.12, n.y - 0.55) * 0.7 + ss(0.6, 0.85, fbm(x / 150, z / 150 + 9)) * 0.25);
      if (y > place.snow) c.lerp(snow, ss(place.snow, place.snow + 150, y + (fbm(x / 60, z / 60) - 0.5) * 220));
      c.multiplyScalar(0.55 + 0.95 * facing + (fbm(x / 90, z / 90) - 0.5) * 0.35);
      c.lerp(blue, dist * 0.45).lerp(haze, cl(dist * 0.72 + 0.08 + 0.2 * (1 - cl((y + 9) / 220, 0, 1)) * dist, 0, 0.93));
      col.push(c.r, c.g, c.b);
    }
  });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < NS; i++) {
    const p = j * NS + i, q = j * NS + ((i + 1) % NS);
    idx.push(p, q, p + NS, q, q + NS, p + NS);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; return m;
}

// ---------------------------------------------------------------- tekne izi: yumuşak, kırık köpük
export function wakeMaterial() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'), rnd = seeded(97);
  for (let i = 0; i < 900; i++) {
    const t = rnd() ** 1.3, y = t * 500, spread = 8 + t * 52, side = rnd() < 0.5 ? -1 : 1, px = 64 + (rnd() < 0.7 ? side * spread * (0.8 + rnd() * 0.25) : (rnd() - 0.5) * spread * 0.6), s = 1.5 + rnd() * 5 * (1 - t * 0.4);
    const g = x.createRadialGradient(px, y, 0, px, y, s); g.addColorStop(0, `rgba(235,246,246,${0.75 * (1 - t)})`); g.addColorStop(1, 'rgba(235,246,246,0)'); x.fillStyle = g; x.fillRect(px - s, y - s, s * 2, s * 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide });
}
/** Gemi boyuna göre iz; baş +z, köpük geriye uzar. */
export function wake(len, mat) {
  const g = new THREE.PlaneGeometry(len * 1.6, len * 4.6); g.rotateX(-PI / 2); g.rotateY(PI); g.translate(0, 0, -len * 2.4);
  const m = new THREE.Mesh(g, mat); m.position.y = 0.25; m.rotation.y = 0; return m;
}

// ---------------------------------------------------------------- dalıcının yerde ve suda koşan gölgesi
export function flierShadow(place) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.filter = 'blur(3px)'; x.fillStyle = '#fff';
  x.beginPath(); x.ellipse(64, 30, 10, 12, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(64, 34); x.lineTo(118, 52); x.lineTo(104, 66); x.lineTo(76, 66); x.lineTo(90, 112); x.lineTo(70, 108); x.lineTo(64, 84); x.lineTo(58, 108); x.lineTo(38, 112); x.lineTo(52, 66); x.lineTo(24, 66); x.lineTo(10, 52); x.closePath(); x.fill();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#0d1430', alphaMap: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }));
  const up = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(), yaw = new THREE.Quaternion();
  return {
    mesh,
    update(f, visible) {
      const h = f.y - max(0, place.ground(f.x, f.z));
      mesh.visible = visible && h > 20 && h < 620;
      if (!mesh.visible) return;
      let px = f.x, pz = f.z;
      for (let i = 0; i < 4; i++) { const down = f.y - max(0, place.ground(px, pz)); px = f.x - down * 0.16; pz = f.z + down * 0.42; }
      const gy = max(0, place.ground(px, pz));
      up.set(gy > 0 ? (place.ground(px - 3, pz) - place.ground(px + 3, pz)) / 6 : 0, 1, gy > 0 ? (place.ground(px, pz - 3) - place.ground(px, pz + 3)) / 6 : 0).normalize();
      q.setFromUnitVectors(Z, up); yaw.setFromAxisAngle(up, PI); mesh.quaternion.copy(yaw.multiply(q));
      mesh.position.set(px, gy + 1.4, pz);
      mesh.scale.setScalar(6 + h * 0.022);
      mesh.material.opacity = 0.62 * (1 - ss(260, 620, h));
    },
  };
}

// ---------------------------------------------------------------- kurulum
/** cards: [selvi/çam, geniş yapraklı] uzak ağaç kartları; free(x,z,r): özel yapılara yer bırakır. */
export function buildLand(place, { tex, cards, haze, free = () => true }) {
  const rnd = seeded(place.river ? 5551 : 20270102);
  const group = new THREE.Group();
  const plan = planTown(place, free, rnd);
  const sea = water(place, haze); sea.material.uniforms.uShore.value = shoreTexture(place);
  const traffic = cars(place);
  const named = (name, list) => list.map((o) => { o.name = name; return o; });
  group.add(...named('su', [sea]), ...named('arazi', terrain(place, tex, plan)), ...named('sirt', [farRidges(place, haze)]), ...named('ev', townMeshes(place, plan, tex)), ...named('leke', [contactPatches(place, plan)]), ...named('yol', [laneMesh(place, plan), traffic.mesh]), ...named('kiyi', [shore(place, rnd)]), ...named('kaya', [rocks(place, tex, rnd, free)]), ...named('orman', forests(place, cards, plan, rnd, free)));
  return {
    group, plan,
    update(time) { sea.material.uniforms.uTime.value = time; traffic.drive(time); },
  };
}
