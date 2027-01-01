// Sincabın dal yolu: yaşlı meşeden üç ağaca giden dallar. Her yolda bir gerçek boşluk vardır; kaçırılan sıçrayış düşürür.
// Çarpışma (world.js), görüntü (build.js), harita ve görev yerleri aynı veriyi kullanır. Özgün geometri, saf veri.
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Köşe noktalarından yumuşak, hafif kıvrımlı bir dal çizgisi (0,06 m aralıkla). */
export function line(points, r0, r1, wave = .03) {
  const P = [], R = [];
  for (let k = 0; k + 1 < points.length; k++) {
    const a = points[k], b = points[k + 1], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .06));
    for (let i = k ? 1 : 0; i <= n; i++) {
      const p = lerp(a, b, i / n), s = Math.sin(i / n * Math.PI), q = (k + i / n) / (points.length - 1);
      P.push([p[0], p[1], p[2] + wave * s * (k % 2 ? -1 : 1)]); R.push(r0 + (r1 - r0) * q);
    }
  }
  return { p: P, r: R };
}

/** Gidilen ağaçlar: gövde yeri (yerde), ipuçlarındaki adı. */
export const TREES = {
  oak: { at: [-10.2, 2.6], r: .24, place: 'behind the old oak' },
  river: { at: [8.6, -7.9], r: .24, place: 'by the river' },
  tent: { at: [4.6, 11.4], r: .24, place: 'in front of the tent' },
};
const END = .34;   // dal ucunun gövde ekseninden uzaklığı
const toward = (from, key, z) => { const [x, y] = TREES[key].at, l = Math.hypot(from[0] - x, from[1] - y); return [x + (from[0] - x) / l * END * .5, y + (from[1] - y) / l * END * .5, z]; };

/** Her yol: `near` yaşlı meşeden boşluğa, `far` boşluktan ağaca. */
export const PATHS = {
  oak: {
    near: [[-.16, .02, 6.47], [-1.8, .02, 6.54], [-3.4, .8, 6.56], [-4.55, 1.25, 6.54]],
    far: [[-5.45, 1.48, 6.50], [-7.2, 1.9, 6.50], [-8.7, 2.25, 6.53]],
  },
  river: {
    near: [[.06, -.16, 6.47], [1.35, -1.25, 6.52], [2.9, -2.45, 6.58], [4.20, -3.45, 6.62]],
    far: [[4.94, -4.04, 6.48], [6.3, -5.35, 6.50], [7.45, -6.6, 6.52]],
  },
  tent: {
    near: [[1.55, .08, 6.48], [1.85, 1.2, 6.52], [2.45, 3.1, 6.58], [2.80, 4.35, 6.62]],
    far: [[3.08, 5.34, 6.48], [3.55, 7.3, 6.50], [4.2, 9.9, 6.52]],
  },
};
for (const [key, p] of Object.entries(PATHS)) p.far.push(toward(p.far[p.far.length - 1], key, 6.55));

const flat = (l) => ({ p: l.p.flat(), r: l.r });
/** Bütün odun parçaları: dallar ve gövdeler. `ends`: 1 başı, 2 sonu açık uç (üstünde yürüyerek geçilmez). */
export function wood() {
  const out = [];
  for (const [key, path] of Object.entries(PATHS)) {
    out.push({ ...flat(line(path.near, .085, .058)), first: 0, last: 1, key, part: 'near' });
    out.push({ ...flat(line(path.far, .060, .095)), first: 2, last: 0, key, part: 'far' });
  }
  for (const [key, t] of Object.entries(TREES)) {
    const [x, y] = t.at;
    out.push({ ...flat(line([[x + .10, y - .06, -.25], [x, y, 2.6], [x - .05, y + .03, 5.0], [x, y, 6.6], [x + .04, y, 9.4]], t.r * 1.35, t.r * .72, .0)), first: 0, last: 0, key, part: 'trunk' });
  }
  return out;
}

/** Yolun ortasındaki noktalar (harita ve yürüyüş sırası): meşeden ağaca. */
export const route = (key) => [...PATHS[key].near, ...PATHS[key].far];
/** Dalın ağaç ucundan `back` metre geri: eşyanın konacağı yer (ayak noktası). */
export function onPath(key, back) {
  const l = line(PATHS[key].far, .060, .095);
  let s = 0;
  for (let i = l.p.length - 1; i > 0; i--) {
    const d = Math.hypot(...l.p[i].map((v, k) => v - l.p[i - 1][k]));
    if (s + d >= back) { const p = lerp(l.p[i], l.p[i - 1], (back - s) / d); return [p[0], p[1], p[2] + l.r[i] - .004]; }
    s += d;
  }
  return [...l.p[0]];
}
/** Ağaca varışta yuvanın / kovuğun / kuş evinin yeri ve dala bakan yönü. */
export function mouth(key) {
  const far = PATHS[key].far, a = far[far.length - 2], [x, y] = TREES[key].at, l = Math.hypot(a[0] - x, a[1] - y), dir = [(a[0] - x) / l, (a[1] - y) / l];
  return { dir, at: [x + dir[0] * (TREES[key].r + .02), y + dir[1] * (TREES[key].r + .02), 6.62] };
}
