// Only redirect the shared evidence log. All scripts and checks run unmodified.
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {basename,join} from 'node:path';
const write=fs.writeFileSync;
fs.writeFileSync=function(file,...rest){
 if(typeof file==='string'&&/^(ga-validate-G06-02-17\.log|precheck-G06-02-17\.json)$/.test(basename(file)))file=join(import.meta.dirname,basename(file));
 // Windows'ta dosya kısa süre kilitli kalabiliyor: birkaç kez dene, olmazsa hatayı aynen ver.
 for(let i=0;;i++)try{return write(file,...rest);}catch(e){if(i>9)throw e;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500);}
};
syncBuiltinESMExports();
