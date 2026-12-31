// Wildlife Explorer: ormana bırakılan nesneler ve çevre sorunları. Hepsi kodla kurulan özgün geometri;
// ormanın ışığı, gölgesi ve sisi (forest/glsl.js) ile boyanır, ayrıca görsel dosyası yoktur.
import * as THREE from './vendor/three.module.js';
import { LIGHT, HASH } from './forest/glsl.js';
import { groundZ } from './forest/world.js';

const VS = /* glsl */`
attribute vec3 tone; varying vec3 vP, vN, vT, vL;
void main(){ vec4 p = modelMatrix*vec4(position, 1.); vP = p.xyz; vL = position; vN = normalize(mat3(modelMatrix)*normal); vT = tone; gl_Position = projectionMatrix*viewMatrix*p; }`;
const FS = /* glsl */`
uniform float uGloss, uRim; varying vec3 vP, vN, vT, vL;
#ifdef DEPTH
void main(){ gl_FragColor = vec4(1.); }
#else
${LIGHT}
${HASH}
void main(){
  vec3 N = normalize(vN)*(gl_FrontFacing ? 1. : -1.);
  vec3 alb = vT*(.86 + .28*vnoise(vL.xy*90. + vL.z*130.));
  vec3 c = lit(vP, N, alb, vec3(0.), .85, uGloss, sunAt(vP + N*.004));
  c += alb*uSky*.5;                                                  // nesneler gölgede de seçilsin
  c += uRim*vec3(1.5, 1.15, .45)*pow(1. - abs(dot(N, normalize(uEye - vP))), 2.)*(.7 + .3*sin(uTime*5.));
  gl_FragColor = vec4(haze(c, vP), 1.);
}
#endif`;

const rgb = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const M = () => new THREE.Matrix4();
const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => M().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'ZYX')), new THREE.Vector3(sx, sy, sz));
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
const cyl = (r0, r1, h, seg = 16, open = false) => new THREE.CylinderGeometry(r0, r1, h, seg, 1, open).rotateX(Math.PI / 2); // eksen z
const ball = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
const ring = (R, r, seg = 24) => new THREE.TorusGeometry(R, r, 8, seg);

/** parts: [geometry, renk, matris] → tek geometri */
function merge(parts) {
  const pos = [], nor = [], tone = [];
  for (const [g0, color, m] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    if (m) g.applyMatrix4(m);
    const c = rgb(color);
    for (let i = 0; i < g.attributes.position.count; i++) {
      pos.push(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i));
      nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      tone.push(...c);
    }
    g.dispose(); g0.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 3));
  return out;
}

// ------------------------------------------------------------ kamp eşyaları (gerçek boy, sincaba dev)
const binoculars = () => {
  const p = [];
  for (const s of [-1, 1]) {
    p.push([cyl(.027, .030, .085), '#26302c', at(0, s * .034, .032, 0, Math.PI / 2, 0)]);
    p.push([cyl(.019, .019, .045), '#1b211f', at(-.062, s * .030, .032, 0, Math.PI / 2, 0)]);
    p.push([ring(.028, .006), '#b9893a', at(.043, s * .034, .032, 0, Math.PI / 2, 0)]);
    p.push([ball(.024), '#5fc7e8', at(.040, s * .034, .032, 0, 0, 0, .35, 1, 1)]);
  }
  p.push([box(.05, .03, .022), '#3c4a44', at(-.01, 0, .045)]);
  return merge(p);
};
const compass = () => merge([
  [cyl(.062, .062, .022, 28), '#b58a34', at(0, 0, .011)],
  [cyl(.052, .052, .004, 28), '#f2ead2', at(0, 0, .024)],
  [ring(.057, .007, 28), '#8a6420', at(0, 0, .022)],
  [new THREE.ConeGeometry(.010, .044, 8), '#d63a2a', at(.021, 0, .030, 0, 0, -Math.PI / 2)],
  [new THREE.ConeGeometry(.010, .044, 8), '#2b3a55', at(-.021, 0, .030, 0, 0, Math.PI / 2)],
  [ball(.008), '#d9b25a', at(0, 0, .032)],
  [ring(.016, .004), '#8a6420', at(0, .074, .012)],
]);
const torch = () => merge([
  [cyl(.022, .022, .13), '#d8452f', at(0, 0, .028, 0, Math.PI / 2, 0)],
  [cyl(.035, .024, .05), '#3a3d42', at(.085, 0, .028, 0, Math.PI / 2, 0)],
  [cyl(.031, .031, .006), '#fff3c0', at(.111, 0, .028, 0, Math.PI / 2, 0)],
  [box(.028, .012, .008), '#f2c14e', at(.01, 0, .052)],
  [cyl(.024, .024, .016), '#3a3d42', at(-.072, 0, .028, 0, Math.PI / 2, 0)],
]);
const rod = () => merge([
  [cyl(.0042, .0085, .52, 8), '#7a5428', at(.02, 0, .03, 0, Math.PI / 2, 0)],
  [cyl(.014, .014, .11), '#c9a064', at(-.23, 0, .03, 0, Math.PI / 2, 0)],
  [cyl(.030, .030, .020), '#9aa4ab', at(-.14, 0, .012, Math.PI / 2, 0, 0)],
  [ball(.018), '#d63a2a', at(.22, .06, .018)],
  [ball(.0182), '#f4f0e4', at(.22, .06, .022, 0, 0, 0, 1, 1, .6)],
  [cyl(.0012, .0012, .09, 5), '#dfe6ee', at(.25, .03, .028, 0, Math.PI / 2, -1.0)],
]);

// ------------------------------------------------------------ çevre sorunları ve çözümleri
const bottle = (color = '#7fd0ee') => [
  [cyl(.040, .040, .17), color, at(0, 0, 0, 0, Math.PI / 2, 0)],
  [cyl(.017, .040, .05), color, at(.11, 0, 0, 0, Math.PI / 2, 0)],
  [cyl(.018, .018, .028), '#e8532f', at(.148, 0, 0, 0, Math.PI / 2, 0)],
  [cyl(.0415, .0415, .06), '#f4f4ee', at(-.01, 0, 0, 0, Math.PI / 2, 0)],
];
const moved = (parts, m) => parts.map(([g, c, t]) => [g, c, M().multiplyMatrices(m, t || M())]);
const litterPiece = () => merge(moved(bottle(), at(0, 0, .04)));
const litterRest = () => {
  const p = [];
  const bag = (x, y, color, s) => p.push([new THREE.IcosahedronGeometry(.11, 1), color, at(x, y, .045 * s, .3, .2, x * 9, s, s * .8, s * .5)]);
  bag(.05, .08, '#f2f2f0', 1.2); bag(-.22, -.12, '#e2463c', .9); bag(.28, -.2, '#f6c945', .7);
  for (const [x, y, a, c] of [[-.12, .22, .7, '#c9ced3'], [.18, .24, 2.2, '#d8452f'], [-.3, .08, 4.1, '#c9ced3'], [.02, -.3, 1.3, '#3f8fd0']]) p.push([cyl(.033, .033, .11), c, at(x, y, .033, 0, Math.PI / 2, a)]);
  return merge(p);
};
const stonesAndLogs = () => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.push([new THREE.IcosahedronGeometry(.075, 0), i % 2 ? '#8d8a82' : '#a5a197', at(Math.cos(a) * .3, Math.sin(a) * .3, .035, i, i * 2, i * 3, 1, 1, .75)]); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .5; p.push([cyl(.035, .045, .40, 8), '#3a2415', at(Math.cos(a) * .10, Math.sin(a) * .10, .11, 0, Math.PI / 2 - .55, a + Math.PI)]); }
  p.push([cyl(.20, .22, .012, 20), '#1b1512', at(0, 0, .012)]);
  return merge(p);
};
const stumps = () => {
  const p = [];
  for (const [x, y, r, h] of [[0, 0, .24, .34], [.72, .38, .17, .25], [-.55, .55, .19, .30], [.25, -.68, .15, .22]]) {
    p.push([cyl(r * .92, r * 1.2, h, 14), '#5a3d26', at(x, y, h / 2)]);
    p.push([cyl(r * .9, r * .9, .012, 18), '#e0b77c', at(x, y, h + .004)]);
    for (const k of [.62, .34, .1]) p.push([ring(r * k, .006, 20), '#a9773f', at(x, y, h + .012)]);
  }
  for (const [x, y, a] of [[.55, -.2, .4], [-.3, -.35, 2.3]]) { p.push([cyl(.085, .085, .62, 10), '#5a3d26', at(x, y, .08, 0, Math.PI / 2, a)]); p.push([cyl(.078, .078, .63, 10), '#c99a5e', at(x, y, .08, 0, Math.PI / 2, a, .86, .86, 1.002)]); }
  p.push([cyl(.018, .022, .55, 8), '#8a5a2b', at(.07, .02, .55, -.35, .25, 0)]);
  p.push([box(.17, .022, .09), '#9aa4ab', at(.03, -.01, .39, -.35, .25, 0)]);
  return merge(p);
};
const sapling = () => merge([
  [cyl(.010, .018, .55, 8), '#6b4a2c', at(0, 0, .30)],
  ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, z = .28 + i * .022, r = .12 - i * .004; return [ball(.055, 10, 6), i % 3 ? '#4f9a2f' : '#7cbf3c', at(Math.cos(a) * r, Math.sin(a) * r, z, .5 * Math.sin(i), .5 * Math.cos(i), a, 1.3, .7, .22)]; }),
]);
const soil = () => merge([
  [ball(.19, 16, 8), '#7a5233', at(0, 0, -.01, 0, 0, 0, 1, 1, .45)],
  [cyl(.012, .012, .55, 6), '#e8dcc0', at(.17, 0, .27)],
  [box(.15, .012, .10), '#f08a2c', at(.25, 0, .49)],
]);
const tap = () => merge([
  [box(.09, .09, .80), '#6b4a2c', at(0, 0, .40)],
  [box(.22, .04, .14), '#e8e0c8', at(0, 0, .76)],
  [cyl(.028, .028, .20), '#b8c2c9', at(.13, 0, .58, 0, Math.PI / 2, 0)],
  [cyl(.028, .028, .07), '#b8c2c9', at(.215, 0, .55)],
  [cyl(.012, .012, .07), '#8b969e', at(.14, 0, .625)],
  [ring(.045, .010), '#d63a2a', at(.14, 0, .665)],
  [cyl(.34, .36, .006, 28), '#3d6f8c', at(.26, 0, .010)],
]);
const bag = () => merge([
  [ball(.20, 18, 14), '#3f7d52', at(0, 0, .15, 0, 0, 0, 1, .9, .78)],
  [cyl(.035, .085, .09), '#3f7d52', at(0, 0, .32)],
  [ring(.04, .012), '#f2c14e', at(0, 0, .345)],
  [ball(.06), '#e0b04a', at(.16, -.12, .03, 0, 0, .5, 1.5, .8, .4)],
  [ball(.06), '#e0b04a', at(.19, .02, .03, 0, 0, -.3, 1.5, .8, .4)],
]);
const bucket = () => merge([
  [cyl(.165, .125, .26, 24, true), '#c8ced4', at(0, 0, .13)],
  [cyl(.125, .125, .012, 24), '#8b969e', at(0, 0, .008)],
  [ring(.166, .010, 28), '#8b969e', at(0, 0, .262)],
  [cyl(.150, .150, .008, 24), '#4aa7dd', at(0, 0, .225)],
  [ring(.17, .007, 28), '#59636b', at(0, 0, .26, Math.PI / 2 - .5, 0, 0)],
]);
const youngTree = () => merge([
  [cyl(.10, .075, .13, 14), '#a9552f', at(0, 0, .065)],
  [ring(.10, .012), '#c46a3c', at(0, 0, .13)],
  [cyl(.009, .013, .28, 8), '#6b4a2c', at(0, 0, .26)],
  ...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4; return [ball(.045, 10, 6), i % 2 ? '#4f9a2f' : '#7cbf3c', at(Math.cos(a) * .055, Math.sin(a) * .055, .27 + i * .017, .5 * Math.sin(i), .5 * Math.cos(i), a, 1.3, .8, .28)]; }),
]);
// üç kutu aynı biçim ve renkte: yalnız İngilizce yazısı ayırır
const bin = () => merge([
  [box(.34, .34, .50), '#59707a', at(0, 0, .25)],
  [box(.37, .37, .05), '#3d4f57', at(0, 0, .525)],
  [box(.22, .12, .006), '#1b2226', at(0, 0, .553)],
  [box(.012, .24, .15), '#f2ead2', at(.172, 0, .30)],
]);

export const BUILD = { binoculars, compass, torch, rod, litterPiece, litterRest, fire: stonesAndLogs, stumps, sapling, soil, tap, bag, bucket, youngTree, bin };

/** Nesneleri sahneye koyan küçük yönetici. */
export function propKit(B, U) {
  const items = new Map(), geos = new Map();
  function add(id, kind, pos, yaw = 0, opts = {}) {
    remove(id);
    if (!geos.has(kind)) geos.set(kind, BUILD[kind]());
    const m = B.material(U, VS, FS, { uniforms: { uGloss: opts.gloss ?? .35, uRim: 0 } });
    const o = new THREE.Mesh(geos.get(kind), m.main), s = new THREE.Mesh(geos.get(kind), m.depth);
    for (const x of [o, s]) { x.frustumCulled = false; x.position.fromArray(pos); x.rotation.z = yaw; x.scale.setScalar(opts.scale ?? 1); }
    B.scene.add(o); B.near.add(s);
    const item = { id, kind, o, s, m, pos: new THREE.Vector3().fromArray(pos) };
    items.set(id, item);
    return item;
  }
  function remove(id) {
    const it = items.get(id);
    if (!it) return;
    B.scene.remove(it.o); B.near.remove(it.s); it.m.main.dispose(); it.m.depth.dispose(); items.delete(id);
  }
  const clear = () => { for (const id of [...items.keys()]) remove(id); };
  const rim = (id) => { for (const it of items.values()) it.m.main.uniforms.uRim.value = it.id === id ? .9 : 0; };
  const move = (id, pos) => { const it = items.get(id); if (it) { it.o.position.fromArray(pos); it.s.position.fromArray(pos); it.pos.fromArray(pos); } };
  return { add, remove, clear, rim, move, items, get: (id) => items.get(id) };
}

// ------------------------------------------------------------ duman, alev, damla
function sprite(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
/** Hareketli parçacıklar: 'smoke' yükselir, 'flame' titrer, 'drip' düşer. Işık hesabı yok (ucuz). */
export function particles(B) {
  const list = [];
  const TEX = { smoke: sprite('rgba(235,235,240,.9)', 'rgba(235,235,240,0)'), flame: sprite('rgba(255,235,150,1)', 'rgba(255,90,10,0)'), drip: sprite('rgba(200,240,255,1)', 'rgba(90,170,230,0)') };
  const SPEC = { smoke: { n: 26, size: .34, opacity: .55, life: 4.5 }, flame: { n: 14, size: .16, opacity: 1, life: .7 }, drip: { n: 10, size: .035, opacity: 1, life: .55 } };
  function add(kind, pos) {
    const spec = SPEC[kind], g = new THREE.Group();
    const mat = new THREE.SpriteMaterial({ map: TEX[kind], transparent: true, depthWrite: false, opacity: spec.opacity, blending: kind === 'flame' ? THREE.AdditiveBlending : THREE.NormalBlending, color: kind === 'flame' ? 0xffffff : 0xcfd3da });
    if (kind === 'flame') mat.color.setRGB(5, 3, 1.4); else if (kind === 'smoke') mat.color.setRGB(1.6, 1.65, 1.75); else mat.color.setRGB(1.4, 2.2, 3);
    for (let i = 0; i < spec.n; i++) g.add(new THREE.Sprite(mat.clone()));
    g.position.fromArray(pos); g.renderOrder = 12; B.scene.add(g);
    const e = { kind, g, spec };
    list.push(e);
    return e;
  }
  function update(t) {
    for (const { kind, g, spec } of list) g.children.forEach((s, i) => {
      const u = (t / spec.life + i / spec.n) % 1, a = i * 2.4;
      if (kind === 'smoke') { s.position.set(Math.sin(a) * .10 + u * u * .55, Math.cos(a) * .10 + u * .2, .12 + u * 2.3); s.scale.setScalar(spec.size * (.4 + u * 1.5)); s.material.opacity = spec.opacity * Math.min(1, u * 6) * (1 - u); }
      else if (kind === 'flame') { s.position.set(Math.sin(a) * .08 * (1 - u), Math.cos(a * 1.7) * .08 * (1 - u), .06 + u * .34); s.scale.setScalar(spec.size * (1 - u * .7)); s.material.opacity = 1 - u; }
      else { s.position.set(0, 0, -u * u * .50); s.scale.setScalar(spec.size * (i < 3 ? 1.4 : 1)); s.material.opacity = 1 - u * .3; }
    });
  }
  function remove(e) { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); B.scene.remove(e.g); for (const s of e.g.children) s.material.dispose(); }
  return { add, update, remove, clear: () => { while (list.length) remove(list[0]); } };
}

export const onGround = (x, y, lift = 0) => [x, y, groundZ(x, y) + lift];
