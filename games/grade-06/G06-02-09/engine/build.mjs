// Motor derlemesi: node games/grade-06/G06-02-09/engine/build.mjs
// Yeni paket kurmaz; depodaki esbuild'i kullanır. three.js ayrı dosyada kalır (game/assets/three).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '..', 'game', 'assets', 'motor');
const plugin = {
  name: 'yasam',
  setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: '../three/three.module.js', external: true }));
    b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: join(here, 'vendor', a.path.split('/').pop()) }));
    b.onResolve({ filter: /\.glsl\?raw$/ }, (a) => ({ path: join(a.resolveDir, a.path.replace(/\?raw$/, '')), namespace: 'glsl' }));
    b.onLoad({ filter: /.*/, namespace: 'glsl' }, (a) => ({ loader: 'text', contents: readFileSync(a.path, 'utf8').replace(/\r/g, '').replace(/^[ \t]+/gm, '').replace(/^\/\/.*\n/gm, '').replace(/[ \t]+\/\/.*$/gm, '').replace(/\n{2,}/g, '\n') }));
  },
};
rmSync(out, { recursive: true, force: true });
const r = await build({
  absWorkingDir: here, entryPoints: { yasam: 'src/yasam/giris.ts', 'bank-worker': 'src/bank-worker.ts' }, outdir: out, bundle: true, format: 'esm', target: 'es2022',
  minify: true, charset: 'utf8', legalComments: 'none', metafile: true, plugins: [plugin],
  tsconfigRaw: { compilerOptions: { useDefineForClassFields: true, target: 'es2022' } },
  banner: { js: '/* Liquid Bloom motoru (c) 2026 Linus (LinusKon), MIT; MASAL uyarlaması. Bkz. LinusKon-MIT.txt */' },
});
const used = Object.keys(r.metafile.inputs).map((x) => x.replace(/^glsl:/, '').replace(/.*engine[\\/]/, '').replace(/\\/g, '/')).sort();
writeFileSync(join(here, 'kullanilan.json'), JSON.stringify(used, null, 1) + '\n');
for (const [f, o] of Object.entries(r.metafile.outputs)) console.log(f, Math.round(o.bytes / 1024) + ' KB');
