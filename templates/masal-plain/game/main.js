// __TITLE__ (__GAME_ID__) — görünüm. Kurallar rules.js'te; görünüm durumu okur, eylemleri kernel'e iletir.
// GAME_CONTRACT.md v1 iskelesi. Ortak kısımlar: defter (seçenek/alan/tuş takımı), HUD, araçlar, ses, köprü+kayıt,
// birleştirilmiş çizim, doğrulama tanığı, tablet kamera kutusu. YAZAR NOTU: drawWorld() ve layoutHotspots()
// konuya özgü dünyayı çizer; öğrenme mekaniği dünyada olmalı (yalnız test + dekor yetmez, CLAUDE.md §2).
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage');
  const g = canvas.getContext('2d');
  const hot = $('hotspots');
  const book = $('notebook');
  const fb = $('feedback');
  const tools = $('tools');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };

  // ------------------------------------------------------------ ses (WebAudio sentez; dosya/lisans yok)
  let muted = params.has('mute');
  let ac = null;
  const tone = (f, d = 0.12, type = 'sine', v = 0.16, delay = 0) => {
    if (muted || FAST) return;
    try {
      ac = ac || new AudioContext();
      const o = ac.createOscillator(), gn = ac.createGain(); const t0 = ac.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t0);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v, t0 + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch { /* ses yoksa sessiz devam */ }
  };
  const sfx = {
    ok: () => { tone(784, 0.12); tone(1046, 0.18, 'sine', 0.14, 0.09); },
    warn: () => tone(196, 0.22, 'triangle', 0.12),
    key: () => tone(520, 0.04, 'sine', 0.05),
    bell: () => { tone(1318, 0.5, 'sine', 0.1); tone(1760, 0.6, 'sine', 0.05, 0.02); },
  };
  const muteBtn = $('mute');
  const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn'); };
  muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
  syncMute();

  // ------------------------------------------------------------ kamera: dünya bölgesi, panellerin dışındaki kutuya sığar
  const WORLD = { w: 1600, h: 900 };
  const cam = { s: 1, ox: 0, oy: 0, W: 0, H: 0, box: { x: 0, y: 0, w: 1, h: 1 } };
  let dirty = true;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cam.W = innerWidth; cam.H = innerHeight;
    canvas.width = Math.round(cam.W * dpr); canvas.height = Math.round(cam.H * dpr);
    canvas.style.width = `${cam.W}px`; canvas.style.height = `${cam.H}px`;
    const portrait = cam.H > cam.W;
    const region = portrait ? { x: 0, y: 130, w: 1000, h: 770 } : { x: 0, y: 60, w: 1000, h: 840 };
    const box = portrait
      ? { x: 0, y: 112, w: cam.W, h: Math.max(200, cam.H - 70 - 0.4 * cam.H - 84 - 112) }
      : { x: 0, y: 0, w: cam.W * 0.64 - 8, h: cam.H - 70 - 84 };
    cam.box = box;
    cam.s = Math.min(box.w / region.w, box.h / region.h);
    cam.ox = box.x + (box.w - region.w * cam.s) / 2 - region.x * cam.s;
    cam.oy = box.y + (box.h - region.h * cam.s) / 2 - region.y * cam.s;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }
  const toScreen = (x, y) => ({ x: cam.ox + x * cam.s, y: cam.oy + y * cam.s });

  // ------------------------------------------------------------ dünya (YER TUTUCU: konuya özgü çiz)
  let pulse = null;
  function drawWorld(now) {
    const S = K.S;
    g.clearRect(0, 0, cam.W, cam.H);
    g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, cam.W, cam.H);
    g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
    g.fillStyle = '#c9a46a'; g.fillRect(0, 640, WORLD.w, 260); // tezgâh
    const { a, b } = R.task(S).data;
    const bob = reduced.matches ? 0 : Math.sin(now / 420) * 3; // canlı dünya: hafif salınım
    if (a && b) { // örnek: a grup × b nesne
      for (let i = 0; i < a; i++) {
        const gx = 120 + (i % 3) * 270, gy = 200 + Math.floor(i / 3) * 190 + (i % 2 ? bob : -bob);
        g.fillStyle = '#fff7e6'; g.beginPath(); g.roundRect(gx, gy, 230, 170, 26); g.fill();
        for (let j = 0; j < b; j++) { g.fillStyle = '#d0613b'; g.beginPath(); g.arc(gx + 40 + (j % 3) * 70, gy + 50 + Math.floor(j / 3) * 70, 24, 0, 7); g.fill(); }
      }
    }
    if (pulse && !reduced.matches) {
      const k = Math.min(1, (now - pulse.start) / 600);
      g.globalAlpha = 1 - k; g.strokeStyle = pulse.kind === 'ok' ? '#2f7d32' : '#c0392b'; g.lineWidth = 12;
      g.strokeRect(20, 80, 960, 800); g.globalAlpha = 1; if (k >= 1) pulse = null; else dirty = true;
    }
    g.restore();
  }
  // Dünyadaki eylemler: seçim adımında seçenekler tezgâhtaki tabelalardır (panel düğmesi değil).
  // YAZAR NOTU: konuya özgü nesneleri (parçalar, araçlar, hedefler) burada hotspot olarak yerleştir (≥48 px, örtüşmesiz).
  const SIGN = { y: 700, h: 150, gap: 40, x0: 40, x1: 960 };
  function layoutHotspots(S, legal) {
    hot.replaceChildren();
    if (S.done) return;
    const st = R.step(S);
    if (st.kind !== 'choice') return;
    const ids = new Set(legal.map((a) => a.id));
    const vars = R.task(S).data;
    const n = st.options.length; const w = (SIGN.x1 - SIGN.x0 - SIGN.gap * (n - 1)) / n;
    const box = cam.box; const pad = 8;
    const q = document.createElement('p'); q.className = 'world-q';
    q.textContent = t(st.prompt.key, { ...vars, ...(st.prompt.vars || {}) });
    if (!S.served && S.li === 0 && S.si === 0) q.dataset.gaPrompt = 'pick';
    const qp = toScreen(SIGN.x0, SIGN.y - 12);
    q.style.left = `${Math.max(box.x + pad, qp.x)}px`; q.style.bottom = `${cam.H - qp.y}px`;
    q.style.maxWidth = `${Math.min(box.w - 2 * pad, (SIGN.x1 - SIGN.x0) * cam.s)}px`;
    hot.append(q);
    st.options.forEach((o, i) => {
      const p0 = toScreen(SIGN.x0 + i * (w + SIGN.gap), SIGN.y);
      const b = button(`pick-${o.id}`, 'sign', t(o.text, vars), hot);
      b.disabled = !ids.has(`pick-${o.id}`);
      b.style.left = `${p0.x}px`; b.style.top = `${p0.y}px`;
      b.style.width = `${Math.max(120, w * cam.s)}px`; b.style.minHeight = `${Math.max(56, SIGN.h * cam.s)}px`;
    });
  }

  // ------------------------------------------------------------ defter
  function button(action, cls, label, parent) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; if (action) b.dataset.gaAction = action;
    if (label !== null) b.textContent = label;
    parent.append(b); return b;
  }
  function renderNotebook(S, legal) {
    book.replaceChildren();
    if (S.done) { const p = document.createElement('p'); p.className = 'prompt'; p.textContent = t('ending.won'); book.append(p); return; }
    const ids = new Set(legal.map((a) => a.id));
    const T = R.task(S); const st = R.step(S); const vars = T.data;
    const h = document.createElement('h2'); h.textContent = t(`phase.${R.level(S).phase}`); book.append(h);
    if (st.kind === 'choice') {
      const p = document.createElement('p'); p.className = 'prompt'; p.textContent = t('ui.pickInWorld'); book.append(p);
      return;
    }
    const rows = R.visibleFields(S);
    const list = document.createElement('div'); list.className = 'rows';
    for (const f of rows) {
      const row = document.createElement('div');
      row.className = 'row' + (S.fieldOk[f.id] ? ' ok' : '') + (S.focus === f.id ? ' focus' : '');
      const lab = document.createElement('span'); lab.className = 'lab'; lab.textContent = t(f.label, { ...vars, ...(f.vars || {}) });
      row.append(lab);
      if (ids.has(`focus-${f.id}`)) button(`focus-${f.id}`, 'val', S.values[f.id] || '…', row);
      else { const v = document.createElement('span'); v.className = 'val'; v.textContent = S.values[f.id] || (S.focus === f.id ? '▍' : '…'); row.append(v); }
      list.append(row);
    }
    book.append(list);
    if (S.focus) {
      const pad = document.createElement('div'); pad.className = 'keypad'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', t('ui.keypad'));
      for (const k of [7, 8, 9, 4, 5, 6, 1, 2, 3]) button(`key-${k}`, 'key', String(k), pad).setAttribute('aria-keyshortcuts', String(k));
      const del = button('key-del', 'key', '⌫', pad); del.setAttribute('aria-label', t('ui.del')); del.setAttribute('aria-keyshortcuts', 'Backspace');
      button('key-0', 'key', '0', pad).setAttribute('aria-keyshortcuts', '0');
      const chk = button('check', 'key check', t('ui.check'), pad); chk.setAttribute('aria-keyshortcuts', 'Enter');
      if (S.li === 0 && S.ti === 0) chk.dataset.gaPrompt = 'check';
      book.append(pad);
    } else if (ids.has('check')) button('check', 'key check wide', t('ui.check'), book);
  }

  // ------------------------------------------------------------ HUD, araçlar, harita
  let lastAction = null;
  function renderHud(S) {
    const lv = R.level(S);
    $('level').textContent = t('hud.level', { n: lv.n, unit: lv.unit, phase: t(`phase.${lv.phase}`) });
    $('goal').textContent = t(`goal.unit${lv.unit}`);
    $('progress').textContent = t('hud.task', { i: Math.min(S.ti + 1, lv.count), n: lv.count });
    const f = S.feedback || { key: 'fb.start', tone: 'info' };
    fb.textContent = t(f.key, { ...R.task(S).data, ...(f.vars || {}) });
    fb.dataset.tone = f.tone;
    if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;
    const won = K.api.status() === 'won';
    $('result').hidden = !won; $('result').textContent = t('ending.won');
    const end = $('end-actions'); end.replaceChildren();
    if (won) {
      const retry = button(null, 'ga-button', t('ui.again'), end);
      retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart');
    }
  }
  function renderTools(S, legal) {
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (ids.has('hint')) button('hint', 'ga-button tool', t('ui.hint', { n: S.taskHint }), tools);
    button('listen', 'ga-button tool', t('ui.listen'), tools);
    button(null, 'ga-button tool', t('ui.map'), tools).addEventListener('click', openMap);
  }
  const mapDlg = $('map');
  function openMap() {
    const S = K.S; const list = $('map-list'); list.replaceChildren();
    for (const [i, l] of R.LEVELS.entries()) {
      const b = button(null, 'opt', `${l.n}. ${t(`phase.${l.phase}`)} — ${t(`goal.unit${l.unit}`)}${S.completed[l.id] ? ' ✓' : ''}`, list);
      b.disabled = i > S.unlocked;
      b.addEventListener('click', () => { jump(i); mapDlg.close(); });
    }
    mapDlg.showModal();
  }
  $('map-close').addEventListener('click', () => mapDlg.close());
  function jump(li) {
    const snap = K.api.snapshot();
    if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); render(); }
  }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  function save() {
    if (!bridge.embedded) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250);
  }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    if (p.savedSnapshot) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
    render();
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

  // ------------------------------------------------------------ eylem
  function onStep(action) {
    const S = K.S; const id = action.id; lastAction = id;
    if (id.startsWith('key-')) sfx.key();
    if ((S.events || []).some((e) => e.type === 'served')) { sfx.bell(); pulse = { kind: 'ok', start: performance.now() }; }
    else if (S.feedback?.tone === 'ok') sfx.ok();
    if (S.feedback?.tone === 'warn') { sfx.warn(); pulse = { kind: 'warn', start: performance.now() }; }
    relay(S.events); save();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  // Fiziksel klavye (tablet klavye kılıfı): rakam, Backspace, Enter ekrandaki tuş takımını yansıtır.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const id = /^[0-9]$/.test(e.key) ? `key-${e.key}` : e.key === 'Backspace' ? 'key-del' : e.key === 'Enter' ? 'check' : null;
    if (id && K.api.legalActions().some((a) => a.id === id)) { e.preventDefault(); K.api.step(id); }
  });
  function render() {
    const S = K.S; const legal = K.api.legalActions();
    layoutHotspots(S, legal); renderNotebook(S, legal); renderTools(S, legal); renderHud(S);
    dirty = true;
  }
  // Ardışık adımlar (ajan, geri yükleme) tek çizimde birleşir.
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else lastAction = null; scheduleRender(); });
  // Doğrulama kancası (oyuncu denetimlerinde yok): bu tohum için baştan sona doğru eylem dizisi.
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: '__GAME_ID__', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  addEventListener('resize', () => { resize(); render(); });
  resize(); render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    if (dirty || pulse || !reduced.matches) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
