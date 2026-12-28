// Portable equivalent of Cozy Room's original esbuild command.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const root = dirname(fileURLToPath(import.meta.url));
const bridgePath = resolve(root, '../../../../packages/game-sdk/game/masal-bridge.js');
await build({
  entryPoints: [resolve(root, 'src/main.js')],
  outfile: resolve(root, '../game/bundle.js'),
  bundle: true, format: 'iife', target: 'chrome110', minify: true,
  banner: { js: readFileSync(bridgePath, 'utf8') },
  alias: {'three/addons': resolve(root, 'node_modules/three/examples/jsm')}
});
console.log('Built game/bundle.js');
