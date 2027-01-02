// Okulun tek katı: koridor, sınıf, yemekhane. Bütün eşyalar kodla; ahşap, bahçe manzarası ve çocuk resimleri ImageGen dokusu.
// Eksenler: x sağ, z kameraya doğru. Koridor z 0..5, odalar z -9..0.
import * as THREE from './assets/three/three.module.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';

export const BOUNDS = { x0: -12.7, x1: 12.7, z0: -8.75, z1: 4.6 };

// ——— yuvarlatılmış kutu ———
export function rbox(w, h, d, r = 0.05) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const g = new THREE.BoxGeometry(2, 2, 2, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal;
  const map = (v, half) => { const a = Math.abs(v), s = Math.sign(v); return s * (a > 0.9 ? half : half - r); };
  const v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(map(p.getX(i), w / 2), map(p.getY(i), h / 2), map(p.getZ(i), d / 2));
    c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)));
    const o = v.sub(c).normalize();
    p.setXYZ(i, c.x + o.x * r, c.y + o.y * r, c.z + o.z * r); n.setXYZ(i, o.x, o.y, o.z);
  }
  return g;
}

// ——— köşe renkli tek parça: az çizim çağrısı ———
export class Batch {
  constructor() { this.list = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone());
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.list.push(g); return this;
  }
  box(x, y, z, w, h, d, color, r = 0.04, ry = 0) { return this.add(rbox(w, h, d, r), color, x, y, z, 0, ry, 0); }
  cyl(x, y, z, rt, rb, h, color, seg = 20) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y, z); }
  ball(x, y, z, r, color, sx = 1, sy = 1, sz = 1, seg = 12) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(8, seg - 4)), color, x, y, z, 0, 0, 0, sx, sy, sz); }
  mesh(mat = stdMat(), cast = true, receive = true) {
    const m = new THREE.Mesh(mergeGeometries(this.list, false), mat);
    this.list.forEach((g) => g.dispose()); this.list = [];
    m.castShadow = cast; m.receiveShadow = receive; return m;
  }
}
let _std = null;
export const stdMat = () => _std || (_std = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }));

function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t;
}
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const tiles = (a, b, grout, rx, ry) => canvasTex(256, 256, (c, S) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 128, j * 128, 128, 128);
    for (let k = 0; k < 140; k++) { c.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(120,90,70,.14)'; c.fillRect(i * 128 + rnd() * 124, j * 128 + rnd() * 124, 2 + rnd() * 3, 2 + rnd() * 3); }
    c.strokeStyle = grout; c.lineWidth = 3; c.strokeRect(i * 128 + 1, j * 128 + 1, 126, 126);
  }
}, rx, ry);

export function signTex(text, bg, fg, w = 512, h = 128) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 34); c.fill();
    c.strokeStyle = '#fff8e8'; c.lineWidth = 7; c.stroke();
    c.fillStyle = fg; c.font = `800 ${Math.round(h * 0.5)}px Atkinson, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 4);
  });
}
const plane = (w, h, tex, x, y, z, opt = {}) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), opt.basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: !!opt.transparent, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: opt.rough ?? 0.75, transparent: !!opt.transparent }));
  m.position.set(x, y, z); if (opt.flat) m.rotation.x = -Math.PI / 2; m.receiveShadow = !!opt.receive; return m;
};

export function buildSchool(scene, tex) {
  const colliders = [], things = {}, fades = [];
  const solid = (x, z, w, d) => colliders.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  const world = new Batch();
  const add = (o) => { scene.add(o); return o; };
  // eşya: kendi parçası (örtme olursa saydamlaşır, görünürlük ölçülür)
  const thing = (id, x, z, build, opt = {}) => {
    const b = new Batch(), g = new THREE.Group(); build(b);
    const mat = stdMat().clone(); const m = b.mesh(mat); g.add(m); g.position.set(x, 0, z); add(g);
    things[id] = { group: g, mat, x, z, h: opt.h || 1 };
    if (opt.fade !== false) fades.push(things[id]);
    return g;
  };

  // ——— zeminler ———
  tex.plank.wrapS = tex.plank.wrapT = THREE.RepeatWrapping; tex.plank.repeat.set(4.2, 3);
  add(plane(13, 9, tex.plank, -6.5, 0, -4.5, { flat: true, receive: true, rough: 0.62 }));
  add(plane(13, 9, tiles('#f6c98a', '#fbe2b8', '#e0a970', 6.5, 4.5), 6.5, 0, -4.5, { flat: true, receive: true, rough: 0.5 }));
  add(plane(26, 5, tiles('#a8d8cc', '#f4efe2', '#8fbfb2', 13, 2.5), 0, 0, 2.5, { flat: true, receive: true, rough: 0.45 }));
  // bahçe şeridi (önde)
  world.box(0, -0.12, 8.2, 34, 0.2, 6, '#8fcf5c', 0.02);
  for (let i = 0; i < 70; i++) { const x = -15 + rnd() * 30, z = 5.7 + rnd() * 3.5; world.add(new THREE.OctahedronGeometry(0.07 + rnd() * 0.05, 1), ['#ff7aa2', '#ffd23f', '#ffffff', '#b884ff'][i % 4], x, 0.05, z); }
  for (let x = -12; x <= 12; x += 3) { world.box(x, 0.17, 5.18, 2.4, 0.34, 0.34, '#d98a54', 0.07); for (let k = -4; k <= 4; k++) world.add(new THREE.IcosahedronGeometry(0.17, 1), k % 2 ? '#4fae45' : '#66c04f', x + k * 0.25, 0.44, 5.18); }

  // ——— duvarlar ———
  const wallH = 3.0;
  const backWall = (x0, x1, up, low) => { const w = x1 - x0, x = (x0 + x1) / 2; world.box(x, wallH / 2, -9.15, w, wallH, 0.3, up, 0.01); world.box(x, 0.5, -8.97, w, 1.0, 0.1, low, 0.03); world.box(x, 1.03, -8.95, w, 0.08, 0.14, '#fff6e4', 0.02); };
  backWall(-13, 0, '#bfe4f2', '#6fb7d6'); backWall(0, 13, '#ffe6a8', '#f5a95c');
  for (const s of [-1, 1]) { world.box(s * 13.15, wallH / 2, -4.5, 0.3, wallH, 9.3, s < 0 ? '#a9d8ea' : '#ffd98f', 0.02); world.box(s * 13.15, wallH / 2, 2.5, 0.3, wallH, 5, '#f7e3c2', 0.02); }
  world.box(0, 0.6, -4.9, 0.25, 1.2, 8.2, '#c79061', 0.05); world.box(0, 1.25, -4.9, 0.34, 0.1, 8.3, '#f0d2a4', 0.03); solid(0, -4.9, 0.25, 8.2);
  for (let z = -8.2; z < -1.4; z += 1.1) { world.cyl(0, 1.44, z, 0.13, 0.1, 0.26, '#e4713f', 12); world.ball(0, 1.68, z, 0.19, '#53b04a', 1, 1.1, 1, 10); }

  // pencereler (bahçe manzarası)
  const windowAt = (x, w = 2.3, u = 0) => {
    const t = tex.yard.clone(); t.needsUpdate = true; t.repeat.set(0.38, 0.72); t.offset.set(u, 0.14);
    add(plane(w, 1.35, t, x, 1.95, -8.985, { basic: true }));
    for (const dx of [-w / 2, 0, w / 2]) world.box(x + dx, 1.95, -8.95, 0.09, 1.45, 0.08, '#ffffff', 0.02);
    for (const y of [1.25, 2.0, 2.66]) world.box(x, y, -8.95, w + 0.12, 0.09, 0.09, '#ffffff', 0.02);
    world.box(x, 1.2, -8.88, w + 0.3, 0.07, 0.24, '#fff3dc', 0.02);
    for (const s of [-1, 1]) world.box(x + s * (w / 2 + 0.17), 1.98, -8.9, 0.22, 1.5, 0.1, '#ff8a70', 0.09);
  };
  windowAt(-6.4, 2.2, 0.05); windowAt(-2.2, 2.2, 0.5); windowAt(2.6, 2.0, 0.3); windowAt(5.2, 1.8, 0.6);
  // karatahta
  world.box(-9.6, 1.78, -8.95, 3.4, 1.5, 0.08, '#a9713f', 0.03); world.box(-9.6, 1.78, -8.9, 3.2, 1.32, 0.05, '#2f6b52', 0.01);
  add(plane(2.9, 1.1, canvasTex(512, 192, (c) => { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.fillStyle = '#fff'; c.font = '700 46px Atkinson, sans-serif'; c.fillText('Our class cat: Pamuk', 30, 60); c.beginPath(); c.arc(120, 135, 34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(92, 115); c.lineTo(88, 80); c.lineTo(112, 103); c.moveTo(148, 115); c.lineTo(152, 80); c.lineTo(128, 103); c.stroke(); c.fillRect(106, 127, 6, 8); c.fillRect(128, 127, 6, 8); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(300 + i * 60, 150); c.quadraticCurveTo(320 + i * 60, 100, 340 + i * 60, 150); c.stroke(); } }), -9.6, 1.8, -8.86, { transparent: true }));
  // çocuk resimleri
  const pic = (x, y, z, i, s = 0.7, ry = 0) => {
    const t = tex.art.clone(); t.needsUpdate = true; t.repeat.set(0.5, 0.5); t.offset.set((i % 2) * 0.5, i < 2 ? 0.5 : 0);
    const m = plane(s, s, t, x, y, z); m.rotation.y = ry; return m;
  };
  [[-11.9, 2.05, 0], [-4.35, 2.1, 1], [-0.75, 2.1, 2]].forEach(([x, y, i]) => { world.box(x, y, -8.97, 0.82, 0.82, 0.05, '#fff6e4', 0.02); add(pic(x, y, -8.93, i)); });
  [[-12.97, 1.9, -5.5, 3, Math.PI / 2], [-12.97, 1.9, -3.2, 0, Math.PI / 2], [12.97, 1.9, -5.0, 2, -Math.PI / 2]].forEach(([x, y, z, i, ry]) => add(pic(x, y, z, i, 0.9, ry)));
  // mutfak arkası: raflar, tencere, menü
  for (const y of [1.75, 2.35]) { world.box(9.2, y, -8.85, 4.6, 0.08, 0.32, '#a9713f', 0.02); for (let i = 0; i < 9; i++) { const x = 7.2 + i * 0.5; if (i % 3 === 0) { world.cyl(x, y + 0.17, -8.85, 0.16, 0.16, 0.26, '#d9dde3', 14); world.cyl(x, y + 0.31, -8.85, 0.17, 0.17, 0.03, '#9aa3ae', 14); } else if (i % 3 === 1) { world.cyl(x, y + 0.16, -8.85, 0.09, 0.09, 0.24, '#ff8a3c', 12); world.cyl(x, y + 0.3, -8.85, 0.095, 0.095, 0.05, '#4fae45', 12); } else for (let k = 0; k < 3; k++) world.cyl(x, y + 0.06 + k * 0.05, -8.85, 0.17, 0.13, 0.04, '#ffffff', 16); } }
  const sign = (text, bg, x, y, z, w, h, fg = '#fff') => add(plane(w, h, signTex(text, bg, fg, 512, Math.round((512 * h) / w)), x, y, z, { transparent: true }));
  sign('CANTEEN', '#e4633a', 9.2, 2.82, -8.9, 2.0, 0.34);

  // ——— koridor–oda duvarı (içeri girince iner) ———
  const front = [new THREE.Group(), new THREE.Group()];
  front.forEach((grp, side) => {
    const b = new Batch(), door = side ? 3 : -3, x0 = side ? 0 : -13, x1 = side ? 13 : 0, col = side ? '#ffd27a' : '#8fd0e6';
    const piece = (a, c) => { const w = c - a, x = (a + c) / 2; b.box(x, 1.35, 0, w, 2.7, 0.22, '#fbeed2', 0.02); b.box(x, 0.5, 0.06, w, 1.0, 0.14, col, 0.03); b.box(x, 2.72, 0, w, 0.1, 0.3, '#c79061', 0.02); };
    piece(x0, door - 1.15); piece(door + 1.15, x1);
    for (const s of [-1, 1]) b.box(door + s * 1.15, 1.3, 0.04, 0.18, 2.6, 0.3, '#a9713f', 0.04);
    b.box(door, 2.62, 0.04, 2.5, 0.2, 0.3, '#a9713f', 0.05);
    // pano, saat, askılık ve çantalar: koridor duvarı boş kalmasın
    const cx = side ? 0.95 : -6.7;
    b.box(cx, 1.62, 0.15, 1.7, 0.95, 0.06, '#c79061', 0.02); b.box(cx, 1.62, 0.18, 1.55, 0.8, 0.03, '#e9c48f', 0.005);
    ['#ffffff', '#ff9fb8', '#9ed8f0', '#ffe27a', '#b8e89a'].forEach((col, i) => { b.box(cx - 0.55 + i * 0.27, 1.62 + (i % 2 ? 0.14 : -0.12), 0.2, 0.23, 0.3, 0.012, col, 0.004); b.ball(cx - 0.55 + i * 0.27, 1.74 + (i % 2 ? 0.14 : -0.12), 0.22, 0.025, '#d9342b'); });
    if (!side) { b.box(-5.2, 1.4, 0.16, 1.5, 0.09, 0.08, '#a9713f', 0.02); ['#e8486b', '#3f7be0', '#4fae45'].forEach((col, i) => { const x = -5.68 + i * 0.48; b.box(x, 1.08, 0.24, 0.34, 0.42, 0.2, col, 0.09); b.box(x, 0.98, 0.35, 0.22, 0.16, 0.06, '#fff6e4', 0.025); b.box(x, 1.34, 0.2, 0.1, 0.12, 0.05, col, 0.02); }); }
    b.add(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 28), '#2d3f63', side ? 5.2 : -1.2, 1.95, 0.16, Math.PI / 2, 0, 0); b.add(new THREE.CylinderGeometry(0.23, 0.23, 0.08, 28), '#fffaf0', side ? 5.2 : -1.2, 1.95, 0.17, Math.PI / 2, 0, 0);
    b.box(side ? 5.2 : -1.2, 2.02, 0.22, 0.03, 0.15, 0.015, '#2d3f63', 0.004); b.box(side ? 5.26 : -1.14, 1.95, 0.22, 0.12, 0.03, 0.015, '#2d3f63', 0.004);
    grp.add(b.mesh());
    const s = plane(1.9, 0.42, signTex(side ? 'CANTEEN' : 'CLASSROOM', side ? '#e4633a' : '#2f7fb5', '#fff', 512, 113), door, 2.28, 0.22, { transparent: true }); grp.add(s);
    for (const [x, i] of side ? [[11.7, 1], [9.7, 3]] : [[-11.6, 2], [-7.9, 0]]) grp.add(pic(x, 1.75, 0.13, i, 0.8));
    add(grp);
    // çarpışma: kapı boşluğu dışında duvar
    colliders.push({ x0, x1: door - 1.1, z0: -0.13, z1: 0.13 }, { x0: door + 1.1, x1, z0: -0.13, z1: 0.13 });
  });

  // ——— saklanma eşyaları ———
  const legs = (b, w, d, h, color) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(sx * (w / 2 - 0.09), h / 2, sz * (d / 2 - 0.09), 0.045, 0.035, h, color, 10); };
  thing('desk', -9.5, -7.0, (b) => {
    b.box(0, 0.82, 0, 2.1, 0.1, 1.0, '#c98a4b', 0.04); legs(b, 2.1, 1.0, 0.78, '#8a5a30'); b.box(0.72, 0.62, 0, 0.5, 0.3, 0.8, '#b0743c', 0.05); b.ball(0.72, 0.62, 0.43, 0.045, '#ffe08a');
    b.ball(-0.72, 1.0, 0, 0.14, '#d9342b', 1, 0.95, 1); b.cyl(-0.72, 1.14, 0, 0.012, 0.012, 0.08, '#5a3a1f', 8); b.ball(-0.66, 1.15, 0, 0.045, '#4fae45', 1.5, 0.4, 0.8, 8);
    b.ball(0.5, 1.13, -0.1, 0.22, '#3f8fd8'); b.ball(0.55, 1.17, -0.02, 0.15, '#5cc46a', 1, 1, 1.05); b.cyl(0.5, 0.9, -0.1, 0.12, 0.15, 0.05, '#6a4a2a', 14);
    b.box(-0.1, 0.89, 0.1, 0.44, 0.05, 0.32, '#e8486b', 0.015, 0.2); b.box(-0.08, 0.94, 0.08, 0.4, 0.05, 0.3, '#3f7be0', 0.015, -0.1);
  }, { h: 1.3 }); solid(-9.5, -7.0, 2.1, 1.0);
  thing('sofa', -4.1, -7.2, (b) => {
    b.box(0, 0.68, 0.04, 2.2, 0.28, 0.9, '#d9342b', 0.11); b.box(0, 1.03, -0.33, 2.2, 0.72, 0.28, '#d9342b', 0.13);
    for (const s of [-1, 1]) b.box(s * 1.17, 0.86, 0, 0.28, 0.5, 1.0, '#c22d26', 0.12);
    for (const s of [-1, 1]) for (const z of [-0.38, 0.4]) b.cyl(s * 1.15, 0.31, z, 0.05, 0.035, 0.62, '#6a4226', 10);
    b.box(-0.55, 0.94, -0.08, 0.5, 0.36, 0.16, '#ffd23f', 0.08); b.box(0.55, 0.94, -0.08, 0.5, 0.36, 0.16, '#5bbcd6', 0.08);
  }, { h: 1.4 }); solid(-4.1, -7.2, 2.6, 1.0);
  const boxThing = (id, x, z, col, dark) => { thing(id, x, z, (b) => {
    b.box(0, 0.04, 0, 1.0, 0.08, 0.9, dark, 0.02); for (const s of [-1, 1]) { b.box(s * 0.47, 0.3, 0, 0.08, 0.56, 0.9, col, 0.02); b.box(0, 0.3, s * 0.42, 1.0, 0.56, 0.08, col, 0.02); }
    for (const s of [-1, 1]) { b.add(rbox(0.36, 0.05, 0.9, 0.02), col, s * 0.64, 0.57, 0, 0, 0, -s * 0.42); }
    b.box(0, 0.3, 0.466, 0.42, 0.22, 0.01, '#fff6e4', 0.004);
  }, { h: 0.7 }); solid(x, z, 1.15, 0.95); };
  boxThing('redbox', -11.3, -3.1, '#e0463c', '#a92e28'); boxThing('bluebox', -6.5, -3.0, '#3f7be0', '#2a55a8');
  thing('shelf', -1.8, -4.9, (b) => {
    b.box(0, 0.7, -0.2, 1.8, 1.4, 0.07, '#b0743c', 0.02); for (const s of [-1, 1]) b.box(s * 0.9, 0.7, 0, 0.09, 1.4, 0.46, '#c98a4b', 0.03);
    for (const y of [0.06, 0.52, 0.96, 1.4]) b.box(0, y, 0, 1.86, 0.08, 0.48, '#c98a4b', 0.025);
    const cols = ['#e8486b', '#3f7be0', '#ffd23f', '#4fae45', '#8a5fd0', '#ff8a3c'];
    for (const y of [0.1, 0.56, 1.0]) { let x = -0.82; let i = Math.floor(y * 7); while (x < 0.72) { const w = 0.08 + rnd() * 0.07, h = 0.24 + rnd() * 0.12; b.box(x + w / 2, y + h / 2, 0.02, w - 0.012, h, 0.3, cols[i++ % 6], 0.012); x += w; } }
  }, { h: 1.5 }); solid(-1.8, -4.9, 1.9, 0.5);
  const bench = (id, x, col) => { thing(id, x, 0.62, (b) => {
    b.box(0, 0.7, 0.02, 2.0, 0.13, 0.62, col, 0.05); b.box(0, 1.08, -0.25, 2.0, 0.3, 0.09, col, 0.04);
    for (const s of [-1, 1]) { b.box(s * 0.92, 0.33, 0.24, 0.09, 0.66, 0.09, '#54606e', 0.03); b.box(s * 0.92, 0.6, -0.24, 0.09, 1.2, 0.09, '#54606e', 0.03); }
  }, { h: 1.2, fade: false }); solid(x, 0.55, 2.0, 0.6); };
  bench('bluebench', -9.4, '#3f7be0'); bench('greenbench', 9.6, '#37ad62');
  thing('plant', -6.2, 1.45, (b) => {
    b.cyl(0, 0.3, 0, 0.42, 0.3, 0.6, '#e4713f', 22); b.cyl(0, 0.6, 0, 0.46, 0.46, 0.09, '#c95a2c', 22);
    for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.12 + (i % 5) * 0.085, y = 0.72 + (i % 7) * 0.13; b.ball(Math.cos(a) * r, y, Math.sin(a) * r * 0.75, 0.2 - (i % 7) * 0.008, ['#2f8f46', '#41a851', '#58bd55'][i % 3], 1, 0.62, 1.2, 10); }
  }, { h: 1.7 }); solid(-6.2, 1.45, 0.85, 0.75);
  thing('locker', 6.4, 0.42, (b) => {
    b.box(0, 0.9, -0.2, 2.1, 1.8, 0.08, '#d79a12', 0.02); b.box(0, 1.82, 0.02, 2.16, 0.08, 0.56, '#d79a12', 0.02); b.box(0, 0.04, 0.02, 2.16, 0.08, 0.56, '#d79a12', 0.02);
    for (const x of [-1.05, -0.35, 0.35, 1.05]) b.box(x, 0.9, 0.02, 0.07, 1.8, 0.52, '#e8aa1c', 0.02);
    for (const x of [-0.7, 0.7]) { b.box(x, 0.93, 0.27, 0.64, 1.7, 0.05, '#ffc72e', 0.025); for (let i = 0; i < 3; i++) b.box(x, 1.5 - i * 0.09, 0.3, 0.34, 0.035, 0.015, '#b98008', 0.005); b.box(x + 0.22, 0.95, 0.31, 0.05, 0.18, 0.03, '#6b5a3a', 0.012); }
    b.box(0, 1.0, 0.02, 0.64, 0.06, 0.48, '#e8aa1c', 0.015); b.box(0, 1.35, 0.0, 0.3, 0.3, 0.2, '#e8486b', 0.1);
    b.add(rbox(0.64, 1.7, 0.05, 0.02), '#ffc72e', 0.56, 0.93, 0.5, 0, 1.85, 0);   // açık kapak
  }, { h: 1.9 }); solid(6.4, 0.42, 2.2, 0.6);
  thing('counter', 8.6, -6.65, (b) => {
    b.box(0, 0.46, 0, 5.2, 0.92, 0.78, '#e4633a', 0.06); b.box(0, 0.95, 0, 5.36, 0.09, 0.92, '#fff3dc', 0.035);
    for (let x = -2.2; x <= 2.2; x += 1.1) b.box(x, 0.46, 0.4, 0.9, 0.62, 0.03, '#ffb054', 0.012);
    b.box(0, 0.8, 0.5, 5.36, 0.05, 0.22, '#c9d2dc', 0.02);
  }, { h: 1.0, fade: false }); solid(8.6, -6.65, 5.3, 0.9);
  thing('fridge', 1.75, -6.6, (b) => {
    b.box(0, 0.95, 0, 1.0, 1.9, 0.72, '#6fd0b0', 0.16); b.box(0, 1.33, 0.37, 0.94, 0.03, 0.02, '#3f9c82', 0.005);
    b.box(-0.33, 1.6, 0.4, 0.07, 0.34, 0.07, '#f4f4f0', 0.025); b.box(-0.33, 0.9, 0.4, 0.07, 0.55, 0.07, '#f4f4f0', 0.025);
    b.box(0.16, 1.62, 0.37, 0.18, 0.18, 0.015, '#ffd23f', 0.005); b.box(0.2, 1.0, 0.37, 0.24, 0.18, 0.015, '#ff7aa2', 0.005);
  }, { h: 1.95 }); solid(1.75, -6.6, 1.05, 0.75);
  thing('crate', 2.3, -2.3, (b) => {
    b.box(0, 0.05, 0, 1.0, 0.1, 0.9, '#8a5a30', 0.02);
    for (const y of [0.17, 0.36, 0.53]) for (const s of [-1, 1]) { b.box(s * 0.47, y, 0, 0.07, 0.13, 0.9, '#c98a4b', 0.02); b.box(0, y, s * 0.42, 1.0, 0.13, 0.07, '#c98a4b', 0.02); }
    for (let i = 0; i < 9; i++) b.ball(-0.28 + (i % 3) * 0.27, 0.22, -0.22 + Math.floor(i / 3) * 0.22, 0.14, i % 2 ? '#ff9a2e' : '#d9342b');
  }, { h: 0.65 }); solid(2.3, -2.3, 1.05, 0.95);
  thing('table', 11.2, -3.1, (b) => {
    b.cyl(0, 0.82, 0, 0.92, 0.92, 0.09, '#5bbcd6', 32); b.cyl(0, 0.76, 0, 0.86, 0.8, 0.05, '#3f9cb5', 32); b.cyl(0, 0.39, 0, 0.075, 0.075, 0.74, '#54606e', 12); b.cyl(0, 0.04, 0, 0.42, 0.46, 0.07, '#54606e', 24);
    b.cyl(0.2, 0.96, -0.1, 0.07, 0.09, 0.2, '#ffffff', 14); for (let i = 0; i < 5; i++) b.ball(0.2 + Math.cos(i * 1.3) * 0.09, 1.13, -0.1 + Math.sin(i * 1.3) * 0.09, 0.055, ['#ff7aa2', '#ffd23f'][i % 2], 1, 1, 1, 8);
  }, { h: 1.2, fade: false }); solid(11.2, -3.1, 0.7, 0.7);

  // ——— süs sıralar (sınıf) ———
  const pupilDesk = (x, z, col) => { world.box(x, 0.72, z, 1.05, 0.08, 0.62, '#e2b176', 0.03); for (const sx of [-1, 1]) for (const sz of [-1, 1]) world.cyl(x + sx * 0.45, 0.35, z + sz * 0.23, 0.03, 0.03, 0.7, '#8b96a5', 8); world.box(x, 0.43, z - 0.62, 0.5, 0.07, 0.46, col, 0.03); world.box(x, 0.78, z - 0.86, 0.5, 0.42, 0.06, col, 0.03); for (const sx of [-1, 1]) for (const sz of [-0.8, -0.44]) world.cyl(x + sx * 0.2, 0.21, z + sz, 0.022, 0.022, 0.42, '#8b96a5', 8); solid(x, z - 0.3, 1.1, 1.2); };
  pupilDesk(-9.6, -3.2, '#ff8a3c'); pupilDesk(-8.2, -3.2, '#8a5fd0'); pupilDesk(-4.2, -3.4, '#4fae45');
  world.box(-9.7, 0.79, -3.25, 0.34, 0.03, 0.25, '#ffffff', 0.008, 0.25); world.box(-8.1, 0.8, -3.2, 0.3, 0.05, 0.24, '#e8486b', 0.012, -0.2); world.cyl(-4.0, 0.86, -3.4, 0.07, 0.07, 0.18, '#3f7be0', 12);
  // koridor süsleri
  world.cyl(-12.3, 0.45, 2.6, 0.3, 0.26, 0.9, '#54b0d0', 16); world.cyl(-12.3, 0.93, 2.6, 0.34, 0.34, 0.08, '#ffffff', 16); solid(-12.3, 2.6, 0.6, 0.6);
  world.box(0, 0.012, 2.6, 5.0, 0.02, 1.8, '#f2a65a', 0.008); world.box(0, 0.026, 2.6, 4.5, 0.012, 1.4, '#ffd98f', 0.005);
  // sınıf halısı
  world.cyl(-4.4, 0.012, -5.4, 1.5, 1.5, 0.02, '#8a5fd0', 40); world.cyl(-4.4, 0.024, -5.4, 1.15, 1.15, 0.012, '#ffd23f', 40); world.cyl(-4.4, 0.032, -5.4, 0.75, 0.75, 0.008, '#5bbcd6', 40);
  add(world.mesh(stdMat(), true, true));

  // Yemek masaları (kantin oyunu): sandalye arkada, masa önde; arkadaş kameraya bakar.
  const seats = [[3.7, -4.5], [6.1, -2.7], [8.5, -4.4], [10.0, -1.9]].map(([x, z]) => ({ x, z }));
  const t = new Batch();
  seats.forEach((s, i) => {
    const col = ['#ff7a59', '#4fae45', '#8a5fd0', '#3f7be0'][i];
    t.box(s.x, 0.46, s.z - 0.04, 0.5, 0.08, 0.46, col, 0.035); t.box(s.x, 0.82, s.z - 0.28, 0.5, 0.45, 0.07, col, 0.035);
    for (const sx of [-1, 1]) for (const sz of [-0.22, 0.14]) t.cyl(s.x + sx * 0.2, 0.22, s.z + sz, 0.025, 0.025, 0.44, '#7b8494', 8);
    t.box(s.x, 0.7, s.z + 0.62, 1.2, 0.07, 0.68, '#fff3dc', 0.03); t.box(s.x, 0.66, s.z + 0.62, 1.22, 0.04, 0.7, col, 0.015);
    for (const sx of [-1, 1]) for (const sz of [0.38, 0.86]) t.cyl(s.x + sx * 0.52, 0.33, s.z + sz, 0.03, 0.03, 0.66, '#7b8494', 8);
    solid(s.x, s.z + 0.28, 1.25, 1.2);
  });
  add(t.mesh());

  // kutu, dolap, masa ...: her saklanma yeri için bakış noktası ve kedinin yeri
  const S = (thingId, ax, az, cx, cy, cz, yaw = 0, sc = 1) => ({ thing: thingId, approach: [ax, az], cat: [cx, cy, cz], yaw, scale: sc });
  const spots = {
    desk_under: S('desk', -9.6, -5.85, -9.65, 0, -6.85), desk_behind: S('desk', -9.5, -8.15, -9.0, 0, -7.9, 0.2),
    sofa_under: S('sofa', -4.1, -5.95, -4.1, 0, -6.95, 0, 0.82), sofa_behind: S('sofa', -4.1, -8.35, -2.84, 0, -8.15, -0.2),
    redbox_in: S('redbox', -11.3, -1.95, -11.3, 0.22, -3.05), redbox_behind: S('redbox', -11.3, -4.15, -11.0, 0, -3.95, 0.3),
    bluebox_in: S('bluebox', -6.5, -1.85, -6.5, 0.22, -2.95), bluebox_behind: S('bluebox', -6.5, -4.05, -6.2, 0, -3.85, 0.3),
    shelf_behind: S('shelf', -1.8, -5.85, -0.72, 0, -5.55, -0.3),
    bluebench_under: S('bluebench', -9.4, 1.65, -9.45, 0, 0.7, 0, 0.9), greenbench_under: S('greenbench', 9.6, 1.65, 9.5, 0, 0.7, 0, 0.9),
    plant_behind: S('plant', -6.2, 0.55, -5.52, 0, 0.66, 0.2),
    locker_in: S('locker', 6.4, 1.6, 6.4, 0.08, 0.6, 0, 0.9),
    counter_behind: S('counter', 5.5, -7.8, 6.9, 0, -7.75, -0.4),
    crate_in: S('crate', 2.3, -1.15, 2.3, 0.3, -2.25), crate_behind: S('crate', 2.3, -3.35, 2.65, 0, -3.1, -0.3),
    table_under: S('table', 11.2, -1.75, 11.25, 0, -2.95),
    fridge_behind: S('fridge', 1.75, -7.75, 2.4, 0, -7.35, 0.4),
  };

  let low = [0, 0];
  function update(dt, p, cam) {
    // koridordan odaya girince ara duvar iner
    const want = p.z < 0.45 ? 1 : 0;
    front.forEach((g, i) => { low[i] += (want - low[i]) * (1 - Math.exp(-7 * dt)); g.scale.y = 1 - low[i] * 0.87; g.children.forEach((c, k) => { if (k) c.visible = low[i] < 0.4; }); });
    // çocuğu örten eşya saydamlaşır
    for (const f of fades) {
      const behind = f.z > p.z + 0.15 && f.z - p.z < 2.0 && Math.abs(f.x - p.x) < 1.25 && f.h > 0.9;
      const o = behind ? 0.32 : 1;
      if (Math.abs(f.mat.opacity - o) > 0.01) { f.mat.transparent = true; f.mat.opacity += (o - f.mat.opacity) * (1 - Math.exp(-10 * dt)); if (f.mat.opacity > 0.98) { f.mat.opacity = 1; f.mat.transparent = false; } f.mat.needsUpdate = false; }
    }
  }
  return { colliders, spots, seats, things, update, front };
}

// ——— yiyecekler (her biri adsız da tanınır) ———
export function foodMesh(id) {
  const b = new Batch();
  if (id === 'sandwich') {
    const tri = (h, col, y, s = 1) => { const g = new THREE.CylinderGeometry(0.17 * s, 0.17 * s, h, 3); b.add(g, col, 0, y, 0); };
    tri(0.045, '#e2a95a', 0.022); tri(0.022, '#5cb848', 0.056, 1.07); tri(0.022, '#ff6a4d', 0.078, 1.03); tri(0.022, '#ffd23f', 0.1, 1.06); tri(0.045, '#eeb866', 0.134);
  } else if (id === 'apple') {
    b.ball(-0.028, 0.105, 0, 0.095, '#d9342b', 1, 1.08, 1); b.ball(0.028, 0.105, 0, 0.095, '#d9342b', 1, 1.08, 1); b.cyl(0, 0.22, 0, 0.009, 0.009, 0.06, '#5a3a1f', 8); b.ball(0.045, 0.225, 0, 0.032, '#4fae45', 1.6, 0.35, 0.9, 8);
  } else if (id === 'banana') {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { const u = i / 10, a = -1.1 + 2.2 * u, r = 0.035 * (0.55 + 0.45 * Math.sin(Math.PI * (0.1 + u * 0.8))); b.ball(Math.sin(a) * 0.17, 0.045 + (1 - Math.cos(a)) * 0.15 + k * 0.01, -0.035 + k * 0.07, r * 1.15, i === 0 || i === 10 ? '#6a4a1f' : '#ffd52e', 1, 1, 1, 10); }
  } else if (id === 'juice') {
    b.cyl(0, 0.12, 0, 0.085, 0.068, 0.23, '#ff9a1f', 20); b.cyl(0, 0.238, 0, 0.09, 0.09, 0.012, '#ffd9a0', 20); b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), '#3f7be0', 0.035, 0.3, 0, 0, 0, -0.35);
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 20), '#ff8a00', -0.085, 0.24, 0, 0, 0, 1.1); b.add(new THREE.CylinderGeometry(0.047, 0.047, 0.022, 20), '#ffc04d', -0.083, 0.241, 0, 0, 0, 1.1);
  } else if (id === 'milk') {
    b.box(0, 0.12, 0, 0.14, 0.24, 0.14, '#ffffff', 0.012); b.add(new THREE.CylinderGeometry(0.0, 0.1, 0.07, 4), '#f1f4fb', 0, 0.275, 0, 0, Math.PI / 4, 0); b.box(0, 0.31, 0, 0.14, 0.025, 0.02, '#3f7be0', 0.006);
    b.box(0, 0.09, 0.072, 0.11, 0.1, 0.006, '#3f7be0', 0.002); b.ball(-0.015, 0.09, 0.078, 0.022, '#ffffff', 1.2, 1, 0.3, 8); b.ball(0.02, 0.1, 0.078, 0.012, '#ffffff', 1, 1, 0.3, 8);
  } else if (id === 'water') {
    b.cyl(0, 0.11, 0, 0.066, 0.066, 0.2, '#8fd3f4', 20); b.add(new THREE.CylinderGeometry(0.03, 0.066, 0.07, 20), '#a9e0fa', 0, 0.245, 0); b.cyl(0, 0.3, 0, 0.028, 0.028, 0.045, '#1f62c8', 14); b.cyl(0, 0.11, 0, 0.069, 0.069, 0.07, '#2f7fd8', 20); b.ball(0, 0.11, 0.068, 0.022, '#ffffff', 1, 1.4, 0.25, 8);
  } else if (id === 'soup') {
    b.add(new THREE.CylinderGeometry(0.16, 0.09, 0.11, 28), '#3f9c82', 0, 0.065, 0); b.cyl(0, 0.118, 0, 0.142, 0.142, 0.01, '#f07a2a', 28); for (let i = 0; i < 6; i++) b.box(Math.cos(i) * 0.075, 0.127, Math.sin(i * 1.7) * 0.075, 0.028, 0.012, 0.028, i % 2 ? '#4fae45' : '#ffd23f', 0.004, i);
    b.add(rbox(0.05, 0.014, 0.2, 0.006), '#c9d2dc', 0.17, 0.125, 0, 0.35, 0.5, 0);
    for (const x of [-0.045, 0.05]) for (let i = 0; i < 3; i++) b.ball(x + (i % 2) * 0.022, 0.18 + i * 0.045, 0, 0.013, '#ffffff', 1, 1.8, 1, 8);
  } else {
    const wedge = (r, h, col, y) => b.add(new THREE.CylinderGeometry(r, r, h, 10, 1, false, -0.52, 1.04), col, 0, y, -0.1);
    wedge(0.25, 0.05, '#c9793a', 0.025); wedge(0.251, 0.022, '#fff3dc', 0.061); wedge(0.25, 0.05, '#c9793a', 0.097); wedge(0.256, 0.026, '#ff7aa2', 0.135); b.ball(0, 0.175, 0.075, 0.032, '#d9342b', 1, 1, 1, 10);
  }
  const m = b.mesh(stdMat(), true, false);
  return m;
}
