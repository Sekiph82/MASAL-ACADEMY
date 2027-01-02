// Özgün çocuk karakterleri (11-12 yaş oranları): kodla biçimlendirilir, eklemli pozlarla hareket eder.
// Dış model kullanılmaz. Kafa, saç ve gövde tek parça yontulur; yüz ifadesi ve forma numarası kodla boyanır.
const CPU = { willReadFrequently: true }; // GPU sıfırlanınca doku tuvalleri silinmesin
import * as THREE from './assets/three/three.module.js';

const M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, side: THREE.DoubleSide });
// Tek malzeme, dört yüzey: kumaş (dokuma izi), deri (ışığı içine alır), saç (ipeksi), parlak (ayakkabı).
// Aşağı bakan yerler koyulaşır (ortam kapanması); kenarlarda sıcak Fresnel ışığı.
M.onBeforeCompile = (sh) => {
  sh.vertexShader = `attribute float surf;\nvarying float vSurf, vDown;\nvarying vec3 vObj;\n${sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  vSurf = surf; vObj = position; vDown = normalize(mat3(modelMatrix) * objectNormal).y;`)}`;
  sh.fragmentShader = `varying float vSurf, vDown;\nvarying vec3 vObj;\n${sh.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
  float isSkin = step(0.5, vSurf) * step(vSurf, 1.5), isHair = step(1.5, vSurf) * step(vSurf, 2.5), isShine = step(2.5, vSurf), isCloth = step(vSurf, 0.5);
  diffuseColor.rgb *= 1.0 + isCloth * 0.075 * (sin(vObj.x * 900.0) * sin(vObj.y * 900.0) + sin((vObj.x + vObj.z) * 310.0 + vObj.y * 70.0) * 0.55);
  diffuseColor.rgb *= 1.0 + isHair * 0.13 * sin(atan(vObj.x, vObj.z) * 46.0 + vObj.y * 60.0);
  diffuseColor.rgb *= mix(0.72, 1.06, smoothstep(-0.9, 0.55, vDown));`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = isSkin * 0.55 + isHair * 0.42 + isShine * 0.3 + isCloth * 0.9;`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  float fres = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.9, 0.3, 0.16) * isSkin * (0.05 + 0.3 * fres * fres);
  totalEmissiveRadiance += vec3(1.0, 0.82, 0.55) * pow(fres, 3.0) * 0.5;`)}`;
};
M.customProgramCacheKey = () => 'kid';
const sat = (x) => Math.max(0, Math.min(1, x));
const ease = (a, b, x) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;

// Parçaları tek ağda birleştirir. color: renk ya da (x, y, z) => renk.
function merge(parts) {
  const pos = [], nor = [], col = [], idx = [], surf = [], c = new THREE.Color();
  for (const { g, color, k = 0, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } of parts) {
    const local = g.attributes.position.array.slice(), n = g.attributes.position.count, base = pos.length / 3;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));
    g.applyMatrix4(m);
    for (const v of g.attributes.position.array) pos.push(v);
    for (const v of g.attributes.normal.array) nor.push(v);
    for (let i = 0; i < n; i++) { c.set(typeof color === 'function' ? color(local[i * 3], local[i * 3 + 1], local[i * 3 + 2]) : color); col.push(c.r, c.g, c.b); surf.push(k); }
    if (g.index) for (const v of g.index.array) idx.push(v + base); else for (let i = 0; i < n; i++) idx.push(i + base);
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.setAttribute('surf', new THREE.Float32BufferAttribute(surf, 1));
  out.setIndex(idx);
  return out;
}
// Komşular daha az köşeyle yontulur (üçgen bütçesi); oyuncu tam ayrıntılıdır.
let Q = 1;
const q = (n) => Math.max(6, Math.round(n * Q));
const ball = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, q(w), q(h));
const cap = (r, len, n = 12) => new THREE.CapsuleGeometry(r, len, q(4), q(n));
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();

// Döndürme gövdesi: [yarıçap, y] profili, aşağıdan yukarıya; fold(açı, y) kumaş kıvrımı ekler.
function lathe(profile, seg = 22, fold) {
  const curve = new THREE.CatmullRomCurve3(profile.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', 0.3);
  const g = new THREE.LatheGeometry(curve.getPoints(profile.length * 2).map((p) => new THREE.Vector2(Math.max(0.0001, p.x), p.y)), q(seg));
  if (fold) warp(g, (v) => { const k = 1 + fold(Math.atan2(v.x, v.z), v.y); v.x *= k; v.z *= k; });
  return g;
}
// Köşeleri taşır, sonra dikişte kesiksiz yumuşak normal hesaplar.
function warp(g, fn) {
  const a = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); fn(v); a.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const n = g.attributes.normal, seen = new Map();
  for (let i = 0; i < a.count; i++) { const k = `${a.getX(i).toFixed(4)},${a.getY(i).toFixed(4)},${a.getZ(i).toFixed(4)}`; if (!seen.has(k)) seen.set(k, []); seen.get(k).push(i); }
  for (const list of seen.values()) if (list.length > 1) {
    v.set(0, 0, 0); for (const i of list) v.add(new THREE.Vector3().fromBufferAttribute(n, i)); v.normalize();
    for (const i of list) n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
const sculpt = (w, h, fn) => warp(new THREE.SphereGeometry(1, q(w), q(h)), (v) => { v.normalize(); fn(v); });

// ——— kafa ———
const HEAD = new THREE.Vector3(0, 0.175, 0);
// Kafa yüzeyi: yanakları dolgun, çenesi dar, arkası yuvarlak.
function skull(d, grow = 0) {
  const { x, y, z } = d, low = sat(-y);
  const wide = 0.171 * (1 + 0.17 * Math.sin(Math.PI * Math.min(1, low * 1.06)) + 0.03 * sat(y));
  const deep = z > 0 ? 0.183 * (1 - 0.1 * low * low) : 0.196 * (1 - 0.3 * low * low);
  return d.set(x * (wide + grow), y * (0.211 + grow) - (z > 0 ? 0.008 * low * z : 0), z * (deep + grow));
}
const E = { calm: 0, blink: 1, sad: 2, happy: 3 }, CELL = 384;
const css = (hex, k = 1) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;
const INK = '#2a1712';

// Dört ifade tek dokuda: sakin, göz kırpma, üzgün, sevinçli.
function paintFace(o) {
  const cv = document.createElement('canvas'); cv.width = cv.height = CELL * 2;
  const c = cv.getContext('2d', CPU), line = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; };
  const iris = o.eye ?? 0x6b3d1e, lip = css(o.skin, 0.42);
  for (const [key, i] of Object.entries(E)) {
    c.save(); c.translate((i % 2) * CELL, (i >> 1) * CELL); c.beginPath(); c.rect(0, 0, CELL, CELL); c.clip(); c.translate(CELL / 2, CELL / 2 + 6); c.scale(1.2, 1.2);
    for (const s of [-1, 1]) {
      const blush = c.createRadialGradient(s * 104, 66, 0, s * 104, 66, 38);
      blush.addColorStop(0, 'rgba(226,92,78,.36)'); blush.addColorStop(1, 'rgba(226,92,78,0)');
      c.fillStyle = blush; c.fillRect(s * 104 - 40, 24, 80, 80);
      const ex = s * 66, ey = 8;
      if (key === 'blink' || key === 'happy') {
        line(8, INK); c.beginPath();
        if (key === 'blink') c.arc(ex, ey - 8, 25, Math.PI * 0.12, Math.PI * 0.88); else c.arc(ex, ey + 18, 26, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();
      } else {
        c.save(); c.beginPath(); c.ellipse(ex, ey, 27, 33, 0, 0, 7); c.fillStyle = '#fffdf8'; c.fill(); c.clip();
        const top = c.createLinearGradient(0, ey - 33, 0, ey - 6); top.addColorStop(0, 'rgba(60,40,60,.34)'); top.addColorStop(1, 'rgba(60,40,60,0)');
        const ix = ex - s * 3, iy = ey + (key === 'sad' ? 6 : 2), g = c.createRadialGradient(ix, iy + 9, 2, ix, iy, 23);
        g.addColorStop(0, css(iris, 2.1)); g.addColorStop(0.65, css(iris)); g.addColorStop(1, css(iris, 0.35));
        c.fillStyle = g; c.beginPath(); c.ellipse(ix, iy, 20, 23, 0, 0, 7); c.fill();
        c.fillStyle = '#140b08'; c.beginPath(); c.ellipse(ix, iy, 10, 12, 0, 0, 7); c.fill();
        c.fillStyle = top; c.fillRect(ex - 30, ey - 34, 60, 30);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - 7, iy - 9, 6.5, 0, 7); c.fill(); c.globalAlpha = 0.75; c.beginPath(); c.arc(ix + 7, iy + 9, 3.2, 0, 7); c.fill();
        c.restore();
        line(7, INK); c.beginPath(); c.ellipse(ex, ey, 27, 33, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
        line(2.5, 'rgba(70,35,25,.35)'); c.beginPath(); c.ellipse(ex, ey, 27, 33, 0, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
      }
      if (o.girl) { line(5, INK); for (const [a, b] of [[-14, -15], [-3, -8]]) { c.beginPath(); c.moveTo(ex + s * 25, ey + a); c.lineTo(ex + s * 35, ey + a + b * 0.7); c.stroke(); } }
      const by = -50 + (key === 'happy' ? -8 : 0), tilt = key === 'sad' ? -13 : 3;
      line(o.girl ? 8 : 11, css(o.hairColor, 0.8)); c.beginPath(); c.moveTo(ex - s * 23, by + tilt); c.quadraticCurveTo(ex + s * 2, by - 11, ex + s * 26, by + (key === 'sad' ? 9 : 5)); c.stroke();
      if (o.freckles) { c.fillStyle = css(o.skin, 0.62); for (const [fx, fy] of [[36, 52], [48, 60], [58, 50], [70, 60]]) { c.beginPath(); c.arc(s * fx, fy, 2.6, 0, 7); c.fill(); } }
    }
    // Burun gölgesi ve ağız.
    line(4, css(o.skin, 0.6)); c.beginPath(); c.arc(0, 50, 11, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
    if (key === 'happy') {
      c.beginPath(); c.moveTo(-34, 84); c.quadraticCurveTo(0, 93, 34, 84); c.quadraticCurveTo(26, 124, 0, 125); c.quadraticCurveTo(-26, 124, -34, 84); c.closePath();
      c.fillStyle = '#7c2320'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-36, 80, 72, 17); c.fillStyle = '#e8736b'; c.beginPath(); c.ellipse(0, 126, 20, 12, 0, 0, 7); c.fill(); c.restore();
      line(4, lip); c.stroke();
    } else { line(6.5, lip); c.beginPath(); if (key === 'sad') c.arc(0, 118, 24, Math.PI * 1.22, Math.PI * 1.78); else c.arc(0, 66, 33, Math.PI * 0.24, Math.PI * 0.76); c.stroke(); }
    c.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(0.5, 0.5);
  return t;
}
// Kafanın önüne oturan yama: aynı yüzeyi izler, düz izdüşümle boyanır.
function facePatch() {
  const N = q(26), g = new THREE.PlaneGeometry(2, 2, N, N), a = g.attributes.position, uv = g.attributes.uv, d = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i) * 0.82, y = a.getY(i) * 0.82, q = Math.hypot(x, y), k = q > 0.93 ? 0.93 / q : 1;
    d.set(x * k, y * k, Math.sqrt(1 - q * q * k * k)); skull(d, 0.0016); a.setXYZ(i, d.x, d.y, d.z);
    uv.setXY(i, 0.5 + x * k / 1.64, 0.5 + y * k / 1.64);
  }
  g.computeVertexNormals();
  return g;
}

// Saç: kafayı saran tek kabuk; saç çizgisinin altında deriye gömülür, tutam olukları yüzeyi böler.
function hairShell(line, thick, groove, w = 48, h = 34) {
  return sculpt(w, h, (v) => {
    const az = Math.atan2(v.x, v.z), y = v.y, k = ease(-0.05, 0.05, y - line(az)), t = thick(az, y) + groove(az, y, v) * k;
    skull(v, mix(-0.022, t, k));
  });
}
const front = (az) => sat(1 - Math.abs(az) / 1.15);
// Alında saç çizgisi, şakakta kulağın önüne, arkada enseye iner.
const hairline = ({ brow = 0.5, side = 0.05, nape = -0.6, part = 0 }) => (az) => {
  const q = Math.abs(az), f = brow + part * Math.sin(az * 1.6) - 0.08 * Math.cos(az * 9) * front(az);
  return q < 1.15 ? mix(f, side, ease(0.72, 1.15, q)) : mix(side, nape, ease(1.35, 2.1, q));
};
const strands = (n, depth, sweep = 0) => (az, y) => depth * (Math.abs(Math.sin(az * n + y * sweep)) - 0.6);

function curls(seeds, size, line, puff) {
  const pts = Array.from({ length: seeds }, (_, i) => { const y = 1 - (i + 0.5) / seeds * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
  return hairShell(line, () => puff, (az, y, v) => {
    let best = 9; for (const p of pts) best = Math.min(best, p.distanceToSquared(v));
    const q = Math.sqrt(best) / size; // Her bukle bir kubbe ve ortasında hafif çukur.
    return 0.07 * Math.sqrt(sat(1 - q * q * 0.92)) - 0.014 * Math.exp(-q * q * 16) - 0.045;
  }, 72, 50);
}

function headParts(o) {
  const skin = o.skin, hc = o.hairColor, at = [0, 0.175, 0], P = [];
  const tint = (x, y) => { const k = 1.3 + 0.1 * Math.sin(y * 34 + x * 21); return shade(hc, k); };
  const hair = (g) => P.push({ g, color: tint, p: at, k: 2 });
  P.push({ g: sculpt(32, 24, (v) => skull(v)), color: skin, p: at, k: 1 });
  P.push({ g: ball(0.02, 12, 10), k: 1, color: shade(skin, 1.02), p: [0, 0.147, 0.183], s: [0.95, 0.85, 0.8] });
  if (o.hair !== 'hijab' && o.hair !== 'bob') for (const x of [-1, 1]) {
    P.push({ g: ball(0.044, 12, 10), k: 1, color: skin, p: [x * 0.177, 0.155, -0.008], r: [0, x * 0.35, x * -0.12], s: [0.5, 1.12, 0.85] });
    P.push({ g: ball(0.026, 10, 8), k: 1, color: shade(skin, 0.72), p: [x * 0.189, 0.156, 0.004], r: [0, x * 0.35, 0], s: [0.45, 1.1, 0.8] });
  }
  if (o.hair === 'curly') {
    hair(curls(o.girl ? 78 : 105, o.girl ? 0.25 : 0.215, hairline({ brow: 0.5, side: o.girl ? 0.0 : 0.2, nape: -0.62 }), o.girl ? 0.047 : 0.024));
    if (o.girl) {
      // Omuza inen bukleli tutamlar.
      for (const [x, z, n] of [[-1, -0.04, 6], [1, -0.04, 6], [-0.62, -0.13, 6], [0.62, -0.13, 6], [0, -0.17, 6]]) for (let i = 0; i < n; i++) {
        const a = i * 2.1 + x * 3;
        P.push({ g: ball(0.05 - i * 0.0035, 10, 8), color: shade(hc, 1 + 0.1 * Math.sin(i * 2 + x)), p: [x * 0.2 + Math.cos(a) * 0.016, 0.15 - i * 0.043, z + Math.sin(a) * 0.016], s: [1, 0.86, 1] });
      }
    }
  } else if (o.hair === 'short') hair(hairShell(hairline({ brow: 0.5, side: 0.12, nape: -0.45, part: 0.2 }), (az, y) => 0.017 + 0.03 * front(az) * sat(y) + 0.012 * sat(y), strands(6, 0.012, 5)));
  else if (o.hair === 'crop') hair(hairShell(hairline({ brow: 0.55, side: 0.16, nape: -0.4 }), (az, y) => 0.012 + 0.03 * sat(y) * sat(y), (az, y) => 0.02 * sat(y + 0.1) * (Math.abs(Math.sin(az * 4 + Math.sin(y * 9))) * Math.abs(Math.sin(y * 8 + az)) - 0.3), 64, 44));
  else if (o.hair === 'ponytail') {
    hair(hairShell(hairline({ brow: 0.56, side: 0.1, nape: -0.5, part: 0.1 }), (az, y) => 0.017 + 0.008 * sat(y), (az, y) => 0.006 * (Math.abs(Math.sin(az * 9)) - 0.6) * sat(1.1 - y)));
    P.push({ g: new THREE.TorusGeometry(0.034, 0.016, 8, 18), color: o.shirt, p: [0, 0.262, -0.216], r: [0.75, 0, 0] });
    P.push({ g: lathe([[0.004, -0.31], [0.03, -0.27], [0.062, -0.17], [0.068, -0.08], [0.036, 0], [0.004, 0.01]], 26, (a) => 0.11 * Math.abs(Math.sin(a * 4))), color: tint, p: [0, 0.258, -0.236], r: [0.32, 0, 0] });
  } else if (o.hair === 'bun') {
    hair(hairShell(hairline({ brow: 0.55, side: 0.1, nape: -0.5, part: -0.12 }), (az, y) => 0.017 + 0.008 * sat(y), (az, y) => 0.006 * (Math.abs(Math.sin(az * 9)) - 0.6) * sat(1.1 - y)));
    P.push({ g: sculpt(36, 24, (v) => { const a = Math.atan2(v.x, v.z); v.multiplyScalar(0.082 * (1 + 0.08 * Math.sin(a * 3 + v.y * 6))); }), color: tint, p: [0, 0.425, -0.075] });
    P.push({ g: new THREE.TorusGeometry(0.05, 0.014, 8, 20), color: o.shirt, p: [0, 0.372, -0.055], r: [Math.PI / 2 - 0.3, 0, 0] });
  } else if (o.hair === 'bob') {
    // Kâkül ve çene hizasında küt saç.
    hair(hairShell((az) => (Math.abs(az) < 0.8 ? 0.4 - 0.03 * Math.cos(az * 14) : mix(0.4, -0.86, ease(0.8, 1.12, Math.abs(az)))), (az, y) => 0.021 + 0.02 * sat(-y + 0.2) * ease(0.8, 1.3, Math.abs(az)), strands(8, 0.007, 0), 64, 44));
  } else if (o.hair === 'hijab') {
    const sc = o.scarf, fold = (x, y, z) => shade(sc, 1 + 0.1 * Math.sin(y * 48 + Math.abs(x) * 30));
    // Yüz ovalini açık bırakan örtü ve boynu saran katlar.
    P.push({ g: sculpt(44, 32, (v) => { const q = Math.hypot(v.x / 0.8, (v.y + 0.12) / 0.8), k = v.z < 0 ? 1 : ease(0.93, 1.06, q); const f = 0.004 * Math.sin(Math.atan2(v.x, v.y) * 7) * k; skull(v, mix(-0.02, 0.021 + f, k)); }), color: fold, p: at });
    P.push({ g: lathe([[0.17, -0.12], [0.178, -0.07], [0.15, -0.02], [0.125, 0.03], [0.1, 0.08]], 32, (a, y) => 0.05 * Math.sin(a * 2 + y * 60)), color: fold, p: [0, 0, 0.004], s: [1, 1, 0.86] });
  }
  if (o.moustache) for (const x of [-1, 1]) P.push({ g: cap(0.017, 0.05, 6), color: o.moustache, p: [x * 0.034, 0.112, 0.19], r: [0, x * 0.3, Math.PI / 2 - x * 0.28] });
  if (o.glasses) {
    for (const x of [-1, 1]) {
      P.push({ g: new THREE.TorusGeometry(0.046, 0.0065, 8, 28), color: 0x1d2a44, p: [x * 0.061, 0.17, 0.186], r: [0, x * 0.26, 0] });
      P.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.104, 0.174, 0.168], [0.158, 0.174, 0.1], [0.186, 0.17, 0]].map(([a, b, c]) => new THREE.Vector3(a * x, b, c))), 8, 0.005, 5), color: 0x1d2a44 });
    }
    P.push({ g: cap(0.0055, 0.018, 6), color: 0x1d2a44, p: [0, 0.176, 0.199], r: [0, 0, Math.PI / 2] });
  }
  return P;
}

// Formanın göğsündeki ve sırtındaki numara.
const numbers = new Map();
function numberMat(n, dark) {
  const k = `${n}:${dark}`;
  if (!numbers.has(k)) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const c = cv.getContext('2d', CPU); c.font = '900 104px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = dark ? '#1b1f2e' : '#ffffff'; c.fillText(n, 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    numbers.set(k, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.74, polygonOffset: true, polygonOffsetFactor: -2 }));
  }
  return numbers.get(k);
}

const BASE = { hipY: 0.66, hip: 0, torso: 0, headX: 0, headY: 0, aL: [0.02, 0.14], eL: -0.16, aR: [0.02, -0.14], eR: -0.16, tL: [0, 0.02], kL: 0, tR: [0, -0.02], kR: 0 };

// Her poz (süre) → eklem açıları. Negatif x = uzvun öne gitmesi.
const POSES = {
  hold: (t) => ({ torso: Math.sin(t * 1.7) * 0.012, aL: [-0.75, 0.12], aR: [-0.75, -0.12], eL: -1.0, eR: -1.0 }),
  holdwalk: (t) => { const s = Math.sin(t * 9); return { torso: 0.08, tL: [s * 0.6, 0], kL: Math.max(0, -Math.cos(t * 9)) * 0.8, tR: [-s * 0.6, 0], kR: Math.max(0, Math.cos(t * 9)) * 0.8, aL: [-0.75, 0.12], aR: [-0.75, -0.12], eL: -1.0, eR: -1.0 }; },
  idle: (t) => ({ torso: Math.sin(t * 1.7) * 0.015, headY: Math.sin(t * 0.6) * 0.18 }),
  ready: () => ({ hipY: 0.63, torso: 0.14, tL: [-0.22, 0.09], kL: 0.34, tR: [-0.1, -0.09], kR: 0.25, aL: [-0.25, 0.3], aR: [-0.25, -0.3], eL: -0.7, eR: -0.7 }),
  walk: (t) => { const s = Math.sin(t * 7); return { tL: [s * 0.5, 0], kL: Math.max(0, -Math.cos(t * 7)) * 0.7, tR: [-s * 0.5, 0], kR: Math.max(0, Math.cos(t * 7)) * 0.7, aL: [-s * 0.35, 0.12], aR: [s * 0.35, -0.12], torso: 0.05 }; },
  run: (t) => { const s = Math.sin(t * 11); return { hipY: 0.66 + Math.abs(Math.cos(t * 11)) * 0.04, torso: 0.22, tL: [s * 0.85 - 0.15, 0], kL: 0.3 + Math.max(0, -Math.cos(t * 11)) * 1.2, tR: [-s * 0.85 - 0.15, 0], kR: 0.3 + Math.max(0, Math.cos(t * 11)) * 1.2, aL: [-s * 0.9, 0.2], aR: [s * 0.9, -0.2], eL: -1.3, eR: -1.3 }; },
  dribble: () => ({ torso: 0.16, tL: [-0.55, 0], kL: 0.55, tR: [0.4, 0], kR: 0.75, aL: [0.5, 0.35], aR: [-0.6, -0.35], eL: -0.9, eR: -0.9 }),
  // Öndeki ayak yere yakın uzanır: topa ya da rakibin ayağına değdiği açıkça görünür.
  tackle: () => ({ hipY: 0.44, torso: -0.3, tR: [-1.25, -0.02], kR: 0.05, tL: [0.3, 0.06], kL: 1.3, aL: [-0.5, 0.7], aR: [0.5, -0.7], eL: -0.5, eR: -0.5 }),
  // Düşüş: bir diz yerde, gövde öne eğik, iki el öne uzanır; uzuvlar birbirine geçmez.
  trip: () => ({ hipY: 0.36, hip: 0.5, torso: 0.45, headX: -0.55, tL: [-0.5, 0.12], kL: 2.0, tR: [-1.5, -0.14], kR: 1.3, aL: [-1.5, 0.3], aR: [-1.5, -0.3], eL: -0.1, eR: -0.1 }),
  lie: () => ({ hipY: 0.17, hip: -1.5, headX: 0.1, tL: [0, 0.14], tR: [0, -0.14], aL: [0, 0.5], aR: [0, -0.5] }),
  sad: () => ({ torso: 0.18, headX: 0.5, aL: [-0.35, -0.05], aR: [-0.35, 0.05], eL: -0.5, eR: -0.5 }),
  open: () => ({ aL: [-0.9, 0.9], aR: [-0.9, -0.9], eL: -0.4, eR: -0.4 }),
  push: () => ({ torso: 0.25, tL: [-0.5, 0], kL: 0.5, tR: [0.4, 0], kR: 0.4, aL: [-1.55, 0.1], aR: [-1.55, -0.1], eL: -0.05, eR: -0.05 }),
  dizzy: (t) => ({ torso: Math.sin(t * 2) * 0.16, headX: 0.25, headY: Math.sin(t * 1.4) * 0.3, aR: [-1.7, 0.4], eR: -2.3 }),
  drink: () => ({ headX: -0.3, aR: [-1.25, 0.25], eR: -2.1 }),
  runup: (t) => { const s = Math.sin(t * 11); return { torso: 0.05, headX: -0.75, tL: [s * 0.8 - 0.1, 0], kL: 0.3 + Math.max(0, -Math.cos(t * 11)), tR: [-s * 0.8 - 0.1, 0], kR: 0.3 + Math.max(0, Math.cos(t * 11)), aL: [-2.4, 0.3], aR: [-2.4, -0.3] }; },
  sit: (t) => ({ hipY: 0.15, torso: 0.34, headX: 0.25, headY: Math.sin(t * 2.4) * 0.06, tR: [-1.9, -0.05], kR: 1.4, tL: [-1.45, 0.28], kL: 0.2, aL: [-1.0, -0.12], aR: [-1.05, 0.14], eL: -0.25, eR: -0.25 }),
  rest: () => ({ hipY: 0.15, torso: -0.05, tR: [-1.5, -0.08], kR: 0.05, tL: [-2.1, 0.2], kL: 2.0, aL: [0.45, 0.25], aR: [0.45, -0.25], eL: -0.1, eR: -0.1 }),
  kneel: () => ({ hipY: 0.36, torso: 0.2, headX: 0.15, tL: [-1.5, 0.05], kL: 1.55, tR: [0, -0.05], kR: 1.6, aL: [-0.55, 0.15], aR: [-0.55, -0.15], eL: -0.6, eR: -0.6 }),
  whistle: () => ({ aR: [-1.15, 0.3], eR: -2.0, aL: [0.02, 0.2] }),
  point: () => ({ aR: [-1.65, -0.12], eR: -0.02, aL: [0.02, 0.18] }),
  advantage: () => ({ aL: [-1.35, 0.2], aR: [-1.35, -0.2], eL: -0.05, eR: -0.05, torso: 0.1 }),
  cheer: (t) => ({ aL: [-0.2, 2.5 + Math.sin(t * 6) * 0.2], aR: [-0.2, -2.5 - Math.sin(t * 6) * 0.2], eL: -0.2, eR: -0.2 }),
  wave: (t) => ({ aR: [-0.2, -2.5 + Math.sin(t * 7) * 0.3], eR: -0.5 }),
  smile: () => ({}),
  talk: (t) => ({ torso: Math.sin(t * 2) * 0.03, headY: Math.sin(t * 1.3) * 0.15, aR: [-1.0 + Math.sin(t * 3.4) * 0.35, -0.25], eR: -1.1 + Math.sin(t * 5) * 0.35, aL: [-0.25, 0.2], eL: -0.5 }),
  listen: (t) => ({ hipY: 0.15, torso: 0.05, headX: -0.12 + Math.sin(t * 1.6) * 0.06, tR: [-1.9, -0.05], kR: 1.4, tL: [-1.45, 0.28], kL: 0.2, aL: [-0.8, -0.1], aR: [-0.8, 0.1], eL: -0.6, eR: -0.6 }),
  play: (t) => ({ torso: 0.2, tL: [-0.35, 0.1], kL: 0.45, tR: [-0.35, -0.1], kR: 0.45, aL: [-1.1 + Math.sin(t * 4.8) * 0.5, 0.3], aR: [-1.1 + Math.sin(t * 4.8) * 0.5, -0.3], eL: -0.5, eR: -0.5 }),
  reach: (t) => ({ hipY: 0.56, torso: 0.35 + Math.sin(t * 3) * 0.08, headX: 0.2, tL: [-1.55, 0.05], kL: 1.5, tR: [-1.55, -0.05], kR: 1.5, aL: [-1.35, 0.15], aR: [-1.35 + Math.sin(t * 3) * 0.2, -0.15], eL: -0.3, eR: -0.3 }),
  wheel: (t) => ({ hipY: 0.56, tL: [-1.55, 0.05], kL: 1.5, tR: [-1.55, -0.05], kR: 1.5, aL: [-0.25, 0.3], aR: [-0.25, -0.3], eL: -0.85, eR: -0.85, headY: Math.sin(t * 0.7) * 0.2 }),
  // Hentbolda top elde taşınır: sağ el topu önde tutar, bacaklar koşar.
  carry: (t) => { const s = Math.sin(t * 9); return { torso: 0.14, tL: [s * 0.6 - 0.1, 0], kL: 0.3 + Math.max(0, -Math.cos(t * 9)) * 0.8, tR: [-s * 0.6 - 0.1, 0], kR: 0.3 + Math.max(0, Math.cos(t * 9)) * 0.8, aR: [-1.0, -0.3], eR: -0.9, aL: [-s * 0.6, 0.3], eL: -0.9 }; },
  hug: () => ({ torso: 0.2, aL: [-1.2, -0.1], aR: [-1.2, 0.1], eL: -0.7, eR: -0.7 }),
};

const FACE = { smile: 'happy', sad: 'sad', sit: 'sad', lie: 'blink', dizzy: 'sad', trip: 'sad', cheer: 'happy', wave: 'happy', hug: 'happy' };
const SHIRT = [[0.146, -0.055], [0.15, -0.03], [0.145, 0.06], [0.148, 0.16], [0.16, 0.28], [0.157, 0.35], [0.12, 0.413], [0.062, 0.446]];
const DEEP = 0.76;
const shirtAt = (y) => { for (let i = 1; i < SHIRT.length; i++) if (y <= SHIRT[i][1]) { const [a, b] = [SHIRT[i - 1], SHIRT[i]]; return mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])); } return 0.06; };

function hand(skin, x) {
  // Hafif kıvrık dört parmak ve başparmak.
  const P = [{ g: ball(0.041, 14, 10), k: 1, color: skin, p: [0, -0.205, 0.002], s: [0.62, 1.05, 0.98] }];
  for (let i = 0; i < 4; i++) P.push({ g: cap(0.0125, 0.034, 6), k: 1, color: skin, p: [x * -0.004, -0.254 + Math.abs(i - 1.4) * 0.005, 0.03 - i * 0.0205], r: [0, 0, x * -0.22] });
  P.push({ g: cap(0.0135, 0.03, 8), k: 1, color: skin, p: [x * -0.012, -0.213, 0.043], r: [-0.65, 0, x * -0.25] });
  return P;
}
function shoe(o) {
  const sole = o.shoes === 0xe8e8ee ? 0x9aa3b5 : 0xf4f4f4, form = (h, w, l) => (v) => {
    const f = sat(v.z * 0.5 + 0.5); v.set(v.x * w * (0.86 + 0.2 * Math.sin(f * 2.6)), v.y > 0 ? v.y * mix(h, h * 0.62, ease(0.4, 0.95, f)) : v.y * 0.012, v.z * l);
  };
  return [
    { g: sculpt(18, 12, form(0.078, 0.054, 0.112)), color: (x, y, z) => (Math.abs(x) > 0.03 && Math.abs(z + 0.01) < 0.035 ? sole : o.shoes), p: [0, -0.315, 0.045] },
    { g: warp(new THREE.CylinderGeometry(1, 1, 0.026, 24), (v) => { const f = sat(v.z * 0.5 + 0.5); v.x *= 0.058 * (0.86 + 0.2 * Math.sin(f * 2.6)); v.z *= 0.117; }), color: sole, p: [0, -0.327, 0.045] },
    ...[0, 1, 2].map((i) => ({ g: cap(0.0045, 0.034, 6), color: sole, p: [0, -0.247 - i * 0.0085, 0.062 + i * 0.021], r: [0, 0, Math.PI / 2] })),
  ];
}

export function makeKid(o) {
  Q = o.low ? 0.56 : 1;
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const mesh = (parts, parent) => { const m = new THREE.Mesh(merge(parts), M); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const trim = o.trim ?? 0xffffff, cloth = shade(o.shirt, 0.86), long = o.sleeve !== undefined, sideStripe = (x) => (px, py, pz) => (px * x > 0.045 && Math.abs(pz) < 0.022 && !o.legs ? trim : o.shorts);
  const hips = joint(body, 0, BASE.hipY, 0);
  mesh([{ g: lathe([[0.07, -0.09], [0.13, -0.06], [0.137, -0.02], [0.118, 0.02]], 24), color: o.shorts, s: [1, 1, 0.8] }], hips);
  const torso = joint(hips, 0, 0.02, 0);
  if (o.skirt !== undefined) mesh([{ g: lathe([[0.235, -0.5], [0.225, -0.46], [0.19, -0.28], [0.16, -0.12], [0.135, 0.03]], 30, (a) => 0.045 * Math.sin(a * 9)), color: o.skirt, s: [1, 1, 0.86] }], hips);
  // Tişört: bel kıvrımları, bol etek, omuza yumuşak geçiş.
  const trunk = [
    { g: lathe(SHIRT, 36, (a, y) => 0.022 * Math.sin(a * 3 + 1) * sat(0.5 - y * 2.6)), color: (x, y) => (y < -0.043 ? cloth : o.shirt), s: [1.06, 1, DEEP] },
    { g: new THREE.TorusGeometry(0.063, 0.013, 8, 24), color: trim, p: [0, 0.442, 0.002], r: [Math.PI / 2 - 0.16, 0, 0], s: [1.04, 0.9, 1] },
    { g: lathe([[0.058, 0.4], [0.05, 0.45], [0.052, 0.53]], 16), color: shade(o.skin, 0.93), k: 1 },
  ];
  for (const x of [-1, 1]) trunk.push({ g: ball(0.064, 14, 10), color: o.shirt, p: [x * 0.11, 0.356, 0], s: [1.42, 0.86, 0.98] });
  if (o.whistle) {
    const chest = (y) => shirtAt(y) * DEEP + 0.006;
    const cord = new THREE.CatmullRomCurve3([[-0.066, 0.44, 0.01], [-0.058, 0.37, chest(0.37)], [0, 0.245, chest(0.245) + 0.004], [0.058, 0.37, chest(0.37)], [0.066, 0.44, 0.01]].map((q) => new THREE.Vector3(...q)));
    trunk.push({ g: new THREE.TubeGeometry(cord, 28, 0.0055, 6), color: 0x10131c });
    trunk.push({ g: ball(0.026, 14, 10), color: 0xd4dae4, p: [-0.008, 0.224, 0.132], s: [1, 1, 0.75] }, { g: cap(0.011, 0.034, 8), color: 0xaab3c4, p: [0.023, 0.235, 0.134], r: [0, 0, Math.PI / 2 - 0.15] });
  }
  // Giysi ayrıntıları: düğme sırası ve cepler (yetişkin), kemer.
  const front = (y) => shirtAt(y) * DEEP + 0.004;
  if (o.buttons) for (const y of [0.06, 0.14, 0.22, 0.3]) trunk.push({ g: ball(0.0125, 8, 6), color: o.buttons, k: 3, p: [0, y, front(y) + 0.004], s: [1, 1, 0.5] });
  if (o.pockets) for (const x of [-1, 1]) trunk.push({ g: cap(0.008, 0.06, 6), color: shade(o.shirt, 0.66), p: [x * 0.075, 0.1, front(0.1) - 0.008], r: [0, 0, Math.PI / 2] });
  if (o.legs) trunk.push({ g: new THREE.TorusGeometry(0.146, 0.007, 6, 32), color: shade(o.legs, 0.55), k: 3, p: [0, -0.035, 0], r: [Math.PI / 2, 0, 0], s: [1.06, 0.78, 1] });
  mesh(trunk, torso);
  // Sırt çantası ve saç: gövdenin hareketini gecikmeyle izler.
  let bag = null;
  if (o.bag) {
    bag = joint(torso, 0, 0.36, -0.115);
    mesh([
      { g: sculpt(24, 18, (v) => { const m = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)); v.lerp(v.clone().multiplyScalar(1 / m), 0.55); v.x *= 0.115; v.y *= 0.135; v.z *= 0.062; }), color: o.bag, p: [0, -0.14, -0.045] },
      { g: sculpt(18, 12, (v) => { v.x *= 0.082; v.y *= 0.062; v.z *= 0.028; }), color: shade(o.bag, 0.78), p: [0, -0.19, -0.11] },
      { g: new THREE.TorusGeometry(0.03, 0.008, 6, 16), color: shade(o.bag, 0.6), p: [0, 0.0, -0.035] },
    ], bag);
    for (const x of [-1, 1]) mesh([{ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.075, 0.0, -0.125], [0.11, 0.42, -0.07], [0.115, 0.405, 0.075], [0.11, 0.27, front(0.27) + 0.006], [0.125, 0.12, front(0.12) - 0.02]].map(([a, b, c]) => new THREE.Vector3(a * x, b, c))), 24, 0.012, 6), color: shade(o.bag, 0.72) }], torso);
  }
  if (o.number) for (const z of [1, -1]) {
    const g = new THREE.PlaneGeometry(z > 0 ? 0.13 : 0.17, z > 0 ? 0.13 : 0.17, 8, 6), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i) + 0.24, R = shirtAt(y) * 1.06; a.setXYZ(i, x * z, y, z * (Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * shirtAt(y) * DEEP + 0.0045)); }
    g.computeVertexNormals();
    torso.add(new THREE.Mesh(g, numberMat(o.number, false)));
  }
  const head = joint(torso, 0, 0.485, 0);
  mesh(headParts(o), head);
  let gaze = null, turned = 0, swing = 0, speed = 0, lastY = 0;
  const faceMap = paintFace(o), face = new THREE.Mesh(facePatch(), new THREE.MeshStandardMaterial({ map: faceMap, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 }));
  face.position.copy(HEAD); face.receiveShadow = true; head.add(face);
  head.scale.setScalar(1.13);
  const arm = (x) => {
    const s = joint(torso, x * 0.185, 0.385, 0);
    const upper = [
      { g: lathe([[0.066, -0.155], [0.067, -0.145], [0.062, -0.08], [0.06, -0.02], [0.044, 0.022], [0.004, 0.036]], 20, (a, y) => 0.05 * Math.sin(a * 3) * sat(-y * 7)), color: (px, y) => (y < -0.138 && !long ? trim : o.shirt) },
      { g: lathe([[0.03, -0.262], [0.041, -0.235], [0.042, -0.18], [0.047, -0.1]], 16), color: o.sleeve ?? o.skin, k: long ? 0 : 1 },
    ];
    mesh(upper, s);
    const e = joint(s, 0, -0.22, 0);
    const low = [{ g: lathe([[0.024, -0.19], [0.0285, -0.165], [0.038, -0.08], [0.042, -0.02], [0.036, 0.022], [0.006, 0.04]], 16), color: o.sleeve ?? o.skin, k: long ? 0 : 1 }, ...hand(o.skin, x)];
    if (long) low.push({ g: new THREE.TorusGeometry(0.027, 0.009, 6, 16), color: shade(o.sleeve, 0.8), p: [0, -0.166, 0], r: [Math.PI / 2, 0, 0] });
    if (o.watch && x < 0) low.push({ g: new THREE.TorusGeometry(0.031, 0.009, 8, 20), color: 0x10131c, p: [0, -0.148, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 1.5] }, { g: new THREE.CylinderGeometry(0.02, 0.02, 0.012, 18), color: 0x3fc1ff, p: [x * 0.036, -0.148, 0], r: [0, 0, Math.PI / 2] });
    mesh(low, e);
    return [s, e];
  };
  const leg = (x) => {
    const th = joint(hips, x * 0.078, -0.02, 0), bare = o.legs ?? o.skin;
    mesh([
      { g: lathe(o.legs ? [[0.058, -0.29], [0.066, -0.2], [0.075, -0.08], [0.068, 0.01], [0.03, 0.05]] : [[0.083, -0.2], [0.085, -0.188], [0.079, -0.1], [0.067, 0.01], [0.03, 0.05]], 22, (a, y) => 0.045 * Math.sin(a * 3 + 0.6) * sat(-y * 6)), color: sideStripe(x) },
      { g: lathe([[0.02, -0.36], [0.046, -0.335], [0.053, -0.3], [0.051, -0.25], [0.062, -0.14]], 18), color: bare, k: o.legs ? 0 : 1, p: [0, 0, 0.002] },
    ], th);
    const kn = joint(th, 0, -0.31, 0);
    mesh([
      { g: lathe([[0.034, -0.27], [0.036, -0.23], [0.051, -0.13], [0.051, -0.06], [0.048, 0.01], [0.01, 0.045]], 18), color: o.legs && o.socks === o.legs ? o.legs : bare, k: o.legs ? 0 : 1, p: [0, 0, -0.004] },
      { g: lathe([[0.041, -0.285], [0.041, -0.24], [0.055, -0.14], [0.055, -0.085], [0.052, -0.07]], 18), color: (px, y) => (y > -0.1 && y < -0.085 && !o.legs ? trim : o.socks), p: [0, 0, -0.004] },
      ...shoe(o).map((part) => ({ ...part, k: 3 })),
    ], kn);
    return [th, kn];
  };
  const [sL, eL] = arm(1), [sR, eR] = arm(-1), [tL, kL] = leg(1), [tR, kR] = leg(-1);
  body.scale.set((o.scale ?? 1) * (o.broad ?? 1), o.scale ?? 1, (o.scale ?? 1) * (o.broad ?? 1));

  const cur = JSON.parse(JSON.stringify(BASE));
  let name = 'idle', clock = Math.random() * 6, shownFace = '';
  const setFace = () => {
    let k = FACE[name] ?? (gaze !== null ? 'happy' : 'calm');
    if (k === 'happy' && gaze !== null && clock % 3.7 < 0.13) k = 'blink';
    if ((k === 'calm' || k === 'sad') && clock % 3.7 < 0.13) k = 'blink';
    if (k === shownFace) return;
    shownFace = k; faceMap.offset.set((E[k] % 2) * 0.5, E[k] < 2 ? 0.5 : 0);
  };
  const apply = () => {
    hips.position.y = cur.hipY; hips.rotation.x = cur.hip; torso.rotation.x = cur.torso; head.rotation.set(cur.headX, cur.headY, 0);
    sL.rotation.set(cur.aL[0], 0, cur.aL[1]); sR.rotation.set(cur.aR[0], 0, cur.aR[1]); eL.rotation.x = cur.eL; eR.rotation.x = cur.eR;
    tL.rotation.set(cur.tL[0], 0, cur.tL[1]); tR.rotation.set(cur.tR[0], 0, cur.tR[1]); kL.rotation.x = cur.kL; kR.rotation.x = cur.kR;
  };
  return {
    root,
    // Yön denetimi: başın kalçaya göre yüksekliği (eksi ise figür baş aşağıdır).
    upright(v) { head.updateWorldMatrix(true, false); const top = head.getWorldPosition(v).y; return top - hips.getWorldPosition(v).y; },
    pose: () => ({ name, ...cur }),
    play(n) { if (POSES[n]) name = n; },
    // Sağ elin dünyadaki yeri (top elde durur).
    hand(v) { eR.updateWorldMatrix(true, false); return eR.localToWorld(v.set(0.02, -0.28, 0.06)); },
    anim: () => name,
    /** Başı verilen açıya çevirir (gövdeye göre); null: bırakır. */
    lookAt(a) { gaze = a === null ? null : Math.max(-0.42, Math.min(0.42, a * 0.6)); },
    update(dt, snap = false) {
      clock += dt;
      const goal = { ...BASE, ...POSES[name](clock) }, k = snap ? 1 : 1 - Math.exp(-dt * 16);
      for (const key of Object.keys(BASE)) {
        if (Array.isArray(BASE[key])) { cur[key][0] += (goal[key][0] - cur[key][0]) * k; cur[key][1] += (goal[key][1] - cur[key][1]) * k; }
        else cur[key] += (goal[key] - cur[key]) * k;
      }
      apply(); setFace();
      // Nefes, başını çevirme ve ikincil hareket.
      const s = Math.min(dt, 0.05), ease4 = 1 - Math.exp(-s * 6);
      turned += ((gaze ?? 0) - turned) * ease4;
      if (Math.abs(turned) > 0.01) head.rotation.y = head.rotation.y * (gaze === null ? 1 : 0.2) + turned;
      torso.scale.set(1 + 0.008 * Math.sin(clock * 2.1), 1 + 0.006 * Math.sin(clock * 2.1), 1 + 0.016 * Math.sin(clock * 2.1));
      if (s > 0) {
        const move = (hips.position.y - lastY) / s; lastY = hips.position.y;
        speed += (-move * 0.5 - swing * 90 - speed * 9) * s; swing = Math.max(-0.35, Math.min(0.35, swing + speed * s));
        if (bag) bag.rotation.x = swing + (name === 'run' || name === 'walk' || name === 'holdwalk' ? 0.1 + 0.09 * Math.sin(clock * 14) : 0);
      }
    },
  };
}
