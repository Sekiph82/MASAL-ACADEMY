// Harita Kaptanı: sahne, ekranlar, dokunma, ses ve kayıt. Kurallar rules.js'te, uçuş ucus.js'te.
import * as THREE from './assets/three/three.module.js';
import * as ERA from './era-graphics.js';
import { createWorld, loadAll, glowTexture } from './dunya.js';
import { createGlobe } from './kure.js';
import { createBay, createPlane } from './ucak.js';
import { createPilot, createPack, createCanopy } from './pilot.js';

const R = window.GAME_RULES, U = window.UCUS, G = window.GEO, SES = window.SES;
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const K = window.GAKernel(R);
const t = await window.GAI18n;
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const settings = ERA.profile(params.get('kalite') || 'HIGH', { reducedMotion: reduced });
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent?.append(e); return e; };
const { clamp, lerp } = THREE.MathUtils, damp = (k, dt) => 1 - Math.exp(-k * dt);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- ses düğmeleri
const ICON = {
  on: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#123c66"/><path d="M26 12q6 7 0 14M30 7q11 12 0 24" stroke="#123c66" stroke-width="3" fill="none"/>',
  off: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#123c66"/><path d="M25 13l11 12M36 13L25 25" stroke="#d8432f" stroke-width="4"/>',
};
function muteFace() {
  for (const b of [$('mute'), $('lmute')]) {
    b.innerHTML = `<svg viewBox="0 0 40 38" width="30" height="28" aria-hidden="true">${ICON[SES.muted ? 'off' : 'on']}</svg>`;
    b.setAttribute('aria-label', t(SES.muted ? 'ui.soundOff' : 'ui.soundOn')); b.setAttribute('aria-pressed', String(SES.muted));
  }
}
for (const id of ['mute', 'lmute']) $(id).addEventListener('click', () => { SES.set(!SES.muted); muteFace(); });
muteFace();
const progress = (p) => { $('loadbar').style.width = `${p}%`; $('loadbar').parentElement.setAttribute('aria-valuenow', String(Math.round(p))); };

// ---------------------------------------------------------------- sahne
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
ERA.configureRenderer(THREE, renderer, { quality: settings.name, devicePixelRatio: Math.min(1.25, devicePixelRatio), exposure: 1.0 });
const dbg = renderer.getContext().getExtension('WEBGL_debug_renderer_info');
const software = !!dbg && /swiftshader|llvmpipe|software/i.test(renderer.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL));
if (software) { renderer.setPixelRatio(0.5); renderer.shadowMap.enabled = false; }
progress(8);
await document.fonts.load('700 40px Atkinson', 'ığşİ').catch(() => {});
const assets = await loadAll(progress, params.get('gorunum'));
const world = createWorld(renderer, assets, params.get('gorunum'));
const scene = world.scene;
const camera = new THREE.PerspectiveCamera(60, 1.6, 0.3, 9000);
const glow = glowTexture(), white = glowTexture('255,255,255');
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('255,235,90'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
halo.visible = false; halo.renderOrder = 5;

const BAY = V(U.centre(0), U.START, 0);
const bay = createBay(glow, [assets.models.sandik, assets.models.sandik2]); bay.group.position.copy(BAY); scene.add(bay.group);
const plane = createPlane(); scene.add(plane.group);
const pilot = createPilot(world.env); pilot.root.scale.setScalar(1.22); scene.add(pilot.root);
const pack = createPack(white); scene.add(pack.group, pack.ribbon, halo);
const canopy = createCanopy(); scene.add(canopy.group);
const globe = createGlobe((k) => t(`globe.${k}`));
globe.group.position.set(BAY.x, BAY.y + 1.75, BAY.z - 2.2); globe.group.scale.setScalar(0.9); scene.add(globe.group);

// Hız çizgileri: dalışta kenarlardan akar.
const streaks = (() => {
  const n = 170, pos = new Float32Array(n * 6), seed = [];
  for (let i = 0; i < n; i++) seed.push([(Math.random() - 0.5) * 26, (Math.random() - 0.5) * 18, Math.random() * 40]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false });
  const o = new THREE.LineSegments(g, m); o.frustumCulled = false; scene.add(o);
  return {
    o,
    update(center, dir, speed, dt) {
      m.opacity = clamp((speed - 35) / 70, 0, 0.6);
      const side = V().crossVectors(dir, V(0, 1, 0)).normalize(), up = V().crossVectors(side, dir);
      seed.forEach((s, i) => {
        s[2] -= speed * dt; if (s[2] < -6) s[2] += 40;
        if (Math.abs(s[0]) < 2.6 && Math.abs(s[1]) < 2) s[0] += 6;
        const a = V().copy(center).addScaledVector(side, s[0]).addScaledVector(up, s[1]).addScaledVector(dir, s[2]);
        const b = V().copy(a).addScaledVector(dir, speed * 0.035);
        pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      });
      g.attributes.position.needsUpdate = true;
    },
  };
})();

// ---------------------------------------------------------------- durum
let nickname = '', paused = false, restored = false, saved = '', clock = 0, acc = 0, shown = '', driven = -1e9, sceneTime = 0;
let storm = 0, camSnap = true, deadAt = 0, caughtAt = 0, openSeen = false, landSeen = false, hookSeen = false, gotSeen = false, cueKey = '', demoAt = 0, dragging = null, lastW = null;
const held = {};
let study = null;
let lastDeath = '';
const camPos = V(), camLook = V();

// ---------------------------------------------------------------- ekran parçaları
function button(id, label, parent, cls = 'go') {
  const b = el('button', cls, label, parent); b.type = 'button'; b.dataset.gaAction = id;
  b.addEventListener('click', () => act(id));
  return b;
}
function card() { const c = $('card'); c.replaceChildren(); c.hidden = false; return c; }
const clueKey = (S) => `task.clue.${R.clue(S)}`;

function lesson(S) {
  const p = $('panel'); p.replaceChildren(); p.hidden = false; p.className = 'lesson';
  const v = R.verdict(S);
  const c = el('canvas', '', null, p); c.width = 1200; c.height = 640; c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d');
  // Harita iki noktayı da gösterecek biçimde ortalanır.
  const mid = S.pick.lon + G.wrap(35 - S.pick.lon) / 2, span = clamp(Math.max(Math.abs(G.wrap(35 - S.pick.lon)) * 1.35, Math.abs(39 - S.pick.lat) * 2.6, 70), 70, 360);
  const midLat = clamp((S.pick.lat + 39) / 2, -50, 55);
  const k = c.width / span, px = (lon) => c.width / 2 + G.wrap(lon - mid) * k, py = (lat) => c.height / 2 - (lat - midLat) * k;
  x.fillStyle = '#2f86b4'; x.fillRect(0, 0, c.width, c.height);
  const ring = (data, shift, fill, line, width) => {
    x.beginPath();
    for (const r of data) { for (let i = 0; i < r.length; i += 2) x[i ? 'lineTo' : 'moveTo'](c.width / 2 + (r[i] / 100 - mid + shift) * k, py(r[i + 1] / 100)); x.closePath(); }
    x.fillStyle = fill; x.fill('evenodd'); x.strokeStyle = line; x.lineWidth = width; x.stroke();
  };
  for (const shift of [-360, 0, 360]) { ring(window.HARITA.world, shift, '#d9c98e', '#fdf3d4', 2); ring(window.HARITA.turkey, shift, '#d8232a', '#fff', 3); }
  const a = [px(S.pick.lon), py(S.pick.lat)], b = [px(35), py(39)];
  x.setLineDash([16, 12]); x.strokeStyle = '#123c66'; x.lineWidth = 6; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.setLineDash([]);
  const pin = ([X, Y], label, color) => {
    x.fillStyle = color; x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, 14, 0, 7); x.fill(); x.stroke();
    x.font = '800 38px Atkinson, system-ui'; const w = x.measureText(label).width + 28;
    const lx = clamp(X - w / 2, 6, c.width - w - 6), ly = Y > 90 ? Y - 76 : Y + 26;
    x.fillStyle = '#fff8ea'; x.beginPath(); x.roundRect(lx, ly, w, 52, 26); x.fill(); x.fillStyle = color; x.textBaseline = 'middle'; x.fillText(label, lx + 14, ly + 28);
  };
  pin(a, t('lesson.you'), '#123c66'); pin(b, t('lesson.tr'), '#c01810');
  // Yön gülü
  x.fillStyle = 'rgba(14,40,66,.85)'; x.beginPath(); x.arc(76, 76, 56, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.font = '800 30px Atkinson, system-ui'; x.textAlign = 'center';
  x.fillText('K', 76, 38); x.fillText('G', 76, 116); x.fillText('D', 114, 78); x.fillText('B', 38, 78);
  const side = el('div', '', null, p);
  el('h2', '', t('lesson.title'), side);
  const why = el('p', 'why', t(`lesson.${v.code}`, { place: t(`place.${v.place}`), dir: t(`dir.${v.dir}`) }), side); why.dataset.gaGoal = '';
  el('p', '', t('lesson.where'), side);
  button('devam', t('lesson.go'), side);
}

function ending(S) {
  const p = $('panel'); p.replaceChildren(); p.hidden = false; p.className = 'end';
  el('h2', '', `${nickname ? t('done.bye', { name: nickname }) : t('done.byePlain')} ${t('done.title')}`, p);
  if (S.height) { el('p', '', t('done.height'), p); el('p', 'record', `${S.height} m`, p); el('p', '', t('done.best', { m: S.best }), p); }
  el('p', '', t(S.alone ? 'done.learned' : 'done.helped'), p).dataset.gaGoal = '';
  button('yine', t('done.again'), p);
  button('bitir', t('done.finish'), p, 'soft');
  el('p', '', t('ui.credit'), p).style.cssText = 'font-size:17px;margin:12px 0 0';
}

/** Ekran değişince bir kez kurulur. */
function enter(S) {
  const s = S.screen;
  for (const id of ['card', 'panel', 'spin', 'pad', 'acts', 'open', 'cue', 'alt', 'compass', 'flash', 'aim', 'packtag']) $(id).hidden = true;
  cueKey = '';
  const globeOn = s === 'ornek' || s === 'harita';
  globe.group.visible = globeOn;
  if (s === 'title') {
    const c = card();
    el('h2', '', t('ui.title'), c);
    const p = el('p', '', `${nickname ? t('ui.hello', { name: nickname }) : t('ui.helloPlain')} ${t('ui.story')}`, c); p.dataset.gaGoal = '';
    button('basla', t('ui.start'), c).dataset.gaPrompt = 'basla';
  } else if (s === 'ornek') {
    demoAt = sceneTime; globe.unplant();
    const c = card(); c.dataset.gaConfirmed = 'basla';
    el('span', 'step', t('demo.step'), c); el('h2', '', t('demo.title'), c);
    el('p', 'clue', t('demo.clue'), c); el('p', '', t('demo.how'), c); el('p', '', t('demo.term'), c);
    button('anladim', t('demo.go'), c).dataset.gaPrompt = 'anladim';
  } else if (s === 'harita') {
    globe.unplant(); globe.look(S.lon, S.lat, true, 0);
    const c = card(); c.dataset.gaConfirmed = 'anladim';
    el('span', 'step', t('task.step'), c); el('h2', '', t('task.title'), c);
    el('p', 'clue', t(clueKey(S)), c).dataset.gaGoal = '';
    const ol = el('ol', '', null, c); for (const k of ['task.do1', 'task.do2', 'task.do3']) el('li', '', t(k), ol);
    const go = button('atla', t('task.go'), c); go.dataset.gaPrompt = 'atla';
    if (!S.hint) button('ipucu', t('task.hint'), c, 'soft'); else el('p', '', t('task.hinted'), c).style.marginTop = '12px';
    $('spin').hidden = false; $('aim').hidden = false;
  } else if (s === 'kapi') {
    const c = card(); c.dataset.gaConfirmed = 'atla';
    el('span', 'step', t('door.step'), c); el('h2', '', t('door.title'), c);
    el('p', '', t('door.text'), c).dataset.gaGoal = '';
    const go = button('kapidan', t('door.go'), c); go.dataset.gaPrompt = 'kapidan';
    SES.play('door');
  } else if (s === 'ucus') {
    $('pad').hidden = false; $('acts').hidden = false; $('compass').hidden = false;
    gotSeen = openSeen = landSeen = hookSeen = false;
  } else if (s === 'beyaz') {
    $('flash').hidden = false;
    lastDeath = lastW?.dead || 'yamac';
    $('flashtext').textContent = t(`dead.${lastDeath}`);
    deadAt = sceneTime; SES.play('crash');
    let b = $('flash').querySelector('button');
    if (!b) { b = button('yeniden', '', $('flash'), 'round'); b.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border-radius:0;opacity:0'; b.setAttribute('aria-label', t('door.go')); }
  } else if (s === 'ders') { lesson(S); SES.play('why'); }
  else if (s === 'kazandi') { ending(S); SES.play('good'); }
  camSnap = true;
}

function cue(key) {
  if (key === cueKey) return;
  cueKey = key; const c = $('cue');
  c.hidden = !key; if (key) { c.textContent = t(key); c.dataset.gaConfirmed = K.S.screen === 'ucus' ? 'kapidan' : 'ucus'; }
}

// ---------------------------------------------------------------- dokunma
function act(id) {
  SES.unlock();
  const before = K.S.screen;
  if (!K.api.step(id)) return;
  SES.play(id === 'atla' ? 'pin' : 'tap');
  $('say').textContent = id; $('say').dataset.gaConfirmed = id;
  if (before === 'harita' && id === 'atla') globe.plant(K.S.pick.lon, K.S.pick.lat);
  if (id === 'ipucu') shown = '';
}
for (const b of document.querySelectorAll('#spin button')) b.addEventListener('click', () => act(b.dataset.gaAction));
for (const b of document.querySelectorAll('#pad button, #acts button')) {
  const id = b.dataset.gaAction;
  const off = () => { held[id] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); SES.unlock(); held[id] = true; driven = -1e9; b.classList.add('on'); b.setPointerCapture?.(e.pointerId); });
  b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
}
$('open').addEventListener('pointerdown', (e) => { e.preventDefault(); SES.unlock(); held.ac = true; driven = -1e9; });
const KEYS = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowDown: 'dal', ArrowUp: 'kaldir', KeyE: 'ac', Space: 'ac' };
addEventListener('keydown', (e) => { const k = KEYS[e.code]; if (k) { held[k] = true; driven = -1e9; e.preventDefault(); } });
addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) held[k] = false; });
// Küre: sürükle ya da dokun.
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointerdown', (e) => {
  SES.unlock();
  if (K.S.screen !== 'harita') return;
  dragging = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging || e.pointerId !== dragging.id || K.S.screen !== 'harita') return;
  const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y; dragging.x = e.clientX; dragging.y = e.clientY; dragging.moved += Math.abs(dx) + Math.abs(dy);
  if (dragging.moved > 8) { const k = 0.17 * (876 / innerHeight); R.turn(K.S, -dx * k, dy * k); globe.look(K.S.lon, K.S.lat, true, 0); }
});
canvas.addEventListener('pointerup', (e) => {
  if (!dragging || e.pointerId !== dragging.id) return;
  const tap = dragging.moved <= 8; dragging = null;
  if (!tap || K.S.screen !== 'harita') return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const hit = globe.pick(ray);
  if (hit) { R.turn(K.S, G.wrap(hit.lon - K.S.lon), clamp(hit.lat, -75, 75) - K.S.lat); SES.play('tap'); }
});
canvas.addEventListener('pointercancel', () => { dragging = null; });

// ---------------------------------------------------------------- boyut
let W = 0, H = 0;
function resize() {
  if (innerWidth === W && innerHeight === H) return;
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); shown = '';
}
/** Sahneyi sağa kaydırır: soldaki kart nesneyi örtmez. */
function frameShift(px) {
  if (px) camera.setViewOffset(W, H, -px, 0, W, H); else camera.clearViewOffset();
}

// ---------------------------------------------------------------- kare
const tmp = V(), tmp2 = V(), focus = V();
function place(pos, look, fov, dt, k = 8) {
  if (camSnap) { camPos.copy(pos); camLook.copy(look); camera.fov = fov; camSnap = false; }
  camPos.lerp(pos, damp(k, dt)); camLook.lerp(look, damp(k, dt)); camera.fov = lerp(camera.fov, fov, damp(3, dt));
  camera.position.copy(camPos); camera.up.set(0, 1, 0); camera.lookAt(camLook); camera.updateProjectionMatrix();
}

function doorScene(S, dt) {
  const s = S.screen;
  bay.group.visible = true; plane.group.visible = false; canopy.group.visible = false; streaks.o.visible = false;
  focus.copy(BAY); shadows(true);
  const globeOn = s === 'ornek' || s === 'harita';
  halo.visible = false; storm = 0; pilot.root.visible = !globeOn; pack.group.visible = s === 'kapi'; pack.ribbon.visible = s === 'kapi';
  if (globeOn) {
    frameShift(Math.min(440, W * 0.34) / 2);
    place(tmp.set(BAY.x, BAY.y + 1.75, BAY.z - 5.8), tmp2.set(BAY.x, BAY.y + 1.64, BAY.z - 2.2), 40, dt);
    if (s === 'ornek') { // örnek: küre Afrika'ya döner, pim takılır
      const u = clamp((sceneTime - demoAt - 0.6) / 2.2, 0, 1), e = u * u * (3 - 2 * u);
      globe.look(lerp(-40, 19, e), lerp(38, 8, e), true, dt);
      if (u >= 1) globe.plant(19, 8);
    } else globe.look(S.lon, S.lat, false, dt);
    globe.step(camera, clock, S.hint && s === 'harita');
    if (s === 'harita') { // halka küre merkezinin ekrandaki yerine
      tmp.copy(globe.group.position); tmp.z -= 0.9; tmp.project(camera);
      $('aim').style.left = `${(tmp.x + 1) / 2 * W}px`; $('aim').style.top = `${(1 - tmp.y) / 2 * H}px`;
    }
    return;
  }
  const title = s === 'title';
  frameShift(Math.min(420, W * 0.3) / 2);
  pilot.root.position.set(BAY.x + 0.1, BAY.y + 1.12, BAY.z + 0.1);
  pilot.root.rotation.y = 0;
  pilot.pose(title ? 'dur' : 'kapi', dt, clock, { curl: title ? 0.4 : 0, snap: camSnap });
  const sway = reduced ? 0 : Math.sin(clock * 0.8) * 0.06;
  place(tmp.set(BAY.x + sway, BAY.y + 1.85, BAY.z - 4.4), tmp2.set(BAY.x, BAY.y + 1.32, BAY.z + 1.2), 56, dt, 3);
  if (s === 'kapi') {
    pack.group.position.set(BAY.x - 1.6 + Math.sin(clock * 1.7) * 0.12, BAY.y + 1.9 + Math.sin(clock * 2.3) * 0.14, BAY.z + 1.6);
    if (pack.group.parent !== scene) scene.add(pack.group);
    pack.group.rotation.set(Math.sin(clock * 2) * 0.25, Math.sin(clock * 1.3) * 0.5 + 0.2, -0.35 + Math.sin(clock * 2.6) * 0.2);
    pack.group.scale.setScalar(1.25); pack.lamp.visible = true; pack.light(clock, 3);
    pack.trail(clock, tmp.set(-0.75, 0.05, 0.66), 2.4, 0.07);
  }
}

// Dalıcının gölgesi yalnız yere yakınken anlamlıdır; havada çizilmez (çizim sayısı düşer).
let casters = null, casting = true;
function shadows(on) {
  if (on === casting) return;
  casting = on;
  if (!casters) { casters = []; pilot.root.traverse((o) => { if (o.isMesh && o.castShadow) casters.push(o); }); }
  for (const o of casters) o.castShadow = on;
}
function flightScene(S, dt) {
  const w = S.w || lastW;
  storm = !w || S.screen !== 'ucus' || w.phase !== 'dus' ? 0 : clamp((940 - w.y) / 50, 0, 1) * clamp((w.y - 640) / 70, 0, 1);
  const dead = S.screen === 'beyaz';
  const landed = S.screen === 'ders' || S.screen === 'kazandi';
  bay.group.visible = false; globe.group.visible = false; pilot.root.visible = true; plane.group.visible = false; canopy.group.visible = false;
  frameShift(S.screen === 'kazandi' ? -Math.min(440, W * 0.32) / 2 : 0);
  if (!w) return;
  const high = w.y > 985;
  const P = tmp.set(w.x, w.y, w.z); focus.copy(P);
  const speed = Math.hypot(w.vy, w.vz);
  const bank = clamp(-w.vx / 45, -0.8, 0.8);
  const canopyOn = w.phase === 'parasut', run = w.phase === 'inis' ? clamp(1 - w.landT / 1.6, 0, 1) : 0, hook = w.phase === 'kanca';
  const grounded = w.phase === 'inis' || (hook && w.mode === 'paket');
  const catching = w.got && w.catchT > 0;
  const late = w.got && w.phase === 'dus' && U.height(w) < 170;
  let poseName = 'ucus';
  if (canopyOn) poseName = 'parasut';
  else if (w.phase === 'inis') poseName = run > 0.15 ? 'kos' : 'dur';
  else if (hook) poseName = 'sevinc';
  else if (catching || (!w.got && w.mode === 'paket' && w.dirOk && Math.hypot(w.pack.x - w.x, w.pack.y - w.y, w.pack.z - w.z) < 16)) poseName = 'uzan';
  else if (w.pose > 0.35) poseName = 'dal';
  else if (w.pose < -0.35) poseName = 'kaldir';
  const upright = poseName === 'parasut' || poseName === 'kos' || poseName === 'dur' || poseName === 'sevinc';
  pilot.root.position.copy(P); pilot.root.rotation.y = 0;
  shadows(w.phase === 'inis' || U.height(w) < 25);
  pilot.pose(poseName, dt, clock, { bank: upright ? bank * 0.3 : bank, amp: upright || reduced ? 0 : 0.008 + speed * 0.00045, run, curl: catching || w.got ? 0.6 : 0.1, snap: camSnap });

  // Paket
  const worn = w.got && w.catchT <= 0.18;
  pack.ribbon.visible = !w.got && w.mode === 'paket';
  halo.visible = !w.got && w.mode === 'paket' && !dead;
  pack.group.visible = w.mode === 'paket';
  pack.lamp.visible = !w.got;
  if (worn) {
    if (pack.group.parent !== pilot.body) pilot.body.add(pack.group);
    pack.group.position.set(0, 0.3, -0.22); pack.group.rotation.set(0, 0, 0); pack.group.scale.setScalar(0.95);
    pilot.harness.visible = true;
  } else {
    if (pack.group.parent !== scene) scene.add(pack.group);
    if (w.got) { const k = 1 - (w.catchT - 0.18) / (U.CATCH - 0.18); pack.group.position.set(w.pack.x, w.pack.y, w.pack.z).lerp(tmp2.set(w.x - 0.3, w.y + 0.25, w.z + 0.7), clamp(k * 1.4, 0, 1)); }
    else pack.group.position.set(w.pack.x, w.pack.y, w.pack.z);
    const far = pack.group.position.distanceTo(P);
    pack.group.rotation.set(-0.7 + Math.sin(clock * 2.3) * 0.5, Math.sin(clock * 1.7) * 0.9, Math.sin(clock * 3) * 0.6);
    if (w.got) pack.group.rotation.set(1.4, 0, 0);
    pack.group.scale.setScalar(w.got ? 1.4 : 2.8 + clamp((far - 8) / 5.5, 0, 6.5));
    halo.position.copy(pack.group.position); halo.scale.setScalar(3 + clamp(far / 4.5, 0, 11)); halo.material.opacity = 0.32 + 0.14 * Math.sin(clock * 5);
    pack.light(clock, far);
    pack.trail(clock, tmp2.set(0, 0.72, -0.69), 4 + clamp(far / 6, 0, 8), 0.24);
  }

  // Paraşüt ve uçak
  if (canopyOn) { canopy.group.visible = true; canopy.group.position.set(w.x, w.y + 0.3, w.z); canopy.group.rotation.set(0, 0, -bank * 0.25); canopy.set(w.openT); }
  else if (w.phase === 'inis' || (hook && w.mode === 'paket')) {
    canopy.group.visible = true;
    const fold = clamp((w.landT - 0.3) / 1.4, 0, 1);
    canopy.group.position.set(w.x + 4.2 * fold, U.ground(w.x, w.z - 2) - 3.4 * fold, (hook ? lastLandZ : w.z) - 0.4 - 1.4 * fold);
    canopy.group.rotation.set(-1.35 * fold, 0, 0.25 * fold); canopy.set(9, fold * 0.8);
  }
  if (hook) {
    plane.group.visible = true; plane.spin(clock);
    const k = w.hookT;
    plane.group.position.set(w.x, w.y + 13.5 + Math.max(0, 1.1 - k) * 6, w.z + 2 - Math.max(0, 1.1 - k) * 95);
    plane.hang(10);
  } else if (w.phase === 'dus' && w.t < 3.5) { // uçak uzaklaşır
    plane.group.visible = true; plane.spin(clock);
    plane.group.position.set(BAY.x, BAY.y + 4 + w.t * 3, BAY.z - 5 + w.t * 95); plane.hang(0.1);
  }
  if (w.phase === 'inis') lastLandZ = w.z;

  // Kamera: alçakta, dalıcının hemen ardında; ufuk görünür, hız arttıkça açı genişler.
  const dir = V(w.vx * 0.22, w.vy * 0.5, w.vz).normalize(), flat = V(dir.x, 0, dir.z).normalize(), side = V(-flat.z, 0, flat.x);
  let fov = 58 + clamp((speed - 45) / 45, 0, 1) * 24;
  const cp = V(), cl = V();
  if (w.phase === 'inis') { cp.set(w.x + 2.6, w.y + 1.9, w.z - 7.5); cl.set(w.x, w.y + 0.4, w.z + 2); fov = 55; }
  else if (hook) { cp.set(w.x + 3.4, w.y - 1.9, w.z - 6.2); cl.set(w.x - 0.3, w.y + 4.4, w.z + 1); fov = 76; }
  else if (canopyOn) { cp.set(w.x - w.vx * 0.15, w.y + 3.6, w.z - 10.5); cl.set(w.x, w.y + 1.2, w.z + 9); fov = 66; }
  else if (catching) { cp.copy(P).addScaledVector(dir, -2.3).addScaledVector(side, 1.9); cp.y += 1.0; cl.copy(P).addScaledVector(dir, 1.6); cl.y += 0.1; fov = 48; }
  else {
    cp.copy(P).addScaledVector(dir, -3.25); cp.y += late ? 0.9 : 1.25;
    cl.copy(P).addScaledVector(dir, 11); cl.y -= 0.7 + (high ? 2.2 : 0) + (late ? 1.6 : 0);
    if (!w.got && w.mode === 'paket') { tmp2.set(w.pack.x, w.pack.y, w.pack.z); const far = tmp2.distanceTo(P); cl.lerp(tmp2, clamp(far / 80, 0.16, 0.38)); }
  }
  if (w.mode === 'paket' || !hook) cp.y = Math.max(cp.y, U.ground(cp.x, cp.z) + 2);
  if (!dead && !landed) {
    place(cp, cl, fov, dt, catching ? 7 : w.phase === 'dus' || canopyOn ? 14 : 4);
    if (!reduced && w.phase === 'dus') {
      camera.rotateZ(bank * 0.34);
      const shake = clamp((speed - 48) / 45, 0, 1) * 0.022 + w.near * 0.035 + (late ? 0.03 : 0) + storm * 0.018;
      camera.position.x += Math.sin(clock * 53) * shake; camera.position.y += Math.sin(clock * 41) * shake;
    }
  }
  if (S.screen === 'kazandi') { // uçak seni havada taşır: arkada süren son sahne
    const drift = (sceneTime % 600) * 2;
    pilot.root.position.z = w.z + drift; plane.group.visible = true; plane.spin(clock); plane.hang(10);
    plane.group.position.set(w.x, w.y + 13.5, w.z + 2 + drift); focus.set(w.x, w.y, w.z + drift);
    place(cp.set(w.x + 10, w.y - 1, w.z - 19 + drift), cl.set(w.x, w.y + 5, w.z + 2 + drift), 58, dt, 4);
    pilot.root.visible = true; canopy.group.visible = false;
  }
  streaks.o.visible = !reduced && w.phase === 'dus';
  if (streaks.o.visible) streaks.update(P, dir, speed, dt);
  pilot.root.visible = !dead;
  world.region.mesh.position.set(w.x * 0.9, -700, w.z + 1300);
  world.region.mesh.scale.set(7600, 4750, 1);

  if (S.screen !== 'ucus') return;
  // Arayüz
  const freefall = w.phase === 'dus';
  $('pad').hidden = !(freefall || canopyOn); $('acts').hidden = !freefall; $('compass').hidden = false;
  $('open').hidden = !(freefall && w.got && w.catchT <= 0);
  $('open').classList.toggle('late', late); $('cue').classList.toggle('wind', w.cue === 'yon' || late);
  $('alt').hidden = !w.got || hook;
  if (w.got) { $('altn').textContent = String(Math.max(0, Math.round(canopyOn || grounded ? w.openH : U.height(w)))); }
  let key = '';
  // Yön hatasından sonraki atlayışın başında neden yeniden söylenir.
  if (String(lastDeath).startsWith('yon_') && w.t < 5) key = `dead.${lastDeath}`;
  else if (w.mode === 'bos') key = 'cue.empty';
  else if (hook) key = 'cue.hook';
  else if (w.phase === 'inis') key = 'cue.land';
  else if (canopyOn) key = 'cue.canopy';
  else if (late) key = 'cue.late';
  else if (w.got) key = 'cue.caught';
  else if (w.cue === 'yon') key = `cue.wind.${w.side}`;
  else if (w.cue === 'kayip') key = 'cue.lost';
  else if (w.cue === 'tamam') key = 'cue.windok';
  else if (w.y < 640 && w.y > 560) key = 'cue.cloud';
  else if (Math.hypot(w.pack.x - w.x, w.pack.y - w.y) < 14) key = 'cue.near';
  else key = 'cue.start';
  cue(key);
  // Paket etiketi: ekranın dışındaysa kenarda bekler.
  const tag = $('packtag');
  tag.hidden = w.got || w.mode !== 'paket';
  if (!tag.hidden) {
    const dy = Math.round(w.y - w.pack.y), dist = Math.round(Math.hypot(w.pack.x - w.x, dy, w.pack.z - w.z));
    tag.textContent = dy > 12 ? t('pack.below', { m: dy }) : t('pack.level', { m: dist });
    camera.updateMatrixWorld(); tmp2.copy(pack.group.position).project(camera);
    let x = (tmp2.x + 1) / 2 * W, y = (1 - tmp2.y) / 2 * H + 78;
    if (tmp2.z > 1) { x = W / 2; y = H - 190; }
    tag.style.left = `${clamp(x, 110, W - 110)}px`; tag.style.top = `${clamp(y, 130, H - 190)}px`;
  }
  // Olay sesleri
  if (w.got && !gotSeen) { gotSeen = true; SES.play('catch'); }
  if (canopyOn && !openSeen) { openSeen = true; SES.play('open'); }
  if (w.phase === 'inis' && !landSeen) { landSeen = true; SES.play('land'); }
  if (hook && !hookSeen) { hookSeen = true; SES.play('hook'); }
}
let lastLandZ = 0;

const lens = $('lens'), lx = lens.getContext('2d'), drops = Array.from({ length: 46 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: (i * 0.7548776) % 1, r: 4 + (i * 7 % 11), v: 0.02 + (i % 5) * 0.018 }));
let lensOn = false;
const drop = document.createElement('canvas'); drop.width = drop.height = 32;
{ const c = drop.getContext('2d'), g = c.createRadialGradient(11, 10, 0, 16, 16, 15);
  g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.45, 'rgba(190,215,245,.18)'); g.addColorStop(1, 'rgba(20,35,60,.38)');
  c.fillStyle = g; c.beginPath(); c.arc(16, 16, 15, 0, 7); c.fill(); }
function setOpacity(id, v) { // görünmeyen katman hiç birleştirilmez
  const e = $(id); e.style.opacity = v.toFixed(2); e.style.visibility = v > 0.005 ? 'visible' : 'hidden';
}
function weather(S, dt) {
  const w = S.screen === 'ucus' ? S.w : null;
  // Bulut denizinden geçiş: yumuşak, sıcak bir perde.
  setOpacity('veil', w && w.phase === 'dus' ? clamp(1 - Math.abs(w.y - 1000) / 48, 0, 1) * 0.86 : 0);
  setOpacity('warn', w && w.got && w.phase === 'dus' && U.height(w) < 170 ? 0.55 + 0.25 * Math.sin(clock * 9) : 0);
  lens.style.visibility = storm > 0.02 ? 'visible' : 'hidden';
  if (storm <= 0.02) { if (lensOn) { lx.clearRect(0, 0, lens.width, lens.height); lensOn = false; } return; }
  if (lens.width !== Math.ceil(W / 2) || lens.height !== Math.ceil(H / 2)) { lens.width = Math.ceil(W / 2); lens.height = Math.ceil(H / 2); }
  lensOn = true; const cw = lens.width, ch = lens.height;
  lx.clearRect(0, 0, cw, ch); lx.globalAlpha = storm;
  lx.strokeStyle = 'rgba(205,225,255,.38)'; lx.lineWidth = 1; lx.beginPath();
  for (let i = 0; i < 90; i++) { const x = ((i * 97.3) % cw), y = ((i * 53.7 + (reduced ? 0 : clock * 900)) % (ch + 60)) - 30, k = (x - cw / 2) / cw; lx.moveTo(x, y); lx.lineTo(x + k * 34, y + 24); }
  lx.stroke();
  for (const d of drops) {
    if (!reduced) { d.y += d.v * dt * (1 + d.r / 10); if (d.y > 1.05) d.y = -0.05; }
    const x = d.x * cw, y = d.y * ch, r = d.r / 1.6;
    lx.drawImage(drop, x - r, y - r, r * 1.7, r * 2);
  }
  lx.globalAlpha = 1;
}

function tickFrame(dt) {
  resize();
  clock += dt; sceneTime += dt;
  const S = K.S;
  if (S.w) lastW = S.w;
  // Beyaz ekran bir saniyeden kısa sürer.
  if (S.screen === 'beyaz' && shown.startsWith('beyaz') && sceneTime - deadAt > 0.85 && driven < performance.now() - 1500) act('yeniden');
  const key = `${S.screen}|${S.hint}|${R.clue(S)}|${W}x${H}`;
  if (key !== shown) { const re = shown.split('|')[0] !== S.screen; shown = key; const snap = camSnap; enter(S); camSnap = re || snap; }
  const inFlight = ['ucus', 'beyaz', 'ders', 'kazandi'].includes(S.screen);
  if (inFlight) flightScene(S, dt); else doorScene(S, dt);
  // Kazanma/ders ekranı kayıttan açıldıysa arkada kapı sahnesi durur.
  if ((S.screen === 'ders' || S.screen === 'kazandi') && !lastW) { bay.group.visible = true; focus.copy(BAY); pilot.root.visible = true; pilot.root.position.set(BAY.x + 0.1, BAY.y + 1.12, BAY.z + 0.1); pilot.pose('dur', dt, clock); place(tmp.set(BAY.x, BAY.y + 1.85, BAY.z - 4.4), tmp2.set(BAY.x, BAY.y + 1.32, BAY.z + 1.2), 56, dt); }
  // Yüksekten görünen harita: kapıda ve düşüşün ilk bölümünde; yanlış yerde seçilen noktanın kıyıları.
  const wrong = S.pick && S.screen !== 'harita' && !R.verdict(S).ok;
  const high = inFlight && lastW ? lastW.mode === 'bos' || lastW.y > 985 : true;
  world.region.draw(S.pick?.lon ?? 34, S.pick?.lat ?? 39, !wrong);
  if (!inFlight) { storm = 0; world.region.mesh.position.set(BAY.x, -700, 900); world.region.mesh.scale.set(9200, 5750, 1); }
  if (study) {
    camera.position.set(...study.p); camera.lookAt(...study.t); camera.fov = study.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    focus.set(...study.t); world.clouds.visible = false;
  }
  world.update(clock, dt, camera, { high: study ? false : high, focus, reduced, storm: inFlight && !study ? storm : 0 });
  weather(S, dt);
  SES.state.flight = S.screen === 'ucus';
  SES.state.music = !(S.screen === 'ucus' && S.w?.got);
  if (S.w) {
    SES.state.speed = Math.hypot(S.w.vy, S.w.vz);
    SES.state.low = clamp((140 - U.height(S.w)) / 110, 0, 1);
    SES.state.pack = S.w.got || S.w.mode !== 'paket' ? 0 : clamp(Math.hypot(S.w.pack.x - S.w.x, S.w.pack.y - S.w.y) / 80, 0.05, 1);
  }
  renderer.render(scene, camera);
  relay(); save();
}

const meter = [];
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - (frame.last || now)) / 1000; frame.last = now;
  if (paused) return;
  if (raw > 0) { meter.push(raw * 1000); if (meter.length > 900) meter.shift(); }
  const dt = Math.min(0.1, raw);
  // Uçuş sabit 60 adımla; doğrulayıcı eylem adımıyla oynarken saat durur.
  if (K.S.screen === 'ucus' && performance.now() - driven > 1500) {
    acc += dt;
    while (acc >= U.DT && K.S.screen === 'ucus') {
      R.tik(K.S, { left: held.sol, right: held.sag, dive: held.dal, flare: held.kaldir, open: held.ac });
      held.ac = false; acc -= U.DT;
    }
  } else acc = 0;
  tickFrame(dt);
}

// ---------------------------------------------------------------- kabuk
function relay() { const ev = K.S.events || []; for (const e of ev) bridge.emit(e.type, e.payload); ev.length = 0; }
function save(force) {
  if (!bridge.embedded || !restored) return;
  const S = K.S, sig = [S.screen, S.tries, S.right, S.done, S.crashes, S.hint, S.finished, S.height].join('|');
  if (sig === saved && !force) return;
  saved = sig; bridge.emit('save', { snapshot: K.api.snapshot() });
}
bridge.on('init', (p) => {
  SES.set(!!p.muted); muteFace();
  nickname = String(p.profile?.nickname || '').slice(0, 24);
  const snap = p.savedSnapshot ? R.migrate(p.savedSnapshot) : null;
  if (snap) { K.api.restore(snap); lastW = null; }
  restored = true; shown = '';
});
bridge.on('set_muted', (p) => { SES.set(p.muted); muteFace(); });
bridge.on('pause', () => { paused = true; SES.pause(); save(true); });
bridge.on('resume', () => { paused = false; SES.resume(); frame.last = performance.now(); });
K.api.structureWitness = () => R.structureWitness();
const agentApi = { ...K.api, step: (id) => { driven = performance.now(); const r = K.api.step(id); if (r && id === 'atla') globe.plant(K.S.pick.lon, K.S.pick.lat); return r; } };
K.api.reset(Number(params.get('seed')) || 1);
// Ölçüm ve deneme yardımcıları (oyuncuya görünmez).
window.__OLCUM__ = {
  döküm: () => { const out = {}; scene.traverseVisible((o) => { if (!o.isMesh) return; const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); let p = o; while (p && !p.name) p = p.parent; const k = p?.name || `${o.isInstancedMesh ? 'inst' : 'mesh'}:${t / (o.count || 1)}`; out[k] = (out[k] || 0) + t; }); return out; },
  frames: () => meter.slice(-600), clear: () => { meter.length = 0; }, info: () => ({ triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, software }),
  state: () => K.S, act, rules: R, tick: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) tickFrame(dt); },
  /** Yalnız deneme: uçuşu n adım ilerletir (pilot girdisiyle) ve saati bir süre durdurur. */
  fly: (n) => { for (let i = 0; i < n && K.S.screen === 'ucus'; i++) { R.tik(K.S, U.pilot(K.S.w)); if (i % 3 === 0) tickFrame(3 / 60); } tickFrame(1 / 60); },
  freeze: (on) => { driven = on ? Infinity : -1e9; },
  /** Yalnız deneme: sabit kamerayla manzara karesi. */
  view: (p, t, fov = 60) => { driven = Infinity; study = { p, t, fov }; document.body.classList.add('study'); tickFrame(1 / 60); },
};
resize();
tickFrame(0.016);
await renderer.compileAsync(scene, camera).catch(() => {});
progress(100);
requestAnimationFrame(frame);
$('loading').hidden = true;
window.__GA__ = agentApi;
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
