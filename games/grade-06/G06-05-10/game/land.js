// Arazi: iki bölgenin yükseltisi saf bir işlevden gelir. Görünüm, kurallar ve testler aynı sayıyı okur.
// 1 birim = 20 m. x doğu, z güney, y yükselti (deniz = 0).
(() => {
  'use strict';
  const { floor, sin, cos, abs, min, max, hypot, exp } = Math;
  const cl = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return mix(mix(hash(i, j), hash(i + 1, j), p), mix(hash(i, j + 1), hash(i + 1, j + 1), p), q); };
  const fbm = (x, y, n = 4) => { let s = 0, a = 0.5; for (let k = 0; k < n; k++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= 0.5; } return s; };
  const ridge = (x, y) => { let s = 0, a = 0.55, w = 1; for (let k = 0; k < 5; k++) { let r = 1 - abs(noise(x, y) * 2 - 1); r *= r * w; w = cl(r * 1.8); s += r * a; x = x * 2.07 + 5.3; y = y * 2.07 + 11.9; a *= 0.5; } return s; };
  // Catmull-Rom ile yumuşatılmış akarsu: [x, z, su yüzeyi, yarı genişlik]
  function curve(pts, n = 7) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(pts.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n; out.push(b.map((v, j) => j > 1 ? mix(v, c[j], t) : v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j]))))); } }
    out.push(pts.at(-1)); return out;
  }
  function near(line, x, z) {
    let best = 1e9, y = 0, w = 0;
    for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2;
      if (d < best) { best = d; y = mix(a[2], b[2], t); w = mix(a[3], b[3], t); } }
    return { d: Math.sqrt(best), y, w };
  }
  const river = (pts, side) => ({ line: curve(pts), side });

  let rough = 1; // düzlükler pürüzsüz kalır
  const wob = (x, y, a) => (fbm(x, y, 3) - 0.44) * 2 * a;
  const WORLDS = [
    { // Güney bölgesi: kuzeyde karlı dağlar, batıda yarılmış plato, ortada ova, güneyde deniz
      season: 0, seaSide: 1, start: { x: 150, z: 470, y: 96, yaw: 0.12 },
      rivers: [
        river([[70, -520, 30, 3], [52, -430, 25, 4], [18, -350, 20, 5], [46, -270, 16, 6], [28, -190, 12.5, 7], [58, -120, 9.5, 8], [20, -40, 7, 9], [62, 50, 5, 9], [40, 140, 3, 10], [60, 215, 1.2, 11], [62, 262, 0.2, 11]], 1),
        river([[-560, -120, 38, 2], [-470, -70, 33, 3], [-400, 10, 28, 4], [-330, -8, 23, 4], [-260, 48, 18, 5], [-180, 22, 13, 5], [-105, 52, 9, 6], [-30, 62, 6.4, 6], [52, 78, 4.6, 6]], 0.35),
        river([[62, 262, 0.2, 9], [18, 300, 0.1, 7], [-14, 372, 0, 7]], 1), river([[62, 262, 0.2, 9], [70, 320, 0.1, 7], [62, 392, 0, 8]], 1), river([[62, 262, 0.2, 9], [112, 304, 0.1, 6], [146, 366, 0, 7]], 1),
      ],
      // sonunda 2 olan yerler aynı şeklin ikinci örneğidir: bağımsız bölüm, daha önce açılmamış yerde ölçer
      sites: { vadi: [16, -222], plato: [-330, -66], ova: [208, 40], vadi2: [10, -325], plato2: [-212, -72], ova2: [-6, 104], delta: [42, 322], koy: [-272, 152], yamac: [388, -56], dag: [-272, -304] },
      points: { k1: [100, -200], k2: [-340, -140], k3: [-220, -220], k4: [-100, -80], k5: [280, -100], k6: [-360, -60], k7: [-20, 140], k8: [-400, 220], k9: [-240, -140], k10: [340, 0], k11: [100, -200], k12: [-180, -40], k13: [-100, -340], k14: [120, 260], k15: [280, -120], k16: [-420, -100], k17: [300, -100], k18: [-60, -320], k19: [-440, 60], k20: [140, -440], k21: [120, -220], k22: [-340, -60], k23: [-60, -320], k24: [320, 120], k25: [140, 140], k26: [-220, -20], k27: [200, 180], k28: [-80, -300], k29: [-440, -140], k30: [-400, 80], k31: [-280, -60], k32: [-180, 80], k33: [-80, -300], k34: [200, 100], k35: [240, -100], k36: [-260, -20], k37: [-440, -300], k38: [-300, 100], p1: [-180, 140], p2: [-140, -300], p3: [-260, -20], p5: [-300, 20], acik: [270, 250], kiyi3: [-360, 120], kuzey: [36, -420], gecit: [36, -130], kiyi1: [-100, 152], kiyi2: [-200, 148], kiyi: [-150, 85], sirtk: [-210, 60], birlesim: [52, 78], bvadi: [-110, 56], bvadi2: [-185, 28], bvadi3: [-262, 46], bvadi4: [-335, -4], dsirt: [235, -290], bsirt: [-110, -280] },
      base(x, z) {
        const fan = 96 * max(0, 1 - abs(x - 64) / 118) ** 0.8, coast = 278 + 20 * sin(x * 0.013 + 1) + 22 * (fbm(x * 0.02, 3) - 0.5) + fan - 88 * exp(-(((x + 272) / 38) ** 4)) + 40 * exp(-(((x + 205) / 24) ** 2)) + 44 * exp(-(((x + 342) / 26) ** 2));
        const inland = coast - z, isFan = ss(0.1, 0.5, fan / 96) * ss(255, 285, z);
        if (inland < 0) return max(-26, 0.3 + inland * 0.13);
        let h = 0.3 + 0.04 * min(inland, 20) + 4.6 * ss(0, 130, inland) + 2.4 * (fbm(x * 0.012, z * 0.012) - 0.4) * ss(20, 120, inland) + 0.012 * max(0, inland - 100);
        h = mix(h, min(0.9 + 0.5 * noise(x * 0.05, z * 0.05), 0.3 + 0.06 * inland), isFan);
        const r = ridge(x * 0.0068 + 3.1, z * 0.0068 + 1.7);
        h += (30 + 126 * r) * ss(-120, -250, z + wob(x * 0.011, 8.1, 60)) * (1 + 0.18 * exp(-(((abs(x - 34) - 100) / 60) ** 2))); // kuzey dağları
        const p = ss(-112, -160, x + wob(5.5, z * 0.013, 85) + wob(x * 0.04, z * 0.04, 16)) * ss(142, 98, z + 52 * exp(-(((x + 272) / 70) ** 2)) * ss(40, 100, z) + wob(x * 0.012, 1.3, 62) + wob(x * 0.04, z * 0.04, 14)); rough = 1 - p; // plato
        h = mix(h, max(h, 58 + 3 * (fbm(x * 0.02, z * 0.02) - 0.5)), p);
        const c = ss(-120, -175, x) * ss(150, 200, z) * ss(0, 60, inland); h += c * (20 + 74 * ridge(x * 0.011, z * 0.011 + 6)) * (1 - 0.92 * exp(-(((x + 272) / 48) ** 2))); // kıyı dağları
        h += ss(296, 560, x + wob(2.2, z * 0.012, 46)) * (112 + 60 * ridge(x * 0.007 + 7, z * 0.007)) * ss(0, 90, inland); // doğu yamaçları
        return h;
      },
    },
    { // Kuzey kıyısı: dağlar kıyıya paralel, deniz kuzeyde, güneyde yüksek düzlük (aktarma bölgesi)
      season: 0.62, seaSide: -1, start: { x: -110, z: -470, y: 104, yaw: Math.PI + 0.25 },
      rivers: [
        river([[60, 520, 50, 3], [30, 430, 46, 4], [58, 340, 40, 5], [20, 250, 33, 6], [48, 160, 24, 7], [16, 80, 16, 8], [44, 0, 9, 8], [22, -80, 4, 9], [40, -150, 1, 10], [42, -178, 0.2, 10]], 0.5),
        river([[42, -178, 0.2, 8], [4, -226, 0.1, 6], [-24, -290, 0, 7]], 1), river([[42, -178, 0.2, 8], [48, -240, 0.1, 7], [40, -306, 0, 8]], 1), river([[42, -178, 0.2, 8], [90, -222, 0.1, 6], [118, -282, 0, 7]], 1),
      ],
      sites: { vadi: [15, 58], plato: [-250, 330], delta: [24, -236], koy: [298, -115], yamac: [-190, -112], dag: [170, 140] },
      points: { k1: [100, -60], k2: [340, 420], k3: [0, 340], k4: [-340, 200], k5: [-40, -200], k6: [180, -60], k7: [-300, 320], k8: [-180, -20], k9: [-60, 200], k10: [0, 360], k11: [280, -40], k12: [400, 380], k13: [-140, 260], k14: [-20, 140], k15: [-60, -180], p6: [100, -60], p7: [-100, 300], p8: [140, -60], p9: [-300, -20], gecit1: [35, 20], ic: [22, 250], agiz: [18, -130], bati: [-260, -160], kiyib: [-90, -165], kiyid: [150, -165], bdag: [-190, 60], ddag: [220, 0] },
      base(x, z) {
        const fan = 104 * max(0, 1 - abs(x - 46) / 122) ** 0.8, coast = -186 + 13 * sin(x * 0.017) + 18 * (fbm(x * 0.024, 7) - 0.5) - fan + 78 * exp(-(((x - 300) / 36) ** 4)) - 40 * exp(-(((x - 366) / 24) ** 2)) - 36 * exp(-(((x - 236) / 24) ** 2));
        const inland = z - coast, isFan = ss(0.1, 0.5, fan / 104) * ss(-165, -195, z);
        if (inland < 0) return max(-26, 0.3 + inland * 0.14);
        let h = 0.3 + 0.04 * min(inland, 20) + 2.6 * ss(0, 60, inland);
        const wall = ss(-172, -46, z + wob(x * 0.016, 4.4, 34) - 60 * exp(-(((x - 300) / 46) ** 2))) * ss(258, 150, z);
        h += wall * (44 + 104 * ridge(x * 0.0072 + 9.4, z * 0.0085 + 2.2));
        const p = ss(176, 258, z + wob(x * 0.012, 6.6, 62)); rough = 1 - p * ss(470, 400, z); h = mix(h, 66 + 3.4 * (fbm(x * 0.02, z * 0.02) - 0.5) + 70 * ss(420, 540, z) * ridge(x * 0.009, z * 0.009), p);
        return mix(h, min(0.9 + 0.5 * noise(x * 0.05, z * 0.05), 0.3 + 0.06 * inland), isFan);
      },
    },
  ];
  function height(w, x, z) {
    const W = WORLDS[w]; rough = 1; let h = W.base(x, z);
    if (h > 26) h += (fbm(x * 0.06, z * 0.06) - 0.47) * min(13, (h - 26) * 0.26) * rough;
    for (const r of W.rivers) {
      const n = near(r.line, x, z); if (n.d > 120) continue;
      const rise = h - n.y, spread = n.w + 9 + (r.side < 0.6 ? 6 : 0) + max(0, rise) * r.side * 0.86; // yüksek arazide geniş vadi, platoda dik kenar
      h = mix(min(h, n.y + 1.1 + 0.02 * n.d), h, ss(n.w + 12, spread + n.w + 12, n.d));
      h = mix(min(h, n.y - 1.9), h, ss(n.w * 0.45, n.w + 6, n.d)); // denizin içinde yatak kabarmaz
    }
    return h;
  }
  // Bir yerin ölçüsü: yükselti (m), eğim (derece, 24 birimlik çevre), çevresine göre konumu
  function measure(w, x, z) {
    const h = height(w, x, z), d = 9, gx = (height(w, x + d, z) - height(w, x - d, z)) / (2 * d), gz = (height(w, x, z + d) - height(w, x, z - d)) / (2 * d);
    const ring = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; ring.push(height(w, x + 95 * cos(a), z + 95 * sin(a))); }
    return { h, m: Math.round(h * 2) * 10, slope: Math.atan(hypot(gx, gz)) * 180 / Math.PI, ring, wet: W_near(w, x, z) };
  }
  // Bulut deneyi (14. bölüm): tek yağış modeli. Bulut rüzgâr yolunda ilerler; zemin onu yükselttiği yerde suyunu bırakır.
  // Daha önce ulaştığı en yüksek sırtın belirgin altındaki yer yağış gölgesidir: orada az yağar. Bırakılan su geri gelmez.
  // Yerlerin yağışı, yandan görünüş, toprağın rengi, kartların denetimi ve cümleler hep bu sonucu okur.
  // Deneme bölgesi küçültülmüş bir örnektir, gerçek bir yerin yağış ölçüsü değildir.
  const STEP = 6, AFTER = 240, SHADOW = 8, EDGE = 560; // SHADOW: 160 m; EDGE: rüzgârın deney alanına girdiği sınır
  const clouds = new Map();
  // Rüzgârın gittiği yön. 'deniz': denizden karaya; 'bati' ve 'dogu': o yönden eser.
  const heading = (w, wind) => wind === 'bati' ? [1, 0] : wind === 'dogu' ? [-1, 0] : [0, -WORLDS[w].seaSide];
  function cloud(w, x, z, wind = 'deniz') {
    const key = [w, x, z, wind].join(); if (clouds.has(key)) return clouds.get(key);
    const [dx, dz] = heading(w, wind);
    // Aynı rüzgâr çizgisindeki bütün yerler aynı yolu okur: başlangıç yere göre değil, alanın kenarına göredir.
    const n = Math.round((x * dx + z * dz + EDGE) / STEP), across = dx ? z : x;
    const path = []; let water = 1, last = 0, peak = 0, from = 0;
    for (let i = 0; i <= n + AFTER / STEP; i++) {
      const along = i * STEP - EDGE, px = dx ? along * dx : across, pz = dz ? along * dz : across, h = max(0, height(w, px, pz));
      const climb = i ? max(0, h - max(last, peak - SHADOW)) : 0; peak = max(peak, h); const lee = peak - h > SHADOW;
      const drop = i && h > 0 && !lee ? water * min(0.5, climb * 0.012 + 0.004) : 0; water -= drop; last = h; // denizin üstünde yağış sayılmaz
      path.push({ x: px, z: pz, h, drop, water, lee, peak });
      let rain = water * 0.07; if (lee) from = i + 1; else { rain = water * 0.12; for (let k = max(from, i - 11); k <= i; k++) rain += path[k].drop; }
      path[i].rain = rain;
    }
    const out = { path, here: n, wind, dir: [dx, dz] }; clouds.set(key, out); return out;
  }
  function rain(w, x, z, wind) { const { path, here } = cloud(w, x, z, wind); return path[here].rain; }
  // Sonuç kartındaki kesit: karaya girişten (rüzgâr yönündeki en yüksek sırt dahil) yerin biraz ötesine. at: yerin kesitteki sırası.
  function cardProfile(w, place, wind) {
    const { path, here } = cloud(w, ...at(w, place), wind), start = Math.max(0, path.findIndex((p) => p.h > 0) - 8), part = path.slice(start, Math.min(path.length, here + 24));
    return { h: part.map((p) => p.h), rain: part.map((p) => p.rain), at: here - start, water: path[here].water };
  }
  const rainWord = (v) => v >= 0.22 ? 'bol' : v <= 0.09 ? 'az' : 'orta';
  const formOf = (place) => place.replace(/\d$/, '');
  // Yer adı → koordinat (yer şekli örnekleri ve işlerde kullanılan ek noktalar)
  const at = (w, place) => WORLDS[w].sites[place] || WORLDS[w].points[place];
  // Kesit doğrultusu. Vadi: akarsuya dik. Koy: kıyıya koşut ve denizin üstünden, böylece iki yandaki kara ile aradaki deniz görünür.
  // Diğerleri: yükseltinin en çok değiştiği yön.
  function cut(w, place) {
    const [sx, sz] = at(w, place), f = formOf(place), half = { ova: 190, plato: 190, dag: 170, koy: 90 }[f] || 120; let x = sx, z = sz, ang = 0, best = -1e9;
    if (f === 'koy') for (let d = 20; d <= 110; d += 10) {
      const q = sz + WORLDS[w].seaSide * d; if (height(w, sx, q) > -4) continue;
      const side = (s) => max(...Array.from({ length: 9 }, (_, k) => height(w, sx + s * (10 + k * 10), q))), v = min(side(-1), side(1), 60);
      if (v > best) { best = v; z = q; }
    } else if (f !== 'vadi') for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 16; let lo = 1e9, hi = -1e9; for (let d = -half; d <= half; d += half / 8) { const h = height(w, x + cos(a) * d, z + sin(a) * d); lo = min(lo, h); hi = max(hi, h); }
      const v = f === 'plato' ? height(w, x, z) - lo - 2 * max(0, hi - height(w, x, z)) : hi - lo; if (v > best) { best = v; ang = a; } // platoda çevresinden yüksekte kaldığını gösteren yön
    }
    return { x, z, ang, half, ax: x - cos(ang) * half, az: z - sin(ang) * half, bx: x + cos(ang) * half, bz: z + sin(ang) * half };
  }
  function profile(w, place, n = 81) { const c = cut(w, place); return Array.from({ length: n }, (_, i) => height(w, mix(c.ax, c.bx, i / (n - 1)), mix(c.az, c.bz, i / (n - 1)))); }
  const slopeWord = (deg) => deg < 7 ? 'flat' : deg < 17 ? 'gentle' : 'steep';
  // Araziyi izleyen güzergâh: düz çizgiden en çok ~%40 uzun; dik yokuş ve su pahalıdır (su gerekirse köprüyle geçilir).
  const isWater = (w, x, z) => height(w, x, z) < 0 || WORLDS[w].rivers.some((r) => near(r.line, x, z).d < 7);
  const routes = new Map();
  function route(w, a, b) {
    const key = w + a + '>' + b; if (routes.has(key)) return routes.get(key);
    const [ax, az] = at(w, a), [bx, bz] = at(w, b), D = Math.hypot(bx - ax, bz - az), C = 9, m = D * 0.3 + 20;
    const x0 = min(ax, bx) - m, z0 = min(az, bz) - m, nx = Math.ceil((Math.abs(bx - ax) + 2 * m) / C) + 1, nz = Math.ceil((Math.abs(bz - az) + 2 * m) / C) + 1;
    const H = new Float32Array(nx * nz), Wt = new Uint8Array(nx * nz), G = new Float64Array(nx * nz).fill(Infinity), from = new Int32Array(nx * nz).fill(-1), done = new Uint8Array(nx * nz), known = new Uint8Array(nx * nz);
    const look = (i) => { if (known[i]) return; known[i] = 1; const x = x0 + (i % nx) * C, z = z0 + Math.floor(i / nx) * C; H[i] = height(w, x, z); Wt[i] = isWater(w, x, z) ? 1 : 0; };
    const cell = (x, z) => Math.round((z - z0) / C) * nx + Math.round((x - x0) / C), s = cell(ax, az), t = cell(bx, bz), heap = [[0, s]];
    const push = (v) => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; };
    G[s] = 0; look(s);
    while (heap.length) {
      const [, i] = pop(); if (i === t) break; if (done[i]) continue; done[i] = 1; const ix = i % nx, iz = Math.floor(i / nx);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const jx = ix + dx, jz = iz + dz; if (jx < 0 || jz < 0 || jx >= nx || jz >= nz) continue; const j = jz * nx + jx; if (done[j]) continue;
        const x = x0 + jx * C, z = z0 + jz * C; if (Math.hypot(x - ax, z - az) + Math.hypot(x - bx, z - bz) > D * 1.4 + 30) continue;
        look(j); const d = C * Math.hypot(dx, dz), g = Math.abs(max(0, H[j]) - max(0, H[i])) / d, cost = G[i] + d * (1 + (g / 0.1) ** 2 + (Wt[j] ? 16 : 0));
        if (cost < G[j]) { G[j] = cost; from[j] = i; push([cost + Math.hypot(x - bx, z - bz), j]); }
      }
    }
    let p = [[bx, bz]]; for (let i = from[t]; i >= 0 && i !== s; i = from[i]) p.push([x0 + (i % nx) * C, z0 + Math.floor(i / nx) * C]); p.push([ax, az]); p.reverse();
    for (let k = 0; k < 2; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [u, v] = [p[i], p[i + 1]]; q.push([u[0] * 0.75 + v[0] * 0.25, u[1] * 0.75 + v[1] * 0.25], [u[0] * 0.25 + v[0] * 0.75, u[1] * 0.25 + v[1] * 0.75]); } q.push(p.at(-1)); p = q; }
    // eşit aralıklı noktalar; her noktada yükseklik, dik mi, su mu
    const out = [p[0]]; let acc = 0; for (let i = 1; i < p.length; i++) { const [u, v] = [p[i - 1], p[i]], L2 = Math.hypot(v[0] - u[0], v[1] - u[1]); for (let d = 6 - acc; d <= L2; d += 6) out.push([u[0] + (v[0] - u[0]) * d / L2, u[1] + (v[1] - u[1]) * d / L2]); acc = (acc + L2) % 6; } out.push(p.at(-1));
    const hs = out.map(([x, z]) => max(0, height(w, x, z)));
    const res = out.map(([x, z], i) => { const i0 = max(0, i - 2), i1 = min(out.length - 1, i + 2), run = Math.hypot(out[i1][0] - out[i0][0], out[i1][1] - out[i0][1]) || 1; return { x, z, h: hs[i], steep: Math.atan(Math.abs(hs[i1] - hs[i0]) / run) * 180 / Math.PI, water: isWater(w, x, z) }; });
    routes.set(key, res); return res;
  }
  // İki yer arasındaki düz hat (yanlış parçayı göstermek için aynı biçimde)
  function straight(w, a, b) { const [ax, az] = at(w, a), [bx, bz] = at(w, b), n = max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 6)); const p = Array.from({ length: n + 1 }, (_, i) => [ax + (bx - ax) * i / n, az + (bz - az) * i / n]), hs = p.map(([x, z]) => max(0, height(w, x, z))); return p.map(([x, z], i) => { const i0 = max(0, i - 2), i1 = min(n, i + 2), run = Math.hypot(p[i1][0] - p[i0][0], p[i1][1] - p[i0][1]) || 1; return { x, z, h: hs[i], steep: Math.atan(Math.abs(hs[i1] - hs[i0]) / run) * 180 / Math.PI, water: isWater(w, x, z) }; }); }
  // Çizilen hat (nokta dizisi): 6 birimde bir örnek; dik mi (12 birim geriye ve ileriye bakarak), deniz mi.
  function line(w, pts) {
    const out = [pts[0]]; let acc = 0;
    for (let i = 1; i < pts.length; i++) { const [u, v] = [pts[i - 1], pts[i]], L2 = Math.hypot(v[0] - u[0], v[1] - u[1]); for (let d = 6 - acc; d <= L2; d += 6) out.push([u[0] + (v[0] - u[0]) * d / L2, u[1] + (v[1] - u[1]) * d / L2]); acc = (acc + L2) % 6; }
    if (acc > 0.5 && pts.length > 1) out.push(pts.at(-1));
    const hs = out.map(([x, z]) => max(0, height(w, x, z))), wet = out.map(([x, z]) => !isSea(w, x, z) && inRiver(w, x, z)), bridge = out.map(() => false);
    // kısa akarsu geçişi köprüyle aşılır: köprü tabliyesi iki kıyının yüksekliği arasındadır
    for (let i = 0; i < out.length; i++) { if (!wet[i]) continue; let j = i; while (j < out.length && wet[j]) j++; if (j - i <= 14 && i && j < out.length) for (let k = i; k < j; k++) { bridge[k] = true; hs[k] = mix(hs[i - 1], hs[j], (k - i + 1) / (j - i + 1)); } i = j; }
    return out.map(([x, z], i) => { const i0 = max(0, i - 2), i1 = min(out.length - 1, i + 2); return { x, z, h: hs[i], bridge: bridge[i], steep: Math.atan(Math.abs(hs[i1] - hs[i0]) / (6 * max(1, i1 - i0))) * 180 / Math.PI, water: isWater(w, x, z), sea: isSea(w, x, z) }; });
  }
  // Deniz: akarsular oyulmadan önceki arazi su altındaysa. Ovadaki akarsu ve delta kolu deniz sayılmaz.
  const isSea = (w, x, z) => WORLDS[w].base(x, z) < 0;
  // En yakın akarsu parçası: c orta çizgideki nokta, n kıyıya dik yön, wide yarı genişlik, d uzaklık.
  function reach(w, x, z) {
    let best = null; for (const r of WORLDS[w].rivers) for (let k = 0; k < r.line.length - 1; k++) { const a = r.line[k], b = r.line[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), wide = mix(a[3], b[3], t), m = Math.hypot(dx, dz); if (!best || d - wide < best.d - best.wide) best = { d, wide, cx: a[0] + dx * t, cz: a[1] + dz * t, nx: -dz / m, nz: dx / m }; }
    return best;
  }
  const inRiver = (w, x, z) => WORLDS[w].rivers.some((r) => { const n = near(r.line, x, z); return n.d < n.w + 6; });
  const W_near = (w, x, z) => min(...WORLDS[w].rivers.map((r) => near(r.line, x, z).d));
  window.GAME_LAND = { WORLDS, at, cardProfile, route, straight, line, isSea, inRiver, reach, height, measure, cloud, rain, rainWord, heading, near, noise, fbm, formOf, cut, profile, slopeWord, SCALE: 20 };
})();
