// content/v9/math/factor-factory/tasks.json → game/content-v9.js + masal.json (levels, errorToLevel) + design/levels.json.
// Elle kopya yok: içerik değişince bu betik yeniden çalışır; birim testi eşitliği denetler.
// Kullanım: node games/grade-06/G06-01-01/tools/sync-content.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const game = join(here, '..');
const root = join(game, '..', '..', '..');
const SRC = join(root, 'content', 'v9', 'math', 'factor-factory', 'tasks.json');
const C = JSON.parse(readFileSync(SRC, 'utf8'));
const ID = 'G06-01-01';
const OUTCOME = 'G6-MAT-1'; // curriculum/grade-06/outcomes/MAT.json: MAT.6.1.1.
const LV = (n) => `${ID}-L${String(n).padStart(2, '0')}`;

const tasks = C.tasks.filter((t) => t.phase !== 'meb_slot');
const byId = Object.fromEntries(tasks.map((t) => [t.id, t]));

function codesOf(x, out = new Set()) {
  if (Array.isArray(x)) { for (const v of x) codesOf(v, out); return out; }
  if (x && typeof x === 'object') {
    for (const [k, v] of Object.entries(x)) {
      if (k === 'error' && typeof v === 'string') out.add(v);
      else if (k === 'errors' && v && typeof v === 'object') for (const c of Object.values(v)) out.add(c);
      else if (k === 'traps') for (const tr of v) out.add(tr.error);
      else codesOf(v, out);
    }
  }
  return out;
}

// İçerik seviyesi → oyun seviyeleri. Tam/birleşik: "Öğren" (model..diagnostic) + "Ustalık" (independent, transfer).
const LEVELS = [];
let n = 0;
for (const cl of C.levels) {
  if (cl.kind === 'yuva') continue;
  const ids = cl.taskIds;
  const mk = (part, phase, taskIds, title) => {
    n += 1;
    LEVELS.push({ n, id: LV(n), content: cl.level, part, phase, title, taskIds });
  };
  if (cl.kind === 'tam' || cl.kind === 'birlesik') {
    mk('learn', cl.level === 1 ? 'model' : 'guided', ids.slice(0, 4), `${cl.title} — Öğren`);
    mk('master', 'independent', ids.slice(4), `${cl.title} — Ustalık`);
  } else if (cl.kind === 'vaka') mk('case', 'advanced', ids, cl.title);
  else if (cl.kind === 'onarim') mk('repair', 'partial', ids, cl.title);
  else if (cl.kind === 'sinav') mk('exam', 'exam', ids, cl.title);
}
const learnOf = (contentLevel) => LEVELS.find((l) => l.content === contentLevel && (l.part === 'learn' || l.part === 'repair')).id;
const ERROR_TO_LEVEL = Object.fromEntries(Object.entries(C.errorToLevel).map(([c, lv]) => [c, learnOf(lv)]));

// Her oyun seviyesinin yedek hata kodu: hata kodsuz (model) görevde yanlış eylem için (seviyede en sık kullanılan kod).
for (const L of LEVELS) {
  const freq = {};
  for (const id of L.taskIds) for (const c of codesOf(byId[id].interaction)) freq[c] = (freq[c] || 0) + 1;
  const sorted = Object.keys(freq).sort((a, b) => freq[b] - freq[a] || a.localeCompare(b));
  L.fallback = sorted[0] || Object.entries(C.errorToLevel).filter(([, lv]) => lv <= L.content).sort((a, b) => b[1] - a[1])[0][0];
  L.errorCodes = [...new Set([...sorted, L.fallback])].sort();
}

const out = {
  gameId: ID, source: 'content/v9/math/factor-factory/tasks.json', curriculumSource: C.curriculumSource, curriculumSha256: C.curriculumSha256,
  claims: Object.fromEntries(Object.entries(C.claims).map(([k, v]) => [k, v.text])),
  contentLevels: C.levels.filter((l) => l.kind !== 'yuva').map((l) => ({ level: l.level, title: l.title, kind: l.kind })),
  levels: LEVELS, errorToLevel: ERROR_TO_LEVEL,
  tasks: Object.fromEntries(tasks.map((t) => [t.id, {
    id: t.id, level: t.level, phase: t.phase, components: t.components, context: t.context, numbers: t.numbers, mechanic: t.mechanic,
    factoryCue: t.factoryCue || null, question: t.question, steps: t.steps || [], interaction: t.interaction, solution: t.solution, hints: t.hints,
    feedback: t.feedback, help: t.help,
  }])),
};
writeFileSync(join(game, 'game', 'content-v9.js'),
  `// ÜRETİLDİ — elle düzenleme. Kaynak: ${out.source} (tools/sync-content.mjs). MEB yuvaları oyuna girmez.\n` +
  `(function (root) { root.FF_CONTENT = ${JSON.stringify(out)}; })(typeof window !== 'undefined' ? window : globalThis);\n`);

const mPath = join(game, 'masal.json');
const m = JSON.parse(readFileSync(mPath, 'utf8'));
delete m.scaffold;
m.outcomeIds = [OUTCOME];
m.curriculumStatus = 'partially_verified';
m.curriculumNote = 'MAT.6.1.1 (çarpan yönü, bileşen a–f) resmî TYMM PDF s. 67–69, sha256 75f52f93… ile doğrulandı (2026-12-19). Görevler özgündür; öğretmen incelemesi ve öğrenci denemesi yapılmadı. Matematik kazanım defteri yok (reports/requests/2026-12-19-claude-math-outcome-ledger.md).';
m.levels = LEVELS.map((l) => ({ levelId: l.id, title: l.title, phase: l.phase, outcomeIds: [OUTCOME], errorCodes: l.errorCodes }));
m.errorToLevel = ERROR_TO_LEVEL;
m.rulesDeps = ['content-v9.js'];
writeFileSync(mPath, `${JSON.stringify(m, null, 2)}\n`);

const beats = LEVELS.map((l) => ({ id: l.id, kind: l.part === 'learn' ? 'teach' : l.part === 'exam' ? 'exam' : 'apply', intendedDifficulty: Math.min(5, 1 + Math.floor(l.content / 4)),
  rules: ['K1'], newConcepts: l.part === 'learn' ? [C.levels.find((c) => c.level === l.content).title] : [], goal: l.title, minutes: l.taskIds.length * 2 }));
writeFileSync(join(game, 'design', 'levels.json'), `${JSON.stringify({ version: 1, beats }, null, 2)}\n`);
console.log(`sync: ${tasks.length} görev → ${LEVELS.length} oyun seviyesi; hata kodu ${Object.keys(ERROR_TO_LEVEL).length}`);
