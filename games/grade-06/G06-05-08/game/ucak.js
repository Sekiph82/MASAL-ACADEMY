// Uçak: içeriden kargo bölümü ve kapısı, dışarıdan kancalı uçak. Bu oyun için kodla kuruldu.
import * as THREE from './assets/three/three.module.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });

function plateTexture(base, line) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  let a = 3; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) { x.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)'; x.fillRect(r() * 256, r() * 256, 1 + r() * 18, 1 + r() * 3); }
  x.strokeStyle = line; x.lineWidth = 4; x.strokeRect(6, 6, 244, 244);
  x.fillStyle = 'rgba(220,226,232,.75)'; for (const px of [20, 128, 236]) for (const py of [20, 236]) { x.beginPath(); x.arc(px, py, 4.5, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function hazard() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d');
  x.fillStyle = '#f2b21c'; x.fillRect(0, 0, 256, 32); x.fillStyle = '#23262b';
  for (let i = -32; i < 288; i += 48) { x.beginPath(); x.moveTo(i, 32); x.lineTo(i + 24, 32); x.lineTo(i + 56, 0); x.lineTo(i + 32, 0); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  return t;
}

/** Kargo bölümü: kapı +z yönünde, zemin y=0, pilot kapının eşiğinde. */
export function createBay(glowTex, crates = []) {
  const g = new THREE.Group();
  const floorTex = plateTexture('#5b646d', '#3d444c'); floorTex.repeat.set(5, 7);
  const wallTex = plateTexture('#6d6a58', '#4b493d'); wallTex.repeat.set(4, 2);
  const floor = std('#ffffff', { map: floorTex, metalness: 0.45, roughness: 0.5 }), wall = std('#ffffff', { map: wallTex, metalness: 0.2, roughness: 0.75 }),
    rib = std('#3d4046', { metalness: 0.55, roughness: 0.45 }), pipe = std('#8b8f6a', { metalness: 0.35, roughness: 0.5 }), net = std('#c98b2b', { roughness: 0.8 });
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(6.4, 0.2, 9), floor, 0, -0.1, -3.9);
  add(new THREE.BoxGeometry(6.4, 0.2, 9), wall, 0, 3.9, -3.9);
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.2, 4, 9), wall, s * 3.25, 1.9, -3.9);
    add(new THREE.BoxGeometry(0.2, 1.5, 9), wall, s * 2.85, 3.35, -3.9, 0, 0, s * 0.62);
    for (const z of [-0.5, -2.3, -4.1, -5.9]) {
      add(new THREE.BoxGeometry(0.22, 3.4, 0.2), rib, s * 3.08, 1.65, z);
      add(new THREE.BoxGeometry(0.2, 1.45, 0.2), rib, s * 2.72, 3.34, z, 0, 0, s * 0.62);
    }
    for (const [y, r] of [[2.75, 0.07], [2.52, 0.045], [0.75, 0.05]]) add(new THREE.CylinderGeometry(r, r, 8.6, 10), pipe, s * 2.92, y, -3.9, Math.PI / 2);
    add(new THREE.BoxGeometry(0.16, 0.16, 8.6), rib, s * 2.2, 0.02, -3.9);
  }
  for (const z of [-0.5, -2.3, -4.1, -5.9]) add(new THREE.BoxGeometry(6.2, 0.2, 0.2), rib, 0, 3.72, z);
  // Yuvarlatılmış kapı çerçevesi
  const shape = new THREE.Shape();
  shape.moveTo(-3.4, -0.3); shape.lineTo(3.4, -0.3); shape.lineTo(3.4, 4.1); shape.lineTo(-3.4, 4.1); shape.closePath();
  const hole = new THREE.Path(), w = 2.15, h = 3.15, r = 0.6;
  hole.moveTo(-w, 0); hole.lineTo(w, 0); hole.lineTo(w, h - r); hole.quadraticCurveTo(w, h, w - r, h); hole.lineTo(-w + r, h); hole.quadraticCurveTo(-w, h, -w, h - r); hole.closePath();
  shape.holes.push(hole);
  const frameGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 10 });
  const uv = frameGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.25, uv.getY(i) * 0.25);
  add(frameGeo, wall, 0, 0, 0.55);
  const edge = []; for (const pt of hole.getPoints(10)) edge.push(new THREE.Vector3(pt.x, pt.y, 0.5));
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true, 'catmullrom', 0.02), 180, 0.09, 8, true), rib, 0, 0, 0);
  // Sarı-siyah eşik ve rampa
  add(new THREE.BoxGeometry(4.3, 0.06, 0.32), std('#ffffff', { map: hazard(), roughness: 0.6 }), 0, 0.02, 0.42);
  add(new THREE.BoxGeometry(4.3, 0.12, 1.1), floor, 0, -0.08, 1.15);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 10), pipe, s * 2.35, 1.9, 0.42);
  // Yeşil atlama lambaları
  const lampM = new THREE.MeshStandardMaterial({ color: '#0d3b1f', emissive: '#3dff7a', emissiveIntensity: 1.8 }), lamps = [];
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.34, 0.62, 0.14), rib, s * 2.62, 2.25, 0.42);
    for (const dy of [0.13, -0.13]) add(new THREE.BoxGeometry(0.22, 0.2, 0.05), lampM, s * 2.62, 2.25 + dy, 0.33);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#66ff99', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 }));
    glow.position.set(s * 2.6, 2.25, 0.2); glow.scale.set(1.2, 1.5, 1); g.add(glow); lamps.push(glow);
    // Yükler: hazır sandıklar, zemine kayışla bağlı.
    for (const [i, x, y, z, turn, size] of [[0, 2.35, 0, -1.35, 0.1, 0.95], [1, 2.45, 0.93, -1.4, 0.4, 0.7], [1, 2.4, 0, -2.6, -0.2, 0.85]]) {
      const src = crates[i]; if (!src) continue;
      const m = src.clone(true), box = new THREE.Box3().setFromObject(m), dim = box.getSize(new THREE.Vector3()), f = size / Math.max(dim.x, dim.y, dim.z), mid = box.getCenter(new THREE.Vector3());
      const holder = new THREE.Group(); m.scale.setScalar(f); m.position.set(-mid.x * f, -box.min.y * f, -mid.z * f); holder.add(m); holder.position.set(s * x, y, z); holder.rotation.y = turn * s; g.add(holder);
      const top = dim.y * f;
      for (const dz of [-0.2, 0.2]) {
        add(new THREE.BoxGeometry(dim.x * f + 0.06, 0.03, 0.07), net, s * x, y + top + 0.01, z + dz, 0, turn * s);
        for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.035, top + 0.05, 0.07), net, s * x + side * (dim.x * f / 2 + 0.02), y + top / 2, z + dz);
      }
    }
  }
  // Aynı malzemeli parçalar tek ağ olur: çizim sayısı düşer.
  const groups = new Map();
  for (const o of g.children.filter((c) => c.isMesh)) { if (!groups.has(o.material)) groups.set(o.material, []); groups.get(o.material).push(o); }
  for (const [mat, list] of groups) {
    if (list.length < 2) continue;
    const geos = list.map((o) => { o.updateMatrix(); const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix); geo.clearGroups(); return geo; });
    const one = new THREE.Mesh(mergeGeometries(geos), mat); one.receiveShadow = true;
    for (const o of list) g.remove(o);
    g.add(one);
  }
  const fill = new THREE.PointLight('#ffd9a8', 9, 9, 1.4); fill.position.set(0, 3.2, -2.2); g.add(fill);
  return { group: g, lamps };
}

/** Dışarıdan uçak ve altından sarkan kanca. Uçuş yönü +z. */
export function createPlane() {
  const g = new THREE.Group(), body = std('#e7e2d3', { metalness: 0.35, roughness: 0.4 }), trim = std('#c9492f', { roughness: 0.45 }), dark = std('#2a3138', { metalness: 0.5, roughness: 0.35 });
  const add = (geo, m, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const prof = [[0.01, -9], [0.7, -8.2], [1.5, -5], [1.9, -1], [1.9, 4], [1.6, 6.4], [0.9, 7.6], [0.01, 8.1]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(prof, 24), body, 0, 0, 0).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(1.93, 1.93, 0.7, 24, 1, true), trim, 0, 0, 2.4).rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(1.25, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), dark, 0, 0.8, 5.9).rotation.x = 0.5;
  add(new THREE.BoxGeometry(22, 0.3, 2.6), body, 0, 1.7, 0.8);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(2.4, 0.32, 2.65), trim, s * 9.8, 1.7, 0.8);
  add(new THREE.BoxGeometry(8, 0.2, 1.5), body, 0, 0.9, -8);
  add(new THREE.BoxGeometry(0.22, 3, 1.8), trim, 0, 2.2, -8.2);
  const props = [];
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.55, 0.65, 2.6, 16), dark, s * 4.6, 1.5, 1.6).rotation.x = Math.PI / 2;
    const p = new THREE.Group(); p.position.set(s * 4.6, 1.5, 3.05); g.add(p); props.push(p);
    for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.22, 2, 0.06), dark, 0, 0, 0, p).geometry.translate(0, 1, 0), (p.children[i].rotation.z = (i * Math.PI * 2) / 3);
    add(new THREE.SphereGeometry(0.22, 10, 8), trim, 0, 0, 0.05, p);
  }
  // Kanca: uzun halat ve parlak çengel.
  const rope = add(new THREE.CylinderGeometry(0.045, 0.045, 1, 6), dark, 0, 0, -2);
  const hook = new THREE.Group(); g.add(hook);
  add(new THREE.TorusGeometry(0.38, 0.08, 10, 24, Math.PI * 1.45), std('#f2b21c', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, hook).rotation.z = -Math.PI * 0.72;
  return {
    group: g,
    spin(time) { for (const p of props) p.rotation.z = time * 40; },
    /** len: halatın boyu (m). */
    hang(len) { rope.scale.y = len; rope.position.set(0, -1.6 - len / 2, -2); hook.position.set(0, -1.6 - len - 0.3, -2); },
  };
}
