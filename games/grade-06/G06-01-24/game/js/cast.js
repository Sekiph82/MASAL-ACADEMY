// cast.js: the teacher and his nephew. Professor Burpington (about 2.6 tall) and Blip (about 0.9).
// makeProf(), makeBlip() -> Group.  animCast(g, t, dt, { mood, mouth, look }) every frame.  mouthOf(g, v) -> where the burp comes out.
import { T } from './gfx.js';
import { sculpt, group, show, spring, near, lerp, clamp, sstep, onHull, loop, star, oval, eyeRig, eyeClay, setEye } from './skin.js';

const TAU = 6.28319,
  sin = Math.sin,
  V = (x, y, z) => new T.Vector3(x, y, z);
// ---------- arms that reach for a spot ----------
const a1 = V(),
  b1 = V(),
  c1 = V(),
  a2 = V(),
  b2 = V(),
  c2 = V(),
  mA = new T.Matrix4(),
  mB = new T.Matrix4(),
  qI = new T.Quaternion();
function reach(sh, el, L1, L2, p, pole) {
  // p: hand target in the shoulder's parent space. pole: which way the elbow sticks out
  a2.copy(p).sub(sh.position);
  const d = clamp(a2.length(), Math.abs(L1 - L2) + 0.02, (L1 + L2) * 0.995);
  a2.normalize();
  const bend = Math.acos(clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
  a1.set(0, -L1 - L2 * Math.cos(bend), L2 * Math.sin(bend)).normalize();
  b1.set(0, -1, 0);
  b1.addScaledVector(a1, -b1.dot(a1));
  if (b1.lengthSq() < 1e-6) b1.set(0, 0, -1);
  b1.normalize();
  c1.crossVectors(a1, b1);
  b2.copy(pole).addScaledVector(a2, -pole.dot(a2));
  if (b2.lengthSq() < 1e-6) b2.set(0, 0, -1);
  b2.normalize();
  c2.crossVectors(a2, b2);
  mA.makeBasis(a1, b1, c1).transpose();
  mB.makeBasis(a2, b2, c2).multiply(mA);
  sh.quaternion.setFromRotationMatrix(mB);
  el.rotation.x = -bend;
}

// ---------- Professor Burpington ----------
const PROF = {
  skin: '#2dbdb0',
  deep: '#178a8c',
  pale: '#8fe0c8',
  spot: '#57cdb6',
  vest: '#b5783c',
  trim: '#7a4622',
  shirt: '#fbf3e2',
  pants: '#3a4a7d',
  tie: '#e8392f',
  gold: '#ffc53d',
  horn: '#f6e3b8',
  hair: '#ffffff',
  gum: '#e8718c',
  dark: '#5b1530',
};
const TORSO = [
  { y: -0.12, w: 0.03, d: 0.03 },
  { y: -0.09, w: 0.5, d: 0.4 },
  { y: 0.06, w: 0.68, d: 0.55, z: 0.03 },
  { y: 0.28, w: 0.76, d: 0.63, z: 0.05 },
  { y: 0.52, w: 0.74, d: 0.6, z: 0.03 },
  { y: 0.76, w: 0.68, d: 0.5 },
  { y: 0.94, w: 0.56, d: 0.4, z: -0.02 },
  { y: 1.03, w: 0.32, d: 0.27, z: -0.02 },
  { y: 1.05, w: 0.03, d: 0.03 },
];
const L1 = 0.46,
  L2 = 0.5,
  EX = 0.272,
  EY = 0.765; // arm bones, and how far each eye sits from the middle
export function makeProf() {
  const g = new T.Group(),
    rig = {},
    B = (n, p, x, y, z) => (rig[n] = group(p, x, y, z)),
    P = PROF,
    body = B('body', g, 0, 0.46, 0),
    head = B('head', body, 0, 0.98, 0.02);
  B('jaw', head, 0, 0.36, -0.34);
  B('tongue', rig.jaw, 0, -0.02, 0.24);
  B('tuft', head, 0, 1.08, -0.04);
  B('tie', body, 0, 0.93, 0.44);
  B('watch', body, 0.34, 0.3, 0.66);
  B('glass', head, 0, EY, 0.665);
  B('tail', body, 0, 0.1, -0.5);
  for (const [t, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    B('arm' + t, body, s * 0.7, 0.8, 0);
    B('fore' + t, rig['arm' + t], 0, -L1, 0);
    B('hand' + t, rig['fore' + t], 0, -0.36, 0);
    B('curl' + t, rig['hand' + t], 0, -0.2, 0);
    B('idx' + t, rig['hand' + t], -s * 0, -0.2, 0.0);
    B('leg' + t, body, s * 0.33, 0.02, 0);
    B('ear' + t, head, s * 0.7, 0.66, -0.1);
    B('brow' + t, head, s * 0.285, 1.04, 0.49);
    B('cheek' + t, head, s * 0.5, 0.52, 0.4);
    eyeRig(rig, head, t, s * EX, EY, 0.45);
  }
  B('chalk', rig.handR, 0, -0.3, 0.03);
  sculpt(g, rig, 'prof', profClay, {
    pose: (r) => {
      r.jaw.rotation.x = 0.32;
      r.armL.rotation.z = -1.1;
      r.armR.rotation.z = 1.1;
    },
    reach: 1.7,
  });
  lens(rig.glass);
  g.userData = {
    kind: 'prof',
    rig,
    body,
    head,
    L1,
    L2,
    c: {},
    w: {},
    mood: 'idle',
    mt: 0,
    s: 1,
    hip: 0.46,
    headY: 0.98,
    headZ: 0.02,
    jawY: 0.36,
    tonZ: 0.24,
    browY: 1.04,
    browK: 1,
    lift: 0.07,
    jawK: 0.5,
    k: 1,
    reach: 1,
    eyeH: 2.15,
    lipZ: 0.95,
    soft: profSoft,
  };
  animCast(g, 0, 0.01, {});
  return g;
}
let lensMat = null;
function lens(parent) {
  // two thin glass domes: the only see-through part
  lensMat ||= Object.assign(new T.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.05, roughness: 0.03, metalness: 0, envMapIntensity: 1, depthWrite: false }), { name: 'lens' });
  lensMat.userData.shared = true;
  const m = new T.InstancedMesh(new T.SphereGeometry(0.5, 16, 6, 0, TAU, 0, 0.5).rotateX(1.5708).translate(0, 0, -0.44), lensMat, 2);
  [-1, 1].forEach((s, i) => m.setMatrixAt(i, new T.Matrix4().makeTranslation(s * EX, 0, 0)));
  m.renderOrder = 3;
  m.castShadow = false;
  parent.add(m);
}
const smile = (k) => (v) => {
  const f = clamp((v[2] + 0.1) / 0.5, 0, 1);
  v[1] += k(v) * 0.17 * Math.pow(v[0] / 0.7, 2) * f;
}; // the lip line curves up at the corners
function profClay(c) {
  const P = PROF,
    hide = { k: 'hide' };
  // body: shirt, trousers, vest
  c.on('body').hull(TORSO, 0, 0, 0, P.shirt, { k: 'cloth', seg: 28, steps: 11 });
  c.hull(
    [
      { y: -0.14, w: 0.03, d: 0.03 },
      { y: -0.11, w: 0.52, d: 0.42 },
      { y: 0.04, w: 0.7, d: 0.57, z: 0.03 },
      { y: 0.17, w: 0.76, d: 0.63, z: 0.04 },
      { y: 0.19, w: 0.74, d: 0.6, z: 0.04 },
    ],
    0,
    0,
    0,
    P.pants,
    { k: 'denim', seg: 28, steps: 7 },
  );
  const V0 = TORSO.slice(1, 8),
    gap = (t) => 0.06 + 0.7 * sstep(0.42, 1, t) + 0.3 * sstep(0.22, 0, t),
    vestAt = (t, a, off) => onHull(V0, 3, t, a, off);
  c.hull(V0, 0, 0, 0, P.vest, {
    k: 'tweed',
    off: 0.045,
    thick: 0.05,
    open: gap,
    seg: 32,
    steps: 11,
    tint: (p, k) => {
      if (p[2] < -0.05) {
        k[0] *= 0.42;
        k[1] *= 0.5;
        k[2] *= 0.85;
      }
    },
  });
  for (const s of [-1, 1]) {
    // piping, buttons, pockets
    c.tube(
      Array.from({ length: 13 }, (_, i) => vestAt(i / 12, s * gap(i / 12), 0.035)),
      0.02,
      P.trim,
      { k: 'leather', seg: 6, steps: 26 },
    );
    c.box(0.27, 0.045, 0.05, ...pos(vestAt(0.36, s * 0.62, 0.06)), P.trim, { k: 'leather', r: 0.02, rot: [0, s * 0.55, -s * 0.07] });
  }
  c.tube(
    Array.from({ length: 21 }, (_, i) => vestAt(0.02, lerp(gap(0), TAU - gap(0), i / 20), 0.035)),
    0.02,
    P.trim,
    { k: 'leather', seg: 6, steps: 34 },
  );
  for (const t of [0.2, 0.33, 0.46]) {
    const p = vestAt(t, 0.1, 0.05);
    c.spin(
      [
        [0, -0.016],
        [0.045, -0.014],
        [0.05, 0.004],
        [0.04, 0.018],
        [0.024, 0.01],
        [0, 0.01],
      ],
      ...p,
      '#5a3218',
      { k: 'gloss', seg: 14, rot: [1.5708, 0, 0], occ: false },
    );
  }
  c.ring(0.36, 0.055, 0, 0.99, 0, P.shirt, {
    k: 'cloth',
    seg: 26,
    sides: 8,
    tall: 1.5,
    warp: (v) => {
      v[2] *= 0.86;
    },
  });
  for (const s of [-1, 1])
    c.pad(
      [
        [0, 0.05],
        [-0.03 * s, -0.14],
        [s * 0.25, 0.02],
        [s * 0.22, 0.09],
      ]
        .map((p) => p)
        .sort((a, b) => Math.atan2(a[1] - 0.005, a[0] - s * 0.11) - Math.atan2(b[1] - 0.005, b[0] - s * 0.11)),
      0.05,
      s * 0.05,
      0.97,
      0.375,
      '#ffffff',
      { k: 'cloth', bev: 0.02, rot: [-0.5, s * 0.25, 0], occ: false },
    );
  // watch chain and watch
  c.tube([vestAt(0.36, 0.12, 0.09), vestAt(0.28, 0.28, 0.12), vestAt(0.3, 0.44, 0.1), vestAt(0.37, 0.55, 0.075)], 0.014, P.gold, { k: 'gold', seg: 6, steps: 14, occ: false });
  c.on('watch')
    .ring(0.03, 0.012, 0, 0.01, 0, P.gold, { k: 'gold', rot: [1.5708, 0, 0], seg: 12, sides: 5, occ: false })
    .spin(
      [
        [0, -0.035],
        [0.08, -0.034],
        [0.098, -0.012],
        [0.098, 0.012],
        [0.086, 0.034],
        [0.076, 0.03],
      ],
      0,
      -0.12,
      0,
      P.gold,
      { k: 'gold', seg: 22, rot: [1.5708, 0, 0] },
    )
    .spin(
      [
        [0.08, 0],
        [0, 0.008],
      ],
      0,
      -0.12,
      0.03,
      '#fffdf4',
      { k: 'gloss', seg: 20, rot: [1.5708, 0, 0], occ: false },
    )
    .box(0.012, 0.055, 0.01, 0, -0.1, 0.042, '#22304a', { r: 0.004, b: 1, occ: false })
    .box(0.045, 0.012, 0.01, 0.018, -0.12, 0.042, '#e8392f', { r: 0.004, b: 1, occ: false });
  // bow tie
  c.on('tie');
  for (const s of [-1, 1]) {
    c.pad(
      [
        [0.03, -0.055],
        [0.16, -0.125],
        [0.27, -0.13],
        [0.3, 0],
        [0.27, 0.13],
        [0.16, 0.125],
        [0.03, 0.055],
        [0.01, 0],
      ].map(([x, y]) => [x, y]),
      0.1,
      0,
      0,
      0,
      P.tie,
      { k: 'cloth', bev: 0.05, bs: 2, puff: 0.03, rings: [0.35, 0.7], flip: s < 0, rot: [0, 0, s * 0.05] },
    );
    for (const [x, y] of [
      [0.1, 0.045],
      [0.12, -0.05],
      [0.2, 0.075],
      [0.2, -0.02],
      [0.215, -0.09],
      [0.265, 0.03],
    ])
      c.ball(0.018, 0.018, 0.012, s * x, y, 0.066 + (x < 0.15 ? 0.006 : 0) - Math.abs(y) * 0.1 - (x > 0.25 ? 0.02 : 0), '#fff0cf', { k: 'cloth', b: 1, occ: false });
    c.tube(
      [
        [s * 0.06, 0, 0.05],
        [s * 0.13, 0.015, 0.075],
        [s * 0.2, 0.02, 0.07],
      ],
      [0.012, 0.012, 0.004],
      '#a8211b',
      { k: 'cloth', seg: 5, steps: 4, occ: false },
    );
  }
  c.box(0.1, 0.12, 0.13, 0, 0, 0.01, '#c92a22', { k: 'cloth', r: 0.04, b: 3 });
  // tail
  c.on('tail')
    .tube(
      [
        [0, 0, 0.1],
        [0, -0.02, -0.16],
        [0, 0.08, -0.34],
        [0, 0.26, -0.4],
      ],
      [0.16, 0.13, 0.1, 0.06],
      P.skin,
      { ...hide, seg: 12, steps: 10 },
    )
    .ball(0.09, 0.11, 0.09, 0, 0.33, -0.4, P.pale, { k: 'plush', b: 2 });
  headClay(c, P, hide);
  limbClay(c, P, hide);
}
const pos = (p) => p;
function headClay(c, P, hide) {
  const mouthed = (v) => (v[1] < 0.41 ? 1 : 1 - sstep(0.41, 0.62, v[1]));
  const top = [
    { y: 0.37, w: 0.03, d: 0.03 },
    { y: 0.375, w: 0.6, d: 0.46, z: 0.02 },
    { y: 0.42, w: 0.7, d: 0.55, z: 0.02 },
    { y: 0.6, w: 0.735, d: 0.58, z: 0.01 },
    { y: 0.82, w: 0.73, d: 0.565 },
    { y: 1.0, w: 0.64, d: 0.48, z: -0.02 },
    { y: 1.1, w: 0.42, d: 0.32, z: -0.03 },
    { y: 1.12, w: 0.03, d: 0.03, z: -0.03 },
  ];
  c.on('head').hull(top, 0, 0, 0, P.skin, {
    ...hide,
    e: 3.2,
    seg: 36,
    steps: 14,
    warp: smile(mouthed),
    tint: (p, k, n) => {
      if (n[1] < -0.75 && p[1] < 0.6) {
        k[0] = 0.32;
        k[1] = 0.025;
        k[2] = 0.075;
      }
    },
  });
  c.box(1.0, 0.34, 0.24, 0, 0.28, -0.3, P.dark, { k: 'gum', r: 0.08, ao: 0.6 }).box(1.16, 0.56, 0.3, 0, 0.28, -0.4, P.skin, { ...hide, r: 0.15, b: 2 }); // the back of the mouth, and the nape that hides it
  for (const s of [-1, 1])
    for (const [x, y, z, r] of [
      [0.5, 1.0, 0.14, 0.085],
      [0.3, 1.09, -0.22, 0.07],
      [0.6, 0.94, -0.2, 0.07],
      [0.7, 0.72, 0.26, 0.05],
    ])
      c.ball(r, r * 0.4, r, s * x, y, z, P.spot, { ...hide, rot: [z * 0.4, 0, -s * (x > 0.5 ? 0.9 : 0.35)], b: 2, occ: false });
  // upper gum and two goofy top teeth
  c.tube(
    Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10 - 0.5) * 2,
        v = [a * 0.58, 0.375, 0.02 + 0.5 * Math.pow(1 - Math.pow(Math.abs(a) * 0.92, 3.6), 1 / 3.6)];
      smile(() => 1)(v);
      return v;
    }),
    0.045,
    P.gum,
    { k: 'gum', seg: 7, steps: 20, ao: 0.4, occ: false },
  );
  for (const x of [-0.075, 0.075]) c.box(0.135, 0.13, 0.07, x, 0.33, 0.49, '#fffaf0', { k: 'tooth', r: 0.035, ao: 0.3, occ: false });
  // nose and its shine, freckle line, mouth corners
  c.ball(0.15, 0.11, 0.12, 0, 0.55, 0.59, P.deep, { ...hide, b: 3, rough: 0.28 }).ball(0.035, 0.02, 0.02, -0.05, 0.61, 0.675, '#d8fff4', { k: 'gloss', occ: false, ao: 0, b: 2, rot: [-0.5, 0, 0.3] });
  for (const s of [-1, 1]) c.ball(0.028, 0.022, 0.02, s * 0.065, 0.505, 0.68, '#0c4d50', { occ: false, b: 2, rot: [0.3, 0, 0] });
  // cheeks
  for (const [t, s] of [
    ['L', -1],
    ['R', 1],
  ])
    c.on('cheek' + t).ball(0.21, 0.15, 0.1, 0, 0.02, 0.0, P.skin, {
      ...hide,
      b: 3,
      tint: (p, k) => {
        const d = 1 - sstep(0.02, 0.17, Math.hypot(p[0], p[1] * 1.2));
        if (p[2] > 0) {
          k[0] = lerp(k[0], 1.05, 0.85 * d);
          k[1] = lerp(k[1], 0.3, 0.75 * d);
          k[2] = lerp(k[2], 0.3, 0.75 * d);
        }
      },
    });
  // horns with rings
  c.on('head');
  for (const s of [-1, 1]) {
    c.tube(
      [
        [s * 0.42, 1.0, 0.0],
        [s * 0.53, 1.15, 0.01],
        [s * 0.6, 1.28, -0.02],
        [s * 0.6, 1.4, -0.07],
      ],
      [0.13, 0.115, 0.08, 0.035],
      P.horn,
      { k: 'horn', seg: 14, steps: 10, c2: '#d9a860' },
    );
    for (const [x, y, z, r] of [
      [0.475, 1.075, 0.01, 0.128],
      [0.545, 1.18, 0.008, 0.108],
      [0.588, 1.275, -0.018, 0.086],
    ])
      c.ring(r, 0.018, s * x, y, z, '#e2bd7c', { k: 'horn', rot: [0, 0, -s * (0.62 - (y - 1.07) * 1.6)], seg: 14, sides: 5, occ: false });
  }
  // white hair: a tuft on top, clouds at the sides and back
  const lock = (pts, r, col = P.hair) => c.tube(pts, r, col, { k: 'hair', seg: 8, steps: 5, flat: [1, 0.72], grad: 0.22 });
  const wig = [
    { y: 0.42, w: 0.74, d: 0.6, z: -0.02 },
    { y: 0.52, w: 0.79, d: 0.65, z: -0.02 },
    { y: 0.7, w: 0.8, d: 0.64, z: -0.02 },
    { y: 0.88, w: 0.74, d: 0.56, z: -0.02 },
    { y: 0.96, w: 0.66, d: 0.46, z: -0.02 },
  ];
  c.hull(wig, 0, 0, 0, P.hair, {
    k: 'hair',
    e: 2.8,
    off: 0.02,
    thick: 0.12,
    open: (t) => 1.72 + t * 0.34,
    seg: 22,
    steps: 5,
    warp: (v) => {
      const a = Math.atan2(v[0], v[2]),
        k = 1 + 0.05 * sin(a * 13) * (1 - Math.abs(v[1] - 0.69) * 1.6);
      v[0] *= k;
      v[2] *= k;
    },
  });
  [
    [1.76, 0.5, 0.3, 0.13],
    [1.85, 0.74, 0.34, 0.12],
    [2.15, 0.42, 0.2, 0.15],
    [2.5, 0.4, -0.05, 0.16],
    [2.86, 0.4, 0.12, 0.16],
    [3.42, 0.4, -0.12, 0.16],
    [3.78, 0.4, 0.05, 0.16],
    [4.13, 0.42, -0.2, 0.15],
    [4.43, 0.74, -0.34, 0.12],
    [4.52, 0.5, -0.3, 0.13],
  ].forEach(([a, y, turn, r], i) => {
    const p = onHull(wig, 2.8, (y - 0.42) / 0.54, a, 0.0),
      dx = Math.sin(a),
      dz = Math.cos(a),
      up = y > 0.6 ? 0.1 : i % 2 ? -0.06 : -0.12;
    lock(
      [
        [p[0] - dx * 0.08, y + 0.08, p[2] - dz * 0.08],
        [p[0] + dx * 0.05, y - 0.02, p[2] + dz * 0.05],
        [p[0] + dx * 0.17 + dz * turn * 0.3, y + up, p[2] + dz * 0.17 - dx * turn * 0.3],
      ],
      [r, r * 0.9, r * 0.16],
    );
  });
  c.on('tuft');
  for (const [x, z, h, bx, bz, r] of [
    [0, 0.02, 0.36, 0.12, 0.1, 0.12],
    [-0.14, 0.0, 0.28, -0.16, 0.06, 0.1],
    [0.14, -0.02, 0.27, 0.2, 0.0, 0.1],
    [-0.05, 0.12, 0.22, -0.08, 0.2, 0.09],
    [0.08, -0.12, 0.26, 0.05, -0.16, 0.1],
  ])
    lock(
      [
        [x, -0.06, z],
        [x + bx * 0.25, h * 0.55, z + bz * 0.2],
        [x + bx, h, z + bz],
      ],
      [r, r * 0.85, 0.015],
    );
  for (const [t, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    eyeClay(c, t, 0.2, '#a8622a', P.skin, { rim: '#0f6468', big: 0.72 });
    c.on('brow' + t)
      .tube(
        [
          [-s * 0.21, -0.02, 0.0],
          [-s * 0.1, 0.035, 0.05],
          [s * 0.06, 0.05, 0.045],
          [s * 0.19, 0.0, -0.03],
          [s * 0.27, -0.045, -0.12],
        ],
        [0.028, 0.072, 0.08, 0.06, 0.01],
        P.hair,
        { k: 'hair', seg: 9, steps: 10, flat: [1, 0.8], occ: false },
      )
      .tube(
        [
          [-s * 0.02, 0.06, 0.03],
          [s * 0.1, 0.105, 0.03],
          [s * 0.23, 0.1, -0.04],
        ],
        [0.05, 0.05, 0.006],
        P.hair,
        { k: 'hair', seg: 7, steps: 5, occ: false },
      );
    c.on('ear' + t)
      .pad(
        loop(
          [
            [0, -0.13],
            [0.17, -0.17],
            [0.31, -0.06],
            [0.27, 0.11],
            [0.12, 0.17],
            [-0.02, 0.11],
          ],
          18,
        ),
        0.11,
        0,
        0,
        0,
        P.skin,
        { ...hide, bev: 0.055, bs: 3, puff: 0.015, flip: s < 0, rot: [0, -s * 0.5, 0], bs: 2 },
      )
      .pad(
        loop(
          [
            [0.04, -0.07],
            [0.14, -0.1],
            [0.22, -0.05],
            [0.21, 0.05],
            [0.12, 0.1],
            [0.03, 0.06],
          ],
          14,
        ),
        0.05,
        s * 0.018,
        0,
        0.045,
        '#ff9f98',
        { k: 'skin', bev: 0.02, flip: s < 0, rot: [0, -s * 0.5, 0], occ: false },
      );
  }
  // round gold glasses
  c.on('glass');
  for (const s of [-1, 1])
    c.ring(0.236, 0.024, s * EX, 0, 0, P.gold, { k: 'gold', rot: [1.5708, 0, 0], seg: 28, sides: 7, ao: 0.5, occ: false }).tube(
      [
        [s * 0.505, 0.04, 0],
        [s * 0.68, 0.06, -0.08],
        [s * 0.765, 0.05, -0.32],
        [s * 0.755, 0.0, -0.74],
      ],
      [0.026, 0.02, 0.018, 0.018],
      P.gold,
      { k: 'gold', seg: 6, steps: 9, occ: false },
    );
  for (const s of [-1, 1])
    for (const [x, w] of [
      [-0.12, 0.022],
      [-0.075, 0.01],
    ])
      c.tube(
        [
          [s * EX + x - 0.03, 0.06, 0.05],
          [s * EX + x + 0.045, 0.15, 0.045],
        ],
        w,
        '#ffffff',
        { k: 'shine', seg: 5, steps: 1, cap: 1, flat: [1, 0.2], glow: 0.4, occ: false, ao: 0 },
      );
  c.tube(
    [
      [-0.05, 0.05, 0.005],
      [0, 0.075, 0.025],
      [0.05, 0.05, 0.005],
    ],
    0.023,
    P.gold,
    { k: 'gold', seg: 7, steps: 6, occ: false },
  );
  // jaw with an underbite: it sits a little in front of the lip, and two tusks point up
  const J = [
    { y: -0.4, w: 0.03, d: 0.03, z: 0.42 },
    { y: -0.385, w: 0.42, d: 0.34, z: 0.42 },
    { y: -0.28, w: 0.61, d: 0.5, z: 0.42 },
    { y: -0.12, w: 0.68, d: 0.56, z: 0.42 },
    { y: -0.03, w: 0.69, d: 0.57, z: 0.42 },
    { y: 0.0, w: 0.64, d: 0.53, z: 0.42 },
    { y: -0.012, w: 0.54, d: 0.44, z: 0.42 },
    { y: -0.03, w: 0.03, d: 0.03, z: 0.42 },
  ];
  const lift = (v) => {
    const f = clamp((v[2] - 0.24) / 0.5, 0, 1);
    v[1] += clamp((v[1] + 0.36) / 0.36, 0, 1) * 0.17 * Math.pow(v[0] / 0.7, 2) * f;
  };
  c.on('jaw').hull(J, 0, 0, 0, P.skin, {
    ...hide,
    e: 3.2,
    seg: 36,
    steps: 14,
    warp: lift,
    tint: (p, k, n) => {
      const w = Math.max(Math.abs(p[0]) / 0.56, Math.abs(p[2] - 0.42) / 0.46);
      if (n[1] > 0.5 && w < 1) {
        k[0] = 0.36;
        k[1] = 0.03;
        k[2] = 0.09;
        return;
      }
      const f = sstep(0.62, 0.9, p[2]) * sstep(0.42, 0.2, Math.abs(p[0])) * sstep(-0.03, -0.1, p[1]);
      const q = [0.13, 0.62, 0.46];
      for (let i = 0; i < 3; i++) k[i] = lerp(k[i], q[i], f * 0.7);
    },
  });
  const lip = (a, r) => {
    const v = [a * 0.6 * r, 0.0, 0.42 + 0.5 * r * Math.pow(1 - Math.pow(Math.abs(a) * 0.93, 3.6), 1 / 3.6)];
    lift(v);
    return v;
  };
  c.tube(
    Array.from({ length: 11 }, (_, i) => lip((i / 10 - 0.5) * 2, 0.94)),
    0.045,
    P.gum,
    { k: 'gum', seg: 7, steps: 20, ao: 0.4, occ: false },
  );
  for (const s of [-1, 1]) {
    const p = lip(s * 0.56, 0.99);
    c.box(0.15, 0.2, 0.1, p[0], p[1] + 0.045, p[2] + 0.02, '#fffaf0', { k: 'tooth', r: 0.05, b: 2, c2: '#f3dfb4', ao: 0.4, rot: [0.05, s * 0.3, -s * 0.05], taper: [0.78, 0.8] });
  }
  c.on('tongue').box(0.62, 0.12, 0.66, 0, 0.03, 0.2, '#ff6d86', {
    k: 'tongue',
    r: 0.06,
    b: 2,
    n: 6,
    occ: false,
    ao: 0.3,
    warp: (v) => {
      v[1] += 0.03 - 0.05 * Math.exp(-v[0] * v[0] * 160) - v[0] * v[0] * 0.25;
      const e = 1 - 0.4 * Math.pow(Math.max(0, v[2] / 0.33), 3);
      v[0] *= e;
    },
  });
}
function limbClay(c, P, hide) {
  for (const [t, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    c.on('arm' + t)
      .ball(0.185, 0.19, 0.185, 0, -0.01, 0, P.shirt, { k: 'cloth', b: 3 })
      .tube(
        [
          [0, 0, 0],
          [0, -0.24, 0],
          [0, -L1, 0],
        ],
        [0.17, 0.155, 0.14],
        P.shirt,
        { k: 'cloth', seg: 14, steps: 6 },
      );
    c.ring(0.19, 0.024, -s * 0.045, 0.0, 0, P.trim, { k: 'leather', rot: [0, 0, 1.45], seg: 22, sides: 6, occ: false });
    c.on('fore' + t)
      .ball(0.142, 0.142, 0.142, 0, 0, 0, P.shirt, { k: 'cloth', b: 3 })
      .tube(
        [
          [0, 0, 0],
          [0, -0.17, 0],
        ],
        [0.14, 0.142],
        P.shirt,
        { k: 'cloth', seg: 14, steps: 2 },
      )
      .pad(oval(0.075, 0.095, 12), 0.05, 0, 0.0, -0.13, P.trim, { k: 'leather', bev: 0.02, occ: false });
    c.ring(0.128, 0.042, 0, -0.17, 0, '#ffffff', { k: 'cloth', seg: 20, sides: 7, tall: 1.5 }).tube(
      [
        [0, -0.14, 0],
        [0, -0.38, 0],
      ],
      [0.112, 0.118],
      P.skin,
      { ...hide, seg: 14, steps: 3 },
    );
    c.on('hand' + t)
      .box(0.25, 0.24, 0.17, 0, -0.1, 0, P.skin, { ...hide, r: 0.08, b: 2 })
      .pad(oval(0.075, 0.07, 12), 0.03, 0, -0.1, -0.08, P.pale, { k: 'skin', bev: 0.012, occ: false })
      .tube(
        [
          [-s * 0.07, -0.06, 0.05],
          [-s * 0.16, -0.11, 0.09],
          [-s * 0.19, -0.19, 0.1],
        ],
        [0.062, 0.058, 0.05],
        P.skin,
        { ...hide, seg: 9, steps: 5 },
      );
    const nail = (x, y, z) => c.ball(0.026, 0.034, 0.014, x, y, z, '#e9fff5', { k: 'gloss', b: 1, occ: false });
    c.on('curl' + t);
    for (const x of [0.0, 0.085]) {
      c.tube(
        [
          [s * x, 0.03, 0],
          [s * x * 1.1, -0.07, 0],
          [s * x * 1.2, -0.14, 0],
        ],
        [0.056, 0.055, 0.047],
        P.skin,
        { ...hide, seg: 9, steps: 4 },
      );
      nail(s * x * 1.2, -0.155, 0.04);
    }
    c.on('idx' + t).tube(
      [
        [-s * 0.085, 0.03, 0],
        [-s * 0.088, -0.08, 0],
        [-s * 0.09, -0.16, 0],
      ],
      [0.055, 0.054, 0.046],
      P.skin,
      { ...hide, seg: 9, steps: 4 },
    );
    nail(-s * 0.09, -0.175, 0.04);
    c.on('leg' + t)
      .tube(
        [
          [0, 0.06, 0],
          [0, -0.16, 0],
        ],
        [0.24, 0.215],
        P.pants,
        { k: 'denim', seg: 16, steps: 2 },
      )
      .ring(0.2, 0.045, 0, -0.18, 0, '#4d609c', { k: 'denim', seg: 22, sides: 7, tall: 1.3 })
      .tube(
        [
          [0, -0.16, 0],
          [0, -0.32, 0.01],
        ],
        [0.165, 0.17],
        P.skin,
        { ...hide, seg: 14, steps: 2 },
      );
    c.box(0.42, 0.2, 0.56, 0, -0.36, 0.09, P.skin, { ...hide, r: 0.095, b: 2, n: 3, puff: [0, 0.02, 0] });
    for (const x of [-0.13, 0, 0.13])
      c.ball(0.078, 0.075, 0.09, x, -0.375, 0.35, P.skin, { ...hide, b: 2 }).ball(0.04, 0.03, 0.03, x, -0.345, 0.425, '#e9fff5', { k: 'gloss', b: 1, occ: false, rot: [-0.5, 0, 0] });
  }
  c.on('chalk').tube(
    [
      [0, 0.02, 0.02],
      [0, -0.1, 0.06],
    ],
    0.024,
    '#ffffff',
    { k: 'rubber', seg: 8, steps: 1, occ: false },
  );
}

// ---------- how they move ----------
// A mood gives numbers for the whole body. Moods are mixed by weight, so he always melts from one into the next.
// R, L: where the hands go. Rp, Lp: which way the elbows stick out. Rh, Lh: turn of the wrist. fR, fL: curled fingers. iR, iL: curled pointing finger.
const REST = {
  by: 0,
  bx: 0,
  bz: 0,
  bt: 0,
  hx: 0,
  hy: 0,
  hz: 0,
  jaw: 0,
  lid: 0.86,
  joy: 0.35,
  bL: 0,
  bR: 0,
  tL: 0,
  tR: 0,
  puff: 0,
  sq: 0,
  eyeX: 0,
  eyeY: 0,
  follow: 1,
  chalk: 0,
  lL: 0,
  lR: 0,
  shake: 0,
  R: [0.4, 0.4, 0.8],
  L: [-0.4, 0.36, 0.8],
  Rp: [1, -0.5, -0.5],
  Lp: [-1, -0.5, -0.5],
  Rh: [-0.35, 0, -0.5],
  Lh: [-0.35, 0, 0.5],
  fR: 0.35,
  fL: 0.35,
  iR: 0.25,
  iL: 0.25,
};
const hump = (a, b, c, d, t) => sstep(a, b, t) * (1 - sstep(c, d, t));
const MOODS = {
  idle: (t) => {
    const g = hump(6.2, 6.6, 7.4, 7.9, t % 9.5);
    return { bz: sin(t * 0.9) * 0.018, hz: sin(t * 0.7) * 0.035, R: [lerp(0.4, 0.42, g), lerp(0.4, 1.56, g), lerp(0.8, 0.86, g)], iR: 0.25 - 0.25 * g, fR: 0.35 + g, push: g, lid: 0.86 - g * 0.3 };
  }, // now and then he pushes his glasses up
  talk: (t) => ({
    hx: sin(t * 3.1) * 0.05,
    hz: sin(t * 1.7) * 0.06,
    hy: sin(t * 1.1) * 0.1,
    bz: sin(t * 1.5) * 0.03,
    R: [0.72 + sin(t * 2.3) * 0.1, 0.66 + sin(t * 3.4) * 0.12, 0.72],
    L: [-0.66 + sin(t * 1.9 + 1) * 0.1, 0.5 + sin(t * 2.7 + 2) * 0.1, 0.72],
    Rh: [-1.1, 0.3, 0.3],
    Lh: [-1.1, -0.3, -0.3],
    fR: 0.15,
    fL: 0.15,
    iR: 0,
    iL: 0.05,
    bL: 0.03 + sin(t * 2.1) * 0.03,
    bR: 0.03 + sin(t * 2.6 + 1) * 0.035,
    joy: 0.5,
  }),
  think: (t) => ({
    hz: 0.14,
    hx: -0.12,
    hy: 0.12,
    R: [0.3, 1.08 + Math.max(0, sin(t * 5)) * 0.03, 0.76],
    Rp: [1, -1, 0.1],
    Rh: [0.1, 0, -0.6],
    fR: 1.15,
    iR: 0.1,
    L: [0.22, 0.42, 0.84],
    Lp: [-1, -0.3, 0.2],
    Lh: [0, 0.3, 1.2],
    eyeX: 0.45 + sin(t * 0.8) * 0.3,
    eyeY: 0.6,
    follow: 0,
    bL: 0.02,
    bR: 0.09,
    tR: 0.05,
    tL: -0.12,
    lid: 0.8,
    joy: 0.15,
    bz: 0.03,
  }),
  point: (t) => ({
    aim: 1,
    fR: 1.5,
    iR: 0,
    fL: 0.3,
    L: [-0.62, 0.3, 0.62],
    Lp: [-1, 0, -0.4],
    Lh: [-0.2, 0, 0.9],
    bL: 0.05,
    bR: 0.08,
    joy: 0.6,
    lid: 0.95,
    hz: -0.05,
    hx: sin(t * 2.6) * 0.03,
    bt: 0.12,
    jaw: 0.08,
  }),
  clap: (t) => {
    const k = Math.abs(sin(t * 7.5));
    return {
      R: [0.1 + 0.26 * k, 0.72, 0.92],
      L: [-0.1 - 0.26 * k, 0.72, 0.92],
      Rp: [1, -0.2, 0],
      Lp: [-1, -0.2, 0],
      Rh: [-0.9, 0, -0.35],
      Lh: [-0.9, 0, 0.35],
      fR: 0,
      fL: 0,
      iR: 0,
      iL: 0,
      joy: 1,
      lid: 0.8,
      jaw: 0.22,
      by: Math.abs(sin(t * 3.75)) * 0.06,
      hx: -0.08,
      bL: 0.07,
      bR: 0.07,
      hz: sin(t * 3.75) * 0.05,
    };
  },
  cheer: (t) => {
    const k = Math.abs(sin(t * 5));
    return {
      by: k * 0.34,
      sq: (0.3 - k) * 0.16,
      R: [0.98, 1.58 + sin(t * 10) * 0.08, 0.22],
      L: [-0.98, 1.58 - sin(t * 10) * 0.08, 0.22],
      Rp: [1, -0.4, -0.5],
      Lp: [-1, -0.4, -0.5],
      Rh: [0, 0, 0.2],
      Lh: [0, 0, -0.2],
      fR: 0,
      fL: 0,
      iR: 0,
      iL: 0,
      jaw: 0.75,
      joy: 1,
      lid: 0.74,
      bL: 0.1,
      bR: 0.1,
      hx: -0.16,
      lL: 0.35 * k,
      lR: -0.3 * k,
    };
  },
  comfort: (t) => ({
    hz: 0.16,
    hx: 0.08,
    bx: 0.08,
    R: [0.16, 0.66, 0.86],
    Rp: [1, -0.6, 0.1],
    Rh: [-0.2, 0, -1.1],
    fR: 0.2,
    iR: 0.2,
    L: [-0.66, 0.5 + sin(t * 1.4) * 0.03, 0.8],
    Lh: [-1.3, -0.4, -0.2],
    fL: 0.1,
    iL: 0.05,
    lid: 0.66,
    joy: 0.75,
    tL: 0.26,
    tR: 0.26,
    bL: 0.04,
    bR: 0.04,
    bz: sin(t * 1.2) * 0.02,
  }),
  surprise: (t, mt) => {
    const k = Math.exp(-mt * 4) * sin(Math.min(1, mt * 5) * 3.14);
    return {
      by: 0.3 * k,
      sq: -0.08 * k,
      R: [0.72, 1.3, 0.62],
      L: [-0.72, 1.3, 0.62],
      Rp: [1, -0.6, -0.2],
      Lp: [-1, -0.6, -0.2],
      Rh: [-0.3, 0, 0.1],
      Lh: [-0.3, 0, -0.1],
      fR: 0,
      fL: 0,
      iR: 0,
      iL: 0,
      jaw: 0.55,
      lid: 1.12,
      joy: 0,
      bL: 0.13,
      bR: 0.13,
      tL: 0.12,
      tR: 0.12,
      bx: -0.08,
      hx: -0.06,
    };
  },
  write: (t) => ({
    aim: 0.86,
    chalk: 1,
    wig: 1,
    bt: 0.45,
    fR: 1.1,
    iR: 0.7,
    L: [-0.55, 0.32, 0.6],
    Lh: [0, 0, 0.8],
    hz: 0.08,
    hx: 0.04,
    lid: 0.78,
    joy: 0.45,
    bL: 0.02,
    bR: 0.05,
    bz: sin(t * 2) * 0.02,
  }),
  listen: (t) => ({
    hz: -0.2,
    hx: 0.05,
    hy: 0.12,
    bx: 0.1,
    L: [-0.86, 1.52, 0.18],
    Lp: [-1, -0.8, 0.1],
    Lh: [0, 0, -0.3],
    fL: 0.1,
    iL: 0.1,
    R: [0.4, 0.42, 0.8],
    bL: 0.09,
    bR: 0.05,
    lid: 0.94,
    joy: 0.45,
    bz: 0.04 + sin(t * 1.1) * 0.015,
  }),
  // the big one: breathe in, hold, BUUURP, then a happy sigh and a shy hand on the belly
  burp: (t, mt) => {
    const inn = sstep(0, 0.85, mt) * (1 - sstep(1.0, 1.12, mt)),
      go = hump(1.02, 1.12, 2.0, 2.35, mt),
      sigh = hump(2.3, 2.7, 3.4, 4.2, mt);
    return {
      puff: inn,
      sq: -0.13 * inn + 0.16 * go * (0.6 + 0.4 * sin(t * 31)),
      bx: -0.2 * inn + 0.26 * go,
      hx: -0.12 * inn - 0.3 * go,
      jaw: go * 1.25,
      shake: go,
      lid: 0.86 - 0.8 * inn + go * 0.1 - sigh * 0.45,
      joy: 0.35 + sigh * 0.6,
      bL: -0.05 * inn + 0.12 * go,
      bR: -0.05 * inn + 0.12 * go,
      by: inn * 0.05 + sigh * 0.0,
      tongue: go,
      R: [lerp(lerp(0.4, 0.95, go), 0.18, sigh), lerp(lerp(0.4, 0.62, go), 0.42, sigh), lerp(lerp(0.82, 0.1, go), 0.86, sigh)],
      L: [-lerp(0.4, 0.95, go), lerp(0.36, 0.62, go), lerp(0.82, 0.1, go)],
      fR: 0.3 - 0.3 * go,
      fL: 0.3 - 0.3 * go,
      iR: 0.2,
      iL: 0.2,
    };
  },
};
const add = (out, m, w) => {
  for (const k in m) {
    const v = m[k];
    if (Array.isArray(v)) for (let i = 0; i < 3; i++) out[k][i] += (v[i] - REST[k][i]) * w;
    else out[k] = (out[k] || 0) + (v - (REST[k] || 0)) * w;
  }
};
const pose = {},
  pt = V(),
  po = V(),
  dir = V(),
  wm = new T.Matrix4(),
  hp = V();
export function animCast(g, t, dt, o = {}) {
  const u = g.userData,
    r = u.rig,
    mood = MOODS[o.mood] ? o.mood : 'idle';
  dt = clamp(dt || 0.016, 0.001, 0.1);
  if (mood !== u.mood) {
    u.mood = mood;
    u.mt = 0;
  }
  u.mt += dt;
  for (const k in REST) pose[k] = Array.isArray(REST[k]) ? REST[k].slice() : REST[k];
  pose.aim = pose.wig = pose.push = pose.tongue = 0;
  let sum = 0;
  for (const k in MOODS) {
    u.w[k] = near(u.w[k] ?? (k === 'idle' ? 1 : 0), k === mood ? 1 : 0, dt, 9);
    sum += u.w[k];
  }
  for (const k in MOODS) if (u.w[k] > 0.004) add(pose, MOODS[k](t, k === mood ? u.mt : 9), u.w[k] / sum);
  const p = pose,
    c = u.c,
    breath = sin(t * 1.9),
    mouth = clamp(o.mouth || 0, 0, 1);
  // where to look: eyes jump there first, the head follows
  let yaw = 0,
    pitch = 0;
  g.updateWorldMatrix(true, false);
  if (o.look) {
    wm.copy(g.matrixWorld).invert();
    pt.copy(o.look).applyMatrix4(wm);
    hp.set(0, u.eyeH || 2.1, 0.4);
    dir.copy(pt).sub(hp);
    yaw = clamp(Math.atan2(dir.x, dir.z), -1.35, 1.35);
    pitch = clamp(Math.atan2(dir.y, Math.hypot(dir.x, dir.z)), -0.7, 0.7);
  }
  const glance = o.look ? 0 : sin(t * 0.37) * sin(t * 0.91) * 0.3;
  yaw *= p.follow;
  pitch *= p.follow;
  c.yaw = near(c.yaw || 0, yaw * 0.62 + glance * 0.4, dt, 6);
  c.pit = near(c.pit || 0, pitch * 0.55, dt, 6);
  c.ex = near(c.ex || 0, clamp(yaw + glance - c.yaw, -0.62, 0.62) + p.eyeX * 0.6, dt, 22);
  c.ey = near(c.ey || 0, clamp(pitch - c.pit, -0.4, 0.4) + p.eyeY * 0.6, dt, 22);
  const jaw = Math.max(p.jaw, mouth * 0.62),
    shk = p.shake * 0.5 * sin(t * 47),
    j2 = p.shake * sin(t * 39 + 1);
  // body
  const sq = p.sq + breath * 0.008,
    puff = p.puff,
    bt = p.bt + (p.aim > 0.02 && o.look ? clamp(yaw, -1, 1) * 0.35 * Math.min(1, p.aim) : 0);
  r.body.position.y = u.hip + p.by * u.k;
  r.body.rotation.set(p.bx + j2 * 0.02, bt, p.bz + shk * 0.03);
  r.body.scale.set(1 + sq * 0.7 + puff * 0.13, 1 - sq + puff * 0.03, 1 + sq * 0.7 + puff * 0.17);
  r.head.rotation.set(p.hx - c.pit + j2 * 0.04 - mouth * 0.05 - jaw * 0.24, p.hy + c.yaw - bt * 0.6, p.hz + shk * 0.07);
  const inv = 1 / Math.sqrt(r.body.scale.x);
  r.head.scale.setScalar(inv * (1 + puff * 0.03));
  r.jaw.rotation.x = jaw * u.jawK + j2 * 0.05;
  r.head.position.set(0, u.headY + jaw * u.lift, u.headZ + jaw * 0.05 * u.k);
  r.jaw.position.y = u.jawY - jaw * 0.03 * u.k;
  r.tongue.rotation.x = -jaw * 0.16 - p.tongue * (0.1 + 0.16 * sin(t * 36));
  r.tongue.position.z = u.tonZ + p.tongue * 0.12 * u.k;
  // face
  const bl = (t * 0.93 + (u.off || 0)) % 4.1,
    bl2 = (t * 0.93 + (u.off || 0)) % 12.3,
    shut = bl < 0.13 || (bl2 > 0.24 && bl2 < 0.36) ? 1 : 0,
    lid = shut && p.shake < 0.1 ? 0 : clamp(p.lid - puff * 0.0, 0, 1.15);
  for (const s of ['L', 'R']) {
    setEye(r, s, lid, shut ? 0.2 : clamp(p.joy, 0, 1), c.ex, c.ey);
    r['brow' + s].position.y = u.browY + p['b' + s] * u.browK;
    r['brow' + s].rotation.z = (s === 'L' ? 1 : -1) * (0.06 + p['t' + s]);
    r['cheek' + s]?.scale.setScalar(1 + puff * 0.75 + clamp(p.joy, 0, 1) * 0.12);
  }
  // arms
  if (p.aim > 0.02) {
    // reach towards the thing he looks at, with the hand on that side
    if (o.look) {
      r.body.updateWorldMatrix(true, false);
      pt.copy(o.look).applyMatrix4(wm.copy(r.body.matrixWorld).invert());
    } else pt.set(3, 1.5, 1.6);
    const right = pt.x >= -0.1,
      k = right ? 'R' : 'L',
      sh = r['arm' + k];
    dir.copy(pt).sub(sh.position).normalize();
    if (dir.z < 0.12) {
      dir.z = 0.12;
      dir.normalize();
    }
    const len = (u.L1 + u.L2) * Math.min(0.98, p.aim),
      w = Math.min(1, p.aim * 1.2),
      q = p[k];
    const tx = sh.position.x + dir.x * len + p.wig * sin(t * 7) * 0.09 * u.k,
      ty = sh.position.y + dir.y * len + p.wig * (sin(t * 11) * 0.06 + sin(t * 1.7) * 0.08) * u.k,
      tz = sh.position.z + dir.z * len;
    q[0] = lerp(q[0], tx / u.reach, w);
    q[1] = lerp(q[1], ty / u.reach, w);
    q[2] = lerp(q[2], tz / u.reach, w);
    for (let i = 0; i < 3; i++) p[k + 'h'][i] *= 1 - w;
    if (!right) {
      const a = p.fR,
        b = p.iR,
        R0 = p.R,
        L0 = REST.L;
      void R0;
      p.fL = lerp(p.fL, a, w);
      p.iL = lerp(p.iL, b, w);
      p.fR = 0.35;
      p.iR = 0.25;
      p.R = [-L0[0], L0[1], L0[2]];
    }
  }
  for (const s of ['L', 'R']) {
    const q = p[s],
      e = p[s + 'p'],
      h = p[s + 'h'],
      K = u.reach;
    pt.set(q[0] * K, q[1] * K, q[2] * K);
    po.set(e[0], e[1], e[2]);
    reach(r['arm' + s], r['fore' + s], u.L1, u.L2, pt, po);
    r['hand' + s].rotation.set(h[0], h[1], h[2]);
    if (r['curl' + s]) {
      r['curl' + s].rotation.x = -p['f' + s];
      r['idx' + s].rotation.x = -p['i' + s];
    }
  }
  if (r.chalk) show(r.chalk, p.chalk > 0.5);
  // legs, and the soft bits that lag behind
  r.legL.rotation.x = p.lL;
  r.legR.rotation.x = p.lR;
  const vy = (p.by - (c.by ?? p.by)) / dt;
  c.by = p.by;
  const vh = (r.head.rotation.y - (c.hr ?? r.head.rotation.y)) / dt;
  c.hr = r.head.rotation.y;
  const flop = spring(u, 'flop', clamp(-vy * 0.16, -0.7, 0.7), dt, 160, 9),
    swing = spring(u, 'swing', clamp(-vh * 0.05 - p.bz * 1.2, -0.6, 0.6), dt, 90, 6);
  u.soft?.(r, t, { flop, swing, shake: p.shake, breath, push: p.push, mouth, mood });
  return p;
}
export function mouthOf(g, v = V()) {
  const u = g.userData;
  g.updateWorldMatrix(true, true);
  return v.set(0, 0.02, u.lipZ).applyMatrix4(u.rig.jaw.matrixWorld);
}
function profSoft(r, t, q) {
  r.tuft.rotation.set(q.flop * 0.5 + q.shake * 0.3 * sin(t * 40), 0, q.swing * 0.8 + sin(t * 1.3) * 0.03);
  r.earL.rotation.z = q.flop * 0.8 + q.shake * 0.3 * sin(t * 37);
  r.earR.rotation.z = -q.flop * 0.8 - q.shake * 0.3 * sin(t * 37 + 1);
  r.earL.rotation.y = r.earR.rotation.y = q.swing * 0.5;
  r.tie.rotation.z = q.swing * 0.35 + q.mouth * 0.06 * sin(t * 13) + q.shake * 0.4 * sin(t * 43);
  r.watch.rotation.z = q.swing * 1.3 + sin(t * 1.6) * 0.06;
  r.watch.rotation.x = 0.12 + q.flop * 0.3;
  r.tail.rotation.set(q.flop * 0.4, sin(t * 2.2) * 0.25 + q.swing, 0);
  r.glass.position.y = EY - 0.02 * (1 - q.push) + q.flop * 0.02 + q.shake * 0.02 * sin(t * 44);
  r.glass.rotation.x = 0.03 * (1 - q.push);
}

// ---------- Blip ----------
const BLIP = {
  skin: '#ffa344',
  deep: '#e06a14',
  pale: '#ffd08f',
  spot: '#ffb25e',
  shirt: '#fff6e4',
  stripe: '#2f8cff',
  shoe: '#2dbdb0',
  sole: '#ffffff',
  pack: '#4a6bff',
  flap: '#ffcf3f',
  trim: '#2b3a8c',
  red: '#f04438',
  gum: '#e8718c',
  dark: '#6b1730',
  horn: '#f8e6bd',
};
export function makeBlip() {
  const g = new T.Group(),
    rig = {},
    B = (n, p, x, y, z) => (rig[n] = group(p, x, y, z)),
    body = B('body', g, 0, 0.13, 0),
    head = B('head', body, 0, 0.135, 0.01);
  B('jaw', head, 0, 0.125, -0.13);
  B('tongue', rig.jaw, 0, -0.01, 0.1);
  B('pack', body, 0, 0.2, -0.17);
  B('charm', rig.pack, 0.17, 0.0, -0.17);
  B('cap', head, 0, 0.452, -0.015);
  B('prop', rig.cap, 0, 0.155, 0);
  B('tail', body, 0, 0.03, -0.14);
  for (const [t, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    B('arm' + t, body, s * 0.19, 0.135, 0.01);
    B('fore' + t, rig['arm' + t], 0, -0.105, 0);
    B('hand' + t, rig['fore' + t], 0, -0.08, 0);
    B('leg' + t, body, s * 0.095, 0.0, 0.01);
    B('brow' + t, head, s * 0.125, 0.402, 0.218);
    B('cheek' + t, head, s * 0.215, 0.165, 0.15);
    eyeRig(rig, head, t, s * 0.122, 0.275, 0.165);
  }
  sculpt(g, rig, 'blip', blipClay, {
    pose: (r) => {
      r.jaw.rotation.x = 0.3;
      r.armL.rotation.z = -1;
      r.armR.rotation.z = 1;
    },
    reach: 1.7,
    fine: 1,
  });
  g.userData = {
    kind: 'blip',
    rig,
    body,
    head,
    L1: 0.105,
    L2: 0.115,
    c: {},
    w: {},
    mood: 'idle',
    mt: 0,
    s: 1,
    off: 1.7,
    hip: 0.13,
    headY: 0.135,
    headZ: 0.01,
    jawY: 0.125,
    tonZ: 0.1,
    browY: 0.402,
    browK: 0.3,
    lift: 0.045,
    jawK: 0.42,
    k: 0.4,
    reach: 0.285,
    eyeH: 0.54,
    lipZ: 0.36,
    soft: blipSoft,
  };
  animCast(g, 0, 0.01, {});
  return g;
}
function blipClay(c) {
  const P = BLIP,
    hide = { k: 'hide' },
    body = [
      { y: -0.05, w: 0.01, d: 0.01 },
      { y: -0.04, w: 0.13, d: 0.1 },
      { y: 0.02, w: 0.19, d: 0.155, z: 0.01 },
      { y: 0.09, w: 0.195, d: 0.16, z: 0.01 },
      { y: 0.14, w: 0.15, d: 0.12 },
      { y: 0.16, w: 0.01, d: 0.01 },
    ];
  // striped shirt over a round tummy
  c.on('body').hull(body, 0, 0, 0, P.shirt, { k: 'knit', e: 2.6, seg: 22, steps: 9 });
  for (const t of [0.34, 0.5, 0.66])
    c.tube(
      Array.from({ length: 17 }, (_, i) => onHull(body, 2.6, t, (i / 16) * TAU, 0.002)),
      0.0135,
      P.stripe,
      { k: 'knit', seg: 4, steps: 20, occ: false },
    );
  c.hull(
    [
      { y: -0.056, w: 0.01, d: 0.01 },
      { y: -0.048, w: 0.14, d: 0.11 },
      { y: 0.0, w: 0.19, d: 0.155, z: 0.01 },
      { y: 0.004, w: 0.18, d: 0.15, z: 0.01 },
    ],
    0,
    0,
    0,
    P.skin,
    { ...hide, e: 2.6, seg: 22, steps: 5 },
  );
  // the much too big backpack, straps first
  for (const s of [-1, 1])
    c.tube(
      [
        [s * 0.13, 0.16, -0.14],
        [s * 0.135, 0.18, 0.0],
        [s * 0.13, 0.12, 0.145],
        [s * 0.15, 0.03, 0.15],
        [s * 0.19, 0.0, 0.0],
        [s * 0.17, 0.02, -0.14],
      ],
      0.024,
      P.trim,
      { k: 'cloth', seg: 6, steps: 18, flat: [1.3, 0.6], occ: false },
    ).box(0.055, 0.04, 0.025, s * 0.137, 0.09, 0.168, '#e8edf6', { k: 'metal', r: 0.008, b: 1, occ: false });
  c.on('pack')
    .box(0.5, 0.52, 0.25, 0, 0.06, -0.11, P.pack, { k: 'cloth', r: 0.09, b: 2, puff: 0.02, n: 3 })
    .box(0.46, 0.2, 0.27, 0, 0.255, -0.115, P.flap, { k: 'cloth', r: 0.075, b: 2, puff: 0.012, n: 2 })
    .box(0.32, 0.22, 0.09, 0, -0.06, -0.25, '#5f7dff', { k: 'cloth', r: 0.04, b: 1, puff: 0.01, n: 2 })
    .box(0.33, 0.045, 0.1, 0, 0.03, -0.252, P.flap, { k: 'cloth', r: 0.02, b: 1 });
  for (const s of [-1, 1])
    c.box(0.045, 0.2, 0.02, s * 0.12, 0.17, -0.252, P.trim, { k: 'leather', r: 0.008, b: 1, occ: false })
      .box(0.065, 0.05, 0.025, s * 0.12, 0.09, -0.256, '#e8edf6', { k: 'metal', r: 0.01, b: 1, occ: false })
      .box(0.07, 0.2, 0.16, s * 0.27, -0.06, -0.11, '#5f7dff', { k: 'cloth', r: 0.032, b: 1 });
  c.tube(
    [
      [-0.05, 0.34, -0.1],
      [-0.045, 0.4, -0.1],
      [0.045, 0.4, -0.1],
      [0.05, 0.34, -0.1],
    ],
    0.016,
    P.trim,
    { k: 'leather', seg: 6, steps: 8 },
  );
  star5(c, 0, -0.07, -0.302, 0.06, P.flap);
  c.tube(
    [
      [0.14, 0.3, -0.13],
      [0.185, 0.47, -0.15],
    ],
    0.022,
    '#ffc628',
    { k: 'gloss', seg: 6, steps: 1, cap: 0 },
  )
    .tube(
      [
        [0.185, 0.47, -0.15],
        [0.2, 0.525, -0.156],
      ],
      [0.022, 0.002],
      '#f3d6a6',
      { k: 'wood', seg: 6, steps: 1, cap: 0, occ: false },
    )
    .tube(
      [
        [-0.16, 0.3, -0.1],
        [-0.18, 0.44, -0.11],
      ],
      0.018,
      '#7fe0a8',
      { k: 'gloss', seg: 6, steps: 1, occ: false },
    );
  c.on('charm')
    .tube(
      [
        [0, 0.02, 0],
        [0, -0.05, 0],
      ],
      0.005,
      '#dfe6f2',
      { k: 'metal', seg: 4, steps: 1, occ: false },
    )
    .box(0.07, 0.07, 0.07, 0, -0.085, 0, P.red, { k: 'gloss', r: 0.018, occ: false })
    .ball(0.012, 0.012, 0.008, -0.013, -0.075, -0.036, '#ffffff', { b: 1, occ: false })
    .ball(0.012, 0.012, 0.008, 0.015, -0.098, -0.036, '#ffffff', { b: 1, occ: false });
  c.on('tail').tube(
    [
      [0, 0, 0.03],
      [0, 0.0, -0.06],
      [0.03, 0.05, -0.12],
    ],
    [0.05, 0.045, 0.02],
    P.skin,
    { ...hide, seg: 8, steps: 5 },
  );
  // head
  const top = [
      { y: 0.13, w: 0.01, d: 0.01 },
      { y: 0.132, w: 0.24, d: 0.19 },
      { y: 0.15, w: 0.28, d: 0.228 },
      { y: 0.25, w: 0.295, d: 0.24 },
      { y: 0.38, w: 0.275, d: 0.22 },
      { y: 0.47, w: 0.17, d: 0.13 },
      { y: 0.485, w: 0.01, d: 0.01 },
    ],
    curve = (v, k) => {
      const f = clamp((v[2] + 0.03) / 0.2, 0, 1);
      v[1] += k * 0.075 * Math.pow(v[0] / 0.28, 2) * f;
    };
  c.on('head')
    .hull(top, 0, 0, 0, P.skin, {
      ...hide,
      e: 2.9,
      seg: 30,
      steps: 12,
      warp: (v) => curve(v, 1 - sstep(0.15, 0.24, v[1])),
      tint: (p, k, n) => {
        if (n[1] < -0.75 && p[1] < 0.24) {
          k[0] = 0.36;
          k[1] = 0.03;
          k[2] = 0.08;
        }
      },
    })
    .box(0.4, 0.13, 0.11, 0, 0.1, -0.12, P.dark, { k: 'gum', r: 0.035, ao: 0.6 })
    .box(0.46, 0.2, 0.12, 0, 0.1, -0.165, P.skin, { ...hide, r: 0.055 });
  c.tube(
    Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8 - 0.5) * 2,
        v = [a * 0.235, 0.132, 0.01 + 0.2 * Math.pow(1 - Math.pow(Math.abs(a) * 0.92, 2.9), 1 / 2.9)];
      curve(v, 1);
      return v;
    }),
    0.017,
    P.gum,
    { k: 'gum', seg: 6, steps: 16, ao: 0.4, occ: false },
  );
  c.box(0.088, 0.095, 0.045, 0.05, 0.094, 0.266, '#fffaf0', { k: 'tooth', r: 0.022, b: 2, ao: 0.2, occ: false }); // his one tooth
  c.ball(0.048, 0.034, 0.036, 0, 0.198, 0.236, P.deep, { ...hide, b: 2, rough: 0.3 }).ball(0.012, 0.007, 0.007, -0.016, 0.218, 0.262, '#fff1dc', { k: 'gloss', b: 1, occ: false, ao: 0 });
  for (const s of [-1, 1]) {
    for (const [x, y, z, r] of [
      [0.18, 0.43, -0.08, 0.036],
      [0.27, 0.3, -0.1, 0.034],
      [0.285, 0.2, -0.02, 0.022],
    ])
      c.ball(r * 0.5, r, r, s * x, y, z, P.spot, { ...hide, b: 1, rot: [0, 0, s * (y > 0.4 ? 0.9 : 0.1)], occ: false });
    for (const [x, y] of [
      [0.17, 0.205],
      [0.195, 0.188],
      [0.185, 0.225],
    ])
      c.ball(0.007, 0.007, 0.005, s * x, y, 0.224 - (x - 0.17) * 0.6, P.deep, { b: 1, occ: false, ao: 0 });
    c.tube(
      [
        [s * 0.24, 0.36, -0.02],
        [s * 0.31, 0.415, -0.02],
        [s * 0.325, 0.47, -0.03],
      ],
      [0.042, 0.034, 0.012],
      P.horn,
      { k: 'horn', seg: 9, steps: 5, c2: '#dfae66' },
    );
  }
  const J = [
      { y: -0.1, w: 0.01, d: 0.01, z: 0.145 },
      { y: -0.095, w: 0.15, d: 0.12, z: 0.145 },
      { y: -0.05, w: 0.24, d: 0.2, z: 0.145 },
      { y: -0.012, w: 0.275, d: 0.232, z: 0.145 },
      { y: 0.0, w: 0.25, d: 0.21, z: 0.145 },
      { y: -0.004, w: 0.2, d: 0.17, z: 0.145 },
      { y: -0.012, w: 0.01, d: 0.01, z: 0.145 },
    ],
    lift = (v) => {
      const f = clamp((v[2] - 0.1) / 0.2, 0, 1);
      v[1] += clamp((v[1] + 0.09) / 0.09, 0, 1) * 0.075 * Math.pow(v[0] / 0.28, 2) * f;
    };
  c.on('jaw').hull(J, 0, 0, 0, P.skin, {
    ...hide,
    e: 2.9,
    seg: 30,
    steps: 13,
    warp: lift,
    tint: (p, k, n) => {
      if (n[1] > 0.5 && Math.max(Math.abs(p[0]) / 0.21, Math.abs(p[2] - 0.145) / 0.18) < 1) {
        k[0] = 0.4;
        k[1] = 0.03;
        k[2] = 0.09;
      }
    },
  });
  c.on('tongue').box(0.2, 0.045, 0.22, 0, 0.014, 0.05, '#ff6d86', {
    k: 'tongue',
    r: 0.022,
    b: 1,
    n: 5,
    occ: false,
    ao: 0.3,
    warp: (v) => {
      v[1] += 0.012 - 0.018 * Math.exp(-v[0] * v[0] * 1500);
      v[0] *= 1 - 0.4 * Math.pow(Math.max(0, v[2] / 0.11), 3);
    },
  });
  for (const [t, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    eyeClay(c, t, 0.108, '#2f7fd6', P.skin, { rim: '#b04a08', big: 0.86 });
    c.on('brow' + t).tube(
      [
        [-s * 0.05, -0.004, 0.0],
        [0, 0.012, 0.012],
        [s * 0.06, -0.006, -0.015],
      ],
      [0.012, 0.018, 0.006],
      P.deep,
      { k: 'hair', seg: 6, steps: 5, occ: false },
    );
    c.on('cheek' + t).ball(0.078, 0.055, 0.045, 0, 0, 0, P.skin, {
      ...hide,
      b: 2,
      tint: (p, k) => {
        const d = (1 - sstep(0.01, 0.075, Math.hypot(p[0], p[1] * 1.2))) * (p[2] > 0 ? 1 : 0);
        k[0] = lerp(k[0], 1.0, 0.7 * d);
        k[1] = lerp(k[1], 0.12, 0.6 * d);
        k[2] = lerp(k[2], 0.1, 0.6 * d);
      },
    });
    c.on('arm' + t)
      .ball(0.052, 0.054, 0.052, 0, 0, 0, P.shirt, { k: 'knit', b: 2 })
      .tube(
        [
          [0, 0, 0],
          [0, -0.05, 0],
        ],
        [0.05, 0.052],
        P.shirt,
        { k: 'knit', seg: 10, steps: 1 },
      )
      .ring(0.045, 0.013, 0, -0.058, 0, P.stripe, { k: 'knit', seg: 14, sides: 5, tall: 1.3, occ: false })
      .tube(
        [
          [0, -0.05, 0],
          [0, -0.105, 0],
        ],
        0.036,
        P.skin,
        { ...hide, seg: 9, steps: 1 },
      );
    c.on('fore' + t).tube(
      [
        [0, 0, 0],
        [0, -0.08, 0],
      ],
      [0.036, 0.034],
      P.skin,
      { ...hide, seg: 9, steps: 2 },
    );
    c.on('hand' + t)
      .box(0.085, 0.085, 0.06, 0, -0.025, 0, P.skin, { ...hide, r: 0.028, b: 1 })
      .tube(
        [
          [-s * 0.025, -0.01, 0.02],
          [-s * 0.055, -0.03, 0.03],
        ],
        [0.02, 0.018],
        P.skin,
        { ...hide, seg: 6, steps: 2, occ: false },
      );
    for (const x of [-0.027, 0, 0.027])
      c.tube(
        [
          [x, -0.055, 0],
          [x * 1.15, -0.085, 0],
        ],
        [0.018, 0.016],
        P.skin,
        { ...hide, seg: 6, steps: 1, occ: false },
      );
    c.on('leg' + t)
      .tube(
        [
          [0, 0.01, 0],
          [0, -0.08, 0],
        ],
        [0.06, 0.055],
        P.skin,
        { ...hide, seg: 10, steps: 1 },
      )
      .ring(0.056, 0.014, 0, -0.045, 0, '#ffffff', { k: 'knit', seg: 14, sides: 5, tall: 1.4, occ: false });
    c.box(0.13, 0.075, 0.19, 0, -0.082, 0.03, P.shoe, { k: 'cloth', r: 0.035, b: 2, n: 2, puff: [0, 0.012, 0] })
      .box(0.142, 0.028, 0.205, 0, -0.114, 0.032, P.sole, { k: 'rubber', r: 0.012, b: 1 })
      .box(0.11, 0.05, 0.05, 0, -0.094, 0.115, P.sole, { k: 'rubber', r: 0.022, b: 1, occ: false });
    for (const z of [0.04, 0.075]) c.box(0.07, 0.012, 0.014, 0, -0.038 - (z - 0.04) * 0.25, z, P.sole, { r: 0.005, b: 1, occ: false });
  }
  // propeller cap in six slices
  c.on('cap');
  const cols = [P.red, P.flap, P.stripe];
  for (let i = 0; i < 6; i++)
    c.spin(
      [
        [0.264, -0.01],
        [0.262, 0.02],
        [0.25, 0.052],
        [0.225, 0.086],
        [0.186, 0.115],
        [0.13, 0.136],
        [0.065, 0.147],
        [0.001, 0.15],
      ],
      0,
      0,
      0,
      cols[i % 3],
      { k: 'cloth', arc: TAU / 6 + 0.01, seg: 6, rot: [0, (i * TAU) / 6, 0], occ: i === 0 },
    );
  c.spin(
    [
      [0.255, -0.012],
      [0.15, 0.02],
      [0.001, 0.02],
    ],
    0,
    -0.02,
    0,
    '#7a2620',
    { k: 'cloth', seg: 18, occ: false },
  );
  c.ring(0.258, 0.014, 0, -0.006, 0, P.trim, { k: 'cloth', seg: 26, sides: 5, occ: false })
    .box(0.4, 0.024, 0.2, 0, 0.0, 0.29, P.red, {
      k: 'cloth',
      r: 0.012,
      b: 1,
      n: 7,
      rot: [0.05, 0, 0],
      warp: (v) => {
        const e = v[0] / 0.2;
        v[2] -= (v[2] > 0 ? 0.13 : 0.06) * e * e;
        v[1] -= 0.03 * e * e;
      },
    })
    .tube(
      [
        [0, 0.14, 0],
        [0, 0.165, 0],
      ],
      0.012,
      '#dfe6f2',
      { k: 'metal', seg: 7, steps: 1, occ: false },
    );
  c.on('prop').ball(0.026, 0.02, 0.026, 0, 0.018, 0, P.red, { k: 'gloss', b: 2, occ: false });
  for (const s of [-1, 1]) c.pad(oval(0.075, 0.028, 12), 0.012, s * 0.09, 0.016, 0, s > 0 ? P.flap : P.stripe, { k: 'gloss', bev: 0.005, bs: 1, rot: [-1.2 * s, 0, 0], occ: false });
}
const star5 = (c, x, y, z, r, col) => c.pad(star(5, r, r * 0.5), 0.02, x, y, z, col, { k: 'cloth', bev: 0.008, bs: 1, rot: [0, Math.PI, 0], occ: false });
function blipSoft(r, t, q) {
  const happy = q.mood === 'cheer' || q.mood === 'clap' ? 1 : 0;
  r.prop.rotation.y = (r.prop.rotation.y + 0.05 + happy * 0.45 + Math.abs(q.flop) * 0.5 + q.shake * 0.8) % TAU;
  r.cap.rotation.set(q.flop * 0.12, 0, q.swing * 0.12 + q.shake * 0.12 * sin(t * 41));
  r.cap.position.y = 0.452 + Math.max(0, q.flop) * 0.05 + q.shake * 0.015 * Math.abs(sin(t * 38));
  r.pack.rotation.set(q.flop * 0.28, q.swing * 0.12, q.swing * 0.25 + sin(t * 1.9) * 0.012);
  r.charm.rotation.set(q.flop * 0.8, 0, q.swing * 1.8 + sin(t * 2.3) * 0.12);
  r.tail.rotation.y = sin(t * (happy ? 13 : 3.4)) * 0.5 + q.swing;
}
