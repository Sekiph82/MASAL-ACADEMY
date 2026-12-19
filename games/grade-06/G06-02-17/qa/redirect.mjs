// Only redirect the shared evidence log. All scripts and checks run unmodified.
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {basename,join} from 'node:path';
const write=fs.writeFileSync;
fs.writeFileSync=function(file,...rest){
 if(typeof file==='string'&&/^(ga-validate-G06-02-17\.log|precheck-G06-02-17\.json)$/.test(basename(file)))file=join(import.meta.dirname,basename(file));
 return write(file,...rest);
};
syncBuiltinESMExports();
