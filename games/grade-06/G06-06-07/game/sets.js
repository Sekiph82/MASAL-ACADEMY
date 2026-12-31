// İyilik Şehri — yirmi işin adadaki yeri, eşyaları ve her birine özgü sahne/sonuç hareketi. Kurallar rules.js'te, metinler content.js'te.
import * as THREE from './assets/three/three.module.js';
import * as W from './world.js';

const { mat, box, cyl, ball } = W;
const g0 = () => new THREE.Group();
const at = (parent, x, y, z) => { const g = g0(); g.position.set(x, y, z); parent.add(g); return g; };
const WOOD = 0xc08a5a, DARK = 0x6b4a32, STONE = 0xbdb6aa, PAPER = 0xfff6e0, GREEN = 0x66bb4e, WATER = 0x4fb4e0;
const ring = (parent, x, z, color = 0xfff0b0, r = 0.55) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 28), mat(color)); m.rotation.x = Math.PI / 2; m.position.set(x, 0.07, z); parent.add(m); return m; };

/** Üstünde yazı olan levha (canvas). */
const textCache = new Map();
export function sign(text, w = 1.3, h = 0.8, bg = '#fff6e0', ink = '#3a2717') {
  const key = `${text}|${w}|${h}|${bg}`;
  if (!textCache.has(key)) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = Math.round((256 * h) / w);
    const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = '#b98a55'; c.lineWidth = 8; c.strokeRect(4, 4, cv.width - 8, cv.height - 8);
    const words = String(text).split(' ');
    let px = 44, lines = [];
    for (; px > 16; px -= 3) {
      c.font = `bold ${px}px sans-serif`; lines = [''];
      for (const word of words) { const next = `${lines[lines.length - 1]} ${word}`.trim(); if (c.measureText(next).width > 232 && lines[lines.length - 1]) lines.push(word); else lines[lines.length - 1] = next; }
      if (lines.length * px * 1.15 < cv.height - 20 && lines.every((l) => c.measureText(l).width <= 232)) break;
    }
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((l, i) => c.fillText(l, cv.width / 2, cv.height / 2 + (i - (lines.length - 1) / 2) * px * 1.15));
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    textCache.set(key, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }));
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), textCache.get(key));
}
const board = (parent, text, x, y, z, w, h) => { const m = sign(text, w, h); m.position.set(x, y, z); m.rotation.x = -0.25; parent.add(m); return m; };
const post = (parent, x, z, h, color = DARK) => cyl(0.07, 0.09, h, mat(color), x, h / 2, z, parent, 8);
const stool = (p) => { box(0.7, 0.1, 0.7, mat(WOOD), 0, 0.55, 0, p); for (const x of [-0.26, 0.26]) for (const z of [-0.26, 0.26]) box(0.08, 0.52, 0.08, mat(DARK), x, 0.26, z, p); };
const bowl = (p, fill, y = 0) => { cyl(0.34, 0.22, 0.2, mat(0xfdf6e6), 0, y + 0.1, 0, p, 14); cyl(0.29, 0.29, 0.05, mat(fill), 0, y + 0.2, 0, p, 14); };
const books = (p, colors, h) => colors.forEach((c, i) => box(0.16, h - (i % 2) * 0.05, 0.42, mat(c), -0.4 + i * 0.18, (h - (i % 2) * 0.05) / 2, 0, p));
const sapl = (p, s = 1) => { cyl(0.04, 0.06, 0.6 * s, mat(0x9a6a46), 0, 0.3 * s, 0, p, 6); ball(0.24 * s, mat(GREEN), 0, 0.68 * s, 0, p, 8); ball(0.15 * s, mat(0x7fcf62), 0.15 * s, 0.55 * s, 0.05, p, 8); };

/** Elle taşınan eşyaların biçimleri. Burada olmayan eşya yazılı bir karttır. */
const MODEL = {
  sandalye: (p) => { stool(p); box(0.7, 0.6, 0.1, mat(WOOD), 0, 0.9, -0.3, p); },
  elma: (p) => { for (const [x, z] of [[0, 0], [0.3, 0.15], [-0.28, 0.2], [0.1, -0.25]]) { const a = W.goods('apple'); a.position.set(x, 0.18, z); p.add(a); } },
  sepet: (p) => { cyl(0.42, 0.3, 0.45, mat(0xc9954e), 0, 0.23, 0, p, 14); const h = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 18, Math.PI), mat(0x8a5f30)); h.position.y = 0.45; p.add(h); },
  bulut: (p) => { for (const [x, y, r] of [[0, 0.7, 0.36], [0.35, 0.62, 0.26], [-0.35, 0.62, 0.28]]) ball(r, mat(0x8d98a8), x, y, 0, p, 10); for (const x of [-0.3, 0, 0.3]) cyl(0.015, 0.015, 0.22, mat(WATER), x, 0.22, 0, p, 5); },
  ip: (p) => { for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.2 + i * 0.05, 0.035, 6, 18), mat(0xb98a55)); t.rotation.set(Math.PI / 2 + i * 0.35, i * 0.6, 0); t.position.y = 0.15 + i * 0.04; p.add(t); } },
  kedi: (p) => { p.add(W.cat(0xf0a654, 0.8)); },
  kase: (p) => bowl(p, WATER),
  fide: (p) => sapl(p, 1.4),
  kova: (p) => { cyl(0.3, 0.24, 0.45, mat(0x5a8fd6), 0, 0.23, 0, p, 14); const s = cyl(0.05, 0.07, 0.45, mat(0x5a8fd6), 0.42, 0.34, 0, p, 8); s.rotation.z = -0.9; },
  supurge: (p) => { const s = cyl(0.04, 0.04, 1.3, mat(WOOD), 0, 0.7, 0, p, 6); s.rotation.z = 0.25; cyl(0.1, 0.28, 0.35, mat(0xd9b44a), 0.17, 0.17, 0, p, 10); },
  parca: (p) => { for (const [x, z, r] of [[0, 0, 0.3], [0.3, 0.18, 1.4], [-0.28, 0.1, 2.4], [0.05, -0.26, 0.9]]) { const s = box(0.3, 0.08, 0.2, mat(0xc4654a), x, 0.06, z, p); s.rotation.set(r * 0.2, r, r * 0.15); } },
  saksi: (p) => { cyl(0.3, 0.2, 0.42, mat(0xc4654a), 0, 0.21, 0, p, 14); cyl(0.27, 0.27, 0.05, mat(0x6e4a30), 0, 0.42, 0, p, 14); },
  cicek: (p) => { cyl(0.025, 0.025, 0.45, mat(GREEN), 0, 0.25, 0, p, 6); for (let i = 0; i < 5; i++) ball(0.1, mat(0xf2708f), Math.cos(i * 1.26) * 0.13, 0.52, Math.sin(i * 1.26) * 0.13, p, 8); ball(0.09, mat(0xffd25c), 0, 0.54, 0, p, 8); },
  topla: (p) => { for (const [c, x, y] of [[0xe9eef5, 0, 0.1], [0x7fb7d6, 0.12, 0.24], [0xf6d04d, -0.08, 0.36]]) box(0.6, 0.14, 0.45, mat(c), x, y, 0, p); },
  su: (p) => { cyl(0.22, 0.2, 0.55, mat(0x9fd8ef, { roughness: 0.2 }), 0, 0.3, 0, p, 12); cyl(0.09, 0.09, 0.12, mat(0x2f6f8f), 0, 0.62, 0, p, 8); },
  tahta: (p) => { box(0.9, 0.1, 2.2, mat(WOOD), 0, 0.08, 0, p); for (const x of [-0.3, 0, 0.3]) box(0.06, 0.04, 2.2, mat(DARK), x, 0.15, 0, p); },
  ince: (p) => { box(0.75, 0.08, 1.2, mat(0xe9d2a8, { roughness: 0.2 }), 0, 0.06, 0, p); },
  tabure: (p) => stool(p),
  cit: (p) => { for (const z of [-0.9, -0.3, 0.3, 0.9]) box(0.09, 0.6, 0.09, mat(0xfbf3e2), 0, 0.3, z, p); box(0.07, 0.09, 1.9, mat(0xfbf3e2), 0, 0.58, 0, p); },
  yuva: (p) => { box(1.0, 0.65, 0.9, mat(WOOD), 0, 0.33, 0, p); for (const s of [-1, 1]) { const r = box(0.65, 0.08, 1.05, mat(0xd9694c), s * 0.28, 0.82, 0, p); r.rotation.z = -s * 0.55; } box(0.38, 0.42, 0.06, mat(0x241710), 0, 0.24, 0.45, p); },
  havlu: (p) => { box(0.62, 0.12, 0.5, mat(0xf2a0a0), 0, 0.08, 0, p); box(0.62, 0.04, 0.1, mat(0xfff0d6), 0, 0.16, 0.12, p); },
  corba: (p) => bowl(p, 0xe0933a),
  salata: (p) => { bowl(p, 0x8dbb45); ball(0.09, mat(0xe4573f), 0.08, 0.26, 0.05, p, 8); },
  meyve: (p) => { cyl(0.4, 0.3, 0.1, mat(0xd8a45a), 0, 0.05, 0, p, 14); for (const [k, x, z] of [['apple', -0.15, 0], ['fig', 0.16, 0.08], ['apple', 0.02, -0.18]]) { const a = W.goods(k); a.position.set(x, 0.26, z); p.add(a); } },
  ekmek: (p) => { cyl(0.4, 0.3, 0.2, mat(0xc9954e), 0, 0.1, 0, p, 12); for (const x of [-0.16, 0.16]) ball(0.19, mat(0xd99a52), x, 0.26, 0, p, 10).scale.set(0.8, 0.7, 1.4); },
  pilav: (p) => { bowl(p, 0xf7ecc4); for (const [x, z] of [[0.08, 0], [-0.09, 0.07], [0, -0.1]]) ball(0.05, mat(0xe4773f), x, 0.25, z, p, 6); },
  cesme: (p) => { box(0.6, 0.9, 0.35, mat(STONE), 0, 0.45, 0, p); box(0.1, 0.08, 0.3, mat(0xd8a45a), 0, 0.6, 0.28, p); box(0.55, 0.2, 0.4, mat(STONE), 0, 0.1, 0.35, p); cyl(0.2, 0.2, 0.04, mat(WATER), 0, 0.22, 0.38, p, 10); },
  agac: (p) => { cyl(0.1, 0.16, 0.8, mat(0x9a6a46), 0, 0.4, 0, p, 8); ball(0.55, mat(0x4f9a44), 0, 1.2, 0, p, 10); },
  firin: (p) => { box(0.9, 0.7, 0.7, mat(0xc4654a), 0, 0.35, 0, p); box(0.4, 0.35, 0.06, mat(0x241710), 0, 0.3, 0.36, p); cyl(0.1, 0.12, 0.6, mat(STONE), 0.25, 0.95, -0.1, p, 8); ball(0.18, mat(0xd99a52), -0.15, 0.82, 0.15, p, 8).scale.set(1.3, 0.8, 1); },
  kitap: (p) => { box(0.9, 0.45, 0.6, mat(WOOD), 0, 0.23, 0, p); const b = at(p, 0, 0.45, 0); books(b, [0xe4573f, 0x5a8fd6, 0x8dbb45, 0xf6d04d, 0xb78ac8], 0.42); },
  lamba: (p) => { cyl(0.05, 0.07, 1.6, mat(0x3f5058), 0, 0.8, 0, p, 8); ball(0.18, mat(0xfff1c4, { emissive: 0xffc45a, emissiveIntensity: 0.6 }), 0, 1.7, 0, p, 10); },
  anahtar: (p) => { box(0.12, 0.09, 0.7, mat(0x8a9aa8, { metalness: 0.5 }), 0, 0.1, 0, p); const t = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.07, 6, 14, 4.8), mat(0x8a9aa8, { metalness: 0.5 })); t.rotation.x = Math.PI / 2; t.position.set(0, 0.1, 0.45); p.add(t); },
  conta: (p) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.08, 8, 20), mat(0x2f3338)); t.rotation.x = Math.PI / 2; t.position.y = 0.1; p.add(t); },
  bant: (p) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.1, 8, 20), mat(0xd9b44a)); t.position.y = 0.3; p.add(t); },
  boru: (p) => { const c = cyl(0.12, 0.12, 1.2, mat(0x8a9aa8, { metalness: 0.4 }), 0, 0.14, 0, p, 10); c.rotation.z = Math.PI / 2; },
  f1: (p) => sapl(p), f2: (p) => sapl(p), f3: (p) => sapl(p),
  ayrac: (p) => { box(0.12, 0.7, 0.12, mat(DARK), -0.25, 0.35, 0, p); box(0.7, 0.1, 0.12, mat(DARK), 0.05, 0.68, 0, p); const d = box(0.08, 0.7, 0.1, mat(DARK), 0, 0.42, 0, p); d.rotation.z = -0.75; },
  cocuk: (p) => books(p, [0xf2708f, 0xffd25c, 0x66bb4e, 0x5ac0e0, 0xf2a23c], 0.34),
  kalin: (p) => books(p, [0x6b3b2a, 0x2f4d63, 0x5a4a2c, 0x4a2c4f, 0x39503a], 0.55),
  top: (p) => { ball(0.3, mat(0xe4573f, { roughness: 0.4 }), 0, 0.3, 0, p, 14); const s = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 24), mat(0xfff6e0)); s.position.y = 0.3; s.rotation.x = 1.2; p.add(s); },
};
/** İnsan olarak götürülen “eşyalar”: oyuncunun arkasından yürür. */
export const PEOPLE_ITEMS = { dede: { look: 'dede' }, sevim: { look: 'sevim' }, hasan: { look: 'hasan' }, leyla: { look: 'leyla' }, dedeus: { look: 'dede', pose: 'sad' }, leylau: { look: 'leyla', pose: 'sad' } };

/** Eşyanın dünyadaki biçimi. */
export function itemModel(it) {
  const g = g0(), draw = MODEL[it.id];
  if (draw && !it.card) draw(g);
  else { post(g, 0, 0, 0.7); const s = sign(it.label, 1.25, 0.85); s.position.set(0, 1.05, 0.02); s.rotation.x = -0.3; g.add(s); }
  W.mergeStatic(g, new Set());
  return g;
}

// ——— yerler: c merkez, items eşya sırasının uzaklığı, spots/looks/actors [dx, dz, y] (yazılmayan yer content.js ölçüsünden çıkar) ———
export const SPOTS = {
  merdiven: { c: [-4, 2] },
  teneffus: { c: [-14.5, 7] },
  yagmur: { c: [2, -9.5] },
  fidan: { c: [20, 3.5] },
  fotograf: {
    c: [22, 8], spots: { sol: [-2.6, -1.5, 0], orta: [0, -2, 0], sag: [2.6, -1.5, 0] }, looks: { album: [-4.6, 0.4, 1.3], nermin: [4.6, -0.4, 2.6] }, actors: { nermin: [4.6, -0.4, -0.5] },
    build(g, x) {
      for (const sx of [-2.6, 0, 2.6]) ring(g, sx, sx ? -1.5 : -2);
      for (const sx of [-3.9, 3.9]) post(g, sx, -3, 3);
      box(7.9, 0.14, 0.14, mat(DARK), 0, 3, -3, g); board(g, 'Mahalle albümü', 0, 3.35, -3, 2.4, 0.55);
      const cam = at(g, 0, 0, 1.3); for (const a of [-0.35, 0, 0.35]) { const l = cyl(0.03, 0.03, 1.2, mat(DARK), a, 0.55, 0, cam, 5); l.rotation.z = a * 0.7; }
      box(0.6, 0.4, 0.35, mat(0x3f5058), 0, 1.3, 0, cam); cyl(0.13, 0.13, 0.2, mat(0x8fd0ea), 0, 1.3, -0.25, cam, 10).rotation.x = Math.PI / 2;
      board(g, 'Albüm notu', -4.6, 1.2, 0.4, 0.9, 0.6);
      if (x.state === 'ok') { const flash = ball(0.3, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }), 0, 1.3, 1, g, 10); x.tick((t) => { const k = (t * 0.8) % 2.5; flash.material.opacity = Math.max(0, 1 - k * 2); flash.scale.setScalar(1 + k * 3); }); }
    },
  },
  kare: {
    c: [-5, -7], rest: [4.8, 1.5], spots: { bir: [-3.2, -1.5, 0], iki: [-0.9, -0.6, 0], uc: [0.9, -2.2, 0], dort: [3.2, -1.2, 0] },
    looks: { bulut: [0.9, -2.2, 1.5], ip: [-3.2, -1.5, 0.8], kase: [3.2, -1.2, 0.8], nermin: [-5, 0, 2.6] }, actors: { nermin: [-5, 0, 0.6] },
    build(g) {
      for (const [sx, h] of [[-4.4, 1.6], [4.4, 1.6]]) for (const sz of [-3.6, 1]) post(g, sx, sz, h, WOOD);
      for (const sz of [-3.6, 1]) box(8.9, 0.1, 0.1, mat(WOOD), 0, 1.6, sz, g);
      for (const sx of [-4.4, 4.4]) box(0.1, 0.1, 4.7, mat(WOOD), sx, 1.6, -1.3, g);
      cyl(0.7, 0.55, 0.5, mat(0xc9954e), 4.8, 0.25, 1.5, g, 16); board(g, 'Karenin dışı', 4.8, 1.0, 1.5, 1.1, 0.45);
    },
  },
  saksi: {
    c: [-17, -10], spots: { a1: [-3.3, -0.8, 0], a2: [-1.1, -1.4, 0], a3: [1.1, -1.4, 0], a4: [3.3, -0.8, 0] },
    looks: { parca: [-4.6, -2.4, 0.6], cicek: [-3, -3, 0.9], sevim: [4.6, -2.8, 2.6] }, actors: { sevim: [5, -2.2, -0.6] },
    build(g, x) {
      for (const [i, p] of [[-3.3, -0.8], [-1.1, -1.4], [1.1, -1.4], [3.3, -0.8]].entries()) { cyl(0.6, 0.65, 0.14, mat(STONE), p[0], 0.07, p[1], g, 14); const n = sign(String(i + 1), 0.5, 0.5); n.rotation.x = -Math.PI / 2; n.position.set(p[0], 0.15, p[1]); g.add(n); }
      box(3.6, 2.6, 0.3, mat(0xfbe6c2), 4.6, 1.3, -3.6, g); box(1.2, 1, 0.1, mat(0x8fd0ea), 4.6, 1.5, -3.42, g); box(1.4, 0.12, 0.4, mat(DARK), 4.6, 0.95, -3.3, g);
      const broken = at(g, -4.6, 0, -2.4), flower = at(g, -3, 0, -3);
      if (x.state === 'ok') { MODEL.saksi(broken); const c = at(broken, 0, 0.35, 0); MODEL.cicek(c); } else { MODEL.parca(broken); MODEL.cicek(flower); flower.rotation.z = 1.35; flower.position.y = 0.1; }
      ball(0.28, mat(0xe4573f), -5.6, 0.28, -1.4, g, 12);
    },
  },
  pano: {
    c: [-3, 8], spots: { tek: [-6.5, -2.5, 0], komsu: [0, -5, 0], buyuk: [6.5, -2.5, 0] }, looks: { nermin: [4.2, 0.4, 2.6], pano: [-4.2, 0.4, 1.9] }, actors: { nermin: [4.2, 0.4, -0.5] },
    build(g, x) {
      for (const s of [-1, 1]) post(g, -4.2 + s * 1.1, 0.2, 2.4);
      box(2.6, 1.4, 0.12, mat(WOOD), -4.2, 1.7, 0.2, g); board(g, 'İyilik panosu', -4.2, 2.7, 0.2, 1.8, 0.45);
      for (let i = 0; i < 5; i++) { const n = sign(' ', 0.4, 0.5); n.position.set(-5.1 + i * 0.45, 1.7 + (i % 2) * 0.2, 0.28); g.add(n); }
      for (const [sx, sz, label, color] of [[-6.5, -2.5, 'Tek başıma', 0x9db4ff], [0, -5, 'Komşularla', 0xffd25c], [6.5, -2.5, 'Yetişkine haber', 0xf59ac0]]) {
        ring(g, sx, sz, color, 1.1); post(g, sx, sz - 1.3, 1.6); board(g, label, sx, 1.85, sz - 1.3, 1.7, 0.5);
      }
      cyl(0.45, 0.5, 0.45, mat(DARK), -6.5, 0.22, -3.4, g, 10);
      for (const dx of [-0.8, 0, 0.8]) box(0.55, 0.45, 0.5, mat(WOOD), dx, 0.23, -6, g);
      if (x.state === 'ok') for (const [sx, sz] of [[-6.5, -2.5], [0, -5], [6.5, -2.5]]) { const s = ball(0.25, mat(0xffd25c, { emissive: 0xffa51e }), sx, 2.6, sz, g, 8); x.tick((t) => { s.position.y = 2.6 + Math.sin(t * 3 + sx) * 0.2; }); }
    },
  },
  rampa: {
    c: [6, 10], spots: { alt: [-1.6, -0.6, 0], orta: [-0.4, -2.4, 0.5], yan: [2.2, -1.4, 0] }, looks: { basamak: [-2.6, -2.6, 0.9], sevim: [4.4, 0.8, 2.2] }, actors: { sevim: [4, 0.6, -2.3, 'wheel'] },
    build(g, x) {
      const low = x.vi === 1;
      box(5, 3, 0.4, mat(0xdcebd2), 0, 1.5, -4.4, g); box(1.3, 2, 0.1, mat(0x8a5a3a), 0, (low ? 0.2 : 0.75) + 1, -4.15, g);
      if (low) { box(2.2, 0.2, 1, mat(STONE), 0, 0.1, -3.4, g); for (const sx of [-1.9, 1.9]) for (let i = 0; i < 4; i++) { const f = at(g, sx + (i % 2) * 0.3, 0, -3.6 + i * 0.3); MODEL.cicek(f); } }
      else for (let i = 0; i < 3; i++) box(2.4, 0.25 * (3 - i), 0.45, mat(STONE), 0, 0.125 * (3 - i), -3.9 + i * 0.45, g);
      for (const [px, pz] of [[-1.6, -0.6], [-0.4, -2.4], [2.2, -1.4]]) ring(g, px, pz);
    },
    chair: true,
    // Sevim Hanım tahta yerindeyse kapıya sürer.
    actorMove(x, t) { if (x.state !== 'ok') return null; const k = Math.min(1, t / 3.5); return { id: 'sevim', x: 4 - 4 * k, z: 0.6 - 4 * k, y: x.vi === 1 ? 0.2 * Math.max(0, k - 0.7) / 0.3 : 0.75 * Math.max(0, (k - 0.55) / 0.45), ry: Math.PI + 0.6 * (1 - k), pose: 'wheel' }; },
  },
  ruzgar: {
    c: [-14, 12], spots: { sol: [-4.6, -1.6, 0], orta: [0, -0.6, 0], sag: [4.6, -1.6, 0] }, looks: { camasir: [0, -4.6, 2], yaprak: [-2.4, 0.8, 0.5], kedi: [1.8, 0.8, 0.8] }, actors: { kedi: [1.8, 0.8, 0] },
    build(g, x) {
      const dir = x.vi === 0 ? 1 : -1; // rüzgârın estiği yön
      box(0.5, 1.7, 2.6, mat(STONE), -5.8, 0.85, -1.8, g); box(0.5, 2.2, 2.8, mat(WOOD), 5.8, 1.1, -1.8, g);
      for (const sx of [-2, 2]) post(g, sx, -4.6, 2.3);
      box(4, 0.04, 0.04, mat(DARK), 0, 2.25, -4.6, g);
      const cloths = [0xf2a0a0, 0x9db4ff, 0xfff0d6].map((c, i) => { const p = at(g, -1.2 + i * 1.2, 2.22, -4.6); box(0.8, 0.9, 0.05, mat(c), 0, -0.45, 0, p); return p; });
      const leaves = Array.from({ length: 36 }, (_, i) => { const l = box(0.14, 0.02, 0.09, mat(i % 2 ? 0xd9a23c : 0xc4773a), 0, 0, 0, g); l.userData = { u: (i * 0.137) % 1, z: -3.5 + ((i * 1.7) % 5), y: 0.15 + ((i * 0.53) % 1.4) }; return l; });
      x.tick((t) => {
        cloths.forEach((c, i) => { c.rotation.z = dir * (0.65 + Math.sin(t * 3 + i) * 0.15); });
        for (const l of leaves) { const u = (l.userData.u + t * 0.22) % 1; l.position.set(dir * (-6 + u * 11.5), l.userData.y * (1 - u * 0.5) + Math.sin(t * 4 + l.userData.u * 9) * 0.1, l.userData.z); l.rotation.set(t * 3 + l.userData.z, t * 2, 0); }
      });
    },
    turnStep: Math.PI / 2,
  },
  kapi: {
    c: [-4, 18], spots: { zil: [2.3, -3.2, 1.5], tabure: [-2.6, -2.2, 0], kapi: [0, -3.3, 1.6], paspas: [0, -1.8, 0] }, looks: { yazi: [-1.2, -3.4, 2.4], paspas: [1.4, -1.6, 0.2], nermin: [4.4, -0.6, 2.6] }, actors: { nermin: [4.4, -0.6, -0.6] },
    build(g, x) {
      box(7, 3.2, 0.3, mat(0xf6d9a6), 0, 1.6, -3.9, g); box(1.7, 2.5, 0.12, mat(0x8a5a3a), 0, 1.25, -3.7, g); ball(0.09, mat(0xf2c85b, { metalness: 0.5 }), 0.6, 1.2, -3.6, g, 8);
      box(0.35, 0.45, 0.1, mat(PAPER), 2.3, 1.5, -3.72, g); ball(0.1, mat(0xf2c85b), 2.3, 1.45, -3.62, g, 8);
      const note = sign(x.vi === 0 ? 'Bebek uyuyor. Zile basmayın.' : 'Zil bozuk değil. Zili çalın, bekliyorum.', 1.5, 0.75); note.position.set(-1.2, 2.3, -3.7); g.add(note);
      box(1.8, 0.05, 1.1, mat(0xa5754a), 0, 0.03, -1.8, g);
      if (x.vi === 0) { const s = at(g, 0.55, 0.06, -1.9); box(0.5, 0.12, 0.22, mat(0x7fb7d6), 0, 0.06, 0, s); box(0.34, 0.12, 0.2, mat(0x7fb7d6), -0.2, 0.06, 0.28, s).scale.set(0.8, 1, 0.8); }
      if (x.state === 'ok') { const s = ball(0.14, mat(0xffffff, { transparent: true, opacity: 0.5 }), -2.6, 1.2, -2.2, g, 8); x.tick((t) => { const k = (t * 0.5) % 1; s.position.y = 0.9 + k; s.material.opacity = 0.6 * (1 - k); }); }
    },
  },
  sofra: {
    c: [-13, -14], spots: { dede: [-3.3, -1.7, 0.86], sevim: [-1.1, -1.7, 0.86], deniz: [1.1, -1.7, 0.86], leyla: [3.3, -1.7, 0.86] },
    looks: { dede: [-3.3, -3, 2.6], sevim: [-1.1, -3, 2.4], deniz: [1.1, -3, 2.3], leyla: [3.3, -3, 2.6] }, actors: { dede: [-3.3, -3, 0], sevim: [-1.1, -3, 0], deniz: [1.1, -3, 0], leyla: [3.3, -3, 0] },
    build(g) {
      box(9, 0.12, 1.3, mat(0xfff0d6), 0, 0.8, -1.7, g); for (const sx of [-4.2, -1.5, 1.5, 4.2]) box(0.14, 0.76, 0.9, mat(DARK), sx, 0.38, -1.7, g);
      box(9, 0.1, 0.55, mat(WOOD), 0, 0.42, -3.1, g);
      for (const sx of [-3.3, -1.1, 1.1, 3.3]) cyl(0.42, 0.42, 0.02, mat(0xffffff), sx, 0.87, -1.7, g, 18);
    },
  },
  yol: {
    c: [-16, 9], spots: { b1: [-4.5, 0, 0], b2: [-1, -2.6, 0], b3: [2.6, -1, 0] }, looks: { leyla: [-6, 2, 2.6], kroki: [4.6, 2, 1.4] }, actors: { leyla: [-6, 2, 0.6] },
    build(g, x) {
      for (const [sx, sz, n] of [[-4.5, 0, '1'], [-1, -2.6, '2'], [2.6, -1, '3']]) { ring(g, sx, sz); const s = sign(n, 0.5, 0.5); s.rotation.x = -Math.PI / 2; s.position.set(sx, 0.09, sz + 0.75); g.add(s); }
      post(g, 4.6, 2, 1.2); board(g, 'Mahalle krokisi', 4.6, 1.35, 2, 1.3, 0.8);
      const end = at(g, 5.6, 0, -2.6); (x.vi === 0 ? MODEL.firin : MODEL.kitap)(end); end.scale.setScalar(1.8);
    },
    // Denemede Leyla abla dizdiğin işaretleri izler.
    actorMove(x, t) {
      if (x.state !== 'ok' && x.state !== 'bad') return null;
      const way = x.state === 'ok' ? [[-6, 2], [-4.5, 0.6], [-1, -2], [2.6, -0.4], [4.8, -1.6]] : [[-6, 2], [-4.5, 0.6], [-2.4, 0.2], [-2.4, 0.2]];
      const k = Math.min(way.length - 1.001, t * 0.9), i = Math.floor(k), a = way[i], b = way[i + 1], u = k - i;
      const done = k >= way.length - 1.01;
      return { id: 'leyla', x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, y: 0, ry: Math.atan2(b[0] - a[0], b[1] - a[1]), pose: done ? (x.state === 'ok' ? 'cheer' : 'dizzy') : 'walk' };
    },
  },
  cesme: {
    c: [3, -2.5], spots: { vana: [-4.6, -0.6, 0.9], e1: [-1.8, -1.8, 0.9], e2: [0.4, -1.8, 0.9], e3: [2.6, -1.8, 0.9] }, looks: { e1: [-1.8, -1.8, 1.3], e2: [0.4, -1.8, 1.3], e3: [2.6, -1.8, 1.3], hasan: [4.8, 0.4, 2.6] }, actors: { hasan: [4.8, 0.4, -0.7] },
    build(g, x) {
      cyl(0.13, 0.13, 8.6, mat(0x8a9aa8, { metalness: 0.4 }), -0.4, 0.8, -1.8, g, 10).rotation.z = Math.PI / 2;
      for (const sx of [-4.6, -1.8, 0.4, 2.6]) { post(g, sx, -1.8, 0.75, STONE); cyl(0.2, 0.2, 0.3, mat(0x6f8090), sx, 0.8, -1.8, g, 10).rotation.z = Math.PI / 2; }
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 18), mat(0xd9534a)); wheel.position.set(-4.6, 1.15, -1.75); wheel.rotation.x = -1.2; g.add(wheel);
      box(1, 1.8, 0.8, mat(STONE), 4.2, 0.9, -1.8, g); box(1.4, 0.35, 0.9, mat(STONE), 4.2, 0.18, -0.95, g); box(0.12, 0.1, 0.4, mat(0xd8a45a), 4.2, 1.1, -1.25, g);
      if (x.state === 'ok') { const jet = cyl(0.05, 0.08, 0.75, mat(WATER), 4.2, 0.72, -1.05, g, 8); x.tick((t) => { jet.scale.x = jet.scale.z = 1 + Math.sin(t * 9) * 0.15; }); return; }
      const leak = x.vi === 0 ? 0.4 : 2.6;
      const drops = Array.from({ length: 5 }, () => ball(0.07, mat(WATER), leak, 0.6, -1.65, g, 6));
      cyl(0.55, 0.55, 0.03, mat(0x5a8ea8), leak, 0.04, -1.55, g, 16);
      x.tick((t) => drops.forEach((d, i) => { const k = (t * 1.1 + i / 5) % 1; d.position.y = 0.72 - k * k * 0.65; }));
    },
  },
  yamac: {
    c: [-9, -17], spots: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`c${i}`, [(i % 3 - 1) * 2.6 + (Math.floor(i / 3) - 1) * 1.1, -3.6 + Math.floor(i / 3) * 1.9, 0]])),
    looks: { ust: [-5.2, -4.6, 1.4], orta: [5.2, -1.7, 0.6], nermin: [-5.4, 0.4, 2.6] }, actors: { nermin: [-5.4, 0.4, 0.6] },
    build(g, x) {
      // Oluk: birinci durumda çapraz bir yol (4-5-6. çukurlar), ikincisinde alt sıra (7-8-9).
      const path = x.vi === 0 ? [[-4.6, -4.8], [-2.6, -1.7], [0, -1.7], [2.6, -1.7], [4, 0.6]] : [[4.6, -4.8], [3.4, -1.6], [-1.5, 0.2], [1.1, 0.2], [3.7, 0.2], [5.4, 1.4]];
      for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1], s = box(0.6, 0.03, Math.hypot(bx - ax, bz - az) + 0.4, mat(0x9a6a44), (ax + bx) / 2, 0.035, (az + bz) / 2, g); s.rotation.y = Math.atan2(bx - ax, bz - az); }
      for (let i = 0; i < 9; i++) cyl(0.5, 0.42, 0.08, mat(0x7a5236), (i % 3 - 1) * 2.6 + (Math.floor(i / 3) - 1) * 1.1, 0.05, -3.6 + Math.floor(i / 3) * 1.9, g, 14);
      for (let i = 0; i < 5; i++) ball(1 + (i % 2) * 0.4, mat(0x9bbf6a), -5 + i * 2.5, -0.2, -6, g, 10).scale.y = 0.8;
      const stop = x.state === 'ok' ? 0.45 : 1;
      const drops = Array.from({ length: 22 }, (_, i) => ball(0.09, mat(WATER), 0, 0, 0, g, 6));
      x.tick((t) => drops.forEach((d, i) => { const u = ((t * 0.12 + i / 22) % 1) * stop, k = u * (path.length - 1), j = Math.min(path.length - 2, Math.floor(k)), a = path[j], b = path[j + 1], f = k - j; d.position.set(a[0] + (b[0] - a[0]) * f, 0.14, a[1] + (b[1] - a[1]) * f); }));
    },
  },
  kitaplik: {
    c: [-12, 13], spots: { tamir: [3, -2.6, 1.1], ust: [-0.8, -2.6, 2], orta: [-0.8, -2.6, 1.25], alt: [-0.8, -2.6, 0.45] }, looks: { raf: [2.4, -2.6, 2], deniz: [-5, 0, 2.2], dede: [5, 0, 2.6] }, actors: { deniz: [-5, 0, 0.7], dede: [5, 0, -0.7] },
    build(g, x) {
      box(7.4, 2.7, 0.12, mat(DARK), 0.6, 1.35, -3.15, g);
      for (const y of [0.35, 1.15, 1.9, 2.7]) box(4.2, 0.09, 0.8, mat(WOOD), -0.8, y, -2.75, g);
      for (const sx of [-2.9, 1.3, 4.3]) box(0.14, 2.7, 0.8, mat(WOOD), sx, 1.35, -2.75, g);
      const shelf = box(2.9, 0.09, 0.8, mat(WOOD), 2.8, 1.15, -2.75, g);
      if (x.state !== 'ok') { shelf.rotation.z = -0.34; shelf.position.y = 0.75; const floor = at(g, 2.4, 0, -1.6); books(floor, [0x6b3b2a, 0xf2708f, 0x2f4d63, 0xffd25c, 0x39503a], 0.12); }
    },
  },
  tezgah: {
    c: [-15, -10], spots: { a1: [-3.4, -0.8, 0], a2: [-1.2, -1.3, 0], a3: [1, -1.3, 0], a4: [3.2, -0.8, 0], sergi: [5, -3, 0.8] }, looks: { kamis: [-2, -4, 0.8], usta: [-4.6, -3, 2.6] }, actors: { hasan: [-4.4, -3, 0.5, 'kneel'] },
    build(g, x) {
      for (const [i, p] of [[-3.4, -0.8], [-1.2, -1.3], [1, -1.3], [3.2, -0.8]].entries()) { cyl(0.6, 0.65, 0.14, mat(STONE), p[0], 0.07, p[1], g, 14); const n = sign(String(i + 1), 0.5, 0.5); n.rotation.x = -Math.PI / 2; n.position.set(p[0], 0.15, p[1]); g.add(n); }
      for (let i = 0; i < 14; i++) { const r = cyl(0.025, 0.035, 1.3 + (i % 3) * 0.2, mat(0xc9b056), -2.6 + (i % 7) * 0.16, 0.65, -4 + Math.floor(i / 7) * 0.2, g, 5); r.rotation.z = (i % 5 - 2) * 0.05; }
      box(1.4, 0.75, 0.9, mat(WOOD), 5, 0.38, -3, g); board(g, 'Sergi', 5, 2.1, -3.3, 0.9, 0.45);
      // Usta örerken sepet büyür: izleyen görür.
      const b = at(g, -3.2, 0, -3); MODEL.sepet(b);
      if (x.state !== 'ok') x.tick((t) => { b.scale.set(1, 0.3 + ((t * 0.15) % 1) * 0.9, 1); b.rotation.y = t; });
      else { b.position.set(5, 0.75, -3); }
    },
  },
  duvar: {
    c: [-1, -3], spots: Object.fromEntries(['nermin', 'dede', 'sevim', 'deniz', 'kemal'].map((id, i) => [id, [-5.6 + i * 2.8, -0.9, 0]])),
    looks: Object.fromEntries(['nermin', 'dede', 'sevim', 'deniz', 'kemal'].map((id, i) => [id, [-5.6 + i * 2.8, -2.2, 2.4]])),
    actors: Object.fromEntries(['nermin', 'dede', 'sevim', 'deniz', 'kemal'].map((id, i) => [id, [-5.6 + i * 2.8, -2.2, 0, id === 'kemal' ? 'wheel' : null]])),
    build(g, x) {
      box(13, 2, 0.25, mat(0xe9d2a8), 0, 2.2, -4.4, g); board(g, 'Meydan duvarı', 0, 3.5, -4.3, 2.6, 0.55);
      for (const sx of [-6.3, 6.3]) post(g, sx, -4.4, 1.3, STONE);
      // Bağlanan kart duvara asılır ve kişiyle arasında ip görünür.
      for (const [item, p] of Object.entries(x.S?.placed || x.solved)) {
        const i = ['nermin', 'dede', 'sevim', 'deniz', 'kemal'].indexOf(p.s), it = x.v.items.find((q) => q.id === item), px = -5.6 + i * 2.8;
        const card = sign(it.label, 1.3, 0.6); card.position.set(px, 2.3, -4.24); g.add(card);
        const a = new THREE.Vector3(px, 1, -1.5), b = new THREE.Vector3(px, 2, -4.2), len = a.distanceTo(b), s = cyl(0.025, 0.025, len, mat(0xd9534a), 0, 0, 0, g, 5);
        s.position.copy(a).add(b).multiplyScalar(0.5); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      }
    },
  },
  gazi: {
    c: [-12, -8], spots: { a1: [-3.4, -0.6, 0], a2: [-1.2, -1.1, 0], a3: [1, -1.1, 0], a4: [3.2, -0.6, 0] }, looks: { koltuk: [-4.4, -3.2, 1.3], kemal: [4.4, -3, 2.3] }, actors: { kemal: [4.4, -3, -0.4, 'wheel'] },
    build(g, x) {
      box(11, 3, 0.25, mat(0xdcebd2), 0, 1.5, -5, g); box(9, 0.04, 3.4, mat(0xb5684a), 0, 0.03, -3.2, g);
      for (const [i, p] of [[-3.4, -0.6], [-1.2, -1.1], [1, -1.1], [3.2, -0.6]].entries()) { cyl(0.55, 0.6, 0.1, mat(PAPER), p[0], 0.06, p[1], g, 14); const n = sign(String(i + 1), 0.45, 0.45); n.rotation.x = -Math.PI / 2; n.position.set(p[0], 0.13, p[1]); g.add(n); }
      box(0.9, 0.75, 0.9, mat(0x5a4a7a), 4.4, 0.38, -3.1, g); box(0.9, 1.1, 0.25, mat(0x5a4a7a), 4.4, 1.0, -3.55, g);
      const chair = at(g, -4.4, 0, -3.2); box(1.1, 0.5, 1, mat(0x5f9e8f), 0, 0.3, 0, chair); box(1.1, 0.9, 0.25, mat(0x5f9e8f), 0, 0.85, -0.4, chair); for (const s of [-0.6, 0.6]) box(0.18, 0.35, 0.9, mat(0x5f9e8f), s, 0.65, 0, chair);
      if (x.vi === 1) { const m = sign('Eski harita', 1.6, 1.1, '#e9d2a8'); m.position.set(-4.4, 1.9, -4.85); g.add(m); }
      board(g, 'Kemal Amca’nın salonu', 0, 3.3, -4.9, 3, 0.55);
    },
  },
  kursu: {
    c: [0, 6], spots: { guzel: [-4.6, -2.4, 0.3], koru: [0, -3.6, 0.3], gozet: [4.6, -2.4, 0.3] }, looks: { nermin: [6, 0.6, 2.6], kursu: [-6, 0.6, 1.5] }, actors: { nermin: [6, 0.6, -0.8] },
    build(g, x) {
      for (const [sx, sz, label] of [[-4.6, -2.4, 'güzelleşir'], [0, -3.6, 'ortak olan korunur'], [4.6, -2.4, 'birbirimizi gözetiriz']]) { cyl(1.1, 1.25, 0.3, mat(STONE), sx, 0.15, sz, g, 18); for (const s of [-1, 1]) post(g, sx + s * 1.1, sz - 0.9, 2.4, STONE); box(2.5, 0.16, 0.2, mat(STONE), sx, 2.4, sz - 0.9, g); board(g, `…${label}`, sx, 2.75, sz - 0.9, 2.3, 0.55); }
      box(1.1, 1.1, 0.7, mat(WOOD), -6, 0.55, 0.6, g); board(g, 'Vatan sevgisi önemlidir, çünkü…', -6, 1.55, 0.6, 1.6, 0.8);
      if (x.state === 'ok') for (let i = 0; i < 12; i++) { const c = box(0.14, 0.14, 0.02, mat([0xffd25c, 0xf59ac0, 0x9db4ff][i % 3]), -5.5 + i, 3, -2, g); x.tick((t) => { c.position.y = 3.4 - ((t * 0.7 + i * 0.3) % 1) * 3; c.rotation.set(t * 3 + i, t * 2, 0); }); }
    },
  },
};
