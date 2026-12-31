// İyilik Şehri — el hareketleri: her iyilik kendi hareketiyle yapılır (sürükle, usulca uzat, basılı tut, dengede tut,
// çevir, vur, salla, kaldır, çek, doldur, çapala). Kurallar değişmez: her başarılı hareket bir `do-` adımıdır.
// Hareket halkası yazılı seçenek değildir; çocuk ne yapacağını eliyle seçer.

const ICON = {
  drag: '<path d="M4 12h13M12 6l6 6-6 6"/>',
  offer: '<path d="M3 15c4 3 11 3 17-4M20 11v-4h-4M5 8h5"/>',
  hold: '<circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="9"/>',
  balance: '<path d="M3 9l18 4M12 11l-4 9h8z"/>',
  fill: '<path d="M6 4h12l-2 16H8zM7 12h10"/>',
  circle: '<path d="M20 12a8 8 0 1 1-3-6M17 2v4h-4"/>',
  beat: '<path d="M14 4l6 6-3 3-6-6zM12 10l-8 9"/>',
  shake: '<path d="M3 12h18M7 7l-4 5 4 5M17 7l4 5-4 5"/>',
  lift: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  pull: '<path d="M12 4v15M6 13l6 6 6-6"/>',
  strokes: '<path d="M7 4l-3 16M13 4l-3 16M19 4l-3 16"/>',
};
/** Halkanın altındaki kısa söz: hangi hareket. */
export const WORD = { drag: 'Sürükle', offer: 'Usulca uzat', hold: 'Basılı tut', balance: 'Dengede tut', fill: 'Doldur', circle: 'Çevir', beat: 'Vur', shake: 'Salla', lift: 'Kaldır', pull: 'Çek', strokes: 'Çapala' };
export const icon = (hand) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[hand]}</svg>`;
export const ringHtml = (hand) => `<i class="ring">${icon(hand)}<u></u></i><span>${WORD[hand]}</span>`;

const NEEDS_DRAG = new Set(['drag', 'offer']);

/**
 * ctx: { root, step(id) → boolean, toast(text), play(name), holding() → {label} | null, playerScreen() → {x,y} }
 * Halkalar `.mk.hand` düğmeleridir (data-hand, data-id).
 */
export function makeHands(ctx) {
  const layer = document.createElement('div'); layer.id = 'hands'; ctx.root.append(layer);
  const held = document.createElement('button'); held.type = 'button'; held.id = 'held'; held.hidden = true; layer.append(held);
  const meter = document.createElement('div'); meter.id = 'balance'; meter.hidden = true; meter.innerHTML = '<p></p><i><u></u><b></b></i>'; layer.append(meter);
  let g = null; // süren hareket
  const centre = (el) => { const r = el.getBoundingClientRect(), o = layer.getBoundingClientRect(); return { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top }; };
  const at = (e) => { const o = layer.getBoundingClientRect(); return { x: e.clientX - o.left, y: e.clientY - o.top }; };
  const fill = (k) => { const u = g?.el.querySelector('u'); if (u) u.style.setProperty('--k', Math.max(0, Math.min(1, k))); };
  const end = () => { if (!g) return; fill(0); g.el?.classList.remove('busy'); held.classList.remove('moving'); held.style.transform = ''; meter.hidden = true; g = null; };
  /** Bir tekrar oldu: kurala bildir. */
  const done = () => { const id = g.id; ctx.play('pop'); end(); ctx.step(id); };

  function start(el, e) {
    const hand = el.dataset.hand, p = at(e);
    g = { el, id: el.dataset.id, hand, pid: e.pointerId, p0: p, last: p, c: centre(el), t: 0, turn: 0, flips: 0, dir: 0, path: 0, value: 0, needle: 0.35, drift: 0.25, born: performance.now() };
    el.classList.add('busy');
    if (hand === 'balance') { meter.hidden = false; meter.querySelector('p').textContent = 'Parmağını sağa sola oynat: ibre ortada kalsın.'; }
  }
  function move(e) {
    if (!g || e.pointerId !== g.pid) return;
    const p = at(e), dx = p.x - g.last.x, dy = p.y - g.last.y, now = performance.now();
    if (g.hand === 'held') {
      held.style.transform = `translate(${p.x - g.p0.x}px, ${p.y - g.p0.y}px)`;
      const speed = Math.hypot(dx, dy) / Math.max(8, now - (g.time || g.born));
      g.fast = Math.max(speed, (g.fast || 0) * 0.85);
    } else if (g.hand === 'circle') {
      const a = Math.atan2(g.last.y - g.c.y, g.last.x - g.c.x), b = Math.atan2(p.y - g.c.y, p.x - g.c.x);
      if (Math.hypot(p.x - g.c.x, p.y - g.c.y) > 24) g.turn += Math.atan2(Math.sin(b - a), Math.cos(b - a));
      fill(Math.abs(g.turn) / 5.8);
      if (Math.abs(g.turn) > 5.8) { g.last = p; return done(); }
    } else if (g.hand === 'shake') {
      if (Math.abs(dx) > 3) { const d = Math.sign(dx); if (g.dir && d !== g.dir && Math.abs(p.x - g.turnX) > 36) g.flips += 1; if (d !== g.dir) g.turnX = g.last.x; g.dir = d; }
      fill(g.flips / 4);
      if (g.flips >= 4) return done();
    } else if (g.hand === 'lift' || g.hand === 'pull') {
      // Yavaş ve uzun bir çekiş; ani hareket sayılmaz.
      const travel = (g.hand === 'lift' ? g.p0.y - p.y : p.y - g.p0.y);
      fill(travel / 120);
      if (travel > 120) { if (now - g.born < 250) { ctx.toast('Yavaşça.'); return end(); } return done(); }
    } else if (g.hand === 'strokes') {
      if (dy > 0) g.path += dy; else if (dy < -4) { if (g.path > 70) g.flips += 1; g.path = 0; }
      fill((g.flips + Math.min(1, g.path / 70)) / 3);
      if (g.flips >= 2 && g.path > 70) return done();
    } else if (g.hand === 'balance') g.needle += dx / 240;
    g.last = p; g.time = now;
  }
  function up(e) {
    if (!g || e.pointerId !== g.pid) return;
    if (g.hand === 'held') {
      const p = at(e);
      let best = null, d = 110;
      for (const el of ctx.root.querySelectorAll('.mk.hand')) if (NEEDS_DRAG.has(el.dataset.hand) && el.style.visibility !== 'hidden') { const c = centre(el), k = Math.hypot(c.x - p.x, c.y - p.y); if (k < d) { d = k; best = el; } }
      const fast = (g.fast || 0) > 2.4;
      if (!best) return end();
      if (best.dataset.hand === 'offer' && fast) { ctx.toast('Birden uzattın; elin havada kaldı. Daha usulca.'); return end(); }
      g.id = best.dataset.id; return done();
    }
    if (g.hand === 'beat') {
      // Halka daralıp merkeze geldiğinde vur.
      const k = ((performance.now() % 1100) / 1100);
      if (k > 0.55) return done();
      ctx.toast('Halka kapanırken vur.');
    }
    end();
  }
  layer.addEventListener('pointermove', move);
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', end);
  addEventListener('pointerdown', (e) => {
    if (g) return;
    const el = e.target.closest?.('.mk.hand, #held');
    if (!el) return;
    e.preventDefault();
    if (el.id === 'held') { start(el, e); g.hand = 'held'; g.el = el; el.classList.add('moving'); return; }
    if (NEEDS_DRAG.has(el.dataset.hand)) { ctx.toast('Elindekini tutup buraya sürükle.'); return; }
    start(el, e);
  }, { capture: true });

  return {
    busy: () => !!g,
    /** Her karede: basılı tutma, doldurma ve denge zamanla ilerler. */
    update(dt) {
      for (const el of ctx.root.querySelectorAll('.mk.hand[data-hand="beat"] .ring')) el.style.setProperty('--b', ((performance.now() % 1100) / 1100).toFixed(2));
      const item = ctx.holding(), wants = !!ctx.root.querySelector('.mk.hand[data-hand="drag"], .mk.hand[data-hand="offer"]');
      held.hidden = !(item && wants);
      if (!held.hidden) {
        if (held.dataset.label !== item.label) { held.dataset.label = item.label; held.innerHTML = `<small>Elinde</small><b></b>`; held.querySelector('b').textContent = item.label; }
        const s = ctx.playerScreen(); held.style.left = `${s.x}px`; held.style.top = `${s.y}px`;
      }
      // Eldeki, hiçbir hareket halkasının üstünü örtmez: çakışırsa yana ya da aşağı kayar.
      if (!held.hidden && !g) {
        const rings = [...ctx.root.querySelectorAll('.mk.hand')].filter((e) => e.style.visibility !== 'hidden').map((e) => e.getBoundingClientRect());
        const s = ctx.playerScreen(), W = layer.clientWidth, H = layer.clientHeight, w = held.offsetWidth, h = held.offsetHeight, o = layer.getBoundingClientRect();
        const free = ([x, y]) => x - w / 2 > 8 && x + w / 2 < W - 8 && y + h < H - 8 && !rings.some((r) => x - w / 2 < r.right - o.left + 8 && x + w / 2 > r.left - o.left - 8 && y < r.bottom - o.top + 8 && y + h > r.top - o.top - 8);
        const spot = [[0, 0], [0, 80], [-170, 0], [170, 0], [-170, 90], [170, 90], [-300, 0], [300, 0]].map(([dx, dy]) => [s.x + dx, s.y + dy]).find(free) || [s.x, H - h - 12];
        held.style.left = `${spot[0]}px`; held.style.top = `${spot[1]}px`;
      }
      if (!g) return;
      if (g.hand !== 'held' && !g.el.isConnected) return end();
      if (g.hand === 'hold' || g.hand === 'fill') {
        const need = g.hand === 'hold' ? 2 : 1.6;
        g.value += dt / need; fill(g.value);
        if (g.hand === 'hold' && Math.hypot(g.last.x - g.p0.x, g.last.y - g.p0.y) > 60) return end();
        if (g.value >= 1) done();
      } else if (g.hand === 'balance') {
        // Sağanak ibreyi iter; ortada tutulan süre dolunca yük yerine konur. Devrilirse baştan, ceza yok.
        g.t += dt; g.drift += ((Math.sin(g.t * 2.3) + Math.sin(g.t * 3.7)) * 0.55 - g.drift) * dt * 2;
        g.needle += g.drift * dt * 0.9;
        g.needle = Math.max(-1, Math.min(1, g.needle));
        if (Math.abs(g.needle) < 0.42) g.value += dt / 2.4; else if (Math.abs(g.needle) > 0.95) { g.value = 0; meter.querySelector('p').textContent = 'Yana yattı! Parmağınla ortaya getir.'; }
        meter.querySelector('b').style.left = `${50 + g.needle * 46}%`; fill(g.value);
        if (g.value >= 1) done();
      }
    },
  };
}
