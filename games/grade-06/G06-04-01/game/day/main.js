// The world of My Daily Adventure: draws the state of GAME_RULES and turns taps into kernel actions.
import * as THREE from '../assets/three/three.module.js';
import * as ERA from '../era-graphics.js';
import { makeKid } from './kid.js';
import { PROPS, buildPlace, disposePlace, preload, shared, WALL, card, paintedRect, PAINTED, furnish, pile, contact } from './places.js';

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
#day{position:fixed;inset:0;z-index:40;background:#cfe0ee;overflow:hidden;overflow:clip;touch-action:none;user-select:none;font-family:Quicksand,sans-serif}
#day canvas{display:block;width:100%;height:100%}
#day .top{position:absolute;z-index:3;top:8px;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 150px);display:flex;gap:12px;align-items:center;padding:8px 18px;border-radius:24px;background:#14233ff2;color:#fff;pointer-events:none}
#day .where{flex:none;padding:3px 10px;border-radius:14px;background:#ffd21f;color:#14233f;font-size:18px;font-weight:700;text-align:center;line-height:1.15}
#day .task{font-size:21px;font-weight:700;line-height:1.25;text-align:center}
#day .say{z-index:2;position:absolute;width:max-content;max-width:min(var(--say,330px),60%);padding:8px 14px;border-radius:16px;background:#fff;color:#14233f;font-size:22px;line-height:1.25;font-weight:600;box-shadow:0 4px 14px #0004;pointer-events:none}
#day .say small{display:block;font-size:18px;font-weight:700;color:#1f5aa8}
#day .say button{pointer-events:auto;display:block;margin-top:6px;min-height:48px;padding:4px 14px;border:2px solid #2f6fc4;border-radius:12px;background:#e6f1ff;color:#10305c;font:700 18px Quicksand,sans-serif}
#day .spot{position:absolute;transform:translate(-50%,-50%);border:0;background:transparent;cursor:pointer;border-radius:18px;padding:0}
#day .spot.painted{box-shadow:inset 0 0 0 3px #ffffffb0}
#day .spot:active{box-shadow:0 0 0 4px #ffffffd0}
#day .spot.done{box-shadow:0 0 0 4px #2fd07a}
#day .spot.held{box-shadow:0 0 0 4px #ffd21f}
#day .mute{position:absolute;z-index:5;top:8px;right:10px;width:52px;height:52px;border:0;border-radius:50%;background:#14233fdd;color:#fff;font-size:22px}
#day .bar{z-index:3;position:absolute;left:180px;right:12px;bottom:8px;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
#day .row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
#day button.big{pointer-events:auto;min-height:60px;min-width:84px;padding:8px 22px;border:3px solid #b8791a;border-bottom-width:7px;border-radius:14px;background:#ffe08a;color:#3a2500;font-family:inherit;font-size:23px;font-weight:700;box-shadow:0 4px 12px #0005}
#day button.big.line{border-color:#2f6fc4;background:#e6f1ff;color:#10305c;font-size:20px}
#day button.big.go{border-color:#0c4a29;background:#17703f;color:#fff}
#day button.help{outline:5px solid #fff;box-shadow:0 0 22px 8px #ffd21f}
#day .tools{z-index:3;position:absolute;left:8px;bottom:8px;display:flex;flex-direction:column;gap:6px;width:164px}
#day .tools button{min-height:48px;padding:4px 10px;border:2px solid #fff8;border-radius:24px;background:#14233fe6;color:#fff;font-family:inherit;font-size:18px;font-weight:700;white-space:nowrap}
#day .why{max-width:min(900px,100%);padding:7px 14px;border-radius:14px;background:#fff3cd;color:#4a3200;font-size:19px;font-weight:600;text-align:center}
#day .sentence{min-width:260px;padding:6px 18px;border-radius:12px;background:#fffdf5;border:2px dashed #14233f;color:#14233f;font-size:24px;font-weight:700;text-align:center}
#day .end{z-index:4;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(600px,92%);padding:22px;border-radius:24px;background:#fffdf5f5;color:#14233f;text-align:center;box-shadow:0 10px 40px #0006}
#day .end h2{margin:0 0 10px;font-size:28px}
#day .end p{margin:6px 0 10px;font-size:19px}
@media (max-height:620px){#day .bar{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:12px}#day .why{width:100%}#day .sentence{min-width:200px}}
#day [hidden]{display:none!important}
[data-ga-history-container],[data-ga-run-history],[data-ga-history],[data-ga-history-label]{display:none!important}`;
const root = $('div', '', document.body); root.id = 'day';
const top = $('div', 'top', root), where = $('div', 'where', top), task = $('div', 'task', top); task.setAttribute('role', 'status'); task.dataset.gaGoal = '';
const mute = $('button', 'mute', root); mute.type = 'button'; mute.id = 'mute'; mute.textContent = '🔊'; mute.setAttribute('aria-label', 'Sesi kapat veya aç'); mute.setAttribute('aria-pressed', 'false');
const bubble = $('div', 'say', root);
const spotLayer = $('div', '', root);
spotLayer.style.cssText = 'position:absolute;left:0;top:0;z-index:1';
const bar = $('div', 'bar', root), whyBox = $('div', 'why', bar), sentence = $('div', 'sentence', bar), row = $('div', 'row', bar), tools = $('div', 'tools', root);
whyBox.setAttribute('role', 'status');
const endBox = $('div', 'end', root); endBox.hidden = true;

// ---- sound: hall noise, steps, taps, a real bell (our own files and oscillators) and a real English voice ----
let muted = false, audio = null, hall = null;
const play = (name, volume = 0.6) => { if (muted || !audio) return; const a = new Audio(`assets/audio/day/${name}.ogg`); a.volume = volume; a.play().catch(() => {}); };
function wake() {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  hall = new Audio('assets/audio/day/ambience-yard.ogg'); hall.loop = true; hall.volume = 0.08; if (!muted) hall.play().catch(() => {});
}
function ding() {
  if (muted || !audio) return;
  for (const [f, v] of [[880, 0.16], [2212, 0.07], [3520, 0.03]]) {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime;
    o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.001, at + 1.4);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + 1.5);
  }
}
// The device's own English voice (offline on Android). Without one, a listening task is read and counted as reading.
const synth = window.speechSynthesis;
let voice = null, voiceBroken = false;
function findVoice() {
  const list = synth?.getVoices?.() ?? [], en = list.filter((v) => /^en([-_]|$)/i.test(v.lang));
  voice = en.find((v) => v.localService && /en[-_](GB|US)/i.test(v.lang)) || en.find((v) => v.localService) || en[0] || null;
}
findVoice(); synth?.addEventListener?.('voiceschanged', () => { findVoice(); if (voice && K.S) render(); });
const canSpeak = () => Boolean(voice) && !voiceBroken && !muted;
function speak(text) {
  if (!canSpeak()) return;
  // A device whose voice fails must never stop the game: the task is then read.
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = voice.lang; u.rate = 0.85;
    try { u.voice = voice; } catch { /* the language alone picks a voice */ }
    u.onerror = (e) => { if (!['interrupted', 'canceled', 'not-allowed'].includes(e.error)) { voiceBroken = true; render(); } };
    synth.speak(u);
  } catch { voiceBroken = true; queueMicrotask(render); }
}
const setMuted = (value) => { muted = !!value; mute.textContent = muted ? '🔇' : '🔊'; mute.setAttribute('aria-pressed', String(muted)); if (muted) synth?.cancel(); if (hall) { if (muted) hall.pause(); else hall.play().catch(() => {}); } };

// ---- scene ----
const renderer = new THREE.WebGLRenderer({ antialias: true });
// ERA graphics kit: soft shadows, filmic tone mapping; painted pictures and texts opt out of the tone mapping.
ERA.configureRenderer(THREE, renderer, { quality: 'HIGH', exposure: 1.12 });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe0ee);
scene.add(new THREE.HemisphereLight(0xfff6e0, 0x8a6a4a, 1.7));
const sun = new THREE.DirectionalLight(0xfff0d0, 1.5); sun.position.set(-3, 6, 4); ERA.configureDirectionalShadow(sun, { quality: 'HIGH', maxTextureSize: 1024, bounds: { left: -5, right: 5, top: 5, bottom: -5 }, normalBias: 0.02 }); scene.add(sun);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
const REACH = 4.4;

// A small golden star that shows where to start when the child needs help.
const spark = new THREE.Group(); scene.add(spark); spark.visible = false;
{
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? 0.07 : 0.16; shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); }
  spark.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: 0xffd21f, side: THREE.DoubleSide, toneMapped: false })));
}

let place = null, placeKey = '', placeName = '', you = null, youLook = -1, friend = null, things = {}, extra = [], chooser = [], counter = null;
let goal = null, friendGoal = null, yaw = 0, view = 0, spoken = '', classic = null, childName = '', backHome = 0, aside = null, effects = [], lastDemo = '';
const home = new THREE.Vector3(2.2, 0, -0.9), friendHome = new THREE.Vector3(-1.3, 0, -0.9);
const clockFace = new THREE.Group(); scene.add(clockFace);
function drawClock(s, alarm) {
  for (const child of [...clockFace.children]) { child.geometry.dispose(); child.material.map?.dispose(); child.material.dispose(); clockFace.remove(child); }
  const flat = (geometry, color, z = 0) => { const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, toneMapped: false })); m.position.z = z; clockFace.add(m); return m; };
  if (alarm) {
    for (const x of [-0.4, 0.4]) { flat(new THREE.SphereGeometry(0.2, 20, 12), 0xe8b23a, -0.1).position.set(x, 0.6, -0.1); const foot = flat(new THREE.BoxGeometry(0.1, 0.36, 0.1), 0x8a5228); foot.position.set(x, -0.68, 0); foot.rotation.z = x * 0.8; }
    flat(new THREE.CircleGeometry(0.74, 48), 0xd9483b, -0.02);
  }
  flat(new THREE.CircleGeometry(0.62, 40), 0xfff9eb);
  flat(new THREE.TorusGeometry(0.63, 0.05, 8, 48), 0x14233f);
  for (let n = 1; n <= 12; n++) { const t = card(String(n), 0.14, 0.12, '#fff9eb', 0.9, '#14233f'); t.position.set(Math.sin(n * Math.PI / 6) * 0.47, Math.cos(n * Math.PI / 6) * 0.47, 0.01); clockFace.add(t); }
  const hand = (angle, length, width, color) => { const geometry = new THREE.BoxGeometry(width, length, 0.02); geometry.translate(0, length / 2, 0.03); flat(geometry, color).rotation.z = -angle; };
  hand((s.hour % 12 + s.min / 60) * Math.PI / 6, 0.28, 0.08, 0x14233f);
  hand(s.min * Math.PI / 30, 0.42, 0.04, 0xd9483b);
  clockFace.position.set(0, alarm ? 1.25 : 1.6, -2.2); clockFace.scale.setScalar(1.15);
}

const tags = new Map();
function makePerson(id) {
  const [label, look] = PEOPLE[id], kid = person(look), height = 1.45 * (look.scale || 1) + 0.46;
  if (!tags.has(id)) { const tag = card(label, 0.82, 0.25, '#ffffff', 0.76); tag.position.y = height - 0.1; kid.root.add(tag); tags.set(id, tag); }
  if (!kid.root.userData.patch) { kid.root.userData.patch = contact(0.8, 0.6); kid.root.add(kid.root.userData.patch); }
  const tag = tags.get(id); tag.visible = true;
  kid.root.position.set(0, 0, 0); kid.root.rotation.set(0, 0, 0);
  return { id, kid, root: kid.root, tag, height, width: 0.82 };
}
function makeThing(id, prop = id, state) {
  const g = new THREE.Group(); PROPS[prop](g, state);
  const size = new THREE.Box3().setFromObject(g);
  g.add(contact(Math.max(0.5, size.max.x - size.min.x) * 1.15, 0.7));
  return { id, root: g, min: size.min.clone(), max: size.max.clone(), width: size.max.x - size.min.x };
}
// Figures step out and wait for their next turn; furniture and what a figure held are freed.
function leave(thing) {
  if (thing.painted) return;
  if (!thing.kid) { disposePlace(thing.root); return; }
  for (const held of thing.held ?? []) disposePlace(held);
  thing.root.removeFromParent();
}
// A row of things side by side, each with its own width, centred on the scene.
function lineUp(list, z, shift = 0, gap = 0.16) {
  let at = -(list.reduce((sum, t) => sum + t.width, 0) + gap * (list.length - 1)) / 2;
  for (const t of list) { t.x = at + t.width / 2 + shift; t.z = z; t.lift = 0; at += t.width + gap; t.root.position.set(t.x, 0, z); t.homeAt = [t.x, z]; place.add(t.root); things[t.id] = t; }
}
// What a spoken sentence names stands in the scene, also when the answer is given with word cards.
const SCENERY = {
  'How do you go to school?': ['how_walk'], 'How does Leo go to school?': ['leo', 'how_bus'], 'It’s very hot today.': ['window'], 'Do you need something?': ['bottle'],
  'Whose notebook is it?': ['maya', 'notebook'], 'Whose bottle is it?': ['leo', 'bottle'],
  'Why do you like the art club?': ['easel'], 'Why do you like music?': ['drum'],
};
// Things that belong to the wall, with how far above the floor they hang.
const IN_WALL = { window: 0.42, door: 0 };
// Each of these tasks has its own place for things. 'move': what is carried waits on a shelf on the wall and
// the child takes it down. 'back': what is aimed at hangs on the wall and the child hangs things there.
const ARRANGE = { card: ['move', 2.2], seat: ['move', 1.5], give: ['move', 2.2], tools: ['move', 2.2], deliver: ['move', 1.5], pack: ['move', 1.35], pin: ['back', 0.55], clash: ['back', 0.42], week: ['back', 0.62], often: ['back', 0.62] };
function toWall(list, lift, size = 1.5) {
  for (const thing of list) {
    const far = (REACH - 1 + 3.02) / (REACH - 1 - thing.z);
    thing.x *= far; thing.z = -3.02; thing.wall = true; thing.root.scale.setScalar(size);
    thing.lift = lift - (thing.root.userData.base ?? 0) * size;
    if (thing.root.userData.stool) thing.root.userData.stool.visible = false;
    thing.root.children.at(-1).visible = false;
    thing.root.position.set(thing.x, thing.lift, thing.z); thing.homeAt = [thing.x, thing.z];
  }
}
// A real wooden shelf with two brackets under the things that wait on the wall.
function wallShelf(list, y) {
  const from = Math.min(...list.map((t) => t.x - t.width * 0.6)), to = Math.max(...list.map((t) => t.x + t.width * 0.6));
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x8a5228, roughness: 0.7 });
  const plank = new THREE.Mesh(new THREE.BoxGeometry(to - from + 0.3, 0.09, 0.45), wood); plank.position.set((from + to) / 2, y - 0.045, -2.98); plank.castShadow = true; g.add(plank);
  for (const x of [from + 0.1, to - 0.1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.3), wood); arm.position.set(x, y - 0.24, -3.05); g.add(arm); }
  // A calm panel behind them, so that they stand out from whatever is painted on the wall.
  const panel = card('', to - from + 0.3, 1.05, '#fff6e0'); panel.position.set((from + to) / 2, y + 0.5, -3.14); g.add(panel);
  place.add(g);
}
function arrange(t, front, back) {
  const [mode, height] = ARRANGE[t.id] ?? [];
  if (!mode) return;
  const made = (ids) => ids.map((id) => things[id]).filter((x) => x && !x.painted && !x.kid);
  if (mode === 'move') {
    const list = made(front);
    if (!list.length) return;
    const stays = back.map((id) => things[id]).filter(Boolean);
    if (stays.length) lineUp(stays, -1.1, 0, stays.length > 2 ? 0.25 : 0.7);
    // A standing board needs no posts on a shelf.
    for (const thing of list) if (thing.id === 'map') { thing.root.children.slice(0, 2).forEach((part) => { part.visible = false; }); thing.root.userData.base = 0.74; }
    toWall(list, height); wallShelf(list, height);
  } else {
    const list = made(back);
    // Posts are not needed on a wall.
    for (const thing of list) thing.root.children.slice(0, thing.id.startsWith('h') ? 1 : 2).forEach((part) => { part.visible = false; });
    toWall(list, height, t.id === 'clash' ? 1.75 : 1.3);
    for (const thing of list) thing.lift = thing.id.startsWith('h') ? 0.42 : height, thing.root.position.y = thing.lift;
    // The two boxes of the poster hang on the bare wall left and right of the doors, so no door picture is covered.
    if (t.id === 'pin' && list.length === 2) {
      const [left, right] = [...list].sort((p, q) => p.x - q.x), unit = (right.x - left.x) / 0.127;
      for (const [thing, at] of [[left, -0.3], [right, 0.3]]) { thing.x = at * unit; thing.root.position.x = thing.x; thing.homeAt = [thing.x, thing.z]; }
    }
    const carried = front.map((id) => things[id]).filter(Boolean);
    if (carried.length) lineUp(carried, -0.7, 0, 0.6);
  }
}
function populate(t, q) {
  for (const thing of Object.values(things)) leave(thing);
  things = {}; counter = null;
  if (friend) friend.root.removeFromParent();
  friend = null;
  if (!q) return;
  const where = q.place || t.place, state = R.sceneState(q.say);
  const targets = ['words', 'say', 'clock'].includes(q.type) ? [] : q.spots.filter((id) => id !== 'clear' && id !== 'ok');
  const painted = targets.filter((id) => paintedRect(where, id));
  for (const id of painted) { const [a, b] = paintedRect(where, id); things[id] = { id, painted: true, rect: [a, b], x: (a.x + b.x) / 2, z: -2.7 }; }
  const front = q.type === 'pairs' ? Object.keys(q.map) : [];
  const back = targets.filter((id) => !front.includes(id) && !painted.includes(id));
  if (SCENERY[q.say]) lineUp(SCENERY[q.say].map((id) => (PEOPLE[id] ? makePerson(id) : makeThing(id))), -1.2, 0, 0.3);
  else if (q.type === 'count') {
    lineUp(targets.map((id) => makeThing(id, `${q.unit}_${id}`)), -0.7, 0, 1.75);
    // The things to count with are small: they stand larger and nearer, for low screens too.
    if (q.unit !== 'step') for (const id of targets) { const t = things[id]; t.root.scale.setScalar(1.35); t.width *= 1.35; }
    // The stepping button waits in front of the path, not over its squares.
    if (q.unit === 'step') { const sign = things.one; sign.root.scale.setScalar(0.8); sign.z = -0.4; sign.root.position.set(0, 0, -0.4); sign.homeAt = [0, -0.4]; sign.x = 0; }
    counter = { unit: q.unit, n: -1, group: null };
  } else if (front.length) {
    const made = (id) => (PEOPLE[id] ? makePerson(id) : makeThing(id, id, state[id]));
    const moved = front.map(made), stays = back.map(made);
    const wide = [...moved, ...stays].reduce((sum, t) => sum + t.width, 0) + 0.2 * (front.length + back.length - 1);
    // One row when it fits. Otherwise the low row stands in front, so that nothing hides what is behind it:
    // friends wait behind the tables and corners, things wait in front of their owners.
    if (wide <= 4.8) lineUp([...moved, ...stays], -1.1, 0, 0.2);
    else {
      const swap = front.every((id) => PEOPLE[id]) && back.every((id) => !PEOPLE[id]);
      lineUp(swap ? moved : stays, -2.2, 0, 0.45); lineUp(swap ? stays : moved, -0.45, 0, 0.3);
    }
  } else {
    const list = back.map((id) => (PEOPLE[id] ? makePerson(id) : makeThing(id, id, state[id])));
    lineUp(list, -1.2, 0, q.cast ? 0.2 : 0.28);
  }
  arrange(t, front, back);
  for (const [id, lift] of Object.entries(IN_WALL)) {
    const thing = things[id]; if (!thing || thing.painted) continue;
    // Moved back to the wall along the line of sight, and as much larger, so that it looks as big as before.
    const far = (REACH - 1 + 3.08) / (REACH - 1 - thing.z);
    thing.x *= far; thing.z = -3.08; thing.lift = lift; thing.homeAt = [thing.x, thing.z]; thing.wall = true;
    thing.root.position.set(thing.x, lift, thing.z); thing.root.scale.setScalar(1.3); thing.root.children.at(-1).visible = false;
  }
  for (const [id, [anim, held]] of Object.entries(q.cast || {})) {
    const thing = things[id]; if (!thing?.kid) continue;
    thing.anim = anim; thing.held = [];
    // What a friend is doing is shown with the real thing in their hands.
    if (anim === 'sit') { const chair = new THREE.Group(); PROPS.chair(chair); chair.scale.setScalar(0.85); chair.position.z = -0.1; thing.root.add(chair); thing.held.push(chair); }
    // Shouting and running are also drawn: arcs of sound beside the mouth, speed lines behind the runner.
    if (anim === 'shout' || anim === 'run') {
      const g = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: 0x14233f, toneMapped: false }), k = (thing.height - 0.46) / 1.45;
      if (anim === 'shout') for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1 + i * 0.085, 0.018, 6, 16, 1.5), ink); arc.position.set(side * 0.3, 1.08 * k, 0.3); arc.rotation.z = side > 0 ? -0.75 : Math.PI - 0.75; g.add(arc); }
      else for (let i = 0; i < 3; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.3 - (i % 2) * 0.08, 0.028, 0.01), ink); bar.position.set(-0.52 - (i % 2) * 0.05, (0.5 + i * 0.24) * k, 0); g.add(bar); }
      thing.root.add(g); thing.held.push(g);
    }
    if (held) {
      const g = new THREE.Group();
      if (held === 'apple') { PROPS.apple(g); g.position.set(0.14, 1.06, 0.24); }
      else { const open = new THREE.Group(); for (const s of [-1, 1]) { const page = card('', 0.2, 0.28, '#fff6e0'); page.position.set(s * 0.1, 0, 0); page.rotation.y = -s * 0.35; open.add(page); const back = card('', 0.22, 0.3, '#d9483b'); back.position.set(s * 0.105, 0, -0.012); back.rotation.y = -s * 0.35; open.add(back); } open.rotation.x = -0.35; g.add(open); g.position.set(0, anim === 'sit' ? 0.66 : 0.78, 0.3); }
      thing.root.add(g); thing.held.push(g);
    }
  }
  for (const thing of Object.values(things)) if (!thing.painted) thing.rest = { x: thing.root.position.x, y: thing.lift || 0, z: thing.root.position.z, size: thing.root.scale.x, stool: thing.root.userData.stool?.visible };
  friend = makePerson(q.who); place.add(friend.root);
  // The standing path of the stepping game is wider than its button.
  const wide = Math.max(1.1, q.unit === 'step' ? 1.95 : 0, ...Object.values(things).filter((x) => !x.painted).map((x) => Math.abs(x.x) + x.width / 2));
  friendHome.set(-clearOf(-1.0, wide), 0, -1.0);
  friend.root.position.copy(friendHome);
}
const still = new THREE.PerspectiveCamera(); still.position.set(0, 2.15, REACH - 1); still.lookAt(0, 2.15, -1); still.updateMatrixWorld();
const seen = (p) => { const v = p.clone().applyMatrix4(still.matrixWorldInverse); return [v.x / -v.z, v.y / -v.z]; };
function corners(thing) {
  if (thing.painted) return thing.rect;
  const p = thing.root.position;
  if (thing.kid) return [new THREE.Vector3(p.x - 0.4, thing.height, p.z), new THREE.Vector3(p.x + 0.4, 0, p.z)];
  const k = thing.root.scale.x;
  return [new THREE.Vector3(p.x + thing.min.x * k, p.y + thing.max.y * k, p.z), new THREE.Vector3(p.x + thing.max.x * k, p.y + Math.max(0, thing.min.y) * k, p.z)];
}
// Where a figure stands just outside the things, whatever the painting behind shows.
function clearOf(z, wide) {
  const painted = Object.values(things).filter((x) => x.painted).flatMap(corners).map((p) => Math.abs(seen(p)[0]));
  const depth = REACH - 1 - z + 0.25;
  return Math.min(3.5, Math.max(wide + 0.55, painted.length ? Math.max(...painted) * depth + 0.45 : 0));
}
// Things already put somewhere stay where they were put.
const SURFACE = { shelf: 1.07, box: 0.1, desk: 0.66, chair: 0.49, red: 0.66, blue: 0.66, single: 0.66, group: 0.59, bag: 0.52 };
// A thing flies from where it is to where it belongs; a ball is thrown high and turns.
function fly(thing, x, y, z, size, high = 0.45) {
  const from = thing.root.position.clone(), was = thing.root.scale.x, to = new THREE.Vector3(x, y, z);
  thing.lift = y;
  if (calm || from.distanceTo(to) < 0.05) { thing.root.position.copy(to); thing.root.scale.setScalar(size); return; }
  thing.flying = true;
  effects.push({ t: 0, long: 0.6, run: (p) => {
    thing.root.position.lerpVectors(from, to, p); thing.root.position.y += Math.sin(p * Math.PI) * high;
    thing.root.scale.setScalar(was + (size - was) * p); if (thing.id === 'ball') thing.root.rotation.z = p * Math.PI * 4;
    if (p >= 1) { thing.flying = false; thing.root.rotation.z = 0; }
  } });
}
const stoolOf = (thing, on) => { if (thing.root.userData.stool) thing.root.userData.stool.visible = on; };
function settle(s, q) {
  if (q?.type === 'multi') for (const thing of Object.values(things)) {
    // A chosen day or friend carries a tick.
    if (!thing.tick) { thing.tick = card('✓', 0.26, 0.26, '#17703f', 0.8, '#ffffff'); thing.tick.position.set(0.24, thing.kid ? thing.height - 0.45 : thing.max.y - 0.06, 0.14); thing.root.add(thing.tick); (thing.held ??= []).push(thing.tick); }
    thing.tick.visible = s.seq.includes(thing.id);
  }
  if (!q || q.type !== 'pairs') return;
  const n = {};
  for (const thing of Object.values(things)) if (!thing.painted && q.map[thing.id] !== undefined && !s.seq.includes(thing.id) && s.held !== thing.id) {
    const rest = thing.rest;
    stoolOf(thing, rest.stool); thing.placed = false;
    if (thing.carried) { thing.carried = false; fly(thing, rest.x, rest.y, rest.z, rest.size); }
    else if (!thing.flying) { thing.root.position.set(rest.x, rest.y, rest.z); thing.root.scale.setScalar(rest.size); thing.lift = rest.y; }
  }
  for (const id of s.seq) {
    const thing = things[id], to = things[q.map[id]], at = n[q.map[id]] = (n[q.map[id]] || 0) + 1, side = at === 1 ? -1 : at === 2 ? 1 : 0;
    let spot, size = thing.root.scale.x, high = 0.45;
    if (thing.kid) {
      // A friend stands behind the table or beside the corner.
      const beside = ['easel', 'drum', 'goal'].includes(to.id);
      spot = [to.x + (beside ? 0.45 : side * 0.5), 0, to.z + (beside ? 0.25 : -0.5)]; size = 1;
    } else {
      stoolOf(thing, false); size = 0.72;
      const base = thing.root.userData.base ?? 0;
      if (to.kid) { size = 0.66; spot = [to.x + 0.4, 0.5 - base * size, to.z + 0.3]; }
      else if (to.wall) { size = 0.9; spot = [to.x + side * 0.1, Math.max(0, to.lift - 0.05) - base * size, to.z + 0.25]; }
      else if (SURFACE[to.id] !== undefined) {
        if (to.id === 'bag') size = 0.45;
        if (id === 'ball' && to.id === 'box') high = 1.1;
        spot = [to.x + side * (to.id === 'bag' ? 0.16 : 0.27), SURFACE[to.id] - base * size, to.z + (to.id === 'bag' ? 0.02 : 0.12)];
      } else { size = 0.66; spot = [to.x + side * 0.28, 0, to.z + 0.55]; }
    }
    if (!thing.placed) { thing.placed = true; thing.carried = false; fly(thing, ...spot, size, high); }
    else if (!thing.flying) { thing.root.position.set(...spot); thing.root.scale.setScalar(size); thing.lift = spot[1]; }
  }
}
// What the child picked up is really carried: it goes with them to where they walk.
function carry(thing, dt) {
  const at = you.root.position, k = calm ? 1 : 1 - Math.exp(-12 * dt), base = thing.root.userData.base ?? 0;
  thing.carried = true;
  if (thing.kid) { thing.root.position.lerp(new THREE.Vector3(at.x - 0.6, 0, at.z - 0.75), k); return; }
  stoolOf(thing, false);
  const size = 0.75;
  thing.root.scale.setScalar(size);
  thing.root.position.lerp(new THREE.Vector3(at.x, 0.72 - base * size, at.z + 0.34), k);
}
function makeYou(index) {
  if (youLook === index && you) return;
  you?.root.removeFromParent(); you = person(LOOKS[index]); youLook = index; scene.add(you.root);
}

// ---- actions, events, save ----
const snapshot = () => ({ ...K.api.snapshot(), events: [] });
function save() {
  const data = { ...snapshot(), ...(classic ? { classic } : {}) };
  bridge.emit('save', { snapshot: data });
  if (!bridge.embedded) try { localStorage.setItem(SAVE, JSON.stringify(data)); } catch { /* private mode */ }
}
function act(action) {
  const before = { step: K.S.step, held: K.S.held };
  if (!K.api.step(action)) return;
  task.dataset.gaConfirmed = action;
  const after = K.api.state();
  let wrong = false, right = false;
  for (const e of after.events) { bridge.emit(e.type, e.payload); if (e.type === 'attempt') { if (e.payload.correct) right = true; else wrong = true; } if (e.type === 'level_completed') play('level-complete'); }
  const id = action.slice(2);
  // The thing itself answers: the bell rings, the window opens, the plants lift their leaves.
  if (action === 't-bell' && !wrong) { ding(); effects.push({ t: 0, long: 1.4, run: (p) => { const swing = things.bell?.root.userData.ring; if (swing) swing.rotation.z = Math.sin(p * 22) * 0.55 * (1 - p); } }); }
  else if (wrong) play('try-again', 0.5);
  else if (after.step === 'right' && before.step !== 'right') play('correct_v1', 0.5); else play('ui-tap_v1', 0.4);
  if (right || (action.startsWith('t-') && after.seq.includes(id))) {
    // A small squash and stretch: the thing answers the touch.
    const hit = things[id]?.root;
    if (hit && !calm) { const size = hit.scale.x; effects.push({ t: 0, long: 0.45, run: (k) => { const q = Math.sin(k * Math.PI * 3) * (1 - k) * 0.14, base = hit.scale.x || size; hit.scale.set(base, base * (1 + q), base); } }); }
    things[id]?.root?.userData.open?.();
    things[id]?.root?.userData.water?.(); things[id]?.root?.userData.wipe?.();
    if (before.held === 'can') things.plants?.root.userData.water?.();
  }
  save(); render();
  if (!calm) answer(action, id, before, after, right);
}
// Small drops that fall from the can onto the plant.
function water(x, z) {
  const g = new THREE.Group(), drop = new THREE.MeshBasicMaterial({ color: 0x3fa9f5 });
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), drop); g.add(d); }
  place.add(g);
  effects.push({ t: 0, long: 1.5, run: (p) => { g.children.forEach((d, i) => { const k = (p * 4 + i / 14) % 1; d.position.set(x + (i % 3 - 1) * 0.05 + k * 0.12, 0.95 - k * 0.6, z); d.visible = p < 1; }); } });
}
// A door really opens: the painted door swings on its hinge and shows the room behind.
function openDoor(id) {
  const [a, b] = paintedRect('corridor', id), r = PAINTED.corridor[id], w = b.x - a.x, h = a.y - b.y;
  const map = shared('corridor').clone(); map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping; map.repeat.set(r[2] - r[0], r[3] - r[1]); map.offset.set(r[0], 1 - r[3]); map.needsUpdate = true;
  const g = new THREE.Group(); g.position.set(a.x, b.y, WALL.z + 0.02);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x3a2a3c, toneMapped: false })); dark.position.set(w / 2, h / 2, 0); g.add(dark);
  const hinge = new THREE.Group(); hinge.position.z = 0.01; g.add(hinge);
  const leaf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false, side: THREE.DoubleSide })); leaf.position.set(w / 2, h / 2, 0); hinge.add(leaf);
  place.add(g);
  effects.push({ t: 0, long: 0.8, run: (p) => { hinge.rotation.y = -1.25 * p; } });
}
function answer(action, id, before, after, right) {
  const thing = things[id];
  // A counted pencil or book flies from the small stand into the pile.
  if (counter && counter.unit !== 'step' && (action === 't-ten' || action === 't-one') && thing) {
    const g = new THREE.Group(); PROPS[`${counter.unit}_${id}`](g); g.userData.stool.visible = false; place.add(g);
    const from = thing.root.position.clone(), to = new THREE.Vector3(id === 'ten' ? -0.45 : 0.4, 0.45 - 0.34, -1.6);
    effects.push({ t: 0, long: 0.55, run: (p) => { g.position.lerpVectors(from, to, p); g.position.y += Math.sin(p * Math.PI) * 0.9; if (p >= 1) disposePlace(g); } });
  }
  // A day card turns round when it is chosen.
  if (action.startsWith('t-') && ['mon', 'tue', 'wed', 'thu', 'fri'].includes(id) && thing) effects.push({ t: 0, long: 0.5, run: (p) => { thing.root.rotation.y = Math.sin(p * Math.PI * 2) * 0.9; } });
  if (!right) return;
  if (placeName === 'corridor' && thing?.painted) openDoor(id);
  // A friend starts the job with what they were given.
  const to = things[id];
  if (before.held && to?.kid) {
    to.anim = { can: 'push', sponge: 'wave', books: 'hug', paper: 'point' }[before.held] ?? to.anim;
    if (before.held === 'can') { const g = new THREE.Group(); PROPS.plants(g); g.userData.stool.visible = false; g.position.set(to.x + 0.55, -0.3, to.z + 0.45); g.scale.setScalar(0.8); place.add(g); water(to.x + 0.5, to.z + 0.5); setTimeout(() => g.userData.water(), 900); }
    if (before.held === 'sponge') { const g = new THREE.Group(); PROPS.board(g); g.position.set(to.x + 0.75, 0, to.z - 0.25); g.scale.setScalar(0.62); place.add(g); setTimeout(() => g.userData.wipe(), 900); }
  }
  if (action === 't-bottle' && you) { you.play('drink'); }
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
  if (q.lines?.[id] && !s.held) { aside = { id, text: q.lines[id] }; spoken = ''; render(); if (!(id in (q.map ?? {}))) return; } else if (!s.held) aside = null;
  walkTo(id);
}
function endScreen(s) {
  endBox.hidden = false; endBox.replaceChildren();
  $('h2', '', endBox).textContent = `Aferin${childName ? `, ${childName}` : ''}! Okul günün bitti. 🌙`;
  const clean = s.records.filter((r) => r.clean).length;
  $('p', '', endBox).textContent = 'Bugün yol tarif ettin, izin istedin, eşyaları sahiplerine verdin, sınıfta yardım ettin ve evini topladın.';
  $('p', '', endBox).textContent = `${s.records.length} işin ${clean} tanesini ilk denemede, yardım almadan yaptın.`;
}
const PHASE = { model: 'önce izle', guided: 'birlikte', independent: 'tek başına', transfer: 'yeni yerde' };

let onward = 0;
function render() {
  const s = K.api.state();
  if (s.step !== 'intro') makeYou(s.look);
  const intro = s.step === 'intro', done = Boolean(s.done), t = intro || done ? null : R.task(s), q = t ? R.variant(s) : null;
  // A listening task without a voice (or with the sound off) is read instead, and counted as reading.
  if (q?.listen && !s.read && s.step === 'play' && !canSpeak()) { act('read'); return; }
  const key = intro ? 'intro' : done ? 'end' : `${R.taskId(s)}-${s.tries}`;
  if (key !== placeKey) {
    const nextPlace = intro ? 'corridor' : done ? 'bedroom' : q.place || t.place;
    if (place) { populate(null, null); disposePlace(place); }
    place = buildPlace(nextPlace); scene.add(place); placeKey = key; placeName = nextPlace;
    populate(t, q);
    goal = friendGoal = null; aside = null; effects = []; extra = [];
    if (t) extra.push(...furnish(place, t.id));
    if (t?.id === 'table') { const table = card('9:00  Maths\n10:00  English\n11:00  Music', 1.7, 0.86, '#ffffff', 0.74); table.position.set(0, 2.15, -2.6); place.add(table); extra.push([new THREE.Vector3(-0.85, 2.58, -2.6), new THREE.Vector3(0.85, 1.72, -2.6)]); }
    const wide = Math.max(1.1, counter?.unit === 'step' ? 1.95 : 0, ...Object.values(things).filter((x) => !x.painted).map((x) => Math.abs(x.x) + x.width / 2));
    home.set(done ? 0 : Object.keys(things).length ? clearOf(-0.8, wide) : 2.2, 0, done ? -0.4 : -0.8);
    you?.root.position.copy(home); you?.root.rotation.set(0, 0, 0); framed = '';
  }
  settle(s, q);
  if (counter && counter.n !== s.n) {
    if (counter.group) disposePlace(counter.group);
    counter.n = s.n; counter.group = new THREE.Group(); counter.group.position.z = counter.unit === 'step' ? -1.5 : -1.7; pile(counter.group, counter.unit, s.n); place.add(counter.group);
  }
  // A chosen child may be one of the choosers, so only the others are taken away.
  if (!intro && chooser.length) { chooser.forEach((c) => { if (c !== you) c.root.removeFromParent(); }); chooser = []; }
  if (you) { you.root.visible = !intro; if (!intro && !you.root.parent) scene.add(you.root); }
  clockFace.visible = q?.type === 'clock';
  if (clockFace.visible) drawClock(s.step === 'demo' ? { hour: 7, min: 0 } : s, t.id === 'alarm');

  row.replaceChildren(); spotLayer.replaceChildren(); tools.replaceChildren();
  endBox.hidden = true;
  top.hidden = bubble.hidden = done;
  if (done) { whyBox.hidden = sentence.hidden = true; synth?.cancel(); endScreen(s); return; }

  where.hidden = intro;
  if (t) { const n = R.DAY.findIndex((d) => d.level === t.level) + 1; where.textContent = `${n}/${R.DAY.length} · ${PHASE[t.phase]}`; }
  // Without a voice (or once the words are shown) an announcement is read, so the bar says so.
  task.textContent = intro ? `Merhaba${childName ? ` ${childName}` : ''}! Okulda bir gün geçireceksin. Bir çocuk seç, sonra güne başla.`
    : s.step === 'demo' ? q.demo.tr : s.step === 'right' ? 'Harika, doğru yaptın!' : R.together(s) && s.step === 'play' && R.atFirstStep(s) ? `Birlikte: ${q.join}` : R.together(s) && q.type === 'tap' ? `Birlikte: ${q.join}` : !canSpeak() || s.read ? q.tr.replace('Anonsu dinle', 'Anonsu oku') : q.tr;
  const line = intro ? `Good morning${childName ? `, ${childName}` : ''}!` : s.step === 'demo' ? q.demo.say : s.step === 'right' ? 'Great, thank you!' : aside ? aside.text : q.say;
  const speakerId = intro ? '' : aside && s.step === 'play' ? aside.id : q.who;
  const hidden = Boolean(q?.listen && !s.read && s.step === 'play' && !aside);
  const signature = `${speakerId}|${line}|${hidden}`;
  if (signature !== spoken) {
    spoken = signature; bubble.replaceChildren();
    if (speakerId) $('small', '', bubble).textContent = PEOPLE[speakerId][0];
    if (hidden) {
      bubble.append('🔊 Dinle…');
      const b = button(bubble, 'read', 'Yazıyı göster (okuma sayılır)', null, '');
      b.lang = 'tr';
    } else { const text = $('span', '', bubble); text.lang = 'en'; text.textContent = line; }
    speak(line);
  }
  whyBox.hidden = !s.msg; whyBox.textContent = s.msg || '';
  sentence.hidden = !(q && (q.type === 'words' || q.type === 'count') && s.step === 'play');
  if (q?.type === 'words') sentence.textContent = s.seq.join(' ') || '✍️ ………';
  if (q?.type === 'count') sentence.textContent = q.unit === 'step' ? `Yürüdüğün kare: ${s.n}` : `${q.unit === 'pencil' ? 'Kutudaki kalem' : 'Masadaki kitap'}: ${s.n}`;

  const listen = () => { if (!(q?.listen)) aside = null; spoken = ''; render(); };
  if (intro) {
    LOOKS.forEach((_, i) => { const b = button(spotLayer, `look-${i}`, '', null, 'spot'); b.dataset.look = i; b.setAttribute('aria-label', `${i + 1}. görünüm`); if (i === s.look) b.classList.add('done'); });
    button(row, 'start', 'Güne başla ▶', null, 'big go').dataset.gaPrompt = 'start';
    button(tools, 'listen', '↻ Tekrar dinle', listen, '');
    return;
  }
  button(tools, 'listen', canSpeak() ? '↻ Tekrar dinle' : '↻ Tekrar oku', listen, '');
  if (s.step === 'demo') {
    button(row, 'go', 'Sıra bende ▶', null, 'big go');
    if (q.demo.spot && lastDemo !== key) { lastDemo = key; const to = things[q.demo.spot]; if (to) friendGoal = { point: new THREE.Vector3(to.x, 0, to.painted ? -2.3 : to.z + 0.55), back: false }; }
    // Without a place to walk to, the friend shows the words with a gesture.
    if (friend) friend.gesture = q.demo.spot ? null : 'point';
    return;
  }
  friendGoal = null; if (friend) { friend.root.position.copy(friendHome); friend.root.rotation.y = 0; }
  // The day goes on by itself after a right answer, also when the game is reopened at that moment.
  clearTimeout(onward);
  if (s.step === 'right') onward = setTimeout(() => { if (K.S.step === 'right') act('next'); }, 1900);
  if (s.step !== 'play') return;
  const hint = R.helped(s) ? [...R.goodActions(s)][0] : null;
  if (q.type === 'words') for (const w of q.spots) { if (!s.seq.includes(w)) button(row, `t-${w}`, w).lang = 'en'; }
  else if (q.type === 'say') for (const line2 of mix(q.spots, key)) button(row, `t-${line2}`, line2, null, 'big line').lang = 'en';
  else if (q.type === 'clock') { button(row, 't-hour', 'Kısa ibre +1 saat', null, 'big line'); button(row, 't-min', 'Uzun ibre +15 dakika', null, 'big line'); button(row, 't-ok', 'Saati kur ✓', null, 'big go'); }
  else {
    for (const id of q.spots) {
      if (id === 'clear' || id === 'ok') continue;
      const thing = things[id];
      const b = button(spotLayer, `t-${id}`, '', () => (q.type === 'count' || q.type === 'multi' ? act(`t-${id}`) : tapSpot(id)), thing.painted ? 'spot painted' : 'spot'); b.dataset.spot = id; b.setAttribute('aria-label', R.NAMES[id]?.[1] ?? id);
      const fixed = s.seq.includes(id);
      if (fixed) b.classList.add('done');
      if (q.type === 'pairs' && id in q.map && fixed) { b.disabled = true; b.hidden = true; delete b.dataset.gaAction; }
      // A place to put things is a move only while something is being carried.
      if (q.type === 'pairs' && !(id in q.map) && !s.held) delete b.dataset.gaAction;
      if (s.held === id) b.classList.add('held');
    }
    if (q.type === 'count') { button(row, 't-clear', 'Boşalt ↺', null, 'big line'); button(row, 't-ok', 'Tamam ✓', null, 'big go'); }
    if (q.type === 'multi') button(row, 't-ok', 'Tamam ✓', null, 'big go');
  }
  if (hint) row.querySelector(`[data-ga-action="${CSS.escape(hint)}"]`)?.classList.add('help');
  // The friend who speaks can be touched to say it again.
  if (friend) { const b = $('button', 'spot', spotLayer); b.type = 'button'; b.dataset.friend = ''; b.setAttribute('aria-label', `${PEOPLE[q.who][0]}: tekrar söylesin`); b.addEventListener('click', () => { wake(); aside = null; spoken = ''; render(); }); }
  if (s.seq.length && (q.type === 'words' || q.type === 'order')) button(tools, 'undo', '↶ Geri al', null, '');
  if (s.hint < 2 && t.phase !== 'transfer') button(tools, 'hint', s.hint ? '⭐ Yerini göster' : '💡 İpucu', null, '');
}

function walkTo(id) {
  const thing = things[id];
  // Walking back or strolling never swallows a tap; only a visit that is under way does.
  if (!thing || goal?.id) return;
  clearTimeout(backHome);
  // The child stops beside the thing, never in front of it.
  const x = thing.x ?? thing.root.position.x, half = thing.painted ? 0.55 : thing.width / 2 + 0.25;
  goal = { point: new THREE.Vector3(THREE.MathUtils.clamp(x + half, -3.5, 3.5), 0, thing.painted || thing.wall ? -2.3 : thing.root.position.z - 0.15), id };
}

function load(data) {
  if (!data) return;
  if (data.v === 'day2') { const { classic: kept, ...state } = data; classic = kept || null; K.api.restore(R.repair(state)); return; }
  // A save of an older version is kept whole beside the new one, so that nothing the child did is lost.
  classic = data;
}

// ---- pointer: drag to look, tap the floor to walk ----
let down = null;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => { wake(); down = { x: e.clientX, y: e.clientY, last: e.clientX, drag: false }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!down) return; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.drag = true; if (down.drag) yaw = THREE.MathUtils.clamp(yaw - (e.clientX - down.last) * 0.003, -0.25, 0.25); down.last = e.clientX; });
canvas.addEventListener('pointerup', (e) => {
  const tapped = down && !down.drag; down = null;
  if (!tapped || K.S.step !== 'play' || K.S.done || goal?.id) return;
  const rect = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((e.clientX - rect.left) / rect.width * 2 - 1, 1 - (e.clientY - rect.top) / rect.height * 2), camera);
  const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
  if (hit) goal = { point: hit.set(THREE.MathUtils.clamp(hit.x, -3.4, 3.4), 0, THREE.MathUtils.clamp(hit.z, -2.4, 0.2)) };
});
mute.addEventListener('click', () => { wake(); setMuted(!muted); spoken = ''; render(); });

// Fits everything that can be tapped, with its names, under the instruction and beside or under the speech bubble.
let framed = '', floorRoom = 0, say = { side: false, top: 60 };
// Friends can be asked to speak, so room is kept for the longest line of this task.
function longest() {
  const s = K.api.state(), q = s.step === 'intro' || s.done ? null : R.variant(s), probe = bubble.cloneNode();
  let w = bubble.offsetWidth, h = bubble.offsetHeight;
  probe.hidden = false; probe.style.visibility = 'hidden'; root.append(probe);
  for (const text of [q?.say, q?.demo?.say, ...Object.values(q?.lines ?? {})].filter(Boolean)) {
    probe.replaceChildren(); $('small', '', probe).textContent = 'Ms Demir'; probe.append(text);
    w = Math.max(w, probe.offsetWidth); h = Math.max(h, probe.offsetHeight);
  }
  probe.remove();
  return [w, h];
}
const NAMES_PAINTING = ['G06-04-01-L149', 'G06-04-01-L139', 'G06-04-01-L171'];
function namedRects() {
  const s = K.api.state();
  if (s.step === 'intro' || s.done || !NAMES_PAINTING.includes(R.task(s).level)) return [];
  const spot = R.variant(s).place || R.task(s).place;
  return Object.keys(PAINTED[spot] ?? {}).map((id) => paintedRect(spot, id));
}
function frame(width, height) {
  if (width < 100 || height < 200) return;
  const under = bar.offsetHeight ? bar.offsetHeight + 14 : 14;
  const key = `${placeKey}|${K.S.step}|${width}x${height}`;
  if (key === framed && under <= floorRoom) return;
  framed = key; floorRoom = under;
  const box3 = (x1, y1, x2, y2, z) => [new THREE.Vector3(x1, y1, z), new THREE.Vector3(x2, y2, z)];
  const boxes = [...extra, ...Object.values(things).map(corners)];
  if (placeKey === 'intro') boxes.push(box3(-2.95, 1.75, 2.95, 0, -0.9));
  if (counter) boxes.push(counter.unit === 'step' ? box3(-1.95, 2.0, 1.95, 0, -1.5) : box3(-0.9, 1.15, 0.9, 0, -1.7));
  if (clockFace.visible) boxes.push(box3(-0.95, clockFace.position.y + 0.95, 0.95, clockFace.position.y - 0.95, -2.2));
  boxes.push(...namedRects());
  if (friend) { const p = friendHome; boxes.push(box3(p.x - 0.55, friend.height - 0.08, p.x + 0.55, 0, p.z)); }
  if (you?.root.visible) boxes.push(box3(home.x - 0.55, 1.7, home.x + 0.55, 0, home.z));
  const at = boxes.map(([p, q]) => { const [x1, y1] = seen(p), [x2, y2] = seen(q); return [x1, y1, x2, y2]; });
  const ys = [...at.flatMap((r) => [r[1], r[3]]), seen(new THREE.Vector3(0, 1.9, -3.2))[1]];
  const topY = Math.max(...ys), tall = topY - Math.min(...ys), side = Math.max(...at.flatMap((r) => [Math.abs(r[0]), Math.abs(r[2])]));
  const banner = top.hidden ? 8 : top.offsetTop + top.offsetHeight + 6;
  root.style.setProperty('--say', `${width > 1100 && height < 620 ? 290 : 430}px`);
  const [widest, highest] = longest();
  const bw = bubble.hidden ? 0 : widest + 10, bh = bubble.hidden ? 0 : Math.max(92, highest) + 4;
  const most = Math.min((width / 2 - 24) / side, height * 1.7);
  const place2 = (f, room) => room + f * topY + Math.max(0, height - under - room - f * tall) * 0.6;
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
let last = performance.now(), clock = 0, stepAt = 0, frames = 0, slow = 0, running = false;
function walk(who, to, dt) {
  const step = to.clone().sub(who.root.position).setY(0), left = step.length();
  if (left <= 0.08) return true;
  who.root.position.addScaledVector(step.normalize(), Math.min(left, 3.4 * dt)); who.root.rotation.y = Math.atan2(step.x, step.z); who.play('walk');
  if (clock > stepAt) { stepAt = clock + 0.32; play('step_v1', 0.35); }
  return false;
}
function loop(now) {
  requestAnimationFrame(loop);
  // A device that cannot keep up draws fewer pixels and no shadows, so taps stay quick.
  if (now - last > 90) slow++; else slow = Math.max(0, slow - 1);
  if (slow > 8 && renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; renderer.setPixelRatio(0.8); scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
  const width = root.clientWidth, height = root.clientHeight;
  if (canvas.width !== Math.round(width * renderer.getPixelRatio()) || canvas.height !== Math.round(height * renderer.getPixelRatio())) renderer.setSize(width, height, false);
  // The view follows the finger softly (camera damping).
  view = calm ? yaw : view + (yaw - view) * (1 - Math.exp(-9 * dt));
  camera.position.set(Math.sin(view) * REACH, 2.15, -1 + Math.cos(view) * REACH); camera.lookAt(0, 2.15, -1);
  frame(width, height);
  if (goal && you && walk(you, goal.point, dt)) {
    const { id } = goal; goal = null; you.play('idle'); you.root.rotation.y = 0;
    // After the visit the player steps back, so no door, thing or friend stays hidden.
    if (id) { act(`t-${id}`); clearTimeout(backHome); backHome = setTimeout(() => { if (!goal) goal = { point: home.clone() }; }, id === 'bottle' ? 1800 : 500); }
  }
  you?.update(dt);
  if (friend) {
    if (friendGoal) { if (walk(friend.kid, friendGoal.point, dt)) friendGoal = friendGoal.back ? (friend.kid.play('idle'), friend.root.rotation.y = 0, null) : { point: friendHome, back: true }; }
    else friend.kid.play(K.S.step === 'right' ? 'cheer' : K.S.step === 'demo' ? friend.gesture ?? 'idle' : 'idle');
    friend.kid.update(dt); friend.tag.visible = false;
  }
  for (const thing of Object.values(things)) {
    if (thing.painted) continue;
    if (!thing.flying) { if (K.S.held === thing.id && you?.root.visible) carry(thing, dt); else thing.root.position.y = thing.lift || 0; }
    if (thing.kid) { thing.kid.play(thing.anim || 'idle'); thing.kid.update(dt); thing.tag.quaternion.copy(camera.quaternion); }
  }
  chooser.forEach((c) => c.update(dt));
  effects = effects.filter((e) => { e.t += dt; e.run(Math.min(1, e.t / e.long)); return e.t < e.long; });
  // The star floats just above the thing to start with.
  const want = K.S.step === 'play' && !K.S.done && R.helped(K.S) ? [...R.goodActions(K.S)][0]?.slice(2) : null, star = want && things[want];
  spark.visible = Boolean(star);
  if (star) { const [a, b] = corners(star); spark.position.set((a.x + b.x) / 2, (star.painted ? a.y + 0.05 : a.y + 0.2) + Math.sin(clock * 3) * 0.05, a.z + 0.1); spark.rotation.y = Math.sin(clock * 2) * 0.5; }
  if (!bubble.hidden) {
    const speaker = aside && K.S.step === 'play' ? things[aside.id] : friend;
    const x = speaker?.root ? screen(speaker.root.position.clone().setY(1.4))[0] : width / 2, half = bubble.offsetWidth / 2;
    bubble.style.left = `${say.side || (speaker && speaker !== friend && K.S.held === aside?.id) ? 8 : THREE.MathUtils.clamp(x, half + 8, width - half - 8) - half}px`;
    bubble.style.top = `${say.top}px`;
  }
  for (const b of spotLayer.children) {
    let box2;
    if (b.dataset.look !== undefined) { const x = (b.dataset.look - 2.5) * 1.0; box2 = [new THREE.Vector3(x - 0.45, 1.6, -0.9), new THREE.Vector3(x + 0.45, 0, -0.9)]; }
    else if (b.dataset.friend !== undefined) { if (!friend) continue; const p = friend.root.position; box2 = [new THREE.Vector3(p.x - 0.35, friend.height - 0.45, p.z), new THREE.Vector3(p.x + 0.35, 0, p.z)]; }
    else box2 = corners(things[b.dataset.spot]);
    // Width is read at mid height and height at the middle, so perspective does not widen boxes into each other.
    const [a, z] = box2, mid = a.clone().lerp(z, 0.5);
    const [x1] = screen(mid.clone().setX(a.x)), [x2] = screen(mid.clone().setX(z.x)), [, y1] = screen(mid.clone().setY(a.y)), [, y2] = screen(mid.clone().setY(z.y));
    // The friend's touch area stops above the buttons in the corner.
    const limit = b.dataset.friend !== undefined && tools.offsetHeight && x1 < tools.offsetLeft + tools.offsetWidth + 6 ? tools.offsetTop - 6 : Infinity;
    const low = Math.min(y2, limit);
    Object.assign(b.style, { left: `${(x1 + x2) / 2}px`, top: `${(y1 + low) / 2}px`, width: `${Math.max(56, x2 - x1 - 6)}px`, height: `${Math.max(56, low - y1)}px`, zIndex: b.dataset.friend !== undefined ? 0 : (K.S.held ? !(b.dataset.spot in (R.variant(K.S).map ?? {})) : b.dataset.spot in (R.variant(K.S).map ?? {})) ? 3 : things[b.dataset.spot]?.z > -1 ? 2 : 1 });
  }
  renderer.render(scene, camera);
  frames++;
}

K.on((event) => { if (event === 'restore' || event === 'reset') { placeKey = ''; spoken = ''; queueMicrotask(() => { if (running) render(); }); } });
K.api.structureWitness = () => { const H = window.GAKernel(R); H.api.reset(1); return { version: 1, fill: 'G06-04-01', routes: [{ seed: 1, actions: R.solve(H.S) }] }; };
K.api.reset(Number(new URLSearchParams(location.search).get('seed')) || 1);
bridge.on('init', (p) => { childName = typeof p.profile?.nickname === 'string' ? p.profile.nickname.trim().slice(0, 24) : ''; setMuted(p.muted); load(p.savedSnapshot); spoken = ''; if (running) render(); });
bridge.on('set_muted', (p) => { setMuted(p.muted); spoken = ''; if (running) render(); });
bridge.on('pause', () => { save(); hall?.pause(); synth?.cancel(); });
bridge.on('resume', () => { if (hall && !muted) hall.play().catch(() => {}); });
if (!bridge.embedded && !new URLSearchParams(location.search).has('seed')) { try { load(JSON.parse(localStorage.getItem(SAVE) || 'null')); } catch { /* broken save: start again */ } }
// What a child must be able to see: each thing with its place on the screen and whether anything lies over it.
function marks() {
  const hud = [top, bubble, mute, whyBox, sentence, ...row.children, ...tools.children].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
  return [...spotLayer.children].filter((b) => !b.hidden && b.dataset.friend === undefined && b.dataset.look === undefined).map((b) => {
    const r = b.getBoundingClientRect();
    const covered = hud.some((h) => Math.min(r.right, h.right) - Math.max(r.left, h.left) > 4 && Math.min(r.bottom, h.bottom) - Math.max(r.top, h.top) > 4) || r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2;
    return { id: b.dataset.spot, name: R.NAMES[b.dataset.spot]?.[0], rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], covered };
  });
}
// The named parts of the painting on the screen, and whether a bar or the bubble lies over one of them.
function named() {
  const hud = [top, bubble, mute, whyBox, sentence, ...row.children, ...tools.children].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
  return namedRects().map(([a, b]) => {
    const [x1, y1] = screen(a), [x2, y2] = screen(b);
    return { rect: [Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2)], covered: x1 < -2 || y1 < -2 || x2 > root.clientWidth + 2 || hud.some((h) => Math.min(x2, h.right) - Math.max(x1, h.left) > 4 && Math.min(y2, h.bottom) - Math.max(y1, h.top) > 4) };
  });
}
window.__day__ = { busy: () => Boolean(goal?.id), marks, named, info: () => ({ ...renderer.info.memory, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls }) };

// ---- opening: the world is prepared in small steps behind the loading screen ----
const boot = document.getElementById('boot'), fill = boot?.querySelector('.boot-bar i');
const pause = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
const progress = async (part) => { performance.mark(`boot ${part.toFixed(2)}`); if (fill) fill.style.width = `${Math.round(part * 100)}%`; await pause(); };
async function open() {
  const resume = K.S.step !== 'intro';
  const first = K.S.done ? 'bedroom' : resume ? R.variant(K.S).place || R.task(K.S).place : 'corridor';
  const wall = Promise.all([first, ...({ street: ['streetside'], corridor: ['side:corridor'] }[first] ?? [])].map(preload));
  await progress(0.1);
  await wall; await progress(0.25);
  if (!resume) for (let i = 0; i < LOOKS.length && K.S.step === 'intro'; i++) { const kid = person(LOOKS[i]); kid.root.position.set(i - 2.5, 0, -0.9); kid.update(0, true); scene.add(kid.root); chooser.push(kid); await progress(0.25 + (i + 1) * 0.09); }
  running = true; render(); await progress(0.85);
  camera.position.set(0, 2.15, -1 + REACH); camera.lookAt(0, 2.15, -1); frame(root.clientWidth, root.clientHeight);
  try { await renderer.compileAsync(scene, camera); } catch { /* compiled on first draw */ }
  // The first drawing is shared out over several frames: pictures first, then one group of the world at a time.
  const parts = [...(place?.children ?? []), ...scene.children.filter((o) => o !== place && !o.isLight)].filter((o) => o.visible);
  parts.forEach((o) => { o.visible = false; });
  renderer.setSize(root.clientWidth, root.clientHeight, false);
  const maps = new Set(); scene.traverse((o) => { if (o.material?.map) maps.add(o.material.map); });
  for (const map of maps) if (map.image?.width) { renderer.initTexture(map); await pause(); }
  for (const part of parts) { part.visible = true; renderer.render(scene, camera); await pause(); }
  await progress(1);
  performance.mark('boot loop');
  requestAnimationFrame(loop);
  await pause();
  boot?.classList.add('hidden');
  // The game is offered to the checks only now, when a child could touch it.
  window.__GA__ = K.api;
  window.__APP_READY__ = true;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  // The other walls are fetched one by one while the child plays.
  for (const name of ['corridor', 'street', 'streetside', 'side:corridor', 'entrance', 'classroom', 'club', 'canteen', 'field', 'square', 'bedroom']) await preload(name);
}
open();
