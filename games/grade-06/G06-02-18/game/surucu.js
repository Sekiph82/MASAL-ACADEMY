// Termal Mühendis — yolcu "Kaya": turuncu ısı giysili, beyaz kasklı kızak sporcusu. Eklem noktalarından çizilir;
// sürerken noktalar duruştan, düşerken gevşek gövde benzetiminden gelir.
import * as THREE from './assets/three/three.module.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
export const JOINTS = ['footL', 'footR', 'kneeL', 'kneeR', 'hipL', 'hipR', 'chest', 'neck', 'head', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR'];

/** Kenar ışığı: yolcu karanlıkta da ateşte de seçilir. */
function rim(m, color = 'vec3(1.0,0.38,0.12)', power = 0.55) {
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat rimv=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=${color}*rimv*${power.toFixed(2)};`); };
  m.customProgramCacheKey = () => `rim${color}${power}`;
  return m;
}
/** Üç eklemden geçen kesintisiz giysi borusu: eklem yumuşak bükülür, dirsek ve dizde kumaş kırışır. */
function sleeve(radii, mat, seed, { flat = 1, folds = 0.085, rings = 34, around = 18 } = {}) {
  const n = (rings + 1) * (around + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  for (let r = 0; r < rings; r++) for (let k = 0; k < around; k++) { const a = r * (around + 1) + k, b = a + 1, c = a + around + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  for (let r = 0; r <= rings; r++) for (let k = 0; k <= around; k++) uv.set([k / around * 2, r / rings * 2.6], (r * (around + 1) + k) * 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.castShadow = true; mesh.frustumCulled = false;
  const P = V(), T = V(), N = V(), B = V(), Q = V(), m1 = V(), m2 = V(), last = V();
  const radius = (t) => { const f = t * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(f)); return radii[k] + (radii[k + 1] - radii[k]) * (f - k); };
  /** a: başlangıç, m: orta eklem, b: uç, side: kesitin geniş yönü. */
  function set(a, m, b, side) {
    m1.copy(a).lerp(m, 0.72); m2.copy(b).lerp(m, 0.72);
    const at = (t, out) => {
      if (t < 0.36) return out.copy(a).lerp(m1, t / 0.36);
      if (t > 0.64) return out.copy(m2).lerp(b, (t - 0.64) / 0.36);
      const u = (t - 0.36) / 0.28;
      return out.copy(m1).multiplyScalar((1 - u) * (1 - u)).addScaledVector(m, 2 * u * (1 - u)).addScaledVector(m2, u * u);
    };
    last.copy(side);
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      at(t, P); at(Math.min(1, t + 0.02), T).sub(at(Math.max(0, t - 0.02), Q)).normalize();
      N.copy(last).addScaledVector(T, -last.dot(T)).normalize(); last.copy(N); B.crossVectors(T, N);
      const joint = Math.exp(-(((t - 0.5) / 0.17) ** 2)), ends = Math.exp(-(((t - 0.93) / 0.07) ** 2));
      const cap = t < 0.06 ? Math.sqrt(Math.max(0.05, t / 0.06)) : t > 0.95 ? Math.sqrt(Math.max(0.05, (1 - t) / 0.05)) : 1;
      for (let k = 0; k <= around; k++) {
        const ang = k / around * Math.PI * 2;
        const wr = Math.sin(t * 74 + 2.4 * Math.sin(ang * 2 + seed) + seed) * (joint + ends * 0.8) + 0.45 * Math.sin(t * 27 + ang * 3 + seed * 2);
        const rr = radius(t) * cap * (1 + folds * wr);
        const i = (r * (around + 1) + k) * 3, cx = Math.cos(ang) * rr, cy = Math.sin(ang) * rr * flat;
        pos[i] = P.x + N.x * cx + B.x * cy; pos[i + 1] = P.y + N.y * cx + B.y * cy; pos[i + 2] = P.z + N.z * cx + B.z * cy;
      }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  }
  return { mesh, set };
}

function roundedBox(w, h, d, r) {
  const g = new THREE.BoxGeometry(w, h, d, 6, 6, 6), p = g.attributes.position, v = V(), c = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(THREE.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), THREE.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), THREE.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
    v.sub(c).normalize().multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}

function boardMesh() {
  const L = 1.62, W = 0.34, shape = new THREE.Shape();
  shape.moveTo(-W / 2, -L / 2 + 0.2);
  shape.bezierCurveTo(-W / 2, -L / 2 - 0.05, W / 2, -L / 2 - 0.05, W / 2, -L / 2 + 0.2);
  shape.bezierCurveTo(W * 0.43, -0.25, W * 0.43, 0.25, W / 2, L / 2 - 0.2);
  shape.bezierCurveTo(W / 2, L / 2 + 0.05, -W / 2, L / 2 + 0.05, -W / 2, L / 2 - 0.2);
  shape.bezierCurveTo(-W * 0.43, 0.25, -W * 0.43, -0.25, -W / 2, -L / 2 + 0.2);
  const lift = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), e = Math.max(0, Math.abs(z) - 0.55) / 0.27; p.setY(i, p.getY(i) + e * e * (z < 0 ? 0.15 : 0.09)); } g.computeVertexNormals(); return g; };
  const extr = (depth, bevel) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 24, steps: 1 }); g.rotateX(Math.PI / 2); return g; };
  // Dik kenarları eğmek için yeterli köşe: ExtrudeGeometry uçlarda eğrilik noktaları taşır.
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#8a5a30'; x.fillRect(0, 0, 128, 512);
  let s = 77; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 160; i++) { x.strokeStyle = `rgba(${rnd() > 0.5 ? '60,30,10' : '210,160,100'},${0.2 + rnd() * 0.3})`; x.lineWidth = 0.6 + rnd() * 1.8; const px = rnd() * 128; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + rnd() * 14 - 7, 170, px + rnd() * 14 - 7, 340, px + rnd() * 10 - 5, 512); x.stroke(); }
  x.fillStyle = '#c8402a'; x.fillRect(0, 40, 128, 44); x.fillRect(0, 430, 128, 44); x.fillStyle = '#f3e6cc'; x.fillRect(0, 90, 128, 8); x.fillRect(0, 416, 128, 8);
  for (let i = 0; i < 90; i++) { x.strokeStyle = 'rgba(20,10,5,.55)'; x.lineWidth = 1; const px = rnd() * 128, py = rnd() * 512; x.beginPath(); x.moveTo(px, py); x.lineTo(px + rnd() * 18 - 9, py + rnd() * 30 - 15); x.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.repeat.set(1 / 0.36, 1 / 1.66); tex.offset.set(0.5, 0.5);
  const ply = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, emissive: 0xff4a00, emissiveIntensity: 0 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x2b2a30, roughness: 0.4, metalness: 0.7, emissive: 0xff5a10, emissiveIntensity: 0.12 });
  const g = new THREE.Group();
  const deck = new THREE.Mesh(lift(extr(0.028, 0.004)), [ply, edge]); deck.position.y = 0.055; deck.castShadow = true;
  const base = new THREE.Mesh(lift(extr(0.012, 0.012)), edge); base.position.y = 0.022;
  g.add(deck, base);
  g.userData = { ply, edge };
  return g;
}

export function createRider(tex) {
  const cloth = tex.suit;
  const suit = rim(new THREE.MeshStandardMaterial({ map: cloth, bumpMap: cloth, bumpScale: 1.6, color: 0xffd9c4, roughness: 0.76, emissive: 0x2a0a00 }));
  const suit2 = rim(new THREE.MeshStandardMaterial({ map: cloth, bumpMap: cloth, bumpScale: 2, color: 0xc9a08c, roughness: 0.82, emissive: 0x200800 }));
  const dark = rim(new THREE.MeshStandardMaterial({ color: 0x24222a, roughness: 0.6 }), 'vec3(0.45,0.5,1.0)', 0.45);
  const black = new THREE.MeshStandardMaterial({ color: 0x121116, roughness: 0.45, metalness: 0.25 });
  const white = rim(new THREE.MeshStandardMaterial({ color: 0xe9e6e0, roughness: 0.28, metalness: 0.08 }), 'vec3(1.0,0.55,0.25)', 0.5);
  const lens = new THREE.MeshStandardMaterial({ color: 0xffa033, roughness: 0.08, metalness: 0.95, emissive: 0x6a2a00 });
  const stripe = new THREE.MeshStandardMaterial({ color: 0xe8eef5, roughness: 0.3, metalness: 0.4, emissive: 0x555a66 });
  const pack = rim(new THREE.MeshStandardMaterial({ color: 0x2f4a50, roughness: 0.7 }), 'vec3(1.0,0.45,0.2)', 0.4);
  const rope = new THREE.MeshStandardMaterial({ color: 0xc9a25a, roughness: 0.9 });

  const root = new THREE.Group(), body = new THREE.Group(), board = boardMesh();
  root.add(body, board);
  const mesh = (g, m, parent = body) => { const o = new THREE.Mesh(g, m); o.castShadow = true; parent.add(o); return o; };
  const sleeveOf = (...args) => { const o = sleeve(...args); body.add(o.mesh); return o; };
  const legs = ['L', 'R'].map((n, i) => ({ n, o: sleeveOf([0.108, 0.114, 0.098, 0.084, 0.093, 0.087, 0.066], suit, i * 2.7 + 1) }));
  const arms = ['L', 'R'].map((n, i) => ({ n, o: sleeveOf([0.086, 0.08, 0.066, 0.058, 0.063, 0.052, 0.04], suit, i * 3.1 + 2, { rings: 28, around: 14 }) }));
  const trunk = sleeveOf([0.105, 0.14, 0.134, 0.158, 0.183, 0.17, 0.075], suit, 5, { flat: 0.72, folds: 0.045, rings: 30, around: 24 });
  const stripes = ['L', 'R'].flatMap((n) => [['knee', 'foot', 0.62, 0.091], ['el', 'ha', 0.6, 0.062]].map(([a, b, at, r]) => { const t = mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.05, 18, 1, true), stripe); return { t, a: a + n, b: b + n, at }; }));
  const seat = mesh(new THREE.SphereGeometry(0.125, 18, 12), suit2);
  // Dirsek ve diz koruyucuları, omuzlar.
  const pads = ['L', 'R'].map((s) => ({ s, knee: mesh(roundedBox(0.15, 0.19, 0.1, 0.045), black), elbow: mesh(new THREE.SphereGeometry(0.07, 12, 10), dark), sh: mesh(new THREE.SphereGeometry(0.086, 16, 12), suit) }));
  // Eldivenler: avuç ve beş parmak.
  const gloves = ['L', 'R'].map((s) => {
    const g = new THREE.Group(); body.add(g);
    mesh(roundedBox(0.092, 0.1, 0.048, 0.022), dark, g).position.y = 0.04;
    mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.05, 12), black, g).position.y = -0.015;
    for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(0.0125, 0.05, 3, 6), dark, g); f.position.set(-0.033 + i * 0.022, 0.108 - Math.abs(i - 1.5) * 0.004, 0.006); f.rotation.x = 0.35; }
    const th = mesh(new THREE.CapsuleGeometry(0.015, 0.038, 3, 6), dark, g); th.position.set(s === 'L' ? 0.058 : -0.058, 0.052, 0.012); th.rotation.z = s === 'L' ? -0.8 : 0.8;
    return g;
  });
  // Botlar ve bağlamalar.
  const boots = ['L', 'R'].map(() => {
    const g = new THREE.Group(); body.add(g);
    mesh(roundedBox(0.3, 0.05, 0.16, 0.022), black, g).position.set(0.02, -0.075, 0);
    mesh(roundedBox(0.27, 0.11, 0.15, 0.05), dark, g).position.set(0.015, -0.012, 0);
    mesh(roundedBox(0.15, 0.13, 0.15, 0.055), dark, g).position.set(-0.035, 0.06, 0);
    for (const y of [0.0, 0.075]) mesh(roundedBox(0.17, 0.026, 0.168, 0.01), suit2, g).position.set(y ? -0.035 : 0.02, y, 0);
    return g;
  });
  // Gövde: eğri kesitli, omuza doğru genişleyen.
  const torso = new THREE.Group(); body.add(torso);
  const belt = mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.055, 20, 1, true), black, torso); belt.position.y = 0.06; belt.scale.set(1.12, 1, 0.82);
  for (const sx of [-1, 1]) {
    mesh(roundedBox(0.045, 0.4, 0.02, 0.008), black, torso).position.set(sx * 0.095, 0.29, 0.14);
    mesh(roundedBox(0.045, 0.34, 0.02, 0.008), black, torso).position.set(sx * 0.095, 0.33, -0.14);
  }
  mesh(roundedBox(0.34, 0.03, 0.02, 0.008), stripe, torso).position.set(0, 0.2, -0.128);
  mesh(roundedBox(0.34, 0.03, 0.02, 0.008), stripe, torso).position.set(0, 0.2, 0.128);
  // Sırt çantası (arkada: -z) ve ip kangalı.
  const bp = new THREE.Group(); torso.add(bp); bp.position.set(0, 0.29, -0.2);
  mesh(roundedBox(0.28, 0.36, 0.15, 0.06), pack, bp);
  mesh(roundedBox(0.2, 0.13, 0.07, 0.03), dark, bp).position.set(0, -0.07, -0.085);
  mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 22), rope, bp).position.set(0.02, 0.07, -0.092);
  mesh(new THREE.TorusGeometry(0.067, 0.02, 8, 20), rope, bp).position.set(0.03, 0.065, -0.11);
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 12), stripe, bp).position.set(-0.17, 0, 0);
  // Baş: kask, ayna gözlük, maske.
  const head = new THREE.Group(); body.add(head);
  mesh(new THREE.CylinderGeometry(0.062, 0.078, 0.11, 14), dark, head).position.y = -0.085;
  mesh(new THREE.SphereGeometry(0.128, 24, 18), black, head).scale.set(0.96, 0.96, 1.0);
  const helm = mesh(new THREE.SphereGeometry(0.148, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), white, head); helm.position.set(0, 0.018, -0.008); helm.scale.z = 1.06;
  mesh(new THREE.TorusGeometry(0.146, 0.012, 8, 36), black, head).rotation.x = Math.PI / 2;
  for (const i of [-1, 0, 1]) { const v = mesh(roundedBox(0.02, 0.012, 0.09, 0.005), black, head); v.position.set(i * 0.048, 0.165 - Math.abs(i) * 0.012, -0.01); v.rotation.z = -i * 0.3; }
  const st = mesh(roundedBox(0.035, 0.008, 0.17, 0.003), suit, head); st.position.set(0, 0.171, -0.02);
  const gog = mesh(new THREE.SphereGeometry(0.135, 24, 12, Math.PI * 0.19, Math.PI * 0.62, Math.PI * 0.38, Math.PI * 0.19), lens, head); gog.scale.set(1.02, 1, 1.05);
  const strap = mesh(new THREE.TorusGeometry(0.139, 0.016, 6, 40), black, head); strap.rotation.x = Math.PI / 2; strap.position.y = 0.012;
  mesh(roundedBox(0.11, 0.085, 0.08, 0.032), dark, head).position.set(0, -0.058, 0.108);
  for (const sx of [-1, 1]) { const f = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 14), black, head); f.position.set(sx * 0.068, -0.07, 0.11); f.rotation.set(Math.PI / 2, 0, sx * 0.3); f.rotateZ(sx * 0.5); }

  const J = Object.fromEntries(JOINTS.map((n) => [n, V()]));
  const tmp = V(), tmp2 = V(), mat = new THREE.Matrix4(), bx = V(), by = V(), bz = V();
  const basis = (obj, up, rightHint) => { by.copy(up).normalize(); bz.crossVectors(rightHint, by).normalize(); bx.crossVectors(by, bz).normalize(); mat.makeBasis(bx, by, bz); obj.quaternion.setFromRotationMatrix(mat); };

  /** Eklem noktalarından parçaları yerleştirir. look: başın baktığı yön (gövde uzayında). */
  function apply(j, look) {
    for (const { n, o } of legs) o.set(j['hip' + n], j['knee' + n], j['foot' + n], tmp.set(0, 0, 1));
    for (const { n, o } of arms) o.set(j['sh' + n], j['el' + n], j['ha' + n], tmp.set(0, 0, 1));
    for (const x of stripes) { x.t.position.copy(j[x.a]).lerp(j[x.b], x.at); x.t.quaternion.setFromUnitVectors(Y, tmp.subVectors(j[x.b], j[x.a]).normalize()); }
    const across = V().subVectors(j.shL, j.shR).normalize(), low = V().addVectors(j.hipL, j.hipR).multiplyScalar(0.5);
    seat.position.copy(low); low.addScaledVector(V().subVectors(low, j.chest).normalize(), 0.07);
    trunk.set(low, V().copy(j.chest).addScaledVector(V().subVectors(j.chest, seat.position), -0.22), V().copy(j.neck), across);
    const hipM = tmp2.addVectors(j.hipL, j.hipR).multiplyScalar(0.5);
    torso.position.copy(hipM);
    // Sağ omuzdan sol omuza: gövdenin +x yönü (ön yüz +z).
    basis(torso, tmp.subVectors(j.chest, hipM), bx.subVectors(j.shL, j.shR).clone());
    const tl = j.chest.distanceTo(hipM); torso.scale.set(1, tl / 0.42, 1);
    head.position.copy(j.head);
    const up = tmp.subVectors(j.head, j.neck).clone();
    basis(head, up, V().crossVectors(up, look).normalize());
    pads.forEach((p) => {
      p.knee.position.copy(j['knee' + p.s]).addScaledVector(look, 0.06);
      tmp.subVectors(j['hip' + p.s], j['foot' + p.s]);
      basis(p.knee, tmp, V(1, 0, 0));
      p.knee.position.copy(j['knee' + p.s]).addScaledVector(bz.clone(), -0.01).addScaledVector(look, 0.055);
      p.elbow.position.copy(j['el' + p.s]); p.sh.position.copy(j['sh' + p.s]);
    });
    gloves.forEach((g, i) => { const s = i ? 'R' : 'L'; g.position.copy(j['ha' + s]); g.quaternion.setFromUnitVectors(Y, tmp.subVectors(j['ha' + s], j['el' + s]).normalize()); });
    boots.forEach((g, i) => {
      const s = i ? 'R' : 'L'; g.position.copy(j['foot' + s]);
      // Botun burnu +x: kaval yukarı, burun gövdenin baktığı yana.
      by.subVectors(j['knee' + s], j['foot' + s]).multiplyScalar(0.35).add(V(0, 0.65, 0)).normalize();
      bx.copy(look).addScaledVector(by, -look.dot(by)).normalize(); bz.crossVectors(bx, by).normalize(); mat.makeBasis(bx, by, bz); g.quaternion.setFromRotationMatrix(mat);
    });
  }

  const ik = (from, to, a, b, pole, out) => {
    const d = tmp.subVectors(to, from), len = Math.min(d.length(), a + b - 0.001); d.normalize();
    const x = (a * a - b * b + len * len) / (2 * len), h = Math.sqrt(Math.max(0, a * a - x * x));
    const side = tmp2.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
    out.copy(from).addScaledVector(d, x).addScaledVector(side, h);
  };

  const spring = { hip: 0, v: 0, air: false };
  const FACE = V(0.8, 0, -0.6).normalize(), LOOK = V(0.45, 0, -0.9).normalize();
  /** Sürüş duruşu. w: benzetim durumu, t: zaman. Ayaklar tahtadan hiç ayrılmaz. */
  function pose(w, t, dt, landed) {
    if (landed) spring.v -= Math.min(2.4, 0.5 + landed * 0.16);
    spring.v += (-spring.hip * 90 - spring.v * 11) * dt; spring.hip += spring.v * dt;
    const cr = w.crouch, steer = w.steer, air = w.air ? 1 : 0, shake = w.inAsh ? 1 : 0;
    const bob = Math.sin(t * 9.3) * 0.012 * (w.v / 30) * (1 - air) + Math.sin(t * 31) * 0.014 * shake;
    const tuck = air * (0.13 + 0.1 * Math.min(1, w.grab + Math.abs(w.flip) / 3));
    const hipH = 0.7 - cr * 0.2 - Math.abs(steer) * 0.07 - tuck + spring.hip + bob;
    const footY = 0.155;
    J.footL.set(0.07, footY, -0.36); J.footR.set(-0.05, footY, 0.34);
    const hx = -0.1 + steer * 0.14 - cr * 0.08, hz = -0.03 - cr * 0.04;
    J.hipL.set(hx + 0.04, hipH, hz - 0.1); J.hipR.set(hx - 0.04, hipH, hz + 0.1);
    ik(J.hipL, J.footL, 0.43, 0.43, V(1, 0.1, -0.45), J.kneeL); ik(J.hipR, J.footR, 0.43, 0.43, V(1, 0.1, 0.12), J.kneeR);
    const hipM = V().addVectors(J.hipL, J.hipR).multiplyScalar(0.5);
    const lean = 0.42 + cr * 0.38 + tuck * 0.4 + (w.inAsh ? 0.1 : 0);
    const up = V(FACE.x * lean + steer * 0.22, 1, FACE.z * lean - 0.12 - cr * 0.1).normalize();
    J.chest.copy(hipM).addScaledVector(up, 0.4);
    J.neck.copy(hipM).addScaledVector(up, 0.54);
    J.head.copy(J.neck).addScaledVector(V(up.x * 0.15, 1, up.z * 0.15 - 0.1).normalize(), 0.14);
    // Omuzlar: gövde yana bakar, sol omuz önde (-z).
    const across = V().crossVectors(up, FACE).normalize(); // sol omuz yönü
    if (across.z > 0) across.negate();
    J.shL.copy(J.chest).addScaledVector(across, 0.21).addScaledVector(up, 0.05); J.shR.copy(J.chest).addScaledVector(across, -0.21).addScaledVector(up, 0.05);
    const sway = Math.sin(t * 3.1) * 0.035, flail = w.wobble * Math.sin(t * 22) * 0.2;
    const hl = V(J.shL.x + 0.16 - steer * 0.22, J.shL.y - 0.16 + air * 0.22 + sway + flail - cr * 0.1 - steer * 0.12, J.shL.z - 0.44 + cr * 0.08);
    const hr = V(J.shR.x - 0.04 - steer * 0.28, J.shR.y - 0.2 + air * 0.32 - sway - flail + steer * 0.14, J.shR.z + 0.44 - cr * 0.08);
    if (w.grab > 0.05) hr.lerp(V(0.2, 0.2, 0.06), w.grab);
    if (cr > 0.5) { hl.lerp(V(0.22, J.shL.y - 0.42, -0.42), (cr - 0.5) * 1.4); }
    ik(J.shL, hl, 0.27, 0.27, V(-0.4, -0.6, 0.2), J.elL); ik(J.shR, hr, 0.27, 0.27, V(-0.4, -0.6, -0.2), J.elR);
    J.haL.copy(hl); J.haR.copy(hr);
    for (const s of ['L', 'R']) { tmp.subVectors(J['ha' + s], J['el' + s]).setLength(0.27); J['ha' + s].copy(J['el' + s]).add(tmp); }
    apply(J, LOOK);
  }

  return { root, body, board, J, apply, pose, look: LOOK, reset() { spring.hip = 0; spring.v = 0; } };
}

/** Düşüşte gevşek gövde: eklemler nokta, kemikler sabit uzunluk; tahta ayrı savrulur. */
export function createRagdoll(rider) {
  const LINKS = [['footL', 'kneeL'], ['footR', 'kneeR'], ['kneeL', 'hipL'], ['kneeR', 'hipR'], ['hipL', 'hipR'], ['hipL', 'chest'], ['hipR', 'chest'], ['chest', 'neck'], ['neck', 'head'], ['chest', 'shL'], ['chest', 'shR'], ['shL', 'shR'], ['shL', 'elL'], ['shR', 'elR'], ['elL', 'haL'], ['elR', 'haR'], ['shL', 'neck'], ['shR', 'neck'], ['shL', 'hipL'], ['shR', 'hipR'], ['chest', 'head']];
  let P = null, prev = null, len = null, on = false, home = null;
  const boardV = V(), boardW = V();
  function start(vel, up, scene) {
    const root = rider.root; root.updateWorldMatrix(true, true); home = root.parent;
    P = {}; prev = {};
    for (const n of JOINTS) {
      P[n] = rider.J[n].clone().applyMatrix4(rider.body.matrixWorld);
      const k = n === 'head' || n === 'chest' ? 1.25 : n.startsWith('foot') ? 0.7 : 1;
      prev[n] = P[n].clone().addScaledVector(vel, -k / 60).add(V((Math.random() - 0.5) * 0.09, -up * k / 60, (Math.random() - 0.5) * 0.09));
    }
    len = LINKS.map(([a, b]) => P[a].distanceTo(P[b]));
    const look = rider.look.clone().transformDirection(root.matrixWorld);
    // Gövde artık dünya uzayında çizilir; tahta ayrılır.
    scene.attach(rider.board); scene.add(root);
    root.position.set(0, 0, 0); root.quaternion.identity(); rider.body.position.set(0, 0, 0); rider.body.quaternion.identity();
    boardV.copy(vel).multiplyScalar(0.85).add(V(3, up + 2.5, 0)); boardW.set(5, 3, 7);
    on = true; start.look = look;
  }
  /** wall: kapalı kapının dünya z'si; gövde ve tahta ondan öteye geçemez. */
  function step(dt, floor, wall = -Infinity) {
    if (!on) return;
    for (const n of JOINTS) {
      const p = P[n], o = prev[n], vx = (p.x - o.x) * 0.995, vy = (p.y - o.y) * 0.995, vz = (p.z - o.z) * 0.995;
      o.copy(p); p.x += vx; p.y += vy - 9.81 * dt * dt; p.z += vz;
    }
    for (let it = 0; it < 5; it++) {
      LINKS.forEach(([a, b], i) => { const d = P[b].clone().sub(P[a]), l = d.length() || 1, k = (l - len[i]) / l * 0.5; P[a].addScaledVector(d, k); P[b].addScaledVector(d, -k); });
      for (const n of JOINTS) {
        const p = P[n], f = floor(p.x, -p.z) + 0.11;
        if (p.z < wall) { p.z = wall; prev[n].z = wall; }
        if (p.y < f) { p.y = f; prev[n].x += (p.x - prev[n].x) * 0.07; prev[n].z += (p.z - prev[n].z) * 0.07; prev[n].y += (p.y - prev[n].y) * 0.5; }
      }
    }
    rider.apply(P, start.look);
    const b = rider.board;
    boardV.y -= 9.81 * dt; b.position.addScaledVector(boardV, dt); b.rotateX(boardW.x * dt); b.rotateY(boardW.y * dt); b.rotateZ(boardW.z * dt);
    if (b.position.z < wall) { b.position.z = wall; boardV.z = Math.abs(boardV.z) * 0.2; }
    const f = floor(b.position.x, -b.position.z) + 0.08;
    if (b.position.y < f) { b.position.y = f; boardV.y = Math.abs(boardV.y) * 0.35; boardV.x *= 0.8; boardV.z *= 0.9; boardW.multiplyScalar(0.7); }
  }
  function stop() {
    if (!on) return;
    on = false;
    home.add(rider.root); rider.root.add(rider.board); rider.board.position.set(0, 0, 0); rider.board.quaternion.identity();
  }
  return { start, step, stop, get on() { return on; }, get centre() { return P ? P.chest : null; } };
}
