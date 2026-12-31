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

  // ------------------------------------------------------------------ resimler
  const NAMES = ['kid_a', 'kid_b', 'kid_c', 'kid_d', 'sky', 'title', 'street_l', 'street_r', 'grass', 'tree-a', 'tree-b', 'tree-c', 'hedge', 'bench', 'rug', 'car', 'bags', 'branch'];
  const IMG = {};
  await Promise.all(NAMES.map(async (n) => { const im = new Image(); im.src = `assets/img/${n}.webp`; await im.decode(); IMG[n] = im; }));
  await document.fonts.load('800 30px "Atkinson Hyperlegible Next"', 'ŞİĞ').catch(() => {});

  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const tex = {};
  for (const n of NAMES) if (!n.startsWith('kid_')) tex[n] = D.texture(IMG[n], { repeat: n === 'grass' });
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
  tex.shade = D.texture(canvas(512, 512, (c) => {
    const noise = ERA.noiseField(512, 29, 5);
    c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512);
    let s = 4211;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // Büyük lekelerin içine yaprak yaprak gölge; aralarından ışık sızar. Kenarlarda sarılarak döşenir.
    for (let i = 0; i < 5200; i++) {
      const x = rnd() * 512, y = rnd() * 512;
      if (noise[Math.floor(y) * 512 + Math.floor(x)] < 0.54) continue;
      const rx = 3 + rnd() * 9, a = rnd() * 3.14;
      c.fillStyle = `rgba(255,0,0,${0.5 + rnd() * 0.45})`;
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { if (Math.abs(x + dx - 256) > 268 || Math.abs(y + dy - 256) > 268) continue; c.beginPath(); c.ellipse(x + dx, y + dy, rx, rx * 0.55, a, 0, 7); c.fill(); }
    }
  }), { repeat: true });
  const dot = (size, stops) => D.texture(canvas(size, size, (c) => { const r = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); for (const [k, col] of stops) r.addColorStop(k, col); c.fillStyle = r; c.fillRect(0, 0, size, size); }));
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
  tex.cone = D.texture(canvas(128, 160, (c) => {
    c.fillStyle = '#c94a12'; c.beginPath(); c.roundRect(8, 134, 112, 24, 8); c.fill();
    c.fillStyle = '#ff7a21'; c.beginPath(); c.moveTo(52, 8); c.lineTo(76, 8); c.lineTo(104, 140); c.lineTo(24, 140); c.fill();
    c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(42, 56); c.lineTo(86, 56); c.lineTo(94, 92); c.lineTo(34, 92); c.fill();
  }));

  // Forma rengi: resimlerdeki turkuaz tişört yüklenirken takım rengine çevrilir.
  const KITS = { teal: null, brick: [1.55, 0.45, 0.24], gold: [1.62, 1.22, 0.16], plum: [1.0, 0.55, 1.35] };
  const atlases = {};
  function atlas(kid, kit) {
    const key = `${kid}-${kit}`;
    if (atlases[key]) return atlases[key];
    const src = IMG[`kid_${'abcd'[kid]}`];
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

  // ------------------------------------------------------------------ boyut ve kamera
  let VW = 1, VH = 1, dpr = 1;
  const cam = { cx: 0, camH: 6, camZ: 22, f: 1300, yh: 200 };
  function resize() {
    VW = innerWidth; VH = innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, settings.pixelRatio);
    glCanvas.width = Math.round(VW * dpr); glCanvas.height = Math.round(VH * dpr);
    ERA.configureCanvas2D(over, g, VW, VH, { quality: settings.name });
    cam.f = (VH * 1.6 + VW * 0.95) / 2;
    cam.yh = VH * 0.5 - (cam.camH * cam.f) / 36;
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
  };
  const svg = (n) => `<svg viewBox="0 0 38 38" aria-hidden="true">${ICON[n]}</svg>`;
  const BUTTONS = ['ara', 'havadan', 'hiz', 'pas', 'sut'];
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
    if (b.dataset.ui === 'slow') { slow = !slow; renderHud(); return; }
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
  let scoreEl = null, clockEl = null, toastUntil = 0;
  // Ses düğmesi bir kez kurulur: ekran yenilenirken aynı düğme kalır.
  const muteBtn = document.createElement('button');
  muteBtn.type = 'button'; muteBtn.id = 'mute'; muteBtn.className = 'chip';
  function toast(text, big = false, ms = 1800) { toastEl.textContent = text; toastEl.className = `show${big ? ' big' : ''}`; toastUntil = performance.now() + ms; }

  function renderHud() {
    const S = K.S;
    hud.replaceChildren(); scoreEl = clockEl = null;
    if (S.screen === 'match') {
      scoreEl = el('div', 'score', null, hud); scoreEl.innerHTML = `<b>${S.w.score[0]}</b><b>${S.w.score[1]}</b>`;
      clockEl = el('div', 'chip clock', '', hud);
    }
    el('div', 'spacer', null, hud);
    if (S.screen === 'drill') { const s = el('button', 'chip slow', t('ui.slow'), hud); s.type = 'button'; s.dataset.ui = 'slow'; s.setAttribute('aria-pressed', String(slow)); }
    if (S.screen === 'match' && S.w.mode !== 'son') { const p = el('button', 'chip', t(paused ? 'ui.resume' : 'ui.pause'), hud); p.type = 'button'; p.dataset.gaUi = 'pause'; }
    if (S.screen === 'drill' || S.screen === 'match') actionButton(hud, 'geri', t('ui.menu'), 'chip');
    muteBtn.textContent = t(SES.muted ? 'ui.soundOff' : 'ui.soundOn'); muteBtn.setAttribute('aria-pressed', String(SES.muted));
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
      actionButton(items, 'hizli', t('ui.quick'), 'item');
      const one = actionButton(items, 'level-1', t('ui.drill1'), `item${S.done[0] ? '' : ' main'}`);
      if (!S.done[0]) { el('span', 'tag', t('ui.startHere'), one); one.dataset.gaPrompt = 'level-1'; }
      if (S.open[1]) actionButton(items, 'level-4', t('ui.drill4'), `item${S.done[0] && !S.done[1] ? ' main' : ''}`);
      else el('button', 'item', t('ui.locked4'), items).disabled = true;
      if (S.done.every(Boolean)) actionButton(items, 'bitir', t('ui.finish'), 'item');
      el('p', 'note', t('ui.menuNote'), bar);
    } else if (S.screen === 'zorluk') {
      const sheet = el('div', 'sheet', null, screenEl);
      el('h2', '', t('ui.chooseTitle'), sheet);
      el('p', '', t('ui.choose'), sheet);
      for (const [id, name, note] of [['mac-kolay', 'ui.easy', 'ui.easyNote'], ['mac-orta', 'ui.mid', 'ui.midNote'], ['mac-zor', 'ui.hard', 'ui.hardNote']]) {
        const b = actionButton(sheet, id, null, id === 'mac-orta' ? 'main' : '');
        el('b', '', t(name), b); el('small', '', t(note), b);
      }
      actionButton(sheet, 'geri', t('ui.back'));
    } else if (S.screen === 'done') {
      const lv = R.level(S);
      showCard('wide ok', t('ui.doneTitle', { n: lv.no }), t('ui.doneText'));
      actionButton(cardActions, 'hizli', t('ui.toMatch'));
      if (S.li + 1 < R.LEVELS.length) actionButton(cardActions, 'sonraki', t('ui.nextDrill'));
      actionButton(cardActions, 'geri', t('ui.menu'), 'plain');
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
        goalEl.dataset.gaPrompt = 'move';
      }
    } else if (S.screen === 'match' && S.w.mode === 'son') {
      const [a, b] = S.w.score;
      showCard('wide', t(a > b ? 'ui.win' : a < b ? 'ui.lose' : 'ui.draw'), `${t('ui.score', { a, b })}. ${nickname ? t('ui.bye', { name: nickname }) : t('ui.byePlain')}`);
      actionButton(cardActions, 'tekrar', t('ui.again'));
      actionButton(cardActions, 'geri', t('ui.menu'), 'plain');
    }
    if (paused && S.screen === 'match' && S.w.mode !== 'son') {
      showCard('wide', t('ui.paused'), '');
      const b = el('button', '', t('ui.resume'), cardActions); b.type = 'button'; b.dataset.gaUi = 'pause';
    }
    if (lastAction) fbEl.dataset.gaConfirmed = lastAction; else delete fbEl.dataset.gaConfirmed;
    syncControls();
  }
  function showCard(cls, title, text, no) {
    card.hidden = false; card.className = cls;
    goalEl.textContent = title; fbEl.textContent = text;
    const num = card.querySelector('.num');
    num.hidden = !no; num.textContent = no ? t('drill.of', { n: no }) : '';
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
    const def = S.screen === 'match' && S.w.ball.owner !== null && S.w.players[S.w.ball.owner].team === 1;
    const sig = `${drill}-${def}`;
    buttonsEl.classList.toggle('few', !!drill);
    for (const b of buttonsEl.children) b.hidden = !!drill && b.dataset.b !== (drill === 1 ? 'hiz' : 'sut');
    if (defending === sig) return;
    defending = sig;
    for (const b of buttonsEl.children) {
      const [icon, key] = (def ? DEFEND : ATTACK)[b.dataset.b];
      b.innerHTML = `${svg(icon)}<span></span>`; b.lastChild.textContent = t(key);
    }
  }
  const signature = () => { const S = K.S; return [S.screen, S.li, S.round, S.finished, S.done.join(), S.w?.drill?.stage === 'hiz', S.w?.drill?.result, S.w?.drill?.result && (FAST || performance.now() >= resultAt), S.w?.mode === 'son', paused, S.fails].join('|'); };

  // ------------------------------------------------------------------ olaylar, sesler, kayıt
  function relay() { const ev = K.S.events || []; for (const e of ev) bridge.emit(e.type, e.payload); ev.length = 0; }
  function save(force) {
    if (!bridge.embedded) return;
    const S = K.S, sig = `${S.screen}|${S.li}|${S.round}|${S.fails}|${S.done}|${S.w?.score}`;
    if (!force && sig === saved) return;
    saved = sig; bridge.emit('save', { snapshot: K.api.snapshot() });
  }
  let wasResult = null, wasMode = null;
  function effects() {
    const S = K.S, w = S.w, now = performance.now();
    if (!w) { wasResult = wasMode = null; return; }
    for (const e of w.fx) {
      if (e.k === 'ring') rings.push({ x: e.x, z: e.z, at: now });
      else if (e.k === 'kick') SES.play('kick');
      else if (e.k === 'goal') { SES.play('goal'); SES.play('whistle'); toast(t('ui.goal'), true, 2200); }
      else if (e.k === 'foul') { SES.play('whistle'); toast(t('ui.foul'), false, 2200); }
      else if (e.k === 'mark') SES.play('ok');
      else SES.play(e.k);
    }
    w.fx.length = 0;
    const result = w.drill?.result || null;
    if (result && result !== wasResult) { resultAt = now + 800; SES.play(result === 'ok' ? 'ok' : 'again'); }
    wasResult = result;
    if (w.mode !== wasMode) {
      const word = { tac: 'ui.throw', korner: 'ui.corner', kale: 'ui.goalKick' }[w.mode];
      if (word && !w.drill) { toast(t(word)); SES.play('whistle'); }
      if (w.mode === 'son') SES.play('whistle');
      wasMode = w.mode;
    }
    if (w.charge >= SAHA.GOLD_A && w.charge <= SAHA.GOLD_B) { if (!goldPlayed) { goldPlayed = true; SES.play('gold'); } } else goldPlayed = false;
    if (scoreEl) { scoreEl.firstChild.textContent = w.score[0]; scoreEl.lastChild.textContent = w.score[1]; }
    if (clockEl) { const s = Math.ceil(w.clock); clockEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  }

  // ------------------------------------------------------------------ çizim
  const hill = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
  function cover(tx, zoom, dx) {
    const s = Math.max(VW / tx.w, VH / tx.h) * zoom, w = tx.w * s, h = tx.h * s, x = (VW - w) / 2 + dx, y = (VH - h) * 0.45;
    D.quad(tx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { screen: true });
  }
  function screenQuad(tx, x, y, w, h, o = {}) { D.quad(tx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { screen: true, ...o }); }
  function scenery(time) {
    // gökyüzü
    const skyW = VW * 1.2, skyH = skyW / (tex.sky.w / tex.sky.h), bottom = cam.yh + VH * 0.12;
    screenQuad(tex.sky, -VW * 0.1 - cam.cx * 6, bottom - skyH, skyW, skyH);
    D.ground(tex.grass, tex.lines, tex.shade, time, L, PW);
    // evler
    const houses = [['street_r', -34, 20, false], ['street_l', -12, 24, false], ['street_r', 10, 20, true], ['street_l', 32, 24, true]];
    for (const [n, x, hw, flip] of houses) D.stand(tex[n], x, -19.5, hw + 1, (hw * tex[n].h) / tex[n].w, { flip });
    // geçen araba
    const carX = ((time * 2.3 + 30) % 110) - 55;
    D.stand(tex.car, carX, -18.6, 3.4, (3.4 * tex.car.h) / tex.car.w);
    const prop = (n, x, z, h, o) => D.stand(tex[n], x, z, (h * tex[n].w) / tex[n].h, h, o);
    // Ev şeritlerinin ek yerleri ağaçların arkasında kalır.
    for (let i = -18; i <= 18; i++) prop('hedge', i * 2.1, -18.3 - hill(i + 4) * 0.4, 0.8 + hill(i) * 0.35, { flip: i % 2 === 0 });
    for (const [n, x, h] of [['tree-c', -33, 7], ['tree-a', -23.5, 8.4], ['tree-b', -11, 6], ['tree-a', -0.5, 7.6], ['tree-c', 9.5, 5.4], ['tree-b', 20.5, 8.2], ['tree-c', 31, 7]]) prop(n, x, -17.4, h, { flip: hill(x) > 0.5 });
    prop('bench', -13, -12.6, 1.6); prop('bench', 15, -12.6, 1.6, { flip: true });
    prop('rug', 3.5, -12.4, 1.15); prop('bags', -23, -8, 0.7); prop('bags', 21.8, 5.4, 0.7, { flip: true });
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
  function frameOf(p, w, dt) {
    let a = anim.get(p.id); if (!a) anim.set(p.id, (a = { phase: p.id * 0.7, face: p.fx >= 0 ? 1 : -1 }));
    const v = Math.hypot(p.vx, p.vz);
    a.phase += (v * dt) / 0.62;
    if (Math.abs(p.fx) > 0.25) a.face = p.fx > 0 ? 1 : -1;
    const side = (n) => ({ n, flip: a.face < 0 });
    if (p.act === 'joy') return { n: 14, flip: false, hop: Math.abs(Math.sin(w.t * 9 + p.id)) * 0.3 };
    if (p.act === 'slide' || p.act === 'down') return side(7);
    if (p.act === 'kick') return side(p.t > 0.15 ? 5 : 6);
    if (p.act === 'dive') return { n: 15, flip: p.vz < 0 ? false : true, hop: 0.45 };
    if (v > 0.9) {
      const k = Math.floor(a.phase);
      if (Math.abs(p.vz) > Math.abs(p.vx) * 1.5) return { n: (p.vz < 0 ? 8 : 10) + (k % 2), flip: false };
      return { n: k % 4, flip: p.vx < 0 };
    }
    if (p.keeper) return { n: 15, flip: p.team === 1 };
    const toBall = w.ball.x - p.x;
    if (Math.abs(toBall) < 1.3 && w.ball.z < p.z - 1.5) return { n: 12, flip: false };
    if (Math.abs(toBall) < 1.3 && w.ball.z > p.z + 1.5) return { n: 13, flip: false };
    if (w.ball.owner !== p.id && Math.abs(toBall) > 0.5) a.face = toBall > 0 ? 1 : -1;
    return { n: 4, flip: a.face < 0 };
  }
  const CELL = 2.34; // hücrenin dünyadaki boyu: ayakta çocuk ≈ 1.83 m (sahada iyi seçilsin)
  const TUFTS = Array.from({ length: 150 }, (_, i) => ({ x: hill(i * 3 + 1) * 2 * (L + 4) - L - 4, z: hill(i * 7 + 2) * 2 * PW - PW + 0.5, s: 0.17 + hill(i + 11) * 0.2, k: i % 3, flip: i % 2 === 0 }));
  function actors(w, dt, items) {
    for (const p of w.players) {
      const f = frameOf(p, w, dt), tx = atlas(p.kid, kitOf(p));
      const col = f.n % 4, row = Math.floor(f.n / 4), e = 0.5 / 1024;
      const uv = [[col / 4 + e, row / 4 + e], [(col + 1) / 4 - e, row / 4 + e], [(col + 1) / 4 - e, (row + 1) / 4 - e], [col / 4 + e, (row + 1) / 4 - e]];
      items.push({ z: p.z, draw: () => D.stand(tx, p.x, p.z, CELL, CELL, { uv, flip: f.flip, ay: 246 / 256, y: f.hop || 0 }) });
    }
    const b = w.ball;
    ballSpin += Math.hypot(b.vx, b.vz) * dt * 3 * (b.vx < 0 ? -1 : 1);
    const cs = Math.cos(ballSpin), sn = Math.sin(ballSpin), r = 0.19;
    const corner = (dx, dy) => [b.x + (dx * cs - dy * sn) * r, b.y + r + (dx * sn + dy * cs) * r, b.z];
    items.push({ z: b.z + 0.02, draw: () => D.quad(tex.ball, [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)]) });
  }
  function world(time, dt, now) {
    const S = K.S, w = S.w;
    const b = w.ball, half = (VW / 2) * 22 / cam.f, lim = Math.max(0, L + 2.8 - half);
    let target = b.x + b.vx * 0.22;
    if (w.drill?.id === 4) target = (b.x + L) / 2 + 1;
    if (w.drill?.id === 1) target = (w.players[0].x * 2 + w.drill.mark.x) / 3;
    cam.cx += (Math.max(-lim, Math.min(lim, target)) - cam.cx) * Math.min(1, dt * 3.2);
    cam.camZ += (22 + Math.max(-PW, Math.min(PW, b.z)) * 0.42 - cam.camZ) * Math.min(1, dt * 2.4);
    D.begin(VW, VH, cam);
    scenery(time);
    // yerdeki gölgeler ve halkalar
    for (const p of w.players) D.flat(tex.shadow, p.x + 0.12, p.z, p.act === 'slide' || p.act === 'down' ? 1.9 : 1.15, 0.6);
    D.flat(tex.shadow, b.x, b.z, 0.55 / (1 + b.y * 0.25), 0.34 / (1 + b.y * 0.25));
    if (w.ctl !== null) { const p = w.players[w.ctl]; D.flat(tex.ringGold, p.x, p.z, 1.5, 1.5); }
    const mate = passTarget(w);
    if (mate) D.flat(tex.ringGold, mate.x, mate.z, 1.2, 1.2, { alpha: 0.75 });
    rings = rings.filter((q) => now - q.at < 1100);
    for (const q of rings) { const k = (now - q.at) / 1100, s = 2.2 - k; D.flat(tex.ringGold, q.x, q.z, s, s, { alpha: 1 - k * k }); }
    const items = [];
    for (const q of TUFTS) if (Math.abs(q.x - cam.cx) < half + 8) items.push({ z: q.z, draw: () => D.stand(tex.tuft[q.k], q.x, q.z, q.s * 1.6, q.s, { flip: q.flip }) });
    const Dr = w.drill;
    if (Dr?.id === 1) {
      if (Dr.stage === 'git') { const s = 2.6 + (reduced ? 0 : Math.sin(time * 4) * 0.18); D.flat(tex.ringWhite, Dr.mark.x, Dr.mark.z, s, s); }
      if (Dr.cone) { D.flat(tex.shadow, Dr.cone.x, Dr.cone.z, 0.9, 0.5); items.push({ z: Dr.cone.z, draw: () => D.stand(tex.cone, Dr.cone.x, Dr.cone.z, 0.64, 0.8) }); }
    }
    goalParts(-1, items); goalParts(1, items);
    actors(w, dt, items);
    items.sort((a, c) => a.z - c.z);
    for (const it of items) it.draw();
    foreground(time);
    marks(w, mate, now, dt);
  }
  function foreground(time) {
    D.stand(tex.rug, -15, 11.2, (1.35 * tex.rug.w) / tex.rug.h, 1.35);
    D.stand(tex.hedge, 13, 11.6, (1.1 * tex.hedge.w) / tex.hedge.h, 1.1);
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
  function bubble(x, y, text, size) {
    g.save(); g.translate(x, y); g.rotate(-0.06);
    g.font = `800 ${size}px "Atkinson Hyperlegible Next", sans-serif`;
    const w = g.measureText(text).width + size * 0.9, h = size * 1.45;
    g.fillStyle = '#fbf3df'; g.strokeStyle = '#17233f'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(0, -h, w / 2, h / 2, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-8, -h * 0.56); g.lineTo(0, 0); g.lineTo(9, -h * 0.56); g.fill();
    g.beginPath(); g.moveTo(-8, -h * 0.53); g.lineTo(0, 0); g.lineTo(9, -h * 0.53); g.stroke();
    g.fillStyle = '#17233f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, -h + 2);
    g.restore();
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
    if (w.ctl !== null) { const p = w.players[w.ctl], at = D.project(p.x, 2.0, p.z); triangle(at.x, at.y + (reduced ? 0 : Math.sin(now / 220) * 3), 12, '#ffd326'); }
    if (mate) { const at = D.project(mate.x, 2.05, mate.z); bubble(at.x, at.y, t('ui.passBubble'), 24); }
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
      g.font = '800 20px "Atkinson Hyperlegible Next", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom';
      const word = t(gold ? 'ui.gold' : late ? 'ui.late' : 'ui.wait');
      g.lineWidth = 5; g.strokeStyle = '#17233f'; g.strokeText(word, at.x, y - 7); g.fillStyle = '#fff'; g.fillText(word, at.x, y - 7);
    }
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
  function titleScene(time, now) {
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
  function loop(now) {
    const raw = now - last; last = now;
    frames.push(raw); if (frames.length > 1200) frames.shift();
    const dt = Math.min(0.1, raw / 1000);
    clockT += dt;
    const S = K.S;
    if (!FAST && S.w && !paused && !document.hidden && (S.screen === 'drill' || S.screen === 'match')) {
      acc += dt * (slow && S.screen === 'drill' ? 0.55 : 1);
      let n = 0;
      while (acc >= SAHA.DT && n < 6) { R.tik(S, readInput()); for (const id of BUTTONS) pulse[id] = false; acc -= SAHA.DT; n += 1; effects(); }
      if (n === 6) acc = 0;
    } else acc = 0;
    effects();
    const sig = signature();
    if (sig !== shown) { shown = sig; relay(); save(); render(); }
    else if (S.screen === 'match') syncControls();
    if (S.w) world(clockT, dt, now); else titleScene(clockT, now);
    if (toastUntil && now > toastUntil) { toastUntil = 0; toastEl.className = toastEl.className.replace('show', '').trim(); }
    SES.music(!S.w || S.screen === 'match'); SES.tick();
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ kabuk
  function snapCamera() { const w = K.S.w; cam.cx = w ? Math.max(-9, Math.min(9, w.ball.x)) : 0; cam.camZ = 22; anim.clear(); trails = []; rings = []; }
  K.on((ev, action) => {
    lastAction = ev === 'step' ? action.id : null;
    if (ev !== 'step') paused = false;
    if (ev !== 'step' || ['level-1', 'level-4', 'sonraki', 'devam', 'tekrar', 'geri', 'mac-kolay', 'mac-orta', 'mac-zor'].includes(action.id)) {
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
    if (p.savedSnapshot) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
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

  K.api.structureWitness = () => R.structureWitness();
  window.__GA__ = K.api;
  resize();
  K.api.reset(Number(params.get('seed')) || (FAST ? 1 : 1 + (Date.now() % 100000)));
  render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  requestAnimationFrame(loop);
})();
