// masal.json seviyelerini oyun verisinden yazar: hata kodları elle eşlenmez, sahnelerden çıkar.
import { readFileSync, writeFileSync } from 'node:fs';
import { SCENES, LEVELS, ERROR_TO_LEVEL } from './scenes.mjs';
const T = ['Fesleğen Bahçesi', 'Eski Eşya Tezgâhı', 'Kapak Değirmeni', 'Buluş Bahçesi', 'Gözlem Tepesi'], f = new URL('../masal.json', import.meta.url), old = JSON.parse(readFileSync(f, 'utf8'));
delete old.scaffold;
const id = (n) => `G06-03-04-L0${n}`, codes = (l) => { const c = new Set(['E_KERNEL', 'E_ORDER']); for (const k of l.tasks) { const s = SCENES[k]; if (s.kind === 'kur') c.add('E_FORM').add('E_MISUSE'); for (const x of [...s.spots, ...s.decoys]) if (x.err) c.add(x.err); } return [...c].sort(); };
Object.assign(old, {
  status: 'in_development', curriculumStatus: 'partially_verified',
  curriculumNote: 'İlk oynanabilir dilim (5 seviye, 9 sahne, 15 deyim). T.Y.6.16 kapsamı content/v9/turkish/idiom-land/SPEC.md planından. Öğretmen onayı ve gerçek cihaz denemesi yok.',
  outcomeIds: ['G6-TR-88'],
  levels: LEVELS.map((l, i) => ({ levelId: l.id, title: T[i], phase: l.phase, outcomeIds: ['G6-TR-88'], errorCodes: codes(l) })),
  errorToLevel: Object.fromEntries(Object.entries(ERROR_TO_LEVEL).map(([k, n]) => [k, id(n)])),
  rulesDeps: ['content-v9.js'], assetLicenses: ['OFL-1.1', 'project-original'],
});
old.upstream.components = ['ga init plain starter', 'ga-kernel.js', 'style-pack flat-vector', 'ga validate'];
old.upstream.customCodeRationale = 'İki dünyayı üst üste gösteren mercek, söz taşları ve MASAL öğrenme aşamaları Game-Anything içinde yok; çekirdek, köprü ve doğrulama upstream akışından.';
writeFileSync(f, JSON.stringify(old, null, 2) + '\n');
