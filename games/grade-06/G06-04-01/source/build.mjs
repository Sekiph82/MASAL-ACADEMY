// Portable equivalent of Cozy Room's original esbuild command.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = dirname(fileURLToPath(import.meta.url));
await build({
  entryPoints: [resolve(root, 'src/main.js')],
  outfile: resolve(root, '../game/bundle.js'),
  bundle: true, format: 'iife', target: 'chrome110', minify: true,
  // masal-bridge.js is loaded by index.html: the same bridge serves the new world and these levels.
  alias: {'three/addons': resolve(root, 'node_modules/three/examples/jsm')}
});
console.log('Built game/bundle.js');
