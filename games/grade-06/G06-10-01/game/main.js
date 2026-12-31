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
const valid = (s) => s && s.v === 2 && s.sc && Array.isArray(s.records) && R.TASKS[s.ti];
function load(snapshot) { if (!valid(snapshot)) return false; K.api.restore(snapshot); return true; }

// Sakatlanan ve senaryo adları metne buradan girer.
const who = (S) => ({ name: S.ti === 3 ? t(`kid.${S.sc.hurt}`) : S.ti === 1 ? t(`kid.${S.sc.runner}`) : '', leg: S.sc.leg || '', thing: S.ti === 1 ? t(`thing.${S.sc.object}`) : '' });
const vars = (S) => {
  const v = S.sc.vars || {};
  return { ...who(S), ...(v.name ? { name: t(`kid.${v.name}`) } : {}), ...(v.other ? { other: t(`kid.${v.other}`) } : {}) };
};
const fb = (S) => t((S.msg || { key: 'intro.ready' }).key, vars(S));
// Denetleme adımında arkadaşın şu an yaptığı iş yazıyla da söylenir.
const watching = (S) => { const q = stepOf(S); return q?.type === 'watch' ? ` ${t(`watch.${q.items[S.wi].id}`, vars(S))}` : q?.type === 'dial' && S.typed ? ` ${S.typed}` : ''; };
const stepOf = (S) => (S.step === 'gen' ? S.sc.steps[S.si] : null);
const clipOn = (S) => S.step === 'clip' || stepOf(S)?.type === 'clip';
function tone(S) {
  const k = S.msg?.key || '';
  return /^(no|err|early)\./.test(k) || S.msg?.code ? 'bad' : /^ok\.|\.(marked|picked|caught)$/.test(k) ? 'good' : '';
}
const label = (id) => {
  if (id.startsWith('pick-')) {
    const th = K.S.sc.things.find((o) => o.id === id.slice(5));
    return `${K.S.marks.includes(th.id) ? '✓ ' : ''}${t(th.label)}`;
  }
  if (id.startsWith('opt-')) return t(`opt.${id.slice(4).split('.').pop()}`);
  if (id.startsWith('go-')) return t(`item.${id.slice(3)}`);
  if (id.startsWith('view-')) return t(`view.${id.slice(5)}`);
  if (id.startsWith('do-')) return t(`verb.${id.slice(3)}`);
  if (id.startsWith('sig-')) return t(`sig.${id.slice(4)}`);
  if (id.startsWith('aid-')) return t(`aid.${id.slice(4)}`);
  if (id.startsWith('obj-')) return id === 'obj-hurt' ? t(`kid.${K.S.sc.hurt}`) : t(`obj.name.${id.slice(4)}`);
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
    card.hidden = false; card.className = 'end';
    const clean = S.records.filter((r) => r.clean).length;
    card.replaceChildren(h('div', { class: 'sheet' },
      h('h2', {}, t('end.title')), h('p', {}, nickname ? t('end.bye', { name: nickname }) : t('end.byePlain')), h('p', {}, t('end.text')),
      h('ul', {}, ...S.records.map((r) => h('li', { class: r.clean ? '' : 'helped' }, t(`end.t.${r.id}`), h('b', {}, r.clean ? t('end.solo') : t('end.helped', { n: r.rounds }))))),
      h('p', {}, t('end.clean', { n: clean })),
      h('button', { type: 'button', class: 'act main', 'data-ga-restart': true }, t('ui.again'))));
    return;
  }
  card.hidden = true; card.replaceChildren();
}

// Dünyadaki bir şeye bağlı düğmeler: eşya/nokta/kişi etiketleri ve seçilen şeyin yanındaki seçenekler.
const inWorld = (id) => /^(go|view|obj|do|aid|sig)-/.test(id) || id === 'whistle';
function render() {
  const S = K.S, task = R.TASKS[S.ti];
  world.setState(S);
  world.frame(0, performance.now() / 1000, slow ? 1.1 : 0.5);
  const ids = K.api.legalActions().filter((a) => !a.idle).map((a) => a.id);
  $('level').textContent = `${t(`ui.level.${task}`)} · ${t('ui.task', { n: S.ti + 1, max: R.TASKS.length })}`;
  $('goal').textContent = t(`goal.${S.done ? 'done' : S.step === 'intro' ? 'intro' : task}`, vars(S));
  $('progress').setAttribute('data-ga-value', String(S.records.length));
  $('progress').replaceChildren(...R.TASKS.map((k, i) => h('li', { class: S.records.some((r) => r.id === k) ? 'done' : i === S.ti ? 'now' : '' }, S.records.some((r) => r.id === k) ? '✓' : '')));
  const feed = $('feedback'), quiet = S.step === 'intro' || S.done;
  feed.hidden = quiet;
  feed.textContent = quiet ? '' : S.step === 'result' && !S.ok && !S.half ? `${fb(S)} ${t('result.again')}` : `${fb(S)}${watching(S)}`;
  feed.className = tone(S);
  if (lastAction) feed.setAttribute('data-ga-confirmed', lastAction);
  renderCard(S);

  const ctrl = $('ctrl'); ctrl.replaceChildren();
  const clip = clipOn(S);
  if (clip) {
    const play = h('button', { type: 'button', class: `act quiet ${playing ? 'on' : ''}`, id: 'play' }, t(playing ? 'ui.pause' : 'ui.play'));
    play.addEventListener('click', () => { if (!playing && K.S.moment >= R.LAST) K.api.step('rewind'); playing = !playing; clock = 0; render(); });
    const sl = h('button', { type: 'button', class: `act quiet ${slow ? 'on' : ''}`, id: 'slow', 'aria-pressed': String(slow) }, t('ui.slow'));
    sl.addEventListener('click', () => { slow = !slow; render(); });
    ctrl.append(play, sl);
  } else playing = false;

  const spotIds = ids.filter((id) => /^(go|view|obj|pick)-/.test(id));
  let menuIds = ids.filter((id) => /^(do|aid|opt)-/.test(id) || id.startsWith('sig-') && S.step === 'signal' || id === 'whistle');
  if (menuIds.includes('whistle') && !world.anchor('menu') && !world.anchor('whistle')) menuIds = menuIds.filter((id) => id !== 'whistle');
  for (const id of ids) {
    if (id === 'start' || spotIds.includes(id) || menuIds.includes(id)) continue;
    const extra = id === 'whistle' ? 'whistle' : ['next', 'retry', 'done', 'call', 'okstep', 'stopstep'].includes(id) ? 'main' : id.startsWith('mv-') ? `quiet mv ${id.slice(3)}` : id.startsWith('key-') ? 'quiet key' : 'quiet';
    ctrl.append(button(id, extra));
  }
  const menu = $('menu'); menu.replaceChildren(...menuIds.map((id) => {
    const b = button(id, id === 'whistle' ? 'whistle' : id.startsWith('sig-') ? `sig ${id.slice(4)}` : '');
    b.setAttribute('data-ga-world-object', id);
    if (S.ti === 0 && id === 'whistle') b.setAttribute('data-ga-prompt', 'whistle');
    return b;
  }));
  menu.hidden = !menuIds.length;
  const mom = $('moment');
  mom.hidden = !clip;
  if (clip) mom.textContent = t('ui.moment', { n: S.moment, max: R.LAST });
  $('turn').hidden = S.step === 'intro' || S.done || S.step === 'spot';

  const wanted = new Set(spotIds);
  for (const [id, node] of spotNodes) if (!wanted.has(id)) { node.remove(); spotNodes.delete(id); }
  let first = true;
  for (const id of wanted) {
    if (!spotNodes.has(id)) { const b = h('button', { type: 'button', class: 'spot', 'data-ga-action': id, 'data-ga-world-object': id }, label(id)); spotNodes.set(id, b); $('spots').append(b); }
    const node = spotNodes.get(id);
    node.textContent = label(id);
    if (first && S.step === 'walk') node.setAttribute('data-ga-prompt', id); else node.removeAttribute('data-ga-prompt');
    first = false;
  }
  placeLabels();
}

// Yüzen düğmeler dünyadaki yerlerini izler; birbirini, altyazıyı ve denetim düğmelerini örtmez.
const tagNodes = new Map();
function boxOf(id) {
  const e = $(id);
  if (e.hidden || !e.offsetWidth) return null;
  return { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight };
}
const hits = (a, b) => a.x < b.x + b.w + 6 && a.x + a.w + 6 > b.x && a.y < b.y + b.h + 6 && a.y + a.h + 6 > b.y;
// İstenen yere en yakın boş yer (sahne içinde ızgara taraması).
function settle(box, placed, W, H) {
  const clampX = (x) => Math.max(6, Math.min(W - box.w - 6, x)), clampY = (y) => Math.max(6, Math.min(H - box.h - 6, y));
  const want = { x: clampX(box.x), y: clampY(box.y), w: box.w, h: box.h };
  const free = (c) => !placed.some((q) => hits(c, q));
  if (free(want)) return want;
  let best = want, bestD = Infinity;
  for (let y = 6; y <= H - box.h - 6; y += 16) for (let x = 6; x <= W - box.w - 6; x += 16) {
    const d = (x - want.x) ** 2 + (y - want.y) ** 2;
    if (d < bestD && free({ x, y, w: box.w, h: box.h })) { best = { x, y, w: box.w, h: box.h }; bestD = d; }
  }
  return best;
}
function placeLabels() {
  const stage = $('stage'), W = stage.clientWidth, H = stage.clientHeight, names = new Set();
  // Altyazının yeri sahnenin üst ortasında hep boş tutulur; hiçbir düğme altında kalmaz.
  $('caption').style.top = `${Math.round(stage.getBoundingClientRect().top) + 6}px`;
  const placed = ['feedback', 'ctrl', 'turn', 'moment'].map(boxOf).filter(Boolean);
  placed.push({ x: W / 2 - 150, y: 0, w: 300, h: 40 });
  const set = (node, b) => { node.style.transform = `translate(${Math.round(b.x)}px, ${Math.round(b.y)}px)`; };
  const menu = $('menu'), anchor = world.anchor('menu') || world.anchor('whistle');
  if (!menu.hidden && anchor) {
    const p = world.project(anchor), w = menu.offsetWidth, ht = menu.offsetHeight;
    // Yaralı çocuk örtülmez: seçenekler nesnenin ondan uzak yanında açılır.
    const hurt = world.anchor('hurt'), q = hurt && world.project(hurt);
    const guard = q ? [{ x: q.x - 70, y: q.y - 10, w: 140, h: 170 }] : [];
    const left = q ? p.x < q.x - 20 : p.x + 70 + w >= W;
    const b = settle({ x: left ? p.x - 70 - w : p.x + 70, y: p.y - ht / 2, w, h: ht }, [...placed, ...guard], W, H);
    placed.push(b); set(menu, b);
  }
  for (const [id, node] of spotNodes) {
    const at = world.anchor(id);
    if (!at) { node.style.visibility = 'hidden'; continue; }
    const p = world.project(at), w = node.offsetWidth, ht = node.offsetHeight;
    node.style.visibility = '';
    const b = settle({ x: p.x - w / 2, y: p.y - ht - 8, w, h: ht }, placed, W, H);
    placed.push(b); set(node, b);
  }
  for (const l of world.labels()) {
    const p = world.project(l.at);
    names.add(l.name);
    let node = tagNodes.get(l.name);
    if (!node) { node = h('span', { class: 'tag' }, l.name === 'ref' ? t('ui.referee') : t(l.name)); tagNodes.set(l.name, node); $('spots').append(node); }
    node.style.transform = `translate(${Math.round(p.x - node.offsetWidth / 2)}px, ${Math.round(Math.max(4, p.y - node.offsetHeight))}px)`;
  }
  for (const [n, node] of tagNodes) node.hidden = !names.has(n);
}

function onStep(a) {
  const S = K.S;
  acted = true; lastAction = a.id;
  if (!['tick', 'rewind'].includes(a.id) && !(a.id.startsWith('pick-') && clipOn(S))) playing = a.id.startsWith('view-') ? !reducedMotion : false;
  clock = 0;
  if (a.id === 'whistle' || a.id === 'aid-whistle') audio.play('whistle');
  if (a.id.startsWith('aid-') && !S.last.ok) world.wrong(a.id.slice(4));
  const attempts = S.events.filter((e) => e.type === 'attempt');
  if (attempts.length) {
    const ok = attempts.at(-1).payload.correct;
    setTimeout(() => audio.play(ok ? 'correct' : 'try-again'), a.id.includes('whistle') ? 450 : 0);
  } else if (!['tick', 'whistle'].includes(a.id)) audio.play(/^(go|obj)-/.test(a.id) ? 'step' : 'ui-tap');
  if (a.id === 'next' && S.done) audio.play('level-complete');
  // Önceki görevin “Doğru!” yazısı yeni göreve taşınmaz.
  if (['start', 'next', 'retry'].includes(a.id)) $('caption').textContent = '';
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
  if (playing && clipOn(K.S)) {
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
