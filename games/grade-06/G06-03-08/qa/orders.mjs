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
    console.log(`\n== ${key} v${n + 1}: ${v.text}`);
    for (const s of v.steps) {
      const ids = R.sitesOf(v, s).map((x) => x.id);
      const name = (id) => R.sitesOf(v, s).find((x) => x.id === id)?.name ?? id;
      if (s.mode === 'moments') s.moments.forEach((m) => console.log(`  an “${m.say}” doğru ${m.ok.map(name)}; ret: ${Object.entries(m.why).map(([k, w]) => `${name(k)} → ${w}`).join(' / ')}`));
      else if (s.mode === 'look') console.log(`  bak: doğru ${name(s.right)}; ${s.sites.filter((x) => x.why).map((x) => `${x.name} → ${x.why}`).join(' / ')}`);
      else if (s.mode === 'duel') s.plans.forEach((p, i) => console.log(`  plan ${p.name}: ${i === s.right ? 'DOĞRU' : p.why}`));
      else if (s.mode === 'tell') s.lines.forEach((l) => console.log(`  söz “${l.sa} [${l.want}] ${l.sb}”`));
      else if (s.mode === 'predict') console.log(`  tahmin: ${name(R.breaksAt(v, s))} adımında bozulur`);
      else if (s.mode !== 'route' && s.mode !== 'stop') {
        const assigns = s.mode === 'who' || s.mode === 'swap';
        const plans = assigns
          ? ids.reduce((list, id) => list.flatMap((a) => s.helpers.map((h) => ({ ...a, [id]: h.id }))), [{}])
          : ['seq', 'front', 'cut'].includes(s.mode) ? all(ids, []) : subsets(ids);
        const ok = [];
        const refused = new Map();
        for (const p of plans) {
          const why = assigns ? R.violation(v, s, [], p) : R.violation(v, s, R.listOf(v, s, p), {});
          const ran = assigns ? R.run(v, s, [], p) : R.run(v, s, p, {});
          if (ran.some((e) => !e.ok) !== !!why) mismatch++;
          const label = assigns ? ids.map((i) => p[i]).join(',') : p.join('>');
          if (!why) ok.push(label);
          else refused.set(why, [...(refused.get(why) || []), label]);
        }
        console.log(`  ${s.mode} kabul ${ok.length}/${plans.length}: ${ok.slice(0, 8).join(' | ')}${ok.length > 8 ? ' …' : ''}`);
        for (const [why, list] of refused) console.log(`    ret ${list.length} [${list.slice(0, 2).join(' | ')}] ${why}`);
      }
    }
  });
}
console.log(`\nçalıştırma ile yargı uyuşmazlığı: ${mismatch}`);
