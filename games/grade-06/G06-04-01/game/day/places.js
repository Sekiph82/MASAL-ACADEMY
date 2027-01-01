// The places of the school day: a painted far wall (assets/day/*.webp), a painted floor and real things to touch.
// Every thing a sentence names is built here as an object the child can recognise.
import * as THREE from '../assets/three/three.module.js';
import * as ERA from '../era-graphics.js';

const mats = new Map();
let grain = null, shadowSpot = null;
// The soft dark patch where a thing meets the floor.
export function contact(width, depth) {
  if (!shadowSpot) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), fade = g.createRadialGradient(32, 32, 4, 32, 32, 31);
    fade.addColorStop(0, 'rgba(30,18,8,.5)'); fade.addColorStop(1, 'rgba(30,18,8,0)'); g.fillStyle = fade; g.fillRect(0, 0, 64, 64);
    const map = new THREE.CanvasTexture(c);
    shadowSpot = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }); shadowSpot.userData.shared = true;
  }
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), shadowSpot); patch.rotation.x = -Math.PI / 2; patch.position.y = 0.006; patch.renderOrder = 1;
  return patch;
}
const std = (color, rough = 0.75, metal = 0) => {
  const key = `${color}|${rough}|${metal}`;
  if (!mats.has(key)) {
    // One small grain (ERA kit procedural noise) as relief and roughness, so wood, cloth and clay do not look like plastic.
    grain ??= ERA.createNoiseMaps(THREE, { seed: 17, size: 64, cells: 16, strength: 1.2, roughness: 0.85 });
    const relief = rough >= 0.5 ? { normalMap: grain.normalMap, roughnessMap: grain.roughnessMap, normalScale: new THREE.Vector2(0.35, 0.35) } : {};
    const m = ERA.createMaterial(THREE, { color, roughness: rough, metalness: Math.min(metal, 0.4), clearcoat: rough < 0.35 ? 0.35 : 0, ...relief }, { quality: 'HIGH' });
    m.userData.shared = true; mats.set(key, m);
  }
  return mats.get(key);
};
const put = (parent, mesh, x, y, z) => { mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
export const box = (parent, w, h, d, color, x, y, z, rough) => put(parent, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, rough)), x, y, z);
const ball = (parent, r, color, x, y, z, rough) => put(parent, new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), std(color, rough)), x, y, z);
const tube = (parent, r1, r2, h, color, x, y, z, rough, metal) => put(parent, new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24), std(color, rough, metal)), x, y, z);
const ring = (parent, r, t, color, x, y, z, arc = Math.PI * 2) => put(parent, new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 32, arc), std(color)), x, y, z);
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// A flat drawn face (a paper, a sign, a screen). Its texture is freed with the place.
export function drawn(w, h, paint, px = 256) {
  const canvas = document.createElement('canvas'); canvas.width = px; canvas.height = Math.max(16, Math.round(px * h / w));
  paint(canvas.getContext('2d'), canvas.width, canvas.height);
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
}
const write = (g, W, H, text, size, color = '#14233f', at = 0.5) => {
  const lines = text.split('\n');
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.round(H * size / lines.length)}px Quicksand, sans-serif`;
  lines.forEach((line, i) => g.fillText(line, W / 2, H * (at + (i - (lines.length - 1) / 2) * size / lines.length * 1.1), W - 12));
};
export function card(text, w, h, bg = '#ffffff', size = 0.6, color) {
  return drawn(w, h, (g, W, H) => { g.fillStyle = bg; g.beginPath(); g.roundRect(3, 3, W - 6, H - 6, 18); g.fill(); g.strokeStyle = '#14233f'; g.lineWidth = 6; g.stroke(); write(g, W, H, text, size, color); });
}
const face = (parent, mesh, x, y, z) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
function star(g, x, y, r, color) {
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  g.closePath(); g.fill();
}
// A small wooden stand, so that little things are seen above the floor.
// The stand is kept apart, so it can be taken away when the thing is put somewhere else.
const stool = (g, h = 0.42) => { const s = group(g); box(s, 0.34, h - 0.06, 0.3, 0x8a5228, 0, (h - 0.06) / 2, 0); box(s, 0.6, 0.06, 0.46, 0xc47f45, 0, h - 0.03, 0); g.userData.stool = s; g.userData.base = h; };

const table = (color, w = 1.25, h = 0.62) => (g) => { box(g, w, 0.08, 0.7, color, 0, h, 0, 0.5); for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) for (const z of [-0.26, 0.26]) box(g, 0.07, h - 0.02, 0.07, 0x58667a, x, (h - 0.02) / 2, z, 0.4); };
// A standing board on two posts.
const board = (paint, w = 0.98, h = 0.74) => (g) => {
  for (const x of [-w / 2 + 0.12, w / 2 - 0.12]) box(g, 0.07, 0.8, 0.07, 0x6d4a2f, x, 0.4, -0.05);
  box(g, w + 0.06, h + 0.06, 0.04, 0x8a5228, 0, 0.8 + h / 2, -0.03);
  face(g, drawn(w, h, paint), 0, 0.8 + h / 2, 0.005);
};
const textBoard = (text, bg = '#ffffff', size = 0.5) => board((g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); write(g, W, H, text, size); });
// A sheet of paper with words, carried to a board; its picture says what it is about.
const strip = (text, icon) => (g) => {
  stool(g, 0.3);
  face(g, drawn(0.92, 0.56, (c, W, H) => {
    c.fillStyle = '#fffdf2'; c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 10); c.fill(); c.strokeStyle = '#14233f'; c.lineWidth = 5; c.stroke();
    if (icon) icon(c, W / 2, H * 0.27, H * 0.2);
    write(c, W, H, text, icon ? 0.42 : 0.66, '#14233f', icon ? 0.72 : 0.5);
  }), 0, 0.6, 0.02);
};
// Simple pictures used on the sheets and boards.
const ICON = {
  flag: (c, x, y, r) => { c.fillStyle = '#e30a17'; c.fillRect(x - r * 1.5, y - r, r * 3, r * 2); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.45, y, r * 0.6, 0, 7); c.fill(); c.fillStyle = '#e30a17'; c.beginPath(); c.arc(x - r * 0.3, y, r * 0.48, 0, 7); c.fill(); star(c, x + r * 0.45, y, r * 0.32, '#fff'); },
  choir: (c, x, y, r) => { c.fillStyle = '#7b4bb3'; for (const d of [-r, r * 0.6]) { c.beginPath(); c.ellipse(x + d, y + r * 0.5, r * 0.4, r * 0.3, 0, 0, 7); c.fill(); c.fillRect(x + d + r * 0.3, y - r, r * 0.14, r * 1.5); } c.fillRect(x - r * 0.7, y - r, r * 1.7, r * 0.22); },
  dance: (c, x, y, r) => { c.strokeStyle = '#d9483b'; c.lineWidth = r * 0.25; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - r * 0.6, r * 0.28, 0, 7); c.moveTo(x, y - r * 0.3); c.lineTo(x, y + r * 0.35); c.lineTo(x - r * 0.6, y + r); c.moveTo(x, y + r * 0.35); c.lineTo(x + r * 0.7, y + r * 0.7); c.moveTo(x - r * 0.8, y - r * 0.6); c.lineTo(x, y); c.lineTo(x + r * 0.8, y - r * 0.7); c.stroke(); },
  quiz: (c, x, y, r) => { c.fillStyle = '#2f6fc4'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `800 ${r * 1.5}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x, y + r * 0.08); },
};

function clockOn(g, hour, y = 1.35, r = 0.34) {
  face(g, drawn(r * 2.1, r * 2.1, (c, W) => {
    const m = W / 2; c.fillStyle = '#14233f'; c.beginPath(); c.arc(m, m, m - 2, 0, 7); c.fill(); c.fillStyle = '#fffdf5'; c.beginPath(); c.arc(m, m, m * 0.86, 0, 7); c.fill();
    c.fillStyle = '#14233f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${m * 0.18}px Quicksand, sans-serif`;
    for (let n = 1; n <= 12; n++) c.fillText(String(n), m + Math.sin(n * Math.PI / 6) * m * 0.67, m - Math.cos(n * Math.PI / 6) * m * 0.67);
    const hand = (a, len, w, color) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.sin(a) * len, m - Math.cos(a) * len); c.stroke(); };
    hand(hour * Math.PI / 6, m * 0.38, m * 0.1, '#14233f'); hand(0, m * 0.56, m * 0.05, '#d9483b');
  }), 0, y, 0.01);
}
const wallClock = (hour) => (g) => { box(g, 0.08, 1.0, 0.08, 0x6d4a2f, 0, 0.5, -0.04); clockOn(g, hour); };

function backpack(g, color, open) {
  box(g, 0.56, 0.56, 0.34, color, 0, 0.29, 0, 0.6); box(g, 0.56, 0.16, 0.34, color, 0, 0.62, open ? -0.12 : 0, 0.6);
  if (open) box(g, 0.46, 0.02, 0.24, 0x2a1a12, 0, 0.575, 0.04);
  box(g, 0.4, 0.24, 0.08, 0xffd21f, 0, 0.2, 0.2, 0.6); ring(g, 0.1, 0.028, color, 0, 0.71, -0.1, Math.PI);
  for (const x of [-0.3, 0.3]) box(g, 0.05, 0.42, 0.1, 0x27364f, x, 0.3, -0.05);
}
function books(g, x, y, z, n = 4) { const colors = [0xd9483b, 0x3577d4, 0x3f9b52, 0xf2a02c]; for (let i = 0; i < n; i++) { box(g, 0.42 - (i % 2) * 0.04, 0.08, 0.3, colors[i % 4], x + (i % 2 ? 0.02 : -0.01), y + 0.04 + i * 0.085, z, 0.6); box(g, 0.02, 0.05, 0.28, 0xfff6e0, x + 0.21 - (i % 2) * 0.02, y + 0.04 + i * 0.085, z); } }
function shower(g) {
  box(g, 0.9, 0.08, 0.6, 0xdfeaf2, 0, 0.04, 0, 0.3); tube(g, 0.03, 0.03, 1.5, 0xb8c4cf, -0.36, 0.75, -0.2, 0.25, 0.8);
  box(g, 0.34, 0.04, 0.04, 0xb8c4cf, -0.2, 1.48, -0.2); tube(g, 0.05, 0.13, 0.09, 0xb8c4cf, -0.04, 1.42, -0.2, 0.25, 0.8);
  for (let i = 0; i < 12; i++) box(g, 0.012, 0.07, 0.012, 0x6fc3ff, -0.13 + (i % 4) * 0.065, 1.22 - Math.floor(i / 4) * 0.2 - (i % 2) * 0.05, -0.2);
  const curtain = group(g, 0.3, 0, -0.22); for (let i = 0; i < 4; i++) tube(curtain, 0.055, 0.07, 1.25, i % 2 ? 0x54b8c9 : 0x6fd0de, i * 0.09 - 0.1, 0.78, 0, 0.8);
  box(g, 0.5, 0.03, 0.03, 0xb8c4cf, 0.3, 1.45, -0.22);
}

// A potted plant; "happy" lifts the drooping leaves after watering.
function plant(g, x, z, thirsty) {
  const p = group(g, x, 0, z); tube(p, 0.17, 0.12, 0.3, 0xc0663a, 0, 0.15, 0, 0.9); tube(p, 0.185, 0.185, 0.05, 0xd97a4a, 0, 0.31, 0, 0.9);
  const leaves = group(p, 0, 0.32, 0);
  for (let i = 0; i < 6; i++) {
    const stem = group(leaves); stem.rotation.y = i * 1.05;
    const arm = group(stem); arm.rotation.z = thirsty ? -1.25 - (i % 2) * 0.3 : -0.45 - (i % 3) * 0.2; arm.userData.arm = i;
    tube(arm, 0.012, 0.012, 0.34, 0x5a7a2a, 0, 0.17, 0);
    const leaf = ball(arm, 0.09, thirsty ? 0x9a9a3a : 0x3f9b52, 0, 0.36, 0); leaf.scale.set(0.7, 1.3, 0.35);
  }
  g.userData.water = () => leaves.traverse((o) => { if (o.userData.arm !== undefined) o.rotation.z = -0.4 - (o.userData.arm % 3) * 0.2; if (o.isMesh && o.geometry.type === 'SphereGeometry') o.material = std(0x3f9b52); });
}
function scribble(c, W, H, dirty) {
  c.fillStyle = '#2f6b4a'; c.fillRect(0, 0, W, H);
  if (!dirty) return;
  c.strokeStyle = '#f4f4ee'; c.lineWidth = 7; c.lineCap = 'round';
  let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(rand() * W, rand() * H); for (let i = 0; i < 3; i++) c.quadraticCurveTo(rand() * W, rand() * H, rand() * W, rand() * H); c.stroke(); }
}
const dayBoard = (day) => board((c, W, H) => {
  c.fillStyle = '#fffdf5'; c.fillRect(0, 0, W, H); c.fillStyle = '#d9483b'; c.fillRect(0, 0, W, H * 0.3);
  c.fillStyle = '#14233f'; for (const x of [0.3, 0.7]) { c.beginPath(); c.arc(W * x, H * 0.08, 9, 0, 7); c.fill(); }
  write(c, W, H, day, day.length > 8 ? 0.22 : 0.27, '#14233f', 0.65);
}, 0.82, 0.74);
const numberBox = (n, color) => (g) => { box(g, 0.66, 0.6, 0.5, color, 0, 0.3, 0); box(g, 0.72, 0.09, 0.56, 0x8a5228, 0, 0.62, 0); face(g, card(String(n), 0.5, 0.36, '#ffffff', 0.78), 0, 0.3, 0.256); };

function football(g, r, x, y, z) {
  const t = (1 + Math.sqrt(5)) / 2;
  const black = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => new THREE.Vector3(...v).normalize());
  // The white panels sit over the middles of the twenty triangles of the same solid.
  const white = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if ([[i, j], [j, k], [i, k]].every(([a, b]) => black[a].dot(black[b]) > 0.4)) white.push(black[i].clone().add(black[j]).add(black[k]).normalize());
  const panels = [...black.map((v) => ({ v, dark: true, pull: 0.035 })), ...white.map((v) => ({ v, dark: false, pull: 0 }))];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const d = c.getContext('2d'), image = d.createImageData(512, 256), p = new THREE.Vector3();
  for (let row = 0; row < 256; row++) for (let col = 0; col < 512; col++) {
    // The same place on the sphere that this pixel of its picture covers.
    const phi = (col + 0.5) / 512 * Math.PI * 2, theta = (row + 0.5) / 256 * Math.PI;
    p.set(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
    let first = 9, second = 9, dark = false;
    for (const panel of panels) { const far = Math.acos(Math.min(1, p.dot(panel.v))) - panel.pull; if (far < first) { second = first; first = far; dark = panel.dark; } else if (far < second) second = far; }
    const shade = second - first < 0.035 ? 70 : dark ? 28 : 250, at = (row * 512 + col) * 4;
    image.data.set([shade, shade, shade, 255], at);
  }
  d.putImageData(image, 0, 0);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mesh = put(g, new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshStandardMaterial({ map, roughness: 0.45 })), x, y, z);
  mesh.rotation.set(0.35, 0.5, 0);
}
// Three places the cat can hide in: a sun hat on a desk, a school bag under a desk, and the one box in the room.
// The same cat's tail peeks out of each of them in turn (main.js), so it is seen to be near without giving away where.
const FUR = 0xe08a34, STRIPE = 0xb8601c;
export function makeCat() {
  const cat = new THREE.Group();
  ball(cat, 0.17, FUR, 0, 0.17, 0).scale.set(1.15, 1, 0.95);
  ball(cat, 0.15, FUR, 0.04, 0.4, 0.06);
  for (const x of [-0.05, 0.13]) { const ear = tube(cat, 0.001, 0.055, 0.11, FUR, x, 0.56, 0.06); ear.rotation.z = (0.04 - x) * 2.2; tube(cat, 0.001, 0.028, 0.06, 0xf2a0b0, x, 0.548, 0.1); }
  for (const x of [-0.015, 0.095]) { ball(cat, 0.036, 0xffffff, x, 0.43, 0.185); ball(cat, 0.022, 0x14233f, x, 0.43, 0.212); }
  ball(cat, 0.022, 0xe0567a, 0.04, 0.37, 0.205);
  for (const s of [-1, 1]) for (const dy of [0, 0.028]) box(cat, 0.12, 0.006, 0.006, 0xffffff, 0.04 + s * 0.11, 0.34 + dy, 0.2);
  for (const y of [0.22, 0.28]) box(cat, 0.14, 0.022, 0.02, STRIPE, -0.06, y + 0.04, 0.15);
  for (const x of [-0.07, 0.09]) ball(cat, 0.05, 0xffe0bb, x, 0.035, 0.14).scale.set(1, 0.7, 1.2);
  const tail = ring(cat, 0.13, 0.032, FUR, -0.24, 0.2, -0.04, Math.PI * 1.1); tail.rotation.z = 0.6;
  return cat;
}
// A tail on its own: a striped, curled end that sticks out of a hiding place.
function tailTip(parent, x, y, z, turn) {
  const t = group(parent, x, y, z); t.rotation.z = turn; t.scale.setScalar(1.5);
  const sway = group(t);
  tube(sway, 0.035, 0.045, 0.22, FUR, 0, 0.11, 0); ball(sway, 0.045, FUR, -0.01, 0.23, 0); tube(sway, 0.032, 0.036, 0.1, FUR, -0.06, 0.27, 0).rotation.z = 1.0; ball(sway, 0.034, 0xfff6e0, -0.115, 0.3, 0);
  tube(sway, 0.047, 0.047, 0.03, STRIPE, 0, 0.09, 0);
  return t;
}
function hiding(g, prize, move, tail) {
  const found = group(g, ...prize), cat = makeCat(), toy = group(found);
  found.add(cat);
  ball(toy, 0.14, 0xe8792a, 0, 0.14, 0, 0.85); ring(toy, 0.142, 0.007, 0x2a1a12, 0, 0.14, 0);
  found.visible = false;
  g.userData.tail = tail; g.userData.cat = cat;
  g.userData.peek = (k, what) => { move(k); found.visible = Boolean(what) && k > 0.08; cat.visible = what === 'cat'; toy.visible = what === 'ball'; if (k > 0.05) tail.visible = false; };
}
const wheel = (g, r, x, y, z) => { ring(g, r, 0.035, 0x1b1f27, x, y, z); ring(g, r * 0.3, 0.02, 0xc7ced9, x, y, z); };

export const PROPS = {
  h_on: (g) => {
    table(0xc47f45, 1.0)(g);
    // A wide straw sun hat with a red ribbon, lying on the desk.
    const hat = group(g, 0, 0.66, 0.02);
    tube(hat, 0.42, 0.44, 0.04, 0xf0d27a, 0, 0.02, 0, 0.9); tube(hat, 0.2, 0.26, 0.24, 0xf0d27a, 0, 0.16, 0, 0.9); ball(hat, 0.2, 0xf0d27a, 0, 0.27, 0, 0.9).scale.y = 0.45; tube(hat, 0.245, 0.262, 0.08, 0xd9483b, 0, 0.09, 0);
    const tail = tailTip(g, 0.36, 0.68, 0.16, -1.0);
    hiding(g, [0, 0.67, 0], (k) => { hat.position.set(-k * 0.5, 0.66 + Math.sin(k * Math.PI * 0.6) * 0.55, 0.02); hat.rotation.z = k * 0.9; }, tail);
  },
  h_under: (g) => {
    table(0xc47f45, 1.0)(g);
    // A school bag stands under the desk.
    const bag = group(g, 0, 0, 0.12); bag.scale.setScalar(0.8); backpack(bag, 0x3577d4, false);
    const tail = tailTip(g, 0.24, 0.08, 0.3, -1.25);
    hiding(g, [0, 0.01, 0.16], (k) => { bag.position.x = -k * 0.72; bag.rotation.z = Math.sin(k * Math.PI) * 0.25; }, tail);
  },
  h_in: (g) => {
    // The one cardboard box: four walls, brown tape, two flaps that close it.
    for (const [w, d, x, z] of [[0.86, 0.05, 0, 0.3], [0.86, 0.05, 0, -0.3], [0.05, 0.62, -0.41, 0], [0.05, 0.62, 0.41, 0]]) box(g, w, 0.44, d, 0xc99a5c, x, 0.22, z, 0.95);
    box(g, 0.16, 0.44, 0.012, 0x9a6a34, 0, 0.22, 0.332);
    const flaps = [-1, 1].map((side) => { const f = group(g, side * 0.43, 0.445, 0); box(f, 0.43, 0.035, 0.64, 0xe0b878, -side * 0.215, 0, 0, 0.95); return f; });
    const tail = tailTip(g, -0.16, 0.44, 0.24, 0.25);
    hiding(g, [0, 0.16, 0], (k) => { flaps[0].rotation.z = k * 2.2; flaps[1].rotation.z = -k * 2.2; }, tail);
  },
  v_bus: (g) => {
    box(g, 1.5, 0.72, 0.5, 0xffc21f, 0, 0.62, 0); box(g, 1.52, 0.09, 0.52, 0x14233f, 0, 0.47, 0);
    for (let i = 0; i < 3; i++) box(g, 0.3, 0.26, 0.02, 0xbfe3ff, -0.52 + i * 0.4, 0.76, 0.26);
    box(g, 0.2, 0.52, 0.02, 0x8fc4ee, 0.62, 0.6, 0.26);
    for (const x of [-0.46, 0.46]) wheel(g, 0.18, x, 0.22, 0.28);
  },
  v_bike: (g) => {
    for (const x of [-0.42, 0.42]) wheel(g, 0.27, x, 0.31, 0);
    const bar = (x1, y1, x2, y2) => { const m = box(g, Math.hypot(x2 - x1, y2 - y1), 0.055, 0.055, 0x17703f, (x1 + x2) / 2, (y1 + y2) / 2, 0); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); };
    bar(-0.42, 0.31, -0.02, 0.31); bar(-0.02, 0.31, -0.18, 0.72); bar(-0.42, 0.31, -0.18, 0.66); bar(-0.18, 0.66, 0.28, 0.68); bar(-0.02, 0.31, 0.28, 0.68); bar(0.42, 0.31, 0.26, 0.84);
    box(g, 0.2, 0.06, 0.12, 0x1b1f27, -0.19, 0.76, 0); box(g, 0.18, 0.05, 0.05, 0x1b1f27, 0.28, 0.87, 0);
  },
  v_car: (g) => {
    box(g, 1.3, 0.34, 0.55, 0xd9483b, 0, 0.4, 0); box(g, 0.72, 0.32, 0.52, 0xd9483b, -0.08, 0.72, 0);
    for (const x of [-0.26, 0.1]) box(g, 0.28, 0.2, 0.02, 0xbfe3ff, x, 0.73, 0.27);
    box(g, 0.08, 0.1, 0.06, 0xfff6c0, 0.64, 0.43, 0.26);
    for (const x of [-0.4, 0.4]) wheel(g, 0.17, x, 0.2, 0.3);
  },
  bell: (g) => {
    for (const x of [-0.34, 0.34]) box(g, 0.09, 1.45, 0.09, 0x6d4a2f, x, 0.72, 0); box(g, 0.82, 0.1, 0.12, 0x6d4a2f, 0, 1.46, 0);
    const swing = group(g, 0, 1.4, 0);
    const shape = [[0.29, 0], [0.26, 0.05], [0.2, 0.14], [0.17, 0.3], [0.13, 0.4], [0.06, 0.45], [0, 0.46]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(shape, 28), std(0xe8b23a, 0.3, 0.75)); put(swing, body, 0, -0.56, 0);
    ring(swing, 0.06, 0.018, 0xb8791a, 0, -0.06, 0); ball(swing, 0.065, 0x8a5a14, 0, -0.56, 0); ring(swing, 0.29, 0.022, 0xb8791a, 0, -0.56, 0).rotation.x = Math.PI / 2;
    tube(g, 0.012, 0.012, 0.6, 0xd9483b, 0.2, 0.55, 0.05);
    g.userData.ring = swing;
  },
  vcard: (g) => {
    stool(g, 0.42);
    face(g, drawn(0.66, 0.46, (c, W, H) => {
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 14); c.fill(); c.fillStyle = '#2f6fc4'; c.fillRect(6, 6, W - 12, H * 0.34);
      c.fillStyle = '#f2bb8e'; c.beginPath(); c.arc(W * 0.2, H * 0.62, H * 0.12, 0, 7); c.fill(); c.fillStyle = '#27364f'; c.beginPath(); c.arc(W * 0.2, H * 0.9, H * 0.17, Math.PI, 0); c.fill();
      write(c, W, H * 0.4, 'VISITOR', 0.6, '#ffffff', 0.55);
      c.strokeStyle = '#14233f'; c.lineWidth = 5; for (const y of [0.56, 0.72]) { c.beginPath(); c.moveTo(W * 0.4, H * y); c.lineTo(W * 0.9, H * y); c.stroke(); }
      c.strokeRect(3, 3, W - 6, H - 6);
    }), 0, 0.7, 0.02);
    const string = ring(g, 0.17, 0.014, 0xd9483b, 0, 0.93, 0, Math.PI); string.scale.y = 1.2;
  },
  map: board((c, W, H) => {
    c.fillStyle = '#bfe3a8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8d7a8'; c.lineWidth = H * 0.09; c.beginPath(); c.moveTo(W * 0.08, H * 0.92); c.lineTo(W * 0.3, H * 0.55); c.lineTo(W * 0.75, H * 0.55); c.lineTo(W * 0.85, H * 0.2); c.stroke();
    const house = (x, y, w, h, roof) => { c.fillStyle = '#fff4dc'; c.fillRect(W * x, H * y, W * w, H * h); c.fillStyle = roof; c.beginPath(); c.moveTo(W * (x - 0.02), H * y); c.lineTo(W * (x + w / 2), H * (y - 0.14)); c.lineTo(W * (x + w + 0.02), H * y); c.fill(); c.fillStyle = '#2f6fc4'; for (let i = 0; i < 3; i++) c.fillRect(W * (x + 0.03 + i * w / 3.2), H * (y + 0.06), W * w * 0.16, H * 0.08); };
    house(0.08, 0.34, 0.3, 0.22, '#d9483b'); house(0.48, 0.66, 0.34, 0.2, '#3577d4'); house(0.5, 0.36, 0.2, 0.18, '#f2a02c');
    c.fillStyle = '#d9483b'; c.beginPath(); c.arc(W * 0.3, H * 0.66, H * 0.07, Math.PI, 0); c.lineTo(W * 0.3, H * 0.82); c.closePath(); c.fill();
    write(c, W, H * 0.22, 'SCHOOL MAP', 0.62, '#14233f', 0.55);
  }, 1.15, 0.86),
  // How somebody gets to school, as a picture: the answer is said in English, never written in Turkish.
  how_walk: board((c, W, H) => {
    c.fillStyle = '#d6ecf8'; c.fillRect(0, 0, W, H); c.fillStyle = '#9aa5b1'; c.fillRect(0, H * 0.84, W, H * 0.16);
    c.strokeStyle = '#14233f'; c.lineWidth = W * 0.05; c.lineCap = 'round'; c.lineJoin = 'round'; c.fillStyle = '#14233f';
    c.beginPath(); c.arc(W * 0.52, H * 0.18, W * 0.085, 0, 7); c.fill();
    const stroke = (...p) => { c.beginPath(); c.moveTo(W * p[0], H * p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(W * p[i], H * p[i + 1]); c.stroke(); };
    stroke(0.5, 0.3, 0.47, 0.55, 0.34, 0.82); stroke(0.47, 0.55, 0.62, 0.66, 0.66, 0.82); stroke(0.5, 0.34, 0.34, 0.5); stroke(0.5, 0.34, 0.66, 0.46);
    c.fillStyle = '#c0663a'; c.beginPath(); c.roundRect(W * 0.3, H * 0.34, W * 0.14, H * 0.22, 10); c.fill();
    c.fillStyle = '#6d4a2f'; for (const [x, y] of [[0.08, 0.9], [0.18, 0.96], [0.28, 0.9]]) { c.beginPath(); c.ellipse(W * x, H * y, W * 0.035, H * 0.028, 0, 0, 7); c.fill(); }
  }),
  how_bus: board((c, W, H) => {
    c.fillStyle = '#d6ecf8'; c.fillRect(0, 0, W, H); c.fillStyle = '#9aa5b1'; c.fillRect(0, H * 0.78, W, H * 0.22);
    c.fillStyle = '#f2a02c'; c.beginPath(); c.roundRect(W * 0.08, H * 0.2, W * 0.84, H * 0.56, 22); c.fill();
    c.fillStyle = '#cfe8ff'; for (let i = 0; i < 4; i++) c.fillRect(W * (0.13 + i * 0.19), H * 0.28, W * 0.14, H * 0.2);
    c.fillStyle = '#14233f'; for (const x of [0.27, 0.73]) { c.beginPath(); c.arc(W * x, H * 0.77, W * 0.09, 0, 7); c.fill(); }
    c.fillStyle = '#fffdf5'; for (const x of [0.27, 0.73]) { c.beginPath(); c.arc(W * x, H * 0.77, W * 0.035, 0, 7); c.fill(); }
  }),
  how_car: board((c, W, H) => {
    c.fillStyle = '#d6ecf8'; c.fillRect(0, 0, W, H); c.fillStyle = '#9aa5b1'; c.fillRect(0, H * 0.78, W, H * 0.22);
    c.fillStyle = '#d9483b'; c.beginPath(); c.roundRect(W * 0.08, H * 0.46, W * 0.84, H * 0.27, 18); c.fill(); c.beginPath(); c.moveTo(W * 0.24, H * 0.47); c.lineTo(W * 0.34, H * 0.23); c.lineTo(W * 0.68, H * 0.23); c.lineTo(W * 0.8, H * 0.47); c.fill();
    c.fillStyle = '#cfe8ff'; c.fillRect(W * 0.35, H * 0.28, W * 0.14, H * 0.16); c.fillRect(W * 0.53, H * 0.28, W * 0.14, H * 0.16);
    c.fillStyle = '#14233f'; for (const x of [0.27, 0.73]) { c.beginPath(); c.arc(W * x, H * 0.74, W * 0.1, 0, 7); c.fill(); }
    c.fillStyle = '#b8c4cf'; for (const x of [0.27, 0.73]) { c.beginPath(); c.arc(W * x, H * 0.74, W * 0.04, 0, 7); c.fill(); }
  }),
  poster_concert: textBoard('♫ CONCERT ♫', '#e8d4ff', 0.26),
  maths: textBoard('123\nMaths', '#cfe6ff'), english: textBoard('ABC\nEnglish', '#ffe3b0'), music: textBoard('♫\nMusic', '#e8d4ff'),
  globe: (g) => {
    stool(g, 0.4); tube(g, 0.13, 0.16, 0.05, 0x6d4a2f, 0, 0.43, 0); tube(g, 0.025, 0.025, 0.12, 0xb8791a, 0, 0.5, 0, 0.3, 0.7);
    const world = drawn(1, 0.5, (c, W, H) => { c.fillStyle = '#2f86d6'; c.fillRect(0, 0, W, H); c.fillStyle = '#4caf50'; for (const [x, y, rx, ry] of [[0.16, 0.3, 0.1, 0.16], [0.24, 0.68, 0.05, 0.16], [0.52, 0.56, 0.07, 0.2], [0.55, 0.26, 0.1, 0.1], [0.73, 0.3, 0.14, 0.16], [0.86, 0.72, 0.06, 0.08]]) { c.beginPath(); c.ellipse(W * x, H * y, W * rx, H * ry, 0, 0, 7); c.fill(); } });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), new THREE.MeshStandardMaterial({ map: world.material.map, roughness: 0.4 })); world.geometry.dispose(); world.material.dispose(); put(g, sphere, 0, 0.8, 0); sphere.rotation.z = 0.4;
    const arc = ring(g, 0.275, 0.016, 0xb8791a, 0, 0.8, 0, Math.PI); arc.rotation.z = Math.PI / 2 + 0.4;
  },
  ball: (g) => {
    stool(g, 0.3); ball(g, 0.23, 0xe8792a, 0, 0.53, 0, 0.85);
    for (const [ry, rz] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) { const seam = ring(g, 0.232, 0.008, 0x2a1a12, 0, 0.53, 0); seam.rotation.set(0, ry, rz); if (rz) seam.rotation.x = Math.PI / 2; }
  },
  shelf: (g) => {
    for (const x of [-0.62, 0.62]) box(g, 0.08, 1.02, 0.46, 0x8a5228, x, 0.51, 0); box(g, 1.3, 0.07, 0.5, 0xc47f45, 0, 1.03, 0); box(g, 1.2, 0.06, 0.44, 0x8a5228, 0, 0.5, 0); box(g, 1.2, 0.06, 0.44, 0x8a5228, 0, 0.08, 0);
    const colors = [0xd9483b, 0x3577d4, 0x3f9b52, 0xf2a02c, 0x8e4ec6];
    for (const [y, n] of [[0.11, 8], [0.53, 7]]) for (let i = 0; i < n; i++) box(g, 0.11, 0.3 - (i % 3) * 0.03, 0.3, colors[(i + n) % 5], -0.48 + i * 0.135, y + 0.15 - (i % 3) * 0.015, 0, 0.6);
  },
  box: (g) => { box(g, 0.9, 0.06, 0.6, 0xb98a50, 0, 0.03, 0); box(g, 0.9, 0.18, 0.05, 0xd9a96a, 0, 0.09, 0.29); box(g, 0.9, 0.42, 0.05, 0xc99a5c, 0, 0.23, -0.29); for (const x of [-0.44, 0.44]) box(g, 0.05, 0.42, 0.6, 0xcfa060, x, 0.23, 0); for (const [z, a] of [[-0.4, -0.9]]) box(g, 0.86, 0.03, 0.24, 0xe0b878, 0, 0.46, z).rotation.x = a; },
  bag: (g) => backpack(g, 0x3577d4, true),
  chair: (g) => { box(g, 0.6, 0.07, 0.55, 0xf2a02c, 0, 0.45, 0, 0.5); box(g, 0.6, 0.55, 0.07, 0xf2a02c, 0, 0.78, -0.24, 0.5); for (const x of [-0.25, 0.25]) for (const z of [-0.22, 0.22]) box(g, 0.06, 0.44, 0.06, 0x58667a, x, 0.22, z); },
  desk: table(0xdfe8f5, 1.1),
  books: (g) => { stool(g, 0.3); books(g, 0, 0.3, 0, 4); },
  door: (g) => {
    box(g, 0.1, 1.5, 0.14, 0x6d4a2f, -0.44, 0.75, 0); box(g, 0.1, 1.5, 0.14, 0x6d4a2f, 0.44, 0.75, 0); box(g, 0.98, 0.1, 0.14, 0x6d4a2f, 0, 1.52, 0);
    const leaf = group(g, -0.39, 0, 0); box(leaf, 0.78, 1.46, 0.07, 0xb5672e, 0.39, 0.73, 0); for (const y of [0.42, 1.05]) box(leaf, 0.54, 0.45, 0.02, 0xcd8246, 0.39, y, 0.045); ball(leaf, 0.045, 0xe8b23a, 0.68, 0.72, 0.07, 0.3);
    g.userData.progress = (k) => { leaf.rotation.y = -1.1 * k; };
    g.userData.open = () => g.userData.progress(1);
  },
  window: (g, state) => {
    face(g, drawn(0.92, 0.9, (c, W, H) => { const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6db8ef'); sky.addColorStop(1, '#dff1fb'); c.fillStyle = sky; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(W * 0.72, H * 0.26, W * 0.11, 0, 7); c.fill(); c.fillStyle = '#4f9b4a'; for (const [x, r] of [[0.15, 0.22], [0.42, 0.17], [0.8, 0.25]]) { c.beginPath(); c.arc(W * x, H * 0.98, W * r, Math.PI, 0); c.fill(); } }), 0, 1.02, -0.05);
    const white = 0xfff6e0; for (const y of [0.55, 1.49]) box(g, 1.02, 0.09, 0.1, white, 0, y, 0); for (const x of [-0.48, 0.48]) box(g, 0.09, 0.96, 0.1, white, x, 1.02, 0); box(g, 1.12, 0.06, 0.2, 0xc47f45, 0, 0.5, 0.05);
    const pane = group(g, -0.44, 1.02, 0.02); const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.86), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.28, roughness: 0.05 })); glass.position.x = 0.44; pane.add(glass);
    box(pane, 0.06, 0.86, 0.05, white, 0.44, 0, 0); box(pane, 0.88, 0.05, 0.05, white, 0.44, 0, 0); box(pane, 0.05, 0.14, 0.07, 0xe8b23a, 0.8, 0, 0.03);
    const curtains = [-1, 1].map((side) => { const c = group(g, side * 0.6, 1.02, 0.09); for (let i = 0; i < 3; i++) tube(c, 0.045, 0.065, 1.08, i % 2 ? 0xc9486a : 0xe0567a, side * (i * 0.075 - 0.13), 0, 0, 0.95); return c; });
    box(g, 1.55, 0.05, 0.06, 0x6d4a2f, 0, 1.6, 0.09);
    // How far it is open, from 0 to 1: the pane swings, the curtains are drawn aside and move in the air.
    g.userData.progress = (k) => { pane.rotation.y = -1.15 * k; curtains.forEach((c, i) => { c.scale.x = 1 - 0.45 * k; c.position.x = (i ? 1 : -1) * (0.6 + 0.1 * k); c.rotation.z = (i ? 1 : -1) * 0.09 * k; }); };
    g.userData.open = () => g.userData.progress(1);
    if (state === 'open') g.userData.progress(1);
  },
  bottle: (g) => { stool(g, 0.42); tube(g, 0.13, 0.13, 0.44, 0x2f9bd6, 0, 0.64, 0, 0.15); tube(g, 0.06, 0.12, 0.1, 0x2f9bd6, 0, 0.91, 0, 0.15); tube(g, 0.07, 0.07, 0.08, 0xd9483b, 0, 0.99, 0); tube(g, 0.133, 0.133, 0.16, 0xffffff, 0, 0.62, 0); },
  red: table(0xd9483b), blue: table(0x3577d4),
  group: (g) => { tube(g, 0.72, 0.72, 0.08, 0xf2a02c, 0, 0.55, 0, 0.5); tube(g, 0.08, 0.08, 0.52, 0x58667a, 0, 0.27, 0); tube(g, 0.34, 0.34, 0.04, 0x58667a, 0, 0.02, 0); },
  single: table(0x3f9b52, 0.62),
  n114: numberBox(114, 0x3577d4), n140: numberBox(140, 0xd9483b), n113: numberBox(113, 0x3f9b52), n150: numberBox(150, 0x8e4ec6), n115: numberBox(115, 0xf2a02c), n130: numberBox(130, 0x2f9e8f), n312: numberBox(312, 0x3577d4), n320: numberBox(320, 0xd9483b), n302: numberBox(302, 0x3f9b52),
  // An open notebook: two lined pages, a wire spiral down the middle, a yellow star sticker, a pencil beside it.
  notebook: (g) => {
    stool(g, 0.42); const b = group(g, 0, 0.7, 0); b.rotation.x = -0.2;
    box(b, 0.72, 0.5, 0.04, 0x3f9b52, 0, 0, -0.025, 0.6);
    face(b, drawn(0.68, 0.46, (c, W, H) => {
      c.fillStyle = '#fffdf5'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6a93c0'; c.lineWidth = 3;
      for (let y = 0.22; y < 0.94; y += 0.13) { c.beginPath(); c.moveTo(W * 0.04, H * y); c.lineTo(W * 0.46, H * y); c.moveTo(W * 0.54, H * y); c.lineTo(W * 0.96, H * y); c.stroke(); }
      c.fillStyle = '#14233f'; c.fillRect(W * 0.495, 0, W * 0.01, H);
      star(c, W * 0.75, H * 0.52, H * 0.27, '#ffc400');
    }), 0, 0, 0.002);
    for (let i = 0; i < 7; i++) ring(b, 0.028, 0.008, 0x8a94a3, 0, -0.2 + i * 0.067, 0.012).rotation.x = Math.PI / 2;
    const p = tube(g, 0.022, 0.022, 0.4, 0xffd21f, 0.34, 0.46, 0.18); p.rotation.z = Math.PI / 2 - 0.35;
  },
  artcase: (g) => { stool(g, 0.42); box(g, 0.62, 0.34, 0.2, 0x8e4ec6, 0, 0.6, 0, 0.5); box(g, 0.64, 0.05, 0.22, 0x6a3796, 0, 0.66, 0); ring(g, 0.1, 0.022, 0x6a3796, 0, 0.77, 0, Math.PI); for (const [x, c] of [[-0.18, 0xd9483b], [0, 0xffd21f], [0.18, 0x3577d4]]) ball(g, 0.05, c, x, 0.55, 0.11).scale.z = 0.4; },
  lunch: (g) => { stool(g, 0.42); face(g, drawn(0.62, 0.42, (c, W, H) => { c.fillStyle = '#ffd21f'; c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 18); c.fill(); c.strokeStyle = '#14233f'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(W * 0.3, H * 0.6, H * 0.27, 0, 7); c.fill(); c.stroke(); c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.1, H * 0.38); c.lineTo(W * 0.1, H * 0.85); c.moveTo(W * 0.5, H * 0.38); c.lineTo(W * 0.5, H * 0.85); c.stroke(); c.fillStyle = '#14233f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${H * 0.2}px Quicksand, sans-serif`; c.fillText('LUNCH', W * 0.75, H * 0.55, W * 0.4); }), 0, 0.65, 0.02); },
  scarf: (g) => { stool(g, 0.42); box(g, 0.5, 0.1, 0.34, 0xd9483b, 0, 0.47, 0, 0.95); for (const [x, len] of [[-0.14, 0.4], [0.12, 0.32]]) { box(g, 0.19, len, 0.07, 0xd9483b, x, 0.46 - len / 2 + 0.02, 0.24, 0.95); for (let i = 0; i < 4; i++) box(g, 0.022, 0.07, 0.03, 0xa82f26, x - 0.07 + i * 0.047, 0.46 - len - 0.015, 0.24); box(g, 0.19, 0.05, 0.075, 0xffffff, x, 0.46 - len + 0.1, 0.24); } ring(g, 0.14, 0.055, 0xd9483b, 0, 0.57, -0.02).rotation.x = Math.PI / 2; },
  easel: (g) => {
    for (const x of [-0.32, 0.32]) box(g, 0.06, 1.35, 0.06, 0x8a5228, x, 0.66, 0).rotation.z = x < 0 ? -0.13 : 0.13; box(g, 0.82, 0.06, 0.14, 0x8a5228, 0, 0.62, 0.04);
    face(g, drawn(0.72, 0.62, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#9ad1f5'; c.fillRect(8, 8, W - 16, H * 0.55); c.fillStyle = '#4caf50'; c.beginPath(); c.arc(W * 0.35, H * 0.95, W * 0.45, Math.PI, 0); c.fill(); c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(W * 0.75, H * 0.25, W * 0.12, 0, 7); c.fill(); c.fillStyle = '#d9483b'; c.fillRect(W * 0.6, H * 0.55, W * 0.18, H * 0.25); c.strokeStyle = '#8a5228'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); }), 0, 0.96, 0.08);
    const pal = group(g, 0.48, 0.42, 0.12); tube(pal, 0.17, 0.17, 0.035, 0xd9a96a, 0, 0, 0).rotation.x = Math.PI / 2; for (const [i, c] of [0xd9483b, 0xffd21f, 0x3577d4, 0x3f9b52].entries()) ball(pal, 0.035, c, Math.cos(i * 1.4 + 0.4) * 0.09, Math.sin(i * 1.4 + 0.4) * 0.09, 0.03);
  },
  drum: (g) => {
    tube(g, 0.34, 0.34, 0.4, 0xd9483b, 0, 0.45, 0, 0.4); for (const y of [0.25, 0.65]) tube(g, 0.355, 0.355, 0.05, 0xe8b23a, 0, y, 0, 0.3, 0.7); tube(g, 0.33, 0.33, 0.02, 0xfff6e0, 0, 0.67, 0); for (const x of [-0.25, 0.25]) box(g, 0.05, 0.26, 0.05, 0x58667a, x, 0.13, 0);
    for (const s of [-1, 1]) { const st = box(g, 0.035, 0.46, 0.035, 0x8a5228, s * 0.12, 0.87, 0.05); st.rotation.z = s * 0.7; ball(g, 0.05, 0xfff6e0, -s * 0.03, 1.05, 0.05); }
    face(g, drawn(0.3, 0.36, (c, W, H) => { c.fillStyle = '#7b4bb3'; c.beginPath(); c.ellipse(W * 0.32, H * 0.8, W * 0.22, H * 0.13, -0.3, 0, 7); c.fill(); c.fillRect(W * 0.46, H * 0.12, W * 0.1, H * 0.68); c.fillRect(W * 0.46, H * 0.12, W * 0.42, H * 0.14); }), 0.34, 1.12, 0);
  },
  goal: (g) => {
    const white = 0xffffff; for (const x of [-0.55, 0.55]) tube(g, 0.035, 0.035, 0.9, white, x, 0.45, 0, 0.4); box(g, 1.17, 0.07, 0.07, white, 0, 0.91, 0);
    face(g, drawn(1.1, 0.88, (c, W, H) => { c.strokeStyle = '#ffffffaa'; c.lineWidth = 2; for (let x = 0; x <= W; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }), 0, 0.45, -0.12);
    football(g, 0.19, 0.1, 0.19, 0.24);
  },
  can: (g) => { stool(g, 0.3); tube(g, 0.2, 0.2, 0.3, 0x3f9b52, -0.04, 0.47, 0, 0.35, 0.3); const spout = tube(g, 0.03, 0.045, 0.34, 0x3f9b52, 0.25, 0.52, 0, 0.35, 0.3); spout.rotation.z = -0.95; tube(g, 0.07, 0.035, 0.06, 0x2f7a40, 0.4, 0.62, 0).rotation.z = -0.95; ring(g, 0.15, 0.025, 0x2f7a40, -0.08, 0.63, 0, Math.PI); },
  sponge: (g) => { stool(g, 0.42); box(g, 0.44, 0.16, 0.3, 0xffd21f, 0, 0.51, 0, 1); box(g, 0.44, 0.06, 0.3, 0x3f9b52, 0, 0.62, 0, 1); for (const [x, y] of [[-0.14, 0.5], [0.02, 0.54], [0.15, 0.48], [-0.05, 0.47], [0.1, 0.56]]) ball(g, 0.022, 0xc9a514, x, y, 0.15).scale.z = 0.3; },
  // A pad of lined paper standing up: flat sheets would disappear behind the edge of a shelf.
  paper: (g) => { stool(g, 0.42); for (let i = 0; i < 4; i++) box(g, 0.42, 0.5, 0.02, i % 2 ? 0xdfe4ea : 0xffffff, i * 0.018 - 0.03, 0.69, -i * 0.03); face(g, drawn(0.36, 0.44, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8aa8c8'; c.lineWidth = 4; for (let y = 0.2; y < 0.9; y += 0.14) { c.beginPath(); c.moveTo(W * 0.12, H * y); c.lineTo(W * 0.88, H * y); c.stroke(); } c.strokeStyle = '#14233f'; c.strokeRect(0, 0, W, H); }), -0.03, 0.69, 0.015); },
  plants: (g, state) => { stool(g, 0.3); const holder = group(g, 0, 0.3, 0), dry = state !== 'fine'; plant(holder, -0.22, 0, dry); const one = holder.userData.water; plant(holder, 0.22, 0, dry); const two = holder.userData.water; g.userData.water = () => { one(); two(); };
    g.userData.progress = (k) => holder.traverse((o) => { if (o.userData.arm !== undefined && dry) o.rotation.z = (-1.25 - (o.userData.arm % 2) * 0.3) * (1 - k) + (-0.4 - (o.userData.arm % 3) * 0.2) * k; if (k >= 1 && o.isMesh && o.geometry.type === 'SphereGeometry') o.material = std(0x3f9b52); }); },
  board: (g, state) => {
    board((c, W, H) => scribble(c, W, H, state !== 'clean'), 1.3, 0.8)(g);
    const screen = g.children[g.children.length - 1];
    g.userData.progress = (k) => { const c = screen.material.map.image, x = c.getContext('2d'); scribble(x, c.width, c.height, state !== 'clean'); x.fillStyle = '#2f6b4a'; x.fillRect(0, 0, c.width * k, c.height); screen.material.map.needsUpdate = true; };
    g.userData.wipe = () => { const c = screen.material.map.image; scribble(c.getContext('2d'), c.width, c.height, false); screen.material.map.needsUpdate = true; };
  },
  apple: (g) => { ball(g, 0.1, 0xd9483b, 0, 0, 0, 0.4).scale.y = 0.9; box(g, 0.015, 0.06, 0.015, 0x6d4a2f, 0, 0.11, 0); ball(g, 0.035, 0x3f9b52, 0.05, 0.11, 0).scale.y = 0.4; },
  glue: (g) => { stool(g, 0.42); tube(g, 0.12, 0.13, 0.34, 0xffffff, 0, 0.59, 0, 0.3); tube(g, 0.025, 0.08, 0.13, 0xf2a02c, 0, 0.82, 0); face(g, card('GLUE', 0.22, 0.13, '#ffd21f', 0.6), 0, 0.59, 0.132); },
  crayons: (g) => { stool(g, 0.42); box(g, 0.48, 0.24, 0.2, 0xf2a02c, 0, 0.54, 0); for (const [i, c] of [0xd9483b, 0x3577d4, 0x3f9b52, 0x8e4ec6, 0xffd21f].entries()) { tube(g, 0.035, 0.035, 0.22, c, -0.16 + i * 0.08, 0.74, 0); tube(g, 0.001, 0.035, 0.08, c, -0.16 + i * 0.08, 0.89, 0); } },
  ruler: (g) => { stool(g, 0.3); const r = group(g, 0, 0.55, 0); r.rotation.z = 0.5; face(r, drawn(0.86, 0.16, (c, W, H) => { c.fillStyle = '#ffe08a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#14233f'; c.lineWidth = 3; c.strokeRect(1, 1, W - 2, H - 2); for (let i = 1; i < 30; i++) { c.beginPath(); c.moveTo(i * W / 30, 0); c.lineTo(i * W / 30, H * (i % 5 ? 0.28 : 0.52)); c.stroke(); } }, 384), 0, 0, 0); },
  flag: (g) => { stool(g, 0.3); tube(g, 0.02, 0.02, 0.9, 0xb8c4cf, -0.3, 0.75, 0, 0.3, 0.7); ball(g, 0.035, 0xe8b23a, -0.3, 1.21, 0, 0.3); face(g, drawn(0.6, 0.4, (c, W, H) => ICON.flag(c, W / 2, H / 2, W / 3)), 0.01, 0.98, 0); },
  mon: dayBoard('Monday'), tue: dayBoard('Tuesday'), wed: dayBoard('Wednesday'), thu: dayBoard('Thursday'), fri: dayBoard('Friday'),
  a_library: strip('in the\nlibrary'), a_two: strip('at two\no’clock'), a_gym: strip('in the\ngym'), a_half: strip('at half\npast four'), a_art: strip('in the\nart room'), a_ten: strip('at ten\no’clock'),
  slot_where: textBoard('WHERE?', '#d9f2c9', 0.34), slot_when: textBoard('WHEN?', '#ffe3b0', 0.34),
  // Three real stops on the sports field: a blanket with an open book, an easel with a picture, a stage with a microphone.
  st_read: (g) => {
    box(g, 1.0, 0.03, 0.72, 0xd9483b, 0, 0.015, 0); for (const x of [-0.25, 0.25]) box(g, 0.07, 0.035, 0.72, 0xfff6e0, x, 0.018, 0);
    box(g, 0.5, 0.22, 0.36, 0x3577d4, 0, 0.14, -0.02, 0.9);
    for (const s of [-1, 1]) { const page = group(g, s * 0.23, 0.55, 0.04); page.rotation.set(-0.15, -s * 0.28, 0); box(page, 0.46, 0.6, 0.02, 0x3f9b52, 0, 0, -0.018); box(page, 0.42, 0.55, 0.015, 0xfff6e0, 0, 0, 0); for (let i = 0; i < 5; i++) box(page, 0.3, 0.022, 0.005, 0x58667a, 0, 0.18 - i * 0.085, 0.011); }
    for (const [i, c] of [0xf2a02c, 0x8e4ec6].entries()) box(g, 0.28, 0.07, 0.22, c, -0.36, 0.065 + i * 0.072, 0.22);
  },
  st_draw: (g) => {
    for (const [x, lean] of [[-0.3, -0.14], [0.3, 0.14]]) tube(g, 0.028, 0.028, 1.2, 0x8a5228, x, 0.59, 0).rotation.z = lean;
    tube(g, 0.026, 0.026, 1.15, 0x6d4a2f, 0, 0.56, -0.2).rotation.x = 0.3;
    box(g, 0.74, 0.05, 0.1, 0x8a5228, 0, 0.5, 0.05);
    face(g, drawn(0.78, 0.66, (c, W, H) => {
      c.fillStyle = '#fffdf5'; c.fillRect(0, 0, W, H); c.strokeStyle = '#14233f'; c.lineWidth = 10; c.strokeRect(0, 0, W, H);
      c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(W * 0.78, H * 0.24, W * 0.11, 0, 7); c.fill();
      c.fillStyle = '#3f9b52'; c.fillRect(W * 0.04, H * 0.74, W * 0.92, H * 0.2);
      c.fillStyle = '#d9483b'; c.beginPath(); c.moveTo(W * 0.14, H * 0.48); c.lineTo(W * 0.35, H * 0.24); c.lineTo(W * 0.56, H * 0.48); c.fill();
      c.fillStyle = '#3577d4'; c.fillRect(W * 0.2, H * 0.48, W * 0.3, H * 0.28); c.fillStyle = '#6d4a2f'; c.fillRect(W * 0.31, H * 0.57, W * 0.09, H * 0.19);
    }), 0, 0.88, 0.07);
    tube(g, 0.08, 0.065, 0.18, 0x2f9e8f, 0.46, 0.09, 0.22); for (const [i, c] of [0xd9483b, 0x3577d4, 0xffd21f].entries()) tube(g, 0.018, 0.018, 0.3, c, 0.42 + i * 0.04, 0.24, 0.22).rotation.z = (1 - i) * 0.2;
  },
  st_sing: (g) => {
    tube(g, 0.5, 0.54, 0.13, 0x8e4ec6, 0, 0.065, 0); tube(g, 0.46, 0.46, 0.02, 0xe8d4ff, 0, 0.14, 0);
    tube(g, 0.16, 0.19, 0.05, 0x333a46, 0, 0.175, 0); tube(g, 0.022, 0.022, 0.82, 0x8a94a3, 0, 0.6, 0, 0.3, 0.8);
    const m = group(g, 0, 1.06, 0.03); m.rotation.z = -0.45; tube(m, 0.05, 0.04, 0.22, 0x333a46, 0, 0, 0); ball(m, 0.11, 0xb8c4cf, 0, 0.18, 0, 0.3); ring(m, 0.112, 0.012, 0x333a46, 0, 0.18, 0).rotation.x = Math.PI / 2;
    for (const [x, y, n] of [[-0.34, 1.0, '♪'], [0.36, 1.24, '♫']]) { const note = drawn(0.3, 0.34, (c, W, H) => { c.font = `700 ${H * 0.9}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#ffffff'; c.strokeText(n, W / 2, H / 2); c.fillStyle = '#5b2a86'; c.fillText(n, W / 2, H / 2); }); note.material.transparent = true; face(g, note, x, y, 0.06); }
  },
  meet: strip('Meeting'),
  e_flag: strip('Flag team', ICON.flag), e_choir: strip('Choir', ICON.choir), e_dance: strip('Dance', ICON.dance), e_quiz: strip('Quiz', ICON.quiz),
  h8: wallClock(8), h9: wallClock(9), h10: wallClock(10),
  n_home: (g) => { table(0xc47f45, 0.95, 0.55)(g); box(g, 0.34, 0.025, 0.26, 0xffffff, -0.12, 0.605, 0.04); for (let i = 0; i < 4; i++) box(g, 0.26, 0.008, 0.012, 0x3577d4, -0.12, 0.622, -0.04 + i * 0.05); box(g, 0.3, 0.035, 0.035, 0xffd21f, 0.18, 0.61, 0.08).rotation.y = 0.7; tube(g, 0.025, 0.09, 0.14, 0x3f9b52, 0.32, 0.88, -0.1); tube(g, 0.012, 0.012, 0.24, 0x58667a, 0.32, 0.72, -0.1); },
  n_dinner: (g) => { table(0x8a5228, 1.0, 0.55)(g); tube(g, 0.24, 0.2, 0.035, 0xffffff, 0, 0.61, 0.05, 0.2); ball(g, 0.1, 0xf2c14e, -0.05, 0.65, 0.05).scale.y = 0.5; ball(g, 0.07, 0x3f9b52, 0.11, 0.65, 0.02).scale.y = 0.7; ball(g, 0.06, 0xd9483b, 0.04, 0.65, 0.14); for (const x of [-0.34, 0.34]) box(g, 0.035, 0.015, 0.3, 0xb8c4cf, x, 0.6, 0.05); tube(g, 0.06, 0.05, 0.16, 0x9ad1f5, 0.38, 0.67, -0.16, 0.1); },
  n_bed: (g) => { box(g, 1.3, 0.2, 0.7, 0x8a5228, 0, 0.18, 0); for (const x of [-0.62, 0.62]) box(g, 0.08, x < 0 ? 0.85 : 0.5, 0.72, 0x8a5228, x, x < 0 ? 0.42 : 0.25, 0); box(g, 1.18, 0.16, 0.66, 0xffffff, 0, 0.34, 0, 0.95); box(g, 0.78, 0.07, 0.69, 0x3577d4, 0.2, 0.44, 0, 0.95); ball(g, 0.19, 0xf4f0ff, -0.42, 0.48, 0).scale.set(1, 0.45, 1.35); },
  n_shower: shower,
  n_read: (g) => { box(g, 0.7, 0.26, 0.6, 0xe0567a, 0, 0.18, 0, 0.9); box(g, 0.7, 0.62, 0.16, 0xc9486a, 0, 0.56, -0.26, 0.9); for (const x of [-0.39, 0.39]) box(g, 0.13, 0.42, 0.62, 0xc9486a, x, 0.28, 0, 0.9); for (const s of [-1, 1]) { const page = group(g, s * 0.13, 0.48, 0.1); page.rotation.z = s * 0.25; page.rotation.x = 0.7; box(page, 0.26, 0.025, 0.32, 0xfff6e0, 0, 0, 0); box(page, 0.28, 0.018, 0.34, 0x3f9b52, 0, -0.02, 0); } },
  // The things to count with: a tied bundle of ten and a single one.
  pencil_one: (g) => { stool(g, 0.34); pencil(g, 0, 0.34); face(g, card('+1', 0.34, 0.2, '#ffd21f', 0.75), 0, 0.24, 0.32); }, pencil_ten: (g) => { stool(g, 0.34); bundle(g, 0.34, 'pencil', true); },
  book_one: (g) => { stool(g, 0.34); books(g, 0, 0.34, 0, 1); face(g, card('+1', 0.34, 0.2, '#ffd21f', 0.75), 0, 0.24, 0.32); }, book_ten: (g) => { stool(g, 0.34); bundle(g, 0.34, 'book', true); },
  // One square back: a blue sign with the arrow turned round.
  step_back: (g) => { face(g, drawn(0.95, 0.95, (c, W) => { c.fillStyle = '#9ad1f5'; c.beginPath(); c.roundRect(4, 4, W - 8, W - 8, 40); c.fill(); c.strokeStyle = '#14233f'; c.lineWidth = 8; c.stroke(); c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.74, W * 0.72); c.quadraticCurveTo(W * 0.78, W * 0.34, W * 0.36, W * 0.36); c.stroke(); c.fillStyle = '#14233f'; c.beginPath(); c.moveTo(W * 0.16, W * 0.37); c.lineTo(W * 0.4, W * 0.2); c.lineTo(W * 0.4, W * 0.54); c.fill(); }), 0, 0.55, 0); box(g, 0.1, 0.5, 0.1, 0x8a5228, 0, 0.2, -0.08); },
  step_one: (g) => { face(g, drawn(0.95, 0.95, (c, W) => { c.fillStyle = '#ffd21f'; c.beginPath(); c.roundRect(4, 4, W - 8, W - 8, 40); c.fill(); c.strokeStyle = '#14233f'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#14233f'; for (const [x, y, a] of [[0.38, 0.62, -0.15], [0.63, 0.36, 0.15]]) { c.save(); c.translate(W * x, W * y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, W * 0.1, W * 0.18, 0, 0, 7); c.fill(); c.restore(); } }), 0, 0.55, 0); box(g, 0.1, 0.5, 0.1, 0x8a5228, 0, 0.2, -0.08); },
};
function pencil(g, x, y) { tube(g, 0.046, 0.046, 0.48, 0xffd21f, x, y + 0.24, 0); tube(g, 0.012, 0.046, 0.11, 0xe8c59a, x, y + 0.535, 0); tube(g, 0.001, 0.013, 0.035, 0x2a2a2a, x, y + 0.6, 0); tube(g, 0.048, 0.048, 0.065, 0xe0567a, x, y + 0.03, 0); }
function bundle(g, y, unit, label = false) {
  // All ten are seen: five in front, five behind them and higher, so that every point stands in a gap.
  if (unit === 'pencil') { for (let i = 0; i < 10; i++) { const back = i > 4, p = group(g, -0.23 + (i % 5) * 0.11 + (back ? 0.055 : 0), back ? 0.15 : 0, back ? -0.08 : 0.03); pencil(p, 0, y); } box(g, 0.6, 0.08, 0.2, 0xd9483b, 0, y + 0.17, 0); }
  // Ten books with a gap between them, each one a little to the side, with its white pages showing.
  else for (let i = 0; i < 10; i++) { const x = i % 2 ? 0.05 : -0.05, at = y + 0.022 + i * 0.066; box(g, 0.42, 0.044, 0.3, [0xd9483b, 0x3577d4, 0x3f9b52, 0xf2a02c, 0x8e4ec6][i % 5], x, at, 0, 0.6); box(g, 0.34, 0.024, 0.01, 0xfff6e0, x + 0.02, at, 0.152); }
  if (label) face(g, card('+10', 0.42, 0.2, '#ffd21f', 0.75), 0, y - 0.1, 0.32); else face(g, card('10', 0.24, 0.16, '#ffffff', 0.75), 0, y - 0.09, 0.32);
}
// What has been counted so far, standing on the counting table.
export function pile(g, unit, n) {
  if (unit === 'step') {
    // The path stands up like a wall game, so every square and the piece on it are easy to see.
    box(g, 3.9, 0.5, 0.05, 0x8a5228, 0, 1.3, -0.04); for (const x of [-1.7, 1.7]) box(g, 0.09, 1.1, 0.09, 0x6d4a2f, x, 0.55, -0.08);
    for (let i = 0; i < 10; i++) face(g, card(String(i + 1), 0.34, 0.38, i < n ? '#ffd21f' : '#ffffff', 0.62), -1.67 + i * 0.372, 1.3, 0);
    const x = n ? -1.67 + (Math.min(n, 10) - 1) * 0.372 : -2.08; tube(g, 0.04, 0.13, 0.28, 0xd9483b, x, 1.69, 0); ball(g, 0.1, 0xd9483b, x, 1.9, 0);
    return;
  }
  table(0xc47f45, 1.7, 0.4)(g);
  // Pencils are counted into an open box standing on the table.
  if (unit === 'pencil') { box(g, 1.66, 0.04, 0.6, 0xb98a50, 0, 0.46, 0); box(g, 1.66, 0.2, 0.04, 0xd9a96a, 0, 0.56, 0.3); box(g, 1.66, 0.34, 0.04, 0xc99a5c, 0, 0.63, -0.3); for (const e of [-0.83, 0.83]) box(g, 0.04, 0.24, 0.62, 0xcfa060, e, 0.58, 0); }
  const tens = Math.floor(n / 10), ones = n % 10;
  for (let i = 0; i < tens; i++) { const h = group(g, -0.66 + i * 0.33, 0, 0); h.scale.setScalar(0.72); h.position.y = 0.46; bundle(h, 0, unit); }
  for (let i = 0; i < ones; i++) {
    if (unit === 'pencil') { const h = group(g, 0.24 + (i % 5) * 0.125, 0.44, i < 5 ? -0.12 : 0.14); h.scale.setScalar(0.95); pencil(h, 0, 0); }
    else box(g, 0.24, 0.05, 0.2, [0xd9483b, 0x3577d4, 0x3f9b52][i % 3], 0.3 + Math.floor(i / 5) * 0.3, 0.47 + (i % 5) * 0.055, 0.04, 0.6);
  }
}

// Targets that are part of the painting: [left, top, right, bottom] as fractions of the picture.
export const WALL = { w: 7.2, h: 4.8, z: -3.2 };
// Where the floor begins in each painting.
const FLOOR_AT = { street: 0.79, corridor: 0.865, club: 0.965, bedroom: 0.965, classroom: 0.965, canteen: 0.88, entrance: 0.965, field: 0.5, square: 0.775 };
// The open places are painted larger, so that trees and houses stand as high as they should.
const LARGE = { field: 1.5, square: 1.25 };
const wallHeight = (name) => WALL.h * (LARGE[name] ?? 1);
const wallBottom = (name) => -(1 - FLOOR_AT[name]) * wallHeight(name);
export const paintedTop = (name) => wallBottom(name) + wallHeight(name);
export const PAINTED = {
  street: { bakery: [0.01, 0.42, 0.20, 0.79], busstop: [0.21, 0.45, 0.39, 0.79], park: [0.41, 0.45, 0.58, 0.79], shop: [0.60, 0.40, 0.775, 0.79], gate: [0.79, 0.48, 0.99, 0.79] },
  corridor: { art: [0.035, 0.22, 0.24, 0.865], library: [0.285, 0.22, 0.48, 0.865], gym: [0.52, 0.22, 0.72, 0.865], lab: [0.76, 0.22, 0.96, 0.865] },
};
export const paintedRect = (place, id) => {
  const r = PAINTED[place]?.[id];
  if (!r) return null;
  const x = (u) => (u - 0.5) * WALL.w, y = (v) => wallBottom(place) + (1 - v) * WALL.h;
  return [new THREE.Vector3(x(r[0]), y(r[1]), WALL.z), new THREE.Vector3(x(r[2]), y(r[3]), WALL.z)];
};

export const PLACES = {
  street: { floor: 'cobble' }, corridor: { floor: 'tiles' }, classroom: { floor: 'wood' },
  entrance: { floor: 'tiles' }, canteen: { floor: 'tiles' }, club: { floor: 'wood' }, bedroom: { floor: 'wood' }, field: { floor: 'grass' }, square: { floor: 'cobble' },
};

// ---- painted floors and walls, loaded once ----
const textures = new Map();
function floorTexture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shade = (h, s, l) => `hsl(${h} ${s}% ${l + (rand() - 0.5) * 9}%)`;
  if (kind === 'cobble') {
    g.fillStyle = '#8f7f6d'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) { g.fillStyle = shade(32, 24, 68); g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 3, y * 64 + 3, 58, 58, 20); g.fill(); }
  } else if (kind === 'tiles') {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = shade(34, (x + y) % 2 ? 42 : 30, (x + y) % 2 ? 66 : 80); g.fillRect(x * 128, y * 128, 128, 128); g.strokeStyle = '#8a7358'; g.lineWidth = 3; g.strokeRect(x * 128, y * 128, 128, 128); }
  } else if (kind === 'grass') {
    g.fillStyle = '#7fb23c'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = shade(82, 48, 46); const x = rand() * 512, y = rand() * 512; g.fillRect(x, y, 3 + rand() * 4, 7 + rand() * 7); }
  } else {
    for (let y = 0; y < 8; y++) {
      const off = rand() * 512;
      for (const x of [off - 512, off]) { g.fillStyle = shade(28, 52, 52); g.fillRect(x, y * 64, 512, 64); g.strokeStyle = '#5a3a1e'; g.lineWidth = 3; g.strokeRect(x, y * 64, 512, 64); }
    }
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(7, 4); map.anisotropy = 4;
  return map;
}
const loader = new THREE.TextureLoader();
// A wall with doors, shops or houses is shown once; a calm wall is repeated, mirrored, to both sides.
// Beside the corridor doors the plain wall at the painting's edge goes on: its colour, row by row, without
// the decorations at the top, so that there is no seam and no streak.
function besideCorridor(done) {
  const canvas = document.createElement('canvas'); canvas.width = 8; canvas.height = 1024;
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  const image = new Image();
  image.onload = () => {
    const g = canvas.getContext('2d'), strip = document.createElement('canvas'); strip.width = 1; strip.height = 1024;
    const s = strip.getContext('2d'); s.drawImage(image, 2, 0, 24, image.height, 0, 0, 1, 1024);
    g.drawImage(strip, 0, 0, 8, 1024);
    // Above the panelling the wall is one colour.
    const plain = document.createElement('canvas').getContext('2d'); plain.canvas.width = plain.canvas.height = 1; plain.drawImage(image, 2, image.height * 0.24, 24, image.height * 0.3, 0, 0, 1, 1); g.drawImage(plain.canvas, 0, 0, 8, 600); map.needsUpdate = true; done?.();
  };
  image.onerror = () => done?.();
  image.src = 'assets/day/corridor.webp';
  return map;
}
function paintedWall(name, done) {
  if (name === 'side:corridor') return besideCorridor(done);
  const map = loader.load(`assets/day/${name}.webp`, done, undefined, done); map.colorSpace = THREE.SRGBColorSpace;
  if (!PAINTED[name] && name !== 'streetside' && name !== 'square') { map.wrapS = THREE.MirroredRepeatWrapping; map.repeat.set(3, 1); map.offset.set(-1, 0); }
  return map;
}
export function shared(name) {
  if (!textures.has(name)) textures.set(name, name.startsWith('floor:') ? floorTexture(name.slice(6)) : paintedWall(name));
  return textures.get(name);
}
export const preload = (name) => new Promise((done) => {
  if (textures.has(name)) return done();
  textures.set(name, paintedWall(name, done));
});

const made = new Map();
function once(key, width, height, paint) {
  if (!made.has(key)) {
    const c = document.createElement('canvas'); c.width = width; c.height = height; paint(c.getContext('2d'));
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; textures.set(`made:${key}`, map); made.set(key, map);
  }
  return made.get(key);
}
// The inner edge of a side painting, from see-through to solid.
const fadeEdge = () => once('fade', 256, 4, (g) => { const f = g.createLinearGradient(0, 0, 256, 0); f.addColorStop(0, '#000'); f.addColorStop(0.036, '#fff'); f.addColorStop(1, '#fff'); g.fillStyle = f; g.fillRect(0, 0, 256, 4); });
// The picture above a wall. It begins with the colour at the top of the painting, so nothing shows where they meet.
const overhead = (wall) => once(wall ?? 'sky', 1024, 192, (g) => {
  if (!wall) {
    const f = g.createLinearGradient(0, 192, 0, 0); f.addColorStop(0, '#86bfe8'); f.addColorStop(1, '#5da3da'); g.fillStyle = f; g.fillRect(0, 0, 1024, 192);
    let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 44; i++) {
      const cx = (i * 157) % 1024 + rand() * 40, cy = 176 - (i % 5) * 36 - rand() * 14, size = 9 + rand() * 12;
      for (let k = 0; k < 6; k++) {
        const x = cx + (k - 2.5) * size * 0.9, y = cy - (k % 2) * size * 0.5, r = size * (0.8 + rand() * 0.6);
        const puff = g.createRadialGradient(x, y, 1, x, y, r); puff.addColorStop(0, 'rgba(255,255,255,.75)'); puff.addColorStop(0.6, 'rgba(255,255,255,.45)'); puff.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = puff; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
    }
    return;
  }

  g.fillStyle = wall; g.fillRect(0, 0, 1024, 192);
  // The moulding and the ceiling sit far above the painting: the room's upper edge stays out of the picture.
  g.fillStyle = '#fff6e2'; g.fillRect(0, 24, 1024, 14); g.fillStyle = '#d9b98a'; g.fillRect(0, 38, 1024, 4); g.fillRect(0, 21, 1024, 3);
  g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 1024, 21); g.fillStyle = '#d9b98a'; for (let x = 0; x < 1024; x += 128) g.fillRect(x, 0, 6, 21);
});

export function buildPlace(name) {
  const spec = PLACES[name], g = new THREE.Group(), painted = Boolean(PAINTED[name]) || name === 'square', high = wallHeight(name), wide = WALL.w * (LARGE[name] ?? 1);
  // A wall with doors or shops is shown once: mirrored copies would look like second doors.
  const far = new THREE.Mesh(new THREE.PlaneGeometry(wide * (painted ? 1 : 3), high), new THREE.MeshBasicMaterial({ map: shared(name), toneMapped: false }));
  far.position.set(0, wallBottom(name) + high / 2, WALL.z); g.add(far);
  // A painted wall with targets goes on to both sides, so that the view has no edge: more houses beside
  // the street (standing on the same ground), and the plain wall and panelling beside the corridor.
  if (painted) for (const x of [-1, 1]) {
    const houses = name === 'street' || name === 'square', k = name === 'square' ? 1.25 : 1;
    const beside = houses ? { map: shared('streetside'), w: 6.3 * k, h: 4.2 * k, bottom: -0.045 * 4.2 * k } : { map: shared('side:corridor'), w: 8, h: WALL.h, bottom: wallBottom(name) };
    const side = new THREE.Mesh(new THREE.PlaneGeometry(beside.w, beside.h), new THREE.MeshBasicMaterial({ map: beside.map, toneMapped: false, side: THREE.DoubleSide }));
    const over = houses ? 0.34 : 0.01;
    if (houses) { side.material.alphaMap = fadeEdge(); side.material.transparent = true; side.material.depthWrite = false; }
    side.position.set(x * (wide / 2 + beside.w / 2 - over), beside.bottom + beside.h / 2, WALL.z + 0.012); side.scale.x = x; g.add(side);
    // A second stretch, for a screen that has to look from further back (a long explanation below).
    const further = side.clone(); further.position.x += x * (beside.w - over * 2); further.position.z += 0.002; further.scale.x = -x; g.add(further);
  }
  // Above the painting, for screens that look higher: sky with clouds outdoors, a moulding and ceiling indoors.
  const open = ['street', 'field', 'square'].includes(name), wall = { corridor: '#fec572', entrance: '#fdc649', classroom: '#fbd393', canteen: '#e1aa81', club: '#c4e3ae', bedroom: '#f8aa82' }[name];
  const above = new THREE.Mesh(new THREE.PlaneGeometry(WALL.w * 3, 4), new THREE.MeshBasicMaterial({ map: overhead(open ? null : wall), toneMapped: false }));
  above.position.set(0, wallBottom(name) + high + 2, WALL.z); g.add(above);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(21, 9), new THREE.MeshLambertMaterial({ map: shared(`floor:${spec.floor}`) }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, WALL.z + 4.5); floor.receiveShadow = true; g.add(floor);
  return g;
}
export function disposePlace(g) {
  g.removeFromParent();
  const keep = new Set(textures.values());
  g.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.dispose();
    if (o.material.userData.shared) return;
    if (o.material.map && !keep.has(o.material.map)) o.material.map.dispose();
    o.material.dispose();
  });
}

// The classroom as the child is asked to describe it: a cat under one desk, books on the bookshelf.
export function furnish(parent, id) {
  if (id !== 'cat') return [];
  const add = (prop, x, z) => { const g = new THREE.Group(); PROPS[prop](g); g.position.set(x, 0, z); g.userData.furniture = true; parent.add(g); return g; };
  add('desk', -0.45, -1.5);
  const cat = group(parent, -0.45, 0, -1.35), fur = 0xd9883a; cat.userData.furniture = true;
  ball(cat, 0.17, fur, 0, 0.17, 0).scale.set(1.25, 1, 1); ball(cat, 0.13, fur, 0.2, 0.33, 0.06);
  for (const x of [0.13, 0.27]) tube(cat, 0.001, 0.045, 0.09, fur, x, 0.47, 0.06);
  for (const x of [0.16, 0.25]) ball(cat, 0.022, 0x14233f, x, 0.36, 0.18);
  ball(cat, 0.018, 0xe0567a, 0.205, 0.31, 0.19); ring(cat, 0.14, 0.03, fur, -0.24, 0.17, 0, Math.PI).rotation.z = 0.9;
  add('shelf', 1.45, -1.9);
  return [[new THREE.Vector3(-1.05, 0.75, -1.5), new THREE.Vector3(0.15, 0, -1.5)], [new THREE.Vector3(0.8, 1.15, -1.9), new THREE.Vector3(2.1, 0, -1.9)]];
}
