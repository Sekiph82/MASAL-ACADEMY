// Buluş Atölyesi — görünüm. Kurallar rules.js'te; burada yalnız sahneler, dokunma/sürükleme, ses, kayıt ve MASAL köprüsü.
import { create as create3d } from './view3d.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, K = window.GAKernel(R), icon = window.MASAL_ICONS;
const $ = (id) => document.getElementById(id);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const SAVE = 'masal.G06-07-01.kayit', PREF = 'masal.G06-07-01.ayar';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let muted = !!read(PREF)?.muted;
const view3d = params.has('no3d') ? null : create3d({ canvas: $('gl'), reduced });
document.body.classList.toggle('no3d', !view3d);
document.documentElement.dataset.view = view3d ? '3d' : '2d';

const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === false || v === undefined) continue;
    if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter((x) => x !== null && x !== false && x !== undefined));
  return e;
};
const act = (id, cls, attrs, ...kids) => h('button', { type: 'button', class: cls, 'data-ga-action': id, ...attrs }, ...kids);
const img = (name, cls, attrs = {}) => h('img', { src: `assets/${name}.webp`, class: cls, alt: '', draggable: 'false', ...attrs });
const face = (who) => h('i', { class: 'face' }, img(who));
const has = (key) => { try { t(key); return true; } catch { return false; } };

// ---------------------------------------------------------------- ses
let audio = null;
function tone(freqs, dur = 0.11, type = 'sine') {
  if (muted) return;
  try {
    audio = audio || new AudioContext();
    freqs.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * dur;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.08, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
      o.connect(g).connect(audio.destination); o.start(at); o.stop(at + dur);
    });
  } catch { /* ses yoksa oyun sürer */ }
}
function speak(text) {
  if (muted || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u);
}
function syncMute() { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.unmute' : 'ui.mute'); }

// ---------------------------------------------------------------- cihaz resmi
const PARTS = ['algilayici', 'beyin', 'guc', 'baglanti', 'hafiza', 'cikti'];
function deviceImg(build, cls = '') {
  if (view3d) return h('img', { class: `dev ${cls}`, src: view3d.thumb(build), alt: t('ui.device'), draggable: 'false' });
  return h('span', { class: `dev flat ${cls}`, role: 'img', 'aria-label': t('ui.device') },
    ['govde', ...PARTS].filter((k) => build[k] && build[k] !== 'yok' && build[k] !== 'hyok').map((k) => h('i', { html: icon(build[k]) })));
}
const builtOf = (id) => R.solutions(R.JOBS.find((q) => q.id === id))[0];

// ---------------------------------------------------------------- tezgâh
function brief(S, q) {
  const facts = [1, 2, 3].map((i) => `${q.id}.f${i}`).filter(has);
  return [
    h('div', { class: 'who' }, face(q.id === 'T3' ? 'elif' : q.who), h('div', {}, h('b', {}, t(`${q.id}.who`)), h('span', { class: `phase p-${q.phase}` }, t(`ui.phase.${q.phase}`)))),
    h('p', { class: 'need' }, t(`${q.id}.need`)),
    h('h2', {}, t('ui.facts')),
    h('ul', {}, facts.map((k) => h('li', {}, t(k)))),
    S.last ? h('div', { class: 'last' }, h('b', {}, t('ui.lastTry')), h('p', {}, S.lastText || '')) : null,
  ];
}
let info = null; // hazır takılı parçaya dokununca açıklaması okunur
function bench(S, q) {
  const slots = R.SLOTS.filter((k) => S.build[k] || q.open.includes(k));
  const sockets = slots.map((k) => {
    const open = q.open.includes(k), m = S.build[k];
    const kids = [h('span', { class: 'slot' }, t(`slot.${k}`)),
      h('span', { class: 'pad', 'data-part': m || null, 'data-slot': k, 'data-key': `s-${k}` }, m && !view3d ? h('i', { html: icon(m) }) : null),
      h('span', { class: 'name' }, m ? t(`m.${m}`) : t('ui.empty')),
      open ? null : h('span', { class: 'ready' }, t('ui.fixed'))];
    return open
      ? act(`bay-${k}`, `cell socket ${S.bay === k ? 'on' : ''} ${m ? 'full' : ''}`, { 'aria-label': t('ui.pick', { slot: t(`slot.${k}`) }), 'aria-pressed': String(S.bay === k) }, ...kids)
      : h('button', { type: 'button', class: 'cell socket fixed', 'data-info': m }, ...kids);
  });
  const options = R.tray(S, S.bay).map((m) => {
    const used = S.build[S.bay] === m;
    const kids = [h('span', { class: 'pad', 'data-part': used ? null : m, 'data-slot': S.bay, 'data-key': `t-${m}` }, !used && !view3d ? h('i', { html: icon(m) }) : null),
      h('b', {}, t(`m.${m}`)), h('small', {}, t(`d.${m}`))];
    return used ? h('div', { class: 'cell part used' }, ...kids) : act(`put-${m}`, 'cell part', { 'data-drag': m, 'data-slot': S.bay }, ...kids);
  });
  return h('div', { class: 'bench', 'data-ga-world-surface': true },
    h('div', { class: `board n${slots.length}`, 'data-ga-world-surface': true }, sockets),
    h('div', { class: 'traybar' }, h('b', {}, t('ui.pick', { slot: t(`slot.${S.bay}`) })), h('span', {}, info ? `${t(`m.${info}`)}: ${t(`d.${info}`)}` : t('ui.dragHint'))),
    h('div', { class: `tray n${options.length}`, 'data-ga-world-surface': true }, options));
}

// ---------------------------------------------------------------- dünya
const actor = (name, x, b, height, cls = '') => img(name, `actor ${cls}`, { style: `left:${x}%;bottom:${b}%;height:${height}%`, 'data-actor': name });
const at = (x, b, cls, ...kids) => h('div', { class: cls, style: `left:${x}%;bottom:${b}%` }, ...kids);
function phone(q, ev, b) {
  const msg = R.picture(q, b, ev).message, got = msg === 'got', undelivered = msg === 'stuck';
  return h('div', { class: `phone ${got ? 'got' : undelivered ? 'undelivered' : ''}` }, face(q.id === 'T3' ? 'elif' : q.who),
    h('div', {}, h('small', {}, t('ui.phone', { who: t(`who.${q.id}`) })), h('b', {}, got ? t(`msg.${q.id}`) : t(undelivered ? 'ui.lost' : 'ui.nomsg'))));
}
// Kişinin üstüne takılan gövde: bileklik, gözlük, başlık, tasma.
const WEAR = {
  bileklik: '<svg viewBox="0 0 60 34"><ellipse cx="30" cy="17" rx="24" ry="11" fill="none" stroke="#1f3a37" stroke-width="8"/><rect x="19" y="18" width="22" height="14" rx="4" fill="#2fbf9b" stroke="#fff" stroke-width="2"/></svg>',
  gozluk: '<svg viewBox="0 0 80 30"><g fill="#9fe8ff66" stroke="#1d1830" stroke-width="4"><rect x="6" y="6" width="28" height="19" rx="9"/><rect x="46" y="6" width="28" height="19" rx="9"/></g><path d="M34 13q6-6 12 0M6 12L0 8M74 12l6-4" fill="none" stroke="#1d1830" stroke-width="4"/></svg>',
  baslik: '<svg viewBox="0 0 80 40"><rect x="4" y="5" width="72" height="30" rx="14" fill="#2a2440" stroke="#8f86b8" stroke-width="4"/><path d="M14 16h52" stroke="#6fd0ff" stroke-width="4"/></svg>',
  tasma: '<svg viewBox="0 0 70 50"><path d="M6 8q28 34 58 4" fill="none" stroke="#b7352b" stroke-width="10" stroke-linecap="round"/><rect x="24" y="24" width="22" height="18" rx="5" fill="#2fbf9b" stroke="#fff" stroke-width="3"/></svg>',
};
const when = (q, src) => (has(`${q.id}.t.${src.id}`) ? t(`${q.id}.t.${src.id}`) : t('ui.day', { n: src.day }));
// Yalnız simulate() sonucundaki olay çizilir: yazının söylemediği hiçbir şey sahnede olmaz.
function world(q, b, res, k) {
  const ev = res && !res.fit ? res.events[k] || null : null;
  const src = ev ? q.events.find((e) => e.id === ev.id) : null;
  const P = R.picture(q, b, ev), acted = !!P.does;
  const out = b.cikti, W = h('div', { class: `world w-${q.scene} ${ev ? 'r-' + ev.r : ''}`, style: `--bg:url(assets/bg-${q.scene}.webp)`, 'data-event': ev ? ev.id : '', 'data-ga-world-surface': true });
  const add = (...x) => W.append(...x.filter(Boolean));
  let dev = [50, 8, 20], follow = false, wear = null, inset = null; // cihazın yeri: [x, alt, genişlik]
  const id = ev?.id;
  if (q.id === 'T1') {
    // Su, cihazdan saksının üstüne akar.
    if (out === 'pompa') add(h('div', { class: `hose ${acted ? 'on' : ''}`, html: '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="pipe" d="M27 84 C 38 92, 42 70, 43 52 S 50 38, 54 44"/><path class="flow" d="M27 84 C 38 92, 42 70, 43 52 S 50 38, 54 44"/></svg>' }));
    if (acted && out === 'pompa') add(h('div', { class: 'water', style: 'left:52.5%;bottom:40%' }, Array.from({ length: 9 }, (_, i) => h('i', { style: `--i:${i}` }))));
    const wet = id === 'hotwet' || id === 'rain';
    const watered = acted && out === 'pompa';
    add(actor(!ev ? 'basil' : watered ? (wet ? 'basil-wet' : 'basil') : wet ? 'basil' : 'basil-dry', 56, 9, 46));
    if (id === 'rain') add(h('i', { class: 'rain' }));
    dev = [27, 8, 27];
  } else if (q.id === 'T2') {
    const level = id === 'low' ? 26 : id === 'empty' ? 7 : 82;
    add(h('div', { class: 'tank', style: `--level:${level}%`, 'data-level': level }, h('i', {})), actor('basil', 66, 8, 36), phone(q, ev, b));
    dev = [27, 53, 20];
  } else if (q.id === 'T3') {
    if (id === 'sit') add(actor('dede-sit', 30, 7, 50));
    else if (id === 'fallhome') add(actor('dede-fall', 36, 6, 40));
    else if (id === 'fallyard') add(actor('dede-fall', 58, 8, 40));
    else add(actor('dede', 44, 8, 54));
    if (id === 'cup') add(at(62, 9, 'cup', h('i', {}), h('i', {}), h('i', {})));
    add(phone(q, ev, b));
    if (id === 'fallyard') W.style.setProperty('--bg', 'url(assets/bg-garden.webp)');
    follow = b.govde !== 'kutu';
    if (follow) wear = { sit: [31, 32], fallhome: [23, 14], fallyard: [45, 16] }[id] || [38, 37];
    if (!follow && id === 'fallyard') inset = t('ui.boxHome');
    dev = follow || inset ? [88, 6, 17] : [11, 40, 17];
    if (!follow && !inset) add(at(11, 39, 'ledge'));
  } else if (q.id === 'T4') {
    const waiting = !(ev && ev.r === 'right' && id === 'bus12');
    if (id === 'bus7' || id === 'bus12') add(h('div', { class: 'bus', 'data-actor': 'bus' }, img('bus', ''), h('b', {}, id === 'bus7' ? '7' : '12')));
    if (id === 'truck') add(actor('truck', 64, 21, 30));
    add(actor(waiting ? 'sevda' : 'sevda-walk', waiting ? 28 : 40, 5, 52));
    dev = [10, 22, 18];
    if (acted && out === 'hoparlor') add(at(20, 60, 'say', t(`say.${id}`)));
    if (ev && ev.r === 'vague') add(at(20, 60, 'say', out === 'hoparlor' ? t('say.some') : '?'));
    if (ev && ev.r === 'unheard' && out === 'ekran') add(at(20, 60, 'screen', id === 'bus7' ? '7' : '12'));
  } else if (q.id === 'T5') {
    const full = id === 'full' || id === 'again';
    add(actor(full ? 'bin-full' : 'bin', 36, 10, full ? 45 : 41), phone(q, ev, b));
    dev = [57, 9, 24];
  } else if (q.id === 'T6') {
    const walking = id === 'walk', window_ = id === 'window';
    const real = acted && out === 'ar';
    add(actor('skeleton', 55, 33, 46));
    if (real) add(actor('dino', 55, 33, 46, 'ar'));
    if (P.stray) add(actor('dino', window_ ? 30 : 68, window_ ? 52 : 38, window_ ? 22 : 40, 'ar stray'));
    if (P.covered) add(h('div', { class: P.covered === 'virtual' ? 'virtual' : 'virtual dark' }, P.covered === 'virtual' ? img('dino', '') : null));
    add(actor('efe', walking ? 66 : window_ ? 30 : 17, 5, 46));
    if (walking) add(actor('bench', 77, 4, 24));
    if (walking && ev.r === 'covered') add(at(72, 46, 'say', t('say.bump')));
    follow = b.govde !== 'kutu';
    if (follow) wear = [walking ? 66 : window_ ? 30 : 17, b.govde === 'gozluk' ? 41 : 43];
    dev = follow ? [88, 6, 16] : [90, 10, 15];
    if (acted && out === 'hoparlor') add(at(dev[0], dev[1] + 16, 'arcs'));
  } else if (q.id === 'T7') {
    const pos = { over: [76, 14, 36], far: [84, 28, 24], vet: [76, 14, 36] }[id] || [44, 8, 44];
    if (id !== 'vet') add(h('div', { class: 'fence' }), at(61, 3, 'tag', t('ui.fence')));
    if (id !== 'vet') add(actor('cow', pos[0], pos[1], pos[2]), actor('hatice', 25, 5, 46));
    else add(actor('vet', 30, 0, 62), at(66, 30, `screenview ${P.route ? 'ok' : 'none'}`, h('small', {}, t('vet.screen')), h('i', { class: P.route ? 'route' : 'blank' }), h('b', {}, t(P.route ? 'vet.ok' : 'vet.no'))));
    add(phone(q, id === 'vet' ? null : ev, b));
    follow = b.govde === 'tasma' && id !== 'vet';
    // Boyun: sola bakan ineğin göğsünün üstü.
    if (follow) wear = [pos[0] - pos[2] * 0.14, pos[1] + pos[2] * 0.43];
    dev = [91, 6, 16];
    if (b.govde === 'kutu') inset = t('ui.barn');
  }
  // Cihaz: takılan parçalarıyla aynen; pili bittiyse soluk ve "kapalı".
  const dead = P.dead;
  add(h('div', { class: `gadget ${dead ? 'dead' : ''} ${follow || inset ? 'inset' : ''}`, style: `left:${dev[0]}%;bottom:${dev[1]}%;width:${dev[2]}%` }, deviceImg(b), dead ? h('b', {}, t(b.guc === 'priz' ? 'ui.off' : 'ui.nopower')) : follow ? h('b', {}, t(`on.${q.id}`)) : inset ? h('b', {}, inset) : null));
  if (wear) add(h('div', { class: `wear w-${b.govde} ${dead ? 'dead' : ''}`, style: `left:${wear[0]}%;bottom:${wear[1]}%`, html: WEAR[b.govde] }));
  const cx = wear ? wear[0] : dev[0], top = wear ? wear[1] + 5 : dev[1] + dev[2] * 0.9;
  if (acted && out === 'hoparlor' && q.id !== 'T6') add(at(cx, top, 'arcs'));
  if (acted && out === 'lamba') add(at(cx, dev[1] + dev[2] * 0.6, 'beam'));
  if (P.message === 'got') add(h('div', { class: 'envelope', style: `--x:${cx}%;--y:${100 - top}%`, html: icon('mesaj') }));
  if (P.message === 'stuck') add(at(cx, top, 'blocked', h('i', { html: icon('mesaj') }), h('b', {}, '✕')));
  if (src) add(h('div', { class: 'caption' }, h('b', {}, when(q, src)), h('span', {}, t(`${q.id}.ev.${src.id}`))));
  return W;
}

const line = (q, b, e) => t(R.lineKey(q, b, e), { did: t(`did.${b.cikti}`) });
function reason(q, b, res) {
  if (res.ok) return t(`${q.id}.ok`);
  const { key, long } = R.reasonKey(q, b, res);
  return t(long && has(long) ? long : key, { gun: res.events.find((e) => e.r === 'dead')?.day });
}

// ---------------------------------------------------------------- deneme oynatımı
let replay = { key: null, k: 0, done: false, timer: 0 };
function startReplay(S) {
  const key = `${S.seed}:${S.ti}:${S.tries}`;
  if (replay.key === key) return;
  clearTimeout(replay.timer);
  const res = S.res, n = res.events.length;
  const bad = res.events.findIndex((e) => e.code);
  replay = { key, k: 0, done: false, timer: 0 };
  const finish = () => { replay.done = true; replay.k = res.ok ? n - 1 : Math.max(0, bad); };
  if (reduced.matches || params.has('fast') || !n) { finish(); return; }
  const next = () => {
    if (replay.k + 1 < n) { replay.k += 1; tone([392 + replay.k * 60], 0.07, 'triangle'); replay.timer = setTimeout(next, 1700); }
    else replay.timer = setTimeout(() => { finish(); render(); if (!res.ok) tone([220, 165], 0.18, 'triangle'); else tone([523, 659, 784], 0.12); }, 500);
    render();
  };
  replay.timer = setTimeout(next, 1700);
}
function trial(S, q) {
  const res = S.res, b = S.build;
  startReplay(S);
  const cards = res.events.map((e, i) => {
    if (!replay.done && i > replay.k) return h('li', { class: 'hidden' });
    const src = q.events.find((x) => x.id === e.id);
    return h('li', {}, h('button', { type: 'button', class: `moment ${e.code ? 'no' : 'yes'} ${i === replay.k ? 'on' : ''}`, 'data-view': i },
      h('i', { class: 'mark' }, e.code ? '✕' : '✓'), h('span', {}, h('b', {}, `${when(q, src)} · ${t(`${q.id}.ev.${e.id}`)}`), h('small', {}, line(q, b, e)))));
  });
  return h('div', { class: 'trial' }, world(q, b, res, replay.k),
    h('div', { class: 'log' }, h('h2', {}, t(replay.done ? (res.ok ? 'ui.works' : 'ui.fails') : 'ui.trial')),
      res.fit ? h('p', { class: 'fit' }, t('r.fit')) : h('ol', {}, cards), replay.done && !res.fit ? h('p', { class: 'watch' }, t('ui.watch')) : null));
}

// ---------------------------------------------------------------- fuar
function shelfView(S, q) {
  const placed = S.step === 'placed';
  return h('div', { class: `expo ${placed ? 'done' : ''}` },
    h('div', { class: 'hand', 'data-drag': placed ? null : 'device' }, deviceImg(S.build), h('b', {}, t(`${q.id}.name`))),
    placed
      ? h('div', { class: 'concept' }, h('h2', {}, t('ui.placed')), h('p', { class: 'stand', html: icon(S.records.at(-1).area) }), h('p', {}, h('b', {}, t(`area.${S.records.at(-1).area}`))), h('p', {}, t(`why.${q.id}.${S.records.at(-1).area}`)), h('h3', {}, t('ui.newWord')), h('p', { class: 'word' }, t(`${q.id}.concept`)))
      : h('div', { class: 'stands' }, R.AREAS.map((a) => act(`area-${a}`, 'stand', { 'data-area': a }, h('i', { html: icon(a) }), h('b', {}, t(`area.${a}`))))));
}
function fairView(S) {
  const v = R.visitors(S)[S.visit];
  return h('div', { class: 'fair' },
    h('div', { class: 'visitor' }, face(['nermin', 'guide', 'vet', 'cemal', 'elif'][['saglik', 'ar', 'bulut', 'ogrenen', 'giyilen'].indexOf(v.id)]), h('p', {}, t(`T8.v.${v.id}`)), h('span', {}, `${S.visit + 1} / 5`)),
    h('div', { class: 'shelf' }, R.shelf(S).map((d) => act(`give-${d}`, 'item', {}, deviceImg(builtOf(d)), h('b', {}, t(`${d}.name`)), h('small', {}, t(`do.${d}`))))));
}
function sortView(S) {
  const chip = (x, short) => {
    const back = S.back.find((y) => y.id === x.id);
    return act(`pick-${x.id}`, `sample ${S.pick === x.id ? 'on' : ''} ${back ? 'back' : ''}`, { 'data-drag': x.id, 'data-sample': x.id, 'aria-pressed': String(S.pick === x.id) }, t(`${short ? 'x2' : 'x'}.${x.id}`));
  };
  const list = R.samples(S);
  return h('div', { class: 'sort', 'data-ga-world-surface': true },
    h('div', { class: 'samples' }, list.map((x) => (S.sort[x.id] ? null : chip(x, false)))),
    h('div', { class: 'kinds' }, R.KINDS.map((k) => h('div', { class: 'kind', 'data-kind': k },
      S.pick ? act(`stand-${k}`, 'sign', {}, h('b', {}, t(`k.${k}`)), h('small', {}, t(`kd.${k}`))) : h('div', { class: 'sign' }, h('b', {}, t(`k.${k}`)), h('small', {}, t(`kd.${k}`))),
      h('div', { class: 'placed' }, list.map((x) => (S.sort[x.id] === k ? chip(x, true) : null)))))));
}

// ---------------------------------------------------------------- ekran
const introView = () => h('div', { class: 'intro' },
  h('h2', {}, t('ui.intro.h')), h('p', {}, t('ui.intro.p')),
  h('ol', {}, [['isik', 1], ['kural', 2], ['lamba', 3]].map(([ic, n]) => h('li', {}, h('i', { html: icon(ic) }), h('b', {}, t(`ui.intro.s${n}`)), h('span', {}, t(`ui.intro.s${n}p`))))),
  h('p', {}, t('ui.intro.p2')));
const endView = (S) => {
  const solo = S.records.filter((r) => r.phase !== 'guided');
  return h('div', { class: 'end' }, h('h2', {}, t('ui.end.h')), h('p', {}, t('ui.end.p')),
    h('div', { class: 'gallery' }, R.DEVICES.map((d) => h('figure', {}, deviceImg(builtOf(d)), h('figcaption', {}, t(`${d}.name`))))),
    h('p', {}, t('ui.end.count', { n: solo.filter((r) => r.clean).length, m: solo.length })), h('p', { class: 'safety' }, t('ui.end.safety')));
};

let lastAction = null;
function render() {
  const S = K.S, q = R.job(S), fair = q.kind === 'fair';
  const mode = S.done ? 'done' : S.step === 'intro' ? 'intro' : S.step === 'sort' ? 'sort' : S.step === 'build' ? (fair ? 'fair' : 'build') : S.step === 'result' ? 'result' : 'shelf';
  document.body.dataset.mode = mode; document.body.dataset.job = q.id;
  $('level').textContent = `${t(`${q.id}.name`)} · ${t(`ui.phase.${q.phase}`)}`;
  $('progress').replaceChildren(...R.JOBS.map((j, i) => h('li', { class: i < S.records.length ? 'ok' : i === S.ti ? 'now' : '' }, String(i + 1))));
  $('progress').setAttribute('aria-label', t('ui.progress'));
  if (mode !== 'result') { clearTimeout(replay.timer); replay = { key: null, k: 0, done: false, timer: 0 }; }

  $('brief').replaceChildren(...(mode === 'build' ? brief(S, q).filter(Boolean) : []));
  $('stage').replaceChildren(mode === 'intro' ? introView() : mode === 'build' ? bench(S, q) : mode === 'result' ? trial(S, q) : mode === 'shelf' ? shelfView(S, q) : mode === 'sort' ? sortView(S) : mode === 'fair' ? fairView(S) : endView(S));

  const goal = mode === 'intro' ? t('ui.intro.goal') : mode === 'build' ? t('ui.buildGoal') : mode === 'shelf' ? t('ui.shelf') : mode === 'sort' ? t('ui.sortGoal') : mode === 'fair' ? t('T8.need') : mode === 'done' ? t('T8.ok') : t(`${q.id}.need`);
  $('goal').textContent = goal;
  const fb = $('feedback');
  let text = '', tone_ = '';
  if (mode === 'build') { text = S.hint ? t(`${q.id}.hint`) : S.last ? t('ui.changeSomething') : R.filled(S) ? '' : t('ui.needMore'); tone_ = S.hint ? 'hint' : ''; }
  if (mode === 'result') { text = replay.done ? reason(q, S.build, S.res) : ''; tone_ = replay.done ? (S.res.ok ? 'good' : 'bad') : ''; }
  if (mode === 'shelf' && S.last === 'E_ALAN') { text = t(`${q.id}.area`); tone_ = 'bad'; }
  if (mode === 'fair' && S.last) { text = S.last.ok ? t(`T8.ok.${S.last.v}`) : t(`T8.no.${S.last.v}`, { dev: t(`${S.last.d}.name`) }); tone_ = S.last.ok ? 'good' : 'bad'; }
  if (mode === 'sort') {
    const miss = S.back[0];
    text = miss ? t('ui.back', { card: t(`x2.${miss.id}`), stand: t(`k.${miss.kind}`), why: t(`kn.${miss.kind}`), n: S.back.length }) : t('ui.sortPick');
    tone_ = miss ? 'bad' : '';
  }
  fb.textContent = text; fb.className = tone_;
  if (lastAction && text) fb.setAttribute('data-ga-confirmed', lastAction); else fb.removeAttribute('data-ga-confirmed');

  const go = [];
  if (mode === 'intro') go.push(act('start', 'go', { 'data-ga-prompt': 'start' }, t('ui.start')));
  if (mode === 'build') go.push(S.dirty && R.filled(S) ? act('test', 'go', {}, t('ui.test')) : h('button', { type: 'button', class: 'go', disabled: true }, t(R.filled(S) ? 'ui.changeSomething' : 'ui.needMore')));
  if (mode === 'result' && !replay.done) go.push(h('button', { type: 'button', class: 'go', disabled: true }, t('ui.watching')));
  if (mode === 'sort') { const left = R.SAMPLES.filter((x) => !S.sort[x.id]).length; go.push(left ? h('button', { type: 'button', class: 'go', disabled: true }, t('ui.sortLeft', { n: left })) : act('open', 'go', {}, t('ui.open'))); }
  if (mode === 'result' && replay.done) go.push(S.res.ok ? act('deliver', 'go', {}, t('ui.deliver')) : act('fix', 'go amber', {}, t('ui.fix')));
  if (S.step === 'placed') go.push(act('next', 'go', {}, t('ui.next')));
  if (mode === 'done') go.push(h('button', { type: 'button', class: 'go', 'data-ga-restart': true }, t('ui.again')));
  $('go').replaceChildren(...go);
  $('hint').hidden = !(mode === 'build' && R.hintable(S));
  paint();
}

// DOM yerleşimi bittikten sonra 3D parçaları hücrelerinin üstüne oturtur.
let popKey = null;
function paint() {
  if (!view3d) return;
  const gl = $('gl'), app = $('app').getBoundingClientRect();
  const list = [...document.querySelectorAll('#stage .pad[data-part]')].map((p) => {
    const r = p.getBoundingClientRect(), key = p.dataset.key;
    return { key: `${K.S.ti}-${key}`, id: p.dataset.part, slot: p.dataset.slot, x: r.left + r.width / 2 - app.left, y: r.top + r.height / 2 - app.top, size: Math.min(r.width, r.height * 1.15) * (innerHeight < 700 ? .74 : 1), pop: key === popKey };
  });
  gl.hidden = !list.length;
  view3d.sync(list, Math.round(app.width), Math.round(app.height));
}

// ---------------------------------------------------------------- dokunma ve sürükleme
let drag = null, swallow = false;
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-drag]');
  if (el && e.isPrimary) drag = { el, id: el.dataset.drag, slot: el.dataset.slot, x: e.clientX, y: e.clientY, moved: false, pointer: e.pointerId, ghost: null };
});
function ghost(x, y) {
  const app = $('app').getBoundingClientRect();
  const sample = !!drag.el.dataset.sample;
  if (view3d && drag.id !== 'device' && !sample) { $('gl').hidden = false; view3d.drag(drag.id, drag.slot, x - app.left, y - app.top, 130); return; }
  if (!drag.ghost) { drag.ghost = h('div', { class: 'ghost' }, drag.id === 'device' ? deviceImg(K.S.build) : sample ? h('b', {}, t(`x2.${drag.id}`)) : h('i', { html: icon(drag.id) })); document.body.append(drag.ghost); }
  drag.ghost.style.transform = `translate(${x}px, ${y}px)`;
}
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pointer) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) return;
  drag.moved = true; ghost(e.clientX, e.clientY);
});
function drop(e, cancel) {
  if (!drag || e.pointerId !== drag.pointer) return;
  const d = drag; drag = null;
  d.ghost?.remove(); view3d?.drag(null);
  if (!d.moved) return;
  swallow = true; setTimeout(() => { swallow = false; }, 60);
  if (!cancel) {
    const over = document.elementFromPoint(e.clientX, e.clientY);
    if (d.el.dataset.sample) { const k = over?.closest('[data-kind]'); if (k) { K.api.step(`pick-${d.id}`); K.api.step(`stand-${k.dataset.kind}`); } }
    else if (d.id === 'device') { const s = over?.closest('[data-area]'); if (s) K.api.step(`area-${s.dataset.area}`); } else if (over?.closest('.board')) { popKey = `s-${d.slot}`; K.api.step(`put-${d.id}`); }
  }
  paint();
}
document.addEventListener('pointerup', (e) => drop(e, false));
document.addEventListener('pointercancel', (e) => drop(e, true));
document.addEventListener('touchmove', (e) => { if (e.cancelable && !e.target.closest?.('.log, #brief, .end')) e.preventDefault(); }, { passive: false, capture: true });

document.addEventListener('click', (e) => {
  if (swallow) { swallow = false; return; }
  if (e.target.closest('[data-ga-restart]')) { K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
  const moment = e.target.closest('.moment[data-view]');
  if (moment) { clearTimeout(replay.timer); replay.done = true; replay.k = Number(moment.dataset.view); render(); return; }
  const fixed = e.target.closest('[data-info]');
  if (fixed) { info = fixed.dataset.info; tone([330], 0.05); render(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (!b || b.disabled) return;
  const id = b.dataset.gaAction;
  if (id.startsWith('put-')) popKey = `s-${R.SLOT_OF[id.slice(4)]}`;
  K.api.step(id);
});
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
  if (a.id === 'listen') {
    const read = [...document.querySelectorAll('#brief .need, #brief li, .visitor p, .traybar b, .part b, .part small, .sample, .sign b, .item b, .item small')].map((e) => e.textContent);
    speak([$('goal').textContent, ...read, $('feedback').textContent].join('. '));
    return;
  }
  lastAction = a.id;
  if (a.id.startsWith('put-')) { info = a.id.slice(4); tone([190, 640], 0.05, 'square'); }
  else if (a.id.startsWith('bay-')) { info = null; tone([420], 0.05, 'triangle'); }
  else if (a.id.startsWith('area-') || a.id.startsWith('give-')) { (S.last === 'E_ALAN' || (S.last && S.last.ok === false)) ? tone([220, 165], 0.18, 'triangle') : tone([523, 784], 0.12); }
  else if (a.id === 'open') { S.back.length ? tone([220, 165], 0.18, 'triangle') : tone([523, 659, 784], 0.12); }
  else if (a.id !== 'hint') tone([520], 0.07, 'triangle');
  if (a.id === 'fix') S.lastText = reason(R.job(S), S.build, R.simulate(R.job(S), S.build));
  if (a.id === 'next' || a.id === 'test') info = null;
  if (a.id === 'give-' && S.done) tone([523, 587, 659, 784, 1047], 0.2);
  relay(S.events); store();
}
let queued = false;
K.on((ev, action) => {
  if (ev === 'step') onStep(action);
  if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); popKey = null; }); }
});
addEventListener('resize', () => paint());
document.fonts?.ready.then(() => paint());
K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-07-01', routes: [{ seed, actions: R.solve(H.S) }] }; };
K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
if (keep) load(read(SAVE));
syncMute(); render();
window.__view = { info: () => view3d?.info() ?? null };
window.__GA__ = K.api;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
