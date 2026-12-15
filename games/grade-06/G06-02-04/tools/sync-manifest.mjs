// masal.json seviyelerini content-v9.js + task-spec.js + rules.js'ten üretir (elle eşleme hatası olmasın).
// Çalıştır: node games/grade-06/G06-02-04/tools/sync-manifest.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
const here = dirname(fileURLToPath(import.meta.url)); const game = join(here, '..', 'game');
globalThis.self = globalThis;
for (const f of ['content-v9.js', 'task-spec.js', 'rules.js']) vm.runInThisContext(readFileSync(join(game, f), 'utf8'), { filename: f });
const R = globalThis.GAME_RULES; const SPEC = globalThis.KA_SPEC_PARTS[0];
const mpath = join(here, '..', 'masal.json'); const m = JSON.parse(readFileSync(mpath, 'utf8'));
const outcomes = (n) => (n <= 3 ? [] : n <= 17 ? ['G6-FEN-5'] : n <= 23 ? ['G6-FEN-6'] : ['G6-FEN-5', 'G6-FEN-6']);
const codeOfLevel = Object.fromEntries(Object.entries(R.CODE_LEVEL).map(([c, n]) => [n, c]));
const codesFor = (ids, exam) => {
  const s = new Set();
  for (const id of ids) {
    const sp = SPEC[id];
    if (exam) for (const n of R.CONTENT[id].reviewLevels || []) { if (codeOfLevel[n]) s.add(codeOfLevel[n]); }
    else for (const st of sp.steps) { if (st.err) s.add(st.err); for (const c of Object.values(st.errs || {})) s.add(c); }
  }
  return [...s].sort();
};
m.levels = R.LEVELS.map((l) => ({ levelId: l.id, title: l.title, phase: l.phase === 'exam' ? 'exam' : 'guided', outcomeIds: outcomes(l.n), errorCodes: codesFor(l.taskIds, l.phase === 'exam') }));
// Tekrar ölçüm ayrı seviye değildir: olayları L31 (beceri temelli final) kimliğiyle gider.
m.errorToLevel = R.ERROR_TO_LEVEL;
writeFileSync(mpath, `${JSON.stringify(m, null, 2)}\n`);
console.log('levels', m.levels.length, 'codes', Object.keys(m.errorToLevel).length);
