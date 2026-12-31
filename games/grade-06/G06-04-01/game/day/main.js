// The new world of My Daily Adventure: draws the state of GAME_RULES, turns taps into kernel actions.
import * as THREE from '../assets/three/three.module.js';
import { makeKid } from './kid.js';
import { PROPS, buildPlace, disposePlace, card, paintedRect, furnish } from './places.js';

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
  maya: ['Maya', { skin: 0xf3c7a3, hairColor: 0x8a3b1a, hair: 'ponytail', girl: true, shirt: 0xe0567a }],
  nora: ['Nora', { skin: 0xa8714e, hairColor: 0x1d130d, hair: 'hijab', scarf: 0x8e4ec6, girl: true, shirt: 0x2f9e8f }],
  ali: ['Ali', { skin: 0xe8b08a, hairColor: 0x5a3218, hair: 'short', shirt: 0x5fae4e }],
  gul: ['Gül Hanım', { skin: 0xf0bd96, hairColor: 0x8a8a8a, hair: 'bun', girl: true, scale: 1.2, shirt: 0xf2a02c, legs: 0x4a3a2a }],
  teacher: ['Ms Demir', { skin: 0xe2a882, hairColor: 0x2a1a12, hair: 'bun', girl: true, glasses: true, scale: 1.25, shirt: 0x7b4bb3, legs: 0x2b2b3d }],
};
const person = (look) => makeKid({ shorts: 0x27364f, socks: 0xffffff, shoes: 0x333333, ...look });

const css = $('style', '', document.head);
css.textContent = `
#day{position:fixed;inset:58px 0 0;z-index:45;background:#cfe0ee;overflow:hidden;overflow:clip;touch-action:none;user-select:none;font-family:inherit}
#day canvas{display:block;width:100%;height:100%}
#day .task{position:absolute;top:8px;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 150px);padding:8px 18px;border-radius:22px;background:#14233fee;color:#fff;font-size:18px;font-weight:700;text-align:center;pointer-events:none}
#day .say{z-index:2;position:absolute;transform:translate(-50%,-100%);width:max-content;max-width:min(330px,60%);padding:9px 14px;border-radius:16px;background:#fff;color:#14233f;font-size:19px;line-height:1.3;font-weight:600;box-shadow:0 4px 14px #0004;pointer-events:none}
#day .say small{display:block;font-size:13px;font-weight:800;color:#2f6fc4}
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
#day .why{max-width:100%;padding:7px 14px;border-radius:14px;background:#fff3cd;color:#4a3200;font-size:17px;font-weight:600;text-align:center}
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

let place = null, placeKey = '', placeName = '', you = null, youLook = -1, friend = null, things = {}, walkers = [], chooser = [], aside = null;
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
  clockFace.position.set(0.9, 1.8, -2.2);
}

function makePerson(id) {
  const [label, look] = PEOPLE[id], kid = person(look);
  const tag = card(label, 0.6, 0.18, '#ffffff', 0.75); tag.position.y = 1.45 * (look.scale || 1) + 0.36; kid.root.add(tag);
  return { id, kid, root: kid.root, tag, height: 1.45 * (look.scale || 1) + 0.46 };
}
const rowX = (i, n) => (i - (n - 1) / 2) * Math.min(1.4, 3.9 / Math.max(1, n - 1));
// Everything that can be tapped stands in one or two rows; painted targets stay in the painting.
function populate(t, q) {
  for (const thing of Object.values(things)) if (thing.root) disposePlace(thing.root);
  things = {};
  if (friend) disposePlace(friend.root);
  friend = null;
  if (!q) return;
  const targets = ['words', 'say', 'clock', 'count'].includes(q.type) ? [] : q.spots;
  const painted = targets.filter((id) => paintedRect(t.place, id));
  const front = q.type === 'pairs' ? Object.keys(q.map) : [];
  const back = targets.filter((id) => !front.includes(id) && !painted.includes(id));
  for (const id of painted) { const [a, b] = paintedRect(t.place, id); things[id] = { painted: true, rect: [a, b], x: (a.x + b.x) / 2, z: -2.7 }; }
  // Things in front never stand exactly before a place behind them.
  const shift = front.length && front.length % 2 === back.length % 2 ? 0.35 : 0;
  const put = (list, z, dx) => list.forEach((id, i) => {
    let thing;
    if (PEOPLE[id]) thing = makePerson(id);
    else {
      const root = new THREE.Group(); PROPS[id](root);
      const size = new THREE.Box3().setFromObject(root);
      thing = { id, root, half: (size.max.x - size.min.x) / 2, top: size.max.y, bottom: Math.max(size.min.y, size.max.y - 0.75) };
    }
    Object.assign(thing, { x: rowX(i, list.length) + dx, z });
    thing.root.position.set(thing.x, 0, z); place.add(thing.root); things[id] = thing;
  });
  put(back, front.length ? -2.2 : -1.5, shift);
  put(front, -0.55, -shift);
  for (const [id, [anim, icon]] of Object.entries(q.cast || {})) {
    const thing = things[id]; if (!thing?.kid) continue;
    thing.anim = anim;
    if (icon) { const sign = card(icon, 0.4, 0.34, '#ffffff', 0.7); sign.position.set(0.36, 1.45 * 0.9, 0.2); thing.root.add(sign); thing.sign = sign; }
  }
  friend = makePerson(q.who); place.add(friend.root);
  friend.root.position.set(targets.length ? -2.75 : -1.3, 0, targets.length ? -1.15 : -0.9);
}
// Things already put somewhere stay where they were put.
function settle(s, q) {
  if (q?.type !== 'pairs') return;
  const count = {};
  for (const id of s.seq) {
    const thing = things[id], to = things[q.map[id]], n = count[q.map[id]] = (count[q.map[id]] || 0) + 1;
    thing.x = to.x + 0.5 * n - 0.15; thing.z = to.z + 0.35;
    thing.root.position.set(thing.x, 0, thing.z);
  }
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
  makeYou(s.look);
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
    if (moved || intro || done) you.root.position.set(done ? 0 : 2.75, 0, done ? -0.4 : -0.9);
    if (t && t.id === 'table') { const table = card('9:00  Maths\n10:00  English\n11:00  Music', 1.6, 0.8, '#ffffff', 0.72); table.position.set(0.5, 1.95, -3.05); place.add(table); }
  }
  settle(s, q);
  for (const c of chooser) c.root.visible = intro;
  you.root.visible = !intro;
  if (intro && !chooser.length) LOOKS.forEach((look, i) => { const kid = person(look); kid.root.position.set((i - 2.5) * 1.0, 0, -0.9); scene.add(kid.root); chooser.push(kid); });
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
  camera.aspect = width / height; camera.updateProjectionMatrix();
  // Narrower screens step back, so nobody is cut at the sides.
  const reach = THREE.MathUtils.clamp(8.6 / camera.aspect, 4.4, 5.1);
  camera.position.set(Math.sin(yaw) * reach, 2.15, -1 + Math.cos(yaw) * reach); camera.lookAt(0, 1.05, -1);
  if (goal && you) {
    const step = goal.point.clone().sub(you.root.position).setY(0), left = step.length();
    if (left > 0.08) {
      you.root.position.addScaledVector(step.normalize(), Math.min(left, 3.4 * dt)); you.root.rotation.y = Math.atan2(step.x, step.z); you.play('walk');
      if (clock > stepAt) { stepAt = clock + 0.32; play('step_v1', 0.35); }
    } else { const { id } = goal; goal = null; you.play('idle'); you.root.rotation.y = 0; if (id) act(`t-${id}`); }
  }
  you?.update(dt);
  if (friend) { friend.kid.play(K.S.step === 'right' ? 'cheer' : 'idle'); friend.kid.update(dt); friend.tag.visible = false; }
  for (const [id, thing] of Object.entries(things)) {
    if (thing.painted) continue;
    thing.root.position.y = K.S.held === id ? 0.16 : 0;
    if (thing.kid) { thing.kid.play(thing.anim || 'idle'); thing.kid.update(dt); thing.tag.visible = aside?.id !== id; thing.tag.quaternion.copy(camera.quaternion); }
  }
  // Other pupils pass by at the back.
  walkers.forEach((w, i) => { const t = (clock * 0.5 + i * 5) % 18; w.root.position.set((t - 9) * (i ? -1 : 1), 0, -2.9 + i * 0.1); w.root.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; w.root.visible = Math.abs(t - 9) > 3.4; w.play('walk'); w.update(dt); });
  chooser.forEach((c) => c.update(dt));
  if (!bubble.hidden) {
    const speaker = aside ? things[aside.id] : friend;
    const anchor = speaker ? speaker.root.position.clone().setY(speaker.height + 0.1) : new THREE.Vector3(0, 2.1, -0.9);
    const [x, y] = screen(anchor), half = bubble.offsetWidth / 2;
    bubble.style.left = `${THREE.MathUtils.clamp(x, half + 8, width - half - 8)}px`;
    bubble.style.top = `${Math.max(y - 4, bubble.offsetHeight + task.offsetHeight + 16)}px`;
  }
  for (const b of spotLayer.children) {
    let box2;
    if (b.dataset.look !== undefined) { const x = (b.dataset.look - 2.5) * 1.0; box2 = [new THREE.Vector3(x - 0.45, 1.6, -0.9), new THREE.Vector3(x + 0.45, 0, -0.9)]; }
    else {
      const thing = things[b.dataset.spot];
      if (thing.painted) box2 = thing.rect;
      else {
        // The size of what is drawn, so a thing in front does not steal the taps of the board behind it.
        const p = thing.root.position;
        box2 = thing.kid ? [new THREE.Vector3(p.x - 0.45, 1.6, p.z), new THREE.Vector3(p.x + 0.45, 0.05, p.z)] : [new THREE.Vector3(p.x - thing.half, thing.top, p.z), new THREE.Vector3(p.x + thing.half, thing.bottom, p.z)];
      }
    }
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
for (const look of [LOOKS[3], LOOKS[2]]) { const w = person(look); w.root.scale.setScalar(0.85); scene.add(w.root); walkers.push(w); }
render();
requestAnimationFrame(loop);
window.__GA__ = K.api;
window.__day__ = { busy: () => Boolean(goal), info: () => ({ ...renderer.info.memory }) };
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
