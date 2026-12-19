// Şehir Mimarı (G06-01-17) — görünüm. Kurallar rules.js'te; görünüm durumu okur, eylemleri kernel'e iletir.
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

  // ------------------------------------------------------------ görünüm: 3D ana görünüm (view3d.js, Three.js r187 + GLTFLoader),
  // WebGL yoksa / bağlam kaybında / ?view=2d ile 2D yedek (aynı model, üstten ızgara). Eylemler her iki görünümde aynı DOM düğmeleri.
  const V3 = { want: params.get('view') !== '2d', api: null, reason: '' };
  const on3d = () => !!(V3.api && V3.api.ok);
  const box = { x: 0, y: 0, w: 1, h: 1 };
  let dirty = true;
  function setViewAttr() { document.documentElement.dataset.view = on3d() ? '3d' : '2d'; if (V3.reason) document.documentElement.dataset.view3dFallback = V3.reason; }
  async function start3d() {
    if (!V3.want) return;
    try {
      const m = await import('./view3d.js');
      const api = m.create({ container: $('world'), reduced, fast: FAST, quality: params.get('quality'),
        onFail: (why) => { if (V3.api) try { V3.api.dispose(); } catch { /* yedek */ } V3.api = null; V3.reason = why; setViewAttr(); render(); },
        requestDraw: () => { dirty = true; render(); }, onCamera: () => reposition(),
        onTap: (id) => { const b = [...document.querySelectorAll('[data-ga-action]')].find((x) => x.dataset.gaAction === id); if (b && !b.disabled && !document.querySelector('dialog[open]')) b.click(); } });
      if (api.ok) { V3.api = api; api.resize(box); } else V3.reason = api.reason;
    } catch (e) { V3.reason = `load: ${(e && e.message) || e}`; }
    setViewAttr(); render();
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = innerWidth, H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const portrait = H > W;
    const top = ($('hud').getBoundingClientRect().bottom || 60) + 6;
    const fbTop = $('feedback').getBoundingClientRect().top || H - 160;
    Object.assign(box, portrait ? { x: 0, y: top, w: W, h: Math.max(160, fbTop - top - 6) } : { x: 0, y: top, w: W - book.getBoundingClientRect().width - 24, h: Math.max(160, fbTop - top - 6) });
    if (V3.api) V3.api.resize(box);
    dirty = true;
  }

  // Görünüm modeli: kurallar durumundan hücre renkleri, kesim çizgileri, çit, bina sayısı (doğruluk öğeleri hep buradan).
  function worldModel(S) {
    const T = R.task(S); const d = T.data; const st = R.step(S); const W = d.W, H = d.H;
    const cells = new Array(W * H).fill('soil');
    const set = (fn, v) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (fn(i, j)) cells[j * W + i] = v; };
    const inNotch = (i, j) => d.shape === 'L' && i >= W - d.nw && j < d.nh;
    const inPool = (i, j) => d.shape === 'pool' && i >= d.px && i < d.px + d.pw && j >= d.py && j < d.py + d.ph;
    const inA = (i, j) => d.cut && !inNotch(i, j) && (d.cutDir === 'v' ? i < d.cutAt : j < d.cutAt);
    const inB = (i, j) => d.cut && !inNotch(i, j) && !inA(i, j);
    const ok = S.fieldOk;
    set(inNotch, 'none'); set(inPool, 'pool');
    if (d.cut) { set(inA, 'a'); set(inB, 'b'); }
    if (st.kind === 'tile') set((i, j) => j < S.rows, 'grass');
    if (d.shape === 'rect' && (ok.area || st.kind === 'field')) { if (st.kind === 'field' && R.level(S).phase === 'model') set(() => true, 'grass'); if (ok.area) set(() => true, 'grass'); }
    if (ok.a) set(inA, 'grass'); if (ok.b) set(inB, 'grass');
    if (ok.total) set((i, j) => !inNotch(i, j), 'grass');
    if (ok.grass) set((i, j) => !inPool(i, j), 'grass');
    const e = S.lastError?.code; let fence = false;
    if (e === 'E_PERIMETER') fence = true;
    else if (e === 'E_ADD_SIDES') { set(() => true, d.shape === 'pool' ? 'soil' : 'soil'); set((i, j) => j === H - 1 || i === 0, 'grass'); set(inNotch, 'none'); set(inPool, 'pool'); }
    else if (e === 'E_BOUNDING_BOX') set((i, j) => true, 'spill');
    else if (e === 'E_HOLE_IGNORED') { set((i, j) => !inPool(i, j), 'grass'); set(inPool, 'spill'); }
    else if (e === 'E_HOLE_ADDED') { set(() => true, 'grass'); set(inPool, 'warn'); }
    else if (e === 'E_PIECE_ONLY' && d.cut) { set(inA, 'grass'); set(inB, 'warn'); }
    else if (e === 'E_PIECE_ONLY') { set((i, j) => !inNotch(i, j) && (i < W - d.nw), 'grass'); set((i, j) => i >= W - d.nw && !inNotch(i, j), 'warn'); }
    else if (e === 'E_CALC') { const f = S.lastError.step; set(f === 'a' ? inA : f === 'b' ? inB : f === 'pool' ? inPool : f === 'grass' ? (i, j) => !inPool(i, j) : (i, j) => !inNotch(i, j) && cells[j * W + i] !== 'grass', 'hot'); }
    if (st.kind === 'field' && !e) { // odak: hangi bölgenin siparişi yazılıyor
      if (S.focus === 'a') set((i, j) => inA(i, j) && !ok.a, 'hot');
      if (S.focus === 'b') set((i, j) => inB(i, j) && !ok.b, 'hot');
    }
    const cuts = st.kind === 'cut' ? st.cuts.map((c) => ({ ...c, action: `cut-${c.id}`, state: S.badCut === c.id ? 'bad' : '' })) : d.cut ? [{ dir: d.cutDir, at: d.cutAt, state: 'ok' }] : [];
    return { plot: d, cells, cuts, fence, built: S.built.length, cheer: S.built.length, counting: st.kind === 'field', tapRow: st.kind === 'tile' ? S.rows : null };
  }
  // ızgara köşesi (cx, cy) → ekran pikseli (3D'de kamera izdüşümü, 2D'de üstten ölçek)
  function grid2d(d) { const s = Math.min(box.w / (d.W + 2.4), box.h / (d.H + 2.4)); return { s, ox: box.x + (box.w - d.W * s) / 2, oy: box.y + (box.h - d.H * s) / 2 }; }
  function project(d, cx, cy) { if (on3d()) return V3.api.project(cx, cy, 0.14); const m = grid2d(d); return { x: m.ox + cx * m.s, y: m.oy + cy * m.s }; }

  const FILL = { soil: '#d8b98b', grass: '#5cae4c', pool: '#3e9ad6', a: '#f2d37a', b: '#bfe0f2', hot: '#ffe066', warn: '#e4685a', spill: '#9fd36a' };
  let pulse = null;
  function drawWorld(now) {
    const S = K.S; const M = worldModel(S);
    if (on3d()) { g.clearRect(0, 0, innerWidth, innerHeight); V3.api.update(M); return; }
    const d = M.plot; const m = grid2d(d);
    g.fillStyle = '#9ccc78'; g.fillRect(0, 0, innerWidth, innerHeight);
    g.fillStyle = '#5b5f66'; g.fillRect(0, m.oy + (d.H + 0.6) * m.s, innerWidth, m.s * 0.9);
    for (let j = 0; j < d.H; j++) for (let i = 0; i < d.W; i++) {
      const c = M.cells[j * d.W + i]; if (c === 'none') { g.fillStyle = '#5b5f66'; g.fillRect(m.ox + i * m.s, m.oy + j * m.s, m.s, m.s); continue; }
      g.fillStyle = FILL[c] || FILL.soil; g.fillRect(m.ox + i * m.s + 1.5, m.oy + j * m.s + 1.5, m.s - 3, m.s - 3);
    }
    g.lineWidth = 4;
    for (const c of M.cuts) {
      g.strokeStyle = c.state === 'bad' ? '#d93b2b' : c.state === 'ok' ? '#1f7a33' : '#ffffff'; g.setLineDash([10, 6]); g.beginPath();
      if (c.dir === 'v') { g.moveTo(m.ox + c.at * m.s, m.oy); g.lineTo(m.ox + c.at * m.s, m.oy + d.H * m.s); } else { g.moveTo(m.ox, m.oy + c.at * m.s); g.lineTo(m.ox + d.W * m.s, m.oy + c.at * m.s); }
      g.stroke(); g.setLineDash([]);
    }
    if (M.fence) { g.strokeStyle = '#7a4b1c'; g.lineWidth = 7; g.strokeRect(m.ox - 3, m.oy - 3, d.W * m.s + 6, d.H * m.s + 6); }
    if (pulse && !reduced.matches) { const k = Math.min(1, (now - pulse.start) / 600); g.globalAlpha = 1 - k; g.strokeStyle = pulse.kind === 'ok' ? '#2f7d32' : '#c0392b'; g.lineWidth = 10; g.strokeRect(box.x + 6, box.y + 6, box.w - 12, box.h - 12); g.globalAlpha = 1; if (k >= 1) pulse = null; }
  }
  // Dünyadaki eylemler (≥48 px DOM düğmeleri; 3D'de izdüşümle sahnedeki yerine oturur) + kenar uzunluğu etiketleri.
  // Her DOM öğesi bir ızgara noktasına bağlıdır (data-cx/cy); kamera dönünce yalnız konumlar güncellenir.
  function place(el, cx, cy, d) { el.dataset.cx = cx; el.dataset.cy = cy; const p = project(d, cx, cy); el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; }
  function reposition() { if (!K.S || K.S.done) return; const d = R.task(K.S).data; for (const el of hot.children) if (el.dataset.cx) place(el, +el.dataset.cx, +el.dataset.cy, d); declutter(); }
  // Ekran uzayında etiketi tutamaçtan uzağa it (küçük ekranda 1 m ≈ 35 px; etiket ve ✂ çakışmasın).
  function declutter() {
    const btns = [...hot.querySelectorAll('.cut-btn, .row-btn')].map((b) => b.getBoundingClientRect());
    for (const el of hot.querySelectorAll('.dim')) for (let it = 0; it < 3; it++) {
      const r = el.getBoundingClientRect(); const hit = btns.find((b) => r.left < b.right + 4 && r.right > b.left - 4 && r.top < b.bottom + 4 && r.bottom > b.top - 4);
      if (!hit) break;
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, bx = (hit.left + hit.right) / 2, by = (hit.top + hit.bottom) / 2;
      const dx = cx - bx, dy = cy - by;
      if (Math.abs(dx) / (r.width + hit.width) >= Math.abs(dy) / (r.height + hit.height)) el.style.left = `${parseFloat(el.style.left) + Math.sign(dx || -1) * ((r.width + hit.width) / 2 + 6 - Math.abs(dx))}px`;
      else el.style.top = `${parseFloat(el.style.top) + Math.sign(dy || 1) * ((r.height + hit.height) / 2 + 6 - Math.abs(dy))}px`;
    }
  }
  function layoutHotspots(S, legal) {
    hot.replaceChildren();
    if (S.done) return;
    const T = R.task(S); const d = T.data; const st = R.step(S); const ids = new Set(legal.map((a) => a.id));
    const label = (cx, cy, n, cls = '') => { const el = document.createElement('span'); el.className = `dim ${cls}`; el.textContent = t('ui.sideLabel', { n }); hot.append(el); place(el, cx, cy, d); };
    // Kenar etiketleri kesim tutamaçlarından uzak dursun: tutamaçlar parsel kenarında, etiketler bir adım dışarıda.
    const side = {}; if (st.kind === 'cut') for (const dir of ['v', 'h']) st.cuts.filter((c) => c.dir === dir).sort((a, b) => a.at - b.at).forEach((c, k) => { side[c.id] = k; });
    const hc = st.kind === 'cut' ? st.cuts.filter((c) => c.dir === 'h').map((c) => c.at) : [];
    const vc = st.kind === 'cut' ? st.cuts.filter((c) => c.dir === 'v').map((c) => c.at) : [];
    const far = (cands, xs) => cands.reduce((b, x) => (Math.min(...xs.map((a) => Math.abs(a - x)), 9) > Math.min(...xs.map((a) => Math.abs(a - b)), 9) ? x : b));
    label(far([d.W / 2, d.W / 4, (3 * d.W) / 4], vc), d.H + 0.75, d.W); label(-1.5, far([d.H / 2, 0.5, d.H / 2 - 0.5, d.H / 2 + 0.5], hc), d.H);
    if (d.shape === 'L') { label((d.W - d.nw) / 2, -0.55, d.W - d.nw); label(d.W + 0.75, d.nh + (d.H - d.nh) / 2, d.H - d.nh); label(d.W - d.nw / 2, d.nh - 0.45, d.nw, 'in'); label(d.W - d.nw - 0.6, d.nh / 2, d.nh, 'in'); }
    if (d.shape === 'pool') { label(d.px + d.pw / 2, d.py + d.ph + 0.35, d.pw, 'in'); label(d.px - 0.45, d.py + d.ph / 2, d.ph, 'in'); }
    if (st.kind === 'tile' && ids.has('lay-row')) {
      const bt = button('lay-row', 'row-btn', t('ui.layRow'), hot); place(bt, d.W / 2, S.rows + 0.5, d);
      if (!S.served) bt.dataset.gaPrompt = S.rows === 0 ? 'lay-row' : 'lay';
    }
    if (st.kind === 'cut') for (const c of st.cuts) { // tutamaç kesim şeridinin parsel kenarındaki ucunda
      const id = `cut-${c.id}`; if (!ids.has(id)) continue;
      const bt = button(id, `cut-btn${S.badCut === c.id ? ' bad' : ''}`, '✂', hot);
      bt.setAttribute('aria-label', t('ui.cutHere'));
      const alt = (side[c.id] || 0) === 1; // aynı yöndeki 2. şeridin tutamacı karşı kenarda (çakışmaz)
      if (c.dir === 'v') place(bt, c.at, alt ? -0.5 : d.H + 0.5, d); else place(bt, alt ? d.W + 0.5 : -0.5, c.at, d);
    }
    declutter();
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
    if (st.kind === 'tile' || st.kind === 'cut') {
      const p = document.createElement('p'); p.className = 'prompt'; p.textContent = t(st.kind === 'tile' ? 'ui.tileInWorld' : 'ui.cutInWorld'); book.append(p);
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
    if (on3d()) button(null, 'ga-button tool', t('ui.resetCam'), tools).addEventListener('click', () => V3.api && V3.api.resetCamera());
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
    renderNotebook(S, legal); renderTools(S, legal); renderHud(S); resize(); if (on3d()) V3.api.update(worldModel(S)); layoutHotspots(S, legal);
    dirty = true;
  }
  // Ardışık adımlar (ajan, geri yükleme) tek çizimde birleşir.
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else lastAction = null; scheduleRender(); });
  // Doğrulama kancası (oyuncu denetimlerinde yok): bu tohum için baştan sona doğru eylem dizisi.
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: 'G06-01-17', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  addEventListener('resize', () => { resize(); render(); });
  resize(); render(); setViewAttr();
  window.__G17__ = { view: () => (on3d() ? '3d' : '2d'), stats: () => (V3.api ? V3.api.stats() : null), ready: () => (V3.api ? V3.api.ready : Promise.resolve()), reason: () => V3.reason };
  start3d();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    if (on3d() ? dirty : (dirty || pulse)) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
