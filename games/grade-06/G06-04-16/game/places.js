// Ormandaki yerler: harita, yol göstergesi ve görev nesneleri aynı verileri kullanır (biri kayarsa hepsi kayar).
// Saf işlevler (DOM ve ekran yok); tests/unit/games/G06-04-16.test.ts doğrudan yükler.
import { limbAxis, limbR, landAxis } from './forest/world.js';
import { TREES, onPath, mouth } from './course.js';

// sorun yerleri ormana yayılıdır (birbirinden 15–30 m); harita ve uçuşla bulunur
export const SITES = { litter: [9.6, -3.2], fire: [-10.5, 7.8], stumps: [12.6, 6.6], tap: [-8.4, -8.2] };
// kuşun altı sorunundan ikisi haritada adsız ek yerlerde
export const MORE_SITES = { noise: [-3.2, 10.6], balloons: [4.2, -10.4] };
export const CAMP_S = [.2, .95, 1.75, 2.55];            // devrik kütükteki dört eşya yeri
export const BRANCH_S = [1.45, 2.55];                   // uzun daldaki iki eşya yeri
export const TREE_S = [1.15, 1.85, 2.55, 3.25];            // ilk görevde yaşlı meşenin dalındaki dört yer
export const LIMB_S = [1.0, 1.55, 2.1, 2.65, 3.2, 3.75]; // sonraki görevlerde dal üstündeki yerler
/** Dalın üstünde duran bir nesnenin ayak noktası. */
export const onLimb = (s) => { const [x, y, z] = limbAxis(s); return [x, y, z + limbR(s) - .004]; };
/** Toplanacak çöplerin yerleri: ipucundaki yer sözleriyle bulunur. Kutunun (jar) yeri devrik kütüğün üstü. */
export const LITTER_AT = { bottle: [10.4, -4.4], can: [-8.6, .4], paper: [7.7, 10.2], tent: [9.6, 10.4] };
export const BIN_VIEW = { from: [.9, 1.3], to: [3.6, 1.9] };

/**
 * Sincabın dal yolundaki eşya yerleri: her ağaçta ağız (kuş evi, kovuk, yuva) ve ağzın az gerisinde dal üstü.
 * `at` eşyanın ayak noktası.
 */
export function treeSpot(key, inside) {
  if (!inside) return onPath(key, .95);
  const m = mouth(key);
  return [m.at[0] + m.dir[0] * .10, m.at[1] + m.dir[1] * .10, m.at[2] + .045];
}
export const FIRST_SPOTS = [['oak', true], ['oak', false], ['river', true], ['river', false], ['tent', true], ['tent', false]];
export const GROUND_SPOTS = [[2.9, -1.25], [3.45, .95]]; // yerdeki iki eşya yeri

/** Devrik kütüğün noktası: dünya verisindeki satır düzenli 4×4 matrisle (placed.log). */
export function logPoint(m, s) {
  const [x, y, z] = landAxis(s);
  return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
}
const mean = (pts) => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);

export const LABEL_S = { branch: 3.9, log: CAMP_S[3] };

/** Dere: dünyadaki su şeridi ve haritadaki mavi çizgi aynı işlevden gelir. */
export const RIVER = { x0: -9, x1: 14, width: 1.05 };
export const riverY = (x) => -5.6 + .45 * Math.sin(x * .65);

/** Haritada adı yazan yerler: yalnız oyunun ipuçlarında geçen sözler. Sorun yerleri adlandırılmaz (cevap olur). */
export function places(m) {
  // adlar dal ile kütüğün kesiştiği yerden uzak uçlara bağlanır: hangisi hangisi belli olsun
  const log = logPoint(m, LABEL_S.log);
  return [
    { id: 'nest', name: 'old oak', at: [0, 0] },
    { id: 'log', name: 'fallen log', at: [log[0], log[1]] },
    { id: 'river', name: 'river', at: [2.6, riverY(2.6)] },
    { id: 'tent', name: 'tent', at: [...LITTER_AT.tent] },
  ];
}

export const MAP = { x0: -15, x1: 17, y0: -10, y1: 15.6 };
export function toMap([x, y], w, h) { return [(x - MAP.x0) / (MAP.x1 - MAP.x0) * w, (MAP.y1 - y) / (MAP.y1 - MAP.y0) * h]; }
export function fromMap([px, py], w, h) { return [MAP.x0 + px / w * (MAP.x1 - MAP.x0), MAP.y1 - py / h * (MAP.y1 - MAP.y0)]; }

/** Görevdeki arama alanı: seçeneklerin hepsini kapsar, hangi varyant olduğundan bağımsızdır. */
export function taskArea(m, li) {
  if (li === 0) return { at: mean(Object.values(TREES).map((t) => t.at)), r: 13 };
  if (li === 1) return { at: mean(Object.values(TREES).map((t) => t.at)), r: 13 };
  if (li === 2) { const all = Object.values({ ...SITES, ...MORE_SITES }), at = mean(all); return { at, r: Math.max(...all.map(([x, y]) => Math.hypot(x - at[0], y - at[1]))) + 1 }; }
  return null;
}

/**
 * Yol göstergesinin baktığı yer. Görevde yalnız alanı gösterir (nesneyi ve uzaklığı değil);
 * 'do'/'bin' adımlarında hepsi yapılacak işlerin ortası. `left` = kalan işlerin yerleri.
 */
export function guideArea(m, li, stage, left = []) {
  if (stage === 'find') return taskArea(m, li);
  if (['tool', 'do', 'bin'].includes(stage) && left.length) return { at: mean(left), r: 1.5 };
  return null;
}

/**
 * Yardım ışığı: aynı görevde iki yanlıştan sonra (kurallar S.glow der), aranacak bölgeyi gösterir, noktayı değil.
 * Kuş bölümünde bölge sorun yerinden kaydırılmış geniş bir dairedir; diğerlerinde bütün arama alanı.
 */
export function glowArea(m, li, target, glow) {
  if (!glow) return null;
  if (li !== 2) return taskArea(m, li);
  const [x, y] = SITES[target] || MORE_SITES[target];
  return { at: [x + (x > 0 ? -1.4 : 1.4), y + (y > 0 ? -1 : 1)], r: 3.4 };
}

// ------------------------------------------------------------ L05–L20: nesnelerin dünyadaki yeri (cevaba bakmadan)
/** Sincabın yerde aradığı noktalar. */
// sincabın başlangıcının (1.15, -.1) önünde ve sağında, göz alçak olduğu için yakında
export const SQUIRREL_SPOTS = [[2.55, .02], [2.5, -.55], [2.1, -.85], [3.2, -1.25], [3.4, -.3], [1.75, -1.05]];
/** Edat görevi: dört yer anlamın kendisi, karışmaz. */
export const PREP_SPOTS = { on: null, under: [3.5, 1.2], behind: [3.7, -1.8], between: [1.6, 1.6] };
/** Kuşun uçtuğu geniş alanlar. */
export const JAY_SPOTS = [[4.6, -1.4], [-1.6, -2.2], [1.8, -3.4], [-.9, 1.6]];
export const NAMED_SITES = { ...SITES, ...MORE_SITES, river: [2.2, riverY(2.2)], oak: [.9, .1] };
/** İnsanın çalıştığı açıklık: başlangıç ve baktığı yön; `ahead` ileri, `side` sağa sola. */
export const ARENA = { from: [1.0, 1.9], to: [4.6, 3.9] };
export function arenaPoint(ahead, side) {
  const dx = ARENA.to[0] - ARENA.from[0], dy = ARENA.to[1] - ARENA.from[1], l = Math.hypot(dx, dy), h = [dx / l, dy / l];
  return [ARENA.from[0] + h[0] * ahead - h[1] * side, ARENA.from[1] + h[1] * ahead + h[0] * side];
}
export const arenaRow = (i, n, ahead = 2.2, gap = 1.0) => arenaPoint(ahead + (i % 2) * .18, (i - (n - 1) / 2) * gap);
