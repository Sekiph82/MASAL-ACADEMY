// Termal Mühendis — dünya: gökyüzü, deniz, uzak adalar, yamaç, lav, kayalar, raylar, köprü, sığınak, gemi.
import * as THREE from './assets/three/three.module.js';

const D = () => window.DUNYA;
export const SUN = new THREE.Vector3(0.4, 0.095, -0.91).normalize();
const FOG = new THREE.Color(0x8a5f78);

const glsl = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
export { glsl };

/** Gürültüyle bozulmuş kaya ağı. */
export function rockGeometry(seed, detail = 2, sharp = 0.45) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3();
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = D().noise(v.x * 1.7 + seed, v.y * 1.7 + v.z) - 0.5, m = D().noise(v.z * 4 + seed, v.x * 4 - v.y * 3) - 0.5;
    const ledge = Math.abs(D().noise(v.y * 5 + seed, v.x * 1.5 + v.z) - 0.5);
    const k = 1 + n * sharp * 2 + m * sharp * 0.9 + ledge * sharp * 0.8;
    v.multiplyScalar(k); if (v.y < -0.3) v.y = -0.3 + (v.y + 0.3) * 0.35;
    p.setXYZ(i, v.x, v.y, v.z);
    const c = 0.75 + D().noise(v.x * 3, v.y * 6 + seed) * 0.5;
    col.set([c, c * 0.97, c * 1.04], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

function skyDome() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, time: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float time;${glsl}
void main(){vec3 n=normalize(d);float h=clamp(n.y,-.5,1.);float s=max(dot(n,sun),0.);
 vec3 c=mix(vec3(.62,.27,.22),vec3(.3,.16,.36),smoothstep(-.02,.075,h));
 c=mix(c,vec3(.07,.1,.3),smoothstep(.06,.24,h));c=mix(c,vec3(.015,.028,.11),smoothstep(.22,.8,h));
 c+=vec3(1.,.42,.13)*pow(s,7.)*.42+vec3(1.,.72,.38)*pow(s,60.)*.75+vec3(1.,.93,.75)*smoothstep(.9994,.99975,s)*3.5;
 vec2 uv=vec2(atan(n.x,-n.z)*3.,h*34.);float cl=fbm(uv*vec2(1.,1.3)+vec2(time*.004,0));
 float st=smoothstep(.5,.74,cl)*smoothstep(.012,.05,h)*(1.-smoothstep(.3,.6,h));
 vec3 cc=mix(vec3(.11,.055,.16),vec3(1.,.4,.22),pow(s,2.)*.9+smoothstep(.62,.9,cl)*.25);
 c=mix(c,cc,st*.85);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 24), m);
  s.renderOrder = -10; s.frustumCulled = false;
  return s;
}

/** Uzaktaki dağ: koni üzerinde sırtlar; sis rengi köşelere işlenir. */
function mountain(seed, r, h, haze, tint = 0x17122c) {
  let g = new THREE.ConeGeometry(r, h, 72, 30, true), p = g.attributes.position;
  const v = new THREE.Vector3(), base = new THREE.Color(tint), lit = new THREE.Color(0xc06a4c), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.z, v.x), t = (v.y / h) + 0.5;
    const ridge = Math.abs(D().noise(a * 3.2 + seed, t * 2.5) - 0.5) * 2;
    const r2 = Math.abs(D().noise(a * 8 + seed * 3, t * 7) - 0.5) * 2;
    const k = 0.55 + ridge * 0.72 + r2 * 0.28 + (D().noise(a * 17 + seed, t * 15) - 0.5) * 0.22;
    v.x *= k; v.z *= k; v.y += (D().noise(a * 5 + seed * 2, t * 4) - 0.5) * h * 0.16 * (1 - Math.abs(t - 0.5));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g = g.toNonIndexed(); p = g.attributes.position;
  g.computeVertexNormals();
  const n = g.attributes.normal, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const sun = Math.max(0, n.getX(i) * -SUN.x * 1.3 + n.getY(i) * 0.22 + n.getZ(i) * 0.25);
    const strata = D().noise(p.getY(i) * 0.06 + seed, p.getX(i) * 0.012);
    c.copy(base).multiplyScalar(0.7 + strata * 0.65).lerp(lit, Math.min(0.85, sun * sun)).lerp(FOG, haze * 0.8 + (1 - (p.getY(i) / h + 0.5)) * 0.2);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
}

function farWorld() {
  const g = new THREE.Group();
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200), new THREE.ShaderMaterial({
    uniforms: { sun: { value: SUN }, time: { value: 0 }, fogc: { value: FOG } },
    vertexShader: 'varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 wp;uniform vec3 sun,fogc;uniform float time;${glsl}
void main(){vec3 v=normalize(wp-cameraPosition);float d=length(wp.xz-cameraPosition.xz);
 vec2 q=wp.xz*.045;float n=vn(q+time*.25)-.5,n2=vn(q*2.7-time*.4)-.5;
 vec3 nr=normalize(vec3((n+n2)*.22,1.,(n-n2)*.22));vec3 rf=reflect(v,nr);
 float s=max(dot(rf,sun),0.);
 vec3 c=mix(vec3(.05,.06,.14),vec3(.55,.34,.42),pow(1.-clamp(-v.y,0.,1.),4.));
 c+=vec3(1.,.55,.25)*pow(s,22.)*.8+vec3(1.,.85,.55)*pow(s,240.)*2.2;
 c=mix(c,fogc,smoothstep(250.,1400.,d)*.85);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -150; g.add(sea); g.userData.sea = sea;
  // [x, z, yarıçap, yükseklik, pus]
  [[-250, -330, 120, 215, 0.14], [-430, -520, 170, 250, 0.3], [-160, -640, 110, 120, 0.42], [40, -900, 230, 150, 0.6], [230, -780, 140, 110, 0.55], [330, -420, 150, 260, 0.2], [520, -640, 220, 330, 0.36], [-620, -240, 230, 300, 0.24], [640, -100, 260, 340, 0.24], [95, -520, 34, 22, 0.35], [-80, -430, 16, 30, 0.25]].forEach((m, i) => {
    const o = mountain(i * 7 + 3, m[2], m[3], m[4]); o.position.set(m[0], -150 + m[3] / 2 - 6, m[1]); g.add(o);
  });
  // Arkada patlayan yanardağ.
  const vol = mountain(91, 330, 330, 0.08, 0x1a1018); vol.position.set(-40, 30, 520); g.add(vol);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(30, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff6a1e, fog: false }));
  mouth.scale.y = 0.35; mouth.position.set(-40, 196, 520); g.add(mouth);
  return g;
}

export function terrainMaterial(ERA, settings, uniforms) {
  const maps = ERA.createNoiseMaps(THREE, { seed: 17, size: 256, cells: 56, strength: 4.5, roughness: 0.82 });
  // Uzakta karıncalanmasın: mip zinciri ve eğik bakış süzgeci.
  for (const t of Object.values(maps)) if (t?.isTexture) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; }
  for (const t of [maps.map, maps.normalMap, maps.roughnessMap]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; }
  const m = new THREE.MeshStandardMaterial({ map: maps.map, normalMap: maps.normalMap, roughness: 1, metalness: 0, vertexColors: true });
  m.normalScale.set(1.1, 1.1);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = uniforms.time; sh.uniforms.noiseMap = { value: maps.map };
    sh.vertexShader = 'attribute float glow;varying float vGlow;varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;vW=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = `varying float vGlow;varying vec3 vW;uniform float time;uniform sampler2D noiseMap;${glsl}\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `
  float big=fbm(vW.xz/24.), mid=fbm(vW.xz/3.1+7.), fine=texture2D(map,vMapUv).r, grit=h21(floor(vW.xz*17.));
  float near=1.-smoothstep(10.,45.,length(cameraPosition-vW));
  diffuseColor.rgb*=(.55+.95*big)*(.7+.62*mid)*(.35+.8*fine)*(1.+(grit-.5)*.8*near);
  float stream=smoothstep(.55,.75,vn(vec2(vW.x*1.3+fbm(vW.xz*.11)*7.,vW.z*.09)));diffuseColor.rgb*=1.-stream*.35;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  vec2 cell=floor(vW.xz*44.);float sp=step(.9988,h21(cell));vec3 vd=normalize(cameraPosition-vW);
  float tw=pow(max(0.,sin(h21(cell+7.)*40.+dot(vd,vec3(31.,47.,23.)))),12.);
  totalEmissiveRadiance+=vec3(1.,.82,.66)*sp*tw*1.1*(1.-smoothstep(5.,18.,length(cameraPosition-vW)));
  float fl=.86+.14*sin(time*3.+vW.x*.7+vW.z*.5);
  totalEmissiveRadiance+=vec3(1.,.2,.03)*vGlow*vGlow*.62*fl*(.6+.8*fine);`);
  };
  m.userData.maps = maps;
  return m;
}

/** Yamacın bir parçası (s0..s1). */
function chunk(C, s0, s1, mat) {
  const xs = [-58, -47, -38, -31, -26];
  for (let x = -22; x <= 22.001; x += 0.8) xs.push(x);
  xs.push(26, 31, 38, 47, 58);
  const rows = [];
  for (let s = s0; s < s1 - 0.01; s += 0.8) rows.push(s);
  rows.push(s1);
  for (const e of [C.bridge?.a, C.bridge?.b, C.deck?.lip]) if (e !== undefined && e > s0 && e < s1) rows.push(e - 0.02, e + 0.02);
  rows.sort((a, b) => a - b);
  const n = xs.length, pos = new Float32Array(rows.length * n * 3), uv = new Float32Array(rows.length * n * 2), col = new Float32Array(rows.length * n * 3), glow = new Float32Array(rows.length * n);
  let k = 0;
  for (const s of rows) {
    const cx = D().centre(C, s);
    for (const off of xs) {
      const x = cx + off;
      let y = D().ground(C, x, s), deep = false;
      if (C.bridge && s > C.bridge.a && s < C.bridge.b) { y = -0.36 * s - 16 + (D().noise(x / 6, s / 6) - 0.5) * 2 + Math.max(0, Math.abs(off) - 24) * 0.9; deep = true; }
      if (C.deck && s > C.deck.lip) { y = -0.36 * C.deck.lip - 60; deep = true; }
      pos.set([x, y, -s], k * 3); uv.set([x / 3.2, s / 3.2], k * 2);
      // Lav ışığı: kıyıya yakın köşeler turuncuya boyanır.
      let g = 0;
      for (const l of C.lava) {
        if (s < l[0] - 6 || s > l[1] + 6) continue;
        const d = Math.abs(x - D().lavaX(C, l, s)) - l[3] * 0.85;
        g = Math.max(g, Math.max(0, 1 - Math.max(0, d) / 5.5) * Math.min(1, (s - l[0] + 6) / 8, (l[1] + 6 - s) / 8));
      }
      if (deep && C.bridge) g = 0.55 + D().noise(x / 4, s / 4) * 0.5;
      glow[k] = g;
      const out = Math.max(0, Math.abs(off) - D().halfWidth(C, s));
      const rock = Math.min(1, out / 4);
      // Ortada koyu mor-gri kül, kenarda kahverengi kaya.
      const t = D().noise(x / 17 + 3, s / 29);
      col.set([0.052 + t * 0.018 + rock * 0.03, 0.058 + t * 0.014 + rock * 0.006, 0.086 - t * 0.008 - rock * 0.022], k * 3);
      k++;
    }
  }
  const idx = [];
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < n - 1; c++) {
    const a = r * n + c, b = a + 1, d = a + n, e = d + 1;
    idx.push(a, b, d, b, e, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
  g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return mesh;
}

export function lavaMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { time: uniforms.time, fogc: { value: FOG } },
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute float edge;varying vec2 q;varying float e;varying float fz;void main(){q=uv;e=edge;vec4 mv=modelViewMatrix*vec4(position,1.);fz=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: `varying vec2 q;varying float e;varying float fz;uniform float time;uniform vec3 fogc;${glsl}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h21(i+g),h21(i+g+19.7));o=.5+.38*sin(time*.35+6.2831*o);float d=length(g+o-f);if(d<a){b=a;a=d;id=h21(i+g+3.1);}else if(d<b)b=d;}return vec3(a,b,id);}
void main(){vec2 p=q*.62+vec2(0.,-time*.09);p+=(vec2(vn(p*2.1),vn(p*2.1+9.))-.5)*.45;
 vec3 v=vor(p);float crack=1.-smoothstep(.02,.16,v.y-v.x);float mid=1.-smoothstep(.1,.85,e);
 float wide=1.-smoothstep(.0,.5,v.y-v.x);float grain=fbm(q*3.1);
 vec3 crust=vec3(.035,.018,.022)*(.5+grain*1.4)+vec3(.35,.05,.01)*wide*(.25+mid)*(.5+grain);
 vec3 hot=mix(vec3(1.3,.2,.02),vec3(3.2,1.35,.3),crack*crack*(.3+mid*.7));
 vec3 c=mix(crust,hot,crack);
 c+=vec3(2.2,.6,.08)*mid*step(.82,v.z)*(.35+.65*vn(q*2.+time));
 c*=.88+.12*sin(time*2.3+v.z*40.);
 float a=1.-smoothstep(.82,1.05,e+(grain-.5)*.35);
 c=mix(c,fogc,clamp((fz-60.)/300.,0.,.7));
 gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
}
function lavaRibbon(C, l, mat) {
  const cols = 10, pos = [], uv = [], edge = [], idx = [];
  let r = 0;
  for (let s = l[0]; s <= l[1] + 0.01; s += 0.9, r++) {
    const taper = Math.max(0.25, Math.min(1, Math.min(s - l[0], l[1] - s) / 6)), c = D().lavaX(C, l, s);
    for (let i = 0; i <= cols; i++) {
      const t = (i / cols) * 2 - 1, x = c + t * l[3] * taper * 1.12;
      pos.push(x, D().ground(C, x, s) + 0.06, -s); uv.push(x, s); edge.push(Math.abs(t) * 1.12);
    }
    if (r) for (let i = 0; i < cols; i++) { const a = (r - 1) * (cols + 1) + i, b = a + 1, d = a + cols + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.renderOrder = 1;
  return m;
}

const steel = () => new THREE.MeshStandardMaterial({ color: 0x8c93a6, metalness: 0.85, roughness: 0.34, envMapIntensity: 1 });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; return b; };

/** Köprü: kayaya sabit uçtan uzanan çelik kiriş. gap: bırakılan aralık (cm), heat: 0..1 genleşme oranı. */
function bridge(C) {
  const B = C.bridge, g = new THREE.Group(), L = B.b - B.a, N = 34;
  const metal = steel(), dark = new THREE.MeshStandardMaterial({ color: 0x3a3440, metalness: 0.7, roughness: 0.5 });
  const paint = new THREE.MeshStandardMaterial({ color: 0xc9772a, metalness: 0.45, roughness: 0.45, emissive: 0x3a1204 });
  const plates = [];
  for (let i = 0; i < N; i++) {
    const p = new THREE.Group(), len = L / N;
    p.add(box(B.hw * 2, 0.22, len - 0.05, metal, 0, -0.11, 0));
    for (const sx of [-1, 1]) {
      p.add(box(0.28, 0.5, len, paint, sx * (B.hw + 0.14), 0.0, 0));
      p.add(box(0.12, 1.25, 0.12, paint, sx * (B.hw + 0.16), 0.75, 0));
      p.add(box(0.14, 0.12, len, paint, sx * (B.hw + 0.16), 1.38, 0));
      const br = box(0.09, 1.6, 0.09, paint, sx * (B.hw + 0.16), 0.75, 0); br.rotation.x = 0.95 * (i % 2 ? 1 : -1); p.add(br);
    }
    p.add(box(B.hw * 2, 0.16, 0.16, dark, 0, -0.34, 0));
    g.add(p); plates.push(p);
  }
  for (const s of [B.a - 0.8, B.b + 0.8]) {
    for (const sx of [-1, 1]) g.add(box(1.6, 17, 1.6, dark, sx * (B.hw - 0.4), D().deckY(C, Math.max(B.a, Math.min(B.b, s))) - 8.9, -s));
    g.add(box(B.hw * 2 + 1, 0.3, 1.6, dark, 0, D().deckY(C, Math.max(B.a, Math.min(B.b, s))) - 0.3, -s));
  }
  // Sabit uç: perçinli mesnet. Serbest uç: sarı-siyah uyarı şeridi.
  const warn = new THREE.MeshStandardMaterial({ color: 0xffc531, emissive: 0x6a4a00, roughness: 0.5 });
  for (let i = -5; i <= 5; i += 2) g.add(box(0.8, 0.05, 0.9, warn, i, D().deckY(C, B.b) + 0.02, -(B.b + 0.55)));
  const tip = new THREE.Group();
  for (let i = -5; i <= 5; i += 2) tip.add(box(0.8, 0.05, 0.6, warn, i, 0.03, 0));
  g.add(tip);
  g.userData.set = (gapCm, needCm, heat) => {
    const end = B.b - gapCm * 0.3 + needCm * 0.3 * heat;      // serbest ucun yeri
    const over = Math.max(0, end - B.b);                       // sığmayan boy → bükülme
    const len = (Math.min(end, B.b) - B.a) / N, mid = L / 2;
    const hump = over > 0.01 ? Math.min(3.4, 0.9 + over * 1.2) : 0;
    const yAt = (s) => D().deckY(C, s) - 0.02 + hump * Math.max(0, 1 - Math.abs(s - B.a - mid) / 7) ** 1.3;
    plates.forEach((p, i) => {
      const s = B.a + len * (i + 0.5);
      p.position.set(B.x, yAt(s), -s);
      p.scale.z = len / (L / N);
      p.rotation.x = Math.atan2(yAt(s + 0.5) - yAt(s - 0.5), 1);
      p.rotation.z = hump ? Math.sin(i * 2.1) * 0.03 * Math.max(0, 1 - Math.abs(s - B.a - mid) / 8) : 0;
    });
    const tipS = Math.min(end, B.b) - 0.35;
    tip.position.set(B.x, D().deckY(C, tipS) + 0.01, -tipS);
  };
  g.userData.set(0, 0, 0);
  return g;
}

function shelter(C) {
  const g = new THREE.Group(), s = C.shelter + 7, x = D().centre(C, s) - 10, y = D().ground(C, x, s);
  const wall = new THREE.MeshStandardMaterial({ color: 0x4b5566, metalness: 0.5, roughness: 0.55 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x17948f, metalness: 0.3, roughness: 0.5 });
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
  g.add(box(4.4, 2.8, 5, wall, 0, 1.5, 0), box(5, 0.3, 5.6, trim, 0, 3.05, 0), box(0.1, 2.1, 1.5, new THREE.MeshBasicMaterial({ color: 0xffb35a }), 2.22, 1.1, 0.4));
  for (let i = -2; i <= 2; i++) g.add(box(0.14, 2.8, 0.14, trim, 2.25, 1.5, i * 1.25));
  g.add(box(0.12, 3.4, 0.12, wall, 1.8, 4.5, -2.4), box(0.4, 0.4, 0.4, lamp, 1.8, 6.3, -2.4));
  g.position.set(x, y - 0.2, -s);
  return g;
}

/** Varış kemeri ve raylar. */
function railMesh(C, r) {
  const g = new THREE.Group(), pts = [], metal = steel();
  for (let s = r.s0; s <= r.s1 + 0.01; s += 2) { const x = D().centre(C, s) + r.x; pts.push(new THREE.Vector3(x, D().surface(C, x, s) + 0.68, -s)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, 0.13, 8), metal);
  tube.castShadow = true; g.add(tube);
  pts.forEach((p, i) => { if (i % 3 === 0 || i === pts.length - 1) g.add(box(0.14, 0.9, 0.14, metal, p.x, p.y - 0.45, p.z)); });
  return g;
}

function ship(C) {
  const g = new THREE.Group(), K = C.deck, y = -0.36 * K.lip - K.y, len = K.b - K.a;
  const hull = new THREE.MeshStandardMaterial({ color: 0x8e2f27, roughness: 0.6, metalness: 0.3 });
  const deck = new THREE.MeshStandardMaterial({ color: 0x59606e, roughness: 0.45, metalness: 0.55 });
  const white = new THREE.MeshStandardMaterial({ color: 0xd9dee6, roughness: 0.55 });
  const light = new THREE.MeshBasicMaterial({ color: 0xffe6b0 }), green = new THREE.MeshBasicMaterial({ color: 0x5dffb0 });
  g.add(box(24, 0.6, len, deck, 0, y - 0.3, -(K.a + len / 2)));
  g.add(box(23, 20, len - 4, hull, 0, y - 10.6, -(K.a + len / 2)));
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 11.6, 14, 4, 1), hull); bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.z = 1.7; bow.position.set(0, y - 8, -(K.b + 5)); g.add(bow);
  g.add(box(9, 7, 7, white, -8, y + 3.5, -(K.b - 5)), box(9.4, 0.5, 7.4, hull, -8, y + 7.2, -(K.b - 5)));
  for (let i = 0; i < 4; i++) g.add(box(0.1, 0.9, 1, light, -3.45, y + 4.5, -(K.b - 8 + i * 2)));
  for (let s = K.a; s <= K.b; s += 4) for (const sx of [-1, 1]) g.add(box(0.3, 0.3, 0.3, green, sx * 11.6, y + 0.15, -s));
  const cable = box(20, 0.12, 0.12, steel(), 0, y + 0.9, -(K.b - 14)); g.add(cable, box(0.4, 1.8, 0.4, white, -10, y + 0.9, -(K.b - 14)), box(0.4, 1.8, 0.4, white, 10, y + 0.9, -(K.b - 14)));
  // Güverte dokusu: tahta derzleri, iniş işaretleri, küpeşte, baca.
  const seam = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.8 }), mark = new THREE.MeshBasicMaterial({ color: 0xffb13c });
  for (let x = -10; x <= 10; x += 2) g.add(box(0.07, 0.02, len - 2, seam, x, y + 0.011, -(K.a + len / 2)));
  for (let s = K.a + 3; s < K.b - 16; s += 7) for (const sx of [-1, 1]) { const m = box(3.2, 0.03, 0.45, mark, sx * 1.35, y + 0.03, -s); m.rotation.y = sx * 0.6; g.add(m); }
  for (const sx of [-1, 1]) { g.add(box(0.12, 0.12, len, white, sx * 11.9, y + 1.1, -(K.a + len / 2))); for (let s = K.a; s <= K.b; s += 2.5) g.add(box(0.1, 1.1, 0.1, white, sx * 11.9, y + 0.55, -s)); }
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2, 6, 24), hull); funnel.position.set(7.5, y + 3, -(K.b - 6));
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.9, 24), white); collar.position.set(7.5, y + 4.6, -(K.b - 6)); g.add(funnel, collar);
  for (let i = 0; i < 5; i++) g.add(box(0.9, 0.9, 0.1, light, -11 + i * 1.5, y + 3.6, -(K.b - 8.55)));
  return g;
}

export function createWorld(ERA, settings) {
  const uniforms = { time: { value: 0 } };
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(FOG, 0.0042);
  const sky = skyDome(); scene.add(sky);
  const far = farWorld(); scene.add(far);
  // İki ışık yarışır: yukarıdan soğuk akşam mavisi, aşağıdan ve arkadan sıcak turuncu.
  scene.add(new THREE.HemisphereLight(0x7a92ff, 0x33160f, 1.45));
  const key = new THREE.DirectionalLight(0xffb48c, 2.9);
  ERA.configureDirectionalShadow(key, { ...settings, bias: -0.0004, normalBias: 0.03, bounds: { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 } });
  key.castShadow = true;
  scene.add(key, key.target);
  const back = new THREE.DirectionalLight(0xff5a2a, 1.15); back.position.set(-0.7, 0.15, 0.7); scene.add(back);

  const terrain = terrainMaterial(ERA, settings, uniforms), lava = lavaMaterial(uniforms);
  const rocky = (color, rim) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.93, metalness: 0.03, vertexColors: true, flatShading: true });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying vec3 vRw;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  vec4 rw=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  rw=instanceMatrix*rw;
  #endif
  vRw=(modelMatrix*rw).xyz;`);
      sh.fragmentShader = `varying vec3 vRw;${glsl}\n` + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
  float a=fbm(vRw.xz*2.3+vRw.y*1.7), st=vn(vec2(vRw.y*6.+a*3.,vRw.x*.4));
  diffuseColor.rgb*=.45+a*.9+st*.45;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  float rv=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.5);totalEmissiveRadiance+=vec3(1.,.3,.1)*rv*${rim.toFixed(3)};`);
    };
    m.customProgramCacheKey = () => 'rock' + rim;
    return m;
  };
  const boulderMat = rocky(0x3d3043, 0.07), hazardMat = rocky(0x55404c, 0.28);
  const geos = [rockGeometry(1, 3, 0.5), rockGeometry(9, 3, 0.62), rockGeometry(23, 1, 0.5), rockGeometry(5, 2, 0.6)];
  let course = null, C = null;
  const chunks = new Map();
  const SIZE = 48;

  function load(id) {
    if (course) { scene.remove(course); course.traverse((o) => { if (o.geometry && !geos.includes(o.geometry)) o.geometry.dispose(); }); }
    for (const m of chunks.values()) m.geometry.dispose();
    chunks.clear();
    C = D().COURSES[id]; course = new THREE.Group(); scene.add(course);
    for (const l of C.lava) course.add(lavaRibbon(C, l, lava));
    for (const r of C.rails) course.add(railMesh(C, r));
    // Çarpılan kayalar.
    for (const [i, r] of C.rocks.entries()) {
      const x = D().centre(C, r.s) + r.x, m = new THREE.Mesh(geos[i % 2], hazardMat);
      m.position.set(x, D().surface(C, x, r.s) + r.r * 0.3, -r.s); m.scale.set(r.r, r.r * (1.1 + (i % 3) * 0.25), r.r); m.rotation.y = i * 1.7; m.castShadow = true; m.receiveShadow = true;
      course.add(m);
    }
    // Kenar kayaları ve yerdeki küçük taşlar.
    const dummy = new THREE.Object3D();
    const scatter = (geo, mat, count, place) => {
      const im = new THREE.InstancedMesh(geo, mat, count); im.frustumCulled = false; let n = 0;
      for (let i = 0; i < count; i++) { if (place(i, dummy, (k) => D().hash(i * 7 + k, count + k * 13)) === false) continue; dummy.updateMatrix(); im.setMatrixAt(n++, dummy.matrix); }
      im.count = n; course.add(im); return im;
    };
    const L = C.len;
    scatter(geos[3], boulderMat, Math.floor(L * 0.55), (i, o, rnd) => {
      const s = rnd(1) * (L + 60) - 20, side = rnd(2) > 0.5 ? 1 : -1, x = D().centre(C, s) + side * (D().halfWidth(C, s) + 2.5 + rnd(3) * rnd(3) * 16);
      if (C.bridge && s > C.bridge.a - 4 && s < C.bridge.b + 4) return false;
      if (C.deck && s > C.deck.lip - 6) return false;
      for (const l of C.lava) if (s > l[0] - 2 && s < l[1] + 2 && Math.abs(x - D().lavaX(C, l, s)) < l[3] + 2) return false;
      const k = 0.6 + rnd(4) * rnd(4) * (side > 0 ? 4.6 : 2.4);
      o.position.set(x, D().ground(C, x, s) + k * 0.2, -s); o.scale.set(k, k * (0.6 + rnd(5) * 1.1), k * (0.8 + rnd(6) * 0.5)); o.rotation.set(rnd(7) * 0.4, rnd(8) * 6, rnd(9) * 0.4);
    });
    scatter(geos[2], boulderMat, Math.floor(L * 5), (i, o, rnd) => {
      const s = rnd(1) * (L + 40) - 10, x = D().centre(C, s) + (rnd(2) - 0.5) * (D().halfWidth(C, s) * 2.3);
      if (C.bridge && s > C.bridge.a - 1 && s < C.bridge.b + 1) return false;
      if (C.deck && s > C.deck.lip) return false;
      const k = 0.03 + rnd(4) ** 4 * 0.22;
      o.position.set(x, D().ground(C, x, s) + k * 0.2, -s); o.scale.set(k, k * 0.7, k); o.rotation.set(rnd(7), rnd(8) * 6, rnd(9));
    });
    if (C.bridge) {
      const br = bridge(C); course.add(br); course.userData.bridge = br;
      const under = lavaRibbon({ ...C, bridge: null }, [0, 0, 0, 0], lava); under.geometry.dispose();
      const pool = new THREE.PlaneGeometry(56, C.bridge.b - C.bridge.a, 1, 8);
      pool.rotateX(-Math.PI / 2);
      const p = pool.attributes.position, uv = pool.attributes.uv, edge = new Float32Array(p.count);
      const mid = (C.bridge.a + C.bridge.b) / 2;
      for (let i = 0; i < p.count; i++) { const s = mid - p.getZ(i); p.setXYZ(i, p.getX(i), -0.36 * s - 14.2, -s); uv.setXY(i, p.getX(i) * 0.45, s * 0.45); edge[i] = 0.25; }
      pool.setAttribute('edge', new THREE.BufferAttribute(edge, 1));
      course.add(new THREE.Mesh(pool, lava));
      course.add(shelter(C));
    }
    if (C.deck) course.add(ship(C));
    else {
      const s = C.len, x = D().centre(C, s), y = D().surface(C, x, s), post = new THREE.MeshStandardMaterial({ color: 0x17948f, emissive: 0x0a4a47 });
      course.add(box(0.5, 6, 0.5, post, x - 9, y + 3, -s), box(0.5, 6, 0.5, post, x + 9, y + 3, -s), box(18.5, 1, 0.3, new THREE.MeshBasicMaterial({ color: 0xffd34a }), x, y + 6, -s));
    }
    // Solda, setin ötesinde lav gölü: zemine oturur, kenarı düzensiz.
    for (const s0 of (id === 'ders' ? [105] : [110, 520, 860])) {
      const lake = new THREE.RingGeometry(0.01, 1, 48, 10);
      const lp = lake.attributes.position, luv = lake.attributes.uv, le = new Float32Array(lp.count);
      const cx = D().centre(C, s0) - 31;
      for (let i = 0; i < lp.count; i++) {
        const u = lp.getX(i), v = lp.getY(i), rr = Math.hypot(u, v), ang = Math.atan2(v, u);
        const k = 1 + (D().noise(ang * 2.2 + s0, 3) - 0.5) * 0.7;
        const x = cx + u * 10 * k, z = s0 + v * 27 * k;
        lp.setXYZ(i, x, D().ground(C, x, z) + 0.45, -z); luv.setXY(i, x * 0.7, z * 0.7); le[i] = rr * 0.9;
      }
      lake.setAttribute('edge', new THREE.BufferAttribute(le, 1));
      const m = new THREE.Mesh(lake, lava); lava.side = THREE.DoubleSide; m.frustumCulled = false; course.add(m);
      course.userData.fountains = [...(course.userData.fountains || []), new THREE.Vector3(cx, D().ground(C, cx, s0), -s0)];
    }
    return C;
  }

  /** Yolcunun çevresindeki parçaları kurar, gerideleri bırakır. */
  function stream(s, all) {
    const i0 = Math.floor((s - 40) / SIZE), i1 = Math.floor((s + 300) / SIZE);
    let built = 0;
    for (let i = i0; i <= i1; i++) {
      if (chunks.has(i)) continue;
      if (built++ >= (all ? 99 : 1)) break;
      const m = chunk(C, i * SIZE, (i + 1) * SIZE, terrain); course.add(m); chunks.set(i, m);
    }
    for (const [i, m] of chunks) if (i < i0 || i > i1 + 1) { course.remove(m); m.geometry.dispose(); chunks.delete(i); }
  }

  function follow(camera, focus, time) {
    uniforms.time.value = time;
    sky.position.copy(camera.position);
    sky.material.uniforms.time.value = time;
    far.position.set(camera.position.x * 0.9, camera.position.y - 8, camera.position.z);
    far.userData.sea.material.uniforms.time.value = time;
    key.position.set(focus.x + SUN.x * 40 + 10, focus.y + 22, focus.z + SUN.z * 30);
    key.target.position.copy(focus);
  }

  return { scene, load, stream, follow, uniforms, get course() { return C; }, get group() { return course; } };
}
