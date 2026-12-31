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
// Çocuğun adı (kabuğun init yükünden) yalnız ekranda selam için tutulur: kayda, günlüğe ve olaylara girmez.
let childName = '';
const greet = (key) => (childName ? t(`${key}Name`, { name: childName }) : t(key));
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
const audio = window.MasalAudio.create({ base: 'assets/audio/', manifest: window.AUDIO_MANIFEST, muted });
const play = (name, o) => audio.play(name, o);
// Olayda dünyada ne oluyorsa onun sesi: resimle aynı kaynaktan.
function eventSound(q, b, e) {
  const P = R.picture(q, b, e);
  if (P.dead) return play('power-down');
  if (P.message === 'stuck') return play('msg-stuck');
  if (P.message === 'got' || P.route) return play('msg');
  if (P.covered) return play('lens-fizz');
  if (P.does) return play({ pompa: 'water', hoparlor: 'speaker', lamba: 'lamp', ar: 'reveal', vr: 'reveal', ekran: 'select' }[P.does] || 'select');
  return play(e.code ? 'msg-stuck' : 'pop', { gain: .6 });
}
function speak(text) {
  if (muted || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u);
}
function syncMute() { const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.unmute' : 'ui.mute'); }

// ---------------------------------------------------------------- cihaz resmi
const PARTS = ['algilayici', 'beyin', 'guc', 'baglanti', 'hafiza', 'cikti', 'cikti2'];
function deviceImg(build, cls = '') {
  if (view3d) return h('img', { class: `dev ${cls}`, src: view3d.thumb(build), alt: t('ui.device'), draggable: 'false' });
  return h('span', { class: `dev flat ${cls}`, role: 'img', 'aria-label': t('ui.device') },
    ['govde', ...PARTS].filter((k) => build[k] && build[k] !== 'yok' && build[k] !== 'hyok').map((k) => h('i', { html: icon(build[k]) })));
}
const builtOf = (id) => R.solutions(R.JOBS.find((q) => q.id === id))[0];
// Bitmiş buluş iş başında: fuar rafında ve sonda parça tepsisi değil bu resim görünür.
const devPic = (id, cls = '') => img(`dev-${id}`, `devpic ${cls}`);

// ---------------------------------------------------------------- tezgâh
const faceOf = (q) => (q.id === 'T3' ? 'elif' : q.id === 'A3' ? 'guide' : q.who);
function brief(S, q) {
  const facts = [1, 2, 3].map((i) => `${q.id}.f${i}`).filter(has);
  return [
    S.news ? h('p', { class: 'news' }, t('ui.news')) : null,
    h('div', { class: 'who' }, face(faceOf(q)), h('div', {}, h('b', {}, t(`${q.id}.who`)), h('span', { class: `phase p-${q.phase}` }, t(q.rep ? 'ui.phase.rep' : `ui.phase.${q.phase}`)))),
    h('p', { class: 'need' }, t(`${q.id}.need`)),
    q.budget ? h('p', { class: `budget ${R.spent(q, S.build) > q.budget ? 'over' : ''}` }, t('ui.budget', { n: R.spent(q, S.build), m: q.budget })) : null,
    h('h2', {}, t('ui.facts')),
    h('ul', {}, facts.map((k) => h('li', {}, t(k)))),
    S.last ? h('div', { class: 'last' }, h('b', {}, t('ui.lastTry')), h('p', {}, S.lastText || '')) : null,
  ];
}
let info = null; // hazır takılı parçaya dokununca açıklaması okunur
// Bir işte parçanın adı farklı olabilir (D4: aynı algılayıcı yerdeki suyu arar).
const word = (kind, m) => { const own = `${R.job(K.S).id}.${kind}.${m}`; return has(own) ? t(own) : t(`${kind}.${m}`); };
function bench(S, q) {
  const slots = R.SLOTS.filter((k) => S.build[k] || q.open.includes(k));
  const sockets = slots.map((k) => {
    const open = q.open.includes(k), m = S.build[k];
    const kids = [h('span', { class: 'slot' }, t(`slot.${k}`)),
      h('span', { class: 'pad', 'data-part': m || null, 'data-slot': k, 'data-key': `s-${k}` }, m && !view3d ? h('i', { html: icon(m) }) : null),
      h('span', { class: 'name' }, m ? word('m', m) : t('ui.empty')),
      open ? null : h('span', { class: 'ready' }, t('ui.fixed'))];
    return open
      ? act(`bay-${k}`, `cell socket ${S.bay === k ? 'on' : ''} ${m ? 'full' : ''}`, { 'aria-label': t('ui.pick', { slot: t(`slot.${k}`) }), 'aria-pressed': String(S.bay === k) }, ...kids)
      : h('button', { type: 'button', class: 'cell socket fixed', 'data-info': m }, ...kids);
  });
  const options = R.tray(S, S.bay).map((m) => {
    const used = S.build[S.bay] === m;
    const kids = [h('span', { class: 'pad', 'data-part': used ? null : m, 'data-slot': S.bay, 'data-key': `t-${m}` }, !used && !view3d ? h('i', { html: icon(m) }) : null),
      h('b', {}, word('m', m)), h('small', {}, word('d', m)), q.budget && R.COST[m] ? h('em', { class: 'cost' }, t('ui.cost', { n: R.COST[m] })) : null];
    return used ? h('div', { class: 'cell part used' }, ...kids) : act(`put-${m}`, 'cell part', { 'data-drag': m, 'data-slot': S.bay }, ...kids);
  });
  return h('div', { class: 'bench', 'data-ga-world-surface': true },
    h('div', { class: `board n${slots.length}`, 'data-ga-world-surface': true }, sockets),
    h('div', { class: 'traybar' }, h('b', {}, t('ui.pick', { slot: t(`slot.${S.bay}`) })), h('span', {}, info ? `${word('m', info)}: ${word('d', info)}` : t('ui.dragHint'))),
    h('div', { class: `tray n${options.length}`, 'data-ga-world-surface': true }, options));
}

// ---------------------------------------------------------------- dünya
const actor = (name, x, b, height, cls = '') => img(name, `actor ${cls}`, { style: `left:${x}%;bottom:${b}%;height:${height}%`, 'data-actor': name });
const at = (x, b, cls, ...kids) => h('div', { class: cls, style: `left:${x}%;bottom:${b}%` }, ...kids);
function phone(q, ev, b) {
  const msg = R.picture(q, b, ev).message, got = msg === 'got', undelivered = msg === 'stuck';
  return h('div', { class: `phone ${got ? 'got' : undelivered ? 'undelivered' : ''}` }, face(faceOf(q)),
    h('div', {}, h('small', {}, has(`who.${q.id}`) ? t('ui.phone', { who: t(`who.${q.id}`) }) : t('ui.phoneAny')), h('b', {}, got ? t(`msg.${q.id}`) : t(undelivered ? 'ui.lost' : 'ui.nomsg'))));
}
// Kişinin üstüne takılan gövde: bileklik, gözlük, başlık, tasma.
const WEAR = {
  bileklik: '<svg viewBox="0 0 60 36"><path d="M6 12q24 16 48 0" fill="none" stroke="#14302c" stroke-width="13" stroke-linecap="round"/><path d="M6 11q24 16 48 0" fill="none" stroke="#2fbf9b" stroke-width="7" stroke-linecap="round"/><rect x="20" y="12" width="20" height="17" rx="5" fill="#173b36" stroke="#8ff0d4" stroke-width="3"/><circle cx="30" cy="20" r="3" fill="#ffd36b"/></svg>',
  gozluk: '<svg viewBox="0 0 100 40"><g fill="#9fe8ff55" stroke="#14302c" stroke-width="5"><rect x="5" y="7" width="38" height="27" rx="13"/><rect x="57" y="7" width="38" height="27" rx="13"/></g><path d="M43 17q7-7 14 0M5 16l-5-3M95 16l5-3" fill="none" stroke="#14302c" stroke-width="5"/><path d="M13 15q7-5 15-4M65 15q7-5 15-4" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="90" cy="9" r="4" fill="#2fbf9b"/></svg>',
  baslik: '<svg viewBox="0 0 100 50"><path d="M4 24q0-18 18-18h56q18 0 18 18t-18 20q-14 2-20-8h-16q-6 10-20 8-18-2-18-20z" fill="#2a2440" stroke="#8f86b8" stroke-width="3"/><path d="M16 18q34-8 68 0" fill="none" stroke="#6fd0ff" stroke-width="5" stroke-linecap="round"/></svg>',
  tasma: '<svg viewBox="0 0 80 60"><path d="M4 8q30 40 72 2" fill="none" stroke="#7a1f18" stroke-width="13" stroke-linecap="round"/><path d="M4 7q30 40 72 2" fill="none" stroke="#d9483b" stroke-width="7" stroke-linecap="round"/><rect x="28" y="30" width="24" height="22" rx="6" fill="#173b36" stroke="#8ff0d4" stroke-width="3"/><circle cx="40" cy="41" r="4" fill="#ffd36b"/></svg>',
};
// Takma noktaları resmin kendisine göredir (oran): her ekran boyunda ve 2D'de aynı yerde durur.
// [x, y, genişlik, açı]; size: resmin piksel boyu.
const BODY = {
  efe: { size: [129, 324], gozluk: [.545, .137, .5, -12], baslik: [.545, .13, .6, -12] },
  dede: { size: [135, 316], bileklik: [.1, .48, .2, 70] },
  'dede-sit': { size: [247, 293], bileklik: [.44, .485, .13, 25] },
  'dede-fall': { size: [325, 272], bileklik: [.145, .815, .12, 35] },
  cow: { size: [307, 275], tasma: [.285, .44, .25, -8] },
};
function figure(name, x, b, height, part) {
  const body = BODY[name], spot = part && body?.[part.id];
  if (!spot) return actor(name, x, b, height);
  const [w, hh] = body.size, [ax, ay, aw, turn] = spot;
  return h('div', { class: 'actor worn', 'data-actor': name, style: `left:${x}%;bottom:${b}%;height:${height}%;aspect-ratio:${w}/${hh}` },
    img(name, ''), h('i', { class: `wear ${part.dead ? 'dead' : ''}`, style: `left:${ax * 100}%;top:${ay * 100}%;width:${aw * 100}%;--turn:${turn}deg`, html: WEAR[part.id] }));
}

// Tekrar işlerinin sahnesi: her olayda ne olduğu resimde okunur. Öğeler: ['a',ad,x,alt,boy] figür,
// ['s',anahtar,x,alt] söz balonu, ['p',sınıf,x,alt] çizilmiş eşya; 'sun','dusk','rain','heat' hava.
const CAST = {
  S1: { dev: [11, 34, 15], lamp: [62, 52], base: [['p', 'path', 62, 0], ['a', 'hatice', 34, 5, 46]], ev: { noon: ['sun', ['s', 'woof', 74, 30]], coolnoon: ['sun'], hotdusk: ['dusk', 'heat'], cooldusk: ['dusk'] } },
  S2: { dev: [12, 36, 15], lamp: [40, 66], base: [['a', 'cemal', 26, 4, 56], ['a', 'bench', 66, 4, 24]], ev: { read: [['p', 'book', 66, 26]], shout: [['a', 'efe', 80, 4, 50], ['s', 'shout', 72, 58]], sunny: ['sun'], chatter: [['a', 'efe', 80, 4, 50], ['a', 'nermin', 54, 4, 52], ['s', 'chat', 62, 60]] } },
  S3: { dev: [42, 30, 14], lamp: [58, 58], base: [['p', 'coop', 70, 6]], ev: { sunnycool: ['sun'], hotnoon: ['sun', 'heat'], hens: [['s', 'hens', 62, 44]], hotcloud: ['dusk dim', 'heat'] } },
  C1: { dev: [40, 26, 14], lamp: [30, 56], base: [['a', 'cow', 26, 6, 40]], ev: { shut: [['p', 'gate shut', 63, 6]], open: [['p', 'gate', 63, 6]], open2: [['p', 'gate', 63, 6]] } },
  C2: { dev: [50, 54, 14], lamp: [58, 66], base: [], ev: { nobody: [], guest: [['a', 'hatice', 74, 8, 48]], guest2: [['a', 'guide', 74, 8, 52]] } },
  C3: { dev: [46, 34, 14], lamp: [34, 66], base: [['a', 'bench', 26, 4, 22]], ev: { shut: [['p', 'door shut', 74, 8]], open: [['p', 'door', 74, 8]], open2: [['p', 'door', 74, 8]] } },
  D1: { dev: [13, 34, 15], lamp: [30, 56], base: [['p', 'line', 74, 36]], ev: { cat: [['a', 'cat', 56, 8, 22]], cow: [['a', 'cow', 56, 8, 46]], wash: [['p', 'wind', 58, 50]], cow2: [['a', 'cow', 42, 8, 46]] } },
  D2: { dev: [50, 54, 14], lamp: [30, 66], base: [['p', 'stairs', 72, 4]], ev: { nobody: ['dusk dim'], step: ['dusk dim', ['a', 'efe', 68, 4, 56]], radio: ['dusk dim', ['p', 'radio', 30, 6], ['s', 'tune', 30, 26]], step2: ['dusk dim', ['a', 'dede', 68, 4, 56]] } },
  D3: { dev: [50, 54, 14], lamp: [60, 66], base: [], ev: { show: [['a', 'hatice', 30, 5, 52], ['p', 'tvset', 74, 12], ['s', 'quiz', 70, 46]], help: [['a', 'hatice', 24, 2, 40], ['s', 'help', 23, 46]], song: [['a', 'hatice', 30, 5, 52], ['s', 'song', 12, 58]], help2: [['a', 'hatice', 70, 2, 40], ['s', 'help', 70, 46]] } },
  A1: { dev: [50, 54, 14], lamp: [34, 62], base: [['a', 'dede-sit', 18, 4, 52], ], ev: { nobody: ['dusk dim'], guest: ['dusk dim', ['a', 'nermin', 74, 8, 52]], rain: ['dusk dim', 'rain'], guest2: ['dusk dim', ['a', 'efe', 74, 8, 46]] } },
  A2: { dev: [34, 8, 20], lamp: [70, 62], base: [['a', 'sevda', 80, 5, 54]], ev: { hotwet: ['sun', ['a', 'basil', 55, 9, 44]], cooldry: [['a', 'basil-dry', 55, 9, 44]], rain: ['rain', ['a', 'basil', 55, 9, 44]], hotdry: ['sun', ['a', 'basil-dry', 55, 9, 44]] }, idle: [['a', 'basil', 55, 9, 44]] },
  A3: { dev: [31, 24, 13], lamp: [66, 66], sign: [87, 26], base: [['a', 'skeleton', 62, 30, 46], ['a', 'guide', 15, 4, 40]], ev: { empty: [], near: [['a', 'efe', 48, 3, 42]], cough: [['a', 'cemal', 68, 4, 36], ['s', 'cough', 62, 44]], near2: [['a', 'efe', 46, 3, 42], ['a', 'nermin', 65, 3, 44]] } },
  S4: { dev: [50, 54, 13], lamp: [58, 66], base: [['p', 'cradle', 70, 6]], ev: { quiet: [], cry: [['s', 'cry', 72, 34]], warm: ['heat'], cry2: [['s', 'cry', 72, 34]] } },
  C4: { dev: [40, 26, 14], lamp: [30, 56], base: [], ev: { shut: [['p', 'door shut', 74, 8]], open: [['p', 'door', 74, 8]], open2: [['p', 'door', 74, 8]] } },
  D4: { dev: [50, 54, 13], lamp: [58, 66], base: [['p', 'washer', 72, 6]], ev: { dry: [['p', 'radio', 22, 8]], flood: [['p', 'puddle', 66, 4]], steam: ['heat'], flood2: [['p', 'puddle', 66, 4]] } },
  A4: { dev: [50, 54, 13], lamp: [34, 66], base: [['a', 'sevda', 18, 4, 56], ], ev: { nobody: [], guest: [['a', 'nermin', 76, 8, 52]], radio: [['p', 'radio', 34, 8], ['s', 'tune2', 30, 24]], guest2: [['a', 'guide', 76, 8, 44]] } },
  P4: { dev: [30, 40, 14], lamp: [72, 56], base: [['p', 'hive', 56, 8]], ev: { mild: [], hot: ['sun', 'heat'], visit: [['a', 'cow', 80, 6, 26]], hot2: ['sun', 'heat'] } },
  P1: { dev: [30, 40, 14], lamp: [70, 60], base: [['a', 'cow', 78, 6, 34]], ev: { full: ['sun', ['p', 'trough full', 48, 6]], low: ['sun', ['p', 'trough low', 48, 6]], full2: ['rain', ['p', 'trough full', 48, 6]], low2: ['sun', ['p', 'trough dry', 48, 6]] }, idle: [['p', 'trough full', 48, 6]] },
  P2: { dev: [50, 32, 12], lamp: [66, 62], base: [['p', 'glass', 64, 5], ['a', 'basil', 74, 12, 30]], ev: { mild: [], hot: ['sun', 'heat'], noisy: [['a', 'efe', 36, 4, 46], ['s', 'march', 40, 52]], hot2: ['sun', 'heat'] } },
  P3: { dev: [28, 34, 14], lamp: [70, 62], base: [['a', 'sevda', 76, 5, 52]], ev: { none: [['p', 'post', 48, 6]], letter: [['p', 'post has', 48, 6]], none2: ['sun', ['p', 'post', 48, 6]], letter2: [['p', 'post has', 48, 6]] }, idle: [['p', 'post', 48, 6]] },
};
Object.assign(CAST, window.GAME_LEVEL_DATA.cast);
// Gerçek bir lamba: kol, başlık, ampul; yalnız cihaz yaktıysa ışır.
const LAMP = '<svg viewBox="0 0 100 100"><path d="M46 4h8v26h-8z" fill="#5a4632"/><path d="M24 62q0-34 26-34t26 34z" fill="#d9a441" stroke="#5a4632" stroke-width="4"/><ellipse class="bulb" cx="50" cy="68" rx="14" ry="12"/></svg>';
const lamp = (x, b, on) => h('div', { class: `lamp ${on ? 'on' : ''}`, style: `left:${x}%;bottom:${b}%`, html: LAMP });
const PROP = { door: 'door-open', 'door shut': 'door-shut', 'trough full': 'trough-full', 'trough low': 'trough-half', 'trough dry': 'trough-empty', post: 'post', 'post has': 'post-has', hive: 'hive', glass: 'glass', cradle: 'cradle', washer: 'washer',
  'gate shut': 'gate-shut', gate: 'gate-open', coop: 'coop', puddle: 'puddle', stairs: 'stairs', radio: 'radio', tvset: 'tvset', book: 'book', line: 'line', wind: 'wind', path: 'path',
  'cistern full': 'tank-full', 'cistern low': 'tank-low', 'crate ok': 'crate-ok', 'crate bad': 'crate-bad', 'crate leaf': 'leaves', crow: 'crow', ambulance: 'ambulance', ourcar: 'ourcar', boar: 'boar',
  vase: 'vase', 'pedestal empty': 'pedestal',
  aquarium: 'aquarium', oven: 'oven', cupboard: 'cupboard', 'cupboard open': 'cupboard-open', bicycle: 'bicycle', case: 'case', window: 'window', 'window broken': 'window-broken' };
function extra([kind, a, x, b, height]) {
  if (kind === 'a') return actor(a, x, b, height);
  if (kind === 's') return at(x, b, 'say', t(`say.x.${a}`));
  return at(x, b, `prop ${a}`, img(`prop-${PROP[a]}`, ''));
}
// Cihazı taşıyan boyalı parça: dışarıda direk üstünde küçük çatılı kutu, içeride duvara asılı raf, müzede kaide.
const part3 = (name, cls, style) => img(name, `stand ${cls}`, { style });
function holder(q, [x, y, w]) {
  const top = y + 1.5;
  if (q.scene === 'museum') return [part3('prop-pedestal', 'pedestal', `left:${x}%;width:${w * .85}%;height:${top - 3.5}%`)];
  if (q.scene === 'home' || q.scene === 'corridor') return [part3('prop-shelf', 'shelf', `left:${x}%;bottom:${top}%;width:${w * 1.55}%`)];
  return [part3('prop-pole', 'pole-post', `left:${x}%;height:${y - 5}%`), part3('prop-shelter', 'shelter', `left:${x}%;bottom:${top}%;width:${w * 1.5}%`)];
}
function repeatWorld(q, b, ev, W) {
  const cast = CAST[q.id], P = R.picture(q, b, ev), add = (...x) => W.append(...x.filter(Boolean));
  const here = ev ? cast.ev[ev.id] : cast.idle || Object.values(cast.ev)[0];
  // Konuşan saksı seslendiyse Sevda Abla sular: fesleğen canlanır (kuru hâli solarak kalkar).
  const fresh = q.id === 'A2' && ev?.r === 'right';
  const items = [...cast.base, ...here.map((x) => (fresh && x[1] === 'basil-dry' ? ['a', 'basil', ...x.slice(2)] : x))];
  items.filter((x) => typeof x !== 'string').forEach((x) => add(extra(x)));
  items.filter((x) => typeof x === 'string').forEach((x) => add(h('i', { class: x.startsWith('dusk') ? x.replace('dusk', 'night') : x })));
  return { cast, P };
}
const when = (q, src) => (has(`${q.id}.t.${src.id}`) ? t(`${q.id}.t.${src.id}`) : t('ui.day', { n: src.day }));
// Yalnız simulate() sonucundaki olay çizilir: yazının söylemediği hiçbir şey sahnede olmaz.
function world(q, b, res, k) {
  const ev = res && !res.fit ? res.events[k] || null : null;
  const src = ev ? q.events.find((e) => e.id === ev.id) : null;
  const P = R.picture(q, b, ev), acted = !!P.does;
  const out = b.cikti, outs = [b.cikti, b.cikti2], W = h('div', { class: `world w-${q.scene} ${ev ? 'r-' + ev.r : ''}`, style: `--bg:url(assets/bg-${q.scene}.webp)`, 'data-event': ev ? ev.id : '', 'data-ga-world-surface': true });
  const add = (...x) => W.append(...x.filter(Boolean));
  let dev = [50, 8, 20], follow = false, inset = null; // cihazın yeri: [x, alt, genişlik]
  // Takılabilir gövde kişinin ya da hayvanın üstünde çizilir.
  const part = BODY && b.govde !== 'kutu' && WEAR[b.govde] ? { id: b.govde, dead: P.dead } : null;
  const id = ev?.id;
  if (CAST[q.id]) {
    const { cast } = repeatWorld(q, b, ev, W);
    dev = cast.dev;
    if (outs.includes('mesaj')) add(phone(q, ev, b));
    if (acted && outs.includes('ekran')) { const [x, y] = cast.sign || [dev[0], dev[1] + 24]; if (cast.sign) add(part3('prop-pole', 'pole-post', `left:${x}%;height:${y - 4}%`)); add(at(x, y, 'screen text', t(`say.${q.id}`))); }
    if (acted && outs.includes('hoparlor')) add(at(dev[0], dev[1] + (q.id === 'A2' ? 46 : 28), 'say', has(`say.${q.id}`) ? t(`say.${q.id}`) : t('say.beep')));
    if (acted && out === 'pompa') add(at(dev[0], dev[1] + 16, 'splash'));
    // Cihazın taşıyıcısı boyalı; bahçede lamba yol boyundaki direkte.
    add(...holder(q, dev));
    if (ev && q.id === 'A2' && ev.r === 'right') add(actor('basil-dry', 55, 9, 44, 'wilting'));
  } else if (q.id === 'T1') {
    // Su, cihazdan saksının üstüne akar.
    if (out === 'pompa') add(h('div', { class: `hose ${acted ? 'on' : ''}`, html: '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="pipe" d="M38 86 C 46 90, 45 70, 45 56 S 51 40, 54 45"/><path class="flow" d="M38 86 C 46 90, 45 70, 45 56 S 51 40, 54 45"/></svg>' }));
    if (acted && out === 'pompa') add(h('div', { class: 'water', style: 'left:52.5%;bottom:40%' }, Array.from({ length: 9 }, (_, i) => h('i', { style: `--i:${i}` }))));
    const wet = id === 'hotwet' || id === 'rain';
    const watered = acted && out === 'pompa';
    add(actor(!ev ? 'basil' : watered ? (wet ? 'basil-wet' : 'basil') : wet ? 'basil' : 'basil-dry', 56, 9, 46));
    if (id === 'rain') add(h('i', { class: 'rain' }));
    dev = [37, 5, 23];
  } else if (q.id === 'T2') {
    const level = id === 'low' ? 'low' : id === 'empty' ? 'empty' : 'full';
    add(img(`prop-tank-${level}`, 'cistern', { 'data-level': level }), actor('basil', 66, 8, 36), phone(q, ev, b));
    dev = [47, 40, 14];
    add(...holder(q, dev));
  } else if (q.id === 'T3') {
    if (id === 'sit') add(figure('dede-sit', 34, 7, 56, part));
    else if (id === 'fallhome') add(figure('dede-fall', 40, 5, 46, part));
    else if (id === 'fallyard') add(figure('dede-fall', 58, 6, 46, part));
    else add(figure('dede', 44, 6, 60, part));
    if (id === 'cup') add(at(62, 9, 'cup', h('i', {}), h('i', {}), h('i', {})));
    add(phone(q, ev, b));
    if (id === 'fallyard') W.style.setProperty('--bg', 'url(assets/bg-garden.webp)');
    follow = b.govde !== 'kutu';
    if (!follow && id === 'fallyard') inset = t('ui.boxHome');
    dev = follow || inset ? [88, 6, 17] : [11, 40, 17];
    if (!follow && !inset) add(...holder(q, dev));
  } else if (q.id === 'T4') {
    const waiting = !(ev && ev.r === 'right' && id === 'bus12');
    if (id === 'bus7' || id === 'bus12') add(h('div', { class: 'bus', 'data-actor': 'bus' }, img('bus', ''), h('b', {}, id === 'bus7' ? '7' : '12')));
    if (id === 'truck') add(actor('truck', 64, 21, 30));
    add(actor(waiting ? 'sevda' : 'sevda-walk', waiting ? 31 : 42, 5, 52));
    dev = [13, 37, 14];
    add(...holder(q, dev));
    if (acted && out === 'hoparlor') add(at(20, 60, 'say', t(`say.${id}`)));
    if (ev && ev.r === 'vague') add(at(20, 60, 'say', out === 'hoparlor' ? t('say.some') : '?'));
    if (ev && ev.r === 'unheard' && out === 'ekran') add(at(20, 60, 'screen', id === 'bus7' ? '7' : '12'));
  } else if (q.id === 'T5') {
    const full = id === 'full' || id === 'again';
    add(actor(full ? 'bin-full' : 'bin', 36, 10, full ? 45 : 41), phone(q, ev, b));
    dev = [36, full ? 27 : 26, 14];
  } else if (q.id === 'T6') {
    const walking = id === 'walk', window_ = id === 'window';
    const real = acted && out === 'ar';
    add(actor('skeleton', 55, 33, 46));
    if (real) add(actor('dino', 55, 33, 46, 'ar'));
    if (P.stray) add(actor('dino', window_ ? 30 : 68, window_ ? 52 : 38, window_ ? 22 : 40, 'ar stray'));
    if (P.covered) add(h('div', { class: P.covered === 'virtual' ? 'virtual' : 'virtual dark' }, P.covered === 'virtual' ? img('dino', '') : null));
    add(figure('efe', walking ? 66 : window_ ? 30 : 17, 4, 54, part));
    if (walking) add(actor('bench', 77, 4, 24));
    if (walking && ev.r === 'covered') add(at(72, 46, 'say', t('say.bump')));
    follow = b.govde !== 'kutu';
    dev = follow ? [88, 6, 16] : [90, 10, 15];
    if (acted && out === 'hoparlor') add(at(dev[0], dev[1] + 16, 'arcs'));
  } else if (q.id === 'T7') {
    const pos = { over: [76, 14, 36], far: [84, 28, 24], vet: [76, 14, 36] }[id] || [44, 8, 44];
    if (id !== 'vet') add(h('div', { class: 'fence' }), at(61, 3, 'tag', t('ui.fence')));
    if (id !== 'vet') add(figure('cow', pos[0], pos[1], pos[2], part), actor('hatice', 25, 5, 46));
    else add(figure('cow', 87, 6, 34, part), actor('vet', 20, 0, 62), at(56, 34, `screenview ${P.route ? 'ok' : 'none'}`, h('small', {}, t('vet.screen')), h('i', { class: P.route ? 'route' : 'blank' }), h('b', {}, t(P.route ? 'vet.ok' : 'vet.no'))));
    add(phone(q, id === 'vet' ? null : ev, b));
    follow = b.govde === 'tasma';
    dev = [91, id === 'vet' ? 52 : 4, 15];
    if (b.govde === 'kutu') inset = t('ui.barn');
  }
  else if (q.id === 'T9') {
    // Koridor: dede yürür, salondan film sesi gelir; lamba duvarda, cihaz rafta.
    const walk = id === 'walk1' || id === 'walk2', tv = id === 'tv';
    W.style.setProperty('--bg', 'url(assets/bg-corridor.webp)');
    if (walk) add(figure('dede', id === 'walk1' ? 49 : 63, 5, 62, null));
    // Film sesi salonun (sağdaki) kapısından gelir: kapı altında ışık, ses balonu kapıdan çıkar.
    add(h('i', { class: 'cord', style: 'left:52%;bottom:76%' }), h('i', { class: `night ${tv ? 'dim' : ''}` }), lamp(52, 62, acted && out === 'lamba'));
    // Işık ve ses balonu gece karartmasının üstünde kalır.
    if (tv) add(h('i', { class: 'doorlight' }), at(80, 47, 'say fromdoor', t('say.tv')));
    dev = [34, 42, 13];
    add(...holder(q, dev));
  }
  // Takılan parça bu gövdeye uymuyor ya da mercek özel hayata giriyorsa bu da dünyada oynar.
  if (res?.fit && res.err === 'E_GIZLI') {
    const who = q.id === 'T3' ? 'dede' : 'efe';
    if (q.id === 'T5') add(actor('efe', 70, 5, 46));
    add(h('div', { class: 'spy', style: 'left:80%;bottom:40%' }, h('b', {}, t('ui.rec')), img(q.id === 'T3' ? 'dede' : who, '')), at(18, 68, 'say', t(`say.private.${q.id}`)), at(dev[0], dev[1] + dev[2], 'recdot'));
  }
  if (res?.fit && res.err === 'E_MERCEK') {
    if (b.govde === 'baslik') add(h('div', { class: 'virtual dark' }));
    else add(h('div', { class: `ghostpic ${b.cikti}`, style: b.govde === 'kutu' ? 'left:84%;bottom:30%' : 'left:28%;bottom:52%' }, img('dino', '')));
    add(at(34, 10, 'say', t(`say.lens.${b.govde === 'baslik' ? 'baslik' : b.govde === 'kutu' ? 'kutu' : 'gozluk'}`)));
  }
  // Cihaz: takılan parçalarıyla aynen; pili bittiyse soluk ve "kapalı".
  const dead = P.dead;
  add(h('div', { class: `gadget ${dead ? 'dead' : ''} ${follow || inset ? 'inset' : ''}`, style: `left:${dev[0]}%;bottom:${dev[1]}%;width:${dev[2]}%` }, deviceImg(b), dead ? h('b', {}, t(b.guc === 'priz' ? 'ui.off' : 'ui.nopower')) : follow ? h('b', {}, t(`on.${q.id}`)) : inset ? h('b', {}, inset) : null));
  const cx = dev[0], top = dev[1] + dev[2] * 0.9;
  if (acted && outs.includes('hoparlor') && q.id !== 'T6') add(at(cx, top, 'arcs'));
  if (outs.includes('lamba') && q.id !== 'T9') {
    const [x, y] = CAST[q.id] ? CAST[q.id].lamp : [dev[0] + 14, 60];
    if (CAST[q.id] && ['garden', 'field'].includes(q.scene)) add(h('div', { class: `streetlamp ${acted ? 'on' : ''}`, style: `left:${x}%;height:${y}%` }, h('i', {}), h('b', {})));
    else { if (CAST[q.id]) add(h('i', { class: 'cord', style: `left:${x}%;bottom:${y + 14}%` })); add(lamp(x, y, acted)); }
  }
  // Uzaktaki çıktının nerede olduğu yazar: sahnedeki lamba, pompa ya da hoparlör o yerdekidir.
  if (q.remote && out === q.remote) add(at(dev[0] > 45 ? 18 : 72, 78, `tag far ${acted ? 'on' : ''}`, t(`${q.id}.farName`)));
  if (P.message === 'got') add(h('div', { class: 'envelope', style: `--x:${cx}%;--y:${100 - top}%`, html: icon('mesaj') }));
  if (P.message === 'stuck') add(at(cx, top, 'blocked', h('i', { html: icon('mesaj') }), h('b', {}, '✕')));
  if (src) add(h('div', { class: 'caption' }, h('b', {}, when(q, src)), h('span', {}, t(`${q.id}.ev.${src.id}`))));
  return W;
}

const line = (q, b, e) => t(R.lineKey(q, b, e), { did: b.cikti ? t(`did.${b.cikti}`) : '' });
function reason(q, b, res) {
  if (res.ok) return t(`${q.id}.ok`);
  const { key, long } = R.reasonKey(q, b, res);
  if (q.given && has(`${q.id}.start`) && b.algilayici === q.given.algilayici) return t(b.beyin !== q.given.beyin || b.cikti !== q.given.cikti ? `${q.id}.same` : `${q.id}.start`);
  const own = long && has(long) ? long : has(key) ? key : null;
  if (own) return t(own, { gun: res.events.find((e) => e.r === 'dead')?.day });
  // Veri işlerinde ortak açıklama; 'what' işte neyin değiştiğini söyler.
  return t(res.err === 'E_PIL' && b.beyin === 'kural' ? 'why2.E_PIL.kural' : `why2.${res.err}`, { what: t(`${q.id}.what`) });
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
  if (reduced.matches || params.has('fast') || !n) { finish(); if (!n) play(res.err === 'E_GIZLI' ? 'camera' : 'lens-fizz'); else eventSound(R.job(S), S.build, res.events[replay.k]); return; }
  const next = () => {
    if (replay.k + 1 < n) { replay.k += 1; eventSound(S.build && R.job(S), S.build, res.events[replay.k]); replay.timer = setTimeout(next, 1700); }
    else replay.timer = setTimeout(() => { finish(); render(); play(res.ok ? 'correct' : 'try-again'); }, 500);
    render();
  };
  if (n) eventSound(R.job(S), S.build, res.events[0]);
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

// ---------------------------------------------------------------- iki müşteri
const parts = (q) => q.open.map((k) => t(`m.${q.given[k]}`)).join(' + ');
function twoView(S, q) {
  const side = (key) => {
    const a = key === 'a', src = a ? q.two.events : q.events, pre = a ? `${q.id}a` : q.id, who = a ? q.two.who : q.who;
    return h('div', { class: 'client' },
      h('div', { class: 'who' }, face(who), h('b', {}, t(a ? `${q.id}.a.who` : `${q.id}.who`))),
      h('p', { class: 'need' }, t(a ? `${q.id}.a.need` : `${q.id}.need`)),
      h('p', {}, t(a ? `${q.id}.a.fact` : `${q.id}.f1`)),
      h('ul', {}, src.map((e) => h('li', { class: e.want ? 'want' : '' }, t(`${pre}.ev.${e.id}`)))),
      S.step === 'two' ? act(`fit-${key}`, `go pickfit ${S.last === `fit-${key}` ? 'no' : ''}`, {}, t('ui.two.pick', { who: t(a ? `${q.id}.a.who` : `${q.id}.who`) })) : null);
  };
  // Cihazın uyduğu kişi hep aynı yanda durmasın.
  const order = (S.seed + S.ti) % 2 ? ['a', 'b'] : ['b', 'a'];
  return h('div', { class: `two ${S.step}`, 'data-ga-world-surface': true },
    h('div', { class: 'ttop' }, deviceImg({ ...q.fixed, ...q.given }), h('div', {}, h('b', {}, t('ui.two.device', { parts: parts(q) })), h('h2', {}, t(S.step === 'two' ? 'ui.two.fit' : 'ui.two.not')))),
    S.step === 'two' ? h('div', { class: 'clients' }, order.map(side))
      : h('div', { class: 'clients' }, side('b'), h('div', { class: 'whys' }, R.reasons(S).map((w) => act(`not-${w}`, `reason ${S.last === `not-${w}` ? 'no' : ''}`, {}, t(`why.${q.id}.n.${w}`))))));
}

// ---------------------------------------------------------------- fuar
// Biten buluşun resmi; onarılan lamba koridordaki hâliyle.
const product = (id, cls = '') => (id === 'T9' ? h('span', { class: `devpic lampfix ${cls}`, role: 'img', 'aria-label': t('T9.name') }, lamp(50, 24, true))
  : R.DEVICES.includes(id) ? devPic(id, cls) : deviceImg(builtOf(id), `devpic built ${cls}`));
const KEEPER = { saglik: 'elif', egitim: 'guide', uretim: 'hatice', ulasim: 'cemal', iletisim: 'sevda', eglence: 'efe' };
const VISITOR = { T1: 'nermin', T2: 'efe', T3: 'elif', T4: 'sevda', T5: 'cemal', T6: 'guide', T7: 'vet', T9: 'dede', A20: 'efe', F20: 'dede', H30: 'hatice' };
const booth = (a, ...kids) => [img(`stall-${a}`, 'booth'), h('b', { class: 'board-sign' }, t(`area.${a}`)), ...kids];
// Yanlış stant işinde taşınan, önceden yapılmış bir buluştur.
const goodsOf = (q) => q.target || q.id;
function spotView(S) {
  return h('div', { class: 'expo spot' }, h('div', { class: `stalls n3` }, R.shown(S).map(([d, a]) => act(`spot-${d}`, `stall ${S.last === d ? 'no' : ''}`, {}, ...booth(a, product(d, 'onstall'), h('span', { class: 'label' }, t(`${d}.name`)))))));
}
function smartView(S, q) {
  return h('div', { class: 'things', 'data-ga-world-surface': true }, q.items.map((x) => {
    const on = !!S.marks[x.id], wrong = S.back.includes(x.id);
    return act(`mark-${x.id}`, `thing ${on ? 'on' : ''} ${wrong ? 'no' : ''}`, { 'aria-pressed': String(on) },
      img(`prop-${x.img}`, ''), h('span', {}, t(`${q.id}.x.${x.id}`)), h('b', {}, t(on ? 'ui.smart.yes' : 'ui.smart.unmarked')), wrong ? h('em', {}, t(`${q.id}.no.${x.id}`)) : null);
  }));
}
function shelfView(S, q) {
  const what = goodsOf(q), hand = (drag) => h('div', { class: 'hand', 'data-drag': drag }, product(what), h('b', {}, t(`${what}.name`)));
  if (S.step === 'shelf') return h('div', { class: 'expo' }, hand('device'),
    h('div', { class: `stalls n${R.stalls(S).length}` }, R.stalls(S).map((a) => act(`area-${a}`, 'stall', { 'data-area': a }, ...booth(a)))));
  if (S.step === 'why' && !q.stalls) return h('div', { class: 'expo why argue' },
    h('div', { class: 'hand' }, product(goodsOf(q)), h('b', {}, t(`${goodsOf(q)}.name`)), face(q.who)),
    h('div', { class: 'whys' }, h('h2', {}, t(q.kind === 'spot' ? 'ui.argueSpot' : 'ui.argue', { who: t(`${q.id}.who`) })), R.reasons(S).map((w) => act(`why-${w}`, `reason ${S.last === w ? 'no' : ''}`, {}, t(w === 'ok' ? `why.${q.id}.ok` : `why.${q.id}.${w}`)))));
  if (S.step === 'why') return h('div', { class: 'expo why' },
    h('div', { class: 'stall big' }, ...booth(S.area, product(q.id, 'onstall'), img(KEEPER[S.area], 'keeper'))),
    h('div', { class: 'whys' }, h('h2', {}, t('ui.why')), R.reasons(S).map((w) => act(`why-${w}`, `reason ${S.last === w ? 'no' : ''}`, {}, t(w === 'ok' ? `why.${q.id}.${S.area}` : `why.${q.id}.${w}`)))));
  // Yerleşti: içinde buluş olan her stant açık, ziyaretçiler birikir; fuar gözle görülür büyür.
  const shown = S.records.filter((r) => r.area);
  return h('div', { class: 'expo grown' },
    h('p', { class: 'count' }, t('ui.fairGrows', { n: shown.length }), ' ', h('em', {}, `${t('ui.newWord')}: ${t(`${q.id}.concept`)}`)),
    h('div', { class: 'street' }, R.AREAS.map((a) => {
      const here = shown.filter((r) => r.area === a), fresh = shown.at(-1).area === a;
      if (!here.length) return h('div', { class: 'stall closed' });
      return h('div', { class: `stall ${fresh ? 'fresh' : ''}` }, ...booth(a,
        h('span', { class: 'goods' }, here.map((r) => product(r.id))),
        h('span', { class: 'crowd' }, here.slice(-3).map((r) => img(VISITOR[r.id], 'guest'))),
        fresh ? h('span', { class: 'react' }, t(`ui.react.${a}`)) : null));
    })));
}
function fairView(S) {
  const v = R.visitors(S)[S.visit];
  return h('div', { class: 'fair' },
    h('div', { class: 'visitor' }, face(['nermin', 'guide', 'vet', 'cemal', 'elif'][['saglik', 'ar', 'bulut', 'ogrenen', 'giyilen'].indexOf(v.id)]), h('p', {}, t(`T8.v.${v.id}`)), h('span', {}, `${S.visit + 1} / 5`)),
    h('div', { class: 'shelf' }, R.shelf(S).map((d) => act(`give-${d}`, 'item', {}, devPic(d), h('b', {}, t(`${d}.name`)), h('small', {}, t(`do.${d}`))))));
}
function sortView(S) {
  const kind = S.round === 'kind';
  const nameOf = (k) => t(kind ? `k.${k}` : `z.${k}`);
  const chip = (x, short) => {
    const back = S.back.find((y) => y.id === x.id);
    return act(`pick-${x.id}`, `sample ${S.pick === x.id ? 'on' : ''} ${back ? 'back' : ''}`, { 'data-drag': x.id, 'data-sample': x.id, 'aria-pressed': String(S.pick === x.id) },
      h('span', {}, t(`${short ? 'x2' : 'x'}.${x.id}`)), back ? h('em', {}, `✕ ${nameOf(back.at)}: ${t(`${kind ? 'kn' : 'zn'}.${back.at}`)}`) : null);
  };
  const list = R.samples(S);
  return h('div', { class: `sort ${kind ? 'by-kind' : 'by-area'}`, 'data-ga-world-surface': true },
    h('div', { class: 'samples' }, list.map((x) => (S.sort[x.id] ? null : chip(x, false)))),
    h('div', { class: 'kinds' }, R.ROUNDS[S.round].map((k) => {
      const sign = [img(`em-${k}`, 'emblem'), h('b', {}, nameOf(k)), kind ? h('small', {}, t(`kd.${k}`)) : null];
      return h('div', { class: 'kind', 'data-kind': k },
        S.pick ? act(`stand-${k}`, 'sign', {}, ...sign) : h('div', { class: 'sign' }, ...sign),
        h('div', { class: 'placed' }, list.map((x) => (S.sort[x.id] === k ? chip(x, true) : null))));
    })));
}

// ---------------------------------------------------------------- ekran
const introView = () => h('div', { class: 'intro' },
  h('h2', {}, greet('ui.intro.h')), h('p', {}, t('ui.intro.p')),
  h('ol', {}, [['isik', 1], ['kural', 2], ['lamba', 3]].map(([ic, n]) => h('li', {}, h('i', { html: icon(ic) }), h('b', {}, t(`ui.intro.s${n}`)), h('span', {}, t(`ui.intro.s${n}p`))))),
  h('p', {}, t('ui.intro.p2')));
const endView = (S) => {
  const solo = S.records.filter((r) => r.phase !== 'guided');
  return h('div', { class: 'end' }, h('h2', {}, greet('ui.end.h')), h('p', {}, t('ui.end.p')),
    h('div', { class: 'gallery' }, [...R.DEVICES, 'T9', ...S.records.filter((r) => r.area && !R.DEVICES.includes(r.id) && r.id !== 'T9').map((r) => r.id)].map((d) => h('figure', {}, product(d), h('figcaption', {}, t(`${d}.name`))))),
    h('p', {}, t('ui.end.count', { n: solo.filter((r) => r.clean).length, m: solo.length })), h('p', { class: 'safety' }, t('ui.end.safety')));
};

// Yedek de yardımsız çözülmediyse: beceri bir örnekle anlatılır, sonra bir benzer iş daha.
const lessonView = (q) => h('div', { class: 'end lesson' }, h('h2', {}, t('ui.lesson.h')), h('p', {}, t(`ui.lesson.${q.skill}.p`)), h('p', { class: 'safety' }, t(`ui.lesson.${q.skill}.e`)));
const restView = (S) => h('div', { class: 'end rest' }, h('h2', {}, t('ui.rest.h')),
  h('p', {}, t('ui.rest.p', { n: S.records.length, m: R.PLANNED.length - S.records.filter((r) => R.PLANNED.some((q) => q.id === r.id)).length })),
  h('div', { class: 'gallery' }, S.records.filter((r) => r.area).map((r) => h('figure', {}, product(r.id), h('figcaption', {}, t(`${r.id}.name`))))),
  // Bitmemiş oyun kabuğa "bitti" diye bildirilmez: çıkış kabuğun kendi Geri düğmesidir.
  bridge.embedded ? h('p', { class: 'safety' }, t('ui.rest.leave')) : null);
// Oyundan çıkış: sitede kabuk değerlendirme sayfasına geçer; tek başına açıldıysa oyun listesine gider.
const leaveButton = (cls) => h('button', { type: 'button', class: `go ${cls}`, 'data-leave': true }, t('ui.out'));

let lastAction = null;
function render() {
  const S = K.S, q = R.job(S), fair = q.kind === 'fair';
  const mode = S.done ? 'done' : S.step === 'intro' ? 'intro' : S.step === 'rest' ? 'rest' : S.step === 'lesson' ? 'lesson' : S.step === 'sort' ? 'sort' : S.step === 'two' || S.step === 'not' ? 'two' : S.step === 'build' ? (fair ? 'fair' : 'build') : S.step === 'result' ? 'result' : S.step === 'spot' || S.step === 'smart' ? S.step : 'shelf';
  document.body.dataset.mode = mode; document.body.dataset.job = q.id;
  const done = new Set(S.records.map((r) => r.id));
  // Sayaç, gelen yedek işleri de sayar: her yeni iş numarayı ilerletir.
  // Sayaç ve noktalar yalnız bu bölümün işleridir: elli nokta ekranı taşırır.
  const level = R.levelOf(q);
  const list = R.JOBS.filter((j) => R.levelOf(j) === level && (!j.extra || done.has(j.id) || j.id === q.id));
  const nth = Math.min(list.length, list.filter((j) => done.has(j.id)).length + (done.has(q.id) || S.done ? 0 : 1));
  $('level').textContent = `${t('ui.chapter', { n: R.LEVELS.findIndex((l) => l.id === level) + 1 })} · ${t('ui.job', { n: nth, m: list.length })} · ${t(`${q.id}.name`)} · ${t(q.rep ? 'ui.phase.rep' : `ui.phase.${q.phase}`)}`;
  $('progress').replaceChildren(...list.map((j) => h('li', { class: done.has(j.id) ? 'ok' : j.id === q.id ? 'now' : '' })));
  $('progress').setAttribute('aria-label', t('ui.progress'));
  if (mode !== 'result') { clearTimeout(replay.timer); replay = { key: null, k: 0, done: false, timer: 0 }; }

  $('brief').replaceChildren(...(mode === 'build' ? brief(S, q).filter(Boolean) : []));
  $('stage').replaceChildren(mode === 'intro' ? introView() : mode === 'build' ? bench(S, q) : mode === 'result' ? trial(S, q) : mode === 'shelf' ? shelfView(S, q) : mode === 'sort' ? sortView(S) : mode === 'two' ? twoView(S, q) : mode === 'fair' ? fairView(S) : mode === 'rest' ? restView(S) : mode === 'lesson' ? lessonView(q) : mode === 'spot' ? spotView(S) : mode === 'smart' ? smartView(S, q) : endView(S));

  const goal = mode === 'intro' ? t('ui.intro.goal') : mode === 'build' ? t('ui.buildGoal') : mode === 'two' ? t('ui.two.goal') : mode === 'shelf' ? t(S.step === 'why' ? (q.stalls ? 'ui.whyGoal' : q.kind === 'spot' ? 'ui.argueSpotGoal' : 'ui.argueGoal') : S.step === 'placed' ? 'ui.placed' : 'ui.shelf') : mode === 'rest' ? t('ui.rest.h') : mode === 'lesson' ? t(`${q.id}.need`) : mode === 'sort' ? t(`ui.sortGoal.${S.round}`) : mode === 'fair' ? t('T8.need') : mode === 'done' ? t('T8.ok') : t(`${q.id}.need`);
  $('goal').textContent = goal;
  const fb = $('feedback');
  let text = '', tone_ = '';
  if (mode === 'build') { text = S.hint ? t(`${q.id}.hint`) : S.last ? t('ui.changeSomething') : R.filled(S) ? '' : t('ui.needMore'); tone_ = S.hint ? 'hint' : ''; }
  if (mode === 'result') { text = replay.done ? reason(q, S.build, S.res) : ''; tone_ = replay.done ? (S.res.ok ? 'good' : 'bad') : ''; }
  if (mode === 'shelf' && S.step === 'shelf' && S.last === 'E_ALAN') { text = t(`${q.id}.area`); tone_ = 'bad'; }
  if (mode === 'shelf' && S.step === 'why' && S.last) { text = t(has(`whyno.${q.id}.${S.last}`) ? `whyno.${q.id}.${S.last}` : `whyno.${S.last}`); tone_ = 'bad'; }
  if (mode === 'two' && S.last) { text = t(S.step === 'two' ? 'ui.two.fitno' : 'ui.two.notno'); tone_ = 'bad'; }
  if (mode === 'build' && S.reverted) { text = t('ui.reverted'); tone_ = 'hint'; }
  if (mode === 'fair' && S.last) { text = S.last.ok ? t(`T8.ok.${S.last.v}`) : t(`T8.no.${S.last.v}`, { dev: t(`${S.last.d}.name`) }); tone_ = S.last.ok ? 'good' : 'bad'; }
  if (mode === 'sort') {
    const miss = S.back[0];
    text = miss ? t('ui.back', { n: S.back.length }) : t('ui.sortPick');
    tone_ = miss ? 'bad' : '';
  }
  if (mode === 'spot' && S.last) { text = t(`${q.id}.stay.${S.last}`); tone_ = 'bad'; }
  if (mode === 'smart') { text = S.back.length ? t('ui.smart.back', { n: S.back.length }) : t('ui.smart.hint'); tone_ = S.back.length ? 'bad' : ''; }
  fb.textContent = text; fb.className = tone_;
  if (lastAction && text) fb.setAttribute('data-ga-confirmed', lastAction); else fb.removeAttribute('data-ga-confirmed');

  const go = [];
  if (mode === 'intro') go.push(act('start', 'go', { 'data-ga-prompt': 'start' }, t('ui.start')));
  if (mode === 'build') go.push(S.dirty && R.filled(S) ? act('test', 'go', {}, t('ui.test')) : h('button', { type: 'button', class: 'go', disabled: true }, t(R.filled(S) ? 'ui.changeSomething' : 'ui.needMore')));
  if (mode === 'result' && !replay.done) go.push(h('button', { type: 'button', class: 'go', disabled: true }, t('ui.watching')));
  if (mode === 'sort') { const left = R.cards(S.round).filter((x) => !S.sort[x.id]).length; go.push(left ? h('button', { type: 'button', class: 'go', disabled: true }, t('ui.sortLeft', { n: left })) : act('open', 'go', {}, t(S.round === 'area' ? 'ui.check' : 'ui.open'))); }
  if (mode === 'result' && replay.done) go.push(S.res.ok ? act('deliver', 'go', {}, t('ui.deliver')) : act('fix', 'go amber', {}, t('ui.fix')));
  if (S.step === 'placed') go.push(act('next', 'go', {}, t('ui.next')));
  if (mode === 'rest') { go.push(act('resume', 'go', {}, t('ui.resume'))); if (!bridge.embedded) go.push(leaveButton('amber')); }
  if (mode === 'smart') go.push(q.items.some((x) => S.marks[x.id]) && !S.back.length ? act('check', 'go', {}, t('ui.smart.check')) : h('button', { type: 'button', class: 'go', disabled: true }, t('ui.smart.check')));
  if (mode === 'lesson') go.push(act('learn', 'go', {}, t('ui.learn')));
  if (mode === 'done') go.push(leaveButton(''), h('button', { type: 'button', class: 'go amber', 'data-ga-restart': true }, t('ui.again')));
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
    return { key: `${K.S.ti}-${key}`, id: p.dataset.part, slot: p.dataset.slot, x: r.left + r.width / 2 - app.left, y: r.top + r.height / 2 - app.top, size: key.startsWith('t-') ? Math.min(r.width * .9, r.height * .9) : Math.min(r.width, r.height * 1.15) * (innerHeight < 700 ? .74 : 1), pop: key === popKey };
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
document.addEventListener('touchmove', (e) => { if (e.cancelable && !e.target.closest?.('.log, #brief, .end, .placed, .whys, .two')) e.preventDefault(); }, { passive: false, capture: true });

document.addEventListener('click', (e) => {
  if (swallow) { swallow = false; return; }
  if (e.target.closest('[data-leave]')) {
    store();
    // Kabukta bu düğme yalnız oyun bitince görünür.
    if (bridge.embedded) { if (K.S.done) bridge.emit('game_completed', { levelsCompleted: 1, levelsTotal: 1 }); }
    else location.href = new URL('../../../giris/ogrenci-oyunlar.html', location.href).href;
    return;
  }
  if (e.target.closest('[data-ga-restart]')) { K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
  const moment = e.target.closest('.moment[data-view]');
  if (moment) { clearTimeout(replay.timer); replay.done = true; replay.k = Number(moment.dataset.view); eventSound(R.job(K.S), K.S.build, K.S.res.events[replay.k]); render(); return; }
  const fixed = e.target.closest('[data-info]');
  if (fixed) { info = fixed.dataset.info; play('ui-tap'); render(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (!b || b.disabled) return;
  const id = b.dataset.gaAction;
  if (id.startsWith('put-')) popKey = `s-${K.S.bay}`;
  K.api.step(id);
});
$('mute').addEventListener('click', () => { muted = !muted; audio.setMuted(muted); write(PREF, { muted }); if (muted) window.speechSynthesis?.cancel(); syncMute(); });

// ---------------------------------------------------------------- köprü ve kayıt
const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
const keep = !bridge.embedded && !params.has('seed');
const store = () => { const snapshot = K.api.snapshot(); if (bridge.embedded) bridge.emit('save', { snapshot }); else if (keep) write(SAVE, snapshot); };
const load = (snap) => { const s = R.upgrade(snap); if (s) K.api.restore(s); };
bridge.on('init', (p) => {
  muted = !!p.muted; audio.setMuted(muted); syncMute();
  childName = String(p.profile?.nickname ?? '').trim().slice(0, 24);
  load(p.savedSnapshot); render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; audio.setMuted(muted); if (muted) window.speechSynthesis?.cancel(); syncMute(); });
bridge.on('pause', () => { window.speechSynthesis?.cancel(); store(); });

function onStep(a) {
  const S = K.S;
  if (a.id === 'listen') {
    const read = [...document.querySelectorAll('#brief .need, #brief li, .visitor p, .ttop h2, .client .need, .client li, .thing span, .thing em, .whys h2, .reason, .traybar b, .part b, .part small, .sample, .sign b, .item b, .item small')].map((e) => e.textContent);
    speak([$('goal').textContent, ...read, $('feedback').textContent].join('. '));
    return;
  }
  lastAction = a.id;
  const no = () => play('try-again'), yes = () => play('correct');
  if (a.id.startsWith('put-')) { info = a.id.slice(4); play('drop'); }
  else if (a.id.startsWith('bay-')) { info = null; play('select'); }
  else if (a.id.startsWith('area-') || a.id.startsWith('give-')) { if (S.done) play('level-complete'); else (S.last === 'E_ALAN' || (S.last && S.last.ok === false)) ? no() : yes(); }
  else if (a.id.startsWith('why-') || a.id.startsWith('fit-') || a.id.startsWith('not-')) { S.last ? no() : yes(); }
  else if (a.id === 'open') { S.back.length ? no() : yes(); }
  else if (a.id.startsWith('spot-')) { S.last ? no() : yes(); }
  else if (a.id === 'check') { S.back?.length ? no() : yes(); }
  else if (a.id !== 'test') play('ui-tap');
  if (a.id === 'fix') S.lastText = reason(R.job(S), S.build, R.simulate(R.job(S), S.build));
  if (a.id === 'next' || a.id === 'test') info = null;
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
window.__view = {
  info: () => view3d?.info() ?? null,
  // Yerleşim denetimi (qa/layout.mjs): verilen kurulumun k. olayını sahneye çizer; oyun durumuna dokunmaz.
  world(id, build, k) {
    const q = R.JOBS.find((x) => x.id === id);
    document.body.dataset.mode = 'result'; $('brief').replaceChildren();
    $('stage').replaceChildren(h('div', { class: 'trial' }, world(q, build, R.simulate(q, build), k), h('div', { class: 'log' })));
  },
};
window.__GA__ = K.api;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
relay(K.S.events);
