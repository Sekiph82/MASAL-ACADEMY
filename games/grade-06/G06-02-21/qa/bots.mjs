// Tahmin botları: kuralı bilmeden oynayan üç oyuncu kaç işi ilk şalterde doğru yapar? node games/grade-06/G06-02-21/qa/bots.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const win = {};
new Function('window', readFileSync(join(import.meta.dirname, '../game/rules.js'), 'utf8'))(win);
const R = win.GAME_RULES;
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
// acted: son düzeltmeden beri bir seçim yapıldı mı. T3'te üç tezgâh dolunca, öteki işlerde tek seçimden sonra şalter iner.
const choices = (ids) => ids.filter((x) => x !== 'switch' && !x.startsWith('take-'));
const hurried = (choose) => (S, ids, rnd, acted, last) => {
  if (S.step === 'result') return ids[0];
  if (ids.includes('switch') && (acted || R.task(S).kind === 'fair')) return 'switch';
  // Gün batımı/doğumu işinde iki seçim var: uç ve başlangıç yeri.
  if (R.task(S).kind === 'end') { const e = ids.filter((x) => x.startsWith('end-')), p = ids.filter((x) => x.startsWith('pos-')); return choose(S, last?.startsWith('end-') ? p : e, rnd); }
  return choose(S, choices(ids), rnd);
};
const BOTS = {
  // rastgele: her yasal düğmeye eşit olasılıkla basar
  rastgele: (S, ids, rnd) => pick(rnd, ids),
  // tek-dokunuş: bir seçim yapar yapmaz şalteri indirir
  tekDokunus: hurried((S, c, rnd) => pick(rnd, c)),
  // hep-ilk: önce soldaki ilk seçeneği, yanlışsa sıradakini dener
  hepIlk: hurried((S, c) => c[(c[0].startsWith('end-') ? Math.floor(S.tries / 3) : S.tries) % c.length]),
};
const N = 2000;
for (const [name, bot] of Object.entries(BOTS)) {
  const clean = Array(7).fill(0); let five = 0, seven = 0, finished = 0;
  for (let seed = 1; seed <= N; seed++) {
    const rnd = rng(seed * 7919), S = R.init(seed); let acted = false, last = null;
    for (let i = 0; i < 3000 && !S.done; i++) {
      const ids = R.actions(S).map((a) => a.id).filter((x) => x !== 'listen' && x !== 'hint');
      const id = bot(S, ids, rnd, acted, last);
      last = id;
      R.apply(S, { id });
      acted = S.step === 'build' && (R.task(S).kind === 'end' ? id.startsWith('pos-') : /^(len|spool|put|pos)-/.test(id));
    }
    S.records.forEach((r, i) => { if (r.clean) clean[i]++; });
    const c = S.records.filter((r) => r.clean).length;
    if (S.done) finished++; if (c >= 5) five++; if (c === 7) seven++;
  }
  console.log(`${name.padEnd(12)} iş başına temiz: ${clean.map((c, i) => `T${i + 1} ${(100 * c / N).toFixed(0)}%`).join('  ')} | 5+ yıldız ${(100 * five / N).toFixed(1)}% | 7/7 ${(100 * seven / N).toFixed(2)}% | biten ${finished}/${N}`);
}
