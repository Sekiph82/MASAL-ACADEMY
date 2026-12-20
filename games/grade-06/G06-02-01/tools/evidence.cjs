// Preserve both upstream checks. Redirect only their two shared evidence files.
const fs=require('node:fs'), path=require('node:path');
const shared=path.resolve(__dirname,'../../../../reports/evidence');
const local=path.resolve(__dirname,'../qa/evidence');
const write=fs.writeFileSync, mkdir=fs.mkdirSync;
fs.mkdirSync=function(p,...args){return mkdir(typeof p==='string'&&path.resolve(p)===shared?local:p,...args)};
fs.writeFileSync=function(p,...args){
 if(typeof p==='string'&&path.dirname(path.resolve(p))===shared&&['precheck-G06-02-01.json','ga-validate-G06-02-01.log'].includes(path.basename(p))) p=path.join(local,path.basename(p));
 return write(p,...args);
};
require('node:module').syncBuiltinESMExports();
