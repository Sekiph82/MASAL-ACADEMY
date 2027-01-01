// Liman koşusu: saf benzetim (DOM yok, rastgelelik yok), 60 adım/sn. Görünüm bunu yalnız çizer.
// Koşu becerisi öğrenmeyi ölçmez: paylaşım rıhtımda, süresiz yapılır.
(() => {
  'use strict';
  const DT = 1 / 60;
  const LANE = 1.7;          // şerit genişliği (m)
  const LANE_V = 10.6;       // şerit değiştirme: ~0,16 sn
  const BASE = 9, WET = 12.4; // koşu ve ıslak zeminde karın üstü hızı
  const G = 19, JUMP = 6.6;
  const BUFFER = 0.12, COYOTE = 0.1, SLIDE = 0.8;
  const FLAG = 272, STOP = 277.5, END = 282;
  const NEED = { a: 24, p: 36 };

  // Parkur: [yol (m), şerit, tür]. a elma demeti, p erik demeti (3'er), f fıçı, s sandık yığını, n ağ kapısı,
  // v vinç yükü, b kırık iskele, w su birikintisi (uzunluk).
  const L = (s, type, lane = 0, len = 0) => ({ s, type, lane, len });
  const COURSE = [
    L(14, 'a', 0), L(23, 'p', 1), L(34, 'f', 0), L(37, 'p', -1), L(46, 'w', 0, 12), L(50, 'p', 0),
    L(58, 'n', 0), L(66, 'a', -1), L(76, 's', -1), L(77, 'p', 0), L(88, 'f', 1), L(91, 'a', 1),
    L(102, 'b', 0), L(110, 'p', -1), L(120, 'w', 1, 14), L(124, 'p', 1), L(134, 's', 1), L(134, 'f', 0),
    L(140, 'a', -1), L(152, 'v', 0), L(156, 'p', -1), L(166, 'n', 0), L(172, 'a', 0), L(182, 's', 0),
    L(182, 'p', 1), L(192, 'f', -1), L(194, 'p', 1), L(204, 'w', -1, 14), L(208, 'a', -1), L(218, 'b', 0),
    L(225, 'p', 0), L(232, 'v', -1), L(234, 'a', 1), L(242, 'p', 0), L(249, 'a', 0), L(256, 'p', -1),
  ];

  function make() {
    return {
      t: 0, s: 0, v: BASE, lane: 0, x: 0, y: 0, vy: 0, air: false, coy: 0, buf: 0, slide: 0, wet: false,
      pile: '', got: { a: 0, p: 0 }, stumbles: 0, stun: 0, loose: [], dead: null, banked: false, wait: false,
      items: COURSE.map((c, i) => ({ id: i, ...c, done: false })), next: COURSE.length, ev: [], fx: 0,
    };
  }
  const ev = (w, type, data = {}) => { w.ev.push({ type, n: ++w.fx, ...data }); if (w.ev.length > 40) w.ev.shift(); };

  /** Yığının tepesinden n meyve dökülür; 2 sn içinde aynı şeride geçilirse geri toplanır. */
  function spill(w, n) {
    const k = Math.min(n, w.pile.length);
    for (let i = 0; i < k; i++) {
      const kind = w.pile[w.pile.length - 1];
      w.pile = w.pile.slice(0, -1); w.got[kind] -= 1;
      w.loose.push({ id: w.fx * 100 + i, kind, lane: ((i % 3) - 1), s: w.s + 4 + (i % 4) * 1.4, t: 2, v: w.v * 0.55 });
    }
    if (k) ev(w, 'spill', { n: k });
  }
  function stumble(w, what) {
    w.stumbles += 1; w.stun = 1;
    if (w.stumbles >= 2) { w.dead = 'kaz'; ev(w, 'crash', { what: 'kaz' }); return; }
    ev(w, 'stumble', { what });
    spill(w, 6);
  }
  /** Kaçan demet ileride yeniden çıkar: koşu becerisi meyve sayısını değiştirmez. */
  function offerAgain(w, kind) {
    const taken = w.items.filter((i) => i.type === kind && !i.done).length;
    if (w.got[kind] + taken * 3 >= NEED[kind]) return;
    for (let s = Math.max(w.s + 24, 60); s < 262; s += 3) {
      if (w.items.some((i) => !i.done && Math.abs(i.s - s) < 5)) continue;
      w.items.push({ id: w.next++, s, type: kind, lane: (w.next % 3) - 1, len: 0, done: false });
      return;
    }
  }

  function tick(w, input = {}) {
    if (w.dead || w.banked) return w;
    w.t += DT;
    if (input.left && w.lane > -1) { w.lane -= 1; ev(w, 'lane', { d: -1 }); }
    if (input.right && w.lane < 1) { w.lane += 1; ev(w, 'lane', { d: 1 }); }
    if (input.jump) w.buf = BUFFER;
    if (input.slide && !w.air) { if (w.slide <= 0) ev(w, 'slide'); w.slide = SLIDE; }
    else if (input.slide && w.air) { w.vy = Math.min(w.vy, -6); w.slide = SLIDE; }
    // Zıplama: basış 120 ms hatırlanır, kenardan sonra 100 ms hoşgörü.
    const grounded = !w.air || w.coy > 0;
    if (w.buf > 0 && grounded) {
      w.buf = 0; w.vy = JUMP; w.air = true; w.coy = 0; w.slide = 0; w.wait = false; ev(w, 'jump');
      if (w.s > FLAG - 11) { w.banked = true; w.y = 0.1; ev(w, 'bank'); return w; }
    }
    w.buf = Math.max(0, w.buf - DT);
    const tx = w.lane * LANE;
    w.x += Math.max(-LANE_V * DT, Math.min(LANE_V * DT, tx - w.x));
    if (w.air) {
      w.coy = Math.max(0, w.coy - DT);
      if (w.coy <= 0) { w.vy -= G * DT; w.y += w.vy * DT; }
      if (w.y <= 0 && w.vy < 0) { w.y = 0; w.vy = 0; w.air = false; ev(w, 'land'); }
    }
    w.slide = Math.max(0, w.slide - (w.wet && input.hold ? 0 : DT));
    w.wet = w.items.some((i) => i.type === 'w' && w.s >= i.s && w.s <= i.s + i.len && Math.abs(w.x - i.lane * LANE) < LANE * 0.75);
    const want = w.stun > 0 ? BASE * 0.72 : w.wet && w.slide > 0 ? WET : BASE + Math.min(1.2, w.s / 200);
    w.v += Math.max(-14 * DT, Math.min(6 * DT, want - w.v));
    w.stun = Math.max(0, w.stun - DT);
    if (w.s >= STOP) { w.v = 0; if (!w.wait) { w.wait = true; ev(w, 'wait'); } }
    const before = w.s;
    w.s = Math.min(STOP, w.s + w.v * DT);

    for (const it of w.items) {
      if (it.done || it.type === 'w') continue;
      const dx = Math.abs(w.x - it.lane * LANE);
      if (it.type === 'a' || it.type === 'p') {
        if (w.s >= it.s - 0.4 && before <= it.s + 1.6 && dx < 0.85 && w.y < 1.5) {
          it.done = true;
          const n = Math.min(3, NEED[it.type] - w.got[it.type]);
          w.got[it.type] += n; w.pile += it.type.repeat(n);
          if (n) ev(w, 'pick', { kind: it.type, n, id: it.id });
        } else if (w.s > it.s + 1.6) { it.done = true; it.missed = true; offerAgain(w, it.type); }
        continue;
      }
      if (before > it.s + 0.9) { it.done = true; continue; }
      // Çarpışma kutuları göründüğünden yaklaşık %15 küçüktür.
      if (w.s < it.s - 0.45 || w.s > it.s + 0.45) continue;
      if (it.type === 'f') { if (dx < 0.9 && w.y < 0.5) { it.done = true; it.hit = true; stumble(w, 'f'); } }
      else if (it.type === 'n') { if (w.slide <= 0) { it.done = true; it.hit = true; stumble(w, 'n'); } else if (!it.passed) { it.passed = true; ev(w, 'under'); } }
      else if (it.type === 's' || it.type === 'v') { if (dx < 0.95) { it.done = true; it.hit = true; w.dead = it.type; ev(w, 'crash', { what: it.type }); } }
      else if (it.type === 'b') {
        if (w.y <= 0.01 && w.s > it.s - 0.4 && w.s < it.s + 0.4) {
          if (!w.air) { w.air = true; w.coy = COYOTE; w.vy = 0; }
          else if (w.coy <= 0) { it.done = true; w.dead = 'b'; w.y = -0.2; ev(w, 'crash', { what: 'b' }); }
        }
      }
      if (w.dead) break;
    }
    for (const f of w.loose) {
      f.t -= DT; f.s += f.v * DT; f.v *= 0.985;
      if (f.t > 0 && f.t < 1.75 && Math.abs(w.s - f.s) < 0.9 && Math.abs(w.x - f.lane * LANE) < 0.95) {
        f.t = -1; f.got = true; w.got[f.kind] += 1; w.pile += f.kind; ev(w, 'catch', { kind: f.kind });
      }
    }
    for (const f of w.loose) if (f.t <= 0 && !f.got) offerAgain(w, f.kind);
    w.loose = w.loose.filter((f) => f.t > 0);
    return w;
  }

  /** Doğrulayıcı ve sınamalar için doğru oyuncu: her engeli geçer, meyveye yönelir. */
  function pilot(w) {
    const out = {};
    if (w.s >= FLAG - 6) { out.jump = !w.air; return out; }
    const hard = (lane, near) => w.items.some((i) => !i.done && (i.type === 's' || i.type === 'v') && i.lane === lane && i.s - w.s > -0.5 && i.s - w.s < near);
    const barrel = (lane, near) => w.items.some((i) => !i.done && i.type === 'f' && i.lane === lane && i.s - w.s > 0 && i.s - w.s < near);
    const fruit = w.items.filter((i) => !i.done && (i.type === 'a' || i.type === 'p') && i.s > w.s && i.s - w.s < 14).sort((a, b) => a.s - b.s)[0];
    let want = fruit ? fruit.lane : w.lane;
    if (hard(want, 8)) want = [0, -1, 1].find((l) => !hard(l, 8) && Math.abs(l - w.lane) < 2) ?? [0, -1, 1].find((l) => !hard(l, 8)) ?? want;
    // Aradaki şerit doluysa henüz geçme.
    if (Math.abs(want - w.lane) === 2 && hard(0, 5)) want = w.lane;
    const step = Math.sign(want - w.lane);
    if (step && !hard(w.lane + step, 4) && Math.abs(w.x - w.lane * LANE) < 0.2) { if (step < 0) out.left = true; else out.right = true; }
    for (const i of w.items) {
      if (i.done) continue;
      const d = i.s - w.s;
      if (i.type === 'n' && d > 0 && d < 3.5 && w.slide < 0.2) out.slide = true;
      if (i.type === 'b' && d > 0 && d < 2.6 && !w.air) out.jump = true;
    }
    if (barrel(w.lane, 2.8) && !w.air) out.jump = true;
    return out;
  }

  window.KOS = { DT, LANE, FLAG, STOP, END, NEED, COURSE, BASE, WET, make, tick, pilot };
})();
