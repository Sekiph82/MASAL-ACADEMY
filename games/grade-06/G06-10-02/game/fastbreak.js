// L11 "Hızlı hücum: 3'e 2" in the school sports hall: find the extra player, run the lanes, carry the ball until a
// rival commits, pass, finish. Positions and every judgement come from rules.js; hall.js only draws them.
import { createHall, toWorld } from './hall.js';

const R = window.GAME_RULES;
export const FAST_STAGES = new Set(['fb-find', 'fb-lanes', 'fb-drive', 'fb-finish', 'fb-running', 'complete']);
const TASK_ID = 'G06-10-02-T11';
const NUMBERS = { 'player-1': '4', 'player-2': '8', 'player-4': '6', 'opponent-1': '2', 'opponent-2': '5' };
const START_SCORE = 16; // level score when the last minutes begin

export function createFastBreak(ctx) {
  const $ = (id) => document.getElementById(id);
  let lanes = {}; // player id -> lane id
  let at = 0; // how far the ball has been carried
  let receiver = null;
  let stolen = 0; // rival baskets from our mistakes
  let chosen = null; // player waiting for a lane
  let busy = false;
  let hall = null;
  let audio = null;

  const shape = () => R.fbShape(ctx.variant(), ctx.phase());
  const team = () => R.fbTeam(shape());
  const guides = () => ctx.phase() === 'guided' || ctx.attempts().hadError;
  const number = (id) => NUMBERS[id];
  const unplaced = () => [team().carrier, ...team().mates].filter((id) => !lanes[id]);
  const nextToPlace = () => (chosen && !lanes[chosen] ? chosen : unplaced()[0]);
  const attempt = (step, correct, code, response) => ctx.emitAttempt(step, correct, correct ? null : code, response);
  const holderId = () => (receiver && ctx.stage() !== 'fb-drive' ? receiver : team().carrier);
  // The repeat of a mistake is also mirrored; this maps a rules point to where it is shown.
  const shown = (point) => R.mirrorPoint(point, ctx.variant());
  const attackSide = () => (shown(R.FB_HOOP).x < 450 ? -1 : 1);
  const comma = (name) => (name ? `, ${name}` : '');

  // ---- sound: recorded effects of the project, crowd and swish made here
  function sound(name) {
    if (!ctx.soundOn()) return;
    new Audio(`./assets/audio/${name}.ogg`).play().catch(() => {});
  }
  function crowd(seconds, loud) {
    if (!ctx.soundOn() || !window.AudioContext) return;
    audio ??= new AudioContext();
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) { const t = i / data.length; data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 0.6 * (0.8 + 0.2 * Math.sin(i / 900)); }
    const source = audio.createBufferSource(); source.buffer = buffer;
    const filter = audio.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = loud ? 1100 : 450; filter.Q.value = 0.6;
    const gain = audio.createGain(); gain.gain.value = loud ? 0.22 : 0.14;
    source.connect(filter).connect(gain).connect(audio.destination); source.start();
  }

  function say(text, tone = 'info', action = '') {
    $('bubble-text').textContent = text;
    $('bubble').dataset.tone = tone;
    ctx.announce(text, tone, action);
  }

  function score() {
    const baskets = ctx.stage() === 'complete' ? (ctx.phase() === 'independent' ? 2 : 1) : (ctx.phase() === 'independent' ? 1 : 0);
    const ours = START_SCORE + baskets * 2, theirs = START_SCORE + stolen * 2;
    const final = ctx.phase() === 'independent' && ctx.stage() === 'complete';
    $('score-ours').textContent = String(ours); $('score-theirs').textContent = String(theirs);
    $('score-half').textContent = final ? 'MAÇ SONU' : '2. YARI';
  }

  // Where everyone stands in this stage.
  function lineup(stage) {
    let spots;
    let rivals;
    if (stage === 'fb-find') ({ attackers: spots, defenders: rivals } = R.fbFindSetup(shape()));
    else if (stage === 'fb-lanes') ({ attackers: spots, defenders: rivals } = R.fbLaneSetup(shape(), lanes));
    else ({ attackers: spots, defenders: rivals } = R.fbDrive(shape(), lanes, at));
    if (stage === 'complete' && receiver) spots = spots.map((p) => (p.id === receiver ? { ...p, ...R.FB_FINISH } : p));
    return { spots, rivals };
  }
  function placeAll(list, options = {}) {
    const holder = holderId();
    const where = (id) => shown(list.spots.concat(list.rivals).find((p) => p.id === id));
    hall.place([
      ...list.spots.map((p) => ({ id: p.id, number: number(p.id), team: 'ours', at: shown(p), pose: p.id === holder ? 'dribble' : 'ready' })),
      ...list.rivals.map((p) => ({ id: p.id, number: number(p.id), team: 'rival', at: shown(p), pose: 'ready', face: where(p.marks && ctx.stage() === 'fb-find' ? p.marks : holder) })),
    ], { holder, reach: ctx.stage() === 'fb-drive' && guides(), hoop: attackSide(), ...options });
  }

  // Draws the current stage. snap: a new play starts, nobody walks there.
  function draw(snap = false) {
    const stage = ctx.stage();
    if (stage === 'fb-running') return;
    placeAll(lineup(stage), { snap });
    hall.setLanes(R.FB_LANES, stage === 'fb-lanes');
    for (const lane of R.FB_LANES) hall.placeLane(lane.id, shown({ x: 180, y: lane.y - 56 }), shown({ x: 510, y: lane.y + 56 }));
    if (stage === 'complete') hall.cheer(true); else hall.cheer(false);
    score();
    hud();
  }

  // ---- overlay: touch targets and shirt numbers that follow the players
  const targets = new Map(); // action id -> button
  const tags = new Map(); // player id -> number chip
  function targetFor(action, label, className) {
    let button = targets.get(action);
    if (!button) {
      button = document.createElement('button');
      button.type = 'button'; button.dataset.gaAction = action; button.className = `hall-hit ${className}`;
      button.addEventListener('pointerdown', () => { if (action.startsWith('fb-player-') && ctx.stage() === 'fb-lanes') drag = action.slice(10); });
      button.addEventListener('click', () => api.apply(action));
      targets.set(action, button);
      $('hall-hits').append(button);
    }
    button.setAttribute('aria-label', label);
    return button;
  }
  let drag = null;
  window.addEventListener('pointerup', (event) => {
    const id = drag; drag = null;
    if (!id || ctx.stage() !== 'fb-lanes') return;
    const lane = document.elementsFromPoint(event.clientX, event.clientY).find((el) => el.dataset?.gaAction?.startsWith('fb-lane-'));
    if (lane) chooseLane(lane.dataset.gaAction.slice('fb-lane-'.length), id);
  });
  const box = (el, x, y, w, h) => { el.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y - h / 2)}px)`; el.style.width = `${Math.round(w)}px`; el.style.height = `${Math.round(h)}px`; };

  // Two children standing close in the picture must not share a touch area: cut both at the line between them.
  function separate(areas) {
    for (let i = 0; i < areas.length; i += 1) for (let j = i + 1; j < areas.length; j += 1) {
      const a = areas[i], b = areas[j];
      if (Math.abs(a.x - b.x) * 2 >= a.w + b.w || Math.abs(a.y - b.y) * 2 >= a.h + b.h) continue;
      const side = Math.abs(a.x - b.x) / (a.w + b.w) > Math.abs(a.y - b.y) / (a.h + b.h) ? ['x', 'w'] : ['y', 'h'];
      const [low, high] = a[side[0]] < b[side[0]] ? [a, b] : [b, a];
      const [p, size] = side;
      const middle = (low[p] + high[p]) / 2, start = low[p] - low[size] / 2, end = high[p] + high[size] / 2;
      low[size] = middle - start; low[p] = (start + middle) / 2;
      high[size] = end - middle; high[p] = (middle + end) / 2;
    }
  }

  function follow() {
    if (!ctx.active()) return;
    const stage = ctx.stage();
    const live = new Set(api.actions().filter((id) => id.startsWith('fb-player-') || id.startsWith('fb-lane-')));
    const areas = [];
    for (const id of Object.keys(NUMBERS)) {
      const p = hall.position(id);
      if (!p) continue;
      let tag = tags.get(id);
      if (!tag) { tag = document.createElement('span'); tag.className = `hall-tag ${id.startsWith('player') ? 'ours' : 'rival'}`; tag.dataset.player = id; tag.textContent = number(id); tags.set(id, tag); $('hall-hits').append(tag); }
      const head = hall.project(p.x, 2.15, p.z), feet = hall.project(p.x, 0, p.z);
      tag.style.transform = `translate(${Math.round(head.x - 19)}px, ${Math.round(head.y - 34)}px)`;
      tag.classList.toggle('next', stage === 'fb-lanes' && id === nextToPlace());
      const action = `fb-player-${id}`;
      if (live.has(action)) {
        const height = Math.max(96, feet.y - head.y + 20);
        areas.push({ el: targetFor(action, `${number(id)} numara`, 'hall-player'), x: feet.x, y: (head.y + feet.y) / 2, w: Math.max(68, height * 0.6), h: height });
      }
    }
    separate(areas);
    for (const a of areas) box(a.el, a.x, a.y, a.w, a.h);
    for (const lane of R.FB_LANES) {
      const action = `fb-lane-${lane.id}`;
      if (!live.has(action)) continue;
      const corners = [[180, -56], [510, -56], [180, 56], [510, 56]].map(([x, dy]) => { const w = toWorld(shown({ x, y: lane.y + dy })); return hall.project(w.x, 0, w.z); });
      const xs = corners.map((c) => c.x), ys = corners.map((c) => c.y);
      const button = targetFor(action, `${lane.label} koridoru`, 'hall-lane');
      button.textContent = lane.label;
      box(button, (Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, Math.max(...xs) - Math.min(...xs), Math.max(52, (Math.max(...ys) - Math.min(...ys)) * 0.9));
    }
    for (const [action, button] of targets) button.hidden = !live.has(action);
  }

  function hud() {
    const stage = ctx.stage();
    $('fb-advance').hidden = stage !== 'fb-drive';
    $('fb-shot').hidden = stage !== 'fb-drive';
    $('fb-finish').hidden = stage !== 'fb-finish';
    $('fb-next').hidden = stage !== 'complete';
    $('fb-reset').hidden = stage === 'complete' || stage === 'fb-running';
    $('fb-next').textContent = ctx.again() ? 'Yeni bir hücum oyna' : ctx.phase() === 'independent' ? 'Maçı baştan oyna' : 'Sıradaki hücum';
    $('hall').dataset.stage = stage;
  }

  // Hidden training panel: keeps the shared state the play interface and the tests read.
  function panel() {
    $('next').hidden = true; $('example').hidden = true; $('reset').hidden = true;
    $('court-mode').dataset.mode = 'playing';
    if (hall) { score(); hud(); }
  }

  function show(stage, snap = false) {
    ctx.setStage(stage);
    ctx.refresh();
    draw(snap);
  }

  function open() {
    if (hall) return;
    hall = createHall($('hall-canvas'), { reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
    hall.onFrame(follow);
    $('coach-face').src = hall.portrait();
  }

  function intro() {
    const name = ctx.learnerName();
    return ctx.phase() === 'independent'
      ? `Son hücum${comma(name)}! Topu kazandık. Kim boşta? Ona dokun.`
      : `Hazır mısın${comma(name)}? Topu kazandık, üç kişiyiz, onlar iki. Boşta kim? Ona dokun.`;
  }

  function start() {
    open();
    lanes = {}; at = 0; receiver = null; chosen = null; busy = false;
    if (ctx.phase() === 'guided' && !ctx.attempts().hadError) stolen = 0;
    show('fb-find', true);
    sound('whistle');
    say(intro(), 'info', 'next-level');
    ctx.emitSave();
  }

  const laneText = () => `${number(nextToPlace())} numarayı bir koridora sürükle ya da koridora dokun.`;

  function tapPlayer(id) {
    const stage = ctx.stage();
    if (busy) return;
    if (stage === 'fb-find') {
      const free = R.fbFindSetup(shape()).free;
      attempt('fb-find', id === free, 'E_FB_FREE_MISSED', number(id));
      if (id !== free) { sound('try-again'); say('Onun dibinde bir rakip var. Kimsenin yaklaşmadığı arkadaşını bul.', 'error', `fb-player-${id}`); return; }
      sound('correct_v1');
      show('fb-lanes');
      say(`Evet, ${number(id)} numara boş! Yayılalım: ${laneText()}`, 'success', `fb-player-${id}`);
    } else if (stage === 'fb-lanes' && !lanes[id]) {
      chosen = id;
      say(laneText(), 'info', `fb-player-${id}`);
    } else if (stage === 'fb-drive' && id !== team().carrier) void pass(id);
    ctx.emitSave();
  }

  function chooseLane(lane, id = nextToPlace()) {
    if (ctx.stage() !== 'fb-lanes' || busy || !id || lanes[id]) return;
    lanes = { ...lanes, [id]: lane };
    chosen = null;
    if (Object.values(lanes).filter((value) => value === lane).length > 1) {
      attempt('fb-lanes', false, 'E_FB_SAME_LANE', lane);
      void mistake(async () => {
        const list = lineup('fb-lanes');
        const spot = R.fbLaneCrowd(lane);
        placeAll({ spots: list.spots, rivals: list.rivals.map((r, i) => (i ? r : { ...r, ...spot })) });
        await hall.settle();
      }, 'Aynı koridorda iki kişi olduk: tek rakip ikimizi birden tutuyor. Üç ayrı koridor seç.', () => { lanes = {}; show('fb-lanes'); });
      return;
    }
    if (unplaced().length) { show('fb-lanes'); say(laneText(), 'info', `fb-lane-${lane}`); ctx.emitSave(); return; }
    attempt('fb-lanes', true, null, 'three-lanes');
    at = 0; show('fb-drive');
    say(guides() ? 'Yayıldık! Topu sür. Bir rakip sana gelince boştaki arkadaşına dokun.' : 'Karar senin: topu sür, pas ver ya da şut at.', 'success', `fb-lane-${lane}`);
    ctx.emitSave();
  }

  // The mistake is played out in the hall, then the same attack starts again with the reason in the bubble.
  async function mistake(play, text, reset) {
    ctx.setStage('fb-running'); busy = true; ctx.refresh(); hud();
    say('Dur, bak…', 'info', 'fb-mistake');
    await play();
    sound('try-again'); crowd(1.1, false);
    say(text, 'error', 'fb-mistake');
    await new Promise((resolve) => setTimeout(resolve, 1900));
    busy = false;
    reset();
    say(text, 'error', 'fb-mistake');
    ctx.emitSave();
  }
  const restartDrive = () => { at = 0; receiver = null; show('fb-drive'); };

  // A rival runs to a point, takes the ball there.
  async function steal(rivalId, point, throwIt) {
    const list = lineup('fb-drive');
    placeAll({ spots: list.spots, rivals: list.rivals.map((r) => (r.id === rivalId ? { ...r, ...point } : r)) }, { holder: throwIt ? undefined : team().carrier, reach: false });
    if (throwIt) void hall.throwBall(shown(point), { time: 0.7, holderAfter: rivalId });
    await hall.settle();
    if (!throwIt) await hall.throwBall(rivalId, { time: 0.25, arc: 0.3 });
    stolen += 1; score();
  }

  async function advance() {
    if (ctx.stage() !== 'fb-drive' || busy) return;
    if (at >= R.FB_CARRIER_X.length - 1) {
      attempt('fb-advance', false, 'E_FB_PASS_LATE', 'held');
      const list = lineup('fb-drive');
      const carrier = list.spots.find((p) => p.id === team().carrier);
      await mistake(() => steal(R.fbDrive(shape(), lanes, at).stopper, { x: carrier.x + 55, y: carrier.y }, false), 'Geç kaldık: rakip yetişti ve topu aldı. Sana adım attığı an pas ver.', restartDrive);
      return;
    }
    at += 1;
    show('fb-drive');
    if (at === R.FB_CARRIER_X.length - 1) say(guides() ? 'Bir rakip sana geldi! Kim boş kaldı?' : 'Savunma yer değiştirdi.', 'info', 'fb-advance');
    else say('İlerledik. Savunma henüz bekliyor.', 'info', 'fb-advance');
    ctx.emitSave();
  }

  async function shoot() {
    if (ctx.stage() !== 'fb-drive' || busy) return;
    attempt('fb-shot', false, 'E_FB_FORCED_SHOT', 'shot');
    const list = lineup('fb-drive');
    const carrier = list.spots.find((p) => p.id === team().carrier);
    const block = { x: carrier.x + 62, y: carrier.y };
    const stopper = R.fbDrive(shape(), lanes, at).stopper;
    await mistake(async () => {
      placeAll({ spots: list.spots, rivals: list.rivals.map((r) => (r.id === stopper ? { ...r, ...block } : r)) }, { reach: false });
      await hall.settle();
      hall.jump(stopper);
      await hall.throwBall(shown(block), { time: 0.3, arc: 0.6, height: 2.9 });
      await hall.throwBall(shown({ x: carrier.x - 40, y: carrier.y + 90 }), { time: 0.45, arc: 0.4, height: 0.3 });
    }, 'Zorlama şut: önünde rakip vardı ve bloklandı. Boştaki arkadaşın daha iyi bir fırsat.', restartDrive);
  }

  async function pass(id) {
    const code = R.fbJudgePass(shape(), lanes, at, id);
    attempt('fb-pass', !code, code, number(id));
    const list = lineup('fb-drive');
    const to = list.spots.find((p) => p.id === id);
    if (code) {
      const from = list.spots.find((p) => p.id === team().carrier);
      const cut = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      const rival = R.fbNearest(list.rivals, cut).id;
      await mistake(() => steal(rival, cut, true), code === 'E_FB_PASS_EARLY'
        ? 'Erken pas: rakip henüz sana gelmemişti, pas yoluna yetişti. Önce topu sür.'
        : 'O arkadaşını geride kalan rakip tutuyordu, topu kaptı. Yanı boş olanı bul.', restartDrive);
      return;
    }
    busy = true; ctx.setStage('fb-running'); ctx.refresh(); hud();
    await hall.throwBall(id, { time: 0.6, arc: 0.9 });
    busy = false; receiver = id;
    sound('correct_v1');
    show('fb-finish');
    say(`Tam zamanında! ${number(id)} numara boşta. Turnikeyi at!`, 'success', `fb-player-${id}`);
    ctx.emitSave();
  }

  async function finish() {
    if (ctx.stage() !== 'fb-finish' || busy) return;
    attempt('fb-finish', true, null, number(receiver));
    busy = true; ctx.setStage('fb-running'); ctx.refresh(); hud();
    const list = lineup('fb-finish');
    placeAll({ spots: list.spots.map((p) => (p.id === receiver ? { ...p, ...R.FB_FINISH } : p)), rivals: list.rivals }, { holder: receiver, reach: false });
    await hall.settle();
    crowd(2.6, true);
    await hall.shoot(receiver);
    busy = false;
    ctx.setDone();
    show('complete');
    sound('level-complete');
    cheerText('fb-finish');
    ctx.finishLevel(TASK_ID);
  }

  function cheerText(action) {
    const name = ctx.learnerName();
    say(ctx.phase() === 'independent'
      ? `MAÇ BİTTİ, KAZANDIK! Harika bir koç oldun${comma(name)}. Takım seninle gurur duyuyor.`
      : `SAYI! Çok iyi${comma(name)}. Şimdi başka bir savunmaya karşı, tek başına.`, 'success', action);
  }

  $('fb-advance').addEventListener('click', () => void advance());
  $('fb-shot').addEventListener('click', () => void shoot());
  $('fb-finish').addEventListener('click', () => void finish());
  $('fb-next').addEventListener('click', () => { if (ctx.stage() === 'complete') ctx.nextLevel(); });
  $('fb-reset').addEventListener('click', () => ctx.reset());
  $('fb-home').addEventListener('click', () => $('home').click());
  $('fb-mute').addEventListener('click', () => { $('mute').click(); $('fb-mute').textContent = $('mute').textContent; });

  const api = {
    TASK_ID, start, panel,
    actions() {
      const stage = ctx.stage();
      if (stage === 'fb-find') return [team().carrier, ...team().mates].map((id) => `fb-player-${id}`);
      if (stage === 'fb-lanes') return [...R.FB_LANES.map((lane) => `fb-lane-${lane.id}`), ...unplaced().map((id) => `fb-player-${id}`)];
      if (stage === 'fb-drive') return ['fb-advance', 'fb-shot', ...team().mates.map((id) => `fb-player-${id}`)];
      if (stage === 'fb-finish') return ['fb-finish'];
      return stage === 'complete' ? ['fb-next'] : [];
    },
    apply(action) {
      if (action.startsWith('fb-player-')) tapPlayer(action.slice('fb-player-'.length));
      else if (action.startsWith('fb-lane-')) chooseLane(action.slice('fb-lane-'.length));
      else if (action === 'fb-advance') void advance();
      else if (action === 'fb-shot') void shoot();
      else if (action === 'fb-finish') void finish();
      else if (action === 'fb-next') $('fb-next').click();
    },
    // The next right action, for qa/smoke.mjs.
    right() {
      const stage = ctx.stage();
      if (stage === 'fb-find') return `fb-player-${R.fbFindSetup(shape()).free}`;
      if (stage === 'fb-lanes') return `fb-lane-${R.FB_LANES.find((lane) => !Object.values(lanes).includes(lane.id)).id}`;
      if (stage === 'fb-drive') return at < R.FB_CARRIER_X.length - 1 ? 'fb-advance' : `fb-player-${R.fbDrive(shape(), lanes, at).free}`;
      return stage === 'fb-finish' ? 'fb-finish' : 'fb-next';
    },
    info: () => hall?.info(),
    snapshot: () => ({ lanes: { ...lanes }, at, receiver, rival: stolen }),
    restore(saved) {
      const ids = ['player-1', 'player-2', 'player-4'];
      lanes = Object.fromEntries(Object.entries(saved?.lanes || {}).filter(([id, lane]) => ids.includes(id) && R.FB_LANES.some((l) => l.id === lane)));
      at = Number.isSafeInteger(saved?.at) && saved.at >= 0 && saved.at < R.FB_CARRIER_X.length ? saved.at : 0;
      receiver = ids.includes(saved?.receiver) ? saved.receiver : null;
      stolen = Number.isSafeInteger(saved?.rival) && saved.rival >= 0 && saved.rival < 100 ? saved.rival : 0;
      chosen = null; busy = false;
      if (new Set(Object.values(lanes)).size < Object.keys(lanes).length) lanes = {};
      if (ctx.stage() === 'fb-running') ctx.setStage(receiver ? 'fb-finish' : Object.keys(lanes).length === 3 ? 'fb-drive' : 'fb-lanes');
      if (['fb-drive', 'fb-finish', 'complete'].includes(ctx.stage()) && Object.keys(lanes).length < 3) ctx.setStage('fb-find');
      if (ctx.stage() === 'fb-finish' && !receiver) ctx.setStage('fb-drive');
      open();
      ctx.refresh();
      draw(true);
      if (ctx.stage() === 'complete') cheerText('');
      else say({ 'fb-find': intro(), 'fb-lanes': laneText(), 'fb-drive': 'Devam: topu sür, boştaki arkadaşını bul.', 'fb-finish': 'Turnikeyi at!' }[ctx.stage()] ?? intro());
    },
  };
  return api;
}
