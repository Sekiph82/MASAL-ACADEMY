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
    // Cam süt şişesi (etiketsiz): geniş ağız halkası, kısa boyun, yuvarlak omuz.
    sise: [
      smooth([[-0.25, 1.14], [0.25, 1.14], [0.26, 1.04], [0.2, 0.99], [0.2, 0.74], [0.3, 0.55], [0.45, 0.32], [0.48, 0.05], [0.48, -0.92], [0.4, -1.08], [-0.4, -1.08], [-0.48, -0.92], [-0.48, 0.05], [-0.45, 0.32], [-0.3, 0.55], [-0.2, 0.74], [-0.2, 0.99], [-0.26, 1.04]], 3),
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
    // Temel biçimler ve düzen parçaları.
    kure: [Array.from({ length: 36 }, (_, i) => [Math.cos((i / 36) * 6.2832) * 0.9, Math.sin((i / 36) * 6.2832) * 0.9])],
    // Silindir: düz yanlar, üst ve alt kapak elips yayı (makaraya benzemesin).
    silindir: [[...Array.from({ length: 13 }, (_, i) => [Math.cos(Math.PI - (i / 12) * Math.PI) * 0.55, 0.85 + Math.sin((i / 12) * Math.PI) * 0.2]), ...Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * 0.55, -0.85 - Math.sin((i / 12) * Math.PI) * 0.2])]],
    koni: [[[0, 1.1], [0.8, -0.85], [0.45, -1.0], [-0.45, -1.0], [-0.8, -0.85]]],
    kitap: [[[-1.0, 0.36], [1.0, 0.36], [1.0, -0.36], [-1.0, -0.36]]],
    limon: [smooth(mirror([[0, 0.52], [0.34, 0.45], [0.62, 0.24], [0.8, 0.05], [1.0, 0.0], [0.8, -0.07], [0.62, -0.27], [0.34, -0.48], [0, -0.55]]).map(([x, y]) => [y * 1.05, x * 0.95]), 4), leaf(0.3, 1.0, 0.28, 0.13, 0.5)],
    muz: [tube([[-0.82, 0.66], [-0.7, 0.05], [-0.28, -0.42], [0.3, -0.58], [0.86, -0.36]], [0.3, 0.3]), tube([[-0.82, 0.66], [-0.9, 0.98]], 0.16), tube([[-0.5, -0.05], [-0.05, -0.02], [0.45, -0.12]], [0.34, 0.2])],
    uzum: [...[[-0.52, 0.42], [0, 0.5], [0.52, 0.42], [-0.28, 0.0], [0.28, 0.0], [0, -0.42], [-0.5, 0.02], [0.5, 0.02], [-0.22, -0.38], [0.22, -0.38], [0, -0.78], [0, 0.12], [-0.25, 0.36], [0.25, 0.36]].map(([x, y]) => Array.from({ length: 18 }, (_, i) => [x + Math.cos((i / 18) * 6.2832) * 0.3, y + Math.sin((i / 18) * 6.2832) * 0.3])), tube([[0, 0.7], [0.02, 0.95], [0.18, 1.12]], 0.12), leaf(-0.36, 0.86, 0.36, 0.2, -0.4)],
    lale: [[[-0.48, -0.18], [0.48, -0.18], [0.48, -0.36], [0.4, -0.36], [0.28, -1.1], [-0.28, -1.1], [-0.4, -0.36], [-0.48, -0.36]], tube([[0, -0.2], [0, 0.55]], 0.1), smooth([[-0.42, 1.12], [-0.18, 0.9], [0, 1.18], [0.18, 0.9], [0.42, 1.12], [0.4, 0.68], [0.18, 0.46], [-0.18, 0.46], [-0.4, 0.68]], 3), leaf(-0.38, 0.14, 0.42, 0.14, -0.8), leaf(0.38, 0.14, 0.42, 0.14, 0.8)],
    fener: [smooth([[-0.42, 0.42], [0.42, 0.42], [0.55, -0.2], [0.42, -0.8], [-0.42, -0.8], [-0.55, -0.2]], 4), [[-0.55, 0.42], [-0.2, 0.74], [0.2, 0.74], [0.55, 0.42]], [[-0.55, -0.8], [0.55, -0.8], [0.62, -1.02], [-0.62, -1.02]], tube([[-0.26, 0.72], [-0.3, 1.0], [0, 1.16], [0.3, 1.0], [0.26, 0.72]], 0.1)],
    surahi: [smooth(mirror([[0, 1.1], [0.34, 1.12], [0.24, 1.0], [0.13, 0.85], [0.13, 0.35], [0.3, 0.12], [0.68, -0.28], [0.7, -0.68], [0.46, -0.98], [0.34, -1.08], [0, -1.08]]), 4)],
    kase: [smooth([[-0.95, 0.4], [0.95, 0.4], [0.8, -0.1], [0.45, -0.45], [0.42, -0.6], [-0.42, -0.6], [-0.45, -0.45], [-0.8, -0.1]], 4)],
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

  // Bir siluetin yalnız bir yarısı (x = 0 çizgisinden kesilir) ve ayna eşi.
  const clip = (polys, side) => polys.map((poly) => {
    const out = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], inA = a[0] * side >= 0, inB = b[0] * side >= 0;
      if (inA) out.push(a);
      if (inA !== inB) { const t = a[0] / (a[0] - b[0]); out.push([0, a[1] + (b[1] - a[1]) * t]); }
    });
    return out;
  }).filter((poly) => poly.length > 2);
  const flip = (polys) => polys.map((poly) => poly.map(([x, y]) => [-x, y]));
  SILHOUETTES.vazoSol = clip(SILHOUETTES.vazo, -1);
  SILHOUETTES.vazoSag = clip(SILHOUETTES.vazo, 1);
  SILHOUETTES.testiSag = clip(SILHOUETTES.testi, 1);
  SILHOUETTES.surahiSag = clip(SILHOUETTES.surahi, 1);
  SILHOUETTES.testiAyna = flip(SILHOUETTES.testi);
  // Seçmeli görevlerin yakın çeldiricileri: aynı tür nesne, kulpu, emziği ya da oranı başka.
  SILHOUETTES.testiIki = [...SILHOUETTES.testi, ...flip([SILHOUETTES.testi[1]])];
  SILHOUETTES.caydanlikAyna = flip(SILHOUETTES.caydanlik);
  SILHOUETTES.caydanlikKulp = [SILHOUETTES.caydanlik[0], SILHOUETTES.caydanlik[2], ...flip([SILHOUETTES.caydanlik[2]]), ...SILHOUETTES.caydanlik.slice(3)];
  SILHOUETTES.vazoSagDar = SILHOUETTES.vazoSag.map((poly) => poly.map(([x, y]) => [x * 0.66, y]));
  SILHOUETTES.vazoSagAlt = SILHOUETTES.vazoSag.map((poly) => poly.map(([x, y]) => [x, y - 0.45 * Math.max(0, 1 - (y / 1.05) ** 2)])); // karnı aşağıda
  // Boşluk bulmacası: iki parçanın arasında kalan aydınlık bir vazo olur.
  // İki yüz: alın, burun, dudak, çene; aralarındaki aydınlık vazo (Rubin vazosu).
  const FACE = [[-1, 0.42], [-0.8, 0.5], [-0.66, 0.47], [-0.55, 0.2], [-0.45, 0.19], [-0.38, 0.36], [-0.29, 0.25], [-0.23, 0.24], [-0.16, 0.37], [-0.09, 0.23], [-0.02, 0.25], [0.05, 0.34], [0.12, 0.11], [0.18, 0.09], [0.3, 0.22], [0.46, 0.43], [0.56, 0.36], [0.74, 0.4], [0.9, 0.46], [1, 0.58]];
  SILHOUETTES.profilSol = [[[-0.52, -1], ...FACE.map(([y, w]) => [0.55 - w, y]), [-0.18, 1.1], [-0.52, 1.02], [-0.76, 0.8], [-0.84, 0.45], [-0.76, 0.1], [-0.5, -0.25], [-0.42, -0.55]]];
  SILHOUETTES.profilSag = flip(SILHOUETTES.profilSol);
  const GAP = FACE.map(([y, w]) => [w, y]).concat([...FACE].reverse().map(([y, w]) => [-w, y]));

  const ray = (u, v, s) => {
    const wx = WALL[0] + u, wy = WALL[1] + v;
    return [LAMP[0] + s * (wx - LAMP[0]), LAMP[1] + s * (wy - LAMP[1]), LAMP[2] * (1 - s)];
  };
  const centre = (tx = 0, ty = 0) => ray(tx, ty, DEPTH);

  const OFFS = [0.55, -0.8, 0.2, 1, -0.45, 0.75, -1, 0.35, -0.2, 0.9, -0.65, 0.05];
  const rnd = (seed) => { let n = (seed * 2654435761) >>> 0 || 1; return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const insideAt = (polys, x, y) => spans(polys, y, false).some(([a, b]) => x >= a && x <= b);
  const cache = new Map();
  const LAMP_STEP = { x: 29, y: 0, d: 0 };                       // ikinci lamba (lamba adımıyla)
  const LAMP_B = [LAMP[0] + LAMP_STEP.x * 0.13, LAMP[1], LAMP[2]];
  /** İki lambalı heykel: her küçük parça, iki lambanın ışınlarının kesiştiği yerdedir. A lambası (tx) yerinde ilk,
      B lambası (−tx) yerinde ikinci silueti düşürür. İki lamba aynı yükseklikte olduğu için ışınlar satır satır kesişir. */
  function twinSculpture(name, other, k, tx, ty) {
    const box = (n) => { const ys = SILHOUETTES[n].flat().map((q) => q[1]); return [Math.min(...ys), Math.max(...ys)]; };
    const [a0, a1] = box(name), [b0, b1] = box(other), ROW = 0.05, STEP = 0.07, D = LAMP_B[0] - LAMP[0];
    const along = (iv, f) => { let left = f * iv.reduce((n, [a, b]) => n + b - a, 0); for (const [a, b] of iv) { if (left <= b - a) return a + left; left -= b - a; } return iv[iv.length - 1][1]; };
    const tri = [], part = [], sum = [0, 0, 0];
    let count = 0, row = 0;
    for (let y = a0 + ROW / 2; y < a1; y += ROW, row++) {
      const A = spans(SILHOUETTES[name], y, false), B = spans(SILHOUETTES[other], b0 + ((y - a0) / (a1 - a0)) * (b1 - b0), false);
      if (!A.length || !B.length) continue;
      const len = (iv) => iv.reduce((n, [a, b]) => n + b - a, 0), wide = Math.max(len(A), len(B)), n = Math.max(1, Math.ceil(wide / STEP));
      for (let j = 0; j < n; j++) {
        // Eşleştirme satır kümesine göre kaydırılıp ters çevrilir: parça bakınca iki resme de benzemez, kırık çıtalar gibi durur.
        const band = Math.floor(row / 4), moved = (j + Math.round(n * [0.5, 0.2, 0.75, 0.35, 0.9][band % 5])) % n;
        const g = ((band % 2 ? n - 1 - moved : moved) + 0.5) / n;
        const f = (j + 0.5) / n, wa = WALL[0] + tx + along(A, f) * k, wb = WALL[0] - tx + along(B, g) * k, wy = WALL[1] + ty + y * k;
        const t = D / (wa - wb + D);
        const p = [LAMP[0] + t * (wa - LAMP[0]), LAMP[1] + t * (wy - LAMP[1]), LAMP[2] * (1 - t)];
        const hx = (wide / n) * k * t * 0.56, hy = ROW * k * t * 0.56, hz = 0.012;
        const v = (i, j2, l) => [p[0] + i * hx, p[1] + j2 * hy, p[2] + l * hz];
        const id = Math.floor(row / 3) + Math.floor(j / 4) * 3;
        for (const [q, r, s, u] of [
          [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)], [v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), v(1, -1, -1)],
          [v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1)], [v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), v(1, -1, 1)],
          [v(-1, 1, -1), v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1)], [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1)],
        ]) { tri.push(...q, ...r, ...s, ...q, ...s, ...u); part.push(id, id); }
        for (let i = 0; i < 3; i++) sum[i] += p[i];
        count++;
      }
    }
    return { name, positions: Float32Array.from(tri), part: Int16Array.from(part), centre: sum.map((v) => v / count), extras: [] };
  }
  // Heykel: hedef siluetin her noktası lamba ışını üzerinde başka bir derinliğe konur.
  // style: 'slats' yatay şeritler, 'posts' dikey şeritler, 'shards' kırık parçalar. k: boy, (tx,ty): duvardaki yeri.
  // Ayrıca siluetin içinde kalan "şaşırtmaca" parçalar kameradan bakınca dış çizgiyi gizler; doğru duruşta gölgeye eklenmez.
  function sculpture(name, o = {}) {
    const { style = 'slats', k = 1, tx = 0, ty = 0, decoys = true, parts = null, depth = DEPTH, amp = 0.075 } = o;
    const key = `${name}:${style}:${k}:${tx}:${ty}:${decoys}:${parts}:${depth}:${amp}:${o.twin}`;
    if (cache.has(key)) return cache.get(key);
    if (style === 'twin') { const twin = twinSculpture(name, o.twin, k, tx, ty); cache.set(key, twin); return twin; }
    const polys = parts ? parts.map((i) => SILHOUETTES[name][i]) : SILHOUETTES[name], swap = style === 'posts';
    let lo = Infinity, hi = -Infinity, xl = Infinity, xh = -Infinity, yl = Infinity, yh = -Infinity;
    for (const p of polys) for (const q of p) { const v = swap ? q[0] : q[1]; lo = Math.min(lo, v); hi = Math.max(hi, v); xl = Math.min(xl, q[0]); xh = Math.max(xh, q[0]); yl = Math.min(yl, q[1]); yh = Math.max(yh, q[1]); }
    const STRIP = style === 'shards' ? 0.33 : 0.27, STEP = 0.033, TH = 0.014, AMP = amp, WAVE = 0.03;
    const tri = [], part = []; // part: her üçgenin şerit numarası (renk için)
    const n = Math.ceil((hi - lo) / STEP);
    const at = (a, b, strip, side) => {
      const s = depth + OFFS[((strip % 12) + 12) % 12] * AMP + WAVE * Math.sin(a * 2.4 + strip * 1.9) + side * TH;
      return swap ? ray(tx + b * k, ty + a * k, s) : ray(tx + a * k, ty + b * k, s);
    };
    const quad = (a, b, c, d, id) => { tri.push(...a, ...b, ...c, ...a, ...c, ...d); part.push(id, id); };
    for (let i = 0; i < n; i++) {
      const y0 = lo + i * STEP, y1 = Math.min(hi, y0 + STEP);
      const row = Math.floor((i * STEP) / STRIP);
      const mid = spans(polys, (y0 + y1) / 2, swap);
      const bot = spans(polys, y0 + 1e-4, swap), top = spans(polys, y1 - 1e-4, swap);
      const match = bot.length === mid.length && top.length === mid.length;
      mid.forEach((m, c) => {
        const b = match ? bot[c] : m, t = match ? top[c] : m;
        const parts = Math.max(1, Math.ceil((Math.max(b[1], t[1]) - Math.min(b[0], t[0])) / 0.17));
        let first = 0, last = 0;
        for (let j = 0; j < parts; j++) {
          const f = j / parts, g = (j + 1) / parts;
          const p = [b[0] + (b[1] - b[0]) * f, y0], q = [b[0] + (b[1] - b[0]) * g, y0];
          const r = [t[0] + (t[1] - t[0]) * g, y1], u = [t[0] + (t[1] - t[0]) * f, y1];
          const strip = style === 'shards' ? row * 5 + Math.floor((p[0] + q[0] + (row % 2) * 0.3) / 0.72) * 3 : row;
          if (j === 0) first = strip;
          last = strip;
          for (const side of [-1, 1]) quad(at(...p, strip, side), at(...q, strip, side), at(...r, strip, side), at(...u, strip, side), strip);
          quad(at(...p, strip, -1), at(...q, strip, -1), at(...q, strip, 1), at(...p, strip, 1), strip);
          quad(at(...u, strip, -1), at(...r, strip, -1), at(...r, strip, 1), at(...u, strip, 1), strip);
        }
        quad(at(b[0], y0, first, -1), at(t[0], y1, first, -1), at(t[0], y1, first, 1), at(b[0], y0, first, 1), first);
        quad(at(b[1], y0, last, -1), at(t[1], y1, last, -1), at(t[1], y1, last, 1), at(b[1], y0, last, 1), last);
      });
    }
    const extras = [];
    if (decoys) {
      const r = rnd(name.length * 31 + name.charCodeAt(0) + name.charCodeAt(1)), M = 0.2;
      for (let tries = 0; tries < 600 && extras.length < 11; tries++) {
        const x = xl + r() * (xh - xl), y = yl + r() * (yh - yl);
        if (![[0, 0], [M, 0], [-M, 0], [0, M], [0, -M]].every(([dx, dy]) => insideAt(polys, x + dx, y + dy))) continue;
        const s = depth + (extras.length % 2 ? -0.15 + r() * 0.09 : 0.07 + r() * 0.1);
        extras.push({ position: ray(tx + x * k, ty + y * k, s), size: (0.09 + r() * 0.06) * k * s, turn: r() * 6.28, kind: extras.length % 4 });
      }
    }
    const mesh = { name, positions: Float32Array.from(tri), part: Int16Array.from(part), centre: ray(tx, ty, depth), extras };
    cache.set(key, mesh);
    return mesh;
  }

  // Gölge ızgarası: duvarda 5,28 × 3,68 birim; hücre 0,04.
  const CELL = 0.04, W = 132, H = 92;
  const norm = (d) => ((Math.round(d) % 360) + 360) % 360;
  const axisRay = (() => { const c = centre(), d = [c[0] - LAMP[0], c[1] - LAMP[1], c[2] - LAMP[2]], l = Math.hypot(...d); return d.map((v) => v / l); })();
  /** Parçayı merkezinde döndür: önce öne-arkaya (pitch), sonra yana (yaw), sonra lamba ışını etrafında burma (roll). */
  function rotate(x, y, z, pose) {
    const P = ((pose.pitch || 0) * Math.PI) / 180, Y = ((pose.yaw || 0) * Math.PI) / 180, T = ((pose.roll || 0) * Math.PI) / 180;
    let c = Math.cos(P), s = Math.sin(P);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(Y); s = Math.sin(Y);
    [x, z] = [x * c + z * s, -x * s + z * c];
    if (T) {
      const [a, b, d] = axisRay; c = Math.cos(T); s = Math.sin(T);
      const dot = (a * x + b * y + d * z) * (1 - c);
      [x, y, z] = [x * c + (b * z - d * y) * s + a * dot, y * c + (d * x - a * z) * s + b * dot, z * c + (a * y - b * x) * s + d * dot];
    }
    return [x, y, z];
  }
  const lampAt = (l) => (l ? [LAMP[0] + l.x * 0.13, LAMP[1] + l.y * 0.11, LAMP[2] + l.d * 0.12] : LAMP);
  /** Heykelin bir noktasının yeni yeri: önce döner, sonra boyu (s) ve yeri (u,v) ışın boyunca kayar.
      Kaydırma ve boy her noktanın derinliğine göre ölçeklenir; gölge parçalanmadan taşınır ve büyür. */
  function transform(p, C, at, st) {
    const [rx, ry, rz] = rotate(p[0] - C[0], p[1] - C[1], p[2] - C[2], st);
    let x = C[0] + rx, y = C[1] + ry;
    const z = C[2] + rz, d = 1 - z / LAMP[2], s = st.s || 1;
    if (s !== 1) { x = s * x + (1 - s) * (LAMP[0] + d * (WALL[0] + at[0] - LAMP[0])); y = s * y + (1 - s) * (LAMP[1] + d * (WALL[1] + at[1] - LAMP[1])); }
    return [x + (st.u || 0) * d, y + (st.v || 0) * d, z];
  }
  /** Ekran için 4×4 (satır sırası): merkeze göre köşeler → dünya. Büyüyen parça lambaya yaklaşır (gölgeyi değiştirmeyen ölçek). */
  function matrix(C, at, st) {
    const m = 1 / (st.s || 1);
    const f = (p) => transform(p, C, at, st).map((v, i) => LAMP[i] + (v - LAMP[i]) * m);
    const o = f(C), c = [0, 1, 2].map((i) => f(C.map((v, j) => v + (i === j ? 1 : 0))).map((v, j) => v - o[j]));
    return [c[0][0], c[1][0], c[2][0], o[0], c[0][1], c[1][1], c[2][1], o[1], c[0][2], c[1][2], c[2][2], o[2], 0, 0, 0, 1];
  }
  const shapeOpts = (piece) => ({ style: piece.style, k: piece.k, tx: (piece.at || [0, 0])[0], ty: (piece.at || [0, 0])[1], decoys: piece.decoys, parts: piece.parts, depth: piece.depth, amp: piece.amp, twin: piece.twin });
  const pieceKey = (piece) => `${piece.shape}:${piece.style}:${piece.k}:${(piece.at || [0, 0]).join(',')}:${piece.decoys}:${piece.parts}:${piece.depth}:${piece.amp}:${piece.twin}`;
  const masks = new Map();
  /** Parçanın duvardaki gölgesi. state: {yaw,pitch,roll,s}; yer (u,v) stamp() ile eklenir. lamp: {x,y,d} adımları. */
  function mask(piece, state = {}, lamp = null) {
    const rot = { yaw: norm(state.yaw || 0), pitch: norm(state.pitch || 0), roll: norm(state.roll || 0), s: Math.round((state.s || 1) * 100) / 100 };
    const key = `${pieceKey(piece)}:${rot.yaw}:${rot.pitch}:${rot.roll}:${rot.s}:${lamp ? `${lamp.x},${lamp.y},${lamp.d}` : ''}`;
    let grid = masks.get(key);
    if (grid) return grid;
    const mesh = sculpture(piece.shape, shapeOpts(piece));
    const C = mesh.centre, at = piece.at || [0, 0], L = lampAt(lamp);
    grid = new Uint8Array(W * H);
    const ox = WALL[0] - (W * CELL) / 2, oy = WALL[1] - (H * CELL) / 2;
    const xs = [0, 0, 0], ys = [0, 0, 0];
    const project = (v, px, py, pz) => {
      const P = transform([px, py, pz], C, at, rot);
      const t = L[2] / Math.max(0.3, L[2] - P[2]);
      xs[v] = (L[0] + (P[0] - L[0]) * t - ox) / CELL;
      ys[v] = (L[1] + (P[1] - L[1]) * t - oy) / CELL;
    };
    const fill = () => {
      const area = (xs[1] - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (ys[1] - ys[0]);
      if (Math.abs(area) < 1e-9) return;
      const sign = area > 0 ? 1 : -1;
      const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(W - 1, Math.ceil(Math.max(...xs)));
      const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
      for (let gy = y0; gy <= y1; gy++) {
        const cy = gy + 0.5;
        for (let gx = x0; gx <= x1; gx++) {
          const cx = gx + 0.5;
          if (((xs[1] - xs[0]) * (cy - ys[0]) - (ys[1] - ys[0]) * (cx - xs[0])) * sign < -1e-7) continue;
          if (((xs[2] - xs[1]) * (cy - ys[1]) - (ys[2] - ys[1]) * (cx - xs[1])) * sign < -1e-7) continue;
          if (((xs[0] - xs[2]) * (cy - ys[2]) - (ys[0] - ys[2]) * (cx - xs[2])) * sign < -1e-7) continue;
          grid[gy * W + gx] = 1;
        }
      }
    };
    const P = mesh.positions;
    for (let i = 0; i < P.length; i += 9) { for (let v = 0; v < 3; v++) project(v, P[i + v * 3], P[i + v * 3 + 1], P[i + v * 3 + 2]); fill(); }
    for (const e of mesh.extras) { // şaşırtmaca: küçük eşkenar dörtgen
      const [px, py, pz] = e.position, h = e.size * 0.6;
      const q = [[h, 0], [0, h], [-h, 0], [0, -h]];
      for (const tri of [[0, 1, 2], [0, 2, 3]]) { tri.forEach((n, v) => project(v, px + q[n][0], py + q[n][1], pz)); fill(); }
    }
    if (masks.size > 1500) masks.clear();
    masks.set(key, grid);
    return grid;
  }
  function overlap(a, b) {
    let both = 0, any = 0;
    for (let i = 0; i < a.length; i++) { both += a[i] & b[i]; any += a[i] | b[i]; }
    return any ? both / any : 0;
  }
  // Izgarayı (du, dv) duvar birimi kaydırıp hedefe ekle.
  function stamp(out, grid, du, dv) {
    const sx = Math.round(du / CELL), sy = Math.round(dv / CELL);
    for (let y = Math.max(0, sy); y < Math.min(H, H + sy); y++) for (let x = Math.max(0, sx); x < Math.min(W, W + sx); x++) out[y * W + x] |= grid[(y - sy) * W + (x - sx)];
    return out;
  }
  const turned = new Map();
  /** Parçanın şimdiki duruşu hedef duruşun gölgesiyle ne kadar örtüşüyor (yer ve boy sayılmadan). */
  function pose(piece, p, lamp = null) {
    const key = `${pieceKey(piece)}:${JSON.stringify(piece.target || 0)}:${norm(p.yaw || 0)}:${norm(p.pitch || 0)}:${norm(p.roll || 0)}:${lamp ? `${lamp.x},${lamp.y},${lamp.d}` : ''}`;
    if (!turned.has(key)) turned.set(key, overlap(mask(piece, piece.target || {}), mask(piece, { yaw: p.yaw, pitch: p.pitch, roll: p.roll }, lamp)));
    return turned.get(key);
  }

  window.GOLGE_SHAPES = { LAMP_B, LAMP_STEP, GAP, LAMP, WALL, DEPTH, CELL, W, H, SILHOUETTES, sculpture, shapeOpts, transform, matrix, lampAt, mask, overlap, stamp, pose, spans, rotate, axisRay };
})();
