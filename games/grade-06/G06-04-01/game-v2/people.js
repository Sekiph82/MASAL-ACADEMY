// Kendi çocuklarımız (art/people.py) ve sınıf kedisi: tek örgü, renk köşe bölgesinden verilir, hareketler GLB'den.
import * as THREE from './assets/three/three.module.js';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import * as SU from './assets/three/addons/utils/SkeletonUtils.js';

// sıra: SKIN TOP BOTTOM SHOE SOLE HAIR EYE WHITE MOUTH BROW CHEEK TRIM
const BASE = { skin: 0xf2bd94, top: 0xe8503a, bottom: 0x35507a, shoe: 0xd9453c, sole: 0xfaf3e6, hair: 0x6a3a1f, eye: 0x2a1a16, white: 0xffffff, mouth: 0x9c3b3b, brow: 0x4a2a1a, cheek: 0xef9a84, trim: 0xfff4dc };
const ORDER = ['skin', 'top', 'bottom', 'shoe', 'sole', 'hair', 'eye', 'white', 'mouth', 'brow', 'cheek', 'trim'];

export const LOOKS = {
  me: { hair: 0, colors: { top: 0xffb01f, bottom: 0x2f5d8c, shoe: 0x2a9d6b, hair: 0x5a3018 } },
  ece: { hair: 2, colors: { top: 0xe8486b, bottom: 0x3b4a8c, shoe: 0x6a4bb0, hair: 0x2c1a14, skin: 0xf4c19a, brow: 0x2c1a14, trim: 0xffd23f } },
  nora: { hair: 1, colors: { top: 0x17a2a2, bottom: 0x7a4e9c, shoe: 0xe8663d, hair: 0xb8561f, skin: 0xffd3ad, brow: 0x8a3d14 } },
  leo: { hair: 3, colors: { top: 0x3f7be0, bottom: 0x4a4e5a, shoe: 0xf2b134, hair: 0x1d120c, skin: 0x9a6342, brow: 0x1d120c, cheek: 0xb4604c, mouth: 0x6e2a26 } },
  sam: { hair: 0, glasses: true, colors: { top: 0x5bb450, bottom: 0x7a5a3a, shoe: 0x3567b5, hair: 0xe0a838, skin: 0xf7c9a0, brow: 0x9a6a1e } },
  gul: { hair: 4, adult: true, apron: 0xfff4dc, colors: { top: 0xf2803a, bottom: 0x5a3f34, shoe: 0x5a3f34, hair: 0xa9a2a0, skin: 0xe9b08a, brow: 0x6f6663, trim: 0xe8486b } },
  demir: { hair: 1, adult: true, glasses: true, colors: { top: 0x7a4bb0, bottom: 0x2e2a3a, shoe: 0x2e2a3a, hair: 0x23160f, skin: 0xb07650, brow: 0x23160f } },
};

const loader = new GLTFLoader();
let kid = null, kitty = null;
export async function loadModels(onStep) {
  kid = await loader.loadAsync('./assets/people.glb'); onStep?.();
  kitty = await loader.loadAsync('./assets/cat.glb'); onStep?.();
}

// Kenar ışığı: karakter zeminden ayrılır (yuvarlak işaret yerine).
function skinMaterial(rough = 0.72) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
      'float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);\noutgoingLight += vec3(1.0, 0.86, 0.66) * rim * 0.22 * diffuseColor.rgb + vec3(0.05, 0.04, 0.03) * rim;\n#include <opaque_fragment>');
  };
  return m;
}
const kidMat = skinMaterial();

function paint(mesh, palette) {
  const src = mesh.geometry, geo = new THREE.BufferGeometry();
  for (const k of Object.keys(src.attributes)) geo.setAttribute(k, src.attributes[k]);
  geo.setIndex(src.index);
  geo.morphAttributes = src.morphAttributes; geo.morphTargetsRelative = src.morphTargetsRelative;
  const part = src.attributes._part, shade = src.attributes._shade, col = new Float32Array(part.count * 3);
  const cols = ORDER.map((k) => new THREE.Color(palette[k]));
  const p = src.attributes.position;
  for (let i = 0; i < part.count; i++) {
    const c = cols[Math.round(part.getX(i))] || cols[0];
    // yumuşak pişmiş gölge: ayağa doğru hafif koyu
    const ao = shade.getX(i) * (0.90 + 0.10 * Math.min(1, Math.max(0, p.getY(i) / 1.0)));
    col[i * 3] = c.r * ao; col[i * 3 + 1] = c.g * ao; col[i * 3 + 2] = c.b * ao;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.75, 0), 1.3);
  mesh.geometry = geo;
}

export class Actor {
  constructor(id, gltf) {
    this.id = id;
    this.root = new THREE.Group();
    this.body = SU.clone(gltf.scene);
    this.root.add(this.body);
    this.mixer = new THREE.AnimationMixer(this.body);
    this.clips = Object.fromEntries(gltf.animations.map((a) => [a.name, a]));
    this.current = null; this.morph = []; this.yaw = 0; this.want = 0;
    this.blinkAt = 1 + Math.random() * 3; this.talk = 0; this.t = Math.random() * 5;
    this.body.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; if (o.morphTargetDictionary) this.morph.push(o); } });
    this.bone = (n) => this.body.getObjectByName(n);
  }
  play(name, fade = 0.18, rate = 1) {
    const clip = this.clips[name];
    if (!clip) return;
    const a = this.mixer.clipAction(clip);
    a.timeScale = rate;
    if (this.current === a) return;
    a.reset().setEffectiveWeight(1).play();
    if (this.current) this.current.crossFadeTo(a, fade, false);
    else a.time = Math.random() * clip.duration;
    this.current = a; this.name = name;
  }
  say(sec) { this.talk = sec; }
  face(x, z) { this.want = Math.atan2(x - this.root.position.x, z - this.root.position.z); }
  snap() { this.yaw = this.want; this.root.rotation.y = this.yaw; }
  update(dt) {
    this.t += dt;
    let d = ((this.want - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    this.yaw += d * (1 - Math.exp(-12 * dt)); this.root.rotation.y = this.yaw;
    this.mixer.update(dt);
    this.blinkAt -= dt; if (this.blinkAt < -0.14) this.blinkAt = 2 + Math.random() * 3;
    if (this.talk > 0) this.talk -= dt;
    for (const m of this.morph) {
      const D = m.morphTargetDictionary;
      if (D.kirp !== undefined) m.morphTargetInfluences[D.kirp] = this.blinkAt < 0 ? 1 : 0;
      if (D.konus !== undefined) m.morphTargetInfluences[D.konus] = this.talk > 0 ? Math.max(0, Math.sin(this.t * 17)) : 0;
    }
  }
}

export function makePerson(id) {
  const look = LOOKS[id], palette = { ...BASE, ...look.colors };
  const a = new Actor(id, kid);
  const drop = [];
  a.body.traverse((o) => {
    if (!o.isMesh) return;
    const n = o.name;
    if (n.startsWith('sac') && n !== 'sac' + look.hair) { drop.push(o); return; }
    if (n === 'gozluk' && !look.glasses) { drop.push(o); return; }
    paint(o, palette); o.material = kidMat; o.castShadow = true; o.receiveShadow = false;
  });
  for (const o of drop) o.parent.remove(o);
  a.morph = a.morph.filter((m) => m.parent);
  const head = a.bone('head');
  head.scale.setScalar(look.adult ? 0.90 : 1.08);
  if (look.adult) a.body.scale.setScalar(1.20);
  if (look.apron) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.175, 0.40, 20, 1, true, -1.05, 2.1), new THREE.MeshStandardMaterial({ color: look.apron, roughness: 0.85, side: THREE.DoubleSide }));
    m.position.set(0, 0.66 * 1.2, 0.0); m.scale.set(1.2, 1.2, 0.9); m.castShadow = true; a.root.add(m);
    a.root.updateMatrixWorld(true); a.bone('hips').attach(m);
  }
  a.play('idle');
  return a;
}

export function makeCat() {
  const a = new Actor('cat', kitty);
  const pal = { ...BASE, top: 0xf29b3c, trim: 0xb85a1c, white: 0xfff6e8, eye: 0x1c120c, sole: 0x9ccf3a, mouth: 0xe07a74, cheek: 0xf3a99a, skin: 0xf29b3c };
  const mat = skinMaterial(0.8);
  a.body.traverse((o) => { if (o.isMesh) { paint(o, pal); o.material = mat; o.castShadow = true; } });
  a.root.scale.setScalar(1.12);
  a.play('idle');
  return a;
}
