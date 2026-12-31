// Wildlife Explorer: ormana bırakılan nesneler ve çevre sorunları. Hepsi kodla kurulan özgün geometri;
// ormanın ışığı, gölgesi ve sisi (forest/glsl.js) ile boyanır, ayrıca görsel dosyası yoktur.
import * as THREE from './vendor/three.module.js';
import { texture } from './forest/load.js';
import { LIGHT, HASH } from './forest/glsl.js';
import { groundZ } from './forest/world.js';

const VS = /* glsl */`
attribute vec3 tone; attribute float mat; varying vec3 vP, vN, vT, vL; varying float vM;
void main(){ vec4 p = modelMatrix*vec4(position, 1.); vP = p.xyz; vL = position; vN = normalize(mat3(modelMatrix)*normal); vT = tone; vM = mat; gl_Position = projectionMatrix*viewMatrix*p; }`;
// mat: 0 boya, 1 kabuk, 2 kesik odun, 3 metal, 4 buruşuk plastik, 5 bez, 6 toprak/taş, 7 yaprak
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
    const c = rgb(color);
    for (let i = 0; i < g.attributes.position.count; i++) {
      pos.push(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i));
      nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      tone.push(...c); mats.push(mat);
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
const stonesAndLogs = () => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.push([new THREE.IcosahedronGeometry(.075, 1), i % 2 ? '#8d8a82' : '#a5a197', at(Math.cos(a) * .3, Math.sin(a) * .3, .035, i, i * 2, i * 3, 1, 1, .75), 6]); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .5; p.push([cyl(.035, .045, .40, 9), '#5c4636', at(Math.cos(a) * .10, Math.sin(a) * .10, .11, 0, Math.PI / 2 - .55, a + Math.PI), 1]); }
  p.push([cyl(.20, .22, .012, 20), '#1b1512', at(0, 0, .012)]);
  return merge(p);
};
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
  ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, z = .28 + i * .022, r = .12 - i * .004; return [ball(.055, 10, 6), i % 3 ? '#4f9a2f' : '#7cbf3c', at(Math.cos(a) * r, Math.sin(a) * r, z, .5 * Math.sin(i), .5 * Math.cos(i), a, 1.3, .7, .22), 7]; }),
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
const bag = () => merge([
  [crumple(.20, 1, .92, .82, .11, 1), '#242a2e', at(0, 0, .105), 4],
  [cyl(.052, .030, .07, 12), '#242a2e', at(0, 0, .295), 4],
  [new THREE.ConeGeometry(.045, .11, 7), '#2b3236', at(-.035, 0, .355, Math.PI / 2, -.7, 0), 4],
  [new THREE.ConeGeometry(.045, .11, 7), '#2b3236', at(.035, 0, .355, Math.PI / 2, .7, 0), 4],
  [ring(.036, .010), '#d8a43a', at(0, 0, .305), 0],
]);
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
const tent = () => {
  const tri = new THREE.CylinderGeometry(.26, .26, .46, 3, 1, false).rotateZ(Math.PI / 2).rotateX(Math.PI / 2);
  return merge([
    [tri, '#c85a2e', at(0, 0, .128), 5],
    [new THREE.CircleGeometry(.15, 3), '#2a1d14', at(.234, 0, .105, 0, Math.PI / 2, Math.PI / 2), 5],
    [cyl(.008, .008, .50, 6), '#7a5a3a', at(0, 0, .40, 0, Math.PI / 2, 0), 2],
    [cyl(.006, .006, .12, 6), '#7a5a3a', at(.31, .14, .05, .4, .5, 0), 2],
  ]);
};
const mushroom = () => merge([
  [cyl(.07, .10, .34, 16), '#e8dcc0', at(0, 0, .17), 5],
  [ball(.27, 28, 16), '#a8331f', at(0, 0, .34, 0, 0, 0, 1, 1, .62), 6],
  ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = .06 + (i % 4) * .05; return [ball(.024, 8, 6), '#f4ead6', at(Math.cos(a) * r, Math.sin(a) * r, .34 + .62 * Math.sqrt(Math.max(0, .27 * .27 - r * r)), 0, 0, 0, 1, 1, .5), 0]; }),
  [cyl(.05, .07, .14, 12), '#e8dcc0', at(.28, .12, .07), 5], [ball(.11, 16, 10), '#a8331f', at(.28, .12, .14, 0, 0, 0, 1, 1, .6), 6],
]);
const rocks = () => merge([[crumple(.16, 1.2, 1, .8, .10, 3), '#8d8a82', at(0, 0, .09), 6], [crumple(.09, 1.1, 1, .8, .10, 8), '#a5a197', at(.17, .11, .05), 6]]);
// pusulanın üstünü örten yapraklar: kubbe gibi eğik durur, kenarları yere iner
const bigLeaf = () => merge([
  ...Array.from({ length: 7 }, (_, i) => { const a = i * .898; return [ball(.11, 16, 6), ['#b26d22', '#8d5a1c', '#c8872a'][i % 3], at(Math.cos(a) * .10, Math.sin(a) * .10, .105 + (i % 3) * .006, 0, .42, a, 1.35, .8, .16), 7]; }),
  [ball(.09, 16, 8), '#a86420', at(0, 0, .135, 0, 0, 0, 1, 1, .2), 7],
]);
const leafPile = () => merge(Array.from({ length: 70 }, (_, i) => { const a = i * 2.399, r = .34 * Math.sqrt(i / 70); return [ball(.06, 8, 5), ['#e8b95a', '#d89a3a', '#f0cc72', '#c07e2a'][i % 4], at(Math.cos(a) * r, Math.sin(a) * r, .03 + .19 * (1 - r / .34) * (.5 + ((i * 7) % 5) / 8), .6 * Math.sin(i), .6 * Math.cos(i * 2), a, 1.3, .8, .13), 7]; }));
const saplings = () => merge([[-.3, -.1], [.25, .2], [.05, -.35]].flatMap(([x, y], k) => [[cyl(.008, .014, .46 - k * .05, 8), '#9a7a55', at(x, y, .23 - k * .025), 1], ...Array.from({ length: 10 }, (_, i) => { const a = i * 2.4 + k; return [ball(.05, 10, 6), i % 3 ? '#4f9a2f' : '#7cbf3c', at(x + Math.cos(a) * .08, y + Math.sin(a) * .08, .26 + i * .024 - k * .05, .5 * Math.sin(i), .5 * Math.cos(i), a, 1.3, .7, .2), 7]; })]));
const stoneFloor = () => merge(Array.from({ length: 16 }, (_, i) => { const a = i * 2.399, r = .42 * Math.sqrt(i / 16); return [crumple(.12, 1.2, 1, .28, .08, i), i % 2 ? '#8d8a82' : '#aaa59b', at(Math.cos(a) * r, Math.sin(a) * r, .012, 0, 0, a), 6]; }));
const flowers = () => merge(Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = .22 * Math.sqrt(i / 11), h = .16 + (i % 3) * .05, x = Math.cos(a) * r, y = Math.sin(a) * r, c = ['#e8d23c', '#d8558a', '#f2f0e6', '#8a6ad8'][i % 4]; return [[cyl(.005, .006, h, 6), '#4f7a2f', at(x, y, h / 2), 7], ...[0, 1, 2, 3, 4].map((k) => [ball(.022, 8, 6), c, at(x + Math.cos(k * 1.257) * .024, y + Math.sin(k * 1.257) * .024, h, 0, 0, k * 1.257, 1.2, .8, .3), 5]), [ball(.012), '#f2b134', at(x, y, h + .006), 5], [ball(.03, 8, 5), '#4f8a2f', at(x + .03, y, h * .4, 0, .4, a, 1.4, .6, .2), 7]]; }).flat());
const pond = () => merge([...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2; return [crumple(.065, 1.2, 1, .7, .10, i), i % 2 ? '#8d8a82' : '#a5a197', at(Math.cos(a) * .37, Math.sin(a) * .37, .03, 0, 0, a), 6]; })]);
const jar = () => merge([[cyl(.075, .075, .18, 22, true), '#bfe4dc', at(0, 0, .10), 3], [cyl(.075, .075, .012, 22), '#9fc8c0', at(0, 0, .012), 3], [ring(.066, .008, 24), '#d8e8e4', at(0, 0, .20), 3], [cyl(.066, .070, .022, 22, true), '#bfe4dc', at(0, 0, .19), 3], [ring(.076, .004, 24), '#e8f4f0', at(0, 0, .172), 3]]);
const newspaper = () => merge([...[0, 1, 2, 3].map((i) => [box(.24, .17, .012), i % 2 ? '#d9d6cb' : '#c9c5b8', at(.004 * i, -.003 * i, .008 + i * .013, 0, 0, .05 * i), 5]), ...[-.05, -.02, .01, .04].map((y) => [box(.19, .008, .003), '#55524a', at(.01, y, .056, 0, 0, .15), 0]), [box(.06, .05, .003), '#6a675f', at(-.06, .03, .057, 0, 0, .15), 0]]);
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

export const BUILD = { binoculars, compass, torch, rod, litterPiece, litterRest, fire: stonesAndLogs, stumps, sapling, soil, tap, bag, bucket, youngTree, bin,
  rope, flask, paper_map, tent, mushroom, rocks, bigLeaf, leafPile, saplings, stoneFloor, flowers, pond, jar, newspaper, plasticBottle, pot, paperbin: binOf('#3f6fa8'), plasticbin: binOf('#c9a032'), radio, lamp, lampOff, balloons, book, wrench, can, metalbin: binOf('#9aa4ac'), litterBottle, litterCan, litterPaper, litterBag, pole };

/** Levhanın ya da posterin yüzü: tahta/kâğıt üstüne yazı. */
function boardTexture(lines, paper) {
  const c = document.createElement('canvas'), W = c.width = 640, H = c.height = 420, x = c.getContext('2d');
  x.fillStyle = paper ? '#f4ead0' : '#b98d55'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(80,48,18,${.05 + (i % 5) * .012})`; x.fillRect((i * 137) % W, (i * 71) % H, 90 + (i % 7) * 30, 2 + (i % 3)); }
  x.strokeStyle = paper ? '#4d6a2f' : '#5a3a1a'; x.lineWidth = 22; x.strokeRect(11, 11, W - 22, H - 22);
  x.fillStyle = paper ? '#2c3f1a' : '#24150a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let size = 84; const font = () => { x.font = `800 ${size}px Figtree, system-ui, sans-serif`; };
  font(); while (size > 40 && (Math.max(...lines.map((l) => x.measureText(l).width)) > W - 76 || lines.length * size * 1.18 > H - 60)) { size -= 4; font(); }
  lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.18));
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
  /** Ziyaretçi: hep bakana dönük resimli kart (boyu `height` metre). */
  function person(id, name, pos, { height = 1.75 } = {}) {
    const item = start(id, 'person', pos, 0, 1), img = images[name];
    if (!pics[name]) { const t = new THREE.Texture(img); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; pics[name] = t; }
    const w = height * img.width / img.height;
    const g = new THREE.PlaneGeometry(w, height).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
    mesh(item, g, PIC_VS, PIC_FS, { uPic: pics[name], uRim: 0 }, [0, 0, height / 2]);
    item.top = height; item.billboard = true; blob(item, w * .9, w * .9);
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
  return { add, sign, person, pose, remove, clear, rim, move, face, size, corners, items, get: (id) => items.get(id) };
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
  const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,220,120,1)'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.stroke();
  return new THREE.CanvasTexture(c);
}
/** Hareketli parçacıklar: 'smoke' yükselir, 'flame' titrer, 'drip' düşer. Işık hesabı yok (ucuz). */
export function particles(B) {
  const list = [];
  const TEX = { noise: ringSprite(), glow: sprite('rgba(255,245,190,.9)', 'rgba(255,220,120,0)'), smoke: sprite('rgba(235,235,240,.9)', 'rgba(235,235,240,0)'), flame: sprite('rgba(255,235,150,1)', 'rgba(255,90,10,0)'), drip: sprite('rgba(200,240,255,1)', 'rgba(90,170,230,0)') };
  const SPEC = { noise: { n: 4, size: .55, opacity: .9, life: 1.5 }, glow: { n: 1, size: .7, opacity: .45, life: 2 }, smoke: { n: 30, size: .24, opacity: .38, life: 4.5 }, flame: { n: 14, size: .16, opacity: 1, life: .7 }, drip: { n: 10, size: .035, opacity: 1, life: .55 } };
  function add(kind, pos) {
    const spec = SPEC[kind], g = new THREE.Group();
    const mat = new THREE.SpriteMaterial({ map: TEX[kind], transparent: true, depthWrite: false, opacity: spec.opacity, blending: kind === 'flame' || kind === 'glow' ? THREE.AdditiveBlending : THREE.NormalBlending, color: kind === 'flame' ? 0xffffff : 0xcfd3da });
    if (kind === 'noise') mat.color.setRGB(3, 2.4, 1); else if (kind === 'glow') mat.color.setRGB(3, 2.6, 1.5); else if (kind === 'flame') mat.color.setRGB(5, 3, 1.4); else if (kind === 'smoke') mat.color.setRGB(.55, .56, .60); else mat.color.setRGB(1.4, 2.2, 3);
    for (let i = 0; i < spec.n; i++) g.add(new THREE.Sprite(mat.clone()));
    g.position.fromArray(pos); g.renderOrder = 12; B.scene.add(g);
    const e = { kind, g, spec };
    list.push(e);
    return e;
  }
  function update(t, eye) {
    for (const { kind, g, spec } of list) {
    const d = eye ? Math.hypot(eye.x - g.position.x, eye.y - g.position.y) : 9, fade = kind === 'smoke' ? Math.min(1, Math.max(0, (d - .5) / 2.5)) : 1;
    g.children.forEach((s, i) => {
      const u = (t / spec.life + i / spec.n) % 1, a = i * 2.4;
      if (kind === 'smoke') { s.position.set(Math.sin(a) * .10 + u * u * .55, Math.cos(a) * .10 + u * .2, .12 + u * 2.3); s.scale.setScalar(spec.size * (.4 + u * 1.5)); s.material.opacity = spec.opacity * Math.min(1, u * 6) * (1 - u) * fade; }
      else if (kind === 'flame') { s.position.set(Math.sin(a) * .08 * (1 - u), Math.cos(a * 1.7) * .08 * (1 - u), .06 + u * .34); s.scale.setScalar(spec.size * (1 - u * .7)); s.material.opacity = 1 - u; }
      else if (kind === 'noise') { s.position.set(0, 0, 0); s.scale.setScalar(spec.size * (.3 + u * 1.3)); s.material.opacity = (1 - u) * spec.opacity; }
      else if (kind === 'glow') { s.position.set(0, 0, 0); s.scale.setScalar(spec.size * (1 + .05 * Math.sin(t * 6))); s.material.opacity = spec.opacity; }
      else { s.position.set(0, 0, -u * u * .50); s.scale.setScalar(spec.size * (i < 3 ? 1.4 : 1)); s.material.opacity = 1 - u * .3; }
    });
    }
  }
  function remove(e) { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); B.scene.remove(e.g); for (const s of e.g.children) s.material.dispose(); }
  return { add, update, remove, clear: () => { while (list.length) remove(list[0]); } };
}

export const onGround = (x, y, lift = 0) => [x, y, groundZ(x, y) + lift];
