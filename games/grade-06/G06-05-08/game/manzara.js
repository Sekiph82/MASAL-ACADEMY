// Manzara: arazi, su, mahalleler, korular, kıyı ve gölge. Her yer kendi "place" tanımıyla aynı sistemden kurulur
// (Boğaz oyunda; yüksek dağ vadisi deneme görünümünde). Yükselti ve haritalar art/bake-arazi.py ile önceden pişirilir.
import * as THREE from './assets/three/three.module.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';

const U = window.UCUS;
const { sin, cos, abs, min, max, hypot, sqrt, floor, PI, atan2, asinh, cosh } = Math;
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
const WALLS = [[1.06, 1.05, 1.02], [1.08, 1.0, 0.82], [1.1, 0.93, 0.58], [1.08, 0.8, 0.74], [0.76, 0.87, 0.98], [1.05, 1.05, 1.02], [1.08, 1.0, 0.82]];
const ROOFS = [[1.25, 0.62, 0.36], [1.05, 0.5, 0.36], [0.74, 0.5, 0.38], [0.46, 0.55, 0.68], [1.0, 0.82, 0.58]];
export const PLACES = {
  bogaz: {
    maps: 'bogaz', centre: U.centre, half: U.half, ground: U.ground, koru: () => window.ARAZI, z0: -500, z1: 3600, river: false, snow: 1e9,
    walls: WALLS, roofs: ROOFS,
    towns: [0, 330, 640, 960, 1260, 1500, 1900, 2150, 2480, 2820, 3150], heights: [36, 50, 66, 86, 108], timber: 0.16, flats: 0.08,
  },
  dag: (() => {
    const centre = (z) => 70 * sin(z / 310) + 30 * sin(z / 120 + 1);
    const half = (z) => 15 + 6 * sin(z / 140) + 4 * sin(z / 47);
    return {
      maps: 'dag', centre, half, ground: null, z0: -400, z1: 2600, river: true, snow: 400,
      walls: [[0.98, 0.96, 0.9], [1.05, 1, 0.9], [0.8, 0.74, 0.66]], roofs: [ROOFS[3], ROOFS[3], ROOFS[2]],
      towns: [500, 1150, 1700], heights: [6, 13, 21], timber: 0.4, flats: 0,
    };
  })(),
};

/** Pişirilmiş haritalar (renk, normal, güneş/kapanma/koru) ve dağ yeri için yükselti. */
export async function loadLand(name) {
  const tl = new THREE.TextureLoader(), place = PLACES[name];
  const load = async (kind, srgb) => {
    const t = await tl.loadAsync(`assets/arazi/${place.maps}-${kind}.webp`);
    t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const [renk, normal, isik] = await Promise.all([load('renk', true), load('normal'), load('isik')]);
  if (!place.ground) {
    const data = await (await fetch('assets/arazi/dag.json')).json(), land = U.field(data);
    place.ground = (x, z) => (abs(x - place.centre(z)) <= place.half(z) ? 0 : max(0.8, land(x, z)));
    place.koru = () => data;
  }
  return { renk, normal, isik };
}

/** Koru haritası: 0..1. */
function woodsField(place) {
  const data = place.koru(), raw = atob(data.koru), w = data.kw, h = data.kh;
  return (x, z) => raw.charCodeAt(min(h - 1, floor(cl(U.vAt(z), 0, 1) * h)) * w + min(w - 1, floor(cl(U.uAt(x), 0, 1) * w))) / 255;
}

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
    if (max(...hs) - min(...hs) > 5.5) return false;
    // Taban yamacın üst yanına yakın oturur: ev ne gömülür ne havada kalır (altı taş temelle iner).
    const y = max(1, max(...hs) - 0.7);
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
      let x0 = xAt(side, z, d);
      for (const up of both) {
        if (rnd() > p || fbm((x0 = xAt(side, z, d)) / 55 + 40, z / 55) > 0.68) { if (rnd() < 0.5) trees.push([xAt(side, z, d) + nx * up * 9, z + nz * up * 9, 0.5 + rnd() * 0.5]); continue; } // boşluklar ve küçük meydanlar
        const off = up * (up < 0 ? 8.5 : 9) + (rnd() - 0.5) * 2.5, x = xAt(side, z, d) + nx * off, zz = z + nz * off;
        const dd = abs(x - centre(zz)) - half(zz);
        if (dd < 7) continue;
        // ön yüz suya (yamaç aşağı) bakar
        const ry = atan2(-nx, -nz) + (rnd() - 0.5) * 0.18, form = dd < 34 && rnd() < place.timber ? 'yali' : pick(dd);
        if (put(form, x, zz, ry, dd < 16, 0.72 + rnd() ** 2 * 0.85) && rnd() < 0.5) {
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
      put(pick(d), x, z, side > 0 ? -PI / 2 + (rnd() - 0.5) : PI / 2 + (rnd() - 0.5), false, 0.72 + rnd() * 0.5);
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
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#1c3468', alphaMap: softTexture(), transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
}

// ---------------------------------------------------------------- arabalar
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


// ---------------------------------------------------------------- zemin rengi: pişmiş harita + avlular, bahçeler, yollar, meydanlar
function paint(place, plan, map, squares) {
  const W = 1024, H = 2048, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(map.image, 0, 0, W, H);
  const AU = asinh(3600 / 500), AV = asinh(4600 / 900);
  const P = (wx, wz) => [U.uAt(wx) * W, U.vAt(wz) * H];
  const mx = (wx) => W / (500 * cosh(asinh(wx / 500)) * 2 * AU), mz = (wz) => H / (900 * cosh(asinh((wz - 1400) / 900)) * 2 * AV); // metre başına doku noktası
  const disc = (wx, wz, r, fill) => { const [px, py] = P(wx, wz); x.fillStyle = fill; x.beginPath(); x.ellipse(px, py, r * mx(wx), r * mz(wz), 0, 0, 7); x.fill(); };
  const rnd = seeded(733);
  for (const h of plan.houses) disc(h.x, h.z, SIZE[h.form] * h.s * 1.15, 'rgba(178,164,128,.42)'); // avlu
  for (const [wx, wz, k] of plan.trees) { disc(wx, wz, 4 + k * 5, 'rgba(78,132,56,.85)'); disc(wx + (rnd() - 0.5) * 8, wz + (rnd() - 0.5) * 8, 2.5 + k * 3, 'rgba(112,156,64,.85)'); } // bahçe
  for (const [sx, sz] of squares) disc(sx, sz, 17, 'rgba(196,182,150,.6)');
  const road = (line, width, colour) => {
    x.strokeStyle = colour; x.lineCap = 'round';
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i];
      x.lineWidth = max(1, width * (mx(ax) + mz(az)) / 2); x.beginPath(); x.moveTo(...P(ax, az)); x.lineTo(...P(bx, bz)); x.stroke();
    }
  };
  for (const l of plan.lanes) road(l, 4.2, 'rgba(208,192,160,.95)');
  for (const side of [1, -1]) {
    const line = [];
    for (let z = place.z0 - 200; z <= place.z1 + 200; z += 12) line.push([place.centre(z) + side * (place.half(z) + (place.river ? 9 : 10)), z]);
    road(line, place.river ? 8 : 10, '#d6ccb4'); road(line, place.river ? 4 : 5, '#a4a6aa');
  }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------------------------------------------------------------- arazi: orta sıklıkta örgü, ayrıntı haritalarda
const meanLum = (tex) => {
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(tex.image, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data; let s = 0;
  for (let i = 0; i < d.length; i += 4) s += 0.2126 * (d[i] / 255) ** 2.2 + 0.7152 * (d[i + 1] / 255) ** 2.2 + 0.0722 * (d[i + 2] / 255) ** 2.2;
  return max(0.02, s / 256);
};
const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
/** Hava perspektifi: uzaklık mavi-gri pusa karışır; haritanın kenarı hiçbir yerden görünmez. */
const AIR = /* glsl */`
uniform vec3 uHaze; uniform float uStorm;
vec3 hava(vec3 c, vec3 w){
  float uzak = length(w - cameraPosition), alcak = exp(-max(w.y,0.0)/700.0);
  float f = 1.0 - exp(-max(uzak-300.0,0.0)*(0.00008 + 0.0001*alcak + 0.0005*uStorm));
  f = max(f, max(smoothstep(1700.0, 4900.0, abs(w.x)), max(smoothstep(-1500.0, -3150.0, w.z), smoothstep(3800.0, 5950.0, w.z))));
  c = mix(c, c*0.3 + vec3(0.03,0.05,0.09), uStorm*0.8);
  return mix(c, mix(uHaze, vec3(0.045,0.065,0.11), uStorm), f);
}`;
export const AIRCOLOUR = new THREE.Color('#a4bfe4');
const light = () => ({ uHaze: { value: AIRCOLOUR.clone() }, uStorm: { value: 0 } });

function terrain(place, maps, tex, colour) {
  const zs = [];
  for (let z = -3200; z < -700; z += 170) zs.push(z);
  for (let z = -700; z < 3900; z += 22) zs.push(z);
  for (let z = 3900; z <= 6000; z += 160) zs.push(z);
  const off = [-5, -0.5, 2.5, 5.5, 9];
  for (let d = 14; d < 74; d += 5.5) off.push(d);
  for (let d = 76; d < 200; d += 13) off.push(d);
  for (let d = 206; d < 520; d += 28) off.push(d);
  for (let d = 540; d < 900; d += 60) off.push(d);
  off.push(900, 1040, 1200, 1400, 1650, 1950, 2300, 2700, 3200, 3900, 5400);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: colour }, uNor: { value: maps.normal }, uLit: { value: maps.isik }, uRock: { value: tex.rock }, uGrass: { value: tex.meadow }, uSun: { value: SUNDIR.clone() }, ...light() },
    vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fragmentShader: `uniform sampler2D uCol, uNor, uLit, uRock, uGrass; uniform vec3 uSun; varying vec3 vW;
      ${NOISE}
      ${AIR}
      void main(){
        vec2 uv = vec2(0.5 + 0.5*asinh(vW.x/500.0)/${asinh(3600 / 500).toFixed(5)}, 0.5 + 0.5*asinh((vW.z-1400.0)/900.0)/${asinh(4600 / 900).toFixed(5)});
        vec3 c = texture2D(uCol, uv).rgb;
        vec3 e = texture2D(uNor, uv).rgb; vec3 n = normalize(vec3(e.r*2.0-1.0, e.g, e.b*2.0-1.0));
        vec3 l = texture2D(uLit, uv).rgb; // güneş, kapanma, koru
        float yakin = 1.0 - smoothstep(120.0, 650.0, length(vW - cameraPosition));
        float ot = dot(texture2D(uGrass, vW.xz/9.0).rgb, vec3(0.2126,0.7152,0.0722)) / ${meanLum(tex.meadow).toFixed(4)};
        float leke = vn(vW.xz/23.0)*0.6 + vn(vW.xz/5.0)*0.4;
        float kayaM = smoothstep(0.2, 0.42, 1.0 - n.y) * (1.0 - l.b);
        float kaya = 1.0;
        if (kayaM > 0.02) { // üç düzlemli kaya: iki ölçek, hiçbir yüzde uzamaz (yalnız yamaçta okunur)
          vec3 w3 = pow(abs(n), vec3(4.0)); w3 /= (w3.x+w3.y+w3.z);
          vec3 k1 = texture2D(uRock, vW.zy/21.0).rgb*w3.x + texture2D(uRock, vW.xz/21.0).rgb*w3.y + texture2D(uRock, vW.xy/21.0).rgb*w3.z;
          vec3 k2 = texture2D(uRock, vW.zy/97.0).rgb*w3.x + texture2D(uRock, vW.xz/113.0).rgb*w3.y + texture2D(uRock, vW.xy/97.0).rgb*w3.z;
          kaya = dot(mix(k1, k2, 0.5), vec3(0.2126,0.7152,0.0722)) / ${meanLum(tex.rock).toFixed(4)};
        }
        c *= mix(mix(1.0, mix(1.0, ot, 0.45)*(0.84+0.32*leke), yakin*0.9+0.1), clamp(kaya*kaya*0.85+0.15, 0.25, 1.9), kayaM);
        c *= mix(vec3(1.0), mix(vec3(0.72,0.86,0.72), vec3(1.12,1.1,0.86), vn(vW.xz/41.0)*0.65+vn(vW.xz/13.0)*0.35), (1.0-kayaM)*0.75*yakin);
        c *= 0.9 + 0.2*vn(vW.xz/260.0);
        float gun = max(dot(n, uSun), 0.0) * l.r * (1.0 - 0.8*uStorm);
        c = max(mix(vec3(dot(c, vec3(0.3,0.6,0.1))), c, 1.15), 0.0);
        vec3 gok = mix(vec3(0.46,0.52,0.6), vec3(0.6,0.8,1.25), n.y*0.5+0.5) * (0.55 + 0.45*l.g);
        vec3 isik = vec3(2.3,1.8,1.2)*gun + gok*0.62;
        gl_FragColor = vec4(c*isik, 1.0);
        #include <tonemapping_fragment>
        gl_FragColor.rgb = hava(gl_FragColor.rgb, vW); // pus ton eşlemeden sonra: gökle aynı renge varır
        #include <colorspace_fragment>
      }`,
  });
  const meshes = [];
  for (const side of [1, -1]) {
    for (let a = 0; a < zs.length - 1; a += 36) {
      const rows = zs.slice(a, a + 37), n = off.length, pos = [], idx = [];
      for (const z of rows) for (const d of off) {
        const x = place.centre(z) + side * (place.half(z) + d);
        pos.push(x, d < -1 ? -5 : d < 0 ? -0.8 : place.ground(x, z) + (d < 3 ? 0.3 : 0), z);
      }
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
        const p = i * n + j, q = p + n;
        if (side > 0) idx.push(p, q, p + 1, p + 1, q, q + 1); else idx.push(p, p + 1, q, p + 1, q + 1, q);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeBoundingSphere();
      meshes.push(new THREE.Mesh(g, mat));
    }
  }
  return meshes;
}
// ---------------------------------------------------------------- kayalar (kıyı taşları, dere yatağı, yakın çıkıntılar)
function rocks(place, tex, rnd, free) {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.7 + 0.6 * hash(Math.round(x * 9) + Math.round(z * 31), Math.round(y * 17)); p.setXYZ(i, x * k, y * k * 0.8, z * k); }
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: tex.rock, color: place.river ? '#e6e8e6' : '#b9ad98', flatShading: true });
  const spots = [], { centre, half, ground } = place;
  for (let i = 0; i < 1600 && spots.length < 0; i++) {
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


// ---------------------------------------------------------------- korular: bitişik tepeli ağaç öbekleri (üstü aydınlık, altı gölgeli)
function canopyGeometry(far) {
  // Tek tepe = 20 üçgen: üstü sıcak ve aydınlık, altı mavimsi gölge. Koru, birbirine giren çok sayıda tepeden oluşur.
  const g = far ? new THREE.OctahedronGeometry(1.15, 0) : new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position, nor = [], col = [], c = new THREE.Color(), top = new THREE.Color(1.3, 1.3, 0.85), low = new THREE.Color(0.4, 0.55, 0.75);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); nor.push(x, y * 0.8 + 0.4, z); c.copy(low).lerp(top, ss(-0.6, 0.9, y)); col.push(c.r, c.g, c.b); }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
function groves(place, plan, rnd, free) {
  const woods = woodsField(place), { centre, half, ground } = place, geos = [canopyGeometry(false), canopyGeometry(true)], mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const slices = new Map(), tones = ['#3c6a2c', '#4e7c32', '#3f7048', '#2f5c30'];
  const add = (x, z, k, tone) => { const far = abs(x - centre(z)) - half(z) > 240 ? 1 : 0, key = floor(z / 900) * 4 + (x > centre(z) ? 2 : 0) + far; if (!slices.has(key)) slices.set(key, []); slices.get(key).push([x, ground(x, z), z, k, tone, far]); };
  const clear = (x, z, r) => free(x, z, r) && plan.occ.free(x, z, r) && abs(x - centre(z)) - half(z) > 11 && ground(x, z) < place.snow - 90;
  let n = 0;
  for (let i = 0; i < 16000 && n < 2500; i++) {
    const side = rnd() < 0.5 ? 1 : -1, z = place.z0 - 100 + rnd() * (place.z1 - place.z0), d = 14 + rnd() ** 1.2 * 380, x = centre(z) + side * (half(z) + d);
    if (woods(x, z) < 0.5) continue;
    const r = rnd(), tone = r > 0.965 ? '#a8862e' : tones[floor(rnd() * 4)];
    for (let k = 0; k < 16; k++) { // öbek
      const a = rnd() * 7, q = sqrt(rnd()) * 19, wx = x + cos(a) * q, wz = z + sin(a) * q;
      if (!clear(wx, wz, 2.5)) continue;
      add(wx, wz, 3 + rnd() * 2.8, k % 3 ? tone : tones[floor(rnd() * 4)]); n++;
    }
  }
  for (const [x, z, k] of plan.trees) if (rnd() < 0.5 && n < 2700 && clear(x, z, 1)) { add(x, z, 1.6 + k * 1.8, tones[floor(rnd() * 4)]); n++; }
  const out = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  for (const list of slices.values()) {
    const im = new THREE.InstancedMesh(geos[list[0][5]], mat, list.length);
    list.forEach(([x, y, z, k, tone], i) => { im.setMatrixAt(i, M.compose(v.set(x, y + k * 0.25, z), q.setFromAxisAngle(Y, rnd() * 7), s.set(k, k * (0.75 + rnd() * 0.75), k))); im.setColorAt(i, c.set(tone)); });
    im.computeBoundingSphere(); out.push(im);
  }
  return out;
}

// ---------------------------------------------------------------- su
function shoreTexture(place) {
  const N = 2048, data = new Uint16Array(N * 4);
  for (let i = 0; i < N; i++) { const z = -3200 + (9200 * i) / (N - 1); data[i * 4] = THREE.DataUtils.toHalfFloat(place.centre(z)); data[i * 4 + 1] = THREE.DataUtils.toHalfFloat(place.half(z)); }
  const t = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function water(place) {
  const g = new THREE.PlaneGeometry(7600, 9400); g.rotateX(-PI / 2); g.translate(0, -0.15, 1400);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSun: { value: SUNDIR.clone() }, uRiver: { value: place.river ? 1 : 0 }, uShore: { value: shoreTexture(place) }, ...light() },
    vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fragmentShader: `uniform float uTime; uniform vec3 uSun; uniform float uRiver; uniform sampler2D uShore; varying vec3 vW;
      ${NOISE}
      ${AIR}
      void main(){
        vec2 sh = texture2D(uShore, vec2(clamp((vW.z+3200.0)/9200.0,0.,1.), 0.5)).rg;
        float d = sh.y - abs(vW.x - sh.x) + (vn(vW.xz*0.07)-0.5)*5.0; // kıyıya uzaklık (içeride artı)
        float uzak = length(cameraPosition - vW);
        float durgun = smoothstep(0.32, 0.68, vn(vW.xz/150.0 + uTime*0.012) * 0.65 + vn(vW.xz/47.0 - uTime*0.02)*0.35);
        vec2 q = vW.xz*0.16, akis = vec2(0.0, uTime*mix(0.35,2.4,uRiver));
        vec2 rip = vec2(vn(q+akis+uTime*0.3)-vn(q*1.9-akis), vn(q.yx-uTime*0.45)-vn(q*2.3+akis));
        vec2 iri = vec2(vn(vW.xz*0.033+uTime*0.12)-0.5, vn(vW.zx*0.029-uTime*0.1)-0.5);
        float ince = 0.2*(1.0-smoothstep(60.0, 520.0, uzak))*(0.25+0.75*durgun), kaba = 0.09*(1.0-smoothstep(500.0, 2200.0, uzak))*(0.4+0.6*durgun);
        vec3 n = normalize(vec3(rip.x*ince + iri.x*kaba, 1.0, rip.y*ince + iri.y*kaba));
        vec3 V = normalize(cameraPosition - vW); float fres = pow(1.0-clamp(dot(n,V),0.,1.),4.0);
        float derin = smoothstep(4.0, mix(62.0, 14.0, uRiver), d + (vn(vW.xz/38.0)-0.5)*16.0);
        vec3 c = mix(mix(vec3(0.03,0.27,0.24), vec3(0.09,0.22,0.17), uRiver), mix(vec3(0.006,0.068,0.125), vec3(0.012,0.1,0.11), uRiver), derin);
        c *= 0.9 + 0.2*durgun;
        c = mix(vec3(0.3,0.27,0.18)*(0.75+0.5*vn(vW.xz*0.5)), c, smoothstep(0.0, 8.0, d)); // sığda taş ve kum görünür
        vec3 R = reflect(-V,n);
        vec3 gok = mix(vec3(0.1,0.24,0.5), uHaze*0.85, pow(1.0-max(R.y,0.),3.0));
        float tepe = (1.0 - smoothstep(6.0, mix(75.0, 30.0, uRiver), d + (rip.x+iri.x)*14.0)) * (1.0 - smoothstep(0.35, 0.9, V.y));
        gok = mix(gok, vec3(0.03,0.075,0.05), tepe*0.8); // kıyı tepelerinin yansısı
        c = mix(c, gok, clamp(fres*0.8+0.07, 0., 1.));
        // parıltı yalnız güneşin izinde
        float iz = pow(max(dot(normalize(R.xz), normalize(uSun.xz)), 0.0), 38.0) * (1.0-uStorm);
        float pul = smoothstep(0.7, 0.9, vn(vW.xz*1.15 + akis*3.0)) * smoothstep(0.45, 0.75, vn(vW.xz*0.31 - uTime*0.8));
        c += vec3(1.5,1.1,0.65)*iz*(pow(max(dot(R,uSun),0.0), 60.0)*0.5 + pul*pow(max(dot(R,uSun),0.0), 6.0)*1.15*(1.0-smoothstep(300.0,1500.0,uzak)));
        float dalga = sin(uTime*1.6 - d*1.4 + vn(vW.xz*0.12)*6.0);
        float kopuk = (1.0 - smoothstep(0.3, 2.6 + 1.4*dalga, d)) * smoothstep(0.3, 0.7, vn(vW.xz*0.6 + vec2(uTime*0.3, 0.0)));
        kopuk += 0.55*(1.0 - smoothstep(0.0, 0.8, abs(d - 5.5 - 2.0*dalga))) * smoothstep(0.55, 0.8, vn(vW.xz*0.23 - uTime*0.2));
        float akkopuk = uRiver * smoothstep(0.62, 0.82, vn(vec2(vW.x*0.28, vW.z*0.07 - uTime*1.6))*0.6 + vn(vec2(vW.x*0.8, vW.z*0.3 - uTime*4.0))*0.4) * smoothstep(-0.1, 0.2, sin(vW.z*0.031) + sin(vW.z*0.013));
        c = mix(c, vec3(0.68,0.76,0.76), clamp(kopuk*0.8 + akkopuk*0.85, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        gl_FragColor.rgb = hava(gl_FragColor.rgb, vW);
        #include <colorspace_fragment>
      }`,
  }));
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

// ---------------------------------------------------------------- dalıcının yerde ve suda koşan gölgesi (zemine giydirilir)
export function flierShadow(place) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.filter = 'blur(2px)'; x.fillStyle = '#fff';
  x.beginPath(); x.ellipse(64, 30, 11, 13, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(64, 34); x.lineTo(120, 52); x.lineTo(106, 68); x.lineTo(77, 66); x.lineTo(92, 114); x.lineTo(70, 110); x.lineTo(64, 84); x.lineTo(58, 110); x.lineTo(36, 114); x.lineTo(51, 66); x.lineTo(22, 68); x.lineTo(8, 52); x.closePath(); x.fill();
  const N = 6, geo = new THREE.PlaneGeometry(1, 1, N, N), p = geo.attributes.position, base = p.array.slice();
  const mat = new THREE.MeshBasicMaterial({ color: '#0a1c48', alphaMap: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2;
  return {
    mesh,
    update(f, visible) {
      const h = f.y - max(0, place.ground(f.x, f.z));
      mesh.visible = visible && h > 2 && h < 170;
      if (!mesh.visible) return;
      const cx = f.x - h * 0.22, cz = f.z + 4 + h * 1.05, s = 7 + h * 0.06; // alçak güneş: gölge önde koşar, dalıcı görür
      for (let i = 0; i < p.count; i++) {
        const x = cx - base[i * 3] * s, z = cz + base[i * 3 + 1] * s;
        p.setXYZ(i, x, max(0, place.ground(x, z)) + 0.8, z);
      }
      p.needsUpdate = true;
      mat.opacity = 0.72 * (1 - ss(95, 170, h));
    },
  };
}

// ---------------------------------------------------------------- yakın gerçek ağaçlar (ProcThreeTree, tam geometri)
function nearTrees(place, real, rnd, free) {
  const out = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), spots = [];
  for (let i = 0; i < 400 && spots.length < 2; i++) {
    const side = i % 2 ? 1 : -1, z = 1500 + rnd() * 900, x = place.centre(z) + side * (place.half(z) + 17 + rnd() * 8);
    if (free(x, z, 3)) spots.push([x, place.ground(x, z) - 0.4, z, rnd() * 7, 1.5 + rnd()]);
  }
  for (const part of real) {
    const im = new THREE.InstancedMesh(part.geo, part.mat, spots.length);
    spots.forEach(([x, y, z, r, k], i) => im.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromAxisAngle(Y, r), s.set(k, k, k))));
    im.computeBoundingSphere(); out.push(im);
  }
  return out;
}

// ---------------------------------------------------------------- kurulum
/** real: ProcThreeTree parçaları; free(x,z,r): özel yapılara yer bırakır; squares: meydan noktaları. */
export function buildLand(place, { tex, maps, real, free = () => true, squares = [] }) {
  const rnd = seeded(place.river ? 5551 : 20270102);
  const group = new THREE.Group();
  const plan = planTown(place, free, rnd);
  const sea = water(place), land = terrain(place, maps, tex, paint(place, plan, maps.renk, squares));
  const traffic = cars(place);
  const named = (name, list) => list.map((o) => { o.name = name; return o; });
  group.add(...named('su', [sea]), ...named('arazi', land), ...named('ev', townMeshes(place, plan, tex)), ...named('leke', [contactPatches(place, plan)]), ...named('yol', [traffic.mesh]), ...named('kiyi', [shore(place, rnd)]), ...named('kaya', [rocks(place, tex, rnd, free)]), ...named('orman', groves(place, plan, rnd, free)), ...named('agac', nearTrees(place, real, rnd, free)));
  const airs = [sea.material, land[0].material];
  return {
    group, plan,
    update(time, storm = 0) {
      sea.material.uniforms.uTime.value = time; traffic.drive(time);
      for (const m of airs) m.uniforms.uStorm.value = storm;
    },
  };
}
