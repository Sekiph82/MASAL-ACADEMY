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
let childName = ''; // yalnız ekranda; kayda, kütüğe ve olaylara girmez
const greet = (key) => (childName ? h('p', { class: 'hi' }, t(key, { ad: childName })) : null);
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
const endOf = (q, res) => {
  if (q.kind === 'day') return res && !res.ok ? { sabah: 9.5, ogle: 12.5, ikindi: 15.5, aksam: 18.8 + nightOf(q, res), yarin: 20.2 }[res.at] : 20.2;
  return q.need === 'gece' && res && !res.ok && res.night > 0 ? 18.8 + res.night : endHour(q, res);
};
// Planlanan günde lambaların yandığı saat: aküde kalan pay kadar.
const nightOf = (q, res) => (res.ok ? 6 : Math.floor((5 * res.lamp) / q.day.lamp));
const BLOCKED = ['E_ULASIM', 'E_YOL', 'E_ONARIM'];
const errText = (res) => (res.err === 'E_YON' && res.dir === 'kuzey' ? 'err.E_YON.repair' : `err.${res.err}`);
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
const phaseBadge = (S, q) => h('span', { class: `phase p-${q.phase}` }, R.entry(S).again ? t('ui.again.badge') : t(`phase.${q.phase}`));
const whoHead = (S, q) => h('div', { class: 'who' }, face(q.who), h('div', {}, h('b', {}, t(`who.${q.who}`)), phaseBadge(S, q)));
const coachBox = (keys) => h('div', { class: 'coach' }, h('b', {}, t('coach.h')), h('ol', {}, keys.map((k) => h('li', {}, t(k)))));
const sayi1 = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
// Ölçüm fişi: bozuk düzenin ne yaptığını gösteren sayılar (hepsi kural kaydından).
function sheet(q) {
  const r = R.runSystem(q, R.broken(q, q.at));
  const lines = [t('sheet.dev', { v: t(`dev.${r.dev}`) })];
  if (q.need === 'gece') lines.push(t('sheet.need.gece', { n: q.hours }));
  if (q.need === 'gunduz') { const [from, to] = R.WHEN[q.when]; lines.push(t('sheet.need.gunduz', { from, to })); }
  if (r.dev !== 'ocak') lines.push(t('sheet.dir', { v: t(`dir.${r.dir}`) }));
  lines.push(t('sheet.sun', { v: sayi1(r.sun) }));
  if (r.output !== null) lines.push(t('sheet.output', { v: r.output }));
  if (q.need === 'sicak') lines.push(t('sheet.temp', { v: r.temp }));
  if (q.need === 'ogle') lines.push(t('sheet.cook', { v: sayi1(r.cook) }));
  if (q.need === 'gece') lines.push(!r.aku ? t('sheet.aku.none') : r.old ? t('sheet.aku.old', { v: r.night, n: R.lampHours(r.share) }) : t('sheet.aku', { v: r.night }));
  return h('div', { class: 'sheet' }, h('b', {}, t('ui.sheet')), h('ul', {}, lines.map((x) => h('li', {}, x))));
}
function card(S, q) {
  const again = R.entry(S).again;
  const idea = q.kind === 'idea';
  if (q.kind === 'repair') {
    const seen = S.step !== 'look' || !!S.res;
    return [whoHead(S, q), h('h2', { 'data-ga-goal': true }, t(`${q.spec}.title`)), h('p', { class: 'need' }, t(`${q.spec}.need`)),
      seen ? sheet(q) : h('p', { class: 'wait' }, t('ui.sheet.wait')),
      R.entry(S).coach ? coachBox(['coach.repair.1', 'coach.repair.2', 'coach.repair.3']) : null];
  }
  if (q.kind === 'day') {
    const d = q.day, facts = [t('day.f1', { cap: d.cap, b0: d.b0 }), t('day.f2'), t('day.f3', { lamp: d.lamp }),
      d.cards.includes('sut') ? t('day.f4') : null, d.cards.includes('firin') ? t('day.f5') : null, t('day.f6')].filter(Boolean);
    return [whoHead(S, q), h('h2', { 'data-ga-goal': true }, t(`${q.spec}.title`)), h('p', { class: 'need' }, t(`${q.spec}.need`)),
      h('ul', { 'aria-label': t('ui.facts') }, facts.map((f) => h('li', {}, f))),
      R.entry(S).coach ? coachBox(['coach.day.1', 'coach.day.2', 'coach.day.3']) : null];
  }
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
  const order = R.levelJobs(S.lv || 0).map((j) => j.id);
  return t('ui.task', { n: order.indexOf(R.entry(S).id) + 1, m: order.length }) + (R.entry(S).again ? ` · ${t(R.entry(S).coach ? 'ui.task.coach' : R.job(S).kind === 'day' ? 'ui.task.again.day' : 'ui.task.again')}` : '');
}
// ---------------------------------------------------------------- onarım ve gün planı
function repairDock(S, q) {
  const on = S.fix.tools;
  const tools = Object.values(R.TOOLS).map((x) => act(`tool-${x}`, `toolbtn ${on.includes(x) ? 'on' : ''}`, { 'aria-pressed': String(on.includes(x)) }, t(`tool.${x}`)));
  const devs = on.includes('degis') ? h('div', { class: 'devrow' }, R.DEVICES.filter((d) => d !== R.broken(q, q.at).dev).map((d) => act(`dev-${d}`, `toolbtn dev ${S.fix.dev === d ? 'on' : ''}`, { 'aria-pressed': String(S.fix.dev === d) }, t(`dev.${d}`)))) : null;
  const need = !on.length ? 'ui.tool.pick' : on.includes('tasi') && !S.fix.spot ? 'ui.tool.spot' : on.includes('degis') && !S.fix.dev ? 'ui.tool.dev' : 'ui.need.change';
  const run = R.ready(S) ? act('run', 'go big', {}, h('i', { class: 'sunicon' }), t('ui.run'))
    : h('button', { type: 'button', class: 'go big', disabled: true }, t(need));
  return [h('div', { class: 'fixbox' }, devs, h('div', { class: 'toolgrid' }, tools)), run];
}
function planner(S, q, flow) {
  const d = q.day, build = !flow;
  const cols = R.SLOTS.map((slot, i) => {
    const sky = i < 3 ? d.w[i] : slot === 'aksam' ? 'yok' : 'yarin';
    const chips = d.cards.filter((c) => S.plan[c] === slot).map((c) => h('i', { class: 'chip' }, `${t(`card.${c}`)} ${R.CARDS[c].c}`));
    const block = flow?.blocks[i];
    const inner = [h('b', {}, t(`slot.${slot}`)), h('span', { class: `sky s-${sky}` }, h('i'), t(`sky.${sky}`), i < 3 ? ` +${R.SUN[sky]}` : ''), h('span', { class: 'chips' }, chips),
      block ? h('em', { class: block.short ? 'low' : '' }, t('ui.plan.bat', { v: block.bat })) : null];
    return build ? act(`slot-${slot}`, `slot ${flow?.at === slot ? 'bad' : ''}`, { disabled: !S.pick }, inner) : h('div', { class: `slot ${flow.at === slot ? 'bad' : ''}` }, inner);
  });
  if (!build) return h('div', { class: 'strip' }, cols);
  const cards = d.cards.map((c) => act(`card-${c}`, `jobcard ${S.pick === c ? 'on' : ''} ${S.plan[c] ? 'placed' : ''}`, { 'aria-pressed': String(S.pick === c) },
    h('b', {}, t(`card.${c}`)), h('small', {}, `${t('ui.units', { v: R.CARDS[c].c })}${S.plan[c] ? ` · ${t(`slot.${S.plan[c]}`)}` : ''}`)));
  const run = R.ready(S) ? act('run', 'go big', {}, h('i', { class: 'sunicon' }), t('ui.plan.run'))
    : h('button', { type: 'button', class: 'go big', disabled: true }, t(S.pick ? 'ui.plan.slot' : 'ui.plan.pick'));
  return h('div', { class: 'planner' }, h('div', { class: 'cards' }, cards, h('span', { class: 'batnow' }, t('ui.plan.now', { v: d.b0 }))), h('div', { class: 'planrow' }, h('div', { class: 'strip' }, cols), run));
}
// Onarım ve gün sonuçları: tek kutuda ne oldu, sayı ve neden.
function extraResult(S, q) {
  const res = S.res, mark = res.waste ? 'waste' : res.ok ? 'good' : 'bad', next = S.ti + 1 < S.queue.length || R.willRepeat(S) || (S.lv || 0) + 1 < R.LEVELS.length ? 'ui.next' : 'ui.finish';
  let say, meterText, because, fixText;
  if (q.kind === 'repair') {
    say = t(res.ok ? 'repair.say.ok' : 'repair.say.no');
    meterText = meter(q, res);
    because = res.waste ? t('res.waste.repair') : res.ok ? t(`repair.ok.${q.need}`)
      : res.err === 'E_CIHAZ' ? t(q.need === 'ogle' ? `err.E_CIHAZ.ogle.${res.dev}` : `err.E_CIHAZ.${q.need}`) : t(errText(res), { spot: t(`spot.${res.spot}`), v: sayi1(res.sun) });
    fixText = res.waste ? 'ui.fix.extra' : 'ui.fix';
  } else {
    const b = res.blocks, waited = Object.values(S.plan).includes('yarin'), spill = b.reduce((a, x) => a + x.spill, 0);
    const emptied = b.some((x) => x.short);
    say = t(res.ok ? 'G.say.ok' : res.err === 'E_ERTELE' ? 'G.say.wait' : res.err === 'E_GEC' ? 'G.say.late' : res.err === 'E_BEKLEMEZ' ? 'G.say.left' : emptied ? 'G.say.no' : 'G.say.lamp');
    meterText = t('res.plan.bat', { a: b[0].bat, b: b[1].bat, c: b[2].bat, d: b[3].bat }) + (spill ? ` ${t('res.plan.spill', { v: spill })}` : '');
    because = res.ok ? t(waited ? 'res.day.okw' : 'res.day.ok') : t(`err.${res.err}`, { slot: t(`slot.${res.at}`), card: (res.cards || []).map((c) => t(`card.${c}`)).join(', '), by: res.by === undefined ? '' : t(`slot.${R.SLOTS[res.by]}`) });
    fixText = 'ui.fix';
  }
  return h('div', { class: `result ${mark}` },
    face(q.who, res.ok ? 'ok' : 'no'),
    h('div', { class: 'what' },
      h('h2', {}, t(res.waste ? 'res.waste.h' : res.ok ? 'res.ok.h' : 'res.no.h')),
      h('p', { class: 'quote' }, `“${say}”`), h('p', { class: 'meter' }, meterText),
      h('p', { class: 'because', 'data-ga-feedback-text': true }, because)),
    h('div', { class: 'acts' },
      !res.ok || res.waste ? act('fix', 'go amber', {}, t(fixText)) : null,
      res.ok ? act('next', 'go', {}, t(next)) : null,
      fast || reduced.matches ? null : h('button', { type: 'button', class: 'go ghost', 'data-replay': true }, t('ui.replay'))));
}

// ---------------------------------------------------------------- ekran
let lastAction = null, lastGoal = '';
function render() {
  const S = K.S, q = R.job(S);
  const running = S.step === 'result' || S.step === 'watched' || (S.step === 'look' && !!S.res);
  const dayKey = `${S.seed}:${S.lv}:${S.ti}:${S.tries}:${S.step}`;
  if (running) startDay(dayKey, 7, S.step === 'watched' ? 20 : endOf(q, S.res), S.step === 'watched' ? 9000 : 7500);
  else if (S.step !== 'why' && S.step !== 'said') dayRun = null;
  const inDay = running && dayRun && !dayRun.done;
  const lv = S.lv || 0;
  const mode = S.done ? 'done' : inDay ? 'day' : S.step;
  document.body.dataset.mode = mode; document.body.dataset.job = q.id;

  $('level').textContent = ['intro', 'rest', 'levelend'].includes(S.step) || S.done ? t(`lv.${lv + 1}`) : `${t(`lv.${lv + 1}`).split(':')[0]} · ${counter(S)}`;
  const known = R.mastered(S), jobs = R.levelJobs(lv);
  $('progress').replaceChildren(...jobs.map((j) => h('li', { class: known.includes(j.id) ? 'ok' : j.id === R.entry(S).id ? 'now' : '' })));
  $('card').replaceChildren(...(['intro', 'done', 'rest', 'levelend'].includes(mode) ? [] : card(S, q).filter(Boolean)));
  const dock = [];
  let fb = '', fbClass = '', goal = '';
  if (mode === 'intro') {
    const key = lv ? `lv${lv}` : 'intro';
    dock.push(h('div', { class: 'hello' }, face('muhtar'), h('div', {}, greet('ui.hi'), h('h2', { 'data-ga-goal': true }, t(`${key}.h`)), h('p', {}, t(`${key}.p`))), act('start', 'go big', { 'data-ga-prompt': 'start' }, t(lv ? 'le.go' : 'ui.start'))));
    goal = t(`${key}.h`);
  } else if (mode === 'levelend') {
    dock.push(h('div', { class: 'hello' }, face('muhtar'), h('div', {}, h('h2', { 'data-ga-goal': true }, t(`le${lv}.h`)), h('p', {}, t(`le${lv}.p`))), act('next', 'go big', {}, t('le.go'))));
    goal = t(`le${lv}.h`);
  } else if (mode === 'look') {
    if (!S.res) dock.push(act('run', 'go big', { 'data-ga-prompt': 'run' }, h('i', { class: 'sunicon' }), t('ui.look')));
    else {
      // gün yürüdü: ne olduğu görünür, neden henüz söylenmez
      dock.push(h('div', { class: 'result bad' }, face(q.who, 'no'), h('div', { class: 'what' }, h('h2', {}, t('res.look.h')), h('p', { class: 'quote' }, `“${t('repair.say.no')}”`), h('p', { class: 'meter' }, meter(q, S.res))),
        h('div', { class: 'acts' }, act('next', 'go', {}, t('ui.diagnose')), fast || reduced.matches ? null : h('button', { type: 'button', class: 'go ghost', 'data-replay': true }, t('ui.replay')))));
      fb = t('res.look'); fbClass = 'hint';
    }
    goal = t(`${q.spec}.title`);
  } else if (mode === 'rest') {
    dock.push(h('div', { class: 'hello' }, face('muhtar'), h('div', {}, h('h2', { 'data-ga-goal': true }, t('rest.h')), h('p', {}, t('rest.p', { n: known.length, m: R.JOBS.length }))), act('next', 'go big', {}, t('rest.go'))));
    goal = t('rest.h');
  } else if (mode === 'watch') {
    fb = t('T1.ready'); fbClass = 'hint';
    dock.push(act('run', 'go big', { 'data-ga-prompt': 'run' }, h('i', { class: 'sunicon' }), t('ui.run')));
    goal = t('T1.need');
  } else if (mode === 'diagnose') {
    dock.push(h('div', { class: 'why causes' }, h('h2', {}, t(S.fix.found.length ? 'ui.diagnose.h2' : 'ui.diagnose.h')),
      h('div', {}, R.actions(S).filter((a) => a.id.startsWith('cause-')).map((a) => { const f = a.id.slice(6); return act(a.id, `stamp small ${S.last === f ? 'no' : ''} ${S.fix.found.includes(f) ? 'found' : ''}`, {}, t(`cause.${f}`)); }))));
    if (S.last) { fb = t(`tani.no.${S.last}`); fbClass = 'bad'; }
    goal = t(`${q.spec}.title`);
  } else if (mode === 'plan') {
    dock.push(planner(S, q, null));
    if (S.hint) { fb = t('G.hint'); fbClass = 'hint'; }
    goal = t(`${q.spec}.title`);
  } else if (mode === 'day') {
    dock.push(h('button', { type: 'button', class: 'go ghost', 'data-skip': true }, t('ui.skip')));
    if (q.kind === 'day') dock.unshift(planner(S, q, S.res));
    goal = t(`${q.spec || q.id}.title`);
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
  } else if (mode === 'build' && q.kind === 'repair') {
    dock.push(...repairDock(S, q));
    if (S.hint) { fb = t(`hint.${q.faults[0]}`); fbClass = 'hint'; }
    goal = t(`${q.spec}.title`);
  } else if (mode === 'build') {
    dock.push(...tray(S, q));
    if (S.hint) { fb = t(`${q.id}.hint`); fbClass = 'hint'; }
    else if (S.last) fb = t(S.last === 'E_BOSA' ? 'ui.fix.waste' : 'ui.need.change');
    goal = t(`${q.id}.title`);
  } else if (mode === 'result' && (q.kind === 'repair' || q.kind === 'day')) {
    if (q.kind === 'day') dock.push(h('div', { class: 'resultstack' }, planner(S, q, S.res), extraResult(S, q)));
    else dock.push(extraResult(S, q));
    goal = t(`${q.spec}.title`);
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
    dock.push(h('div', { class: 'hello end' }, face('muhtar'), h('div', {}, greet('ui.bye'), h('h2', {}, t('end.h')), h('p', {}, t('end.p')), h('p', {}, h('b', {}, t('end.good'))), h('p', { class: 'limit' }, t('end.limit'))),
      h('button', { type: 'button', class: 'go big', 'data-ga-restart': true }, t('ui.restart'))));
    goal = t('end.h');
  }
  $('dock').replaceChildren(...dock);
  lastGoal = goal;
  const f = $('feedback');
  f.textContent = fb; f.className = fbClass;
  if (lastAction && fb) f.setAttribute('data-ga-confirmed', lastAction); else f.removeAttribute('data-ga-confirmed');
  $('hint').hidden = !(['build', 'plan'].includes(mode) && R.hintable(S));
  $('timebox').hidden = !['build', 'why', 'day', 'result', 'look', 'diagnose', 'plan'].includes(mode);
  $('slider').disabled = !['build', 'diagnose', 'plan'].includes(mode);
  $('slider').hidden = mode === 'day';
  paint(mode);
}

// 3D sahneyi güncelle, sonra sahnedeki noktalara DOM etiketlerini oturt.
function paint(mode) {
  const S = K.S, q = R.job(S);
  const marks = [];
  const top = $('bar').getBoundingClientRect().bottom, cardBox = $('card').getBoundingClientRect(), dockBox = $('dock').getBoundingClientRect();
  const centered = ['intro', 'done', 'rest', 'levelend'].includes(mode);
  // Sahne alanı yalnız alttaki raftan etkilenir: üstteki açıklama gökyüzünün üstünde durur, kamera yerinden oynamaz.
  const bottom = centered ? innerHeight * 0.66 : dockBox.height ? dockBox.top : innerHeight - 90;
  const area = { left: cardBox.width ? cardBox.right : 0, top, right: innerWidth, bottom };
  const idea = q.kind === 'idea';
  const evening = mode === 'result' || mode === 'said' || (mode === 'look' && !!S.res);
  const calm = ['rest', 'levelend'].includes(mode) || S.step === 'intro';
  const job = calm ? R.jobOf({ id: 'T1', again: 0 })
    : mode === 'done' ? { id: 'final', yard: 'final', who: 'muhtar', occ: [], spots: [], again: 0 } : q;
  const works = mode === 'said' && R.IDEAS[q.idea]?.verdict !== 'olmaz';
  const res = mode === 'done' ? { ok: true, night: 6, solved: true, temp: 58 } : idea && mode !== 'rest' ? { solved: works, night: works && IDEA_NIGHT.includes(q.idea) ? 6 : 0, ok: works, temp: 18 }
    : evening && S.res ? S.res : mode === 'why' || mode === 'day' ? S.res : null;
  let build = job.kind || job !== q ? null : S.build, shown = res;
  if (job === q && q.kind === 'repair') {
    const sys = ['build', 'result', 'day'].includes(mode) && S.step !== 'look' ? R.repaired(q, q.at, S.fix) : R.broken(q, q.at);
    build = { ...sys };
    shown = ['result', 'day'].includes(mode) || (mode === 'look' && S.res) ? S.res : null;
  }
  if (job === q && q.kind === 'day') {
    build = { dev: 'panel', spot: 'sol', aku: true, dir: 'guney' };
    shown = S.res && ['result', 'day'].includes(mode) ? { ok: S.res.ok, night: nightOf(q, S.res), temp: 18, dev: 'panel', day: 0 } : null;
  }
  view.sync({
    key: `${S.seed}:${job.id}:${job.again}:${job.layout ?? job.idea}:${loaded}:${calm ? mode : 'j'}`,
    job, build, res: shown, rings: mode === 'build' && (q.kind !== 'repair' || S.fix.tools.includes('tasi')), area,
    town: S.records.length * 2,
  });
  if (mode === 'day') { /* saati gün akışı sürer */ }
  else if (mode === 'done') setTime(19.6);
  else if (mode === 'rest' || mode === 'levelend') setTime(9.5);
  else if (idea) setTime(mode === 'said' ? IDEA_HOUR[q.idea] : 11);
  else if (['result', 'why'].includes(mode) || (mode === 'look' && S.res)) setTime(endOf(q, S.res));
  else if (mode === 'said') setTime(endHour(q, S.res));
  else if (mode === 'watched') setTime(20);
  else if (mode === 'intro') setTime(9.5);
  else setTime(mode === 'watch' ? 9 : shadowHour);
  view.mood(['done', 'rest', 'levelend'].includes(mode) ? null : idea ? (mode === 'said' ? (works ? 'happy' : 'still') : null) : evening ? (S.res.ok ? 'happy' : 'sad') : null);

  if (mode === 'build' && (q.kind !== 'repair' || S.fix.tools.includes('tasi'))) {
    for (const s of q.spots) {
      if (q.kind === 'repair' && s.id === q.at) continue;
      const p = view.project(view.spotPoint(s));
      const on = (q.kind === 'repair' ? S.fix.spot : S.build.spot) === s.id;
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
const load = (snap) => { if (R.validSave(snap)) K.api.restore(R.upgrade(snap)); };
bridge.on('init', (p) => {
  muted = !!p.muted; childName = String(p.profile?.nickname || '').trim(); muted ||= !!read(PREF)?.muted; syncMute(); load(p.savedSnapshot);
  const to = p.startLevelId && R.goLevel(K.api.snapshot(), p.startLevelId);
  if (to) { K.api.restore(to); relay(to.events); }
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; if (muted) window.speechSynthesis?.cancel(); syncMute(); });
bridge.on('pause', () => { window.speechSynthesis?.cancel(); store(); });

function onStep(a) {
  const S = K.S;
  if (a.id === 'listen') { speak(`${$('card').textContent} ${lastGoal}. ${$('feedback').textContent}`); return; }
  lastAction = a.id;
  if (a.id.startsWith('dev-')) tone([330, 494], 0.06, 'triangle');
  else if (a.id.startsWith('spot-')) tone([523], 0.07, 'triangle');
  else if (a.id === 'aku' || a.id === 'turn') tone([262, 392], 0.06, 'square', 0.04);
  else if (a.id.startsWith('tool-') || a.id.startsWith('card-')) tone([330, 494], 0.06, 'triangle');
  else if (a.id.startsWith('slot-')) tone([523], 0.07, 'triangle');
  else if (a.id.startsWith('why-') || a.id.startsWith('idea-') || a.id.startsWith('cause-')) S.last ? tone([220, 165], 0.18, 'triangle') : tone([523, 784], 0.12);
  else if (a.id !== 'run') tone([440], 0.07, 'triangle');
  if (a.id === 'next' || a.id === 'start' || (a.id === 'fix' && !S.res)) { shadowHour = 10; $('slider').value = '10'; dayRun = null; }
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
