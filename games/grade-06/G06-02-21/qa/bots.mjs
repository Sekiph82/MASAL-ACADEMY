// Tahmin botları: kuralı bilmeden oynayan üç oyuncu kaç işi ilk şalterde doğru yapar? node games/grade-06/G06-02-21/qa/bots.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const win = {};
new Function('window', readFileSync(join(import.meta.dirname, '../game/rules.js'), 'utf8'))(win);
const R = win.GAME_RULES;
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
// acted: son düzeltmeden beri bir seçim yapıldı mı. T3'te üç tezgâh dolunca, öteki işlerde tek seçimden sonra şalter iner.
const choices = (ids) => ids.filter((x) => x !== 'switch' && !x.startsWith('take-') && !x.startsWith('guess-'));
const hurried = (choose) => (S, ids, rnd, acted, last) => {
  if (S.step === 'result') return ids[0];
  if (ids.includes('switch') && (acted || ['fair', 'order'].includes(R.task(S).kind))) return 'switch';
  // Tahmin puanı etkilemez: rastgele geçilir.
  if (acted && !ids.includes('switch') && ids.some((x) => x.startsWith('guess-'))) return pick(rnd, ids.filter((x) => x.startsWith('guess-')));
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
  const clean = Array(8).fill(0); let five = 0, seven = 0, finished = 0;
  for (let seed = 1; seed <= N; seed++) {
    const rnd = rng(seed * 7919), S = R.init(seed); let acted = false, last = null;
    for (let i = 0; i < 3000 && !S.done; i++) {
      const ids = R.actions(S).map((a) => a.id).filter((x) => x !== 'listen' && x !== 'hint');
      const id = bot(S, ids, rnd, acted, last);
      last = id;
      R.apply(S, { id });
      acted = S.step === 'build' && (R.task(S).kind === 'end' ? /^(pos|guess)-/.test(id) : /^(len|spool|put|pos|guess)-/.test(id));
    }
    S.records.forEach((r, i) => { if (r.clean) clean[i]++; });
    const c = S.records.filter((r) => r.clean).length;
    if (S.done) finished++; if (c >= 6) five++; if (c === 8) seven++;
  }
  console.log(`${name.padEnd(12)} iş başına temiz: ${clean.map((c, i) => `T${i + 1} ${(100 * c / N).toFixed(0)}%`).join('  ')} | 6+ temiz ${(100 * five / N).toFixed(1)}% | 8/8 ${(100 * seven / N).toFixed(2)}% | biten ${finished}/${N}`);
}

// Alışkanlık botları: hep aynı yeri ya da aynı tür makarayı seçen oyuncu bir işi kaç tohumda ilk seferde tutturur?
const winsWith = (taskId, pickAction) => {
  let win = 0, n = 0;
  for (let seed = 1; seed <= N; seed++) {
    const S = R.init(seed);
    while (R.task(S).id !== taskId) R.apply(S, { id: [...R.goodActions(S)][0] });
    const q = R.task(S), ids = pickAction(q);
    if (!ids) continue;
    for (const id of ids) R.apply(S, { id });
    n++; if (R.judge(S).ok) win++;
  }
  return `${(100 * win / n).toFixed(0)}% (${n} tohum)`;
};
for (let hole = 0; hole <= 8; hole++) console.log(`1. iş, hep ${hole}. delik: ${winsWith('T1', (q) => (R.holes(q).includes(hole) ? [`len-${hole}`] : null))}`);
for (const th of ['ckalin', 'kalin', 'ince', 'cok']) console.log(`5. iş, hep nikel ${th}: ${winsWith('T5', (q) => [`spool-${q.rack.indexOf('nikel.' + th)}`])}`);
console.log(`7. iş, ucu yok sayıp sürgü = örnek boy: ${winsWith('T7', (q) => [`pos-${q.ref}`])}`);
console.log(`8. iş, rafın sırasıyla takma: ${winsWith('T8', (q) => ['put-0', 'put-1', 'put-2'])}`);
