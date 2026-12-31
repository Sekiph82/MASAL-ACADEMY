// İyilik Şehri — görünüm. Kurallar rules.js'te, metin ve durumlar content.js'te; burada çizim, sürükleme, ses ve köprü var.
// Nesneyi alıp yürüyerek komşuya götürme düzeni mintdotgg/mint-playground “boulder-cove” (MIT) örneğinden
// uyarlandı; lisans metni game/licenses/ içinde.
import * as ERA from './era-graphics.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, C = window.IS_CONTENT;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let childName = '', lastAction = null, bookOpen = false;

const svg = (body) => `<svg viewBox="0 0 64 64" stroke="#6b3d0c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  'i-kucak': svg('<path fill="#e9a06a" d="M6 34c6 2 10 10 18 12h14c6 0 6-7 0-7H28c8-2 24-6 28-2 4 6-12 20-22 21H20L6 52z"/><circle cx="32" cy="20" r="11" fill="#b9bfc6"/><path fill="#b9bfc6" d="m23 14-1-10 8 5M41 14l1-10-8 5"/>'),
  'i-cagir': svg('<path fill="#f3c04b" d="M10 24h12l22-14v44L22 40H10z"/><path fill="none" d="M50 22q8 10 0 20M56 14q14 18 0 36"/>'),
  'i-bekle': svg('<path fill="none" stroke="#2f635e" d="M16 8v28h30v10H16M16 36v22M46 46v12"/><path fill="#fdf3dd" d="M26 20c6-8 20-6 22 4-6 8-18 8-22-4z"/>'),
  'i-zil': svg('<rect x="14" y="8" width="36" height="48" rx="8" fill="#e8d3a8"/><circle cx="32" cy="34" r="11" fill="#f3c04b"/><path fill="none" d="M24 16h16"/>'),
};
const artHTML = (a) => ICON[a] || `<img src="assets/${a}.webp" alt="" draggable="false">`;
const MAG = '<span class="mag"><svg viewBox="0 0 24 24" fill="none" stroke="#2f635e" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></span>';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PEOPLE = /^(dede|nermin|deniz|sevim|hasan|leyla|kemal)-/;
const sizeOf = (art) => (PEOPLE.test(art) ? 34 : /^kedi-(islak|kuru)/.test(art) ? 12 : art === 'kedi-evi' ? 18 : /^r-/.test(art) ? 17 : art === 'i-tahta' ? 9 : /^i-(fide|sandalye|tabure|cit)/.test(art) ? 13 : 11);
// Şehir haritasında yardım edilen yerlerin kalıcı değişimi: [x, y, görsel, boy].
const MAP = [
  [10, 74, 'r-komsular', 13], [24, 84, 'r-cicek', 10], [38, 76, 'kedi-evi', 11], [52, 82, 'r-agac', 17], [66, 76, 'r-bayrak', 11],
  [80, 84, 'r-lamba', 17], [91, 70, 'i-cicek', 10], [78, 60, 'r-tezgah', 13], [62, 62, 'r-komsular', 12], [48, 64, 'kedi-evi', 10],
  [32, 60, 'r-lamba', 16], [16, 58, 'r-sofra', 12], [9, 42, 'r-lamba', 15], [26, 44, 'r-cesme', 14], [42, 46, 'r-agac', 16],
  [57, 44, 'r-tezgah', 11], [72, 42, 's-sepet', 9], [88, 46, 'r-bayrak', 12], [80, 28, 'r-cicek', 10], [50, 28, 'r-komsular', 15],
];

// ------------------------------------------------------------ ses (tek başına anlam taşımaz)
let muted = params.has('mute'), audio = null;
fetch('assets/audio/audio-manifest.json').then((r) => r.json()).then((manifest) => {
  audio = window.MasalAudio.create({ base: 'assets/audio/', manifest, muted, captionEl: $('sound-caption') });
}).catch(() => {});
const play = (n) => audio?.play(n);
const syncMute = () => { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); };
$('mute').addEventListener('click', () => { muted = !muted; syncMute(); });
$('book-btn').addEventListener('click', () => { bookOpen = !bookOpen; render(); });
syncMute();

// ------------------------------------------------------------ yerleşim: resim alta yaslanır; basık ekranda yanlar bulanık dolgu
const AR = 1536 / 1024;
function resize() {
  const st = $('stage'), W = st.clientWidth, H = st.clientHeight;
  const h = Math.min(Math.max(W / AR, H), H / 0.68), w = h * AR;
  $('world').style.setProperty('--u', `${h / 100}px`);
  Object.assign($('world').style, { width: `${w}px`, height: `${h}px`, left: `${(W - w) / 2}px`, top: `${Math.min(0, H - h * 0.97)}px` });
  place();
}
const at = (el, x, y, hPct) => { el.style.left = `${x}%`; el.style.top = `${y}%`; if (hPct) el.style.height = `${hPct}%`; };
/** Dokunulacak şeyler ve balonlar görünür alanda kalsın, birbirini örtmesin. */
function place() {
  const stage = $('stage').getBoundingClientRect();
  const say = $('say').hidden ? stage.top : $('say').getBoundingClientRect().bottom;
  const tray = $('items').children.length ? $('items').getBoundingClientRect().top - 6 : stage.bottom - 8;
  const fit = (el, done, top, bottom) => {
    el.style.margin = '0';
    const r = el.getBoundingClientRect(); if (!r.width) return;
    let dx = 0, dy = 0;
    if (r.left < stage.left + 6) dx = stage.left + 6 - r.left;
    if (r.right > stage.right - 6) dx = stage.right - 6 - r.right;
    if (r.top < top) dy = top - r.top;
    if (r.bottom > bottom) dy = bottom - r.bottom;
    for (let n = 0; n < 12; n++) {
      const b = { l: r.left + dx, r: r.right + dx, t: r.top + dy, b: r.bottom + dy };
      const hit = done.find((o) => b.l < o.r + 4 && b.r > o.l - 4 && b.t < o.b + 4 && b.b > o.t - 4);
      if (!hit) break;
      const down = hit.b + 6 - b.t, up = hit.t - 6 - b.b;
      if (b.b + down <= bottom) dy += down;
      else if (b.t + up >= top) dy += up;
      else dx += (b.l + b.r > hit.l + hit.r ? hit.r + 6 - b.l : hit.l - 6 - b.r);
    }
    done.push({ l: r.left + dx, r: r.right + dx, t: r.top + dy, b: r.bottom + dy });
    el.style.marginLeft = `${dx}px`; el.style.marginTop = `${dy}px`;
  };
  const done = [];
  for (const el of [$('go'), $('outcome')]) if (!el.hidden && el.children.length) done.push((({ left, right, top, bottom }) => ({ l: left, r: right, t: top, b: bottom }))(el.getBoundingClientRect()));
  for (const el of document.querySelectorAll('#spots > *')) fit(el, done, say + 4, tray);
  for (const el of $('bubbles').children) fit(el, done, say + 4, tray);
}

// ------------------------------------------------------------ çizim
const img = (cls, art, x, y, h) => { const i = document.createElement('img'); i.className = cls; i.src = `assets/${art}.webp`; i.alt = ''; i.draggable = false; at(i, x, y, h); return i; };
function button(cls, action, html, label) {
  const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls;
  b.dataset.gaAction = action; b.innerHTML = html; if (label) b.setAttribute('aria-label', label); return b;
}
let shownTask = '', arriving = 0, walking = 0;
const seenIn = (S, id) => S.notes.includes(id);
const itemOf = (v, id) => v.items.find((i) => i.id === id);
const pieceHTML = (it) => (it.card ? `<span class="card">${esc(it.label)}</span>` : artHTML(it.art));

function sayText(S) {
  const task = R.task(S), v = R.variant(S);
  if (S.stage === 'result') return arriving ? ['…', 'info'] : [S.result.text, S.result.ok ? 'ok' : 'warn'];
  if (S.stage === 'card') return [S.result.text, 'ok'];
  if (S.stage === 'map') return [t(S.done.length === 1 ? 'map.first' : 'map.next', { place: task.place }), 'ok'];
  if (S.say?.from === 'hint') return [S.say.id, 'hint'];
  if (S.hold) return [t('fb.hold', { item: itemOf(v, S.hold).label }), 'info'];
  if (S.say || S.notes.length || Object.keys(S.placed).length > Object.keys(v.start || {}).length) return ['', 'info'];
  if (S.tries) return [`${t('fb.repeat')} ${v.intro}`, 'hint'];
  if (S.k === 0) return [t('fb.hello', { name: childName ? ` ${childName}` : '', mentor: C.MENTOR, intro: v.intro }), 'info'];
  return [v.intro, 'info'];
}

/** Sahneye özgü çizimler: boru ve sızıntı, ipler, vizör. */
function drawOverlay(S, task, v, solved) {
  let out = '';
  if (task.variants[0].pipe) {
    out += '<path class="pipe" d="M16 58 V72 H82"/>';
    for (const s of v.spots.filter((x) => x.id !== 'vana')) out += `<circle class="joint" cx="${s.x}" cy="${s.y}" r="2.2"/>`;
    const leak = v.spots.find((s) => s.id === v.leak);
    if (!solved) out += `<g class="drip"><path d="M${leak.x - 2} ${leak.y + 3}q-1 3 0 5M${leak.x + 1} ${leak.y + 3}q0 4 1 7M${leak.x + 3} ${leak.y + 2}q2 3 2 5"/><ellipse cx="${leak.x}" cy="${leak.y + 11}" rx="5" ry="1.4"/></g>`;
  }
  if (task.strings) for (const s of v.spots) if (Object.values(S.placed).some((p) => p.s === s.id)) out += `<path class="string" d="M50 26 Q${(50 + s.x) / 2} ${s.y - 6} ${s.x} ${s.y - 4}"/>`;
  $('lines').innerHTML = out;
}

function render() {
  const S = K.S, over = S.stage === 'done', onMap = S.stage === 'map', task = R.task(S), v = R.variant(S);
  const legal = new Set(K.api.legalActions().map((a) => a.id));
  const cue = !over && task.phase === 'guided' ? R.goodActions(S) : new Set();
  const key = `${S.k}.${S.vi}.${S.tries}`;
  if (key !== shownTask) { shownTask = key; bookOpen = false; $('player').style.transition = 'none'; at($('player'), task.home[0], task.home[1], 36); face(task.home[0], 50); void $('player').offsetWidth; $('player').style.transition = ''; }
  const bg = `assets/${onMap || over ? 'bg-map' : task.bg}.webp`;
  if ($('bg').getAttribute('src') !== bg) { $('bg').setAttribute('src', bg); $('backdrop').style.backgroundImage = `url(${bg})`; }
  $('where').textContent = onMap ? t('map.title') : `${S.k + 1}/${C.TASKS.length} · ${task.place} · ${task.title}`;
  $('meter').style.setProperty('--done', `${(100 * S.done.length) / C.TASKS.length}%`);
  const step = S.stage === 'explore' ? (S.hold ? 'put' : S.notes.length < R.MIN_NOTES ? 'look' : 'act') : over ? 'card' : S.stage;
  $('goal').textContent = step === 'act' ? task.act : t(`goal.${step}`);
  $('hint').textContent = t('ui.hint'); $('hint').disabled = !legal.has('hint'); $('hint').hidden = task.phase === 'guided' || onMap;
  $('book-btn').textContent = t('ui.book', { n: S.notes.length }); $('book-btn').hidden = onMap || over;

  // ---------------- sahne
  const world = !onMap && !over;
  const shown = S.stage === 'card' || (S.stage === 'result' && !arriving);
  const solved = shown && S.result.ok;
  const poses = solved ? v.good.poses : {};
  $('actors').replaceChildren(...(world ? task.actors : []).map((a) => {
    const art = poses[a.id] || v.actorArt?.[a.id] || (a.id === 'nermin' && solved ? 'nermin-selam' : a.art);
    const el = img('actor', art, a.x, a.y, a.h); el.alt = a.name; el.dataset.id = a.id; return el;
  }));
  const props = world ? [...(solved ? v.good.shows : v.props || []), ...(solved ? [] : v.extra || [])] : [];
  $('props').replaceChildren(...props.map((p) => img(`prop${p.front ? ' front' : ''}`, p.art, p.x, p.y, p.h)));
  $('player').hidden = !world;
  if (!walking) { const kid = `assets/${solved ? 'kid-mutlu' : S.hold ? 'kid-uzat' : 'kid-dur'}.webp`; if ($('kid').getAttribute('src') !== kid) $('kid').setAttribute('src', kid); }
  $('frame').hidden = !(world && task.frame);
  if (world) drawOverlay(S, task, v, solved); else $('lines').innerHTML = '';

  const spots = [];
  if (world) {
    const playing = S.stage === 'explore';
    // yerleştirme yerleri
    for (const s of v.spots) {
      const here = Object.entries(S.placed).filter(([, p]) => p.s === s.id);
      const can = playing && legal.has(`put-${s.id}`);
      if (!can && !here.length && (task.auto || !playing)) continue;
      const box = document.createElement('div'); box.className = `slot${s.dig ? ' dig' : ''}${here.length ? ' full' : ''}${can ? ' open' : ''}`; box.dataset.spot = s.id; at(box, s.x, s.y);
      for (const [id, p] of here) {
        const it = itemOf(v, id), turnable = playing && legal.has(`turn-${id}`);
        const el = button(`piece r${p.r}${s.turn && !it.flat ? ` turn${s.turn}` : ''}`, turnable ? `turn-${id}` : `take-${id}`, pieceHTML(it), it.label);
        el.dataset.item = id; if (!it.card) el.style.setProperty('--h', sizeOf(it.art));
        if (!turnable && !legal.has(`take-${id}`)) el.disabled = true;
        box.append(el);
        if (s.turn && !it.flat) { const cap = document.createElement('span'); cap.className = 'turnname'; cap.textContent = task.turnNames[p.r]; box.append(cap); }
      }
      if (can) box.append(button('put', `put-${s.id}`, `<span>${esc(s.label)}</span>`, t('ui.put', { what: s.label })));
      else if (!task.auto && !here.length) { const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = s.label; box.append(tag); }
      else if (!task.auto && (s.cap > 1)) { const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = s.label; box.append(tag); }
      spots.push(box);
    }
    // bakılacak kişi ve şeyler
    if (playing && !S.hold) for (const l of v.looks) {
      const b = button(`look${seenIn(S, `s-${l.id}`) ? ' seen' : ''}`, `look-${l.id}`, `${MAG}${seenIn(S, `s-${l.id}`) ? '' : `<span class="lname">${esc(l.label)}</span>`}`, t('ui.look', { what: l.label }));
      at(b, l.x, l.y); spots.push(b);
    }
  }
  $('spots').replaceChildren(...spots);

  // ---------------- balonlar: gördüğün şey ve sorular, olduğu yerde
  const bubbles = [];
  if (world && S.stage === 'explore' && S.say && S.say.from !== 'hint') {
    const l = S.look && v.looks.find((x) => x.id === S.look);
    if (l) {
      const b = document.createElement('div'); b.className = `bubble${l.x > 55 ? ' left' : ''}`; at(b, l.x, l.y);
      const p = document.createElement('p');
      if (S.say.from === 'ask') { const q = l.asks.find((x) => x.id === S.say.id); p.textContent = `“${q.a}”`; } else p.textContent = v.looks.find((x) => `s-${x.id}` === S.say.id).note;
      b.append(p);
      for (const q of l.asks) b.append(button(`ask${seenIn(S, `a-${q.id}`) ? ' asked' : ''}`, `ask-${q.id}`, esc(q.q)));
      bubbles.push(b);
    }
  }
  $('bubbles').replaceChildren(...bubbles);

  // ---------------- tepsi
  const tray = world && S.stage === 'explore' ? S.order.filter((id) => !S.placed[id]) : [];
  $('items').replaceChildren(...tray.map((id) => {
    const it = itemOf(v, id), held = S.hold === id;
    const b = button(`item${it.card ? ' word' : ''}`, held ? 'drop' : `take-${id}`, `${it.card ? '' : artHTML(it.art)}<span>${esc(it.label)}</span>`);
    b.dataset.item = id; b.setAttribute('aria-pressed', String(held)); b.disabled = !held && !legal.has(`take-${id}`);
    return b;
  }));
  $('go').hidden = !(world && legal.has('try'));
  $('go').replaceChildren(...($('go').hidden ? [] : [button('go', 'try', esc(task.go || ''))]));

  // ---------------- sonuç, kart, harita
  const out = $('outcome');
  out.hidden = !(S.stage === 'card' || (S.stage === 'result' && !arriving));
  out.className = S.stage;
  if (S.stage === 'result' && !arriving) {
    const r = S.result, guided = task.phase === 'guided';
    const head = !r.ok ? 'res.no' : r.pass ? 'res.ok' : r.seen || guided ? 'res.again' : 'res.unseen';
    const more = r.pass || !r.ok ? r.why : r.seen ? t(S.hint ? 'res.aided' : 'res.twice') : r.why;
    out.innerHTML = `<h3>${esc(t(head))}</h3><p>${esc(more)}</p>`;
    out.append(button('go', 'next', t(r.pass ? 'ui.next' : guided ? 'ui.tryAgain' : 'ui.retry')));
  } else if (S.stage === 'card') {
    const c = task.card;
    out.innerHTML = `<h3>${esc(t('card.head', { word: c.word }))}</h3>${c.def ? `<p class="def">“${esc(c.def)}” <small>${esc(t('card.src'))}</small></p>` : ''}<p><small>${esc(t('card.ours'))}</small> ${esc(c.ours)}</p>`;
    out.append(button('go', 'map', t('ui.map')));
  } else out.innerHTML = '';

  const pins = [];
  if (onMap || over) MAP.forEach(([x, y, art, h], i) => {
    if (i < S.done.length) pins.push(img(`reward${onMap && i === S.done.length - 1 ? ' new' : ''}`, art, x, y, h));
    else { const s = document.createElement('span'); s.className = 'pin'; s.textContent = i + 1; at(s, x, y); pins.push(s); }
  });
  $('map').replaceChildren(...pins);
  if (onMap) {
    const next = MAP[S.done.length] || [50, 60];
    const b = button('go mapgo', 'go', esc(t(S.k < C.TASKS.length - 1 ? 'ui.turn' : 'ui.finish'))); at(b, next[0], next[1]); $('spots').replaceChildren(b);
  }

  // ---------------- konuşma ve defter
  const [text, tone] = sayText(S);
  $('say').hidden = !text; $('feedback').textContent = text; $('say').dataset.tone = tone;
  if (lastAction) $('goal').dataset.gaConfirmed = lastAction; else delete $('goal').dataset.gaConfirmed;
  $('book').hidden = !bookOpen;
  $('notes').replaceChildren(...S.notes.map((n) => { const li = document.createElement('li'); li.textContent = R.noteText(v, n); return li; }));
  $('book-help').textContent = t(S.notes.length ? 'ui.bookSome' : 'ui.bookEmpty');

  let first = true;
  for (const b of document.querySelectorAll('#app [data-ga-action]')) {
    delete b.dataset.gaPrompt; b.classList.remove('cue');
    if (first && !b.disabled && b.getClientRects().length && cue.has(b.dataset.gaAction)) { first = false; b.classList.add('cue'); b.dataset.gaPrompt = b.dataset.gaAction; }
  }

  $('end').hidden = !over;
  for (const el of document.querySelectorAll('#app > header, #stage')) el.style.visibility = over ? 'hidden' : '';
  if (over) drawEnd(S);
  place();
}
function drawEnd(S) {
  $('end-title').textContent = t('ending.won', { name: childName ? ` ${childName}` : '' });
  $('end-sum').textContent = t('ending.sum', { n: S.done.length, clean: S.count.independent });
  $('album').replaceChildren(...S.done.map((d) => {
    const task = C.TASKS[d.k], li = document.createElement('li');
    li.innerHTML = `<div class="shot" style="background-image:url(assets/${task.bg}.webp)"></div><b>${esc(task.card.word)}</b><span>${esc(task.title)}</span>`;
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
function face(from, to) { $('player').classList.toggle('left', to < from); }
/** Gönüllü bakılan şeyin yanına yürür, önünü kapatmaz. */
function walk(x) {
  const p = $('player'), from = parseFloat(p.style.left), side = from < x ? -13 : 13;
  const to = Math.min(92, Math.max(8, x + side < 6 || x + side > 94 ? x - side : x + side));
  face(from, to);
  $('kid').setAttribute('src', 'assets/kid-yuru.webp');
  at(p, to, R.task(K.S).home[1], 36); p.classList.remove('walking'); void p.offsetWidth; p.classList.add('walking');
  clearTimeout(walking);
  walking = setTimeout(() => { walking = 0; face(to, x); render(); }, reduced.matches ? 0 : 560);
}
function onStep(action) {
  const S = K.S, v = R.variant(S), id = action.id, rest = id.slice(id.indexOf('-') + 1); lastAction = id;
  if (action.type === 'look') { walk(v.looks.find((l) => l.id === rest).x); play('reveal'); }
  else if (action.type === 'ask') play('select');
  else if (action.type === 'take') play('pop');
  else if (action.type === 'turn') play('select');
  else if (action.type === 'put') { walk(v.spots.find((s) => s.id === rest).x); play('drop'); }
  else if (action.type === 'hint') play('hint');
  else if (action.type === 'map') play('level-complete');
  else if (action.type === 'go') play(S.stage === 'done' ? 'level-complete' : 'page');
  if (S.stage === 'result' && (action.type === 'put' || action.type === 'try')) {
    const ok = S.result.ok;
    clearTimeout(arriving); arriving = setTimeout(() => { arriving = 0; render(); play(ok ? 'correct' : 'try-again'); }, reduced.matches ? 0 : 750);
  }
  relay(S.events);
  if (S.stage === 'done' && action.type === 'go') bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length });
  save();
}
let swallow = false;
document.addEventListener('click', (e) => {
  if (swallow) { swallow = false; return; }
  if (e.target.closest('[data-ga-restart]')) { shownTask = ''; K.api.reset(Number(params.get('seed')) || 1); relay(K.S.events); save(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) { K.api.step(b.dataset.gaAction); return; }
  const slot = e.target.closest('.slot.open');
  if (slot) K.api.step(`put-${slot.dataset.spot}`);
});
// Sürükle-bırak: tepsiden ya da sahneden nesneyi tut, yerine bırak. Dokun-dokun yolu her zaman açıktır.
let drag = null;
document.addEventListener('pointerdown', (e) => {
  swallow = false;
  const el = e.target.closest('[data-item]');
  if (!el || el.disabled) return;
  drag = { id: el.dataset.item, x: e.clientX, y: e.clientY, ghost: null, html: el.innerHTML };
});
addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14) return;
    if (K.S.hold !== drag.id) K.api.step(`take-${drag.id}`);
    drag.ghost = Object.assign(document.createElement('div'), { id: 'ghost', innerHTML: drag.html });
    document.body.append(drag.ghost);
  }
  drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
});
const release = (e) => {
  const d = drag; drag = null;
  if (!d?.ghost) return;
  d.ghost.remove();
  swallow = true; setTimeout(() => { swallow = false; }, 60);
  if (e.type === 'pointercancel') return;
  // Parmak payı: bırakılan noktaya en yakın açık yer.
  let best = null, dist = 110;
  for (const s of document.querySelectorAll('.slot.open .put')) {
    const r = s.getBoundingClientRect(), n = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
    if (n < dist) { dist = n; best = s; }
  }
  if (best) K.api.step(best.dataset.gaAction);
};
addEventListener('pointerup', release);
addEventListener('pointercancel', release);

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
