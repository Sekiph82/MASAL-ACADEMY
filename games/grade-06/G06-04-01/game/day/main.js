// The world of My Daily Adventure: draws the state of GAME_RULES and turns taps into kernel actions.
import * as THREE from '../assets/three/three.module.js';
import * as ERA from '../era-graphics.js';
import { makeKid } from './kid.js';
import { PROPS, buildPlace, disposePlace, preload, shared, WALL, card, paintedRect, PAINTED, pile, contact, paintedTop } from './places.js';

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
  // A figure is kept from scene to scene and comes back as new: a demonstration may have hidden it.
  const kid = figures.get(key);
  kid.root.visible = true; kid.root.scale.setScalar(1);
  return kid;
}

const css = $('style', '', document.head);
css.textContent = `
#day{position:fixed;inset:0;z-index:40;background:#cfe0ee;overflow:hidden;overflow:clip;touch-action:none;user-select:none;font-family:Quicksand,sans-serif}
#day canvas{display:block;width:100%;height:100%}
#day .top{position:absolute;z-index:3;top:8px;left:50%;transform:translateX(-50%);width:max-content;max-width:min(860px,calc(100% - 200px));display:flex;gap:12px;align-items:center;padding:8px 18px;border-radius:24px;background:#14233ff2;color:#fff;pointer-events:none}
#day .where{flex:none;padding:3px 10px;border-radius:14px;background:#ffd21f;color:#14233f;font-size:18px;font-weight:700;text-align:center;line-height:1.15}
#day .task{font-size:20px;font-weight:700;line-height:1.25;text-align:center}
#day .say{z-index:2;position:absolute;width:max-content;max-width:min(var(--say,330px),60%);padding:8px 14px;border-radius:16px;background:#fff;color:#14233f;font-size:22px;line-height:1.25;font-weight:600;box-shadow:0 4px 14px #0004;pointer-events:none}
#day .say small{display:block;font-size:18px;font-weight:700;color:#1f5aa8}
#day .tipcard{z-index:2;position:absolute;box-sizing:border-box;width:max-content;padding:5px 12px;border:2px dashed #b8791a;border-radius:12px;background:#fff3cd;color:#4a3200;font-size:17px;font-weight:700;line-height:1.25;pointer-events:none}
#day .story{position:absolute;z-index:4;right:12px;top:70px;padding:8px 18px;border-radius:30px;background:#fffdf5f2;color:#14233f;font-size:19px;font-weight:700;box-shadow:0 6px 24px #0005;pointer-events:none;text-align:center;width:max-content;max-width:34%}
#day .job{position:absolute;z-index:4;transform:translate(-50%,-50%);border:4px dashed #fff;border-radius:22px;background:#ffd21f33;box-shadow:0 0 0 4px #ffd21f,0 0 24px 6px #ffd21f;touch-action:none;cursor:grab;padding:0;font-size:40px}
#day .say button{pointer-events:auto;display:block;margin-top:6px;min-height:48px;padding:4px 14px;border:2px solid #2f6fc4;border-radius:12px;background:#e6f1ff;color:#10305c;font:700 18px Quicksand,sans-serif}
@media (max-height:620px){#day .say:has(button){max-width:420px}#day .say button{display:inline-block;margin:0 0 0 10px}}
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
#day .spot.point::after,#day .spot.talk::after{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:14px;background:#14233f;color:#fff;font:700 18px Quicksand,sans-serif;pointer-events:none;animation:nudge 1s infinite alternate}
#day .spot.point::after{content:'👆 Dokun';bottom:-16px}
#day .spot.talk::after{content:'💬';bottom:-22px;font-size:24px;padding:2px 9px}
@keyframes nudge{to{margin-bottom:8px}}
@media (prefers-reduced-motion:reduce){#day .spot::after{animation:none!important}}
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
const night = $('div', '', root); night.style.cssText = 'position:absolute;inset:0;background:#0b1640;opacity:0;pointer-events:none;display:none';
const story = $('div', 'story', root); story.hidden = true;
const bubble = $('div', 'say', root);
const tipBox = $('div', 'tipcard', root); tipBox.lang = 'tr'; tipBox.hidden = true;
const spotLayer = $('div', '', root);
spotLayer.style.cssText = 'position:absolute;left:0;top:0;z-index:1';
const bar = $('div', 'bar', root), whyBox = $('div', 'why', bar), sentence = $('div', 'sentence', bar), row = $('div', 'row', bar), tools = $('div', 'tools', root);
whyBox.setAttribute('role', 'status');
const endBox = $('div', 'end', root); endBox.hidden = true;

// ---- sound: hall noise, steps, taps, a real bell (our own files and oscillators) and a real English voice ----
const MUTE_KEY = `${SAVE}-muted`;
const wasMuted = () => { try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; } };
let muted = false, audio = null, hall = null;
const players = new Map();
const play = (name, volume = 0.6) => {
  if (muted || !audio) return;
  const pool = players.get(name) ?? players.set(name, []).get(name);
  let a = pool.find((x) => x.paused || x.ended);
  if (!a) { if (pool.length >= 3) return; a = new Audio(`assets/audio/day/${name}.ogg`); pool.push(a); }
  a.currentTime = 0; a.volume = volume; a.play().catch(() => {});
};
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
// A short cat call, drawn with two oscillators.
function meow() {
  if (muted || !audio) return;
  const at = audio.currentTime, o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(520, at); o.frequency.linearRampToValueAtTime(820, at + 0.18); o.frequency.linearRampToValueAtTime(430, at + 0.6);
  f.type = 'lowpass'; f.frequency.value = 1500; g.gain.setValueAtTime(0.001, at); g.gain.exponentialRampToValueAtTime(0.09, at + 0.1); g.gain.exponentialRampToValueAtTime(0.001, at + 0.65);
  o.connect(f).connect(g).connect(audio.destination); o.start(at); o.stop(at + 0.7);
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
const setMuted = (value) => { muted = !!value; try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* private mode */ } mute.textContent = muted ? '🔇' : '🔊'; mute.setAttribute('aria-pressed', String(muted)); if (muted) synth?.cancel(); if (hall) { if (muted) hall.pause(); else hall.play().catch(() => {}); } };

// ---- scene ----
const renderer = new THREE.WebGLRenderer({ antialias: true });
// ERA graphics kit: soft shadows, filmic tone mapping; painted pictures and texts opt out of the tone mapping.
ERA.configureRenderer(THREE, renderer, { quality: 'HIGH', exposure: 1.12 });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe0ee);
const hemi = new THREE.HemisphereLight(0xfff6e0, 0x8a6a4a, 1.7); scene.add(hemi);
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
let stage = null, job = null, goal = null, friendGoal = null, yaw = 0, view = 0, spoken = '', classic = null, childName = '', backHome = 0, aside = null, effects = [], lastDemo = '';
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

const tags = new Map(), turned = new THREE.Quaternion();
function makePerson(id) {
  const [label, look] = PEOPLE[id], kid = person(look), height = 1.45 * (look.scale || 1) + 0.46;
  if (!tags.has(id)) { const tag = card(label, 0.68, 0.3, '#ffffff', 0.82); tag.position.y = height - 0.08; tag.userData.nametag = true; kid.root.add(tag); tags.set(id, tag); }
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
// Things that belong to the wall, with how far above the floor they hang.
const IN_WALL = { window: 0.42, door: 0 };
// Each of these tasks has its own place for things. 'move': what is carried waits on a shelf on the wall and
// the child takes it down. 'back': what is aimed at hangs on the wall and the child hangs things there.
const ARRANGE = { card: ['move', 2.2], seat: ['move', 1.5], give: ['move', 2.2], tools: ['move', 2.2], deliver: ['move', 1.5], pack: ['move', 1.35], pin: ['back', 0], clash: ['back', 0.42], free: ['back', 0.42], week: ['back', 0.34], often: ['back', 0.34] };
function toWall(list, lift, size = 1.5) {
  for (const thing of list) {
    const far = (REACH - 1 + 3.02) / (REACH - 1 - thing.z);
    thing.x *= far; thing.z = -3.02; thing.wall = true; thing.root.scale.setScalar(size);
    // A scarf hangs below its fold: on the wall its ends stay above the plank, clear of the name tags under it.
    thing.lift = lift - (thing.id === 'scarf' ? 0.1 : thing.root.userData.base ?? 0) * size;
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
  // A wooden back board with darker slats, so that the things stand out from whatever is painted on the wall.
  const back = new THREE.MeshStandardMaterial({ color: 0xd9a96a, roughness: 0.8 }), w = to - from + 0.3;
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, 0.96, 0.04), back); board.position.set((from + to) / 2, y + 0.46, -3.16); board.receiveShadow = true; g.add(board);
  for (const h of [0.24, 0.55, 0.86]) { const slat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.018, 0.01), wood); slat.position.set((from + to) / 2, y + h, -3.135); g.add(slat); }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.09, 0.12), wood); rail.position.set((from + to) / 2, y + 0.97, -3.12); g.add(rail);
  g.userData.furniture = true; place.add(g);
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
    if (t.id === 'week' || t.id === 'often') {
      // Five large cards in two rows, three days above two, so that the day names are read at once.
      for (const thing of list) thing.root.children.slice(0, 2).forEach((part) => { part.visible = false; });
      list.forEach((thing, i) => { thing.min.y = 0.8; thing.x = i < 3 ? (i - 1) * 2.25 : (i - 3.5) * 2.25; thing.z = -3.02; thing.wall = true; thing.lift = (i < 3 ? 2.95 : 1.2) - 1.17 * 2.05; thing.root.scale.setScalar(2.05); thing.root.children.at(-1).visible = false; thing.root.position.set(thing.x, thing.lift, thing.z); thing.homeAt = [thing.x, thing.z]; });
      return;
    }
    if (t.id === 'pin') {
      const sheet = new THREE.Group();
      const plate = (w, h, color, y, z) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), new THREE.MeshStandardMaterial({ color, roughness: 0.8 })); mesh.position.set(0, y, z); mesh.receiveShadow = true; sheet.add(mesh); };
      plate(4.3, 1.95, 0x8a5228, 2.2, -3.18); plate(4.14, 1.8, 0xfff3d6, 2.2, -3.14);
      sheet.userData.furniture = true; place.add(sheet);
      [...list].sort((p, q) => p.x - q.x).forEach((thing, i) => {
        thing.root.children.slice(0, 2).forEach((part) => { part.visible = false; });
        thing.min.y = 0.77; thing.x = (i - 0.5) * 2.02; thing.z = -3.02; thing.wall = true; thing.hang = 1.12; thing.lift = 2.3 - 1.17 * 1.9; thing.root.scale.setScalar(1.9); thing.root.children.at(-1).visible = false; thing.root.position.set(thing.x, thing.lift, thing.z); thing.homeAt = [thing.x, thing.z];
      });
      const cards = front.map((id) => things[id]).filter(Boolean);
      for (const card of cards) { card.width *= 1.5; }
      lineUp(cards, -0.7, 0, 0.22);
      for (const thing of cards) { thing.root.scale.setScalar(1.5); thing.lift = -0.36; thing.root.position.y = thing.lift; if (thing.root.userData.stool) thing.root.userData.stool.visible = false; }
      return;
    }
    // Posts are not needed on a wall.
    for (const thing of list) thing.root.children.slice(0, thing.id.startsWith('h') ? 1 : 2).forEach((part) => { part.visible = false; });
    toWall(list, height, t.id === 'clash' ? 1.75 : 1.3);
    for (const thing of list) thing.lift = thing.id.startsWith('h') ? 0.42 : height, thing.root.position.y = thing.lift;
    const carried = front.map((id) => things[id]).filter(Boolean);
    if (carried.length) lineUp(carried, -0.7, 0, 0.6);
    // The clocks hang far enough apart that a large card fits under each; the cards stand clear of the table edge.
    if (t.id === 'clash' || t.id === 'free') {
      list.filter((x) => x.id.startsWith('h')).forEach((thing, i, all) => { thing.x = (i - (all.length - 1) / 2) * 1.75; thing.root.position.x = thing.x; thing.homeAt = [thing.x, thing.z]; });
      for (const thing of carried) { thing.lift = 0.16; thing.root.position.y = thing.lift; if (thing.root.userData.stool) thing.root.userData.stool.visible = false; }
    }
  }
}
// One wooden counter under all the small things of a row, instead of a stool under each.
function counterFor(list) {
  const rows = new Map();
  for (const x of list) { const key = `${x.z.toFixed(2)}|${x.root.userData.base}`; rows.set(key, [...(rows.get(key) ?? []), x]); }
  for (const row of rows.values()) {
    if (row.length < 2) continue;
    const from = Math.min(...row.map((x) => x.x - x.width / 2)) - 0.12, to = Math.max(...row.map((x) => x.x + x.width / 2)) + 0.12, h = row[0].root.userData.base, z = row[0].z - 0.02;
    const g = new THREE.Group(), top = new THREE.MeshStandardMaterial({ color: 0xc47f45, roughness: 0.65 }), leg = new THREE.MeshStandardMaterial({ color: 0x8a5228, roughness: 0.7 });
    const part = (w, ht, d, m, x, y, dz = 0) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), m); mesh.position.set(x, y, z + dz); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); };
    part(to - from, 0.07, 0.56, top, (from + to) / 2, h - 0.035);
    part(to - from - 0.16, 0.14, 0.05, leg, (from + to) / 2, h - 0.14, 0.2);
    for (const x of [from + 0.1, to - 0.1]) part(0.1, h - 0.07, 0.42, leg, x, (h - 0.07) / 2);
    g.userData.furniture = true; place.add(g);
    for (const x of row) x.root.userData.stool.visible = false, x.counter = true;
  }
}
// Friends who are to be seated: everybody keeps a place of their own, side by side, waiting and seated alike,
// so that nobody ever stands in front of anybody and no name tag lies on another one.
const COLUMN = 0.8;
function columns(q, front, back) {
  const waiting = front.map(makePerson);
  const targets = [...back, ...(q.extra ?? [])].map((id) => {
    const t = makeThing(id), slots = Math.max(1, Object.values(q.map).filter((v) => v === id).length);
    t.corner = id === 'easel';
    // A friend stands behind the drum and the goal, so those grow less than the easel and stay below their faces.
    const enlarge = { easel: 1.35, drum: 1, goal: 1.15 }[id];
    if (enlarge) { t.root.scale.setScalar(enlarge); t.width *= enlarge; }
    t.block = t.corner ? t.width + 0.08 + slots * COLUMN : Math.max(t.width, slots * COLUMN);
    t.count = slots;
    return t;
  });
  const wait = { block: waiting.length * COLUMN, people: waiting };
  const row = targets.length === 2 ? [targets[0], wait, targets[1]] : [wait, ...targets];
  let at = -(row.reduce((sum, b) => sum + b.block, 0) + 0.14 * (row.length - 1)) / 2;
  const put = (t, x, z) => { t.x = x; t.z = z; t.lift = 0; t.homeAt = [x, z]; t.root.position.set(x, 0, z); place.add(t.root); things[t.id] = t; };
  for (const b of row) {
    if (b.people) b.people.forEach((p, i) => put(p, at + COLUMN * (i + 0.5), -1.1));
    else if (b.corner) { put(b, at + b.width / 2, -1.1); b.slots = [at + b.width + 0.08 + COLUMN / 2]; b.slotZ = -1.1; }
    else {
      put(b, at + b.block / 2, -0.6);
      b.slots = Array.from({ length: b.count }, (_, i) => b.x + (i - (b.count - 1) / 2) * COLUMN); b.slotZ = -1.1;
    }
    at += b.block + 0.14;
  }
}
function populate(t, q) {
  for (const thing of Object.values(things)) leave(thing);
  things = {}; counter = null;
  // The friend is kept from scene to scene: what they held or did in a demonstration does not go along.
  if (friend) { for (const held of friend.held ?? []) disposePlace(held); friend.held = []; friend.doing = null; friend.walking = false; friend.root.removeFromParent(); }
  friend = null;
  if (!q) return;
  const where = q.place || t.place, state = R.sceneState(q.say);
  const targets = ['words', 'say', 'clock'].includes(q.type) ? [] : q.spots.filter((id) => id !== 'clear' && id !== 'ok');
  const painted = targets.filter((id) => paintedRect(where, id));
  for (const id of painted) { const [a, b] = paintedRect(where, id); things[id] = { id, painted: true, rect: [a, b], x: (a.x + b.x) / 2, z: -2.7 }; }
  const front = q.type === 'pairs' ? Object.keys(q.map) : [];
  const back = targets.filter((id) => !front.includes(id) && !painted.includes(id));
  if (R.SCENERY[q.say]) lineUp(R.SCENERY[q.say].map((id) => (PEOPLE[id] ? makePerson(id) : makeThing(id))), -1.2, 0, 0.3);
  else if (q.type === 'count') {
    lineUp(targets.map((id) => makeThing(id, `${q.unit}_${id}`)), -0.7, 0, 1.75);
    // The things to count with are small: they stand larger and nearer, for low screens too.
    if (q.unit !== 'step') for (const id of targets) { const t = things[id]; t.root.scale.setScalar(1.7); t.width *= 1.7; }
    // The stepping button waits in front of the path, not over its squares.
    if (q.unit === 'step') for (const [id, x] of [['back', -0.6], ['one', 0.6]]) { const sign = things[id]; sign.root.scale.setScalar(0.8); sign.z = -0.4; sign.root.position.set(x, 0, -0.4); sign.homeAt = [x, -0.4]; sign.x = x; }
    counter = { unit: q.unit, n: -1, group: null };
  } else if (front.length && front.every((id) => PEOPLE[id])) {
    columns(q, front, back);
  } else if (front.length) {
    const made = (id) => (PEOPLE[id] ? makePerson(id) : makeThing(id, id, state[id]));
    const moved = front.map(made), stays = [...back, ...(q.extra ?? [])].map(made);
    const wide = [...moved, ...stays].reduce((sum, t) => sum + t.width, 0) + 0.2 * (front.length + back.length - 1);
    // One row when it fits. Otherwise the low row stands in front, so that nothing hides what is behind it:
    // friends wait behind the tables and corners, things wait in front of their owners.
    if (wide <= 4.8) lineUp([...moved, ...stays], -1.1, 0, 0.2);
    else { lineUp(stays, -2.2, 0, 0.45); lineUp(moved, -0.45, 0, 0.3); }
  } else {
    const list = [...back, ...(q.extra ?? [])].map((id) => (PEOPLE[id] ? makePerson(id) : makeThing(id, id, state[id])));
    lineUp(list, -1.2, 0, q.cast ? 0.2 : 0.28);
    // Somebody who only stands by does not stand in front of the painted doors and shops.
    if (painted.length && !back.length) for (const t of list) { t.x = -2.5; t.homeAt = [t.x, t.z]; t.root.position.x = t.x; }
  }
  arrange(t, front, back);
  counterFor(Object.values(things).filter((x) => !x.painted && !x.kid && !x.wall && q.type !== 'count' && x.root.userData.stool?.visible));
  if (counter && counter.unit !== 'step') for (const [id, x] of [['ten', -1.55], ['one', 1.55]]) { const item = things[id]; item.x = x; item.z = -1.5; item.homeAt = [x, -1.5]; item.root.position.set(x, 0, -1.5); }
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
    if (anim === 'shout' || anim === 'run' || anim === 'wave') {
      const g = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: 0x14233f, toneMapped: false }), k = (thing.height - 0.46) / 1.45;
      if (anim === 'shout') for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1 + i * 0.085, 0.018, 6, 16, 1.5), ink); arc.position.set(side * 0.3, 1.08 * k, 0.3); arc.rotation.z = side > 0 ? -0.75 : Math.PI - 0.75; g.add(arc); }
      else if (anim === 'wave') for (let i = 0; i < 2; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.12 + i * 0.09, 0.018, 6, 16, 1.3), ink); arc.position.set(-0.74, 1.0 * k, 0.25); arc.rotation.z = Math.PI - 0.65; g.add(arc); }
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
  const wide = Math.max(1.1, q.unit === 'step' ? 1.95 : 0, reach(-1.0));
  friendHome.set(-clearOf(-1.0, wide), 0, -1.0);
  friend.root.position.copy(friendHome);
}
const still = new THREE.PerspectiveCamera(); still.position.set(0, 2.15, REACH - 1); still.lookAt(0, 2.15, -1); still.updateMatrixWorld();
const seen = (p) => { const v = p.clone().applyMatrix4(still.matrixWorldInverse); return [v.x / -v.z, v.y / -v.z]; };
function corners(thing) {
  if (thing.painted) return thing.rect;
  const p = thing.root.position;
  if (thing.kid) return [new THREE.Vector3(p.x - 0.4, thing.height, p.z), new THREE.Vector3(p.x + 0.4, 0, p.z + 0.25)];
  const k = thing.root.scale.x;
  return [new THREE.Vector3(p.x + thing.min.x * k, p.y + thing.max.y * k, p.z), new THREE.Vector3(p.x + thing.max.x * k, p.y + Math.max(0, thing.min.y) * k, p.z + 0.35 * k)];
}
// How far to the side things and the places kept for friends reach, as seen from the camera, measured at the
// depth a figure stands. What hangs above the heads does not push anybody out.
function reach(z) {
  const depth = REACH - 1 - z, out = [0];
  for (const thing of Object.values(things)) {
    if (thing.painted) continue;
    const [a, b] = corners(thing);
    if (Math.min(a.y, b.y) < 1.7) out.push(Math.abs(seen(a)[0]) * depth, Math.abs(seen(b)[0]) * depth);
    for (const x of thing.slots ?? []) out.push(Math.abs(seen(new THREE.Vector3(x + Math.sign(x || 1) * 0.42, 0, thing.slotZ))[0]) * depth);
  }
  return Math.max(...out);
}
// Where a figure stands just outside the things, whatever the painting behind shows.
function clearOf(z, wide) {
  const painted = Object.values(things).filter((x) => x.painted).flatMap(corners).map((p) => Math.abs(seen(p)[0]));
  const depth = REACH - 1 - z + 0.25;
  return Math.min(Math.max(3.5, wide + 0.55), Math.max(wide + 0.55, painted.length ? Math.max(...painted) * depth + 0.45 : 0));
}
// Things already put somewhere stay where they were put.
// The height a thing rests at. Into a box it goes down to the floor of the box; into the bag, down into its mouth.
const SURFACE = { shelf: 1.07, box: 0.06, desk: 0.66, chair: 0.49, red: 0.66, blue: 0.66, single: 0.66, group: 0.59, bag: 0.45 };
const BAG_REST = { scarf: 0.575, crayons: 0.5 };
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
  for (const thing of Object.values(things)) if (!thing.painted && q.map[thing.id] !== undefined && !s.seq.includes(thing.id) && s.held !== thing.id) {
    const rest = thing.rest;
    stoolOf(thing, rest.stool && !thing.counter); thing.placed = false;
    if (thing.carried) { thing.carried = false; fly(thing, rest.x, rest.y, rest.z, rest.size); }
    else if (!thing.flying) { thing.root.position.set(rest.x, rest.y, rest.z); thing.root.scale.setScalar(rest.size); thing.lift = rest.y; }
  }
  for (const id of s.seq) {
    const thing = things[id], to = things[q.map[id]];
    if (!thing || !to) continue;
    // Each thing has its own side of a place, whatever was put there first.
    const mates = Object.keys(q.map).filter((k) => q.map[k] === q.map[id]), at = mates.indexOf(id), side = at === 0 ? -1 : at === 1 ? 1 : 0;
    let spot, size = thing.root.scale.x, high = 0.45;
    if (id === 'can' && to.id === 'plants' || id === 'sponge' && to.id === 'board') {
      stoolOf(thing, false); size = 0.6; spot = [to.x - 0.45, 0.75 - (thing.root.userData.base ?? 0) * size, to.z + 0.3];
    } else if (thing.kid) {
      // A friend goes to the place kept for them behind the table or beside the corner.
      spot = [to.slots?.[at] ?? to.x, 0, to.slotZ ?? -1.1]; size = 1;
    } else {
      stoolOf(thing, false); size = 0.72;
      const base = thing.root.userData.base ?? 0;
      if (to.kid) { size = 0.66; spot = [to.x + (things.plants && things.plants.x > to.x && things.plants.x - to.x < 1.3 ? -0.4 : 0.4), 0.5 - base * size, to.z + 0.3]; }
      else if (to.hang) { size = 1.05; spot = [to.x, to.hang - 0.6 * size, to.z + 0.25]; }
      else if (to.wall) { size = /^(e_|meet)/.test(id) ? 1.75 : 0.9; spot = [to.x + side * 0.1, Math.max(0, to.lift - 0.05) - base * size, to.z + 0.25]; }
      else if (SURFACE[to.id] !== undefined) {
        if (to.id === 'bag') size = 0.45;
        // A numbered box is big: on a chair it is drawn smaller, so the chair is still a chair.
        if (/^n\d/.test(id)) size = 0.52;
        if (id === 'ball' && to.id === 'box') high = 1.1;
        // A scarf hangs below its fold: in the box the ends lie on the floor of the box, over the bag they hang out.
        const heap = id === 'scarf' && to.id === 'box' ? 0.27 : 0;
        const rest = to.id === 'bag' ? BAG_REST[id] ?? SURFACE.bag : SURFACE[to.id] + heap;
        spot = [to.x + side * (to.id === 'bag' ? 0.13 : 0.24), rest - base * size, to.z + (to.id === 'bag' ? 0.11 : to.id === 'box' ? 0 : 0.12)];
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
  // A friend who is chosen hops up in their own place, until they are told where to go.
  if (thing.kid) { const rest = thing.rest; thing.root.position.lerp(new THREE.Vector3(rest.x, 0.2, rest.z), k); return; }
  stoolOf(thing, false);
  const size = 0.75;
  thing.root.scale.setScalar(size);
  thing.root.position.lerp(new THREE.Vector3(at.x, 1.78 - base * size, at.z), k);
}
function makeYou(index) {
  if (youLook === index && you) return;
  you?.root.removeFromParent(); you = person(LOOKS[index]); youLook = index; scene.add(you.root);
}

// ---- the demonstration before a turn: the sentence is performed with what stands in the scene ----
function hideTaskThings() {
  for (const thing of Object.values(things)) if (!thing.painted) { thing.root.visible = false; }
  for (const child of place.children) if (child.userData.furniture) child.visible = false;
}
function demoScene(q) {
  const ids = q.demo.scene;
  // A painted door or shop that the sentence speaks about can be walked to, also where it is not a thing to touch.
  for (const id of q.demo.acts.flatMap(([, a, b]) => [a, b])) {
    const rect = typeof id === 'string' && !things[id] && paintedRect(placeName, id);
    if (rect) things[id] = { id, painted: true, rect, x: (rect[0].x + rect[1].x) / 2, z: -2.7 };
  }
  if (!ids.length && !q.demo.alone) return;
  hideTaskThings();
  const made = ids.map((id) => (PEOPLE[id] ? makePerson(id) : makeThing(id)));
  const had = { ...things };
  for (const key of Object.keys(had)) if (!had[key].painted) { things[`task:${key}`] = had[key]; delete things[key]; }
  lineUp(made, -1.15, 0, 0.55);
  if (things.door) things.door.root.userData.progress(1);
}
// The child and the speaker keep to the two sides of whatever stands in the demonstration.
const actorOf = (id) => (id && things[id]?.kid ? things[id] : friend);
function walkAct(actor, to, behind = false) {
  let from = null, end = null;
  return { long: 1.1, start: () => { from = actor().root.position.clone(); end = to(); },
    run: (p) => { const a = actor(), at = from.clone().lerp(end, p); a.root.position.copy(at); a.root.rotation.y = p < 1 ? Math.atan2(end.x - from.x, end.z - from.z) : 0; a.walking = p < 1; } };
}
const nextTo = (id, side = 0.55) => () => { const t = things[id]; if (t.painted) return new THREE.Vector3(t.x + 0.5, 0, -2.35); return new THREE.Vector3(t.root.position.x + side * (t.root.position.x > 0 ? 1 : -1) * (t.width / 2 + 0.25) / 0.55, 0, t.root.position.z + 0.1); };
function steps(q) {
  const out = [{ long: 0.7, run: () => {} }];
  for (const [verb, a, b, c] of q.demo.acts) {
    if (verb === 'go') out.push(walkAct(() => friend, nextTo(a)));
    else if (verb === 'send') out.push(walkAct(() => things[a], () => { const t = things[b]; return new THREE.Vector3(t.root.position.x + 0.15, 0, t.root.position.z - 0.55); }));
    else if (verb === 'carry') {
      const who = () => actorOf(c);
      out.push(walkAct(who, nextTo(a)));
      out.push({ long: 0.4, start: () => { const t = things[a], w = who(); stoolOf(t, false); t.dragged = true; t.follow = w; }, run: () => {} });
      out.push(walkAct(who, nextTo(b)));
      out.push({ long: 0.7, start: () => { const t = things[a], to = things[b]; t.follow = null; who().doing = c ? 'push' : 'point'; const x = to.root.position.x, z = to.root.position.z; // Into a box it goes down to the floor of the box.
      const y = to.kid ? 0.55 : SURFACE[b] ?? 0.5; fly(t, x + (to.kid ? 0.4 : 0), y - (t.root.userData.base ?? 0) * 0.7, z + (to.wall ? 0.3 : 0.2), 0.7); }, run: () => {} });
    } else if (verb === 'peek') out.push({ long: 1.3, run: (p) => things[a].root.userData.peek(p, 'ball') });
    else if (verb === 'drive') {
      let from = 0;
      out.push({ long: 1.6, start: () => { from = things[a].root.position.x; }, run: (p) => { const t = things[a]; t.flying = true; t.root.position.x = from + p * 1.2; friend.root.position.set(t.root.position.x, 0.25, t.z - 0.45); } });
    } else if (verb === 'clock') {
      const [h, m] = a.split(':').map(Number), to = (h % 12) * 60 + m;
      out.push({ long: 2.4, run: (p) => { const now = Math.round((420 + ((to - 420 + 720) % 720) * p) / 5) * 5; drawClock({ hour: Math.floor(now / 60) % 12 || 12, min: now % 60 }); } });
    } else if (verb === 'pose') {
      if (a === 'sit') { out.push(walkAct(() => friend, () => new THREE.Vector3(things.chair.root.position.x, 0, things.chair.root.position.z + 0.12))); }
      out.push({ long: 1.4, start: () => { friend.doing = a; if (a === 'sit') { const c = things.chair.root; c.rotation.y = 1; c.scale.setScalar(1.3); friend.root.rotation.y = 1; friend.root.position.set(c.position.x + 0.1, 0.05, c.position.z + 0.08); } if (a === 'shout') { const arcs = soundArcs((friend.height - 0.46) / 1.45); friend.root.add(arcs); const yell = card('AAA!', 0.62, 0.3, '#ffd21f', 0.8); yell.position.set(0.72, friend.height - 0.2, 0.3); friend.root.add(yell); friend.held = [arcs, yell]; } }, run: () => {} });
    } else if (verb === 'cross') out.push({ long: 0.9, start: () => { const x = card('✕', 0.42, 0.42, '#d9483b', 0.8, '#ffffff'); x.position.set(0, friend.height + 0.16, 0.3); friend.root.add(x); (friend.held ??= []).push(x); }, run: () => {} });
    else if (verb === 'close') out.push(walkAct(() => friend, nextTo(b ?? a))), out.push({ long: 1.1, run: (p) => things[a].root.userData.progress(1 - p) });
    else if (verb === 'reach') out.push({ long: 1.2, start: () => { const t = things[a]; friend.root.position.set(t.root.position.x - 0.34, 0, -2.85); friend.root.rotation.y = 0; friend.doing = 'hand'; }, run: () => {} });
    else if (verb === 'tick') out.push({ long: 0.6, start: () => { const t = things[a], x = card('✓', 0.3, 0.3, '#17703f', 0.8, '#ffffff'); x.position.set(0.3, t.max.y - 0.05, 0.14); t.root.add(x); }, run: () => {} });
    else if (verb === 'cards') a.forEach((_, i) => out.push({ long: 0.75, start: () => { sentence.hidden = false; sentence.textContent = a.slice(0, i + 1).join(' '); }, run: () => {} }));
    else if (verb === 'count') {
      const list = [...Array(Math.floor(a / 10)).fill(10), ...Array(a % 10).fill(1)];
      let sum = 0;
      for (const add of list) { sum += add; const n = sum; out.push({ long: 0.7, start: () => { if (counter.group) disposePlace(counter.group); counter.group = new THREE.Group(); counter.group.position.z = -0.6; pile(counter.group, counter.unit, n); place.add(counter.group); counter.n = -1; sentence.hidden = false; sentence.textContent = `${n}`; }, run: () => {} }); }
    }
  }
  return out;
}
function playStage(dt) {
  if (!stage) return;
  const now = stage.list[stage.at];
  if (!now) return;
  if (!stage.on) { now.start?.(); stage.on = true; stage.t = 0; }
  stage.t += dt;
  const p = calm ? 1 : Math.min(1, stage.t / now.long);
  now.run(p);
  if (stage.t >= now.long) { now.run(1); stage.at += 1; stage.on = false; }
}

// ---- a job for the hands after a right answer: the sentence is carried out, and something happens ----
// Gestures differ: swipe along (dx), pull or push up and down (dy), rub back and forth (rub), keep a finger
// on it (hold), or hit it a few times (tap). Tapping three times also works, for hands that cannot swipe.
function jobFor(t, q) {
  const last = q.good.at(-1);
  if (t.id === 'steps') return { on: 'kick', dy: 1, tr: 'Gol at: parmağını topun üstünden yukarı sürükle.' };
  if (t.id === 'pack') return { on: 'bag', dx: 1, tr: 'Fermuarı çek: parmağını çantanın üstünde sağa sürükle.' };
  if (t.id === 'night') return { on: last, dy: 1, tr: 'Günü bitir: ışığı kapatmak için parmağını aşağı çek.' };
  if (t.id === 'sign') return { on: last, dx: 1, drive: true, tr: 'Yola çık: parmağını aracın üstünde sağa sürükle.' };
  if (t.id === 'library' || t.id === 'two') return { on: last, dx: 1, door: true, tr: 'Kapıyı aç: parmağını kapının üstünde yana sürükle.' };
  if (t.id === 'greet' && q.good.includes('bell')) return { on: 'bell', dy: 1, tr: 'Zili çal: parmağını zilin üstünden aşağı çek.' };
  if (t.id === 'start' || t.id === 'finish') return { on: 'bell', dy: 1, spawn: true, tr: 'Ders zilini çal: parmağını zilin üstünden aşağı çek.' };
  if (t.id === 'alarm') return { on: 'clock', tap: true, tr: 'Alarm çalıyor! Susturmak için saate üç kez vur.' };
  if (t.id === 'cat') return { on: last, dy: 1, cat: true, tr: 'Kediyi yanına al: parmağını kedinin üstünde yukarı sürükle.' };
  if (t.id === 'do' || (t.id === 'ask' && (q.good.includes('the window') || q.good.includes('some water')))) {
    const what = t.id === 'do' ? last : q.good.includes('the window') ? 'window' : 'bottle';
    if (what === 'bottle') return { on: 'bottle', hold: true, tr: 'Suyu iç: parmağını şişenin üstünde basılı tut.' };
    const shut = q.good.includes('close');
    return { on: what, dx: 1, shut, tr: what === 'door' ? 'Kapıyı aç: parmağını kapının üstünde yana sürükle.' : shut ? 'Pencereyi kapat: parmağını pencerede yana sürükle.' : 'Pencereyi aç: parmağını pencerede yana sürükle.' };
  }
  if (t.id === 'fix') {
    if (q.map.sponge) return { on: 'board', rub: true, tr: 'Tahtayı sil: parmağını tahtada ileri geri sürt.' };
    return { on: 'plants', hold: true, tr: 'Çiçekleri sula: parmağını çiçeklerin üstünde basılı tut.' };
  }
  return null;
}
function startJob(t, q) {
  const found = jobFor(t, q);
  if (!found) return;
  job = { ...found, k: 0, idle: 0, done: false };
  if (job.on === 'kick') {
    for (const sign of [things.one, things.back]) if (sign) sign.root.visible = false;
    const net = new THREE.Group(); PROPS.goal(net); net.position.set(0, 0, -0.9); net.scale.setScalar(1.15); place.add(net);
    const ball = net.children.at(-1); place.attach(ball); ball.position.set(0, 0.22, -0.4);
    job.ball = ball;
  }
  if (job.on === 'bag') { const zip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.06), new THREE.MeshStandardMaterial({ color: 0xffd21f })); things.bag.root.add(zip); job.zip = zip; zip.position.set(-0.24, 0.68, 0.2); }
  if (job.spawn) { const bell = makeThing('bell'); bell.root.position.set(-1.25, 0.15, -1.9); bell.root.scale.setScalar(1.1); bell.x = -1.25; place.add(bell.root); things.bell = bell; framed = ''; }
  if (job.drive) job.from = things[job.on].root.position.x;
  if (job.cat) { const hid = things[job.on].root; job.animal = hid.userData.cat; place.attach(job.animal); job.from = job.animal.position.clone(); meow(); }
}
// A short word that jumps up over something and fades away.
function pop(text, x, y, z, bg = '#ffffff') {
  const sign = card(text, Math.max(0.5, text.length * 0.13), 0.34, bg, 0.66);
  sign.position.set(x, y, z); place.add(sign);
  effects.push({ t: 0, long: 1.7, run: (p) => { sign.position.y = y + p * 0.35; sign.material.opacity = p < 0.75 ? 1 : (1 - p) * 4; if (p >= 1) disposePlace(sign); } });
}
// What jumps out of a room: books from the library, a ball from the gym, paint from the art room, bubbles from the lab.
function surprise(id) {
  const [a, b] = corners(things[id]), x = (a.x + b.x) / 2, kind = { library: 'book', gym: 'ball', art: 'paint', lab: 'bubble' }[id];
  if (!kind) return;
  const colors = [0xd9483b, 0x3577d4, 0x3f9b52, 0xf2a02c, 0x8e4ec6];
  for (let i = 0; i < (kind === 'ball' ? 1 : 9); i++) {
    const geometry = kind === 'book' ? new THREE.BoxGeometry(0.28, 0.2, 0.07) : new THREE.SphereGeometry(kind === 'ball' ? 0.24 : 0.07 + (i % 3) * 0.03, 18, 12);
    const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: kind === 'ball' ? 0xe8792a : kind === 'bubble' ? 0xbfe8ff : colors[i % 5], roughness: kind === 'bubble' ? 0.1 : 0.6, transparent: kind === 'bubble', opacity: kind === 'bubble' ? 0.7 : 1 }));
    place.add(m);
    const side = kind === 'ball' ? 0.7 : (i - 4) * 0.26;
    effects.push({ t: -i * 0.07, long: kind === 'ball' ? 2.2 : 1.8, run: (p) => {
      const k = Math.max(0, p);
      m.visible = p > 0 && p < 1;
      const y = kind === 'ball' ? 1.5 * Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) + 0.24 : kind === 'bubble' ? 0.7 + k * 1.8 : 0.9 + Math.sin(k * Math.PI) * 1.1 - k * 0.7;
      m.position.set(x + side * k * (kind === 'ball' ? 1.6 : 1), y, -3.0 + k * (kind === 'ball' ? 2.2 : 0.9)); m.rotation.set(k * 5, k * 3, k * 4);
      if (p >= 1) disposePlace(m);
    } });
  }
}
// How far the job has come, 0 to 1: the thing follows the finger.
function jobShow(k) {
  const thing = things[job.on];
  if (job.on === 'kick') { job.ball.position.set(0.15 * Math.sin(k * Math.PI), 0.22 + Math.sin(k * Math.PI) * 0.55 + 0.25 * k, -0.4 - 0.7 * k); job.ball.rotation.x = -k * 12; return; }
  if (job.on === 'clock') { clockFace.rotation.z = Math.sin(k * Math.PI * 9) * 0.25 * (1 - k); return; }
  if (job.door) { thing.leaf ??= openDoor(job.on); thing.leaf.rotation.y = -1.25 * k; return; }
  if (job.drive) { thing.flying = true; const x = job.from + k * k * 2.6, z = thing.z + Math.min(1, k * 2.5) * 0.9; thing.root.position.x = x; thing.root.position.z = z; if (you) you.root.position.set(x, job.on === 'v_bike' ? 0.3 : 0, z - (job.on === 'v_bike' ? 0 : 0.5)); return; }
  if (job.cat) {
    const head = new THREE.Vector3(you.root.position.x, 1.42, you.root.position.z + 0.08);
    job.animal.position.lerpVectors(job.from, head, k); job.animal.position.y += Math.sin(k * Math.PI) * 0.8; job.animal.rotation.y = Math.sin(k * Math.PI * 2) * 0.6; return;
  }
  if (job.on === 'bell') { const swing = thing.root.userData.ring; swing.rotation.z = Math.sin(k * Math.PI * 6) * 0.5; return; }
  if (job.zip) { job.zip.position.x = -0.24 + 0.48 * k; return; }
  if (job.on?.startsWith('n_')) { sun.intensity = 1.5 * (1 - 0.8 * k); hemi.intensity = 1.7 * (1 - 0.6 * k); root.style.setProperty('--night', `${0.45 * k}`); night.style.display = 'block'; night.style.opacity = `${0.45 * k}`; return; }
  if (job.on === 'bottle') {
    job.from ??= thing.root.position.clone();
    const mouth = new THREE.Vector3(you.root.position.x - 0.45, 0.8, you.root.position.z + 0.35);
    thing.root.position.lerpVectors(job.from, mouth, Math.min(1, k * 2)); thing.lift = thing.root.position.y; thing.flying = true; thing.root.rotation.z = -Math.min(1, k * 2) * 1.0; stoolOf(thing, false); you.play('drink'); return;
  }
  thing.root.userData.progress?.(job.shut ? 1 - k : k);
  if (job.on === 'plants' && k > (job.poured ?? 0)) { job.poured = k + 0.3; water(thing.root.position.x, thing.root.position.z + 0.3); }
}
function jobStep(amount) {
  if (!job || job.done) return;
  const before = job.k;
  job.k = Math.min(1, job.k + amount); job.idle = 0; jobShow(job.k);
  if (job.on === 'bell' && Math.floor(job.k * 3) > Math.floor(before * 3)) ding();
  if (job.on === 'clock' && Math.floor(job.k * 3) > Math.floor(before * 3)) { play('ui-tap_v1', 0.6); pop('Tak!', 0.9, clockFace.position.y + 0.2, -2.0, '#ffd21f'); }
  if (job.k < 1) return;
  job.done = true; play('correct_v1', 0.5);
  const thing = things[job.on];
  if (job.on === 'bell') { // The bell brings the children in.
    const guests = ['ece', 'ali'].map((id) => makePerson(id));
    guests.forEach((g, i) => { g.root.position.set(5 + i, 0, -2); place.add(g.root); extraKids.push(g); const end = new THREE.Vector3(1.0 + i * 0.75, 0, -2.1); effects.push({ t: 0, long: 1.6, run: (p) => { g.root.position.lerpVectors(new THREE.Vector3(5 + i, 0, -2), end, p); g.root.rotation.y = p < 1 ? -Math.PI / 2 : 0; g.kid.play(p < 1 ? 'walk' : 'wave'); } }); });
    pop('Ding dong!', -0.4, 2.3, -1.6, '#ffd21f');
  }
  if (job.door) { surprise(job.on); play('level-complete', 0.4); }
  if (job.drive) { pop(job.on === 'v_bike' ? 'Zır zır!' : 'Düt düt!', things[job.on].root.position.x - 0.4, 1.7, -1, '#ffd21f'); play('level-complete', 0.4); }
  if (job.cat) { meow(); setTimeout(meow, 700); pop('Miyav!', you.root.position.x - 0.1, 2.3, you.root.position.z, '#ffd21f'); }
  if (job.on === 'clock') { clockFace.rotation.z = 0; pop('Sustu. Günaydın!', 0, clockFace.position.y + 0.9, -2.0, '#d9f2c9'); }
  if (job.on === 'bottle') pop('Ohh, serin!', you.root.position.x - 0.2, 2.1, you.root.position.z, '#d9f2c9');
  if (job.on === 'window') {
    if (job.shut) pop('Oh, sıcacık!', thing.root.position.x, 2.1, -2.4, '#d9f2c9');
    else { pop('Vuuu! Kâğıtlar uçtu!', thing.root.position.x, 2.2, -2.4, '#d9f2c9'); flyingPapers(thing.root.position.x); }
  }
  if (job.on === 'door') pop('Gıcırr!', thing.root.position.x, 2.0, thing.root.position.z, '#d9f2c9');
  if (job.on === 'board') pop('Pırıl pırıl!', thing.root.position.x, 2.1, thing.root.position.z + 0.2, '#d9f2c9');
  if (job.on === 'plants') { bloom(thing); pop('Çiçek açtı!', thing.root.position.x, 1.7, thing.root.position.z + 0.2, '#d9f2c9'); }
  if (job.on === 'bag') pop('Çanta hazır!', thing.root.position.x, 1.6, thing.root.position.z + 0.2, '#d9f2c9');
  if (job.on === 'kick') { play('level-complete', 0.5); pop('GOOOL!', 0, 2.3, -1.2, '#ffd21f'); }
  const mine = job;
  setTimeout(() => { if (job === mine && K.S.step === 'right') act('next'); }, 2300);
  render();
}
function flyingPapers(from) {
  for (let i = 0; i < 12; i++) {
    const sheet = card('', 0.26, 0.34, '#fffdf5');
    place.add(sheet);
    effects.push({ t: -i * 0.08, long: 2, run: (p) => { const k = Math.max(0, p); sheet.visible = p > 0 && p < 1; sheet.position.set(from + Math.sin(k * 7 + i) * 0.5 - k * (1 + (i % 5) * 0.5), 1.4 + Math.sin(k * 9 + i * 2) * 0.4 - k * (i % 4) * 0.3, -2.9 + k * 2); sheet.rotation.set(k * 6 + i, k * 4, k * 5); if (p >= 1) disposePlace(sheet); } });
  }
}
function bloom(thing) {
  const colors = [0xe0567a, 0xffd21f, 0x8e4ec6, 0xffffff];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshStandardMaterial({ color: colors[i % 4], roughness: 0.6 }));
    m.position.set((i % 2 ? 0.22 : -0.22) + Math.sin(i * 2.4) * 0.14, 0.86 + (i % 3) * 0.08, Math.cos(i * 2.4) * 0.1); thing.root.add(m);
    effects.push({ t: -i * 0.06, long: 0.5, run: (p) => m.scale.setScalar(Math.max(0.01, p)) });
  }
}
const extraKids = [];

// ---- dragging a thing to its place, and turning the clock's hands with a finger ----
let drag = null;
function dragStart(e, id) { drag = { id, x: e.clientX, y: e.clientY, on: false, pointer: e.pointerId }; }
addEventListener('pointermove', (e) => {
  if (job && !job.done && job.down) { const dx = e.clientX - job.down.x, dy = e.clientY - job.down.y; job.down = { x: e.clientX, y: e.clientY }; if (!job.hold && !job.tap) jobStep((job.dx ? Math.abs(dx) : job.rub ? Math.hypot(dx, dy) * 0.6 : Math.abs(dy)) / 260); return; }
  if (turning) { turnClock(e); return; }
  if (!drag || e.pointerId !== drag.pointer || K.S.step !== 'play') return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14) return;
  if (!drag.on) { drag.on = true; const thing = things[drag.id]; thing.dragged = true; if (K.S.held !== drag.id) act(`t-${drag.id}`); }
  const thing = things[drag.id];
  if (!thing) return;
  const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / root.clientWidth * 2 - 1, 1 - e.clientY / root.clientHeight * 2), camera);
  const at = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.6), new THREE.Vector3());
  if (at) { thing.carried = true; stoolOf(thing, false); thing.root.position.set(at.x, at.y - (thing.kid ? 1 : (thing.root.userData.base ?? 0.3) * thing.root.scale.x + 0.2), -0.6); }
});
addEventListener('pointerup', (e) => {
  if (job) job.down = null;
  turning = false;
  if (!drag || e.pointerId !== drag.pointer) return;
  const { id, on } = drag; drag = null;
  if (!on) return;
  if (things[id]) things[id].dragged = false;
  const map = R.variant(K.S).map ?? {};
  const over = [...spotLayer.children].find((b) => b.dataset.spot && !(b.dataset.spot in map) && (() => { const r = b.getBoundingClientRect(); return e.clientX >= r.left - 20 && e.clientX <= r.right + 20 && e.clientY >= r.top - 20 && e.clientY <= r.bottom + 20; })());
  if (over && K.S.held === id) act(`t-${over.dataset.spot}`);
});
let turning = false;
function turnClock(e) {
  const c = screen(clockFace.position.clone()), edge = screen(clockFace.position.clone().add(new THREE.Vector3(0.72, 0, 0)));
  const dx = e.clientX - c[0], dy = e.clientY - c[1], far = Math.hypot(dx, dy) / (edge[0] - c[0]), angle = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
  if (far < 0.62) { const hour = Math.round(angle / (Math.PI / 6)) % 12 || 12; for (let i = 0; i < 12 && K.S.hour !== hour && K.S.step === 'play'; i++) act('t-hour'); }
  else { const min = (Math.round(angle / (Math.PI / 2)) % 4) * 15; for (let i = 0; i < 4 && K.S.min !== min && K.S.step === 'play'; i++) act('t-min'); }
}

// ---- actions, events, save ----
const snapshot = () => ({ ...K.api.snapshot(), events: [] });
function save() {
  const data = { ...snapshot(), ...(classic ? { classic } : {}) };
  bridge.emit('save', { snapshot: data });
  if (!bridge.embedded) try { localStorage.setItem(SAVE, JSON.stringify(data)); } catch { /* private mode */ }
}
let job_ = null;
function act(action) {
  job_ = null;
  const before = { step: K.S.step, held: K.S.held }, kind = K.S.step === 'play' && !K.S.done ? R.variant(K.S).type : null;
  if (!K.api.step(action)) return;
  task.dataset.gaConfirmed = action;
  const after = K.api.state();
  let wrong = false, right = false;
  for (const e of after.events) { bridge.emit(e.type, e.payload); if (e.type === 'attempt') { if (e.payload.correct) right = true; else wrong = true; } if (e.type === 'level_completed') play('level-complete'); }
  const id = action.slice(2);
  // The thing itself answers: the bell rings, the window opens, the plants lift their leaves.
  if (action === 't-bell') { ding(); effects.push({ t: 0, long: 1.4, run: (p) => { const swing = things.bell?.root.userData.ring; if (swing) swing.rotation.z = Math.sin(p * 22) * 0.55 * (1 - p); } }); }
  if (wrong) play('try-again', 0.5);
  else if (after.step === 'right' && before.step !== 'right') play('correct_v1', 0.5); else if (action !== 't-bell') play('ui-tap_v1', 0.4);
  if (right || (action.startsWith('t-') && after.seq.includes(id))) {
    // A small squash and stretch: the thing answers the touch.
    const hit = things[id]?.root;
    if (hit && !calm) { const size = hit.scale.x; effects.push({ t: 0, long: 0.45, run: (k) => { const q = Math.sin(k * Math.PI * 3) * (1 - k) * 0.14, base = hit.scale.x || size; hit.scale.set(base, base * (1 + q), base); } }); }
    // What the child is about to do by hand has not happened yet.
    const byHand = after.step === 'right' ? jobFor(R.task(after), R.variant(after))?.on : null;
    job_ = byHand;
    if (id !== byHand) { things[id]?.root?.userData.open?.(); things[id]?.root?.userData.water?.(); things[id]?.root?.userData.wipe?.(); }
    if (before.held === 'can') things.plants?.root.userData.water?.();
  }
  save(); render();
  // Whatever is touched does its own act, right or wrong: the sentence decides which act was wanted.
  if (action.startsWith('t-') && (kind === 'tap' || kind === 'order') && id !== job_) react(id, !wrong);
  if (action.startsWith('t-') && kind === 'tap' && !wrong && id === job_ && things[id]?.root?.userData.peek) react(id, true);
  if (right && before.held && id !== job_) done(before.held, id);
  // A permission that was asked for is given: the window opens, the water is drunk.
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
function react(id, right) {
  const thing = things[id];
  if (!thing) return;
  const to = (long, run) => effects.push({ t: 0, long: calm ? 0.01 : long, run });
  // There and, if it was not what the sentence named, back again.
  const act1 = (p) => (right ? Math.min(1, p * 2) : Math.sin(p * Math.PI));
  if (thing.painted) { if (PAINTED.corridor[id] && placeName === 'corridor') { thing.leaf ??= openDoor(id); to(1.3, (p) => { thing.leaf.rotation.y = -1.25 * act1(p); }); } return; }
  if (thing.root.userData.peek) { to(1.5, (p) => thing.root.userData.peek(act1(p), right ? 'cat' : null)); return; }
  if (id.startsWith('v_')) {
    // The right one sets off for school with the child on it; another one only rocks and stays.
    if (right) { const from = thing.root.position.x; to(1.7, (p) => { thing.flying = true; thing.root.position.x = from + p * p * 7; if (you) { you.root.position.set(thing.root.position.x, id === 'v_bike' ? 0.3 : 0, thing.z - (id === 'v_bike' ? 0 : 0.5)); } }); } else to(0.9, (p) => { thing.root.rotation.z = Math.sin(p * 25) * 0.06 * (1 - p); });
    return;
  }
  if (thing.root.userData.progress && (id === 'door' || id === 'window')) { to(1.3, (p) => thing.root.userData.progress(act1(p))); return; }
  if (id === 'bottle' && you) {
    const from = thing.root.position.clone(), mouth = new THREE.Vector3(you.root.position.x + 0.1, 0.7, you.root.position.z + 0.2);
    if (right) you.play('drink');
    to(1.4, (p) => { const k = Math.sin(p * Math.PI); thing.root.position.lerpVectors(from, right ? mouth : from.clone().setY(from.y + 0.3), k); thing.root.rotation.z = k * (right ? -1 : 0.5); });
  } else if (id === 'vcard' || id === 'map') {
    const from = thing.root.position.clone();
    to(1.2, (p) => { const k = Math.sin(p * Math.PI); thing.root.position.y = from.y + k * (right ? 0.6 : 0.2); thing.root.rotation.y = right ? p * Math.PI * 2 : Math.sin(p * 18) * 0.3 * (1 - p); if (p >= 1) thing.root.rotation.y = 0; });
  }
}
// The tool that reached the right place does its work there.
function done(tool, on) {
  const thing = things[on];
  if (!thing) return;
  if (tool === 'can' || tool === 'sponge') {
    if (tool === 'can') water(thing.root.position.x, thing.root.position.z + 0.3);
    effects.push({ t: 0, long: 1.2, run: (p) => thing.root.userData.progress?.(p) });
  }
}
function openDoor(id) {
  const [a, b] = paintedRect('corridor', id), r = PAINTED.corridor[id], w = b.x - a.x, h = a.y - b.y;
  const map = shared('corridor').clone(); map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping; map.repeat.set(r[2] - r[0], r[3] - r[1]); map.offset.set(r[0], 1 - r[3]); map.needsUpdate = true;
  const g = new THREE.Group(); g.position.set(a.x, b.y, WALL.z + 0.02);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x3a2a3c, toneMapped: false })); dark.position.set(w / 2, h / 2, 0); g.add(dark);
  const hinge = new THREE.Group(); hinge.position.z = 0.01; g.add(hinge);
  const leaf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false, side: THREE.DoubleSide })); leaf.position.set(w / 2, h / 2, 0); hinge.add(leaf);
  place.add(g);
  return hinge;
}
function soundArcs(k) {
  const g = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: 0x14233f, toneMapped: false });
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1 + i * 0.085, 0.018, 6, 16, 1.5), ink); arc.position.set(side * 0.3, 1.08 * k, 0.3); arc.rotation.z = side > 0 ? -0.75 : Math.PI - 0.75; g.add(arc); }
  return g;
}
function answer(action, id, before, after, right) {
  const thing = things[id];
  // A counted pencil or book flies from the small stand into the pile.
  if (counter && counter.unit !== 'step' && (action === 't-ten' || action === 't-one') && thing) {
    const g = new THREE.Group(); PROPS[`${counter.unit}_${id}`](g); g.userData.stool.visible = false; place.add(g);
    const from = thing.root.position.clone(), to = new THREE.Vector3(id === 'ten' ? -0.45 : 0.4, 0.45 - 0.34, -0.55);
    effects.push({ t: 0, long: 0.55, run: (p) => { g.position.lerpVectors(from, to, p); g.position.y += Math.sin(p * Math.PI) * 0.9; if (p >= 1) disposePlace(g); } });
  }
  // A day card turns round when it is chosen.
  if (action.startsWith('t-') && ['mon', 'tue', 'wed', 'thu', 'fri'].includes(id) && thing) effects.push({ t: 0, long: 0.5, run: (p) => { thing.root.rotation.y = Math.sin(p * Math.PI * 2) * 0.9; } });
  if (!right) return;
  // A friend starts the job with what they were given.
  const to = things[id];
  if (before.held && to?.kid) {
    to.anim = { can: 'push', sponge: 'wave', books: 'hug', paper: 'point' }[before.held] ?? to.anim;
    if (before.held === 'can' && things.plants) water(things.plants.root.position.x, things.plants.root.position.z + 0.3);
    else if (before.held === 'can') { const g = new THREE.Group(); PROPS.plants(g); g.userData.stool.visible = false; g.position.set(to.x + 0.55, -0.3, to.z + 0.45); g.scale.setScalar(0.8); place.add(g); water(to.x + 0.5, to.z + 0.5); setTimeout(() => g.userData.water(), 900); }
    if (before.held === 'sponge') { const g = new THREE.Group(); PROPS.board(g); g.position.set(to.x + 0.75, 0, -2.4); g.scale.setScalar(0.9); place.add(g); setTimeout(() => g.userData.wipe(), 900); }
  }
}

function button(parent, action, text, onTap, cls = 'big') {
  const b = $('button', cls, parent); b.type = 'button'; b.dataset.gaAction = action; b.textContent = text;
  b.addEventListener('click', () => { wake(); (onTap || (() => act(action)))(); });
  return b;
}
const heard = new Set();
const mix = (list, key) => { const n = [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % list.length; return [...list.slice(n), ...list.slice(0, n)]; };
function tapSpot(id) {
  const s = K.api.state(), q = R.variant(s);
  // A friend who has something to say says it when nothing is being carried to them.
  if (q.lines?.[id] && !s.held) { aside = { id, text: q.lines[id] }; heard.add(`${placeKey}-${id}`); spoken = ''; render(); if (!(id in (q.map ?? {}))) return; } else if (!s.held) aside = null;
  // A thing is taken and given from where the child stands, outside the row: the child covers nobody.
  if (R.variant(s).type === 'pairs') { act(`t-${id}`); return; }
  walkTo(id);
}
function endScreen(s) {
  endBox.hidden = false; endBox.replaceChildren();
  $('h2', '', endBox).textContent = `Aferin${childName ? `, ${childName}` : ''}! Okul günün bitti. 🌙`;
  const clean = s.records.filter((r) => r.clean).length;
  $('p', '', endBox).textContent = 'Bugün yol tarif ettin, izin istedin, eşyaları sahiplerine verdin, sınıfta yardım ettin ve evini topladın.';
  $('p', '', endBox).textContent = `${s.records.length} işin hepsini sonunda kendi başına yaptın. ${clean ? `${clean} tanesini hiç yanlışsız ve ipucusuz bitirdin.` : 'Yanıldığın yerlerde nedenini okuyup yeniden denedin; öğrenmek böyle olur.'}`;
}
const PHASE = { model: 'önce izle', guided: 'birlikte', independent: 'tek başına', transfer: 'yeni yerde' };

let onward = 0;
function render() {
  const s = K.api.state();
  if (s.step !== 'intro') makeYou(s.look);
  const intro = s.step === 'intro', done = Boolean(s.done), t = intro || done ? null : R.task(s), q = t ? R.variant(s) : null;
  // A listening task without a voice (or with the sound off) is read instead, and counted as reading.
  if (q?.listen && !s.read && s.step === 'play' && !canSpeak()) { act('read'); return; }
  const key = intro ? 'intro' : done ? 'end' : `${R.taskId(s)}-${s.round}-${s.tries}-${s.step === 'demo' ? 'show' : 'turn'}`;
  if (key !== placeKey) {
    const nextPlace = intro ? 'corridor' : done ? 'bedroom' : q.place || t.place;
    if (place) { populate(null, null); disposePlace(place); }
    place = buildPlace(nextPlace); scene.add(place); placeKey = key; placeName = nextPlace;
    populate(t, q);
    goal = friendGoal = null; aside = null; effects = []; extra = []; stage = null; job = null; drag = null;
    for (const g of extraKids.splice(0)) g.root.removeFromParent();
    if (friend) { for (const held of friend.held ?? []) disposePlace(held); friend.held = []; friend.doing = null; }
    night.style.opacity = '0'; night.style.display = 'none'; sun.intensity = 1.5; hemi.intensity = 1.7; clockFace.rotation.z = 0;
    if (t?.id === 'table') { const table = card('9:00  Maths\n10:00  English\n11:00  Music', 2.7, 1.45, '#ffffff', 0.78); table.position.set(0, 2.25, -2.6); place.add(table); extra.push([new THREE.Vector3(-1.35, 2.97, -2.6), new THREE.Vector3(1.35, 1.53, -2.6)]); }
    const wide = Math.max(1.1, counter?.unit === 'step' ? 1.95 : 0, reach(-0.8));
    home.set(done ? 0 : Object.keys(things).length ? clearOf(-0.8, wide) : 2.2, 0, done ? -0.4 : -0.8);
    you?.root.position.copy(home); you?.root.rotation.set(0, 0, 0); framed = '';
    if (s.step === 'demo') { demoScene(q); stage = { list: steps(q), at: 0, on: false, t: 0 }; }
    if (t) storyFor(s, t);
  }
  if (s.step !== 'demo') settle(s, q);
  if (counter && counter.n !== s.n && s.step !== 'demo') {
    if (counter.group) disposePlace(counter.group);
    counter.n = s.n; counter.group = new THREE.Group(); counter.group.position.z = counter.unit === 'step' ? -1.5 : -0.6; pile(counter.group, counter.unit, s.n); place.add(counter.group);
  }
  // A chosen child may be one of the choosers, so only the others are taken away.
  if (!intro && chooser.length) { chooser.forEach((c) => { if (c !== you) c.root.removeFromParent(); }); chooser = []; }
  if (you) { you.root.visible = !intro; if (!intro && !you.root.parent) scene.add(you.root); }
  clockFace.visible = q?.type === 'clock';
  if (clockFace.visible && !(s.step === 'demo' && stage?.at > 0)) drawClock(s.step === 'demo' ? { hour: 7, min: 0 } : s, t.id === 'alarm');

  row.replaceChildren(); spotLayer.replaceChildren(); tools.replaceChildren();
  if (s.step !== 'right') job = null;
  endBox.hidden = true;
  top.hidden = bubble.hidden = done;
  if (done) { tipBox.hidden = whyBox.hidden = sentence.hidden = true; synth?.cancel(); endScreen(s); return; }

  where.hidden = intro;
  if (t) {
    const n = R.DAY.findIndex((d) => d.level === t.level), jobs = R.DAY[n].tasks, at = jobs.findIndex((x) => x.id === t.id), need = R.needed(s);
    where.textContent = `${n + 1}/${R.DAY.length} · iş ${at + 1}/${jobs.length}`;
    // How many right answers in a row this job still wants, and how far a pick of many has come.
    if (need > 1) where.textContent += ` · ${'●'.repeat(Math.min(need, s.streak + (s.step === 'right' ? 1 : 0)))}${'○'.repeat(Math.max(0, need - s.streak - (s.step === 'right' ? 1 : 0)))}`;
    if (q.type === 'pairs' && q.good.length > 1) where.textContent += ` · ${s.seq.length}/${q.good.length} yerinde`;
  }
  // The bar says what to do now; a point of language is said by the speaker, under the sentence.
  task.textContent = intro ? `Merhaba${childName ? ` ${childName}` : ''}! Okulda bir gün geçireceksin. Bir çocuk seç, sonra güne başla.` : barText(s, t, q);
  if (t && s.tries >= 2) where.textContent = `${where.textContent.split(' · ')[0]} · birlikte`;
  const line = intro ? `Good morning${childName ? `, ${childName}` : ''}!` : s.step === 'demo' ? q.demo.say : s.step === 'right' ? 'Great, thank you!' : aside ? aside.text : q.say;
  const speakerId = intro ? '' : aside && s.step === 'play' ? aside.id : q.who;
  const hidden = Boolean(q?.listen && !s.read && s.step === 'play' && !aside);
  const tip = q?.tip && s.step === 'play' && s.tries === 0 && s.round === 0 && !aside ? q.tip : '';
  const signature = `${speakerId}|${line}|${hidden}|${tip}`;
  if (signature !== spoken) {
    spoken = signature; bubble.replaceChildren();
    if (speakerId) $('small', '', bubble).textContent = PEOPLE[speakerId][0];
    if (hidden) {
      bubble.append('🔊 Dinle…');
      const b = button(bubble, 'read', 'Yazıyı göster (okuma sayılır)', null, '');
      b.lang = 'tr';
    } else {
      const text = $('span', '', bubble); text.lang = 'en'; text.textContent = line;
      if (q?.listen && s.step === 'play' && !canSpeak()) { const note = $('small', '', bubble); note.lang = 'tr'; note.textContent = muted ? 'Ses kapalı: anonsu okuyarak çöz.' : 'Bu cihazda İngilizce ses yok: anonsu okuyarak çöz.'; }
    }
    speak(line);
  }
  tipBox.hidden = !tip; tipBox.textContent = tip ? `💡 ${tip}` : '';
  // After two wrong answers on a task the way to think about it is shown without being asked.
  const advice = s.msg || (s.step === 'play' && s.tries >= 2 ? `Nasıl düşüneceksin: ${q.clue ?? q.why}` : '');
  whyBox.hidden = !advice; whyBox.textContent = advice;
  if (s.step !== 'demo') sentence.hidden = !(q && (q.type === 'words' || q.type === 'count') && (s.step === 'play' || s.step === 'wrong'));
  else if (!stage || stage.at === 0) sentence.hidden = true;
  if (q?.type === 'words' && s.step !== 'demo') sentence.textContent = s.step === 'wrong' ? '✗ ………' : s.seq.join(' ') || '✍️ ………';
  if (q?.type === 'count' && s.step !== 'demo') sentence.textContent = q.unit === 'step' ? `Yürüdüğün kare: ${s.n}` : `${q.unit === 'pencil' ? 'Kutudaki kalem' : 'Masadaki kitap'}: ${s.n}`;

  const listen = () => { if (!(q?.listen)) aside = null; spoken = ''; if (K.S.step === 'demo') placeKey = ''; render(); };
  if (intro) {
    LOOKS.forEach((_, i) => { const b = button(spotLayer, `look-${i}`, '', null, 'spot'); b.dataset.look = i; b.setAttribute('aria-label', `${i + 1}. görünüm`); if (i === s.look) b.classList.add('done'); });
    button(row, 'start', 'Güne başla ▶', null, 'big go').dataset.gaPrompt = 'start';
    button(tools, 'listen', '↻ Tekrar dinle', listen, '');
    return;
  }
  button(tools, 'listen', canSpeak() ? '↻ Tekrar dinle' : '↻ Tekrar oku', listen, '');
  if (s.step === 'demo') { button(row, 'go', 'Sıra bende ▶', null, 'big go'); return; }
  friendGoal = null; if (friend && !friend.doing) { friend.root.position.copy(friendHome); friend.root.rotation.y = 0; }
  // The day goes on by itself after a right answer, also when the game is reopened at that moment.
  clearTimeout(onward);
  if (s.step === 'right') {
    if (!job) startJob(t, q);
    if (!job) onward = setTimeout(() => { if (K.S.step === 'right') act('next'); }, 1900);
    else if (!job.done) {
      task.textContent = job.tr;
      // A hand left still for long: the day goes on.
      onward = setTimeout(() => { if (K.S.step === 'right') act('next'); }, 12000);
      const b = $('button', 'job', spotLayer); b.type = 'button'; b.dataset.job = job.on; b.textContent = '👆'; b.setAttribute('aria-label', job.tr);
      b.addEventListener('pointerdown', (e) => { wake(); job.down = { x: e.clientX, y: e.clientY }; clearTimeout(onward); onward = setTimeout(() => { if (K.S.step === 'right') act('next'); }, 12000); });
      b.addEventListener('click', () => jobStep(0.34));
      if (job.tap) b.textContent = '✋';
    }
  }
  if (s.step === 'wrong') { button(row, 'again', 'Yeni soruyla dene ▶', null, 'big go'); return; }
  if (s.step !== 'play') return;
  const hint = R.helped(s) ? [...R.goodActions(s)][0] : null;
  if (q.type === 'words') for (const w of q.spots) { if (!s.seq.includes(w)) button(row, `t-${w}`, w).lang = 'en'; }
  else if (q.type === 'say') for (const line2 of mix(q.spots, key)) button(row, `t-${line2}`, line2, null, 'big line').lang = 'en';
  else if (q.type === 'clock') {
    const dial = $('button', 'spot', spotLayer); dial.type = 'button'; dial.dataset.dial = ''; dial.setAttribute('aria-label', 'İbreleri parmağınla çevir');
    dial.addEventListener('pointerdown', (e) => { wake(); turning = true; turnClock(e); });
    button(row, 't-hour', 'Kısa ibre +1 saat', null, 'big line'); button(row, 't-min', 'Uzun ibre +15 dakika', null, 'big line'); button(row, 't-ok', 'Saati kur ✓', null, 'big go');
  }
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
      // A friend with something to say, and the two things to count with, say how they are used.
      if (q.lines?.[id] && !heard.has(`${key}-${id}`) && !s.held) b.classList.add('talk');
      if (q.type === 'count' && s.n === 0) b.classList.add('point');
      if (q.type === 'pairs' && id in q.map && !fixed) b.addEventListener('pointerdown', (e) => dragStart(e, id));
    }
    if (q.type === 'count') { button(row, 't-clear', q.unit === 'step' ? 'Başa dön ↺' : 'Boşalt ↺', null, 'big line'); button(row, 't-ok', 'Tamam ✓', null, 'big go'); }
    if (q.type === 'multi') button(row, 't-ok', 'Tamam ✓', null, 'big go');
  }
  if (hint) row.querySelector(`[data-ga-action="${CSS.escape(hint)}"]`)?.classList.add('help');
  // The friend who speaks can be touched to say it again.
  if (friend) { const b = $('button', 'spot', spotLayer); b.type = 'button'; b.dataset.friend = ''; b.setAttribute('aria-label', `${PEOPLE[q.who][0]}: tekrar söylesin`); b.addEventListener('click', () => { wake(); aside = null; spoken = ''; render(); }); }
  if (s.seq.length && (q.type === 'words' || q.type === 'order')) button(tools, 'undo', '↶ Geri al', null, '');
  if (!s.hint && t.phase !== 'transfer') button(tools, 'hint', '💡 İpucu', null, '');
}

const DRAGGY = new Set(['card', 'globe', 'seat', 'pairs', 'groups', 'give', 'take', 'tools', 'pin', 'deliver', 'clash', 'pack', 'tidy', 'label', 'fix', 'free']);
function barText(s, t, q) {
  if (s.step === 'demo') return q.demo.tr;
  if (s.step === 'right') return 'Harika, doğru yaptın!';
  if (s.step === 'wrong') return 'Bu olmadı. Nedenini aşağıda oku, sonra yeni soruyla dene.';
  const text = !canSpeak() || s.read ? q.tr.replace('Anonsu dinle', 'Anonsu oku') : q.tr;
  if (R.together(s) && (R.atFirstStep(s) || q.type === 'tap')) return `Birlikte: ${q.join}`;
  const how = DRAGGY.has(t.id) ? `${text} Parmağınla sürükle.` : q.type === 'clock' ? `${text} İbreyi çevir.` : text;
  return s.streak ? `Bir tane daha: ${how}` : s.tries ? `Yeni soru: ${how}` : how;
}
// One story from morning to evening, with a little surprise now and then.
let storyTimer = 0;
function storyFor(s, t) {
  const n = R.DAY.findIndex((d) => d.level === t.level), first = R.DAY[n].tasks[0].id === t.id && !s.tries && !s.streak;
  if (n === 16) rain();
  if (!first || s.step === 'right') { story.hidden = true; return; }
  story.textContent = R.STORY[n]; story.hidden = false; clearTimeout(storyTimer); storyTimer = setTimeout(() => { story.hidden = true; }, 2600);
  // The surprises pass in the sky or along the far wall, never in front of anybody.
  if (n === 0) birds();
  if (n === 11) stray();
  if (n === 17 && placeName === 'square') bus();
}
function rain() {
  const g = new THREE.Group(), drop = new THREE.MeshBasicMaterial({ color: 0x8fc4ee, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 70; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16, 0.012), drop); d.rotation.z = 0.25; g.add(d); }
  place.add(g);
  effects.push({ t: 0, long: 1e9, run: () => { g.children.forEach((d, i) => { const k = (clock * 0.9 + i * 0.137) % 1; d.position.set(((i * 1.37) % 9) - 4.5 - k * 0.5, 3.6 - k * 3.6, -3.05); d.visible = !calm; }); } });
}
// The school bus passes along the far wall of the square: everybody and everything stands in front of it.
function bus() {
  const g = new THREE.Group(), paint = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
  const slab = (w, h, r, d, color, x, y, z = 0) => {
    const o = new THREE.Shape(), hw = w / 2, hh = h / 2;
    o.moveTo(-hw + r, -hh); o.lineTo(hw - r, -hh); o.quadraticCurveTo(hw, -hh, hw, -hh + r); o.lineTo(hw, hh - r); o.quadraticCurveTo(hw, hh, hw - r, hh); o.lineTo(-hw + r, hh); o.quadraticCurveTo(-hw, hh, -hw, hh - r); o.lineTo(-hw, -hh + r); o.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(o, { depth: d, bevelEnabled: false }), paint(color)); m.position.set(x, y, z - d / 2); g.add(m); return m;
  };
  const disc = (r, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 28), paint(color)); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); g.add(m); };
  slab(2.6, 0.98, 0.22, 0.4, 0xffc21f, 0, 0.74); slab(2.5, 0.12, 0.05, 0.02, 0x14233f, 0, 0.55, 0.21); slab(2.3, 0.08, 0.03, 0.3, 0xe8a80c, -0.05, 1.27);
  for (let i = 0; i < 4; i++) { const x = -0.98 + i * 0.44; slab(0.34, 0.36, 0.06, 0.02, 0xbfe3ff, x, 0.92, 0.21); disc(0.075, 0.02, [0x8a5228, 0x2b2b2b, 0xd9883a, 0x5a3418][i], x, 0.86, 0.22); }
  slab(0.3, 0.72, 0.05, 0.02, 0x8fc4ee, 0.88, 0.7, 0.21); slab(0.02, 0.72, 0.005, 0.02, 0x14233f, 0.88, 0.7, 0.23);
  slab(0.1, 0.34, 0.04, 0.02, 0xbfe3ff, 1.18, 0.9, 0.21); disc(0.07, 0.03, 0xfff6c0, 1.24, 0.48, 0.21);
  const sign = card('OKUL', 0.6, 0.18, '#ffffff', 0.7); sign.position.set(-0.2, 0.4, 0.24); g.add(sign);
  for (const x of [-0.82, 0.62]) { disc(0.26, 0.48, 0x1b1f27, x, 0.27, 0); disc(0.11, 0.5, 0xc7ced9, x, 0.27, 0); }
  g.position.set(-8, 0, -3.0); place.add(g);
  effects.push({ t: 0, long: 4.5, run: (p) => { g.position.x = -8 + 16 * p; g.visible = p < 1; } });
}
// A few birds cross the morning sky, above the houses.
function birds() {
  const g = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: 0x2b3a5c, toneMapped: false });
  const flock = [0, 1, 2].map((i) => { const bird = new THREE.Group(); bird.position.set(-i * 0.5, (i % 2) * 0.22, 0); g.add(bird); return [-1, 1].map((side) => { const wing = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.02), ink); m.position.x = side * 0.1; wing.add(m); bird.add(wing); return wing; }); });
  g.position.set(-7, 3.5, -3.1); place.add(g);
  effects.push({ t: 0, long: 6, run: (p) => { g.position.x = -7 + 14 * p; g.visible = p < 1; flock.forEach(([l, r], i) => { const flap = calm ? 0.3 : 0.25 + Math.sin(p * 80 + i) * 0.4; l.rotation.z = -flap; r.rotation.z = flap; }); } });
}
function stray() {
  const g = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: 0xd9883a, roughness: 0.9 });
  const ball = (r, x, y, sx = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), fur); m.position.set(x, y, 0); m.scale.x = sx; g.add(m); };
  ball(0.17, 0, 0.24, 1.4); ball(0.13, 0.28, 0.4); for (const x of [0.22, 0.35]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 8), fur); ear.position.set(x, 0.55, 0); g.add(ear); }
  for (const x of [-0.16, -0.05, 0.08, 0.18]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), fur); leg.position.set(x, 0.07, 0); g.add(leg); }
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 20, Math.PI), fur); tail.position.set(-0.32, 0.32, 0); tail.rotation.z = 0.9; g.add(tail);
  place.add(g);
  effects.push({ t: 0, long: 5, run: (p) => { g.position.set(-6 + 12 * p, Math.abs(Math.sin(p * 60)) * 0.04, -2.95); g.visible = p < 1; } });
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
  if (data.v === 'day2' || data.v === 'day3' || data.v === 'day4' || data.v === 'day5' || data.v === 'day6' || data.v === 'day7') { const { classic: kept, ...state } = data; classic = kept || null; K.api.restore(R.repair(state)); return; }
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
  for (const text of [q?.say, q?.demo?.say, q?.tip && `💡 ${q.tip}`, ...Object.values(q?.lines ?? {})].filter(Boolean)) {
    probe.replaceChildren(); $('small', '', probe).textContent = 'Ms Demir'; probe.append(text);
    w = Math.max(w, probe.offsetWidth); h = Math.max(h, probe.offsetHeight + (q?.tip ? 58 : 0));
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
  const key = `${placeKey}|${K.S.step}|${tools.children.length > 0}|${width}x${height}`;
  if (key === framed && under <= floorRoom) return;
  framed = key; floorRoom = under;
  const box3 = (x1, y1, x2, y2, z) => [new THREE.Vector3(x1, y1, z), new THREE.Vector3(x2, y2, z)];
  const boxes = [...extra, ...Object.values(things).map(corners)];
  if (placeKey === 'intro') boxes.push(box3(-2.95, 1.75, 2.95, 0, -0.9));
  if (counter) boxes.push(counter.unit === 'step' ? box3(-1.95, 2.0, 1.95, 0, -1.5) : box3(-0.9, 1.15, 0.9, 0, -0.35));
  if (clockFace.visible) boxes.push(box3(-0.95, clockFace.position.y + 0.95, 0.95, clockFace.position.y - 0.95, -2.2));
  boxes.push(...namedRects());
  if (friend) { const p = friendHome; boxes.push(box3(p.x - 0.55, friend.height - 0.08, p.x + 0.55, 0, p.z), box3(p.x - 0.3, 0.2, p.x + 0.3, -0.04, p.z + 0.3)); }
  if (you?.root.visible) boxes.push(box3(home.x - 0.55, 1.7, home.x + 0.55, 0, home.z), box3(home.x - 0.3, 0.2, home.x + 0.3, -0.04, home.z + 0.3));
  const at = boxes.map(([p, q]) => { const [x1, y1] = seen(p), [x2, y2] = seen(q); return [x1, y1, x2, y2]; });
  const ys = [...at.flatMap((r) => [r[1], r[3]]), seen(new THREE.Vector3(0, 1.9, -3.2))[1]];
  const topY = Math.max(...ys), tall = topY - Math.min(...ys), side = Math.max(...at.flatMap((r) => [Math.abs(r[0]), Math.abs(r[2])]));
  const banner = top.hidden ? 8 : top.offsetTop + top.offsetHeight + 6;
  root.style.setProperty('--say', `${width > 1100 && height < 620 ? 290 : 430}px`);
  const [widest, highest] = longest();
  const bw = bubble.hidden ? 0 : widest + 10, bh = bubble.hidden ? 0 : Math.max(92, highest) + 4;
  // Indoors the picture never goes above the painted wall.
  const cap = ['street', 'field', 'square'].includes(placeName) ? Infinity : (paintedTop(placeName) - 2.15) / (REACH - 1 + 3.2);
  const fit = (wing) => {
    const most = Math.min((width / 2 - wing) / side, height * 1.7);
    const place2 = (f, room) => Math.max(room + f * topY, Math.min(f * cap, room + f * topY + Math.max(0, height - under - room - f * tall) * 0.6));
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
    return { f, cy };
  };
  // The buttons in the corner take room at the side only where something would otherwise stand behind them.
  // While an example is played the figures walk about, so the room at the sides is kept for them.
  const wing = tools.children.length && width > 700 ? Math.min(176, width * 0.15) : 24;
  let { f, cy } = fit(K.S.step === 'demo' ? wing : 40);
  if (wing > 40 && K.S.step !== 'demo') {
    const edge = tools.offsetLeft + tools.offsetWidth + 8, head = tools.offsetTop - 8;
    if (at.some(([x1, y1, x2, y2]) => width / 2 + f * Math.min(x1, x2) < edge && cy - f * Math.min(y1, y2) > head)) ({ f, cy } = fit(wing));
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
let tailAt = -1, meowAt = 0;
function hidingCat() {
  if (!things.h_on?.root.userData.tail || K.S.done) return;
  const playing = K.S.step === 'play', turn = Math.floor(clock / 1.1) % 3;
  ['h_on', 'h_under', 'h_in'].forEach((id, i) => {
    const tail = things[id]?.root.userData.tail;
    if (!tail) return;
    tail.visible = playing && (calm || i === turn);
    tail.children[0].rotation.z = calm ? 0 : Math.sin(clock * 9) * 0.25;
  });
  if (playing && turn !== tailAt) { tailAt = turn; if (clock > meowAt) { meowAt = clock + 5; meow(); pop('Miyav…', 0, 1.9, -2.4); } }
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
  playStage(dt);
  if (job?.hold && job.down && !job.done) jobStep(dt / 1.6);
  hidingCat();
  if (friend) {
    friend.kid.play(friend.walking ? 'walk' : friend.doing ?? (K.S.step === 'right' && !job ? 'cheer' : job?.done ? 'cheer' : 'idle'));
    friend.kid.update(dt); friend.tag.visible = false;
  }
  for (const g of extraKids) g.kid.update(dt);
  for (const thing of Object.values(things)) {
    if (thing.painted) continue;
    if (thing.follow) { const at = thing.follow.root.position; thing.root.position.set(at.x, 0.72 - (thing.root.userData.base ?? 0) * 0.75, at.z + 0.34); thing.root.scale.setScalar(0.75); }
    else if (!thing.flying && !thing.dragged) { if (K.S.held === thing.id && you?.root.visible) carry(thing, dt); else thing.root.position.y = thing.lift || 0; }
    if (thing.kid) { thing.kid.play(thing.walking ? 'walk' : thing.doing ?? thing.anim ?? 'idle'); thing.kid.update(dt); }
  }
  chooser.forEach((c) => c.update(dt));
  for (const tag of tags.values()) if (tag.visible && tag.parent?.parent) tag.quaternion.copy(tag.parent.getWorldQuaternion(turned).invert()).multiply(camera.quaternion);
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
    if (!tipBox.hidden) { tipBox.style.left = bubble.style.left; tipBox.style.top = `${say.top + bubble.offsetHeight + 6}px`; tipBox.style.maxWidth = `${Math.max(240, bubble.offsetWidth)}px`; }
  }
  for (const b of spotLayer.children) {
    let box2;
    if (b.dataset.look !== undefined) { const x = (b.dataset.look - 2.5) * 1.0; box2 = [new THREE.Vector3(x - 0.45, 1.6, -0.9), new THREE.Vector3(x + 0.45, 0, -0.9)]; }
    else if (b.dataset.friend !== undefined) { if (!friend) continue; const p = friend.root.position; box2 = [new THREE.Vector3(p.x - 0.35, friend.height - 0.45, p.z), new THREE.Vector3(p.x + 0.35, 0, p.z)]; }
    else if (b.dataset.dial !== undefined) box2 = [new THREE.Vector3(-0.72, clockFace.position.y + 0.72, -2.2), new THREE.Vector3(0.72, clockFace.position.y - 0.72, -2.2)];
    else if (b.dataset.job !== undefined) { const t = things[b.dataset.job]; box2 = b.dataset.job === 'clock' ? [new THREE.Vector3(-0.72, clockFace.position.y + 0.72, -2.2), new THREE.Vector3(0.72, clockFace.position.y - 0.72, -2.2)] : !t ? [new THREE.Vector3(-0.4, 0.5, -0.4), new THREE.Vector3(0.4, -0.05, -0.4)] : corners(t); }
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
bridge.on('init', (p) => { childName = typeof p.profile?.nickname === 'string' ? p.profile.nickname.trim().slice(0, 24) : ''; setMuted(p.muted || wasMuted()); load(p.savedSnapshot); spoken = ''; if (running) render(); });
bridge.on('set_muted', (p) => { setMuted(p.muted); spoken = ''; if (running) render(); });
bridge.on('pause', () => { save(); hall?.pause(); synth?.cancel(); });
bridge.on('resume', () => { if (hall && !muted) hall.play().catch(() => {}); });
if (!bridge.embedded && !new URLSearchParams(location.search).has('seed')) { try { load(JSON.parse(localStorage.getItem(SAVE) || 'null')); } catch { /* broken save: start again */ } }
// What a child must be able to see: each thing with its place on the screen and whether anything lies over it.
function marks() {
  const hud = [top, bubble, tipBox, mute, whyBox, sentence, ...row.children, ...tools.children].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
  return [...spotLayer.children].filter((b) => !b.hidden && b.dataset.friend === undefined && b.dataset.look === undefined).map((b) => {
    const r = b.getBoundingClientRect();
    const covered = hud.some((h) => Math.min(r.right, h.right) - Math.max(r.left, h.left) > 4 && Math.min(r.bottom, h.bottom) - Math.max(r.top, h.top) > 4) || r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2;
    return { id: b.dataset.spot, name: R.NAMES[b.dataset.spot]?.[0], rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], covered };
  });
}
// The named parts of the painting on the screen, and whether a bar or the bubble lies over one of them.
function named() {
  const hud = [top, bubble, tipBox, mute, whyBox, sentence, ...row.children, ...tools.children].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
  return namedRects().map(([a, b]) => {
    const [x1, y1] = screen(a), [x2, y2] = screen(b);
    return { rect: [Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2)], covered: x1 < -2 || y1 < -2 || x2 > root.clientWidth + 2 || hud.some((h) => Math.min(x2, h.right) - Math.max(x1, h.left) > 4 && Math.min(y2, h.bottom) - Math.max(y1, h.top) > 4) };
  });
}
window.__day__ = { load: (data) => load(data), raw: () => ({ THREE, renderer, scene, camera, things, friend, you, place, clockFace, counter, root }), busy: () => Boolean(goal?.id), marks, named, shown: () => !stage || stage.at >= stage.list.length, job: () => job && !job.done ? job.on : null, info: () => ({ ...renderer.info.memory, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls }) };

// ---- opening: the world is prepared in small steps behind the loading screen ----
const boot = document.getElementById('boot'), fill = boot?.querySelector('.boot-bar i');
const pause = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
const progress = async (part) => { performance.mark(`boot ${part.toFixed(2)}`); if (fill) fill.style.width = `${Math.round(part * 100)}%`; await pause(); };
async function open() {
  if (wasMuted()) { setMuted(true); const b = document.getElementById('boot-mute'); if (b) b.textContent = '🔇'; }
  const resume = K.S.step !== 'intro';
  const first = K.S.done ? 'bedroom' : resume ? R.variant(K.S).place || R.task(K.S).place : 'corridor';
  const wall = Promise.all([first, ...({ street: ['streetside'], square: ['streetside'], corridor: ['side:corridor'] }[first] ?? [])].map(preload));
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
