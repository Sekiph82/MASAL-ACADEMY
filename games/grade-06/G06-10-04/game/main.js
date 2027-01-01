// Takım Menajeri (G06-10-04) — görünüm ve girdi. Kurallar rules.js'te, saha saha.js'te.
import * as ERA from './era-graphics.js';

(async () => {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, SAHA = window.SAHA, SES = window.SES;
  const K = window.GAKernel(R);
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settings = ERA.profile(params.get('kalite') || 'HIGH', { reducedMotion: reduced });
  const $ = (id) => document.getElementById(id);
  const glCanvas = $('gl'), over = $('over'), g = over.getContext('2d');
  const D = window.CIZIM.make(glCanvas);
  const { L, W: PW, GOAL, BAR } = SAHA;

  // ------------------------------------------------------------------ yükleme ekranı ve resimler
  const NAMES = ['kid_a', 'kid_b', 'kid_c', 'kid_d', 'act_a', 'act_b', 'act_c', 'act_d', 'gk_a', 'gk_c', 'sky', 'title', 'far', 'cafe', 'street_l', 'street_r', 'grass',
    'tree-a', 'tree-b', 'tree-c', 'tree-d', 'cypress', 'willow', 'fig', 'pole', 'wall', 'fountain', 'tallgrass', 'fans', 'hedge', 'bench', 'rug', 'car', 'bags', 'branch', 'cone', 'puddle', 'glass', 'stone', 'bottle', 'rake', 'bike', 'goal', 'sandbag'];
  const loading = $('loading'), bar = $('loadbar'), lmute = $('lmute');
  const muteLabel = () => { lmute.innerHTML = hudSvg(SES.muted ? 'soundOff' : 'soundOn'); lmute.setAttribute('aria-label', t(SES.muted ? 'ui.soundOff' : 'ui.soundOn')); lmute.setAttribute('aria-pressed', String(SES.muted)); };
  const HUD_ICON = {
    soundOn: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#17233f"/><path d="M26 12q6 7 0 14M30 7q11 12 0 24" stroke="#17233f" stroke-width="3" fill="none" stroke-linecap="round"/>',
    soundOff: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#17233f"/><path d="M25 13l11 12M36 13L25 25" stroke="#e2582f" stroke-width="4" stroke-linecap="round"/>',
    slow: '<path d="M7 26q1-15 14-15t13 15z" fill="#17948f" stroke="#17233f" stroke-width="2.5"/><circle cx="35" cy="21" r="4" fill="#17233f"/><path d="M11 27v6M28 27v6" stroke="#17233f" stroke-width="5" stroke-linecap="round"/>',
    menu: '<path d="M7 10h24M7 19h24M7 28h24" stroke="#17233f" stroke-width="4.5" stroke-linecap="round"/>',
    pause: '<path d="M13 8v22M25 8v22" stroke="#17233f" stroke-width="6" stroke-linecap="round"/>',
    play: '<path d="M11 7l22 12-22 12z" fill="#17233f"/>',
    view: '<rect x="4" y="11" width="32" height="22" rx="4" fill="#17233f"/><path d="M13 11l3-5h9l3 5z" fill="#17233f"/><circle cx="20" cy="22" r="7" fill="#fbf3df"/><circle cx="20" cy="22" r="3.5" fill="#17948f"/>',
  };
  function hudSvg(n) { return `<svg viewBox="0 0 40 38" width="34" height="32" aria-hidden="true">${HUD_ICON[n]}</svg>`; }
  lmute.addEventListener('click', (e) => { e.stopPropagation(); SES.set(!SES.muted); muteLabel(); });
  muteLabel();
  const IMG = {};
  let loaded = 0;
  await Promise.all(NAMES.map(async (n) => {
    const im = new Image(); im.src = `assets/img/${n}.webp`; await im.decode(); IMG[n] = im;
    loaded += 1; bar.style.width = `${Math.round((loaded / (NAMES.length + 1)) * 100)}%`; bar.parentElement.setAttribute('aria-valuenow', String(Math.round((loaded / NAMES.length) * 100)));
  }));
  await document.fonts.load('800 30px "Atkinson Hyperlegible Next"', 'ığşİŞĞ0').catch(() => {});
  await document.fonts.load('24px "TM El"', 'ığşİŞĞ0').catch(() => {});

  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const tex = {};
  for (const n of NAMES) if (!/^(kid|act|gk)_/.test(n)) tex[n] = D.texture(IMG[n], { repeat: n === 'grass' });
  tex.lines = D.texture(canvas(1024, 1024, (c) => {
    const sx = 1024 / (2 * L + 2), sz = 1024 / (2 * PW + 2), X = (x) => (x + L + 1) * sx, Z = (z) => (z + PW + 1) * sz;
    c.strokeStyle = '#fff'; c.lineWidth = 0.14 * sx;
    c.strokeRect(X(-L), Z(-PW), 2 * L * sx, 2 * PW * sz);
    c.beginPath(); c.moveTo(X(0), Z(-PW)); c.lineTo(X(0), Z(PW)); c.stroke();
    c.beginPath(); c.ellipse(X(0), Z(0), 3.5 * sx, 3.5 * sz, 0, 0, 7); c.stroke();
    for (const s of [-1, 1]) {
      c.strokeRect(X(s < 0 ? -L : L - 5), Z(-5.5), 5 * sx, 11 * sz);
      c.beginPath(); c.ellipse(X(s * (L - 5)), Z(0), 2.6 * sx, 2.6 * sz, 0, s < 0 ? -Math.PI / 2 : Math.PI / 2, s < 0 ? Math.PI / 2 : Math.PI * 1.5); c.stroke();
    }
  }));
  // Ağaç gölgesi lekeleri: döşenebilir, yumuşak.
  let shadePix = null;
  const shadeCanvas = canvas(512, 512, (c) => {
    const noise = ERA.noiseField(512, 29, 5);
    c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512);
    let s = 4211;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // Büyük lekelerin içine yaprak yaprak gölge; aralarından ışık sızar. Kenarlarda sarılarak döşenir.
    for (let i = 0; i < 5200; i++) {
      const x = rnd() * 512, y = rnd() * 512;
      if (noise[Math.floor(y) * 512 + Math.floor(x)] < 0.54) continue;
      const rx = 4 + rnd() * 10, a = rnd() * 3.14;
      c.fillStyle = `rgba(255,0,0,${0.5 + rnd() * 0.45})`;
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { if (Math.abs(x + dx - 256) > 270 || Math.abs(y + dy - 256) > 270) continue; c.beginPath(); c.ellipse(x + dx, y + dy, rx, rx * 0.55, a, 0, 7); c.fill(); }
    }
    shadePix = c.getImageData(0, 0, 512, 512).data;
  });
  tex.shade = D.texture(shadeCanvas, { repeat: true });
  /** Zemindeki gölgenin (x,z) noktasındaki koyuluğu; shader ile aynı örnekleme. */
  function shadeAt(x, z, time) {
    const u = x * 0.019 + time * 0.0021, v = z * 0.029 + time * 0.0008;
    const px = Math.floor((u - Math.floor(u)) * 512), py = Math.floor((v - Math.floor(v)) * 512);
    let sum = 0;
    for (let i = -6; i <= 6; i += 6) for (let j = -6; j <= 6; j += 6) sum += shadePix[(((py + j + 512) % 512) * 512 + ((px + i + 512) % 512)) * 4];
    return sum / (9 * 255);
  }
  const dot = (size, stops) => D.texture(canvas(size, size, (c) => { const r = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); for (const [k, col] of stops) r.addColorStop(k, col); c.fillStyle = r; c.fillRect(0, 0, size, size); }));
  tex.halfUs = D.texture(canvas(4, 4, (c) => { c.fillStyle = '#19d3c8'; c.fillRect(0, 0, 4, 4); }));
  tex.halfThem = D.texture(canvas(4, 4, (c) => { c.fillStyle = '#ff7a2e'; c.fillRect(0, 0, 4, 4); }));
  tex.shadow = dot(64, [[0, 'rgba(10,25,20,.6)'], [0.55, 'rgba(10,25,20,.45)'], [1, 'rgba(10,25,20,0)']]);
  const ring = (col) => D.texture(canvas(256, 256, (c) => { c.strokeStyle = col; c.lineWidth = 17; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.stroke(); c.lineWidth = 6; c.globalAlpha = 0.7; c.beginPath(); c.arc(128, 128, 76, 0, 7); c.stroke(); }));
  tex.ringGold = ring('#ffd326'); tex.ringWhite = ring('#ffffff'); tex.ringTeal = ring('#7dffe8');
  tex.white = D.texture(canvas(4, 4, (c) => { c.fillStyle = '#f7f7ef'; c.fillRect(0, 0, 4, 4); }));
  tex.net = D.texture(canvas(256, 256, (c) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; for (let i = 0; i <= 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }));
  tex.ball = D.texture(canvas(128, 128, (c) => {
    c.fillStyle = '#fbfbf6'; c.strokeStyle = '#1c2434'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = '#1c2434';
    const penta = (x, y, r, a) => { c.beginPath(); for (let i = 0; i < 5; i++) { const q = a + i * Math.PI * 0.4; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * r, y + Math.sin(q) * r); } c.fill(); };
    penta(64, 64, 22, -Math.PI / 2);
    for (let i = 0; i < 5; i++) { const q = -Math.PI / 2 + i * Math.PI * 0.4; penta(64 + Math.cos(q) * 56, 64 + Math.sin(q) * 56, 18, q + Math.PI); c.lineWidth = 3; c.beginPath(); c.moveTo(64 + Math.cos(q) * 22, 64 + Math.sin(q) * 22); c.lineTo(64 + Math.cos(q) * 42, 64 + Math.sin(q) * 42); c.stroke(); }
    const sh = c.createRadialGradient(46, 40, 10, 64, 64, 66); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(20,40,60,.45)'); c.fillStyle = sh; c.fillRect(0, 0, 128, 128);
    c.restore();
  }));
  // Çim tutamları: düz zemine derinlik verir (kendi çizimimiz).
  tex.tuft = [0, 1, 2].map((k) => D.texture(canvas(128, 80, (c) => {
    let s = 11 + k * 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 46; i++) {
      const x = 24 + rnd() * 80, h = 18 + rnd() * 54, lean = (rnd() - 0.5) * 34;
      c.fillStyle = ['#2f6b1c', '#4d9220', '#77ae2a', '#a7c437'][Math.floor(rnd() * (i > 30 ? 4 : 3))];
      c.beginPath(); c.moveTo(x - 3.5, 80); c.quadraticCurveTo(x, 80 - h * 0.6, x + lean, 80 - h); c.quadraticCurveTo(x + 2, 80 - h * 0.5, x + 3.5, 80); c.fill();
    }
    if (k === 2) for (let i = 0; i < 4; i++) { const x = 34 + rnd() * 60, y = 30 + rnd() * 30; c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); c.fillStyle = '#ffd326'; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); }
  })));
  // genişlik metre; yükseklik boyalı resmin oranından (yerde yatanlarda derinlik)
  const ITEM = Object.fromEntries(Object.entries({ bags: 1.5, puddle: 2.6, glass: 1.7, cone: 0.75, bench: 1.9, goal: 2.2, bike: 2, stone: 1.3, rug: 2.1, bottle: 0.34, rake: 1.6 })
    .map(([k, w]) => [k, { tex: k, w, get h() { return (w * tex[k].h) / tex[k].w; }, flat: k === 'puddle' || k === 'rake' }])); // kırık şişe yatarken boyandı; ikinci kez ezilmesin diye kart
  tex.wire = D.texture(canvas(4, 4, (c) => { c.fillStyle = '#2b2a33'; c.fillRect(0, 0, 4, 4); }));
  tex.cloud = D.texture(canvas(512, 256, (c) => {
    // kendi bulutumuz: üst üste yumuşak yuvarlaklar, altı hafif gölgeli
    let k = 977;
    const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) {
      const x = 70 + rnd() * 372, spread = 1 - Math.abs(x - 256) / 230, y = 190 - rnd() * 130 * spread, rad = 22 + rnd() * 46 * spread;
      const gr = c.createRadialGradient(x - rad * 0.2, y - rad * 0.3, rad * 0.2, x, y, rad);
      gr.addColorStop(0, 'rgba(255,252,240,.85)'); gr.addColorStop(0.7, 'rgba(255,231,205,.55)'); gr.addColorStop(1, 'rgba(255,225,200,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
    }
  }));

  // Forma rengi: resimlerdeki turkuaz tişört yüklenirken takım rengine çevrilir.
  const KITS = { teal: null, brick: [1.55, 0.45, 0.24], gold: [1.62, 1.22, 0.16], plum: [1.0, 0.55, 1.35] };
  const atlases = {};
  function atlas(kid, kit, sheet = 'kid') {
    const key = `${sheet}-${kid}-${kit}`;
    if (atlases[key]) return atlases[key];
    const src = IMG[`${sheet}_${'abcd'[kid]}`];
    const c = canvas(1024, 1024, (x) => {
      x.drawImage(src, 0, 0);
      const mix = KITS[kit];
      if (!mix) return;
      const im = x.getImageData(0, 0, 1024, 1024), d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], gr = d[i + 1], b = d[i + 2];
        if (gr > r * 1.35 && b > r * 1.35 && Math.abs(gr - b) < 0.3 * gr && gr > 45) {
          const v = Math.max(gr, b);
          d[i] = Math.min(255, v * mix[0]); d[i + 1] = Math.min(255, v * mix[1]); d[i + 2] = Math.min(255, v * mix[2]);
        }
      }
      x.putImageData(im, 0, 0);
    });
    return (atlases[key] = D.texture(c));
  }
  const kitOf = (p) => (p.keeper ? (p.team === 0 ? 'gold' : 'plum') : p.team === 0 ? 'teal' : 'brick');

  // ------------------------------------------------------------------ tercihler: ışık ve kamera (yalnız görünüm)
  const LIGHTS = {
    gunduz: { lit: [1, 1, 1], sky: [0, 0, 0, 0], clouds: 1 },
    aksam: { lit: [1.08, 0.85, 0.7], sky: [0.96, 0.52, 0.32, 0.38], clouds: 0.9 },
    gece: { lit: [0.46, 0.55, 0.86], sky: [0.05, 0.09, 0.24, 0.82], clouds: 0.3 },
  };
  const VIEWS = { yan: { camH: 3.9, camZ: 15.5 }, genis: { camH: 6.6, camZ: 23 } };
  const prefs = { light: 'gunduz', view: 'yan' };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem('masal-tm-pref') || '{}')); } catch { /* bozuksa varsayılan */ }
  if (!LIGHTS[prefs.light]) prefs.light = 'gunduz';
  if (!VIEWS[prefs.view]) prefs.view = 'yan';
  const savePrefs = () => { try { localStorage.setItem('masal-tm-pref', JSON.stringify(prefs)); } catch { /* depo yok */ } };

  // ------------------------------------------------------------------ boyut ve kamera
  let VW = 1, VH = 1, dpr = 1;
  const cam = { cx: 0, camH: 4.5, camZ: 18.5, f: 1300, yh: 200 };
  function frame() {
    cam.camH = VIEWS[prefs.view].camH;
    cam.f = (VH * 1.6 + VW * 0.95) / 2;
    // Saha ortasındaki top ekranın üçte ikisinde durur; ufuk üstte kalır.
    cam.yh = VH * (prefs.view === 'yan' ? 0.665 : 0.64) - (cam.camH * cam.f) / VIEWS[prefs.view].camZ;
  }
  function resize() {
    VW = innerWidth; VH = innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, settings.pixelRatio);
    glCanvas.width = Math.round(VW * dpr); glCanvas.height = Math.round(VH * dpr);
    ERA.configureCanvas2D(over, g, VW, VH, { quality: settings.name });
    frame();
  }

  // ------------------------------------------------------------------ durum
  let nickname = '', paused = false, slow = false, lastAction = null, resultAt = 0, clockT = 0, saved = '';
  const anim = new Map(); // oyuncu → {phase}
  let trails = [], rings = [], ballSpin = 0, goldPlayed = false, shown = null;
  const held = {}, pulse = {}, stick = { x: 0, z: 0, id: null }, keys = new Set();

  // ------------------------------------------------------------------ girdi
  const stickEl = $('stick'), buttonsEl = $('buttons');
  stickEl.innerHTML = `<span class="knob" aria-hidden="true"></span>`;
  const knob = stickEl.firstChild;
  const DIRS = [['git-yukari', '▲', 'ui.up'], ['git-sol', '◀', 'ui.left'], ['bekle', '', 'ui.stay'], ['git-sag', '▶', 'ui.right'], ['git-asagi', '▼', 'ui.down']];
  for (const [id, mark, label] of DIRS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.gaAction = id; b.setAttribute('aria-label', t(label));
    if (id === 'bekle') b.append(knob); else b.textContent = mark;
    stickEl.append(b);
  }
  function steer(e) {
    const r = stickEl.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width * 0.32), z = (e.clientY - r.top - r.height / 2) / (r.height * 0.32);
    const l = Math.hypot(x, z);
    if (l < 0.3) { x = 0; z = 0; } else if (l > 1) { x /= l; z /= l; }
    stick.x = x; stick.z = z;
    knob.style.transform = `translate(${x * 52}px, ${z * 52}px)`;
  }
  const centre = () => { stick.id = null; stick.x = 0; stick.z = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerdown', (e) => { if (FAST) return; e.preventDefault(); SES.unlock(); stick.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); steer(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) steer(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stickEl.addEventListener(n, (e) => { if (e.pointerId === stick.id) centre(); });

  const ICON = {
    sut: '<circle cx="26" cy="22" r="9" fill="#17233f"/><path d="M3 12h11M2 22h11M5 32h11" stroke="#e2582f" stroke-width="3.5" stroke-linecap="round"/>',
    pas: '<circle cx="9" cy="28" r="6" fill="#17233f"/><path d="M15 24Q24 14 32 15" stroke="#17948f" stroke-width="4" fill="none"/><path d="M28 8l9 7-10 6z" fill="#17948f"/>',
    ara: '<circle cx="8" cy="32" r="5" fill="#17233f"/><path d="M13 28L32 9" stroke="#17948f" stroke-width="4" stroke-dasharray="6 4"/><path d="M23 5h13v13z" fill="#17948f"/>',
    havadan: '<circle cx="7" cy="31" r="5" fill="#17233f"/><path d="M9 25Q20 0 33 24" stroke="#e2582f" stroke-width="4" fill="none"/><path d="M26 20l7 12 4-13z" fill="#e2582f"/>',
    hiz: '<path d="M22 2L8 22h9l-4 15 17-22h-9z" fill="#ffb300" stroke="#17233f" stroke-width="2"/>',
    press: '<circle cx="28" cy="20" r="7" fill="#17233f"/><path d="M4 8l11 12L4 32M13 8l11 12-11 12" stroke="#e2582f" stroke-width="4" fill="none"/>',
    slide: '<path d="M6 10l10 12 18 6" stroke="#17233f" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="8" cy="8" r="5" fill="#17233f"/><path d="M3 34h30" stroke="#17948f" stroke-width="4"/>',
    switch: '<path d="M8 14a13 13 0 0 1 22-2M30 24a13 13 0 0 1-22 2" stroke="#17233f" stroke-width="4" fill="none"/><path d="M33 4v11H22zM5 34V23h11z" fill="#17233f"/>',
    poke: '<path d="M6 6l8 16 14 6" stroke="#17233f" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="32" cy="31" r="5" fill="#e2582f"/>',
    stop: '<rect x="8" y="6" width="8" height="26" rx="3" fill="#17233f"/><rect x="22" y="6" width="8" height="26" rx="3" fill="#17233f"/>',
  };
  const svg = (n) => `<svg viewBox="0 0 38 38" aria-hidden="true">${ICON[n]}</svg>`;
  const BUTTONS = ['ara', 'havadan', 'hiz', 'pas', 'sut'];
  const TASK_BTN = { pass: 'pas', through: 'ara', lob: 'havadan', shoot: 'sut', press: 'press', switch: 'switch', slide: 'slide', ask: 'pas', drive: 'hiz', stop: 'stop', throwin: 'havadan', cornerkick: 'ara', goalkick: 'sut' };
  const LABEL = { sut: 'ui.shoot', pas: 'ui.pass', ara: 'ui.throughShort', havadan: 'ui.lobShort', hiz: 'ui.burst' };
  const ATTACK = { sut: ['sut', 'ui.shoot'], pas: ['pas', 'ui.pass'], ara: ['ara', 'ui.through'], havadan: ['havadan', 'ui.lob'], hiz: ['hiz', 'ui.burst'] };
  const DEFEND = { sut: ['poke', 'ui.poke'], pas: ['press', 'ui.press'], ara: ['slide', 'ui.slide'], havadan: ['switch', 'ui.switch'], hiz: ['hiz', 'ui.burst'] };
  const down = (id, on) => {
    if (on) { held[id] = true; pulse[id] = true; } else held[id] = false;
    buttonsEl.querySelector(`[data-b="${id}"]`)?.classList.toggle('down', on);
  };
  for (const id of BUTTONS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.b = id; b.dataset.gaAction = id;
    b.addEventListener('pointerdown', (e) => { if (FAST) return; e.preventDefault(); SES.unlock(); b.setPointerCapture(e.pointerId); down(id, true); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { if (held[id]) down(id, false); });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    buttonsEl.append(b);
  }
  const KEY = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyS: 'pas', KeyW: 'ara', KeyA: 'havadan', KeyD: 'sut', Space: 'hiz' };
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape') { act('geri'); return; }
    const k = KEY[e.code];
    if (!k || FAST || !inPlay()) return;
    e.preventDefault(); SES.unlock();
    if (e.repeat) return;
    keys.add(k); if (k.length > 1) down(k, true);
  });
  addEventListener('keyup', (e) => { const k = KEY[e.code]; if (!k) return; keys.delete(k); if (k.length > 1 && held[k]) down(k, false); });
  addEventListener('blur', () => { keys.clear(); for (const id of BUTTONS) down(id, false); centre(); });
  function readInput() {
    const input = { x: stick.x + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), z: stick.z + (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0) };
    for (const id of BUTTONS) if (!buttonsEl.querySelector(`[data-b="${id}"]`).hidden && (held[id] || pulse[id])) input[id] = true;
    return input;
  }

  const inPlay = () => { const S = K.S; return S.screen === 'match' ? S.w.mode !== 'son' : S.screen === 'drill' && !S.w.drill.result; };
  function act(id) { if (K.api.legalActions().some((a) => a.id === id)) K.api.step(id); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    SES.unlock();
    if (b.dataset.gaUi === 'restart') { K.api.reset(K.S.seedNo + 1); return; }
    if (b.id === 'mute') { SES.set(!SES.muted); SES.unlock(); renderHud(); return; }
    if (b.dataset.gaUi === 'pause') { paused = !paused; shown = null; return; }
    if (b.dataset.levels) { showLevels = b.dataset.levels === '1'; SES.play('click'); shown = null; return; }
    if (b.dataset.ui === 'slow') { slow = !slow; renderHud(); return; }
    if (b.dataset.ui === 'view') { prefs.view = prefs.view === 'yan' ? 'genis' : 'yan'; savePrefs(); frame(); return; }
    if (b.dataset.light) { prefs.light = b.dataset.light; savePrefs(); shown = null; return; }
    const id = b.dataset.gaAction;
    if (!id) return;
    // Oyun düğmeleri canlı oyunda basılı tutularak çalışır; tıklama yalnız doğrulayıcıda (fast) adım atar.
    if (!FAST && (stickEl.contains(b) || buttonsEl.contains(b))) return;
    SES.play('click'); act(id);
  });

  // ------------------------------------------------------------------ DOM ekranları
  const el = (tag, cls, text, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; parent?.append(n); return n; };
  const actionButton = (parent, id, label, cls = '') => { const b = el('button', cls, label, parent); b.type = 'button'; b.dataset.gaAction = id; return b; };
  const hud = $('hud'), screenEl = $('screen'), card = $('card'), goalEl = $('goal'), fbEl = $('feedback'), cardActions = $('cardActions'), toastEl = $('toast');
  let showLevels = false;
  let scoreEl = null, clockEl = null, breakEl = null, toastUntil = 0;
  /** Yalnız simgeli küçük düğme; adı ekran okuyucu için aria-label'da. */
  function iconButton(parent, icon, label, cls = '') {
    const b = el('button', `chip icon ${cls}`, null, parent); b.type = 'button'; b.innerHTML = hudSvg(icon); b.setAttribute('aria-label', label); b.title = label;
    return b;
  }
  // Ses düğmesi bir kez kurulur: ekran yenilenirken aynı düğme kalır.
  const muteBtn = document.createElement('button');
  muteBtn.type = 'button'; muteBtn.id = 'mute'; muteBtn.className = 'chip icon';

  function toast(text, big = false, ms = 1800) {
    toastEl.textContent = text;
    toastEl.className = `show${big ? ' big' : ''}`; toastUntil = performance.now() + ms;
  }

  function renderHud() {
    const S = K.S;
    hud.replaceChildren(); scoreEl = clockEl = breakEl = null;
    if (S.screen === 'match') {
      scoreEl = el('div', 'score', null, hud); scoreEl.innerHTML = `<b>${S.w.score[0]}</b><b>${S.w.score[1]}</b>`;
      if (!S.w.practice) clockEl = el('div', 'chip clock', '', hud);
      if (S.w.practice) el('div', 'chip', t('ui.practice'), hud);
      breakEl = el('div', 'chip break', '', hud);
      if (S.done[S.li] && S.li + 1 < R.LEVELS.length && S.w.mode !== 'son') { const b = el('button', 'chip onward', t('ui.nextShort'), hud); b.type = 'button'; b.dataset.gaAction = 'sonraki'; }
    }
    el('div', 'spacer', null, hud);
    if (S.screen === 'drill') { const b = iconButton(hud, 'slow', t('ui.slow'), 'slow'); b.dataset.ui = 'slow'; b.setAttribute('aria-pressed', String(slow)); b.classList.toggle('hint', S.fails >= 2 && !slow); }
    if (S.screen === 'match') { const b = iconButton(hud, 'view', t('ui.view')); b.dataset.ui = 'view'; }
    if (S.screen === 'match' && S.w.mode !== 'son') { const b = iconButton(hud, paused ? 'play' : 'pause', t(paused ? 'ui.resume' : 'ui.pause')); b.dataset.gaUi = 'pause'; }
    if (S.screen === 'drill' || S.screen === 'match') { const b = iconButton(hud, 'menu', t('ui.menu')); b.dataset.gaAction = 'geri'; }
    muteBtn.innerHTML = hudSvg(SES.muted ? 'soundOff' : 'soundOn'); muteBtn.setAttribute('aria-label', t(SES.muted ? 'ui.soundOff' : 'ui.soundOn')); muteBtn.setAttribute('aria-pressed', String(SES.muted));
    hud.append(muteBtn);
  }

  function render() {
    const S = K.S;
    renderHud();
    screenEl.replaceChildren(); cardActions.replaceChildren();
    card.hidden = true; card.className = '';
    goalEl.textContent = ''; fbEl.textContent = '';
    delete goalEl.dataset.gaPrompt;
    const playing = inPlay() && !paused;
    stickEl.hidden = !playing; buttonsEl.hidden = !playing;
    if (!playing) { centre(); for (const id of BUTTONS) { held[id] = false; pulse[id] = false; } }

    if (S.finished) {
      showCard('wide', t('ui.finished'), nickname ? t('ui.bye', { name: nickname }) : t('ui.byePlain'));
      const b = el('button', '', t('ui.again'), cardActions); b.type = 'button'; b.dataset.gaUi = 'restart';
    } else if (S.screen === 'menu') {
      const brand = el('div', 'brand', null, screenEl);
      actionButton(brand, 'bekle', null, 'logo').append(el('h1', '', t('title')));
      el('p', '', `${nickname ? t('ui.hello', { name: nickname }) : t('ui.helloPlain')} ${t('ui.sub')}`, brand).dataset.gaGoal = '';
      const bar = el('div', 'bar', null, screenEl), items = el('div', 'items', null, bar);
      const next = S.done.indexOf(false);
      if (S.free > 0) actionButton(items, 'hizli', t('ui.quick'), 'item');
      else { const b = el('button', 'item lock', t(S.done.some(Boolean) ? 'ui.quickDone' : 'ui.quickLocked'), items); b.type = 'button'; b.disabled = true; }
      const at = next < 0 ? 1 : next + 1;
      const one = actionButton(items, `level-${at}`, t('ui.play', { n: at, name: t(`lv.${at}.name`) }), 'item main');
      if (at === 1) { el('span', 'tag', t('ui.startHere'), one); one.dataset.gaPrompt = 'level-1'; }
      const all = el('button', 'item', t('ui.levels'), items); all.type = 'button'; all.dataset.levels = '1';
      if (S.done.every(Boolean)) actionButton(items, 'bitir', t('ui.finish'), 'item');
      if (showLevels) {
        const sheet = el('div', 'levels', null, screenEl);
        el('h2', '', t('ui.levels'), sheet);
        const grid = el('div', 'grid', null, sheet);
        R.LEVELS.forEach((lv, i) => {
          const b = S.open[i] ? actionButton(grid, `level-${lv.no}`, null, S.done[i] ? 'done' : '') : el('button', 'lock', null, grid);
          if (!S.open[i]) b.disabled = true;
          el('b', '', String(lv.no), b); el('small', '', t(`lv.${lv.no}.name`), b);
        });
        const close = el('button', 'close', t('ui.back'), sheet); close.type = 'button'; close.dataset.levels = '0';
      }
      el('p', 'note', t('ui.menuNote'), bar);
    } else if (S.screen === 'zorluk') {
      const sheet = el('div', 'sheet', null, screenEl);
      el('h2', '', t('ui.chooseTitle'), sheet);
      el('p', '', t('ui.choose'), sheet);
      for (const [id, name, note] of [['mac-kolay', 'ui.easy', 'ui.easyNote'], ['mac-orta', 'ui.mid', 'ui.midNote'], ['mac-zor', 'ui.hard', 'ui.hardNote']]) {
        const b = actionButton(sheet, id, null, id === 'mac-orta' ? 'main' : '');
        el('b', '', t(name), b); el('small', '', t(note), b);
      }
      const row = (label) => { const n = el('div', 'row', null, sheet); el('span', '', t(label), n); return n; };
      const sizes = row('ui.size');
      for (const n of [2, 3, 4]) actionButton(sizes, `boy-${n}`, `${n}'ye ${n}`.replace("3'ye", "3'e").replace("4'ye", "4'e"), S.size === n ? 'main' : '');
      const lights = row('ui.light');
      for (const k of Object.keys(LIGHTS)) { const b = el('button', prefs.light === k ? 'main' : '', t(`ui.light.${k}`), lights); b.type = 'button'; b.dataset.light = k; b.setAttribute('aria-pressed', String(prefs.light === k)); }
      const foot = el('div', 'row', null, sheet);
      actionButton(foot, 'serbest', t('ui.practice'));
      actionButton(foot, 'geri', t('ui.back'));
    } else if (S.screen === 'done') {
      const lv = R.level(S);
      showCard('wide ok', t('ui.doneTitle', { n: lv.no }), t('ui.doneText'));
      card.querySelector('.pips')?.remove();
      actionButton(cardActions, 'hizli', t('ui.toMatch'));
      if (S.li + 1 < R.LEVELS.length) actionButton(cardActions, 'sonraki', t('ui.nextDrill'));
      actionButton(cardActions, 'geri', t('ui.menu'), 'plain');
    } else if (S.screen === 'drill' && S.w.drill.id === 'g') {
      renderTask(S);
    } else if (S.screen === 'drill') {
      const lv = R.level(S), Dr = S.w.drill;
      if (Dr.result) {
        if (FAST || performance.now() >= resultAt) {
          if (Dr.result === 'ok') showCard('ok', t(`drill.${lv.drill}.ok`), t(`drill.${lv.drill}.ok.tip`), lv.no);
          else showCard('fail', t('drill.fail'), t(`why.${Dr.code}`), lv.no);
          actionButton(cardActions, 'devam', t(Dr.result === 'ok' ? 'ui.next' : 'ui.retry'));
        }
      } else {
        const key = drillKey(S);
        showCard('', t(key), S.round > 1 && R.help(S) === 0 && !key.endsWith('burst') ? '' : t(`${key}.tip`), lv.no);
        if (S.fails >= 2 && !slow) fbEl.textContent = `${fbEl.textContent} ${t('ui.slowOffer')}`.trim();
        goalEl.dataset.gaPrompt = 'move';
      }
    } else if (S.screen === 'match' && S.w.mode === 'son') {
      const [a, b] = S.w.score;
      showCard('wide', t(a > b ? 'ui.win' : a < b ? 'ui.lose' : 'ui.draw'), `${t('ui.score', { a, b })}. ${S.free === 0 && S.done.some(Boolean) ? t('ui.breakOver') : nickname ? t('ui.bye', { name: nickname }) : t('ui.byePlain')}`);
      if (S.free > 0) actionButton(cardActions, 'tekrar', t('ui.again'));
      if (S.done[S.li] && S.li + 1 < R.LEVELS.length) actionButton(cardActions, 'sonraki', t('ui.nextDrill'));
      actionButton(cardActions, 'geri', t('ui.menu'), 'plain');
    }
    if (paused && S.screen === 'match' && S.w.mode !== 'son') {
      showCard('wide', t('ui.paused'), '');
      const b = el('button', '', t('ui.resume'), cardActions); b.type = 'button'; b.dataset.gaUi = 'pause';
    }
    if (lastAction) fbEl.dataset.gaConfirmed = lastAction; else delete fbEl.dataset.gaConfirmed;
    syncControls();
  }
  /** Karar görevleri (2, 3, 5–20): kart, gerekiyorsa seçim düğmeleri ve dokunma yerleri. */
  function renderTask(S) {
    const lv = R.level(S), Dr = S.w.drill, board = GOREV.levels[Dr.no].board;
    const top = board || GOREV.levels[Dr.no].close ? ' side' : '';
    if (Dr.result) {
      if (FAST || performance.now() >= resultAt) {
        if (Dr.result === 'ok') showCard(`ok${top}`, t(`lv.${lv.no}.ok`), S.last?.careless ? t('ui.careless') : lv.no === 20 ? '' : t(`lv.${lv.no}.tip${lv.no === 15 ? `.${Dr.V.kind}` : ''}`), lv.no);
        else showCard(`fail${top}`, t('drill.fail'), whyText(Dr), lv.no);
        if (Dr.result === 'ok' && S.last?.hint > 0) fbEl.textContent += ` ${t('ui.alone.next')}`;
        actionButton(cardActions, 'devam', t(Dr.result === 'ok' ? 'ui.next' : 'ui.retry'));
      }
      return;
    }
    const kind = Dr.no === 15 ? `.${Dr.V.kind}` : '';
    const base = `lv.${Dr.no}`;
    // adımın kendi cümlesi yoksa bir öncekinin cümlesi kalır (çeviri eksikse t() hata verir, o yüzden önce bakılır)
    let n = Dr.step;
    while (n && !has(`${base}.goal.${n}`)) n -= 1;
    const title = t(`${base}.goal${n ? `.${n}` : ''}${kind}`);
    const done = (Dr.no === 3 && Dr.step > 0) || (Dr.no === 19 && Dr.step > 1); // pas aşaması bitti: şut adımında pas ipucu durmaz
    let tip = Dr.note ? t(Dr.note) : R.help(S) > 0 && !done ? t(`${base}.tip${kind}`) : '';
    if (Dr.no === 16) { // kural, atışın seçildiği adımda yazılır; kart yön topunun üstüne inmesin
      tip = `${t(Dr.V.last === 0 ? 'lv.16.last.us' : 'lv.16.last.them')} ${Dr.note ? t(Dr.note) : Dr.step === 2 ? t('lv.16.tip') : ''}`.trim();
      if (Dr.step === 3) tip = t(Dr.V.last === 0 ? 'lv.16.last.us' : 'lv.16.last.them');
    }
    if (S.example && !Dr.note) tip = `${t('ui.example.again')} ${tip}`.trim();
    if (S.fails >= 2 && !slow && !board) tip = `${tip} ${t('ui.slowOffer')}`.trim();
    showCard(`task${top}`, title, tip, lv.no);
    goalEl.dataset.gaPrompt = 'move';
    if (board) actionButton(cardActions, 'hazir', t('ui.ready'));
  }
  /** Yanlışın nedeni; güvenli saha görevinde hangi nesne ve neden olduğu söylenir. */
  function whyText(Dr) {
    const why = Dr.data?.why;
    if (!why) return t(`why.${Dr.code}`);
    const name = t(`ui.item.${why.kind}`);
    return t(`why.${Dr.code}.${why.where}`, why.where === 'safe' ? { name } : { name, risk: t(`risk.${why.kind}`) });
  }
  const has = (key) => { try { return t(key) !== key; } catch { return false; } };
  function showCard(cls, title, text, no) {
    card.hidden = false; card.className = cls;
    card.querySelector('.steps')?.remove();
    const num = card.querySelector('.num');
    num.hidden = !no; num.textContent = no ? t('drill.of', { n: no }) : '';
    card.querySelector('.pips')?.remove();
    if (no) {
      const S = K.S, lv = R.level(S), pips = document.createElement('p');
      pips.className = 'pips';
      // gerçek koşul baştan yazılır: (varsa) bir gösterilen örnek, sonra art arda yardımsız doğrular
      const example = lv.no !== 20, ok = !!(S.last?.ok && S.w?.drill?.result);
      const total = Math.max(R.need(S), S.streak + lv.rounds - S.round - (ok ? 1 : 0), 1);
      const first = example && S.round === 0;
      pips.textContent = first ? t('ui.task.first', { n: total }) : t('ui.task.mine', { s: S.streak, n: total });
      if (first) { const d = document.createElement('i'); d.className = ok ? 'ex on' : 'ex'; pips.append(d); }
      for (let i = 0; i < total; i++) { const d = document.createElement('i'); if (i < S.streak) d.className = 'on'; pips.append(d); }
      card.querySelector('.text').prepend(pips); // sayaç cümlenin üstünde: cümleye tam genişlik kalır
    }
    fbEl.textContent = text;
    // başlık kartın boşta kalan genişliğine göre satıra bölünür
    goalEl.textContent = title;
  }
  function drillKey(S) {
    const Dr = S.w.drill, id = Dr.id;
    if (id === 1) return Dr.stage === 'hiz' ? 'drill.1.burst' : Dr.cone ? 'drill.1.go.cone' : S.round === 0 ? 'drill.1.go' : 'drill.1.go.free';
    return Dr.sway ? 'drill.4.go.sway' : R.help(S) === 0 ? 'drill.4.go.solo' : 'drill.4.go';
  }
  /** Düğmelerin adı hücumda ve savunmada değişir; alıştırmada yalnız o işin düğmesi durur. */
  let defending = null;
  function syncControls() {
    const S = K.S;
    const drill = S.screen === 'drill' ? R.level(S).drill : null;
    const task = drill === 'g' ? GOREV.levels[S.w.drill.no] : null;
    const def = S.screen === 'match' && S.w.ball.owner !== null && S.w.players[S.w.ball.owner].team === 1;
    const sig = task ? `g${S.w.drill.no}-${S.w.drill.step}` : `${drill}-${def}`;
    if (task?.board) { stickEl.hidden = true; buttonsEl.hidden = true; }
    const shownKeys = task ? (task.stepBtn ? task.stepBtn[S.w.drill.step] || [] : Object.keys(task.btn)) : drill === 1 ? ['hiz'] : drill === 4 ? ['sut'] : BUTTONS;
    buttonsEl.classList.toggle('few', !!drill && shownKeys.length < 3);
    for (const b of buttonsEl.children) b.hidden = !shownKeys.includes(b.dataset.b);
    if (defending === sig) return;
    defending = sig;
    for (const b of buttonsEl.children) {
      const k = b.dataset.b;
      let icon, short, full;
      if (task) {
        const name = task.btn[k]; if (!name) continue;
        icon = TASK_BTN[name]; short = `ui.b.${name}`; full = `ui.b.${name}.full`;
      } else {
        const [i, key] = (def ? DEFEND : ATTACK)[k];
        icon = i; full = key; short = def ? `${key}Short` : LABEL[k];
      }
      b.innerHTML = `${svg(icon)}<span></span>`; b.lastChild.textContent = t(short);
      b.setAttribute('aria-label', t(full));
    }
  }

  // ------------------------------------------------------------------ sahaya dokunma
  const tapsEl = $('taps');
  /** Şu an dokunulabilecek şeyler: [eylem, dünya x, yükseklik, z, ad]. */
  function tapList() {
    const S = K.S, w = S.w;
    if (S.screen !== 'drill' || !w || w.drill.id !== 'g' || w.drill.result || paused) return [];
    const Dr = w.drill, lv = GOREV.levels[Dr.no], list = [];
    if (lv.board) {
      for (const i of Dr.data.movable || []) list.push([`sec-${i}`, w.players[i].x, 0.9, w.players[i].z, t('ui.tapPlayer')]);
      for (const sp of Dr.spots || []) if (!w.players.some((p) => (Dr.data.movable || []).includes(p.id) && Math.hypot(p.x - sp.x, p.z - sp.z) < 0.5)) list.push([`yer-${sp.id}`, sp.x, 0.1, sp.z, t('ui.tapSpot', { n: sp.id + 1 })]);
      for (const o of Dr.items || []) { const at = itemAt(o); list.push([`esya-${o.id}`, at.x, 0.6, at.z, t(`ui.item.${o.kind}`)]); }
    } else if (lv.tap) {
      if (Dr.step === 3) for (const p of w.players) if (!p.keeper) list.push([`sec-${p.id}`, p.x, 0.9, p.z, t('ui.tapPlayer')]);
    } else if (!lv.offBall && !lv.defend) {
      for (const p of w.players) if (p.team === 0 && !p.keeper && p.id !== w.ball.owner) list.push([`sec-${p.id}`, p.x, 0.9, p.z, t('ui.tapMate')]);
    }
    return list;
  }
  function syncTaps() {
    const list = tapList(), keep = new Set(), placed = [];
    const covers = list.length ? [...buttonsEl.children, stickEl, card].filter((e) => e.offsetParent !== null || e === card && !card.hidden).map((e) => e.getBoundingClientRect()).filter((q) => q.width) : [];
    for (const [id, x, y, z, label] of list) {
      let b = tapsEl.querySelector(`[data-ga-action="${id}"]`);
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.gaAction = id; tapsEl.append(b); }
      b.setAttribute('aria-label', label);
      const at = D.project(x, y, z);
      // dokunma yerleri birbirinin, düğmelerin, yön topunun ve kartın üstüne binmesin
      const under = () => covers.find((q) => at.x > q.left - 34 && at.x < q.right + 34 && at.y > q.top - 36 && at.y < q.bottom + 34);
      const near = () => placed.find((q) => Math.abs(at.x - q.x) < 70 && Math.abs(at.y - q.y) < 70);
      const first = near();
      if (first) { const dx = at.x - first.x, dy = at.y - first.y; if (Math.abs(dx) > Math.abs(dy)) at.x = first.x + 70 * (dx < 0 ? -1 : 1); else at.y = first.y + 70 * (dy < 0 ? -1 : 1); }
      for (let i = 0; i < 12; i++) { const c = under(), q = near(); if (!c && !q) break; at.y = (c ? c.top - 36 : q.y - 70); }
      placed.push(at);
      b.style.transform = `translate(${Math.round(at.x - 34)}px, ${Math.round(at.y - 34)}px)`;
      keep.add(b);
    }
    for (const b of [...tapsEl.children]) if (!keep.has(b)) b.remove();
  }
  const itemAt = (o) => (o.fixed ? { x: o.x, z: -15.5 } : { x: o.x, z: o.z }); // kaldırılan, sahadan uzağa konur
  const signature = () => { const S = K.S; return [slow, S.fails, S.streak, S.screen, S.li, S.round, S.finished, S.done.join(), S.w?.drill?.stage === 'hiz', S.w?.drill?.result, S.w?.drill?.result && (FAST || performance.now() >= resultAt), S.w?.mode === 'son', paused, S.fails, S.size, prefs.light, showLevels, S.part, S.w?.drill?.step, S.w?.drill?.note, S.w?.drill?.sel, S.w?.drill?.picks && Object.values(S.w.drill.picks).join()].join('|'); };

  // ------------------------------------------------------------------ olaylar, sesler, kayıt
  function relay() { const ev = K.S.events || []; for (const e of ev) bridge.emit(e.type, e.payload); ev.length = 0; }
  function save(force) {
    if (!bridge.embedded) return;
    const S = K.S, sig = `${S.screen}|${S.li}|${S.round}|${S.fails}|${S.done}|${S.w?.score}|${Math.floor((S.free || 0) / 5)}|${Math.floor((S.w?.clock || 0) / 5)}`;
    if (!force && sig === saved) return;
    saved = sig; bridge.emit('save', { snapshot: K.api.snapshot() });
  }
  let wasResult = null, wasMode = null, wasThrow = null;
  function effects() {
    const S = K.S, w = S.w, now = performance.now();
    if (!w) { wasResult = wasMode = null; return; }
    for (const e of w.fx) {
      if (e.k === 'ring') rings.push({ x: e.x, z: e.z, at: now });
      else if (e.k === 'kick') {
        SES.play('kick'); dust(e.x, e.z, 5);
        if (w.ball.shot && !reduced && !FAST) { stopUntil = now + 60; impact = { x: e.x, z: e.z, at: now }; }
      }
      else if (e.k === 'goal') { SES.play('goal'); SES.play('whistle'); toast(t('ui.goal'), true, 2200); }
      else if (e.k === 'foul') { SES.play('whistle'); toast(t('ui.foul'), false, 2200); }
      else if (e.k === 'mark') SES.play('ok');
      else SES.play(e.k === 'throw' ? 'kick' : e.k);
    }
    w.fx.length = 0;
    const result = w.drill?.result || null;
    if (result && result !== wasResult) { resultAt = now + 800; SES.play(result === 'ok' ? 'ok' : 'again'); }
    wasResult = result;
    // taç sende: nasıl atılacağı bir kez söylenir
    const myThrow = !w.drill && w.hands?.id === w.ctl ? w.hands.id : null;
    if (myThrow !== null && wasThrow === null) toast(t('ui.throwHow'), false, 3000);
    wasThrow = myThrow;
    if (w.mode !== wasMode) {
      const word = { tac: 'ui.throw', korner: 'ui.corner', kale: 'ui.goalKick', penalti: 'ui.penalty' }[w.mode];
      if (word && !w.drill) { toast(t(word)); SES.play('whistle'); }
      if (w.mode === 'son') SES.play('whistle');
      wasMode = w.mode;
    }
    if (w.charge >= SAHA.GOLD_A && w.charge <= SAHA.GOLD_B) { if (!goldPlayed) { goldPlayed = true; SES.play('gold'); } } else goldPlayed = false;
    if (scoreEl) { scoreEl.firstChild.textContent = w.score[0]; scoreEl.lastChild.textContent = w.score[1]; }
    if (breakEl) { const s = Math.ceil(S.free); breakEl.textContent = t('ui.break', { time: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }); }
    if (clockEl) { const s = Math.ceil(w.clock); clockEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  }

  // ------------------------------------------------------------------ çizim
  // toz bulutları (üst tuval), kayma izi (zemin) ve sert şutta kısacık donma
  let puffs = [], marksOnGrass = [], stopUntil = 0, impact = null;
  function dust(x, z, n) { if (reduced) return; for (let i = 0; i < n && puffs.length < 60; i++) puffs.push({ x, z, vx: (Math.random() - 0.5) * 2.4, vy: 0.3 + Math.random() * 0.9, at: performance.now() }); }
  function particles(w, now) {
    for (const p of w.players) {
      if (p.act === 'slide') { dust(p.x - p.fx * 0.4, p.z, 1); const q = marksOnGrass[marksOnGrass.length - 1]; if (!q || Math.hypot(q.x - p.x, q.z - p.z) > 0.35) marksOnGrass.push({ x: p.x, z: p.z, at: now }); }
      else if (Math.hypot(p.vx, p.vz) > 6 && Math.random() < 0.3) dust(p.x - p.fx * 0.3, p.z, 1);
    }
    marksOnGrass = marksOnGrass.filter((q) => now - q.at < 6000).slice(-14);
  }
  function drawPuffs(now) {
    puffs = puffs.filter((q) => now - q.at < 520);
    for (const q of puffs) {
      const k = (now - q.at) / 520, at = D.project(q.x + q.vx * k * 0.5, 0.08 + q.vy * k * 0.5, q.z);
      g.fillStyle = `rgba(214,196,150,${0.5 * (1 - k)})`; g.beginPath(); g.arc(at.x, at.y, Math.max(0, at.s * (0.07 + 0.14 * k)), 0, 7); g.fill(); // kameranın arkasındaki toz çizilmez
    }
    if (impact && now - impact.at < 130) {
      const at = D.project(impact.x, 0.3, impact.z), k = (now - impact.at) / 130;
      g.strokeStyle = `rgba(255,240,190,${1 - k})`; g.lineWidth = 5;
      for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + 0.4, r = at.s * (0.35 + k * 0.5); g.beginPath(); g.moveTo(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r); g.lineTo(at.x + Math.cos(a) * r * 1.6, at.y + Math.sin(a) * r * 1.6); g.stroke(); }
    }
  }
  const hill = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
  function cover(tx, zoom, dx) {
    const s = Math.max(VW / tx.w, VH / tx.h) * zoom, w = tx.w * s, h = tx.h * s, x = (VW - w) / 2 + dx, y = (VH - h) * 0.45;
    D.quad(tx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { screen: true });
  }
  function screenQuad(tx, x, y, w, h, o = {}) { D.quad(tx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { screen: true, ...o }); }
  // rüzgâr: ağaç, ot ve çalıların tepesi hafifçe salınır (azaltılmış harekette durur)
  const BREEZE = /^(tree|willow|cypress|fig|tallgrass|hedge)/;
  let breezeT = 0;
  const breeze = (x, h) => (reduced ? 0 : Math.sin(breezeT * 1.3 + x * 0.7) * 0.012 * h + Math.sin(breezeT * 3.1 + x) * 0.004 * h);
  const prop = (n, x, z, h, o) => D.stand(tex[n], x, z, (h * tex[n].w) / tex[n].h, h, BREEZE.test(n) ? { ...o, sway: breeze(x, h) } : o);
  function scenery(time) {
    const L0 = LIGHTS[prefs.light];
    breezeT = time;
    // gökyüzü ve ağır ağır yürüyen bulutlar
    const bottom = cam.yh + VH * 0.06, skyW = VW * 1.25, skyH = skyW / (tex.sky.w / tex.sky.h);
    screenQuad(tex.sky, -VW * 0.12 - cam.cx * 3, bottom - skyH, skyW, skyH, { lit: [1, 1, 1], tint: L0.sky });
    for (let i = 0; i < 4; i++) {
      const w = VW * (0.2 + hill(i) * 0.2), x = ((i * 0.31 + time * 0.0025 * (1 + i * 0.3)) % 1.4) * VW * 1.2 - VW * 0.3 - cam.cx * (5 + i);
      screenQuad(tex.cloud, x, VH * (0.01 + hill(i + 5) * 0.1), w, w * 0.42, { alpha: 0.8 * L0.clouds, lit: [1, 1, 1], tint: [L0.sky[0], L0.sky[1], L0.sky[2], L0.sky[3] * 0.5] });
    }
    D.ground(tex.grass, tex.lines, tex.shade, time, L, PW);
    // uzak katman: yokuşa tırmanan sokak ve yamaç evleri
    const farW = 66, farH = (farW * tex.far.h) / tex.far.w;
    D.stand(tex.far, -1, -56, farW, farH, {});
    D.stand(tex.far, -66, -57, farW, farH * 0.88, { flip: true });
    D.stand(tex.far, 64, -57, farW, farH * 0.8, { flip: true });
    // orta katman: köşe kahvesi ve sokak evleri (ortada sokak açık kalır)
    prop('cafe', -13.5, -30, 10.5);
    prop('cypress', 7.4, -31, 8);
    D.stand(tex.street_r, 24, -31, 27, (27 * tex.street_r.h) / tex.street_r.w, {});
    D.stand(tex.street_l, -35, -32, 27, (27 * tex.street_l.h) / tex.street_l.w, {});
    D.stand(tex.street_l, 50, -33, 27, (27 * tex.street_l.h) / tex.street_l.w, { flip: true });
    // elektrik direkleri ve sarkan teller
    const poles = [-30, -7, 17, 40];
    for (let i = 0; i < poles.length; i++) {
      prop('pole', poles[i], -24.5, 8.6);
      if (i === poles.length - 1) continue;
      for (const [y, sag] of [[8.3, 0.7], [7.8, 0.9]]) {
        for (let k = 0; k < 10; k++) {
          const at = (n) => { const u = n / 10; return [poles[i] + (poles[i + 1] - poles[i]) * u, y - Math.sin(u * Math.PI) * sag, -24.4]; };
          const a = at(k), b = at(k + 1);
          D.quad(tex.wire, [[a[0], a[1] + 0.025, a[2]], [b[0], b[1] + 0.025, b[2]], [b[0], b[1] - 0.025, b[2]], [a[0], a[1] - 0.025, a[2]]]);
        }
      }
    }
    // sokaktan geçen araba
    const carX = ((time * 2.3 + 30) % 110) - 55;
    D.stand(tex.car, carX, -24, 4, (4 * tex.car.h) / tex.car.w);
    // yolun bu yanı: duvar, çalılar, çeşme, her biri başka ağaç
    for (const [x, h] of [[-29, 1.3], [-17.5, 1.1], [14, 1.25], [27, 1.15]]) prop('wall', x, -20.4, h, { flip: x > 0 });
    for (let i = -14; i <= 14; i++) if (Math.abs(i) > 2) prop('hedge', i * 2.35 + hill(i) * 1.2, -19.6 - hill(i + 4) * 0.5, 0.65 + hill(i) * 0.5, { flip: i % 2 === 0 });
    prop('fountain', 7, -18, 2.1);
    for (const [n, x, z, h, f] of [['willow', -33, -20, 8.6, false], ['tree-d', -21.5, -19, 12.5, false], ['tree-b', -10, -21, 6.4, true], ['fig', 11.5, -20.5, 5.2, false], ['tree-a', 21, -19, 9.6, true], ['tree-c', 31, -20, 7.6, false]]) prop(n, x, z, h, { flip: f });
    // seyirciler
    prop('bench', -13, -13, 1.6); prop('fans', 15.5, -13.2, 1.7); prop('rug', 3.5, -12.6, 1.15); prop('bags', -24.5, -13, 0.7); prop('bags', 24, -13, 0.7, { flip: true });
  }
  function goalParts(side, items) {
    const x = side * L, bx = side * (L + 1.5), h = BAR, g3 = GOAL;
    const net = (c, ru, rv) => D.quad(tex.net, c, { uv: [[0, 0], [ru, 0], [ru, rv], [0, rv]], alpha: 0.85 });
    const post = (px, pz) => D.stand(tex.white, px, pz, 0.13, h);
    items.push({ z: -g3 - 0.02, draw: () => { net([[x, h, -g3], [bx, h * 0.92, -g3], [bx, 0, -g3], [x, 0, -g3]], 0.4, 0.6); post(x, -g3); } });
    items.push({ z: -g3 + 0.01, draw: () => {
      net([[bx, h * 0.92, -g3], [bx, h * 0.92, g3], [bx, 0, g3], [bx, 0, -g3]], 1, 0.6);
      net([[x, h, -g3], [bx, h * 0.92, -g3], [bx, h * 0.92, g3], [x, h, g3]], 0.4, 1);
    } });
    items.push({ z: g3, draw: () => {
      net([[x, h, g3], [bx, h * 0.92, g3], [bx, 0, g3], [x, 0, g3]], 0.4, 0.6); post(x, g3);
      D.quad(tex.white, [[x - 0.07, h + 0.06, -g3], [x + 0.07, h + 0.06, -g3], [x + 0.07, h - 0.04, g3], [x - 0.07, h - 0.04, g3]]);
      D.quad(tex.white, [[x - 0.06, h + 0.05, -g3], [x + 0.06, h + 0.05, -g3], [x + 0.06, h - 0.07, -g3], [x - 0.06, h - 0.07, -g3]]);
    } });
  }
  // act sayfası: 0–7 koşu, 8 top alma, 9 kafa, 10 vole, 11 pas, 12–13 rövaşata, 14 kayma, 15 sevinç.
  const STRIDE = 0.3; // bir karede alınan yol (m): 8 kare ≈ 2,4 m'lik bir adım çifti
  function frameOf(p, w, dt) {
    let a = anim.get(p.id); if (!a) anim.set(p.id, (a = { phase: p.id * 1.7, face: p.fx >= 0 ? 1 : -1 }));
    const v = Math.hypot(p.vx, p.vz);
    a.phase += (v * dt) / STRIDE;
    if (Math.abs(p.fx) > 0.25) a.face = p.fx > 0 ? 1 : -1;
    const act = (n, o = {}) => ({ sheet: 'act', n, flip: a.face < 0, ...o });
    const kid = (n, o = {}) => ({ sheet: 'kid', n, flip: false, ...o });
    if (p.act === 'joy' && !p.keeper) return act(15, { flip: false, hop: Math.abs(Math.sin(w.t * 9 + p.id)) * 0.35 });
    if (p.act === 'slide' || p.act === 'down') return act(14);
    if (p.act === 'rovasata') return act(p.t > 0.45 ? 12 : 13, { hop: Math.sin(Math.min(1, (0.7 - p.t) / 0.7) * Math.PI) * 1.1 });
    if (p.act === 'kafa') return act(9, { hop: Math.sin(Math.min(1, (0.45 - p.t) / 0.45) * Math.PI) * 0.6 });
    if (p.act === 'vole') return act(10, { hop: 0.15 });
    if (p.act === 'kick' && !p.keeper) return { sheet: 'kid', n: p.t > 0.15 ? 5 : 6, flip: a.face < 0 };
    if (p.keeper) return keeperFrame(p, w, v, a.phase);
    if (p.act === 'pass') return act(11);
    if (p.act === 'receive') return act(8);
    if (v > 0.9) {
      if (Math.abs(p.vz) > Math.abs(p.vx) * 3) return kid((p.vz < 0 ? 8 : 10) + (Math.floor(a.phase / 2.5) % 2), { hop: Math.abs(Math.sin(a.phase * 0.63)) * 0.07 });
      return { sheet: 'act', n: Math.floor(a.phase) % 8, flip: p.vx < 0 };
    }
    const toBall = w.ball.x - p.x;
    if (Math.abs(toBall) < 1.3 && w.ball.z < p.z - 1.5) return kid(12);
    if (Math.abs(toBall) < 1.3 && w.ball.z > p.z + 1.5) return kid(13);
    if (w.ball.owner !== p.id && Math.abs(toBall) > 0.5) a.face = toBall > 0 ? 1 : -1;
    return { sheet: 'kid', n: 4, flip: a.face < 0 };
  }
  // gk sayfası (4×4, resimler sağa = sahaya bakar): 0 hazır, 1 yana adım, 2 alçak dalış (uzağa), 3 alçak dalış (yakına), 4 yüksek (uzağa), 5 yüksek (yakına),
  // 6 ayakta tutuş, 7 sıçrayıp tutuş, 8 yere indi (uzağa), 9 yere indi (yakına), 10 yerde top kucakta, 11 doğrulma, 12 çömelme, 13 diz üstünde (yedi), 14 oturur, 15 rahat duruş.
  // Dalışlar derinliğe doğru boyandı (kısaltımlı): resim döndürülmez. Uzak direk = z azalan yön.
  function keeperFrame(p, w, v, phase) {
    const flip = p.x > 0, d = p.sv || p.dv, age = d ? w.t - d.at : 99, beaten = p.act === 'beaten';
    const land = landAt(d), rel = age - land;
    // golden sonra doğrulurken ve diz üstündeyken arkasına, filedeki topa bakar
    const back = beaten && Math.abs(w.ball.x) > L - 0.2;
    const gk = (n, mode = 'stand') => {
      let f = flip;
      if (back && (n === 11 || n === 13)) { // resimler sağa bakar: top ekranda solundaysa çevrilir
        const z = d ? clampZ(d.hz - d.side * 0.75) : p.z;
        f = D.project(w.ball.x, w.ball.y, w.ball.z).x < D.project((p.x > 0 ? 1 : -1) * (L - PLANE), 0, z).x;
      }
      return { sheet: 'gk', n, flip: f, mode };
    };
    // takımı gol atınca kalede eldivenleriyle zıplar
    if (p.act === 'joy') return { ...gk(7), hop: Math.abs(Math.sin(w.t * 9 + p.id)) * 0.3 };
    if (d && (rel < 1.2 || beaten)) {
      const away = d.side < 0, lie = away ? 8 : 9;
      if (age < TAKEOFF) return gk(1);
      if (rel < 0) return gk(d.high ? (away ? 4 : 5) : away ? 2 : 3, 'dive');
      if (beaten) return rel < 0.65 ? gk(lie, 'ground') : rel < 1.2 ? gk(11, 'ground') : gk(13);
      if (d.met !== undefined) { if (rel < 0.55) return gk(10, 'ground'); if (rel < 0.8) return gk(11, 'ground'); if (rel < 1) return gk(12); }
      else { if (rel < 0.4) return gk(lie, 'ground'); if (rel < 0.7) return gk(11, 'ground'); if (rel < 0.9) return gk(12); }
    }
    if (beaten) return gk(13);
    if (p.act === 'kick' || p.act === 'pass') return gk(12); // topu eliyle yerden yuvarlar (eldiven hiç kaybolmaz)
    if (w.ball.owner === p.id) return gk(p.met !== undefined && w.t - p.met < 0.4 && d === null && w.ball.y > 1.2 ? 7 : 6);
    if (v > 0.9) return gk(Math.floor(phase) % 2);
    return gk(0); // hazır duruş: dizler bükük, sahaya bakar
  }
  const CELL = 2.34; // hücrenin dünyadaki boyu: ayakta çocuk ≈ 1.83 m
  const TUFTS = Array.from({ length: 190 }, (_, i) => ({ x: hill(i * 3 + 1) * 2 * (L + 4) - L - 4, z: hill(i * 7 + 2) * 2 * PW - PW + 0.5, s: 0.15 + hill(i + 11) * 0.18, k: i % 3, flip: i % 2 === 0 }));
  // Kaleci her duruşta ekran uzayında, döndürülmeden çizilir: eller ve gövde iki direğin arasında kalır.
  const PLANE = 0.3;
  const TAKEOFF = 0.05; // şuttan sonra ayakların yerden kesilmesi (sn)
  /** Uzanışın yere indiği yaş: top çizgiden geçtikten hemen sonra. */
  const landAt = (d) => (d && d.T !== undefined ? Math.max(d.T + 0.18, 0.34) : 0.5);
  const poses = {};
  /** Atlas hücresindeki gövde noktaları ve kutu ortası (piksel). */
  function pose(kid, n) {
    const key = `${kid}-${n}`;
    if (poses[key]) return poses[key];
    const c = canvas(256, 256, (x) => x.drawImage(IMG[`gk_${'abcd'[kid]}`], (n % 4) * 256, Math.floor(n / 4) * 256, 256, 256, 0, 0, 256, 256));
    const d = c.getContext('2d').getImageData(0, 0, 256, 256).data, pts = [];
    for (let y = 0; y < 256; y += 3) for (let x = 0; x < 256; x += 3) if (d[(y * 256 + x) * 4 + 3] > 60) pts.push([x, y]);
    const mid = (i) => (Math.min(...pts.map((q) => q[i])) + Math.max(...pts.map((q) => q[i]))) / 2;
    return (poses[key] = { pts, mid: [mid(0), mid(1)] });
  }
  // Eldivenlerin (topun tutulduğu yerin) hücre içindeki noktası.
  const GLOVE = {
    a: [[147, 153], [133, 147], [185, 147], [100, 217], [173, 87], [94, 107], [145, 131], [152, 84], [188, 140], [40, 205], [148, 211], [110, 225], [145, 175], [150, 215], [90, 225], [120, 180]],
    c: [[147, 157], [122, 153], [191, 111], [100, 220], [187, 81], [87, 97], [141, 117], [149, 77], [196, 150], [40, 220], [165, 201], [160, 225], [150, 172], [150, 220], [90, 225], [125, 175]],
  };
  const mouthOf = (gs) => { const a = D.project(gs * L, 0, -SAHA.GOAL).x, b = D.project(gs * L, 0, SAHA.GOAL).x; return [Math.min(a, b) + 3, Math.max(a, b) - 3]; };
  const inside = (x0, x1, [lo, hi]) => (x1 - x0 > hi - lo ? (lo + hi - x0 - x1) / 2 : x0 < lo ? lo - x0 : x1 > hi ? hi - x1 : 0);
  const clampZ = (z) => Math.max(-SAHA.GOAL + 0.15, Math.min(SAHA.GOAL - 0.15, z));
  const BALL_R = 0.2;
  /** Ekranda kale çizgisinin eğimi: çizgi boyunca yana kayan gövde yerden kopmaz. */
  const lineSlope = (gs) => { const a = D.project(gs * L, 0, -SAHA.GOAL), b = D.project(gs * L, 0, SAHA.GOAL); return (b.y - a.y) / (b.x - a.x || 1); };
  /** Duruşun ekran yerleşimi: köşeler, eldiven noktası, gövde kutusu ve kalecinin yerdeki z'si. Boy her karede aynıdır. */
  function keeperPlace(p, f, w, size, met) {
    const gs = p.x > 0 ? 1 : -1, d = p.sv || p.dv, mouth = mouthOf(gs), sheet = f.sheet === 'gk';
    const q = sheet ? pose(p.kid, f.n) : { pts: [[72, 40], [184, 246]], mid: [128, 143] }; // öbür sayfalarda dik gövde
    const glovePx = sheet ? GLOVE['abcd'[p.kid]][f.n] : [165, 150];
    const mx = (v) => (f.flip ? 256 - v : v);
    let px = p.x, z = clampZ(p.z), anchor = [128, 246], target;
    if (f.mode === 'dive') {
      // top çizgiye geldiğinde tam uzanmış olur
      const age = w.t - d.at, T = d.T ?? 0.3, k = Math.max(0, Math.min(1, (age - TAKEOFF) / Math.max(0.1, T - TAKEOFF)));
      z = clampZ(p.z + d.side * 0.7 + (d.hz - p.z - d.side * 0.7) * k); px = gs * (L - PLANE);
      // yüksek topa yüksek, alçak topa alçak dalış; sonra yerçekimiyle iner
      const fall = Math.max(0, age - T - 0.04), top = d.high ? Math.max(1.25, Math.min(1.9, d.hy)) : 0.45;
      const hy = Math.max(0.35, 0.6 + (top - 0.6) * Math.sin(k * Math.PI / 2) - 6 * fall * fall);
      anchor = glovePx; target = D.project(px, hy, z);
    } else if (f.mode === 'ground') {
      z = clampZ(d.hz - d.side * 0.75); px = gs * (L - PLANE); anchor = q.mid; target = D.project(px, 0.25, z);
    } else target = D.project(px, f.hop || 0, z);
    const at = D.project(px, 0, z);
    let s = (CELL * size / 256) * at.s;
    const near = Math.abs(Math.abs(p.x) - (L - PLANE)) < 1.6 || f.mode !== 'stand';
    if (near && f.mode === 'stand') { // uzak kalede ağız dar görünür: ayaktaki duruş en çok onda bir küçülerek direklerin içine sığar
      const xs = q.pts.map((pt) => mx(pt[0])), wide = (Math.max(...xs) - Math.min(...xs)) * s;
      s *= Math.max(0.9, Math.min(1, Math.abs(mouth[1] - mouth[0]) / wide));
    }
    const map = (pt) => [target.x + (mx(pt[0]) - mx(anchor[0])) * s, target.y + (pt[1] - anchor[1]) * s];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const pt of q.pts) { const [vx, vy] = map(pt); x0 = Math.min(x0, vx); x1 = Math.max(x1, vx); y0 = Math.min(y0, vy); y1 = Math.max(y1, vy); }
    const g = map(glovePx), r = BALL_R * at.s;
    if (met) { x0 = Math.min(x0, g[0] - r); x1 = Math.max(x1, g[0] + r); }
    // direklerin arasına: çizgi boyunca ortaya kayar; gövde yere gömülmez
    const dx = near ? inside(x0, x1, mouth) : 0;
    const floor = Math.max(at.y, f.mode === 'dive' ? D.project(px, 0, clampZ(z - d.side * 1.1)).y : at.y) + 6;
    const dy = dx * lineSlope(gs) + (f.mode === 'stand' ? 0 : Math.min(0, floor - y1 - dx * lineSlope(gs)));
    const corners = [[0, 0], [256, 0], [256, 256], [0, 256]].map((pt) => { const v = map([f.flip ? 256 - pt[0] : pt[0], pt[1]]); return [v[0] + dx, v[1] + dy, 0]; });
    return { corners, glove: { x: g[0] + dx, y: g[1] + dy, s: at.s }, z, mouth, near, x0: x0 + dx, x1: x1 + dx, y0: y0 + dy, y1: y1 + dy };
  }
  let gloveBall = null;
  const cellUv = (n) => { const col = n % 4, row = Math.floor(n / 4), e = 0.5 / 1024; return [[col / 4 + e, row / 4 + e], [(col + 1) / 4 - e, row / 4 + e], [(col + 1) / 4 - e, (row + 1) / 4 - e], [col / 4 + e, (row + 1) / 4 - e]]; };
  function actors(w, dt, items, time) {
    gloveBall = null;
    let beatenZ = null; // golde fileye giren top, yenilen kalecinin yüzünden geçmesin: arkasında çizilir
    if (window.__KB) { window.__KB = {}; window.__PR = (x, y, z) => D.project(x, y, z); } // sınama kancası
    // uzaktan bakılan görevlerde çocuklar biraz büyütülür (tahta görevinde taş gibi daha da iri)
    const task = w.drill?.id === 'g' ? GOREV.levels[w.drill.no] : null;
    const late = task && (w.drill.no === 19 || w.drill.no === 20); // son iki seviyede geniş çerçeve: figürler büyütülür
    const big = task ? Math.max(1, Math.min(task.board || task.close ? 2.6 : late ? 2.7 : 2.25, cam.camZ / (task.board || task.close ? 10.5 : late ? 10.5 : 12))) : 1; // geniş çim yerine iri çocuklar
    for (const p of w.players) {
      const f = frameOf(p, w, dt), tx = atlas(p.kid, kitOf(p), f.sheet);
      const uv = cellUv(f.n);
      // ağaç gölgesi oyuncunun da üstüne düşer
      const dark = shadeAt(p.x, p.z, time);
      // kameraya çok yaklaşan oyuncu ekranı kapatmasın diye solar
      const alpha = Math.max(0, Math.min(1, (cam.camZ - p.z - 3.5) / 3));
      // esneme ve ezilme: havalanırken uzar, yere inince kısa süre yassılır
      const a = anim.get(p.id), hop = f.hop || 0;
      if (hop > 0.12) a.air = true; else if (a.air) { a.air = false; a.land = w.t; dust(p.x, p.z, 7); }
      const land = a.land !== undefined && w.t >= a.land ? Math.max(0, 1 - (w.t - a.land) / 0.18) : 0;
      const squash = reduced || p.keeper ? 0 : land * 0.12 - (hop > 0.12 ? 0.05 : 0);
      const size = p.keeper ? Math.min(big, 1.3) : big; // kaleci kale direğinden uzun görünmez
      a.size = size;
      let wide = CELL * size * (1 + squash), tall = CELL * size * (1 - squash);
      const look = { alpha, uv, flip: f.flip, ay: 246 / 256, y: hop, tint: [0.08, 0.17, 0.22, dark * 0.42] };
      const d = p.keeper ? p.sv || p.dv : null, met = p.keeper && (w.ball.owner === p.id || (p.met !== undefined && w.t - p.met < 0.1)); // tutulan top her duruşta eldivende
      if (p.keeper) {
        const u = keeperPlace(p, f, w, size, met);
        items.push({ z: u.z, draw: () => D.quad(tx, u.corners, { ...look, screen: true }) });
        if (met) gloveBall = { ...u.glove, z: u.z };
        if (p.act === 'beaten' && Math.abs(w.ball.x) > L && w.ball.x * p.x > 0) beatenZ = u.z;
        if (window.__AC) { const c = u.corners; window.__AC.push({ id: p.id, team: p.team, keeper: true, z: u.z, sheet: f.sheet, kid: p.kid, n: f.n, flip: c[0][0] > c[1][0], left: Math.min(c[0][0], c[1][0]), top: c[0][1], w: Math.abs(c[1][0] - c[0][0]), h: c[2][1] - c[0][1] }); }
        if (window.__KB) window.__KB[p.id] = u.near ? { x0: u.x0, x1: u.x1, y0: u.y0, y1: u.y1, lo: u.mouth[0], hi: u.mouth[1], n: f.sheet === 'gk' ? f.n : 'kid', mode: f.mode, ratio: 1, touch: true, held: met } : undefined;
        continue;
      }
      if (met) gloveBall = { x: D.project(p.x, 0, p.z).x, y: D.project(p.x, 0.85, p.z).y, s: D.project(p.x, 0, p.z).s, z: p.z };
      items.push({ z: p.z, draw: () => D.stand(tx, p.x, p.z, wide, tall, look) });
      if (window.__AC) { const at = D.project(p.x, hop, p.z); window.__AC.push({ id: p.id, team: p.team, keeper: false, z: p.z, sheet: f.sheet, kid: p.kid, n: f.n, flip: !!f.flip, left: at.x - (wide * at.s) / 2, top: at.y - tall * at.s * (246 / 256), w: wide * at.s, h: tall * at.s }); }
    }
    const b = w.ball;
    ballSpin += Math.hypot(b.vx, b.vz) * dt * 3 * (b.vx < 0 ? -1 : 1);
    const cs = Math.cos(ballSpin), sn = Math.sin(ballSpin), r = 0.2;
    const corner = (dx, dy) => [b.x + (dx * cs - dy * sn) * r, b.y + r + (dx * sn + dy * cs) * r, b.z];
    const hand = gloveBall; // tutulan (ya da çelinen) top eldivende görünür
    const at = (dx, dy) => [hand.x + (dx * cs - dy * sn) * r * hand.s, hand.y - (dx * sn + dy * cs) * r * hand.s, 0];
    items.push({ z: hand ? hand.z + 0.03 : beatenZ !== null ? Math.min(b.z + 0.02, beatenZ - 0.005) : b.z + 0.02, draw: () => D.quad(tex.ball, [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => (hand ? at(i, j) : corner(i, j))), hand ? { screen: true } : {}) });
  }
  const flying = (w) => !!w.ball.shot || w.players.some((p) => { const d = p.keeper && (p.sv || p.dv); return !!d && w.t - d.at < 2; });
  /** Görev cümlesi kaleyi ya da şutu anıyorsa rakip kale de ekranda olur. */
  const goalNamed = (d) => (d.no === 3 && d.step >= 1) || d.no === 9 || d.no === 14 || (d.no === 19 && d.step >= 2) || (d.no === 20 && d.step >= 2);
  /** Yön topunun ve düğmelerin ekranda kapladığı kenar genişliği (kale bunların dışında durur). */
  const padLeft = () => (stickEl.hidden ? 0 : stickEl.getBoundingClientRect().right + 16);
  const padRight = () => {
    if (buttonsEl.hidden) return 0;
    let x = VW;
    for (const b of buttonsEl.children) { const r = b.getBoundingClientRect(); if (r.width) x = Math.min(x, r.left); }
    return x < VW ? VW - x + 16 : 0;
  };
  /** Kamera kale tarafında, direk düğmelerin (genişliği pad) önünde kalacak kadar ileri gidebilir. */
  const endAt = (camZ, pad, lim) => Math.max(lim, L - (VW / 2 - pad) * (camZ - GOAL) / cam.f);
  function world(time, dt, now) {
    const S = K.S, w = S.w;
    const view = VIEWS[prefs.view];
    const b = w.ball, half = (VW / 2) * view.camZ / cam.f, lim = Math.max(0, L + 2.8 - half);
    let target = b.x + b.vx * 0.22;
    if (w.drill?.id === 4) target = Math.max((b.x + L) / 2 + 1, endAt(view.camZ, padRight(), 0)); // iki direk de ekranda
    if (w.drill?.id === 1) target = (w.players[0].x * 2 + w.drill.mark.x) / 3;
    let wantZ = view.camZ + Math.max(-PW, Math.min(PW, b.z)) * 0.8, ease = 3.2, wantX = Math.max(-endAt(wantZ, padLeft(), lim), Math.min(endAt(wantZ, padRight(), lim), target));
    const task = w.drill?.id === 'g' ? GOREV.levels[w.drill.no] : null;
    if (!task && w.drill?.id !== 1) {
      // top kaleye yaklaşınca kamera kaleyi düğmelerin içeri tarafında tam gösterir; top da ekranda kalır
      // şut uçarken ve golde düğmeler soluktur: kale kenara açılır, ağzı geniş görünür (kaleci direklerin içine sığar)
      const open = w.mode === 'gol' || flying(w), gs = (b.shot && b.vx) ? Math.sign(b.vx) : b.x >= 0 ? 1 : -1;
      const near = open ? 1 : Math.max(0, Math.min(1, (Math.abs(b.x) - 2) / 6)), pad = open ? 80 : gs > 0 ? padRight() : padLeft(), goalX = gs * (L - (VW / 2 - pad - 12) * (wantZ - GOAL) / cam.f);
      wantX += ((open ? goalX : gs * Math.max(gs * wantX, gs * goalX)) - wantX) * near; // canlı oyunda en az bu kadar, şutta tam bu kadar
      const keep = ((VW / 2 - 90) * (wantZ - b.z)) / cam.f; // top kenardan içeride
      wantX = Math.max(b.x - keep, Math.min(b.x + keep, wantX));
      if (open) ease = 7;
    }
    if (task) {
      // Karar görevinde bütün ilgili oyuncular ve yerler ekranda kalır.
      // atış görevinde yalnız topun çıktığı uç çerçevelenir
      const end = task.close ? Math.sign(w.drill.V.out[0]) || 1 : 0;
      // sorunun adını andığı rakip kale: direkler ve kaleci de çerçevede (şut kararı kale görülmeden verilemez)
      const goal = goalNamed(w.drill);
      const pts = task.close ? [...w.players.filter((p) => !p.keeper), { x: end * L, z: -PW }, { x: end * L, z: PW }, { x: end * 9, z: 0 }]
        : [...w.players.filter((p) => !(task.sides && p.keeper && !(goal && p.team)) && !(goal && w.drill.no === 20 && p.team === 1 && p.x < b.x - 10)), b, ...(w.drill.spots || []), ...(w.drill.items || []), // karar anında geride kalan (devrilen) rakip çerçeveyi germez
          ...(goal ? [{ x: L + 0.6, z: -GOAL }, { x: L + 0.6, z: GOAL }] : []),
          // yerleşim görevinde ilgili kale de görünür (hangi yarı kimin belli olsun)
          ...(w.drill.V.kind ? [{ x: w.drill.V.kind === 'attack' ? L + 2 : -L - 2, z: 0 }] : [])];
      const xs = pts.map((q) => q.x), lo = Math.min(...xs), hi = Math.max(...xs), zs = pts.map((q) => q.z);
      const mid = (lo + hi) / 2; ease = 2;
      // tahta görevinde kart solda durur; saha sağdaki boşluğa sığar ve yukarıdan (taktik tahtası gibi) görünür
      // kenar payları: tahtada solda kart; öbür görevlerde solda yön topu, sağda düğmeler (oyuncu altlarında kalmasın)
      const mR = task.board ? 48 : task.close ? 170 : 232, mL = task.board || task.close ? Math.min(340, VW * 0.27) + 48 : 250, left = mL - mR;
      // her nokta kendi derinliğinde ekranın içinde kalsın: sağ kenar ve soldaki kartın kenarı ayrı ayrı
      const R_ = VW / 2 - mR, Lft = VW / 2 - mL;
      wantZ = Math.max(task.board ? 19 : task.close ? 17 : view.camZ, Math.max(...zs) + (task.board ? 14 : 9.5),
        ...pts.map((q) => ((q.x - mid) * cam.f + R_ * q.z) / (R_ - left / 2)), ...pts.map((q) => (-(q.x - mid) * cam.f + Lft * q.z) / (Lft + left / 2)));
      const taskH = view.camH * (task.lift || 1); // kalabalık görev (orta): biraz yukarıdan, oyuncular birbirini daha az örter
      cam.camH = task.board ? wantZ * 0.46 : taskH;
      wantX = mid - ((left / 2) * wantZ) / cam.f;
      cam.yh = VH * (task.board ? 0.56 : 0.64) - (cam.camH * cam.f) / wantZ;
      // yakın çerçeve: uzak köşe üst düğmelerin altında, yakın çizgi alt kenarın üstünde kalacak yükseklik
      if (task.close) {
        const near = wantZ - Math.max(...zs), far = wantZ - Math.min(...zs);
        cam.camH = (VH - 180) / (cam.f * (1 / near - 1 / far));
        // uzak köşeye koşan oyuncunun başı ve üçgeni de ekranda kalır
        const tall = 1.9 * Math.max(1, Math.min(2.6, wantZ / 10.5));
        for (const q of w.players) {
          const d = wantZ - q.z, gap = cam.f * (1 / near - 1 / d);
          if (!q.keeper && gap > 1) cam.camH = Math.max(2, Math.min(cam.camH, (VH - 106 - (tall * cam.f) / d) / gap));
        }
        cam.yh = VH - 70 - (cam.camH * cam.f) / near;
      } else {
        // dikey sığdırma: hiçbir oyuncu, top, nesne üstteki kartın altında ya da alt kenarın dışında kalmaz
        const box = card.classList.contains('side') || card.hidden ? null : card.getBoundingClientRect();
        const roof = box ? box.bottom + 6 : 8;
        for (let i = 0; i < 12; i++) {
          const camH = task.board ? wantZ * 0.46 : taskH, yh = VH * (task.board ? 0.56 : 0.64) - (camH * cam.f) / wantZ, cx = mid - ((left / 2) * wantZ) / cam.f;
          const tall = task.board ? 0.8 : 1.9 * Math.max(1, Math.min(2.25, wantZ / 12));
          let top = task.board ? 0 : -1e9, low = top; // en dar paylar (artı = taşma)
          for (const q of pts) {
            const k = cam.f / (wantZ - q.z), x = VW / 2 + (q.x - cx) * k;
            // ayağın altında halka ve top için de yer kalır
            low = Math.max(low, yh + (task.board ? camH * k : (camH * cam.f) / Math.max(1, wantZ - q.z - 0.7)) - (VH - 10));
            const under = box && x > box.left - 30 && x < box.right + 30; // kartın altında kalıyorsa tavan kartın altı
            if (under || !task.board) top = Math.max(top, (under ? roof : 8) - (yh + (camH - (q.z === undefined ? 0 : tall)) * k));
          }
          if (top <= 0 && low <= 0) { cam.yh = yh; break; }
          // yer varsa görüş kaydırılır, yoksa kamera geri çekilir
          if (top > 0 && low <= -top) { cam.yh = yh + top; break; }
          if (low > 0 && top <= -low) { cam.yh = yh - low; break; }
          cam.yh = yh; wantZ *= 1.05; cam.camH = task.board ? wantZ * 0.46 : taskH;
        }
        wantX = mid - ((left / 2) * wantZ) / cam.f;
        // kale sahnedeyse kenara doğru itilir (ağzı geniş görünür, kaleci direklerin içine sığar); hiçbir şey ekrandan çıkmadan
        if (goal) {
          const out = L - ((VW / 2 - padRight() - 12) * (wantZ - GOAL)) / cam.f;
          const need = Math.max(...pts.map((q) => q.x - ((VW / 2 - padRight() - 4) * (wantZ - q.z)) / cam.f)); // sağ kenar sınırı
          wantX = Math.min(wantX, Math.max(out, need));
        }
      }
    } else if (w.drill?.id === 4) { frame(); cam.yh -= 22; } // şut alıştırmasında yakın direğin dibi de görünür
    else if (cam.camH !== view.camH || task !== lastTask) frame();
    lastTask = task;
    // yeni bir durum açılınca kamera kayarak değil doğrudan yerine geçer (dokunma yerleri hemen ekranda olur)
    const fresh = w !== lastWorld || !!window.__SNAP; lastWorld = w;
    cam.cx += (wantX - cam.cx) * (fresh ? 1 : 1 - Math.exp(-ease * dt));
    cam.camZ += (wantZ - cam.camZ) * (fresh ? 1 : 1 - Math.exp(-2.4 * dt));
    D.view.lit = LIGHTS[prefs.light].lit;
    D.begin(VW, VH, cam);
    scenery(time);
    // yerdeki gölgeler ve halkalar
    for (const q of marksOnGrass) D.flat(tex.shadow, q.x, q.z, 0.9, 0.32, { alpha: 0.7 * (1 - (now - q.at) / 6000) });
    for (const p of w.players) {
      const v = p.keeper ? p.sv || p.dv : null, age = v ? w.t - v.at : 99, stretched = age < landAt(v) + 0.8; // uzanırken ve yerde yatarken gölge gövdenin altında
      if (stretched) D.flat(tex.shadow, (p.x > 0 ? 1 : -1) * (L - PLANE), clampZ(v.hz - v.side * (age < landAt(v) ? 0.5 : 0.75)), 1.1, 1.9);
      else D.flat(tex.shadow, p.x + (p.act === 'slide' || p.act === 'down' ? 0 : 0.12), p.z, p.act === 'slide' || p.act === 'down' ? 1.9 : 1.15, 0.6);
    }
    if (w.drill?.id === 'g' && w.drill.no === 17) { // güvenli saha: kararın ölçüsü olan çizgi parlak görünür
      for (const z of [-PW, PW]) D.flat(tex.white, 0, z, 2 * L, 0.34, { alpha: 0.95 });
      for (const x of [-L, L]) D.flat(tex.white, x, 0, 0.34, 2 * PW, { alpha: 0.95 });
    }
    if (task?.sides) { // kimin yarısı: zemine çok hafif takım rengi
      D.flat(tex.halfUs, -L / 2, 0, L, 2 * PW, { alpha: 0.2 }); D.flat(tex.halfThem, L / 2, 0, L, 2 * PW, { alpha: 0.2 });
    }
    D.flat(tex.shadow, b.x, b.z, 0.55 / (1 + b.y * 0.25), 0.34 / (1 + b.y * 0.25));
    if (w.ctl !== null && !task?.board) { const p = w.players[w.ctl]; D.flat(tex.ringGold, p.x, p.z, 1.5, 1.5); }
    if (task && !w.drill.result) {
      const Dr = w.drill, pulse = reduced ? 1 : 1 + Math.sin(time * 5) * 0.12;
      for (const sp of Dr.spots || []) D.flat(tex.ringWhite, sp.x, sp.z, 2.1, 2.1, { alpha: Dr.picks?.yer === sp.id ? 1 : 0.7 });
      if (Dr.sel !== null) { const p = w.players[Dr.sel]; D.flat(tex.ringWhite, p.x, p.z, 2 * pulse, 2 * pulse); }
      if (Dr.no === 9 && Dr.step === 1 && Dr.flight) { const u = Dr.flight.t / Dr.flight.T; D.flat(u >= 0.6 ? tex.ringGold : tex.ringWhite, Dr.flight.x1, Dr.flight.z1, 4.4 - u * 2.8, 4.4 - u * 2.8); }
      hintMark(w, time);
    }
    const mate = passTarget(w);
    if (mate) D.flat(tex.ringGold, mate.x, mate.z, 1.2, 1.2, { alpha: 0.75 });
    rings = rings.filter((q) => now - q.at < 1100);
    for (const q of rings) { const k = (now - q.at) / 1100, s = 2.2 - k; D.flat(tex.ringGold, q.x, q.z, s, s, { alpha: 1 - k * k }); }
    const items = [];
    for (const q of TUFTS) if (Math.abs(q.x - cam.cx) < half + 8) items.push({ z: q.z, draw: () => D.stand(tex.tuft[q.k], q.x, q.z, q.s * 1.6, q.s, { flip: q.flip, sway: breeze(q.x, q.s) }) });
    const Dr = w.drill;
    if (Dr?.id === 1) {
      if (Dr.stage === 'git') { const s = 2.6 + (reduced ? 0 : Math.sin(time * 4) * 0.18); D.flat(tex.ringWhite, Dr.mark.x, Dr.mark.z, s, s); }
      if (Dr.cone) { D.flat(tex.shadow, Dr.cone.x, Dr.cone.z, 0.9, 0.5); items.push({ z: Dr.cone.z, draw: () => D.stand(tex.cone, Dr.cone.x, Dr.cone.z, 0.64, 0.8) }); }
    }
    for (const o of Dr?.items || []) {
      const at = itemAt(o), base = ITEM[o.kind], m = { ...base, w: base.w * 2.3, h: base.h * 2.3 }; // yukarıdan bakışta seçilebilsin
      if (m.flat) D.flat(tex[m.tex], at.x, at.z, m.w, m.h); // kenara alınan nesne yine kendisi olarak görünür
      else { D.flat(tex.shadow, at.x, at.z, m.w * 1.05, m.w * 0.34); items.push({ z: at.z, draw: () => D.stand(tex[m.tex], at.x, at.z, m.w, m.h) }); } // temas gölgesi: hiçbir nesne havada durmaz
      if (o.kind === 'goal' && o.fixed) items.push({ z: at.z + 0.05, draw: () => D.stand(tex.sandbag, at.x, at.z + 0.05, 1.3, 0.5) });
      else if (o.fixed) D.flat(tex.ringGold, at.x, at.z, 1.8, 1);
    }
    goalParts(-1, items); goalParts(1, items);
    actors(w, dt, items, time);
    items.sort((a, c) => a.z - c.z);
    for (const it of items) it.draw();
    foreground(time);
    particles(w, now);
    marks(w, mate, now, dt);
    if (task?.sides) sideSigns();
  }
  /** Kimin kalesi ve hücum yönü: kalelerin üstünde takım renginde tabela, yakın çizgide ok. */
  function sign(text, x, y, fill) {
    g.font = '700 22px "Atkinson Hyperlegible Next", sans-serif';
    const wd = g.measureText(text).width + 24, cx = Math.max(wd / 2 + 8, Math.min(VW - wd / 2 - 8, x)), cy = Math.max(84, Math.min(VH - 30, y));
    g.fillStyle = fill; g.strokeStyle = '#17233f'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(cx - wd / 2, cy - 19, wd, 36, 9); g.fill(); g.stroke();
    g.fillStyle = '#17233f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cx, cy);
  }
  function sideSigns() {
    const left = card.hidden || !card.classList.contains('side') ? 0 : card.getBoundingClientRect().right;
    for (const [sx, key, fill] of [[-L, 'ui.goal.mine', '#7ce8df'], [L, 'ui.goal.theirs', '#ffb27a']]) {
      const at = D.project(sx, BAR + 0.7, 0);
      // tabela yalnız kendi kalesinin üstünde durur: kale ekranda değilse (ya da kartın altındaysa) gizlenir
      const x = Math.max(at.x, left + 90);
      if (at.x > 40 && at.x < VW - 40 && x - at.x <= 60) sign(t(key), x, at.y, fill);
    }
    const a = D.project(0, 0, PW + 0.2);
    sign(`${t('ui.attack')}  →`, Math.max(left + 110, stickEl.hidden ? 0 : stickEl.getBoundingClientRect().right + 110, Math.min(VW - (buttonsEl.hidden ? 140 : 340), a.x)), Math.min(VH - 28, a.y + 24), '#7ce8df');
  }
  /** İkinci yardım: doğru yer ya da oyuncu sahada gösterilir. */
  let hintId = null, hintAt = 0;
  function hintMark(w, time) {
    const S = K.S;
    if (R.help(S) < 2) { hintId = null; } else if (performance.now() - hintAt > 250) { hintAt = performance.now(); const a = GOREV.levels[w.drill.no].solve(w); hintId = a === 'bekle' ? null : a; }
    for (const b of buttonsEl.children) b.classList.toggle('hint', hintId === b.dataset.b);
    for (const b of cardActions.children) b.classList.toggle('hint', hintId === b.dataset.gaAction);
    if (!hintId) return;
    const [k, v] = hintId.split('-'), pulse = reduced ? 1 : 1 + Math.sin(time * 6) * 0.15;
    const at = k === 'sec' ? w.players[+v] : k === 'yer' ? w.drill.spots[+v] : k === 'esya' ? itemAt(w.drill.items[+v]) : null;
    if (at) D.flat(tex.ringGold, at.x, at.z, 2.6 * pulse, 2.6 * pulse);
    else if (GOREV.levels[w.drill.no].offBall && k === 'git') { const sp = GOREV.spot(w, w.players[0], w.drill.V.side ? (q) => q.z * w.drill.V.side < 5.5 : null); if (sp) D.flat(tex.ringGold, sp.x, sp.z, 2.4 * pulse, 2.4 * pulse); }
  }
  let lastTask = null, lastWorld = null;
  function foreground(time) {
    // ön kenar: uzun otlar ve papatyalar
    for (const [x, z, h] of [[-19, 12.2, 1], [-12.5, 12.8, 0.75], [-4, 12.6, 0.6], [6, 12.9, 0.7], [11.5, 12.3, 1.05], [18.5, 12.5, 0.8]]) if (z < cam.camZ - 4.5) prop('tallgrass', x, z, h, { flip: x > 0 });
    const bw = VW * 0.27, bh = (bw * tex.branch.h) / tex.branch.w, sway = reduced ? 0 : Math.sin(time * 0.9) * 4;
    screenQuad(tex.branch, VW - bw * 0.82 - cam.cx * 2 + sway, -bh * 0.42, bw, bh);
    screenQuad(tex.branch, -bw * 0.45 - cam.cx * 2 - sway, -bh * 0.55, bw, bh, { flip: true });
  }
  /** Pas düğmesine basılsa topun gideceği boş arkadaş. */
  function passTarget(w) {
    if (w.drill || w.ctl === null || w.ball.owner !== w.ctl || w.mode !== 'play') return null;
    const me = w.players[w.ctl], input = readInput();
    const q = SAHA.pickMate(w, me, input.x, input.z);
    return q && SAHA.lane(w, 0, me.x, me.z, q.x, q.z) > 1.1 ? q : null;
  }
  const Y = window.YAZI;
  /** Elle yazılmış sesleniş balonu; her sesleniş biraz başka biçimde. */
  function bubble(x, y, text, size, seed = 1, spiky = false) {
    const w = Y.measure(text, size) + size * 1.1, h = size * 2.05, v = hill(seed * 3.7);
    g.save(); g.translate(x, y); g.rotate((v - 0.5) * 0.18);
    g.fillStyle = v > 0.66 ? '#fff6c9' : '#fbf3df'; g.strokeStyle = '#17233f'; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath();
    if (spiky) {
      for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, k = i % 2 ? 1 : 1.3; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * (w / 2) * k, -h + Math.sin(a) * (h / 2) * k); }
      g.closePath(); g.fill(); g.stroke();
    } else {
      g.ellipse(0, -h, w / 2, h / 2 + v * 3, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-9, -h * 0.56); g.lineTo((v - 0.5) * 16, -2); g.lineTo(10, -h * 0.56); g.fill();
      g.beginPath(); g.moveTo(-9, -h * 0.53); g.lineTo((v - 0.5) * 16, -2); g.lineTo(10, -h * 0.53); g.stroke();
    }
    Y.draw(g, text, { x: -Y.measure(text, size) / 2, y: -h - size / 2, size, seed, color: spiky ? '#c8401c' : '#17233f' });
    g.restore();
  }
  let call = null, nextCall = 0, callSeed = 3;
  /** Arkadaşlar oyunun durumuna göre seslenir: boştaysa BANA, kale açıksa ŞUT, ilerisi boşsa KOŞ. */
  function calls(w, mate, now) {
    if (w.drill || w.ctl === null || w.mode !== 'play') { call = null; return; }
    if (call && now - call.at > 1300) call = null;
    if (!call && now > nextCall && w.ball.owner === w.ctl) {
      const me = w.players[w.ctl], others = w.players.filter((q) => q.team === 0 && !q.keeper && q.id !== w.ctl);
      const free = others.filter((q) => SAHA.lane(w, 0, me.x, me.z, q.x, q.z) > 1.4 && SAHA.space(w, 0, q.x, q.z) > 2.2).sort((a, c) => c.x - a.x)[0];
      callSeed += 1;
      let word = null, who = null;
      if (L - me.x < 10 && SAHA.lane(w, 0, me.x, me.z, L, 0) > 1.2 && others.length) { word = 'ui.callShoot'; who = others[0]; }
      else if (SAHA.space(w, 0, me.x + 4, me.z) > 3.5 && me.x < L - 9 && others.length && callSeed % 2) { word = 'ui.callRun'; who = others[callSeed % others.length]; }
      else if (free) { word = callSeed % 3 ? 'ui.callMe' : 'ui.passBubble'; who = free; }
      if (word) { call = { word, id: who.id, at: now, seed: callSeed }; nextCall = now + 2600; SES.play('call'); }
    }
    if (call) { const q = w.players[call.id]; const at = D.project(q.x, 2.1, q.z); if (at.x > 60 && at.x < VW - 60) bubble(at.x, at.y, t(call.word), 17, call.seed, call.word === 'ui.callShoot'); }
  }
  function triangle(x, y, size, fill) {
    g.fillStyle = fill; g.strokeStyle = '#17233f'; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - size, y - size * 1.35); g.lineTo(x + size, y - size * 1.35); g.lineTo(x, y); g.closePath(); g.fill(); g.stroke();
  }
  function marks(w, mate, now, dt) {
    g.clearRect(0, 0, VW, VH);
    // hız atağının su gibi izi
    for (const p of w.players) if (p.burst > 0 && Math.hypot(p.vx, p.vz) > 6) for (let i = 0; i < 3; i++) trails.push({ x: p.x - p.fx * (0.3 + i * 0.12), z: p.z - p.fz * 0.3, fx: p.fx, fz: p.fz, at: now, seed: hill(p.x * 7 + i * 3.1 + now) });
    trails = trails.filter((q) => now - q.at < 420);
    g.lineCap = 'round';
    for (const q of trails) {
      const k = (now - q.at) / 420, a = D.project(q.x, 0.05 + q.seed * 0.45, q.z), c = D.project(q.x - q.fx * (0.7 + q.seed * 1.2), 0.05 + q.seed * 0.9, q.z - q.fz * (0.7 + q.seed * 1.2));
      g.strokeStyle = q.seed > 0.5 ? `rgba(120,240,230,${0.75 * (1 - k)})` : `rgba(255,255,255,${0.7 * (1 - k)})`;
      g.lineWidth = a.s * 0.11 * (1 - k); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke();
    }
    if (w.ctl !== null) { const p = w.players[w.ctl], at = D.project(p.x, 1.9 * (anim.get(p.id)?.size || 1), p.z); triangle(at.x, at.y - 8 + (reduced ? 0 : Math.sin(now / 220) * 3), 12, '#ffd326'); } // büyütülen oyuncuda da başın üstünde
    drawPuffs(now);
    calls(w, mate, now);
    const Dr = w.drill;
    if (Dr?.id === 1 && Dr.stage === 'git' && !Dr.result) { const at = D.project(Dr.mark.x, 1.5, Dr.mark.z); triangle(at.x, at.y + (reduced ? 0 : Math.sin(now / 200) * 6), 17, '#fff'); }
    if (w.charge >= 0) {
      const me = w.players[w.ctl];
      const star = D.project(L, w.aim.y, w.aim.z);
      g.save(); g.translate(star.x, star.y); g.rotate(reduced ? 0 : now / 500);
      g.fillStyle = '#ffd326'; g.strokeStyle = '#17233f'; g.lineWidth = 3; g.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = (i * Math.PI) / 5; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fill(); g.stroke(); g.restore();
      // güç göstergesi: dolar, altın bölgede bırakılır, sonra kızarır
      const at = D.project(me.x, 2.45, me.z), wide = 190, x = at.x - wide / 2, y = at.y - 26, full = SAHA.GOLD_B + 0.5;
      const k = Math.min(1, w.charge / full), gold = w.charge >= SAHA.GOLD_A && w.charge <= SAHA.GOLD_B, late = w.charge > SAHA.GOLD_B;
      g.fillStyle = '#17233f'; g.beginPath(); g.roundRect(x - 4, y - 4, wide + 8, 28, 14); g.fill();
      g.fillStyle = '#8a6b16'; g.fillRect(x + (wide * SAHA.GOLD_A) / full, y, (wide * (SAHA.GOLD_B - SAHA.GOLD_A)) / full, 20);
      g.fillStyle = late ? '#e2582f' : gold ? '#ffd326' : '#e9eefc'; g.beginPath(); g.roundRect(x, y, Math.max(20, wide * k), 20, 10); g.fill();
      const word = t(gold ? 'ui.gold' : late ? 'ui.late' : 'ui.wait');
      Y.draw(g, word, { x: at.x - Y.measure(word, 18) / 2, y: y - 28, size: 18, seed: 5, color: '#fff', outline: '#17233f' });
    }
    if (Dr?.no === 18 && Dr.step === 0 && !Dr.result) { const word = t('ui.replay'); Y.draw(g, word, { x: VW / 2 - Y.measure(word, 26) / 2, y: Math.max(96, (card.hidden ? 0 : card.getBoundingClientRect().bottom) + 34), size: 26, seed: 9, color: '#fff', outline: '#c8401c' }); }
    lamps();
    leaves(now);
  }
  function leaves(now) {
    if (reduced) return;
    for (let i = 0; i < 9; i++) {
      const period = 9000 + hill(i) * 7000, k = ((now + hill(i + 3) * period) % period) / period;
      const x = hill(i + 7) * VW + Math.sin(k * 9 + i) * 40 - k * VW * 0.18, y = k * VH * 1.1 - 20;
      g.save(); g.translate(x, y); g.rotate(k * 14 + i); g.scale(1, Math.abs(Math.sin(k * 30 + i)) * 0.7 + 0.3);
      g.fillStyle = i % 3 ? '#d9b52c' : '#8fbe3a'; g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, 7); g.fill(); g.restore();
    }
  }
  /** Gece: sokak lambaları ve kahvenin ışıkları. */
  function lamps() {
    if (prefs.light === 'gunduz') return;
    g.save(); g.globalCompositeOperation = 'lighter';
    const k = prefs.light === 'gece' ? 1 : 0.35;
    for (const [x, y, z, r] of [[-30, 7.6, -24.5, 3.4], [-7, 7.6, -24.5, 3.4], [17, 7.6, -24.5, 3.4], [40, 7.6, -24.5, 3.4], [-15, 2, -30, 5], [-10, 2, -30, 4]]) {
      const at = D.project(x, y, z), rad = r * at.s;
      if (rad <= 0 || at.x < -rad || at.x > VW + rad) continue;
      const gr = g.createRadialGradient(at.x, at.y, 0, at.x, at.y, rad);
      gr.addColorStop(0, `rgba(255,205,110,${0.55 * k})`); gr.addColorStop(1, 'rgba(255,170,60,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(at.x, at.y, rad, 0, 7); g.fill();
    }
    g.restore();
  }
  function titleScene(time, now) {
    D.view.lit = LIGHTS[prefs.light].lit;
    D.begin(VW, VH, cam);
    cover(tex.title, reduced ? 1.02 : 1.04 + Math.sin(time * 0.16) * 0.025, reduced ? 0 : Math.sin(time * 0.11) * 12);
    g.clearRect(0, 0, VW, VH);
    leaves(now);
  }

  // ------------------------------------------------------------------ döngü
  const frames = [];
  window.__PERF = () => ({ ...ERA.summarizeFrameTimes(frames), profile: settings.name, dpr });
  window.__PERF_RESET = () => { frames.length = 0; };
  let last = performance.now(), acc = 0;
  let driven = false;
  function loop(now) {
    const raw = now - last; last = now;
    frames.push(raw); if (frames.length > 1200) frames.shift();
    const dt = Math.min(0.1, raw / 1000);
    clockT += dt;
    const S = K.S;
    document.body.classList.toggle('cele', !!S.w && S.w.mode === 'gol' && !S.w.drill?.result);
    // şut uçarken ve kurtarışta düğmeler solar: kaleci örtülmez (dokunmaya devam eder)
    document.body.classList.toggle('flying', !!S.w && flying(S.w));
    if (now < stopUntil) acc = 0; // vuruş anında saha bir an durur
    else if (!FAST && !driven && S.w && !paused && !document.hidden && !D.lost() && (S.screen === 'drill' || S.screen === 'match')) {
      acc += dt * (slow && S.screen === 'drill' ? 0.55 : 1);
      let n = 0;
      while (acc >= SAHA.DT && n < 6) { R.tik(S, readInput()); for (const id of BUTTONS) pulse[id] = false; acc -= SAHA.DT; n += 1; effects(); }
      if (n === 6) acc = 0;
    } else acc = 0;
    effects();
    const sig = signature();
    if (sig !== shown) { shown = sig; relay(); render(); }
    else if (S.screen === 'match') syncControls();
    save(); // kendi kısa imzası var: maç ve mola süresi en geç 5 saniyede bir yazılır
    if (S.w) world(clockT, dt, now); else titleScene(clockT, now);
    syncTaps();
    if (toastUntil && now > toastUntil) { toastUntil = 0; toastEl.className = toastEl.className.replace('show', '').trim(); }
    SES.music(!S.w || S.screen === 'match'); SES.tick();
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ kabuk
  function snapCamera() { const w = K.S.w; cam.cx = w ? Math.max(-9, Math.min(9, w.ball.x)) : 0; cam.camZ = 22; anim.clear(); trails = []; rings = []; }
  K.on((ev, action) => {
    lastAction = ev === 'step' ? action.id : null;
    if (ev !== 'step') paused = false;
    if (ev !== 'step' || ['level-1', 'level-4', 'sonraki', 'devam', 'tekrar', 'geri', 'mac-kolay', 'mac-orta', 'mac-zor', 'serbest'].includes(action.id)) {
      paused = false; snapCamera(); wasResult = wasMode = null; goldPlayed = false; toastEl.className = '';
      if (K.S.screen === 'match') SES.play('whistle');
    }
    effects(); relay(); save(); shown = null;
    queueRender();
  });
  let queued = false;
  function queueRender() { if (queued) return; queued = true; queueMicrotask(() => { queued = false; shown = signature(); render(); }); }
  bridge.on('init', (p) => {
    if (p.muted !== undefined) SES.set(p.muted);
    nickname = String(p.profile?.nickname || '').slice(0, 24);
    if (p.savedSnapshot) { const sound = R.restored(p.savedSnapshot); if (sound) { try { K.api.restore(sound); } catch { K.api.reset(1); } } } // bozuk kayıt: baştan
    if (p.startLevelId) {
      const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId);
      if (li >= 0) { const snap = K.api.snapshot(); R.jumpTo(snap, li); K.api.restore(snap); relay(); }
    }
    queueRender();
  });
  bridge.on('set_muted', (p) => { SES.set(p.muted); renderHud(); });
  bridge.on('pause', () => { if (K.S.screen === 'match' && K.S.w.mode !== 'son') paused = true; SES.pause(); save(true); shown = null; });
  bridge.on('resume', () => { SES.resume(); last = performance.now(); });
  addEventListener('resize', () => { resize(); shown = null; });

  // sınama kancası: kayan saat beklemeden sahneyi bir kez çizer (örtüşme ölçümü)
  if (window.__SNAP) window.__DRAW = () => { window.__AC = []; render(); world(0, 0, 0); return { actors: window.__AC, ball: K.S.w && D.project(K.S.w.ball.x, K.S.w.ball.y + 0.2, K.S.w.ball.z), cam: { ...cam } }; };
  K.api.structureWitness = () => R.structureWitness();
  // Oyun dışarıdan api.step ile sürülürken (doğrulayıcı) canlı saat, gerçek bir dokunuş ya da tuş gelene dek bekler.
  window.__GA__ = { ...K.api, step: (id) => { driven = true; return K.api.step(id); }, reset: (...a) => { driven = true; return K.api.reset(...a); } };
  for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => { driven = false; }, true);
  resize();
  K.api.reset(Number(params.get('seed')) || (FAST ? 1 : 1 + (Date.now() % 100000)));
  render();
  bar.style.width = '100%';
  requestAnimationFrame(loop);
  // yükleme ekranı, saha ilk kez çizilip ekrana geldikten sonra kalkar
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  loading.hidden = true;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
})();
