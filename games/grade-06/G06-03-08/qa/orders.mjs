// Her görevin her biçiminde bütün sıraları / seçimleri / paylaşımları dener; hangisi kabul, hangisi neden ret.
import { readFileSync } from 'node:fs';
const win = {};
for (const f of ['tasks.js', 'rules.js']) new Function('window', readFileSync(new URL(`../hivebound/public/${f}`, import.meta.url), 'utf8'))(win);
const R = win.GAME_RULES;
const all = (ids, pick) => (pick.length ? [pick] : []).concat(ids.filter((i) => !pick.includes(i)).flatMap((i) => all(ids, [...pick, i])));
const subsets = (ids) => ids.reduce((s, i) => s.concat(s.map((x) => [...x, i])), [[]]).filter((x) => x.length);
let mismatch = 0;
for (const key of R.LEVELS.flatMap((l) => l.tasks)) {
  R.task(key).variants.forEach((v, n) => {
    v.steps.filter((s) => s.t === 'build' && s.mode !== 'route' && s.mode !== 'stop').forEach((s) => {
      const ids = v.sites.map((x) => x.id);
      const plans = s.mode === 'who'
        ? ids.reduce((list, id) => list.flatMap((a) => s.helpers.map((h) => ({ ...a, [id]: h.id }))), [{}])
        : s.mode === 'set' ? subsets(ids) : all(ids, []);
      const ok = [];
      const refused = new Map();
      for (const p of plans) {
        const why = s.mode === 'who' ? R.violation(v, s, [], p) : R.violation(v, s, p, {});
        const ran = s.mode === 'who' ? R.run(v, s, [], p) : R.run(v, s, p, {});
        if (ran.some((e) => !e.ok) !== !!why) mismatch++;
        const label = s.mode === 'who' ? ids.map((i) => p[i]).join(',') : p.join('>');
        if (!why) ok.push(label);
        else refused.set(why, [...(refused.get(why) || []), label]);
      }
      console.log(`\n${key} v${n + 1} (${s.mode}) kabul ${ok.length}/${plans.length}: ${ok.slice(0, 12).join(' | ')}${ok.length > 12 ? ' …' : ''}`);
      for (const [why, list] of refused) console.log(`  ret ${list.length} [${list.slice(0, 2).join(' | ')}] ${why}`);
    });
  });
}
console.log(`\nçalıştırma ile yargı uyuşmazlığı: ${mismatch}`);
