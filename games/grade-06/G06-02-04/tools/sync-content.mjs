// content/v9/science/force-arena/tasks.json → game/content-v9.js (oyun içi birebir kopya).
// Kullanım: node games/grade-06/G06-02-04/tools/sync-content.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '../../../../content/v9/science/force-arena/tasks.json');
const d = JSON.parse(readFileSync(src, 'utf8'));
const keep = ({ id, level, question, solution, skill, mode, source, misconception, repair, reviewLevels, reviewTasks }) =>
  ({ id, level, question, solution, skill, mode, source, ...(misconception && { misconception, repair, reviewLevels, reviewTasks }) });
const out = { gameId: d.gameId, version: d.version, curriculumSource: d.curriculumSource, scope: d.scope, notes: d.notes,
  levels: d.levels, tasks: d.tasks.map(keep) };
writeFileSync(join(here, '../game/content-v9.js'),
  `// ÜRETİLDİ — elle düzenleme. Kaynak: content/v9/science/force-arena/tasks.json (tools/sync-content.mjs).\n` +
  `(function (root) { const C = ${JSON.stringify(out)};\n` +
  `root.KA_CONTENT = C; if (typeof module === 'object' && module.exports) module.exports = C; })(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);\n`);
console.log('content-v9.js:', out.tasks.length, 'görev,', out.levels.length, 'seviye');
