// Gölge Atölyesi — siluetler, gölge heykelleri ve ışık geometrisi. SAF (DOM yok, three yok).
// Lamba noktasından çıkan ışınlar duvara (z = 0) düşer. Heykelin her köşesi, hedef siluetin bir noktasına
// giden ışının üzerine konur: doğru duruşta gölge tam siluettir, çevrilince geometri gereği bozulur.
(() => {
  const LAMP = [-1.85, 0.85, 4.6];     // lamba ağzı (dünya birimi)
  const WALL = [1.3, 2.62];           // hedef gölgenin duvardaki merkezi
  const DEPTH = 0.56;                 // heykelin lamba→duvar yolundaki yeri

  // Yumuşak eğri: kontrol noktalarından Catmull-Rom ile çokgen.
  function smooth(pts, n = 6) {
    const out = [], L = pts.length;
    for (let i = 0; i < L; i++) {
      const p0 = pts[(i - 1 + L) % L], p1 = pts[i], p2 = pts[(i + 1) % L], p3 = pts[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    return out;
  }
  const mirror = (right) => [...right, ...right.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
  // Kalın yol: sap, emzik, kulp gibi parçalar.
  function tube(path, w) {
    // Açık yolu yumuşat (Catmull-Rom), sonra iki yana kalınlık ver.
    const line = [];
    for (let i = 0; i + 1 < path.length; i++) {
      const p0 = path[Math.max(0, i - 1)], p1 = path[i], p2 = path[i + 1], p3 = path[Math.min(path.length - 1, i + 2)];
      for (let k = 0; k < 5; k++) {
        const t = k / 5;
        line.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t)));
      }
    }
    line.push(path[path.length - 1]);
    const a = [], b = [];
    line.forEach((p, i) => {
      const q = line[Math.min(i + 1, line.length - 1)], r = line[Math.max(i - 1, 0)];
      const dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, h = Array.isArray(w) ? w[0] + (w[1] - w[0]) * (i / (line.length - 1)) : w;
      a.push([p[0] - (dy / l) * h / 2, p[1] + (dx / l) * h / 2]);
      b.push([p[0] + (dy / l) * h / 2, p[1] - (dx / l) * h / 2]);
    });
    return [...a, ...b.reverse()];
  }
  const leaf = (x, y, rx, ry, a) => Array.from({ length: 24 }, (_, i) => {
    const t = (i / 24) * Math.PI * 2, px = Math.cos(t) * rx, py = Math.sin(t) * ry * (1 - 0.25 * Math.abs(Math.cos(t)));
    return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
  });

  // Her nesne: çokgenlerin birleşimi (yerel koordinat, merkez 0,0; yaklaşık 2 birim boy).
  const SILHOUETTES = {
    elma: [
      smooth(mirror([[0, 0.5], [0.22, 0.7], [0.58, 0.68], [0.84, 0.36], [0.86, -0.1], [0.66, -0.58], [0.38, -0.84], [0.14, -0.8], [0, -0.74]])),
      tube([[0, 0.46], [0.0, 0.68], [0.05, 0.88], [0.14, 1.02]], [0.11, 0.09]),
      leaf(0.38, 0.88, 0.3, 0.15, 0.35),
    ],
    testi: [
      smooth([[-0.5, 1.02], [-0.2, 0.93], [0.28, 0.97], [0.34, 0.9], [0.22, 0.72], [0.22, 0.5], [0.5, 0.26], [0.66, -0.14], [0.62, -0.52], [0.42, -0.84], [0.3, -0.9], [0.38, -1.03], [-0.38, -1.03], [-0.3, -0.9], [-0.42, -0.84], [-0.62, -0.52], [-0.66, -0.14], [-0.5, 0.26], [-0.22, 0.5], [-0.22, 0.72], [-0.3, 0.88]], 5),
      tube([[0.22, 0.8], [0.52, 0.86], [0.8, 0.72], [0.93, 0.45], [0.88, 0.16], [0.72, -0.05], [0.56, -0.16]], 0.15),
    ],
    sise: [
      [[-0.15, 1.2], [0.15, 1.2], [0.15, 1.08], [0.12, 1.07], [0.13, 0.62], [0.17, 0.48], [0.32, 0.33], [0.42, 0.18], [0.45, 0.0], [0.45, -0.98], [0.4, -1.1], [-0.4, -1.1], [-0.45, -0.98], [-0.45, 0.0], [-0.42, 0.18], [-0.32, 0.33], [-0.17, 0.48], [-0.13, 0.62], [-0.12, 1.07], [-0.15, 1.08]],
    ],
    armut: [
      smooth(mirror([[0, 0.68], [0.19, 0.62], [0.27, 0.42], [0.3, 0.16], [0.47, -0.1], [0.68, -0.42], [0.66, -0.72], [0.46, -0.94], [0.2, -1.0], [0, -0.93]])),
      tube([[0, 0.62], [-0.02, 0.82], [-0.08, 0.98], [-0.17, 1.08]], [0.11, 0.09]),
      leaf(0.3, 0.84, 0.3, 0.14, 0.5),
    ],
    vazo: [
      smooth([[-0.42, 1.05], [0.42, 1.05], [0.24, 0.85], [0.2, 0.62], [0.34, 0.42], [0.66, 0.05], [0.62, -0.45], [0.34, -0.8], [0.3, -0.9], [0.45, -1.05], [-0.45, -1.05], [-0.3, -0.9], [-0.34, -0.8], [-0.62, -0.45], [-0.66, 0.05], [-0.34, 0.42], [-0.2, 0.62], [-0.24, 0.85]], 5),
    ],
    fincan: [
      smooth([[-0.68, 0.42], [0.68, 0.42], [0.62, 0.0], [0.45, -0.4], [0.28, -0.56], [-0.28, -0.56], [-0.45, -0.4], [-0.62, 0.0]], 4),
      tube([[0.6, 0.28], [0.9, 0.28], [1.02, 0.06], [0.88, -0.18], [0.5, -0.28]], 0.14),
      [[-1.0, -0.6], [1.0, -0.6], [0.72, -0.78], [-0.72, -0.78]],
      tube([[-0.2, 0.55], [-0.32, 0.72], [-0.16, 0.9], [-0.26, 1.08]], 0.1),
      tube([[0.2, 0.55], [0.1, 0.74], [0.26, 0.9], [0.18, 1.06]], 0.1),
    ],
    mum: [
      [[-0.24, 0.45], [0.24, 0.45], [0.24, -0.72], [-0.24, -0.72]],
      smooth([[0, 1.14], [0.15, 0.84], [0.13, 0.62], [0, 0.55], [-0.13, 0.62], [-0.14, 0.82]], 5),
      tube([[0, 0.44], [0, 0.58]], 0.06),
      smooth([[-0.72, -0.7], [0.72, -0.7], [0.55, -0.92], [0, -1.0], [-0.55, -0.92]], 4),
      tube([[0.62, -0.76], [0.95, -0.66], [0.98, -0.84], [0.66, -0.9]], 0.11),
    ],
    caydanlik: [
      smooth([[-0.42, 0.38], [0.42, 0.38], [0.68, 0.08], [0.72, -0.35], [0.52, -0.72], [-0.52, -0.72], [-0.72, -0.35], [-0.68, 0.08]], 5),
      tube([[-0.6, -0.32], [-0.9, -0.18], [-1.0, 0.14], [-1.2, 0.36]], [0.26, 0.13]),
      tube([[0.55, 0.14], [0.94, 0.12], [1.06, -0.18], [0.9, -0.44], [0.62, -0.5]], 0.15),
      smooth([[-0.44, 0.36], [-0.2, 0.55], [0.2, 0.55], [0.44, 0.36]], 5),
      leaf(0, 0.66, 0.15, 0.12, 0),
    ],
  };

  // Bir yatay çizgide çokgenlerin birleşimi: [x0, x1] aralıkları.
  function spans(polys, y, swap) {
    const all = [];
    for (const poly of polys) {
      const xs = [];
      for (let i = 0; i < poly.length; i++) {
        let [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
        if (swap) { [x1, y1] = [y1, x1]; [x2, y2] = [y2, x2]; }
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) all.push([xs[i], xs[i + 1]]);
    }
    all.sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const s of all) {
      const last = out[out.length - 1];
      if (last && s[0] <= last[1] + 1e-6) last[1] = Math.max(last[1], s[1]);
      else out.push([s[0], s[1]]);
    }
    return out;
  }

  const ray = (u, v, s) => {
    const wx = WALL[0] + u, wy = WALL[1] + v;
    return [LAMP[0] + s * (wx - LAMP[0]), LAMP[1] + s * (wy - LAMP[1]), LAMP[2] * (1 - s)];
  };
  const centre = () => ray(0, 0, DEPTH);

  const OFFS = [0.55, -0.8, 0.2, 1, -0.45, 0.75, -1, 0.35, -0.2, 0.9, -0.65, 0.05];
  const cache = new Map();
  // Heykel: ince dilimlerden şeritler; her şerit ışın boyunca başka derinlikte. axis 'y' → yatay şeritler,
  // axis 'x' → dikey şeritler (yukarı-aşağı çevirme görevleri).
  function sculpture(name, axis = 'y') {
    const key = `${name}:${axis}`;
    if (cache.has(key)) return cache.get(key);
    const polys = SILHOUETTES[name], swap = axis === 'x';
    let lo = Infinity, hi = -Infinity;
    for (const p of polys) for (const q of p) { const v = swap ? q[0] : q[1]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const STRIP = 0.27, STEP = 0.03, TH = 0.014, AMP = 0.056, WAVE = 0.028;
    const tri = [];
    const n = Math.ceil((hi - lo) / STEP);
    const at = (a, b, strip, side) => {
      const s = DEPTH + OFFS[strip % OFFS.length] * AMP + WAVE * Math.sin(a * 2.4 + strip * 1.9) + side * TH;
      return swap ? ray(b, a, s) : ray(a, b, s);
    };
    const quad = (a, b, c, d) => { tri.push(...a, ...b, ...c, ...a, ...c, ...d); };
    for (let i = 0; i < n; i++) {
      const y0 = lo + i * STEP, y1 = Math.min(hi, y0 + STEP);
      const strip = Math.floor((i * STEP) / STRIP);
      const mid = spans(polys, (y0 + y1) / 2, swap);
      const bot = spans(polys, y0 + 1e-4, swap), top = spans(polys, y1 - 1e-4, swap);
      const match = bot.length === mid.length && top.length === mid.length;
      mid.forEach((m, k) => {
        const b = match ? bot[k] : m, t = match ? top[k] : m;
        const parts = Math.max(1, Math.ceil((Math.max(b[1], t[1]) - Math.min(b[0], t[0])) / 0.16));
        for (let j = 0; j < parts; j++) {
          const f = j / parts, g = (j + 1) / parts;
          const p = [b[0] + (b[1] - b[0]) * f, y0], q = [b[0] + (b[1] - b[0]) * g, y0];
          const r = [t[0] + (t[1] - t[0]) * g, y1], s = [t[0] + (t[1] - t[0]) * f, y1];
          for (const side of [-1, 1]) quad(at(...p, strip, side), at(...q, strip, side), at(...r, strip, side), at(...s, strip, side));
          quad(at(...p, strip, -1), at(...q, strip, -1), at(...q, strip, 1), at(...p, strip, 1));
          quad(at(...s, strip, -1), at(...r, strip, -1), at(...r, strip, 1), at(...s, strip, 1));
        }
        quad(at(b[0], y0, strip, -1), at(t[0], y1, strip, -1), at(t[0], y1, strip, 1), at(b[0], y0, strip, 1));
        quad(at(b[1], y0, strip, -1), at(t[1], y1, strip, -1), at(t[1], y1, strip, 1), at(b[1], y0, strip, 1));
      });
    }
    const mesh = { name, axis, positions: Float32Array.from(tri), centre: centre() };
    cache.set(key, mesh);
    return mesh;
  }

  // Duruş: heykel merkezinden geçen eksende derece cinsinden dönüş; lamba ışını ile duvara izdüşüm.
  const N = 84, SPAN = 3.4; // karşılaştırma ızgarası ve duvarda kapladığı kare
  function mask(name, axis, deg) {
    const { positions: P, centre: C } = sculpture(name, axis);
    const a = (deg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const grid = new Uint8Array(N * N);
    const x = [0, 0, 0], y = [0, 0, 0];
    const k = N / SPAN, ox = WALL[0] - SPAN / 2, oy = WALL[1] - SPAN / 2;
    for (let i = 0; i < P.length; i += 9) {
      for (let v = 0; v < 3; v++) {
        const dx = P[i + v * 3] - C[0], dy = P[i + v * 3 + 1] - C[1], dz = P[i + v * 3 + 2] - C[2];
        let rx = dx, ry = dy, rz = dz;
        if (axis === 'y') { rx = dx * ca + dz * sa; rz = -dx * sa + dz * ca; }
        else { ry = dy * ca - dz * sa; rz = dy * sa + dz * ca; }
        const px = C[0] + rx, py = C[1] + ry, pz = C[2] + rz;
        const t = LAMP[2] / (LAMP[2] - pz);
        x[v] = (LAMP[0] + (px - LAMP[0]) * t - ox) * k;
        y[v] = (LAMP[1] + (py - LAMP[1]) * t - oy) * k;
      }
      const area = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]);
      if (Math.abs(area) < 1e-9) continue;
      const sign = area > 0 ? 1 : -1;
      const x0 = Math.max(0, Math.floor(Math.min(x[0], x[1], x[2]))), x1 = Math.min(N - 1, Math.ceil(Math.max(x[0], x[1], x[2])));
      const y0 = Math.max(0, Math.floor(Math.min(y[0], y[1], y[2]))), y1 = Math.min(N - 1, Math.ceil(Math.max(y[0], y[1], y[2])));
      for (let gy = y0; gy <= y1; gy++) {
        const cy = gy + 0.5;
        for (let gx = x0; gx <= x1; gx++) {
          const cx = gx + 0.5;
          if (((x[1] - x[0]) * (cy - y[0]) - (y[1] - y[0]) * (cx - x[0])) * sign < -1e-7) continue;
          if (((x[2] - x[1]) * (cy - y[1]) - (y[2] - y[1]) * (cx - x[1])) * sign < -1e-7) continue;
          if (((x[0] - x[2]) * (cy - y[2]) - (y[0] - y[2]) * (cx - x[2])) * sign < -1e-7) continue;
          grid[gy * N + gx] = 1;
        }
      }
    }
    return grid;
  }
  function overlap(a, b) {
    let both = 0, any = 0;
    for (let i = 0; i < a.length; i++) { both += a[i] & b[i]; any += a[i] | b[i]; }
    return any ? both / any : 0;
  }
  const targets = new Map(), scores = new Map();
  const norm = (d) => ((Math.round(d) % 360) + 360) % 360;
  /** Gölgenin hedef siluetle örtüşmesi (0–1), tam derece adımında; sonuç saklanır. */
  function score(name, axis, deg) {
    const d = norm(deg), key = `${name}:${axis}:${d}`;
    if (scores.has(key)) return scores.get(key);
    const t = `${name}:${axis}`;
    if (!targets.has(t)) targets.set(t, mask(name, axis, 0));
    const s = overlap(targets.get(t), mask(name, axis, d));
    scores.set(key, s);
    return s;
  }

  window.GOLGE_SHAPES = { LAMP, WALL, DEPTH, SILHOUETTES, sculpture, mask, overlap, score, spans, centre };
})();
