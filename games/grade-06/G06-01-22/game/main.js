// Takım Menajeri (G06-01-22) — görünüm: 2.5D salon (kanvas) + pano ve dokunmatik denetimler (DOM).
// Çek-bırak atış dokunuşu Mint Hoops'taki sürükleme fikrinden uyarlandı (MIT, game/LICENSE-mint-playground.txt).
(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
  const world = $('world'), canvas = $('court'), g = canvas.getContext('2d'), board = $('board'), controls = $('controls');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), P = R.PLAYERS, fmt = R.fmt;
  const storeKey = 'takim-menajeri-v1';
  let paused = false, muted = params.has('mute'), flight = null, shownSeq = 0, drag = null, queued = false, saveTimer, netSway = 0, shownReplay = 0, breath = 0;

  // ---- görseller (paket içinde; yoksa kanvas düz biçimle çizer)
  const load = (src) => { const i = new Image(); i.onload = () => draw(); i.src = src; return i; };
  const art = { hall: load('assets/art/hall.webp') };
  for (const id of R.IDS) for (const pose of ['ready', 'shoot', 'happy']) art[`${id}-${pose}`] = load(`assets/art/${id}-${pose}.webp`);
  const ok = (i) => i && i.complete && i.naturalWidth > 0;

  // ---- ses: kodla üretilen kısa sesler; ilk dokunuştan önce ve kapalıyken hiçbir kaynak başlamaz
  let ac = null;
  function tone(freq, dur, type = 'sine', vol = 0.15, slide = 0) {
    if (muted || paused || params.has('fast') || !navigator.userActivation?.hasBeenActive) return;
    ac ||= new AudioContext();
    const o = ac.createOscillator(), a = ac.createGain(), now = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, now);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
    a.gain.setValueAtTime(vol, now); a.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(a).connect(ac.destination); o.start(now); o.stop(now + dur);
  }
  const sounds = {
    release: () => tone(240, 0.12, 'triangle', 0.1, 180), floor: () => tone(130, 0.14, 'sine', 0.28, -60),
    rim: () => tone(520, 0.2, 'square', 0.06, -40), board: () => tone(210, 0.12, 'square', 0.08, -50),
    net: () => { tone(900, 0.25, 'triangle', 0.1, -500); setTimeout(() => tone(1320, 0.3, 'sine', 0.12), 90); },
    ok: () => { tone(660, 0.12, 'sine', 0.12); setTimeout(() => tone(990, 0.16, 'sine', 0.12), 90); },
    warn: () => tone(220, 0.22, 'sine', 0.14, -40), move: () => tone(420, 0.06, 'triangle', 0.08),
  };
  function setMute(v) { muted = v; $('mute').textContent = t(v ? 'muted' : 'mute'); $('mute').setAttribute('aria-pressed', String(v)); if (ac) v ? ac.suspend() : ac.resume(); }
  $('mute').onclick = () => setMute(!muted); setMute(muted);

  // ---- yerleşim: benzetim 1280×720; sahne ekrana sığdırılır, zemin alta yaslanır
  let view = { s: 1, ox: 0, oy: 0, w: 0, h: 0 };
  function resize() {
    const w = world.clientWidth, h = world.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const floorAt = h - (h < 560 ? 92 : 112); // oyuncuların ayakları denetim şeridinin hemen üstünde
    const s = Math.min(w / 1180, floorAt / (R.COURT.floorY - 90));
    view = { s, ox: (w - 1280 * s) / 2, oy: floorAt - R.COURT.floorY * s, w, h, dpr };
    draw();
  }
  new ResizeObserver(resize).observe(world);
  const sx = (x) => view.ox + x * view.s, sy = (y) => view.oy + y * view.s;

  function shooter() {
    const S = K.S, st = R.step(S);
    if (flight) return flight.p;
    if (st.k === 'shoot') return st.p;
    if (st.k === 'last' || st.k === 'say') return S.chosen;
    return null;
  }
  // Salon sabit: boyutu ya da görseli değişmedikçe bir kez çizilip kopyalanır (tablette akıcılık).
  let hallCache = null, hallKey = '';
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
      // saha çizgileri (kodla: konum benzetimle aynı)
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4 * view.s;
      c.beginPath(); c.moveTo(sx(330), floorTop + 4); c.lineTo(sx(270), h); c.stroke();
      c.beginPath(); c.ellipse(sx(1044), sy(R.COURT.floorY), 170 * view.s, 34 * view.s, 0, 0, Math.PI * 2); c.stroke();
    }
    g.drawImage(hallCache, 0, 0, view.w, view.h);
  }
  function drawHoop(front) {
    const H = R.COURT.hoop, s = view.s;
    if (!front) {
      g.fillStyle = '#33484c'; g.fillRect(sx(1150), sy(200), 22 * s, (R.COURT.floorY - 200) * s);
      g.fillRect(sx(1122), sy(230), 40 * s, 14 * s);
      g.fillStyle = 'rgba(232,247,250,.92)'; g.strokeStyle = '#214a52'; g.lineWidth = 5 * s;
      g.beginPath(); g.roundRect(sx(H.backboard.x), sy(H.backboard.y), H.backboard.width * s, H.backboard.height * s, 6 * s); g.fill(); g.stroke();
      g.fillStyle = '#12706b'; g.beginPath(); g.roundRect(sx(1126), sy(R.COURT.floorY - 26), 74 * s, 30 * s, 8 * s); g.fill();
      return;
    }
    const sway = Math.sin(netSway * 18) * netSway * 16;
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.5 * s;
    for (let i = 0; i <= 6; i++) {
      const x = H.rimLeft + (H.rimRight - H.rimLeft) * i / 6, bx = 1006 + 76 * i / 6 + sway;
      g.beginPath(); g.moveTo(sx(x), sy(H.rimY)); g.lineTo(sx(bx), sy(H.rimY + 78)); g.stroke();
    }
    for (const [dy, inset] of [[28, 10], [56, 20]]) { g.beginPath(); g.moveTo(sx(H.rimLeft + inset + sway * dy / 78), sy(H.rimY + dy)); g.lineTo(sx(H.rimRight - inset + sway * dy / 78), sy(H.rimY + dy)); g.stroke(); }
    g.strokeStyle = '#e2560f'; g.lineWidth = 11 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sx(H.rimLeft), sy(H.rimY)); g.lineTo(sx(H.backboard.x), sy(H.rimY)); g.stroke();
  }
  function drawBall(x, y, rot = 0) {
    const r = R.BALL.radius * view.s;
    g.save(); g.translate(sx(x), sy(y)); g.rotate(rot);
    g.fillStyle = '#e87b17'; g.strokeStyle = '#5a2905'; g.lineWidth = 2.5 * view.s;
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
    g.beginPath(); g.arc(-r * 1.35, 0, r, -0.75, 0.75); g.stroke(); g.beginPath(); g.arc(r * 1.35, 0, r, Math.PI - 0.75, Math.PI + 0.75); g.stroke();
    g.restore();
  }
  // Çizim ölçeği, hazır duruştaki el çıkış noktasının yüksekliğine gelecek biçimde seçilir (assets/art/art.js).
  const ART = window.TM_ART || {};
  const worldPerPx = (id) => (R.COURT.floorY - P[id].y) / (ART[id]?.ready.hy || 370);
  const feetX = (id) => P[id].x - ((ART[id]?.ready.hx || 220) - (ART[id]?.ready.cx || 110)) * worldPerPx(id);
  function drawPlayer(id, x, pose, scale = 1) {
    const img = art[`${id}-${pose}`], m = ART[id]?.[pose], feet = sy(R.COURT.floorY + 6), k = worldPerPx(id) * view.s * scale;
    g.fillStyle = 'rgba(40,20,5,.22)'; g.beginPath(); g.ellipse(sx(x), feet - 4, 62 * view.s * scale, 12 * view.s * scale, 0, 0, 7); g.fill();
    if (ok(img) && m) g.drawImage(img, sx(x) - m.cx * k, feet - m.h * k * (1 + 0.012 * breath), m.w * k, m.h * k * (1 + 0.012 * breath));
    else { g.fillStyle = '#f28c28'; g.fillRect(sx(x) - 30 * view.s, sy(P[id].y), 60 * view.s, feet - sy(P[id].y)); }
  }
  function draw() {
    if (!view.w) return;
    const S = K.S, st = R.step(S);
    g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); g.clearRect(0, 0, view.w, view.h);
    drawHall(); drawHoop(false);
    const who = shooter();
    if (who) {
      const pl = P[who], landed = flight ? flight.done : true;
      const made = S.lastShot?.made && S.lastShot.p === who;
      const pose = flight ? (flight.netAt !== null && flight.i >= flight.netAt ? 'happy' : 'shoot') : (st.k === 'say' && made) ? 'happy' : 'ready';
      drawPlayer(who, feetX(who), pose);
      if (flight && !landed) { const [x, y] = flight.path[Math.min(flight.i, flight.path.length - 1)]; drawBall(x, y, flight.i * 0.18); }
      else if (!flight && (S.sub === 'aim' && (st.k === 'shoot' || st.k === 'last'))) {
        let bx = pl.x, by = pl.y;
        if (drag) {
          bx -= (drag.pull - 1) * 4; by += (drag.pull - 1) * 3;
          const path = R.simulate(who, drag.pull).path;
          g.fillStyle = 'rgba(18,50,54,.75)';
          for (let i = 4; i < Math.min(path.length, 34); i += 5) { g.beginPath(); g.arc(sx(path[i][0]), sy(path[i][1]), 5 * view.s, 0, 7); g.fill(); }
        } else {
          g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.setLineDash([6, 6]);
          g.beginPath(); g.arc(sx(pl.x), sy(pl.y), (R.BALL.radius + 16) * view.s, 0, 7); g.stroke(); g.setLineDash([]);
        }
        drawBall(bx, by);
      }
    } else {
      // Takım sahada bekler: sırayla dört oyuncu.
      const list = st.p && Array.isArray(st.p) ? st.p : S.task.rows.map((r) => r.p);
      list.forEach((id, i) => drawPlayer(id, 170 + i * 190, S.done ? 'happy' : 'ready', 0.82));
    }
    drawHoop(true);
  }

  // Bekleyen sahada küçük bir canlılık: nefes alma. Hareket azaltma açıksa durur.
  let lastIdle = 0;
  const idle = (now) => {
    requestAnimationFrame(idle);
    if (paused || flight || drag || reduced.matches || params.has('fast') || now - lastIdle < 120) return;
    lastIdle = now; breath = Math.sin(now / 480); draw();
  };
  requestAnimationFrame(idle);

  // ---- atış uçuşu
  function startFlight() {
    const shot = K.S.lastShot;
    shownSeq = shot.seq;
    const sim = R.simulate(shot.p, shot.pull, shot.wobble);
    sounds.release();
    if (reduced.matches || params.has('fast')) { if (sim.made) sounds.net(); return; }
    const net = sim.events.find((e) => e[1] === 'net');
    const f = flight = { p: shot.p, path: sim.path, events: sim.events.slice(), i: 0, netAt: net ? net[0] : null, done: false, t0: null };
    const end = Math.min(sim.path.length - 1, net ? net[0] + 45 : 130);
    const tick = (now) => {
      if (flight !== f) return;
      if (paused) { f.t0 = null; return requestAnimationFrame(tick); }
      f.t0 ??= now - f.i * 1000 / 60;
      f.i = Math.floor((now - f.t0) * 60 / 1000);
      while (f.events.length && f.events[0][0] <= f.i) { const [, kind] = f.events.shift(); sounds[kind](); if (kind === 'net') netSway = 1; }
      netSway = Math.max(0, netSway - 0.02);
      draw();
      if (f.i < end) requestAnimationFrame(tick);
      else { flight = null; netSway = 0; render(); }
    };
    requestAnimationFrame(tick);
  }

  // ---- dokunarak çek-bırak
  const aiming = () => { const S = K.S, st = R.step(S); return !S.done && !paused && !flight && S.sub === 'aim' && (st.k === 'shoot' || st.k === 'last'); };
  const pullOf = (d) => Math.max(1, Math.min(R.PULLS, 1 + Math.round((d - 24) / 18)));
  canvas.addEventListener('pointerdown', (e) => {
    if (!aiming() || drag) return;
    const b = canvas.getBoundingClientRect(), pl = P[shooter()];
    const x = e.clientX - b.left, y = e.clientY - b.top;
    if (Math.hypot(x - sx(pl.x), y - sy(pl.y)) > Math.max(90, 150 * view.s)) return;
    drag = { id: e.pointerId, x, y, pull: 1, far: 0 };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* bazı gömülü tarayıcılar */ }
    e.preventDefault(); draw();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const b = canvas.getBoundingClientRect();
    drag.far = Math.hypot(e.clientX - b.left - drag.x, e.clientY - b.top - drag.y);
    drag.pull = pullOf(drag.far);
    controls.querySelectorAll('.notch').forEach((n, i) => n.classList.toggle('live', i + 1 === drag.pull));
    draw();
  });
  const endDrag = (shoot) => (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    controls.querySelectorAll('.notch').forEach((n) => n.classList.remove('live'));
    if (shoot && d.far >= 24 && aiming()) api.step(`pull-${d.pull}`); else draw();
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
    const f = el(parent, 'span', '', 'face');
    f.style.backgroundImage = `url(assets/art/${id}-face.webp)`; f.style.backgroundSize = 'cover';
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
  function ledger(rows, pendingFor, pending, title = t('ledger')) {
    const c = card(title);
    for (const r of rows) {
      const line = el(c, 'div', '', 'line'); face(line, r.p); el(line, 'span', P[r.p].name, 'who');
      cells(line, r.shots, r.p === pendingFor ? pending : 0, r.shots.length > 12 ? 'small' : '');
    }
    return c;
  }
  function columns(parent, values, st, interactive) {
    const S = K.S, wrap = el(parent, 'div', '', 'columns');
    values.forEach((halves, i) => {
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
    return wrap;
  }
  function keypad(parent) {
    const pad = el(parent, 'div', '', 'pad');
    for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9]) btn(pad, `key-${k}`, String(k));
    btn(pad, 'key-comma', ',', '', t('comma')); btn(pad, 'key-0', '0'); btn(pad, 'key-del', '⌫', '', t('del'));
    btn(pad, 'check', t('check'), 'wide');
  }
  function entry(parent, f, single) {
    const S = K.S, v = S.values[f] || '';
    const on = single || S.focus === f;
    const b = btn(parent, `focus-${f}`, v || '…', `entry${on ? ' on' : ''}`, t('entry'));
    if (on && !single) { b.disabled = false; b.setAttribute('aria-current', 'true'); }
    if (S.fieldOk[f]) { b.textContent = `${v} ✔`; b.disabled = true; }
    else if (single) { b.disabled = false; }
    return b;
  }
  function meanTable(parent, st) {
    const S = K.S;
    for (const f of st.fields) {
      const r = R.row(S, f), line = el(parent, 'div', '', 'line');
      face(line, f); el(line, 'span', P[f].name, 'who');
      el(line, 'span', t('seriesList', { list: r.series.join(' + ') }));
      el(line, 'span', t('perSeries'));
      entry(line, f);
    }
  }
  function lastTable(parent, st) {
    const S = K.S, table = el(parent, 'table'), head = el(table, 'tr');
    for (const h of [t('th.player'), t('th.book'), t('th.shots'), t('th.hits')]) el(head, 'th', h);
    const th = el(head, 'th');
    const building = st.k === 'table' && st.mode === 'base';
    if (building) { el(th, 'div', t('th.base')); entry(th, 'base'); el(th, 'div', t('th.hitsAt')); }
    else el(th, 'span', t('th.of', { n: S.task.base }));
    for (const r of S.task.rows) {
      const tr = el(table, 'tr');
      const name = el(tr, 'td');
      if (st.k === 'audit') btn(name, `row-${r.p}`, P[r.p].name);
      else name.textContent = P[r.p].name;
      cells(el(tr, 'td'), r.shots, 0, 'small');
      el(tr, 'td', String(r.shots.length)); el(tr, 'td', String(R.hits(r)));
      const td = el(tr, 'td');
      // Öğrencinin kurmadığı bir dönüşüm hiçbir zaman kendiliğinden yazılmaz.
      if (st.k === 'table' && st.fields.includes(r.p)) entry(td, r.p);
      else td.textContent = S.task.filled ? String(S.task.filled[r.p]) : '—';
    }
  }

  function goalText() {
    const S = K.S, st = R.step(S), name = P[st.p]?.name || P[S.chosen]?.name || '';
    if (S.done) return t(S.mastery[R.LEVELS.at(-1).id] ? 'goal.mastered' : 'goal.done');
    if (st.k === 'shoot') return t(S.sub === 'aim' ? (st.record === 'each' ? 'goal.aim' : 'goal.aimSeries') : S.sub === 'mark' ? 'goal.mark' : 'goal.tally', { name, n: st.n, i: S.shotsDone + 1 });
    if (st.k === 'compare') return t(st.mean ? 'goal.compareMean' : st.scaled ? 'goal.compareScaled' : 'goal.compare', { n: S.common || '' });
    if (st.k === 'table') return t(`goal.table.${st.mode}`);
    if (st.k === 'last') return t('goal.last', { name });
    return t(`goal.${st.k}`, { name });
  }

  function render() {
    const S = K.S, st = R.step(S);
    legal = legalSet();
    const scroll = board.scrollTop;
    board.textContent = ''; controls.textContent = ''; board.className = '';
    const li = S.li;
    $('levelName').textContent = `${li + 1}/${R.LEVELS.length} · ${t(`level.${li + 1}`)}`;
    $('progress').textContent = t('progress', { a: Math.min(S.ti + 1, R.level(S).count), b: R.level(S).count });
    $('progress').dataset.gaValue = String(S.served);
    $('goal').textContent = goalText();
    const fb = $('feedback'), f = S.feedback;
    fb.textContent = f ? t(f.key, f.vars) + (f.vars?.again ? ` ${t('again')}` : '') : '';
    fb.dataset.tone = f?.tone || 'info';
    const rows = S.task.rows;

    if (S.done) {
      const c = card(t('end.title'));
      el(c, 'p', t(S.mastery[R.LEVELS.at(-1).id] ? 'end.mastered' : 'end.retry'), 'note');
      const again = el(c, 'button', t('end.again'), 'big'); again.type = 'button';
      again.onclick = () => openLevel(R.LEVELS.length - 1);
    } else if (st.k === 'shoot') {
      if (st.record === 'count') {
        const c = card(t('seriesNow', { name: P[st.p].name })); board.classList.add('corner');
        // Seri sayılırken toplam yazılmaz: çocuk izlediği atışları kendisi sayar.
        el(c, 'div', t('seriesShots', { a: S.shotsDone, b: st.n }), 'note');
      } else {
        const list = rows.filter((r) => r.shots.length || r.p === st.p);
        ledger(list, st.p, st.n - S.shotsDone);
        board.classList.add('corner');
      }
      if (S.sub === 'aim') powerStrip();
      else if (S.sub === 'mark') {
        const a = btn(controls, 'mark-hit', t('markHit'), 'big hit pending'), b = btn(controls, 'mark-miss', t('markMiss'), 'big miss pending');
        a.dataset.seq = b.dataset.seq = String(S.shotSeq);
      } else { el(controls, 'span', t('tallyLabel'), 'label'); for (let k = 0; k <= st.n; k++) btn(controls, `count-${k}`, String(k), 'num'); }
    } else if (st.k === 'count') {
      ledger(rows);
      el(controls, 'span', t('countLabel'), 'label');
      for (let k = 0; k <= R.row(S, st.p).shots.length; k++) btn(controls, `count-${k}`, String(k), 'num');
    } else if (st.k === 'compare') {
      if (st.mean) {
        const c = card(t('meansTitle'));
        for (const p of st.p) { const r = R.row(S, p), line = el(c, 'div', '', 'line'); face(line, p); el(line, 'span', P[p].name, 'who'); el(line, 'span', t('meanLine', { list: r.series.join(' + '), total: r.series.reduce((a, b) => a + b, 0), c: r.series.length, m: fmt(R.meanOf(r)) })); }
      } else if (st.scaled) {
        const c = card(t('scaledTitle', { n: S.common }));
        for (const p of st.p) {
          const r = R.row(S, p), k = S.common / r.shots.length, line = el(c, 'div', '', 'line');
          face(line, p); el(line, 'span', P[p].name, 'who');
          el(line, 'span', t('scaledLine', { h: R.hits(r), n: r.shots.length, k, H: R.hits(r) * k, N: S.common }));
        }
      } else ledger(st.p.map((p) => R.row(S, p)));
      for (const p of st.p) { const b = btn(controls, `pick-${p}`, '', 'big'); face(b, p); b.append(P[p].name); b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.gap = '8px'; }
      btn(controls, 'pick-tie', t('tie'), 'big');
    } else if (st.k === 'pages') {
      const c = card(t('pagesTitle')), box = el(c, 'div', '', 'pages');
      for (const p of st.p) {
        const r = R.row(S, p), k = S.copies[p], line = el(box, 'div', '', 'stack');
        const who = el(line, 'div', '', 'line'); face(who, p); el(who, 'span', P[p].name, 'who');
        const sheets = el(line, 'div', '', 'sheets');
        for (let i = 0; i < k; i++) { const sh = el(sheets, 'div', '', 'sheet'); sh.setAttribute('aria-label', t('cells', { h: R.hits(r), n: r.shots.length })); for (const v of r.shots) el(sh, 'span', '', `cell ${v ? 'h' : 'm'}`); }
        const s = el(line, 'div', '', 'sum'); el(s, 'div', t('sumShots', { n: r.shots.length * k })); el(s, 'div', t('sumHits', { n: R.hits(r) * k }));
        const pm = el(line, 'div', '', 'pm');
        btn(pm, `unpage-${p}`, '−', '', t('unpage', { name: P[p].name })); btn(pm, `page-${p}`, '+', '', t('page', { name: P[p].name }));
      }
      el(c, 'p', t('pagesNote'), 'note');
      btn(controls, 'check', t('pagesCheck'), 'big');
    } else if (st.k === 'level') {
      const c = card(t('levelTitle', { name: P[st.p].name }));
      columns(c, S.cols, st, true);
      el(c, 'p', t(S.held === null ? 'levelTake' : 'levelPut'), 'note');
      const u = btn(controls, 'unit', t(S.unit === 1 ? 'unitHalf' : 'unitFull'), 'big');
      u.setAttribute('aria-pressed', String(S.unit === 1));
      btn(controls, 'check', t('levelCheck'), 'big');
    } else if (st.k === 'mean') {
      const c = card(t('meanTitle', { name: P[st.p].name })), w = el(c, 'div', '', 'work'), left = el(w, 'div');
      columns(left, S.cols || R.row(S, st.p).series.map((x) => x * 2), st, false);
      el(left, 'p', t('meanNote', { list: R.row(S, st.p).series.join(' + ') }), 'note');
      const line = el(left, 'div', '', 'line'); el(line, 'span', t('meanLabel'));
      const b = el(line, 'span', S.values.mean || '…', 'entry on'); b.setAttribute('role', 'status');
      keypad(w);
    } else if (st.k === 'table' && st.mode === 'mean') {
      const c = card(t('meansTitle')), w = el(c, 'div', '', 'work');
      meanTable(el(w, 'div'), st); keypad(w);
    } else if (st.k === 'table' || st.k === 'audit') {
      const c = card(t(st.k === 'audit' || st.mode === 'fix' ? 'auditTitle' : 'matchTitle')), w = el(c, 'div', '', 'work');
      lastTable(el(w, 'div'), st);
      if (st.k === 'table') keypad(w);
    } else if (st.k === 'line') {
      const c = card(t('matchTitle'));
      lastTable(el(c, 'div'), st);
      for (const r of rows) {
        const b = btn(controls, `line-${r.p}`, '', 'big'); face(b, r.p); b.append(P[r.p].name); b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.gap = '8px';
      }
    } else if (st.k === 'proof') {
      const c = card(t('proofTitle', { name: P[S.chosen].name }));
      lastTable(el(c, 'div'), st);
      const c2 = card('', ''), a = el(c2, 'div', '', 'answers'); a.style.width = 'min(330px, 30vw)'; c2.classList.add('proofs');
      for (const k of S.task.proofs) btn(a, `proof-${k}`, t(`proof.${k}`));
    } else if (st.k === 'last') {
      ledger(rows, null, 0, t('matchTitle')); board.classList.add('corner');
      powerStrip();
    } else if (st.k === 'say') {
      const m = S.match, c = card(t('spikerName'));
      const w = el(c, 'div', '', 'work');
      const sp = el(w, 'div', '', 'spiker'); sp.style.backgroundImage = `url(assets/art/spiker-${m.made ? 'shout' : 'think'}.webp)`;
      const col = el(w, 'div', '', 'answers');
      el(col, 'p', t(m.made ? 'claim.in' : 'claim.out', { name: P[m.p].name }), 'claim').style.maxWidth = 'none';
      const line = el(col, 'div', '', 'line'); el(line, 'span', t('bookOf', { name: P[m.p].name }), 'who'); cells(line, R.row(S, m.p).shots, 0, 'small');
      for (const k of S.task.says) btn(col, `say-${k}`, t(`say.${k}.${m.made ? 'in' : 'out'}`));
    }

    // Boş geçiş: süre yok, çocuk düşünebilir.
    if (legal.has('listen')) btn(controls, 'listen', t('think'), 'side');
    if (legal.has('hint')) { const b = btn(controls, 'hint', t('hint'), 'side'); b.title = t('hint'); if (legal.has('listen')) b.style.marginLeft = '0'; }
    board.scrollTop = scroll;
    draw();
  }

  function powerStrip() {
    const label = el(controls, 'span', t('powerLabel'), 'label');
    // ilk ekranda tek yönlendirme işareti: güç düğmelerinin yanında
    if (K.S.li === 0 && K.S.ti === 0 && !K.S.shotSeq) { label.textContent = t('firstPull'); label.dataset.gaPrompt = 'pull'; label.dataset.gaLabelFor = 'pull-6'; }
    for (let k = 1; k <= R.PULLS; k++) {
      const b = btn(controls, `pull-${k}`, '', 'notch', t('pull', { n: k }));
      const bar = el(b, 'i'); bar.style.height = `${6 + k * 3}px`; el(b, 'span', String(k));
    }
  }

  // Seri sütunlarında sürükleyerek de taşınır (dokunup bırakmaya ek).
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

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ga-action]');
    if (b && !paused) api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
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
  K.on((ev, a) => {
    if (ev === 'step') {
      relay();
      if (K.S.shotSeq && K.S.shotSeq !== shownSeq) startFlight();
      else if ((K.S.replay || 0) !== shownReplay) { sounds.warn(); startFlight(); } // yanlış kayıt: aynı atış yeniden gösterilir
      else if (a.id !== 'listen') {
        const tone_ = K.S.feedback?.tone;
        if (/^(take|put|page|unpage|unit)/.test(a.id)) sounds.move();
        else if (!/^(key|focus)/.test(a.id)) sounds[tone_ === 'warn' ? 'warn' : tone_ === 'ok' ? 'ok' : 'move']();
      }
      persist();
    } else { flight = null; drag = null; shownSeq = K.S.shotSeq || 0; }
    shownReplay = K.S.replay || 0;
    document.querySelector('[data-ga-feedback]').dataset.gaConfirmed = ev === 'step' ? a.id : '';
    schedule();
  });
  function restore(snap) { if (snap && snap.task && Array.isArray(snap.task.rows)) { api.restore({ ...snap, events: [] }); return true; } return false; }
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
