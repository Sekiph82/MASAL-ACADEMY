// Spor Hakemi — arayüz, ses, kayıt ve MASAL köprüsü. Karar rules.js'te, üç boyutlu görünüm world.js'te.
import { createWorld } from './world.js';
import * as ERA from './era-graphics.js';

const R = window.GAME_RULES, K = window.GAKernel(R), bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const $ = (id) => document.getElementById(id);
const t = await window.GAI18n;
const SAVE = 'masal:G06-10-01', params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v);
  e.append(...kids.filter((k) => k !== null && k !== undefined));
  return e;
};
let muted = false, nickname = '', lastAction = '', playing = false, slow = false, clock = 0, acted = false;
try { muted = !!JSON.parse(localStorage.getItem(`${SAVE}:ses`) || '{}').muted; } catch { /* depolama yoksa sessiz devam */ }

const audio = window.MasalAudio.create({ base: 'assets/audio/', manifest: window.AUDIO_MANIFEST, muted, captionEl: $('caption'), volumes: { sfx: 0.9, ambience: 0.35 } });
let ambient = false;
const startAmbience = () => { if (!ambient) { ambient = true; audio.loop('ambience-yard'); } };

const world = await createWorld($('stage'), { reducedMotion });
const spotNodes = new Map();

function relay(events) { for (const e of events) bridge.emit(e.type, e.payload); }
function store() {
  const snapshot = K.api.snapshot();
  try { localStorage.setItem(SAVE, JSON.stringify(snapshot)); } catch { /* kayıt tutulamazsa oyun sürer */ }
  bridge.emit('save', { snapshot });
}
const valid = (s) => s && s.v === 1 && Array.isArray(s.clips) && Array.isArray(s.records) && R.TASKS[s.ti];
function load(snapshot) { if (!valid(snapshot)) return false; K.api.restore(snapshot); return true; }

const fb = (S) => {
  const m = S.msg || { key: 'intro.ready' };
  return t(m.key);
};
function tone(S) {
  const k = S.msg?.key || '';
  return /^(no|err)\./.test(k) ? 'bad' : /^ok\./.test(k) ? 'good' : '';
}
const label = (id) => {
  if (id.startsWith('go-')) return t(`item.${id.slice(3)}`);
  if (id.startsWith('view-')) return t(`view.${id.slice(5)}`);
  if (id.startsWith('do-')) return t(`verb.${id.slice(3)}`);
  if (id.startsWith('sig-')) return t(`sig.${id.slice(4)}`);
  if (id.startsWith('aid-')) return t(`aid.${id.slice(4)}`);
  return t(`act.${id}`);
};
const button = (id, extra = '') => h('button', { type: 'button', class: `act ${extra}`, 'data-ga-action': id }, label(id));

function renderCard(S) {
  const card = $('card');
  if (S.step === 'intro') {
    card.hidden = false; card.className = 'intro';
    const start = button('start', 'main'); start.setAttribute('data-ga-prompt', 'start');
    card.replaceChildren(h('div', { class: 'sheet' }, h('h2', {}, nickname ? t('intro.hello', { name: nickname }) : t('intro.helloPlain')), h('p', {}, t('intro.ready')), h('small', {}, t('intro.note')), start));
    return;
  }
  if (S.done) {
    card.hidden = false; card.className = 'intro';
    const clean = S.records.filter((r) => r.clean).length;
    card.replaceChildren(h('div', { class: 'sheet' },
      h('h2', {}, t('end.title')), h('p', {}, nickname ? t('end.bye', { name: nickname }) : t('end.byePlain')), h('p', {}, t('end.text')),
      h('ul', {}, ...S.records.map((r) => h('li', { class: r.clean ? '' : 'helped' }, t(`end.t.${r.id}`), h('b', {}, t(r.clean ? 'end.solo' : 'end.helped'))))),
      h('p', {}, t('end.clean', { n: clean })),
      h('button', { type: 'button', class: 'act main', 'data-ga-restart': true }, t('ui.again'))));
    return;
  }
  card.hidden = true; card.replaceChildren();
}

function render() {
  const S = K.S, task = R.TASKS[S.ti];
  world.setState(S);
  const ids = K.api.legalActions().filter((a) => !a.idle).map((a) => a.id);
  $('level').textContent = `${t('ui.sub')} · ${t('ui.task', { n: S.ti + 1 })}`;
  $('goal').textContent = t(`goal.${S.done ? 'done' : S.step === 'intro' ? 'intro' : task}`);
  $('progress').setAttribute('data-ga-value', String(S.records.length));
  $('progress').replaceChildren(...R.TASKS.map((k, i) => h('li', { class: S.records.some((r) => r.id === k) ? 'done' : i === S.ti ? 'now' : '' }, S.records.some((r) => r.id === k) ? '✓' : '')));
  const feed = $('feedback');
  feed.textContent = S.step === 'intro' || S.done ? '' : fb(S);
  feed.className = tone(S);
  if (lastAction) feed.setAttribute('data-ga-confirmed', lastAction);
  renderCard(S);

  const acts = $('acts'); acts.replaceChildren(); acts.className = S.step === 'care' ? 'care' : '';
  const clip = S.step === 'clip';
  if (clip) {
    const play = h('button', { type: 'button', class: `act quiet ${playing ? 'on' : ''}`, id: 'play' }, t(playing ? 'ui.pause' : 'ui.play'));
    play.addEventListener('click', () => { if (!playing && K.S.moment >= R.LAST) K.api.step('rewind'); playing = !playing; clock = 0; render(); });
    const sl = h('button', { type: 'button', class: `act quiet ${slow ? 'on' : ''}`, id: 'slow', 'aria-pressed': String(slow) }, t('ui.slow'));
    sl.addEventListener('click', () => { slow = !slow; render(); });
    acts.append(play, sl);
  } else playing = false;
  for (const id of ids) {
    if (id === 'start' || id.startsWith('go-') || id.startsWith('view-')) continue;
    const extra = id === 'whistle' ? 'whistle' : id === 'next' || id === 'retry' ? 'main' : id.startsWith('sig-') ? `sig ${id.slice(4)}` : ['tick', 'rewind', 'hint', 'move'].includes(id) ? 'quiet' : '';
    const b = button(id, extra);
    if (S.ti === 0 && id === 'whistle') b.setAttribute('data-ga-prompt', 'whistle');
    acts.append(b);
  }
  const mom = $('moment');
  mom.hidden = !clip;
  if (clip) mom.textContent = t('ui.moment', { n: S.moment, max: R.LAST });
  $('turn').hidden = S.step === 'intro' || S.done || S.step === 'spot';

  const wanted = new Set(ids.filter((id) => id.startsWith('go-') || id.startsWith('view-')));
  for (const [id, node] of spotNodes) if (!wanted.has(id)) { node.remove(); spotNodes.delete(id); }
  let first = true;
  for (const id of wanted) {
    if (!spotNodes.has(id)) { const b = h('button', { type: 'button', class: 'spot', 'data-ga-action': id, 'data-ga-world-object': id }, label(id)); spotNodes.set(id, b); $('spots').append(b); }
    const node = spotNodes.get(id);
    if (first && S.step === 'walk') node.setAttribute('data-ga-prompt', id); else node.removeAttribute('data-ga-prompt');
    first = false;
  }
}

// Yüzen düğmeler ve ad etiketleri dünyadaki yerlerini izler; birbirini örtmez.
const tagNodes = new Map();
function placeLabels() {
  const stage = $('stage'), W = stage.clientWidth, H = stage.clientHeight, placed = [];
  const names = new Set();
  for (const l of world.labels()) {
    const p = world.project(l.at);
    if (l.action) {
      const node = spotNodes.get(l.action);
      if (!node) continue;
      // Seçili eşyanın ve görüş dışında kalanın düğmesi gizlenir; başka yere yapışıp yanıltmaz.
      const off = !p.visible || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20;
      node.style.visibility = l.hidden || (off && K.S.step !== 'walk') ? 'hidden' : '';
      const w = node.offsetWidth, ht = node.offsetHeight;
      let x = Math.max(6, Math.min(W - w - 6, p.x - w / 2)), y = Math.max(4, Math.min(H - ht - 74, p.y - ht - 10));
      for (let guard = 0; guard < 8 && placed.some((q) => x < q.x + q.w + 4 && x + w + 4 > q.x && y < q.y + q.h + 4 && y + ht + 4 > q.y); guard++) y = y > ht + 56 ? y - ht - 8 : y + ht + 8;
      placed.push({ x, y, w, h: ht });
      node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    } else {
      names.add(l.name);
      let node = tagNodes.get(l.name);
      if (!node) { node = h('span', { class: 'tag' }, l.name === 'ref' ? t('ui.referee') : l.name); tagNodes.set(l.name, node); $('spots').append(node); }
      node.style.transform = `translate(${Math.round(p.x - node.offsetWidth / 2)}px, ${Math.round(Math.max(4, p.y - node.offsetHeight))}px)`;
    }
  }
  for (const [n, node] of tagNodes) node.hidden = !names.has(n);
}

function onStep(a) {
  const S = K.S;
  acted = true; lastAction = a.id;
  if (!['tick', 'rewind'].includes(a.id)) playing = a.id.startsWith('view-') ? !reducedMotion : false;
  clock = 0;
  if (a.id === 'whistle' || a.id === 'aid-whistle') audio.play('whistle');
  const attempts = S.events.filter((e) => e.type === 'attempt');
  if (attempts.length) {
    const ok = attempts.at(-1).payload.correct;
    setTimeout(() => audio.play(ok ? 'correct' : 'try-again'), a.id.includes('whistle') ? 450 : 0);
  } else if (!['tick', 'whistle'].includes(a.id)) audio.play(a.id.startsWith('go-') ? 'step' : 'ui-tap');
  if (a.id === 'aid-lift') world.wrong('lift');
  if (a.id === 'next' && S.done) audio.play('level-complete');
  relay(S.events);
  if (a.id !== 'tick') store();
}

document.addEventListener('click', (e) => {
  startAmbience();
  if (e.target.closest('[data-ga-restart]')) { lastAction = ''; K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) K.api.step(b.dataset.gaAction);
});
$('turn-l').addEventListener('click', () => world.orbit(-0.3));
$('turn-r').addEventListener('click', () => world.orbit(0.3));
$('turn-l').setAttribute('aria-label', t('ui.turnL'));
$('turn-r').setAttribute('aria-label', t('ui.turnR'));
let drag = null;
$('stage').addEventListener('pointerdown', (e) => { drag = e.clientX; });
window.addEventListener('pointerup', () => { drag = null; });
$('stage').addEventListener('pointermove', (e) => { if (drag !== null) { world.orbit((drag - e.clientX) * 0.004); drag = e.clientX; } });

function syncMute() {
  $('mute').textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn');
  $('mute').setAttribute('aria-pressed', String(muted));
  audio.setMuted(muted);
}
$('mute').addEventListener('click', () => {
  muted = !muted;
  try { localStorage.setItem(`${SAVE}:ses`, JSON.stringify({ muted })); } catch { /* yok say */ }
  if (muted) window.speechSynthesis?.cancel();
  syncMute();
});
$('listen').addEventListener('click', () => {
  if (muted || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(`${$('goal').textContent}. ${$('feedback').textContent || $('card').textContent}`);
  u.lang = 'tr-TR';
  window.speechSynthesis.speak(u);
});

let queued = false;
K.on((ev, action) => {
  if (ev === 'step') onStep(action);
  if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); }); }
});
K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-10-01', routes: [{ seed, actions: R.solve(H.S) }] }; };
K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));

bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  nickname = typeof p.profile?.nickname === 'string' ? p.profile.nickname.slice(0, 24) : '';
  if (p.savedSnapshot && !acted) load(p.savedSnapshot);
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { playing = false; store(); render(); });

if (!params.has('seed')) { try { load(JSON.parse(localStorage.getItem(SAVE) || 'null')); } catch { /* bozuk kayıt: baştan */ } }
syncMute();
new ResizeObserver(() => world.resize()).observe($('world'));
world.resize(); render();

const frames = [];
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  frames.push(now - last); if (frames.length > 240) frames.shift();
  last = now;
  if (playing && K.S.step === 'clip') {
    clock += dt;
    if (clock >= (slow ? 1.1 : 0.5)) {
      clock = 0;
      if (K.S.moment < R.LAST) K.api.step('tick'); else { playing = false; render(); }
    }
  }
  world.frame(dt, now / 1000, slow ? 1.1 : 0.5);
  placeLabels();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__perf = () => ({ ...ERA.summarizeFrameTimes(frames.slice(-200)), ...world.info() });
window.__GA__ = K.api;
window.__ready = true;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
