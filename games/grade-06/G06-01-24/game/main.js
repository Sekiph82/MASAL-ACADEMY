// G06-01-24 Matematik Adası — bağlayıcı katman: kurallar (rules.js) + Wildblocks dünyası (js/) + MASAL köprüsü.
import { G, H, initView, initInput, readMove, tickCore, view } from './js/core.js';
import { ui, $, esc } from './js/ui.js';
import { startAudio, suspend, setMute, voice, audio, sfx } from './js/audio.js';
import { cur, loadWorld, worldSnapshot, onSave } from './js/save.js';
import * as ST from './js/stage.js';
import { U } from './js/gfx.js';
import { early } from './js/world.js';

const R = window.GAME_RULES, K = window.GAKernel(R);
window.__GA__ = K.api;
window.__GA_READY__ = false; // ada görünene kadar hazır sayılmaz
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
let t = (k) => k, childName = '', muted = params.has('mute'), ready = false, paused = false, endShown = false, weak = false;

// ---------- kayıt ve olaylar ----------
let saveTimer = 0;
const save = () => { if (saveTimer) return; saveTimer = setTimeout(() => { saveTimer = 0; bridge.emit('save', { snapshot: { rules: K.api.snapshot(), world: worldSnapshot() } }); }, 260); };
const flush = () => { clearTimeout(saveTimer); saveTimer = 0; bridge.emit('save', { snapshot: { rules: K.api.snapshot(), world: worldSnapshot() } }); };
onSave(save);
const relay = (events) => { for (const e of events || []) bridge.emit(e.type, e.payload); };

// ---------- eylem ----------
function act(id) {
  if (paused) return;
  const l0 = R.level(K.S);
  seen = { t: l0.stop || (l0.wave ? 'W' : l0.t), step: K.S.step }; // step() notifies the view synchronously, so this must be set first
  ST.noteAct(id);
  if (!K.api.step({ id })) { seen = null; return; }
  relay(K.S.events); save(); $('#goal').hidden = true;
}
let seen = null, last_ = null;
const mark = () => { const l = R.level(K.S); last_ = { t: l.stop || (l.wave ? 'W' : l.t), step: K.S.step }; };
K.on((ev, action) => {
  if (!ready) return;
  if (ev === 'step') {
    const before = seen || last_;
    seen = null;
    mark();
    ST.noteAct(action.id);
    if (action.id !== 'listen') $('#goal').hidden = true;
    ST.onStep(action, before);
    if (K.S.done) end();
  } else restart(false);
});

function restart(intro) {
  G.paused = paused = false; endShown = false; seen = null;
  ui.screen(null); ui.banner(null); ui.bubble(null); $('#powers').hidden = true; $('#next').hidden = true;
  ST.leaveStage(); ST.startStage({ intro }); mark();
  if (K.S.done) end();
}
/** Bitmiş dünyada küçük oyun yeniden açılır. Çekirdek biten oyunda adım kabul etmediği için durum buradan yüklenir. */
function replay(g) {
  const S = K.api.snapshot(); R.apply(S, { id: `replay-${g}` }); const events = S.events; S.events = []; K.api.restore(S); relay(events); save();
}
function end(delay = 4200) {
  if (endShown) return; endShown = true;
  const games = R.GROUPS.map((g) => [g, g === 'W' ? 'Canavar Meydanı' : window.MA_CONTENT.STOPS[g].name]);
    setTimeout(() => {
    if (!K.S.done) return;
    const bye = childName ? t('end.byeName', { name: childName }) : t('end.bye');
    const e = ui.screen(`<div class="panel end" data-ga-end><h1>Birinci dünya tamam!</h1><p>${esc(bye)}</p><p>Yeniden oynamak istediğin oyunu seç.</p><div class="again">${games.map(([g, n]) => `<button class="btn sun sm" data-again="${g}">${n}</button>`).join('')}</div><button class="btn" data-roam>Dünyada gez</button><button class="btn plain sm" data-ga-restart>${esc(t('ui.again'))}</button></div>`, 'dim');
    for (const b of e.querySelectorAll('[data-again]')) b.onclick = () => { ui.screen(null); endShown = false; replay(b.dataset.again); };
    e.querySelector('[data-roam]').onclick = () => { ui.screen(null); ST.roam(); };
    e.querySelector('[data-ga-restart]').onclick = () => { // tek dokunuşla hiçbir şey silinmez: önce sorulur
      const w = ui.screen(`<div class="panel end"><h1>Baştan mı başlayalım?</h1><p>Bitirdiğin dünya ve elmasların silinir. Geri gelmez.</p><button class="btn" data-keep>Hayır, kalsın</button><button class="btn plain sm" data-wipe>Evet, sil ve baştan başla</button></div>`, 'dim');
      w.querySelector('[data-keep]').onclick = () => { ui.screen(null); endShown = false; end(0); };
      w.querySelector('[data-wipe]').onclick = () => { const { mute, read } = cur(); Object.assign(loadWorld(null), { mute, read }); K.api.reset(1); relay(K.S.events); save(); };
    };
  }, delay);
}
G.onStageDone = (again) => { if (again) endShown = false; end(); };

// ---------- duraklat ve ses ----------
function setPaused(v) {
  if (v === paused) return; paused = G.paused = v; suspend(v); if (v) flush();
  const p = $('#pausebox'); p.hidden = !v; document.documentElement.dataset.gaState = v ? 'paused' : 'playing';
}
G.onPause = () => setPaused(true);
const syncMute = () => { setMute(muted); const b = $('#mute'); b.setAttribute('aria-pressed', String(muted)); b.setAttribute('aria-label', muted ? 'Ses kapalı' : 'Ses açık'); };
const syncVoice = () => { const b = $('#voice'), on = !!audio.st.voice; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Sesli okuma açık' : 'Sesli okuma kapalı'); };
// Ses düğmesi yükleme sırasında da hemen çalışır.
if ($('#mute').getAttribute('aria-pressed') === 'true') muted = true;
let hostMuted = false, known = !bridge.embedded; // known: kayıt geldi; gelmeden kaydedilmez, eski kayıt ezilmez
window.__setMute = (v) => { muted = cur().mute = v; syncMute(); if (known) save(); };
syncMute();

// ---------- yükleme resmi: gerçek adımlar ----------
function progress(p) { const e = $('#loadbar'); if (!e) return; e.setAttribute('aria-valuenow', String(p)); e.firstElementChild.style.transform = `scaleX(${p / 100})`; }
const painted = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
function reveal() {
  progress(100); ready = true;
  restart(!weak && K.S.turn === 0);
  document.body.classList.add('ready'); window.__GA_READY__ = true;
  const f = $('#fade'); f.classList.remove('on'); setTimeout(() => { f.hidden = true; }, 800);
  setTimeout(() => { $('#goal').hidden = true; }, 14000);
  relay([{ type: 'ready', payload: { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) } }, { type: 'level_started', payload: { levelId: R.level(K.S).id, phase: R.level(K.S).phase } }]);
}

// ---------- kare döngüsü (Wildblocks main.js'ten: kalite, yavaş karelerde kendini ayarlar) ----------
let last = 0, ms = 16, n = 0, good = 0, hold = 0, mode = 'run', from = 0, fromMs = 0, floor30 = false, lv = 0;
const STEPS = [1, 0.85, 0.7, 0.56];
function setQ(k) { lv = Math.max(0, Math.min(STEPS.length - 1, k)); view.q = STEPS[lv]; view.setLevel?.(lv); G.S?.setLevel?.(lv); view.resize(); const L = G.light?.sun; if (L && L.shadow.mapSize.x !== view.shadow) { L.shadow.mapSize.set(view.shadow, view.shadow); L.shadow.map?.dispose(); L.shadow.map = null; } n = 0; ms = 17; }
function tune(rawMs) {
  ms += (rawMs - ms) * 0.05; n++; if (hold > 0) hold--;
  if (mode === 'low') { if (n < 70) return; if (ms < fromMs * 0.86) mode = 'climb'; else { floor30 = true; setQ(from); mode = 'run'; return; } n = 81; good = 0; }
  if (mode === 'climb') { if (n < 80) return; if (ms > 21 && lv < STEPS.length - 1) { setQ(lv + 1); mode = 'run'; hold = 18000; } else if (lv - 1 <= from) { mode = 'run'; hold = 18000; } else setQ(lv - 1); return; }
  if (ms > 24 && n > 90 && !floor30 && lv < STEPS.length - 1) { from = lv; fromMs = ms; mode = 'low'; setQ(STEPS.length - 1); return; }
  if (ms > 45 && floor30 && n > 90) floor30 = false; if (ms < 18.5 && lv > 0 && !hold) { if (++good > 1200) { good = 0; from = -1; mode = 'climb'; setQ(lv - 1); } } else good = 0;
}
function frame(dt) {
  ui.tick(dt); readMove();
  if (!G.paused) { let d = dt * G.slow; if (G.stop > 0) { G.stop -= dt; d = dt * 0.04; } G.dt = d; tickCore(d); G.tick?.(d); G.parts?.update(d); } else U.uTime.value += dt;
}
let shown = null, making = null;
function drawable() {
  if (G.scene === shown) return true; if (!G.scene) return false;
  if (making !== G.scene) { const s = making = G.scene; view.warm(s, !shown).then(() => { if (making === s) { shown = s; last = performance.now(); } }); }
  return false;
}
let fpsSum = 0, fpsN = 0, drawnAt = 0;
// Ekran kartı olmayan (yazılımla çizen) cihaz: en hafif görüntü ve seyrek çizim, oyun yine tepki verir.
function softwareGl() {
  try { const g = view.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER))); } catch { return false; }
}
function loop(now) {
  requestAnimationFrame(loop); if (!drawable()) return;
  const raw = Math.min(0.25, (now - last) / 1000 || 0.016); last = now; if (document.hidden) return;
  frame(Math.min(0.05, raw));
  if (weak) {
    if (now < drawnAt) return; const t0 = performance.now(); view.r.setRenderTarget(null); view.r.render(G.scene, view.cam); view.r.getContext().finish();
    const cost = performance.now() - t0; drawnAt = performance.now() + Math.max(500, cost * 3); return;
  }
  view.render(G.scene);
  if (!G.paused && raw < 0.2) { tune(raw * 1000); G.fps = Math.round(1000 / ms); G.lite = lv; fpsSum += raw; fpsN++; }
}
// Ölçüm için (kişisel veri yok): kare hızı, çizim çağrısı, üçgen.
window.__PERF__ = () => ({ fps: fpsN ? Math.round(fpsN / fpsSum) : 0, quality: lv, info: view.r ? { calls: view.r.info.render.calls, triangles: view.r.info.render.triangles } : null });
window.__WORLD__ = { G, H, ST, view };

// ---------- ana uygulama ----------
bridge.on('init', (p) => {
  const pressed = !!cur().mute; known = true; hostMuted = !!p.muted; muted = hostMuted || pressed; childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24); G.childName = childName;
  const snap = p.savedSnapshot;
  const S = snap?.rules && R.migrate(snap.rules);
  if (S) { loadWorld(snap.world); K.api.restore({ ...K.api.snapshot(), ...S }); } // çocuğun ses seçimi yeniden açılışta kalır
  if (pressed) cur().mute = true; muted ||= !!cur().mute; if (cur().read) { voice(true); syncVoice(); }
  const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId);
  if (li >= 0 && R.jumpTo(K.S, li)) { relay(K.S.events); if (ready) restart(false); }
  syncMute();
});
bridge.on('start', () => setPaused(false));
bridge.on('pause', () => setPaused(true));
bridge.on('resume', () => setPaused(false));
// Ana uygulama hazır olunca aynı değeri yeniden yollar: değişmediyse çocuğun oyundaki seçimi bozulmaz.
bridge.on('set_muted', (p) => { if (!!p.muted === hostMuted) return; hostMuted = muted = !!p.muted; if (!muted) cur().mute = false; syncMute(); }); // uygulamanın susturması çocuğun seçimi olarak kaydedilmez

async function boot() {
  const c = $('#game');
  progress(12); await painted();
  try { initView(c); } catch { $('#fade .lc').insertAdjacentHTML('beforeend', '<p>Bu cihaz 3B çizemiyor.</p>'); return; }
  weak = softwareGl(); if (weak) { view.maxDpr = 0.4; view.r.shadowMap.enabled = false; setQ(3); }
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); flush(); location.reload(); });
  initInput(c);
  for (const ev of ['pointerdown', 'pointerup', 'keydown', 'touchend']) document.addEventListener(ev, () => startAudio(), { capture: true });
  if (navigator.maxTouchPoints > 0) document.body.classList.add('touch');
  progress(28);
  const [i18n] = await Promise.all([window.GAI18n, document.fonts.load("40px 'Ada Display'").catch(() => {})]);
  t = i18n.t || i18n;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  $('#voice').onclick = () => { voice(!audio.st.voice); cur().read = !!audio.st.voice; syncVoice(); if (known) save(); };
  $('#resume').onclick = () => setPaused(false);
  $('#pause').addEventListener('click', () => setPaused(true));
  $('#use').addEventListener('click', (e) => { const id = e.currentTarget.dataset.gaAction; if (id) ST.press(id); });
  $('#next').addEventListener('click', () => ST.next());
  progress(42);
  early(0); syncVoice();
  // dünyanın resimleri ve modelleri insin (gerçek dosya sayısı), sonra ada kurulup derlenir
  await assetsIn((k) => progress(42 + Math.round(k * 33)));
  await painted();
  ready = true; restart(false); ready = false; progress(80); await painted();
  await view.warm(G.scene, true).catch(() => {}); progress(96); await painted();
  shown = making = G.scene;
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(); suspend(true); } else if (!paused) suspend(false); });
  requestAnimationFrame(loop);
  reveal();
}
/** Ağ sessizleşene kadar bekler: dünyanın dosyaları indikçe ilerleme bildirir (en çok 6 saniye). */
async function assetsIn(tick) {
  const count = () => performance.getEntriesByType('resource').filter((e) => /\.(webp|jpg|png|glb|woff2)$/.test(e.name)).length;
  let n = count(), still = 0;
  for (let i = 0; i < 40 && still < 4; i++) { await new Promise((r) => setTimeout(r, 150)); const m = count(); still = m === n ? still + 1 : 0; n = m; tick(Math.min(1, (i + 1) / 16)); }
}
// Kural durumu hemen hazır olsun; ağır 3B kurulum resim boyandıktan sonra başlasın.
K.api.reset(Number(params.get('seed')) || 1);
ST.bind(K, act);
// tek dinleyici: kart yeniden çizilse de dokunuş kaybolmaz
document.addEventListener('click', (e) => { const b = e.target.closest?.('#ask [data-ga-action], #spots [data-ga-action]'); if (b && !b.disabled) ST.press(b.dataset.gaAction); });
const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(boot, 60)));
if (document.readyState === 'complete') afterPaint(); else addEventListener('load', afterPaint);
