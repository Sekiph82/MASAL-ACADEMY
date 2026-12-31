// Küçük, belirlenimci ip-kasa benzetimi (Verlet). Kurallarda yeri yok; yalnız görünüm kullanır. Sabit adım: 1/120 sn.
(() => {
  const DT = 1 / 120, G = 2000, DAMP = 0.992, ITER = 24;
  const P = (x, y, w = 1) => ({ x, y, px: x, py: y, w });
  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

  /** Harf kasaları yan yana bir zincir; iki uçtan iple asılı. */
  function makeWord({ n, pitch, cx, railY, ropeLen }) {
    const x0 = cx - (pitch * (n - 1)) / 2;
    const pts = Array.from({ length: n }, (_, i) => P(x0 + i * pitch, railY + ropeLen));
    const world = {
      pts, links: [], bends: [], ropes: [
        { ax: x0, ay: railY, p: 0, len: ropeLen, on: true },
        { ax: x0 + pitch * (n - 1), ay: railY, p: n - 1, len: ropeLen, on: true },
      ], winch: null, pitch, rest: pts.map((q) => ({ x: q.x, y: q.y })),
    };
    for (let i = 0; i < n - 1; i++) world.links.push({ a: i, b: i + 1, len: pitch, on: true });
    for (let i = 0; i < n - 2; i++) world.bends.push({ a: i, b: i + 2, len: pitch * 2 });
    return world;
  }
  const spans = (w, a, b) => { for (let i = a; i < b; i++) if (!w.links[i].on) return false; return true; };
  function cut(w, k) { if (w.links[k - 1]) w.links[k - 1].on = false; }
  function join(w, k) { if (w.links[k - 1]) w.links[k - 1].on = true; }
  function cutRope(w, side) { w.ropes[side].on = false; }
  function tieAll(w) { w.ropes.forEach((r) => { r.on = true; }); }
  /** Vinç: noktaları hedefe doğru yumuşakça çeker (hedef null ise o nokta serbest). */
  function winch(w, targets) { w.winch = targets; }

  function solve(a, b, len, k = 1) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, f = ((d - len) / d) * k, tw = a.w + b.w;
    if (!tw) return;
    a.x += dx * f * (a.w / tw); a.y += dy * f * (a.w / tw); b.x -= dx * f * (b.w / tw); b.y -= dy * f * (b.w / tw);
  }
  function step(w, floor = Infinity) {
    w.pts.forEach((p, i) => {
      const vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G * DT * DT;
      const t = w.winch && w.winch[i];
      if (t) { p.x += (t.x - p.x) * 0.06; p.y += (t.y - p.y) * 0.06; p.px += (p.x - p.px) * 0.18; p.py += (p.y - p.py) * 0.18; }
      if (p.y > floor) { p.y = floor; p.px = p.x - (p.x - p.px) * 0.4; p.py = p.y; }
    });
    for (let it = 0; it < ITER; it++) {
      for (const l of w.links) if (l.on) solve(w.pts[l.a], w.pts[l.b], l.len);
      for (const l of w.bends) if (spans(w, l.a, l.b)) solve(w.pts[l.a], w.pts[l.b], l.len, 1);
      for (const r of w.ropes) {
        if (!r.on || w.winch) continue;
        const p = w.pts[r.p], d = Math.hypot(p.x - r.ax, p.y - r.ay);
        if (d > r.len) { p.x = r.ax + ((p.x - r.ax) * r.len) / d; p.y = r.ay + ((p.y - r.ay) * r.len) / d; }
      }
    }
  }
  /** Başlangıçta oturmuş hâle getirir (hız sıfır). */
  function settle(w, n = 600, floor = Infinity) { for (let i = 0; i < n; i++) step(w, floor); for (const p of w.pts) { p.px = p.x; p.py = p.y; } return w; }
  const speed = (w) => Math.max(...w.pts.map((p) => Math.hypot(p.x - p.px, p.y - p.py)));

  window.KF_SIM = { DT, makeWord, cut, join, cutRope, tieAll, winch, step, settle, speed, dist };
})();
