// Kuvvet Arenası v2 (G06-02-04) — görünüm denetleyicisi. Kurallar rules.js'te (saf); bu dosya durumu okur, eylemleri
// kernel'e iletir. Kalıp: G06-01-17 Şehir Mimarı main.js (ses, 3D başlatma/yedek, köprü+kayıt, dünya izdüşümlü DOM
// hedefleri). Öğrenme mekaniği dünyada: tutamaç sürükle (ok boyu = N), zıt blokları eşle, bileşke okunu kur, BIRAK.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const C = window.KA_V2_CONTENT;
  const { worldPoint, GEOM, COL, slot, boardArrows, BOARD, DV } = await import('./geom.js');
  const KB = window.KA_BASICS;
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage'); const g = canvas.getContext('2d');
  const hot = $('hotspots'); const book = $('notebook'); const fb = $('feedback'); const tools = $('tools');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };

  // ------------------------------------------------------------ ses (WebAudio sentez; dosya/lisans yok)
  let muted = params.has('mute'); let sfxOff = false; let ac = null; // muted = ana ses (tümü); sfxOff/musicOff ayrı
  const tone = (f, d = 0.12, type = 'sine', v = 0.16, delay = 0, f2 = null) => {
    if (muted || sfxOff || FAST) return;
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
    crowd: () => { if (muted || sfxOff || FAST) return; try { ac = ac || new AudioContext(); const n = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate); const d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) * 0.25; const src = ac.createBufferSource(); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; const gn = ac.createGain(); gn.gain.value = 0.35; src.buffer = n; src.connect(f).connect(gn).connect(ac.destination); src.start(ac.currentTime + 2.7); } catch { /* yok */ } },
    hmm: () => { tone(330, 0.22, 'triangle', 0.1, 2.6); tone(262, 0.3, 'triangle', 0.1, 2.85); },
  };
  // Müzik: sakin pentatonik döngü (WebAudio sentezi; dosya/lisans yok). Efekt sesinden AYRI açılıp kapanır; ?mute ikisini de kapatır.
  let musicOff = false; let mus = null;
  const NOTES = [392, 440, 523.25, 587.33, 659.25, 783.99]; const BASS = [196, 220, 261.63, 220];
  function musicTick() {
    if (muted || musicOff || FAST || document.hidden || !ac) return;
    const t0 = ac.currentTime + 0.05; const bar = mus.bar++;
    const note = (f, at, d, v, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(g).connect(mus.out); o.start(at); o.stop(at + d + 0.05); };
    note(BASS[bar % 4], t0, 1.9, 0.05, 'triangle');
    for (let k = 0; k < 4; k++) if ((bar * 7 + k * 3) % 5 !== 0) note(NOTES[(bar * 3 + k * 2) % NOTES.length], t0 + k * 0.5, 0.45, 0.035);
  }
  function startMusic() {
    if (muted || musicOff || FAST || mus) return;
    try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); mus = { bar: 0, out: ac.createGain(), id: 0 }; mus.out.gain.value = 0.6; mus.out.connect(ac.destination); musicTick(); mus.id = setInterval(musicTick, 2000); } catch { mus = null; }
  }
  function stopMusic() { if (!mus) return; clearInterval(mus.id); try { mus.out.disconnect(); } catch { /* yok */ } mus = null; }
  addEventListener('pointerdown', () => startMusic(), { once: false, passive: true }); // tarayıcı: ses ancak dokunuştan sonra başlar
  const musicBtn = $('music');
  const syncMusic = () => { musicBtn.setAttribute('aria-pressed', String(musicOff)); musicBtn.textContent = musicOff ? '🎵✕' : '🎵'; musicBtn.setAttribute('aria-label', musicOff ? t('ui.musicOff') : t('ui.musicOn')); musicBtn.classList.toggle('dim', muted); };
  const sfxBtn = $('sfx');
  const syncSfx = () => { sfxBtn.setAttribute('aria-pressed', String(sfxOff)); sfxBtn.textContent = sfxOff ? '🔔✕' : '🔔'; sfxBtn.setAttribute('aria-label', sfxOff ? t('ui.sfxOff') : t('ui.sfxOn')); sfxBtn.classList.toggle('dim', muted); };
  sfxBtn.addEventListener('click', () => { sfxOff = !sfxOff; syncSfx(); });
  musicBtn.addEventListener('click', () => { musicOff = !musicOff; syncMusic(); if (musicOff) stopMusic(); else startMusic(); });
  syncMusic();
  const muteBtn = $('mute');
  const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn'); syncMusic(); syncSfx(); };
  muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); if (muted) { stopMusic(); try { speechSynthesis.cancel(); } catch { /* yok */ } } else startMusic(); });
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
  /** adımın istasyonu: hipotez tahtada kurulur, sınanması pistte (adım kendi istasyonunu söyleyebilir) */
  const stn = (T, S = K.S) => (T.basic && S && R.task(S) === T && (R.bstep(S) || {}).st) || T.st;
  function basicModel(S, T) {
    const s = R.bstep(S); const station = stn(T, S); const own = station !== 'lane' || ['pp', 'eff', 'pt', 'mv', 'cut', 'plan', 'crew'].includes(s.t) || !!T.motion;
    const res = S.result && S.result.basic ? S.result : null; const st = res && res.snap ? res.snap : S.b.st;
    let forces = [];
    if (s.t === 'set') forces = st.v.map((v, j) => ({ sign: j ? -1 : 1, val: v, target: s.pair ? s.ok[j] : s.ok }));
    if (s.t === 'pick' && s.forces) forces = s.forces.map((f) => ({ sign: Math.sign(f), val: Math.abs(f), target: Math.abs(f) }));
    if (s.t === 'order') forces = s.vals.map((v) => ({ sign: 1, val: v, target: v }));
    const net = s.t === 'pick' && s.forces ? s.forces.reduce((a, b) => a + b, 0) : 0;
    return { taskId: `${T.id}:${S.ti}:${S.b.si}`, axis: station === 'crane' ? 'y' : 'x', cam: station === 'board' ? 'b' : station === 'crane' ? 'c' : s.t === 'pt' ? 'p' : 'x', teams: false, find: false, target: null,
      basic: { station, obj: T.obj, motion: !!T.motion, s, state: S.b.st, si: S.b.si, result: res, own, runs: KB.runs(s), dur: s.t === 'plan' ? s.n * KB.SEG + 0.8 : 3.2, id: T.id }, forces, paired: true, pairs: 0, sameTries: 0, sameI: 0, demoT: 0, trophies: cups(S), glow: false,
      net, showNet: false, result: res ? { ...res, actual: net, predicted: net } : null, stage: S.stage };
  }
  function worldModel(S) {
    const T = R.task(S); if (T.basic) return basicModel(S, T); const find = T.mode === 'find'; const live = find && !R.independent(S) && T.phase !== 'partial';
    return { taskId: `${T.id}:${S.ti}`, axis: T.axis, teams: !!T.teams, find, target: find ? T.goal : null,
      forces: T.forces.map((f, i) => { const u = find && T.unk.includes(i); return { sign: S.sg ? S.sg[i] : Math.sign(f), val: S.vals[i], target: Math.abs(f), free: !!(u && T.free), unk: u, off: !!(u && T.pick && !S.vals[i]) }; }),
      paired: S.paired, pairs: S.pairs, sameTries: S.sameTries, sameI, demoT: demo.task === `${T.id}:${S.ti}` ? demo.t : 0, trophies: cups(S), glow: !R.independent(S) && T.phase !== 'partial',
      net: find ? R.netOf(S) : S.net, showNet: find ? live || S.stage === 'result' : S.stage === 'net' || S.stage === 'result', result: S.result, stage: S.stage };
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
    if (M.basic && M.basic.own) { g.fillStyle = '#cfe8f6'; g.fillRect(0, 0, innerWidth, innerHeight); drawBasic2D(M); return; }
    g.fillStyle = '#cfe8f6'; g.fillRect(0, 0, innerWidth, innerHeight);
    const gnd = p2([0, M.axis === 'y' ? 0 : 0, 0]); g.fillStyle = '#eaf5fc'; g.fillRect(0, gnd.y, innerWidth, innerHeight - gnd.y);
    const end = S.result ? R.simulate(S.result.actual, M.axis).end : d;
    const ce = worldPoint(M, 'crate', 0, null, end); const c = p2(ce); const h = GEOM.crate[M.axis].h * c.s;
    g.fillStyle = '#b5773b'; g.fillRect(c.x - h, c.y - h, 2 * h, 2 * h); g.strokeStyle = '#6d4520'; g.lineWidth = 3; g.strokeRect(c.x - h, c.y - h, 2 * h, 2 * h);
    const blocksAt = (from, dir, n, color, ax) => { for (let k = 0; k < n; k++) { const w = ax === 'x' ? [from[0] + dir * (k + 0.5) * GEOM.SX, from[1], 0] : [from[0], from[1] + dir * (k + 0.5) * GEOM.SY, 0]; const q = p2(w); g.fillStyle = color; g.fillRect(q.x - 6, q.y - 6, 12, 12); } };
    M.forces.forEach((f, i) => blocksAt(worldPoint(M, 'app', i, null, end), Math.sign(f.sign), f.val, f.sign > 0 ? COL.pos : COL.neg, M.axis));
    if (M.showNet) blocksAt(worldPoint(M, 'netbase', 0, null, end), Math.sign(M.net), Math.abs(M.net), COL.net, M.axis);
  }

  function drawBasic2D(M) { // WebGL yoksa: istasyonun yandan sade çizimi (aynı geometri)
    const B = M.basic; const s = B.s; g.lineWidth = 3;
    if (B.station === 'board') { const a = p2(worldPoint(M, 'b.grid', 0, 0)), b = p2(worldPoint(M, 'b.grid', BOARD.cols, BOARD.rows)); g.fillStyle = '#25543f'; g.fillRect(a.x, b.y, b.x - a.x, a.y - b.y);
      boardArrows(s).forEach((L2, j) => { const st0 = L2.start || [10, 6]; const A = B.state.a ? B.state.a[j] : null; const d = A ? A.d : L2.d; const n = A ? A.len : L2.len; if (!d || !n) return; const p = p2(worldPoint(M, 'b.grid', st0[0], st0[1])); const q = p2(worldPoint(M, 'b.grid', st0[0] + DV[d][0] * n, st0[1] + DV[d][1] * n)); g.strokeStyle = j ? COL.neg : '#ffd23f'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }); return; }
    const c = p2(worldPoint(M, B.station === 'crane' ? 'b.dyn' : 'b.crate')); g.fillStyle = B.station === 'crane' ? '#f3f6f9' : '#b5773b'; g.fillRect(c.x - 22, c.y - 22, 44, 44); g.strokeStyle = '#6d4520'; g.strokeRect(c.x - 22, c.y - 22, 44, 44);
  }
  // ------------------------------------------------------------ dünyaya bağlı DOM hedefleri (izdüşümle yerleşir)
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(action, cls, label, parent) { const b = el('button', cls, label); b.type = 'button'; if (action) b.dataset.gaAction = action; parent.append(b); return b; }
  function anchor(e, kind, i = 0, v = null, dx = 0, dy = 0) { e.dataset.k = kind; e.dataset.i = i; if (v != null) e.dataset.v = v; e.dataset.dx = dx; e.dataset.dy = dy; place(e); hot.append(e); return e; }
  function place(e) { const v0 = e.dataset.v; const v = v0 == null ? null : /^-?[\d.]+$/.test(v0) ? +v0 : v0; const p = point(e.dataset.k, +e.dataset.i, v); e.style.left = `${p.x + +e.dataset.dx}px`; e.style.top = `${p.y + +e.dataset.dy}px`; if (e.dataset.fit === 'board') fitBoard(e); }
  /** tahta panosu: kamera hareket etse de tahtanın ekrandaki boyutunda kalır */
  function fitBoard(e) { const a = point('b.grid', 0, 6), b = point('b.grid', 20, 6), c2 = point('b.grid', 10, 12), d2 = point('b.grid', 10, 0); const bw = Math.hypot(b.x - a.x, b.y - a.y); e.style.width = `${bw * 0.9}px`; e.style.maxHeight = `${Math.hypot(c2.x - d2.x, c2.y - d2.y) * 0.9}px`; e.style.fontSize = `${Math.max(10, Math.min(22, bw / 24))}px`; }
  function reposition() { for (const e of hot.children) if (e.dataset.k && !e.classList.contains('dragging')) place(e); keepIn(); }
  /** Ekran kenarına taşan/çekmeceye giren hedefleri görünür sahneye it. */
  function keepIn() {
    for (const e of hot.children) {
      const r = e.getBoundingClientRect(); let dx = 0, dy = 0;
      if (r.left < box.x + 4) dx = box.x + 4 - r.left; else if (r.right > box.x + box.w - 4) dx = box.x + box.w - 4 - r.right;
      if (r.top < box.y + 2) dy = box.y + 2 - r.top; else if (r.bottom > box.y + box.h - 2) dy = box.y + box.h - 2 - r.bottom;
      if (dx || dy) { e.style.left = `${parseFloat(e.style.left) + dx}px`; e.style.top = `${parseFloat(e.style.top) + dy}px`; }
    }
    // kenara itilen ek blok tutamaçları üst üste binerse fazlası gizlenir (eylem taşıyan ilk tutamaç hep kalır)
    const cs = [...hot.querySelectorAll('.chip.blk')]; const shown = [];
    for (const c of cs.sort((a, b) => (b.dataset.gaAction ? 1 : 0) - (a.dataset.gaAction ? 1 : 0))) {
      c.hidden = false; const r = c.getBoundingClientRect();
      if (shown.some((o) => r.left < o.right + 2 && r.right > o.left - 2 && r.top < o.bottom + 2 && r.bottom > o.top - 2)) c.hidden = true; else shown.push(r);
    }
  }
  // Sürükleme: imleç ekranında en yakın değer (0..MAXF ya da −MAXN..MAXN) seçilir; değer değişince kural eylemi gider.
  function dragValue(e, h, kind, i, lo, hi, prefix) {
    e.preventDefault(); h.setPointerCapture?.(e.pointerId); h.classList.add('dragging'); dragging = true;
    const now0 = curVal(prefix); const p0 = point(kind, i, now0); const off = { x: e.clientX - p0.x, y: e.clientY - p0.y }; // tutma payı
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
  let dragging = false; let sameI = 0; const demo = { task: '', t: 0 }; let sel = null; // seçili blok çipi / denklem kartı (dokunma yolu)
 // sürüklerken hedefler yeniden kurulmaz (işaretçi yakalama kopmasın)
  const running = () => !!(V3.api && V3.api.running());
  // sonuç, sandık koşusu bitene dek gizli kalır (önce izle, sonra oku)
  let shownTok = null; let waitT = 0;
  const waiting = () => { const S = K.S; if (!on3d() || FAST || S.stage !== 'result' || !S.result || S.result.tok === shownTok) return false; if (!waitT) waitT = performance.now(); return true; };
  const curVal = (prefix) => { if (prefix === 'net') return K.S.net; if (K.S.b && /^[sm]\d$/.test(prefix)) return K.S.b.st.v[+prefix.slice(1)]; if (prefix === 'k' && K.S.b) return K.S.b.st.k; const i = +prefix.slice(1); const T = R.task(K.S); return T.mode === 'find' && T.free ? K.S.sg[i] * K.S.vals[i] : K.S.vals[i]; };
  const isCurrent = (prefix, v) => curVal(prefix) === v;
  function layoutHotspots(S, legal) {
    if (!S.done && S.stage === 'exam') { hot.replaceChildren(); return; } // sınav düz sayfa: dünyada hedef yok
    hot.replaceChildren();
    if (S.done) return;
    const ids = new Set(legal.map((a) => a.id)); const T = R.task(S); const M = worldModel(S);
    if (T.basic) { basicHotspots(S, T, M, ids); for (const e of hot.querySelectorAll('[data-ga-action="run"],[data-ga-action="check"]')) e.remove(); keepIn(); return; } // BIRAK/Denetle alt çubukta (tek yer)
    const x = T.axis === 'x';
    // Dinamometre okumaları (her zaman; bağımsızda tek bilgi kaynağı)
    M.forces.forEach((f, i) => {
      const ok = S.stage === 'setup' && f.val === f.target; const sgn = f.val || !f.free ? f.sign : 1;
      if (f.unk && !f.val && !f.off) return; // kurulmamış bilinmeyen (0 N): etiket yok, tutamaç var
      const j = slot(M, i, sgn > 0 ? 1 : -1).j; // aynı yöndeki etiketler basamaklı (üst üste binmez)
      anchor(el('span', `tag gauge ${sgn > 0 ? 'pos' : 'neg'}${ok ? ' ok' : ''}${f.off ? ' off' : ''}`, t('ui.forceLabel', { n: f.off ? f.target : f.val })), 'gauge', i, null, x ? 0 : 34, x ? -58 - j * 36 : (sgn > 0 ? -1 : 1) * (6 + j * 30));
    });
    // Dinamometre kadranı (takımın halatında): ibre takımın gerçek kuvvetini gösterir; öğrenci çentikleri sayar (0–20 N, 5'te bir rakam)
    if (S.stage === 'setup' && T.setup === 'student' && !T.from) M.forces.forEach((f, i) => {
      const v = Math.abs(f.target), a = (-120 + (v / 20) * 240) * Math.PI / 180, col = f.sign > 0 ? '#1d5fa8' : '#d9622b';
      let ticks = ''; for (let n = 0; n <= 20; n++) { const q = (-120 + n * 12) * Math.PI / 180, r1 = n % 5 ? 33 : 29; ticks += `<line x1="${44 + 37 * Math.sin(q)}" y1="${46 - 37 * Math.cos(q)}" x2="${44 + r1 * Math.sin(q)}" y2="${46 - r1 * Math.cos(q)}" stroke="#223" stroke-width="${n % 5 ? 1.2 : 2.4}"/>`; if (!(n % 5)) ticks += `<text x="${44 + 22 * Math.sin(q)}" y="${50 - 22 * Math.cos(q)}" font-size="9" text-anchor="middle" fill="#223">${n}</text>`; }
      const d = el('div', `hs dial ${f.sign > 0 ? 'pos' : 'neg'}`); d.setAttribute('role', 'img'); d.setAttribute('aria-label', t('ui.dial'));
      d.innerHTML = `<svg viewBox="0 0 88 72" width="104" height="85"><circle cx="44" cy="46" r="41" fill="#fffdf6" stroke="${col}" stroke-width="5"/>${ticks}<line x1="44" y1="46" x2="${44 + 31 * Math.sin(a)}" y2="${46 - 31 * Math.cos(a)}" stroke="#c0182b" stroke-width="3" stroke-linecap="round"/><circle cx="44" cy="46" r="4" fill="#223"/><text x="44" y="66" font-size="8" text-anchor="middle" fill="#223">N</text></svg>`;
      anchor(d, 'gauge', i, null, x ? 0 : -190, x ? -112 : 0);
    });
    if (S.stage === 'setup') M.forces.forEach((f, i) => {
      const s = Math.sign(f.sign); // tutamaç ok ucunun hemen ötesinde: iki tutamaç 0 N'da bile çakışmaz
      const h = anchor(el('div', `hs handle ${f.sign > 0 ? 'pos' : 'neg'}${f.val === f.target ? ' ok' : ''}`, x ? '⟷' : '↕'), 'tip', i, null, x ? s * 34 : 0, x ? 0 : -s * 34);
      h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t('ui.dragForce')); h.setAttribute('aria-valuenow', f.val); h.setAttribute('aria-valuemin', 0); h.setAttribute('aria-valuemax', R.MAXF);
      h.addEventListener('pointerdown', (e) => dragValue(e, h, 'tip', i, 0, R.MAXF, `f${i}`));
      const r = slot(M, i, Math.sign(f.sign) || 1).j; const pm = anchor(el('div', 'hs pm'), 'gauge', i, null, x ? 0 : 150, x ? 6 + r * 62 : r * 62); // aynı yöndeki kuvvetlerin −/+ düğmeleri basamaklı
      const mi = button(`f${i}-down`, '', '−', pm); mi.setAttribute('aria-label', t('ui.less'));
      const pl = button(`f${i}-up`, '', '+', pm); pl.setAttribute('aria-label', t('ui.more'));
    });
    if (S.stage === 'find') {
      M.forces.forEach((f, i) => {
        if (!f.unk) return;
        if (T.pick) { anchor(button(`tog-${i}`, `hs big ${f.val ? 'again' : 'go'} tog`, t(f.val ? 'ui.togOn' : 'ui.togOff'), hot), 'gauge', i, null, 0, x ? 64 + slot(M, i, 1).j * 66 : 0); return; } // robot başına bir satır (üst üste binmez)
        if (T.flip) { anchor(button(`flip-${i}`, 'hs big rest tog', t('ui.flip'), hot), 'gauge', i, null, 0, x ? 64 + slot(M, i, Math.sign(f.sign) || 1).j * 66 : 0); return; }
        const s = f.val ? Math.sign(f.sign) : 1;
        const r = T.unk.indexOf(i); const many = T.free && T.unk.length > 1; const h = anchor(el('div', `hs handle ${f.val && f.sign < 0 ? 'neg' : 'pos'}`, `${many ? r + 1 : ''}${x ? '⟷' : '↕'}`), 'tip', i, null, x ? s * 34 : r * 66, x ? (f.val ? 0 : r * 66) : -s * 34);
        h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t('ui.dragForce')); h.setAttribute('aria-valuenow', f.free ? f.sign * f.val : f.val);
        h.addEventListener('pointerdown', (e) => dragValue(e, h, 'tip', i, T.free ? -R.MAXF : 0, R.MAXF, `f${i}`));
        if (many) return; // serbest yönlü çoklu bilinmeyende −/+ defterde (yön değişince yer değiştirmez; kısa ekranda üst üste binmez)
        const pm = anchor(el('div', 'hs pm'), 'gauge', i, null, x ? 0 : 150, x ? 62 + r * 62 : r * 62);
        const mi = button(`f${i}-down`, '', T.free ? (x ? '◀' : '▼') : '−', pm); mi.setAttribute('aria-label', t(T.free ? 'ui.freeLess' : 'ui.less'));
        const pl = button(`f${i}-up`, '', T.free ? (x ? '▶' : '▲') : '+', pm); pl.setAttribute('aria-label', t(T.free ? 'ui.freeMore' : 'ui.more'));
      });
    }
    if (M.find && S.stage !== 'demo') anchor(el('span', 'tag net tgt', t('ui.target', { n: Math.abs(M.target) })), 'targetbase', 0, null, x ? -120 : -150, x ? -8 : 0); // okların başında, sol yanda
    // 'Ece'yi izle' alt çubukta (renderTools): dünyada oyuncuları örtmez
    if (ids.has('link')) {
      // Öğrenci eşler: bir mavi bloğu bir turuncu bloğun üstüne sürükler (ya da önce birine sonra öbürüne dokunur).
      // Çipler okların yanında (üstünde değil) durur: kısa ok asla örtülmez.
      // Yön tarafları: 0 = olumlu (mavi), 1 = olumsuz (turuncu); aynı yöndeki oklar uç uca olduğundan bloklar taraf boyunca sayılır
      const iP = 0; const iN = 1; const k = (S.pairs || 0) + 1; const side = R.sideSums(M.forces.map((f) => f.sign * f.val));
      const chips = [];
      for (const i of [iP, iN]) {
        const free = Math.max(1, Math.min(3, side[i] - (S.pairs || 0))); const dir = i ? -1 : 1;
        for (let j = 0; j < free; j++) {
          const dx = x ? dir * j * 64 : 62, dy = x ? (i === iP ? -54 : 54) : -dir * j * 64;
          const c = anchor(button(i === iN && j === 0 ? 'link' : null, `hs chip blk ${i === iP ? 'pos' : 'neg'}${sel === i ? ' sel' : ''}`, '■', hot), 'side', i, Math.max(0.5, k - 0.5), dx, dy);
          c.setAttribute('aria-label', t(i === iP ? 'ui.linkSrc' : 'ui.linkDst')); c.dataset.blk = i; c.dataset.q = k + j; chips.push(c);
        }
      }
      for (const c of chips) {
        const me = +c.dataset.blk; const other = me === iP ? iN : iP;
        c.addEventListener('pointerdown', (e) => {
          e.preventDefault(); c.setPointerCapture?.(e.pointerId); const x0 = e.clientX, y0 = e.clientY; let far = false;
          const mv = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { far = true; dragging = true; c.classList.add('dragging'); c.style.left = `${ev.clientX}px`; c.style.top = `${ev.clientY}px`; } };
          const end = (ev) => {
            c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', end); c.removeEventListener('pointercancel', end); dragging = false; c.classList.remove('dragging');
            if (ev.type !== 'pointerup') { render(); return; }
            if (!far) { // dokunma yolu: birini seç, sonra öbürüne dokun
              if (sel != null && sel !== me) { sel = null; K.api.step('link'); } else { sel = sel === me ? null : me; render(); }
              return;
            }
            const near = (i) => { let b = 1e9; for (let q = 0; q <= side[i]; q++) { const p = point('side', i, q); b = Math.min(b, Math.hypot(p.x - ev.clientX, p.y - ev.clientY)); } for (const o of hot.querySelectorAll(`.blk[data-blk="${i}"]`)) { if (o === c) continue; const r = o.getBoundingClientRect(); b = Math.min(b, Math.hypot(r.left + r.width / 2 - ev.clientX, r.top + r.height / 2 - ev.clientY)); } return b; };
            const dO = near(other), dM = near(me);
            if (dO < 70 && dO <= dM) { sel = null; K.api.step('link'); }
            else if (dM < 70) { sameI = me; K.api.step(`link-same-${me}`); }
            else render();
          };
          c.addEventListener('pointermove', mv); c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
        });
        c.addEventListener('click', (e) => e.stopPropagation());
        c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); K.api.step('link'); } });
      }
      if (ids.has('pair-rest') && !R.independent(S)) anchor(button('pair-rest', 'hs big rest', t('ui.pairRest'), hot), 'crate', 0, null, x ? 260 : -300, x ? 210 : 0);
    }
    const demoOn = demo.t && demo.task === `${T.id}:${S.ti}` && on3d() && !FAST && performance.now() - demo.t < demoMs(T);
    if (S.stage === 'net' && !demoOn) {
      const h = anchor(el('div', 'hs handle net', x ? '⟷' : '↕'), 'net', 0);
      h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t('ui.dragNet')); h.setAttribute('aria-valuenow', S.net);
      h.addEventListener('pointerdown', (e) => dragValue(e, h, 'net', 0, -R.maxNet(T), R.maxNet(T), 'net'));
      anchor(el('span', 'tag net', t(T.equiv ? 'ui.equiv' : 'ui.netLabel', { n: Math.abs(S.net) })), 'net', 0, null, 0, x ? -50 : 0).style.marginLeft = x ? '0' : '-130px';
      const pm = anchor(el('div', 'hs pm'), 'netbase', 0, null, x ? 0 : -262, x ? -100 : 0); // vinçte tuşlar solda: sandığı ve dinamometre etiketlerini örtmez
      const a = button('net-down', '', x ? '◀' : '▼', pm); a.setAttribute('aria-label', t('ui.netLess'));
      const b = button('net-up', '', x ? '▶' : '▲', pm); b.setAttribute('aria-label', t('ui.netMore'));
    }
    if (S.stage === 'explain') { /* yöntem seçenekleri defterde */ }
    if (S.stage === 'result' && M.find) anchor(el('span', 'tag net', t('ui.netLabel', { n: Math.abs(M.net) })), 'netbase', 0, null, x ? -120 : -150, x ? 22 : 44);
    keepIn();
  }
  // ------------------------------------------------------------ defter (çekmece)
  // Sınav sayfası: soru metni + rakam tuşları + yön; doğru/yanlış sınav bitince soru bazında raporlanır (ipucu yok, dünya yok)
  function renderExam(S, T) {
    const [a, b] = R.levelSpan(S);
    book.append(el('h2', null, t('exam.title', { i: S.ti - a + 1, n: b - a + 1 })));
    if (S.ti === a && S.exam.mag === '' && !Object.keys(S.exam.sel || {}).length) book.append(el('p', 'legend', t('lvstart.exam'))); // sınav sayfasında geri bildirim şeridi yok: giriş notu defterde
    if (T.cq) { // iddia + kanıt cümlesi kurma
      book.append(el('p', 'prompt', t(`xq.${T.id}`)));
      const sent = el('p', 'examans cqs'); Object.keys(T.slots).forEach((k, j) => { sent.append(el('span', null, `${j ? ' ' : ''}${t(`xq.${T.id}.${k}`)} `), el('span', `mag${S.exam.sel[k] ? '' : ' empty'}`, S.exam.sel[k] ? t(`xo.${T.id}.${k}.${S.exam.sel[k]}`) : '……')); }); sent.append(el('span', null, t(`xq.${T.id}.end`))); book.append(sent);
      const grid = el('div', 'cqgrid'); book.append(grid);
      for (const [k, vs] of Object.entries(T.slots)) { const row = el('div', 'cqrow'); row.append(el('p', 'legend', t(`xq.${T.id}.${k}`))); for (const v of R.order(S, k, vs)) { const bt = button(`xs-${k}-${v}`, `opt${S.exam.sel[k] === v ? ' on' : ''}`, t(`xo.${T.id}.${k}.${v}`), row); bt.setAttribute('aria-pressed', String(S.exam.sel[k] === v)); } grid.append(row); }
      const ok = Object.keys(T.slots).every((k) => S.exam.sel[k]); const ck = button('check', `big go${ok ? '' : ' wait'}`, t('exam.check'), book); if (!ok) ck.disabled = true; return;
    }
    book.append(el('p', 'prompt', qText(T.id)));
    const ax = T.axis === 'ew' ? 'ew' : 'x';
    const ans = el('p', 'examans'); ans.append(el('span', 'mag', S.exam.mag === '' ? '…' : S.exam.mag), el('span', null, ' N '), el('span', 'dirv', S.exam.dir ? t(`exam.dir.${ax}.${S.exam.dir > 0 ? 'pos' : 'neg'}`) : '')); book.append(ans);
    const pad = el('div', 'keypad'); for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) button(`key-${k}`, 'key', String(k), pad); button('key-del', 'key del', '⌫', pad);
    for (const d of ['neg', 'pos']) { const bt = button(`xdir-${d}`, `key dir${S.exam.dir === (d === 'pos' ? 1 : -1) ? ' on' : ''}`, t(`exam.dir.${ax}.${d}`), pad); bt.setAttribute('aria-pressed', S.exam.dir === (d === 'pos' ? 1 : -1)); } book.append(pad);
    book.append(el('p', 'legend', t('exam.zero')));
    const ok = S.exam.mag !== '' && (S.exam.mag === '0' || S.exam.dir); const ck = button('check', `big go${ok ? '' : ' wait'}`, t('exam.check'), book); if (!ok) ck.disabled = true;
  }
  function renderExamReport(S) {
    if (!S.examLog || !S.examLog.length) return;
    book.append(el('h2', null, t('exam.report', { k: S.examLog.filter((e) => e.ok).length, n: S.examLog.length })));
    const ul = el('ul', 'examrep');
    for (const [i, e] of S.examLog.entries()) ul.append(el('li', e.ok ? 'ok' : 'no', e.ok ? t('exam.rowOk', { i: i + 1 }) : t('exam.rowNo', { i: i + 1, why: t(`exam.why.${e.code}`), lv: Number(String(e.repair).slice(-2)) })));
    book.append(ul);
  }
  function renderNotebook(S) {
    book.replaceChildren();
    if (S.done) { if (S.mastered) book.append(el('h2', null, t('ending.cheer'))); book.append(el('p', 'prompt', t(S.feedback.key, S.feedback.vars || {}))); renderExamReport(S); return; }
    const T = R.task(S);
    if (S.stage === 'exam') { renderExam(S, T); return; }
    book.append(el('h2', null, t(`phase.${T.phase}`)));
    if (T.basic && !['claim', 'explain'].includes(S.stage)) { book.append(el('p', 'prompt', qText(T.id))); renderBasicBook(S, T); for (const e of book.querySelectorAll('[data-ga-action="run"],[data-ga-action="check"]')) e.remove(); return; }
    // kadranlı görevde sayılar metinde verilmez (kurulum bitene dek): öğrenci kuvveti kadrandan okur
    const q = T.setup === 'student' && S.stage === 'setup' && !T.from ? t('q.read') : qText(T.id);
    book.append(el('p', 'prompt', q));
    if (T.setup === 'student' && S.stage === 'setup' && !T.from) book.append(el('p', 'team', t('setup.read')));
    if (S.stage === 'claim') { // iddia sınama: deneyin sonucuna göre seç (rehberli yanlışta açıklama okunur, yeniden seçilir)
      const cid = T.base || T.id; book.append(el('h2', null, t('step.claim'))); book.append(el('p', 'prompt', t(`claim.${cid}.q`)));
      const g = el('div', 'tiles claim'); for (const o of R.order(S, 'claim', T.claim.opts)) button(`claim-${o}`, 'tile', t(`claim.${cid}.opt.${o}`), g); book.append(g); return;
    } // sayılar metinde değil: dinamometre kadranından okunur
    if (S.stage === 'explain') {
      // Yöntemi üret: iki boşluklu cümle + yön; her kutu iki seçenek arasında dokunarak değişir, sonra Denetle
      book.append(el('h2', null, t('ui.why')));
      const kind = R.whyKind(T); const slots = R.WHY[kind].slots;
      const row = (lead, keys, tail) => { const r = el('p', 'why'); if (lead) r.append(el('span', null, t(lead)));
        for (const k of keys) { const g = el('span', 'whyslot'); for (const v of R.order(S, `why-${k}`, slots[k])) { const b2 = button(`why-${k}-${v}`, `tile${S.why[k] === v ? ' on' : ''}`, t(`why.v.${v}`), g); b2.setAttribute('aria-pressed', S.why[k] === v); } r.append(g); }
        if (tail) r.append(el('span', null, t(tail))); book.append(r); };
      for (const [lead, keys, tail] of WHY_ROWS[kind]) row(lead, keys, tail);
      const ready = Object.values(S.why).every((v) => v); const ck = button('why-check', `big go${ready ? '' : ' wait'}`, t('ui.whyCheck'), book); if (!ready) ck.disabled = true;
      return;
    }
    if (S.stage === 'find' && T.free && T.unk.length > 1) { // çoklu serbest kuvvet: her kuvvetin ◀ ▶ düğmeleri (tutamaçtaki numarayla)
      T.unk.forEach((i, r) => { const row = el('div', 'pm nbpm'); row.append(el('span', 'pmn', String(r + 1)), el('span', null, t('ui.freeRow', { n: r + 1 })));
        const ax = T.axis === 'x'; const mi = button(`f${i}-down`, '', ax ? '◀' : '▼', row); mi.setAttribute('aria-label', t('ui.freeLess')); const pl = button(`f${i}-up`, '', ax ? '▶' : '▲', row); pl.setAttribute('aria-label', t('ui.freeMore')); book.append(row); });
    }
    if (S.stage === 'eq') { renderEq(S, T); return; } // denklem kurulurken defter yalnız işleme odaklanır (kısa ekranda taşmasın)
    const tail = T.claim ? ['claim'] : R.independent(S) ? ['explain'] : [];
    const order = T.mode === 'find' ? [...(T.demo ? ['demo'] : []), 'find', 'release', ...tail] : [...(T.pair === 'demo' ? ['demo'] : ['setup']), ...(T.eq ? ['eq'] : R.small(T) ? ['pair'] : []), 'net', 'release', ...tail]; // aynı yönlüde eşleme adımı yok
    const steps = el('ol', 'steps');
    const cur = S.stage === 'result' ? 'release' : S.stage;
    for (const st of order) {
      const li = el('li', null, t(`step.${st}`));
      const skip = (st === 'setup' && T.setup !== 'student') || (st === 'demo' && S.stage !== 'demo') || (st === 'pair' && (T.pair === 'none' || R.small(T) === 0 || (T.pair === 'hint' && !S.paired)));
      const idx = order.indexOf(st), ci = order.indexOf(cur);
      if (skip) li.className = T.setup === 'auto' && st !== 'net' ? 'done' : 'off'; else if (idx < ci || (S.stage === 'result' && S.result.ok && (st !== 'explain' || S.explained))) li.className = 'done'; else if (st === cur) li.className = 'now';
      steps.append(li);
    }
    book.append(steps);
    const lg = el('p', 'legend'); const sw = (c) => { const s = el('span', 'sw'); s.style.background = c; return s; };
    for (const [c, k] of [[COL.pos, 'ui.lgPos'], [COL.neg, 'ui.lgNeg'], [COL.glow, 'ui.lgKeep'], [COL.net, 'ui.lgNet']]) { const g = el('span', 'lgi'); g.append(sw(c), el('span', null, t(k))); lg.append(g); } lg.append(el('span', null, t('ui.lgUnit'))); if (T.mode === 'find') { const g = el('span', 'lgi'); g.append(sw(COL.target), el('span', null, t('ui.legendTarget'))); lg.append(g); }
    book.append(lg);
    if (T.axis === 'y') book.append(el('p', 'legend', t('ui.ropeOnly'))); // vinç: yalnız yüke etki eden ip kuvvetleri; ağırlık bu görevlerde ayrı tutulur
    if (S.stage === 'result' && !S.result.ok) book.append(el('p', 'legend', t('ui.ghost')));
  }
  /** Kısmi görev: □ − □ = □ + yön (kartlar sürüklenir ya da dokunulur). */
  function renderEq(S, T) {
    const box2 = el('div', 'eq'); const row = el('div', 'eqrow');
    S.eq.s.forEach((v, k) => {
      const slot = el('button', `slot${v == null ? ' empty' : ''}`, v == null ? '□' : String(v)); slot.type = 'button'; slot.dataset.slot = k;
      slot.addEventListener('click', () => { if (sel && sel.tile != null) { const id = `eq-s${k}=${sel.tile}`; sel = null; K.api.step(id); } });
      row.append(slot); if (k === 0) row.append(el('span', 'op', R.eqOp(T) === '+' ? '+' : '−')); if (k === 1) row.append(el('span', 'op', '=')); if (k === 2) row.append(el('span', 'op', 'N'));
    });
    box2.append(row);
    const tiles = el('div', 'tiles');
    for (const v of R.eqTiles(T)) {
      const b = button(`tile-${v}`, `tile${sel && sel.tile === v ? ' sel' : ''}`, String(v), tiles);
      b.addEventListener('pointerdown', (e) => {
        const x0 = e.clientX, y0 = e.clientY; let far = false; b.setPointerCapture?.(e.pointerId);
        const mv = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { far = true; b.classList.add('dragging'); b.style.transform = `translate(${ev.clientX - x0}px, ${ev.clientY - y0}px)`; } };
        const up = (ev) => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
          if (!far) return; b.dataset.dragged = '1'; const tgt = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n.dataset && n.dataset.slot != null);
          if (tgt) K.api.step(`eq-s${tgt.dataset.slot}=${v}`); else render(); };
        b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      });
      b.addEventListener('click', (e) => { if (b.dataset.dragged) { e.stopPropagation(); delete b.dataset.dragged; } }, true);
    }
    box2.append(tiles);
    const dirs = el('div', 'tiles');
    for (const d of ['pos', 'neg']) button(`dir-${d}`, `tile dir${S.eq.dir === (d === 'pos' ? 1 : -1) ? ' on' : ''}`, t(`ui.dir.${T.axis}.${d}`), dirs);
    box2.append(dirs);
    const act = el('div', 'tiles'); button('eq-clear', 'tile ghostb', t('ui.eqClear'), act);
    const ck = button('eq-check', 'tile go', t('ui.eqCheck'), act); if (!(S.eq.s.every((v) => v != null) && S.eq.dir)) { ck.disabled = true; delete ck.dataset.gaAction; }
    box2.append(act); book.append(box2);
  }
  // ------------------------------------------------------------ temel seviyeler L01–L08: dünya hedefleri + defter
  /** L24–L29 kart adımları dünyada (tahta, tezgâh, pist tepsisi): yan panel yalnız erişilebilirlik yedeği (kapalı) */
  const textSlots = (s) => s.t === 'words' && typeof Object.values(s.slots || {})[0]?.[0] !== 'number';
  const mixed = (T, k, vs) => (typeof vs[0] === 'number' ? vs : R.order(K.S, k, vs)); // seçenek sırası karışık; sayılar artan sırada
  const worldCards = (T, s) => (s.t === 'sort' && !s.arrows && (T.motion || stn(T) === 'lane')) || (!!T.motion && (textSlots(s) && (stn(T) === 'board' || !T.table)));
  const ui = { rob: 0, item: null, mk: 0, mkKey: '', alt: '' }; // etkin robot (itme/çekme, uygulama noktası); seçili sıralama öğesi
  const nm = (k, o) => t(k, o);
  function dynDial(pos, n, label, unit, red) { // dikey yay ölçeği: 10 bölme, ibre pos (bölme; eksi = sıfırın üstü)
    const H = 150, top = 22, step = (H - 30) / 10; let ticks = '';
    for (let k = 0; k <= 10; k++) { const y = top + k * step; ticks += `<line x1="30" y1="${y}" x2="${k % 5 ? 44 : 50}" y2="${y}" stroke="#223" stroke-width="${k % 5 ? 1.4 : 2.6}"/>`; }
    for (let k = 1; k <= 3; k++) { const y = top - k * step; ticks += `<line x1="30" y1="${y}" x2="40" y2="${y}" stroke="#9aa" stroke-width="1"/>`; }
    const py = top + Math.max(-3, Math.min(10.4, pos)) * step;
    const d = el('div', 'hs dyndial'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', t('ui.dynDial'));
    d.innerHTML = `<svg viewBox="0 -6 96 ${H + 14}" width="96" height="${H + 20}"><rect x="22" y="${top - 3 * step - 6}" width="40" height="${H + 3 * step}" rx="8" fill="#fffdf6" stroke="#2f7fe0" stroke-width="3"/>${ticks}<text x="54" y="${top + 4}" font-size="11" fill="#223">0</text>${n ? `<text x="54" y="${top + 10 * step + 4}" font-size="11" fill="#223">${n}</text>` : ''}<path d="M10 ${py - 7} L26 ${py} L10 ${py + 7} Z" fill="${red ? '#e23b2e' : '#c0182b'}"/><line x1="26" y1="${py}" x2="52" y2="${py}" stroke="#c0182b" stroke-width="2.4"/><text x="42" y="${H + 6}" font-size="13" font-weight="800" text-anchor="middle" fill="#223">${unit}</text></svg>${label ? `<span>${label}</span>` : ''}`;
    return d;
  }
  /** L25 deney tezgâhı / rozet: parça kartları pistte; kartı rozet kutusuna sürükle ya da kartı sonra kutuyu dokun. Yanlış kutu dünyada Denetle'de gösterilir. */
  function worldSort(s, st, act) {
    const chip = (it) => {
      const b = el('div', `hs wchip${ui.item === it ? ' sel' : ''}${st.s[it] ? ' placed' : ''}`, t(`item.${it}`)); b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', t('ui.wchip', { x: t(`item.${it}`) }));
      if (!act) return b;
      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation(); const x0 = e.clientX, y0 = e.clientY; let far = false; b.setPointerCapture?.(e.pointerId);
        const mv = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { far = true; dragging = true; b.classList.add('dragging'); b.style.translate = `${ev.clientX - x0}px ${ev.clientY - y0}px`; } };
        const up = (ev) => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); dragging = false;
          if (!far) { ui.item = ui.item === it ? null : it; render(); return; }
          const tgt = document.elementsFromPoint(ev.clientX, ev.clientY).find((q) => q.dataset && q.dataset.bin); ui.item = null;
          if (tgt) K.api.step(`sort-${it}-${tgt.dataset.bin}`); else render(); };
        b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { ui.item = ui.item === it ? null : it; render(); e.preventDefault(); } });
      return b;
    };
    const bench = el('div', 'hs wbench'); const binsRow = el('div', 'wrow');
    s.bins.forEach((bn) => {
      const z = el('div', `wbin${ui.item && act ? ' ready' : ''}`); z.dataset.bin = bn; z.append(el('h3', null, t(`bin.${bn}`)));
      const list = el('div', 'wlist'); for (const it of s.items) if (st.s[it] === bn) list.append(chip(it)); z.append(list);
      if (act) { z.setAttribute('role', 'button'); z.tabIndex = 0; z.setAttribute('aria-label', t('ui.wbin', { x: t(`bin.${bn}`) })); const drop = () => { if (ui.item) { const id = `sort-${ui.item}-${bn}`; ui.item = null; K.api.step(id); } }; z.addEventListener('click', drop); z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { drop(); e.preventDefault(); } }); }
      binsRow.append(z);
    });
    bench.append(binsRow);
    const free = s.items.filter((it) => !st.s[it]);
    if (free.length) { const tray = el('div', 'wrow tray'); free.forEach((it) => tray.append(chip(it))); bench.append(tray); if (act && ui.item) bench.append(el('p', 'whint', t('ui.wdrop'))); }
    if (R.task(K.S).phase && s.bins.some((b) => ['use', 'keep', 'push'].includes(b))) { bench.classList.add('up'); anchor(bench, 'b.lane', 0, -1.6, 0, -40); } // L25: kutular pistin arkasında, düzenek önde görünür
    else anchor(bench, 'b.lane', 0, 0.6, 0, 0);
  }
  /** sürükle-bırak ya da dokun: bırakılan yerde data-* hedefi aranır */
  function dragTap(b, attr, onDrop, onTap) {
    b.addEventListener('pointerdown', (e) => {
      const x0 = e.clientX, y0 = e.clientY; let far = false; b.setPointerCapture?.(e.pointerId);
      const mv = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { far = true; dragging = true; b.classList.add('dragging'); b.style.translate = `${ev.clientX - x0}px ${ev.clientY - y0}px`; } };
      const up = (ev) => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); dragging = false;
        if (!far) return; b.dataset.dragged = '1'; const tgt = document.elementsFromPoint(ev.clientX, ev.clientY).find((q) => q.dataset && q.dataset[attr] != null);
        if (!tgt || !onDrop(tgt.dataset[attr])) render(); };
      b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    b.addEventListener('click', (e) => { if (b.dataset.dragged) { e.stopImmediatePropagation(); e.preventDefault(); delete b.dataset.dragged; return; } if (onTap) { e.stopImmediatePropagation(); e.preventDefault(); onTap(); } }, true);
  }
  /** L24/L27 hipotez ve rapor panosu: kart tepsisi tahtanın önünde; kart boşluğa (ya da sütuna) sürüklenir veya dokunulur */
  function chalkTray(s, st, lane = false) {
    const tray = el('div', `hs ctray${lane ? ' lane' : ''}`);
    if (s.t === 'words') for (const [k, vs] of Object.entries(s.slots)) {
      const grp = el('div', 'cgrp'); grp.append(el('span', 'cgl', t(`w.${k}`)));
      for (const v of mixed(R.task(K.S), k, vs)) { const b = button(`w-${k}-${v}`, `ccard${st.w[k] === v ? ' on' : ''}`, typeof v === 'number' ? `${v} N` : t(`wv.${k}.${v}`), grp); dragTap(b, 'slot', (slot) => { if (slot !== k) return false; K.api.step(`w-${k}-${v}`); return true; }); }
      tray.append(grp);
    } else {
      const free = s.items.filter((it) => !st.s[it]); if (!free.length) return;
      const grp = el('div', 'cgrp'); for (const it of free) { const b = el('div', `ccard${ui.item === it ? ' on' : ''}`, t(`item.${it}`)); b.setAttribute('role', 'button'); b.tabIndex = 0; dragTap(b, 'bin', (bn) => { ui.item = null; K.api.step(`sort-${it}-${bn}`); return true; }, () => { ui.item = ui.item === it ? null : it; render(); }); grp.append(b); }
      tray.append(grp, el('p', 'whint', t(ui.item ? 'ui.wdropCol' : 'ui.wdragCol')));
    }
    if (lane) { tray.append(el('p', 'whint', t('ui.wtap'))); anchor(tray, 'b.lane', 0, -2.2, 0, 0); return; } // pistin arka kenarında: kart = dokun (sürüklenecek boşluk dünyada yok)
    if (innerHeight < 700) { tray.classList.add('side'); anchor(tray, 'b.grid', 20, 12, 34, 0); } else anchor(tray, 'b.board', 0, null, 0, 14); // kısa ekranda tahtanın yanında (tahtayı örtmesin)
  }
  /** L26 veri tablosu kartı (dünyada, pistin yanında): her deneme satırı; bileşke ve gözlemi öğrenci yazar. */
  function dataTable(T, s, st, act) {
    const log = [...((K.S.b && K.S.b.log) || []), { t: s.t, st, rl: s.t === 'mv' ? KB.sides(s, st) : null, now: true }];
    const way = !T.steps.some((q) => q.t === 'num'); // tekrar deneyi: ölçülen = sabit sürede gidilen yol (dünyadaki koşudan)
    const rows = []; for (const e of log) { if (e.t === 'mv') { const sm = T.steps.filter((q) => q.t === 'mv')[rows.length] || s; const net = e.rl[0] - e.rl[1]; const d = Math.abs(KB.mvPath(sm, net, KB.TT).x - KB.mvPath(sm, net, 0).x); rows.push({ R: e.rl[0], L: e.rl[1], now: e.now && s.t === 'mv', way: !e.now ? d.toFixed(1).replace('.', ',') : null }); } else if (rows.length) { const r = rows[rows.length - 1]; if (e.t === 'num') { r.net = e.st.v; r.netNow = !!e.now; } if (e.t === 'words') { const k = Object.keys(e.st.w || {})[0]; const v = k && e.st.w[k]; if (v != null) r.obs = t(`wv.${k}.${v}`); r.obsNow = !!e.now; } } }
    const card = el('div', 'hs wtable'); card.append(el('h3', null, `📋 ${t('ui.tbl')}`));
    const tb = el('table'); const hd = el('tr'); for (const k of way ? ['ui.tblTry', 'ui.tblR', 'ui.tblL', 'ui.tblWay'] : ['ui.tblTry', 'ui.tblR', 'ui.tblL', 'ui.tblNet', 'ui.tblObs']) hd.append(el('th', null, t(k))); tb.append(hd);
    rows.forEach((r, i) => {
      const tr2 = el('tr', r.now || r.netNow || r.obsNow ? 'now' : ''); tr2.append(el('td', null, String(i + 1)), el('td', null, `${r.R} N`), el('td', null, `${r.L} N`));
      if (way) { tr2.append(el('td', 'net', r.way != null ? t('ui.tblWayV', { d: r.way }) : '…')); tb.append(tr2); return; }
      const nc = el('td', 'net');
      if (r.netNow && act) { const m = button('v-down', 'tk', '−', nc); m.setAttribute('aria-label', t('ui.less')); nc.append(el('b', null, `${st.v} N`)); const p = button('v-up', 'tk', '+', nc); p.setAttribute('aria-label', t('ui.more')); }
      else nc.append(el('b', null, r.net != null ? `${r.net} N` : r.now ? '…' : s.t === 'num' && i === rows.length - 1 ? '?' : '—'));
      tr2.append(nc, el('td', 'obs', r.obs || (r.obsNow ? '…' : '—'))); tb.append(tr2);
    });
    card.append(tb); anchor(card, 'b.lane', -3.6, 2.6, 0, 0);
  }
  /** L03: öğrenci ibreye kadar bölmeleri sayan işareti kadranda sürükler (dünyada okuma); işaret bölme sayısını gösterir, değeri öğrenci hesaplar. */
  function countMarker(d, s) {
    const svg = d.querySelector('svg'); const top = 22, step = 12; d.classList.add('mk');
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.append(g);
    const lab = el('span', 'mkcount'); d.append(lab);
    const draw = () => { const y = top + ui.mk * step; g.innerHTML = `<rect x="44" y="${top}" width="5" height="${ui.mk * step}" fill="#ffd23f" opacity=".85"/><path d="M84 ${y - 9} L62 ${y} L84 ${y + 9} Z" fill="#2f7fe0" stroke="#fff" stroke-width="1.5"/>`; lab.textContent = t('ui.mkCount', { k: ui.mk }); d.setAttribute('aria-valuenow', ui.mk); };
    d.setAttribute('role', 'slider'); d.setAttribute('aria-label', t('ui.mkDrag')); d.setAttribute('aria-valuemin', 0); d.setAttribute('aria-valuemax', 10); d.tabIndex = 0;
    const at = (ev) => { const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal; const y = vb.y + (ev.clientY - r.top) * (vb.height / r.height); ui.mk = Math.max(0, Math.min(10, Math.round((y - top) / step))); draw(); };
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); d.setPointerCapture?.(e.pointerId); dragging = true; at(e); const mv = (ev) => at(ev); const up = () => { dragging = false; d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', up); d.removeEventListener('pointercancel', up); }; d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up); });
    d.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { ui.mk = Math.max(0, Math.min(10, ui.mk + (e.key === 'ArrowDown' ? 1 : -1))); draw(); e.preventDefault(); } });
    draw();
  }
  function basicHotspots(S, T, M, ids) {
    const s = R.bstep(S); const st = S.b.st; const act = S.stage === 'act'; const B = (a, cls, label, k, i, v, dx, dy) => { const b = anchor(button(a, `hs ${cls}`, label, hot), k, i, v, dx, dy); if (!ids.has(a)) { b.disabled = true; delete b.dataset.gaAction; } return b; };
    const runBtn = () => { if (ids.has('run')) anchor(button('run', 'hs big', t('ui.release'), hot), stn(T) === 'board' ? 'b.board' : stn(T) === 'crane' ? 'b.dyn' : 'b.crate', 0, null, stn(T) === 'crane' ? -260 : 0, stn(T) === 'board' ? 46 : stn(T) === 'crane' ? 60 : 110); };
    if (stn(T) === 'board' && T.motion && (s.t === 'words' || s.t === 'sort')) { // hipotez / rapor panosu: seçilen kartlar tahtada tebeşirle (dünyada görünür)
      const pane = el('div', 'hs chalk'); pane.dataset.fit = 'board';
      if (s.t === 'words') for (const [k, vs] of Object.entries(s.slots)) { const v = st.w[k]; const line = el('p', 'cl'); const bl = el('b', `${v != null ? 'on' : 'gap'}${act ? ' drop' : ''}`, v != null ? (typeof v === 'number' ? `${v} N` : t(`wv.${k}.${v}`)) : '______'); bl.dataset.slot = k; line.append(el('span', null, t(`w.${k}`)), bl); pane.append(line); }
      else { const vd = s.bins.join() === 'bk,bq,bo,br'; const cols = el('div', `cols${vd ? ' vdia' : ''}`); if (vd) cols.insertAdjacentHTML('beforeend', '<svg class="vline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="3,4 50,96 97,4"/></svg>'); /* V diyagramı: sol kol kavram, üst orta soru, sağ kol sonuç, alt uç gözlem */ for (const bn of s.bins) { const col = el('div', `col${act ? ' drop' : ''}${ui.item && act ? ' ready' : ''}`); col.dataset.bin = bn; if (act) col.addEventListener('click', () => { if (ui.item) { const id = `sort-${ui.item}-${bn}`; ui.item = null; K.api.step(id); } }); col.append(el('h3', null, t(`bin.${bn}`))); for (const it of s.items) if (st.s[it] === bn) col.append(el('p', 'cl on', t(`item.${it}`))); cols.append(col); } pane.append(cols); }
      anchor(pane, 'b.grid', 10, 6);
      if (act && !s.arrows && typeof Object.values(s.slots || {})[0]?.[0] !== 'number') chalkTray(s, st); // kart tepsisi tahtanın altında: kartı boşluğa/sütuna sürükle ya da dokun
    }
    if (s.t === 'sort' && !s.arrows && stn(T) !== 'board' && worldCards(T, s)) worldSort(s, st, act);
    if (s.t === 'sort' && s.bins.includes('keep')) for (const [it, x, z, dy] of [['mass', -1.2, 0, 62], ['force', 3.4, 0, 60], ['track', -3.4, 0.9, 0], ['time', 4.6, 0.9, 0]]) if (st.s[it]) anchor(el('span', `tag num lockt ${st.s[it]}`, t(st.s[it] === 'keep' ? 'ui.lockKeep' : 'ui.lockChange', { x: t(`item.${it}`) })), 'b.lane', x, z, 0, dy); // rozet düzenekteki yerine takılır
    if (s.t === 'lift' && !(S.result && S.result.ok)) anchor(el('span', 'tag gauge neg', t('ui.liftW', { n: s.weight })), 'b.load', 0, null, -170, 30);
    if (act && stn(T) !== 'board' && worldCards(T, s) && s.t === 'words') chalkTray(s, st, true);
    if (T.table) dataTable(T, s, st, act); // L26: deney sonrası öğrenci tablo kartına yazar // deney tezgâhı: kartlar pistte, sürükle ya da dokun-bırak
    if (stn(T) === 'board') { // ölçek etiketi + ok değerleri (tahta altında / ok başında)
      const per = s.per || (s.pers ? null : null); if (per) anchor(el('span', 'tag scale', t('ui.scale', { n: per })), 'b.board', 0, null, 0, 0);
      boardArrows(s).forEach((Lb, j) => {
        const A = s.arrows && s.arrows[j]; const pj = s.pers ? s.pers[j] : null;
        if (A && A.n) anchor(el('span', `tag gauge ${A.fixed ? 'ref' : j ? 'neg' : 'pos'}`, `${A.n} N${pj ? ` · ${t('ui.scale', { n: pj })}` : ''}`), 'b.bstart', j, null, -40, -54);
        if (s.t === 'sort' && s.arrows) anchor(el('span', 'tag num', String(j + 1)), 'b.bstart', j, null, -26, -26);
        if (s.show && s.show.length > 1) anchor(el('span', 'tag num', String(j + 1)), 'b.bstart', j, null, -26, -26);
        if (s.compass) anchor(el('span', 'tag num', t(`ui.compass.${Lb.d}`)), 'b.btip', j, null, Lb.d === 'L' ? -30 : 30, -26);
      });
      if (s.scene === 'diagrams') ['d1', 'd2', 'd3'].forEach((o, i) => B(`pick-${o}`, `big tog ${st.o === o ? 'again' : 'go'}`, t(`pick.${o}`), 'b.grid', 3.5 + i * 6.5, 2.2, 0, 0));
    }
    if (!M.basic.own) M.forces.forEach((f, i) => anchor(el('span', `tag gauge ${f.sign > 0 ? 'pos' : 'neg'}`, t('ui.forceLabel', { n: f.val })), 'gauge', i, null, 0, -58 - slot(M, i, f.sign).j * 36));
    if (stn(T) === 'crane') { // dinamometre ölçeği (her aşamada görünür; bağımsızda tek bilgi kaynağı)
      if (s.t === 'num') { const key = `${S.ti}:${S.b.si}`; if (ui.mkKey !== key) { ui.mkKey = key; ui.mk = 0; } const d = anchor(dynDial(s.div, 0, t('ui.perDiv', { n: s.per }), 'N'), 'b.dyn', 0, null, 110, 0); if (S.stage === 'act') countMarker(d, s); }
      if (s.t === 'zero') anchor(dynDial(st.z, 0, t('ui.perDiv', { n: 1 }), 'N'), 'b.dyn', 0, null, 110, 0);
      if (s.t === 'hang') anchor(dynDial(st.w || 0, 10, t('ui.perDiv', { n: 1 }), 'N'), 'b.dyn', 0, null, 110, 0);
      if (s.scene === 'unit') anchor(dynDial(5, 0, '', st.o ? t(`unit.${st.o}`) : '?'), 'b.dyn', 0, null, 110, 0);
      if (s.scene === 'tools' && S.result && S.result.ok) anchor(dynDial(6, 0, t('ui.perDiv', { n: 1 }), 'N'), 'b.dyn', 0, null, 110, 0);
      if (s.caps) s.caps.forEach((cp, i) => { const sel = (S.result ? S.result.snap.o : st.o) === `c${cp}`; if (S.stage !== 'result' || !sel) return; const val = S.stage === 'result' && sel ? Math.min(s.load, cp * 1.06) : 0; anchor(dynDial(val / cp * 10, cp, t('pick.cap', { n: cp }), 'N', val >= cp), 'b.dyn', s.caps.length - 1, null, 150, 0); });
    }
    if (!act) return;
    switch (s.t) {
      case 'pp': st.r.forEach((r, j) => {
        const lbl = st.r.length > 1 ? `${j + 1}. ` : '';
        if (ui.rob === j || st.r.length === 1) for (const sd of ['L', 'R']) { if (r.side === sd && !ids.has(`r${j}-side-${sd}`)) continue; B(`r${j}-side-${sd}`, `big ${r.side === sd ? 'again' : 'rest'} tog`, `${lbl}${t(`pp.side.${sd}`)}`, 'b.rob', j, sd, 0, -64 - j * 62); }
        if (r.side && (innerHeight > 700 || st.r.length === 1 || ui.rob === j)) { const rp = worldPoint(M, 'b.rob', j, r.side); for (const [k, md] of ['push', 'pull'].entries()) { const b = B(`r${j}-mode-${md}`, `big tog ${r.mode === md ? 'again' : 'go'}`, `${lbl}${t(`pp.mode.${md}`)}`, 'b.rob', j, r.side, (k ? 1 : -1) * 70, (innerHeight > 700 ? 112 + j * 76 : 84)); b.setAttribute('aria-pressed', r.mode === md); } void rp; }
      }); runBtn(); break;
      case 'mv': { const [Rr, Ll] = KB.sides(s, st); const fx = [s.fixR || [], s.fixL || []];
        [0, 1].forEach((j) => { const adj = (s.adj || []).includes(j); const F = j ? Ll : Rr; if (!F && !adj) return; const parts = [...fx[j], ...(adj ? [st.v[j]] : [])].filter((x, q, a) => x || a.length === 1);
          anchor(el('span', `tag gauge ${j ? 'neg' : 'pos'}`, `${j && ['cart', 'bike'].includes(T.obj) ? `${t('ui.resist')} ` : !j && ['cart', 'bike'].includes(T.obj) ? `${t('ui.pushF')} ` : ''}${parts.join(' + ')}${parts.length > 1 ? ` = ${F}` : ''} N`), 'b.mvtip', j, null, (j ? -1 : 1) * 30, -44);
          if (adj && act) { const h = anchor(el('div', `hs handle ${j ? 'neg' : 'pos'}${st.v[j] ? '' : ' nudge'}`, '⟷'), 'b.mvtip', j, null, (j ? -1 : 1) * 30, 0); h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t(j ? 'ui.mvDragL' : 'ui.mvDragR')); h.setAttribute('aria-valuenow', st.v[j]); h.addEventListener('pointerdown', (e) => dragValue(e, h, 'b.mvtip', j, 0, 20, `m${j}`)); } });
        if (s.pred) anchor(el('span', `tag num flag${st.f ? '' : ' wait'}`, st.f ? s.trail ? `👣 ${t(`tr.${st.f}`)}` : `🚩 ${t(st.f === 'rest' && s.v0 ? 'fl.restM' : `fl.${st.f}`)}` : t(s.trail ? 'ui.trailAsk' : 'ui.flagAsk')), 'b.mvobj', 0, null, 0, -118);
        anchor(el('span', 'tag num', t(s.v0 ? (s.v0 > 0 ? 'mv.v0R' : 'mv.v0L') : 'mv.v00')), 'b.mvobj', 0, null, 0, 70);
        if (s.rival != null) anchor(el('span', 'tag net', t(s.chal ? 'ui.rival' : 'ui.other', { n: s.rival })), 'b.lane', -1.9, -2.1, 0, -20);
        break; }
      case 'cut': { for (let k = 1; k <= KB.MAXK; k++) { const b = B(`k=${k}`, `pt ord ${st.k === k ? 'on' : ''}`, String(k), 'b.tick', 0, k, 0, 40); b.setAttribute('aria-label', t('ui.tickAt', { k })); }
        anchor(el('span', 'tag num', t(s.v0 > 0 ? 'mv.v0R' : 'mv.v0L')), 'b.mvobj', 0, null, 0, 70);
        anchor(el('span', `tag gauge ${s.v0 > 0 ? 'neg' : 'pos'}`, t('ui.brakeF', { n: s.f })), 'b.mvobj', 0, null, (s.v0 > 0 ? -1 : 1) * 110, -40); break; }
      case 'plan': { const dock = el('div', 'pdock'); // kart sırası pistin önündeki boş karda: izleri ve lila alanı örtmez
        st.p.forEach((q, i) => { const box3 = el('div', 'pseg'); box3.append(el('b', null, t('ui.planSeg', { k: i + 1 }))); const g = el('div', 'pbtns'); for (const d of ['L', '0', 'R']) { const b = button(`p${i}-${d}`, `key${q === d ? ' on' : ''}`, PLAN[d], g); b.setAttribute('aria-label', t(`ui.plan${d}`, { k: i + 1 })); b.setAttribute('aria-pressed', q === d); } box3.append(g); dock.append(box3); });
        dock.append(el('span', 'pend', t('ui.planEnd'))); hot.append(dock); }
        if (s.goal === 'match') for (let i = 0; i < s.n; i++) { const xm = (KB.planPath(s, s.sol, i * KB.SEG).x + KB.planPath(s, s.sol, (i + 1) * KB.SEG).x) / 2; anchor(el('span', 'tag segno', String(i + 1)), 'b.lane', xm, 1.3, 0, innerHeight > 700 ? 34 : 26); } // iz bölümü ↔ an kartı
        anchor(el('span', 'tag num', t(s.v0 > 0 ? 'mv.v0R' : 'mv.v0L')), 'b.mvobj', 0, null, 0, -96); break;
      case 'crew': s.pool.forEach((n, i) => { const b = B(`crew-${i}`, `big tog crew ${st.c[i] ? 'again' : 'go'}`, t(st.c[i] ? 'ui.crewOn' : 'ui.crewOff', { n }), 'b.crew', i, null, 0, innerHeight > 700 ? -40 : -30); b.setAttribute('aria-pressed', st.c[i]); });
        s.fixL.forEach((n, i) => anchor(el('span', 'tag gauge neg', `${n} N`), 'b.lane', -2.2 - i * 0.95, i ? 0.6 : -0.1, i ? 0 : 6, innerHeight > 700 ? (i ? 62 : -92) : (i ? 44 : -66))); break;
      case 'lift': s.opts.forEach((o, i) => { const b = B(`lift-${o}`, `big tog crew ${st.m === o ? 'again' : 'go'}`, innerHeight > 700 ? t('ui.liftM', { n: o }) : `${o} N`, 'b.motor', i, null, 0, 50); b.setAttribute('aria-pressed', st.m === o); b.setAttribute('aria-label', t('ui.liftM', { n: o })); }); break;
      case 'eff': for (const [f, dx, dy] of [['L', -150, 0], ['R', 150, 0], ['Z', 0, -120]]) B(`ef-${f}`, `big tog ${st.f === f ? 'again' : 'go'}`, t(`eff.f.${f}`), 'b.obj', 0, null, dx, dy); runBtn(); break;
      case 'press': ['sponge', 'clay', 'spring'].forEach((it, i) => { if (!s.items.includes(it)) return; B(`press-${it}`, `big press ${st.p.includes(it) ? 'again' : 'go'}`, `👇 ${t(`item.${it}`)}`, 'b.bench', 1, null, (i - 1) * 250, 96); }); break;
      case 'pick': if (s.scene === 'tools') s.opts.forEach((o, i) => anchor(el('span', 'tag num', t(`pick.${o}`)), 'b.tool', i, null, 0, i % 2 ? -44 : 40));
        else if (s.caps) KB.opts(s).forEach((o, i) => { anchor(el('span', 'tag num', `${s.caps[i]} N`), 'b.dyn', i, null, 0, -92); B(`pick-${o}`, `big tog ${st.o === o ? 'again' : 'go'}`, t('pick.cap', { n: s.caps[i] }), 'b.dyn', s.caps.length - 1, null, 190, i * 66); });
        else if (s.forces) s.forces.forEach((f, i) => B(`pick-r${i}`, `big tog ${st.o === `r${i}` ? 'again' : 'go'}`, t('pick.robot', { n: i + 1 }), 'gauge', i, null, 0, 60));
        runBtn(); break;
      case 'zero': { const pm = anchor(el('div', 'hs pm'), 'b.dyn', 0, null, 110, 150); const a = button('z-down', '', '▲', pm); a.setAttribute('aria-label', t('ui.zUp')); const b2 = button('z-up', '', '▼', pm); b2.setAttribute('aria-label', t('ui.zDown')); } break;
      case 'hang': s.ws.forEach((w, i) => B(`hang-${w}`, `big ${st.h.includes(w) ? 'again' : 'go'}`, t('ui.hang', { n: w }), 'b.dyn', 0, null, -230, -60 + i * 66)); break;
      case 'pt': { const j = Math.min(ui.rob, st.pt.length - 1); for (const p of ['L', 'R', 'T', 'C']) { const b = B(`pt${j}-${p}`, `pt ${st.pt[j] === p ? 'on' : ''} ${j ? 'neg' : 'pos'}`, '●', 'b.face', 0, 'C', { L: -66, R: 66, T: 0, C: 0 }[p], { L: 0, R: 0, T: -66, C: 0 }[p]); b.setAttribute('aria-label', t(`pt.${p}`)); } if (ids.has('check')) anchor(button('check', 'hs big', t('ui.check'), hot), 'b.crate', 0, null, 0, 120); break; }
      case 'order': s.vals.forEach((v, i) => { const k = st.o.indexOf(v); const b = B(`ord-${v}`, `pt ord ${k >= 0 ? 'on' : ''}`, k >= 0 ? `${k + 1}.` : '＋', 'gauge', i, null, -92, -58 - slot(M, i, 1).j * 36); b.setAttribute('aria-label', `${v} N · ${t('ui.orderTap')}`); }); if (ids.has('check')) anchor(button('check', 'hs big', t('ui.check'), hot), 'b.crate', 0, null, 0, 120); break;
      case 'set': st.v.forEach((v, j) => { const h = anchor(el('div', `hs handle ${j ? 'neg' : 'pos'}`, '⟷'), 'tip', j, null, (j ? -1 : 1) * 34, 0); h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t('ui.dragForce')); h.setAttribute('aria-valuenow', v); h.addEventListener('pointerdown', (e) => dragValue(e, h, 'tip', j, 0, 20, `s${j}`)); const pm = anchor(el('div', 'hs pm'), 'gauge', j, null, 0, 6); button(`s${j}-down`, '', '−', pm).setAttribute('aria-label', t('ui.less')); button(`s${j}-up`, '', '+', pm).setAttribute('aria-label', t('ui.more')); }); if (ids.has('check')) anchor(button('check', 'hs big', t('ui.check'), hot), 'b.crate', 0, null, 0, 120); break;
      case 'arrow': st.a.forEach((a, j) => {
        if (s.arrows[j].fixed) return; const Lb = boardArrows(s)[j];
        if (s.pts) for (const p of ['L', 'R']) B(`a${j}-pt-${p}`, `pt ${a.pt === p ? 'on' : ''} pos`, '●', 'b.grid', Lb.pts[p][0], Lb.pts[p][1], 0, 0).setAttribute('aria-label', t(`pt.${p}`));
        if (!Lb.start && !a.pt) return;
        const h = anchor(el('div', `hs handle ${j ? 'neg' : 'pos'}${a.len ? '' : ' nudge'}`, `${st.a.length > 1 ? j + 1 : ''}✥`), 'b.btip', j, null, 0, 0);
        h.setAttribute('role', 'slider'); h.setAttribute('aria-label', t('ui.dragArrow')); h.setAttribute('aria-valuenow', a.len);
        h.addEventListener('pointerdown', (e) => dragArrow(e, h, j, Lb.start || Lb.pts[a.pt]));
      }); if (ids.has('run')) runBtn(); else if (ids.has('check')) anchor(button('check', 'hs big', t('ui.check'), hot), 'b.board', 0, null, 0, 46); break;
      default: break;
    }
  }
  /** Şema tahtasında ok ucu sürükleme: başlangıçtan dört yönde en yakın ızgara noktası (tahtanın içinde). */
  function dragArrow(e, h, j, start) {
    e.preventDefault(); h.setPointerCapture?.(e.pointerId); h.classList.add('dragging'); dragging = true;
    const move = (ev) => {
      let best = null, bd = 1e9;
      for (const d of ['R', 'L', 'U', 'D']) { const [dx, dy] = DV[d]; for (let k = 0; k <= 12; k++) { const gx = start[0] + dx * k, gy = start[1] + dy * k; if (gx < 0 || gx > BOARD.cols || gy < 0 || gy > BOARD.rows) break; const p = point('b.grid', gx, gy); const dd = Math.hypot(p.x - ev.clientX, p.y - ev.clientY); if (dd < bd) { bd = dd; best = `${d}${k}`; } } }
      h.style.left = `${ev.clientX}px`; h.style.top = `${ev.clientY}px`;
      const a = K.S.b && K.S.b.st.a && K.S.b.st.a[j]; const id = `a${j}=${best}`;
      if (best && a && `${a.d}${a.len}` !== best && K.api.legalActions().some((x) => x.id === id)) K.api.step(id);
    };
    const upH = () => { dragging = false; h.classList.remove('dragging'); h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', upH); h.removeEventListener('pointercancel', upH); render(); };
    h.addEventListener('pointermove', move); h.addEventListener('pointerup', upH); h.addEventListener('pointercancel', upH);
  }
  function renderBasicBook(S, T) {
    const s = R.bstep(S); const st = S.b.st; const act = S.stage === 'act';
    if (T.steps.length > 1) book.append(el('p', 'legend', t('ui.stepOf', { i: S.b.si + 1, n: T.steps.length })));
    const row = (label, opts2, cur, idf, cls = '') => { const r = el('div', `brow ${cls}`); if (label) r.append(el('span', 'blab', label)); const g = el('span', 'whyslot'); for (const [v, txt] of opts2) { const b = button(act ? idf(v) : null, `tile${cur === v ? ' on' : ''}`, txt, g); b.setAttribute('aria-pressed', cur === v); if (!act) b.disabled = true; } r.append(g); book.append(r); return r; };
    const cardsNote = () => { book.append(el('p', 'legend', t(s.t === 'sort' ? 'ui.cardsWorldSort' : 'ui.cardsWorld'))); const b = el('button', 'ga-button tool alt', t('ui.cardsAlt')); b.type = 'button'; b.dataset.gaUi = 'cards-alt'; b.addEventListener('click', () => { ui.alt = T.id; render(); }); book.append(b); };
    switch (s.t) {
      case 'pp': st.r.forEach((r, j) => { if (st.r.length > 1) row(t('pp.robot', { n: j + 1 }), [['L', t('pp.side.L')], ['R', t('pp.side.R')]], r.side, (v) => `r${j}-side-${v}`); row(st.r.length > 1 ? '' : t('pp.robot1'), [['push', t('pp.mode.push')], ['pull', t('pp.mode.pull')]], r.mode, (v) => `r${j}-mode-${v}`); }); if (st.r.length > 1) { const tb = el('div', 'tiles'); st.r.forEach((_, j) => { const b = button(null, `tile${ui.rob === j ? ' on' : ''}`, t('pp.robot', { n: j + 1 }), tb); b.addEventListener('click', () => { ui.rob = j; render(); }); }); book.append(tb); } break;
      case 'mv': { (s.adj || []).forEach((j) => { const r = el('div', 'pm nbpm'); r.append(el('span', 'pmn', j ? '◀' : '▶'), el('span', null, t(j ? 'ui.mvLeft' : 'ui.mvRight', { n: st.v[j] }))); button(act ? `m${j}-down` : null, '', '−', r).setAttribute('aria-label', t('ui.less')); button(act ? `m${j}-up` : null, '', '+', r).setAttribute('aria-label', t('ui.more')); book.append(r); });
        if (S.stage === 'result' && S.result && !waiting()) { const [R0, L0] = KB.sides(s, st); book.append(el('p', 'legend after', t(`mv.after.${KB.outcome(s.v0, R0 - L0)}${KB.reverses(s, R0 - L0) ? 'Back' : ''}`, { n: Math.abs(R0 - L0), obj: R.objName(T) }))); } // koşu sonrası durum: dünyada olan
        else book.append(el('p', 'legend', t(s.v0 ? 'eff.moving' : 'mv.before0')));
        if (s.trail) { const r = row(t('ui.trailRow'), KB.flagsFor(s).map((f) => [f, t(`tr.${f}`)]), st.f, (v) => `fl-${v}`, 'trails'); KB.flagsFor(s).forEach((f, i) => r.querySelectorAll('.tile')[i].insertAdjacentHTML('afterbegin', trailSvg(f, s.v0))); }
        else if (s.pred) row(t('ui.flagRow'), KB.flagsFor(s).map((f) => [f, t(f === 'rest' && s.v0 ? 'fl.restM' : `fl.${f}`)]), st.f, (v) => `fl-${v}`);
        if (s.combos) book.append(el('p', 'legend', t('ui.comboOf', { k: (st.combos || []).length + 1, n: s.combos }))); break; }
      case 'plan': book.append(el('p', 'legend', t('ui.planTip'))); break;
      case 'crew': book.append(el('p', 'legend', t('ui.crewSum', { n: st.c.filter((x) => x).length }))); break;
      case 'lift': book.append(el('p', 'legend', t('ui.liftPick'))); break;
      case 'cut': { const r = el('div', 'pm nbpm'); r.append(el('span', 'pmn', '⏱'), el('span', null, st.k ? t('ui.cutAt', { k: st.k }) : t('ui.cutAsk'))); button(act ? 'k-down' : null, '', '−', r).setAttribute('aria-label', t('ui.less')); button(act ? 'k-up' : null, '', '+', r).setAttribute('aria-label', t('ui.more')); book.append(r); book.append(el('p', 'legend', t(s.goal === 'slow' ? 'ui.cutSlow' : 'ui.cutStop'))); break; }
      case 'eff': row(t('eff.force'), [['R', t('eff.f.R')], ['L', t('eff.f.L')], ['Z', t('eff.f.Z')]], st.f, (v) => `ef-${v}`); book.append(el('p', 'legend', t(s.v0 ? 'eff.moving' : 'eff.rest'))); break;
      case 'press': book.append(el('p', 'legend', t('ui.pressAll'))); break;
      case 'sort': if (act && worldCards(T, s) && ui.alt !== T.id) cardsNote(); else s.items.forEach((it, j) => row(s.arrows ? t('ui.arrowN', { n: j + 1 }) : t(`item.${it}`), s.bins.map((b) => [b, t(`bin.${b}`)]), st.s[it], (v) => `sort-${it}-${v}`)); if (act) { const ck = button('check', `big go${KB.ready(s, st) ? '' : ' wait'}`, t('ui.check'), book); if (!KB.ready(s, st)) ck.disabled = true; } break;
      case 'pick': if (s.scene === 'tools') row('', s.opts.map((o) => [o, t(`pick.${o}`)]), st.o, (v) => `pick-${v}`); if (s.scene === 'unit') row(t('ui.unit'), s.opts.map((o) => [o, t(`unit.${o}`)]), st.o, (v) => `pick-${v}`); if (s.scene === 'tools' && st.o) book.append(el('p', 'legend', t(`tool.${st.o}`))); break;
      case 'num': case 'count': { const box = el('p', 'examans'); box.append(el('span', 'mag', String(st.v)), el('span', null, s.t === 'count' ? ` ${t('ui.rods', { n: s.unit })}` : ' N')); book.append(box);
        const pad = el('div', 'keypad'); if (s.t === 'num') { for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) { const b = button(act ? `v=${Math.min(60, st.v * 10 + k > 60 ? k : st.v * 10 + k)}` : null, 'key', String(k), pad); if (!act) b.disabled = true; } const del = button(act ? `v=${Math.floor(st.v / 10)}` : null, 'key del', '⌫', pad); if (!act) del.disabled = true; for (const [a, l] of [['v-down', '−'], ['v-up', '+']]) { const b = button(act ? a : null, 'key', l, pad); if (!act) b.disabled = true; } }
        else { button(act ? 'v-down' : null, 'key', '−', pad); button(act ? 'v-up' : null, 'key', '+', pad); }
        book.append(pad); if (act) button('check', 'big go', t('ui.check'), book); break; }
      case 'zero': book.append(el('p', 'legend', t('ui.zeroHelp'))); if (act) button('check', 'big go', t('ui.check'), book); break;
      case 'hang': { const ul = el('ul', 'examrep'); for (const w of st.h) ul.append(el('li', 'ok', t('ui.hangRow', { n: w, d: w }))); book.append(ul); break; }
      case 'pt': st.pt.forEach((p, j) => { const lead = st.pt.length > 1 ? t('pp.robot', { n: j + 1 }) : ''; if (st.pt.length > 1) { const b = button(null, `tile${ui.rob === j ? ' on' : ''}`, `${lead} · ${t('pt.pick')}`, book); b.addEventListener('click', () => { ui.rob = j; render(); }); if (ui.rob !== j) row('', ['L', 'R', 'T', 'C'].map((q) => [q, t(`pt.${q}`)]), p, (v) => `pt${j}-${v}`); } book.append(el('p', 'legend', `${lead}${lead ? ': ' : ''}${t('pt.chosen', { p: p ? t(`pt.${p}`) : '…' })}`)); if (s.dir) row(t('ui.dirLabel'), ['R', 'L', 'U', 'D'].map((d) => [d, t(`arr.${d}`)]), st.dir[j], (v) => `dir${j}-${v}`); }); break;
      case 'order': book.append(el('p', 'legend', t('ui.orderNow', { o: st.o.length ? st.o.map((v) => `${v} N`).join(' < ') : '…' }))); if (act && st.o.length) button('ord-clear', 'tile ghostb', t('ui.eqClear'), book); break;
      case 'set': break;
      case 'arrow': if (act) book.append(el('p', 'legend dragtip', t('ui.dragArrowTip'))); st.a.forEach((a, j) => { if (s.arrows[j].fixed) return; const r = el('div', 'pm nbpm arow small'); r.append(el('span', 'pmn', String(j + 1)), el('span', 'astate', t('ui.arrowState', { d: a.d ? t(`arr.${a.d}`) : '…', n: a.len })));
        for (const d of ['R', 'L', 'U', 'D']) { const b = button(act ? `a${j}-d-${d}` : null, a.d === d ? 'on' : '', t(`arr.${d}`), r); b.setAttribute('aria-label', t(`dir.word.${d}`)); }
        button(act ? `a${j}-down` : null, '', '−', r).setAttribute('aria-label', t('ui.less')); button(act ? `a${j}-up` : null, '', '+', r).setAttribute('aria-label', t('ui.more')); book.append(r); }); break;
      case 'words': if (act && worldCards(T, s) && ui.alt !== T.id) { cardsNote(); } else for (const [k, vs] of Object.entries(s.slots)) row(t(`w.${k}`), mixed(T, k, vs).map((v) => [v, typeof v === 'number' ? `${v} N` : t(`wv.${k}.${v}`)]), st.w[k], (v) => `w-${k}-${v}`); if (act) { const ck = button('check', `big go${KB.ready(s, st) ? '' : ' wait'}`, t('ui.check'), book); if (!KB.ready(s, st)) ck.disabled = true; } break;
      case 'show': if (act) button('check', 'big go', t('ui.seen'), book); break;
      default: break;
    }
    if (S.stage === 'result' && !S.result.ok && !['plan', 'crew', 'lift'].includes(s.t)) book.append(el('p', 'legend', t('ui.ghostB')));
  }
  let trophySeen = 0;
  const PLAN = { L: '←', 0: '0', R: '→' };
  /** iz kartı çizimi: nokta aralıkları hareket yönünde açılır / eşit / kısalır / hemen biter */
  const trailSvg = (f, dir) => { const X = { faster: [4, 9, 19, 34, 54], const: [4, 16.5, 29, 41.5, 54], slower: [4, 24, 39, 49, 54], rest: [4, 10] }[f]; return `<svg class="trsvg" viewBox="0 0 74 16" aria-hidden="true">${X.map((x) => `<circle cx="${dir < 0 ? 74 - x : x}" cy="8" r="3.4"/>`).join('')}<path d="${dir < 0 ? 'M12 3 L4 8 L12 13' : 'M62 3 L70 8 L62 13'}"/></svg>`; };
  const WHY_ROWS = { opp: [['why.lead', ['a'], 'why.kuvvet'], [null, ['op', 'b'], 'why.kuvvet'], ['why.dirLead', ['dir'], 'why.dirTail']],
    same: [['why.same.lead', ['op'], null], ['why.dirLead', ['dir'], null]], multi: [['why.multi.l1', ['s1'], null], ['why.multi.l2', ['s2'], 'why.multi.t2'], ['why.dirLead', ['dir'], 'why.multi.t3']],
    find: [['why.find.l1', ['a'], null], [null, ['op', 'b'], null]], bal: [['why.bal.l1', ['mag'], null], ['why.bal.l2', ['dir'], null]],
    bal0: [['why.bal0.l1', ['rest'], null], ['why.bal0.l2', ['mov'], null]], unb: [['why.unb.l1', ['need'], null], ['why.unb.l2', ['dir'], null]],
    acc: [['why.acc.l1', ['same'], null], ['why.acc.l2', ['opp'], null]], brake: [['why.brake.l1', ['first'], null], ['why.brake.l2', ['then'], null]],
    sci: [['why.sci.l1', ['hyp'], null], ['why.sci.l2', ['ctrl'], null]], eng: [['why.eng.l1', ['cv'], null], ['why.eng.l2', ['lift'], null]], mis: [['why.mis.l1', ['zero'], null], ['why.mis.l2', ['dir'], null]],
    pp: [['why.pp.l1', ['push'], null], ['why.pp.l2', ['pull'], null]], eff: [['why.eff.l1', ['same'], null], ['why.eff.l2', ['opp'], null], ['why.eff.l3', ['side'], null]],
    dyn: [['why.dyn.l1', ['val'], null], ['why.dyn.l2', ['unit'], null]], pt: [['why.pt.l1', ['start'], null], ['why.pt.l2', ['shows'], null]], mag: [['why.mag.l1', ['len'], 'why.mag.t1'], ['why.mag.l2', ['cnt'], null]],
    dir: [['why.dir.l1', ['line'], null], ['why.dir.l2', ['yon'], null]], grid: [['why.grid.l1', ['op'], 'why.grid.t1'], ['why.grid.l2', ['tip'], null]], fix: [['why.fix.l1', ['len'], null], ['why.fix.l2', ['same'], null]] };
  const fmtF = (v, ax) => (v ? t('gen.f', { n: Math.abs(v), d: t(`dir.${ax}.${v > 0 ? 'pos' : 'neg'}`) }) : '0 N');
  /** Varyant görev metni (tasks.json'da yok: farklı sayılı özgün varyant) — sayılar kurallardan. */
  function genQ(T) {
    const known = T.forces.filter((_, i) => !(T.mode === 'find' && T.unk.includes(i))).map((f) => fmtF(f, T.axis));
    const list = known.length > 1 ? `${known.slice(0, -1).join(', ')}${t('gen.and')}${known[known.length - 1]}` : known[0] || '';
    if (T.mode === 'find') return T.combos ? t('gen.design', { g: fmtF(T.goal, T.axis), n: T.combos }) : T.bal ? t('gen.bal', { list }) : t('gen.find', { list, g: fmtF(T.goal, T.axis) });
    return T.net0 != null ? t('gen.fix', { list, p: fmtF(T.net0, T.axis) }) : t('gen.net', { list });
  }
  const qText = (id) => { if (C.tasks[id]) return C.tasks[id].question; if (C.exam?.[id]) return C.exam[id].question; const T = R.task(K.S); if (T && T.id === id && T.alt) return T.basic ? t(`vq.${id}`) : genQ(T); return t(`vq.${id}`); };
  const cups = (S) => S.masteredTasks.filter((id) => !(C.exam && C.exam[id])).length; // kupa = bağımsız kökteki temiz görev (sınav ayrı)
  // "Tahminin 4 N sola": yön sözcüğü ekle
  const dirVars = (v) => { const o = { ...v }; for (const k of ['p', 'g', 'k', 'u']) if (v[`${k}d`] !== undefined) o[k] = v[`${k}d`] ? `${v[k]} N ${t(`dir.${v.ax}.${v[`${k}d`] > 0 ? 'pos' : 'neg'}`)}` : '0 N'; return o; };
  const demoMs = (T) => (1.6 + (T.mode === 'find' ? 0 : R.small(T)) * 0.55 + 0.4) * 1000;
  const MAP_GROUPS = [[1, 2], [3, 8], [9, 17], [18, 23], [24, 29], [30, 30]];
  const endEl = $('end-actions'); let endMap = false; // bitiş ekranında harita: oyun bitti, eylem yerine görünüm durumu
  function renderMap(S) {
    const open = S.done ? endMap : S.mapOpen; if (!S.done) endMap = false;
    const ov = $('mapov'); ov.hidden = !open; document.documentElement.classList.toggle('mapopen', !!open); if (!open) { ov.replaceChildren(); ov.dataset.sig = ''; return; }
    const sig = JSON.stringify([S.done, S.li, S.unlocked, S.mastery, S.badges, R.canPre(S)]); if (ov.dataset.sig === sig && ov.firstChild) return; ov.dataset.sig = sig; // her karede yeniden kurma: dokunuş kaymasın
    ov.replaceChildren(); const card = el('div', 'mapcard'); const hd = el('div', 'maphd'); hd.append(el('h2', null, t('ui.mapTitle'))); button('map', 'big', t('ui.mapClose'), hd); card.append(hd, el('p', 'legend', t('ui.mapNote')));
    if (R.canPre(S)) { const pb = button('pretest', 'big go', t('ui.preBtn', { n: R.level(S).n }), hd); hd.insertBefore(pb, hd.lastChild); pb.setAttribute('aria-describedby', 'prenote'); const pn = el('p', 'legend', t('ui.preNote')); pn.id = 'prenote'; card.append(pn); }
    MAP_GROUPS.forEach(([a, b], g) => { const box = el('section', 'mapgrp'); box.append(el('h3', null, t(`map.g${g + 1}`))); const row = el('div', 'maprow');
      R.LEVELS.forEach((L, li) => { if (L.n < a || L.n > b) return; const m = S.mastery[L.id]; const st = li === S.li && !S.done ? 'cur' : m === true ? 'done' : m === 'repaired' ? 'rep' : li <= S.unlocked ? 'open' : 'lock';
        const lab = `${L.phase === 'independent' ? `${L.n}B` : L.n} · ${t(L.titleKey)}${S.badges && S.badges[L.id] ? ' 🌟' : ''}`; const ico = { cur: '▶', done: '★', rep: '✓', open: '○', lock: '🔒' }[st];
        if (st === 'lock' || st === 'cur') { const sp = el('span', `lv ${st}`, `${ico} ${lab}`); sp.setAttribute('aria-label', `${lab} · ${t(`map.st.${st}`)}`); row.append(sp); }
        else { const bt = button(`map-${li}`, `lv ${st}`, `${ico} ${lab}`, row); bt.setAttribute('aria-label', `${lab} · ${t(`map.st.${st}`)}`); } });
      box.append(row); card.append(box); });
    ov.append(card); requestAnimationFrame(() => { const c = card.querySelector('.lv.cur'); if (c) c.scrollIntoView({ block: 'nearest' }); });
  }
  function renderHud(S) {
    { const hb = $('hudbtns'); hb.replaceChildren(); if (!S.done && !S.mapOpen && S.stage !== 'exam') button('map', 'tool mapbtn', t('ui.map'), hb); }
    renderMap(S);
    const lv = R.level(S); $('level').textContent = t('hud.level', { n: lv.n, title: t(lv.titleKey) });
    const [a, b] = S.done ? [0, 0] : R.levelSpan(S); $('progress').textContent = S.done ? '' : t('hud.task', { i: S.ti - a + 1, n: b - a + 1 }); $('progress').hidden = S.done;
    const span = S.done ? [] : S.queue.slice(a, b + 1); const need = lv.phase === 'independent' ? 2 : span.filter((q) => ['independent', 'transfer'].includes(q.phase) && !q.variant).length;
    $('mastery').hidden = S.done || !need; if (need) $('mastery').textContent = t('hud.mastery', { k: Math.min(need, span.filter((q) => S.masteredTasks.includes(q.id)).length), n: need });
    const f = S.feedback || { key: 'intro.065', tone: 'info' };
    let text = f.key.startsWith('q.') ? (qText(f.key.slice(2))) : t(f.key, dirVars(f.vars || {}));
    if (f.pre) text = `${t(f.pre)} ${text}`;
    if (f.more) text += ` ${t(f.more)}`;
    if (S.done) text = t('ui.endPick'); // bitiş metni defterde; burada yalnız sonraki adım
    if (S.stage === 'result' && waiting()) { text = t('ui.watch'); fb.dataset.tone = 'info'; fb.textContent = text; } else { fb.textContent = text; fb.dataset.tone = f.tone; }
    const won = K.api.status() === 'won';
    $('result').hidden = !won; $('result').textContent = won ? '🏆' : '';
    const end = endEl; end.replaceChildren(); if (won) tools.append(end);
    if (won) { const rec = S.end && S.end.rec && S.end.rec.length ? S.end.rec[0] : null; if (rec != null) { const L = R.LEVELS[rec]; const b = button(null, 'big dock go', t('ui.endGo', { n: `${L.n}${L.phase === 'independent' ? 'B' : ''}`, title: t(L.titleKey) }), end); b.dataset.gaUi = 'end-go'; b.dataset.li = rec; }
      const mb = button(null, 'ga-button tool', t('ui.endMap'), end); mb.dataset.gaUi = 'end-map';
      const retry = button(null, 'ga-button tool', t('ui.again'), end); retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart'); }
  }
  function renderTools(S, legal) {
    { const TK = R.task(S); document.documentElement.classList.toggle('kb', !!(TK && TK.basic)); }
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (S.stage === 'result') { const id = ids.has('next') ? 'next' : 'retry'; button(id, `big dock ${id === 'next' ? 'go' : 'again'}${waiting() ? ' wait' : ''}`, t(`ui.${id}`), tools); }
    if (ids.has('demo')) button('demo', 'big dock go', t('ui.demo'), tools); // Ece'yi izle: alt çubukta, sahnede kimseyi örtmez
    if (ids.has('skip')) button('skip', 'ga-button tool', t('ui.skip'), tools); // meydan okuma isteğe bağlı
    if (ids.has('pretest') && !S.mapOpen) button('pretest', 'ga-button tool prebtn', t('ui.preQuick'), tools); // seviye başı: biliyorum → bağımsız görevlere atla // sonuç düğmesi alt çubukta (gökyüzünde yüzmez)
    const TB = R.task(S); if (TB && !TB.basic && ids.has('run') && S.stage !== 'result') button('run', 'big dock go', t('ui.release'), tools); // BIRAK alt çubukta (etiketleri örtmez)
    if (TB && TB.basic && S.stage === 'act') { const bs = R.bstep(S); const id = ids.has('run') ? 'run' : ids.has('check') ? 'check' : null; const lbl = (id || (bs.run || KB.runs(bs) ? 'run' : 'check')) === 'run' ? t('ui.release') : bs.t === 'show' ? t('ui.seen') : t('ui.check'); const b = button(id, `big dock ${id ? 'go' : 'go wait'}`, lbl, tools); if (!id) { b.disabled = true; delete b.dataset.gaAction; } }
    if (ids.has('hint')) button('hint', 'ga-button tool', t(R.independent(S) ? 'ui.hintIndep' : 'ui.hint', { n: R.maxHint(S) - S.taskHint }), tools);
    if (!S.done) button('listen', 'ga-button tool', t('ui.listen'), tools);
    if (on3d() && !S.done && S.stage !== 'exam') button(null, 'ga-button tool', t('ui.resetCam'), tools).addEventListener('click', () => V3.api && V3.api.resetCamera());
  }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
  bridge.on('init', (p) => { muted = !!p.muted; syncMute(); if (muted) stopMusic(); if (p.savedSnapshot) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } } render(); });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); if (muted) stopMusic(); else startMusic(); });
  bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

  // ------------------------------------------------------------ eylem
  function speak(text) { if (muted || FAST || !('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch { /* sesli okuma yok */ } }
  function onStep(action) {
    const S = K.S; const id = action.id;
    if (id === 'listen') { const T = R.task(S); if (T.basic) { speak(qText(T.id)); relay(S.events); return; } speak(T.setup === 'student' && S.stage === 'setup' ? t('q.read') : qText(T.id)); }
    if (id.startsWith('why-')) { if (S.feedback.tone === 'ok') sfx.ok0(); else sfx.hmm0(); }
    if (/^f\d|^net|^tog-|^flip-/.test(id)) sfx.tick();
    if (id.startsWith('claim-')) { if (S.feedback.tone === 'ok') sfx.ok0(); else sfx.hmm0(); }
    if (id === 'link' || id === 'pair-rest') sfx.pop(0);
    if (id.startsWith('link-same')) sfx.hmm0();
    if (id === 'demo') { const T = R.task(S); demo.task = `${T.id}:${S.ti}`; demo.t = performance.now(); for (let k = 0; k < R.small(T); k++) setTimeout(() => sfx.pop(k), 1600 + k * 550); }
    if (id === 'eq-check') { if (S.stage === 'net') sfx.ok0(); else sfx.hmm0(); }
    if (/^(tile|eq-s|dir-)/.test(id)) sfx.tick();
    if (id === 'next' && S.masteredTasks.length > trophySeen) { trophySeen = S.masteredTasks.length; sfx.crowd(); }
    if (id === 'run' && S.result && S.result.basic && R.task(S).id === 'ch19' && !FAST) for (let k = 1; k <= 4; k++) setTimeout(() => sfx.pop(k), 450 + k * 600); // fener vuruşları
    if (id === 'run' && S.result) { sfx.whistle(); sfx.slide(); if (S.result.ok) { sfx.ok(); sfx.crowd(); } else sfx.hmm(); }
    if (id === 'check' && S.result && S.result.basic) { if (S.result.ok) sfx.ok0(); else sfx.hmm0(); }
    if (/^(r\d-|ef-|sort-|pick-|v=|v-|z-|p\d-|crew-|lift-|pt\d|dir\d|ord-|s\d|a\d|w-)/.test(id)) sfx.tick();
    if (id.startsWith('press-')) { tone(180, 0.25, 'triangle', 0.12, 0, 90); tone(520, 0.2, 'sine', 0.06, 0.55, 700); }
    if (id.startsWith('hang-')) tone(420, 0.5, 'sine', 0.09, 0, 260);
    relay(S.events); save();
  }
  const resume = (li) => { if (!R.resumeAt(K.S, li)) return false; endMap = false; render(); save(); return true; };
  K.api.resumeAt = resume;
  document.addEventListener('click', (e) => {
    if (K.S.done) { // bitiş ekranı: önerilen seviyeye ya da haritadan seçilen seviyeye dön (kazanılan ustalık durur)
      const go = e.target.closest('[data-ga-ui="end-go"]'); if (go) { resume(+go.dataset.li); return; }
      if (e.target.closest('[data-ga-ui="end-map"]')) { endMap = true; render(); return; }
      const mb = e.target.closest('#mapov [data-ga-action]'); if (mb) { const q = /^map-(\d+)$/.exec(mb.dataset.gaAction); if (q) resume(+q[1]); else { endMap = false; render(); } return; }
    }
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled && b.dataset.gaAction !== 'link') K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const S = K.S; if (!S || S.done) return;
    const map = { ArrowRight: 'net-up', ArrowUp: 'net-up', ArrowLeft: 'net-down', ArrowDown: 'net-down', Enter: S.stage === 'act' ? (K.api.legalActions().some((a) => a.id === 'run') ? 'run' : 'check') : S.stage === 'net' || S.stage === 'find' ? 'run' : S.stage === 'result' ? (S.result.ok || R.independent(S) ? 'next' : 'retry') : null };
    const id = map[e.key]; if (id && S.stage !== 'setup' && K.api.legalActions().some((a) => a.id === id)) { e.preventDefault(); K.api.step(id); }
  });
  function render() {
    const S = K.S; const legal = K.api.legalActions(); const ex = !S.done && S.stage === 'exam';
    document.documentElement.classList.toggle('exam', ex);
    renderNotebook(S); renderTools(S, legal); renderHud(S); resize();
    if (on3d() && !S.done && !ex) V3.api.update(worldModel(S)); else if (on3d() && S.done) { V3.api.trophies(cups(S)); V3.api.celebrate(); }
    if (!dragging) layoutHotspots(S, legal); else for (const e of hot.querySelectorAll('.tag')) e.remove(); dirty = true;
  }
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else { trophySeen = K.S.masteredTasks.length; demo.task = ''; demo.t = 0; sel = null; ui.item = null; endMap = false; shownTok = null; waitT = 0; } scheduleRender(); });
  K.api.structureWitness = () => { const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-04-v2', routes: [{ seed, actions: R.solve(H.S) }] }; };
  K.api.jumpTo = (li) => { const ok = R.jumpTo(K.S, li); render(); return ok; }; // seviye seçimi (öğretmen/test): ?level=<sıra>
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  if (params.has('level')) K.api.jumpTo(Number(params.get('level')));
  addEventListener('resize', () => { resize(); render(); });
  resize(); render(); setViewAttr();
  window.__KA2__ = { view: () => (on3d() ? '3d' : '2d'), stats: () => (V3.api ? V3.api.stats() : null), ready: () => (V3.api ? V3.api.ready : Promise.resolve()), reason: () => V3.reason, running: () => !!(V3.api && V3.api.running()),
    probe: () => { const f = V3.api.point('b.face', 0, 'C'), z = V3.api.point('b.zone', 0, 1); return { fx: f.x, fy: f.y, zx: z.x, zy: z.y }; } }; // test: pist noktalarının ekrandaki yeri (kamera doğru sahnede mi)
  window.__VIEW3D__ = { camera: () => (V3.api ? V3.api.camera() : null) };
  start3d();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  let wasRunning = false;
  let demoWas = false;
  (function loop() { const S0 = K.S; const dOn = !!(demo.t && S0 && !S0.done && performance.now() - demo.t < demoMs(R.task(S0))); if (demoWas && !dOn) render(); demoWas = dOn; const r = running(); if (!r && waitT && (wasRunning || performance.now() - waitT > 1500)) { shownTok = K.S.result ? K.S.result.tok : null; waitT = 0; render(); } wasRunning = r; if (dirty || !on3d()) { dirty = false; drawWorld(); } requestAnimationFrame(loop); })();
})();
