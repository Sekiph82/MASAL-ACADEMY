// content/v9/science/force-arena/tasks.json → game-v2/content-v2.js (temel 1–8 + çekirdek bileşke 9–17 + sınav). Elle kopya yok; birim testi eşitliği denetler.
// Kullanım: node games/grade-06/G06-02-04/tools/sync-v2.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..', '..');
const C = JSON.parse(readFileSync(join(root, 'content', 'v9', 'science', 'force-arena', 'tasks.json'), 'utf8'));
const LEVEL = 11;
const lv = C.levels.find((l) => l.level === LEVEL);
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];
const levels = Object.fromEntries(LEVELS.map((n) => { const l = C.levels.find((x) => x.level === n); return [n, { title: l.title, taskIds: l.taskIds }]; }));
const ids = new Set(LEVELS.flatMap((n) => levels[n].taskIds));
const tasks = Object.fromEntries(C.tasks.filter((t) => ids.has(t.id)).map((t) => [t.id, { question: t.question, solution: t.solution, skill: t.skill, source: t.source }]));
// sınav kökü: seviye 30'daki tek sayısal cevaplı özgün ölçme görevleri (rules.js EXAM ile aynı kimlikler)
const EXAM_IDS = ['184', '185', '186', '187', '188', '189', '190', '191', '195', '196'];
const exam = Object.fromEntries(C.tasks.filter((t) => EXAM_IDS.includes(t.id)).map((t) => [t.id, { question: t.question, solution: t.solution, skill: t.skill, source: t.source, mode: t.mode }]));
const out = { gameId: C.gameId, version: C.version, curriculumSource: C.curriculumSource, scope: C.scope, level: { n: LEVEL, title: lv.title, taskIds: lv.taskIds }, levels, tasks, exam };
writeFileSync(join(here, '..', 'game-v2', 'content-v2.js'), `// ÜRETİLDİ: tools/sync-v2.mjs ← content/v9/science/force-arena/tasks.json (elle düzenleme yok)\nwindow.KA_V2_CONTENT = ${JSON.stringify(out, null, 1)};\n`);
console.log('content-v2.js', Object.keys(tasks).join(','));
