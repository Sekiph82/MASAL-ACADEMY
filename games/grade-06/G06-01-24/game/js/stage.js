// stage.js (port of Wildblocks' island run, MIT): islands with task stations. The source's number bridge, stepping stones and
// monster rooms are here; what they ask is decided only by rules.js. Running, jumping, crates, power cards, wild mode, gems,
// hearts, the Burpo intro and the rainbow exit are the source's own code.
import { T, U, VB, mat, label, numberCube, glowSprite, setLabel } from './gfx.js';
import * as M from './models.js';
import { WORLDS, buildStage, foeCol, early } from './world.js';
import { rng, shuffle } from './math.js';
import { sfx, say, speak, music, musicRate } from './audio.js';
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

// ---------- yerleşim: her bölümde beş görev, her görev adada kendi durağında ----------
// Bölümler: her bölümde duraklar sırayla. 'W' = ada parçası 1'deki üç canavar (T02, T09, T04), ardından köprü (T01).
// Yol (birinci dünya): iki ada parçası. Küçük harf yok: 'W' canavarlar, harfler duraklar, 0 sayı köprüsü geçişi.
const CHAPTERS = [['W', 'F'], ['M', 'S', 'V'], ['C', 0, 'N', 'P']];
const WAVE_T = [1, 8, 3, 5];
const CH = (t) => Math.max(0, CHAPTERS.findIndex((c) => c.includes(WAVE_T.includes(t) ? 'W' : t)));
const WORLD = () => 0;
const tasksOf = (c) => CHAPTERS[c];
const skey = () => (K.S.done ? 'P' : level().stop || (level().wave ? 'W' : level().t));
// Her durağın önündeki geçiş; art arda aynısı gelmez.
const CROSS = { F: 'hang', M: 'fork', S: 'hang', V: 'bounce', C: 'hang', P: 'flag', end: 'toy' };
function layout(c) {
  const rooms = [{ type: 'start', r: 7 }], gaps = [], at = {};
  let bridge = false;
  const link = (kind, cross) => { gaps.push(bridge ? { kind: 'math', len: 8 } : { kind: kind || 'open', len: kind === 'jump' ? 9 : 4, cross }); bridge = false; };
  for (const t of tasksOf(c)) {
    if (t === 0) { at[t] = { room: rooms.length - 1, gap: gaps.length }; bridge = true; continue; }
    link(CROSS[t] ? 'jump' : undefined, CROSS[t]); rooms.push({ type: 'arena', r: t === 'W' || t === 'P' ? 11 : 10, flat: 1, waves: [] }); at[t] = { room: rooms.length - 1 };
  }
  if (c === CHAPTERS.length - 1) { link('jump', 'toy'); rooms.push({ type: 'end', r: 5 }); }
  return { rooms, gaps, at };
}

export function startStage(o = {}) {
  clearFoes(); const s = cur(), now_ = skey(), c = CH(now_), w = WORLD(c), seed = 20240 + c * 17, r = rng(seed), L = layout(c);
  early(w); newScene(w, { drain: o.intro ? 1 : 0 }); G.mode = 'stage'; G.tier = 1; G.gold = 0; G.pw = s.pw; G.perk = null; G.fight = false; G.noAtk = false; G.calm = 0; G.hintOn = false; G.zz = null; G.camH = G.camB = null; G.ko = false; G.endless = 0; G.twist = null;
  G.S = buildStage(G.scene, w, L.rooms, L.gaps, seed, {}); U.uSee.value = 2; carve(G.S); makePaint(G.S);
  st = { c, w, L, o, open: null, free: null, cine: false, crates: [], upd: [], stations: {}, t0: G.t }; G.st = st; G.crates = st.crates;
  H.max = 5 + (G.pw.heart || 0); H.hp = H.max; H.wild = 0; H.combo = 0;
  dressRooms(); buildStations(now_); landmark(w);
  spawnHero(0, 30, 0); toStation(now_, true); if (o.walk) { const r0 = G.S.R[0]; H.pos.set(r0.cx, r0.y, r0.cz); H.safe.copy(H.pos); G.canMove = true; say('Köprüden yürü, ilk durağa git.'); ui.bubble('Köprüden yürü, ilk durağa git.', 3000); } 
  ui.hud(true); ui.hearts(H.hp, H.max); ui.gems(s.gems); ui.combo(0); ui.ask(null); prog(); $('#smash').innerHTML = I.smash; $('#jump').innerHTML = I.jump; music(w); musicRate(1); G.tick = tick;
  if (o.intro) { if (!K.S.done && level().wave) openStation('W'); tutorial(); } // ilk soru kartı giriş sahnesi sürerken de görünür ve dokunulur
  if (K.S.done) st.done = true;
  card(); return st;
}
const prog = () => {
  if (!K.S.done && level().wave) { const all = R.LEVELS.filter((l) => l.wave); ui.prog(all.filter((l) => K.S.completed[l.id]).length, all.length, 'Kurtarılan dostlar'); return; }
  if (!K.S.done && level().stop) { const all = R.LEVELS.filter((l) => l.stop === level().stop); ui.prog(all.filter((l) => K.S.completed[l.id]).length, all.length, C.STOPS[level().stop].name); return; }
  const list = tasksOf(st.c), n = K.S.done ? list.length : Math.max(0, list.indexOf(skey())); ui.prog(n, list.length, C.ISLANDS[st.w]);
};
/** Kahramanı görevin başladığı yere koyar. */
function toStation(t, snap) {
  const q = st.stations[t] || st.stations[tasksOf(st.c)[0]]; const p = q.spawn;
  H.pos.copy(p); H.safe.copy(p); H.vx = H.vy = H.vz = 0; H.air = false; G.snapSoft = snap ? 0 : 1; G.snap = !!snap; splat(p.x, p.z, 14, 0.4);
}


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
  if (G.ko) return; G.ko = true; G.canMove = false; H.cheer = 0; sfx('hurt'); st.downs = (st.downs || 0) + 1; ui.banner('OFF!', 'Kalplerin doldu, devam!', 1900); G.scene.add(H.kob = ringStar()); await wait(1.9); drop(H.kob); H.kob = null; H.hp = H.max; ui.hearts(H.hp, H.max); if (!K.S.done && !st.free) toStation(skey()); /* kendi durağında kalkar, bölümün başında değil */ H.inv = 3; G.canMove = true; G.ko = false; G.calm = G.t + 8; sfx('heal'); ring(H.pos.x, H.pos.y + 0.2, H.pos.z, 3.4, '#a8f56a', 0.6); };
const ringStar = () => { const g = new T.Group(); for (let i = 0; i < 4; i++) { const m = new VB().box(0.26, 0.26, 0.1, Math.cos(i * 1.57) * 0.7, 0, Math.sin(i * 1.57) * 0.7, '#ffe066', { r: 0.04 }).mesh(mat({ world: false, glow: 0.6 })); g.add(m); } g.position.set(H.pos.x, H.pos.y + 2.1, H.pos.z); return g; };
function shrine(q) {
  const g = new VB(); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; g.box(0.62, 0.62, 0.62, Math.cos(a) * 1.7, 0.4 + Math.sin(a) * 2.3 + (i === 0 || i === 8 ? 0 : 0.3), 0, BC[i % 6], { r: 0.12 }); } for (const s of [-1, 1]) g.box(0.8, 0.5, 0.9, s * 1.75, 0.2, 0, '#5b667d', { r: 0.1 }); const m = g.mesh(mat({ world: false, glow: 0.2 })), z = q.cz - 1.4; m.position.set(q.cx, q.y, z); G.scene.add(m); const boss = G.S.R.some(r => r.type === 'boss'), p = new T.Mesh(new T.PlaneGeometry(3, 2.9), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: U, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 u; uniform float uTime; void main(){ vec2 q = u - vec2(0.5, 0.35); q.y *= q.y > 0.0 ? 0.8 : 1.4; float d = length(q); float a = atan(q.y, q.x); vec3 c = 0.6 + 0.4 * cos(6.283 * (a / 6.283 + d * 2.0 - uTime * 0.6 + vec3(0.0, 0.33, 0.67))); float s = smoothstep(0.5, 0.36, d); gl_FragColor = vec4(c * (1.0 + 0.6 * sin(d * 40.0 - uTime * 8.0)), s * 0.9); }' })); p.position.set(q.cx, q.y + 1.5, z); G.scene.add(p); const gl = glowSprite('#ffe0a0', 6, 0.45); gl.position.set(q.cx, q.y + 1.6, z); G.scene.add(gl); if (boss) { m.visible = p.visible = gl.visible = false; st.openDoor = () => { m.visible = p.visible = gl.visible = true; sfx('chest'); tw(0.6, k => { m.scale.setScalar(Math.max(0.01, k)); p.scale.setScalar(Math.max(0.01, k)); }, E.back); parts.burst(q.cx, q.y + 1.6, z, BC, 40, { glow: 1, speed: 7, up: 6 }); }; }
  for (const s of G.S.solids) if (Math.hypot(s.x - q.cx, s.z - z) < 2.6) s.off = true; st.upd.push(() => { if (!st.done && p.visible && Math.abs(H.pos.x - q.cx) < 1.4 && Math.abs(H.pos.z - z) < 0.7 && H.pos.y < q.y + 2.5) { st.done = true; finish(q); } });
}
const until = (fn) => new Promise(r => { const run = G.run, k = () => { if (run !== G.run) return; if (fn()) r(); else G.timers.push({ t: G.t + 0.1, r: k }); }; k(); });
function breakCrate(c) { st.crates.splice(st.crates.indexOf(c), 1); unbox(c.b); drop(c.g); sfx('crate'); shake(0.18); parts.burst(c.x, c.y + 0.5, c.z, c.gold ? ['#ffc628', '#fff2b0'] : ['#c98a45', '#8f5a28', '#e0a860'], 16, { size: 0.26, up: 6 }); dropGems(c.x, c.y, c.z, c.gold ? 8 : 2); c.holds?.(); }
function dressRooms() {
  const S = G.S, r = S.r; for (const q of S.R) {
    const free = (x, z) => S.h(x, z) === q.y && !S.solids.some(s => Math.hypot(s.x - x, s.z - z) < 1.1) && Math.hypot(x - q.cx, z - q.cz) > 3.2 && z > q.cz;
    let n = q.type === 'stones' ? 0 : q.type === 'arena' ? 3 : 2, g = 0; while (n > 0 && g++ < 80) { const a = r() * 6.28, x = Math.round(q.cx + Math.cos(a) * q.rx * 0.7), z = Math.round(q.cz + Math.sin(a) * q.rz * 0.66); if (free(x, z) && !(q.in != null && Math.abs(x - q.in) < 2.5)) { addCrate(x, q.y, z, r() < 0.06); n--; } }
    if (q.type === 'end') shrine(q); if (q.type === 'start') for (let i = 0; i < 3; i++) putGem((q.out ?? q.cx) + 2.4, q.y + 0.6, q.cz - i * 0.9);
  }
}
// The source's landmarks were AI models with unclear rights; this tower is our own, built from blocks.
function landmark(w) {
  if (w) return;
  const f = G.S.isles.find((e) => e.mark); if (!f) return;
  const b = new VB(), c = ['#ff5a3c', '#ffb52e', '#2cc36b', '#2f9bff', '#8a5cff'];
  for (let i = 0; i < 5; i++) { const w = 3 - i * 0.38; b.box(w, 1.1, w, 0, 0.55 + i * 1.1, 0, i % 2 ? '#f4efe2' : c[i], { r: 0.18 }); b.box(w + 0.3, 0.18, w + 0.3, 0, 1.1 + i * 1.1, 0, '#8a5a35', { r: 0.06 }); b.box(0.34, 0.5, 0.06, 0, 0.55 + i * 1.1, w / 2 + 0.02, '#1c2340', { r: 0.04 }); }
  b.box(1.2, 0.7, 1.2, 0, 6.0, 0, '#ff5a3c', { r: 0.3 }).box(0.7, 0.6, 0.7, 0, 6.55, 0, '#ffb52e', { r: 0.25 }).box(0.14, 1.4, 0.14, 0, 7.4, 0, '#8a5a35', { r: 0.03 }).box(0.9, 0.5, 0.06, 0.5, 7.8, 0, '#2f9bff', { r: 0.02 });
  const m = b.mesh(mat({ world: false, rough: 0.7 })); m.position.set(f.cx, f.y, f.cz - 0.4); m.scale.setScalar(0.9); G.scene.add(m);
}

// ---------- açılış: Big Burpo renkleri yutar (kaynaktan); kimse beklemek zorunda değil ----------
async function tutorial() {
  const a = st.stations.W ? st.stations.W.r : G.S.R[0], run = G.run; st.cine = true; card(); G.canMove = false; U.uDrain.value = 0; U.uSea.value = 1; H.face = 1e9; ui.hud(false); G.camB = 11.8; G.camH = 7.4;
  const g = M.makeBoss(0, foeCol(0), 1.5), bx = a.cx + 0.4, bz = a.cz - 4; G.scene.add(g); g.position.set(bx, a.y + 16, bz); let open = 0, pose = null, snap = 0; const upd = () => M.animGulper(g, G.t, { open, pose, snap, look: { x: 0, y: 0 } }); st.upd.push(upd); await wait(1.7); H.face = 0; await tw(0.45, (k) => { g.position.set(bx, a.y + 12 * (1 - k), bz); }, E.in); sfx('slam'); shake(1); H.scare = 1; H.yaw = Math.atan2(bx - H.pos.x, bz - H.pos.z); say('Eyvah! Big Burpo renkleri yutuyor!'); ui.bubble(`${G.childName ? `${G.childName}, eyvah!` : 'Eyvah!'} Big Burpo renkleri yutuyor!`, 2400); open = 1.2;
  await tw(1.6, (k) => { U.uDrain.value = Math.min(1, k * 1.15); U.uSea.value = 1 - 0.65 * k; pose = { sx: 1 + k * 0.35, sy: 1 + k * 0.2 }; });
  if (run !== G.run) return; st.flee?.(); open = 0; snap = 1; sfx('mega'); shake(0.9); pop3('BÜÜÜRP!', bx + 0.4, a.y + 2.9, bz + 1.4, { h: 1.5, color: '#b6ff6e', tilt: 0.12 }); await wait(1); snap = 0; pose = null; await tw(0.7, (k) => { g.position.set(bx, a.y + Math.sin(k * 1.57) * 13, bz - k * 16); }, E.in); if (run !== G.run) return; st.upd.splice(st.upd.indexOf(upd), 1); drop(g);
  splat(a.cx, a.cz, a.rx + 3, 0.9); H.scare = 0; H.cheer = 1.2; ui.hud(true); G.camB = G.camH = null; G.canMove = true; st.cine = false; card();
  const s = cur(); if (!s.seen.tut) { s.seen.tut = 1; saveNow(); }
}

// ---------- taşınan parçaların biçimleri ----------
const bx3 = (w, h, d, c, o) => new VB().box(w, h, d, 0, 0, 0, c, o || { r: 0.06 }).mesh(mat({ world: false }));
function itemMesh(look, label_, ci, v) {
  const g = new T.Group(), col = BC[ci % 6];
  const add = (w, h, d, x, y, z, c, r = 0.06) => { const m = bx3(w, h, d, c, { r }); m.position.set(x, y, z); g.add(m); return m; };
  let top = 1.1;
  if (look === 'plank') { add(1.6, 0.24, 0.55, 0, 0.14, 0, col); add(0.1, 0.26, 0.57, -0.7, 0.14, 0, '#8a5a35', 0.02); add(0.1, 0.26, 0.57, 0.7, 0.14, 0, '#8a5a35', 0.02); top = 0.8; }
  else if (look === 'crate') { add(0.8, 0.8, 0.8, 0, 0.4, 0, '#c98a45', 0.1); add(0.86, 0.16, 0.86, 0, 0.66, 0, '#8f5a28'); add(0.3, 0.3, 0.3, 0, 0.92, 0, '#ff5a3c', 0.14); top = 1.55; }
  else if (look === 'cube') { const c = numberCube(Number(label_), CUBE[ci % 4], 0.85); c.position.y = 0.45; g.add(c); const l = label(label_, 0.62); l.position.set(0, 1.35, 0); g.add(l); return g; }
  else if (look === 'bucket') { add(0.72, 0.7, 0.72, 0, 0.36, 0, '#2f9bff', 0.22); add(0.6, 0.08, 0.6, 0, 0.7, 0, '#bfe6ff'); add(0.08, 0.34, 0.08, -0.36, 0.86, 0, '#5b667d', 0.02); add(0.08, 0.34, 0.08, 0.36, 0.86, 0, '#5b667d', 0.02); add(0.8, 0.08, 0.08, 0, 1.04, 0, '#5b667d', 0.02); top = 1.55; }
  else if (look === 'fish') { add(0.8, 0.38, 0.3, 0, 0.35, 0, '#ff8a1f', 0.18); add(0.26, 0.42, 0.12, -0.5, 0.35, 0, '#ffb52e'); add(0.12, 0.12, 0.34, 0.22, 0.43, 0, '#171c2e', 0.05); }
  else if (look === 'weight') { add(0.78, 0.6, 0.78, 0, 0.3, 0, '#4a5468', 0.14); add(0.3, 0.18, 0.3, 0, 0.68, 0, '#8d97b4', 0.08); top = 1.3; }
  else if (look === 'gem') { const m = M.makeGem(); m.scale.setScalar(2.1); m.position.y = 0.55; g.add(m); top = 1.35; }
  else if (look === 'tile') { add(0.95, 0.18, 0.95, 0, 0.1, 0, col, 0.05); add(0.7, 0.04, 0.7, 0, 0.21, 0, '#fff4dc', 0.02); top = 0.75; }
  else if (look === 'rope') { for (let i = 0; i < 3; i++) add(0.8 - i * 0.12, 0.16, 0.8 - i * 0.12, 0, 0.1 + i * 0.17, 0, i % 2 ? '#c9a062' : '#e8d6a8', 0.08); }
  else { add(0.62, 0.62, 0.62, 0, 0.34, 0, '#2a3350', 0.3); add(0.2, 0.08, 0.2, -0.1, 0.62, 0.1, '#8d97b4'); }
  const l = label(label_, 0.72); l.position.set(0, top, 0); g.add(l);
  return g;
}
const NAMES = { gap: 'boşluğa', obur: "Obur'a", door: 'kapıya', slot: 'taştaki yere', machine: 'makineye', court: 'avluya', pier: 'iskeleye', barrel: 'fıçıya', plate: 'tabağa', scale: 'kefeye', boat: 'güverteye', stairs: 'merdivene', rope: 'makaraya', cannon: 'topa', chest: 'sandığa' };
const TARGET = { bridge: 'gap', obur: 'obur', chests: 'door', digit: 'slot', machine: 'machine', tiles: 'court', pier: 'pier', barrel: 'barrel', fish: 'plate', scale: 'scale', boat: 'boat', stairs: 'stairs', rope: 'rope', cannon: 'cannon', treasure: 'chest', lantern: 'lantern', stones: 'stones' };

/** Hedefin adadaki sabit görünüşü (kutu kutu yapılır; her görevin kendi yeri). */
function targetProp(kind, x, y, z) {
  const b = new VB(), g = new T.Group(); g.position.set(x, y, z); G.scene.add(g);
  const mk = () => { g.add(b.mesh(mat({ world: false, rough: 0.8 }))); };
  if (kind === 'door') { b.box(0.6, 2.8, 0.7, -1.5, 1.4, 0, '#8a93a8', { r: 0.14 }).box(0.6, 2.8, 0.7, 1.5, 1.4, 0, '#8a93a8', { r: 0.14 }).box(3.8, 0.6, 0.8, 0, 3, 0, '#5b667d', { r: 0.14 }); mk(); const d = bx3(2.4, 2.6, 0.3, '#8a5a35', { r: 0.1 }); d.position.y = 1.3; g.add(d); g.userData.door = d; }
  else if (kind === 'slot') { b.box(3.4, 0.5, 1.6, 0, 0.25, 0, '#5b667d', { r: 0.14 }).box(3.0, 1.7, 0.6, 0, 1.35, -0.3, '#a3acc2', { r: 0.16 }); mk(); }
  else if (kind === 'court') { b.box(4.4, 0.12, 3.6, 0, 0.06, 0, '#e8d6a8', { r: 0.04 }); for (const s of [-1, 1]) b.box(4.6, 0.3, 0.16, 0, 0.15, s * 1.85, '#8a5a35', { r: 0.04 }).box(0.16, 0.3, 3.8, s * 2.3, 0.15, 0, '#8a5a35', { r: 0.04 }); mk(); }
  else if (kind === 'barrel') { b.box(2, 2, 2, 0, 1, 0, '#a56a36', { r: 0.7 }).box(2.1, 0.18, 2.1, 0, 0.5, 0, '#4a5468', { r: 0.6 }).box(2.1, 0.18, 2.1, 0, 1.55, 0, '#4a5468', { r: 0.6 }).box(1.5, 0.1, 1.5, 0, 2.02, 0, '#2f9bff', { r: 0.5 }); mk(); }
  else if (kind === 'plate') { b.box(3.2, 0.2, 2.2, 0, 0.5, 0, '#fff4dc', { r: 0.09 }).box(0.6, 0.5, 0.6, 0, 0.25, 0, '#8a5a35'); for (const s of [-1, 1]) b.box(0.6, 0.6, 0.5, s * 2.2, 0.45, -0.3, '#ffffff', { r: 0.25 }).box(0.34, 0.34, 0.34, s * 2.2, 0.95, -0.15, '#ffffff', { r: 0.16 }).box(0.14, 0.1, 0.26, s * 2.2, 0.93, 0.12, '#ffb52e', { r: 0.03 }); mk(); }
  else if (kind === 'scale') { b.box(0.5, 1.5, 0.5, 0, 0.75, 0, '#8a5a35'); mk(); const beam = new T.Group(); beam.position.y = 1.55; beam.add(bx3(5, 0.22, 0.4, '#5b667d')); for (const s of [-1, 1]) { const p = bx3(1.9, 0.14, 1.3, '#c6d0e0'); p.position.set(s * 2.1, 0.18, 0); beam.add(p); } const box_ = bx3(0.9, 0.9, 0.9, '#c98a45', { r: 0.1 }); box_.position.set(-2.1, 0.7, 0); beam.add(box_); g.add(beam); g.userData.beam = beam; }
  else if (kind === 'boat') { b.box(4.2, 0.7, 2, 0, 0.35, 0, '#8a5a35', { r: 0.3 }).box(3.6, 0.2, 1.7, 0, 0.76, 0, '#c98a45').box(0.18, 2.6, 0.18, -1.4, 2, 0, '#7a4d28', { r: 0.04 }).box(1.3, 1.1, 0.08, -0.7, 2.6, 0, '#ff5a3c', { r: 0.03 }); mk(); }
  else if (kind === 'stairs') { b.box(0.5, 2.6, 1.4, 2.4, 1.3, 0, '#5b667d', { r: 0.14 }).box(1.4, 0.24, 1.4, 2.9, 2.6, 0, '#2cc36b', { r: 0.08 }); mk(); }
  else if (kind === 'pier' || kind === 'rope') { for (const s of [-1, 1]) b.box(0.3, 1.2, 0.3, s * 2.9, 0.6, 0, '#7a4d28', { r: 0.08 }); b.box(5.8, 0.1, 0.9, 0, 0.05, 0, kind === 'pier' ? '#bfe6ff' : '#e8d6a8', { r: 0.03 }); mk(); }
  else if (kind === 'cannon') { b.box(1.4, 0.5, 1.4, 0, 0.25, 0, '#8a5a35', { r: 0.12 }).box(0.8, 0.8, 1.9, 0, 0.9, -0.3, '#2a3350', { r: 0.3 }).box(0.9, 0.9, 0.3, 0, 0.9, -1.25, '#1c2340', { r: 0.2 }); mk(); }
  else if (kind === 'chest') { const m = M.makeChest(true); m.scale.setScalar(1.7); g.add(m); g.userData.chest = m; }
  else if (kind === 'lantern') { const lamps = []; for (const s of [-1, 1]) { b.box(0.2, 2.4, 0.2, s * 1.6, 1.2, 0, '#4a5468', { r: 0.05 }); const l = new VB().box(0.8, 0.8, 0.8, 0, 0, 0, s < 0 ? '#ffd23f' : '#5fd0ff', { r: 0.25 }).mesh(new T.MeshBasicMaterial({ vertexColors: true })); l.position.set(s * 1.6, 2.75, 0); g.add(l); lamps.push(l); } mk(); g.userData.lamps = lamps; }
  return g;
}
function leverProp(x, y, z) {
  const g = new T.Group(); g.position.set(x, y, z); G.scene.add(g); g.add(new VB().box(0.8, 0.4, 0.8, 0, 0.2, 0, '#5b667d', { r: 0.14 }).mesh(mat({ world: false })));
  const arm = new T.Group(); arm.position.y = 0.35; arm.add(new VB().box(0.14, 1.1, 0.14, 0, 0.55, 0, '#c6d0e0', { r: 0.04 }).box(0.42, 0.42, 0.42, 0, 1.2, 0, '#ff5a3c', { r: 0.2 }).mesh(mat({ world: false, glow: 0.3 }))); arm.rotation.z = 0.5; g.add(arm);
  g.pull = () => tw(0.18, (k) => { arm.rotation.z = 0.5 - k; }).then(() => tw(0.4, (k) => { arm.rotation.z = -0.5 + k; }));
  return g;
}
const halo = () => { const m = new T.Mesh(new T.RingGeometry(0.75, 1, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide })); m.visible = false; G.scene.add(m); return m; };

/** İlk kıyıda Obur el sallar (yükleme resmindeki arkadaş); yalnız süs. */
function greeter() {
  const q = st.stations[0], f = M.makeGulper({ col: foeCol(0), size: 1.15, horn: 0, eyes: 2 }); f.position.set(H.pos.x + 3.4, q.y, H.pos.z - 1.2); f.rotation.y = -0.5; G.scene.add(f);
  const upd = () => M.animGulper(f, G.t, { open: Math.max(0, Math.sin(G.t * 1.6)) * 0.35, fat: 0.1, look: { x: -0.6, y: 0 } }); st.upd.push(upd);
  // Burpo gelince Obur korkup kaçar; kalasların önünde durmaz.
  st.flee = () => { tw(0.9, (k) => { f.position.x += k * 0.25; f.position.y = q.y + Math.abs(Math.sin(k * 9)) * 1.2; f.scale.setScalar(1.15 * (1 - k)); }).then(() => { const i = st.upd.indexOf(upd); if (i >= 0) st.upd.splice(i, 1); drop(f); }); };
}

// ---------- bir görev durağı ----------
function station(t, now_) {
  const list = tasksOf(st.c), done = K.S.done || list.indexOf(t) < list.indexOf(now_);
  if (t === 'W') return waveStation(done);
  if (t === 'F') return soccerStation(done);
  if (typeof t === 'string') return roomStation(t, done);
  const task = C.TASKS[t], at = st.L.at[t], kind = TARGET[task.scene];
  const g = at.gap != null ? G.S.G[at.gap] : null, r = G.S.R[at.room];
  const x0 = g ? g.lane : r.cx, y = g ? g.y : r.y, tz = g ? g.za + 0.6 : r.cz - 3.2;
  const q = { t, kind, r, g, x: x0, y, target: new V3(x0, y, tz), lever: new V3(x0 + (g ? 3.2 : 4.4), y, tz + (g ? 0.9 : 1.4)), dyn: [], held: null, heldKey: '', built: false, done };
  const homeZ = g ? g.za + 3.3 : r.cz + 1.4;
  /** i. parçanın durduğu yer: karıştırılmış sırayla, hafif yay. */
  q.home = (i, n) => { const k = K.S.order.indexOf(i), sp = Math.min(2.05, 10.4 / n); return new V3(x0 + (k - (n - 1) / 2) * sp, y, homeZ + (k % 2) * 1.35); };
  q.pad = (i, n) => { const k = K.S.order.indexOf(i), sp = Math.min(3.2, 11 / n); return new V3(x0 + (k - (n - 1) / 2) * sp, y, r.cz - 0.2); };
  q.spawn = g ? new V3(x0, y, homeZ + 2.2) : new V3(x0, y, r.cz + 4);
  if (t === 0) q.spawn = new V3(x0, y, homeZ + 1.6);
  if (g) bridgeFrame(q);
  if (done) { if (g) fillBridge(q, true); else if (kind !== 'stones') { const p = targetProp(kind === 'obur' || kind === 'machine' ? 'none' : kind, x0, y, tz); if (p.userData.door) p.userData.door.position.y = 4; } else stonesDone(q); return q; }
  if (kind === 'stones') return stonesSetup(q);
  q.leverProp = leverProp(q.lever.x, q.lever.y, q.lever.z);
  if (g) { q.wall = box(g.lane, g.za - 0.72, 22, 0.2, y + 40, y - 1); return q; }
  for (const s of G.S.solids) if (Math.hypot(s.x - x0, s.z - tz) < 4) s.off = true;
  if (kind === 'obur' || kind === 'machine') monster(q);
  else q.prop = targetProp(kind, x0, y, tz);
  return q;
}
/** Obur ya da asal parça makinesi: aldığı her parçayla şişer (kaynaktaki Chonk). */
function monster(q) {
  const machine = q.kind === 'machine', f = M.makeGulper({ col: foeCol(machine ? 3 : st.c), size: 1.45, horn: machine ? 1 : 0, eyes: 2 }); f.position.copy(q.target); G.scene.add(f);
  q.mon = { f, open: 0, fat: 0, pose: null, snap: 0, gone: false }; q.blk = box(q.x, q.target.z, 2.6, 2.2, q.y + 2.6, q.y);
  st.upd.push((dt) => { const m = q.mon; if (m.gone) return; m.fat *= Math.pow(0.4, dt); M.animGulper(f, G.t, { open: m.open || (st.open === q.t ? 0.22 + Math.sin(G.t * 4) * 0.08 : 0), fat: m.fat, pose: m.pose, snap: m.snap, look: { x: clamp((H.pos.x - q.x) / 5, -1, 1), y: 0 } }); });
}
function bridgeFrame(q) {
  const { g, y } = q, L = g.len, b = new VB();
  for (const s of [-1, 1]) for (const z of [0.3, -L - 0.3]) b.box(0.3, 1.5, 0.3, s * 1.6, 0.4, z, '#7a4d28', { r: 0.05 }).box(0.42, 0.2, 0.42, s * 1.6, 1.2, z, '#ffc628', { r: 0.05 });
  const m = b.mesh(mat({ rough: 0.8 })); m.position.set(g.lane, y, g.za - 0.5); G.scene.add(m);
  // cetvel: iki direğin arasında, çeyreklerde çentik ve uzunluk
  const sp = C.TASKS[0].make(Math.max(0, (K.S.used.T01 || 0) - 1) % C.TASKS[0].variants, K.S.seed)[0], rv = new VB(); for (let i = 0; i <= 8; i++) rv.box(i % 2 ? 0.3 : 0.55, 0.08, 0.1, 0, 0, -L * i / 8, '#ffffff', { r: 0.02 }); rv.box(0.1, 0.06, L, 0, -0.02, -L / 2, '#ffffff', { r: 0.02 });
  const rm = rv.mesh(mat({ world: false, glow: 0.5 })); rm.position.set(g.lane + 1.75, y + 0.12, g.za - 0.5); G.scene.add(rm);
  q.ruler = [rm]; for (const k of []) { const l = label(k ? C.show(sp, Math.round(sp.want * k)) : '0', 0.5); l.position.set(g.lane + 2.5, y + 0.4, g.za - 0.5 - L * k); G.scene.add(l); q.ruler.push(l); }
}
function fillBridge(q) {
  const { g, y } = q, L = g.len, n = Math.round(L / 1.2), d = L / n, v = new VB(); for (let k = 0; k < n; k++) v.box(2.5, 0.26, d * 0.94, 0, 0, -(k + 0.5) * d, BC[k % 6], { r: 0.06 });
  const mm = v.mesh(mat({ world: false })); mm.position.set(g.lane, y - 0.13, g.za - 0.5); G.scene.add(mm); solidWalk(g.lane, y, g.za - 0.5 - L / 2, 2.6, L + 1);
}

// ---------- 6'ya bölünen taşlar (kaynaktaki sayı taşları) ----------
function stonesDone(q) { const { r, y } = q, L = r.zS - r.zN - 1; solidWalk(r.cx, y, (r.zS + r.zN) / 2, 3, L + 1.4); const v = new VB(); for (let k = 0; k < L * 2; k++) v.box(2.6, 0.2, 0.44, 0, -0.1, -k * 0.5, BC[k % 6], { r: 0.04 }); const m = v.mesh(mat({ world: false, glow: 0.3 })); m.position.set(r.cx, y, r.zS - 0.5); G.scene.add(m); }
function stonesSetup(q) {
  const { r, y } = q, zOf = (k) => r.zS - (k ? 10.5 : 3.1); q.rows = []; q.ledgeZ = r.zS - 6.8;
  // iki sıra taşın arasında boydan boya sağlam bir tahta: çocuk yana yürüyüp sıradaki taşın karşısına geçer
  { const v = new VB(); for (let i = 0; i < 24; i++) v.box(0.44, 0.3, 2.2, (i - 11.5) * 0.46, -0.15, 0, i % 2 ? '#b97a42' : '#a56a36', { r: 0.03 }); const m = v.mesh(mat({ rough: 0.9 })); m.position.set(r.cx, y, q.ledgeZ); G.scene.add(m); solidWalk(r.cx, y, q.ledgeZ, 11, 2.2); } q.spawn = new V3(r.in ?? r.cx, y, r.zS + 1.2); q.zOf = zOf;
  q.wall = box(r.cx, r.zN - 0.35, 14, 0.3, y + 30, y - 1); let pending = null, stand = 0;
  q.clear = () => { for (const row of q.rows) for (const o of row) { unbox(o.b); drop(o.b.g); const i = st.upd.indexOf(o.tick); if (i >= 0) st.upd.splice(i, 1); } q.rows = []; };
  q.build = () => {
    q.clear(); const items = K.S.item;
    for (let k = 0; k < 2; k++) q.rows.push(items[k].items.map((it, i) => {
      const x = r.cx + (i - 1.5) * 2.75, b = platform(x, y, zOf(k), 2.3, 2.4, { col: [BC[(i + k * 2) % 6], '#5b667d'] }), tick = st.upd[st.upd.length - 1];
      const lb = label(it.label, 0.92); lb.position.set(0, 0.85, 0); b.g.add(lb); b.g.scale.setScalar(0.01); tw(0.35 + i * 0.07, (e) => b.g.scale.setScalar(Math.max(0.01, e)), E.back);
      const o = { b, i, k, tick }; b.stone = o; b.safe = false; return o;
    }));
  };
  st.upd.push((dt) => {
    if (st.open !== q.t || st.free || G.t < (st.hold || 0)) return; const o = !H.air && H.on?.stone;
    if (!o || o.k !== K.S.step) { pending = null; stand = 0; return; }
    if (pending !== o) { pending = o; stand = 0; } stand += dt;
    if (stand > 0.4) { pending = null; stand = -9; act(`pick-${o.i}`); }
    if (R.modeled(K.S)) for (const s of q.rows[K.S.step] || []) if (s.i === K.S.item[K.S.step].answer) s.b.g.scale.setScalar(1 + Math.sin(G.t * 6) * 0.06);
  });
  return q;
}

function buildStations(now_) {
  for (const g of G.S.G) { g.len = g.za - g.zb - 1; if (g.kind !== 'open') continue; const mid = (g.za + g.zb) / 2, len = g.len, b = new VB(); for (let k = 0; k < len * 2; k++) b.box(2.5, 0.16, 0.44, 0, -0.08, g.za - 0.75 - k * 0.5 - mid, k % 2 ? '#b97a42' : '#a56a36', { r: 0.03 }); for (const s of [-1, 1]) b.box(0.16, 0.9, 0.16, s * 1.25, 0.35, (len + 0.8) / 2, '#7a4d28', { r: 0.03 }).box(0.16, 0.9, 0.16, s * 1.25, 0.35, -(len + 0.8) / 2, '#7a4d28', { r: 0.03 }).box(0.08, 0.08, len + 0.8, s * 1.25, 0.62, 0, '#e8d6a8', { r: 0.02 }); const m = b.mesh(mat({ rough: 0.9 })); m.position.set(g.lane, g.y, mid); G.scene.add(m); solidWalk(g.lane, g.y, mid, 2.7, len + 1.4); }
  G.S.G.forEach((g, i) => { if (g.kind === 'jump') crossing(g, st.L.gaps[i]?.cross || 'hang'); });
  for (const t of tasksOf(st.c)) st.stations[t] = station(t, now_);
}

// ---------- kaynaktaki geliş: parçalar adaya tek tek zıplayarak gelir ----------
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function popIn(mesh, k, p) {
  if (calm()) return; const base = mesh.scale.x || 1; mesh.scale.setScalar(0.01);
  wait(0.12 + k * 0.16).then(() => { if (!mesh.parent) return; tw(0.35, (e) => mesh.scale.setScalar(Math.max(0.01, base * e)), E.back); parts.burst(p.x, p.y + 0.6, p.z, BC[k % 6], 8, { up: 4, speed: 2.5 }); sfx('plank'); });
}
/** Sonraki görevlerin tek başına bölümünde bir parça yüksekte durur (zıpla) ya da sandığın içindedir (kır). */
function twist(q, sp, key) {
  if (!R.independent(K.S) || level().t < 5 || sp.way !== 'carry') return;
  const times = (x) => sp.solution.filter((y) => y === x).length, i = sp.solution.slice().sort((a, b) => times(a) - times(b))[0], o = q.items[i]; // en az alınacak parça if (!o || o.gone) return;
  if (level().t % 2) {
    const h = 0.95, stone = new VB().box(1.7, h, 1.7, 0, h / 2, 0, '#8a93a8', { r: 0.16 }).box(1.8, 0.16, 1.8, 0, h, 0, '#5fcf52', { r: 0.06 }).mesh(mat({ world: false }));
    put_(q, stone, o.p.clone()); (q.boxes ||= []).push(box(o.p.x, o.p.z, 1.7, 1.7, o.p.y + h + 0.02, o.p.y, { safe: true })); o.p = o.p.clone(); o.p.y += h + 0.02; o.high = true; if (o.g) o.g.position.copy(o.p);
  } else if (q.opened !== key) {
    addCrate(o.p.x, o.p.y, o.p.z, false); const c = st.crates[st.crates.length - 1]; o.boxed = c; if (o.g) o.g.visible = false;
    const ask = label('?', 0.9, { color: '#ffe066' }); put_(q, ask, new V3(o.p.x, o.p.y + 1.7, o.p.z));
    c.holds = () => { q.opened = key; o.boxed = null; drop(ask); if (o.g) { o.g.visible = true; popIn(o.g, 0, o.p); } };
  }
}
function unboxAll(q) { for (const o of q.items || []) if (o.boxed) { const c = o.boxed, i = st.crates.indexOf(c); if (i >= 0) { st.crates.splice(i, 1); unbox(c.b); drop(c.g); } o.boxed = null; } }

// ---------- canavar dalgaları (kaynaktaki arena): kapı, başının üstünde soru taşıyan canavarlar, kartta bloklar ya da adada küpler ----------
const MCOL = [0, 3, 2];
function waveStation(done) {
  const r = G.S.R[st.L.at.W.room], y = r.y;
  const q = { t: 'W', wave: true, r, x: r.cx, y, target: new V3(r.cx, y, r.cz - 2.6), dyn: [], items: [], mons: new Map(), built: false, done, spawn: new V3(r.cx, y, r.cz + 5.2) };
  for (const sol of G.S.solids) if (Math.hypot(sol.x - r.cx, sol.z - r.cz) < 7.5) sol.off = true;
  // İlk örnek: çocuk halkalı küpün hemen yanında başlar (ilk dokunuşta alır; canavara yürümek ona kalır).
  const s = K.S; if (s.served === 0 && s.li === 0 && s.hold === null) { const sp = R.stepOf(s), n = sp.items.length, k = s.order.indexOf(sp.solution[0]); const gapx = Math.min(2.1, 11.5 / n); q.spawn = new V3(r.cx + (k - (n - 1) / 2) * gapx + (k < n - 1 ? gapx : -gapx) / 2, y, r.cz + 3.5); } // küpün önünü kapatmaz, yine de erişir
  return q;
}
const waveLevels = () => R.LEVELS.map((l, i) => ({ l, i })).filter((x) => x.l.wave === level().wave);
const itemOf = (li) => { const s = K.S, l = R.LEVELS[li]; if (li === s.li) return { item: s.item, step: s.step }; if (s.kept[li]) return { item: s.kept[li].item, step: s.kept[li].step }; const n = C.TASKS[l.t].variants; return { item: C.monster(l.task, (s.used[l.task] || 0) % n), step: 0 }; };
function addMonster(q, li, k, fromSky) {
  const col = foeCol(MCOL[k]), f = M.makeGulper({ col, size: k === 2 ? 1.5 : 1.25, horn: k, eyes: k === 1 ? 1 : 2 });
  const p = new V3(q.x + (k - 1) * 5.2, q.y, q.r.cz - 2.8 + (k === 1 ? -0.9 : 0)); f.position.copy(p); G.scene.add(f);
  const m = { li, k, f, p, open: 0, fat: 0, pose: null, snap: 0, h: k === 2 ? 4 : 3.5, blk: box(p.x, p.z, 2.2, 2, q.y + 2.4, q.y), lb: null, text: '' };
  m.ring = halo(); m.ring.scale.setScalar(2.1); m.ring.position.set(p.x, p.y + 0.07, p.z);
  m.arrow = new T.Mesh(new T.ConeGeometry(0.34, 0.55, 4).rotateX(Math.PI), new T.MeshBasicMaterial({ color: '#ffffff' })); G.scene.add(m.arrow);
  m.upd = (dt) => {
    m.fat *= Math.pow(0.5, dt); const mine = K.S.li === li;
    M.animGulper(f, G.t + k, { open: m.open || (mine && st.open === 'W' ? 0.2 + Math.sin(G.t * 4) * 0.08 : 0), fat: m.fat, pose: m.pose, snap: m.snap, look: { x: clamp((H.pos.x - p.x) / 6, -1, 1), y: 0 } });
    m.ring.visible = mine && st.open === 'W'; m.arrow.visible = m.ring.visible; m.arrow.position.set(p.x, p.y + m.h + 0.95 + Math.sin(G.t * 6) * 0.12, p.z);
    if (m.lb) m.lb.visible = mine || st.open !== 'W'; // sıradaki canavarın yazısı sorulanın üstüne çıkmasın
  };
  st.upd.push(m.upd); q.mons.set(li, m);
  if (fromSky && !calm()) tw(0.45 + k * 0.12, (e) => { f.position.y = p.y + (1 - e) * 11; }, E.in).then(() => { sfx('slam'); shake(0.4); parts.burst(p.x, p.y + 0.3, p.z, ['#fff', '#ffe066'], 14, { up: 4 }); });
  return m;
}
function dropMonster(q, m) { const i = st.upd.indexOf(m.upd); if (i >= 0) st.upd.splice(i, 1); unbox(m.blk); drop(m.ring); drop(m.arrow); if (m.lb) drop(m.lb); q.mons.delete(m.li); }
function syncWave(q) {
  const s = K.S; if (!level().wave) return;
  const phase = level().wave, fresh = q.phase !== phase;
  if (fresh) { for (const m of [...q.mons.values()]) { drop(m.f); dropMonster(q, m); } const later = !!q.phase; q.phase = phase; waveLevels().forEach(({ l, i }, k) => { if (!s.completed[l.id]) addMonster(q, i, k, later); }); }
  for (const m of q.mons.values()) {
    const { item, step } = itemOf(m.li), bag = m.li === K.S.li ? K.S.bag : K.S.kept[m.li]?.bag || [], text = item[step].product ? sumText(item[step], bag) : item[step].tag || item[step].big;
    if (m.text !== text) { if (m.lb) drop(m.lb); m.text = text; m.lb = label(text, m.k === 1 ? 1.25 : 1.1, { color: '#ffe066' }); m.lb.position.set(m.p.x, m.p.y + m.h, m.p.z); G.scene.add(m.lb); }
  }
  // tek başına dalga: cevap blokları adada, altlarında halka
  const sp = R.stepOf(s); q.built = true;
  for (const m of q.dyn) drop(m); q.dyn = []; q.items = [];
  const key = `${s.li}-${s.rep}-${s.step}`, popNow = q.popKey !== key; q.popKey = key;
  { // cevap küpleri her zaman adada: al, canavara götür
    const n = sp.items.length, gapx = Math.min(2.1, 11.5 / n);
    q.items = sp.items.map((it, i) => { const k = s.order.indexOf(i), p = new V3(q.x + (k - (n - 1) / 2) * gapx, q.y, q.r.cz + 2.2); return { i, p, gone: s.hold === i && sp.mode === 'one' }; });
    for (const o of q.items) {
      const ring_ = halo(); ring_.visible = true; ring_.scale.setScalar(0.75); ring_.material.color.set('#ffffff'); ring_.position.set(o.p.x, o.p.y + 0.06, o.p.z); q.dyn.push(ring_);
      if (o.gone) continue;
      const g = new T.Group(), cube = numberCube(sp.items[o.i].v, CUBE[s.order.indexOf(o.i) % CUBE.length], 1.05); cube.position.y = 0.62; g.add(cube); const tag = label(String(sp.items[o.i].label ?? sp.items[o.i].v), 0.7, { bg: '#fffaf0', color: '#141a2e', border: '#1c2340', sw: 0 }); tag.position.y = 1.75; g.add(tag); o.g = put_(q, g, o.p);
      if (popNow && st.open === 'W') popIn(o.g, s.order.indexOf(o.i), o.p);
    }
  }
  const cur2 = q.mons.get(s.li);
  if (cur2 && sp.mode === 'multi' && s.bag.length) cur2.fat = 0.12 + s.bag.length * 0.05;
  if (cur2 && sp.product && R.modeled(s) === false && level().phase === 'guided' && !s.bag.length && !st.demoDone && st.open === 'W') demo(sp);
}
const mouthOf = (m) => new V3(m.p.x, m.p.y + 1.5, m.p.z + 0.9);
function throwTo(m, v) { if (!m) return Promise.resolve(); sfx('throw'); H.throwT = 0.32; H.yaw = Math.atan2(m.p.x - H.pos.x, m.p.z - H.pos.z); m.open = 1.2; const c = numberCube(v, CUBE[m.k % CUBE.length], 0.9); return lob(new V3(H.pos.x, H.pos.y + 1.6, H.pos.z), mouthOf(m), c, 0.45, 2.2).then(() => { drop(c); sfx('gulp'); m.open = 0; }); }
function burp(q, m) {
  m.snap = 1; m.pose = { sx: 1.25, sy: 1.15 };
  wait(0.35).then(() => {
    m.pose = { sx: 0.85, sy: 1.25, lean: 0.3 }; burpFx(m.p.x, q.y, m.p.z, 1.6, { word: 'BÜÜÜRP!' }); shake(0.5);
    wait(0.45).then(() => {
      dropMonster(q, m); tw(0.3, (k) => { m.f.scale.setScalar(Math.max(0.01, 1 - k)); m.f.rotation.y = k * 6; }, E.in).then(() => drop(m.f));
      for (let i = 0; i < 3; i++) friend(m.p.x + (i - 1) * 1.1, q.y, m.p.z + 0.6);
      dropGems(m.p.x, q.y, m.p.z + 1.5, 6);
    });
  });
}
/** Kurtulan dost kahramanın peşinden yürür (kaynaktaki gibi). */
function friend(x, y, z) {
  const kinds = WORLDS[st.w].critters, c = M.makeCritter(kinds[(st.friends || 0) % kinds.length], true), k = st.friends = (st.friends || 0) + 1; c.position.set(x, y, z); c.scale.setScalar(0.01); G.scene.add(c); tw(0.35, (e) => c.scale.setScalar(Math.max(0.01, 0.78 * e)), E.back);
  st.upd.push((dt) => { if (k <= st.friends - 9) { c.visible = false; return; } const a = k * 1.7, tx = H.pos.x + Math.cos(a) * (1.4 + (k % 3) * 0.5), tz = H.pos.z + 1.1 + Math.sin(a) * 0.9, dx = tx - c.position.x, dz = tz - c.position.z, d = Math.hypot(dx, dz); if (d > 0.3) { const v = Math.min(d, 5.5 * dt); c.position.x += dx / d * v; c.position.z += dz / d * v; c.rotation.y = Math.atan2(dx, dz); } c.position.y += (H.pos.y + (d > 0.3 ? Math.abs(Math.sin(G.t * 9 + k)) * 0.35 : 0) - c.position.y) * Math.min(1, dt * 8); });
}

/** Rehberli asal canavarda örneği önce Dot adım adım oynar: 2 → 2 × 2 → … = 60. */
function demo(sp) {
  st.demoDone = true; // gösterim hep 30 üstünden: sorudaki sayının çözümü gösterilmez
  const list = [2, 3, 5], lines = list.map((_, k) => (k ? `Örnek 30: ${list.slice(0, k + 1).join(' × ')} = ${list.slice(0, k + 1).reduce((a, b) => a * b, 1)}` : 'Örnek 30: önce 2 ver')); // tek sayıyla “2 = 2” boş bir satırdır
  st.demo = { text: lines[0], until: G.t + 1.6 * lines.length + 0.4 };
  lines.forEach((text, k) => wait(1.6 * k).then(() => { if (st?.demo) { st.demo.text = text; sfx('tick'); card(); } }));
  wait(1.6 * lines.length + 0.5).then(() => { if (st) { st.demo = null; card(); } });
}

// ---------- futbol odası (kaynaktaki soccer): topu doğru yazılı kaleye at ----------
const NET = [-4.4, 0, 4.4];
function soccerStation(done) {
  const r = G.S.R[st.L.at.F.room], y = r.y, gz = r.cz - Math.round(r.rz * 0.5);
  const q = { t: 'F', soccer: true, r, x: r.cx, y, gz, target: new V3(r.cx, y, r.cz), dyn: [], items: [], built: false, done, spawn: new V3(r.cx, y, r.cz + 5), wait: false, ball: null };
  for (const sol of G.S.solids) if (Math.abs(sol.x - r.cx) < 6.6 && sol.z > gz - 2 && sol.z < r.cz + 4) sol.off = true;
  q.nets = NET.map((dx, i) => {
    const x = r.cx + dx, b = new VB(); for (const k of [-1, 1]) b.box(0.18, 1.7, 0.18, k * 1.25, 0.85, 0, '#fff', { r: 0.04 }); b.box(2.68, 0.18, 0.18, 0, 1.7, 0, '#fff', { r: 0.04 }); for (let k = 0; k <= 6; k++) b.box(0.03, 1.6, 0.03, -1.2 + k * 0.4, 0.8, -0.8, '#dfe6f5', { r: 0 }); for (let k = 0; k < 5; k++) b.box(2.5, 0.03, 0.03, 0, 0.1 + k * 0.38, -0.8, '#dfe6f5', { r: 0 });
    const m = b.mesh(mat({ world: false })); m.position.set(x, y, gz); G.scene.add(m);
    const blk = [box(x - 1.25, gz - 0.35, 0.2, 0.9, y + 1.7, y), box(x + 1.25, gz - 0.35, 0.2, 0.9, y + 1.7, y), box(x, gz - 0.85, 2.6, 0.12, y + 1.7, y)];
    return { i, x, m, blk, lb: null, no: false };
  });
  const bm = M.makeBall(), home = [r.cx, r.cz + 1.8]; bm.position.set(home[0], y + 0.46, home[1]); G.scene.add(bm); q.ball = { m: bm, x: home[0], z: home[1], y: 0, vx: 0, vz: 0, vy: 0, home };
  st.upd.push((dt) => ballUpdate(q, dt));
  return q;
}
function ballReset(q) { const b = q.ball; parts.burst(b.x, q.y + 0.4, b.z, '#fff', 8); b.x = b.home[0]; b.z = b.home[1]; b.y = 2; b.vx = b.vz = b.vy = 0; }
function ballUpdate(q, dt) {
  const b = q.ball, r = q.r; if (!b) return;
  showAim(q);
  if (st.open === 'F' && !q.done) {
    const d = Math.hypot(b.x - H.pos.x, b.z - H.pos.z);
    if (d < 0.86 && H.pos.y < q.y + 1.2) { const a = Math.atan2(b.x - H.pos.x, b.z - H.pos.z), v = 2.4 + H.speed * 6.5; b.vx += (Math.sin(a) * v - b.vx) * 0.5; b.vz += (Math.cos(a) * v - b.vz) * 0.5; b.x = H.pos.x + Math.sin(a) * 0.87; b.z = H.pos.z + Math.cos(a) * 0.87; }
  }
  b.vy -= 20 * dt; b.y += b.vy * dt; if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy) > 2 ? Math.abs(b.vy) * 0.5 : 0; }
  const fr = Math.pow(b.y > 0.05 ? 0.8 : 0.32, dt); b.vx *= fr; b.vz *= fr; const pz = b.z; b.x += b.vx * dt; b.z += b.vz * dt;
  const ex = (b.x - r.cx) / (r.rx - 1), ez = (b.z - r.cz) / (r.rz - 1), el = Math.hypot(ex, ez);
  if (el > 1) { b.x = r.cx + ex / el * (r.rx - 1); b.z = r.cz + ez / el * (r.rz - 1); const nx = ex / el, nz = ez / el, dot = b.vx * nx + b.vz * nz; if (dot > 0) { b.vx -= 1.7 * dot * nx; b.vz -= 1.7 * dot * nz; } }
  b.m.position.set(b.x, q.y + 0.46 + b.y, b.z); b.m.rotation.x += b.vz * dt * 2; b.m.rotation.z -= b.vx * dt * 2;
  if (!q.wait && b.z < q.gz - 0.7) ballReset(q); // ağın arkasında kalan top geri gelir
  if (!q.wait && st.open === 'F' && !q.done && b.z < q.gz + 0.1 && pz >= q.gz - 0.6 && b.y < 1.7) for (const n of q.nets) if (Math.abs(b.x - n.x) < 1.2) { if (n.no || !R.actions(K.S).some((a) => a.id === `pick-${n.i}`)) { ballReset(q); break; } q.wait = true; q.shot = n; act(`pick-${n.i}`); break; }
}
/** Şutun gideceği yön: çocuğun baktığı yön; bir kaleye yakınsa o kaleye. Doğru cevabı bilmez. */
function aimAt(q) {
  const b = q.ball, fa = G.move.x || G.move.z ? Math.atan2(G.move.x, G.move.z) : Math.atan2(b.x - H.pos.x, b.z - H.pos.z); let a = fa, net = null, bd = 0.75;
  for (const n of q.nets) { if (n.no) continue; const x = Math.atan2(n.x - b.x, q.gz - b.z), e = Math.abs(Math.atan2(Math.sin(x - fa), Math.cos(x - fa))); if (e < bd) { bd = e; a = x; net = n; } }
  return { a, net };
}
function showAim(q) {
  q.aim ||= (() => { const m = new T.Mesh(new T.ConeGeometry(0.55, 0.9, 4).rotateX(Math.PI), new T.MeshBasicMaterial({ color: '#ffffff' })); G.scene.add(m); return m; })();
  const b = q.ball, n = b && st.open === 'F' && !q.wait && !q.done && Math.hypot(b.x - H.pos.x, b.z - H.pos.z) < 3 ? aimAt(q).net : null;
  q.aim.visible = !!n; if (n) q.aim.position.set(n.x, q.y + 3.8 + Math.sin(G.t * 6) * 0.15, q.gz);
}
/** ⚽ düğmesi: top yakındaysa bakılan kaleye vurur. */
function kickBall(q, R_) {
  const b = q.ball; if (!b || q.wait || st.open !== 'F' || G.t < (st.tap || 0)) return; if (Math.hypot(b.x - H.pos.x, b.z - H.pos.z) > R_ + 0.7) return;
  const { a } = aimAt(q); b.vx = Math.sin(a) * 15; b.vz = Math.cos(a) * 15; b.vy = 3.2; sfx('smash'); shake(0.25); parts.burst(b.x, q.y + 0.4, b.z, '#fff', 8);
}
function syncSoccer(q) {
  const s = K.S, sp = R.stepOf(s), key = `${s.li}-${s.rep}-${s.step}`, good = R.modeled(s) ? R.goodActions(s) : new Set();
  if (q.key === key && !q.done) { for (const n of q.nets) n.lb && (n.lb.visible = true); return; }
  q.key = key; q.built = true;
  for (const [k, n] of q.nets.entries()) {
    n.i = s.order[k] ?? k; // doğru cevabın kalesi her turda başka yerde olabilir
    if (n.lb) drop(n.lb); n.no = false; n.m.visible = true;
    n.lb = label(sp.items[n.i].label, 1.0, { bg: BC[k * 2], border: '#1c2340' }); n.lb.position.set(n.x, q.y + 2.5, q.gz); G.scene.add(n.lb);
    n.lb.scale.multiplyScalar(R.look(s, `pick-${n.i}`).scale);
  }
}
function openSoccer(q) {
  if (!q.gated) { q.gated = true; gate(q.r, true); }
  G.kick = (R_) => kickBall(q, R_); if (!q.keeper) { q.keeper = M.makeGulper({ col: foeCol(1), size: 0.62, horn: 1, eyes: 2, lite: true }); q.keeper.position.set(q.x, q.y, q.gz + 1.7); G.scene.add(q.keeper); } $('#smash').innerHTML = '<span style="font-size:44px">⚽</span>';
  G.focus = { x: q.x, z: q.r.cz + 0.2, k: 0.7 }; G.zoom = 1.16; if (document.getElementById('goal')) document.getElementById('goal').hidden = true; sync(q); prog(); card();
  if (!st.kickTold) { st.kickTold = true; ui.bubble(null); say('Doğru cevabın yazdığı kaleye şut at.'); }
  say(R.stepOf(K.S).title);
}
function soccerStep(q, a, before, res) {
  const s = K.S, n = q.shot; if (!res) { sync(q); card(); return; }
  if (!res.ok) {
    H.combo = 0; ui.combo(0); card(); sfx('spit'); if (n) { n.no = true; drop(n.lb); n.lb = label('✗', 1.0, { bg: '#8a93a8', border: '#1c2340' }); n.lb.position.set(n.x, q.y + 2.5, q.gz); G.scene.add(n.lb); }
    const b = q.ball; b.vz = 9; b.vx = (q.x - b.x) * 1.2; b.vy = 5; wait(1).then(() => { if (st) { ballReset(q); q.wait = false; card(); } }); return;
  }
  H.combo++; H.wild = Math.min(1, H.wild + 0.34); ui.combo(H.combo); sfx('win'); shake(0.5); ui.banner('GOOOL!', '', 1200, 'gold');
  if (n) { parts.burst(n.x, q.y + 1, q.gz, BC, 40, { up: 9, speed: 7 }); dropGems(n.x, q.y, q.gz + 1.2, 5); }
  H.cheer = 1.1; const lv = R.LEVELS[res.li], done = !!s.completed[lv.id];
  if (done && st.last?.items?.[st.last.answer]) { const sp = st.last; st.flash = { text: `${sp.title}: ${sp.items[sp.answer].label}`, until: G.t + 2.4 }; card(); } // tur sürerken kart ve kale yazıları birlikte değişir
  prog();
  wait(1.4).then(() => {
    if (!st) return; ballReset(q); q.wait = false; st.flash = null;
    if (skey() !== 'F') { q.done = true; G.kick = null; $('#smash').innerHTML = I.smash; finishStop(q); return; }
    sync(q); card(); say(R.stepOf(s).title);
  });
}

// ---------- diğer duraklar: TNT duvarı, batan taşlar, kasa, sandık avı, sayı kulesi, Big Burpo ----------
const HOW = { M: 'Doğru sayının yazdığı TNT’ye dokun ya da yanında “Patlat”a bas.', S: 'Doğru taşa dokun ya da zıplayıp üstünde dur.', C: 'Doğru sandığa dokun ya da yanında “Aç”a bas.', P: 'Doğru küpe dokun ya da yanında “Ver”e bas.' };
const VERB = { M: 'Patlat', C: 'Aç', P: 'Ver' };
const INTRO = { M: 'TNT Duvarı! Doğru sayının TNT’sini patlat.', S: 'Batan taşlar! Yanlış taş batar.', V: 'Kasa! Cevabı kendin tuşla.', C: 'Sandık avı! Doğru sandığı aç.', N: 'Sayı kulesi! Blokları üst üste koy.', P: 'Big Burpo! Önce dalgadan zıpla, sonra onu doyur.' };
const vb = (f) => { const b = new VB(); f(b); return b.mesh(mat({ world: false, rough: 0.8 })); };
/** Yüzen kaya: ince, düzensiz çim şapka; ondan taşan kahverengi-gri, aşağı doğru incelen yuvarlak gövde. */
const rock = (w, d) => { const top = G.W.top[0], dirt = G.W.dirt[0]; return vb((b) => b
  .box(w * 0.86, 0.14, d * 0.8, -w * 0.03, -0.07, d * 0.02, top, { r: 0.07, rot: [0, 0.09, 0] }).box(w * 0.6, 0.13, d * 0.92, w * 0.1, -0.072, -d * 0.02, top, { r: 0.065, rot: [0, -0.22, 0] }).box(w * 0.34, 0.12, d * 0.5, -w * 0.33, -0.075, d * 0.2, top, { r: 0.06, rot: [0, 0.5, 0] })
  .box(w * 1.02, 0.34, d * 0.96, 0, -0.3, 0, '#8d7460', { r: 0.17, rot: [0, -0.07, 0] }).box(w * 0.82, 0.38, d * 1.08, -w * 0.08, -0.36, 0, '#7a6656', { r: 0.19, rot: [0, 0.28, 0.04] }).box(w * 1.1, 0.3, d * 0.6, w * 0.02, -0.44, d * 0.1, '#857467', { r: 0.15, rot: [0, 0.14, -0.05] })
  .box(w * 0.82, 0.55, d * 0.78, w * 0.03, -0.72, 0, dirt, { r: 0.26, rot: [0, -0.35, 0.06] }).box(w * 0.56, 0.55, d * 0.56, -w * 0.05, -1.12, -d * 0.03, '#6d5a4c', { r: 0.26, rot: [0.08, 0.45, -0.05] }).box(w * 0.32, 0.5, d * 0.32, w * 0.04, -1.5, d * 0.04, '#5a4a40', { r: 0.16, rot: [0, -0.2, 0.12] })); };
/** Tahta yol parçası: aralıklı kalaslar, iki yanda direk ve halat. */
const planks = (w, d) => vb((b) => { for (let i = 0; i < 4; i++) b.box(w, 0.13, d / 4 - 0.14, (i % 2 ? 0.05 : -0.05), -0.08, (i - 1.5) * d / 4, i % 2 ? '#b97a42' : '#a56a36', { r: 0.04, rot: [0, i % 2 ? 0.05 : -0.04, 0] }); for (const s of [-1, 1]) { b.box(0.12, 0.12, d + 0.3, s * w * 0.42, -0.2, 0, '#7a4d28', { r: 0.04 }).box(0.14, 0.85, 0.14, s * (w / 2 + 0.06), 0.3, d * 0.42, '#7a4d28', { r: 0.04 }).box(0.06, 0.06, d, s * (w / 2 + 0.06), 0.6, -d * 0.02, '#d9b77e', { r: 0.02 }); } });

/** Geçiş: boşluğun üstünde yüzen yosunlu taşlar ve çeşitleri. Soru yok; taşların üstünde elmas var. */
function crossing(g, kind) {
  const len = g.za - g.zb, x = g.lane, y = g.y, n = 4, step = len / (n + 0.2);
  const stone = (sx, sz, w, d, o = {}) => {
    const m = o.mush ? vb((b) => b.box(0.55, 1.4, 0.55, 0, -0.85, 0, '#f4efe2', { r: 0.2 }).box(w, 0.45, d, 0, -0.22, 0, '#ff5a3c', { r: 0.22 }).box(0.34, 0.06, 0.34, -0.5, 0.02, 0.3, '#fff', { r: 0.02 }).box(0.3, 0.06, 0.3, 0.45, 0.02, -0.3, '#fff', { r: 0.02 }))
      : o.pad ? vb((b) => b.box(w, 0.3, d, 0, -0.3, 0, '#4a5468', { r: 0.08 }).box(w * 0.82, 0.24, d * 0.82, 0, -0.08, 0, '#ff5f9e', { r: 0.1 }).box(w * 0.4, 0.06, d * 0.4, 0, 0.06, 0, '#ffd0e4', { r: 0.02 }))
        : o.wood ? planks(w, d) : rock(w, d);
    m.position.set(sx, y, sz); G.scene.add(m);
    if (!o.mx && !o.my && !o.wood && !o.pad && !o.mush) st.upd.push(() => { m.position.y = y + Math.sin(G.t * 1.4 + sz) * 0.06; });
    if (o.flag) { const f = vb((b) => b.box(0.08, 1.3, 0.08, 0, 0.65, 0, '#8a5a35', { r: 0.02 }).box(0.6, 0.36, 0.05, 0.32, 1.12, 0, o.flag, { r: 0.02 })); f.position.set(w * 0.38, 0, -d * 0.3); m.add(f); }
    const b = box(sx, sz, w, d, y + 0.02, y - 0.5, { safe: false, unsafe: true, bounce: o.pad || o.mush ? 11 : 0, g: m });
    if (o.mx || o.my) st.upd.push(() => { const t = G.t * 1.3 + sz, dx = Math.sin(t) * (o.mx || 0), dy = Math.sin(t) * (o.my || 0), was = (b.x0 + b.x1) / 2, on = H.on === b; m.position.set(sx + dx, y + dy, sz); b.x0 = sx + dx - w / 2; b.x1 = sx + dx + w / 2; b.top = y + 0.02 + dy; if (on && !H.air) { H.pos.x += sx + dx - was; H.pos.y = b.top; } });
    putGem(sx, y + 1.2, sz);
  };
  rescue(g, y); // üç düşüşten sonra gökkuşağı köprüsü
  for (let k = 0; k < n; k++) {
    const z = g.za - step * (k + 0.7), w = 2.3, d = step - 0.55;
    if (kind === 'fork') { stone(x - 2.1, z, w, d, { mx: k % 2 ? 0.35 : 0 }); stone(x + 2.1, z, 1.5, step + 0.05, { wood: true }); }
    else if (kind === 'bounce') stone(x + (k % 2 ? 0.5 : -0.5), z, w, d, { pad: k === 1 });
    else if (kind === 'flag') stone(x + (k % 2 ? 0.8 : -0.8), z, w, d, { my: k % 2 ? 0.35 : 0, flag: BC[k] });
    else if (kind === 'toy') stone(x + (k % 2 ? 0.6 : -0.6), z, 2.1, d, { mush: true });
    else stone(x + (k % 2 ? 0.55 : -0.55), z, w, d, { mx: k === 1 || k === 2 ? 0.7 : 0 });
  }
}

function roomStation(key, done) {
  const r = G.S.R[st.L.at[key].room], y = r.y;
  const q = { t: key, room: true, kind: key, r, x: r.cx, y, target: new V3(r.cx, y, r.cz - 3), dyn: [], fixed: [], items: [], boxes: [], built: false, done, wait: false, spawn: new V3(r.cx, y, r.cz + 5.5) };
  for (const sol of G.S.solids) if (Math.hypot(sol.x - r.cx, sol.z - r.cz) < 7.5) sol.off = true;
  if (done) return q;
  if (key === 'V') {
    const frame = vb((b) => b.box(1, 4.2, 1.2, -2.3, 2.1, 0, '#8a93a8', { r: 0.2 }).box(1, 4.2, 1.2, 2.3, 2.1, 0, '#8a93a8', { r: 0.2 }).box(5.8, 1, 1.3, 0, 4.4, 0, '#5b667d', { r: 0.24 }));
    const door = vb((b) => b.box(3.6, 3.9, 0.45, 1.8, 1.95, 0, '#ffc628', { r: 0.3 }).box(1.4, 1.4, 0.2, 1.8, 2, 0.3, '#c98a10', { r: 0.6 }).box(0.3, 1.9, 0.2, 1.8, 2, 0.45, '#fff2b0', { r: 0.06 }).box(1.9, 0.3, 0.2, 1.8, 2, 0.45, '#fff2b0', { r: 0.06 }));
    frame.position.set(r.cx, y, r.cz - 4); door.position.set(r.cx - 1.8, y, r.cz - 3.7); G.scene.add(frame, door); q.door = door; q.fixed.push(frame, door);
  }
  if (key === 'P') {
    const boss = M.makeBoss(0, foeCol(0), 1.5); boss.position.set(r.cx, y, r.cz - 4.6); G.scene.add(boss); q.boss = boss; q.open_ = 0; q.fixed.push(boss); box(r.cx, r.cz - 4.6, 3.4, 2.4, y + 3, y);
    st.upd.push(() => { if (boss.parent) M.animGulper(boss, G.t, { open: q.open_, look: { x: clamp((H.pos.x - r.cx) / 6, -1, 1), y: 0 } }); });
  }
  return q;
}
function clearRoom(q) { for (const m of q.dyn) drop(m); q.dyn = []; q.items = []; clearBoxes(q); }
const itemPos = (q, i, n) => { const k = K.S.order.indexOf(i), gap = Math.min(3.4, 12 / n); return new V3(q.x + (k - (n - 1) / 2) * gap, q.y, q.r.cz - 0.6); };
function syncRoom(q) {
  const s = K.S, sp = R.stepOf(s), key = `${s.li}-${s.rep}-${s.step}-${q.kind === 'N' ? s.bag.join('.') : ''}`;
  if (q.wait || q.attacking || q.key === key) return;
  const fresh = q.lv !== `${s.li}-${s.rep}-${s.step}`; q.lv = `${s.li}-${s.rep}-${s.step}`;
  clearRoom(q); q.key = key; q.built = true;
  if (q.door) q.door.rotation.y = 0;
  const good = R.modeled(s) ? R.goodActions(s) : new Set();
  if (q.kind === 'N') {
    const u = 4.6 / (sp.want + (sp.built || 0)); let h = 0;
    if (sp.built) { h = sp.built * u; const m = vb((b) => b.box(2.3, h * 0.97, 1.7, 0, h / 2, 0, '#8a93a8', { r: 0.1 })); const lb = label(`hazır: ${sp.builtLabel}`, 0.6); lb.position.set(-2.6, h / 2, 0); m.add(lb); put_(q, m, new V3(q.x, q.y, q.target.z)); }
    let top_ = -9; /* yazılar üst üste binmez: aynı blok art arda ise tek yazı */
    s.bag.forEach((i, k) => { const v = sp.items[i].v * u, m = vb((b) => b.box(2.2, v * 0.94, 1.6, 0, v / 2, 0, BC[k % 6], { r: 0.1 })); put_(q, m, new V3(q.x, q.y + h, q.target.z)); const same = (j) => s.bag[j] === i; if (!same(k + 1)) { let from = k; while (from > 0 && same(from - 1)) from--; const run = k - from + 1, y = Math.max(h + v - (run * v) / 2, top_ + 0.66), lb = label(run > 1 ? `${run} × ${sp.items[i].label}` : sp.items[i].label, 0.55); lb.position.set(run > 1 ? 2.2 : 1.8, y - h, 0); m.add(lb); top_ = y; } h += v; if (!fresh && k === s.bag.length - 1) fall(m); });
    put_(q, vb((b) => b.box(0.16, 4.6, 0.16, -1.8, 2.3, 0, '#8a5a35', { r: 0.03 }).box(3.8, 0.12, 0.12, 0, 4.6, 0, '#ffe066', { r: 0.03 })), new V3(q.x, q.y, q.target.z));
    put_(q, label(sp.goal, 1.0, { color: '#ffe066' }), new V3(q.x - 4.4, q.y + 4, q.target.z)); // hedef, direğin solunda: blok yazılarına binmez, üstten kesilmez
    return;
  }
  if (q.kind === 'V') return;
  if (sp.wall) { const [rows, cols] = sp.wall, c = Math.min(0.62, 6.4 / cols, 3.8 / rows); put_(q, vb((b) => { for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) b.box(c * 0.9, c * 0.9, c * 0.9, (j - (cols - 1) / 2) * c, c / 2 + i * c, 0, (i + j) % 2 ? '#c98a45' : '#e0a860', { r: 0.05 }); }), new V3(q.x, q.y, q.r.cz - 5)); }
  const n = sp.items.length;
  q.items = sp.items.map((it, i) => {
    const p = itemPos(q, i, n), g = new T.Group(); let top = 2.1;
    if (q.kind === 'M') { g.add(vb((b) => b.box(1.2, 1.2, 1.2, 0, 0.6, 0, '#ff4b4b', { r: 0.16 }).box(1.26, 0.22, 1.26, 0, 0.36, 0, '#fff4dc', { r: 0.02 }).box(0.1, 0.5, 0.1, 0.2, 1.4, 0, '#3b2b1c', { r: 0.03 }).box(0.2, 0.2, 0.2, 0.28, 1.68, 0, '#ffd23f', { r: 0.08 }))); (q.boxes ||= []).push(box(p.x, p.z, 1.1, 1.1, p.y + 1.2, p.y)); }
    else if (q.kind === 'S') { g.add(rock(2.3, 2.1)); g.children[0].position.y = 0.42; const b = box(p.x, p.z, 2.3, 2.1, q.y + 0.42, q.y - 0.2, { safe: true }); b.pad = i; q.boxes.push(b); top = 1.6; }
    else if (q.kind === 'C') { const chest = M.makeChest(false); chest.scale.setScalar(1.25); g.add(chest); g.userData.chest = chest; (q.boxes ||= []).push(box(p.x, p.z, 1.3, 1, p.y + 1, p.y)); }
    else { const c = numberCube(it.label, CUBE[s.order.indexOf(i) % CUBE.length], 1.2); c.position.y = 0.7; g.add(c); top = 1.85; } // sayı küpün üstünde de durur: çocuk küpün önüne geçse de okunur
    if (top) { const lb = label(it.label, 0.9, { bg: BC[s.order.indexOf(i) % 6], border: '#1c2340' }); lb.position.y = top; lb.scale.multiplyScalar(R.look(s, `pick-${i}`).scale); g.add(lb); }
    put_(q, g, p); if (fresh && st.open === q.t) popIn(g, s.order.indexOf(i), p);
    return { i, p, g };
  });
}
function openRoom(q) {
  if (!q.gated) { q.gated = true; gate(q.r, true); }
  G.focus = { x: q.x, z: q.r.cz - 1, k: 0.66 }; G.zoom = 1.14;
  (st.told ||= {}); if (!st.told[q.t]) { st.told[q.t] = 1; say(INTRO[q.kind]); ui.banner(C.STOPS[q.kind].name, '', 1500, 'gold'); }
  if (q.kind === 'P') burpoAttack(q); else { sync(q); card(); }
  prog();
}
/** Patron önce saldırır (halkadan zıpla), sonra acıkır ve sorar. Çocuk düşünürken saldırmaz. */
function burpoAttack(q) {
  const phase = K.S.step, key = `${K.S.li}-${phase}`; if (q.attacking || q.hit === key) { sync(q); card(); return; }
  q.hit = key; ui.banner(`${phase + 1}. AŞAMA`, ['Dalgadan zıpla!', 'Çift dalga!', 'Gökten taş: kaç!'][phase] || '', 1400, 'gold');
  clearRoom(q); q.key = null; q.attacking = true; card(); if (phase === 2) { rockRain(q); return; } // her aşamada önceki küpler kalkar: yeni soru eski küplerle durmaz
  sfx('slam'); shake(0.7); pop3('GÜM!', q.x, q.y + 4, q.r.cz - 3, { h: 1.1, color: '#ffb3c7' });
  const m = new T.Mesh(new T.TorusGeometry(1, 0.09, 8, 72).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffb52e' })); G.scene.add(m); const cx = q.x, cz = q.r.cz - 4.6; m.position.set(cx, q.y + 0.25, cz);
  let hit = false;
  const m2 = phase === 1 ? new T.Mesh(m.geometry, m.material.clone()) : null; if (m2) { m2.material.color.set('#ff5a4e'); m2.position.copy(m.position); m2.visible = false; G.scene.add(m2); } // ikinci dalga gözle görülür
  wait(0.9 + 0).then(() => tw(2.6, (k) => { const rad = 1.5 + k * 13; m.scale.set(rad, 1, rad); if (m2) { m2.visible = rad > 4; m2.scale.set(Math.max(0.1, rad - 3), 1, Math.max(0.1, rad - 3)); } if (!hit && !H.air && (Math.abs(Math.hypot(H.pos.x - cx, H.pos.z - cz) - rad) < 0.45 || (phase === 1 && Math.abs(Math.hypot(H.pos.x - cx, H.pos.z - cz) - (rad - 3)) < 0.45))) { hit = true; hurt(new V3(cx, q.y, cz)); } })).then(() => { drop(m); if (m2) drop(m2); q.attacking = false; if (!st) return; say('Burpo acıktı!'); sync(q); card(); });
}
/** Üçüncü aşama: gölgesi görünen yere taş düşer. */
function rockRain(q) {
  let n = 0;
  const one = () => {
    if (!st) return; const x = H.pos.x, z = H.pos.z, mark = halo(); mark.visible = true; mark.material.color.set('#ff4b4b'); mark.position.set(x, q.y + 0.06, z); G.scene.add(mark);
    const stone_ = rock(1.2, 1.2); stone_.position.set(x, q.y + 9, z); G.scene.add(stone_);
    tw(0.9, (k) => { stone_.position.y = q.y + 9 - 8.6 * k * k; }).then(() => { drop(mark); drop(stone_); sfx('slam'); shake(0.4); parts.burst(x, q.y + 0.4, z, ['#8a93a8', '#c6d0e0'], 18, { up: 5 }); if (st && gap({ x, z }) < 1.1) hurt(new V3(x, q.y, z)); if (++n < 4) one(); else if (st) { q.attacking = false; say('Burpo acıktı!'); sync(q); card(); } });
  };
  wait(0.8).then(one);
}
const sp_built = (s) => (R.stepOf(s).built ? 1 : 0);
function roomStep(q, a, before, res) {
  const s = K.S;
  if (!res) { if (a.id.startsWith('take-') || a.id === 'put') sfx('plank'); else if (a.id.startsWith('dig-') || a.id === 'back') sfx('tick'); if (a.id !== 'listen') sync(q); card(); return; }
  const o = q.items.find((x) => x.i === res.chosen);
  q.wait = true;
  if (!res.ok) {
    H.combo = 0; ui.combo(0); sfx('spit'); card();
    if (q.kind === 'M') { H.vz = 11; H.vy = 7.5; H.air = true; H.stun = 0.6; shake(0.8); }
    if (q.kind === 'S' && o) { const p = q.spawn; st.hold = G.t + 2; G.noFallCost = true; unbox(q.boxes.find((b) => b.pad === o.i)); tw(0.6, (k) => { o.g.position.y = q.y - k * 3; }).then(() => { H.pos.copy(p); H.safe.copy(p); H.vx = H.vy = H.vz = 0; G.snapSoft = 1; G.noFallCost = false; }); }
    else if (q.kind === 'V') { const d = q.door; if (d) { const x = d.position.x; tw(0.4, (k) => { d.position.x = x + Math.sin(k * 30) * 0.12 * (1 - k); }); } }
    else if (q.kind === 'N') { const tall = C.value(R.stepOf(s), res.chosen) > R.stepOf(s).want; if (tall) q.dyn.slice(sp_built(s), -2).forEach((m, n) => { const x = m.position.x, y = m.position.y; tw(0.8, (k) => { m.rotation.z = -k * 1.5; m.position.x = x + k * (0.6 + n * 0.7); m.position.y = y + (q.y + 0.2 - y) * k * k; }); }); shake(tall ? 0.8 : 0.3); sfx(tall ? 'slam' : 'spit'); if (tall) pop3('DEVRİLDİ!', q.x, q.y + 3, q.target.z, { h: 0.9, color: '#ffb3c7' }); }
    else if (o) { pop3(q.kind === 'P' ? 'PTÜÜ!' : '✗', o.p.x, q.y + 2.6, o.p.z + 0.4, { h: 0.9, color: '#ffb3c7' }); parts.burst(o.p.x, o.p.y + 1, o.p.z, ['#8a93a8', '#c6d0e0'], 14, { up: 4 }); }
    wait(1.4).then(() => { if (!st) return; q.wait = false; q.key = null; sync(q); card(); }); return;
  }
  H.combo++; H.wild = Math.min(1, H.wild + 0.34); ui.combo(H.combo); sfx('win');
  const lv = R.LEVELS[res.li], done = !!s.completed[lv.id];
  if (q.kind === 'M' && o) { sfx('slam'); shake(0.9); pop3('BOOM!', o.p.x, q.y + 2.4, o.p.z, { h: 1.2, color: '#ffe066' }); parts.burst(o.p.x, q.y + 1, o.p.z, ['#ffb52e', '#ff5a1f', '#fff'], 40, { up: 9, speed: 8 }); for (let i = 0; i < 24; i++) parts.burst(q.x + rnd(-3, 3), q.y + rnd(0.3, 3), q.r.cz - 5, ['#c98a45', '#e0a860'], 3, { up: 7, size: 0.34 }); clearRoom(q); dropGems(q.x, q.y, q.r.cz - 3, 8); }
  else if (q.kind === 'C' && o) { sfx('chest'); const c = o.g.userData.chest; if (c) tw(0.4, (k) => { c.rotation.x = -k * 0.35; }); parts.burst(o.p.x, q.y + 1.4, o.p.z, ['#ffc628', '#fff2b0'], 34, { glow: 1, up: 8 }); dropGems(o.p.x, q.y, o.p.z + 1.5, 6); }
  else if (q.kind === 'S' && o) { parts.burst(o.p.x, q.y + 1.3, o.p.z, ['#a8f56a', '#fff'], 24, { glow: 1, up: 6 }); dropGems(o.p.x, q.y, o.p.z + 1.6, 4); st.hold = G.t + 2; }
  else if (q.kind === 'V') { sfx('chest'); const d = q.door; if (d) tw(0.9, (k) => { d.rotation.y = -k * 1.9; }, E.out); parts.burst(q.x, q.y + 2, q.r.cz - 3.5, ['#ffc628', '#fff2b0', '#7ef0ff'], 40, { glow: 1, up: 8 }); dropGems(q.x, q.y + 1, q.r.cz - 3, 6); }
  else if (q.kind === 'N') { sfx('chest'); parts.burst(q.x, q.y + 5, q.target.z, BC, 34, { up: 7, speed: 5 }); dropGems(q.x, q.y, q.target.z + 2, 6); }
  else if (q.kind === 'P' && o) { drop(o.g); q.open_ = 1.2; sfx('gulp'); wait(0.5).then(() => { q.open_ = 0; burpFx(q.x, q.y, q.r.cz - 4, 2.2, { word: 'BÜÜÜRP!' }); shake(0.7); }); }
  q.praise = true; card(); prog(); // kutlama sürerken kart yeni soruyu yazmaz: dünyada hâlâ eski sorunun eşyaları durur
  wait(1.8).then(() => {
    if (!st) return; q.wait = false; q.praise = false;
    if (K.S.done || skey() !== q.t) { q.done = true; clearRoom(q); finishStop(q); if (K.S.done) { splat(q.r.cx, q.r.cz, 60, 3); ui.banner('BİRİNCİ DÜNYA TAMAM!', '', 3000, 'gold'); } return; }
    q.key = null; if (q.kind === 'P') burpoAttack(q); else { sync(q); card(); } say(R.stepOf(K.S).title);
  });
}

// ---------- kuralların durumunu dünyada göstermek ----------
const cur_ = () => (st && !K.S.done && !st.free ? st.stations[skey()] : null);
function clearDyn(q) { unboxAll(q); clearBoxes(q); for (const m of q.dyn) drop(m); q.dyn = []; q.items = []; q.rest = null; }
const put_ = (q, mesh, p) => { mesh.position.copy(p); G.scene.add(mesh); q.dyn.push(mesh); return mesh; };
/** Hedefe konmuş parçaların yeri (görevin hedefine göre). */
function placed(q, sp, bag) {
  const out = []; let run = 0;
  const along = { pier: 1, rope: 1 }[q.kind], total = bag.reduce((n, i) => n + sp.items[i].v, 0);
  bag.forEach((i, k) => {
    const v = sp.items[i].v;
    if (along) { const u = 5.4 / Math.max(sp.want, total), w = v * u; out.push({ p: new V3(q.x - 2.7 + run + w / 2, q.y + 0.12, q.target.z), w }); run += w; }
    else if (q.kind === 'stairs') { const u = 2.6 / Math.max(sp.want, total), h = v * u; out.push({ p: new V3(q.x + 1.6 - k * 0.55, q.y, q.target.z), h: run + h }); run += h; }
    else if (q.kind === 'court' && sp.a) { const size = k >= 0 && sp.max ? v : q.tile, cols = Math.max(1, Math.floor(sp.b / size)), cw = 4.2 / cols, ch = 3.4 / Math.max(1, Math.floor(sp.a / size)); out.push({ p: new V3(q.x - 2.1 + (k % cols + 0.5) * cw, q.y + 0.14, q.target.z - 1.7 + (Math.floor(k / cols) + 0.5) * ch), sx: cw * 0.94, sz: ch * 0.94 }); }
    else if (q.kind === 'slot') out.push({ p: new V3(q.x, q.y + 0.9, q.target.z + 0.45) });
    else if (q.kind === 'scale') out.push({ p: new V3(q.x + 1.5 + (k % 3) * 0.62, q.y + 1.85 + Math.floor(k / 3) * 0.62, q.target.z), s: 0.7 });
    else if (q.kind === 'plate') out.push({ p: new V3(q.x - 1.2 + (k % 4) * 0.8, q.y + 0.6 + Math.floor(k / 4) * 0.4, q.target.z), s: 0.8 });
    else if (q.kind === 'boat') out.push({ p: new V3(q.x - 0.4 + (k % 4) * 0.62, q.y + 0.9 + Math.floor(k / 4) * 0.6, q.target.z), s: 0.7 });
    else if (q.mon) out.push(null);
    else out.push({ p: new V3(q.x - 2.4 - Math.floor(k / 4) * 0.7, q.y + (k % 4) * 0.55, q.target.z + 0.4), s: 0.7 });
  });
  return out;
}
/** Durağı kuralların o anki durumundan yeniden kurar. */
function sync(q) {
  if (!q || !K || K.S.done) return; if (q.wave) { syncWave(q); return; } if (q.soccer) { syncSoccer(q); return; } if (q.room) { syncRoom(q); return; }
  const s = K.S, sp = R.stepOf(s); clearDyn(q); q.built = true;
  if (q.kind === 'stones') { if (!q.rows.length) q.build(); return; }
  if (q.leverProp) q.leverProp.visible = !q.g && (sp.way === 'carry' || sp.way === 'smash');
  const key = `${s.li}-${s.rep}-${s.step}`, fresh = q.popKey !== key; q.popKey = key;
  const dropped = fresh ? -1 : s.bag.length > (q.had || 0) ? s.bag.length - 1 : -1; q.had = s.bag.length;
  const n = sp.items.length;
  q.halo ||= halo(); q.halo2 ||= halo();
  if (sp.way === 'jump' || sp.way === 'lever') {
    q.items = sp.items.map((it, i) => { const p = q.pad(i, n), g = new T.Group();
      if (sp.way === 'jump') { g.add(new VB().box(2.3, 0.42, 2, 0, 0.21, 0, BC[i % 6], { r: 0.14 }).mesh(mat({ world: false }))); const b = box(p.x, p.z, 2.3, 2, q.y + 0.42, q.y - 0.2, { safe: true }); b.pad = i; (q.boxes ||= []).push(b); const lb = label(it.label, 0.78); lb.position.set(0, 1.25, 0); g.add(lb); }
      else { const lv = leverProp(p.x, p.y, p.z); q.dyn.push(lv); g.lever = lv; const lb = label(it.label, 0.78); lb.position.set(0, 2.25, 0); g.add(lb); }
      put_(q, g, p); return { i, p, g }; });
  } else if (sp.way === 'smash') {
    q.items = sp.items.map((it, i) => { const p = q.home(i, n), open = s.bag.includes(i), c = M.makeChest(open), g = new T.Group(); c.scale.setScalar(open ? 0.8 : 1); if (open) c.rotation.z = 0.35; g.add(c); const lb = label(open ? `✓ ${it.label}` : it.label, 0.78, open ? { color: '#ffe066' } : {}); lb.position.set(0, 1.75, 0); g.add(lb); put_(q, g, p); return { i, p, g, lb }; });
  } else if (q.g) {
    // köprü: kalaslar kartta (genişlik gerçek boyla orantılı); konan parça cetvelin üstüne düşer
    q.items = []; const n0 = q.dyn.length; laid(q, sp, s.bag, true); if (dropped >= 0) fall(q.dyn[n0 + dropped]);
  } else {
    q.items = sp.items.map((it, i) => ({ i, p: q.home(i, n), gone: !it.inf && (s.bag.includes(i) || s.hold === i) }));
    for (const o of q.items) if (!o.gone) { o.g = put_(q, itemMesh(sp.look, sp.items[o.i].label, o.i, sp.items[o.i].v), o.p); if (sp.items[o.i].inf) for (const d of [[-0.5, -0.5], [0.5, -0.55]]) { const extra = itemMesh(sp.look, '', o.i); extra.scale.setScalar(0.62); put_(q, extra, new V3(o.p.x + d[0], o.p.y, o.p.z + d[1])); } }
    for (const o of q.items) if (o.g) o.lb = o.g.children.find((c) => c.isSprite);
    twist(q, sp, key);
    // Köprüde tek başına görevde parçalar denenene kadar yanda istiflenir (önden belli olmaz).
    {
      if (q.kind === 'court' && !sp.max) { const t = Number(sp.head.split(' ')[0]); q.tile = t || 1; }
      placed(q, sp, s.bag).forEach((w, k) => { if (!w) return; const it = sp.items[s.bag[k]]; let m;
        if (w.w) { m = new T.Group(); m.add(bx3(w.w * 0.96, 0.24, 0.62, BC[s.bag[k] % 6])); const lb = label(it.label, 0.55); lb.position.y = 0.6 + (k % 2) * 0.5; m.add(lb); }
        else if (w.h) { m = new T.Group(); const c = bx3(0.56, w.h, 1.2, BC[k % 6]); c.position.y = w.h / 2; m.add(c); const lb = label(it.label, 0.45); lb.position.y = w.h + 0.35 + (k % 2) * 0.4; m.add(lb); }
        else if (w.sx) { m = new T.Group(); m.add(bx3(w.sx, 0.14, w.sz, BC[k % 6])); }
        else { m = itemMesh(sp.look, it.label, s.bag[k], it.v); m.scale.setScalar(w.s || 1); }
        put_(q, m, w.p); if (k === dropped) fall(m); });
      if (q.kind === 'court' && sp.a) { const lb = label(`${sp.a} m × ${sp.b} m`, 0.6); put_(q, lb, new V3(q.x, q.y + 0.6, q.target.z + 2.2)); }
    }
  }
  if (fresh && st.open === q.t) (q.items || []).forEach((o) => { if (o.g && o.g.visible) popIn(o.g, K.S.order.indexOf(o.i), o.p); });
  // hedefin üstünde: görevin başlığı, altında biriken hesap
  const high = q.mon ? 3.7 : q.g ? 2.2 : q.kind === 'scale' ? 3.4 : 3.6;
  const z = q.g ? q.g.za - q.g.len / 2 : q.target.z;
  if (sp.head) put_(q, label(sp.head, 1.05, { color: '#ffe066' }), new V3(q.x, q.y + high, z));
  const counted = sp.items[0]?.inf && sp.unit !== 'frac' && sp.mode !== 'product';
  const line = sp.way === 'carry' && !q.g && s.bag.length ? (R.modeled(s) ? C.sumLine(sp, s.bag) : counted ? C.show(sp, C.value(sp, s.bag)) : '') : '';
  if (line) put_(q, label(line, 0.82), new V3(q.x, q.y + high - 0.95, z + (q.mon ? 1.9 : 0.2)));
  if (q.mon) q.mon.fat = Math.min(0.3, s.bag.length * 0.03);
}
/** Konan parça yukarıdan düşer ve yerine oturur. */
function fall(m) { if (!m || calm()) return; const y = m.position.y; m.position.y = y + 4; tw(0.32, (e) => { m.position.y = y + 4 * (1 - e); }, E.in).then(() => { sfx('plank'); shake(0.18); }); }
function laid(q, sp, bag, shown, roll) {
  const { g, y } = q, L = g.len, u = L / sp.want, z0 = g.za - 0.5; let at_ = 0;
  bag.forEach((i, k) => {
    const it = sp.items[i], len = shown || roll ? it.v * u : 1.1, mm = new T.Group(); mm.add(bx3(2.5, 0.26, len * 0.95, BC[K.S.order.indexOf(i) % 6]));
    const lb = label(it.label, 0.66); lb.position.set(0, 0.7, 0); mm.add(lb);
    const p = shown || roll ? new V3(g.lane, y - 0.13 + k * 0.001, z0 - at_ - len / 2) : new V3(g.lane - 3.3, y + 0.16 + k * 0.3, g.za + 0.6);
    at_ += it.v * u; put_(q, mm, p); if (roll) tw(0.3 + k * 0.1, (e) => { mm.position.y = y - 0.13 + (1 - e) * 3; }, E.in);
  });
}

// ---------- elindeki parça ve "Al / Koy" düğmesi ----------
const near2 = (p, d) => Math.hypot(H.pos.x - p.x, H.pos.z - p.z) < d && Math.abs(H.pos.y - p.y) < 2.2;
function nearest(list, d) { let best = null, bd = d; for (const o of list) { if (o.gone) continue; const x = Math.hypot(H.pos.x - o.p.x, H.pos.z - o.p.z); if (x < bd) { bd = x; best = o; } } return best; }
function context(q) {
  if (!q || st.open !== q.t || st.cine || !q.built || K.S.done) return null;
  const s = K.S, sp = R.stepOf(s), legal = (id) => R.actions(s).some((a) => a.id === id), out = (id, text) => (legal(id) ? { id, text } : null);
  if (q.wave) return null; // küp ve canavar sahnede dokunulur; aynı işi yapan ikinci bir düğme yok
  if (q.g || q.soccer) return null;
  if (q.room) { if (q.wait || !VERB[q.kind]) return null; const o = nearest(q.items, 2.0); return o ? out(`pick-${o.i}`, VERB[q.kind]) : null; }
  if (sp.way === 'carry') {
    if (s.hold !== null) return near2(q.target, q.g ? 2.6 : 3.4) ? out('put', 'Koy') : out('drop', 'Bırak');
    if (s.bag.length && near2(q.lever, 1.8)) return out('check', 'Kolu çek');
    const o = nearest(q.items.filter((x) => !x.boxed && (!x.high || H.pos.y > x.p.y - 0.4)), 1.5); if (o) return out(`take-${o.i}`, 'Al');
    return s.bag.length && near2(q.target, q.g ? 2.2 : 3.2) ? out('back', 'Geri al') : null;
  }
  if (sp.way === 'smash') { if (s.bag.length && near2(q.lever, 1.8)) return out('check', 'Kolu çek'); const o = nearest(q.items, 1.8); return o ? out(`hit-${o.i}`, s.bag.includes(o.i) ? 'Kapat' : 'Kır') : null; }
  if (sp.way === 'lever') { const o = nearest(q.items, 1.8); return o ? out(`pick-${o.i}`, 'Kolu çek') : null; }
  return null;
}
let shownCtx = null;
let ctxAt = -1e9;
function useButton() {
  const c = st && !st.free ? context(cur_()) : null, b = document.getElementById('use'), key = c ? `${c.id}|${c.text}` : '';
  // yürürken “Patlat/Aç/Ver” başka eşyaya geçer: yeni yazan düğme kısa süre dokunulmaz
  b.classList.toggle('moving', performance.now() - ctxAt < 350);
  if (key === shownCtx) return; const swapped = !!(shownCtx && c); shownCtx = key; ctxAt = swapped ? performance.now() : -1e9; b.hidden = !c; b.classList.toggle('moving', swapped); // bekletme yalnız bir iş ötekine dönerken: yeni beliren düğme hemen dokunulur
  if (c) { b.textContent = c.text; b.setAttribute('data-ga-action', c.id); b.setAttribute('data-ga-prompt', c.id); } else { b.removeAttribute('data-ga-action'); b.removeAttribute('data-ga-prompt'); }
}
/** Kahraman parçanın önündeyken yazı başının üstüne çıkar. */
function liftLabels(q) { for (const o of q?.items || []) { if (!o.lb) continue; if (!o.lb) continue; o.ly ??= o.lb.position.y; const near = Math.hypot(H.pos.x - o.p.x, H.pos.z - o.p.z) < 1.9; o.lb.position.y += ((near ? o.ly + 1.7 : o.ly) - o.lb.position.y) * 0.3; } }
function heldUpdate(q) {
  const s = K.S, i = q && !s.done ? s.hold : null, key = i == null ? '' : `${level().id}:${s.step}:${i}`;
  if (st.heldKey !== key) { if (st.held) drop(st.held); st.held = null; st.heldKey = key; if (i != null) { const sp = R.stepOf(s); if (sp.way === 'feed') { st.held = new T.Group(); const c = numberCube(sp.items[i].v, CUBE[s.order.indexOf(i) % CUBE.length], 1.05); c.position.y = 0.4; st.held.add(c); } else st.held = itemMesh(sp.look, sp.items[i].label, i, sp.items[i].v); st.held.scale.setScalar(0.8); G.scene.add(st.held); } }
  if (st.held) st.held.position.set(H.pos.x, H.pos.y + 2.05, H.pos.z);
}
/** Örnek görevde sıradaki doğru parça ve hedef parlar. */
function glow(q) {
  if (!q?.halo || q.wave || q.g || q.soccer || q.room) return; const s = K.S; q.halo.visible = q.halo2.visible = false;
  if (!R.modeled(s) || st.open !== q.t || !q.items) return;
  const sp = R.stepOf(s), good = [...R.goodActions(s)][0] || '', i = Number(good.split('-')[1]);
  const p = /^(take|hit|pick)-/.test(good) ? q.items.find((o) => o.i === i)?.p : good === 'put' ? q.target : good === 'check' ? q.lever : null;
  if (!p) return; const k = 1 + Math.sin(G.t * 5) * 0.15; q.halo.visible = true; q.halo.position.set(p.x, p.y + (sp.way === 'jump' ? 0.5 : 0.08), p.z + (good === 'put' && q.mon ? 2.2 : 0)); q.halo.scale.setScalar(good === 'put' ? 1.7 * k : k);
}

function openStation(t) {
  const tip = document.getElementById('goal'); if (tip) tip.hidden = true;
  if (st.open === t) return; st.open = t; st.hold = G.t + 0.4; const q = st.stations[t];
  if (q.soccer) { openSoccer(q); return; }
  if (q.room) { openRoom(q); return; }
  if (q.wave) { gate(q.r, true); G.focus = { x: q.r.cx, z: q.r.cz - 0.6, k: 0.62 }; G.zoom = 1.14; sync(q); prog(); card(); say(R.stepOf(K.S).ask); return; }
  G.focus = q.g ? { x: q.x, z: q.g.za - 0.2, k: 0.75 } : { x: q.x, z: q.r.cz - 1.5, k: 0.72 }; G.zoom = q.g ? 0.92 : 1.08;
  if (!q.built) sync(q); card(); say(R.stepOf(K.S).ask);
}
const inStation = (q) => (q.soccer || q.room ? Math.hypot((H.pos.x - q.r.cx) / q.r.rx, (H.pos.z - q.r.cz) / q.r.rz) < 0.72 : q.wave ? Math.hypot((H.pos.x - q.r.cx) / q.r.rx, (H.pos.z - q.r.cz) / q.r.rz) < 0.95 : q.g ? H.pos.z < q.g.za + 7.5 && H.pos.z > q.g.za - 1 && Math.abs(H.pos.x - q.x) < 8 : Math.hypot((H.pos.x - q.r.cx) / q.r.rx, (H.pos.z - q.r.cz) / q.r.rz) < 0.95 || (q.kind === 'stones' && H.pos.z < q.r.zS + 3.4 && H.pos.z > q.r.zN && Math.abs(H.pos.x - q.x) < q.r.rx));

// ---------- kurallar bir şeye karar verdi: dünyada gör ----------
function waveStep(q, a, before, res) {
  const s = K.S;
  if (a.id.startsWith('meet-')) { sfx('plank'); sync(q); card(); return; }
  if (!res) {
    if (a.id.startsWith('take-')) { sfx('plank'); H.throwT = 0.25; }
    else if (a.id === 'put' || a.id.startsWith('feed-')) { const m = q.mons.get(s.li), sp = R.stepOf(s), i = s.bag[s.bag.length - 1]; if (i != null) throwTo(m, sp.items[i].v); }
    sync(q); card(); return;
  }
  const m = q.mons.get(res.li), i = res.chosen[res.chosen.length - 1], lv = R.LEVELS[res.li];
  const item = res.li === s.li ? null : s.kept[res.li]?.item, v = a.id.startsWith('feed-') ? Number(a.id.slice(5)) : null;
  const value = res.ok ? res.value : R.stepOf(s).items[i]?.v; // fırlatılan küpün üstünde çocuğun verdiği sayı yazar
  if (!res.ok) {
    H.combo = 0; ui.combo(0); card();
    throwTo(m, value ?? '?').then(() => { if (!m) return; sfx('spit'); shake(0.3); pop3('PTÜÜ!', m.p.x + 1.4, q.y + 2.4, m.p.z + 1.2, { h: 0.85, color: '#ffb3c7' }); parts.burst(m.p.x, q.y + 1.6, m.p.z + 1, BC, 10, { up: 5 }); m.open = 1; wait(0.6).then(() => { m.open = 0; }); });
    sync(q); return;
  }
  const done = !!s.completed[lv.id];
  sfx('yes', H.combo);
  if (done) {
    H.combo++; H.wild = Math.min(1, H.wild + 0.34); ui.combo(H.combo);
    const sp = st.last || {}; st.flash = { text: C.flash(sp, res.chosen), until: G.t + 2.6 };
    wait(2.7).then(() => { if (st) card(); });
  }
  card(); prog();
  throwTo(m, value ?? '✓').then(() => {
    if (!st || !m) return;
    if (!done) { m.fat = 0.3; ui.bubble(null); sync(q); card(); return; }
    burp(q, m); if (H.combo % 3 === 0) ui.banner(`Üst üste ${H.combo}!`, '', 1300, 'gold');
    const finishedWave = !R.LEVELS.some((l) => l.wave && !s.completed[l.id]);
    if (finishedWave) wait(1.3).then(() => finishWave(q));
    else wait(R.level(s).wave === lv.wave ? 1.1 : 2).then(() => { if (st) { sync(q); card(); } });
  });
}
function finishStop(q) {
  st.open = null; G.focus = null; G.zoom = 1; gate(q.r, false);
  if (q.room) { clearRoom(q); if (q.fixed) { for (const m of q.fixed) drop(m); q.fixed = []; } if (q.aim) drop(q.aim); }
  if (q.soccer) { if (q.keeper) { drop(q.keeper); q.keeper = null; } if (q.aim) drop(q.aim); for (const n of q.nets) { drop(n.m); n.lb && drop(n.lb); for (const b of n.blk) unbox(b); } drop(q.ball.m); q.ball = null; }
  splat(q.r.cx, q.r.cz, q.r.rx + 4, 1.4); sfx('chest'); party(); heal(1); ui.banner('HARİKA!', '', 1400, 'green'); prog(); card(); startFree(q);
  for (let i = 0; i < 3; i++) friend(q.x + (i - 1) * 1.4, q.y, q.r.cz + 2);
}
function finishWave(q) {
  if (!st || q.done) return; q.done = true; for (const m of q.dyn) drop(m); q.dyn = []; q.items = []; st.open = null; G.focus = null; G.zoom = 1; gate(q.r, false);
  splat(q.r.cx, q.r.cz, q.r.rx + 4, 1.4); sfx('chest'); party(); heal(1); ui.banner('HERKES KURTULDU!', '', 1400, 'green'); prog(); card();
  startFree(q);
}

export function onStep(a, before) {
  if (!st) return; const s = K.S, res = s.result;
  if (st.free) endFree(false);
  if (CH(before.t) !== st.c || !st.stations[before.t]) { leaveStage(); startStage({}); return; }
  const q = st.stations[before.t];
  if (st.open !== before.t) { openStation(before.t); if (!inStation(q)) toStation(before.t); }
  if (a.id === 'listen') return;
  if (a.id === 'hint') { sfx('power'); card(); return; }
  if (q.wave) { waveStep(q, a, before, res); return; }
  if (q.soccer) { soccerStep(q, a, before, res); return; }
  if (q.room) { roomStep(q, a, before, res); return; }
  if (!res) {
    if (a.id.startsWith('take-')) { sfx('plank'); H.throwT = 0.25; }
    else if (a.id === 'put') { sfx(q.mon ? 'gulp' : 'plank'); H.throwT = 0.3; if (q.mon) { q.mon.fat = 0.2; q.mon.open = 1; wait(0.35).then(() => { q.mon.open = 0; }); } }
    else if (a.id.startsWith('hit-')) { sfx('crate'); shake(0.2); const o = q.items?.[Number(a.id.slice(4))]; if (o) parts.burst(o.p.x, o.p.y + 0.8, o.p.z, BC, 12, { up: 5 }); }
    else sfx('plank');
    sync(q); card(); return;
  }
  const finished = s.done || skey() !== before.t;
  if (res.ok) sfx('yes', H.combo); else { H.combo = 0; ui.combo(0); }
  if (a.id === 'check') q.leverProp?.pull();
  if (!res.ok) return wrong(q, before, res);
  if (res.final) { H.combo++; H.wild = Math.min(1, H.wild + 0.34); ui.combo(H.combo); }
  dropGems(H.pos.x, H.pos.y, H.pos.z - 1.5, res.final ? 4 : 2);
  if (finished) return finishStation(q, before);
  if (q.kind === 'stones') { stoneRight(q, before); if (res.final) q.again?.(); }
  else { clearBoxes(q); parts.burst(q.x, q.y + 2, q.target.z + 0.5, BC, 24, { up: 7, speed: 4 }); if (res.final) sfx('chest'); sync(q); }
  card();
}
function clearBoxes(q) { for (const b of q.boxes || []) unbox(b); q.boxes = []; }
/** Yanlış: dünya neyin ters gittiğini gösterir, kart bir cümleyle söyler; hiçbir şey kaybolmaz. */
function wrong(q, before, res) {
  sfx('wob'); card();
  if (q.kind === 'stones') {
    const o = q.rows[before.step]?.[res.chosen]; if (o) o.b.fall = 0.5; st.hold = G.t + 1.6; G.noFallCost = true;
    wait(0.5).then(() => { const p = q.spawn; H.pos.copy(p); H.safe.copy(p); H.vx = H.vy = H.vz = 0; G.snapSoft = 1; ring(p.x, p.y + 0.1, p.z, 1.6, '#ffe066', 0.5); });
    wait(2.2).then(() => { G.noFallCost = false; if (o && q.rows.length) { o.b.fall = 0; o.b.off = false; } });
    return;
  }
  const sp = R.stepOf(K.S);
  if (sp.way === 'jump') { const b = q.boxes?.find((x) => x.pad === res.chosen), o = q.items[res.chosen]; if (o) tw(0.5, (k) => { o.g.position.y = q.y - k * 0.5; }).then(() => wait(0.9)).then(() => tw(0.3, (k) => { o.g.position.y = q.y - 0.5 + k * 0.5; })); if (b) { const p = q.spawn; H.pos.copy(p); H.safe.copy(p); H.vx = H.vy = H.vz = 0; G.snapSoft = 1; } return; }
  if (sp.way === 'lever') { const o = q.items[res.chosen]; o?.g.lever?.pull(); return; }
  if (sp.way === 'smash') { shake(0.3); wait(0.2).then(() => sync(q)); return; }
  if (q.g) {
    clearDyn(q); laid(q, sp, res.chosen, true, true); st.hold = G.t + 2.6;
    if (res.value > sp.want) { const m = q.dyn[q.dyn.length - 1]; wait(0.9).then(() => { if (!m?.parent) return; sfx('wob'); const y = m.position.y; tw(0.3, (k) => { m.rotation.x = -k * 0.35; }).then(() => tw(0.8, (k) => { m.rotation.x = -0.35 - k * 2; m.position.y = y - k * k * 14; })); }); }
    wait(2.4).then(() => { if (st && cur_() === q) { q.had = 0; sync(q); } }); return;
  }
  if (q.mon) { q.mon.open = 1; sfx('spit'); pop3('PTÜÜ!', q.x + 2, q.y + 2.6, q.target.z + 0.6, { h: 0.85, color: '#ffb3c7' }); wait(0.7).then(() => { q.mon.open = 0; }); }
  if (q.prop?.userData.beam) { const d = res.value > sp.want ? -0.16 : 0.16; tw(0.4, (k) => { q.prop.userData.beam.rotation.z = d * k; }).then(() => wait(0.9)).then(() => tw(0.4, (k) => { q.prop.userData.beam.rotation.z = d * (1 - k); })); }
  if (q.kind === 'cannon') { const d = (res.value - sp.want) / sp.want * 6, c = bx3(0.6, 0.6, 0.6, '#1c2340', { r: 0.3 }); G.scene.add(c); tw(0.7, (k) => c.position.set(q.x, q.y + 1 + Math.sin(k * Math.PI) * 3, q.target.z - 1.2 - k * clamp(5 + d, 1.5, 11))).then(() => { parts.burst(c.position.x, q.y + 0.5, c.position.z, ['#fff', '#bfe6ff'], 24, { up: 6 }); drop(c); }); }
  for (let i = 0; i < res.chosen.length && i < 8; i++) parts.burst(q.x, q.y + 1.5, q.target.z + 1, BC[i % 6], 6, { up: 6, speed: 4 });
  sync(q);
  put_(q, label(C.show(sp, res.value), 1, { color: '#ff8a8a' }), new V3(q.x, q.y + 2.4, q.target.z + 1.6));
}
function stoneRight(q, before) { const o = q.rows[before.step]?.[K.S.result.chosen]; if (!o) return; H.safe.set((o.b.x0 + o.b.x1) / 2, q.y, q.zOf(before.step)); parts.burst(H.pos.x, q.y + 1.3, q.zOf(before.step), ['#a8f56a', '#fff'], 18, { glow: 1 }); for (const x of q.rows[before.step]) if (x !== o) { x.b.fall = 0.6; x.b.home.y -= 60; } st.hold = G.t + 0.7; if (!K.S.result.final) return; q.again = () => { st.hold = G.t + 2; wait(1.2).then(() => { const p = q.spawn; H.pos.copy(p); H.safe.copy(p); H.vx = H.vy = H.vz = 0; G.snapSoft = 1; q.build(); card(); }); }; }

function finishStation(q, before) {
  clearDyn(q); if (q.leverProp) drop(q.leverProp); if (q.halo) q.halo.visible = q.halo2.visible = false; q.done = true; st.open = null; G.focus = null; G.zoom = 1;
  if (q.g) { unbox(q.wall); fillBridge(q); }
  else if (q.kind === 'stones') { q.clear(); unbox(q.wall); stonesDone(q); }
  else if (q.mon) { const m = q.mon; m.snap = 1; m.pose = { sx: 0.85, sy: 1.25, lean: 0.3 }; burpFx(q.x, q.y, q.target.z, 1.8); wait(0.45).then(() => { m.gone = true; tw(0.4, (k) => { m.f.scale.setScalar(Math.max(0.01, 1 - k)); m.f.rotation.y = k * 6; }, E.in).then(() => drop(m.f)); unbox(q.blk); for (let i = 0; i < 4; i++) freeCritter(q.x + (i - 1.5) * 1.3, q.y, q.target.z + 1.5, q.r); }); }
  else if (q.prop?.userData.door) tw(0.8, (k) => { q.prop.userData.door.position.y = 1.3 + k * 2.8; });
  const cx = q.g ? q.g.lane : q.r.cx, cz = q.g ? q.g.za - q.g.len / 2 : q.r.cz;
  sfx('chest'); splat(cx, cz, 11, 1.4); parts.burst(q.x, q.y + 2, q.target.z, BC, 34, { up: 8, speed: 5 }); dropGems(q.x, q.y, q.target.z + 2, 8); party(); heal(1); prog();
  ui.banner(q.g ? 'KÖPRÜ KURULDU!' : 'GÖREV TAMAM!', '', 1400, 'green');
  if (K.S.done) { card(); return; }
  startFree(q);
}

// ---------- görev sonrası serbest oyun (en çok 10 dakika; çocuk istediğinde çıkar) ----------
function startFree(q) {
  const r = q.g ? G.S.R[st.L.at[q.t].room] : q.r;
  const pw_ = q.wave || q.soccer || q.room;
  st.free = { t: q.t, end: G.t + 600, r, minions: [] }; card();
  wait(1.4).then(() => {
    const f = st?.free; if (!f || f.t !== q.t) return;
    for (let k = 0; k < 3; k++) { const m = M.makeGulper({ col: foeCol(2 + k), size: 0.45, horn: 2, eyes: 1, lite: true }); m.position.set(r.cx, r.y, r.cz); G.scene.add(m); f.minions.push({ m, a: k * 2.1 + 0.6, atk: 5 + k * 3 }); }
    for (let k = 0; k < 4; k++) addCrate(Math.round(r.cx + (k - 1.5) * 2.4), r.y, Math.round(r.cz + (k % 2 ? 2.5 : -0.5)), k === 3);
    for (let k = 0; k < 6; k++) putGem(r.cx + Math.cos(k) * 3, r.y + 0.7, r.cz + Math.sin(k) * 2.4);
    putGem(r.cx, r.y + 0.8, r.cz + 3, 'heart');
    const nx = document.getElementById('next'); nx.dataset.first ||= nx.innerHTML; nx.innerHTML = K.S.done ? 'Oyun listesi' : nx.dataset.first; nx.hidden = false;
    if (pw_) powerCards();
  });
}
function freeUpdate(dt) {
  const f = st.free; if (!f) return; const r = f.r, y = r.y, over = G.t > f.end;
  for (const o of f.minions) {
    if (!o.m) continue; o.a += dt * 0.35; const mx = r.cx + Math.cos(o.a) * r.rx * 0.6, mz = r.cz + Math.sin(o.a) * r.rz * 0.48 + 0.6; o.m.position.set(mx, y + Math.abs(Math.sin(G.t * 5 + o.a)) * 0.35, mz); o.m.rotation.y = Math.atan2(H.pos.x - mx, H.pos.z - mz); M.animGulper(o.m, G.t, { moving: true, look: { x: 0, y: 0 } });
    if (H.spin > 0 && Math.hypot(H.pos.x - mx, H.pos.z - mz) < 2) { sfx('bonk'); shake(0.2); pop3('PAT!', mx, y + 1.8, mz, { color: '#ffe066' }); parts.burst(mx, y + 0.6, mz, foeCol(2), 16, { up: 5 }); dropGems(mx, y, mz, 3); drop(o.m); o.m = null; continue; }
    o.atk -= dt; if (!over && o.atk < 0 && Math.hypot(H.pos.x - mx, H.pos.z - mz) < 9) { o.atk = 8 + rnd(5); shoot(mx, y + 1, mz, H.pos.x, H.pos.y, H.pos.z, {}); }
  }
  if (over && !f.told) { f.told = true; ui.bubble('Haydi sıradaki göreve!', 5000); for (const o of f.minions) { drop(o.m); o.m = null; } }
  // sıradaki durağa yürümek de serbest oyundan çıkarır
  const t = skey(); if (CH(t) === st.c && t !== f.t) { const n = st.stations[t]; if (n && n.r !== r && inStation(n)) endFree(false); }
}
export function endFree(go) {
  const f = st?.free; if (!f) return; st.free = null; for (const o of f.minions) drop(o.m); document.getElementById('next').hidden = true; document.getElementById('powers').hidden = true;
  if (!go) { card(); return; }
  const t = skey(); if (CH(t) !== st.c) { leaveStage(); startStage({ walk: true }); return; }
  toStation(t); openStation(t); card();
}

// ---------- kart: tek kısa cümle + ipucu ----------
let lastAct = null;
export function noteAct(id) { lastAct = id; if (st) st.note = null; }
function sentence() {
  const s = K.S, sp = R.stepOf(s);
  if (s.say?.text) return { text: s.say.text, tone: s.say.tone };
  if (s.hold !== null && sp.way === 'carry') return { text: `Elinde ${sp.items[s.hold].label}. ${NAMES[sp.target] || 'hedefe'} götür.`.replace(/\. (\p{L})/u, (m, c) => `. ${c.toLocaleUpperCase('tr')}`), tone: 'info', did: true };
  if (lastAct === 'put') return { text: 'Koydun. Bitince kolu çek.', tone: 'info', did: true };
  if (lastAct === 'back' || lastAct === 'drop') return { text: 'Geri aldın.', tone: 'info', did: true };
  if (lastAct?.startsWith('hit-')) return { text: s.bag.length ? 'Kırdıkların açık. Bitince kolu çek.' : sp.ask, tone: 'info', did: true };
  return { text: sp.ask, tone: 'info' };
}
/** Kaynaktaki büyük soru kartı: sorunun kendisi büyük, altında kısa satır, sesli oku solda, ampul sağda, altında bloklar ya da kalaslar. */
// ---------- kart durumu: "şu an neredeyim" resimli toplam olarak ----------
/** 60'a, 84'e: sayıdan sonra yönelme eki. */
const DAT = (n) => (n % 10 ? ['e', 'ye', 'e', 'e', 'e', 'ya', 'ye', 'e', 'a'][(n % 10) - 1] : n % 100 ? ['a', 'ye', 'a', 'a', 'ye', 'a', 'e', 'e', 'a'][((n % 100) / 10) - 1] : 'e');
const sumText = (sp, bag) => `${bag.map((i) => sp.items[i].label).join(' × ')}${bag.length ? ' × ' : ''}? = ${sp.want}`;
// Durum satırı başlıktaki birimle yazılır (başlıkta ilk geçen birim metre ise metre).
const inUnit = (v, sp) => C.len(v, sp.unit || 'cm');
function stateRow(q, sp) {
  const s = K.S, lv = level();
  if (q.soccer) return `<div class="state dots" aria-label="${s.step} gol">${s.item.map((_, i) => `<i class="${i < s.step ? 'on' : i === s.step ? 'now' : ''}">⚽</i>`).join('')}<span>${s.step + 1}. şut / ${s.item.length}</span></div>`;
  if (q.g) {
    const v = C.value(sp, s.bag), open = lv.phase !== 'guided';
    return `<div class="state"><div class="bar"><i style="width:${Math.min(100, (v / sp.want) * 100).toFixed(1)}%"></i></div><span>Senin koyduğun: ${inUnit(v, sp)}</span><span>Boş kalan: ${open ? '?' : inUnit(Math.max(0, sp.want - v), sp)}</span></div>`;
  }
  if (sp.product) {
    const d = st.demo && G.t < st.demo.until ? st.demo : null;
    if (d) return `<div class="state sum"><b>${esc(d.text)}</b><span>Yardımcın Dot gösteriyor, izle.</span></div>`;
    const v = C.value2(sp, s.bag), next = lv.phase === 'guided' && s.bag.length ? `<span>${sumText(sp, s.bag).split(' × ?')[0]} = ${v}. ${sp.want}’${DAT(sp.want)} ulaşmak için devam et.</span>` : '';
    return `<div class="state sum"><b>${esc(sumText(sp, s.bag))}</b>${next}</div>`;
  }
  if (s.item.length > 1 || lv.stop || lv.wave) return `<div class="state dots">${s.item.map((_, i) => `<i class="${i < s.step ? 'on' : i === s.step ? 'now' : ''}">●</i>`).join('')}<span>${s.step + 1}. ${lv.stop === 'P' ? 'aşama' : 'soru'} / ${s.item.length}</span></div>`;
  return '';
}
/** Küçük adım: asıl soru bekler, çocuk tek parçayı çözer. */
function miniCard(m) {
  const say_ = K.S.say, conf = lastAct && lastAct !== 'listen' ? ` data-ga-confirmed="${lastAct}"` : '';
  return `<div class="head"><button class="say" data-ga-action="listen" aria-label="Sesli oku">${I.say}</button><div class="mid"><b><i>Küçük adım</i> ${esc(m.ask)}</b><p class="${say_?.tone || 'info'}" data-ga-goal${conf}>${esc(say_?.tone === 'warn' ? say_.text : 'Önce bunu çöz, sonra asıl soruya döneceğiz.')}</p></div></div><p class="grab">Başının üstündeki sayılardan doğru olana dokun.</p>`;
}
function bigCard(q, sp) {
  const s = K.S, say_ = s.say, hint = R.actions(s).some((a) => a.id === 'hint'), flash = st.flash && G.t < st.flash.until;
  const big = q.g ? `Köprü ${sp.head.replace(/ m$/, ' metre').replace(/ cm$/, ' santimetre')} olacak` : sp.big;
  const sub_ = st.note && G.t < st.note.until ? st.note.text : say_?.text && say_.tone !== 'ok' ? say_.text : q.g ? 'Tahtaları seç, boşluğu tam kapat.' : sp.ask;
  const expl = sp.expl && (R.modeled(s) || s.hint > 0 || (level().wave && level().phase === 'guided')) ? `<small class="expl">${esc(sp.expl)}</small>` : '';
  let row = '';
  const demo = st.demo && G.t < st.demo.until;
  if (q.soccer) row = '<p class="grab">Doğru cevabın yazdığı kaleye şut at.</p>';
  else   if (q.g) {
    const max = Math.max(...sp.items.map((i) => i.v)), legal = new Set(R.actions(s).map((a) => a.id)), good = R.modeled(s) ? R.goodActions(s) : new Set();
    row = '<p class="grab">Boşluğun yanındaki tahtalara dokun.</p>';
  } else if (q.room) {
    if (q.kind === 'V') row = `<div class="state sum"><span class="typed">${esc(s.bag.join('') || '?')}</span></div><p class="grab">Kasanın üstündeki tuşlara dokun.</p>`;
    else if (q.kind === 'N') { const t = C.towerBar(sp, s.bag, level().phase === 'guided'); row = `<div class="state tower"><div class="bar"><i style="width:${t.pct.toFixed(1)}%"></i></div><span>${t.now}</span><span>${t.left}</span></div><p class="grab">Kulenin yanındaki bloklara dokun.</p>`; }
    else row = `<p class="grab">${q.attacking ? (K.S.step === 2 ? 'Gökten taş yağıyor: kaç!' : 'Burpo yer dalgası yapıyor: zıpla!') : HOW[q.kind]}</p>`;
  } else if (!R.independent(s)) {
    row = `<p class="grab"${s.hold !== null ? ' data-ga-goal' : ''}>${s.hold !== null ? 'Küpü canavara götür!' : 'Doğru küpü al, canavara götür!'}</p>`;
  } else row = `<p class="grab"${s.hold !== null ? ' data-ga-goal' : ''}>${s.hold !== null ? 'Küpü canavara götür!' : 'Doğru küpü al, canavara götür!'}</p>`;
  const conf = lastAct && lastAct !== 'listen' ? ` data-ga-confirmed="${lastAct}"` : '';
  if (sp.stones) row = stones(sp.stones) + row;
  return `<div class="head"><button class="say" data-ga-action="listen" aria-label="Sesli oku">${I.say}</button><div class="mid">${flash ? `<b class="done">${esc(st.flash.text)}</b>` : `<b>${R.modeled(s) ? '<i>Örnek</i> ' : ''}${esc(big)}</b>`}<p class="${say_?.tone || 'info'}" data-ga-goal${conf}>${esc(flash ? (R.level(s).wave ? 'Harika! Sıradaki canavar.' : 'Harika!') : sub_)}</p>${expl}${s.why ? `<small class="why">${esc(s.why)}</small>` : ''}${stateRow(q, sp)}</div>${hint ? `<button class="bulbx" data-ga-action="hint" aria-label="İpucu">${I.bulb}</button>` : '<span></span>'}</div>${row}`;
}
/** Kart ile yöntem tahtası aynı anda yazılır: bir kare bile eski sorunun tahtası kalmaz. */
export function card() { drawCard(); if (K) methodBoard(); }
function drawCard() {
  if (!K) return; const e = document.getElementById('ask'); if (st) st.board = null; // tahta yalnız kartta duran sorunun yöntemini gösterir
  const s = K.S; if (s.done || !st || st.free || (st.cine && st.open !== 'W')) { ui.ask(null); return; }
  const far = st.open !== skey();
  if (!far) { const sp = R.stepOf(s), q = st.stations[skey()]; st.last = sp; if (q.praise) { ui.ask(`<div class="head"><div class="mid"><b class="done">Harika!</b><p class="ok" data-ga-goal${lastAct ? ` data-ga-confirmed="${lastAct}"` : ''}>Sıradaki soru geliyor.</p></div></div>`); e.dataset.tone = 'ok'; e.classList.add('big'); return; } if (s.mini) { ui.ask(miniCard(s.mini)); e.dataset.tone = s.say?.tone || 'info'; e.classList.add('big'); return; } if (q.wave || q.g || q.soccer || q.room) { if (!(st.flash && G.t < st.flash.until) && (R.modeled(s) || s.wrong >= 1)) st.board = C.method(sp); ui.ask(bigCard(q, sp)); e.dataset.tone = s.say?.tone || 'info'; e.classList.add('big'); return; } }
  e.classList.remove('big');
  const m = far ? { text: 'Sıradaki durağa yürü.', tone: 'info' } : sentence();
  const hint = R.actions(s).some((a) => a.id === 'hint');
  ui.ask(`<button class="say" data-ga-action="listen" aria-label="Sesli oku">${I.say}</button><p class="${m.tone || 'info'}" data-ga-goal${m.did && lastAct ? ` data-ga-confirmed="${lastAct}"` : ''}>${R.modeled(s) && !m.did ? '<i>Örnek</i> ' : ''}${esc(m.text)}</p>${hint ? `<button class="bulbx" data-ga-action="hint" aria-label="İpucu">${I.bulb}</button>` : ''}`);
  e.dataset.tone = m.tone || 'info';
}
export function press(id) {
  if (!st || G.paused || G.t < (st.tap || 0)) return; st.tap = G.t + 0.15;
  if (id === 'listen') { G.forceSay?.(); speak([...document.querySelectorAll('#ask .mid b, #ask .mid p, #ask .grab, #method li')].map((e) => e.textContent).join('. ') || sentence().text); return; }
  if (cur_()?.praise) return;
  if (reachFor(id)) return;
  if (id.startsWith('take-') && (st.stations[skey()]?.g || st.stations[skey()]?.kind === 'N')) { act(id); act('put'); return; }
  act(id);
}
export function next() { if (!st || G.paused) return; if (K.S.done) { G.onStageDone?.(true); return; } if (CH(skey()) !== st.c) { endFree(true); return; } endFree(false); say('Köprüden yürü, sıradaki durağa git.'); ui.bubble('Köprüden yürü, sıradaki durağa git.', 3000); }
/** Bitmiş dünyada serbest gezinti: düğme küçük oyun listesini geri getirir. */
export function roam() { if (!st) return; G.canMove = true; const q = st.stations.P || st.stations[tasksOf(st.c)[0]]; startFree(q); }
export function refresh() { card(); }

export function powerCards() {
  if (G.mode !== 'stage' || !st) return;
  const s = cur(), ids = shuffle(Math.random, Object.keys(POWERS).filter((k) => k === 'heart' || (s.pw[k] || 0) < 3)).slice(0, 3), box = document.getElementById('powers');
  sfx('power'); box.hidden = false;
  box.innerHTML = `<h2>Bir güç seç!</h2><div>${ids.map((k) => { const [n, d, ic, c] = POWERS[k], lv = k === 'heart' ? 0 : (s.pw[k] || 0); return `<button class="pw" data-k="${k}"><i style="background:${c}">${I[ic]}</i><b>${n}</b><small>${d[Math.min(lv, d.length - 1)]}</small></button>`; }).join('')}</div>`;
  const shut = () => { box.hidden = true; box.innerHTML = ''; };
  for (const b of box.querySelectorAll('.pw')) tapOn(b, () => { const k = b.dataset.k; G.pw[k] = (G.pw[k] || 0) + 1; if (k === 'heart') { H.max++; H.hp = H.max; ui.hearts(H.hp, H.max); } shut(); sfx('power'); ui.toast(POWERS[k][0].toLocaleUpperCase('tr'), 'warn'); saveNow(); });
  wait(9).then(shut);
}

G.onGem = (o) => { const s = cur(); if (o.kind === 'heart') { heal(1); return; } s.gems += 1; G.gemK = G.t - (G.gemT || 0) < 0.6 ? (G.gemK || 0) + 1 : 0; G.gemT = G.t; sfx('gem', G.gemK); ui.gems(s.gems); parts.burst(H.pos.x, H.pos.y + 1, H.pos.z, '#8ff0ff', 3, { glow: 1, speed: 2, up: 3, size: 0.1 }); };

G.onSmash = (R_) => {
  if (!st) return; for (const c of [...st.crates]) if (Math.hypot(c.x - H.pos.x, c.z - H.pos.z) < R_ + 0.3 && Math.abs(c.y - H.pos.y) < 1.8) breakCrate(c);
  G.kick?.(R_);
  const q = cur_(); if (!q || st.open !== q.t || q.kind === 'stones' || !q.built || st.cine || G.t < (st.tap || 0)) return;
  if (q.room && 'MCP'.includes(q.kind) && !q.wait) { const t = nearest(q.items, 2.7); if (t) press(`pick-${t.i}`); return; }
  const sp = R.stepOf(K.S); if (sp.way !== 'smash' && sp.way !== 'lever' && sp.way !== 'carry') return;
  if (sp.way !== 'lever' && K.S.bag.length && K.S.hold === null && near2(q.lever, 2.4)) { press('check'); return; }
  if (sp.way === 'carry') return;
  const o = nearest(q.items, 2.1); if (o) press(`${sp.way === 'smash' ? 'hit' : 'pick'}-${o.i}`);
};
G.onFall = () => { if (!st) return; const z = H.pos.z; let best = null, bd = 14; for (const g of G.S.G) { if (g.kind !== 'jump') continue; const d = Math.abs(z - (g.za + g.zb) / 2); if (d < bd) { bd = d; best = g; } } if (best) { best.slips = (best.slips || 0) + 1; if (best.slips >= 3) best.save?.(); } };

async function finish(q) { ui.ask(null); ui.combo(0); G.canMove = false; H.cheer = 999; H.face = 1e9; U.uSea.value = 1; sfx('win'); splat(q.cx, q.cz, 40, 2); for (const k of [-1, 1]) parts.burst(q.cx + k * 2.6, q.y + 1.5, q.cz - 1.6, BC, 30, { up: 9, speed: 5, glow: 1 }); ui.banner('ADA KURTULDU!', '', 1600, 'gold'); const run = G.run; await wait(2.2); if (run === G.run) G.onStageDone?.(st); }

// ---------- sahnedeki cevaplar: her seçenek, dünyadaki yerinin üstünde bir dokunma alanı ----------
function spotList(q) {
  const s = K.S, sp = R.stepOf(s), legal = new Set(R.actions(s).map((a) => a.id)), out = [];
  const add = (id, at, o = {}) => { const on = legal.has(id); if (on || o.keep) out.push({ id, at, on, w: 64, h: 64, dx: 0, dy: 0, cls: 'thing', text: '', aria: '', ring: R.look(s, id).ring, ...o }); };
  const up = (p, h) => new V3(p.x, p.y + h, p.z);
  if (q.soccer) { if (!q.wait) for (const n of q.nets) if (!n.no) add(`pick-${n.i}`, new V3(n.x, q.y + 1.5, q.gz), { w: 100, h: 130, aria: `${sp.items[n.i].label} yazılı kaleye şut at` }); return out; }
  if (q.g) {
    const max = Math.max(...sp.items.map((i) => i.v)), at = new V3(q.g.lane, q.y + 0.6, q.g.za - q.g.len / 2), n = s.order.length;
    s.order.forEach((i, k) => add(`take-${i}`, at, { cls: 'pl', w: Math.max(56, (sp.items[i].v / max) * 170), h: 50, dx: -360 + (k % 2) * 180, dy: (Math.floor(k / 2) - (Math.ceil(n / 2) - 1) / 2) * 56, text: sp.items[i].label, color: BC[k % 6], wide: sp.items[i].v / max, aria: `${sp.items[i].label} tahtasını koy`, keep: true }));
    add('back', at, { cls: 'undo', w: 110, h: 48, dx: 240, text: 'Geri al', aria: 'Son tahtayı geri al' });
    return out;
  }
  if (q.room) {
    if (q.wait) return out;
    if (q.kind === 'V') {
      const at = new V3(q.x, q.y + 2.1, q.r.cz - 3.7);
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 'back', 'check'].forEach((d, k) => { const id = typeof d === 'number' ? `dig-${d}` : d; add(id, at, { cls: `num b${k % 4}`, w: 66, h: 56, dx: ((k % 4) - 1.5) * 72, dy: (Math.floor(k / 4) - 1) * 62, text: d === 'back' ? 'Sil' : d === 'check' ? 'Aç' : String(d), aria: d === 'back' ? 'Son rakamı sil' : d === 'check' ? 'Kasayı aç' : `${d} tuşu`, keep: true }); });
      return out;
    }
    if (q.kind === 'N') {
      const at = new V3(q.x + 3.4, q.y + 2, q.target.z), n = s.order.length, cols = n > 4 ? 2 : 1, rows = Math.ceil(n / cols);
      s.order.forEach((i, k) => add(`take-${i}`, at, { cls: `num b${k % 4}`, w: 132, h: 54, dx: (k % cols) * 140, dy: (Math.floor(k / cols) - (rows - 1) / 2) * 60, text: sp.items[i].label, aria: `${sp.items[i].label} bloğunu koy`, keep: true }));
      add('back', at, { cls: 'undo', w: 106, h: 48, dx: -126, text: 'Geri al', aria: 'Son bloğu geri al' });
      add('check', at, { cls: 'done', w: 132, h: 56, dx: -140, dy: 64, text: 'Kule tamam', aria: 'Kulem tamam, ölç' });
      return out;
    }
    for (const o of q.items) add(`pick-${o.i}`, up(o.p, 1.2), { w: 92, h: 120, aria: `${sp.items[o.i].label} yazılı ${q.kind === 'M' ? 'TNT’yi patlat' : q.kind === 'C' ? 'sandığı aç' : q.kind === 'S' ? 'taşa atla' : 'küpü ver'}` });
    return out;
  }
  if (!q.wave) return out;
  const demo = st.demo && G.t < st.demo.until, m = q.mons.get(s.li);
  if (!demo) for (const a of R.actions(s).filter((x) => x.type === 'meet')) { const o = q.mons.get(Number(a.id.slice(5))); if (o) add(a.id, up(o.p, 1.7), { w: 110, h: 84, aria: 'Bu canavarı seç' }); }
  if (demo) return out;
  for (const o of q.items) if (!o.gone) add(`take-${o.i}`, up(o.p, 0.65), { w: 62, h: 74, aria: `${sp.items[o.i].label} küpünü al` });
  // yanlış küpü aldıysa başka küpe dokunup değiştirir; ayrı bir bırak kutusu küplerin üstünü örtüyordu
  if (m && s.hold !== null) add('put', up(m.p, 1.5), { w: 130, h: 130, aria: 'Küpü canavara ver' });
  return out;
}
let spotKey = '', camAt = {}, firstSpots = 0; // açılışta yanlış basılacak eski bir düğme yoktur: ilk saniyelerde bekletme olmaz
const stillAt = new Map();
/** Küçük adımın cevapları da dünyada durur: çocuğun başının üstünde üç sayı bloğu. */
function miniSpots() { const at = new V3(H.pos.x, H.pos.y + 2.4, H.pos.z); return K.S.mini.options.map((text, i) => ({ id: `mini-${i}`, at, on: true, w: 104, h: 66, dx: (i - 1) * 122, dy: 0, cls: `num b${i}`, text, aria: `Küçük adımın cevabı: ${text}` })); }
function spotsUpdate() {
  const box_ = document.getElementById('spots'), q = cur_();
  const list = q && st.open === q.t && q.built && (!st.cine || q.wave) && !G.paused && !K.S.done && !q.praise ? (K.S.mini ? miniSpots() : spotList(q)) : [];
  const key = list.map((o) => `${o.id}|${o.cls}|${o.text}|${o.on}|${o.ring}|${Math.round(o.w)}`).join(';');
  if (key !== spotKey) {
    spotKey = key;
    box_.innerHTML = list.map((o) => `<button class="spot ${o.cls} ${o.ring ? 'show' : ''}" style="width:${Math.round(o.w)}px;height:${o.h}px${o.color ? `;--c:${o.color};--w:${o.wide.toFixed(3)}` : ''}" ${o.on ? `data-ga-action="${o.id}"` : 'disabled'} aria-label="${esc(o.aria)}">${o.text ? `<b>${esc(o.text)}</b>` : ''}${o.ring ? `<i class="cue" data-ga-first-cue="${o.id}">▼</i>` : ''}</button>`).join('');
  }
  if (!list.length) return;
  const ask = document.getElementById('ask'), floor = ask.hidden ? innerHeight : ask.getBoundingClientRect().top;
  // bir grup (tuş takımı, bloklar) ekrandan ve soru kartından taşmasın diye birlikte kaydırılır
  const at = list.map((o) => { const p = toScreen(o.at); return { x: p.x + o.dx, y: p.y + o.dy, o, k: `${o.at.x},${o.at.z}` }; });
  const shift = {};
  for (const p of at) { const g = (shift[p.k] ||= { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }); g.x0 = Math.min(g.x0, p.x - p.o.w / 2); g.x1 = Math.max(g.x1, p.x + p.o.w / 2); g.y0 = Math.min(g.y0, p.y - p.o.h / 2); g.y1 = Math.max(g.y1, p.y + p.o.h / 2); }
  const board = document.getElementById('method'), left = board.hidden ? 8 : board.getBoundingClientRect().right + 6;
  const move = (lo, hi, min, max) => (hi > max ? Math.max(min - lo, max - hi) : lo < min ? min - lo : 0);
  const placed = at.map((p) => { const g = shift[p.k]; return { x: p.x + move(g.x0, g.x1, left, innerWidth - 8), y: p.y + move(g.y0, g.y1, 92, floor - 6), o: p.o }; });
  // canavarın (verme ve karşılama) dokunma alanı küplerinkine binmez: küpün üstüne çekilir
  for (const m of placed) if (m.o.id === 'put' || m.o.id.startsWith('meet-')) for (const t of placed) if (t.o.id.startsWith('take-') && Math.abs(m.x - t.x) < (m.o.w + t.o.w) / 2 && Math.abs(m.y - t.y) < (m.o.h + t.o.h) / 2) m.y = t.y - (m.o.h + t.o.h) / 2 - 2;
  // kayan düğmeye dokunma sayılmaz: düğme yerinde tutulur; yeri (ya da kamera) değiştiyse kısa süre dokunulmaz, komşuya basılmaz
  const now = performance.now(), cam = G.view.cam.position; firstSpots ||= now; if (!camAt.p) camAt = { p: cam.clone(), t: -1e9 }; else if (camAt.p.distanceTo(cam) > 0.12) camAt = { p: cam.clone(), t: now };
  placed.forEach((p, i) => { const e = box_.children[i]; let r = stillAt.get(p.o.id); if (!r || Math.abs(p.x - r.x) > 6 || Math.abs(p.y - r.y) > 6) stillAt.set(p.o.id, r = { x: p.x, y: p.y, t: r ? now : -1e9 });
    const dead = now - firstSpots > 1500 && !p.o.id.startsWith('meet-') && (now - camAt.t < 400 || (p.o.id !== 'put' && now - r.t < 400)); if (dead !== e.classList.contains('moving')) e.classList.toggle('moving', dead);
    const x = Math.round(r.x), y = Math.round(r.y); if (e.style.left !== `${x}px` || e.style.top !== `${y}px`) { e.style.left = `${x}px`; e.style.top = `${y}px`; } /* küçük kamera kıpırtısında düğme yerinde durur */ });
}

// ---------- gitmek gerek: uzaktaki şeye dokunmak yalnız oraya koşturur; iş yanında yapılır ----------
const gap = (p) => Math.hypot(H.pos.x - p.x, H.pos.z - p.z);
function runTo(x, z, r, hop) { st.goTo = { x, z, r, hop, until: G.t + 9 }; }
function note(id, text) { lastAct = id; st.note = { text, until: G.t + 2.2 }; card(); }
/** Dokunulan şey uzaksa oraya koşulur ve false döner. */
/** Koşu bitince istenen iş kendiliğinden yapılır: ikinci dokunuş gerekmez. */
function arrive(g) { st.goTo = null; G.move.x = G.move.z = 0; if (g.then && R.actions(K.S).some((a) => a.id === g.then)) act(g.then); }
function near(id, p, reach, stand, text = 'Oraya koşuyorsun. Yanına varınca yine dokun.') {
  if (gap(p) <= reach) return true;
  // kendiliğinden koşu boşluk atlayamaz: arada boşluk varsa çocuk kendisi yürüyüp zıplar
  const lo = Math.min(H.pos.z, stand.z), hi = Math.max(H.pos.z, stand.z);
  if (G.S.G.some((g) => g.kind === 'jump' && g.zb > lo && g.za < hi)) { note(id, 'Arada boşluk var: çubukla yürü ve zıpla.'); return false; }
  runTo(stand.x, stand.z, 0.5); note(id, text); return false;
}
function goUpdate() {
  const g = st.goTo; if (!g) return;
  if (G.stick || Object.values(G.keys || {}).some(Boolean) || !G.canMove || G.t > g.until) { st.goTo = null; return; }
  if (g.m) { g.x = g.m.p.x; g.z = g.m.p.z + 3.2; if (gap(g.m.p) <= 3.8) return arrive(g); } // canavar kımıldıyorsa hedef de kımıldar
  const dx = g.x - H.pos.x, dz = g.z - H.pos.z, d = Math.hypot(dx, dz);
  if (d <= g.r) return arrive(g);
  // bir şeye takıldıysa: önce zıpla, yine ilerlemiyorsa bırak (çocuk yeniden dokunur ya da kendisi yürür)
  if (g.best == null || d < g.best - 0.15) { g.best = d; g.since = G.t; g.hopped = false; } else if (G.t - g.since > 0.45 && !g.hopped) { g.hopped = true; H.buf = 0.2; } else if (G.t - g.since > 1.3) { st.goTo = null; G.move.x = G.move.z = 0; return; }
  G.move.x = dx / d; G.move.z = dz / d;
}
/** Sahnedeki düğmeye basıldı: önce yanında olmak gerekir. */
function reachFor(id) {
  const q = cur_(); if (!q || !q.built) return false;
  const s = K.S, sp = R.stepOf(s), k = id.split('-')[0], i = Number(id.split('-')[1]), at = (x, z) => ({ x, z });
  if (q.soccer && k === 'pick') {
    const n = q.nets.find((x) => x.i === i), b = q.ball; if (!n || !b || q.wait) return true;
    const dx = b.x - n.x, dz = b.z - q.gz, l = Math.hypot(dx, dz) || 1, stand = at(b.x + dx / l * 0.9, b.z + dz / l * 0.9);
    if (gap(b) > 1.7) { runTo(stand.x, stand.z, 0.35); note(id, 'Topun yanına koşuyorsun. Varınca kaleye yine dokun.'); return true; }
    H.yaw = Math.atan2(n.x - b.x, q.gz - b.z); const a = H.yaw; b.vx = Math.sin(a) * 15; b.vz = Math.cos(a) * 15; b.vy = 3.2; H.throwT = 0.3; sfx('smash'); shake(0.25); note(id, 'Şut!'); return true; // gol mü, kurtarış mı: dünya söyler
  }
  if (q.room && k === 'pick') {
    const o = q.items.find((x) => x.i === i); if (!o || q.wait) return false;
    if (q.kind === 'S') { if (!near(id, o.p, 3.4, at(o.p.x, o.p.z + 2.6), 'Taşın önüne koşuyorsun. Varınca yine dokun, zıpla.')) return true; runTo(o.p.x, o.p.z, 0.45); H.vy = 10.4; H.air = true; H.jumps = 1; H.on = null; sfx('jump'); note(id, 'Zıpla!'); return true; }
    return !near(id, o.p, 2.7, at(o.p.x, o.p.z + 1.8));
  }
  if (q.room && q.kind === 'V' && /^(dig|back|check)/.test(id)) return !near(id, at(q.x, q.r.cz - 3.7), 4.6, at(q.x, q.r.cz - 0.6), 'Kasaya koşuyorsun. Varınca tuşlara dokun.');
  if (q.kind === 'N' && /^(take|back|check)/.test(id)) return !near(id, at(q.x, q.target.z), 5.2, at(q.x + 1.6, q.target.z + 3.4), 'Kulenin yanına koşuyorsun. Varınca yine dokun.');
  if (q.g && /^(take|back)/.test(id)) return !near(id, at(q.g.lane, q.g.za), 6.5, at(q.g.lane, q.g.za + 1.6));
  if (q.wave) {
    const m = q.mons.get(s.li);
    if (k === 'take') { const o = q.items.find((x) => x.i === i); if (!o || near(id, o.p, 1.7, at(o.p.x, o.p.z + 0.9), 'Küpe koşuyorsun: varınca alınır.')) return false; if (st.goTo) st.goTo.then = id; return true; }
    if (k === 'put' && m && !near(id, m.p, 4.2, at(m.p.x, m.p.z + 3.2), 'Canavara götürüyorsun: varınca verilir.')) { if (st.goTo) Object.assign(st.goTo, { m, then: id }); return true; }
  }
  return false;
}
// ---------- baskı: çocuk hareket etmeye başlayınca dünya da kımıldar; düşünürken bekler ----------
function pressure(q, dt) {
  if (K.S.mini) return; // küçük adımda çocuk rahat düşünür
  const s = K.S;
  if (q.soccer && q.keeper && st.open === q.t && !q.done) {
    const key = `${s.li}-${s.rep}-${s.step}`; if (q.liveKey !== key) { q.liveKey = key; q.live = false; q.kp = 0; }
    if (H.speed > 0.25) q.live = true; if (q.live && !q.wait) q.kp += dt;
    const kx = q.x + Math.sin(q.kp * 1.5) * 5.4, kz = q.gz + 1.7, b = q.ball;
    q.keeper.position.set(kx, q.y + Math.abs(Math.sin(q.kp * 5)) * 0.2, kz); M.animGulper(q.keeper, G.t, { moving: q.live, look: { x: 0, y: 0 } });
    if (b && b.vz < -2 && Math.abs(b.z - kz) < 0.7 && Math.abs(b.x - kx) < 1.05 && b.y < 1.8) { b.vz = 7; b.vx = (b.x - kx) * 5; b.vy = 4; sfx('bonk'); shake(0.3); pop3('TUTTU!', kx, q.y + 2.6, kz, { h: 0.8, color: '#ffb3c7' }); note('keeper', 'Kaleci tuttu! Boş ana denk getir.'); }
  }
  if (q.wave && st.open === q.t && !st.cine) {
    const holding = s.hold !== null; st.holdAt = holding ? st.holdAt ?? G.t : null; const grace = holding && G.t - st.holdAt < 4;
    for (const m of q.mons.values()) {
      m.home ||= m.p.clone();
      if (holding) { const dx = H.pos.x - m.p.x, dz = H.pos.z - m.p.z, d = Math.hypot(dx, dz) || 1, v = (H.speed > 0.2 || m.chasing) && !(grace && d < 2.4) ? 0.75 : 0; if (v) m.chasing = true; m.p.x += dx / d * v * dt; m.p.z += dz / d * v * dt;
        if (d < 1.7 && !grace) { act('drop'); st.goTo = null; H.vz = 10; H.vy = 7; H.air = true; H.stun = 0.5; sfx('hurt'); shake(0.6); note('drop', 'Canavar çarptı, küp düştü! Yeniden al.'); m.chasing = false; m.p.copy(m.home); sync(q); }
      } else { m.chasing = false; m.p.lerp(m.home, Math.min(1, dt * 2)); }
      m.f.position.x = m.p.x; m.f.position.z = m.p.z; m.ring.position.set(m.p.x, m.p.y + 0.07, m.p.z); if (m.lb) m.lb.position.set(m.p.x, m.p.y + m.h, m.p.z);
      if (m.blk) { m.blk.x0 = m.p.x - 1.1; m.blk.x1 = m.p.x + 1.1; m.blk.z0 = m.p.z - 1; m.blk.z1 = m.p.z + 1; }
    }
  }
  if (q.kind === 'S' && q.room && st.open === q.t) {
    const pad = !H.air ? H.on?.pad : null;
    for (const o of q.items) { const b = q.boxes.find((x) => x.pad === o.i); if (!b || q.wait) continue; o.sink = clamp((o.sink || 0) + (pad === o.i ? dt : -dt), 0, 1.6); o.g.position.y = q.y - o.sink * 0.24; b.top = q.y + 0.42 - o.sink * 0.24; }
  }
}
// ---------- yöntem tahtası ----------
function picture(v) {
  if (!v) return '';
  const cell = (on) => `<i class="${on ? 'on' : ''}"></i>`;
  if (v.k === 'rows') return `<div class="rows" style="--c:${v.c}">${Array.from({ length: v.r * v.c }, () => cell(true)).join('')}</div>`;
  if (v.k === 'strips') return `<div class="strips">${Array.from({ length: v.strips }, () => `<span style="--c:${v.n}">${'<i></i>'.repeat(v.n)}</span>`).join('')}</div>`;
  if (v.k === 'pie') return `<div class="pies">${Array.from({ length: v.pies }, () => `<i style="--n:${v.n}"></i>`).join('')}</div>`;
  if (v.k === 'bar') { const n = v.of || 10, on = v.of ? v.part : v.part / 10; return `<div class="pbar" style="--c:${n}">${Array.from({ length: n }, (_, k) => `<i style="--f:${Math.round(clamp(on - k, 0, 1) * 100)}%"></i>`).join('')}</div>`; }
  if (v.k === 'scale') return `<div class="beam"><b>${esc(v.l)}</b><s>=</s><b>${esc(v.r)}</b></div>`;
  if (v.k === 'table') return `<table class="tbl"><tr><th>n</th>${v.row.map((_, i) => `<td>${i + 1}</td>`).join('')}</tr><tr><th>sayı</th>${v.row.map((x) => `<td>${x}</td>`).join('')}</tr></table>`;
  return '';
}
/** Örüntü sorusunda adımlardaki taşlar: sayısı kadar taş çizilir. */
function stones(row) { return `<div class="stones">${row.map((v, k) => `<span><b>${k + 1}. adım</b><u>${'<i></i>'.repeat(v)}</u></span>`).join('')}</div>`; }
function methodBoard() {
  const e = document.getElementById('method'); let html = '';
  const q = st && !st.free ? cur_() : null;
  if (q && st.open === skey() && !q.attacking && !q.wait && !q.praise && st.board) { const m = st.board; html = `<h3>Nasıl yapılır?</h3>${picture(m.vis)}<ol>${m.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`; }
  if (e.dataset.html !== html) { e.dataset.html = html; e.innerHTML = html; e.hidden = !html; }
  G.sideShift = html ? 150 : 0; // tahta solda durur, dünya sağa kayar: sayıların üstü örtülmez
}

// ---------- her karede ----------
function tick(dt) {
  if (!st) return; goUpdate(); if (st.note && G.t >= st.note.until) { st.note = null; card(); } heroUpdate(dt); for (const u of [...st.upd]) u(dt); shotsUpdate(dt); crittersUpdate(dt); gemsUpdate(dt); ambient(dt);
  const q = cur_();
  if (q && !st.cine) {
    if (st.open !== q.t && !H.air && inStation(q)) openStation(q.t);
    // yanına gidilen canavar seçilir (sorular sırayla değil, çocuğun seçtiği canavardan)
    if (q.wave && st.open === 'W' && K.S.hold === null && !K.S.bag.length && G.t > (st.meetAt || 0)) { for (const m of q.mons.values()) if (m.li !== K.S.li && Math.hypot(H.pos.x - m.p.x, H.pos.z - m.p.z) < 3.2) { st.meetAt = G.t + 1.2; act(`meet-${m.li}`); break; } }
    // taşların üstü: atlanan taş cevaptır
    // Yeni soru geldiğinde çocuk hâlâ eski taşın üstündeyse o taş cevap sayılmaz: yeniden zıplaması ya da başka taşa geçmesi gerekir.
    const padKey = `${K.S.li}-${K.S.rep}-${K.S.step}`; if (q.padKey !== padKey) { q.padKey = padKey; q.lock = { x: H.pos.x, z: H.pos.z, until: G.t + 1.5 }; q.stand = 0; }
    if (q.lock) { if (G.t < q.lock.until) { q.lock.x = H.pos.x; q.lock.z = H.pos.z; } else if (H.air || H.on?.pad == null || Math.hypot(H.pos.x - q.lock.x, H.pos.z - q.lock.z) > 1.4) q.lock = null; /* zıplamak da seçimdir: aynı taş yine doğruysa takılmaz */ }
    const sp = R.stepOf(K.S); if (st.open === q.t && !q.wait && (sp.way === 'jump' || q.kind === 'S') && q.kind !== 'stones' && !H.air && H.on?.pad != null && !q.lock && G.t > (st.hold || 0)) { q.stand = (q.stand || 0) + dt; if (q.stand > (q.room ? 1.1 : 0.4)) { q.stand = 0; st.hold = G.t + 1.5; if (R.actions(K.S).some((a) => a.id === `pick-${H.on.pad}`)) act(`pick-${H.on.pad}`); } } else q.stand = 0;
    if (q.prop?.userData.lamps && sp.a) q.prop.userData.lamps.forEach((l, i) => { const p = (i ? sp.b : sp.a) * 0.35, on = (G.t % p) < 0.35; l.scale.setScalar(on ? 1.35 : 0.8); l.material.color.setScalar(on ? 1.6 : 0.45); });
    glow(q); pressure(q, dt);
  }
  liftLabels(q); heldUpdate(q); freeUpdate(dt); useButton();
  if (H.wildT > 0) H.wildT -= dt; view.mFinal.uniforms.hue.value += ((H.wildT > 0 ? 0.8 : 0) - view.mFinal.uniforms.hue.value) * Math.min(1, dt * 5); ui.wild(H.wildT > 0 ? H.wildT / 9 : H.wild, H.wildT > 0);
  camera(dt); methodBoard(); spotsUpdate();
}
G.onTap = (x, y, mouse) => { if (G.mode !== 'stage' || G.paused) return; if (mouse) G.smashKey?.(); };
export function leaveStage() { spotKey = ''; document.getElementById('spots').innerHTML = ''; clearFoes(); st = null; shownCtx = null; ui.hud(false); ui.ask(null); ui.bubble(null); ui.prog(0, 0, ''); musicRate(1); G.show = null; G.bossAt = null; for (const id of ['use', 'next', 'powers']) { const e = document.getElementById(id); if (e) e.hidden = true; } }
