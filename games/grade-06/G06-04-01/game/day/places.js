// The places of the morning: a painted far wall (assets/day/*.webp) plus code-built things to tap.
import * as THREE from '../assets/three/three.module.js';

const std = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
export function box(parent, w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color));
  mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
export function card(text, w, h, bg = '#ffffff', size = 0.6) {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = Math.round(256 * h / w);
  const g = canvas.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, canvas.width, canvas.height);
  g.strokeStyle = '#14233f'; g.lineWidth = 8; g.strokeRect(0, 0, canvas.width, canvas.height);
  const lines = text.split('\n');
  g.fillStyle = '#14233f'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${Math.round(canvas.height * size / lines.length)}px sans-serif`;
  lines.forEach((line, i) => g.fillText(line, canvas.width / 2, canvas.height * (i + 0.55) / lines.length, canvas.width - 16));
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
}
const ball = (parent, r, color, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), std(color)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

function door(color, icon) {
  return (g) => { box(g, 1.15, 2.05, 0.1, 0x6d4a2f, 0, 1.02, 0); box(g, 0.98, 1.94, 0.12, color, 0, 0.98, 0.01); const sign = card(icon, 0.56, 0.56, '#ffffff', 0.7); sign.position.set(0, 1.5, 0.08); g.add(sign); ball(g, 0.05, 0xffd21f, 0.34, 0.95, 0.1); };
}
function stand(color, icon) {
  return (g) => { box(g, 0.1, 1.3, 0.1, 0x5a6472, 0, 0.65, 0); box(g, 0.95, 0.75, 0.08, color, 0, 1.55, 0); const sign = card(icon, 0.66, 0.58, '#ffffff', 0.7); sign.position.set(0, 1.55, 0.05); g.add(sign); };
}
const PROPS = {
  art: door(0xe0567a, '🎨'), library: door(0x3577d4, '📚'), gym: door(0xf2a02c, '🏀'), lab: door(0x2f9e8f, '🔬'),
  bakery: stand(0xd8923f, '🥐'), busstop: stand(0x3577d4, '🚌'), park: stand(0x3f9b52, '🌳'), shop: stand(0x8e4ec6, '🛒'), gate: stand(0xd9483b, '🏫'),
  maths: (g) => { const c = card('123\nMaths', 0.85, 0.95, '#cfe6ff', 0.7); c.position.y = 0.85; g.add(c); },
  english: (g) => { const c = card('ABC\nEnglish', 0.85, 0.95, '#ffe3b0', 0.7); c.position.y = 0.85; g.add(c); },
  music: (g) => { const c = card('♫\nMusic', 0.85, 0.95, '#e8d4ff', 0.7); c.position.y = 0.85; g.add(c); },
  globe: (g) => { box(g, 0.3, 0.06, 0.3, 0x6d4a2f, 0, 0.03, 0); box(g, 0.05, 0.18, 0.05, 0x6d4a2f, 0, 0.13, 0); ball(g, 0.27, 0x2f86d6, 0, 0.45, 0); for (const [x, y] of [[0.12, 0.55], [-0.14, 0.4], [0.05, 0.3]]) ball(g, 0.1, 0x4caf50, x, y, 0.19); },
  ball: (g) => { ball(g, 0.27, 0xd9483b, 0, 0.27, 0); ball(g, 0.09, 0xffffff, 0.06, 0.42, 0.2); },
  desk: (g) => { box(g, 1.2, 0.08, 0.7, 0xc47f45, 0, 0.72, 0); for (const x of [-0.52, 0.52]) for (const z of [-0.27, 0.27]) box(g, 0.07, 0.7, 0.07, 0x58667a, x, 0.35, z); },
  shelf: (g) => { box(g, 1.3, 0.07, 0.45, 0x8a5228, 0, 1.0, 0); box(g, 1.3, 0.07, 0.45, 0x8a5228, 0, 0.45, 0); for (const x of [-0.65, 0.65]) box(g, 0.07, 1.0, 0.45, 0x8a5228, x, 0.5, 0); for (let i = 0; i < 6; i++) box(g, 0.11, 0.34 - (i % 3) * 0.04, 0.3, [0xd9483b, 0x3577d4, 0x3f9b52][i % 3], -0.45 + i * 0.13, 0.66, 0); },
  box: (g) => { box(g, 0.8, 0.06, 0.6, 0xb98a50, 0, 0.04, 0); box(g, 0.8, 0.42, 0.06, 0xd9a96a, 0, 0.23, 0.29); box(g, 0.8, 0.42, 0.06, 0xc99a5c, 0, 0.23, -0.29); for (const x of [-0.39, 0.39]) box(g, 0.06, 0.42, 0.6, 0xcfa060, x, 0.23, 0); },
};

// x, z of everything that can be tapped, per place.
export const PLACES = {
  street: { backdrop: 'street', floor: 0xc9b9a6, you: [0, 1.7], who: [-1.7, 1.0], spots: { bakery: [-3.3, -1.6], busstop: [-1.1, -2.2], park: [1.1, -2.2], shop: [3.3, -1.6], gate: [2.4, -0.2] } },
  corridor: { backdrop: 'corridor', floor: 0xd9a96a, you: [0, 1.7], who: [-1.9, 1.0], spots: { art: [-2.7, -2.3], library: [-0.9, -2.3], gym: [0.9, -2.3], lab: [2.7, -2.3] } },
  classroom: { backdrop: 'classroom', floor: 0xcf9f66, you: [1.9, 1.5], who: [-2.4, 0.2], spots: { maths: [-1.4, -1.3], english: [0.1, -1.3], music: [1.6, -1.3], globe: [-1.0, 0.7], ball: [1.0, 0.7], desk: [-1.3, -1.3], shelf: [2.6, -1.8], box: [1.0, -1.0] } },
};

const textures = new Map();
function backdrop(name) {
  if (!textures.has(name)) { const map = new THREE.TextureLoader().load(`assets/day/${name}.webp`); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.MirroredRepeatWrapping; map.repeat.set(2, 1); map.offset.set(-0.5, 0); textures.set(name, map); }
  return textures.get(name);
}

export function buildPlace(name, spots, extra) {
  const spec = PLACES[name], group = new THREE.Group();
  // Wider than the screen: the painting is mirrored at both ends, so no sky or gap shows beside it.
  const far = new THREE.Mesh(new THREE.PlaneGeometry(21, 7), new THREE.MeshBasicMaterial({ map: backdrop(spec.backdrop) }));
  far.position.set(0, 2.75, -3.2); group.add(far);
  box(group, 14, 0.1, 9, spec.floor, 0, -0.05, 1.3);
  for (let i = -6; i <= 6; i++) box(group, 0.015, 0.002, 9, 0xa98a66, i, 0.002, 1.3);
  const things = {};
  for (const id of spots) {
    if (!PROPS[id] || !spec.spots[id]) continue;
    const thing = new THREE.Group(); PROPS[id](thing); thing.position.set(spec.spots[id][0], 0, spec.spots[id][1]); group.add(thing); things[id] = thing;
  }
  if (name === 'classroom') {
    if (!things.desk) { things.desk = new THREE.Group(); PROPS.desk(things.desk); things.desk.position.set(-1.3, 0, -1.3); group.add(things.desk); if (extra.maths) things.desk.visible = false; }
    const second = new THREE.Group(); PROPS.desk(second); second.position.set(3.3, 0, 0.9); group.add(second); second.visible = !extra.maths;
    if (extra.books && !things.shelf) { const shelf = new THREE.Group(); PROPS.shelf(shelf); shelf.position.set(2.6, 0, -1.8); group.add(shelf); }
    if (extra.cat) { const cat = new THREE.Group(); ball(cat, 0.17, 0x8a7a6a, 0, 0.17, 0); ball(cat, 0.12, 0x8a7a6a, 0.16, 0.33, 0.06); for (const x of [0.1, 0.22]) box(cat, 0.05, 0.08, 0.03, 0x8a7a6a, x, 0.45, 0.06); for (const x of [0.12, 0.2]) ball(cat, 0.018, 0x14233f, x, 0.35, 0.175); cat.position.set(-1.3, 0, -1.2); group.add(cat); }
    if (extra.timetable) { const table = card('9:00  Maths\n10:00  English\n11:00  Music', 1.7, 0.95, '#ffffff', 0.72); table.position.set(0.1, 2.15, -3.1); group.add(table); }
  }
  return { group, things };
}
export function disposePlace(group) {
  group.removeFromParent();
  group.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); if (o.material.map && ![...textures.values()].includes(o.material.map)) o.material.map.dispose(); o.material.dispose(); });
}
