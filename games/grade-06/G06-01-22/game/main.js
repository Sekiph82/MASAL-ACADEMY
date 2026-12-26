// Takım Menajeri (G06-01-22) — görünüm: 2.5D salon (kanvas) + pano ve dokunmatik denetimler (DOM).
// Çek-bırak atış dokunuşu Mint Hoops'taki sürükleme fikrinden uyarlandı (MIT, game/LICENSE-mint-playground.txt).
// Kural: top havadayken ekranda sonuç, kart, tik ya da yeni yazı görünmez; uçuş, file, sekme ve takım tepkisi
// bittikten sonra pano güncellenir.
(async () => {
  'use strict';
  const t0 = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  // {name_gen} gibi ekli adlar tek yardımcıdan gelir
  const t = (key, vars = {}) => {
    const more = {};
    for (const [k, v] of Object.entries(vars)) if (typeof v === 'string') for (const c of ['gen', 'acc', 'dat', 'loc']) more[`${k}_${c}`] = R.ek(v, c);
    return t0(key, { ...more, ...vars });
  };
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
  const world = $('world'), canvas = $('court'), g = canvas.getContext('2d'), board = $('board'), controls = $('controls'), coach = $('coach'), drop = $('drop');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), P = R.PLAYERS, fmt = R.fmt, nameOf = R.nameOf;
  const storeKey = 'takim-menajeri-v1';
  const quick = () => reduced.matches || params.has('fast');
  let paused = false, muted = params.has('mute'), flight = null, shownSeq = 0, drag = null, queued = false, saveTimer, netSway = 0, shownReplay = 0, now = 0, demoOff = false, demoFrom = 0, sayShown = 0;

  // ---- görseller (paket içinde; yoksa kanvas düz biçimle çizer)
  const load = (src) => { const i = new Image(); i.onload = () => { hallKey = ''; draw(); }; i.src = src; return i; };
  const ART = window.TM_ART || {};
  let hallCache = null, hallKey = '';
  const art = { hall: load('assets/art/hall.webp') };
  for (const id of R.IDS) for (const pose of ['ready', 'shoot', 'happy', 'rest']) art[`${id}-${pose}`] = load(`assets/art/${id}-${pose}.webp`);
  for (const id of ['rival-1', 'rival-2', 'rival-3', 'crowd-1', 'crowd-2', 'crowd-3']) if (ART.extra?.[id]) art[id] = load(`assets/art/${id}.webp`);
  const ok = (i) => i && i.complete && i.naturalWidth > 0;

  // ---- ses: kodla üretilen kısa sesler; ilk dokunuştan önce ve kapalıyken hiçbir kaynak başlamaz
  let ac = null;
  function tone(freq, dur, type = 'sine', vol = 0.15, slide = 0) {
    if (muted || paused || params.has('fast') || !navigator.userActivation?.hasBeenActive) return;
    ac ||= new AudioContext();
    const o = ac.createOscillator(), a = ac.createGain(), at = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, at);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), at + dur);
    a.gain.setValueAtTime(vol, at); a.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(a).connect(ac.destination); o.start(at); o.stop(at + dur);
  }
  const sounds = {
    release: () => tone(240, 0.12, 'triangle', 0.1, 180), floor: () => tone(130, 0.14, 'sine', 0.28, -60),
    rim: () => tone(520, 0.2, 'square', 0.06, -40), board: () => tone(210, 0.12, 'square', 0.08, -50),
    net: () => { tone(900, 0.25, 'triangle', 0.1, -500); setTimeout(() => tone(1320, 0.3, 'sine', 0.12), 90); },
    cheer: () => { [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.09), i * 70)); },
    aww: () => tone(300, 0.45, 'sine', 0.1, -130),
    ok: () => { tone(660, 0.12, 'sine', 0.12); setTimeout(() => tone(990, 0.16, 'sine', 0.12), 90); },
    warn: () => tone(220, 0.22, 'sine', 0.14, -40), move: () => tone(420, 0.06, 'triangle', 0.08),
  };
  function setMute(v) { muted = v; $('mute').textContent = t(v ? 'muted' : 'mute'); $('mute').setAttribute('aria-pressed', String(v)); if (ac) v ? ac.suspend() : ac.resume(); }
  $('mute').onclick = () => setMute(!muted); setMute(muted);

  // ---- yerleşim: benzetim 1280×720; sahne ekrana sığdırılır, zemin denetim şeridinin hemen üstünde
  let view = { s: 1, ox: 0, oy: 0, w: 0, h: 0, floor: 0 };
  let hallView = null;
  function resize() {
    const w = world.clientWidth, h = world.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const own = hallView?.layout(w, h);
    world.classList.toggle('hall', !!own);
    const floorAt = own ? own.floorAt : h - (h < 560 ? 84 : 100);
    const s = own ? own.s : Math.min(w / 1180, floorAt / (R.COURT.floorY - 90));
    view = { s, ox: own ? own.ox : (w - 1280 * s) / 2, oy: floorAt - R.COURT.floorY * s, w, h, dpr, floor: floorAt };
    hallKey = '';
    place(); draw();
  }
  const resize0 = () => resize();
  new ResizeObserver(resize).observe(world);
  const sx = (x) => view.ox + x * view.s, sy = (y) => view.oy + y * view.s;

  const step = () => R.step(K.S);
  const SHOOTING = () => !K.S.done && !K.S.waitGo && (step().k === 'shoot' || step().k === 'play');
  function shooter() {
    const S = K.S, st = step();
    if (flight) return flight.p;
    if (S.done) return null;
    if (st.k === 'shoot') return st.p;
    if (st.k === 'play' || st.k === 'say') return S.chosen;
    return null;
  }
  const inMatch = () => !K.S.done && K.S.task.them !== undefined;

  // ---- salon: sabit katman bir kez çizilip kopyalanır (tablette akıcılık)
  function drawHall() {
    const key = `${canvas.width}x${canvas.height}:${ok(art.hall)}`;
    if (key !== hallKey) {
      hallKey = key; hallCache = document.createElement('canvas'); hallCache.width = canvas.width; hallCache.height = canvas.height;
      const c = hallCache.getContext('2d'); c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      const { w, h } = view, floorTop = sy(R.COURT.floorY - 78);
      if (ok(art.hall)) {
        const i = art.hall, line = 0.79 * i.naturalHeight;
        const k = Math.max(w / i.naturalWidth, floorTop / line, (h - floorTop) / (i.naturalHeight - line));
        c.drawImage(i, (w - i.naturalWidth * k) / 2, floorTop - line * k, i.naturalWidth * k, i.naturalHeight * k);
      } else { c.fillStyle = '#f2e2bd'; c.fillRect(0, 0, w, h); c.fillStyle = '#c98c4a'; c.fillRect(0, floorTop, w, h - floorTop); }
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4 * view.s;
      c.beginPath(); c.moveTo(sx(330), floorTop + 4); c.lineTo(sx(270), h); c.stroke();
      c.beginPath(); c.ellipse(sx(1044), sy(R.COURT.floorY), 170 * view.s, 34 * view.s, 0, 0, Math.PI * 2); c.stroke();
    }
    g.drawImage(hallCache, 0, 0, view.w, view.h);
  }
  function sprite(name, x, feetY, height, flip = false) {
    const i = art[name];
    if (!ok(i)) return;
    const w = height * i.naturalWidth / i.naturalHeight;
    g.save(); g.translate(x, feetY); if (flip) g.scale(-1, 1); g.drawImage(i, -w / 2, -height, w, height); g.restore();
  }
  function drawCrowd() {
    const s = view.s, cheer = (flight?.react && flight.made) || hallView?.cheering() ? 1 : 0;
    [[430, 1], [640, 2], [850, 3]].forEach(([x, n], i) => {
      const bob = quick() ? 0 : cheer ? Math.abs(Math.sin(now / 90 + i)) * 16 : Math.sin(now / 520 + i * 2.1) * 2.5;
      sprite(`crowd-${n}`, sx(x), sy(262 - bob), 108 * s);
    });
  }
  function drawScore() {
    const s = view.s, w = Math.max(150, 215 * s), h = Math.max(36, 50 * s), y = 8, S = K.S;
    const text = inMatch() ? t('score', { a: S.score, b: S.task.them }) : t('scorePractice');
    g.font = `700 ${Math.max(14, 21 * s)}px Masal, system-ui`;
    const wide = Math.max(w, g.measureText(text).width + 28), cx = view.w - wide / 2 - 10;
    g.fillStyle = '#123236'; g.strokeStyle = '#6b4423'; g.lineWidth = 5 * s;
    g.beginPath(); g.roundRect(cx - wide / 2, y, wide, h, 10 * s); g.fill(); g.stroke();
    g.fillStyle = '#ffd166'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, cx, y + h / 2);
  }
  function drawHoop(front) {
    const H = R.COURT.hoop, s = view.s;
    if (!front) {
      g.fillStyle = '#2c4247'; g.fillRect(sx(1154), sy(196), 20 * s, (R.COURT.floorY - 196) * s);
      g.strokeStyle = '#2c4247'; g.lineWidth = 12 * s; g.beginPath(); g.moveTo(sx(1164), sy(262)); g.lineTo(sx(1120), sy(232)); g.stroke();
      g.fillStyle = '#12706b'; g.beginPath(); g.roundRect(sx(1128), sy(R.COURT.floorY - 30), 76 * s, 34 * s, 9 * s); g.fill();
      // cam pano: çerçeve, parıltı ve hedef karesi
      g.fillStyle = 'rgba(225,246,250,.9)'; g.strokeStyle = '#173f46'; g.lineWidth = 5 * s;
      g.beginPath(); g.roundRect(sx(H.backboard.x), sy(H.backboard.y), H.backboard.width * s, H.backboard.height * s, 6 * s); g.fill(); g.stroke();
      g.strokeStyle = '#e2560f'; g.lineWidth = 4 * s; g.strokeRect(sx(H.backboard.x + 3), sy(222), 11 * s, 66 * s);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(sx(H.backboard.x + 4), sy(150)); g.lineTo(sx(H.backboard.x + 4), sy(200)); g.stroke();
      // çemberin arka yarısı
      g.strokeStyle = '#9a3a08'; g.lineWidth = 8 * s;
      g.beginPath(); g.ellipse(sx((H.rimLeft + H.rimRight) / 2), sy(H.rimY), (H.rimRight - H.rimLeft) / 2 * s, 13 * s, 0, Math.PI, Math.PI * 2); g.stroke();
      return;
    }
    const sway = Math.sin(netSway * 20) * netSway * 20, drop_ = netSway * 16, mid = (H.rimLeft + H.rimRight) / 2, half = (H.rimRight - H.rimLeft) / 2;
    // file: çapraz örgü, alt ağza doğru daralır; top geçince sallanır ve uzar
    const at = (u, v) => [sx(mid + u * half * (1 - 0.38 * v) + sway * v), sy(H.rimY + v * (86 + drop_) + (1 - u * u) * 9 * (1 - v))];
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.4 * s;
    const N = 8, M = 5;
    for (let i = 0; i <= N; i++) for (const dir of [1, -1]) {
      g.beginPath();
      for (let j = 0; j <= M; j++) { const u = Math.max(-1, Math.min(1, -1 + 2 * i / N + dir * j / M * (2 / N) * 2)); const [x, y] = at(u, j / M); j ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = '#f26411'; g.lineWidth = 9 * s; g.lineCap = 'round';
    g.beginPath(); g.ellipse(sx(mid), sy(H.rimY), half * s, 13 * s, 0, 0, Math.PI); g.stroke();
    g.beginPath(); g.moveTo(sx(H.rimRight), sy(H.rimY)); g.lineTo(sx(H.backboard.x), sy(H.rimY)); g.stroke();
  }
  function drawBall(x, y, rot = 0, alpha = 1) {
    const r = R.BALL.radius * view.s;
    g.save(); g.globalAlpha = alpha; g.translate(sx(x), sy(y)); g.rotate(rot);
    g.fillStyle = '#e87b17'; g.strokeStyle = '#5a2905'; g.lineWidth = 2.5 * view.s;
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
    g.beginPath(); g.arc(-r * 1.35, 0, r, -0.75, 0.75); g.stroke(); g.beginPath(); g.arc(r * 1.35, 0, r, Math.PI - 0.75, Math.PI + 0.75); g.stroke();
    g.restore();
  }
  // Çizim ölçeği, hazır duruştaki el çıkış noktasının yüksekliğine gelecek biçimde seçilir (assets/art/art.js).
  const worldPerPx = (id) => (R.COURT.floorY - P[id].y) / (ART[id]?.ready.hy || 370);
  const feetX = (id) => P[id].x - ((ART[id]?.ready.hx || 220) - (ART[id]?.ready.cx || 110)) * worldPerPx(id);
  /** Oyuncuyu ekran konumuna çizer; lean = geri yaslanma (radyan), lift = zıplama (piksel). */
  function drawPlayer(id, x, pose, k, lean = 0, lift = 0, back = 0, flip = false) {
    const img = art[`${id}-${pose}`], m = ART[id]?.[pose], feet = view.floor + 2 - back; // back: arka sıra
    g.fillStyle = 'rgba(40,20,5,.22)'; g.beginPath(); g.ellipse(x, feet - 4, m ? m.w * k * 0.3 : 30, 9 * view.s, 0, 0, 7); g.fill();
    const breath = quick() || flight || drag ? 0 : Math.sin(now / 480 + x) * 0.012;
    g.save(); g.translate(x, feet - lift); g.rotate(lean); if (flip) g.scale(-1, 1);
    if (ok(img) && m) g.drawImage(img, -m.cx * k, -m.h * k * (1 + breath), m.w * k, m.h * k * (1 + breath));
    else { g.fillStyle = '#f28c28'; g.fillRect(-20, -80, 40, 80); }
    g.restore();
  }
  const courtK = (id) => worldPerPx(id) * view.s;
  /** Takım sahada bekler: panonun altında yer varsa oraya, yoksa solundaki boşluğa sığacak boyda. */
  function drawTeam(ids) {
    const rect = board.childElementCount ? { left: board.offsetLeft, bottom: board.offsetTop + board.offsetHeight, right: board.offsetLeft + board.offsetWidth } : { left: view.w, bottom: 0, right: 0 };
    const tall = (id) => (ART[id]?.happy.h || 500) * courtK(id), maxTall = Math.max(...ids.map(tall));
    const below = view.floor - rect.bottom - 6;
    // atış çizgisi görünürken takım onun sağında durur (çizgi oyuncuların altında kalmaz)
    const from = drop.hidden ? 0 : drop.offsetLeft + drop.offsetWidth;
    let x0 = from, x1 = view.w * 0.72, scale = Math.min(0.85, Math.max(0, below) / maxTall);
    if (scale < 0.42) {
      const leftRoom = rect.left - from, rightRoom = view.w - rect.right;
      [x0, x1] = leftRoom >= rightRoom ? [from, rect.left] : [rect.right, view.w];
      scale = Math.max(0.3, Math.min(0.85, (x1 - x0) / ids.length / (200 * view.s)));
    }
    const gap = (x1 - x0) / ids.length;
    ids.forEach((id, i) => {
      const happy = K.S.done || (K.S.waitGo && step().k === 'say' && K.S.match?.made);
      drawPlayer(id, x0 + gap * (i + 0.5), happy ? 'happy' : 'ready', courtK(id) * scale);
    });
  }
  /** Nişan: rahat açı/güçten sapmayı el titremesi belirler; yelpaze sapma aralığını gösterir. */
  function aimPreview(who, aim, pull) {
    const paths = step().k === 'play' ? R.previewPaths(K.S, who, aim, pull) : (() => {
      const [da, dv] = R.spreadOf(K.S, who);
      return [[1, 1], [0, 0], [-1, -1]].map(([sa, sv]) => R.simulate(who, aim, pull, [sa * da, sv * dv]).path.slice(0, 30));
    })();
    // kısa oklar: yalnız çıkış yönü ve yayılma. Uçuş yolu değildir; potaya ne zaman varacağını olasılık belirler.
    paths.forEach((path, k) => {
      const mid = k === 1, part = path.slice(0, 16);
      if (part.length < 3) return;
      g.strokeStyle = g.fillStyle = mid ? 'rgba(18,50,54,.9)' : 'rgba(18,50,54,.45)';
      g.lineWidth = (mid ? 6 : 3.5) * view.s; g.lineCap = 'round'; g.setLineDash(mid ? [] : [8 * view.s, 8 * view.s]);
      g.beginPath(); part.forEach(([x, y], i) => (i > 3 ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.stroke(); g.setLineDash([]);
      const [ex, ey] = part.at(-1), [bx, by] = part.at(-3), a = Math.atan2(sy(ey) - sy(by), sx(ex) - sx(bx)), r = (mid ? 16 : 11) * view.s;
      g.beginPath(); g.moveTo(sx(ex) + Math.cos(a) * r, sy(ey) + Math.sin(a) * r);
      g.lineTo(sx(ex) + Math.cos(a + 2.4) * r, sy(ey) + Math.sin(a + 2.4) * r); g.lineTo(sx(ex) + Math.cos(a - 2.4) * r, sy(ey) + Math.sin(a - 2.4) * r); g.fill();
    });
  }
  /** Açılışta örnek: hayalet parmak geri-aşağı çeker, hayalet top uçar. Çocuk dokununca biter. */
  const demoOn = () => !demoOff && !quick() && K.S.li === 0 && K.S.ti === 0 && !K.S.shotSeq && !flight && !drag && SHOOTING();
  function drawDemo(who) {
    demoFrom ||= now;
    const pl = P[who], u = ((now - demoFrom) % 4600) / 4600, a = R.ANGLES[pl.best - 1] * Math.PI / 180;
    const label = (text, x, y) => {
      g.font = `700 ${Math.max(15, 24 * view.s)}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(text).width + 24;
      g.fillStyle = '#123236'; g.beginPath(); g.roundRect(x - w / 2, y - 18, w, 36, 12); g.fill();
      g.fillStyle = '#fff8e8'; g.fillText(text, x, y);
    };
    if (u < 0.4) {
      const k = Math.min(1, u / 0.3), d = 100 * k, x = pl.x - Math.cos(a) * d, y = pl.y + Math.sin(a) * d;
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(sx(pl.x), sy(pl.y)); g.lineTo(sx(x), sy(y)); g.stroke(); g.setLineDash([]);
      drawBall(x, y, 0, 0.55);
      g.fillStyle = 'rgba(255,248,232,.95)'; g.strokeStyle = '#123236'; g.lineWidth = 3; g.beginPath(); g.arc(sx(x), sy(y), 20 * view.s, 0, 7); g.fill(); g.stroke();
      label(t('demo.pull'), sx(pl.x + 190), sy(pl.y - 40));
    } else {
      const path = R.simulate(who, pl.best, pl.mid).path, i = Math.floor((u - 0.4) / 0.6 * 130);
      const [x, y] = path[Math.min(i, path.length - 1)];
      drawBall(x, y, i * 0.18, 0.55);
      if (i > 75) label(t('demo.mark'), sx(820), sy(400));
      else label(t('demo.watch'), sx(pl.x + 190), sy(pl.y - 40));
    }
  }
  function draw() {
    if (!view.w) return;
    const S = K.S, st = step();
    g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); g.clearRect(0, 0, view.w, view.h);
    drawHall(); drawCrowd();
    if (hallView?.active()) { drawHoop(false); hallView.draw(); return; }
    drawScore(); drawHoop(false);
    const who = shooter();
    // maçta rakip takım savunmada bekler; kanıt tutmadıysa biri atıcının dibine gelir
    if (inMatch() && who) [['rival-1', S.guard ? P[who].x + 150 : 690], ['rival-2', 790], ['rival-3', 885]].forEach(([n, x], i) => {
      const bob = quick() ? 0 : Math.abs(Math.sin(now / 420 + i * 1.7)) * 4;
      sprite(n, sx(x), view.floor - 16 * view.s - bob * view.s, (S.guard && !i ? 230 : 190) * view.s);
    });
    if (who) {
      const pl = P[who];
      const scored = S.lastShot?.made && S.lastShot.p === who;
      const pose = flight ? (flight.react && flight.made ? 'happy' : 'shoot') : ((S.waitGo || st.k === 'say') && scored) ? 'happy' : 'ready';
      const mates = flight?.react && flight.made ? R.IDS.filter((id) => id !== who).slice(0, 2) : [];
      mates.forEach((id, i) => drawPlayer(id, sx(470 + i * 130), 'happy', courtK(id) * 0.75, 0, Math.abs(Math.sin(now / 95 + i)) * 24 * view.s));
      // spiker/torba kartı açıkken oyuncu kartın altına sığacak boyda çizilir (başı örtülmesin)
      let fit = 1;
      if (!flight && st.k === 'say' && board.childElementCount) {
        const tall = (ART[who]?.[pose]?.h || 500) * courtK(who);
        fit = Math.max(0.6, Math.min(1, (view.floor - board.offsetTop - board.offsetHeight - 4) / tall));
      }
      drawPlayer(who, sx(feetX(who)), pose, courtK(who) * fit, drag?.valid ? -drag.pull * 0.012 : 0);
      if (flight) {
        const [x, y] = flight.path[Math.min(flight.i, flight.path.length - 1)];
        drawBall(x, y, flight.i * 0.18);
      } else if (SHOOTING() && S.sub === 'aim') {
        if (drag) {
          // geri çekilen top ve gerilme çizgileri; el titremesi yalnız görünümde sallanır
          const jitter = quick() ? 0 : R.spreadOf(S, who)[0] * 1.1;
          const bx = pl.x + drag.bx + Math.sin(now / 37) * jitter, by = pl.y + drag.by + Math.sin(now / 29) * jitter;
          g.strokeStyle = drag.valid ? '#fff8e8' : '#b63c1f'; g.lineWidth = (3 + drag.pull * 0.6) * view.s;
          for (const dy of [-16, 16]) { g.beginPath(); g.moveTo(sx(pl.x + 14), sy(pl.y + dy)); g.lineTo(sx(bx), sy(by)); g.stroke(); }
          if (drag.valid) aimPreview(who, drag.aim, drag.pull);
          drawBall(bx, by);
          g.font = `700 ${Math.max(15, 24 * view.s)}px Masal, system-ui`; g.textAlign = 'left'; g.textBaseline = 'middle';
          const text = drag.valid ? t('aimLabel', { deg: R.ANGLES[drag.aim - 1], p: drag.pull }) : t('wrongWay');
          const tx = sx(pl.x + 60), ty = sy(pl.y - 80), w = g.measureText(text).width + 22;
          g.fillStyle = drag.valid ? '#123236' : '#b63c1f'; g.beginPath(); g.roundRect(tx, ty - 18, w, 36, 12); g.fill();
          g.fillStyle = '#fff8e8'; g.fillText(text, tx + 11, ty);
        } else {
          const a = R.ANGLES[S.aim - 1] * Math.PI / 180;
          g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.setLineDash([6, 6]);
          g.beginPath(); g.arc(sx(pl.x), sy(pl.y), (R.BALL.radius + 16) * view.s, 0, 7); g.stroke();
          g.beginPath(); g.moveTo(sx(pl.x), sy(pl.y)); g.lineTo(sx(pl.x + Math.cos(a) * 92), sy(pl.y - Math.sin(a) * 92)); g.stroke(); g.setLineDash([]);
          if (demoOn()) drawDemo(who);
          // maçta yelpaze atıştan önce görünür: oyuncu seçimi sahada bir fark yaratır
          else if (st.k === 'play') aimPreview(who, S.aim, pl.mid);
          drawBall(pl.x, pl.y);
        }
      }
    } else {
      // kartta adı geçen oyuncular sahada durur: kimin karşılaştırıldığı belli olsun
      const named = (st.p ? [].concat(st.p) : S.task.rows.map((r) => r.p)).filter((id) => R.IDS.includes(id));
      if (!R.season.KINDS.has(st.k) || S.waitGo) drawTeam(named.length ? named : R.IDS);
    }
    drawHoop(true);
  }

  // Bekleyen sahada canlılık: seyirci, nefes, örnek gösterimi. Hareket azaltma açıksa durur.
  let lastIdle = 0;
  const idle = (ts) => {
    requestAnimationFrame(idle);
    if (paused || flight || quick()) return;
    if (ts - lastIdle < (drag || demoOn() ? 33 : 130)) return;
    lastIdle = ts; now = ts; draw();
  };
  requestAnimationFrame(idle);

  // ---- atış uçuşu: uçuş → file → yere sekme → takım tepkisi → pano
  function startFlight() {
    const shot = K.S.lastShot;
    shownSeq = shot.seq;
    const sim = R.simulate(shot.p, shot.aim, shot.pull, shot.dev);
    sounds.release();
    if (quick()) { if (sim.made) sounds.net(); return false; }
    const net = sim.events.find((e) => e[1] === 'net'), floor = sim.events.find((e) => e[1] === 'floor' && (!net || e[0] > net[0]));
    const end = Math.min(sim.path.length - 1, floor ? floor[0] + 10 : 170);
    const f = flight = { p: shot.p, made: sim.made, path: sim.path, events: sim.events.slice(), i: 0, react: 0, t0: null };
    const tick = (ts) => {
      if (flight !== f) return;
      if (paused) { f.t0 = null; return requestAnimationFrame(tick); }
      now = ts;
      f.t0 ??= ts - f.i * 1000 / 60;
      f.i = Math.floor((ts - f.t0) * 60 / 1000);
      while (f.events.length && f.events[0][0] <= f.i) { const [, kind] = f.events.shift(); sounds[kind](); if (kind === 'net') netSway = 1; }
      netSway = Math.max(0, netSway - 0.016);
      if (f.i >= end && !f.react) { f.react = ts; sounds[f.made ? 'cheer' : 'aww'](); }
      draw();
      if (!f.react || ts - f.react < 800) requestAnimationFrame(tick);
      else { flight = null; netSway = 0; render(); announce(); }
    };
    requestAnimationFrame(tick);
    return true;
  }
  const announce = () => { const tone_ = K.S.feedback?.tone; if (tone_ === 'warn') sounds.warn(); else if (tone_ === 'ok') sounds.ok(); };

  // ---- dokunarak çek-bırak: açı ve güç birlikte; yalnız geri-aşağı çekiş atar
  const aiming = () => SHOOTING() && !paused && !flight && K.S.sub === 'aim';
  function dragTo(x, y) {
    const dx = x - drag.x, dy = y - drag.y, d = Math.hypot(dx, dy);
    drag.far = d;
    drag.pull = Math.max(1, Math.min(R.PULLS, 1 + Math.round((d - 24) / 18)));
    drag.valid = dx <= 6 && dy >= -6 && d >= 24;
    const deg = Math.atan2(Math.max(0, dy), Math.max(0, -dx)) * 180 / Math.PI;
    drag.aim = R.ANGLES.reduce((m, v, i) => (Math.abs(v - deg) < Math.abs(R.ANGLES[m - 1] - deg) ? i + 1 : m), 1);
    const reach = Math.min(1, 110 / (d / view.s || 1));
    drag.bx = dx / view.s * reach; drag.by = dy / view.s * reach;
  }
  canvas.addEventListener('pointerdown', (e) => {
    demoOff = true;
    if (!aiming() || drag) { draw(); return; }
    const b = canvas.getBoundingClientRect(), pl = P[shooter()];
    const x = e.clientX - b.left, y = e.clientY - b.top;
    if (Math.hypot(x - sx(pl.x), y - sy(pl.y)) > Math.max(90, 150 * view.s)) return;
    drag = { id: e.pointerId, x, y, pull: 1, far: 0, bx: 0, by: 0, aim: K.S.aim, valid: false };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* bazı gömülü tarayıcılar */ }
    e.preventDefault(); draw();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const b = canvas.getBoundingClientRect();
    dragTo(e.clientX - b.left, e.clientY - b.top);
    controls.querySelectorAll('.notch').forEach((n) => n.classList.toggle('live', drag.valid && Number(n.dataset.pull) === drag.pull));
    controls.querySelectorAll('.angle').forEach((n) => n.classList.toggle('live', drag.valid && Number(n.dataset.aim) === drag.aim));
    draw();
  });
  const endDrag = (shoot) => (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    controls.querySelectorAll('.live').forEach((n) => n.classList.remove('live'));
    if (shoot && d.valid && aiming()) {
      if (d.aim !== K.S.aim) api.step(`aim-${d.aim}`);
      api.step(`pull-${d.pull}`);
    } else draw();
  };
  canvas.addEventListener('pointerup', endDrag(true));
  canvas.addEventListener('pointercancel', endDrag(false));

  // ---- pano ve denetimler
  const legalSet = () => new Set(api.legalActions().map((a) => a.id));
  let legal = new Set();
  function el(parent, tag, text = '', css = '') { const e = document.createElement(tag); if (css) e.className = css; if (text !== '') e.textContent = text; parent.append(e); return e; }
  function btn(parent, id, text, css = '', label) {
    const b = el(parent, 'button', text, css); b.type = 'button';
    if (legal.has(id)) b.dataset.gaAction = id; else b.disabled = true;
    if (label) b.setAttribute('aria-label', label);
    return b;
  }
  function face(parent, id) {
    const f = el(parent, 'span', '', `face${P[id] ? '' : ` soil ${id}`}`);
    if (P[id]) { f.style.backgroundImage = `url(assets/art/${id}-face.webp)`; f.style.backgroundSize = 'cover'; }
    return f;
  }
  const cells = (parent, shots, pending = 0, css = '') => {
    const box = el(parent, 'span', '', `cells ${css}`);
    box.setAttribute('aria-label', t('cells', { h: shots.reduce((a, b) => a + b, 0), n: shots.length }));
    for (const v of shots) el(box, 'span', '', `cell ${v ? 'h' : 'm'}`);
    for (let i = 0; i < pending; i++) el(box, 'span', '', `cell${i === 0 ? ' now' : ''}`);
    return box;
  };
  function card(title, css = '') { const c = el(board, 'div', '', `card ${css}`); if (title) el(c, 'h2', title); return c; }
  function who(parent, id) { const line = el(parent, 'div', '', 'line'); face(line, id); el(line, 'span', nameOf(id), 'who'); return line; }
  function ledger(rows, pendingFor, pending, title = t('ledger')) {
    const c = card(title);
    for (const r of rows) {
      const line = who(c, r.p);
      // atıştan önce bilinen eski kayıt ayrı çerçevede durur; yeni atışlar yanına eklenir
      if (r.old) { const o = el(line, 'span', '', 'oldbook'); o.title = t('oldBook'); cells(o, r.shots.slice(0, r.old)); cells(line, r.shots.slice(r.old), r.p === pendingFor ? pending : 0); }
      else cells(line, r.shots, r.p === pendingFor ? pending : 0, r.shots.length > 12 ? 'small' : '');
    }
    return c;
  }
  /** Top kulesi: her sayfa aynı kaydın bir kopyası; isabet turuncu top, ıska boş halka. */
  function tower(parent, p, copies, buttons) {
    const r = R.row(K.S, p), box = el(parent, 'div', '', 'towerbox');
    const stack = el(box, 'div', '', 'tower');
    stack.setAttribute('aria-label', t('towerLabel', { name: nameOf(p), c: copies }));
    // Bütün toplar tek ızgarada: eşit atış sayısı her zaman eşit boy demektir. Sayfalar çift/tek renk halkasıyla ayrılır.
    const sheet = el(stack, 'div', '', 'sheet');
    for (let i = 0; i < copies; i++) for (const v of r.shots) el(sheet, 'span', '', `cell ${v ? 'h' : 'm'}${i % 2 ? ' alt' : ''}${i === copies - 1 && i > 0 ? ' fresh' : ''}`);
    who(box, p);
    if (buttons) {
      const pm = el(box, 'div', '', 'pm');
      btn(pm, `unpage-${p}`, '−', '', t('unpage', { name: nameOf(p) })); btn(pm, `page-${p}`, '+', '', t('page', { name: nameOf(p) }));
    }
    return box;
  }
  function towers(parent, ids, copies, buttons) {
    const box = el(parent, 'div', '', 'towers');
    const most = Math.max(...ids.map((p) => R.row(K.S, p).shots.length * copies[p]));
    if (most > 30) box.classList.add('dense');
    for (const p of ids) tower(box, p, copies[p], buttons);
    return box;
  }
  function columns(parent, p, interactive) {
    const S = K.S, box = el(parent, 'div', '', `set${interactive ? ' active' : ''}`);
    who(box, p);
    const wrap = el(box, 'div', '', 'columns');
    S.cols[p].forEach((halves, i) => {
      const w = el(wrap, 'div', '', 'colwrap');
      let col;
      if (interactive) {
        const id = S.held === null ? `take-${i}` : `put-${i}`;
        col = btn(w, id, '', `col${S.held === i ? ' from' : ''}`, t('col', { n: i + 1, v: fmt(halves / 2) }));
        col.dataset.col = i;
      } else { col = el(w, 'div', '', 'col'); col.setAttribute('aria-label', t('col', { n: i + 1, v: fmt(halves / 2) })); }
      for (let k = 0; k < Math.floor(halves / 2); k++) el(col, 'span', '', 'ball');
      if (halves % 2) el(col, 'span', '', 'halfball');
      el(w, 'span', t('series', { n: i + 1 }));
    });
  }
  const columnSets = (parent, active) => {
    const sets = el(parent, 'div', '', 'sets');
    for (const r of K.S.task.rows) columns(sets, r.p, r.p === active);
  };
  function keypad(parent) {
    const pad = el(parent, 'div', '', 'pad');
    for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9]) btn(pad, `key-${k}`, String(k));
    btn(pad, 'key-comma', ',', '', t('comma')); btn(pad, 'key-0', '0'); btn(pad, 'key-del', '⌫', '', t('del'));
    btn(pad, 'check', t('check'), 'wide');
  }
  function entry(parent, f) {
    const S = K.S, v = S.values[f] || '';
    const on = S.focus === f;
    const b = btn(parent, `focus-${f}`, v || '…', `entry${on ? ' on' : ''}`, t('entry'));
    if (on) { b.disabled = false; b.setAttribute('aria-current', 'true'); }
    if (S.fieldOk[f]) { b.textContent = `${v} ✔`; b.disabled = true; }
    return b;
  }
  function lastTable(parent, st) {
    const S = K.S, table = el(parent, 'table'), head = el(table, 'tr');
    for (const h of [t('th.player'), t('th.book'), t('th.shots'), t('th.hits')]) el(head, 'th', h);
    const building = st?.k === 'table';
    let th = null;
    if (building || S.task.filled) {
      th = el(head, 'th');
      if (building) { el(th, 'div', t('th.base')); entry(th, 'base'); el(th, 'div', t('th.hitsAt')); }
      else el(th, 'span', t('th.of', { n: S.task.base }));
    }
    for (const r of S.task.rows) {
      const tr = el(table, 'tr');
      const name = el(tr, 'td');
      if (st?.k === 'audit') { const b = btn(name, `row-${r.p}`, '', 'rowbtn'); face(b, r.p); b.append(nameOf(r.p)); }
      else who(name, r.p);
      cells(el(tr, 'td'), r.shots, 0, 'small');
      el(tr, 'td', String(r.shots.length)); el(tr, 'td', String(R.hits(r)));
      if (!th) continue;
      const td = el(tr, 'td');
      // Öğrencinin kurmadığı bir dönüşüm hiçbir zaman kendiliğinden yazılmaz.
      if (building) entry(td, r.p);
      else td.textContent = String(S.task.filled[r.p]);
    }
  }

  // Sayfanın tüketmediği bir parmak sürüklemesini Chrome "fırlatma" sayar ve sonraki ilk dokunuşu onu durdurmaya
  // harcar (click gelmez). touch-action:none bunu önlemez: hareket her yüzeyde tüketilir, gerçekten kayan kutular hariç.
  const scrolls = (el) => {
    for (let n = el instanceof Element ? el : null; n && n !== document.body; n = n.parentElement) {
      const css = getComputedStyle(n);
      if ((n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(css.overflowY)) || (n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(css.overflowX))) return true;
    }
    return false;
  };
  let native = false;
  document.addEventListener('touchstart', (e) => { native = scrolls(e.target); }, { passive: true, capture: true });
  document.addEventListener('touchmove', (e) => { if (!native && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });

  // ---- sürükle-bırak (kart ya da oyuncu → hedef); dokunmak da aynı işi yapar
  let lift = null, swallow = false;
  function draggable(b, target) { b.classList.add('drag'); b.dataset.target = target; }
  addEventListener('pointerdown', (e) => {
    swallow = false;
    const b = e.target.closest?.('.drag[data-ga-action]');
    if (b && !b.disabled) lift = { b, hall: b.classList.contains('hallman') || b.classList.contains('hallq'), place: b.classList.contains('place'), id: b.dataset.gaAction, target: b.dataset.target, x: e.clientX, y: e.clientY, ghost: null, pid: e.pointerId };
  }, true);
  addEventListener('pointermove', (e) => {
    if (!lift || e.pointerId !== lift.pid) return;
    if (!lift.ghost) {
      if (Math.hypot(e.clientX - lift.x, e.clientY - lift.y) < 14) return;
      // salonda taşınan oyuncunun yüzü parmağın altında görünür
      if (lift.hall && lift.id.startsWith('sel-') || lift.id.startsWith('line-') && lift.hall) { lift.ghost = el(document.body, 'div', '', 'ghost hallghost'); face(lift.ghost, lift.id.split('-')[1]); }
      else {
        const r = lift.b.getBoundingClientRect();
        lift.ghost = lift.b.cloneNode(true);
        lift.ghost.removeAttribute('data-ga-action'); lift.ghost.classList.add('ghost'); lift.ghost.style.width = `${r.width}px`;
        document.body.append(lift.ghost);
      }
      $(lift.target)?.classList.add('ready');
    }
    lift.ghost.style.left = `${e.clientX}px`; lift.ghost.style.top = `${e.clientY}px`;
  });
  const release = (dropIt) => (e) => {
    if (!lift || e.pointerId !== lift.pid) return;
    const l = lift; lift = null;
    if (!l.ghost) return; // yalnız dokunuş: tıklama işini yapar
    l.ghost.remove(); swallow = true;
    const zone = $(l.target);
    zone?.classList.remove('ready');
    if (l.hall) { if (dropIt) hallView.drop(l.id, e.clientX, e.clientY); return; }
    if (dropIt && l.place) {
      const to = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]')?.dataset.drop;
      if (to) { if (K.S.sel !== l.id.slice(4)) api.step(l.id); api.step(to); }
      return;
    }
    if (!dropIt || !zone) return;
    const r = zone.getBoundingClientRect(), m = 24;
    if (e.clientX >= r.left - m && e.clientX <= r.right + m && e.clientY >= r.top - m && e.clientY <= r.bottom + m) api.step(l.id);
  };
  addEventListener('pointerup', release(true));
  addEventListener('pointercancel', release(false));

  // Seri sütunlarında sürükleme.
  let carry = null;
  board.addEventListener('pointerdown', (e) => {
    const col = e.target.closest('[data-col]');
    if (col && K.S.held === null) carry = { from: col.dataset.col, x: e.clientX, y: e.clientY };
  });
  addEventListener('pointerup', (e) => {
    if (!carry) return;
    const c = carry; carry = null;
    if (Math.hypot(e.clientX - c.x, e.clientY - c.y) < 30) return;
    const to = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-col]');
    if (to && to.dataset.col !== c.from && api.step(`take-${c.from}`)) api.step(`put-${to.dataset.col}`);
  });

  function goalText() {
    const S = K.S, st = step(), name = nameOf(st.p) || nameOf(S.chosen) || '';
    if (flight) return t('goal.flight');
    if (hallView?.busy()) return t(hallView.busyKey());
    // anahtar kurallarda seçilir; böylece her durumun metni testle denetlenir
    const vars = { name, n: st.n, i: st.k === 'choose' ? S.team.length + 1 : st.k === 'play' ? Math.min(S.shotsDone + 1, st.n) : S.shotsDone + 1, N: st.k === 'pages' ? st.target : S.task.base, t: st.target === undefined ? '' : fmt(st.target) };
    if (st.k === 'limit') vars.n = S.task.best ? R.row(S, S.task.best)?.shots?.length : 0;
    if (st.k === 'hall') return words({ key: R.goalKey(S), vars: R.season.hall.worry(S).vars });
    return t(R.goalKey(S), vars);
  }

  /** Metin parametresi başka bir metnin anahtarıysa (s.…) çevrilir; o metnin içindeki parçalar da. */
  const words = (o) => {
    const vars = Object.fromEntries(Object.entries(o.vars || {}).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('s.') ? t(v, o.vars) : v]));
    const text = t(o.key, vars);
    return text.charAt(0).toLocaleUpperCase('tr') + text.slice(1);
  };
  function powerStrip() {
    const S = K.S, first = S.li === 0 && S.ti === 0 && !S.shotSeq;
    const angles = el(controls, 'div', '', 'group angles');
    el(angles, 'span', t('angleLabel'), 'label');
    for (let k = 1; k <= R.ANGLES.length; k++) {
      const b = k === S.aim ? el(angles, 'button', '', 'angle on') : btn(angles, `aim-${k}`, '', 'angle', t('angle', { deg: R.ANGLES[k - 1] }));
      if (k === S.aim) { b.type = 'button'; b.disabled = true; b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', t('angle', { deg: R.ANGLES[k - 1] })); }
      b.dataset.aim = k;
      const arrow = el(b, 'i', '➜'); arrow.style.transform = `rotate(${-R.ANGLES[k - 1]}deg)`;
    }
    const power = el(controls, 'div', '', 'group');
    const label = el(power, 'span', t('powerLabel'), 'label');
    // ilk ekranda tek yönlendirme işareti: güç düğmelerinin yanında
    if (first) { label.textContent = t('firstPull'); label.dataset.gaPrompt = 'pull'; label.dataset.gaLabelFor = 'pull-6'; }
    for (let k = 1; k <= R.PULLS; k++) {
      const b = btn(power, `pull-${k}`, '', 'notch', t('pull', { n: k }));
      b.dataset.pull = k;
      const bar = el(b, 'i'); bar.style.height = `${6 + k * 2.5}px`; el(b, 'span', String(k));
    }
  }
  function answerCard(parent, id, head, body, target = 'spiker') {
    const b = btn(parent, id, '', 'evidence');
    el(b, 'strong', head); el(b, 'span', body);
    draggable(b, target);
    return b;
  }
  function spiker(parent, mood, claim) {
    const s = el(parent, 'div', '', 'spikerbox'); s.id = 'spiker';
    el(s, 'div', '', `spiker ${mood}`);
    el(s, 'p', claim, 'claim');
    return s;
  }
  const lineButton = (parent, id, p) => { const b = btn(parent, id, '', 'big token'); face(b, p); b.append(nameOf(p)); draggable(b, 'drop'); return b; };

  const isMatch = (S) => S.task.kind.startsWith('match');
  const boardValue = (S, r) => {
    const mode = S.task.steps[0].mode;
    return mode === 'count' ? String(R.hits(r)) : mode === 'mean' ? fmt(R.meanOf(r)) : String(R.hits(r) * S.task.base / r.shots.length);
  };
  /** Maç tabelası: tek yazma işi. Sorulan sayı hiçbir sütunda hazır durmaz. */
  function matchBoard(parent, S, st) {
    const mode = S.task.steps[0].mode, table = el(parent, 'table'), head = el(table, 'tr');
    el(head, 'th', t('th.player')); el(head, 'th', t(mode === 'mean' ? 'th.series' : 'th.book'));
    if (mode === 'at') el(head, 'th', t('th.shots'));
    el(head, 'th', mode === 'at' ? t('th.of', { n: S.task.base }) : t(mode === 'mean' ? 'th.mean' : 'th.hits'));
    for (const r of S.task.rows) {
      const tr = el(table, 'tr', '', r.p === S.task.tired ? 'tired' : '');
      const line = who(el(tr, 'td'), r.p);
      if (r.p === S.task.tired) el(line, 'span', t('tired'), 'tag');
      else if (S.team.includes(r.p) && st.k === 'choose') el(line, 'span', t('picked'), 'tag');
      if (mode === 'mean') el(el(tr, 'td'), 'span', r.series.join(' · '), 'serieslist');
      else cells(el(tr, 'td'), r.shots, 0, 'small');
      if (mode === 'at') el(tr, 'td', String(r.shots.length));
      const td = el(tr, 'td');
      if (st.k === 'table' && !S.waitGo) entry(td, r.p); else td.textContent = boardValue(S, r);
    }
  }
  function proofVars(S, id = S.chosen) {
    const r = R.row(S, id), name = nameOf(id);
    if (r.series) return { name, v: fmt(R.meanOf(r)), total: r.series.reduce((a, b) => a + b, 0), peak: Math.max(...r.series) };
    const mark = (v) => t(v ? 'mark.hit' : 'mark.miss');
    return { name, h: R.hits(r), n: r.shots.length, N: S.task.base, v: S.task.base ? R.hits(r) * S.task.base / r.shots.length : R.hits(r), first: mark(r.shots[0]), last: mark(r.shots[r.shots.length - 1]) };
  }

  function renderBoard(S, st) {
    const rows = S.task.rows;
    if (S.done) {
      const c = card(t('end.title'));
      el(c, 'p', t(S.mastery[R.LEVELS.at(-1).id] ? 'end.mastered' : 'end.retry'), 'note');
      const again = el(c, 'button', t('end.again'), 'big'); again.type = 'button';
      again.onclick = () => openLevel(R.LEVELS.length - 1);
      return;
    }
    if (S.waitGo) btn(controls, 'go', t('go'), 'big go');
    if (st.k === 'hall') return hallView.render();
    if (R.season.KINDS.has(st.k)) return seasonBoard(S, st);
    if (st.k === 'play') {
      board.classList.add('corner');
      const r = R.row(S, S.chosen), c = card(t('playTitle', { name: nameOf(S.chosen) }), 'playcard');
      if (r.series) el(c, 'div', t('playSeries', { list: r.series.join(' · ') }), 'note');
      else if (r.power !== undefined) {
        // yalnız antrenman defteri gerçek bir oran verir; grafik maçlarında uydurma oran yazılmaz
        el(c, 'div', S.task.steps[0].k === 'court' ? t('playPower', { h: Math.round(r.power * 10) }) : t('playChosen'), 'note');
      }
      else cells(el(c, 'div', '', 'line'), r.shots, 0, r.shots.length > 12 ? 'small' : '');
      if (S.task.team > 1) el(c, 'p', t('playTurns', { list: S.team.map(nameOf).join(' → ') }), 'note');
      el(c, 'p', t(S.guard ? 'playGuarded' : 'playNote', { name: nameOf(S.chosen) }), 'note');
      if (!S.waitGo) {
        powerStrip();
        if (S.shotsDone === 0 && legal.has('swap')) btn(controls, 'swap', t('swap'), 'big');
      }
    } else if (st.k === 'shoot') {
      board.classList.add('corner');
      if (st.record === 'count') {
        const c = card(t('seriesNow', { name: nameOf(st.p) }));
        const r = R.row(S, st.p);
        // Eski seri atıştan önce ekrandadır; yeni seri sayılırken toplam yazılmaz.
        el(c, 'div', t('oldSeries', { v: r.series[0] }), 'note');
        const old = el(c, 'div', '', 'line'); cells(old, Array.from({ length: 5 }, (_, i) => (i < r.series[0] ? 1 : 0)));
        el(c, 'div', t('seriesShots', { a: S.shotsDone, b: st.n }), 'note');
      } else ledger(rows.filter((r) => r.shots.length || r.p === st.p), st.p, st.n - S.shotsDone);
      if (!S.waitGo) {
        if (S.sub === 'aim') powerStrip();
        else if (S.sub === 'mark') {
          const a = btn(controls, 'mark-hit', t('markHit'), 'big hit'), b = btn(controls, 'mark-miss', t('markMiss'), 'big miss');
          a.dataset.seq = b.dataset.seq = String(S.shotSeq);
        } else { el(controls, 'span', t('tallyLabel'), 'label'); for (let k = 0; k <= st.n; k++) btn(controls, `count-${k}`, String(k), 'num'); }
      } else if (S.task.kind === 'record') { /* kayıt defterde */ }
    } else if (st.k === 'count') {
      ledger(rows);
      if (!S.waitGo) { el(controls, 'span', t('countLabel'), 'label'); for (let k = 0; k <= R.row(S, st.p).shots.length; k++) btn(controls, `count-${k}`, String(k), 'num'); }
    } else if (st.k === 'compare') {
      if (st.mean) { const c = card(t('meansTitle')); columnSets(c, null); }
      else if (st.scaled) { const c = card(t('towerTitle')); towers(c, st.p, S.copies, false); }
      else ledger(st.p.map((p) => R.row(S, p)));
      if (!S.waitGo) { for (const p of st.p) lineButton(controls, `pick-${p}`, p); btn(controls, 'pick-tie', t('tie'), 'big'); }
    } else if (st.k === 'pages') {
      const c = card(t(st.target ? 'rebuildTitle' : 'pagesTitle', { N: st.target, name: nameOf(st.p[0]) }));
      const box = towers(c, st.p, S.copies, !S.waitGo);
      if (st.target) {
        // hedef kule: ortak atış sayısı kadar boş yuva
        const goal = el(box, 'div', '', 'towerbox'), stack = el(goal, 'div', '', 'tower target'), sheet = el(stack, 'div', '', 'sheet');
        for (let i = 0; i < st.target; i++) el(sheet, 'span', '', 'cell');
        el(goal, 'div', t('targetLabel', { N: st.target }), 'who wide');
      }
      el(c, 'p', t(S.task.kind === 'field' ? 'fieldNote' : 'pagesNote'), 'note');
      if (!S.waitGo) btn(controls, 'check', t(st.target ? 'rebuildCheck' : S.task.kind === 'field' ? 'fieldCheck' : 'pagesCheck'), 'big');
    } else if (st.k === 'level') {
      const c = card(t('levelTitle', { name: nameOf(st.p) }));
      columnSets(c, st.p);
      el(c, 'p', t(S.held === null ? 'levelTake' : 'levelPut'), 'note');
      const u = btn(controls, 'unit', t(S.unit === 1 ? 'unitHalf' : 'unitFull'), 'big');
      u.setAttribute('aria-pressed', String(S.unit === 1));
      btn(controls, 'check', t('levelCheck'), 'big');
    } else if (st.k === 'mean') {
      const c = card(t('meanTitle', { name: nameOf(st.p) })), w = el(c, 'div', '', 'work'), left = el(w, 'div');
      columns(left, st.p, false);
      el(left, 'p', t('meanNote', { list: R.row(S, st.p).series.join(' + ') }), 'note');
      const line = el(left, 'div', '', 'line'); el(line, 'span', t('meanLabel'));
      const b = el(line, 'span', S.values.mean || '…', 'entry on'); b.setAttribute('role', 'status');
      if (!S.waitGo) keypad(w);
    } else if (isMatch(S) && (st.k === 'table' || st.k === 'choose')) {
      const c = card(t('matchTitle')), w = el(c, 'div', '', 'work');
      matchBoard(el(w, 'div'), S, st);
      if (st.k === 'table') { if (!S.waitGo) keypad(w); }
      else for (const r of rows) if (legal.has(`line-${r.p}`)) lineButton(controls, `line-${r.p}`, r.p);
    } else if (st.k === 'table' || st.k === 'audit') {
      const c = card(t(st.k === 'audit' ? 'auditTitle' : 'matchTitle')), w = el(c, 'div', '', 'work');
      lastTable(el(w, 'div'), st);
      if (st.k === 'table') keypad(w);
    } else if (st.k === 'line') {
      const c = card(t('matchTitle'));
      lastTable(el(c, 'div'), st);
      for (const r of rows) lineButton(controls, `line-${r.p}`, r.p);
    } else if (st.k === 'proof') {
      const team = S.team.length > 1 ? S.team : [S.chosen];
      const c = card(t(team.length > 1 ? 'proofTitle2' : 'proofTitle', { name: team.map(nameOf).join(' ve ') })), w = el(c, 'div', '', 'work');
      spiker(w, 'think', t(st.review ? 'askCoach' : 'ask'));
      const list = el(w, 'div', '', 'hand'), mode = S.task.steps[0].mode, ids = S.task.cardIds;
      // bütün kartlar aynı kalıpta: karar başlıktan ya da sözcükten değil, sayılardan verilir
      for (const k of S.task.proofs) {
        const v = S.task.cards[k], vars = { N: S.task.cardN, name: nameOf(ids[0]), x: fmt(v[0]), other: nameOf(ids.at(-1)), y: fmt(v.at(-1)) };
        if (ids.length > 2) Object.assign(vars, { name2: nameOf(ids[1]), x2: fmt(v[1]) });
        answerCard(list, `proof-${k}`, t('proofHead'), t(mode === 'mean' ? 'proof.card.mean' : ids.length > 2 ? 'proof.card.two' : 'proof.card', vars));
      }
    } else if (st.k === 'limit') {
      const best = R.row(S, S.task.best), c = card(t(S.task.kind === 'field' ? 'fieldLimitTitle' : 'limitTitle', { name: nameOf(S.task.best) })), w = el(c, 'div', '', 'work');
      spiker(w, 'think', t('askLimit'));
      const list = el(w, 'div', '', 'hand'), field = S.task.kind === 'field' ? '.field' : '';
      for (const k of S.task.limits) { const c2 = S.task.claims[k]; answerCard(list, `limit-${k}`, t('limitHead'), t(`claim.${c2.kind}${field}`, R.claimVars(c2))); }
    } else if (st.k === 'say') {
      const m = S.match, c = card(t('spikerName'));
      const again = el(c, 'div', '', 'again');
      el(again, 'span', t('againTitle'), 'who wide');
      const strip_ = el(again, 'span', '', 'cells');
      const fresh = sayShown !== m.ball + 1 + S.shotSeq * 100 && !quick();
      sayShown = m.ball + 1 + S.shotSeq * 100;
      m.again.forEach((v, i) => { const e = el(strip_, 'span', '', `cell ${v ? 'h' : 'm'}${fresh ? ' pop' : ''}`); if (fresh) e.style.animationDelay = `${i * 90}ms`; });
      el(again, 'strong', t('againSum', { a: m.again.reduce((x, y) => x + y, 0) }), fresh ? 'late' : '');
      const w = el(c, 'div', '', 'work');
      spiker(w, m.made ? 'shout' : 'think', t(m.made ? 'claim.in' : 'claim.out', { name: nameOf(m.p) }));
      if (!S.waitGo) {
        const list = el(w, 'div', '', 'hand'), r = R.row(S, m.p);
        for (const k of S.task.says) answerCard(list, `say-${k}`, t('sayHead'), t('say.card', { h: R.hits(r), n: r.shots.length, k: S.task.sayCards[k] }));
      }
    }
  }

  // ---- L05–L10: cevap sahada yapılan iştir
  const SVG = 'http://www.w3.org/2000/svg';
  function sv(parent, tag, attrs, text) { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text !== undefined) e.textContent = text; parent.append(e); return e; }
  const spotName = (z) => t(`s.spot.${z}`);
  /** Dokununca iş yapan alan; iş şu an yapılamıyorsa düz kutu. */
  function hit(parent, id, css, label) {
    if (legal.has(id) && !K.S.waitGo) return btn(parent, id, '', css, label);
    const d = el(parent, 'div', '', css); if (label) d.setAttribute('aria-label', label); return d;
  }
  function tallyMarks(parent, n) {
    const box = el(parent, 'span', '', 'tally');
    box.setAttribute('aria-label', String(n));
    for (let i = 0; i < n; i += 5) el(box, 'i', '', `five n${Math.min(5, n - i)}`);
  }
  /** Küçük saha: pota sağda; top atışın yapıldığı bölgede. */
  function courtPic(parent, zone, i) {
    const s = sv(parent, 'svg', { viewBox: '0 0 600 200', class: 'courtpic', role: 'img', 'aria-label': t('shotAt', { spot: spotName(zone) }) });
    sv(s, 'rect', { x: 2, y: 2, width: 596, height: 196, rx: 12, class: 'floor' });
    sv(s, 'path', { d: 'M598 20 H520 A120 100 0 0 0 520 180 H598', class: 'mark' });
    sv(s, 'path', { d: 'M598 62 H400 V138 H598', class: 'mark' });
    sv(s, 'path', { d: 'M598 6 H430 A200 120 0 0 0 430 194 H598', class: 'mark' });
    sv(s, 'circle', { cx: 565, cy: 100, r: 14, class: 'ring' });
    const x = { far: 130, line: 400, near: 500 }[zone], y = 100 + ((i * 37) % 60) - 30;
    sv(s, 'circle', { cx: x, cy: y, r: 20, class: 'spot' });
  }
  function ask(parent, text, sub) { const p = el(parent, 'p', text, 'ask'); if (sub) el(parent, 'p', sub, 'note'); return p; }

  /** Antrenman sahası: oyuncuyu seç, yerine gönder, top sayısını ve not tutmayı kur. */
  function courtScene(c, S, st) {
    const lay = el(c, 'div', '', 'pitch');
    const bench = el(lay, 'div', '', 'bench'); bench.dataset.drop = 'spot-bench';
    el(bench, 'b', t('bench'));
    const token = (parent, p, entry) => {
      const row_ = el(parent, 'div', '', 'token2');
      const b = hit(row_, `sel-${p}`, `who2${S.sel === p ? ' on' : ''}`, nameOf(p)); face(b, p); el(b, 'span', nameOf(p));
      if (b.tagName === 'BUTTON') { b.setAttribute('aria-pressed', String(S.sel === p)); b.classList.add('drag', 'place'); }
      if (entry) { const n = hit(row_, `balls-${p}`, 'balls', t('ballsOf', { name: nameOf(p), n: entry.balls })); n.textContent = t('balls', { n: entry.balls }); }
    };
    for (const p of R.IDS) if (!S.plan[p]) token(bench, p);
    if (legal.has('spot-bench')) { const b = btn(bench, 'spot-bench', t('toBench'), 'send'); b.dataset.drop = 'spot-bench'; }
    for (const z of R.season.SPOTS) {
      const zone = el(lay, 'div', '', `zone z-${z}`); zone.dataset.drop = `spot-${z}`;
      const head = hit(zone, `spot-${z}`, 'send', spotName(z)); head.textContent = spotName(z);
      for (const p of R.IDS) if (S.plan[p]?.spot === z) token(zone, p, S.plan[p]);
    }
    const side = el(lay, 'div', '', 'sidecard');
    ask(side, t(`req.${S.task.kind.startsWith('fix') ? 'fix' : 'ask'}`, { spot: spotName(st.need.spot).toLocaleLowerCase('tr'), who: st.need.who.map(nameOf).join(', ') }));
    if (st.level6) {
      el(side, 'b', t('noteHead'));
      for (const n of R.season.NOTES) { const b = hit(side, `note-${n}`, `chip${S.note === n ? ' on' : ''}`, t(`s.note.${n}`)); b.textContent = t(`s.note.${n}`); if (S.note === n) b.setAttribute('aria-pressed', 'true'); }
    }
    if (!S.waitGo) btn(controls, 'run', t('runPractice'), 'big go');
  }
  /** Antrenmandan çıkan defter: hangi oyuncu nereden kaç atış yaptı, neyi not ettik. */
  function notebook(parent, data) {
    const box = el(parent, 'div', '', 'notebook'); el(box, 'b', t('ledger'));
    if (!data.length) el(box, 'p', t('emptyBook'), 'note');
    for (const r of data) { const line = who(box, r.p); el(line, 'span', spotName(r.spot), 'tag'); cells(line, r.shots, 0, r.shots.length > 10 ? 'small' : ''); el(line, 'span', t('bookCount', { h: r.shots.filter(Boolean).length, n: r.shots.length })); }
  }
  function watchScene(c, S, st) {
    const done = S.at >= st.seq.length;
    ask(c, t('watchAsk'), t('watchCount', { i: Math.min(S.at + 1, st.seq.length), n: st.seq.length }));
    if (!done) courtPic(c, st.seq[S.at], S.at);
    const row_ = el(c, 'div', '', 'notes3');
    for (const z of R.season.SPOTS) { const b = hit(row_, `rec-${z}`, 'bigbin', spotName(z)); el(b, 'b', spotName(z)); tallyMarks(b, S.rec.filter((x) => x === z).length); }
  }
  function guardScene(c, S, st) {
    ask(c, t(S.task.kind === 'scoutMatch' ? 'guardMatchAsk' : 'guardAsk'));
    const row_ = el(c, 'div', '', 'notes3');
    for (const z of R.season.SPOTS) {
      const on = S.guards.includes(z), b = hit(row_, `zone-${z}`, `bigbin guard${on ? ' on' : ''}`, t(on ? 'guardOn' : 'guardOff', { spot: spotName(z) }));
      if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(on));
      el(b, 'b', spotName(z)); el(b, 'small', t('rivalNote')); tallyMarks(b, S.rec.filter((x) => x === z).length);
      if (on) { const d = el(b, 'span', '', 'defenders'); face(d, 'komur'); face(d, 'sirik'); }
      if (S.waitGo && S.attack) {
        const shots = el(b, 'span', '', 'shots'); el(shots, 'small', t('realShots'));
        st.seq.filter((x) => x === z).forEach(() => el(shots, 'i', '', S.attack.blocked && on ? 'blocked' : ''));
      }
    }
    if (!S.waitGo) { btn(controls, 'spread', t('spread'), 'big'); btn(controls, 'run', t('runGuard'), 'big go'); }
  }
  /** Nokta duvarı: her seri için sayısının sütununa bir nokta asılır. */
  function wallBoard(parent, S, i, data, ask_, live) {
    const w = S.made.walls[i], one = el(parent, 'div', '', 'wallbig');
    const head = el(one, 'div', '', 'line');
    if (w.p) who(head, w.p);
    if (live) {
      const list = el(head, 'span', '', 'series'); list.setAttribute('aria-label', t('seriesList', { list: data.join(' · ') }));
      el(list, 'small', t('seriesHits'));
      data.forEach((v, k) => el(list, 'span', String(v), `card2${k < w.placed.length ? ' used' : k === w.placed.length ? ' next' : ''}`));
      if (w.placed.length) btn(head, `undo-${i}`, t('undo'), 'undo');
    }
    const cols = el(one, 'div', '', 'cols');
    for (let v = 0; v <= 5; v++) {
      const n = w.placed.filter((x) => x === v).length, crown = w.crown.includes(v), tape = w.tape.includes(v);
      const b = live ? hit(cols, `col-${i}-${v}`, 'dotbin', t('dotCol', { v, n })) : el(cols, 'div', '', 'dotbin');
      el(b, 'span', crown ? '👑' : '', 'crown');
      const col = el(b, 'span', '', 'dotcol'); for (let k = 0; k < n; k++) el(col, 'i');
      el(b, 'b', String(v), tape ? 'taped' : '');
    }
  }
  function wallScene(c, S, st) {
    ask(c, t(`wallAsk.${st.ask || 'hang'}`), S.task.steps[1]?.k === 'who' ? t(`s.rule.${S.task.steps[1].rule}`, { n: S.task.steps[1].need }) : '');
    const box = el(c, 'div', '', 'walls');
    st.walls.forEach((w, i) => wallBoard(box, S, i, w.v, st.ask, !S.waitGo));
    if (!S.waitGo) {
      for (const tool of ['dot', st.ask === 'mode' ? 'crown' : st.ask === 'range' ? 'tape' : null]) if (tool) {
        if (S.tool === tool) { const b = el(controls, 'button', t(`tool.${tool}`), 'big on'); b.type = 'button'; b.disabled = true; b.setAttribute('aria-pressed', 'true'); }
        else btn(controls, `tool-${tool}`, t(`tool.${tool}`), 'big');
      }
      btn(controls, 'run', t('runWall'), 'big go');
    }
  }
  /** Kök-yaprak panosu: önce her sayı kökünün satırına asılır, sonra istenen yapraklar işaretlenir. */
  function stemBoard(parent, S, i, data, live) {
    const w = S.made.stems[i], one = el(parent, 'div', '', `wallbig stemboard${live ? '' : ' read'}`);
    const head = el(one, 'div', '', 'line');
    if (w.p) who(head, w.p);
    if (live) {
      const next = data[w.hung.length];
      el(head, 'span', next === undefined ? t('markNow') : t('nextScore', { v: next }), 'nextnum');
      if (w.hung.length) btn(head, `undo-${i}`, t('undo'), 'undo');
    }
    el(one, 'small', t('stemHead'));
    for (const s of R.season.STEMS) {
      const row_ = el(one, 'div', '', 'stemrow');
      const stem = live ? hit(row_, `stem-${i}-${s}`, 'stemkey', t('stemKeyLabel', { s })) : el(row_, 'div', '', 'stemkey');
      stem.textContent = `${s} |`;
      const leaves = w.hung.map((h, k) => ({ h, k, leaf: data[k] % 10 })).filter((x) => x.h === s).sort((a, b) => a.leaf - b.leaf);
      for (const x of leaves) {
        const on = w.marks.includes(x.k);
        const b = live ? hit(row_, `mark-${i}-${x.k}`, `leaf${on ? ' on' : ''}`, t('leafLabel', { s, y: x.leaf })) : el(row_, 'div', '', `leaf${on ? ' on' : ''}`);
        b.textContent = String(x.leaf);
      }
    }
  }
  function stemScene(c, S, st) {
    ask(c, t(`stemAsk.${st.ask}`), t('stemKeyNote'));
    const box = el(c, 'div', '', 'walls');
    st.sets.forEach((w, i) => stemBoard(box, S, i, w.v, !S.waitGo));
    if (!S.waitGo) btn(controls, 'run', t('runStem'), 'big go');
  }
  /** Denge tahtası: her top bir veri; destek altındaki yere konur. */
  function beam(parent, values, pivot, tip = 0, added = null) {
    const W = 1100, x = (v) => 50 + v * 100, tall = Math.max(...values.map((v) => values.filter((u) => u === v).length), added === null ? 1 : 2);
    const base = tall * 34 + 40, H = base + 100;
    const s = sv(parent, 'svg', { viewBox: `0 0 ${W} ${H}`, class: 'beam', role: 'img', 'aria-label': t('listLabel', { list: values.join(' · ') }) });
    const g2 = sv(s, 'g', { transform: pivot === null || !tip ? '' : `rotate(${tip * 3.5} ${x(pivot)} ${base + 6})` });
    sv(g2, 'rect', { x: 20, y: base, width: W - 40, height: 14, rx: 6, class: 'plank' });
    for (let v = 0; v <= 10; v++) sv(g2, 'text', { x: x(v), y: base + 46, class: 'tick' }, v);
    const n = {};
    const ball = (v, css) => { n[v] = (n[v] || 0) + 1; sv(g2, 'circle', { cx: x(v), cy: base - 17 - (n[v] - 1) * 34, r: 16, class: css }); };
    for (const v of values) ball(v, 'spot');
    if (added !== null) ball(added, 'spot added');
    if (pivot !== null) sv(s, 'path', { d: `M${x(pivot)} ${base + 54} l-28 40 h56 z`, class: 'fulcrum' });
  }
  function beamScene(c, S, st) {
    const add = st.mode === 'add';
    if (st.p) who(c, st.p);
    ask(c, add ? t('beamAddAsk', { t: fmt(st.target) }) : t('beamAsk'), t('beamData', { list: st.values.join(' · ') }));
    beam(c, st.values, add ? st.target : S.pivot, S.waitGo ? S.tip : 0, add ? S.pivot : null);
    if (!S.waitGo) {
      const row_ = el(c, 'div', '', `stops${add ? ' add' : ''}`);
      for (let h = 0; h <= 20; h += add ? 2 : 1) { const b = btn(row_, `at-${h}`, fmt(h / 2), `stop${S.pivot === h / 2 ? ' on' : ''}`, t(add ? 'ballAt' : 'pivotAt', { v: fmt(h / 2) })); b.setAttribute('aria-pressed', String(S.pivot === h / 2)); }
      btn(controls, 'run', t('runBeam'), 'big go');
    }
  }
  /** Seçim: az önce toplanan ya da kurulan veriye bakıp oyuncuyu çizgiye gönder. */
  function whoScene(c, S, st) {
    const court = S.task.steps[0];
    ask(c, st.show.type === 'data' ? t('who.data', { spot: spotName(court.need.spot).toLocaleLowerCase('tr') }) : st.rule ? t(`s.rule.${st.rule}`, { n: st.need }) : t(`who.${st.show.type}`));
    const box = el(c, 'div', '', 'walls');
    if (st.show.type === 'data') notebook(box, S.made.data);
    else if (st.show.type === 'walls') S.made.walls.forEach((w, i) => wallBoard(box, S, i, w.placed, null, false));
    else if (st.show.type === 'stems') S.task.steps[0].sets.forEach((w, i) => stemBoard(box, S, i, w.v, false));
    else if (st.show.type === 'pivots') for (const s of S.task.steps.filter((x) => x.k === 'beam')) { const one = el(box, 'div', '', 'wallbig'); who(one, s.p); beam(one, s.values, S.made.pivots[s.p] ?? null); el(one, 'b', t('pivotWas', { v: fmt(S.made.pivots[s.p]) })); }
    if (!S.waitGo) {
      const zone = el(c, 'div', t('dropLine'), 'dropzone'); zone.id = 'line';
      for (const p of R.season.candidates(S)) lineButton(controls, `line-${p}`, p).dataset.target = 'line';
    }
  }
  function seasonBoard(S, st) {
    board.classList.add('stage');
    const c = card(t(`task.${S.task.kind}`), 'season');
    ({ court: courtScene, watch: watchScene, guard: guardScene, wall: wallScene, stem: stemScene, beam: beamScene, who: whoScene })[st.k](c, S, st);
    // antrenman bittiğinde defter sahada kalır: kurulan planın sonucu görülür
    if (st.k === 'court' && S.waitGo && S.made.data) { c.querySelector('.pitch').remove(); notebook(c, S.made.data); }
  }

  /** Pano yeri: atış sahnesinde sol üst; kart sahnelerinde sağa yaslanır, koç kutusunun altında. */
  hallView = window.TM_HALL_VIEW({ R, K: () => K, api: { step: (id) => api.step(id) }, t, el, btn, face, board, controls, world, coach, g, sx, sy,
    view: () => view, drawPlayer, drawBall, drawHoop, sprite, courtK, ART, nameOf, sounds, quick, still: () => reduced.matches && !params.has('fast'), words, legal: () => legal, draw: () => draw(), render: () => render() });
  function place() {
    const top = coach.offsetHeight + 12;
    board.style.top = `${top}px`;
    if (board.classList.contains('hall')) { board.style.top = ''; board.style.right = ''; board.style.height = ''; board.style.maxHeight = ''; drop.hidden = true; return; }
    if (board.classList.contains('stage')) {
      board.style.right = ''; board.style.maxHeight = ''; board.style.height = `${world.clientHeight - top - controls.offsetHeight - 6}px`;
      drop.hidden = true;
      return;
    }
    board.style.height = '';
    // kaçtı/girdi sahnesinde kart potayı örtmez: sağ kenarı potanın solunda kalır
    const k = step().k, besideHoop = !K.S.done && k === 'say';
    board.style.right = besideHoop ? `${Math.max(8, world.clientWidth - sx(960))}px` : '';
    board.style.maxHeight = `${Math.max(120, world.clientHeight - top - (world.clientHeight < 560 ? 76 : 92))}px`;
    const showLine = [...controls.querySelectorAll('.token')].length > 0;
    drop.hidden = !showLine;
    if (showLine) { drop.style.left = '8px'; drop.style.top = `${view.floor - 56}px`; drop.style.width = `${Math.max(170, 220 * view.s)}px`; }
  }

  function render() {
    const S = K.S, st = step();
    const fb = $('feedback'), f = S.feedback;
    if (flight) {
      // sonuç uçuş bitene kadar gizli; güç düğmeleri kilitli
      $('goal').textContent = goalText(); fb.textContent = '';
      controls.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      drop.hidden = true;
      place(); draw();
      return;
    }
    if (!!hallView?.active() !== world.classList.contains('hall')) resize0();
    legal = legalSet();
    hallView?.sync();
    const scroll = board.scrollTop;
    board.textContent = ''; controls.textContent = ''; board.className = '';
    const li = S.li;
    $('levelName').textContent = `${li + 1}/${R.LEVELS.length} · ${t(`level.${li + 1}`)}`;
    $('progress').textContent = t('progress', { a: Math.min(S.ti + 1, R.level(S).count), b: R.level(S).count });
    $('progress').dataset.gaValue = String(S.served);
    $('goal').textContent = goalText();
    const lower = f?.vars && Object.fromEntries(Object.entries(f.vars).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('s.') ? t(v).toLocaleLowerCase('tr') : v]));
    const said = (text) => text.charAt(0).toLocaleUpperCase('tr') + text.slice(1);
    fb.textContent = f && !hallView?.busy() ? said(t(f.key, lower)) + (f.vars?.again ? ` ${t('again')}` : '') : '';
    fb.dataset.tone = f?.tone || 'info';
    renderBoard(S, st);
    // Boş geçiş: süre yok, çocuk düşünebilir.
    if (legal.has('listen')) btn(controls, 'listen', t('think'), 'side');
    if (legal.has('hint')) { const b = btn(controls, 'hint', t('hint'), 'side'); b.title = t('hint'); if (legal.has('listen')) b.style.marginLeft = '0'; }
    board.scrollTop = scroll;
    place(); draw();
    // atışlar sürerken düğmeler bekler
    if (hallView?.busy()) for (const b of document.querySelectorAll('#board button[data-ga-action], #controls button')) b.disabled = true;
  }

  document.addEventListener('click', (e) => {
    if (swallow) { swallow = false; return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !paused && !flight && !hallView?.busy()) api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || flight) return;
    const id = /^[0-9]$/.test(e.key) ? `key-${e.key}` : [',', '.'].includes(e.key) ? 'key-comma' : e.key === 'Backspace' ? 'key-del' : null;
    if (id && !paused && api.step(id)) e.preventDefault();
  });

  // ---- bölümler
  function openLevel(i) {
    if (!R.jumpTo(K.S, i)) return;
    flight = null; drag = null; relay(); render(); persist();
  }
  $('mapOpen').onclick = () => {
    const list = $('mapList'); list.textContent = '';
    R.LEVELS.forEach((l, i) => {
      const b = el(list, 'button', `${i + 1}. ${t(`level.${i + 1}`)}${K.S.completed[l.id] ? ' ✔' : ''}`); b.type = 'button';
      b.disabled = i > K.S.unlocked;
      b.onclick = () => { $('map').close(); openLevel(i); };
    });
    $('map').showModal();
  };
  $('mapClose').onclick = () => $('map').close();

  // ---- olaylar, kayıt, kabuk köprüsü
  const save = () => {
    if (bridge.embedded) bridge.emit('save', { snapshot: api.snapshot() });
    else if (!params.has('seed')) try { localStorage.setItem(storeKey, JSON.stringify(api.snapshot())); } catch { /* isteğe bağlı kayıt */ }
  };
  const persist = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 250); };
  function relay() { for (const e of K.S.events) if (e.type !== 'served') bridge.emit(e.type, e.payload); if (K.S.done && K.S.events.length) bridge.emit('game_completed', {}); K.S.events = []; }
  const schedule = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  let speak = false;
  K.on((ev, a) => {
    if (ev === 'step') {
      demoOff = true;
      relay();
      if (K.S.shotSeq && K.S.shotSeq !== shownSeq) startFlight();
      else if ((K.S.replay || 0) !== shownReplay) { sounds.warn(); startFlight(); } // yanlış kayıt: aynı atış yeniden gösterilir
      else if (a.id !== 'listen') {
        if (/^(take|put|page|unpage|unit|aim|sel-|spot-|balls-|note-|tool-|undo-)/.test(a.id)) sounds.move();
        else if (!/^(key|focus)/.test(a.id)) speak = true;
      }
      persist();
    } else { flight = null; drag = null; demoOff = false; shownSeq = K.S.shotSeq || 0; }
    shownReplay = K.S.replay || 0;
    document.querySelector('[data-ga-feedback]').dataset.gaConfirmed = ev === 'step' ? a.id : '';
    schedule();
    // salonda atış sürüyorsa sevinç ya da uyarı sesi top indikten sonra çalar
    if (speak) { speak = false; queueMicrotask(() => (hallView?.busy() ? hallView.later(K.S.feedback?.tone) : announce())); }
  });
  function restore(snap) { if (snap && snap.task && Array.isArray(snap.task.rows) && snap.cols && !Array.isArray(snap.cols)) { api.restore({ ...R.upgrade(snap), events: [] }); return true; } return false; }
  const levelIndex = (id) => R.LEVELS.findIndex((l) => l.id === id);
  bridge.on('init', (p) => { setMute(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); const i = levelIndex(p.startLevelId); if (i >= 0 && i !== K.S.li) openLevel(i); });
  bridge.on('start', (p) => { const i = levelIndex(p.levelId); if (i >= 0 && i !== K.S.li) openLevel(i); });
  bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; drag = null; ac?.suspend(); save(); });
  bridge.on('resume', () => { paused = false; if (!muted) ac?.resume(); });

  window.__GA__ = api;
  api.reset(params.has('seed') ? Number(params.get('seed')) : 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(storeKey))); } catch { /* geçerli kayıt yok */ }
  shownSeq = K.S.shotSeq || 0;
  api.structureWitness = () => R.structureWitness.call(R);
  resize(); render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.ORDER });
  bridge.emit('level_started', { levelId: R.level(K.S).id, phase: R.level(K.S).phase });
})();
