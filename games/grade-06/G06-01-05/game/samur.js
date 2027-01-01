// Kahraman Tarçın, kardeşi Köpük ve kaz. Samur: OpenVibeModel yöntemiyle üretilen iskeletli model
// (art/samur_ovm.py).
import * as THREE from './assets/three/three.module.js';
import { clone as cloneSkinned } from './assets/three/addons/utils/SkeletonUtils.js';

function basket() {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#9a6a30'; x.fillRect(0, 0, 256, 128);
  for (let r = 0; r < 8; r++) for (let i = 0; i < 20; i++) {
    const px = i * 13 + (r % 2) * 6.5, py = r * 16;
    const grad = x.createLinearGradient(px, py, px, py + 15); grad.addColorStop(0, '#f0c377'); grad.addColorStop(1, '#a8722f');
    x.fillStyle = grad; x.beginPath(); x.roundRect(px, py + 1, 12, 14, 5); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1);
  const weave = new THREE.MeshStandardMaterial({ map: t, roughness: 0.72, side: THREE.DoubleSide });
  const prof = [[0.02, -0.34], [0.2, -0.33], [0.29, -0.2], [0.33, -0.02]].map(([a, b]) => new THREE.Vector2(a, b));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), weave); g.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.032, 8, 32), new THREE.MeshStandardMaterial({ color: '#c8893c', roughness: 0.6 })); rim.rotation.x = Math.PI / 2; g.add(rim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.322, 0.3, 0.07, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#1f8f86', roughness: 0.7, side: THREE.DoubleSide })); band.position.y = -0.14; g.add(band);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function tangerine() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 14), new THREE.MeshPhysicalMaterial({ color: '#ff8a12', roughness: 0.45, clearcoat: 0.5, emissive: '#5a2a00' })));
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: '#3f8a2d' })); leaf.scale.set(1, 0.2, 0.5); leaf.position.set(0.05, 0.07, 0); g.add(leaf);
  return g;
}

/** Köpük'ün atkısı mavi: dokudaki kırmızı pikseller çevrilir. Tek kez hazırlanır. */
let blueFur = null;
function blueScarf(mat) {
  if (blueFur) return blueFur;
  const img = mat.map.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i], g = a[i + 1];
    if (r > 110 && r > g * 2.2) { a[i] = g * 0.5; a[i + 1] = r * 0.56; a[i + 2] = r * 0.9; }
  }
  x.putImageData(d, 0, 0);
  const map = mat.map.clone();
  map.source = new (THREE.TextureSource || THREE.Source)(c); map.needsUpdate = true;
  blueFur = mat.clone(); blueFur.map = map;
  return blueFur;
}
/** Gemici şapkası. */
function cap() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.12, 20), new THREE.MeshStandardMaterial({ color: '#f8f4ea', roughness: 0.6 }));
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 20), new THREE.MeshStandardMaterial({ color: '#1e4f8f', roughness: 0.6 })); rim.position.y = -0.07;
  g.add(top, rim);
  return g;
}

/** Ortak yüz: root dünyada -Z'ye bakar; update(durum) hareketi oynatır. sailor: Köpük (mavi atkı, şapka). */
export function createHero(assets, { sailor = false, carry = true } = {}) {
  const root = new THREE.Group(), turn = new THREE.Group(), body = new THREE.Group();
  root.add(turn); turn.add(body); turn.rotation.y = Math.PI;
  const model = cloneSkinned(assets.models.samur_ovm);
  body.add(model);
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (o.material.metalness !== undefined) o.material.metalness = 0; } });
  const anchor = new THREE.Object3D(), mouth = tangerine(), pack = basket();
  anchor.position.set(0, 0.02, 0);
  pack.add(anchor);
  pack.position.set(0, 0.99, -0.46);
  mouth.position.set(0, 1.215, 0.37); mouth.scale.setScalar(0.85);
  if (carry) body.add(pack, mouth);
  const mixer = new THREE.AnimationMixer(model), actions = {};
  let current = null;
  for (const c of assets.clips.samur_ovm) actions[c.name] = mixer.clipAction(c);
  const head = model.getObjectByName('head');
  root.updateMatrixWorld(true);
  if (carry) { model.getObjectByName('spine').attach(pack); head.attach(mouth); }
  if (sailor) {
    model.traverse((o) => { if (o.isMesh && o.material.map) o.material = blueScarf(o.material); });
    const hat = cap(); hat.position.set(0.03, 1.74, 0.02); hat.rotation.z = -0.2; body.add(hat);
    root.updateMatrixWorld(true); head.attach(hat);
  }

  const morphs = [];
  model.traverse((o) => { if (o.morphTargetDictionary) morphs.push(o); });
  const setMorph = (name, v) => { for (const o of morphs) { const i = o.morphTargetDictionary[name]; if (i !== undefined) o.morphTargetInfluences[i] = v; } };

  let t = 0, land = 0;
  function play(name, fade = 0.12, once = false) {
    const a = actions[name];
    if (!a || current === a) return;
    a.reset(); a.enabled = true;
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once;
    a.play();
    if (current) current.crossFadeTo(a, fade, false);
    current = a;
  }

  return {
    root, body, turn, anchor, pack, mouth, model,
    /** mode: idle|run|slide|jump|throw|happy|sad */
    update(dt, { mode = 'idle', speed = 9, lean = 0, air = 0, smile = 0 } = {}) {
      t += dt;
      const name = { idle: 'bekle', run: 'kos', slide: 'kay', jump: 'zipla', throw: 'at', happy: 'sevin', sad: 'uzul' }[mode];
      play(name, mode === 'slide' ? 0.08 : 0.14, mode === 'jump' || mode === 'throw');
      if (name === 'kos' && current) current.timeScale = speed / 6.6;
      if (name === 'zipla' && current) current.timeScale = 0.95;
      mixer.update(dt);
      setMorph('kirp', (t % 3.4) < 0.12 ? 1 : 0);
      setMorph('gul', Math.max(smile, mode === 'happy' ? 1 : mode === 'sad' ? 0 : 0.6));
      turn.rotation.z = THREE.MathUtils.clamp(lean, -0.35, 0.35);
      land = Math.max(0, land - dt * 5);
      const stretch = air > 0 ? Math.min(0.12, Math.abs(air) * 0.02) : -land * 0.14;
      turn.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
    },
    land() { land = 1; },
  };
}

/** Kaz: boyun uzatır, kanat çırpar, gaga açar. */
export function createGoose(assets) {
  const root = new THREE.Group(), model = assets.models.kaz.clone(true);
  model.rotation.y = Math.PI;
  root.add(model);
  const n = {};
  model.traverse((o) => { n[o.name] = o; o.userData.rest = o.rotation.clone(); if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const R = (name, x = 0, y = 0, z = 0) => { const o = n[name]; if (o) o.rotation.set(o.userData.rest.x + x, o.userData.rest.y + y, o.userData.rest.z + z); };
  let t = 0;
  return {
    root,
    update(dt, { run = true, angry = 1, eat = 0 } = {}) {
      t += dt;
      const p = t * 15, s = Math.sin(p);
      for (const [side, m, ph] of [['L', -1, 0], ['R', 1, Math.PI]]) {
        R('leg' + side, run ? Math.sin(p + ph) * 0.8 : 0);
        R('wing' + side, 0, 0, m * -(run ? 0.35 + Math.max(0, Math.sin(p * 0.5)) * 1.0 * angry : 0.05));
      }
      const peck = eat ? Math.max(0, Math.sin(t * 9)) : 0;
      R('neck0', run ? -0.45 * angry + s * 0.08 : -peck * 1.2);
      R('neck1', run ? 0.15 * angry : -peck * 0.5);
      R('head', run ? 0.25 * angry : peck * 0.3);
      R('beakL', -(run ? Math.max(0, Math.sin(t * 7)) * 0.5 * angry : peck * 0.4));
      model.position.y = run ? Math.abs(s) * 0.09 : 0;
      model.rotation.z = run ? s * 0.07 : 0;
    },
  };
}
