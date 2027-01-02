// Hazine Paylaşımı: sahne, ekranlar, dokunma, ses ve kayıt. Kurallar rules.js'te, koşu kos.js'te.
import * as THREE from './assets/three/three.module.js';
import * as ERA from './era-graphics.js';
import { createWorld, loadAll, place, curve, dotTexture, bake, blob } from './dunya.js';
import { fruitPool, tower, RAD } from './meyve.js';
import { createHero, createGoose } from './samur.js';
import { createShare, rowboat } from './pay.js';
import { createStage } from './gorsel.js';

const R = window.GAME_RULES, KOS = window.KOS, SES = window.SES, GOREV = window.GOREV;
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const K = window.GAKernel(R);
const t = await window.GAI18n;
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const settings = ERA.profile(params.get('kalite') || 'HIGH', { reducedMotion: reduced });
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent?.append(e); return e; };
const clamp = THREE.MathUtils.clamp, damp = (k, dt) => 1 - Math.exp(-k * dt);

// ---------------------------------------------------------------- ses düğmeleri
const ICON = {
  on: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#3a2013"/><path d="M26 12q6 7 0 14M30 7q11 12 0 24" stroke="#3a2013" stroke-width="3" fill="none"/>',
  off: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#3a2013"/><path d="M25 13l11 12M36 13L25 25" stroke="#d8432f" stroke-width="4"/>',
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
renderer.shadowMap.autoUpdate = false;
const dbg = renderer.getContext().getExtension('WEBGL_debug_renderer_info');
const software = !!dbg && /swiftshader|llvmpipe|software/i.test(renderer.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL));
if (software) { renderer.setPixelRatio(0.5); renderer.shadowMap.enabled = false; }
progress(8);
const assets = await loadAll(progress);
const world = createWorld(renderer, assets, { puddles: KOS.COURSE.filter((c) => c.type === 'w').map((c) => ({ s: c.s, len: c.len, x: c.lane * KOS.LANE })) });
const scene = world.scene;
const camera = new THREE.PerspectiveCamera(60, 1.6, 0.2, 1600);
camera.layers.enable(1); // 1: aynada görünmeyenler
const pool = fruitPool(scene);
const pile = tower();
const hero = createHero(assets);
scene.add(hero.root);
const goose = createGoose(assets); scene.add(goose.root); const gooseParts = []; goose.root.traverse((o) => { o.layers.set(1); if (o.isMesh) gooseParts.push(o); });
const friend = createHero(assets, { sailor: true, carry: false }); scene.add(friend.root); friend.root.traverse((o) => { o.layers.set(1); o.castShadow = false; });
const share = createShare(scene);
const friendBoat = bake(rowboat(0, '#1f7f86'), { cast: false }); friendBoat.scale.setScalar(1.45); scene.add(friendBoat);
// Yere basan temas gölgeleri.
const contact = [[blob(1.15, 1.4), hero.root], [blob(1.3, 1.7), goose.root], [blob(1.1, 1.3), friend.root]];
for (const [m] of contact) scene.add(m);
function ground() {
  for (const [m, o] of contact) {
    const h = Math.max(0, o.position.y - 0.1);
    m.visible = o.visible && o.position.y > -0.2;
    m.position.set(o.position.x, Math.max(0, o.position.y > 0.05 && o.position.y < 0.2 ? o.position.y : 0) + 0.016, o.position.z);
    m.scale.setScalar(o.scale.x * Math.max(0.45, 1 - h * 0.35));
  }
}
const BOAT = place(274.5, 9.4, -0.55), FLAG = place(KOS.FLAG, 6.7, 0);
friendBoat.position.copy(BOAT);
{ // bayrak: elma ve erik resimli
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), new THREE.MeshStandardMaterial({ color: '#7a4a28' })); pole.position.copy(FLAG).y = 1.8; pole.castShadow = true; scene.add(pole);
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = '#fff0cf'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#d8432f'; x.fillRect(0, 0, 256, 18); x.fillRect(0, 142, 256, 18);
  x.fillStyle = '#d8232a'; x.beginPath(); x.arc(84, 82, 38, 0, 7); x.fill(); x.fillStyle = '#5a2a96'; x.beginPath(); x.ellipse(174, 82, 32, 40, 0, 0, 7); x.fill();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95, 8, 1), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, emissive: '#332010' })); flag.position.set(FLAG.x - 0.78, 3.0, FLAG.z); scene.add(flag);
}

// ---------------------------------------------------------------- engeller ve yoldaki meyve
const items = new THREE.Group(); scene.add(items);
const std = (color, rough = 0.75, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const wood = std('#6b4229'), ropeMat = std('#d9b47a', 0.9);
const fit = (model, h) => { const o = model.clone(true); const b = new THREE.Box3().setFromObject(o); const k = h / (b.max.y - b.min.y); o.scale.setScalar(k); o.position.y = -b.min.y * k; const g = new THREE.Group(); g.add(o); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
const post = (x, h, parent) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, h, 8), wood); p.position.set(x, h / 2, 0); p.castShadow = true; parent.add(p); };
const BUILD = {
  f() {
    const g = new THREE.Group(), b = fit(assets.models.barrel, 1.05);
    b.children[0].position.set(0, -0.52, 0); const spin = new THREE.Group(); spin.add(b); b.rotation.z = Math.PI / 2; spin.position.y = 0.42; spin.scale.setScalar(0.82); g.add(spin); g.userData.spin = spin;
    bake(spin);
    return g;
  },
  s() {
    const g = new THREE.Group();
    for (const [x, y, ry] of [[-0.38, 0, 0.1], [0.4, 0, -0.14], [0, 0.62, 0.3], [-0.05, 1.24, -0.2]]) { const c = fit(assets.models.crate, 0.62); c.position.set(x, y, 0); c.rotation.y = ry; g.add(c); }
    return g;
  },
  n() {
    const g = new THREE.Group();
    post(-2.9, 2.7, g); post(2.9, 2.7, g);
    const pts = [];
    for (let x = -2.8; x <= 2.81; x += 0.35) pts.push(new THREE.Vector3(x, 1.22, 0), new THREE.Vector3(x, 2.35, 0));
    for (let y = 1.22; y <= 2.36; y += 0.282) pts.push(new THREE.Vector3(-2.8, y, 0), new THREE.Vector3(2.8, y, 0));
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#3e2a18' })));
    for (const y of [1.22, 2.35]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 5.8, 8), ropeMat); r.rotation.z = Math.PI / 2; r.position.y = y; r.castShadow = true; g.add(r); }
    for (let x = -2.5; x <= 2.5; x += 0.72) { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), std(x % 1.44 ? '#e2543c' : '#f3c14a', 0.4)); ball.position.set(x, 1.16, 0); ball.castShadow = true; g.add(ball); }
    return g;
  },
  v() {
    const g = new THREE.Group(), swing = new THREE.Group(); swing.position.y = 5.2; g.add(swing);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.7, 6), ropeMat); line.position.y = -1.85; swing.add(line);
    const load = new THREE.Group(); load.position.y = -4.9;
    for (const [x, y] of [[-0.3, 0], [0.32, 0], [0, 0.55]]) { const c = fit(assets.models.crate, 0.58); c.position.set(x, y, 0); load.add(c); }
    // Yükü saran halatlar.
    for (const ry of [0, Math.PI / 2]) { const sling = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 6, 24), ropeMat); sling.position.y = 0.45; sling.rotation.y = ry; sling.scale.y = 1.1; load.add(sling); }
    swing.add(load);
    bake(swing);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 0.24), wood); arm.position.set(2.5, 5.25, 0); g.add(arm);
    post(5.9, 5.4, g);
    g.userData.swing = swing;
    return g;
  },
  b() {
    const g = new THREE.Group();
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.5), new THREE.MeshStandardMaterial({ color: '#0d3c46', roughness: 0.08, metalness: 0.2 })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.012; g.add(hole);
    for (let i = 0; i < 18; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.3 + (i % 3) * 0.17), std(i % 2 ? '#a36a36' : '#8a552b'));
      plank.position.set(-2.72 + (i % 9) * 0.68, 0.045, (i < 9 ? -0.84 : 0.84)); plank.rotation.y = Math.sin(i * 9) * 0.3; plank.rotation.x = Math.sin(i * 5) * 0.12; plank.castShadow = true; g.add(plank);
    }
    return g;
  },
};
const built = new Map();
/** Engeller bir kez kurulur (kare atlamasın) ve her koşuda yeniden kullanılır. */
function obstacle(it) {
  let o = built.get(it.id);
  if (!o) { o = BUILD[it.type](); bake(o, { skip: [o.userData.spin, o.userData.swing].filter(Boolean) }); o.position.copy(place(it.s, it.type === 'n' || it.type === 'b' ? 0 : it.lane * KOS.LANE, 0)); o.visible = false; items.add(o); built.set(it.id, o); }
  return o;
}
const sparkleTex = dotTexture('255,236,170');
const halo = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkleTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); s.scale.set(1.3, 1.3, 1); s.layers.set(1); items.add(s); return s; };
const halos = Array.from({ length: 6 }, halo);
const vec = new THREE.Vector3(), quat = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);

function drawItems(w, clock) {
  const list = w ? w.items : KOS.COURSE.map((c, id) => ({ ...c, id, done: false }));
  const s0 = w ? w.s : 0;
  let h = 0;
  const seen = new Set();
  for (const it of list) {
    const d = it.s - s0;
    if (d > 90 || d < -8 || it.type === 'w') continue;
    if (it.type === 'a' || it.type === 'p') {
      if (it.done) continue;
      for (let i = 0; i < 3; i++) {
        place(it.s + i * 0.62, it.lane * KOS.LANE, 0.55 + Math.abs(Math.sin(clock * 4.4 + it.id + i * 0.8)) * 0.24, vec);
        pool.add(it.type, vec, quat.setFromAxisAngle(up, clock * 1.6 + i), 1.35);
      }
      if (h < halos.length) { halos[h].visible = true; place(it.s + 0.62, it.lane * KOS.LANE, 0.65, halos[h].position); h += 1; }
      continue;
    }
    seen.add(it.id);
    const o = obstacle(it);
    o.visible = true;
    if (o.userData.spin) o.userData.spin.rotation.x = it.hit ? o.userData.spin.rotation.x : Math.sin(clock * 3 + it.id) * 0.18;
    if (o.userData.swing) o.userData.swing.rotation.z = Math.sin(clock * 1.9 + it.id) * 0.07;
  }
  for (; h < halos.length; h++) halos[h].visible = false;
  for (const [id, o] of built) if (!seen.has(id)) o.visible = false;
  if (w) for (const f of w.loose) {
    place(f.s, f.lane * KOS.LANE, RAD[f.kind] + Math.abs(Math.sin(f.t * 9)) * f.t * 0.5, vec);
    pool.add(f.kind, vec, quat.setFromAxisAngle(up, f.t * 9), 1.25);
  }
}

// ---------------------------------------------------------------- sıçrayan damlalar ve toz
const spray = (() => {
  const n = 220, pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), life = new Float32Array(n);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTexture('235,246,255'), size: 0.16, transparent: true, opacity: 0.75, depthWrite: false }));
  m.frustumCulled = false; scene.add(m);
  let head = 0;
  return {
    burst(p, count, power = 2.4) {
      for (let i = 0; i < count; i++) {
        const k = head = (head + 1) % n;
        pos.set([p.x + (Math.random() - 0.5) * 0.5, p.y + 0.06, p.z + (Math.random() - 0.5) * 0.5], k * 3);
        vel.set([(Math.random() - 0.5) * power, Math.random() * power, (Math.random() - 0.2) * power], k * 3);
        life[k] = 0.4 + Math.random() * 0.4;
      }
    },
    step(dt) {
      for (let k = 0; k < n; k++) {
        if (life[k] <= 0) { pos[k * 3 + 1] = -50; continue; }
        life[k] -= dt; vel[k * 3 + 1] -= 7 * dt;
        for (let a = 0; a < 3; a++) pos[k * 3 + a] += vel[k * 3 + a] * dt;
      }
      g.attributes.position.needsUpdate = true;
    },
  };
})();

// ---------------------------------------------------------------- durum
let nickname = '', paused = false, closed = false, restored = false, saved = '';
let shown = '', lastW = null, acc = 0, clock = 0, sceneTime = 0, phase = 0, driven = -1e9, fxSeen = 0;
let throwAt = -9, dealCount = 0, crashAt = 0, bankAt = 0, dealEnd = 0, barKey = '', cueKey = '', cueUntil = 0, gooseGap = 2.2, honkAt = 0, titlePose = true;
const queued = {}; let holdSlide = false;
const learned = new Set();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
const stage = createStage(scene, { t, el, button: (...a) => button(...a), panel: (c) => panel(c), say: (a, b) => say(a, b), play: (n) => SES.play(n), splash: (p) => spray.burst(p, 60, 4.5) });
let camSnap = true;
const anchor = new THREE.Vector3(), heroPos = new THREE.Vector3(), forward = new THREE.Vector3(0, 0, -1);

// Doğrulayıcı API ile sürerken oyun kendi kendine ilerlemez; dokunuşla yeniden canlanır.
const agent = () => driven === Infinity;
function say(text, action) { const s = $('say'); s.textContent = text; if (action) s.dataset.gaConfirmed = action; }
function act(id) {
  if (closed) return;
  if (agent()) { driven = -1e9; acc = 0; }
  SES.unlock();
  const S = K.S;
  if (S.screen === 'run' && ['sol', 'sag', 'zipla', 'kay'].includes(id)) { queued[{ sol: 'left', sag: 'right', zipla: 'jump', kay: 'slide' }[id]] = true; return; }
  if (S.screen === 'result' && sceneTime < dealEnd && id === 'devam') return;
  if (S.lv && !stage.choose(S, id)) return;
  const deal = id === 'elma' || id === 'erik';
  if (deal && !R.can(S, id === 'elma' ? 'a' : 'p')) return;
  SES.play(deal ? 'throw' : 'tap');
  K.api.step(id);
  if (deal) after(id);
  if (id === 'bolustur') { dealEnd = sceneTime + share.send(K.S.result); say(t('share.going'), id); }
  if (!K.S.lv) {
    if (id === 'cok') SES.play('boat');
    if (id === 'ipucu') say(t('share.hint', R.fleet(K.S)), id);
  } else if (id !== 'devam' && id !== 'sonraki') $('say').dataset.gaConfirmed = id;
  if (id === 'bitir') { closed = true; say(t('done.closed'), id); }
  barKey = '';
}

/** Bir tur dağıtıldı: ekran okuyucuya söylenir; tur bittiyse sonuç sesi gelir. */
function after(id) {
  const S = K.S, left = R.onPier(S);
  say(t('share.left', left), id);
  if (R.ended(S)) { const ok = R.share(R.fleet(S), S.n).ok; setTimeout(() => SES.play(ok ? 'good' : 'bad'), 650); }
}

// ---------------------------------------------------------------- sandıklar: dokun, basılı tut ya da kayığa sürükle
const crates = ['a', 'p'].map((kind) => {
  const id = kind === 'a' ? 'elma' : 'erik', b = el('button', 'crate', null, $('crates'));
  b.type = 'button'; b.dataset.kind = kind;
  const tag = el('span', 'tag', null, b), left = el('b', '', null, tag), what = el('small', '', null, tag);
  let hold = 0, start = null, dealt = 0;
  const stop = () => { clearTimeout(hold); hold = 0; start = null; $('drag').hidden = true; b.classList.remove('on'); };
  const deal = () => { if (b.dataset.gaAction) { act(id); dealt += 1; } };
  const repeat = () => { deal(); hold = setTimeout(repeat, 230); };
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); SES.unlock(); b.setPointerCapture(e.pointerId); b.classList.add('on');
    start = { x: e.clientX, y: e.clientY, drag: false }; dealt = 0; hold = setTimeout(repeat, 420);
  });
  b.addEventListener('pointermove', (e) => {
    if (!start || dealt) return;
    if (!start.drag && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 30) return;
    start.drag = true; clearTimeout(hold);
    const g = $('drag'); g.hidden = false; g.className = kind === 'a' ? 'apple' : 'plum'; g.style.left = `${e.clientX}px`; g.style.top = `${e.clientY}px`;
  });
  // Dokunup bırakmak ya da kayığa sürükleyip bırakmak: her kayığa birer tane.
  b.addEventListener('pointerup', () => { if (start && !dealt) deal(); stop(); });
  b.addEventListener('pointercancel', stop);
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!e.detail) deal(); }); // klavye
  return { b, kind, id, left, what };
});
function crateView(S) {
  $('crates').hidden = !!S.lv || !(S.screen === 'share' || (S.screen === 'result' && sceneTime < dealEnd));
  if ($('crates').hidden) return;
  const left = R.onPier(S), over = R.ended(S);
  for (const c of crates) {
    const live = S.screen === 'share' && R.can(S, c.kind);
    if (live) c.b.dataset.gaAction = c.id; else delete c.b.dataset.gaAction;
    c.b.classList.toggle('still', !live);
    c.b.classList.toggle('left', over && left[c.kind] > 0);
    const n = String(left[c.kind]), word = t(c.kind === 'a' ? (live ? 'crate.apples' : over ? 'crate.appleOver' : 'crate.appleShort') : (live ? 'crate.plums' : over ? 'crate.plumOver' : 'crate.plumShort'));
    if (c.left.textContent !== n) c.left.textContent = n;
    if (c.what.textContent !== word) c.what.textContent = word;
    const pts = share.trayCorners(c.kind).map((p) => p.project(camera));
    const xs = pts.map((p) => (p.x * 0.5 + 0.5) * innerWidth), ys = pts.map((p) => (-p.y * 0.5 + 0.5) * innerHeight);
    Object.assign(c.b.style, { left: `${Math.min(...xs)}px`, top: `${Math.min(...ys)}px`, width: `${Math.max(...xs) - Math.min(...xs)}px`, height: `${Math.max(...ys) - Math.min(...ys)}px` });
  }
}

// ---------------------------------------------------------------- dokunma
document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-ga-action]'); if (b && !b.disabled && !b.classList.contains('crate')) act(b.dataset.gaAction); });
for (const b of document.querySelectorAll('#pad button, #acts button')) {
  // Koşuda gecikme olmasın: basar basmaz.
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('on'); if (b.dataset.gaAction === 'kay') holdSlide = true; SES.unlock(); act(b.dataset.gaAction); });
  b.addEventListener('click', (e) => { if (e.detail) e.stopPropagation(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { b.classList.remove('on'); if (b.dataset.gaAction === 'kay') holdSlide = false; });
}
let swipe = null;
canvas.addEventListener('pointerdown', (e) => {
  SES.unlock(); swipe = { x: e.clientX, y: e.clientY, used: false };
  if (K.S.screen === 'crash' && sceneTime - crashAt > 0.6) { swipe = null; act('yeniden'); }
});
canvas.addEventListener('pointermove', (e) => {
  if (!swipe || swipe.used || K.S.screen !== 'run') return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 34) return;
  swipe.used = true;
  if (Math.abs(dx) > Math.abs(dy)) act(dx < 0 ? 'sol' : 'sag');
  else { act(dy < 0 ? 'zipla' : 'kay'); if (dy > 0) holdSlide = true; }
});
for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, () => {
  if (ev === 'pointerup' && swipe && !swipe.used && K.S.screen === 'run') act('zipla');
  swipe = null; holdSlide = false;
});
const KEYS = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowUp: 'zipla', ArrowDown: 'kay', ' ': 'zipla' };
window.addEventListener('keydown', (e) => { const id = KEYS[e.key]; if (!id || e.repeat || K.S.screen !== 'run') return; e.preventDefault(); if (id === 'kay') holdSlide = true; act(id); });
window.addEventListener('keyup', (e) => { if (e.key === 'ArrowDown') holdSlide = false; });

// ---------------------------------------------------------------- ekran yazıları
const dot = (kind, parent) => el('i', kind === 'a' ? 'apple' : 'plum', null, parent);
const button = (label, action, parent, cls = '') => { const b = el('button', cls, label, parent); b.type = 'button'; if (action) b.dataset.gaAction = action; return b; };
function panel(cls) { const p = $('panel'); p.hidden = false; p.className = cls; p.textContent = ''; return p; }
function card(S) {
  const c = $('card'), f = R.fleet(S), left = R.onPier(S), over = R.ended(S), r = over ? R.share(f, S.n) : null;
  c.hidden = false; c.textContent = '';
  el('h2', '', t('share.title'), c);
  el('p', '', t('share.want'), c).dataset.gaGoal = '';
  if (S.screen === 'share') {
    // Yapılacak iş ve olan biten tek satırda: dağıt → kalanı gör → yola çık ya da kayık sayısını değiştir.
    const next = over ? 'bolustur' : R.can(S, 'a') ? 'elma' : 'erik';
    const line = !over ? t(S.ea || S.ep ? 'share.more' : 'share.do')
      : r.ok ? t(S.spoiled ? 'try.goodTried' : 'try.good', { n: S.n })
        : r.code === 'E_AZ_KAYIK' ? t('try.few', { n: S.n, min: f.min }) : t('try.left', { n: S.n, ra: left.a, rp: left.p });
    el('p', over ? (r.ok ? 'now good' : 'now bad') : 'now', line, c).dataset.gaPrompt = next;
  }
  const have = el('div', 'have', null, c);
  el('span', 'rule', t('share.rule', f), have);
  for (const k of ['a', 'p']) { const s = el('span', '', null, have); dot(k, s); s.append(t(k === 'a' ? 'share.apples' : 'share.plums', { n: f[k] })); }
  el('span', '', t('share.progress', { done: Math.min(S.streak, R.NEEDED), need: R.NEEDED }), have);
  if (S.hint && S.screen === 'share') el('p', '', t('share.hint', f), c);
  else if (S.screen === 'share' && !over) el('p', 'term', (S.q ? `${t('share.stock')} ` : '') + t('share.term'), c);
}
function render() {
  const S = K.S, key = [S.lv, S.stage, S.val, S.part, S.sel, S.put.join(','), S.fork, S.wrongs, S.screen, S.n, S.q, S.ea, S.ep, S.spoiled, S.hint, S.streak, closed, S.screen === 'result' && sceneTime >= dealEnd, S.screen === 'crash' && sceneTime - crashAt > 0.9].join('|');
  if (key === barKey) return;
  barKey = key;
  const run = S.screen === 'run';
  $('pad').hidden = $('acts').hidden = !run;
  $('load').hidden = !(run || S.screen === 'crash' || S.screen === 'bank');
  const bar = $('bar'), p = $('panel');
  bar.hidden = true; p.hidden = true; bar.textContent = '';
  if (!['share', 'result', 'task'].includes(S.screen)) { $('card').hidden = true; document.body.classList.remove('side'); }
  if (closed) { el('h2', 'good', t('done.title'), panel('done')); el('p', '', t('done.closed'), p); el('p', '', t('ui.credit'), p); return; }
  if (S.screen === 'title') {
    panel('title');
    el('h1', '', t('ui.title'), p);
    el('p', '', `${nickname ? t('ui.hello', { name: nickname }) : t('ui.helloPlain')} ${t('ui.story')}`, p).dataset.gaGoal = '';
    const b = button(t(S.reached || S.lv ? 'ui.cont' : 'ui.start'), 'basla', el('div', 'row', null, p), 'go'); b.dataset.gaPrompt = 'basla';
  } else if (S.screen === 'crash') {
    if (sceneTime - crashAt > 0.9) {
      panel('crash');
      el('h2', '', t(`crash.title.${S.dead}`), p); el('p', '', t(`crash.${S.dead}`), p);
      button(t('ui.again'), 'yeniden', el('div', 'row', null, p), 'go').dataset.gaPrompt = 'yeniden';
    }
  } else if (S.lv && S.screen === 'task') {
    stage.ui(S);
  } else if (S.lv && S.screen === 'result') {
    stage.ui(S);
    const [head, why] = stage.resultText(S);
    panel('result');
    el('h2', S.result.ok ? 'good' : '', head, p); el('p', '', why, p);
    if (S.result.ok && !S.done && S.stage === 'alone') el('p', '', t('g.again'), p);
    button(t(S.done ? 'ui.continue' : 'g.next'), 'devam', el('div', 'row', null, p), 'go').dataset.gaPrompt = 'devam';
  } else if (S.screen === 'share') {
    card(S);
    bar.hidden = false;
    const less = button('−', 'az', bar, 'step'); less.setAttribute('aria-label', t('ui.fewer')); less.disabled = S.n <= R.BOATS.min;
    const count = el('div', 'count', null, bar); el('b', '', String(S.n), count); count.append(t('ui.boats'));
    const more = button('+', 'cok', bar, 'step'); more.setAttribute('aria-label', t('ui.more')); more.disabled = S.n >= R.BOATS.max;
    if (R.ended(S)) button(t('ui.send'), 'bolustur', bar, 'go');
    button(t('ui.hint'), 'ipucu', bar).disabled = S.hint;
  } else if (S.screen === 'result') {
    card(S);
    if (sceneTime >= dealEnd) {
      const r = S.result, f = R.fleet(S), v = { n: r.n, ea: r.eachA, ep: r.eachP, a: f.a, p: f.p, min: f.min };
      panel('result');
      if (r.ok) { el('h2', 'good', t('res.good'), p); el('p', '', t('res.goodWhy', v), p); if (!S.done) el('p', '', t(r.tried ? 'res.tried' : 'res.more'), p); }
      else if (r.code === 'E_AZ_KAYIK') { el('h2', '', t('res.few'), p); el('p', '', t('res.fewWhy', v), p); }
      else {
        el('h2', '', t('res.left'), p);
        el('p', '', [r.leftA ? t('res.leftA', { ...v, r: r.leftA }) : '', r.leftP ? t('res.leftP', { ...v, r: r.leftP }) : '', t('res.leftWhy', v)].filter(Boolean).join(' '), p);
      }
      button(t(S.done ? 'ui.continue' : 'ui.next'), 'devam', el('div', 'row', null, p), 'go').dataset.gaPrompt = 'devam';
    }
  } else if (S.screen === 'done') {
    panel('done');
    const last = S.lv === R.LEVELS.length - 1;
    el('h2', 'good', last ? t('done.title') : t('done.level', { n: S.lv + 1 }), p);
    el('p', '', `${nickname ? t('done.bye', { name: nickname }) : t('done.byePlain')} ${t(last ? 'done.all' : `done.l${S.lv + 1}`)}`, p);
    const row = el('div', 'row', null, p);
    if (last) { el('p', 'credit', t('ui.credit'), p); button(t('ui.replay'), 'yine', row); button(t('ui.finish'), 'bitir', row, 'go').dataset.gaPrompt = 'bitir'; }
    else button(t('done.next'), 'sonraki', row, 'go').dataset.gaPrompt = 'sonraki';
  }
}
function cue(key, seconds = 2.4) {
  if (cueKey === key && clock < cueUntil) return;
  cueKey = key; cueUntil = clock + seconds;
  const c = $('cue'); c.textContent = t(key); c.hidden = false; c.dataset.gaGoal = '';
}
const CUES = { f: 'cue.jump', n: 'cue.slide', b: 'cue.gap', s: 'cue.hard', v: 'cue.crane' };
const labelEls = [];
function labels(S) {
  const list = [];
  const n = share.state.n;
  if (!S.lv && ((S.screen === 'share' && (S.ea || S.ep)) || S.screen === 'result')) {
    const k = share.state.k;
    for (let i = 0; i < n; i++) list.push({ p: share.boats[i].mesh.position.clone().add(new THREE.Vector3(0, 0.75 * k, -1.15 * k)), parts: [['a', S.ea], ['p', S.ep]] });
  }
  while (labelEls.length < list.length) labelEls.push(el('div', '', null, $('labels')));
  // Kayıklar sık görünüyorsa sayılar alt alta yazılır.
  let tight = false;
  if (list.length > 1) { const a = share.boats[0].mesh.position.clone().project(camera), b = share.boats[1].mesh.position.clone().project(camera); tight = Math.abs(b.x - a.x) * innerWidth / 2 < 130; }
  $('labels').classList.toggle('stack', tight);
  labelEls.forEach((e, i) => {
    const l = list[i];
    e.hidden = !l;
    if (!l) return;
    const sig = JSON.stringify([l.parts, l.cls]);
    if (e.dataset.sig !== sig) { e.dataset.sig = sig; e.className = l.cls || ''; e.textContent = ''; for (const [k, n] of l.parts) { const s = el('span', '', null, e); dot(k, s); s.append(String(n)); } }
    const q = l.p.project(camera);
    e.style.left = `${(q.x * 0.5 + 0.5) * innerWidth}px`; e.style.top = `${(-q.y * 0.5 + 0.5) * innerHeight}px`;
  });
}

// ---------------------------------------------------------------- kare
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  const k = Math.min(1, 760 / innerWidth);
  world.mirror.rt.setSize(Math.round(innerWidth * k * 0.75), Math.round(innerHeight * k * 0.75));
}
window.addEventListener('resize', resize); resize();

/** Paylaşım görünümü: kayıklar ve tepsiler soru kartı ile düğmelerin arasına sığar. */
function fitShare(corners = share.corners(), camAt = [0, 13, -(KOS.END - 11)], lookAt = [0, 0.4, -(KOS.END + 2)]) {
  const W = innerWidth, H = innerHeight;
  // Alçak ekranda soru kartı sol sütuna geçer: kayıklar ve meyveler büyük kalsın.
  document.body.classList.toggle('side', H <= 640);
  camera.fov = 40; camera.clearViewOffset(); camera.updateProjectionMatrix();
  camera.position.set(...camAt); camera.lookAt(...lookAt); camera.updateMatrixWorld();
  const pts = corners.map((p) => p.project(camera));
  const x0 = Math.min(...pts.map((p) => (p.x * 0.5 + 0.5) * W)), x1 = Math.max(...pts.map((p) => (p.x * 0.5 + 0.5) * W));
  const y0 = Math.min(...pts.map((p) => (-p.y * 0.5 + 0.5) * H)), y1 = Math.max(...pts.map((p) => (-p.y * 0.5 + 0.5) * H));
  const side = H <= 640 && !$('card').hidden;
  const top = side || $('card').hidden ? 20 : $('card').offsetTop + $('card').offsetHeight + 8;
  const left = side ? $('card').offsetLeft + $('card').offsetWidth + 6 : 10;
  // Alçak ekranda düğmeler sağ sütunda: kayıklara ve meyvelere yer kalır. Sandık yazıları altta kalır.
  const right = side && !$('bar').hidden ? W - $('bar').offsetWidth - 14 : W - 10;
  const low = !$('panel').hidden ? H - $('panel').offsetHeight - 26 : side ? H - 38 : H - ($('bar').offsetHeight || 80) - (S_LV() ? 30 : 62);
  const k = Math.min((right - left) / (x1 - x0), Math.max(120, low - top) / (y1 - y0));
  camera.setViewOffset(W, H, (x0 + x1) / 2 - (left + right) / 2 / k, (y0 + y1) / 2 - (top + low) / 2 / k, W / k, H / k);
}

const S_LV = () => K.S.lv;

/** Bitirme ekranı: mandalinalı samurun yakın planı; yanında meyve sepeti, güneş bir yandan. */
const CLOSE_SUN = new THREE.Vector3(0.8, 0.45, 0.4).normalize();
const prize = new THREE.Group(); scene.add(prize); prize.visible = false;
{ const b = hero.pack.clone(true); b.position.set(0, 0.36, 0); b.rotation.set(0, 0, 0); b.scale.setScalar(1); prize.add(b); }
function closeUp(dt) {
  const at = vec.set(0, 0, -(KOS.END - 1.8));
  hero.root.visible = true; hero.root.position.copy(at); hero.root.rotation.y = Math.PI - 0.6; hero.root.scale.setScalar(1.15);
  prize.visible = true; prize.position.set(at.x + 0.95, 0, at.z + 0.35); prize.scale.setScalar(1.25);
  for (let i = 0; i < 14; i++) {
    const layer = i < 8 ? 0 : i < 12 ? 1 : 2, k = i - [0, 8, 12][layer], n = [8, 4, 2][layer], a = (k / n) * Math.PI * 2 + layer, rad = [0.24, 0.13, 0.07][layer];
    pool.add(i % 3 === 1 ? 'p' : 'a', new THREE.Vector3(prize.position.x + Math.cos(a) * rad, 0.47 + layer * 0.14, prize.position.z + Math.sin(a) * rad), undefined, 1.1);
  }
  hero.update(dt, { mode: 'idle', smile: 1 });
  hero.mouth.visible = true; friend.root.visible = false; goose.root.visible = false; share.root.visible = false; friendBoat.visible = false;
  const side = innerHeight <= 640;
  camera.clearViewOffset(); camera.fov = side ? 42 : 34;
  // Uzun panel (iki düğme) samurun başını kesmesin: sahne panel kadar yukarı kayar.
  const over = Math.max(0, $('panel').offsetHeight - innerHeight * 0.16);
  camera.setViewOffset(innerWidth, innerHeight, 0, side ? $('panel').offsetHeight * 0.42 : over * 0.25, innerWidth, innerHeight);
  camera.position.set(at.x + Math.sin(clock * 0.35) * 0.25 + 0.45, 1.85, at.z + (side ? 3.7 : 4.1));
  camera.lookAt(at.x + 0.35, side ? 1.06 : 0.86, at.z);
  camera.updateProjectionMatrix();
}

const meter = [];
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - (frame.last ?? now)) / 1000; frame.last = now;
  if (paused) return;
  if (raw > 0) { meter.push(raw * 1000); if (meter.length > 600) meter.shift(); }
  tickFrame(Math.min(0.05, raw));
}
function tickFrame(dt) {
  clock += dt;
  let S = K.S;
  const slow = S.screen === 'crash' && sceneTime - crashAt < 1.6 ? 0.35 : 1;
  sceneTime += dt;
  // Koşu: 60 adım/sn sabit benzetim.
  if (S.screen === 'run' && !agent()) {
    acc += dt;
    while (acc >= KOS.DT && S.screen === 'run') {
      const input = { ...queued, hold: holdSlide, slide: queued.slide || (holdSlide && S.w.wet && S.w.slide > 0) };
      for (const k of Object.keys(queued)) delete queued[k];
      R.tik(S, input); acc -= KOS.DT;
    }
  } else acc = 0;
  pool.begin();
  const w = S.w;
  if (w !== lastW && w) { lastW = w; pile.clear(); fxSeen = 0; camSnap = true; gooseGap = 2.2; SES.restart(); $('cue').hidden = true; cueUntil = 0; }
  if (S.screen !== shown) {
    if (S.screen === 'crash') { crashAt = sceneTime; SES.play('crash'); SES.play('honk'); SES.mood(2); }
    if (S.screen === 'bank') { bankAt = sceneTime; SES.play('throw'); $('cue').hidden = true; }
    if (S.screen === 'run') { SES.mood(1); cueUntil = 0; cue('cue.lane', 3); $('cue').dataset.gaConfirmed = 'basla'; }
    if (S.screen === 'share') { SES.mood(0); share.reset(); camSnap = true; $('cue').hidden = true; pile.clear(); }
    if (S.screen === 'result') SES.mood(0);
    if (S.screen === 'title') { SES.mood(0); pile.clear(); camSnap = true; }
    shown = S.screen;
  }
  // Benzetim olayları: ses, sıçrama, ipucu yazısı.
  if (w) for (const e of w.ev) {
    if (e.n <= fxSeen) continue;
    fxSeen = e.n;
    if (e.type === 'pick') { SES.play('pick'); $('na').parentElement.dataset.gaConfirmed = 'topla'; }
    else if (e.type === 'jump') { SES.play('jump'); learned.add('f'); learned.add('b'); }
    else if (e.type === 'land') { SES.play('land'); hero.land(); spray.burst(heroPos, 14, 2); }
    else if (e.type === 'slide') { SES.play('slide'); learned.add('n'); }
    else if (e.type === 'lane') { SES.play('lane'); learned.add('s'); learned.add('v'); }
    else if (e.type === 'stumble') { SES.play('spill'); SES.play('honk'); cue('cue.stumble', 2.2); gooseGap = 1.7; honkAt = clock + 0.6; }
    else if (e.type === 'spill') cue('cue.catch', 2);
    else if (e.type === 'catch') SES.play('catch');
    else if (e.type === 'wait') cue('cue.bank', 99);
  }

  const onPath = S.screen === 'run' || S.screen === 'crash' || S.screen === 'bank' || S.screen === 'title';
  stage.sync(S, clock);
  const s = w ? w.s : 0, x = w ? w.x : 0, y = w ? w.y : 0;
  // Köpük yalnız yaklaşınca ve limanda çizilir.
  friendBoat.visible = onPath && (!w || w.s > 215); friend.root.visible = !onPath || (!!w && w.s > 225);
  share.root.visible = !onPath;
  items.visible = onPath;
  if (onPath) {
    place(s, x, y, heroPos);
    if (S.screen === 'bank') { // bayrağın yanından atlayış ve atış
      const u = clamp((sceneTime - bankAt) / 1.6, 0, 1);
      heroPos.y = Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.9;
    }
    hero.root.position.copy(heroPos);
    const ahead = curve(s + 2) - curve(s);
    hero.root.rotation.y = -Math.atan(ahead / 2);
    const mode = S.screen === 'title' ? 'idle' : S.screen === 'crash' ? 'sad' : S.screen === 'bank' ? 'throw' : w.air ? 'jump' : w.slide > 0 ? 'slide' : w.v < 0.5 ? 'idle' : 'run';
    phase += dt * (w ? w.v : 0) * 1.35;
    hero.root.visible = true;
    if (S.screen === 'bank') hero.root.rotation.y = -1.1;
    // Başlıkta ve yakalanınca yüzü bize dönük.
    if (S.screen === 'crash') hero.root.rotation.y = Math.PI - 0.5 * clamp((sceneTime - crashAt) * 2, 0, 1);
    if (S.screen === 'title') hero.root.rotation.y = Math.PI * 0.86;
    hero.update(dt * slow, { mode, speed: w ? w.v : 0, lean: w ? (w.lane * KOS.LANE - w.x) * -0.14 : 0, air: w && w.air ? w.vy : 0 });
    hero.mouth.visible = !(S.screen === 'crash' && sceneTime - crashAt > 2.6);
    hero.root.updateMatrixWorld(true);
    hero.anchor.getWorldPosition(anchor);
    // Kule: kuraldaki yığınla aynı meyveler.
    if (w && (S.screen === 'run')) pile.sync(w.pile, anchor, vec.set(anchor.x, anchor.y + 0.8, anchor.z - 1.4));
    if (S.screen === 'crash') {
      if (!pile.free) { pile.collapse(anchor, forward); spray.burst(heroPos, 40, 3.5); }
      pile.fall(Math.min(dt, 1 / 40) * slow, () => 0);
    } else if (S.screen === 'bank') {
      const u = clamp((sceneTime - bankAt - 0.25) / 1.2, 0, 1);
      pile.step(dt, anchor);
      pile.bodies.forEach((b, i) => {
        const k = clamp(u * 1.8 - (i / pile.bodies.length) * 0.8, 0, 1);
        const from = vec.copy(anchor).add(b.p), to = new THREE.Vector3(BOAT.x + ((i % 5) - 2) * 0.22, BOAT.y + 0.35 + Math.floor(i / 25) * 0.18, BOAT.z + (Math.floor(i / 5) % 5 - 2) * 0.3);
        const p = from.clone().lerp(to, k); p.y += Math.sin(k * Math.PI) * 2.6;
        pool.add(b.kind, p, b.q);
      });
      if (w.got.a < KOS.NEED.a || w.got.p < KOS.NEED.p) cue('cue.topup', 3);
      if (sceneTime - bankAt > 2.8 && !agent()) act('paylas');
    } else if (S.screen === 'run') { pile.step(dt, anchor, { slide: w.slide > 0 && !w.air }); }
    if (S.screen !== 'bank') pile.draw(pool, anchor);
    drawItems(w, clock);
    if (w && w.wet && w.slide > 0) spray.burst(heroPos, 3, 2.6);
    else if (w && S.screen === 'run' && !w.air && Math.random() < 0.12) spray.burst(heroPos, 2, 1.2);

    // Kaz: ilk saniyede kadrajda, sonra geride; tökezleyince yetişir.
    if (S.screen === 'run') {
      const far = w.t < 2.6 ? 2.2 : w.stumbles ? 3.4 : 7.5;
      gooseGap += (far - gooseGap) * damp(w.t < 2.6 ? 3 : 0.5, dt);
      if (clock > honkAt) { SES.play('honk'); honkAt = clock + (gooseGap < 4 ? 1.7 : 4.2); }
    }
    const gs = S.screen === 'crash' ? s - 1.7 : S.screen === 'bank' ? s - 2.5 : s - gooseGap;
    const gx = S.screen === 'crash' ? x - 1.2 : clamp(x - 1.35, -2.6, 2.6);
    goose.root.visible = true;
    place(gs, gx, 0, goose.root.position);
    for (const o of gooseParts) o.castShadow = S.screen !== 'run';   // koşarken kaz arkada: gölgesi çizilmez
    goose.root.rotation.y = S.screen === 'crash' ? -0.9 : S.screen === 'title' ? -0.25 : 0;
    goose.update(dt * slow, { run: S.screen === 'run', eat: S.screen === 'crash' && sceneTime - crashAt > 1.4 ? 1 : 0 });
    friend.root.position.set(BOAT.x, BOAT.y + 0.08, BOAT.z - 1.2); friend.root.rotation.y = 2.4; friend.root.scale.setScalar(1);
    friend.update(dt, { mode: S.screen === 'bank' ? 'happy' : 'idle' });
    friendBoat.position.y = BOAT.y + Math.sin(clock * 1.5) * 0.03;

    // Kamera
    let wantPos, wantLook, fov = 58;
    const tall = clamp(pile.top(), 0, 2.4);
    if (S.screen === 'crash') {
      const u = clamp((sceneTime - crashAt) / 2, 0, 1), a = 0.15 + u * 0.85;
      // Geriden ve yandan: çarpılan engel samurun arkasında kalır.
      wantPos = heroPos.clone().add(new THREE.Vector3(Math.sin(a) * 2.0 + 1.0, 2.2, Math.cos(a) * 3.8 + 0.6));
      wantLook = heroPos.clone().add(new THREE.Vector3(0, 0.55, 0)); fov = 48;
    } else if (S.screen === 'bank') {
      wantPos = place(s - 3.6, -4.6, 3.7); wantLook = place(s + 3.6, 5.0, 0.7); fov = 60;
    } else if (S.screen === 'title') {
      wantPos = place(-5.2, 1.3, 2.35); wantLook = place(3, -0.5, 0.2); fov = 52;
    } else {
      fov = 58 + clamp((w.v - 9) * 3.2, -4, 12);
      wantPos = place(s - 4.7 - tall * 0.5, x * 0.55, 2.85 + tall * 0.55 + y * 0.3);
      wantLook = place(s + 6.5, x * 0.35, 0.95 + tall * 0.35 + y * 0.2);
    }
    if (camSnap) { camPos.copy(wantPos); camLook.copy(wantLook); camera.fov = fov; camSnap = false; }
    camPos.lerp(wantPos, damp(S.screen === 'run' ? 11 : 4, dt)); camLook.lerp(wantLook, damp(S.screen === 'run' ? 11 : 4, dt));
    camera.position.copy(camPos); camera.lookAt(camLook);
    camera.clearViewOffset(); camera.fov += (fov - camera.fov) * damp(5, dt); camera.updateProjectionMatrix();

    // Koşu yazıları
    if (S.screen === 'run') {
      const next = w.items.find((i) => !i.done && CUES[i.type] && i.s - w.s > 2 && i.s - w.s < 13 && !learned.has(i.type));
      if (w.s > KOS.FLAG - 14) cue('cue.bank', 99);
      else if (next) cue(CUES[next.type], 1.8);
      else if (w.t < 3) cue('cue.lane', 3);
      if (clock > cueUntil) $('cue').hidden = true;
      $('na').textContent = `${w.got.a}/24`; $('np').textContent = `${w.got.p}/36`;
    } else if (S.screen !== 'title' && S.screen !== 'bank') $('cue').hidden = true;
  } else if (S.screen === 'done') {
    share.root.visible = false; render(); closeUp(dt);
  } else if (S.lv) {
    share.root.visible = false; friendBoat.visible = false; hero.mouth.visible = true; hero.root.visible = true;
    render();
    if (stage.view.type === 'gates') gateScene(S, dt); else if (stage.view.type === 'quay') quayScene(S, dt); else stageScene(S, dt);
  } else {
    hero.root.visible = true; goose.root.visible = true;
    share.sync(R.fleet(S), S.n, S.ea, S.ep);
    share.draw(pool, dt, clock, () => SES.play('plop'));
    const out = (S.screen === 'result' && share.dealt() && S.result.ok) || (S.screen === 'share' && R.ended(S) && R.share(R.fleet(S), S.n).ok);
    const sad = (S.screen === 'result' && share.dealt() && !S.result.ok) || (S.screen === 'share' && R.ended(S) && !R.share(R.fleet(S), S.n).ok);
    // Tarçın arkadaşının yanında; Köpük kayıkları bekler; kaz artanı gözler.
    // Her tur dağıtılırken iki samur da kayıklara uzatır.
    const dealt = S.ea + S.ep;
    if (dealt > dealCount) throwAt = clock;
    dealCount = dealt;
    const hand = clock - throwAt < 0.55 && !out && !sad;
    const pose = { mode: out ? 'happy' : sad ? 'sad' : hand ? 'throw' : 'idle', u: clamp((clock - throwAt) / 0.5, 0, 1) };
    hero.root.position.copy(share.HERO); hero.root.rotation.y = -2.45; hero.root.scale.setScalar(share.SIZE);
    hero.update(dt, pose);
    friend.root.position.copy(share.FRIEND); friend.root.rotation.y = 2.45; friend.root.scale.setScalar(share.SIZE * 0.92);
    friend.update(dt, pose);
    goose.root.position.copy(share.GOOSE); goose.root.rotation.y = 1.9; goose.root.scale.setScalar(1.3);
    goose.update(dt, { run: false, eat: share.rolling() ? 1 : 0 });
    render();
    fitShare();
    if (S.screen === 'result' && share.dealt() && !frame.said) { frame.said = true; SES.play(S.result.ok ? 'good' : 'bad'); if (!S.result.ok) SES.play('honk'); }
    if (S.screen !== 'result') frame.said = false;
  }
  if (onPath) { hero.root.scale.setScalar(1); goose.root.scale.setScalar(1); render(); }
  if (!S.lv || stage.view.type !== 'quay') document.body.classList.remove('busy');
  ground();
  pool.end();
  spray.step(dt * slow);
  camera.updateMatrixWorld();
  labels(S);
  crateView(S);
  stage.spots(S, camera);
  prize.visible = S.screen === 'done';
  world.update(clock, onPath || (stage.view.type === 'gates' || stage.view.type === 'quay') && S.screen !== 'done' ? heroPos : vec.set(0, 0, -(KOS.END - 1)), S.screen === 'done' ? CLOSE_SUN : undefined);
  renderer.shadowMap.needsUpdate = true;
  renderer.info.autoReset = false; renderer.info.reset();
  if (!software) world.reflect(camera);
  renderer.render(scene, camera);
  relay(); save();
}

// ---------------------------------------------------------------- görev 2–5 sahneleri
function stageScene(S, dt) {
  const a = stage.actor(S, dt, clock);
  hero.root.position.copy(a.pos); hero.root.rotation.y = a.yaw; hero.root.scale.setScalar(a.scale);
  hero.update(dt, { mode: a.mode, speed: a.speed, phase: clock * 12 });
  friend.root.visible = true; friend.root.position.copy(stage.friendSpot()); friend.root.rotation.y = 2.5; friend.root.scale.setScalar(a.scale);
  friend.update(dt, { mode: a.mode === 'happy' ? 'happy' : 'idle' });
  goose.root.visible = false; // kaz kovalamacadadır; ölçme görevlerinde köşede yarım görünürdü
  // Levhalarda kamera daha dik bakar: sıralar parmakla seçilecek kadar ayrılır.
  const steep = stage.view.type === 'piers';
  fitShare(stage.corners(S), steep ? [0, 17, stage.Z0 + 9] : [0, 10.5, stage.Z0 + 14], [0, 0, stage.Z0 + 0.2]);
}
let v0 = 0;
/** Kırık rıhtım: Tarçın koşar, kaz şeridin yanında; karar anında her şey ağır çekim. */
function quayScene(S, dt) {
  const q = stage.run(S, dt, clock);
  if (!q) return;
  place(q.s, q.x, q.y, heroPos);
  hero.root.position.copy(heroPos); hero.root.scale.setScalar(1); hero.root.rotation.y = -Math.atan((curve(q.s + 2) - curve(q.s)) / 2);
  hero.update(dt * (q.slow ? 0.3 : 1), { mode: q.mode, speed: 10, phase: q.phase });
  hero.mouth.visible = true; friend.root.visible = false;
  goose.root.visible = true; goose.root.scale.setScalar(1.15);
  place(q.s - Math.max(q.caught ? 0.9 : 1.2, q.gap), q.x - 1.6, 0, goose.root.position); goose.root.rotation.y = q.caught ? -0.5 : 0;
  goose.update(dt * (q.slow ? 0.35 : 1), { run: !q.caught && q.mode === 'run', eat: q.caught ? 1 : 0 });
  if (clock > honkAt && !S.result) { SES.play('honk'); honkAt = clock + (q.slow ? 2.6 : 4.5); }
  const wantPos = place(q.camS - 6.4, q.x * 0.3, 4.3), wantLook = place(q.camS + 6.5, q.x * 0.2, 0.2);
  if (camSnap) { camPos.copy(wantPos); camLook.copy(wantLook); camSnap = false; }
  camPos.lerp(wantPos, damp(8, dt)); camLook.lerp(wantLook, damp(8, dt));
  camera.position.copy(camPos); camera.lookAt(camLook);
  const W = innerWidth, H = innerHeight, card = $('card').offsetHeight + 16;
  document.body.classList.remove('side');
  document.body.classList.toggle('busy', stage.busy());
  // Alçak ekranda sonuç paneli suya düşen Tarçın'ı örtmesin: sahne panel kadar yukarı kayar.
  const shift = S.screen === 'result' && H <= 700 && !stage.busy() ? $('panel').offsetHeight * 0.8 : -card * 0.34;
  v0 += (shift - v0) * damp(5, dt);
  camera.fov = 52; camera.setViewOffset(W, H, 0, v0, W, H); camera.updateProjectionMatrix();
}
/** Kovalamaca: Tarçın kapıda bekler (süre yok), kaz arkada kanat çırpar. */
function gateScene(S, dt) {
  const c = stage.chase(S, dt, clock);
  if (!c) return;
  place(c.s, c.x, 0, heroPos);
  phase += dt * (c.moving ? 10.5 : 0) * 1.35;
  hero.root.position.copy(heroPos); hero.root.scale.setScalar(1);
  hero.root.rotation.y = c.mode === 'happy' ? Math.PI * 0.9 : -Math.atan((curve(c.s + 2) - curve(c.s)) / 2);
  hero.update(dt, { mode: c.mode, speed: 10.5, phase, close: false });
  friend.root.visible = false;
  goose.root.visible = true; goose.root.scale.setScalar(1);
  gooseGap += (c.gap - gooseGap) * damp(2.2, dt);
  place(c.s - gooseGap, c.x - 1.35, 0, goose.root.position); goose.root.rotation.y = 0;
  goose.update(dt, { run: !c.caught, eat: c.caught ? 1 : 0 });
  if (clock > honkAt && !S.result) { SES.play('honk'); honkAt = clock + (S.wrongs ? 2.2 : 4.5); }
  const wantPos = place(c.s - 6.8, c.x * 0.25, 3.8), wantLook = place(c.s + 5, c.x * 0.2, 1.3);
  if (camSnap) { camPos.copy(wantPos); camLook.copy(wantLook); camSnap = false; }
  camPos.lerp(wantPos, damp(7, dt)); camLook.lerp(wantLook, damp(7, dt));
  camera.position.copy(camPos); camera.lookAt(camLook);
  // Soru kartı üstte: kapılar onun altında kalsın.
  const W = innerWidth, H = innerHeight, card = $('card').offsetHeight + 16;
  document.body.classList.remove('side');
  // Sonuç panelinde Tarçın panelin üstünde kalsın.
  const shift = S.screen === 'result' && H <= 700 ? $('panel').offsetHeight * 0.75 : -card * 0.4;
  camera.fov = 50; camera.setViewOffset(W, H, 0, shift, W, H); camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------- kabuk
function relay() { const ev = K.S.events || []; for (const e of ev) bridge.emit(e.type, e.payload); ev.length = 0; }
function save(force) {
  if (!bridge.embedded || !restored) return;
  const S = K.S, sig = [S.lv, S.stage, S.val, S.part, S.put.join(','), S.fork, S.wrongs, S.screen, S.q, S.n, S.ea, S.ep, S.spoiled, S.streak, S.tries, S.done, S.crashes, S.hint, S.finished].join('|');
  if (sig === saved && !force) return;
  saved = sig; bridge.emit('save', { snapshot: K.api.snapshot() });
}
bridge.on('init', (p) => {
  SES.set(!!p.muted); muteFace();
  nickname = String(p.profile?.nickname || '').slice(0, 24);
  const saved = p.savedSnapshot && R.migrate(p.savedSnapshot); // kayıt alan alan doğrulanır; yarım koşu baştan başlar
  if (saved) K.api.restore(saved);
  restored = true; barKey = '';
});
bridge.on('set_muted', (p) => { SES.set(p.muted); muteFace(); });
bridge.on('pause', () => { paused = true; SES.pause(); save(true); });
bridge.on('resume', () => { paused = false; SES.resume(); frame.last = performance.now(); });
K.api.structureWitness = () => R.structureWitness();
const agentApi = { ...K.api, step: (id) => { driven = Infinity; if (K.S.lv) stage.choose(K.S, id); const r = K.api.step(id); if (id === 'bolustur' && r) dealEnd = sceneTime + share.send(K.S.result); else if (id === 'elma' || id === 'erik') after(id); barKey = ''; return r; } };
K.api.reset(Number(params.get('seed')) || 1);
// Ölçüm ve deneme yardımcıları (oyuncuya görünmez).
window.__OLCUM__ = {
  frames: () => meter.slice(-300), info: () => ({ triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, software }),
  heavy: () => { const out = []; scene.traverseVisible((o) => { if (!o.isMesh) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3; out.push([Math.round(n * (o.isInstancedMesh ? o.count : 1)), `${o.name || o.parent?.name || ''}:${o.material.name || o.geometry.type}${o.userData.shell ? ':tuy' : ''}`]); }); const sum = new Map(); for (const [n, k] of out) { const v = sum.get(k) || [0, 0]; sum.set(k, [v[0] + n, v[1] + 1]); } return { meshes: out.length, top: [...sum].sort((a, b) => b[1][0] - a[1][0]).slice(0, 14) }; },
  state: () => K.S, act, rules: R, pile, share, gfx: { renderer, scene, camera, world },
};
await document.fonts.load('700 30px Atkinson', 'ığşİ').catch(() => {});
KOS.COURSE.forEach((c, id) => { if (BUILD[c.type]) obstacle({ ...c, id }).visible = true; });
await renderer.compileAsync(scene, camera).catch(() => {});
for (const o of built.values()) o.visible = false;
progress(92);
tickFrame(0.016);
progress(100);
requestAnimationFrame(frame);
$('loading').hidden = true;
// Doğrulayıcı arayüzü ancak ilk ekran çizildikten sonra açılır.
window.__GA__ = agentApi;
// Sınama: ekrandaki sayılar kuralların yargıladığı sayılarla aynı olmalı.
window.__SHOWN = () => stage.shown(K.S);
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
