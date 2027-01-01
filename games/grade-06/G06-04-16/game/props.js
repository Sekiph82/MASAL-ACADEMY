// Wildlife Explorer: ormana bırakılan nesneler ve çevre sorunları. Hepsi kodla kurulan özgün geometri;
// ormanın ışığı, gölgesi ve sisi (forest/glsl.js) ile boyanır, ayrıca görsel dosyası yoktur.
import * as THREE from './vendor/three.module.js';
import { texture } from './forest/load.js';
import { LIGHT, HASH } from './forest/glsl.js';
import { groundZ } from './forest/world.js';

const VS = /* glsl */`
attribute vec3 tone; attribute float mat; varying vec3 vP, vN, vT, vL; varying float vM;
void main(){ vec4 p = modelMatrix*vec4(position, 1.); vP = p.xyz; vL = position; vN = normalize(mat3(modelMatrix)*normal); vT = tone; vM = mat; gl_Position = projectionMatrix*viewMatrix*p; }`;
// mat 10: ormanda yatan yumuşak taş (yosunlu). mat: 0 boya, 1 kabuk, 2 kesik odun, 3 metal, 4 buruşuk plastik, 5 bez, 6 toprak/taş, 7 yaprak
const FS = /* glsl */`
uniform float uGloss, uRim; uniform sampler2D uBark; varying vec3 vP, vN, vT, vL; varying float vM;
#ifdef DEPTH
void main(){ gl_FragColor = vec4(1.); }
#else
${LIGHT}
${HASH}
float n3(vec3 q){ return .5*(vnoise(q.xy + q.z*1.7) + vnoise(q.yz*1.3 + q.x*2.1)); }
vec3 bump(vec3 N, vec3 q, float k){ float a = n3(q); vec3 g = vec3(n3(q + vec3(.15, 0., 0.)) - a, n3(q + vec3(0., .15, 0.)) - a, n3(q + vec3(0., 0., .15)) - a); return normalize(N - (g - N*dot(g, N))*k); }
void main(){
  vec3 N = normalize(vN)*(gl_FrontFacing ? 1. : -1.);
  int m = int(vM + .5); float gloss = uGloss;
  vec3 alb = vT*(.90 + .2*n3(vL*60.));
  if (m == 1){ vec3 w = abs(normalize(vN)); vec3 b = texture2D(uBark, vec2((w.x > w.y ? vL.y : vL.x)*3.2, vL.z*1.4)).rgb; if (w.z > .75) b = texture2D(uBark, vL.xy*3.).rgb; alb = vT*b*b*4.2; N = bump(N, vL*vec3(70., 70., 14.), 2.2); gloss = .08; }
  else if (m == 2){ float r = length(vL.xy); float ring = .5 + .5*sin(n3(vL*9.)*7. + r*260.); alb = vT*(.72 + .38*ring)*(.85 + .3*n3(vL*40.)); gloss = .1; }
  else if (m == 3){ float br = vnoise(vec2(atan(vL.y, vL.x)*30., vL.z*260.)); alb = vT*(.55 + .25*br + .25*n3(vL*14.)); vec3 R = reflect(-normalize(uEye - vP), N); alb *= .55; gloss = 1.; alb += uSky*max(R.z, 0.)*.9 + uGroundCol*max(-R.z, 0.); }
  else if (m == 4){ N = bump(bump(N, vL*24., 3.2), vL*70., 1.1); alb = vT*(.8 + .3*n3(vL*18.)); gloss = .9; }
  else if (m == 5){ float wv = sin(vL.x*520.)*sin((vL.y + vL.z)*520.); alb = vT*(.86 + .10*wv + .16*n3(vL*12.)); N = bump(N, vL*22., .9); gloss = .06; }
  else if (m == 6){ float g = n3(vL*26.) , f = n3(vL*110.); alb = vT*(.55 + .65*g + .25*f); N = bump(N, vL*40., 2.0); gloss = .05; }
  else if (m == 10){ float g = n3(vL*9.), f = n3(vL*38.); alb = vT*(.82 + .3*g + .12*f); N = bump(N, vL*16., .7); gloss = .04; }
  else if (m == 7){ alb = vT*(.7 + .5*n3(vL*55.)); N = bump(N, vL*60., .7); gloss = .2; }
  if (m == 8){ gl_FragColor = vec4(vT*7., 1.); return; }
  if (m == 9){ alb = vT; gloss = 1.; }
  alb *= mix(.55, 1., smoothstep(-.01, .10, vL.z));                   // yere yakın yerler gölgede kalır
  vec3 c = lit(vP, N, alb, vec3(0.), .85, gloss, sunAt(vP + N*.004));
  c += alb*uSky*.45;
  // siste ve ay ışığında nesne kara leke olmasın: bakışa dönük yumuşak dolgu ve kenar ışığı
  float dim = max(uNight, smoothstep(.02, .045, uBeta)), nv = abs(dot(N, normalize(uEye - vP)));
  c += alb*(uSky*.9 + vec3(.16, .17, .19))*(.35 + .65*nv)*(.25 + dim);
  c += vec3(.30, .36, .46)*pow(1. - nv, 3.)*dim*.55;
  if (m == 9) c += vT*(.30 + .10*dim);                                                  // nesneler gölgede de seçilsin
  c += uRim*vec3(1.5, 1.15, .45)*pow(1. - abs(dot(N, normalize(uEye - vP))), 2.)*(.7 + .3*sin(uTime*5.));
  gl_FragColor = vec4(haze(c, vP), 1.);
}
#endif`;
// resimli yüzler (levha yazısı, ziyaretçi resimleri): aynı orman ışığı, saydam yerler atılır
const PIC_VS = /* glsl */`
varying vec3 vP, vN; varying vec2 vUv;
void main(){ vUv = uv; vec4 p = modelMatrix*vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*p; }`;
const PIC_FS = /* glsl */`
uniform sampler2D uPic; uniform float uRim; varying vec3 vP, vN; varying vec2 vUv;
${LIGHT}
void main(){
  vec4 t = texture2D(uPic, vUv); if (t.a < .5) discard;
#ifdef DEPTH
  gl_FragColor = vec4(1.);
#else
  vec3 alb = pow(t.rgb, vec3(2.2));
  float sun = sunAt(vP + vec3(0., 0., .03));
  vec3 c = alb*(uSunCol*(.10 + .16*sun) + uSky*2.3 + uGroundCol*.8 + vec3(.05));
  c += uRim*vec3(.5, .38, .12)*(.5 + .5*sin(uTime*5.));
  gl_FragColor = vec4(haze(c, vP), 1.);
#endif
}`;

const rgb = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const M = () => new THREE.Matrix4();
const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => M().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'ZYX')), new THREE.Vector3(sx, sy, sz));
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
const cyl = (r0, r1, h, seg = 16, open = false) => new THREE.CylinderGeometry(r0, r1, h, seg, 1, open).rotateX(Math.PI / 2); // eksen z
const ball = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
const ring = (R, r, seg = 24) => new THREE.TorusGeometry(R, r, 8, seg);

/** parts: [geometry, renk, matris] → tek geometri */
function merge(parts) {
  const pos = [], nor = [], tone = [], mats = [];
  for (const [g0, color, m, mat = 0] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    if (m) g.applyMatrix4(m);
    const done = g.attributes.tone, c = done ? null : rgb(color), own = done || g.attributes.color; // kendi köşe rengi olan parça (yosunlu kaya, yaprak)
    for (let i = 0; i < g.attributes.position.count; i++) {
      pos.push(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i));
      nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      tone.push(...(own ? [own.getX(i), own.getY(i), own.getZ(i)] : c)); mats.push(done ? g.attributes.mat.getX(i) : mat);
    }
    g.dispose(); g0.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 3));
  out.setAttribute('mat', new THREE.Float32BufferAttribute(mats, 1));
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
// gerçek olta: mantar saplı, uca doğru incelen ve hafif bükülen uzun çubuk, halkalar, makara ve kolu, uçtan sarkan misina, mantar ve iğne
const rod = () => {
  const P = (u) => [-.30 + u * .84, 0, .040 + .20 * u * u], line = '#f4f6fa', p = [];
  const seg = (a, b, r0, r1, col, mat) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); const g = new THREE.CylinderGeometry(r1, r0, d.length(), 9).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); p.push([g, col, at(...A.clone().add(B).multiplyScalar(.5).toArray()), mat]); };
  seg(P(0), P(.14), .050, .046, '#f0c98c', 5); seg(P(.14), P(.19), .042, .040, '#2a2a30', 3);
  for (let i = 0; i < 9; i++) { const u = .19 + i * .09; seg(P(u), P(u + .09), .038 - i * .0022, .036 - i * .0022, '#e4572e', 0); }
  for (const u of [.34, .55, .74, .90, 1]) { const q = P(u); p.push([ring(.012, .0028, 12), '#d9dde4', at(q[0], q[1], q[2] - .014, 0, Math.PI / 2, 0), 3]); }
  const r = P(.17); p.push([cyl(.062, .062, .034, 20), '#c4ccd4', at(r[0], 0, r[2] - .048, Math.PI / 2, 0, 0), 3], [ring(.062, .009), '#d9b25a', at(r[0], .016, r[2] - .048, Math.PI / 2, 0, 0), 3], [ball(.012, 8, 6), '#c0392b', at(r[0] + .028, .034, r[2] - .048), 0]);
  seg(r.map((v, k) => v - [0, 0, .01][k]), [r[0] + .02, 0, r[2] - .04], .006, .006, '#c4ccd4', 3); seg([r[0], .02, r[2] - .048], [r[0] + .028, .032, r[2] - .048], .004, .004, '#2a2a30', 3);
  const tip = P(1); seg(tip, [tip[0] + .05, .09, .070], .004, .004, line, 0);
  const b = [tip[0] + .05, .09, .070]; p.push([ball(.072), '#e0301f', at(...b), 0], [ball(.073), '#f8f4e8', at(b[0], b[1], b[2] + .022, 0, 0, 0, 1, 1, .6), 0], [cyl(.010, .010, .08, 8), '#e0301f', at(b[0], b[1], b[2] + .09), 0]);
  p.push([ring(.018, .0035, 12), '#c4ccd4', at(b[0] - .07, b[1] + .01, .012), 3]);
  return merge(p);
};

// ------------------------------------------------------------ çevre sorunları ve çözümleri
const bottle = (color = '#7fd0ee') => [
  [cyl(.040, .040, .17), color, at(0, 0, 0, 0, Math.PI / 2, 0)],
  [cyl(.017, .040, .05), color, at(.11, 0, 0, 0, Math.PI / 2, 0)],
  [cyl(.018, .018, .028), '#e8532f', at(.148, 0, 0, 0, Math.PI / 2, 0)],
  [cyl(.0415, .0415, .06), '#f4f4ee', at(-.01, 0, 0, 0, Math.PI / 2, 0)],
];
const moved = (parts, m) => parts.map(([g, c, t, k]) => [g, c, M().multiplyMatrices(m, t || M()), k]);
const canParts = (color = '#d8332a') => [
  [cyl(.048, .048, .15, 24), color, at(0, 0, 0, 0, Math.PI / 2, 0), 3],
  [cyl(.0485, .0485, .035, 24, true), '#f4f4ee', at(.01, 0, 0, 0, Math.PI / 2, 0), 0],
  [cyl(.040, .048, .012, 24), '#e8ecef', at(.081, 0, 0, 0, Math.PI / 2, 0), 3],
  [cyl(.048, .040, .012, 24), '#e8ecef', at(-.081, 0, 0, 0, Math.PI / 2, 0), 3],
  [ring(.014, .004, 14), '#aab4bc', at(.090, .006, 0, 0, Math.PI / 2, 0), 3],
];
const paperParts = () => [
  [box(.17, .125, .004), '#f6f3ea', at(0, 0, .004, .04, -.05, .2), 0],
  ...[-.036, -.014, .008, .030].map((y, i) => [box(i ? .13 : .09, .008, .003), '#4a4a52', at(i ? .004 : -.018, y, .009, .04, -.05, .2), 0]),
  [crumple(.052, 1, 1, .85, .22, 5), '#f2efe4', at(.11, .08, .042), 5],
];
const bagParts = () => [
  [crumple(.10, 1.05, .85, .5, .18, 2), '#f4f6f8', at(0, 0, .045), 4],
  [ring(.048, .012, 20), '#f4f6f8', at(-.052, 0, .10, Math.PI / 2, -.35, 0), 4],
  [ring(.048, .012, 20), '#f4f6f8', at(.052, 0, .10, Math.PI / 2, .35, 0), 4],
  [box(.085, .004, .045), '#2f7fc4', at(0, -.083, .055, -.25, 0, 0), 0],
];
const litterBottle = () => merge(moved(bottle(), at(0, 0, .042, 0, 0, 0, 1.25, 1.25, 1.25)));
const litterCan = () => merge(moved(canParts(), at(0, 0, .060, 0, 0, 0, 1.25, 1.25, 1.25)));
const litterPaper = () => merge(moved(paperParts(), at(0, 0, 0, 0, 0, 0, 1.3, 1.3, 1.3)));
const litterBag = () => merge(moved(bagParts(), at(0, 0, 0, 0, 0, 0, 1.2, 1.2, 1.2)));
const litterPiece = litterBottle;
const litterRest = () => merge([
  ...moved(bagParts(), at(.02, .10, 0, 0, 0, .4)),
  ...moved(bottle(), at(-.20, -.08, .042, 0, 0, .7)), ...moved(bottle('#8fd8a0'), at(.17, .22, .042, 0, 0, 2.5)),
  ...moved(canParts(), at(.24, -.12, .048, 0, 0, 2.1)), ...moved(canParts('#2f6fc4'), at(-.22, .18, .048, 0, 0, 4.0)),
  ...moved(paperParts(), at(.0, -.24, 0, 0, 0, 1.2)),
]);
const can = () => merge(moved(canParts(), at(0, 0, .075, 0, -Math.PI / 2, 0)));
const campfire = (out) => () => {
  const p = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.push([new THREE.IcosahedronGeometry(.072, 1), i % 2 ? '#8d8a82' : '#a5a197', at(Math.cos(a) * .3, Math.sin(a) * .3, .035, i, i * 2, i * 3, 1, 1, .75), 6]); }
  // sönünce: açık gri kül yığını, üstünde kara odunlar ve küllü uçlar (alev ve kor yok)
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .5, t = at(Math.cos(a) * .10, Math.sin(a) * .10, .11, 0, Math.PI / 2 - .55, a + Math.PI); p.push([cyl(.035, .045, .40, 9), out ? '#15100d' : '#5c4636', t, out ? 0 : 1]); if (out) { const end = at(Math.cos(a) * .255, Math.sin(a) * .255, .045, 0, Math.PI / 2 - .55, a + Math.PI); p.push([cyl(.046, .048, .06, 9), '#5c4636', end, 1]); p.push([ball(.034, 10, 8), '#d6d3cc', at(0, 0, .19 + i * .004, 0, 0, 0, 1.2, 1.2, .5), 0]); } }
  p.push([cyl(out ? .24 : .20, out ? .26 : .22, .016, 24), out ? '#b7b3aa' : '#1b1512', at(0, 0, .012), 0]);
  if (out) for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .06 + (i % 5) * .035; p.push([new THREE.IcosahedronGeometry(.022 + (i % 3) * .006, 0), i % 3 ? '#cfccc4' : '#2a2522', at(Math.cos(a) * r, Math.sin(a) * r, .03, i, i * 2, i, 1, 1, .6), 0]); }
  return merge(p);
};
const stonesAndLogs = campfire(false), fireOut = campfire(true);
const stumps = () => {
  const p = [];
  for (const [x, y, r, h] of [[0, 0, .24, .34], [.72, .38, .17, .25], [-.55, .55, .19, .30], [.25, -.68, .15, .22]]) {
    p.push([cyl(r * .92, r * 1.25, h, 22), '#a89278', at(x, y, h / 2), 1]);
    p.push([cyl(r * .9, r * .9, .012, 22), '#b98d55', at(x, y, h + .004), 2]);
    for (const k of [.62, .34, .1]) p.push([ring(r * k, .004, 24), '#8a6436', at(x, y, h + .011), 2]);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + x * 5; p.push([cyl(r * .22, r * .06, r * 1.1, 7), '#8c7862', at(x + Math.cos(a) * r, y + Math.sin(a) * r, .03, 0, Math.PI / 2 + .18, a), 1]); }
  }
  for (const [x, y, a] of [[.55, -.2, .4], [-.3, -.35, 2.3]]) { p.push([cyl(.085, .085, .62, 14), '#a89278', at(x, y, .08, 0, Math.PI / 2, a), 1]); p.push([cyl(.078, .078, .63, 14), '#b98d55', at(x, y, .08, 0, Math.PI / 2, a, .86, .86, 1.002), 2]); }
  p.push([cyl(.018, .022, .55, 8), '#9a7a55', at(.07, .02, .55, -.35, .25, 0), 2]);
  p.push([box(.17, .022, .09), '#9aa4ab', at(.03, -.01, .39, -.35, .25, 0), 3]);
  return merge(p);
};
const sapling = () => merge([
  [cyl(.010, .018, .55, 8), '#9a7a55', at(0, 0, .30), 1],
  ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, z = .28 + i * .022, r = .12 - i * .004; return [ball(.066, 10, 6), i % 3 ? '#5fc22e' : '#a6e443', at(Math.cos(a) * r, Math.sin(a) * r, z, .5 * Math.sin(i), .5 * Math.cos(i), a, 1.3, .7, .22), 7]; }),
]);
const soil = () => merge([
  [ball(.19, 16, 8), '#5a3d28', at(0, 0, -.01, 0, 0, 0, 1, 1, .45), 6],
  [cyl(.012, .012, .55, 6), '#c9b088', at(.17, 0, .27), 2],
  [box(.15, .012, .10), '#d8742a', at(.25, 0, .49), 5],
]);
const tap = () => merge([
  [box(.09, .09, .80), '#a89278', at(0, 0, .40), 1],
  [box(.22, .04, .14), '#e8e0c8', at(0, 0, .76)],
  [cyl(.028, .028, .20), '#b8c2c9', at(.13, 0, .58, 0, Math.PI / 2, 0), 3],
  [cyl(.028, .028, .07), '#b8c2c9', at(.215, 0, .55), 3],
  [cyl(.012, .012, .07), '#8b969e', at(.14, 0, .625)],
  [ring(.045, .010), '#d63a2a', at(.14, 0, .665)],
]);
// siyah çöp torbası: kırışık gövde, boğulmuş boyun, iki uç
function crumple(r, sx, sy, sz, amp, seed) {
  const g = new THREE.IcosahedronGeometry(r, 4), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 41 + seed) * Math.sin(v.y * 37 + seed * 2) * Math.sin(v.z * 43) + .5 * Math.sin(v.x * 89 + v.z * 71) * Math.sin(v.y * 97);
    v.multiplyScalar(1 + amp * n);
    const u = v.z / r, neck = u > .55 ? 1 - (u - .55) * 1.5 : 1;
    p.setXYZ(i, v.x * sx * neck, v.y * sy * neck, Math.max(-r * .55, v.z) * sz);
  }
  g.computeVertexNormals(); return g;
}
// kampçının kaldırdığı şey: kibrit kutusu ya da yiyecek
const matchbox = () => merge([[box(.20, .13, .07), '#c9402a', at(0, 0, .035), 5], [box(.16, .09, .008), '#f4e6b0', at(0, 0, .074), 5], ...[-.04, 0, .04].map((y) => [cyl(.006, .006, .17, 6), '#d9b47a', at(.10, y, .09, 0, Math.PI / 2, 0), 2]), ...[-.04, 0, .04].map((y) => [ball(.015, 8, 6), '#b8261a', at(.19, y, .09), 5])]);
const snack = () => merge([[ball(.10, 16, 10), '#c98a3a', at(-.04, -.05, .055, 0, 0, .5, 1.5, .9, .62), 6], [ball(.068, 16, 12), '#c2321f', at(.08, .08, .068), 5], [ball(.062, 16, 12), '#8fae2c', at(.12, -.06, .062), 5], [cyl(.006, .006, .04, 6), '#5a3a1c', at(.08, .08, .14), 2]]);
// çöp torbası: altı geniş ve yere oturmuş, boynu ipten büzülmüş, ağzı dışa açılan iki kulak düğümü
const bag = () => {
  const prof = [[0, 0], [.13, .004], [.19, .04], [.205, .10], [.185, .17], [.13, .23], [.062, .27], [.045, .29], [.062, .315], [.095, .345]].map(([r, z]) => new THREE.Vector2(r, z));
  const body = new THREE.LatheGeometry(prof, 28), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .10 * Math.sin(a * 7 + y * 21) * Math.min(1, y * 9) + (y > .3 ? .22 * Math.sin(a * 5) : 0); p.setXYZ(i, x * k, y, z * k); }
  body.computeVertexNormals(); body.rotateX(Math.PI / 2);
  return merge([
    [body, '#2f5d46', null, 4],
    [ring(.052, .013), '#e4b548', at(0, 0, .288), 0],
    [cyl(.007, .007, .12, 6), '#e4b548', at(.085, 0, .255, 0, .75, 0), 0],
    [ball(.018, 8, 6), '#e4b548', at(.13, 0, .21), 0],
    ...[-1, 1].map((s) => [new THREE.ConeGeometry(.04, .11, 8), '#3a7256', at(s * .075, 0, .385, Math.PI / 2, s * .85, 0), 4]),
  ]);
};
const bucket = () => merge([
  [cyl(.165, .125, .26, 24, true), '#c8ced4', at(0, 0, .13), 3],
  [cyl(.125, .125, .012, 24), '#8b969e', at(0, 0, .008), 3],
  [ring(.166, .010, 28), '#aab4bc', at(0, 0, .262), 3],
  [cyl(.150, .150, .008, 24), '#4aa7dd', at(0, 0, .225)],
  [ring(.17, .007, 28), '#59636b', at(0, 0, .26, Math.PI / 2 - .5, 0, 0), 3],
]);
const youngTree = () => merge([
  [cyl(.10, .075, .13, 14), '#a9552f', at(0, 0, .065), 6],
  [ring(.10, .012), '#c46a3c', at(0, 0, .13), 6],
  [cyl(.009, .013, .28, 8), '#9a7a55', at(0, 0, .26), 1],
  ...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4; return [ball(.045, 10, 6), i % 2 ? '#4f9a2f' : '#7cbf3c', at(Math.cos(a) * .055, Math.sin(a) * .055, .27 + i * .017, .5 * Math.sin(i), .5 * Math.cos(i), a, 1.3, .8, .28), 7]; }),
]);
// üç kutu aynı biçim ve renkte: yalnız İngilizce yazısı ayırır
const bin = () => merge([
  [box(.34, .34, .50), '#59707a', at(0, 0, .25), 3],
  [box(.37, .37, .05), '#3d4f57', at(0, 0, .525), 3],
  [box(.22, .12, .006), '#1b2226', at(0, 0, .553)],
  [box(.012, .24, .15), '#f2ead2', at(.172, 0, .30)],
]);

// ------------------------------------------------------------ L05 ve sonrası
const rope = () => merge([
  ...[0, 1, 2, 3].map((i) => [ring(.11 - i * .006, .017, 32), '#c9a25c', at(.004 * i, 0, .018 + i * .024, .05 * i, -.04 * i, 0), 5]),
  [cyl(.014, .014, .20, 8), '#c9a25c', at(.10, -.08, .02, 0, Math.PI / 2, .6), 5],
  [cyl(.02, .02, .045, 8), '#a8452f', at(.19, -.14, .02, 0, Math.PI / 2, .6), 5],
]);
// matara yan yatar: ayakta ince uzun durunca dar ekrana sığmıyordu
const flask = () => merge(moved([
  [cyl(.055, .055, .17, 24), '#2f7f8f', at(0, 0, .095), 3],
  [cyl(.030, .055, .035, 24), '#2f7f8f', at(0, 0, .197), 3],
  [cyl(.028, .028, .035, 20), '#20262a', at(0, 0, .232), 0],
  [ring(.026, .007), '#20262a', at(0, 0, .262, Math.PI / 2, 0, 0), 0],
  [cyl(.0565, .0565, .05, 24, true), '#d9b25a', at(0, 0, .095), 5],
], at(0, 0, .057, 0, Math.PI / 2, 0)));
const paper_map = () => merge([
  ...[0, 1, 2].map((i) => [box(.10, .17, .006), i === 1 ? '#d8cf9f' : '#eadfae', at(-.098 + i * .098, 0, .018 + (i === 1 ? .012 : 0), 0, i === 0 ? -.13 : i === 2 ? .13 : 0, 0), 5]),
  [box(.20, .010, .004), '#4a86b8', at(.01, .02, .040, 0, 0, .5), 0],
  [box(.11, .008, .004), '#7a9a46', at(-.05, -.04, .040, 0, 0, -.6), 0],
  [ball(.012), '#d63a2a', at(.06, -.02, .042), 0],
]);
// kamp çadırı: iki eğik bez yüzey, koyu giriş, yana bağlı kapı, direk, ipler ve kazıklar (ölçek 1: yaklaşık yarım metre)
const tri = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return g; };
const tent = () => {
  const L = .30, W = .24, H = .30, parts = [], N = 10, M = 6;
  // bez iki direk arasında hafifçe sarkar: düz levha gibi görünmesin; dikiş yerleri koyu, eteği toprağa yakın koyu renk
  const skin = (s, u, v) => { const x = -L + u * 2 * L, sag = Math.sin(Math.PI * u) * (.022 * v) + Math.sin(Math.PI * v) * (.020 + .006 * Math.sin(u * 19)); return [x, s * (W * (1 - v) - sag * .9), .005 + H * v - sag * .55]; };
  for (const s of [-1, 1]) {
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const a = skin(s, i / N, j / M), b = skin(s, (i + 1) / N, j / M), c = skin(s, (i + 1) / N, (j + 1) / M), d = skin(s, i / N, (j + 1) / M);
      const col = j === 0 ? '#9c4a14' : j >= 4 ? '#f6c56a' : (i === 2 || i === 7) ? '#b85c1a' : i % 2 ? '#d97a2a' : '#e88a36';
      parts.push([tri(a, b, c), col, null, 5], [tri(a, c, d), col, null, 5]);
    }
    // yan pencere: açık renk tül ve çerçevesi
    const w0 = skin(s, .40, .22), w1 = skin(s, .62, .22), w2 = skin(s, .51, .55), out = (p) => [p[0], p[1] + s * .004, p[2] + .002];
    parts.push([tri(out(w0), out(w1), out(w2)), '#f4d9a8', null, 5], ...[[w0, w1], [w1, w2], [w2, w0]].map(([p, q]) => limb(out(p), out(q), .0025, .0025, '#9c4a14')));
    // yan ipler ve kazıklar
    for (const u of [.12, .88]) { const p = skin(s, u, .6), q = [p[0] + (u - .5) * .16, s * (W + .14), .02]; parts.push(limb(p, q, .002, .002, '#e8dcc0'), limb([q[0], q[1], .05], [q[0], q[1] + s * .012, -.01], .007, .003, '#7a5a3a', 2)); }
    parts.push(limb([L + .02, 0, H], [L + .19, s * .06, .01], .002, .002, '#e8dcc0'));
    // ön yüzde iki yana toplanmış kapı bezleri
    parts.push([tri([L, s * W, .005], [L + .015, s * .12, .005], [L, 0, H]), '#f09a46', null, 5], limb([L + .012, s * .125, .01], [L, 0, H], .007, .005, '#9c4a14', 5));
  }
  parts.push([tri([-L, -W, .005], [-L, 0, H], [-L, W, .005]), '#b85c1a', null, 5]);
  parts.push([tri([L - .045, -.15, .006], [L - .045, .15, .006], [L - .045, 0, H * .94]), '#1a1410', null, 5]);
  // içeride görünen uyku tulumu, önde paspas
  parts.push([ball(.06, 14, 8), '#b8442c', at(L - .07, .01, .03, 0, 0, 0, 1.4, 1.5, .45), 5], [box(.09, .18, .006), '#a85a3a', at(L + .05, 0, .008), 5]);
  parts.push([box(L * 2 + .08, W * 2 + .08, .006), '#8a7446', at(0, 0, .003), 5]);
  parts.push([cyl(.008, .008, L * 2 + .10, 8), '#8a6a42', at(0, 0, H + .002, 0, Math.PI / 2, 0), 2], [cyl(.007, .007, H + .03, 8), '#8a6a42', at(L + .02, 0, H / 2), 2], [cyl(.007, .007, H + .03, 8), '#8a6a42', at(-L - .02, 0, H / 2), 2]);
  return merge(parts);
};
// dal yolundaki yerler: kuş evi (önü açık), ağaç kovuğu, dal yuvası; ağzı +x yönüne bakar
const birdbox = () => merge([
  [box(.012, .24, .26), '#9a6a38', at(-.11, 0, .13), 2], [box(.22, .012, .26), '#a87840', at(0, -.12, .13), 2], [box(.22, .012, .26), '#a87840', at(0, .12, .13), 2],
  [box(.24, .25, .016), '#8a5c30', at(0, 0, .008), 2], [box(.20, .17, .016), '#b98d55', at(-.01, -.072, .30, .62, 0, 0), 2], [box(.20, .17, .016), '#b98d55', at(-.01, .072, .30, -.62, 0, 0), 2],
  [box(.014, .22, .045), '#8a5c30', at(.105, 0, .035), 2], [box(.008, .22, .19), '#3a2818', at(-.101, 0, .12), 0], [ring(.020, .006, 12), '#d9b25a', at(.112, 0, .035, 0, Math.PI / 2, 0), 3],
  // dışarıdan da kuş yuvası olduğu anlaşılsın: arka ve yan yüzlerde giriş deliği
  [cyl(.045, .045, .006, 18), '#140d06', at(-.119, 0, .16, 0, Math.PI / 2, 0), 0], [ring(.048, .008, 18), '#5a3a1c', at(-.121, 0, .16, 0, Math.PI / 2, 0), 2],
  [cyl(.045, .045, .006, 18), '#140d06', at(0, -.129, .16, Math.PI / 2, 0, 0), 0], [cyl(.045, .045, .006, 18), '#140d06', at(0, .129, .16, Math.PI / 2, 0, 0), 0],
]);
// gövdedeki gerçek kovuk: kabuğa gömülü koyu oyuk, kalın düzensiz kabuk dudağı, içte soluk halka; arkası gövdenin içinde
const knot = () => {
  // profil (yarıçap, dışarı taşma): kabarık kabuk dudağı, içeri doğru kararan oyuk
  const bowl = (pts) => {
    const g = new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), 30), q = g.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), a = Math.atan2(z, x), k = 1 + .07 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 11); q.setXYZ(i, x * k, q.getY(i), z * k * 1.12); }
    g.computeVertexNormals(); g.rotateZ(-Math.PI / 2); return g;
  };
  return merge([
    [bowl([[.175, -.035], [.165, .025], [.142, .062]]), '#4a3420', at(0, 0, .14), 1],
    [bowl([[.142, .062], [.122, .070], [.103, .056]]), '#8a6a42', at(0, 0, .14), 1],
    [bowl([[.103, .056], [.090, .028], [.078, .010]]), '#3a2412', at(0, 0, .14), 0],
    [bowl([[.078, .010], [.050, .002], [.001, 0]]), '#050302', at(0, 0, .14), 0],
  ]);
};
// çalı çırpıdan yuva: üst üste geçen ince dallar ve içinde üç benekli yumurta
const nest = () => merge([
  [cyl(.085, .055, .02, 22), '#4a3018', at(0, 0, .012), 6],
  ...Array.from({ length: 70 }, (_, i) => { const a = i * 2.39996, lv = (i % 7) / 7, r = .085 + .035 * ((i * 13) % 5) / 5; return [cyl(.0035, .0028, .105 + .03 * ((i * 7) % 3), 5), ['#7a5a32', '#a8884e', '#5a3f22', '#c0a064'][i % 4], at(Math.cos(a) * r, Math.sin(a) * r, .018 + lv * .065, .22 * Math.sin(i * 1.7), Math.PI / 2 + .2 * Math.cos(i * 2.3), a + Math.PI / 2 + .35 * Math.sin(i)), 2]; }),
  ...[[-.030, .012], [.028, .026], [.012, -.032]].flatMap(([x, y], i) => [[ball(.030, 16, 12), '#d8ecea', at(x, y, .052, .4 * i, .3, i, 1, 1, 1.28), 0], ...[0, 1, 2, 3].map((k) => [ball(.0042, 6, 5), '#6a5238', at(x + Math.cos(k * 2 + i) * .022, y + Math.sin(k * 2 + i) * .022, .064 + (k % 3) * .006), 0])]),
]);
const note = () => merge([
  [box(.13, .095, .012), '#f6f1df', at(0, 0, .012, 0, 0, 0), 5], [box(.13, .095, .004), '#fffaea', at(.004, .004, .030, .28, 0, 0), 5],
  ...[-.02, .002, .024].map((y) => [box(.085, .007, .003), '#3a4a6a', at(0, y, .040, .28, 0, 0), 0]),
  [ball(.016), '#d63a2a', at(.045, .03, .045, 0, 0, 0, 1, 1, .5)],
]);

// ------------------------------------------------------------ insanlar: hacimli, ormanın ışığını alan figürler (ölçek 1 = 1,7 m)
const limb = (a, b, r0, r1, color, mat = 5) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return [g, color, at(...A.clone().add(B).multiplyScalar(.5).toArray()), mat];
};
function figure({ coat, legs, hat, hair, hold }) {
  const skin = '#c98e66', p = [];
  for (const s of [-1, 1]) {
    p.push(limb([.0, s * .11, .06], [.0, s * .10, .50], .062, .075, legs), limb([.0, s * .10, .50], [0, s * .095, .90], .075, .095, legs));
    p.push([ball(.075, 14, 10), '#2c2018', at(.045, s * .11, .05, 0, 0, 0, 1.55, 1, .72), 5], [ball(.082), legs, at(0, s * .10, .50), 5]);
    const hx = hold ? .28 : .03, hz = hold ? 1.06 : .80;
    p.push(limb([0, s * .23, 1.40], [.02, s * .29, 1.12], .062, .050, coat), limb([.02, s * .29, 1.12], [hx, s * (hold ? .11 : .30), hz], .050, .038, coat));
    p.push([ball(.075), coat, at(0, s * .22, 1.40), 5], [ball(.040), skin, at(hx + .01, s * (hold ? .11 : .30), hz - .03, 0, 0, 0, 1, .75, 1.15), 5], ...[-.022, 0, .022].map((k) => limb([hx + .03, s * (hold ? .11 : .30) + k, hz - .05], [hx + .045, s * (hold ? .11 : .30) + k, hz - .10], .010, .007, skin)));
    // düğmeler ve cep
    p.push([ball(.009, 8, 6), '#efe6d2', at(.160, 0, 1.30 - .09 * (s + 1)), 5], [box(.012, .075, .012), legs, at(.142, s * .085, 1.29), 5]);
    // göz akı, gözbebeği, kaş, kulak
    p.push([ball(.019, 10, 8), '#f2ece0', at(.103, s * .038, 1.662, 0, 0, 0, .55, 1.15, .8), 0], [ball(.009, 8, 6), '#3a2616', at(.114, s * .037, 1.662), 0]);
    p.push(limb([.110, s * .018, 1.690], [.103, s * .062, 1.686], .0055, .004, hair), [ball(.026, 10, 8), skin, at(-.002, s * .108, 1.645, 0, 0, 0, .7, .45, 1.1), 5]);
    p.push(limb([.100, s * .030, 1.602], [.108, 0, 1.592], .0035, .0045, '#8a3e30'));
    // yaka ve parmaklar
    p.push(limb([.09, s * .075, 1.47], [.155, s * .004, 1.40], .022, .008, '#efe6d2'));
  }
  p.push(limb([0, 0, .88], [0, 0, 1.18], .150, .158, coat), limb([0, 0, 1.18], [0, 0, 1.44], .158, .185, coat));
  p.push([ball(.185, 18, 12), coat, at(0, 0, 1.43, 0, 0, 0, .82, 1.12, .55), 5], [ball(.15), legs, at(0, 0, .90, 0, 0, 0, .9, 1.05, .6), 5], [ring(.150, .016, 24), '#3a2a1a', at(0, 0, .93), 5]);
  p.push(limb([0, 0, 1.47], [0, 0, 1.56], .052, .050, skin), [ball(.115, 20, 16), skin, at(.008, 0, 1.65, 0, 0, 0, .95, .92, 1.08), 5]);
  p.push([ball(.020, 8, 6), '#b97c56', at(.118, 0, 1.638), 5], [ball(.120, 20, 16), hair, at(-.022, 0, 1.675, 0, 0, 0, .96, .99, 1.02), 5]);
  p.push([cyl(.175, .19, .022, 24), hat, at(.0, 0, 1.745), 5], [cyl(.095, .115, .085, 20), hat, at(-.005, 0, 1.79), 5]);
  p.push([box(.13, .24, .34), '#5a4a2a', at(-.19, 0, 1.22), 5], [box(.05, .20, .12), '#6a5a36', at(-.27, 0, 1.14), 5]);
  if (hold === 'note') p.push([box(.012, .24, .17), '#fbf6e6', at(.32, 0, 1.14, 0, -.3, 0), 5], ...[-.04, 0, .04].map((z) => [box(.006, .17, .012), '#3a4a6a', at(.328 + z * .3, 0, 1.14 + z, 0, -.3, 0), 0]));
  if (hold === 'map') p.push([box(.02, .34, .23), '#eadfae', at(.31, 0, 1.13, 0, -.35, 0), 5], [box(.006, .30, .012), '#4a86b8', at(.322, 0, 1.15, 0, -.35, .0), 0]);
  if (hold === 'rod') p.push(limb([.28, -.11, 1.04], [1.35, -.11, 1.75], .014, .006, '#7a5428', 2), limb([1.35, -.11, 1.75], [1.42, -.11, .35], .003, .003, '#f4f6fa', 0), [ball(.04), '#e0301f', at(1.42, -.11, .34), 0], [cyl(.05, .05, .03, 14), '#c4ccd4', at(.36, -.14, 1.09, Math.PI / 2, 0, 0), 3]);
  if (hold === 'camera') p.push([box(.09, .19, .12), '#22262a', at(.30, 0, 1.10), 3], [cyl(.038, .045, .07, 16), '#3a4046', at(.375, 0, 1.10, 0, Math.PI / 2, 0), 3], [cyl(.028, .028, .006, 16), '#7fd0ee', at(.413, 0, 1.10, 0, Math.PI / 2, 0), 3]);
  return merge(p);
}
const PEOPLE_LOOK = {
  hiker: { coat: '#c2552c', legs: '#4a5238', hat: '#c9a24e', hair: '#3a2414', hold: 'map' },
  angler: { coat: '#2f6a8a', legs: '#5a4a36', hat: '#7a8a4a', hair: '#1c140e', hold: 'rod' },
  photographer: { coat: '#6a7a3a', legs: '#3a3a46', hat: '#8a3a2a', hair: '#7a4a22', hold: 'camera' },
  camper: { coat: '#d89a2a', legs: '#34465a', hat: '#2f5f4a', hair: '#2a1a10', hold: null },
  camper2: { coat: '#7a4a8a', legs: '#5a5040', hat: '#b84a3a', hair: '#8a5a2a', hold: null },
};
// kampçı notu okurken: iki eli önde, kâğıt elinde
for (const k of ['camper', 'camper2']) PEOPLE_LOOK[`${k}_read`] = { ...PEOPLE_LOOK[k], hold: 'note' };
const people = Object.fromEntries(Object.entries(PEOPLE_LOOK).map(([k, v]) => [`person_${k}`, () => figure(v)]));

const lathe = (pts, seg = 40) => { const g = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg).rotateX(Math.PI / 2); return g; };
const mushroom = () => merge([
  [lathe([[.001, 0], [.085, .004], [.108, .04], [.095, .09], [.068, .17], [.055, .27], [.06, .34], [.08, .38]]), '#c2ac84', null, 10],
  [lathe([[.055, .345], [.17, .33], [.255, .335]]), '#cdb98f', null, 10],
  [lathe([[.255, .335], [.283, .36], [.275, .40], [.225, .455], [.14, .495], [.06, .512], [.001, .516]]), '#9c3520', null, 0],
  [ring(.108, .03, 30), '#55652a', at(0, 0, .012), 10],
  ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = .045 + (i % 4) * .055; return [ball(.022 + (i % 3) * .005, 10, 8), '#eadfc6', at(Math.cos(a) * r, Math.sin(a) * r, .515 - 2.1 * r * r, 0, 0, 0, 1, 1, .35), 0]; }),
  [lathe([[.001, 0], [.05, .004], [.046, .06], [.034, .13]], 24), '#c2ac84', at(.29, .13, 0), 10], [lathe([[.03, .12], [.10, .115], [.112, .135], [.085, .17], [.04, .188], [.001, .19]], 28), '#9c3520', at(.29, .13, 0), 0],
]);
/** Yuvarlak kaya: alçak sıklıkta kabartılmış küre; üstüne yosun, dibine koyu toprak rengi biner. */
function boulder(r, sx, sy, sz, seed, stone = '#57503f', moss = '#4c5a1e') {
  const g = new THREE.SphereGeometry(r, 36, 24), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divideScalar(r);
    const k = 1 + .10 * Math.sin(v.x * 2.7 + seed) * Math.sin(v.y * 3.1 + seed * 2) + .07 * Math.sin(v.z * 4.3 + v.x * 2.2 + seed) + .025 * Math.sin(v.x * 9 + v.y * 11 + seed) * Math.sin(v.z * 10);
    p.setXYZ(i, v.x * r * k * sx, v.y * r * k * sy, Math.max(v.z, -.55) * r * k * sz);
  }
  g.computeVertexNormals();
  const n = g.attributes.normal, col = [], a = new THREE.Color(stone), b = new THREE.Color(moss), soil = new THREE.Color('#3f3222'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / (r * sz);
    const m = THREE.MathUtils.smoothstep(n.getZ(i) + .35 * Math.sin(x * 5 + seed) * Math.sin(y * 6) + .18 * Math.sin(x * 17) * Math.sin(y * 15), .42, .82);
    c.copy(a).lerp(b, m).lerp(soil, THREE.MathUtils.smoothstep(-z, .05, .5));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const rocks = () => merge([[boulder(.16, 1.2, 1, .82, 3), '#57503f', at(0, 0, .075), 10], [boulder(.09, 1.1, 1, .8, 8), '#57503f', at(.17, .11, .038), 10], [boulder(.04, 1.2, 1, .7, 5), '#57503f', at(-.17, -.08, .012), 10]]);
// pusulanın üstünü örten yapraklar: kubbe gibi eğik durur, kenarları yere iner
// dala takılmış mavi tüy
const feather = () => merge([[ball(.05, 16, 8), '#3f7fd0', at(.02, 0, .018, 0, -.12, 0, 2.2, .55, .12), 5], [ball(.035, 12, 6), '#e8eef6', at(.10, 0, .028, 0, -.12, 0, 1.6, .5, .12), 5], [cyl(.004, .004, .25, 6), '#f4ead6', at(0, 0, .02, 0, Math.PI / 2, 0), 0]]);
const bigLeaf = () => merge([
  ...Array.from({ length: 7 }, (_, i) => { const a = i * .898; return [ball(.11, 16, 6), ['#b26d22', '#8d5a1c', '#c8872a'][i % 3], at(Math.cos(a) * .10, Math.sin(a) * .10, .105 + (i % 3) * .006, 0, .42, a, 1.35, .8, .16), 7]; }),
  [ball(.09, 16, 8), '#a86420', at(0, 0, .135, 0, 0, 0, 1, 1, .2), 7],
]);
const leafPile = () => merge(Array.from({ length: 70 }, (_, i) => { const a = i * 2.399, r = .34 * Math.sqrt(i / 70); return [ball(.06, 8, 5), ['#e8b95a', '#d89a3a', '#f0cc72', '#c07e2a'][i % 4], at(Math.cos(a) * r, Math.sin(a) * r, .03 + .19 * (1 - r / .34) * (.5 + ((i * 7) % 5) / 8), .6 * Math.sin(i), .6 * Math.cos(i * 2), a, 1.3, .8, .13), 7]; }));
const saplings = () => merge([[-.3, -.1], [.25, .2], [.05, -.35]].flatMap(([x, y], k) => [[cyl(.008, .014, .46 - k * .05, 8), '#9a7a55', at(x, y, .23 - k * .025), 1], ...Array.from({ length: 10 }, (_, i) => { const a = i * 2.4 + k; return [ball(.05, 10, 6), i % 3 ? '#4f9a2f' : '#7cbf3c', at(x + Math.cos(a) * .08, y + Math.sin(a) * .08, .26 + i * .024 - k * .05, .5 * Math.sin(i), .5 * Math.cos(i), a, 1.3, .7, .2), 7]; })]));
const stoneFloor = () => merge(Array.from({ length: 16 }, (_, i) => { const a = i * 2.399, r = .42 * Math.sqrt(i / 16); return [crumple(.12, 1.2, 1, .28, .08, i), i % 2 ? '#8d8a82' : '#aaa59b', at(Math.cos(a) * r, Math.sin(a) * r, .012, 0, 0, a), 6]; }));
const flowers = () => merge(Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = .22 * Math.sqrt(i / 11), h = .16 + (i % 3) * .05, x = Math.cos(a) * r, y = Math.sin(a) * r, c = ['#e8d23c', '#d8558a', '#f2f0e6', '#8a6ad8'][i % 4]; return [[cyl(.005, .006, h, 6), '#4f7a2f', at(x, y, h / 2), 7], ...[0, 1, 2, 3, 4].map((k) => [ball(.022, 8, 6), c, at(x + Math.cos(k * 1.257) * .024, y + Math.sin(k * 1.257) * .024, h, 0, 0, k * 1.257, 1.2, .8, .3), 5]), [ball(.012), '#f2b134', at(x, y, h + .006), 5], [ball(.03, 8, 5), '#4f8a2f', at(x + .03, y, h * .4, 0, .4, a, 1.4, .6, .2), 7]]; }).flat());
const pond = () => merge([...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2; return [crumple(.065, 1.2, 1, .7, .10, i), i % 2 ? '#8d8a82' : '#a5a197', at(Math.cos(a) * .37, Math.sin(a) * .37, .03, 0, 0, a), 6]; })]);
// kavanoz: cam gövde, boyun, kırmızı metal kapak ve etiket
const jar = () => merge([[cyl(.085, .085, .17, 22, true), '#bfe4dc', at(0, 0, .095), 3], [cyl(.085, .085, .012, 22), '#9fc8c0', at(0, 0, .012), 3], [cyl(.055, .085, .035, 22, true), '#bfe4dc', at(0, 0, .197), 3], [ring(.058, .007, 24), '#e8f4f0', at(0, 0, .218), 3], [cyl(.068, .068, .05, 24), '#c0392b', at(0, 0, .243), 0], [ring(.068, .006, 24), '#8e2a20', at(0, 0, .222), 0], [cyl(.088, .088, .085, 24, true), '#f3ecd9', at(0, 0, .092), 0], [cyl(.0895, .0895, .018, 24, true), '#c0392b', at(0, 0, .124), 0], [ball(.022, 12, 10), '#c0392b', at(.087, 0, .086, 0, 0, 0, .3, 1, 1), 0], [ball(.022, 12, 10), '#c0392b', at(-.087, 0, .086, 0, 0, 0, .3, 1, 1), 0]]);
const newspaper = () => merge([0, 1, 2].map((i) => [box(.25, .33, .012), i % 2 ? '#dcd8cc' : '#c9c5b8', at(.004 * i, -.003 * i, .008 + i * .013, 0, 0, .04 * i), 0]));
// elde tutulan şeyin altındaki insan eli (kamera eksenlerinde: x sağ, y yukarı, z bakana doğru)
const hand = () => {
  const skin = '#c58a62', p = [[ball(.05, 18, 14), skin, at(0, -.012, 0, 0, 0, 0, 1, .52, .95), 0]];
  const seg = (a, b, r, col = skin) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(1, 1, 1)); p.push([new THREE.CylinderGeometry(r * .92, r, d.length(), 12), col, m, 0]); p.push([ball(r * .92, 10, 8), col, at(...b), 0]); };
  for (let i = 0; i < 4; i++) { const x = -.033 + i * .022, a = [x, -.012, -.03], b = [x * 1.05, -.004, -.07], c = [x * 1.08, .026, -.083]; seg(a, b, .0115); seg(b, c, .0105); }
  seg([-.04, -.016, .012], [-.068, .002, -.012], .0135); seg([-.068, .002, -.012], [-.068, .034, -.028], .012);
  seg([.004, -.022, .03], [.03, -.07, .13], .033); seg([.03, -.07, .13], [.075, -.17, .3], .046, '#3c6a54');
  return merge(p);
};
const plasticBottle = () => merge(moved(bottle('#9fd8ee'), at(0, 0, .04)));
const pot = () => merge([[cyl(.13, .09, .17, 20), '#a9552f', at(0, 0, .085), 6], [ring(.13, .016, 24), '#c46a3c', at(0, 0, .17), 6], [cyl(.115, .115, .012, 20), '#3a281a', at(0, 0, .168), 6], [cyl(.008, .010, .09, 6), '#4f7a2f', at(0, 0, .21), 7], [ball(.04, 10, 6), '#7cbf3c', at(.035, 0, .255, 0, -.4, 0, 1.3, .8, .25), 7], [ball(.04, 10, 6), '#7cbf3c', at(-.035, 0, .255, 0, .4, 0, 1.3, .8, .25), 7]]);
const binOf = (color) => () => merge([[box(.34, .34, .50), color, at(0, 0, .25), 3], [box(.37, .37, .05), color, at(0, 0, .525), 0], [box(.22, .12, .006), '#1b2226', at(0, 0, .553), 0]]);
const radio = () => merge([[box(.14, .34, .20), '#a8452f', at(0, 0, .10), 0], [cyl(.07, .07, .012, 24), '#2a2522', at(.072, -.07, .09, 0, Math.PI / 2, 0), 5], [ring(.072, .008), '#c9b48a', at(.075, -.07, .09, 0, Math.PI / 2, 0), 3], [box(.006, .12, .05), '#f2e6c0', at(.072, .08, .14), 0], [cyl(.022, .022, .02, 16), '#d9b25a', at(.078, .06, .06, 0, Math.PI / 2, 0), 3], [cyl(.004, .004, .28, 6), '#aab4bc', at(0, .13, .31, -.5, 0, 0), 3], ...[0, 1, 2].map((i) => [ring(.04 + i * .035, .006, 20), '#f2e6c0', at(.10 + i * .02, -.07, .09, 0, Math.PI / 2, 0), 0])]);
const lamp = () => merge([[cyl(.07, .09, .035, 16), '#4a5258', at(0, 0, .018), 3], [cyl(.012, .012, .34, 8), '#4a5258', at(0, 0, .20), 3], [new THREE.CylinderGeometry(.06, .13, .13, 20, 1, true).rotateX(Math.PI / 2), '#59707a', at(0, 0, .41), 3], [ball(.055), '#fff6c0', at(0, 0, .37), 8], [ball(.085, 12, 8), '#ffe9a0', at(0, 0, .345, 0, 0, 0, 1, 1, .12), 8]]);
const balloons = () => merge([
  ...[[-.13, 0, .50, '#ff2d2d'], [.12, .05, .60, '#1e90ff'], [.02, -.11, .70, '#ffd21e'], [-.02, .12, .62, '#35c94a']].flatMap(([x, y, z, c]) => [
    [ball(.095, 18, 14), c, at(x, y, z, 0, 0, 0, 1, 1, 1.22), 9], [new THREE.ConeGeometry(.018, .03, 8), c, at(x, y, z - .128, Math.PI / 2, 0, 0), 9],
    [ball(.018), '#ffffff', at(x + .06, y - .045, z + .05), 9], [cyl(.003, .003, z - .13, 4), '#f4f0e0', at(x * .5, y * .5, (z - .13) / 2, y * .9, -x * .9, 0), 0]]),
  // patlamış balon parçaları: yutulabilir
  ...[[.22, -.14, '#ff2d2d'], [-.2, -.17, '#1e90ff'], [.25, .14, '#ffd21e'], [-.1, -.24, '#35c94a'], [.06, .26, '#ff2d2d']].map(([x, y, c], i) => [crumple(.040, 1.3, .7, .22, .3, i), c, at(x, y, .012, 0, 0, i * 2), 9]),
]);
const book = () => merge([[box(.20, .15, .012), '#2f5f9a', at(0, 0, .007), 0], [box(.19, .14, .030), '#f2ecd8', at(.004, 0, .028), 5], [box(.20, .15, .012), '#2f5f9a', at(0, 0, .049), 0], [box(.010, .15, .048), '#24497a', at(-.098, 0, .028), 0], [box(.09, .030, .002), '#f2d25a', at(.01, .02, .056), 0]]);
const wrench = () => merge([[box(.20, .036, .022), '#c8d0d6', at(0, 0, .018), 3], [ring(.040, .016, 22), '#c8d0d6', at(.125, 0, .018), 3], [box(.05, .022, .026), '#3a2a1a', at(.16, 0, .018), 0], [ring(.022, .011, 18), '#c8d0d6', at(-.112, 0, .018), 3], [box(.09, .040, .026), '#d8452f', at(-.02, 0, .018), 0]]);
const lampOff = () => merge([[cyl(.07, .09, .035, 16), '#4a5258', at(0, 0, .018), 3], [cyl(.012, .012, .34, 8), '#4a5258', at(0, 0, .20), 3], [new THREE.CylinderGeometry(.06, .13, .13, 20, 1, true).rotateX(Math.PI / 2), '#59707a', at(0, 0, .41), 3], [ball(.055), '#59606a', at(0, 0, .37), 0]]);
const pole = () => merge([[cyl(.022, .030, .46, 10), '#a89278', at(0, 0, .23), 1]]);

// L6–L10: saklanılacak içi boş kütük, kurtarılan civciv ve avdaki kuş
const flames = () => merge([[new THREE.ConeGeometry(.07, .24, 9), '#ff9a2a', at(0, 0, .16, Math.PI / 2), 9], [new THREE.ConeGeometry(.045, .17, 8), '#ffd75a', at(.05, .03, .12, Math.PI / 2), 9], [new THREE.ConeGeometry(.04, .15, 8), '#ff5a1f', at(-.06, -.02, .11, Math.PI / 2), 9], [new THREE.ConeGeometry(.03, .12, 8), '#ffe9a0', at(-.01, .07, .1, Math.PI / 2), 9]]);
// büyük yaprak: dökülmüş dilimli yaprak; sapı ve ucu toprakta, ortası kemerli, altı boş
const shelterLeaf = () => {
  const N = 72, J = 6, P = [], I = [], C = [];
  const mid = new THREE.Color('#7d7a22'), edge = new THREE.Color('#a85f1c'), tip = new THREE.Color('#6d3c17'), c = new THREE.Color();
  const height = (x, y) => .185 * Math.max(0, 1 - Math.pow(Math.abs(x) / .33, 2.4)) - .34 * y * y * 3.2 - .02 * Math.max(0, x);
  for (let j = 0; j <= J; j++) for (let a = 0; a <= N; a++) {
    const t = a % N / N * Math.PI * 2, f = .03 + .97 * j / J, lobe = 1 + .2 * Math.pow(Math.abs(Math.sin(t * 4.5)), .6) - .14;
    const x = Math.cos(t) * .31 * lobe * f, y = Math.sin(t) * .2 * lobe * f * (1 - .25 * Math.max(0, Math.cos(t)));
    P.push(x, y, Math.max(.006, height(x, y) + .007 * Math.sin(x * 60) * f * f));
    c.copy(mid).lerp(edge, THREE.MathUtils.smoothstep(f, .45, .95)).lerp(tip, Math.max(0, Math.sin(x * 31) * Math.sin(y * 37)) * f * .7); C.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < J; j++) for (let a = 0; a < N; a++) { const p = j * (N + 1) + a, q = p + N + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const vein = (a, b, r) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return [new THREE.CylinderGeometry(r * .5, r, d.length(), 6), '#c2a85a', new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(1, 1, 1)), 10]; };
  const on = (x, y) => [x, y, height(x, y) + .008];
  const spine = [-.3, -.18, -.06, .06, .18, .3];
  return merge([[g, '#8a7a22', null, 7], ...spine.slice(1).map((x, i) => vein(on(spine[i], 0), on(x, 0), .007 - i * .001)), ...[-1, 1].flatMap((k) => [-.15, -.03, .09].flatMap((x) => [vein(on(x, 0), on(x + .05, k * .065), .0035), vein(on(x + .05, k * .065), on(x + .09, k * .12), .0022)])), vein(on(-.3, 0), [-.42, .035, .008], .01)]);
};
const flatStone = () => merge([[boulder(.24, 1.1, .95, .26, 11), '#57503f', at(0, 0, .03), 10], [boulder(.07, 1.2, 1, .6, 5), '#57503f', at(.27, .09, .02), 10]]);
const hollowlog = () => merge([[cyl(.17, .17, .52, 20, true), '#8a6844', at(0, 0, .15, 0, Math.PI / 2, 0), 1], [cyl(.135, .135, .52, 20, true), '#2c1d10', at(0, 0, .15, 0, Math.PI / 2, 0), 0], [ring(.152, .02, 20), '#b98d55', at(-.26, 0, .15, 0, Math.PI / 2, 0), 2], [ring(.152, .02, 20), '#b98d55', at(.26, 0, .15, 0, Math.PI / 2, 0), 2]]);
const chick = () => merge([[ball(.07, 18, 14), '#f4d03f', at(0, 0, .085, 0, 0, 0, 1.15, 1, .95), 0], [ball(.047, 16, 12), '#f7dc6f', at(.055, 0, .165), 0], [new THREE.ConeGeometry(.018, .045, 10), '#e67e22', at(.112, 0, .16, 0, 0, -Math.PI / 2), 0], ...[-1, 1].flatMap((k) => [[ball(.0085, 8, 6), '#101010', at(.093, k * .022, .182), 0], [ball(.035, 12, 8), '#e9c333', at(-.01, k * .068, .09, 0, 0, 0, 1.3, .4, .8), 0], [cyl(.006, .006, .045, 6), '#c8651b', at(.005, k * .025, .022), 0], [box(.035, .022, .006), '#c8651b', at(.018, k * .025, .004), 0]])]);
// yaralı civciv: sağ bacağında beyaz sargı, üstünde kırmızı işaret
const chickHurt = () => merge([[chick(), null, null], [cyl(.016, .016, .028, 10), '#f7f3ea', at(.007, -.027, .032), 5], [cyl(.0168, .0168, .007, 10), '#c0392b', at(.007, -.027, .032), 0]]);
// anne tavuk: civcivden büyük, kızıl kahve, ibikli
const hen = () => merge([[ball(.07, 18, 14), '#a4632c', at(0, 0, .095, 0, 0, 0, 1.3, 1.05, 1), 0], [ball(.045, 16, 12), '#b8773a', at(.07, 0, .19), 0], [ball(.022, 10, 8), '#c0392b', at(.068, 0, .24, 0, 0, 0, 1.4, .5, .9), 0], [new THREE.ConeGeometry(.016, .04, 10), '#e6a21f', at(.122, 0, .187, 0, 0, -Math.PI / 2), 0], [ball(.05, 12, 8), '#7c4620', at(-.09, 0, .15, 0, -.7, 0, 1.4, .45, 1), 0], ...[-1, 1].flatMap((k) => [[ball(.008, 8, 6), '#101010', at(.105, k * .025, .205), 0], [ball(.045, 12, 8), '#8a5026', at(-.01, k * .072, .1, 0, 0, 0, 1.4, .4, .8), 0], [cyl(.007, .007, .05, 6), '#d99a2b', at(.005, k * .028, .025), 0], [box(.04, .026, .006), '#d99a2b', at(.018, k * .028, .004), 0]])]);
// saklanan sincap (yanlışta atmacanın gördüğü)
const squirrel = () => merge([[ball(.06, 16, 12), '#8a4a22', at(0, 0, .065, 0, 0, 0, 1.5, .85, 1), 10], [ball(.038, 16, 12), '#96542a', at(.085, 0, .12), 10], [ball(.03, 10, 8), '#e9d3b0', at(.03, 0, .045, 0, 0, 0, 1.6, .9, .8), 10], ...[-1, 1].flatMap((k) => [[ball(.007, 8, 6), '#101010', at(.112, k * .022, .132), 0], [new THREE.ConeGeometry(.012, .036, 8).rotateX(Math.PI / 2), '#7a3f1c', at(.072, k * .022, .165), 10]]), ...[0, 1, 2, 3, 4].map((i) => [ball(.03 + [0, .012, .016, .014, .006][i], 12, 10), '#a55c2a', at(-.09 - [0, .03, .04, .025, -.005][i], 0, .06 + i * .045), 10])]);
// atmaca: kanatlar yuvarlak, uçta ayrık telekler (düz tahta gibi görünmesin)
const hawk = () => merge([[ball(.09, 18, 12), '#4a2f1c', at(0, 0, 0, 0, 0, 0, 1.9, .8, .75), 0], [ball(.052, 14, 10), '#5c3b22', at(.18, 0, .025), 0], [ball(.06, 12, 8), '#c9a57a', at(.04, 0, -.035, 0, 0, 0, 1.6, .85, .5), 0],
  [new THREE.ConeGeometry(.022, .06, 10), '#e0a526', at(.245, 0, .01, 0, 0, -Math.PI / 2), 0],
  ...[-1, 1].flatMap((k) => [[ball(.011, 8, 6), '#ffd21e', at(.215, k * .033, .045), 0],
    [ball(.1, 16, 8), '#4a2f1c', at(.0, k * .14, .03, k * .18, 0, -k * .1, .9, 1.35, .1), 0], [ball(.08, 14, 8), '#6b4526', at(-.035, k * .27, .055, k * .26, 0, -k * .28, .8, 1.5, .09), 0],
    ...[0, 1, 2, 3].map((i) => [ball(.05, 10, 6), '#2a190d', at(-.02 - i * .045, k * (.4 - i * .015), .08, k * .3, 0, -k * (.35 + i * .22), .42, 1.7, .09), 0])]),
  ...[-1, 0, 1].map((i) => [ball(.055, 10, 6), '#5c3b22', at(-.22, i * .038, 0, 0, 0, -i * .35, 1.9, .55, .1), 0])]);
export const BUILD = { binoculars, compass, torch, rod, litterPiece, litterRest, fire: stonesAndLogs, fireOut, stumps, sapling, soil, tap, bag, bucket, youngTree, bin,
  matchbox, snack, rope, flask, paper_map, tent, mushroom, rocks, bigLeaf, leafPile, saplings, stoneFloor, flowers, pond, jar, newspaper, hand, hollowlog, chick, chickHurt, hen, squirrel, hawk, flames, shelterLeaf, flatStone, feather, plasticBottle, pot, paperbin: binOf('#3f6fa8'), plasticbin: binOf('#c9a032'), glassbin: binOf('#3f8f55'), radio, lamp, lampOff, balloons, book, wrench, can, metalbin: binOf('#9aa4ac'), litterBottle, litterCan, litterPaper, litterBag, pole, birdbox, knot, nest, note, ...people };

/** Levhanın ya da posterin yüzü: tahta/kâğıt üstüne yazı. */
function boardTexture(lines, paper) {
  const c = document.createElement('canvas'), W = c.width = 640, H = c.height = 420, x = c.getContext('2d');
  x.fillStyle = paper ? '#f4ead0' : '#b98d55'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(80,48,18,${.05 + (i % 5) * .012})`; x.fillRect((i * 137) % W, (i * 71) % H, 90 + (i % 7) * 30, 2 + (i % 3)); }
  x.strokeStyle = paper ? '#4d6a2f' : '#5a3a1a'; x.lineWidth = 22; x.strokeRect(11, 11, W - 22, H - 22);
  x.fillStyle = paper ? '#2c3f1a' : '#24150a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let size = 84; const font = () => { x.font = `800 ${size}px Atkinson, system-ui, sans-serif`; };
  font(); while (size > 40 && (Math.max(...lines.map((l) => x.measureText(l).width)) > W - 76 || lines.length * size * 1.18 > H - 60)) { size -= 4; font(); }
  lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.18));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}

function newsTexture() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#ece8da'; x.fillRect(0, 0, 384, 512); x.fillStyle = '#16150f'; x.textAlign = 'center';
  x.font = 'bold 104px Georgia, serif'; x.fillText('NEWS', 192, 100); x.fillRect(20, 118, 344, 8); x.fillRect(20, 134, 344, 3);
  x.fillStyle = '#7d8c70'; x.fillRect(28, 158, 190, 150); x.fillStyle = '#b9cbd6'; x.fillRect(28, 158, 190, 60); x.fillStyle = '#3f5b34'; for (const [a, b] of [[70, 250], [130, 235], [180, 262]]) { x.beginPath(); x.moveTo(a, b - 55); x.lineTo(a - 30, b + 30); x.lineTo(a + 30, b + 30); x.fill(); }
  x.fillStyle = '#4b483d'; for (let y = 162; y < 306; y += 18) x.fillRect(234, y, 122 - (y % 36), 7);
  for (let y = 330; y < 486; y += 18) { x.fillRect(28, y, 152 - (y % 27), 7); x.fillRect(204, y, 152 - (y % 45), 7); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}

/** Kutu resimleri: madde örneği (toplanan dört çöpün kendisi değil, eşleştirme yazıyla yapılır). */
function binTexture(what) {
  const c = document.createElement('canvas'), S = c.width = c.height = 256, x = c.getContext('2d');
  x.fillStyle = '#f7f2e2'; x.beginPath(); x.roundRect(6, 6, S - 12, S - 12, 34); x.fill();
  x.strokeStyle = x.fillStyle = '#23302a'; x.lineWidth = 13; x.lineJoin = x.lineCap = 'round';
  const line = (pts, close) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (close) x.closePath(); x.stroke(); };
  if (what === 'paper') { line([[70, 44], [154, 44], [192, 82], [192, 212], [70, 212]], true); line([[154, 44], [154, 82], [192, 82]]); for (const y of [112, 144, 176]) line([[96, y], [166, y]]); }
  else if (what === 'plastic') { line([[76, 96], [180, 96], [164, 214], [92, 214]], true); line([[64, 94], [192, 94]]); line([[128, 94], [146, 40], [178, 40]]); }
  else if (what === 'glass') { line([[80, 46], [176, 46], [166, 112], [146, 136], [110, 136], [90, 112]], true); line([[128, 138], [128, 208]]); line([[92, 212], [164, 212]]); }
  else { x.beginPath(); x.ellipse(96, 86, 34, 46, 0, 0, 7); x.stroke(); line([[96, 132], [96, 214]]); for (const a of [144, 166, 188]) line([[a, 44], [a, 100]]); line([[144, 100], [188, 100]]); line([[166, 100], [166, 214]]); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}

/** Nesneleri sahneye koyan küçük yönetici. `bark`: kaynağın kabuk dokusu; `images`: ziyaretçi resimleri. */
export function propKit(B, U, { bark, images = {} } = {}) {
  const items = new Map(), geos = new Map(), pics = {};
  const barkTex = texture(bark);
  // her nesnenin altına yumuşak temas gölgesi: yerde durduğu belli olur
  const blobMap = sprite('rgba(0,0,0,.62)', 'rgba(0,0,0,0)'), blobMat = new THREE.MeshBasicMaterial({ map: blobMap, transparent: true, depthWrite: false }), blobGeo = new THREE.PlaneGeometry(1, 1);
  const geo = (kind) => { if (!geos.has(kind)) { const g = BUILD[kind](); g.computeBoundingBox(); geos.set(kind, g); } return geos.get(kind); };

  function mesh(item, g, vs, fs, uniforms, local) {
    const m = B.material(U, vs, fs, { uniforms });
    m.main.side = m.depth.side = THREE.DoubleSide;
    const o = new THREE.Mesh(g, m.main), s = new THREE.Mesh(g, m.depth);
    for (const x of [o, s]) { x.frustumCulled = false; if (local) x.position.fromArray(local); }
    item.o.add(o); item.s.add(s); item.mats.push(m);
    return o;
  }
  function start(id, kind, pos, yaw, scale) {
    remove(id);
    const o = new THREE.Group(), s = new THREE.Group();
    for (const x of [o, s]) { x.position.fromArray(pos); x.rotation.z = yaw; x.scale.setScalar(scale); }
    B.scene.add(o); B.near.add(s);
    const item = { id, kind, o, s, mats: [], pos: new THREE.Vector3().fromArray(pos), top: .1 };
    items.set(id, item);
    return item;
  }
  function blob(item, w, d) {
    const q = new THREE.Mesh(blobGeo, blobMat); q.scale.set(w, d, 1); q.position.z = .012; q.renderOrder = 2; item.o.add(q);
  }
  const prop = (item, kind, local, gloss) => mesh(item, geo(kind), VS, FS, { uGloss: gloss, uRim: 0, uBark: barkTex }, local);
  function add(id, kind, pos, yaw = 0, opts = {}) {
    const item = start(id, kind, pos, yaw, opts.scale ?? 1);
    prop(item, kind, null, opts.gloss ?? .35);
    const bb = geo(kind).boundingBox;
    item.top = bb.max.z;
    // gazete: ön sayfasında adı, resmi ve sütunlarıyla tanınır
    if (kind === 'newspaper') { const tex = newsTexture(); item.textures = [tex]; mesh(item, new THREE.PlaneGeometry(.24, .32), PIC_VS, PIC_FS, { uPic: tex, uRim: 0 }, [.008, -.006, .042]); }
    if (opts.blob !== false) blob(item, (bb.max.x - bb.min.x) * 1.35, (bb.max.y - bb.min.y) * 1.35);
    return item;
  }
  /** Yazılı levha: iki direk, tahta ve ön yüz. */
  function sign(id, lines, pos, yaw, { scale = 1, paper = false } = {}) {
    const item = start(id, 'sign', pos, yaw, scale);
    prop(item, 'pole', [-.02, -.17, 0], .1); prop(item, 'pole', [-.02, .17, 0], .1);
    const g = new THREE.PlaneGeometry(.58, .38).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
    const tex = boardTexture(lines, paper); item.textures = [tex];
    mesh(item, g, PIC_VS, PIC_FS, { uPic: tex, uRim: 0 }, [.02, 0, .52]);
    item.top = .73; blob(item, .25, .6);
    return item;
  }
  /** İnsan: hacimli figür; yüzü bakana doğru durur. */
  function person(id, name, pos, { height = 1.7, yaw = null } = {}) {
    const item = add(id, `person_${name}`, pos, yaw ?? 0, { scale: height / 1.83, gloss: .15, blob: false });
    item.kind = 'person'; blob(item, .7, .7); item.billboard = yaw === null;
    return item;
  }
  /** Ayırma kutusu: kendi rengi ve önünde o maddenin resmi (adı üstündeki İngilizce yazıdadır). */
  function recycleBin(id, what, pos, yaw) {
    const item = add(id, `${what}bin`, pos, yaw, { gloss: .45 });
    const g = new THREE.PlaneGeometry(.27, .27).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
    const tex = binTexture(what); item.textures = [tex];
    mesh(item, g, PIC_VS, PIC_FS, { uPic: tex, uRim: 0 }, [.174, 0, .27]);
    return item;
  }
  function remove(id) {
    const it = items.get(id);
    if (!it) return;
    B.scene.remove(it.o); B.near.remove(it.s); for (const m of it.mats) { m.main.dispose(); m.depth.dispose(); } for (const t of it.textures || []) t.dispose(); items.delete(id);
  }
  const clear = () => { for (const id of [...items.keys()]) remove(id); };
  const rim = (id) => { for (const it of items.values()) for (const m of it.mats) if (m.main.uniforms.uRim) m.main.uniforms.uRim.value = it.id === id ? .9 : 0; };
  const move = (id, pos) => { const it = items.get(id); if (it) { it.o.position.fromArray(pos); it.s.position.fromArray(pos); it.pos.fromArray(pos); } };
  /** Resimli kartlar kameraya döner. */
  const face = (cam) => { for (const it of items.values()) if (it.billboard) { const a = Math.atan2(cam.position.y - it.pos.y, cam.position.x - it.pos.x); it.o.rotation.z = a; it.s.rotation.z = a; } };
  /** Elde taşınan ya da yerine konan nesne. */
  const pose = (id, pos, yaw, scale) => { const it = items.get(id); if (!it) return; for (const o of [it.o, it.s]) { o.position.fromArray(pos); o.rotation.z = yaw; o.scale.setScalar(scale); } it.pos.fromArray(pos); it.billboard = false; };
  /** Bir türün en uzun kenarı (ölçek 1'de): sincap dünyasında boy ayarı için. */
  const size = (kind) => { const b = geo(kind).boundingBox; return Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); };
  /** Nesnenin dünyadaki noktaları (gölge hariç; köşe noktalarından seyrek örnek): ekrandaki kutusu bunlardan ölçülür. */
  const corners = (id) => {
    const it = items.get(id); if (!it) return null;
    it.o.updateMatrixWorld(true);
    // duran nesne için her karede yeniden hesaplanmaz
    if (it.seen?.equals(it.o.matrixWorld)) return it.points;
    (it.seen ||= new THREE.Matrix4()).copy(it.o.matrixWorld);
    const out = it.points = [];
    for (const m of it.o.children) {
      if (m.geometry === blobGeo) continue;
      const p = m.geometry.attributes.position, step = Math.max(1, Math.floor(p.count / 400));
      for (let k = 0; k < p.count; k += step) out.push(new THREE.Vector3().fromBufferAttribute(p, k).applyMatrix4(m.matrixWorld));
    }
    return out;
  };
  return { add, sign, recycleBin, person, pose, remove, clear, rim, move, face, size, corners, items, get: (id) => items.get(id) };
}

// ------------------------------------------------------------ duman, alev, damla
function sprite(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
function ringSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,220,120,1)'; x.lineWidth = 8; x.lineCap = 'round'; for (const r of [38, 74, 110]) { x.beginPath(); x.arc(6, 64, r, -.5, .5); x.stroke(); }
  return new THREE.CanvasTexture(c);
}
/** Hareketli parçacıklar: 'smoke' yükselir, 'flame' titrer, 'drip' düşer. Işık hesabı yok (ucuz). */
export function particles(B) {
  const list = [];
  const TEX = { steam: sprite('rgba(250,250,252,1)', 'rgba(235,240,245,0)'), splash: sprite('rgba(230,248,255,1)', 'rgba(150,205,240,0)'), noise: ringSprite(), glow: sprite('rgba(255,245,190,.9)', 'rgba(255,220,120,0)'), smoke: sprite('rgba(235,235,240,.9)', 'rgba(235,235,240,0)'), wisp: sprite('rgba(235,238,242,.9)', 'rgba(235,238,242,0)'), flame: sprite('rgba(255,235,150,1)', 'rgba(255,90,10,0)'), drip: sprite('rgba(200,240,255,1)', 'rgba(90,170,230,0)') };
  const SPEC = { wisp: { n: 14, size: .17, opacity: .5, life: 3.2 }, noise: { n: 1, size: .34, opacity: .9, life: 1.1 }, glow: { n: 1, size: .7, opacity: .45, life: 2 }, smoke: { n: 30, size: .24, opacity: .38, life: 4.5 }, flame: { n: 26, size: .34, opacity: 1, life: .7 }, drip: { n: 10, size: .035, opacity: 1, life: .55 }, steam: { n: 40, size: .34, opacity: .75, life: 1.6 }, splash: { n: 18, size: .09, opacity: .95, life: .6 } };
  // musluktan akan su: aşağı kayan çizgili sütun (damla değil, akıntı olduğu uzaktan belli olsun)
  function stream(pos, h) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = 'rgba(150,205,245,.85)'; x.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${.35 + (i % 5) * .13})`; x.fillRect((i * 29) % 62, (i * 53) % 256, 2 + i % 3, 18 + (i * 7) % 34); }
    const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, h * 1.6);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }); mat.color.setRGB(1.5, 2.1, 2.7);
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.030, .052, h, 14, 1, true).rotateX(Math.PI / 2), mat);
    m.position.z = h / 2; g.add(m); g.position.fromArray(pos); g.renderOrder = 11; B.scene.add(g);
    const e = { kind: 'stream', g, tex }; list.push(e); return e;
  }
  function add(kind, pos, h) {
    if (kind === 'stream') return stream(pos, h);
    const spec = SPEC[kind], g = new THREE.Group();
    const mat = new THREE.SpriteMaterial({ map: TEX[kind], transparent: true, depthWrite: false, opacity: spec.opacity, blending: kind === 'flame' || kind === 'glow' ? THREE.AdditiveBlending : THREE.NormalBlending, color: kind === 'flame' ? 0xffffff : 0xcfd3da });
    if (kind === 'noise') mat.color.setRGB(3, 2.4, 1); else if (kind === 'glow') mat.color.setRGB(3, 2.6, 1.5); else if (kind === 'flame') mat.color.setRGB(5, 3, 1.4); else if (kind === 'smoke') mat.color.setRGB(.55, .56, .60); else if (kind === 'wisp') mat.color.setRGB(1.5, 1.55, 1.65); else if (kind === 'steam') mat.color.setRGB(2.2, 2.3, 2.4); else mat.color.setRGB(1.4, 2.2, 3);
    for (let i = 0; i < spec.n; i++) { const s = new THREE.Sprite(mat.clone()); if (kind === 'noise') s.center.set(-.45, .5); g.add(s); } // ses dalgaları radyonun yanında durur, üstünü kapatmaz
    g.position.fromArray(pos); g.renderOrder = 12; B.scene.add(g);
    const e = { kind, g, spec };
    list.push(e);
    return e;
  }
  function update(t, eye) {
    for (const { kind, g, spec, tex } of list) {
    if (kind === 'stream') { tex.offset.y = t * 2.6 % 1; continue; }
    const d = eye ? Math.hypot(eye.x - g.position.x, eye.y - g.position.y) : 9, fade = kind === 'smoke' ? Math.min(1, Math.max(0, (d - .5) / 2.5)) : 1;
    g.children.forEach((s, i) => {
      const u = (t / spec.life + i / spec.n) % 1, a = i * 2.4;
      if (kind === 'wisp') { s.position.set(Math.sin(a) * .07 + u * u * .18, Math.cos(a) * .07, .10 + u * .85); s.scale.setScalar(spec.size * (.4 + u * 1.2)); s.material.opacity = spec.opacity * Math.min(1, u * 5) * (1 - u); }
      else if (kind === 'smoke') { s.position.set(Math.sin(a) * .10 + u * u * .55, Math.cos(a) * .10 + u * .2, .12 + u * 2.3); s.scale.setScalar(spec.size * (.4 + u * 1.5)); s.material.opacity = spec.opacity * Math.min(1, u * 6) * (1 - u) * fade; }
      else if (kind === 'flame') { s.position.set(Math.sin(a) * .14 * (1 - u), Math.cos(a * 1.7) * .14 * (1 - u), .12 + u * .68); s.scale.setScalar(spec.size * (1 - u * .7)); s.material.opacity = 1 - u; }
      else if (kind === 'steam') { s.position.set(Math.sin(a) * (.14 + u * .25), Math.cos(a * 1.3) * (.14 + u * .25), .10 + u * .9); s.scale.setScalar(spec.size * (.5 + u * 1.3)); s.material.opacity = spec.opacity * Math.min(1, u * 5) * (1 - u); }
      else if (kind === 'noise') { s.position.set(0, 0, -.2); s.scale.setScalar(spec.size * (.8 + u * .35)); s.material.opacity = (1 - u * .8) * spec.opacity; }
      else if (kind === 'glow') { s.position.set(0, 0, 0); s.scale.setScalar(spec.size * (1 + .05 * Math.sin(t * 6))); s.material.opacity = spec.opacity; }
      else if (kind === 'splash') { const r = .05 + u * .20; s.position.set(Math.cos(a) * r, Math.sin(a) * r, .03 + .16 * u * (1 - u) * 2); s.scale.setScalar(spec.size * (1 - u * .5)); s.material.opacity = spec.opacity * (1 - u); }
      else { s.position.set(0, 0, -u * u * .50); s.scale.setScalar(spec.size * (i < 3 ? 1.4 : 1)); s.material.opacity = 1 - u * .3; }
    });
    }
  }
  function remove(e) { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); B.scene.remove(e.g); for (const s of e.g.children) { s.material.dispose(); if (e.tex) { s.geometry.dispose(); e.tex.dispose(); } } }
  return { add, update, remove, clear: () => { while (list.length) remove(list[0]); } };
}

export const onGround = (x, y, lift = 0) => [x, y, groundZ(x, y) + lift];
