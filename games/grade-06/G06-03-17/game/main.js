// Baş Editör — görünüm. Kurallar rules.js'te; burada yalnız çizim, dokunuş, ses ve köprü var.
import * as ERA from './era-graphics.js';
import { drawDesk, drawPage, pageArt } from './views.js';
import { createSky } from './kesme-view.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, C = window.BE_CONTENT;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (id) => document.getElementById(id);
const world = $('world'), tiles = $('tiles'), gaps = $('gaps'), fx = $('fx'), g = fx.getContext('2d');
const H = 800;
let W = 1280, scale = 1, ox = 0, oy = 0, childName = '';

for (const n of ['idle', 'cheer', 'puzzled', 'point']) new Image().src = `assets/kursun-${n}.webp`;
for (const it of C.LEVELS[0].items) new Image().src = `assets/${it.photo}.webp`;

// ------------------------------------------------------------ ses
let muted = params.has('mute'), audio = null;
fetch('assets/audio/audio-manifest.json').then((r) => r.json()).then((manifest) => {
  audio = window.MasalAudio.create({ base: 'assets/audio/', manifest, muted, captionEl: $('sound-caption') });
}).catch(() => {});
const play = (n) => audio?.play(n);
const muteBtn = $('mute');
const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); };
muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
syncMute();

// ------------------------------------------------------------ yerleşim
const place = (el, x, w) => { el.style.left = `${x}px`; el.style.width = `${w}px`; };
function resize() {
  const vw = innerWidth, vh = innerHeight;
  W = Math.round(Math.min(1900, Math.max(1150, H * vw / vh)));
  scale = Math.min(vw / W, vh / H); ox = (vw - W * scale) / 2; oy = (vh - H * scale) / 2;
  world.style.width = `${W}px`; world.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
  const pageW = Math.min(W - 2 * 270 - 48, 720), side = Math.min(390, (W - pageW - 48) / 2);
  const gutter = (W - pageW - 2 * side) / 4;
  place($('left'), gutter, side); place($('page'), (W - pageW) / 2, pageW); place($('right'), W - side - gutter, side);
  // Masa (diğer işler) iki sütunun arasını doldurur.
  const deskW = Math.min(940, W - 2 * (side + gutter) - 16);
  place($('desk'), (W - deskW) / 2, deskW);
  ERA.configureCanvas2D(fx, g, vw, vh, { quality: 'HIGH', reducedMotion: reduced.matches });
}

// ------------------------------------------------------------ dizgi kalıbı (harfler ve aralar)
let built = '', boxes = [], geo = { x: [], pitch: 80 };
const spacesOf = (S) => S.val.map((v, i) => (v ? i + 1 : 0)).filter(Boolean);
const gapId = (S, k) => `s-${k - 1}-${1 - S.val[k - 1]}`;
function layoutType(S) {
  const it = R.item(S), letters = it.line.filter((p) => typeof p === 'string'), n = letters.length, spaces = spacesOf(S);
  const inner = W - 24 - 40, pitch = Math.min(96, inner / (n + 2)), space = pitch * 0.62;
  const total = n * pitch + spaces.length * space;
  let x = (W - 34 - total) / 2;
  geo = { x: [], pitch, space };
  for (let i = 0; i < n; i++) { if (spaces.includes(i)) x += space; geo.x.push(x); x += pitch; }
  const key = `${S.i}:${it.k}:${S.queue.length}`;
  if (built !== key || tiles.childElementCount !== n) {
    built = key;
    tiles.replaceChildren(...letters.map((ch) => { const d = document.createElement('div'); d.className = 'tile'; const s = document.createElement('span'); s.textContent = ch; d.append(s); return d; }));
    gaps.replaceChildren(...letters.slice(1).map(() => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gap'; return b; }));
    for (const el of [...tiles.children, ...gaps.children]) el.style.transition = 'none';
    place_();
    void tiles.offsetWidth;
    for (const el of [...tiles.children, ...gaps.children]) el.style.transition = '';
  } else place_();
  function place_() {
    [...tiles.children].forEach((d, i) => { d.style.left = `${geo.x[i]}px`; d.style.width = `${pitch - 5}px`; d.firstChild.style.fontSize = `${Math.round(pitch * 0.66)}px`; });
    const cue = S.queue[S.i].guided && S.stage === 'work' && S.wrong === 0;
    [...gaps.children].forEach((b, i) => {
      const k = i + 1, open = spaces.includes(k);
      const mid = (geo.x[k - 1] + pitch - 5 + geo.x[k]) / 2, w = open ? pitch : pitch - 2;
      b.style.left = `${mid - w / 2}px`; b.style.width = `${w}px`;
      b.dataset.gaAction = gapId(S, k); b.dataset.gap = k;
      b.classList.toggle('open', open);
      b.disabled = S.stage !== 'work';
      mark(b, cue && R.goodActions(S).has(b.dataset.gaAction));
      b.setAttribute('aria-label', t(open ? 'ui.gapJoin' : 'ui.gapCut', { a: letters[k - 1], b: letters[k] }));
    });
  }
  boxes = letters.slice(1).map((_, i) => (geo.x[i] + pitch - 5 + geo.x[i + 1]) / 2);
}
/** İlk yönlendirme: rehberli işte sıradaki doğru denetim parlar, parmak izi altına konur. */
function mark(b, on) {
  b.classList.toggle('cue', on);
  if (on) b.dataset.gaPrompt = b.dataset.gaAction; else delete b.dataset.gaPrompt;
  let f = b.querySelector(':scope > .finger');
  if (on) { if (!f) { f = document.createElement('span'); f.className = 'finger'; b.append(f); } f.dataset.gaFirstCue = b.dataset.gaAction; } else f?.remove();
}

// ------------------------------------------------------------ kıvılcım ve parmak izi (tuvalde)
const sparks = [], trail = [];
function burst(wx, wy, color) {
  if (reduced.matches) return;
  for (let i = 0; i < 16; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260; sparks.push({ x: ox + wx * scale, y: oy + wy * scale, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, color }); }
}
const frames = [];
let painted = false;
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); if (now > last) frames.push(now - last); if (frames.length > 600) frames.shift(); last = now;
  air.tick(dt);
  if (painted) { g.clearRect(0, 0, innerWidth, innerHeight); painted = false; }
  for (let i = trail.length - 1; i >= 0; i--) if (now - trail[i].at > 220) trail.splice(i, 1);
  painted = trail.length > 0 || sparks.length > 0;
  g.lineCap = 'round';
  // Parmak izi: dışta sıcak ışıma, içte beyaz bıçak ağzı.
  for (const [width, rgb, alpha] of [[24, '255,180,60', 0.35], [12, '255,236,170', 0.9], [4, '255,255,255', 1]]) {
    for (let i = 1; i < trail.length; i++) { const f = i / trail.length; g.strokeStyle = `rgba(${rgb},${f * alpha})`; g.lineWidth = width * f; g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke(); }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.t += dt; if (s.t > 0.5) { sparks.splice(i, 1); continue; }
    s.vy += 600 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    g.fillStyle = s.color; g.globalAlpha = 1 - s.t / 0.5; g.beginPath(); g.arc(s.x, s.y, 4 * scale + 1, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  requestAnimationFrame(loop);
}

// ------------------------------------------------------------ kesme işleri
const toWorld = (x, y) => ({ x: (x - ox) / scale, y: (y - oy) / scale });
const air = createSky({ sky: $('sky'), R, C, t, play, reduced, toWorld, onCut: (i, k) => K.api.step(`cut-${i}-${k}`) });
const calmBtn = $('calm');
const syncCalm = () => { calmBtn.setAttribute('aria-pressed', String(air.calm)); calmBtn.textContent = t(air.calm ? 'ui.calmOn' : 'ui.calmOff'); };
calmBtn.addEventListener('click', () => { air.setCalm(!air.calm); syncCalm(); });
syncCalm();

// ------------------------------------------------------------ çizim
let lastAction = null, shownStage = '', openPage = -1;
const setSrc = (el, src) => { if (el.getAttribute('src') !== src) el.setAttribute('src', src); };
const show = (id, on) => { $(id).hidden = !on; };
function feedbackText(S, level, it) {
  const k = S.fb.key;
  if (k === 'fb.ok' || k === 'hint.2') return t(k, { say: it.ok });
  if (k === 'hint.1') return t(k, { say: level.ask });
  if (k === 'fb.guided') return level.guided ? t('fb.first', { name: childName ? ` ${childName}` : '' }) : t(level.view === 'slice' ? 'fb.kesShow' : level.n <= 3 ? 'fb.guidedShow' : 'fb.guided', { ask: level.ask });
  if (level.view === 'slice' && (k === 'fb.work' || k === 'fb.again')) return t('fb.kesWork');
  return t(k, { means: it.means, name: childName ? ` ${childName}` : '' });
}
function render() {
  const S = K.S, level = R.level(S), it = R.item(S);
  const over = S.stage === 'done', mis = S.stage === 'misprint', printed = S.stage === 'printed', paged = S.stage === 'page';
  const tray = level.view === 'tray' && !over && !paged;
  const slicing = level.view === 'slice' && !over && !paged;
  const hello = childName ? ` ${childName}` : '';
  show('page', tray); show('tray', tray); show('desk', !tray && !slicing && !over); show('end', over);
  if (!tray) { tiles.replaceChildren(); gaps.replaceChildren(); built = ''; } else $('desk').replaceChildren();
  for (const id of ['left', 'right']) $(id).style.visibility = over ? 'hidden' : '';
  $('house').dataset.layout = tray ? 'tray' : slicing ? 'slice' : 'desk';
  show('sky', slicing); show('calm', slicing);
  setSrc($('backdrop'), `assets/${slicing ? 'k-bg' : 'bg'}.webp`);
  // Kesme işinde pres yoktur; “sıradaki” düğmesi sonuç kâğıdının altına taşınır.
  const home = slicing ? $('kescard') : $('right');
  if ($('go').parentElement !== home) home.append($('go'));
  $('subtitle').textContent = t('subtitle', { page: level.page, n: S.li + 1, all: C.LEVELS.length });
  $('order').textContent = level.order;

  $('feedback').textContent = feedbackText(S, level, it);
  $('bubble').dataset.tone = S.fb.tone;
  if (lastAction) $('feedback').dataset.gaConfirmed = lastAction; else delete $('feedback').dataset.gaConfirmed;
  const pose = over || printed || paged ? 'cheer' : mis ? 'puzzled' : S.fb.tone === 'hint' || S.queue[S.i].guided ? 'point' : 'idle';
  setSrc($('badger'), slicing && S.stage === 'work' ? 'assets/k-throw.webp' : `assets/kursun-${pose}.webp`);

  const legal = new Set(K.api.legalActions().map((a) => a.id));
  $('hint').disabled = !legal.has('hint');
  const go = $('go'), act = ['fix', 'next', 'turn'].find((a) => legal.has(a)) || 'go';
  go.dataset.gaAction = act; go.textContent = t(`ui.${act}`); go.hidden = over || (slicing && S.stage === 'work'); go.disabled = !legal.has(act);
  mark(go, S.queue[S.i].guided && S.wrong === 0 && S.stage === 'work' && R.goodActions(S).has('go'));

  if (tray) {
    layoutType(S);
    const da = mis && (S.fb.key === 'fb.E_DA_AYRI' || S.fb.key === 'fb.E_DA_BITISIK');
    const page = $('page');
    if (shownStage !== `${S.li}.${S.i}${S.stage}`) { page.classList.remove('pressing'); if (mis || printed) { void page.offsetWidth; page.classList.add('pressing'); } }
    page.dataset.stage = S.stage; page.dataset.wrong = da ? 'da' : '';
    setSrc($('pic'), `assets/${it.photo}.webp`);
    setSrc($('alt'), `assets/${it.other}.webp`);
    $('proof').hidden = !da; if (da) setSrc($('proof'), `assets/${it.photo}.webp`);
    $('tag').textContent = da ? t('ui.readers') : it.note;
    $('stamp').hidden = !(mis || printed);
    $('stamp').textContent = printed ? t('ui.stampOk') : mis ? t(da ? 'ui.stampDa' : 'ui.stampType') : '';
    const cap = $('caption-line');
    cap.classList.toggle('blank', !(mis || printed));
    cap.textContent = mis || printed ? R.text(S) : t('ui.blank');
  } else if (slicing) { $('desk').replaceChildren(); air.sync(S); }
  else if (paged) drawPage($('desk'), S, S.li, { C, R, t });
  else if (!over) {
    drawDesk($('desk'), S, { C, R, t, legal });
    const cue = S.queue[S.i].guided && S.wrong === 0 && S.stage === 'work';
    const good = cue ? R.goodActions(S) : new Set();
    let first = true;
    for (const b of $('desk').querySelectorAll('[data-ga-action]')) { const on = first && good.has(b.dataset.gaAction) && !b.disabled; if (on) first = false; mark(b, on); }
  }
  shownStage = `${S.li}.${S.i}${S.stage}`;

  $('dots').replaceChildren(...S.queue.map((_, i) => { const li = document.createElement('li'); li.className = i < S.i || (i === S.i && !['work', 'misprint'].includes(S.stage)) ? 'done' : i === S.i ? 'now' : ''; return li; }));
  if (over) drawEnd(S, hello);
}
/** Bütün gazete: yirmi sayfanın küçük hâli; dokununca sayfa açılır. */
function drawEnd(S, hello) {
  $('endTitle').textContent = t('ending.won', { name: hello });
  $('endSum').textContent = t('ending.sum', { total: S.total.total, clean: S.total.independent });
  $('made').replaceChildren(...S.pages.map((p) => {
    const li = p.li;
    const el = document.createElement('li'), b = document.createElement('button'), im = document.createElement('img'), sp = document.createElement('span');
    b.type = 'button'; b.dataset.open = li; im.src = `assets/${pageArt(C, R, p, li)}.webp`; im.alt = ''; sp.textContent = `${li + 1}. ${C.LEVELS[li].title}`;
    b.append(im, sp); el.append(b); return el;
  }));
  show('reader', openPage >= 0);
  if (openPage >= 0) drawPage($('reader-page'), S, openPage, { C, R, t });
}

// ------------------------------------------------------------ köprü ve kayıt
const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
let saveTimer = null;
function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const snap = R.migrate(p.savedSnapshot);
  if (snap) { built = ''; openPage = -1; air.reset(); K.api.restore(snap); }
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

// ------------------------------------------------------------ eylem
function onStep(action) {
  const S = K.S; lastAction = action.id;
  if (action.type === 'cut') { /* sesi ve görüntüsü gökyüzünde */ } else if (action.type === 'set' && R.level(S).view === 'tray') {
    const k = Number(action.id.split('-')[1]) + 1, cut = S.val[k - 1] === 1;
    render();
    burst((geo.x[k - 1] + geo.pitch + geo.x[k]) / 2 + 12, 700, cut ? '#fff2b0' : '#8ff0e2');
    play(cut ? 'cut' : 'join');
  } else if (action.type === 'set') play('join');
  else if (action.type === 'add' || action.type === 'back') play('cut');
  else if (action.id === 'go') {
    play('press');
    setTimeout(() => play(S.stage === 'misprint' ? 'try-again' : 'correct'), 700);
  } else if (action.id === 'hint') play('hint');
  if ((S.events || []).some((e) => e.type === 'level_completed')) setTimeout(() => play('level-complete'), 1500);
  relay(S.events);
  if (action.type === 'cut' && S.stage === 'printed') setTimeout(() => play('press'), 500);
  if (S.stage === 'done' && action.id === 'turn') bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length });
  save();
}
let swiped = false, from = null, drag = null;
document.addEventListener('click', (e) => {
  if (swiped) { swiped = false; return; }
  if (e.target.closest('[data-ga-restart]')) { built = ''; shownStage = ''; openPage = -1; air.reset(); K.api.reset(Number(params.get('seed')) || 1); save(); return; }
  const o = e.target.closest('[data-open], [data-close]');
  if (o) { openPage = o.dataset.open === undefined ? -1 : Number(o.dataset.open); render(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) K.api.step(b.dataset.gaAction);
});
// Sürükleyip bırakma: taşınan parça, aynı kümedeki yuvanın üstünde bırakılırsa yuvaya dokunulmuş sayılır (dokunmak da yeter).
addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-drag]');
  drag = el ? { el, x: e.clientX, y: e.clientY, moved: false } : null;
});
addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 12) return;
  drag.moved = true; drag.el.classList.add('dragging'); drag.el.style.translate = `${dx / scale}px ${dy / scale}px`;
});
const endDrag = (e) => {
  const d = drag; drag = null;
  if (!d) return;
  d.el.style.translate = ''; d.el.classList.remove('dragging');
  if (!d.moved || e.type === 'pointercancel') return;
  swiped = true; setTimeout(() => { swiped = false; }, 0);
  const zone = document.elementsFromPoint(e.clientX, e.clientY).find((z) => z.dataset?.zone === d.el.dataset.drag);
  if (zone && !zone.disabled) K.api.step(zone.dataset.gaAction);
};
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);
// Parmakla: aşağı çekiş ayırır (bıçak gibi), yana çekiş boşluğun iki yanını birleştirir. Kıl payı ıskalama sayılmaz.
addEventListener('pointerdown', (e) => { swiped = false; from = e.target.closest('#tray, #sky') ? { x: e.clientX, y: e.clientY } : null; if (from) trail.push({ ...from, at: performance.now() }); });
addEventListener('pointermove', (e) => { if (from) trail.push({ x: e.clientX, y: e.clientY, at: performance.now() }); });
addEventListener('pointercancel', () => { from = null; });
addEventListener('pointerup', (e) => {
  if (!from) return;
  const a = from, b = { x: e.clientX, y: e.clientY }; from = null;
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.hypot(dx, dy) < 30 || K.S.stage !== 'work' || R.level(K.S).view !== 'tray') return;
  const spaces = spacesOf(K.S);
  swiped = true; setTimeout(() => { swiped = false; }, 0);
  const wx = (px) => (px - ox) / scale - 12;
  let k = 0;
  if (Math.abs(dy) > Math.abs(dx)) {
    const x = wx((a.x + b.x) / 2);
    boxes.forEach((m, i) => { if (!spaces.includes(i + 1) && Math.abs(m - x) < geo.pitch / 2 && (!k || Math.abs(m - x) < Math.abs(boxes[k - 1] - x))) k = i + 1; });
  } else {
    const lo = Math.min(wx(a.x), wx(b.x)), hi = Math.max(wx(a.x), wx(b.x));
    const hit = spaces.filter((s) => boxes[s - 1] > lo && boxes[s - 1] < hi);
    if (hit.length === 1) k = hit[0];
  }
  if (k) K.api.step(gapId(K.S, k));
});

// ------------------------------------------------------------ döngü
let queued = false;
const schedule = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
K.on((ev, action) => {
  if (ev === 'step') onStep(action); else { lastAction = null; built = ''; shownStage = ''; }
  schedule();
});
K.api.structureWitness = () => {
  const seed = K.S.seed; const Hk = window.GAKernel(R); Hk.api.reset(seed);
  return { version: 1, fill: 'G06-03-17', routes: [{ seed, actions: R.solve(Hk.S) }] };
};
window.__BE__ = { strips: () => air.strips().map((s) => { const sky = $('sky'), at = (x, y) => ({ x: ox + (sky.offsetLeft + x) * scale, y: oy + (sky.offsetTop + y) * scale }); return { ...s, ...at(s.x, s.y), center: at(s.cx, s.cy), px: s.width * scale }; }), resetFrames: () => { frames.length = 0; }, frames: () => ERA.summarizeFrameTimes(frames) };
window.__GA__ = K.api;
K.api.reset(Number(params.get('seed')) || 1);
addEventListener('resize', () => { resize(); render(); });
resize(); render();
await document.fonts.load('600 40px BE', 'ığş'); render();
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
document.documentElement.dataset.ready = '1';
requestAnimationFrame(loop);
