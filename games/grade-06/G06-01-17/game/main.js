// Şehir Mimarı (G06-01-17) — görünüm. Kurallar rules.js'te; görünüm durumu okur, eylemleri kernel'e iletir.
// Bu dosya kurallar durumundan bir DÜNYA MODELİ kurar (dünya birimiyle bölgeler, şeritler, çit, nesneler, karakterler,
// etiketler, düğmeler); view3d.js onu 3D çizer (yoksa 2D üstten yedek). Her cevap bir dünya eylemidir (nesneye dokun:
// kamyon, dron, kapı, kalıp, bayrak, lamba, fiş, şerit); yanlış cevap dünyada SPEC §5'teki etkisiyle görünür.
// L19 sınavı sade sayfadır (dünya yok). İçerik: content/v9/math/city-architect (CA_CONTENT).
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const C = R.CONTENT;
  const CT = (id) => (K && K.S && K.S.gen && K.S.gen[id]) || C.tasks[id]; // üretilmiş yeni ölçüm görevleri durumda saklanır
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
  // Tasarlanmış sesler (masal-sfx: assets/audio, kaynak manifestte); dosya yoksa osilatör yedeği
  const audio = window.MasalAudio && window.AUDIO_MANIFEST && !FAST ? window.MasalAudio.create({ base: 'assets/audio/', manifest: window.AUDIO_MANIFEST, muted, captionEl: $('caption') }) : null;
  let capT = 0; const snd = (name, fb) => { if (audio) { const cap = $('caption'); cap.textContent = ''; audio.play(name); /* sessizken yalnız altyazı; yazısı olmayan ses eski yazıyı geri getirmez */ cap.classList.toggle('show', !!cap.textContent); clearTimeout(capT); capT = setTimeout(() => cap.classList.remove('show'), 1600); } else if (!FAST && !muted && fb) fb(); };
  const vols = { sfx: 1, music: 0.5, ambience: 0.5 }; // efekt / müzik / ortam ayrı ayrı (Ses ayarları); yalnız bu cihazda saklanır
  try { Object.assign(vols, JSON.parse(localStorage.getItem('masal:G06-01-17:ses') || '{}')); } catch { /* özel mod */ }
  if (audio) for (const [b, v] of Object.entries(vols)) audio.setVolume(b, v);
  const sfx = {
    ok: () => snd('correct', () => { tone(784, 0.12); tone(1046, 0.18, 'sine', 0.14, 0.09); }),
    warn: () => snd('try-again', () => tone(196, 0.22, 'triangle', 0.12)),
    key: () => snd('ui-tap', () => tone(520, 0.04, 'sine', 0.05)),
    bell: () => snd('level-complete', () => { tone(1318, 0.5, 'sine', 0.1); tone(1760, 0.6, 'sine', 0.05, 0.02); }),
    tick: () => snd('tape-tick', () => tone(1200, 0.03, 'sine', 0.04)),
    snip: () => snd('cut-snip', () => tone(1900, 0.06, 'triangle', 0.08)),
    lay: () => snd('lay-row', () => tone(880, 0.08, 'sine', 0.06)),
    place: () => { snd('place-thud'); setTimeout(() => snd('build-rise'), 180); },
    stamp: () => snd('stamp'),
  };
  let ambOn = false;
  const ambience = () => { if (!audio) return; const want = !muted && !reduced.matches; if (want !== ambOn) { audio.loop('ambience-town', want); audio.preload(['music-bass', 'music-tune']).then(() => { audio.loop('music-bass', ambOn); audio.loop('music-tune', ambOn); }); ambOn = want; } };
  window.addEventListener('pointerdown', () => ambience(), { once: true, passive: true });
  // Sesli okuma (Türkçe TTS): görev metni ve adım istemi; ses kapalıyken okumaz
  const speak = (text) => { try { if (muted || !('speechSynthesis' in window) || !text) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = 0.95; const v = speechSynthesis.getVoices().find((x) => /^tr/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch { /* TTS yoksa sessiz */ } };
  const muteBtn = $('mute');
  const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn'); };
  muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); if (audio) audio.setMuted(muted); if (muted && 'speechSynthesis' in window) speechSynthesis.cancel(); ambience(); });
  syncMute();
  const sndDlg = $('sound');
  for (const el of sndDlg.querySelectorAll('input[type=range]')) {
    el.value = String(Math.round(vols[el.name] * 100));
    el.addEventListener('input', () => { vols[el.name] = Number(el.value) / 100; if (audio) audio.setVolume(el.name, vols[el.name]); try { localStorage.setItem('masal:G06-01-17:ses', JSON.stringify(vols)); } catch { /* özel mod */ } });
    el.addEventListener('change', () => { if (el.name === 'sfx') sfx.key(); });
  }
  $('sound-close').addEventListener('click', () => sndDlg.close());
  $('sound-open').addEventListener('click', () => sndDlg.showModal());

  // ------------------------------------------------------------ 3D ana görünüm (view3d.js), WebGL yoksa / ?view=2d → 2D yedek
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
    Object.assign(box, portrait ? { x: 0, y: top, w: W, h: Math.max(160, fbTop - top - 6) } : { x: 0, y: top, w: W - book.getBoundingClientRect().width - 16, h: Math.max(160, fbTop - top - 6) });
    if (V3.api) V3.api.resize(box);
    dirty = true;
  }

  // ------------------------------------------------------------ geometri (metre; y aşağı = dünyada +z, kameraya doğru)
  const shapeOf = R.shapeOf; // geometri kuralla ortak: metin↔dünya denetimi testte aynı şekli kullanır
  function inside(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
  // Doğru parçasının şeklin İÇİNDE kalan kısımları (kesim şeridi çentikteki yola taşmaz)
  function clip(sh, a, b) {
    const segs = []; let cur = null; const N = 240;
    for (let k = 0; k <= N; k++) {
      const u = k / N; const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      const inn = inside(sh.poly, x, y) && !(sh.hole && inside(sh.hole, x, y));
      if (inn && !cur) cur = [[x, y], [x, y]]; else if (inn) cur[1] = [x, y]; else if (cur) { segs.push(cur); cur = null; }
    }
    if (cur) segs.push(cur);
    return segs.filter(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.3);
  }
  // Birim ızgara çizgileri (büyük parselde 5/10 m aralık)
  function gridLines(sh) {
    const step = Math.max(sh.bw, sh.bh) > 60 ? 10 : Math.max(sh.bw, sh.bh) > 24 ? 5 : 1; const out = [];
    if (sh.poly.length !== 4 && !sh.notch) return out; // eğik şekillerde ızgara yok (dik kare ızgarası yanıltır)
    if (sh.o !== undefined || sh.apex !== undefined) return out;
    for (let x = step; x < sh.bw; x += step) out.push(...clip(sh, [x, -0.01], [x, sh.bh + 0.01]));
    for (let y = step; y < sh.bh; y += step) out.push(...clip(sh, [-0.01, y], [sh.bw + 0.01, y]));
    return out;
  }
  // ------------------------------------------------------------ yerleşim (görev başına; dünya birimi)
  const OBJ = {
    gosteri_kalibi: { m: 'crateStrong', anim: 'drop', s: 1.1 }, yukseklik_kazigi: { m: 'flag', anim: 'plant', s: 1.2 }, atolye_kapisi: { m: 'door', anim: 'walk', s: 1.1 },
    kamyon: { m: ['truck', 'delivery', 'van'], anim: 'drive', s: 1.0 }, olcum_seridi: { m: 'flag', anim: 'plant', s: 1.2 }, birim_karosu: { m: 'crate', anim: 'drop', s: 1.0 },
    kule_lambasi: { m: 'light-square', anim: 'light', s: 2.2 }, kontrol_dronu: { m: 'race-future', anim: 'fly', s: 0.9 }, parsel: { m: 'platform', anim: 'drop', s: 1.0 },
    olcu_etiketi: { m: 'sign', anim: 'light', s: 1.2 }, siparis_fisi: { m: 'sign', anim: 'light', s: 1.2 }, tahmin_bayragi: { m: 'flag', anim: 'plant', s: 1.2 },
    kesim_cizgisi: { m: 'sign', anim: 'light', s: 1.2 }, plan_karti: { m: 'sign', anim: 'light', s: 1.2 },
  };
  const SECTION = (lv) => (lv.content <= 6 ? 'A' : lv.content <= 12 ? 'B' : 'C');
  const layoutCache = new Map();
  // Çizim tahtası: HER çizim görevinde taslak kareli tahtadadır; karşılaştırılan (verilen) parsel tahtanın solunda, ayrı durur
  const designAt = (T) => T.steps.find((x) => x.kind === 'design') || null;
  function boardLayout(T, S, st) {
    const si = T.steps.indexOf(st); const at = S.si >= si ? R.step(S) : null;
    const dim = at && at.kind === 'design' ? (S.reveal ? S.stretched.dim : S.w.dim) : st.from;
    const c = CT(T.id); const p = R.resized(Object.values(c.plots)[0], dim); const sh = R.shapeOf(p);
    const [W, H] = R.BOARD; const scale = 0.75; const toB = (bx, by) => [(bx - W / 2) * scale, (by - H / 2) * scale];
    const left = R.BOARD_X0[p.shape] + Math.min(0, dim[2]); const top = H - p.h;
    const it = { id: 'p1', p, sh, scale, board: { dim, toB }, toW: (mx, my) => toB(left + mx, top + my) };
    const half = { x: (W / 2) * scale, z: (H / 2) * scale };
    let edge = -half.x - 2.2; // verilen parseller sağdan sola dizilir, alt kenarları tahtayla bir
    const refs = Object.values(c.plots).slice(1).map((q) => {
      // verilen parsel tahtayla AYNI kare boyuyla çizilir (eşit alanlar eşit görünsün); çok geniş olan tahtanın arkasına alınır
      const rs = R.shapeOf(q); const k = scale; const above = rs.bw * k > 10;
      const x = above ? -(rs.bw * k) / 2 : edge - rs.bw * k, y = above ? -half.z - 3.4 - rs.bh * k : half.z - rs.bh * k; if (!above) edge = x - 2.6;
      return { p: q, sh: rs, scale: k, x, y, toW: (mx, my) => [x + mx * k, y + my * k] };
    });
    it.board.back = refs.some((q) => q.y + q.sh.bh * q.scale < -half.z); // verilen parsel tahtanın arkasında
    return { id: `${T.id}:board`, kind: 'plots', items: [it], refs, left: refs.length ? Math.min(...refs.map((q) => q.x)) - 2 : -half.x, far: refs.length ? Math.min(...refs.map((q) => q.y)) - 1.6 : -half.z, scale, half, context: c.context, transfer: c.context !== 'kasaba', board: true };
  }
  // Verilen parsel: kendi ölçüleriyle, kendi ızgarasıyla; çizilen taslakla karışmaz
  function refItem(M, ref, k, label) {
    const { p, sh, toW } = ref; const u = p.unit; const poly = (pts) => pts.map(([x, y]) => toW(x, y));
    M.regions.push({ poly: poly(sh.poly), holes: sh.hole ? [poly(sh.hole)] : [], state: 'frame', lift: 0, key: `ref${k}:base`, drop: false });
    if (sh.hole) M.regions.push({ poly: poly(sh.hole), holes: [], state: 'water', lift: 0, key: `ref${k}:water`, drop: false, water: true });
    if (sh.notch) { const [a, b, c2, d] = sh.notch; M.regions.push({ poly: poly([[a, b], [c2, b], [c2, d], [a, d]]), holes: [], state: 'road', lift: 0.02, key: `ref${k}:notch`, drop: false }); }
    M.grid = (M.grid || []).concat(gridLines(sh).map(([a, b]) => [...toW(...a), ...toW(...b)]));
    sh.poly.forEach((q, i) => M.tapes.push({ a: toW(...q), b: toW(...sh.poly[(i + 1) % sh.poly.length]), state: 'idle', action: null }));
    const at = (mx, my, dx = 0, dz = 0) => { const q = toW(mx, my); return [q[0] + dx, q[1] + dz, 0.3]; };
    label(t('ui.refPlot'), at(sh.bw / 2, 0, 0, sh.notch ? -1.7 : -0.9), 'unit');
    if (p.shape === 'para' || p.shape === 'tri') {
      const foot = p.shape === 'tri' ? sh.apex : sh.o; M.stakes.push({ from: toW(foot, 0), to: toW(foot, p.h), state: 'height' });
      label(t('ui.boardB', { b: p.b, u }), at((p.shape === 'tri' ? 0 : 0) + p.b / 2, p.h, 0, 0.7));
      if (foot < 0 || foot > p.b) M.tapes.push({ a: toW(foot, p.h), b: toW(foot < 0 ? 0 : p.b, p.h), state: 'idle', action: null }); // dışarıya düşen dikme: tabanın uzantısı
      label(t('ui.boardH', { h: p.h, u }), at(foot, p.h / 2), 'h'); // kesikli dik yüksekliğin ÜSTÜNDE: eğik kenarla karışmaz
      return;
    }
    label(`${p.w} ${u}`, at(sh.bw / 2, sh.bh, 0, 0.7)); label(`${p.h} ${u}`, at(0, sh.bh / 2, -0.8, 0));
    if (sh.notch) { const [a, b, c2, d] = sh.notch; label(`${p.nw} ${u}`, at((a + c2) / 2, b, 0, -0.6), 'in'); label(`${p.nh} ${u}`, at(c2, (b + d) / 2, 0.75, 0), 'in'); }
    if (sh.hole) { const [[hx, hy], [hx2], , [, hy2]] = sh.hole; label(`${p.nw} ${u}`, at((hx + hx2) / 2, hy2, 0, 0.4), 'in'); label(`${p.nh} ${u}`, at(hx, (hy + hy2) / 2, -0.55, 0), 'in'); }
  }
  function layoutFor(T, rot = false, hid = null) {
    if (designAt(T)) return boardLayout(T, K.S, designAt(T));
    const ck = `${T.id}${rot ? ':rot' : ''}${hid ? `:${hid}` : ''}`;
    if (layoutCache.has(ck)) return layoutCache.get(ck);
    const c = CT(T.id);
    // döndürülmüş parsel: kenarlar yer değiştirir (öğrencinin ⟳ eylemi dünyada gerçekten çevirir)
    const ent = Object.entries(c.plots || {}).map(([id, p]) => [id, rot && p.shape === 'rect' ? { ...p, w: p.h, h: p.w } : hid && p[hid] ? { ...p, [hid]: hid[0] === 'n' ? 2 : 3 } : p]);
    const karo = T.steps.find((s) => s.karo);
    const ladder = T.steps.find((s) => s.from && s.to) || (T.steps.some((s) => s.act === 'ladder') ? { from: 'm²', to: 'dm²' } : null);
    const stretch = T.steps.find((x) => x.kind === 'stretch'); // uzatılacak parsel: en büyük hâline yer ayrılır
    const room = (p) => { if (!stretch) return shapeOf(p); const [a, b] = [0, 1].map((k) => Math.max(stretch.from[k], stretch.to[k]) + 1); return { ...shapeOf(p), bw: a, bh: b }; };
    // karşılaştırma görevinde çizim taslağı yalnız çizim adımında (tahtada) görünür
    let items = ent.map(([id, p]) => ({ id, p, sh: room(p) }));
    let kind = items.length ? 'plots' : karo ? 'karo' : ladder ? 'ladder' : T.steps.some((s) => s.kind === 'verdict') ? 'tower' : T.steps.some((s) => s.kind === 'sort') ? 'atlas' : 'desk';
    if (!items.length && karo) items = Array.from({ length: Math.min(4, karo.count) }, (_, k) => ({ id: `f${k}`, p: { shape: 'rect', w: karo.rows, h: karo.rows, unit: karo.small, frame: true, big: karo.big }, sh: shapeOf({ shape: 'rect', w: karo.rows, h: karo.rows }) }));
    const gap = 3; let x = 0; let maxH = 0;
    for (const it of items) { it.ox = x; x += it.sh.bw + gap * Math.max(1, it.sh.bw / 12); maxH = Math.max(maxH, it.sh.bh); }
    const totalW = Math.max(1, x - gap * Math.max(1, (items.at(-1)?.sh.bw || 12) / 12));
    const ext = Math.max(totalW, maxH * 1.25, 1);
    const scale = items.length ? Math.min(1.1, 12 / ext) : 1;
    for (const it of items) { it.scale = scale; it.oy = (maxH - it.sh.bh) / 2; it.toW = (mx, my) => [(it.ox + mx - totalW / 2) * scale, (it.oy + my - maxH / 2) * scale]; }
    const half = items.length ? { x: (totalW / 2) * scale, z: (maxH / 2) * scale } : kind === 'ladder' ? { x: 5.6, z: 1.6 } : { x: 3, z: 2.2 };
    const L = { id: ck, kind, items, scale, half, ladder, karo, context: c.context, transfer: c.context !== 'kasaba' };
    layoutCache.set(ck, L);
    return L;
  }

  // ------------------------------------------------------------ dünya modeli
  const COL = { soil: '#d9b27c', grass: '#4fae45', a: '#f2cf6a', b: '#8fcbea', hot: '#ffd84d', warn: '#e4685a', spill: '#7fcf4a', water: '#3e9ad6', road: '#6b6f78', frame: '#f4ead2', ghost: '#9fd36a', carpet: '#c4615a', parquet: '#c99a5e', tiles: '#e8e1d2', court: '#d9854a', pitch: '#4a9a3c', asphalt: '#6b7180', key: '#b4533a', glass: '#bfe6f2', panel: '#e7d3a8' };
  // Metinde yazmayan ölçü (ters problem): öğrenci bulana kadar dünyada "?" görünür; çizim yazılan/sürüklenen uzunluğu izler
  function hiddenDim(T, S, p, c) {
    const rs = T.steps.findIndex((x) => x.kind === 'number' && x.act === 'resize'); const until = rs >= 0 ? rs + 1 : T.steps.findIndex((x) => x.kind === 'number' && x.act === 'order'); // kenar aranıyorsa, bulunana kadar gizli
    if (S.reveal || (until >= 0 && S.si >= until)) return null;
    if (!T.steps.some((x) => x.act === 'resize' && x.kind === 'number') && !/diğer kenar|öbür kenar|eksik kenar/i.test(c.question)) return null;
    return ['w', 'h', 'nw', 'nh', 'b'].find((k) => p[k] != null && !new RegExp(`(^|[^0-9])${p[k]}([^0-9]|$)`).test(c.question)) || null;
  }
  // Biten parselin süsü: görevin anlattığı yerin teması (rules.js THEMES, içerikteki `theme` alanı)
  const themeSet = (c) => R.THEMES[R.themeOf(c)];
  const PANES = new Set(['glass', 'panel']);
  const faceIn = (md, x, w) => (md === 'hoop' || md === 'goal' ? (x > w / 2 ? Math.PI + 0.6 : -0.6) : 0); // pota ve kale kısa kenardan içeri, biraz kameraya bakar
  // Bitmiş spor sahası, stadyum ve otopark parseline beyaz çizgiler (yalnız açılışta; ölçü ızgarası yerinde kalır)
  // Basketbol sahası: kenar ve orta çizgi, orta daire, iki yanda boyalı alan, serbest atış yayı, üçlük yayı ve kısa kenarların dışında iki pota
  function basketCourt(M, it, sh, seg, frame) {
    const w = sh.bw, h = sh.bh, m = Math.min(w, h) * 0.04, mid = h / 2;
    const arc = (cx, cy, rx, ry, a0, a1, n = 18) => { for (let k = 0; k < n; k++) { const a = a0 + ((a1 - a0) * k) / n, b = a0 + ((a1 - a0) * (k + 1)) / n; seg([cx + rx * Math.cos(a), cy + ry * Math.sin(a)], [cx + rx * Math.cos(b), cy + ry * Math.sin(b)]); } };
    frame(m, m, w - m, h - m); seg([w / 2, m], [w / 2, h - m]); arc(w / 2, mid, w * 0.09, h * 0.15, 0, 2 * Math.PI, 24);
    const keyL = w * 0.2, keyH = h * 0.34, hoopX = m + w * 0.06, r3x = w * 0.27, r3y = Math.min(h * 0.42, mid - m - 0.2);
    for (const side of [0, 1]) {
      const X = (x) => (side ? w - x : x);
      const key = [[m, mid - keyH / 2], [keyL, mid - keyH / 2], [keyL, mid + keyH / 2], [m, mid + keyH / 2]].map(([x, y]) => [X(x), y]);
      M.regions.push({ poly: (side ? [...key].reverse() : key).map((q) => it.toW(...q)), holes: [], state: 'key', lift: 0.03, key: `${it.id}:key${side}` });
      frame(Math.min(X(m), X(keyL)), mid - keyH / 2, Math.max(X(m), X(keyL)), mid + keyH / 2);
      arc(X(keyL), mid, (side ? -1 : 1) * keyH * 0.5, keyH * 0.5, -Math.PI / 2, Math.PI / 2, 14);
      seg([X(m), mid - r3y], [X(hoopX), mid - r3y]); seg([X(m), mid + r3y], [X(hoopX), mid + r3y]);
      arc(X(hoopX), mid, (side ? -1 : 1) * r3x, r3y, -Math.PI / 2, Math.PI / 2);
      M.props.push({ key: `court:${it.id}:hoop${side}`, model: 'hoop', pos: it.toW(X(-0.35), mid), rot: side ? Math.PI : 0, s: Math.max(0.75, Math.min(1.3, it.scale * h * 0.2)), state: 'idle', text: null });
    }
  }
  // Cam panel ve pano: zemin değil, çerçeveli bir levha; camda ışık yansıması
  function paneFrame(M, it, sh) {
    const pts = sh.poly.map(([x, y]) => it.toW(x, y)); const kind = M.surface;
    pts.forEach((a, k) => (M.frame ||= []).push([...a, ...pts[(k + 1) % pts.length], kind]));
    if (kind !== 'glass') return;
    for (const [a, b] of [[[0.38, 0.72], [0.52, 0.42]], [[0.47, 0.75], [0.55, 0.57]]]) (M.paint ||= []).push([...it.toW(a[0] * sh.bw, a[1] * sh.bh), ...it.toW(b[0] * sh.bw, b[1] * sh.bh)]);
  }
  function fieldLines(M, it, sh, surface) {
    const w = sh.bw, h = sh.bh, out = M.paint || []; const seg = (a, b) => out.push([...it.toW(...a), ...it.toW(...b)]);
    const frame = (x0, y0, x1, y1) => { seg([x0, y0], [x1, y0]); seg([x1, y0], [x1, y1]); seg([x1, y1], [x0, y1]); seg([x0, y1], [x0, y0]); };
    if (surface === 'court') { basketCourt(M, it, sh, seg, frame); return void (M.paint = out); }
    if (surface === 'asphalt') { const n = Math.max(2, Math.floor(w / Math.max(2, w / 8))); for (let k = 0; k <= n; k++) for (const [a, b] of [[0.15, h * 0.34], [h * 0.66, h - 0.15]]) seg([0.15 + (k * (w - 0.3)) / n, a], [0.15 + (k * (w - 0.3)) / n, b]); return void (M.paint = out); }
    const m = Math.min(w, h) * 0.05, rad = Math.min(w, h) * 0.16, box = surface === 'court' ? [w * 0.2, h * 0.34] : [w * 0.15, h * 0.56];
    frame(m, m, w - m, h - m); seg([w / 2, m], [w / 2, h - m]);
    for (let k = 0; k < 20; k++) { const a = (k * Math.PI) / 10, b = ((k + 1) * Math.PI) / 10; seg([w / 2 + rad * Math.cos(a), h / 2 + rad * Math.sin(a)], [w / 2 + rad * Math.cos(b), h / 2 + rad * Math.sin(b)]); }
    frame(m, (h - box[1]) / 2, m + box[0], (h + box[1]) / 2); frame(w - m - box[0], (h - box[1]) / 2, w - m, (h + box[1]) / 2);
    M.paint = out;
  }
  function decorate(M, it, sh, c) {
    const set = themeSet(c); const pts = [];
    const step = Math.max(1.5, Math.sqrt((sh.bw * sh.bh) / 14));
    for (let y = step * 0.6; y < sh.bh - 0.3; y += step) for (let x = step * 0.6; x < sh.bw - 0.3; x += step) {
      const ok = [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([a, b]) => inside(sh.poly, x + a, y + b) && !(sh.hole && inside(sh.hole, x + a, y + b)));
      if (ok) pts.push([x, y]);
    }
    const n = Math.min(7, pts.length);
    for (let k = 0; k < n; k++) { const [x, y] = pts[Math.floor((k + 0.5) * (pts.length / n))]; M.props.push({ key: `deco:${it.id}:${k}`, model: set[k % set.length], rot: faceIn(set[k % set.length], x, sh.bw), pos: it.toW(x, y), s: Math.max(0.55, Math.min(1, it.scale * step * 0.5)), state: 'idle', text: null, rise: 150 + k * 170 }); }
  }
  // Biten parselde kısa bir yaşam sahnesi: parsel ne işe yarıyorsa o olur (maç, büyüyen fide, açılan tezgâh…). Bekletmez; hareket azaltmada durağan durur.
  const kids = (...rows) => rows.map(([model, a, b, ay, by, more]) => ({ model, a: [a, ay], b: [b, by ?? ay], anim: 'pace', ...more }));
  const sprouts = (y, model = 'sprout') => [0.2, 0.35, 0.5, 0.65, 0.8].map((x, k) => ({ model, a: [x, y], anim: 'grow', delay: k * 350 }));
  const walkers = kids(['kid-red', 0.18, 0.42, 0.3], ['kid-blue', 0.82, 0.6, 0.55]);
  const match = (ball, anim) => [...kids(['kid-red', 0.22, 0.4, 0.35, 0.62], ['kid-blue', 0.78, 0.6, 0.62, 0.35]), { model: ball, a: [0.42, 0.5], b: [0.58, 0.45], anim, s: 0.6 }];
  // parselin dışında, yanında duranlar (side: -1 sol, 1 sağ): cam, pano ve yükün üstüne basılmaz
  const beside = (model, side, y, by, more) => ({ model, side, a: [0, y], b: by == null ? null : [0, by], anim: by == null ? 'none' : 'pace', ...more });
  const jumpers = (a = 'kid-red', b = 'kid-blue') => [{ model: a, a: [0.25, 0.35], anim: 'hop' }, { model: b, a: [0.7, 0.55], anim: 'hop', delay: 300 }];
  const LIFE = {
    court: match('ball', 'bounce'), stadium: match('football', 'pace'), gym: [...jumpers(), ...kids(['kid-green', 0.4, 0.6, 0.8])],
    playground: [...jumpers('kid-green', 'kid-red'), ...kids(['kid-blue', 0.3, 0.7, 0.8])], park: walkers, square: walkers, culture: walkers, exhibit: [beside('kid-red', -1, 0.15, 0.45), beside('kid-blue', -1, 0.7, 0.95)], classroom: walkers, home: walkers,
    garden: [...sprouts(0.42), ...kids(['kid-green', 0.2, 0.8, 0.7])], farm: [...sprouts(0.42), ...kids(['kid-red', 0.8, 0.2, 0.7])],
    build: [...sprouts(0.4, 'bricks'), ...kids(['kid-red', 0.2, 0.8, 0.7])],
    glasshouse: [...[[1.65, 0.3], [1.85, 0.55], [2.05, 0.8]].map((a, k) => ({ model: 'sprout', a, anim: 'grow', delay: k * 400, s: 1.3 })), beside('kid-green', -1, 0.35, 0.9), ...[[0.42, 0.5], [0.58, 0.64]].map((a, k) => ({ model: 'sparkle', a, anim: 'hop', delay: k * 500, s: 0.6 }))],
    parking: [{ model: 'car', a: [0.3, 0.3], from: [-0.3, 0.3], anim: 'drive' }, { model: 'van', a: [0.66, 0.7], from: [1.3, 0.7], anim: 'drive', delay: 600 }, ...kids(['kid-blue', 0.3, 0.6, 0.55])],
    market: [{ model: 'stall', a: [0.5, 0.25], anim: 'grow', s: 1.3 }, ...kids(['kid-red', 0.1, 0.4, 0.45], ['kid-blue', 0.9, 0.62, 0.5])],
    cafe: [{ model: 'stall', a: [0.5, 0.25], anim: 'grow', s: 1.3 }, ...kids(['kid-green', 0.1, 0.4, 0.5], ['kid-red', 0.9, 0.62, 0.55])],
    pool: [...kids(['duck', 0.3, 0.7, 0.45], ['duck', 0.65, 0.35, 0.62]), { model: 'kid-blue', a: [0.12, 0.5], anim: 'hop' }],
    harbour: [beside('kid-red', -1, 0.15, 0.55), beside('crate', -1, 0.95), beside('kid-blue', 1, 0.45, 0.9)],
    festival: [{ model: 'balloons', a: [0.2, 0.3], anim: 'rise' }, { model: 'balloons', a: [0.8, 0.3], anim: 'rise', delay: 500 }, ...jumpers()],
    camp: [{ model: 'campfire', a: [0.5, 0.45], anim: 'flicker' }, { model: 'kid-red', a: [0.3, 0.5], anim: 'hop' }, ...kids(['kid-green', 0.85, 0.65, 0.6])],
  };
  function lifeScene(M, it, sh, c) {
    const tri = it.p.shape === 'tri'; // üçgende sahne tabana yakın ve ortada kalır
    const off = (side, fy) => it.toW(side < 0 ? -1.1 / it.scale : sh.bw + 1.1 / it.scale, fy * sh.bh);
    const SHIRTS = ['kid-red', 'kid-blue', 'kid-green']; const turn = K.S.served || 0; // gezenlerin giysi rengi görevden göreve değişir
    const at = ([fx, fy], dz = 0) => { const q = it.toW((tri ? 0.5 + (fx - 0.5) * 0.55 : fx) * sh.bw, (tri ? 0.45 + fy * 0.5 : fy) * sh.bh); return [q[0], q[1] + dz]; };
    const k = Math.max(0.6, Math.min(1.05, it.scale * Math.min(sh.bw / 1.5, sh.bh) * 0.17));
    (LIFE[R.themeOf(c)] || walkers).forEach((q, i) => {
      const kid = SHIRTS.indexOf(q.model); const model = kid < 0 ? q.model : SHIRTS[(kid + turn) % 3]; const P = (c2, dz) => (q.side ? off(q.side, c2[1]) : at(c2, dz));
      M.props.push({ key: `life:${it.id}:${i}:${model}`, model, pos: P(q.a, q.dz), off: !!q.side, y: 0.22, s: (q.s || 1) * k, state: 'idle', text: null, life: { anim: q.anim, to: q.b ? P(q.b) : null, from: q.from ? at(q.from) : null, delay: q.delay || 0 } });
    });
  }
  // Öğrencinin süsleri: açılan parselde boş noktaya dokunup seçtiği süsü koyar; süs o binanın kasabadaki bahçesinde de durur
  function playerDeco(M, it, p, c, S, btn) {
    const set = themeSet(c); const D = S.deco; const bw = R.shapeOf(p).bw;
    // gezen figürlerin yolunun üstüne ve hemen arkasına ＋ düğmesi konmaz (düğme figürü örtmesin); en az üç nokta kalır
    const paths = M.props.filter((q) => q.key.startsWith('life:')).map((q) => [q.pos, q.life?.to || q.pos]);
    const crowd = ([x, z]) => Math.min(9, ...paths.map(([a, b]) => Math.min(...[0, 0.25, 0.5, 0.75, 1].map((u) => { const dx = x - (a[0] + (b[0] - a[0]) * u), dz = z - (a[1] + (b[1] - a[1]) * u); return Math.hypot(dx / 1.1, dz / (dz < 0 ? 2 : 0.9)); }))));
    const spots = R.decoSpots(p).slice(0, D.n).map(([x, y], k) => ({ k, x, pos: it.toW(x, y) }));
    const keep = new Set([...spots].sort((a, b) => crowd(b.pos) - crowd(a.pos)).filter((q, i) => i < 3 || crowd(q.pos) >= 1).map((q) => q.k));
    // tahtadaki ve ekranda küçük kalan parselde düğmeler parselin altında bir sıradır; konan süs yine parselin içine gider
    const sh0 = R.shapeOf(p); const row = !!it.board || Math.min(sh0.bw, sh0.bh) * it.scale < 4.5; if (row) M.spotRow = true;
    const rowAt = (k) => { const [x, z] = it.toW(sh0.bw / 2, sh0.bh); const cx = it.board ? 0 : x; return [cx + (k - (Math.min(6, spots.length) - 1) / 2) * 2.1, z + 1.9]; }; // en çok altı düğme: birbirine ve parsele binmez
    spots.forEach(({ k, x, pos }) => {
      const md = D.at[k]; const kind = md == null ? null : md; if (row ? k >= 6 : kind == null && !keep.has(k)) return;
      if (kind != null) M.props.push({ key: `mine:${it.id}:${k}:${md}`, model: md, rot: faceIn(md, x, bw), pos, s: md === 'light-square' ? 0.85 : 0.95, state: 'idle', text: null, rise: 1 });
      const at = row ? rowAt(k) : pos;
      btn(`spot-${k}`, kind == null ? '＋' : row || !on3d() ? '✿' : '', [at[0], 0.3, at[1]], `spot-btn${kind == null ? '' : row ? ' on low' : ' on'}`, { aria: t(kind == null ? 'ui.spot' : 'ui.spotOn', { k: k + 1, x: kind == null ? '' : t(`deco.${kind}`) }) });
    });
  }
  let townView = false; let townZoom = false; // "Kasabam" düğmesi: yalnız görünüm
  // Final: öğrencinin kasabası canlı görünür; kısa bir gezi ve süslemeye devam
  const fin = { i: -1, timer: 0, seen: false, deco: false, kind: 0, armed: false, at: 0, home: null };
  const stopTour = () => { clearTimeout(fin.timer); fin.i = -1; };
  function tourStops(S) { // yakın arsalar bir durak; açılan rıhtım ve meydan da geziye girer
    const groups = new Map();
    for (const b of S.town) { const k = `${Math.floor(b.lot / 12)}:${Math.floor((b.lot % 6) / 3)}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); }
    return [...groups.values()].map((q) => { const p = q.map((b) => lotPos(b.lot)); return { homes: q, at: [p.reduce((a, c) => a + c[0], 0) / p.length, p.reduce((a, c) => a + c[1], 0) / p.length] }; });
  }
  function tourStep() {
    const n = tourStops(K.S).length; fin.i += 1; if (fin.i >= n) fin.i = -1; render();
    clearTimeout(fin.timer); if (fin.i >= 0) fin.timer = setTimeout(tourStep, 3200);
  }
  function startTour() { fin.deco = false; fin.i = -1; tourStep(); }
  // Alet kemeri seçili evin temasını gösterir; başka temalı bir eve dokunmak önce o evi seçer
  const homeAt = (lot) => K.S.town.find((q) => q.lot === lot);
  function finHome() { const stops = tourStops(K.S); const near = stops[fin.at % stops.length]; const homes = (near && near.homes) || []; return homes.find((q) => q.lot === fin.home) || homes[0] || null; }
  const finSet = () => { const b = finHome(); return R.THEMES[b ? R.homeTheme(b.levelId) : 'park']; };
  function decorateLot(lot) {
    const b = homeAt(lot); const cur = finHome();
    if (fin.kind !== 5 && b && cur && R.homeTheme(b.levelId) !== R.homeTheme(cur.levelId)) { fin.home = lot; fin.kind = 0; sfx.tick(); render(); return; }
    fin.home = lot;
    const snap = K.api.snapshot(); if (!R.decorateHome(snap, lot, fin.kind === 5 ? null : finSet()[fin.kind])) return;
    K.api.restore(snap); snd('place-thud', () => tone(300, 0.1, 'triangle', 0.1)); save();
  }
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // Sınır ipinin iki ucu (şekil koordinatı): dik, yatay, eğik kenara paralel ya da tepeden tabana
  function splitLine(p, sh, line, at) {
    if (line === 'h') return [[0, p.h - at], [sh.bw, p.h - at]];
    if (line === 'slant') return [[at, p.h], [at + sh.o, 0]];
    if (line === 'apex') return [[sh.apex, 0], [at, p.h]];
    return [[at, 0], [at, sh.bh]];
  }
  function worldModel(S) {
    const lv = R.level(S);
    const M = { exam: lv.part === 'exam', section: SECTION(lv), regions: [], tapes: [], fences: [], stakes: [], props: [], labels: [], buttons: [], handles: [], built: S.built.length, cheer: S.okSteps || 0, counting: false, tapRow: null, key: '' };
    if (S.placing || S.parade || townView || S.done) { M.exam = false; return townModel(S, M); }
    if (M.exam) return M;
    const T = R.task(S); const st = R.step(S); const c = CT(T.id); const open = S.reveal;
    // bilinmeyen kenar henüz aranmıyorsa parsel yer tutucu boyda çizilir (gerçek uzunluk çerçeveden de okunmaz)
    const pp = Object.values(c.plots || {}); const ask = pp.length === 1 && pp[0].shape === 'rect' && !(st.kind === 'number' && st.act === 'resize') ? hiddenDim(T, S, pp[0], c) : null;
    const L = layoutFor(T, (st.rotate && S.w.rot) || T.steps.slice(0, S.si).some((x) => x.rotate), ask);
    M.key = `${T.id}:${st.id}`; M.layout = L.id; M.transfer = L.transfer; M.surface = R.surfaceOf(c);
    const before = open ? T.steps : T.steps.slice(0, S.si);
    const e = open ? null : S.lastError?.code || null;
    const legalIds = new Set(K.api.legalActions().map((a) => a.id));
    const W = (it, mx, my) => it.toW(mx, my);
    const P = (it, pts) => pts.map(([x, y]) => W(it, x, y));
    const rc = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const reg = (it, pts, state, o = {}) => M.regions.push({ poly: P(it, pts), holes: o.holes ? o.holes.map((h) => P(it, h)) : [], state, lift: o.lift || 0, key: o.key || `${it.id}:${state}`, drop: !!o.drop, water: state === 'water' });
    const label = (text, xzy, cls = '') => M.labels.push({ text, pos: [xzy[0], xzy[2], xzy[1]], cls }); // W() → [x,z]; + y
    const label3 = (text, pos, cls = '', more = {}) => M.labels.push({ text, pos, cls, ...more }); // [x,y,z]
    const btn = (action, text, pos, cls, extra = {}) => { if (legalIds.has(action)) M.buttons.push({ action, text, pos, cls, ...extra }); };
    // Sürüklenen tutamaç: track = 1 birimlik duraklar; ok düğmeleri aynı işi dokunarak yapar
    const handle = (h) => { M.handles.push(h); const i = M.handles.length - 1; if (h.text) M.grips = (M.grips || []).concat([{ i, pos: h.pos, text: h.text, aria: h.aria }]); if (h.arrows) { btn(h.less, h.arrows[0], h.pos, 'nudge', { h: i, side: -1, aria: t('ui.less') }); btn(h.more, h.arrows[1], h.pos, 'nudge', { h: i, side: 1, aria: t('ui.more') }); } return i; };
    const seek = !open && T.steps.some((s) => s.kind === 'number' && s.act === 'resize') && !before.some((s) => s.kind === 'number' && s.act === 'resize'); // kenar aranırken parsel henüz döşenmez
    const filled = open || !seek && before.some((s) => s.kind === 'number' && s.act !== 'ladder' && s.act !== 'resize' && !s.karo) || !seek && before.some((s) => s.kind === 'tile');
    const sheared = before.some((s) => s.kind === 'shear'); const twinned = before.some((s) => s.kind === 'twin');
    const cuts = S.cutMade && S.cutMade.tid === T.id ? S.cutMade.cuts : null;
    const toks = !open && st.kind === 'expr' ? new Map(R.exprTokens(S, st, c.plots).map((q) => [q.id, q])) : null;
    // çoklu seçimde zemini kaplayan ölçüler parselin kenarında, ötekiler kendi nesnesinin yanında durur
    const edgeTag = {}; const looseTags = [];
    if (!open && st.kind === 'multi' && L.items.length === 1 && L.items[0].p.shape === 'rect' && !st.claim) {
      const p = L.items[0].p;
      for (const o of st.options) { const v = Number((o.text.match(/\d+/) || [])[0]); const k = /çit|ağaç|tente|tezg|kaydırak|tavan|pencere|fıskiye|boy|sayı/i.test(o.text) ? null : v === p.w && !edgeTag.w ? 'w' : v === p.h && !edgeTag.h ? 'h' : null; if (k) edgeTag[k] = o; else looseTags.push(o); }
    }

    // -------- merkez: parseller / karo çerçeveleri
    for (const it of L.items) {
      if (it.board) { boardItem(M, it, S, T, st, c, { reg, label, handle, btn, e, open }); L.refs.forEach((ref, k) => refItem(M, ref, k, label)); continue; }
      const p0 = ask ? pp[0] : it.p; const u = p0.unit; const hid = p0.frame ? null : hiddenDim(T, S, p0, c);
      const typed = hid && !open && st.kind === 'number' && st.act === 'resize' ? Math.min(Number(S.w.value) || 0, hid === 'nh' ? p0.h - 1 : hid === 'nw' ? p0.w - 1 : 40) : 0;
      let p = hid ? { ...p0, [hid]: typed || (hid[0] === 'n' ? 2 : 3) } : p0;
      const sizing = false;
      const dim = !open && st.kind === 'stretch' ? S.w.dim : null;
      if (!dim) p = it === L.items[0] ? R.shownPlot(S, T, p) : p; else p = R.resized(p, dim);
      const sh = shapeOf(p); it.vp = p; it.vsh = sh;
      const holes = sh.hole ? [sh.hole] : [];
      const val = (k) => (k === hid ? (typed ? `${typed} ${u}` : `? ${u}`) : `${p[k]} ${u}`);
      // ölçü etiketi; işlem kurarken aynı etiket dokunulur parçadır
      const dimAt = (id, text, x, y, cls = '') => {
        const q = W(it, x, y);
        if (toks) { if (toks.has(id)) btn(`tok-${id}`, text, [q[0], 0.25, q[1]], `tok-btn ${cls}`, { aria: t('ui.tok', { x: text }) }); else if (!st.pieces) label(text, [...q, 0.2], cls); return; }
        const tag = edgeTag[id];
        if (tag) { btn(`tog-${tag.id}`, tag.text, [q[0], 0.25, q[1]], `tok-btn${S.w.sel.includes(tag.id) ? ' on' : ''}`); return; }
        label(text, [...q, 0.2], id === hid ? 'order' : cls);
      };
      const cutShape = !open && ((st.kind === 'shear' && S.w.cutDone) || sheared) && p.shape === 'para';
      if (!cutShape) reg(it, sh.poly, p.frame ? 'frame' : hid && !typed ? 'ghost' : 'soil', { holes, key: `${it.id}:base` });
      if (sh.hole) reg(it, sh.hole, 'water', { key: `${it.id}:water` });
      // çentik = parselden alınmış yol parçası: asfalt olarak görünür (metindeki "yol olmuş" dünyada da var)
      if (sh.notch && !p.frame) reg(it, rc(sh.notch), 'road', { key: `${it.id}:notch` });
      const bufe = !p.frame && sh.hole && c.question.match(/(\d+) m × (\d+) m büfe/); if (bufe) { const [bw, bh] = [Number(bufe[1]), Number(bufe[2])]; const x0 = p.w - 1 - bw; reg(it, rc([x0, 2, x0 + bw, 2 + bh]), 'frame', { lift: 0.12, key: `${it.id}:bufe` }); label(`büfe ${bw} × ${bh} m`, [...W(it, x0 + bw / 2, 2 + bh / 2), 0.4], 'in'); }
      if (!cutShape) M.grid = (M.grid || []).concat(gridLines(sh).map(([a, b]) => [...W(it, ...a), ...W(it, ...b)]));
      // ölçüler
      if (open) { /* açılışta ölçü kalabalığı yok; alan etiketi yeter */ }
      else if (p.frame) { label(`1 ${p.big}`, [...W(it, sh.bw / 2, sh.bh + 0.9), 0.2]); if (L.items.length === 1 || it === L.items[L.items.length - 1]) label(`1 ${p.big}`, [...W(it, -0.9, sh.bh / 2), 0.2]); if (it === L.items[0]) label(t('ui.smallTile', { u: `1 ${u}` }), [...W(it, sh.bw / 2, sh.bh + 3.2), 0.2], 'in'); } // bir kez, altta: “sıra diz” düğmesi ve “1 m” yazılarıyla çakışmaz
      else if (p.shape === 'para') {
        dimAt('b', val('b'), (sheared ? sh.o : 0) + p.b / 2, p.h + 0.7);
        if (!sheared && !S.w.cutDone) dimAt('s', val('s'), sh.o / 2 - 0.7, p.h * 0.42, 'slant'); else if (toks) dimAt('s', val('s'), sh.o + p.b + 1.5, p.h * 0.2, 'slant');
        if (st.kind !== 'foot' && st.kind !== 'shear') M.stakes.push({ from: W(it, sh.o, 0), to: W(it, sh.o, p.h), state: 'height' });
        const outer = st.kind === 'foot' || st.kind === 'shear';
        if (outer) for (const [a, b] of [[[sh.o + p.b + 0.9, 0], [sh.o + p.b + 0.9, p.h]], [[sh.o + p.b, 0], [sh.o + p.b + 1.3, 0]], [[p.b, p.h], [sh.o + p.b + 1.3, p.h]]]) M.stakes.push({ from: W(it, ...a), to: W(it, ...b), state: 'height' });
        dimAt('h', val('h'), outer ? sh.o + p.b + 1.9 : sh.o + 0.8, p.h / 2, 'h');
      } else if (p.shape === 'tri') {
        dimAt('b', val('b'), hid || st.kind === 'stretch' || sizing ? p.b * 0.86 : p.b / 2, p.h + 0.7);
        if (st.kind !== 'foot') { M.stakes.push({ from: W(it, sh.apex, 0), to: W(it, sh.apex, p.h), state: 'height' }); dimAt('h', val('h'), sh.apex + 0.7, p.h * 0.6, 'h'); } else label(t('ui.heightIs', { h: p.h, u }), [...W(it, sh.apex, -0.8), 0.3], 'h');
        if (Array.isArray(p.s)) { dimAt('s0', `${p.s[0]} ${u}`, sh.apex / 2 - 0.9, p.h * 0.4, 'slant'); dimAt('s1', `${p.s[1]} ${u}`, (sh.apex + p.b) / 2 + 1.0, p.h * 0.4, 'slant'); }
      } else if (toks && st.pieces) {
        R.cutPieces(p, cuts || [{ dir: 'h', at: p.nh }]).forEach((q, k) => { const cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2;
          reg(it, rc(q), k % 2 ? 'b' : 'a', { lift: 0.02, key: `${it.id}:piece${k}` });
          dimAt(`p${k}w`, `${q[2] - q[0]} ${u}`, cx, q[3] >= p.h ? q[3] + 0.7 : q[1] - 0.6); dimAt(`p${k}h`, `${q[3] - q[1]} ${u}`, q[0] <= 0 ? -0.9 : q[2] >= p.w ? q[2] + 0.9 : q[2], cy, 'h'); });
      } else if (toks && st.goal === 'side') {
        dimAt('A', t('ui.areaTok', { a: R.plotArea(p0) }), sh.bw / 2, sh.bh / 2, 'big'); const k = st.known === 'h' ? 'h' : 'w';
        const q = k === 'w' ? [sh.bw / 2, sh.bh + 0.7] : [-0.9, sh.bh / 2]; dimAt('k', val(st.known), ...q); const qh = k === 'w' ? [-0.9, sh.bh / 2] : [sh.bw / 2, sh.bh + 0.7]; label(`? ${u}`, [...W(it, ...qh), 0.2], 'order');
      } else {
        dimAt('w', val('w'), sh.bw / 2, st.kind === 'stretch' || sizing ? -0.7 : sh.bh + 0.7); dimAt('h', val('h'), -0.9, sh.bh / 2);
        if (sh.notch) { const [a, b2, c2, d] = sh.notch; dimAt('nw', val('nw'), (a + c2) / 2, b2 - 0.6, 'in'); dimAt('nh', val('nh'), c2 >= p.w ? c2 + 0.9 : (a + c2) / 2, d / 2, 'in'); }
        if (sh.hole) { const [[hx, hy], [hx2], , [, hy2]] = sh.hole; dimAt('nw', val('nw'), (hx + hx2) / 2, hy2 + 0.45, 'in'); dimAt('nh', val('nh'), hx - 0.55, (hy + hy2) / 2, 'in'); }
        if (hid && !open) label(t('ui.areaKnown', { a: R.plotArea(p0) }), [...W(it, sh.bw / 2, sh.notch || sh.bh < 2 ? -1.6 : -1.0), 0.4], 'order');
      }
      // tamamlanmış adımların kalıcı etkisi
      if (twinned && !open && p.shape === 'tri') reg(it, [[sh.apex, 0], [p.b + sh.apex, 0], [p.b, p.h]], 'b', { lift: 0.02, key: `${it.id}:twin`, drop: true });
      if (sheared && !open && p.shape === 'para') { reg(it, [[sh.o, 0], [sh.o + p.b, 0], [p.b, p.h], [sh.o, p.h]], 'a', { lift: 0.03, key: `${it.id}:trap` }); reg(it, [[p.b, p.h], [sh.o + p.b, 0], [sh.o + p.b, p.h]], 'b', { lift: 0.03, key: `${it.id}:moved` }); }
      const sp = !open && S.splitMade && S.splitMade.tid === T.id && it === L.items[0] ? S.splitMade : null;
      if (sp) for (const [a2, b2] of clip(sh, ...splitLine(p, sh, sp.line, sp.at))) M.tapes.push({ a: W(it, ...a2), b: W(it, ...b2), state: 'on', action: null });
      if (cuts && !filled && !(toks && st.pieces)) R.cutPieces(p, cuts).forEach((q, k) => reg(it, rc(q), k % 2 ? 'b' : 'a', { lift: 0.02, key: `${it.id}:piece${k}` }));
      if (filled && !p.frame) reg(it, sh.poly, 'grass', { holes, lift: 0.05, key: `${it.id}:grass`, drop: true });
      if (dim && !open && st.kind === 'stretch') { // eski parselin sınırı: kaç kopyanın sığdığı görülür
        const f = T.steps.find((x) => x.kind === 'stretch').from; const line = (a, b) => M.tapes.push({ a: W(it, ...a), b: W(it, ...b), state: 'idle', action: null });
        if (p.shape === 'rect') { for (let x = f[0]; x < dim[0]; x += f[0]) line([x, 0], [x, dim[1]]); for (let y = f[1]; y < dim[1]; y += f[1]) line([0, y], [dim[0], y]); }
      }
      if (open && p.shape === 'rect' && ['court', 'pitch', 'asphalt'].includes(M.surface)) fieldLines(M, it, sh, M.surface);
      if (PANES.has(M.surface) && !p.frame) paneFrame(M, it, sh);
      if (open) { if (it === L.items[0]) lifeScene(M, it, sh, c); if (it === L.items[0] && S.deco && S.deco.n) playerDeco(M, it, p, c, S, btn); else decorate(M, it, sh, c); if (!T.steps.some((x) => x.karo)) label(`${R.plotArea(p)} ${u}²`, [...W(it, sh.bw * 0.1, sh.bh + 1.1), 0], 'order big'); }
    }
    const it0 = L.items[0]; const sh0 = it0 && it0.vsh, p0 = it0 && it0.vp;
    if (open) {
      if (!it0 && L.kind === 'ladder') ladderModel(M, L, { from: L.ladder.from, to: L.ladder.to, value: L.ladder.value }, '', null, true);
      if (!it0 && L.kind !== 'ladder') { M.tower = true; ['tree-small', 'light-square', 'flag', 'light-square', 'tree-small'].forEach((m, k) => M.props.push({ key: `deco:${k}`, model: m, pos: [-3.2 + k * 1.6, 0], s: m === 'flag' ? 1.8 : 1.3, state: 'idle', text: null, rise: 100 + k * 150 })); }
      M.party = `${T.id}:${S.served}`;
      btn('next-plot', t(S.ti + 1 < S.tasks[lv.id].length ? 'ui.nextPlot' : 'ui.nextTown'), [0, 0.3, L.half.z + 2.3], 'row-btn');
    }
    // -------- adım
    // nesneler parselin önünde bir sıra (kameraya yakın, kartlar okunur); 4'ten çoksa iki sıra
    // tek sıra: kartlar alt alta binmez (fitCards genişliği paylaştırır)
    const yard = (n, k) => { const sp = n > 3 ? 3.8 : 4.4; return [-((n - 1) * sp) / 2 + k * sp, L.half.z + 2.4]; };
    if (open) { /* açılış */ }
    else if (st.kind === 'tile') {
      M.tapRow = S.w.rows; M.counting = true;
      for (const it of L.items) for (let q = 0; q < S.w.rows; q++) reg(it, rc([0, q, it.sh.bw, q + 1]), 'grass', { lift: 0.05, key: `${it.id}:row${q}`, drop: true });
      if (it0) {
        const at = (k) => { const q = W(it0, sh0.bw / 2, k + 0.5); return [q[0], 0.3, q[1]]; };
        const track = []; for (let k = S.w.rows + 1; k <= st.rows; k++) track.push({ k, pos: at(k) }); track.push({ k: S.w.rows, pos: at(S.w.rows) });
        const i = handle({ cur: S.w.rows, more: 'lay-row', track, pos: at(S.w.rows) });
        btn('lay-row', t(`ui.lay.${st.karo ? 'tiles' : M.surface}`), at(S.w.rows), 'row-btn drag-handle', { dh: i, prompt: S.served ? '' : (S.w.rows === (st.pre || 0) ? 'lay-row' : 'lay') });
        if (S.w.rows) label(t('ui.counter', { r: S.w.rows, c: st.perRow, a: S.w.rows * st.perRow }), [...W(it0, sh0.bw / 2, -0.9), 0.4], 'order');
      }
    } else if (st.kind === 'expr') {
      const txt = R.exprText(S.w.ex, [...toks.values()]);
      label(`${txt || t('ui.exprEmpty')}`, [...W(it0, sh0.bw * (st.pieces && box.w / box.h >= 1.95 ? 1.05 : sh0.notch ? 0.34 : 0.5), sh0.notch ? -1.7 : -1.0), 0.5], `order big${e ? ' bad' : ''}`);
      [...toks.values()].filter((q) => q.name).forEach((q, k) => M.props.push({ key: `${T.id}:x${k}`, model: propFor(q.name), pos: [L.half.x + 2.6, -1.4 + k * 2.9], s: 1.1, state: 'idle', action: `tok-${q.id}`, text: `${q.name} ${q.v} m`, card: 'small', anim: 'none' }));
    } else if (st.kind === 'number' && st.rotate && !S.w.rot) {
      const q = W(it0, p0.w / 2, p0.h / 2); btn('rotate', t('ui.rotate'), [q[0], 0.4, q[1]], 'row-btn', { aria: t('ui.rotate') });
    } else if (st.kind === 'number' && st.end === 'send') {
      const u = st.to || (/karo/i.test(st.label) ? 'karo' : `${it0?.p.unit || 'm'}²`);
      st.sends.forEach((q, k) => M.props.push({ key: `${T.id}:${st.id}:send${k}`, model: ['truck', 'delivery', 'van'][k % 3], pos: yard(st.sends.length, k), s: 1.0, state: S.w.off.includes(k) ? 'bad' : 'idle', action: `send-${k}`, text: `${q.value} ${u}\n${t('ui.sendThis')}`, anim: 'drive' }));
    } else if (st.kind === 'number') {
      M.counting = !!it0 && st.act !== 'ladder';
      const v = S.w.value; const hid = it0 && !it0.p.frame ? hiddenDim(T, S, it0.p, c) : null;
      if (st.karo && it0) for (const it of L.items) reg(it, it.sh.poly, e === 'E_UNIT_LENGTH' ? 'soil' : 'tiles', { lift: 0.05, key: `${it.id}:full` });
      if (st.karo && e === 'E_UNIT_LENGTH' && it0) reg(it0, rc([0, 0, it0.sh.bw, 1]), 'warn', { lift: 0.06, key: 'e:row' });
      if (L.ladder && (st.act === 'ladder' || st.from)) ladderModel(M, L, st, v, e);
      else if (st.act === 'crate' && it0) crateModel(M, L, st, v, e, it0);
      else if (st.act === 'resize' && hid) { // kazık: bilinmeyen kenar sürüklenerek uzar
        const lim = hid === 'nh' ? it0.p.h - 1 : hid === 'nw' ? it0.p.w - 1 : 24; const cur = Number(v) || 0;
        const at = (k) => { const q = { h: () => [p0.shape === 'tri' ? sh0.apex : p0.w / 2, k || 3], w: () => [k || 3, p0.h / 2], b: () => [k || 3, p0.h], nh: () => [(sh0.notch[0] + sh0.notch[2]) / 2, k || 2], nw: () => [p0.w - (k || 2), p0.nh / 2] }[hid](); const z = W(it0, ...q); return [z[0], 0.3, z[1]]; };
        const track = []; for (let k = 1; k <= lim; k++) track.push({ k, pos: at(k) });
        handle({ cur, less: 'nudge-down', more: 'nudge-up', track, pos: at(cur), text: hid === 'w' || hid === 'b' || hid === 'nw' ? '⇔' : '⇕', arrows: ['－', '＋'], aria: t('ui.gripEdge') });
      } else if (it0 && !st.karo && st.act === 'count') label(v ? t('ui.countVal', { v }) : t('ui.countEmpty'), [...W(it0, sh0.bw / 2, -1.3), 0.6], 'order big');
      else if (it0 && !st.karo) label(v ? t('ui.orderVal', { v, u: st.to || (st.act === 'order' || st.rotate ? `${it0.p.unit}²` : '') }) : t('ui.orderEmpty'), [...(it0.board ? it0.board.toB(R.BOARD[0] / 2, -0.9) : W(it0, sh0.bw * (sh0.notch ? 0.34 : 0.5), -1.3)), 0.6], 'order big'); // tahtada fiş, çizimin üstünü örtmesin diye tahtanın dışında
    } else if (st.kind === 'choice' && st.drag && it0) {
      // Kesim Bandı: tek şerit; tutamaç kenar boyunca 1 m ızgaraya oturarak sürüklenir, uzunluk okunur; ✂ ile kesilir
      const p = p0; const q0 = S.w.cut; const bad = !!e;
      const line = (dir, at) => (dir === 'v' ? [[at, 0], [at, p.h]] : [[0, at], [p.w, at]]);
      for (const q of S.w.cuts || []) for (const [a2, b2] of clip(sh0, ...line(q.dir, q.at))) M.tapes.push({ a: W(it0, ...a2), b: W(it0, ...b2), state: 'on', action: null });
      for (const [a2, b2] of clip(sh0, ...line(q0.dir, q0.at))) M.tapes.push({ a: W(it0, ...a2), b: W(it0, ...b2), state: bad ? 'bad' : 'idle', action: null });
      const at = (k) => { const q = q0.dir === 'v' ? W(it0, k, p.h + 0.9) : W(it0, p.w + 1.0, k); return [q[0], 0.3, q[1]]; };
      const track = []; for (let k = 1; k <= (q0.dir === 'v' ? p.w : p.h) - 1; k++) track.push({ k, pos: at(k) });
      const i = handle({ less: 'cut-less', more: 'cut-more', cur: q0.at, track, pos: at(q0.at), vert: q0.dir === 'h', arrows: q0.dir === 'v' ? ['◀', '▶'] : ['▲', '▼'] });
      btn('cut-go', '✂', at(q0.at), `cut-btn drag-handle${bad ? ' bad' : ''}`, { dh: i, aria: t('ui.cutGo'), tag: q0.dir === 'v' ? t('ui.cutFromLeft', { n: q0.at }) : t('ui.cutFromBottom', { n: p.h - q0.at }) });
      const tp = W(it0, -1.6, -0.6); btn('cut-turn', t('ui.cutTurn'), [tp[0], 0.3, tp[1]], 'sign small', { aria: t('ui.cutTurn') });
    } else if (st.kind === 'est') {
      // Tahmin şeridi: bayrak sayı şeridinde sürüklenir
      const X = Math.max(4.2, Math.min(6.5, L.half.x + 0.8)), z = L.half.z + 2.6; const xAt = (v) => -X + (2 * X * v) / st.max;
      M.regions.push({ poly: [[-X - 0.3, z - 0.35], [X + 0.3, z - 0.35], [X + 0.3, z + 0.35], [-X - 0.3, z + 0.35]], holes: [], state: 'frame', lift: 0, key: 'est:strip', drop: false });
      const tick = Math.ceil(st.max / 5 / st.stepV) * st.stepV; for (let v = 0; v <= st.max; v += tick) label3(String(v), [xAt(v), 0.2, z + 0.75], 'unit');
      const track = []; for (let v = 0; v <= st.max; v += st.stepV) track.push({ k: v, pos: [xAt(v), 0.3, z] });
      M.props.push({ key: 'est:flag', model: 'flag', pos: [xAt(S.w.pos), z - 0.1], s: 1.3, state: e ? 'bad' : 'idle', text: null });
      handle({ less: 'pos-less', more: 'pos-more', cur: S.w.pos, track, pos: [xAt(S.w.pos), 0.3, z], text: '⇔', arrows: ['◀', '▶'], aria: t('ui.gripFlag') });
      label3(S.w.pos ? t('ui.est', { v: S.w.pos, u: st.unit }) : t('ui.estAsk', { u: st.unit }), [xAt(S.w.pos), 2.1, z], `order big${e ? ' bad' : ''}`);
      M.wide = [-X - 1, z + 1.2, X + 1];
    } else if ((st.kind === 'foot' || (st.kind === 'shear' && !S.w.cutDone)) && it0) {
      const top = st.apex; const q = S.w.pos; const at = (k) => { const z = W(it0, k, p0.h + (st.kind === 'foot' ? 0.05 : 0.05)); return [z[0], 0.3, z[1]]; };
      M.stakes.push({ from: W(it0, top, 0), to: W(it0, q, p0.h), state: e ? 'bad' : 'cand' });
      const track = []; for (let k = 0; k <= Math.max(st.base, st.kind === 'foot' ? st.apex : 0); k++) track.push({ k, pos: at(k) });
      handle({ less: 'pos-less', more: 'pos-more', cur: q, track, pos: at(q), text: st.kind === 'foot' ? '⚑' : '✂', arrows: ['◀', '▶'], aria: t('ui.gripFoot') });
      const l = len([top, 0], [q, p0.h]); const mid = W(it0, (top + q) / 2 - 0.2, p0.h * 0.5); label(t(Number.isInteger(l) ? 'ui.rope' : 'ui.ropeAbout', { l: Math.round(l) }), [mid[0], mid[1], 0.5], 'order');
    } else if (st.kind === 'shear' && it0) {
      // kesilen üçgen parça öbür uca sürüklenir
      const o = sh0.o, d = S.w.pos;
      reg(it0, [[o, 0], [o + p0.b, 0], [p0.b, p0.h], [o, p0.h]], 'a', { lift: 0.02, key: `${it0.id}:trap` });
      reg(it0, [[d, p0.h], [o + d, 0], [o + d, p0.h]], 'b', { lift: 0.1, key: `${it0.id}:slide${d}` });
      const at = (k) => { const z = W(it0, k + o * 0.66, p0.h * 0.72); return [z[0], 0.4, z[1]]; };
      const track = []; for (let k = 0; k <= st.base; k++) track.push({ k, pos: at(k) });
      handle({ less: 'pos-less', more: 'pos-more', cur: d, track, pos: at(d), text: '⇔', arrows: ['◀', '▶'], aria: t('ui.gripPiece') });
    } else if (st.kind === 'stretch' && it0) {
      const big = [0, 1].map((k) => Math.max(st.from[k], st.to[k]) + 3); const D = S.w.dim; const tri = p0.shape === 'tri';
      [0, 1].forEach((k) => { if (st.from[k] === st.to[k]) return;
        const at = (v) => { const q = k ? (tri ? W(it0, sh0.apex, v) : W(it0, D[0] * 0.45, v)) : W(it0, v, D[1] * 0.4); return [q[0] + (k ? 0 : 1.5), 0.3, q[1] + (k ? 1.4 : 0)]; };
        const track = []; for (let v = 1; v <= big[k]; v++) track.push({ k: v, pos: at(v) });
        handle({ less: `d${k}-less`, more: `d${k}-more`, cur: D[k], track, pos: at(D[k]), text: k ? '⇕' : '⇔', arrows: ['－', '＋'], aria: t('ui.gripEdge') }); });
    } else if (st.kind === 'split' && it0) {
      // Sınır İpi: ip 1 m adımlarla kayar; parçaların alanı söylenmez
      const v = st.line === 'h'; const q = S.w.pos; const bad = !!e;
      for (const [a2, b2] of clip(sh0, ...splitLine(p0, sh0, st.line, q))) M.tapes.push({ a: W(it0, ...a2), b: W(it0, ...b2), state: bad ? 'bad' : 'idle', action: null });
      const at = (k) => { const z = v ? W(it0, sh0.bw + 1.0, p0.h - k) : W(it0, st.line === 'slant' ? k : k, p0.h + 0.9); return [z[0], 0.3, z[1]]; };
      const track = []; for (let k = 1; k <= st.span - 1; k++) track.push({ k, pos: at(k) });
      if (!S.w.commit) handle({ less: 'pos-less', more: 'pos-more', cur: q, track, pos: at(q), vert: v, text: '✂', arrows: v ? ['▼', '▲'] : ['◀', '▶'], aria: t('ui.gripRope') });
      label(t(v ? 'ui.cutFromBottom' : 'ui.cutFromLeft', { n: q }), [...W(it0, sh0.bw / 2, -1.2), 0.4], 'order');
    } else if (st.kind === 'choice' && st.inspect) {
      st.options.forEach((o, k) => {
        const sl = st.slips.find((x) => x.by === o.text); const pos = yard(2, k);
        M.props.push({ key: `${T.id}:${st.id}:${o.id}`, model: 'platform', pos, s: 0.8, state: S.w.off.includes(o.id) ? 'bad' : 'idle', action: `pick-${o.id}`, text: `${sl.by} · ${t('ui.slip')}\n${sl.work}\n= ${sl.value}`, anim: 'light', card: 'slip', who: o.id });
      });
      M.inspect = true;
    } else if (st.kind === 'choice') {
      const ob = OBJ[st.obj] || { m: 'sign', anim: 'light', s: 1.2 };
      st.options.forEach((o, k) => {
        const model = Array.isArray(ob.m) ? ob.m[k % ob.m.length] : ob.m;
        M.props.push({ key: `${T.id}:${st.id}:${o.id}`, model, pos: yard(st.options.length, k), s: ob.s, state: S.w.off.includes(o.id) ? 'bad' : 'idle', action: `pick-${o.id}`, text: o.text, anim: ob.anim, dragCard: true });
      });
      M.drop = [-L.half.x, -L.half.z, L.half.x, L.half.z];
      if (L.kind === 'ladder') ladderModel(M, L, { from: L.ladder.from, to: L.ladder.to, value: L.ladder.value }, '', null, true);
    } else if (st.kind === 'multi') {
      const rects = !it0 && st.options.every((o) => /^\d+ × \d+$/.test(o.text)); // örnek dikdörtgenler gerçekten çizilir
      if (rects) st.options.forEach((o, k) => { const [a, b] = o.text.split(' × ').map(Number); const [x, z] = yard(st.options.length, k); const f = 0.42; const q = (i, j) => [x + (i - a / 2) * f, z - 0.3 + (j - b) * f]; M.regions.push({ poly: [q(0, 0), q(a, 0), q(a, b), q(0, b)], holes: [], state: S.w.sel.includes(o.id) ? 'hot' : 'a', lift: 0, key: `rx${k}`, drop: false }); for (let i = 1; i < a; i++) (M.grid ||= []).push([...q(i, 0), ...q(i, b)]); for (let j = 1; j < b; j++) (M.grid ||= []).push([...q(0, j), ...q(a, j)]); });
      const rest = looseTags.length ? looseTags : st.options.filter((o) => !Object.values(edgeTag).includes(o));
      rest.forEach((o, k) => M.props.push({ key: `${T.id}:${st.id}:${o.id}`, model: rects ? null : looseTags.length ? propFor(o.text) : st.claim ? 'platform' : 'sign', pos: looseTags.length ? [L.half.x + 2.8, -1.6 + k * 3.0] : yard(rest.length, k), s: st.claim ? 0.9 : 1.2, state: S.w.sel.includes(o.id) ? 'on' : 'idle', action: `tog-${o.id}`, text: o.text, anim: 'light', toggle: true, card: looseTags.length ? 'small' : undefined }));
      if (it0 && it0.p.shape === 'rect') { const on = (k) => edgeTag[k] && S.w.sel.includes(edgeTag[k].id); if (on('w')) M.tapes.push({ a: W(it0, 0, p0.h), b: W(it0, p0.w, p0.h), state: 'on', action: null }); if (on('h')) M.tapes.push({ a: W(it0, 0, 0), b: W(it0, 0, p0.h), state: 'on', action: null }); }
      if (st.claim) label3(C.claims[st.claim], [0, 2.6, -L.half.z - 1.6], 'claim');
    } else if (st.kind === 'verdict') {
      ['her_zaman', 'bazen', 'hicbir_zaman'].forEach((v, k) => M.props.push({ key: `${T.id}:${st.id}:${v}`, model: 'light-square', pos: yard(3, k), s: 1.25, state: S.w.off.includes(v) ? 'bad' : 'idle', action: `ver-${v}`, text: t(`verdict.${v}`), anim: 'light', lamp: true }));
      label3(st.text, [M.chars === undefined && it0 ? 1.4 : 0, 3.4, it0 ? -L.half.z - 1.4 : -1], 'claim');
      M.tower = true;
    } else if (st.kind === 'sort') {
      st.bins.forEach((b, k) => M.props.push({ key: `${T.id}:${st.id}:${b.id}`, model: 'sign', pos: yard(st.bins.length, k), s: 1.3, state: 'idle', action: `bin-${b.id}`, text: b.label, anim: 'light' }));
      const cur = st.items[S.w.idx]; if (cur) label3(cur.text, [0, 1.0, it0 ? 0 : 0.6], 'claim plan', { icon: iconOf(cur.text), dragSort: true });
    } else if (st.kind === 'twin' && it0) {
      // ikiz üçgen elde: çeyrek turlarla çevrilir, uyunca yerine oturtulur
      const a = -(S.w.turn * Math.PI) / 180; const cx = sh0.bw / 2, cy = p0.h / 2; const dx = p0.b / 2 + sh0.apex / 2 + (S.w.turn === 180 ? 0.6 : 1.2);
      const pts = sh0.poly.map(([x, y]) => [cx + dx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
      reg(it0, pts, 'b', { lift: 0.4, key: `${it0.id}:twinHand` });
      const q = W(it0, cx + dx, -1.0), f = W(it0, cx + dx, p0.h + 1.2);
      btn('twin-turn', t('ui.twinTurn'), [q[0], 0.5, q[1]], 'sign small'); btn('twin', t('ui.twin'), [f[0], 0.4, f[1]], 'row-btn');
      M.wide = [-L.half.x - 1, L.half.z + 1.6, L.half.x + (p0.b * 0.75 + 1.5) * it0.scale];
    }
    // Genelleme Kulesi gerçek bir kule, Yöntem Atlası açık bir kitaptır
    if (!open && (L.kind === 'tower' || st.kind === 'verdict')) M.props.push({ key: 'land:tower', model: 'tower', pos: [-L.half.x - 3.4, -L.half.z - 0.6], s: 2.6, state: 'idle', text: null });
    if (!open && (L.kind === 'atlas' || st.kind === 'sort')) M.props.push({ key: 'land:atlas', model: 'atlas', pos: L.kind === 'atlas' ? [0, -0.4] : [-L.half.x - 3.2, -L.half.z + 0.6], s: 2.4, state: 'idle', text: null });
    // -------- hata → dünya (SPEC §5)
    if (e) errorWorld(M, L, st, e, S);
    if (L.board) { // tahtada ekip ve çevre yok: çizim bütün ekranı kullanır ve çerçeve her ölçüde aynıdır
      const hx = L.half.x, hz = L.half.z; M.chars = {}; M.snap = true; M.padBottom = belt.className ? 78 : 0; M.streetZ = Math.min(-hz - 3.2, L.far - 2.6); M.focus = [0, 0];
      M.bounds = [Math.min(-hx - 1.6, L.left - 0.4), Math.min(-hz - 2.4, L.far - 0.4), hx + 1.8, hz + (open ? 3.2 : 2.4)];
      M.fit = [[M.bounds[0], 0, M.bounds[1]], [M.bounds[2], 0, M.bounds[1]], [M.bounds[0], 0, M.bounds[3]], [M.bounds[2], 0, M.bounds[3]]];
      return M;
    }
    // -------- karakterler: Ayla etkin alanın önünde; Sarı/Mavi Kask tanılamada fişlerinin yanında, yoksa avluda
    const hasRow = M.props.some((p) => p.action);
    const front = hasRow ? 0.4 : L.half.z + 1.2;
    const insp = M.inspect ? M.props.filter((p) => p.who) : [];
    const rx = Math.max(hasRow ? Math.max(L.half.x, ...M.props.map((p) => p.pos[0])) + 1.6 : L.half.x + 1.3, M.wide && st.kind === 'twin' ? M.wide[2] + 0.4 : 0);
    // Proje Masası (transfer): maket masasında kasaba halkı yok; yeni bağlam kendi başına
    M.chars = L.transfer && !M.inspect ? {} : { ayla: [-L.half.x - (toks || seek || sh0?.notch ? 3.4 : 2.1), front], sari: [rx, front - 0.6], mavi: [rx + 1.9, front + 0.6] };
    if (st.kind === 'est' && M.chars.ayla) { M.chars.ayla = [-L.half.x - 1.5, 0]; M.chars.sari = [L.half.x + 1.4, -0.6]; M.chars.mavi = [L.half.x + 3.0, 0.4]; }
    // Ekran yeterince yüksekse ekip parselin ARKASINDA durur: parsel genişliği doldurur, hiçbir ölçüyü örtmez. Basık ekranda yanda kalır.
    const aside = open && M.props.some((p) => p.off); // parselin yanında duran figür varsa ekip arkada bekler; basık ekranda sahne küçülmesin diye çekilir
    if (aside && box.w / box.h >= 1.95) M.chars = {};
    const back = !!M.chars.ayla && (L.items.length > 0 || L.kind === 'ladder') && !M.inspect && (aside || box.w / box.h < 1.95);
    if (back) { const bz = -L.half.z - 2.1, q = L.kind === 'ladder' ? 5.4 : Math.max(3.4, L.half.x * 0.72); M.chars = { ayla: [-q, bz], sari: [q - 0.5, bz], mavi: [q + 1.5, bz - 0.8] }; }
    else if (open && M.chars.ayla) { M.chars.ayla = [-L.half.x - 1.2, L.half.z * 0.5]; M.chars.sari = [L.half.x + 1.3, L.half.z * 0.2]; M.chars.mavi = [L.half.x + 1.9, L.half.z * 0.2 + 1.5]; }
    M.snap = !!open; // açılışta ekip yürümez, yerinde belirir: yürürken parselin üstünden geçmesin
    if (!open && (st.kind === 'verdict' || (st.kind === 'multi' && st.claim))) { delete M.chars.sari; delete M.chars.mavi; } // ifade panosu okunur kalsın
    for (const p of insp) M.chars[p.who] = [p.pos[0] + (p.pos[0] < 0 ? -1.9 : 1.9), p.pos[1] + 0.2]; // işçi kendi fişinin (masasının) yanında; parseli örtmez
    const pick = st.kind === 'choice' && !st.cut && !open ? M.props.find((p) => p.state === 'bad') : null;
    if (pick && pick.anim === 'walk' && M.chars.ayla) M.chars.ayla = [pick.pos[0] - 1.2, pick.pos[1] + 0.6];
    // -------- sınır kutusu (kamera çerçevesi)
    const xs = [-L.half.x - 1.6, L.half.x + 1.2]; const zs = [-L.half.z - (back ? 2.3 : 1.0), L.half.z + (back && !open ? 1.5 : 2.0)];
    if (M.wide) { xs.push(M.wide[0], M.wide[2]); zs.push(M.wide[1]); }
    for (const p of M.props) { xs.push(p.pos[0] + 1.2); zs.push(p.pos[1] - 1.6, p.pos[1] + 1.0); }
    const cardsH = M.props.filter((p) => p.action && p.text && p.card !== 'small').map((p) => p.text.split('\n').reduce((n, ln) => n + Math.max(1, Math.ceil(ln.length / 19)), 0) * 23 + 26);
    M.padBottom = cardsH.length ? Math.min(Math.round(box.h * 0.36), Math.max(...cardsH)) : belt.className ? 78 : 0; // kart şeridi için alt boşluk (px), kısa ekranda sınırlı
    for (const q of Object.values(M.chars)) { xs.push(q[0] - 0.8, q[0] + 0.8); zs.push(q[1] + 0.6); }
    M.streetZ = -L.half.z - (back ? 4.6 : 2.9); // sokak çerçeveye katılmaz: parsel büyük kalır, sokak arkada görünür
    M.bounds = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    // kamera gerçek uç noktalara göre yaklaşır; sürüklerken değişen şeyler (tutamaç, Ayla'nın yürüyüşü) katılmaz ki görüntü zıplamasın
    const hx = L.half.x, hz = L.half.z; const crew = open && back ? { ...M.chars, ayla: [-Math.max(3.4, hx * 0.72), -hz - 2.1] } : M.chars;
    M.fit = [[-hx, 0, -hz], [hx, 0, -hz], [-hx, 0, hz + 0.6], [hx, 0, hz + 0.6], [-hx - 1.0, 0, 0], [hx + 0.4, 0, 0], [0, 0, hz + (open ? 2.7 : M.handles.length ? 1.9 : 1.1)]];
    for (const q of Object.values(crew)) M.fit.push([q[0] - 0.6, 0, q[1]], [q[0] + 0.6, 0, q[1]], [q[0], 2.75, q[1]]);
    for (const p of M.props) if (p.off || !/^(mine|deco|life):/.test(p.key)) M.fit.push([p.pos[0] - 1.1, 0, p.pos[1] + 0.8], [p.pos[0] + 1.1, 0, p.pos[1] + 0.8], [p.pos[0], 1.9, p.pos[1]]);
    if (M.wide) M.fit.push([M.wide[0], 0, M.wide[1]], [M.wide[2], 0, M.wide[1]], ...(st.kind === 'twin' ? [[M.wide[2], 0, -hz]] : []));
    if (!L.items.length) M.fit.push([0, 3.2, -hz]);
    M.focus = [0, 0];
    // parselin iki yanında mahalleye göre çevre (kameraya çerçevelenmez; parselin, ölçülerin ve ekibin dışında)
    if (!L.transfer && !(st.from || st.act === 'ladder')) { const set = { A: ['tree-large', 'tree-small', 'planter'], B: ['tree-small', 'planter', 'flag'], C: ['light-square', 'planter', 'flag'] }[M.section];
      const ex = Math.max(M.bounds[2], -M.bounds[0]) + 1.6; [[-1, -0.9, 0], [1, -0.9, 0], [-1, 0.5, 1], [1, 0.5, 2], [-1.35, -0.2, 2], [1.35, -0.2, 1]].forEach(([sx, sz, k], i) => M.props.push({ key: `deco:env:${M.section}:${i}`, model: set[k], pos: [sx * (ex + Math.abs(sx) - 1), sz * (hz + 1)], s: set[k] === 'tree-large' || set[k] === 'light-square' ? 1.5 : 1.15, state: 'idle', text: null })); }
    // metin↔dünya: kaplama ve boşluk malzemesi görevin anlattığı şeydir (halı, parke, minder…), hep çim değil
    const q = `${c.question || ''} ${c.title || ''}`;
    const holeS = /minder/i.test(q) ? 'mat' : /kum/i.test(q) ? 'sand' : /beton|kulübe|bina/i.test(q) && !/gölet|havuz/i.test(q) ? 'frame' : null;
    if (PANES.has(M.surface)) { for (const m of M.regions) if (m.state === 'soil') m.state = M.surface; if (open) M.grid = []; for (const q of M.props) if (/^(mine|deco):/.test(q.key)) q.y = 0.24; }
    for (const m of M.regions) { if (M.surface !== 'grass' && m.state === 'grass') m.state = M.surface; if (holeS && m.water) { m.state = holeS; m.water = false; } }
    return M;
  }
  // Çizim tahtası: kareli zemin, öğrencinin biçimi, taban ve dik yükseklik. Alan hiçbir zaman yazılmaz (bitince yazılır).
  function boardItem(M, it, S, T, st, c, { reg, label, handle, btn, e, open }) {
    const [W, H] = R.BOARD; const B = it.board.toB; const p = it.p; const sh = it.sh; const [b, h, o] = it.board.dim; const x0 = R.BOARD_X0[p.shape]; const u = p.unit;
    it.vp = p; it.vsh = sh;
    const at3 = (bx, by, y = 0.3) => { const q = B(bx, by); return [q[0], y, q[1]]; };
    const at2 = (bx, by, y = 0.3) => { const q = B(bx, by); return [q[0], q[1], y]; }; // etiketler [x, z, y], tutamaçlar [x, y, z]
    const seg = (a, c2, state) => M.tapes.push({ a: B(...a), b: B(...c2), state, action: null });
    const dash = (a, c2) => { const len = Math.hypot(c2[0] - a[0], c2[1] - a[1]); const n = Math.max(1, Math.round(len / 0.8)); for (let k = 0; k < n; k++) { const f = (q) => [a[0] + (c2[0] - a[0]) * q, a[1] + (c2[1] - a[1]) * q]; M.stakes.push({ from: B(...f((k + 0.15) / n)), to: B(...f((k + 0.75) / n)), state: 'height' }); } };
    M.regions.push({ poly: [B(-0.3, -0.3), B(W + 0.3, -0.3), B(W + 0.3, H + 0.3), B(-0.3, H + 0.3)], holes: [], state: 'panel', lift: -0.1, key: 'board' });
    M.grid = [...Array.from({ length: W + 1 }, (_, x) => [...B(x, 0), ...B(x, H)]), ...Array.from({ length: H + 1 }, (_, y) => [...B(0, y), ...B(W, y)])];
    const corners = R.corners(p.shape, [b, h, o]).map(([x, y]) => [x0 + x, H - y]);
    reg(it, sh.poly, open ? (M.surface === 'glass' || M.surface === 'panel' ? 'grass' : M.surface) : 'soil', { lift: 0.05, key: 'p1:drawn' });
    corners.forEach((q, k) => seg(q, corners[(k + 1) % corners.length], e ? 'bad' : open ? 'on' : 'idle'));
    const top = H - h;
    if (p.shape !== 'rect') { // tepe (üst kenar) bu çizgide kayar; dik yükseklik tabana iner
      dash([0, top], [W, top]); const foot = x0 + o;
      M.stakes.push({ from: B(foot, top), to: B(foot, H), state: 'height' });
      if (o < 0 || o > b) dash([foot, H], [x0 + (o < 0 ? 0 : b), H]);
      label(t('ui.boardH', { h, u }), at2(x0 + Math.min(0, o) - 1.6, H - Math.max(h / 2, 1.5), 0.45), 'h'); // biçimin dışında: küçük parselin üstünü örtmez
      label(t('ui.boardB', { b, u }), at2(x0 + b / 2, H + 1.4, 0.3)); // tabanın biraz altında: kısa kenarlı biçimde yükseklik yazısıyla çarpışmaz
    } else { label(`${b} ${u}`, at2(b / 2, H + 0.75, 0.3)); label(`${h} ${u}`, at2(b + 1.2, H - h / 2, 0.3)); } // en altta, yükseklik sağ kenarda: küçük parselde üst üste gelmez
    if (open) {
      if (p.shape !== 'rect') { // aynı taban ve yükseklikli başka biçimler: tepe kaysa da alan değişmez
        const [lo, hi] = R.bounds(p.shape, it.board.dim)[2]; const others = [o - 4, o + 4].map((v) => Math.max(lo, Math.min(hi, v))).filter((v, k, a) => v !== o && a.indexOf(v) === k);
        for (const v of others) { const g = R.corners(p.shape, [b, h, v]).map(([x, y]) => [x0 + x, H - y]); for (let k = 0; k < g.length; k++) if (!(g[k][1] === H && g[(k + 1) % g.length][1] === H)) dash(g[k], g[(k + 1) % g.length]); }
        label(t('ui.slide', { a: R.dimArea(p.shape, [b, h]), u }), at2(W / 2, -0.9, 0.4), 'order');
      }
      if (S.deco && S.deco.n) playerDeco(M, it, p, c, S, btn); else decorate(M, it, sh, c);
      label(`${R.dimArea(p.shape, [b, h])} ${u}²`, at2(W / 2, p.shape === 'rect' ? -0.9 : -2.2, 0.3), 'order big');
      return;
    }
    if (st.kind !== 'design') { label(t('ui.sketch'), at2(W / 2, st.kind === 'number' ? H + 2 : -0.9, 0.4), 'order'); return; }
    label(t('ui.order', { a: st.area }), at2(it.board.back ? W - 2 : W / 2, it.board.back ? -0.3 : -2.3, 0.4), 'order big'); // arkadaki verilen parselin boş köşesinde
    if (S.w.commit) return;
    const lock = st.cons.lock ? (p.shape === 'rect' ? ['w', 'h'] : ['b', 'h']).indexOf(st.cons.lock) : -1;
    const range = (k, d) => { const [lo, hi] = R.bounds(p.shape, d)[k]; return lock === k ? [d[k]] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i); };
    const axis = (k) => ({ k, cur: it.board.dim[k], less: `d${k}-less`, more: `d${k}-more` });
    if (p.shape === 'rect') { // tek köşe tutamacı: iki ölçü birlikte sürüklenir
      const track = []; for (const w of range(0, [b, h, 0])) for (const v of range(1, [b, h, 0])) track.push({ k: [w, v], pos: at3(w + 0.9, H - v - 1) });
      handle({ axes: [axis(0), axis(1)], track, pos: at3(b + 0.9, top - 1), text: '✥', aria: t('ui.gripCorner') });
      return;
    }
    if (lock !== 0) { const track = range(0, [b, h, o]).map((v) => ({ k: [v], pos: at3(x0 + v + 2, H + 2.3) })); handle({ axes: [axis(0)], track, pos: at3(x0 + b + 2, H + 2.3), text: '⇔', aria: t('ui.gripBase') }); }
    const track = []; for (const v of range(1, [b, h, o])) for (const q of range(2, [b, v, o])) track.push({ k: [q, v], pos: at3(x0 + q, H - v - 1.1) });
    handle({ axes: [axis(2), axis(1)], track, pos: at3(x0 + o, top - 1.1), text: '✥', aria: t(p.shape === 'tri' ? 'ui.gripTop' : 'ui.gripSide') });
  }
  const propFor = (s) => (/çit/i.test(s) ? 'fence-low' : /ağaç/i.test(s) ? 'tree-large' : /tezg/i.test(s) ? 'crate' : /kaydırak/i.test(s) ? 'platform' : /tavan|tente/i.test(s) ? 'light-square' : /pencere/i.test(s) ? 'door' : /fıskiye/i.test(s) ? 'barrel' : 'sign');
  const iconOf = (s) => (/U biçim/i.test(s) ? 'U' : /L biçim|köşesi eksik/i.test(s) ? 'L' : /üçgen|üç köşe/i.test(s) ? 'tri' : /havuz/i.test(s) ? 'pool' : /eğik|paralel/i.test(s) ? 'para' : null);
  const ICONS = { L: 'M4 4H26V18H44V36H4Z', U: 'M4 4H16V22H32V4H44V36H4Z', tri: 'M18 4L44 36H4Z', para: 'M16 4H46L34 36H4Z', pool: 'M4 4H44V36H4ZM16 13V27H32V13Z' };
  function ladderModel(M, L, st, v, e, quiet) {
    const chain = [st.from, st.to].includes('km²') ? ['km²', 'm²'] : ['m²', 'dm²', 'cm²', 'mm²'];
    const n = chain.length; const iFrom = chain.indexOf(st.from), iTo = chain.indexOf(st.to);
    chain.forEach((u, k) => {
      const x = -((n - 1) * 2.6) / 2 + k * 2.6; const hgt = (n - k) * 0.4;
      M.props.push({ key: `lad:${u}`, model: 'block', pos: [x, 0], s: 1, sy: hgt, state: k === iFrom ? 'on' : 'idle', text: null, step: true });
      M.labels.push({ text: u, pos: [x, hgt + 0.35, 0.9], cls: 'unit' });
      if (k < n - 1) M.labels.push({ text: !quiet ? '× ?' : u === 'km²' ? '× 1 000 000' : '× 100', pos: [x + 1.3, hgt + 0.2, -0.6], cls: 'in' });
    });
    if (quiet || iFrom < 0 || iTo < 0) return;
    const xf = -((n - 1) * 2.6) / 2 + iFrom * 2.6, xt = -((n - 1) * 2.6) / 2 + iTo * 2.6;
    M.labels.push({ text: `${st.value} ${st.from}`, pos: [xf, (n - iFrom) * 0.4 + 1.0, 0], cls: 'order' });
    const wrongDir = e === 'E_UNIT_DIRECTION'; const xt2 = wrongDir ? -((n - 1) * 2.6) / 2 + Math.max(0, Math.min(n - 1, 2 * iFrom - iTo)) * 2.6 : xt;
    M.labels.push({ text: v ? `${v} ${st.to}` : `? ${st.to}`, pos: [xt2, (n - iTo) * 0.4 + 1.0, 0], cls: `order big${e ? ' bad' : ''}` });
    if (e === 'E_UNIT_MIX') M.labels.push({ text: t('world.E_UNIT_MIX'), pos: [xt, 0.6, 1.4], cls: 'bad' });
    M.bounds = null;
  }
  // Kasaba haritası: biten seviyenin binası boş arsaya yerleştirilir; kasaba her seviyede büyür ve kayıtta kalır
  const TOWN_SIGN = { court: 'hoop', stadium: 'goal', gym: 'vault', playground: 'slide', garden: 'veg-bed', farm: 'hay', parking: 'car', market: 'stall', cafe: 'cafe-table', classroom: 'board', home: 'armchair', pool: 'duck', harbour: 'anchor', festival: 'balloons', culture: 'statue', camp: 'tent', square: 'fountain', park: 'bench', build: 'bricks' };
  const TOWN_HOUSES = ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-h', 'building-type-k', 'building-type-o'];
  const houseOf = (n, m) => TOWN_HOUSES[(n + 2 * (m || 0)) % TOWN_HOUSES.length];
  // 6 × 6 arsa: ortadan dikey cadde geçer, her sıranın önünde bir sokak vardır
  const lotPos = (k) => { const c = (k % 6) - 2.5; return [c * 4.7 + Math.sign(c) * 1.3, -15 + Math.floor(k / 6) * 6.6]; };
  const TOWN_MOMENTS = [['balloons', 'rise'], ['car', 'drive'], ['kid-green', 'pace'], ['stall', 'grow'], ['flag', 'grow'], ['duck', 'pace']];
  const YARD = [[1.75, 1.75], [-1.75, 1.75], [1.85, 0.2], [-1.85, 0.2], [0.75, 2.35], [-0.75, 2.35]];
  // arsanın bahçesi: o seviyede ölçülen parselin küçük bir kopyası
  function gardenOf(levelId) { const L = R.LEVELS.find((l) => l.id === levelId); for (const id of [...(L ? L.taskIds : [])].reverse()) { const p = Object.values(C.tasks[id].plots || {})[0]; if (p) return p; } return { shape: 'rect', w: 8, h: 6 }; }
  function townModel(S, M) {
    const parade = S.parade; const placing = S.placing && !townView && !S.done;
    M.key = `town:${S.town.length}:${parade ? 'p' : placing ? 'l' : 'v'}`; M.layout = `town${townView ? 'v' : ''}`; M.transfer = false; M.town = true;
    const ids = new Set(K.api.legalActions().map((a) => a.id));
    const sq = (x, z, w, h) => [[x - w / 2, z - h / 2], [x + w / 2, z - h / 2], [x + w / 2, z + h / 2], [x - w / 2, z + h / 2]];
    const seen = []; const yards = [];
    for (let k = 0; k < 36; k++) {
      const [x, z] = lotPos(k); const b = S.town.find((q) => q.lot === k); const free = placing && ids.has(`lot-${k}`);
      if (!b && !free) continue; seen.push([x, z]);
      if (b) {
        const p = gardenOf(b.levelId); const sh = shapeOf(p); const f = Math.min(3.9 / sh.bw, 3.6 / sh.bh); const at = ([mx, my]) => [x + (mx - sh.bw / 2) * f, z + 0.5 + (my - sh.bh / 2) * f];
        // çocuğun yaptığı yer kasabada kalır: parselin kendi zemini ve işine ait bir nesne
        const made = R.homeTheme(b.levelId);
        M.regions.push({ poly: sh.poly.map(at), holes: sh.hole ? [sh.hole.map(at)] : [], state: R.THEME_SURFACE[made], lift: -0.1, key: `town:g${k}`, drop: parade && parade.lot === k });
        yards.push([TOWN_SIGN[made] || 'tree-small', +(x - 1.55).toFixed(2), +(z + 1.55).toFixed(2), 1.35]);
        if (sh.hole) M.regions.push({ poly: sh.hole.map(at), holes: [], state: 'water', lift: 0, key: `town:w${k}`, drop: false, water: true });
        const fresh = parade && parade.lot === k;
        M.props.push({ key: `house${k}`, model: houseOf(b.n, b.m), pos: [x, z - 0.5], s: 1.55, state: 'idle', text: null, rise: fresh ? 250 : 0, grow: !!fresh, tint: b.n + (b.m || 0) });
        const mine = (S.garden || {})[b.levelId] || []; // öğrencinin o seviyede koyduğu süsler (yoksa tek fidan)
        (mine.length ? mine : ['tree-small']).forEach((md, i) => { const [dx, dz] = YARD[i % YARD.length]; yards.push([md, +(x + dx).toFixed(2), +(z + dz).toFixed(2), md === 'light-square' || md === 'flag' ? 1.25 : 1.1]); });
      } else {
        M.regions.push({ poly: sq(x, z, 3.4, 3.4), holes: [], state: 'soil', lift: 0, key: `town:lot${k}`, drop: false });
        M.buttons.push({ action: `lot-${k}`, text: '＋', pos: [x, 0.3, z], cls: 'lot-btn', aria: t('ui.lot', { k: k + 1 }) });
      }
    }
    if (!seen.length) seen.push(lotPos(14), lotPos(21));
    const xs = seen.map((q) => q[0]), zs = seen.map((q) => q[1]);
    const [mx0, mx1, mz0, mz1] = [Math.min(...xs, -4), Math.max(...xs, 4), Math.min(...zs), Math.max(...zs)];
    // açılan mahalleler haritada görünür: Rıhtım → sağda deniz ve iskele; Meydan → solda fıskiyeli taş meydan ve lambalar
    const openS = (k) => S.town.some((b) => R.LEVELS[b.n]?.part === 'case' && R.LEVELS[b.n].section === k);
    const quay = openS('B'), plaza = openS('C'); const fz = Math.max(4, Math.min(9, (mz1 - mz0) / 2 + 3)), cz = (mz0 + mz1) / 2 + 0.6;
    const fresh = parade && parade.opened;
    if (quay) {
      const X = mx1 + 3.4; M.regions.push({ poly: [[X, mz0 - 30], [X + 60, mz0 - 30], [X + 60, mz1 + 30], [X, mz1 + 30]], holes: [], state: 'water', lift: 0, key: 'town:sea', drop: false, water: true, sea: true });
      M.regions.push({ poly: sq(X + 2.4, cz, 5, 2.2), holes: [], state: 'parquet', lift: 0.05, key: 'town:pier', drop: fresh === 'B' });
      [['crate', 3.6, -0.5], ['barrel', 4.3, 0.5], ['crateStrong', 1.4, -0.6], ['flag', 4.6, -0.7]].forEach(([md, dx, dz]) => yards.push([md, X + dx, cz + dz, 1.1]));
      M.labels.push({ text: t('section.B'), pos: [X + 2.4, 1.9, cz - 1.2], cls: 'unit' });
    }
    if (plaza) {
      const X = mx0 - 6.2; M.regions.push({ poly: sq(X, cz, 6, 6), holes: [], state: 'tiles', lift: 0, key: 'town:plaza', drop: fresh === 'C' });
      const ring = Array.from({ length: 12 }, (_, i) => [X + 1.1 * Math.cos((i * Math.PI) / 6), cz + 1.1 * Math.sin((i * Math.PI) / 6)]); M.regions.push({ poly: ring, holes: [], state: 'frame', lift: 0.12, key: 'town:rim', drop: false }, { poly: ring.map(([x, z]) => [X + (x - X) * 0.8, cz + (z - cz) * 0.8]), holes: [], state: 'water', lift: 0.24, key: 'town:sun', drop: false, water: true });
      [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]].forEach(([dx, dz]) => yards.push(['light-square', X + dx, cz + dz, 1.9])); [[0, -2.6], [0, 2.6], [-2.6, 0], [2.6, 0]].forEach(([dx, dz], i) => yards.push([i % 2 ? 'planter' : 'flag', X + dx, cz + dz, i % 2 ? 1.1 : 1.7]));
      M.labels.push({ text: t('section.C'), pos: [X, 2.6, cz - 2.8], cls: 'unit' });
    }
    // atölyelerde çocuğun çizdiği her parsel kasabanın önünde bir yer olur
    const drawn = placing ? [] : S.drawn || []; const COL6 = 6; const gz = mz1 + 8; // yer seçerken kamera uzaklaşmasın: arsa düğmeleri üst üste biner
    drawn.forEach((d, i) => {
      const c2 = (i % COL6) - (COL6 - 1) / 2; const x = c2 * 5.6 + Math.sign(c2) * 1.2, z = gz + Math.floor(i / COL6) * 5.6;
      const sh = shapeOf(R.resized({ shape: d.shape, w: d.dim[0], h: d.dim[1], b: d.dim[0], s: d.dim[0], unit: 'm' }, d.dim)); const f = Math.min(4.8 / sh.bw, 4.8 / sh.bh);
      M.regions.push({ poly: sh.poly.map(([mx, my]) => [x + (mx - sh.bw / 2) * f, z + (my - sh.bh / 2) * f]), holes: [], state: d.surface === 'glass' || d.surface === 'panel' ? 'tiles' : d.surface, lift: 0, key: `town:d${i}` });
      yards.push([TOWN_SIGN[d.theme] || 'tree-small', +(x + 2.3).toFixed(2), +(z + 2.3).toFixed(2), 1.0]);
    });
    if (drawn.length) M.labels.push({ text: t('town.drawn', { n: drawn.length }), pos: [0, 1.4, gz - 3.6], cls: 'unit' });
    const gz1 = drawn.length ? gz + Math.floor((drawn.length - 1) / COL6) * 5.6 + 3 : mz1;
    M.bounds = [mx0 - (plaza ? 9.6 : 3.4), mz0 - 2.4, mx1 + (quay ? 8.6 : 3.4), mz1 + 4.2];
    if (drawn.length && !parade) M.bounds = [Math.min(M.bounds[0], -18), M.bounds[1], Math.max(M.bounds[2], 18), Math.max(M.bounds[3], gz1)]; M.padBottom = 0; M.focus = [0, 0]; M.streetZ = -30;
    const rows = [...new Set(zs)].map((z) => z + 3.4); M.roads = { x0: plaza ? mx0 - 3 : M.bounds[0] - 34, x1: quay ? mx1 + 3.2 : M.bounds[2] + 34, z0: mz0 - 34, z1: drawn.length ? gz - 4.4 : mz1 + 30, zs: rows, yards, quay: quay ? [mx1 + 3.4, cz] : null, plaza: plaza ? [mx0 - 6.2, cz] : null }; M.traffic = true;
    M.chars = { ayla: [mx0 - 2.4, mz1 + 1.4] };
    if (townZoom && (townView || S.done) && drawn.length) { // "çizdiklerim": kamera yalnız öğrencinin çizdiği yerlere bakar
      M.bounds = [-17.5, gz - 4, 17.5, gz1]; M.zoom = M.bounds; M.layout += ':cizim'; M.labels = M.labels.filter((q) => q.pos[2] >= gz - 4); M.chars = {};
    }
    if (S.done) { // final: ekip kasabada; gezi durağında kamera o evlere yaklaşır
      M.tour = true; const stops = tourStops(S); const near = fin.deco ? stops[fin.at % stops.length] : stops[fin.i]; const at = near && near.at; // süslerken evler yakından, grup grup
      if (at) { const [x, z] = at; M.bounds = [x - 6.5, z - 4, x + 6.5, z + 4.5]; M.layout += fin.deco ? `:d${fin.at % stops.length}` : `:t${fin.i}`; M.labels = []; M.chars = {}; } // yakın planda ekip evlerin arasında kalmasın
      else { M.chars = { ayla: [-1.3, mz1 + 1.9], sari: [0.2, mz1 + 2.1], mavi: [1.6, mz1 + 1.9] }; M.party = 'finale'; }
      if (fin.deco) M.padBottom = 90; // alet kemerine yer
      if (fin.deco) for (const b of near.homes) { const [x, z] = lotPos(b.lot); const n = (S.garden[b.levelId] || []).length; M.buttons.push({ lot: b.lot, text: fin.kind === 5 ? '－' : '＋', pos: [x, 0.3, z + 1.6], cls: `spot-btn${(fin.kind === 5 ? !n : n >= 6) ? ' full' : ''}${finHome()?.lot === b.lot ? ' home-sel' : ''}`, aria: t('ui.homeSpot', { k: b.lot + 1, n }) }); }
    }
    if (parade) { // yeni bina yakından gösterilir; mahalle açılışında kamera iskeleye / meydana gider
      const [lx, lz] = lotPos(parade.lot); const at = fresh === 'B' ? [mx1 + 5.2, cz] : fresh === 'C' ? [mx0 - 6.2, cz] : [lx, lz]; const [x, z] = at;
      M.party = `town:${S.town.length}`; M.chars = fresh === 'B' ? { ayla: [x - 1.7, z + 0.5], sari: [x - 0.4, z + 0.6], mavi: [x + 0.9, z + 0.5] } : fresh === 'C' ? { ayla: [x - 4.2, z + 1.6], sari: [x + 3.9, z + 2.4], mavi: [x + 5.2, z + 2.2] } : { ayla: [x - 2.3, z + 2.5], sari: [x + 1.2, z + 2.7], mavi: [x + 2.5, z + 2.5] };
      const w = fresh === 'A' ? 11 : fresh ? 9 : 7.2; M.bounds = [x - w, z - (fresh ? 5.5 : 4.4), x + w, z + 5]; M.layout += ':p';
      M.labels = M.labels.filter((l) => !fresh || l.text !== t(`section.${fresh}`));
      if (fresh) M.labels.push({ text: t(`town.open${fresh}`), pos: [x, 3.9, z - 1.2], cls: 'order big' });
      M.buttons.push({ action: 'town-go', text: t('ui.townGo'), pos: [x, 0.3, z + 4.6], cls: 'row-btn' });
      // her yerleştirmede kasabada başka bir an yaşanır (fb.moment0…5 ile aynı sırada)
      if (!fresh) { const [md, anim] = TOWN_MOMENTS[S.town.length % TOWN_MOMENTS.length]; M.props.push({ key: `moment:${S.town.length}`, model: md, pos: [lx + 3.6, lz + 2.4], y: 0.1, s: 1.2, state: 'idle', text: null, life: { anim, to: anim === 'pace' ? [lx - 3.6, lz + 2.4] : null, from: anim === 'drive' ? [lx + 9, lz + 2.4] : null, delay: 300 } }); }
    }
    return M;
  }
  function crateModel(M, L, st, v, e, it0) {
    const n = Number(v) || 0;
    M.props.push({ key: 'truck', model: 'truck', pos: [L.half.x + 3.2, 0.6], s: 1.1, state: 'idle', text: null, anim: 'drive' });
    for (let k = 0; k < Math.min(n, 10); k++) M.props.push({ key: `crate${k}`, model: 'crate', pos: [L.half.x + 2.2 + (k % 3) * 0.9, 1.6 + Math.floor(k / 3) * 0.9], s: 0.42, state: 'idle', text: null });
    const q = (CT(R.task(K.S).id)?.question || ''); const u = /rulo/i.test(q) ? 'rulo' : /paket/i.test(q) ? 'paket' : /kutu/i.test(q) ? 'kutu' : /torba|çuval/i.test(q) ? 'torba' : 'kasa';
    M.labels.push({ text: n ? t('ui.crates', { n, u }) : t('ui.cratesEmpty', { u }), pos: [L.half.x + 3.2, 2.2, -1.8], cls: 'order big' });
    const unit = it0.toW(0, 0);
    void unit;
  }
  function errorWorld(M, L, st, e, S) {
    const it = L.items[0]; const W = (mx, my) => it.toW(mx, my);
    const reg = (pts, state, lift = 0.07) => M.regions.push({ poly: pts.map(([x, y]) => W(x, y)), holes: [], state, lift, key: `err:${state}:${M.regions.length}`, drop: true });
    const sh = it?.vsh || it?.sh; const p = it?.vp || it?.p;
    const wrongProp = M.props.find((q) => q.state === 'bad');
    const word = t(e === 'E_NO_HALF' && S.halved ? 'world.E_NO_HALF_half' : `world.${e}`);
    if (st.kind === 'est') { M.errorCode = e; M.labels.push({ text: word, pos: [0, 1.3, 0], cls: 'bad big' }); return; }
    if (st.kind === 'design' || st.kind === 'split') { M.errorCode = e; return; } // öğrencinin kendi çizgisi kırmızı durur, açıklama yazıda
    M.errorCode = e;
    // kulede uyarı parselin yanında durur: ortada dursa tepedeki ifade kartını örter
    if (it) { const q = W(sh.bw / 2, sh.bh / 2); const side = st.kind === 'verdict' ? sh.bw / 2 + 3 : 0; M.labels.push({ text: word, pos: [q[0] + side, side ? 0.1 : 1.3, q[1] + (side ? sh.bh / 2 : 0)], cls: 'bad big' }); }
    else M.labels.push({ text: word, pos: [0, 2.8, 1.5], cls: 'bad big' });
    if (!it) return;
    switch (e) {
      case 'E_PERIMETER': M.fences.push(sh.poly.map(([x, y]) => W(x, y))); break;
      case 'E_ADD_SIDES': reg([[0, sh.bh - 1], [sh.bw, sh.bh - 1], [sh.bw, sh.bh], [0, sh.bh]], 'grass'); reg([[0, 0], [1, 0], [1, sh.bh], [0, sh.bh]], 'grass'); break;
      case 'E_CALC': reg(sh.poly, 'hot'); break;
      case 'E_BOUNDING_BOX': reg([[0, 0], [sh.bw, 0], [sh.bw, sh.bh], [0, sh.bh]], 'spill', 0.1); break;
      case 'E_PIECE_ONLY': if (sh.notch) { reg([[0, 0], [sh.notch[0], 0], [sh.notch[0], sh.bh], [0, sh.bh]], 'grass'); reg([[sh.notch[0], sh.notch[3]], [sh.bw, sh.notch[3]], [sh.bw, sh.bh], [sh.notch[0], sh.bh]], 'warn'); } break;
      case 'E_OVERLAP': reg(sh.poly, 'grass'); if (sh.notch) reg([[0, sh.notch[3]], [sh.bw, sh.notch[3]], [sh.bw, sh.bh], [0, sh.bh]], 'warn', 0.22); break;
      case 'E_BAD_CUT': reg(sh.poly, 'warn', 0.03); break;
      case 'E_HOLE_IGNORED': reg(sh.poly, 'spill', 0.1); break;
      case 'E_HOLE_ADDED': reg([[-1, -1], [sh.bw + 1, -1], [sh.bw + 1, sh.bh + 1], [-1, sh.bh + 1]], 'warn', -0.04); reg(sh.poly, 'grass'); break;
      case 'E_SLANT_SIDE': case 'E_HEIGHT_PAIR': {
        if (st.kind === 'foot' || st.kind === 'shear') break; // öğrencinin kendi çizgisi kırmızı duruyor
        // kaydırmadan sonra eski eğik kenar parselin dışına taşmaz: aynı uzunluk ve eğimle dikdörtgenin içine çizilir, ne olduğu yazılır
        const moved = p.shape === 'para' && e === 'E_SLANT_SIDE' && R.task(S).steps.slice(0, S.si).some((q) => q.kind === 'shear'); const dx = moved ? sh.o : 0;
        if (p.shape === 'para') M.stakes.push({ from: W(dx, p.h), to: e === 'E_HEIGHT_PAIR' ? W(sh.o * 2, -p.h) : W(dx + sh.o, 0), state: 'bad' });
        if (moved) { const q = W(dx + sh.o / 2, p.h / 2); M.labels.push({ text: t('world.slantLine', { n: p.s }), pos: [q[0] + 1.6, 0.3, q[1]], cls: 'bad' }); }
        else if (p.shape === 'tri') M.stakes.push({ from: W(p.b, p.h), to: e === 'E_HEIGHT_PAIR' ? W(sh.apex - (p.b - sh.apex), -p.h) : W(sh.apex, 0), state: 'bad' });
        break;
      }
      case 'E_NO_HALF': if (p.shape === 'tri') { reg(sh.poly, 'grass'); reg([[sh.apex, 0], [p.b + sh.apex, 0], [p.b, p.h]], 'warn'); } break;
      case 'E_ROUND_DOWN': reg(sh.poly, 'grass'); reg([[sh.bw - 1.5, sh.bh - 1.5], [sh.bw, sh.bh - 1.5], [sh.bw, sh.bh], [sh.bw - 1.5, sh.bh]], 'warn', 0.12); break;
      case 'E_INVERSE': case 'E_UNIT_LENGTH': case 'E_ESTIMATE': case 'E_ONE_WAY': case 'E_EXTRA_DATA': case 'E_UNIT_NAME': case 'E_STRATEGY_SCOPE': case 'E_ONE_EXAMPLE': default:
        if (!wrongProp) reg(sh.poly, 'hot', 0.04);
    }
    void st; void S;
  }

  // ------------------------------------------------------------ izdüşüm (3D kamera ya da 2D üstten)
  let last2d = null;
  function proj2d(M) {
    // 2B yedekte kadraj yalnız çizilen parsele / evlere ve düğmelere göredir: uzaktaki yol, deniz ve figürler parseli küçültmez
    const near = [...(M.regions || []).filter((r) => r.key !== 'town:sea').flatMap((r) => r.poly), ...(M.buttons || []).map((x) => [x.pos[0], x.pos[2]])];
    const b = M.zoom || (near.length ? [Math.min(...near.map((q) => q[0])), Math.min(...near.map((q) => q[1])), Math.max(...near.map((q) => q[0])), Math.max(...near.map((q) => q[1]))] : [-8, -6, 8, 6]);
    // alet kemeri varsa altta ona ve üstündeki düğmenin yarısına yer bırakılır: düğmeler üst üste binmez
    const h = box.h - (M.padBottom ? M.padBottom + 36 : 0); const s = Math.min(70, box.w / (b[2] - b[0] + 2), h / (b[3] - b[1] + 2));
    return { s, ox: box.x + box.w / 2 - ((b[0] + b[2]) / 2) * s, oy: box.y + h / 2 - ((b[1] + b[3]) / 2) * s };
  }
  function project(x, y, z) { if (on3d()) return V3.api.project(x, y, z); const m = last2d || { s: 20, ox: box.w / 2, oy: box.h / 2 }; return { x: m.ox + x * m.s, y: m.oy + z * m.s - y * m.s * 0.4 }; }

  // ------------------------------------------------------------ 2D yedek çizim
  function drawWorld(now) {
    const S = K.S; const M = curModel || worldModel(S);
    if (on3d()) { g.clearRect(0, 0, innerWidth, innerHeight); return; }
    g.fillStyle = M.exam ? '#fbf7ee' : '#9ccc78'; g.fillRect(0, 0, innerWidth, innerHeight);
    if (M.exam) return;
    const m = last2d = proj2d(M);
    const pt = ([x, z]) => [m.ox + x * m.s, m.oy + z * m.s];
    if (M.roads) { g.fillStyle = '#8d8f96'; for (const z of M.roads.zs) g.fillRect(0, m.oy + (z - 0.55) * m.s, innerWidth, m.s * 1.1); }
    for (const r of M.regions) { g.beginPath(); r.poly.forEach((q, i) => { const [a, b] = pt(q); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.closePath(); for (const h of r.holes) { h.forEach((q, i) => { const [a, b] = pt(q); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.closePath(); } g.fillStyle = COL[r.state] || COL.soil; g.fill('evenodd'); }
    g.strokeStyle = '#00000033'; g.lineWidth = 1; for (const [a, b, c2, d] of M.grid || []) { g.beginPath(); g.moveTo(...pt([a, b])); g.lineTo(...pt([c2, d])); g.stroke(); }
    g.lineWidth = 5; for (const [a, b, c2, d, k] of M.frame || []) { g.strokeStyle = k === 'glass' ? '#6d7687' : '#8a5a34'; g.beginPath(); g.moveTo(...pt([a, b])); g.lineTo(...pt([c2, d])); g.stroke(); }
    g.lineWidth = 5; for (const tp of M.tapes) { g.strokeStyle = tp.state === 'bad' ? '#d93b2b' : tp.state === 'on' ? '#ffffff' : '#ffcf1f'; g.beginPath(); g.moveTo(...pt(tp.a)); g.lineTo(...pt(tp.b)); g.stroke(); }
    g.lineWidth = 6; g.strokeStyle = '#7a4b1c'; for (const f of M.fences) { g.beginPath(); f.forEach((q, i) => (i ? g.lineTo(...pt(q)) : g.moveTo(...pt(q)))); g.closePath(); g.stroke(); }
    for (const sk of M.stakes) { g.strokeStyle = sk.state === 'bad' ? '#d93b2b' : '#1d4e6f'; g.lineWidth = 4; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(...pt(sk.from)); g.lineTo(...pt(sk.to)); g.stroke(); g.setLineDash([]); }
    // figürler ve süsler 2B'de nokta olarak çizilmez (süs, kendi düğmesinde görünür); ev ve ağaç biçimiyle tanınır
    for (const p of M.props) {
      if (p.off || /^(life|moment|mine):/.test(p.key)) continue;
      const [a, b] = pt([p.pos[0], p.pos.at(-1)]); const u = m.s;
      if (/^house/.test(p.key)) { g.fillStyle = '#f4e2b8'; g.fillRect(a - u * 1.1, b - u * 0.7, u * 2.2, u * 1.5); g.fillStyle = '#b5482e'; g.beginPath(); g.moveTo(a - u * 1.35, b - u * 0.7); g.lineTo(a, b - u * 1.9); g.lineTo(a + u * 1.35, b - u * 0.7); g.closePath(); g.fill(); g.fillStyle = '#6b4326'; g.fillRect(a - u * 0.25, b, u * 0.5, u * 0.8); continue; }
      g.fillStyle = p.state === 'bad' ? '#e4685a' : p.state === 'on' ? '#ffd84d' : /tree|planter/.test(p.model) ? '#4f8a3c' : '#b07a4a'; g.beginPath(); g.arc(a, b, u * 0.4, 0, 7); g.fill();
    }
    void now;
  }

  // ------------------------------------------------------------ dünya DOM katmanı (etiket, tabela, tutamaç: ≥48 px, kameraya bağlı)
  let curModel = null;
  let dragging = null; let dragMoved = false; let cardDrag = null;
  function place(el) {
    if (cardDrag && cardDrag.moved && cardDrag.el === el) return; // sürüklenen kart parmakta kalır
    const c = el.dataset.who && on3d() && V3.api.charPos ? V3.api.charPos(el.dataset.who) : null; // ad etiketi yürüyen karakteri izler
    const p = c ? project(c[0], 2.55, c[1]) : project(+el.dataset.x, +el.dataset.y, +el.dataset.z); el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
  }
  function reposition() { for (const el of hot.children) if (el.dataset.x) place(el); declutter(); }
  function fitCards() { // aynı sıradaki kartlar üst üste binmez: sıra korunur, gerekirse nesnelerinin altından yana açılır
    const cards = [...hot.querySelectorAll('.sign:not(.small)')].map((el) => ({ el, x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
    const rows = cards.length ? [cards] : []; // nesneler tek sırada: eğik kamerada y farklı olsa da aynı sıra
    for (const row of rows) {
      row.sort((a, b) => a.x - b.x); const n = row.length;
      const w = Math.max(116, Math.min(row[0].el.classList.contains('slip') ? 300 : 210, (box.w - 16) / n - 10));
      for (const c of row) { c.el.style.width = `${w}px`; c.el.style.maxWidth = `${w}px`; c.el.style.minWidth = '0'; }
      if (n < 2) continue;
      const need = n * w + (n - 1) * 10; const mean = row.reduce((a, c) => a + c.x, 0) / n;
      const minGap = Math.min(...row.slice(1).map((c, k) => c.x - row[k].x));
      if (minGap >= w + 10) continue;
      let x0 = Math.max(box.x + 8 + w / 2, Math.min(mean - need / 2 + w / 2, box.x + box.w - 8 - need + w / 2));
      for (const c of row) { c.el.style.left = `${x0}px`; x0 += w + 10; }
    }
  }
  function declutter() {
    fitCards();
    // nesne üstü küçük seçim kartları (ör. dik/eğik kenar) birbirine binerse alttaki kart aşağı kayar
    const sm = [...hot.querySelectorAll('.sign.small, .lot-btn, .tok-btn')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
    for (let i = 0; i < sm.length; i++) for (let j = 0; j < i; j++) { const A = sm[j].getBoundingClientRect(), B = sm[i].getBoundingClientRect(); const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left), oy = A.bottom + 6 - B.top; if (ox > 0 && oy > 0 && B.top >= A.top) sm[i].style.top = `${parseFloat(sm[i].style.top) + oy}px`; }
    // Tutamaç okları tutamacın iki yanında (ekran uzayı): karakter ya da etikete binmez
    (curModel?.handles || []).forEach((h, i) => {
      const hd = hot.querySelector(`[data-dh="${i}"]`); if (!hd) return; const vert = !!h.vert;
      for (const el of hot.querySelectorAll(`.nudge[data-h="${i}"]`)) { const d = 62 * Number(el.dataset.side); el.style.left = `${parseFloat(hd.style.left) + (vert ? 0 : d)}px`; el.style.top = `${parseFloat(hd.style.top) + (vert ? d : 0)}px`; }
    });
    // 2B yedekte parsel küçük kalabilir: süs noktaları birbirinin üstüne binmez
    if (!on3d()) { const dots = [...hot.querySelectorAll('.spot-btn')]; for (let pass = 0; pass < 12; pass++) for (let i = 0; i < dots.length; i++) for (let j = 0; j < i; j++) { const A = dots[j].getBoundingClientRect(), B = dots[i].getBoundingClientRect(); const dx = (B.left + B.right - A.left - A.right) / 2, dy = (B.top + B.bottom - A.top - A.bottom) / 2, d = Math.hypot(dx, dy), gap = (A.width + B.width) / 2 + 4 - d; if (gap <= 0) continue; const [ux, uy] = d > 0.5 ? [dx / d, dy / d] : [1, 0]; for (const [el, k] of [[dots[j], -gap / 2], [dots[i], gap / 2]]) { el.style.left = `${parseFloat(el.style.left) + ux * k}px`; el.style.top = `${parseFloat(el.style.top) + uy * k}px`; } } }
    const solid = [...hot.querySelectorAll('.sign, .cut-btn, .row-btn, .nudge, .lot-btn, .dim, .tok-btn, .grip, .spot-btn')];
    const movable = [...hot.querySelectorAll('.dim:not(.claim)')]; // iddia kartı yerinde kalır, altında kalan yazı ondan kaçar
    // karakter gövdeleri de engel: ölçü/isim etiketi bir karakterin üstüne binmez (ekran uzayı çarpışması)
    const hr = hot.getBoundingClientRect(); const bodies = [];
    for (const [who, pos] of Object.entries(curModel?.chars || {})) {
      const c = on3d() && V3.api.charPos ? V3.api.charPos(who) || pos : pos;
      const f = project(c[0], 0, c[1]), hd = project(c[0], 2.2, c[1]); const hgt = Math.abs(f.y - hd.y); const w = hgt * 0.55;
      bodies.push({ who, left: hr.left + f.x - w / 2, right: hr.left + f.x + w / 2, top: hr.top + Math.min(f.y, hd.y), bottom: hr.top + Math.max(f.y, hd.y), self: true });
    }
    const rectOf = (o) => (o.self ? o : o.getBoundingClientRect());
    for (let pass = 0; pass < 3; pass++) for (const el of movable) {
      const r = el.getBoundingClientRect();
      const hit = [...solid, ...bodies.filter((bd) => bd.who !== el.dataset.who)].find((o) => o !== el && (() => { const b = rectOf(o); return r.left < b.right + 4 && r.right > b.left - 4 && r.top < b.bottom + 4 && r.bottom > b.top - 4; })());
      if (!hit) continue;
      const b = rectOf(hit); const dy = (r.top + r.bottom) / 2 - (b.top + b.bottom) / 2;
      el.style.top = `${parseFloat(el.style.top) + Math.sign(dy || (hit.self || el.compareDocumentPosition(hit) & 2 ? 1 : -1)) * ((r.height + b.height) / 2 + 6 - Math.abs(dy))}px`;
    }
    // 2B yedekte alan etiketi düğmelerin altında kalmaz: parselin soluna, kendi hizasına alınır
    if (!on3d()) for (const el of movable.filter((q) => !q.classList.contains('name'))) { const btns = [...hot.querySelectorAll('.spot-btn, .row-btn')].map((q) => q.getBoundingClientRect()); const r = el.getBoundingClientRect(); if (!btns.some((b) => r.left < b.right + 4 && r.right > b.left - 4 && r.top < b.bottom + 4 && r.bottom > b.top - 4)) continue; el.style.left = `${parseFloat(el.style.left) + Math.min(...btns.map((b) => b.left)) - 10 - r.right}px`; }
    // ekran içinde kal (3D kutusu)
    for (const el of hot.children) {
      const r = el.getBoundingClientRect(); let dx = 0, dy = 0;
      if (r.left < box.x + 4) dx = box.x + 4 - r.left; else if (r.right > box.x + box.w - 4) dx = box.x + box.w - 4 - r.right;
      if (r.top < box.y + 2) dy = box.y + 2 - r.top; else if (r.bottom > box.y + box.h) dy = box.y + box.h - r.bottom;
      if (dx || dy) { el.style.left = `${parseFloat(el.style.left) + dx}px`; el.style.top = `${parseFloat(el.style.top) + dy}px`; }
    }
    const names = [...hot.querySelectorAll('.dim.name')].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    for (let i = 1; i < names.length; i++) { const A = names[i - 1].getBoundingClientRect(), B = names[i].getBoundingClientRect(); const ox = A.right + 8 - B.left; if (ox > 0 && A.top < B.bottom && A.bottom > B.top) { names[i - 1].style.left = `${parseFloat(names[i - 1].style.left) - ox / 2}px`; names[i].style.left = `${parseFloat(names[i].style.left) + ox / 2}px`; } }
    // çok küçük biçimde yazı tutamacın altında kalmaz (yana kayar); taban yazısı yükseklik yazısına binmez (aşağı iner)
    const overlap = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
    for (const el of movable) for (const g of hot.querySelectorAll('.grip')) { const r = el.getBoundingClientRect(), b = g.getBoundingClientRect(); if (!overlap(r, b)) continue; el.style.left = `${parseFloat(el.style.left) + (r.left + r.right < b.left + b.right ? b.left - 4 - r.right : b.right + 4 - r.left)}px`; }
    const hl = movable.find((q) => q.classList.contains('h')); if (hl) for (const el of movable) { if (el === hl) continue; const r = el.getBoundingClientRect(), b = hl.getBoundingClientRect(); if (overlap(r, b)) el.style.top = `${parseFloat(el.style.top) + b.bottom + 3 - r.top}px`; }
    // iddia kartı hiçbir ölçü yazısını örtmez: altında kalan yazı kartın hemen altına iner
    for (const card of hot.querySelectorAll('.dim.claim')) { for (const el of movable) { const a = card.getBoundingClientRect(), r = el.getBoundingClientRect(); if (!(r.left < a.right + 4 && r.right > a.left - 4 && r.top < a.bottom + 4 && r.bottom > a.top - 4)) continue; el.style.top = `${parseFloat(el.style.top) + a.bottom + 6 - r.top}px`;
      // kartın altına inen yazı başka bir yazının üstüne gelirse yana kayar
      for (const other of movable) { if (other === el) continue; const q = other.getBoundingClientRect(), m = el.getBoundingClientRect(); if (overlap(q, m)) el.style.left = `${parseFloat(el.style.left) + q.right + 6 - m.left}px`; } } }
    // "Eldeki çizim" adı ölçü yazısını örtmez: yana kayar
    const sk = movable.find((q) => q.textContent === t('ui.sketch')); if (sk) for (const other of movable) { if (other === sk) continue; const q = other.getBoundingClientRect(), m = sk.getBoundingClientRect(); if (overlap(q, m)) sk.style.left = `${parseFloat(sk.style.left) + q.right + 6 - m.left}px`; }
    const say = fb.getBoundingClientRect();
    for (const tag of hot.querySelectorAll('.cut-tag')) { const r = tag.getBoundingClientRect(); if (say.height && r.bottom > say.top - 2 && r.left < say.right && r.right > say.left) tag.classList.add('up'); }
  }
  function layoutHotspots(S, M) {
    hot.replaceChildren(); book.querySelector('.in-book')?.remove();
    if (M.exam) return;
    const anchor = (el, [x, y, z]) => { el.dataset.x = x; el.dataset.y = y; el.dataset.z = z; hot.append(el); place(el); };
    for (const l of M.labels) { const el = document.createElement('span'); el.className = `dim ${l.cls}`; el.textContent = l.text;
      if (l.icon) { const NS = 'http://www.w3.org/2000/svg'; const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 50 40'); sv.setAttribute('class', 'plan-ico'); sv.setAttribute('aria-hidden', 'true'); const pa = document.createElementNS(NS, 'path'); pa.setAttribute('d', ICONS[l.icon]); pa.setAttribute('fill-rule', 'evenodd'); sv.append(pa); el.prepend(sv); }
      if (l.dragSort) el.classList.add('card-drag'); anchor(el, l.pos); }
    for (const q of M.grips || []) { const el = document.createElement('span'); el.className = 'grip drag-handle'; el.dataset.dh = q.i; el.textContent = q.text; el.title = q.aria || ''; anchor(el, q.pos); }
    for (const p of M.props) if (p.action && p.text) {
      const b = button(p.action, `sign${p.state === 'bad' ? ' bad' : p.state === 'on' ? ' on' : ''}${p.card ? ` ${p.card}` : ''}${p.lamp ? ' lamp' : ''}`, null, hot);
      b.disabled = !K.api.legalActions().some((a) => a.id === p.action);
      for (const [i, line] of p.text.split('\n').entries()) { const s = document.createElement(i ? 'span' : 'b'); s.textContent = line; b.append(s); }
      if (p.who) b.dataset.slip = p.who; if (p.dragCard) b.classList.add('card-drag');
      anchor(b, [p.pos[0], 0, p.pos[1] + 0.7]); // kart nesnenin önünde, yerde: model üstte görünür kalır
    }
    for (const bt of M.buttons) {
      const b = button(bt.action || null, bt.cls, bt.text, hot); if (bt.aria) b.setAttribute('aria-label', bt.aria);
      if (bt.lot != null) b.addEventListener('click', () => decorateLot(bt.lot));
      if (bt.prompt) b.dataset.gaPrompt = bt.prompt;
      if (bt.dh != null) b.dataset.dh = bt.dh; if (bt.h != null) { b.dataset.h = bt.h; b.dataset.side = bt.side; }
      anchor(b, bt.pos);
      // süs sırası olan parselde “devam” düğmesi deftere gider: sahnede süs düğmelerinin üstüne binmez
      if (M.spotRow && bt.action === 'next-plot') { b.classList.add('in-book', 'key', 'check', 'wide'); b.classList.remove('row-btn'); b.removeAttribute('style'); book.append(b); continue; }
      if (bt.tag) { const s = document.createElement('span'); s.className = 'cut-tag'; s.textContent = bt.tag; b.append(s); } // etiket düğmenin altında: oklarla üst üste binmez
    }
    for (const [who, pos] of Object.entries(M.town || K.S.reveal || !on3d() ? {} : M.chars || {})) { if (who === 'ayla' && !K.S.done && R.step(K.S)?.kind === 'verdict') continue; /* kulede ad etiketi ifade kartını örtmesin */ const el = document.createElement('span'); el.className = `dim name ${who}`; el.dataset.who = who; el.textContent = t(`char.${who}`); anchor(el, [pos[0], 2.55, pos[1]]); }
    declutter();
  }

  // ------------------------------------------------------------ defter (görev kartı + adım denetimi) / sınav sayfası
  function button(action, cls, label, parent) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; if (action) b.dataset.gaAction = action;
    if (label !== null) b.textContent = label;
    parent.append(b); return b;
  }
  function keypad(parent) {
    const pad = document.createElement('div'); pad.className = 'keypad'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', t('ui.keypad'));
    // 4 sütun (7 8 9 ⌫ / 4 5 6 0 / 1 2 3 ✓): kısa yatay ekranda da defter taşmaz
    for (const k of [7, 8, 9, 'del', 4, 5, 6, 0, 1, 2, 3, 'check']) {
      if (k === 'del') button('key-del', 'key', '⌫', pad).setAttribute('aria-label', t('ui.del'));
      else if (k === 'check') button('check', 'key check', '✓', pad).setAttribute('aria-label', t('ui.check'));
      else button(`key-${k}`, 'key', String(k), pad).setAttribute('aria-keyshortcuts', String(k));
    }
    parent.append(pad);
  }
  function renderNotebook(S, legal) {
    book.replaceChildren(); book.className = '';
    const add = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; book.append(e); return e; };
    if (townView) {
      add('h2', '', t('ui.townTitle')); add('p', 'question', S.town.length ? t('ui.townCount', { n: S.town.length }) : t('ui.townEmpty'));
      for (const k of ['A', 'B', 'C']) { const all = R.LEVELS.filter((l) => l.section === k && l.part !== 'exam').length; const n = S.town.filter((b) => R.LEVELS[b.n]?.section === k).length; add('p', 'prompt', t('ui.townSec', { s: t(`section.${k}`), n, all })); }
      if (S.drawn?.length) button(null, 'opt', t(townZoom ? 'ui.drawnAll' : 'ui.drawnZoom'), book).addEventListener('click', () => { townZoom = !townZoom; render(); });
      button(null, 'key check wide', t('ui.townBack'), book).addEventListener('click', () => { townView = false; townZoom = false; render(); }); return;
    }
    if (S.done) {
      const stars = Object.values(S.mastery).filter((v) => v === 'mastered').length; const decos = Object.values(S.garden || {}).reduce((n, q) => n + q.length, 0);
      add('h2', '', t('ui.finaleTitle')); add('p', 'question', t('ui.finaleSum', { b: S.town.length, d: decos, s: stars }));
      add('p', 'prompt', t(fin.deco ? 'ui.finaleDeco' : 'ui.finaleNext'));
      const go = (cls, key, f) => button(null, cls, t(key), book).addEventListener('click', f);
      go('key check wide', 'ui.tour', startTour);
      go('opt', fin.deco ? 'ui.decorateStop' : 'ui.decorate', () => { stopTour(); fin.deco = !fin.deco; render(); });
      if (fin.deco && tourStops(S).length > 1) go('opt', 'ui.nextHomes', () => { fin.at += 1; render(); });
      go('opt', 'ui.replayLevel', () => { stopTour(); openMap(); });
      if (S.drawn?.length) go('opt', townZoom ? 'ui.drawnAll' : 'ui.drawnZoom', () => { stopTour(); townZoom = !townZoom; render(); });
      return;
    }
    if (S.parade) { add('h2', '', t('ui.townTitle')); add('p', 'question', S.parade.opened ? t(`fb.open${S.parade.opened}`) : t('ui.parade', { title: R.LEVELS.find((l) => l.id === S.parade.levelId).title })); add('p', 'prompt', t('ui.townCount', { n: S.town.length })); return; }
    if (S.placing) {
      add('h2', '', t('ui.townTitle')); add('p', 'question', t('ui.townPick'));
      const n = R.LEVELS.findIndex((l) => l.id === S.placing.levelId); const row = document.createElement('div'); row.className = 'houses'; book.append(row);
      for (let m = 0; m < 3; m++) {
        const on = m === S.placing.model; const b = button(on ? null : `bld-${m}`, `house${on ? ' on' : ''}`, null, row); b.setAttribute('aria-label', t('ui.house', { k: m + 1 })); b.setAttribute('aria-pressed', String(on));
        const src = on3d() && V3.api.thumb ? V3.api.thumb(houseOf(n, m), n + m) : null; if (src) { const im = document.createElement('img'); im.src = src; im.alt = ''; b.append(im); } else { b.textContent = t('ui.house', { k: m + 1 }); b.classList.add('text'); }
      }
      add('p', 'prompt', t('do.lot')); return;
    }
    if (S.reveal) {
      const T0 = R.task(S); const c0 = CT(T0.id); add('h2', '', c0.title); add('p', 'step-label', t('ui.revealTitle'));
      if (S.made && S.made.tid === T0.id) add('p', 'prompt', t('ui.madeLine', { x: S.made.text }));
      add('p', 'question', c0.solution || '');
      if (Object.keys(c0.plots || {}).length) add('p', 'prompt', t(`life.${R.themeOf(c0)}`));
      if (S.deco && S.deco.n) {
        add('p', 'step-label', t('ui.decoTitle')); add('p', 'prompt', t('do.deco'));
      }
      return;
    }
    const ids = new Set(legal.map((a) => a.id));
    const T = R.task(S); const st = R.step(S); const c = CT(T.id); const exam = R.level(S).part === 'exam';
    const h = document.createElement('h2'); h.textContent = c.title; book.append(h);
    const q = document.createElement('p'); q.className = 'question'; q.textContent = c.question; book.append(q);
    const stp = document.createElement('p'); stp.className = 'step-label'; stp.textContent = t('ui.stepOf', { i: S.si + 1, n: T.steps.length, label: st.label }); book.append(stp);
    const help = document.createElement('p'); help.className = 'prompt'; book.append(help);
    const goBtn = (key) => button('pos-go', 'key check wide', t(key), book);
    if (S.est && S.est.tid === T.id && st.kind !== 'est') { const p = document.createElement('p'); p.className = 'memo'; p.textContent = t('ui.estMemo', { v: S.est.v, u: S.est.unit }); stp.before(p); }
    if (S.made && S.made.tid === T.id && st.kind === 'number' && !exam) { const p = document.createElement('p'); p.className = 'memo'; p.textContent = t('ui.madeLine', { x: S.made.text }); stp.before(p); }
    if (st.kind === 'expr') {
      help.textContent = t(st.goal === 'side' ? 'do.exprSide' : st.pieces ? 'do.exprPieces' : 'do.expr');
      const v = document.createElement('div'); v.className = 'val big expr'; v.textContent = R.exprText(S.w.ex, R.exprTokens(S, st, c.plots)) || '▍'; book.append(v);
      const pad = document.createElement('div'); pad.className = 'keypad ops'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', t('ui.ops')); book.append(pad);
      const d = button('tok-del', 'key half', '⌫', pad); d.disabled = !ids.has('tok-del'); d.setAttribute('aria-label', t('ui.del'));
      const ck = button('check', 'key check half', '✓', pad); ck.disabled = !ids.has('check'); ck.setAttribute('aria-label', t('ui.check'));
    } else if (st.kind === 'est') { help.textContent = t('do.est'); goBtn('ui.goEst'); }
    else if (st.kind === 'foot') { help.textContent = t('do.foot'); goBtn('ui.goFoot'); }
    else if (st.kind === 'shear') { help.textContent = t(S.w.cutDone ? 'do.shearSlide' : 'do.shearCut'); goBtn(S.w.cutDone ? 'ui.goSlide' : 'ui.goCut'); }
    else if (st.kind === 'stretch') { help.textContent = t('do.stretch'); goBtn('ui.goStretch'); }
    else if ((st.kind === 'design' || st.kind === 'split') && S.w.commit) {
      help.textContent = t(S.w.commit === 'how' ? `do.how_${st.kind}` : `do.sum_${st.kind}`);
      if (S.w.commit === 'how') for (const m of st.methods) button(m.id, 'opt card', t(m.key), book);
      else { const chosen = st.methods?.find((m) => m.id === S.w.how); if (chosen) { const p = document.createElement('p'); p.className = 'memo'; p.textContent = t(chosen.key); book.append(p); } const val = document.createElement('div'); val.className = 'val big'; val.textContent = S.w.value || '▍'; book.append(val); keypad(book); }
      button('redraw', 'opt', t(st.kind === 'design' ? 'ui.redraw' : 'ui.resplit'), book);
    }
    else if (st.kind === 'design') {
      help.textContent = t(st.cons.lock ? 'do.designLock' : st.shape === 'rect' ? 'do.design' : `do.design_${st.shape}`);
      const keys = st.shape === 'rect' ? ['w', 'h'] : ['b', 'h'];
      [0, 1, 2].forEach((k) => {
        if (!ids.has(`d${k}-less`)) return;
        const row = document.createElement('div'); row.className = 'dimrow'; book.append(row);
        const name = k === 2 ? t(st.shape === 'tri' ? 'ui.dimTop' : 'ui.dimSide') : t(`ui.dim_${keys[k]}`);
        button(`d${k}-less`, 'key', k === 2 ? '◀' : '－', row).setAttribute('aria-label', `${name}: ${t('ui.less')}`);
        const v = document.createElement('span'); v.textContent = k === 2 ? name : `${name}: ${S.w.dim[k]} m`; row.append(v);
        button(`d${k}-more`, 'key', k === 2 ? '▶' : '＋', row).setAttribute('aria-label', `${name}: ${t('ui.more')}`);
      });
      goBtn('ui.goDesign');
    }
    else if (st.kind === 'split') { help.textContent = t('do.split'); goBtn('ui.goSplit'); }
    else if (st.kind === 'number' && st.rotate && !S.w.rot) help.textContent = t('do.rotate');
    else if (st.kind === 'number' && st.end === 'send') { help.textContent = t('do.send'); }
    else if (st.kind === 'number' && st.end === 'load') {
      help.textContent = t('do.load5'); const val = document.createElement('div'); val.className = 'val big'; val.textContent = S.w.value || '0'; book.append(val);
      const pad = document.createElement('div'); pad.className = 'pair loader'; book.append(pad);
      for (const [id, key] of [['load-5', 'ui.load5'], ['nudge-up', 'ui.load1'], ['nudge-down', 'ui.unload'], ['check', 'ui.goLoad']]) button(id, id === 'check' ? 'key check' : 'key', t(key), pad);
    } else if (st.kind === 'number') {
      help.textContent = exam ? '' : t(st.act === 'count' ? 'ui.doCount' : st.act === 'resize' ? 'ui.doResize' : st.act === 'crate' ? 'ui.doCrate' : st.act === 'ladder' || st.from ? 'ui.doLadder' : st.karo ? 'ui.doKaro' : 'ui.doOrder');
      const val = document.createElement('div'); val.className = 'val big'; val.textContent = S.w.value || '▍'; book.append(val);
      keypad(book);
    } else if (exam && (st.kind === 'choice' || st.kind === 'multi')) {
      for (const o of st.options) { const b = button(st.kind === 'choice' ? `pick-${o.id}` : `tog-${o.id}`, `opt${S.w.sel.includes(o.id) ? ' on' : ''}`, o.text, book); b.disabled = !ids.has(b.dataset.gaAction); }
      if (st.kind === 'multi') button('check', 'key check wide', t('ui.check'), book);
    } else if (exam && st.kind === 'verdict') {
      const cl = document.createElement('p'); cl.className = 'prompt'; cl.textContent = st.text; book.append(cl);
      for (const v of ['her_zaman', 'bazen', 'hicbir_zaman']) { const b = button(`ver-${v}`, 'opt', t(`verdict.${v}`), book); b.disabled = !ids.has(`ver-${v}`); }
    } else if (exam && st.kind === 'sort') {
      const cur = st.items[S.w.idx]; const cl = document.createElement('p'); cl.className = 'prompt'; cl.textContent = cur ? cur.text : ''; book.append(cl);
      for (const b of st.bins) button(`bin-${b.id}`, 'opt', b.label, book);
    } else if (st.kind === 'multi') { help.textContent = t('ui.doMulti'); button('check', 'key check wide', t('ui.check'), book); }
    else if (st.kind === 'write') {
      book.className = st.cards.length > 4 ? 'steps many' : 'steps'; help.textContent = t('do.write');
      for (const q of st.cards) { const at = S.w.order.indexOf(q.id); const b = button(`line-${q.id}`, `opt card${at >= 0 ? ' on' : ''}`, `${at >= 0 ? `${at + 1}.` : '○'} ${q.text}`, book); b.setAttribute('aria-pressed', String(at >= 0)); b.disabled = !ids.has(`line-${q.id}`); }
      const save = button('save-note', 'key check wide', t('ui.saveNote'), book); save.disabled = !ids.has('save-note');
    } else help.textContent = t(st.kind === 'choice' ? (st.drag ? 'do.cutDrag' : st.inspect ? 'do.inspect' : 'do.dragCard') : st.karo ? 'do.lay_tiles' : `do.${st.kind}`);
  }

  // ------------------------------------------------------------ HUD, araçlar, harita
  let lastAction = null;
  function listenText(S) {
    if (S.reveal) return t('help.reveal'); if (S.placing || S.parade) return t('help.town'); if (S.done) return t('fb.listen');
    const st = R.step(S); return t(`help.${st.kind === 'number' ? (st.act === 'resize' ? 'resize' : 'number') : st.kind === 'choice' ? (st.drag ? 'cut' : st.inspect ? 'inspect' : 'choice') : st.kind}`);
  }
  function renderHud(S) {
    const lv = R.level(S);
    $('level').textContent = t('hud.level', { n: S.li + 1, sec: t(`section.${SECTION(lv)}`), phase: t(`phase.${lv.part === 'atelier' ? 'atelier' : lv.phase}`) });
    $('goal').textContent = lv.title.replace(/ — (Öğren|Ustalık)$/, ''); // aşama zaten seviye satırında
    $('progress').textContent = t('hud.task', { i: Math.min(S.ti + 1, S.tasks[lv.id].length), n: S.tasks[lv.id].length });
    const f = S.feedback || { key: 'fb.start', tone: 'info' };
    fb.textContent = f.key === 'fb.listen' ? listenText(S) : `${f.res ? `${t('fb.examResult', f.res)} ` : ''}${f.text || t(f.key, { ...(f.vars || {}) })}${f.why ? ` ${t(`why.${f.why}`, { ...(f.vars || {}) })}` : ''}${f.why2 ? ` ${t(`again.${f.why2}`, { ...(f.vars || {}) })}` : ''}${f.fresh ? ` ${t('fb.newOrder')}` : ''}`;
    fb.dataset.tone = f.tone;
    if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;
    const won = K.api.status() === 'won';
    $('result').hidden = !won; $('result').textContent = t('ending.won');
    // Düğmeler yalnız içerik değişince kurulur: tur sırasında her çizimde yenilenirse parmak basılıyken düğme kaybolur, dokunuş boşa gider
    const end = $('end-actions'); const sig = won ? `${!!fin.armed}${mebReady()}` : '';
    const keep = end.dataset.sig === sig; if (!keep) { end.dataset.sig = sig; end.replaceChildren(); }
    if (won) { if (!keep) { const retry = button(null, 'ga-button', t(fin.armed ? 'ui.againSure' : 'ui.again'), end); retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart'); if (mebReady()) button(null, 'ga-button', t('meb.open'), end).addEventListener('click', openMeb); } }
    else { stopTour(); fin.seen = false; fin.deco = false; fin.armed = false; }
    $('goal').hidden = won; $('progress').hidden = won; // final: görev sayaçları yerine kasaba
    const exam = lv.part === 'exam' && !S.done; if (exam && !document.documentElement.dataset.exam) $('caption').classList.remove('show');
    document.documentElement.dataset.exam = exam ? '1' : '';
  }
  function renderTools(S, legal) {
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (ids.has('hint')) button('hint', 'ga-button tool', t('ui.hint', { n: S.taskHint }), tools);
    if (ids.has('repair')) button('repair', 'ga-button tool', t('ui.repair'), tools);
    if (ids.has('back')) button('back', 'ga-button tool go', t('ui.back'), tools);
    if (ids.has('skip')) button('skip', 'ga-button tool go', t(R.level(S).part === 'repair' ? 'ui.skipRepair' : R.level(S).part === 'atelier' ? 'ui.skipAt' : 'ui.skip'), tools);
    if (ids.has('finish-case')) button('finish-case', 'ga-button tool go', t('ui.finishCase'), tools);
    if (!S.done) button('listen', 'ga-button tool', t('ui.listen'), tools);
    button(null, 'ga-button tool', t('ui.readAloud'), tools).addEventListener('click', () => {
      if (S.done) { speak(`${t('ui.finaleTitle')}. ${t('ui.finaleNext')}`); return; }
      const town = S.placing || S.parade || townView; const c = town ? null : CT(R.task(S).id);
      speak(town ? `${t('ui.townPick')} ${t('do.lot')}` : S.reveal ? c.solution : `${c.question} ${R.step(S).label || ''}`);
    });
    button(null, 'ga-button tool', t('ui.map'), tools).addEventListener('click', openMap);
    if (S.town.length && !S.placing && !S.parade && !S.done && R.level(S).part !== 'exam') button(null, 'ga-button tool', t('ui.myTown'), tools).addEventListener('click', () => { townView = !townView; render(); });
    if (on3d() && (S.done || R.level(S).part !== 'exam')) button(null, 'ga-button tool', t('ui.resetCam'), tools).addEventListener('click', () => V3.api && V3.api.resetCamera());
  }
  const mapDlg = $('map');
  function openMap() {
    const S = K.S; const list = $('map-list'); list.replaceChildren();
    for (const [i, l] of R.LEVELS.entries()) {
      const mark = S.mastery[l.id] === 'mastered' ? ' ★' : S.completed[l.id] ? ' ✓' : '';
      const left = S.skipped?.[l.id]?.length; // "Biliyorum" ile geçilen işler açık kalır
      const b = button(null, 'opt', `${i + 1}. ${t(`section.${SECTION(l)}`)} — ${l.title}${mark}${left ? ` · ${t('ui.mapSkipped', { n: left })}` : ''}`, list);
      b.disabled = i > S.unlocked;
      b.addEventListener('click', () => { jump(i); mapDlg.close(); });
    }
    if (mebReady()) { const b = button(null, 'opt', t('meb.open'), list); list.prepend(b); b.addEventListener('click', () => { mapDlg.close(); openMeb(); }); }
    mapDlg.showModal();
  }

  // ------------------------------------------------------------ MEB masası: oyunda soru metni yoktur; görsel sitede sınıf girişiyle açılır
  const mebDlg = $('meb'); const mebPics = []; let mebSet = 0;
  const mebReady = () => R.MEB().length > 0 && R.mebOpen(K.S);
  const mebState = () => { K.S.meb ||= {}; return (K.S.meb[mebSet] ||= { ans: {}, done: false, tries: 0 }); };
  // Cevaplanmış soru günlüğü bölüm arası MEB durağıyla ortaktır (giris/meb-veri.js): orada çözülen soru burada yeniden sorulmaz
  let mebAsked = {};
  const readAsked = async () => { try { if (bridge.mebLog) return (await bridge.mebLog()) || {}; if (!bridge.embedded) return {}; return (await import(new URL('../../../giris/meb-veri.js', location.href).href)).mebLog(); } catch { return {}; } };
  const mebLeft = (i) => R.MEB()[i].some((q) => !mebAsked[q.id]) && !K.S.meb?.[i]?.done;
  async function openMeb() {
    bridge.mebSkip?.(); // masa zaten MEB soruları: girişte ayrıca durak açılmasın
    mebAsked = await readAsked(); mebState();
    const open = R.MEB().findIndex((_, i) => mebLeft(i)); mebSet = open < 0 ? 0 : open;
    drawMeb(); mebDlg.showModal(); mebDlg.scrollTop = 0;
  }
  function loadPics(i) {
    const c = (mebPics[i] ||= { state: 'new' }); if (c.state !== 'new') return c;
    c.state = 'wait';
    Promise.all(R.MEB()[i].map((q) => bridge.mebImage?.(q.img))).catch(() => []).then((urls) => { c.urls = urls; c.state = urls.length && urls.every(Boolean) ? 'ready' : 'none'; if (mebDlg.open) drawMeb(); });
    return c;
  }
  function drawMeb() {
    const scroll = mebDlg.scrollTop; const sets = R.MEB(); const m = mebState(); const pics = loadPics(mebSet);
    const add = (parent, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent.append(e); return e; };
    const act = (parent, cls, text, fn, id) => { const b = add(parent, 'button', cls, text); b.type = 'button'; if (id) b.dataset.meb = id; b.addEventListener('click', fn); return b; };
    const redraw = () => { save(); drawMeb(); };
    mebDlg.replaceChildren();
    const head = add(mebDlg, 'div', 'meb-head'); add(head, 'h2', '', t('meb.title')).id = 'meb-title';
    act(head, 'ga-button', t('ui.close'), () => mebDlg.close(), 'close');
    const tabs = add(mebDlg, 'div', 'meb-tabs');
    sets.forEach((_, i) => { const b = act(tabs, 'ga-button', `${t('meb.set', { n: i + 1 })}${K.S.meb[i]?.done ? ' ✓' : ''}`, () => { mebSet = i; drawMeb(); mebDlg.scrollTop = 0; }, `set-${i}`); b.setAttribute('aria-pressed', String(i === mebSet)); });
    if (pics.state !== 'ready') {
      add(mebDlg, 'p', 'meb-note', t(pics.state === 'wait' ? 'meb.wait' : 'meb.offline'));
      if (pics.state === 'none') act(mebDlg, 'ga-button', t('meb.reload'), () => { delete mebPics[mebSet]; drawMeb(); }, 'reload');
      return;
    }
    add(mebDlg, 'p', 'meb-note', t('meb.how'));
    const prior = sets[mebSet].map((q) => mebAsked[q.id]); prior.forEach((x, k) => { if (x) m.ans[k] = x.a; });
    if (!m.done && prior.every(Boolean)) m.done = true; // takımın tamamı duraklarda çözülmüş: yalnız sonucu gösterilir
    const res = R.mebResult(mebSet, m.ans);
    sets[mebSet].forEach((q, k) => {
      const card = add(mebDlg, 'div', 'meb-q'); const img = add(card, 'img'); img.src = pics.urls[k]; img.alt = t('meb.no', { n: k + 1 });
      add(card, 'p', 'meb-src', `${t('meb.no', { n: k + 1 })} · ${q.source}, soru ${q.no}`);
      const row = add(card, 'div', 'meb-row');
      for (const x of 'ABCD') {
        const b = act(row, 'ga-button abcd', x, () => { m.ans[k] = x; redraw(); }, `${k}-${x}`);
        const known = m.done || !!prior[k]; // bir soru bir kez yanıtlanır: cevaptan sonra doğru harf de gösterilir
        b.setAttribute('aria-pressed', String(m.ans[k] === x)); b.setAttribute('aria-label', t('meb.pick', { n: k + 1, x })); b.disabled = known;
        if (known && q.answer === x) b.classList.add('key');
      }
      if (prior[k] && !m.tries) add(card, 'p', 'meb-note', t('meb.before'));
      if (!m.done && !prior[k]) return;
      const r = res.rows[k]; const skill = R.LEVELS[r.li].title;
      add(card, 'p', `meb-mark ${r.ok ? 'good' : 'bad'}`, t(r.ok ? 'meb.right' : 'meb.wrong', { skill }));
      if (!r.ok) act(card, 'ga-button', t('meb.repair', { skill }), () => { mebDlg.close(); K.S.unlocked = Math.max(K.S.unlocked, r.li); jump(r.li); }, `repair-${k}`);
    });
    if (!m.done) {
      const b = act(mebDlg, 'ga-button meb-go', t('meb.finish'), () => { m.done = true; m.tries += 1; for (const r of R.mebResult(mebSet, m.ans).rows) if (!mebAsked[r.id]) void bridge.mebSave?.(r.id, r.given, r.ok); redraw(); }, 'finish');
      b.disabled = !sets[mebSet].every((_, k) => m.ans[k]); if (b.disabled) add(mebDlg, 'p', 'meb-note', t('meb.all'));
    } else {
      add(mebDlg, 'p', 'meb-sum', t('meb.sum', { n: sets[mebSet].length, right: res.right }));
      const next = sets.findIndex((_, i) => i !== mebSet && mebLeft(i));
      if (next >= 0) act(mebDlg, 'ga-button meb-go', t('meb.next'), () => { mebSet = next; drawMeb(); mebDlg.scrollTop = 0; }, 'next');
      else add(mebDlg, 'p', 'meb-note', t('meb.none'));
    }
    mebDlg.scrollTop = scroll;
  }
  $('map-close').addEventListener('click', () => mapDlg.close());
  function jump(li) { townView = false; const snap = K.api.snapshot(); if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); render(); } }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  // Kabuk dışında (tek başına açılış, adres parametresi yok): kayıt yalnız bu cihazda; takma kimlik bile tutulmaz
  const LOCAL = !bridge.embedded && !location.search && window.parent === window; const SAVE_KEY = 'masal:G06-01-17:kayit';
  const loadSnap = (snap) => { const cur = K.api.snapshot(); const m = R.migrate(cur, snap); if (m) K.api.restore(m); };
  function save() { if (LOCAL) { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(K.api.snapshot())); } catch { /* özel mod */ } }, 400); return; } if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    if (p.savedSnapshot) { try { loadSnap(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
    render();
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

  // ------------------------------------------------------------ eylem
  function onStep(action) {
    const S = K.S; const id = action.id; lastAction = id;
    if (id.startsWith('key-') || id.startsWith('nudge')) sfx.key();
    townView = false;
    if (/^(cut-(more|less|turn)|pos-(more|less)|d[01]-|tok-|op-|twin-turn|tog-|bld-|deco-|line-|load-)/.test(id)) sfx.tick();
    if (id.startsWith('send-') && !S.lastError) sfx.place();
    if (id.startsWith('spot-')) snd('place-thud', () => tone(300, 0.1, 'triangle', 0.1));
    if ((id === 'cut-go' || (id === 'pos-go' && S.w.cutDone)) && !S.lastError) sfx.snip();
    if ((id === 'rotate' || id === 'twin') && !S.lastError) sfx.stamp();
    if (id === 'lay-row') sfx.lay();
    if (id.startsWith('lot-')) sfx.place();
    // doğru/yanlış sesi ve yazısı yalnız bu eylemin yeni yanıtından doğar (ekranda duran eski yazıdan değil); sınavda hiç yok
    const cue = R.cue(S, id); if (cue === 'bell') sfx.bell(); else if (cue === 'ok') sfx.ok(); else if (cue === 'warn') sfx.warn(); else if (cue === 'saved') sfx.key();
    relay(S.events); save();
  }
  // Sürükleme: tutamaç parmağı izler; en yakın durağa oturur (her adım bir oyun eylemi → kayıt/tekrar oynatma aynı)
  const legalNow = (id) => !!id && K.api.legalActions().some((a) => a.id === id);
  window.addEventListener('pointerdown', (e) => {
    const h = e.target.closest?.('.drag-handle'); const cd = h ? null : e.target.closest?.('.card-drag');
    if (cd && !cd.disabled) { cardDrag = { id: e.pointerId, el: cd, x: e.clientX, y: e.clientY, moved: false }; dragMoved = false; return; }
    const H = h && curModel && curModel.handles[Number(h.dataset.dh)]; if (!H) return;
    e.stopPropagation(); // kamera yörüngesi tutamaç sürüklemesini almaz
    dragging = { id: e.pointerId, i: Number(h.dataset.dh), key: curModel.key, x: e.clientX, y: e.clientY }; dragMoved = false;
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (cardDrag && e.pointerId === cardDrag.id) { // kart parsele (plan kartı atlas sayfasına) taşınır
      if (!cardDrag.moved && Math.hypot(e.clientX - cardDrag.x, e.clientY - cardDrag.y) < 10) return;
      if (!cardDrag.moved) { cardDrag.moved = true; dragMoved = true; cardDrag.l = parseFloat(cardDrag.el.style.left); cardDrag.t = parseFloat(cardDrag.el.style.top); cardDrag.el.classList.add('dragging'); }
      cardDrag.el.style.left = `${cardDrag.l + e.clientX - cardDrag.x}px`; cardDrag.el.style.top = `${cardDrag.t + e.clientY - cardDrag.y}px`; return;
    }
    if (!dragging || e.pointerId !== dragging.id || curModel?.key !== dragging.key || !curModel.handles[dragging.i]) return;
    e.stopPropagation();
    if (!dragMoved && Math.hypot(e.clientX - dragging.x, e.clientY - dragging.y) < 8) return;
    dragMoved = true; const H = curModel.handles[dragging.i]; const r = hot.getBoundingClientRect();
    let best = null; for (const tp of H.track) { const q = project(...tp.pos); const d = Math.hypot(q.x + r.left - e.clientX, q.y + r.top - e.clientY); if (!best || d < best.d) best = { k: tp.k, d }; }
    if (!best) return; let guard = 60;
    if (H.axes) { // köşe tutamacı: eksenler sırayla en yakın durağa yürür (sınır bir sonraki turda açılabilir)
      let moved = true;
      while (moved && guard-- > 0) { moved = false; for (let i = 0; i < H.axes.length; i++) { const h = curModel.handles[dragging.i]; if (curModel.key !== dragging.key || !h?.axes) return; const x = h.axes[i]; if (x.cur === best.k[i]) continue; const id = best.k[i] > x.cur ? x.more : x.less; if (!legalNow(id)) continue; K.api.step(id); render(); if (curModel.handles[dragging.i]?.axes?.[i].cur !== x.cur) moved = true; } }
      return;
    }
    while (guard-- > 0 && curModel.key === dragging.key) { const h = curModel.handles[dragging.i]; if (!h || h.cur === best.k) break; const id = best.k > h.cur ? h.more : h.less; if (!legalNow(id)) break; const was = h.cur; K.api.step(id); render(); if (curModel.handles[dragging.i]?.cur === was) break; }
  });
  const endDrag = (e) => {
    if (dragging && e.pointerId === dragging.id) { dragging = null; if (dragMoved) setTimeout(() => { dragMoved = false; }, 60); }
    if (cardDrag && e.pointerId === cardDrag.id) {
      const q = cardDrag; cardDrag = null; if (!q.moved) return; q.el.classList.remove('dragging'); setTimeout(() => { dragMoved = false; }, 60);
      if (e.type === 'pointerup') {
        let act = null;
        if (q.el.dataset.gaAction) { const D = curModel?.drop; if (D) { const c = [[D[0], D[1]], [D[2], D[1]], [D[0], D[3]], [D[2], D[3]]].map(([x, z]) => project(x, 0.2, z)); const xs = c.map((p) => p.x), ys = c.map((p) => p.y); if (e.clientX > Math.min(...xs) - 30 && e.clientX < Math.max(...xs) + 30 && e.clientY > Math.min(...ys) - 40 && e.clientY < Math.max(...ys) + 20) act = q.el.dataset.gaAction; } }
        else { const b = [...hot.querySelectorAll('.sign')].find((x) => { const r = x.getBoundingClientRect(); return e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 90 && e.clientY < r.bottom + 20; }); act = b && b.dataset.gaAction; }
        if (legalNow(act)) { K.api.step(act); return; }
      }
      reposition();
    }
  };
  window.addEventListener('pointerup', endDrag, true); window.addEventListener('pointercancel', endDrag, true);
  document.addEventListener('click', (e) => {
    if (dragMoved) { dragMoved = false; return; } // sürükleme bırakılınca dokunma sayılmaz
    const rs = e.target.closest('[data-ga-restart]');
    if (rs && !fin.armed) { stopTour(); fin.armed = true; render(); return; } // kasaba silinir: ikinci dokunuş ister
    if (rs) { fin.armed = false; stopTour(); try { if (LOCAL) localStorage.removeItem(SAVE_KEY); } catch { /* özel mod */ } K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || e.target.closest?.('textarea')) return;
    const id = /^[0-9]$/.test(e.key) ? `key-${e.key}` : e.key === 'Backspace' ? 'key-del' : e.key === 'Enter' ? 'check' : null;
    if (id && K.api.legalActions().some((a) => a.id === id)) { e.preventDefault(); K.api.step(id); }
  });
  // Alet kemeri: işlem işaretleri ve süsler defterde değil sahnede, parselin hemen önünde durur
  const belt = $('belt');
  function renderBelt(S, legal) {
    belt.replaceChildren(); belt.className = ''; const ids = new Set(legal.map((a) => a.id));
    if (S.done) { if (!fin.deco) return; belt.className = 'decos'; belt.setAttribute('aria-label', t('ui.decoTitle'));
      [...finSet(), null].forEach((md, k) => { const on = k === fin.kind; const b = button(null, `house${on ? ' on' : ''}`, null, belt); b.setAttribute('aria-label', md ? t(`deco.${md}`) : t('ui.decoRemove')); b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => { fin.kind = k; render(); });
        const src = md && on3d() && V3.api.thumb ? V3.api.thumb(md, 1) : null; if (src) { const im = document.createElement('img'); im.src = src; im.alt = ''; b.append(im); } else { b.textContent = md ? t(`deco.${md}`) : t('ui.decoRemoveShort'); b.classList.add('text'); } });
      return;
    }
    if (townView) return;
    if (S.reveal) {
      if (!S.deco || !S.deco.n) return; belt.className = 'decos'; belt.setAttribute('aria-label', t('ui.decoTitle'));
      themeSet(CT(R.task(S).id)).forEach((md, k) => { const on = k === S.deco.kind; const b = button(on ? null : `deco-${k}`, `house${on ? ' on' : ''}`, null, belt); b.setAttribute('aria-label', t(`deco.${md}`)); b.setAttribute('aria-pressed', String(on));
        const src = on3d() && V3.api.thumb ? V3.api.thumb(md, 1) : null; if (src) { const im = document.createElement('img'); im.src = src; im.alt = ''; b.append(im); } else { b.textContent = t(`deco.${md}`); b.classList.add('text'); } });
      return;
    }
    const st = R.step(S); if (!st || st.kind !== 'expr' || S.placing != null || S.parade) return;
    belt.className = 'ops'; belt.setAttribute('aria-label', t('ui.ops')); const need = R.wantsOperand(S.w.ex);
    for (const o of st.goal === 'side' ? ['x', 'p', 'm', 'd'] : ['x', 'p', 'm', 'h']) { const b = button(`op-${o}`, 'op', R.OP_TR[o], belt); b.disabled = need || !ids.has(`op-${o}`); b.setAttribute('aria-label', t(`op.${o}`)); }
  }
  function render() {
    const S = K.S; const legal = K.api.legalActions();
    if (K.api.status() === 'won' && !fin.seen) { fin.seen = true; if (!FAST && !reduced.matches) setTimeout(() => { if (K.api.status() === 'won' && !fin.deco && fin.i < 0) startTour(); }, 2600); }
    renderHud(S); renderNotebook(S, legal); renderTools(S, legal); renderBelt(S, legal); resize();
    if (belt.className) belt.style.bottom = `${Math.round(innerHeight - $('feedback').getBoundingClientRect().top + 10)}px`;
    curModel = worldModel(S);
    if (!on3d()) last2d = proj2d(curModel);
    if (on3d()) V3.api.update(curModel);
    layoutHotspots(S, curModel);
    // dünyada ± kazığı yoksa (ör. kasa yığını, dikdörtgen olmayan parsel) ± deftere düşer: yasal her eylemin dokunulur hedefi olur
    if (legal.some((a) => a.id === 'nudge-up') && !hot.querySelector('[data-ga-action="nudge-up"]')) {
      const pad = document.querySelector('#notebook .keypad');
      if (pad && !pad.parentNode.querySelector('.pair.nudges')) {
        const pr = document.createElement('div'); pr.className = 'pair nudges'; pad.before(pr);
        button('nudge-down', 'key', '－ 1', pr).setAttribute('aria-label', t('ui.nudgeDown'));
        button('nudge-up', 'key', '＋ 1', pr).setAttribute('aria-label', t('ui.nudgeUp'));
      }
    }
    dirty = true;
  }
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else { lastAction = null; townView = false; } scheduleRender(); });
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: 'G06-01-17', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  if (LOCAL) { try { const raw = localStorage.getItem(SAVE_KEY); if (raw) loadSnap(JSON.parse(raw)); } catch { /* bozuk kayıt: baştan */ } }
  addEventListener('resize', () => { resize(); render(); });
  resize(); render(); setViewAttr();
  window.__G17__ = { view: () => (on3d() ? '3d' : '2d'), stats: () => (V3.api ? V3.api.stats() : null), ready: () => (V3.api ? V3.api.ready : Promise.resolve()), reason: () => V3.reason, model: () => curModel, screen: (x, y, z) => { const q = project(x, y, z); return [q.x, q.y]; }, cam: () => (V3.api && V3.api.debug ? V3.api.debug() : null),
    // Test/kanıt yardımcısı: bir göreve (ve isteğe bağlı adıma) doğrudan git — kilit açar, önceki adımları çözücüyle oynar
    goTask(tid, si = 0) { const li = R.LEVELS.findIndex((l) => l.taskIds.includes(tid)); if (li < 0) return null; const s = K.api.snapshot(); s.unlocked = R.LEVELS.length; if (!R.jumpTo(s, li, s.tasks[R.LEVELS[li].id].findIndex((x) => x.id === tid))) return null; K.api.restore(s);
      for (let n = 0; n < 120 && K.S.si < si && R.task(K.S).id === tid; n++) { const a = R.solve(K.api.snapshot(), 1)[0]; if (!a) break; K.api.step(a); }
      return { task: R.task(K.S).id, step: R.step(K.S).id, kind: R.step(K.S).kind, act: R.step(K.S).act || null }; } };
  start3d();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    if (dirty) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
