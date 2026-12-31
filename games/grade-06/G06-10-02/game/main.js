// Basketbol Koçu — view, sound, save and MASAL bridge. Every decision is in rules.js; hall.js draws the sports hall.
import { createHall, toWorld } from './hall.js';

const R = window.GAME_RULES, K = window.GAKernel(R), bridge = window.MasalBridge || { emit() {}, on() {} };
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let muted = false, nickname = '', lastAction = '', acted = false, audio = null;
let shownKey = '', shownBall = null, token = 0, view = null, later = 0;

const hall = createHall($('hall-canvas'), { reducedMotion });
const nodes = new Map(); // action id -> overlay button
const chips = new Map(); // player id -> number chip

// ---- sound: recorded effects of the project, crowd noise made here
function sound(name) { if (!muted && acted) new Audio(`./assets/audio/${name}.ogg`).play().catch(() => {}); }
function crowd(seconds, loud) {
  if (muted || !acted || !window.AudioContext) return;
  audio ??= new AudioContext();
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) { const t = i / data.length; data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 0.6 * (0.8 + 0.2 * Math.sin(i / 900)); }
  const source = audio.createBufferSource(); source.buffer = buffer;
  const filter = audio.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = loud ? 1100 : 450; filter.Q.value = 0.6;
  const gain = audio.createGain(); gain.gain.value = loud ? 0.22 : 0.14;
  source.connect(filter).connect(gain).connect(audio.destination); source.start();
}

// ---- words: the coach's bubble. The child's name is only put on screen, never into the state.
const comma = () => (nickname ? `, ${nickname}` : '');
function words() {
  const S = K.S, level = R.level(S);
  if (S.finished) return { text: `MAÇ BİTTİ! Skor ERA ${S.us}, Yıldızlar ${S.them}. Harika koçluk yaptın${comma()}! Takım seni omuzlarda taşımak istiyor.`, tone: 'success' };
  if (!S.started) {
    return S.si || Object.keys(S.completed).length
      ? { text: `Tekrar hoş geldin${comma()}! Maç kaldığı yerden sürüyor: ${level.title}.`, tone: 'info' }
      : { text: `Merhaba${comma()}! Ben koçun. Okul spor şenliğinde maçımız var: her doğru karar sayı demek. Sahaya!`, tone: 'info' };
  }
  const text = [S.msg.text, view.say].filter(Boolean).join(' ');
  return { text: S.over && S.msg.tone === 'success' && nickname && S.si === R.STEPS.length - 1 ? `${text} Bravo ${nickname}!` : text, tone: S.msg.tone };
}

// ---- the hall
const everyone = () => [...view.players.map((p) => ({ ...p, team: 'ours' })), ...view.rivals.map((p) => ({ ...p, team: 'rival' }))];
function placeHall(list, snap) {
  const holder = view.ball, at = (id) => list.find((p) => p.id === id);
  const fast = !!view.lanes;
  hall.place(list.map((p) => ({
    id: p.id, number: p.number, team: p.team, at: p,
    pose: p.pose || (p.id === holder ? 'dribble' : 'ready'), hand: p.hand,
    face: view.front ? { x: p.x, y: 4000 } : p.team === 'rival' && holder && holder !== p.id ? at(holder) : undefined,
  })), { holder, snap, reach: view.reach ? (fast ? R.FREE_GAP_DRAW : R.PRESS_R) : false, hoop: view.hoop, showHoop: view.wideHoop || fast, view: view.cam });
}
function draw(action) {
  const S = K.S;
  view = R.view(S);
  const key = `${S.si}.${S.v}.${S.t}`;
  const snap = key !== shownKey || !action;
  const passed = !snap && shownBall && view.ball && shownBall !== view.ball;
  token += 1; clearTimeout(later);
  if (snap) hall.hideAll();
  shownKey = key; shownBall = view.ball;
  hall.setMarks(S.over || !S.started ? { things: view.things } : view);
  const fast = !!view.lanes;
  hall.setLanes(R.LANES, fast && view.spots.some((s) => s.lane));
  if (fast) for (const lane of R.LANES) hall.placeLane(lane.id, mirrorY({ x: 180, y: lane.y - 56 }), mirrorY({ x: 510, y: lane.y + 56 }));
  const list = everyone(), fx = !snap && S.fx;
  if (fx && (fx.type === 'steal' || fx.type === 'press' || fx.type === 'block')) {
    // The mistake is played out, then everyone goes back.
    const mine = token;
    placeHall(list.map((p) => (p.id === fx.rival ? { ...p, x: fx.x, y: fx.y } : p)), false);
    if (fx.type === 'block') { hall.jump(fx.rival); void hall.throwBall({ x: fx.x, y: fx.y }, { time: 0.35, arc: 0.6, height: 2.9, holderAfter: fx.rival }); }
    if (fx.type === 'steal') void hall.throwBall({ x: fx.x, y: fx.y }, { time: 0.7, holderAfter: fx.rival });
    later = setTimeout(() => { if (mine === token) { placeHall(list, false); if (view.ball) void hall.throwBall(view.ball, { time: 0.5 }); } }, 1700);
  } else {
    placeHall(list, snap);
    if (passed) void hall.throwBall(view.ball, { time: 0.55, arc: 0.9 });
    if (fx?.type === 'miss') { const mine = token; void hall.miss(view.ball, fx, fx.h).then(() => { if (mine === token && view.ball) void hall.throwBall(view.ball, { time: 0.6 }); }); }
    if (fx?.type === 'whistle') hall.whistle();
    if (fx?.type === 'basket' && view.ball) { const mine = token; void hall.settle().then(() => { if (mine === token) { void hall.shoot(view.ball); crowd(2.4, true); } }); }
  }
  hall.cheer(S.finished);
}
const mirrorY = (p) => (view.mirror ? { ...p, y: 560 - p.y } : p);

// ---- touch targets over the court
function node(id, className, label) {
  let b = nodes.get(id);
  if (!b) {
    b = document.createElement('button');
    b.type = 'button'; b.dataset.gaAction = id;
    b.addEventListener('pointerdown', () => { drag = view?.who && id === `p-${view.who}` ? view.who : drag; });
    nodes.set(id, b);
    $('hits').append(b);
  }
  b.className = `hit ${className}`; b.setAttribute('aria-label', label); b.setAttribute('data-ga-world-object', id);
  return b;
}
let drag = null;
window.addEventListener('pointerup', (e) => {
  if (!drag) return;
  drag = null;
  const lane = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.classList?.contains('lane'));
  if (lane) act(lane.dataset.gaAction);
});
const place = (el, a) => { el.style.transform = `translate(${Math.round(a.x - a.w / 2)}px, ${Math.round(a.y - a.h / 2)}px)`; el.style.width = `${Math.round(a.w)}px`; el.style.height = `${Math.round(a.h)}px`; };
// Two children standing close in the picture must not share a touch area: cut both at the line between them.
function separate(areas) {
  for (let i = 0; i < areas.length; i += 1) for (let j = i + 1; j < areas.length; j += 1) {
    const a = areas[i], b = areas[j];
    if (Math.abs(a.x - b.x) * 2 >= a.w + b.w || Math.abs(a.y - b.y) * 2 >= a.h + b.h) continue;
    const [p, size] = Math.abs(a.x - b.x) / (a.w + b.w) > Math.abs(a.y - b.y) / (a.h + b.h) ? ['x', 'w'] : ['y', 'h'];
    const [low, high] = a[p] < b[p] ? [a, b] : [b, a];
    const middle = (low[p] + high[p]) / 2, start = low[p] - low[size] / 2, end = high[p] + high[size] / 2;
    low[size] = middle - start; low[p] = (start + middle) / 2;
    high[size] = end - middle; high[p] = (middle + end) / 2;
    // Never smaller than a finger: where the cut would be too thin, move the two apart instead.
    for (const [area, dir] of [[low, -1], [high, 1]]) if (area[size] < 52) { area[size] = 52; area[p] = middle + dir * 26; }
  }
}
const ground = (p) => { const w = toWorld(p); return hall.project(w.x, 0, w.z); };
function follow() {
  if (!view) return;
  const live = K.S.started && !K.S.over && !K.S.finished ? new Set(view.options) : new Set();
  const areas = [], used = new Set(), tags = [];
  for (const p of [...view.players, ...view.rivals]) {
    const at = hall.position(p.id);
    if (!at) continue;
    const ours = p.id.startsWith('p');
    let chip = chips.get(p.id);
    if (!chip) { chip = document.createElement('span'); chip.setAttribute('aria-hidden', 'true'); chip.textContent = p.number; chips.set(p.id, chip); $('hits').append(chip); }
    chip.hidden = false; used.add(p.id);
    const head = hall.project(at.x, 2.15, at.z), feet = hall.project(at.x, 0, at.z);
    chip.className = `tag ${ours ? 'ours' : 'rival'}${p.id === view.who ? ' next' : ''}`;
    // A player outside the close-up has no tag.
    if (head.x < 24 || head.x > $('world').clientWidth - 24 || head.y < 34 || head.y > $('world').clientHeight) chip.hidden = true;
    else tags.push({ chip, x: head.x, y: head.y - 34 });
    const id = `${ours ? 'p' : 'r'}-${p.id}`;
    if (live.has(id)) {
      const h = Math.max(92, feet.y - head.y + 20);
      areas.push({ el: node(id, 'player', `${p.number} numara${ours ? '' : ', rakip'}`), x: feet.x, y: (head.y + feet.y) / 2, w: Math.max(66, h * 0.6), h });
    }
  }
  for (const [id, chip] of chips) if (!used.has(id)) chip.hidden = true;
  // Number tags never cover each other: the higher one on screen steps further up.
  tags.sort((a, b) => b.y - a.y);
  tags.forEach((t, i) => {
    for (let j = 0; j < i; j += 1) if (Math.abs(tags[j].x - t.x) < 44 && Math.abs(tags[j].y - t.y) < 34) { t.y = tags[j].y - 34; j = -1; }
    t.chip.style.transform = `translate(${Math.round(t.x - 19)}px, ${Math.round(t.y)}px)`;
  });
  view.spots.forEach((s, i) => {
    const id = `s-${s.id}`;
    if (!live.has(id)) return;
    if (s.lane) {
      const corners = [[180, -56], [510, -56], [180, 56], [510, 56]].map(([x, dy]) => ground(mirrorY({ x, y: R.LANES.find((l) => l.id === s.id).y + dy })));
      const xs = corners.map((c) => c.x), ys = corners.map((c) => c.y);
      const el = node(id, 'lane', `${s.label} koridoru`);
      el.textContent = s.label;
      place(el, { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs), h: Math.max(52, (Math.max(...ys) - Math.min(...ys)) * 0.9) });
      return;
    }
    if (s.board) { // the target dots on the backboard
      const w = toWorld(s), c = hall.project(12.77 * view.hoop, s.h, w.z);
      areas.push({ el: node(id, 'spot board', `Panoda ${i + 1}. nokta`), x: c.x, y: c.y, w: 64, h: 64 });
      return;
    }
    const c = ground(s), side = ground({ x: s.x + 30, y: s.y });
    const size = Math.max(64, Math.min(150, Math.abs(side.x - c.x) * 2));
    const el = node(id, s.label ? 'spot named' : 'spot', s.label || `Sahadaki yer ${i + 1}`);
    el.textContent = s.label || '';
    areas.push({ el, x: c.x, y: c.y, w: s.label ? Math.max(size, 158) : size, h: Math.max(56, size * 0.7) });
  });
  for (const t of view.things) {
    const id = `h-${t.id}`;
    if (!live.has(id)) continue;
    const c = ground(t);
    areas.push({ el: node(id, 'thing', { bag: 'Top çantası', water: 'Yerdeki su', bottle: 'Kenardaki matara', line: 'Takım çizgisi bandı', table: 'Skor masası' }[t.id]), x: c.x, y: c.y - 14, w: 96, h: 76 });
  }
  separate(areas);
  for (const a of areas) place(a.el, a);
  for (const [id, el] of nodes) el.hidden = !live.has(id);
}

// ---- bar, bubble and buttons
function button(id, text, main) {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.gaAction = id; b.textContent = text; if (main) b.className = 'main';
  return b;
}
function hud() {
  const S = K.S, acts = $('acts');
  $('ours').textContent = String(S.us); $('theirs').textContent = String(S.them);
  $('half').textContent = S.finished || (S.over && S.si === R.STEPS.length - 1) ? 'MAÇ SONU' : S.si === R.HALF ? 'DEVRE ARASI' : S.si < R.HALF ? '1. YARI' : '2. YARI';
  const list = [];
  if (S.finished) { const b = button('again-match', 'Maçı baştan oyna', true); delete b.dataset.gaAction; b.setAttribute('data-ga-restart', ''); list.push(b); }
  else if (!S.started) { const b = button('start', S.si ? 'Maça devam' : 'Maça başla', true); b.setAttribute('data-ga-prompt', 'start'); list.push(b); }
  else if (S.over) list.push(button('next', S.repeat ? 'Bir daha deneyelim' : S.si === R.STEPS.length - 1 ? 'Kutlamaya!' : 'Devam ➜', true));
  else for (const b of view.buttons) list.push(button(b.id, b.label));
  acts.replaceChildren(...list);
  $('hint').hidden = !S.started || S.over || S.finished;
  $('again').hidden = S.finished;
  if (S.started) $('goal').textContent = `Hedef: ${R.level(S).title}`;
  const { text, tone } = words();
  $('say').textContent = text;
  $('bubble').dataset.tone = tone;
  if (lastAction) $('bubble').setAttribute('data-ga-confirmed', lastAction);
}
function render(action) {
  draw(action);
  hud();
  if (hall.sync()) follow();
}

function store() {
  const snapshot = K.api.snapshot();
  bridge.emit('save', { snapshot });
}
function load(snapshot) {
  if (R.restorable(snapshot)) { K.api.restore(snapshot); return true; }
  const old = R.migrate(snapshot); // save of the first live build
  if (!old) return false;
  K.api.restore({ ...K.api.state(), ...old });
  return true;
}
function act(id) {
  acted = true;
  K.api.step(id);
}

K.on((ev, action) => {
  if (ev !== 'step') { lastAction = ''; shownKey = ''; render(); return; }
  if (action.id === 'coach') {
    lastAction = action.id;
    $('bubble').setAttribute('data-ga-confirmed', action.id);
    $('bubble').classList.remove('pulse'); void $('bubble').offsetWidth; $('bubble').classList.add('pulse');
    return;
  }
  lastAction = action.id;
  for (const e of K.S.events) bridge.emit(e.type, e.payload);
  const attempt = K.S.events.find((e) => e.type === 'attempt');
  render(action);
  if (attempt && !attempt.payload.correct) { sound(K.S.fx?.type === 'whistle' ? 'whistle' : 'try-again'); if (K.S.fx?.type !== 'no') crowd(1.1, false); else nodes.get(action.id)?.classList.add('no'); }
  else if (action.id === 'start' || K.S.fx?.type === 'whistle' || K.S.events.some((e) => e.type === 'level_started')) sound('whistle');
  else if (K.S.over) sound('level-complete');
  else if (attempt) sound('correct_v1');
  store();
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ga-restart]')) { acted = true; lastAction = ''; K.api.reset(K.S.seed + 1); store(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b) act(b.dataset.gaAction);
});
$('mute').addEventListener('click', () => syncMute(!muted));
function syncMute(value) {
  muted = value;
  $('mute').setAttribute('aria-pressed', String(muted));
  $('mute').textContent = muted ? '🔇 Ses' : '🔊 Ses';
}

K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-10-02', routes: [{ seed, actions: R.solve(H.S) }] }; };
K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));

bridge.on('init', (p) => {
  syncMute(!!p.muted);
  nickname = R.cleanNickname(p.profile?.nickname);
  if (!(p.savedSnapshot && !acted && load(p.savedSnapshot))) hud();
});
bridge.on('set_muted', (p) => syncMute(!!p.muted));
bridge.on('pause', () => store());

new ResizeObserver(() => { if (hall.sync()) follow(); }).observe($('world'));
hall.onFrame(follow);
$('coach-face').src = hall.portrait();
render();
await window.GAI18n;
window.__GA__ = K.api;
window.__ready = true;
window.__perf = () => hall.info();
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
for (const e of K.S.events) bridge.emit(e.type, e.payload);
