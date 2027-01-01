// Termal Mühendis (G06-02-18) — yamaçların saf tanımı. s: iniş yönünde yol (m), x: yana (sağ +).
// Çizim de çarpışma da aynı yükseklik işlevini kullanır.
(() => {
  'use strict';
  const SLOPE = 0.36;
  const hash = (i, j) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const smooth = (t) => t * t * (3 - 2 * t);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), a = smooth(x - i), b = smooth(y - j);
    return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
  }

  // Elle yerleştirilen tehlikeler. lav: [s0, s1, merkezX, yarıGenişlik]; ray: [s0, s1, x]; kaya: [s, x, yarıçap];
  // rampa: [s, x, uzunluk, yükseklik, yarıGenişlik]; bomba: [s, x]
  const rocks = (list) => list.map(([s, x, r]) => ({ s, x, r }));
  const COURSES = {
    ders: {
      id: 'ders', len: 420, shelter: 205,
      bridge: { a: 248, b: 318, x: 0, hw: 5.5 }, deck: null,
      lava: [[55, 130, 9, 5.5], [150, 196, -11, 4], [346, 410, -9, 5]],
      rails: [{ s0: 100, s1: 132, x: -5 }, { s0: 340, s1: 368, x: 4 }],
      rocks: rocks([[48, -7, 1.6], [72, -1, 1.3], [92, -12, 2.2], [112, 2, 1.2], [140, 6, 1.7], [158, -3, 1.3], [178, 9, 2], [190, 2, 1.1], [356, -2, 1.4], [380, 8, 1.8], [396, -5, 1.3]]),
      ramps: [{ s: 82, x: -6, len: 6, h: 1.3, hw: 3.2 }, { s: 168, x: 1, len: 7, h: 1.7, hw: 3.6 }],
      bombs: [{ s: 130, x: -9 }, { s: 372, x: -1 }],
    },
    // 2: krater kenarı — uzun raylar, sonra ek yerli ray köprüsü.
    ray: {
      id: 'ray', len: 330, shelter: 150,
      bridge: { a: 195, b: 265, x: 0, hw: 1.3, kind: 'ray' }, deck: null,
      lava: [[35, 110, 7, 5], [95, 140, -8, 4.5]],
      rails: [{ s0: 30, s1: 72, x: -4 }, { s0: 76, s1: 120, x: 1 }, { s0: 286, s1: 318, x: -3 }],
      rocks: rocks([[55, 5, 1.4], [88, -7, 1.6], [128, 3, 1.3], [138, -2, 1.1], [296, 4, 1.5]]),
      ramps: [], bombs: [{ s: 112, x: -2 }],
    },
    // 3: lav tüpü — karanlık tünel, alçak kirişlerin altından eğilerek.
    tunel: {
      id: 'tunel', len: 330, shelter: 140, theme: 'tunel',
      bridge: null, deck: null, lava: [[60, 100, -8, 3.5]], rails: [],
      rocks: rocks([[42, 4, 1.3], [78, 2, 1.4], [112, -4, 1.5], [196, 5, 1.6], [240, -5, 1.4], [276, 3, 1.3]]),
      ramps: [], bombs: [], low: [66, 104, 220, 258, 296], tunnel: [34, 322], narrow: 9,
    },
    // 4: lav yarıkları — üstünden zıpla.
    yarik: {
      id: 'yarik', len: 340, shelter: 150,
      bridge: null, deck: null, lava: [], rails: [],
      rocks: rocks([[40, -5, 1.3], [96, 5, 1.6], [130, -3, 1.2], [210, 6, 1.7], [246, -6, 1.4], [318, 2, 1.3]]),
      ramps: [], bombs: [{ s: 112, x: 0 }], holes: [[72, 77], [118, 123], [232, 237], [268, 274], [304, 310]], holeLava: true,
    },
    // 5: çöken sırt — yol daralır, parçalar boşluğa düşer.
    ucurum: {
      id: 'ucurum', len: 340, shelter: 150,
      bridge: null, deck: null, lava: [[280, 320, 4, 3]], rails: [],
      rocks: rocks([[50, 3, 1.2], [104, -3, 1.3], [208, 3, 1.4], [252, -2, 1.1]]),
      ramps: [], bombs: [], holes: [[66, 71], [122, 127], [232, 237], [266, 271], [300, 305]], narrow: 9,
    },
    // 6: kül yandan bastırır — açık tarafta kal.
    yan: {
      id: 'yan', len: 340, shelter: 150,
      bridge: null, deck: null, lava: [[190, 250, -9, 4]], rails: [{ s0: 60, s1: 92, x: -5 }],
      rocks: rocks([[46, 0, 1.3], [104, -8, 1.6], [134, -2, 1.2], [216, -9, 1.4], [268, -9, 1.7], [300, -3, 1.3]]),
      ramps: [{ s: 120, x: -6, len: 6, h: 1.3, hw: 3 }], bombs: [], sides: [{ s0: 55, s1: 135, dir: 1 }, { s0: 225, s1: 310, dir: 1 }],
    },
    // 7: gece — vadinin üstünde tek çelik tel.
    kablo: {
      id: 'kablo', len: 320, shelter: 140, theme: 'gece',
      bridge: { a: 185, b: 262, x: 0, hw: 1.1, kind: 'kablo' }, deck: null,
      lava: [[50, 100, 8, 4]], rails: [],
      rocks: rocks([[44, -4, 1.4], [76, -1, 1.2], [108, 3, 1.6], [128, -6, 1.3], [292, 4, 1.4]]),
      ramps: [{ s: 90, x: -3, len: 6, h: 1.4, hw: 3.5 }], bombs: [{ s: 118, x: 1 }],
    },
    // 8: gece limanı — yarık, alçak vinç ve iskele köprüsü.
    liman: {
      id: 'liman', len: 360, shelter: 160, theme: 'gece',
      bridge: { a: 230, b: 292, x: 0, hw: 3.4, kind: 'iskele' }, deck: null,
      lava: [[60, 108, -7, 4]], rails: [],
      rocks: rocks([[46, 3, 1.4], [88, 1, 1.2], [148, -4, 1.5], [330, 2, 1.3]]),
      ramps: [], bombs: [{ s: 128, x: 2 }], holes: [[112, 117]], low: [78, 318], sides: [{ s0: 200, s1: 228, dir: -1 }],
    },
    // 9: boş köy — çatı rayları, düşmüş kirişlerin altından.
    koy: {
      id: 'koy', len: 340, shelter: 150, theme: 'koy',
      bridge: null, deck: null, lava: [[96, 128, 8, 4]], rails: [{ s0: 40, s1: 82, x: -3 }, { s0: 186, s1: 218, x: 3 }],
      rocks: rocks([[52, 4, 1.3], [104, -3, 1.5], [134, 2, 1.2], [214, -6, 1.6], [292, -4, 1.4], [318, 5, 1.3]]),
      ramps: [], bombs: [{ s: 172, x: -3 }], low: [108, 232, 296], holes: [[258, 263]],
    },
    // 10: köy boğazı — yol boşluğa açılır; üstünden yalnız ray geçer ya da zıplanır.
    bogaz: {
      id: 'bogaz', len: 340, shelter: 150, theme: 'koy', narrow: 9,
      bridge: null, deck: null, lava: [], rails: [{ s0: 54, s1: 84, x: -2 }, { s0: 104, s1: 134, x: 3 }, { s0: 222, s1: 252, x: 2 }, { s0: 272, s1: 300, x: -3 }],
      rocks: rocks([[42, 4, 1.2], [96, 4, 1.3], [208, -4, 1.4], [320, 3, 1.3]]),
      ramps: [], bombs: [], holes: [[62, 78], [112, 127], [230, 246], [280, 294]],
    },
    // 11: atölye sırtı — kül soldan bastırır.
    atolye: {
      id: 'atolye', len: 330, shelter: 150, theme: 'koy',
      bridge: null, deck: null, lava: [[200, 236, 8, 4]], rails: [{ s0: 60, s1: 92, x: 4 }],
      rocks: rocks([[46, -5, 1.3], [102, 7, 1.5], [132, 0, 1.2], [220, -2, 1.4], [270, -2, 1.6], [298, 2, 1.3]]),
      ramps: [{ s: 118, x: 5, len: 6, h: 1.3, hw: 3 }], bombs: [], low: [246], sides: [{ s0: 55, s1: 130, dir: -1 }, { s0: 225, s1: 300, dir: -1 }],
    },
    // 12: krater kenarı — lav gölü; yalnız yüzen kaya salları güvenli.
    krater: {
      id: 'krater', len: 350, shelter: 150, theme: 'krater',
      bridge: null, deck: null, lava: [[52, 100, 0, 22], [196, 256, 0, 22]], rails: [{ s0: 206, s1: 234, x: -5 }],
      rafts: [[58, 0, 4.5], [71, 5, 4.5], [84, -1, 4.5], [95, -5, 4], [201, -4, 4.5], [214, 4, 4], [228, 0, 4], [241, 5, 4.5], [252, 1, 4]].map(([s, x, r]) => ({ s, x, r })),
      rocks: rocks([[42, -4, 1.3], [118, 3, 1.5], [136, -3, 1.2], [278, 4, 1.4], [306, -4, 1.5]]),
      ramps: [{ s: 51, x: 0, len: 7, h: 1.6, hw: 4 }, { s: 195, x: -4, len: 7, h: 1.6, hw: 4 }], bombs: [{ s: 112, x: 1 }, { s: 290, x: -2 }],
    },
    // 13: buhar mağarası — karanlık, alçak borular ve yarıklar.
    magara: {
      id: 'magara', len: 340, shelter: 150, theme: 'tunel', narrow: 9,
      bridge: null, deck: null, lava: [[96, 126, 4, 3.5]], rails: [{ s0: 204, s1: 232, x: -3 }],
      rocks: rocks([[44, -4, 1.3], [84, 2, 1.4], [210, 4, 1.5], [290, -3, 1.3]]),
      ramps: [], bombs: [], low: [62, 138, 244, 318], holes: [[72, 77], [262, 267]], tunnel: [34, 326],
    },
    // 14: ak orman — ağaçlar yola devrilir; üstünden zıpla.
    orman: {
      id: 'orman', len: 360, shelter: 150, theme: 'orman',
      bridge: null, deck: null, lava: [[300, 330, -7, 4]], rails: [{ s0: 100, s1: 128, x: 3 }],
      trees: [62, 108, 238, 284, 330],
      rocks: rocks([[44, 3, 1.2], [78, -6, 1.4], [114, -5, 1.3], [210, -7, 1.5], [266, 5, 1.3], [340, -2, 1.2]]),
      ramps: [], bombs: [],
    },
    // 15: tramvay yolu — yarıkların üstünden yalnız raylar geçer.
    tramvay: {
      id: 'tramvay', len: 360, shelter: 150, theme: 'orman',
      bridge: null, deck: null, lava: [], rails: [{ s0: 44, s1: 92, x: -3 }, { s0: 62, s1: 112, x: 3 }, { s0: 212, s1: 262, x: 0 }, { s0: 282, s1: 326, x: -3 }],
      rocks: rocks([[36, 4, 1.2], [120, -4, 1.4], [202, 5, 1.3], [334, 3, 1.2]]),
      ramps: [], bombs: [], low: [132, 270], holes: [[70, 82], [232, 246], [300, 313]],
    },
    // 16: onarım yolu — devrilen ağaçlar ve yarım döşemeler art arda.
    onarim: {
      id: 'onarim', len: 350, shelter: 150, theme: 'orman',
      bridge: null, deck: null, lava: [[208, 244, 7, 4]], rails: [{ s0: 254, s1: 286, x: -2 }],
      trees: [58, 104, 196, 300], rocks: rocks([[42, -4, 1.3], [84, 5, 1.4], [120, 5, 1.2], [226, -5, 1.4], [322, 2, 1.3]]),
      ramps: [], bombs: [], low: [146], holes: [[264, 269]],
    },
    // 17: deniz yarı — dalgalar yolu süpürür; üstünden zıplanır.
    yar: {
      id: 'yar', len: 350, shelter: 150, theme: 'deniz', narrow: 10,
      bridge: null, deck: null, lava: [], rails: [{ s0: 112, s1: 138, x: -3 }], sides: [{ s0: 214, s1: 262, dir: -1 }],
      waves: [56, 92, 200, 248, 288, 322], rocks: rocks([[40, 4, 1.2], [74, -4, 1.3], [124, 3, 1.4], [270, -3, 1.2]]),
      ramps: [], bombs: [], holes: [[300, 306]],
    },
    // 18: fener yolu — gece sisinde alçak halatlar, yarıklar ve dalgalar.
    fener: {
      id: 'fener', len: 350, shelter: 150, theme: 'deniz', narrow: 10,
      bridge: null, deck: null, lava: [], rails: [{ s0: 212, s1: 248, x: 3 }], low: [60, 262],
      waves: [110, 302], rocks: rocks([[46, -3, 1.3], [124, 4, 1.2], [208, -4, 1.4], [318, 3, 1.3]]),
      ramps: [{ s: 176, x: 0, len: 6, h: 1.4, hw: 3 }], bombs: [], holes: [[78, 84], [228, 240], [282, 288]],
    },
    // 19: kaptan yolu — dalgalar sıklaşır, kül yandan bastırır.
    kaptan: {
      id: 'kaptan', len: 360, shelter: 150, theme: 'deniz', narrow: 10,
      bridge: null, deck: null, lava: [], rails: [{ s0: 98, s1: 126, x: 2 }, { s0: 258, s1: 288, x: -3 }], sides: [{ s0: 42, s1: 96, dir: 1 }, { s0: 300, s1: 340, dir: -1 }],
      waves: [70, 136, 206, 238, 310], rocks: rocks([[40, -4, 1.2], [108, -3, 1.4], [214, 4, 1.3], [284, 3, 1.2]]),
      ramps: [], bombs: [{ s: 176, x: 2 }], holes: [[272, 278]],
    },
    // 20: gemiye son iniş — her tehlike bir arada.
    guverte: {
      id: 'guverte', len: 400, shelter: 150, theme: 'deniz', narrow: 10,
      bridge: null, deck: null, lava: [[102, 130, 0, 18]], rafts: [[108, -2, 4.5], [120, 3, 4.5]].map(([s, x, r]) => ({ s, x, r })),
      ramps: [{ s: 101, x: -2, len: 7, h: 1.6, hw: 4 }], rails: [{ s0: 228, s1: 262, x: -2 }], low: [82], holes: [[240, 250], [332, 338]],
      waves: [56, 210, 280, 374], rocks: rocks([[40, 4, 1.3], [142, -3, 1.2], [318, -4, 1.4]]), bombs: [{ s: 180, x: 3 }],
    },
    // İlk inişten önceki alıştırma yamacı: düz, engelsiz; hareket engellerini sürüş kendisi koyar.
    okul: { id: 'okul', straight: true, len: 3000, shelter: null, bridge: null, deck: null, lava: [], rails: [], rocks: [], ramps: [], bombs: [] },
    serbest: {
      id: 'serbest', len: 1860, shelter: null, tunnel: [1260, 1400], low: [1300, 1345], holes: [[1130, 1135], [1192, 1197], [1620, 1625]],
      bridge: null, deck: { lip: 1785, a: 1804, b: 1870, y: 11 },
      lava: [[40, 175, -12, 6], [300, 345, 8, 3.5], [420, 640, 0, 4.2], [700, 760, -10, 5], [790, 870, 9, 5], [900, 960, -7, 4], [1010, 1080, 7, 4], [1440, 1560, -2, 4.4], [1660, 1740, 8, 4.5]],
      rails: [{ s0: 120, s1: 150, x: 3 }, { s0: 480, s1: 525, x: -7.5 }, { s0: 565, s1: 610, x: 7.5 }, { s0: 668, s1: 715, x: 1 }, { s0: 740, s1: 775, x: 5 }, { s0: 880, s1: 912, x: 2 }, { s0: 1480, s1: 1525, x: 7 }],
      rocks: rocks([[55, 8, 1.8], [78, -2, 1.2], [96, 6, 1.4], [140, -5, 1.6], [170, 10, 2.2], [198, -1, 1.3], [214, 8, 1.7], [236, -9, 2], [252, 3, 1.2], [276, -4, 1.5], [292, 11, 2], [318, -8, 1.6], [352, 1, 1.4], [366, -12, 2.2], [388, 7, 1.5], [408, -3, 1.2], [470, 12, 1.6], [462, -10, 1.8], [540, 9, 1.5], [548, -11, 2], [630, -9, 1.7], [656, 8, 1.9], [690, -6, 1.3], [704, 9, 2.1], [726, -2, 1.5], [762, -8, 1.6], [782, 0, 1.3], [806, -6, 2], [834, -1, 1.4], [858, -10, 1.8], [872, 5, 1.2], [926, 9.5, 1.6], [944, 12, 2], [962, 3, 1.1], [1000, -6, 1.5], [1045, -3, 1.7], [1100, 5, 1.4], [1160, -7, 1.8], [1225, 4, 1.5], [1420, 6, 1.6], [1470, 9, 1.8], [1575, -5, 1.5], [1600, 7, 1.4], [1680, -6, 1.9], [1720, -2, 1.3]]),
      ramps: [{ s: 66, x: 0, len: 6, h: 1.4, hw: 4 }, { s: 228, x: -2, len: 8, h: 2, hw: 4.5 }, { s: 332, x: -3, len: 7, h: 1.6, hw: 4 }, { s: 410, x: 4, len: 9, h: 2.1, hw: 5 }, { s: 548, x: 0, len: 7, h: 1.6, hw: 3.5 }, { s: 655, x: -1, len: 7, h: 1.6, hw: 4 }, { s: 846, x: -3, len: 8, h: 2.2, hw: 4 }, { s: 977, x: 0, len: 8, h: 1.6, hw: 4 }, { s: 1777, x: 0, len: 12, h: 2.4, hw: 9 }],
      bombs: [{ s: 210, x: 1 }, { s: 242, x: 6 }, { s: 268, x: -7 }, { s: 300, x: -1 }, { s: 345, x: 6 }, { s: 392, x: -6 }, { s: 670, x: -5 }, { s: 796, x: 2 }, { s: 940, x: -2 }, { s: 1090, x: -4 }, { s: 1240, x: 2 }, { s: 1545, x: 5 }, { s: 1700, x: -3 }],
    },
  };

  /** Yamacın orta çizgisi ve kullanılabilir yarı genişliği. */
  const centre = (C, s) => (C.straight ? 0 : 5) * Math.sin(s / 85) * clamp((s - 20) / 60, 0, 1) * (C.bridge ? clamp(Math.abs(s - (C.bridge.a + C.bridge.b) / 2) / 60 - 0.9, 0, 1) : clamp((C.len - 80 - s) / 60, 0, 1));
  function halfWidth(C, s) {
    let w = C.narrow ?? 17 + 2.5 * Math.sin(s / 47 + 1);
    const B = C.bridge;
    if (B) { const d = s < B.a ? B.a - s : s > B.b ? s - B.b : 0; w = Math.min(w, B.hw + d * 0.34); }
    return w;
  }
  /** Köprü ya da güverte dışındaki zemin yüksekliği. */
  function ground(C, x, s) {
    let y = -SLOPE * s;
    // Köprü başlarında zemin düzdür: tabliyeye basamaksız geçilir.
    const flat = C.bridge ? clamp(Math.max(C.bridge.a - s, s - C.bridge.b) / 10, 0, 1) : 1;
    y += ((noise(x / 13 + 7, s / 13) - 0.5) * 0.9 + (noise(x / 3.7, s / 3.7 + 3) - 0.5) * 0.14) * flat;
    const d = Math.abs(x - centre(C, s)) - halfWidth(C, s);
    if (d > 0) {
      // Kenarlarda kayalık set: sağda yüksek sırt, solda deniz tarafına açılan alçak set.
      const side = x > centre(C, s) ? 1 : 0.55;
      y += Math.min(13, d * 0.55 + d * d * 0.06) * side * (0.65 + 0.7 * noise(x / 6, s / 9 + 11)) + (noise(x / 2.3, s / 2.3) - 0.5) * Math.min(1.6, d * 0.4);
      if (d > 16) y -= (d - 16) * (d - 16) * 0.05;
    }
    for (const r of C.ramps) {
      const u = (s - (r.s - r.len)) / r.len;
      if (u > 0 && u <= 1) { const k = clamp(1.4 - Math.abs(x - r.x) / r.hw, 0, 1); y += r.h * u * u * smooth(k); }
    }
    for (const l of C.lava) {
      if (s > l[0] - 4 && s < l[1] + 4) {
        const k = clamp(1 - (Math.abs(x - lavaX(C, l, s)) - l[3]) / 1.2, 0, 1) * clamp(Math.min(s - l[0] + 4, l[1] + 4 - s) / 4, 0, 1);
        y -= 0.22 * k;
      }
    }
    return y;
  }
  /** Köprü tabliyesinin yüksekliği (iki yamaç kenarını düz birleştirir). */
  function deckY(C, s) {
    const B = C.bridge, t = (s - B.a) / (B.b - B.a);
    return -SLOPE * B.a * (1 - t) + -SLOPE * B.b * t;
  }
  /** Fiziğin ve görüntünün bastığı yüzey. */
  function surface(C, x, s) {
    const B = C.bridge;
    if (B && s > B.a && s < B.b) return Math.abs(x - B.x) <= B.hw ? deckY(C, s) : -SLOPE * s - 14;
    const D = C.deck;
    if (D && s > D.lip) {
      if (s >= D.a && s <= D.b && Math.abs(x) < 12) return -SLOPE * D.lip - D.y;
      return -SLOPE * D.lip - 34;
    }
    return ground(C, x, s);
  }
  const holeAt = (C, s) => !!C.holes && C.holes.some(([a, b]) => s > a && s < b);
  /** Yandan bastıran külün kenarı: yamacın ortasından dir yönünde bu kadar ötesi küldür (yoksa null). */
  function sideEdge(C, s) {
    for (const z of C.sides || []) if (s > z.s0 && s < z.s1) return { dir: z.dir, edge: halfWidth(C, s) * (1 - clamp(Math.min(s - z.s0, z.s1 - s) / 14, 0, 1)) + 1.5 * clamp(Math.min(s - z.s0, z.s1 - s) / 14, 0, 1) };
    return null;
  }
  const lavaX = (C, l, s) => centre(C, s) + l[2] + 2.2 * Math.sin(s / 17 + l[0]);
  /** 0: lav yok, 1: koyu kabuk (kenar), 2: parlak orta. */
  function lavaAt(C, x, s) {
    // Kaya salı: lavın ortasında basılabilen yer.
    if (C.rafts && C.rafts.some((r) => Math.hypot(x - centre(C, s) - r.x, s - r.s) < r.r)) return 0;
    for (const l of C.lava) {
      if (s < l[0] || s > l[1]) continue;
      const taper = clamp(Math.min(s - l[0], l[1] - s) / 6, 0.25, 1);
      const d = Math.abs(x - lavaX(C, l, s)) / (l[3] * taper);
      if (d < 1) return d < 0.5 ? 2 : 1;
    }
    return 0;
  }

  window.DUNYA = { SLOPE, COURSES, noise, hash, centre, halfWidth, ground, surface, deckY, lavaAt, lavaX, holeAt, sideEdge, clamp, smooth };
})();
