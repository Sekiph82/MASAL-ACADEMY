// Baş Editör — görünüm. Kurallar rules.js'te; burada yalnız çizim, dokunuş, ses ve köprü var.
import * as ERA from './era-graphics.js';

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
for (const it of Object.values(C.ITEMS)) new Image().src = `assets/${it.photo}.webp`;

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
  ERA.configureCanvas2D(fx, g, vw, vh, { quality: 'HIGH', reducedMotion: reduced.matches });
}

// ------------------------------------------------------------ dizgi kalıbı (harfler ve aralar)
let built = '', boxes = [], geo = { x: [], pitch: 80 };
function layoutType(S) {
  const { letters } = C.split(R.item(S).good), n = letters.length;
  const inner = W - 24 - 40, pitch = Math.min(96, inner / (n + 2)), space = pitch * 0.62;
  const total = n * pitch + S.spaces.length * space;
  let x = (W - 34 - total) / 2;
  geo = { x: [], pitch, space };
  for (let i = 0; i < n; i++) { if (S.spaces.includes(i)) x += space; geo.x.push(x); x += pitch; }
  const key = `${S.i}:${S.queue[S.i].key}:${S.queue.length}`;
  if (built !== key || tiles.childElementCount !== n) {
    built = key;
    tiles.replaceChildren(...letters.map((ch) => { const d = document.createElement('div'); d.className = 'tile'; const s = document.createElement('span'); s.textContent = ch; d.append(s); return d; }));
    gaps.replaceChildren(...letters.slice(1).map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gap'; b.dataset.gaAction = `gap-${i + 1}`; return b; }));
    for (const el of [...tiles.children, ...gaps.children]) el.style.transition = 'none';
    place_();
    void tiles.offsetWidth;
    for (const el of [...tiles.children, ...gaps.children]) el.style.transition = '';
  } else place_();
  function place_() {
    [...tiles.children].forEach((d, i) => { d.style.left = `${geo.x[i]}px`; d.style.width = `${pitch - 5}px`; d.firstChild.style.fontSize = `${Math.round(pitch * 0.66)}px`; });
    const cue = S.queue[S.i].guided && S.stage === 'work' && S.wrong === 0 && R.diff(S).includes(R.item(S).daAt);
    [...gaps.children].forEach((b, i) => {
      const k = i + 1, open = S.spaces.includes(k);
      const mid = (geo.x[k - 1] + pitch - 5 + geo.x[k]) / 2, w = open ? pitch * 0.62 + pitch * 0.38 : pitch - 2;
      b.style.left = `${mid - w / 2}px`; b.style.width = `${w}px`;
      b.classList.toggle('open', open); b.classList.toggle('cue', cue && k === R.item(S).daAt);
      b.disabled = S.stage !== 'work';
      // İlk yönlendirme: rehberli haberde oktaki boşluk.
      if (cue && k === R.item(S).daAt) b.dataset.gaPrompt = b.dataset.gaAction; else delete b.dataset.gaPrompt;
      // Parmak izi: yalnız rehberli haberde, dokunulacak aranın altında.
      let mark = b.firstChild;
      if (cue && k === R.item(S).daAt) { if (!mark) { mark = document.createElement('span'); mark.className = 'finger'; mark.dataset.gaFirstCue = b.dataset.gaAction; b.append(mark); } } else mark?.remove();
      b.setAttribute('aria-label', t(open ? 'ui.gapJoin' : 'ui.gapCut', { a: letters[k - 1], b: letters[k] }));
    });
  }
  boxes = letters.slice(1).map((_, i) => (geo.x[i] + pitch - 5 + geo.x[i + 1]) / 2);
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
  if (painted) { g.clearRect(0, 0, innerWidth, innerHeight); painted = false; }
  for (let i = trail.length - 1; i >= 0; i--) if (now - trail[i].at > 160) trail.splice(i, 1);
  painted = trail.length > 0 || sparks.length > 0;
  g.lineCap = 'round';
  for (let i = 1; i < trail.length; i++) { g.strokeStyle = `rgba(255,236,170,${i / trail.length})`; g.lineWidth = 9 * i / trail.length; g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke(); }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.t += dt; if (s.t > 0.5) { sparks.splice(i, 1); continue; }
    s.vy += 600 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    g.fillStyle = s.color; g.globalAlpha = 1 - s.t / 0.5; g.beginPath(); g.arc(s.x, s.y, 4 * scale + 1, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  requestAnimationFrame(loop);
}

// ------------------------------------------------------------ çizim
let lastAction = null, shownStage = '';
const setSrc = (el, src) => { if (el.getAttribute('src') !== src) el.setAttribute('src', src); };
function render() {
  const S = K.S, it = R.item(S), over = S.stage === 'done', mis = S.stage === 'misprint', printed = S.stage === 'printed';
  layoutType(S);
  const hello = childName ? ` ${childName}` : '';
  const vars = { name: hello, say: S.fb.key === 'hint.2' ? it.clue : it.ok, means: it.otherMeans, da: it.da };
  $('feedback').textContent = t(S.fb.key, vars);
  $('bubble').dataset.tone = S.fb.tone;
  if (lastAction) $('feedback').dataset.gaConfirmed = lastAction; else delete $('feedback').dataset.gaConfirmed;
  const pose = over || printed ? 'cheer' : mis ? 'puzzled' : S.fb.tone === 'hint' || S.queue[S.i].guided ? 'point' : 'idle';
  setSrc($('badger'), `assets/kursun-${pose}.webp`);

  const da = mis && (S.errors.E_DA_AYRI || S.errors.E_DA_BITISIK) && R.diff(S).length === 1 && R.diff(S)[0] === it.daAt;
  const page = $('page');
  if (shownStage !== `${S.i}${S.stage}`) {
    page.classList.remove('pressing');
    if (mis || printed) { void page.offsetWidth; page.classList.add('pressing'); }
    shownStage = `${S.i}${S.stage}`;
  }
  page.dataset.stage = S.stage; page.dataset.wrong = da ? 'da' : '';
  setSrc($('pic'), `assets/${it.photo}.webp`);
  setSrc($('alt'), `assets/${it.otherPhoto}.webp`);
  $('proof').hidden = !da; if (da) setSrc($('proof'), `assets/${it.photo}.webp`);
  $('tag').textContent = t(da ? 'ui.readers' : 'ui.photo');
  $('stamp').hidden = !(mis || printed);
  $('stamp').textContent = printed ? t('ui.stampOk') : mis ? t(da ? 'ui.stampDa' : 'ui.stampType') : '';
  const cap = $('caption-line');
  cap.classList.toggle('blank', !(mis || printed));
  cap.textContent = mis || printed ? R.text(S) : t('ui.blank');

  const legal = new Set(K.api.legalActions().map((a) => a.id));
  $('hint').disabled = !legal.has('hint');
  const go = $('go'), act = legal.has('fix') ? 'fix' : legal.has('next') ? 'next' : 'press';
  go.dataset.gaAction = act; go.textContent = t(`ui.${act}`); go.hidden = over;
  go.classList.toggle('cue-btn', S.queue[S.i].guided && S.wrong === 0 && S.stage === 'work' && !R.diff(S).length);
  // İlk eylemden sonraki yönlendirme.
  if (S.queue[S.i].guided && S.stage === 'work' && !R.diff(S).length) go.dataset.gaPrompt = 'press'; else delete go.dataset.gaPrompt;

  $('dots').replaceChildren(...S.queue.map((_, i) => { const li = document.createElement('li'); li.className = i < S.i || (i === S.i && (printed || over)) ? 'done' : i === S.i ? 'now' : ''; return li; }));
  $('end').hidden = !over;
  for (const id of ['left', 'right', 'page', 'tray']) $(id).style.visibility = over ? 'hidden' : '';
  if (over) {
    $('endTitle').textContent = t('ending.won', { name: hello });
    $('endSum').textContent = t('ending.sum', { total: S.total.total, clean: S.total.independent });
    // Basılan sayfa: her altyazı kendi fotoğrafıyla.
    const made = S.made.slice(-12);
    $('made').style.setProperty('--cols', made.length > 6 ? 4 : made.length > 4 ? 3 : 2);
    $('made').replaceChildren(...made.map((s) => {
      const li = document.createElement('li'), im = document.createElement('img'), sp = document.createElement('span');
      im.src = `assets/${Object.values(C.ITEMS).find((x) => x.good === s).photo}.webp`; im.alt = ''; sp.textContent = s; li.append(im, sp); return li;
    }));
  }
}

// ------------------------------------------------------------ köprü ve kayıt
const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
let saveTimer = null;
function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const snap = R.migrate(p.savedSnapshot);
  if (snap) { built = ''; K.api.restore(snap); }
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

// ------------------------------------------------------------ eylem
function onStep(action) {
  const S = K.S; lastAction = action.id;
  const [verb, raw] = action.id.split('-');
  if (verb === 'gap') {
    const k = Number(raw), cut = S.spaces.includes(k);
    render();
    burst((geo.x[k - 1] + geo.pitch + geo.x[k]) / 2 + 12, 700, cut ? '#fff2b0' : '#8ff0e2');
    play(cut ? 'cut' : 'join');
  } else if (action.id === 'press') {
    play('press');
    setTimeout(() => play(S.stage === 'misprint' ? 'try-again' : 'correct'), 700);
  } else if (action.id === 'hint') play('hint');
  if ((S.events || []).some((e) => e.type === 'level_completed')) setTimeout(() => play('level-complete'), 1500);
  relay(S.events);
  if (S.stage === 'done' && action.id === 'next') bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length });
  save();
}
let swiped = false, from = null;
document.addEventListener('click', (e) => {
  if (swiped) { swiped = false; return; }
  if (e.target.closest('[data-ga-restart]')) { built = ''; shownStage = ''; K.api.reset(Number(params.get('seed')) || 1); save(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) K.api.step(b.dataset.gaAction);
});
// Parmakla: aşağı çekiş ayırır (bıçak gibi), yana çekiş boşluğun iki yanını birleştirir. Kıl payı ıskalama sayılmaz.
addEventListener('pointerdown', (e) => { swiped = false; from = e.target.closest('#tray') ? { x: e.clientX, y: e.clientY } : null; if (from) trail.push({ ...from, at: performance.now() }); });
addEventListener('pointermove', (e) => { if (from) trail.push({ x: e.clientX, y: e.clientY, at: performance.now() }); });
addEventListener('pointercancel', () => { from = null; });
addEventListener('pointerup', (e) => {
  if (!from) return;
  const a = from, b = { x: e.clientX, y: e.clientY }; from = null;
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.hypot(dx, dy) < 30 || K.S.stage !== 'work') return;
  swiped = true; setTimeout(() => { swiped = false; }, 0);
  const wx = (px) => (px - ox) / scale - 12;
  let k = 0;
  if (Math.abs(dy) > Math.abs(dx)) {
    const x = wx((a.x + b.x) / 2);
    boxes.forEach((m, i) => { if (!K.S.spaces.includes(i + 1) && Math.abs(m - x) < geo.pitch / 2 && (!k || Math.abs(m - x) < Math.abs(boxes[k - 1] - x))) k = i + 1; });
  } else {
    const lo = Math.min(wx(a.x), wx(b.x)), hi = Math.max(wx(a.x), wx(b.x));
    const hit = K.S.spaces.filter((s) => boxes[s - 1] > lo && boxes[s - 1] < hi);
    if (hit.length === 1) k = hit[0];
  }
  if (k) K.api.step(`gap-${k}`);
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
window.__BE__ = { resetFrames: () => { frames.length = 0; }, frames: () => ERA.summarizeFrameTimes(frames) };
window.__GA__ = K.api;
K.api.reset(Number(params.get('seed')) || 1);
addEventListener('resize', () => { resize(); render(); });
resize(); render();
await document.fonts.load('600 40px BE', 'ığş'); render();
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
document.documentElement.dataset.ready = '1';
requestAnimationFrame(loop);
