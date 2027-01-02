// İyilik Şehri — ortak grafik teknikleri: ortam ışığı, renk tonu, yüzey dokuları, su, rüzgâr, parçacık, parıltı.
// Görev mantığına dokunmaz; yalnız görünüm. Dış resim, model ya da eklenti kullanılmaz.
import * as THREE from './assets/three/three.module.js';
const CPU = { willReadFrequently: true }; // GPU sıfırlanınca doku tuvalleri silinmesin
import { noiseField } from './era-graphics.js';

/** Zaman ve rüzgâr gücü bütün gölgelendiricilerde ortaktır; hareket azaltmada rüzgâr 0 olur. */
export const U = { time: { value: 0 }, wind: { value: 1 }, dusk: { value: 0 } };

// ——— renk tonu: ton eşlemeden sonra, her malzemenin son adımında (ayrı tam ekran geçişi yok) ———
export function grade() {
  if (grade.done) return; grade.done = true;
  THREE.ShaderChunk.colorspace_fragment = `${THREE.ShaderChunk.colorspace_fragment}
  {
    vec3 g = gl_FragColor.rgb;
    float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
    g = mix(vec3(l), g, 1.1);                                   // biraz daha canlı
    g = mix(g, g * g * (3.0 - 2.0 * g), 0.22);                  // yumuşak karşıtlık
    g += vec3(0.022, 0.006, -0.018) * smoothstep(0.35, 1.0, l); // sıcak ışıklar
    g += vec3(-0.006, 0.004, 0.022) * (1.0 - smoothstep(0.0, 0.5, l)); // serin gölgeler
    gl_FragColor.rgb = clamp(g, 0.0, 1.0);
  }`;
}

// ——— ortam ışığı: kodla üretilen yüksek dinamikli gökyüzü (güneş 1'den çok parlak) ———
export function environment(renderer) {
  const pm = new THREE.PMREMGenerator(renderer), make = (top, mid, ground, sun, sunDir) => {
    const s = new THREE.Scene(), geo = new THREE.SphereGeometry(10, 48, 32), a = geo.attributes.position, col = [], v = new THREE.Vector3(), c = new THREE.Color(), d = new THREE.Vector3(...sunDir).normalize();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).normalize();
      if (v.y >= 0) c.setHex(mid).lerp(new THREE.Color(top), Math.min(1, v.y * 1.6)); else c.setHex(mid).lerp(new THREE.Color(ground), Math.min(1, -v.y * 5));
      const k = Math.pow(Math.max(0, v.dot(d)), 60) * 9; c.r += k * ((sun >> 16) & 255) / 255; c.g += k * ((sun >> 8) & 255) / 255; c.b += k * (sun & 255) / 255;
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const t = pm.fromScene(s, 0.02).texture; geo.dispose(); return t;
  };
  const out = { day: make(0x6fb0ee, 0xdcefff, 0x8f9a5a, 0xfff0cc, [-9, 18, 9]), eve: make(0x6a4a8a, 0xffa866, 0x6a5038, 0xffb056, [-9, 6, 9]) };
  pm.dispose();
  return out;
}

// ——— yüzey: desen resminden kabartma (normal) ve pürüz haritası ———
export function relief(tex, strength = 2, rough = 0.85) {
  const src = tex.image, S = src.width, d = src.getContext('2d').getImageData(0, 0, S, S).data;
  const h = (x, y) => { const i = (((y + S) % S) * S + ((x + S) % S)) * 4; return (d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1) / 255; };
  const nor = new Uint8Array(S * S * 4), rou = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = ((S - 1 - y) * S + x) * 4, dx = (h(x - 1, y) - h(x + 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength, len = Math.hypot(dx, dy, 1);
    nor.set([127.5 + 127.5 * dx / len, 127.5 + 127.5 * dy / len, 127.5 + 127.5 / len, 255], k);
    const r = Math.max(0, Math.min(255, (rough + (0.6 - h(x, y)) * 0.5) * 255)); rou.set([r, r, r, 255], k);
  }
  const make = (data) => { const t = new THREE.DataTexture(data, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.copy(tex.repeat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  tex.userData.normal = make(nor); tex.userData.rough = make(rou);
  return tex;
}

let NOISE;
/** Tekrar etmeyen geniş lekeler için prosedürel gürültü dokusu (ERA kitindeki alan). */
export function noiseTexture() {
  if (NOISE) return NOISE;
  const S = 256, a = noiseField(S, 11, 8), b = noiseField(S, 29, 32), data = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) data.set([a[i] * 255, b[i] * 255, (a[i] * 0.6 + b[i] * 0.4) * 255, 255], i * 4);
  NOISE = new THREE.DataTexture(data, S, S); NOISE.wrapS = NOISE.wrapT = THREE.RepeatWrapping; NOISE.magFilter = THREE.LinearFilter; NOISE.minFilter = THREE.LinearMipmapLinearFilter; NOISE.generateMipmaps = true; NOISE.needsUpdate = true;
  return NOISE;
}

/** Çimen ve kum için: dünya koordinatında açık-koyu, sarımsı lekeler; döşeme tekrarı görünmez. */
export function groundMaterial(map, tint = [1.12, 1.06, 0.72]) {
  const m = new THREE.MeshStandardMaterial({ map, normalMap: map.userData.normal, roughness: 0.95 });
  m.normalScale.set(0.7, 0.7);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNoise = { value: noiseTexture() };
    sh.vertexShader = `varying vec3 vGw;\n${sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGw = (modelMatrix * vec4(transformed, 1.0)).xyz;')}`;
    sh.fragmentShader = `uniform sampler2D uNoise;\nvarying vec3 vGw;\n${sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    float big = texture2D(uNoise, vGw.xz * 0.021).r, small = texture2D(uNoise, vGw.xz * 0.11).g;
    diffuseColor.rgb *= 0.82 + 0.3 * big + 0.08 * small;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(${tint.join(',')}), smoothstep(0.52, 0.78, texture2D(uNoise, vGw.xz * 0.037 + 0.31).b));`)}`;
  };
  m.customProgramCacheKey = () => `ground${tint.join()}`;
  return m;
}

// ——— Fresnel kenar ışığı: karakterlerde ve dokunulan eşyalarda ———
const RIM = (k, color) => `#include <emissivemap_fragment>
  totalEmissiveRadiance += vec3(${color}) * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * ${k.toFixed(2)};`;
const rimmed = new Map();
export function rim(object, strength = 0.55) {
  object.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.material.isMeshStandardMaterial || o.material.transparent || o.material.userData.rim) return;
    let m = rimmed.get(o.material);
    if (!m) {
      m = o.material.clone(); m.userData.rim = true;
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', RIM(strength, '1.0, 0.86, 0.55')); };
      m.customProgramCacheKey = () => `rim${strength}`;
      rimmed.set(o.material, m);
    }
    o.material = m;
  });
}

// ——— su: Gerstner dalgaları (tekne ve yüzen eşyalar aynı formülü kullanır), köpük, kostik ———
// [yön x, yön z, genlik, dalga boyu, hız]
const WAVES = [[1, 0.3, 0.16, 17, 3.2], [-0.4, 1, 0.1, 11, 2.6], [0.7, -0.7, 0.05, 6.5, 2.1]].map(([x, z, a, l, s]) => { const n = Math.hypot(x, z); return [x / n, z / n, a, 2 * Math.PI / l, s]; });
const calm = (x, z) => Math.max(0, Math.min(1, (Math.hypot(x, z) - 33.5) / 7));
export function wave(x, z, t) {
  let y = 0;
  for (const [dx, dz, a, k, s] of WAVES) y += a * Math.sin(k * (dx * x + dz * z - s * t));
  return y * (0.3 + 0.7 * calm(x, z));
}
const GLSL_WAVES = WAVES.map(([dx, dz, a, k, s]) => `gerstner(vec2(${dx.toFixed(4)}, ${dz.toFixed(4)}), ${a.toFixed(3)}, ${k.toFixed(4)}, ${s.toFixed(2)}, w0, amp, disp, gn);`).join('\n');

export function waterMaterial({ river = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0.0 });
  m.envMapIntensity = 1.25;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: U.time, uNoise: { value: noiseTexture() } });
    let vs = `uniform float uTime;\nvarying vec3 vW;\n${sh.vertexShader}`;
    if (!river) {
      vs = vs.replace('void main() {', `void gerstner(vec2 d, float a, float k, float s, vec2 p, float amp, inout vec3 disp, inout vec3 n) {
        float f = k * (dot(d, p) - s * uTime), c = cos(f), sn = sin(f), q = 0.6;
        disp.xz += d * (q * a * amp * c); disp.y += a * amp * sn;
        n.xz -= d * (k * a * amp * c); n.y -= q * k * a * amp * sn;
      }
      void main() {`).replace('#include <beginnormal_vertex>', `vec2 w0 = (modelMatrix * vec4(position, 1.0)).xz; vec3 disp = vec3(0.0), gn = vec3(0.0, 1.0, 0.0);
        float amp = 0.3 + 0.7 * clamp((length(w0) - 33.5) / 7.0, 0.0, 1.0);
        ${GLSL_WAVES}
        vec3 objectNormal = normalize(gn);`).replace('#include <begin_vertex>', 'vec3 transformed = position + disp;');
    }
    sh.vertexShader = vs.replace('#include <project_vertex>', '#include <project_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `uniform float uTime;\nuniform sampler2D uNoise;\nvarying vec3 vW;
    float caustic(vec2 p) {
      float a = texture2D(uNoise, p * 0.09 + vec2(uTime * 0.021, uTime * 0.013)).g, b = texture2D(uNoise, p * 0.083 - vec2(uTime * 0.017, -uTime * 0.011) + 0.37).g;
      return pow(1.0 - abs(a - b), 9.0);
    }
    ${sh.fragmentShader}`.replace('#include <color_fragment>', river ? `#include <color_fragment>
      if (length(vW.xz) > 33.0) discard;
      float edge = min(vW.x - 10.4, 15.4 - vW.x);
      vec3 water = mix(vec3(0.20, 0.55, 0.50), vec3(0.015, 0.17, 0.30), smoothstep(0.1, 1.7, edge));
      water += vec3(0.55, 0.8, 0.7) * caustic(vW.xz * 2.2 + vec2(0.0, -uTime * 1.3)) * 0.28 * (1.0 - smoothstep(0.4, 2.0, edge));
      float foam = smoothstep(0.34, 0.05, edge) * smoothstep(0.35, 0.65, texture2D(uNoise, vec2(vW.x * 0.4, vW.z * 0.22 - uTime * 0.19)).g);
      float streak = smoothstep(0.72, 0.86, texture2D(uNoise, vec2(vW.x * 0.5, vW.z * 0.07 - uTime * 0.11)).g);
      diffuseColor.rgb = mix(water, vec3(0.93, 0.97, 0.98), max(foam, streak * 0.35));` : `#include <color_fragment>
      float r = length(vW.xz), deep = smoothstep(34.0, 52.0, r);
      vec3 water = mix(vec3(0.10, 0.55, 0.47), vec3(0.008, 0.14, 0.30), deep);
      water += vec3(0.6, 0.85, 0.7) * caustic(vW.xz) * 0.5 * (1.0 - smoothstep(34.5, 41.0, r));
      float n = texture2D(uNoise, vW.xz * 0.12 + vec2(uTime * 0.02, -uTime * 0.015)).g;
      float run = fract(uTime * 0.11), line = smoothstep(0.42, 0.0, abs(r - (38.6 - 4.0 * run))) * sin(3.14159 * run);
      float foam = max(smoothstep(35.3, 34.25, r) * (0.55 + n * 0.7), line * smoothstep(0.42, 0.66, n) * 1.1);
      foam += smoothstep(0.17, 0.27, vW.y + 0.55) * smoothstep(0.62, 0.8, n) * 0.5;
      diffuseColor.rgb = mix(water, vec3(0.93, 0.97, 0.98), clamp(foam, 0.0, 0.95));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec2 p = vW.xz * ${river ? '0.21' : '0.075'} + vec2(${river ? '0.0, -uTime * 0.07' : 'uTime * 0.012, uTime * 0.008'});
        vec2 q = vW.xz * ${river ? '0.33' : '0.19'} - vec2(uTime * 0.014, ${river ? 'uTime * 0.09' : 'uTime * 0.019'});
        float e = 0.0078;
        vec2 slope = vec2(texture2D(uNoise, p + vec2(e, 0.0)).g - texture2D(uNoise, p - vec2(e, 0.0)).g, texture2D(uNoise, p + vec2(0.0, e)).g - texture2D(uNoise, p - vec2(0.0, e)).g)
          + vec2(texture2D(uNoise, q + vec2(e, 0.0)).g - texture2D(uNoise, q - vec2(e, 0.0)).g, texture2D(uNoise, q + vec2(0.0, e)).g - texture2D(uNoise, q - vec2(0.0, e)).g);
        normal = normalize(normal + mat3(viewMatrix) * vec3(-slope.x, 0.0, -slope.y) * 0.75);
      }`);
  };
  m.customProgramCacheKey = () => (river ? 'river' : 'sea');
  return m;
}
/** Halka biçimli deniz ağı: kıyıda sık, açıkta seyrek. */
export function seaGeometry(r0 = 33.4, r1 = 140, around = 144, out = 30) {
  const pos = [], idx = [];
  for (let j = 0; j <= out; j++) for (let i = 0; i <= around; i++) { const r = r0 + (r1 - r0) * (j / out) ** 1.9, a = i / around * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  for (let j = 0; j < out; j++) for (let i = 0; i < around; i++) { const a = j * (around + 1) + i, b = a + around + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ——— parçacıklar: hepsi GPU'da; polen, ateş böceği, baca dumanı, su serpintisi ———
export function particles({ count, color, size, mode, opacity = 0.9, additive = false, origins }) {
  const pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) { seed[i] = (i * 0.618034) % 1; const o = origins?.[i % origins.length]; if (o) pos.set(o, i * 3); else pos.set([((i * 0.7548776) % 1) * 2 - 1, (i * 0.569840) % 1, ((i * 0.3819660) % 1) * 2 - 1], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const move = {
    drift: `vec3 p = vec3(position.x * 14.0, 0.3 + position.y * 3.0, position.z * 11.0);
      p += vec3(sin(t * 0.31 + seed * 40.0), sin(t * 0.5 + seed * 17.0) * 0.6, cos(t * 0.27 + seed * 23.0)) * 1.3;
      p.xz = mod(p.xz - cameraPosition.xz + vec2(14.0, 20.0), vec2(28.0, 22.0)) + cameraPosition.xz - vec2(14.0, 20.0);
      a = 1.0;`,
    smoke: `float k = fract(t * 0.16 + seed); vec3 p = position + vec3(k * k * 1.5 + sin(seed * 30.0 + t) * 0.16 * k, k * 2.4, cos(seed * 50.0 + t * 0.8) * 0.2 * k); s *= 0.5 + k * 1.8; a = (1.0 - k) * smoothstep(0.0, 0.15, k);`,
    spray: `float k = fract(t * 0.9 + seed); float an = seed * 31.4; vec3 p = position + vec3(cos(an) * k * 0.55, sin(k * 3.14159) * (0.25 + fract(seed * 7.0) * 0.4), sin(an) * k * 0.55); a = 1.0 - k;`,
  }[mode];
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uTime: U.time, uOpacity: { value: opacity }, uColor: { value: new THREE.Color(color) }, uSize: { value: size } },
    vertexShader: `uniform float uTime, uSize; attribute float seed; varying float vA;
      void main() { float t = uTime, a, s = uSize; ${move} vA = a;
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = s * 420.0 / max(1.0, -mv.z); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vA;
      void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float k = smoothstep(1.0, 0.1, d) * vA * uOpacity; if (k < 0.01) discard; gl_FragColor = vec4(uColor, k);
      #include <colorspace_fragment>
      }`,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false;
  return p;
}

// ——— parıltı ve yer lekeleri ———
const radial = (stops) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d', CPU), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [o, col] of stops) g.addColorStop(o, col); c.fillStyle = g; c.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
let DOT;
/** Yuvarlak yumuşak nokta (havai fişek). */
export const dot = () => (DOT ??= radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]));
/** Lamba parıltısı: tam ekran geçişi yerine toplamalı küçük resim; yalnız lambalarda. */
export function halos(parent, points) {
  const m = new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,236,180,1)'], [0.25, 'rgba(255,196,96,.55)'], [1, 'rgba(255,170,60,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  m.userData.sprites = points.map((p) => { const s = new THREE.Sprite(m); s.position.set(...p); s.scale.setScalar(2.1); parent.add(s); return s; });
  return m;
}
let shade;
/** Ayak altı yumuşak gölge resmi. */
export const softShadow = () => radial([[0, 'rgba(22,26,8,.55)'], [0.45, 'rgba(22,26,8,.3)'], [1, 'rgba(22,26,8,0)']]);
/** Evlerin ve ağaçların dibindeki yumuşak gölge (ortam kapanması): tek örnekli ağ. */
export function contact(parent, spots) {
  shade ??= radial([[0, 'rgba(28,30,12,.5)'], [0.55, 'rgba(28,30,12,.32)'], [1, 'rgba(28,30,12,0)']]);
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), spots.length), o = new THREE.Object3D();
  spots.forEach(([x, z, w, d = w, ry = 0], i) => { o.position.set(x, 0.035, z); o.rotation.y = ry; o.scale.set(w, 1, d); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.renderOrder = 1; parent.add(im);
  return im;
}
/** Kum ve toprakta ayak izleri: sırayla yeniden kullanılan on altı iz. */
export function footprints(scene, n = 18) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const c = cv.getContext('2d', CPU); c.fillStyle = 'rgba(70,45,20,.85)';
  c.beginPath(); c.ellipse(32, 42, 21, 34, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(32, 102, 15, 18, 0, 0, 7); c.fill();
  const map = new THREE.CanvasTexture(cv), geo = new THREE.PlaneGeometry(0.19, 0.36).rotateX(-Math.PI / 2);
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.visible = false; scene.add(m); return m; });
  let k = 0, last = null;
  return (dt, p, ry) => {
    for (const m of list) if (m.visible) { m.material.opacity -= dt * 0.055; if (m.material.opacity <= 0) m.visible = false; }
    if (!p) return;
    if (last && Math.hypot(p.x - last.x, p.z - last.z) < 0.46) return;
    last = { x: p.x, z: p.z };
    const side = k % 2 ? 0.11 : -0.11, m = list[k++ % n];
    m.position.set(p.x + Math.cos(ry) * side, 0.045, p.z - Math.sin(ry) * side); m.rotation.y = ry + Math.PI; m.material.opacity = 0.42; m.visible = true;
  };
}
/** Doğru bir iş yapılınca kısa yıldız serpintisi (vuruş duygusu). */
export function burst(scene) {
  const n = 26, pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,214,90,.9)'], [1, 'rgba(255,200,60,0)']]), size: 0.34, transparent: true, depthWrite: false, opacity: 0 });
  const p = new THREE.Points(g, m); p.visible = false; p.frustumCulled = false; scene.add(p);
  let age = 9;
  return {
    at(x, y, z) { age = 0; p.position.set(x, y, z); p.visible = true; },
    update(dt) {
      if (age > 0.75) { p.visible = false; return; }
      age += dt; const r = 0.25 + Math.sqrt(age) * 1.25;
      for (let i = 0; i < n; i++) { const a = i * 2.39996, h = 1 - (i + 0.5) / n * 1.4, s = Math.sqrt(Math.max(0, 1 - h * h)); pos.set([Math.cos(a) * s * r, h * r * 0.7 - age * age * 1.2, Math.sin(a) * s * r], i * 3); }
      g.attributes.position.needsUpdate = true; m.opacity = 1 - age / 0.75;
    },
  };
}
