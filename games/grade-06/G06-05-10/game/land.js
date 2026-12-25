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
      points: { kuzey: [36, -420], gecit: [36, -130], kiyi1: [-100, 152], kiyi2: [-200, 148], kiyi: [-150, 85], sirtk: [-210, 60], birlesim: [52, 78], bvadi: [-110, 56], bvadi2: [-185, 28], bvadi3: [-262, 46], bvadi4: [-335, -4], dsirt: [235, -290], bsirt: [-110, -280] },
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
      points: { ic: [22, 250], agiz: [18, -130], bati: [-260, -160], kiyib: [-90, -165], kiyid: [150, -165], bdag: [-190, 60], ddag: [220, 0] },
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
  const W_near = (w, x, z) => min(...WORLDS[w].rivers.map((r) => near(r.line, x, z).d));
  window.GAME_LAND = { WORLDS, at, height, measure, near, noise, fbm, formOf, cut, profile, slopeWord, SCALE: 20 };
})();
