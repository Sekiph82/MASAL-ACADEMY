// Kesme işlerinin görünümü: şeritler havalanır, parmak izi keser, yarılar mürekkep saçarak düşer.
const K = window.KESME;

export function createSky({ sky, R, C, t, play, onCut, reduced, toWorld }) {
  const layer = sky.querySelector('#strips'), card = sky.querySelector('#kescard'), combo = sky.querySelector('#combo');
  let key = '', S = null, clock = 0, calm = reduced.matches, air = { of: {}, next: 0 }, strips = [], halves = [], stroke = null;
  const item = (i) => R.byKey(S.li, S.queue[S.i].words[i]);
  const lettersHtml = (text) => Array.from(text).map((c, i) => `<i style="width:${K.cells(text)[i]}px">${c === ' ' ? '&nbsp;' : c}</i>`).join('');

  function paper(text) {
    const d = document.createElement('div');
    d.className = 'strip'; d.style.width = `${K.width(text)}px`; d.style.height = `${K.HEIGHT}px`;
    d.innerHTML = lettersHtml(text);
    return d;
  }
  function build() {
    layer.replaceChildren(); halves = [];
    strips = S.queue[S.i].words.map((_, i) => { const it = item(i), el = paper(it.t); layer.append(el); return { el, it }; });
    clock = 0.5; air = { of: {}, next: 0 };
  }
  const place = (el, x, y, angle, text) => { el.style.transform = `translate(${x - K.width(text) / 2}px, ${y - K.HEIGHT / 2}px) rotate(${angle}rad)`; };
  const pose = (i) => {
    const n = K.airborne(clock).find((m) => air.of[m] === i);
    const p = n === undefined ? { live: false } : K.pose(n, clock, strips[i].it.t);
    p.n = n; p.shown = p.live && S.val[i] === 0;
    return p;
  };

  function sync(state) {
    S = state;
    const next = `${S.li}.${S.i}.${S.queue[S.i].k}.${S.seed}`;
    if (next !== key) { key = next; build(); }
    const printed = S.stage === 'printed';
    card.hidden = !printed;
    if (printed) {
      card.querySelector('ul').innerHTML = S.queue[S.i].words.map((w) => R.byKey(S.li, w)).map((it) => `<li class="${it.a ? 'was-cut' : 'kept'}">${it.a || it.t}</li>`).join('');
    }
  }
  function halve(i, p, k, right) {
    const s = strips[i], text = s.it.t, cutAt = K.gapX(text, k) + K.width(text) / 2;
    for (const side of [0, 1]) {
      const el = paper(text); el.classList.add('half', right ? 'good' : 'bad');
      el.style.clipPath = side ? `inset(-20px -20px -20px ${cutAt}px)` : `inset(-20px ${K.width(text) - cutAt}px -20px -20px)`;
      el.style.transformOrigin = `${side ? (cutAt + K.width(text)) / 2 : cutAt / 2}px 50%`;
      layer.append(el);
      halves.push({ el, x: p.x, y: p.y, angle: p.angle, vx: (side ? 1 : -1) * (right ? 120 : 60), vy: right ? -190 : -40, spin: (side ? 1 : -1) * (right ? 1.1 : 0.5), age: 0, text });
    }
    const gx = K.gapX(text, k), splash = document.createElement('img');
    splash.src = `assets/${right ? 'k-splash-gold' : 'k-splash-ink'}.webp`; splash.alt = ''; splash.className = `splash ${right ? 'good' : 'bad'}`;
    splash.style.left = `${p.x + gx * Math.cos(p.angle)}px`; splash.style.top = `${p.y + gx * Math.sin(p.angle)}px`;
    splash.style.rotate = `${Math.round(Math.random() * 360)}deg`;
    splash.addEventListener('animationend', () => splash.remove());
    layer.append(splash);
    if (reduced.matches) setTimeout(() => splash.remove(), 500);
  }

  /** Parmak a→b yürüdü (gökyüzü koordinatı): orta çizgiyi geçen her şerit kesilir. */
  function sweep(a, b) {
    for (let i = 0; i < strips.length && S.stage === 'work'; i++) {
      const p = pose(i);
      if (!p.shown || stroke.cut.has(i)) continue;
      if (!stroke.sides.has(i)) stroke.sides.set(i, {});
      const x = K.through(stroke.sides.get(i), p, strips[i].it.t, a, b);
      if (x === null) continue;
      const it = strips[i].it, k = K.snap(it.t, x, it.a ? R.cutOf(it) : 0), right = !!it.a && k === R.cutOf(it);
      stroke.cut.add(i);
      halve(i, p, k, right);
      air.of[p.n] = -1;
      if (right) { stroke.good += 1; play('slice'); if (stroke.good === 2) { combo.textContent = t('ui.combo'); combo.classList.remove('pop'); void combo.offsetWidth; combo.classList.add('pop'); play('correct'); } } else play('blot');
      onCut(i, k);
    }
  }
  const local = (e) => { const w = toWorld(e.clientX, e.clientY), left = sky.offsetLeft; return { x: w.x - left, y: w.y - sky.offsetTop }; };
  // Savurma gökyüzünün dışından (başlık çubuğu, porsuk) da başlayabilir.
  addEventListener('pointerdown', (e) => {
    if (sky.hidden || e.target.closest('button')) return;
    e.preventDefault();
    stroke = { from: local(e), prev: local(e), cut: new Set(), sides: new Map(), good: 0, long: false };
  });
  addEventListener('pointermove', (e) => {
    if (!stroke || !S) return;
    const q = local(e);
    // Küçük titreme kesmez: çizgi bir harften uzun olmalı.
    if (!stroke.long) { if (Math.hypot(q.x - stroke.from.x, q.y - stroke.from.y) < 30) return; stroke.long = true; play('swish'); sweep(stroke.from, q); } else sweep(stroke.prev, q);
    stroke.prev = q;
  });
  const lift = () => { stroke = null; };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);

  function tick(dt) {
    if (!S || sky.hidden) return;
    clock += dt * (calm ? 0.65 : 1);
    if (S.stage === 'work') K.launch(air, clock, strips.length, (i) => S.val[i] === 0);
    const cueAll = S.hint >= 2, guided = S.queue[S.i].guided && S.wrong === 0;
    strips.forEach((s, i) => {
      const p = pose(i), show = p.shown && S.stage === 'work';
      s.el.style.visibility = show ? '' : 'hidden';
      if (show) place(s.el, p.x, p.y, p.angle, s.it.t);
      // Yardım: kesilecek yerde makas çizgisi ve üstünden geçen parmak.
      const cue = !!s.it.a && (guided || cueAll);
      let mark = s.el.querySelector('.cutmark');
      if (cue && !mark) { mark = document.createElement('b'); mark.className = 'cutmark'; mark.style.left = `${K.gapX(s.it.t, R.cutOf(s.it)) + K.width(s.it.t) / 2}px`; if (guided) mark.innerHTML = '<span class="finger"></span>'; s.el.append(mark); } else if (!cue) mark?.remove();
    });
    for (let n = halves.length - 1; n >= 0; n--) {
      const h = halves[n];
      h.age += dt; h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.angle += h.spin * dt;
      if (h.y > K.H + 120 || h.age > 2.5) { h.el.remove(); halves.splice(n, 1); continue; }
      place(h.el, h.x, h.y, h.angle, h.text);
    }
  }
  return {
    sync, tick,
    setCalm(v) { calm = v; },
    get calm() { return calm; },
    reset() { key = ''; },
    /** Deneme için: o anda havadaki şeritler ve kesilecek yer (gökyüzü koordinatı). */
    strips: () => strips.map((s, i) => {
      const p = pose(i), k = s.it.a ? R.cutOf(s.it) : K.gaps(s.it.t)[1], gx = K.gapX(s.it.t, k);
      return { slot: i, key: s.it.k, bad: !!s.it.a, shown: p.shown, x: p.x + gx * Math.cos(p.angle || 0), y: p.y + gx * Math.sin(p.angle || 0), cx: p.x, cy: p.y, angle: p.angle, width: K.width(s.it.t) };
    }),
  };
}
