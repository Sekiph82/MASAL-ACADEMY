// Basketbol Koçu — view, sound, save and MASAL bridge. Every decision is in rules.js; hall.js draws the sports hall.
import { createHall, toWorld } from './hall.js';
import { layoutBadges } from './badges.js';

const R = window.GAME_RULES, K = window.GAKernel(R), bridge = window.MasalBridge || { emit() {}, on() {} };
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let muted = false, nickname = '', lastAction = '', acted = false, audio = null;
// The child's sound choice travels in the save. Until the host's init has come nothing is saved (the old save would be lost).
let known = !bridge.embedded, hostMuted = false, chosenMute = null, landed = '';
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

// Ball on the floor, pass, net: made here, no files.
function blip(kind) {
  if (muted || !acted || !window.AudioContext) return;
  audio ??= new AudioContext();
  const t = audio.currentTime, gain = audio.createGain();
  gain.connect(audio.destination);
  if (kind === 'bounce') {
    const o = audio.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.08);
    gain.gain.setValueAtTime(0.16, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(gain); o.start(t); o.stop(t + 0.11); return;
  }
  const length = kind === 'swish' ? 0.35 : 0.18, buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / data.length);
  const source = audio.createBufferSource(), filter = audio.createBiquadFilter(); source.buffer = buffer;
  filter.type = 'bandpass'; filter.frequency.value = kind === 'swish' ? 3200 : 800; filter.Q.value = 0.8; gain.gain.value = 0.2;
  source.connect(filter).connect(gain); source.start(t);
}
// ---- words: the coach's bubble. The child's name is only put on screen, never into the state.
const comma = () => (nickname ? `, ${nickname}` : '');
function words() {
  const S = K.S, level = R.level(S);
  if (S.finished) return { text: `MAÇ BİTTİ! ERA ${S.us}, Yıldızlar ${S.them}. Harika koçluk yaptın${comma()}!`, tone: 'success' };
  if (!S.started) {
    return S.si || Object.keys(S.completed).length
      ? { text: `Tekrar hoş geldin${comma()}! Maç kaldığı yerden sürüyor: ${level.title}.`, tone: 'info' }
      : { text: `Merhaba${comma()}! Ben koçun. Okul şenliğinde maçımız var: her doğru karar sayı demek.`, tone: 'info' };
  }
  const said = R.bubble(S, view);
  if (S.over && said.tone === 'success' && nickname && S.si === R.STEPS.length - 1) said.text = `${said.text} Bravo ${nickname}!`;
  return said;
}

// ---- the hall
const everyone = () => [...view.players.map((p) => ({ ...p, team: 'ours' })), ...view.rivals.map((p) => ({ ...p, team: 'rival' }))];
function placeHall(list, snap, holder = view.ball) {
  const at = (id) => list.find((p) => p.id === id);
  const fast = !!view.lanes;
  hall.place(list.map((p) => ({
    id: p.id, number: p.number, team: p.team, at: p,
    pose: p.pose || (p.id === holder ? (view.held ? 'hold' : 'dribble') : 'ready'), hand: p.hand,
    stance: view.kind === 'foot' && p.back ? 0.22 : 0,
    face: p.back ? { x: p.x, y: -4000 } : view.front || p.front ? { x: p.x, y: 4000 } : p.team === 'rival' && holder && holder !== p.id ? at(holder) : undefined,
  })), { holder, snap, air: holder ? null : view.air, reach: view.reach ? (fast ? R.FREE_GAP_DRAW : R.PRESS_R) : false, hoop: view.hoop, showHoop: view.wideHoop || fast, view: view.cam, focus: [...view.options, ...view.actors].filter((id) => /^[pr]-/.test(id)).map((id) => id.slice(2)) });
}
// While ERA's basket is shown the board still has the old score and no answer is taken.
let held = 0, shownFx = 0, popTimer = 0;
const setShowing = (on) => document.body.classList.toggle('showing', on);
const showing = () => document.body.classList.contains('showing');
function draw(action) {
  const S = K.S;
  view = R.view(S);
  const key = `${S.si}.${S.v}.${S.t}.${S.demo === null}`;
  hall.setSport(view.sport === 'hand');
  const snap = key !== shownKey || !action;
  const passed = !snap && shownBall && view.ball && shownBall !== view.ball;
  token += 1; clearTimeout(later);
  $('pop').hidden = true; clearTimeout(popTimer); held = 0; setShowing(false);
  if (snap) hall.hideAll();
  shownKey = key; shownBall = view.ball;
  hall.setMarks(S.over || !S.started ? { things: view.things } : { ...view, pick: picked() });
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
  } else if (fx && fx.type === 'passto') {
    const mine = token;
    placeHall(list.map((p) => (p.id === fx.rival ? { ...p, x: fx.x, y: fx.y, pose: fx.pose } : p)), false);
    void hall.throwBall(fx.to, { over: { time: 0.8, arc: 0.9, height: 1.5 }, bounce: { time: 0.7, arc: 0, bounce: true }, chest: { time: 0.45, arc: 0.1 } }[fx.style]);
    later = setTimeout(() => { if (mine === token) { placeHall(list, false); if (view.ball) void hall.throwBall(view.ball, { time: 0.4, arc: 0.4 }); } }, 1500);
  } else if (view.after || view.throws) {
    // The coach's demonstration: the court as it was, then the chosen move is done on it.
    const mine = token, before = view;
    placeHall(list, snap);
    later = setTimeout(() => {
      if (mine !== token) return;
      if (before.throws?.type === 'passto') {
        void hall.throwBall(before.throws.to, { over: { time: 0.8, arc: 0.9, height: 1.5 }, bounce: { time: 0.7, arc: 0, bounce: true }, chest: { time: 0.45, arc: 0.1 } }[before.throws.style]);
      } else if (before.after) {
        const { players, rivals, ball } = before.after;
        placeHall([...players.map((p) => ({ ...p, team: 'ours' })), ...rivals.map((p) => ({ ...p, team: 'rival' }))], false, ball);
        if (ball && ball !== before.ball) void hall.throwBall(ball, { time: 0.7, arc: 0.9 });
      }
    }, 900);
  } else {
    placeHall(list, snap);
    if (passed) void hall.throwBall(view.ball, { time: 0.55, arc: 0.9 });
    if (fx?.type === 'miss') { const mine = token; void hall.miss(view.ball, fx, fx.h).then(() => { if (mine === token && view.ball) void hall.throwBall(view.ball, { time: 0.6 }); }); }
    if (fx?.type === 'whistle') hall.whistle();
    if (fx?.type === 'ftmiss') {
      const mine = token, ours = view.players[0].id;
      void hall.miss(view.ball, { x: 850, y: 285 }, 3.2).then(() => { if (mine === token) void hall.throwBall(ours, { time: 0.6 }); });
    }
  }
  if (action && S.fx?.type === 'basket' && S.fx.n !== shownFx) { shownFx = S.fx.n; showBaskets(S.fx); }
  hall.cheer(S.finished);
  if (view.land && S.started && !S.over && landed !== `${key}.${S.demo}`) { landed = `${key}.${S.demo}`; land(); }
}
// The dribble ends: the two feet are seen touching the floor one after the other; only then is the child asked.
let landing = 0;
function land() {
  const mine = ++landing;
  setShowing(true);
  void hall.land(view.land.id, view.land.first).then(() => { if (mine === landing) setShowing(false); });
  setTimeout(() => { if (mine === landing) setShowing(false); }, 5000); // a hidden tab draws no frames
}
// What the coach chose in the demonstration, as a place on the court.
function picked() {
  const id = view.chosen;
  if (!id) return null;
  const rest = id.slice(2);
  if (id[0] === 's') { const s = view.spots.find((x) => x.id === rest); return s && !s.board && !s.lane ? s : null; }
  if (id[0] === 'h') return view.things.find((t) => t.id === rest) || null;
  return [...view.players, ...view.rivals].find((p) => p.id === rest) || null;
}
// Every point on the scoreboard is a basket the child sees. ERA's basket is the moment: the ball through the net,
// the team and the crowd cheer, then the board changes. Yıldızlar's points are told quietly before our attack.
function showBaskets({ ours, theirs }) {
  const mine = token, pop = (text, side) => { const el = $('pop'); el.textContent = text; el.className = side; el.hidden = false; };
  if (theirs) { pop(`Yıldızlar +${theirs}`, 'rival'); popTimer = setTimeout(() => { $('pop').hidden = true; }, 3500); }
  if (!ours) return;
  const scorer = view.ball ?? view.players[0]?.id;
  held = ours; setShowing(true);
  const done = () => { if (mine === token) { held = 0; setShowing(false); hud(); } };
  const failsafe = setTimeout(done, 9000); // a hidden tab draws no frames
  void hall.settle().then(async () => {
    if (mine !== token) return;
    await hall.shoot(scorer, { points: ours, onScore: () => { if (mine !== token) return; held = 0; pop(`ERA +${ours}`, 'ours'); crowd(2.4, true); hud(); } });
    clearTimeout(failsafe); done();
  });
}
const mirrorY = (p) => (view.mirror ? { ...p, y: 560 - p.y } : p);

// ---- touch targets over the court
function node(id, className, label) {
  let b = nodes.get(id);
  if (!b) {
    b = document.createElement('button');
    b.type = 'button'; b.dataset.gaAction = id;
    nodes.set(id, b);
    $('hits').append(b);
  }
  b.className = `hit ${className}`; b.dataset.mark = ''; b.setAttribute('aria-label', label); b.setAttribute('data-ga-world-object', id);
  return b;
}
const signs = []; // word cards of the demonstration
const handles = new Map(); // player id -> the place a drag starts from
function handle(actor) {
  let el = handles.get(actor);
  if (!el) {
    el = document.createElement('div');
    el.className = 'grip'; el.dataset.drag = actor; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i>✋</i>';
    el.addEventListener('pointerdown', (e) => { drag = { actor, x: e.clientX, y: e.clientY }; });
    handles.set(actor, el);
    $('hits').append(el);
  }
  return el;
}
let drag = null;
const trail = $('trail');
function drawTrail(e) {
  const grip = handles.get(drag.actor);
  if (!grip) return;
  const g = grip.getBoundingClientRect(), w = $('world').getBoundingClientRect();
  const x1 = g.x + g.width / 2 - w.x, y1 = g.y + g.height * 0.7 - w.y, x2 = e.clientX - w.x, y2 = e.clientY - w.y;
  trail.removeAttribute('hidden');
  trail.querySelector('line').setAttribute('x1', x1); trail.querySelector('line').setAttribute('y1', y1);
  trail.querySelector('line').setAttribute('x2', x2); trail.querySelector('line').setAttribute('y2', y2);
  trail.querySelector('circle').setAttribute('cx', x2); trail.querySelector('circle').setAttribute('cy', y2);
}
const dropped = () => { drag = null; trail.setAttribute('hidden', ''); };
window.addEventListener('pointermove', (e) => { if (drag) drawTrail(e); });
window.addEventListener('pointercancel', dropped);
window.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const { actor, x, y } = drag;
  dropped();
  if (Math.hypot(e.clientX - x, e.clientY - y) < 24) return; // a tap on the player, not a drag
  const target = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.dataset?.gaAction).find((id) => id && view.options.includes(id));
  if (target && (!view.from?.[target] || view.from[target] === actor)) act(target);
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
    chip.hidden = false; used.add(p.id); chip.textContent = p.number;
    const head = hall.project(at.x, 2.45 * hall.boost(), at.z), feet = hall.project(at.x, 0, at.z);
    chip.className = `tag ${ours ? 'ours' : 'rival'}${p.id === view.who || view.chosen?.slice(2) === p.id ? ' next' : ''}`;
    // A player outside the close-up has no tag.
    if (head.behind || head.x < 24 || head.x > $('world').clientWidth - 24 || head.y < 4 || head.y > $('world').clientHeight) chip.hidden = true;
    else tags.push({ chip, x: head.x, y: head.y - 34 });
    const id = `${ours ? 'p' : 'r'}-${p.id}`;
    if (live.has(id)) {
      const h = Math.max(92, feet.y - head.y + 20);
      areas.push({ el: node(id, 'player', `${p.number} numara${ours ? '' : ', rakip'}`), x: feet.x, y: (head.y + feet.y) / 2, w: Math.max(66, h * 0.6), h });
    }
  }
  for (const [id, chip] of chips) if (!used.has(id)) chip.hidden = true;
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
      const w = toWorld(s), c = hall.project(12.77 * view.hoop, s.h, w.z), rim = hall.project(12.77 * view.hoop, s.h + 0.23, w.z);
      const size = Math.max(56, Math.min(96, Math.abs(c.y - rim.y) * 2.4));
      areas.push({ el: node(id, 'spot board', `Panoda ${i + 1}. nokta`), x: c.x, y: c.y, w: size, h: size });
      return;
    }
    if (s.foot) { // the player's own feet; each card stands just outside its foot
      const at = (side) => { const f = hall.foot(s.of, side); return f && hall.project(f.x, f.y, f.z); };
      const mine = at(s.foot), other = at(s.foot === 'l' ? 'r' : 'l');
      if (!mine) return;
      const out = mine.x < other.x ? -1 : 1, el = node(id, `spot named foot ${out < 0 ? 'west' : 'east'}`, s.label);
      el.textContent = s.label;
      areas.push({ el, x: mine.x + out * 44, y: mine.y - 6, w: 104, h: 60 });
      return;
    }
    const c = ground(s), side = ground({ x: s.x + 30, y: s.y });
    const size = Math.max(64, Math.min(150, Math.abs(side.x - c.x) * 2));
    const el = node(id, s.label ? 'spot named' : s.slot !== undefined ? 'spot slot' : 'spot', s.label || `Sahadaki yer ${i + 1}`);
    el.textContent = s.label || '';
    el.dataset.mark = s.ring === undefined ? '' : 'ABCD'[s.ring];
    if (s.ring !== undefined) el.setAttribute('aria-label', `${'ABCD'[s.ring]} halkası`);
    // A word card lies at the near edge of its ring, so that it does not cover the children standing there.
    areas.push({ el, x: c.x, y: s.label ? c.y + 26 : c.y, w: s.label ? Math.max(96, s.label.length * 12 + 28) : size, h: s.label ? 60 : Math.max(56, size * 0.7) });
  });
  for (const t of view.things) {
    const id = `h-${t.id}`;
    if (!live.has(id)) continue;
    const c = ground(t);
    areas.push({ el: node(id, 'thing', { bag: 'Top çantası', water: 'Yerdeki su', bottle: 'Kenardaki matara', line: 'Takım çizgisi bandı', table: 'Skor masası', teacher: 'Koç' }[t.id]), x: c.x, y: t.id === 'teacher' ? Math.max(62, c.y - 50) : c.y - 14, w: 96, h: t.id === 'teacher' ? 112 : 76 });
  }
  if (live.has('h-hoop')) { const c = hall.project(12.4 * hall.attack(), 3.05, 0); areas.push({ el: node('h-hoop', 'thing hoop', 'Pota'), x: c.x, y: Math.max(c.y, 118), w: 110, h: 100 }); }
  // While the coach shows the method, the words on the floor are there too (to be read, not tapped).
  const words = K.S.demo !== null && K.S.started && !K.S.over ? view.spots.filter((s) => s.label && !s.lane && !s.foot) : [];
  while (signs.length < words.length) { const d = document.createElement('div'); d.className = 'hit spot named word'; signs.push(d); $('hits').append(d); }
  signs.forEach((d, i) => {
    d.hidden = i >= words.length;
    if (d.hidden) return;
    const c = ground(words[i]), w = Math.max(96, words[i].label.length * 12 + 28);
    d.textContent = words[i].label;
    // A card that would lie on an earlier one is read under it.
    const card = { el: d, x: c.x, y: c.y + 26, w, h: 60 };
    for (const o of areas.filter((o) => o.el.className.includes('word'))) if (Math.abs(o.x - card.x) * 2 < o.w + card.w && Math.abs(o.y - card.y) < 60) card.y = o.y + 62;
    areas.push(card);
  });
  // The one who acts: drag from here (the child, or the ball in the child's hands) to the answer.
  const grips = K.S.started && !K.S.over && !K.S.finished ? view.actors : [];
  for (const actor of grips) {
    const at = hall.position(actor.slice(2));
    if (!at || live.has(actor)) continue;
    const head = hall.project(at.x, 2.45 * hall.boost(), at.z), feet = hall.project(at.x, 0, at.z), h = Math.max(92, feet.y - head.y + 20);
    areas.push({ el: handle(actor), x: feet.x, y: (head.y + feet.y) / 2, w: Math.max(70, h * 0.62), h });
  }
  // A badge stays on screen, off the other badges, off the word cards and out from under the two help buttons.
  const width = $('world').clientWidth, height = $('world').clientHeight;
  // Cards with words (and the word in a lane) are kept clear.
  const cards = areas.filter((a) => a.el.textContent && !a.el.className.startsWith('grip')).map((a) => (a.el.className.includes('lane') ? { x: a.x, y: a.y, w: 120, h: 34 } : a));
  const sign = hoopSign(areas);
  layoutBadges(tags, sign ? [...cards, sign] : cards, width, height);
  for (const t of tags) t.chip.style.transform = `translate(${Math.round(t.x - 19)}px, ${Math.round(t.y)}px)`;
  const world = $('world').getBoundingClientRect(), help = $('tools').getBoundingClientRect();
  const tools = { left: help.left - world.left - 4, bottom: help.bottom - world.top + 4 };
  // An answer near the edge of a close view stays on the court, clear of the bubble below.
  for (const a of areas) {
    a.y = Math.min(a.y, height - a.h / 2 - 2);
    a.x = Math.min(width - a.w / 2 - 2, Math.max(a.w / 2 + 2, a.x));
    // A target never reaches out of the top, nor under the two help buttons: its upper part is cut off.
    const under = a.x + a.w / 2 > tools.left ? tools.bottom : 2;
    const top = a.y - a.h / 2, bottom = a.y + a.h / 2;
    if (top < under) { a.h = Math.max(52, bottom - under); a.y = under + a.h / 2; }
  }
  separate(areas);
  for (const a of areas) place(a.el, a);
  for (const [id, el] of nodes) el.hidden = !live.has(id);
  for (const [id, el] of handles) el.hidden = !grips.includes(id) || live.has(id);
  // The drag hand stands beside its owner, on a side where it covers no badge.
  for (const a of areas) if (a.el.className.startsWith('grip')) {
    // Best of: either side at mid, low or top height. The hand may cover neither a badge nor the middle of an answer.
    const at = (side) => ({ x: side.startsWith('r') ? a.x + a.w / 2 + 12 : a.x - a.w / 2 - 12, y: side.endsWith('lo') ? a.y + a.h / 2 - 18 : side.endsWith('up') ? a.y - a.h / 2 + 18 : a.y });
    const clashes = (side) => {
      const p = at(side);
      return (p.x > 20 && p.x < width - 20 ? 0 : 9) + tags.filter((t) => Math.abs(t.x - p.x) < 38 && Math.abs(t.y + 15 - p.y) < 34).length
        + 2 * areas.filter((o) => o !== a && !o.el.className.startsWith('grip') && Math.abs(o.x - p.x) < 24 && Math.abs(o.y - p.y) < 24).length;
    };
    const sides = ['', 'r', 'lo', 'r lo', 'up', 'r up'];
    a.el.className = `grip ${sides.reduce((best, side) => (clashes(side) < clashes(best) ? side : best))}`;
  }
}

// Which basket matters now: the one we attack as an attack opens, the one we defend whenever we defend.
function hoopSign(areas) {
  const el = $('ourhoop');
  // High above the rim, where nobody's head is.
  const c = hall.project(12.4 * hall.attack(), 4.9, 0), w = $('world').clientWidth;
  const defending = view.hoop < 0;
  const wanted = defending || view.ft || (view.ball?.startsWith('p') && !K.S.picks.length);
  el.hidden = !(K.S.started && !K.S.over && !K.S.finished && view.sport !== 'hand' && wanted && c.x > 20 && c.x < w - 20 && c.y > -20);
  if (el.hidden) return null;
  el.textContent = defending ? 'Savunduğumuz pota ▼' : 'Hücum ettiğimiz pota ▼';
  const width = el.offsetWidth || 230;
  let y = Math.round(Math.max(8, c.y - 34));
  // Beside the two help buttons, not under them.
  const beside = () => (y < 76 ? $('tools').getBoundingClientRect().left - $('world').getBoundingClientRect().left : w);
  const at = () => Math.round(Math.max(8, Math.min(beside() - width - 8, c.x - width / 2)));
  let x = at();
  // Above whatever can be tapped there, so that the words are read in full.
  for (const a of areas) if (Math.abs(a.x - x - width / 2) < (a.w + width) / 2 && a.y - a.h / 2 < y + 30 && a.y + a.h / 2 > y) { y = Math.round(Math.max(8, a.y - a.h / 2 - 32)); x = at(); }
  el.style.transform = `translate(${x}px, ${y}px)`;
  return { x: x + width / 2, y: y + 14, w: width, h: 30 };
}

// ---- bar, bubble and buttons
function button(id, text, main) {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.gaAction = id; b.textContent = text; if (main) b.className = 'main';
  return b;
}
function hud() {
  const S = K.S, acts = $('acts');
  $('ours').textContent = String(S.us - held); $('theirs').textContent = String(S.them);
  // Period and clock come from the match table in rules.js, so a reload shows the same ones.
  const ended = S.finished || (S.over && (S.si === R.LAST_MATCH || S.si === R.STEPS.length - 1));
  const half = ended ? 'MAÇ SONU' : view.sport === 'hand' ? 'HENTBOL MAÇI' : view.period;
  const clock = ended || view.period === 'DEVRE ARASI' ? '0:00' : view.clock;
  $('half').textContent = half;
  $('clock').textContent = clock; $('clock').hidden = !clock;
  $('score').classList.toggle('other', half === 'HENTBOL MAÇI'); // another game: the basketball score is put away
  const list = [];
  if (S.finished) { const b = button('again-match', 'Maçı baştan oyna', true); delete b.dataset.gaAction; b.setAttribute('data-ga-restart', ''); list.push(b); }
  else if (!S.started) { const b = button('start', S.si ? 'Maça devam' : 'Maça başla', true); b.setAttribute('data-ga-prompt', 'start'); list.push(b); }
  else if (S.wait) list.push(button('next', 'Devam ➜', true));
  else if (S.over) list.push(button('next', S.repeat ? 'Bir daha deneyelim' : S.si === R.STEPS.length - 1 ? 'Kutlamaya!' : 'Devam ➜', true));
  else for (const b of view.buttons) list.push(button(b.id, b.label));
  acts.replaceChildren(...list);
  $('hint').hidden = !S.started || S.over || S.wait || S.finished;
  $('again').hidden = S.finished;
  $('lvl').textContent = `Bölüm ${R.number(R.STEPS[S.si].li)} / ${R.LEVELS.length}`;
  if (S.started) {
    const n = R.view(S).tasks, left = S.demo !== null ? n : S.over ? 0 : S.queue.length;
    $('goal').textContent = `${R.level(S).title} · ${S.demo !== null ? 'Koç gösteriyor' : '●'.repeat(Math.max(0, n - left)) + '○'.repeat(left)}`;
  }
  const { text, ask = '', tone } = words();
  $('say').textContent = text;
  $('say').hidden = !text;
  $('ask').textContent = ask;
  $('ask').hidden = !ask;
  $('bubble').dataset.tone = tone;
  if (lastAction) $('bubble').setAttribute('data-ga-confirmed', lastAction);
}
function render(action) {
  draw(action);
  hud();
  if (hall.sync()) follow();
}

function store() {
  if (!known) return;
  const snapshot = K.api.snapshot();
  bridge.emit('save', { snapshot });
}
function load(snapshot) {
  const old = R.restorable(snapshot) ? null : R.migrate(snapshot); // save of an earlier build
  if (!old && !R.restorable(snapshot)) return false;
  const state = old ? { ...K.api.state(), ...old } : JSON.parse(JSON.stringify(snapshot));
  state.events = [];
  const repaired = R.repair(state); // never open on a question without an answer
  K.api.restore(state);
  if (repaired) { for (const e of state.events) bridge.emit(e.type, e.payload); store(); }
  return true;
}
let acceptedAt = -1000;
function act(id) {
  if (showing() && id !== 'coach') return; // the basket first
  // A second tap of the same finger must not count as an answer to the next question.
  if (id !== 'hint' && id !== 'coach' && performance.now() - acceptedAt < 450) return;
  acted = true;
  if (K.api.step(id) && id !== 'hint' && id !== 'coach') acceptedAt = performance.now();
}

K.on((ev, action) => {
  if (ev !== 'step') { lastAction = ''; shownKey = ''; render(); return; }
  if (action.id === 'coach') {
    lastAction = action.id;
    $('bubble').setAttribute('data-ga-confirmed', action.id);
    hud(); // the question is back in the bubble
    $('bubble').classList.remove('pulse'); void $('bubble').offsetWidth; $('bubble').classList.add('pulse');
    if (view.land && !K.S.over) land();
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

function press(target) {
  if (target.closest('[data-ga-restart]')) { acted = true; lastAction = ''; K.api.reset(K.S.seed + 1); K.S.mute = muted; store(); return; }
  const b = target.closest('[data-ga-action]');
  if (b) act(b.dataset.gaAction);
}
// A finger is answered when it lifts: a browser may swallow the click of a tap that follows a quick drag.
let finger = null, tappedAt = -1000;
document.addEventListener('pointerdown', (e) => { finger = e.pointerType === 'mouse' ? null : { el: e.target.closest('[data-ga-action], [data-ga-restart]'), x: e.clientX, y: e.clientY }; });
document.addEventListener('pointerup', (e) => {
  const f = finger;
  finger = null;
  if (!f?.el || Math.hypot(e.clientX - f.x, e.clientY - f.y) > 24) return;
  tappedAt = performance.now();
  press(f.el);
});
document.addEventListener('click', (e) => { if (performance.now() - tappedAt > 700) press(e.target); });
$('mute').addEventListener('click', () => { syncMute(!muted); chosenMute = muted; K.S.mute = muted; store(); });
function syncMute(value) {
  muted = value;
  $('mute').setAttribute('aria-pressed', String(muted));
  $('mute').textContent = muted ? '🔇 Ses' : '🔊 Ses';
}

K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-10-02', routes: [{ seed, actions: R.solve(H.S) }] }; };
K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));

bridge.on('init', (p) => {
  hostMuted = !!p.muted;
  nickname = R.cleanNickname(p.profile?.nickname);
  const loaded = p.savedSnapshot && !acted && load(p.savedSnapshot);
  known = true;
  const own = chosenMute ?? !!K.S.mute; // what the child chose, now or in the saved game
  syncMute(hostMuted || own);
  K.S.mute = own;
  if (!loaded) hud();
});
bridge.on('set_muted', (p) => { if (!!p.muted === hostMuted) return; hostMuted = !!p.muted; syncMute(hostMuted); K.S.mute = hostMuted; });
bridge.on('pause', () => store());

new ResizeObserver(() => { if (hall.sync()) follow(); }).observe($('world'));
hall.onFrame(follow);
hall.onSound(blip);
// Drawn onto a canvas: the picture never sits in the page as a long data address.
const face = new Image(); face.onload = () => $('coach-face').getContext('2d').drawImage(face, 0, 0, 96, 96); face.src = hall.portrait();
render();
await window.GAI18n;
window.__GA__ = K.api;
window.__ready = true;
window.__perf = () => hall.info();
window.__see = () => hall.visibility();
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
for (const e of K.S.events) bridge.emit(e.type, e.payload);
