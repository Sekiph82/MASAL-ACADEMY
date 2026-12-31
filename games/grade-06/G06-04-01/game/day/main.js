// The new world of My Daily Adventure: draws the state of GAME_RULES, turns taps into kernel actions.
import * as THREE from '../assets/three/three.module.js';
import { makeKid } from './kid.js';
import { PROPS, buildPlace, disposePlace, card, paintedRect, furnish, box } from './places.js';

const R = window.GAME_RULES, K = window.GAKernel(R), bridge = window.MasalBridge;
const $ = (tag, cls, parent) => { const el = document.createElement(tag); if (cls) el.className = cls; parent?.append(el); return el; };
const SAVE = 'G06-04-01-day';
const LOOKS = [
  { skin: 0xdca071, hairColor: 0x3a2418, hair: 'short', shirt: 0x2f9e8f }, { skin: 0xffdcc0, hairColor: 0x7a4418, hair: 'ponytail', girl: true, shirt: 0xf2a02c, eye: 0x3f7a4a },
  { skin: 0x9c6440, hairColor: 0x1d130d, hair: 'curly', girl: true, shirt: 0x8e4ec6 }, { skin: 0xf6c6a0, hairColor: 0xc4863a, hair: 'crop', shirt: 0x3577d4, eye: 0x3a6ea8, freckles: true },
  { skin: 0xc2845a, hairColor: 0x2a1a12, hair: 'hijab', scarf: 0x2f86d6, girl: true, shirt: 0xe0567a }, { skin: 0x77492f, hairColor: 0x140d09, hair: 'short', glasses: true, shirt: 0x5fae4e },
].map((look) => ({ shorts: 0x27364f, socks: 0xffffff, shoes: 0xd9483b, ...look }));
// Grown-ups wear long sleeves and long trousers.
const grown = (top, trousers, look) => ({ girl: true, scale: 1.25, shirt: top, sleeve: top, legs: trousers, socks: trousers, shorts: trousers, shoes: 0x3a2a22, ...look });
const PEOPLE = {
  ece: ['Ece', { skin: 0xffdcc0, hairColor: 0x2a1a12, hair: 'bob', girl: true, shirt: 0x3f9b52, eye: 0x4a2c17 }],
  mert: ['Mert', { skin: 0xb9784c, hairColor: 0x140d09, hair: 'crop', shirt: 0xd9483b, shorts: 0x3a3f4a }],
  sam: ['Sam', { skin: 0xf9cfae, hairColor: 0xd39a3e, hair: 'short', glasses: true, shirt: 0xffd21f, eye: 0x3a6ea8, freckles: true }],
  leo: ['Leo', { skin: 0x8a5536, hairColor: 0x140d09, hair: 'curly', shirt: 0x3577d4 }],
  maya: ['Maya', { skin: 0xf2bb8e, hairColor: 0x9c3d16, hair: 'ponytail', girl: true, shirt: 0xe0567a, eye: 0x3f7a4a, freckles: true }],
  nora: ['Nora', { skin: 0x9c6440, hairColor: 0x140d09, hair: 'hijab', scarf: 0x8e4ec6, girl: true, shirt: 0x2f9e8f }],
  ali: ['Ali', { skin: 0xd39566, hairColor: 0x4a2a12, hair: 'short', shirt: 0x5fae4e, shorts: 0x5a4636 }],
  gul: ['Gül Hanım', grown(0xe98a2c, 0x5a4636, { skin: 0xf6c6a0, hairColor: 0xa8a8ad, hair: 'bun' })],
  teacher: ['Ms Demir', grown(0x7b4bb3, 0x2b2b3d, { skin: 0xc2845a, hairColor: 0x2a1a12, hair: 'bun', glasses: true })],
};
// Sculpting a figure takes a moment, so each one is made once and used again.
const figures = new Map();
function person(look, use = '') {
  const key = JSON.stringify(look) + use;
  if (!figures.has(key)) figures.set(key, makeKid({ shorts: 0x27364f, socks: 0xffffff, shoes: 0x333333, ...look }));
  return figures.get(key);
}

const css = $('style', '', document.head);
css.textContent = `
#day{position:fixed;inset:58px 0 0;z-index:45;background:#cfe0ee;overflow:hidden;overflow:clip;touch-action:none;user-select:none;font-family:inherit}
#day canvas{display:block;width:100%;height:100%}
#day .task{position:absolute;top:8px;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 150px);padding:8px 18px;border-radius:22px;background:#14233fee;color:#fff;font-size:21px;font-weight:700;text-align:center;pointer-events:none}
#day .say{z-index:2;position:absolute;width:max-content;max-width:min(var(--say,330px),60%);padding:8px 14px;border-radius:16px;background:#fff;color:#14233f;font-size:22px;line-height:1.25;font-weight:600;box-shadow:0 4px 14px #0004;pointer-events:none}
#day .say small{display:block;font-size:18px;font-weight:800;color:#2f6fc4}
#day .spot{position:absolute;transform:translate(-50%,-50%);border:0;background:transparent;cursor:pointer;border-radius:16px}
#day .spot.painted{border:3px solid #ffffffd9;box-shadow:0 0 0 2px #14233f66,inset 0 0 18px #fff6}
#day .spot.done{outline:5px solid #2fd07a}
#day .spot.held{outline:5px solid #ffd21f}
#day .mute{position:absolute;z-index:5;top:6px;right:8px;width:52px;height:52px;border:0;border-radius:50%;background:#14233fdd;color:#fff;font-size:22px}
#day .bar{z-index:3;position:absolute;left:176px;right:12px;bottom:8px;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
#day .row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
#day button.big{pointer-events:auto;min-height:60px;min-width:84px;padding:8px 22px;border:3px solid #b8791a;border-bottom-width:7px;border-radius:14px;background:#ffe08a;color:#3a2500;font-family:inherit;font-size:23px;font-weight:800;box-shadow:0 4px 12px #0005}
#day button.big.line{border-color:#2f6fc4;background:#e6f1ff;color:#10305c;font-size:20px}
#day button.big.go{border-color:#0c4a29;background:#17703f;color:#fff}
#day .tools{z-index:3;position:absolute;left:8px;bottom:8px;display:flex;flex-direction:column;gap:6px;width:160px}
#day .tools button{min-height:48px;padding:4px 10px;border:2px solid #fff8;border-radius:24px;background:#14233fe6;color:#fff;font-family:inherit;font-size:18px;font-weight:700;white-space:nowrap}
#day .why{max-width:100%;padding:7px 14px;border-radius:14px;background:#fff3cd;color:#4a3200;font-size:19px;font-weight:600;text-align:center}
#day .sentence{min-width:260px;padding:6px 18px;border-radius:12px;background:#fffdf5;border:2px dashed #14233f;color:#14233f;font-size:24px;font-weight:800;text-align:center}
#day .end{z-index:4;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92%);padding:22px;border-radius:24px;background:#fffdf5f5;color:#14233f;text-align:center;box-shadow:0 10px 40px #0006}
#day .end h2{margin:0 0 10px;font-size:28px}
#day .end p{margin:6px 0 16px;font-size:19px}
#day [hidden]{display:none!important}
[data-ga-history-container],[data-ga-run-history],[data-ga-history],[data-ga-history-label]{display:none!important}`;
const root = $('div', '', document.body); root.id = 'day';
const task = $('div', 'task', root); task.setAttribute('role', 'status'); task.dataset.gaGoal = '';
const mute = $('button', 'mute', root); mute.type = 'button'; mute.id = 'mute'; mute.textContent = '🔊'; mute.setAttribute('aria-label', 'Sesi kapat veya aç'); mute.setAttribute('aria-pressed', 'false');
mute.addEventListener('click', () => { wake(); setMuted(!muted); });
const bubble = $('div', 'say', root); bubble.lang = 'en';
const spotLayer = $('div', '', root);
spotLayer.style.cssText = 'position:absolute;left:0;top:0;z-index:1';
const bar = $('div', 'bar', root), whyBox = $('div', 'why', bar), sentence = $('div', 'sentence', bar), row = $('div', 'row', bar), tools = $('div', 'tools', root);
const endBox = $('div', 'end', root); endBox.hidden = true;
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
const sun = new THREE.DirectionalLight(0xfff0d0, 1.5); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(512, 512);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
const REACH = 4.4;

let place = null, placeKey = '', placeName = '', you = null, youLook = -1, friend = null, things = {}, walkers = [], chooser = [], aside = null;
let goal = null, yaw = 0, spoken = '', classic = null, name = '', handed = false, backHome = 0, extra = [];
const home = new THREE.Vector3(2.2, 0, -0.9);
const clockFace = new THREE.Group(); scene.add(clockFace);
function drawClock(s) {
  for (const child of [...clockFace.children]) { child.geometry.dispose(); child.material.map?.dispose(); child.material.dispose(); clockFace.remove(child); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.MeshBasicMaterial({ color: 0xfff9eb })); clockFace.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.05, 8, 48), new THREE.MeshBasicMaterial({ color: 0x14233f })); clockFace.add(rim);
  for (let n = 1; n <= 12; n++) { const t = card(String(n), 0.14, 0.12, '#fff9eb', 0.9); t.position.set(Math.sin(n * Math.PI / 6) * 0.47, Math.cos(n * Math.PI / 6) * 0.47, 0.01); clockFace.add(t); }
  const hand = (angle, length, width, color) => { const geometry = new THREE.BoxGeometry(width, length, 0.02); geometry.translate(0, length / 2, 0.03); const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color })); m.rotation.z = -angle; clockFace.add(m); };
  hand((s.hour % 12 + s.min / 60) * Math.PI / 6, 0.28, 0.07, 0x14233f);
  hand(s.min * Math.PI / 30, 0.42, 0.04, 0xd9483b);
  clockFace.position.set(0.9, 1.8, -2.2);
}

const tags = new Map();
function makePerson(id) {
  const [label, look] = PEOPLE[id], kid = person(look), height = 1.45 * (look.scale || 1) + 0.46;
  if (!tags.has(id)) { const tag = card(label, 0.82, 0.25, '#ffffff', 0.76); tag.position.y = height - 0.1; kid.root.add(tag); tags.set(id, tag); }
  const tag = tags.get(id); tag.visible = true;
  kid.root.position.set(0, 0, 0);
  return { id, kid, root: kid.root, tag, height };
}
// Figures step out and wait for their next turn; furniture and picture cards are freed.
function leave(thing) {
  if (!thing.kid) { disposePlace(thing.root); return; }
  if (thing.sign) disposePlace(thing.sign);
  thing.root.removeFromParent();
}
const rowX = (i, n) => (i - (n - 1) / 2) * Math.min(1.4, 3.9 / Math.max(1, n - 1));
// Everything that can be tapped stands in one or two rows; painted targets stay in the painting.
function populate(t, q) {
  for (const thing of Object.values(things)) if (thing.root) leave(thing);
  things = {};
  if (friend) friend.root.removeFromParent();
  friend = null;
  if (!q) return;
  const targets = ['words', 'say', 'clock', 'count'].includes(q.type) ? [] : q.spots;
  const painted = targets.filter((id) => paintedRect(t.place, id));
  const front = q.type === 'pairs' ? Object.keys(q.map) : [];
  const back = targets.filter((id) => !front.includes(id) && !painted.includes(id));
  for (const id of painted) { const [a, b] = paintedRect(t.place, id); things[id] = { painted: true, rect: [a, b], x: (a.x + b.x) / 2, z: -2.7 }; }
  // Things in front never stand exactly before a place behind them.
  const shift = front.length && front.length % 2 === back.length % 2 ? 0.35 : 0;
  // Friends who are carried somewhere stand apart from the tables, and signs hang above their heads.
  const walking = front.some((id) => PEOPLE[id]);
  const tables = walking && back.every((id) => ['red', 'blue'].includes(id));
  const put = (list, z, dx, xs) => list.forEach((id, i) => {
    let thing;
    if (PEOPLE[id]) thing = makePerson(id);
    else {
      const root = new THREE.Group(); PROPS[id](root);
      const size = new THREE.Box3().setFromObject(root);
      thing = { id, root, half: (size.max.x - size.min.x) / 2, top: size.max.y, bottom: Math.max(size.min.y, size.max.y - 0.75) };
    }
    Object.assign(thing, { x: xs ? xs(i) : rowX(i, list.length) + dx, z, lift: walking && !tables && back.includes(id) ? 1.25 : 0 });
    thing.root.position.set(thing.x, thing.lift, z); place.add(thing.root); things[id] = thing;
    // A raised sign keeps its posts down to the floor.
    if (thing.lift) for (const x of [-0.36, 0.36]) box(thing.root, 0.07, thing.lift, 0.07, 0x6d4a2f, x, -thing.lift / 2, -0.04);
  });
  // Low furniture stands to the sides, so the things in front never hide it.
  const low = front.length && back.length === 2 && back.every((id) => ['red', 'blue', 'shelf', 'box'].includes(id));
  const aside2 = tables ? 2.35 : 1.75, apart = 0.9;
  put(back, front.length ? -2.2 : -1.5, shift, low && ((i) => (i ? aside2 : -aside2)));
  put(front, -0.55, -shift, low && ((i) => (i - (front.length - 1) / 2) * apart));
  for (const [id, [anim, icon]] of Object.entries(q.cast || {})) {
    const thing = things[id]; if (!thing?.kid) continue;
    thing.anim = anim;
    // The picture hangs above the name, so it covers no arm.
    if (icon) { const sign = card(icon, 0.4, 0.34, '#ffffff', 0.7); sign.position.set(0, 2.2, 0); thing.root.add(sign); thing.sign = sign; }
  }
  friend = makePerson(q.who); place.add(friend.root);
  friend.root.position.set(targets.length ? -clearOf(-1.15) : -1.3, 0, targets.length ? -1.15 : -0.9);
}
// How wide the targets look from the camera, and where a figure stands just outside them.
const still = new THREE.PerspectiveCamera(); still.position.set(0, 2.15, REACH - 1); still.lookAt(0, 1.05, -1); still.updateMatrixWorld();
const seen = (p) => { const v = p.clone().applyMatrix4(still.matrixWorldInverse); return [v.x / -v.z, v.y / -v.z]; };
function corners(thing) {
  if (thing.painted) return thing.rect;
  const p = thing.root.position;
  if (thing.kid) return [new THREE.Vector3(p.x - 0.4, thing.sign ? 2.37 : thing.height, p.z), new THREE.Vector3(p.x + 0.4, 0, p.z)];
  return [new THREE.Vector3(p.x - thing.half, thing.top + thing.lift, p.z), new THREE.Vector3(p.x + thing.half, thing.lift ? thing.bottom + thing.lift : 0, p.z)];
}
function spread() {
  return Math.max(0.2, ...Object.values(things).flatMap(corners).map((p) => Math.abs(seen(p)[0])));
}
const depth = (z) => REACH - 1 - z + 0.25;
function clearOf(z) { return Math.min(3.6, spread() * depth(z) + 0.42); }
// Things already put somewhere stay where they were put.
function settle(s, q) {
  if (q?.type !== 'pairs') return;
  const count = {};
  for (const id of s.seq) {
    const thing = things[id], to = things[q.map[id]], n = count[q.map[id]] = (count[q.map[id]] || 0) + 1;
    // A sentence put on a tall board is pinned above its sign, small, so neither hides the other.
    if (!thing.kid && !to.kid && !to.painted && to.top > 1.3) {
      thing.x = to.x + (n === 1 ? -0.27 : 0.27); thing.z = to.z + 0.03; thing.lift = 1.36;
      thing.root.scale.setScalar(0.55); thing.root.position.set(thing.x, thing.lift, thing.z);
      continue;
    }
    // Friends stand behind a table: the table stays free.
    const behind = thing.kid && !to.lift;
    thing.x = to.x + 0.5 * n - (thing.kid ? 0.75 : 0.15); thing.z = to.z + (behind ? -0.45 : 0.35);
    thing.lift = 0;
    thing.root.position.set(thing.x, thing.lift, thing.z);
  }
}
function makeYou(index) {
  if (youLook === index && you) return;
  you?.root.removeFromParent(); you = person(LOOKS[index]); youLook = index; scene.add(you.root);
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
  task.dataset.gaConfirmed = action;
  const after = K.api.state();
  let wrong = false;
  for (const e of after.events) { bridge.emit(e.type, e.payload); if (e.type === 'attempt' && !e.payload.correct) wrong = true; if (e.type === 'level_completed') play('level-complete'); }
  if (wrong) play('try-again', 0.5); else if (after.step === 'right' && before.step !== 'right') play('correct_v1', 0.5); else play('ui-tap_v1', 0.4);
  save(); render();
  if (after.step === 'right') setTimeout(() => act('next'), 1500);
}

function button(parent, action, text, onTap, cls = 'big') {
  const b = $('button', cls, parent); b.type = 'button'; b.dataset.gaAction = action; b.textContent = text;
  b.addEventListener('click', () => { wake(); (onTap || (() => act(action)))(); });
  return b;
}
const mix = (list, key) => { const n = [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % list.length; return [...list.slice(n), ...list.slice(0, n)]; };

function tapSpot(id) {
  const s = K.api.state(), q = R.variant(s);
  // A friend who has something to say says it when nothing is being carried to them.
  if (q.lines?.[id] && !s.held) {
    // A friend who is to be taken somewhere says it and is picked up; one who is to receive only says it.
    aside = { id, text: q.lines[id] }; spoken = ''; render();
    if (!q.map?.[id]) return;
  } else if (!s.held) aside = null;
  walkTo(id);
}
function endScreen() {
  endBox.hidden = false;
  endBox.replaceChildren();
  $('h2', '', endBox).textContent = `Aferin${name ? `, ${name}` : ''}! Okul günün bitti. 🌙`;
  $('p', '', endBox).textContent = 'Bugün yol tarif ettin, izin istedin, eşyaları sahiplerine verdin ve evini topladın.';
  $('p', '', endBox).textContent = 'İstersen eski ek görevlere bakabilirsin. Bu isteğe bağlıdır.';
  const b = $('button', 'big line', endBox); b.type = 'button'; b.id = 'extra'; b.textContent = 'Ek görevleri aç';
  b.addEventListener('click', () => { wake(); handOver(); });
}

function render() {
  const s = K.api.state();
  if (s.step !== 'intro') makeYou(s.look);
  const intro = s.step === 'intro', done = Boolean(s.done), t = intro || done ? null : R.task(s), q = t ? R.variant(s) : null;
  const key = intro ? 'intro' : done ? 'end' : R.taskId(s);
  if (key !== placeKey) {
    const nextPlace = intro ? 'corridor' : done ? 'bedroom' : t.place;
    const moved = nextPlace !== placeName;
    if (place) { populate(null, null); disposePlace(place); }
    place = buildPlace(nextPlace); scene.add(place);
    populate(t, q);
    if (t) furnish(place, t.id);
    placeKey = key; placeName = nextPlace; goal = null; aside = null;
    extra = [];
    if (t && t.id === 'table') { const table = card('9:00  Maths\n10:00  English\n11:00  Music', 1.6, 0.8, '#ffffff', 0.72); table.position.set(0.5, 1.95, -3.05); place.add(table); extra.push([new THREE.Vector3(-0.3, 2.35, -3.05), new THREE.Vector3(1.3, 1.55, -3.05)]); }
    home.set(done ? 0 : Object.keys(things).length ? clearOf(-0.9) : 2.2, 0, done ? -0.4 : -0.9);
    you?.root.position.copy(home); you?.root.rotation.set(0, 0, 0); framed = '';
  }
  settle(s, q);
  // A chosen child may be one of the choosers, so only the others are taken away.
  if (!intro && chooser.length) { chooser.forEach((c) => { if (c !== you) c.root.removeFromParent(); }); chooser = []; }
  if (you) { you.root.visible = !intro; if (!intro && !you.root.parent) scene.add(you.root); }
  clockFace.visible = q?.type === 'clock';
  if (clockFace.visible) drawClock(s);

  row.replaceChildren(); spotLayer.replaceChildren(); tools.replaceChildren();
  endBox.hidden = true;
  task.hidden = bubble.hidden = done;
  if (done) { whyBox.hidden = sentence.hidden = true; endScreen(); return; }

  task.textContent = intro ? `Merhaba${name ? ` ${name}` : ''}! Bugün kim olacaksın? Bir çocuk seç, sonra güne başla.` : s.step === 'right' ? 'Harika!' : q.tr;
  const line = intro ? `Good morning${name ? `, ${name}` : ''}!` : s.step === 'right' ? 'Great, thank you!' : aside ? aside.text : q.say;
  // The speaker's name is part of the bubble, so the bubble never hides it.
  const speaker = intro ? '' : PEOPLE[aside && s.step !== 'right' ? aside.id : q.who][0];
  if (speaker + line !== spoken) { spoken = speaker + line; bubble.replaceChildren(); if (speaker) $('small', '', bubble).textContent = speaker; bubble.append(line); voice(line); }
  whyBox.hidden = !s.msg; whyBox.textContent = s.msg ? q.why : '';
  sentence.hidden = !(q && (q.type === 'words' || q.type === 'count') && s.step === 'play');
  if (q?.type === 'words') sentence.textContent = s.seq.join(' ') || '✍️ ………';
  if (q?.type === 'count') sentence.textContent = `${q.unit} ${s.n}`;

  const listen = () => { aside = null; spoken = ''; render(); };
  if (intro) {
    LOOKS.forEach((_, i) => { const b = button(spotLayer, `look-${i}`, '', null, 'spot'); b.dataset.look = i; b.setAttribute('aria-label', `${i + 1}. görünüm`); if (i === s.look) b.classList.add('done'); });
    button(row, 'start', 'Güne başla ▶', null, 'big go').dataset.gaPrompt = 'start';
    button(tools, 'listen', '↻ Tekrar dinle', listen, '');
    return;
  }
  // The same line again, spoken and on screen.
  button(tools, 'listen', '↻ Tekrar dinle', listen, '');
  if (s.step !== 'play') return;
  if (q.type === 'words') for (const w of q.spots) { if (!s.seq.includes(w)) button(row, `t-${w}`, w); }
  else if (q.type === 'say') for (const line2 of mix(q.spots, key)) button(row, `t-${line2}`, line2, null, 'big line');
  else if (q.type === 'clock') { button(row, 't-hour', 'Kısa ibre +1 saat', null, 'big line'); button(row, 't-min', 'Uzun ibre +15 dk', null, 'big line'); button(row, 't-ok', 'Saati kur ✓', null, 'big go'); }
  else if (q.type === 'count') { for (const [id, label] of [['p100', '+100'], ['p10', '+10'], ['p1', '+1'], ['clear', 'Sil']]) if (q.target >= 100 || id !== 'p100') button(row, `t-${id}`, label, null, 'big line'); button(row, 't-ok', 'Tamam ✓', null, 'big go'); }
  else {
    for (const id of q.spots) {
      const thing = things[id];
      const b = button(spotLayer, `t-${id}`, '', () => tapSpot(id), thing.painted ? 'spot painted' : 'spot'); b.dataset.spot = id; b.setAttribute('aria-label', id);
      const fixed = s.seq.includes(id);
      if (fixed) b.classList.add('done');
      if (q.type === 'pairs' && q.map[id] && fixed) { b.disabled = true; b.hidden = true; delete b.dataset.gaAction; }
      // A place to put things is a move only while something is being carried.
      if (q.type === 'pairs' && !q.map[id] && !s.held) delete b.dataset.gaAction;
      if (s.held === id) b.classList.add('held');
    }
    if (q.type === 'multi') button(row, 't-ok', 'Tamam ✓', null, 'big go');
  }
  if (s.seq.length && (q.type === 'words' || q.type === 'order')) button(tools, 'undo', '↶ Geri al', null, '');
  if (!s.hint) button(tools, 'hint', '💡 İpucu', null, '');
}

function walkTo(id) {
  const thing = things[id];
  if (!thing) return;
  clearTimeout(backHome);
  goal = { point: new THREE.Vector3(THREE.MathUtils.clamp(thing.x + (thing.painted ? 0.55 : 0.62), -3.4, 3.4), 0, thing.painted ? -2.3 : thing.z + 0.2), id };
}

// ---- the older levels: an optional extra, loaded only if asked for after the school day ----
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
  if (!tapped || K.S.step !== 'play' || K.S.done) return;
  const rect = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((e.clientX - rect.left) / rect.width * 2 - 1, 1 - (e.clientY - rect.top) / rect.height * 2), camera);
  const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
  if (hit) goal = { point: hit.set(THREE.MathUtils.clamp(hit.x, -3.4, 3.4), 0, THREE.MathUtils.clamp(hit.z, -2.4, 0.2)) };
});

// Fits everything that can be tapped, with its names, under the instruction and beside or under the speech bubble.
let framed = '', floorRoom = 0, say = { side: false, top: 60 };
// Friends can be asked to speak, so room is kept for the longest line of this task.
function longest() {
  const s = K.api.state(), q = s.step === 'intro' || s.done ? null : R.variant(s), probe = bubble.cloneNode();
  let w = bubble.offsetWidth, h = bubble.offsetHeight;
  probe.hidden = false; probe.style.visibility = 'hidden'; root.append(probe);
  for (const text of [q?.say, ...Object.values(q?.lines ?? {})].filter(Boolean)) {
    probe.replaceChildren(); $('small', '', probe).textContent = 'Ms Demir'; probe.append(text);
    w = Math.max(w, probe.offsetWidth); h = Math.max(h, probe.offsetHeight);
  }
  probe.remove();
  return [w, h];
}
function frame(width, height) {
  if (width < 100 || height < 200) return;
  const under = bar.offsetHeight ? bar.offsetHeight + 14 : 14;
  const key = `${placeKey}|${width}x${height}`;
  if (key === framed && under <= floorRoom) return;
  framed = key; floorRoom = under;
  const box3 = (x1, y1, x2, y2, z) => [new THREE.Vector3(x1, y1, z), new THREE.Vector3(x2, y2, z)];
  const boxes = [...extra, ...Object.values(things).map(corners)];
  if (placeKey === 'intro') boxes.push(box3(-2.95, 1.75, 2.95, 0, -0.9));
  if (clockFace.visible) boxes.push(box3(0.2, 2.5, 1.6, 1.1, -2.2));
  if (friend) { const p = friend.root.position; boxes.push(box3(p.x - 0.55, friend.height - 0.08, p.x + 0.55, 0, p.z)); }
  if (you?.root.visible) boxes.push(box3(home.x - 0.55, 1.7, home.x + 0.55, 0, home.z));
  const at = boxes.map(([p, q]) => { const [x1, y1] = seen(p), [x2, y2] = seen(q); return [x1, y1, x2, y2]; });
  const ys = [...at.flatMap((r) => [r[1], r[3]]), seen(new THREE.Vector3(0, 2.2, -3.2))[1]];
  const top = Math.max(...ys), tall = top - Math.min(...ys), side = Math.max(...at.flatMap((r) => [Math.abs(r[0]), Math.abs(r[2])]));
  const banner = task.hidden ? 8 : task.offsetTop + task.offsetHeight + 6;
  root.style.setProperty('--say', `${width > 1100 && height < 600 ? 290 : 430}px`);
  const [widest, highest] = longest();
  const bw = bubble.hidden ? 0 : widest + 10, bh = bubble.hidden ? 0 : Math.max(92, highest) + 4;
  const most = Math.min((width / 2 - 24) / side, height * 1.7);
  const place2 = (f, room) => room + f * top + Math.max(0, height - under - room - f * tall) * 0.6;
  // Bubble above everything, or in the top left corner if nothing that can be tapped reaches into it.
  const above = Math.max(most * 0.3, Math.min(most, (height - banner - bh - under) / tall));
  let f = above, cy = place2(above, banner + bh);
  say = { side: false, top: banner };
  for (let g = Math.min(most, (height - banner - under) / tall); g > Math.max(above * 1.02, most * 0.3); g *= 0.98) {
    const c = place2(g, banner);
    if (at.some(([x1, y1]) => width / 2 + g * x1 < 8 + bw && c - g * y1 < banner + bh)) continue;
    f = g; cy = c; say = { side: true, top: banner };
    break;
  }
  camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(height / 2 / f)); camera.aspect = width / height;
  camera.setViewOffset(width, height, 0, height / 2 - cy, width, height);
}
const screen = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * root.clientWidth, (1 - p.y) / 2 * root.clientHeight]; };
let last = performance.now(), clock = 0, stepAt = 0, frames = 0, slow = 0;
function loop(now) {
  if (handed && !root.isConnected) return;
  requestAnimationFrame(loop);
  // A device that cannot keep up draws fewer pixels and no shadows, so taps stay quick.
  if (now - last > 90) slow++; else slow = Math.max(0, slow - 1);
  if (slow > 5 && renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; renderer.setPixelRatio(0.75); scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
  const width = root.clientWidth, height = root.clientHeight;
  if (canvas.width !== Math.round(width * renderer.getPixelRatio()) || canvas.height !== Math.round(height * renderer.getPixelRatio())) renderer.setSize(width, height, false);
  camera.position.set(Math.sin(yaw) * REACH, 2.15, -1 + Math.cos(yaw) * REACH); camera.lookAt(0, 1.05, -1);
  frame(width, height);
  // The first picture comes at once; the children to choose from and the passers-by arrive one by one.
  if (frames > 2 && placeKey === 'intro' && chooser.length < LOOKS.length) {
    const i = chooser.length, kid = person(LOOKS[i]); kid.root.position.set(i - 2.5, 0, -0.9); kid.root.visible = true; scene.add(kid.root); chooser.push(kid);
  } else if (frames > 2 && placeKey !== 'intro' && walkers.length < 2) {
    const w = person(LOOKS[3 - walkers.length], 'walk'); w.root.scale.setScalar(0.85); w.root.traverse((o) => { o.castShadow = false; }); scene.add(w.root); walkers.push(w);
  }
  if (goal && you) {
    const step = goal.point.clone().sub(you.root.position).setY(0), left = step.length();
    if (left > 0.08) {
      you.root.position.addScaledVector(step.normalize(), Math.min(left, 3.4 * dt)); you.root.rotation.y = Math.atan2(step.x, step.z); you.play('walk');
      if (clock > stepAt) { stepAt = clock + 0.32; play('step_v1', 0.35); }
    } else {
      const { id } = goal; goal = null; you.play('idle'); you.root.rotation.y = 0;
      // After the visit the player steps back, so no door, card or friend stays hidden.
      if (id) { act(`t-${id}`); clearTimeout(backHome); backHome = setTimeout(() => { if (!goal) goal = { point: home.clone() }; }, 500); }
    }
  }
  you?.update(dt);
  if (friend) { friend.kid.play(K.S.step === 'right' ? 'cheer' : 'idle'); friend.kid.update(dt); friend.tag.visible = false; }
  for (const [id, thing] of Object.entries(things)) {
    if (thing.painted) continue;
    thing.root.position.y = (thing.lift || 0) + (K.S.held === id ? 0.16 : 0);
    if (thing.kid) { thing.kid.play(thing.anim || 'idle'); thing.kid.update(dt); thing.tag.quaternion.copy(camera.quaternion); }
  }
  // Other pupils pass by at the back.
  const past = spread() * depth(-2.9) + 0.5;
  walkers.forEach((w, i) => { const t = (clock * 0.5 + i * 5) % 18; w.root.position.set((t - 9) * (i ? -1 : 1), 0, -2.9 + i * 0.1); w.root.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; w.root.visible = Math.abs(t - 9) > past; w.play('walk'); w.update(dt); });
  chooser.forEach((c) => c.update(dt));
  if (!bubble.hidden) {
    const speaker = aside ? things[aside.id] : friend;
    const x = speaker ? screen(speaker.root.position.clone().setY(1.4))[0] : width / 2, half = bubble.offsetWidth / 2;
    bubble.style.left = `${say.side ? 8 : THREE.MathUtils.clamp(x, half + 8, width - half - 8) - half}px`;
    bubble.style.top = `${say.top}px`;
  }
  for (const b of spotLayer.children) {
    let box2;
    if (b.dataset.look !== undefined) { const x = (b.dataset.look - 2.5) * 1.0; box2 = [new THREE.Vector3(x - 0.45, 1.6, -0.9), new THREE.Vector3(x + 0.45, 0, -0.9)]; }
    else box2 = corners(things[b.dataset.spot]);
    // Width is read at mid height and height at the middle, so perspective does not widen boxes into each other.
    const [a, z] = box2, mid = a.clone().lerp(z, 0.5);
    const [x1] = screen(mid.clone().setX(a.x)), [x2] = screen(mid.clone().setX(z.x)), [, y1] = screen(mid.clone().setY(a.y)), [, y2] = screen(mid.clone().setY(z.y));
    Object.assign(b.style, { left: `${(x1 + x2) / 2}px`, top: `${(y1 + y2) / 2}px`, width: `${Math.max(64, x2 - x1 - 8)}px`, height: `${Math.max(64, y2 - y1)}px`, zIndex: b.classList.contains('held') ? 0 : K.S.held && !R.variant(K.S).map?.[b.dataset.spot] ? 3 : things[b.dataset.spot]?.z > -1 ? 2 : 1 });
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
render();
requestAnimationFrame(loop);
window.__GA__ = K.api;
window.__day__ = { busy: () => Boolean(goal), info: () => ({ ...renderer.info.memory, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls }) };
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
