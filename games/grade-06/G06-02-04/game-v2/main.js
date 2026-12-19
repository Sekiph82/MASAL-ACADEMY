// Kuvvet Arenası v2 (G06-02-04) — görünüm denetleyicisi. Kurallar rules.js'te (saf); bu dosya durumu okur, eylemleri
// kernel'e iletir. Kalıp: G06-01-17 Şehir Mimarı main.js (ses, 3D başlatma/yedek, köprü+kayıt, dünya izdüşümlü DOM
// hedefleri). Öğrenme mekaniği dünyada: tutamaç sürükle (ok boyu = N), zıt blokları eşle, bileşke okunu kur, BIRAK.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const C = window.KA_V2_CONTENT;
  const { worldPoint, GEOM, COL, slot } = await import('./geom.js');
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
    const T = R.task(S); const find = T.mode === 'find'; const live = find && !R.independent(S) && T.phase !== 'partial';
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
  const curVal = (prefix) => { if (prefix === 'net') return K.S.net; const i = +prefix.slice(1); const T = R.task(K.S); return T.mode === 'find' && T.free ? K.S.sg[i] * K.S.vals[i] : K.S.vals[i]; };
  const isCurrent = (prefix, v) => curVal(prefix) === v;
  function layoutHotspots(S, legal) {
    if (!S.done && S.stage === 'exam') { hot.replaceChildren(); return; } // sınav düz sayfa: dünyada hedef yok
    hot.replaceChildren();
    if (S.done) return;
    const ids = new Set(legal.map((a) => a.id)); const T = R.task(S); const M = worldModel(S);
    const x = T.axis === 'x';
    // Dinamometre okumaları (her zaman; bağımsızda tek bilgi kaynağı)
    if (!x && S.stage !== 'setup' && S.stage !== 'eq') anchor(el('span', 'tag gauge wt lead', t('ui.weightTag', { w: 4 })), 'weight', 0, null, 200, 0); // ağırlık ⇅ kanca desteği: yanda, kılavuz çizgiyle
    M.forces.forEach((f, i) => {
      const ok = S.stage === 'setup' && f.val === f.target; const sgn = f.val || !f.free ? f.sign : 1;
      if (f.unk && !f.val && !f.off) return; // kurulmamış bilinmeyen (0 N): etiket yok, tutamaç var
      const j = slot(M, i, sgn > 0 ? 1 : -1).j; // aynı yöndeki etiketler basamaklı (üst üste binmez)
      anchor(el('span', `tag gauge ${sgn > 0 ? 'pos' : 'neg'}${ok ? ' ok' : ''}${f.off ? ' off' : ''}`, t('ui.forceLabel', { n: f.off ? f.target : f.val })), 'gauge', i, null, 0, x ? -58 - j * 36 : j * 30);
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
      anchor(button('run', 'hs big', t('ui.release'), hot), 'crate', 0, null, x ? 0 : -330, x ? 96 : 0);
    }
    if (M.find && S.stage !== 'demo') anchor(el('span', 'tag net tgt', t('ui.target', { n: Math.abs(M.target) })), 'targetbase', 0, null, x ? -120 : -150, x ? -8 : 0); // okların başında, sol yanda
    if (ids.has('demo')) anchor(button('demo', 'hs big go', t('ui.demo'), hot), 'crate', 0, null, 0, x ? 96 : -150);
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
      const pm = anchor(el('div', 'hs pm'), 'netbase', 0, null, x ? 0 : 110, x ? -100 : 0);
      const a = button('net-down', '', x ? '◀' : '▼', pm); a.setAttribute('aria-label', t('ui.netLess'));
      const b = button('net-up', '', x ? '▶' : '▲', pm); b.setAttribute('aria-label', t('ui.netMore'));
      anchor(button('run', 'hs big', t('ui.release'), hot), 'crate', 0, null, x ? 0 : -330, x ? 96 : 0);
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
    if (S.ti === a && S.exam.mag === '') book.append(el('p', 'legend', t('lvstart.exam'))); // sınav sayfasında geri bildirim şeridi yok: giriş notu defterde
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
    for (const e of S.examLog) ul.append(el('li', e.ok ? 'ok' : 'no', e.ok ? t('exam.rowOk', { id: e.id }) : t('exam.rowNo', { id: e.id, why: t(`exam.why.${e.code}`), lv: Number(String(e.repair).slice(-2)) })));
    book.append(ul);
  }
  function renderNotebook(S) {
    book.replaceChildren();
    if (S.done) { if (S.mastered) book.append(el('h2', null, t('ending.cheer'))); book.append(el('p', 'prompt', t(S.mastered ? 'ending.mastered' : 'ending.practice'))); renderExamReport(S); return; }
    const T = R.task(S);
    if (S.stage === 'exam') { renderExam(S, T); return; }
    book.append(el('h2', null, t(`phase.${T.phase}`)));
    // kadranlı görevde sayılar metinde verilmez (kurulum bitene dek): öğrenci kuvveti kadrandan okur
    const q = T.setup === 'student' && S.stage === 'setup' && !T.from ? t('q.read') : qText(T.id);
    book.append(el('p', 'prompt', q));
    if (T.setup === 'student' && S.stage === 'setup' && !T.from) book.append(el('p', 'team', t('setup.read')));
    if (S.stage === 'claim') { // iddia sınama: deneyin sonucuna göre seç (rehberli yanlışta açıklama okunur, yeniden seçilir)
      const cid = T.base || T.id; book.append(el('h2', null, t('step.claim'))); book.append(el('p', 'prompt', t(`claim.${cid}.q`)));
      const g = el('div', 'tiles claim'); for (const o of T.claim.opts) button(`claim-${o}`, 'tile', t(`claim.${cid}.opt.${o}`), g); book.append(g); return;
    } // sayılar metinde değil: dinamometre kadranından okunur
    if (S.stage === 'explain') {
      // Yöntemi üret: iki boşluklu cümle + yön; her kutu iki seçenek arasında dokunarak değişir, sonra Denetle
      book.append(el('h2', null, t('ui.why')));
      const kind = R.whyKind(T); const slots = R.WHY[kind].slots;
      const row = (lead, keys, tail) => { const r = el('p', 'why'); if (lead) r.append(el('span', null, t(lead)));
        for (const k of keys) { const g = el('span', 'whyslot'); for (const v of slots[k]) { const b2 = button(`why-${k}-${v}`, `tile${S.why[k] === v ? ' on' : ''}`, t(`why.v.${v}`), g); b2.setAttribute('aria-pressed', S.why[k] === v); } r.append(g); }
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
    lg.append(sw(COL.pos), sw(COL.neg), sw(COL.net), el('span', null, t('ui.legend'))); if (T.mode === 'find') lg.append(sw(COL.target), el('span', null, t('ui.legendTarget')));
    book.append(lg);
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
  let trophySeen = 0;
  const WHY_ROWS = { opp: [['why.lead', ['a'], 'why.kuvvet'], [null, ['op', 'b'], 'why.kuvvet'], ['why.dirLead', ['dir'], 'why.dirTail']],
    same: [['why.same.lead', ['op'], null], ['why.dirLead', ['dir'], null]], multi: [['why.multi.l1', ['s1'], null], ['why.multi.l2', ['s2'], 'why.multi.t2'], ['why.dirLead', ['dir'], 'why.multi.t3']],
    find: [['why.find.l1', ['a'], null], [null, ['op', 'b'], null]], bal: [['why.bal.l1', ['mag'], null], ['why.bal.l2', ['dir'], null]] };
  const fmtF = (v, ax) => (v ? t('gen.f', { n: Math.abs(v), d: t(`dir.${ax}.${v > 0 ? 'pos' : 'neg'}`) }) : '0 N');
  /** Varyant görev metni (tasks.json'da yok: farklı sayılı özgün varyant) — sayılar kurallardan. */
  function genQ(T) {
    const known = T.forces.filter((_, i) => !(T.mode === 'find' && T.unk.includes(i))).map((f) => fmtF(f, T.axis));
    const list = known.length > 1 ? `${known.slice(0, -1).join(', ')}${t('gen.and')}${known[known.length - 1]}` : known[0] || '';
    if (T.mode === 'find') return T.combos ? t('gen.design', { g: fmtF(T.goal, T.axis), n: T.combos }) : T.bal ? t('gen.bal', { list }) : t('gen.find', { list, g: fmtF(T.goal, T.axis) });
    return T.net0 != null ? t('gen.fix', { list, p: fmtF(T.net0, T.axis) }) : t('gen.net', { list });
  }
  const qText = (id) => { if (C.tasks[id]) return C.tasks[id].question; if (C.exam?.[id]) return C.exam[id].question; const T = R.task(K.S); if (T && T.id === id && T.alt) return genQ(T); return t(`vq.${id}`); };
  const cups = (S) => S.masteredTasks.filter((id) => !(C.exam && C.exam[id])).length; // kupa = bağımsız kökteki temiz görev (sınav ayrı)
  // "Tahminin 4 N sola": yön sözcüğü ekle
  const dirVars = (v) => { const o = { ...v }; for (const k of ['p', 'g', 'k', 'u']) if (v[`${k}d`] !== undefined) o[k] = v[`${k}d`] ? `${v[k]} N ${t(`dir.${v.ax}.${v[`${k}d`] > 0 ? 'pos' : 'neg'}`)}` : '0 N'; return o; };
  const demoMs = (T) => (1.6 + (T.mode === 'find' ? 0 : R.small(T)) * 0.55 + 0.4) * 1000;
  function renderHud(S) {
    const lv = R.level(S); $('level').textContent = t('hud.level', { n: lv.n, title: t(lv.titleKey) });
    const [a, b] = S.done ? [0, 0] : R.levelSpan(S); $('progress').textContent = S.done ? '' : t('hud.task', { i: S.ti - a + 1, n: b - a + 1 }); $('progress').hidden = S.done;
    const span = S.done ? [] : S.queue.slice(a, b + 1); const need = lv.phase === 'independent' ? 2 : span.filter((q) => ['independent', 'transfer'].includes(q.phase) && !q.variant).length;
    $('mastery').hidden = S.done || !need; if (need) $('mastery').textContent = t('hud.mastery', { k: Math.min(need, span.filter((q) => S.masteredTasks.includes(q.id)).length), n: need });
    const f = S.feedback || { key: 'intro.065', tone: 'info' };
    let text = f.key.startsWith('q.') ? (qText(f.key.slice(2))) : t(f.key, dirVars(f.vars || {}));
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
    if (S.stage === 'result') { const id = ids.has('next') ? 'next' : 'retry'; button(id, `big dock ${id === 'next' ? 'go' : 'again'}${waiting() ? ' wait' : ''}`, t(`ui.${id}`), tools); } // sonuç düğmesi alt çubukta (gökyüzünde yüzmez)
    if (ids.has('hint')) button('hint', 'ga-button tool', t(R.independent(S) ? 'ui.hintIndep' : 'ui.hint', { n: R.maxHint(S) - S.taskHint }), tools);
    button('listen', 'ga-button tool', t('ui.listen'), tools);
    if (on3d() && S.stage !== 'exam') button(null, 'ga-button tool', t('ui.resetCam'), tools).addEventListener('click', () => V3.api && V3.api.resetCamera());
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
    if (id === 'listen') { const T = R.task(S); speak(T.setup === 'student' && S.stage === 'setup' ? t('q.read') : qText(T.id)); }
    if (id.startsWith('why-')) { if (S.feedback.tone === 'ok') sfx.ok0(); else sfx.hmm0(); }
    if (S.done && V3.api && V3.api.celebrate) V3.api.celebrate();
    if (/^f\d|^net|^tog-|^flip-/.test(id)) sfx.tick();
    if (id.startsWith('claim-')) { if (S.feedback.tone === 'ok') sfx.ok0(); else sfx.hmm0(); }
    if (id === 'link' || id === 'pair-rest') sfx.pop(0);
    if (id.startsWith('link-same')) sfx.hmm0();
    if (id === 'demo') { const T = R.task(S); demo.task = `${T.id}:${S.ti}`; demo.t = performance.now(); for (let k = 0; k < R.small(T); k++) setTimeout(() => sfx.pop(k), 1600 + k * 550); }
    if (id === 'eq-check') { if (S.stage === 'net') sfx.ok0(); else sfx.hmm0(); }
    if (/^(tile|eq-s|dir-)/.test(id)) sfx.tick();
    if (id === 'next' && S.masteredTasks.length > trophySeen) { trophySeen = S.masteredTasks.length; sfx.crowd(); }
    if (id === 'run') { sfx.whistle(); sfx.slide(); if (S.result.ok) { sfx.ok(); sfx.crowd(); } else sfx.hmm(); }
    relay(S.events); save();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled && b.dataset.gaAction !== 'link') K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const S = K.S; if (!S || S.done) return;
    const map = { ArrowRight: 'net-up', ArrowUp: 'net-up', ArrowLeft: 'net-down', ArrowDown: 'net-down', Enter: S.stage === 'net' || S.stage === 'find' ? 'run' : S.stage === 'result' ? (S.result.ok || R.independent(S) ? 'next' : 'retry') : null };
    const id = map[e.key]; if (id && S.stage !== 'setup' && K.api.legalActions().some((a) => a.id === id)) { e.preventDefault(); K.api.step(id); }
  });
  function render() {
    const S = K.S; const legal = K.api.legalActions(); const ex = !S.done && S.stage === 'exam';
    document.documentElement.classList.toggle('exam', ex);
    renderNotebook(S); renderTools(S, legal); renderHud(S); resize();
    if (on3d() && !S.done && !ex) V3.api.update(worldModel(S)); else if (on3d() && S.done && V3.api.trophies) V3.api.trophies(cups(S));
    if (!dragging) layoutHotspots(S, legal); else for (const e of hot.querySelectorAll('.tag')) e.remove(); dirty = true;
  }
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); scheduleRender(); });
  K.api.structureWitness = () => { const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-04-v2', routes: [{ seed, actions: R.solve(H.S) }] }; };
  K.api.jumpTo = (li) => { const ok = R.jumpTo(K.S, li); render(); return ok; }; // seviye seçimi (öğretmen/test): ?level=<sıra>
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  if (params.has('level')) K.api.jumpTo(Number(params.get('level')));
  addEventListener('resize', () => { resize(); render(); });
  resize(); render(); setViewAttr();
  window.__KA2__ = { view: () => (on3d() ? '3d' : '2d'), stats: () => (V3.api ? V3.api.stats() : null), ready: () => (V3.api ? V3.api.ready : Promise.resolve()), reason: () => V3.reason, running: () => !!(V3.api && V3.api.running()) };
  window.__VIEW3D__ = { camera: () => (V3.api ? V3.api.camera() : null) };
  start3d();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  let wasRunning = false;
  let demoWas = false;
  (function loop() { const S0 = K.S; const dOn = !!(demo.t && S0 && !S0.done && performance.now() - demo.t < demoMs(R.task(S0))); if (demoWas && !dOn) render(); demoWas = dOn; const r = running(); if (!r && waitT && (wasRunning || performance.now() - waitT > 1500)) { shownTok = K.S.result ? K.S.result.tok : null; waitT = 0; render(); } wasRunning = r; if (dirty || !on3d()) { dirty = false; drawWorld(); } requestAnimationFrame(loop); })();
})();
