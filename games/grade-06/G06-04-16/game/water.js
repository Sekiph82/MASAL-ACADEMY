// Ormandaki su (özgün): akan dere ile birikintiler. Dalgalı yüzey gök rengini yansıtır, kenarı ıslak toprağa yumuşakça karışır,
// kıyıda çakıllar durur. Tek geçiş, doku yok: tablet için ucuz.
import * as THREE from './vendor/three.module.js';
import { LIGHT, HASH } from './forest/glsl.js';
import { groundZ } from './forest/world.js';
import { riverY, RIVER } from './places.js';

const VS = /* glsl */`
attribute float wet; varying vec3 vP; varying float vE;
void main(){ vec4 p = modelMatrix*vec4(position, 1.); vP = p.xyz; vE = wet; gl_Position = projectionMatrix*viewMatrix*p; }`;
// vE: 1 suyun ortası, 0 kıyının dış kenarı
const FS = /* glsl */`
uniform float uDirty, uFlow; varying vec3 vP; varying float vE;
#ifdef DEPTH
void main(){ discard; }
#else
${LIGHT}
${HASH}
float waves(vec2 q){ return vnoise(q*vec2(2.6, 5.2) - vec2(uTime*.55*uFlow, 0.)) + .55*vnoise(q*vec2(6.5, 9.0) + vec2(uTime*.35, -uTime*.5*uFlow)) + .25*vnoise(q*17. - uTime*.8); }
void main(){
  vec2 q = vP.xy; float a = waves(q), b = waves(q + vec2(.05, 0.)), c = waves(q + vec2(0., .05));
  vec3 N = normalize(vec3((a - b)*.9, (a - c)*.9, 1.)), V = normalize(uEye - vP), R = reflect(-V, N);
  float nv = max(dot(N, V), 0.), fres = .10 + .90*pow(1. - nv, 3.), sun = sunAt(vP + vec3(0., 0., .02));
  float wob = vE + .10*(vnoise(q*7.) - .5);
  float water = smoothstep(.34, .50, wob);
  // gök yansıması: ufuk açık, tepe mavi; ağaç taçlarının koyu gölgesi dalgalarla kırılır
  float crown = smoothstep(.75, 1.25, vnoise(R.xy*4.5 + q*.35) + .55*vnoise(R.xy*11. - q*.2));
  vec3 sky = mix(uSky*5.5 + vec3(.10, .12, .13), uSky*3.2 + vec3(.03, .09, .20), clamp(R.z, 0., 1.));
  sky *= mix(1., .28, crown);
  vec3 deep = mix(vec3(.006, .045, .050), vec3(.050, .038, .008), uDirty);
  vec3 col = mix(deep*(uSky*3. + uSunCol*.16*sun + .35), sky*mix(1., .55, uDirty), fres);
  col += uSunCol*pow(max(dot(R, uSun), 0.), 120.)*sun*2.5 + vec3(.20, .24, .26)*smoothstep(1.22, 1.45, a)*(uSky*3. + .2);
  col += vec3(.22)*(1. - smoothstep(.50, .60, wob))*water*smoothstep(.55, .9, vnoise(q*14. + uTime*.7));   // kıyıda köpük
  vec3 mud = vec3(.035, .024, .013)*(.5 + .9*vnoise(q*22.) + .4*vnoise(q*71.))*(uSky*3. + uSunCol*.25*sun + .25);
  vec3 outc = mix(mud, col, water);
  float alpha = smoothstep(0., .30, wob)*mix(.94, .93 + .07*fres, water);
  gl_FragColor = vec4(haze(outc, vP), alpha);
}
#endif`;

function ribbon(points, rows) {
  const pos = [], wet = [], idx = [], n = rows.length;
  points.forEach((row) => row.forEach(([x, y, w], k) => { pos.push(x, y, groundZ(x, y) + .030 + .006 * w + rows[k] * 0); wet.push(w); }));
  for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('wet', new THREE.Float32BufferAttribute(wet, 1)); g.setIndex(idx);
  return g;
}

const PEBBLE_VS = /* glsl */`
attribute vec3 tone; varying vec3 vP, vN, vT;
void main(){ vec4 p = modelMatrix*vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(modelMatrix)*normal); vT = tone; gl_Position = projectionMatrix*viewMatrix*p; }`;
const PEBBLE_FS = /* glsl */`
varying vec3 vP, vN, vT;
#ifdef DEPTH
void main(){ gl_FragColor = vec4(1.); }
#else
${LIGHT}
${HASH}
void main(){
  vec3 N = normalize(vN), alb = vT*(.6 + .8*vnoise(vP.xy*40. + vP.z*17.));
  vec3 c = lit(vP, N, alb, vec3(0.), .85, .25, sunAt(vP + N*.004)) + alb*uSky*.5;
  gl_FragColor = vec4(haze(c, vP), 1.);
}
#endif`;
/** Kıyı çakılları tek ağda toplanır. */
function pebbles(spots) {
  const base = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(), P = base.attributes.position, pos = [], nor = [], tone = [], v = new THREE.Vector3(), N = new THREE.Vector3();
  const tones = [[.17, .16, .14], [.24, .22, .19], [.12, .11, .10], [.20, .15, .10]];
  spots.forEach(([x, y, r], i) => {
    const sx = 1 + .5 * Math.sin(i * 3.1), sy = 1 + .4 * Math.cos(i * 5.7), a = i * 2.4, ca = Math.cos(a), sa = Math.sin(a), z = groundZ(x, y) + .035;
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k); const bump = 1 + .18 * Math.sin(v.x * 7 + i) * Math.sin(v.y * 9 + i) ;
      const lx = v.x * r * sx * bump, ly = v.y * r * sy * bump, lz = v.z * r * .65 * bump;
      pos.push(x + lx * ca - ly * sa, y + lx * sa + ly * ca, z + lz);
      N.set(v.x / sx, v.y / sy, v.z / .65).normalize(); nor.push(N.x * ca - N.y * sa, N.x * sa + N.y * ca, N.z); tone.push(...tones[i % 4]);
    }
  });
  const g = new THREE.BufferGeometry();
  for (const [name, a] of [['position', pos], ['normal', nor], ['tone', tone]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
  return g;
}

export function stream(B, U) {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const make = (flow) => { const m = B.material(U, VS, FS, { uniforms: { uDirty: 0, uFlow: flow } }); m.main.transparent = true; m.main.depthWrite = false; m.main.side = THREE.DoubleSide; return m.main; };
  const add = (geo, mat) => { const o = new THREE.Mesh(geo, mat); o.frustumCulled = false; o.renderOrder = 1; B.scene.add(o); return o; };
  const stones = (spots) => { const m = B.material(U, PEBBLE_VS, PEBBLE_FS, {}); const o = new THREE.Mesh(pebbles(spots), m.main); o.frustumCulled = false; B.scene.add(o); return o; };

  // dere
  const N = 260, W = [0, .34, .55, .9, 1, .9, .55, .34, 0], S = [-1, -.72, -.55, -.28, 0, .28, .55, .72, 1];
  const half = RIVER.width * .5 + .28;
  const rows = Array.from({ length: N + 1 }, (_, i) => {
    const x = RIVER.x0 + (RIVER.x1 - RIVER.x0) * i / N, y = riverY(x), dy = (riverY(x + .05) - riverY(x - .05)) / .1, l = Math.hypot(1, dy), nx = -dy / l, ny = 1 / l;
    const swell = 1 + .14 * Math.sin(x * 2.3) + .08 * Math.sin(x * 5.9);
    return W.map((w, k) => [x + nx * S[k] * half * swell, y + ny * S[k] * half * swell, w]);
  });
  const river = make(1); add(ribbon(rows, W), river);
  stones(Array.from({ length: 300 }, () => { const x = RIVER.x0 + rnd() * (RIVER.x1 - RIVER.x0), side = rnd() < .5 ? -1 : 1, big = rnd(); return [x, riverY(x) + side * (RIVER.width * .46 + rnd() * .20), big > .94 ? .09 + rnd() * .05 : .022 + rnd() * .035]; }));

  // birikintiler
  const still = make(.15), pools = [];
  function puddle(x, y, r) {
    const n = 40, ringsR = [0, .45, .72, .9, 1.25], wet = [1, .95, .62, .42, 0];
    const rows2 = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + .18 * Math.sin(a * 3 + x) + .11 * Math.sin(a * 5 + y); return ringsR.map((q, j) => [x + Math.cos(a) * r * q * k, y + Math.sin(a) * r * q * k, wet[j]]); });
    const water = add(ribbon(rows2, wet), still);
    const rim = stones(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2 + rnd() * .3, k = 1 + .18 * Math.sin(a * 3 + x) + .11 * Math.sin(a * 5 + y); return [x + Math.cos(a) * r * k * 1.02, y + Math.sin(a) * r * k * 1.02, .018 + rnd() * .03]; }));
    pools.push(water, rim);
  }
  const clear = () => { for (const o of pools.splice(0)) { B.scene.remove(o); o.geometry.dispose(); } };
  return { puddle, clear, setDirty: (v) => { river.uniforms.uDirty.value = v; } };
}
