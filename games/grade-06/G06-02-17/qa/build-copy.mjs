// Mirror application inputs only. sync-games removes its output folder.
import {cpSync,existsSync,readdirSync,mkdirSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
const target=join(import.meta.dirname,'.build');
if(existsSync(target))throw Error('Build mirror already exists');
mkdirSync(target);
function copy(p){cpSync(p,join(target,p),{recursive:true,filter:x=>!/[\\/](?:node_modules|dist|\.wrangler|\.vite|public[\\/]games)(?:[\\/]|$)/.test(x)});}
for(const p of ['apps/academy','packages','package.json','package-lock.json','scripts/sync-games.mjs','docs/GAME_CATALOG.json','tsconfig.json'])copy(p);
for(const id of readdirSync('games/grade-06')){
 const root='games/grade-06/'+id+'/';
 if(existsSync(root+'masal.json')&&existsSync(root+'ga.json'))for(const f of ['game','ga.json','masal.json'])copy(root+f);
}
