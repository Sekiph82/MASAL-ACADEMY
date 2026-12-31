// Gölge Atölyesi — arayüz, sürükleme, ses, kayıt ve MASAL köprüsü. Karar rules.js'te, ışık geometrisi shapes.js'te.
import { createRoom } from './room.js';
import * as ERA from './era-graphics.js';

const R = window.GAME_RULES, G = window.GOLGE_SHAPES, D = window.GOLGE_LEVELS, K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const $ = (id) => document.getElementById(id);
const t = await window.GAI18n;
const SAVE = 'masal:G06-08-05', params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOLD = 1.3; // parmak kalktıktan sonra gölgenin yerinde durması gereken süre (sn)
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
let demo = 0, tickAt = 0, idle = 0, sceneKey = '', selected = 0;
let lastStage = '', since = 0;
let walkTime = 0;      // yürüyen gölgenin zamanı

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
const fromState = (S) => ({ pose: clone(S.pose), lamp: { ...S.lamp }, axis: S.axis });
// Ekrandaki değerlerle bir "deneme durumu": ışıklar buna göre yanar.
const shown = () => ({ ...K.S, ...vis, releases: K.S.releases });
const walking = () => playing() && !!task().walk && K.S.walking;
// Yürüyen gölge: sağa sola gider; bir yönde boyu doğru, öteki yönde iridir. Süre sınırı yok, hep yeniden gelir.
function walkPose() {
  const p = (walkTime / 9) * Math.PI * 2;
  vis.pose[0].u = 1.5 * Math.sin(p);
  vis.pose[0].s = 1 + 0.13 * (1 - Math.cos(p));
}

let lastDots = -1, meterAt = 0;
function meter(force) {
  const S = K.S, solved = S.stage === 'found' || S.stage === 'levelDone';
  const can = playing() && R.lit(S);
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
const GLYPH = { 'y-': '◀', 'y+': '▶', 'p+': '▼', 'p-': '▲', 'r+': '↺', 'r-': '↻', ml: '←', mr: '→', mu: '↑', md: '↓', 'lx-': '◀', 'lx+': '▶', 'ly+': '▲', 'ly-': '▼', 'ld+': '＋', 'ld-': '－', big: '＋', small: '－', 'axis-': '◀', 'axis+': '▶' };
const AXKEYS = { y: ['y-', 'y+'], p: ['p-', 'p+'], r: ['r+', 'r-'] };
const unlocked = (q) => q.pieces.map((p, i) => i).filter((i) => !q.pieces[i].lock && !q.pieces[i].none);
const current = (q) => { const list = unlocked(q); return list[selected % list.length]; };
function keys(S, ids) {
  const box = $('keys'), groups = [];
  const key = (id, verb, text) => h('button', { type: 'button', class: `turn${text ? ' word' : ''}`, 'data-ga-action': id, 'aria-label': t(`key.${verb}`) }, text || GLYPH[verb]);
  const press = (id, verb, text, on) => h('button', { type: 'button', class: 'turn word', 'data-ga-action': id, 'aria-label': t(`key.${verb}`), 'aria-pressed': String(on) }, text);
  const group = (label, list) => { const kids = list.filter(([id]) => ids.has(id)).map((a) => key(...a)); if (kids.length) groups.push(h('div', { class: 'group' }, label ? h('span', {}, label) : null, ...kids)); };
  if (S.stage === 'play') {
    const q = S.task;
    if (q.lamp) {
      group(t('ui.lamp'), ['lx-', 'lx+', 'ly+', 'ly-'].map((v) => [v, v]));
      group(t('ui.dist'), ['ld-', 'ld+'].map((v) => [v, v, t(`ui.${v === 'ld-' ? 'near' : 'away'}`)]));
    } else {
      if (q.choose && !q.choose.blind) groups.push(h('div', { class: 'group' }, h('span', {}, t('ui.pick')), ...q.choose.options.map((c) => press(`pick:${c}`, 'pick', t(`name.${c}`), S.pick === c))));
      if (q.twin) groups.push(h('div', { class: 'group' }, h('span', {}, t('ui.lamp')), ...[0, 1].map((n) => press(`side:${n}`, 'side', t('ui.lampNo', { n: n + 1 }), S.side === n))));
      if (q.walk) groups.push(h('div', { class: 'group' }, press(S.walking ? 'stop:0' : 'walk:0', S.walking ? 'stop' : 'walk', t(S.walking ? 'ui.stop' : 'ui.walk'), !S.walking)));
      const i = current(q), p = q.pieces[i] || { axes: '' }, many = unlocked(q).length > 1; // seçilmeden tutulacak parça yok
      group(t('ui.turn'), [...p.axes].flatMap((c) => AXKEYS[c]).map((v) => [`${v}:${i}`, v]));
      if (p.move) group(many ? t('ui.movePiece', { n: i + 1 }) : t('ui.move'), ['ml', 'mr', 'mu', 'md'].map((v) => [`${v}:${i}`, v]));
      if (p.size) group(t('ui.size'), ['small', 'big'].map((v) => [`${v}:${i}`, v]));
      if (many) groups.push(h('button', { type: 'button', class: 'soft', id: 'pieceNext' }, t('ui.other')));
      if (q.rule?.axis) group(t('ui.axis'), [['axis-', 'axis-'], ['axis+', 'axis+']]);
      if (q.frame) groups.push(h('div', { class: 'group' }, h('span', {}, t('ui.frame')), ...[1, 2, 3].map((n) => press(`frame:${n}`, 'frame', t(`frame.${n}`), S.frame === n))));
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
    const spot = (p, i) => ({ shape: p.shape, k: p.k * S.pose[i].s, at: [p.at[0] + S.pose[i].u, p.at[1] + S.pose[i].v], roll: p.target?.roll });
    const low = $('stage').clientHeight < 640 ? 0.5 : 0; // alçak ekranda küçük resimler başlığın altında kalsın
    const home = (p) => ({ shape: p.shape, k: p.k, at: p.at, roll: p.target?.roll, parts: p.parts });
    if (q.mural) spec.mural = [{ ...q.mural, k: q.pieces[0].k, at: q.pieces[0].at }];
    if (solved) {
      let list = q.pieces.map(spot);
      if (q.twin && S.side) list = [{ ...list[0], shape: q.pieces[0].twin, at: [-list[0].at[0], list[0].at[1]] }];
      // Arkadaki önce, öndeki en son boyanır.
      spec.paint = q.rule ? R.paintOrder(R.wallList(S), q.rule).map((i) => list[i]) : list;
    } else if (S.stage === 'play') {
      if (q.lamp) spec.ghost = q.pieces.map(home); // hedef: gölge bu çizgiye oturacak
      else if (q.walk) spec.ghost = q.pieces.map(home); // yürüyen gölge bu çizgide durdurulur
      else if (!q.rule && !q.twin) {
        if (!q.mural) spec.circles = q.pieces.filter((p) => p.move).map((p) => p.at);
        if (S.hint >= 2 || q.pieces.some((p) => p.size)) spec.ghost = q.pieces.map(home);
      }
    }
    // Küçük eskiz (dolu siluet): boy ilişkisi ya da aranan dış çizgi.
    if (q.ref && S.stage === 'play') {
      if (q.choose) spec.sketch = S.queue[S.ti].pieces.map((p) => ({ shape: p.shape, k: p.k * 0.55, at: [-1.85, 0.95 - low] }));
      else spec.sketch = [...q.pieces].sort((a, b) => a.shape.localeCompare(b.shape)).map((p, i) => ({ shape: p.shape, k: p.k * 0.6, at: [-2.15 + i * 0.66, 1.12 - low] }));
    }
    // Taslak görevi: küçük bir resim, her gölgenin yeri.
    if (q.rule?.type === 'plan' && S.stage === 'play') {
      spec.sketch = q.pieces.map((p, i) => ({ shape: p.shape, k: p.k * 0.42, at: [-1.55 + q.rule.spots[i][0] * 0.5, 1.02 - low + q.rule.spots[i][1] * 0.5] }));
      spec.box = [-1.55, 1.02 - low, 1.9, 1.05];
      if (S.hint >= 2) spec.circles = q.rule.spots;
    }
    if (solved && q.rule?.type === 'gap') { // aradaki boşluk (vazo) da boyanır
      const [a, b] = q.pieces.map(spot), half = G.GAP.length / 2;
      spec.gap = G.GAP.map(([x, y], n) => { const edge = a.k * (0.55 - Math.abs(x)); return [n < half ? b.at[0] - edge : a.at[0] + edge, a.at[1] + y * a.k]; });
    }
    const why = S.msg.tone === 'warn';
    if (q.rule && !q.rule.type && (solved || why || S.hint >= 2)) {
      const l = R.wallList(S);
      if (l.length === 3) {
        const apex = [...l].sort((a, b) => (b.top - b.base) - (a.top - a.base))[0];
        const at = (o, y) => [G.WALL[0] + o.x, G.WALL[1] + y, 0.05];
        const sides = l.filter((o) => o !== apex).sort((a, b) => a.x - b.x);
        const mid = G.WALL[0] + (sides[0].x + sides[1].x) / 2;
        guides = { pts: [at(apex, apex.top + 0.08), at(sides[0], sides[0].base - 0.04), at(sides[1], sides[1].base - 0.04)], axis: q.rule.axis ? null : { x: mid, y0: G.WALL[1] - 0.95, y1: G.WALL[1] + 1.2, z: 0.05 }, bad: why };
      }
    }
    if (q.rule?.axis) guides = { pts: null, bad: false, ...guides, axis: { x: G.WALL[0] + S.axis, y0: G.WALL[1] - 0.95, y1: G.WALL[1] + 1.3, z: 0.05 } };
  }
  room.wall(spec);
  room.guides(guides);
}

function render() {
  const S = K.S, q = S.task, n = S.lv + 1, ids = new Set(K.api.legalActions().map((a) => a.id));
  const key = `${S.lv}:${S.ti}`;
  if (key !== sceneKey) { sceneKey = key; vis = fromState(S); glide = null; hold = 0; idle = 0; lastDots = -1; demo = 0; selected = 0; walkTime = 2.5; }
  if (!drag && !glide) vis = fromState(S);
  if (walking()) walkPose();
  room.sync(S, vis);
  scenery(S);
  room.light(S.stage !== 'intro');
  room.finale(S.stage === 'done');
  const mech = q.lamp ? 'light' : 'turn';
  document.body.dataset.mech = mech;
  let left = '';
  if (S.stage === 'play' || S.stage === 'found') {
    left = ` · ${t('ui.taskNo', { n: S.ti + 1, m: S.queue.length })}`;
    const many = q.pieces.filter((p) => !p.lock && !p.none);
    if (S.stage === 'play' && many.length > 1 && R.lit(S)) left += ` · ${t('ui.ready', { n: q.pieces.filter((p, i) => !p.lock && !p.none && R.posed(S, i)).length, m: many.length })}`;
  }
  $('level').textContent = `${t(`room.${D.LEVELS[S.lv].room}`)} · ${t('ui.levelNo', { n })}${left}`;
  const chosen = q.rule?.front || q.label || q.pieces[0].shape, focus = t(`name.${chosen}`);
  $('goal').textContent = t(S.stage === 'intro' ? 'goal.intro' : S.stage === 'done' ? 'goal.done' : S.stage === 'play' ? `goal.L${n}` : 'goal.found', { name: focus });
  const f = $('feedback');
  f.hidden = S.stage !== 'play' && S.stage !== 'found';
  f.dataset.tone = S.msg.tone;
  const names = q.label ? [q.label] : q.twin ? [q.pieces[0].shape, q.pieces[0].twin] : q.pieces.map((p) => p.shape);
  f.replaceChildren(...(S.stage === 'found' ? [h('strong', {}, names.map((s) => t(`name.${s}`)).join(' · ')), t(S.msg.key)] : [t(S.msg.key, { n: S.msg.n, name: focus, label: q.label ? t(`name.${q.label}`) : '' })]));
  if (lastAction) f.setAttribute('data-ga-confirmed', lastAction);
  card(S);
  $('low').hidden = S.stage !== 'play' && S.stage !== 'found';
  keys(S, ids);
  $('hint').hidden = !ids.has('hint');
  $('bak').hidden = !ids.has('bak');
  $('next').hidden = S.stage !== 'found';
  if (S.stage === 'found') $('next').textContent = t(S.ti + 1 < S.queue.length ? 'next' : 'next.done');
  $('stage').setAttribute('aria-label', t(`ui.object.${mech}`));
  buildTags();
  lastDots = -1; meter(true);
}

// ---- parçaların üstündeki etiketler: seçilecek parçalar, iki lamba, numaralar
let tagList = [];
function buildTags() {
  const S = K.S, q = S.task;
  tagList = [];
  const tag = (action, n, label, on, where, extra = '') => {
    const el = action ? h('button', { type: 'button', class: `tag turn ${extra}`, 'data-ga-action': action, 'aria-pressed': String(on), 'aria-label': label }, h('b', {}, String(n))) : h('span', { class: `badge${on ? ' on' : ''}` }, String(n));
    tagList.push({ el, where });
  };
  if (playing()) {
    if (q.choose?.blind) q.choose.options.forEach((c, n) => tag(`pick:${c}`, 'ABC'[n], t('ui.cand', { n: 'ABC'[n] }), S.pick === c, () => room.candidates()[n]));
    if (q.twin) [0, 1].forEach((n) => tag(`side:${n}`, n + 1, t('ui.lampNo', { n: n + 1 }), S.side === n, () => room.lamps()[n], 'lampTag'));
    const free = unlocked(q);
    if (free.length > 1) free.forEach((i, n) => tag(null, i + 1, '', free[selected % free.length] === i, () => { const c = room.handles(K.S, vis).find((x) => x.kind === 'turn' && x.id === i); return c && { x: c.x, y: c.y - $('stage').clientHeight * 0.09 }; }));
  }
  $('tags').replaceChildren(...tagList.map((x) => x.el));
  placeTags();
}
function placeTags() {
  for (const { el, where } of tagList) {
    const p = where();
    if (!p) continue;
    const at = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -50%)`;
    if (el.style.transform !== at) el.style.transform = at;
  }
}

// ---- yardım oku: ipucu tek bir adım gösterir; o adım yapılınca ok durur.
let shownHint = 0, hintMove = null;
function guide(now) {
  const svg = $('guide'), S = K.S;
  if (S.hint !== shownHint) { shownHint = S.hint; hintMove = S.hint && playing() ? R.nextMove(S) : null; }
  if (hintMove && (!playing() || R.nextMove(S) !== hintMove)) hintMove = null;
  const model = playing() && task().kind === 'model' && !S.hint && demo < 1;
  const arrow = playing() && !drag && (hintMove || (task().kind === 'guided' && idle > 9));
  if (!model && !arrow) { if (svg.childElementCount) svg.replaceChildren(); return; }
  const move = model ? 'y+:0' : hintMove || R.nextMove(S), [verb, arg] = move.split(':');
  const hs = room.handles(S, vis);
  const r = $('stage').clientHeight * 0.16;
  let c = null, dx = 0, dy = 0;
  const sign = verb.endsWith('+') ? 1 : -1;
  if (/^[ypr][+-]$/.test(verb)) { c = hs.find((x) => x.kind === 'turn' && x.id === +arg); if (verb[0] === 'p') dy = sign; else dx = sign; }
  else if (/^m[lrud]$/.test(verb)) { c = hs.find((x) => x.kind === 'move' && x.id === +arg); dx = verb[1] === 'r' ? 1 : verb[1] === 'l' ? -1 : 0; dy = verb[1] === 'u' ? -1 : verb[1] === 'd' ? 1 : 0; }
  else if (verb === 'big' || verb === 'small') { c = hs.find((x) => x.kind === 'turn' && x.id === +arg); dy = verb === 'big' ? 1 : -1; }
  else if (/^l[xyd]/.test(verb)) { c = hs.find((x) => x.kind === 'lamp'); if (verb[1] === 'y') dy = -sign; else dx = sign; }
  else if (verb.startsWith('axis')) { c = hs.find((x) => x.kind === 'axis'); dx = sign; }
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
// Parmağın bıraktığı yer aynen kalır (adımlara yuvarlanmaz).
function commit() {
  const d = drag; drag = null; twist = null;
  // Kımıldatmayan dokunuş hiçbir şeyi bozmaz: geri sayım kaldığı yerden sürer.
  if (!d || !playing()) return;
  if (!d.moved) { if (task().walk) catchWalk(); return; } // yürüyen gölge: dokun, dursun; yine dokun, yürüsün
  const value = d.kind === 'lamp' ? vis.lamp : d.kind === 'axis' ? vis.axis : vis.pose[d.key];
  acted = true;
  K.S.pending = clone(value); // çekirdek eyleme değer taşımaz
  K.api.step(d.kind === 'lamp' ? 'drag:lamp' : d.kind === 'axis' ? 'drag:axis' : `drag:${d.key}`);
  audio.play('drop');
  render(); store();
  if (playing() && !R.needsLook(task()) && !walking()) hold = HOLD;
}
function catchWalk() {
  hold = 0;
  if (K.S.walking) K.S.pending = { u: vis.pose[0].u, s: vis.pose[0].s };
  step(K.S.walking ? 'stop:0' : 'walk:0');
  audio.play('drop');
  render(); store();
}
function settle() {
  hold = 0;
  if (!playing()) return;
  const before = clone(vis.pose);
  step('settle');
  if (K.S.stage === 'found' && !task().lamp) glide = { from: before, t: 0 };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function pickHandle(e) {
  const S = K.S, box = $('stage').getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
  const hs = room.handles(S, vis).map((o) => ({ ...o, d: Math.hypot(o.x - x, o.y - y) })).sort((a, b) => a.d / a.r - b.d / b.r);
  const q = task();
  // Tek parçalı gölge ve lamba görevinde sahnenin her yeri tutamaktır.
  if (q.lamp) return { kind: 'lamp', id: 0 };
  if (q.pieces.length === 1 && q.pieces[0].none) return null;
  if (q.pieces.length === 1 && !q.pieces[0].move) return { kind: 'turn', id: 0, d: 0, r: 1 };
  const best = hs.find((o) => o.d <= o.r);
  if (!best) return null;
  if (best.kind === 'turn' && !q.pieces[best.id].axes) return { kind: q.pieces[best.id].move ? 'move' : 'turn', id: best.id };
  return best;
}
$('stage').addEventListener('pointerdown', (e) => {
  if (!playing()) return;
  startAmbience();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 2 && !drag) { // ilk parmak boşa değdiyse iki parmağın ortası tutar
    const [a, b] = [...fingers.values()], hit = pickHandle({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 });
    if (hit) begin(e, hit);
  }
  if (fingers.size === 2 && drag && (drag.kind === 'turn' || drag.kind === 'move') && task().pieces.length > 1) {
    // İki parmak: parmaklardan ya da ortalarından en yakın olduğu parça tutulur; ilk parmağın oynattığı geri alınır.
    const [a, b] = [...fingers.values()];
    const hit = [a, b, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }].map((f) => pickHandle({ clientX: f.x, clientY: f.y }))
      .filter((c) => c && (c.kind === 'turn' || c.kind === 'move')).sort((x, y) => x.d / x.r - y.d / y.r)[0];
    if (hit) {
      vis.pose[drag.key] = clone(drag.base.pose[drag.key]);
      drag.kind = hit.kind; drag.key = hit.id; drag.moved = false; selected = Math.max(0, unlocked(task()).indexOf(hit.id));
      keys(K.S, new Set(K.api.legalActions().map((x) => x.id))); buildTags(); room.sync(K.S, vis);
    }
  }
  if (fingers.size === 2 && drag?.kind === 'lamp' && task().lamp.includes('d')) { // iki parmak lambanın uzaklığı
    const [a, b] = [...fingers.values()];
    twist = { d: Math.hypot(b.x - a.x, b.y - a.y), base: vis.lamp.d };
    return;
  }
  if (fingers.size === 2 && (drag?.kind === 'turn' || drag?.kind === 'move')) { const [a, b] = [...fingers.values()]; const o = vis.pose[drag.key]; twist = { a: Math.atan2(b.y - a.y, b.x - a.x), d: Math.hypot(b.x - a.x, b.y - a.y) || 1, base: o.roll, s: o.s }; return; }
  if (drag) return;
  const hit = pickHandle(e);
  if (hit) begin(e, hit);
});
function begin(e, hit) {
  demo = 1; idle = 0; vis = fromState(K.S);
  if (walking()) walkPose();
  if (hit.kind === 'turn' || hit.kind === 'move') { selected = Math.max(0, unlocked(task()).indexOf(hit.id)); keys(K.S, new Set(K.api.legalActions().map((a) => a.id))); buildTags(); }
  drag = { id: e.pointerId, kind: hit.kind, key: hit.id, x: e.clientX, y: e.clientY, base: fromState(K.S), moved: false };
  $('stage').setPointerCapture(e.pointerId);
}
$('stage').addEventListener('pointermove', (e) => {
  const f = fingers.get(e.pointerId);
  if (f) { f.x = e.clientX; f.y = e.clientY; }
  if (!drag) return;
  const q = task();
  if (twist && fingers.size === 2 && drag.kind === 'lamp') { // parmakları aç: gölge büyür
    const [a, b] = [...fingers.values()], spread = Math.hypot(b.x - a.x, b.y - a.y) - twist.d;
    if (Math.abs(spread) > 4) { vis.lamp.d = clamp(twist.base - spread / ($('stage').clientHeight / 30), -10, 10); drag.moved = true; hold = 0; room.sync(K.S, vis); }
    return;
  }
  if (twist && fingers.size === 2) {
    const [a, b] = [...fingers.values()], p = q.pieces[drag.key], o = vis.pose[drag.key];
    if (p.axes.includes('r')) { o.roll = twist.base - ((Math.atan2(b.y - a.y, b.x - a.x) - twist.a) * 180) / Math.PI; drag.moved = true; }
    if (p.size) { o.s = clamp(twist.s * Math.hypot(b.x - a.x, b.y - a.y) / twist.d, 0.68, 1.4); drag.moved = true; }
    if (drag.moved) hold = 0;
    room.sync(K.S, vis);
    return;
  }
  if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 8) return;
  drag.moved = true; idle = 0; hold = 0; // yalnız gerçek sürükleme geri sayımı sıfırlar
  if (drag.kind === 'turn') {
    const p = q.pieces[drag.key], o = vis.pose[drag.key], b = drag.base.pose[drag.key];
    // Yalnız burulan parça: yana sürüklemek burar.
    if (p.axes === 'r') o.roll = b.roll - dx * 0.36;
    if (p.axes.includes('y')) o.yaw = b.yaw + dx * 0.36;
    if (p.axes.includes('p')) o.pitch = b.pitch + dy * 0.36;
    if (Math.abs(o.yaw + o.pitch + o.roll - tickAt) >= 12) { tickAt = o.yaw + o.pitch + o.roll; audio.play('turn-tick'); }
  } else if (drag.kind === 'move') {
    const o = vis.pose[drag.key], b = drag.base.pose[drag.key], u = room.unitPx();
    o.u = clamp(b.u + dx / u, -2.4, 2.4); o.v = clamp(b.v - dy / u, -1.6, 1.6);
  } else if (drag.kind === 'lamp') {
    const px = $('stage').clientHeight / 26;
    if (q.lamp.includes('x')) { vis.lamp.x = clamp(drag.base.lamp.x + dx / px, -10, 10); vis.lamp.y = clamp(drag.base.lamp.y - dy / px, -10, 10); }
    else vis.lamp.d = clamp(drag.base.lamp.d + dx / px, -10, 10);
  } else vis.axis = clamp(drag.base.axis + dx / room.unitPx(), -1.8, 1.8);
  room.sync(K.S, vis);
});
for (const type of ['pointerup', 'pointercancel']) $('stage').addEventListener(type, (e) => {
  fingers.delete(e.pointerId);
  if (drag && (e.pointerId === drag.id || twist)) commit();
});

function onStep(a) {
  const S = K.S;
  lastAction = a.id;
  if (a.type === 'move') { demo = 1; idle = 0; if (!a.id.startsWith('drag:')) audio.play('turn-tick'); }
  else if (a.id === 'settle' || a.id === 'bak') audio.play(S.stage === 'found' ? 'awaken' : a.id === 'bak' ? 'hint' : 'ui-tap');
  else if (a.id === 'hint') audio.play('hint');
  else if (a.id !== 'listen') audio.play('ui-tap');
  if (a.id === 'next' && S.stage === 'levelDone') audio.play('level-complete');
  relay(S.events);
  if (a.id !== 'listen') store();
}

document.addEventListener('click', (e) => {
  startAmbience();
  if (e.target.closest('[data-ga-restart]')) { lastAction = ''; sceneKey = ''; K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
  if (e.target.closest('#pieceNext')) { selected += 1; keys(K.S, new Set(K.api.legalActions().map((a) => a.id))); buildTags(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (!b || b.disabled) return;
  const id = b.dataset.gaAction;
  if (id === 'stop:0' || id === 'walk:0') { if (K.S.walking === (id === 'stop:0')) catchWalk(); return; }
  step(id);
  // Seçim, lamba ve çerçeve bırakış değildir: bekleyen sayaç da iptal olur. Yalnız parça oynatan düğme sayılır.
  // Seçilen parça zaten doğru duruyorsa (açısı öncekinden kalır) sayaç başlar, yoksa çocuk boşuna bekler.
  if (/^(pick|side|frame):/.test(id)) hold = id.startsWith('pick:') && playing() && !R.needsLook(task()) && R.near(K.S) ? HOLD : 0;
  else if (b.classList.contains('turn') && playing() && !R.needsLook(task()) && !walking()) hold = HOLD;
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
  const dt = Math.min(0.05, (now - last) / 1000), passed = Math.min(0.5, (now - last) / 1000); // bekleme süresi yavaş cihazda da saatle ölçülür
  frames.push(now - last); if (frames.length > 240) frames.shift();
  if (K.S.stage !== lastStage) { lastStage = K.S.stage; since = 0; }
  since += passed;
  if (K.S.stage === 'found' && since < 2) window.__hitch = Math.max(window.__hitch || 0, now - last); // çözüm anındaki en uzun kare
  if (walking()) { walkTime += passed; walkPose(); room.sync(K.S, vis); }
  last = now;
  if (hold > 0 && !drag) { hold -= passed; if (hold <= 0) settle(); }
  if (playing() && !drag) idle += dt;
  if (glide) { // çözülünce gölge usulca yerine süzülür
    glide.t += dt / (reducedMotion ? 0.05 : 0.9);
    const k = Math.min(1, glide.t), e = 1 - (1 - k) ** 3;
    vis.pose = K.S.pose.map((o, i) => { const f = glide.from[i]; return { yaw: o.yaw + wrap(f.yaw - o.yaw) * (1 - e), pitch: o.pitch + wrap(f.pitch - o.pitch) * (1 - e), roll: o.roll + wrap(f.roll - o.roll) * (1 - e), u: o.u + (f.u - o.u) * (1 - e), v: o.v + (f.v - o.v) * (1 - e), s: o.s + (f.s - o.s) * (1 - e) }; });
    if (k === 1) glide = null;
    room.sync(K.S, vis);
  }
  // Örnek görev: nesne kendiliğinden biraz döner, gölgenin değiştiği görülür.
  if (playing() && !drag && !glide && !demo && task().kind === 'model' && !reducedMotion) room.sync(K.S, { ...vis, pose: vis.pose.map((o) => ({ ...o, yaw: o.yaw + 14 * Math.sin((now / 1000) * 1.7) })) });
  meter();
  room.frame(dt, now / 1000);
  guide(now / 1000);
  placeTags();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__perf = () => ({ ...ERA.summarizeFrameTimes(frames.slice(-200)), ...room.info() });
window.__load = load; // QA: eski kayıtları açma denemesi
window.__room = { handles: () => room.handles(K.S, vis), unitPx: room.unitPx, project: room.project, shown: () => vis, boxes: () => room.boxes(K.S, vis) };
window.__GA__ = K.api;
window.__ready = true;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
