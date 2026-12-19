// Kuvvet Arenası (G06-02-04) — ERA Academy görünümü (KA-M4/M5).
// Kurallar rules.js (doğrulanmış); görev yapılandırması task-config.js; fizik physics.js; görseller era-assets.js.
// Görünüm durumu okur, eylemleri GA kernel'e iletir. Tüm metinler dinamiktir (görsellere metin gömülmez).
// Ekranlar: ana ekran (#home, master görseli) ve oyun ekranı (üst bar, tek soru paneli, deney verileri, alt kontrol paneli).
(async function () {
  const t0 = await window.GAI18n;
  const t = (k, v) => { try { return t0(k, v); } catch { return ''; } };
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const A = window.ERA_ASSETS || {};
  const CFG = window.KA_TASK_CONFIG || {};
  const P = window.KA_PHYSICS;
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => FAST || reduced.matches;
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage'); const g = canvas.getContext('2d');
  const hot = $('hotspots'); const fb = $('feedback');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const FONT = '"Atkinson Hyperlegible Next", system-ui, sans-serif';
  let dirty = true;

  // ------------------------------------------------------------ görünüm: 3D ana görünüm (Three.js r187, view3d.js; WebGL çalışınca varsayılan).
  // 2D eski görünümdür ve yalnız teknik yedektir (WebGL yok / hata / bağlam kaybı / çok yavaş cihaz): oyun 2D'de de biter.
  // 3D yalnız görünüm: kural, içerik, __GA__ ve data-ga-action düğmeleri aynıdır; 3D vekile dokunmak aynı DOM düğmesine tıklar.
  const V3 = { want: true, api: null, reason: '', loading: null };
  { let v = params.get('view'); try { v = v || localStorage.getItem('ka.view'); } catch { /* depolama yok */ } if (v === '2d') V3.want = false; }
  const on3d = () => !!(V3.api && V3.api.ok);
  let fr = null; // bu karenin 3D bilgisi (2D çizim yerleşiminden; aynı sayılar)
  function setViewAttr() { document.documentElement.dataset.view = on3d() ? '3d' : '2d'; if (V3.reason) document.documentElement.dataset.view3dFallback = V3.reason; else delete document.documentElement.dataset.view3dFallback; }
  function stop3d(reason = '') {
    if (V3.api && V3.api.ok) { try { V3.api.dispose(); } catch { /* yedek */ } }
    V3.api = null; V3.reason = reason; setViewAttr(); dirty = true;
  }
  function start3d() {
    if (V3.api || V3.loading) return V3.loading;
    V3.loading = import('./view3d.js').then((m) => {
      if (!V3.want) return;
      const api = m.create({
        world: $('world'), assets: A, reduced, fast: FAST, quality: params.get('quality'), floorY: FLOOR,
        onFail: (why) => { stop3d(why); render(); },
        onTap: (id) => {
          if (document.querySelector('dialog[open]') || view.screen !== 'play') return;
          const b = [...document.querySelectorAll('[data-ga-action]')].find((x) => x.dataset.gaAction === id);
          if (b && !b.disabled) b.click(); // aynı DOM eylem yolu (document click → K.api.step)
        },
        requestDraw: () => { dirty = true; },
      });
      if (api.ok) { V3.api = api; V3.reason = ''; } else V3.reason = api.reason || 'webgl';
    }).catch((e) => { V3.reason = `load: ${(e && e.message) || e}`; }).finally(() => { V3.loading = null; setViewAttr(); dirty = true; if (ready) render(); });
    return V3.loading;
  }

  // ------------------------------------------------------------ görseller (ERA asset paketi; yüklendikçe çizilir)
  const img = {};
  function im(key) {
    if (!A[key]) return null;
    if (!img[key]) { const e = new Image(); e.onload = () => { dirty = true; }; e.src = A[key].src; img[key] = e; }
    return img[key].complete && img[key].naturalWidth ? img[key] : null;
  }
  Object.keys(A).forEach((k) => { if (/^(arena|lab|depot|robot-|student-|crates|dynamometers|control|vehicles)/.test(k)) im(k); });
  /** Sprite'ı ayak noktasına (x, y) h yüksekliğinde çiz. Sheet sprite'ları sağa bakar; flip sola çevirir. */
  function spr(key, x, y, h, { flip = false, rot = 0, alpha = 1, sx = 1, anchor = 'foot' } = {}) {
    const e = im(key); if (!e) return null;
    const a = A[key]; const w = (a.w * h) / a.h;
    g.save(); g.globalAlpha = alpha; g.translate(x, y); if (rot) g.rotate(rot); g.scale(flip ? -sx : sx, 1);
    const oy = anchor === 'foot' ? -h : anchor === 'center' ? -h / 2 : 0;
    g.drawImage(e, -w / 2, oy, w, h); g.restore();
    return { w, h };
  }
  const sprW = (key, h) => (A[key] ? (A[key].w * h) / A[key].h : h);

  // ------------------------------------------------------------ ses: efekt ve müzik ayrı (WebAudio sentez; dosya/lisans yok)
  let muted = params.has('mute'); let musicOn = false; let ac = null;
  const actx = () => (ac = ac || new AudioContext());
  const tone = (f, d = 0.12, type = 'sine', v = 0.15, delay = 0, slide = 0) => {
    if (muted || FAST) return;
    try {
      const a = actx(); const o = a.createOscillator(), gn = a.createGain(); const ts = a.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, ts); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, ts + d);
      gn.gain.setValueAtTime(0.0001, ts); gn.gain.exponentialRampToValueAtTime(v, ts + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, ts + d);
      o.connect(gn).connect(a.destination); o.start(ts); o.stop(ts + d + 0.02);
    } catch { /* ses yoksa sessiz devam */ }
  };
  const noise = (d = 0.4, f0 = 400, f1 = 2400, v = 0.12) => {
    if (muted || FAST) return;
    try {
      const a = actx(); const len = Math.floor(a.sampleRate * d); const buf = a.createBuffer(1, len, a.sampleRate); const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = a.createBufferSource(); src.buffer = buf; const bp = a.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f0, a.currentTime); bp.frequency.exponentialRampToValueAtTime(f1, a.currentTime + d);
      const gn = a.createGain(); gn.gain.value = v; src.connect(bp).connect(gn).connect(a.destination); src.start();
    } catch { /* sessiz */ }
  };
  const sfx = {
    tick: () => tone(660, 0.05, 'triangle', 0.06),
    ok: () => { tone(659, 0.12); tone(988, 0.2, 'sine', 0.12, 0.09); },
    warn: () => tone(180, 0.25, 'triangle', 0.12, 0, 0.8),
    run: () => { noise(0.9, 300, 1800, 0.1); tone(110, 0.6, 'sawtooth', 0.04, 0, 1.6); },
    cheer: () => { noise(0.7, 900, 2600, 0.07); tone(784, 0.15, 'sine', 0.1, 0.05); tone(1175, 0.3, 'sine', 0.08, 0.18); },
  };
  const SCALE = [262, 294, 330, 392, 440, 523, 587]; const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 2, 4]; let beat = 0;
  setInterval(() => { if (!musicOn || muted || FAST || document.hidden) return; const n = PATTERN[beat++ % PATTERN.length]; tone(SCALE[n], 0.35, 'sine', 0.035); if (beat % 4 === 1) tone(SCALE[n] / 2, 0.6, 'triangle', 0.025); }, 420);

  // ------------------------------------------------------------ profil (paylaşılan profil sisteminden; yalnız takma ad)
  const profile = { nickname: '', grade: 6 };
  const CH = [[1, 3], [4, 8], [9, 15], [16, 19], [20, 23], [24, 28], [29, 31]]; // bölüm → seviye aralığı
  const chapterOf = (n) => 1 + CH.findIndex(([a, b]) => n >= a && n <= b);
  const RANKS = [0, 60, 250, 480]; // yıldız eşikleri (200 görev × en çok 3); kaybedilmez
  const rankOf = (stars) => RANKS.reduce((r, s, i) => (stars >= s ? i : r), 0);
  const view = { screen: params.has('play') ? 'play' : 'home', speedOn: true, scroll: 0, session: { tasks: 0, levels: 0, careful: 0, exps: 0 } };
  function setScreen(s) { view.screen = s; document.body.dataset.screen = s; render(); }

  // ------------------------------------------------------------ kamera: dünya 1000×560, üst bar ile alt bar arası
  const REG = { w: 1000, h: 560 };
  const cam = { s: 1, ox: 0, oy: 0, W: 0, H: 0, dpr: 1, top: 0, bot: 0 };
  function resizeCanvas() {
    cam.dpr = Math.min(window.devicePixelRatio || 1, 2); cam.W = innerWidth; cam.H = innerHeight;
    canvas.width = Math.round(cam.W * cam.dpr); canvas.height = Math.round(cam.H * cam.dpr);
    canvas.style.width = `${cam.W}px`; canvas.style.height = `${cam.H}px`;
  }
  // öğrenci görselleri bel hizasında kesik yarım boy çizimlerdir: zemine değil, görünen sahnenin alt kenarına oturtulur
  // (ön planda sunucu gibi), böylece kesik kenar alt çubukla hizalanır.
  const BUST = () => (cam.bot - cam.oy) / cam.s + 6;
  const TALL = new Set(['lift', 'twin', 'trio', 'grid', 'compass', 'gauge', 'deform']);
  function fitCamera() {
    const home = view.screen === 'home';
    const top = home ? 0 : $('hud').getBoundingClientRect().bottom;
    const br = $('bar').getBoundingClientRect(); const bot = home || !br.height ? cam.H : br.top;
    if (!home) document.documentElement.style.setProperty('--bar-real', `${Math.ceil(cam.H - bot)}px`);
    const h = Math.max(200, bot - top);
    cam.top = top; cam.bot = bot;
    // yatay deney sahnelerinde boş gökyüzü kırpılır (görünen dünya yüksekliği 400): sahne ve karakterler büyür.
    // Dikey/çok satırlı sahneler (asansör, ikiz/üçlü pist, ızgara, pusula, gösterge, deformasyon) tam yükseklikte kalır.
    const S0 = K && K.S; const sc = !home && S0 && !S0.done ? R.task(S0).scene : null;
    const vh = sc && !TALL.has(sc) ? 400 : REG.h;
    cam.s = Math.min(cam.W / REG.w, h / vh);
    cam.ox = (cam.W - REG.w * cam.s) / 2;
    if (!home) {
      // deney odağını (dünya x≈560) soru paneli ile veri paneli arasındaki boşluğun ortasına getir
      const q = $('qpanel').getBoundingClientRect(); const d = $('data').getBoundingClientRect();
      const dl = d.width ? d.left : cam.W;
      if (q.width && dl > q.right) {
        // sahne soru panelinin altındaki boş alanı da kullanır: deney odağı ekranın ortasına yakın, sağdaki hedef görünür kalır
        const want = Math.min((q.right + dl) / 2, cam.W / 2 - 20) - 560 * cam.s;
        cam.ox = Math.min(cam.W - 985 * cam.s, want);
      }
      cam.qb = q.width ? q : null; cam.db = d.width ? d : null; // ok etiketleri panellerin altında kalmasın (drawHorizontal)
      // yatay sahnede tüm robotlar ve cisim ekranda kalsın (kenarda yarım robot olmasın)
      const E = view.ext; const T0 = S0 && !S0.done ? R.task(S0) : null;
      if (E && T0 && E.key === T0.id) {
        const m = 10; const need = (E.max - E.min) * cam.s + 2 * m;
        if (need > cam.W) cam.s = (cam.W - 2 * m) / (E.max - E.min);
        cam.ox = Math.min(Math.max(cam.ox, m - E.min * cam.s), cam.W - m - E.max * cam.s);
      }
    }
    cam.oy = home ? top + (h - REG.h * cam.s) / 2 + 30 * cam.s : top + (h - REG.h * cam.s);
  }

  // ------------------------------------------------------------ yerleşim (dünya birimi)
  const FLOOR = 474; const CX = 640; const SQ = 34; const PXM = 70; // 1 m = 70 dünya birimi
  const COL = { pos: '#e03131', neg: '#1971c2', net: '#7048e8', bal: '#2f9e44', motion: '#2f9e44' };
  const fColor = (dir) => (dir > 0 ? COL.pos : COL.neg);
  const fLabel = (f) => `${f.label ? `${f.label} ` : ''}${f.q ? '?' : f.n} N`;
  const cfgOf = (T) => CFG[T.id] || null;
  const FLAT = new Set(['lab', 'grid', 'gauge', 'deform', 'compass']);

  // ------------------------------------------------------------ deney (fizik örnekleri; veri paneli ve grafik aynı kaynaktan)
  const anim = { at: null, start: 0, taskId: null, sims: null, sparks: [], win: 0, react: null, reactUntil: 0 };
  const animFor = (T) => anim.at !== null && anim.taskId === T.id;
  const simTime = (T, now) => (animFor(T) ? (still() ? 1e9 : (now - anim.start) / 1000) : 0);
  const netF = (fs) => fs.reduce((s, f) => s + (f.on === false ? 0 : f.dir * f.n), 0);
  function startSim(S) {
    const T = R.task(S); const sim = S.sim;
    let sims;
    if (sim.trio) sims = T.trio.map((fs, i) => P.simulate({ v0dir: T.v0 || 0, stages: [sim.trio[i]], net: netF(fs) }));
    else {
      sims = [P.simulate({ v0dir: T.v0 || 0, stages: sim.stages || [sim.outcome], net: sim.net })];
      if (sim.outcome2) sims.push(P.simulate({ v0dir: T.v02 || 0, stages: [sim.outcome2], net: netF(T.forces2 || []) }));
    }
    Object.assign(anim, { at: sim.at, start: performance.now(), taskId: sim.taskId, sims });
    view.session.exps += 1; save();
  }
  /** Bu kare için cismin hareket durumu; deney yoksa başlangıç koşulu (v0 ile sabit süratli ya da duran). */
  function kin(T, now, row = 0) {
    if (animFor(T) && anim.sims[row]) {
      const sim = anim.sims[row]; const tt = Math.min(simTime(T, now), sim.dur);
      return { ...P.at(sim, tt), running: simTime(T, now) < sim.dur, sim, tt };
    }
    const v0 = (row === 1 ? T.v02 : T.v0) || 0;
    return { t: 0, v: v0 * P.V0, x: 0, F: 0, stage: v0 ? 'steady' : 'still', running: false, sim: null, tt: 0 };
  }

  // ------------------------------------------------------------ çizim yardımcıları
  function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  /** ERA rozet stilli kuvvet oku: kalın gövde, beyaz kontur, iç parlaklık. */
  function arrow(x0, y0, len, color, { axis = 'x', w = 14, dashed = false, alpha = 1, ticks = 0 } = {}) {
    if (!len) return;
    const d = Math.sign(len); const L = Math.abs(len); const head = Math.min(26, L * 0.6);
    g.save(); g.globalAlpha = alpha; g.translate(x0, y0); if (axis === 'y') g.rotate(-Math.PI / 2); g.scale(d, 1);
    g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(L - head, -w / 2); g.lineTo(L - head, -w); g.lineTo(L, 0); g.lineTo(L - head, w); g.lineTo(L - head, w / 2); g.lineTo(0, w / 2); g.closePath();
    if (dashed) g.setLineDash([10, 8]);
    g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = color; g.fill(); g.setLineDash([]);
    g.globalAlpha = alpha * 0.35; g.fillStyle = '#fff'; g.fillRect(2, -w / 2 + 2, Math.max(0, L - head - 4), w / 4); g.globalAlpha = alpha;
    if (ticks) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; for (let k = 1; k * ticks < L - head; k++) { g.beginPath(); g.moveTo(k * ticks, -w / 2); g.lineTo(k * ticks, w / 2); g.stroke(); } }
    g.restore();
  }
  function label(text, x, y, color = '#fff', bg = '#2b1477dd', size = 18) {
    g.save(); g.font = `700 ${size}px ${FONT}`; const w = g.measureText(text).width + 18;
    x = Math.max(w / 2 + 4, Math.min(REG.w - w / 2 - 4, x));
    g.fillStyle = bg; rr(x - w / 2, y - size * 0.8, w, size * 1.6, 12); g.fill(); g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; g.stroke();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); g.restore();
  }
  function wrap(text, x, y, maxW, lh, align = 'center') {
    g.textAlign = align; const words = String(text).split(' '); let line = '', yy = y;
    for (const w of words) { const tst = line ? `${line} ${w}` : w; if (g.measureText(tst).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = tst; }
    if (line) g.fillText(line, x, yy); return yy;
  }

  // ------------------------------------------------------------ arka plan (ERA arena / laboratuvar / depo)
  const BG = { arena: 'arena/bg-arena', lab: 'lab/bg-lab', depot: 'depot/bg-depot' };
  function drawBackground(kind, scroll = 0) {
    if (on3d()) { g.clearRect(0, 0, cam.W, cam.H); if (fr) fr.bg = kind; return; } // 3D set (onaylı fon görseli uzak fonda) arkada
    const sky = g.createLinearGradient(0, 0, 0, cam.H); sky.addColorStop(0, '#2b1477'); sky.addColorStop(0.55, '#3b1fa0'); sky.addColorStop(1, '#140a3a');
    g.fillStyle = sky; g.fillRect(0, 0, cam.W, cam.H);
    const e = im(BG[kind] || BG.arena); if (!e) return;
    const s = cam.s; const H0 = (REG.h + 40) * s; const W = Math.max((H0 * e.naturalWidth) / e.naturalHeight, cam.W + 80);
    const H = (W * e.naturalHeight) / e.naturalWidth;
    const par = ((((scroll * 0.25 * s) % 80) + 80) % 80);
    const x = (cam.W - W) / 2 + 40 - par; const y = cam.oy + (FLOOR + 80) * s - H;
    g.drawImage(e, x, y, W, H);
    if (y > 0) { const f = g.createLinearGradient(0, y, 0, y + 90 * s); f.addColorStop(0, '#2b1477'); f.addColorStop(1, '#2b147700'); g.fillStyle = f; g.fillRect(0, y - 1, cam.W, 91 * s); }
    g.fillStyle = '#1b0d55'; g.fillRect(0, y + H - 1, cam.W, cam.H);
  }
  /** Pist: hareket varsa zemin şeritleri akar (kamera cismi izler). */
  function drawTrack(scroll) {
    if (on3d()) return; // 3D pist
    g.save();
    g.fillStyle = '#ffffff1a'; rr(-40, FLOOR - 6, REG.w + 80, 22, 10); g.fill();
    g.strokeStyle = '#ffffff66'; g.lineWidth = 4;
    for (let i = -2; i < 14; i++) { const x = (((i * 90 - scroll) % 1260) + 1260) % 1260 - 130; g.beginPath(); g.moveTo(x, FLOOR + 5); g.lineTo(x + 40, FLOOR + 5); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------ sahne: yatay (çekme/itme/araba/top/kapı)
  const ROPED = new Set(['tug', 'mixed']); // çekici halatla bağlı sahneler: çekmezken de gevşek halat görünür
  const ROBOTS = ['robot-blue', 'robot-yellow', 'robot-green', 'robot-orange', 'robot-pink'];
  /** Kuvvet kaynakları: iten cismin arkasında, çeken halatla önünde. Sprite task-config'ten. */
  function actorsFor(T, forces) {
    const C = cfgOf(T); const cnt = { L: 0, R: 0 };
    return forces.map((f, i) => {
      const a = C && C.actors && C.actors.find((x) => x.force === f.id);
      // görev tanımındaki rol (it/çek) üretilmiş config'ten önce gelir; direnç/sürtünme kuvvetinin robotu yoktur
      const role = f.role || roleOf(f, T) || (a && a.role) || 'pull';
      const side = role === 'push' ? -f.dir : f.dir;
      if (role === 'none') return { role, side, slot: 0, sprite: null };
      const key = side < 0 ? 'L' : 'R'; const slot = cnt[key]++;
      return { role, side, slot, sprite: (a && a.sprite) || ROBOTS[i % ROBOTS.length] };
    });
  }
  function roleOf(f, T) {
    if (/direnç|sürtünme|hava/i.test(f.label || '')) return 'none';
    if (/itme/i.test(f.label || '')) return 'push';
    return T.scene === 'push' || T.scene === 'push2' ? 'push' : null;
  }
  const OBJ_H = { 'crates/crate-wood': 110, 'crates/crate-cart': 118, 'crates/crate-hazard': 110, 'crates/toolbox': 96, 'crates/boxes-pallet': 120,
    'vehicles/car-blue': 92, 'vehicles/car-race': 92, 'vehicles/kart': 96, 'vehicles/cart-shop': 118, 'vehicles/bicycle': 110, 'daily/ball': 80, 'daily/door': 220, 'daily/drawer': 120 };
  function mainObj(T) {
    if (T.scene === 'ball') return 'daily/ball';
    if (T.scene === 'door') return 'daily/door';
    const C = cfgOf(T); const o = C && C.objects && C.objects.find((k) => /^(crates|vehicles|daily)\//.test(k));
    return o || (T.scene === 'cart' ? 'crates/crate-cart' : 'crates/crate-wood');
  }
  // çekme pozu sprite'larındaki halatın ölçülen yeri (assets/era/0x-robot-*/pull.webp, alfa taraması):
  // halat merkezi sprite üstünden h oranı; uç ve el robot merkezinden w oranı (sprite sağa bakar, halat sağa uzanır).
  const PULL_ROPE_Y = { 'robot-blue': 0.562, 'robot-green': 0.557, 'robot-orange': 0.570, 'robot-pink': 0.579, 'robot-yellow': 0.581 };
  const PULL_TIP = 0.46; const PULL_HAND = 0.08;
  const ropeY = (it) => FLOOR + 4 + it.bob - it.h * (1 - (it.pose === 'pull' ? PULL_ROPE_Y[it.p.sprite] || 0.565 : 0.6));
  /** Sprite halatıyla aynı görünüm: koyu kontur + turuncu gövde + eğik burgu çizgileri (kalınlık ≈ sprite halatı). */
  function ropeDraw(pt, len) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const N = Math.max(2, Math.ceil(len / 4));
    const path = () => { g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = pt(i / N); if (i) g.lineTo(x, y); else g.moveTo(x, y); } };
    g.strokeStyle = '#4a2300'; g.lineWidth = 11; path(); g.stroke();
    g.strokeStyle = '#e8890c'; g.lineWidth = 7; path(); g.stroke();
    g.strokeStyle = '#ffc94d'; g.lineWidth = 2.4; g.lineCap = 'butt';
    const M = Math.floor(len / 7);
    for (let i = 1; i < M; i++) { // burgu: halat yönüne göre eğik kısa çizgiler
      const u = i / M; const [x, y] = pt(u); const [x2, y2] = pt(Math.min(1, u + 0.01));
      const L = Math.hypot(x2 - x, y2 - y) || 1; const tx = (x2 - x) / L, ty = (y2 - y) / L; const nx = -ty, ny = tx;
      g.beginPath(); g.moveTo(x - tx * 2 + nx * 3, y - ty * 2 + ny * 3); g.lineTo(x + tx * 2 - nx * 3, y + ty * 2 - ny * 3); g.stroke();
    }
    g.restore();
  }
  function ropeLine(x0, y0, x1, y1) {
    const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1) return;
    ropeDraw((u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], len);
  }
  function ropeCurve(x0, y0, qx, qy, x1, y1) {
    const len = Math.hypot(qx - x0, qy - y0) + Math.hypot(x1 - qx, y1 - qy);
    ropeDraw((u) => { const v = 1 - u; return [v * v * x0 + 2 * v * u * qx + u * u * x1, v * v * y0 + 2 * v * u * qy + u * u * y1]; }, len);
  }
  const POINT_XY = { 'left-mid': [-62, -52], 'right-mid': [62, -52], top: [0, -100], center: [0, -52], floor: [-150, 4] };
  function drawHorizontal(S, T, st, now) {
    const k = kin(T, now); const moving = Math.abs(k.v) > 0.001;
    const follow = !!T.v0; // başlangıçta hareketli cisim: kamera izler, zemin akar
    const dx = follow ? 0 : Math.max(-300, Math.min(330, k.x * PXM));
    if (follow) view.scroll = animFor(T) ? k.x * PXM : (now / 1000) * T.v0 * P.V0 * PXM; else view.scroll = 0;
    const scroll = view.scroll;
    drawTrack(scroll);
    const C = cfgOf(T); const deco = (C && C.objects) || [];
    const wrapX = (x) => ((((x - scroll) % 1100) + 1100) % 1100) - 50;
    const obj = mainObj(T); const oh = OBJ_H[obj] || 110; const ow = sprW(obj, oh);
    const cx = CX + dx;
    if (T.scene === 'door') {
      const open = S.si > 0;
      spr(obj, cx, FLOOR + 4, oh, { sx: open ? 0.45 : 1 });
      spr('robot-blue/walk', cx - ow / 2 - 70, FLOOR + 4, 140);
      return { cx, oy: FLOOR - oh / 2 };
    }
    const lay = actorsFor(T, S.f); const pushing = k.running && moving;
    // önce yerleşim, sonra: halat (robotların arkasında) → robotlar → robot başı kuvvet etiketleri.
    // Aynı taraftaki çekiciler tek halatı birlikte tutar (halat çekme gibi); halat arabanın kenarına bağlanır.
    const items = S.f.map((f, i) => {
      const p = lay[i]; if (p.role === 'none') return null; const on = f.on !== false && (f.n > 0 || f.q);
      let pose = !on ? (moving ? 'run' : 'idle') : p.role === 'push' ? 'push' : 'pull';
      // fren: hareket yönüne karşı iten robot yavaşlatır
      if (on && p.role === 'push' && k.sim && moving && Math.sign(k.v) === -f.dir) pose = 'brake';
      const pulling = pose === 'pull';
      if (anim.win > now) pose = 'cheer';
      const key = `${p.sprite}/${pose}`; const h = pose === 'pull' ? 128 : pose === 'brake' ? 118 : 140;
      const w = sprW(key, h); const gap = p.slot * (pulling ? 168 : 96) + (f.gap || 0); // f.gap: robot cisimden uzakta (ulaşamıyor)
      // halatlı sahnede henüz çekmeyen çekici, çekerken duracağı yerde bekler: gevşek halat görünür, robot sandığa binmez
      const slack = ROPED.has(T.scene) && p.role === 'pull' && !pulling;
      const wp = slack ? sprW(`${p.sprite}/pull`, 128) : w;
      const x = slack ? cx + p.side * (ow / 2 + wp / 2 - 6 + p.slot * 168 + (f.gap || 0)) : cx + p.side * (ow / 2 + w / 2 - (pose === 'pull' ? 6 : 14) + gap);
      const bob = still() ? 0 : Math.sin(now / (pushing ? 90 : 320) + i) * (pushing ? 2.5 : 1.5);
      return { f, p, on, pose, pulling, key, h, w, x, bob };
    }).filter(Boolean);
    // sahnede dolu yatay aralıklar (robotlar + cisim): süs konileri ve hedef bayrağı bunlarla çakışırsa geri çekilir
    const occ = items.map((it) => [it.x - it.w / 2, it.x + it.w / 2]).concat([[cx - ow / 2, cx + ow / 2]]);
    const gapTo = (a, b) => occ.reduce((m, [l, r]) => Math.min(m, Math.max(l - b, a - r)), 1e9); // <0: çakışıyor
    // durağan yerleşimin genişliği (deney öncesi): kamera tüm takımı ekrana sığdırır (194: 5 robot); deney sırasında kamera sabit
    if (!animFor(T) && !follow) {
      const ext = { key: T.id, min: Math.min(...occ.map((o) => o[0])), max: Math.max(...occ.map((o) => o[1])) };
      if (!view.ext || view.ext.key !== ext.key || view.ext.min !== ext.min || view.ext.max !== ext.max) { view.ext = ext; fitCamera(); dirty = true; }
    }
    if (deco.includes('arena-props/cone') && on3d()) fr.cones = [60, 990]; // 3D koniler pistin arka kenarında (robotların arkası)
    else if (deco.includes('arena-props/cone')) for (const x0 of [60, 990]) {
      // koni bir robota / cisme değiyorsa görünmez olur (yaklaşırken solar): robotun önünde ya da içinde koni durmaz
      const x = wrapX(x0); const a = Math.max(0, Math.min(1, gapTo(x - 18, x + 18) / 30));
      if (a > 0) spr('arena-props/cone', x, FLOOR + 8, 54, { alpha: a });
    }
    let targetLabel = null;
    // hedef bölgesi: görev "hedef / işaretli alan / güvenli bölge" diyorsa o tarafta çizilir; sandık varınca yeşil parlar
    if (T.target) {
      const tx = CX + T.target * 255; const there = Math.abs(cx - tx) < 80;
      if (there) { g.fillStyle = '#40c05766'; g.beginPath(); g.ellipse(tx, FLOOR + 8, 110, 24, 0, 0, 7); g.fill(); }
      // bayrak direği robotun kolu ile halatı arasından görünmesin: robot bayrağın üstüne gelince bayrak solup kaybolur
      // (hedefi bitiş matı + HEDEF etiketi göstermeye devam eder; hedefe varan sandıktır)
      const fx = tx + T.target * 40; const fw = sprW('arena-props/flag-finish', 150) * 0.8;
      const fGap = items.reduce((m, it) => Math.min(m, Math.max(it.x - it.w * 0.4 - (fx + fw / 2), fx - fw / 2 - (it.x + it.w * 0.4))), 1e9); // robot gövdesi (sprite kenar boşluğu hariç)
      spr('arena-props/flag-finish', fx, FLOOR + 2, 150, { flip: T.target < 0, alpha: Math.max(0, Math.min(1, 1 + fGap / 12)) });
      if (on3d()) fr.target = { x: tx, there }; else spr('arena-props/finish-mat', tx, FLOOR + 22, 46);
      // HEDEF etiketi pistin altında, bitiş matının önünde: hedefe yürüyen robotun F etiketiyle çakışmasın
      targetLabel = [t('world.target'), tx, FLOOR + 50, there ? '#2b8a3e' : '#e8590c'];
    }
    // çekme halatı TEK kaynaktan: çekme pozu sprite'ı halatı elinde taşır (baked). Kod yalnız sandık kancası ile
    // sprite halatının ucu arasındaki boşluğu (ve takımda arka robotun ucundan öndekinin eline) aynı yükseklik/kalınlıkta
    // doldurur; robotların ARKASINDA çizilir ki sprite halatıyla çakışan kısım görünmesin (çift halat yok).
    const hooks = [];
    for (const side of [-1, 1]) {
      const ps = items.filter((it) => it.pulling && it.p.side === side).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx));
      if (!ps.length) continue;
      const x0 = cx + side * (ow / 2 - 10); hooks.push([x0, ropeY(ps[0])]);
      let from = [x0, ropeY(ps[0])];
      for (const it of ps) {
        const y = ropeY(it); const baked = it.pose === 'pull';
        const tip = baked ? it.x - side * PULL_TIP * it.w : it.x - side * 0.2 * it.w; // ödül pozunda sprite halatsız: ele kadar
        ropeLine(from[0], from[1], tip, y);
        from = [it.x - side * PULL_HAND * it.w, y]; // sonraki (arkadaki) robotun halatı bu robotun eline gelir
      }
    }
    for (const it of [...items].sort((a, b) => Math.abs(b.x - cx) - Math.abs(a.x - cx))) { // uzaktaki önce: öndeki robot üstte
      // çekme pozunda robot sola bakar, halatı sağa (arkasına) uzanır: soldaki çekici çevrilmeden arabadan uzağa yürür,
      // halatı arabaya gider. Diğer pozlar sağa bakar. Bu yüzden her pozda yalnız sağdaki robot aynalanır.
      const flip = it.p.side > 0;
      spr(it.key, it.x, FLOOR + 4 + it.bob, it.h, { flip, alpha: it.f.on === false ? 0.75 : 1 });
    }
    // robot başında yalnız kimlik (F1, F2…); değer tek yerde, okun yanında yazılır
    for (const it of items) label(it.f.id, it.x, FLOOR - it.h - 18, '#fff', it.on ? fColor(it.f.dir) : '#495057', 17);
    if (fr) { fr.obj = { key: obj, cx, ow, oh, roll: cx - CX + scroll }; fr.shadows = items.map((it) => ({ x: it.x, w: it.w })); }
    if (on3d() && V3.api.models(obj)) { /* cisim 3D modelde; 2D sprite çizilmez (ikileme yok) */ }
    else if (obj === 'daily/ball') { g.save(); g.translate(cx, FLOOR + 4 - oh / 2); g.rotate((k.x * PXM + scroll) / 40); spr(obj, 0, 0, oh, { anchor: 'center' }); g.restore(); }
    else spr(obj, cx, FLOOR + 4, oh);
    // halat: arabanın üstüne çizilir (kanca görünür), robotların el hizasında; arkadaki robota kadar uzanır
    // halat çekme sahnesinde halat cevaptan önce de görünür: kuvvet yokken gevşek (sarkık) durur
    if (ROPED.has(T.scene)) for (const it of items) {
      if (it.pulling || it.p.role !== 'pull' || S.si < (it.f.ropeFrom || 0)) continue; // ropeFrom: halat bu adımdan sonra bağlanır
      // gevşek halat: sandık kancasından (çekme halatıyla aynı yükseklik) robotun sandığa bakan eline sarkar
      const side = it.p.side; const x0 = cx + side * (ow / 2 - 10); const y0 = FLOOR + 4 - 128 * (1 - 0.565);
      const x1 = it.x - side * it.w * 0.36; const y1 = FLOOR + 4 + it.bob - 0.27 * it.h;
      ropeCurve(x0, y0, (x0 + x1) / 2, FLOOR + 2, x1, y1);
      g.fillStyle = '#495057'; g.beginPath(); g.arc(x0, y0, 7, 0, 7); g.fill(); g.strokeStyle = '#212529'; g.lineWidth = 2; g.stroke();
    }
    for (const [x0, y] of hooks) { g.fillStyle = '#495057'; g.beginPath(); g.arc(x0, y, 7, 0, 7); g.fill(); g.strokeStyle = '#212529'; g.lineWidth = 2; g.stroke(); } // halat kancası
    if (moving || T.v0) { // hareket yönü (kuvvet değil): kesikli yeşil + hız efekti
      const vd = Math.sign(k.v || T.v0 || 0);
      // hız çizgileri cismin arkasında; arkada robot varsa onun da arkasına (robotun yüzünün üstüne binmesin)
      const back = items.filter((it) => it.p.side === -vd).reduce((m, it) => Math.max(m, Math.abs(it.x - cx) + it.w / 2), ow / 2);
      if (vd) { arrow(cx - vd * 60, FLOOR + 56, vd * 120, COL.motion, { w: 8, dashed: true }); spr('effects/fx-speed', cx - vd * (back + 40), FLOOR - oh * 0.5, 44, { flip: vd < 0, alpha: Math.min(1, Math.abs(k.v) / 1.5) }); }
    }
    if (k.running && Math.abs(k.v) > 0.2 && !still()) spr('effects/fx-dust', cx - Math.sign(k.v) * (ow / 2 + 6), FLOOR + 10, 38, { alpha: 0.7, flip: k.v < 0 });
    if (targetLabel) label(targetLabel[0], targetLabel[1], targetLabel[2], '#fff', targetLabel[3], 19);
    // kuvvet okları: uygulama noktasından; aynı yöndekiler ayrı şeritte (6. sınıf gösterimi)
    const ay = FLOOR - oh / 2; let ppn = Math.min(24, 230 / Math.max(1, ...S.f.map((f) => (f.q ? 4 : f.n))));
    const reveal = !(st && (st.k === 'point' || st.k === 'pick') && S.si === 0);
    const lanes = { 1: 0, '-1': 0 }; const baseY = FLOOR - Math.max(oh, 150) - 46; // robot başı etiketlerinin üstünde
    const fTxt = (f) => (f.label ? fLabel(f) : `${f.id} = ${f.q ? '?' : f.n} N`);
    const shown = S.f.filter((f) => !(f.on === false || (f.n === 0 && !f.q) || (f.hidden && !reveal) || (st && st.hide)));
    {
      // ok + etiketi soru/veri panelinin altında kalmasın: panel ok şeritleriyle aynı yükseklikteyse ölçek (N başına birim)
      // iki yön için birlikte küçültülür (oklar yine aynı ölçekte karşılaştırılabilir)
      const nmax = Math.min(4, Math.max(0, ...[1, -1].map((d) => shown.filter((f) => f.dir === d).length)));
      const topLane = baseY - Math.max(0, nmax - 1) * 40 - 20; const toW = (sx) => (sx - cam.ox) / cam.s; const toWy = (sy) => (sy - cam.oy) / cam.s;
      const left = cam.qb && toWy(cam.qb.bottom) > topLane ? toW(cam.qb.right) + 6 : 4;
      const right = cam.db && toWy(cam.db.bottom) > topLane ? toW(cam.db.left) - 6 : REG.w - 4;
      g.font = `700 17px ${FONT}`;
      for (const f of shown) {
        const n = f.q ? 4 : f.n; if (!n) continue; const lw = g.measureText(fTxt(f)).width + 18;
        const avail = f.dir < 0 ? cx - left : right - cx; ppn = Math.max(6, Math.min(ppn, (avail - 8 - lw) / n));
      }
    }
    let topY = FLOOR - oh; // ok yığınının en üstü: hızölçer bunun üstüne yerleşir (etiketlerle çakışmasın)
    const guide = () => { g.strokeStyle = '#ffffffaa'; g.lineWidth = 2; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(cx, ay); g.lineTo(cx, Math.min(baseY, topY) - 24); g.stroke(); g.setLineDash([]); };
    const drawn = [];
    for (const f of S.f) {
      if (f.on === false || (f.n === 0 && !f.q) || (f.hidden && !reveal) || (st && st.hide)) continue; // st.hide: yön soran adımda ok cevabı vermesin
      const lane = Math.min(3, lanes[f.dir]++); const y = baseY - lane * 40; topY = Math.min(topY, y - 16);
      // yanlış çizim iddiası: öğrenci düzeltene kadar (cetvel adımında da) ok yanlış yönde durur
      const wrongNow = !reveal || (st && st.k === 'ruler');
      const dir = f.drawnWrong && wrongNow ? -f.dir : f.dir; const len = (f.q ? 4 : f.n) * ppn;
      const start = f.wrongStart && !reveal ? cx + dir * 110 : cx;
      drawn.push([start, y, dir, len, f]);
    }
    if (T.balancer && S.balance) topY = Math.min(topY, baseY - Math.max(90, 40 * Math.max(lanes[1], lanes[-1])) - 16);
    guide();
    for (const [start, y, dir, len, f] of drawn) {
      arrow(start, y, dir * len, fColor(dir), { w: 14, ticks: ppn >= 14 ? ppn : 0, dashed: !!f.q });
      // etiket okun ucunun hemen ötesinde: okun üstüne binip oku (yön ve uzunluğu) gizlemesin
      const txt = fTxt(f);
      g.font = `700 17px ${FONT}`; const lw = g.measureText(txt).width + 18;
      label(txt, start + dir * (len + 8 + lw / 2), y, '#fff', fColor(dir), 17);
    }
    if (T.balancer && S.balance) { const y = baseY - Math.max(90, 40 * Math.max(lanes[1], lanes[-1])); arrow(cx, y, S.balance * ppn, COL.bal, { w: 14 }); label(`${t('world.balF')} ${Math.abs(S.balance)} N`, cx + Math.sign(S.balance) * (Math.abs(S.balance) * ppn + 80), y, '#fff', COL.bal, 17); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, ay, 8, 0, 7); g.fill(); g.strokeStyle = '#1d1446'; g.lineWidth = 3; g.stroke();
    if (st && st.k === 'point') st.pts.forEach((p, i) => {
      const [px, py] = POINT_XY[p] || [0, -52]; const x = cx + px * (ow / 124); const y = FLOOR + py * (oh / 104);
      if (fr) fr.pts.push({ id: `pt-${i}`, x, y });
      g.fillStyle = '#fab005ee'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#3b1d00'; g.font = `700 22px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String.fromCharCode(65 + i), x, y + 1);
    });
    return { cx, oy: ay, top: FLOOR - oh, arrowTop: topY };
  }

  // ------------------------------------------------------------ sahne: dikey (asansör/vinç/kaldırma)
  function drawLift(S, T, now) {
    const k = kin(T, now); const dy = Math.max(-150, Math.min(100, -k.x * PXM * 0.8));
    let obj = 'crates/crate-wood'; let oh = 110; let cy = FLOOR + dy;
    if (T.obj === 'lift') { obj = 'daily/elevator'; oh = 200; }
    if (T.obj === 'crate-hang' || T.obj === 'lift' || !T.obj) {
      if (T.obj !== 'lift') cy = 400 + dy;
      const hookH = T.obj === 'lift' ? 0 : 56;
      g.strokeStyle = '#ced4da'; g.lineWidth = 6; g.beginPath(); g.moveTo(CX, 60); g.lineTo(CX, cy - oh - hookH + 8); g.stroke();
      spr('lifting/pulley', CX, 0, 90, { anchor: 'top' });
      if (hookH) spr('lifting/hook', CX, cy - oh + 4, hookH);
      g.fillStyle = '#ffffff22'; rr(CX - 90, FLOOR - 4, 180, 14, 7); g.fill();
    }
    const up = S.f.find((f) => f.dir > 0 && f.on !== false && f.n > 0);
    if (T.obj === 'crate' && up) spr('robot-blue/lift', CX, cy + 4, 190); else spr(obj, CX, cy + 4, oh);
    const ppn = Math.min(14, 130 / Math.max(1, ...S.f.map((f) => f.n)));
    const lanes = { 1: 0, '-1': 0 };
    for (const f of S.f) {
      if (f.on === false || (f.n === 0 && !f.q)) continue;
      const lane = lanes[f.dir]++; const x = CX + 120 + lane * 62; const len = (f.q ? 4 : f.n) * ppn; const y = cy - oh / 2;
      arrow(x, y, f.dir * len, fColor(f.dir), { axis: 'y', w: 14 });
      label(fLabel(f), x, y - f.dir * (len + 22), '#fff', fColor(f.dir), 16);
    }
    if (T.balancer && S.balance) { const len = Math.abs(S.balance) * ppn; arrow(CX - 130, cy - oh / 2, S.balance * ppn, COL.bal, { axis: 'y', w: 14 }); label(`${t('world.balF')} ${Math.abs(S.balance)} N`, CX - 130, cy - oh / 2 - Math.sign(S.balance) * (len + 22), '#fff', COL.bal, 16); }
    return { cx: CX, oy: cy - oh / 2, top: cy - oh };
  }
  // ------------------------------------------------------------ sahne: karşılaştırma satırları (ikiz/üçlü)
  function drawRows(S, T, now) {
    const rows = T.scene === 'twin' ? [[S.f, T.v0], [T.forces2 || [], T.v02]] : T.trio.map((fs) => [fs.map((f) => ({ ...f, on: true })), T.v0]);
    const gap = T.scene === 'twin' ? 170 : 120; const hh = T.scene === 'twin' ? 80 : 62;
    rows.forEach(([fs, v0], r) => {
      const y = (T.scene === 'twin' ? 300 : 240) + r * gap;
      g.fillStyle = '#ffffff22'; rr(80, y + 2, 840, 12, 6); g.fill();
      label(String.fromCharCode(65 + r), 110, y - 28, '#1d1446', '#ffd43b', 18);
      const k = kin(T, now, r);
      const x = CX + Math.max(-320, Math.min(320, k.x * PXM * (v0 ? 0.6 : 1)));
      spr(T.heavy2 && r === 1 ? 'weights/weight-4' : 'crates/crate-cart', x, y + 6, hh);
      if (v0) arrow(x - v0 * 40, y + 30, v0 * 80, COL.motion, { w: 6, dashed: true });
      const ppn = Math.min(14, 110 / Math.max(1, ...fs.map((f) => f.n)));
      const lanes = { 1: 0, '-1': 0 };
      for (const f of fs) { if (f.on === false || !f.n) continue; const yy = y - hh - 16 - Math.min(1, lanes[f.dir]++) * 34; arrow(x, yy, f.dir * f.n * ppn, fColor(f.dir), { w: 12 }); label(`${f.n} N`, x + f.dir * (f.n * ppn + 36), yy, '#fff', fColor(f.dir), 16); }
    });
    return { cx: CX, oy: 300, top: 200 };
  }
  // ------------------------------------------------------------ sahne: dinamometre (Newton, ölçüm)
  function drawGauge(S, T, st) {
    const G = T.gauge; const x = 500, top = 130, len = 230; const per = G.per || 1; const divs = G.divs || 10;
    g.strokeStyle = '#ced4da'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, top - 50); g.stroke();
    g.fillStyle = '#1a0f4fe6'; rr(x - 70, top - 34, 186, len + 70, 26); g.fill(); g.strokeStyle = '#b197fc'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(x, top - 48, 14, 0, 7); g.fill(); g.strokeStyle = '#5f3dc4'; g.lineWidth = 4; g.stroke();
    g.font = `700 22px ${FONT}`; g.textBaseline = 'middle'; g.fillStyle = '#f3f0ff';
    for (let i = 0; i <= divs; i++) {
      const y = top + (i * len) / divs; g.strokeStyle = '#e5dbff'; g.lineWidth = i % 5 === 0 ? 4 : 2;
      g.beginPath(); g.moveTo(x + 22, y); g.lineTo(x + (i % 5 === 0 ? 50 : 40), y); g.stroke();
      if (G.unit !== '?' && (divs <= 10 || i % 2 === 0)) { g.fillStyle = '#f3f0ff'; g.textAlign = 'left'; g.fillText(String(i * per), x + 58, y); }
    }
    g.textAlign = 'center'; g.fillText(G.unit === '?' ? '?' : 'N', x + 70, top - 16);
    let mark = G.zero && S.zeroed ? 0 : G.mark ?? 0;
    if (G.pull && S.f[0]) mark = S.f[0].n / per;
    if (st && st.k === 'order' && S.ordered.length) mark = (parseInt(st.items[S.ordered[S.ordered.length - 1]], 10) || 0) / per;
    const py = top + (Math.max(0, Math.min(divs, mark)) * len) / divs;
    g.strokeStyle = '#ced4da'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, top - 26); for (let i = 1; i <= 14; i++) g.lineTo(x + (i % 2 ? 12 : -12), top - 26 + (i * (py - top + 20)) / 14); g.stroke();
    g.fillStyle = '#e03131'; rr(x - 24, py - 6, 70, 12, 6); g.fill();
    g.strokeStyle = '#adb5bd'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, py + 6); g.lineTo(x, top + len + 50); g.stroke();
    if (G.pull || G.mark || (st && st.k === 'order')) spr('weights/weight-3', x, top + len + 140, 90);
    if (G.zero && S.zeroed) label(t('world.zeroed'), x + 210, top, '#fff', COL.bal, 17);
    spr('dynamometers/dyn-stand-long', 800, FLOOR + 4, 260);
    spr('student-girl/clipboard', 220, BUST(), 190);
    return { cx: x, oy: py, top };
  }
  // ------------------------------------------------------------ sahne: ölçekli ızgara (kuvvet oku çizimi)
  function drawGrid(T, st) {
    const scale = st && st.k === 'ruler' ? st.scale : T.scaleShow;
    g.fillStyle = '#140b3fe0'; rr(140, 90, 780, 330, 18); g.fill(); g.strokeStyle = '#b197fc'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = '#b197fc44'; g.lineWidth = 1.5;
    for (let x = 160; x <= 900; x += SQ) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 410); g.stroke(); }
    for (let y = 106; y <= 410; y += SQ) { g.beginPath(); g.moveTo(150, y); g.lineTo(910, y); g.stroke(); }
    if (scale) label(t('world.scale', { s: scale }), 280, 126, '#1d1446', '#ffd43b', 18);
    (T.show || []).forEach((a, i) => {
      const y = 210 + i * 76; const x0 = 420;
      arrow(x0, y, a.dir * a.sq * SQ, fColor(a.dir), { w: 14, ticks: SQ });
      if (a.label) label(a.label, x0 + a.dir * (a.sq * SQ) / 2, y - 32, '#fff', fColor(a.dir), 16);
    });
    spr('student-boy/tablet', 70, BUST(), 180);
    return { cx: CX, oy: 250, top: 90 };
  }
  function drawCompass(T) {
    g.fillStyle = '#1a0f4fe6'; g.beginPath(); g.arc(CX, 260, 150, 0, 7); g.fill(); g.strokeStyle = '#b197fc'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#f3f0ff'; g.font = `700 24px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('K', CX, 136); g.fillText('G', CX, 384); g.fillText('D', CX + 126, 260); g.fillText('B', CX - 126, 260);
    const f = (T.forces || [])[0];
    if (f) { arrow(CX, 260, f.dir * Math.min(110, f.n * 9), fColor(f.dir), { w: 14 }); label(`${f.n} N`, CX + f.dir * 60, 218, '#fff', fColor(f.dir), 17); }
    else { arrow(CX - 10, 246, 100, COL.pos, { w: 12 }); arrow(CX + 10, 278, -100, COL.neg, { w: 12 }); }
    spr('measure/compass', 260, FLOOR + 4, 120);
    spr('robot-green/run', 880, FLOOR + 4, 150);
    return { cx: CX, oy: 260, top: 110 };
  }
  function drawDeform(S, st) {
    [['elastic/sponge', 300], ['elastic/clay', 560], ['elastic/spring', 820]].forEach(([n, x], i) => {
      const done = st && st.k === 'sort' && S.placed[i] !== undefined;
      g.save(); g.translate(x, FLOOR + 4); g.scale(1, done ? 0.62 : 1); spr(n, 0, 0, 120); g.restore();
    });
    return { cx: 560, oy: FLOOR - 60, top: FLOOR - 120 };
  }
  const LAB_CARD = { 24: 'research/card-hypothesis', 25: 'research/card-method', 26: 'research/card-observe', 27: 'research/card-notes', 28: 'research/card-flow' };
  function drawLab(S, T) {
    const lv = R.level(S);
    // sade laboratuvar masası: araştırma kartı (yazısız görsel), ölçüm aletleri, araştırmacı öğrenci; metin yalnız soru panelinde
    void T;
    g.fillStyle = '#00000033'; g.beginPath(); g.ellipse(640, FLOOR + 8, 330, 22, 0, 0, Math.PI * 2); g.fill();
    spr(LAB_CARD[lv.n] || 'research/card-notes', 540, FLOOR + 4, 190);
    spr('measure/stopwatch', 700, FLOOR + 4, 90);
    spr('dynamometers/dyn-stand-short', 800, FLOOR + 4, 170);
    spr('student-girl/flask', 930, BUST(), 200, { flip: true });
    return { cx: 560, oy: 380, top: 300 };
  }

  // ------------------------------------------------------------ rehber öğrenci (tepki pozları) ve iddia balonu
  function drawGuide(S, T, now) {
    // sağ tarafta robot varsa rehber öğrenci onun üstüne binmesin
    if (['tug', 'push', 'push2', 'cart', 'mixed', 'ball'].includes(T.scene) && (T.target || actorsFor(T, S.f).some((p) => p.side > 0 && p.role !== 'none'))) return;
    const C = cfgOf(T); const who = (C && C.guide && C.guide.who) || 'student-girl';
    let pose = (C && C.guide && C.guide.pose) || 'point';
    if (anim.reactUntil > now) pose = anim.react;
    if (anim.win > now) pose = who === 'student-boy' ? 'fist' : 'clap';
    if (!A[`${who}/${pose}`]) pose = 'happy';
    spr(`${who}/${pose}`, 900, BUST(), 190, { flip: true });
  }

  /** Kadranlı ölçer (dinamometre/hızölçer): temiz yüz + kodla çizilen iğne. frac: 0..1 */
  function dial(key, x, y, h, frac, { from = -Math.PI * 1.2, span = Math.PI * 1.4 } = {}) {
    const a = A[key]; if (!a || !spr(key, x, y, h)) return;
    if (!a.dial) return;
    const w = (a.w * h) / a.h; const cx = x - w / 2 + a.dial.cx * w; const cy = y - h + a.dial.cy * h; const r = a.dial.r * Math.min(w, h) * 0.8;
    const ang = from + Math.max(0, Math.min(1, frac)) * span;
    g.strokeStyle = '#e03131'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); g.stroke();
    g.fillStyle = '#1d1446'; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
  }
  /** Hız ölçümü: hızölçer + iğne, cismin üstünde (deney sırasında ve sonrasında). */
  function drawSpeedo(v, at) {
    // ok yığını varsa onun üstüne (gösterge + hız etiketi okların etiketlerini örtmesin), yoksa cismin üstüne
    const x = Math.max(90, Math.min(REG.w - 90, at.cx));
    const y = Math.max(70, at.arrowTop !== undefined ? Math.min((at.top || at.oy) - 120, at.arrowTop - 34) : (at.top || at.oy) - 120);
    dial('control/meter', x, y, 66, Math.abs(v) / 4, { from: Math.PI, span: Math.PI });
    label(`${Math.abs(v).toFixed(1)} m/s`, x, y + 16, '#fff', '#0b2553', 16);
  }
  function drawSparks(dt) {
    for (const p of anim.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.life -= dt; g.globalAlpha = Math.max(0, p.life) * 0.9; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 4 + 3 * p.life, 0, 7); g.fill(); }
    g.globalAlpha = 1; anim.sparks = anim.sparks.filter((p) => p.life > 0);
  }
  function drawRuler(S, st, now) {
    const target = st.ansN / st.scale; const col = st.bal ? COL.bal : COL.net;
    const pulse = still() ? 0.7 : 0.55 + 0.3 * Math.sin(now / 250); const ghost = R.ghost(S);
    if (st.axis === 'y') {
      const x = 820, y0 = 270; const m = R.MAX.y;
      g.fillStyle = '#1a0f4fe6'; rr(x - 44, y0 - m * SQ - 30, 88, 2 * m * SQ + 60, 16); g.fill();
      g.strokeStyle = '#e5dbff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0 - m * SQ); g.lineTo(x, y0 + m * SQ); g.stroke();
      for (let k = -m; k <= m; k++) { g.lineWidth = k ? 2 : 4; g.beginPath(); g.moveTo(x - 12, y0 - k * SQ); g.lineTo(x + 12, y0 - k * SQ); g.stroke(); }
      if (ghost) arrow(x, y0, target * SQ, col, { axis: 'y', w: 12, dashed: true, alpha: pulse });
      if (S.arrow) arrow(x, y0, S.arrow * SQ, col, { axis: 'y', w: 14, ticks: SQ });
      return;
    }
    const y = 518; const m = R.MAX.x; const x0 = 500;
    g.fillStyle = '#1a0f4fe6'; rr(x0 - m * SQ - 30, y - 38, 2 * m * SQ + 60, 76, 16); g.fill(); g.strokeStyle = '#b197fc88'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#f3f0ff'; g.font = `700 18px ${FONT}`; g.textBaseline = 'middle';
    g.textAlign = 'left'; g.fillText(t('ruler.left'), x0 - m * SQ - 18, y - 22); g.textAlign = 'right'; g.fillText(t('ruler.right'), x0 + m * SQ + 18, y - 22);
    g.textAlign = 'center'; g.fillText(t('world.scale', { s: st.scale }), x0, y - 22);
    g.strokeStyle = '#e5dbff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - m * SQ, y + 8); g.lineTo(x0 + m * SQ, y + 8); g.stroke();
    for (let k = -m; k <= m; k++) { g.lineWidth = k ? 2 : 4; g.beginPath(); g.moveTo(x0 + k * SQ, y); g.lineTo(x0 + k * SQ, y + 18); g.stroke(); }
    if (ghost) arrow(x0, y + 8, target * SQ, col, { w: 12, dashed: true, alpha: pulse });
    if (S.arrow) arrow(x0, y + 8, S.arrow * SQ, col, { w: 14, ticks: SQ });
  }
  // ------------------------------------------------------------ ana ekran dünyası (master: canlı bileşke gösterimi)
  function drawHome(now) {
    drawBackground('arena');
    g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
    drawTrack(0);
    const tt = still() ? 0 : now / 1000; const F1 = 3 + (Math.floor(tt / 3) % 3); const F2 = 5;
    const cx = 500; const oh = 130; const ow = sprW('crates/crate-cart', oh);
    if (fr) { fr.obj = { key: 'crates/crate-cart', cx, ow, oh, roll: 0 }; fr.shadows = [{ x: cx - ow / 2 - sprW('robot-blue/push', 150) / 2 + 14, w: sprW('robot-blue/push', 150) }]; }
    if (!(on3d() && V3.api.models('crates/crate-cart'))) spr('crates/crate-cart', cx, FLOOR + 4, oh);
    spr('robot-blue/push', cx - ow / 2 - sprW('robot-blue/push', 150) / 2 + 14, FLOOR + 4 + (still() ? 0 : Math.sin(now / 160) * 2), 150);
    // halat → kadranlı dinamometre: ikinci kuvvetin ölçümü (temiz yüz, değer kodla)
    g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + ow / 2 - 6, FLOOR - 64); g.lineTo(cx + ow / 2 + 70, FLOOR - 64); g.stroke();
    dial('dynamometers/dyn-dial', cx + ow / 2 + 110, FLOOR + 4, 120, F2 / 10);
    arrow(cx - 40, FLOOR - oh - 40, F1 * 18, COL.pos, { w: 14 }); label(`F₁ = ${F1} N`, cx - 40 + F1 * 18 + 54, FLOOR - oh - 40, '#fff', COL.pos, 17);
    arrow(cx - 40, FLOOR - oh - 82, F2 * 18, COL.pos, { w: 14 }); label(`F₂ = ${F2} N`, cx - 40 + F2 * 18 + 54, FLOOR - oh - 82, '#fff', COL.pos, 17);
    spr('student-girl/clipboard', 150, BUST(), 230);
    spr('student-boy/thumb', 840, BUST(), 230, { flip: true });
    g.restore();
    $('board-line').textContent = `R = F₁ + F₂ = ${F1} + ${F2} = ${F1 + F2} N`;
  }

  let lastNow = performance.now();
  function drawWorld(now) {
    fr = on3d() ? { bg: 'arena', obj: null, shadows: [], cones: [], target: null, pts: [] } : null;
    drawWorld2d(now);
    if (!fr || !on3d()) return;
    const play = view.screen === 'play' && !K.S.done;
    V3.api.frame({ ...fr, cam: { W: cam.W, H: cam.H, s: cam.s, ox: cam.ox, oy: cam.oy }, scroll: play ? view.scroll || 0 : 0,
      canRun: play && $('b-run').dataset.gaAction === 'run', pads: play ? view.pads : null, win: anim.win > now, screen: view.screen }, now);
  }
  function drawWorld2d(now) {
    const S = K.S; const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
    g.setTransform(cam.dpr, 0, 0, cam.dpr, 0, 0);
    if (view.screen === 'home') { drawHome(now); return; }
    if (S.done) {
      drawBackground('arena'); g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
      spr('rewards/trophy', CX, 330, 180); spr('robot-blue/cheer', 300, FLOOR + 4, 180); spr('robot-pink/cheer', 820, FLOOR + 4, 180, { flip: true }); drawSparks(dt); g.restore(); return;
    }
    const T = R.task(S); const st = R.step(S); const C = cfgOf(T);
    drawBackground((C && C.background) || 'arena', view.scroll || 0);
    g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
    let at;
    switch (T.scene) {
      case 'lift': at = drawLift(S, T, now); break;
      case 'twin': case 'trio': at = drawRows(S, T, now); break;
      case 'gauge': at = drawGauge(S, T, st); break;
      case 'grid': at = drawGrid(T, st); break;
      case 'compass': at = drawCompass(T); break;
      case 'deform': at = drawDeform(S, st); break;
      case 'lab': at = drawLab(S, T); break;
      default: at = drawHorizontal(S, T, st, now);
    }
    if (!FLAT.has(T.scene)) drawGuide(S, T, now);
    if (st.k === 'ruler') drawRuler(S, st, now);
    const k0 = kin(T, now);
    if (view.speedOn && !FLAT.has(T.scene) && T.scene !== 'twin' && T.scene !== 'trio' && (k0.sim || T.v0)) drawSpeedo(k0.v, at);
    if (anim.win > now) spr('rewards/stars-3', at.cx, Math.max(100, (at.top || at.oy) - 60) - (anim.win - now) / 40, 66);
    drawSparks(dt);
    g.restore();
    drawData(S, T, now);
  }

  // ------------------------------------------------------------ deney verileri paneli + v–t grafiği (aynı fizik örnekleri)
  const dList = $('d-list'); const gc = $('graph'); const gg = gc.getContext('2d'); let dataKey = '';
  function drawData(S, T, now) {
    const k = kin(T, now); const net = R.netOf(S.f) + (T.balancer ? S.balance : 0);
    const vert = T.scene === 'lift'; const dirW = (d) => (vert ? (d > 0 ? '↑' : '↓') : (d > 0 ? '→' : '←'));
    const fs = S.f.filter((f) => f.on !== false && (f.n || f.q)).map((f) => `${f.id} ${f.q ? '?' : f.n} N ${dirW(f.dir)}`).join(' · ') || '—';
    // bileşkeyi soran (num/cetvel) ya da deneyden önce tahmin isteyen adımda bileşke gösterilmez
    const st = R.step(S); const asks = st && (st.k === 'num' || st.k === 'ruler' || (st.k === 'pick' && T.steps.slice(S.si + 1).some((x) => x.k === 'run')));
    const hideNet = R.isExam(S) || S.f.some((f) => f.q || f.hidden) || !!asks;
    let stt = 'still';
    if (!k.sim) stt = T.v0 ? 'moving' : 'still';
    else if (k.v === 0) stt = k.sim.events.includes('stopped') && k.tt > 0 ? 'stopped' : 'still';
    else if (['faster', 'startR', 'startL'].includes(k.stage)) stt = 'faster';
    else if (k.stage === 'slower' || k.stage === 'stop') stt = 'slower';
    else stt = 'moving';
    const rows = [[t('data.force'), fs], [t('data.net'), hideNet ? '?' : `${Math.abs(net)} N ${net ? dirW(net) : ''}`],
      [t('data.v'), `${Math.abs(k.v).toFixed(1)} m/s`], [t('data.t'), `${k.tt.toFixed(1)} s`], [t('data.x'), `${Math.abs(k.x).toFixed(1)} m`], [t('data.state'), t(`state.${stt}`)]];
    const key = JSON.stringify(rows);
    if (key !== dataKey) {
      dataKey = key;
      dList.replaceChildren(...rows.flatMap(([a, b]) => { const dt = document.createElement('dt'); dt.textContent = a; const dd = document.createElement('dd'); dd.textContent = b; return [dt, dd]; }));
      $('speed').textContent = `v: ${Math.abs(k.v).toFixed(1)} m/s`;
    }
    const W = gc.width, H = gc.height; gg.clearRect(0, 0, W, H);
    gg.strokeStyle = '#1c7ed655'; gg.lineWidth = 1; for (let i = 1; i < 4; i++) { gg.beginPath(); gg.moveTo(0, (H * i) / 4); gg.lineTo(W, (H * i) / 4); gg.stroke(); }
    gg.fillStyle = '#a5d8ff'; gg.font = `700 16px ${FONT}`; gg.textBaseline = 'top'; gg.textAlign = 'left'; gg.fillText('v (m/s)', 6, 4); gg.textAlign = 'right'; gg.fillText('t (s)', W - 6, H - 22);
    const sim = k.sim; const tMax = sim ? sim.dur : 4;
    const vMax = Math.max(3, ...(sim ? sim.samples.map((s) => Math.abs(s.v)) : [Math.abs(k.v)])) * 1.1;
    const X = (tt) => 8 + (tt / tMax) * (W - 16); const Y = (v) => H - 12 - (Math.abs(v) / vMax) * (H - 34);
    gg.strokeStyle = '#ffffff66'; gg.beginPath(); gg.moveTo(8, H - 12); gg.lineTo(W - 8, H - 12); gg.stroke();
    gg.strokeStyle = '#69db7c'; gg.lineWidth = 3; gg.beginPath();
    if (sim) { let first = true; for (const s of sim.samples) { if (s.t > k.tt + 1e-6) break; if (first) { gg.moveTo(X(s.t), Y(s.v)); first = false; } else gg.lineTo(X(s.t), Y(s.v)); } }
    else { gg.setLineDash([6, 6]); gg.moveTo(X(0), Y(k.v)); gg.lineTo(X(tMax), Y(k.v)); }
    gg.stroke(); gg.setLineDash([]);
    if (sim) { gg.fillStyle = '#ffd43b'; gg.beginPath(); gg.arc(X(k.tt), Y(k.v), 5, 0, 7); gg.fill(); }
  }

  // ------------------------------------------------------------ DOM yardımcıları
  function el(tag, cls, text, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; if (parent) parent.append(e); return e; }
  /** Eylem düğmesi: yalnız yasal eylemler data-ga-action taşır; diğerleri devre dışı görünür. */
  function act(action, cls, text, parent, { ids, good, pressed = null, label: aria } = {}) {
    const b = el('button', cls, text, parent); b.type = 'button';
    if (ids && !ids.has(action)) b.disabled = true; else b.dataset.gaAction = action;
    if (pressed !== null) b.setAttribute('aria-pressed', String(pressed));
    if (good && good.has(action)) b.classList.add('ghost');
    if (aria) b.setAttribute('aria-label', aria);
    return b;
  }
  const firstTask = (S) => !S.served && S.li === 0;
  let lastAction = null;
  function fbText(f) {
    const v = f.vars || {};
    switch (f.key) {
      case 'why': return v.why;
      case 'say': return v.q;
      case 'solved': return t('fb.solved', { s: v.solution, id: v.id });
      case 'examWrong': return t('fb.examWrong', { m: v.misconception, r: v.repair, l: (v.reviewLevels || []).join(', ') });
      case 'hint1': return t(`rule.L${v.n}`);
      case 'hint2': return t(`hint.${v.k}`);
      case 'hint3': return t('hint.show');
      default: return t(f.key, v) || t('fb.try');
    }
  }

  // ------------------------------------------------------------ soru paneli: tek soru/cevap alanı
  // iki cümle aynı bilgiyi mi veriyor? (kelime kökleri ~ilk 4 harf; Jaccard ≥ 0.6)
  function repeats(q, a) {
    const w = (x) => new Set(String(x).toLocaleLowerCase('tr').replace(/[^\p{L}\p{N} ]+/gu, ' ').split(/\s+/).filter((y) => y.length > 1).map((y) => y.slice(0, 4)));
    const A = w(q), B = w(a); if (!B.size) return false;
    let n = 0; for (const x of B) if (A.has(x)) n++;
    return n / (A.size + B.size - n) >= 0.6 || n / B.size >= 0.85;
  }
  function renderQ(S, legal) {
    const body = $('q-body'); body.replaceChildren(); body.style.gridTemplateColumns = '';
    const tools = $('tools'); tools.replaceChildren();
    const ask = $('q-ask'); delete ask.dataset.gaPrompt; const meta = $('q-meta'); meta.replaceChildren();
    const f = S.feedback || { key: 'intro', tone: 'info', vars: {} };
    fb.textContent = fbText(f); fb.dataset.tone = f.tone;
    if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;
    if (S.done) { $('q-head').textContent = t('hud.done'); $('q-text').textContent = t('ending'); ask.textContent = ''; examReport(S, body); return; }
    const ids = new Set(legal.map((a) => a.id)); const good = R.ghost(S) ? R.goodActions(S) : new Set(); const o = { ids, good };
    const T = R.task(S); const st = R.step(S);
    $('q-head').textContent = `${t('ui.task')} ${T.id}`;
    if (R.isExam(S)) el('span', 'exam-tag', t('q.exam'), meta); else meta.textContent = t(`phase.${R.modelTask(S) ? 'model' : 'guided'}`);
    $('q-text').textContent = T.question;
    $('q-claim').textContent = T.claim ? `${t('world.claimer')}: “${T.claim}”` : '';
    ask.textContent = st.k === 'next' ? t('ui.nextAsk') : st.ask || '';
    // yönerge sorunun aynısını tekrar ediyorsa gösterme (ekranda her bilgi bir kez); ilk görevin açılış yönergesi kalır
    if (st.k !== 'next' && !(firstTask(S) && S.si === 0) && repeats(T.question, ask.textContent)) ask.textContent = '';
    if (ids.has('hint')) act('hint', 'tool', t('ui.hint', { n: S.taskHint, m: R.maxHint(S) }), tools);
    act('listen', 'tool', '🔁', tools, { label: t('ui.listen') });
    const dirSym = (axis, d) => (axis === 'y' ? (d > 0 ? '↑' : '↓') : (d > 0 ? '→' : '←'));
    switch (st.k) {
      case 'pick': case 'multi': {
        if (firstTask(S) && S.si === 0) ask.dataset.gaPrompt = 'pick';
        if (st.opts.length > 3 && st.opts.every((x) => x.length < 30)) body.style.gridTemplateColumns = '1fr 1fr';
        st.opts.forEach((x, i) => { const b = act(`opt-${i}`, 'opt', null, body, { ...o, pressed: st.k === 'multi' ? S.sel.includes(i) : null }); el('span', 'ab', String.fromCharCode(65 + i), b); b.append(document.createTextNode(x)); });
        break;
      }
      case 'point':
        st.labels.forEach((l, i) => { const b = act(`pt-${i}`, 'opt', null, body, o); el('span', 'ab', String.fromCharCode(65 + i), b); b.append(document.createTextNode(l)); });
        break;
      case 'num': el('p', 'seq', t('q.answer', { v: `${S.val || '▍'}${st.unit ? ` ${st.unit}` : ''}` }), body); break;
      case 'ruler': el('p', 'seq', `${Math.abs(S.arrow)} × ${st.scale} N = ${Math.abs(S.arrow) * st.scale} N ${S.arrow ? dirSym(st.axis, S.arrow) : ''}`, body); break;
      case 'set': case 'combo': case 'dirs': {
        const net = R.netOf(S.f) + (T.balancer ? S.balance : 0); const vert = T.scene === 'lift';
        const combos = st.k === 'combo' ? t('world.combos', { k: S.combos.length, n: st.count }) : '';
        if (!R.isExam(S)) el('p', 'seq', t('world.netLive', { n: Math.abs(net), d: net === 0 ? '' : dirSym(vert ? 'y' : 'x', net) }) + (combos ? ` · ${combos}` : ''), body);
        else if (combos) el('p', 'seq', combos, body);
        break;
      }
      case 'sort': {
        const cards = el('div', 'cards', null, body);
        st.show.filter((i) => S.placed[i] === undefined).forEach((i) => act(`item-${i}`, 'cardb', st.items[i], cards, { ...o, pressed: S.chosen === i }));
        const bins = el('div', 'bins', null, body);
        st.bins.forEach((bn, j) => { const b = act(`bin-${j}`, 'binb', null, bins, o); el('strong', null, bn, b); for (const [i, bj] of Object.entries(S.placed)) if (bj === j) el('span', 'chip', st.items[i], b); });
        break;
      }
      case 'order': {
        const cards = el('div', 'cards', null, body);
        st.show.filter((i) => !S.ordered.includes(i)).forEach((i) => act(`item-${i}`, 'cardb', st.items[i], cards, o));
        el('p', 'seq', S.ordered.length ? S.ordered.map((i, k) => `${k + 1}. ${st.items[i]}`).join(' → ') : t('world.orderEmpty'), body);
        break;
      }
      case 'build': {
        const sen = el('p', 'sentence', null, body);
        st.slots.forEach(([opts], i) => el('span', S.slots[i] === undefined ? 'blank' : 'fill', S.slots[i] === undefined ? `${i + 1}` : opts[S.slots[i]], sen));
        st.slots.forEach(([opts], i) => { const row = el('div', 'cards', null, body); opts.forEach((x, j) => act(`slot-${i}-${j}`, 'cardb', x, row, { ...o, pressed: S.slots[i] === j })); });
        break;
      }
      default: break;
    }
  }
  function examReport(S, parent) {
    const ex = Object.entries(S.exam); if (!ex.length) return;
    el('p', 'seq', t('nb.examScore', { ok: ex.filter(([, v]) => v).length, n: ex.length }), parent);
    const wrong = ex.filter(([, v]) => !v).map(([id]) => id.replace('v', ''));
    if (wrong.length) { const lv = [...new Set(wrong.flatMap((id) => R.CONTENT[id].reviewLevels || []))].sort((a, b) => a - b); el('p', 'seq', t('nb.examReview', { ids: wrong.join(', '), levels: lv.join(', ') }), parent); }
  }

  // ------------------------------------------------------------ alt kontrol paneli: yalnız adımın gerektirdiği kontroller etkin
  function renderBar(S, legal) {
    const ids = new Set(legal.map((a) => a.id)); const good = R.ghost(S) ? R.goodActions(S) : new Set(); const o = { ids, good };
    const rf = $('r-force'), rd = $('r-dir'), rp = $('r-pad'); rf.replaceChildren(); rd.replaceChildren(); rp.replaceChildren();
    const st = S.done ? { k: 'done' } : R.step(S);
    const num = st.k === 'num';
    $('g-force').hidden = num; $('g-dir').hidden = num; $('g-pad').hidden = !num;
    const noop = (parent, txt, cls = 'cb') => { const b = el('button', cls, txt, parent); b.type = 'button'; b.disabled = true; return b; };
    let forceOn = false, dirOn = false;
    if (['set', 'combo', 'dirs'].includes(st.k)) {
      S.f.forEach((f, i) => {
        if (st.k !== 'dirs' && f.adj) { forceOn = true; act(`dec-${i}`, 'cb', '◀', rf, { ...o, label: t('ui.dec', { f: f.id }) }); el('span', 'val', `${f.id} ${f.q ? '?' : f.n} N`, rf); act(`inc-${i}`, 'cb', '▶', rf, { ...o, label: t('ui.inc', { f: f.id }) }); }
        if (st.k !== 'dirs' && f.tog) { forceOn = true; act(`tog-${i}`, 'cb fsel', `${f.id}: ${f.on === false ? t('ui.add') : t('ui.remove')}`, rf, { ...o, label: t('ui.toggle', { f: f.id }) }); }
        if (f.flip) {
          dirOn = true;
          const pair = f.axis === 'y' ? [[-1, '↓'], [1, '↑']] : [[-1, '←'], [1, '→']];
          for (const [d, sym] of pair) {
            if (f.dir === d) { const b = noop(rd, `${f.id} ${sym}`, 'cb fsel sel'); b.setAttribute('aria-current', 'true'); }
            else act(`flip-${i}`, 'cb fsel', `${f.id} ${sym}`, rd, { ...o, label: t('ui.flip', { f: f.id }) });
          }
        }
      });
    }
    if (st.k === 'ruler') {
      dirOn = true;
      el('span', 'val', `${Math.abs(S.arrow) * st.scale} N`, rf);
      const pair = st.axis === 'y' ? [['tip-d', '↓', t('ui.tipDown')], ['tip-u', '↑', t('ui.tipUp')]] : [['tip-l', '←', t('ui.tipLeft')], ['tip-r', '→', t('ui.tipRight')]];
      pair.forEach(([id, sym, aria]) => act(id, 'cb', sym, rd, { ...o, label: aria }));
    }
    if (!forceOn && st.k !== 'ruler') { noop(rf, '◀'); el('span', 'val', !S.done && S.f.length ? `${Math.abs(R.netOf(S.f))} N` : '—', rf); noop(rf, '▶'); }
    if (!dirOn) ['←', '→', '↑', '↓'].forEach((s) => noop(rd, s));
    $('g-force').classList.toggle('off', !forceOn && st.k !== 'ruler'); $('g-dir').classList.toggle('off', !dirOn);
    // çok kuvvetli ayarlarda yer aç: kullanılmayan yön grubunu gizle
    if (!dirOn && rf.querySelectorAll('[data-ga-action]').length > 2) $('g-dir').hidden = true;
    if (num) {
      const pad = el('div', 'pad', null, rp); pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', t('ui.keypad'));
      for (const k of ['1', '2', '3', '4', '5', 'del', '6', '7', '8', '9', '0']) {
        if (k === 'del') act('key-del', 'cb', '⌫', pad, { ...o, label: t('ui.del') }).setAttribute('aria-keyshortcuts', 'Backspace');
        else act(`key-${k}`, 'cb', k, pad, o).setAttribute('aria-keyshortcuts', k);
      }
    }
    setAct($('b-run'), 'run', ids, good);
    const save = $('b-save');
    if (ids.has('check')) { setAct(save, 'check', ids, good); $('save-label').textContent = t('bar.check'); }
    else { setAct(save, 'next', ids, good); $('save-label').textContent = t('bar.save'); }
    const sp = $('b-speed'); sp.setAttribute('aria-pressed', String(view.speedOn));
    // koç balonu (ilk görev ya da 3. ipucu): hedef bar düğmesinin hemen üstünde
    hot.replaceChildren();
    if (S.done) return;
    const target = [...document.querySelectorAll('#bar [data-ga-action]')].find((b) => b.classList.contains('ghost') || (firstTask(S) && ['run', 'next', 'check'].includes(b.dataset.gaAction)));
    if (target && (firstTask(S) || R.ghost(S))) {
      const a = target.dataset.gaAction;
      const key = a === 'run' ? 'run' : a === 'next' ? 'next' : /^(inc|dec|tog|flip)/.test(a) ? 'adj' : /^tip/.test(a) ? 'tip' : /^key/.test(a) ? 'key' : 'check';
      const r = target.getBoundingClientRect(); const q = el('p', 'bubble', t(`coach.${key}`), hot);
      q.style.left = `${Math.max(100, Math.min(cam.W - 100, r.left + r.width / 2))}px`; q.style.top = `${r.top - 12}px`;
      if (firstTask(S)) q.dataset.gaPrompt = key;
    }
  }
  function setAct(b, action, ids, good) {
    b.classList.toggle('ghost', good.has(action));
    if (ids.has(action)) { b.dataset.gaAction = action; b.disabled = false; } else { delete b.dataset.gaAction; b.disabled = true; }
  }

  // ------------------------------------------------------------ üst bar (HUD)
  const starsOf = (S) => S.stars || 0;
  const carefulOf = (S) => Object.values(S.taskStars || {}).filter((x) => x === 3).length;
  function renderHud(S) {
    const lv = R.level(S); const ch = chapterOf(lv.n);
    $('chapter').textContent = t('hud.chapter', { b: ch, title: t(`ch.${ch}`) });
    $('goal').textContent = `${t('hud.level', { n: lv.n, phase: t(`phase.${S.done || R.isExam(S) ? 'exam' : R.modelTask(S) ? 'model' : 'guided'}`) })} · ${lv.title}`;
    $('progress').textContent = S.done ? t('hud.done') : t('hud.task', { i: S.ti + 1, n: (lv.taskIds || S.retest).length });
    const ts = $('tstars'); ts.replaceChildren();
    const last = S.last ? (S.taskStars || {})[S.last.id] || 0 : 0;
    for (let i = 0; i < 3; i++) { const e = el('img', i < last ? '' : 'off', null, ts); e.src = A['rewards/star'] ? A['rewards/star'].src : ''; e.alt = ''; }
    $('coins').textContent = String(starsOf(S) * 10);
    $('hearts').textContent = String(carefulOf(S));
    const won = K.api.status() === 'won';
    $('result').hidden = !won; $('result').textContent = t('ending');
    const end = $('end-actions'); end.replaceChildren();
    if (won) { const b = el('button', 'ga-button', t('ui.again'), end); b.type = 'button'; b.setAttribute('data-ga-restart', ''); b.setAttribute('data-ga-ui', 'restart'); }
  }
  // ------------------------------------------------------------ ana ekran (master)
  function renderHome(S) {
    $('nick').textContent = profile.nickname || t('home.guest');
    $('grade').textContent = t('home.grade', { g: profile.grade || 6 });
    $('h-stars').textContent = String(starsOf(S));
    $('h-gems').textContent = String(Object.keys(S.completed || {}).length);
    $('play-label').textContent = S.served ? t('home.continue') : t('home.play');
    $('board-title').textContent = t('home.board');
    const s = view.session; const ul = $('daily'); ul.replaceChildren();
    [['daily.task', s.tasks >= 1], ['daily.exp', s.exps >= 1], ['daily.careful', s.careful >= 3], ['daily.level', s.levels >= 1]].forEach(([k, done]) => el('li', done ? 'done' : '', t(k), ul));
  }
  // ------------------------------------------------------------ diyaloglar: İlerlemem, Rütbem, Görevler, Ödüller, Ayarlar, Duraklat
  const dlg = $('dlg');
  function openDlg(title, fill, closeText = t('ui.close')) { $('dlg-title').textContent = title; $('dlg-close').textContent = closeText; const b = $('dlg-body'); b.replaceChildren(); fill(b); dlg.showModal(); }
  $('dlg-close').addEventListener('click', () => dlg.close());
  function openProgress() {
    const S = K.S; openDlg(t('home.progress'), (b) => {
      el('p', null, t('prog.tasks', { n: S.served }), b); el('p', null, t('prog.levels', { n: Object.keys(S.completed).length }), b);
      el('p', null, t('prog.stars', { n: starsOf(S) }), b); el('p', null, t('prog.careful', { n: carefulOf(S) }), b);
      const ex = Object.entries(S.exam); if (ex.length) el('p', null, t('prog.exam', { ok: ex.filter(([, v]) => v).length, n: ex.length }), b);
    });
  }
  function openRank() {
    const S = K.S; const st = starsOf(S); const r = rankOf(st);
    openDlg(t('home.rank'), (b) => {
      const f = el('figure', null, null, el('div', 'rw', null, b)); const i = el('img', null, null, f); i.src = A['rewards/medal'] ? A['rewards/medal'].src : ''; i.alt = ''; el('figcaption', null, t('rank.now', { r: t(`rank.${r}`) }), f);
      el('p', null, r < 3 ? t('rank.next', { n: RANKS[r + 1] - st }) : t('rank.max'), b); el('p', null, t('rank.rule'), b);
    });
  }
  function openTasks() {
    const S = K.S; openDlg(t('home.tasks'), (b) => {
      const list = el('div', 'lvl', null, b);
      for (const [i, l] of R.LEVELS.entries()) {
        const x = el('button', i === S.li ? 'cur' : S.completed[l.id] ? 'done' : null, `${l.n}. ${l.title}${S.completed[l.id] ? ' ✓' : ''}`, list); x.type = 'button';
        x.disabled = i > S.unlocked; x.addEventListener('click', () => { dlg.close(); jump(i); setScreen('play'); });
      }
    });
  }
  function openRewards() {
    const S = K.S; const done = (a, z) => R.LEVELS.slice(a - 1, z).every((l) => S.completed[l.id]);
    const list = [['rw.first', view.session.exps > 0 || S.served > 0, 'rewards/star'], ['rw.b1', done(1, 3), 'rewards/rosette'], ['rw.b3', done(9, 15), 'rewards/medal'],
      ['rw.b4', done(16, 19), 'rewards/rosette'], ['rw.b6', done(24, 28), 'research/card-hypothesis'], ['rw.exam', done(30, 30), 'rewards/stars-3'], ['rw.all', !!S.done, 'rewards/trophy']];
    openDlg(t('home.rewards'), (b) => {
      const grid = el('div', 'rw', null, b);
      list.forEach(([k, ok, a]) => { const f = el('figure', ok ? '' : 'locked', null, grid); const i = el('img', null, null, f); i.src = A[a] ? A[a].src : ''; i.alt = ''; el('figcaption', null, t(k), f); });
      el('p', null, t('rw.rule'), b);
    });
  }
  function openSettings(withPause) {
    openDlg(withPause ? t('ui.paused') : t('ui.settings'), (b) => {
      const row = el('div', 'setrow', null, b);
      const sb = el('button', 'ga-button', '', row); sb.type = 'button';
      const syncS = () => { sb.textContent = `${t('set.sound')}: ${muted ? t('set.off') : t('set.on')}`; sb.setAttribute('aria-pressed', String(!muted)); };
      sb.addEventListener('click', () => { muted = !muted; syncS(); }); syncS();
      const mb = el('button', 'ga-button', '', row); mb.type = 'button';
      const syncM = () => { mb.textContent = `${t('set.music')}: ${musicOn ? t('set.on') : t('set.off')}`; mb.setAttribute('aria-pressed', String(musicOn)); };
      mb.addEventListener('click', () => { musicOn = !musicOn; syncM(); }); syncM();
      const vb = el('button', 'ga-button', '', row); vb.type = 'button'; vb.id = 'set-view';
      const vNote = el('p', 'set-note', '', b);
      const syncV = () => { vb.textContent = `${t('set.view')}: ${V3.want ? t('set.v3d') : t('set.v2d')}`; vb.setAttribute('aria-pressed', String(V3.want)); vNote.textContent = V3.want && !on3d() && V3.reason ? t('set.v3dNA') : ''; };
      vb.addEventListener('click', () => {
        V3.want = !V3.want; try { localStorage.setItem('ka.view', V3.want ? '3d' : '2d'); } catch { /* depolama yok */ }
        if (V3.want) { V3.reason = ''; const p = start3d(); if (p) p.then(syncV); } else stop3d();
        setViewAttr(); syncV(); render();
      }); syncV();
      if (withPause) {
        const r2 = el('div', 'setrow', null, b);
        const h = el('button', 'ga-button', t('ui.home'), r2); h.type = 'button'; h.addEventListener('click', () => { dlg.close(); setScreen('home'); });
        const m = el('button', 'ga-button', t('home.tasks'), r2); m.type = 'button'; m.addEventListener('click', () => { dlg.close(); openTasks(); });
      }
    }, withPause ? t('ui.resume') : t('ui.close'));
  }
  $('b-play').setAttribute('data-ga-ui', 'start');
  $('b-play').addEventListener('click', () => setScreen('play'));
  $('b-progress').addEventListener('click', openProgress);
  $('b-rank').addEventListener('click', openRank);
  $('b-tasks').addEventListener('click', openTasks);
  $('b-rewards').addEventListener('click', openRewards);
  $('h-settings').addEventListener('click', () => openSettings(false));
  $('settings').addEventListener('click', () => openSettings(false));
  $('pause').addEventListener('click', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); openSettings(true); });
  $('b-speed').addEventListener('click', () => { view.speedOn = !view.speedOn; render(); });
  function jump(li) { const snap = K.api.snapshot(); if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); render(); } }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  // Bugünkü Görev sayaçları öğrencinin oyun kaydıyla birlikte saklanır (gün değişince sıfırlanır); önceden yalnız bellekteydi.
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const snap = () => { const x = K.api.snapshot(); x._daily = { day: today(), ...view.session }; return x; };
  function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: snap() }), 250); }
  bridge.on('init', (p) => {
    muted = !!p.muted;
    if (p.profile) { profile.nickname = String(p.profile.nickname || '').slice(0, 24); profile.grade = p.profile.grade || 6; }
    if (p.savedSnapshot) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    const dd = p.savedSnapshot && p.savedSnapshot._daily;
    if (dd && dd.day === today()) for (const k of ['tasks', 'levels', 'careful', 'exps']) view.session[k] = Math.max(0, Number(dd[k]) || 0);
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) { jump(li); view.screen = 'play'; } }
    render();
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; });
  bridge.on('pause', () => { clearTimeout(saveTimer); if (bridge.embedded) bridge.emit('save', { snapshot: snap() }); });

  // ------------------------------------------------------------ eylem
  function onStep(action) {
    const S = K.S; const id = action.id; lastAction = id;
    const evs = S.events || []; const now = performance.now();
    if (/^(tip|key|inc|dec|flip|tog|slot|item)-/.test(id)) sfx.tick();
    if (evs.some((e) => e.type === 'sim') && S.sim) { startSim(S); sfx.run(); }
    if (evs.some((e) => e.type === 'served')) {
      sfx.cheer(); anim.win = now + 1600; burst(); view.session.tasks += 1;
      if (S.last && (S.taskStars || {})[S.last.id] === 3) view.session.careful += 1;
    } else if (S.feedback?.tone === 'ok' && !evs.some((e) => e.type === 'sim')) { sfx.ok(); anim.react = 'happy'; anim.reactUntil = now + 1400; }
    if (evs.some((e) => e.type === 'level_completed')) view.session.levels += 1;
    if (S.feedback?.tone === 'warn') { sfx.warn(); anim.react = 'think'; anim.reactUntil = now + 2200; }
    relay(evs);
    if (S.done && evs.some((e) => e.type === 'level_completed')) {
      // Oyun bitti: hemen kaydet, kısa kutlamadan sonra kabuğa bildir (kabuk değerlendirme sayfasına geçer).
      clearTimeout(saveTimer); if (bridge.embedded) bridge.emit('save', { snapshot: snap() });
      const n = Object.keys(S.completed || {}).length;
      setTimeout(() => bridge.emit('game_completed', { levelsCompleted: n, levelsTotal: R.LEVELS.length }), FAST ? 0 : 2500);
      return;
    }
    save();
  }
  function burst() {
    if (still()) return;
    for (let i = 0; i < 18; i++) anim.sparks.push({ x: CX + (Math.random() - 0.5) * 120, y: 300, vx: (Math.random() - 0.5) * 700, vy: -260 - Math.random() * 360, life: 1.1, c: ['#ffd43b', '#b197fc', '#74c0fc', '#69db7c'][i % 4] });
  }
  // Dokunmatik: eylem parmak kalkınca (pointerup) işlenir; ardından gelen sentetik click yok sayılır.
  let pressed = null, touchDone = 0;
  document.addEventListener('pointerdown', (e) => { pressed = e.pointerType === 'mouse' ? null : e.target.closest('[data-ga-action]'); });
  document.addEventListener('pointerup', (e) => {
    const b = pressed; pressed = null;
    if (!b || e.pointerType === 'mouse' || !b.isConnected || b.disabled) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    if (!hit || !b.contains(hit)) return;
    if (ac && ac.state === 'suspended') ac.resume();
    touchDone = performance.now(); K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('pointercancel', () => { pressed = null; });
  document.addEventListener('click', (e) => {
    if (ac && ac.state === 'suspended') ac.resume();
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (e.detail > 0 && performance.now() - touchDone < 700) return; // dokunuşun sentetik click'i
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  // Fiziksel klavye: rakam/Backspace/Enter tuş takımını; ok tuşları cetvel ucunu yansıtır.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || view.screen !== 'play') return;
    const legal = new Set(K.api.legalActions().map((a) => a.id));
    const map = { ArrowLeft: 'tip-l', ArrowRight: 'tip-r', ArrowUp: 'tip-u', ArrowDown: 'tip-d', Backspace: 'key-del', Enter: 'check' };
    const id = /^[0-9]$/.test(e.key) ? `key-${e.key}` : map[e.key];
    if (id && legal.has(id)) { e.preventDefault(); K.api.step(id); }
  });
  /** 3D yön pedleri: yalnız tek yatay kuvvetin yönü değiştirilebiliyorsa; ped = o kuvvetin flip düğmesi. */
  function padsFor(S, legal) {
    if (S.done) return null; const st = R.step(S); const T = R.task(S);
    if (!['set', 'combo', 'dirs'].includes(st.k) || T.scene === 'lift' || FLAT.has(T.scene) || T.scene === 'twin' || T.scene === 'trio') return null;
    const ids = new Set(legal.map((a) => a.id));
    const fl = S.f.map((f, i) => [f, i]).filter(([f]) => f.flip && f.axis !== 'y');
    if (fl.length !== 1 || !ids.has(`flip-${fl[0][1]}`)) return null;
    const [f, i] = fl[0]; return f.dir > 0 ? { left: `flip-${i}` } : { right: `flip-${i}` };
  }
  let prevTask = null; let ready = false;
  function render() {
    const S = K.S; const legal = K.api.legalActions();
    const T = S.done ? null : R.task(S);
    if (T && T.id !== prevTask) { if (anim.taskId !== T.id) anim.at = null; prevTask = T.id; view.scroll = 0; }
    document.body.dataset.screen = view.screen;
    // deney adımı olmayan görevde (okuma/sıralama/hipotez vb.) deney paneli ve kullanılmayan deney kontrolleri gizlenir
    document.body.dataset.exp = T && T.steps.some((x) => x.k === 'run') ? '1' : '0';
    document.body.dataset.done = S.done ? '1' : '0';
    if (view.screen === 'home') renderHome(S);
    else { renderHud(S); renderQ(S, legal); }
    if (view.screen === 'play') renderBar(S, legal);
    view.pads = view.screen === 'play' ? padsFor(S, legal) : null;
    fitCamera();
    dirty = true;
  }
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else lastAction = null; scheduleRender(); });
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: 'kuvvet-arenasi', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  // test/denetim kancası (yalnız görünüm bilgisi; oyun durumunu değiştirmez)
  window.__KA_VIEW__ = { mode: () => (on3d() ? '3d' : '2d'), reason: () => V3.reason, ready: () => V3.loading || Promise.resolve(),
    proxies: () => (on3d() ? V3.api.proxies() : []), stats: () => (on3d() ? V3.api.stats() : null), loseContext: () => on3d() && V3.api.loseContext() };
  K.api.reset(Number(params.get('seed')) || 1);
  addEventListener('resize', () => { resizeCanvas(); render(); if (on3d()) V3.api.invalidate(); });
  resizeCanvas(); ready = true; render(); setViewAttr();
  if (V3.want) start3d();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    const busy = anim.sparks.length || (anim.at !== null && now - anim.start < 7000) || anim.win > now || anim.reactUntil > now;
    if (dirty || !reduced.matches || busy) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
