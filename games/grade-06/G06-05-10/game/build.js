// Doğru inişten sonra yerin üstünde kurulan yaşam: her biri o yeryüzü şeklinin insanlara sunduğu şeyi gösterir.
import { Group, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Builder, boats, group, mixRgb } from './aerie/aerie-core.js';
import { PLOT } from './scene.js';
const V = (x, y, z) => new Vector3(x, y, z), { sin, cos, PI, hypot, min, max, abs } = Math, L = window.GAME_LAND;
const rng = (n) => () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;

export function createBuilds(lib) {
  const M = lib.M; let sail = null;
  // Kenney yelkenlisi (CC0): renk dokusu köşe rengine çevrilir, oyunun ışığını ve sisini alır.
  const ready = new GLTFLoader().loadAsync(new URL('assets/models/boat-sail-a.glb', import.meta.url).href).then((g) => {
    sail = new Group(); g.scene.updateMatrixWorld(true);
    g.scene.traverse((o) => { if (!o.isMesh) return; const e = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), b = new Builder(), p = e.attributes.position, t = e.attributes.uv, im = o.material.map?.image; let px = null, w = 0, h = 0;
      if (im) { const c = document.createElement('canvas'); w = c.width = im.width; h = c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); px = x.getImageData(0, 0, w, h).data; }
      const col = (i) => { if (!px) { const c = o.material.color; return [c.r, c.g, c.b].map((v) => v ** 0.45); } const a = min(w - 1, max(0, t.getX(i) * w | 0)), d = min(h - 1, max(0, t.getY(i) * h | 0)), k = (d * w + a) * 4; return [px[k] / 255, px[k + 1] / 255, px[k + 2] / 255]; };
      for (let i = 0; i < p.count; i += 3) b.tri(V().fromBufferAttribute(p, i), V().fromBufferAttribute(p, i + 1), V().fromBufferAttribute(p, i + 2), col(i), col(i + 1), col(i + 2));
      b.mesh(sail, M.plain); });
  }).catch((e) => console.warn('Tekne modeli yüklenemedi', e));

  const WALL = [0xf3ead6, 0xe9dcc0, 0xf7f1e4, 0xe6cfa8, 0xf0dcc8], ROOF = [0xa8503a, 0xb5613f, 0x9a4632, 0xad5a3c];
  // Ev: taş temel, sıvalı duvar, kırma kiremit çatı, pencere, baca
  function house(b, land, x, z, yaw, w = 4.2, d = 3.4, h = 2.5, roof, floors = 1) {
    const y = min(land.y(x - w / 2, z - d / 2), land.y(x + w / 2, z - d / 2), land.y(x - w / 2, z + d / 2), land.y(x + w / 2, z + d / 2)), top = land.y(x, z), base = max(0.8, top - y + 0.8), k = abs((x * 7.3 + z * 3.1) | 0);
    const wall = WALL[k % 5], rf = roof ?? ROOF[k % 4], o = b.offset.clone(), yw = b.yaw; b.yaw = yaw; b.offset.set(x, top, z); h *= floors;
    b.box(0, -base / 2 + 0.25, 0, w + 0.25, base + 0.5, d + 0.25, 0x9c8a72); b.box(0, h / 2 + 0.3, 0, w, h, d, wall);
    const e = 0.45, r = h + 0.3, t = r + 1.55, A = V(-w / 2 - e, r, -d / 2 - e), B = V(w / 2 + e, r, -d / 2 - e), C = V(w / 2 + e, r, d / 2 + e), D = V(-w / 2 - e, r, d / 2 + e), E = V(-w / 2 + 0.9, t, 0), F = V(w / 2 - 0.9, t, 0), dk = mixRgb(rf, 0x4a1c10, 0.25);
    b.tri(A, E, B, rf); b.tri(B, E, F, rf); b.tri(C, F, D, rf); b.tri(D, F, E, rf); b.tri(B, F, C, dk); b.tri(D, E, A, dk); b.tri(A, B, C, 0x6b4a34); b.tri(A, C, D, 0x6b4a34);
    b.box(w * 0.22, t - 0.1, d * 0.16, 0.5, 1.3, 0.5, 0xb59a7e);
    for (let f = 0; f < floors; f++) for (const s of [-1, 1]) { const fy = 0.3 + (f + 0.55) * (h / floors); for (const q of [-0.28, 0.28]) { b.box(q * w, fy, s * (d / 2 + 0.03), 0.72, 0.95, 0.1, 0x35586b); b.box(q * w, fy - 0.55, s * (d / 2 + 0.07), 0.95, 0.12, 0.2, 0xb98b55); } b.box(s * (w / 2 + 0.03), fy, 0, 0.1, 0.9, 0.7, 0x35586b); }
    b.box(0, 0.95, d / 2 + 0.06, 0.8, 1.4, 0.1, 0x7a4524); b.offset.copy(o); b.yaw = yw;
  }
  function mosque(b, land, x, z) { const y = land.y(x, z); b.offset.set(x, y, z);
    b.box(0, 1.6, 0, 7.4, 4.4, 7.4, 0xeee4cf); b.ball(0, 3.9, 0, 3.3, 2.9, 3.3, 0x8fa6ad, 18, 10); for (const s of [-1, 1]) for (const q of [-1, 1]) b.ball(s * 2.9, 3.9, q * 2.9, 0.95, 0.9, 0.95, 0x8fa6ad, 10, 7);
    b.rod([5, -0.6, 3], [5, 12, 3], 0.62, 0xf4ecda, 10, 0.5); b.rod([5, 8.6, 3], [5, 9.1, 3], 0.98, 0xe5d9c0, 10); b.rod([5, 12, 3], [5, 15, 3], 0.66, 0x6f858d, 10, 0.02); b.rod([0, 6.6, 0], [0, 8, 0], 0.09, 0xd9b04a, 5); for (const q of [-2, 0, 2]) for (const s of [-1, 1]) b.box(q, 2.2, s * 3.72, 0.9, 1.7, 0.1, 0x3f6473); b.offset.set(0, 0, 0); }
  // Araziye oturan şerit (yol, ray)
  function ribbon(b, land, pts, w, col, lift = 0.35, edge = null) { const n = pts.length; b.grid(edge ? 4 : 2, n - 1, (u, t, a, i) => { const p = pts[i], f = pts[max(0, i - 1)], e = pts[min(n - 1, i + 1)], dx = e[0] - f[0], dz = e[1] - f[1], m = hypot(dx, dz) || 1, s = (u * 2 - 1) * w / 2; const x = p[0] - dz / m * s, z = p[1] + dx / m * s;
    return [V(x, (p[2] ?? land.y(p[0], p[1])) + lift, z), edge && (a === 0 || a === 4) ? edge : col, u, t * n * 0.2]; }, true); }
  const village = (b, land, r, cx, cz, R0, n, opt = {}) => { const put = opt.put || []; if (opt.perch) put.push([...opt.perch, 5]); let made = 0; for (let k = 0; k < n * 30 && made < n; k++) { const a = r() * 2 * PI, d = R0 * Math.sqrt(r()), x = cx + cos(a) * d, z = cz + sin(a) * d, w = 3.6 + r() * 1.8; if (land.y(x, z) < 1.1 || land.slope(x, z, 4) > (opt.slope ?? 0.42) || opt.skip?.(x, z) || put.some((q) => hypot(q[0] - x, q[1] - z) < q[2] + 3.6)) continue; put.push([x, z, 3]); house(b, land, x, z, opt.yaw ?? Math.round(r() * 4) * PI / 2 + 0.4 + (r() - 0.5) * 0.3, w, 3.4, 2.4, undefined, opt.tall && r() < opt.tall ? 2 : 1); made++; } return put; };
  function sheep(b, x, y, z, a, s = 1) { const c = cos(a), d = sin(a); b.ball(x, y + 0.75 * s, z, 0.86 * s, 0.62 * s, 0.6 * s, 0xf5efe0, 8, 6, [0, -a, 0]); b.ball(x + c * 0.92 * s, y + 0.95 * s, z + d * 0.92 * s, 0.32 * s, 0.28 * s, 0.24 * s, 0x54402f, 6, 5); for (const u of [-0.4, 0.4]) b.rod([x + c * u * s, y + 0.5 * s, z + d * u * s], [x + c * u * s, y - 0.05, z + d * u * s], 0.13 * s, 0x54402f, 4); }
  const bush = (b, x, y, z, r, c) => b.ball(x, y + r * 0.6, z, r, r * 0.85, r, (h, p) => mixRgb(mixRgb(c, 0x1c3312, 0.45), c, p * 0.9 + 0.1 * sin(h * 30)), 7, 5);

  function make(type, w, land, place, data, cargo) {
    let look = null, focus = null; const cut = []; // yakından gösterilecek nokta (tünel ağzı) ya da kadraja alınacak yerler
    const g = new Group(), b = new Builder(), wd = new Builder(), moving = [], plots = []; let ride = null;
    const W = L.WORLDS[w], [cx, cz] = L.at(w, place), r = rng(type.length * 77 + type.charCodeAt(0) * 13 + w), y0 = land.y(cx, cz);
    const river = W.rivers[0].line, off = (d, z0, z1) => { const out = []; for (let i = 0; i < river.length; i++) { const p = river[i], f = river[max(0, i - 1)], e = river[min(river.length - 1, i + 1)], dx = e[0] - f[0], dz = e[1] - f[1], m = hypot(dx, dz); if (p[1] >= z0 && p[1] <= z1) out.push([p[0] + dz / m * (p[3] + d), p[1] - dx / m * (p[3] + d)]); } return out; };
    // eşit aralıklı yol noktaları
    const even = (pts, st = 3) => { const out = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], m = hypot(c[0] - a[0], c[1] - a[1]); for (let t = st - acc; t <= m; t += st) out.push([a[0] + (c[0] - a[0]) * t / m, a[1] + (c[1] - a[1]) * t / m]); acc = (acc + m) % st; } return out; };
    const drive = (o, path, sp, ph) => { g.add(o); moving.push((t) => { const n = path.length - 1, k = ((t * sp + ph * n) % (2 * n) + 2 * n) % (2 * n), back = k > n, q = back ? 2 * n - k : k, i = min(n - 1, q | 0), f = q - i, a = path[i], c = path[i + 1]; const x = a[0] + (c[0] - a[0]) * f, z = a[1] + (c[1] - a[1]) * f; o.position.set(x, (a[2] ?? land.y(a[0], a[1])) * (1 - f) + (c[2] ?? land.y(c[0], c[1])) * f + 0.45, z); o.rotation.y = Math.atan2(c[0] - a[0], c[1] - a[1]) + (back ? PI : 0); }); };
    const car = (c, long) => { const o = new Group(), q = new Builder(); q.box(0, 0.85, -0.2, 1.6, long ? 1.9 : 0.8, long ? 4.4 : 2.9, c); q.box(0, long ? 0.8 : 1.5, long ? 2.5 : -0.3, 1.45, long ? 1.4 : 0.7, long ? 1 : 1.6, long ? 0xf2ead8 : 0x35586b); for (const s of [-1, 1]) for (const e of [-1, 1]) q.rod([s * 0.62, 0.36, e * (long ? 1.5 : 0.95)], [s * 0.88, 0.36, e * (long ? 1.5 : 0.95)], 0.38, 0x2a2522, 8); q.mesh(o, M.plain); return o; };
    // yük kamyonu: şoför kabini, kasa, altı teker ve işe göre görünen yük (+z ileri)
    const load = (q, what, z0, y0) => { for (let i = 0; i < 6; i++) { const x = (i % 2 ? 0.45 : -0.45), z = z0 + ((i / 2 | 0) - 1) * 0.95;
      if (what === 'pirinc') { q.ball(x, y0 + 0.36, z, 0.42, 0.38, 0.45, 0xf4ead0, 8, 6); q.ball(x, y0 + 0.76, z, 0.14, 0.12, 0.14, 0xb5421f, 6, 4); }
      else if (what === 'pamuk') { for (const [dx, dy, dz] of [[0, 0.32, 0], [0.18, 0.62, 0.15], [-0.18, 0.6, -0.14], [0.02, 0.86, 0]]) q.ball(x + dx, y0 + dy, z + dz, 0.34, 0.3, 0.34, 0xffffff, 8, 6); }
      else if (what === 'bugday') { q.box(x, y0 + 0.4, z, 0.82, 0.8, 0.86, 0xe9b93a); q.box(x, y0 + 0.4, z, 0.86, 0.1, 0.9, 0x9a6a1c); q.box(x, y0 + 0.83, z, 0.6, 0.12, 0.7, 0xf6d36a); }
      else if (what === 'balik') { q.box(x, y0 + 0.26, z, 0.84, 0.52, 0.86, 0x1f6fb0); q.box(x, y0 + 0.55, z, 0.74, 0.08, 0.76, 0xf2fbff); q.ball(x, y0 + 0.7, z, 0.14, 0.13, 0.4, 0xaebfca, 8, 5); q.box(x, y0 + 0.7, z - 0.46, 0.06, 0.3, 0.16, 0x7f929f); }
      else if (what === 'elma' || what === 'meyve') { q.box(x, y0 + 0.24, z, 0.84, 0.48, 0.86, 0x9a6a3c); for (let k = 0; k < 4; k++) q.ball(x + (k % 2 ? 0.2 : -0.2), y0 + 0.6, z + (k < 2 ? 0.2 : -0.2), 0.23, 0.23, 0.23, what === 'elma' ? 0xc8321f : [0xf08a1d, 0xc8321f, 0x6fa52c][(i + k) % 3], 8, 6); }
      else q.box(x, y0 + 0.36, z, 0.82, 0.72, 0.86, i % 3 ? 0xb98a54 : 0x8d6338);
    } };
    const wheel = (q, x, z, y = 0.42) => { const s = Math.sign(x); q.rod([x - s * 0.14, y, z], [x + s * 0.16, y, z], 0.42, 0x1f1b18, 10); q.rod([x + s * 0.16, y, z], [x + s * 0.2, y, z], 0.17, 0xc9c3b6, 8); };
    const truck = (what) => { const o = new Group(), q = new Builder();
      q.box(0, 0.62, 0, 1.3, 0.22, 4.7, 0x33302d); // şasi
      q.box(0, 1.4, 1.75, 1.75, 1.4, 1.25, 0xc4412b); q.box(0, 1.72, 2.39, 1.5, 0.55, 0.05, 0x9fd0e4); for (const s of [-1, 1]) q.box(s * 0.89, 1.72, 1.85, 0.05, 0.55, 0.75, 0x9fd0e4); q.box(0, 2.16, 1.68, 1.8, 0.14, 1.2, 0x8e2c1c); q.box(0, 0.82, 2.45, 1.8, 0.24, 0.16, 0xd8d2c4); // kabin
      q.box(0, 0.86, -0.75, 1.95, 0.2, 3.3, 0x7a5231); for (const s of [-1, 1]) q.box(s * 0.94, 1.14, -0.75, 0.1, 0.42, 3.3, 0x9a6a3c); q.box(0, 1.14, -2.36, 1.95, 0.42, 0.1, 0x9a6a3c); // kasa
      load(q, what, -0.8, 0.96); for (const s of [-1, 1]) for (const z of [1.7, -0.55, -1.75]) wheel(q, s * 0.82, z); q.mesh(o, M.plain); return o; };
    const loco = () => { const o = new Group(), q = new Builder();
      q.box(0, 0.85, 0, 1.6, 0.3, 4.6, 0x2b2724); q.rod([0, 1.65, -0.2], [0, 1.65, 2.2], 0.72, 0xb5342a, 12); q.box(0, 1.95, -1.35, 1.7, 1.9, 1.6, 0xb5342a); q.box(0, 3.0, -1.35, 1.95, 0.2, 1.85, 0x4a1d18); for (const s of [-1, 1]) q.box(s * 0.86, 2.3, -1.35, 0.05, 0.65, 0.9, 0xf2e6b0); q.rod([0, 2.2, 1.6], [0, 3.25, 1.6], 0.24, 0x2b2724, 8, 0.34); q.ball(0, 1.65, 2.25, 0.3, 0.3, 0.16, 0xffe9a0, 8, 6);
      for (const s of [-1, 1]) for (const z of [-1.5, -0.15, 1.2]) wheel(q, s * 0.73, z); q.mesh(o, M.plain); return o; };
    const wagon = (what) => { const o = new Group(), q = new Builder(); q.box(0, 0.85, 0, 1.7, 0.3, 4.3, 0x5b4130); for (const s of [-1, 1]) q.box(s * 0.82, 1.25, 0, 0.1, 0.55, 4.3, 0x2f7f9c); for (const e of [-1, 1]) q.box(0, 1.25, e * 2.1, 1.7, 0.55, 0.1, 0x2f7f9c);
      load(q, what, 0, 1.0); load(q, what, 0.001, 1.0); for (const s of [-1, 1]) for (const z of [-1.35, 1.35]) wheel(q, s * 0.73, z); q.mesh(o, M.plain); return o; };
    const ground = (x, z) => land.y(x, z), villageIn = (b2, l2, r2, x, z, R0, n, o = {}) => village(b2, l2, r2, x, z, R0, n, { ...o, perch: [cx, cz] });
    // ---- 5.–12. bölümlerin yapıları
    const flag = (x, z, c, h = 7) => { const y = max(0.3, ground(x, z)); wd.rod([x, y - 0.4, z], [x, y + h, z], 0.18, 0x6b4a2c, 5); b.box(x + 1.5, y + h - 0.9, z, 2.8, 1.7, 0.14, c); };
    const nearRiver = () => { let best = null, d0 = 1e9; for (const r2 of W.rivers) for (let i = 1; i < r2.line.length; i++) { const p = r2.line[i], d = hypot(p[0] - cx, p[1] - cz); if (d < d0) { d0 = d; const q = r2.line[i - 1], m = hypot(p[0] - q[0], p[1] - q[1]) || 1; best = { x: p[0], z: p[1], y: p[2], w: p[3], dx: (p[0] - q[0]) / m, dz: (p[1] - q[1]) / m, line: r2.line, i }; } } return best; };
    const through = () => { const pts = (data || []).map((k) => (Array.isArray(k) ? k : L.at(w, k))); /* nehri geçen parça köprüdür: kıyıdan kıyıya düz tabliye */ const q = L.line(w, pts.length > 1 ? pts : [[cx, cz - 40], [cx, cz + 40]]), deck = (p) => [p.x, p.z, p.bridge ? max(p.h, 1.4) + 1.6 : max(ground(p.x, p.z), 1.4), p.bridge]; return q.flatMap((p, i) => (i ? [deck({ x: (q[i - 1].x + p.x) / 2, z: (q[i - 1].z + p.z) / 2, h: (q[i - 1].h + p.h) / 2, bridge: q[i - 1].bridge && p.bridge }), deck(p)] : [deck(p)])); };
    const downhill = () => { let best = -1e9, ang = 0; for (let k = 0; k < 24; k++) { const a = k * PI / 12, dh = y0 - ground(cx + cos(a) * 70, cz + sin(a) * 70); if (dh > best) { best = dh; ang = a; } } return ang; };
    if (type === 'karayolu' || type === 'rayli') {
      const rail = type === 'rayli', half = rail ? 2.7 : 3.4, raw = through();
      const side = (path, i) => { const a = path[max(0, i - 1)], c = path[min(path.length - 1, i + 1)], m = hypot(c[0] - a[0], c[1] - a[1]) || 1; return [-(c[1] - a[1]) / m, (c[0] - a[0]) / m]; };
      // yol yamaç duvarına gömülmesin: yüksek kenar varsa orta çizgi alçak yana kayar, sonra yumuşatılır
      let line = raw.map((p, i) => { const [nx, nz] = side(raw, i); let x = p[0], z = p[1]; if (!p[3] && i && i < raw.length - 1) for (let k = 0; k < 7; k++) { const c = ground(x, z), l = ground(x + nx * half, z + nz * half) - c, r2 = ground(x - nx * half, z - nz * half) - c; if (max(l, r2) < 1.2) break; const s = l > r2 ? -1 : 1; x += nx * s * 1.1; z += nz * s * 1.1; } return [x, z, p[2], p[3]]; });
      for (let n = 0; n < 4; n++) line = line.map((p, i) => (i && i < line.length - 1 && !p[3] ? [(line[i - 1][0] + 2 * p[0] + line[i + 1][0]) / 4, (line[i - 1][1] + 2 * p[1] + line[i + 1][1]) / 4, p[2], p[3]] : p));
      // tabla iki kenarın da üstündedir; alçak kenar dolgu duvarıyla yere oturur
      const top = line.map((p, i) => { if (p[3]) return p[2]; const [nx, nz] = side(line, i); return max(ground(p[0], p[1]), ground(p[0] + nx * half, p[1] + nz * half), ground(p[0] - nx * half, p[1] - nz * half), 1.4); });
      const path = line.map((p, i) => { let y = top[i]; if (!p[3]) { let sum = 0, n = 0; for (let k = max(0, i - 3); k <= min(line.length - 1, i + 3); k++) { sum += top[k]; n++; } y = max(y, sum / n); } return [p[0], p[1], y, p[3]]; });
      const deck = path.map((p) => [p[0], p[1], p[2] + 0.6, p[3]]); ribbon(b, land, deck, rail ? 4.6 : 5.4, rail ? 0xb7a68a : 0x8b8378, 0.5, rail ? null : 0xe9ddbd);
      for (const k of [-1, 1]) for (const flip of [true, false]) b.grid(1, path.length - 1, (u, t, a, i) => { const p = path[i], [nx, nz] = side(path, i), x = p[0] + nx * k * half * 0.82, z = p[1] + nz * k * half * 0.82, y = p[3] ? p[2] + 0.4 : p[2] + 1.05; return [V(x, a ? y : p[3] ? p[2] - 0.6 : min(y, ground(x, z) - 0.8), z), 0x8d7358, u, t]; }, flip);
      path.forEach((p, i) => { if (!p[3] || i % 2) return; const [nx, nz] = side(path, i); for (const k of [-1, 1]) b.box(p[0] + nx * k * half, p[2] + 1.6, p[1] + nz * k * half, 0.6, 1.6, 0.6, 0x6b4a35); if (!(i % 4)) b.box(p[0], p[2] / 2 - 0.6, p[1], 1.4, p[2], 1.4, 0x8d8579); });
      if (rail) { path.forEach((p, i) => { const [nx, nz] = side(path, i), yaw = [0, Math.atan2(-nz, nx), 0]; b.box(p[0], p[2] + 1.2, p[1], 4.2, 0.22, 0.7, 0x5b4130, yaw); if (i) { const q = path[i - 1], [mx, mz] = side(path, i - 1); for (const k of [-1.6, 1.6]) b.rod([q[0] + mx * k, q[2] + 1.42, q[1] + mz * k], [p[0] + nx * k, p[2] + 1.42, p[1] + nz * k], 0.17, 0x3d444a, 5); } }); }
      // yolun üstünde ve kenarında ağaç kalmaz
      for (let i = 0; i < path.length; i += 2) cut.push([path[i][0], path[i][1], 10]);
      const low = (p, i, c) => { const [nx, nz] = side(path, i), a = [p[0] + nx * 9, p[1] + nz * 9], d = [p[0] - nx * 9, p[1] - nz * 9], q = ground(...a) < ground(...d) ? a : d; flag(q[0], q[1], c, 6); };
      low(path[0], 0, 0xe5a72f); low(path.at(-1), path.length - 1, 0x1f7f78);
      // yolun sonunda izlenen araç: yükü taşıyan kamyon ya da tren, u: yolun kaçta kaçı (0–1); null dolaşan araca döner
      const len = [0]; for (let i = 1; i < path.length; i++) len.push(len[i - 1] + hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
      const what = cargo || 'sandik', fleet = (rail ? [loco(), wagon(what), wagon(what)] : [truck(what)]), lift = rail ? 1.55 : 1.15;
      for (const o of fleet) { o.scale.setScalar(2.2); g.add(o); }
      const at = (d) => { let i = 1; while (i < path.length - 1 && len[i] < d) i++; const p = path[i - 1], q = path[i], f = max(0, min(1, (d - len[i - 1]) / (len[i] - len[i - 1] || 1))); return { x: p[0] + (q[0] - p[0]) * f, y: p[2] + (q[2] - p[2]) * f + lift, z: p[1] + (q[1] - p[1]) * f, yaw: Math.atan2(q[0] - p[0], q[1] - p[1]) }; };
      const place = (d) => { let lead = null; fleet.forEach((o, i) => { const q = at(max(0, d - i * 11.5)); o.position.set(q.x, q.y, q.z); o.rotation.y = q.yaw; lead ||= q; }); return lead; };
      let riding = false; const tail = (fleet.length - 1) * 11.5, far = len.at(-1);
      moving.push((t) => { if (!riding) place(tail + ((t * 6 + far * 0.3) % max(1, far - tail))); }); place(tail + max(0, far - tail) * 0.5);
      ride = (u) => { riding = u != null; return riding ? place(u * far) : null; };
    } else if (type === 'akis') { (data || [place]).forEach((k, i) => { const [x, z] = L.at(w, k); flag(x + 12, z, [0x2f7f9c, 0x4aa3bd, 0x7cc4d6, 0xb9e3ec][i % 4], 6 + i); }); }
    else if (type === 'tabela') { wd.rod([cx, y0 - 0.3, cz], [cx, y0 + 4.6, cz], 0.3, 0x6b4a2c, 6); wd.box(cx, y0 + 4.2, cz, 5.2, 1.9, 0.3, 0xf3e2b8); b.box(cx, y0 + 5.3, cz, 5.4, 0.3, 0.5, 0xb5421f); }
    else if (type === 'evler' || type === 'mezra') { villageIn(b, land, r, cx, cz, type === 'evler' ? 20 : 14, type === 'evler' ? 10 : 3, { slope: 1.3 }); }
    else if (type === 'kopru') { const q = nearRiver(), nx = -q.dz, nz = q.dx, half = q.w + 8, y = q.y + 3; for (let d = -half; d <= half; d += 1.4) { wd.box(q.x + nx * d, y + 1.2 * cos(d / half * PI / 2), q.z + nz * d, 4.6, 0.35, 1.5, 0x9a744a, [0, Math.atan2(nx, nz), 0]); } for (const d of [-half, -half / 2, half / 2, half]) for (const s2 of [-2.1, 2.1]) b.rod([q.x + nx * d + q.dx * s2, q.y - 2, q.z + nz * d + q.dz * s2], [q.x + nx * d + q.dx * s2, y + 2.4, q.z + nz * d + q.dz * s2], 0.3, 0x8a5a34, 6); const road = even([[q.x - nx * (half + 22), q.z - nz * (half + 22)], [q.x - nx * half, q.z - nz * half]]); ribbon(b, land, road, 3.8, 0x8b8378, 0.4, 0xe9ddbd); }
    else if (type === 'tunel') { // iki ağız da arkasında yamaç yükselen yere açılır: kapı boşta durmaz
      const R2 = 8, found = [];
      for (let k = 0; k < 36; k++) { const t = k * PI / 18, ux = cos(t), uz = sin(t); // u: ağzın baktığı yön
        for (let d = 8; d <= 160; d += 3) { const x = cx + ux * d, z = cz + uz * d, y = ground(x, z), rise = min(ground(x - ux * 9, z - uz * 9), ground(x - ux * 17, z - uz * 17)) - y, front = ground(x + ux * 14, z + uz * 14) - y; if (y > 1 && rise > 2 && front < 4) found.push({ x, z, y, ux, uz, a: t, score: min(rise, 18) * 3 + uz * W.seaSide * 4 - abs(front) * 0.3 - d * 0.03 }); } }
      found.sort((p, q) => q.score - p.score); const mouths = found.length ? [found[0]] : [];
      const other = found.find((p) => found[0] && p.ux * found[0].ux + p.uz * found[0].uz < -0.5); if (other) mouths.push(other);
      for (const [i, m] of mouths.entries()) { const { x, z, y, ux, uz, a } = m, yaw = [0, -a, 0], side = (k, o = 0) => [x - uz * k + ux * o, z + ux * k + uz * o];
        // tek parça taş yüz: kemerli açıklığın çevresi zemine oturan bitişik sütunlardır (boşta duran taş olmaz); arkasını toprak tepe örter
        const W2 = 6, open = (k) => (Math.abs(k) < W2 ? 3.5 + Math.sqrt(W2 * W2 - k * k) : 0), top = y + 12.5;
        { const [px, pz] = side(0, -0.9); b.box(px, y + 5, pz, 0.6, 10, W2 * 2 + 0.6, 0x17110d, yaw); } // karanlık iç
        for (let k = -10.4; k <= 10.5; k += 1.3) { const [px, pz] = side(k, 0.2), from = open(k) ? y + open(k) : Math.min(ground(px, pz), y) - 2; b.box(px, (from + top) / 2, pz, 2, top - from, 1.34, Math.round((k + 10.4) / 1.3) % 2 ? 0xc4b598 : 0xb6a688, yaw); }
        for (let k = 0; k <= 8; k++) { const t = k * PI / 8, [px, pz] = side(cos(t) * (W2 + 0.55), 1.3); b.box(px, y + 3.5 + sin(t) * (W2 + 0.55), pz, 0.6, 1.5, 2.3, 0xe4d9c0, yaw); } // kemer taşları
        for (const s2 of [-1, 1]) { const [px, pz] = side(s2 * (W2 + 0.55), 1.3); b.box(px, y + 1.6, pz, 0.6, 3.8, 1.5, 0xe4d9c0, yaw); }
        { const [px, pz] = side(0, 0.3); b.box(px, top + 0.45, pz, 2.6, 0.9, 22.6, 0x8b7d66, yaw); } // üst başlık
        for (const [o, rad] of [[-8, 14], [0, 16], [16, 12], [32, 12], [44, 10]]) cut.push([...side(o > 30 ? 1.5 : 0, o), rad]);
        if (!i) look = [x, z, 0, ux, uz];
        const path = even([side(0, 1), side(0, 22), side(2, 44)]).map(([px, pz]) => [px, pz, ground(px, pz)]); ribbon(b, land, path.map((p, n) => [p[0], p[1], n < 3 ? y : p[2]]), 6, 0x6f665c, 0.5, 0xe9ddbd); drive(car(i ? 0x2f7f9c : 0xc4412b, !i), path, 5, 0.3 + i * 0.2); } }
    else if (type === 'dalgakiran') { const s2 = W.seaSide, wet = (x, z) => L.height(w, x, z) < -0.3; let z = cz; while (!(wet(cx - 24, z) && wet(cx - 24, z + s2 * 12)) && abs(z - cz) < 170) z += s2;
      // kıyıdan denize uzanıp kıvrılan taş kol; içinde durgun koy kalır
      const arm = even([[cx - 30, z - s2 * 6], [cx - 30, z + s2 * 20], [cx - 20, z + s2 * 32], [cx + 2, z + s2 * 36], [cx + 24, z + s2 * 32]].map((p) => p));
      for (const [x, zz] of arm) for (let k = 0; k < 3; k++) b.ball(x + (r() - 0.5) * 3.4, 0.7 + (r() - 0.5), zz + (r() - 0.5) * 3.4, 2.4 + r(), 1.9 + r(), 2.4 + r(), k ? 0x8f8a82 : 0xb0a998, 7, 5);
      const [ex, ez] = arm.at(-1); focus = [[cx - 30, z - s2 * 14], [ex + 8, z + s2 * 40]]; b.rod([ex, 0, ez], [ex, 11, ez], 1.6, 0xf6efe0, 10, 0.8); b.rod([ex, 11, ez], [ex, 14, ez], 1.8, 0xc4412b, 10, 0.05);
      for (const [dx, dz] of [[-12, 14], [0, 22], [10, 12]]) { const bx = cx + dx, bz = z + s2 * dz; if (wet(bx, bz)) { b.box(bx, 0.5, bz, 7, 1.6, 3, 0xc4412b); b.rod([bx, 1, bz], [bx, 7, bz], 0.3, 0x6a4a30, 6, 0.3); } } }
    else if (type === 'sedde') { const q = nearRiver(); for (const s2 of [-1, 1]) { const pts = []; for (let i = max(1, q.i - 7); i < min(q.line.length, q.i + 7); i++) { const p = q.line[i], o = q.line[i - 1], m = hypot(p[0] - o[0], p[1] - o[1]) || 1, x = p[0] - (p[1] - o[1]) / m * (p[3] + 5) * s2, z = p[1] + (p[0] - o[0]) / m * (p[3] + 5) * s2; pts.push([x, z, max(ground(x, z), p[2]) + 1.6]); } if (pts.length > 1) ribbon(b, land, pts, 3.4, 0x8a6a44, 0.3, 0x6f8a3c); } villageIn(b, land, r, cx + 14, cz, 16, 4, { skip: (x, z) => L.near(q.line, x, z).d < q.w + 8 }); }
    else if (type === 'teleferik') { const a = downhill(), top = []; for (let d = 0; d <= 90; d += 18) { const x = cx + cos(a) * d, z = cz + sin(a) * d, y = ground(x, z); wd.rod([x, y - 1, z], [x, y + 9, z], 0.3, 0x5d6b73, 6); wd.box(x, y + 9, z, 3.6, 0.3, 3.6, 0x5d6b73, [0, -a, 0]); top.push([x, z, y + 8.6]); } for (let i = 1; i < top.length; i++) b.rod([top[i - 1][0], top[i - 1][2], top[i - 1][1]], [top[i][0], top[i][2], top[i][1]], 0.09, 0x2f3a40, 4); for (let k = 0; k < 3; k++) { const o = new Group(), q = new Builder(); q.box(0, 0, 0, 1.9, 2, 1.9, [0xc4412b, 0xe5a72f, 0x2f7f9c][k]); q.box(0, 0.3, 0, 1.96, 0.7, 1.4, 0x35586b); q.mesh(o, M.plain); g.add(o); moving.push((t) => { const n = top.length - 1, u = ((t * 0.35 + k * n / 1.5) % (2 * n)), v = u > n ? 2 * n - u : u, i = min(n - 1, v | 0), f = v - i, p = top[i], q2 = top[i + 1]; o.position.set(p[0] + (q2[0] - p[0]) * f, p[2] + (q2[2] - p[2]) * f - 1.9, p[1] + (q2[1] - p[1]) * f); }); } }
    else if (type === 'baraj') { const q = nearRiver(), nx = -q.dz, nz = q.dx, level = q.y + 15, lake = data?.[0] ? L.at(w, data[0]) : null; const yaw = [0, Math.atan2(nx, nz), 0]; for (let d = -60; d <= 60; d += 4) { const x = q.x + nx * d, z = q.z + nz * d, base = min(ground(x, z), q.y) - 2, h = level + 2 - base; if (h > 1) { b.box(x, base + h / 2, z, 5, h, 4.4, 0xc9c2b4, yaw); b.box(x, base + h + 0.4, z, 5.6, 0.8, 4.6, 0x8b8378, yaw); } }
      // göl: gösterilen yukarı yöne doğru, vadi tabanında
      let step = 1; if (lake) { const a = q.line[max(0, q.i - 6)], c = q.line[min(q.line.length - 1, q.i + 6)]; step = hypot(a[0] - lake[0], a[1] - lake[1]) < hypot(c[0] - lake[0], c[1] - lake[1]) ? -1 : 1; }
      // vadinin suyla dolan bölümü: barajın yukarısında, göl yüzeyinden alçak kalan bağlantılı her kare
      const C = 5, up = [], seen = new Set(), k0 = q.line[max(0, min(q.line.length - 1, q.i + step * 4))], ux = k0[0] - q.x, uz = k0[1] - q.z, um = hypot(ux, uz) || 1, stack = [[Math.round((q.x + ux / um * 9) / C), Math.round((q.z + uz / um * 9) / C)]];
      const fwd = q.dx * ux + q.dz * uz < 0 ? -1 : 1, tl = hypot(q.dx, q.dz) || 1; // göl baraj duvarının gerisinde kalır
      const inUp = (x, z) => ((x - q.x) * q.dx + (z - q.z) * q.dz) * fwd / tl >= 3 && hypot(x - q.x, z - q.z) <= 170;
      while (stack.length && up.length < 1600) { const [i2, j2] = stack.pop(), key = i2 + ':' + j2; if (seen.has(key)) continue; seen.add(key); const x = i2 * C, z = j2 * C;
        if (!inUp(x, z) || land.y(x, z) > level - 0.2) continue; up.push([i2, j2]); stack.push([i2 + 1, j2], [i2 - 1, j2], [i2, j2 + 1], [i2, j2 - 1]); }
      // kıyı temiz olsun diye su kareleri yamacın içine iki kare taşar; yamaç fazlasını örter
      const all = new Set(up.map(([i2, j2]) => i2 + ':' + j2));
      for (const [i2, j2] of up) for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { const key = (i2 + a) + ':' + (j2 + c), x = (i2 + a) * C, z = (j2 + c) * C; if (!all.has(key) && inUp(x, z) && land.y(x, z) > level - 0.2) all.add(key); }
      for (const key of all) { const [i2, j2] = key.split(':').map(Number); b.box(i2 * C, level - 0.6, j2 * C, C, 0.8, C, 0x2f86a8); }
      flag(q.x + nx * 36, q.z + nz * 36, 0xb5421f, 12);
      // toprağı azalan kıyının çekilişi zeminde yapılır (view3d erode)
    }
    else if (type === 'sanayi') { plots.push([cx, cz, 40, PLOT.town]); for (let k = 0; k < 7; k++) { const x = cx - 24 + (k % 4) * 15, z = cz - 8 + (k / 4 | 0) * 16, y = ground(x, z); b.box(x, y + 2.6, z, 11, 5.2, 9, [0xd9d2c3, 0xb9c3c8, 0xcdb89a][k % 3]); b.box(x, y + 5.6, z, 11.6, 0.8, 9.6, 0x6d7a80); if (k % 2) b.rod([x + 4, y + 4, z], [x + 4, y + 14, z], 1, 0xa8503a, 8, 0.8); } }
    else if (type === 'kesim') { for (let k = 0; k < 90; k++) { const x = cx + (r() - 0.5) * 70, z = cz + (r() - 0.5) * 70, y = ground(x, z); wd.rod([x, y - 0.4, z], [x, y + 1.1, z], 0.55, 0x8a5a34, 6); if (k % 3 === 0) b.ball(x + 1.5, y + 0.4, z + 1, 1 + r(), 0.8, 1 + r(), 0x8a6a4c, 6, 4); } }
    else if (type === 'kanal') { const q = nearRiver(), path = even([[q.x, q.z], [cx, cz], [cx + 36, cz + 10]]).map(([x, z]) => [x, z, max(ground(x, z), 1)]); ribbon(b, land, path, 3.2, 0x4aa3bd, 0.45, 0x8a6a44); plots.push([cx + 24, cz + 12, 34, PLOT.fields]); }
    else if (type === 'yol') {
      const path = even(off(9, w ? -170 : -420, w ? 400 : 120)); ribbon(b, land, path, 4.6, 0x8b8378, 0.4, 0xe9ddbd); drive(car(0xc4412b, true), path, 5, 0.42); drive(car(0x2f7f9c), path, 7.5, 0.48); drive(car(0xe5a72f, true), path, 4.4, 0.54); drive(car(0xf0ead8), path, 8, 0.36);
      for (const s of [1]) villageIn(b, land, r, cx + 10 * s, cz, 30, 7, { slope: 0.5, skip: (x, z) => path.some((p) => hypot(p[0] - x, p[1] - z) < 6) || L.near(river, x, z).d < 13 });
    } else if (type === 'suru' || type === 'bugday') {
      plots.push([cx, cz, type === 'suru' ? 66 : 88, type === 'suru' ? PLOT.pasture : PLOT.wheat]); const put = villageIn(b, land, r, cx + 18, cz + 8, 20, type === 'suru' ? 4 : 9);
      if (type === 'suru') { for (let k = 0; k < 70; k++) { const a = r() * 6.28, d = 8 + 34 * Math.sqrt(r()), x = cx - 16 + cos(a) * d, z = cz - 6 + sin(a) * d * 0.7; if (put.some((q) => hypot(q[0] - x, q[1] - z) < 5) || hypot(x - cx, z - cz) < 5 || land.slope(x, z) > 0.2) continue; sheep(b, x, ground(x, z), z, r() * 6.28, 0.95); } for (const s of [0, 1]) { const x = cx - 24 + s * 7, z = cz - 24; wd.rod([x, ground(x, z), z], [x, ground(x, z) + 3.4, z], 3.1, s ? 0xefe2c2 : 0xb5442a, 12, 0.15); } }
      else for (const [x, z] of [[cx - 22, cz + 16], [cx - 34, cz - 8]]) { const y = ground(x, z), m = group(g, x, y + 8.4, z + 1.9), q = new Builder(); b.rod([x, y - 0.5, z], [x, y + 8, z], 2.3, 0xf2e7d0, 12, 1.6); b.rod([x, y + 8, z], [x, y + 10.6, z], 2.2, 0xa8462c, 12, 0.05); b.box(x, y + 1.2, z + 2.2, 1, 2.2, 0.4, 0x7a4524); for (let k = 0; k < 4; k++) { const a = k * PI / 2; q.rod([0, 0, 0], [5 * cos(a), 5 * sin(a), 0], 0.13, 0x7a5a38, 5); q.box(3.1 * cos(a) - 0.55 * sin(a), 3.1 * sin(a) + 0.55 * cos(a), 0, 3.6, 1.1, 0.06, 0xf4e9cc, [0, 0, a]); } q.mesh(m, M.plain); moving.push((t) => { m.rotation.z = t * 0.7; }); }
    } else if (type === 'sehir' || type === 'kasaba') {
      plots.push([cx, cz, type === 'sehir' ? 92 : 30, type === 'sehir' ? PLOT.fields : PLOT.town], [cx, cz, type === 'sehir' ? 40 : 27, PLOT.town]); mosque(b, land, cx + 9, cz - 9);
      villageIn(b, land, r, cx, cz, type === 'sehir' ? 38 : 25, type === 'sehir' ? 46 : 22, { put: [[cx + 9, cz - 9, 7], [cx, cz, 5]], tall: 0.45, skip: (x, z) => min(...W.rivers.map((q) => { const n = L.near(q.line, x, z); return n.d - n.w; })) < 6 || abs(x - cx) < 2.6 });
      const road = even([[cx, cz - 46], [cx, cz], [cx, cz + 46]].map(([x, z]) => [x, type === 'kasaba' ? cz + (z - cz) * 0.5 : z])); ribbon(b, land, road, 3.8, 0x8b8378, 0.4, 0xe9ddbd); drive(car(0xc4412b), road, 4, 0.2); drive(car(0x2f7f9c, true), road, 3, 0.7);
    } else if (type === 'demiryolu') {
      const path = []; for (let x = cx - 96; x <= cx + 74; x += 3) path.push([x, cz + 12 + 7 * sin(x * 0.02), max(ground(x, cz + 12 + 7 * sin(x * 0.02)), 5.2)]); ribbon(b, land, path, 4.2, 0xb7a68a, 0.4); path.forEach((p, i) => { b.box(p[0], p[2] + 0.5, p[1], 0.5, 0.2, 3.2, 0x5b4130); }); for (const s of [-1.05, 1.05]) ribbon(b, land, path.map((p) => [p[0], p[1] + s, p[2]]), 0.24, 0x56606a, 0.72);
      for (let k = 0; k < 5; k++) { const o = new Group(), q = new Builder(); q.box(0, 1.75, 0, 2.3, 2.3, 5.4, k ? 0xf2ead8 : 0xb5342a); q.box(0, 1.0, 0, 2.36, 0.5, 5.44, 0xb5342a); q.box(0, 3.0, 0, 2.0, 0.3, 5.1, 0x6d7a80); for (let e = -2; e < 3; e++) for (const s of [-1, 1]) q.box(s * 1.16, 2.1, e, 0.08, 0.8, 0.65, 0x35586b); for (const s of [-1, 1]) for (const e of [-1.7, 1.7]) q.rod([s * 0.8, 0.45, e], [s * 1.1, 0.45, e], 0.42, 0x2a2522, 8); q.mesh(o, M.plain); drive(o, path, 5, 0.3 - k * 0.0355); }
      house(b, land, cx + 2, cz + 24, 0, 11, 4.4, 3, 0xa83f2a, 2); villageIn(b, land, r, cx, cz + 34, 20, 9, { put: [[cx + 2, cz + 24, 7]] }); plots.push([cx, cz, 84, PLOT.fields]);
    } else if (type === 'pirinc' || type === 'bahce') {
      plots.push([cx, cz + (w ? 6 : -6), 52, type === 'pirinc' ? PLOT.paddy : PLOT.orchard]); const wet = (x, z) => min(...W.rivers.map((q) => { const n = L.near(q.line, x, z); return n.d - n.w; })) < 6; villageIn(b, land, r, cx, cz, 26, 7, { skip: wet });
      if (type === 'bahce') for (let a = -8; a <= 8; a++) for (let c = -7; c <= 5; c++) { const x = cx + a * 5.4, z = cz - 4 + c * 5.4; if (ground(x, z) < 0.9 || wet(x, z) || hypot(a, c) > 8.2 || hypot(x - cx, z - cz) < 6) continue; const y = ground(x, z); bush(b, x, y + 0.9, z, 1.75, 0x4c8a34); wd.rod([x, y, z], [x, y + 1.6, z], 0.22, 0x6b4a2c, 5); for (let k = 0; k < 6; k++) b.ball(x + 1.55 * cos(k * 1.05), y + 1.9 + 0.7 * sin(k * 2.2), z + 1.55 * sin(k * 1.05), 0.25, 0.25, 0.25, 0xf39a2b, 5, 4); }
    } else if (type === 'balikci' || type === 'liman') {
      const s = w ? -1 : 1, shore = (() => { let z = cz; while (land.y(cx, z) > 0.4 && abs(z - cz) < 120) z += s; return z; })(), py = 1.5;
      villageIn(b, land, r, cx, cz - s * 2, 26, type === 'liman' ? 13 : 10, { slope: 0.6, tall: 0.3, skip: (x, z) => (z - shore) * s > -4 });
      const len = type === 'liman' ? 40 : 26, pier = (x, l, wdt) => { for (let k = 0; k < l; k += 1.2) wd.box(x, py, shore + s * (k - 5), wdt, 0.28, 1.05, 0x9a744a); for (let k = 0; k < l; k += 6) for (const q of [-1, 1]) wd.rod([x + q * wdt * 0.45, -4, shore + s * (k - 4)], [x + q * wdt * 0.45, py + 0.6, shore + s * (k - 4)], 0.24, 0x6b4a2c, 6); };
      pier(cx - 7, len, type === 'liman' ? 5 : 3); if (type === 'liman') { pier(cx + 15, len - 8, 4); for (let k = 0; k < 9; k++) b.box(cx - 8 + (k % 2) * 2, py + 0.9 + (k > 5 ? 1.4 : 0), shore + s * (2 + (k % 6) * 3.6), 1.7, 1.4, 2.6, [0xc4412b, 0x2f7f9c, 0xe5a72f, 0x4c8a5a][k % 4]); const lx = cx - 7, lz = shore + s * (len - 2), ly = 0.6; b.rod([lx, ly - 2, lz], [lx, ly + 11, lz], 1.6, 0xf6efe0, 14, 1.1); b.rod([lx, ly + 4, lz], [lx, ly + 6.4, lz], 1.46, 0xc4412b, 14, 1.36); b.rod([lx, ly + 11.4, lz], [lx, ly + 13, lz], 0.9, 0x3a5560, 12); b.rod([lx, ly + 13, lz], [lx, ly + 14.4, lz], 1.3, 0xc4412b, 12, 0.05); }
      const fleet = type === 'liman' ? [[-16, 24, 1], [24, 26, 1], [6, 46, 1]] : [], bo = boats(M); fleet.forEach(([x, z], i) => bo.boat(g, V(cx + x, 0, shore + s * z), 0.4 + i, i + 1)); if (fleet.length) moving.push((t, p) => bo.animate(t, p));
      if (sail) for (const [i, x, z] of [[0, -14, 9], [1, -1, 16], [2, 9, 10], [3, -17, 25], [4, 5, 31], [5, 18, 20]]) { if (type === 'liman' && i % 2 === 0) continue; const o = sail.clone(); o.scale.setScalar(1.5); o.position.set(cx + x, 0, shore + s * z); g.add(o); moving.push((t) => { o.position.y = 0.15 + 0.16 * sin(t * 1.2 + i); o.rotation.set(0.05 * sin(t + i), i * 1.3 + 0.1 * sin(t * 0.4 + i), 0.06 * sin(t * 1.3 + i * 2)); }); }
    } else if (['bag', 'findik', 'cay', 'zeytin'].includes(type)) {
      plots.push([cx, cz, 62, type === 'cay' ? PLOT.tea : PLOT.terrace]); const put = villageIn(b, land, r, cx + (w ? 4 : 0), cz, 32, 5, { slope: 0.75, put: [[cx, cz, 5]] }); let n = 0;
      for (let k = 0; k < 5200 && n < 620; k++) { const x = cx + (r() * 2 - 1) * 56, z = cz + (r() * 2 - 1) * 56, y = ground(x, z), st = ((y / 3.4) % 1 + 1) % 1; if (hypot(x - cx, z - cz) > 55 || hypot(x - cx, z - cz) < 4 || st > 0.62 || st < 0.2 || land.slope(x, z) < 0.2 || put.some((q) => hypot(q[0] - x, q[1] - z) < 4.4)) continue; bush(b, x, y, z, type === 'findik' ? 1.25 : type === 'zeytin' ? 1.5 : 0.8, (type === 'zeytin' ? [0x8a9a62, 0x76895a, 0x9aa873] : [0x5d8f2e, 0x3f7f35, 0x6fa03a])[n % 3]); if (type === 'bag' && n % 3 === 0) b.ball(x + 0.5, y + 0.5, z + 0.5, 0.26, 0.36, 0.26, 0x5b2a63, 5, 4); n++; }
    } else if (type === 'kayak' || type === 'dagevi') {
      // en dik iniş yönü
      let best = 0, ang = 0; for (let k = 0; k < 24; k++) { const a = k * PI / 12, dh = y0 - ground(cx + cos(a) * 70, cz + sin(a) * 70); if (dh > best) { best = dh; ang = a; } } const dir = (d, e = 0) => [cx + cos(ang) * d - sin(ang) * e, cz + sin(ang) * d + cos(ang) * e];
      let [hx, hz] = dir(-6, 12), vx = cx, vz = cz;
      if (type === 'kayak') { let best = 1e9; for (let d = 55; d <= 120; d += 8) for (let e = -40; e <= 40; e += 10) { const [x, z] = dir(d, e), v = land.slope(x, z) + d * 0.0006; if (v < best && ground(x, z) > 2) { best = v; hx = x; hz = z; } } vx = hx + 14; vz = hz + 8; }
      house(b, land, hx, hz, -ang, 9, 5.5, 3, 0x7d4a2c, 2); const put = [[hx, hz, 7], [cx, cz, 4]]; villageIn(b, land, r, vx, vz, 24, type === 'kayak' ? 3 : 6, { put, slope: 0.7 });
      if (type === 'kayak') { plots.push([...dir(30), 62, PLOT.piste]); const top = []; for (let d = -10; d <= 80; d += 15) { const [x, z] = dir(d, -13), y = ground(x, z); wd.rod([x, y - 1, z], [x, y + 8, z], 0.28, 0x5d6b73, 6); wd.box(x, y + 8, z, 3.4, 0.3, 3.4, 0x5d6b73, [0, -ang, 0]); top.push([x, z, y + 7.4]); } for (let i = 1; i < top.length; i++) b.rod([top[i - 1][0], top[i - 1][2] + 0.4, top[i - 1][1]], [top[i][0], top[i][2] + 0.4, top[i][1]], 0.07, 0x2f3a40, 4);
        const cab = even(top.map((p) => [p[0], p[1]])).map((p) => { let k = 0; for (let i = 0; i < top.length; i++) if (hypot(top[i][0] - p[0], top[i][1] - p[1]) < hypot(top[k][0] - p[0], top[k][1] - p[1])) k = i; const q = top[min(top.length - 1, k + 1)], a = top[max(0, k - 1)], t = hypot(p[0] - a[0], p[1] - a[1]) / (hypot(q[0] - a[0], q[1] - a[1]) || 1); return [p[0], p[1], a[2] + (q[2] - a[2]) * t - 2.6]; }); for (let k = 0; k < 4; k++) { const o = new Group(), q = new Builder(); q.box(0, 0.6, 0, 1.5, 1.6, 1.5, [0xc4412b, 0xe5a72f, 0x2f7f9c][k % 3]); q.box(0, 0.9, 0, 1.56, 0.6, 1.1, 0x35586b); q.rod([0, 1.4, 0], [0, 2.6, 0], 0.07, 0x2f3a40, 4); q.mesh(o, M.plain); drive(o, cab, 1.4, k / 4); }
        for (let k = 0; k < 6; k++) { const o = new Group(), q = new Builder(); q.rod([0, 0.3, 0], [0, 1.1, 0], 0.26, [0xc4412b, 0xf2b632, 0x2f7f9c, 0x8a3f8f][k % 4], 7); q.ball(0, 1.35, 0, 0.24, 0.24, 0.24, 0xe2aa7e, 6, 5); for (const s of [-1, 1]) q.box(s * 0.2, 0.08, 0.1, 0.13, 0.06, 1.9, 0x2f3a40); q.mesh(o, M.plain); g.add(o); o.scale.setScalar(1.35); moving.push((t) => { const d = 6 + ((t * (5 + k * 0.5) + k * 14) % 66), e = 6 * sin(d * 0.16 + k), [x, z] = dir(d, e); o.position.set(x, ground(x, z), z); o.rotation.y = -ang + PI / 2 - 0.9 * cos(d * 0.16 + k); }); } }
      else for (let k = 0; k < 5; k++) { const [x, z] = dir(8 + k * 4, -12 + 5 * (k % 2)), y = ground(x, z); wd.rod([x, y - 0.3, z], [x, y + 2.6, z], 2, [0xc4412b, 0xf2b632, 0x2f7f9c][k % 3], 4, 0.04); }
    }
    if (b.p.length) b.mesh(g, M.plain); if (wd.p.length) wd.mesh(g, M.wood); g.traverse((o) => { if (o.isMesh) o.userData.build = 1; });
    return { group: g, ride, plots, cut: cut.length ? cut : null, site: place, at: [cx, cz], focus, look: look && [look[0], look[1], look[3], look[4]], move(t, p) { for (const f of moving) f(t, p); }, dispose() { g.traverse((o) => { o.geometry?.dispose(); }); } };
  }
  return { ready, make };
}
