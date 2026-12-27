// Coğrafya Kâşifi — arayüz: harita, göstergeler, istek kartı; uçuş view3d.js'te, kurallar rules.js'te.
const t = await window.GAI18n, R = window.GAME_RULES, L = window.GAME_LAND, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
const params = new URLSearchParams(location.search), fast = params.has('fast'), $ = (id) => document.getElementById(id), KEY = 'g06-05-10';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* depolama kapalı olabilir */ } } };
const prefs = { muted: false, quality: 'auto', easy: false, motion: matchMedia('(prefers-reduced-motion: reduce)').matches, ...(store.get('-ayar') || {}) };
const me = $('me'); let view = null, saveTimer = 0, high = false, feathers = 0, usedSound = false, taps = 0, tapKey = '', note = '', news = '';
const el = (parent, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const action = (parent, id, text, cls) => { const b = el(parent, 'button', cls, text); b.type = 'button'; b.dataset.gaAction = id; b.onclick = () => { sound(); api.step(id); }; return b; };
const BADGE = { 'yer': '🏠', 'f.vadi': 'Va', 'f.plato': 'Pl', 'f.ova': 'Ov', 'f.delta': 'De', 'f.koy': 'Ko', 'f.yamac': 'Ya', 'f.dag': 'Da', 'p.buyuk': '🏙', 'p.orta': '🏘', 'p.kucuk': '🛖', 'p.saglik': '🚑', 'u.bahce': '🌿', 'u.harman': '🌾', 'u.kanal': '🚜', 'p.okul': '🏫', 'p.seyrek': '·', 'p.yogun': '👥', 'p.goc': '🧳', 't.taraca': '🪜', 't.kopru': '🌉', 't.dalgakiran': '🪨', 't.sedde': '🧱', 't.tunel': '🚇', 't.teleferik': '🚡', 'x.gol': '💧', 'x.azalan': '📉', 'x.fabrika': '🏭', 'x.heyelan': '⛰', 'x.camur': '🟤', 'x.ulasim': '🚚', 'x.yaz': '☀', 'x.liman': '⚓' };
const badge = (tok) => BADGE[tok] || BADGE[tok.replace(/\d$/, '')] || '•';
// Yer numaraları metne yer adı yerine yazılır; yol uçları A ve B'dir.
// yolda A ve B uçları; kervanda yalnız pazar harflenir (yükün yeri söylenmez)
const pinName = (s) => { const q = R.cur(K.S); if (q.job === 'kervan') return s === q.ends[1] ? 'P' : String(num(s)); const i = q.ends?.indexOf(s); return i >= 0 ? 'AB'[i] : String(num(s)); };
const lineJob = (q) => q.job === 'rota' || q.job === 'kervan';
// Parmakla yol çizme: yol işinde, bir durağa uçulmuyorken.
const laying = () => { const S = K.S, q = R.cur(S); return !S.demo && S.step === 'fly' && lineJob(q) && (q.job === 'rota' || !!S.ans.load) && (!S.at || R.arrived(S)); };
const vars = () => Object.fromEntries(K.S.sites.map((s) => [s, num(s)]));
const claimText = (c) => t('j.claim.' + c[0], { a: num(c[1]), b: num(c[2]), v: Number(c[0] === 'diff' ? c[3] : c[2]).toLocaleString('tr-TR') }); // cümledeki sayı zaten metredir
// Yanlışın nedeni ölçümün kendisidir; çözüm söylenmez.
function measured(c) {
  const S = K.S, one = (p) => { const m = L.measure(S.w, ...L.at(S.w, p)); return t('j.claim.m', { a: num(p), m: metre(m.h), s: t('hud.' + L.slopeWord(m.slope)) }); };
  if (c[0] === 'coast' || c[0] === 'wet') { const [x, z] = L.at(S.w, c[1]), yes = c[0] === 'wet' ? L.measure(S.w, x, z).wet < 30 : [0, 1, 2, 3, 4, 5, 6, 7].some((k) => L.height(S.w, x + 100 * Math.cos(k * Math.PI / 4), z + 100 * Math.sin(k * Math.PI / 4)) < 0); return t(`j.claim.${c[0] === 'wet' ? 'river' : 'sea'}.${yes ? 'yes' : 'no'}`, { a: num(c[1]) }); }
  return R.claimPins(c).map(one).join(' ');
}
const here = () => { const S = K.S; return !!S.at && (!R.cur(S).job || R.arrived(S)); };
const metre = (h) => Math.max(0, Math.round(h * 2) * 10).toLocaleString('tr-TR'), num = (s) => K.S.sites.indexOf(s) + 1;

const F = R.formOf;
// Sönük ışık: serbest uçuş isteğinde oyuncu Alaz'ı kendisi götürür. 3B yoksa ya da ışığa üç kez dokunulduysa bütün ışıklar yanar.
const dark = (place) => !!view && !fast && R.isFree(K.S) && !K.S.lit.includes(place) && taps < 3;
function tapDark() { taps++; note = t(taps < 3 ? 'fb.dark' : 'fb.allLit'); update(); }

// Harita noktaları: işlerde birbirine yakın yerlerin düğmeleri üst üste binmesin diye biraz aralanır (yaklaşık konum korunur).
let spread = {};
function spreadPins() {
  const S = K.S, r = $('chart').getBoundingClientRect(), W = r.width || 270, gap = (innerHeight <= 700 ? 48 : 52) + 1, pad = gap / 2 + 9;
  const fit = (v) => Math.max(pad, Math.min(W - pad, v));
  const p = S.sites.map((s) => chartAt(...onMap(S.w, ...L.at(S.w, s))).map((v) => fit(v * W)));
  // düğmeler kare sayılır: iki eksende birden yakınsa, az örtüşen eksende itilir
  for (let n = 0; n < 200; n++) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1]; if (Math.abs(dx) >= gap || Math.abs(dy) >= gap) continue; const x = Math.abs(dx) >= Math.abs(dy) ? 0 : 1, d = x ? dy : dx, k = (gap - Math.abs(d)) / 2 * (d < 0 ? -1 : 1); for (const [q, sign] of [[p[i], -1], [p[j], 1]]) q[x] = Math.max(pad, Math.min(W - pad, q[x] + sign * k)); }
  spread = Object.fromEntries(S.sites.map((s, i) => [s, [p[i][0] / W, p[i][1] / W]]));
}
const pinAt = (s) => spread[s] || chartAt(...onMap(K.S.w, ...(Array.isArray(s) ? s : L.at(K.S.w, s)))); // yer adı ya da hattın noktası

// ---- çizimler (gerçek araziden)
const ready = (c) => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.max(60, r.width), h = Math.max(30, r.height); c.width = w * d; c.height = h * d; const x = c.getContext('2d'); x.scale(d, d); return [x, w, h]; };
// Kesit: land.js'in seçtiği doğrultu boyunca arazinin yandan görünüşü. mark: seçilen ya da inilen yer; koyda orta nokta denizdir, işaret konmaz.
function paintSection(x, W, H, w, place, { mini = false, mark = false, flip = false, data = null } = {}) {
  const n = 91, raw = data || L.profile(w, place, n), p = flip ? [...raw].reverse() : raw, koy = place && F(place) === 'koy', sea = p.some((h) => h < -0.6), base = sea ? (mini ? 20 : 32) : mini ? 6 : 24, top = Math.max(koy ? 26 : 60, ...p) * (mini ? 1.1 : 1.22), y = (h) => h >= 0 ? H - base - h / top * (H - base - (mini ? 6 : 16)) : H - base + Math.min(base - 5, -h * 4), put = (i) => i / (n - 1) * W;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a9cfe6'); g.addColorStop(1, '#f7e6bd'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (sea) { x.fillStyle = '#2f86a3'; x.fillRect(0, y(0), W, H); } x.beginPath(); x.moveTo(0, H); p.forEach((h, i) => x.lineTo(put(i), y(h))); x.lineTo(W, H); x.closePath();
  const q = x.createLinearGradient(0, y(top), 0, y(0)), at = (h) => Math.max(0, Math.min(1, 1 - h / top)); q.addColorStop(0, top > 105 ? '#eef2f5' : top > 58 ? '#a58a72' : '#c9a25a'); q.addColorStop(at(105), '#a58a72'); q.addColorStop(at(58), '#c9a25a'); q.addColorStop(at(16), '#7fa64a'); q.addColorStop(1, '#5d8f3f'); x.fillStyle = q; x.fill();
  x.beginPath(); p.forEach((h, i) => { const b = y(Math.max(h, 0)); if (i) x.lineTo(put(i), b); else x.moveTo(put(i), b); }); x.lineWidth = mark ? (mini ? 3 : 4) : 3; x.strokeStyle = mark ? '#e58a1c' : '#3a2115'; x.lineJoin = 'round'; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (sea) { let run = 0, best = 0, end = 0; p.forEach((h, i) => { run = h < 0 ? run + 1 : 0; if (run > best) { best = run; end = i; } }); x.font = `600 ${mini ? 16 : 18}px "Atkinson Hyperlegible Next"`; const s = t('ui.sea'); if (best / n * W > x.measureText(s).width + 6) { x.fillStyle = '#fff'; x.strokeStyle = '#17506b'; x.lineWidth = 3; const a = put(end - best / 2 + 0.5), b = H - base / 2 + 1; x.strokeText(s, a, b); x.fillText(s, a, b); } }
  if (mark && !koy) { const h = Math.max(0, p[(n - 1) / 2 | 0]), a = W / 2, b = y(h); x.setLineDash([5, 5]); x.lineWidth = 2; x.strokeStyle = '#3a2115'; x.beginPath(); x.moveTo(a, b); x.lineTo(a, y(0)); x.stroke(); x.setLineDash([]); x.fillStyle = '#b5421f'; x.beginPath(); x.arc(a, b, mini ? 6 : 7, 0, 7); x.fill();
    if (!mini) { x.font = '600 18px "Atkinson Hyperlegible Next"'; const s = t('ui.metre', { m: metre(h) }), wd = x.measureText(s).width + 16, by = b > 42 ? Math.max(2, b - 40) : Math.max(2, Math.min(b + 12, H - 30)); x.fillStyle = '#fff6df'; x.beginPath(); x.roundRect(a - wd / 2, by, wd, 28, 8); x.fill(); x.fillStyle = '#3a2115'; x.fillText(s, a, by + 15); } }
}
const drawSection = (c, w, place, mark = false, flip = false) => paintSection(...ready(c), w, place, { mark, flip });
// Haritadaki yer: dünyanın 940 birimlik orta karesi
const onMap = (w, x, z) => { const c = w ? [16, 40] : [28, 4]; return [0.5 + (x - c[0]) / 960, 0.5 + (z - c[1]) / 960]; };
// İşlerde harita her görevde döner: düğmelerin yeri ezberlenemez.
// yol işinde küçük harita büyük görünümle aynı yöndedir: kuzey yukarıda
const turn = () => (R.cur(K.S).job && !lineJob(R.cur(K.S)) && !['intro', 'end'].includes(K.S.step) ? (K.S.rot || 0) % 4 : 0);
const chartAt = (u, v) => [[u, v], [1 - v, u], [1 - u, 1 - v], [v, 1 - u]][turn()];
function drawPaper() {
  const S = K.S, c = $('paper'), [x, W, H] = ready(c), mine = R.cur(S).job ? [] : S.built.filter((b) => b.w === S.w && !b.job);
  $('north').firstElementChild.style.transform = `rotate(${turn() * 90}deg)`;
  x.fillStyle = '#f3e2b8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#c9a87866'; x.lineWidth = 1; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * W / 6, 0); x.lineTo(i * W / 6, H); x.moveTo(0, i * H / 6); x.lineTo(W, i * H / 6); x.stroke(); }
  const blow = S.ans?.cloud && R.cur(S)?.wind; if (blow) { // bulut izlendikten sonra rüzgârın geldiği kenarda üç ok
    const [dx, dz] = L.heading(S.w, blow), a = chartAt(0.5, 0.5), b = chartAt(0.5 + dx * 0.1, 0.5 + dz * 0.1), ux = Math.sign(Math.round((b[0] - a[0]) * 100)), uy = Math.sign(Math.round((b[1] - a[1]) * 100));
    x.save(); x.strokeStyle = x.fillStyle = '#2f7fae'; x.lineWidth = 3.5; for (const off of [-0.26, 0, 0.26]) { const cx = W * (0.5 - ux * 0.43 + uy * off), cy = H * (0.5 - uy * 0.43 + ux * off); x.beginPath(); x.moveTo(cx - ux * 9, cy - uy * 9); x.lineTo(cx + ux * 5, cy + uy * 5); x.stroke(); x.beginPath(); x.moveTo(cx + ux * 12, cy + uy * 12); x.lineTo(cx + ux * 2 - uy * 6, cy + uy * 2 + ux * 6); x.lineTo(cx + ux * 2 + uy * 6, cy + uy * 2 - ux * 6); x.fill(); }
    x.restore(); }
  for (const b of mine) { const [px, pz] = L.at(S.w, b.site), [u, v] = onMap(S.w, px, pz), r = 0.135, k = 44, o = document.createElement('canvas'); o.width = o.height = k; const q = o.getContext('2d'), im = q.createImageData(k, k);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const a = px + (i / k * 2 - 1) * r * 960, d = pz + (j / k * 2 - 1) * r * 960, l = view?.land && S.w === view.land.w ? view.land.y : (m, n) => L.height(S.w, m, n), h = l(a, d), e = (h - l(a - 6, d + 4)) * 9, col = h < 0 ? [88, 160, 184] : h < 22 ? [142, 178, 94] : h < 80 ? [208, 174, 106] : h < 112 ? [168, 142, 120] : [240, 243, 246], f = Math.hypot(i / k * 2 - 1, j / k * 2 - 1), z = (j * k + i) * 4; for (let n = 0; n < 3; n++) im.data[z + n] = col[n] + (h < 0 ? 0 : -e); im.data[z + 3] = 255 * Math.max(0, Math.min(1, (1 - f) * 5)); }
    q.putImageData(im, 0, 0); x.drawImage(o, (u - r) * W, (v - r) * H, 2 * r * W, 2 * r * H); }
  // Yol ve akarsu işinde seçilen sıra haritada çizilir
  const job = R.cur(S); if ((!R.PATHS.has(job.job) && !lineJob(job)) || S.step === 'intro') return;
  const line = lineJob(job) ? S.ans.track : S.ans.path; // yol: çizilen hattın noktaları
  x.lineWidth = 5; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = lineJob(job) ? '#6d4a35' : '#2f86a3'; const path = (pts) => { x.beginPath(); pts.forEach((s, i) => { const [u, v] = pinAt(s); if (i) x.lineTo(u * W, v * H); else x.moveTo(u * W, v * H); }); x.stroke(); }; path(line);
  if (lineJob(job) && S.why?.kind === 'line') { x.strokeStyle = '#d8321f'; x.lineWidth = 9; path([S.why.at, S.why.to]); /* hattın kalan kusurlu parçaları da kırmızı */ const pts = window.GAME_LAND.line(S.w, line), bad = (q) => (S.why.code === 'E_WATER' ? q.sea : q.steep >= 20); for (let i = 1; i < pts.length; i++) if (bad(pts[i]) && bad(pts[i - 1])) path([[pts[i - 1].x, pts[i - 1].z], [pts[i].x, pts[i].z]]); }
}

// ---- işler: kart tepsisi, sonuç kartı
const isToggle = (tok) => tok.startsWith('e.') || /^c\d$/.test(tok);
const tokText = (q, tok) => q.job === 'defter' ? (tok[0] === 'm' ? evidenceText(q, tok) : claimText(q.claims[tok])) : t('j.tok.' + tok);
// Damgalanan cümlenin üç ölçü kanıtı: biri orada gerçekten ölçülendir, ikisi değildir.
function evidenceText(q, tok) {
  const S = K.S, c = q.claims[S.ans.on[0]]; if (!c) return '';
  const of = (p) => { const x = L.measure(S.w, ...L.at(S.w, p)); return { m: Math.max(0, Math.round(x.h * 2) * 10), s: L.slopeWord(x.slope) }; };
  return R.evidence(c, of, S.evi, S.evr)[Number(tok[1]) - 1].map((x) => t(c[0] === 'coast' || c[0] === 'wet' ? `j.evi.${c[0]}.no` : c[0] === 'flat' || c[0] === 'steep' ? 'j.evi.s' : 'j.evi.h', { a: num(x.at), m: x.m.toLocaleString('tr-TR'), s: t('hud.' + x.s) })).join(' · ');
}
let drag = null, dragged = false;
function drawTray(legal) {
  const S = K.S, q = R.cur(S), tray = $('tray'); tray.replaceChildren(); tray.hidden = !(q.job && S.step === 'fly' && S.toks.length); tray.dataset.job = q.job || '';
  if (tray.hidden) return;
  if (S.demo) { S.toks.forEach((tok) => { if (q.job === 'defter' && (S.ans.on.length ? tok[0] !== 'm' && tok !== S.ans.on[0] : tok[0] === 'm')) return; const d = el(tray, 'div', 'chip' + (S.held === tok || S.ans.on.includes(tok) ? ' sel' : '') + (S.ans.put[tok] ? ' placed' : '')); el(d, 'span', '', tokText(q, tok)); if (S.ans.put[tok]) el(d, 'b', '', String(pinName(S.ans.put[tok]))); }); return; }
  S.toks.forEach((tok, i) => {
    if (q.job === 'defter' && S.ans.on.length && tok[0] !== 'm' && tok !== S.ans.on[0]) return;
    if (q.job === 'defter' && tok[0] === 'm') { if (!S.ans.on.length) return; if (!tray.querySelector('p')) el(tray, 'p', '', t('j.evi.ask')); }
    const id = 'tok-' + (i + 1), place = S.ans.put[tok], on = S.ans.on.includes(tok);
    const b = action(tray, id, '', (S.held === tok || on ? 'sel ' : '') + (place ? 'placed' : '')); b.setAttribute('aria-pressed', String(S.held === tok || on));
    el(b, 'i', '', q.job === 'defter' ? (tok[0] === 'm' ? (on ? '✔' : '○') : on ? '✘' : '✎') : isToggle(tok) ? (on ? '✔' : '○') : badge(tok)); el(b, 'span', '', tokText(q, tok)); if (place) el(b, 'b', '', String(pinName(place)));
    if (!isToggle(tok)) b.addEventListener('pointerdown', (e) => { drag = { tok, x: e.clientX, y: e.clientY, ghost: null }; dragged = false; });
    const click = b.onclick; b.onclick = () => { if (!dragged && legal.has(id)) click(); dragged = false; };
  });
}
addEventListener('pointermove', (e) => { if (!drag) return; if (!drag.ghost) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14) return; dragged = true; drag.ghost = el(document.body, 'div', 'ghost', badge(drag.tok)); } drag.ghost.style.transform = `translate(${e.clientX - 28}px,${e.clientY - 28}px)`; });
function drop(e) {
  if (!drag) return; const d = drag; drag = null; if (!d.ghost) return; d.ghost.remove(); if (e.type !== 'pointerup' || K.S.step !== 'fly') return;
  const pin = [...document.elementsFromPoint(e.clientX, e.clientY)].find((x) => x.dataset?.place); if (!pin) return;
  const S = K.S, place = pin.dataset.place, i = S.toks.indexOf(d.tok); if (i < 0) return;
  if (S.held !== d.tok) api.step('tok-' + (i + 1)); if (K.S.at !== place) api.step('fly-' + num(place)); if (R.arrived(K.S)) api.step('put'); // uzaksa Alaz önce oraya uçar
}
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
// İlk görevde hattın ucu anında uyarır; sonraki görevlerde yardım azalır ve kusur ancak denetimde görülür.
let wetSaid = '', wetUntil = 0; // hat suya itilirse görevde bir kez, birkaç saniye, yönergenin altında açıklanır
function segmentWarn() {
  const S = K.S, q = R.cur(S); if (!lineJob(q) || S.qi !== 0 || S.ans.track.length < 2) return '';
  const tail = L.line(S.w, S.ans.track).slice(-12);
  return tail.some((p) => p.steep >= 20) ? t('j.warn.dik') : tail.some((p) => p.sea) ? t('j.warn.su') : '';
}
function demoTip() {
  const S = K.S, q = R.cur(S), c = S.caption; if (!c) return t('j.demo.start') + ' ' + t('j.demo.' + q.job);
  if (c.id.startsWith('fly-')) { const m = L.measure(S.w, ...L.at(S.w, c.at)); return t('j.demo.fly', { n: pinName(c.at) }) + (here() ? ' ' + t('j.here', { n: pinName(c.at), m: metre(m.h), s: t('hud.' + L.slopeWord(m.slope)) }) : ''); }
  if (c.id.startsWith('tok-')) return t(q.job === 'defter' ? 'j.demo.stamp' : c.tok.startsWith('e.') ? 'j.demo.ev' : 'j.demo.tok', { name: tokText(q, c.tok) });
  if (c.id.startsWith('draw-')) return t('j.demo.draw', { n: pinName(c.at) });
  if (c.id === 'load') return t('j.demo.load', { n: pinName(c.at) });
  if (c.id === 'cloud') return t('j.demo.cloud');
  if (c.id === 'put') return t('j.demo.put', { n: pinName(c.at) });
  return t('j.demo.check');
}
// Yardım bölüm içinde azalır: 1. istek adım adım, 2. istek kuralı hatırlatır, sonrakiler yalnız ölçüyü söyler.
// Bulut bölümünde her an tek kısa cümle.
function bulutTip(S, q) {
  const moving = !!view?.cloud?.();
  if (R.guessing(S, q)) return t('j.bulut.ask');
  if (moving) return S.ans.guess != null ? t('j.bulut.wait', { n: 'ABC'[R.guessOrder(S).indexOf(S.ans.guess)] }) : t('j.bulut.watch');
  if (S.hint) return t('j.hint.bulut');
  if (S.at && !R.arrived(S)) return t(prefs.easy || fast ? 'j.wait' : 'j.steer', { n: pinName(S.at) });
  if (S.held) return t('j.bulut.held');
  if (S.at) return t(S.ans.cloud ? 'j.bulut.place' : 'j.bulut.here', { n: pinName(S.at) });
  if (S.ans.guess != null && !Object.keys(S.ans.put).length) { const order = R.guessOrder(S), n = 'ABC'[order.indexOf(1)]; return S.ans.guess === 1 ? t('j.bulut.hit', { n }) : t('j.bulut.miss', { n, m: 'ABC'[order.indexOf(S.ans.guess)] }); }
  return t(S.ans.cloud ? 'j.bulut.read' : S.qi === 1 ? 'j.how.bulut' : 'j.first.bulut');
}
function jobTip() {
  const S = K.S, q = R.cur(S);
  if (S.demo) return demoTip();
  if (q.job === 'bulut') return bulutTip(S, q);
  if (S.fixed && !S.at && lineJob(q) && !R.reached(S, q)) return t(S.fixed === 'bas' ? 'j.repair.start' : 'j.repair');
  if (S.hint) return t('j.hint.' + q.job);
  if (S.at && !R.arrived(S)) return t(prefs.easy || fast ? 'j.wait' : 'j.steer', { n: pinName(S.at) });
  if (lineJob(q) && R.reached(S, q)) return t('j.reached.' + q.job);
  if (S.at && q.job === 'kervan' && (S.ans.load || S.at === q.ends[1])) return (segmentWarn() ? segmentWarn() + ' ' : '') + t(S.ans.load ? 'j.loaded' : 'j.at.market');
  if (S.at) { const m = L.measure(S.w, ...L.at(S.w, S.at)), warn = segmentWarn(); return (warn ? warn + ' ' : '') + t('j.here', { n: pinName(S.at), m: metre(m.h), s: t('hud.' + L.slopeWord(m.slope)) }) + (S.qi === 0 ? ' ' + t('j.first.here.' + q.job) : ''); }
  if (S.held) return t('j.held', { name: tokText(q, S.held) });
  if (q.job === 'defter' && S.ans.on.length && !R.claimPins(q.claims[S.ans.on[0]]).every((p) => S.seen?.includes(p))) return t('j.claim.first');
  if (q.job === 'kervan' && S.ans.load) return t('j.loaded');
  const ends = q.job === 'kervan' ? 'j.market' : q.ends ? 'j.ends' : '';
  if (S.qi === 0) return t('j.first.' + q.job) + (ends ? ' ' + t(ends) : '');
  if (S.qi === 1) return t('j.how.' + q.job) + (ends ? ' ' + t(ends) : '');
  return t(ends || 'j.free');
}
// Yanlışın nedeni: ölçülen yer + bu işin gerekçesi
// Bulut bölümünün cümleleri sabit değildir: her biri yağış modelinin o yer için verdiği sonuçtan kurulur.
const said = (v, need) => t(v.key, { climb: v.climb.toLocaleString('tr-TR'), ridge: v.ridge.toLocaleString('tr-TR'), left: v.left, need });
// Kart ve görüntü hep aynı yeri anlatır: önce yanlış konan (ya da bahçe), sonra öteki; her biri numarasıyla. Sonra, doğruysa, yıllar geçer.
const tour = { key: '', ix: -1, timer: 0 };
const order = (S) => Object.keys(S.ans.put).sort((a, b) => (b === S.why?.tok) - (a === S.why?.tok) || (b === 'u.bahce') - (a === 'u.bahce'));
function toured(ix) { tour.ix = ix; if (ix === 2) view?.season(); else view?.show(ix); render(); }
function playTour(S) {
  const key = [S.li, S.qi, S.stats.wrong, S.q[S.qi], Object.values(S.ans.put).join()].join(); if (key === tour.key) return;
  tour.key = key; tour.ix = -1; clearTimeout(tour.timer); if (prefs.motion) { tour.ix = 0; setTimeout(() => view?.show(0), 0); return; }
  const next = (ix, wait) => { tour.timer = setTimeout(() => { if (K.S.step !== 'landed' || tour.key !== key) return; toured(ix); if (ix === 0) next(1, 6500); else if (ix === 1 && !K.S.err) next(2, 6500); }, wait); };
  next(0, 2500);
}
function cloudCard(card, S, q) {
  const toks = order(S), line = (tok) => { const at = S.ans.put[tok]; return `${t('j.bulut.head', { n: pinName(at), what: t('j.need.' + tok) })} ${said(R.told(q, tok, at), t('j.need.' + tok))}`; };
  if (fast || !view) { for (const tok of toks) el(card, 'p', '', line(tok)); el(card, 'p', '', t('j.bulut.climate')); return; }
  playTour(S);
  if (tour.ix < 0) { el(card, 'b', 'look', t('j.bulut.look')); return; }
  if (tour.ix < 2) el(card, 'p', 'scene', line(toks[tour.ix])).dataset.at = S.ans.put[toks[tour.ix]]; else el(card, 'p', 'scene', `${t('j.bulut.years')} ${t('j.bulut.climate')}`);
  const chips = el(card, 'div', 'chips');
  [...toks.map((tok) => pinName(S.ans.put[tok])), ...(S.err ? [] : [t('j.bulut.chip')])].forEach((label, i) => { const b = el(chips, 'button', '', label); b.type = 'button'; b.setAttribute('aria-pressed', String(tour.ix === i)); b.onclick = () => { clearTimeout(tour.timer); toured(i); }; });
}
function reason() {
  const S = K.S, q = R.cur(S), w = S.why, k = 'j.' + q.id;
  if (w.kind === 'source') return t(k + '.no');
  if (w.kind === 'line') return q.job === 'kervan' ? t('j.line.' + w.code) + (w.code === 'E_SLOPE' ? ' ' + t('j.kervan.drop') : '') : `${t('j.line.' + w.code)} ${t(k + '.no')}`;
  if (w.kind === 'order') return `${t('j.order', { n: w.n })} ${t(k + '.no')}`;
  if (w.kind === 'evidence') return t('j.evi.wrong');
  if (w.kind === 'claim') return `${t('j.claim.true')} ${measured(q.claims[w.tok])}`;
  if (w.kind === 'missing') return t('j.koyk.eksik');
  if (w.kind === 'ev') return t(`${k}.no.${w.tok}`);
  const m = L.measure(S.w, ...L.at(S.w, w.at || S.landed)), tok = q.job === 'onar' ? 'f.' + F(w.tok.slice(2)) : w.tok;
  return `${w.at ? t('j.here', { n: pinName(w.at), m: metre(m.h), s: t('hud.' + L.slopeWord(m.slope)) }) + ' ' : ''}${t(`${k}.no.${tok}`)}`;
}
function jobCard(card) {
  const S = K.S, q = R.cur(S), good = !S.err; card.className = 'land job ' + (good ? 'good' : 'bad');
  el(card, 'h2', '', good ? t('fb.jobGood') : t('fb.jobBad')).dataset.gaConfirmed = S.why?.kind === 'source' ? 'load' : 'check';
  if (q.job === 'bulut' && !S.demo) cloudCard(card, S, q);
  else el(card, 'p', '', good ? q.job === 'defter' ? `${t('j.claim.false')} ${measured(q.claims[q.on[0]])}` : t(`j.${q.id}.ok`, vars()) : reason());
  const real = `j.${q.id}.real`; if (good && t.has(real)) { const r = el(card, 'p', 'real'); el(r, 'b', '', t('ui.real')); r.append(' ' + t(real)); }
  if (q.job === 'bulut' && !S.demo) { // kesit, görünen sahnenin yerini bulutu ve yağmuruyla çizer; yıllar sonra sahnesinde kesit yoktur
    const tok = fast || !view ? order(S)[0] : order(S)[tour.ix]; if (tok) { const c = el(card, 'canvas'); c.dataset.place = S.ans.put[tok]; cardCloud(c, q, S.ans.put[tok]); }
    action(card, 'next', t(good ? 'act.next' : 'act.retry')); return;
  }
  const c = el(card, 'canvas');
  if (lineJob(q) && S.ans.track.length > 1) { const p = L.line(S.w, S.ans.track); paintSection(...ready(c), S.w, null, { data: Array.from({ length: 91 }, (_, i) => p[Math.round(i / 90 * (p.length - 1))].h) }); } // yolun boyuna kesiti
  else drawSection(c, S.w, S.landed, true);
  if (S.demo) { el(card, 'h2', '', t('j.demo.head')); card.prepend(card.lastChild); card.querySelectorAll('h2')[1]?.remove(); action(card, 'demo-next', t('j.demo.end')); return; }
  if (good && q.job === 'etki' && q.put['x.azalan'] && view) { // kıyının önceki ve sonraki hâli yan yana okunamaz; düğmeyle sırayla gösterilir
    c.remove(); // kesit yerine kıyı karşılaştırması: kart üst paneli örtmesin
    el(card, 'p', 'legend', t(shoreBefore ? 'j.shore.before' : 'j.shore.after'));
    const b = el(card, 'button', '', t(shoreBefore ? 'j.shore.showAfter' : 'j.shore.showBefore')); b.type = 'button'; b.onclick = () => { sound(); shoreBefore = !shoreBefore; view.before(shoreBefore); render(); };
  }
  action(card, 'next', t(good ? 'act.next' : lineJob(q) && S.why?.kind === 'line' && S.miss < 2 ? 'act.fix' : 'act.retry'));
}
let shoreBefore = false;
function openSections() {
  const S = K.S, g = $('sec-list'); g.replaceChildren();
  R.LEVELS.forEach((l, i) => { const b = el(g, 'button'), open = i <= S.unlocked; b.type = 'button'; b.disabled = !open; if (i === S.li) b.setAttribute('aria-current', 'true'); el(b, 'i', '', String(i + 1)); el(b, 'b', '', t('level.' + (i + 1))); el(b, 'span', S.mastered[l.id] ? 'yes' : '', t(!open ? 'ui.locked' : S.mastered[l.id] ? 'ending.alone' : S.completed[l.id] ? 'ending.done' : 'ui.open')); b.onclick = () => { $('sections').close(); goTo(i); }; });
  $('sections').showModal();
}
function goTo(i) { const S = K.S; S.events = []; S.done = false; if (R.jumpTo(S, i)) { relay(); save(); update(); } }

// ---- ekran
function sound() { if (usedSound || prefs.muted || !view) return; usedSound = true; view.sound.start(); }
function setMute(m, keep = true) { prefs.muted = !!m; if (m) window.speechSynthesis?.cancel(); $('mute').setAttribute('aria-pressed', String(prefs.muted)); $('mute').setAttribute('aria-label', t(prefs.muted ? 'ui.unmute' : 'ui.mute')); view?.sound.set(prefs.muted); if (!prefs.muted && !usedSound && keep && view) { usedSound = true; view.sound.start(); } if (keep) store.set('-ayar', prefs); }
function render() {
  const S = K.S, lv = R.level(S), q = R.cur(S), fly = S.step === 'fly', land = S.step === 'landed', legal = new Set(api.legalActions().map((a) => a.id));
  const job = q.job && S.step !== 'intro' && S.step !== 'end';
  const tk = [S.li, S.qi, S.plays[lv.id]].join(); if (tk !== tapKey) { tapKey = tk; taps = 0; note = ''; }
  if (S.step !== 'intro') news = ''; const free = !!view && !fast && R.isFree(S) && taps < 3;
  document.body.dataset.step = S.step; $('level').textContent = t('ui.level', { n: S.li + 1, total: R.LEVELS.length, name: t('level.' + (S.li + 1)) });
  const intro = S.step === 'intro'; $('goal').toggleAttribute('data-ga-goal', !intro);
  $('request').hidden = (S.step === 'landed' && q.job === 'defter') || S.step === 'intro' || S.step === 'end'; $('count').textContent = S.demo ? t('j.demo.head') : t('ui.request', { n: S.qi + 1, total: S.q.length }); $('goal').textContent = q.job ? t(`j.${q.id}.ask`, vars()) : t('task.' + q.id);
  const tip = $('tip'); tip.hidden = land; tip.className = S.hint ? 'hint' : ''; tip.textContent = q.job ? note || jobTip() : S.hint ? t(S.hint > 2 ? 'hint.3' : `hint.${q.site}.${S.hint}`) : S.at ? t('fb.at', { n: num(S.at) }) : note || t(free ? 'fb.fly' : S.qi ? 'fb.free' : 'fb.start');
  if (q.job && wetSaid === q.id && Date.now() < wetUntil && laying() && S.ans.track.length > 1) el(tip, 'span', 'wet', t('j.wet'));
  tip.dataset.gaConfirmed = !fly ? '' : S.hint ? 'hint' : S.at ? 'fly-' + num(S.at) : S.qi ? 'next' : 'start';
  $('chart').hidden = S.step === 'intro' || S.step === 'end'; $('gauge').hidden = !fly; $('guide').hidden = !(q.job && fly && S.at && !R.arrived(S) && view); me.hidden = !fly; $('pilot').hidden = !fly;
  const pins = $('pins'); pins.replaceChildren(); document.body.classList.toggle('job', !!job); document.body.classList.toggle('bulut', q.job === 'bulut' && S.step !== 'intro'); document.body.classList.toggle('laying', laying()); spread = {}; if (!$('chart').hidden) { if (job) spreadPins(); drawPaper(); const want = !q.job && S.step === 'fly' && S.hint >= 2 && !S.demo ? [...R.goodActions(S)][0] : ''; // işlerde yardım yöntemi söyler, yeri göstermez
    S.sites.forEach((s, i) => { const [u, v] = pinAt(s), id = 'fly-' + (i + 1); let b; if (S.step === 'fly' && dark(s)) { b = el(pins, 'button', 'dark', '?'); b.type = 'button'; b.setAttribute('aria-label', t('ui.dark')); b.onclick = tapDark; } else if (s === S.at && fly) { b = el(pins, 'button', 'here', String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', t('act.fly', { n: i + 1 })); b.onclick = () => view?.back(); } else if (legal.has(id)) { b = action(pins, id, String(i + 1)); b.setAttribute('aria-label', t('act.fly', { n: i + 1 })); } else { b = el(pins, 'button', '', String(i + 1)); b.disabled = true; b.style.pointerEvents = 'none'; if (S.demo && S.at === s) b.className = 'here'; if (s === (S.landed || S.at)) b.className = 'here'; } b.style.left = u * 100 + '%'; b.style.top = v * 100 + '%'; if (S.hint >= 3 && !q.job && F(s) === q.site) b.classList.add('glow'); if (want === id) b.classList.add('glow'); b.dataset.place = s; if (job) { if (b.textContent !== '?') b.textContent = pinName(s); const tok = Object.keys(S.ans.put).find((k) => S.ans.put[k] === s), at = S.ans.path.indexOf(s); if (q.job === 'kervan' ? s === q.ends[1] : q.ends?.includes(s)) b.classList.add('end'); /* kervanda kaynağın yeri işaretlenmez */ if (tok) el(b, 'em', '', badge(tok)); else if (at >= 0) el(b, 'em', 'n', String(at + 1)); } }); }
  const pilot = $('pilot'); pilot.replaceChildren();
  if (fly && S.demo) { if (legal.has('demo-next')) action(pilot, 'demo-next', t('j.demo.next'), 'land'); else el(pilot, 'button', '', t('j.wait')).disabled = true; }
  else if (fly) { const extra = (key, fn) => { const b = el(pilot, 'button', '', t(key)); b.type = 'button'; b.onclick = fn; return b; };
    const guess = legal.has('guess-1'); document.body.classList.toggle('guess', guess); if (legal.has('hint')) action(pilot, 'hint', t('act.hint')); if (!laying()) extra(high ? 'ui.viewBack' : 'ui.view', () => { high = !high; view?.setHigh(high); render(); }); if (q.job && !laying()) { const e = extra(prefs.easy ? 'j.easy.on' : 'j.easy.off', () => { prefs.easy = !prefs.easy; view?.setEasy(prefs.easy || fast); store.set('-ayar', prefs); render(); }); e.setAttribute('aria-pressed', String(!!prefs.easy)); }
    const f = extra('ui.flap', () => { sound(); if (feathers > 0 && view?.gust()) feathers--; else view?.flap(); flapLabel(); }); f.id = 'flap'; flapLabel(); if (!q.job && S.at) action(pilot, 'confirm-land', t('act.landN', { n: num(S.at) }), 'land');
    if (legal.has('back')) action(pilot, 'back', t('j.back'));
    if (legal.has('undo')) action(pilot, 'undo', t(q.job === 'rota' ? 'j.clear' : q.job === 'kervan' ? 'j.drop' : 'j.undo'));
    if (legal.has('load')) action(pilot, 'load', t('j.load'), 'land');
    if (legal.has('guess-1')) for (const n of [1, 2, 3]) action(pilot, 'guess-' + n, t('j.guess', { n: 'ABC'[n - 1] }), 'guess');
    if (legal.has('cloud')) action(pilot, 'cloud', t('j.cloud'), legal.has('put') ? '' : 'land');
    if (legal.has('put')) action(pilot, 'put', t(q.job === 'akarsu' ? 'j.addsu' : 'j.put'), 'land');
    if (legal.has('check')) action(pilot, 'check', t(q.job === 'rota' ? 'j.build' : q.job === 'kervan' ? 'j.deliver' : 'j.check'), legal.has('put') ? '' : 'land'); }
  if (laying()) { $('flap')?.remove(); $('gauge').hidden = true; const box = (id) => $(id).getBoundingClientRect(), c = stage.getBoundingClientRect(); view?.pad({ l: $('chart').hidden ? 0 : box('chart').right - c.left, t: box('tip').top - c.top + 3 * (parseFloat(getComputedStyle($('tip')).lineHeight) || 25) + 16, // sabit pay: iletinin boyu haritayı oynatmaz
    r: c.right - box('pilot').left, b: c.height > 600 ? 40 : 0 }); }
  drawTray(legal); if (!$('tray').hidden) $('tray').style.bottom = (pilot.offsetHeight + 28) + 'px';
  const card = $('card'); card.hidden = fly; card.replaceChildren();
  if (land && q.job) jobCard(card);
  else if (land) { const good = !S.err, m = metre(L.height(S.w, ...L.WORLDS[S.w].sites[S.landed])); card.className = 'land ' + (good ? 'good' : 'bad'); el(card, 'h2', '', good ? t('fb.good', { name: t('name.' + F(S.landed)) }) : t('fb.bad')).dataset.gaConfirmed = 'confirm-land';
    el(card, 'p', '', good ? t('ok.' + q.build) : `${t(`site.${F(S.landed)}.${S.err}`, { m })} ${t(`need.${q.build}.${S.err}`)}`); if (good) { const r = el(card, 'p', 'real'); el(r, 'b', '', t('ui.real')); r.append(' ' + t('real.' + q.build)); } const c = el(card, 'canvas'); drawSection(c, S.w, S.landed, true); action(card, 'next', t(good ? 'act.next' : 'act.retry')); }
  if (S.step === 'intro') { const n = S.li + 1; card.className = 'intro'; card.dataset.n = n; el(card, 'h2', '', t(`intro.${n}.title`)); el(card, 'p', '', t(`intro.${n}.text`)).dataset.gaGoal = ''; if (news) el(card, 'p', 'real', news); const show = [['vadi'], ['ova', 'plato'], ['delta', 'koy', 'yamac', 'dag']][S.li] || [];
    if (show.length) { const f = el(card, 'div', 'forms'); for (const s of show) { const g = el(f, 'figure'), c = el(g, 'canvas'), k = el(g, 'figcaption'); el(k, 'b', '', t('name.' + s)); k.append(t('def.' + s)); } if (n === 1) { const m = el(f, 'div', 'measure'); el(m, 'p', '', t('intro.1.a')); el(m, 'p', '', t('intro.1.b')); } [...f.querySelectorAll('canvas')].forEach((c, i) => drawSection(c, n === 3 ? 1 : 0, show[i], false, n === 3)) /* bağımsız bölümde çizim, göstergedeki yerle eşleştirilemesin */; /* sütunlar yerleşince çizilir */ }
    action(card, 'start', t('act.start')).dataset.gaPrompt = 'start'; if (legal.has('demo')) action(card, 'demo', t('j.demo.btn'), S.demoSeen ? 'ghost-btn' : 'demo-btn'); }
  if (S.step === 'end') { card.className = 'end'; el(card, 'h2', '', t('ending.title')); el(card, 'p', '', t('ending.text')); const g = el(card, 'div', 'levels'); R.LEVELS.forEach((l, i) => { const b = el(g, 'button'), ind = l.phase === 'independent' || l.phase === 'transfer', y = S.mastered[l.id]; b.type = 'button'; el(b, 'b', '', t('level.' + (i + 1))); el(b, 'span', ind ? (y ? 'yes' : 'no') : '', t(ind ? (y ? 'ending.alone' : 'ending.retry') : 'ending.done')); b.onclick = () => goTo(i); }); const b = el(card, 'button', '', t('act.again')); b.id = 'again'; b.type = 'button'; b.onclick = () => { sound(); R.restart(S); relay(); save(); update(); }; }
  drawGauge();
}
let told = false;
function flapLabel() { const b = $('flap'); if (!b) return; b.classList.toggle('gust', feathers > 0); b.textContent = feathers > 0 ? t('ui.gust', { n: feathers }) : t('ui.flap'); }
// Dinle: cihazın Türkçe sesi varsa ekrandaki metni okur; dış servis kullanılmaz.
function speak() { const y = window.speechSynthesis; if (!y || prefs.muted) return; y.cancel(); const card = $('card'), text = card.hidden ? $('goal').textContent + ' ' + $('tip').textContent : [...card.querySelectorAll('h2,p,figcaption')].map((e) => e.textContent).join('. '), u = new SpeechSynthesisUtterance(text), v = y.getVoices().find((q) => /^tr/i.test(q.lang)); u.lang = 'tr-TR'; if (v) u.voice = v; u.rate = 0.95; y.speak(u); }
$('listen').onclick = () => { api.step('listen'); };
let chain = Promise.resolve();
// Üç boyut yoksa uçuş görüntüsü de yoktur: varış hemen sayılır.
// Parmakla çizilen hat: görünüm Alaz'ın geçtiği noktaları bildirir, kural hattı uzatır.
function onTrack(x, z) { const S = K.S, q = R.cur(S), had = R.reached(S, q), some = S.ans.track.length > 1; if (!R.lay(S, x, z)) return false; view.trail(S); if (note) { note = ''; render(); } if (S.wet && wetSaid !== q.id) { wetSaid = q.id; wetUntil = Date.now() + 6000; setTimeout(() => { if (K.S.step === 'fly') render(); }, 6100); render(); } if (had !== R.reached(S, q) || some !== S.ans.track.length > 1 || segmentWarn() || S.qi === 0) render(); else if (!$('chart').hidden) drawPaper(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 600); return true; }
// Yol üstündeki kısa yolculuk: sonuç kartı küçülür, “Atla” düğmesi çıkar.
function onRide(on) { document.body.classList.toggle('riding', on); $('skipride')?.remove(); if (on) { const b = el(document.body, 'button', '', t('j.skip')); b.type = 'button'; b.id = 'skipride'; b.onclick = () => view.skipRide(); } }
const land3d = () => { if (!view && K.S.step === 'fly' && R.cur(K.S).job && K.S.at && !R.arrived(K.S)) api.step('arrive'); };
function update(instant = false) { render(); if (!view) { if (document.documentElement.dataset.view === '2d') setTimeout(land3d, 0); return; } const c = $('curtain'), swap = view.land?.w !== K.S.w; if (swap && !fast) c.classList.remove('off'); chain = chain.then(async () => { if (swap) await new Promise((r) => setTimeout(r, fast ? 0 : 60)); await view.sync(K.S, instant, dark); if (swap) { render(); } c.classList.add('off'); }).catch((e) => { console.error(e); c.classList.add('off'); }); }
function save() { if (K.S.demo) return; const s = api.snapshot(); bridge.emit('save', { snapshot: s }); if (!bridge.embedded && !params.has('seed')) store.set('', s); }
const relay = () => { if (K.S.demo) return; for (const e of K.S.events) bridge.emit(e.type, e.payload); };
K.on((type, a) => {
  if (type === 'step' && a.id === 'listen') { speak(); return; }
  window.speechSynthesis?.cancel(); note = ''; if (type !== 'step' || a.id === 'next' || a.id === 'check') { shoreBefore = false; view?.before(false); }
  if (type === 'step' && a.id === 'arrive') { render(); if (lineJob(R.cur(K.S))) { view?.trail(K.S); clearTimeout(saveTimer); saveTimer = setTimeout(save, 250); } return; }
  if (type === 'step') { relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 250);
    if ((a.id === 'confirm-land' || a.id === 'check' || (a.id === 'load' && K.S.step === 'landed')) && !prefs.muted && view) setTimeout(() => { if (K.S.step === 'landed') view.sound.event(K.S.err ? 'bridge' : 'finish', { count: 1, goal: 1 }); }, fast ? 0 : 1700); }
  if (type === 'step' && K.S.done && bridge.meb) { bridge.meb(R.LEVELS.at(-1).id, 5); bridge.mebSkip?.(); } // son bölümün soruları
  if (type === 'step' && (a.id === 'put' || a.id.startsWith('tok-') || a.id === 'load' || a.id === 'undo' || a.id === 'demo-next') && !prefs.muted) view?.sound.event('collect', { streak: a.id === 'put' ? 3 : 1 });
  update(type !== 'step');
});

// ---- göstergeler
let tick = 0, cloudWas = false;
function onFrame(p) {
  if (++tick % 3) return; guide(p); const [u, v] = chartAt(...onMap(K.S.w, p.x, p.z)), r = $('chart'); if (!r.hidden) { me.style.transform = `translate(${Math.max(0.03, Math.min(0.97, u)) * r.clientWidth}px,${Math.max(0.03, Math.min(0.97, v)) * r.clientHeight}px) rotate(${turn() * Math.PI / 2 - p.yaw}rad)`; }
  if (tick % 9 === 0) drawGauge(p);
  const moving = !!view?.cloud?.(); if (moving !== cloudWas) { cloudWas = moving; gaugeKey = ''; if (K.S.step === 'fly') render(); }
}
// Hedef oku: seçilen yer hangi yönde ve ne kadar uzakta. Hava etkisi de burada yazar.
function guide(p) {
  const S = K.S, g = $('guide'), w = $('wind'); const word = p.wind ? t('j.wind.' + p.wind) : ''; if (w.textContent !== word) w.textContent = word; w.hidden = !word || S.step !== 'fly';
  if (g.hidden || !S.at) return; const [x, z] = L.at(S.w, S.at), dx = x - p.x, dz = z - p.z, turnTo = Math.atan2(-dx, -dz) - p.yaw;
  g.firstElementChild.style.transform = `rotate(${-turnTo}rad)`; g.lastElementChild.textContent = t('j.guide', { n: pinName(S.at), m: (Math.hypot(dx, dz) * L.SCALE / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) });
}
// Bulutla birlikte ilerleyen kesit: üstte arazi ve bulut, altında o ana kadar yağan yağmur. mark: kartta gösterilen yer.
function paintCloud(x, w, H, cloud, mark = -1) {
    const n = cloud.h.length, px = (i) => (cloud.flip ? n - 1 - i : i) / (n - 1) * w, low = 24, base = H - low - 2, top = Math.max(80, ...cloud.h), y = (h) => base - h / top * Math.max(8, base - (mark < 0 ? 32 : 38)), most = Math.max(0.5, ...cloud.rain);
    x.fillStyle = '#bfe0f2'; x.beginPath(); x.roundRect(0, 0, w, H, 10); x.fill(); x.beginPath(); x.moveTo(px(0), base); cloud.h.forEach((h, i) => x.lineTo(px(i), y(h))); x.lineTo(px(n - 1), base); x.fillStyle = '#b98f5a'; x.fill();
    x.fillStyle = '#4aa3bd'; cloud.h.forEach((h, i) => { if (h <= 0) x.fillRect(px(i) - w / n / 2, base - 4, w / n + 1, 4); });
    // alttaki çubuklar toprağın aldığı yağıştır: rengi de yerdeki izle aynı (kuru sarı, orta, gür)
    x.fillStyle = '#17303c'; x.fillRect(0, base, w, H - base); for (let i = 0; i <= cloud.i; i++) if (cloud.h[i] > 0) { const word = L.rainWord(cloud.rain[i]); x.fillStyle = word === 'bol' ? '#2f9e3a' : word === 'orta' ? '#9db84a' : '#e8b847'; const bar = Math.max(3, cloud.rain[i] / most * low); x.fillRect(px(i) - w / n / 2, H - bar, Math.max(2, w / n - 0.5), bar); }
    const cx = Math.max(24, Math.min(w - 24, px(mark < 0 ? cloud.i : mark))), r = 6 + 8 * Math.sqrt(cloud.water), cy = 15, shade = Math.round(255 - 130 * cloud.water); x.fillStyle = `rgb(${shade},${shade + 6},${shade + 18})`; for (const [dx, dy, k] of [[0, -2, 1], [-r, 2, .7], [r, 2, .7]]) { x.beginPath(); x.arc(cx + dx, cy + dy, r * k * .8, 0, 7); x.fill(); }
  if (mark < 0) return; // karttaki kesit: bulut yerin üstünde, altında o yerin aldığı yağmur ve yerin kendisi
  const at = px(mark), ground = y(cloud.h[mark]), drops = Math.min(14, Math.round(cloud.rain[mark] * 50));
  x.strokeStyle = '#2f7fc8'; x.lineWidth = 2; for (let k = 0; k < drops; k++) { const dx = ((k * 7) % 29) - 14, dy = 26 + ((k * 11) % Math.max(6, ground - 38)); x.beginPath(); x.moveTo(at + dx, dy); x.lineTo(at + dx - 2, dy + 7); x.stroke(); }
  x.fillStyle = '#b5521f'; x.beginPath(); x.arc(at, ground, 6, 0, 7); x.fill(); x.strokeStyle = '#fff6df'; x.stroke();
  x.fillStyle = '#17303c'; x.font = '700 15px "Atkinson Hyperlegible Next"'; x.textAlign = 'left'; x.fillText(t('j.bulut.wind'), 8, 14);
}
function cardCloud(c, q, place) {
  const { path, here } = L.cloud(K.S.w, ...L.at(K.S.w, place), q.wind), land = path.findIndex((p) => p.h > 0), start = Math.max(0, land - 8, here - 45), part = path.slice(start, Math.min(path.length, here + 24));
  paintCloud(...ready(c), { h: part.map((p) => p.h), rain: part.map((p) => p.rain), i: part.length - 1, water: path[here].water, flip: false, at: here - start }, here - start);
}
// Işık seçiliyken gösterge o ışığın yerini ölçer; serbest uçuşta kuşun altını. Ölçülen yer göstergenin üstünde yazar.
let gaugeKey = '';
function drawGauge(p = view?.state()) {
  const S = K.S; if ($('gauge').hidden) return;
  const cloud = view?.cloud?.(); $('gauge').classList.toggle('cloud', !!cloud);
  if (cloud) { $('gauge').dataset.of = 'cloud'; $('g-what').textContent = t('hud.cloud'); paintCloud(...ready($('under')), cloud); return; }
  const light = here() && !(p && p.site === S.at && (p.mode === 'free' || p.mode === 'steer')), c = $('under'), W = c.clientWidth, H = c.clientHeight; if (!W) return;
  const key = light ? [S.w, S.at, pinName(S.at), W, H].join() : ''; if (light && key === gaugeKey) return; gaugeKey = key;
  $('gauge').dataset.of = light ? 'light' : 'bird'; $('g-what').textContent = light ? t('hud.light', { n: pinName(S.at) }) : t('hud.under');
  if (light) { const m = L.measure(S.w, ...L.at(S.w, S.at)); $('g-h').textContent = t('ui.metre', { m: metre(m.h) }); $('g-s').textContent = t('hud.' + L.slopeWord(m.slope)); const [x] = ready(c); x.beginPath(); x.roundRect(0, 0, W, H, 10); x.clip(); paintSection(x, W, H, S.w, S.at, { mini: true, mark: true }); return; }
  if (!p || !view?.land) { $('g-h').textContent = $('g-s').textContent = '–'; ready(c); return; }
  const l = view.land, h = l.y(p.x, p.z), wet = h < 0 || L.WORLDS[S.w].rivers.some((r) => { const q = L.near(r.line, p.x, p.z); return q.d < q.w; }); $('g-h').textContent = wet ? t('hud.water') : t('ui.metre', { m: metre(h) }); $('g-s').textContent = wet ? '–' : t('hud.' + L.slopeWord(Math.atan(l.slope(p.x, p.z, 9)) * 57.3));
  const [x, w] = ready(c), y = (q) => H - 5 - Math.max(0, q) / 165 * (H - 12);
  x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 60; i++) { const d = (i / 60 - 0.35) * 260; x.lineTo(i / 60 * w, y(l.y(p.x - Math.sin(p.yaw) * d, p.z - Math.cos(p.yaw) * d))); } x.lineTo(w, H); x.fillStyle = '#d9b873'; x.fill(); x.fillStyle = '#4aa3bd'; x.fillRect(0, H - 5, w, 5); const bx = w * 0.35, by = Math.max(7, y(p.alt)); x.strokeStyle = '#ffffff99'; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, y(h)); x.stroke(); x.setLineDash([]); x.fillStyle = '#ff9b52'; x.beginPath(); x.moveTo(bx - 12, by - 4); x.lineTo(bx + 11, by); x.lineTo(bx - 12, by + 4); x.lineTo(bx - 7, by); x.fill();
}

// ---- dokunma: sürükle = yönlendir, dokun = ışığı seç
const stage = $('stage'); let down = null;
const local = (e) => { const c = stage.getBoundingClientRect(); return [e.clientX - c.left, e.clientY - c.top]; };
stage.addEventListener('pointerdown', (e) => { sound(); if (K.S.step !== 'fly') return; const ink = !!view?.roadMode(); down = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false, ink, held: ink && view.draw(...local(e), 'down') }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', (e) => { if (!down || down.id !== e.pointerId) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!down.drag && Math.hypot(dx, dy) < 14) return; down.drag = true; if (down.ink) { if (down.held) view.draw(...local(e), 'move'); else if (note !== t('j.grab')) { note = t('j.grab'); render(); } return; } const c = (v) => Math.max(-1, Math.min(1, v / 130)); view?.steer({ x: c(dx), y: c(dy) }); });
const up = (e) => { if (!down || down.id !== e.pointerId) return; const d = down; down = null; view?.steer(null);
  const tap = !d.drag && e.type === 'pointerup' && K.S.step === 'fly', s = tap ? view?.pick(e.clientX, e.clientY, d.ink ? 26 : 46) : null; // çizerken sayı yalnız tam üstüne dokununca uçurur
  const go = s && !(d.ink && R.cur(K.S).ends?.includes(s)); // çizim görevinde sayıya dokunmak yol çizmez; hattın iki ucu (A ve B) arazidir
  if (d.held) view.draw(...local(e), go ? 'cancel' : 'up');
  const spot = tap && R.cur(K.S)?.job === 'bulut' && R.guessing(K.S, R.cur(K.S)) ? view?.spot(e.clientX, e.clientY) : -1;
  if (spot >= 0) api.step('guess-' + (spot + 1));
  else if (go) { if (s === K.S.at) view.back(); else if (dark(s)) tapDark(); else api.step('fly-' + num(s)); }
  else if (tap && d.ink && !d.held && view.tap(...local(e)) === 'far') { note = t('j.tap.far'); render(); }
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

$('mute').onclick = () => setMute(!prefs.muted);
const settings = () => { const q = $('q'); q.replaceChildren(); for (const v of ['auto', 'light', 'full']) { const b = el(q, 'button', '', t('ui.' + v)); b.type = 'button'; b.setAttribute('aria-pressed', String(prefs.quality === v)); b.onclick = () => { prefs.quality = v; view?.setTier(v); store.set('-ayar', prefs); settings(); }; } $('motion').textContent = t(prefs.motion ? 'ui.on' : 'ui.off'); $('motion').setAttribute('aria-pressed', String(prefs.motion)); };
$('map-btn').onclick = () => openSections(); $('sec-close').onclick = () => $('sections').close();
$('motion').onclick = () => { prefs.motion = !prefs.motion; view?.reduced(prefs.motion); store.set('-ayar', prefs); settings(); };
$('gear').onclick = () => { settings(); $('settings').showModal(); }; $('set-close').onclick = () => $('settings').close();
addEventListener('resize', () => render());

function restore(s) { if (s && s.v === 1 && Array.isArray(s.q) && Array.isArray(s.sites) && R.LEVELS[s.li] && s.q.every((id) => R.TASKS_BY[id]) && ['intro', 'fly', 'landed', 'end'].includes(s.step)) { s.events = []; s.lit ??= []; if (R.upgrade(s)) news = t('ui.newroutes'); api.restore(s); return true; } return false; }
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
  view = await createView(stage, { reduced: prefs.motion || fast, fast, easy: !!prefs.easy || fast, tier: params.get('q') || prefs.quality, onFrame, onTrack, onRide, onArrive: (s) => { if (K.S.step === 'fly' && K.S.at === s && !R.arrived(K.S)) api.step('arrive'); }, onReach: (s) => { if (K.S.step === 'fly' && K.S.at !== s) api.step('fly-' + num(s)); }, onFeather: () => { feathers++; flapLabel(); if (feathers === 1 && !told && K.S.step === 'fly' && !K.S.hint) { told = true; note = t('fb.feather'); if (!K.S.at) $('tip').textContent = note; } } });
  view.sound.set(prefs.muted); await (chain = chain.then(() => view.sync(K.S, true, dark))); render(); document.documentElement.dataset.view = '3d'; window.__VIEW3D__ = view;
} catch (e) { console.warn('3B açılamadı', e); document.documentElement.dataset.view = '2d'; document.documentElement.dataset.viewReason = 'webgl'; $('tip').textContent = t('ui.no3d'); }
$('curtain').classList.add('off');
