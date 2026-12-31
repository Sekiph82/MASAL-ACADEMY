// Özgün çocuk karakterleri (11-12 yaş oranları): kodla kurulur, eklemli pozlarla hareket eder.
// Dış model ya da doku kullanılmaz; her eklemin parçaları tek ağda birleştirilir.
import * as THREE from './assets/three/three.module.js';

const M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });

function merge(parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const { g, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } of parts) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));
    const n = g.index ? g.toNonIndexed() : g.clone();
    n.applyMatrix4(m);
    pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
    c.set(color);
    for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
const ball = (r, w = 18, h = 14) => new THREE.SphereGeometry(r, w, h);
const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 4, 12);

function headParts(o) {
  const skin = o.skin, hc = o.hairColor, R = 0.19;
  const P = [{ g: ball(R, 26, 20), color: skin, p: [0, 0.17, 0], s: [1, 1.05, 0.98] }];
  for (const x of [-1, 1]) {
    P.push({ g: ball(0.04, 10, 8), color: skin, p: [x * 0.188, 0.15, 0] });
    P.push({ g: ball(0.034, 12, 10), color: 0xffffff, p: [x * 0.066, 0.175, 0.163], s: [1, 1.15, 0.6] });
    P.push({ g: ball(0.022, 10, 8), color: 0x2a1a12, p: [x * 0.064, 0.173, 0.185], s: [1, 1.15, 0.5] });
    P.push({ g: ball(0.007, 6, 4), color: 0xffffff, p: [x * 0.057, 0.183, 0.197] });
    P.push({ g: cap(0.008, 0.045), color: hc, p: [x * 0.068, 0.228, 0.172], r: [0, 0, Math.PI / 2 + x * 0.12] });
    P.push({ g: ball(0.028, 8, 6), color: 0xe58a78, p: [x * 0.108, 0.112, 0.143], s: [1, 0.6, 0.3] });
    if (o.girl) P.push({ g: cap(0.005, 0.03), color: 0x2a1a12, p: [x * 0.096, 0.2, 0.17], r: [0, 0, x * -0.9] });
  }
  P.push({ g: ball(0.02, 8, 6), color: skin, p: [0, 0.128, 0.19] });
  P.push({ g: new THREE.TorusGeometry(0.042, 0.009, 6, 16, Math.PI * 0.8), color: 0x8d3b35, p: [0, 0.098, 0.172], r: [0.25, 0, Math.PI * 1.1] });
  const top = (scale = 1.07) => P.push({ g: new THREE.SphereGeometry(R * scale, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), color: hc, p: [0, 0.185, -0.008], r: [-0.28, 0, 0] });
  const back = () => P.push({ g: ball(R * 0.98), color: hc, p: [0, 0.18, -0.038], s: [1.05, 1.02, 0.95] });
  if (o.hair === 'curly') {
    top(); back();
    for (let i = 0; i < 46; i++) {
      // Yüzün önü açık kalacak biçimde küre üstüne dağılmış bukleler.
      const y = 1 - (i / 45) * 1.45, rad = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      if (z > 0.45 && y < 0.62) continue;
      P.push({ g: ball(0.062, 9, 7), color: hc, p: [x * 0.2, 0.18 + y * 0.2, z * 0.19 - 0.012] });
    }
    for (const x of [-1, 1]) for (let i = 0; i < 4; i++) P.push({ g: ball(0.058 - i * 0.004, 9, 7), color: hc, p: [x * (0.19 + (i % 2) * 0.022), 0.12 - i * 0.062, -0.035] });
    P.push({ g: new THREE.TorusGeometry(0.19, 0.012, 6, 28, Math.PI), color: 0xffd21f, p: [0, 0.21, 0.01], r: [-0.35, 0, 0] });
  } else if (o.hair === 'short') { top(1.08); back(); }
  else if (o.hair === 'crop') { top(1.06); for (let i = 0; i < 16; i++) { const a = i * 2.39996, q = Math.sqrt(i / 16) * 0.13; P.push({ g: ball(0.05, 8, 6), color: hc, p: [Math.cos(a) * q, 0.355 - q * q * 3.2, Math.sin(a) * q - 0.015] }); } back(); }
  else if (o.hair === 'ponytail') { top(1.09); back(); P.push({ g: cap(0.062, 0.17), color: hc, p: [0, 0.13, -0.24], r: [0.6, 0, 0] }); P.push({ g: ball(0.05), color: o.shirt, p: [0, 0.235, -0.2] }); }
  else if (o.hair === 'bun') { top(1.09); back(); P.push({ g: ball(0.09), color: hc, p: [0, 0.4, -0.05] }); }
  else if (o.hair === 'bob') { top(1.1); back(); for (const x of [-1, 1]) P.push({ g: cap(0.07, 0.11), color: hc, p: [x * 0.165, 0.14, -0.045] }); }
  else if (o.hair === 'hijab') {
    const sc = o.scarf;
    P.push({ g: new THREE.SphereGeometry(R * 1.14, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.4), color: sc, p: [0, 0.185, -0.005], r: [-0.22, 0, 0] });
    P.push({ g: ball(R * 1.1, 22, 16), color: sc, p: [0, 0.165, -0.05], s: [1.08, 1.05, 0.95] });
    for (const x of [-1, 1]) P.push({ g: cap(0.055, 0.12), color: sc, p: [x * 0.163, 0.09, 0.02] });
    P.push({ g: ball(0.14), color: sc, p: [0, -0.015, 0.02], s: [1.15, 0.6, 0.95] });
  }
  if (o.glasses) {
    for (const x of [-1, 1]) P.push({ g: new THREE.TorusGeometry(0.052, 0.007, 6, 22), color: 0x1d2a44, p: [x * 0.068, 0.175, 0.2] });
    P.push({ g: cap(0.006, 0.03), color: 0x1d2a44, p: [0, 0.182, 0.202], r: [0, 0, Math.PI / 2] });
  }
  return P;
}

const BASE = { hipY: 0.66, hip: 0, torso: 0, headX: 0, headY: 0, aL: [0.02, 0.14], eL: -0.16, aR: [0.02, -0.14], eR: -0.16, tL: [0, 0.02], kL: 0, tR: [0, -0.02], kR: 0 };

// Her poz (süre) → eklem açıları. Negatif x = uzvun öne gitmesi.
const POSES = {
  idle: (t) => ({ torso: Math.sin(t * 1.7) * 0.015, headY: Math.sin(t * 0.6) * 0.18 }),
  ready: () => ({ hipY: 0.63, torso: 0.14, tL: [-0.22, 0.09], kL: 0.34, tR: [-0.1, -0.09], kR: 0.25, aL: [-0.25, 0.3], aR: [-0.25, -0.3], eL: -0.7, eR: -0.7 }),
  walk: (t) => { const s = Math.sin(t * 7); return { tL: [s * 0.5, 0], kL: Math.max(0, -Math.cos(t * 7)) * 0.7, tR: [-s * 0.5, 0], kR: Math.max(0, Math.cos(t * 7)) * 0.7, aL: [-s * 0.35, 0.12], aR: [s * 0.35, -0.12], torso: 0.05 }; },
  run: (t) => { const s = Math.sin(t * 11); return { hipY: 0.66 + Math.abs(Math.cos(t * 11)) * 0.04, torso: 0.22, tL: [s * 0.85 - 0.15, 0], kL: 0.3 + Math.max(0, -Math.cos(t * 11)) * 1.2, tR: [-s * 0.85 - 0.15, 0], kR: 0.3 + Math.max(0, Math.cos(t * 11)) * 1.2, aL: [-s * 0.9, 0.2], aR: [s * 0.9, -0.2], eL: -1.3, eR: -1.3 }; },
  dribble: () => ({ torso: 0.16, tL: [-0.55, 0], kL: 0.55, tR: [0.4, 0], kR: 0.75, aL: [0.5, 0.35], aR: [-0.6, -0.35], eL: -0.9, eR: -0.9 }),
  // Öndeki ayak yere yakın uzanır: topa ya da rakibin ayağına değdiği açıkça görünür.
  tackle: () => ({ hipY: 0.44, torso: -0.3, tR: [-1.25, -0.02], kR: 0.05, tL: [0.3, 0.06], kL: 1.3, aL: [-0.5, 0.7], aR: [0.5, -0.7], eL: -0.5, eR: -0.5 }),
  // Düşüş: bir diz yerde, gövde öne eğik, iki el öne uzanır; uzuvlar birbirine geçmez.
  trip: () => ({ hipY: 0.36, hip: 0.5, torso: 0.45, headX: -0.55, tL: [-0.5, 0.12], kL: 2.0, tR: [-1.5, -0.14], kR: 1.3, aL: [-1.5, 0.3], aR: [-1.5, -0.3], eL: -0.1, eR: -0.1 }),
  lie: () => ({ hipY: 0.17, hip: -1.5, headX: 0.1, tL: [0, 0.14], tR: [0, -0.14], aL: [0, 0.5], aR: [0, -0.5] }),
  sad: () => ({ torso: 0.18, headX: 0.5, aL: [-0.35, -0.05], aR: [-0.35, 0.05], eL: -0.5, eR: -0.5 }),
  open: () => ({ aL: [-0.9, 0.9], aR: [-0.9, -0.9], eL: -0.4, eR: -0.4 }),
  push: () => ({ torso: 0.25, tL: [-0.5, 0], kL: 0.5, tR: [0.4, 0], kR: 0.4, aL: [-1.55, 0.1], aR: [-1.55, -0.1], eL: -0.05, eR: -0.05 }),
  dizzy: (t) => ({ torso: Math.sin(t * 2) * 0.16, headX: 0.25, headY: Math.sin(t * 1.4) * 0.3, aR: [-1.7, 0.4], eR: -2.3 }),
  drink: () => ({ headX: -0.3, aR: [-1.25, 0.25], eR: -2.1 }),
  runup: (t) => { const s = Math.sin(t * 11); return { torso: 0.05, headX: -0.75, tL: [s * 0.8 - 0.1, 0], kL: 0.3 + Math.max(0, -Math.cos(t * 11)), tR: [-s * 0.8 - 0.1, 0], kR: 0.3 + Math.max(0, Math.cos(t * 11)), aL: [-2.4, 0.3], aR: [-2.4, -0.3] }; },
  sit: (t) => ({ hipY: 0.15, torso: 0.34, headX: 0.25, headY: Math.sin(t * 2.4) * 0.06, tR: [-1.9, -0.05], kR: 1.4, tL: [-1.45, 0.28], kL: 0.2, aL: [-1.0, -0.12], aR: [-1.05, 0.14], eL: -0.25, eR: -0.25 }),
  rest: () => ({ hipY: 0.15, torso: -0.05, tR: [-1.5, -0.08], kR: 0.05, tL: [-2.1, 0.2], kL: 2.0, aL: [0.45, 0.25], aR: [0.45, -0.25], eL: -0.1, eR: -0.1 }),
  kneel: () => ({ hipY: 0.36, torso: 0.2, headX: 0.15, tL: [-1.5, 0.05], kL: 1.55, tR: [0, -0.05], kR: 1.6, aL: [-0.55, 0.15], aR: [-0.55, -0.15], eL: -0.6, eR: -0.6 }),
  whistle: () => ({ aR: [-1.15, 0.3], eR: -2.0, aL: [0.02, 0.2] }),
  point: () => ({ aR: [-1.65, -0.12], eR: -0.02, aL: [0.02, 0.18] }),
  advantage: () => ({ aL: [-1.35, 0.2], aR: [-1.35, -0.2], eL: -0.05, eR: -0.05, torso: 0.1 }),
  cheer: (t) => ({ aL: [-0.2, 2.5 + Math.sin(t * 6) * 0.2], aR: [-0.2, -2.5 - Math.sin(t * 6) * 0.2], eL: -0.2, eR: -0.2 }),
  wave: (t) => ({ aR: [-0.2, -2.5 + Math.sin(t * 7) * 0.3], eR: -0.5 }),
  wheel: (t) => ({ hipY: 0.56, tL: [-1.55, 0.05], kL: 1.5, tR: [-1.55, -0.05], kR: 1.5, aL: [-0.25, 0.3], aR: [-0.25, -0.3], eL: -0.85, eR: -0.85, headY: Math.sin(t * 0.7) * 0.2 }),
  // Hentbolda top elde taşınır: sağ el topu önde tutar, bacaklar koşar.
  carry: (t) => { const s = Math.sin(t * 9); return { torso: 0.14, tL: [s * 0.6 - 0.1, 0], kL: 0.3 + Math.max(0, -Math.cos(t * 9)) * 0.8, tR: [-s * 0.6 - 0.1, 0], kR: 0.3 + Math.max(0, Math.cos(t * 9)) * 0.8, aR: [-1.0, -0.3], eR: -0.9, aL: [-s * 0.6, 0.3], eL: -0.9 }; },
  hug: () => ({ torso: 0.2, aL: [-1.2, -0.1], aR: [-1.2, 0.1], eL: -0.7, eR: -0.7 }),
};

export function makeKid(o) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const mesh = (parts, parent) => { const m = new THREE.Mesh(merge(parts), M); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const hips = joint(body, 0, BASE.hipY, 0);
  mesh([{ g: cap(0.135, 0.06), color: o.shorts, p: [0, 0.01, 0], s: [1.08, 0.82, 0.82] }], hips);
  const torso = joint(hips, 0, 0.02, 0);
  const trunk = [
    { g: cap(0.15, 0.2), color: o.shirt, p: [0, 0.23, 0], s: [1.05, 1, 0.78] },
    { g: new THREE.TorusGeometry(0.066, 0.018, 6, 18), color: o.trim ?? 0xffffff, p: [0, 0.455, 0.006], r: [Math.PI / 2 - 0.2, 0, 0] },
    { g: cap(0.05, 0.06), color: o.skin, p: [0, 0.48, 0] },
  ];
  if (o.whistle) {
    trunk.push({ g: new THREE.TorusGeometry(0.085, 0.008, 6, 24), color: 0x10131c, p: [0, 0.35, 0.105], r: [-0.25, 0, 0], s: [0.8, 1.25, 1] });
    trunk.push({ g: cap(0.024, 0.04), color: 0xd4dae4, p: [0, 0.23, 0.14], r: [0, 0, Math.PI / 2] });
  }
  mesh(trunk, torso);
  const head = joint(torso, 0, 0.47, 0);
  mesh(headParts(o), head);
  head.scale.setScalar(1.13);
  const arm = (x) => {
    const s = joint(torso, x * 0.185, 0.39, 0);
    mesh([{ g: ball(0.064, 10, 8), color: o.shirt }, { g: cap(0.055, 0.1), color: o.shirt, p: [0, -0.08, 0] }, { g: cap(0.043, 0.07), color: o.sleeve ?? o.skin, p: [0, -0.17, 0] }], s);
    const e = joint(s, 0, -0.22, 0);
    mesh([{ g: cap(0.04, 0.13), color: o.sleeve ?? o.skin, p: [0, -0.09, 0] }, { g: ball(0.052, 12, 10), color: o.skin, p: [0, -0.2, 0], s: [0.9, 1.1, 0.8] }], e);
    if (o.watch && x < 0) mesh([{ g: new THREE.TorusGeometry(0.043, 0.014, 6, 16), color: 0x10131c, p: [0, -0.15, 0], r: [Math.PI / 2, 0, 0] }], e);
    return [s, e];
  };
  const leg = (x) => {
    const th = joint(hips, x * 0.085, -0.02, 0);
    mesh([{ g: cap(0.07, 0.12), color: o.shorts, p: [0, -0.09, 0] }, { g: cap(0.052, 0.1), color: o.legs ?? o.skin, p: [0, -0.24, 0] }], th);
    const kn = joint(th, 0, -0.31, 0);
    mesh([{ g: cap(0.047, 0.2), color: o.socks, p: [0, -0.13, 0] }, { g: cap(0.058, 0.1), color: o.shoes, p: [0, -0.29, 0.045], r: [Math.PI / 2, 0, 0], s: [1.05, 1, 0.82] }, { g: cap(0.05, 0.1), color: 0xf2f2f2, p: [0, -0.325, 0.047], r: [Math.PI / 2, 0, 0], s: [1.15, 1, 0.35] }], kn);
    return [th, kn];
  };
  const [sL, eL] = arm(1), [sR, eR] = arm(-1), [tL, kL] = leg(1), [tR, kR] = leg(-1);
  body.scale.setScalar(o.scale ?? 1);

  const cur = JSON.parse(JSON.stringify(BASE));
  let name = 'idle', clock = Math.random() * 6;
  const apply = () => {
    hips.position.y = cur.hipY; hips.rotation.x = cur.hip; torso.rotation.x = cur.torso; head.rotation.set(cur.headX, cur.headY, 0);
    sL.rotation.set(cur.aL[0], 0, cur.aL[1]); sR.rotation.set(cur.aR[0], 0, cur.aR[1]); eL.rotation.x = cur.eL; eR.rotation.x = cur.eR;
    tL.rotation.set(cur.tL[0], 0, cur.tL[1]); tR.rotation.set(cur.tR[0], 0, cur.tR[1]); kL.rotation.x = cur.kL; kR.rotation.x = cur.kR;
  };
  return {
    root,
    play(n) { if (POSES[n]) name = n; },
    // Sağ elin dünyadaki yeri (top elde durur).
    hand(v) { eR.updateWorldMatrix(true, false); return eR.localToWorld(v.set(0.02, -0.28, 0.06)); },
    anim: () => name,
    update(dt, snap = false) {
      clock += dt;
      const goal = { ...BASE, ...POSES[name](clock) }, k = snap ? 1 : 1 - Math.exp(-dt * 16);
      for (const key of Object.keys(BASE)) {
        if (Array.isArray(BASE[key])) { cur[key][0] += (goal[key][0] - cur[key][0]) * k; cur[key][1] += (goal[key][1] - cur[key][1]) * k; }
        else cur[key] += (goal[key] - cur[key]) * k;
      }
      apply();
    },
  };
}
