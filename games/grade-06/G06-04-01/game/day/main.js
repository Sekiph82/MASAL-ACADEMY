// The new world of My Daily Adventure: draws the state of GAME_RULES, turns taps into kernel actions.
import * as THREE from '../assets/three/three.module.js';
import { makeKid } from './kid.js';
import { PLACES, buildPlace, disposePlace, card } from './places.js';

const R = window.GAME_RULES, K = window.GAKernel(R), bridge = window.MasalBridge;
const $ = (tag, cls, parent) => { const el = document.createElement(tag); if (cls) el.className = cls; parent?.append(el); return el; };
const SAVE = 'G06-04-01-day';
const LOOKS = [
  { skin: 0xe8b08a, hairColor: 0x3a2418, hair: 'short', shirt: 0x2f9e8f }, { skin: 0xf0bd96, hairColor: 0x5a3218, hair: 'ponytail', girl: true, shirt: 0xf2a02c },
  { skin: 0xc98a62, hairColor: 0x1d130d, hair: 'curly', girl: true, shirt: 0x8e4ec6 }, { skin: 0xf3c7a3, hairColor: 0xb5772e, hair: 'crop', shirt: 0x3577d4 },
  { skin: 0xd99b74, hairColor: 0x2a1a12, hair: 'hijab', scarf: 0x2f86d6, girl: true, shirt: 0xe0567a }, { skin: 0xa8714e, hairColor: 0x1d130d, hair: 'short', glasses: true, shirt: 0x5fae4e },
].map((look) => ({ shorts: 0x27364f, socks: 0xffffff, shoes: 0xd9483b, ...look }));
const PEOPLE = {
  ece: ['Ece', { skin: 0xf0bd96, hairColor: 0x2a1a12, hair: 'bob', girl: true, shirt: 0x3f9b52 }],
  mert: ['Mert', { skin: 0xd99b74, hairColor: 0x1d130d, hair: 'crop', shirt: 0xd9483b }],
  sam: ['Sam', { skin: 0xf3c7a3, hairColor: 0xb5772e, hair: 'short', glasses: true, shirt: 0xffd21f }],
  leo: ['Leo', { skin: 0xc98a62, hairColor: 0x1d130d, hair: 'curly', shirt: 0x3577d4 }],
  teacher: ['Ms Demir', { skin: 0xe2a882, hairColor: 0x2a1a12, hair: 'bun', girl: true, glasses: true, scale: 1.25, shirt: 0x7b4bb3, legs: 0x2b2b3d }],
};
const person = (look) => makeKid({ shorts: 0x27364f, socks: 0xffffff, shoes: 0x333333, ...look });

const css = $('style', '', document.head);
css.textContent = `
#day{position:fixed;inset:58px 0 0;z-index:45;background:#cfe0ee;overflow:hidden;touch-action:none;user-select:none;font-family:inherit}
#day canvas{display:block;width:100%;height:100%}
#day .task{position:absolute;top:8px;left:50%;transform:translateX(-50%);width:max-content;max-width:86%;padding:8px 18px;border-radius:22px;background:#14233fee;color:#fff;font-size:18px;font-weight:700;text-align:center;pointer-events:none}
#day .say{position:absolute;transform:translate(-50%,-100%);width:max-content;max-width:min(300px,60%);padding:9px 14px;border-radius:16px;background:#fff;color:#14233f;font-size:19px;line-height:1.3;font-weight:600;box-shadow:0 4px 14px #0004;pointer-events:none}
#day .spot{position:absolute;transform:translate(-50%,-50%);width:88px;height:96px;border:0;background:transparent;cursor:pointer}
#day .spot.done{outline:4px solid #2fd07a;border-radius:18px}
#day .mute{position:absolute;z-index:5;top:6px;right:8px;width:52px;height:52px;border:0;border-radius:50%;background:#14233fdd;color:#fff;font-size:22px}
#day .bar{position:absolute;left:0;right:0;bottom:8px;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
#day .row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
#day .bar button{pointer-events:auto;min-height:52px;min-width:56px;padding:8px 18px;border:3px solid #2f9e8f;border-radius:22px;background:#fff;color:#14233f;font-family:inherit;font-size:20px;font-weight:700;box-shadow:0 3px 10px #0004}
#day .why{max-width:88%;padding:7px 14px;border-radius:14px;background:#fff3cd;color:#4a3200;font-size:17px;font-weight:600;text-align:center}
#day .sentence{padding:6px 14px;border-radius:12px;background:#14233fee;color:#ffd21f;font-size:20px;font-weight:700}
#day [hidden]{display:none!important}`;
const root = $('div', '', document.body); root.id = 'day';
const task = $('div', 'task', root); task.setAttribute('role', 'status'); task.dataset.gaGoal = '';
const mute = $('button', 'mute', root); mute.type = 'button'; mute.id = 'mute'; mute.textContent = '🔊'; mute.setAttribute('aria-label', 'Sesi kapat veya aç'); mute.setAttribute('aria-pressed', 'false');
mute.addEventListener('click', () => { wake(); setMuted(!muted); });
const bubble = $('div', 'say', root); bubble.lang = 'en';
const spotLayer = $('div', '', root);
const bar = $('div', 'bar', root), whyBox = $('div', 'why', bar), sentence = $('div', 'sentence', bar), row = $('div', 'row', bar);
document.getElementById('boot')?.classList.add('hidden');

// ---- sound: hall noise, steps, taps, voice blips (our own files and an oscillator) ----
let muted = false, audio = null, hall = null;
const play = (name, volume = 0.6) => { if (muted || !audio) return; const a = new Audio(`assets/audio/day/${name}.ogg`); a.volume = volume; a.play().catch(() => {}); };
function wake() {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  hall = new Audio('assets/audio/day/ambience-yard.ogg'); hall.loop = true; hall.volume = 0.12; if (!muted) hall.play().catch(() => {});
}
function voice(text) {
  if (muted || !audio) return;
  const base = 260 + (text.length % 5) * 30;
  for (let i = 0; i < 4; i++) {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * 0.09;
    o.type = 'triangle'; o.frequency.value = base + ((i * 37 + text.length) % 4) * 40;
    g.gain.setValueAtTime(0.05, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.07);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + 0.08);
  }
}
const setMuted = (value) => { muted = !!value; const b = document.querySelector('#day .mute'); if (b) { b.textContent = muted ? '🔇' : '🔊'; b.setAttribute('aria-pressed', String(muted)); } if (hall) { if (muted) hall.pause(); else hall.play().catch(() => {}); } };

// ---- scene ----
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
root.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe0ee);
scene.add(new THREE.HemisphereLight(0xfff6e0, 0x8a6a4a, 1.7));
const sun = new THREE.DirectionalLight(0xfff0d0, 1.5); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

let place = null, placeKey = '', you = null, youLook = -1, friend = null, friendKey = '', walkers = [], chooser = [];
let goal = null, yaw = 0, spoken = '', classic = null, name = '', handed = false;
const clockFace = new THREE.Group(); scene.add(clockFace);
function drawClock(s) {
  for (const child of [...clockFace.children]) { child.geometry.dispose(); child.material.map?.dispose(); child.material.dispose(); clockFace.remove(child); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.MeshBasicMaterial({ color: 0xfff9eb })); clockFace.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.05, 8, 48), new THREE.MeshBasicMaterial({ color: 0x14233f })); clockFace.add(rim);
  for (let n = 1; n <= 12; n++) { const t = card(String(n), 0.14, 0.12, '#fff9eb', 0.9); t.position.set(Math.sin(n * Math.PI / 6) * 0.47, Math.cos(n * Math.PI / 6) * 0.47, 0.01); clockFace.add(t); }
  const hand = (angle, length, width, color) => { const geometry = new THREE.BoxGeometry(width, length, 0.02); geometry.translate(0, length / 2, 0.03); const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color })); m.rotation.z = -angle; clockFace.add(m); };
  hand((s.hour % 12 + s.min / 60) * Math.PI / 6, 0.28, 0.07, 0x14233f);
  hand(s.min * Math.PI / 30, 0.42, 0.04, 0xd9483b);
  clockFace.position.set(0, 1.9, -2.2);
}

function makeFriend(key) {
  if (friendKey === key) return;
  friend?.kid.root.removeFromParent(); friend?.tag.removeFromParent(); friend = null; friendKey = key;
  if (!key) return;
  const [label, look] = PEOPLE[key], kid = person(look); scene.add(kid.root);
  const tag = card(label, 0.6, 0.18, '#ffffff', 0.75); tag.position.y = 1.45 * (look.scale || 1) + 0.2; kid.root.add(tag);
  friend = { kid, tag, key, height: 1.45 * (look.scale || 1) + 0.3 };
}
function makeYou(index) {
  if (youLook === index && you) return;
  const at = you?.root.position.clone();
  you?.root.removeFromParent(); you = person(LOOKS[index]); youLook = index; scene.add(you.root); if (at) you.root.position.copy(at);
}

// ---- actions, events, save ----
const snapshot = () => ({ ...K.api.snapshot(), events: [] });
function save() {
  const data = { ...snapshot(), classic };
  bridge.emit('save', { snapshot: data });
  if (!bridge.embedded) try { localStorage.setItem(SAVE, JSON.stringify(data)); } catch { /* private mode */ }
}
function act(action) {
  const before = K.api.state();
  if (!K.api.step(action)) return;
  row.dataset.gaConfirmed = action;
  const after = K.api.state();
  let wrong = false;
  for (const e of after.events) { bridge.emit(e.type, e.payload); if (e.type === 'attempt' && !e.payload.correct) wrong = true; if (e.type === 'level_completed') play('level-complete'); }
  if (wrong) play('try-again', 0.5); else if (after.step === 'right' && before.step !== 'right') play('correct_v1', 0.5); else play('ui-tap_v1', 0.4);
  save(); render();
  if (after.step === 'right') setTimeout(() => act('next'), 1500);
}

function button(parent, action, text, onTap) {
  const b = $('button', '', parent); b.type = 'button'; b.dataset.gaAction = action; b.textContent = text;
  b.addEventListener('click', () => { wake(); (onTap || (() => act(action)))(); });
  return b;
}
const mix = (list, key) => { const n = [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % list.length; return [...list.slice(n), ...list.slice(0, n)]; };

function render() {
  const s = K.api.state();
  if (s.done) { handOver(); return; }
  makeYou(s.look);
  const intro = s.step === 'intro', q = intro ? null : R.variant(s), t = R.task(s);
  const key = intro ? 'intro' : R.taskId(s);
  if (key !== placeKey) {
    const moved = !placeKey.startsWith(intro ? 'intro' : t.level);
    if (place) disposePlace(place.group);
    place = buildPlace(intro ? 'corridor' : t.place, intro ? [] : q.spots, intro ? {} : { maths: q.spots.includes('maths'), timetable: t.id === 'table', cat: t.id === 'cat', books: t.id === 'cat' });
    scene.add(place.group);
    placeKey = key; goal = null;
    const spec = PLACES[intro ? 'corridor' : t.place];
    if (moved || intro) you.root.position.set(spec.you[0], 0, spec.you[1]);
    makeFriend(intro ? '' : q.who);
    if (friend) friend.kid.root.position.set(spec.who[0], 0, spec.who[1]);
  }
  for (const c of chooser) c.root.visible = intro;
  you.root.visible = !intro;
  if (intro && !chooser.length) LOOKS.forEach((look, i) => { const kid = person(look); kid.root.position.set((i - 2.5) * 1.05, 0, 0.6); scene.add(kid.root); chooser.push(kid); });
  clockFace.visible = !intro && q.type === 'clock';
  if (clockFace.visible) drawClock(s);

  task.textContent = intro ? `Merhaba${name ? ` ${name}` : ''}! Bugün kim olacaksın? Bir çocuk seç, sonra güne başla.` : s.step === 'right' ? 'Harika!' : q.tr;
  const line = intro ? `Good morning${name ? `, ${name}` : ''}!` : s.step === 'right' ? 'Great, thank you!' : q.say;
  if (line !== spoken) { spoken = line; bubble.textContent = line; voice(line); }
  whyBox.hidden = !s.msg; whyBox.textContent = s.msg ? q.why : '';
  sentence.hidden = !(q && q.type === 'words'); sentence.textContent = q?.type === 'words' ? (s.seq.join(' ') || '…') : '';

  row.replaceChildren(); spotLayer.replaceChildren();
  if (intro) {
    LOOKS.forEach((_, i) => { const b = button(spotLayer, `look-${i}`, ''); b.className = 'spot'; b.dataset.look = i; b.setAttribute('aria-label', `${i + 1}. görünüm`); if (i === s.look) b.classList.add('done'); });
    button(row, 'start', 'Güne başla ▶').dataset.gaPrompt = 'start';
    button(row, 'listen', '↻ Tekrar dinle', () => { spoken = ''; render(); });
    return;
  }
  // The same line again, spoken and on screen.
  button(row, 'listen', '↻ Tekrar dinle', () => { spoken = ''; render(); });
  if (s.step !== 'play') return;
  if (q.type === 'words') for (const w of q.spots) { if (!s.seq.includes(w)) button(row, `t-${w}`, w); }
  else if (q.type === 'say') for (const line2 of mix(q.spots, key)) button(row, `t-${line2}`, line2);
  else if (q.type === 'clock') { button(row, 't-hour', 'Kısa ibre +1 saat'); button(row, 't-min', 'Uzun ibre +15 dk'); button(row, 't-ok', 'Saati kur ✓'); }
  else for (const id of q.spots) {
    const b = button(spotLayer, `t-${id}`, '', () => walkTo(id)); b.className = 'spot'; b.dataset.spot = id; b.setAttribute('aria-label', id);
    if (s.seq.includes(id)) b.classList.add('done');
  }
  if (s.seq.length && q.type !== 'say') button(row, 'undo', '↶ Geri al');
  if (!s.hint) button(row, 'hint', 'İpucu');
}

function walkTo(id) {
  const thing = place.things[id];
  if (!thing) return;
  goal = { point: new THREE.Vector3(THREE.MathUtils.clamp(thing.position.x, -3.6, 3.6), 0, thing.position.z + 0.9), id };
}

// ---- the older levels: loaded only when the morning is finished (or for a save that is past it) ----
function handOver() {
  if (handed) return;
  handed = true;
  const day = snapshot();
  const emit = bridge.emit;
  // The host already heard "ready"; every later save also remembers that the morning is done.
  bridge.emit = (type, payload) => type === 'ready' ? false : emit(type, type === 'save' ? { snapshot: { ...payload.snapshot, day } } : payload);
  window.__MASAL_CLASSIC__ = { savedSnapshot: classic, muted, profile: { nickname: name } };
  const script = document.createElement('script'); script.src = 'bundle.js';
  script.onload = () => { root.remove(); hall?.pause(); document.getElementById('boot')?.classList.remove('hidden'); };
  document.body.append(script);
}

function load(data) {
  if (!data) return;
  if (data.v === 'day1') { classic = data.classic || null; const { classic: _, ...state } = data; K.api.restore(state); }
  else if (data.day) { classic = data; delete classic.day; K.api.restore(data.day || K.api.snapshot()); }
  else classic = data;
}

// ---- pointer: drag to look, tap the floor to walk ----
let down = null;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => { wake(); down = { x: e.clientX, y: e.clientY, last: e.clientX, drag: false }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!down) return; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.drag = true; if (down.drag) yaw = THREE.MathUtils.clamp(yaw - (e.clientX - down.last) * 0.003, -0.3, 0.3); down.last = e.clientX; });
canvas.addEventListener('pointerup', (e) => {
  const tapped = down && !down.drag; down = null;
  if (!tapped || K.S.step !== 'play') return;
  const rect = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((e.clientX - rect.left) / rect.width * 2 - 1, 1 - (e.clientY - rect.top) / rect.height * 2), camera);
  const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
  if (hit) goal = { point: hit.set(THREE.MathUtils.clamp(hit.x, -3.6, 3.6), 0, THREE.MathUtils.clamp(hit.z, -1.4, 2.2)) };
});

const screen = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * root.clientWidth, (1 - p.y) / 2 * root.clientHeight]; };
let last = performance.now(), clock = 0, stepAt = 0, frames = 0;
function loop(now) {
  if (handed && !root.isConnected) return;
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
  const width = root.clientWidth, height = root.clientHeight;
  if (canvas.width !== Math.round(width * renderer.getPixelRatio()) || canvas.height !== Math.round(height * renderer.getPixelRatio())) renderer.setSize(width, height, false);
  camera.aspect = width / height; camera.updateProjectionMatrix();
  // Narrower screens step back, so nobody is cut at the sides.
  const reach = THREE.MathUtils.clamp(11.5 / camera.aspect, 5.1, 7);
  camera.position.set(Math.sin(yaw) * reach, 2.3, -0.7 + Math.cos(yaw) * reach); camera.lookAt(0, 1.1, -0.7);
  if (goal && you) {
    const step = goal.point.clone().sub(you.root.position).setY(0), left = step.length();
    if (left > 0.08) {
      you.root.position.addScaledVector(step.normalize(), Math.min(left, 3.4 * dt)); you.root.rotation.y = Math.atan2(step.x, step.z); you.play('walk');
      if (clock > stepAt) { stepAt = clock + 0.32; play('step_v1', 0.35); }
    } else { const { id } = goal; goal = null; you.play('idle'); you.root.rotation.y = 0; if (id) act(`t-${id}`); }
  }
  you?.update(dt);
  if (friend) { friend.kid.play(K.S.step === 'right' ? 'cheer' : 'idle'); friend.kid.update(dt); friend.tag.quaternion.copy(camera.quaternion); }
  // Other pupils pass by at the back.
  walkers.forEach((w, i) => { const t = (clock * 0.5 + i * 5) % 16; w.root.position.set((t - 8) * (i ? -1 : 1), 0, -2.75 + i * 0.12); w.root.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; w.play('walk'); w.update(dt); });
  chooser.forEach((c) => c.update(dt));
  if (!bubble.hidden) {
    const anchor = friend ? friend.kid.root.position.clone().setY(friend.height + 0.2) : new THREE.Vector3(0, 2.3, 0.6);
    const [x, y] = screen(anchor), half = bubble.offsetWidth / 2;
    bubble.style.left = `${THREE.MathUtils.clamp(x, half + 8, width - half - 8)}px`;
    bubble.style.top = `${Math.max(y - 8, bubble.offsetHeight + task.offsetHeight + 16)}px`;
  }
  for (const b of spotLayer.children) {
    const thing = place.things[b.dataset.spot];
    const at = b.dataset.look !== undefined ? new THREE.Vector3((b.dataset.look - 2.5) * 1.05, 0.75, 0.6) : thing?.position.clone().setY(['globe', 'ball', 'box', 'desk'].includes(b.dataset.spot) ? 0.4 : 1.1);
    if (!at) continue;
    const [x, y] = screen(at); b.style.left = `${x}px`; b.style.top = `${y}px`;
  }
  renderer.render(scene, camera);
  if (++frames === 3) window.__APP_READY__ = true;
}

K.on((event) => { if (event === 'restore' || event === 'reset') { placeKey = ''; spoken = ''; queueMicrotask(render); } });
K.api.structureWitness = () => { const H = window.GAKernel(R); H.api.reset(1); return { version: 1, fill: 'G06-04-01', routes: [{ seed: 1, actions: R.solve(H.S) }] }; };
K.api.reset(Number(new URLSearchParams(location.search).get('seed')) || 1);
bridge.on('init', (p) => { name = typeof p.profile?.nickname === 'string' ? p.profile.nickname.trim().slice(0, 24) : ''; setMuted(p.muted); load(p.savedSnapshot); spoken = ''; render(); });
bridge.on('set_muted', (p) => setMuted(p.muted));
bridge.on('pause', () => { save(); hall?.pause(); });
bridge.on('resume', () => { if (hall && !muted) hall.play().catch(() => {}); });
if (!bridge.embedded && !new URLSearchParams(location.search).has('seed')) { try { load(JSON.parse(localStorage.getItem(SAVE) || 'null')); } catch { /* broken save: start again */ } }
for (const look of [LOOKS[3], LOOKS[2]]) { const w = person(look); w.root.scale.setScalar(0.85); scene.add(w.root); walkers.push(w); }
render();
requestAnimationFrame(loop);
window.__GA__ = K.api;
window.__day__ = { where: (id) => screen(place.things[id].position.clone().setY(0.8)), busy: () => Boolean(goal), info: () => ({ ...renderer.info.memory }) };
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
