#!/usr/bin/env node
// Her oyun paketi için yerel Game-Anything doğrulamasını (`ga validate`) çalıştırır.
// Kullanım: node scripts/verify-games.mjs [OYUN_ID ...]
// Sonuç: reports/evidence/ga-validate-<id>.log ve özet satırı; herhangi bir FAIL çıkış kodu 1 verir.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const ga = join(root, 'vendor', 'game-anything', 'harness', 'cli', 'ga.mjs');
if (!existsSync(ga)) {
  console.error('Game-Anything yok: önce scripts/fetch-upstream.sh çalıştırın.');
  process.exit(2);
}
const gamesDir = join(root, 'games', 'grade-06');
const all = readdirSync(gamesDir).filter((d) => existsSync(join(gamesDir, d, 'masal.json')) && existsSync(join(gamesDir, d, 'ga.json')));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;
const outDir = join(root, 'reports', 'evidence');
mkdirSync(outDir, { recursive: true });

let failed = false;
for (const id of ids) {
  const r = spawnSync(process.execPath, [ga, 'validate', join(gamesDir, id)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const log = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  writeFileSync(join(outDir, `ga-validate-${id}.log`), log);
  const lines = log.split('\n').filter((l) => /^[✓✗·] /.test(l));
  const fail = lines.some((l) => l.startsWith('✗')) || /\nFAIL\s*$/.test(log);
  failed ||= fail;
  console.log(`${fail ? 'FAIL' : 'PASS'} ${id}`);
  for (const l of lines) console.log(`  ${l}`);
}
process.exit(failed ? 1 : 0);
