// İyilik Şehri — adadaki iş yerleri ve nesne biçimleri. Kurallar rules.js'te, metinler content.js'te.
import * as THREE from './assets/three/three.module.js';
const CPU = { willReadFrequently: true }; // GPU sıfırlanınca doku tuvalleri silinmesin
import * as W from './world.js';

const { mat, box, cyl, ball } = W;
const g0 = () => new THREE.Group();
const at = (parent, x, y, z) => { const g = g0(); g.position.set(x, y, z); parent.add(g); return g; };
const WOOD = 0xc08a5a, DARK = 0x6b4a32, STONE = 0xbdb6aa, PAPER = 0xfff6e0, GREEN = 0x66bb4e, WATER = 0x4fb4e0;
const post = (parent, x, z, h, color = DARK) => cyl(0.07, 0.09, h, mat(color), x, h / 2, z, parent, 8);
const stool = (p) => { box(0.7, 0.1, 0.7, mat(WOOD), 0, 0.55, 0, p); for (const x of [-0.26, 0.26]) for (const z of [-0.26, 0.26]) box(0.08, 0.52, 0.08, mat(DARK), x, 0.26, z, p); };
const bowl = (p, fill, y = 0) => { cyl(0.34, 0.22, 0.2, mat(0xfdf6e6), 0, y + 0.1, 0, p, 14); cyl(0.29, 0.29, 0.05, mat(fill), 0, y + 0.2, 0, p, 14); };
const books = (p, colors, h) => colors.forEach((c, i) => box(0.16, h - (i % 2) * 0.05, 0.42, mat(c), -0.4 + i * 0.18, (h - (i % 2) * 0.05) / 2, 0, p));
const sapl = (p, s = 1) => { cyl(0.04, 0.06, 0.6 * s, mat(0x9a6a46), 0, 0.3 * s, 0, p, 6); ball(0.24 * s, mat(GREEN), 0, 0.68 * s, 0, p, 8); ball(0.15 * s, mat(0x7fcf62), 0.15 * s, 0.55 * s, 0.05, p, 8); };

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

// ——— duruma göre görünen nesneler
const catAt = (p, color, s) => p.add(W.cat(color, s));
const pile = (p, n, r, make) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = r * Math.sqrt((i + 0.5) / n); make(Math.cos(a) * d, Math.sin(a) * d, i); } };
const plinth = (p) => { cyl(1.1, 1.25, 0.3, mat(STONE), 0, 0.15, 0, p, 18); for (const s of [-1, 1]) post(p, s * 1.1, -0.9, 1.6, STONE); box(2.5, 0.16, 0.2, mat(STONE), 0, 1.6, -0.9, p); };
const sun = (p) => { ball(0.28, mat(0xffd25c, { emissive: 0xffb020, emissiveIntensity: 0.5 }), 0, 2.1, -0.9, p, 12); };
const heart = (p) => { for (const s of [-1, 1]) ball(0.2, mat(0xf2708f), s * 0.14, 2.12, -0.9, p, 10); const t = cyl(0.01, 0.3, 0.34, mat(0xf2708f), 0, 1.92, -0.9, p, 10); t.rotation.x = Math.PI; };
const roof = (p) => { for (const s of [-1, 1]) { const r = box(0.55, 0.08, 0.3, mat(0xd9694c), s * 0.22, 2.05, -0.9, p); r.rotation.z = -s * 0.6; } };
Object.assign(MODEL, {
  'yavru': (p) => catAt(p, 0xf0a654, 0.75),
  'yavru-islak': (p, tick) => { const c = W.cat(0x8a7a70, 0.75); p.add(c); tick((t) => { c.rotation.z = Math.sin(t * 28) * 0.035; }); },
  'anne': (p) => catAt(p, 0xd98a3c, 1.15),
  'kutu': (p) => { box(0.95, 0.06, 0.75, mat(0xc9954e), 0, 0.03, 0, p); for (const [x, z, w, d] of [[0, -0.36, 0.95, 0.05], [0, 0.36, 0.95, 0.05], [-0.45, 0, 0.05, 0.75], [0.45, 0, 0.05, 0.75]]) box(w, 0.34, d, mat(0xc9954e), x, 0.2, z, p); box(0.78, 0.1, 0.6, mat(0xf2a0a0), 0, 0.12, 0, p); },
  'varil': (p) => { cyl(0.55, 0.5, 1.1, mat(0x9a6a46), 0, 0.55, 0, p, 14); for (const y of [0.3, 0.85]) cyl(0.57, 0.57, 0.07, mat(0x3f5058), 0, y, 0, p, 14); },
  'sacak': (p) => { for (const x of [-1.3, 1.3]) post(p, x, -0.9, 2.2, WOOD); const r = box(3.2, 0.1, 1.9, mat(0xd9694c), 0, 2.25, 0, p); r.rotation.x = 0.14; box(3, 0.04, 1.7, mat(0xd8c7a6), 0, 0.03, 0, p); },
  'yagmur': (p, tick) => { const drops = []; pile(p, 34, 2.6, (x, z, i) => drops.push(cyl(0.012, 0.012, 0.28, mat(WATER), x, 1 + (i % 9) * 0.35, z, p, 4))); tick((t) => drops.forEach((d, i) => { d.position.y = 3.2 - ((t * 2.4 + i * 0.37) % 3.1); })); },
  'semsiye': (p) => { post(p, 0, 0, 1.6); cyl(0.06, 1.15, 0.45, mat(0xe4573f), 0, 1.75, 0, p, 16); },
  'teneke': (p) => { cyl(0.28, 0.28, 0.55, mat(0x9aa7b0, { metalness: 0.5 }), 0, 0.28, 0, p, 12); cyl(0.3, 0.3, 0.05, mat(0x6b7880), 0, 0.56, 0, p, 12); },
  'sandik': (p) => { box(1.2, 0.8, 0.9, mat(0xc9954e), 0, 0.4, 0, p); for (const y of [0.2, 0.62]) box(1.24, 0.1, 0.94, mat(DARK), 0, y, 0, p); },
  'su-birikinti': (p) => { cyl(1.1, 1.1, 0.03, mat(WATER, { transparent: true, opacity: 0.75 }), 0, 0.03, 0, p, 20); box(0.25, 0.25, 0.8, mat(STONE), -0.9, 0.3, -0.3, p); },
  'parcalar': (p) => pile(p, 11, 0.95, (x, z, i) => { const s = box(0.3, 0.09, 0.2, mat(0xc4654a), x, 0.07, z, p); s.rotation.set(i * 0.3, i, i * 0.2); }),
  'cali': (p) => { for (const [x, z, r] of [[0, 0, 0.6], [0.6, 0.1, 0.45], [-0.55, 0.15, 0.4]]) ball(r, mat(0x4f9a44), x, r * 0.75, z, p, 10); },
  // Kesekli toprak yığını: düz koni, yerde duran kapak gibi görünüyordu.
  'toprak-yigini': (p) => { for (const [x, z, r, c] of [[0, 0, 0.5, 0x6e4a30], [0.42, 0.12, 0.34, 0x7d5636], [-0.4, 0.18, 0.36, 0x654329], [0.08, -0.36, 0.34, 0x7d5636], [0.05, 0.42, 0.22, 0x6e4a30], [-0.7, -0.15, 0.13, 0x7d5636], [0.76, -0.22, 0.12, 0x654329], [0.5, 0.52, 0.1, 0x6e4a30]]) ball(r, mat(c), x, r * 0.55, z, p, 7); },
  'toprak': (p) => { cyl(0.05, 0.32, 0.26, mat(0x6e4a30), 0, 0.13, 0, p, 10); },
  'toprak-dolu': (p) => { cyl(0.27, 0.27, 0.1, mat(0x6e4a30), 0, 0.05, 0, p, 14); },
  'top': (p) => { ball(0.3, mat(0xe4573f, { roughness: 0.4 }), 0, 0.3, 0, p, 14); const s = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 24), mat(0xfff6e0)); s.position.y = 0.3; s.rotation.x = 1.2; p.add(s); },
  'saksi-bos': (p) => { cyl(0.4, 0.27, 0.5, mat(0xc4654a), 0, 0.25, 0, p, 14); cyl(0.33, 0.33, 0.04, mat(0x3a241a), 0, 0.49, 0, p, 14); },
  'camasir-yer': (p) => pile(p, 8, 0.85, (x, z, i) => { const c = box(0.55, 0.07, 0.4, mat([0xe9eef5, 0x7fb7d6, 0xf6d04d, 0xf2a0a0][i % 4]), x, 0.05 + i * 0.008, z, p); c.rotation.y = i; box(0.2, 0.02, 0.15, mat(0x7a5a3a), x + 0.1, 0.1 + i * 0.008, z, p); }),
  'tekne': (p) => { cyl(0.75, 0.6, 0.45, mat(0x8a9aa8), 0, 0.23, 0, p, 18); cyl(0.68, 0.68, 0.05, mat(WATER), 0, 0.44, 0, p, 18); },
  'ip-direk': (p) => { for (const x of [-1.6, 1.6]) post(p, x, 0, 1.7, WOOD); box(3.2, 0.035, 0.035, mat(PAPER), 0, 1.62, 0, p); },
  'camasir-ip': (p, tick) => { const all = [0xe9eef5, 0x7fb7d6, 0xf6d04d, 0xf2a0a0].map((c, i) => box(0.55, 0.75, 0.05, mat(c), -1.05 + i * 0.7, 1.22, 0, p)); tick((t) => all.forEach((c, i) => { c.rotation.x = Math.sin(t * 2 + i) * 0.18; })); },
  'meyve-yer': (p) => pile(p, 14, 1.1, (x, z, i) => { const a = W.goods(i % 3 ? 'apple' : 'fig'); a.position.set(x, 0.18, z); p.add(a); }),
  'kasa': (p) => { box(0.95, 0.08, 0.7, mat(WOOD), 0, 0.04, 0, p); for (const [x, z, w, d] of [[0, -0.33, 0.95, 0.06], [0, 0.33, 0.95, 0.06], [-0.45, 0, 0.06, 0.7], [0.45, 0, 0.06, 0.7]]) box(w, 0.3, d, mat(WOOD), x, 0.2, z, p); },
  'kasa-dolu': (p) => { MODEL.kasa(p); pile(p, 9, 0.35, (x, z, i) => { const a = W.goods(i % 3 ? 'apple' : 'fig'); a.position.set(x, 0.3, z); p.add(a); }); },
  'tezgah': (p) => { box(2.6, 0.14, 1.2, mat(WOOD), 0, 0.83, 0, p); for (const x of [-1.15, 1.15]) for (const z of [-0.45, 0.45]) box(0.12, 0.8, 0.12, mat(DARK), x, 0.4, z, p); for (const x of [-1.2, 1.2]) post(p, x, -0.55, 2.1, WOOD); for (let i = 0; i < 6; i++) box(0.46, 0.08, 1.1, mat(i % 2 ? 0xfff6e0 : 0xe4573f), -1.15 + i * 0.46, 2.12, -0.2, p); },
  'bisiklet': (p) => { for (const x of [-0.5, 0.5]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 6, 20), mat(0x2f3338)); w.position.set(x, 0.38, 0); p.add(w); } box(0.95, 0.07, 0.07, mat(0x2f8f86), 0, 0.55, 0, p); box(0.07, 0.45, 0.07, mat(0x2f8f86), 0.42, 0.72, 0, p); box(0.36, 0.06, 0.06, mat(DARK), 0.42, 0.95, 0, p); box(0.28, 0.08, 0.14, mat(DARK), -0.35, 0.72, 0, p); },
  'bisiklet-yatik': (p) => { const g = at(p, 0, 0.12, 0); MODEL.bisiklet(g); g.rotation.x = -1.35; },
  'zil': (p) => { post(p, 0, 0, 0.3); ball(0.3, mat(0xf3c04b, { metalness: 0.6, roughness: 0.35 }), 0, 0.5, 0, p, 14).scale.set(1, 0.9, 1); cyl(0.36, 0.36, 0.07, mat(0xd9a23a, { metalness: 0.6 }), 0, 0.34, 0, p, 16); ball(0.07, mat(DARK), 0, 0.82, 0, p, 8); },
  'zil-diregi': (p) => { cyl(0.45, 0.55, 0.14, mat(STONE), 0, 0.07, 0, p, 14); },
  'duvar-kirli': (p) => { box(3, 1.7, 0.22, mat(0xe9d2a8), 0, 0.85, 0, p); pile(p, 9, 1.2, (x, z, i) => { const d = box(0.55, 0.1, 0.02, mat([0x6b4a32, 0x3f5058, 0x7a4a9a][i % 3]), x, 0.85 + z * 0.5, 0.13, p); d.rotation.z = i; }); },
  'cop': (p) => pile(p, 12, 1.2, (x, z, i) => { if (i % 3) box(0.22, 0.2, 0.22, mat([0x9aa7b0, 0x7fb7d6, 0xf6d04d][i % 3]), x, 0.11, z, p).rotation.y = i; else ball(0.27, mat(0x4a5560), x, 0.24, z, p, 8); }),
  'dal': (p) => { const d = cyl(0.14, 0.22, 2.6, mat(0x9a6a46), 0, 0.25, 0, p, 8); d.rotation.z = Math.PI / 2; for (const [x, z] of [[-1, 0.2], [-0.5, -0.25], [-1.35, -0.1]]) ball(0.35, mat(0x4f9a44), x, 0.4, z, p, 8); },
  'odun': (p) => pile(p, 16, 0.9, (x, z, i) => { const l = cyl(0.13, 0.13, 0.85, mat(0x9a6a46), x, 0.14 + (i % 3) * 0.22, z, p, 8); l.rotation.z = Math.PI / 2; l.rotation.y = (i % 2) * 0.5; }),
  'tente': (p) => { const c = box(3, 0.08, 1.8, mat(0xe4573f), 0, 0.3, 0, p); c.rotation.z = 0.14; for (const x of [-0.8, 0.8]) box(0.5, 0.09, 1.8, mat(PAPER), x, 0.33 + x * 0.14, 0, p).rotation.z = 0.14; const d = cyl(0.06, 0.06, 2.2, mat(DARK), 0.3, 0.16, 0.95, p, 8); d.rotation.z = Math.PI / 2 - 0.1; },
  'camur': (p) => pile(p, 7, 1.2, (x, z, i) => { cyl(0.6 - (i % 3) * 0.12, 0.65, 0.08 + (i % 2) * 0.05, mat(0x7a5a3a), x, 0.05, z, p, 14); }),
  'saksi-yatik': (p) => { const g = at(p, 0, 0.28, 0); MODEL['saksi-bos'](g); g.rotation.z = 1.5; pile(p, 5, 0.4, (x, z) => ball(0.08, mat(0x6e4a30), x + 0.45, 0.07, z, p, 6)); },
  'cit-yatik': (p) => { const g = at(p, 0, 0.1, 0); for (let i = 0; i < 7; i++) box(0.12, 0.09, 0.9, mat(PAPER), -1.5 + i * 0.5, 0, 0, g); for (const z of [-0.2, 0.2]) box(3.2, 0.07, 0.09, mat(WOOD), 0, 0.08, z, g); },
  // İşi bitmiş hâller: sonuçta yapılanın kendisi görünür.
  'duvar-temiz': (p) => { box(3, 1.7, 0.22, mat(0xfdf6e6), 0, 0.85, 0, p); for (const [i, c] of [0xe4573f, 0xf2a23c, 0xffd25c, 0x66bb4e, 0x5ac0e0].entries()) { const a = new THREE.Mesh(new THREE.TorusGeometry(1.15 - i * 0.16, 0.08, 6, 24, Math.PI), mat(c)); a.position.set(0, 0.2, 0.14); p.add(a); } },
  'torba-sirasi': (p) => { for (let i = 0; i < 5; i++) { ball(0.27, mat(0x4a5560), -1 + i * 0.5, 0.26, 0, p, 10).scale.set(1, 1.1, 1); cyl(0.05, 0.09, 0.14, mat(0xf6d04d), -1 + i * 0.5, 0.58, 0, p, 8); } },
  'odun-istif': (p) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const l = cyl(0.14, 0.14, 0.8, mat(i % 2 ? 0x9a6a46 : 0xb58256), -0.7 + i * 0.29 + r * 0.14, 0.15 + r * 0.25, 0, p, 10); l.rotation.x = Math.PI / 2; } },
  'dal-kenar': (p) => { const g = at(p, 0, 0, -0.9); const d = cyl(0.12, 0.18, 1.8, mat(0x9a6a46), 0, 0.18, 0, g, 8); d.rotation.z = Math.PI / 2; for (const x of [-0.7, -0.2, 0.4]) { const a = cyl(0.04, 0.06, 0.4, mat(0x9a6a46), x, 0.38, 0, g, 6); a.rotation.z = 0.5; } },
  // Yer örtüsü: yemekler çimende değil, örtünün üstünde durur.
  'ortu': (p) => { box(11, 0.04, 1.6, mat(0xfff4e0), 0, 0.02, 0, p); for (let i = 0; i < 11; i += 2) box(0.5, 0.045, 1.6, mat(0xd9574a), -5 + i, 0.022, 0, p); },
  'tamam': (p) => { cyl(0.5, 0.55, 0.06, mat(0x7fcf62), 0, 0.03, 0, p, 16); const a = box(0.16, 0.08, 0.42, mat(PAPER), -0.14, 0.09, 0.05, p); a.rotation.y = -0.75; const b = box(0.16, 0.08, 0.68, mat(PAPER), 0.14, 0.09, -0.04, p); b.rotation.y = 0.65; },
  'kaide-guzel': (p) => { plinth(p); sun(p); },
  'kaide-koru': (p) => { plinth(p); roof(p); },
  'kaide-gozet': (p) => { plinth(p); heart(p); },
  'oyuncak': (p) => { ball(0.28, mat(0xc9954e), 0, 0.3, 0, p, 12); ball(0.2, mat(0xc9954e), 0, 0.7, 0, p, 12); for (const x of [-0.14, 0.14]) ball(0.08, mat(0xc9954e), x, 0.88, 0, p, 8); },
  'yastik': (p) => { box(0.75, 0.22, 0.5, mat(0x9db4ff), 0, 0.12, 0, p); box(0.55, 0.05, 0.32, mat(PAPER), 0, 0.26, 0, p); },
  'seker': (p) => { ball(0.22, mat(0xf2708f), 0, 0.25, 0, p, 12); for (const s of [-1, 1]) { const c = cyl(0.01, 0.16, 0.24, mat(0xffd25c), s * 0.3, 0.25, 0, p, 8); c.rotation.z = s * Math.PI / 2; } },
});

const person3 = (p, x, z, c) => { cyl(0.16, 0.24, 0.55, mat(c), x, 0.28, z, p, 10); ball(0.19, mat(0xf2c9a0), x, 0.74, z, p, 10); };
Object.assign(MODEL, {
  'torba': (p) => { box(0.5, 0.5, 0.3, mat(0xd8b98a), 0, 0.25, 0, p); const h = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 14, Math.PI), mat(DARK)); h.position.y = 0.5; p.add(h); },
  'torba-dolu': (p) => { MODEL.torba(p); for (const x of [-0.14, 0.12]) { const a = W.goods('apple'); a.position.set(x, 0.56, 0); p.add(a); } },
  'elma-yer': (p) => pile(p, 10, 0.9, (x, z) => { const a = W.goods('apple'); a.position.set(x, 0.18, z); p.add(a); }),
  'elarabasi': (p) => { box(1, 0.35, 0.7, mat(0x2f8f86), 0, 0.5, 0, p); const w = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 6, 16), mat(0x2f3338)); w.position.set(0.6, 0.26, 0); p.add(w); for (const z of [-0.28, 0.28]) box(0.8, 0.06, 0.06, mat(WOOD), -0.8, 0.55, z, p); },
  'araba-camur': (p) => { MODEL.elarabasi(p); cyl(0.75, 0.85, 0.12, mat(0x7a5a3a), 0.55, 0.06, 0, p, 16); pile(p, 3, 0.3, (x, z) => box(0.34, 0.3, 0.34, mat(0xd8b98a), x, 0.82, z, p)); },
  'basamak': (p) => { W.house(p, { x: 0, z: -2.0, w: 4.4, d: 3.2, h: 2.6, wall: 0xfbe6c2, roof: 0xc9583f, bare: true }); box(2.4, 0.3, 0.8, mat(STONE), 0, 0.15, 0, p); box(1.1, 2.06, 0.08, mat(PAPER), 0, 1.3, -0.38, p); box(0.9, 1.9, 0.1, mat(0x2f8f86), 0, 1.25, -0.34, p); ball(0.06, mat(0xf3c04b), 0.3, 1.2, -0.27, p, 8); for (const s of [-1.45, 1.45]) { box(0.8, 0.85, 0.08, mat(PAPER), s, 1.55, -0.39, p); box(0.66, 0.71, 0.1, W.windowMat(), s, 1.55, -0.38, p); box(0.06, 0.71, 0.12, mat(PAPER), s, 1.55, -0.38, p); box(0.9, 0.16, 0.2, mat(0x9a6a46), s, 1.05, -0.33, p); for (let i = 0; i < 4; i++) ball(0.09, mat(i % 2 ? 0xef6a6a : 0xffd25c), s - 0.3 + i * 0.2, 1.18, -0.3, p, 8); } },
  // Susamlı simit, kâğıdın üstünde.
  'simit': (p) => { box(0.75, 0.02, 0.75, mat(PAPER), 0, 0.02, 0, p).rotation.y = 0.5; const t = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.085, 10, 28), mat(0xa9601f)); t.rotation.x = Math.PI / 2; t.position.y = 0.12; p.add(t); for (let i = 0; i < 22; i++) { const a = i * 0.29, r = 0.25 + (i % 3 - 1) * 0.045; ball(0.02, mat(0xfff0c8), Math.cos(a) * r, 0.2, Math.sin(a) * r, p, 5).scale.set(1.5, 0.7, 0.8); } },
  // Açık hırka: iki ön, iki kol, V yaka, düğmeler; yere serili ve hafif dik.
  'hirka': (p) => { const g = at(p, 0, 0.12, 0); g.rotation.x = 0.35; const wool = mat(0x3f6fc0), trim = mat(0xf6e7c1); for (const s of [-1, 1]) { box(0.34, 0.08, 0.72, wool, s * 0.19, 0, 0.04, g); const arm = box(0.17, 0.07, 0.68, wool, s * 0.52, 0, 0.04, g); arm.rotation.y = s * 0.45; box(0.19, 0.08, 0.09, trim, s * 0.66, 0.005, 0.34, g).rotation.y = s * 0.45; const v = box(0.07, 0.09, 0.36, trim, s * 0.09, 0.01, -0.18, g); v.rotation.y = s * 0.5; } box(0.07, 0.09, 0.42, trim, 0, 0.01, 0.2, g); box(0.74, 0.085, 0.09, trim, 0, 0.005, 0.4, g); for (const z of [0.06, 0.2, 0.32]) ball(0.035, mat(0x6b4526), 0, 0.07, z, g, 7); },
  'bank': (p) => { box(1.9, 0.12, 0.55, mat(WOOD), 0, 0.45, 0, p); box(1.9, 0.45, 0.1, mat(WOOD), 0, 0.85, -0.28, p); for (const x of [-0.8, 0.8]) box(0.12, 0.45, 0.45, mat(DARK), x, 0.22, 0, p); },
  'kap': (p) => { const b = box(0.45, 0.16, 0.3, mat(0xe4573f), 0.45, 0.1, 0.2, p); b.rotation.z = 2.8; box(0.3, 0.07, 0.24, mat(0xd99a52), -0.1, 0.05, 0.35, p); },
  'kova-su': (p) => { MODEL.kova(p); cyl(0.27, 0.27, 0.04, mat(WATER), 0, 0.45, 0, p, 14); },
  'kazik': (p) => { box(0.14, 1.2, 0.14, mat(WOOD), 0, 0.6, 0, p); cyl(0, 0.1, 0.16, mat(DARK), 0, 0.06, 0, p, 6).rotation.x = Math.PI; },
  'fidan-kuru': (p) => p.add(W.sapling('kuru')), 'fidan-yatik': (p) => p.add(W.sapling('yatik')), 'fidan-iyi': (p) => p.add(W.sapling('iyi')),
  'izler': (p) => pile(p, 9, 1.1, (x, z, i) => { const f = box(0.16, 0.02, 0.3, mat(0x8a6a4a), x, 0.02, z, p); f.rotation.y = i; }),
  'tas': (p) => pile(p, 9, 0.8, (x, z, i) => ball(0.14 + (i % 3) * 0.05, mat(STONE), x, 0.1, z, p, 7)),
  'cukur': (p) => { cyl(0.55, 0.65, 0.08, mat(0x3a241a), 0, 0.04, 0, p, 16); pile(p, 6, 0.25, (x, z) => ball(0.12, mat(0x6e4a30), x + 0.75, 0.08, z, p, 6)); },
  'ruzgar': (p, tick) => { const all = []; pile(p, 14, 2.2, (x, z, i) => all.push([box(0.16, 0.02, 0.1, mat(i % 2 ? 0xd9a23a : 0x9abf4a), x, 0.4 + (i % 5) * 0.25, z, p), x, i])); tick((t) => all.forEach(([l, x, i]) => { l.position.x = x + ((t * 1.8 + i * 0.37) % 3) - 1.5; l.rotation.set(t * 4 + i, t * 3, 0); })); },
  'kamera': (p) => { for (const a of [-0.35, 0, 0.35]) { const l = cyl(0.03, 0.03, 1.1, mat(DARK), a, 0.5, 0, p, 5); l.rotation.z = a * 0.7; } box(0.55, 0.36, 0.3, mat(0x3f5058), 0, 1.2, 0, p); cyl(0.12, 0.12, 0.2, mat(0x8fd0ea), 0, 1.2, -0.22, p, 10).rotation.x = Math.PI / 2; },
  'kopek': (p, tick) => { const d = at(p, 0, 0, 0); ball(0.26, mat(0xd8a45a), 0, 0.3, 0, d, 10).scale.set(1.3, 1, 1); ball(0.19, mat(0xd8a45a), 0.34, 0.55, 0, d, 10); for (const z of [-0.14, 0.14]) ball(0.07, mat(0x8a5f30), 0.34, 0.7, z, d, 6); const t = cyl(0.02, 0.05, 0.3, mat(0x8a5f30), -0.38, 0.45, 0, d, 6); t.rotation.z = 0.9; tick((tm) => { d.position.y = Math.abs(Math.sin(tm * 5)) * 0.16; t.rotation.x = Math.sin(tm * 14) * 0.6; }); },
  'filiz': (p) => { cyl(0.02, 0.03, 0.3, mat(GREEN), 0, 0.15, 0, p, 6); for (const s of [-1, 1]) ball(0.1, mat(0x7fcf62), s * 0.1, 0.33, 0, p, 8).scale.set(1.4, 0.4, 0.8); },
  // Yaşanan sahneler: konuşan (yükselen söz noktaları), oynayan (gidip gelen top), yükü dağılan, ve rüzgârda eğilen filize örtü geren.
  'soz-noktalari': (p, tick) => { const d = [0, 1, 2].map((i) => ball(0.09, mat(0xfffdf4), i * 0.24 - 0.24, 2.9, 0, p, 10)); tick((t) => d.forEach((b, i) => { const k = (t * 1.1 - i * 0.22) % 1; b.position.y = 2.75 + Math.max(0, Math.sin(k * Math.PI)) * 0.22; b.scale.setScalar(0.7 + Math.max(0, Math.sin(k * Math.PI)) * 0.6); })); },
  'oyun-topu': (p, tick) => { const b = ball(0.2, mat(0xe4573f), 0, 0.3, 0, p, 12); tick((t) => { const k = Math.sin(t * 2.4); b.position.set(k * 0.85, 0.22 + Math.abs(Math.cos(t * 4.8)) * 0.75, 0); b.rotation.z = -t * 5; }); },
  'yuk-dagilmis': (p) => { for (const [x, z, r, c] of [[0.9, 0.6, 0.4, 0xc08a5a], [1.4, 0.2, -0.7, 0xb07a4a], [-0.9, 0.9, 1.1, 0xc08a5a]]) { const b = box(0.42, 0.34, 0.42, mat(c), x, 0.18, z, p); b.rotation.set(r * 0.25, r, r * 0.3); } for (let i = 0; i < 5; i++) { const a = W.goods('apple'); a.position.set(-0.5 + i * 0.42, 0.14, 1.15 + (i % 2) * 0.25); p.add(a); } },
  'filiz-ortu': (p, tick) => { const s = at(p, 0, 0, 0), y = W.sapling('iyi'); y.scale.setScalar(0.55); s.add(y); const c = box(1.2, 0.04, 0.9, mat(0xf2d8a0), 0.25, 1.35, 0, p); for (const x of [-0.35, 0.85]) post(p, x, -0.35, 1.35); tick((t) => { s.rotation.z = 0.12 + Math.sin(t * 2.6) * 0.13; c.rotation.z = Math.sin(t * 2.2) * 0.08; }); },
  'filiz-tas': (p) => { MODEL.filiz(p); for (let i = 0; i < 9; i++) ball(0.11, mat(STONE), Math.cos(i * 0.7) * 0.45, 0.08, Math.sin(i * 0.7) * 0.45, p, 7); },
  'kum': (p) => { MODEL.kova(p); cyl(0.05, 0.26, 0.22, mat(0xe9d2a8), 0, 0.55, 0, p, 12); },
  'kumlu': (p) => pile(p, 30, 1.1, (x, z) => box(0.07, 0.02, 0.07, mat(0xe9d2a8), x * 0.45, 0.01, z, p)),
  'yaprak': (p) => pile(p, 22, 0.9, (x, z, i) => { const l = box(0.22, 0.02, 0.14, mat(i % 2 ? 0xd9a23a : 0xc4654a), x * 0.6, 0.22 + (i % 3) * 0.02, z, p); l.rotation.y = i; }),
  'kapi': (p) => { W.house(p, { x: 0, z: -1.9, w: 7.8, d: 3.5, h: 2.8, wall: 0xfbe6c2, roof: 0xb5684a, bare: true }); box(1.5, 2.32, 0.1, mat(PAPER), 0, 1.16, -0.1, p); box(1.9, 0.05, 0.8, mat(0xb5484a), 0, 0.03, 0.45, p); box(2.1, 0.1, 0.9, mat(0x5f9e8f), 0, 2.55, 0.25, p).rotation.x = 0.2; box(0.8, 0.85, 0.08, mat(PAPER), 2.6, 1.55, -0.13, p); box(0.66, 0.71, 0.1, W.windowMat(), 2.6, 1.55, -0.12, p); box(1.3, 2.2, 0.14, mat(0x8a5f30), 0, 1.1, 0, p); ball(0.07, mat(0xf3c04b), 0.45, 1.1, 0.12, p, 8); box(0.2, 0.3, 0.08, mat(DARK), 0.95, 1.4, 0, p); box(0.55, 0.4, 0.04, mat(PAPER), 0, 1.7, 0.1, p); },
  'pencere': (p) => { box(1.6, 2.4, 0.2, mat(0xfbe6c2), 0, 1.2, -0.2, p); box(1.1, 0.9, 0.1, mat(0x8fd0ea), 0, 1.6, -0.05, p); box(1.3, 0.12, 0.45, mat(DARK), 0, 1.05, 0.05, p); },
  'masa': (p) => { box(2.9, 0.14, 1, mat(WOOD), 0, 0.83, 0, p); for (const x of [-1.3, 1.3]) for (const z of [-0.4, 0.4]) box(0.12, 0.8, 0.12, mat(DARK), x, 0.4, z, p); },
  'vana': (p) => { cyl(0.12, 0.14, 0.8, mat(0x8a9aa8), 0, 0.4, 0, p, 10); const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 20), mat(0xe4573f)); w.rotation.x = Math.PI / 2; w.position.y = 0.85; p.add(w); box(0.6, 0.06, 0.08, mat(0xe4573f), 0, 0.85, 0, p); },
  'boru-hat': (p) => { cyl(0.13, 0.13, 8.4, mat(0x8a9aa8, { metalness: 0.4 }), -0.4, 0.45, 0, p, 10).rotation.z = Math.PI / 2; for (const x of [-2.5, 0.6, 2.6]) cyl(0.18, 0.18, 0.22, mat(0x3f5058), x, 0.45, 0, p, 10).rotation.z = Math.PI / 2; },
  'fiskiye': (p, tick) => { const d = []; for (let i = 0; i < 18; i++) d.push(ball(0.06, mat(WATER), 0, 1, 0, p, 6)); tick((t) => d.forEach((b, i) => { const k = (t * 0.9 + i / 18) % 1, a = i * 2.1; b.position.set(Math.cos(a) * k * 0.9, 1.1 + Math.sin(k * Math.PI) * 0.9 - k * 0.5, Math.sin(a) * k * 0.9); })); },
  'firca': (p) => { box(0.6, 0.12, 0.18, mat(WOOD), 0, 0.2, 0, p); for (let i = 0; i < 6; i++) box(0.05, 0.14, 0.14, mat(0xd9b44a), -0.24 + i * 0.095, 0.07, 0, p); },
  'raf': (p) => { for (const y of [0.28, 0.98, 1.68, 2.4]) box(6.2, 0.1, 0.55, mat(WOOD), 0, y, 0, p); for (const x of [-3.1, -1.05, 1.05, 3.1]) box(0.12, 2.45, 0.55, mat(DARK), x, 1.22, 0, p); },
  'kamis': (p) => { for (let i = 0; i < 7; i++) { const c = cyl(0.025, 0.025, 1.2, mat(0xd9b44a), 0, 0.06 + (i % 3) * 0.05, -0.2 + i * 0.065, p, 5); c.rotation.z = Math.PI / 2 + (i % 2) * 0.06; } },
  'atolye': (p) => { const wood = mat(WOOD); for (const x of [-2.9, 2.9]) for (const z of [-0.9, 0.9]) cyl(0.08, 0.1, 2.5, wood, x, 1.25, z, p, 10); box(6, 1.9, 0.12, mat(0xe9d2a8), 0, 0.95, -0.98, p); for (const s of [-1, 1]) box(6.3, 0.1, 1.3, mat(0xc4654a), 0, 2.72, s * 0.58, p).rotation.x = s * 0.34; box(6, 0.1, 0.1, wood, 0, 1.95, -0.86, p);
    for (const [i, x] of [-2.2, -1.1, 0, 1.1, 2.2].entries()) { const k = 0.8 + (i % 2) * 0.25; cyl(0.3 * k, 0.21 * k, 0.32 * k, mat(i % 2 ? 0xc9954e : 0xb98145), x, 1.45, -0.8, p, 14); const h = new THREE.Mesh(new THREE.TorusGeometry(0.24 * k, 0.03, 6, 16, Math.PI), mat(0x8a5f30)); h.position.set(x, 1.45 + 0.16 * k, -0.8); p.add(h); }
    for (const x of [-2.5, 2.4]) for (let i = 0; i < 9; i++) { const r = cyl(0.025, 0.03, 1.5, mat(i % 2 ? 0xd9b44a : 0xc9a03c), x + (i % 3) * 0.1 - 0.1, 0.75, -0.55 + Math.floor(i / 3) * 0.1, p, 5); r.rotation.z = (i % 3 - 1) * 0.07; } box(4.6, 0.03, 2.4, mat(0xb5684a), 0, 0.02, 0.5, p); box(4.0, 0.035, 1.9, mat(0xe9c48e), 0, 0.025, 0.5, p); },
  'tezgah-alcak': (p) => { box(2.6, 0.12, 1, mat(WOOD), 0, 0.5, 0, p); for (const x of [-1.15, 1.15]) box(0.14, 0.5, 0.8, mat(DARK), x, 0.25, 0, p); },
  'sepet-yarim': (p) => { MODEL.sepet(p); box(0.22, 0.3, 0.1, mat(0x3a241a), 0, 0.25, 0.37, p); },
  'sap': (p) => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 18, Math.PI), mat(0x8a5f30)); h.position.y = 0.1; p.add(h); },
  'toprak-kare': (p) => { box(1.6, 0.12, 1.2, mat(0x6e4a30), 0, 0.06, 0, p); for (const x of [-0.8, 0.8]) box(0.1, 0.22, 1.3, mat(WOOD), x, 0.11, 0, p); },
  'direk': (p) => { cyl(0.45, 0.55, 0.2, mat(STONE), 0, 0.1, 0, p, 14); cyl(0.05, 0.07, 2.9, mat(0x8a9aa8), 0, 1.45, 0, p, 8); ball(0.09, mat(0xf3c04b), 0, 2.95, 0, p, 8); },
  'bayrak-katli': (p) => { box(0.6, 0.12, 0.42, mat(0xd7141a), 0, 0.07, 0, p); },
  // Türk bayrağı: al zemin, beyaz ay ve yıldız (2893 sayılı kanundaki biçimin sadeleştirilmiş çizimi; oran 2:3).
  'bayrak': (p) => { const cv = document.createElement('canvas'); cv.width = 450; cv.height = 300; const c = cv.getContext('2d', CPU); c.fillStyle = '#E30A17'; c.fillRect(0, 0, 450, 300); const disc = (x, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, 150, r, 0, 7); c.fill(); }; disc(150, 75, '#fff'); disc(168.75, 60, '#E30A17'); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + (i * Math.PI) / 5, r = i % 2 ? 14.3 : 37.5; c[i ? 'lineTo' : 'moveTo'](247.5 + r * Math.cos(a), 150 + r * Math.sin(a)); } c.fill(); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide })); m.position.set(0.77, 0.5, 0); p.add(m); },
  'anit': (p) => { box(1.6, 0.2, 1, mat(STONE), 0, 0.1, 0, p); box(0.8, 1.7, 0.35, mat(0xe9e4da), 0, 1.05, -0.15, p); ball(0.12, mat(0xd7141a), 0, 1.5, 0.06, p, 8); },
  // Ev holü (kesit): tahta zemin, pencereli arka duvar, alçak yan duvarlar, askılık.
  'hol': (p) => { for (let i = 0; i < 10; i++) box(0.99, 0.06, 5.4, mat(i % 2 ? 0xc9945f : 0xbd8754), -4.5 + i, 0.03, 0.4, p); box(10.2, 2.7, 0.16, mat(0xf3dfc0), 0, 1.35, -2.36, p); box(10.2, 0.5, 0.2, mat(0x2f8f86), 0, 0.25, -2.34, p); for (const s of [-1, 1]) { box(0.16, 0.8, 5.4, mat(0xf3dfc0), s * 5.08, 0.4, 0.4, p); box(0.24, 0.1, 5.5, mat(DARK), s * 5.08, 0.84, 0.4, p); } box(1.9, 1.3, 0.08, mat(PAPER), -0.6, 1.65, -2.26, p); box(1.66, 1.06, 0.1, mat(0x8fd0ea), -0.6, 1.65, -2.24, p); box(0.08, 1.06, 0.12, mat(PAPER), -0.6, 1.65, -2.22, p); for (const s of [-1, 1]) box(0.34, 1.5, 0.1, mat(0xc4654a), -0.6 + s * 1.12, 1.6, -2.2, p); box(1.3, 0.12, 0.1, mat(DARK), 3.6, 1.8, -2.24, p); for (const x of [3.15, 3.6, 4.05]) ball(0.07, mat(0xd9b44a), x, 1.74, -2.16, p, 6); box(0.55, 0.9, 0.1, mat(0x3f5058), 3.6, 1.3, -2.2, p); },
  'koltuk': (p) => { box(1.1, 0.45, 1, mat(0x5a4a7a), 0, 0.23, -0.1, p); box(1.1, 1.1, 0.25, mat(0x5a4a7a), 0, 0.75, -0.55, p); for (const s of [-0.6, 0.6]) box(0.16, 0.4, 0.9, mat(0x5a4a7a), s, 0.55, -0.1, p); },
  'hali': (p) => { box(6.5, 0.03, 3.4, mat(0xb5684a), 0, 0.02, 0, p); box(5.8, 0.035, 2.8, mat(0xd9a07a), 0, 0.022, 0, p); },
  'defter': (p) => { box(0.55, 0.1, 0.42, mat(0x2f6f8f), 0, 0.06, 0, p); box(0.5, 0.04, 0.38, mat(PAPER), 0.02, 0.13, 0, p); },
  'harita': (p) => { box(1.2, 0.05, 0.85, mat(0xe9d2a8), 0, 0.05, 0, p); pile(p, 5, 0.3, (x, z) => ball(0.07, mat(0x8dbb45), x, 0.09, z, p, 6).scale.set(1.5, 0.3, 1)); },
});

/** Elle alınan nesnenin ya da sahne parçasının biçimi; tick: hareketliyse her karede çağrılacak işlev. */
const signs = new Map();
/** Yazılı levha: üstte büyük söz, altında kısa cümle; iki direk üstünde. */
export function signModel(title, text, y) {
  const key = `${title}|${text}`;
  if (!signs.has(key)) {
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 336; const c = cv.getContext('2d', CPU);
    c.fillStyle = '#8a5f30'; c.fillRect(0, 0, 640, 336); c.fillStyle = '#fffdf4'; c.fillRect(12, 12, 616, 312);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1f4f4a';
    const font = (px) => { c.font = `700 ${px}px Atkinson, "Atkinson Hyperlegible", sans-serif`; };
    const wrap = (s, px) => { font(px); const out = ['']; for (const w of s.split(' ')) { const t = out.at(-1) ? `${out.at(-1)} ${w}` : w; if (c.measureText(t).width > 590 && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; };
    font(title.length > 12 ? 56 : 68); c.fillText(title, 320, 64);
    let px = 52, lines = wrap(text, px); while (lines.length * px * 1.12 > 208 && px > 30) { px -= 2; lines = wrap(text, px); }
    font(px); c.fillStyle = '#3a2a1a'; lines.forEach((l, i) => c.fillText(l, 320, 218 + (i - (lines.length - 1) / 2) * px * 1.12));
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    signs.set(key, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, toneMapped: false }));
  }
  const g = g0(), board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.26), signs.get(key)); board.position.y = y; board.rotation.x = -0.18; g.add(board);
  for (const x of [-1.05, 1.05]) box(0.08, y, 0.08, mat(DARK), x, y / 2, -0.06, g);
  return g;
}

export function itemModel(id, tick) {
  const g = g0(); let moving = false;
  (MODEL[id] || MODEL.kutu)(g, (f) => { moving = true; tick?.(f); });
  g.userData.live = moving || /^(yavru|anne$|fidan-)/.test(id);
  if (!g.userData.live) W.mergeStatic(g, new Set());
  return g;
}
export const MODELS = Object.keys(MODEL);

// ——— yirmi işin adadaki yeri (sahne parçaları content.js'te "props" olarak yazılır)
// Her yer, kamera ile çocuk arasına ev girmeyecek biçimde seçildi; küçük eşyaları (ağaç, lamba, kuyu, bank) ada bu alanların dışına kurar.
export const SPOTS = {
  merdiven: { c: [-0.5, 2] }, teneffus: { c: [-14.5, 7] }, yagmur: { c: [2, -6.5] }, fidan: { c: [22, 3.5] }, fotograf: { c: [22, 8] }, kare: { c: [-0.5, -6.5] }, saksi: { c: [-17, -13.5] }, pano: { c: [-6.5, 8] }, rampa: { c: [2.5, 2.5] }, ruzgar: { c: [-14, 9.5] }, kapi: { c: [-1, 21] }, sofra: { c: [-13, -14] }, yol: { c: [-16, 9] }, cesme: { c: [2.5, -2.5] }, yamac: { c: [-9, -17] }, kitaplik: { c: [-12, 9.5] }, tezgah: { c: [-16.5, -13.5] }, duvar: { c: [-0.5, -3] }, gazi: { c: [-12, -14] }, kursu: { c: [0, 2.5] },
};
