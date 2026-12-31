// Gölge Atölyesi — arayüz, sürükleme, ses, kayıt ve MASAL köprüsü. Karar rules.js'te, ışık geometrisi shapes.js'te.
import { createRoom } from './room.js';
import * as ERA from './era-graphics.js';

const R = window.GAME_RULES, G = window.GOLGE_SHAPES, D = window.GOLGE_LEVELS, K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const $ = (id) => document.getElementById(id);
const t = await window.GAI18n;
const SAVE = 'masal:G06-08-05', params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOLD = 1.0; // parmak kalktıktan sonra gölgenin yerinde durması gereken süre (sn)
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

let vis = null;        // ekrandaki değerler (sürüklerken ara değer)
let drag = null;       // { id, kind, key, x, y, base, moved }
const fingers = new Map(); // iki parmakla burma
let twist = null;
let hold = 0;          // bırakınca geri sayım
let glide = null;      // çözülünce yerine süzülme
let batch = false, demo = 0, tickAt = 0, idle = 0, sceneKey = '', selected = 0;

const relay = (events) => { for (const e of events) bridge.emit(e.type, e.payload); };
function store() {
  const snapshot = K.api.snapshot();
  try { localStorage.setItem(SAVE, JSON.stringify(snapshot)); } catch { /* kayıt tutulamazsa oyun sürer */ }
  bridge.emit('save', { snapshot });
}
function load(snapshot) { const s = R.migrate(snapshot); if (!s) return false; K.api.restore(s); return true; }

const playing = () => K.S.stage === 'play';
const task = () => K.S.task;
const clone = (x) => JSON.parse(JSON.stringify(x));
const fromState = (S) => ({ pose: clone(S.pose), lamp: S.lamp ? { ...S.lamp } : { x: 0, y: 0, d: 0 }, x: { ...S.x }, px: { ...S.px }, axis: S.axis });
const galleryLamp = (S) => (task().gallery && S.gallery.light ? { x: [0, 3, 14, 26][S.gallery.light], y: 5, d: 0 } : null);
// Ekrandaki değerlerle bir "deneme durumu": ışıklar buna göre yanar.
const shown = () => ({ ...K.S, ...vis, releases: K.S.releases });

let lastDots = -1, meterAt = 0;
function meter(force) {
  const S = K.S, solved = S.stage === 'found' || S.stage === 'levelDone';
  const can = playing() && R.lit(S) && task().mech !== 'place';
  $('meter').hidden = !(can || (playing() && hold > 0) || solved);
  $('meter').classList.toggle('holding', hold > 0);
  $('meter').classList.toggle('blind', !can && !solved);
  if (!can && !solved) return;
  const now = performance.now();
  if (!force && now - meterAt < 160) return;
  meterAt = now;
  const n = solved ? 5 : R.dots(R.score(shown()));
  if (n === lastDots) return;
  lastDots = n;
  $('meter').querySelectorAll('i').forEach((el, i) => el.classList.toggle('on', i < n));
  $('meter').setAttribute('aria-label', t('ui.meter', { n }));
}

// ---- kartlar
function card(S) {
  if (S.stage === 'play' || S.stage === 'intro') $('caption').textContent = '';
  const c = $('card'), n = S.lv + 1;
  const button = (action, label, main = true) => h('button', { type: 'button', class: main ? 'act main' : 'act', 'data-ga-action': action, 'data-ga-prompt': action }, label);
  let sheet = null;
  if (S.stage === 'intro') {
    const map = S.done.length ? h('div', { class: 'map' }, h('span', {}, t('ui.again')), ...[...S.done].sort((a, b) => a - b).filter((i) => i !== S.lv).map((i) => h('button', { type: 'button', class: 'chip', 'data-ga-action': `go:${i}`, 'aria-label': t(`L${i + 1}.title`) }, String(i + 1)))) : null;
    sheet = h('div', { class: 'sheet' },
      h('small', {}, `${t(`room.${D.LEVELS[S.lv].room}`)} · ${t('ui.levelNo', { n })}`),
      h('h2', {}, S.lv === 0 ? (nickname ? t('intro.hello', { name: nickname }) : t('intro.helloPlain')) : t(`L${n}.title`)),
      h('p', {}, t(`L${n}.intro`)), S.lv === 0 ? h('p', {}, t('intro.how')) : null,
      button('start', t(S.lv === 0 ? 'intro.start' : 'ui.start')), map);
  } else if (S.stage === 'levelDone') {
    const alone = S.records.filter((r) => r.independent).length;
    sheet = h('div', { class: 'sheet' }, h('h2', {}, t(`end.title`, { n })), h('p', {}, t(`end.L${n}`)),
      alone ? h('p', {}, t('end.alone', { n: alone })) : null, button('next', t(n === D.LEVELS.length ? 'next.last' : 'next.level')));
  } else if (S.stage === 'done') {
    sheet = h('div', { class: 'sheet' }, h('h2', {}, t('end.all')), h('p', {}, nickname ? t('end.bye', { name: nickname }) : t('end.byePlain')), h('p', {}, t('end.check')),
      h('button', { type: 'button', class: 'act main', 'data-ga-restart': true }, t('end.again')));
  }
  c.hidden = !sheet;
  c.replaceChildren(...(sheet ? [sheet] : []));
}

// ---- alttaki düğmeler
const GLYPH = { 'y-': '◀', 'y+': '▶', 'p+': '▼', 'p-': '▲', 'r+': '↺', 'r-': '↻', ml: '←', mr: '→', mu: '↑', md: '↓', 'lx-': '◀', 'lx+': '▶', 'ly+': '▲', 'ly-': '▼', 'ld+': '＋', 'ld-': '－', L: '◀', R: '▶', big: '＋', small: '－', 'axis-': '◀', 'axis+': '▶' };
function keys(S, ids) {
  const box = $('keys'), groups = [];
  const key = (id, verb, text) => h('button', { type: 'button', class: `turn${text ? ' word' : ''}`, 'data-ga-action': id, 'aria-label': t(`key.${verb}`) }, text || GLYPH[verb]);
  const group = (label, list) => { const kids = list.filter(([id]) => ids.has(id)).map((a) => key(...a)); if (kids.length) groups.push(h('div', { class: 'group' }, label ? h('span', {}, label) : null, ...kids)); };
  if (S.stage === 'play') {
    const q = S.task;
    if (q.mech === 'turn') {
      if (q.choose) group(t('ui.pick'), q.choose.map((c) => [`pick:${c}`, 'pick', t(`name.${c}`)]));
      const i = q.pieces.length > 1 ? selected % q.pieces.length : 0;
      group(t('ui.turn'), ['y-', 'y+', 'p-', 'p+', 'r+', 'r-'].map((v) => [`${v}:${i}`, v]));
      group(q.pieces.length > 1 ? t('ui.movePiece', { n: i + 1 }) : t('ui.move'), ['ml', 'mr', 'mu', 'md'].map((v) => [`${v}:${i}`, v]));
      if (q.pieces.length > 1) groups.push(h('button', { type: 'button', class: 'soft', id: 'pieceNext' }, t('ui.other')));
    } else if (q.mech === 'light') {
      group(t('ui.lamp'), ['lx-', 'lx+', 'ly+', 'ly-'].map((v) => [v, v]));
      group(q.params === 'xy' ? '' : t('ui.dist'), ['ld-', 'ld+'].map((v) => [v, v]));
    } else {
      const movable = [...q.items, ...(q.platforms || [])].filter((o) => !(q.fixed || []).includes(o.id));
      const o = movable[selected % movable.length];
      group(t(`name.${o.shape || o.id}`), [[`on:${o.id}`, 'on', t('ui.put')], [`L:${o.id}`, 'L'], [`R:${o.id}`, 'R'], [`off:${o.id}`, 'off', t('ui.away')], [`big:${o.id}`, 'big'], [`small:${o.id}`, 'small']]);
      if (movable.length > 1) groups.push(h('button', { type: 'button', class: 'soft', id: 'pieceNext' }, t('ui.other')));
      group(t('ui.axis'), [['axis-', 'axis-'], ['axis+', 'axis+']]);
      if (q.gallery) {
        group(t('ui.light'), [1, 2, 3].map((n) => [`isik:${n}`, 'isik', t(`light.${n}`)]));
        group(t('ui.frame'), [1, 2, 3].map((n) => [`cerceve:${n}`, 'cerceve', t(`frame.${n}`)]));
      }
    }
  }
  box.replaceChildren(...groups);
}

// ---- duvar ve yardım çizgileri
function scenery(S) {
  const q = S.task, solved = S.stage === 'found' || S.stage === 'levelDone';
  const spec = {};
  let guides = null;
  if (S.stage !== 'done') {
    if (q.mech === 'turn') {
      const spot = (p, i) => ({ shape: p.shape, k: p.k, at: [p.at[0] + S.pose[i].u, p.at[1] + S.pose[i].v] });
      if (q.choose) spec.ghost = [{ shape: q.pieces[0].shape, k: 0.8, at: [-1.55, 0.05] }];
      if (solved) spec.paint = q.pieces.map(spot);
      else if (S.stage === 'play') {
        if (!q.rule) spec.circles = q.pieces.filter((p) => p.move).map((p) => p.at);
        if (S.hint >= 2) spec.ghost = [...(spec.ghost || []), ...q.pieces.map((p) => ({ shape: p.shape, k: p.k, at: p.at }))];
      }
      const why = S.msg.tone === 'warn';
      if (q.rule && (solved || why)) {
        const l = R.wallList(S), top = (o) => o.lift + o.h / 2, apex = [...l].sort((a, b) => top(b) - top(a))[0];
        const at = (o, dy) => [G.WALL[0] + o.x, G.WALL[1] + o.lift + dy, 0.05];
        guides = { pts: [at(apex, apex.h / 2 + 0.12), ...l.filter((o) => o !== apex).map((o) => at(o, -o.h / 2))], axis: { x: G.WALL[0], y0: G.WALL[1] - 1, y1: G.WALL[1] + 1.2, z: 0.05 }, bad: why };
      }
    } else if (q.mech === 'light') spec.target = room.lightShadow(q.shapes, q.aim);
  }
  room.wall(spec);
  if (q.mech === 'place' && S.stage !== 'done') {
    const l = R.table(S), why = S.msg.tone === 'warn', show = solved || why || S.hint >= 2 || !!q.rule?.axis;
    if (show) {
      const top = (o) => o.h * o.s + o.lift, apex = [...l].sort((a, b) => top(b) - top(a))[0];
      const heavy = l.reduce((s, o) => s + o.x * o.h * o.w, 0);
      const x = q.rule?.axis ? S.axis : 0, y0 = room.BENCH.y - 0.05, z = room.BENCH.z + 0.3;
      const pts = l.length === 3 && (solved || why || S.hint >= 2) && apex ? [room.benchPoint(apex.id), ...l.filter((o) => o !== apex).sort((a, b) => a.x - b.x).map((o) => { const p = room.benchPoint(o.id); return [p[0], room.BENCH.y + 0.04, p[2]]; })] : null;
      guides = { pts, axis: { x, y0, y1: room.BENCH.y + 1.4, z, tilt: S.msg.key === 'why.E_DENGE' ? Math.sign(heavy) * 0.5 : 0 }, bad: why };
    }
  }
  room.guides(guides);
}

function render() {
  const S = K.S, q = S.task, n = S.lv + 1, ids = new Set(K.api.legalActions().map((a) => a.id));
  const key = `${S.lv}:${S.ti}`;
  if (key !== sceneKey) { sceneKey = key; vis = fromState(S); glide = null; hold = 0; idle = 0; lastDots = -1; demo = 0; selected = 0; }
  if (!drag && !glide) vis = fromState(S);
  if (galleryLamp(S)) vis.lamp = galleryLamp(S);
  room.sync(S, vis);
  scenery(S);
  room.light(S.stage !== 'intro');
  room.finale(S.stage === 'done');
  document.body.dataset.mech = q.mech;
  $('level').textContent = `${t(`room.${D.LEVELS[S.lv].room}`)} · ${t('ui.levelNo', { n })}`;
  $('goal').textContent = t(S.stage === 'intro' ? 'goal.intro' : S.stage === 'done' ? 'goal.done' : S.stage === 'play' ? `goal.L${n}` : 'goal.found');
  const f = $('feedback');
  f.hidden = S.stage !== 'play' && S.stage !== 'found';
  f.dataset.tone = S.msg.tone;
  f.replaceChildren(...(S.stage === 'found' && q.mech !== 'place' ? [h('strong', {}, (q.shapes || q.pieces.map((p) => p.shape)).map((s) => t(`name.${s}`)).join(' · ')), t(S.msg.key)] : [t(S.msg.key, { name: q.rule?.focus ? t(`name.${q.rule.focus}`) : '' })]));
  if (lastAction) f.setAttribute('data-ga-confirmed', lastAction);
  card(S);
  $('low').hidden = S.stage !== 'play' && S.stage !== 'found';
  keys(S, ids);
  $('hint').hidden = !ids.has('hint');
  $('bak').hidden = !ids.has('bak');
  $('next').hidden = S.stage !== 'found';
  if (S.stage === 'found') $('next').textContent = t(S.ti + 1 < D.LEVELS[S.lv].tasks.length ? 'next' : 'next.done');
  $('stage').setAttribute('aria-label', t(`ui.object.${q.mech}`));
  lastDots = -1; meter(true);
}

// ---- yardım oku: bir sonraki doğru hamlenin yönü
function guide(now) {
  const svg = $('guide'), S = K.S;
  const model = playing() && task().kind === 'model' && !S.hint && demo < 1;
  const arrow = playing() && !drag && (S.hint >= 1 || (task().kind === 'guided' && idle > 9));
  if (!model && !arrow) { if (svg.childElementCount) svg.replaceChildren(); return; }
  const move = model ? 'y+:0' : R.nextMove(S), [verb, arg] = move.split(':');
  const hs = room.handles(S, vis);
  const r = $('stage').clientHeight * 0.16;
  let c = null, dx = 0, dy = 0;
  const sign = verb.endsWith('+') ? 1 : -1;
  if (/^[ypr][+-]$/.test(verb)) { c = hs.find((x) => x.kind === 'turn' && x.id === +arg); if (verb[0] === 'p') dy = sign; else dx = sign; }
  else if (/^m[lrud]$/.test(verb)) { c = hs.find((x) => (x.kind === 'move') && x.id === +arg); dx = verb[1] === 'r' ? 1 : verb[1] === 'l' ? -1 : 0; dy = verb[1] === 'u' ? -1 : verb[1] === 'd' ? 1 : 0; }
  else if (/^l[xyd]/.test(verb)) { c = hs.find((x) => x.kind === 'lamp'); if (verb[1] === 'y') dy = -sign; else dx = sign; }
  else if (verb === 'pick') c = hs.find((x) => x.kind === 'pick' && x.id === arg);
  else if (verb.startsWith('axis')) { c = hs.find((x) => x.kind === 'axis'); dx = sign; }
  else if (arg) { c = hs.find((x) => x.kind === 'item' && x.id === arg); dx = verb === 'R' || verb === 'on' ? 1 : verb === 'L' ? -1 : 0; dy = verb === 'on' ? 1 : verb === 'off' ? -1 : verb === 'big' ? -1 : verb === 'small' ? 1 : 0; }
  if (!c) { if (svg.childElementCount) svg.replaceChildren(); return; }
  const k = model ? Math.sin(now * 1.7) : (now * 0.8) % 1;
  if (!dx && !dy) { svg.innerHTML = `<circle cx="${c.x}" cy="${c.y}" r="${30 + k * 18}" fill="none" stroke="#ffd36b" stroke-width="5" opacity="${1 - k * 0.6}"/>`; return; }
  const a = [c.x - dx * r * 0.7, c.y + r * 0.9 - dy * r * 0.7], b = [c.x + dx * r * 0.7, c.y + r * 0.9 + dy * r * 0.7];
  const p = model ? [c.x + k * r * 0.7, c.y + r * 0.9] : [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  svg.innerHTML = `<defs><marker id="head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd36b"/></marker></defs>
    <path d="M ${a} L ${b}" fill="none" stroke="#ffd36b" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14" marker-end="url(#head)"/>
    <circle cx="${p[0]}" cy="${p[1]}" r="19" fill="rgba(255,240,214,.85)" stroke="#7a5120" stroke-width="3"/>`;
}

// ---- hamleler
function step(id) { acted = true; return K.api.step(id); }
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
// Sürüklenen değerler kurallara adım adım yazılır (kurallar sürükleme bilmez).
function commit() {
  const d = drag; drag = null; twist = null;
  if (!d || !playing() || !d.moved) return;
  const S = K.S, seq = [];
  const many = (delta, size, plus, minus) => { const n = Math.round(delta / size); for (let i = 0; i < Math.abs(n); i++) seq.push(n > 0 ? plus : minus); };
  if (d.kind === 'turn' || d.kind === 'move') {
    const i = d.key, a = vis.pose[i], b = S.pose[i];
    for (const [c, k] of [['y', 'yaw'], ['p', 'pitch'], ['r', 'roll']]) many(wrap(a[k] - b[k]), R.STEP, `${c}+:${i}`, `${c}-:${i}`);
    many(a.u - b.u, R.MOVE, `mr:${i}`, `ml:${i}`); many(a.v - b.v, R.MOVE, `mu:${i}`, `md:${i}`);
  } else if (d.kind === 'lamp') for (const k of ['x', 'y', 'd']) many(vis.lamp[k] - S.lamp[k], 1, `l${k}+`, `l${k}-`);
  else if (d.kind === 'axis') many(vis.axis - S.axis, 0.1, 'axis+', 'axis-');
  else {
    const id = d.key, box = id in S.x ? 'x' : 'px', to = vis[box][id];
    if (to === null) seq.push(`off:${id}`);
    else {
      if (S[box][id] === null) seq.push(`on:${id}`);
      many(to - (S[box][id] ?? 0), 0.1, `R:${id}`, `L:${id}`);
    }
  }
  batch = true;
  for (const a of seq) step(a);
  batch = false;
  audio.play('drop');
  render(); store();
  if (playing() && !R.needsLook(task())) hold = HOLD;
}
function settle() {
  hold = 0;
  if (!playing()) return;
  const before = clone(vis.pose);
  step('settle');
  if (K.S.stage === 'found' && task().mech === 'turn') glide = { from: before, t: 0 };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function pickHandle(e) {
  const S = K.S, box = $('stage').getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
  const hs = room.handles(S, vis).map((o) => ({ ...o, d: Math.hypot(o.x - x, o.y - y) })).sort((a, b) => a.d / a.r - b.d / b.r);
  const q = task();
  // Tek parçalı gölge ve lamba görevinde sahnenin her yeri tutamaktır.
  if (q.mech === 'light') return { kind: 'lamp', id: 0 };
  if (q.mech === 'turn' && q.pieces.length === 1 && !q.pieces[0].move && !q.choose) return { kind: 'turn', id: 0 };
  const best = hs.find((o) => o.d <= o.r);
  if (!best) return null;
  if (best.kind === 'turn' && !q.pieces[best.id].axes) return { kind: 'move', id: best.id };
  return best;
}
$('stage').addEventListener('pointerdown', (e) => {
  if (!playing()) return;
  startAmbience();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 2 && drag?.kind === 'turn') { const [a, b] = [...fingers.values()]; twist = { a: Math.atan2(b.y - a.y, b.x - a.x), base: vis.pose[drag.key].roll }; return; }
  if (drag) return;
  const hit = pickHandle(e);
  if (!hit) return;
  if (hit.kind === 'pick') { step(`pick:${hit.id}`); return; }
  hold = 0; demo = 1; idle = 0; vis = fromState(K.S);
  const movable = task().mech === 'place' ? [...task().items, ...(task().platforms || [])].filter((o) => !(task().fixed || []).includes(o.id)) : [];
  if (hit.kind === 'turn' || hit.kind === 'move') selected = hit.id;
  else if (hit.kind === 'item') selected = movable.findIndex((o) => o.id === hit.id);
  if (hit.kind === 'turn' || hit.kind === 'move' || hit.kind === 'item') keys(K.S, new Set(K.api.legalActions().map((a) => a.id)));
  drag = { id: e.pointerId, kind: hit.kind, key: hit.id, x: e.clientX, y: e.clientY, base: fromState(K.S), moved: false };
  $('stage').setPointerCapture(e.pointerId);
});
$('stage').addEventListener('pointermove', (e) => {
  const f = fingers.get(e.pointerId);
  if (f) { f.x = e.clientX; f.y = e.clientY; }
  if (!drag) return;
  const q = task();
  if (twist && fingers.size === 2) {
    if (q.pieces[drag.key].axes.includes('r')) { const [a, b] = [...fingers.values()]; vis.pose[drag.key].roll = twist.base - ((Math.atan2(b.y - a.y, b.x - a.x) - twist.a) * 180) / Math.PI; drag.moved = true; }
    return;
  }
  if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 8) return;
  drag.moved = true; idle = 0;
  if (drag.kind === 'turn') {
    const p = q.pieces[drag.key], o = vis.pose[drag.key], b = drag.base.pose[drag.key];
    if (p.axes.includes('y')) o.yaw = b.yaw + dx * 0.36;
    if (p.axes.includes('p')) o.pitch = b.pitch + dy * 0.36;
    if (Math.abs(o.yaw + o.pitch - tickAt) >= 12) { tickAt = o.yaw + o.pitch; audio.play('turn-tick'); }
  } else if (drag.kind === 'move') {
    const o = vis.pose[drag.key], b = drag.base.pose[drag.key], u = room.unitPx();
    o.u = clamp(b.u + dx / u, -2.4, 2.4); o.v = clamp(b.v - dy / u, -1.6, 1.6);
  } else if (drag.kind === 'lamp') {
    const px = $('stage').clientHeight / 26;
    if (q.params.includes('x')) { vis.lamp.x = clamp(drag.base.lamp.x + dx / px, -10, 10); vis.lamp.y = clamp(drag.base.lamp.y - dy / px, -10, 10); }
    else vis.lamp.d = clamp(drag.base.lamp.d + dx / px, -10, 10);
  } else {
    const box = $('stage').getBoundingClientRect(), x = clamp(room.benchX(e.clientX - box.left), -R.XMAX, R.XMAX);
    if (drag.kind === 'axis') vis.axis = x;
    else {
      const id = drag.key, where = id in K.S.x ? vis.x : vis.px, canLeave = q.choose || (q.platforms || []).some((o) => o.id === id);
      const up = e.clientY - box.top < room.project([0, room.BENCH.shelfY - 0.45, room.BENCH.shelfZ]).y;
      where[id] = canLeave && up ? null : x;
    }
  }
  room.sync(K.S, vis);
});
for (const type of ['pointerup', 'pointercancel']) $('stage').addEventListener(type, (e) => {
  fingers.delete(e.pointerId);
  if (drag && e.pointerId === drag.id) commit();
});

function onStep(a) {
  const S = K.S;
  lastAction = a.id;
  if (a.type === 'move') { demo = 1; idle = 0; if (!batch) audio.play('turn-tick'); }
  else if (a.id === 'settle' || a.id === 'bak') audio.play(S.stage === 'found' ? 'awaken' : a.id === 'bak' ? 'hint' : 'ui-tap');
  else if (a.id === 'hint') audio.play('hint');
  else if (a.id !== 'listen') audio.play('ui-tap');
  if (a.id === 'next' && S.stage === 'levelDone') audio.play('level-complete');
  relay(S.events);
  if (!batch && a.id !== 'listen') store();
}

document.addEventListener('click', (e) => {
  startAmbience();
  if (e.target.closest('[data-ga-restart]')) { lastAction = ''; sceneKey = ''; K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
  if (e.target.closest('#pieceNext')) { selected += 1; keys(K.S, new Set(K.api.legalActions().map((a) => a.id))); return; }
  const b = e.target.closest('[data-ga-action]');
  if (!b || b.disabled) return;
  step(b.dataset.gaAction);
  if (b.classList.contains('turn') && playing() && !R.needsLook(task())) hold = HOLD;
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
  else { sceneKey = ''; lastAction = ''; }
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
  if (hold > 0 && !drag) { hold -= dt; if (hold <= 0) settle(); }
  if (playing() && !drag) idle += dt;
  if (glide) { // çözülünce gölge usulca yerine süzülür
    glide.t += dt / (reducedMotion ? 0.05 : 0.9);
    const k = Math.min(1, glide.t), e = 1 - (1 - k) ** 3;
    vis.pose = K.S.pose.map((o, i) => { const f = glide.from[i]; return { yaw: o.yaw + wrap(f.yaw - o.yaw) * (1 - e), pitch: o.pitch + wrap(f.pitch - o.pitch) * (1 - e), roll: o.roll + wrap(f.roll - o.roll) * (1 - e), u: o.u + (f.u - o.u) * (1 - e), v: o.v + (f.v - o.v) * (1 - e) }; });
    if (k === 1) glide = null;
    room.sync(K.S, vis);
  }
  // Örnek görev: nesne kendiliğinden biraz döner, gölgenin değiştiği görülür.
  if (playing() && !drag && !glide && !demo && task().kind === 'model' && !reducedMotion) room.sync(K.S, { ...vis, pose: vis.pose.map((o) => ({ ...o, yaw: o.yaw + 14 * Math.sin((now / 1000) * 1.7) })) });
  meter();
  room.frame(dt, now / 1000);
  guide(now / 1000);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__perf = () => ({ ...ERA.summarizeFrameTimes(frames.slice(-200)), ...room.info() });
window.__room = { handles: () => room.handles(K.S, vis), benchX: room.benchX, unitPx: room.unitPx, project: room.project, BENCH: room.BENCH };
window.__GA__ = K.api;
window.__ready = true;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
