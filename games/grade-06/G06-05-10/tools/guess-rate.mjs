// Defter sayfalarının tahminle geçilme oranı: her sayfa, gerçek arazi ölçüsüyle ve oyunun kendi denetimiyle oynanır.
// Kullanım: node games/grade-06/G06-05-10/tools/guess-rate.mjs [deneme sayısı]
import { readFileSync } from 'node:fs';
const win = {}; for (const f of ['land.js', 'jobs.js', 'rules.js']) new Function('window', readFileSync(new URL(`../game/${f}`, import.meta.url), 'utf8'))(win);
const R = win.GAME_RULES, L = win.GAME_LAND, N = Number(process.argv[2] || 12000);
let seed = 1; const rand = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rand() * a.length)];
const of = (w) => (p) => { const x = L.measure(w, ...L.at(w, p)); return { m: Math.max(0, Math.round(x.h * 2) * 10), s: L.slopeWord(x.slope) }; };
console.log('sayfa  rastgele  hep-en-küçük  hep-ortanca  hep-en-büyük  üç-ayrı-ölçü');
for (const t of R.JOBS.filter((j) => j.job === 'defter')) {
  const win = [0, 0, 0, 0]; let distinct = 0, total = 0;
  for (let n = 0; n < N; n++) {
    const c = t.claims[pick(t.tok)], wrong = c === t.claims[t.on[0]], evi = Math.floor(rand() * 3), evr = Math.floor(rand() * 3);
    const set = R.evidence(c, of(t.w), evi, evr), key = set.map((o) => o.map((x) => x.m).join('/'));
    if (new Set(key).size === 3) distinct++; total++;
    const order = [0, 1, 2].sort((a, b) => set[a].reduce((s, x) => s + x.m, 0) - set[b].reduce((s, x) => s + x.m, 0));
    [pick([0, 1, 2]), order[0], order[1], order[2]].forEach((k, i) => { if (wrong && k === evi) win[i]++; });
  }
  console.log(t.id.padEnd(6), win.map((v) => (v / N).toFixed(3).padStart(8)).join('     '), (distinct / total).toFixed(2).padStart(10));
}
