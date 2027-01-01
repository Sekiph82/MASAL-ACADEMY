// İyilik Şehri — el hareketleri: her iyilik kendi hareketiyle yapılır (sürükle, usulca uzat, basılı tut, dengede tut,
// çevir, vur, salla, kaldır, çek, doldur, çapala, yol çiz, çerçevele, it, savur, süpür, kaz, dök, yay, parmak ucu, tıklat). Kurallar değişmez: her başarılı hareket bir `do-` adımıdır.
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
  lead: '<path d="M4 20c0-8 16-8 16-16M15 4h5v5"/>',
  frame: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  push: '<path d="M12 21V9M7 14l5-5 5 5M5 4h14"/>',
  flick: '<path d="M6 20c2-9 6-13 12-15M12 4l7 1-2 7"/>',
  sweep: '<path d="M3 17c6-3 12-3 18 0M15 8l5 4-5 3M4 12h15"/>',
  dig: '<path d="M8 3l8 8M13 8l-7 7v4h4l7-7M4 22h16"/>',
  pour: '<path d="M4 5h11l-2 8H6zM15 7l5 3M19 15v1M17 19v1M21 19v1"/>',
  spread: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4M12 6v12"/>',
  steps: '<path d="M8 4v5M8 12v1M16 11v5M16 19v1"/>',
  knock: '<path d="M6 21V4h12v17M3 21h18M14 12h1"/>',
  steady: '<circle cx="12" cy="12" r="5"/><path d="M2 12h3M19 12h3M12 2v3M12 19v3"/>',
  brush: '<path d="M4 8c2-3 4 3 6 0s4 3 6 0 3 1 4 0M4 15c2-3 4 3 6 0s4 3 6 0 3 1 4 0"/>',
  weave: '<path d="M5 20l13-4-12-4 12-4-9-4"/>',
  lever: '<path d="M5 20C5 11 11 5 20 5M16 2l4 3-4 4"/>',
  arch: '<path d="M4 20v-6a8 8 0 0 1 16 0v6"/>',
  ear: '<path d="M17 4c-7-2-12 2-12 8s5 10 12 8"/>',
  row: '<path d="M3 7l7 9 2-4 2 4 7-9"/>',
  haul: '<path d="M6 4v11M18 4v11M2 11l4 4 4-4M14 11l4 4 4-4M4 20h16"/>',
};
/** Halkanın altındaki kısa söz: hangi hareket. */
export const WORD = { drag: 'Sürükle', offer: 'Usulca uzat', hold: 'Basılı tut', balance: 'Dengede tut', fill: 'Doldur', circle: 'Çevir', beat: 'Vur', shake: 'Salla', lift: 'Kaldır', pull: 'Çek', strokes: 'Çapala', lead: 'Yol çiz', frame: 'Çerçevele', push: 'İt', flick: 'Fırlat', sweep: 'Süpür', dig: 'Kaz', pour: 'Dök', spread: 'Yay', steps: 'Parmak ucunda', knock: 'Tıklat', steady: 'Sabit tut', brush: 'Ovala', weave: 'Ör', lever: 'Kolu çevir', arch: 'Kemer çiz', ear: 'Kulak ver', row: 'Kürek çek', haul: 'Birlikte çek' };
export const icon = (hand) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[hand]}</svg>`;
const HINT = { hold: 'Parmağını kaldırma.', fill: 'Dolana kadar basılı tut.', balance: 'Parmağını sağa sola oynat: ibre ortada kalsın.', circle: 'Parmağınla daire çiz.', shake: 'Sağa sola salla.', lift: 'Yavaşça yukarı kaldır.', pull: 'Aşağı doğru çek.', strokes: 'Yukarı aşağı sür.', beat: 'Halka kapanırken vur.', lead: 'Halkadan başla, yanındakine yol çiz.', frame: 'Köşeden köşeye çapraz çek.', push: 'Yukarı it ve tut.', flick: 'Hızlıca yukarı savur.', sweep: 'Bir yandan öbür yana süpür.', dig: 'Önce aşağı bastır, sonra yukarı at.', pour: 'Yana eğ ve öyle tut.', spread: 'Bir yana, sonra öbür yana aç.', steps: 'Yavaşça, kısa kısa üç kez aşağı çek.', knock: 'Tık, tık: kapıya vurur gibi.', steady: 'Sallanan halkayı parmağınla izle.', brush: 'Halkanın çevresinde küçük küçük ovala.', weave: 'Noktaları sırayla geç: bir sağ, bir sol.', lever: 'Noktaları izleyerek kolu çevir.', arch: 'Noktaları izleyerek kemer çiz.', ear: 'Noktaları izleyerek kulak biçimi çiz.', row: 'Noktaları izle: bir sola, bir sağa kürek.', haul: 'Halka kapanırken aşağı çek: üç kez.' };
/** İzlenen biçimler: basılan noktaya göre duraklar (hep yukarı doğru: parmak ekranın altından taşmaz). */
export const SHAPES = { weave: [[45, -30], [-35, -62], [45, -94], [-35, -124]], lever: [[12, -60], [52, -96], [112, -104]], arch: [[8, -68], [58, -108], [108, -68], [116, 0]], ear: [[-56, -18], [-78, -66], [-52, -112], [8, -120]], row: [[-66, -74], [-4, -12], [66, -74], [8, -6]] };
export const ringHtml = (hand, word) => `<i class="ring">${icon(hand)}<u></u></i><span>${word || WORD[hand]}</span>`;

const NEEDS_DRAG = new Set(['drag', 'offer']);
// Eldeki eşyanın tutma yeri: halka yerde (ayak dibinde), eşyanın üstünde çizgi yok.
const GRIP = '<svg viewBox="0 0 76 30" fill="none" stroke="currentColor" stroke-width="4" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="38" cy="15" rx="34" ry="11"/></svg>';

/**
 * ctx: { root, step(id) → boolean, toast(text), play(name), holding() → {label} | null, heldScreen(), footScreen(), followScreen() → {x,y} }
 * Halkalar `.mk.hand` düğmeleridir (data-hand, data-id).
 */
export function makeHands(ctx) {
  const layer = document.createElement('div'); layer.id = 'hands'; ctx.root.append(layer);
  const held = document.createElement('button'); held.type = 'button'; held.id = 'held'; held.hidden = true; layer.append(held);
  const meter = document.createElement('div'); meter.id = 'balance'; meter.hidden = true; meter.innerHTML = '<p></p><i><u></u><b></b><s></s></i>'; layer.append(meter);
  const box = document.createElement('div'); box.id = 'frame-box'; box.hidden = true; layer.append(box);
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); guide.id = 'trace'; guide.style.display = 'none'; layer.append(guide);
  let g = null; // süren hareket
  let taps = { id: null, n: 0, at: 0 };
  const centre = (el) => { const r = el.getBoundingClientRect(), o = layer.getBoundingClientRect(); return { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top }; };
  const at = (e) => { const o = layer.getBoundingClientRect(); return { x: e.clientX - o.left, y: e.clientY - o.top }; };
  const fill = (k) => { meter.querySelector('s').style.width = `${Math.max(0, Math.min(1, k)) * 100}%`; };
  const end = () => { if (!g) return; fill(0); g.el?.classList.remove('busy'); held.classList.remove('moving'); held.style.transform = ''; meter.hidden = true; box.hidden = true; guide.style.display = 'none'; ctx.root.classList.remove('acting'); g = null; };
  /** Bir tekrar oldu: kurala bildir. */
  const done = () => { const id = g.id; ctx.play('pop'); end(); ctx.step(id); };

  function start(el, e) {
    const hand = el.dataset.hand, p = at(e);
    g = { el, id: el.dataset.id, hand, pid: e.pointerId, p0: p, last: p, c: centre(el), t: 0, turn: 0, flips: 0, dir: 0, path: 0, value: 0, needle: 0.35, drift: 0.25, born: performance.now() };
    el.classList.add('busy');
    if (SHAPES[hand]) {
      // Biçim ekrana sığacak yana açılır.
      const xs = SHAPES[hand].map((q) => q[0]), W0 = layer.clientWidth, fits = (f) => p.x + Math.max(0, ...xs.map((x) => x * f)) < W0 - 30 && p.x + Math.min(0, ...xs.map((x) => x * f)) > 30;
      // Yol çocuktan uzağa açılır; ekrana sığmıyorsa öbür yana.
      const lean = Math.sign(xs.reduce((a, x) => a + x, 0)), away = lean && Math.abs(ctx.footScreen().x - p.x) < 220 && Math.sign(ctx.footScreen().x - p.x) === lean ? -1 : 1, flip = fits(away) ? away : -away;
      g.pts = SHAPES[hand].map(([x, y]) => [p.x + x * flip, p.y + y]); g.next = 0;
      guide.dataset.pts = JSON.stringify(g.pts.map(([x, y]) => [Math.round(x), Math.round(y)]));
      guide.innerHTML = `<polyline points="${[[p.x, p.y], ...g.pts].map((q) => q.join(',')).join(' ')}"/>${g.pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="13"${i ? '' : ' class="next"'}/>`).join('')}`;
      guide.style.display = '';
    }
    // Hareket sürerken ekranda yalnız görev satırı ve ilerleme çubuğu kalır.
    ctx.root.classList.add('acting');
    meter.hidden = !HINT[hand]; meter.classList.toggle('needle', hand === 'balance'); meter.querySelector('p').textContent = HINT[hand] || '';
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
    } else if (g.hand === 'lead') {
      const f = ctx.followScreen();
      fill(1 - Math.hypot(p.x - f.x, p.y - f.y) / (Math.hypot(g.p0.x - f.x, g.p0.y - f.y) || 1));
      g.path += Math.hypot(dx, dy);
      if (g.path > 60 && Math.hypot(p.x - f.x, p.y - f.y) < 70) { g.last = p; return done(); }
    } else if (g.hand === 'frame') {
      const w = p.x - g.p0.x, h = p.y - g.p0.y;
      box.hidden = false; Object.assign(box.style, { left: `${Math.min(g.p0.x, p.x)}px`, top: `${Math.min(g.p0.y, p.y)}px`, width: `${Math.abs(w)}px`, height: `${Math.abs(h)}px` });
      fill(Math.min(Math.abs(w) / 130, Math.abs(h) / 90));
    } else if (g.hand === 'sweep') {
      if (g.dir && Math.sign(dx) !== g.dir && Math.abs(dx) > 4) g.p0 = g.last;
      if (Math.abs(dx) > 3) g.dir = Math.sign(dx);
      fill(Math.abs(p.x - g.p0.x) / 140);
      if (Math.abs(p.x - g.p0.x) > 140) { g.last = p; return done(); }
    } else if (g.hand === 'dig') {
      if (p.y - g.p0.y > 60) { g.deep = Math.max(g.deep || 0, p.y); }
      fill(g.deep ? 0.5 + (g.deep - p.y) / 180 : (p.y - g.p0.y) / 120);
      if (g.deep && g.deep - p.y > 90) { g.last = p; return done(); }
    } else if (g.hand === 'spread') {
      const x = p.x - g.p0.x;
      if (!g.dir && Math.abs(x) > 80) g.dir = Math.sign(x);
      fill(g.dir ? 0.4 + (-x * g.dir + 80) / 280 : Math.abs(x) / 200);
      if (g.dir && -x * g.dir > 80) { g.last = p; return done(); }
    } else if (g.pts) {
      // Duraklar sırayla geçilir; iki olay arasında atlanan yol da sayılır.
      for (let k = 1; k <= 6 && g.next < g.pts.length; k++) {
        const [qx, qy] = g.pts[g.next];
        if (Math.hypot(g.last.x + dx * (k / 6) - qx, g.last.y + dy * (k / 6) - qy) < 34) { guide.children[g.next + 1].setAttribute('class', 'done'); g.next += 1; guide.children[g.next + 1]?.setAttribute('class', 'next'); }
      }
      fill(g.next / g.pts.length);
      if (g.next >= g.pts.length) { g.last = p; return done(); }
    } else if (g.hand === 'brush') {
      if (Math.hypot(p.x - g.p0.x, p.y - g.p0.y) < 90) g.path += Math.hypot(dx, dy);
      fill(g.path / 480);
      if (g.path > 480) { g.last = p; return done(); }
    } else if (g.hand === 'balance') g.needle += dx / 240;
    g.last = p; g.time = now;
  }
  /** Art arda kısa hareketler (tıklatma, adım): aynı halkada 2,5 sn içinde sayılır. */
  function count() {
    const now = performance.now();
    taps = { id: g.id, n: taps.id === g.id && now - taps.at < (g.hand === 'haul' ? 4500 : 2500) ? taps.n + 1 : 1, at: now };
    fill(taps.n / (g.hand === 'steps' || g.hand === 'haul' ? 3 : Number(g.el.dataset.n || 2)));
    const n = taps.n;
    if (n >= (g.hand === 'steps' || g.hand === 'haul' ? 3 : Number(g.el.dataset.n || 2))) taps = { id: null, n: 0, at: 0 }; else ctx.play('select');
    return n;
  }
  function up(e) {
    if (!g || e.pointerId !== g.pid) return;
    if (g.hand === 'held') {
      const p = at(e);
      // Hedef: yerdeki halka ya da kişinin / şeyin kendisi.
      let best = null, d = 120;
      for (const el of ctx.root.querySelectorAll('.mk.hand')) if (NEEDS_DRAG.has(el.dataset.hand) && el.style.visibility !== 'hidden') { const c = centre(el), k = Math.min(Math.hypot(c.x - p.x, c.y - p.y), Math.hypot(+el.dataset.tx - p.x, +el.dataset.ty - p.y)); if (k < d) { d = k; best = el; } }
      const fast = (g.fast || 0) > 2.4;
      if (!best) return end();
      if (best.dataset.hand === 'offer' && fast) { ctx.toast('Birden uzattın; elin havada kaldı. Daha usulca.'); return end(); }
      g.id = best.dataset.id; return done();
    }
    if (g.hand === 'flick') {
      const p = at(e), rise = g.p0.y - p.y;
      if (rise > 80 && performance.now() - g.born < 400) return done();
      ctx.toast('Daha hızlı savur.');
    }
    if (g.hand === 'frame') { const p = at(e); if (Math.abs(p.x - g.p0.x) >= 130 && Math.abs(p.y - g.p0.y) >= 90) return done(); ctx.toast('Daha geniş bir kare çiz.'); }
    if (g.hand === 'steps') {
      const p = at(e), len = p.y - g.p0.y;
      if (len > 30) {
        if (len / Math.max(1, performance.now() - g.born) > 0.9) { ctx.toast('Ayak sesin duyuldu; daha yavaş.'); taps.n = 0; } else if (count() >= 3) return done();
      }
    }
    if (g.hand === 'knock' && Math.hypot(at(e).x - g.p0.x, at(e).y - g.p0.y) < 30) { if (count() >= Number(g.el.dataset.n || 2)) return done(); }
    if (g.hand === 'haul' && at(e).y - g.p0.y > 30) {
      if (((performance.now() % 1400) / 1400) > 0.45) { if (count() >= 3) return done(); } else ctx.toast('Komşuyla aynı anda: halka kapanırken çek.');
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
    if (el.id === 'held') { start(el, e); g.hand = 'held'; g.el = el; el.classList.add('moving'); ctx.root.classList.add('acting'); meter.hidden = true; return; }
    if (NEEDS_DRAG.has(el.dataset.hand)) { ctx.toast('Elindekini tutup buraya sürükle.'); return; }
    start(el, e);
  }, { capture: true });

  return {
    busy: () => !!g,
    /** Her karede: basılı tutma, doldurma ve denge zamanla ilerler. */
    update(dt) {
      for (const el of ctx.root.querySelectorAll('.mk.hand[data-hand="beat"] .ring, .mk.hand[data-hand="haul"] .ring')) el.style.setProperty('--b', ((performance.now() % (el.parentElement.dataset.hand === 'haul' ? 1400 : 1100)) / (el.parentElement.dataset.hand === 'haul' ? 1400 : 1100)).toFixed(2));
      const now = performance.now() / 1000, sway = `${(Math.sin(now * 1.9) * 30).toFixed(1)}px ${(Math.sin(now * 2.7) * 14 - 8).toFixed(1)}px`;
      for (const el of ctx.root.querySelectorAll('.mk.hand[data-hand="steady"] .ring')) el.style.translate = sway;
      const item = ctx.holding(), wants = !!ctx.root.querySelector('.mk.hand[data-hand="drag"], .mk.hand[data-hand="offer"]');
      held.hidden = !(item && wants);
      const ground = held.hidden ? null : ctx.footScreen();
      if (!held.hidden) {
        if (held.dataset.label !== item.label) { held.dataset.label = item.label; held.innerHTML = GRIP; held.setAttribute('aria-label', `${item.label}: tut ve sürükle`); }
        // Tutma yeri eşyanın üstünde görünmez; halkası çocuğun ayağının dibinde, yerdedir.
        if (!g) { const s = ctx.heldScreen(), h = Math.max(76, ground.y - s.y + 60); held.style.left = `${s.x}px`; held.style.top = `${s.y - 38 + h / 2}px`; held.style.height = `${h}px`; }
      }
      if (!g) return;
      if (g.hand !== 'held' && !g.el.isConnected) return end();
      if (g.hand === 'push' || g.hand === 'pour') {
        const on = g.hand === 'push' ? g.p0.y - g.last.y > 80 : Math.abs(g.last.x - g.p0.x) > 80;
        g.value = on ? g.value + dt / 1.1 : 0; fill(on ? 0.25 + g.value * 0.75 : 0.2 * Math.min(1, Math.hypot(g.last.x - g.p0.x, g.last.y - g.p0.y) / 80));
        if (g.value >= 1) done();
      } else if (g.hand === 'hold' || g.hand === 'fill') {
        const need = g.hand === 'hold' ? 2 : 1.6;
        g.value += dt / need; fill(g.value);
        if (g.hand === 'hold' && Math.hypot(g.last.x - g.p0.x, g.last.y - g.p0.y) > 60) return end();
        if (g.value >= 1) done();
      } else if (g.hand === 'steady') {
        // Sallanan halka parmağın altında kaldıkça dolar; kaçınca durur, ceza yok.
        const r = centre(g.el.querySelector('.ring'));
        if (Math.hypot(g.last.x - r.x, g.last.y - r.y) < 46) g.value += dt / 2; fill(g.value);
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
