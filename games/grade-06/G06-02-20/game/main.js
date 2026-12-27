// Güneş Kasabası — görünüm ve dokunma. Kurallar rules.js'te; 3D view3d.js'te. Burada DOM, ses, gün akışı, kayıt, köprü.
import { create as create3d } from './view3d.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, K = window.GAKernel(R);
const $ = (id) => document.getElementById(id);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const SAVE = 'masal.G06-02-20.kayit', PREF = 'masal.G06-02-20.ayar';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fast = params.has('fast');
let muted = !!read(PREF)?.muted;
const view = params.has('no3d') ? null : create3d({ canvas: $('gl'), reduced, fast });
document.body.classList.toggle('no3d', !view);
document.documentElement.dataset.view = view ? '3d' : '2d';
let loaded = 0;
view?.ready.then(() => { loaded = 1; render(); }).catch(() => { loaded = 2; render(); });

const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === false || v === undefined) continue;
    e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter((x) => x !== null && x !== false && x !== undefined));
  return e;
};
const act = (id, cls, attrs, ...kids) => h('button', { type: 'button', class: cls, 'data-ga-action': id, ...attrs }, ...kids);
const face = (who, mood = 'ok') => h('img', { class: 'face', src: `assets/${who}-${mood}.webp`, alt: '', draggable: 'false' });

// ---------------------------------------------------------------- ses
let audio = null;
function tone(freqs, dur = 0.11, type = 'sine', gain = 0.07) {
  if (muted) return;
  try {
    audio = audio || new AudioContext();
    freqs.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * dur;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur * 1.6);
      o.connect(g).connect(audio.destination); o.start(at); o.stop(at + dur * 1.6);
    });
  } catch { /* ses yoksa oyun sürer */ }
}
function speak(text) {
  if (muted || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u);
}
function syncMute() { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.unmute' : 'ui.mute'); }

// ---------------------------------------------------------------- saat ve gün akışı
let dayRun = null; // { key, from, to, start, ms, done }
let shadowHour = 10;
const END = { sicak: 19.6, gece: 20.2, ogle: 13.2, gunduz: 15.2 };
// Lamba erken söndüyse saat, söndüğü ana kadar ilerler: çocuk söndüğünü görür.
const endOf = (q, res) => (q.need === 'gece' && res && !res.ok && res.night > 0 ? 18.8 + res.night : END[q.need]);
// Kişinin sözü olan biteni anlatmalı.
const sayKey = (q, res) => (res.ok ? 'ok' : q.need === 'gece' && res.night > 0 ? 'short' : q.need === 'gunduz' && res.err === 'E_BOSA' ? 'waste' : 'no');
const clockText = (x) => `${String(Math.floor(x)).padStart(2, '0')}.${String(Math.floor((x % 1) * 4) * 15).padStart(2, '0')}`;
function setTime(x) {
  view?.setTime(x);
  $('clocktext').textContent = t('ui.clock', { h: clockText(x) });
  const k = Math.min(1, Math.max(0, (x - 6) / 12)), a = Math.PI * (1 - k);
  const sun = $('sundot');
  sun.style.left = `${50 + Math.cos(a) * 42}%`; sun.style.bottom = `${x > 18 || x < 6 ? 0 : Math.sin(a) * 76}%`;
  document.body.classList.toggle('night', x > 18.2);
}
// 3D yoksa gölge çizilemez: her yerin altında seçili saatteki güneş/gölge yazar (görünen gölgeyle aynı hesap).
function sunTags() {
  if (view) return;
  const q = R.job(K.S);
  for (const s of q.spots || []) {
    const b = document.querySelector(`[data-ga-action="spot-${s.id}"] small`);
    if (b) b.textContent = t(R.lit(q, s, shadowHour) ? 'ui.lit' : 'ui.dark');
  }
}
function startDay(key, from, to, ms) {
  if (dayRun?.key === key) return;
  dayRun = { key, from, to, ms, start: 0, done: false };
  if (fast || reduced.matches) { dayRun.done = true; return; }
  const step = (now) => {
    if (!dayRun || dayRun.key !== key || dayRun.done) return;
    dayRun.start ||= now;
    const k = Math.min(1, (now - dayRun.start) / ms);
    // Akşama giden günde son kısım yavaş akar: gün batımı ve ışıkların yanışı görülsün.
    const mid = 15.5;
    setTime(to <= 17 ? from + (to - from) * k : k < 0.45 ? from + (mid - from) * (k / 0.45) : mid + (to - mid) * ((k - 0.45) / 0.55));
    if (k >= 1) { finishDay(); return; }
    requestAnimationFrame(step);
  };
  tone([392, 440, 523], 0.12);
  requestAnimationFrame(step);
}
function finishDay() {
  if (!dayRun || dayRun.done) return;
  dayRun.done = true; render();
  const S = K.S;
  if (S.res) S.res.ok ? tone([523, 659, 784, 1047], 0.13) : tone([294, 233, 196], 0.2, 'triangle');
  else tone([659, 784], 0.12);
}

// ---------------------------------------------------------------- parçalar
const coins = (n) => h('span', { class: 'coins', 'aria-label': t('ui.coin', { n }) }, Array.from({ length: n }, () => h('i')));
const thumb = (d) => (view ? h('img', { class: 'thumb', src: view.thumb(d), alt: '', draggable: 'false' }) : h('i', { class: `thumb flat ${d}` }));
function card(S, q) {
  const again = R.entry(S).again;
  return [
    h('div', { class: 'who' }, face(q.who), h('div', {},
      h('b', {}, t(`who.${q.who}`)),
      h('span', { class: `phase p-${q.phase}` }, again ? t('ui.again.badge') : t(`phase.${q.phase}`)))),
    h('h2', { 'data-ga-goal': true }, t(`${q.id}.title`)),
    h('p', { class: 'need' }, t(`${q.id}.need`)),
    q.kind === 'watch' ? null : h('ul', { 'aria-label': t('ui.facts') }, [h('li', {}, t(`${q.id}.f1`)), h('li', {}, t(`${q.id}.f2`))]),
  ];
}
function tray(S, q) {
  const b = S.build;
  const devs = R.tray(S).map((d) => act(`dev-${d}`, `pick ${b.dev === d ? 'on' : ''}`, { 'aria-pressed': String(b.dev === d) }, thumb(d), h('b', {}, t(`dev.${d}`)), coins(R.COST[d])));
  const aku = act('aku', `pick aku ${b.aku ? 'on' : ''}`, { 'aria-pressed': String(b.aku) }, thumb('aku'), h('b', {}, t(b.aku ? 'ui.aku.on' : 'ui.aku.off')), coins(R.COST.aku));
  const turn = q.turn ? act('turn', 'pick turn', {}, h('i', { class: `compass d-${b.dir}` }), h('b', {}, t('ui.turn', { dir: t(`dir.${b.dir}`) })), h('small', {}, t('ui.turnLabel'))) : null;
  const run = R.ready(S) ? act('run', 'go big', {}, h('i', { class: 'sunicon' }), t('ui.run'))
    : h('button', { type: 'button', class: 'go big', disabled: true }, t(b.dev && b.spot ? 'ui.need.change' : 'ui.need.pick'));
  return [h('div', { class: 'picks' }, devs, aku, turn), run];
}
// Sonucu bir insanın söyleyeceği gibi anlat.
const sayi = (x) => String(x).replace('.', ',');
function meter(q, res) {
  const ok = res.ok ? 'ok' : 'no';
  if (q.need === 'sicak') return t(`res.temp.${ok}`, { v: res.temp ?? 18 });
  if (res.err === 'E_BOSA' && res.dev === 'panel') return t('res.day.waste');
  if (q.need === 'gece') return res.night ? t(`res.night.${ok}`, { v: res.night, n: q.hours }) : t('res.night.none');
  if (q.need === 'ogle') return res.err === 'E_ULASIM' ? t('res.cook.reach') : res.dev !== 'ocak' ? t('res.cook.none') : t(`res.cook.${ok}`, { v: sayi(res.cook) });
  return res.dev !== 'panel' ? t('res.day.none') : t('res.day', { v: sayi(Math.round(res.day * 12) / 2) });
}
function counter(S) {
  const base = S.queue.filter((e) => !e.again).length, extra = S.queue.length - base;
  if (S.ti >= base) return t(S.queue.length - S.ti > 1 ? 'ui.task.more' : 'ui.task.last');
  return t('ui.task', { n: S.ti + 1, m: base }) + (extra ? ` · ${t('ui.task.extra', { k: extra })}` : '');
}
function reason(S, q) {
  const res = S.res;
  if (res.ok) return t(`${q.id}.ok`);
  if (q.idea && S.tries === 1 && res.err === 'E_PANEL_SU' && res.dev === q.idea.dev && res.spot === q.idea.spot) return t('err.E_FIKIR');
  if (res.err === 'E_CIHAZ') return t(q.need === 'ogle' ? `err.E_CIHAZ.ogle.${res.dev}` : `err.E_CIHAZ.${q.need}`);
  if (res.err === 'E_BOSA') return t(q.need === 'gunduz' && res.dev === 'panel' ? 'err.E_BOSA.gunduz' : 'err.E_BOSA.other');
  return t(`err.${res.err}`, { spot: t(`spot.${res.spot}`) });
}

// ---------------------------------------------------------------- ekran
let lastAction = null, lastGoal = '';
function render() {
  const S = K.S, q = R.job(S);
  const running = S.step === 'result' || S.step === 'watched';
  const dayKey = `${S.seed}:${S.ti}:${S.tries}:${S.step}`;
  if (running) startDay(dayKey, 7, S.step === 'watched' ? 20 : endOf(q, S.res), S.step === 'watched' ? 9000 : 7500);
  else if (S.step !== 'why' && S.step !== 'said') dayRun = null;
  const inDay = running && dayRun && !dayRun.done;
  const mode = S.done ? 'done' : inDay ? 'day' : S.step;
  document.body.dataset.mode = mode; document.body.dataset.job = q.id;

  $('level').textContent = S.step === 'intro' || S.done ? '' : counter(S);
  $('progress').replaceChildren(...S.queue.map((e, i) => h('li', { class: `${i < S.records.length ? 'ok' : i === S.ti ? 'now' : ''} ${e.again ? 'again' : ''}` })));
  $('card').replaceChildren(...(['intro', 'done'].includes(mode) ? [] : card(S, q).filter(Boolean)));
  // Kişinin sözü kartın altında durur; evi, kapıyı ve izlenecek yeri örtmez.
  $('say').replaceChildren(...(mode === 'result' ? [face(q.who, S.res.ok ? 'ok' : 'no'), h('p', {}, t(`${q.id}.say.${sayKey(q, S.res)}`))] : []));
  $('say').className = mode === 'result' ? (S.res.ok ? 'good' : 'bad') : '';
  $('say').style.top = `${$('card').getBoundingClientRect().bottom + 10}px`;

  const dock = [];
  let fb = '', fbClass = '', goal = '';
  if (mode === 'intro') {
    dock.push(h('div', { class: 'hello' }, face('muhtar'), h('div', {}, h('h2', { 'data-ga-goal': true }, t('intro.h')), h('p', {}, t('intro.p'))), act('start', 'go big', { 'data-ga-prompt': 'start' }, t('ui.start'))));
    goal = t('intro.h');
  } else if (mode === 'watch') {
    fb = t('T1.ready'); fbClass = 'hint';
    dock.push(act('run', 'go big', { 'data-ga-prompt': 'run' }, h('i', { class: 'sunicon' }), t('ui.run')));
    goal = t('T1.need');
  } else if (mode === 'day') {
    dock.push(h('button', { type: 'button', class: 'go ghost', 'data-skip': true }, t('ui.skip')));
    goal = t(`${q.id}.title`);
  } else if (mode === 'watched') {
    fb = t('T1.after'); fbClass = 'good';
    dock.push(act('next', 'go big', {}, t('ui.next')));
    goal = t('T1.title');
  } else if (mode === 'verdict') {
    dock.push(h('div', { class: 'verdict' }, act('idea-yes', 'go', {}, t('ui.idea.yes')), act('idea-no', 'go amber', {}, t('ui.idea.no'))));
    goal = t('ui.idea.goal');
  } else if (mode === 'build') {
    dock.push(...tray(S, q));
    if (S.hint) { fb = t(`${q.id}.hint`); fbClass = 'hint'; }
    else if (S.last) { fb = t(q.need === 'gece' && S.last === 'E_GECE' ? 'err.E_GECE' : S.last === 'E_GOLGE' ? 'T2.f2' : 'ui.need.change'); }
    goal = t(`${q.id}.title`);
  } else if (mode === 'result') {
    const res = S.res;
    fb = reason(S, q); fbClass = res.ok ? 'good' : 'bad';
    dock.push(h('div', { class: `result ${res.ok ? 'good' : 'bad'}` },
      h('h2', {}, t(res.ok ? 'res.ok.h' : 'res.no.h')),
      h('div', { class: 'what' }, h('p', { class: 'meter' }, meter(q, res)),
        res.ok && (S.miss || S.hint) && R.entry(S).again < 2 ? h('p', { class: 'later' }, t('res.later')) : null),
      fast || reduced.matches ? null : h('button', { type: 'button', class: 'go ghost', 'data-replay': true }, t('ui.replay')),
      res.ok ? (q.why ? act('ask', 'go', {}, t('ui.ask')) : act('next', 'go', {}, t(S.ti + 1 < S.queue.length || R.entry(S).again < 2 && (S.miss || S.hint) ? 'ui.next' : 'ui.finish'))) : act('fix', 'go amber', {}, t('ui.fix'))));
    goal = t(`${q.id}.title`);
  } else if (mode === 'why') {
    const q0 = R.WHY[q.id][0];
    dock.push(h('div', { class: 'why' }, h('h2', {}, t(q.id === 'T6' ? 'ui.why.T6' : 'ui.why')),
      h('div', {}, R.whys(S).map((w) => act(`why-${w}`, `stamp ${S.last === w && w !== q0 ? 'no' : ''}`, {}, t(`${q.id}.why.${w}`))))));
    if (S.last) { fb = t(`${q.id}.no.${S.last}`); fbClass = 'bad'; }
    goal = t(q.id === 'T6' ? 'ui.why.T6' : 'ui.why');
  } else if (mode === 'said') {
    fb = t(`${q.id}.said`, { t: S.res.cloudTemp }); fbClass = 'good';
    dock.push(act('next', 'go big', {}, t('ui.next')));
    goal = t(`${q.id}.title`);
  } else if (mode === 'done') {
    const solo = S.records.filter((r) => r.id !== 'T1');
    dock.push(h('div', { class: 'hello end' }, face('muhtar'), h('div', {}, h('h2', {}, t('end.h')), h('p', {}, t('end.p')),
      h('p', {}, h('b', {}, t('end.count', { n: solo.filter((r) => r.clean).length, m: solo.length }))), h('p', { class: 'limit' }, t('end.limit'))),
    h('button', { type: 'button', class: 'go big', 'data-ga-restart': true }, t('ui.restart'))));
    goal = t('end.h');
  }
  $('dock').replaceChildren(...dock);
  lastGoal = goal;
  const f = $('feedback');
  f.textContent = fb; f.className = fbClass;
  if (lastAction && fb) f.setAttribute('data-ga-confirmed', lastAction); else f.removeAttribute('data-ga-confirmed');
  $('hint').hidden = !(mode === 'build' && R.hintable(S));
  $('timebox').hidden = !['build', 'verdict', 'why', 'day', 'result'].includes(mode);
  $('slider').disabled = !['build', 'verdict'].includes(mode);
  $('slider').hidden = mode === 'day';
  paint(mode);
}

// 3D sahneyi güncelle, sonra sahnedeki noktalara DOM etiketlerini oturt.
function paint(mode) {
  const S = K.S, q = R.job(S);
  const marks = [];
  const top = $('bar').getBoundingClientRect().bottom, cardBox = $('card').getBoundingClientRect(), dockBox = $('dock').getBoundingClientRect();
  const centered = mode === 'intro' || mode === 'done';
  // Sahne alanı yalnız alttaki raftan etkilenir: üstteki açıklama gökyüzünün üstünde durur, kamera yerinden oynamaz.
  const bottom = centered ? innerHeight * 0.66 : dockBox.height ? dockBox.top : innerHeight - 90;
  const area = { left: cardBox.width ? cardBox.right : 0, top, right: innerWidth, bottom };
  const evening = mode === 'result' || mode === 'said';
  const job = S.step === 'intro' ? R.jobOf({ id: 'T1', again: 0 }) : q;
  const cloudy = mode === 'said' && q.id === 'T6';
  const res = evening && S.res ? (cloudy ? { ...S.res, ok: false, temp: S.res.cloudTemp } : S.res) : mode === 'why' || mode === 'day' ? S.res : null;
  if (view) {
    view.sync({
      key: `${S.seed}:${job.id}:${R.entry(S).again}:${loaded}:${S.step === 'intro' ? 'i' : 'j'}`,
      job, build: job.kind === 'watch' ? null : S.build, res, rings: mode === 'build', area,
      town: S.records.length * 2,
    });
    if (mode === 'day') { /* saati gün akışı sürer */ }
    else if (['result', 'said', 'why'].includes(mode)) setTime(endOf(q, S.res));
    else if (mode === 'watched') setTime(20);
    else if (mode === 'intro' || mode === 'done') setTime(mode === 'done' ? 19.6 : 9.5);
    else setTime(mode === 'watch' ? 9 : shadowHour);
    view.mood(evening ? (S.res.ok && !cloudy ? 'happy' : cloudy ? 'still' : 'sad') : null);
  } else setTime(evening ? endOf(q, S.res) : shadowHour);

  if (mode === 'build' && q.kind !== 'watch') {
    for (const s of q.spots) {
      const p = view ? view.project(view.spotPoint(s)) : null;
      const on = S.build.spot === s.id;
      marks.push(act(`spot-${s.id}`, `spot ${on ? 'on' : ''}`, { 'aria-pressed': String(on), 'aria-label': t('ui.spot', { name: t(`spot.${s.id}`) }), style: p ? `left:${p.x}px;top:${p.y}px` : null }, t(`spot.${s.id}`), view ? null : h('small')));
    }
  }
  if (mode === 'result') {
  }
  if (mode === 'watched') {
    [['panel', -5.4], ['panelaku', -1.8], ['isitici', 1.8], ['ocak', 5.4]].forEach(([k, x], i) => {
      const p = view ? view.project([x, 0.2, 1.9]) : null;
      marks.push(h('div', { class: `label n${i}`, style: p ? `left:${p.x}px;top:${p.y}px` : null }, t(`T1.label.${k}`)));
    });
  }
  $('marks').replaceChildren(...marks);
  sunTags();
  // Etiketler panellerin altında kalmasın.
  for (const el of $('marks').children) {
    if (!view) break;
    const r = el.getBoundingClientRect();
    let dx = 0, dy = 0;
    if (r.left < area.left + 6) dx = area.left + 6 - r.left;
    if (r.right > innerWidth - 6) dx = innerWidth - 6 - r.right;
    if (r.top < top + 4) dy = top + 4 - r.top;
    if (r.bottom > bottom - 4) dy = bottom - 4 - r.bottom;
    if (dx || dy) { el.style.left = `${parseFloat(el.style.left) + dx}px`; el.style.top = `${parseFloat(el.style.top) + dy}px`; }
  }
  // Yer düğmeleri birbirinin üstüne binmesin.
  const spots = [...$('marks').querySelectorAll('.spot')];
  for (let pass = 0; pass < 4; pass++) for (const a of spots) for (const b of spots) {
    if (a === b) continue;
    const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
    const ox = Math.min(x.right, y.right) - Math.max(x.left, y.left), oy = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
    if (ox > -6 && oy > -6 && x.top <= y.top) a.style.top = `${parseFloat(a.style.top) - (oy + 8)}px`;
  }
}

// ---------------------------------------------------------------- dokunma
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ga-restart]')) { K.api.reset(K.S.seed + 1); dayRun = null; shadowHour = 10; $('slider').value = '10'; relay(K.S.events); store(); return; }
  if (e.target.closest('[data-skip]')) { finishDay(); return; }
  if (e.target.closest('[data-replay]')) { dayRun = null; render(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (!b || b.disabled) return;
  K.api.step(b.dataset.gaAction);
});
$('slider').addEventListener('input', (e) => { shadowHour = Number(e.target.value); setTime(shadowHour); sunTags(); });
$('mute').addEventListener('click', () => { muted = !muted; write(PREF, { muted }); if (muted) window.speechSynthesis?.cancel(); syncMute(); });

// ---------------------------------------------------------------- köprü ve kayıt
const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
const keep = !bridge.embedded && !params.has('seed');
const store = () => { const snapshot = K.api.snapshot(); if (bridge.embedded) bridge.emit('save', { snapshot }); else if (keep) write(SAVE, snapshot); };
const load = (snap) => { if (R.validSave(snap)) K.api.restore(snap); };
bridge.on('init', (p) => { muted = !!p.muted; syncMute(); load(p.savedSnapshot); });
bridge.on('set_muted', (p) => { muted = !!p.muted; if (muted) window.speechSynthesis?.cancel(); syncMute(); });
bridge.on('pause', () => { window.speechSynthesis?.cancel(); store(); });

function onStep(a) {
  const S = K.S;
  if (a.id === 'listen') { speak(`${$('card').textContent} ${lastGoal}. ${$('feedback').textContent}`); return; }
  lastAction = a.id;
  if (a.id.startsWith('dev-')) tone([330, 494], 0.06, 'triangle');
  else if (a.id.startsWith('spot-')) tone([523], 0.07, 'triangle');
  else if (a.id === 'aku' || a.id === 'turn') tone([262, 392], 0.06, 'square', 0.04);
  else if (a.id.startsWith('why-')) S.step === 'said' ? tone([523, 784], 0.12) : tone([220, 165], 0.18, 'triangle');
  else if (a.id !== 'run') tone([440], 0.07, 'triangle');
  if (a.id === 'next') { shadowHour = 10; $('slider').value = '10'; dayRun = null; }
  relay(S.events); store();
}
let queued = false;
K.on((ev, action) => {
  if (ev === 'step') onStep(action);
  if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); }); }
});
addEventListener('resize', () => render());
document.fonts?.ready.then(() => render());
K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-20', routes: [{ seed, actions: R.solve(H.S) }] }; };
K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
if (keep) load(read(SAVE));
syncMute(); render();
window.__view = { info: () => view?.info() ?? null, camera: () => view?.camera(), time: (x) => setTime(x) }; // yalnız ekran denetimi
window.__GA__ = K.api;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
