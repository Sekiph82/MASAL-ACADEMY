// foes.js (from Wildblocks, MIT): the parts that are pure action - the big burp, freed critters, thrown cubes and slime balls.
// The arithmetic monsters of the source are not taken: every question lives in rules.js and is shown by stage.js.
import { T, U, VB, mat } from './gfx.js';
import * as M from './models.js';
import { WORLDS } from './world.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';
import { hitCost, G, H, wait, tw, E, rnd, pick, splat, shake, pop3, ring, hurt, dropGems, parts, drop } from './core.js';
const V3 = T.Vector3;
export const foes = [];

export function lob(v3from, to, cube, dur, arc = 1.6) { G.scene.add(cube); const a = v3from.clone(), b = to.clone(), r = rnd(4, 8); return tw(dur, k => { cube.position.lerpVectors(a, b, k); cube.position.y += Math.sin(k * Math.PI) * arc; cube.rotation.set(k * r, k * r * 0.7, 0); }); }
const NCOL = ['#ffb52e', '#6fd3ff', '#7be38f', '#ff9fc4'];
export const CUBE = NCOL;
const WORDS = ['BÜÜÜRP!', 'HAARP!', 'LAAAP!', 'BÖÖÖRP!', 'GLURP!'];
export function burpFx(X, Y, Z, size, o = {}) {
  if (false) size *= 1.7; sfx('burp', size); G.stop = 0.05; G.punch = 1; shake(0.35 + size * 0.2); splat(X, Z, o.r || 6.6, 0.7); const c = Math.min(12, H.combo || 0), h = Math.min(2.7, 1.55 + size * 0.3 + c * 0.05); pop3(o.word || pick(WORDS), X + (o.side || 0), Y + (o.up || 2.6), Z + 0.4, { h, color: '#b6ff6e', tilt: pick([-1, 1]) * rnd(0.09, 0.17), rise: 0.7, dur: 1.15 });
  for (let i = 0; i < 46; i++) { const a = rnd(-0.75, 0.75), sp = rnd(7, 13) * (0.8 + size * 0.2); parts.add(X + rnd(-0.35, 0.35) * size, Y + 1.15 * size, Z + 0.6, Math.sin(a) * sp, rnd(-0.5, 5), Math.cos(a) * sp * 0.8, { color: pick(['#c9ff8a', '#8fe05a', '#eaffc8', '#6fd04a']), size: rnd(0.2, 0.52), life: rnd(0.55, 1), g: 2, drag: 2.2, grow: 0.5 }); }
  for (let i = 0; i < 3; i++) wait(i * 0.07).then(() => ring(X, Y + 0.9 * size, Z, (3.2 + i * 1.1) * size, ['#d6ff9e', '#a8f56a', '#ffe066'][i], 0.42));
  const dx = H.pos.x - X, dz = H.pos.z - Z, d = Math.hypot(dx, dz) || 1; if (d < 9) { H.knock = 1; H.vx += dx / d * 5; H.vz += dz / d * 5; }
}
export function freeCritter(x, y, z, room, id) { const c = M.makeCritter(id || pick(WORLDS[G.w].critters), true); c.position.set(x, y, z); c.scale.setScalar(0.01); { let k = 0; c.traverse(q => { if (q.isMesh) q.castShadow = k++ < 1; }); } G.scene.add(c); const o = { g: c, x, z, y, room, vx: rnd(-1, 1), vz: rnd(-1, 1), t: rnd(2, 5), off: rnd(6), hop: 1.4 }; const cs = false ? 1.9 : 0.78; tw(0.35, k => c.scale.setScalar(Math.max(0.01, cs * k)), E.back); (G.crit ||= []).push(o); if (G.crit.length > 10) { const r = G.crit.shift(); parts.burst(r.g.position.x, r.y + 0.4, r.g.position.z, '#fff', 6); drop(r.g); } parts.burst(x, y + 1.2, z, '#ff5f8a', 4, { up: 3, speed: 1, g: 2, glow: 1, size: 0.14 }); return o; }
const shots = []; export const clearFoes = () => { foes.length = 0; for (const s of shots) drop(s.m, s.mk); shots.length = 0; G.target = null; G.crit = []; };
export function shoot(x, y, z, tx, ty, tz, o = {}) {
  const c = G.W.embers ? '#ff7a1a' : G.W.snow ? '#dff2ff' : '#8fe05a', m = new VB().box(0.62, 0.62, 0.62, 0, 0, 0, c, { r: 0.18, s: 2 }).box(0.24, 0.24, 0.1, 0.1, 0.12, 0.28, '#ffffff', { r: 0.04 }).mesh(mat({ world: false, glow: 0.35 })); G.scene.add(m); const spk = hitCost() - 1; if (spk) { const sp = new VB(); for (const [a, b, c2] of [[0.42, 0, 0], [-0.42, 0, 0], [0, 0.42, 0], [0, -0.42, 0], [0, 0, 0.42], [0, 0, -0.42]]) sp.box(0.2, 0.2, 0.2, a, b, c2, '#ff2f45', { r: 0.02, rot: [0.78, 0.78, 0] }); m.add(sp.mesh(mat({ world: false, glow: 0.4 }))); } m.scale.setScalar((o.big || 1) * (1 + spk * 0.15)); const mk = new T.Mesh(new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: 0.35, depthWrite: false })), rg = new T.Mesh(new T.RingGeometry(0.9, 1, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff2b2b', transparent: true, opacity: 0.9, depthWrite: false })); const R = (o.big || 1) * 1.15; mk.add(rg); mk.position.set(tx, ty + 0.07, tz); mk.scale.setScalar(R); G.scene.add(mk);
  if (o.roll) { const a = Math.atan2(tx - x, tz - z); mk.visible = false; shots.push({ m, mk, roll: 1, x, y: ty + 0.36, z, vx: Math.sin(a) * 6.2, vz: Math.cos(a) * 6.2, t: 0, f: o.f, R }); } else shots.push({ m, mk, x, y, z, tx, ty, tz, t: 0, dur: o.dur || 1.25, f: o.f, R }); }
const kill = (s, i) => { drop(s.m, s.mk); shots.splice(i, 1); };
export function shotsUpdate(dt) {
  const col = G.W.embers ? ['#ff7a1a', '#ffd23f'] : G.W.snow ? ['#fff', '#bfe6ff'] : ['#8fe05a', '#c9ff8a'], orb = (G.pw.orbit || G.perk === 'orbit') && (G.orbT || 0) <= G.t;
  for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.t += dt; const m = s.m.position;
    if (s.back) { const q = s.f && foes.includes(s.f) ? s.f.g.position : null, bx = q ? q.x : s.bx, bz = q ? q.z : s.bz; const k = Math.min(1, s.t / 0.35); m.x = s.x + (bx - s.x) * k; m.z = s.z + (bz - s.z) * k; m.y = s.y + 1 * k + Math.sin(k * 3.14); if (k >= 1) { parts.burst(m.x, m.y, m.z, col, 16); sfx('bonk'); if (q) { s.f.stun = 3.2; s.f.atk = 7; pop3('TOK!', m.x, m.y + 1.4, m.z, { color: '#ffe066', h: 0.9 }); dropGems(m.x, s.f.y, m.z, 2); } G.onBonk?.(s); kill(s, i); } continue; }
    if (s.roll) { s.x += s.vx * dt; s.z += s.vz * dt; const h = G.S.h(s.x, s.z); m.set(s.x, s.y, s.z); s.m.rotation.x += dt * 9; if (Math.random() < dt * 20) parts.add(m.x, m.y - 0.2, m.z, rnd(-0.5, 0.5), 1, rnd(-0.5, 0.5), { color: col[0], size: 0.14, life: 0.4 }); if (Math.hypot(H.pos.x - s.x, H.pos.z - s.z) < 0.75 && H.pos.y < s.y + 0.35) { if (hurt(m)) { } parts.burst(m.x, m.y, m.z, col, 14); kill(s, i); continue; } if (s.t > 3.2 || h < -90 || h > s.y) { parts.burst(m.x, m.y, m.z, col, 10); kill(s, i); continue; } }
    else { const k = Math.min(1, s.t / s.dur); m.set(s.x + (s.tx - s.x) * k, s.y + (s.ty + 0.3 - s.y) * k + Math.sin(k * Math.PI) * 3.4, s.z + (s.tz - s.z) * k); s.m.rotation.x += dt * 6; s.mk.material.opacity = 0.18 + 0.32 * k; s.mk.children[0].scale.setScalar(1.6 - 0.6 * k); if (k >= 1) { sfx('land'); parts.burst(s.tx, s.ty + 0.2, s.tz, col, 18, { speed: 5, up: 4, floor: s.ty + 0.1 }); if (Math.hypot(H.pos.x - s.tx, H.pos.z - s.tz) < s.R && H.pos.y < s.ty + 1.1) hurt(m); kill(s, i); continue; } }
    const near = Math.hypot(H.pos.x - m.x, H.pos.z - m.z), can = m.y < H.pos.y + 2.6; if ((H.spin > 0 && near < 2.1 && can) || (orb && (G.orbT || 0) <= G.t && near < 1.7 && can && s.t > 0.3)) { if (!(H.spin > 0 && near < 2.1)) G.orbT = G.t + [4, 3, 2][(G.pw.orbit || 1) - 1]; s.back = 1; s.t = 0; s.x = m.x; s.y = m.y; s.z = m.z; s.bx = G.bossAt ? G.bossAt.x : m.x + rnd(-4, 4); s.bz = G.bossAt ? G.bossAt.z : m.z - 5; { const q = null; if (q) G.questDone?.(q); } s.mk.visible = false; sfx('kick'); shake(0.25); if (!G.bossAt) ui.toast('GÜZEL VURUŞ!', 'small'); }
  }
}
export function crittersUpdate(dt) {
  for (const o of G.crit || []) { if (o.stay) { M.animCritter(o.g, G.t, true, o.off); continue; } o.t -= dt; if (o.t < 0) { o.t = rnd(1.5, 4); const m = Math.random() < 0.6; o.vx = m ? rnd(-1.6, 1.6) : 0; o.vz = m ? rnd(-1.6, 1.6) : 0; } const nx = o.g.position.x + o.vx * dt, nz = o.g.position.z + o.vz * dt, mv = Math.hypot(o.vx, o.vz) > 0.1; if (G.S.h(nx, nz) === o.y && G.S.h(nx + Math.sign(o.vx) * 0.6, nz + Math.sign(o.vz) * 0.6) === o.y) { o.g.position.x = nx; o.g.position.z = nz; } else { o.vx *= -1; o.vz *= -1; } if (mv) o.g.rotation.y = Math.atan2(o.vx, o.vz); o.hop -= dt; o.g.position.y = o.y + (o.hop > 0 ? Math.abs(Math.sin(G.t * 9 + o.off)) * 0.4 : 0); M.animCritter(o.g, G.t, mv, o.off); }
}
