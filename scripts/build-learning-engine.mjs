// Öğrenci, öğretmen ve veli sayfaları düz JS'tir; ortak öğrenme motorunu bu derlenmiş kopyadan kullanır.
// Motor değişince: node scripts/build-learning-engine.mjs  (tests: apps/academy/src/ustalik.test.ts eskimiş kopyayı yakalar)
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const OUT = `${root}apps/academy/public/giris/ogrenme-motoru.js`;
export const current = () => readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n');
export async function bundle() {
  const r = await build({
    stdin: { contents: "export { learnedOutcomes } from './outcomes'; export { THRESHOLDS } from './analysis';", resolveDir: `${root}packages/learning-engine/src`, loader: 'ts' },
    bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', write: false, legalComments: 'none',
    banner: { js: '// ÜRETİLEN DOSYA: elle değiştirme. Kaynak packages/learning-engine, komut: node scripts/build-learning-engine.mjs\n// Bir bölümü Wildblocks\'tan uyarlandı: MIT License, Copyright (c) 2026 Brandon Turner (packages/learning-engine/THIRD_PARTY.md)' },
  });
  return r.outputFiles[0].text.replace(/\r\n/g, '\n');
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) { writeFileSync(OUT, await bundle()); console.log(OUT); }
