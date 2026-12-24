// Coğrafya Kâşifi — arayüz: harita, göstergeler, istek kartı; uçuş view3d.js'te, kurallar rules.js'te.
const t = await window.GAI18n, R = window.GAME_RULES, L = window.GAME_LAND, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
const params = new URLSearchParams(location.search), fast = params.has('fast'), $ = (id) => document.getElementById(id), KEY = 'g06-05-10';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* depolama kapalı olabilir */ } } };
const prefs = { muted: false, quality: 'auto', motion: matchMedia('(prefers-reduced-motion: reduce)').matches, ...(store.get('-ayar') || {}) };
const me = $('me'); let view = null, lastTurn = -1, saveTimer = 0, seen = new Set(), high = false, feathers = 0, landY = [null, null], usedSound = false;
const el = (parent, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const action = (parent, id, text, cls) => { const b = el(parent, 'button', cls, text); b.type = 'button'; b.dataset.gaAction = id; b.onclick = () => { sound(); api.step(id); }; return b; };
const metre = (h) => Math.max(0, Math.round(h * 2) * 10).toLocaleString('tr-TR'), num = (s) => K.S.sites.indexOf(s) + 1;

// ---- çizimler (gerçek araziden)
const ready = (c) => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.max(60, r.width), h = Math.max(30, r.height); c.width = w * d; c.height = h * d; const x = c.getContext('2d'); x.scale(d, d); return [x, w, h]; };
function drawSection(c, w, site, { cut = false } = {}) {
  const [x, W, H] = ready(c), [sx, sz] = L.WORLDS[w].sites[site], n = 90, half = site === 'plato' || site === 'ova' ? 190 : site === 'dag' ? 170 : 120; let ang = 0, best = -1;
  if (cut && view?.land?.w === w) { const p = view.profile(site, n); return paint(p, 120); }
  if (site !== 'vadi') for (let k = 0; k < 12; k++) { const a = k * Math.PI / 12; let lo = 1e9, hi = -1e9; for (let d = -half; d <= half; d += half / 6) { const h = L.height(w, sx + Math.cos(a) * d, sz + Math.sin(a) * d); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > best) { best = hi - lo; ang = a; } }
  return paint(Array.from({ length: n }, (_, i) => { const d = (i / (n - 1) * 2 - 1) * half; return L.height(w, sx + Math.cos(ang) * d, sz + Math.sin(ang) * d); }), half);
  function paint(p) {
    const top = Math.max(60, ...p) * 1.22, y = (h) => H - 24 - (h / top) * (H - 40), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a9cfe6'); g.addColorStop(1, '#f7e6bd'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#3e93ad'; x.fillRect(0, y(0), W, H); x.beginPath(); x.moveTo(0, H); p.forEach((h, i) => x.lineTo(i / (n - 1) * W, y(Math.max(-9, h)))); x.lineTo(W, H); x.closePath();
    const q = x.createLinearGradient(0, y(top), 0, y(0)); q.addColorStop(0, '#eef2f5'); q.addColorStop(Math.max(0, Math.min(1, 1 - 105 / top)), '#a58a72'); q.addColorStop(Math.max(0, Math.min(1, 1 - 58 / top)), '#c9a25a'); q.addColorStop(Math.max(0, Math.min(1, 1 - 16 / top)), '#7fa64a'); q.addColorStop(1, '#5d8f3f'); x.fillStyle = q; x.fill();
    x.beginPath(); p.forEach((h, i) => { const a = i / (n - 1) * W, b = y(Math.max(h, 0)); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.lineWidth = cut ? 4 : 3; x.strokeStyle = cut ? '#e58a1c' : '#3a2115'; x.lineJoin = 'round'; x.stroke();
    if (cut) { const h = Math.max(0, p[(n - 1) / 2 | 0]), a = W / 2, b = y(h); x.setLineDash([5, 5]); x.lineWidth = 2; x.strokeStyle = '#3a2115'; x.beginPath(); x.moveTo(a, b); x.lineTo(a, y(0)); x.stroke(); x.setLineDash([]); x.fillStyle = '#b5421f'; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); x.font = '600 18px "Atkinson Hyperlegible Next"'; const s = t('ui.metre', { m: metre(h) }), wd = x.measureText(s).width + 16, by = Math.max(6, b - 42); x.fillStyle = '#fff6df'; x.beginPath(); x.roundRect(a - wd / 2, by, wd, 28, 8); x.fill(); x.fillStyle = '#3a2115'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, a, by + 15); }
  }
}
// Haritadaki yer: dünyanın 940 birimlik orta karesi
const onMap = (w, x, z) => { const c = w ? [16, 40] : [28, 4]; return [0.5 + (x - c[0]) / 960, 0.5 + (z - c[1]) / 960]; };
function drawPaper() {
  const S = K.S, c = $('paper'), [x, W, H] = ready(c), mine = S.built.filter((b) => b.w === S.w);
  x.fillStyle = '#f3e2b8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#c9a87866'; x.lineWidth = 1; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * W / 6, 0); x.lineTo(i * W / 6, H); x.moveTo(0, i * H / 6); x.lineTo(W, i * H / 6); x.stroke(); }
  for (const b of mine) { const [px, pz] = L.WORLDS[S.w].sites[b.site], [u, v] = onMap(S.w, px, pz), r = 0.135, k = 44, o = document.createElement('canvas'); o.width = o.height = k; const q = o.getContext('2d'), im = q.createImageData(k, k);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const a = px + (i / k * 2 - 1) * r * 960, d = pz + (j / k * 2 - 1) * r * 960, l = view?.land && S.w === view.land.w ? view.land.y : (m, n) => L.height(S.w, m, n), h = l(a, d), e = (h - l(a - 6, d + 4)) * 9, col = h < 0 ? [88, 160, 184] : h < 22 ? [142, 178, 94] : h < 80 ? [208, 174, 106] : h < 112 ? [168, 142, 120] : [240, 243, 246], f = Math.hypot(i / k * 2 - 1, j / k * 2 - 1), z = (j * k + i) * 4; for (let n = 0; n < 3; n++) im.data[z + n] = col[n] + (h < 0 ? 0 : -e); im.data[z + 3] = 255 * Math.max(0, Math.min(1, (1 - f) * 5)); }
    q.putImageData(im, 0, 0); x.drawImage(o, (u - r) * W, (v - r) * H, 2 * r * W, 2 * r * H); }
}

// ---- ekran
function sound() { if (usedSound || prefs.muted || !view) return; usedSound = true; view.sound.start(); }
function setMute(m, keep = true) { prefs.muted = !!m; if (m) window.speechSynthesis?.cancel(); $('mute').setAttribute('aria-pressed', String(prefs.muted)); $('mute').setAttribute('aria-label', t(prefs.muted ? 'ui.unmute' : 'ui.mute')); view?.sound.set(prefs.muted); if (!prefs.muted && !usedSound && keep && view) { usedSound = true; view.sound.start(); } if (keep) store.set('-ayar', prefs); }
function render() {
  const S = K.S, lv = R.level(S), q = R.cur(S), fly = S.step === 'fly', land = S.step === 'landed', legal = new Set(api.legalActions().map((a) => a.id));
  document.body.dataset.step = S.step; $('level').textContent = t('ui.level', { n: S.li + 1, name: t('level.' + (S.li + 1)) });
  const intro = S.step === 'intro'; $('goal').toggleAttribute('data-ga-goal', !intro);
  $('request').hidden = S.step === 'intro' || S.step === 'end'; $('count').textContent = t('ui.request', { n: S.qi + 1, total: S.q.length }); $('goal').textContent = t('task.' + q.id);
  const tip = $('tip'); tip.hidden = land; tip.className = S.hint ? 'hint' : ''; tip.textContent = S.hint ? t(`hint.${q.site}.${S.hint}`) : S.at ? t('fb.at', { n: num(S.at) }) : t(S.qi ? 'fb.free' : 'fb.start');
  tip.dataset.gaConfirmed = !fly ? '' : S.hint ? 'hint' : S.at ? 'fly-' + num(S.at) : S.qi ? 'next' : 'start';
  $('chart').hidden = S.step === 'intro' || S.step === 'end'; $('gauge').hidden = !fly; me.hidden = !fly; $('pilot').hidden = !fly;
  const pins = $('pins'); pins.replaceChildren(); if (!$('chart').hidden) { drawPaper(); S.sites.forEach((s, i) => { const [x, z] = L.WORLDS[S.w].sites[s], [u, v] = onMap(S.w, x, z), id = 'fly-' + (i + 1); let b; if (legal.has(id)) { b = action(pins, id, String(i + 1)); b.setAttribute('aria-label', t('act.fly', { n: i + 1 })); } else { b = el(pins, 'button', '', String(i + 1)); b.disabled = true; b.style.pointerEvents = 'none'; if (s === (S.landed || S.at)) b.className = 'here'; } b.style.left = u * 100 + '%'; b.style.top = v * 100 + '%'; if (S.hint >= 3 && s === q.site) b.classList.add('glow'); }); }
  const pilot = $('pilot'); pilot.replaceChildren();
  if (fly) { const extra = (key, fn) => { const b = el(pilot, 'button', '', t(key)); b.type = 'button'; b.onclick = fn; return b; };
    if (legal.has('hint')) action(pilot, 'hint', t('act.hint')); extra(high ? 'ui.viewBack' : 'ui.view', () => { high = !high; view?.setHigh(high); render(); }); extra('ui.flap', () => { sound(); view?.flap(); }).id = 'flap'; if (S.at) action(pilot, 'confirm-land', t('act.landN', { n: num(S.at) }), 'land'); }
  const card = $('card'); card.hidden = fly; card.replaceChildren();
  if (land) { const good = !S.err, m = metre(L.height(S.w, ...L.WORLDS[S.w].sites[S.landed])); card.className = 'land ' + (good ? 'good' : 'bad'); el(card, 'h2', '', good ? t('fb.good', { name: t('name.' + S.landed) }) : t('fb.bad')).dataset.gaConfirmed = 'confirm-land';
    el(card, 'p', '', good ? t('ok.' + q.build) : `${t(`site.${S.landed}.${S.err}`, { m })} ${t(`need.${q.build}.${S.err}`)}`); const c = el(card, 'canvas'); drawSection(c, S.w, S.landed, { cut: true }); action(card, 'next', t(good ? 'act.next' : 'act.retry')); }
  if (S.step === 'intro') { const n = S.li + 1; card.className = 'intro'; card.dataset.n = n; el(card, 'h2', '', t(`intro.${n}.title`)); el(card, 'p', '', t(`intro.${n}.text`)).dataset.gaGoal = ''; const show = [['vadi'], ['ova', 'plato'], ['delta', 'koy', 'yamac', 'dag'], []][S.li];
    if (show.length) { const f = el(card, 'div', 'forms'); for (const s of show) { const g = el(f, 'figure'), c = el(g, 'canvas'), k = el(g, 'figcaption'); el(k, 'b', '', t('name.' + s)); k.append(t('def.' + s)); drawSection(c, 0, s); } if (n === 1) { const m = el(f, 'div', 'measure'); el(m, 'p', '', t('intro.1.a')); el(m, 'p', '', t('intro.1.b')); } }
    action(card, 'start', t('act.start')).dataset.gaPrompt = 'start'; }
  if (S.step === 'end') { card.className = 'end'; el(card, 'h2', '', t('ending.title')); el(card, 'p', '', t('ending.text')); const g = el(card, 'div', 'levels'); R.LEVELS.forEach((l, i) => { const b = el(g, 'button'), ind = l.phase === 'independent' || l.phase === 'transfer', y = S.mastered[l.id]; b.type = 'button'; el(b, 'b', '', t('level.' + (i + 1))); el(b, 'span', ind ? (y ? 'yes' : 'no') : '', t(ind ? (y ? 'ending.alone' : 'ending.retry') : 'ending.done')); b.onclick = () => { if (S.done) { S.done = false; R.jumpTo(S, i); S.built = S.built.filter((q2) => q2.w !== R.LEVELS[i].w); save(); update(); } }; }); action(card, 'again', t('act.again')); }
}
// Dinle: cihazın Türkçe sesi varsa ekrandaki metni okur; dış servis kullanılmaz.
function speak() { const y = window.speechSynthesis; if (!y || prefs.muted) return; y.cancel(); const card = $('card'), text = card.hidden ? $('goal').textContent + ' ' + $('tip').textContent : [...card.querySelectorAll('h2,p,figcaption')].map((e) => e.textContent).join('. '), u = new SpeechSynthesisUtterance(text), v = y.getVoices().find((q) => /^tr/i.test(q.lang)); u.lang = 'tr-TR'; if (v) u.voice = v; u.rate = 0.95; y.speak(u); }
$('listen').onclick = () => { api.step('listen'); };
let chain = Promise.resolve();
function update(instant = false) { render(); if (!view) return; const c = $('curtain'), swap = view.land?.w !== K.S.w; if (swap && !fast) c.classList.remove('off'); chain = chain.then(async () => { if (swap) await new Promise((r) => setTimeout(r, fast ? 0 : 60)); await view.sync(K.S, instant); if (swap) { render(); } c.classList.add('off'); }).catch((e) => { console.error(e); c.classList.add('off'); }); }
function save() { const s = api.snapshot(); bridge.emit('save', { snapshot: s }); if (!bridge.embedded && !params.has('seed')) store.set('', s); }
const relay = () => { for (const e of K.S.events) bridge.emit(e.type, e.payload); };
K.on((type, a) => {
  if (type === 'step' && a.id === 'listen') { speak(); return; }
  window.speechSynthesis?.cancel();
  if (type === 'step') { relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 250);
    if (a.id === 'confirm-land' && !prefs.muted && view) setTimeout(() => { if (K.S.step === 'landed') view.sound.event(K.S.err ? 'bridge' : 'finish', { count: 1, goal: 1 }); }, fast ? 0 : 1700); }
  update(type !== 'step');
});

// ---- göstergeler
let tick = 0;
function onFrame(p) {
  if (++tick % 3) return; const [u, v] = onMap(K.S.w, p.x, p.z), r = $('chart'); if (!r.hidden) { me.style.transform = `translate(${Math.max(0.03, Math.min(0.97, u)) * r.clientWidth}px,${Math.max(0.03, Math.min(0.97, v)) * r.clientHeight}px) rotate(${-p.yaw}rad)`; }
  if (tick % 9 || $('gauge').hidden || !view?.land) return; const l = view.land, h = l.y(p.x, p.z), s = l.slope(p.x, p.z, 9), deg = Math.atan(s) * 57.3;
  $('g-h').textContent = h < 0 ? t('hud.water') : t('ui.metre', { m: metre(h) }); $('g-s').textContent = h < 0 ? '–' : t(deg < 7 ? 'hud.flat' : deg < 17 ? 'hud.gentle' : 'hud.steep');
  const c = $('under'), w = c.clientWidth, H = c.clientHeight; if (c.width !== w * 2) { c.width = w * 2; c.height = H * 2; } const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, w, H); const y = (q) => H - 5 - Math.max(0, q) / 165 * (H - 12);
  x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 60; i++) { const d = (i / 60 - 0.35) * 260; x.lineTo(i / 60 * w, y(l.y(p.x - Math.sin(p.yaw) * d, p.z - Math.cos(p.yaw) * d))); } x.lineTo(w, H); x.fillStyle = '#d9b873'; x.fill(); x.fillStyle = '#4aa3bd'; x.fillRect(0, H - 5, w, 5); const bx = w * 0.35, by = Math.max(7, y(p.alt)); x.strokeStyle = '#ffffff99'; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, y(h)); x.stroke(); x.setLineDash([]); x.fillStyle = '#ff9b52'; x.beginPath(); x.moveTo(bx - 12, by - 4); x.lineTo(bx + 11, by); x.lineTo(bx - 12, by + 4); x.lineTo(bx - 7, by); x.fill();
}

// ---- dokunma: sürükle = yönlendir, dokun = ışığı seç
const stage = $('stage'); let down = null;
stage.addEventListener('pointerdown', (e) => { sound(); if (K.S.step !== 'fly') return; down = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', (e) => { if (!down || down.id !== e.pointerId) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!down.drag && Math.hypot(dx, dy) < 14) return; down.drag = true; const c = (v) => Math.max(-1, Math.min(1, v / 130)); view?.steer({ x: c(dx), y: c(dy) }); });
const up = (e) => { if (!down || down.id !== e.pointerId) return; const d = down; down = null; view?.steer(null); if (!d.drag && e.type === 'pointerup' && K.S.step === 'fly') { const s = view?.pick(e.clientX, e.clientY); if (s && s !== K.S.at) api.step('fly-' + num(s)); } };
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

$('mute').onclick = () => setMute(!prefs.muted);
const settings = () => { const q = $('q'); q.replaceChildren(); for (const v of ['auto', 'light', 'full']) { const b = el(q, 'button', '', t('ui.' + v)); b.type = 'button'; b.setAttribute('aria-pressed', String(prefs.quality === v)); b.onclick = () => { prefs.quality = v; view?.setTier(v); store.set('-ayar', prefs); settings(); }; } $('motion').textContent = t(prefs.motion ? 'ui.on' : 'ui.off'); $('motion').setAttribute('aria-pressed', String(prefs.motion)); };
$('motion').onclick = () => { prefs.motion = !prefs.motion; view?.reduced(prefs.motion); store.set('-ayar', prefs); settings(); };
$('gear').onclick = () => { settings(); $('settings').showModal(); }; $('set-close').onclick = () => $('settings').close();
addEventListener('resize', () => render());

function restore(s) { if (s && s.v === 1 && Array.isArray(s.q) && Array.isArray(s.sites) && R.LEVELS[s.li] && s.q.every((id) => R.TASKS.some((x) => x.id === id)) && ['intro', 'fly', 'landed', 'end'].includes(s.step)) { s.events = []; api.restore(s); return true; } return false; }
const goLevel = (id) => { const i = R.LEVELS.findIndex((l) => l.id === id); if (i >= 0 && i !== K.S.li && R.jumpTo(K.S, i)) { relay(); update(); } };
bridge.on('init', (p) => { setMute(!!p.muted, false); if (p.savedSnapshot) restore(p.savedSnapshot); goLevel(p.startLevelId); });
bridge.on('start', (p) => goLevel(p.levelId)); bridge.on('set_muted', (p) => setMute(p.muted, false)); bridge.on('pause', () => { window.speechSynthesis?.cancel(); view?.pause(true); save(); }); bridge.on('resume', () => view?.pause(false)); addEventListener('pagehide', save);
api.structureWitness = R.structureWitness; window.__GA__ = api;
api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
if (!bridge.embedded && !params.has('seed')) restore(store.get(''));
setMute(prefs.muted, false); await document.fonts.load('600 20px "Atkinson Hyperlegible Next"', 'ağşı'); render(); bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) }); relay();
try {
  // Önce arayüz hazır olur; 3B parçalar sayfa yüklendikten sonra gelir.
  if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
  const { createView } = await import('./view3d.js');
  view = await createView(stage, { reduced: prefs.motion || fast, fast, tier: params.get('q') || prefs.quality, onFrame, onReach: (s) => { if (K.S.step === 'fly' && K.S.at !== s) api.step('fly-' + num(s)); }, onFeather: () => { feathers++; } });
  view.sound.set(prefs.muted); await (chain = chain.then(() => view.sync(K.S, true))); render(); document.documentElement.dataset.view = '3d'; window.__VIEW3D__ = view;
} catch (e) { console.warn('3B açılamadı', e); document.documentElement.dataset.view = '2d'; document.documentElement.dataset.viewReason = 'webgl'; $('tip').textContent = t('ui.no3d'); }
$('curtain').classList.add('off');
