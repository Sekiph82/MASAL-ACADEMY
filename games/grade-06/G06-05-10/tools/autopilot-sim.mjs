// Kolay uçuş her hedefe varıyor mu: view3d.js'teki yön denklemlerinin yataydaki kopyası, bütün yer çiftleri için.
// node tools/autopilot-sim.mjs [old]   ·   "old": hedefe varmadan yakında dönmeye geçen eski kural
import fs from 'node:fs'; import path from 'node:path';
const root = path.join(import.meta.dirname, '..'), old = process.argv[2] === 'old';
if (!old && !fs.readFileSync(path.join(root, 'game/view3d.js'), 'utf8').includes('if (dist > 74 || dest) {')) throw new Error('view3d.js kuralı bu benzetimle aynı değil');
globalThis.window = globalThis; for (const f of ['land.js', 'jobs.js']) new Function(fs.readFileSync(path.join(root, 'game', f), 'utf8'))();
const L = window.GAME_LAND, { sin, cos, atan2, hypot, PI, exp, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), wrap = (a) => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), dt = 1 / 30;
function step(p, m, dest) {
  const dist = hypot(m[0] - p.x, m[1] - p.z), toward = atan2(p.x - m[0], p.z - m[1]); let want, speed;
  if (dist > 74 || (!old && dest)) { want = cl(wrap(toward - p.yaw) * 1.5, -0.95, 0.95); speed = dist > 170 ? 60 : old || dist > 74 ? 40 : 25; }
  else { const side = sin(p.yaw - toward) >= 0 ? 1 : -1, tang = toward + side * (PI / 2 + cl((50 - dist) / 40, -0.7, 0.5)); want = cl(wrap(tang - p.yaw) * 1.6, -0.9, 0.9); speed = 25; }
  p.turn = damp(p.turn, want, 2.4, dt); p.speed = damp(p.speed, speed, 1.5, dt); p.yaw += p.turn * dt; p.x -= sin(p.yaw) * p.speed * dt; p.z -= cos(p.yaw) * p.speed * dt;
}
let tried = 0; const stuck = new Set(), jobsHit = new Set();
for (const [name, jobs] of Object.entries(window.GAME_JOBS)) for (const j of jobs) for (const a of j.pins) for (const b of j.pins) {
  if (a === b) continue; const A = L.at(j.w, a), B = L.at(j.w, b);
  for (const wait of [0, 0.5, 1, 1.5, 2, 3, 5, 8]) { // A'ya varıştan şu kadar saniye sonra B'ye uç
    const p = { x: A[0] + 45, z: A[1] + 10, yaw: 1.2, speed: 34, turn: 0 }; for (let t = 0; t < wait; t += dt) step(p, A, false);
    tried++; let ok = false; for (let t = 0; t < 90 && !ok; t += dt) { step(p, B, true); ok = hypot(B[0] - p.x, B[1] - p.z) < 46; }
    if (!ok) { stuck.add(`${name} ${j.id} ${a}>${b}`); jobsHit.add(name); }
  }
}
console.log(JSON.stringify({ rule: old ? 'old' : 'new', tried, stuckPairs: stuck.size, jobKinds: [...jobsHit], sample: [...stuck].slice(0, 8) }));
