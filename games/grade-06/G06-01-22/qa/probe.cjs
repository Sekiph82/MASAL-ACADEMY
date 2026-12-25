global.window={};require(process.argv[2]);const R=window.GAME_RULES;
for(const id of R.IDS){const p=R.PLAYERS[id];let s=[];for(let k=1;k<=9;k++)s.push(R.simulate(id,k).made?1:0);
let rates=[];for(let k=1;k<=9;k++){let n=0;for(let i=0;i<200;i++){const w=(Math.random()+Math.random()-1)*p.spread*1.6;n+=R.simulate(id,k,w).made}rates.push(Math.round(n/2))}
console.log(id,p.v0,p.mid,s.join(''),rates.join(' '))}
