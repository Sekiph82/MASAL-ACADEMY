// land.js'teki yükseltiyi, gün ışığı gölgesini ve kuytuluğu dosyaya yazar (tablette yeniden hesaplanmasın diye).
// node tools/bake-land.mjs → game/assets/land/world-{0,1}.bin : u16 401² (3 birim), u8 gölge, u8 kuytu, u16 151² (24 birim, uzak çevre)
import fs from 'node:fs'; import path from 'node:path';
const here = path.join(import.meta.dirname, '..'), w = {}; new Function('window', fs.readFileSync(path.join(here, 'game/land.js'), 'utf8'))(w);
const L = w.GAME_LAND, N = 401, F = 151, enc = (h) => Math.max(0, Math.min(65535, Math.round((h + 40) * 200)));
const sun = [-0.80, 0.50, 0.34].map((v, _, a) => v / Math.hypot(...a));
fs.mkdirSync(path.join(here, 'game/assets/land'), { recursive: true });
for (const i of [0, 1]) {
  const H = new Float32Array(N * N), u = new Uint16Array(N * N), sh = new Uint8Array(N * N), ao = new Uint8Array(N * N), far = new Uint16Array(F * F);
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const h = L.height(i, b * 3 - 600, a * 3 - 600); H[a * N + b] = h; u[a * N + b] = enc(h); }
  const at = (x, z) => { x = Math.max(0, Math.min(N - 1.001, (x + 600) / 3)); z = Math.max(0, Math.min(N - 1.001, (z + 600) / 3)); const c = x | 0, r = z | 0, p = x - c, q = z - r, k = r * N + c; return (H[k] * (1 - p) + H[k + 1] * p) * (1 - q) + (H[k + N] * (1 - p) + H[k + N + 1] * p) * q; };
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const x = b * 3 - 600, z = a * 3 - 600, h = Math.max(0, H[a * N + b]); let lit = 1;
    for (let t = 5; t < 330 && lit > 0; t += 3 + t * 0.03) lit = Math.min(lit, 0.5 + 9 * (h + 0.8 + sun[1] * t - at(x + sun[0] * t, z + sun[2] * t)) / t);
    let o = 0; for (let k = 0; k < 8; k++) for (const r of [10, 30]) o += Math.max(0, Math.min(1, (at(x + r * Math.cos(k * 0.785), z + r * Math.sin(k * 0.785)) - h) / r));
    sh[a * N + b] = Math.max(0, Math.min(1, lit)) * 255; ao[a * N + b] = (1 - Math.min(0.75, o / 11)) * 255;
  }
  for (let a = 0; a < F; a++) for (let b = 0; b < F; b++) far[a * F + b] = enc(L.height(i, b * 24 - 1800, a * 24 - 1800));
  fs.writeFileSync(path.join(here, `game/assets/land/world-${i}.bin`), Buffer.concat([u, sh, ao, far].map((t) => Buffer.from(t.buffer))));
}
