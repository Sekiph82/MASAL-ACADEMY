// İyilik Şehri — ada: zemin, deniz, ırmak, köprü, evler, ağaçlar, eşyalar. Bütün biçim ve dokular kodla yapılır.
// Yerleşim, kamera ve “yürüyerek yap” düzeni mintdotgg/mint-playground “boulder-cove” (MIT, 6d6f979d) oyunundan
// uyarlandı; lisans: game/THIRD_PARTY/boulder-cove-LICENSE. Model, resim, müzik ve metin alınmadı.
import * as THREE from './assets/three/three.module.js';
const CPU = { willReadFrequently: true }; // GPU sıfırlanınca doku tuvalleri silinmesin
import * as G from './grafik.js';

export const RIVER = { x0: 10.4, x1: 15.4, z: -1.5, half: 1.5 };
export const RADIUS = 28.4;

// ——— dokular ———
const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
function canvasTex(size, draw, repeat = 1) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  draw(cv.getContext('2d', CPU), size);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 4;
  return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const speck = (base, tones, n, r0, r1, repeat) => canvasTex(256, (c, S) => {
  c.fillStyle = hex(base); c.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) { c.fillStyle = hex(tones[i % tones.length]); c.globalAlpha = 0.35 + rnd() * 0.4; const x = rnd() * S, y = rnd() * S, r = r0 + rnd() * (r1 - r0); for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { c.beginPath(); c.ellipse(x + dx, y + dy, r, r * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); c.fill(); } }
}, repeat);
const stripes = (base, line, rows, cols, stagger) => canvasTex(256, (c, S) => {
  c.fillStyle = hex(base); c.fillRect(0, 0, S, S);
  const h = S / rows, w = S / cols;
  for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
    const x = i * w + (stagger && j % 2 ? w / 2 : 0);
    c.fillStyle = `rgba(255,255,255,${rnd() * 0.16})`; c.fillRect(x, j * h, w, h);
    c.strokeStyle = hex(line); c.lineWidth = 4; c.strokeRect(x, j * h, w, h);
  }
});

// Kamera ile çocuk arasında kalan çatı, ağaç ve duvarlar o noktada seyrelir: çocuk her zaman görünür.
const SEE = { value: new THREE.Vector3(0, -99, 0) };
/** El hareketi sürerken 1: çocuktan yakın duran evler bütün olarak kalkar, sahne açık görünür. */
const ACT = { value: 0 };
// sway: 'leaf' yaprak (rüzgârda titrer, arkadan gelen ışığı geçirir), 'grass' ot, 'cloth' asılı kumaş.
const SWAY = {
  leaf: `vec3 wp = (modelMatrix * vec4(transformed, 1.0)).xyz;
    transformed.x += uWind * (sin(uTime * 1.5 + wp.x * 0.45 + wp.z * 0.6) * 0.05 + sin(uTime * 4.1 + wp.x * 5.0 + wp.y * 4.0) * 0.018);
    transformed.z += uWind * sin(uTime * 3.3 + wp.z * 5.0 + wp.y * 3.0) * 0.018;`,
  grass: `vec2 root = vec2(0.0);
    #ifdef USE_INSTANCING
    root = instanceMatrix[3].xz;
    #endif
    float bend = uWind * max(0.0, transformed.y + 0.16) * (sin(uTime * 2.1 + root.x * 0.5 + root.y * 0.4) * 0.34 + sin(uTime * 0.7 + root.x * 0.11) * 0.2);
    transformed.x += bend; transformed.z += bend * 0.5;`,
  cloth: `float hang = 1.0 - uv.y;
    transformed.z += uWind * hang * (sin(uTime * 3.0 + position.x * 3.0 + modelMatrix[3].x) * 0.11 + sin(uTime * 1.3 + modelMatrix[3].z) * 0.09);`,
};
export function seeThrough(m, sway, fore = false, ray = true) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uKid = SEE; sh.uniforms.uAct = ACT; sh.uniforms.uTime = G.U.time; sh.uniforms.uWind = G.U.wind;
    if (sway) sh.vertexShader = `uniform float uTime, uWind;\n${sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n{ ${SWAY[sway]} }`)}`;
    if (sway === 'leaf' || sway === 'grass') sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    totalEmissiveRadiance += diffuseColor.rgb * vec3(0.8, 1.0, 0.55) * (0.06 + 0.22 * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.0));`);
    sh.vertexShader = `uniform vec3 uKid;\nuniform float uAct;\nattribute vec2 aBase;\nvarying vec3 vSee;\n${sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    ${fore ? `// Kamera ile çocuk arasındaki direk ve servi bütün olarak kalkar.
    { vec2 eye = cameraPosition.xz, run = uKid.xz - eye; float along = dot(aBase - eye, run) / max(dot(run, run), 0.01); if (along < 0.97 && length(aBase - eye - run * along) < 5.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }` : `if (uAct > 0.5 && dot(aBase, aBase) > 0.0) { vec2 eye = cameraPosition.xz, run = uKid.xz - eye; float along = dot(aBase - eye, run) / max(dot(run, run), 0.01); if (along < 0.85 && length(aBase - eye - run * along) < 16.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`}
    vec4 seeAt = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
    seeAt = instanceMatrix * seeAt;
    #endif
    vSee = (modelMatrix * seeAt).xyz;`)}`;
    sh.fragmentShader = `uniform vec3 uKid;\nvarying vec3 vSee;\n${sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    // Yere yakın yüzeyler biraz koyulaşır (ortam kapanması).
    if (vSee.y > 0.07) diffuseColor.rgb *= mix(0.7, 1.0, smoothstep(0.05, 0.85, vSee.y));`).replace('void main() {', `void main() {
    if (${ray ? 'vSee.y > 0.45' : 'false'}) {
      vec3 ray = uKid - cameraPosition;
      float along = dot(vSee - cameraPosition, ray) / dot(ray, ray);
      if (along > 0.0 && along < 0.9) {
        vec3 away = vSee - cameraPosition - ray * along;
        away.y *= 0.45; // çocuğun boyu kadar: ince direkler de baştan ayağa seyrelir
        float off = length(away);
        // Yalnız çocuğun çevresinde dar bir pencere; büyük engellerde kamera yükselir, ağaç tepesi gizlenir.
        float keep = smoothstep(0.75, 1.25, off);
        if (fract(dot(floor(gl_FragCoord.xy), vec2(0.7548776662, 0.5698402910))) > keep + 0.14) discard;
      }
    }`)}`;
  };
  m.userData.fore = fore;
  m.customProgramCacheKey = () => `see-${sway || ''}${fore ? '-f' : ''}${ray ? '' : '-n'}`;
  return m;
}
const mats = new Map();
export const mat = (color, extra = {}) => {
  const k = `${color}:${JSON.stringify(extra, (key, v) => (v?.isTexture ? v.uuid : v))}`;
  const bumps = extra.map?.userData.normal;
  if (!mats.has(k)) mats.set(k, seeThrough(new THREE.MeshStandardMaterial({ color, roughness: bumps ? 1 : 0.85, ...(bumps ? { normalMap: bumps, roughnessMap: extra.map.userData.rough } : {}), ...extra })));
  return mats.get(k);
};
const leafMat = (color, fore = false) => { const k = `leaf:${color}:${fore}`; if (!mats.has(k)) mats.set(k, seeThrough(new THREE.MeshStandardMaterial({ color, roughness: 0.82 }), 'leaf', fore, !fore)); return mats.get(k); };
/** Ön plana gelince seyrelen direk ve gövde. */
const post = (color, extra = {}) => { const k = `fore:${color}`; if (!mats.has(k)) mats.set(k, seeThrough(new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra }), undefined, true, false)); return mats.get(k); };
/** Cilalı (ıslak taş, tekne boyası) yüzey. */
const glossy = (color, extra = {}) => { const k = `gloss:${color}`; if (!mats.has(k)) mats.set(k, seeThrough(new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.12, ...extra }))); return mats.get(k); };
export const windowMat = () => mat(0x8fd0ea, { roughness: 0.08, metalness: 0.35, emissive: 0x20485a });
export const CHIMNEYS = [];
let TEX;
const textures = () => { if (!TEX) makeTextures(); return TEX; };
const makeTextures = () => (TEX = {
  grass: speck(0x7fbf5a, [0x6aa847, 0x94d06c, 0x5f9c45, 0xa9d97a], 900, 2, 9, 14),
  sand: speck(0xf0d9a2, [0xe2c585, 0xfbe9bd, 0xd4b473], 800, 1, 4, 10),
  path: speck(0xd8b98a, [0xc4a272, 0xe8d0a6, 0xad8d63], 420, 4, 14, 1),
  wall: speck(0xffffff, [0xe9e3da, 0xf6f1ea, 0xd9d2c6], 500, 2, 8, 2),
  roof: stripes(0xffffff, 0xb9a99a, 8, 6, true),
  wood: stripes(0xffffff, 0x9b8a76, 6, 1, false),
  stone: stripes(0xffffff, 0x8f8a82, 5, 4, true),
}, Object.entries({ grass: [2.2, 0.95], sand: [2.4, 0.95], path: [2.6, 0.9], wall: [1.8, 0.9], roof: [3.5, 0.6], wood: [2.5, 0.65], stone: [3.5, 0.75] }).forEach(([k, v]) => G.relief(TEX[k], ...v)), TEX);

const mesh = (g, m, x = 0, y = 0, z = 0, parent, shadow = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; parent?.add(o); return o; };
export const box = (w, h, d, m, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
export const cyl = (r0, r1, h, m, x, y, z, parent, seg = 12) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z, parent);
export const ball = (r, m, x, y, z, parent, seg = 14) => mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg - 4)), m, x, y, z, parent);
const group = (x, z, parent, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent?.add(g); return g; };

/** Ön plan nesnesinin her köşesine ayak noktası yazılır: gölgelendirici nesneyi bütün olarak gizleyebilsin. */
function tagHouse(group) {
  group.updateWorldMatrix(true, true);
  const p = group.getWorldPosition(new THREE.Vector3());
  group.traverse((o) => {
    if (!o.isMesh || o.material.userData.fore) return;
    o.geometry = o.geometry.clone();
    const n = o.geometry.attributes.position.count, a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { a[i * 2] = p.x; a[i * 2 + 1] = p.z; }
    o.geometry.setAttribute('aBase', new THREE.BufferAttribute(a, 2));
  });
}
function tagFore(group) {
  group.updateWorldMatrix(true, true);
  const p = group.getWorldPosition(new THREE.Vector3());
  group.traverse((o) => {
    if (!o.isMesh || !o.material.userData.fore) return;
    o.geometry = o.geometry.clone();
    const n = o.geometry.attributes.position.count, a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { a[i * 2] = p.x; a[i * 2 + 1] = p.z; }
    o.geometry.setAttribute('aBase', new THREE.BufferAttribute(a, 2));
  });
}
/** Köşeleri yuvarlatılmış kutu: duvarlar yumuşak görünür. */
export function soft(w, h, d, r, m, x, y, z, parent, seg = 4) {
  if (seg <= 2) return mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent); // ince pervaz ve dikmede yuvarlatma görünmez; üçgen harcanmaz
  const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), a = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i);
    // Köşeye yakın köşe noktaları yuvarlağın üstüne taşınır.
    const snap = (q, half, inner) => (Math.abs(q) > inner * 0.5 ? Math.sign(q) * (Math.abs(q) > half - 1e-4 ? half : inner) : q);
    v.set(snap(v.x, w / 2, hx), snap(v.y, h / 2, hy), snap(v.z, d / 2, hz));
    c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); a.setXYZ(i, v.x, v.y, v.z);
  }
  return mesh(g, m, x, y, z, parent, w * h * d > 1); // ince pervaz ve kiremit gölge çizimine girmez
}
// ——— yapılar ———
/** Kiremit çatılı, pencereli ev; kapısı +z yönünde. */
export function house(parent, { x, z, ry = 0, w = 4.4, d = 3.6, h = 2.6, wall = 0xfff1d8, roof = 0xd9694c, door = 0x8a5a3a, steps = false, sign, bare = false }) {
  const T = textures(), g = group(x, z, parent, ry);
  const base = steps ? 0.45 : 0;
  const trim = mat(0x8a5f3e, { map: T.wood }), cream = mat(0xfdf6e6), stone = mat(0xbfb4a4, { map: T.stone });
  if (steps) { soft(w + 0.3, base, d + 0.3, 0.07, stone, 0, base / 2, 0, g); for (let i = 0; i < 3; i++) box(1.5, 0.15 * (3 - i), 0.3, mat(0xcfc4b2, { map: T.stone }), 0, 0.075 * (3 - i), d / 2 + 0.3 + i * 0.3, g); }
  soft(w, h, d, 0.14, mat(wall, { map: T.wall }), 0, base + h / 2, 0, g);
  // Taş etek, köşe dikmeleri, saçak altı kirişi: duvarın derinliği olsun.
  if (!steps) for (const [pw, pd, px, pz] of [[w + 0.14, 0.14, 0, d / 2], [w + 0.14, 0.14, 0, -d / 2], [0.14, d, w / 2, 0], [0.14, d, -w / 2, 0]]) if (!bare || pz <= 0) soft(pw, 0.28, pd, 0.06, stone, px, 0.14, pz, g, 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) soft(0.17, h, 0.17, 0.06, trim, sx * (w / 2 - 0.05), base + h / 2, sz * (d / 2 - 0.05), g, 2);
  for (const sz of [-1, 1]) box(w + 0.1, 0.16, 0.1, trim, 0, base + h - 0.08, sz * (d / 2 + 0.02), g);
  const rise = 1.25, slope = Math.hypot(d / 2 + 0.35, rise), tilt = Math.atan2(rise, d / 2 + 0.35), roofMat = mat(roof, { map: T.roof });
  for (const s of [-1, 1]) {
    const side = group(0, s * (d / 4 + 0.17), g); side.position.y = base + h + rise / 2; side.rotation.x = s * tilt;
    box(w + 0.6, 0.1, slope + 0.12, roofMat, 0, -0.03, 0, side);
    // Üst üste binen kiremit sıraları (alt sıra saçaktan taşar).
    const rows = 6, step = (slope + 0.12) / rows;
    for (let i = 0; i < rows; i++) { const tile = box(w + 0.66, 0.09, step + 0.07, roofMat, 0, 0.06, s * (-(slope + 0.12) / 2 + step * (i + 0.5)), side); tile.rotation.x = -s * 0.07; const uv = tile.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, (uv.getY(k) + i) / 8); /* her sırada dokunun tek kiremit dizisi; yoksa ince çizgiye sıkışır */ }
    box(w + 0.7, 0.14, 0.1, trim, 0, -0.06, s * (slope / 2 + 0.07), side);
    for (const sx of [-1, 1]) soft(0.14, 0.17, slope + 0.16, 0.05, trim, sx * (w / 2 + 0.34), 0.02, 0, side, 2);
  }
  cyl(0.11, 0.11, w + 0.62, mat(0xa84d38), 0, base + h + rise + 0.03, 0, g, 10).rotation.z = Math.PI / 2;
  const gable = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise - 0.05)]);
  for (const s of [-1, 1]) mesh(new THREE.ShapeGeometry(gable), mat(wall, { map: T.wall, side: THREE.DoubleSide }), s * w / 2, base + h, 0, g).rotation.y = s * Math.PI / 2;
  soft(0.45, 0.9, 0.45, 0.06, mat(0xb56a50, { map: T.stone }), w * 0.28, base + h + rise * 0.8, -0.4, g, 2);
  soft(0.6, 0.12, 0.6, 0.04, stone, w * 0.28, base + h + rise * 0.8 + 0.48, -0.4, g, 2);
  if (!bare) CHIMNEYS.push([x + Math.cos(ry) * w * 0.28 - Math.sin(ry) * 0.4, base + h + rise * 0.8 + 0.5, z - Math.sin(ry) * w * 0.28 - Math.cos(ry) * 0.4]);
  if (!bare) {
  // Kapı: duvardan çıkan söve ve lento, kemer, iki tabla, eşik.
  box(0.92, 1.62, 0.08, mat(door, { map: T.wood }), 0, base + 0.81, d / 2 + 0.03, g);
  for (const sx of [-1, 1]) soft(0.14, 1.66, 0.24, 0.05, cream, sx * 0.53, base + 0.83, d / 2 + 0.06, g, 2);
  const arch = mesh(new THREE.TorusGeometry(0.53, 0.08, 6, 14, Math.PI), cream, 0, base + 1.64, d / 2 + 0.1, g); arch.scale.y = 0.55; arch.castShadow = false;
  mesh(new THREE.CircleGeometry(0.47, 20, 0, Math.PI), mat(door, { map: T.wood }), 0, base + 1.62, d / 2 + 0.075, g, false).scale.y = 0.55;
  // Tablalar kapıya gömülü: koyu oyuk, içinde kapı renginde düz yüz (dışarı taşmaz).
  for (const py of [0.45, 1.18]) { box(0.62, 0.54, 0.012, mat(new THREE.Color(door).multiplyScalar(0.72).getHex(), { map: T.wood }), 0, base + py, d / 2 + 0.067, g); box(0.5, 0.42, 0.012, mat(new THREE.Color(door).multiplyScalar(1.06).getHex(), { map: T.wood }), 0, base + py - 0.015, d / 2 + 0.07, g); }
  soft(1.34, 0.13, 0.42, 0.05, stone, 0, base + 0.065, d / 2 + 0.2, g, 2);
  ball(0.06, mat(0xf2c85b, { metalness: 0.5, roughness: 0.3 }), 0.3, base + 0.84, d / 2 + 0.14, g, 8).castShadow = false;
  }
  const pane = (px, py, pz, turn) => {
    const q = group(px, pz, g, turn); q.position.y = py;
    box(0.76, 0.76, 0.06, windowMat(), 0, 0, 0, q);
    for (const s of [-1, 1]) { box(0.11, 0.9, 0.18, cream, s * 0.43, 0, 0.03, q); box(0.97, 0.11, 0.18, cream, 0, s * 0.43, 0.03, q); }
    soft(1.08, 0.07, 0.2, 0.03, cream, 0, -0.49, 0.04, q, 2); soft(1.14, 0.14, 0.2, 0.05, trim, 0, 0.55, 0.05, q, 2);
    box(0.78, 0.07, 0.12, mat(0xfdf6e6), 0, 0, 0, q); box(0.07, 0.78, 0.12, mat(0xfdf6e6), 0, 0, 0, q);
    for (const s of [-1, 1]) { soft(0.24, 0.92, 0.09, 0.03, mat(0x5f9e8f, { map: T.wood }), s * 0.64, 0, 0.04, q, 2); for (let k = -2; k <= 2; k++) box(0.18, 0.035, 0.03, mat(0x4b8274), s * 0.64, k * 0.16, 0.09, q); }
    soft(1.0, 0.18, 0.22, 0.05, mat(0x9a6a46), 0, -0.68, 0.24, q, 2);
    for (let i = 0; i < 5; i++) ball(0.09, mat([0xef6a6a, 0xffd25c, 0xf59ac0][i % 3]), -0.36 + i * 0.18, -0.54, 0.27, q, 8).castShadow = false;
  };
  for (const s of [-1, 1]) { if (!bare) pane(s * (w / 2 - 0.85), base + 1.45, d / 2 + 0.03, 0); pane(s * (w / 2 + 0.03), base + 1.45, -0.2, s * Math.PI / 2); }
  if (sign) { const t = canvasTex(256, (c, S) => { c.fillStyle = '#7a4d2c'; c.fillRect(0, 0, S, S); c.fillStyle = '#fff3d6'; c.font = 'bold 62px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; sign.split(' ').forEach((word, i, a) => c.fillText(word, S / 2, S / 2 + (i - (a.length - 1) / 2) * 70)); }); mesh(new THREE.PlaneGeometry(1.3, 0.7), mat(0xffffff, { map: t }), 0, base + 2.2, d / 2 + 0.1, g); }
  tagHouse(g);
  return g;
}
export function stall(parent, x, z, ry = 0) {
  const g = group(x, z, parent, ry), wood = mat(0xc08a5a, { map: textures().wood });
  box(2.6, 0.8, 1.1, wood, 0, 0.4, 0, g);
  for (const sx of [-1.2, 1.2]) for (const sz of [-0.45, 0.45]) cyl(0.06, 0.06, 2.3, wood, sx, 1.15, sz, g, 8);
  for (let i = 0; i < 7; i++) { const a = box(0.4, 0.07, 1.5, mat(i % 2 ? 0xfff2dc : 0xe4735a), -1.2 + i * 0.4, 2.35, 0.1, g); a.rotation.x = 0.22; }
  for (let i = 0; i < 16; i++) ball(0.13, mat([0xe4573f, 0xf2a23c, 0x8dbb45, 0xf6d04d][i % 4]), -1.05 + (i % 8) * 0.3, 0.92 + (i > 7 ? 0.02 : 0), (i > 7 ? 0.2 : -0.18), g, 8);
  return g;
}
export function bench(parent, x, z, ry = 0) {
  const g = group(x, z, parent, ry), wood = mat(0xb9804f, { map: textures().wood }), iron = mat(0x4d5a63, { metalness: 0.4 });
  for (const s of [-0.22, 0, 0.22]) box(1.8, 0.07, 0.18, wood, 0, 0.5, s, g);
  for (const y of [0.78, 1.0]) box(1.8, 0.15, 0.06, wood, 0, y, -0.34, g);
  for (const s of [-0.75, 0.75]) { box(0.08, 0.5, 0.55, iron, s, 0.25, 0, g); box(0.07, 0.65, 0.07, iron, s, 0.8, -0.36, g); }
  return g;
}
export function lamp(parent, x, z) {
  const g = group(x, z, parent);
  cyl(0.06, 0.1, 2.4, post(0x3f5058, { metalness: 0.6, roughness: 0.38 }), 0, 1.2, 0, g, 14);
  const glow = seeThrough(new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffc45a, emissiveIntensity: 0.15 }), undefined, true, false);
  mesh(new THREE.SphereGeometry(0.21, 16, 12), glow, 0, 2.56, 0, g, false).scale.y = 1.15;
  cyl(0.04, 0.29, 0.2, post(0x3f5058), 0, 2.86, 0, g, 16); cyl(0.13, 0.09, 0.09, post(0x3f5058), 0, 2.33, 0, g, 12);
  glow.userData.at = [x, 2.56, z];
  tagFore(g);
  return glow;
}
export function well(parent, x, z) {
  const g = group(x, z, parent), stone = mat(0xbdb6aa, { map: textures().stone });
  mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.75, 16, 1, true), mat(0xbdb6aa, { map: textures().stone, side: THREE.DoubleSide }), 0, 0.375, 0, g);
  mesh(new THREE.TorusGeometry(0.95, 0.12, 8, 24), stone, 0, 0.76, 0, g).rotation.x = Math.PI / 2;
  mesh(new THREE.CircleGeometry(0.92, 20), mat(0x3b7f9c, { roughness: 0.15 }), 0, 0.5, 0, g, false).rotation.x = -Math.PI / 2;
  for (const s of [-0.85, 0.85]) box(0.14, 1.9, 0.14, mat(0x9a6a46), s, 0.95, 0, g);
  for (const s of [-1, 1]) box(2.2, 0.08, 0.75, mat(0xd9694c, { map: textures().roof }), 0, 2.02, s * 0.3, g).rotation.x = s * 0.5;
  return g;
}
export function fountain(parent, x, z) {
  const g = group(x, z, parent), stone = mat(0xd9d0c0, { map: textures().stone });
  cyl(1.25, 1.35, 0.45, stone, 0, 0.22, 0, g, 24);
  mesh(new THREE.CircleGeometry(1.1, 24), mat(0x6cc5df, { roughness: 0.15 }), 0, 0.46, 0, g, false).rotation.x = -Math.PI / 2;
  cyl(0.16, 0.22, 1.1, stone, 0, 0.9, 0, g); cyl(0.55, 0.2, 0.25, stone, 0, 1.5, 0, g, 20);
  return g;
}
function fence(parent, x0, z0, x1, z1) {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.55)), white = mat(0xfbf3e2, { map: textures().wood }), ry = -Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i <= n; i++) box(0.11, 0.75, 0.11, white, x0 + (x1 - x0) * i / n, 0.375, z0 + (z1 - z0) * i / n, parent);
  for (const y of [0.3, 0.6]) { const r = box(Math.hypot(x1 - x0, z1 - z0), 0.08, 0.05, white, (x0 + x1) / 2, y, (z0 + z1) / 2, parent); r.rotation.y = ry; }
}

// ——— bitkiler ———
// Elma, incir ve selvi: SamG-Coder/ProcThreeTree (MIT) ile üretildi; lisans: game/THIRD_PARTY/procthreetree-LICENSE.
// .agac dosyası: gövde ve yaprak için konum, doku yeri, sıra ve yön (sıkıştırılmış); dokular webp.
async function loadTree(ad) {
  const tex = (k) => new THREE.TextureLoader().loadAsync(`assets/agaclar/${ad}-${k}.webp`).then((x) => { x.colorSpace = THREE.SRGBColorSpace; x.flipY = false; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x; });
  const [buf, leafTex, barkTex] = await Promise.all([fetch(`assets/agaclar/${ad}.agac`).then((r) => r.arrayBuffer()), tex('yaprak'), tex('kabuk')]);
  const len = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), out = { leafTex, barkTex };
  let at = 4 + len;
  const take = (T, n) => { const a = new T(buf, at, n); at += Math.ceil(a.byteLength / 4) * 4; return a; };
  for (const [k, h] of Object.entries(head)) {
    const g = new THREE.BufferGeometry(), p = Float32Array.from(take(Int16Array, h.n * 3), (v) => (v / 32767) * h.s), u = Float32Array.from(take(Uint16Array, h.n * 2), (v, i) => h.u0[i & 1] + (v / 65535) * h.u1[i & 1]);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    g.setIndex(new THREE.BufferAttribute(take(Uint16Array, h.i), 1)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(take(Int8Array, h.n * 3), (v) => v / 127), 3));
    out[k] = g;
  }
  return out;
}
const TREES = Object.fromEntries(await Promise.all(['elma', 'incir', 'selvi'].map(async (k) => [k, await loadTree(k)])));
const treeMat = (ad, part, fore) => { const k = `tree:${ad}:${part}`; if (!mats.has(k)) mats.set(k, part === 'leaf' ? seeThrough(new THREE.MeshStandardMaterial({ map: TREES[ad].leafTex, color: new THREE.Color(1.9, 1.9, 1.6), roughness: 0.85, alphaTest: 0.4, side: THREE.DoubleSide }), 'leaf', fore, !fore) : seeThrough(new THREE.MeshStandardMaterial({ map: TREES[ad].barkTex, color: new THREE.Color(1.7, 1.45, 1.2), roughness: 0.95 }), undefined, fore, !fore)); return mats.get(k); };
// Yaprak kütlesi: hafif dalgalı yuvarlak; normaller merkezden dışa, böylece köşe ve yüz görünmez.
const leafGeo = new THREE.SphereGeometry(1, 11, 8), farLeaf = new THREE.SphereGeometry(1, 10, 7);
{ const a = leafGeo.attributes.position, n = leafGeo.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); v.multiplyScalar(1 + 0.07 * Math.sin(v.x * 7) * Math.sin(v.y * 6 + 1) * Math.sin(v.z * 7 + 2)); a.setXYZ(i, v.x, v.y, v.z); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
/** Meyveyi, baktığı yöndeki en dış yaprağın üstüne taşır (taç dolgun olduğu için içeride kaybolmasın). */
function onLeaves(f, leaf, turn) {
  const a = leaf.attributes.position, c = new THREE.Vector3(0, 0.55, 0), d = f.position.clone().sub(c).normalize(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(); let far = 0.6;
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyAxisAngle(up, turn); v.y -= 2.25; v.sub(c); const t = v.dot(d); if (t > far && v.addScaledVector(d, -t).length() < 0.22) far = t; }
  f.position.copy(c).addScaledVector(d, far);
}
/** Meyve ağacı: sallanabilir taç, dallarda görünen meyveler. */
const parts = {};
/** Yaprakların beşte biri ve taç içinde kalan ince dallar çizilmez. */
const fruitParts = (ad) => (parts[ad] ||= (() => {
  const leaf = TREES[ad].leaf.clone(), ix = leaf.index.array; leaf.setIndex([...ix].filter((_, i) => Math.floor(i / 6) % 5 !== 0));
  return { leaf, bark: trunkOnly(TREES[ad].bark, 2.9) };
})());
export function fruitTree(parent, x, z, kind) {
  const g = group(x, z, parent), crown = new THREE.Group();
  const ad = kind === 'apple' ? 'elma' : 'incir', turn = x * 1.3 + z;
  // Taç gizlenince dallar da kesilir: yalnız gövde kalır, kurumuş ağaç görünümü olmaz.
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 100), key = `bark:${x}:${z}`;
  mats.set(key, seeThrough(new THREE.MeshStandardMaterial({ map: TREES[ad].barkTex, color: new THREE.Color(1.7, 1.45, 1.2), roughness: 0.95, clippingPlanes: [cut] })));
  const bark = mesh(fruitParts(ad).bark, mats.get(key), 0, 0, 0, g, false); bark.rotation.y = turn; // gölgeyi taç düşürür (üçgen bütçesi)
  crown.position.y = 2.25; g.add(crown);
  const leaves = mesh(fruitParts(ad).leaf, treeMat(ad, 'leaf', false), 0, -2.25, 0, crown); leaves.rotation.y = turn;
  const fruit = [[-0.85, -0.35, 0.8], [0.75, -0.3, 0.85], [0.05, 0.3, 1.13], [-0.35, 0.75, 0.8]].map(([px, py, pz]) => { const f = goods(kind); f.position.set(px, py, pz); crown.add(f); return f; });
  for (const f of fruit) { onLeaves(f, TREES[ad].leaf, turn); mergeStatic(f, new Set()); }
  return { root: g, crown, fruit, bark, cut, kind, x, z };
}
export function goods(kind) {
  const g = new THREE.Group();
  if (kind === 'apple') { ball(0.19, mat(0xe2453c, { roughness: 0.35 }), 0, 0, 0, g, 12).scale.y = 0.92; cyl(0.015, 0.02, 0.12, mat(0x6b4526), 0, 0.2, 0, g, 6); ball(0.07, mat(0x5aa84a), 0.08, 0.22, 0, g, 8).scale.set(1.4, 0.3, 0.8); }
  else if (kind === 'fig') { ball(0.18, mat(0x7a4a9a, { roughness: 0.45 }), 0, 0, 0, g, 12); cyl(0.02, 0.09, 0.16, mat(0x8b5aa8), 0, 0.18, 0, g, 10); ball(0.035, mat(0x6f8b3a), 0, 0.27, 0, g, 6); }
  else { const fan = new THREE.SphereGeometry(0.24, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2); const a = fan.attributes.position; for (let i = 0; i < a.count; i++) { const an = Math.atan2(a.getZ(i), a.getX(i)), k = 1 + 0.09 * Math.cos(an * 11); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } fan.computeVertexNormals(); mesh(fan, mat(0xf7c6ae, { roughness: 0.4 }), 0, -0.08, 0, g).scale.y = 0.55; ball(0.06, mat(0xe8a58c), 0, -0.06, -0.2, g, 8); }
  return g;
}
// Selviler tek çizimde (örnekli); yerleri buildIsland sırasında toplanır.
const cypresses = [];
const cypress = (parent, x, z, s) => { cypresses.push([x, z, s]); };
// Üçgen bütçesi: yaprakların içinde kalan dallar çizilmez; selviler adanın çeyreklerine göre ayrı örneklenir,
// böylece görünmeyen ve gölge alanı dışındaki gruplar elenir. Gölgeyi yalnız yaprak kütlesi düşürür.
const trunkOnly = (g, top = 1.2) => { const p = g.attributes.position, ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (Math.min(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])) < top) keep.push(ix[i], ix[i + 1], ix[i + 2]); const out = g.clone(); out.setIndex(keep); return out; };
function plantCypresses(parent) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), parts = { bark: trunkOnly(TREES.selvi.bark, 0.8), leaf: TREES.selvi.leaf };
  const quads = [0, 1, 2, 3].map((k) => cypresses.filter(([x, z]) => (x > 0 ? 1 : 0) + (z > 0 ? 2 : 0) === k)).filter((l) => l.length);
  return quads.flatMap((list) => Object.entries(parts).map(([part, geo]) => {
    const g = geo.clone(), base = new Float32Array(list.length * 2), im = new THREE.InstancedMesh(g, treeMat('selvi', part, true), list.length);
    list.forEach(([x, z, s], i) => { base[i * 2] = x; base[i * 2 + 1] = z; im.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(up, x * 1.7 + z), new THREE.Vector3(s, s, s))); });
    g.setAttribute('aBase', new THREE.InstancedBufferAttribute(base, 2)); im.receiveShadow = true; im.computeBoundingSphere(); parent.add(im);
    return im;
  })).concat(quads.map((list) => {
    // Selvinin gölgesini yaprak yerine sade bir koni düşürür (yalnız gölge haritasında çizilir).
    const im = new THREE.InstancedMesh(shadeCone, shadeOnly, list.length);
    list.forEach(([x, z, s], i) => im.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0, z), q.identity(), new THREE.Vector3(s, s, s))));
    im.castShadow = true; im.computeBoundingSphere(); parent.add(im);
    return im;
  }));
}
const shadeCone = new THREE.ConeGeometry(0.75, 3.9, 8).translate(0, 2.45, 0), shadeOnly = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

// ——— canlılar ve eşyalar ———
export function cat(color = 0xe9a15a, s = 1) {
  const g = new THREE.Group(), fur = mat(color), light = mat(0xfff1dc), ink = mat(0x2a1a12);
  ball(0.26, fur, 0, 0.25, -0.05, g).scale.set(0.9, 0.85, 1.2);
  const head = new THREE.Group(); head.position.set(0, 0.52, 0.2); g.add(head);
  ball(0.21, fur, 0, 0, 0, head); ball(0.09, light, 0, -0.07, 0.16, head, 10).scale.set(1.3, 0.8, 0.8); ball(0.025, mat(0xd86a70), 0, -0.04, 0.24, head, 8);
  for (const x of [-1, 1]) { ball(0.038, ink, x * 0.085, 0.03, 0.185, head, 8); ball(0.012, mat(0xffffff), x * 0.072, 0.045, 0.218, head, 6); const ear = cyl(0, 0.08, 0.15, fur, x * 0.13, 0.2, 0, head, 8); ear.rotation.z = -x * 0.35; ball(0.07, fur, x * 0.13, 0.07, 0.15, g, 8); }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.24, -0.32], [0.12, 0.3, -0.55], [0.14, 0.55, -0.55], [0.06, 0.66, -0.45]].map((p) => new THREE.Vector3(...p))), 14, 0.05, 8), fur); tail.castShadow = true; g.add(tail);
  g.scale.setScalar(s);
  return g;
}
// Genç ağaç: eğimli gövde, dört dal ve elma yaprağı dokusundan yapraklar (yapraklar tek çizim).
const youngLeaf = (() => { const g = new THREE.PlaneGeometry(0.26, 0.26); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.5); g.translate(0, -0.12, 0); return g; })();
export function sapling(state) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  mesh(new THREE.CircleGeometry(0.8, 20), mat(state === 'iyi' ? 0x6e4a30 : 0xc29a6b, { map: textures().path }), 0, 0.04, 0, g, false).rotation.x = -Math.PI / 2;
  const dry = state === 'kuru', bark = mat(0x8a6446);
  const limb = (x0, y0, z0, x1, y1, z1, r0, r1) => { const a = new THREE.Vector3(x0, y0, z0), d = new THREE.Vector3(x1, y1, z1).sub(a), c = mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 7), bark, 0, 0, 0, body); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  limb(0, 0, 0, 0.05, 0.75, 0, 0.09, 0.07); limb(0.05, 0.75, 0, -0.02, 1.4, 0.02, 0.07, 0.045); limb(-0.02, 1.4, 0.02, dry ? 0.22 : 0.02, dry ? 1.78 : 1.95, 0, 0.045, 0.02);
  const tips = [[-0.5, 1.5, 0.12], [0.52, 1.42, 0.05], [-0.32, 1.85, -0.18], [0.34, 1.8, 0.24], [dry ? 0.22 : 0.02, dry ? 1.78 : 1.95, 0]].map(([x, y, z], i) => { if (i < 4) limb(0.01, 0.95 + i * 0.14, 0, x * 0.85, y - (dry ? 0.22 : 0.05), z, 0.032, 0.014); return [x, y - (dry ? 0.25 : 0), z]; });
  const k = `young:${state === 'kuru'}`;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ map: TREES.elma.leafTex, color: dry ? new THREE.Color(6, 2.2, 0.2) : new THREE.Color(2, 2.1, 1.5), roughness: 0.85, alphaTest: 0.4, side: THREE.DoubleSide }));
  const per = dry ? 9 : 18, leaves = new THREE.InstancedMesh(youngLeaf, mats.get(k), tips.length * per), o = new THREE.Object3D();
  let n = 0;
  for (const [x, y, z] of tips) for (let i = 0; i < per; i++) {
    const a = i * 2.4, r = 0.08 + (i % 5) * 0.045;
    o.position.set(x + Math.cos(a) * r, y + ((i % 7) - 3) * 0.05, z + Math.sin(a) * r);
    o.rotation.set(dry ? 0.1 : -0.5 + (i % 3) * 0.3, a, dry ? (i % 2 ? 0.25 : -0.25) : Math.sin(a) * 0.7);
    o.scale.set(dry ? 0.7 : 1, 1, 1); o.updateMatrix(); leaves.setMatrixAt(n++, o.matrix);
  }
  leaves.castShadow = true; body.add(leaves);
  if (state === 'yatik') body.rotation.z = 0.55;
  return g;
}

/** Kımıldamayan parçaları malzeme ve bölgeye göre tek ağda toplar: çizim çağrısı az, uzak bölgeler yine elenir. */
export function mergeStatic(root, keep) {
  root.updateMatrixWorld(true);
  const back = root.matrixWorld.clone().invert(), local = new THREE.Matrix4();
  const bins = new Map();
  const visit = (o) => {
    if (keep.has(o)) return;
    if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) {
      o.geometry.computeBoundingSphere();
      const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
      const big = o.geometry.boundingSphere.radius > 12;
      const k = `${o.material.uuid}|${o.castShadow}|${big ? o.uuid : `${Math.round(c.x / 18)},${Math.round(c.z / 18)}`}`;
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k).push(o);
    }
    for (const ch of o.children) visit(ch);
  };
  visit(root);
  for (const list of bins.values()) {
    if (list.length < 2) continue;
    const pos = [], nor = [], uv = [], at = [];
    for (const o of list) {
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(local.multiplyMatrices(back, o.matrixWorld));
      for (const v of g.attributes.position.array) pos.push(v);
      for (const v of g.attributes.normal.array) nor.push(v);
      if (g.attributes.uv) for (const v of g.attributes.uv.array) uv.push(v); else for (let i = 0; i < g.attributes.position.count; i++) uv.push(0, 0);
      if (g.attributes.aBase) for (const v of g.attributes.aBase.array) at.push(v); else for (let i = 0; i < g.attributes.position.count; i++) at.push(0, 0);
      g.dispose(); o.removeFromParent();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    if (at.some((v) => v !== 0)) g.setAttribute('aBase', new THREE.Float32BufferAttribute(at, 2));
    const m = new THREE.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = true; root.add(m);
  }
}

// ——— liman ve asılı şeyler ———
function harbour(root) {
  const out = [], put = (x, z, ry, lift, g) => { g.position.set(x, -0.55, z); root.add(g); out.push({ g, ry, lift }); return g; };
  const boat = new THREE.Group(), red = glossy(0xc9483a), white = glossy(0xf6efe0), wood = mat(0xb9804f, { map: textures().wood });
  const hull = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); { const a = hull.attributes.position; for (let i = 0; i < a.count; i++) { const z = a.getZ(i); a.setXYZ(i, a.getX(i) * (1 - 0.35 * z ** 4), a.getY(i), z); } hull.computeVertexNormals(); }
  mesh(hull, red, 0, 0.42, 0, boat).scale.set(0.95, 0.72, 2.2);
  const rimRing = mesh(new THREE.TorusGeometry(1, 0.07, 10, 48), white, 0, 0.43, 0, boat); rimRing.rotation.x = Math.PI / 2; rimRing.scale.set(0.95, 2.2, 1);
  const deck = mesh(new THREE.CircleGeometry(0.93, 32), wood, 0, 0.3, 0, boat); deck.rotation.x = -Math.PI / 2; deck.scale.set(0.92, 2.12, 1);
  for (const z of [-0.9, 0.5]) box(1.6, 0.09, 0.34, wood, 0, 0.44, z, boat);
  cyl(0.05, 0.07, 2.5, wood, 0, 1.55, 0.95, boat, 10);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.55, 8, 4).rotateY(Math.PI / 2), seeThrough(new THREE.MeshStandardMaterial({ color: 0xf2a23c, side: THREE.DoubleSide, roughness: 0.8 }), 'cloth')); flag.position.set(0, 2.5, 0.5); boat.add(flag);
  put(9.5, 38, 1.2, 0, boat);
  for (const [x, z, c] of [[3, 39.5, 0xf2a23c], [16, 36.6, 0xe4573f], [-31.5, 23.5, 0xf2a23c], [-37, 14, 0xe4573f]]) { const b = new THREE.Group(); ball(0.34, glossy(c), 0, 0.12, 0, b, 16); cyl(0.04, 0.04, 0.55, white, 0, 0.6, 0, b, 8); ball(0.09, white, 0, 0.9, 0, b, 10); put(x, z, x, 0, b); }
  return out;
}
/** Bayrak dizileri (okul, bakkal) ve çamaşır ipi: rüzgârda sallanır; iş alanlarına konmaz. */
function strings(root, taken) {
  const out = [], rope = mat(0x6b5138), cloths = new Map();
  const cloth = (color) => { if (!cloths.has(color)) cloths.set(color, seeThrough(new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide }), 'cloth')); return cloths.get(color); };
  const line = (a, b, n, sag, geo, colors, drop) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), at = (k) => A.clone().lerp(B, k).setY(A.y + (B.y - A.y) * k - Math.sin(Math.PI * k) * sag);
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => at(i / 8))), 24, 0.018, 5), rope, 0, 0, 0, root, false);
    for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), f = new THREE.Mesh(geo, cloth(colors[i % colors.length])); f.position.copy(p); f.position.y -= drop; f.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x); f.castShadow = true; root.add(f); out.push(f); }
  };
  const flagGeo = new THREE.PlaneGeometry(0.34, 0.38, 3, 4); { const a = flagGeo.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * (0.08 + 0.92 * (a.getY(i) + 0.19) / 0.38)); }
  const bunting = [0xe4573f, 0xf6d04d, 0x5a8fd6, 0x8dbb45];
  line([-19.2, 3.05, 1.55], [-12.7, 3.05, 1.95], 13, 0.22, flagGeo, bunting, 0.2);
  line([-0.7, 3.2, -13.05], [4.7, 3.2, -13.05], 11, 0.2, flagGeo, bunting, 0.2);
  const sheet = new THREE.PlaneGeometry(0.62, 0.8, 6, 6);
  for (const [x, z0, z1] of [[-19.6, 13.2, 17.4], [21.5, -16, -12.4]]) {
    if (taken(x, (z0 + z1) / 2)) continue;
    for (const z of [z0, z1]) cyl(0.06, 0.08, 1.9, mat(0x9a6a46, { map: textures().wood }), x, 0.95, z, root, 8);
    line([x, 1.85, z0], [x, 1.85, z1], 4, 0.12, sheet, [0xfdf6e6, 0x9fc4e8, 0xf4b6a0, 0xfdf6e6], 0.42);
  }
  return out;
}

// ——— ada ———
export function buildIsland(scene, keepClear = [], floors = [], people = []) {
  const open = (x, z) => keepClear.every(([cx, cz]) => Math.hypot(x - cx, z - cz) > 6.5);
  const T = textures(), root = new THREE.Group(); scene.add(root);
  const disc = (r, m, y) => { const o = mesh(new THREE.CircleGeometry(r, 72), m, 0, y, 0, root, false); o.rotation.x = -Math.PI / 2; return o; };
  disc(31.5, G.groundMaterial(T.grass), 0);
  // Kumsal dışa doğru alçalıp suya girer.
  const slopeY = (r) => (r <= 32.4 ? 0.012 : 0.012 - (r - 32.4) * 0.27);
  const ringAt = (r0, r1, mtl, lift = 0, steps = 8) => { const o = mesh(new THREE.RingGeometry(r0, r1, 120, steps), mtl, 0, 0, 0, root, false); o.rotation.x = -Math.PI / 2; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, slopeY(Math.hypot(a.getX(i), a.getY(i))) + lift); o.geometry.computeVertexNormals(); return o; };
  ringAt(29.6, 36.4, G.groundMaterial(T.sand, [1.0, 0.9, 0.74]), 0, 14);
  // Islak kum şeridi: koyu, cilalı ve yumuşak kenarlı.
  { const fade = canvasTex(64, (c, S) => { const g = c.createRadialGradient(S / 2, S / 2, S * 0.4565 * 0.98, S / 2, S / 2, S / 2); g.addColorStop(0, '#000'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(0, 0, S, S); });
    fade.colorSpace = THREE.NoColorSpace; fade.wrapS = fade.wrapT = THREE.ClampToEdgeWrapping;
    ringAt(32.5, 35.6, new THREE.MeshPhysicalMaterial({ color: 0x8a6c42, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.55, alphaMap: fade, depthWrite: false }), 0.008, 6); }
  // Deniz: Gerstner dalgaları, sığda kostik, kıyıda köpük (hepsi gölgelendiricide).
  const sea = mesh(G.seaGeometry(), G.waterMaterial(), 0, -0.55, 0, root, false);
  sea.frustumCulled = false; sea.receiveShadow = false;
  // Irmak ve kemerli köprü.
  const w = RIVER.x1 - RIVER.x0, mid = (RIVER.x0 + RIVER.x1) / 2;
  const river = mesh(new THREE.PlaneGeometry(w, 63), G.waterMaterial({ river: true }), mid, 0.02, 0, root, false); river.rotation.x = -Math.PI / 2;
  for (const x of [RIVER.x0, RIVER.x1]) for (let z = -29; z <= 29; z += 1.15) if (Math.abs(z - RIVER.z) > 2.2) ball(0.3 + rnd() * 0.2, glossy(0x9d968a, { map: T.stone, normalMap: T.stone.userData.normal }), x + (rnd() - 0.5) * 0.3, 0.06, z + rnd() * 0.5, root, 12).scale.y = 0.55;
  const plank = mat(0xc58f5c, { map: T.wood }), span = w + 1.4;
  for (let i = 0; i < 22; i++) { const t = (i + 0.5) / 22, x = RIVER.x0 - 0.7 + span * t, y = Math.sin(Math.PI * t) * 1.2; const p = box(span / 22 + 0.03, 0.14, RIVER.half * 2 + 0.1, plank, x, y + 0.03, RIVER.z, root); p.rotation.z = Math.atan(Math.cos(Math.PI * t) * Math.PI * 1.2 / span); if (i % 3 === 0 || i === 21) for (const s of [-1, 1]) cyl(0.07, 0.07, 0.9, plank, x, y + 0.5, RIVER.z + s * RIVER.half, root, 8); }
  for (const s of [-1, 1]) { const rail = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(RIVER.x0 - 0.6 + (span - 0.2) * i / 8, Math.sin(Math.PI * i / 8) * 1.2 + 0.95, RIVER.z + s * RIVER.half))); mesh(new THREE.TubeGeometry(rail, 30, 0.08, 8), plank, 0, 0, 0, root); }
  // Yollar.
  const path = mat(0xffffff, { map: T.path, polygonOffset: true, polygonOffsetFactor: -2 });
  const roads = [], plazas = [];
  const pathY = 0.025;
  const road = (pts, width = 1.7) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))); roads.push({ c, width }); const n = Math.ceil(c.getLength() / 0.8), pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), sx = -t.z * width / 2, sz = t.x * width / 2; pos.push(p.x + sx, pathY, p.z + sz, p.x - sx, pathY, p.z - sz); uv.push(0, i * 0.45, 1, i * 0.45); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); mesh(g, path, 0, 0, 0, root, false); };
  road([[-20, 7], [-12, 9], [-5, 7], [0, 2], [5, -1.5], [9.7, -1.5]]);
  road([[16.1, -1.5], [18, 1], [20, 4], [23, 8]]);
  road([[0, 2], [1, -5], [2, -9], [2, -13]]);
  road([[-5, 7], [-4, 2], [-8, 0]]);
  road([[0, 2], [5, 7], [4, 13], [-2, 17]]);
  const plaza = (x, z, r) => { plazas.push([x, z, r]); const o = mesh(new THREE.CircleGeometry(r, 36), path, x, 0.022, z, root, false); o.rotation.x = -Math.PI / 2; };
  plaza(-4, 2.6, 4); plaza(-14.5, 7, 4.6); plaza(2, -9.5, 4); plaza(20, 3.5, 4.4);

  const solid = []; const block = (x, z, r) => solid.push({ x, z, r });
  // Küçük eşya bir iş yerinin içine ya da kamera önüne düşüyorsa en yakın boş yere kayar.
  const taken = (x, z) => keepClear.some(([cx, cz]) => Math.abs(x - cx) < 6.2 && z - cz > -3.6 && z - cz < 9.5);
  const free = (x, z) => !taken(x, z) && Math.hypot(x, z) < 26.5 && !(x > RIVER.x0 - 1.5 && x < RIVER.x1 + 1.5) && !solid.some((b) => Math.hypot(x - b.x, z - b.z) < b.r + 1);
  const shift = (x, z) => { for (let r = 0; r < 24; r += 0.8) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a * 0.3927) * r, pz = z + Math.sin(a * 0.3927) * r; if (free(px, pz)) return [px, pz]; } return [x, z]; };
  // Evler.
  house(root, { x: -8.6, z: -1.6, ry: 0.55, wall: 0xfbe6c2, roof: 0xc9583f, steps: true }); block(-8.6, -1.6, 2.6);
  house(root, { x: -16, z: -0.5, ry: 0.15, w: 6.6, h: 3, wall: 0xf6d9a6, roof: 0x4f8f8a, sign: 'OKUL' }); block(-17.6, -0.5, 2.3); block(-14.4, -0.5, 2.3);
  const shop = house(root, { x: 2, z: -15, w: 5.6, h: 2.8, wall: 0xf9d9c6, roof: 0x8a6bb0, sign: 'NERMİN BAKKAL' }); block(0.6, -15.2, 2.2); block(3.4, -15.2, 2.2);
  house(root, { x: 9, z: 15, ry: Math.PI + 0.4, wall: 0xdcebd2, roof: 0xd9694c }); block(9, 15, 2.6);
  house(root, { x: -9, z: 22, ry: 2.9, wall: 0xd8e6f4, roof: 0xb5684a }); block(-9, 22, 2.6);
  house(root, { x: 23, z: -8, ry: -0.5, wall: 0xfff1d8, roof: 0x4f8f8a }); block(23, -8, 2.6);
  stall(root, -2.2, -11.4, 0.25); block(-2.2, -11.4, 1.3);
  { const [x, z] = shift(3.4, 4.2); well(root, x, z); block(x, z, 1.2); }
  const fount = shift(25.6, -2.4); // fidanın arkasında kalmasın fountain(root, ...fount); block(...fount, 1.5);
  for (const [x0, z0, ry] of [[-13, 4.6, 0], [6.6, -6, -1.2], [18, 9, 2.6], [-1, 14, 3.1]]) { const [x, z] = shift(x0, z0); bench(root, x, z, ry); block(x, z, 0.8); }
  // İlk lamba merdivenli evin yanında sabit durur (kapının önüne kaymaz).
  const lamps = [[-5.6, -2.8, true], [7.6, -3.6], [-10.4, 10.6], [18.2, -3.4], [1.4, -6]].map(([x0, z0, fixed]) => { const [x, z] = fixed ? [x0, z0] : shift(x0, z0); block(x, z, 0.25); return lamp(root, x, z); });
  fence(root, -12.6, -3.6, -10.4, -4.8); fence(root, -20, 3, -20, 9); fence(root, 6, 17.6, 12.6, 17); fence(root, 17, -10.6, 20.4, -11.6);
  // Ağaçlar.
  const fruitTrees = [[-2, 12.5, 'apple'], [-20, -7, 'apple'], [8.9, 6.6, 'apple', true, 0.68], [9, -6, 'fig', false, 0.66], [19, -13, 'fig'], [-22, 6, 'fig', false, 0.6]].map(([x0, z0, k, fixed, size = 1]) => { const [x, z] = fixed ? [x0, z0] : shift(x0, z0); block(x, z, 0.6); const t = fruitTree(root, x, z, k); t.root.scale.setScalar(size); return t; }); // bu üç ağaç küçük: iş yerini kapatmasın
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 24 + (i % 5) * 1.05, x = Math.cos(a) * r, z = Math.sin(a) * r; if (x > RIVER.x0 - 1.5 && x < RIVER.x1 + 1.5) continue; if (z > 17 && Math.abs(x) < 16) continue; if (!open(x, z) || taken(x, z)) continue; cypress(root, x, z, 0.8 + rnd() * 0.5); block(x, z, 0.55); }
  for (const [x, z] of [[-22, -13], [-6, -20], [8, -21], [20, 15], [6, -18], [-23, 12]]) { if (!open(x, z) || taken(x, z)) continue; cypress(root, x, z, 1.1); block(x, z, 0.6); }
  // Çiçek ve ot kümeleri (tek çizim çağrısı).
  const clear = (x, z) => !floors.some((f) => Math.abs(x - f.x) < f.w / 2 && Math.abs(z - f.z) < f.d / 2) && !(x > RIVER.x0 - 0.6 && x < RIVER.x1 + 0.6) && Math.hypot(x, z) < 28 && !solid.some((b) => Math.hypot(x - b.x, z - b.z) < b.r + 0.3);
  const patches = [];
  // Örnekli ot ve çiçekler adanın dokuz bölgesine ayrılır: görünmeyen bölge çizilmez (üçgen bütçesi).
  const sprinkle = (im) => {
    const m = new THREE.Matrix4(), cells = new Map();
    for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); const k = `${Math.round(m.elements[12] / 18)},${Math.round(m.elements[14] / 18)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(m.clone()); }
    for (const list of cells.values()) { const part = new THREE.InstancedMesh(im.geometry, im.material, list.length); list.forEach((x, i) => part.setMatrixAt(i, x)); part.receiveShadow = true; part.computeBoundingSphere(); root.add(part); patches.push(part); }
  };
  const scatter = (geo, color, n, y, s0, s1, clump, ok) => { const im = new THREE.InstancedMesh(geo, seeThrough(new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), 'grass'), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0, cx = 0, cz = 0; for (let guard = 0; k < n && guard < n * 6; guard++) { if (guard % clump === 0) { cx = (rnd() - 0.5) * 54; cz = (rnd() - 0.5) * 54; } const x = cx + (rnd() - 0.5) * 2.2, z = cz + (rnd() - 0.5) * 2.2; if (!clear(x, z) || (ok && !ok(x, z))) continue; const s = s0 + rnd() * (s1 - s0); q.setFromEuler(new THREE.Euler(0, rnd() * 6, 0)); m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(k++, m); } im.count = k; sprinkle(im); };
  // Ot: beş ince yapraklı tutam. Yarısı yol kenarlarında, gerisi çayırda kümeli.
  const blades = []; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + (i % 2) * 0.4, dx = Math.cos(a), dz = Math.sin(a), lean = 0.05 + (i % 3) * 0.035, top = 0.1 - (i % 3) * 0.035; const p = [[dx * 0.015 - dz * 0.016, -0.14, dz * 0.015 + dx * 0.016], [dx * 0.015 + dz * 0.016, -0.14, dz * 0.015 - dx * 0.016], [dx * lean, top, dz * lean]]; blades.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[1]); }
  const tuft = new THREE.BufferGeometry(); tuft.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3)); tuft.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: blades.length / 3 }, () => [0, 1, 0]).flat(), 3));
  const roadside = (x, z) => roads.every(({ c, width }) => c.getSpacedPoints(60).every((q) => Math.hypot(q.x - x, q.z - z) > width / 2 + 0.1)) && plazas.every(([px, pz, r]) => Math.hypot(x - px, z - pz) > r + 0.05);
  scatter(tuft, 0x55963c, 340, 0.17, 1.0, 1.6, 10, roadside);
  scatter(tuft, 0x80b84c, 340, 0.14, 0.8, 1.35, 14, roadside);
  {
    const n = 400, im = new THREE.InstancedMesh(tuft, seeThrough(new THREE.MeshStandardMaterial({ color: 0x6fae48, roughness: 0.9 }), 'grass'), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
    for (let i = 0; i < n * 2 && k < n; i++) { const { c, width } = roads[i % roads.length], u = rnd(), p = c.getPointAt(u), d = c.getTangentAt(u), off = (width / 2 + 0.14 + rnd() * rnd() * 0.7) * (rnd() < 0.5 ? -1 : 1), x = p.x - d.z * off, z = p.z + d.x * off; if (!clear(x, z) || !roadside(x, z)) continue; const s = 0.8 + rnd() * 0.7; q.setFromEuler(new THREE.Euler(0, rnd() * 6, 0)); im.setMatrixAt(k++, m.compose(new THREE.Vector3(x, 0.14 * s, z), q, new THREE.Vector3(s, s, s))); }
    im.count = k; sprinkle(im);
  }
  // Yolda hiçbir şey yatmaz: çiçekler çayırda ve yol kenarında.
  // Çiçek: sap, iki yaprak, beş taç ve göbek; yerde taş gibi görünmesin diye.
  const flower = (petal) => {
    const pos = [], nor = [], col = [], c = new THREE.Color();
    const add = (geo, hex, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => { const g = geo.index ? geo.toNonIndexed() : geo; g.scale(sx, sy, sz); g.rotateZ(rz); g.translate(x, y, z); c.setHex(hex); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); };
    add(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 3, 1, true), 0x4f8a34, 0, 0.03, 0);
    // Yaprak ve taçlar yassı baklava (iki üçgen): yukarıdan aynı görünür, üçte bir üçgen.
    const diamond = (r) => new THREE.CircleGeometry(r, 4).rotateX(-Math.PI / 2);
    for (const s of [-1, 1]) add(diamond(0.07), 0x5f9c40, s * 0.06, -0.04, 0, 1.3, 1, 0.7, s * 0.6);
    for (let i = 0; i < 5; i++) add(diamond(0.065), petal, Math.cos(i * 1.2566) * 0.062, 0.225, Math.sin(i * 1.2566) * 0.062);
    add(new THREE.OctahedronGeometry(0.04), petal === 0xffd25c ? 0xd9781e : 0xffd25c, 0, 0.24, 0);
    const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return g;
  };
  const buds = [flower(0xffd25c), flower(0xf59ac0)], budMat = seeThrough(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), 'grass');
  const sow = (geo, spots) => { const im = new THREE.InstancedMesh(geo, budMat, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(); spots.forEach(([x, y, z, sc], i) => { q.setFromEuler(new THREE.Euler(0, rnd() * 6.3, 0)); im.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sc, sc, sc))); }); sprinkle(im); };
  for (const geo of buds) { const spots = []; for (let i = 0; i < 2000 && spots.length < 60; i++) { const x = (rnd() - 0.5) * 50, z = (rnd() - 0.5) * 50; if (clear(x, z) && roadside(x, z)) spots.push([x, 0.15, z, 0.8 + rnd() * 0.5]); } sow(geo, spots); }
  scatter(tuft, 0x6aa844, 260, 0.15, 0.85, 1.4, 6, roadside);
  {
    // Yol kıyısı pembe-sarı çiçek, ev çevreleri ot ve çiçek.
    const put = (geo, color, spots) => { const im = new THREE.InstancedMesh(geo, seeThrough(new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), 'grass'), spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(); spots.forEach(([x, y, z, s], i) => { q.setFromEuler(new THREE.Euler(0, rnd() * 6, 0)); im.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s))); }); sprinkle(im); };
    const edge = (n) => { const out = []; for (let i = 0; i < n * 4 && out.length < n; i++) { const { c, width } = roads[i % roads.length], u = rnd(), p = c.getPointAt(u), d = c.getTangentAt(u), off = (width / 2 + 0.16 + rnd() * 0.3) * (rnd() < 0.5 ? -1 : 1); for (let k = 0; k < 3 && out.length < n; k++) { const x = p.x - d.z * off + (rnd() - 0.5) * 0.4, z = p.z + d.x * off + (rnd() - 0.5) * 0.4; if (clear(x, z) && roadside(x, z)) out.push([x, 0.11, z, 0.75 + rnd() * 0.45]); } } return out; };
    const around = (n, y, s0, s1) => { const out = []; for (const [hx, hz] of [[-8.6, -1.6], [-16, -0.5], [2, -15], [9, 15], [-9, 22], [23, -8]]) for (let i = 0, k = 0; i < n * 5 && k < n; i++) { const a = rnd() * Math.PI * 2, r = 2.9 + rnd() * 1.8, x = hx + Math.cos(a) * r * 1.15, z = hz + Math.sin(a) * r; if (!clear(x, z) || !roadside(x, z)) continue; out.push([x, y, z, s0 + rnd() * (s1 - s0)]); k++; } return out; };
    sow(buds[1], edge(70)); sow(buds[0], edge(70));
    put(tuft, 0x5f9c40, around(46, 0.15, 0.9, 1.35)); sow(buds[1], around(6, 0.15, 0.8, 1.2)); sow(buds[0], around(6, 0.15, 0.8, 1.2));
  }
  // Çalılar: yoldan, iş yerlerinden, komşuların durduğu yerden uzakta; içinden geçilmez.
  const roomy = (x, z) => clear(x, z) && !taken(x, z) && !(x > -3 && x < 12 && z > 6 && z < 15) && keepClear.every(([cx, cz]) => Math.hypot(x - cx, z - cz) > 9) && people.every(([px, pz]) => Math.hypot(x - px, z - pz) > 4) && roads.every(({ c }) => c.getSpacedPoints(40).every((q) => Math.hypot(q.x - x, q.z - z) > 3)) && plazas.every(([px, pz, r]) => Math.hypot(x - px, z - pz) > r + 2);
  for (let i = 0, k = 0; i < 400 && k < 20; i++) { const x = (rnd() - 0.5) * 52, z = (rnd() - 0.5) * 52; if (!roomy(x, z)) continue; k++; block(x, z, 0.55); const c = i % 2 ? 0x56a046 : 0x6ab552; for (const [bx, by, bz, r] of [[0, 0.24, 0, 0.44], [0.34, 0.16, 0.08, 0.3], [-0.3, 0.17, -0.06, 0.32], [0.04, 0.16, 0.3, 0.28]]) { const o = mesh(farLeaf, leafMat(c), x + bx, by, z + bz, root); o.scale.set(r, r * 0.82, r); o.castShadow = false; } }
  // Bulutlar.
  const clouds = Array.from({ length: 7 }, (_, i) => { const c = group(-60 + i * 20, -60 - (i % 3) * 14, root); c.position.y = 14 + (i % 3) * 3; for (let k = 0; k < 4; k++) mesh(farLeaf, mat(0xffffff, { emissive: 0x8899aa }), k * 2 - 3, (k % 2) * 0.7, 0, c, false).scale.set(2, 1.3, 1.4); return c; });

  // Yerdeki yumuşak gölgeler.
  G.contact(root, [[-8.6, -1.6, 7.4, 6.4, 0.55], [-16, -0.5, 9.4, 6, 0.15], [2, -15, 8.6, 6], [9, 15, 7, 6, Math.PI + 0.4], [-9, 22, 7, 6, 2.9], [23, -8, 7, 6, -0.5], [-2.2, -11.4, 4, 2.4, 0.25],
    ...solid.filter((b) => b.r >= 0.6 && b.r <= 1.5).map((b) => [b.x, b.z, b.r * 3.1])]);
  const floats = harbour(root), lines = strings(root, taken);
  plantCypresses(root);
  mergeStatic(root, new Set([sea, ...clouds, ...fruitTrees.flatMap((f) => [f.crown, f.bark]), ...floats.map((f) => f.g), ...lines]));
  function update(t, dt) {
    // Tekne ve yüzenler denizle aynı dalga formülüne biner.
    for (const f of floats) {
      const { x, z } = f.g.position, fx = Math.sin(f.ry), fz = Math.cos(f.ry), front = G.wave(x + fx, z + fz, t), back = G.wave(x - fx, z - fz, t), right = G.wave(x + fz * 0.6, z - fx * 0.6, t), left = G.wave(x - fz * 0.6, z + fx * 0.6, t);
      f.g.position.y = -0.55 + (front + back + right + left) / 4 + f.lift;
      f.g.rotation.set((back - front) / 2, f.ry, (right - left) / 1.2, 'YXZ');
    }
    for (const c of clouds) { c.position.x += dt * 0.5; if (c.position.x > 70) c.position.x = -70; }
  }
  const see = (cam, kid, act) => { SEE.value.set(kid.x, kid.y + 1, kid.z); ACT.value = act ? 1 : 0; };
  /** Uzaktaki ot ve çiçek öbekleri seçilmeyecek kadar küçüktür: çizilmez. */
  const near = (p) => { for (const q of patches) { const c = q.boundingSphere.center; q.visible = Math.hypot(c.x - p.x, c.z - p.z) < 24; } };
  return { root, solid, fruitTrees, lamps, shop, update, near, sea, see, bow: [[9.6, -0.35, 39.9]], fountain: fount };
}

/** İç mekânlar: Nermin Abla'nın dükkânı, Rafet Dede'nin evi (home), okul sınıfı (class). */
export function buildRoom(scene, x0, style) {
  const T = textures(), g = new THREE.Group(); g.position.x = x0; scene.add(g);
  const wood = mat(0xc08a5a, { map: T.wood });
  box(10, 0.2, 8, mat(0xd9a878, { map: T.wood }), 0, -0.1, 0, g);
  box(10, 4, 0.25, mat(0xf7dfc4, { map: T.wall }), 0, 2, -4, g);
  for (const s of [-1, 1]) box(0.25, 4, 8, mat(0xf1d3b6, { map: T.wall }), s * 5, 2, 0, g);
  const solid = [];
  const block = (x, z, r) => solid.push({ x: x0 + x, z, r });
  if (style === 'home') {
    // Rafet Dede'nin evi: divan, sini, saksılar, kitaplık.
    box(3.6, 0.55, 1.1, mat(0xb5484a), -2.4, 0.3, -3.2, g); box(3.6, 0.8, 0.3, mat(0xc9585a), -2.4, 0.9, -3.7, g); for (const x of [-3.6, -2.4, -1.2]) box(0.7, 0.55, 0.22, mat(0xf2c14e), x, 0.9, -3.45, g);
    block(-3.4, -3, 0.9); block(-1.6, -3, 0.9);
    cyl(0.9, 0.9, 0.08, mat(0xd8a45a, { metalness: 0.4 }), 2.2, 0.5, -1.4, g, 24); cyl(0.14, 0.3, 0.45, wood, 2.2, 0.23, -1.4, g); cyl(0.12, 0.09, 0.24, mat(0xfdf6e6), 2.5, 0.66, -1.3, g); cyl(0.18, 0.12, 0.3, mat(0xc4654a), 1.9, 0.69, -1.5, g); block(2.2, -1.4, 1);
    for (let j = 0; j < 3; j++) { box(2.2, 0.09, 0.45, wood, 3, 0.7 + j * 0.7, -3.65, g); for (let i = 0; i < 9; i++) box(0.17, 0.45, 0.32, mat([0x6b3b2a, 0x2f4d63, 0x5a7a3c, 0x8a3a3a][(i + j) % 4]), 2.15 + i * 0.21, 0.98 + j * 0.7, -3.65, g); }
    for (const [x, z] of [[-4.3, -1], [4.3, 0.6]]) { cyl(0.28, 0.2, 0.45, mat(0xc4654a), x, 0.23, z, g); ball(0.4, mat(0x4f9a44), x, 0.8, z, g, 9); block(x, z, 0.5); }
  } else if (style === 'class') {
    // Okul: kara tahta, sıralar, dünya küresi.
    box(4.6, 1.6, 0.08, mat(0x2f5f4a), 0, 1.7, -3.84, g); box(4.8, 0.12, 0.2, wood, 0, 0.86, -3.75, g);
    for (const x of [-2.6, 0, 2.6]) { box(1.4, 0.09, 0.8, wood, x, 0.75, -1.3, g); for (const s of [-0.6, 0.6]) box(0.09, 0.72, 0.7, mat(0x6b4a32), x + s, 0.36, -1.3, g); box(0.5, 0.06, 0.4, mat([0xe4573f, 0x5a8fd6, 0xf6d04d][Math.round(x / 2.6) + 1]), x - 0.2, 0.82, -1.3, g); block(x, -1.3, 0.8); }
    cyl(0.12, 0.3, 0.8, wood, 4, 0.4, -3, g); ball(0.45, mat(0x5a8fd6), 4, 1.2, -3, g, 14); ball(0.2, mat(0x6ab552), 4.22, 1.36, -2.7, g, 8); block(4, -3, 0.6);
    for (const x of [-4.3, -3.6]) { box(0.55, 1.6, 0.4, mat(0x7fb7d6), x, 0.8, -3.6, g); block(x, -3.5, 0.45); }
  } else {
  for (const sx of [-3, 0, 3]) for (let j = 0; j < 3; j++) { box(2.4, 0.09, 0.55, wood, sx, 1.0 + j * 0.8, -3.6, g); for (let i = 0; i < 6; i++) { const c = [0xe4573f, 0xf2a23c, 0x8dbb45, 0x7fb7d6, 0xf6d04d, 0xb78ac8][(i + j * 2 + sx + 3) % 6]; if (j === 1) cyl(0.13, 0.13, 0.34, mat(c, { roughness: 0.3 }), sx - 0.95 + i * 0.38, 2.02, -3.6, g); else box(0.3, 0.36, 0.3, mat(c), sx - 0.95 + i * 0.38, 1.24 + j * 0.8, -3.6, g); } }
  box(3, 1, 0.9, wood, -2.4, 0.5, -1.2, g); box(3.2, 0.1, 1.05, mat(0xfff0d6), -2.4, 1.05, -1.2, g);
  cyl(0.34, 0.28, 0.3, mat(0xd8a45a), -3.2, 1.25, -1.2, g); for (let i = 0; i < 7; i++) ball(0.11, mat(i % 2 ? 0xe4573f : 0xf2a23c), -3.2 + Math.cos(i) * 0.18, 1.45, -1.2 + Math.sin(i) * 0.18, g, 8);
  for (const [bx, bz] of [[3.8, -2.2], [4.1, -0.8], [-4.1, 1.8]]) { box(0.95, 0.7, 0.95, wood, bx, 0.35, bz, g); for (let i = 0; i < 9; i++) ball(0.14, mat([0x8dbb45, 0xf2a23c, 0xe4573f][Math.abs(Math.round(bx + bz)) % 3]), bx - 0.28 + (i % 3) * 0.28, 0.76, bz - 0.28 + Math.floor(i / 3) * 0.28, g, 8); }
    block(-3.2, -1.2, 0.8); block(-1.6, -1.2, 0.8); block(3.9, -1.6, 1.1); block(-4.1, 1.8, 0.6);
  }
  cyl(1.6, 1.6, 0.03, mat(0x5f9e8f), 0.6, 0.02, 0.2, g, 32);
  box(1.8, 1.2, 0.1, mat(0xfdf6e6), 0, 3.25, -3.85, g); box(1.6, 1, 0.12, mat(0x9fdcf0, { emissive: 0x335566 }), 0, 3.25, -3.85, g);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.09, 10, 36), new THREE.MeshStandardMaterial({ color: 0xffe28a, emissive: 0xffb52e, emissiveIntensity: 0.9 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.09, 2.6); g.add(ring);
  const light = new THREE.PointLight(0xffe2b0, 30, 18); light.position.set(0, 3.4, 0.5); g.add(light);
  return { root: g, ring, exit: { x: x0, z: 2.6 }, solid };
}
