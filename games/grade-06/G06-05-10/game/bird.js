// Kahraman: genç Anka "Alaz" ve sırtındaki kâşif Ela. Kanatlar Aerie'nin kanat kurucusundan (Gokay Aydogan, MIT);
// gövde, baş, kuyruk ve binici bu oyun için yazıldı.
import { Vector3 } from 'three';
import { Builder, wings, group, rgb, mixRgb, smooth } from './aerie/aerie-core.js';
const V = (x, y, z) => new Vector3(x, y, z), { sin, cos, PI } = Math;

// Tek tüy: kökten uca kıvrılan ince yaprak; uv düzeni PLUME gölgelendiricisinin beklediği gibi.
function feather(b, root, dir, side, len, width, colA, colB, level, id, bend = 0, n = 10) {
  const up = V().crossVectors(side, dir).normalize();
  b.grid(6, n, (g, t) => {
    const y = g * 2 - 1, w = width * Math.pow(Math.min(1, (1 - t) * 3.2), 0.5) * (0.45 + 0.55 * sin(PI * Math.min(1, t * 0.8 + 0.12)));
    const p = root.clone().addScaledVector(dir, len * t).addScaledVector(side, y * w).addScaledVector(up, bend * t * t * len + w * 0.18 * (1 - y * y));
    return [p, mixRgb(colA, colB, t), g + level * 2, t + 2 * id];
  }, false);
}
export function createBird(M) {
  const root = group(null), body = group(root), wing = wings(body, M);
  const line = [[-1.22, 0.24, 0.10, 0.10], [-1.08, 0.27, 0.165, 0.16], [-0.90, 0.22, 0.150, 0.16], [-0.66, 0.10, 0.180, 0.19], [-0.32, -0.02, 0.290, 0.28], [0.12, -0.06, 0.300, 0.26], [0.55, -0.02, 0.190, 0.17], [0.92, 0.03, 0.090, 0.07]];
  const at = (t) => { const k = Math.min(line.length - 1.0001, t * (line.length - 1)), i = k | 0, f = k - i, s = f * f * (3 - 2 * f); return line[i].map((v, j) => v + (line[i + 1][j] - v) * s); };
  const skin = new Builder(), plume = new Builder(), gold = new Builder(), eye = new Builder();
  skin.grid(24, 30, (u, t) => { const [z, y, rx, ry] = at(t), a = u * 2 * PI; return [V(rx * cos(a), y + ry * sin(a), z), mixRgb(0x8f2f16, 0xf0a13c, 0.5 - 0.5 * sin(a)), -1, 0]; }, true);
  // gövde tüyleri: sıra sıra kiremit gibi örtüşür
  let id = 0;
  for (let r = 23; r >= 1; r--) { const t = r / 25, [z, y, rx, ry] = at(t), n = Math.round(9 + 26 * rx);
    for (let k = 0; k < n; k++) { const a = ((k + (r % 2) * 0.5) / n) * 2 * PI, out = V(cos(a) / rx, sin(a) / ry, 0).normalize(), p = V(rx * 0.97 * cos(a), y + ry * 0.97 * sin(a), z), top = 0.5 + 0.5 * sin(a);
      const dir = V(0, 0, 1).addScaledVector(out, 0.16).normalize(), side = V().crossVectors(dir, out).normalize(), head = 1 - smooth(0.12, 0.34, t);
      feather(plume, p, dir, side.negate(), 0.13 + 0.10 * rx / 0.3, 0.035 + 0.07 * rx, mixRgb(mixRgb(0xf6c05a, 0xb23a18, top), 0xd9531e, head * 0.6), mixRgb(mixRgb(0xffe7a8, 0xef8a34, top), 0xffc04a, head * 0.7), 2, id++, -0.1, 3); } }
  // sorguç
  for (let k = 0; k < 5; k++) { const s = (k - 2) / 2; feather(plume, V(s * 0.05, 0.40, -1.08 + Math.abs(s) * 0.05), V(s * 0.35, 0.75 - Math.abs(s) * 0.2, 0.75).normalize(), V(1, 0, -s * 0.3).normalize(), 0.52 - Math.abs(s) * 0.13, 0.05, 0xc7411a, 0xffd467, 2, 300 + k, -0.35, 8); }
  gold.tube([[0, 0.255, -1.18, 0.088, 0.080], [0, 0.25, -1.32, 0.062, 0.060], [0, 0.20, -1.43, 0.034, 0.036], [0, 0.12, -1.465, 0.006, 0.006]], (u, t) => mixRgb(0xffc94f, 0xc9791f, t), 12, 12);
  for (const s of [-1, 1]) { eye.ball(s * 0.135, 0.315, -1.12, 0.042, 0.050, 0.050, 0x1a0d08, 10, 8); gold.ball(s * 0.126, 0.315, -1.115, 0.043, 0.066, 0.066, 0xffd873, 10, 8); eye.ball(s * 0.165, 0.335, -1.140, 0.010, 0.012, 0.012, [2, 2, 2], 6, 5);
    gold.rod([s * 0.13, -0.27, 0.30], [s * 0.14, -0.30, 0.72], 0.030, 0xd98f2b, 6, 0.018); for (const q of [-1, 0, 1]) gold.rod([s * 0.14, -0.30, 0.70], [s * 0.14 + q * 0.05, -0.33, 0.90], 0.017, 0xc97f25, 5, 0.004); }
  skin.mesh(body, M.plume); plume.mesh(body, M.plume); gold.mesh(body, M.actor); eye.mesh(body, M.eye);
  // Anka kuyruğu: uzun, gözlü tüyler
  const tail = group(body, 0, 0.03, 0.84), tb = new Builder();
  for (const k of [-3, 3, -2, 2, -1, 1, 0]) { const s = k / 3, len = 2.5 - Math.abs(s) * 0.95; feather(tb, V(s * 0.06, -Math.abs(s) * 0.025, 0), V(s * 0.42, 0.02, 1).normalize(), V(1, 0, -s * 0.42).normalize().negate(), len, 0.135, 0xa52f14, 0xffb23e, 0, 5 + k * 3, 0.03, 22); }
  for (let k = 0; k < 9; k++) { const s = (k - 4) / 4; feather(tb, V(s * 0.09, 0.035, -0.08), V(s * 0.5, 0.05, 1).normalize(), V(1, 0, -s * 0.5).normalize().negate(), 0.72, 0.085, 0xc6461b, 0xffd772, 1, 40 + k, -0.03, 10); }
  tb.mesh(tail, M.plume);
  // Kâşif Ela
  const ela = group(body, 0, 0.24, -0.20), w = new Builder(), sk = new Builder(), hair = new Builder(), scarfB = new Builder();
  for (const s of [-1, 1]) { w.tube([[s * 0.09, 0.08, 0.05, 0.072], [s * 0.25, 0.03, -0.12, 0.062], [s * 0.31, -0.18, 0.02, 0.045]], 0x35506b, 10, 8); w.ball(s * 0.315, -0.23, -0.02, 0.045, 0.045, 0.085, 0x6b3f22, 8, 6);
    w.tube([[s * 0.13, 0.42, 0.02, 0.050], [s * 0.21, 0.27, -0.13, 0.044], [s * 0.11, 0.16, -0.32, 0.036]], 0xe9e2cf, 8, 8); sk.ball(s * 0.105, 0.15, -0.345, 0.035, 0.032, 0.038, 0xd9a074, 7, 6); }
  w.tube([[0, 0.05, 0.05, 0.125, 0.105], [0, 0.24, 0.045, 0.125, 0.095], [0, 0.42, 0.02, 0.135, 0.090], [0, 0.50, 0.0, 0.055, 0.050]], (u, t) => rgb(t > 0.93 ? 0xe9e2cf : 0x2f8f83), 14, 12);
  w.ball(0, 0.30, 0.17, 0.125, 0.155, 0.085, 0x8a5a30, 12, 9); w.box(0, 0.35, 0.245, 0.15, 0.10, 0.03, 0xa8713d); w.rod([-0.17, 0.47, 0.17], [0.17, 0.47, 0.17], 0.042, 0xf0e2bd, 10); for (const s of [-1, 1]) w.rod([s * 0.172, 0.47, 0.17], [s * 0.185, 0.47, 0.17], 0.045, 0xb5442a, 10);
  const head = group(ela, 0, 0.50, -0.01); sk.mesh(ela, M.actor);
  const hd = new Builder(), hat = new Builder(); hd.ball(0, 0.13, -0.01, 0.105, 0.125, 0.115, 0xe2aa7e, 14, 10);
  hair.ball(0, 0.145, 0.022, 0.118, 0.130, 0.112, 0x4a2a18, 12, 9); hair.tube([[0.03, 0.09, 0.11, 0.045], [0.05, -0.05, 0.16, 0.040], [0.05, -0.17, 0.17, 0.030], [0.05, -0.27, 0.19, 0.008]], (u, t) => rgb(0x4a2a18, 0.8 + 0.4 * Math.abs(sin(t * 16))), 8, 14);
  hat.grid(24, 3, (u, t) => { const a = u * 2 * PI, r = 0.10 + 0.115 * t; return [V(r * cos(a), 0.205 - 0.03 * t * t + 0.018 * cos(2 * a) * t, r * 1.08 * sin(a)), mixRgb(0xd9b877, 0xc29b58, t), u * 2, t]; }); hat.ball(0, 0.215, 0.005, 0.112, 0.095, 0.118, 0xdcbc7c, 14, 9); hat.tube(Array.from({ length: 13 }, (_, k) => [0.113 * cos(k * PI / 6), 0.222, 0.005 + 0.119 * sin(k * PI / 6), 0.012]), 0xb5442a, 6, 36);
  hd.mesh(head, M.actor); hair.mesh(head, M.hair); hat.mesh(head, M.wear); w.mesh(ela, M.wear);
  const scarf = group(ela, 0, 0.50, 0.03); scarfB.tube(Array.from({ length: 13 }, (_, k) => [0.075 * cos(k * PI / 6), 0.02, 0.075 * sin(k * PI / 6) - 0.02, 0.028]), 0xf2b632, 7, 30);
  scarfB.grid(4, 16, (u, t) => [V((u - 0.5) * 0.11 + 0.05 * sin(t * 5), 0.03 + 0.06 * sin(t * 7), 0.06 + t * 0.78), mixRgb(0xf2b632, 0xfbe08a, t), u, t * 0.4]); scarfB.mesh(scarf, M.flag);
  root.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.userData.skipMirror = true; } });
  return { root, body, pose(f, t) { // f: kaynak uçuş durumu
    wing(t, f.phase, f.amp, f.bank, f.land, f.rush, { stroke: f.stroke, sweep: f.sweep, tilt: f.tilt, heave: f.heave });
    body.position.y = f.bob * 0.5; tail.rotation.set(0.05 + 0.10 * f.tilt + 0.05 * sin(t * 2.1) - 0.28 * f.land, -0.10 * f.bank + 0.04 * sin(t * 1.3), 0.35 * f.bank);
    tail.scale.x = 1 + 0.5 * f.land + 0.16 * Math.abs(f.bank); ela.rotation.set(-0.16 * f.rush - 0.03 * sin(f.phase) * f.amp, 0, -0.25 * f.bank); head.rotation.set(0.10 * f.tilt, -0.4 * f.bank, 0); scarf.rotation.set(0.10 + 0.08 * sin(t * 5), 0.3 * f.bank, 0);
  } };
}
