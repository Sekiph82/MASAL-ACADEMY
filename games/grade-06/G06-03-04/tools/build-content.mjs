// Onaylı içerikten (tasks.json) ve sahne verisinden game/content-v9.js üretir. Kullanım: node tools/build-content.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SCENES, LEVELS, ERROR_TO_LEVEL } from './scenes.mjs';
const here = join(import.meta.dirname, '..');
const src = JSON.parse(readFileSync(join(here, '../../../content/v9/turkish/idiom-land/tasks.json'), 'utf8'));
const short = (m) => m.replace(/ \(eski.*\)$/, ''), q = (s) => s.replaceAll("'", '’');
const out = {};
for (const [key, sc] of Object.entries(SCENES)) {
  const t = src.tasks.find((x) => x.id === sc.task), c = t.interaction.circuit;
  const idiom = (c.source?.device ?? c.devices[0]).idiom;
  out[key] = { key, ...sc, sourcePhase: t.phase, idiom, kernel: q(c.kernel), need: c.context.need };
  if (sc.cards) out[key].cards = [{ idiom, ok: true }, ...sc.cards.map((x) => ({ err: 'E_MISUSE', ...x }))];
}
const used = new Set(Object.values(out).flatMap((x) => [x.idiom, ...(x.cards ?? []).map((k) => k.idiom)]));
const kese = Object.fromEntries([...used].map((k) => [k, short(src.kese[k].meaning)]));
const id = (n) => `G06-03-04-L0${n}`;
const data = { LEVELS, TASKS: out, KESE: kese, ERROR_TO_LEVEL: Object.fromEntries(Object.entries(ERROR_TO_LEVEL).map(([k, v]) => [k, id(v)])) };
writeFileSync(join(here, 'game/content-v9.js'), `// tools/build-content.mjs üretir; elle değiştirme.\nwindow.IDIOM_CONTENT = ${JSON.stringify(data, null, 1)};\n`);
console.log(Object.keys(out).length, 'sahne,', used.size, 'deyim');
