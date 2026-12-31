// Gölge Atölyesi — arayüz, sürükleme, ses, kayıt ve MASAL köprüsü. Karar rules.js'te, ışık geometrisi shapes.js'te.
import { createRoom } from './room.js';
import * as ERA from './era-graphics.js';

const R = window.GAME_RULES, G = window.GOLGE_SHAPES, K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const $ = (id) => document.getElementById(id);
const t = await window.GAI18n;
const SAVE = 'masal:G06-08-05', params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v);
  e.append(...kids.filter((k) => k !== null && k !== undefined));
  return e;
};
let muted = false, nickname = '', lastAction = '', acted = false;
try { muted = !!JSON.parse(localStorage.getItem(`${SAVE}:ses`) || '{}').muted; } catch { /* depolama yok */ }

const audio = window.MasalAudio.create({ base: 'assets/audio/', manifest: window.AUDIO_MANIFEST, muted, captionEl: $('caption'), volumes: { sfx: 0.9, music: 0.5, ambience: 0.4 } });
let ambient = false;
const startAmbience = () => { if (!ambient) { ambient = true; audio.loop('studio-night'); audio.loop('music-studio'); } };

const room = createRoom($('stage'), { reducedMotion });
room.onLand = () => audio.play('drop');

let vis = 0;          // ekrandaki açı (sürüklerken ara değer)
let drag = null;      // { x, y, base, moved, still }
let glide = null;     // { from, t }
let batch = false, demo = 0, tickAt = 0, idle = 0, shownKey = '', captionTimer = 0;

const relay = (events) => { for (const e of events) bridge.emit(e.type, e.payload); };
function store() {
  const snapshot = K.api.snapshot();
  try { localStorage.setItem(SAVE, JSON.stringify(snapshot)); } catch { /* kayıt tutulamazsa oyun sürer */ }
  bridge.emit('save', { snapshot });
}
function load(snapshot) { const s = R.migrate(snapshot); if (!s) return false; K.api.restore(s); return true; }

const playing = () => K.S.stage === 'play';
const axis = () => R.task(K.S).axis;
const shownDots = () => (K.S.stage === 'found' || K.S.stage === 'done' ? 5 : R.dots(G.score(R.task(K.S).shape, axis(), Math.round(vis))));

let lastDots = -1;
function meter() {
  const n = shownDots();
  if (n === lastDots) return;
  lastDots = n;
  $('meter').querySelectorAll('i').forEach((el, i) => el.classList.toggle('on', i < n));
  $('meter').setAttribute('aria-label', `${t('ui.settle')}. ${t('ui.meter', { n })}`);
}

function card(S) {
  const c = $('card');
  if (S.stage === 'intro') {
    const start = h('button', { type: 'button', class: 'act main', 'data-ga-action': 'start', 'data-ga-prompt': 'start' }, t('intro.start'));
    c.replaceChildren(h('div', { class: 'sheet' }, h('h2', {}, nickname ? t('intro.hello', { name: nickname }) : t('intro.helloPlain')), h('p', {}, t('intro.story')), h('p', {}, t('intro.how')), start));
    c.hidden = false;
  } else if (S.stage === 'done') {
    const alone = S.records.filter((r) => (r.kind === 'solo' || r.kind === 'new') && !r.hint).length;
    c.replaceChildren(h('div', { class: 'sheet' },
      h('h2', {}, t('end.title')), h('p', {}, t('end.say')),
      h('p', {}, `${nickname ? t('end.bye', { name: nickname }) : t('end.byePlain')} ${t('end.alone', { n: alone })}`),
      h('button', { type: 'button', class: 'act main', 'data-ga-restart': true }, t('end.again'))));
    c.hidden = false;
  } else { c.hidden = true; c.replaceChildren(); }
}

function render() {
  const S = K.S, task = R.task(S), ids = new Set(K.api.legalActions().map((a) => a.id));
  const key = `${S.ti}:${task.shape}`;
  if (key !== shownKey) { shownKey = key; vis = S.angle; glide = null; idle = 0; lastDots = -1; demo = 0; }
  if (!drag && !glide) vis = S.angle;
  room.setSculpture(task.shape, task.axis);
  const solved = S.stage === 'found' || S.stage === 'done';
  room.setWallArt(S.stage === 'done' ? null : solved ? task.shape : S.stage === 'play' && S.hint >= 2 ? task.shape : null, !solved);
  room.setFound(S.records.map((r) => r.shape), lastAction === 'settle');
  room.light(S.stage !== 'intro');
  room.finale(S.stage === 'done');
  $('goal').textContent = t(S.stage === 'intro' ? 'goal.intro' : S.stage === 'done' ? 'goal.done' : S.stage === 'found' ? 'goal.found' : `goal.${task.axis}`);
  const f = $('feedback');
  f.hidden = S.stage === 'intro' || S.stage === 'done';
  f.dataset.tone = S.msg.tone;
  f.replaceChildren(...(S.stage === 'found' ? [h('strong', {}, t(`name.${task.shape}`)), t(S.msg.key)] : [t(S.msg.key)]));
  if (lastAction) f.setAttribute('data-ga-confirmed', lastAction);
  card(S);
  $('low').hidden = S.stage === 'intro' || S.stage === 'done';
  for (const id of ['turn-l', 'turn-r', 'hint', 'next']) $(id).hidden = !ids.has(id);
  $('meter').hidden = !(playing() || S.stage === 'found');
  $('meter').disabled = !playing();
  const x = task.axis === 'x';
  $('turn-l').textContent = x ? '▲' : '◀'; $('turn-r').textContent = x ? '▼' : '▶';
  $('turn-l').setAttribute('aria-label', t(x ? 'ui.up' : 'ui.left'));
  $('turn-r').setAttribute('aria-label', t(x ? 'ui.down' : 'ui.right'));
  if (S.stage === 'found') {
    const last = S.records.at(-1), again = (last.kind === 'solo' || last.kind === 'new') && last.hint > 0;
    $('next').textContent = t(again ? 'next.repeat' : S.ti + 1 >= S.queue.length ? 'next.last' : 'next');
  }
  $('stage').setAttribute('aria-label', t('ui.object'));
  meter();
}

// Örnek görevde el işareti, ipucunda ok: heykelin yanında çizilir.
function guide(now) {
  const svg = $('guide'), S = K.S;
  const model = playing() && R.task(S).kind === 'model' && !S.hint && demo < 1;
  const arrow = playing() && (S.hint >= 1 || (R.task(S).kind === 'guided' && idle > 7));
  if (!model && !arrow) { if (svg.childElementCount) svg.replaceChildren(); return; }
  const c = room.project(G.centre()), r = $('stage').clientHeight * 0.19, x = axis() === 'x';
  const dir = model ? 1 : R.off(S.angle) > 0 ? -1 : 1; // +1: sağa / aşağı
  const path = x
    ? (dir > 0 ? `M ${c.x - r * 1.1} ${c.y - r * 0.7} Q ${c.x - r * 1.5} ${c.y} ${c.x - r * 1.1} ${c.y + r * 0.7}` : `M ${c.x - r * 1.1} ${c.y + r * 0.7} Q ${c.x - r * 1.5} ${c.y} ${c.x - r * 1.1} ${c.y - r * 0.7}`)
    : (dir > 0 ? `M ${c.x - r * 0.75} ${c.y + r * 0.95} Q ${c.x} ${c.y + r * 1.35} ${c.x + r * 0.75} ${c.y + r * 0.95}` : `M ${c.x + r * 0.75} ${c.y + r * 0.95} Q ${c.x} ${c.y + r * 1.35} ${c.x - r * 0.75} ${c.y + r * 0.95}`);
  const k = (now * 0.55) % 1;
  svg.innerHTML = `<defs><marker id="head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd36b"/></marker></defs>
    <path id="way" d="${path}" fill="none" stroke="#ffd36b" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14" marker-end="url(#head)"/>`;
  if (model) {
    const way = svg.querySelector('#way'), p = way.getPointAtLength(way.getTotalLength() * k);
    svg.insertAdjacentHTML('beforeend', `<circle cx="${p.x}" cy="${p.y}" r="21" fill="rgba(255,240,214,.85)" stroke="#7a5120" stroke-width="3"/><circle cx="${p.x}" cy="${p.y}" r="34" fill="none" stroke="rgba(255,240,214,.45)" stroke-width="3"/>`);
  }
}

function step(id) {
  acted = true;
  return K.api.step(id);
}
// Sürüklenen açı kurallara adım adım yazılır; bırakınca gölgeye bakılır.
function commit() {
  const d = drag; drag = null;
  if (!d || !playing()) return;
  if (!d.moved) return;
  const k = Math.round(R.off(vis - K.S.angle) / R.STEP);
  batch = true;
  for (let i = 0; i < Math.abs(k); i++) step(k > 0 ? 'turn-r' : 'turn-l');
  batch = false;
  if (R.dots(R.score(K.S)) >= 3) { if (R.near(K.S)) glide = { from: R.off(vis), t: 0 }; step('settle'); } else { vis = K.S.angle; render(); store(); }
}
$('stage').addEventListener('pointerdown', (e) => {
  if (!playing() || drag) return;
  startAmbience();
  demo = 1; idle = 0; vis = K.S.angle;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, base: K.S.angle, moved: false, still: 0 };
  $('stage').setPointerCapture(e.pointerId);
});
$('stage').addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const px = axis() === 'x' ? e.clientY - drag.y : e.clientX - drag.x;
  if (!drag.moved && Math.abs(px) < 8) return;
  drag.moved = true; drag.still = 0; idle = 0;
  vis = drag.base + px * 0.36;
  if (Math.abs(vis - tickAt) >= 12) { tickAt = vis; audio.play('turn-tick'); }
  meter();
});
for (const type of ['pointerup', 'pointercancel']) $('stage').addEventListener(type, commit);

function onStep(a) {
  const S = K.S;
  lastAction = a.id;
  if (['start', 'next'].includes(a.id)) $('caption').textContent = '';
  if (a.id === 'hint' || a.id === 'next') { clearTimeout(captionTimer); captionTimer = setTimeout(() => { $('caption').textContent = ''; }, 2500); }
  if (a.id.startsWith('turn')) { demo = 1; idle = 0; if (!batch) audio.play('turn-tick'); }
  else if (a.id === 'settle' && S.stage === 'found') { audio.play('awaken'); if (!glide) glide = { from: R.off(vis), t: 0 }; }
  else if (a.id === 'hint') audio.play('hint');
  else if (a.id !== 'listen' && a.id !== 'settle') audio.play('ui-tap');
  if (a.id === 'next' && S.stage === 'done') audio.play('level-complete');
  relay(S.events);
  if (!batch && a.id !== 'listen') store();
}

document.addEventListener('click', (e) => {
  startAmbience();
  if (e.target.closest('[data-ga-restart]')) { lastAction = ''; shownKey = ''; K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (!b || b.disabled) return;
  // Ok düğmesiyle tam hedefe gelinince de gölge kendiliğinden yerine oturur.
  step(b.dataset.gaAction);
  if (b.classList.contains('turn') && playing() && R.near(K.S)) { glide = { from: R.off(K.S.angle), t: 0 }; step('settle'); }
});

function syncMute() {
  $('mute').textContent = t(muted ? 'ui.sound.off' : 'ui.sound.on');
  $('mute').setAttribute('aria-pressed', String(muted));
  audio.setMuted(muted);
  if (muted) window.speechSynthesis?.cancel();
}
$('mute').addEventListener('click', () => {
  muted = !muted;
  try { localStorage.setItem(`${SAVE}:ses`, JSON.stringify({ muted })); } catch { /* yok say */ }
  syncMute();
});
$('listen').addEventListener('click', () => {
  if (muted || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(`${$('goal').textContent} ${$('card').hidden ? $('feedback').textContent : $('card').querySelector('.sheet').textContent}`);
  u.lang = 'tr-TR';
  window.speechSynthesis.speak(u);
});

let queued = false;
K.on((ev, action) => {
  if (ev === 'step') onStep(action);
  else { shownKey = ''; lastAction = ''; }
  if (batch) return;
  if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); }); }
});
K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-08-05', routes: [{ seed, actions: R.solve(H.S) }] }; };
K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));

bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  nickname = R.cleanNickname(p.profile?.nickname);
  if (p.savedSnapshot && !acted) load(p.savedSnapshot);
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { drag = null; store(); });

if (!params.has('seed')) { try { load(JSON.parse(localStorage.getItem(SAVE) || 'null')); } catch { /* bozuk kayıt: baştan */ } }
syncMute();
new ResizeObserver(() => room.resize()).observe($('world'));
room.resize(); render();
room.light(K.S.stage !== 'intro', true);

const frames = [];
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  frames.push(now - last); if (frames.length > 240) frames.shift();
  last = now;
  if (glide) {
    glide.t += dt / (reducedMotion ? 0.05 : 1.1);
    const k = Math.min(1, glide.t), e = 1 - (1 - k) ** 3;
    vis = glide.from * (1 - e);
    if (k === 1) { glide = null; vis = K.S.angle; }
  }
  if (drag) {
    drag.still += dt;
    // Hedefin üstünde kısa süre durunca da oturur.
    if (drag.moved && drag.still > 0.6 && G.score(R.task(K.S).shape, axis(), Math.round(vis)) >= R.THRESH) commit();
  } else if (playing()) idle += dt;
  // Örnek: nesne kendiliğinden biraz döner, gölgenin değiştiği görülür.
  const showing = playing() && !drag && !glide && !demo && R.task(K.S).kind === 'model' && !reducedMotion;
  room.setAngle(axis(), showing ? K.S.angle + 14 * Math.sin((now / 1000) * 1.7) : vis);
  meter();
  room.frame(dt, now / 1000);
  guide(now / 1000);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__perf = () => ({ ...ERA.summarizeFrameTimes(frames.slice(-200)), ...room.info() });
window.__GA__ = K.api;
window.__ready = true;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
