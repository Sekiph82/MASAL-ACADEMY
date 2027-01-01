// Sabah limanı: taş rıhtım, deniz, gemiler, dükkânlar, flamalar. Yalnız görünüm.
import * as THREE from './assets/three/three.module.js';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries, mergeVertices } from './assets/three/addons/utils/BufferGeometryUtils.js';
import { clone as cloneSkinned } from './assets/three/addons/utils/SkeletonUtils.js';

const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const curve = (s) => 2.4 * Math.sin(s / 46) * smooth((246 - s) / 50);
/** Yol koordinatı → dünya. */
export const place = (s, x = 0, y = 0, out = new THREE.Vector3()) => out.set(curve(s) + x, y, -s);
export const QUAY = 262; // taş rıhtım biter, tahta iskele başlar
export const END = 282;

const rnd = (() => { let a = 12345; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
export const SUN = new THREE.Vector3(-0.42, 0.36, -0.83).normalize();
const FOG = new THREE.Color('#c3d8e6');

export async function loadAll(progress) {
  const loader = new GLTFLoader(), tl = new THREE.TextureLoader();
  // İskeletli (OpenVibeModel) samur yalnız ?kahraman=ovm ile yüklenir; sahip seçene kadar ikisi de durur.
  const names = new URLSearchParams(location.search).get('kahraman') === 'ovm' ? ['samur', 'kaz', 'samur_ovm'] : ['samur', 'kaz'];
  const poly = {
    house1: 'amsterdam-canal-house-13522b', house2: 'barcelona-old-town-narrow-176f84', house3: 'barrio-lastarria-neoclassical-townhouse-cb0e8b',
    stall2: 'market-stall-94937d', barrel: 'barrel-8d63c4', fish: 'fish-crate-3c3f7b', crate: 'produce-crate-960973',
    lamp: 'dock-lantern-post-5e58a4', bollard: 'mooring-bollard-2d4bc9', rope: 'rope-coil-776dcc', light: 'harbour-lighthouse-b80263',
    man: 'barcelona-man-with-a-market-bag-base', shopper: 'market-shopper-base', villager: 'villager-40255c',
    sailboat: 'sailboat-3ee283', caique: 'caique-fishing-boat-262c24', crane: 'dock-cargo-crane-ccd97f', gull: 'herring-gull-base',
    longboat: 'ship-s-longboat-f159fd', planter: 'flower-planter-500ed2',
  };
  const out = { models: {}, tex: {}, clips: {} };
  let done = 0;
  const trees = ['portakal', 'elma'];   // ProcThreeTree (MIT) ile geliştirme bilgisayarında üretildi
  const total = names.length + Object.keys(poly).length + trees.length + 3;
  const tick = () => progress(10 + (70 * ++done) / total);
  await Promise.all([
    ...names.map(async (n) => { const g = await loader.loadAsync(`assets/img/${n}.glb`); out.models[n] = g.scene; out.clips[n] = g.animations; tick(); }),
    ...Object.entries(poly).map(async ([k, id]) => { const g = await loader.loadAsync(`assets/polyfork/${id}.glb`); out.models[k] = g.scene; out.clips[k] = g.animations; tick(); }),
    ...trees.map(async (n) => { out.models[n] = (await loader.loadAsync(`assets/agac/${n}.glb`)).scene; tick(); }),
    ...['sky', 'cobble', 'plank'].map(async (n) => {
      const t = await tl.loadAsync(`assets/img/${n}.webp`);
      t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      out.tex[n] = t; tick();
    }),
  ]);
  return out;
}

// ------------------------------------------------- tablet bütçesi: sabit parçalar tek malzemede birleştirilir
const solidMat = (side) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, side });
const SOLID = solidMat(THREE.FrontSide), SOLID2 = solidMat(THREE.DoubleSide);
const plain = (m) => m.isMeshStandardMaterial && !m.transparent && !m.map && m.emissive.getHex() === 0;

/** Bir parçayı verilen dönüşümle, rengi köşelerine işlenmiş geometriye çevirir. */
function solidGeo(o, matrix) {
  const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
  if (!g.attributes.normal) g.computeVertexNormals();
  const { position: p, normal: n, color: src } = g.attributes, c = o.material.color, own = o.material.vertexColors && src;
  const pos = new Float32Array(p.count * 3), nor = new Float32Array(p.count * 3), col = new Float32Array(p.count * 3);
  const index = o.geometry.index, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    // İskeletli modelde köşe, verilen duruştaki yerinden alınır.
    if (o.isSkinnedMesh) { o.getVertexPosition(index ? index.getX(i) : i, v); pos.set([v.x, v.y, v.z], i * 3); } else pos.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); nor.set([n.getX(i), n.getY(i), n.getZ(i)], i * 3);
    col.set(own ? [src.getX(i) * c.r, src.getY(i) * c.g, src.getZ(i) * c.b] : [c.r, c.g, c.b], i * 3);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (o.isSkinnedMesh) out.computeVertexNormals();
  return out.applyMatrix4(matrix);
}

/** Bir grubun sabit parçalarını tek çizime indirir. skip: ayrı oynayan alt gruplar. */
export function bake(root, { skip = [], cast = true } = {}) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), lists = new Map(), gone = [];
  const walk = (o) => {
    if (skip.includes(o)) return;
    if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && plain(o.material)) {
      const mat = o.material.side === THREE.DoubleSide ? SOLID2 : SOLID;
      if (!lists.has(mat)) lists.set(mat, []);
      lists.get(mat).push(solidGeo(o, inv.clone().multiply(o.matrixWorld))); gone.push(o);
    }
    o.children.forEach(walk);
  };
  walk(root);
  for (const o of gone) { const keep = [...o.children]; for (const c of keep) o.parent.attach(c); o.removeFromParent(); }
  for (const [mat, list] of lists) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = cast; m.receiveShadow = true; m.userData.src = 'bake:' + (root.userData.src || root.name || root.type + root.position.z.toFixed(0)); root.add(m); }
  return root;
}

/** Modelin tamamı tek geometri: tabanı yerde, ortalanmış, istenen boyda. */
function solidModel(model, height) {
  model.updateMatrixWorld(true);
  const list = [];
  model.traverse((o) => { if (o.isMesh && plain(o.material)) list.push(solidGeo(o, o.matrixWorld)); });
  const geo = mergeGeometries(list);
  geo.computeBoundingBox();
  const box = geo.boundingBox, size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3()), k = height / size.y;
  return geo.applyMatrix4(new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-mid.x, -box.min.y, -mid.z)));
}

/** İnsan modelini T duruşundan çıkarır: kendi "Idle" hareketinin bir anı. */
function posed(model, clips, t) {
  const idle = clips?.find((c) => c.name === 'Idle');
  if (idle) { const mixer = new THREE.AnimationMixer(model); mixer.clipAction(idle).play(); mixer.setTime(t); }
  return model;
}

/** Uzaktaki ve yerdeki yansımadaki ev: renkli kutu, çatı ve pencereler. */
function farHouse(full) {
  full.computeBoundingBox();
  const { min, max } = full.boundingBox, w = max.x - min.x, h = max.y - min.y, col = full.attributes.color, sum = [0, 0, 0];
  for (let i = 0; i < col.count; i += 7) { sum[0] += col.getX(i); sum[1] += col.getY(i); sum[2] += col.getZ(i); }
  const wall = new THREE.Color().fromArray(sum.map((v) => v / Math.ceil(col.count / 7)));
  const part = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c })); return solidGeo(m, new THREE.Matrix4()); };
  const front = max.z - 0.6, list = [
    part(new THREE.BoxGeometry(w, h * 0.86, 2).translate(0, h * 0.43, front - 1), wall),
    part(new THREE.BoxGeometry(w * 1.02, h * 0.09, 2.1).translate(0, h * 0.9, front - 1), wall.clone().multiplyScalar(0.55)),
  ];
  const glass = new THREE.Color('#3f4a55');
  for (let row = 0; row < 3; row++) for (let i = 0; i < 3; i++) list.push(part(new THREE.PlaneGeometry(w * 0.16, h * 0.12).translate((i - 1) * w * 0.29, h * (0.2 + row * 0.24), front + 0.02), glass));
  return mergeGeometries(list);
}

/** Yere basan yumuşak gölge: ayakların altı havada durmasın. */
let blobMat = null;
export function blob(w = 1.2, d = w) {
  if (!blobMat) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(25,15,30,.62)'); grad.addColorStop(0.55, 'rgba(25,15,30,.34)'); grad.addColorStop(1, 'rgba(25,15,30,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    blobMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), blobMat);
  m.layers.set(1); m.renderOrder = 1;
  return m;
}

/** Aynı iskeleti paylaşan parçaları tek iskeletli ağa indirir. */
function oneSkin(root) {
  const parts = [];
  root.traverse((o) => { if (o.isSkinnedMesh) parts.push(o); });
  if (parts.length < 2) return;
  const first = parts[0], names = (o) => o.skeleton.bones.map((b) => b.name).join();
  if (parts.some((o) => names(o) !== names(first) || o.parent !== first.parent || !o.bindMatrix.equals(first.bindMatrix))) return;
  const geos = parts.map((o) => {
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = g.attributes.position.count, c = o.material.color, src = g.attributes.color;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set(o.material.vertexColors && src ? [src.getX(i) * c.r, src.getY(i) * c.g, src.getZ(i) * c.b] : [c.r, c.g, c.b], i * 3);
    const out = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) out.setAttribute(k, g.attributes[k]);
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return out;
  });
  const geo = mergeGeometries(geos);
  if (!geo) return;
  const m = new THREE.SkinnedMesh(geo, SOLID); first.parent.add(m); m.bind(first.skeleton, first.bindMatrix); m.frustumCulled = false;
  // İskelet kemikleri bir parçanın çocuğu olabilir: önce onları üste taşı.
  for (const o of parts) { for (const c of [...o.children]) o.parent.add(c); o.removeFromParent(); }
}

function person(model, clips, { h, s, x, clip, dir }) {
  const body = cloneSkinned(model), root = new THREE.Group(); root.add(body);
  body.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(body), k = h / (box.max.y - box.min.y);
  body.scale.multiplyScalar(k); body.position.y = -box.min.y * k;
  oneSkin(body);
  root.traverse((o) => o.layers.set(1));
  const mixer = new THREE.AnimationMixer(body), c = clips.find((a) => a.name === clip);
  if (c) mixer.clipAction(c).play();
  const shadow = blob(1.25);
  let arm = null, fore = null;
  body.traverse((o) => { if (o.isBone && !dir) { if (/upper_?arm.*(r$|_r|\.r)|rightarm|arm_r$/i.test(o.name)) arm ??= o; if (/(lower|fore)_?arm.*(r$|_r|\.r)|rightforearm/i.test(o.name)) fore ??= o; } });
  let at = s, way = dir || 1;
  const armRest = arm?.quaternion.clone(), foreRest = fore?.quaternion.clone();
  return {
    root, shadow,
    get s() { return at; },
    step(dt, t, cam) {
      const seen = at - cam < 40 && cam - at < 6;
      root.visible = shadow.visible = seen;
      if (!seen) return;
      // Karıştırıcı değişmeyen kemiği yeniden yazmaz: kolu her karede kendi duruşundan başlat.
      if (arm) arm.quaternion.copy(armRest);
      if (fore) fore.quaternion.copy(foreRest);
      mixer.update(dt);
      if (arm) armRest.copy(arm.quaternion);
      if (fore) foreRest.copy(fore.quaternion);
      if (dir) {
        at += way * 0.85 * dt;
        if (at > s + 5) way = -1; else if (at < s - 5) way = 1;
        root.rotation.y = way > 0 ? Math.PI : 0;
      } else {
        root.rotation.y = -Math.PI / 2 + 0.35 + Math.sin(t * 0.7) * 0.25;
        // Seslenirken kolunu kaldırıp sallar.
        if (arm) { arm.rotation.z += Math.PI * 0.75; if (fore) fore.rotation.z += 0.5 + Math.sin(t * 7) * 0.45; }
        else { body.position.y = -box.min.y * k + Math.abs(Math.sin(t * 4)) * 0.05; }
      }
      place(at, x, 0, root.position); shadow.position.set(root.position.x, 0.015, root.position.z);
    },
  };
}

const SLICE = 24;
/** spots: [x, y, z, dönüş, ölçek]; bins: dilim başına birleştirilecek geometriler. */
function scatter(bins, cls, geo, spots) {
  const q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  for (const [x, y, z, r = 0, k = 1] of spots) {
    const key = `${cls}:${Math.floor(-z / SLICE)}`;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(geo.clone().applyMatrix4(m.compose(p.set(x, y, z), q.setFromAxisAngle(up, r), s.set(k, k, k))));
  }
}

function ribbon(s0, s1, xa, xb, y, uv, step = 2) {
  const pos = [], uvs = [], idx = [], nor = [];
  const n = Math.ceil((s1 - s0) / step), cols = 4;
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n, c = curve(s);
    for (let j = 0; j <= cols; j++) {
      const x = xa + ((xb - xa) * j) / cols;
      pos.push(c + x, y, -s); uvs.push(x / uv, s / uv); nor.push(0, 1, 0);
      if (i < n && j < cols) { const a = i * (cols + 1) + j, b = a + cols + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
/** Yol boyunca dikey duvar. */
function wall(s0, s1, x, y0, y1, step = 2) {
  const pos = [], idx = [], uvs = [];
  const n = Math.ceil((s1 - s0) / step);
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n;
    pos.push(curve(s) + x, y0, -s, curve(s) + x, y1, -s); uvs.push(s / 3, y0 / 3, s / 3, y1 / 3);
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;

/** Islak zemin: ıslak lekelerde aynanın görüntüsü karışır. */
function wetMaterial(map, mirror, puddles) {
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.6, metalness: 0.0, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uMirror = { value: mirror.rt.texture };
    sh.uniforms.uMatrix = { value: mirror.matrix };
    sh.uniforms.uPud = { value: puddles };
    sh.uniforms.uTime = mirror.time;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uMatrix; varying vec4 vRef; varying vec3 vW;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvW = (modelMatrix * vec4(transformed,1.)).xyz; vRef = uMatrix * vec4(vW,1.);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uMirror; uniform vec4 uPud[8]; uniform float uTime; varying vec4 vRef; varying vec3 vW;
${NOISE}
float wetness(vec3 p){
  float w = smoothstep(0.50,0.78, vn(p.xz*0.42)+0.35*vn(p.xz*1.7))*0.75;
  for(int i=0;i<8;i++){ if(uPud[i].z<=0.) continue;
    vec2 d = (p.xz - uPud[i].xy)/vec2(uPud[i].w, uPud[i].z);
    w = max(w, 1.-smoothstep(0.7,1.05, length(d)+0.22*(vn(p.xz*2.3)-0.5)));
  }
  return clamp(w,0.,1.);
}`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat wet = wetness(vW); diffuseColor.rgb *= mix(1.0, 0.55, wet); diffuseColor.rgb *= 0.88 + 0.24*vn(vW.xz*0.13);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.72, 0.14, wet);')
      .replace('#include <opaque_fragment>', `
{
  vec2 rip = vec2(vn(vW.xz*3.0+uTime*0.7), vn(vW.xz*3.0-uTime*0.6))-0.5;
  vec2 uvR = vRef.xy/vRef.w + rip*mix(0.03,0.006,wet);
  vec3 ref = texture2D(uMirror, uvR).rgb * vec3(1.02, 1.0, 0.98);
  vec3 V = normalize(cameraPosition - vW);
  float fres = 0.12 + 0.88*pow(1.0-clamp(V.y,0.,1.),3.0);
  float lum = dot(diffuseColor.rgb, vec3(0.33));
  outgoingLight = mix(outgoingLight, ref, clamp((0.06 + wet*0.85) * (fres+0.18) * (1.0-lum*0.4), 0., 0.85));
}
#include <opaque_fragment>`);
  };
  return mat;
}

function water(sky, time) {
  const mat = new THREE.ShaderMaterial({
    fog: false,
    uniforms: { uSky: { value: sky }, uTime: time, uSun: { value: SUN }, uFog: { value: FOG } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: /* glsl */`
uniform sampler2D uSky; uniform float uTime; uniform vec3 uSun, uFog; varying vec3 vW;
${NOISE}
float hgt(vec2 p){ return vn(p*0.55+vec2(uTime*0.35,uTime*0.18))*0.6 + vn(p*1.5-vec2(uTime*0.5,-uTime*0.3))*0.3 + vn(p*4.2+uTime*0.8)*0.1; }
void main(){
  vec2 p = vW.xz; float e = 0.12;
  float h = hgt(p);
  vec3 N = normalize(vec3((h-hgt(p+vec2(e,0.)))*1.6, e*3.0, (h-hgt(p+vec2(0.,e)))*1.6));
  vec3 V = normalize(cameraPosition - vW);
  vec3 R = reflect(-V, N); R.y = abs(R.y);
  float u = atan(R.x, -R.z)/6.2831853 + 0.31;
  float el = asin(clamp(R.y,0.,1.));
  vec3 sky = texture2D(uSky, vec2(u, mix(0.275, 0.995, clamp(el/0.9,0.,1.)))).rgb;
  float f = 0.05 + 0.95*pow(1.-max(dot(N,V),0.),4.);
  vec3 deep = vec3(0.006,0.085,0.19), shallow = vec3(0.02,0.25,0.40);
  sky = mix(sky*vec3(0.62,0.86,1.22), sky, pow(max(dot(R,uSun),0.),6.));
  vec3 col = mix(mix(deep,shallow,h), sky, clamp(f+0.12,0.,1.));
  float sp = pow(max(dot(reflect(-uSun,N),V),0.),90.);
  col += vec3(1.0,0.72,0.36)*sp*1.0;
  float d = length(cameraPosition - vW);
  col = mix(col, uFog, smoothstep(50., 420., d)*0.9);
  gl_FragColor = vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat);
  m.rotation.x = -Math.PI / 2; m.position.set(0, -0.9, -250);
  return m;
}

function skyDome(sky) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSky: { value: sky }, uSun: { value: SUN } },
    vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: /* glsl */`
uniform sampler2D uSky; uniform vec3 uSun; varying vec3 vD;
void main(){
  vec3 d = normalize(vD);
  float u = atan(d.x, -d.z)/6.2831853 + 0.31 + 0.075;
  float el = asin(clamp(d.y,-1.,1.));
  float v = el>0. ? mix(0.262, 0.995, clamp(el/0.85,0.,1.)) : mix(0.262, 0.02, clamp(-el/0.5,0.,1.));
  vec3 c = texture2D(uSky, vec2(u,v)).rgb;
  // Sıcak ışık yalnız güneş yanında; geri kalan gök berrak mavi.
  float warm = pow(max(dot(d,uSun),0.),5.);
  vec3 blue = mix(vec3(0.46,0.66,0.86), vec3(0.09,0.30,0.70), clamp(el/0.7,0.,1.));
  float lum = dot(c, vec3(0.3,0.59,0.11));
  c = mix(mix(c, blue*(0.55+0.85*lum), 0.72), c, warm);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), mat);
  m.renderOrder = -10; m.frustumCulled = false;
  return m;
}

/** Yuvarlak yumuşak ışık damgası (güneş parıltısı, toz, sıçrama). */
export function dotTexture(rgb = '255,255,255') {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${rgb},1)`); grad.addColorStop(0.35, `rgba(${rgb},.55)`); grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const std = (color, rough = 0.75, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });

/** Çizgili bez (yelken ve tente). */
function clothTexture(a, b) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  g.fillStyle = b; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 40, 0, 24, 256);
  g.strokeStyle = 'rgba(90,40,20,.35)'; g.lineWidth = 3; for (let y = 32; y < 256; y += 48) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(128, y + 14, 256, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function tallShip(sailMat) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-9, 0.4); shape.quadraticCurveTo(-8.4, -1.6, -5, -1.8); shape.lineTo(5.5, -1.8); shape.quadraticCurveTo(8.6, -1.2, 10.2, 1.4); shape.lineTo(6, 0.7); shape.lineTo(-6, 0.7); shape.lineTo(-9, 2.0); shape.closePath();
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 3.4, bevelEnabled: true, bevelSize: 0.45, bevelThickness: 0.5, bevelSegments: 2 }), std('#7a4326', 0.55));
  hull.position.z = -1.7; g.add(hull);
  const band = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.22, 4.55), std('#e8b45a', 0.4)); band.position.set(-0.2, 0.2, 0); g.add(band);
  const wood = std('#5d3a22', 0.7);
  for (const [x, h] of [[-3.6, 12], [2.6, 14.5]]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, h, 8), wood); mast.position.set(x, h / 2, 0); g.add(mast);
    for (const [y, w, ht] of [[h * 0.48, 5.4, 3.8], [h * 0.8, 3.8, 2.6]]) {
      const geo = new THREE.PlaneGeometry(w, ht, 10, 6), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos((p.getX(i) / w) * Math.PI) * 0.9 * (1 - 0.4 * (p.getY(i) / ht + 0.5)));
      geo.computeVertexNormals();
      const sail = new THREE.Mesh(geo, sailMat); sail.position.set(x, y, 0.1); g.add(sail);
      const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, w + 0.5, 6), wood); yard.rotation.z = Math.PI / 2; yard.position.set(x, y + ht / 2, 0.1); g.add(yard);
    }
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.6, 4, 1), std('#d8433a', 0.8, { side: THREE.DoubleSide })); flag.position.set(x + 0.7, h + 0.1, 0); g.add(flag);
  }
  const ropeMat = new THREE.LineBasicMaterial({ color: '#4a3524', transparent: true, opacity: 0.8 });
  const pts = [];
  for (const [x, h] of [[-3.6, 12], [2.6, 14.5]]) for (const dx of [-5, -2.5, 2.5, 5]) pts.push(new THREE.Vector3(x, h * 0.96, 0), new THREE.Vector3(x + dx, 0.7, 1.9));
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), ropeMat));
  return g;
}

export function createWorld(renderer, assets, { puddles }) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG, 42, 300);
  const time = { value: 0 };
  scene.add(skyDome(assets.tex.sky));
  const env = assets.tex.sky.clone(); env.mapping = THREE.EquirectangularReflectionMapping; env.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(env).texture; scene.environmentIntensity = 0.38;
  pm.dispose(); env.dispose();

  scene.add(new THREE.HemisphereLight('#a8cdf7', '#5c4a46', 0.95));
  const sun = new THREE.DirectionalLight('#ffd7a2', 3.25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 20, bottom: -14, near: 1, far: 90 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#8db8ff', 0.5); fill.position.set(6, 5, 10); scene.add(fill);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture('255,214,140'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.45 }));
  glow.scale.set(190, 190, 1); scene.add(glow);

  const mirror = { rt: new THREE.WebGLRenderTarget(640, 400, { type: THREE.HalfFloatType }), matrix: new THREE.Matrix4(), cam: new THREE.PerspectiveCamera(), time };

  const pud = Array.from({ length: 8 }, () => new THREE.Vector4());
  puddles.forEach((p, i) => { if (i < 8) pud[i].set(curve(p.s + p.len / 2) + p.x, -(p.s + p.len / 2), p.len / 2 + 0.6, 1.25); });
  const cobble = wetMaterial(assets.tex.cobble, mirror, pud); cobble.color.set('#ece4dc');
  const road = new THREE.Mesh(ribbon(-24, QUAY, -4.4, 15, 0, 3.4), cobble); road.receiveShadow = true; scene.add(road);
  const plankMat = wetMaterial(assets.tex.plank, mirror, pud);
  const pier = new THREE.Mesh(ribbon(QUAY, END, -7.6, 7.6, 0, 4), plankMat); pier.receiveShadow = true; scene.add(pier);
  const roadMeshes = [road, pier];

  const stone = std('#8f8377', 0.85), trim = std('#c9b89c', 0.7, { side: THREE.DoubleSide }), woodDark = std('#6b4229', 0.75);
  const edge = new THREE.Group(); scene.add(edge);
  edge.add(new THREE.Mesh(wall(-24, QUAY, -4.4, -1.4, 0), stone));
  for (const g of [wall(-24, QUAY, -4.15, 0, 0.16), ribbon(-24, QUAY, -4.45, -4.15, 0.16, 3)]) edge.add(new THREE.Mesh(g, trim));
  for (const x of [-7.6, 7.6]) scene.add(new THREE.Mesh(wall(QUAY, END, x, -0.5, 0.06), woodDark));
  const front = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.5, 0.25), woodDark); front.position.set(0, -0.23, -END); scene.add(front);
  for (const x of [-5.9, 5.9]) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 0.25), woodDark); b.position.set(x, -0.23, -QUAY); scene.add(b); }
  {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.2, 1.7, 10), woodDark, 24), m = new THREE.Matrix4();
    let i = 0;
    for (let s = QUAY + 1; s < END; s += 3.8) for (const x of [-7.7, 7.7]) if (i < 24) im.setMatrixAt(i++, m.makeTranslation(x, -0.35, -s));
    im.count = i; im.layers.set(1); scene.add(im);
  }

  const M = assets.models;
  const spots = (from, to, every, x, jitter, rot, y = 0, k = 1) => {
    const out = [];
    for (let s = from; s < to; s += every) { const p = place(s + rnd() * jitter, x, y); out.push([p.x, p.y, p.z, rot + (rnd() - 0.5) * 0.12, k * (0.92 + rnd() * 0.16)]); }
    return out;
  };
  const bins = new Map();
  const H = [M.house1, M.house2, M.house3];
  const houses = [[], [], []];
  for (let s = -10, i = 0; s < 252; i++) {
    const k = i % 3, w = [6.4, 6.0, 9.4][k];
    const p = place(s + w / 2, 11.6 + (i % 2) * 0.5);
    houses[k].push([p.x, 0, p.z, -Math.PI / 2, 1]);
    s += w + 0.15;
  }
  H.forEach((h, k) => { const full = solidModel(h, [11.5, 10.4, 10.8][k]); scatter(bins, 'house', full, houses[k]); scatter(bins, 'far', farHouse(full), houses[k]); });
  // 'left': yolun deniz yanı (gölge düşürür, yansır); 'right': dükkân yanı (gölgesi yoldan uzağa düşer, çizilmez).
  const put = (cls, model, h, list) => scatter(bins, cls, solidModel(model, h), list);
  put('right', M.stall2, 3.0, spots(6, 246, 24, 6.3, 3, -Math.PI / 2));
  put('right', M.stall2, 2.9, spots(18, 246, 24, 6.2, 3, -Math.PI / 2));
  put('right', M.crate, 0.62, [...spots(2, 250, 8.4, 4.55, 2, 0.2), ...spots(3, 250, 16.8, 4.6, 2, -0.3, 0.6)]);
  put('low', M.crate, 0.62, spots(12, 250, 21, -3.75, 3, 0.5));
  put('right', M.fish, 0.5, spots(9, 250, 13, 4.6, 2, 1.3));
  put('right', M.barrel, 0.9, spots(5, 252, 19, 4.75, 4, 0));
  put('low', M.barrel, 0.9, spots(16, 252, 38, -3.7, 4, 0));
  put('right', M.planter, 0.75, spots(15, 248, 24, 8.3, 2, -Math.PI / 2));
  put('low', M.bollard, 0.7, spots(0, QUAY, 7, -3.9, 0, 0));
  put('low', M.rope, 0.28, spots(4, 250, 21, -3.55, 5, 0));
  put('left', M.lamp, 3.7, spots(9, 256, 22, -3.9, 0, Math.PI / 2));
  // Dolu tezgâh kasaları ve balkon çiçekleri: az köşeli toplar, dilimlere işlenir.
  const ball = new THREE.IcosahedronGeometry(1, 0), tint = (c) => new THREE.MeshStandardMaterial({ color: c });
  const dab = (geo, color, x, y, z, k = 1) => solidGeo(new THREE.Mesh(geo, tint(color)), new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(k, k, k)));
  const heap = (color) => {
    const list = [];
    for (let i = 0; i < 16; i++) { const layer = i < 9 ? 0 : i < 13 ? 1 : 2, n = i - [0, 9, 13][layer], w = [3, 2, 2][layer]; list.push(dab(ball, color, ((n % w) - (w - 1) / 2) * 0.2, 0.64 + layer * 0.13, (Math.floor(n / w) - (layer ? 0.5 : 1)) * 0.2, 0.11)); }
    return mergeGeometries([solidModel(M.crate, 0.62), ...list]);
  };
  ['#f08a1d', '#d92d25', '#8cbf3a', '#f3c322'].forEach((c, i) => scatter(bins, 'right', heap(c), spots(7 + i * 12, 246, 48, 5.25, 1.5, -0.2 + i * 0.1)));
  const flowerBox = (c) => mergeGeometries([
    solidGeo(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.3), tint('#8a4a2c')), new THREE.Matrix4()),
    ...[-0.45, -0.22, 0, 0.22, 0.45].flatMap((x, i) => [dab(ball, '#3f8a36', x, 0.17, 0, 0.14), dab(ball, i % 2 ? '#fff1d6' : c, x + 0.05, 0.28, 0.08, 0.085)]),
  ]);
  const boxes = ['#e23d6b', '#e8493f', '#f5a623'].map(flowerBox);
  H.forEach((h, k) => {
    const full = solidModel(h, [11.5, 10.4, 10.8][k]); full.computeBoundingBox();
    const front = full.boundingBox.max.z;
    houses[k].forEach(([x, , z], i) => {
      const at = [[-1.5, 4.25], [1.5, 7.05]];
      at.forEach(([dz, y], n) => scatter(bins, 'house', boxes[(i + n + k) % 3], [[x - front - 0.02, y, z + dz, -Math.PI / 2, 1]]));
    });
  });
  // Pazar halkı ve saksıda meyve ağaçları: yolun dükkân yanında, şeritlerin dışında.
  const folk = [['man', 2.3, 0.4], ['shopper', 2.2, 1.3], ['villager', 2.3, 2.1]].map(([n, h, t]) => solidModel(posed(M[n], assets.clips[n], t), h));
  const near = [];   // [nesne, yol yeri, görünme uzaklığı]
  for (let s = 37, i = 1; s < 250; s += 24, i++) {
    const m = new THREE.Mesh(folk[i % 3], SOLID); m.position.copy(place(s, 5.35 + (i % 2) * 0.35)); m.rotation.y = -Math.PI / 2 + [0.5, -0.6, 0.15][i % 3]; m.layers.set(1);
    scene.add(m); near.push([m, s, 32]);
  }
  for (let s = 1, i = 0; s < 250; s += 24, i++) {
    const t = M[i % 2 ? 'elma' : 'portakal'].clone(true), box = new THREE.Box3().setFromObject(t), k = 2.9 / (box.max.y - box.min.y);
    const g = new THREE.Group(); t.scale.setScalar(k); t.position.y = 0.45 - box.min.y * k; g.add(t);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.55, 10), tint('#b5603c')); pot.position.y = 0.27; g.add(pot);
    g.position.copy(place(s, 8.6)); g.rotation.y = i * 1.9; g.traverse((n) => n.layers.set(1)); scene.add(g); near.push([g, s, 30]);
  }
  // Satıcı el sallayıp seslenir, iki alışverişçi tezgâhların önünde yürür (iskeletli, her biri tek çizim).
  const alive = [['man', 2.3, 14, 5.35, 'Idle', 0], ['shopper', 2.2, 20, 5.45, 'Walk', 1], ['villager', 2.3, 30, 5.7, 'Walk', -1]]
    .map(([n, h, s, x, clip, dir]) => person(M[n], assets.clips[n], { h, s, x, clip, dir }));
  for (const a of alive) { scene.add(a.root); scene.add(a.shadow); }
  const slices = [...bins].map(([key, list]) => {
    const [cls, k] = key.split(':');
    const m = new THREE.Mesh(mergeGeometries(list), SOLID); m.receiveShadow = cls !== 'far'; m.castShadow = cls === 'left' || cls === 'low';
    if (cls !== 'far' && cls !== 'left') m.layers.set(1);
    scene.add(m);
    m.userData.src = 'slice:' + key;
    return { m, cls, from: k * SLICE };
  });
  {
    const ropes = [];
    for (let s = 0; s < QUAY - 7; s += 7) {
      const a = place(s, -3.9, 0.52), b = place(s + 7, -3.9, 0.52), mid = a.clone().lerp(b, 0.5); mid.y = 0.22;
      ropes.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 10, 0.035, 5));
    }
    const fence = new THREE.Mesh(mergeGeometries(ropes), std('#c9a46a', 0.9)); fence.layers.set(1); scene.add(fence);
  }
  {
    const colors = ['#e8493f', '#f5c344', '#2f9e8f', '#fff1d6', '#3f77c9'].map((c) => new THREE.Color(c));
    const pos = [], col = [], line = [];
    for (let s = 12; s < 250; s += 17) {
      const a = place(s, -3.9, 4.6), b = place(s + 4, 8.4, 6.2), mid = a.clone().lerp(b, 0.5); mid.y -= 0.9;
      const c = new THREE.QuadraticBezierCurve3(a, mid, b);
      for (let i = 0; i < 22; i++) {
        const p = c.getPoint(i / 22), q = c.getPoint((i + 0.62) / 22), m = p.clone().lerp(q, 0.5);
        m.y -= 0.42; const k = colors[i % colors.length];
        pos.push(p.x, p.y, p.z, q.x, q.y, q.z, m.x, m.y, m.z);
        for (let v = 0; v < 3; v++) col.push(k.r, k.g, k.b);
      }
      const pts = c.getPoints(20); for (let i = 0; i < pts.length - 1; i++) line.push(pts[i], pts[i + 1]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, emissive: '#3a2418' })));
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(line), new THREE.LineBasicMaterial({ color: '#5a4332' })));
  }
  {
    const stripe = (a) => new THREE.MeshStandardMaterial({ map: clothTexture(a, '#fff2da'), side: THREE.DoubleSide, roughness: 0.85 });
    const mats = [stripe('#d9483b'), stripe('#1f8f86'), stripe('#e39a2d')], cloth = [[], [], []];
    for (let s = 10, i = 0; s < 246; s += 12.5, i++) {
      const geo = new THREE.PlaneGeometry(4.6, 2.2, 12, 4), p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) if (p.getY(k) < -1) p.setZ(k, 0.09 * Math.abs(Math.sin(p.getX(k) * 5.5)));
      const a = new THREE.Mesh(geo, mats[i % 3]);
      a.position.copy(place(s, 8.1, 3.75)); a.rotation.set(0, -Math.PI / 2, 0); a.rotateX(-1.08); a.updateMatrix(); cloth[i % 3].push(geo.applyMatrix4(a.matrix));
    }
    cloth.forEach((list, i) => { const m = new THREE.Mesh(mergeGeometries(list), mats[i]); m.layers.set(1); scene.add(m); });
  }
  const sea = water(assets.tex.sky, time); sea.layers.set(1); scene.add(sea);
  const bob = [];
  const sails = new THREE.MeshStandardMaterial({ map: clothTexture('#f4e3c2', '#e0663f'), side: THREE.DoubleSide, roughness: 0.9, emissive: '#3a2010' });
  for (const [s, x, r, k] of [[34, -19, 1.35, 1], [128, -22, 1.75, 0.95], [226, -24, 1.4, 0.9]]) {
    const ship = bake(tallShip(sails), { cast: false });
    const cloths = ship.children.filter((o) => o.material?.map), merged = new THREE.Mesh(mergeGeometries(cloths.map((o) => { o.updateMatrix(); return o.geometry.applyMatrix4(o.matrix); })), sails);
    for (const o of cloths) o.removeFromParent();
    ship.add(merged); ship.position.copy(place(s, x, 0.1)); ship.rotation.y = r; ship.scale.setScalar(k); scene.add(ship); bob.push({ o: ship, a: 0.12, f: 0.7, p: s, y: 0.1 });
  }
  const fit = (model, h) => { const o = model.clone(true); const box = new THREE.Box3().setFromObject(o); const k = h / (box.max.y - box.min.y); o.scale.setScalar(k); o.userData.base = -box.min.y * k; return o; };
  for (const [model, h, s, x, r] of [[M.caique, 3.2, 62, -9, 0.4], [M.sailboat, 6.5, 92, -13, 1.2], [M.longboat, 2.2, 148, -8.5, 1.9], [M.caique, 3.2, 196, -10, -0.3], [M.sailboat, 6.5, 248, -16, 0.5], [M.caique, 3.2, 8, -11, 2.6], [M.sailboat, 7.5, 304, -20, -0.9], [M.sailboat, 7, 322, 16, 0.9], [M.caique, 3.5, 300, 22, -0.6]]) {
    const o = new THREE.Group().add(bake(fit(model, h), { cast: false })); o.position.copy(place(s, x, -0.9 - 0.15)); o.children[0].position.y = fit(model, h).userData.base; o.rotation.y = r; o.traverse((n) => n.layers.set(1)); scene.add(o);
    bob.push({ o, a: 0.07, f: 1.2, p: s, y: o.position.y });
  }
  { const o = bake(fit(M.crane, 7.5), { cast: false }); o.position.copy(place(150, 8.5, o.userData.base)); o.rotation.y = -Math.PI / 2; o.traverse((n) => n.layers.set(1)); scene.add(o); bob.push({ o, a: 0, f: 0, p: 150, y: o.position.y }); }
  {
    const o = bake(fit(M.light, 40), { cast: false }); o.traverse((n) => n.layers.set(1));
    const beam = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture('255,236,170'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
    beam.position.set(-24, 33, -344); beam.scale.setScalar(16); beam.layers.set(1); scene.add(beam); o.position.set(-24, -1.4 + o.userData.base, -345); scene.add(o);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(13, 1), std('#8a7566', 0.95, { flatShading: true })); rock.scale.set(1.5, 0.28, 1); rock.position.set(-24, -1.6, -345); scene.add(rock);
  }
  {
    const hill = std('#7f9a74', 1), hill2 = std('#9a9a86', 1);
    for (const [x, z, r, h, m] of [[95, -430, 80, 38, hill], [200, -380, 110, 46, hill2], [40, -520, 70, 24, hill2], [-230, -560, 120, 30, hill2], [150, -220, 60, 22, hill], [150, -60, 70, 24, hill2]]) {
      const geo = mergeVertices(new THREE.IcosahedronGeometry(r, 2)), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const n = 1 + (Math.sin(p.getX(i) * 0.11) + Math.sin(p.getZ(i) * 0.17)) * 0.08; p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); }
      geo.computeVertexNormals();
      const o = new THREE.Mesh(geo, m); o.scale.y = h / r; o.position.set(x, -2, z); o.layers.set(1); scene.add(o);
    }
    const walls = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std('#ffffff', 0.9), 90), roofs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 0.6, 4), std('#b95b3c', 0.8), 90);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
    const tint = ['#f1d3a8', '#e9a77c', '#f4e6cd', '#c8d6cf', '#dc8f6e'];
    for (let i = 0; i < 90; i++) {
      const x = 22 + rnd() * 70, z = -330 - rnd() * 60, w = 3 + rnd() * 3, h = 3 + rnd() * 4, y = Math.max(0, (x - 20) * 0.16 + rnd() * 3);
      walls.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y + h / 2, z), q.identity(), new THREE.Vector3(w, h, w)));
      walls.setColorAt(i, c.set(tint[i % 5]));
      roofs.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y + h + w * 0.25, z), q.setFromAxisAngle(up, Math.PI / 4), new THREE.Vector3(w, w * 0.9, w)));
    }
    walls.layers.set(1); roofs.layers.set(1); scene.add(walls, roofs);
  }
  {
    const o = fit(M.gull, 0.75);
    for (const [s, x] of [[30, -3.9], [79, -3.9], [QUAY + 2, -7.7], [END - 3, 7.7]]) {
      const g = o.clone(true); g.position.copy(place(s, x, (s > 250 ? 0.5 : 0.7) + o.userData.base)); g.rotation.y = s > 250 ? 1 : 2.3; g.traverse((n) => n.layers.set(1)); scene.add(g); bob.push({ o: g, a: 0, f: 0, p: s, y: g.position.y, near: 70 });
    }
  }
  const motes = (() => {
    const n = 260, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) pos.set([(rnd() - 0.5) * 22, rnd() * 7, -rnd() * 44], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTexture('255,228,170'), size: 0.09, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false; p.layers.set(1); scene.add(p);
    return p;
  })();

  function update(t, focus) {
    time.value = t;
    sun.position.copy(focus).addScaledVector(SUN, 40); sun.target.position.copy(focus);
    glow.position.copy(focus).addScaledVector(SUN, 520);
    // Uzaktaki dilimler ve tekneler çizilmez; uzak evler kutuya döner.
    const at = -focus.z;
    for (const { m, cls, from } of slices) {
      const ahead = from - at, behind = at - (from + SLICE), near = ahead < 39 && behind < 10;
      if (cls === 'house') m.visible = near;
      else if (cls === 'far') { m.visible = behind < 10; m.layers.set(near ? 2 : 0); }
      else { m.visible = ahead < 36 && behind < 8; if (cls === 'left' || cls === 'low') m.castShadow = ahead < 12; }
    }
    for (const [o, s, far] of near) o.visible = s - at < far && at - s < 6;
    for (const b of bob) b.o.visible = Math.abs(b.p - at) < (b.near ?? 130) || b.p > 250 && at > 200;
    for (const b of bob) { b.o.position.y = b.y + Math.sin(t * b.f + b.p) * b.a; b.o.rotation.z = Math.sin(t * b.f * 0.8 + b.p) * 0.015; }
    const dt = Math.min(0.05, Math.max(0, t - (update.last ?? t))); update.last = t;
    for (const a of alive) a.step(dt, t, at);
    motes.position.set(focus.x, 0, focus.z + 6 + ((t * 0.4) % 2));
  }

  /** Ayna görüntüsü: kamera zemine (y = 0) göre yansıtılır. */
  const dir = new THREE.Vector3(), up = new THREE.Vector3();
  mirror.cam.layers.enable(2); // yalnız yansımada: yakın evlerin kutu hali
  function reflect(camera) {
    const m = mirror.cam;
    camera.getWorldDirection(dir); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    m.position.set(camera.position.x, -camera.position.y, camera.position.z);
    m.up.set(up.x, -up.y, up.z);
    m.lookAt(m.position.x + dir.x, m.position.y - dir.y, m.position.z + dir.z);
    m.projectionMatrix.copy(camera.projectionMatrix); m.updateMatrixWorld();
    mirror.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    for (const r of roadMeshes) r.visible = false;
    renderer.setRenderTarget(mirror.rt);
    renderer.clear();
    renderer.render(scene, m);
    renderer.setRenderTarget(null);
    for (const r of roadMeshes) r.visible = true;
  }
  return { scene, sun, update, reflect, mirror, vendor: alive[0] };
}
