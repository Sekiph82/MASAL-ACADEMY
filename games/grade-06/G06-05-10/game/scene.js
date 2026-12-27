// Arazi, deniz, akarsu ve ağaçlar. Yükselti land.js'ten pişirilmiş dosyadan okunur; kural ve testlerle aynı sayıdır.
import { BufferAttribute, BufferGeometry, DataTexture, DataUtils, Group, HalfFloatType, LinearFilter, Mesh, RedFormat, ShaderMaterial, Vector4, DoubleSide, PlaneGeometry } from 'three';
import { airGLSL, smooth } from './aerie/aerie-core.js';
const N = 401, F = 151, { min, max, hypot } = Math, L = window.GAME_LAND;
export const PLOT = { fields: 1, wheat: 2, paddy: 3, terrace: 4, tea: 5, orchard: 6, piste: 7, town: 8, pasture: 9 };

export async function loadLand(w) {
  const r = await fetch(new URL(`assets/land/world-${w}.bin`, import.meta.url)); if (!r.ok) throw new Error('Arazi dosyası yüklenemedi');
  const buf = await r.arrayBuffer(), u = new Uint16Array(buf, 0, N * N), sh = new Uint8Array(buf, N * N * 2, N * N), ao = new Uint8Array(buf, N * N * 3, N * N), far = new Uint16Array(buf, N * N * 4, F * F);
  const H = new Float32Array(N * N); for (let i = 0; i < H.length; i++) H[i] = u[i] / 200 - 40;
  const y = (x, z) => { const a = max(0, min(N - 1.001, (x + 600) / 3)), b = max(0, min(N - 1.001, (z + 600) / 3)), c = a | 0, r2 = b | 0, p = a - c, q = b - r2, k = r2 * N + c; return (H[k] * (1 - p) + H[k + 1] * p) * (1 - q) + (H[k + N] * (1 - p) + H[k + N + 1] * p) * q; };
  const slope = (x, z, d = 6) => hypot(y(x + d, z) - y(x - d, z), y(x, z + d) - y(x, z - d)) / (2 * d);
  return { w, H, sh, ao, far, y, slope };
}

// erode: (x, z, yarıçap, derinlik) — toprağı azalan kıyıda yükselti yumuşakça alçalır, deniz içeri girer.
const erodeU = { value: new Vector4() }; // zemin ve su aynı kıyı çekilişini görür
const groundVS = `attribute vec2 bake;uniform vec4 erode;varying vec3 P,N;varying vec2 B;void main(){vec3 p=position;if(erode.w>0.){vec2 v=p.xz-erode.xy;float w=(1.-smoothstep(erode.z*.45,erode.z,length(v)+9.*sin(p.x*.13)+7.*sin(p.z*.17)))*step(-.5,p.y)*(1.-smoothstep(3.,7.,p.y));p.y-=erode.w*w;}P=p;N=normal;B=bake;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const groundFS = airGLSL + `
uniform sampler2D cliff,cliffN,moss,grass,grassN,gravel;
uniform float clock,season,cutPower,mapK,rainK,clearK;uniform sampler2D rainMap;uniform vec4 plots[8];uniform float grow[8];uniform vec4 cut;uniform vec4 aim;uniform vec3 heroShade;
varying vec3 P,N;varying vec2 B;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){
 vec3 d=P-cameraPosition;float dist=length(d);d/=dist;
 vec3 n=normalize(N);float h=P.y,sl=1.-n.y;
 float n1=noise(P.xz*.021),n2=noise(P.xz*.11+9.),n3=noise(P.xz*.0061+40.);
 float nearK=1.-smoothstep(70.,240.,dist);
 vec3 g1=texture2D(grass,P.xz*.052).rgb,g2=texture2D(moss,P.xz*.0127+.3).rgb;
 float tx=mix(.55,lum(g1)*1.75+.12,.35+.55*nearK)*(.72+.75*lum(g2));
 vec3 low=mix(vec3(.29,.43,.19),vec3(.45,.53,.26),n1),mid=mix(vec3(.80,.66,.36),vec3(.66,.60,.31),n3*.8+.3*n2),high=mix(vec3(.50,.55,.30),vec3(.62,.58,.40),n1);
 float k1=smoothstep(22.,50.,h+9.*(n1-.5)),k2=smoothstep(70.,92.,h+16.*(n1-.5));
 vec3 base=mix(low,mid,k1*(1.-.62*season*step(0.,-P.z+170.)));base=mix(base,high,k2);
 base=mix(base,vec3(.70,.52,.24),season*.34*smoothstep(.45,.75,n1)*(1.-k2));
 vec3 c=base*(.45+1.02*tx);
 float wet=1.-smoothstep(.6,3.4,h);c=mix(c,vec3(.78,.70,.53)*(.70+.45*n2),wet*.8);
 // yarlar ve kayalık
 float rk=smoothstep(.22,.44,sl+.20*(n2-.5)+.12*(n1-.5));
 vec3 w3=n*n;vec2 ux=P.zy*.034,uz=P.xy*.034;
 vec3 rock=texture2D(cliff,ux).rgb*w3.x+texture2D(cliff,uz).rgb*w3.z+texture2D(cliff,P.xz*.034).rgb*w3.y;
 vec3 rt=mix(vec3(1.02,1.13,1.05),vec3(.98,1.12,1.22),smoothstep(60.,105.,h));
 float strata=.92+.13*(noise(vec2(h*.31+2.*n1,n3*4.))-.5)*2.;
 rock=mix(rock,vec3(lum(rock))*vec3(1.12,1.02,.88),.55);rock=rock*rt*strata*1.18+vec3(.07,.06,.05);
 c=mix(c,rock,rk);
 vec3 nm=texture2D(cliffN,ux).xyz*w3.x+texture2D(cliffN,uz).xyz*w3.z+texture2D(cliffN,P.xz*.034).xyz*w3.y;
 vec3 gm=texture2D(grassN,P.xz*.052).xyz;
 vec3 bn=mix((gm-.5)*.5*nearK,(nm-.5)*1.5,rk);
 n=normalize(n+vec3(bn.x,0.,bn.y)*(.35+.65*nearK));
 float snow=smoothstep(100.,116.,h+20.*(n1-.5)+8.*(n2-.5))*(1.-smoothstep(.30,.52,sl));
 c=mix(c,vec3(.93,.96,1.),snow);
 // insan eliyle değişen yerler
 for(int i=0;i<8;i++){
  if(grow[i]<=0.)continue;vec4 q=plots[i];float r=length(P.xz-q.xy),ed=r+7.*(noise(P.xz*.05)-.5)*2.;
  float m=1.-smoothstep(q.z*grow[i]-2.5,q.z*grow[i],ed);if(m<=0.)continue;
  vec2 v=P.xz-q.xy;float a=.42;v=mat2(cos(a),sin(a),-sin(a),cos(a))*v;vec3 f=c;
  if(q.w<3.5||(q.w>5.5&&q.w<6.5)){
   vec2 cell=vec2(17.,12.);v.x+=5.*floor(mod(v.y/cell.y,2.));vec2 id=floor(v/cell),fr=abs(fract(v/cell)-.5)*cell;
   float e=min(cell.x*.5-fr.x,cell.y*.5-fr.y),rnd=noise(id*7.3+3.),row=.5+.5*sin((rnd>.5?v.x:v.y)*3.6);
   if(q.w<1.5)f=mix(rnd<.36?vec3(.48,.66,.20):rnd<.6?vec3(.86,.72,.30):rnd<.8?vec3(.33,.54,.18):vec3(.62,.44,.26),vec3(.25,.38,.12),row*.26*(1.-smoothstep(90.,220.,dist)));
   else if(q.w<2.5)f=mix(rnd<.7?vec3(.94,.75,.30):vec3(.76,.57,.30),vec3(.70,.50,.17),row*.35*(1.-smoothstep(90.,220.,dist)));
   else if(q.w<3.5){float fl=noise(P.xz*.5+clock*.4);vec3 wtr=mix(vec3(.40,.62,.66),vec3(.86,.84,.68),pow(sat(1.+d.y),2.)*.8);f=mix(wtr,vec3(.40,.70,.24),(.25+.6*rnd)*smoothstep(.35,.6,row+.2*fl));}
   else f=mix(vec3(.45,.60,.24),vec3(.62,.62,.30),rnd);
   f=mix(q.w>2.5&&q.w<3.5?vec3(.42,.50,.22):vec3(.35,.44,.18),f,smoothstep(.22,.55,e));n=normalize(mix(n,vec3(0.,1.,0.),.5));
   m*=1.-smoothstep(.06,.13,sl);
  }else if(q.w<5.5){
   float st=fract(h/3.4),wall=smoothstep(.80,.86,st)*(1.-smoothstep(.97,1.,st));
   f=q.w<4.5?mix(vec3(.50,.62,.22),vec3(.34,.50,.16),.5+.5*sin(st*18.)):mix(vec3(.24,.50,.17),vec3(.42,.66,.24),.5+.5*sin(st*18.));
   f*=.75+.45*st;f=mix(f,vec3(.78,.68,.52)*(.7+.5*n2),wall*(q.w<4.5?1.:.45));n=normalize(mix(n,vec3(0.,1.,0.),.42));
  }else if(q.w>8.5)f=mix(c,vec3(.44,.56,.24)*(.55+.8*tx),.62*(1.-smoothstep(.10,.2,sl)));
  else if(q.w<7.5)f=mix(c,vec3(.95,.97,1.),1.-smoothstep(9.,16.,abs(v.x*.9+7.*sin(v.y*.055))));
  else f=mix(c,vec3(.80,.72,.55)*(.8+.4*n2),.75*step(.0,1.-sl*6.));
  c=mix(c,f,m*step(1.,h+.6));
 }
 // bulut deneyi (yalnız 14. bölüm): yağışın izi toprağın kendisidir: kuru sarı, orta, gür yeşil
 float shine=0.;
 if(rainK>0.){vec4 rm=texture2D(rainMap,(P.xz+(vec2(fbm(P.xz*.045),fbm(P.zx*.045+7.))-.5)*34.+600.)/1200.); // sınır yumuşak ve düzensizdir
  if(rm.g>.01){float lv=clamp(rm.r*2.,0.,2.);vec3 g=mix(mix(vec3(.91,.72,.28),vec3(.50,.62,.18),sat(lv)),vec3(.02,.40,.07),sat(lv-1.));
   float cov=smoothstep(.08,.85,rm.g+(fbm(P.xz*.07)-.5)*.7*(1.-rm.g*.6))*(1.-.7*rk)*(1.-snow)*step(.6,h);c=mix(c,g*(.66+.66*tx),cov*.96);shine=rm.b*cov;c*=1.-.24*shine;}}
 float cloud=smoothstep(.40,.66,fbm(P.xz*.0036+clock*vec2(.0045,.002)));
 float lit=(.10+.90*B.x)*(1.-.55*cloud);
 lit*=1.-heroShade.z*(1.-smoothstep(.4,3.4,length(P.xz-heroShade.xy)));
 float face=sat(dot(n,sun)*1.12+.06);
 vec3 amb=mix(vec3(.36,.35,.36),vec3(.54,.62,.73),sat(n.y*.6+.4))*(.6+.4*B.y);
 vec3 col=c*(amb+lit*face*vec3(1.02,.87,.66));
 float bright=lum(col);col*=bright>.5?(.5+(bright-.5)/(1.+(bright-.5)*2.6))/bright:1.; // güneşe dönük yamaç beyazlayıp ayrıntısını yitirmesin
 col+=snow*lit*.10*vec3(1.,.92,.8);
 col+=shine*(vec3(.55,.68,.85)*pow(sat(dot(reflect(d,n),sun)),14.)*.55+vec3(.10,.14,.22)*pow(1.-sat(dot(-d,n)),2.)); // ıslak parlaklık
 // iniş halkası ve kesit çizgisi
 float ar=length(P.xz-aim.xy);col+=aim.w*vec3(1.,.80,.35)*(1.-smoothstep(.0,1.3,abs(ar-aim.z*(1.+.04*sin(clock*3.)))));
 vec2 ab=cut.zw-cut.xy,ap=P.xz-cut.xy;float t=clamp(dot(ap,ab)/max(1.,dot(ab,ab)),0.,1.),ld=length(ap-ab*t);
 col=mix(col,vec3(1.,.90,.45),.8*cutPower*step(t,cutPower*1.02)*(1.-smoothstep(.75,1.45,ld)));col+=cutPower*step(t,cutPower*1.02)*vec3(1.,.55,.15)*.14*exp(-ld*.75);
 vec3 seen=mix(mist(col,d,dist,h),col*1.08,clearK); // yıllar sonra: pus kalkar, ışık berrak
 // yukarıdan yol çizerken: pus yok; düzlük açık yeşil, yamaç sarıdan kahveye koyulaşır, eş yükselti çizgileri sıklaştıkça dikleşir
 if(mapK>0.&&h>.3){vec3 g0=normalize(N);float tn=length(g0.xz)/max(.05,g0.y);vec3 ramp=mix(vec3(.55,.70,.30),vec3(.80,.62,.30),smoothstep(.12,.28,tn));ramp=mix(ramp,vec3(.42,.22,.13),smoothstep(.28,.55,tn));
  float lines=h/7.,ln=1.-smoothstep(0.,1.3,abs(fract(lines-.5)-.5)/max(1e-4,fwidth(lines)));vec3 mc=mix(ramp*(.62+.55*face),col,.22);mc=mix(mc,mc*.62,ln*smoothstep(.06,.14,tn));
  seen=mix(seen,mc,mapK);}
 gl_FragColor=vec4(seen,1.);
}`;
const waterFS = airGLSL + `
uniform sampler2D depthMap;uniform float clock;uniform vec4 erode;varying vec3 P;varying vec2 U;varying float K;
void main(){
 vec3 d=P-cameraPosition;float dist=length(d);d/=dist;
 float nearK=1.-smoothstep(120.,700.,dist);
 vec2 q=P.xz;
 #ifdef RIVER
  vec2 f=vec2(U.x*3.,U.y*.18-clock*.55);float a=noise(q*.21+clock*.4),b=noise(q*.47-clock*.5);
  vec3 n=normalize(vec3((a-.5)*.30,1.,(b-.5)*.30));float depth=1.7;
  float foam=smoothstep(.74,.95,noise(f*vec2(4.,1.3)+a))*.30;
 #else
  float a=noise(q*.11+clock*vec2(.55,.31)),b=noise(q*.17-clock*vec2(.36,.62)),c1=noise(q*.52+clock*.9);
  vec3 n=normalize(vec3((a-.5)*.34+(c1-.5)*.16*nearK,1.,(b-.5)*.34+(c1-.5)*.14*nearK)*vec3(mix(.35,1.,nearK),1.,mix(.35,1.,nearK)));
  vec2 m=(q+601.5)/1203.;float depth=abs(m.x-.5)<.5&&abs(m.y-.5)<.5?-texture2D(depthMap,m).r:22.;
  if(erode.w>0.){vec2 v=q-erode.xy;float h=-depth;depth+=erode.w*(1.-smoothstep(erode.z*.45,erode.z,length(v)+9.*sin(q.x*.13)+7.*sin(q.y*.17)))*step(-.5,h)*(1.-smoothstep(3.,7.,h));}
  float w=depth*1.15-clock*.55+2.2*a;
  float foam=(1.-smoothstep(.15,2.3,depth))*(.45+.55*smoothstep(.35,.9,sin(w*2.4)*.5+.5*b+.3));
 #endif
 vec3 deep=mix(vec3(.04,.27,.42),vec3(.03,.20,.36),noise(q*.004));
 vec3 body=mix(vec3(.36,.76,.70),mix(vec3(.10,.50,.58),deep,smoothstep(4.,17.,depth)),smoothstep(.2,5.,depth));
 vec3 rf=reflect(d,n);float g=pow(sat(dot(rf,sun)),5.),fr=.04+.80*pow(1.-sat(dot(-d,n)),4.);
 vec3 sky=mix(mix(vec3(.62,.74,.83),vec3(1.,.85,.63),g),vec3(.28,.50,.76),smoothstep(0.,.6,rf.y));
 vec3 col=mix(body,sky,sat(fr));
 col+=vec3(1.,.86,.60)*pow(sat(dot(rf,sun)),mix(60.,340.,nearK))*1.2;
 col=mix(col,vec3(.97,.99,.97),sat(foam)*.85);
 float a0=1.;
 #ifdef RIVER
  vec2 m=(q+601.5)/1203.;a0=K*(1.-smoothstep(2.4,5.5,-texture2D(depthMap,m).r));
 #endif
 vec3 out1=mist(col,d,dist,0.);float g1=pow(sat(dot(d,sun)),5.);
 out1=mix(out1,mix(vec3(.60,.70,.80),vec3(1.,.83,.60),g1),smoothstep(900.,2050.,dist)); // ufuk pusta erir
 gl_FragColor=vec4(out1,a0);
}`;

export function createGround(land, M, tier) {
  const g = new Group(), W = L.WORLDS[land.w], { H, sh, ao, far } = land, step = tier > 0 ? 1 : 2, n = (N - 1) / step + 1;
  const pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), bk = new Uint8Array(n * n * 2);
  for (let a = 0, i = 0; a < n; a++) for (let b = 0; b < n; b++, i++) {
    const r = a * step, c = b * step, k = r * N + c, l = H[r * N + max(0, c - 1)], q = H[r * N + min(N - 1, c + 1)], u = H[max(0, r - 1) * N + c], v = H[min(N - 1, r + 1) * N + c], x = l - q, z = u - v, m = hypot(x, 6, z);
    pos.set([c * 3 - 600, H[k], r * 3 - 600], i * 3); nor.set([x / m, 6 / m, z / m], i * 3); bk[i * 2] = sh[k]; bk[i * 2 + 1] = ao[k];
  }
  const u = { ...M.u, plots: { value: Array.from({ length: 8 }, () => new Vector4()) }, grow: { value: new Array(8).fill(0) }, cut: { value: new Vector4() }, cutPower: { value: 0 }, mapK: { value: 0 }, rainK: { value: 0 }, clearK: { value: 0 }, rainMap: { value: null }, aim: { value: new Vector4() }, erode: erodeU, heroShade: { value: { x: 0, y: 0, z: 0 } } };
  const mat = new ShaderMaterial({ uniforms: u, vertexShader: groundVS, fragmentShader: groundFS });
  const add = (idx, P, Nn, B) => { const e = new BufferGeometry(); e.setAttribute('position', P); e.setAttribute('normal', Nn); e.setAttribute('bake', B); e.setIndex(new BufferAttribute(new Uint32Array(idx), 1)); e.computeBoundingSphere(); const m = new Mesh(e, mat); g.add(m); return m; };
  const P = new BufferAttribute(pos, 3), Nn = new BufferAttribute(nor, 3), B = new BufferAttribute(bk, 2, true), T = 5, s = (n - 1) / T; // 25 parça: ekranda olmayan çizilmez
  for (let a = 0; a < T; a++) for (let b = 0; b < T; b++) { const idx = []; for (let r = a * s; r < (a + 1) * s; r++) for (let c = b * s; c < (b + 1) * s; c++) { const k = r * n + c; idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
    const m = add(idx, P, Nn, B); m.name = 'Arazi'; const cx = (b + 0.5) * 240 - 600, cz = (a + 0.5) * 240 - 600; m.geometry.boundingSphere.center.set(cx, 60, cz); m.geometry.boundingSphere.radius = 215; }
  { // uzak çevre
    const p = new Float32Array(F * F * 3), q = new Float32Array(F * F * 3), b2 = new Uint8Array(F * F * 2).fill(225), h = (r, c) => far[max(0, min(F - 1, r)) * F + max(0, min(F - 1, c))] / 200 - 40, idx = [];
    for (let r = 0; r < F; r++) for (let c = 0; c < F; c++) { const i = r * F + c, x = h(r, c - 1) - h(r, c + 1), z = h(r - 1, c) - h(r + 1, c), m = hypot(x, 48, z); p.set([c * 24 - 1800, h(r, c), r * 24 - 1800], i * 3); q.set([x / m, 48 / m, z / m], i * 3); if (r < F - 1 && c < F - 1 && !(r >= 50 && r < 100 && c >= 50 && c < 100)) idx.push(i, i + F, i + 1, i + 1, i + F, i + F + 1); }
    add(idx, new BufferAttribute(p, 3), new BufferAttribute(q, 3), new BufferAttribute(b2, 2, true)).name = 'Uzak arazi';
  }
  const half = new Uint16Array(N * N); for (let i = 0; i < half.length; i++) half[i] = DataUtils.toHalfFloat(H[i]);
  const dm = new DataTexture(half, N, N, RedFormat, HalfFloatType); dm.minFilter = dm.magFilter = LinearFilter; dm.needsUpdate = true;
  const wu = { ...M.u, depthMap: { value: dm }, erode: erodeU }, vs = '\n#ifdef RIVER\nattribute float fade;\n#endif\nvarying vec3 P;varying vec2 U;varying float K;void main(){U=uv;K=1.;\n#ifdef RIVER\nK=fade;\n#endif\nP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}';
  const sea = new Mesh(new PlaneGeometry(7000, 7000, 8, 8).rotateX(-Math.PI / 2), new ShaderMaterial({ uniforms: wu, vertexShader: vs, fragmentShader: waterFS })); sea.name = 'Deniz'; g.add(sea);
  const rmat = new ShaderMaterial({ uniforms: wu, vertexShader: vs, fragmentShader: waterFS, defines: { RIVER: 1 }, side: DoubleSide, transparent: true, depthWrite: false });
  for (const r of W.rivers) { const p = [], t = [], idx = [], runs = [], toSea = land.y(...r.line.at(-1)) < 1; let run = 0, end = 0; r.line.forEach((a, i) => { if (end) return; end = i > 3 && land.y(a[0] - a[3] - 10, a[1]) < 0 && land.y(a[0] + a[3] + 10, a[1]) < 0; const f = r.line[max(0, i - 1)], e = r.line[min(r.line.length - 1, i + 1)], dx = e[0] - f[0], dz = e[1] - f[1], m = hypot(dx, dz), w = a[3] + 2.4; if (i) run += hypot(a[0] - f[0], a[1] - f[1]); for (const s2 of [-1, 1]) { p.push(a[0] - dz / m * w * s2, a[2] + 0.12, a[1] + dx / m * w * s2); t.push(s2, run); runs.push(run); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    const e = new BufferGeometry(); e.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); e.setAttribute('uv', new BufferAttribute(new Float32Array(t), 2)); e.setAttribute('fade', new BufferAttribute(new Float32Array(runs.map((v) => toSea ? smooth(2, 46, run - v) : 1)), 1)); e.setIndex(idx); const m = new Mesh(e, rmat); m.name = 'Akarsu'; g.add(m); }
  // Seki: çiftçi gibi arazinin kendisi düzlenir. r1 içi tek kot, r2'ye kadar geniş ve yumuşak etek; aşağı yanda duvarlık alçak basamak.
  // Yükseklik ızgarası da değişir (ağaç, bitki ve sahne aynı yere oturur); dönen işlev araziyi eski haline getirir.
  function terrace(list) {
    const old = new Map(), oldBk = new Map(), ss = (t) => t * t * (3 - 2 * t), wet = (x, z) => W.rivers.some((r) => { const q = L.near(r.line, x, z); return q.d < q.w + 7; });
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = c * 3 - 600, z = r * 3 - 600, k = r * N + c, h = H[k]; let sum = 0, add = 0, most = 0;
      for (const t of list) { const d = hypot(x - t.x, z - t.z); if (d >= t.r2) continue; const core = t.r1 + step * 3, f = d <= core ? 1 : 1 - ss((d - core) / (t.r2 - core)), want = d <= core || h >= t.level ? t.level : max(h, t.level - 2.6); sum += f; add += f * ((d <= core ? t.level : h + (want - h) * 1) - h); most = max(most, f); }
      if (!most || h <= 0.6 || wet(x, z)) continue;
      old.set(k, h); H[k] = h + add / max(1, sum);
    }
    const shade = (k) => { const r = (k / N) | 0, c = k % N; if (r % step || c % step) return; const i = (r / step) * n + c / step, l = H[r * N + max(0, c - 1)], q = H[r * N + min(N - 1, c + 1)], u = H[max(0, r - 1) * N + c], v = H[min(N - 1, r + 1) * N + c], x = l - q, z = u - v, m = hypot(x, 6, z); pos[i * 3 + 1] = H[k]; nor.set([x / m, 6 / m, z / m], i * 3); };
    const refresh = () => { for (const k of old.keys()) for (const j of [k, k - 1, k + 1, k - N, k + N]) if (j >= 0 && j < N * N) shade(j); P.needsUpdate = Nn.needsUpdate = B.needsUpdate = true; };
    for (const k of old.keys()) { const r = (k / N) | 0, c = k % N; if (r % step || c % step) continue; const i = (r / step) * n + c / step, f = min(1, Math.abs(H[k] - old.get(k)) / 3); oldBk.set(i, [bk[i * 2], bk[i * 2 + 1]]); for (const j of [0, 1]) bk[i * 2 + j] += (225 - bk[i * 2 + j]) * f; }
    refresh();
    return () => { for (const [k, h] of old) H[k] = h; for (const [i, v] of oldBk) bk.set(v, i * 2); refresh(); };
  }
  return { group: g, u, sea, terrace, dispose() { g.traverse((o) => o.geometry?.dispose()); dm.dispose(); mat.dispose(); rmat.dispose(); } };
}

// Ağaçlar 120 birimlik parçalarda; yakın parça yaprak kümeli, uzak parça sade çizilir.
export function createTrees(land, make, tier, clear) {
  const g = new Group(), W = L.WORLDS[land.w], north = land.w === 1, S = 120, chunks = new Map(), want = [900, 3600, 5200][tier];
  let seed = 7 + land.w * 991; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let n = 0;
  for (let k = 0; k < want * 14 && n < want; k++) {
    const x = rnd() * 1190 - 595, z = rnd() * 1190 - 595, h = land.y(x, z); if (h < 2.2 || h > 101) continue;
    const s = land.slope(x, z); if (s > 1.0) continue;
    const grove = L.noise(x * 0.018 + 5, z * 0.018 + 5), hill = smooth(0.14, 0.4, s);
    let p = h < 30 ? 0.05 + 0.24 * (grove > 0.62 ? 1 : 0) + hill * 0.7 : h < 70 && s < 0.14 ? 0.018 + (grove > 0.72 ? 0.10 : 0) : 0.55 * hill + 0.35 * (grove > 0.45 ? 1 : 0);
    if (north) p = z < 175 ? Math.min(1, p * 1.6 + 0.10) : p * 0.7;
    if (rnd() > p) continue;
    const riv = min(...W.rivers.map((r) => { const q = L.near(r.line, x, z); return q.d - q.w; })); if (riv < 5) continue;
    if (clear.some(([a, b, r]) => hypot(x - a, z - b) < r)) continue;
    const pine = h > 44 || (hill > 0.5 && rnd() < 0.55) ? 1 : 0, size = (pine ? 5.4 : 6.2) * (0.62 + 0.75 * rnd()), key = `${(x + 600) / S | 0}|${(z + 600) / S | 0}`;
    if (!chunks.has(key)) chunks.set(key, []); chunks.get(key).push([x, h + size * (pine ? 0.36 : 0.32), z, size, 0.74 + 0.42 * rnd(), pine]); n++;
  }
  const fill = (c) => { for (const o of [...c.near.children, ...c.far.children]) { o.parent.remove(o); o.geometry?.dispose(); } make(c.near, c.a); c.near.children.forEach((o) => { if (o.userData.foliage) o.userData.leaf = 1; }); make(c.far, c.a, true); };
  const list = [...chunks].map(([key, a]) => { const [i, j] = key.split('|').map(Number), c = { x: (i + 0.5) * S - 600, z: (j + 0.5) * S - 600, near: new Group(), far: new Group(), a }; fill(c); g.add(c.near, c.far); return c; });
  // Yapı yeri: [x, z, yarıçap] dairelerindeki ağaçlar kaldırılır (tünel ağzı ve yolu ağaçsız kalır).
  const cut = (zones) => { for (const c of list) { const left = c.a.filter(([x, , z]) => !zones.some(([a, b, r]) => hypot(x - a, z - b) < r)); if (left.length !== c.a.length) { c.a = left; fill(c); } } };
  // Arazi değişince (seki) ağaçlar yeni zemine oturur.
  const reseat = (zones) => { for (const c of list) { let moved = false; for (const t of c.a) { if (!zones.some(([a, b, r]) => hypot(t[0] - a, t[2] - b) < r)) continue; const y = land.y(t[0], t[2]) + t[3] * (t[5] ? 0.36 : 0.32); if (y !== t[1]) { t[1] = y; moved = true; } } if (moved) fill(c); } };
  return { group: g, count: n, make, cut, reseat, move(p, tier) { for (const c of list) { const nr = hypot(p.x - c.x, p.z - c.z) < [130, 160, 225][tier]; for (const o of c.near.children) if (o.userData.leaf) o.visible = tier > 0; c.near.visible = nr; c.far.visible = !nr; } }, dispose() { g.traverse((o) => o.geometry?.dispose()); } };
}
