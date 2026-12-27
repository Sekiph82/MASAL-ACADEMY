// Güneş Kasabası — görünüm ve dokunma. Kurallar rules.js'te; 3D view3d.js'te. Burada DOM, ses, gün akışı, kayıt, köprü.
import { create as create3d } from './view3d.js';
import { create as createPlan } from './plan2d.js';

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
const scene3d = params.has('no3d') ? null : create3d({ canvas: $('gl'), reduced, fast });
const view = scene3d || createPlan({ canvas: $('plan') });
document.body.classList.toggle('no3d', !scene3d);
document.documentElement.dataset.view = scene3d ? '3d' : '2d';
let loaded = 0;
view.ready.then(() => { loaded = 1; render(); }).catch(() => { loaded = 2; render(); });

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
const endHour = (q, res) => (q.need === 'gunduz' ? (q.when === 'sabah' ? 12.2 : 17) : END[q.need]);
// Lamba erken söndüyse saat, söndüğü ana kadar ilerler: çocuk söndüğünü görür.
const endOf = (q, res) => (q.need === 'gece' && res && !res.ok && res.night > 0 ? 18.8 + res.night : endHour(q, res));
const BLOCKED = ['E_ULASIM', 'E_YOL', 'E_ONARIM'];
// Fikir sahnesi: karar ve neden tamamlanınca fikrin çalışan hali gösterilir.
const IDEA_HOUR = { golgelik: 13, lamba: 20, altpanel: 20, sulama: 17, agac: 13, dolap: 20 };
const IDEA_NIGHT = ['lamba', 'dolap']; // doğru çözülünce gece ışığı/soğutması süren fikirler
// Kişinin sözü olan biteni anlatmalı (sonuçla aynı alanlardan).
const sayKey = (q, res) => {
  if (res.ok) return res.waste ? 'waste' : 'ok';
  if (BLOCKED.includes(res.err)) return 'block';
  if (q.need === 'gece' && res.night > 0) return 'short';
  return q.need === 'sicak' && res.temp >= 30 && res.temp < R.LIMIT.sicak ? 'warm' : 'no';
};
const clockText = (x) => `${String(Math.floor(x)).padStart(2, '0')}.${String(Math.floor((x % 1) * 4) * 15).padStart(2, '0')}`;
function setTime(x) {
  view.setTime(x);
  $('clocktext').textContent = t('ui.clock', { h: clockText(x) });
  const k = Math.min(1, Math.max(0, (x - 6) / 12)), a = Math.PI * (1 - k);
  const sun = $('sundot');
  sun.style.left = `${50 - Math.cos(a) * 42}%`; // kamerayla aynı yön: doğu sağda, batı solda
  sun.style.bottom = `${x > 18 || x < 6 ? 0 : Math.sin(a) * 76}%`;
  document.body.classList.toggle('night', x > 18.2);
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
  if (S.res) !S.res.ok ? tone([294, 233, 196], 0.2, 'triangle') : S.res.waste ? tone([523, 659, 523], 0.13) : tone([523, 659, 784, 1047], 0.13);
  else tone([659, 784], 0.12);
}

// ---------------------------------------------------------------- parçalar
const coins = (n) => h('span', { class: 'coins', 'aria-label': t('ui.coin', { n }) }, Array.from({ length: n }, () => h('i')));
const thumb = (d) => h('img', { class: 'thumb', src: view.thumb(d), alt: '', draggable: 'false' });
function card(S, q) {
  const again = R.entry(S).again;
  const idea = q.kind === 'idea';
  const key = idea ? `idea.${q.idea}` : q.id;
  const facts = q.kind === 'watch' ? [] : idea ? ['f1', 'f2'] : q.when ? [`f1.${q.when}`, 'f2'] : ['f1', 'f2'];
  return [
    h('div', { class: 'who' }, face(q.who), h('div', {},
      h('b', {}, t(`who.${q.who}`)),
      h('span', { class: `phase p-${q.phase}` }, again ? t('ui.again.badge') : t(`phase.${q.phase}`)))),
    h('h2', { 'data-ga-goal': true }, t(`${key}.title`)),
    h('p', { class: 'need' }, t(q.when ? `${q.id}.need.${q.when}` : `${key}.need`)),
    q.kind === 'watch' ? null : h('ul', { 'aria-label': t('ui.facts') }, facts.map((f) => h('li', {}, t(`${key}.${f}`)))),
    R.entry(S).coach ? h('div', { class: 'coach' }, h('b', {}, t('coach.h')), h('ol', {}, ['1', '2', '3'].map((n) => h('li', {}, t(idea ? `coach.idea.${n}` : `coach.${q.need}.${n}`))))) : null,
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
// Sonucu bir insanın söyleyeceği gibi anlat. Sayı, cümle, ses ve resim aynı sonuç kaydından çıkar.
const sayi = (x) => String(x).replace('.', ',');
function meter(q, res) {
  if (BLOCKED.includes(res.err)) return t('res.blocked');
  if (q.need === 'sicak') return t(res.temp >= R.LIMIT.sicak ? 'res.temp.ok' : res.temp >= 30 ? 'res.temp.warm' : 'res.temp.cold', { v: res.temp });
  if (q.need === 'gece') return res.night ? t(res.ok ? 'res.night.ok' : 'res.night.no', { v: res.night, n: q.hours }) : t('res.night.none');
  if (q.need === 'ogle') return res.dev !== 'ocak' ? t('res.cook.none') : t(res.ok ? 'res.cook.ok' : 'res.cook.no', { v: sayi(res.cook) });
  const [from, to] = R.WHEN[q.when];
  return res.dev !== 'panel' ? t('res.day.none') : t('res.day', { from, to, v: sayi(res.day) });
}
function reason(S, q) {
  const res = S.res;
  if (res.waste) return t(`res.waste.${q.need}`);
  if (res.ok) return t(`${q.id}.ok`);
  if (res.err === 'E_CIHAZ') return t(q.need === 'ogle' ? `err.E_CIHAZ.ogle.${res.dev}` : `err.E_CIHAZ.${q.need}`);
  return t(`err.${res.err}`, { spot: t(`spot.${res.spot}`), v: sayi(res.sun) });
}
function counter(S) {
  const order = R.JOBS.map((j) => j.id);
  return t('ui.task', { n: order.indexOf(R.entry(S).id) + 1, m: order.length }) + (R.entry(S).again ? ` · ${t(R.entry(S).coach ? 'ui.task.coach' : 'ui.task.again')}` : '');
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

  $('level').textContent = S.step === 'intro' || S.step === 'rest' || S.done ? '' : counter(S);
  const known = R.mastered(S);
  $('progress').replaceChildren(...R.JOBS.map((j) => h('li', { class: known.includes(j.id) ? 'ok' : j.id === R.entry(S).id ? 'now' : '' })));
  $('card').replaceChildren(...(['intro', 'done', 'rest'].includes(mode) ? [] : card(S, q).filter(Boolean)));
  const dock = [];
  let fb = '', fbClass = '', goal = '';
  if (mode === 'intro') {
    dock.push(h('div', { class: 'hello' }, face('muhtar'), h('div', {}, h('h2', { 'data-ga-goal': true }, t('intro.h')), h('p', {}, t('intro.p'))), act('start', 'go big', { 'data-ga-prompt': 'start' }, t('ui.start'))));
    goal = t('intro.h');
  } else if (mode === 'rest') {
    dock.push(h('div', { class: 'hello' }, face('muhtar'), h('div', {}, h('h2', { 'data-ga-goal': true }, t('rest.h')), h('p', {}, t('rest.p', { n: known.length, m: R.JOBS.length }))), act('next', 'go big', {}, t('rest.go'))));
    goal = t('rest.h');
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
    dock.push(h('div', { class: 'why' }, h('h2', {}, t('ui.idea.goal')), h('div', {}, R.VERDICTS.map((v) => act(`idea-${v}`, `stamp short ${S.last === v ? 'no' : ''}`, {}, t(`ui.idea.${v}`))))));
    if (S.last) { fb = t(`idea.${q.idea}.v.${S.last}`); fbClass = 'bad'; }
    goal = t(`idea.${q.idea}.title`);
  } else if (mode === 'reason' || mode === 'more') {
    const part = mode === 'reason' ? 'why' : 'more', head = t(mode === 'reason' ? `ui.reason.${R.IDEAS[q.idea].verdict}` : `idea.${q.idea}.q`);
    dock.push(h('div', { class: 'why' }, h('h2', {}, head),
      h('div', {}, R.stamps(S, part).map((w) => act(`why-${w}`, `stamp ${S.last === w ? 'no' : ''}`, {}, t(`idea.${q.idea}.${part}.${w}`))))));
    if (S.last) { fb = t(`idea.${q.idea}.no.${S.last}`); fbClass = 'bad'; }
    else { fb = t(mode === 'reason' ? 'ui.idea.right' : 'ui.idea.right2'); fbClass = 'hint'; }
    goal = head;
  } else if (mode === 'build') {
    dock.push(...tray(S, q));
    if (S.hint) { fb = t(`${q.id}.hint`); fbClass = 'hint'; }
    else if (S.last) fb = t(S.last === 'E_BOSA' ? 'ui.fix.waste' : 'ui.need.change');
    goal = t(`${q.id}.title`);
  } else if (mode === 'result') {
    const res = S.res, mark = res.waste ? 'waste' : res.ok ? 'good' : 'bad';
    const next = S.ti + 1 < S.queue.length || R.willRepeat(S) ? 'ui.next' : 'ui.finish';
    const moved = R.redeal(S); // yer yanlışsa aynı avluda deneme yok
    // Sonuç tek yerde, kişinin hemen altında: sözü, sayı ve neden.
    dock.push(h('div', { class: `result ${mark}` },
      face(q.who, res.ok ? 'ok' : 'no'),
      h('div', { class: 'what' },
        h('h2', {}, t(res.waste ? 'res.waste.h' : res.ok ? 'res.ok.h' : 'res.no.h')),
        h('p', { class: 'quote' }, `“${t(`${q.id}.say.${sayKey(q, res)}`)}”`),
        h('p', { class: 'meter' }, meter(q, res)),
        h('p', { class: 'because', 'data-ga-feedback-text': true }, reason(S, q)),
        moved ? h('p', { class: 'meter' }, t('ui.newyard')) : null),
      h('div', { class: 'acts' },
        !res.ok || res.waste ? act('fix', 'go amber', {}, t(res.waste ? 'ui.fix.noaku' : moved ? 'ui.fix.newyard' : 'ui.fix')) : null,
        res.ok ? (q.why ? act('ask', 'go', {}, t('ui.ask')) : act('next', 'go', {}, t(next))) : null,
        fast || reduced.matches ? null : h('button', { type: 'button', class: 'go ghost', 'data-replay': true }, t('ui.replay')))));
    goal = t(`${q.id}.title`);
  } else if (mode === 'why') {
    const q0 = R.WHY[q.id][0];
    dock.push(h('div', { class: 'why' }, h('h2', {}, t('ui.why')),
      h('div', {}, R.whys(S).map((w) => act(`why-${w}`, `stamp ${S.last === w && w !== q0 ? 'no' : ''}`, {}, t(`${q.id}.why.${w}`))))));
    if (S.last) { fb = t(`${q.id}.no.${S.last}`); fbClass = 'bad'; }
    goal = t('ui.why');
  } else if (mode === 'said') {
    fb = t(q.kind === 'idea' ? `idea.${q.idea}.said` : `${q.id}.said`); fbClass = 'good';
    dock.push(act('next', 'go big', {}, t(S.ti + 1 < S.queue.length || R.willRepeat(S) ? 'ui.next' : 'ui.finish')));
    goal = t(q.kind === 'idea' ? `idea.${q.idea}.title` : `${q.id}.title`);
  } else if (mode === 'done') {
    dock.push(h('div', { class: 'hello end' }, face('muhtar'), h('div', {}, h('h2', {}, t('end.h')), h('p', {}, t('end.p')), h('p', {}, h('b', {}, t('end.good'))), h('p', { class: 'limit' }, t('end.limit'))),
      h('button', { type: 'button', class: 'go big', 'data-ga-restart': true }, t('ui.restart'))));
    goal = t('end.h');
  }
  $('dock').replaceChildren(...dock);
  lastGoal = goal;
  const f = $('feedback');
  f.textContent = fb; f.className = fbClass;
  if (lastAction && fb) f.setAttribute('data-ga-confirmed', lastAction); else f.removeAttribute('data-ga-confirmed');
  $('hint').hidden = !(mode === 'build' && R.hintable(S));
  $('timebox').hidden = !['build', 'why', 'day', 'result'].includes(mode);
  $('slider').disabled = mode !== 'build';
  $('slider').hidden = mode === 'day';
  paint(mode);
}

// 3D sahneyi güncelle, sonra sahnedeki noktalara DOM etiketlerini oturt.
function paint(mode) {
  const S = K.S, q = R.job(S);
  const marks = [];
  const top = $('bar').getBoundingClientRect().bottom, cardBox = $('card').getBoundingClientRect(), dockBox = $('dock').getBoundingClientRect();
  const centered = mode === 'intro' || mode === 'done' || mode === 'rest';
  // Sahne alanı yalnız alttaki raftan etkilenir: üstteki açıklama gökyüzünün üstünde durur, kamera yerinden oynamaz.
  const bottom = centered ? innerHeight * 0.66 : dockBox.height ? dockBox.top : innerHeight - 90;
  const area = { left: cardBox.width ? cardBox.right : 0, top, right: innerWidth, bottom };
  const idea = q.kind === 'idea';
  const evening = mode === 'result' || mode === 'said';
  const job = S.step === 'intro' || mode === 'rest' ? R.jobOf({ id: 'T1', again: 0 })
    : mode === 'done' ? { id: 'final', yard: 'final', who: 'muhtar', occ: [], spots: [], again: 0 } : q;
  const works = mode === 'said' && R.IDEAS[q.idea]?.verdict !== 'olmaz';
  const res = mode === 'done' ? { ok: true, night: 6, solved: true, temp: 58 } : idea && mode !== 'rest' ? { solved: works, night: works && IDEA_NIGHT.includes(q.idea) ? 6 : 0, ok: works, temp: 18 }
    : evening && S.res ? S.res : mode === 'why' || mode === 'day' ? S.res : null;
  view.sync({
    key: `${S.seed}:${job.id}:${job.again}:${job.layout ?? job.idea}:${loaded}:${mode === 'rest' ? 'm' : S.step === 'intro' ? 'i' : 'j'}`,
    job, build: job.kind || job !== q ? null : S.build, res, rings: mode === 'build', area,
    town: S.records.length * 2,
  });
  if (mode === 'day') { /* saati gün akışı sürer */ }
  else if (mode === 'done') setTime(19.6);
  else if (mode === 'rest') setTime(9.5);
  else if (idea) setTime(mode === 'said' ? IDEA_HOUR[q.idea] : 11);
  else if (['result', 'why'].includes(mode)) setTime(endOf(q, S.res));
  else if (mode === 'said') setTime(endHour(q, S.res));
  else if (mode === 'watched') setTime(20);
  else if (mode === 'intro') setTime(9.5);
  else setTime(mode === 'watch' ? 9 : shadowHour);
  view.mood(mode === 'done' || mode === 'rest' ? null : idea ? (mode === 'said' ? (works ? 'happy' : 'still') : null) : evening ? (S.res.ok ? 'happy' : 'sad') : null);

  if (mode === 'build') {
    for (const s of q.spots) {
      const p = view.project(view.spotPoint(s));
      const on = S.build.spot === s.id;
      marks.push(act(`spot-${s.id}`, `spot ${on ? 'on' : ''}`, { 'aria-pressed': String(on), 'aria-label': t('ui.spot', { name: t(`spot.${s.id}`) }), style: `left:${p.x}px;top:${p.y}px` }, t(`spot.${s.id}`)));
    }
  }
  if (mode === 'watched') {
    [['panel', -5.4], ['panelaku', -1.8], ['isitici', 1.8], ['ocak', 5.4]].forEach(([k, x], i) => {
      const p = view.project([x, 0.2, 1.9]);
      marks.push(h('div', { class: `label n${i}`, style: `left:${p.x}px;top:${p.y}px` }, t(`T1.label.${k}`)));
    });
  }
  $('marks').replaceChildren(...marks);
  // Etiketler panellerin altında kalmasın.
  for (const el of $('marks').children) {
    const r = el.getBoundingClientRect();
    let dx = 0, dy = 0;
    if (r.left < area.left + 6) dx = area.left + 6 - r.left;
    if (r.right > innerWidth - 6) dx = innerWidth - 6 - r.right;
    if (r.top < top + 4) dy = top + 4 - r.top;
    if (r.bottom > bottom - 4) dy = bottom - 4 - r.bottom;
    if (dx || dy) { el.style.left = `${parseFloat(el.style.left) + dx}px`; el.style.top = `${parseFloat(el.style.top) + dy}px`; }
  }
  // İki satırlık yol gösterme yazısı yer düğmesini örtmesin.
  const toast = $('feedback').getBoundingClientRect();
  for (const el of $('marks').children) {
    const r = el.getBoundingClientRect();
    if (toast.height && r.top < toast.bottom + 6 && r.bottom > toast.top && r.left < toast.right && r.right > toast.left) el.style.top = `${parseFloat(el.style.top) + toast.bottom + 6 - r.top}px`;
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
$('slider').addEventListener('input', (e) => { shadowHour = Number(e.target.value); setTime(shadowHour); });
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
  else if (a.id.startsWith('why-') || a.id.startsWith('idea-')) S.last ? tone([220, 165], 0.18, 'triangle') : tone([523, 784], 0.12);
  else if (a.id !== 'run') tone([440], 0.07, 'triangle');
  if (a.id === 'next' || (a.id === 'fix' && !S.res)) { shadowHour = 10; $('slider').value = '10'; dayRun = null; }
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
window.__view = { info: () => view.info(), camera: () => view.camera(), time: (x) => setTime(x), shadeAt: (x, z) => view.shadeAt(x, z) }; // yalnız ekran denetimi
window.__GA__ = K.api;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
