// The places of the school day: a painted far wall (assets/day/*.webp), a painted floor and the things to tap.
import * as THREE from '../assets/three/three.module.js';

const std = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
export function box(parent, w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color));
  mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
const ball = (parent, r, color, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), std(color)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

// A flat card with text or a picture sign. Its texture is freed with the place.
export function card(text, w, h, bg = '#ffffff', size = 0.6) {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = Math.round(256 * h / w);
  const g = canvas.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, canvas.width, canvas.height);
  g.strokeStyle = '#14233f'; g.lineWidth = 8; g.strokeRect(0, 0, canvas.width, canvas.height);
  const lines = text.split('\n');
  g.fillStyle = bg === '#d9483b' || bg === '#3577d4' ? '#ffffff' : '#14233f'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${Math.round(canvas.height * size / lines.length)}px sans-serif`;
  lines.forEach((line, i) => g.fillText(line, canvas.width / 2, canvas.height * (i + 0.55) / lines.length, canvas.width - 16));
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
}

// ---- things that can be tapped ----
// A small thing on its own stool, so it is seen and reached above the floor.
const item = (text, bg = '#ffffff') => (g) => {
  box(g, 0.34, 0.34, 0.34, 0x8a5228, 0, 0.17, 0); box(g, 0.56, 0.06, 0.44, 0xc47f45, 0, 0.37, 0);
  const face = card(text, 0.52, 0.46, bg, 0.62); face.position.set(0, 0.66, 0.02); g.add(face);
};
// A sentence strip the child carries to a board.
const strip = (text) => (g) => {
  box(g, 0.1, 0.4, 0.1, 0x8a5228, 0, 0.2, 0);
  const face = card(text, 1.02, 0.52, '#fff3cd', 0.66); face.position.set(0, 0.66, 0.02); g.add(face);
};
// A standing board (a place to put things).
const board = (text, bg = '#ffffff') => (g) => {
  for (const x of [-0.36, 0.36]) box(g, 0.07, 0.9, 0.07, 0x6d4a2f, x, 0.45, -0.04);
  const face = card(text, 0.98, 0.74, bg, 0.55); face.position.set(0, 1.15, 0.02); g.add(face);
};
const table = (color) => (g) => { box(g, 1.25, 0.09, 0.7, color, 0, 0.62, 0); for (const x of [-0.54, 0.54]) for (const z of [-0.26, 0.26]) box(g, 0.08, 0.6, 0.08, 0x58667a, x, 0.3, z); };
const floorCard = (text) => (g) => { const face = card(text, 1.05, 0.72, '#ffe3b0', 0.55); face.rotation.x = -1.05; face.position.y = 0.22; g.add(face); box(g, 1.1, 0.05, 0.6, 0x8a5228, 0, 0.025, 0); };

export const PROPS = {
  globe: (g) => { box(g, 0.34, 0.34, 0.34, 0x8a5228, 0, 0.17, 0); box(g, 0.56, 0.06, 0.44, 0xc47f45, 0, 0.37, 0); box(g, 0.05, 0.14, 0.05, 0x6d4a2f, 0, 0.46, 0); ball(g, 0.24, 0x2f86d6, 0, 0.72, 0); for (const [x, y] of [[0.11, 0.8], [-0.12, 0.66], [0.04, 0.55]]) ball(g, 0.09, 0x4caf50, x, y, 0.17); },
  maths: board('123\nMaths', '#cfe6ff'), english: board('ABC\nEnglish', '#ffe3b0'), music: board('♫\nMusic', '#e8d4ff'),
  door: item('🚪'), window: item('🪟'), bottle: item('🧴'),
  always: board('📅\nHER ZAMAN', '#cfe6ff'), now: board('⏰\nŞU ANDA', '#ffe3b0'),
  c_read: strip('I read\nevery day.'), c_run: strip('Look! He is\nrunning.'), c_swim: strip('I swim on\nFridays.'), c_draw: strip('She is drawing\nat the moment.'),
  red: table(0xd9483b), blue: table(0x3577d4),
  alone: floorCard('🧍'), pair: floorCard('🧍🧍'), group: floorCard('🧍🧍🧍'),
  n305: item('305'), n350: item('350'), n315: item('315'), n420: item('420'), n402: item('402'), n412: item('412'),
  notebook: item('📓⭐'), artcase: item('🎨', '#e8d4ff'), card: item('💳'), scarf: item('🧣'), ball: item('🏀'),
  artc: board('🎨', '#e8d4ff'), musicc: board('🎵', '#cfe6ff'), sportc: board('⚽', '#d9f2c9'),
  can: item('🪣💧'), books: item('📚'), sponge: item('🧽'), paper: item('📄'), glue: item('🧴', '#ffe3b0'), crayons: item('🖍️'), ruler: item('📏'), flag: item('🚩'),
  mon: board('Mon'), tue: board('Tue'), wed: board('Wed'), thu: board('Thu'), fri: board('Fri'),
  a_library: strip('in the\nlibrary'), a_two: strip('at two\no’clock'), a_gym: strip('in the\ngym'), a_half: strip('at half\npast four'),
  slot_where: board('WHERE?', '#d9f2c9'), slot_when: board('WHEN?', '#ffe3b0'),
  st_read: floorCard('📖'), st_draw: floorCard('✏️'), st_sing: floorCard('🎤'),
  e_flag: strip('🚩\nFlag team'), e_choir: strip('🎤\nChoir'), e_dance: strip('💃\nDance'), e_quiz: strip('❓\nQuiz'),
  h8: board('8:00'), h9: board('9:00'), h10: board('10:00'),
  shelf: (g) => { box(g, 1.2, 0.07, 0.45, 0x8a5228, 0, 0.92, 0); box(g, 1.2, 0.07, 0.45, 0x8a5228, 0, 0.42, 0); for (const x of [-0.6, 0.6]) box(g, 0.07, 0.95, 0.45, 0x8a5228, x, 0.47, 0); },
  desk: table(0xc47f45),
  box: (g) => { box(g, 0.9, 0.06, 0.6, 0xb98a50, 0, 0.04, 0); box(g, 0.9, 0.4, 0.06, 0xd9a96a, 0, 0.22, 0.29); box(g, 0.9, 0.4, 0.06, 0xc99a5c, 0, 0.22, -0.29); for (const x of [-0.44, 0.44]) box(g, 0.06, 0.4, 0.6, 0xcfa060, x, 0.22, 0); },
  n_bed: floorCard('🛏️'), n_home: floorCard('📝'), n_dinner: floorCard('🍽️'), n_shower: floorCard('🚿'), n_read: floorCard('📖'),
};

// Targets that are part of the painting: [left, top, right, bottom] as fractions of the picture.
export const WALL = { w: 7.2, h: 4.8, z: -3.2 };
// Where the floor begins in each painting.
const FLOOR_AT = { street: 0.79, corridor: 0.865, club: 0.925, bedroom: 0.9, classroom: 0.88, canteen: 0.88 };
const wallBottom = (name) => -(1 - FLOOR_AT[name]) * WALL.h;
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
  street: { backdrop: 'street', floor: 'cobble', sides: true }, corridor: { backdrop: 'corridor', floor: 'tiles', sides: ['#f7e2ae', '#5f86ae'] }, classroom: { backdrop: 'classroom', floor: 'wood' },
  canteen: { backdrop: 'canteen', floor: 'tiles' }, club: { backdrop: 'club', floor: 'wood' }, bedroom: { backdrop: 'bedroom', floor: 'wood' },
};

// ---- painted floors, made once ----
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
    for (let i = 0; i < 500; i++) { g.fillStyle = '#6d573f33'; g.fillRect(rand() * 512, rand() * 512, 3, 3); }
  } else {
    for (let y = 0; y < 8; y++) {
      const off = rand() * 512;
      for (const x of [off - 512, off]) { g.fillStyle = shade(28, 52, 52); g.fillRect(x, y * 64, 512, 64); g.strokeStyle = '#5a3a1e'; g.lineWidth = 3; g.strokeRect(x, y * 64, 512, 64); }
      for (let i = 0; i < 9; i++) { g.strokeStyle = '#7a4a2255'; g.lineWidth = 2; g.beginPath(); const sx = rand() * 512, sy = y * 64 + 8 + rand() * 48; g.moveTo(sx, sy); g.quadraticCurveTo(sx + 50, sy + rand() * 10 - 5, sx + 100, sy); g.stroke(); }
    }
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(7, 4); map.anisotropy = 4;
  return map;
}
// The street goes on beside the painting: sky, round tree crowns and a low hedge.
function treeTexture() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 384;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 384); sky.addColorStop(0, '#7fbdea'); sky.addColorStop(1, '#d6ecf8'); g.fillStyle = sky; g.fillRect(0, 0, 640, 384);
  let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 7; i++) {
    const x = i * 100 + rand() * 40, y = 170 + rand() * 60;
    g.fillStyle = '#7a4a28'; g.fillRect(x - 7, y, 14, 140);
    for (let k = 0; k < 26; k++) { g.fillStyle = `hsl(${88 + rand() * 34} 45% ${30 + rand() * 24}%)`; g.beginPath(); g.arc(x + (rand() - 0.5) * 100, y + (rand() - 0.6) * 100, 20 + rand() * 16, 0, 7); g.fill(); }
  }
  for (let k = 0; k < 150; k++) { g.fillStyle = `hsl(${92 + rand() * 30} 42% ${28 + rand() * 20}%)`; g.beginPath(); g.arc(rand() * 640, 300 + rand() * 30, 18 + rand() * 12, 0, 7); g.fill(); }
  g.fillStyle = '#3f7a38'; g.fillRect(0, 318, 640, 66);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
function shared(name, mirrored) {
  if (textures.has(name)) return textures.get(name);
  let map;
  if (name.startsWith('floor:')) map = floorTexture(name.slice(6));
  else if (name === 'side:trees') map = treeTexture();
  else { map = new THREE.TextureLoader().load(`assets/day/${name}.webp`); map.colorSpace = THREE.SRGBColorSpace; if (mirrored) { map.wrapS = THREE.MirroredRepeatWrapping; map.repeat.set(3, 1); map.offset.set(-1, 0); } }
  textures.set(name, map); return map;
}

// The classroom as the child is asked to describe it: a cat under one desk, books on the bookshelf.
export function furnish(group, id) {
  const add = (prop, x, z) => { const g = new THREE.Group(); PROPS[prop](g); g.position.set(x, 0, z); group.add(g); return g; };
  if (id === 'describe') { add('desk', -0.4, -2); add('desk', 1.6, -2); }
  if (id !== 'cat') return;
  add('desk', -0.1, -1.5);
  const cat = new THREE.Group(); ball(cat, 0.17, 0x8a7a6a, 0, 0.17, 0); ball(cat, 0.12, 0x8a7a6a, 0.16, 0.33, 0.06); for (const x of [0.1, 0.22]) box(cat, 0.05, 0.08, 0.03, 0x8a7a6a, x, 0.45, 0.06); for (const x of [0.12, 0.2]) ball(cat, 0.018, 0x14233f, x, 0.35, 0.175); cat.position.set(-0.1, 0, -1.4); group.add(cat);
  const shelf = add('shelf', 1.7, -2.3);
  for (let i = 0; i < 6; i++) box(shelf, 0.11, 0.34 - (i % 3) * 0.04, 0.3, [0xd9483b, 0x3577d4, 0x3f9b52][i % 3], -0.35 + i * 0.13, 1.12, 0);
}

export function buildPlace(name) {
  const spec = PLACES[name], group = new THREE.Group();
  // Three times as wide as the painting: it is mirrored at both ends, so no sky or gap shows beside it.
  const far = new THREE.Mesh(new THREE.PlaneGeometry(WALL.w * (spec.sides ? 1 : 3), WALL.h), new THREE.MeshBasicMaterial({ map: shared(spec.backdrop, !spec.sides) }));
  far.position.set(0, wallBottom(spec.backdrop) + WALL.h / 2, WALL.z); group.add(far);
  // A painting with targets is shown once: mirrored copies would look like second doors, so plain sides close the gap.
  if (name === 'street') for (const x of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.8), new THREE.MeshBasicMaterial({ map: shared('side:trees') })); side.position.set(x * (WALL.w / 2 + 4), wallBottom('street') + 2.4, WALL.z + 0.01); side.scale.x = x; group.add(side);
  }
  else if (spec.sides) for (const x of [-1, 1]) {
    const [top, bottom] = spec.sides;
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ color: top })); upper.position.set(x * (WALL.w / 2 + 4), 3.1, WALL.z + 0.01); group.add(upper);
    const lower = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.1), new THREE.MeshBasicMaterial({ color: bottom })); lower.position.set(x * (WALL.w / 2 + 4), 0.55, WALL.z + 0.01); group.add(lower);
  }
  // Above the painting: sky outdoors, a ceiling beam indoors, for screens that look higher.
  const above = new THREE.Mesh(new THREE.PlaneGeometry(WALL.w * 3, 4), new THREE.MeshBasicMaterial({ color: { street: '#86bfe8', corridor: '#f7e2ae' }[name] ?? '#8a6242' }));
  above.position.set(0, wallBottom(spec.backdrop) + WALL.h + 2, WALL.z); group.add(above);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(21, 9), new THREE.MeshLambertMaterial({ map: shared(`floor:${spec.floor}`) }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, WALL.z + 4.5); floor.receiveShadow = true; group.add(floor);
  return group;
}
export function disposePlace(group) {
  group.removeFromParent();
  group.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); if (o.material.map && ![...textures.values()].includes(o.material.map)) o.material.map.dispose(); o.material.dispose(); });
}
