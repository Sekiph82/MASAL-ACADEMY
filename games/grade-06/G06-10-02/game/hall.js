// School sports hall in 3D: wooden FIBA court, hoops with nets, cheering stands, bench, coach and children.
// View only: every position comes from rules.js through fastbreak.js; nothing is decided here.
import * as THREE from './assets/three/three.module.js';
import { makeKid } from './kid.js';
import * as ERA from './era-graphics.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const KID = 1.35; // drawn a little larger so 11-year-olds stay readable from the coach's seat
export const toWorld = (p) => ({ x: (p.x - 450) * 0.0335, z: (p.y - 280) * 0.032 }); // rules board -> metres (court 28 x 15)
const LOOKS = {
  '4': { skin: 0xdca57c, hair: 'crop', hairColor: 0x3b2316, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0x23283a },
  '8': { skin: 0xb87a52, hair: 'ponytail', hairColor: 0x24150e, girl: true, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0xe8e8ee },
  '6': { skin: 0x9a6242, hair: 'curly', hairColor: 0x17100b, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0x23283a },
  '2': { skin: 0xf0c3a0, hair: 'short', hairColor: 0x6b3f1f, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0x23283a },
  '5': { skin: 0xd9a078, hair: 'bun', hairColor: 0x2b1a10, girl: true, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0xe8e8ee },
  '12': { skin: 0xc99066, hair: 'bob', hairColor: 0x3b2316, girl: true, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0x23283a },
  '15': { skin: 0xf0c3a0, hair: 'short', hairColor: 0xb5793f, glasses: true, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0xe8e8ee },
  '7': { skin: 0x9a6242, hair: 'crop', hairColor: 0x17100b, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0x23283a },
  '10': { skin: 0xb87a52, hair: 'hijab', hairColor: 0x5c1a14, girl: true, legs: 0x2b3147, sleeve: 0xd9442f, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0x23283a },
  '11': { skin: 0xe2ac84, hair: 'curly', hairColor: 0x7a4a22, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0xe8e8ee },
};
const COACH = { skin: 0xc99470, hair: 'short', hairColor: 0x2a2a2e, shirt: 0x2e9e57, sleeve: 0x2e9e57, legs: 0x2b3147, shorts: 0x2b3147, socks: 0x2b3147, shoes: 0x20242f, whistle: true, scale: 1.25 };

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// FIBA court markings at 100 px per metre: 28 x 15 m, keys 4.9 x 5.8, three-point arc 6.75 m, rim 1.575 m from the baseline.
function courtTexture() {
  return canvasTexture(2800, 1500, (g) => {
    for (let row = 0; row < 50; row += 1) {
      for (let x = -((row * 137) % 300); x < 2800; x += 300) {
        const tone = 64 + ((row * 31 + Math.floor(x / 300) * 17) % 9);
        g.fillStyle = `hsl(33 62% ${tone}%)`; g.fillRect(x, row * 30, 299, 29);
      }
    }
    g.fillStyle = '#2f6fbf';
    for (const x of [0, 2800 - 580]) g.fillRect(x, 750 - 245, 580, 490);
    g.strokeStyle = '#ffffff'; g.lineWidth = 9;
    g.strokeRect(5, 5, 2790, 1490);
    g.beginPath(); g.moveTo(1400, 0); g.lineTo(1400, 1500); g.stroke();
    g.beginPath(); g.arc(1400, 750, 180, 0, Math.PI * 2); g.stroke();
    for (const side of [0, 1]) {
      g.save();
      if (side) { g.translate(2800, 0); g.scale(-1, 1); }
      g.strokeRect(0, 750 - 245, 580, 490);
      g.beginPath(); g.arc(580, 750, 180, -Math.PI / 2, Math.PI / 2); g.stroke();
      const rim = 157.5, r = 675, edge = 90, a = Math.asin((750 - edge) / r), x = rim + r * Math.cos(a);
      g.beginPath(); g.moveTo(0, edge); g.lineTo(x, edge); g.arc(rim, 750, r, -a, a); g.lineTo(0, 1500 - edge); g.stroke();
      g.beginPath(); g.arc(rim, 750, 125, -Math.PI / 2, Math.PI / 2); g.stroke(); // no-charge semicircle
      g.restore();
    }
  });
}

export function createHall(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const settings = { quality: 'HIGH', reducedMotion };
  ERA.configureRenderer(THREE, renderer, { ...settings, exposure: 1.05 });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3ead6);
  const camera = new THREE.PerspectiveCamera(34, 2, 0.5, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc89a62, 1.7));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
  sun.position.set(-6, 22, 12);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 12, bottom: -14 });
  ERA.configureDirectionalShadow(sun, settings);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const mats = new Map();
  const mat = (color) => { if (!mats.has(color)) mats.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.8 })); return mats.get(color); };
  const add = (geo, material, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, color, x, y, z) => add(new THREE.BoxGeometry(w, h, d), mat(color), x, y, z);
  const floor = (w, d, material, y) => { const m = add(new THREE.PlaneGeometry(w, d), material, 0, y, 0); m.rotation.x = -Math.PI / 2; return m; };

  floor(60, 50, mat(0xb9824c), -0.03);
  floor(28, 15, new THREE.MeshStandardMaterial({ map: courtTexture(), roughness: 0.42 }), 0);

  // walls, windows, banners
  box(46, 14, 0.4, 0xf1e6cc, 0, 7, -15.5);
  box(46, 2.2, 0.1, 0x2f6fbf, 0, 1.1, -15.25);
  for (let x = -18; x <= 18; x += 6) { add(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshBasicMaterial({ color: 0xbfe3ff }), x, 7.8, -15.28); box(0.12, 2.4, 0.05, 0xffffff, x, 7.8, -15.26); }
  const banner = canvasTexture(1024, 160, (g, w, h) => { g.fillStyle = '#d9442f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 92px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OKUL SPOR ŞENLİĞİ', w / 2, h / 2 + 4); });
  add(new THREE.PlaneGeometry(9.6, 1.5), new THREE.MeshBasicMaterial({ map: banner }), -9, 5.6, -15.2);

  // hoops
  const nets = {};
  for (const side of [-1, 1]) {
    box(0.22, 3.2, 0.22, 0x44506b, side * 14.7, 1.6, 0);
    box(1.5, 0.16, 0.16, 0x44506b, side * 13.95, 3.15, 0);
    add(new THREE.BoxGeometry(0.06, 1.15, 1.9), new THREE.MeshStandardMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.6 }), side * 12.85, 3.45, 0);
    box(0.08, 0.05, 0.62, 0xd9442f, side * 12.8, 3.55, 0); box(0.08, 0.05, 0.62, 0xd9442f, side * 12.8, 3.1, 0);
    for (const z of [-0.31, 0.31]) box(0.08, 0.5, 0.05, 0xd9442f, side * 12.8, 3.32, z);
    const rim = add(new THREE.TorusGeometry(0.36, 0.045, 8, 28), mat(0xff7a1a), side * 12.4, 3.05, 0); rim.rotation.x = Math.PI / 2;
    const net = add(new THREE.CylinderGeometry(0.35, 0.22, 0.65, 12, 4, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true }), side * 12.4, 2.72, 0);
    nets[side] = net;
  }

  // stands with cheering children
  const crowd = [];
  for (let row = 0; row < 3; row += 1) {
    box(34, 0.6 + row * 0.7, 1.3, row % 2 ? 0x9c6b3f : 0xac7a4a, 0, (0.6 + row * 0.7) / 2, -11 - row * 1.4);
    for (let i = 0; i < 30; i += 1) crowd.push({ x: -15.5 + i * 1.07 + (row % 2) * 0.4, y: 0.6 + row * 0.7, z: -11 - row * 1.4, phase: (i * 1.7 + row * 2.3) % 6.28, k: i * 7 + row * 3 });
  }
  const inst = (geo, count) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), count); m.frustumCulled = false; scene.add(m); return m; };
  const bodies = inst(new THREE.CapsuleGeometry(0.26, 0.42, 4, 10), crowd.length);
  const heads = inst(new THREE.SphereGeometry(0.22, 14, 10), crowd.length);
  const hairs = inst(new THREE.SphereGeometry(0.235, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), crowd.length);
  const arms = inst(new THREE.CapsuleGeometry(0.06, 0.45, 3, 8), crowd.length * 2);
  const SHIRTS = [0x1f6fe0, 0xffc531, 0x2e9e57, 0xd9442f, 0x8a5cc2, 0xff7aa8, 0x1f6fe0];
  const SKIN = [0xf0c3a0, 0xdca57c, 0xb87a52, 0xe2ac84];
  const HAIR = [0x3b2316, 0x17100b, 0x7a4a22, 0x24150e, 0xb5793f];
  const col = new THREE.Color();
  crowd.forEach((c, i) => {
    bodies.setColorAt(i, col.set(SHIRTS[c.k % SHIRTS.length])); heads.setColorAt(i, col.set(SKIN[c.k % SKIN.length])); hairs.setColorAt(i, col.set(HAIR[c.k % HAIR.length]));
    for (let s = 0; s < 2; s += 1) arms.setColorAt(i * 2 + s, col.set(SKIN[c.k % SKIN.length]));
  });
  const dummy = new THREE.Object3D();
  let excitement = 0;
  function animateCrowd(t) {
    crowd.forEach((c, i) => {
      const lift = reducedMotion ? 0 : Math.max(0, Math.sin(t * (excitement > 0 ? 11 : 1.6) + c.phase)) * (excitement > 0 ? 0.35 : 0.04);
      const put = (mesh, index, x, y, z, rz = 0) => { dummy.position.set(x, y, z); dummy.rotation.set(0, 0, rz); dummy.updateMatrix(); mesh.setMatrixAt(index, dummy.matrix); };
      put(bodies, i, c.x, c.y + 0.42 + lift, c.z); put(heads, i, c.x, c.y + 1.04 + lift, c.z); put(hairs, i, c.x, c.y + 1.08 + lift, c.z - 0.02);
      const up = excitement > 0;
      for (const s of [-1, 1]) put(arms, i * 2 + (s > 0 ? 1 : 0), c.x + s * (up ? 0.38 : 0.31), c.y + (up ? 0.98 : 0.45) + lift, c.z, up ? -s * 0.5 : s * 0.12);
    });
    for (const m of [bodies, heads, hairs, arms]) m.instanceMatrix.needsUpdate = true;
  }

  // bench, substitutes and the coach on the far sideline
  box(5.2, 0.14, 0.6, 0x8a5a2e, -5, 0.62, -9.2); box(5.2, 0.6, 0.1, 0x8a5a2e, -5, 1.05, -9.5);
  for (const x of [-7.2, -5, -2.8]) box(0.12, 0.6, 0.5, 0x44506b, x, 0.3, -9.2);
  const extras = ['4', '8', '6'].map((n, i) => { const kid = makeKid({ ...LOOKS[n], hairColor: [0x7a4a22, 0x17100b, 0x3b2316][i] }); kid.root.scale.setScalar(KID); kid.root.position.set(-6.6 + i * 1.6, 0.35, -9.05); kid.play('sit'); scene.add(kid.root); return kid; });
  const coach = makeKid(COACH); coach.root.scale.setScalar(KID); coach.root.position.set(-1.2, 0, -8.5); coach.play('ready'); scene.add(coach.root); extras.push(coach);

  // ---- players and ball
  const players = new Map(); // id -> { kid, root, goal, pose, face }
  function ensure(id, number, team) {
    if (players.has(id)) return players.get(id);
    const kid = makeKid(LOOKS[number]);
    kid.root.scale.setScalar(KID);
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.5, 28), new THREE.MeshBasicMaterial({ color: team === 'ours' ? 0x0d47a1 : 0xb3261e }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02; kid.root.add(disc);
    const reach = new THREE.Mesh(new THREE.CircleGeometry(90 * 0.0335 / KID, 36), new THREE.MeshBasicMaterial({ color: 0xff4a32, transparent: true, opacity: 0.2, depthWrite: false }));
    reach.rotation.x = -Math.PI / 2; reach.position.y = 0.015; reach.visible = false; kid.root.add(reach);
    scene.add(kid.root);
    const p = { kid, root: kid.root, reach, team, goal: null, speed: 7, pose: 'ready', face: null, jump: 0 };
    players.set(id, p);
    return p;
  }
  const ballMap = canvasTexture(256, 128, (g) => { g.fillStyle = '#ee7b1d'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#3a1d08'; g.lineWidth = 4; for (const x of [0, 64, 128, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke(); });
  const ball = add(new THREE.SphereGeometry(0.26, 24, 16), new THREE.MeshStandardMaterial({ map: ballMap, roughness: 0.55 }), 0, 0.3, 0);
  ball.castShadow = true;
  let holder = null, flight = null, netSwing = 0, netSide = 1;

  // lanes
  const lanes = new THREE.Group(); scene.add(lanes);
  const laneMeshes = [];
  function setLanes(list, visible) {
    lanes.visible = visible;
    if (laneMeshes.length || !list) return;
    for (const lane of list) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: 0.45, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; lanes.add(m); laneMeshes.push({ id: lane.id, mesh: m });
    }
  }
  // Lane strip in world metres, from its two rules-board corners.
  function placeLane(id, from, to) {
    const lane = laneMeshes.find((l) => l.id === id); if (!lane) return;
    const a = toWorld(from), b = toWorld(to);
    lane.mesh.position.set((a.x + b.x) / 2, 0.012, (a.z + b.z) / 2); lane.mesh.scale.set(Math.abs(b.x - a.x), Math.abs(b.z - a.z), 1);
  }

  // floor marks of the current decision: places to run to, the line being looked at, things found on the court
  const marks = new THREE.Group(); scene.add(marks);
  const flat = (geo, color, opacity, x, z, y = 0.02) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); marks.add(m); return m; };
  function thing(id, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); marks.add(g);
    const solid = (geo, color, px, py, pz) => add(geo, mat(color), px, py, pz, g);
    if (id === 'bag') { const bag = solid(new THREE.CapsuleGeometry(0.34, 0.8, 4, 14), 0x2e9e57, 0, 0.34, 0); bag.rotation.z = Math.PI / 2; solid(new THREE.TorusGeometry(0.24, 0.05, 8, 20, Math.PI), 0x14213d, 0, 0.66, 0); }
    else if (id === 'water') { for (const [px, pz, r] of [[0, 0, 0.75], [0.6, 0.25, 0.4], [-0.55, -0.2, 0.35]]) { const m = add(new THREE.CircleGeometry(r, 28), new THREE.MeshStandardMaterial({ color: 0x4fb6ff, roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.85 }), px, 0.015 + r * 0.004, pz, g); m.rotation.x = -Math.PI / 2; } }
    else if (id === 'bottle') { solid(new THREE.CylinderGeometry(0.14, 0.14, 0.62, 14), 0x35b6c9, 0, 0.31, 0); solid(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 10), 0xffffff, 0, 0.69, 0); }
    else solid(new THREE.BoxGeometry(2.2, 0.02, 0.16), 0x1f6fe0, 0, 0.02, 0); // a taped team line: harmless
  }
  function setMarks({ spots = [], mark = [], things = [] }) {
    marks.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.transparent) o.material.dispose(); } });
    marks.clear();
    for (const s of spots) { if (s.lane) continue; const w = toWorld(s); flat(new THREE.CircleGeometry(0.85, 36), 0xfff27a, 0.6, w.x, w.z); flat(new THREE.RingGeometry(0.85, 1.02, 36), 0x14213d, 0.9, w.x, w.z, 0.024); }
    if (mark.length === 1) { const w = toWorld(mark[0]); flat(new THREE.RingGeometry(0.7, 1, 36), 0xffd447, 1, w.x, w.z, 0.03); }
    if (mark.length === 2) {
      const a = toWorld(mark[0]), b = toWorld(mark[1]), len = Math.hypot(b.x - a.x, b.z - a.z);
      for (let d = 0.4; d < len; d += 0.8) flat(new THREE.CircleGeometry(0.2, 16), 0xffd447, 1, a.x + (b.x - a.x) * d / len, a.z + (b.z - a.z) * d / len, 0.03);
    }
    for (const t of things) { const w = toWorld(t); thing(t.id, w.x, w.z); }
    extra = [...spots, ...mark, ...things].map((p) => toWorld(p).x);
    frameCamera();
  }

  // confetti
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 220);
  confetti.visible = false; confetti.frustumCulled = false; scene.add(confetti);
  for (let i = 0; i < 220; i += 1) confetti.setColorAt(i, col.set(SHIRTS[i % SHIRTS.length]));

  // ---- camera: fits every player and the attacked hoop, seen from the coach's side
  const cam = { x: 0, dist: 26, wantX: 0, wantDist: 26 };
  let attack = 1, first = true, extra = [];
  function frameCamera() {
    const xs = [...players.values()].filter((p) => p.root.visible).map((p) => p.goal?.x ?? p.root.position.x);
    xs.push(attack * 13.2, ...extra);
    const min = Math.min(...xs) - 2.2, max = Math.max(...xs) + 1.6;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    cam.wantX = (min + max) / 2;
    cam.wantDist = Math.min(34, Math.max(21, (max - min) / 2 / tan + 3));
  }

  const clock = { last: performance.now(), t: 0 };
  const listeners = [];
  let waiting = [];
  const settled = () => !flight && [...players.values()].every((p) => !p.goal);
  function step(dt) {
    clock.t += dt;
    for (const p of players.values()) {
      if (!p.root.visible) continue;
      if (p.goal) {
        const dx = p.goal.x - p.root.position.x, dz = p.goal.z - p.root.position.z, d = Math.hypot(dx, dz);
        const move = Math.min(d, p.speed * dt);
        if (d < 0.05 || reducedMotion) { p.root.position.set(p.goal.x, 0, p.goal.z); p.goal = null; }
        else { p.root.position.x += dx / d * move; p.root.position.z += dz / d * move; p.root.rotation.y = Math.atan2(dx, dz); p.kid.play('run'); }
      }
      if (!p.goal) {
        p.kid.play(p.pose);
        if (p.face) p.root.rotation.y = Math.atan2(p.face.x - p.root.position.x, p.face.z - p.root.position.z);
      }
      p.root.position.y = p.jump > 0 ? Math.sin(Math.min(1, p.jump) * Math.PI) * 0.7 : 0;
      p.jump = Math.max(0, p.jump - dt * 1.6);
      p.kid.update(dt, reducedMotion);
    }
    for (const kid of extras) kid.update(dt, false);
    if (flight) {
      flight.k = reducedMotion ? 1 : Math.min(1, flight.k + dt / flight.time);
      ball.position.lerpVectors(flight.from, flight.to(), flight.k);
      ball.position.y += Math.sin(flight.k * Math.PI) * flight.arc;
      ball.rotation.x += dt * 9;
      if (flight.k >= 1) flight = null;
    } else if (holder && players.get(holder)) {
      const p = players.get(holder), a = p.root.rotation.y, moving = !!p.goal;
      const bounce = reducedMotion ? 0.55 : Math.abs(Math.sin(clock.t * (moving ? 9 : 5.5)));
      ball.position.set(p.root.position.x + Math.sin(a) * 0.55 + Math.cos(a) * 0.35, 0.26 + bounce * 0.75, p.root.position.z + Math.cos(a) * 0.55 - Math.sin(a) * 0.35);
      ball.rotation.x += dt * 6;
    }
    netSwing = Math.max(0, netSwing - dt);
    for (const side of [-1, 1]) { const s = side === netSide && netSwing > 0 ? Math.sin(netSwing * 18) * 0.22 * netSwing : 0; nets[side].scale.set(1 - s * 0.4, 1 + s, 1 - s * 0.4); }
    excitement = Math.max(0, excitement - dt);
    animateCrowd(clock.t);
    if (confetti.visible) {
      for (let i = 0; i < 220; i += 1) {
        const y = 9 - ((clock.t * (1.4 + (i % 5) * 0.25) + i * 0.37) % 9);
        dummy.position.set(cam.x - 11 + (i * 7.31) % 22, y, -6 + (i * 3.17) % 11); dummy.rotation.set(clock.t * 3 + i, i, clock.t * 2); dummy.updateMatrix(); confetti.setMatrixAt(i, dummy.matrix);
      }
      confetti.instanceMatrix.needsUpdate = true;
    }
    const k = first || reducedMotion ? 1 : 1 - Math.exp(-dt * 2.6);
    cam.x += (cam.wantX - cam.x) * k; cam.dist += (cam.wantDist - cam.dist) * k; first = false;
    camera.position.set(cam.x, cam.dist * 0.5, cam.dist * 0.86);
    camera.lookAt(cam.x, 1.1, -1.6);
    if (waiting.length && settled()) { const done = waiting; waiting = []; done.forEach((f) => f()); }
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const size = renderer.getSize(new THREE.Vector2());
    if (size.x !== w || size.y !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.setViewOffset(w, h, 0, h * 0.09, w, h); /* the court sits high: the choice buttons stand on the free floor below */ camera.updateProjectionMatrix(); frameCamera(); first = true; }
    return true;
  }
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - clock.last) / 1000); clock.last = now;
    if (!resize()) return;
    step(dt);
    renderer.render(scene, camera);
    listeners.forEach((f) => f());
  }
  requestAnimationFrame(loop);

  return {
    setLanes, placeLane, setMarks,
    hideAll() { for (const p of players.values()) { p.root.visible = false; p.goal = null; } holder = null; flight = null; waiting = []; },
    // Bring camera and children to their places at once, so overlay buttons can be laid out straight away.
    sync() { if (!resize()) return false; first = true; step(0); camera.updateMatrixWorld(); return true; },
    onFrame: (f) => listeners.push(f),
    project(x, y, z) { const p = V(x, y, z).project(camera); return { x: (p.x + 1) / 2 * canvas.clientWidth, y: (1 - p.y) / 2 * canvas.clientHeight }; },
    position: (id) => (players.get(id)?.root.visible ? players.get(id).root.position : null),
    // list: [{ id, number, team, at: {x,y} on the rules board, pose, face: id | {x,y} }]
    place(list, { snap = false, holder: who = null, reach = false, hoop = 1 } = {}) {
      if (hoop !== attack) { attack = hoop; snap = true; }
      for (const item of list) {
        const p = ensure(item.id, item.number, item.team), to = toWorld(item.at);
        p.root.visible = true; p.pose = item.pose || 'ready'; p.reach.visible = !!reach && item.team === 'rival'; p.reach.scale.setScalar(typeof reach === 'number' ? reach / 90 : 1);
        p.face = item.face ? toWorld(item.face) : { x: attack * 12.4, z: 0 };
        const far = Math.hypot(to.x - p.root.position.x, to.z - p.root.position.z);
        if (snap) { p.root.position.set(to.x, 0, to.z); p.goal = null; p.jump = 0; p.root.rotation.y = Math.atan2(p.face.x - to.x, p.face.z - to.z); }
        else if (far > 0.05) { p.goal = to; p.speed = Math.max(5, far / 0.9); }
      }
      if (snap) { flight = null; waiting = []; }
      if (who !== undefined && !flight) holder = who;
      ball.visible = !!who;
      frameCamera();
      if (snap) first = true;
    },
    settle: () => new Promise((resolve) => { waiting.push(resolve); }),
    // Ball flies to a player (pass), or to a point of the rules board at a height (steal, block, shot).
    throwBall(target, { time = 0.55, arc = 0.8, height = 1.1, holderAfter = null } = {}) {
      const from = ball.position.clone();
      ball.visible = true;
      const to = typeof target === 'string'
        ? () => { const p = players.get(target).root.position; return V(p.x, height * KID, p.z); }
        : () => { const w = toWorld(target); return V(w.x, height, w.z); };
      holder = null;
      return new Promise((resolve) => { flight = { from, to, k: 0, time, arc }; waiting.push(() => { holder = holderAfter ?? (typeof target === 'string' ? target : null); resolve(); }); });
    },
    async shoot(id) {
      const p = players.get(id); p.jump = 1; p.pose = 'cheer';
      const from = ball.position.clone(), rim = V(attack * 12.4, 3.15, 0);
      holder = null; netSide = attack;
      await new Promise((resolve) => { flight = { from, to: () => rim, k: 0, time: 0.85, arc: 2.1 }; waiting.push(resolve); });
      netSwing = 1; excitement = 4;
      await new Promise((resolve) => { flight = { from: rim.clone(), to: () => V(attack * 12.4, 0.3, 0.4), k: 0, time: 0.55, arc: 0 }; waiting.push(resolve); });
    },
    jump(id) { const p = players.get(id); if (p) p.jump = 1; },
    cheer(on) {
      confetti.visible = on && !reducedMotion;
      if (on) excitement = 1e9; else excitement = 0;
      for (const p of players.values()) if (p.team === 'ours' && on) { p.pose = 'cheer'; p.face = { x: p.root.position.x, z: 100 }; }
      coach.play(on ? 'cheer' : 'ready');
    },
    // Head-and-shoulders picture of the coach for the speech bubble.
    portrait() {
      const size = renderer.getSize(new THREE.Vector2());
      const close = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
      close.position.set(-1.2, 2.05, -5.9); close.lookAt(-1.2, 1.85, -8.5);
      coach.update(1, true);
      renderer.setSize(192, 192, false); renderer.render(scene, close);
      const url = canvas.toDataURL('image/png');
      renderer.setSize(size.x || 300, size.y || 150, false);
      return url;
    },
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  };
}
