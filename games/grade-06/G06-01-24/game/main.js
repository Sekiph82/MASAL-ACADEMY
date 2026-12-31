// G06-01-24 Matematik Adası — bağlayıcı katman: kurallar (rules.js) + Wildblocks dünyası (js/) + MASAL köprüsü.
import { G, H, initView, initInput, readMove, tickCore, view } from './js/core.js';
import { ui, $, esc } from './js/ui.js';
import { startAudio, suspend, setMute, voice, audio, sfx } from './js/audio.js';
import { loadWorld, worldSnapshot, onSave } from './js/save.js';
import * as ST from './js/stage.js';
import { U } from './js/gfx.js';
import { early } from './js/world.js';

const R = window.GAME_RULES, K = window.GAKernel(R);
window.__GA__ = K.api;
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
let t = (k) => k, childName = '', muted = params.has('mute'), ready = false, paused = false, endShown = false;

// ---------- kayıt ve olaylar ----------
let saveTimer = 0;
const save = () => { if (saveTimer) return; saveTimer = setTimeout(() => { saveTimer = 0; bridge.emit('save', { snapshot: { rules: K.api.snapshot(), world: worldSnapshot() } }); }, 260); };
const flush = () => { clearTimeout(saveTimer); saveTimer = 0; bridge.emit('save', { snapshot: { rules: K.api.snapshot(), world: worldSnapshot() } }); };
onSave(save);
const relay = (events) => { for (const e of events || []) bridge.emit(e.type, e.payload); };

// ---------- eylem ----------
function act(id) {
  if (paused) return;
  const before = { room: R.level(K.S).room, task: R.level(K.S).task, step: K.S.step };
  seen = before; // step() notifies the view synchronously, so this must be set first
  if (!K.api.step({ id })) { seen = null; return; }
  relay(K.S.events); save();
  ST.confirm(id); ST.card();
}
let seen = null, last_ = null;
const mark = () => { last_ = { room: R.level(K.S).room, task: R.level(K.S).task, step: K.S.step }; };
K.on((ev, action) => {
  if (!ready) return;
  if (ev === 'step') {
    const before = seen || last_;
    seen = null;
    last_ = { room: R.level(K.S).room, task: R.level(K.S).task, step: K.S.step };
    ST.onStep(action, before);
    if (K.S.done) end();
  } else restart(false);
});

function restart(intro) {
  G.paused = paused = false; endShown = false; seen = null;
  ui.screen(null); ui.banner(null); ui.bubble(null); $('#powers').hidden = true;
  ST.leaveStage(); ST.startStage({ intro }); mark();
  if (K.S.done) end();
}
const greet = () => (childName ? t('ui.helloName', { name: childName }) : t('ui.hello'));
function end() {
  if (endShown) return; endShown = true;
  const worlds = [['Güneşli Kuleler', true], ['Şapır Koyu'], ['Işıltı Korusu'], ['Buzlu Tepeler'], ['Kor Ocağı'], ['Yıldız İstasyonu']];
  setTimeout(() => {
    if (!K.S.done) return;
    const bye = childName ? t('end.byeName', { name: childName }) : t('end.bye');
    const e = ui.screen(`<div class="panel end" data-ga-end><h1>${esc(t('end.title'))}</h1><p>${esc(bye)}</p><ul>${worlds.map(([n, open]) => `<li class="${open ? 'got' : ''}"><b>${n}</b><span>${open ? esc(t('end.saved')) : esc(t('end.soon'))}</span></li>`).join('')}</ul><button class="btn" data-ga-restart>${esc(t('ui.again'))}</button></div>`, 'dim');
    e.querySelector('[data-ga-restart]').onclick = () => { loadWorld(null); K.api.reset(1); relay(K.S.events); save(); };
  }, 4200);
}
G.onStageDone = () => end();

// ---------- duraklat ve ses ----------
function setPaused(v) {
  if (v === paused) return; paused = G.paused = v; suspend(v); if (v) flush();
  const p = $('#pausebox'); p.hidden = !v; document.documentElement.dataset.gaState = v ? 'paused' : 'playing';
}
G.onPause = () => setPaused(true);
const syncMute = () => { setMute(muted); $('#mute').setAttribute('aria-pressed', String(muted)); $('#mute').textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); };
const syncVoice = () => { $('#voice').setAttribute('aria-pressed', String(!!audio.st.voice)); $('#voice').textContent = t(audio.st.voice ? 'ui.voiceOn' : 'ui.voiceOff'); };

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
  if (making !== G.scene) { const s = making = G.scene; view.warm(s, !shown).then(() => { if (making === s) { shown = s; last = performance.now(); $('#fade').classList.remove('on'); } }); }
  return false;
}
let fpsSum = 0, fpsN = 0, weak = false, drawnAt = 0;
// Ekran kartı olmayan (yazılımla çizen) cihaz: en hafif görüntü ve seyrek çizim, oyun yine tepki verir.
function softwareGl() {
  try { const g = view.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER))); } catch { return false; }
}
function loop(now) {
  requestAnimationFrame(loop); if (!drawable()) return;
  if (weak) { if (now - drawnAt < 600) return; drawnAt = now; }
  const raw = Math.min(0.25, (now - last) / 1000 || 0.016); last = now; if (document.hidden) return;
  frame(Math.min(0.05, raw));
  if (weak) { view.r.setRenderTarget(null); view.r.render(G.scene, view.cam); } else view.render(G.scene);
  if (!weak && !G.paused && raw < 0.2) { tune(raw * 1000); G.fps = Math.round(1000 / ms); G.lite = lv; fpsSum += raw; fpsN++; }
}
// Ölçüm için (kişisel veri yok): kare hızı, çizim çağrısı, üçgen.
window.__PERF__ = () => ({ fps: fpsN ? Math.round(fpsN / fpsSum) : 0, quality: lv, info: view.r ? { calls: view.r.info.render.calls, triangles: view.r.info.render.triangles } : null });
window.__WORLD__ = { G, H, ST, view };

// ---------- ana uygulama ----------
bridge.on('init', (p) => {
  muted = !!p.muted; childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const snap = p.savedSnapshot;
  const S = snap?.rules && R.migrate(snap.rules);
  if (S) { loadWorld(snap.world); K.api.restore({ ...K.api.snapshot(), ...S }); }
  const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId);
  if (li >= 0 && R.jumpTo(K.S, li)) { relay(K.S.events); restart(false); }
  if (ready) { syncMute(); ui.bubble(greet(), 4200); }
});
bridge.on('start', () => setPaused(false));
bridge.on('pause', () => setPaused(true));
bridge.on('resume', () => setPaused(false));
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });

async function boot() {
  const c = $('#game');
  try { initView(c); } catch { $('#fade').innerHTML = '<p>Bu cihaz 3B çizemiyor.</p>'; return; }
  weak = softwareGl(); if (weak) { view.maxDpr = 0.5; view.r.shadowMap.enabled = false; setQ(3); }
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); flush(); location.reload(); });
  initInput(c);
  for (const ev of ['pointerdown', 'pointerup', 'keydown', 'touchend']) document.addEventListener(ev, () => startAudio(), { capture: true });
  if (navigator.maxTouchPoints > 0) document.body.classList.add('touch');
  const [i18n] = await Promise.all([window.GAI18n, document.fonts.load("40px 'Ada Display'").catch(() => {})]);
  t = i18n.t || i18n;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  $('#mute').onclick = () => { muted = !muted; syncMute(); };
  $('#voice').onclick = () => { voice(!audio.st.voice); syncVoice(); };
  $('#resume').onclick = () => setPaused(false);
  $('#pause').addEventListener('click', () => setPaused(true));
  // tek dinleyici: kart yeniden çizilse de dokunuş kaybolmaz
  early(0);
  ready = true; syncMute(); syncVoice();
  const fresh = K.S.turn === 0 && !bridge.embedded ? true : K.S.turn === 0;
  restart(fresh);
  relay([{ type: 'ready', payload: { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) } }, { type: 'level_started', payload: { levelId: R.level(K.S).id, phase: R.level(K.S).phase } }]);
  setTimeout(() => ui.bubble(greet(), 4200), 300);
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(); suspend(true); } else if (!paused) suspend(false); });
  requestAnimationFrame(loop);
}
// Kural durumu hemen hazır olsun; ağır 3B kurulum sayfa yüklendikten sonra başlasın.
K.api.reset(Number(params.get('seed')) || 1);
// İki kare boyanır (bekleme ekranı görünür), sonra 3B kurulum başlar.
// Görev kartı ada yüklenmeden hazırdır ve çalışır.
ST.bind(K, act); ST.card();
// tek dinleyici: kart yeniden çizilse de dokunuş kaybolmaz
document.addEventListener('click', (e) => { const b = e.target.closest?.('#ask [data-ga-action]'); if (b && !b.disabled) ST.press(b.dataset.gaAction); });
const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(boot, 250)));
if (document.readyState === 'complete') afterPaint(); else addEventListener('load', afterPaint);
