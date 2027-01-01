// Boğaz: gök, deniz, iki yaka, köprü, evler, selviler, vapurlar, koyunlar, bulutlar ve yüksekten görünen harita.
// Yalnız görünüm; arazi yüksekliği ucus.js'teki aynı işlevden okunur.
import * as THREE from './assets/three/three.module.js';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';
import { drawLand } from './kure.js';

const U = window.UCUS;
const rnd = (() => { let a = 20260108; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
export const SUN = new THREE.Vector3(0.62, 0.42, 0.55).normalize();
export const HAZE = new THREE.Color('#e9c7a4');
const STORM = new THREE.Color('#3a4459');
const POLY = {
  galata: 'galata-tower-istanbul-66f476', sofya: 'hagia-sophia-istanbul-d04051', yali: 'istanbul-ottoman-timber-house-dff930',
  apartman: 'istanbul-apartman-flats-dad46e', firin: 'istanbul-corner-apartman-with-20a8d3', cami: 'istanbul-neighbourhood-mosque-d9766c',
  vapur: 'istanbul-bosphorus-vapur-916a9c', yelkenli: 'sailboat-3ee283', koyun: 'field-sheep-6e8829',
  sandik: 'cargo-crate-9afc44', sandik2: 'timber-crate-ba0739',
};

export async function loadAll(progress) {
  const gl = new GLTFLoader(), tl = new THREE.TextureLoader(), out = { models: {}, tex: {}, tree: null };
  let done = 0; const total = Object.keys(POLY).length + 4;
  const tick = () => progress(8 + (72 * ++done) / total);
  const tex = async (url, repeat) => {
    const t = await tl.loadAsync(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  await Promise.all([
    ...Object.entries(POLY).map(async ([k, id]) => { out.models[k] = (await gl.loadAsync(`assets/polyfork/${id}.glb`)).scene; tick(); }),
    ...['sky', 'meadow', 'rock'].map(async (n) => { out.tex[n] = await tex(`assets/img/${n}.webp`, n !== 'sky'); tick(); }),
    loadTree('selvi').then((t) => { out.tree = t; tick(); }),
  ]);
  return out;
}

// .agac dosyası (SamG-Coder/ProcThreeTree, MIT; lisans THIRD_PARTY/procthreetree-LICENSE).
async function loadTree(ad) {
  const tex = (k) => new THREE.TextureLoader().loadAsync(`assets/trees/${ad}-${k}.webp`).then((x) => { x.colorSpace = THREE.SRGBColorSpace; x.flipY = false; x.wrapS = x.wrapT = THREE.RepeatWrapping; return x; });
  const [buf, leafTex, barkTex] = await Promise.all([fetch(`assets/trees/${ad}.agac`).then((r) => r.arrayBuffer()), tex('yaprak'), tex('kabuk')]);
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

/** Modeli malzeme başına tek geometriye indirir; taban y=0, ortalanmış, istenen yükseklikte. */
export function flatten(model, height) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3()), k = height / size.y;
  const M = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-mid.x, -box.min.y, -mid.z));
  const groups = new Map();
  model.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(M);
    if (!groups.has(o.material.uuid)) groups.set(o.material.uuid, { mat: o.material, list: [] });
    groups.get(o.material.uuid).list.push(g.index ? g.toNonIndexed() : g);
  });
  return [...groups.values()].map(({ mat, list }) => {
    const common = Object.keys(list[0].attributes).filter((a) => list.every((g) => g.attributes[a]));
    for (const g of list) for (const a of Object.keys(g.attributes)) if (!common.includes(a)) g.deleteAttribute(a);
    return { geo: mergeGeometries(list), mat };
  });
}
const Y = new THREE.Vector3(0, 1, 0);
/** spots: [x, y, z, dönüş, ölçek]; uzun vadide yalnız görünen dilimler çizilsin diye 500 m'lik parçalar. */
function scatter(scene, parts, spots, { shadow = false, tint = null } = {}) {
  const q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), m = new THREE.Matrix4(), slices = new Map();
  for (const sp of spots) { const key = Math.floor((sp[2] + 400) / 1000); if (!slices.has(key)) slices.set(key, []); slices.get(key).push(sp); }
  for (const part of parts) for (const list of slices.values()) {
    const im = new THREE.InstancedMesh(part.geo, part.mat, list.length);
    list.forEach(([x, y, z, r = 0, k = 1], i) => im.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromAxisAngle(Y, r), s.set(k, k, k))));
    if (tint) list.forEach((sp, i) => im.setColorAt(i, new THREE.Color(tint[Math.abs(Math.floor(sp[0] * 7 + sp[2] * 3)) % tint.length])));
    im.castShadow = shadow; im.receiveShadow = false; im.computeBoundingSphere(); scene.add(im);
  }
}

const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;

function skyDome(tex) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(6000, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uMap: { value: tex }, uLand: { value: 0 }, uHaze: { value: HAZE }, uStorm: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }',
    // Alçakta ufkun altındaki bulut denizi yerine ufuk pusu görünür.
    fragmentShader: `uniform sampler2D uMap; uniform float uLand; uniform float uStorm; uniform vec3 uHaze; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float u = atan(d.x, d.z)/6.2831853 + 0.08; float v = asin(clamp(d.y,-1.,1.))/3.1415926 + 0.5;
        v = mix(v, max(v, 0.505 + max(d.y,0.)*0.1), uLand * (1.0 - smoothstep(0.0, 0.25, d.y)));
        vec3 c = texture2D(uMap, vec2(u, v - uLand*0.125*(1.0-smoothstep(0.1,0.5,d.y))*0.0)).rgb;
        c = mix(c, uHaze, uLand * (1.0 - smoothstep(-0.02, 0.1, d.y)));
        c = mix(c, vec3(0.07,0.10,0.17) + c*0.16, uStorm);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = -10;
  return m;
}

function water(time) {
  const g = new THREE.PlaneGeometry(2400, 4800, 64, 128); g.rotateX(-Math.PI / 2); g.translate(0, 0, 1500);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uSun: { value: SUN }, uHaze: { value: HAZE } }]),
    vertexShader: `uniform float uTime; varying vec3 vW; varying vec3 vN;
      #include <fog_pars_vertex>
      void wave(vec2 dir, float len, float amp, vec3 p, inout float y, inout vec2 slope){ float k=6.2831853/len; float f=k*dot(dir,p.xz)-uTime*sqrt(9.8*k); y+=amp*sin(f); slope+=dir*(k*amp*cos(f)); }
      void main(){ vec3 p = position; float y=0.; vec2 s=vec2(0.);
        wave(normalize(vec2(1.,.4)),62.,.7,p,y,s); wave(normalize(vec2(-.3,1.)),41.,.45,p,y,s); wave(normalize(vec2(.7,-.8)),27.,.28,p,y,s);
        p.y += y - 1.2; vN = normalize(vec3(-s.x,1.,-s.y)); vW = (modelMatrix*vec4(p,1.)).xyz;
        vec4 mvPosition = viewMatrix*vec4(vW,1.); gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uTime; uniform vec3 uSun; uniform vec3 uHaze; varying vec3 vW; varying vec3 vN;
      #include <fog_pars_fragment>
      ${NOISE}
      void main(){
        vec2 q = vW.xz*0.11; vec2 rip = vec2(vn(q+uTime*0.5)-vn(q*1.9-uTime*0.4), vn(q.yx-uTime*0.45)-vn(q*2.3+uTime*0.6));
        vec3 n = normalize(vN + vec3(rip.x,0.,rip.y)*0.35);
        vec3 V = normalize(cameraPosition - vW); float fres = pow(1.0-clamp(dot(n,V),0.,1.),3.0);
        vec3 deep = vec3(0.012,0.12,0.18), shallow = vec3(0.03,0.27,0.31);
        vec3 c = mix(deep, shallow, vn(vW.xz*0.006)*0.8 + fres*0.5);
        vec3 sky = mix(vec3(0.16,0.35,0.62), uHaze, pow(1.0-max(reflect(-V,n).y,0.),3.0));
        c = mix(c, sky, clamp(fres*0.9+0.08,0.,1.));
        float spec = pow(max(dot(reflect(-uSun,n),V),0.),180.0); c += vec3(1.6,1.1,0.6)*spec;
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }));
}

/** Mahalle evi: gövde ve kırma çatı tek ağda; pencereleri akşam ışığıyla yanar. Renk örnek başına verilir. */
function simpleHouse() {
  const draw = (lit) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = lit ? '#000000' : '#ffffff'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const on = (i * 5 + j * 3) % 4 !== 1;
      if (!lit) { x.fillStyle = '#e9e2d4'; x.fillRect(13 + i * 40, 12 + j * 40, 24, 28); }
      x.fillStyle = lit ? (on ? '#ffc861' : '#000000') : '#2b3d50'; x.fillRect(16 + i * 40, 15 + j * 40, 18, 22);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const paint = (geo, color) => { const g = geo.index ? geo.toNonIndexed() : geo, col = new THREE.Color(color), n = g.attributes.position.count, a = []; for (let i = 0; i < n; i++) a.push(col.r, col.g, col.b); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); g.clearGroups(); return g; };
  const body = paint(new THREE.BoxGeometry(11, 13, 14), '#ffffff'); body.translate(0, 6.5, 0);
  const roof = new THREE.ConeGeometry(1, 1, 4, 1, true).toNonIndexed(); roof.rotateY(Math.PI / 4); roof.scale(8.8, 5, 11); roof.translate(0, 15.4, 0);
  { const uv = roof.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.01, 0.01); }
  const roofC = paint(roof, '#8d5440');
  return { geo: mergeGeometries([body, roofC]), mat: new THREE.MeshLambertMaterial({ vertexColors: true, map: draw(false), color: '#f2ece2', emissive: '#ffffff', emissiveMap: draw(true), emissiveIntensity: 0.85 }) };
}

/** ProcThreeTree selvisinin uzak kopyası: ağaç bir kez resme çizilir, uzakta iki çapraz kart olur. */
function farTree(renderer, tree, leafM, barkM) {
  const scene = new THREE.Scene();
  const g = new THREE.Group(); g.add(new THREE.Mesh(tree.leaf, leafM), new THREE.Mesh(tree.bark, barkM)); scene.add(g);
  scene.add(new THREE.HemisphereLight('#dcebff', '#55603a', 2.2)); const sun = new THREE.DirectionalLight('#ffd7a0', 2); sun.position.set(2, 2, 3); scene.add(sun);
  const box = new THREE.Box3().setFromObject(g), h = box.max.y - box.min.y, w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z);
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 100); cam.position.set(0, box.min.y + h / 2, 30); cam.lookAt(0, box.min.y + h / 2, 0);
  const rt = new THREE.WebGLRenderTarget(96, 256); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const clear = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
  renderer.setClearColor('#3d5a2c', 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.setClearColor(clear, alpha);
  const a = new THREE.PlaneGeometry(w, h); a.translate(0, h / 2 + box.min.y, 0); const b = a.clone().rotateY(Math.PI / 2);
  return { geo: mergeGeometries([a, b]), mat: new THREE.MeshBasicMaterial({ map: rt.texture, alphaTest: 0.35, side: THREE.DoubleSide, color: '#d9dcc8' }) };
}

/** İki yakanın arazisi: kıyıya sık, uzağa seyrek örgü. */
function terrain(tex) {
  const xs = [], zs = [];
  for (let z = -500; z <= 3600; z += 18) zs.push(z);
  const off = [];
  for (let d = -4; d < 70; d += 5) off.push(d);
  for (let d = 72; d < 200; d += 14) off.push(d);
  for (let d = 205; d < 520; d += 30) off.push(d);
  for (let d = 540; d <= 900; d += 90) off.push(d);
  off.push(1200, 1700, 2600);
  const meshes = [];
  const rockM = new THREE.MeshStandardMaterial({ map: tex.meadow, roughness: 0.92, vertexColors: true });
  rockM.onBeforeCompile = (sh) => {
    sh.uniforms.uRock = { value: tex.rock };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRock; varying float vRock; varying vec3 vWp;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvRock = aRock; vWp = (modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRock; varying float vRock; varying vec3 vWp;')
      .replace('#include <map_fragment>', `
        vec3 grass = texture2D(map, vWp.xz/14.0).rgb * mix(0.75, 1.25, texture2D(map, vWp.xz/190.0).g*2.0);
        vec3 rock = mix(texture2D(uRock, vec2(vWp.z + vWp.x*0.6, vWp.y*1.2)/150.0).rgb, texture2D(uRock, vWp.xz/113.0).rgb, 0.45) * 1.08;
        diffuseColor.rgb *= mix(grass, rock, clamp(vRock,0.,1.));`);
  };
  for (const side of [1, -1]) {
    // Parçalara bölünür: arkada kalanlar çizilmez.
    for (let a = 0; a < zs.length - 1; a += 38) {
      const rows = zs.slice(a, a + 39), pos = [], uv = [], col = [], rock = [], idx = [];
      for (const z of rows) for (const d of off) {
        const x = U.centre(z) + side * (U.half(z) + d), h = d < 0 ? -6 : U.ground(x, z);
        pos.push(x, h, z); uv.push(x / 14, z / 14);
        const slope = Math.abs(U.ground(x + side * 8, z) - U.ground(x - side * 8, z)) / 16;
        const r = d < 0 ? 1 : Math.max(Math.min(0.75, (slope - 0.85) * 2), d < 5 ? 0.75 : 0);
        rock.push(r);
        const shade = 0.82 + 0.3 * Math.min(1, h / 190);
        // Koruluk lekeleri ve açık çayırlar: yamaç tek renk halı gibi görünmesin.
        const wood = Math.max(0, Math.min(1, (Math.sin(x / 61 + Math.sin(z / 47) * 2.2) * Math.sin(z / 83 + x / 139) - 0.12) * 2.4)) * (d > 30 ? 1 : 0);
        const dry = Math.max(0, Math.sin(x / 173 - z / 119)) * 0.22;
        const quay = d >= 0 && d < 8;
        col.push(quay ? 1.25 : shade * (1 + dry) * (1 - 0.5 * wood), quay ? 1.15 : shade * (1 - 0.32 * wood), quay ? 1.35 : shade * 0.9 * (1 - 0.3 * wood));
      }
      const n = off.length;
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
        const p = i * n + j, q = p + n;
        if (side > 0) idx.push(p, q, p + 1, p + 1, q, q + 1); else idx.push(p, p + 1, q, p + 1, q + 1, q);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aRock', new THREE.Float32BufferAttribute(rock, 1));
      g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, rockM); m.receiveShadow = true; meshes.push(m);
    }
  }
  return meshes;
}

/** Uzaktaki dağlar: ufku kapatan iki sıra silüet. */
function ridges() {
  const g = new THREE.Group();
  [[1900, 300, '#3f6a52', 0], [2900, 520, '#5d7888', 2.4]].forEach(([r, h, color, ph]) => {
    const pos = [], idx = [], n = 140;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, top = h * (0.35 + 0.35 * Math.abs(Math.sin(a * 5 + ph)) + 0.3 * Math.abs(Math.sin(a * 13 + ph * 3)));
      const north = Math.max(0, Math.cos(a)); // kuzeyde Karadeniz: ufuk açık
      pos.push(Math.sin(a) * r, -10, 1500 + Math.cos(a) * r * 1.5, Math.sin(a) * r, top * (1 - north ** 8), 1500 + Math.cos(a) * r * 1.5);
      if (i < n) { const p = i * 2; idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
  });
  return g;
}

/** İki yakada kıyı yolu. */
function roads() {
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: '#8d8a86' });
  for (const side of [1, -1]) {
    const pos = [], idx = [];
    let n = 0;
    for (let z = -400; z <= 3500; z += 20, n++) {
      for (const d of [9, 15]) { const x = U.centre(z) + side * (U.half(z) + d); pos.push(x, U.ground(x, z) + 0.9, z); }
      if (n) { const p = (n - 1) * 2; if (side > 0) idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); else idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, mat));
  }
  return g;
}

function bridge() {
  const g = new THREE.Group(), z = U.BRIDGE.z, c = U.centre(z), h = U.half(z), y = U.BRIDGE.y, top = U.BRIDGE.tower;
  const steel = new THREE.MeshStandardMaterial({ color: '#c9d2d8', metalness: 0.5, roughness: 0.45 }), road = new THREE.MeshStandardMaterial({ color: '#454b52', roughness: 0.9 }), cable = new THREE.LineBasicMaterial({ color: '#dfe6ea' });
  const solid = new Map(); // malzeme başına tek ağ
  const add = (geo, m, x, yy, zz) => { geo.translate(x, yy, zz); if (!solid.has(m)) solid.set(m, []); solid.get(m).push(geo); };
  add(new THREE.BoxGeometry((h + 150) * 2, 4, 20), road, c, y, z);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry((h + 150) * 2, 2.4, 1.2), steel, c, y + 2.6, z + s * 10);
  for (const s of [-1, 1]) {
    const x = c + s * h;
    for (const dz of [-11, 11]) add(new THREE.BoxGeometry(7, top + 6, 5), steel, x, (top - 6) / 2, z + dz);
    for (const yy of [y - 8, top * 0.72, top - 4]) add(new THREE.BoxGeometry(6, 6, 20), steel, x, yy, z);
  }
  const pts = [], at = (x) => { const u = (x - c) / h; return Math.abs(u) <= 1 ? y + 8 + (top - y - 8) * u * u : top - (top - y) * Math.min(1, (Math.abs(u) - 1) * h / 150); };
  for (const dz of [-10, 10]) {
    for (let x = c - h - 150; x < c + h + 150; x += 12) pts.push(x, at(x), z + dz, x + 12, at(x + 12), z + dz);
    for (let x = c - h + 12; x < c + h; x += 16) pts.push(x, at(x), z + dz, x, y + 2, z + dz);
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.add(new THREE.LineSegments(lg, cable));
  for (const [mat, list] of solid) g.add(new THREE.Mesh(mergeGeometries(list), mat));
  const cars = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 2.2, 2.6), new THREE.MeshStandardMaterial({ roughness: 0.4 }), 16);
  for (let i = 0; i < 16; i++) cars.setColorAt(i, new THREE.Color(['#e8e4da', '#3a78b5', '#e0a72e', '#5a5f66'][i % 4]));
  g.add(cars);
  const m = new THREE.Matrix4();
  return { group: g, drive(time) { for (let i = 0; i < 16; i++) { const dir = i % 2 ? 1 : -1, x = c + dir * (((time * 14 + i * 47) % ((h + 140) * 2)) - h - 140); cars.setMatrixAt(i, m.makeTranslation(x, y + 3.2, z + dir * 4.5)); } cars.instanceMatrix.needsUpdate = true; } };
}

function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 7, r = rnd() * 66, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r * 0.55, s = 26 + rnd() * 34;
    const g = x.createRadialGradient(px, py, 0, px, py, s); g.addColorStop(0, 'rgba(255,246,236,.5)'); g.addColorStop(1, 'rgba(255,240,228,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function glowTexture(rgb = '255,240,180') {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.35, `rgba(${rgb},.5)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/** Yüksekten görünen gerçek harita: seçilen noktanın çevresi (yalnız kıyılar). Üstü kuzey, sağı doğu. */
function highMap() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1280;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false }));
  mesh.rotation.set(-Math.PI / 2, 0, Math.PI); mesh.renderOrder = -5;
  let key = '';
  return {
    mesh,
    draw(lon, lat, nearTr) {
      const k = `${lon},${lat},${nearTr}`; if (k === key) return; key = k;
      const x = c.getContext('2d'), H = window.HARITA;
      const [lon0, lat0, halfLon] = nearTr ? [34, 39, 13] : [lon, lat, 30];
      const kx = Math.cos((lat0 * Math.PI) / 180), halfLat = (halfLon * kx * c.height) / c.width;
      const px = (l) => ((l - lon0) / (2 * halfLon) + 0.5) * c.width, py = (l) => (0.5 - (l - lat0) / (2 * halfLat)) * c.height;
      x.fillStyle = '#1f6f9e'; x.fillRect(0, 0, c.width, c.height);
      const g = x.createLinearGradient(0, py(lat0 + halfLat), 0, py(lat0 - halfLat));
      const colour = (l) => (Math.abs(l) > 66 ? '#dfe8e6' : Math.abs(l) > 48 ? '#6f9a58' : Math.abs(l) > 34 ? '#93a35c' : Math.abs(l) > 16 ? '#c9a566' : '#4f8c45');
      for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, colour(lat0 + halfLat - (2 * halfLat * i) / 8));
      x.fillStyle = '#6fb2c9';
      const data = nearTr ? H.near.map((r) => r.map((v) => v / 10)) : H.world;
      for (const shift of [-360, 0, 360]) {
        const pxs = (l) => px(l + shift);
        // Sığ su halkası, sonra kara.
        drawLand(x, data, pxs, py, 'rgba(0,0,0,0)', 'rgba(140,210,225,.55)', nearTr ? 18 : 12);
        drawLand(x, data, pxs, py, g, '#f6ead0', 4);
      }
      // Yeryüzü dokusu: ince benekler.
      let a = 7; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 5200; i++) { const s = 2 + r() * 9; x.fillStyle = r() > 0.5 ? 'rgba(60,50,20,.07)' : 'rgba(255,250,220,.07)'; x.beginPath(); x.arc(r() * c.width, r() * c.height, s, 0, 7); x.fill(); }
      // Kenarlar bulut beyazına erir.
      x.globalCompositeOperation = 'destination-out';
      for (const [x0, y0, x1, y1] of [[0, 0, 0, 240], [0, c.height, 0, c.height - 240], [0, 0, 300, 0], [c.width, 0, c.width - 300, 0]]) {
        const v = x.createLinearGradient(x0, y0, x1, y1); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = v; x.fillRect(0, 0, c.width, c.height);
      }
      x.globalCompositeOperation = 'source-over';
      t.needsUpdate = true;
    },
  };
}

export function createWorld(renderer, assets) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(HAZE.clone(), 0.00042);
  const sky = skyDome(assets.tex.sky); scene.add(sky);
  // Gök resminden ortam ışığı.
  const pm = new THREE.PMREMGenerator(renderer);
  assets.tex.sky.mapping = THREE.EquirectangularReflectionMapping;
  const env = pm.fromEquirectangular(assets.tex.sky).texture; pm.dispose();
  scene.environment = env; scene.environmentIntensity = 0.45;
  const hemi = new THREE.HemisphereLight('#bfdcff', '#7b6a48', 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd7a0', 2.5); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6;
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 420 });

  const local = new THREE.Group(); scene.add(local);
  const sea = water(); local.add(sea);
  local.add(...terrain(assets.tex), ridges(), roads());
  const br = bridge(); local.add(br.group);

  // --- Yapılar: güneyden kuzeye iki yaka. side +1: batı (Avrupa), -1: doğu (Asya).
  const parts = Object.fromEntries(Object.entries({ yali: 16, apartman: 22, firin: 24, cami: 34, galata: 78, sofya: 62, koyun: 1.5 }).map(([k, h]) => [k, flatten(assets.models[k], h)]));
  const spots = { yali: [], apartman: [], firin: [], cami: [], galata: [], sofya: [], koyun: [] };
  const face = (side) => (side > 0 ? -Math.PI / 2 : Math.PI / 2);
  const place = (k, side, d, z, turn = 0, s = 1) => { const x = U.centre(z) + side * (U.half(z) + d); spots[k].push([x, U.ground(x, z) - 0.6, z, face(side) + turn, s]); };
  const m = U.meadow();
  const free = (x, z) => Math.hypot(x - m.x, z - m.z) > U.MEADOW.r + 30 && Math.abs(z - U.BRIDGE.z) > 45;
  const house = simpleHouse();
  const far = [];
  for (const side of [1, -1]) {
    for (let z = -150; z < 3300; z += 17) { // kıyı yalıları
      const x = U.centre(z) + side * (U.half(z) + 22); if (!free(x, z) || rnd() < 0.2) continue;
      if (rnd() < 0.025) place('yali', side, 18 + rnd() * 10, z, (rnd() - 0.5) * 0.2, 0.9 + rnd() * 0.35);
      else { const d = 17 + rnd() * 26, hx = U.centre(z) + side * (U.half(z) + d); far.push([hx, U.ground(hx, z) - 2, z + rnd() * 6, face(side), 0.75 + rnd() * 0.35]); }
    }
    for (let i = 0; i < 620; i++) { // yamaç mahalleleri (öbek öbek)
      const z = -100 + Math.floor(rnd() * 22) * 150 + rnd() * 90, d = 46 + rnd() * rnd() * 260, x = U.centre(z) + side * (U.half(z) + d);
      if (!free(x, z)) continue;
      const turn = Math.floor(rnd() * 4) * 1.57, k = 0.75 + rnd() * 0.45;
      if (i < 4) place(rnd() < 0.5 ? 'apartman' : 'firin', side, d, z, turn, k);
      else far.push([x, U.ground(x, z) - 2.5, z, turn, k]);
    }
  }
  scatter(local, [house], far, { tint: ['#f4e3c4', '#e0a07e', '#b8c9d6', '#f2d27a', '#ffffff'] });
  for (const [side, d, z] of [[1, 60, 520], [-1, 70, 1180], [1, 90, 1640], [-1, 55, 2750], [1, 80, 3000]]) place('cami', side, d, z);
  place('galata', 1, 24, 1180, 0, 1.5); place('galata', -1, 30, 2000, 0, 1.15); place('sofya', 1, 150, 420);
  for (const k of Object.keys(spots)) if (k !== 'koyun') scatter(local, parts[k], spots[k]);

  // --- Koyunlar: iniş çayırında yükseklik duygusu.
  const sheep = [];
  for (let i = 0; i < 16; i++) { const a = rnd() * 7, r = 22 + rnd() * 85, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r * 0.7; if (Math.abs(x - m.x) < 16) continue; sheep.push([x, U.ground(x, z), z, rnd() * 7, 0.8 + rnd() * 0.4]); }
  scatter(local, parts.koyun, sheep.slice(0, 5));

  // --- Çayır otları (rüzgârda sallanır) ve çiçekler.
  const wind = { value: 0 };
  {
    const blade = new THREE.BufferGeometry();
    const p = [], col = [];
    for (let i = 0; i < 5; i++) { const a = i * 1.3, dx = Math.cos(a) * 0.16, dz = Math.sin(a) * 0.16, w = 0.05, h = 0.42 + (i % 3) * 0.14; p.push(dx - w, 0, dz, dx + w, 0, dz, dx * 1.7, h, dz * 1.7); col.push(0.12, 0.25, 0.05, 0.12, 0.25, 0.05, 0.62, 0.74, 0.22); }
    blade.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); blade.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); blade.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => { sh.uniforms.uWind = wind; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x += sin(uWind*2.2 + instanceMatrix[3].x*0.23 + instanceMatrix[3].z*0.31) * position.y * 0.35;\n#endif'); };
    const grass = [];
    for (let i = 0; i < 4200; i++) { const a = rnd() * 7, r = Math.pow(rnd(), 0.75) * 95, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; grass.push([x, U.ground(x, z) - 0.04, z, rnd() * 7, 0.8 + rnd() * 0.9]); }
    scatter(local, [{ geo: blade, mat }], grass);
    const flower = new THREE.IcosahedronGeometry(0.11, 0); flower.translate(0, 0.45, 0);
    for (const color of ['#fff3c4', '#ffd23c', '#f0f4ff']) {
      const list = []; for (let i = 0; i < 160; i++) { const a = rnd() * 7, r = rnd() * 90, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; list.push([x, U.ground(x, z), z, rnd(), 1]); }
      scatter(local, [{ geo: flower, mat: new THREE.MeshLambertMaterial({ color }) }], list);
    }
  }

  // --- Ağaçlar: yakında ProcThreeTree selvisi, uzakta hafif yeşil kümeler.
  {
    const t = assets.tree;
    const leafM = new THREE.MeshStandardMaterial({ map: t.leafTex, color: new THREE.Color(1.7, 1.75, 1.35), roughness: 0.85, alphaTest: 0.4, side: THREE.DoubleSide });
    const barkM = new THREE.MeshStandardMaterial({ map: t.barkTex, roughness: 0.95 });
    const near = [];
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 + rnd() * 0.2, r = U.MEADOW.r - 40 + rnd() * 30; near.push([m.x + Math.cos(a) * r, U.ground(m.x + Math.cos(a) * r, m.z + Math.sin(a) * r), m.z + Math.sin(a) * r, rnd() * 7, 1.6 + rnd() * 0.8]); }
    scatter(local, [{ geo: t.leaf, mat: leafM }], near);
    scatter(local, [{ geo: t.bark, mat: barkM }], near.slice(0, 8));
    const card = farTree(renderer, t, leafM, barkM), list = [];
    for (let i = 0; i < 2600; i++) {
      const side = rnd() < 0.5 ? 1 : -1, z = -250 + rnd() * 3500, d = 28 + rnd() * rnd() * 420, x = U.centre(z) + side * (U.half(z) + d);
      if (free(x, z)) list.push([x, U.ground(x, z) - 2, z, rnd() * 7, 1.5 + rnd() * 2.2]);
    }
    scatter(local, [card], list, { tint: ['#ffffff', '#c9d6b0', '#e8e0b8', '#a9c4a0'] });
  }

  // --- Vapur, yelkenli ve iz köpüğü.
  const boats = [];
  const foam = new THREE.MeshBasicMaterial({ color: '#eaf8fb', transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
  const boatParts = {}, boatCache = {};
  const boatModel = (key) => { // malzeme başına tek ağ: vapur on parça yerine iki çizim
    if (!boatCache[key]) { const size = new THREE.Box3().setFromObject(assets.models[key]).getSize(new THREE.Vector3()); boatCache[key] = flatten(assets.models[key], size.y); }
    const g = new THREE.Group(); for (const part of boatCache[key]) g.add(new THREE.Mesh(part.geo, part.mat)); return g;
  };
  const boat = (key, len, z, dx, dir) => {
    if (!boatParts[key]) boatParts[key] = assets.models[key];
    const g = new THREE.Group(), model = boatModel(key);
    const b = new THREE.Box3().setFromObject(model), s = b.getSize(new THREE.Vector3()), k = len / Math.max(s.x, s.z);
    model.scale.setScalar(k); model.position.y = -b.min.y * k - 0.4; if (s.x > s.z) model.rotation.y = Math.PI / 2; g.add(model);
    const wake = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -len * 0.3, -len * 0.75, 0, -len * 4.6, -len * 0.42, 0, -len * 4.6, 0, 0, -len * 0.3, len * 0.42, 0, -len * 4.6, len * 0.75, 0, -len * 4.6, 0, 0, -len * 0.4, -len * 0.14, 0, -len * 2.4, len * 0.14, 0, -len * 2.4], 3)), foam);
    wake.position.y = 0.1; g.add(wake); local.add(g);
    boats.push({ g, z, dx, dir });
  };
  boat('vapur', 62, 620, 40, 1); boat('vapur', 62, 1750, -70, -1); boat('yelkenli', 26, 1100, -90, 1); boat('yelkenli', 22, 2250, 60, 1); boat('yelkenli', 24, 300, 90, -1); boat('vapur', 55, 2600, 20, 1); boat('vapur', 40, 1350, 45, -1); boat('yelkenli', 20, 1500, -60, 1);

  // --- Martılar köprünün çevresinde döner.
  const gullGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.5, -1.6, 0.35, -0.2, 0, 0, -0.25, 0, 0, 0.5, 0, 0, -0.25, 1.6, 0.35, -0.2], 3));
  gullGeo.computeVertexNormals();
  const gulls = new THREE.InstancedMesh(gullGeo, new THREE.MeshLambertMaterial({ color: '#f5f2ea', side: THREE.DoubleSide, emissive: '#55524a' }), 26); gulls.frustumCulled = false; local.add(gulls);

  // --- Bulutlar: yukarıda geçiş katmanı, aşağıda paketi bir an saklayan tül.
  const puff = puffTexture();
  const clouds = new THREE.Group(); scene.add(clouds);
  const cloud = (x, y, z, s, o) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: o, fog: false })); sp.position.set(x, y, z); sp.scale.set(s, s * 0.6, 1); clouds.add(sp); return sp; };
  // Gün batımı bulut denizi (yarılıp geçilir), fırtına kuşağı, yanlarda yığınlar.
  const bankStart = clouds.children.length;
  for (let i = 0; i < 70; i++) cloud(U.centre(300) + (rnd() - 0.5) * 420, 975 + rnd() * 50, 110 + rnd() * 330, 90 + rnd() * 120, 0.9);
  const dark = [];
  for (let i = 0; i < 34; i++) { const side = rnd() < 0.5 ? 1 : -1, sp = cloud(side * (80 + rnd() * 340), 640 + rnd() * 250, 260 + rnd() * 640, 170 + rnd() * 200, 0.42); sp.scale.y *= 0.55; sp.material.color.set('#6a7490'); dark.push(sp); }
  for (let i = 0; i < 30; i++) { const side = rnd() < 0.5 ? 1 : -1; cloud(side * (500 + rnd() * 1300), 400 + rnd() * 900, -200 + rnd() * 3200, 220 + rnd() * 300, 0.7); }
  void bankStart;
  // Uzak şimşek: ince, kırık bir çizgi.
  const bolt = new THREE.Group(); scene.add(bolt); bolt.visible = false;
  { const boltM = new THREE.MeshBasicMaterial({ color: '#eef4ff', fog: false, transparent: true, opacity: 0.95 });
    let px = 0, py = 0;
    for (let i = 0; i < 11; i++) { const nx = px + (rnd() - 0.5) * 70, ny = py - 38, dx = nx - px, dy = ny - py, seg = new THREE.Mesh(new THREE.BoxGeometry(i < 4 ? 5 : 3, Math.hypot(dx, dy), 2), boltM); seg.position.set((px + nx) / 2, (py + ny) / 2, 0); seg.rotation.z = Math.atan2(-dx, dy); bolt.add(seg); px = nx; py = ny; } }

  const region = highMap(); scene.add(region.mesh);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  return {
    scene, sky, sun, env, region, local, clouds,
    /** high: harita katmanı görünür (yer henüz açılmadı). */
    update(time, dt, camera, { high, focus, reduced, storm = 0 }) {
      // Şimşek yaklaşık 2,3 saniyede bir, tek ve yumuşak; hareket azaltmada yalnız fırtına rengi.
      const beat = time % 2.3, flash = !reduced && storm > 0.5 && beat < 0.16;
      bolt.visible = flash;
      if (flash) { const n = Math.floor(time / 2.3); bolt.position.set(focus.x + (n % 2 ? 260 : -300), focus.y + 150, focus.z + 850); }
      sky.material.uniforms.uStorm.value = high ? 0 : Math.max(0, storm * 0.85 - (flash ? 0.25 : 0));
      scene.fog.color.copy(HAZE).lerp(STORM, storm * 0.85);
      sun.intensity = 2.5 - 1.8 * storm; hemi.intensity = 1.1 - 0.35 * storm + (flash ? 0.35 : 0);
      for (const sp of dark) sp.visible = !high;
      sky.position.copy(camera.position);
      sky.material.uniforms.uLand.value = high ? 0 : 1;
      local.visible = !high; region.mesh.visible = high; clouds.visible = true;
      scene.fog.density = high ? 0.00001 : 0.00042 + storm * 0.0005;
      sea.material.uniforms.uTime.value = time; wind.value = reduced ? 0 : time;
      br.drive(time);
      sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(SUN, 200);
      for (const b of boats) { const z = b.z + b.dir * ((time * 7) % 260); b.g.position.set(U.centre(z) + b.dx, 0, z); b.g.rotation.y = b.dir > 0 ? 0 : Math.PI; }
      for (let i = 0; i < 26; i++) {
        const a = time * (0.25 + (i % 5) * 0.04) + i * 1.7, r = 35 + (i % 7) * 14;
        p.set(U.centre(U.BRIDGE.z) + Math.cos(a) * r - 60, 78 + (i % 9) * 9 + Math.sin(time * 2 + i) * 3, U.BRIDGE.z - 120 + Math.sin(a) * r);
        q.setFromAxisAngle(Y, -a);
        one.set(2.4, 2.4 * (1 + Math.sin(time * 8 + i) * 1.6), 2.4); gulls.setMatrixAt(i, mm.compose(p, q, one));
      }
      gulls.instanceMatrix.needsUpdate = true;
    },
  };
}
