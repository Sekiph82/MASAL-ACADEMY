// content/v9/math/city-architect/tasks.json → game/content-v9.js + masal.json (levels, errorToLevel) + design/levels.json.
// Elle kopya yok: içerik değişince bu betik yeniden çalışır; birim testi eşitliği denetler (G06-01-01 sync-content.mjs kalıbı).
// Kullanım: node games/grade-06/G06-01-17/tools/sync-content.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const game = join(here, '..');
const root = join(game, '..', '..', '..');
const SRC = join(root, 'content', 'v9', 'math', 'city-architect', 'tasks.json');
const C = JSON.parse(readFileSync(SRC, 'utf8'));
const ID = 'G06-01-17';
// curriculum/grade-06/outcomes/MAT.json: MAT.6.4.1 = G6-MAT-16, 6.4.2 = G6-MAT-17, 6.4.3 = G6-MAT-18.
const OUT = { 'MAT.6.4.1': 'G6-MAT-16', 'MAT.6.4.2': 'G6-MAT-17', 'MAT.6.4.3': 'G6-MAT-18' };
const LV = (n) => `${ID}-L${String(n).padStart(2, '0')}`;

const tasks = C.tasks.filter((t) => t.phase !== 'meb_slot');
const byId = Object.fromEntries(tasks.map((t) => [t.id, t]));
// Motorun kendisinin ürettiği hata kodları (kaydırma kızağında eğik kenar boyunca kesmek).
const ENGINE_CODES = { kaydir: ['E_SLANT_SIDE'], islem: ['E_SETUP'] };
// Hatadan sonra üretilen yeni ölçüm/onarım görevlerinin (rules.js genTask) kullanabildiği kodlar: seviye manifestine eklenir.
const GEN_CODES = { rect: ['E_ADD_SIDES', 'E_PERIMETER', 'E_SETUP'], inverse: ['E_INVERSE', 'E_SETUP'], L: ['E_BAD_CUT', 'E_BOUNDING_BOX', 'E_PIECE_ONLY', 'E_OVERLAP', 'E_SETUP'],
  pool: ['E_HOLE_IGNORED', 'E_HOLE_ADDED', 'E_SETUP'], tri: ['E_NO_HALF', 'E_SLANT_SIDE', 'E_ADD_SIDES', 'E_SETUP'], para: ['E_SLANT_SIDE', 'E_PERIMETER', 'E_SETUP'] };
function genKind(ids) { // rules.js templateOf ile aynı seçim
  for (const id of ids) {
    const c = byId[id]; const fl = c.interaction.type === 'adimli' ? c.interaction.steps : [c.interaction]; const p = c.plots && Object.values(c.plots)[0];
    if (fl.some((x) => x.act === 'resize') && p && p.shape === 'rect') return 'inverse';
    if (p && GEN_CODES[p.shape]) return p.shape;
  }
  return null;
}

function codesOf(x, out = new Set()) {
  if (Array.isArray(x)) { for (const v of x) codesOf(v, out); return out; }
  if (x && typeof x === 'object') {
    if (x.drag) out.add('E_SLANT_SIDE');
    if (ENGINE_CODES[x.type]) for (const c of ENGINE_CODES[x.type]) out.add(c);
    for (const [k, v] of Object.entries(x)) {
      if (k === 'error' && typeof v === 'string') out.add(v);
      else if (k === 'errors') for (const c of Object.values(v)) out.add(c);
      else if (k === 'traps') for (const tr of v) out.add(tr.error);
      else codesOf(v, out);
    }
    if (x.type === 'tasarla' || x.type === 'bol') for (const c of ['E_SLANT_SIDE', 'E_PERIMETER', 'E_ADD_SIDES']) out.add(c);
  }
  return out;
}

// İçerik seviyesi → oyun seviyeleri. Tam: "Öğren" (model..diagnostic) + "Ustalık" (independent + transfer: iki farklı görev).
const LEVELS = [];
let n = 0;
for (const cl of C.levels) {
  if (cl.kind === 'yuva') continue;
  const ids = cl.taskIds;
  const mk = (part, phase, taskIds, title) => { n += 1; LEVELS.push({ n, id: LV(n), content: cl.level, part, phase, title, taskIds }); };
  if (cl.kind === 'tam') {
    mk('learn', cl.level === 1 ? 'model' : 'guided', ids.slice(0, 4), `${cl.title} — Öğren`);
    mk('master', 'independent', ids.slice(4), `${cl.title} — Ustalık`);
  } else if (cl.kind === 'vaka') mk('case', 'advanced', ids, cl.title);
  else if (cl.kind === 'onarim') mk('repair', 'partial', ids, cl.title);
  else if (cl.kind === 'sinav') mk('exam', 'exam', ids, cl.title);
  else if (cl.kind === 'atolye') mk('atelier', 'transfer', ids, cl.title);
}
// Atölyeler mahallelerin arasına dağıtılır (içerik seviyesi → ardından oynandığı içerik seviyesi); seviye kimlikleri değişmez
const AFTER = { 21: 6, 22: 6, 23: 12, 24: 12, 25: 14, 26: 16, 27: 17, 28: 18 };
const at = (l) => (AFTER[l.content] ? AFTER[l.content] + 0.5 : l.content);
LEVELS.sort((a, b) => at(a) - at(b) || a.n - b.n);
const learnOf = (contentLevel) => LEVELS.find((l) => l.content === contentLevel && (l.part === 'learn' || l.part === 'repair')).id;
const ERROR_TO_LEVEL = Object.fromEntries(Object.entries(C.errorToLevel).map(([c, lv]) => [c, learnOf(lv)]));
for (const L of LEVELS) {
  const freq = {};
  for (const id of L.taskIds) for (const c of codesOf([byId[id].interaction, ...(byId[id].variants || []).map((v) => v.interaction)])) freq[c] = (freq[c] || 0) + 1;
  const sorted = Object.keys(freq).sort((a, b) => freq[b] - freq[a] || a.localeCompare(b));
  L.fallback = sorted[0] || 'E_CALC';
  L.errorCodes = [...new Set([...sorted, L.fallback, 'E_CALC', ...(L.part === 'exam' ? [] : GEN_CODES[genKind(L.taskIds)] || [])] /* tuzak dışı yanlış sayı = işlem hatası, her seviyede olası */)].sort();
  const c = AFTER[L.content] || L.content; L.section = c <= 6 ? 'A' : c <= 12 ? 'B' : 'C';
  L.outcomes = [...new Set(L.taskIds.flatMap((id) => byId[id].outcomes))].sort().map((o) => OUT[o]);
}

const out = {
  gameId: ID, source: 'content/v9/math/city-architect/tasks.json', curriculumSource: C.curriculumSource, curriculumSha256: C.curriculumSha256,
  claims: Object.fromEntries(Object.entries(C.claims).map(([k, v]) => [k, v.text])),
  contentLevels: C.levels.filter((l) => l.kind !== 'yuva').map((l) => ({ level: l.level, title: l.title, kind: l.kind })),
  levels: LEVELS, errorToLevel: ERROR_TO_LEVEL,
  tasks: Object.fromEntries(tasks.map((t) => [t.id, {
    id: t.id, level: t.level, phase: t.phase, title: t.title, components: t.components, context: t.context, theme: t.theme, surface: t.surface, plots: t.plots, numbers: t.numbers,
    mechanic: t.mechanic, world: t.world || null, question: t.question, steps: t.steps || [], interaction: t.interaction, solution: t.solution,
    rubric: t.rubric || [], hints: t.hints, feedback: t.feedback, help: t.help, ...(t.variants?.length ? { variants: t.variants } : {}),
  }])),
};
writeFileSync(join(game, 'game', 'content-v9.js'),
  `// ÜRETİLDİ — elle düzenleme. Kaynak: ${out.source} (tools/sync-content.mjs). MEB sorularının metni ve görseli depoda yoktur.\n` +
  `window.CA_MEB = ${JSON.stringify(JSON.parse(readFileSync(join(root, 'content', 'v9', 'math', 'city-architect', 'meb.json'), 'utf8')).sets)};\n` +
  `(function (root) { root.CA_CONTENT = ${JSON.stringify(out)}; })(typeof window !== 'undefined' ? window : globalThis);\n`);

const mPath = join(game, 'masal.json');
const m = JSON.parse(readFileSync(mPath, 'utf8'));
m.outcomeIds = ['G6-MAT-16', 'G6-MAT-17', 'G6-MAT-18'];
m.curriculumStatus = 'partially_verified';
m.curriculumNote = 'TYMM 2026 Ortaokul Matematik (sha256 75f52f93…9155734) s. 95–100: MAT.6.4.1 (a–c), MAT.6.4.2 (a–c), MAT.6.4.3 (a–h) — content/v9/math/city-architect/SPEC.md. 165 özgün görev + MEB Masasında havuz sorularına bağlı 15 yuva. Görevler özgündür; öğretmen incelemesi ve öğrenci denemesi yapılmadı.';
m.levels = LEVELS.map((l) => ({ levelId: l.id, title: l.title, phase: l.phase, outcomeIds: l.outcomes, errorCodes: l.errorCodes }));
m.errorToLevel = ERROR_TO_LEVEL;
m.rulesDeps = ['content-v9.js'];
writeFileSync(mPath, `${JSON.stringify(m, null, 2)}\n`);

const beats = LEVELS.map((l) => ({ id: l.id, kind: l.part === 'learn' ? 'teach' : l.part === 'exam' ? 'exam' : 'apply', intendedDifficulty: Math.min(5, 1 + Math.floor(l.content / 4)),
  rules: ['K1'], newConcepts: l.part === 'learn' ? [C.levels.find((c) => c.level === l.content).title] : [], goal: l.title, minutes: l.taskIds.length * 2 }));
writeFileSync(join(game, 'design', 'levels.json'), `${JSON.stringify({ version: 1, beats }, null, 2)}\n`);
console.log(`sync: ${tasks.length} görev → ${LEVELS.length} oyun seviyesi; hata kodu ${Object.keys(ERROR_TO_LEVEL).length}`);
