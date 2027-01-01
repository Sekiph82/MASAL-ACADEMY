// Termal Mühendis — dünya: yamaç, kayalar, lav, raylar, köprü, sığınak, gemi ve uzak görünüm.
import * as THREE from './assets/three/three.module.js';
import { flames } from './efekt.js';
import { createBench } from './tezgah.js';
import { createSet } from './set.js';
import { SUN, HAZE, glsl, rockGeometry, rockMaterial, groundMaterial, skyDome, seaPlane, massif, mountainMaterial, lavaMaterial } from './manzara.js';
export { SUN, glsl, rockGeometry };

const D = () => window.DUNYA;

/** Körfez: iki yanda katman katman sıradağlar, ortada güneş yolu ve adalar, arkada püsküren yanardağ. */
function farWorld() {
  const g = new THREE.Group(), mat = mountainMaterial();
  const sea = seaPlane(); sea.position.y = -150; g.add(sea); g.userData.sea = sea;
  // [x, z, genişlik, derinlik, yükseklik, dönüş]
  [[-300, -300, 330, 230, 215, 0.5], [-470, -560, 520, 260, 250, 0.2], [-300, -880, 600, 300, 210, 0.05], [-760, -1150, 800, 300, 260, 0.3],
    [380, -380, 360, 240, 240, -0.55], [520, -700, 560, 280, 280, -0.25], [360, -1050, 560, 260, 190, -0.1], [820, -1250, 800, 300, 300, -0.4],
    [-620, -120, 420, 320, 250, 1.2], [660, -60, 420, 320, 280, -1.2], [20, -1650, 700, 220, 100, 0],
    [120, -620, 110, 60, 30, 0.4], [-90, -470, 60, 45, 22, -0.3], [40, -1000, 190, 80, 48, 0.1]].forEach((m, i) => {
    const o = new THREE.Mesh(massif(i * 7 + 3, m[2], m[3], m[4], i > 10 ? 40 : 110, i > 10 ? 28 : 72), mat);
    o.position.set(m[0], -150, m[1]); o.rotation.y = m[5]; g.add(o);
  });
  // Arkada püsküren yanardağ.
  const vol = new THREE.Mesh(massif(91, 900, 700, 420), mat); vol.position.set(-40, -60, 640); g.add(vol);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(24, 16, 10), new THREE.MeshBasicMaterial({ color: 0xff5a14, fog: false }));
  mouth.scale.y = 0.4; mouth.position.set(-40, 280, 640); g.add(mouth);
  return g;
}

function chunk(C, s0, s1, mat, mounds) {
  const xs = [-58, -47, -38, -31, -26];
  for (let x = -22; x <= 22.001; x += 0.8) xs.push(x);
  xs.push(26, 31, 38, 47, 58);
  const rows = [];
  for (let s = s0; s < s1 - 0.01; s += 0.8) rows.push(s);
  rows.push(s1);
  for (const e of [C.bridge?.a, C.bridge?.b, C.deck?.lip, ...(C.holes || []).flat()]) if (e !== undefined && e > s0 && e < s1) rows.push(e - 0.02, e + 0.02);
  rows.sort((a, b) => a - b);
  const n = xs.length, pos = new Float32Array(rows.length * n * 3), uv = new Float32Array(rows.length * n * 2), col = new Float32Array(rows.length * n * 3), glow = new Float32Array(rows.length * n);
  let k = 0;
  for (const s of rows) {
    const cx = D().centre(C, s);
    for (const off of xs) {
      const x = cx + off;
      let y = D().ground(C, x, s), deep = false;
      if (D().holeAt(C, s) && Math.abs(off) < D().halfWidth(C, s) + 3) { y -= 9; deep = true; }
      // Kayaların dibine rüzgârın yığdığı kül (yalnız görünüm, yolun dışında).
      for (const m of mounds) { const dx = x - m.x, dz = s - m.s; if (Math.abs(dz) < m.r && Math.abs(dx) < m.r && Math.abs(off) > D().halfWidth(C, s)) { const q = 1 - (dx * dx + dz * dz) / (m.r * m.r); if (q > 0) y += q * q * m.h; } }
      if (C.bridge && s > C.bridge.a && s < C.bridge.b) { y = -0.36 * s - 16 + (D().noise(x / 6, s / 6) - 0.5) * 2 + Math.max(0, Math.abs(off) - 24) * 0.9; deep = true; }
      if (C.deck && s > C.deck.lip) { y = -0.36 * C.deck.lip - 60; deep = true; }
      // Deniz yarında sol yan uçurumdur: setin ötesinde su görünür.
      if (C.theme === 'deniz') { const over = D().centre(C, s) - x - D().halfWidth(C, s) - 2.5; if (over > 0) y -= Math.min(20, over * 2.4); }
      // Yarık duvarında doku çizgi çizgi uzamasın: dipte doku koordinatı derinlik kadar kayar.
      pos.set([x, y, -s], k * 3); uv.set([x / 3.2, (s + (deep ? 11 : 0)) / 3.2], k * 2);
      // Lav ışığı: kıyıya yakın köşeler turuncuya boyanır.
      let g = 0;
      for (const l of C.lava) {
        if (s < l[0] - 6 || s > l[1] + 6) continue;
        const d = Math.abs(x - D().lavaX(C, l, s)) - l[3] * 0.85;
        g = Math.max(g, Math.max(0, 1 - Math.max(0, d) / 5.5) * Math.min(1, (s - l[0] + 6) / 8, (l[1] + 6 - s) / 8));
      }
      if (deep && (C.bridge || C.holeLava)) g = 0.55 + D().noise(x / 4, s / 4) * 0.5;
      glow[k] = g;
      const out = Math.max(0, Math.abs(off) - D().halfWidth(C, s));
      const rock = Math.min(1, out / 4);
      // Kara bazalt külü; kenarda bir ton açık, kahverengiye çalan kaya.
      const t = D().noise(x / 17 + 3, s / 29);
      const dim = deep && !g ? 0.3 : 1;
      col.set([(0.046 + t * 0.016 + rock * 0.012) * dim, (0.05 + t * 0.014 + rock * 0.006) * dim, (0.072 + t * 0.01) * dim], k * 3);
      k++;
    }
  }
  const idx = [];
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < n - 1; c++) {
    const a = r * n + c, b = a + 1, d = a + n, e = d + 1;
    idx.push(a, b, d, b, e, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
  g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function lavaRibbon(C, l, mat) {
  const cols = 10, pos = [], uv = [], edge = [], idx = [];
  let r = 0;
  for (let s = l[0]; s <= l[1] + 0.01; s += 0.9, r++) {
    const taper = Math.max(0.25, Math.min(1, Math.min(s - l[0], l[1] - s) / 6)), c = D().lavaX(C, l, s);
    for (let i = 0; i <= cols; i++) {
      const t = (i / cols) * 2 - 1, x = c + t * l[3] * taper * 1.12;
      pos.push(x, D().ground(C, x, s) + 0.06, -s); uv.push(x, s); edge.push(Math.abs(t) * 1.12);
    }
    if (r) for (let i = 0; i < cols; i++) { const a = (r - 1) * (cols + 1) + i, b = a + 1, d = a + cols + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.renderOrder = 1;
  return m;
}

const steel = () => new THREE.MeshStandardMaterial({ color: 0xaab4ca, metalness: 0.42, roughness: 0.36, emissive: 0x0c0e14 });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; return b; };

/** Perçinli, aşınmış çelik levha dokusu (kodla çizilir). */
let plates = null;
function plateTexture() {
  if (plates) return plates;
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#6c6f7a'; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 4; i++) { const v = 130 + rnd() * 50 | 0; g.fillStyle = `rgb(${v},${v + 3},${v + 10})`; g.fillRect(i * 128 + 3, 4, 122, 120); }
  for (let i = 0; i < 260; i++) { const x = rnd() * 512, y = rnd() * 128; g.strokeStyle = rnd() > 0.5 ? 'rgba(235,238,245,.45)' : 'rgba(40,30,34,.45)'; g.lineWidth = 0.8 + rnd() * 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 40, y + (rnd() - 0.5) * 14); g.stroke(); }
  for (let i = 0; i < 44; i++) { const x = rnd() * 512, y = rnd() * 128, r = 4 + rnd() * 16, grd = g.createRadialGradient(x, y, 0, x, y, r); grd.addColorStop(0, 'rgba(130,64,26,.7)'); grd.addColorStop(1, 'rgba(130,64,26,0)'); g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 4; i++) for (const y of [15, 113]) for (let x = 14; x <= 114; x += 25) { g.fillStyle = '#36323c'; g.beginPath(); g.arc(i * 128 + x + 1.5, y + 2.5, 7, 0, 7); g.fill(); g.fillStyle = '#dfe3ea'; g.beginPath(); g.arc(i * 128 + x, y, 5.5, 0, 7); g.fill(); }
  plates = new THREE.CanvasTexture(c); plates.colorSpace = THREE.SRGBColorSpace; plates.anisotropy = 4;
  return plates;
}

/** Birkaç kutuyu tek ağda birleştirir. */
function mergeGeometries(list) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const g of list) { const base = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(base + i); g.dispose(); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); out.setIndex(idx);
  return out;
}

/**
 * Kıpırdamayan süsler (gemi güvertesi, sığınak yeri, yol işaretleri) gereç başına tek ağda birleşir: görünüş aynı,
 * çizim çağrısı kat kat azalır. Yalnız doğrudan çocuk olan, saydam olmayan, tek parça ağlar birleştirilir.
 */
function bake(group) {
  const bins = new Map();
  for (const o of group.children) {
    const a = o.geometry?.attributes;
    if (!o.isMesh || o.isInstancedMesh || o.children.length || !o.visible || Array.isArray(o.material) || o.material.transparent || !o.geometry.index || !a.uv || !a.normal) continue;
    const key = `${o.material.uuid}|${+o.castShadow}|${+o.receiveShadow}|${o.renderOrder}`;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(o);
  }
  for (const list of bins.values()) {
    if (list.length < 2) continue;
    const first = list[0];
    const im = new THREE.Mesh(mergeGeometries(list.map((o) => { o.updateMatrix(); return o.geometry.clone().applyMatrix4(o.matrix); })), first.material);
    im.castShadow = first.castShadow; im.receiveShadow = first.receiveShadow; im.renderOrder = first.renderOrder;
    for (const o of list) { o.geometry.dispose(); group.remove(o); }
    group.add(im);
  }
  return group;
}

/** Köprü: kayaya sabit uçtan uzanan çelik kiriş. gap: bırakılan aralık (cm), heat: 0..1 genleşme oranı. */
function bridge(C) {
  const B = C.bridge, g = new THREE.Group(), L = B.b - B.a, N = 34;
  const metal = steel(), dark = new THREE.MeshStandardMaterial({ color: 0x3a3440, metalness: 0.7, roughness: 0.5 });
  const plate = plateTexture(); metal.map = plate; metal.bumpMap = plate; metal.bumpScale = 2.5; metal.color.setHex(0xaeb4c2);
  const paint = new THREE.MeshStandardMaterial({ color: 0xc9772a, metalness: 0.45, roughness: 0.45, emissive: 0x3a1204 });
  const rails = [];
  g.userData.rails = (on) => rails.forEach((o) => (o.visible = on));
  // Tabliye dilimleri tek örnekli ağdır: 34 dilim dört çizim çağrısıyla gider.
  const len0 = L / N, part = (w, h, d, x, y, rx = 0) => { const geo = new THREE.BoxGeometry(w, h, d); if (rx) geo.rotateX(rx); geo.translate(x, y, 0); return geo; };
  const side = (sx) => [part(0.12, 1.25, 0.12, sx * (B.hw + 0.16), 0.75), part(0.14, 0.12, len0, sx * (B.hw + 0.16), 1.38), part(0.09, 1.6, 0.09, sx * (B.hw + 0.16), 0.75, 0.95)];
  const slab = (list, mat) => { const geo = mergeGeometries(list), im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; g.add(im); return im; };
  const slabs = [
    slab([part(B.hw * 2, 0.22, len0 - 0.05, 0, -0.11)], metal),
    slab([-1, 1].map((sx) => part(0.28, 0.5, len0, sx * (B.hw + 0.14), 0)).concat(side(-1)), paint),
    slab([part(B.hw * 2, 0.16, 0.16, 0, -0.34)], dark),
  ];
  const near = slab(side(1), paint); slabs.push(near); rails.push(near);
  for (const s of [B.a - 0.8]) {
    for (const sx of [-1, 1]) g.add(box(1.6, 17, 1.6, dark, sx * (B.hw - 0.4), D().deckY(C, Math.max(B.a, Math.min(B.b, s))) - 8.9, -s));
    g.add(box(B.hw * 2 + 1, 0.3, 1.6, dark, 0, D().deckY(C, Math.max(B.a, Math.min(B.b, s))) - 0.3, -s));
  }
  // Sabit uç: perçinli mesnet. Serbest uç: sarı-siyah uyarı şeridi.
  const warn = new THREE.MeshStandardMaterial({ color: 0xffc531, emissive: 0x6a4a00, roughness: 0.5 });
  for (let i = -5; i <= 5; i += 2) { const w = box(0.8, 0.05, 0.9, warn, i, D().deckY(C, B.b) + 0.02, -(B.b + 0.55)); g.add(w); rails.push(w); }
  const tip = new THREE.Group();
  for (let i = -5; i <= 5; i += 2) { const w = box(0.8, 0.05, 0.6, warn, i, 0.03, 0); tip.add(w); rails.push(w); }
  g.add(tip);
  const p = new THREE.Object3D();
  g.userData.set = (gapCm, needCm, heat) => {
    const end = B.b - gapCm * 0.3 + needCm * 0.3 * heat;      // serbest ucun yeri
    const over = Math.max(0, end - B.b);                       // sığmayan boy → bükülme
    const len = (Math.min(end, B.b) - B.a) / N, mid = L / 2;
    const hump = over > 0.01 ? Math.min(3.4, 0.9 + over * 1.2) : 0;
    const yAt = (s) => D().deckY(C, s) - 0.02 + hump * Math.max(0, 1 - Math.abs(s - B.a - mid) / 7) ** 1.3;
    for (let i = 0; i < N; i++) {
      const s = B.a + len * (i + 0.5);
      p.position.set(B.x, yAt(s), -s);
      p.scale.z = len / (L / N);
      p.rotation.set(Math.atan2(yAt(s + 0.5) - yAt(s - 0.5), 1), 0, hump ? Math.sin(i * 2.1) * 0.03 * Math.max(0, 1 - Math.abs(s - B.a - mid) / 8) : 0);
      p.updateMatrix(); for (const m of slabs) m.setMatrixAt(i, p.matrix);
    }
    for (const m of slabs) m.instanceMatrix.needsUpdate = true;
    const tipS = Math.min(end, B.b) - 0.35;
    tip.position.set(B.x, D().deckY(C, tipS) + 0.01, -tipS);
  };
  g.userData.set(0, 0, 0);
  return g;
}

/** Sığınak yapısı: tezgâhın arkasında, sürüş yolunun kenarında; kapısı ve tabelasıyla. */
function shelter(C) {
  const g = new THREE.Group(), s = C.shelter + 36, x = D().centre(C, s) - 9, y = D().ground(C, x, s);
  const wall = new THREE.MeshStandardMaterial({ color: 0x4b5566, metalness: 0.5, roughness: 0.55 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x17948f, metalness: 0.3, roughness: 0.5 });
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
  g.add(box(4.4, 2.8, 5, wall, 0, 1.5, 0), box(5, 0.3, 5.6, trim, 0, 3.05, 0), box(0.1, 2.1, 1.5, new THREE.MeshBasicMaterial({ color: 0xffb35a }), 2.22, 1.1, 0.4));
  for (let i = -2; i <= 2; i++) g.add(box(0.14, 2.8, 0.14, trim, 2.25, 1.5, i * 1.25));
  g.add(box(0.12, 3.4, 0.12, wall, 1.8, 4.5, -2.4), box(0.4, 0.4, 0.4, lamp, 1.8, 6.3, -2.4));
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const q = c.getContext('2d'); q.fillStyle = '#10222a'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#ffe2a0'; q.font = '700 40px system-ui'; q.textAlign = 'center'; q.fillText('SIĞINAK', 128, 52);
  const face = new THREE.CanvasTexture(c); face.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: face })); sign.position.set(2.34, 2.35, 0); sign.rotation.y = Math.PI / 2; g.add(sign);
  g.position.set(x, y - 0.2, -s); g.rotation.y = -Math.PI / 2; g.scale.setScalar(1.5);
  return bake(g);
}

/** Varış kemeri ve raylar. */
function railMesh(C, r) {
  const g = new THREE.Group(), pts = [], metal = steel(); metal.color.setHex(0x6c7286); metal.roughness = 0.5;
  for (let s = r.s0; s <= r.s1 + 0.01; s += 2) { const x = D().centre(C, s) + r.x; pts.push(new THREE.Vector3(x, D().surface(C, x, s) + 0.68, -s)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, 0.085, 10), metal);
  tube.castShadow = true; g.add(tube);
  pts.forEach((p, i) => { if (i % 3 === 0 || i === pts.length - 1) g.add(box(0.14, 0.9, 0.14, metal, p.x, p.y - 0.45, p.z)); });
  return bake(g);
}

function ship(C) {
  const g = new THREE.Group(), K = C.deck, y = -0.36 * K.lip - K.y, len = K.b - K.a;
  const hull = new THREE.MeshStandardMaterial({ color: 0x8e2f27, roughness: 0.6, metalness: 0.3 });
  const deck = new THREE.MeshStandardMaterial({ color: 0x59606e, roughness: 0.45, metalness: 0.55 });
  const white = new THREE.MeshStandardMaterial({ color: 0xd9dee6, roughness: 0.55 });
  const light = new THREE.MeshBasicMaterial({ color: 0xffe6b0 }), green = new THREE.MeshBasicMaterial({ color: 0x5dffb0 });
  g.add(box(24, 0.6, len, deck, 0, y - 0.3, -(K.a + len / 2)));
  g.add(box(23, 20, len - 4, hull, 0, y - 10.6, -(K.a + len / 2)));
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 11.6, 14, 4, 1), hull); bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.z = 1.7; bow.position.set(0, y - 8, -(K.b + 5)); g.add(bow);
  g.add(box(9, 7, 7, white, -8, y + 3.5, -(K.b - 5)), box(9.4, 0.5, 7.4, hull, -8, y + 7.2, -(K.b - 5)));
  for (let i = 0; i < 4; i++) g.add(box(0.1, 0.9, 1, light, -3.45, y + 4.5, -(K.b - 8 + i * 2)));
  for (let s = K.a; s <= K.b; s += 4) for (const sx of [-1, 1]) g.add(box(0.3, 0.3, 0.3, green, sx * 11.6, y + 0.15, -s));
  const cable = box(20, 0.12, 0.12, steel(), 0, y + 0.9, -(K.b - 14)); g.add(cable, box(0.4, 1.8, 0.4, white, -10, y + 0.9, -(K.b - 14)), box(0.4, 1.8, 0.4, white, 10, y + 0.9, -(K.b - 14)));
  // Güverte dokusu: tahta derzleri, iniş işaretleri, küpeşte, baca.
  const seam = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.8 }), mark = new THREE.MeshBasicMaterial({ color: 0xffb13c });
  for (let x = -10; x <= 10; x += 2) g.add(box(0.07, 0.02, len - 2, seam, x, y + 0.011, -(K.a + len / 2)));
  for (let s = K.a + 3; s < K.b - 16; s += 7) for (const sx of [-1, 1]) { const m = box(3.2, 0.03, 0.45, mark, sx * 1.35, y + 0.03, -s); m.rotation.y = sx * 0.6; g.add(m); }
  for (const sx of [-1, 1]) { g.add(box(0.12, 0.12, len, white, sx * 11.9, y + 1.1, -(K.a + len / 2))); for (let s = K.a; s <= K.b; s += 2.5) g.add(box(0.1, 1.1, 0.1, white, sx * 11.9, y + 0.55, -s)); }
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2, 6, 24), hull); funnel.position.set(7.5, y + 3, -(K.b - 6));
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.9, 24), white); collar.position.set(7.5, y + 4.6, -(K.b - 6)); g.add(funnel, collar);
  for (let i = 0; i < 5; i++) g.add(box(0.9, 0.9, 0.1, light, -11 + i * 1.5, y + 3.6, -(K.b - 8.55)));
  return bake(g);
}

/** Vadinin üstünden geçen ray ya da çelik tel. set(ok, why, t): t 0..1 ısınma/soğuma. */
function span(C) {
  const B = C.bridge, g = new THREE.Group(), N = 40, L = B.b - B.a, wire = B.kind === 'kablo';
  const metal = steel(), wood = new THREE.MeshStandardMaterial({ color: 0x6b4a32, roughness: 0.9 }), hot = new THREE.MeshStandardMaterial({ color: 0xffc531, emissive: 0x6a4a00 });
  const lanes = wire ? [0] : [-0.55, 0.55];
  const tubes = lanes.map((x) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(wire ? 0.2 : 0.14, wire ? 0.14 : 0.16, L / N + 0.03), metal, N); im.frustumCulled = false; g.add(im); return { x, im }; });
  const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(B.hw * 2, 0.1, 0.45), wood, N); ties.frustumCulled = false; if (!wire) g.add(ties);
  for (const s of [B.a, B.b]) for (const sx of [-1, 1]) g.add(box(0.35, 3.2, 0.35, hot, sx * (B.hw + 0.4), D().deckY(C, s) + 0.9, -s));
  const p = new THREE.Object3D();
  g.userData.set = (ok, why, t) => {
    const mid = B.a + L / 2;
    for (let i = 0; i < N; i++) {
      const s = B.a + (L / N) * (i + 0.5), u = (s - B.a) / L;
      const bend = (at) => Math.max(0, 1 - Math.abs(s - at) / 7);
      let y = D().deckY(C, s) - 0.1, x = 0, gone = false;
      if (!ok && why === 'ray_dar') { x = Math.sin((s - mid) * 0.8) * bend(mid) * 1.5 * t; y += bend(mid) * 1.1 * t; }
      // Aşırı gerilen tel kopmaz: karşı direkteki bağlantısı sökülür ve o uç aşağı düşer.
      if (!ok && why === 'tel_koptu' && t > 0.6) y -= u * u * 16 * (t - 0.6);
      p.scale.setScalar(gone ? 0.001 : 1); p.rotation.set(-Math.atan(D().SLOPE), 0, 0);
      for (const l of tubes) { p.position.set(l.x + x, y, -s); p.updateMatrix(); l.im.setMatrixAt(i, p.matrix); }
      p.position.set(x, y - 0.16, -s); p.updateMatrix(); ties.setMatrixAt(i, p.matrix);
    }
    for (const l of tubes) l.im.instanceMatrix.needsUpdate = true;
    ties.instanceMatrix.needsUpdate = true;
  };
  g.userData.set(true, null, 0);
  return g;
}

/** Yolun tehlikeleri ve işin sonucu: tünel, alçak kirişler, yarık kenarları, kapı, tıkaç. */
function extras(C, rockMat, geo) {
  // Fener yanmazsa tünel lambaları da sönük kalır.
  const tunnelLamp = new THREE.MeshBasicMaterial({ color: 0xffb35a });
  const g = new THREE.Group();
  const warn = new THREE.MeshStandardMaterial({ color: 0xffc531, emissive: 0x8a5a00, roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: 0x241a22, roughness: 0.8 });
  const at = (s, off = 0) => { const x = D().centre(C, s) + off; return { x, y: D().ground(C, x, s), z: -s }; };
  if (C.tunnel) {
    const list = [];
    for (let s = C.tunnel[0]; s < C.tunnel[1]; s += 3.2) for (let k = 0; k <= 10; k++) {
      // Kemer: kayalardan örülür; ortada gök yarığı kalır ki yol okunsun.
      if (k === 5 && Math.floor(s / 3.2) % 3 === 0) continue;
      const a = (k / 10) * Math.PI, hw = D().halfWidth(C, s) + 2.4, p = at(s);
      const o = new THREE.Object3D(); o.position.set(p.x + Math.cos(a) * hw, p.y + 0.4 + Math.sin(a) * 6.4, p.z);
      o.scale.set(2.1, 1.7, 2.3); o.rotation.set(k, s, k * s); o.updateMatrix(); list.push(o.matrix.clone());
    }
    const im = new THREE.InstancedMesh(geo[1], rockMat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); g.add(im);
    for (let s = C.tunnel[0] + 8; s < C.tunnel[1]; s += 24) { const p = at(s, -D().halfWidth(C, s)); g.add(box(0.3, 0.5, 0.3, tunnelLamp, p.x, p.y + 2.2, p.z)); }
  }
  // Yarığın karşı duvarı kaya kaya görünür (düz, çizgili yüzey yerine).
  const walls = [];
  for (const [, b] of C.holes || []) for (let x = -D().halfWidth(C, b) - 2; x <= D().halfWidth(C, b) + 2; x += 1.7) for (const [drop, depth] of [[1.5, 0.45], [3.6, 0.75], [6, 1]]) {
    const p = at(b, x + drop % 1.3), o = new THREE.Object3D(), k = x * 3.1 + drop;
    o.position.set(p.x, D().ground(C, p.x, b + 1) - drop, -b + depth); o.scale.set(1.25, 1.2, 0.8); o.rotation.set(k, k * 1.7, k * 0.6); o.updateMatrix(); walls.push(o.matrix.clone());
  }
  if (walls.length) { const im = new THREE.InstancedMesh(geo[1], rockMat, walls.length); walls.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); g.add(im); }
  for (const s of C.low || []) {
    const hw = D().halfWidth(C, s) + 1.4, p = at(s);
    g.add(box(hw * 2, 0.5, 0.5, dark, p.x, p.y + 1.75, p.z));
    for (let x = -hw + 0.8; x < hw; x += 1.6) g.add(box(0.7, 0.52, 0.52, warn, p.x + x, p.y + 1.75, p.z));
    for (const sx of [-1, 1]) g.add(box(0.5, 2.6, 0.5, dark, p.x + sx * hw, p.y + 0.9, p.z));
  }
  for (const [a, b] of C.holes || []) for (const s of [a - 0.35, b + 0.35]) {
    const hw = D().halfWidth(C, s), p = at(s);
    for (let x = -hw + 0.5; x < hw; x += 1.5) g.add(box(0.75, 0.09, 0.4, warn, p.x + x, D().ground(C, p.x + x, s) + 0.06, p.z));
  }
  // Yarık uzaktan seçilsin: iki kenarda kor çizgi ve içinden yükselen kızıl ışık perdesi.
  if ((C.holes || []).length) {
    const fade = document.createElement('canvas'); fade.width = 4; fade.height = 64;
    const cg = fade.getContext('2d'), grad = cg.createLinearGradient(0, 64, 0, 0);
    grad.addColorStop(0, 'rgba(255,140,40,.95)'); grad.addColorStop(0.35, 'rgba(255,80,20,.4)'); grad.addColorStop(1, 'rgba(255,60,10,0)');
    cg.fillStyle = grad; cg.fillRect(0, 0, 4, 64);
    const map = new THREE.CanvasTexture(fade); map.colorSpace = THREE.SRGBColorSpace;
    const curtain = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), ember = new THREE.MeshBasicMaterial({ color: 0xff7a1a, fog: false });
    for (const [a, b] of C.holes) {
      const hw = D().halfWidth(C, b), q = at(b), ground = D().ground(C, q.x, b + 0.4);
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, 2.6), curtain); sheet.position.set(q.x, ground + 0.5, -b); sheet.renderOrder = 1; g.add(sheet);
      for (const s of [a - 0.05, b + 0.05]) { const p = at(s); g.add(box(D().halfWidth(C, s) * 2, 0.08, 0.14, ember, p.x, D().ground(C, p.x, s) + 0.03, p.z)); }
    }
  }
  g.userData.lamp = tunnelLamp;
  return bake(g);
}

/** Boş köy: yolun iki yanında terk edilmiş evler (sıvalı ve ahşap), çökük çatılar, karanlık pencereler. */
function village(C, tex) {
  const g = new THREE.Group();
  const wall = [new THREE.MeshStandardMaterial({ map: tex.plaster, roughness: 0.95 }), new THREE.MeshStandardMaterial({ map: tex.plank, roughness: 0.9 })];
  const roof = new THREE.MeshStandardMaterial({ map: tex.plank, color: 0x7a5a52, roughness: 0.9 }), hole = new THREE.MeshBasicMaterial({ color: 0x0c0a10 }), lit = new THREE.MeshBasicMaterial({ color: 0xffb35a });
  const unit = new THREE.BoxGeometry(1, 1, 1), lists = new Map();
  const put = (mat, x, y, z, sx, sy, sz, ry = 0, rz = 0) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, ry, rz); o.updateMatrix(); (lists.get(mat) || lists.set(mat, []).get(mat)).push(o.matrix.clone()); };
  let n = 0;
  for (let s = 16; s < C.len + 60; s += 17) for (const side of [-1, 1]) {
    const r = (k) => D().hash(n * 5 + k, side + k * 3); n += 1;
    if (C.shelter && Math.abs(s - C.shelter - 36) < 16 && side < 0) continue;
    const w = 4 + r(1) * 2.4, h = 3.2 + r(2) * 2.2, d = 5 + r(3) * 3, x = D().centre(C, s) + side * (D().halfWidth(C, s) + 3 + w / 2 + r(4) * 2), y = D().ground(C, x, s), ry = (r(5) - 0.5) * 0.4;
    put(wall[n % 2], x, y + h / 2 - 0.8, -s, w, h, d, ry);
    for (const k of [-1, 1]) put(roof, x + k * w * 0.27, y + h - 0.8 + w * 0.17, -s, w * 0.66, 0.22, d + 0.7, ry, -k * 0.55);
    const face = x - side * (w / 2 + 0.03);
    for (const z of [-d * 0.24, d * 0.24]) put(r(6 + z) > 0.82 ? lit : hole, face, y + h * 0.45, -s + z, 0.08, 1.1, 0.9, ry);
    put(roof, face, y + h * 0.18 - 0.4, -s, 0.09, 1.9, 1.1, ry);
  }
  for (const [mat, list] of lists) { const im = new THREE.InstancedMesh(unit.clone(), mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); g.add(im); }
  return g;
}

/** Ak orman: beyaz gövdeli ağaçlar; yola devrilenler kendi grubunda döner. */
function forest(C, tex) {
  const g = new THREE.Group();
  const map = tex.bark.clone(); map.repeat.set(1, 4); map.needsUpdate = true;
  const bark = new THREE.MeshStandardMaterial({ map, roughness: 0.85, emissive: 0x1a1a1e });
  const trunk = new THREE.CylinderGeometry(0.22, 0.36, 1, 10);
  const list = [], o = new THREE.Object3D();
  for (let i = 0; i < 520; i++) {
    const r = (k) => D().hash(i * 11 + k, 4021 + k), s = (i / 520) * (C.len + 90) - 10, side = i % 2 ? 1 : -1;
    const x = D().centre(C, s) + side * (D().halfWidth(C, s) + 1.8 + r(1) * r(1) * 16), h = 7 + r(2) * 7, thick = 0.6 + r(3) * 0.9;
    if (C.shelter && Math.abs(s - C.shelter - 36) < 12 && side < 0) continue;
    o.position.set(x, D().ground(C, x, s) + h / 2 - 0.4, -s); o.scale.set(thick, h, thick); o.rotation.set((r(4) - 0.5) * 0.14, r(5) * 6, (r(6) - 0.5) * 0.18); o.updateMatrix(); list.push(o.matrix.clone());
  }
  const im = new THREE.InstancedMesh(trunk, bark, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); g.add(im);
  const falling = (C.trees || []).map((s, i) => {
    const side = i % 2 ? 1 : -1, hw = D().halfWidth(C, s), x = D().centre(C, s) + side * (hw + 1.4), len = hw * 2 + 3;
    const pivot = new THREE.Group(); pivot.position.set(x, D().ground(C, D().centre(C, s), s) + 0.45, -s); g.add(pivot);
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.52, len, 12), bark); log.position.y = len / 2; log.castShadow = true; pivot.add(log);
    for (let k = 1; k <= 4; k++) { const twig = new THREE.Mesh(trunk, bark); twig.scale.set(0.45, 2.2, 0.45); twig.position.set((k % 2 ? 0.7 : -0.7), len * (0.2 + k * 0.18), 0); twig.rotation.z = (k % 2 ? -1 : 1) * 0.9; pivot.add(twig); }
    return { pivot, side };
  });
  g.userData.set = (trees) => falling.forEach((f, i) => { const k = trees?.[i]?.fall ?? 0; f.pivot.rotation.z = f.side * (0.1 + k * k * (Math.PI / 2 - 0.1)); });
  g.userData.set();
  return g;
}

/** Deniz yarı: solda ve altta açık deniz; dalga yolu yandan süpürür. */
function ocean(C) {
  const g = new THREE.Group();
  const water = new THREE.MeshStandardMaterial({ color: 0x1f6a82, roughness: 0.22, metalness: 0.4, emissive: 0x06222c });
  const foam = new THREE.MeshStandardMaterial({ color: 0xe6fbff, roughness: 0.6, emissive: 0x3a5a66 });
  const curl = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.15, side: THREE.DoubleSide, transparent: true, opacity: 0.9, emissive: 0x052630 });
  const len = C.len + 400, mid = C.len / 2;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(420, len * 1.1), water);
  sheet.rotation.set(-Math.PI / 2 - Math.atan(0.36), 0, 0); sheet.position.set(0, -0.36 * mid - 9, -mid); g.add(sheet);
  const walls = (C.waves || []).map((s, i) => {
    const side = i % 2 ? 1 : -1, hw = D().halfWidth(C, s), cx = D().centre(C, s);
    const wave = new THREE.Group(); wave.position.set(cx, D().ground(C, cx, s), -s); g.add(wave);
    // Kıvrılan dalga: dipten tepeye kalkar, tepesi öne devrilir; tepe boyunca küçük köpükler.
    const wide = hw * 2 + 2.5, geo = new THREE.PlaneGeometry(wide, 1, 48, 12), p = geo.attributes.position, col = new Float32Array(p.count * 3);
    const crest = (u) => 1 + Math.sin(u * 2.3 + i) * 0.16 + Math.sin(u * 5.7) * 0.08;
    for (let k = 0; k < p.count; k++) {
      const u = p.getX(k), t = p.getY(k) + 0.5, h = crest(u) * Math.min(1, (wide / 2 - Math.abs(u)) * 0.8 + 0.15);
      const a = t * Math.PI * 1.25;
      p.setXYZ(k, u, Math.sin(Math.min(a, Math.PI * 0.62)) * h - Math.max(0, a - Math.PI * 0.62) * 0.12 * h, -0.9 + t * 1.15 + Math.sin(Math.max(0, a - 1.9)) * 0.45);
      const w = Math.max(0, t - 0.5) / 0.5, streak = Math.max(0, Math.sin(u * 9 + t * 7)) * 0.05; col.set([0.015 + w * 0.4 + streak, 0.09 + w * 0.5 + streak, 0.15 + w * 0.5 + streak], k * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const body = new THREE.Mesh(geo, curl); wave.add(body);
    // Köpük: tepe çizgisi boyunca sık ve küçük damlalar (tek çizim çağrısı), üstünde serpinti.
    const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), foam, 260), m = new THREE.Object3D();
    for (let k = 0; k < 260; k++) {
      const u = (((k * 0.6180339) % 1) - 0.5) * (wide - 0.5), spray = k % 9 === 0, r = spray ? 0.018 : 0.028 + ((k * 7) % 5) * 0.008;
      const y = crest(u) * Math.min(1, (wide / 2 - Math.abs(u)) * 0.8 + 0.15);
      m.position.set(u, spray ? y * (1.02 + (k % 7) * 0.05) : y * (0.9 + (k % 4) * 0.028), 0.02 + ((k * 13) % 9) * 0.04);
      m.scale.set(r * 1.5, r * 0.7, r); m.updateMatrix(); beads.setMatrixAt(k, m.matrix);
    }
    beads.computeBoundingSphere(); wave.add(beads);
    return { wave, side, hw, cx };
  });
  g.userData.set = (waves) => walls.forEach((w, i) => { const k = waves?.[i]?.fall ?? 0; w.wave.visible = (waves?.[i]?.t ?? -1) >= 0; w.wave.position.x = w.cx + w.side * (1 - k * k) * (w.hw * 2 + 4); w.wave.scale.y = 0.55 + 0.45 * k; });
  g.userData.set();
  return g;
}

/** Yanlış kurulan şeyin yoldaki hali: kırık, kırmızı uçlu parçalar yolu keser. */
function trap(C) {
  const g = new THREE.Group(), s = C.shelter + 56, x = D().centre(C, s), y = D().ground(C, x, s), hw = D().halfWidth(C, s);
  const beam = new THREE.MeshStandardMaterial({ color: 0x8a8f9c, metalness: 0.7, roughness: 0.4 }), red = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
  for (let i = 0; i < 7; i++) {
    const px = x - hw + 1.5 + i * ((hw * 2 - 3) / 6), up = i % 2 ? 1 : -1;
    const a = box(3, 0.4, 0.9, beam, px, y + 0.7 + (i % 3) * 0.25, -s - up * 0.5); a.rotation.set(0, up * 0.35, up * 0.5); g.add(a);
    g.add(box(0.5, 0.5, 1, red, px + up * 1.2, y + 1.4, -s));
  }
  g.visible = false;
  return g;
}

/** Ağırlık topu halkadan düşünce açılan kapı (4. seviyenin kanıtı). */
function gate(C, off = 58) {
  const g = new THREE.Group(), s = C.shelter + off, x = D().centre(C, s), y = D().ground(C, x, s);
  const stone = new THREE.MeshStandardMaterial({ color: 0x6a6478, roughness: 0.9 }), brass = new THREE.MeshStandardMaterial({ color: 0xd59a3c, metalness: 0.6, roughness: 0.4 });
  g.position.set(x, y, -s);
  for (const sx of [-1, 1]) g.add(box(1.2, 8, 1.4, stone, sx * 7, 3.4, 0));
  g.add(box(15.2, 1, 1.4, stone, 0, 7.6, 0));
  const door = box(12.8, 5.6, 0.35, new THREE.MeshStandardMaterial({ color: 0x8a4a2a, metalness: 0.5, roughness: 0.55 }), 0, 2.6, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.15, 12, 32), brass); ring.rotation.x = Math.PI / 2; ring.position.set(8.6, 4.2, 0);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.65, 24, 18), steel()); ball.position.set(8.6, 6, 0);
  g.add(door, ring, ball);
  g.userData.set = (t) => { door.position.y = 2.6 + t * 6.4; ball.position.y = 6 - t * 4.6; };
  return g;
}

/** Yan kül bacasını tıkayan balon (6. seviyenin kanıtı). */
function plug(C) {
  const g = new THREE.Group(), s = C.shelter + 80, x = D().centre(C, s) + D().halfWidth(C, s) - 2.5, y = D().ground(C, x, s);
  g.position.set(x, y, -s);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 2.4, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x5a5566, roughness: 0.8, side: THREE.DoubleSide }));
  pipe.position.y = 1; const skin = new THREE.Mesh(new THREE.SphereGeometry(2.25, 32, 20), new THREE.MeshStandardMaterial({ color: 0x18a0a0, roughness: 0.45, emissive: 0x053a3a }));
  skin.position.y = 2; skin.scale.y = 0.7; g.add(pipe, skin);
  return g;
}

const CM = 0.3; // köprüde 1 cm'in görünen boyu

/** Karşı kaya: köprünün serbest ucunun dayanacağı yar yüzü; altında santimetre cetveli. */
function abutment(C, rockMat, geo) {
  const B = C.bridge, g = new THREE.Group(), y = D().deckY(C, B.b);
  const block = (w, h, d, x, cy, z) => { const geom = new THREE.BoxGeometry(w, h, d, 4, 8, 4); geom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geom.attributes.position.count * 3).fill(0.95), 3)); const m = new THREE.Mesh(geom, rockMat); m.position.set(x, cy, z); m.receiveShadow = true; g.add(m); };
  block(B.hw * 2, 16, 1.7, 0, y - 8.06, -(B.b + 0.85));
  for (const sx of [-1, 1]) block(1.3, 17.4, 2.2, sx * (B.hw + 0.95), y - 7.6, -(B.b + 1.1));
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(geo[(i + (sx > 0 ? 1 : 0)) % geo.length], rockMat);
    m.position.set(sx * (B.hw + 1.6 + i * 0.5), y - 3 - i * 2.8, -(B.b + 2 + i * 0.4)); m.scale.set(1.8, 2.2, 2); m.rotation.y = i * 2 + sx; g.add(m);
  }
  // Cetvel ve serbest ucun işareti: yalnız sığınakta, aralığı ayarlarken görünür.
  const ruler = new THREE.Group(); g.add(ruler);
  const strip = new THREE.MeshBasicMaterial({ color: 0xffd34a }), ink = new THREE.MeshBasicMaterial({ color: 0x1a1008 }), x = B.hw + 0.42;
  const pitch = -Math.atan(D().SLOPE), along = (w, h, d, m, px, drop, s) => { const b = box(w, h, d, m, px, D().deckY(C, s) - drop, -s); b.rotation.x = pitch; ruler.add(b); };
  along(0.06, 0.46, 12 * CM / Math.cos(pitch) + 0.16, strip, x, 0.66, B.b - 6 * CM);
  for (let i = 0; i <= 12; i++) along(0.07, i % 2 ? 0.14 : 0.28, 0.03, ink, x + 0.01, 0.5 + (i % 2 ? 0 : 0.07), B.b - i * CM);
  const mark = box(0.06, 1.15, 0.05, new THREE.MeshBasicMaterial({ color: 0xff7a22 }), x + 0.03, 0, 0); ruler.add(mark);
  ruler.visible = false;
  return { group: g, ruler, set(gapCm) { const s = B.b - gapCm * CM; mark.position.set(x + 0.03, D().deckY(C, s) - 0.12, -s); } };
}

/** Deneme kirişi: sol ucu mengenede sabit, sağ ucu cetvelin üstünde serbest. 1 cm = 0,7 birim. */
function testRig(C, tex) {
  const g = new THREE.Group(), s = C.shelter + 17, x = D().centre(C, s) - 3, y = D().ground(C, x, s) + 2.3;
  g.position.set(x, y, -s);
  const stone = new THREE.MeshStandardMaterial({ map: tex.rock, bumpMap: tex.rock, bumpScale: 3, color: 0x8a8496, roughness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2630, metalness: 0.7, roughness: 0.5 });
  const bar = new THREE.MeshStandardMaterial({ color: 0xd4dcec, metalness: 0.35, roughness: 0.34, emissive: 0xff4a08, emissiveIntensity: 0 });
  const strip = new THREE.MeshStandardMaterial({ color: 0xffd34a, emissive: 0x5a3e00, roughness: 0.55 }), ink = new THREE.MeshBasicMaterial({ color: 0x1a1008 });
  // Ayaklar: perçinli çelik dikmeler, çapraz bağlar ve taş pabuçlar.
  for (const x of [0.2, 2.6]) {
    for (const dz of [-0.17, 0.17]) g.add(box(0.34, 3, 0.07, dark, x, -1.95, -0.2 + dz));
    g.add(box(0.07, 3, 0.3, dark, x, -1.95, -0.2), box(0.8, 0.35, 0.8, stone, x, -3.4, -0.2));
    for (let y = -0.8; y > -3.2; y -= 0.55) g.add(box(0.09, 0.09, 0.09, bar.clone(), x, y, 0.02));
  }
  for (const k of [-1, 1]) { const brace = box(3.1, 0.1, 0.1, dark, 1.4, -1.9, -0.2); brace.rotation.z = k * 0.62; g.add(brace); }
  g.add(box(1.5, 4.2, 1.5, stone, -3.6, -1.7, 0), box(0.35, 0.5, 1.0, dark, -2.95, 0.62, 0), box(0.7, 0.18, 1.0, dark, -3.1, 0.92, 0));
  g.add(box(8.4, 0.16, 0.9, dark, 0.3, -0.42, -0.2));
  const beam = box(1, 0.42, 0.5, bar); g.add(beam);
  const END = 2.4, UNIT = 0.7;
  g.add(box(4 * UNIT + 0.5, 0.42, 0.08, strip, END + UNIT, -0.3, 0.34));
  for (let i = -2; i <= 8; i++) g.add(box(0.03, i % 2 ? 0.14 : 0.26, 0.02, ink, END + i * UNIT / 2, -0.17 - (i % 2 ? 0 : 0.05), 0.39));
  const flame = flames(); // altta ısıtıcı alevi
  flame.mesh.position.set(0.3, -0.36, 0); flame.mesh.rotation.y = Math.PI / 2; flame.mesh.scale.set(0.5, 0.9, 2.6); g.add(flame.mesh);
  const tip = box(0.05, 0.9, 0.56, new THREE.MeshBasicMaterial({ color: 0xff7a22 })); g.add(tip);
  const cool = bar.color.clone(), ember = new THREE.Color(0x4a1a14), frost = new THREE.Color(0x8fc0ec), red = new THREE.Color(0x8a0e00), orange = new THREE.Color(0xe04a00);
  let shown = 0, heat = 0, last = 0;
  const rig = {
    group: g, END, UNIT,
    /** cm: gösterilecek uzama. */
    update(cm, time) {
      const dt = Math.min(0.05, Math.max(0, time - last)); last = time;
      const moving = cm - shown;
      shown += moving * Math.min(1, dt * 1.6);
      heat += ((cm > 0 ? (Math.abs(moving) > 0.04 ? 1 : 0.35) : 0) - heat) * Math.min(1, dt * 3);
      const end = END + shown * UNIT;
      beam.scale.x = end + 3.1; beam.position.set((end - 3.1) / 2, 0.14, 0);
      tip.position.set(end, 0.1, 0.02);
      // Kor rengi: ısındıkça koyu kızıldan turuncuya; soğudukça buz mavisi.
      const q = Math.min(1, Math.abs(shown) / 2);
      if (cm < 0) { bar.color.copy(cool).lerp(frost, q); bar.emissive.setHex(0x0a2440); bar.emissiveIntensity = q * 0.8; }
      else { bar.color.copy(cool).lerp(ember, Math.min(1, q * 1.4)); bar.emissive.copy(red).lerp(orange, q); bar.emissiveIntensity = Math.max(q, heat * 0.4) * 0.85; }
      flame.set(time, heat > 0.5 ? heat : 0);
      return end;
    },
  };
  rig.update(0, 0);
  return rig;
}

export function createWorld(ERA, settings, tex, renderer, small) {
  const uniforms = { time: { value: 0 } };
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(HAZE, 0.0036);
  // Gök, deniz ve uzak dağlar her karede değil, bir kez küp dokuya çizilir: dolgu yükü düşer.
  const distant = new THREE.Scene(), sky = skyDome(tex), far = farWorld();
  far.position.y = -8; distant.add(sky, far);
  const cube = new THREE.WebGLCubeRenderTarget(small ? 256 : 1024, { type: THREE.HalfFloatType });
  new THREE.CubeCamera(1, 3000, cube).update(renderer, distant);
  scene.background = cube.texture;
  // İki ışık yarışır: gökten soğuk mavi, alçak güneşten sıcak ve yalayan turuncu.
  const hemi = new THREE.HemisphereLight(0x8fb0ff, 0x241c22, 1.7); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffba8a, 2.7);
  ERA.configureDirectionalShadow(key, { ...settings, bias: -0.0005, normalBias: 0.04, bounds: { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 110 } });
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key, key.target);
  const back = new THREE.DirectionalLight(0xff6a3a, 0.35); back.position.set(-0.7, 0.15, 0.7); scene.add(back);

  const terrain = groundMaterial(tex, uniforms), lava = lavaMaterial(tex, uniforms);
  const boulderMat = rockMaterial(tex, 0x565a6e, 0.05), hazardMat = rockMaterial(tex, 0x5e5866, 0.22);
  // Üç boy kaya, her boyda birkaç ayrı biçim: yan yana aynı biçim düşmez.
  const big = [3, 17, 29, 41].map((s, i) => rockGeometry(s, 7, 0.5 + (i % 2) * 0.1));
  const mid = [5, 11, 23, 31, 47].map((s, i) => rockGeometry(s, 4, 0.55 + (i % 3) * 0.08));
  const tiny = [7, 13, 19].map((s) => rockGeometry(s, 1, 0.6));
  const geos = [...big, ...mid, ...tiny];
  const fogColor = new THREE.Color(HAZE);
  let course = null, C = null, mounds = [];
  const chunks = new Map();
  const SIZE = 48, SECTOR = 90;

  function load(id) {
    if (course) {
      scene.remove(course);
      course.traverse((o) => {
        if (o.geometry && !geos.includes(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose();
        // Dokular ekran kartından boşaltılır (paylaşılan doku gerekince yeniden yüklenir); yoksa her seviyede birikir.
        for (const m of [o.material].flat()) if (m) for (const k of ['map', 'emissiveMap', 'bumpMap']) m[k]?.dispose();
      });
    }
    for (const m of chunks.values()) m.geometry.dispose();
    chunks.clear(); mounds = [];
    C = D().COURSES[id]; course = new THREE.Group(); scene.add(course);
    // Gece ve tünel: gök kararır, ışık soğur.
    const night = C.theme === 'gece', cave = C.theme === 'tunel', crater = C.theme === 'krater', white = C.theme === 'orman', town = C.theme === 'koy';
    scene.backgroundIntensity = night ? 0.16 : cave ? 0.3 : 1;
    hemi.intensity = night ? 0.85 : cave ? 1.25 : 1.7; key.intensity = night ? 1.1 : cave ? 0.7 : 2.7; key.color.setHex(night ? 0x8fa8ff : 0xffba8a);
    fogColor.setHex(night ? 0x0e1430 : cave ? 0x140e16 : crater ? 0x7a3c40 : white ? 0x9aa6bc : town ? 0x6a5a72 : 0x5d6586);
    // Krater kızıl, ak orman soluk ve aydınlık, köy akşam ışığında.
    if (crater) { scene.backgroundIntensity = 0.75; key.color.setHex(0xff8050); hemi.intensity = 1.5; }
    if (white) { hemi.intensity = 2.5; key.color.setHex(0xe8eeff); key.intensity = 2.1; }
    if (town) key.color.setHex(0xffc890);
    if (town) course.add(village(C, tex));
    if (white) { const wood = forest(C, tex); course.add(wood); course.userData.wood = wood; }
    // Dalga, devrilen ağaçla aynı sayaçla gelir.
    if (C.theme === 'deniz') { const sea = ocean(C); course.add(sea); course.userData.wood = sea; scene.backgroundIntensity = 0.9; key.color.setHex(0xffd2a8); hemi.intensity = 2.0; fogColor.setHex(0x6f93a8); }
    // Yüzen kaya salları lavın hemen üstünde durur.
    for (const [i, r] of (C.rafts || []).entries()) {
      const x = D().centre(C, r.s) + r.x, m = new THREE.Mesh(mid[i % mid.length], hazardMat);
      m.position.set(x, D().ground(C, x, r.s) - 0.25, -r.s); m.scale.set(r.r * 1.1, 0.5, r.r * 1.1); m.rotation.y = i * 1.7; m.receiveShadow = true; course.add(m);
    }
    const job = window.ISLER.JOBS.find((j) => j.course === id)?.id;
    for (const l of C.lava) course.add(lavaRibbon(C, l, lava));
    for (const r of C.rails) course.add(railMesh(C, r));
    // Çarpılan kayalar.
    for (const [i, r] of C.rocks.entries()) {
      const x = D().centre(C, r.s) + r.x, m = new THREE.Mesh(mid[i % mid.length], hazardMat);
      m.position.set(x, D().surface(C, x, r.s) + r.r * 0.22, -r.s); m.scale.set(r.r * 1.05, r.r * (0.95 + (i % 3) * 0.22), r.r); m.rotation.y = i * 2.3; m.castShadow = true; m.receiveShadow = true;
      course.add(m);
    }
    // Kayalar öbek öbek durur: bir iri, yanında orta ve küçükler, yarı gömülü.
    const L = C.len, bins = new Map(), dummy = new THREE.Object3D();
    const put = (geo, mat, x, s, y, sx, sy, sz, rx, ry, rz, shadow) => {
      const key = `${geos.indexOf(geo)}|${Math.floor(s / SECTOR)}`;
      let b = bins.get(key); if (!b) bins.set(key, (b = { geo, mat, shadow, list: [] }));
      dummy.position.set(x, y, -s); dummy.scale.set(sx, sy, sz); dummy.rotation.set(rx, ry, rz); dummy.updateMatrix(); b.list.push(dummy.matrix.clone());
    };
    const blocked = (x, s, pad) => (C.theme === 'deniz' && x < D().centre(C, s) - D().halfWidth(C, s) - 2 + pad * 0.2) || (C.bridge && s > C.bridge.a - 4 - pad && s < C.bridge.b + 4 + pad) || (C.deck && s > C.deck.lip - 6 - pad)
      || C.lava.some((l) => s > l[0] - 2 && s < l[1] + 2 && Math.abs(x - D().lavaX(C, l, s)) < l[3] + 1 + pad)
      || (C.shelter && Math.abs(s - C.shelter - 36) < 9 + pad && Math.abs(x - D().centre(C, s) + 9) < 7 + pad);
    let n = 0;
    for (const side of [-1, 1]) for (let s0 = -20; s0 < L + 50; s0 += 9, n++) {
      const rnd = (k) => D().hash(n * 13 + k, side * 7 + k * 31);
      const s = s0 + rnd(1) * 7, out = 3 + rnd(2) * rnd(2) * 13, x = D().centre(C, s) + side * (D().halfWidth(C, s) + out);
      const R = (rnd(3) < 0.22 ? 3.4 + rnd(4) * 3 : 1.3 + rnd(4) * 1.7) * (side > 0 ? 1.15 : 0.75);
      if (!blocked(x, s, R)) {
        const g = big[(n + (side > 0 ? 2 : 0)) % big.length], y = D().ground(C, x, s);
        put(g, boulderMat, x, s, y + R * 0.08, R * (0.85 + rnd(5) * 0.4), R * (0.6 + rnd(6) * 0.75), R * (0.85 + rnd(7) * 0.4), (rnd(8) - 0.5) * 0.5, rnd(9) * 6.3, (rnd(10) - 0.5) * 0.5, R > 3);
        mounds.push({ x, s, r: R * 1.9, h: R * 0.22 });
      }
      for (let i = 0; i < 4; i++) {
        const a = rnd(20 + i) * 6.3, d = R * (0.9 + rnd(30 + i) * 1.3), px = x + Math.cos(a) * d, ps = s + Math.sin(a) * d;
        if (blocked(px, ps, 1)) continue;
        if (Math.abs(px - D().centre(C, ps)) < D().halfWidth(C, ps) + 1.2) continue;
        const k = 0.35 + rnd(40 + i) * rnd(40 + i) * 1.15;
        put(mid[(n + i) % mid.length], boulderMat, px, ps, D().ground(C, px, ps) + k * 0.12, k, k * (0.55 + rnd(50 + i) * 0.7), k * (0.8 + rnd(60 + i) * 0.5), (rnd(70 + i) - 0.5) * 0.7, rnd(80 + i) * 6.3, (rnd(90 + i) - 0.5) * 0.7, false);
      }
    }
    // Uzak yamaçta iri kaya sırtları.
    for (let s = 0; s < L + 120; s += 34) for (const side of [-1, 1]) {
      const i = Math.floor(s / 34) * 2 + (side > 0 ? 1 : 0), rnd = (k) => D().hash(i * 17 + k, 911 + k);
      const x = D().centre(C, s) + side * (D().halfWidth(C, s) + 20 + rnd(1) * 14), R = (5 + rnd(2) * 6) * (side > 0 ? 1.2 : 0.6);
      if (!blocked(x, s, 2)) put(big[(i + 1) % big.length], boulderMat, x, s + rnd(3) * 20, D().ground(C, x, s) - R * 0.1, R, R * (0.7 + rnd(4) * 0.8), R * 1.2, rnd(5) * 0.3, rnd(6) * 6.3, rnd(7) * 0.3, false);
    }
    // Yerdeki küçük taşlar: seyrek öbekler halinde.
    for (let i = 0; i < L * 3; i++) {
      const rnd = (k) => D().hash(i * 7 + k, 5003 + k * 13);
      const cs = Math.floor(i / 7) * 21 % (L + 30) - 8, s = cs + (rnd(1) - 0.5) * 5;
      const x = D().centre(C, s) + (D().hash(Math.floor(i / 7), 77) - 0.5) * D().halfWidth(C, s) * 2.3 + (rnd(2) - 0.5) * 3;
      if ((C.bridge && s > C.bridge.a - 1 && s < C.bridge.b + 1) || (C.deck && s > C.deck.lip)) continue;
      const k = 0.025 + rnd(4) ** 5 * 0.2;
      put(tiny[i % tiny.length], boulderMat, x, s, D().ground(C, x, s) + k * 0.18, k, k * 0.7, k, rnd(7), rnd(8) * 6.3, rnd(9), false);
    }
    for (const b of bins.values()) {
      const im = new THREE.InstancedMesh(b.geo, b.mat, b.list.length);
      b.list.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = b.shadow; im.receiveShadow = true; im.computeBoundingSphere(); course.add(im);
    }
    if (C.bridge) {
      const br = C.bridge.kind === 'ray' || C.bridge.kind === 'kablo' ? span(C) : bridge(C); course.add(br); course.userData.bridge = br;
    }
    if (C.bridge || C.holeLava) {
      const from = C.bridge ? C.bridge.a : C.holes[0][0] - 2, to = C.bridge ? C.bridge.b : C.holes[C.holes.length - 1][1] + 2;
      for (const [a, b] of C.bridge ? [[from, to]] : C.holes) {
        const pool = new THREE.PlaneGeometry(C.bridge ? 56 : 40, b - a, 1, 4);
        pool.rotateX(-Math.PI / 2);
        const p = pool.attributes.position, uv = pool.attributes.uv, edge = new Float32Array(p.count);
        const half = (a + b) / 2;
        for (let i = 0; i < p.count; i++) { const s = half - p.getZ(i); p.setXYZ(i, p.getX(i), -0.36 * s - (C.bridge ? 14.2 : 2.2), -s); uv.setXY(i, p.getX(i) * 0.6, s * 0.6); edge[i] = 0.55; }
        pool.setAttribute('edge', new THREE.BufferAttribute(edge, 1));
        course.add(new THREE.Mesh(pool, lava));
      }
    }
    if (C.shelter) {
      const hut = shelter(C); course.add(hut); course.userData.hut = hut;
      const rig = testRig(C, tex); course.add(rig.group); course.userData.rig = rig;
      const bench = job && createBench(job, tex);
      if (bench) { bench.group.position.copy(rig.group.position); course.add(bench.group); course.userData.bench = bench; }
      const place = job && createSet(job, tex);
      if (place) { bake(place); place.position.copy(rig.group.position); place.visible = false; course.add(place); course.userData.place = place; }
      if (id === 'ders') { const wall = abutment(C, hazardMat, mid); course.add(wall.group); course.userData.abutment = wall; }
      if (id === 'yarik' || id === 'krater' || id === 'yar' || id === 'orman') { const door = gate(C, id === 'orman' ? 79 : 58); course.add(door); course.userData.gate = door; }
      const broken = trap(C); course.add(broken); course.userData.trap = broken;
      if (id === 'yan') { const stopper = plug(C); course.add(stopper); course.userData.plug = stopper; }
    }
    const props = extras(C, boulderMat, mid); course.add(props); course.userData.lamp = props.userData.lamp;
    if (C.deck) course.add(ship(C));
    else {
      const s = C.len, x = D().centre(C, s), y = D().surface(C, x, s), post = new THREE.MeshStandardMaterial({ color: 0x17948f, emissive: 0x0a4a47 });
      course.add(box(0.5, 6, 0.5, post, x - 9, y + 3, -s), box(0.5, 6, 0.5, post, x + 9, y + 3, -s), box(18.5, 1, 0.3, new THREE.MeshBasicMaterial({ color: 0xffd34a }), x, y + 6, -s));
    }
    // Solda, setin ötesinde lav gölü: zemine oturur, kenarı düzensiz.
    for (const s0 of (id === 'ders' ? [105] : [110, 520, 860])) {
      const lake = new THREE.RingGeometry(0.01, 1, 48, 10);
      const lp = lake.attributes.position, luv = lake.attributes.uv, le = new Float32Array(lp.count);
      const cx = D().centre(C, s0) - 31;
      for (let i = 0; i < lp.count; i++) {
        const u = lp.getX(i), v = lp.getY(i), rr = Math.hypot(u, v), ang = Math.atan2(v, u);
        const k = 1 + (D().noise(ang * 2.2 + s0, 3) - 0.5) * 0.7;
        const x = cx + u * 6 * k, z = s0 + v * 24 * k;
        lp.setXYZ(i, x, D().ground(C, x, z) + 0.45, -z); luv.setXY(i, x * 0.8, z * 0.8); le[i] = rr * 0.9;
      }
      lake.setAttribute('edge', new THREE.BufferAttribute(le, 1));
      const m = new THREE.Mesh(lake, lava); m.frustumCulled = false; course.add(m);
      course.userData.fountains = [...(course.userData.fountains || []), new THREE.Vector3(cx, D().ground(C, cx, s0), -s0)];
    }
    return C;
  }

  /** Yolcunun çevresindeki parçaları kurar, gerideleri bırakır. */
  function stream(s, all) {
    const i0 = Math.floor((s - 40) / SIZE), i1 = Math.floor((s + 300) / SIZE);
    let built = 0;
    for (let i = i0; i <= i1; i++) {
      if (chunks.has(i)) continue;
      if (built++ >= (all ? 99 : 1)) break;
      const m = chunk(C, i * SIZE, (i + 1) * SIZE, terrain, mounds); course.add(m); chunks.set(i, m);
    }
    for (const [i, m] of chunks) if (i < i0 || i > i1 + 1) { course.remove(m); m.geometry.dispose(); chunks.delete(i); }
  }

  function follow(camera, focus, time) {
    uniforms.time.value = time;
    // Alçak, yandan yalayan güneş: kül tanecikleri ve kayalar uzun gölge verir.
    key.position.set(focus.x + 30, focus.y + 15, focus.z - 22);
    key.target.position.copy(focus);
  }

  // Tezgâhın iş ışığı: hep sahnededir (gölgelendirici yeniden derlenmesin), yalnız sığınakta yanar.
  const work = new THREE.PointLight(0xffdcb0, 0, 18, 1.4); scene.add(work);
  return { work, scene, load, stream, follow, uniforms, fogColor, get course() { return C; }, get group() { return course; } };
}
