import * as T from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { createBench } from './bench3d.js';

const V = (...a) => new T.Vector3(...a), PI = Math.PI, clamp = T.MathUtils.clamp, mix = T.MathUtils.lerp;
const seaVertex = `
 varying vec2 p; uniform float time;
 void main(){p=position.xy; vec3 v=position;v.z+=.025*sin(4.*p.x+time)*cos(5.*p.y-time);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`;
const seaFragment = `
 varying vec2 p; uniform float time; uniform float tank; uniform float night;
 void main(){
 float w=sin(p.x*3.+1.7*sin(p.y*2.2+time)+time)+sin(6.*p.y-time*.8)+cos(2.*p.x+4.*p.y+time);
 float gloss=smoothstep(2.1,2.8,w);
 vec3 c=mix(vec3(.025,.39,.63),vec3(.14,.82,.82),.47+.085*w+.16*sin(p.x*.6+p.y*.5));
 c+=gloss*vec3(.35,.35,.29);
 if(tank>.5)c=mix(c,vec3(.22,.93,1.),.5);
 c=mix(c,c*vec3(.13,.2,.4)+gloss*vec3(.4,.28,.08),night*(tank>.5?.55:1.));
 gl_FragColor=vec4(c,tank>.5?.42:1.);}`;

// Batma payı f(x): x cismin batan yüksekliği / boyu. Denge derinliği gerçek şeklin hacminden gelir.
const SOLIDS = {
  box: x => x, sphere: x => 3 * x * x - 2 * x * x * x, hull: x => (3 * x * x - x * x * x) / 2,
  rod: x => { const a = 2 * x - 1; return (Math.PI / 2 + Math.asin(a) + a * Math.sqrt(Math.max(0, 1 - a * a))) / Math.PI; }
};
const TOP = 2.77, MID = 1.64, FLOOR = .54, CX = 3.32, CZ = .02, BENCH = .83;
const LEVEL = { float: TOP, stay: MID, sink: .62 };

export async function create(box, reduce, fail, act, relayout) {
  const R = window.GAME_RULES;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  const canvas = renderer.domElement;
  canvas.id = 'stage3d'; canvas.setAttribute('aria-hidden', 'true');
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(33, 1, .1, 100);
  const daySky = new T.Color('#8ee4ea'), nightSky = new T.Color('#1b2c55');
  scene.background = daySky.clone(); scene.fog = new T.FogExp2('#98e2ea', .012);
  const hemi = new T.HemisphereLight(0xfff9ee, 0x9bc7ed, 1.86); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff1d9, 2.32);
  sun.position.set(-6, 12, 7); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: .5, far: 34 });
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.00045; sun.shadow.normalBias = .018; scene.add(sun);

  const loader = new GLTFLoader(), library = {};
  const names = ['character-female-c', 'floor', 'boat-sail-a', 'buoy', 'platform_beach', 'tree_palmBend', 'plant_bush', 'barrel', 'workbench', 'grass', 'fish', 'buoy-flag', 'tree-log-small', 'apple'];
  // Workbox JS dosyalarını saklar. PWA ve tek başına açılış aynı GLB baytlarını kullanır.
  if (navigator.serviceWorker?.controller) {
    const packed = (await import('./assets/models.js')).default;
    await Promise.all(names.map(async id => { library[id] = await loader.parseAsync(Uint8Array.from(atob(packed[id]), c => c.charCodeAt(0)).buffer, ''); }));
  } else await Promise.all(names.map(async id => { library[id] = await loader.loadAsync('assets/models/' + id + '.glb'); }));

  // ---------------------------------------------------------------- küçük modelleme araçları
  const group = (parent = scene) => { const g = new T.Group(); parent.add(g); return g; };
  const material = (color, opacity = 1, more = {}) => new T.MeshStandardMaterial({ color, roughness: .57, transparent: opacity < 1, opacity, depthWrite: opacity === 1, ...more });
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0, shadow = false) {
    const m = new T.Mesh(geo, mat.isMaterial ? mat : material(mat));
    m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = shadow; parent.add(m); return m;
  }
  function model(name, x, y, z, width, angle = 0, parent = scene) {
    const object = library[name].scene.clone(true), root = group(parent);
    object.rotation.y += angle;
    const b = new T.Box3().setFromObject(object), size = b.getSize(V()), center = b.getCenter(V()), k = width / Math.max(size.x, size.z);
    object.scale.multiplyScalar(k); object.position.add(V(-center.x, -b.min.y, -center.z).multiplyScalar(k));
    object.traverse(m => { if (m.isMesh) { m.castShadow = !['grass', 'platform_beach', 'tree_palmBend', 'plant_bush', 'floor', 'buoy'].includes(name); m.receiveShadow = true; } });
    object.traverse(m => { // Nature Kit dosyaları tam metal işaretli; ortam haritası olmadan kararır
      if (!m.isMesh) return;
      const matte = src => { const c = src.clone(); c.metalness = 0; if (['tree_palmBend', 'plant_bush', 'grass'].includes(name)) c.side = T.DoubleSide; return c; };
      m.material = Array.isArray(m.material) ? m.material.map(matte) : matte(m.material);
    });
    root.add(object); root.position.set(x, y, z); root.userData.height = size.y * k; return root;
  }
  function rim(parent, x, y, z, w, h, d, color, r = .09, bevel = .018) {
    r = Math.min(r, w * .45, d * .45);
    const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r;
    s.moveTo(-a, -d / 2); s.lineTo(a, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -b);
    s.lineTo(w / 2, b); s.quadraticCurveTo(w / 2, d / 2, a, d / 2); s.lineTo(-a, d / 2);
    s.quadraticCurveTo(-w / 2, d / 2, -w / 2, b); s.lineTo(-w / 2, -b); s.quadraticCurveTo(-w / 2, -d / 2, -a, -d / 2);
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 4 });
    g.rotateX(-PI / 2); return mesh(parent, g, color, x, y, z, true);
  }
  function lathe(parent, x, y, z, points, mat, shadow = false) {
    const m = mesh(parent, new T.LatheGeometry(points.map(p => new T.Vector2(...p)), 36), mat, x, y, z, shadow); m.material.side = T.DoubleSide; return m;
  }
  const pipe = (parent, points, r, color, shadow = false) => mesh(parent, new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => V(...p))), 18, r, 8, false), color, 0, 0, 0, shadow);
  const bar = (parent, a, b, r, color, shadow = false) => mesh(parent, new T.TubeGeometry(new T.LineCurve3(V(...a), V(...b)), 1, r, 8, false), color, 0, 0, 0, shadow);
  const night = { value: 0 }, clock = { value: 0 };
  function water(x, y, z, w, d, tank) {
    const mat = new T.ShaderMaterial({ uniforms: { time: clock, night, tank: { value: tank ? 1 : 0 } }, vertexShader: seaVertex, fragmentShader: seaFragment, transparent: tank, depthWrite: !tank });
    const m = mesh(scene, new T.PlaneGeometry(w, d, tank ? 32 : 70, tank ? 20 : 70), mat, x, y, z); m.rotation.x = -PI / 2; m.renderOrder = 2; return m;
  }
  const navy = 0x103d55, teal = 0x087c85, gold = 0xffb321, white = 0xffffed, coral = 0xe8542f;

  // ---------------------------------------------------------------- kıyı ve iskele
  water(0, -.5, 0, 90, 90, false);
  const boat = model('boat-sail-a', -7.4, -.65, -6.2, 3.1, -.85);
  const buoys = [model('buoy', 9.8, -.64, -8.4, .9), model('buoy', -7, -.62, 2.7, .7)];
  for (const [x, z] of [[6.4, -9.4], [-9.6, -9.6], [9.4, 2.9]]) {
    const island = model('platform_beach', x, -1.05, z, 5.6, .37); island.position.y = -.28 - island.userData.height;
    model('tree_palmBend', x, -.38, z, 2.9, .8); model('plant_bush', x - 1, -.33, z + .55, 1.55);
  }
  rim(scene, 0, -.45, 0, 11.85, .36, 6.45, navy, .35);
  for (let i = 0; i < 2; i++) { const deck = model('floor', i ? 2.93 : -2.93, 0, 0, 5.85, 0); deck.scale.z = 1.08; deck.position.y = -deck.userData.height; }
  for (const [x, z] of [[-5.42, -2.76], [5.42, -2.76], [-5.42, 2.72]]) model('barrel', x, -.02, z, .67);
  const bench = model('workbench', -1.9, .01, -.34, 4.64); bench.scale.y = .82 / bench.userData.height;
  rim(scene, -1.82, .79, -.34, 4.6, .04, 2.44, 0xede0bc, .18);
  rim(scene, -1.67, .03, 2.05, 6.75, .27, 1.2, navy, .2);
  rim(scene, -1.67, .3, 2.05, 6.6, .065, 1.08, 0x2a8493, .18);

  // Alçak poligon bulutlar ve martılar
  const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, fog: false, emissive: 0x9fd4e0, emissiveIntensity: .22 }), clouds = [];
  for (const [x, y, z, k] of [[-17, 8.2, -34, 2.2], [3, 10.5, -40, 2.8], [21, 7.6, -36, 2], [-34, 10, -38, 2.6]]) {
    const c = group(); c.position.set(x, y, z); clouds.push(c);
    for (const [a, b, r] of [[-1.3, -.1, .8], [0, .22, 1.15], [1.25, 0, .85], [2.2, -.2, .5]]) { const m = mesh(c, new T.IcosahedronGeometry(r * k, 1), cloudMat, a * k, b * k, 0); m.scale.set(1.25, .62, .8); m.receiveShadow = false; }
  }
  const gulls = [0, 1, 2].map(i => { const g = group(), wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, .15, .8, .06, -.06, 0, 0, -.17], 3)); wing.computeVertexNormals(); const m = new T.MeshBasicMaterial({ color: 0xfdfdf8, side: T.DoubleSide }); g.userData.w = [mesh(g, wing, m), mesh(g, wing, m)]; g.userData.w[1].scale.x = -1; const bird = mesh(g, new T.SphereGeometry(.13, 8, 6), m); bird.scale.set(.75, .7, 2); g.userData.i = i; return g; });

  // ---------------------------------------------------------------- örnekler (taban y = 0)
  const items = {}, slots = {};
  const ORDER = ['log', 'logS', 'marble', 'capsule', 'eraser', 'ice', 'apple', 'clay'];
  function item(id, root, height, solid, width) { Object.assign(root.userData, { id, height, solid, width }); items[id] = root; root.traverse(m => { if (m.isMesh && !m.material.transparent) m.castShadow = true; }); return root; }
  { const g = model('tree-log-small', 0, 0, 0, .8, .5); item('log', g, g.userData.height, 'rod', .8); }
  { const g = model('tree-log-small', 0, 0, 0, .5, .5); item('logS', g, g.userData.height, 'rod', .5); }
  { const g = model('apple', 0, 0, 0, .62, .4); item('apple', g, g.userData.height, 'sphere', .62); }
  { // cam misket: saydam küre ve içinde renkli kıvrım
    const g = group(), r = .24;
    mesh(g, new T.SphereGeometry(r, 28, 20), new T.MeshPhysicalMaterial({ color: 0xbfeeff, roughness: .06, clearcoat: 1, transparent: true, opacity: .46, depthWrite: false }), 0, r, 0);
    for (const [k, c] of [[0, 0xe5482d], [2.1, 0x1b63c4], [4.2, 0xffc13a]]) {
      const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, a = u * 2.6 + k, q = .13 * Math.cos(u * 1.45); pts.push([q * Math.cos(a), r + u * .185, q * Math.sin(a)]); }
      pipe(g, pts, .034, c);
    }
    item('marble', g, 2 * r, 'sphere', 2 * r);
  }
  let sandFill;
  { // kapalı dalış kapsülü: gövde, pencere, kum bölmesi
    const g = group(), h = .78;
    lathe(g, 0, 0, 0, [[0, 0], [.14, .02], [.235, .1], [.25, .2]], coral, true);
    lathe(g, 0, 0, 0, [[.25, .2], [.25, .46]], material(0xcdf6ff, .38));
    sandFill = mesh(g, new T.CylinderGeometry(.225, .225, 1, 24), 0xe0b25c, 0, .32, 0);
    lathe(g, 0, 0, 0, [[.25, .46], [.24, .6], [.16, .71], [0, .74]], coral, true);
    for (const y of [.2, .46]) mesh(g, new T.TorusGeometry(.25, .026, 8, 28), white, 0, y, 0).rotation.x = PI / 2;
    lathe(g, 0, .73, 0, [[0, 0], [.06, 0], [.06, .05], [0, .05]], gold);
    item('capsule', g, h, 'box', .5);
  }
  { // iki renkli silgi ve kâğıt kılıf
    const g = group();
    rim(g, -.17, .02, 0, .36, .2, .3, 0x3f86d8, .05); rim(g, .17, .02, 0, .34, .2, .3, 0xf59bb0, .05);
    rim(g, -.02, .008, 0, .36, .226, .322, 0xfff5dc, .05); rim(g, -.02, .012, 0, .1, .23, .33, 0x18a08f, .03);
    item('eraser', g, .25, 'box', .72);
  }
  const iceMat = new T.MeshPhysicalMaterial({ color: 0xc9f1ff, roughness: .1, clearcoat: 1, clearcoatRoughness: .12, transparent: true, opacity: .58, depthWrite: false, emissive: 0x5fb9dd, emissiveIntensity: .2 });
  const crack = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false });
  function iceBlock(parent, w, h, d, round = false) {
    // Düzensiz, pahlı kırık buz: alt bölünmüş kutu yuvarlatılıp hafifçe bozulur, içinde çatlak yüzeyleri ve kabarcık var.
    const geo = round ? new T.CylinderGeometry(.5, .46, 1, 11, 4) : new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = geo.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const n = v.clone().normalize().multiplyScalar(.62); v.lerp(n, round ? .12 : .34);
      const j = Math.sin(v.x * 9.1 + v.y * 5.3) * Math.cos(v.z * 8.7 - v.y * 4.1) * .035;
      v.multiplyScalar(1 + j); p.setXYZ(i, v.x * w, (v.y + .5) * h, v.z * d);
    }
    const flat = geo.toNonIndexed(); flat.computeVertexNormals();
    const m = mesh(parent, flat, iceMat); m.renderOrder = 5;
    for (const [x, y, z, a, b, s] of [[-.12, .55, .05, .5, .7, .34], [.16, .42, -.08, -.6, -.4, .28], [.02, .68, .14, 1.1, .3, .2]]) {
      const c = mesh(parent, new T.CircleGeometry(s * w, 5), crack, x * w, y * h, z * d); c.rotation.set(a, b, .4); c.renderOrder = 4;
    }
    for (let i = 0; i < 7; i++) mesh(parent, new T.SphereGeometry(.018 + i % 3 * .008, 8, 6), crack, Math.sin(i * 2.4) * .22 * w, (.28 + i * .07) * h, Math.cos(i * 1.7) * .2 * d).renderOrder = 4;
    return m;
  }
  { const g = group(); iceBlock(g, .66, .72, .66, true); item('ice', g, .72, 'box', .66); } // bardağın biçimini almış buz
  // Kil: aynı madde, büyüyen gövde. Dış hacim gösterilen cm³ ile orantılıdır.
  const clayMat = material(0xc98458, 1, { roughness: .9 }), hulls = [];
  {
    const g = group(), unit = 4 / 3 * PI * .3 ** 3 / 40;
    R.HULLS.forEach((vol, i) => {
      const h = group(g); hulls.push(h);
      if (!i) { const m = mesh(h, new T.SphereGeometry(.3, 24, 16), clayMat, 0, .3, 0, true); m.scale.y = .98; h.userData.height = .6; return; }
      const k = Math.cbrt(vol * unit / (2 / 3 * PI * 1.5 * .85 * .75)), [a, b, c] = [1.5 * k, .85 * k, .75 * k], wall = [0, .3, .2, .15, .12][i];
      const skin = (sa, sb, sc, lift) => {
        const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12 * PI / 2; pts.push(new T.Vector2(Math.sin(u), 1 - Math.cos(u))); }
        const geo = new T.LatheGeometry(pts, 32), p = geo.attributes.position;
        for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), bow = 1 - .42 * Math.max(0, x) ** 2 * y; p.setXYZ(j, x * sa, lift + y * sc + .1 * Math.max(0, x) ** 3 * y * k, z * sb * bow); }
        geo.computeVertexNormals(); return geo;
      };
      const outer = mesh(h, skin(a, b, c, 0), clayMat.clone(), 0, 0, 0, true); outer.material.side = T.DoubleSide;
      const inner = mesh(h, skin(a * (1 - wall * .75), b * (1 - wall), c * (1 - wall), c * wall), clayMat.clone()); inner.material.side = T.DoubleSide; inner.material.color.set(0x9a5c3a);
      // ağız kenarı: iki kabuğu birleştiren kalın şerit
      const lip = [], pos = [], idx = [];
      for (let j = 0; j <= 32; j++) {
        const t = j / 32 * 2 * PI, x = Math.sin(t), z = Math.cos(t), bow = 1 - .42 * Math.max(0, x) ** 2, up = .1 * Math.max(0, x) ** 3 * k;
        pos.push(x * a, c + up, z * b * bow, x * a * (1 - wall * .75), c + up, z * b * (1 - wall) * bow); if (j < 32) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2);
      }
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); lg.setIndex(idx); lg.computeVertexNormals();
      const lm = mesh(h, lg, clayMat.clone()); lm.material.side = T.DoubleSide; lm.material.color.set(0xdba077);
      h.userData.height = c; h.userData.inner = c * wall;
    });
    item('clay', g, .6, 'sphere', .6);
  }
  const lamp = group(items.clay);
  lathe(lamp, 0, 0, 0, [[0, 0], [.15, 0], [.15, .06], [.1, .09]], navy, true);
  const bulb = mesh(lamp, new T.SphereGeometry(.12, 18, 12), new T.MeshStandardMaterial({ color: 0xffe07a, emissive: 0xffb52e, emissiveIntensity: .75 }), 0, .19, 0);
  lathe(lamp, 0, .3, 0, [[.1, 0], [.12, .02], [0, .1]], navy); lamp.scale.setScalar(1.45); lamp.visible = false;
  ORDER.forEach((id, i) => { slots[id] = V(-4.5 + i * .82, .385, 2.05); items[id].position.copy(slots[id]); });
  const ring = mesh(scene, new T.TorusGeometry(.44, .045, 8, 40), new T.MeshBasicMaterial({ color: 0xffdf51 })); ring.rotation.x = PI / 2;

  // ---------------------------------------------------------------- Ada
  const ada = library['character-female-c'].scene;
  rim(scene, 6.55, -.45, 1.2, 1.75, .36, 2.3, navy, .3); rim(scene, 6.55, -.09, 1.2, 1.6, .08, 2.15, 0xf0a064, .24);
  ada.scale.multiplyScalar(2.25 / new T.Box3().setFromObject(ada).getSize(V()).y); ada.position.set(6.45, .01, 1.15); ada.rotation.y = -.42;
  ada.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(ada);
  const mixer = new T.AnimationMixer(ada), clips = {}; let playing;
  library['character-female-c'].animations.forEach(c => clips[c.name] = mixer.clipAction(c));
  clips.idle.play();
  function gesture(name) {
    if (reduce.matches || !clips[name]) return;
    if (playing) playing.stop();
    playing = clips[name]; playing.reset().setLoop(T.LoopOnce); playing.fadeIn(.12).play();
  }
  mixer.addEventListener('finished', e => { e.action.fadeOut(.25); });

  // ---------------------------------------------------------------- eşit kollu terazi ve ağırlık takımı
  const scale = group(); scale.position.set(-2.69, BENCH, -.3);
  rim(scale, 0, 0, 0, 2.28, .16, 1.05, teal); rim(scale, 0, .16, 0, 2.12, .06, .95, white);
  lathe(scale, 0, .2, 0, [[.36, 0], [.36, .13], [.19, .25], [.095, 1.14], [.13, 1.25], [0, 1.28]], navy, true);
  const beam = group(scale); beam.position.y = 1.35; rim(beam, 0, 0, 0, 1.99, .105, .17, gold);
  const needle = mesh(beam, new T.ConeGeometry(.05, .42, 8), coral, 0, -.2, .15); needle.rotation.x = PI;
  const lampOk = mesh(scale, new T.SphereGeometry(.075, 16, 12), new T.MeshStandardMaterial({ color: 0x8a9a93, emissive: 0x20ff90, emissiveIntensity: 0 }), 0, .32, .42);
  const pans = [-.87, .87].map(x => {
    const pan = group(beam); pan.position.x = x;
    for (const z of [-.39, .39]) pipe(pan, [[0, .04, 0], [0, -.28, z * .6], [0, -.63, z]], .018, navy);
    lathe(pan, 0, -.76, 0, [[0, 0], [.25, 0], [.51, .12], [.51, .18], [.43, .16], [0, .09]], gold, true); return pan;
  });
  const brass = material(0xd9a03a, 1, { metalness: .35, roughness: .35 }), wSize = { 50: 1.3, 20: 1, 10: .82, 5: .66, 2: .5 };
  function weight(parent, g) {
    const w = lathe(parent, 0, 0, 0, [[0, 0], [.15, 0], [.16, .03], [.15, .2], [.07, .24], [.05, .29], [.09, .33], [.08, .38], [0, .4]], brass, true); w.scale.setScalar(wSize[g]); return w;
  }
  const trayBase = rim(scene, -2.63, BENCH, .66, 3.2, .05, .4, navy, .08);
  const tray = R.BLOCKS.map((g, i) => { const w = weight(scene, g); w.position.set(-3.95 + i * .66, BENCH + .06, .66); w.userData.add = g; return w; });
  const loaded = R.BLOCKS.flatMap(g => Array.from({ length: 4 }, () => { const w = weight(pans[1], g); w.visible = false; w.userData.g = g; return w; }));
  // Cisimle aynı hacimdeki su, sağ kefedeki bardakta durur: karşılaştırma sayıdan değil kefelerden okunur.
  const pot = group(pans[1]); pot.position.y = -.66; pot.visible = false;
  lathe(pot, 0, 0, 0, [[0, 0], [.34, 0], [.38, .86], [.4, .88]], material(0xd8fbff, .34)).renderOrder = 7;
  const potWater = mesh(pot, new T.CylinderGeometry(.34, .33, 1, 28), material(0x0d5fc4, 1), 0, 0, 0); potWater.renderOrder = 5;
  const fillPot = v => { const h = .1 + v * .0048; potWater.visible = v > 0; potWater.scale.y = h; potWater.position.y = h / 2 + .01; /* en az miktar da kefe kenarının üstünde görünür */ };
  const versusStep = s => !s.port && !s.done && ['match', 'verdict'].includes(s.step) && R.seqOf(s).includes('match') ? s.step : null;

  // ---------------------------------------------------------------- taşırma kabı ve dereceli silindir
  const glass = material(0xc0fafa, .24);
  const jug = group(); jug.position.set(-.62, BENCH + .3, -.42); const jugBase = rim(scene, -.62, BENCH, -.42, 1.35, .28, 1.2, navy, .12);
  lathe(jug, 0, 0, 0, [[0, 0], [.55, 0], [.6, .08], [.6, 1.38], [.64, 1.46]], glass);
  lathe(jug, 0, 0, 0, [[.58, 1.38], [.65, 1.4], [.65, 1.47], [.58, 1.47]], white);
  lathe(jug, 0, .03, 0, [[.58, .08], [.58, 1.29], [0, 1.29]], material(0x17cde8, .5));
  lathe(jug, 0, 0, 0, [[0, 0], [.66, 0], [.66, .1], [.57, .13]], teal);
  pipe(jug, [[.56, 1.31, .1], [.95, 1.32, .55], [1.33, 1.22, .93]], .07, white);
  const UNIT = 1.75 / 160, cyl = group(); cyl.position.set(.78, .34, .6); rim(scene, .78, 0, .6, 1.12, .32, 1.08, navy, .12);
  lathe(cyl, 0, 0, 0, [[0, .06], [.4, .06], [.4, 1.93], [.44, 1.99]], glass);
  lathe(cyl, 0, 0, 0, [[0, 0], [.5, 0], [.5, .07], [.41, .12]], gold, true);
  lathe(cyl, 0, 0, 0, [[.4, 1.92], [.45, 1.96], [.45, 2.01], [.4, 2.01]], white);
  const liquid = material(0x16b9e0, .84), fluid = mesh(cyl, new T.CylinderGeometry(.385, .385, 1, 36, 1, true), liquid);
  // Menisküs: kenarda tırmanan ince halka, ortası düz. Okuma alçak yerden yapılır.
  const skin = lathe(cyl, 0, 0, 0, [[0, 0], [.3, 0], [.35, .012], [.385, .045]], material(0x8fefff, .9, { emissive: 0x3fc7e2, emissiveIntensity: .45 }));
  const start = mesh(cyl, new T.TorusGeometry(.43, .022, 8, 40), 0xdc3a22); start.rotation.x = PI / 2;
  {
    const c = document.createElement('canvas'); c.width = 320; c.height = 1024; const g = c.getContext('2d'), y = v => 994 - v / 160 * 960;
    g.font = '900 52px system-ui'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (let v = 0; v <= 160; v += 10) {
      const big = v % 20 === 0; g.fillStyle = '#fff'; g.fillRect(150, y(v) - 6, big ? 124 : 74, 12); g.fillStyle = '#0c2f43'; g.fillRect(152, y(v) - 3.5, big ? 120 : 70, 7);
      if (big) { g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeText(v, 138, y(v)); g.fillText(v, 138, y(v)); }
    }
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const h = 1024 * (1.75 / 960), plate = mesh(cyl, new T.PlaneGeometry(320 * (1.75 / 960), h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), .02, .12 + 1.75 / 2 - (512 - 514) * (1.75 / 960), .405);
    plate.renderOrder = 7; cyl.userData.plate = plate;
  }
  // İnce batırma çubuğu: her cisimde görünür, böylece hangisinin yüzdüğünü önceden söylemez.
  const rod = group(); rod.visible = false;
  lathe(rod, 0, 0, 0, [[0, 0], [.17, 0], [.17, .025], [.03, .05], [.022, .08], [.022, 1.9], [0, 1.9]], material(0xf4f7f2), true);
  mesh(rod, new T.SphereGeometry(.07, 14, 10), coral, 0, 1.92, 0, true);
  const stream = pipe(scene, [[.71, 2.34, .5], [.78, 2.2, .56], [.78, .6, .6]], .04, material(0x3adeff, .85));

  // ---------------------------------------------------------------- dondurucu bardağı
  const cup = group(); cup.position.set(-.95, BENCH, .3);
  lathe(cup, 0, 0, 0, [[0, 0], [.4, 0], [.44, 1.36], [.47, 1.4]], glass);
  lathe(cup, 0, 0, 0, [[0, 0], [.42, 0], [.42, .05], [.4, .06]], white);
  const cupMat = material(0x24c2e4, .72), cupFill = mesh(cup, new T.CylinderGeometry(.415, .385, 1, 32), cupMat);
  const cupLine = mesh(cup, new T.TorusGeometry(.452, .017, 8, 40), 0xdc3a22, 0, 1.03, 0); cupLine.rotation.x = PI / 2;
  const iceLine = mesh(cup, new T.TorusGeometry(.462, .017, 8, 40), 0x2466c9, 0, 1.12, 0); iceLine.rotation.x = PI / 2;
  const frost = new T.InstancedMesh(new T.OctahedronGeometry(.03), new T.MeshBasicMaterial({ color: 0xffffff }), 26); scene.add(frost);
  const miniCup = cup.clone(true); miniCup.scale.setScalar(.42); miniCup.position.copy(slots.ice);

  // ---------------------------------------------------------------- tank, derinlik çizgileri, vinç
  rim(scene, CX, .02, CZ, 4.04, .34, 3.69, navy, .25); rim(scene, CX, .36, CZ, 3.96, .1, 3.62, gold, .24); rim(scene, CX, .46, CZ, 3.81, .055, 3.46, 0xe9d29a, .2);
  const tank = group(); tank.position.set(CX, 0, CZ);
  for (const side of [-1, 1]) {
    for (const front of [-1, 1]) bar(tank, [side * 1.87, .51, front * 1.67], [side * 1.87, 3.43, front * 1.67], .046, 0xdafcff);
    rim(tank, 0, 3.42, side * 1.66, 3.92, .09, .12, white); rim(tank, side * 1.87, 3.42, 0, .12, .09, 3.35, white);
    for (const [w, x, z, r] of [[3.74, 0, side * 1.67, 0], [3.34, side * 1.87, 0, PI / 2]]) {
      const pane = mesh(tank, new T.PlaneGeometry(w, TOP - .51), material(0x0fb0dc, side === 1 ? .16 : .62), x, (TOP + .51) / 2, z);
      const dry = mesh(tank, new T.PlaneGeometry(w, 3.46 - TOP), material(0xe9ffff, .13), x, (TOP + 3.46) / 2, z); dry.material.side = T.DoubleSide; dry.rotation.y = r; dry.renderOrder = 1; dry.receiveShadow = false; pane.material.side = T.DoubleSide; pane.rotation.y = r; pane.renderOrder = 1; pane.receiveShadow = false;
    }
  }
  water(CX, TOP, CZ, 3.74, 3.34, true);
  const depths = {}; // etiketlerin bağlandığı gerçek yükseklikler
  for (const [id, y] of Object.entries(LEVEL)) {
    const line = depths[id] = group(), mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 });
    for (let i = 0; i < 12; i++) bar(line, [CX - 1.86 + i * .315, y, 1.71], [CX - 1.86 + i * .315 + .19, y, 1.71], .016, mat);
  }
  for (let i = 0; i < 4; i++) model('grass', CX + (i < 2 ? -1.43 : 1.38), .5, 1.05 - i % 2 * 1.9, .66, .81 * i);
  for (const [x, z, s] of [[-.9, -1.1, .2], [1.1, 1.15, .15], [.4, -1.3, .13]]) { const p = mesh(tank, new T.DodecahedronGeometry(s), 0xb9a88d, x, .55, z, true); p.scale.y = .6; }
  const fish = [[.72, 1.15, -.95, 1], [.5, 1.6, -1.3, -1], [.38, .95, 1.25, 1]].map(([w, y, z, dir], i) => { const f = model('fish', CX, y, CZ + z, w, 0); Object.assign(f.userData, { y, dir, i }); return f; });
  bar(scene, [CX - 2.13, 0, -.6], [CX - 2.13, 5.3, -.6], .065, navy, true); bar(scene, [CX + 2.13, 0, -.6], [CX + 2.13, 5.3, -.6], .065, navy, true);
  rim(scene, CX, 5.24, -.6, 4.5, .13, .17, gold, .05);
  for (const x of [-1, 1]) bar(scene, [CX + x * 2.13, 4.64, -.6], [CX + x * 1.6, 5.27, -.6], .04, navy);
  const trolley = rim(scene, CX, 5.06, -.3, .42, .16, .82, coral, .08);
  const claw = group(), rope = mesh(scene, new T.CylinderGeometry(.02, .02, 1, 8), 0xfff3d2, CX, 4, CZ);
  lathe(claw, 0, 0, 0, [[0, .26], [.1, .24], [.13, .12], [.08, .06], [0, .06]], coral, true);
  const fingers = [0, 1, 2].map(i => { const f = group(claw); f.rotation.y = i * 2 * PI / 3 + .5; const joint = group(f); joint.position.set(.07, .1, 0); pipe(joint, [[0, 0, 0], [.2, -.05, 0], [.27, -.22, 0], [.17, -.36, 0]], .026, navy, true); return joint; });
  const lampHang = lamp.clone(true); claw.add(lampHang); lampHang.position.set(0, -.42, 0); lampHang.visible = false;
  claw.scale.setScalar(1.3);
  const flag = model('buoy-flag', CX - 1.22, TOP, 1.08, .66, PI / 2), fallen = model('buoy-flag', CX - .85, TOP, .75, .6, PI / 2);
  const halo = mesh(scene, new T.TorusGeometry(.74, .035, 8, 44), new T.MeshBasicMaterial({ color: 0xffdd50 })); halo.rotation.x = PI / 2;
  const sheetIce = rim(scene, CX, TOP - .1, CZ, 3.62, .15, 3.22, iceMat.clone(), .3); sheetIce.material.opacity = .62; sheetIce.renderOrder = 4; sheetIce.castShadow = false;
  const bottomIce = group(); { const k = [[-.95, 0, -.75], [.9, 0, -.7], [-.85, 0, .8], [.95, 0, .75], [0, .82, -.65], [-.95, .85, .4], [.95, .85, .35], [0, 0, 0]]; for (const [x, y, z] of k) { const b = group(bottomIce); b.position.set(CX + x, .52 + y, CZ + z); b.rotation.y = x + z * 2; iceBlock(b, 1.75, .9, 1.45); } }
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(.05, 8, 6), material(0xeaffff, .7), 22); scene.add(bubbles); bubbles.renderOrder = 6;
  const ripples = [0, 1].map(() => { const m = mesh(scene, new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), CX, TOP + .03, CZ); m.rotation.x = -PI / 2; m.renderOrder = 6; return m; });
  const puff = new T.InstancedMesh(new T.IcosahedronGeometry(.11, 0), material(0xe9d29a, .8), 14); scene.add(puff); puff.renderOrder = 6;
  const burst = new T.InstancedMesh(new T.OctahedronGeometry(.1), new T.MeshBasicMaterial({ color: 0xffdf58 }), 20); scene.add(burst);

  // ---------------------------------------------------------------- fener şamandırası: her bölüm bir parça ekler
  const beacon = group(); const HOME = V(-3.4, -.5, -15); beacon.position.copy(HOME); beacon.scale.setScalar(1.3);
  const parts = [1, 2, 3, 4, 5, 6, 7].map(() => group(beacon));
  for (const [i, z] of [-.84, -.42, 0, .42, .84].entries()) {
    const len = 2.5 - (i % 2) * .16, trunk = mesh(parts[0], new T.CylinderGeometry(.22, .22, len, 9), i % 2 ? 0xc27a44 : 0xb36b3a, 0, .2, z, true); trunk.rotation.z = PI / 2;
    for (const e of [-1, 1]) { const cap = mesh(parts[0], new T.CircleGeometry(.17, 9), 0xf0c48c, e * (len / 2 + .005), .2, z); cap.rotation.y = e * PI / 2; }
  }
  for (const x of [-.8, .8]) bar(parts[0], [x, .43, -1.02], [x, .43, 1.02], .05, 0xfff0c8, true);
  pipe(parts[0], [[-1.1, .35, .5], [-1.7, .1, .8], [-2.1, -.6, 1]], .04, 0xfff0c8); lathe(parts[0], -1.1, .3, .5, [[0, 0], [.13, 0], [.13, .25], [0, .25]], navy);
  lathe(parts[1], .85, .45, .15, [[0, 0], [.2, .04], [.22, .2], [.22, .5], [.13, .64], [0, .68]], coral, true);
  { const leg = [[-.55, .5], [.35, .5], [-.55, -.5], [.35, -.5]]; for (const [x, z] of leg) bar(parts[1], [x, .45, z], [-.1 + (x + .1) * .45, 2.35, z * .45], .055, white, true); for (const y of [1.05, 1.7]) { const k = 1 - (y - .45) / 1.9 * .55, m = mesh(parts[1], new T.TorusGeometry(.62 * k, .035, 6, 4), coral, -.1, y, 0); m.rotation.set(PI / 2, 0, PI / 4); } rim(parts[1], -.1, 2.35, 0, .8, .08, .8, navy); }
  { const skirt = lathe(parts[2], 0, 0, 0, [[1.66, .55], [1.95, .16], [1.74, -.14]], 0xff9d3c, true); skirt.scale.z = .98; }
  lathe(parts[3], -.1, 2.43, 0, [[.3, 0], [.3, .62]], material(0xd8fbff, .35)); lathe(parts[3], -.1, 3.04, 0, [[.42, 0], [.36, .08], [.08, .36], [0, .4]], coral, true); for (let i = 0; i < 4; i++) bar(parts[3], [-.1 + .3 * Math.cos(i * PI / 2), 2.43, .3 * Math.sin(i * PI / 2)], [-.1 + .3 * Math.cos(i * PI / 2), 3.05, .3 * Math.sin(i * PI / 2)], .025, navy);
  { const p = group(parts[4]); p.position.set(.62, 1.5, .5); p.rotation.set(.75, .35, 0); rim(p, 0, 0, 0, .95, .05, .62, 0x174f93, .04); for (let i = -1; i <= 1; i++) bar(p, [i * .24, .075, -.29], [i * .24, .075, .29], .01, 0xcfe9ff); bar(p, [-.45, .075, 0], [.45, .075, 0], .01, 0xcfe9ff); bar(parts[4], [.1, 1.35, .25], [.6, 1.48, .45], .04, navy); }
  bar(parts[5], [-.1, 3.4, 0], [-.1, 4.15, 0], .025, navy); const pennant = mesh(parts[5], new T.PlaneGeometry(.72, .4, 8, 1), material(0xffc23f), .27, 3.92, 0); pennant.material.side = T.DoubleSide;
  const light = mesh(parts[6], new T.SphereGeometry(.19, 18, 12), new T.MeshStandardMaterial({ color: 0xfff1b0, emissive: 0xffc23a, emissiveIntensity: .8 }), -.1, 2.72, 0);
  const beams = group(parts[6]); beams.position.set(-.1, 2.72, 0);
  for (const r of [0, PI]) { const c = new T.ConeGeometry(1.5, 11, 24, 8, true); c.translate(0, -5.5, 0); { const y = c.attributes.position, tint = []; for (let i = 0; i < y.count; i++) { const k = (1 + y.getY(i) / 11) ** 1.4; tint.push(k, k, k); } c.setAttribute('color', new T.Float32BufferAttribute(tint, 3)); } const m = mesh(beams, c, new T.MeshBasicMaterial({ color: 0xffdf8a, vertexColors: true, transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false, fog: false, blending: T.AdditiveBlending })); m.rotation.z = PI / 2 - .03; m.rotation.y = r; m.receiveShadow = false; const holder = group(beams); holder.rotation.y = r; m.rotation.y = 0; holder.add(m); }
  const glow = new T.PointLight(0xffc75e, 0, 14, 1.3); glow.position.set(-.1, 3, .6); parts[6].add(glow);
  const deckGlow = new T.PointLight(0xffd9a0, 0, 16, 1.2); deckGlow.position.set(1, 4.6, 3); scene.add(deckGlow);
  const wreck = model('buoy', HOME.x, -.95, HOME.z, 1.1); wreck.rotation.set(.3, .2, .95);

  // ---------------------------------------------------------------- toplu çizim
  // Birlikte duran parçalar tek ağda birleşir. Düz renkli Kenney dokusu köşe rengine çevrilir, böylece tablet az çağrı çizer.
  const pixels = new Map(), tone = new T.Color(), uvAt = new T.Vector2(), at3 = V(), n3 = V();
  function sampler(map) {
    if (!pixels.has(map.image)) { const c = document.createElement('canvas'); c.width = map.image.width; c.height = map.image.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(map.image, 0, 0); pixels.set(map.image, g.getImageData(0, 0, c.width, c.height)); }
    const d = pixels.get(map.image); map.updateMatrix();
    return (u, v) => { uvAt.set(u, v); map.transformUv(uvAt); const i = 4 * (Math.min(d.height - 1, Math.floor(uvAt.y * d.height)) * d.width + Math.min(d.width - 1, Math.floor(uvAt.x * d.width))); return tone.setRGB(d.data[i] / 255, d.data[i + 1] / 255, d.data[i + 2] / 255, T.SRGBColorSpace); };
  }
  function bake(root, ...skip) {
    root.updateWorldMatrix(true, true);
    const inverse = root.matrixWorld.clone().invert(), buckets = new Map();
    (function walk(o) {
      if (skip.includes(o)) return;
      const a = o.material;
      if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !Array.isArray(a) && !a.isShaderMaterial) {
        const plain = a.isMeshStandardMaterial && !a.transparent && !a.metalness && !a.emissive.getHex() && !a.flatShading;
        const k = (plain ? 'plain' + a.side + (a.roughness > .8) : a.uuid) + o.castShadow + o.renderOrder;
        if (!buckets.has(k)) buckets.set(k, { plain, list: [] }); buckets.get(k).list.push(o);
      }
      o.children.forEach(walk);
    })(root);
    for (const { plain, list } of buckets.values()) {
      if (list.length < 2) continue;
      const pos = [], nor = [], col = [];
      for (const o of list) {
        const g = o.geometry; if (!g.attributes.normal) g.computeVertexNormals();
        const m = inverse.clone().multiply(o.matrixWorld), nm = new T.Matrix3().getNormalMatrix(m), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, look = plain && o.material.map ? sampler(o.material.map) : null, base = o.material.color, count = g.index ? g.index.count : p.count;
        for (let i = 0; i < count; i++) {
          const j = g.index ? g.index.getX(i) : i;
          at3.fromBufferAttribute(p, j).applyMatrix4(m); n3.fromBufferAttribute(n, j).applyMatrix3(nm).normalize();
          pos.push(at3.x, at3.y, at3.z); nor.push(n3.x, n3.y, n3.z);
          if (plain) { if (look) look(uv.getX(j), uv.getY(j)).multiply(base); else tone.copy(base); col.push(tone.r, tone.g, tone.b); }
        }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      if (plain) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      const o = list[0], m = new T.Mesh(g, plain ? new T.MeshStandardMaterial({ vertexColors: true, roughness: o.material.roughness > .8 ? 1 : .57, side: o.material.side }) : o.material);
      m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder;
      list.forEach(x => x.removeFromParent()); root.add(m);
    }
    return root;
  }
  const bakeStart = performance.now();
  [boat, ...buoys, ...fish, flag, fallen, wreck, rod, bottomIce, miniCup, items.log, items.logS, items.apple, items.marble, items.eraser, items.ice, ...hulls, ...clouds, ...Object.values(depths)].forEach(o => bake(o));
  bake(lamp, bulb); bake(lampHang); bake(items.capsule, sandFill); bake(claw, lampHang, ...fingers);
  bake(jug); bake(cyl, fluid, skin, start, cyl.userData.plate); bake(cup, cupFill, cupLine, iceLine);
  pans.forEach(p => bake(p, ...loaded)); bake(beam, ...pans); bake(scale, beam, lampOk);
  parts.forEach(p => bake(p, light, beams, glow, pennant));
  bake(scene, ada, boat, ...buoys, ...fish, flag, fallen, wreck, rod, bottomIce, miniCup, ...Object.values(items), ...clouds, ...gulls, ...Object.values(depths), claw, rope, jug, jugBase, cyl, cup, scale, ...tray, trayBase, stream, beacon, ring, halo, sheetIce, ...ripples);
  const bakeMs = Math.round(performance.now() - bakeStart);

  const bench3 = createBench({ scene, mesh, rim, lathe, material, group, buoyancy, stepSim, settle: z => settle(z), reduce, BENCH, TOP, MID, FLOOR, CX, CZ });
  const partNo = id => +id.slice(-2) - 1;

  // ---------------------------------------------------------------- durum
  let state, q, active = null, from = V(), dest = V(), hold = 'shelf', key = '', at = 0, delay = 0, celebrate = -1e5, prev = 0, lost = false, paused = false;
  let sim = null, tilt = 0, tiltV = 0, dusk = 0, free = null, sizeFrom = 1, sizeTo = 1, errAt = 0, partAt = 0, shown = 0;
  let yaw = 0, pitch = 0, zoom = 1, pose = null, want, peak = 0, triangles = 0, calls = 0, first = 0;
  const S = (x, y, z, w, h, p, a) => ({ x, y, z, w, h, p, a });
  const POSES = {
    all: S(1.05, 1.35, .1, 13.4, 7.9, .46, .14), shelf: S(-.9, 1.05, .5, 9.6, 6.6, .52, .12), tank: S(3.95, 2.3, 0, 8.3, 6.9, .24, .06), drop: S(3.88, 1.98, 0, 7.4, 5.1, .1, .05), scale: S(-2.6, 1.42, .2, 4.5, 3.9, .3, .05),
    bench: S(-.55, 1.6, .1, 6.2, 4.7, .4, .08), read: S(.72, 1.13, .6, 2.7, 2.7, .07, 0), cup: S(-.95, 1.35, .3, 3.6, 3.2, .3, .06), shape: S(-1.1, 1.05, .3, 4.4, 3.6, .55, .1),
    tune: S(3.95, 2.25, 0, 8.3, 6.9, .22, .06), port: S(-3.4, 2.15, -15, 8.6, 8.2, .17, .14), match: S(-1.35, 1.2, .3, 6.2, 3.6, .2, .02), versus: S(-1.15, 1.55, .3, 6.3, 4, .24, .04), night: S(.5, 1.3, -2.4, 16, 9.4, .3, .1)
  };
  function poseFor(s) {
    if (s.done) return POSES.night;
    if (s.port) return portPose(built(s) + 1);
    if (R.level(s).fresh) return bench3.pose(s, R.task(s));
    if (versusStep(s)) return versusStep(s) === 'match' ? POSES.match : POSES.versus;
    if (s.step === 'pick') return s.li === 0 && s.ti === 0 ? POSES.all : POSES.shelf;
    if (s.step === 'weigh' || s.step === 'balance') return s.step === 'weigh' ? POSES.all : POSES.scale;
    if (s.step === 'immerse') return POSES.bench;
    if (s.step === 'read' || s.step === 'match') return POSES.read;
    if (s.step === 'density') return hold === 'cyl' || hold === 'jug' ? POSES.bench : POSES.tank;
    if (s.step === 'freeze') return POSES.cup;
    if (s.step === 'tune') return POSES.tune;
    if (s.step === 'shape') return s.trial ? POSES.drop : POSES.shape;
    if (['release', 'observe', 'winter'].includes(s.step)) return POSES.drop;
    return POSES.tank;
  }
  // Şamandırada en üstteki kurulu parça: alttakiler de görünür, doğrudan açılan bölümde parça havada kalmaz.
  const built = s => Math.max(-1, s.mend ?? -1, ...[...s.parts, ...R.ORDER.slice(0, R.ORDER.indexOf(R.level(s).id))].map(partNo).filter(n => n < 6), s.parts.includes(R.LEVELS[6].id) ? 6 : -1);
  const portPose = n => ({ ...POSES.port, y: n < 2 ? .5 : n < 4 ? 1.5 : 2.15, w: n < 2 ? 5.2 : 8.6, h: n < 2 ? 4 : n < 4 ? 6.2 : 8.2 });
  // Düğmeler varılacak kadraja göre yerleşir: kamera yoldayken kaymaz, üst üste binmez.
  const labels = camera.clone();
  function cameraPose() { aim(camera, pose); aim(labels, want || pose); }
  function aim(camera, c) {
    const aspect = box.clientWidth / Math.max(1, box.clientHeight), tan = Math.tan(33 * PI / 360);
    const distance = Math.max(c.h / (2 * tan), c.w / (2 * tan * aspect)) / zoom, p = clamp(c.p + pitch, .05, 1.1), a = c.a + yaw;
    const target = V(c.x, c.y, c.z);
    camera.position.copy(target).addScaledVector(V(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)), distance);
    camera.lookAt(target); camera.aspect = aspect; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  function resize() { renderer.setSize(box.clientWidth, box.clientHeight, false); if (pose) cameraPose(); relayout(); }
  function project(x, y, z, eye = labels) { const p = V(x, y, z).project(eye); return [(1 + p.x) * box.clientWidth / 2, (1 - p.y) * box.clientHeight / 2]; }

  const HANG = 3.62;
  const raw = () => active === items.clay ? hulls[state?.hull || 0].userData.height : active.userData.height;
  // Tankta cisim yakın plan için büyür; oran bütün gövdelerde aynıdır.
  const big = o => o === items.clay ? 1.3 : Math.min(1.5, .95 / o.userData.height);
  const height = () => raw() * big(active);
  function buoyancy(d, h, solid) { return { y: MID - h / 2, v: 0, d, h, solid, t: 0 }; }
  function stepSim(z, dt) {
    const x = clamp((TOP - z.y) / z.h, 0, 1), f = SOLIDS[z.solid](x), push = f / z.d - 1;
    const a = 3.4 * push / (Math.abs(push) + .1) ** .5 - (f > 0 ? 2.3 : .1) * z.v;
    if (z.up === undefined && z.y + z.h > TOP) z.up = z.t;
    z.v += a * dt; z.y += z.v * dt; z.t += dt;
    if (z.y < FLOOR) { z.y = FLOOR; z.hit ??= z.t; z.v = Math.abs(z.v) > .5 ? -z.v * .18 : 0; }
  }
  const settle = z => { for (let i = 0; i < 1500; i++) stepSim(z, 1 / 60); return z; };
  function startSim(d) {
    const solid = active === items.clay ? (state.hull ? 'hull' : 'sphere') : active.userData.solid;
    sim = buoyancy(d, height(), solid); if (reduce.matches) settle(sim);
    if (d !== 1) for (let i = 0; i < 22; i++) seeds[i] = [Math.sin(i * 7.1) * .28, Math.cos(i * 3.7) * .28, i * .045];
  }
  const seeds = [];
  function goTo(where, wait = 0) {
    from.copy(active.position); sizeFrom = active.scale.x; at = performance.now(); delay = wait; hold = where; sim = null; sizeTo = ['claw', 'mid'].includes(where) ? big(active) : 1;
    if (where === 'shelf') dest.copy(slots[active.userData.id]);
    if (where === 'claw') dest.set(CX, HANG, CZ);
    if (where === 'mid') dest.set(CX, MID - height() / 2, CZ);
    if (where === 'jug') dest.set(jug.position.x, jug.position.y + .2, jug.position.z);
    if (where === 'cyl') { sizeTo = Math.min(1, .52 / active.userData.width); dest.set(cyl.position.x, cyl.position.y + .13, cyl.position.z); }
    if (where === 'cup') dest.copy(slots.ice);
    if (where === 'bench') { dest.set(-1.1, BENCH, .3); sizeTo = 1.35; }
  }
  function update(s) {
    const old = state; state = s; q = R.task(s);
    const obj = ORDER.includes(q.obj) ? q.obj : null, next = obj && items[obj], nextKey = s.done ? 'done' : q.id + ':' + s.ti + ':' + s.li + (s.port ? 'port' : s.step) + (s.trial || '') + (s.lamp ? 'L' : '');
    if (s.done && key !== 'done') { jug.visible = jugBase.visible = true; if (active) active.position.copy(slots[active.userData.id]); active?.scale.setScalar(1); active = null; sim = null; }
    if (key !== nextKey) {
      const fresh = active !== next || !old || old.step === 'pick' || s.step === 'pick';
      if (active && active !== next) { active.position.copy(slots[active.userData.id]); active.scale.setScalar(1); active.rotation.z = 0; }
      key = nextKey;
      if (!s.done) {
        active = next;
        if (active && !s.port) {
          if (!active.parent) scene.add(active);
          const step = s.step, wet = ['read', 'match', 'density'].includes(step) && ['full', 'tune'].includes(q.kind);
          if (step === 'pick') { goTo('shelf'); if (fresh) active.position.copy(dest), from.copy(dest); active.scale.setScalar(1); }
          else if (step === 'freeze') goTo('cup');
          else if (step === 'claim') { if (q.kind === 'ice') active.position.set(cup.position.x, cup.position.y + .3, cup.position.z); goTo('claw', q.kind === 'ice' ? 1700 : 0); }
          else if (step === 'weigh') goTo('claw');
          else if (step === 'balance') goTo('pan');
          else if (step === 'immerse') goTo(q.kind === 'tune' ? 'claw' : 'pan');
          else if (versusStep(s) === 'verdict') goTo('pan');
          else if (wet) { const w = q.initial ? 'cyl' : 'jug'; if (hold !== w) goTo(w); else at = -1e6; }
          else if (step === 'density' || step === 'verdict') { if (hold !== 'claw') goTo('claw'); }
          else if (step === 'release') goTo('mid');
          else if (step === 'winter') { if (!sim) { active.position.set(CX, 0, CZ); active.scale.setScalar(big(active)); startSim(q.d); } hold = 'free'; }
          else if (step === 'tune') { if (s.trial) { hold = 'free'; active.position.x = CX; active.scale.setScalar(big(active)); startSim(R.sandMass(s) / q.v); } else goTo('claw'); }
          else if (step === 'shape') { if (s.trial) { hold = 'free'; active.scale.setScalar(big(active)); startSim((s.trial === 'float' ? q.m : R.boatMass(s)) / R.HULLS[s.hull]); if (s.trial === 'stay') sim.leak = true; } else goTo('bench'); }
          else if (step === 'observe') { if (!sim || q.kind !== 'ice') { active.scale.setScalar(big(active)); hold = 'free'; startSim(q.kind === 'taka' ? R.boatMass(s) / R.HULLS[s.hull] : q.kind === 'tune' ? 1 : q.d); } celebrate = performance.now() + 1300; at = performance.now(); }
          if (step === 'immerse') gesture('emote-yes');
          if (step === 'pick' && old) gesture('interact-right');
          if (step === 'observe') gesture(s.claim && s.claim.flag !== q.result ? 'jump' : 'emote-yes');
        }
        if (s.port) { celebrate = -1e5; partAt = performance.now() + 700; gesture('jump'); }
      }
    }
    if (s.err && (!old || old !== s || errAt !== s.turn)) { errAt = s.turn; if (s.events.some(e => e.type === 'attempt')) gesture('emote-no'); }
    // görünür parçalar
    shown = s.parts.length; const top = built(s), idx = i => s.done || i <= top;
    parts.forEach((p, i) => p.visible = i === 6 ? s.done || s.parts.includes(R.LEVELS[6].id) : idx(i));
    wreck.visible = !idx(0);
    const inClaim = ['claim', 'verdict', 'float', 'predict'].includes(s.step) && !s.port && !s.done;
    for (const id in depths) depths[id].visible = inClaim || s.step === 'release' || s.step === 'tune';
    flag.visible = !s.port && !s.done && !!s.flag && !!obj && s.step !== 'shape' && s.step !== 'winter' && !(s.step === 'observe' && q.kind === 'taka') && !(q.kind === 'ice' && s.step === 'observe');
    fallen.visible = !s.port && !s.done && s.step === 'observe' && !!s.claim && s.claim.flag !== q.result && q.kind === 'full' || (s.step === 'observe' && q.kind === 'same' && s.claim.flag !== q.result && !s.port && !s.done);
    ring.visible = s.step === 'pick' && !s.port && !s.done && !!obj; if (obj) ring.position.set(slots[obj].x, .4, 2.05);
    halo.visible = !!s.err && !!obj;
    const spot = /E_(READ|FINAL_READ|SIZE_ONLY)/.test(s.err || '') ? [cyl.position.x, cyl.position.y + .12 + (q.initial + q.v) * UNIT, cyl.position.z, .7] : /E_(MASS_ONLY)/.test(s.err || '') ? [scale.position.x - .87, 1.55, scale.position.z, .8]
      : s.err === 'E_TUNE' || s.err === 'E_SHAPE' ? [CX, s.trial === 'float' ? TOP : .62, CZ, 1.1] : [CX, HANG - .05, CZ, .85];
    halo.position.set(spot[0], spot[1], spot[2]); halo.scale.setScalar(spot[3]);
    sheetIce.visible = q.kind === 'ice' && ['winter', 'observe'].includes(s.step) && !s.sunk && !s.port && !s.done; bottomIce.visible = s.sunk && !s.port && !s.done;
    const usesCup = q.kind === 'ice' && !s.port && !s.done; cup.visible = usesCup && s.step !== 'pick'; miniCup.visible = !cup.visible; jug.visible = jugBase.visible = !cup.visible; items.ice.visible = usesCup && !['pick', 'freeze'].includes(s.step) && !s.sunk;
    hulls.forEach((h, i) => h.visible = i === (q.kind === 'taka' && !s.done ? s.hull : 0));
    lampHang.visible = q.kind === 'taka' && s.step === 'shape' && s.lamp && s.trial === 'float' && !s.port && !s.done;
    lamp.visible = q.kind === 'taka' && s.lamp && !s.done && !s.port && !lampHang.visible; if (lamp.visible) { const h = hulls[s.hull]; lamp.position.set(-.1, h.userData.inner || 0, 0); }
    const sand = q.kind === 'tune' ? R.sum(s.blocks) : s.done ? 30 : q.obj === 'capsule' ? 42 : 0; sandFill.visible = sand > 0; sandFill.scale.y = Math.max(.001, sand / 190); sandFill.position.y = .11 + sand / 380;
    const onScale = q.kind === 'full' && ['balance', 'immerse', 'read', 'density'].includes(s.step) && !s.port && !s.done;
    loaded.forEach(w => w.visible = false);
    if (onScale) { const used = {}; s.blocks.forEach((g, i) => { used[g] = (used[g] || 0) + 1; const w = loaded.filter(x => x.userData.g === g)[used[g] - 1]; if (!w) return; w.visible = true; const a = i * 2.2 + .6, r = s.blocks.length === 1 ? 0 : .24; w.position.set(Math.cos(a) * r, -.66 + Math.floor(i / 5) * .18, Math.sin(a) * r); }); }
    lampOk.material.emissiveIntensity = onScale && R.sum(s.blocks) === q.m ? 1.6 : 0;
    pot.visible = !!versusStep(s); if (pot.visible) fillPot(s.step === 'verdict' ? q.v : R.sum(s.job.cup || []));
    const work = bench3.update(s, q);
    scale.visible = cyl.visible = trayBase.visible = !work; for (const w of tray) w.visible = !work;
    for (const id of ORDER) if (id !== 'ice') items[id].visible = !work;
    if (work) { jug.visible = jugBase.visible = cup.visible = miniCup.visible = items.ice.visible = rod.visible = ring.visible = halo.visible = false; }
    want = poseFor(s); if (!pose) pose = { ...want };
    if (reduce.matches) { pose = { ...want }; }
    cameraPose();
  }

  // ---------------------------------------------------------------- dokunma
  const pointers = new Map(); let hand = null, origin, drag = false, startDist = 0, z0 = 1, picked = null;
  const gap = () => { const [a, b] = pointers.values(); return Math.hypot(a.x - b.x, a.y - b.y); };
  const coords = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const rayAt = p => { const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(p.x / box.clientWidth * 2 - 1, 1 - p.y / box.clientHeight * 2), camera); return ray; };
  const TAP = { pick: 'pick', weigh: 'weigh', immerse: 'immerse', release: 'release', freeze: 'freeze' };
  function targetFor() {
    if (state.step === 'pick') return [CX, HANG, CZ, 260];
    if (state.step === 'weigh') return [scale.position.x - .87, 1.7, scale.position.z, 110];
    if (state.step === 'immerse') return q.initial ? [cyl.position.x, 2.3, cyl.position.z, 120] : [jug.position.x, 2.5, jug.position.z, 120];
    return null;
  }
  canvas.onpointerdown = e => {
    if (!state) return;
    canvas.setPointerCapture(e.pointerId); const p = coords(e); pointers.set(e.pointerId, p); origin = p;
    if (pointers.size === 2) { startDist = gap(); z0 = zoom; drag = false; hand = null; return; }
    const ray = rayAt(p); picked = null; drag = false;
    if (state.done) { picked = ORDER.map(id => items[id]).find(o => (o.visible || o === items.ice) && ray.intersectObject(o === items.ice ? miniCup : o, true).length); return; }
    if (state.port) return;
    if (bench3.on) { picked = bench3.hit(ray); drag = picked === 'saw' || picked === 'thing' || picked === 'carry'; return; }
    if (state.step === 'balance') { const hit = ray.intersectObjects(tray, false)[0]; if (hit) { picked = hit.object; return; } }
    if (active) drag = ['pick', 'weigh', 'immerse', 'claim', 'verdict', 'release'].includes(state.step) && ray.intersectObject(active, true).length > 0;
    if (state.step === 'freeze' && ray.intersectObject(cup, true).length) picked = cup;
  };
  canvas.onpointermove = e => {
    if (!pointers.has(e.pointerId)) return;
    const old = pointers.get(e.pointerId), p = coords(e); pointers.set(e.pointerId, p);
    if (pointers.size === 2) zoom = clamp(z0 * gap() / Math.max(1, startDist), .8, 1.55);
    else if (drag && picked === 'carry') { if (Math.hypot(p.x - origin.x, p.y - origin.y) > 12) bench3.carry(rayAt(p)); }
    else if (drag && bench3.on) { const id = Math.hypot(p.x - origin.x, p.y - origin.y) > 12 && bench3.markAt(rayAt(p)); if (id && id !== 'mark-' + state.mark && id !== 'flag-' + state.flag) act(id); }
    else if (drag && state.step !== 'release') {
      const z = active.position.clone().project(camera).z;
      hand = V(p.x / box.clientWidth * 2 - 1, 1 - p.y / box.clientHeight * 2, z).unproject(camera);
      if (!['claim', 'verdict'].includes(state.step) || Math.hypot(p.x - origin.x, p.y - origin.y) < 18) return;
      const near = Object.keys(LEVEL).sort((a, b) => Math.abs(project(CX, LEVEL[a], CZ, camera)[1] - p.y) - Math.abs(project(CX, LEVEL[b], CZ, camera)[1] - p.y))[0];
      if (state.flag !== near) act('flag-' + near);
    } else if (!drag && !picked) { yaw = clamp(yaw - (p.x - old.x) * .005, -.6, .6); pitch = clamp(pitch + (p.y - old.y) * .003, -.3, .5); }
    cameraPose(); relayout();
  };
  canvas.onpointerup = e => {
    const p = coords(e), still = Math.hypot(p.x - origin.x, p.y - origin.y) < 15;
    if (pointers.size === 1 && bench3.on) { if (picked === 'carry') { const id = bench3.release(rayAt(p), still); if (id) act(id); }
      else { const id = picked === 'thing' ? bench3.markAt(rayAt(p)) : picked; if (picked && still && picked !== 'saw' && id && id !== 'flag-' + state.flag) act(id); } }
    else if (pointers.size === 1) {
      if (picked && still) { if (state.done) drop(picked); else if (picked === cup) act('freeze'); else act('add-' + picked.userData.add); }
      else if (drag && TAP[state.step]) { const t = targetFor(), xy = t && project(t[0], t[1], t[2], camera); if (still || t && Math.hypot(p.x - xy[0], p.y - xy[1]) < t[3]) { if (!still) active.position.copy(hand || active.position); act(TAP[state.step]); } }
    }
    pointers.delete(e.pointerId); drag = false; hand = null; picked = null;
  };
  canvas.onpointercancel = e => { if (picked === 'carry') bench3.release(rayAt(coords(e)), false); pointers.delete(e.pointerId); drag = false; hand = null; picked = null; };
  // Küçük modülün üstündeki “−” düğmesinden başlayan sürükleme de modülü taşır; kısa dokunuş yine çıkarır.
  let pull = null, pulled = -1e9;
  document.getElementById('hot').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-take]');
    if (b && !pull && bench3.on) pull = { id: e.pointerId, act: b.dataset.gaAction, x: e.clientX, y: e.clientY, on: false };
  });
  window.addEventListener('pointermove', e => {
    if (e.pointerId !== pull?.id) return;
    if (!pull.on) { if (Math.hypot(e.clientX - pull.x, e.clientY - pull.y) <= 12) return; if (!bench3.take(pull.act)) { pull = null; return; } pull.on = true; }
    bench3.carry(rayAt(coords(e)));
  });
  const pullEnd = (e, cancel) => {
    if (e.pointerId !== pull?.id) return;
    const was = pull; pull = null;
    if (!was.on) return;
    pulled = performance.now();
    const id = bench3.release(rayAt(coords(e)), false); if (id && !cancel) act(id);
  };
  window.addEventListener('pointerup', e => pullEnd(e, false));
  window.addEventListener('pointercancel', e => pullEnd(e, true));
  // Sürükleme düğmenin üstünde biterse ardından gelen tık ikinci kez çıkarmasın.
  window.addEventListener('click', e => { if (performance.now() - pulled < 300 && e.target.closest?.('[data-take]')) { pulled = -1e9; e.stopPropagation(); } }, true);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost) return; lost = true; fail(); });
  // Serbest deney: oyun bitince raftaki her cisim tanka bırakılabilir.
  function drop(o) {
    if (active) { active.position.copy(slots[active.userData.id]); active.scale.setScalar(1); if (active === items.ice) { active.visible = false; miniCup.visible = true; } }
    active = o; if (o === items.ice) { o.visible = true; miniCup.visible = false; o.position.copy(slots.ice); }
    const d = { log: .5, logS: .5, marble: 2.5, capsule: 1, eraser: 1.3, ice: .92, apple: .8, clay: 1.5 }[o.userData.id];
    goTo('mid'); free = { d, at: performance.now() + 1500 };
  }

  // ---------------------------------------------------------------- kare döngüsü
  const M = new T.Matrix4(), panPos = V();
  function loop(now) {
    if (lost) return;
    requestAnimationFrame(loop);
    if (!state || paused || document.hidden) return;
    const still = reduce.matches, wide = Math.min(.5, (now - prev) / 1000), dt = Math.min(.05, wide); prev = now;
    const t = still ? 0 : now / 1000, ease = u => u * u * (3 - 2 * u);
    // kamera
    const lag = q.kind === 'ice' && state.step === 'claim' && now - at < 1700 && !still ? POSES.cup : want;
    for (const k in lag) pose[k] = still || Math.abs(lag[k] - pose[k]) < .002 ? lag[k] : mix(pose[k], lag[k], 1 - Math.exp(-wide * 4.2));
    cameraPose(); relayout();
    clock.value = t;
    // deniz, gemi, şamandıra
    const arrive = state.done ? clamp((now - at) / 9000, 0, 1) : 0; if (state.done && key === 'done' && !state._seen) { state._seen = 1; }
    { const k = still ? 1 : ease(arrive); boat.position.set(state.done ? mix(-17, -6, k) : -7.4, -.65 + .066 * Math.sin(t), state.done ? mix(-13, -6.6, k) : -6.2); } boat.rotation.z = .04 * Math.sin(t);
    buoys.forEach((b, i) => b.rotation.z = .08 * Math.sin(t * 1.3 + i));
    beacon.position.set(HOME.x, HOME.y - .26 - .014 * shown + .06 * Math.sin(t * .9), HOME.z); beacon.rotation.set(.025 * Math.sin(t * .8), .35, .03 * Math.cos(t * .7));
    wreck.position.x = HOME.x + .5 * Math.sin(t * .35); wreck.rotation.z = .95 + .1 * Math.sin(t);
    if (state.port && parts[state.li]) { const p = parts[state.li], u = still ? 1 : clamp((now - partAt) / 900, 0, 1), k = ease(u); p.position.y = (1 - k) * 3.4 + (u < 1 ? 0 : Math.max(0, .12 * Math.sin((now - partAt - 900) / 90) * Math.exp(-(now - partAt - 900) / 300))); p.visible = u > 0; }
    else parts.forEach(p => p.position.y = 0);
    pennant.rotation.y = .25 * Math.sin(t * 2.2);
    const goal = state.done ? 1 : state.port && state.li === 6 ? .62 : 0; dusk = still ? goal : mix(dusk, goal, 1 - Math.exp(-dt * 1.1));
    night.value = dusk; scene.background.lerpColors(daySky, nightSky, dusk); scene.fog.color.copy(scene.background);
    sun.intensity = mix(2.32, .42, dusk); hemi.intensity = mix(1.86, .78, dusk); deckGlow.intensity = dusk * 14;
    const lit = state.done ? 1 : 0; beams.visible = !!lit; beams.rotation.y = t * .45 + .5; glow.intensity = lit * 26; light.material.emissiveIntensity = lit ? 2.6 : .3;
    clouds.forEach((c, i) => c.position.x += still ? 0 : dt * (.12 + i * .03)); cloudMat.color.setHex(0xffffff).lerp(nightSky, dusk * .75); cloudMat.emissiveIntensity = .22 * (1 - dusk);
    gulls.forEach(g => { const i = g.userData.i, a = t * .22 + i * 1.1; g.position.set(-2 + 9 * Math.cos(a), 5.4 + i * .5 + .3 * Math.sin(t + i), -11 + 4 * Math.sin(a)); g.rotation.y = -a; g.userData.w.forEach((w, k) => w.rotation.z = (k ? -1 : 1) * (.12 + .32 * Math.sin(t * 4 + i))); g.visible = dusk < .5; });
    // balıklar
    fish.forEach(f => { const { y, dir, i } = f.userData, a = t * (.5 + i * .13) + i * 2, squeezed = state.sunk && !state.done && !state.port; f.position.x = CX + 1.15 * Math.sin(a); f.rotation.y = Math.cos(a) * dir < 0 ? (dir > 0 ? PI : 0) : (dir > 0 ? 0 : PI); f.position.y = squeezed ? 2.42 + .05 * Math.sin(t * 5 + i) : y + .05 * Math.sin(t * 1.4 + i); f.rotation.y = Math.cos(a) < 0 ? PI : 0; });
    // terazi: kol, kütle farkıyla orantılı eğilir
    const loadedNow = q.kind === 'full' && hold === 'pan' && !state.port && !state.done;
    // Kap doldurulurken kol kilitlidir (deneyerek dengeleme olmaz); kanıt adımında serbest kalır.
    const pair = versusStep(state), gap = pair === 'verdict' ? q.v - q.m : 0;
    const diff = pair ? Math.sign(gap) * Math.min(1, Math.max(.5, Math.abs(gap) / 50)) * (gap ? 1 : 0) : loadedNow ? clamp((R.sum(state.blocks) - q.m) / 26, -1, 1) : ['read', 'density'].includes(state.step) && q.kind === 'full' && !state.port ? clamp(R.sum(state.blocks) / 26, -1, 1) : 0;
    const goalTilt = -diff * .2; // sağ ağırsa sağ kol iner
    if (still) { tilt = goalTilt; tiltV = 0; } else { tiltV += ((goalTilt - tilt) * 42 - tiltV * 4.4) * dt; tilt += tiltV * dt; }
    beam.rotation.z = tilt; pans.forEach(p => p.rotation.z = -tilt); scale.updateMatrixWorld(true);
    const clear = want === POSES.read || want === POSES.match; if (!bench3.on) for (const id of ['apple', 'clay']) items[id].visible = active === items[id] || !clear; // silindirin önü açık kalsın
    bench3.tick(now, dt);
    // etkin cisim
    if (active) {
      const u = still ? 1 : clamp((now - at - delay) / 850, 0, 1), k = ease(u), o = active, h = height();
      if (free && now > free.at) { hold = 'free'; startSim(free.d); free = null; }
      if (hold === 'free' && sim) {
        if (!still) { const step = Math.min(.25, wide), n = Math.max(1, Math.round(step / .008)); for (let i = 0; i < n; i++) stepSim(sim, step / n); }
        if (sim.leak && (sim.t > 1.3 || still)) { sim.d = 1.35; if (still) { settle(sim); } }
        o.position.set(CX, sim.y, CZ); o.rotation.z = sim.y > FLOOR + .02 ? .05 * Math.sin(t * 1.9) * (sim.d < 1 ? 1 : .4) : mix(o.rotation.z, 0, .2);
      } else {
        if (hold === 'pan') { pans[0].getWorldPosition(panPos); dest.set(panPos.x, panPos.y - .66, panPos.z); }
        o.position.lerpVectors(from, dest, k); o.position.y += Math.sin(PI * u) * (hold === 'mid' ? 0 : hold === 'cyl' || hold === 'jug' ? 1.5 : 1.1);
        o.scale.setScalar(mix(sizeFrom, sizeTo, k)); o.rotation.z = 0;
        if (hold === 'claw') { o.position.y += .03 * Math.sin(t * 2.1); }
        if (hand && drag) { o.position.copy(hand); o.position.y -= h / 2; }
      }
      // kıskaç cismi tutar, bırakınca açılıp yükselir
      const gripping = ['claw', 'mid'].includes(hold) && !hand; let clawY = gripping && (u > .55 || hold === 'mid') ? o.position.y + h - .03 : hold === 'free' && sim ? mix(MID + h / 2, 4.4, still ? 1 : clamp(sim.t / .9, 0, 1)) : 4.4;
      if (lampHang.visible) clawY = 4.2;
      claw.position.set(CX, still ? clawY : mix(claw.position.y || 4.4, clawY, gripping && u >= 1 ? 1 : .3), CZ);
      const open = lampHang.visible ? .2 : gripping && u > .7 ? .28 - Math.min(.25, .2 * o.userData.width) : -.55; fingers.forEach(f => f.rotation.z = still ? -open * .6 : mix(f.rotation.z, -open * .6, .25));
      claw.visible = true;
      rod.visible = (hold === 'jug' || hold === 'cyl') && u > .55; if (rod.visible) rod.position.set(o.position.x, o.position.y + raw() * o.scale.y + (still ? 0 : (1 - clamp((u - .55) / .35, 0, 1)) * 1.6), o.position.z);
      cyl.userData.plate.material.depthTest = !['read', 'match'].includes(state.step); cyl.userData.plate.visible = !['claim', 'verdict', 'release'].includes(state.step) || state.port;
      // silindir ve akış
      // Bölmesiz yolda silindiri okuma adımı 'match'tir.
      const way = R.seqOf(state), readStep = way.includes('match') ? 'match' : 'read';
      const after = way.indexOf(state.step) >= way.indexOf(readStep) && way.includes(readStep) && !state.done, seen = after || state.port;
      const rise = state.step === readStep ? (q.initial ? clamp((u - .6) / .4, 0, 1) : still ? 1 : clamp((now - at - 700) / 1100, 0, 1)) : seen ? 1 : 0;
      const amount = Math.max(.01, (state.done ? 0 : q.initial) + (state.done ? 0 : q.v) * (way.includes(readStep) ? rise : 0));
      const isTube = way.includes(readStep); fluid.visible = skin.visible = isTube && amount > .5 && !state.done; fluid.scale.y = amount * UNIT; fluid.position.y = .12 + amount * UNIT / 2; skin.position.y = .12 + amount * UNIT;
      start.visible = isTube && !!q.initial && !state.done; start.position.y = .12 + q.initial * UNIT;
      stream.visible = state.step === readStep && !q.initial && rise > 0 && rise < 1 && !still;
      // bardak donması
      const cold = q.kind !== 'ice' ? 0 : ['pick', 'freeze'].includes(state.step) ? 0 : state.step === 'claim' && !still ? clamp((now - at) / 1200, 0, 1) : 1;
      cupFill.scale.y = 1.03 * (1 + .087 * cold); cupFill.position.y = .02 + cupFill.scale.y / 2; cupMat.color.setRGB(mix(.02, .72, cold), mix(.54, .93, cold), mix(.77, 1, cold)); cupMat.opacity = mix(.72, .9, cold);
      const out = q.kind === 'ice' && (state.step === 'claim' ? now - at > 1700 || still : cold === 1); cupFill.visible = !out; iceLine.visible = q.kind === 'ice' && cold === 1;
      if (q.kind === 'ice' && active === items.ice && !state.port) active.visible = out && !state.sunk && !['pick', 'freeze'].includes(state.step);
      frost.visible = cold > 0 && cold < 1; if (frost.visible) { for (let i = 0; i < 26; i++) { const a = i * 2.4 + t, r = .5 + .12 * Math.sin(i * 5); frost.setMatrixAt(i, M.makeScale(1, 1, 1).setPosition(cup.position.x + r * Math.cos(a), BENCH + .15 + ((i * .061 + cold * .9) % 1.35), cup.position.z + r * Math.sin(a))); } frost.instanceMatrix.needsUpdate = true; }
    } else { rod.visible = false; claw.position.set(CX, 4.4, CZ); fluid.visible = skin.visible = stream.visible = start.visible = frost.visible = false; }
    rope.position.y = (5.1 + claw.position.y + .24) / 2; rope.scale.y = 5.1 - claw.position.y - .24;
    // bayraklar
    flag.position.y = (LEVEL[state.flag] || TOP) - .14 + .02 * Math.sin(t * 2);
    if (fallen.visible) { const u = still ? 1 : clamp((now - at - 500) / 1200, 0, 1), y0 = LEVEL[state.claim.flag] - .14; fallen.rotation.z = 1.45 * Math.min(1, u * 1.7); fallen.position.y = mix(y0, .72, ease(u)); }
    // tepkiler: yüzeye çıkınca su halkası, dibe varınca kum bulutu
    const wave = hold === 'free' && sim && !still && sim.up !== undefined ? sim.t - sim.up : -1;
    ripples.forEach((m, i) => { const u = (wave - i * .35) / 1.5; m.visible = u > 0 && u < 1; if (m.visible) { m.scale.setScalar(.35 + u * 1.2); m.material.opacity = .75 * (1 - u); } });
    const dust = hold === 'free' && sim && !still && sim.hit !== undefined ? (sim.t - sim.hit) / 1.1 : -1; puff.visible = dust > 0 && dust < 1;
    if (puff.visible) { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .3 + dust * (.5 + i % 3 * .15), k = 1.3 * Math.sin(PI * Math.min(1, dust + .15)); puff.setMatrixAt(i, M.makeScale(k, k, k).setPosition(CX + r * Math.cos(a), FLOOR + .05 + dust * .22 * (1 + i % 4 * .4), CZ + r * Math.sin(a))); } puff.instanceMatrix.needsUpdate = true; }
    bubbles.visible = !!sim && !still && sim.t < 2.4 && sim.d !== 1 && hold === 'free';
    if (bubbles.visible) { seeds.forEach(([x, z, d], i) => { const u = clamp((sim.t - d) / 1.3, 0, 1), y = Math.min(TOP - .05, sim.y + u * 1.6); bubbles.setMatrixAt(i, M.makeScale(1 - u, 1 - u, 1 - u).setPosition(CX + x + .05 * Math.sin(t * 9 + i), y, CZ + z)); }); bubbles.instanceMatrix.needsUpdate = true; }
    const c = (now - celebrate) / 2300; burst.visible = !still && c > 0 && c < 1 && state.step === 'observe' && !state.port;
    if (burst.visible) { for (let i = 0; i < 20; i++) { const b = i * 2.4, r = .4 + c * 1.7; burst.setMatrixAt(i, M.makeScale(1 - c, 1.7 * (1 - c), 1 - c).setPosition(CX + r * Math.cos(b), 3 + Math.sin(PI * c) * (.8 + i % 4 * .3), CZ + r * Math.sin(b))); } burst.instanceMatrix.needsUpdate = true; }
    if (halo.visible) halo.rotation.z = t;
    ring.scale.setScalar(1 + .06 * Math.sin(t * 4));
    mixer.update(still ? 0 : dt);
    ada.rotation.y = -.42 + (want === POSES.tank || want === POSES.drop ? -.25 : 0) + .04 * Math.sin(1.65 * t);
    claw.visible = rope.visible = !bench3.on; if (bench3.on) rod.visible = false;
    renderer.info.reset(); renderer.render(scene, camera);
    calls = renderer.info.render.calls; peak = Math.max(peak, calls); triangles = Math.max(triangles, renderer.info.render.triangles);
    if (!first) first = Math.round(performance.now());
  }
  box.prepend(canvas); pose = { ...POSES.all }; want = POSES.all; resize(); requestAnimationFrame(loop);
  return {
    // Denetim betikleri: taşınan nesnenin ve bırakılacağı yerin ekrandaki noktası.
    carryPoint(act) { const c = bench3.anchor(act); if (!c) return null; const b = new T.Box3().setFromObject(c.mesh).getCenter(V()); return { from: project(b.x, b.y, b.z, camera), to: project(c.over.x, (c.over.y0 + c.over.y1) / 2 + .1, c.over.z, camera), away: project(c.over.x, c.over.y0 - .9, 1.4, camera) }; },
    grab() { const o = bench3.held(); if (!o) return null; const c = o.getWorldPosition(V()); return project(c.x, c.y + .12, c.z, camera); },
    update, resize, project, slot: id => { const p = slots[id] || slots.log; return [p.x, p.y + .5, p.z]; },
    specimen() { const c = new T.Box3().setFromObject(active).getCenter(V()); return project(c.x, c.y, c.z, camera); },
    camera: () => camera, stop: v => { paused = v; prev = performance.now(); }, center() { yaw = 0; pitch = 0; zoom = 1; cameraPose(); relayout(); },
    stats: () => ({ calls, peak, triangles, firstFrameMs: first, bakeMs, yaw, zoom, pitch: pose.p + pitch, models: names.length, y: sim ? +sim.y.toFixed(3) : null }),
    dispose() { lost = true; renderer.dispose(); canvas.remove(); }
  };
}
