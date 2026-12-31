// İp bölümleri: asılı kasalar, parmakla kesilen ipler, baloncuk, hava körüğü, otomatik ip. DOM yok; sabit adım 1/120 sn.
// Kurallarda yeri yok: kasanın Yutak'a ulaşması kurala “drop-<yuva>” eylemi olarak bildirilir.
(() => {
  const DT = 1 / 120, G = 1800, SEG = 10, W = 1150, H = 800;
  const CRATE_R = 44, MOUTH_R = 72, STAR_R = 56, BUBBLE_R = 68, ITER = 14;
  // x: 0..1150 sahne, y: oyun yüksekliği. crates: [x, y, hızX]; ropes: [kasa, çiviX, çiviY, uzunluk (yoksa başlangıç mesafesi)].
  const MOUTH = { x: 575, y: 690 };
  const LEVELS = [
    { n: 1, crates: [[153, 389], [997, 389], [490, 330]], ropes: [[0, 320, 190], [1, 830, 190], [2, 575, 110]], stars: [[366, 467], [469, 574], [733, 508]] },
    { n: 2, crates: [[285, 428], [865, 428], [575, 330]], ropes: [[0, 150, 230], [0, 420, 230], [1, 730, 230], [1, 1000, 230], [2, 575, 200]], stars: [[420, 470], [730, 470], [575, 520]] },
    { n: 3, crates: [[193, 389], [957, 389], [490, 330]], ropes: [[0, 360, 190], [1, 790, 190], [2, 575, 110]], bubbles: [[575, 560]], stars: [[360, 452], [575, 470], [575, 385]] },
    { n: 4, crates: [[340, 460], [810, 460], [690, 300]], ropes: [[0, 340, 240], [1, 810, 240], [2, 690, 130]], bellows: [[130, 530, 1], [1020, 530, -1], [1040, 300, -1, 100, 2, 210]], stars: [[340, 560], [460, 620], [810, 560]],
      air: { reach: 360, band: 170, v: 3.4, fall: 0 }, mouth: 84, cushion: 6 }, // pencereler: üfle-kes ve kes-üfle yaklaşık yarım saniye
    { n: 5, crates: [[131, 325], [1019, 325], [575, 215]], ropes: [[0, 290, 200], [1, 860, 200], [2, 575, 120]], autos: [[575, 290, 150]], bubbles: [[575, 545]], bellows: [[130, 560, 1], [1020, 560, -1]], stars: [[360, 380], [575, 400], [790, 380]] },
  ];

  const AIR = { reach: 330, band: 120, v: 6.4, fall: 2.6 };
  const P = (x, y) => ({ x, y, px: x, py: y });
  function makeRope(c, ax, ay, len) {
    const d = len || Math.hypot(c.x - ax, c.y - ay);
    return { c: c.i, ax, ay, len: d, on: true, pts: Array.from({ length: SEG - 1 }, (_, k) => P(ax + ((c.x - ax) * (k + 1)) / SEG, ay + ((c.y - ay) * (k + 1)) / SEG)), tail: null };
  }
  /** skip: bu denemede teslim edilmiş kasalar (sahnede yok). */
  function make(n, skip = []) {
    const L = LEVELS[n - 1];
    const w = { n, t: 0, L, mouth: MOUTH, near: false, jam: false, freed: new Set(), crates: [], ropes: [], bubbles: (L.bubbles || []).map(([x, y]) => ({ x, y, crate: null, popped: false })),
      bellows: (L.bellows || []).map(([x, y, dir, band, v, fall]) => ({ x, y, dir, band, v, fall, puff: -1 })), autos: (L.autos || []).map(([x, y, r]) => ({ x, y, r, used: [] })), stars: L.stars.map(([x, y]) => ({ x, y, got: false })) };
    w.crates = L.crates.map(([x, y], i) => ({ i, ...P(x, y), state: skip.includes(i) ? 'eaten' : 'on', bubble: null }));
    w.ropes = L.ropes.filter(([c]) => !skip.includes(c)).map(([c, ax, ay, len]) => makeRope(w.crates[c], ax, ay, len));
    return w;
  }
  const held = (w, i) => w.ropes.some((r) => r.on && r.c === i);

  function chain(pts, ax, ay, end, seg) {
    // Süs zinciri: çividen kasaya (ya da boşta sallanan uca) eşit aralıklı halkalar.
    for (let it = 0; it < 8; it++) {
      let prev = { x: ax, y: ay, fixed: true };
      const all = end ? [...pts, { x: end.x, y: end.y, fixed: true }] : pts;
      for (const q of all) {
        const dx = q.x - prev.x, dy = q.y - prev.y, d = Math.hypot(dx, dy) || 1e-6;
        if (d > seg) {
          const f = (d - seg) / d;
          if (prev.fixed && !q.fixed) { q.x -= dx * f; q.y -= dy * f; } else if (!prev.fixed && q.fixed) { prev.x += dx * f; prev.y += dy * f; } else if (!prev.fixed) { q.x -= dx * f / 2; q.y -= dy * f / 2; prev.x += dx * f / 2; prev.y += dy * f / 2; }
        }
        prev = q;
      }
    }
  }
  function drift(p, g, damp) { const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * DT * DT; }

  // Sallanma sönmez (çocuk beklerken bölüm çözümsüz kalmasın): tek ipli kasanın enerjisi korunur.
  function keepSwing(w, c) {
    const ropes = w.ropes.filter((r) => r.on && r.c === c.i);
    if (c.state !== 'on' || c.bubble !== null || ropes.length !== 1) { c.E = null; return; }
    const v = Math.hypot(c.x - c.px, c.y - c.py) / DT;
    if (c.E == null) { c.E = 0.5 * v * v - G * c.y; return; }
    const need = Math.sqrt(Math.max(0, 2 * (c.E + G * c.y)));
    if (v < 40 || need < 40) return;
    const k = Math.max(0.995, Math.min(1.005, need / v));
    c.px = c.x - (c.x - c.px) * k; c.py = c.y - (c.y - c.py) * k;
  }

  /** Bir adım; olan olayları döndürür: eat, miss, star, catch, bubble. */
  function step(w) {
    const ev = [];
    w.t += 1;
    // Tek kasa kuralı: aynı kaydırmada ya da aynı anda iki kasa boşta kalırsa Yutak ağzını kapatır; hiçbiri yenmez.
    if (!w.jam && (w.freed.size > 1 || w.crates.filter((c) => c.state === 'on' && !held(w, c.i)).length > 1)) { w.jam = true; ev.push({ type: 'jam' }); }
    for (const c of w.crates) {
      if (c.state !== 'on') continue;
      if (c.glide && c.bubble === null) { const vx = (c.x - c.px) * (1 - w.L.cushion * DT); c.px = c.x - vx; drift(c, G, 1); }
      else if (c.bubble !== null) drift(c, -620, 0.975); else drift(c, G, held(w, c.i) ? 1 : 0.9994);
    }
    for (let it = 0; it < ITER; it++) for (const r of w.ropes) {
      if (!r.on) continue;
      const c = w.crates[r.c], dx = c.x - r.ax, dy = c.y - r.ay, d = Math.hypot(dx, dy);
      if (d > r.len) { c.x = r.ax + (dx * r.len) / d; c.y = r.ay + (dy * r.len) / d; }
    }
    for (const c of w.crates) keepSwing(w, c);
    if (!w.bare) for (const r of w.ropes) { // ip halkaları yalnız süstür ve kaydırma sınaması içindir; çözücü atlar
      const seg = r.len / SEG;
      for (const q of r.pts) drift(q, G, 0.99);
      if (r.on) chain(r.pts, r.ax, r.ay, w.crates[r.c], seg);
      else {
        chain(r.pts.slice(0, r.cutAt), r.ax, r.ay, null, seg);
        for (const q of r.tail || []) { /* kasadan sarkan uç */ void q; }
        const c = w.crates[r.c], low = r.pts.slice(r.cutAt).reverse();
        if (c.state === 'on') chain(low, c.x, c.y, null, seg);
      }
    }
    for (const c of w.crates) {
      if (c.state !== 'on') continue;
      if (w.touched && !w.jam) for (const s of w.stars) if (!s.got && Math.hypot(c.x - s.x, c.y - s.y) < STAR_R) { s.got = true; ev.push({ type: 'star' }); }
      if (c.bubble === null) for (let k = 0; k < w.bubbles.length; k++) {
        const b = w.bubbles[k];
        if (!b.popped && b.crate === null && !held(w, c.i) && Math.hypot(c.x - b.x, c.y - b.y) < BUBBLE_R) {
          b.crate = c.i; c.bubble = k; c.px = c.x - (c.x - c.px) * 0.25; c.py = c.y - (c.y - c.py) * 0.2; ev.push({ type: 'bubble', i: c.i });
        }
      }
      for (const a of w.autos) if (!a.used.includes(c.i) && c.bubble === null && !held(w, c.i) && Math.hypot(c.x - a.x, c.y - a.y) < a.r) {
        a.used.push(c.i);
        w.ropes.push(makeRope(c, a.x, a.y, Math.max(110, Math.hypot(c.x - a.x, c.y - a.y))));
        ev.push({ type: 'catch', i: c.i });
      }
      if (!w.jam && Math.hypot(c.x - w.mouth.x, c.y - w.mouth.y) < (w.L.mouth || MOUTH_R)) {
        c.state = 'eaten'; w.ropes = w.ropes.filter((r) => r.c !== c.i); ev.push({ type: 'eat', i: c.i });
      } else if (c.x < -70 || c.x > W + 70 || c.y > H + 70 || c.y < -60) { c.state = 'gone'; ev.push({ type: 'miss', i: c.i }); }
    }
    w.near = w.crates.some((c) => c.state === 'on' && Math.hypot(c.x - w.mouth.x, c.y - w.mouth.y) < 190);
    return ev;
  }

  const sideOf = (ax, ay, bx, by, px, py) => Math.sign((bx - ax) * (py - ay) - (by - ay) * (px - ax));
  function near(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px - ax - k * dx, py - ay - k * dy);
  }
  /** Parmağın (x1,y1)->(x2,y2) çizgisi ipleri keser; kesilen ip sayısı. Parmak payı: 16 birim. */
  function slice(w, x1, y1, x2, y2) {
    let n = 0;
    for (const r of w.ropes) {
      if (!r.on || w.crates[r.c].locked) continue; // ipucuyla soluklaşan kasanın ipi kesilmez
      const nodes = [{ x: r.ax, y: r.ay }, ...r.pts, w.crates[r.c]];
      for (let k = 0; k < nodes.length - 1; k++) {
        const a = nodes[k], b = nodes[k + 1];
        const crosses = sideOf(x1, y1, x2, y2, a.x, a.y) !== sideOf(x1, y1, x2, y2, b.x, b.y) && sideOf(a.x, a.y, b.x, b.y, x1, y1) !== sideOf(a.x, a.y, b.x, b.y, x2, y2);
        if (crosses || (near(x2, y2, a.x, a.y, b.x, b.y) < 16 && Math.hypot(x2 - x1, y2 - y1) > 3)) { r.on = false; r.cutAt = Math.min(k, r.pts.length); r.cutTime = w.t; w.touched = true; if (!held(w, r.c)) w.freed.add(r.c); n++; break; }
      }
    }
    return n;
  }
  function cutRope(w, k) { const r = w.ropes[k]; if (!r || !r.on || w.crates[r.c].locked) return false; w.touched = true; r.on = false; r.cutAt = SEG >> 1; r.cutTime = w.t; if (!held(w, r.c)) w.freed.add(r.c); return true; }
  /** Parmak ekrana yeni değdi: tek kasa kuralı her kaydırma için yeniden sayılır. */
  const newStroke = (w) => w.freed.clear();
  function pop(w, k) { const b = w.bubbles[k]; if (!b || b.popped || b.crate === null) return false; const c = w.crates[b.crate]; c.bubble = null; b.popped = true; b.crate = null; return true; }
  function puff(w, k) {
    const f = w.bellows[k]; if (!f) return false;
    f.puff = w.t; w.touched = true;
    for (const c of w.crates) {
      const dx = (c.x - f.x) * f.dir, dy = c.y - f.y;
      const A = w.L.air || AIR;
      const loose = !held(w, c.i) && w.L.cushion;
      if (c.state !== 'on' || dx < 0 || dx > A.reach || Math.abs(dy) > ((loose ? f.fall : f.band) || A.band)) continue;
      c.E = null;
      if (!loose) { c.px -= f.dir * ((f.v || A.v) - (dx / A.reach) * A.fall); continue; } // hız ekle (adım başına birim)
      // Hava yastığı: düşen kasayı bir an tutar ve ağza doğru üfler; hava sürtünmesi yanlamasına hızı söndürür.
      // Böylece üfleme anı biraz erken ya da geç olsa da kasa aynı yere iner.
      c.glide = true; c.py = c.y; c.px = c.x - (w.mouth.x - c.x) * w.L.cushion * DT;
    }
    return true;
  }
  /** Parmağın değdiği düğme: baloncuk ya da körük. */
  function tap(w, x, y) {
    for (let k = 0; k < w.bubbles.length; k++) { const b = w.bubbles[k]; if (b.crate !== null) { const c = w.crates[b.crate]; if (Math.hypot(x - c.x, y - c.y) < BUBBLE_R + 30) return pop(w, k) ? 'pop' : null; } }
    for (let k = 0; k < w.bellows.length; k++) if (Math.hypot(x - w.bellows[k].x, y - w.bellows[k].y) < 85) { puff(w, k); return 'puff'; }
    return null;
  }

  /**
   * Belirlenimci çözücü: verilen kasayı Yutak'a götüren dokunuş planı [{at, do:'cut'|'pop'|'puff', k}].
   * at: bölüm başından adım sayısı. Ağaç araması; her hamle için zaman 1/10 sn aralıkla denenir.
   */
  function solve(w0, target, { depth = 4, every = 12, span = 420 } = {}) {
    const clone = (w) => ({ ...w, bare: true, freed: new Set(), // her hamle ayrı bir dokunuştur
       crates: w.crates.map((c) => ({ ...c })), ropes: w.ropes.map((r) => ({ ...r, pts: r.pts.map((p) => ({ ...p })) })), bubbles: w.bubbles.map((b) => ({ ...b })), bellows: w.bellows.map((b) => ({ ...b })), autos: w.autos.map((a) => ({ ...a, used: a.used.slice() })), stars: w.stars.map((s) => ({ ...s })) });
    const moves = (w) => {
      const m = [];
      w.ropes.forEach((r, k) => { if (r.on && r.c === target) m.push(['cut', k]); });
      w.bubbles.forEach((b, k) => { if (b.crate === target) m.push(['pop', k]); });
      if (w.crates[target].state === 'on') w.bellows.forEach((_, k) => m.push(['puff', k]));
      return m;
    };
    const run = (w, n) => { for (let i = 0; i < n; i++) for (const e of step(w)) { if (e.type === 'eat') return e.i === target ? 'win' : 'fail'; if (e.type === 'miss' && e.i === target) return 'fail'; } return null; };
    let budget = 60000;
    function search(w, d) {
      if (d === 0 || budget <= 0) return null;
      const base = clone(w);
      for (let wait = 0; wait <= span; wait += every) {
        for (const [what, k] of moves(base)) {
          if (budget-- <= 0) return null;
          const t = clone(base);
          if (what === 'cut') cutRope(t, k); else if (what === 'pop') pop(t, k); else puff(t, k);
          const head = { at: base.t, do: what, k };
          const end = run(t, 90);
          if (end === 'win') return [head];
          if (end === 'fail') continue;
          if (d > 1) { const rest = search(t, d - 1); if (rest) return [head, ...rest]; }
          if (run(t, 210) === 'win') return [head];
        }
        const end = run(base, every);
        if (end === 'win') return [];
        if (end) return null;
      }
      return null;
    }
    return search(clone(w0), depth);
  }

  window.KF_ROPE = { DT, W, H, LEVELS, CRATE_R, MOUTH_R, BUBBLE_R, make, step, slice, newStroke, cutRope, pop, puff, tap, solve, held };
})();
