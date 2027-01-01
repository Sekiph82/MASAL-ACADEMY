// Kahraman Tarçın ve kaz. İki samur seçilebilir: OpenVibeModel yöntemiyle iskeletli model (ovm)
// ya da kodla parça parça üretilen model (kod). Sahip seçene kadar ikisi de çalışır.
import * as THREE from './assets/three/three.module.js';
import { clone as cloneSkinned } from './assets/three/addons/utils/SkeletonUtils.js';

const FUR = /* glsl */`
float fh(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
`;
/** Birkaç kabuk kat: yakında tüylü görünüm. */
function shellMaterial(base, k, h, len) {
  const m = base.clone();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLen = { value: len * h };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uLen; varying vec3 vFur;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFur = position; transformed += normalize(objectNormal) * uLen; transformed.y -= uLen*0.5;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vFur;\n${FUR}`)
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>\n{ vec3 c = vFur*95.0; c.y *= 0.45; if (fh(floor(c)) < ${(0.3 + h * 0.62).toFixed(3)}) discard; }\ndiffuseColor.rgb *= ${(0.92 + h * 0.3).toFixed(3)};`);
  };
  m.customProgramCacheKey = () => 'fur' + k;
  return m;
}
function addFur(root, names, layers, len) {
  const list = [];
  root.traverse((o) => { if (o.isMesh && names(o)) list.push(o); });
  for (const o of list) for (let k = 1; k <= layers; k++) {
    const mat = shellMaterial(o.material, k, k / layers, len);
    let s;
    if (o.isSkinnedMesh) { s = new THREE.SkinnedMesh(o.geometry, mat); s.bind(o.skeleton, o.bindMatrix); s.morphTargetInfluences = o.morphTargetInfluences; s.morphTargetDictionary = o.morphTargetDictionary; }
    else s = new THREE.Mesh(o.geometry, mat);
    s.frustumCulled = false; s.receiveShadow = false; s.userData.shell = true; s.layers.set(1); // aynada çizilmez
    o.add(s);
  }
}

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

/** Ortak yüz: root dünyada -Z'ye bakar; update(durum) hareketi oynatır. */
export function createHero(assets, kind, { fur = true, carry = true } = {}) {
  const root = new THREE.Group(), turn = new THREE.Group(), body = new THREE.Group();
  root.add(turn); turn.add(body); turn.rotation.y = Math.PI;
  const model = cloneSkinned(assets.models[kind === 'ovm' ? 'samur_ovm' : 'samur']);
  body.add(model);
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (o.material.metalness !== undefined) o.material.metalness = 0; } });
  const anchor = new THREE.Object3D(), mouth = tangerine(), pack = basket();
  anchor.position.set(0, 0.02, 0);
  pack.add(anchor);
  pack.position.set(0, 0.99, -0.46);
  mouth.position.set(0, kind === 'ovm' ? 1.215 : 1.31, kind === 'ovm' ? 0.37 : 0.41);
  if (kind === 'ovm') mouth.scale.setScalar(0.85);
  if (carry) body.add(pack, mouth);
  let mixer = null, actions = {}, current = null, nodes = {};
  model.updateMatrixWorld(true); body.updateMatrixWorld(true);
  if (kind === 'ovm') {
    // Kabuk tüy yok: kürk dokuda boyalı; kabuklar yüzü kumlu gösteriyor ve üçgeni dört katına çıkarıyor.
    mixer = new THREE.AnimationMixer(model);
    for (const c of assets.clips.samur_ovm) actions[c.name] = mixer.clipAction(c);
    if (carry) {
      const chest = model.getObjectByName('spine'), head = model.getObjectByName('head');
      root.updateMatrixWorld(true);
      chest.attach(pack); head.attach(mouth);
    }
  } else {
    if (fur) addFur(model, (o) => o.material.name === 'fur', 3, 0.022);
    model.traverse((o) => { if (!o.userData.shell) nodes[o.name] = o; });
    for (const o of Object.values(nodes)) o.userData.rest = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() };
    if (carry) { root.updateMatrixWorld(true); nodes.body.attach(pack); nodes.head.attach(mouth); }
  }

  const morphs = [];
  model.traverse((o) => { if (o.morphTargetDictionary && !o.userData.shell) morphs.push(o); });
  const setMorph = (name, v) => { for (const o of morphs) { const i = o.morphTargetDictionary[name]; if (i !== undefined) o.morphTargetInfluences[i] = v; } };

  let t = 0, blinkAt = 2, land = 0;
  function play(name, fade = 0.12, once = false) {
    const a = actions[name];
    if (!a || current === a) return;
    a.reset(); a.enabled = true;
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once;
    a.play();
    if (current) current.crossFadeTo(a, fade, false);
    current = a;
  }
  const R = (name, x = 0, y = 0, z = 0) => { const n = nodes[name]; if (n) n.rotation.set(n.userData.rest.r.x + x, n.userData.rest.r.y + y, n.userData.rest.r.z + z); };

  function partsPose(mode, phase, k) {
    const s = Math.sin(phase), run = mode === 'run';
    body.position.y = 0; body.rotation.set(0, 0, 0);
    if (mode === 'slide') { body.rotation.x = 1.38; body.position.y = 0.34; body.position.z = -0.55; }
    else body.position.z = 0;
    for (const [side, ph, m] of [['L', 0, -1], ['R', Math.PI, 1]]) {
      const a = Math.sin(phase + ph);
      R('leg' + side, run ? -a * 0.85 : mode === 'jump' ? -1.0 : mode === 'slide' ? 0.2 : 0);
      if (mode === 'slide') R('arm' + side, -2.3, 0, 0);
      else if (mode === 'jump') R('arm' + side, -1.1, 0, m * 0.6);
      else if (mode === 'happy') R('arm' + side, -0.4, 0, m * 2.0);
      else if (mode === 'throw') R('arm' + side, -2.4 * k, 0, 0);
      else R('arm' + side, run ? a * 0.8 : 0);
    }
    const bounce = run ? Math.abs(Math.cos(phase)) * 0.07 : mode === 'happy' ? Math.abs(s) * 0.15 : Math.sin(t * 2.4) * 0.01;
    body.position.y += bounce;
    R('body', run ? 0.16 : mode === 'sad' ? 0.25 : 0, 0, run ? s * 0.05 : 0);
    R('head', mode === 'slide' ? -1.2 : run ? -0.15 : mode === 'sad' ? 0.3 : 0, mode === 'idle' ? Math.sin(t * 0.9) * 0.15 : 0);
    for (let i = 0; i < 4; i++) R('tail' + i, i === 0 && mode === 'slide' ? -0.9 : 0, 0, Math.sin(phase * (run ? 1 : 0.4) - i * 0.8) * (run ? 0.22 : 0.12));
  }

  const shells = [];
  model.traverse((o) => { if (o.userData.shell) shells.push(o); });
  return {
    kind, root, body, turn, anchor, pack, mouth, model,
    /** mode: idle|run|slide|jump|throw|happy|sad; u: atış ilerlemesi, phase: adım evresi */
    update(dt, { mode = 'idle', speed = 9, phase = 0, u = 0, lean = 0, air = 0, smile = 0, close = true } = {}) {
      t += dt;
      // Tüy katları yalnız yakın sahnelerde (başlık, yakalanma, liman); koşuda uzaktan seçilmez.
      for (const o of shells) o.visible = close;
      if (mixer) {
        const name = { idle: 'bekle', run: 'kos', slide: 'kay', jump: 'zipla', throw: 'at', happy: 'sevin', sad: 'uzul' }[mode];
        play(name, mode === 'slide' ? 0.08 : 0.14, mode === 'jump' || mode === 'throw');
        if (name === 'kos' && current) current.timeScale = speed / 6.6;
        if (name === 'zipla' && current) current.timeScale = 0.95;
        mixer.update(dt);
        const blink = (t % 3.4) < 0.12 ? 1 : 0;
        setMorph('kirp', mode === 'happy' ? 0.85 : blink);
        setMorph('gul', Math.max(smile, mode === 'happy' ? 1 : mode === 'sad' ? 0 : 0.6));
      } else {
        partsPose(mode, phase, u);
        const blink = (t % 3.4) < 0.12 || mode === 'happy';
        for (const s of ['L', 'R']) { const e = nodes['eye' + s]; if (e) e.scale.y = e.userData.rest.s.y * (blink ? 0.15 : 1); }
      }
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
