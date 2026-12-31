// Ormandaki yerler: harita, yol göstergesi ve görev nesneleri aynı verileri kullanır (biri kayarsa hepsi kayar).
// Saf işlevler (DOM ve ekran yok); tests/unit/games/G06-04-16.test.ts doğrudan yükler.
import { limbAxis, limbR, landAxis } from './forest/world.js';

export const SITES = { litter: [4.6, -2.9], fire: [-3.2, 2.1], stumps: [6.6, 2.7], tap: [-3.6, -2.4] };
export const CAMP_S = [.2, .95, 1.75, 2.55];            // devrik kütükteki dört eşya yeri
export const BRANCH_S = [1.45, 2.55];                   // uzun daldaki iki eşya yeri
export const TREE_S = [1.15, 1.85, 2.55, 3.25];            // ilk görevde yaşlı meşenin dalındaki dört yer
export const LIMB_S = [1.0, 1.55, 2.1, 2.65, 3.2, 3.75]; // sonraki görevlerde dal üstündeki yerler
/** Dalın üstünde duran bir nesnenin ayak noktası. */
export const onLimb = (s) => { const [x, y, z] = limbAxis(s); return [x, y, z + limbR(s) - .004]; };
/** Toplanacak çöplerin yerleri: ipucundaki yer sözleriyle bulunur. Kutunun (jar) yeri devrik kütüğün üstü. */
export const LITTER_AT = { bottle: [3.0, -3.9], can: [-1.05, .5], tent: [-2.7, 2.5] };
export const BIN_VIEW = { from: [.9, 1.3], to: [3.6, 1.9] };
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
  const branch = limbAxis(LABEL_S.branch), log = logPoint(m, LABEL_S.log);
  return [
    { id: 'nest', name: 'nest', at: [0, 0] },
    { id: 'branch', name: 'long branch', at: [branch[0], branch[1]] },
    { id: 'log', name: 'fallen log', at: [log[0], log[1]] },
    { id: 'river', name: 'river', at: [6.4, riverY(6.4)] },
  ];
}

export const MAP = { x0: -6, x1: 12, y0: -7.2, y1: 7.2 };
export function toMap([x, y], w, h) { return [(x - MAP.x0) / (MAP.x1 - MAP.x0) * w, (MAP.y1 - y) / (MAP.y1 - MAP.y0) * h]; }
export function fromMap([px, py], w, h) { return [MAP.x0 + px / w * (MAP.x1 - MAP.x0), MAP.y1 - py / h * (MAP.y1 - MAP.y0)]; }

/** Görevdeki arama alanı: seçeneklerin hepsini kapsar, hangi varyant olduğundan bağımsızdır. */
export function taskArea(m, li) {
  if (li === 0) return { at: mean(TREE_S.map((s) => limbAxis(s))), r: 2 };
  if (li === 1) return { at: mean([...BRANCH_S.map((s) => limbAxis(s)), ...GROUND_SPOTS]), r: 2.4 };
  if (li === 2) return { at: mean(Object.values(SITES)), r: 7 };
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
  const [x, y] = SITES[target];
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
export const NAMED_SITES = { ...SITES, river: [2.2, riverY(2.2)], oak: [.9, .1] };
/** İnsanın çalıştığı açıklık: başlangıç ve baktığı yön; `ahead` ileri, `side` sağa sola. */
export const ARENA = { from: [1.0, 1.9], to: [4.6, 3.9] };
export function arenaPoint(ahead, side) {
  const dx = ARENA.to[0] - ARENA.from[0], dy = ARENA.to[1] - ARENA.from[1], l = Math.hypot(dx, dy), h = [dx / l, dy / l];
  return [ARENA.from[0] + h[0] * ahead - h[1] * side, ARENA.from[1] + h[1] * ahead + h[0] * side];
}
export const arenaRow = (i, n, ahead = 2.2, gap = 1.0) => arenaPoint(ahead + (i % 2) * .18, (i - (n - 1) / 2) * gap);
