// School sports hall in 3D: wooden FIBA court, hoops with nets, cheering stands, bench, coach and children.
// View only: every position comes from rules.js; nothing is decided here.
import * as THREE from './assets/three/three.module.js';
import { makeKid } from './kid.js';
import * as ERA from './era-graphics.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const KID = 1.5; // drawn a little larger so 11-year-olds stay readable from the coach's seat
export const toWorld = (p) => ({ x: (p.x - 450) * 0.0335, z: (p.y - 280) * 0.032 }); // rules board -> metres (court 28 x 15)
const LOOKS = {
  '4': { number: '4', eye: 0x3b2316, skin: 0xdca57c, hair: 'crop', hairColor: 0x3b2316, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0x23283a },
  '8': { number: '8', eye: 0x4a2c18, skin: 0xb87a52, hair: 'ponytail', hairColor: 0x24150e, girl: true, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0xe8e8ee },
  '6': { number: '6', eye: 0x2b1a10, skin: 0x9a6242, hair: 'curly', hairColor: 0x17100b, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0x23283a },
  '2': { number: '2', eye: 0x2f6f8f, freckles: true, skin: 0xf0c3a0, hair: 'short', hairColor: 0x6b3f1f, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0x23283a },
  '5': { number: '5', eye: 0x5a3a1a, skin: 0xd9a078, hair: 'bun', hairColor: 0x2b1a10, girl: true, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0xe8e8ee },
  '12': { number: '12', eye: 0x3f6b3a, freckles: true, skin: 0xc99066, hair: 'bob', hairColor: 0x3b2316, girl: true, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0x23283a },
  '15': { number: '15', eye: 0x2f5f9f, skin: 0xf0c3a0, hair: 'short', hairColor: 0xb5793f, glasses: true, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0xe8e8ee },
  '7': { number: '7', eye: 0x2b1a10, skin: 0x9a6242, hair: 'crop', hairColor: 0x17100b, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0x23283a },
  '10': { number: '10', eye: 0x4a2c18, scarf: 0x5c1a14, skin: 0xb87a52, hair: 'hijab', hairColor: 0x5c1a14, girl: true, legs: 0x2b3147, sleeve: 0xd9442f, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0x23283a },
  '11': { number: '11', eye: 0x6b7a2a, freckles: true, skin: 0xe2ac84, hair: 'curly', hairColor: 0x7a4a22, shirt: 0xd9442f, shorts: 0x5c1a14, socks: 0xffffff, shoes: 0xe8e8ee },
  '9': { number: '9', eye: 0x3b2316, skin: 0xc99066, hair: 'ponytail', hairColor: 0x6b3f1f, girl: true, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0x23283a },
  '14': { number: '14', eye: 0x2b1a10, skin: 0xe2ac84, hair: 'crop', hairColor: 0x17100b, shirt: 0x1f6fe0, shorts: 0x17325c, socks: 0xffffff, shoes: 0xe8e8ee },
};
// The handball goalkeeper wears a shirt of another colour.
LOOKS['1'] = { ...LOOKS['2'], number: '1', shirt: 0x8a5cc2, sleeve: 0x8a5cc2, legs: 0x2b3147 };
const COACH = { skin: 0xc99470, hair: 'short', hairColor: 0x2a2a2e, shirt: 0x2e9e57, sleeve: 0x2e9e57, legs: 0x2b3147, shorts: 0x2b3147, socks: 0x2b3147, shoes: 0x20242f, whistle: true, scale: 1.25 };

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Handball court, IHF Rules of the Game, rule 1: 40 x 20 m; goal 3 m wide; goal area line 6 m and free-throw
// line (dashed) 9 m from the goal, as quarter circles round the posts joined by a straight line; 7 m and 4 m marks.
function handTexture() {
  return canvasTexture(2000, 1000, (g) => {
    const M = 50;
    g.fillStyle = '#2f8f6b'; g.fillRect(0, 0, 2000, 1000);
    g.strokeStyle = '#ffffff';
    const arc = (r) => { g.beginPath(); g.arc(0, 8.5 * M, r * M, -Math.PI / 2, 0); g.arc(0, 11.5 * M, r * M, 0, Math.PI / 2); };
    for (const side of [0, 1]) {
      g.save();
      if (side) { g.translate(2000, 0); g.scale(-1, 1); }
      arc(6); g.closePath(); g.fillStyle = '#f2b441'; g.fill(); g.lineWidth = 7; arc(6); g.stroke();
      g.setLineDash([22, 18]); arc(9); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(7 * M, 9.5 * M); g.lineTo(7 * M, 10.5 * M); g.moveTo(4 * M, 10 * M - 8); g.lineTo(4 * M, 10 * M + 8); g.stroke();
      g.restore();
    }
    g.lineWidth = 7; g.strokeRect(4, 4, 1992, 992);
    g.beginPath(); g.moveTo(1000, 0); g.lineTo(1000, 1000); g.stroke();
  });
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
  const camera = new THREE.PerspectiveCamera(34, 2, 3, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc89a62, 1.7));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
  sun.position.set(-6, 22, 12);
  scene.add(sun);

  const mats = new Map();
  const mat = (color) => { if (!mats.has(color)) mats.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.8 })); return mats.get(color); };
  const add = (geo, material, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, color, x, y, z) => add(new THREE.BoxGeometry(w, h, d), mat(color), x, y, z);
  const floor = (w, d, material, y) => { const m = add(new THREE.PlaneGeometry(w, d), material, 0, y, 0); m.rotation.x = -Math.PI / 2; return m; };

  // The hall floor is a frame around the court, never under it: two floors on top of each other flicker.
  for (const [w, d, x, z] of [[16, 50, -22, 0], [16, 50, 22, 0], [28, 17.5, 0, -16.25], [28, 17.5, 0, 16.25]]) add(new THREE.PlaneGeometry(w, d), mat(0xb9824c), x, 0, z).rotation.x = -Math.PI / 2;
  const court = floor(28, 15, new THREE.MeshStandardMaterial({ map: courtTexture(), roughness: 0.42 }), 0);
  // Two sets of floor and baskets/goals; only one is ever shown.
  const basketKit = new THREE.Group(), handKit = new THREE.Group(); handKit.visible = false; scene.add(basketKit, handKit);
  basketKit.add(court);
  const handFloor = floor(40, 20, new THREE.MeshStandardMaterial({ map: handTexture(), roughness: 0.5 }), 0.02); handKit.add(handFloor);
  for (const side of [-1, 1]) {
    const part = (w, h, d, color, x, y, z) => handKit.add(box(w, h, d, color, x, y, z));
    for (let i = 0; i < 10; i += 1) for (const z of [-1.54, 1.54]) part(0.16, 0.2, 0.16, i % 2 ? 0xffffff : 0xd9442f, side * 20, 0.1 + i * 0.2, z);
    for (let i = 0; i < 16; i += 1) part(0.16, 0.16, 0.195, i % 2 ? 0xffffff : 0xd9442f, side * 20, 2.08, -1.46 + i * 0.195);
    const netMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.8 });
    handKit.add(add(new THREE.BoxGeometry(1.1, 2, 3, 4, 7, 10), netMat, side * 20.6, 1.02, 0));
  }

  // walls, windows, banners
  box(46, 14, 0.4, 0xf1e6cc, 0, 7, -15.5);
  box(46, 2.2, 0.1, 0x2f6fbf, 0, 1.1, -15.25);
  for (let x = -18; x <= 18; x += 6) { add(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshBasicMaterial({ color: 0xbfe3ff }), x, 7.8, -15.28); box(0.12, 2.4, 0.05, 0xffffff, x, 7.8, -15.26); }
  const banner = canvasTexture(1024, 160, (g, w, h) => { g.fillStyle = '#d9442f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 92px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OKUL SPOR ŞENLİĞİ', w / 2, h / 2 + 4); });
  add(new THREE.PlaneGeometry(9.6, 1.5), new THREE.MeshBasicMaterial({ map: banner }), -9, 5.6, -15.2);

  // hoops
  const nets = {};
  const hoopStart = scene.children.length;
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

  for (const part of scene.children.slice(hoopStart)) basketKit.add(part);

  // stands with cheering children
  const crowd = [];
  for (let row = 0; row < 3; row += 1) {
    box(34, 0.6 + row * 0.7, 1.3, row % 2 ? 0x9c6b3f : 0xac7a4a, 0, (0.6 + row * 0.7) / 2, -11 - row * 1.4);
    for (let i = 0; i < 22; i += 1) crowd.push({ x: -15.2 + i * 1.45 + (row % 2) * 0.4, y: 0.6 + row * 0.7, z: -11 - row * 1.4, phase: (i * 1.7 + row * 2.3) % 6.28, k: i * 7 + row * 3 });
  }
  const inst = (geo, count, color) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.8, ...(color === undefined ? {} : { color }) }), count); m.frustumCulled = false; scene.add(m); return m; };
  const bodies = inst(new THREE.CapsuleGeometry(0.3, 0.42, 2, 8), crowd.length);
  const heads = inst(new THREE.SphereGeometry(0.22, 9, 7), crowd.length);
  const hairs = inst(new THREE.SphereGeometry(0.235, 9, 4, 0, Math.PI * 2, 0, Math.PI * 0.42), crowd.length);
  const manes = inst(new THREE.CapsuleGeometry(0.17, 0.3, 2, 7), crowd.length);
  const buns = inst(new THREE.SphereGeometry(0.11, 7, 5), crowd.length);
  const arms = inst(new THREE.CapsuleGeometry(0.06, 0.45, 1, 5), crowd.length * 2);
  const eyes = inst(new THREE.SphereGeometry(0.035, 5, 4), crowd.length * 2, 0x241710);
  const mouths = inst(new THREE.TorusGeometry(0.065, 0.016, 3, 7, Math.PI), crowd.length, 0x8d2f28);
  const SHIRTS = [0x1f6fe0, 0xffc531, 0x2e9e57, 0xd9442f, 0x8a5cc2, 0xff7aa8, 0x23b3c4, 0xf08a24, 0xffffff];
  const SKIN = [0xf0c3a0, 0xdca57c, 0xb87a52, 0xe2ac84, 0x9a6242];
  const HAIR = [0x3b2316, 0x17100b, 0x7a4a22, 0x24150e, 0xb5793f, 0x8c2f16];
  const col = new THREE.Color();
  crowd.forEach((c, i) => {
    c.shirt = SHIRTS[(c.k * 5 + i) % SHIRTS.length]; c.look = (c.k * 3 + i) % 4; c.size = 0.84 + ((i * 13) % 7) * 0.05; c.away = (i * 11) % 19 === 4;
    bodies.setColorAt(i, col.set(c.shirt)); heads.setColorAt(i, col.set(SKIN[c.k % SKIN.length]));
    const hair = c.look === 3 ? SHIRTS[(i * 7) % SHIRTS.length] : HAIR[(c.k + i) % HAIR.length]; // look 3 wears a cap
    for (const m of [hairs, manes, buns]) m.setColorAt(i, col.set(hair));
    for (let s = 0; s < 2; s += 1) arms.setColorAt(i * 2 + s, col.set(SKIN[c.k % SKIN.length]));
  });
  // Hand-held banners of the two sets of supporters.
  const signs = [['HAYDİ ERA!', '#1f6fe0', -8.5, -11], ['YILDIZLAR ★', '#c4351f', 2.5, -12.4], ['BRAVO TAKIM!', '#1d6b3a', 9.5, -11]].map(([text, color, x, z]) => {
    const map = canvasTexture(512, 144, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = color; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.font = '800 64px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
    return add(new THREE.PlaneGeometry(3.4, 0.96), new THREE.MeshBasicMaterial({ map }), x, z === -11 ? 2.35 : 3.05, z + 0.45);
  });
  const dummy = new THREE.Object3D();
  let excitement = 0;
  function animateCrowd(t) {
    const put = (mesh, index, x, y, z, rz = 0, sx = 1, sy = sx, sz = sx) => { dummy.position.set(x, y, z); dummy.rotation.set(0, 0, rz); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); mesh.setMatrixAt(index, dummy.matrix); };
    crowd.forEach((c, i) => {
      const lift = reducedMotion ? 0 : Math.max(0, Math.sin(t * (excitement > 0 ? 11 : 1.6) + c.phase)) * (excitement > 0 ? 0.35 : 0.04);
      const s = c.away ? 0 : c.size, y = c.y + lift, sway = reducedMotion ? 0 : Math.sin(t * 1.1 + c.phase * 2) * 0.06, x = c.x + sway;
      put(bodies, i, x, y + 0.42 * c.size, c.z, -sway, s);
      const top = y + 1.04 * c.size;
      put(heads, i, x, top, c.z, 0, s); put(hairs, i, x, top + 0.025, c.z - 0.02, 0, s);
      put(manes, i, x, top - 0.12, c.z - 0.11, 0, c.look === 1 ? s : 0);
      put(buns, i, x, top + 0.24 * c.size, c.z - 0.03, 0, c.look === 2 ? s : 0);
      for (const e of [0, 1]) put(eyes, i * 2 + e, x + (e ? 0.075 : -0.075) * s, top + 0.01, c.z + 0.205 * s, 0, s);
      put(mouths, i, x, top - 0.075 * s, c.z + 0.2 * s, Math.PI, s, excitement > 0 ? s * 1.6 : s, s);
      for (const side of [-1, 1]) {
        const waves = !c.away && (excitement > 0 || (side > 0 && (i * 7) % 9 === 0));
        const wag = waves && !reducedMotion ? Math.sin(t * 7 + c.phase) * 0.35 : 0;
        put(arms, i * 2 + (side > 0 ? 1 : 0), x + side * (waves ? 0.4 : 0.31) * s, y + (waves ? 1.0 : 0.45) * c.size, c.z, waves ? -side * 0.55 + wag : side * 0.12, s);
      }
    });
    signs.forEach((m, i) => { m.position.y = (i === 1 ? 3.05 : 2.35) + (reducedMotion ? 0 : Math.sin(t * (excitement > 0 ? 9 : 2) + i * 2) * 0.1); });
    for (const m of [bodies, heads, hairs, manes, buns, arms, eyes, mouths]) m.instanceMatrix.needsUpdate = true;
  }

  // bench, substitutes and the coach on the far sideline
  const benchStart = scene.children.length;
  box(5.2, 0.14, 0.6, 0x8a5a2e, -5, 0.62, -9.2); box(5.2, 0.6, 0.1, 0x8a5a2e, -5, 1.05, -9.5);
  for (const x of [-7.2, -5, -2.8]) box(0.12, 0.6, 0.5, 0x44506b, x, 0.3, -9.2);
  // The bench wears its own numbers: no child in the hall shares one.
  const extras = ['4', '8'].map((n, i) => { const kid = makeKid({ ...LOOKS[n], number: ['13', '17', '18'][i], hairColor: [0x7a4a22, 0x17100b, 0x3b2316][i] }); kid.root.scale.setScalar(KID); kid.root.position.set(-6.6 + i * 1.6, 0.35, -9.05); kid.play('sit'); scene.add(kid.root); return kid; });
  const coach = makeKid(COACH); coach.root.scale.setScalar(KID); coach.root.position.set(-1.2, 0, -8.5); coach.play('ready'); scene.add(coach.root); extras.push(coach);

  const bench = new THREE.Group(); scene.add(bench);
  for (const part of scene.children.slice(benchStart, -1)) bench.add(part);

  // ---- players and ball
  const players = new Map(); // id -> { kid, root, goal, pose, face }
  function ensure(id, number, team) {
    const have = players.get(id);
    if (have?.number === number) return have;
    if (have) { // the same place on the roster, another shirt (the goalkeeper, rotating numbers): free the old child
      scene.remove(have.root); have.kid.dispose();
      have.root.traverse((o) => { if (o.isMesh && !o.userData.body && o.geometry !== blobGeo) o.material.dispose(); });
    }
    const kid = makeKid(LOOKS[number]);
    kid.root.scale.setScalar(KID);
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.5, 28), new THREE.MeshBasicMaterial({ color: team === 'ours' ? 0x0d47a1 : 0xb3261e }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02; kid.root.add(disc);
    const reach = new THREE.Mesh(new THREE.CircleGeometry(90 * 0.0335 / KID, 36), new THREE.MeshBasicMaterial({ color: 0xff4a32, transparent: true, opacity: 0.2, depthWrite: false }));
    reach.rotation.x = -Math.PI / 2; reach.position.y = 0.015; reach.visible = false; kid.root.add(reach);
    kid.root.traverse((o) => { if (o.isMesh && o !== disc && o !== reach) o.userData.body = true; });
    shade(kid.root);
    scene.add(kid.root);
    const p = { number, kid, root: kid.root, reach, reachSize: 1, team, goal: null, speed: 7, pose: 'ready', face: null, jump: 0 };
    players.set(id, p);
    return p;
  }
  const ballMap = canvasTexture(256, 128, (g) => { g.fillStyle = '#ee7b1d'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#3a1d08'; g.lineWidth = 4; for (const x of [0, 64, 128, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke(); });
  const ball = add(new THREE.SphereGeometry(0.26, 18, 12), new THREE.MeshStandardMaterial({ map: ballMap, roughness: 0.55 }), 0, 0.3, 0);
  ball.castShadow = true;
  // A dark rim round the ball so that it shows on the orange floor from the coach's seat.
  ball.add(new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 12), new THREE.MeshBasicMaterial({ color: 0x161a2e, side: THREE.BackSide })));
  let ballSize = 1;
  const palm = V(0, 0, 0), other = V(0, 0, 0);
  let low = false, heard = null;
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
    if (id === 'teacher') return; // the coach already stands there
    g.scale.setScalar({ bag: 2.1, water: 1.5, bottle: 3, line: 1.6 }[id] ?? 1); // big enough to see from the coach's seat on a tablet
    if (id === 'bag') { const bag = solid(new THREE.CapsuleGeometry(0.34, 0.8, 4, 14), 0x2e9e57, 0, 0.34, 0); bag.rotation.z = Math.PI / 2; solid(new THREE.TorusGeometry(0.24, 0.05, 8, 20, Math.PI), 0x14213d, 0, 0.66, 0); }
    else if (id === 'water') { for (const [px, pz, r] of [[0, 0, 0.75], [0.6, 0.25, 0.4], [-0.55, -0.2, 0.35]]) { const m = add(new THREE.CircleGeometry(r, 28), new THREE.MeshStandardMaterial({ color: 0x4fb6ff, roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.85 }), px, 0.015 + r * 0.004, pz, g); m.rotation.x = -Math.PI / 2; } }
    else if (id === 'bottle') { solid(new THREE.CylinderGeometry(0.14, 0.14, 0.62, 14), 0x35b6c9, 0, 0.31, 0); solid(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 10), 0xffffff, 0, 0.69, 0); }
    else if (id === 'table') {
      const map = canvasTexture(512, 96, (c, w, h) => { c.fillStyle = '#ffd447'; c.fillRect(0, 0, w, h); c.fillStyle = '#14213d'; c.font = '800 66px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SKOR MASASI', w / 2, h / 2 + 4); });
      add(new THREE.PlaneGeometry(2.3, 0.44), new THREE.MeshBasicMaterial({ map, transparent: true }), 0, 0.56, 0.44, g);
      solid(new THREE.BoxGeometry(2.4, 0.12, 0.9), 0x8a5a2e, 0, 0.95, 0); solid(new THREE.BoxGeometry(2.3, 0.85, 0.08), 0x2f6fbf, 0, 0.47, 0.38); solid(new THREE.BoxGeometry(0.9, 0.5, 0.2), 0x14213d, 0, 1.27, 0); solid(new THREE.BoxGeometry(0.3, 0.22, 0.04), 0xffd447, -0.2, 1.28, 0.12); solid(new THREE.BoxGeometry(0.3, 0.22, 0.04), 0xffd447, 0.2, 1.28, 0.12); }
    else solid(new THREE.BoxGeometry(2.2, 0.02, 0.34), 0x1f6fe0, 0, 0.02, 0); // a taped team line: harmless
  }
  const RINGS = [0xfff27a, 0x8fe3ff, 0xffb3d1, 0xc9f79b]; // floor rings of one question differ by colour and letter
  function setMarks({ spots = [], mark = [], things = [], pick = null }) {
    marks.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.transparent) o.material.dispose(); } });
    marks.clear();
    for (const s of spots) {
      if (s.lane || s.foot) continue;
      const w = toWorld(s);
      if (s.slot !== undefined) { flat(new THREE.PlaneGeometry(1.5, 1.1), 0x14213d, 0.9, w.x, w.z); flat(new THREE.PlaneGeometry(1.3, 0.9), 0xfff27a, 0.95, w.x, w.z, 0.024); continue; }
      if (s.board) { // a target on the backboard itself
        const face = (geo, color, x) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, depthWrite: false, depthTest: false, toneMapped: false })); m.renderOrder = 10; m.rotation.y = -Math.PI / 2; m.position.set(x, s.h, w.z); marks.add(m); };
        face(new THREE.CircleGeometry(0.17, 28), 0xfff27a, 12.77); face(new THREE.RingGeometry(0.17, 0.225, 28), 0x14213d, 12.76); face(new THREE.CircleGeometry(0.05, 16), 0x14213d, 12.755);
        continue;
      }
      flat(new THREE.CircleGeometry(0.85, 36), RINGS[s.ring ?? 0], 0.75, w.x, w.z); flat(new THREE.RingGeometry(0.85, 1.02, 36), 0x14213d, 0.9, w.x, w.z, 0.024);
    }
    if (mark.length === 1) { const w = toWorld(mark[0]); flat(new THREE.RingGeometry(0.7, 1, 36), 0xffd447, 1, w.x, w.z, 0.03); }
    if (mark.length === 2) {
      const a = toWorld(mark[0]), b = toWorld(mark[1]), len = Math.hypot(b.x - a.x, b.z - a.z);
      for (let d = 0.4; d < len; d += 0.8) flat(new THREE.CircleGeometry(0.2, 16), 0xffd447, 1, a.x + (b.x - a.x) * d / len, a.z + (b.z - a.z) * d / len, 0.03);
    }
    for (const t of things) { const w = toWorld(t); thing(t.id, w.x, w.z); }
    if (pick) { const w = toWorld(pick); flat(new THREE.RingGeometry(1.05, 1.4, 40), 0xffa21a, 1, w.x, w.z, 0.04); }
    extra = [...spots.filter((s) => !s.board), ...mark, ...things].map((p) => toWorld(p));
    frameCamera();
  }

  // confetti
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 220);
  confetti.visible = false; confetti.frustumCulled = false; scene.add(confetti);
  for (let i = 0; i < 220; i += 1) confetti.setColorAt(i, col.set(SHIRTS[i % SHIRTS.length]));

  // ---- camera: as close as it can be with every player, spot and (when asked) the hoop on screen
  const cam = { pos: V(0, 13, 22), look: V(0, 1, -1), wantPos: V(0, 13, 22), wantLook: V(0, 1, -1) };
  let attack = 1, first = true, extra = [], wide = false, must = [], pose = null, both = false, boost = 1; // boost: children drawn larger when the camera is far
  const probe = new THREE.PerspectiveCamera();
  const fromCoach = (x, z, d, pos, look) => { pos.set(x, d * 0.72, z + d * 0.7); look.set(x, 1, z - 0.6); };
  function frameCamera() {
    const fov = pose?.type === 'hoop' ? 40 : 34; // a little wider for the shot, so that the shooter stays in view
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (pose?.type === 'hoop' || pose?.type === 'near') boost = 1;
    if (pose?.type === 'hoop') {
      // From behind and above the shooter, on the side of the approach: shooter, square and rim in one view.
      const side = Math.sign(players.get(holder)?.root.position.z || pose.side || 1);
      cam.wantPos.set(attack * 8.0, 3.7, side * 3.6); cam.wantLook.set(attack * 12.4, 3.1, side * 0.4); return;
    }
    const near = pose?.type === 'near';
    // A low view, so that faces are seen.
    const view = pose?.low ? (x, z, d, pos, look) => { pos.set(x, d * 0.36, z + d * 0.92); look.set(x, 1, z); } : fromCoach;
    // A close-up must show whoever is to be touched or dragged; otherwise everybody is shown.
    const wanted = near ? must.map((id) => players.get(id)).filter((p) => p?.root.visible) : [];
    const shown = wanted.length || (near && extra.length) ? wanted : [...players.values()].filter((p) => p.root.visible);
    const points = shown.map((p) => p.goal ?? p.root.position).concat(extra).map((p) => ({ x: p.x, z: p.z }));
    if (!points.length) return;
    // Room for a finger-sized target at the sides, whatever the width of the screen.
    const edge = Math.min(0.95, 1 - 90 / (canvas.clientWidth || 1400));
    const fits = (p) => { const n = p.clone().project(probe); return Math.abs(n.x) < edge && n.y > -0.7 && n.y < 0.84; };
    if (near) {
      // The close view of the task, moved back only as far as a narrow screen needs.
      const w = toWorld(pose), tall = points.flatMap((p) => [V(p.x, 0.1, p.z), V(p.x, 1.6 * KID, p.z)]);
      let d = pose.d ?? (pose.wide ? 16 : 11);
      probe.copy(camera);
      for (; d < 110; d += 0.5) {
        view(w.x, w.z, d, probe.position, cam.wantLook);
        probe.lookAt(cam.wantLook); probe.updateMatrixWorld();
        if (tall.every((p) => { const n = p.clone().project(probe); return Math.abs(n.x) < edge && n.y > -0.92 && n.y < 0.9; })) break;
      }
      view(w.x, w.z, d, cam.wantPos, cam.wantLook);
      return;
    }
    const tall = points.flatMap((p) => [V(p.x - 0.55, 0, p.z + 0.3), V(p.x + 0.55, 0, p.z + 0.3), V(p.x, 1.6 * KID * 1.15 + 0.5, p.z)]);
    if (handKit.visible) tall.push(V(attack * 20, 2.2, -1.6), V(attack * 20, 0, 1.6));
    else if (wide) tall.push(V(attack * 13, 3.9, 0), V(attack * 13, 0, 0));
    if (both) tall.push(V(-attack * 13, 3.9, 0), V(-attack * 13, 0, 0));
    const xs = tall.map((p) => p.x), zs = points.map((p) => p.z);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2;
    probe.copy(camera);
    let d = 12;
    for (; d < 110; d += 0.5) {
      fromCoach(x, z, d, probe.position, cam.wantLook);
      probe.lookAt(cam.wantLook); probe.updateMatrixWorld();
      // Room is left below for the choice buttons and above for the two help buttons.
      if (tall.every(fits)) break;
    }
    fromCoach(x, z, d, cam.wantPos, cam.wantLook);
    boost = Math.min(1.25, Math.max(1, d / 18));
  }

  // A soft dark patch under each child stands in for a second (shadow) rendering pass.
  const blob = canvasTexture(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(40,20,0,.45)'); r.addColorStop(1, 'rgba(40,20,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const blobGeo = new THREE.PlaneGeometry(1.1, 1.1), blobMat = new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false });
  function shade(root) { root.traverse((o) => { o.castShadow = false; }); const m = new THREE.Mesh(blobGeo, blobMat); m.rotation.x = -Math.PI / 2; m.position.y = 0.01; root.add(m); }
  const clock = { last: performance.now(), t: 0 };
  const listeners = [];
  let waiting = [];
  const settled = () => !flight && [...players.values()].every((p) => !p.goal);
  // Both feet in the air, then one touches the floor, then the other; a ring flashes where each one lands.
  const thud = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.34, 24), new THREE.MeshBasicMaterial({ color: 0xffa21a, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  thud.rotation.x = -Math.PI / 2; thud.visible = false; thud.renderOrder = 9; scene.add(thud);
  function landStep(p, dt) {
    const L = p.land; L.t += dt;
    const ramp = (at) => Math.max(0, Math.min(1, 1 - (L.t - at) / 0.25)); // 1 = in the air
    const one = ramp(0.7), two = ramp(1.7);
    p.kid.lift(L.first === 'l' ? one : two, L.first === 'l' ? two : one);
    p.root.position.y = 0.55 * one;
    const down = L.t >= 1.95 ? 2 : L.t >= 0.95 ? 1 : 0;
    if (down > L.down) {
      L.down = down;
      const foot = p.kid.foot(V(0, 0, 0), (down === 1) === (L.first === 'l'));
      thud.position.set(foot.x, 0.05, foot.z); thud.visible = true; L.flash = L.t; heard?.('bounce');
    }
    if (thud.visible) { const age = L.t - L.flash; thud.scale.setScalar(1 + age * 2); if (age > 0.6) thud.visible = false; }
    if (L.t > 2.6 || reducedMotion) { p.kid.lift(0, 0); thud.visible = false; p.land = null; L.done(); }
  }
  function step(dt, elapsed = dt) {
    clock.t += dt;
    // The farther the camera, the larger the ball is drawn, so that it stays about a finger nail wide.
    ball.scale.setScalar(ballSize * Math.min(1.75, Math.max(1.15, camera.position.distanceTo(ball.position) / 17)));
    for (const p of players.values()) {
      if (!p.root.visible) continue;
      p.root.scale.setScalar(KID * boost);
      p.reach.scale.setScalar(p.reachSize / boost); // the pressing ring keeps its true size on the floor
      if (p.goal) {
        const dx = p.goal.x - p.root.position.x, dz = p.goal.z - p.root.position.z, d = Math.hypot(dx, dz);
        const move = Math.min(d, p.speed * dt);
        if (d < 0.05 || reducedMotion) { p.root.position.set(p.goal.x, 0, p.goal.z); p.goal = null; }
        else { p.root.position.x += dx / d * move; p.root.position.z += dz / d * move; p.root.rotation.y = Math.atan2(dx, dz); p.kid.play('run'); }
      }
      if (!p.goal) {
        p.kid.play(p.pose === 'dribble' && p.hand < 0 ? 'dribbleLeft' : p.pose);
        if (p.face) p.root.rotation.y = Math.atan2(p.face.x - p.root.position.x, p.face.z - p.root.position.z);
      }
      p.root.position.y = p.jump > 0 ? Math.sin(Math.min(1, p.jump) * Math.PI) * 0.7 : 0;
      p.jump = Math.max(0, p.jump - dt * 1.6);
      if (p.land) landStep(p, dt);
      p.kid.update(dt, reducedMotion);
    }
    for (const kid of extras) kid.update(dt, false);
    if (flight) {
      flight.k = reducedMotion ? 1 : Math.min(1, flight.k + dt / flight.time);
      ball.position.lerpVectors(flight.from, flight.to(), flight.k);
      ball.position.y += Math.sin(flight.k * Math.PI) * flight.arc;
      // A bounce pass goes down to the floor and up again.
      if (flight.bounce) ball.position.y = flight.k < 0.55 ? flight.from.y + (0.14 - flight.from.y) * (flight.k / 0.55) : 0.14 + (flight.to().y - 0.14) * ((flight.k - 0.55) / 0.45);
      ball.rotation.x += dt * 9;
      if (flight.k >= 1) flight = null;
    } else if (holder && players.get(holder) && players.get(holder).pose === 'hold') {
      // Held still in both hands: the dribble is over.
      const p = players.get(holder); p.kid.hand(palm, false); p.kid.hand(other, true);
      ball.position.copy(palm).add(other).multiplyScalar(0.5);
    } else if (holder && players.get(holder)) {
      const p = players.get(holder), a = p.root.rotation.y, moving = !!p.goal;
      const bounce = reducedMotion ? 0.55 : Math.abs(Math.sin(clock.t * (moving ? 9 : 5.5)));
      // Bounced between the floor and the hand that dribbles.
      p.kid.hand(palm, p.hand < 0);
      ball.position.set(palm.x + Math.sin(a) * 0.12, 0.26 + bounce * Math.max(0, palm.y - 0.5), palm.z + Math.cos(a) * 0.12);
      ball.rotation.x += dt * 6;
      const down = bounce < 0.25;
      if (down && !low) heard?.('bounce');
      low = down;
    }
    netSwing = Math.max(0, netSwing - dt);
    for (const side of [-1, 1]) { const s = side === netSide && netSwing > 0 ? Math.sin(netSwing * 18) * 0.22 * netSwing : 0; nets[side].scale.set(1 - s * 0.4, 1 + s, 1 - s * 0.4); }
    excitement = Math.max(0, excitement - dt);
    animateCrowd(clock.t);
    if (confetti.visible) {
      for (let i = 0; i < 220; i += 1) {
        const y = 9 - ((clock.t * (1.4 + (i % 5) * 0.25) + i * 0.37) % 9);
        dummy.position.set(cam.look.x - 11 + (i * 7.31) % 22, y, -6 + (i * 3.17) % 11); dummy.scale.set(1, 1, 1); dummy.rotation.set(clock.t * 3 + i, i, clock.t * 2); dummy.updateMatrix(); confetti.setMatrixAt(i, dummy.matrix);
      }
      confetti.instanceMatrix.needsUpdate = true;
    }
    // The camera follows the clock, not the frame count: a slow tablet must not be left looking past a player.
    const k = first || reducedMotion ? 1 : 1 - Math.exp(-elapsed * 2.6);
    cam.pos.lerp(cam.wantPos, k); cam.look.lerp(cam.wantLook, k); first = false;
    camera.position.copy(cam.pos);
    camera.lookAt(cam.look);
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
    const elapsed = Math.max(0, (now - clock.last) / 1000), dt = Math.min(0.1, elapsed); clock.last = now;
    if (!resize()) return;
    step(dt, elapsed);
    renderer.render(scene, camera);
    listeners.forEach((f) => f());
  }
  requestAnimationFrame(loop);

  return {
    setLanes, placeLane, setMarks,
    hideAll() { for (const p of players.values()) { p.root.visible = false; p.goal = null; if (p.land) { p.kid.lift(0, 0); p.land.done(); p.land = null; } } thud.visible = false; holder = null; flight = null; waiting = []; },
    // Bring camera and children to their places at once, so overlay buttons can be laid out straight away.
    sync() { if (!resize()) return false; first = true; step(0); camera.updateMatrixWorld(); return true; },
    onFrame: (f) => listeners.push(f),
    onSound: (f) => { heard = f; },
    busy: () => !settled(),
    attack: () => attack,
    boost: () => boost,
    setSport(hand) { basketKit.visible = !hand; handKit.visible = hand; bench.position.z = hand ? -1.9 : 0; ballSize = hand ? 0.66 : 1; ball.material.color.set(hand ? 0x5aa9ff : 0xffffff); },
    project(x, y, z) { const p = V(x, y, z).project(camera); return { x: (p.x + 1) / 2 * canvas.clientWidth, y: (1 - p.y) / 2 * canvas.clientHeight, behind: p.z > 1 || Math.abs(p.z) > 1 }; },
    position: (id) => (players.get(id)?.root.visible ? players.get(id).root.position : null),
    foot: (id, side) => players.get(id)?.kid.foot(V(0, 0, 0), side === 'l') ?? null,
    // list: [{ id, number, team, at: {x,y} on the rules board, pose, face: id | {x,y} }]
    place(list, { snap = false, holder: who = null, air = null, reach = false, hoop = 1, showHoop = false, view = null, focus = [] } = {}) {
      if (hoop !== attack) { attack = hoop; snap = true; }
      wide = showHoop; pose = view; both = false; must = focus;
      for (const item of list) {
        const p = ensure(item.id, item.number, item.team), to = toWorld(item.at);
        p.kid.stance(item.stance || 0);
        p.root.visible = true; p.hand = item.hand || 0; p.pose = item.pose || 'ready'; p.reach.visible = !!reach && item.team === 'rival'; p.reachSize = typeof reach === 'number' ? reach / 90 : 1;
        p.face = item.face ? toWorld(item.face) : { x: attack * 12.4, z: 0 };
        const far = Math.hypot(to.x - p.root.position.x, to.z - p.root.position.z);
        if (snap) { p.root.position.set(to.x, 0, to.z); p.goal = null; p.jump = 0; p.root.rotation.y = Math.atan2(p.face.x - to.x, p.face.z - to.z); }
        else if (far > 0.05) { p.goal = to; p.speed = Math.max(5, far / 0.9); }
      }
      if (snap) { flight = null; waiting = []; }
      if (who !== undefined && !flight) holder = who;
      ball.visible = !!who || !!air;
      if (air && !flight) { const w = toWorld(air); ball.position.set(w.x, air.h, w.z); }
      frameCamera();
      if (snap) first = true;
    },
    settle: () => new Promise((resolve) => { waiting.push(resolve); }),
    // Ball flies to a player (pass), or to a point of the rules board at a height (steal, block, shot).
    throwBall(target, { time = 0.55, arc = 0.8, height = 1.1, holderAfter = null, bounce = false } = {}) {
      const from = ball.position.clone();
      ball.visible = true;
      const to = typeof target === 'string'
        ? () => { const p = players.get(target).root.position; return V(p.x, height * KID, p.z); }
        : () => { const w = toWorld(target); return V(w.x, height, w.z); };
      holder = null; heard?.('pass');
      return new Promise((resolve) => { flight = { from, to, k: 0, time, arc, bounce }; waiting.push(() => { holder = holderAfter ?? (typeof target === 'string' ? target : null); resolve(); }); });
    },
    // One basket for `side` (the basket we attack, or -side). The shooter first stands where that many points are
    // scored: inside the three-point arc for 2, outside it for 3.
    async shoot(id, { points = 2, side = attack, onScore = null } = {}) {
      const p = players.get(id);
      if (!wide || pose || (side !== attack && !both)) { wide = true; pose = null; both = side !== attack; frameCamera(); }
      if (p?.root.visible) {
        const away = Math.hypot(side * 12.4 - p.root.position.x, p.root.position.z);
        if (points === 3 ? away < 7.2 || away > 8.6 : away > 6 || away < 1.5) {
          const r = points === 3 ? 7.6 : 4.6;
          p.goal = { x: side * (12.4 - r * 0.86), z: (p.root.position.z < 0 ? -1 : 1) * r * 0.5 }; p.speed = Math.max(9, away);
          p.face = { x: side * 12.4, z: 0 }; holder = id;
          await new Promise((resolve) => { waiting.push(resolve); });
        }
        p.jump = 1; p.pose = 'cheer'; p.face = { x: side * 12.4, z: 0 };
      }
      const from = p?.root.visible ? ball.position.clone() : V(side * 5, 2.6, 1.5), rim = V(side * 12.4, 3.15, 0);
      ball.visible = true; holder = null; netSide = side;
      await new Promise((resolve) => { flight = { from, to: () => rim, k: 0, time: 0.85, arc: 2.1 }; waiting.push(resolve); });
      netSwing = 1; excitement = 4; heard?.('swish');
      // The team cheers the basket.
      for (const q of players.values()) if (q.team === 'ours' && q.root.visible) { q.pose = 'cheer'; q.jump = q === p ? q.jump : 0.6; }
      coach.play('cheer'); setTimeout(() => coach.play('ready'), 2000);
      onScore?.();
      await new Promise((resolve) => { flight = { from: rim.clone(), to: () => V(side * 12.4, 0.3, 0.4), k: 0, time: 0.55, arc: 0 }; waiting.push(resolve); });
    },
    jump(id) { const p = players.get(id); if (p) p.jump = 1; },
    land(id, first) { const p = players.get(id); return p ? new Promise((done) => { p.land = { t: 0, down: 0, flash: 0, first, done }; }) : Promise.resolve(); },
    // A badly aimed shot: up to the wrong place on the board, then down.
    async miss(id, at, height) {
      const p = players.get(id), w = toWorld(at), hit = V(attack * 12.7, height, w.z);
      p.jump = 1; holder = null;
      await new Promise((resolve) => { flight = { from: ball.position.clone(), to: () => hit, k: 0, time: 0.8, arc: 1.2 }; waiting.push(resolve); });
      await new Promise((resolve) => { flight = { from: hit.clone(), to: () => V(attack * 10.6, 0.3, w.z * 4 + 0.8), k: 0, time: 0.6, arc: 0.5 }; waiting.push(resolve); });
    },
    whistle() { coach.play('whistle'); setTimeout(() => coach.play('ready'), 1400); },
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
      close.position.set(-1.2, 2.65, -5.6); close.lookAt(-1.2, 2.48, -8.5);
      coach.update(1, true);
      // Nobody on the court may stand between this little camera and the coach.
      const between = [ball, ...[...players.values()].map((p) => p.root)].filter((o) => o.visible);
      for (const o of between) o.visible = false;
      renderer.setSize(192, 192, false); renderer.render(scene, close);
      const url = canvas.toDataURL('image/png');
      for (const o of between) o.visible = true;
      renderer.setSize(size.x || 300, size.y || 150, false);
      return url;
    },
    // For the tests: of every child on the court, the share of its body that no other child or goal hides.
    visibility() {
      const target = new THREE.WebGLRenderTarget(640, Math.round(640 / camera.aspect)), pixels = new Uint8Array(640 * target.height * 4);
      const list = [...players].filter(([, p]) => p.root.visible), saved = [], hidden = [];
      list.forEach(([, p], i) => {
        const paint = new THREE.MeshBasicMaterial({ toneMapped: false }); paint.color.setRGB((i + 1) / 20, 0, 0, THREE.LinearSRGBColorSpace);
        p.root.traverse((o) => { if (!o.isMesh) return; if (o.userData.body) { saved.push([o, o.material]); o.material = paint; } else if (o.visible) { o.visible = false; hidden.push(o); } });
      });
      for (const o of scene.children) if (o.visible && !list.some(([, p]) => p.root === o) && !o.isLight) { o.visible = false; hidden.push(o); }
      const background = scene.background, clear = renderer.getClearColor(new THREE.Color()).getHex();
      scene.background = null; renderer.setClearColor(0x000000, 1);
      const count = (i) => {
        renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(target, 0, 0, 640, target.height, pixels);
        let n = 0; const red = Math.round((i + 1) * 255 / 20);
        for (let k = 0; k < pixels.length; k += 4) if (Math.abs(pixels[k] - red) < 4) n += 1;
        return n;
      };
      const out = {};
      list.forEach(([id, p], i) => {
        const seen = count(i);
        for (const [, q] of list) if (q !== p) q.root.visible = false;
        const alone = count(i);
        for (const [, q] of list) q.root.visible = true;
        out[id] = { share: alone ? seen / alone : 0, pixels: seen };
      });
      renderer.setRenderTarget(null); renderer.setClearColor(clear, 1); scene.background = background;
      for (const [o, m] of saved) o.material = m;
      for (const o of hidden) o.visible = true;
      target.dispose();
      return out;
    },
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }),
  };
}
