// Keep shared evidence paths read-only. Do not change validation or results.
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {basename,join} from 'node:path';
const write=fs.writeFileSync;
fs.writeFileSync=function(file,...rest){
 if(typeof file==='string'&&['ga-validate-G06-02-13.log','precheck-G06-02-13.json'].includes(basename(file)))file=join(import.meta.dirname,basename(file));
 return write(file,...rest);
};
syncBuiltinESMExports();