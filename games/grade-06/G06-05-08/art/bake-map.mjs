// Natural Earth 5.1.2 (public domain) verisinden oyunun harita dosyasını üretir: game/harita-veri.js
// Kullanım: node art/bake-map.mjs <ne-klasörü>   (ne_50m_land, ne_10m_land, ne_50m_admin_0_countries .geojson)
// Yalnız kıyı çizgisi ve Türkiye'nin dış sınırı alınır; başka ülke sınırı ya da adı oyuna girmez.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const src = process.argv[2];
if (!src) { console.error('ne klasörü gerekli'); process.exit(2); }
const load = (f) => JSON.parse(readFileSync(join(src, f), 'utf8'));
const rings = (geom) => (geom.type === 'Polygon' ? geom.coordinates : geom.coordinates.flat());
const dist = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};
function simplify(pts, tol) { // Douglas-Peucker
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  // Kapalı halka: önce en uzak noktayla ikiye böl.
  let far = 0, fd = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > fd) { fd = d; far = i; } }
  keep[far] = 1;
  const stack = [[0, far], [far, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let m = -1, md = tol;
    for (let i = a + 1; i < b; i++) { const d = dist(pts[i], pts[a], pts[b]); if (d > md) { md = d; m = i; } }
    if (m > 0) { keep[m] = 1; stack.push([a, m], [m, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const flat = (r, k) => r.flatMap(([x, y]) => [Math.round(x * k), Math.round(y * k)]);
const span = (r) => { const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); };
const clip = (ring, [x0, y0, x1, y1]) => { // Sutherland-Hodgman
  let out = ring;
  for (const [ax, lim, sg] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      const ia = (a[ax] - lim) * sg >= 0, ib = (b[ax] - lim) * sg >= 0;
      if (ia !== ib) { const t = (lim - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      if (ib) out.push(b);
    }
    if (!out.length) break;
  }
  return out;
};

const world = load('ne_50m_land.geojson').features.flatMap((f) => rings(f.geometry))
  .filter((r) => span(r) > 0.6).map((r) => flat(simplify(r, 0.08), 100)).filter((r) => r.length >= 8);
const BOX = [20, 32, 48, 46];
const near = load('ne_10m_land.geojson').features.flatMap((f) => rings(f.geometry))
  .map((r) => clip(r, BOX)).filter((r) => r.length >= 4 && span(r) > 0.03).map((r) => flat(simplify(r, 0.012), 1000));
const tr = load('ne_50m_admin_0_countries.geojson').features.find((f) => f.properties.ADM0_A3 === 'TUR');
const turkey = (tr.geometry.type === 'Polygon' ? [tr.geometry.coordinates] : tr.geometry.coordinates).map((p) => flat(simplify(p[0], 0.03), 100));

writeFileSync(join(import.meta.dirname, '..', 'game', 'harita-veri.js'),
  '// Üretildi: art/bake-map.mjs. Kaynak: Natural Earth 5.1.2 (naturalearthdata.com), kamu malı.\n' +
  '// world: 1:50m kara (derece×100); near: 1:10m kara, 20-48D 32-46K (derece×1000); turkey: 1:50m Türkiye dış sınırı (derece×100).\n' +
  `window.HARITA = ${JSON.stringify({ source: 'Natural Earth 5.1.2', world, near, nearBox: BOX, turkey })};\n`);
console.log('world rings', world.length, 'near', near.length, 'turkey', turkey.length, turkey.map((r) => r.length / 2));
