// stage.js (port of Wildblocks' island run, MIT): one island with stations. The source's number bridge, stepping stones and
// monster rooms are here; what they ask is decided only by rules.js. Running, jumping, crates, power cards, wild mode, gems,
// hearts, the Burpo intro and the rainbow exit are the source's own code.
import { T, U, VB, mat, label, setLabel, numberCube, glowSprite } from './gfx.js';
import * as M from './models.js';
import { WORLDS, buildStage, foeCol, clearView } from './world.js';
import { rng, shuffle } from './math.js';
import { sfx, say, music, musicRate } from './audio.js';
import { ui, $, I, esc, tapOn } from './ui.js';
import { cur, saveNow } from './save.js';
import { G, H, view, wait, tw, E, rnd, pick, clamp, newScene, splat, bake, makePaint, shake, pop3, ring, spawnHero, heroUpdate, camera, ambient, dropGems, putGem, gemsUpdate, floorAt, parts, box, unbox, hurt, heal, toScreen, drop } from './core.js';
import { foes, clearFoes, burpFx, freeCritter, lob, CUBE, shoot, shotsUpdate, crittersUpdate } from './foes.js';
const LIGHT = ['#ff9179', '#ffc25c', '#63dc93', '#82c6ff', '#bea6ff', '#ff9cc9']; // buttons: dark figures stay readable
const V3 = T.Vector3, BC = ['#ff5a3c', '#ffb52e', '#2cc36b', '#2f9bff', '#8a5cff', '#ff6fb1'];
const C = window.MA_CONTENT, R = window.GAME_RULES;
let K = null, st = null, act = () => false;
export const stageState = () => st;
export function bind(kernel, doAct) { K = kernel; act = doAct; }
const S0 = () => K.S;
const level = () => R.level(K.S);

export const POWERS = { // ad, üç düzeyde ne yaptığı, resim, renk
  smash: ['Dev Vuruş', ['Vuruşun çok daha geniş', 'Daha da geniş', 'Bütün odayı vur'], 'smash', '#ff4b4b'], boots: ['Roket Bot', ['Havada bir zıplama daha', 'İki zıplama daha', 'Üç zıplama daha'], 'boot', '#2f9bff'], magnet: ['Mücevher Mıknatısı', ['Mücevherler sana uçar', 'Daha uzaktan uçar', 'Her yerden uçar'], 'gem', '#17b7d8'], shield: ['Balon Kalkan', ['Bir vuruşu engeller, sonra geri gelir', 'Daha çabuk gelir', 'Çok çabuk gelir'], 'shieldi', '#2aa5e8'],
  rainbow: ['Gökkuşağı Koşusu', ['Daha hızlı koş', 'Daha da hızlı', 'Uçar gibi'], 'runr', '#ff5f9e'], giant: ['DEV OL!', ['Kocaman olursun', 'Daha da kocaman', 'Dev mi dev'], 'smash', '#e14fc0'], orbit: ['Koruyucu Taşlar', ['Taşlar etrafında dönüp korur', 'Daha hızlı dönerler', 'Taştan bir duvar'], 'blocks', '#f08a00'], heart: ['Kalp Pastası', ['Bir kalp fazla, hepsi dolu'], 'heartw', '#ff3b5f'],
};
export const PET_PERK = () => null;

// station i belongs to rules room i: 0 bridge, 1 Obur (common multiple), 2 stones, 3 Obur (common divisor), 4 half bridge
const ROOMS = () => [{ type: 'start', r: 6 }, { type: 'arena', r: 9, flat: 1, waves: [] }, { type: 'stones', r: 9 }, { type: 'arena', r: 9, flat: 1, waves: [] }, { type: 'end', r: 5 }];
const GAPS = () => [{ kind: 'math', len: 8 }, { kind: 'open', len: 4 }, { kind: 'jump', len: 8 }, { kind: 'math', len: 8 }];

export function startStage(o = {}) {
  clearFoes(); const s = cur(), w = 0, seed = 20240, r = rng(seed);
  newScene(w, { drain: o.intro ? 1 : 0 }); G.mode = 'stage'; G.tier = 1; G.gold = 0; G.pw = s.pw; G.perk = null; G.fight = false; G.noAtk = false; G.calm = 0; G.hintOn = false; G.zz = null; G.camH = G.camB = null; G.ko = false; G.endless = 0; G.twist = null;
  G.S = buildStage(G.scene, w, ROOMS(), GAPS(), seed, {}); U.uSee.value = 2; carve(G.S); makePaint(G.S);
  st = { w, i: 1, o, tier: 1, room: 0, freed: 0, total: 0, gems: 0, done: false, act: new Set(), crates: [], upd: [], stations: [], t0: G.t }; G.st = st; G.crates = st.crates;
  H.max = 5 + (G.pw.heart || 0); H.hp = H.max; H.wild = 0; H.combo = 0;
  const at = K.S.done ? 5 : level().room;
  dressRooms(); buildStations(at); landmark();
  const R_ = G.S.R, sp = at === 0 ? new V3(G.S.G[0].lane, G.S.G[0].y, G.S.G[0].za + 3.4) : spawnAt(at); spawnHero(sp.x, sp.y, sp.z); splat(sp.x, sp.z, 14, 0.4);
  ui.hud(true); ui.hearts(H.hp, H.max); ui.gems(s.gems); ui.combo(0); ui.ask(null); prog(); $('#smash').innerHTML = I.smash; $('#jump').innerHTML = I.jump; music(w); musicRate(1); G.tick = tick;
  if (o.intro) tutorial(); else ui.banner(C.ISLAND, 'Ada 1', 1700);
  if (K.S.done) { st.done = true; } st.open = null; card();
  return st;
}
function spawnAt(i) {
  const q = G.S.R;
  if (i <= 0) return new V3(q[0].cx, q[0].y, q[0].cz - 0.5);
  if (i === 1) return new V3(q[1].cx, q[1].y, q[1].cz + 2.4);
  if (i === 2) return new V3(q[2].in ?? q[2].cx, q[2].y, q[2].zS + 1.2);
  if (i === 3) return new V3(q[3].cx, q[3].y, q[3].cz + 2.4);
  if (i === 4) return new V3(G.S.G[3].lane, G.S.G[3].y, G.S.G[3].za + 1.6);
  return new V3(q[4].cx, q[4].y, q[4].cz + 1);
}
const prog = () => { const n = K.S.done ? 5 : level().room; ui.prog(n, 5, 'Ada durakları'); };

// ---------- kept from the source ----------
const slab = (w, d, c, o = {}) => { const b = new VB(); if (o.bounce) b.box(w, 0.3, d, 0, -0.3, 0, '#4a5468', { r: 0.08 }).box(w * 0.86, 0.2, d * 0.86, 0, -0.1, 0, '#ff5f9e', { r: 0.08 }).box(w * 0.4, 0.05, d * 0.4, 0, 0.0, 0, '#ffd0e4', { r: 0.02 }); else { b.box(w, 0.28, d, 0, -0.14, 0, c[0], { r: 0.08 }).box(w * 0.82, 0.4, d * 0.82, 0, -0.44, 0, c[1], { r: 0.1 }).box(w * 0.5, 0.36, d * 0.5, 0, -0.76, 0, c[1], { r: 0.1 }); } return b.mesh(mat({ rough: 0.85 })); };
function platform(x, y, z, w, d, o = {}) { const c = o.col || [G.W.top[0], G.W.dirt[0]], g = slab(w, d, c, o); g.position.set(x, y, z); G.scene.add(g); const b = box(x, z, w, d, y, y - 0.6, { unsafe: true, g, bounce: o.bounce ? 15 : 0, ...o.box }); b.home = { x, y, z }; b.dx = b.dy = b.dz = 0;
  st.upd.push((dt) => { let nx = b.home.x, ny = b.home.y, nz = b.home.z; if (o.mx) nx += Math.sin(G.t * (o.sp || 1) + (o.ph || 0)) * o.mx; if (o.my) ny += Math.sin(G.t * (o.sp || 1) + (o.ph || 0)) * o.my; if (b.fall > 0) { b.fall += dt; if (b.fall < 0.7) { nx += Math.sin(G.t * 50) * 0.05; } else { ny -= Math.pow(b.fall - 0.7, 2) * 16; if (b.fall > 2.8) { b.fall = 0; g.scale.setScalar(0.01); tw(0.3, k => g.scale.setScalar(Math.max(0.01, k)), E.back); } } } const cx = (b.x0 + b.x1) / 2; b.dx = nx - cx; b.dy = ny - b.top; b.x0 = nx - w / 2; b.x1 = nx + w / 2; b.top = ny; b.bot = ny - 0.6; b.off = b.fall > 0.95; b.sink = Math.max(0, (b.sink || 0) - dt * 4); if (H.on === b) b.sink = Math.min(1, b.sink + dt * 9); g.position.set(nx, ny - (b.sink || 0) * 0.07, nz); });
  if (o.crumble) b.land = () => { if (!b.fall) { b.fall = 0.001; sfx('wob'); } }; return b; }
function solidWalk(x, y, z, w, d) { return box(x, z, w, d, y, y - 0.5, { safe: true }); }
function gate(q, on) { if (on) { q.gates = []; for (const [x, z] of [[q.in, q.cz + Math.round(q.rz) + 0.2], [q.in2, q.cz + Math.round(q.rz) + 0.2], [q.out2, q.cz - Math.round(q.rz) - 0.2], [q.out, q.cz - Math.round(q.rz) - 0.2]]) { if (x == null) continue; const b = new VB(); for (let i = 0; i < 4; i++) b.box(0.74, 1.3 + (i % 2) * 0.3, 0.6, (i - 1.5) * 0.82, 0.65, 0, i % 2 ? '#3f4f78' : '#55689a', { r: 0.12 }).box(0.16, 0.2, 0.06, (i - 1.5) * 0.82 - 0.14, 0.95, 0.31, '#fff', { r: 0.03 }).box(0.16, 0.2, 0.06, (i - 1.5) * 0.82 + 0.14, 0.95, 0.31, '#fff', { r: 0.03 }).box(0.09, 0.11, 0.04, (i - 1.5) * 0.82 - 0.13, 0.94, 0.35, '#171c2e', { r: 0.01 }).box(0.09, 0.11, 0.04, (i - 1.5) * 0.82 + 0.15, 0.94, 0.35, '#171c2e', { r: 0.01 }); const m = b.mesh(mat({ world: false })); G.scene.add(m); tw(0.4, k => m.position.set(x, q.y - 1.6 * (1 - k), z), E.back); q.gates.push({ m, b: box(x, z, 3.8, 0.7, q.y + 40, q.y - 1), side: [-1, 1].map(k => box(x + k * 6.4, z, 9, 0.5, q.y + 40, q.y - 3)) }); } sfx('gate'); } else { sfx('gate'); for (const g of q.gates || []) { unbox(g.b); g.side.forEach(unbox); parts.burst(g.m.position.x, q.y + 0.7, g.m.position.z, ['#3f4f78', '#7f93c4', '#fff'], 20, { size: 0.3 }); drop(g.m); } q.gates = []; } }
function party() { H.cheer = 1.2; H.face = G.t + 1.2; if (!H.air) { H.vy = 8.5; H.air = true; H.jumps = 1; } G.zoom = 0.8; wait(1).then(() => { if (G.zoom === 0.8) G.zoom = 1; }); }
function rescue(g, y) { // three slips and Dot makes a rainbow. Nobody gets stuck.
  g.slips = 0; g.save = () => { if (g.saved) return; g.saved = true; const za = (g.zS ?? g.za) + 0.5, zb = (g.zN ?? g.zb) - 0.5, L = za - zb, x = g.lane ?? g.cx, b = new VB(); BC.forEach((c, i) => b.box(0.44, 0.14, L, (i - 2.5) * 0.44, -0.08, 0, c, { r: 0.02 })); const m = b.mesh(mat({ world: false, glow: 0.4 })); m.position.set(x, y, (za + zb) / 2); G.scene.add(m); solidWalk(x, y, (za + zb) / 2, 2.7, L); sfx('power'); ui.bubble('Sana gökkuşağı köprüsü yaptım. Haydi!'); say('Sana gökkuşağı köprüsü yaptım. Haydi!'); }; }
function carve(S) { // rooms made of gaps: cut the middle out so there is something to jump across
  for (const q of S.R) if (q.type === 'parkour' || q.type === 'stones') { const zN = q.cz - Math.round(q.rz) + 2, zS = q.cz + Math.round(q.rz) - 2; q.zN = zN; q.zS = zS; for (let z = S.z0; z < S.z0 + S.DZ; z++) for (let x = S.x0; x < S.x0 + S.WX; x++) { const i = S.idx(x, z); if (S.RM[i] !== q.id) continue; if (z > zN && z < zS && Math.abs(x - q.cx) < q.rx + 1.6) S.H[i] = S.VOID; } for (const [z0, z1, l] of [[zS, zS + 2, q.in], [zN - 2, zN, q.out]]) for (let z = z0; z <= z1; z++) { const a = Math.min(q.cx, l ?? q.cx) - 2, b = Math.max(q.cx, l ?? q.cx) + 2; for (let x = a; x <= b; x++) if (S.inb(x, z)) { const i = S.idx(x, z); if (S.H[i] === S.VOID || S.H[i] > q.y) { S.H[i] = q.y; S.RM[i] = q.id; } } } }
  // rebuild the ground mesh and drop props that now float
  if (S.R.some(q => q.zN != null)) S.rebuild();
}
function addCrate(x, y, z, gold) { gold ||= G.twist === 'gold'; const g = (gold ? M.PROPS.goldcrate() : M.PROPS.crate()).mesh(mat({ rough: 0.8, glow: gold ? 0.25 : 0 })); g.position.set(x, y, z); G.scene.add(g); const b = box(x, z, 0.94, 0.94, y + 0.95, y); st.crates.push({ g, b, x, y, z, gold }); }
G.goWild = () => { if (H.wild < 1 || H.wildT > 0 || G.mode !== 'stage' || G.paused || !G.canMove) return; H.wildT = 9; H.wild = 0; st.wildSaid = 0; $('#wild').classList.remove('first'); sfx('wild'); shake(0.6); musicRate(1.22); ui.banner('COŞTUN!', '', 1000, 'pink'); H.inv = 0; for (const f of foes) f.stun = Math.max(f.stun, 2); ring(H.pos.x, H.pos.y + 0.4, H.pos.z, 7, '#ff8ae0', 0.6); if (!G.ghosts) { G.ghosts = [0, 1, 2, 3, 4].map(i => { const m = new T.MeshBasicMaterial({ color: BC[i], transparent: true, opacity: 0, depthWrite: false }), g = (() => { const u = H.g.userData; for (const q of [...Object.values(u.mouth), ...u.brow, ...u.eyes]) q.name = 'face'; return H.g.clone(true); })(); g.traverse(o => { if (o.name === 'face') o.visible = false; if (o.isMesh) { o.material = m; o.castShadow = false; o.renderOrder = -1; } }); g.visible = false; G.scene.add(g); return { g, m, t: 0 }; }); G.aura = glowSprite('#ff8ae0', 5, 0.55); G.scene.add(G.aura); } };

G.onDown = async () => { // out of hearts: a quick breather, then straight back in
  if (G.ko) return; G.ko = true; G.canMove = false; H.cheer = 0; sfx('hurt'); st.downs = (st.downs || 0) + 1; ui.banner('OFF!', 'Kalk, devam!', 1900); G.scene.add(H.kob = ringStar()); await wait(1.9); drop(H.kob); H.kob = null; H.hp = H.max; ui.hearts(H.hp, H.max); H.inv = 3; G.canMove = true; G.ko = false; G.calm = G.t + 8; sfx('heal'); ring(H.pos.x, H.pos.y + 0.2, H.pos.z, 3.4, '#a8f56a', 0.6); };
const ringStar = () => { const g = new T.Group(); for (let i = 0; i < 4; i++) { const m = new VB().box(0.26, 0.26, 0.1, Math.cos(i * 1.57) * 0.7, 0, Math.sin(i * 1.57) * 0.7, '#ffe066', { r: 0.04 }).mesh(mat({ world: false, glow: 0.6 })); g.add(m); } g.position.set(H.pos.x, H.pos.y + 2.1, H.pos.z); return g; };
function shrine(q) {
  const g = new VB(); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; g.box(0.62, 0.62, 0.62, Math.cos(a) * 1.7, 0.4 + Math.sin(a) * 2.3 + (i === 0 || i === 8 ? 0 : 0.3), 0, BC[i % 6], { r: 0.12 }); } for (const s of [-1, 1]) g.box(0.8, 0.5, 0.9, s * 1.75, 0.2, 0, '#5b667d', { r: 0.1 }); const m = g.mesh(mat({ world: false, glow: 0.2 })), z = q.cz - 1.4; m.position.set(q.cx, q.y, z); G.scene.add(m); const boss = G.S.R.some(r => r.type === 'boss'), p = new T.Mesh(new T.PlaneGeometry(3, 2.9), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: U, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 u; uniform float uTime; void main(){ vec2 q = u - vec2(0.5, 0.35); q.y *= q.y > 0.0 ? 0.8 : 1.4; float d = length(q); float a = atan(q.y, q.x); vec3 c = 0.6 + 0.4 * cos(6.283 * (a / 6.283 + d * 2.0 - uTime * 0.6 + vec3(0.0, 0.33, 0.67))); float s = smoothstep(0.5, 0.36, d); gl_FragColor = vec4(c * (1.0 + 0.6 * sin(d * 40.0 - uTime * 8.0)), s * 0.9); }' })); p.position.set(q.cx, q.y + 1.5, z); G.scene.add(p); const gl = glowSprite('#ffe0a0', 6, 0.45); gl.position.set(q.cx, q.y + 1.6, z); G.scene.add(gl); if (boss) { m.visible = p.visible = gl.visible = false; st.openDoor = () => { m.visible = p.visible = gl.visible = true; sfx('chest'); tw(0.6, k => { m.scale.setScalar(Math.max(0.01, k)); p.scale.setScalar(Math.max(0.01, k)); }, E.back); parts.burst(q.cx, q.y + 1.6, z, BC, 40, { glow: 1, speed: 7, up: 6 }); }; }
  for (const s of G.S.solids) if (Math.hypot(s.x - q.cx, s.z - z) < 2.6) s.off = true; st.upd.push(() => { if (!st.done && p.visible && Math.abs(H.pos.x - q.cx) < 1.4 && Math.abs(H.pos.z - z) < 0.7 && H.pos.y < q.y + 2.5) { st.done = true; finish(q); } });
}
async function tutorial() {
  const s = cur(), touch = document.body.classList.contains('touch'), a = G.S.R[0], run = G.run; gate(a, true); $('#toasts').innerHTML = ''; G.canMove = false; U.uDrain.value = 0; U.uSea.value = 1; H.face = 1e9; ui.hud(false); G.camB = 11.8; G.camH = 7.4; st.act.add(0); st.room = 0; // the start stays unpainted for now, so we can watch the colour drain out of it
  // Big Burpo drops in and swallows the colour
  const g = M.makeBoss(0, foeCol(0), 1.5), bx = a.cx + 0.4, bz = a.cz - 2.6; G.scene.add(g); g.position.set(bx, a.y + 16, bz); let open = 0, pose = null, snap = 0; const upd = () => M.animGulper(g, G.t, { open, pose, snap, look: { x: 0, y: 0 } }); st.upd.push(upd); G.focus = { x: a.cx, z: a.cz - 1.5, k: 1 }; G.zoom = 0.86; await wait(0.9); H.face = 0; await tw(0.45, k => { g.position.set(bx, a.y + 12 * (1 - k), bz); }, E.in); sfx('slam'); shake(1); H.knock = 1; H.scare = 1; H.yaw = Math.atan2(bx - H.pos.x, bz - H.pos.z) + 0.75; /* he jumps and spins round, half to us so we see his face */ H.vy = 9; H.air = true; H.jumps = 1; ring(bx, a.y + 0.2, bz, 7, '#fff', 0.5); parts.burst(bx, a.y + 0.3, bz, [G.W.path, '#fff'], 30, { speed: 9, up: 4 }); say('Eyvah! Koca Gurk sayıları yutuyor! Renkler kayboluyor!'); ui.bubble('Eyvah! Koca Gurk sayıları yutuyor!', 2500); await wait(0.5); open = 1.2; sfx('grow');
  await tw(1.9, k => { U.uDrain.value = Math.min(1, k * 1.15); U.uSea.value = 1 - 0.65 * k; pose = { sx: 1 + k * 0.35, sy: 1 + k * 0.2 }; for (let i = 0; i < 2; i++) { const an = rnd(6.28), r = rnd(4, 8); parts.add(bx + Math.cos(an) * r, a.y + rnd(0.2, 2.5), bz + 1 + Math.sin(an) * r * 0.7, 0, 0, 0, { color: pick(['#ff5a3c', '#ffb52e', '#2cc36b', '#2f9bff', '#8a5cff']), glow: 1, size: 0.26, life: 0.9, g: 0, home: () => ({ x: bx, y: a.y + 1.9, z: bz + 0.6 }) }); } });
  if (run !== G.run) return; U.uDrain.value = 1; open = 0; pose = { sx: 1.3, sy: 1.15, lean: -0.25, squint: 1 }; await wait(0.35); open = 1.3; snap = 1; pose = { sx: 0.95, sy: 1.15, lean: 0.3 }; sfx('mega'); G.punch = 1.2; H.knock = 1.6; { const y0 = H.pos.z; tw(0.4, k => { H.pos.z = y0 + 1.1 * k; }, E.out); } shake(0.9); pop3('BÜÜÜRP!', bx + 0.4, a.y + 2.9, bz + 1.4, { h: 1.5, color: '#b6ff6e', tilt: 0.12 }); for (let i = 0; i < 50; i++) parts.add(bx + rnd(-0.5, 0.5), a.y + 1.8, bz + 1, rnd(-5, 5), rnd(0, 6), rnd(5, 13), { color: pick(['#c9ff8a', '#8fe05a']), size: rnd(0.2, 0.55), life: 1, g: 2, drag: 1.6 }); await wait(1.3); snap = 0; open = 0.2; pose = null; await tw(0.8, k => { g.position.set(bx, a.y + Math.sin(k * 1.57) * 13, bz - k * 16); }, E.in); st.upd.splice(st.upd.indexOf(upd), 1); drop(g);
  splat(a.cx, a.cz, a.rx + 3, 0.9); H.scare = 0; H.face = G.t + 1.6; H.cheer = 1.4; ui.hud(true); G.focus = null; G.zoom = 1; G.camB = G.camH = null; G.canMove = true; say('Renkleri yalnız sen geri getirebilirsin. Haydi!'); ui.bubble('Renkleri yalnız SEN geri getirebilirsin. Haydi!', 2600); await wait(2.2); if (run !== G.run) return;
  const tell = (t, id, ms) => { ui.bubble(t, ms ?? 6000); say(t, id); }; tell(touch ? 'Sol alttaki yuvarlağa dokunup kaydır: koş!' : 'Ok tuşlarıyla koş!', touch ? 'tut_run' : 'tut_runk'); $('#stick').classList.add('first'); const p0 = H.pos.clone(); await until(() => H.pos.distanceTo(p0) > 1.6); $('#stick').classList.remove('first'); await wait(0.4); tell(touch ? 'Zıpla! Mavi düğmeye bas. İki kez basarsan havada bir daha zıplarsın.' : 'Zıpla! Boşluk tuşuna bas; havada bir daha bas.', touch ? 'tut_jump' : 'tut_jumpk'); $('#jump').classList.add('first'); let j = false; await until(() => (j ||= H.air && H.vy > 3)); $('#jump').classList.remove('first'); await wait(0.8); tell(touch ? 'Sandığı kır! Yaklaş ve kırmızı düğmeye bas.' : 'Sandığı kır! Yaklaş ve F’ye bas.', touch ? 'tut_smash' : 'tut_smashk'); $('#smash').classList.add('first'); if (!st.crates.some(c => Math.hypot(c.x - a.cx, c.z - a.cz) < 6)) addCrate(Math.round(a.cx + 2), a.y, Math.round(a.cz), false); const n = s.stat.crates; await until(() => s.stat.crates > n); $('#smash').classList.remove('first'); await wait(0.3); gate(a, false); tell('Yolu izle. Renkleri geri getirelim!', 'tut_go', 3500); s.seen.tut = 1; saveNow();
}
const until = (fn) => new Promise(r => { const run = G.run, k = () => { if (run !== G.run) return; if (fn()) r(); else G.timers.push({ t: G.t + 0.1, r: k }); }; k(); });

function breakCrate(c) { st.crates.splice(st.crates.indexOf(c), 1); unbox(c.b); drop(c.g); sfx('crate'); shake(0.18); parts.burst(c.x, c.y + 0.5, c.z, c.gold ? ['#ffc628', '#fff2b0'] : ['#c98a45', '#8f5a28', '#e0a860'], 16, { size: 0.26, up: 6 }); dropGems(c.x, c.y, c.z, c.gold ? 8 : 2); }
function dressRooms() {
  const S = G.S, r = S.r; for (const q of S.R) {
    const free = (x, z) => S.h(x, z) === q.y && !S.solids.some(s => Math.hypot(s.x - x, s.z - z) < 1.1) && Math.hypot(x - q.cx, z - q.cz) > 3.2 && z > q.cz;
    let n = q.type === 'stones' ? 0 : q.type === 'arena' ? 3 : 2, g = 0; while (n > 0 && g++ < 80) { const a = r() * 6.28, x = Math.round(q.cx + Math.cos(a) * q.rx * 0.7), z = Math.round(q.cz + Math.sin(a) * q.rz * 0.66); if (free(x, z) && !(q.in != null && Math.abs(x - q.in) < 2.5)) { addCrate(x, q.y, z, r() < 0.06); n--; } }
    if (q.type === 'end') shrine(q); if (q.type === 'start') for (let i = 0; i < 3; i++) putGem((q.out ?? q.cx) + 2.4, q.y + 0.6, q.cz - i * 0.9);
  }
}
// The source's landmarks were AI models with unclear rights; this tower is our own, built from blocks.
function landmark() {
  const f = G.S.isles.find((e) => e.mark); if (!f) return;
  const b = new VB(), c = ['#ff5a3c', '#ffb52e', '#2cc36b', '#2f9bff', '#8a5cff'];
  for (let i = 0; i < 5; i++) { const w = 3 - i * 0.38; b.box(w, 1.1, w, 0, 0.55 + i * 1.1, 0, i % 2 ? '#f4efe2' : c[i], { r: 0.18 }); b.box(w + 0.3, 0.18, w + 0.3, 0, 1.1 + i * 1.1, 0, '#8a5a35', { r: 0.06 }); b.box(0.34, 0.5, 0.06, 0, 0.55 + i * 1.1, w / 2 + 0.02, '#1c2340', { r: 0.04 }); }
  b.box(1.2, 0.7, 1.2, 0, 6.0, 0, '#ff5a3c', { r: 0.3 }).box(0.7, 0.6, 0.7, 0, 6.55, 0, '#ffb52e', { r: 0.25 }).box(0.14, 1.4, 0.14, 0, 7.4, 0, '#8a5a35', { r: 0.03 }).box(0.9, 0.5, 0.06, 0.5, 7.8, 0, '#2f9bff', { r: 0.02 });
  const m = b.mesh(mat({ world: false, rough: 0.7 })); m.position.set(f.cx, f.y, f.cz - 0.4); m.scale.setScalar(0.9); G.scene.add(m);
}

// ---------- the card: the source's question strip, showing the task of the rules ----------
const chip = () => { const s = K.S; return R.modeled(s) ? 'Örnek' : level().phase === 'guided' ? 'Birlikte' : level().phase === 'transfer' ? 'Yeni durum' : 'Tek başına'; };
export function prompt() {
  const s = K.S, t = level().task, it = s.item;
  if (t === 'T01') return { title: `Köprü: boşluk ${it.label}`, text: `Kalasları uç uca tam ${it.label} olacak biçimde seç, sonra köprüyü dene.` };
  if (t === 'T05') return { title: 'Yarım köprü', text: `Köprünün tamamı ${it.total}. Duran parça ${it.built}. Kalan boşluğu tam kapat.` };
  if (t === 'T02') return { title: `Obur: ${it.sa} ve ${it.sb} sepetler`, text: `Obur’a öyle sayıda meyve ver ki iki sepet türüne de artansız sığsın. Sayı olabildiğince küçük olsun.` };
  if (t === 'T03') return { title: `6 ile bölünen taşlar (${s.step + 1}. sıra)`, text: 'Yalnız 6 ile kalansız bölünen taş seni taşır. O taşın üstüne zıpla.' };
  return s.step === 0 ? { title: `${it.a} elma, ${it.b} armut`, text: 'Sepetlerin hepsinde elma sayısı aynı, armut sayısı aynı olacak; hiçbiri artmayacak. En çok kaç sepet? Obur’a sepet sayısı kadar meyve ver.' }
    : { title: `${it.answer} sepet hazır`, text: `${it.a} elma ve ${it.b} armut bu sepetlere eşit dağıldı. Bir sepette toplam kaç meyve var? O kadar meyve ver.` };
}
const sayLine = () => {
  const s = K.S, m = s.say || {};
  if (m.text) return m.text;
  if (m.key === 'again') return 'Güzel! Şimdi yeni sayılarla, hiç yardım almadan bir tane çöz.';
  if (m.key === 'your') return 'Sıra sende. Takılırsan ampule bas.';
  if (m.key === 'alone') return 'Harika! Artık tek başınasın.';
  if (m.key === 'next') return level().task === 'T03' ? 'Sağlam taş! Sıradaki sıra.' : 'Doğru! Şimdi ikinci adım.';
  if (R.modeled(s)) return modelLine();
  return '';
};
function modelLine() {
  const s = K.S, t = level().task, it = s.item, have = R.sum(s);
  if (t === 'T01') { const sol = it.solution.map((i) => it.planks[i]); return `Örnek: ${it.label} = ${it.gap} cm. ${sol.map((p) => (p[1].endsWith(' m') ? `${p[1]} = ${p[0]} cm` : p[1])).join(', ')} toplanınca ${it.gap} cm eder. Parlayan kalaslara bas, sonra “Köprüyü dene”.`; }
  if (t === 'T02') { const m = (x) => Array.from({ length: it.answer / x }, (_, i) => x * (i + 1)).join(', '); return `Örnek: ${it.a}’nin katları ${m(it.a)}. ${it.b}’nin katları ${m(it.b)}. İlk ortak sayı ${it.answer}. Parlayan düğmeyle ${it.answer} meyve ver (${have} oldu).`.replace(`${it.a}’nin katları`, `${it.a} sayısının katları:`).replace(`${it.b}’nin katları`, `${it.b} sayısının katları:`); }
  if (t === 'T03') { const n = R.target(s); return `Örnek: ${n} çift ve rakamları toplamı ${String(n).split('').reduce((a, d) => a + +d, 0)}, 3’ün katı. Demek ki 6’ya bölünür. Parlayan taşa zıpla.`; }
  if (s.step === 0) { const d = (x) => Array.from({ length: x }, (_, i) => i + 1).filter((k) => x % k === 0).join(', '); return `Örnek: ${it.a} sayısını bölenler ${d(it.a)}; ${it.b} sayısını bölenler ${d(it.b)}. En büyük ortak olan ${it.answer}. Sepet sayısı kadar meyve ver.`; }
  return `Örnek: ${it.a} : ${it.answer} = ${it.a / it.answer} elma, ${it.b} : ${it.answer} = ${it.b / it.answer} armut. Toplam ${it.each} meyve ver.`;
}
export function card() {
  const s = K.S; if (s.done) { ui.ask(null); return; }
  const t = level().task, kind = R.KIND[t], p = prompt(), good = R.modeled(s) ? R.goodActions(s) : new Set(), legal = new Set(R.actions(s).map((a) => a.id));
  const near_ = !st || st.open === level().room, line = near_ ? sayLine() : (s.say?.tone === 'warn' || s.say?.tone === 'hint' ? s.say.text : '');
  const g = (id) => (good.has(id) ? ' glow' : '');
  let row = '';
  if (kind === 'bridge') row = `<div class="planks">${s.order.map((i, k) => `<button class="plank${s.bag.includes(i) ? ' no' : ''}${g(`add-${i}`)}" data-ga-action="add-${i}" ${legal.has(`add-${i}`) ? '' : 'disabled'} style="background-color:${LIGHT[k % 6]}">${esc(s.item.planks[i][1])}</button>`).join('')}</div>`;
  if (kind === 'obur') row = `<div class="tray"><span class="belly">Karnında <b>${R.sum(s)}</b></span><button class="num ten${g('feed-10')}" data-ga-action="feed-10">+10</button><button class="num${g('feed-1')}" data-ga-action="feed-1">+1</button></div>`;
  if (kind === 'stones') row = `<div class="tray">${s.item.rows[s.step].map((n, i) => `<button class="num stone${g(`hop-${i}`)}" data-ga-action="hop-${i}" style="background-color:${LIGHT[(i + s.step * 2) % 6]}">${n}</button>`).join('')}</div>`;
  const btn = (id, cls, txt) => (legal.has(id) ? `<button class="act ${cls}${g(id)}" data-ga-action="${id}">${txt}</button>` : '');
  const acts = `${btn('undo', 'plain', 'Geri al')}${btn('hint', 'bulbx', `${I.bulb || ''} İpucu`)}${btn('check', 'go', kind === 'bridge' ? 'Köprüyü dene' : 'Yut!')}`;
  if (line) ui.hint(`<p class="${s.say?.tone || 'info'}"${s.say?.tone === 'ok' ? ' data-ga-confirmed' : ''}>${esc(line)}</p>`); else ui.hint(null);
  ui.ask(`<div class="task"><i class="chip">${chip()}</i><div class="q"><button class="say" data-ga-action="listen" aria-label="Sesli oku">${I.say}</button><div><b>${esc(p.title)}</b><small>${esc(near_ ? p.text : 'Durağa yürü ya da bir düğmeye dokun.')}</small></div></div></div>${row}<div class="acts">${acts}</div>${confirmed && confirmed.n === s.served ? `<p class="did" data-ga-confirmed="${confirmed.id}">${esc(confirmed.text)}</p>` : ''}`);
  $('#ask').classList.toggle('far', !near_);
  const first = [...good][0]; if (first) $(`#ask [data-ga-action="${first}"]`)?.setAttribute('data-ga-prompt', first);
  else $('#ask .planks button, #ask .tray button')?.setAttribute('data-ga-prompt', '');
}
// one listener for the whole card, so a redraw between finger down and up never loses the tap
let confirmed = null; // the last thing the child did, said back to them
const told = (id) => { const s = K.S; if (id.startsWith('add-')) return `${s.item.planks?.[Number(id.slice(4))]?.[1] ?? ''} köprü başına kondu.`; if (id.startsWith('feed-')) return `${id.slice(5)} meyve verildi.`; return 'Tamam.'; };
export function confirm(id) { confirmed = /^(add|feed)-/.test(id) ? { id, text: told(id), n: K.S.served } : null; }
export function press(id) {
  if (!st) { if (id !== 'listen') { act(id); card(); } return; } // the island is still loading: the task already works
  if (G.paused || G.t < (st.tap || 0)) return; st.tap = G.t + 0.12;
  if (id === 'listen') { G.forceSay?.(); const p = prompt(); say(`${p.title}. ${p.text} ${sayLine()}`); return; }
  const room = level().room; if (st.open !== room) { const p = spawnAt(room); H.pos.copy(p); H.safe.copy(p); H.vx = H.vy = H.vz = 0; G.snapSoft = 1; openStation(room); }
  if (id.startsWith('hop-')) { const o = st.stations[room].rows[K.S.step]?.[Number(id.slice(4))]; if (o) { H.pos.set((o.b.x0 + o.b.x1) / 2, G.S.R[2].y + 0.6, (o.b.z0 + o.b.z1) / 2); H.vx = H.vy = H.vz = 0; } }
  act(id);
}

// ---------- stations ----------
function buildStations(at) {
  const S = G.S;
  const gaps = S.G;
  for (const g of gaps) { g.len = g.za - g.zb - 1; const mid = (g.za + g.zb) / 2, y = g.y;
    if (g.kind === 'open') { const b = new VB(), len = g.len; for (let k = 0; k < len * 2; k++) b.box(2.5, 0.16, 0.44, 0, -0.08, g.za - 0.75 - k * 0.5 - mid, k % 2 ? '#b97a42' : '#a56a36', { r: 0.03 }); for (const s of [-1, 1]) b.box(0.16, 0.9, 0.16, s * 1.25, 0.35, (len + 0.8) / 2, '#7a4d28', { r: 0.03 }).box(0.16, 0.9, 0.16, s * 1.25, 0.35, -(len + 0.8) / 2, '#7a4d28', { r: 0.03 }).box(0.08, 0.08, len + 0.8, s * 1.25, 0.62, 0, '#e8d6a8', { r: 0.02 }); const m = b.mesh(mat({ rough: 0.9 })); m.position.set(g.lane, y, mid); G.scene.add(m); solidWalk(g.lane, y, mid, 2.7, len + 1.4); }
    else if (g.kind === 'jump') { for (let k = 0; k < 3; k++) { const z = g.za - 0.5 - (k + 0.5) * (g.len / 3); platform(g.lane + (k % 2 ? 0.7 : -0.7), y, z, 2.5, g.len / 3 - 0.75); putGem(g.lane + (k % 2 ? 0.7 : -0.7), y + 1.0, z); } rescue(g, y); }
  }
  st.stations = [bridgeStation(0, gaps[0], at), oburStation(1, S.R[1], at), stoneStation(2, S.R[2], at), oburStation(3, S.R[3], at), bridgeStation(4, gaps[3], at)];
}
const near = (z0, z1, x, dx) => H.pos.z < z0 && H.pos.z > z1 && Math.abs(H.pos.x - x) < dx;
function openStation(i) { if (st.open === i) return; st.open = i; st.hold = G.t + 0.2; const q = st.stations[i]; q.enter?.(); card(); const p = prompt(); say(`${p.title}. ${p.text} ${sayLine()}`); }
function closeStation() { const i = st.open; if (i == null) return; st.open = null; st.stations[i].leave?.(); G.focus = null; G.zoom = 1; card(); }

// ---------- number bridge (source: planks that must add up exactly) ----------
function bridgeStation(room, g, at) {
  const y = g.y, L = g.len, z0 = g.za - 0.5, b = new VB();
  for (const s of [-1, 1]) for (const z of [0.3, -L - 0.3]) b.box(0.3, 1.5, 0.3, s * 1.6, 0.4, z, '#7a4d28', { r: 0.05 }).box(0.42, 0.2, 0.42, s * 1.6, 1.2, z, '#ffc628', { r: 0.05 });
  const m = b.mesh(mat({ rough: 0.8 })); m.position.set(g.lane, y, z0); G.scene.add(m);
  const q = { room, g, planks: [], items: null };
  if (at > room) { fill(); return q; }
  q.wall = box(g.lane, g.za - 0.72, 22, 0.2, y + 40, y - 1);
  function fill() { const n = Math.round(L / 1.2), d = L / n; const v = new VB(); for (let k = 0; k < n; k++) v.box(2.5, 0.26, d * 0.94, 0, 0, -(k + 0.5) * d, BC[k % 6], { r: 0.06 }); const mm = v.mesh(mat({ world: false })); mm.position.set(g.lane, y - 0.13, z0); G.scene.add(mm); solidWalk(g.lane, y, z0 - L / 2, 2.6, L + 1); q.full = mm; }
  // the planks lie where they would reach (guided) or wait in a stack at the bridge head (alone: no preview)
  q.sync = (roll) => {
    for (const p of q.planks) drop(p); q.planks = [];
    const s = K.S; if (R.level(s).room !== room) return;
    const it = s.item, u = L / it.gap, alone = R.independent(s) && !roll; let at_ = 0;
    s.bag.forEach((i, k) => {
      const [cm, text] = it.planks[i], len = alone ? 1.1 : cm * u, v = new VB();
      v.box(2.5, 0.26, len * 0.95, 0, 0, -len / 2, BC[s.order.indexOf(i) % 6], { r: 0.06 }); const mm = v.mesh(mat({ world: false }));
      const lb = label(text, 0.7); lb.position.set(0, 0.75, -len / 2); mm.add(lb);
      if (alone) mm.position.set(g.lane - 3.1, y + 0.15 + k * 0.3, g.za + 0.9); else mm.position.set(g.lane, y - 0.13 + k * 0.001, z0 - at_);
      at_ += cm * u; G.scene.add(mm); q.planks.push(mm);
      if (roll) { const zt = mm.position.z; mm.position.y += 3; tw(0.3 + k * 0.12, (e) => { mm.position.y = y - 0.13 + (1 - e) * 3; }, E.in); }
    });
    q.gapLabel && drop(q.gapLabel); q.gapLabel = label(s.item.label || s.item.total, 1.3, { color: '#ffe066' }); q.gapLabel.position.set(g.lane, y + 1.9, z0 - L / 2); G.scene.add(q.gapLabel);
    q.builtMesh && drop(q.builtMesh); if (s.item.built) { const lb = label(`duran: ${s.item.built}`, 0.62); lb.position.set(g.lane + 3, y + 1.3, z0 - L / 2); G.scene.add(lb); q.builtMesh = lb; }
  };
  q.enter = () => { G.focus = { x: g.lane, z: g.za - 2.2, k: 0.78 }; G.zoom = 1.1; q.sync(); };
  q.result = async (res) => {
    st.hold = G.t + 1.2; q.sync(true);
    if (!res.ok) { sfx('wob'); ui.toast(res.value < R.target(K.S) ? 'KISA KALDI!' : 'TAŞTI!', 'warn'); await wait(1.1); q.sync(); card(); return; }
    sfx('chest'); parts.burst(g.lane, y + 0.5, z0 - L / 2, BC, 26, { up: 8, speed: 5 }); dropGems(g.lane, y + 0.5, z0 - L / 2, 4);
  };
  q.finish = async () => {
    st.hold = G.t + 1.6; q.sync(true); await wait(0.7); for (const p of q.planks) drop(p); q.planks = []; q.gapLabel && drop(q.gapLabel); q.builtMesh && drop(q.builtMesh); unbox(q.wall); fill(); sfx('chest'); splat(g.lane, z0 - L / 2, 7); parts.burst(g.lane, y + 0.5, z0 - L / 2, BC, 34, { up: 8, speed: 5 }); for (let i = 0; i < 5; i++) putGem(g.lane, y + 0.7, z0 - (i + 0.5) * L / 5); H.cheer = 1; ui.banner('KÖPRÜ KURULDU!', '', 1400, 'green');
  };
  st.upd.push(() => { if (R.level(K.S).room !== room || K.S.done) return; const n = near(g.za + 4.6, g.za - 1.2, g.lane, 5.5); if (n && st.open !== room && H.pos.y >= y - 0.5) openStation(room); else if (!n && st.open === room && H.pos.z > g.za + 7) closeStation(); });
  return q;
}

// ---------- Obur: the belly takes exactly the number the child builds (source: the Chonk monster) ----------
function oburStation(room, r, at) {
  const q = { room, r, minions: [] };
  if (at > room) return q;
  const x = r.cx, z = r.cz - 2.6, y = r.y, f = M.makeGulper({ col: foeCol(room === 1 ? 0 : 1), size: 1.5, horn: 0, eyes: 2 }); f.position.set(x, y, z); G.scene.add(f);
  const blk = box(x, z, 2.6, 2.2, y + 2.6, y); let open = 0, fat = 0, pose = null, snap = 0, gone = false, belly = null;
  for (const s of G.S.solids) if (Math.hypot(s.x - x, s.z - z) < 4) s.off = true;
  const name = label('Obur', 0.75, { color: '#fff' }); name.position.set(x, y + 4.1, z); G.scene.add(name);
  const setBelly = () => { belly && drop(belly); belly = label(String(R.sum(K.S)), 1.1, { color: '#ffe066' }); belly.position.set(x, y + 1.15, z + 1.75); G.scene.add(belly); };
  st.upd.push((dt) => { if (gone) return; fat *= Math.pow(0.4, dt); M.animGulper(f, G.t, { open: open || (st.open === room ? 0.25 + Math.sin(G.t * 4) * 0.1 : 0), fat: fat + (st.open === room ? Math.min(0.3, R.sum(K.S) / 260) : 0), pose, snap, look: { x: clamp((H.pos.x - x) / 5, -1, 1), y: 0 } }); });
  const spawn = () => { if (q.minions.length) return; for (let k = 0; k < 3; k++) { const m = M.makeGulper({ col: foeCol(2 + k), size: 0.45, horn: 2, eyes: 1, lite: true }); const o = { m, a: k * 2.1 + 0.6, atk: 4 + k * 2.6, hp: 1 }; m.position.set(x, y, z); G.scene.add(m); q.minions.push(o); } };
  st.upd.push((dt) => {
    for (const o of q.minions) {
      if (!o.m) continue; o.a += dt * 0.35; const mx = r.cx + Math.cos(o.a) * r.rx * 0.62, mz = r.cz + Math.sin(o.a) * r.rz * 0.5 + 0.6; o.m.position.set(mx, y + Math.abs(Math.sin(G.t * 5 + o.a)) * 0.35, mz); o.m.rotation.y = Math.atan2(H.pos.x - mx, H.pos.z - mz); M.animGulper(o.m, G.t, { moving: true, look: { x: 0, y: 0 } });
      if (H.spin > 0 && Math.hypot(H.pos.x - mx, H.pos.z - mz) < 2) { sfx('bonk'); shake(0.2); pop3('PAT!', mx, y + 1.8, mz, { color: '#ffe066' }); parts.burst(mx, y + 0.6, mz, foeCol(2), 16, { up: 5 }); dropGems(mx, y, mz, 3); drop(o.m); o.m = null; continue; }
      // slime is thrown rarely, and never while a hint or an explanation is being read
      o.atk -= dt; if (o.atk < 0 && !R.modeled(K.S) && K.S.say?.tone !== 'warn' && K.S.say?.tone !== 'hint' && st.open === room) { o.atk = 16 + rnd(6); shoot(mx, y + 1, mz, H.pos.x, y, H.pos.z, {}); }
    }
  });
  q.enter = () => { G.focus = { x, z: r.cz + 0.6, k: 0.85 }; G.zoom = 1.02; spawn(); setBelly(); gate(r, true); };
  q.fed = async (n) => { st.hold = G.t + 0.12; setBelly(); open = 1; const c = numberCube(n, CUBE[n === 10 ? 0 : 1], n === 10 ? 0.62 : 0.45); H.yaw = Math.atan2(x - H.pos.x, z - H.pos.z); H.throwT = 0.3; sfx('throw'); await lob(new V3(H.pos.x, H.pos.y + 1.5, H.pos.z), new V3(x, y + 2, z + 1), c, 0.3); drop(c); sfx('gulp'); fat = 0.14; open = 0; };
  q.result = async (res) => {
    st.hold = G.t + 1.1; setBelly();
    if (!res.ok) { open = 1; sfx('spit'); pop3('PTÜÜ!', x + 2, y + 2.6, z + 0.6, { h: 0.85, color: '#ffb3c7' }); parts.burst(x, y + 2, z + 1.2, CUBE, 18, { speed: 5, up: 4 }); await wait(0.7); open = 0; return; }
    burpFx(x, y, z, 1.2); for (let i = 0; i < 2; i++) freeCritter(x + (i ? 1.6 : -1.6), y, z + 2, r); dropGems(x, y, z + 2, 5);
  };
  q.finish = async () => {
    st.hold = G.t + 2.2; open = 1.3; snap = 1; pose = { sx: 0.85, sy: 1.25, lean: 0.3 }; burpFx(x, y, z, 1.8); await wait(0.45); gone = true; tw(0.4, (k) => { f.scale.setScalar(Math.max(0.01, 1 - k) * 1); f.rotation.y = k * 6; }, E.in).then(() => drop(f)); unbox(blk); belly && drop(belly); drop(name);
    for (const o of q.minions) if (o.m) { parts.burst(o.m.position.x, y + 0.5, o.m.position.z, foeCol(2), 12); drop(o.m); o.m = null; }
    for (let i = 0; i < 4; i++) freeCritter(x + (i - 1.5) * 1.3, y, z + 1.5, r); dropGems(x, y, z + 1, 10); gate(r, false); splat(r.cx, r.cz, r.rx + 4, 1.4); ui.banner('OBUR DOYDU!', '', 1400, 'green'); party(); heal(1); await wait(1.2); if (room === 1) powerCards();
  };
  st.upd.push(() => { if (R.level(K.S).room !== room || K.S.done || gone) return; if (st.open !== room && !H.air && Math.hypot((H.pos.x - r.cx) / r.rx, (H.pos.z - r.cz) / r.rz) < 0.86) openStation(room); });
  return q;
}

// ---------- stepping stones (source: hop on the right number) ----------
function stoneStation(room, r, at) {
  const y = r.y, L = r.zS - r.zN - 1, q = { room, r, rows: [] };
  const zOf = (k) => r.zS - 0.5 - (k + 0.5) * (L / 2);
  if (at > room) { solidWalk(r.cx, y, (r.zS + r.zN) / 2, 3, L + 1.4); const v = new VB(); for (let k = 0; k < L * 2; k++) v.box(2.6, 0.2, 0.44, 0, -0.1, -k * 0.5, k % 2 ? '#8a93a8' : '#a3acc2', { r: 0.04 }); const m = v.mesh(mat({ world: false })); m.position.set(r.cx, y, r.zS - 0.5); G.scene.add(m); return q; }
  const wall = box(r.cx, r.zN - 0.35, 14, 0.3, y + 30, y - 1); let pending = null, stand = 0;
  const clear = () => { for (const row of q.rows) for (const o of row) { unbox(o.b); drop(o.b.g); const i = st.upd.indexOf(o.tick); if (i >= 0) st.upd.splice(i, 1); } q.rows = []; };
  q.build = () => {
    clear(); const s = K.S, it = s.item;
    for (let k = 0; k < 2; k++) {
      q.rows.push(it.rows[k].map((n, i) => {
        const x = r.cx + (i - 1.5) * 2.75, b = platform(x, y, zOf(k), 2.3, Math.min(2.6, L / 2 - 0.9), { col: [BC[(i + k * 2) % 6], '#5b667d'] }), tick = st.upd[st.upd.length - 1];
        const lb = label(String(n), 0.92); lb.position.set(0, 0.85, 0); b.g.add(lb); b.g.scale.setScalar(0.01); tw(0.35 + i * 0.07, (e) => b.g.scale.setScalar(Math.max(0.01, e)), E.back);
        const o = { b, n, i, k, tick }; b.stone = o; b.safe = false; return o;
      }));
    }
  };
  // standing on a stone for a moment is the answer; touching it in passing is not, and falling costs nothing
  st.upd.push((dt) => {
    if (st.open !== room || G.t < (st.hold || 0)) return; const o = !H.air && H.on?.stone;
    if (!o || o.k !== K.S.step) { pending = null; stand = 0; return; }
    if (pending !== o) { pending = o; stand = 0; } stand += dt;
    if (stand > 0.4) { pending = null; stand = -9; act(`hop-${o.i}`); }
    if (R.modeled(K.S)) for (const s of q.rows[K.S.step] || []) if (R.goodActions(K.S).has(`hop-${s.i}`)) s.b.g.scale.setScalar(1 + Math.sin(G.t * 6) * 0.06);
  });
  q.enter = () => { G.focus = { x: r.cx, z: (r.zS + r.zN) / 2 + 1, k: 0.55 }; G.zoom = 1.14; if (!q.rows.length) q.build(); gate(r, true); };
  q.result = async (res, row, i) => {
    st.hold = G.t + 0.6;
    const o = q.rows[row]?.[i];
    if (!res.ok) { sfx('wob'); ui.toast('BU TAŞ TAŞIMADI!', 'warn'); if (o) { o.b.fall = 0.3; } return; }
    if (o) { H.safe.set((o.b.x0 + o.b.x1) / 2, y, zOf(row)); parts.burst(H.pos.x, y + 0.3, H.pos.z, ['#a8f56a', '#fff'], 18, { glow: 1 }); dropGems(H.pos.x, y, zOf(row), 3); for (const x of q.rows[row]) if (x !== o) { x.b.fall = 0.6; x.b.home.y -= 60; } }
  };
  q.again = async () => { st.hold = G.t + 2.2; await wait(1.1); const p = spawnAt(2); H.pos.copy(p); H.safe.copy(p); H.vx = H.vy = H.vz = 0; G.snapSoft = 1; ring(p.x, p.y + 0.1, p.z, 1.6, '#ffe066', 0.5); q.build(); card(); };
  q.finish = async () => {
    st.hold = G.t + 1.6; await wait(0.8); clear(); unbox(wall); solidWalk(r.cx, y, (r.zS + r.zN) / 2, 3, L + 1.4); const v = new VB(); for (let k = 0; k < L * 2; k++) v.box(2.6, 0.2, 0.44, 0, -0.1, -k * 0.5, BC[k % 6], { r: 0.04 }); const m = v.mesh(mat({ world: false, glow: 0.3 })); m.position.set(r.cx, y, r.zS - 0.5); G.scene.add(m); gate(r, false); sfx('chest'); splat(r.cx, r.cz, r.rx + 3, 1.2); ui.banner('YOL AÇILDI!', '', 1400, 'green'); party();
  };
  st.upd.push(() => { if (R.level(K.S).room !== room || K.S.done) return; if (st.open !== room && !H.air && H.pos.z < r.zS + 3.4 && H.pos.z > r.zN && Math.abs(H.pos.x - r.cx) < r.rx) openStation(room); });
  return q;
}

// ---------- what the rules just decided, shown in the world ----------
export async function onStep(a, before) {
  if (!st) return; const s = K.S, room = before.room, q = st.stations[room], run = G.run, res = s.result;
  if (st.open !== room) openStation(room);
  if (a.id === 'listen') return;
  if (a.id === 'hint') { sfx('power'); card(); return; }
  if (a.id.startsWith('add-') || a.id === 'undo' || a.id.startsWith('feed-')) {
    sfx('plank'); if (R.KIND[before.task] === 'bridge') q.sync(); else q.fed(a.id === 'undo' ? 0 : Number(a.id.slice(5))); card(); return;
  }
  if (!res) { card(); return; }
  const moved = s.done || R.level(s).room !== room;
  if (res.ok) { sfx('yes', H.combo); if (res.final) { H.combo++; H.wild = Math.min(1, H.wild + 0.34); ui.combo(H.combo); } } else { H.combo = 0; ui.combo(0); }
  if (res.ok && moved) {
    prog(); st.open = null; G.focus = null; G.zoom = 1; st.freed++; card();
    if (before.task === 'T03') await q.result(res, before.step, Number(a.id.slice(4)));
    await q.finish();
    if (run !== G.run) return; if (s.say?.key === 'won') ui.bubble('Bütün duraklar tamam! Gökkuşağı kapısından geç.', 6000);
    return;
  }
  if (before.task === 'T03') { await q.result(res, before.step, Number(a.id.slice(4))); if (run !== G.run) return; if (res.final) return q.again(); if (!res.ok) { card(); wait(1.2).then(() => { if (run === G.run && q.rows[before.step]) { const o = q.rows[before.step][Number(a.id.slice(4))]; if (o) { o.b.fall = 0; o.b.off = false; } } }); return; } card(); return; }
  q.result(res); card();
}
export function refresh() { card(); }

export function powerCards() {
  if (G.mode !== 'stage' || !st) return;
  const s = cur(), ids = shuffle(Math.random, Object.keys(POWERS).filter((k) => k !== 'heart' && (s.pw[k] || 0) < 3)).slice(0, 3), box = document.getElementById('powers');
  sfx('power'); box.hidden = false;
  box.innerHTML = `<h2>Bir güç seç!</h2><div>${ids.map((k) => { const [n, d, ic, c] = POWERS[k], lv = k === 'heart' ? 0 : (s.pw[k] || 0); return `<button class="pw" data-k="${k}"><i style="background:${c}">${I[ic]}</i><b>${n}</b><small>${d[Math.min(lv, d.length - 1)]}</small></button>`; }).join('')}</div>`;
  const shut = () => { box.hidden = true; box.innerHTML = ''; };
  for (const b of box.querySelectorAll('.pw')) tapOn(b, () => { const k = b.dataset.k; G.pw[k] = (G.pw[k] || 0) + 1; if (k === 'heart') { H.max++; H.hp = H.max; ui.hearts(H.hp, H.max); } shut(); sfx('power'); ui.toast(POWERS[k][0].toLocaleUpperCase('tr'), 'warn'); saveNow(); });
  wait(9).then(shut);
}

G.onGem = (o) => { const s = cur(); if (o.kind === 'heart') { heal(1); return; } s.gems += 1; G.gemK = G.t - (G.gemT || 0) < 0.6 ? (G.gemK || 0) + 1 : 0; G.gemT = G.t; sfx('gem', G.gemK); ui.gems(s.gems); parts.burst(H.pos.x, H.pos.y + 1, H.pos.z, '#8ff0ff', 3, { glow: 1, speed: 2, up: 3, size: 0.1 }); };
G.onSmash = (R_) => { if (!st) return; for (const c of [...st.crates]) if (Math.hypot(c.x - H.pos.x, c.z - H.pos.z) < R_ + 0.3 && Math.abs(c.y - H.pos.y) < 1.8) breakCrate(c); };
G.onFall = () => { if (!st) return; const z = H.pos.z; let best = null, bd = 14; for (const g of G.S.G) { if (g.kind !== 'jump') continue; const d = Math.abs(z - (g.za + g.zb) / 2); if (d < bd) { bd = d; best = g; } } if (best) { best.slips = (best.slips || 0) + 1; if (best.slips === 1) ui.bubble('Hop! Havada bir kez daha zıplarsan uzağa gidersin.'); if (best.slips >= 3) best.save?.(); } };

async function finish(q) { ui.ask(null); ui.hint(null); ui.combo(0); G.canMove = false; H.cheer = 999; H.face = 1e9; U.uSea.value = 1; sfx('win'); splat(q.cx, q.cz, 40, 2); for (const k of [-1, 1]) parts.burst(q.cx + k * 2.6, q.y + 1.5, q.cz - 1.6, BC, 30, { up: 9, speed: 5, glow: 1 }); ui.banner('ADA KURTULDU!', '', 1600, 'gold'); const run = G.run; await wait(2.2); if (run === G.run) G.onStageDone?.(st); }

// ---------- every frame ----------
function tick(dt) {
  if (!st) return; heroUpdate(dt); for (const u of [...st.upd]) u(dt); shotsUpdate(dt); crittersUpdate(dt); gemsUpdate(dt); ambient(dt);
  if (H.wildT > 0) H.wildT -= dt; view.mFinal.uniforms.hue.value += ((H.wildT > 0 ? 0.8 : 0) - view.mFinal.uniforms.hue.value) * Math.min(1, dt * 5); ui.wild(H.wildT > 0 ? H.wildT / 9 : H.wild, H.wildT > 0);
  camera(dt);
}
G.onTap = (x, y, mouse) => { if (G.mode !== 'stage' || G.paused) return; if (mouse) G.smashKey?.(); };
export function leaveStage() { clearFoes(); st = null; ui.hud(false); ui.ask(null); ui.bubble(null); ui.prog(0, 0, ''); musicRate(1); G.show = null; G.bossAt = null; }
