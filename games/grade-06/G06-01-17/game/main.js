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
  const audio = window.MasalAudio && window.AUDIO_MANIFEST && !FAST ? window.MasalAudio.create({ base: 'assets/audio/', manifest: window.AUDIO_MANIFEST, muted }) : null;
  const snd = (name, fb) => { if (muted || FAST) return; if (audio) audio.play(name); else if (fb) fb(); };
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
  const ambience = () => { if (!audio) return; const want = !muted && !reduced.matches; if (want !== ambOn) { audio.loop('ambience-town', want); ambOn = want; } };
  window.addEventListener('pointerdown', () => ambience(), { once: true, passive: true });
  // Sesli okuma (Türkçe TTS): görev metni ve adım istemi; ses kapalıyken okumaz
  const speak = (text) => { try { if (muted || !('speechSynthesis' in window) || !text) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = 0.95; const v = speechSynthesis.getVoices().find((x) => /^tr/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch { /* TTS yoksa sessiz */ } };
  const muteBtn = $('mute');
  const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn'); };
  muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); if (audio) audio.setMuted(muted); if (muted && 'speechSynthesis' in window) speechSynthesis.cancel(); ambience(); });
  syncMute();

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
  // Kesim seçeneği metni → çizgiler (metre). Çözülemeyen seçenek (ör. "Kesmeden 12 × 8") dünyada tabela olur.
  function cutLines(text, p) {
    const n = (s) => Number(s);
    let m;
    if ((m = text.match(/İki dikey kesim \((\d+) m ve (\d+) m\)/))) return [[[n(m[1]), 0], [n(m[1]), p.h]], [[n(m[2]), 0], [n(m[2]), p.h]]];
    if ((m = text.match(/dikey kesim \((?:soldan )?(\d+) m\)/i))) return [[[n(m[1]), 0], [n(m[1]), p.h]]];
    if ((m = text.match(/yatay kesim \(alttan (\d+) m\)/i))) return [[[0, p.h - n(m[1])], [p.w, p.h - n(m[1])]]];
    if (/Ortadan dikey/.test(text)) return [[[p.w / 2, 0], [p.w / 2, p.h]]];
    if (/Çapraz/.test(text)) return [[[0, p.h], [p.w - (p.nw || 0), 0]]];
    return null;
  }
  // Kesimle oluşan parçalar (doğru seçenek): dikey/yatay çizgilere göre bölge
  function piecesOf(lines, sh) {
    const xs = lines.filter(([a, b]) => a[0] === b[0]).map(([a]) => a[0]).sort((a, b) => a - b);
    const ys = lines.filter(([a, b]) => a[1] === b[1]).map(([a]) => a[1]).sort((a, b) => a - b);
    const bx = [0, ...xs, sh.bw], by = [0, ...ys, sh.bh]; const out = [];
    for (let i = 0; i + 1 < bx.length; i++) for (let j = 0; j + 1 < by.length; j++) {
      const r = [bx[i], by[j], bx[i + 1], by[j + 1]];
      const cells = []; // parçayı şeklin içinde kalan dikdörtgen hücre şeridine indir
      const cr = clipRect(sh, r); if (cr || inside(sh.poly, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2)) out.push(cr || r);
      void cells;
    }
    return out;
  }
  function clipRect(sh, r) { // dikdörtgenin şekil içindeki kısmı (çentik dışı) — L/U için
    if (!sh.notch) return null;
    const [a, b, c, d] = sh.notch; const [x0, y0, x1, y1] = r;
    if (x0 >= a && x1 <= c && y0 >= b && y1 <= d) return null; // tamamen çentikte
    if (x0 >= a && x1 <= c && y0 < d && y1 > d) return [x0, d, x1, y1];
    // yatay kesim: parça çentiğin yüksekliği içindeyse çentik yanından kırpılır (yol parçaya katılmaz)
    if (y0 >= b && y1 <= d && x0 < a && x1 > a && x1 <= c) return [x0, y0, a, y1];
    if (y0 >= b && y1 <= d && x1 > c && x0 < c && x0 >= a) return [c, y0, x1, y1];
    return null;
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
  function layoutFor(T, rot = false) {
    const ck = rot ? `${T.id}:rot` : T.id;
    if (layoutCache.has(ck)) return layoutCache.get(ck);
    const c = CT(T.id);
    // döndürülmüş parsel: kenarlar yer değiştirir (öğrencinin ⟳ eylemi dünyada gerçekten çevirir)
    const ent = Object.entries(c.plots || {}).map(([id, p]) => [id, rot && p.shape === 'rect' ? { ...p, w: p.h, h: p.w } : p]);
    const karo = T.steps.find((s) => s.karo);
    const ladder = T.steps.find((s) => s.from && s.to) || (T.steps.some((s) => s.act === 'ladder') ? { from: 'm²', to: 'dm²' } : null);
    let items = ent.map(([id, p]) => ({ id, p, sh: shapeOf(p) }));
    let kind = items.length ? 'plots' : karo ? 'karo' : ladder ? 'ladder' : T.steps.some((s) => s.kind === 'verdict') ? 'tower' : T.steps.some((s) => s.kind === 'sort') ? 'atlas' : 'desk';
    if (!items.length && karo) items = Array.from({ length: Math.min(4, karo.count) }, (_, k) => ({ id: `f${k}`, p: { shape: 'rect', w: karo.rows, h: karo.rows, unit: karo.small, frame: true, big: karo.big }, sh: shapeOf({ shape: 'rect', w: karo.rows, h: karo.rows }) }));
    const gap = 3; let x = 0; let maxH = 0;
    for (const it of items) { it.ox = x; x += it.sh.bw + gap * Math.max(1, it.sh.bw / 12); maxH = Math.max(maxH, it.sh.bh); }
    const totalW = Math.max(1, x - gap * Math.max(1, (items.at(-1)?.sh.bw || 12) / 12));
    const ext = Math.max(totalW, maxH * 1.25, 1);
    const scale = items.length ? Math.min(1.1, 12 / ext) : 1;
    for (const it of items) { it.oy = (maxH - it.sh.bh) / 2; it.toW = (mx, my) => [(it.ox + mx - totalW / 2) * scale, (it.oy + my - maxH / 2) * scale]; }
    const half = items.length ? { x: (totalW / 2) * scale, z: (maxH / 2) * scale } : kind === 'ladder' ? { x: 5.6, z: 1.6 } : { x: 3, z: 2.2 };
    const L = { id: T.id, kind, items, scale, half, ladder, karo, context: c.context, transfer: c.context !== 'kasaba' };
    layoutCache.set(ck, L);
    return L;
  }

  // ------------------------------------------------------------ dünya modeli
  const COL = { soil: '#d9b27c', grass: '#4fae45', a: '#f2cf6a', b: '#8fcbea', hot: '#ffd84d', warn: '#e4685a', spill: '#7fcf4a', water: '#3e9ad6', frame: '#f4ead2', ghost: '#9fd36a' };
  function worldModel(S) {
    const lv = R.level(S);
    const M = { exam: lv.part === 'exam', section: SECTION(lv), regions: [], tapes: [], fences: [], stakes: [], props: [], labels: [], buttons: [], built: S.built.length, cheer: S.okSteps || 0, counting: false, tapRow: null, key: '' };
    if (S.done || M.exam) return M;
    if (S.placing) return townModel(S, M);
    const T = R.task(S); const st = R.step(S); const L = layoutFor(T, (st.rotate && S.w.rot) || T.steps.slice(0, S.si).some((x) => x.rotate)); const c = CT(T.id);
    M.key = `${T.id}:${st.id}`; M.layout = L.id; M.transfer = L.transfer;
    const before = T.steps.slice(0, S.si);
    const e = S.lastError?.code || null;
    const ids = new Set(K.api.legalActions().map((a) => a.id));
    const W = (it, mx, my) => it.toW(mx, my);
    const P = (it, pts) => pts.map(([x, y]) => W(it, x, y));
    const reg = (it, pts, state, o = {}) => M.regions.push({ poly: P(it, pts), holes: o.holes ? o.holes.map((h) => P(it, h)) : [], state, lift: o.lift || 0, key: o.key || `${it.id}:${state}`, drop: !!o.drop, water: state === 'water' });
    const label = (text, xzy, cls = '') => M.labels.push({ text, pos: [xzy[0], xzy[2], xzy[1]], cls }); // W() → [x,z]; + y
    const label3 = (text, pos, cls = '') => M.labels.push({ text, pos, cls }); // [x,y,z]
    const btn = (action, text, pos, cls, extra = {}) => { if (ids.has(action)) M.buttons.push({ action, text, pos, cls, ...extra }); };
    const doneKinds = new Set(before.map((s) => s.kind));
    const filled = before.some((s) => s.kind === 'number' && s.act !== 'ladder' && !s.karo) || before.some((s) => s.kind === 'tile');
    const cutDone = before.find((s) => s.cut);
    const sheared = before.some((s) => s.shear); const twinned = before.some((s) => s.kind === 'twin');

    // -------- merkez: parseller / karo çerçeveleri
    for (const it of L.items) {
      const sh = it.sh; const p = it.p;
      const base = { holes: sh.hole ? [sh.hole] : [] };
      // Ters Parsel: bilinmeyen kenar gizli; parsel yalnız yazılan uzunluk kadar uzar (gerçek ölçü görünmez)
      const rz = st.kind === 'number' && st.act === 'resize' && L.items.length === 1 && p.shape === 'rect' ? (Number(st.expect) === p.h ? 'h' : Number(st.expect) === p.w ? 'w' : null) : null;
      if (rz) {
        const v = Math.min(Number(S.w.value) || 0, 40); const known = rz === 'h' ? p.w : p.h;
        const tw = rz === 'h' ? p.w : Math.max(v, 0.4), th = rz === 'h' ? Math.max(v, 0.4) : p.h; const tsh = shapeOf({ shape: 'rect', w: tw, h: th });
        reg(it, tsh.poly, e === 'E_INVERSE' ? 'warn' : v ? 'a' : 'soil', { key: `${it.id}:resize` });
        if (v) M.grid = (M.grid || []).concat(gridLines(tsh).map(([a, b]) => [...W(it, ...a), ...W(it, ...b)]));
        label(rz === 'w' ? `${v || '?'} m` : `${p.w} ${p.unit}`, [...W(it, tw / 2, th + 0.7), 0.2], rz === 'w' ? 'order' : '');
        label(rz === 'h' ? `${v || '?'} m` : `${p.h} ${p.unit}`, [...W(it, -0.9, th / 2), 0.2], rz === 'h' ? 'order' : '');
        label(t('ui.areaFixed', { a: R.plotArea(p), k: known }), [...W(it, tw / 2, -1.0), 0.4], 'order');
        const edge = rz === 'h' ? W(it, p.w + 1.0, th) : W(it, tw, p.h + 1.4);
        btn('nudge-up', '＋', [edge[0] + 1.3, 0.3, edge[1]], 'nudge'); btn('nudge-down', '－', [edge[0] - 1.3, 0.3, edge[1]], 'nudge');
        continue;
      }
      reg(it, sh.poly, p.frame ? 'frame' : 'soil', { ...base, key: `${it.id}:base` });
      if (sh.hole) reg(it, sh.hole, 'water', { key: `${it.id}:water` });
      // çentik = parselden alınmış yol parçası: asfalt olarak görünür (metindeki "yol olmuş" dünyada da var)
      if (sh.notch && !p.frame) { const [a, b2, c2, d] = sh.notch; reg(it, [[a, b2], [c2, b2], [c2, d], [a, d]], 'road', { key: `${it.id}:notch` }); }
      M.grid = (M.grid || []).concat(gridLines(sh).map(([a, b]) => [...W(it, ...a), ...W(it, ...b)]));
      // ölçü etiketleri
      const u = p.frame ? (p.unit === 'dm' ? '1 dm' : `1 ${p.unit}`) : null;
      if (p.frame) { label(`1 ${p.big}`, [...W(it, sh.bw / 2, sh.bh + 0.9), 0.2]); label(`1 ${p.big}`, [...W(it, -0.9, sh.bh / 2), 0.2]); label(t('ui.smallTile', { u }), [...W(it, 0.5, -0.8), 0.2], 'in'); }
      else if (p.shape === 'para') { label(`${p.b} ${p.unit}`, [...W(it, p.b / 2, p.h + 0.6), 0.2]); label(`${p.s} ${p.unit}`, [...W(it, sh.o / 2 - 0.6, p.h / 2), 0.2], 'slant'); if (doneKinds.has('choice') || st.kind !== 'choice' || !st.obj) M.stakes.push({ from: W(it, sh.o, 0), to: W(it, sh.o, p.h), state: 'height' }), label(`${p.h} ${p.unit}`, [...W(it, sh.o + 0.7, p.h / 2), 0.2], 'h'); }
      else if (p.shape === 'tri') { label(`${p.b} ${p.unit}`, [...W(it, p.b / 2, p.h + 0.6), 0.2]); M.stakes.push({ from: W(it, sh.apex, 0), to: W(it, sh.apex, p.h), state: 'height' }); label(`${p.h} ${p.unit}`, [...W(it, sh.apex + 0.7, p.h * 0.55), 0.2], 'h'); if (Array.isArray(p.s)) { label(`${p.s[0]} ${p.unit}`, [...W(it, sh.apex / 2 - 0.7, p.h / 2), 0.2], 'slant'); label(`${p.s[1]} ${p.unit}`, [...W(it, (sh.apex + p.b) / 2 + 0.7, p.h / 2), 0.2], 'slant'); } }
      else {
        label(`${p.w} ${p.unit}`, [...W(it, sh.bw / 2, sh.bh + 0.7), 0.2]);
        label(`${p.h} ${p.unit}`, [...W(it, -0.9, sh.bh / 2), 0.2]);
        if (sh.notch) { const [a, b2, c2, d] = sh.notch; label(`${c2 - a} ${p.unit}`, [...W(it, (a + c2) / 2, d - 0.55), 0.2], 'in'); label(`${d - b2} ${p.unit}`, [...W(it, a - 0.5, d / 2), 0.2], 'in'); }
        if (sh.hole) { const [[hx, hy], [hx2], , [, hy2]] = sh.hole; label(`${hx2 - hx} ${p.unit}`, [...W(it, (hx + hx2) / 2, hy2 + 0.45), 0.2], 'in'); label(`${hy2 - hy} ${p.unit}`, [...W(it, hx - 0.55, (hy + hy2) / 2), 0.2], 'in'); }
      }
      // tamamlanmış adımların kalıcı etkisi
      if (twinned && p.shape === 'tri') reg(it, [[sh.apex, 0], [p.b + sh.apex, 0], [p.b, p.h]], 'b', { lift: 0.02, key: `${it.id}:twin`, drop: true });
      if (sheared && p.shape === 'para') { reg(it, [[sh.o, 0], [sh.o + p.b, 0], [sh.o + p.b, p.h], [sh.o, p.h]], 'a', { lift: 0.03, key: `${it.id}:rect`, drop: true }); }
      if (cutDone && !filled) { const opt = cutDone.options.find((o) => o.correct); const cm = S.cutMade && S.cutMade.tid === T.id ? S.cutMade : null; const ln = cm ? [cm.dir === 'v' ? [[cm.at, 0], [cm.at, p.h]] : [[0, cm.at], [p.w, cm.at]]] : cutLines(opt.text, p); if (ln) piecesOf(ln, sh).forEach((r, k) => reg(it, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], k % 2 ? 'b' : 'a', { lift: 0.02, key: `${it.id}:piece${k}` })); }
      if (filled && !p.frame) reg(it, sh.poly, 'grass', { holes: sh.hole ? [sh.hole] : [], lift: 0.05, key: `${it.id}:grass`, drop: true });
    }
    const it0 = L.items[0];
    // -------- adım
    // nesneler parselin önünde bir sıra (kameraya yakın, kartlar okunur); 4'ten çoksa iki sıra
    // tek sıra: kartlar alt alta binmez (fitCards genişliği paylaştırır)
    const yard = (n, k) => { const sp = n > 3 ? 3.8 : 4.4; return [-((n - 1) * sp) / 2 + k * sp, L.half.z + 2.4]; };
    const cardY = 1.9;
    if (st.kind === 'tile') {
      M.tapRow = S.w.rows; M.counting = true;
      for (const it of L.items) for (let r = 0; r < S.w.rows; r++) reg(it, [[0, r], [it.sh.bw, r], [it.sh.bw, r + 1], [0, r + 1]], 'grass', { lift: 0.05, key: `${it.id}:row${r}`, drop: true });
      if (it0) { const pos = W(it0, it0.sh.bw / 2, S.w.rows + 0.5); btn('lay-row', t(st.karo ? 'ui.layTiles' : 'ui.layRow'), [pos[0], 0.3, pos[1]], 'row-btn', { prompt: S.served ? '' : (S.w.rows === (st.pre || 0) ? 'lay-row' : 'lay') }); }
      if (it0 && S.w.rows) label(t('ui.counter', { r: S.w.rows, c: st.perRow, a: S.w.rows * st.perRow }), [...W(it0, it0.sh.bw / 2, -0.9), 0.4], 'order');
    } else if (st.kind === 'number') {
      M.counting = !!it0 && st.act !== 'ladder';
      const v = S.w.value;
      if (st.karo && it0) for (const it of L.items) reg(it, it.sh.poly, e === 'E_UNIT_LENGTH' ? 'soil' : 'grass', { lift: 0.05, key: `${it.id}:full` });
      if (st.karo && e === 'E_UNIT_LENGTH' && it0) reg(it0, [[0, 0], [it0.sh.bw, 0], [it0.sh.bw, 1], [0, 1]], 'warn', { lift: 0.06, key: 'e:row' });
      if (L.ladder && (st.act === 'ladder' || st.from)) ladderModel(M, L, st, v, e);
      else if (st.act === 'crate' && it0) crateModel(M, L, st, v, e, it0);
      else if (it0 && !st.karo && st.act !== 'resize') label(v ? t('ui.orderVal', { v, u: st.to || '' }) : t('ui.orderEmpty'), [...W(it0, it0.sh.bw / 2, -1.2), 0.6], 'order big');
    } else if (st.kind === 'choice' && st.drag && it0) {
      // Kesim Bandı: tek şerit; tutamaç kenar boyunca 1 m ızgaraya oturarak sürüklenir, uzunluk okunur; ✂ ile kesilir
      const sh = it0.sh; const p = it0.p; const c = S.w.cut; const bad = e === 'E_BAD_CUT' || !!e;
      const line = (dir, at) => (dir === 'v' ? [[at, 0], [at, p.h]] : [[0, at], [p.w, at]]);
      for (const [a2, b2] of clip(sh, ...line(c.dir, c.at))) M.tapes.push({ a: W(it0, ...a2), b: W(it0, ...b2), state: bad ? 'bad' : 'hot', action: null });
      const hp = c.dir === 'v' ? W(it0, c.at, p.h + 0.9) : W(it0, p.w + 1.0, c.at);
      const max = (c.dir === 'v' ? p.w : p.h) - 1;
      const track = []; for (let k = 1; k <= max; k++) { const q = c.dir === 'v' ? W(it0, k, p.h + 0.9) : W(it0, p.w + 1.0, k); track.push({ k, pos: [q[0], 0.3, q[1]] }); }
      M.drag = { less: 'cut-less', more: 'cut-more', cur: c.at, track };
      btn('cut-go', '✂', [hp[0], 0.3, hp[1]], `cut-btn drag-handle${bad ? ' bad' : ''}`, { aria: t('ui.cutGo'), tag: c.dir === 'v' ? t('ui.cutFromLeft', { n: c.at }) : t('ui.cutFromBottom', { n: p.h - c.at }) });
      const st2 = c.dir === 'v' ? [W(it0, c.at - 1.5, p.h + 1.9), W(it0, c.at + 1.5, p.h + 1.9)] : [W(it0, p.w + 2.4, c.at + 1.3), W(it0, p.w + 2.4, c.at - 1.3)]; // oklar tutamacın hemen yanında
      btn('cut-less', c.dir === 'v' ? '◀' : '▲', [st2[0][0], 0.3, st2[0][1]], 'nudge', { aria: t('ui.cutLess') });
      btn('cut-more', c.dir === 'v' ? '▶' : '▼', [st2[1][0], 0.3, st2[1][1]], 'nudge', { aria: t('ui.cutMore') });
      const tp = W(it0, -1.6, -0.6); btn('cut-turn', t('ui.cutTurn'), [tp[0], 0.3, tp[1]], 'sign small', { aria: t('ui.cutTurn') });
    } else if (st.kind === 'choice' && st.rotate && !S.w.rot && it0) {
      const q = W(it0, it0.p.w + 1.2, it0.p.h / 2); btn('rotate', t('ui.rotate'), [q[0], 0.3, q[1]], 'sign small', { aria: t('ui.rotate') });
    } else if (st.kind === 'choice' && st.cut && it0) {
      const sh = it0.sh; const opts = st.options; let k = 0; const usedH = [];
      for (const o of opts) {
        const ln = cutLines(o.text, it0.p); const off = S.w.off.includes(o.id);
        if (!ln) { M.props.push({ key: `${T.id}:${o.id}`, model: 'sign', pos: yard(opts.filter((x) => !cutLines(x.text, it0.p)).length, k++), s: 1.2, state: off ? 'bad' : 'idle', action: `pick-${o.id}`, text: o.text, anim: 'light' }); continue; }
        const segs = ln.flatMap(([a, b]) => clip(sh, a, b));
        for (const [a, b] of segs) M.tapes.push({ a: W(it0, ...a), b: W(it0, ...b), state: off ? 'bad' : 'idle', action: off ? null : `pick-${o.id}` });
        const pts = segs.flat(); const lo = pts.reduce((m, q) => (q[1] > m[1] ? q : m)), hi = pts.reduce((m, q) => (q[1] < m[1] ? q : m));
        const cand = [W(it0, lo[0], lo[1]), W(it0, hi[0], hi[1] - 0.2)]; // önce kameraya yakın uç; çakışırsa öbür uç (tutamaçlar üst üste binmez)
        const hp = cand.find((c) => !usedH.some((u) => Math.hypot(u[0] - c[0], u[1] - c[1]) < 1.6)) || cand[0]; usedH.push(hp);
        btn(`pick-${o.id}`, '✂', [hp[0], 0.3, hp[1] + 0.35], `cut-btn${off ? ' bad' : ''}`, { aria: o.text, tag: o.text.replace(/\s*\(.*\)/, '').length > 22 ? o.text : o.text });
      }
    } else if (st.kind === 'choice' && st.shear && it0) {
      const sh = it0.sh; const p = it0.p;
      M.stakes.push({ from: W(it0, 0, p.h), to: W(it0, sh.o, 0), state: S.w.off.includes('egik') ? 'bad' : 'cand' });
      const a = W(it0, sh.o, p.h + 0.2), b = W(it0, sh.o / 2, p.h / 2);
      btn('pick-dik', t('ui.shearHeight'), [a[0], 0.3, a[1] + 0.8], 'sign small');
      btn('pick-egik', t('ui.shearSlant'), [b[0] - 1.6, 0.3, b[1]], 'sign small');
    } else if (st.kind === 'choice' && st.inspect) {
      st.options.forEach((o, k) => {
        const sl = st.slips.find((x) => x.by === o.text);
        const pos = yard(2, k);
        M.props.push({ key: `${T.id}:${st.id}:${o.id}`, model: 'platform', pos, s: 0.8, state: S.w.off.includes(o.id) ? 'bad' : 'idle', action: `pick-${o.id}`, text: `${sl.by} · ${t('ui.slip')}\n${sl.work}\n= ${sl.value}`, anim: 'light', card: 'slip', who: o.id });
      });
      M.inspect = true;
    } else if (st.kind === 'choice') {
      const ob = OBJ[st.obj] || { m: 'sign', anim: 'light', s: 1.2 };
      st.options.forEach((o, k) => {
        const model = Array.isArray(ob.m) ? ob.m[k % ob.m.length] : ob.m;
        M.props.push({ key: `${T.id}:${st.id}:${o.id}`, model, pos: yard(st.options.length, k), s: ob.s, state: S.w.off.includes(o.id) ? 'bad' : 'idle', action: `pick-${o.id}`, text: o.text, anim: ob.anim });
      });
      if (L.kind === 'ladder') ladderModel(M, L, { from: L.ladder.from, to: L.ladder.to, value: L.ladder.value }, '', null, true);
    } else if (st.kind === 'multi') {
      st.options.forEach((o, k) => M.props.push({ key: `${T.id}:${st.id}:${o.id}`, model: st.claim ? 'platform' : 'sign', pos: yard(st.options.length, k), s: st.claim ? 0.9 : 1.2, state: S.w.sel.includes(o.id) ? 'on' : 'idle', action: `tog-${o.id}`, text: o.text, anim: 'light', toggle: true }));
      if (st.claim) label3(C.claims[st.claim], [0, 2.6, -L.half.z - 1.6], 'claim');
    } else if (st.kind === 'verdict') {
      ['her_zaman', 'bazen', 'hicbir_zaman'].forEach((v, k) => M.props.push({ key: `${T.id}:${st.id}:${v}`, model: 'light-square', pos: yard(3, k), s: 2.2, state: S.w.off.includes(v) ? 'bad' : 'idle', action: `ver-${v}`, text: t(`verdict.${v}`), anim: 'light', lamp: true }));
      label3(st.text, [L.half.x + 3.0, 4.4, -4.6], 'claim');
      M.tower = true;
    } else if (st.kind === 'sort') {
      st.bins.forEach((b, k) => M.props.push({ key: `${T.id}:${st.id}:${b.id}`, model: 'sign', pos: yard(st.bins.length, k), s: 1.3, state: 'idle', action: `bin-${b.id}`, text: b.label, anim: 'light' }));
      const cur = st.items[S.w.idx]; if (cur) label3(t('ui.planCard', { x: cur.text }), [-L.half.x - 1.2, 2.2, L.half.z + 1.0], 'claim');
    } else if (st.kind === 'twin' && it0) {
      const a = W(it0, it0.sh.apex + it0.p.b / 2, -0.4);
      btn('twin', t('ui.twin'), [a[0], 0.4, a[1]], 'row-btn');
      reg(it0, [[it0.sh.apex, 0], [it0.p.b + it0.sh.apex, 0], [it0.p.b, it0.p.h]], 'ghost', { lift: 0.4, key: `${it0.id}:twinGhost` });
    }
    // -------- hata → dünya (SPEC §5)
    if (e) errorWorld(M, L, st, e, S);
    // -------- karakterler: Ayla etkin alanın önünde; Sarı/Mavi Kask tanılamada fişlerinin yanında, yoksa avluda
    const hasRow = M.props.some((p) => p.action);
    const front = hasRow ? 0.4 : L.half.z + 1.2;
    const insp = M.inspect ? M.props.filter((p) => p.who) : [];
    const rx = hasRow ? Math.max(L.half.x, ...M.props.map((p) => p.pos[0])) + 1.6 : L.half.x + 1.3;
    M.chars = { ayla: [-L.half.x - 1.3, front], sari: [rx, front - 0.6], mavi: [rx + 1.2, front + 0.2] };
    for (const p of insp) M.chars[p.who] = [p.pos[0] + (p.pos[0] < 0 ? -0.9 : 0.9), p.pos[1] - 0.4]; // işçi kendi fişinin (masasının) arkasında
    const pick = st.kind === 'choice' && !st.cut ? M.props.find((p) => p.state === 'bad') : null;
    if (pick && pick.anim === 'walk') M.chars.ayla = [pick.pos[0] - 1.2, pick.pos[1] + 0.6];
    // -------- sınır kutusu (kamera çerçevesi)
    const xs = [-L.half.x - 1.6, L.half.x + 1.2]; const zs = [-L.half.z - 1.0, L.half.z + 2.0];
    for (const p of M.props) { xs.push(p.pos[0] + 1.2); zs.push(p.pos[1] - 1.6, p.pos[1] + 1.0); }
    const cardsH = M.props.filter((p) => p.action && p.text).map((p) => p.text.split('\n').reduce((n, ln) => n + Math.max(1, Math.ceil(ln.length / 19)), 0) * 23 + 26);
    M.padBottom = cardsH.length ? Math.min(Math.round(box.h * 0.36), Math.max(...cardsH)) : 0; // kart şeridi için alt boşluk (px), kısa ekranda sınırlı
    for (const c of Object.values(M.chars)) { xs.push(c[0] - 0.8, c[0] + 0.8); zs.push(c[1] + 0.6); }
    M.streetZ = -L.half.z - 2.7; if (!L.transfer && !hasRow) zs.push(M.streetZ + 0.2); // sokak (yapılan evler) görünsün
    M.bounds = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    M.focus = [0, 0];
    // metin↔dünya: kaplama ve boşluk malzemesi görevin anlattığı şeydir (halı, parke, minder…), hep çim değil
    const q = `${c.question || ''} ${c.title || ''}`;
    const surf = /halı/i.test(q) ? 'carpet' : /parke/i.test(q) ? 'parquet' : /fayans|seramik|karo/i.test(q) && !/çim/i.test(q) ? 'tiles' : null;
    const holeS = /minder/i.test(q) ? 'mat' : /kum/i.test(q) ? 'sand' : /beton|kulübe|bina/i.test(q) && !/gölet|havuz/i.test(q) ? 'frame' : null;
    for (const r of M.regions) { if (surf && (r.state === 'grass' || r.state === 'ghost')) r.state = r.state === 'ghost' ? 'ghost' : surf; if (holeS && r.water) { r.state = holeS; r.water = false; } }
    M.surface = surf || 'grass';
    return M;
  }
  function ladderModel(M, L, st, v, e, quiet) {
    const chain = [st.from, st.to].includes('km²') ? ['km²', 'm²'] : ['m²', 'dm²', 'cm²', 'mm²'];
    const n = chain.length; const iFrom = chain.indexOf(st.from), iTo = chain.indexOf(st.to);
    chain.forEach((u, k) => {
      const x = -((n - 1) * 2.6) / 2 + k * 2.6; const hgt = (n - k) * 0.4;
      M.props.push({ key: `lad:${u}`, model: 'block', pos: [x, 0], s: 1, sy: hgt, state: k === iFrom ? 'on' : 'idle', text: null, step: true });
      M.labels.push({ text: u, pos: [x, hgt + 0.35, 0.9], cls: 'unit' });
      if (k < n - 1) M.labels.push({ text: chain[k + 1] === 'm²' && u === 'km²' ? '× 1 000 000' : '× 100', pos: [x + 1.3, hgt + 0.2, -0.6], cls: 'in' });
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
  const TOWN_HOUSES = ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-h', 'building-type-k', 'building-type-o'];
  const lotPos = (k) => [-18 + (k % 9) * 4.5, -10.5 + Math.floor(k / 9) * 7];
  function townModel(S, M) {
    M.key = `town:${S.town.length}`; M.layout = 'town'; M.transfer = true; M.town = true;
    const ids = new Set(K.api.legalActions().map((a) => a.id));
    const sq = (x, z, w, h) => [[x - w / 2, z - h / 2], [x + w / 2, z - h / 2], [x + w / 2, z + h / 2], [x - w / 2, z + h / 2]];
    for (let r = 0; r < 4; r++) M.regions.push({ poly: sq(0, -10.5 + r * 7 + 3.5, 42, 1.3), holes: [], state: 'road', lift: 0, key: `town:road${r}`, drop: false });
    for (let k = 0; k < 36; k++) {
      const [x, z] = lotPos(k); const b = S.town.find((q) => q.lot === k);
      M.regions.push({ poly: sq(x, z, 3.2, 3.2), holes: [], state: b ? 'grass' : 'soil', lift: 0, key: `town:lot${k}`, drop: false });
      if (b) M.props.push({ key: `house${k}`, model: TOWN_HOUSES[b.n % TOWN_HOUSES.length], pos: [x, z], s: 2.6, state: 'idle', text: null, anim: 'drop' });
      else if (ids.has(`lot-${k}`)) M.buttons.push({ action: `lot-${k}`, text: '＋', pos: [x, 0.3, z], cls: 'lot-btn', aria: t('ui.lot', { k: k + 1 }) });
    }
    const lv = R.LEVELS.find((l) => l.id === S.placing.levelId);
    void lv;
    M.chars = { ayla: [-19.5, 8.5] };
    // kamera yalnız etkin bölgeyi (binalar + açık arsalar) çerçeveler: arsalar ekranda büyük ve ayrık kalır; kasaba büyüdükçe görüş genişler
    const act = []; for (let k = 0; k < 36; k++) if (ids.has(`lot-${k}`) || S.town.some((q) => q.lot === k)) act.push(lotPos(k));
    const xs = act.map((q) => q[0]), zs = act.map((q) => q[1]);
    M.bounds = [Math.min(...xs) - 4.5, Math.min(...zs) - 4, Math.max(...xs) + 4.5, Math.max(...zs) + 3.5]; M.padBottom = 0; M.focus = [0, 0]; M.streetZ = -30;
    M.chars = { ayla: [Math.min(...xs) - 3, Math.max(...zs) + 1.5] };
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
    const sh = it?.sh; const p = it?.p;
    const wrongProp = M.props.find((q) => q.state === 'bad');
    M.errorCode = e;
    if (it) { const q = W(sh.bw / 2, sh.bh / 2); M.labels.push({ text: t(`world.${e}`), pos: [q[0], 1.3, q[1]], cls: 'bad big' }); }
    else M.labels.push({ text: t(`world.${e}`), pos: [0, 2.8, 1.5], cls: 'bad big' });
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
        if (p.shape === 'para') M.stakes.push({ from: W(0, p.h), to: e === 'E_HEIGHT_PAIR' ? W(sh.o * 2, -p.h) : W(sh.o, 0), state: 'bad' });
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
    const b = M.bounds || [-8, -6, 8, 6]; const s = Math.min(box.w / (b[2] - b[0] + 2), box.h / (b[3] - b[1] + 2));
    return { s, ox: box.x + box.w / 2 - ((b[0] + b[2]) / 2) * s, oy: box.y + box.h / 2 - ((b[1] + b[3]) / 2) * s };
  }
  function project(x, y, z) { if (on3d()) return V3.api.project(x, y, z); const m = last2d || { s: 20, ox: box.w / 2, oy: box.h / 2 }; return { x: m.ox + x * m.s, y: m.oy + z * m.s - y * m.s * 0.4 }; }

  // ------------------------------------------------------------ 2D yedek çizim
  function drawWorld(now) {
    const S = K.S; const M = curModel || worldModel(S);
    if (on3d()) { g.clearRect(0, 0, innerWidth, innerHeight); return; }
    g.fillStyle = M.exam ? '#fbf7ee' : '#9ccc78'; g.fillRect(0, 0, innerWidth, innerHeight);
    if (M.exam || S.done) return;
    const m = last2d = proj2d(M);
    const pt = ([x, z]) => [m.ox + x * m.s, m.oy + z * m.s];
    for (const r of M.regions) { g.beginPath(); r.poly.forEach((q, i) => { const [a, b] = pt(q); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.closePath(); for (const h of r.holes) { h.forEach((q, i) => { const [a, b] = pt(q); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.closePath(); } g.fillStyle = COL[r.state] || COL.soil; g.fill('evenodd'); }
    g.strokeStyle = '#00000033'; g.lineWidth = 1; for (const [a, b, c2, d] of M.grid || []) { g.beginPath(); g.moveTo(...pt([a, b])); g.lineTo(...pt([c2, d])); g.stroke(); }
    g.lineWidth = 5; for (const tp of M.tapes) { g.strokeStyle = tp.state === 'bad' ? '#d93b2b' : '#ffcf1f'; g.beginPath(); g.moveTo(...pt(tp.a)); g.lineTo(...pt(tp.b)); g.stroke(); }
    g.lineWidth = 6; g.strokeStyle = '#7a4b1c'; for (const f of M.fences) { g.beginPath(); f.forEach((q, i) => (i ? g.lineTo(...pt(q)) : g.moveTo(...pt(q)))); g.closePath(); g.stroke(); }
    for (const sk of M.stakes) { g.strokeStyle = sk.state === 'bad' ? '#d93b2b' : '#1d4e6f'; g.lineWidth = 4; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(...pt(sk.from)); g.lineTo(...pt(sk.to)); g.stroke(); g.setLineDash([]); }
    for (const p of M.props) { const [a, b] = pt(p.pos); g.fillStyle = p.state === 'bad' ? '#e4685a' : p.state === 'on' ? '#ffd84d' : '#b07a4a'; g.beginPath(); g.arc(a, b, m.s * 0.5, 0, 7); g.fill(); }
    void now;
  }

  // ------------------------------------------------------------ dünya DOM katmanı (etiket, tabela, tutamaç: ≥48 px, kameraya bağlı)
  let curModel = null;
  function place(el) {
    const c = el.dataset.who && on3d() && V3.api.charPos ? V3.api.charPos(el.dataset.who) : null; // ad etiketi yürüyen karakteri izler
    const p = c ? project(c[0], 2.55, c[1]) : project(+el.dataset.x, +el.dataset.y, +el.dataset.z); el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
  }
  function reposition() { for (const el of hot.children) if (el.dataset.x) place(el); declutter(); }
  function fitCards() { // aynı sıradaki kartlar üst üste binmez: sıra korunur, gerekirse nesnelerinin altından yana açılır
    const cards = [...hot.querySelectorAll('.sign:not(.small)')].map((el) => ({ el, x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
    const rows = cards.length ? [cards] : []; // nesneler tek sırada: eğik kamerada y farklı olsa da aynı sıra
    for (const row of rows) {
      row.sort((a, b) => a.x - b.x); const n = row.length;
      const w = Math.max(116, Math.min(210, (box.w - 16) / n - 10));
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
    const sm = [...hot.querySelectorAll('.sign.small, .lot-btn')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
    for (let i = 0; i < sm.length; i++) for (let j = 0; j < i; j++) { const A = sm[j].getBoundingClientRect(), B = sm[i].getBoundingClientRect(); const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left), oy = A.bottom + 6 - B.top; if (ox > 0 && oy > 0 && B.top >= A.top) sm[i].style.top = `${parseFloat(sm[i].style.top) + oy}px`; }
    // Kesim Bandı okları tutamacın hemen solunda/sağında (ekran uzayı): karakter ya da etikete binmez
    const hd = hot.querySelector('.drag-handle');
    const vert = K.S.w && K.S.w.cut ? K.S.w.cut.dir === 'v' : true;
    if (hd) for (const [id, d] of [['cut-less', -66], ['cut-more', 66]]) { const el = hot.querySelector(`[data-ga-action="${id}"]`); if (el) { el.style.left = `${parseFloat(hd.style.left) + (vert ? d : 0)}px`; el.style.top = `${parseFloat(hd.style.top) + (vert ? 0 : d)}px`; } }
    const nu = hot.querySelector('.nudge[data-ga-action="nudge-up"]'), nd = hot.querySelector('.nudge[data-ga-action="nudge-down"]');
    if (nu && nd) { const a = parseFloat(nu.style.left), b = parseFloat(nd.style.left); if (a - b < 66) { const m = (a + b) / 2; nu.style.left = `${m + 33}px`; nd.style.left = `${m - 33}px`; nd.style.top = nu.style.top; } }
    const solid = [...hot.querySelectorAll('.sign, .cut-btn, .row-btn, .nudge, .lot-btn, .dim')];
    const movable = [...hot.querySelectorAll('.dim')];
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
    // ekran içinde kal (3D kutusu)
    for (const el of hot.children) {
      const r = el.getBoundingClientRect(); let dx = 0, dy = 0;
      if (r.left < box.x + 4) dx = box.x + 4 - r.left; else if (r.right > box.x + box.w - 4) dx = box.x + box.w - 4 - r.right;
      if (r.top < box.y + 2) dy = box.y + 2 - r.top; else if (r.bottom > box.y + box.h) dy = box.y + box.h - r.bottom;
      if (dx || dy) { el.style.left = `${parseFloat(el.style.left) + dx}px`; el.style.top = `${parseFloat(el.style.top) + dy}px`; }
    }
  }
  function layoutHotspots(S, M) {
    hot.replaceChildren();
    if (S.done || M.exam) return;
    const anchor = (el, [x, y, z]) => { el.dataset.x = x; el.dataset.y = y; el.dataset.z = z; hot.append(el); place(el); };
    for (const l of M.labels) { const el = document.createElement('span'); el.className = `dim ${l.cls}`; el.textContent = l.text; anchor(el, l.pos); }
    for (const p of M.props) if (p.action && p.text) {
      const b = button(p.action, `sign${p.state === 'bad' ? ' bad' : p.state === 'on' ? ' on' : ''}${p.card ? ` ${p.card}` : ''}${p.lamp ? ' lamp' : ''}`, null, hot);
      b.disabled = !K.api.legalActions().some((a) => a.id === p.action);
      for (const [i, line] of p.text.split('\n').entries()) { const s = document.createElement(i ? 'span' : 'b'); s.textContent = line; b.append(s); }
      if (p.who) b.dataset.slip = p.who;
      anchor(b, [p.pos[0], 0, p.pos[1] + 0.7]); // kart nesnenin önünde, yerde: model üstte görünür kalır
    }
    for (const bt of M.buttons) {
      const b = button(bt.action, bt.cls, bt.text, hot); if (bt.aria) b.setAttribute('aria-label', bt.aria);
      if (bt.prompt) b.dataset.gaPrompt = bt.prompt;
      anchor(b, bt.pos);
      if (bt.tag) { const s = document.createElement('span'); s.className = 'dim tag'; s.textContent = bt.tag; anchor(s, [bt.pos[0], bt.pos[1], bt.pos[2] + 0.9]); }
    }
    for (const [who, pos] of Object.entries(M.chars || {})) { const el = document.createElement('span'); el.className = `dim name ${who}`; el.dataset.who = who; el.textContent = t(`char.${who}`); anchor(el, [pos[0], 2.55, pos[1]]); }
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
  const noteKey = (S, st) => `G06-01-17:note:${R.task(S).id}:${st.id}`;
  function renderNotebook(S, legal) {
    book.replaceChildren();
    if (S.done) { const p = document.createElement('p'); p.className = 'prompt'; p.textContent = t('ending.won'); book.append(p); return; }
    if (S.placing) {
      const h = document.createElement('h2'); h.textContent = t('ui.townTitle'); book.append(h);
      const p = document.createElement('p'); p.className = 'question'; p.textContent = t('ui.townText', { n: S.town.length }); book.append(p);
      const g = document.createElement('p'); g.className = 'prompt'; g.textContent = t('do.lot'); book.append(g); return;
    }
    const ids = new Set(legal.map((a) => a.id));
    const T = R.task(S); const st = R.step(S); const c = CT(T.id); const exam = R.level(S).part === 'exam';
    const h = document.createElement('h2'); h.textContent = c.title; book.append(h);
    const q = document.createElement('p'); q.className = 'question'; q.textContent = c.question; book.append(q);
    const stp = document.createElement('p'); stp.className = 'step-label'; stp.textContent = t('ui.stepOf', { i: S.si + 1, n: T.steps.length, label: st.label }); book.append(stp);
    const help = document.createElement('p'); help.className = 'prompt'; book.append(help);
    if (st.kind === 'number') {
      help.textContent = exam ? '' : t(st.act === 'resize' ? 'ui.doResize' : st.act === 'crate' ? 'ui.doCrate' : st.act === 'ladder' || st.from ? 'ui.doLadder' : st.karo ? 'ui.doKaro' : 'ui.doOrder');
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
      help.textContent = st.prompt;
      const ta = document.createElement('textarea'); ta.className = 'note'; ta.rows = 5; ta.setAttribute('aria-label', st.label); ta.maxLength = 600;
      try { ta.value = localStorage.getItem(noteKey(S, st)) || ''; } catch { /* özel mod */ }
      ta.addEventListener('input', () => { try { localStorage.setItem(noteKey(S, st), ta.value); } catch { /* yalnız cihazda */ } });
      book.append(ta);
      const rb = document.createElement('p'); rb.className = 'rubric'; rb.textContent = t('ui.rubric'); book.append(rb);
      const pr = document.createElement('div'); pr.className = 'pair'; book.append(pr);
      if (ids.has('example-note')) button('example-note', 'opt', t('ui.example'), pr);
      button('save-note', 'key check wide', t('ui.saveNote'), pr);
    } else help.textContent = t(`do.${st.kind === 'choice' ? (st.drag ? 'cutDrag' : st.rotate && !S.w.rot ? 'rotate' : st.cut ? 'cut' : st.shear ? 'shear' : st.inspect ? 'inspect' : st.act || 'pick') : st.kind}`);
  }

  // ------------------------------------------------------------ HUD, araçlar, harita
  let lastAction = null;
  function renderHud(S) {
    const lv = R.level(S);
    $('level').textContent = t('hud.level', { n: lv.n, sec: t(`section.${SECTION(lv)}`), phase: t(`phase.${lv.phase}`) });
    $('goal').textContent = lv.title;
    $('progress').textContent = t('hud.task', { i: Math.min(S.ti + 1, S.tasks[lv.id].length), n: S.tasks[lv.id].length });
    const f = S.feedback || { key: 'fb.start', tone: 'info' };
    fb.textContent = f.text || t(f.key, { ...(f.vars || {}) });
    fb.dataset.tone = f.tone;
    if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;
    const won = K.api.status() === 'won';
    $('result').hidden = !won; $('result').textContent = t('ending.won');
    const end = $('end-actions'); end.replaceChildren();
    if (won) { const retry = button(null, 'ga-button', t('ui.again'), end); retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart'); }
    document.documentElement.dataset.exam = lv.part === 'exam' && !S.done ? '1' : '';
  }
  function renderTools(S, legal) {
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (ids.has('hint')) button('hint', 'ga-button tool', t('ui.hint', { n: S.taskHint }), tools);
    if (ids.has('repair')) button('repair', 'ga-button tool', t('ui.repair'), tools);
    if (ids.has('skip')) button('skip', 'ga-button tool', t('ui.skip'), tools);
    button('listen', 'ga-button tool', t('ui.listen'), tools);
    button(null, 'ga-button tool', t('ui.readAloud'), tools).addEventListener('click', () => {
      const c = S.placing ? null : CT(R.task(S).id); const st = S.placing ? null : R.step(S);
      speak(S.placing ? `${t('ui.townText', { n: S.town.length })} ${t('do.lot')}` : `${c.question} ${st.label || ''}`);
    });
    button(null, 'ga-button tool', t('ui.map'), tools).addEventListener('click', openMap);
    if (on3d() && R.level(S).part !== 'exam') button(null, 'ga-button tool', t('ui.resetCam'), tools).addEventListener('click', () => V3.api && V3.api.resetCamera());
  }
  const mapDlg = $('map');
  function openMap() {
    const S = K.S; const list = $('map-list'); list.replaceChildren();
    for (const [i, l] of R.LEVELS.entries()) {
      const mark = S.mastery[l.id] === 'mastered' ? ' ★' : S.completed[l.id] ? ' ✓' : '';
      const b = button(null, 'opt', `${l.n}. ${t(`section.${SECTION(l)}`)} — ${l.title}${mark}`, list);
      b.disabled = i > S.unlocked;
      b.addEventListener('click', () => { jump(i); mapDlg.close(); });
    }
    mapDlg.showModal();
  }
  $('map-close').addEventListener('click', () => mapDlg.close());
  function jump(li) { const snap = K.api.snapshot(); if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); render(); } }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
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
    if (id.startsWith('key-') || id.startsWith('nudge')) sfx.key();
    if (id === 'cut-more' || id === 'cut-less' || id === 'cut-turn') sfx.tick();
    if (id === 'cut-go' && !S.lastError) sfx.snip();
    if (id === 'lay-row') sfx.lay();
    if (id.startsWith('lot-')) sfx.place();
    if ((S.events || []).some((e) => e.type === 'served')) sfx.bell();
    else if (S.feedback?.tone === 'ok') sfx.ok();
    if (S.feedback?.tone === 'warn') sfx.warn();
    relay(S.events); save();
  }
  // Sürükleme: tutamaç parmağı izler; en yakın 1 m ızgara noktasına oturur (her adım bir oyun eylemi → kayıt/tekrar oynatma aynı)
  let dragging = null; let dragMoved = false;
  window.addEventListener('pointerdown', (e) => {
    const h = e.target.closest?.('.drag-handle'); if (!h || !curModel || !curModel.drag) return;
    e.stopPropagation(); // kamera yörüngesi tutamaç sürüklemesini almaz
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY }; dragMoved = false;
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== dragging.id || !curModel?.drag) return;
    e.stopPropagation();
    if (!dragMoved && Math.hypot(e.clientX - dragging.x, e.clientY - dragging.y) < 8) return;
    dragMoved = true; const D = curModel.drag; const r = hot.getBoundingClientRect();
    let best = null; for (const tp of D.track) { const q = project(...tp.pos); const d = Math.hypot(q.x + r.left - e.clientX, q.y + r.top - e.clientY); if (!best || d < best.d) best = { k: tp.k, d }; }
    if (!best) return; let guard = 20;
    while (guard-- > 0 && curModel.drag && curModel.drag.cur !== best.k) { const id = best.k > curModel.drag.cur ? curModel.drag.more : curModel.drag.less; if (!K.api.legalActions().some((a) => a.id === id)) break; K.api.step(id); render(); }
  });
  const endDrag = (e) => { if (dragging && e.pointerId === dragging.id) dragging = null; };
  window.addEventListener('pointerup', endDrag, true); window.addEventListener('pointercancel', endDrag, true);
  document.addEventListener('click', (e) => {
    if (dragMoved && e.target.closest('.drag-handle')) { dragMoved = false; return; } // sürükleme bırakılınca kesmez; kesmek için ✂'e dokun
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || e.target.closest?.('textarea')) return;
    const id = /^[0-9]$/.test(e.key) ? `key-${e.key}` : e.key === 'Backspace' ? 'key-del' : e.key === 'Enter' ? 'check' : null;
    if (id && K.api.legalActions().some((a) => a.id === id)) { e.preventDefault(); K.api.step(id); }
  });
  function render() {
    const S = K.S; const legal = K.api.legalActions();
    renderHud(S); renderNotebook(S, legal); renderTools(S, legal); resize();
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
  K.on((ev, action) => { if (ev === 'step') onStep(action); else lastAction = null; scheduleRender(); });
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: 'G06-01-17', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  addEventListener('resize', () => { resize(); render(); });
  resize(); render(); setViewAttr();
  window.__G17__ = { view: () => (on3d() ? '3d' : '2d'), stats: () => (V3.api ? V3.api.stats() : null), ready: () => (V3.api ? V3.api.ready : Promise.resolve()), reason: () => V3.reason, model: () => curModel, cam: () => (V3.api && V3.api.debug ? V3.api.debug() : null),
    // Test/kanıt yardımcısı: bir göreve (ve isteğe bağlı adıma) doğrudan git — kilit açar, önceki adımları çözücüyle oynar
    goTask(tid, si = 0) { const li = R.LEVELS.findIndex((l) => l.taskIds.includes(tid)); if (li < 0) return null; const s = K.api.snapshot(); s.unlocked = R.LEVELS.length; if (!R.jumpTo(s, li)) return null; s.ti = s.tasks[R.LEVELS[li].id].findIndex((x) => x.id === tid); K.api.restore(s);
      for (let n = 0; n < 120 && K.S.si < si && R.task(K.S).id === tid; n++) { const a = R.solve(K.api.snapshot(), 1)[0]; if (!a) break; K.api.step(a); }
      return { task: R.task(K.S).id, step: R.step(K.S).id, kind: R.step(K.S).kind, act: R.step(K.S).act || null }; } };
  start3d();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    if (dirty) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
