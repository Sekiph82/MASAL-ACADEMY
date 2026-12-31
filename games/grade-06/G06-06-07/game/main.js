// İyilik Şehri — görünüm. Kurallar rules.js'te, metin ve durumlar content.js'te; burada çizim, dokunuş, ses ve köprü var.
// Arabadaki nesneyi alıp yürüyerek komşuya götürme düzeni mintdotgg/mint-playground “boulder-cove” (MIT) örneğinden
// uyarlandı; lisans metni game/licenses/ içinde.
import * as ERA from './era-graphics.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, C = window.IS_CONTENT;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let childName = '', lastAction = null;

const ICON = {
  look: '<svg viewBox="0 0 24 24" fill="none" stroke="#2f635e" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>',
  'i-kucak': '<svg viewBox="0 0 64 64" fill="#e9a06a" stroke="#6b3d0c" stroke-width="3" stroke-linejoin="round"><path d="M6 34c6 2 10 10 18 12h14c6 0 6-7 0-7H28c8-2 24-6 28-2 4 6-12 20-22 21H20L6 52z"/><circle cx="32" cy="20" r="11" fill="#b9bfc6"/><path d="m23 14-1-10 8 5M41 14l1-10-8 5" fill="#b9bfc6"/></svg>',
  'i-cagir': '<svg viewBox="0 0 64 64" fill="#f3c04b" stroke="#6b3d0c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M10 24h12l22-14v44L22 40H10z"/><path d="M50 22q8 10 0 20M56 14q14 18 0 36" fill="none"/></svg>',
  'i-bekle': '<svg viewBox="0 0 64 64" fill="#8fc4bd" stroke="#2f635e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M16 8v28h30v10H16M16 36v22M46 46v12"/><path d="M26 20c6-8 20-6 22 4-6 8-18 8-22-4z" fill="#fdf3dd"/></svg>',
};
const artHTML = (a) => ICON[a] || `<img src="assets/${a}.webp" alt="">`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ------------------------------------------------------------ ses (tek başına anlam taşımaz)
let muted = params.has('mute'), audio = null;
fetch('assets/audio/audio-manifest.json').then((r) => r.json()).then((manifest) => {
  audio = window.MasalAudio.create({ base: 'assets/audio/', manifest, muted, captionEl: $('sound-caption') });
}).catch(() => {});
const play = (n) => audio?.play(n);
const syncMute = () => { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); };
$('mute').addEventListener('click', () => { muted = !muted; syncMute(); });
syncMute();

// ------------------------------------------------------------ yerleşim: resim sahneyi kaplar, alta yaslanır
const AR = 1536 / 1024;
function resize() {
  const st = $('stage'), W = st.clientWidth, H = st.clientHeight;
  const w = Math.max(W, H * AR), h = w / AR;
  // Alttaki boş zeminin bir kısmı kesilir; böylece basık ekranda üstteki yüzler görünür kalır.
  Object.assign($('world').style, { width: `${w}px`, height: `${h}px`, left: `${(W - w) / 2}px`, top: `${Math.min(0, Math.max(H - h, H - h * 0.96))}px` });
  place();
}
const at = (el, x, y, hPct) => { el.style.left = `${x}%`; el.style.top = `${y}%`; if (hPct) el.style.height = `${hPct}%`; };
/** Etiketler sahnenin dışına ve konuşma balonunun altına taşmasın, birbirini örtmesin. */
function place() {
  const stage = $('stage').getBoundingClientRect(), top = $('say').getBoundingClientRect().bottom + 6;
  const floor = $('items').getBoundingClientRect().top - 40;
  const list = [...$('spots').children];
  for (const el of list) el.style.margin = '0';
  const done = [];
  for (const el of list.sort((a, b) => a.offsetTop - b.offsetTop)) {
    let r = el.getBoundingClientRect(), dx = 0, dy = 0;
    if (r.left < stage.left + 6) dx = stage.left + 6 - r.left;
    if (r.right > stage.right - 6) dx = stage.right - 6 - r.right;
    if (r.top < top) dy = top - r.top;
    if (r.bottom > floor) dy = floor - r.bottom;
    const box = () => ({ l: r.left + dx, r: r.right + dx, t: r.top + dy, b: r.bottom + dy });
    for (let n = 0; n < 6; n++) {
      const b = box(), hit = done.find((o) => b.l < o.r + 6 && b.r > o.l - 6 && b.t < o.b + 6 && b.b > o.t - 6);
      if (!hit) break;
      dy += hit.b + 8 - b.t;
      if (r.bottom + dy > floor) dy = hit.t - 8 - r.bottom;
    }
    done.push(box());
    el.style.marginLeft = `${dx}px`; el.style.marginTop = `${dy}px`;
  }
}

// ------------------------------------------------------------ çizim
const src = (el, a) => { const s = `assets/${a}.webp`; if (el.getAttribute('src') !== s) el.setAttribute('src', s); };
function button(cls, action, html, label) {
  const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls;
  b.dataset.gaAction = action; b.innerHTML = html; if (label) b.setAttribute('aria-label', label); return b;
}
let shownTask = '', arriving = 0, walking = 0;

function sayText(S) {
  const task = R.task(S), v = R.variant(S);
  if (S.stage === 'why') return [t('fb.why'), 'info'];
  if (S.stage === 'result') return arriving ? ['…', 'info'] : [S.result.text, S.result.ok ? 'ok' : 'warn'];
  if (S.stage === 'card') return [S.result.text, 'ok'];
  if (S.say?.from === 'hint') return [S.say.id, 'hint'];
  if (S.say?.from === 'look') return [R.noteText(v, S.say.id), 'info'];
  if (S.say?.from === 'ask') { const q = v.asks.find((a) => `a-${a.id}` === S.say.id); return [`${q.q.startsWith('Nermin') ? C.MENTOR : task.who.name}: “${q.a}”`, 'info']; }
  if (S.stage === 'hold') return [t('fb.hold', { item: task.items.find((i) => i.id === S.item).label }), 'info'];
  if (S.tries) return [t('fb.repeat'), 'hint'];
  if (S.k === 0) return [t('fb.hello', { name: childName ? ` ${childName}` : '', mentor: C.MENTOR, intro: task.intro }), 'info'];
  return [t('fb.intro', { intro: task.intro }), 'info'];
}

function render() {
  const S = K.S, over = S.stage === 'done', task = R.task(S), v = R.variant(S);
  const legal = new Set(K.api.legalActions().map((a) => a.id));
  const cue = !over && task.phase === 'guided' ? R.goodActions(S) : new Set();
  const key = `${S.k}.${S.vi}.${S.tries}`;
  if (key !== shownTask) { shownTask = key; $('player').style.transition = 'none'; at($('player'), task.home.x, task.home.y, 40); face(task.home.x, task.who.x); void $('player').offsetWidth; $('player').style.transition = ''; }
  src($('bg'), task.bg);
  $('where').textContent = `${task.place} · ${task.title}`;
  $('dots').replaceChildren(...C.TASKS.map((_, i) => { const li = document.createElement('li'); li.className = i < S.k || over || (i === S.k && S.stage === 'card') ? 'done' : i === S.k ? 'now' : ''; return li; }));
  const step = S.stage === 'explore' ? (legal.has(`take-${task.items[0].id}`) ? 'take' : 'look') : S.stage === 'hold' ? 'give' : over ? 'card' : S.stage;
  $('goal').textContent = t(`goal.${step}`);
  $('hint').textContent = t('ui.hint'); $('hint').disabled = !legal.has('hint'); $('hint').hidden = task.phase === 'guided';

  // sahne
  const solved = S.stage === 'card' || (S.stage === 'result' && !arriving && (S.result.ok || S.result.helped));
  const pose = S.stage === 'card' || (S.stage === 'result' && !arriving) ? S.result.pose : v.pose;
  src($('who'), pose); at($('who'), task.who.x, task.who.y, task.who.h);
  $('who').alt = task.who.name;
  $('mentor').hidden = !task.mentor;
  if (task.mentor) { src($('mentor'), solved ? 'nermin-selam' : 'nermin-bak'); at($('mentor'), task.mentor.x, task.mentor.y, task.mentor.h); }
  const ex = v.extra?.[0];
  $('extra').hidden = !ex; if (ex) { src($('extra'), ex.art); at($('extra'), solved && S.k === 2 ? task.who.x + 11 : ex.x, solved && S.k === 2 ? task.who.y : ex.y, ex.h); }
  const shown = S.stage === 'card' || (S.stage === 'result' && !arriving) ? S.result.shows || [] : null;
  $('props').replaceChildren(...(solved ? shown || [] : v.props || []).map((p) => { const i = document.createElement('img'); i.className = `prop${p.front ? ' front' : ''}`; i.src = `assets/${p.art}.webp`; i.alt = ''; at(i, p.x, p.y, p.h); return i; }));
  if (!walking) src($('kid'), solved ? 'kid-mutlu' : S.stage === 'result' && arriving ? 'kid-uzat' : 'kid-dur');
  const held = S.stage === 'hold' || S.stage === 'why' || (S.stage === 'result' && arriving) ? task.items.find((i) => i.id === S.item) : null;
  $('carry').innerHTML = held && held.id !== 'bekle' && held.id !== 'kucak' && held.id !== 'cagir' ? artHTML(held.art) : '';

  const spots = [];
  if (S.stage === 'explore') for (const s of v.spots) {
    const b = button(`spot${S.notes.includes(`s-${s.id}`) ? ' seen' : ''}`, `look-${s.id}`, `${ICON.look}<span>${esc(s.label)}</span>`, t('ui.look', { what: s.label }));
    at(b, s.x, s.y); spots.push(b);
  }
  if (S.stage === 'hold') for (const g of task.targets) { const b = button('target', `give-${g.id}`, `<span>${esc(g.label)}</span>`); at(b, g.x, g.y); spots.push(b); }
  $('spots').replaceChildren(...spots);

  // defter ve sonuç
  const done = S.stage === 'result' || S.stage === 'card';
  $('explore').hidden = done; $('outcome').hidden = !done;
  if (!done) {
    $('book-help').textContent = t(S.stage === 'why' ? 'ui.bookWhy' : !S.notes.length ? 'ui.bookEmpty' : S.notes.length < R.MIN_NOTES ? 'ui.bookMore' : 'ui.bookReady');
    $('notes').replaceChildren(...S.notes.map((n) => {
      const li = document.createElement('li'), text = R.noteText(v, n);
      if (S.stage !== 'why') { li.textContent = text; return li; }
      const b = button('', `why-${n}`, esc(text)); li.replaceWith(b);
      li.style.cssText = 'padding:0;border:0;background:none'; li.append(b); return li;
    }));
    const asks = [];
    if (S.stage === 'why') asks.push(button('', 'back', t('ui.back')));
    else {
      const h = document.createElement('h3'); h.textContent = t('ui.ask'); asks.push(h);
      for (const q of v.asks) asks.push(button(S.notes.includes(`a-${q.id}`) ? 'asked' : '', `ask-${q.id}`, esc(q.q)));
      if (S.stage === 'hold') asks.push(button('', 'drop', t('ui.drop')));
    }
    $('asks').replaceChildren(...asks);
  } else if (S.stage === 'result') {
    const r = S.result, head = r.ok ? 'res.ok' : r.helped ? 'res.helped' : 'res.no';
    const note = r.ok && !r.clean && task.phase !== 'guided' ? `<p><small>${esc(t('res.aided'))}</small></p>` : r.clean ? `<p><small>${esc(t('res.unaided'))}</small></p>` : '';
    $('outcome').innerHTML = arriving ? '' : `<h3>${esc(t(head))}</h3><p class="why">${esc(r.why)}</p>${note}`;
    if (!arriving) {
      const again = task.phase === 'guided' ? !r.ok : !r.clean;
      $('outcome').append(button('go', 'next', t(!again ? 'ui.next' : task.phase === 'guided' ? 'ui.tryAgain' : 'ui.retry')));
    }
  } else {
    const c = task.card;
    $('outcome').innerHTML = `<h3>${esc(t('card.head', { word: c.word }))}</h3><p class="def">${esc(c.def)}<br><small>${esc(t('card.src'))}</small></p><p class="why">${esc(c.here)}</p>`;
    $('outcome').append(button('go', 'turn', t(S.k < C.TASKS.length - 1 ? 'ui.turn' : 'ui.finish')));
  }

  // araba
  const open = legal.has(`take-${task.items.find((i) => i.id !== S.item).id}`);
  $('items').replaceChildren(...(S.order || []).map((id) => {
    const it = task.items.find((i) => i.id === id);
    const b = button('', S.item === id && S.stage === 'hold' ? 'drop' : `take-${id}`, `${artHTML(it.art)}<span>${esc(it.label)}</span>`);
    b.setAttribute('aria-pressed', String(S.item === id));
    b.disabled = !open && !(S.item === id && S.stage === 'hold');
    return b;
  }));

  // konuşma
  const [text, tone] = sayText(S);
  $('feedback').textContent = text; $('say').dataset.tone = tone;
  if (lastAction) $('feedback').dataset.gaConfirmed = lastAction; else delete $('feedback').dataset.gaConfirmed;

  // yönlendirme: rehberli işte sıradaki doğru denetim parlar
  let first = true;
  for (const b of document.querySelectorAll('#app [data-ga-action]')) {
    delete b.dataset.gaPrompt; b.classList.remove('cue');
    if (first && !b.disabled && b.offsetParent && cue.has(b.dataset.gaAction)) { first = false; b.classList.add('cue'); b.dataset.gaPrompt = b.dataset.gaAction; }
  }

  $('end').hidden = !over;
  for (const el of document.querySelectorAll('#app > header, #stage, #book, #cart')) el.style.visibility = over ? 'hidden' : '';
  if (over) drawEnd(S);
  place();
}
function drawEnd(S) {
  $('end-title').textContent = t('ending.won', { name: childName ? ` ${childName}` : '' });
  $('end-sum').textContent = t('ending.sum', { clean: S.count.independent });
  $('album').replaceChildren(...S.done.map((d) => {
    const task = C.TASKS[d.k], v = task.variants[d.vi], li = document.createElement('li');
    li.innerHTML = `<div class="shot" style="background-image:url(assets/${task.bg}.webp)"><img src="assets/${v.good.pose}.webp" alt=""></div><b>${esc(task.card.word)}</b><span>${esc(v.good.why)}</span>`;
    return li;
  }));
}

// ------------------------------------------------------------ köprü ve kayıt
const relay = (events) => { for (const ev of events || []) bridge.emit(ev.type, ev.payload); };
let saveTimer = null;
function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const snap = R.migrate(p.savedSnapshot);
  if (snap) { shownTask = ''; K.api.restore(snap); }
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

// ------------------------------------------------------------ eylem
/** Gönüllü, derdi olanın önüne geçip onu örtmez. */
const clear = (x, task) => Math.min(90, Math.max(10, Math.abs(x - task.who.x) < 17 ? task.who.x + (task.home.x < task.who.x ? -17 : 17) : x));
function face(from, to) { $('player').classList.toggle('left', to < from); }
function walk(x, y, lookAt) {
  const p = $('player');
  face(parseFloat(p.style.left), x);
  src($('kid'), 'kid-yuru');
  at(p, x, y, 40); p.classList.remove('walking'); void p.offsetWidth; p.classList.add('walking');
  clearTimeout(walking);
  walking = setTimeout(() => { walking = 0; face(x, lookAt); render(); }, reduced.matches ? 0 : 660);
}
function onStep(action) {
  const S = K.S, task = R.task(S), v = R.variant(S); lastAction = action.id;
  if (action.type === 'look') { const s = v.spots.find((x) => `look-${x.id}` === action.id); walk(clear(s.x + (s.x < 50 ? 13 : -13), task), task.home.y, s.x); play('reveal'); }
  else if (action.type === 'ask') { walk(clear(task.who.x, task), task.home.y, task.who.x); play('select'); }
  else if (action.type === 'take') play('pop');
  else if (action.type === 'give') { const g = task.targets.find((x) => `give-${x.id}` === action.id); walk(clear(g.x + 10, task), task.home.y, g.x); play('drop'); }
  else if (action.type === 'why') {
    const ok = S.result.ok;
    clearTimeout(arriving); arriving = setTimeout(() => { arriving = 0; render(); play(ok ? 'correct' : 'try-again'); }, reduced.matches ? 0 : 700);
  } else if (action.type === 'hint') play('hint');
  else if (action.type === 'turn') play(S.stage === 'done' ? 'level-complete' : 'page');
  relay(S.events);
  if (S.stage === 'done' && action.id === 'turn') bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length });
  save();
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ga-restart]')) { shownTask = ''; K.api.reset(Number(params.get('seed')) || 1); relay(K.S.events); save(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) K.api.step(b.dataset.gaAction);
});

// ------------------------------------------------------------ döngü
let queued = false;
const schedule = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
K.on((ev, action) => {
  if (ev === 'step') onStep(action); else { lastAction = null; shownTask = ''; clearTimeout(arriving); arriving = 0; }
  schedule();
});
K.api.structureWitness = () => {
  const seed = K.S.seed; const Hk = window.GAKernel(R); Hk.api.reset(seed);
  return { version: 1, fill: 'G06-06-07', routes: [{ seed, actions: R.solve(Hk.S) }] };
};
const frames = [];
let last = 0;
const tick = (now) => { if (last) frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; requestAnimationFrame(tick); };
window.__IS__ = { resetFrames: () => { frames.length = 0; }, frames: () => ERA.summarizeFrameTimes(frames) };
window.__GA__ = K.api;
K.api.reset(Number(params.get('seed')) || 1);
addEventListener('resize', () => { resize(); render(); });
render(); resize();
await document.fonts.load('24px IS', 'İğş').catch(() => {});
await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
resize(); render();
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
bridge.emit('level_started', { levelId: R.LEVELS[K.S.k].id, phase: R.LEVELS[K.S.k].phase });
document.documentElement.dataset.ready = '1';
requestAnimationFrame(tick);
