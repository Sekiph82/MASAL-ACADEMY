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
// Sınavda sıradaki boş sütun.
const column = (S) => ['m', 't', 'len'].find((k) => S.cfg.pick[k] === null);
const hurried = (choose) => (S, ids, rnd, acted, last) => {
  if (S.step === 'result' || S.step === 'rest') return ids[0];
  if (ids.includes('switch') && (acted || ['fair', 'order'].includes(R.task(S).kind))) return 'switch';
  // Tahmin puanı etkilemez: rastgele geçilir.
  if (acted && !ids.includes('switch') && ids.some((x) => x.startsWith('guess-'))) return pick(rnd, ids.filter((x) => x.startsWith('guess-')));
  // Gün batımı/doğumu işinde iki seçim var: uç ve başlangıç yeri.
  if (R.task(S).kind === 'exam') { const k = column(S); return k ? choose(S, ids.filter((x) => x.startsWith(`pick-${k}-`)), rnd) : 'switch'; }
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
  const clean = Array(8).fill(0), dark = Array(5).fill(0); let mastery = 0, later = 0, seven = 0, finished = 0;
  for (let seed = 1; seed <= N; seed++) {
    const rnd = rng(seed * 7919), S = R.init(seed); let acted = false, last = null;
    for (let i = 0; i < 12000 && !S.done; i++) {
      const ids = R.actions(S).map((a) => a.id).filter((x) => x !== 'listen' && x !== 'hint');
      const id = bot(S, ids, rnd, acted, last);
      last = id;
      R.apply(S, { id });
      acted = S.step === 'build' && (R.task(S).kind === 'end' ? /^(pos|guess)-/.test(id) : /^(len|spool|put|pos|pick|spot|guess|try|ans|seg|part|post|coil)-/.test(id));
    }
    const main = S.records.filter((r) => r.id[0] === 'T').slice(0, 8);
    main.forEach((r, i) => { if (r.clean) clean[i]++; });
    S.records.filter((r) => r.id[0] === 'K').forEach((r, i) => { if (r.clean) dark[i]++; });
    if (S.done) finished++; if (main.length === 8 && main.every((r) => r.clean)) seven++;
    const first = S.records.filter((r) => r.id[0] === 'E' && r.round === 0);
    if (first.length === 3 && first.every((r) => r.clean)) mastery++; else if (S.mastery) later++;
  }
  console.log(`${name.padEnd(12)} iş başına temiz: ${clean.map((c, i) => `T${i + 1} ${(100 * c / N).toFixed(0)}%`).join('  ')} | 8/8 ${(100 * seven / N).toFixed(2)}% | ustalık ilk sınavda ${(100 * mastery / N).toFixed(2)}%, tekrarla ${(100 * later / N).toFixed(2)}% | biten ${finished}/${N} | hatırlatma temiz: ${dark.map((c, i) => `K${i + 1} ${(100 * c / N).toFixed(0)}%`).join(' ')}`);
}

// Alışkanlık botları: hep aynı yeri ya da aynı tür makarayı seçen oyuncu bir işi kaç tohumda ilk seferde tutturur?
const winsWith = (taskId, pickAction) => {
  let win = 0, n = 0;
  for (let seed = 1; seed <= N; seed++) {
    const S = R.init(seed);
    while (R.task(S).id !== taskId || S.step === 'rest') R.apply(S, { id: [...R.goodActions(S)][0] });
    const q = R.task(S), ids = pickAction(q);
    if (!ids) continue;
    for (const id of ids) R.apply(S, { id });
    n++; if (R.judge(S).ok) win++;
  }
  return `${(100 * win / n).toFixed(0)}% (${n} tohum)`;
};
for (let hole = 0; hole <= 8; hole++) console.log(`1. iş, hep ${hole}. delik: ${winsWith('T1', (q) => (R.holes(q).includes(hole) ? [`len-${hole}`] : null))}`);
for (const th of ['ckalin', 'kalin', 'ince', 'cok']) console.log(`5. iş, hep nikel ${th}: ${winsWith('T5', (q) => [`spool-${q.rack.indexOf('nikel.' + th)}`])}`);
{
  let both = 0;
  for (let seed = 1; seed <= N; seed++) {
    const S = R.init(seed);
    while (R.task(S).id !== 'T7' || S.step === 'rest') R.apply(S, { id: [...R.goodActions(S)][0] });
    const q = R.task(S), first = R.judge({ ...S, cfg: { ...S.cfg, pos: q.ref } }).ok;
    while (!S.cfg.second) R.apply(S, { id: [...R.goodActions(S)][0] });
    if (first && R.judge({ ...S, cfg: { ...S.cfg, pos: q.ref2 } }).ok) both++;
  }
  console.log(`7. iş, ucu yok sayıp sürgü = örnek sayısı (iki sahne de): ${(100 * both / N).toFixed(0)}%`);
  let coin = 0; const rnd = rng(5);
  for (let seed = 1; seed <= N; seed++) if (rnd() < 0.5 && rnd() < 0.5) coin++;
  console.log(`7. iş, sayıyı tutturup ucu yazı tura atan (her sahnede iki ayna delikten biri): ${(100 * coin / N).toFixed(0)}%`);
}
console.log(`8. iş, rafın sırasıyla takma: ${winsWith('T8', (q) => ['put-0', 'put-1', 'put-2'])}`);

// Sınav alışkanlıkları: üç özellikten bir ya da ikisini bilen, ötekileri rastgele seçen oyuncu ilk sınavda ustalık alır mı?
for (const [label, known] of [['hiçbirini', []], ['yalnız boyu', ['len']], ['yalnız kalınlığı', ['t']], ['yalnız cinsi', ['m']], ['boy+kalınlık', ['len', 't']], ['boy+cins', ['len', 'm']], ['kalınlık+cins', ['t', 'm']]]) {
  let pass = 0; const M = 20000;
  for (let seed = 1; seed <= M; seed++) {
    const rnd = rng(seed * 104729);
    pass += R.examTasks(seed, 0).every((q) => ['m', 't', 'len'].every((k) => q.fixed?.prop === k || (known.includes(k) ? true : q.order[k][Math.floor(rnd() * 3)] === R.BEST[q.goal][k]))) ? 1 : 0;
  }
  console.log(`sınav, ${label} bilen: ${(100 * pass / M).toFixed(1)}%`);
}

// "Hep en uzun" ve "hep en kalın" alışkanlığı: her işte seçilebilen en uzun ya da en kalın tel. İlk seferde tutma oranı.
{
  const AREA = R.AREA, M = 600, jobs = ['T1', 'T2', 'T4', 'T5', 'T6', 'T7', 'T8', 'E1', 'E3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3', 'M1', 'M2', 'M3'];
  const spool = (id) => R.spool(id);
  const top = (list, score) => list.map((x, i) => [score(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1];
  const habit = (by, S) => {
    const q = R.task(S), size = (w) => (by === 'len' ? w.len ?? 0 : AREA[w.t]);
    if (q.kind === 'len') return [`len-${R.holes(q)[top(R.holes(q), (n) => R.holeLen(q, n))]}`];
    if (q.kind === 'spool') return [`spool-${top(q.rack, (id) => (by === 'len' ? 0 : AREA[spool(id).t]))}`];
    if (q.kind === 'order') { const o = q.rack.slice().sort((a, b) => size({ ...q.items[b], t: spool(q.items[b].wire).t }) - size({ ...q.items[a], t: spool(q.items[a].wire).t })); return o.map((i) => `put-${q.rack.indexOf(i)}`); }
    if (q.kind === 'exam') return ['m', 't', 'len'].filter((k) => q.fixed?.prop !== k).map((k) => `pick-${k}-${k === 'm' ? 0 : top(q.order[k], (v) => (k === 't' ? AREA[v] : v))}`);
    if (q.kind === 'end') return ['end-a', 'pos-' + R.startPegs(q)[0]];
    if (q.kind === 'rheo') return ['pos-8'];
    if (q.kind === 'hid') return [`try-${top(q.rack, size)}`, `ans-${q.hide === 'm' ? 0 : top(q.answers, (v) => (q.hide === 't' ? AREA[v] : v))}`];
    if (q.kind === 'seg') return [`seg-${top(q.segs, size)}`, `part-${top(q.rack, size)}`];
    return ['post-a', 'post-b', `coil-${top(q.coils, (id) => AREA[spool(id).t])}`];
  };
  for (const [label, by] of [['hep en uzun', 'len'], ['hep en kalın', 't']]) {
    const out = [];
    for (const id of jobs) {
      let win = 0;
      for (let seed = 1; seed <= M; seed++) {
        const S = R.init(seed);
        while (R.task(S).id !== id || S.step === 'rest') R.apply(S, { id: [...R.goodActions(S)][0] });
        for (const a of habit(by, S)) R.apply(S, { id: a });
        if (R.judge(S).ok) win++;
      }
      out.push(`${id} ${(100 * win / M).toFixed(0)}%`);
    }
    console.log(`${label}: ${out.join('  ')}`);
  }
}
