// Sapanla kur: adı gizli gezegeni sapanla boş yörüngesine yerleştirip modeli tamamlama. Saf kurallar: DOM yok.
(() => {
 'use strict';
 const P=window.ORBIT_DATA.planets,ALL=[0,1,2,3,4,5,6,7];
 const fresh=()=>({sel:null,placed:[],aim:null,fail:null,event:null});
 function load(q,m,v){Object.assign(m,fresh(),{v});}
 const start=(q,m)=>{load(q,m,0);return m;};
 const waiting=(q,m)=>q.layouts[m.v].tray.filter(i=>!m.placed.includes(i));
 function actions(q,m){
   if(m.solved)return ['next'];
   if(m.fail)return ['retry'];
   const out=waiting(q,m).map(i=>'world-'+i);
   if(m.sel!==null)out.push(...ALL.map(k=>'orbit-'+k));
   return out;
 }
 // Yanlış atışın nedeni gezegenin görünen niteliğine ve gittiği bölgeye göre; doğru yörünge söylenmez.
 function reason(q,p,k){
   if(!q.layouts.length)return 'place';
   if(!q.missing.includes(k))return 'taken';
   const rocky=P[p].surface==='Karasal';
   if(rocky&&k>3)return 'rockyOut';
   if(!rocky&&k<4)return 'gasIn';
   return 'zone';
 }
 function apply(q,m,k){
   const n=+k.slice(k.indexOf('-')+1);
   if(k==='retry'){load(q,m,(m.v+1)%q.layouts.length);m.msg={k:'s-again'};return null;}
   if(k.startsWith('world-')){m.sel=m.sel===n?null:n;m.event=null;m.msg=null;return null;}
   const p=m.sel;m.sel=null;
   const response=p+':'+n;
   if(n!==p){
     m.fail={p,k:n,why:reason(q,p,n)};m.event=m.fail;m.wrong++;m.msg={k:'s-fail',bad:true};
     return {code:'E_SLING',stepId:'model',response};
   }
   m.placed.push(p);m.event={p,k:n};m.msg={k:'s-ok'};
   if(m.placed.length<q.missing.length)return null;
   m.solved=true;return {code:null,stepId:'model',response:m.placed.join('.')};
 }
 function expected(q,m){
   if(m.solved)return 'next';
   if(m.fail)return 'retry';
   return m.sel===null?'world-'+waiting(q,m)[0]:'orbit-'+m.sel;
 }
 window.ORBIT_SLING={fresh,start,actions,apply,expected,waiting};
})();
