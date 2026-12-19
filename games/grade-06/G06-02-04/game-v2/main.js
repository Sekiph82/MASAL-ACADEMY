// Kuvvet Arenası v2 (G06-02-04) — görünüm denetleyicisi. Kurallar rules.js'te (saf); bu dosya durumu okur, eylemleri
// kernel'e iletir. Kalıp: G06-01-17 Şehir Mimarı main.js (ses, 3D başlatma/yedek, köprü+kayıt, dünya izdüşümlü DOM
// hedefleri). Öğrenme mekaniği dünyada: tutamaç sürükle (ok boyu = N), zıt blokları eşle, bileşke okunu kur, BIRAK.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const C = window.KA_V2_CONTENT;
  const { worldPoint, GEOM, COL } = await import('./geom.js');
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage'); const g = canvas.getContext('2d');
  const hot = $('hotspots'); const book = $('notebook'); const fb = $('feedback'); const tools = $('tools');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };

  // ------------------------------------------------------------ ses (WebAudio sentez; dosya/lisans yok)
  let muted = params.has('mute'); let ac = null;
  const tone = (f, d = 0.12, type = 'sine', v = 0.16, delay = 0, f2 = null) => {
    if (muted || FAST) return;
    try {
      ac = ac || new AudioContext();
      const o = ac.createOscillator(), gn = ac.createGain(); const t0 = ac.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v, t0 + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch { /* ses yoksa sessiz devam */ }
  };
  const sfx = {
    tick: () => tone(660, 0.04, 'square', 0.04),
    pop: (k) => tone(880 + k * 40, 0.08, 'sine', 0.08, k * 0.17),
    whistle: () => { tone(2100, 0.35, 'sine', 0.08, 0, 2300); tone(2350, 0.3, 'sine', 0.05, 0.05); },
    slide: () => tone(220, 1.6, 'triangle', 0.05, 0.4, 520),
    ok: () => { tone(784, 0.14, 'sine', 0.14, 2.6); tone(1046, 0.18, 'sine', 0.13, 2.72); tone(1318, 0.4, 'sine', 0.1, 2.86); },
    ok0: () => { tone(784, 0.14, 'sine', 0.14); tone(1046, 0.18, 'sine', 0.13, 0.12); },
    hmm0: () => tone(300, 0.3, 'triangle', 0.1),
    crowd: () => { if (muted || FAST) return; try { ac = ac || new AudioContext(); const n = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate); const d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) * 0.25; const src = ac.createBufferSource(); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; const gn = ac.createGain(); gn.gain.value = 0.35; src.buffer = n; src.connect(f).connect(gn).connect(ac.destination); src.start(ac.currentTime + 2.7); } catch { /* yok */ } },
    hmm: () => { tone(330, 0.22, 'triangle', 0.1, 2.6); tone(262, 0.3, 'triangle', 0.1, 2.85); },
  };
  const muteBtn = $('mute');
  const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn'); };
  muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
  syncMute();

  // ------------------------------------------------------------ görünüm: 3D ana görünüm, WebGL yoksa / ?view=2d ile 2D yedek (yandan bakış)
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
        requestDraw: () => { dirty = true; render(); }, onCamera: () => reposition() });
      if (api.ok) { V3.api = api; api.resize(box); } else V3.reason = api.reason;
    } catch (e) { V3.reason = `load: ${(e && e.message) || e}`; }
    setViewAttr(); render();
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); const W = innerWidth, H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const portrait = H > W;
    const top = ($('hud').getBoundingClientRect().bottom || 50) + 4;
    const fbTop = fb.getBoundingClientRect().top || H - 140;
    const nbTop = book.getBoundingClientRect().top || H;
    Object.assign(box, portrait ? { x: 0, y: top, w: W, h: Math.max(160, Math.min(fbTop, nbTop) - top - 6) } : { x: 0, y: top, w: W - book.getBoundingClientRect().width - 20, h: Math.max(160, fbTop - top - 6) });
    if (V3.api) V3.api.resize(box);
    dirty = true;
  }

  // Görünüm modeli (doğruluk öğeleri hep kurallar durumundan)
  function worldModel(S) {
    const T = R.task(S);
    return { taskId: `${T.id}:${S.ti}`, axis: T.axis, teams: !!T.teams, forces: T.forces.map((f, i) => ({ sign: f, val: S.vals[i], target: Math.abs(f) })),
      paired: S.paired, pairs: S.pairs, glow: !R.independent(S) && T.phase !== 'partial', net: S.net, showNet: S.stage === 'net' || S.stage === 'result', result: S.result, stage: S.stage };
  }
  // 2D yedek: yandan bakış (x → yatay, y → dikey; z yok). Aynı worldPoint geometrisi.
  function p2(w) {
    const M = worldModel(K.S); const s = Math.min(box.w / 13, box.h / 7.5);
    const cx = box.x + box.w / 2; const base = box.y + box.h - 30;
    const oy = M.axis === 'y' ? 0 : 1.5;
    return { x: cx + w[0] * s, y: base - (w[1] + oy) * s, s };
  }
  function point(kind, i = 0, v = null) {
    if (on3d()) return V3.api.point(kind, i, v);
    return p2(worldPoint(worldModel(K.S), kind, i, v, 0));
  }

  function drawWorld() {
    if (on3d()) { g.clearRect(0, 0, innerWidth, innerHeight); return; }
    const S = K.S; if (S.done) { g.fillStyle = '#cfe8f6'; g.fillRect(0, 0, innerWidth, innerHeight); return; }
    const M = worldModel(S); const d = S.result && !reduced.matches ? 0 : 0;
    g.fillStyle = '#cfe8f6'; g.fillRect(0, 0, innerWidth, innerHeight);
    const gnd = p2([0, M.axis === 'y' ? 0 : 0, 0]); g.fillStyle = '#eaf5fc'; g.fillRect(0, gnd.y, innerWidth, innerHeight - gnd.y);
    const end = S.result ? R.simulate(S.result.actual, M.axis).end : d;
    const ce = worldPoint(M, 'crate', 0, null, end); const c = p2(ce); const h = GEOM.crate[M.axis].h * c.s;
    g.fillStyle = '#b5773b'; g.fillRect(c.x - h, c.y - h, 2 * h, 2 * h); g.strokeStyle = '#6d4520'; g.lineWidth = 3; g.strokeRect(c.x - h, c.y - h, 2 * h, 2 * h);
    const blocksAt = (from, dir, n, color, ax) => { for (let k = 0; k < n; k++) { const w = ax === 'x' ? [from[0] + dir * (k + 0.5) * GEOM.SX, from[1], 0] : [from[0], from[1] + dir * (k + 0.5) * GEOM.SY, 0]; const q = p2(w); g.fillStyle = color; g.fillRect(q.x - 6, q.y - 6, 12, 12); } };
    M.forces.forEach((f, i) => blocksAt(worldPoint(M, 'app', i, null, end), Math.sign(f.sign), f.val, f.sign > 0 ? COL.pos : COL.neg, M.axis));
    if (M.showNet) blocksAt(worldPoint(M, 'netbase', 0, null, end), Math.sign(M.net), Math.abs(M.net), COL.net, M.axis);
  }

  // ------------------------------------------------------------ dünyaya bağlı DOM hedefleri (izdüşümle yerleşir)
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(action, cls, label, parent) { const b = el('button', cls, label); b.type = 'button'; if (action) b.dataset.gaAction = action; parent.append(b); return b; }
  function anchor(e, kind, i = 0, v = null, dx = 0, dy = 0) { e.dataset.k = kind; e.dataset.i = i; if (v != null) e.dataset.v = v; e.dataset.dx = dx; e.dataset.dy = dy; place(e); hot.append(e); return e; }
  function place(e) { const v = e.dataset.v != null ? +e.dataset.v : null; const p = point(e.dataset.k, +e.dataset.i, v); e.style.left = `${p.x + +e.dataset.dx}px`; e.style.top = `${p.y + +e.dataset.dy}px`; }
  function reposition() { for (const e of hot.children) if (e.dataset.k && !e.classList.contains('dragging')) place(e); keepIn(); }
  /** Ekran kenarına taşan/çekmeceye giren hedefleri görünür sahneye it. */
  function keepIn() {
    for (const e of hot.children) {
      const r = e.getBoundingClientRect(); let dx = 0, dy = 0;
      if (r.left < box.x + 4) dx = box.x + 4 - r.left; else if (r.right > box.x + box.w - 4) dx = box.x + box.w - 4 - r.right;
      if (r.top < box.y + 2) dy = box.y + 2 - r.top; else if (r.bottom > box.y + box.h - 2) dy = box.y + box.h - 2 - r.bottom;
      if (dx || dy) { e.style.left = `${parseFloat(e.style.left) + dx}px`; e.style.top = `${parseFloat(e.style.top) + dy}px`; }
    }
  }
  // Sürükleme: imleç ekranında en yakın değer (0..MAXF ya da −MAXN..MAXN) seçilir; değer değişince kural eylemi gider.
  function dragValue(e, h, kind, i, lo, hi, prefix) {
    e.preventDefault(); h.setPointerCapture?.(e.pointerId); h.classList.add('dragging'); dragging = true;
    const now0 = prefix === 'net' ? K.S.net : K.S.vals[+prefix.slice(1)]; const p0 = point(kind, i, now0); const off = { x: e.clientX - p0.x, y: e.clientY - p0.y }; // tutma payı
    const move = (ev) => {
      let best = null, bd = 1e9; const px = ev.clientX - off.x, py = ev.clientY - off.y;
      for (let k = lo; k <= hi; k++) { const p = point(kind, i, k); const dd = Math.hypot(p.x - px, p.y - py); if (dd < bd) { bd = dd; best = k; } }
      h.style.left = `${ev.clientX}px`; h.style.top = `${ev.clientY}px`;
      const id = `${prefix}=${best}`;
      if (K.api.legalActions().some((a) => a.id === id) && !isCurrent(prefix, best)) { K.api.step(id); }
    };
    const upH = () => { dragging = false; h.classList.remove('dragging'); h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', upH); h.removeEventListener('pointercancel', upH); render(); };
    h.addEventListener('pointermove', move); h.addEventListener('pointerup', upH); h.addEventListener('pointercancel', upH);
  }
  let dragging = false; // sürüklerken hedefler yeniden kurulmaz (işaretçi yakalama kopmasın)
  const running = () => !!(V3.api && V3.api.running());
  // sonuç, sandık koşusu bitene dek gizli kalır (önce izle, sonra oku)
  let shownTok = null; let waitT = 0;
  const waiting = () => { const S = K.S; if (!on3d() || FAST || S.stage !== 'result' || !S.result || S.result.tok === shownTok) return false; if (!waitT) waitT = performance.now(); return true; };
  const isCurrent = (prefix, v) => (prefix === 'net' ? K.S.net === v : K.S.vals[+prefix.slice(1)] === v);
  function layoutHotspots(S, legal) {
    hot.replaceChildren();
    if (S.done) return;
    const ids = new Set(legal.map((a) => a.id)); const T = R.task(S); const M = worldModel(S);
    const x = T.axis === 'x';
    // Dinamometre okumaları (her zaman; bağımsızda tek bilgi kaynağı)
    M.forces.forEach((f, i) => {
      const ok = S.stage === 'setup' && f.val === f.target;
      anchor(el('span', `tag gauge ${f.sign > 0 ? 'pos' : 'neg'}${ok ? ' ok' : ''}`, t('ui.forceLabel', { n: f.val })), 'gauge', i, null, 0, x ? -58 : 0);
    });
    if (S.stage === 'setup') M.forces.forEach((f, i) => {
      const s = Math.sign(f.sign); // tutamaç ok ucunun hemen ötesinde: iki tutamaç 0 N'da bile çakışmaz
      const h = anchor(el('div', `hs handle ${f.sign > 0 ? 'pos' : 'neg'}${f.val === f.target ? ' ok' : ''}`, x ? '⟷' : '↕'), 'tip', i, null, x ? s * 34 : 0, x ? 0 : -s * 34);
      h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t('ui.dragForce')); h.setAttribute('aria-valuenow', f.val); h.setAttribute('aria-valuemin', 0); h.setAttribute('aria-valuemax', R.MAXF);
      h.addEventListener('pointerdown', (e) => dragValue(e, h, 'tip', i, 0, R.MAXF, `f${i}`));
      const pm = anchor(el('div', 'hs pm'), 'gauge', i, null, 0, x ? 6 : 64);
      const mi = button(`f${i}-down`, '', '−', pm); mi.setAttribute('aria-label', t('ui.less'));
      const pl = button(`f${i}-up`, '', '+', pm); pl.setAttribute('aria-label', t('ui.more'));
    });
    if (ids.has('pair')) {
      const small = M.forces[0].val <= M.forces[1].val ? 0 : 1; const big = 1 - small;
      const chip = anchor(button('pair', 'hs chip', t('ui.pair'), hot), 'tip', small, Math.max(1, Math.round(M.forces[small].val / 2)), 0, x ? -44 : 0);
      chip.setAttribute('aria-label', t('ui.pairLabel'));
      chip.addEventListener('pointerdown', (e) => {
        e.preventDefault(); chip.setPointerCapture?.(e.pointerId); const x0 = e.clientX, y0 = e.clientY; let movedFar = false;
        const mv = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { movedFar = true; chip.classList.add('dragging'); chip.style.left = `${ev.clientX}px`; chip.style.top = `${ev.clientY}px`; } };
        const end = (ev) => {
          chip.removeEventListener('pointermove', mv); chip.removeEventListener('pointerup', end); chip.removeEventListener('pointercancel', end); chip.classList.remove('dragging');
          let near = !movedFar;
          if (movedFar) for (let k = 0; k <= M.forces[big].val; k++) { const p = point('tip', big, k); if (Math.hypot(p.x - ev.clientX, p.y - ev.clientY) < 90) near = true; }
          if (near && ev.type === 'pointerup' && K.api.legalActions().some((a) => a.id === 'pair')) K.api.step('pair'); else render();
        };
        chip.addEventListener('pointermove', mv); chip.addEventListener('pointerup', end); chip.addEventListener('pointercancel', end);
      });
      chip.addEventListener('click', (e) => e.stopPropagation()); // eylem pointerup'ta gider (çift adım olmasın); klavye için:
      chip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); K.api.step('pair'); } });
    }
    if (S.stage === 'net') {
      const h = anchor(el('div', 'hs handle net', x ? '⟷' : '↕'), 'net', 0);
      h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t('ui.dragNet')); h.setAttribute('aria-valuenow', S.net);
      h.addEventListener('pointerdown', (e) => dragValue(e, h, 'net', 0, -R.MAXN, R.MAXN, 'net'));
      anchor(el('span', 'tag net', t('ui.netLabel', { n: Math.abs(S.net) })), 'net', 0, null, 0, x ? -50 : 0).style.marginLeft = x ? '0' : '-130px';
      const pm = anchor(el('div', 'hs pm'), 'netbase', 0, null, x ? 0 : 110, x ? -100 : 0);
      const a = button('net-down', '', x ? '◀' : '▼', pm); a.setAttribute('aria-label', t('ui.netLess'));
      const b = button('net-up', '', x ? '▶' : '▲', pm); b.setAttribute('aria-label', t('ui.netMore'));
      anchor(button('release', 'hs big', t('ui.release'), hot), 'crate', 0, null, x ? 0 : -330, x ? 96 : 0);
    }
    if (S.stage === 'explain') { /* yöntem seçenekleri defterde */ }
    if (S.stage === 'result') {
      const id = ids.has('next') ? 'next' : 'retry';
      anchor(button(id, `hs big ${id === 'next' ? 'go' : 'again'}${waiting() ? ' wait' : ''}`, t(`ui.${id}`), hot), 'crate', 0, null, x ? 0 : -240, x ? 96 : 0);
    }
    keepIn();
  }
  // ------------------------------------------------------------ defter (çekmece)
  function renderNotebook(S) {
    book.replaceChildren();
    if (S.done) { if (S.mastered) book.append(el('h2', null, t('ending.cheer'))); book.append(el('p', 'prompt', t(S.mastered ? 'ending.mastered' : 'ending.practice'))); return; }
    const T = R.task(S);
    book.append(el('h2', null, t(`phase.${T.phase}`)));
    const q = C.tasks[T.id] ? C.tasks[T.id].question : t(`vq.${T.id}`);
    book.append(el('p', 'prompt', q));
    if (T.setup === 'student') book.append(el('p', 'team', t(`team.${T.axis}`, { a: Math.abs(T.forces[0]), b: Math.abs(T.forces[1]) })));
    if (S.stage === 'explain') {
      book.append(el('h2', null, t('ui.why')));
      for (const w of R.whyOrder(S)) button(`why-${w}`, 'opt', t(`why.${w}`), book);
      return;
    }
    const steps = el('ol', 'steps'); const order = R.independent(S) ? ['setup', 'pair', 'net', 'release', 'explain'] : ['setup', 'pair', 'net', 'release'];
    const cur = S.stage === 'result' ? 'release' : S.stage;
    for (const st of order) {
      const li = el('li', null, t(`step.${st}`));
      const skip = (st === 'setup' && T.setup !== 'student') || (st === 'pair' && (T.pair === 'none' || (T.pair === 'hint' && !S.paired)));
      const idx = order.indexOf(st), ci = order.indexOf(cur);
      if (skip) li.className = T.setup === 'auto' && st !== 'net' ? 'done' : 'off'; else if (idx < ci || (S.stage === 'result' && S.result.ok)) li.className = 'done'; else if (st === cur) li.className = 'now';
      steps.append(li);
    }
    book.append(steps);
    const lg = el('p', 'legend'); const sw = (c) => { const s = el('span', 'sw'); s.style.background = c; return s; };
    lg.append(sw(COL.pos), sw(COL.neg), sw(COL.net), el('span', null, t('ui.legend')));
    book.append(lg);
    if (S.stage === 'result' && !S.result.ok) book.append(el('p', 'legend', t('ui.ghost')));
  }
  function renderHud(S) {
    $('level').textContent = t('hud.level', { n: C.level.n, title: C.level.title });
    $('progress').textContent = S.done ? '' : t('hud.task', { i: S.ti + 1, n: S.queue.length }); $('progress').hidden = S.done;
    $('mastery').textContent = t('hud.mastery', { k: Math.min(2, S.masteredTasks.length) });
    const f = S.feedback || { key: 'intro.065', tone: 'info' };
    let text = f.key.startsWith('q.') ? (C.tasks[f.key.slice(2)]?.question || t(`vq.${f.key.slice(2)}`)) : t(f.key, f.vars || {});
    if (f.more) text += ` ${t(f.more)}`;
    if (S.stage === 'result' && waiting()) { text = t('ui.watch'); fb.dataset.tone = 'info'; fb.textContent = text; } else { fb.textContent = text; fb.dataset.tone = f.tone; }
    const won = K.api.status() === 'won';
    $('result').hidden = !won; $('result').textContent = won ? '🏆' : '';
    const end = $('end-actions'); end.replaceChildren();
    if (won) { const retry = button(null, 'ga-button tool', t('ui.again'), end); retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart'); }
  }
  function renderTools(S, legal) {
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (ids.has('hint')) button('hint', 'ga-button tool', t('ui.hint', { n: R.maxHint(S) - S.taskHint }), tools);
    button('listen', 'ga-button tool', t('ui.listen'), tools);
    if (on3d()) button(null, 'ga-button tool', t('ui.resetCam'), tools).addEventListener('click', () => V3.api && V3.api.resetCamera());
  }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
  bridge.on('init', (p) => { muted = !!p.muted; syncMute(); if (p.savedSnapshot) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } } render(); });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

  // ------------------------------------------------------------ eylem
  function speak(text) { if (muted || FAST || !('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch { /* sesli okuma yok */ } }
  function onStep(action) {
    const S = K.S; const id = action.id;
    if (id === 'listen') { const T = R.task(S); speak(C.tasks[T.id] ? C.tasks[T.id].question : t(`vq.${T.id}`)); }
    if (id.startsWith('why-')) { if (S.feedback.tone === 'ok') sfx.ok0(); else sfx.hmm0(); }
    if (S.done && V3.api && V3.api.celebrate) V3.api.celebrate();
    if (/^f\d|^net/.test(id)) sfx.tick();
    if (id === 'pair') sfx.pop(0);
    if (id === 'release') { sfx.whistle(); sfx.slide(); if (S.result.ok) { sfx.ok(); sfx.crowd(); } else sfx.hmm(); }
    relay(S.events); save();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled && b.dataset.gaAction !== 'pair') K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const S = K.S; if (!S || S.done) return;
    const map = { ArrowRight: 'net-up', ArrowUp: 'net-up', ArrowLeft: 'net-down', ArrowDown: 'net-down', Enter: S.stage === 'net' ? 'release' : S.stage === 'result' ? (S.result.ok || R.independent(S) ? 'next' : 'retry') : null };
    const id = map[e.key]; if (id && S.stage !== 'setup' && K.api.legalActions().some((a) => a.id === id)) { e.preventDefault(); K.api.step(id); }
  });
  function render() {
    const S = K.S; const legal = K.api.legalActions();
    renderNotebook(S); renderTools(S, legal); renderHud(S); resize();
    if (on3d() && !S.done) V3.api.update(worldModel(S));
    if (!dragging) layoutHotspots(S, legal); else for (const e of hot.querySelectorAll('.tag')) e.remove(); dirty = true;
  }
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); scheduleRender(); });
  K.api.structureWitness = () => { const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-04-v2', routes: [{ seed, actions: R.solve(H.S) }] }; };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  addEventListener('resize', () => { resize(); render(); });
  resize(); render(); setViewAttr();
  window.__KA2__ = { view: () => (on3d() ? '3d' : '2d'), stats: () => (V3.api ? V3.api.stats() : null), ready: () => (V3.api ? V3.api.ready : Promise.resolve()), reason: () => V3.reason, running: () => !!(V3.api && V3.api.running()) };
  window.__VIEW3D__ = { camera: () => (V3.api ? V3.api.camera() : null) };
  start3d();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  let wasRunning = false;
  (function loop() { const r = running(); if (!r && waitT && (wasRunning || performance.now() - waitT > 1500)) { shownTok = K.S.result ? K.S.result.tok : null; waitT = 0; render(); } wasRunning = r; if (dirty || !on3d()) { dirty = false; drawWorld(); } requestAnimationFrame(loop); })();
})();
