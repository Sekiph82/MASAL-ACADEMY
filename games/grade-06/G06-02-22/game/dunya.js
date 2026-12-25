// Elektrik Dedektifi (G06-02-22) — dünya görünümü.
// İKİ KAYNAK:
//  1) "KAYNAK: Hanamori" bölümleri — Hanamori, Copyright (c) 2026 Gokay Aydogan (gokayfem), MIT. Gölgelendiriciler, örneklenmiş ağ çizici,
//     arazi/nehir/yol/ağaç üreteci, ışık-gölge-parıltı geçişleri, yol üzerinde hareket, sentezleyici. Lisans: ./LICENSE-hanamori-MIT.txt
//     Hanamori'nin kendi kaynak notu: rüzgâr, gürültü ve malzeme gölgelendiricileri gokayfem/shader-skills (6b5b79a) ve gokayfem/glsl-studies (fbd8580), MIT.
//     Dövüş akışı da kaynaktandır (sahip kararı 2026-12-24): zincir vuruş, atılma, dönme, Güneş Vuruşu, Dokuz Kuyruk, karşı vuruş, reis kalkanı,
//     kule atışları, vuruş duraksaması, dövüş kamerası ve efektleri. Uyarlanan yerler "MASAL:" notuyla işaretlidir.
//  2) "MASAL" bölümleri — köy, kemer, fener kuleleri, Işıl, Karasis gölgeleri, dokuz kuyruklu Anka bu proje için çizildi. Tapınak, torii, tilki ve oni alınmadı.
// Yalnız durumu gösterir; doğru/yanlış kararı rules.js verir. Ağ isteği yok.
window.makeDunya = function (canvas) {
"use strict";
const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
if (!gl) return null;
// ===== KAYNAK: Hanamori (index.html 68–757) — yardımcılar, gölgelendiriciler, ağ üreteçleri =====
const { PI, sin, cos, atan2, sqrt, pow, abs, min, max, round, floor, hypot, exp } = Math,
  T = PI * 2,
  clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  mix = (a, b, t) => a + (b - a) * t,
  rand = Math.random;
let seed = 11235;
function R(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return mix(a, b, seed / 4294967296);
}
function pick(a) {
  return a[floor(R() * a.length)];
}
const colors = new Map();
function rgb(c) {
  if (typeof c != "number") return c;
  if (!colors.has(c)) colors.set(c, [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]);
  return colors.get(c);
}
function tint(c, a) {
  return rgb(c).map((x) => x * a);
}
function grad(c, d, k) {
  const q = rgb(d);
  return rgb(c).map((x, i) => mix(x, q[i], k));
}
let W,
  H,
  U,
  V,
  D,
  scale,
  cx,
  cz,
  S = 0.647,
  C = Math.sqrt(1 - S * S),
  portrait,
  clock = 0,
  driftX = 0,
  driftY = 0,
  shake = 0,
  flash = 0;
let gW, gH, viewW, viewH;
let cameraZoom = 1,
  cameraDX = 0,
  cameraDY = 0;
const proj = (x, y, z) => [
  U * 0.5 + cameraDX + (x - cx) * scale * cameraZoom,
  V * 0.5 + cameraDY + ((z - cz) * S - y * C) * scale * cameraZoom,
];
function prog(vs, fs) {
  const p = gl.createProgram();
  for (let [kind, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const s = gl.createShader(kind);
    gl.shaderSource(
      s,
      "#version 300 es\nprecision highp float;precision highp int; precision highp sampler2D;\n" + src,
    );
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    for (let s of gl.getAttachedShaders(p)) console.error(gl.getShaderInfoLog(s));
    throw Error(gl.getProgramInfoLog(p));
  }
  const u = { p };
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    let k = gl.getActiveUniform(p, i).name;
    u[k.replace("[0]", "")] = gl.getUniformLocation(p, k);
  }
  return u;
}
const use = (p) => gl.useProgram(p.p);
function attrib(i, n, stride, offset, inst = 0) {
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, offset * 4);
  gl.vertexAttribDivisor(i, inst);
}
function target(w, h, depth = false, linear = true) {
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  function tex(dep) {
    let t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, dep ? gl.DEPTH_COMPONENT24 : gl.RGBA8, w, h);
    for (let a of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, a, linear && !dep ? gl.LINEAR : gl.NEAREST);
    for (let a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      dep ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      t,
      0,
    );
    return t;
  }
  let t = tex(false),
    z = depth ? tex(true) : null;
  return { w, h, f, t, z };
}
function bind(t) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null);
  gl.viewport(0, 0, t ? t.w : W, t ? t.h : H);
}
function free(t) {
  if (t) {
    gl.deleteFramebuffer(t.f);
    gl.deleteTexture(t.t);
    gl.deleteTexture(t.z);
  }
}
function sample(l, t, i = 0) {
  gl.activeTexture(gl.TEXTURE0 + i);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.uniform1i(l, i);
}
const fullVS = `
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*uv-1.,0,1);}`;
const full = () => {
  gl.bindVertexArray(null);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};
const viewGL = `
uniform int biome;
uniform vec4 cam;
uniform vec2 tilt;
uniform float tm;
vec4 project(vec3 p){
 p.xz-=cam.xy;
 return vec4(2.*vec2(p.x,dot(p.yz,vec2(tilt.y,-tilt.x)))/cam.zw,-dot(p.yz,tilt)/40.,1.);
}`;
function camera(p) {
  gl.uniform4f(p.cam, cx, cz, viewW, viewH);
  gl.uniform2f(p.tilt, S, C);
  if (p.biome) gl.uniform1i(p.biome, biome);
  if (p.tm) gl.uniform1f(p.tm, clock);
}
// Shared shader library. Integer lattice hash (shader-skills/hash), filtered gradients.
const noiseGL = `
float hash(vec2 p){
 uvec2 i=uvec2(ivec2(floor(p)));
 uint s=(i.x+i.y*23209u)*747796405u+2891336453u;
 uint v=((s>>((s>>28u)+4u))^s)*277803737u;
 return float(((v>>22u)^v)>>8u)*(1./16777216.);
}
float n2(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fb(vec2 p){return .54*n2(p)+.29*n2(p*2.13+8.)+.17*n2(p*5.17);}
`;
// A style contains its material response, local pigments and final grade.
// M: matte, lacquered metal, lamp, earth, river, blossom, grass, bark, tile, stone, luminous, banner, cascade.
const blossom = {
  paint: {
    red: 0xb74124,
    ruby: 0xa92722,
    beam: 0x54291f,
    wood: 0x392827,
    roof: 0x1c3039,
    edge: 0x37494d,
    gold: 0xc99245,
    cream: 0xf0e0bc,
    ink: 0x11202e,
  },
  surf: `
 vec3 albedo=col;vec2 at=P.xz;float ao=1.,shine=0.;
 if(m==3){
   vec2 p=at;
   float u=fb(p*vec2(1.32,2.64)),n=fb(p*vec2(.41,.56)),grit=n2(p*vec2(4.,13.));
   float d=col.x+.48*(u-.5)+.27*(grit-.5)+.25*(n-.5);
   vec3 soil=vec3(.88,.77,.56),mid=vec3(.64,.674,.354),dark=vec3(.16,.36,.26);
   if(biome==1){soil=vec3(.79,.753,.57);mid=vec3(.55,.71,.41);dark=vec3(.05,.34,.34);}
   if(biome==2){soil=vec3(.97,.721,.443);mid=vec3(.805,.48,.157);dark=vec3(.441,.197,.157);}
   if(biome==3){soil=vec3(.64,.758,.79);mid=vec3(.935,.976,.99);dark=vec3(.42,.58,.65);}
   if(biome==4){soil=vec3(.64,.435,.344);mid=vec3(.45,.244,.21);dark=vec3(.144,.13,.17);}
   if(biome==5){soil=vec3(.61,.631,.658);mid=vec3(.372,.436,.548);dark=vec3(.08,.19,.27);}
   float path=1.-smoothstep(1.5,1.98,d);
   vec3 meadow=mix(dark,mid,smoothstep(.055,.886,.54*n+.6*u+.205*grit-.055));
   meadow*=.85+.17*smoothstep(.3,.52,n*.7+u*.6);
   vec3 lane=soil*(.934+.103*(u-.5)+.077*(n-.5)+.049*(grit-.5));
   lane*=1.-.082*smoothstep(.86,1.66,d);
   albedo=mix(meadow,lane,path);
   ao=.23+.77*col.z;
   albedo=mix(albedo,vec3(.27,.29,.246),smoothstep(.07,.51,-P.y));
 }
 if(m==4){
   float beach=1.-smoothstep(.19,1.85,abs(col.y));
   albedo=mix(vec3(.102,.372,.42),vec3(.36,.762,.718),beach*.67+fb(at*1.4)*.41);
   if(biome==4)albedo=mix(vec3(.8,.22,.07),vec3(1.,.75,.18),beach);
 }
 if(m==1)shine=.37;
 if(m==8){albedo*=.85+.28*n2(at*vec2(9.,1.));shine=.06;}
 if(m==9)albedo*=.8+.31*fb((P.xy+vec2(-P.z,P.z*.25))*vec2(1.4,9.));
 if(m==7)albedo*=.926+.139*fb(vec2((P.x+P.z)*17.,P.y*2.));
 if(m==5||m==6){
  float w=fb((P.xy+P.zy*.74)*7.);
  albedo*=.84+.28*w;
 }
`,
  shade: `
 vec3 L=normalize(vec3(-.69,1.,-.83));
 vec3 V=vec3(0.,tilt);
 float nl=dot(N,L),up=.5+.5*N.y;
 float face=smoothstep(-.18,.0,nl)*.46+max(0.,nl)*.54;
 if(m==5||m==6)face=.47+.48*nl;
 float rim=1.-clamp(dot(N,V),0.,1.);
 float light=face*shadow;
 vec3 sky=mix(vec3(.38,.28,.28),vec3(.656,.742,.82),up);
 vec3 sun=vec3(.514,.37,.212);
 if(biome==3){sun=vec3(.485,.416,.34);}
 if(biome==5){sky*=vec3(.58,.61,.81);sun=vec3(.52,.59,.66);}
 if(biome==4){sky*=vec3(.79,.69,.72);sun=vec3(.9,.38,.098);}
 vec3 lit=albedo*(sky+sun*light);
 lit+=vec3(.031,.052,.069)*(1.-light);
 if(m==5)lit=albedo*(vec3(.98,.95,.942)+vec3(.135,.113,.086)*light-vec3(.123,.087,.042)*(1.-shadow))+vec3(.028,.022,.025);
 if(m==6)lit=albedo*(sky*.84+sun*(.29+.94*light))+vec3(.022,.041,.045);
 if(m==1||m==8)lit+=vec3(1.,.868,.622)*pow(max(0.,dot(N,normalize(V+L))),35.)*shine*shadow;
 if(m==4)lit=mix(lit,albedo,.51);
 if(!activeModels){
  if(biome==3&&m!=3&&m!=4&&m!=10&&m!=2&&P.y>.29)lit=mix(lit,vec3(.95,.96,.98)*(.76+.24*shadow),smoothstep(.47,.89,N.y+(.5-fb(P.xz*5.))*.33)*.9);
  if(m==3||m==6||m==9)lit*=1.-.138*smoothstep(.43,.81,fb(P.xz*.49+vec2(.34,2.43)));
  lit+=lamp*vec3(1.,.513,.18)*.23;
 }else{
  lit=mix(lit,albedo*(vec3(.75,.72,.73)+sun*face),.61);
  lit+=vec3(.28,.217,.137)*rim*rim*max(-N.x,0.);
 }
 lit*=ao;
 if(m==10||m==2)lit=albedo;
 if(m==18){
   float f=.5+.5*sin(5.*P.y+6.*P.x+3.*P.z-10.*tm);
   lit=albedo*(.61+.33*face+.065*f)+vec3(.013,.039,.053);
   lit+=vec3(.27,.53,.48)*rim*rim;
 }
 if(m==12)lit=mix(lit,vec3(.75,.902,.872),.72);
 if(role==13||role==14){
   lit*=.84+.177*smoothstep(.0,.39,dot(N,V));
   if(role==13)lit+=vec3(.084,.058,.016)*rim;
 }
 if(role==15)lit=albedo*(.875+.25*face);
 if(!activeModels){
  vec3 haze=biome==5?vec3(.38,.49,.63):biome==4?vec3(.94,.51,.32):vec3(.992,.867,.68);
  lit=mix(lit,haze,.43*smoothstep(4.1,12.6,-P.z));
  lit=mix(lit,vec3(.024,.111,.148),.73*smoothstep(8.1,15.,P.z));
 }

 // Upper 4 bits identify the material and the lower 4 bits carry its snow exposure.
 outColor=vec4(lit,(16.*float(role>0?role:m)+floor(15.*clamp(N.y,0.,1.)+.5))/255.);
`,
  grade: `
 float v=dot(q,q);
 c=mix(c,vec3(.027,.105,.146),.117*smoothstep(.8,2.,v));
 c*=1.-.082*smoothstep(.84,2.,v);
 c=(c-.44)*1.047+.441;
 c+=vec3(.01,.015,.015);
 c+=.027*(fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))-.5);
`,
};
const style = blossom,
  paint = style.paint;
const sunGL = `
vec4 sun(vec3 p){
 return vec4((p.xz+p.y*vec2(.69,.83))/24.,-p.y/18.,1.);
}`;
const instGL = `
layout(location=0) in vec3 pos;
layout(location=1) in vec3 nor;
layout(location=2) in vec3 ip;
layout(location=3) in vec3 ax;
layout(location=4) in vec3 ay;
layout(location=5) in vec3 az;
layout(location=6) in vec4 dye;
`;
const shadowProg = prog(
  instGL +
    sunGL +
    `
void main(){gl_Position=sun(ip+mat3(ax,ay,az)*pos);}
`,
  `out vec4 o;void main(){o=vec4(1.);}`,
);
const windGL = `
/* glsl-studies/common/wind.glsl — spring response to a periodic gust */
float harmonic(float phase,float n){
 float ratio=n/3.35,a=1.-ratio*ratio,b=.48*ratio;
 return (a*cos(n*phase)+b*sin(n*phase))/(a*a+b*b);
}
float gust(float w){return (35.-56.*harmonic(w,1.)+28.*harmonic(w,2.)-8.*harmonic(w,3.)+harmonic(w,4.))/128.;}
`;
const horizon = prog(
  fullVS,
  viewGL +
    noiseGL +
    `
in vec2 uv;out vec4 o;
float fp(vec2 p){return .66*fb(p)+.24*fb(p*5.1)+.1*fb(p*23.);}
void main(){
 vec2 p=vec2((uv.x-.5)*cam.z/cam.w,1.-uv.y);
 float x=p.x,y=p.y;
 vec3 paper=vec3(1.,.93,.799),top=vec3(.842,.826,.702),hills=vec3(.093,.273,.302),sun=vec3(1.,.521,.258);
 if(biome==1){top=vec3(.66,.79,.756);paper=vec3(.908,.939,.813);hills=vec3(.065,.297,.267);}
 if(biome==2){paper=vec3(1.,.861,.621);hills=vec3(.296,.19,.235);top=vec3(.95,.62,.46);}
 if(biome==3){paper=vec3(.928,.967,1.);hills=vec3(.154,.269,.4);top=vec3(.617,.8,.861);}
 if(biome==4){paper=vec3(1.,.638,.378);top=vec3(.746,.32,.207);hills=vec3(.2,.134,.213);sun=vec3(1.,.866,.357);}
 if(biome==5){paper=vec3(.547,.652,.802);top=vec3(.149,.242,.412);hills=vec3(.052,.105,.198);sun=vec3(.978,.939,.818);}
 float d=length(p-vec2((biome==1||biome==3||biome==5?.121:-.126)*min(1.,1.42*cam.z/cam.w),biome==5?.134:.156));
 vec3 c=mix(top,paper,smoothstep(-.04,.18,y+.09*(fb(p*9.)-.3)));
 c=mix(c,sun,(1.-smoothstep(.056,.057,d))*.89+.08*exp(-d*5.6));
 float cloud=fp(p*vec2(4.5,62.));
 c=mix(c,paper,smoothstep(.46,.74,cloud)*.82);
 for(int i=0;i<6;i++){
  float u=float(i),j=x+u*26.;
  float rough=fp(vec2(j*5.,u*7.4));
  float h=.109+u*.047+.28*(rough-.38)+.005*n2(p*237.);
  h-=smoothstep(.25,.91,abs(x))*.1;
  h+=.027*cos(float(biome)*1.79+u)+.031*(1.-smoothstep(.03,.2,abs(x-.061)));
  float ridge=fp(vec2(j*31.+p.y*5.,p.y*2.6));
  float mask=y-h+.009*(ridge-.5);
  float fade=.17+u*.117-.12*ridge+.071*smoothstep(.57,.89,ridge);
  vec3 color=mix(paper,hills,fade);
  color=mix(color,paper,smoothstep(-.03,.182,mask)*.79);
  c=mix(c,color,smoothstep(-.0011,.0007,mask));
 }
 if(biome==5)c+=vec3(.84)*step(.996,hash(p*351.))*(1.-smoothstep(.02,.2,y));
 o=vec4(c,0.);
}`,
);

const world = prog(
  instGL +
    viewGL +
    windGL +
    `
uniform vec3 lights[36];uniform int count;
out vec3 P,normal,col;out float lamp;flat out int category;flat out int role;
void main(){
 int m=int(dye.a)&63;category=m;role=int(dye.a)>>6;col=dye.rgb;
 P=ip+mat3(ax,ay,az)*pos;
 normal=normalize(ax*(nor.x/dot(ax,ax))+ay*(nor.y/dot(ay,ay))+az*(nor.z/dot(az,az)));
 if(m==3||m==4){col=nor;normal=vec3(0,1,0);}
 if(m==11){
  float w=tm*1.57-ip.x*.55-ip.z*.22;
  P.xz+=vec2(.18,.09)*(.18+gust(w))*(.5-pos.y)*(.5-pos.y);
 }
 lamp=0.;
 for(int i=0;i<36;i++){
  if(i>=count)break;
  vec3 v=lights[i]-P;float a=max(0.,1.-dot(v,v)*.159);
  lamp+=a*a*(.12+.36*max(0.,dot(normal,v)*inversesqrt(.025+dot(v,v))));
 }
 gl_Position=project(P);if(m>=32)gl_Position.z-=.066;
}
`,
  viewGL +
    sunGL +
    noiseGL +
    `
uniform sampler2D shadowMap; uniform bool activeModels;
in vec3 P,normal,col;in float lamp;flat in int category;flat in int role;out vec4 outColor;
float sunShadow(vec3 N){
 vec3 a=sun(P+.025*N).xyz*.5+.5;
 float accum=0.;
 vec2 r=vec2(.00153,.00079);
 for(int i=0;i<12;i++){
   vec2 dx=r*sqrt(float(i)+.3)*.48;
   accum+=step(a.z-.0016,texture(shadowMap,a.xy+dx).r);
   r=mat2(-.7374,.6755,-.6755,-.7374)*r;
 }
 return accum/12.;
}
void main(){
 if(activeModels&&role==12){ivec2 px=ivec2(gl_FragCoord.xy)&1;if(px.x==px.y)discard;}
 vec3 N=normalize(normal);
 int id=category;bool fox=id>=32;
 int m=fox?id-32:id;
 float shadow=sunShadow(N);
 ${style.surf}
 ${style.shade}
}`,
);
const occlusion = prog(
  fullVS,
  `
uniform sampler2D pic,depth;
uniform vec2 span;uniform float slope;
in vec2 uv;out vec4 o;
void main(){
 float z=texture(depth,uv).r;
 vec3 c=texture(pic,uv).rgb;
 float a=0.;vec2 r=vec2(.82,.57);
 for(int i=0;i<24;i++){
  float t=(float(i)+.5)/24.;
  vec2 d=r*(.044+.73*t*t);
  float gap=(z-texture(depth,uv+d/span).r)*80.+d.y*slope;
  a+=smoothstep(.015,.12,gap)*(1.-smoothstep(.57,2.5,gap))*(1.-t*.33);
  r=mat2(-.7374,.6755,-.6755,-.7374)*r;
 }
 o=vec4(c*max(vec3(.41,.43,.49),1.-a*vec3(.044,.043,.036)),texture(pic,uv).a);
}`,
);
// Animated pool reflections and waterfall, composited with the cached static depth.
const backdrop = prog(
  fullVS,
  viewGL +
    noiseGL +
    `
uniform sampler2D pic,depth;
uniform vec3 falls;uniform sampler2D actorShadows;
in vec2 uv;out vec4 o;
void main(){
 float z=texture(depth,uv).r;gl_FragDepth=z;
 vec3 c=texture(pic,uv).rgb;
 vec2 xy=(uv-.5)*cam.zw;
 float y=xy.y*tilt.y+(.5-z)*80.*tilt.x;
 vec2 p=vec2(xy.x,(-xy.y+y*tilt.y)/tilt.x)+cam.xy;
 if(z>.9999){o=vec4(c,0.);return;}
 if(abs(y+.62)<.008){
  vec2 s=p*vec2(1.55,6.);
  float n=n2(s-vec2(.4,.78)*tm),b=n2(s*2.75+vec2(.73,-1.27)*tm);
  float h=.60*n+.40*b;
  float edge=length((p-falls.xy)*vec2(.72,1));
  float f=1.-smoothstep(.55,2.2,edge);
  vec2 off=vec2(.14*(n-.5),.6+.65*h);
  vec3 refl=texture(pic,uv+off/cam.zw).rgb;
  c=mix(c,refl,.28);
  c+=vec3(.38,.72,.79)*(smoothstep(.72,.81,h)*.67+.14*n);
  c+=vec3(.18,.54,.6)*f*(.36+h*.45+.36*sin(edge*17.-tm*5.+n));
   if(biome==4)c=mix(vec3(.65,.054,.01),vec3(1.,.73,.005),smoothstep(.31,.76,h));
 }else if(abs(p.y-falls.y)<.055&&abs(p.x-falls.x)<falls.z&&y<4.7){
  float w=n2(vec2(p.x*15.,y*1.8+tm*4.));
  c+=vec3(.39,.5,.57)*w*w;
 }
 if(y<.555){
   vec2 d=vec2(1.)/vec2(textureSize(actorShadows,0));
   float sh=.43*texture(actorShadows,uv).x;
   sh+=.1425*(texture(actorShadows,uv+d).x+texture(actorShadows,uv-d).x+texture(actorShadows,uv+vec2(d.x,-d.y)).x+texture(actorShadows,uv+vec2(-d.x,d.y)).x);
   c=mix(c,c*vec3(.51,.62,.739)+vec3(.013,.018,.02),sh);
 }
 vec2 a=p-vec2(.22*tm,0.);
 float b=n2(a*.48)+.33*n2(a*1.6);
 float cloud=smoothstep(.66,1.05,b);
 float edge=smoothstep(3.,9.,abs(p.x)+.52*p.y);
 c*=1.-.137*edge*cloud;
 c+=vec3(.086,.063,.027)*(1.-smoothstep(-7.,4.,p.y))*smoothstep(.49,.88,n2(vec2(.235*p.x-.158*p.y+.036*tm,1.)));
 
 ivec2 size=textureSize(pic,0);o=vec4(c,texelFetch(pic,ivec2(uv*vec2(size)),0).a);
}`,
);
const filterBloom = prog(
  fullVS,
  `
uniform sampler2D pic;uniform vec2 delta;uniform int phase;
in vec2 uv;out vec4 o;
void main(){
 vec3 c=vec3(0.);
 if(phase==0){
  for(int i=0;i<4;i++){
   vec3 a=texture(pic,uv+(vec2(i%2,i/2)-.5)*delta*2.).rgb;
   c+=a*(smoothstep(.74,1.,dot(a,vec3(.54,.35,.11))))*.25;
  }
 }else{
  c=.227027*texture(pic,uv).rgb;
  for(int i=1;i<=3;i++){
   vec2 v=delta*(float(i)*2.-.6);
   c+=(texture(pic,uv+v).rgb+texture(pic,uv-v).rgb)*(i==1?.28:i==2?.094:.0125);
  }
 }
 o=vec4(c,1);
}`,
);
const finish = prog(
  fullVS,
  `
uniform sampler2D pic,bloom;uniform vec2 shift,dx;uniform float flash,gloom;uniform vec4 tracking;
in vec2 uv;out vec4 o;
vec3 cubic(vec2 p){
 vec2 n=vec2(textureSize(pic,0)),x=p*n-.5,f=fract(x);x-=f;
 vec2 g=1.-f,a=g*g*g/6.,d=f*f*f/6.,b=2./3.-.5*f*f*(2.-f),e=1.-a-b-d,s=a+b,t=e+d;
 vec2 u=(x-.5+b/s)/n,v=(x+1.5+d/t)/n;
 return (texture(pic,vec2(u.x,u.y)).rgb*s.x+texture(pic,vec2(v.x,u.y)).rgb*t.x)*s.y+(texture(pic,vec2(u.x,v.y)).rgb*s.x+texture(pic,vec2(v.x,v.y)).rgb*t.x)*t.y;
}
// Kenar boyunca yumuşatma: basamaklı çizgiyi eğim yönünde değil, çizgi yönünde ortalar.
vec3 edgeSmooth(vec2 p){
 const vec3 l=vec3(.35,.5,.15);vec2 e=dx*.9;
 float a=dot(texture(pic,p+vec2(-e.x,-e.y)).rgb,l),b=dot(texture(pic,p+vec2(e.x,-e.y)).rgb,l),c=dot(texture(pic,p+vec2(-e.x,e.y)).rgb,l),d=dot(texture(pic,p+e).rgb,l);
 vec2 g=vec2(b+d-a-c,c+d-a-b);float k=length(g);vec3 m=cubic(p);
 if(k<.03)return m;
 vec2 t=vec2(-g.y,g.x)/k*dx;
 return mix(m,m*.28+(cubic(p+t*1.1)+cubic(p-t*1.1))*.22+(cubic(p+t*2.3)+cubic(p-t*2.3))*.14,smoothstep(.03,.12,k));
}
void main(){
 vec2 q=uv*2.-1.,p=(uv-.5-tracking.xy)/tracking.z+.5+shift;
 vec3 c=texture(pic,p).rgb;
 float near=smoothstep(1.28,1.55,tracking.z);
 float blur=smoothstep(.67,1.23,-q.y+.22*q.x*q.x);
 vec2 d=dx*(.59+blur*3.72);
 vec3 around=texture(pic,p+vec2(d.x,d.y)).rgb+texture(pic,p+vec2(-d.x,d.y)).rgb+texture(pic,p+vec2(-d.x,-d.y)).rgb+texture(pic,p+vec2(d.x,-d.y)).rgb;
 c=mix(c,around*.25,.57+.24*blur);
 if(near>0.)c=mix(c,edgeSmooth(p),near); // MASAL: çanta açıkken büyütülen görüntü kare kare görünmesin
 float role=floor(texture(pic,p).a*15.94);
 if(role==13.||role==14.){
  vec2 k=dx*1.048;
  vec4 n=vec4(texture(pic,p+k).a,texture(pic,p-k).a,texture(pic,p+vec2(-k.x,k.y)).a,texture(pic,p+vec2(k.x,-k.y)).a);
  float w=dot(step(vec4(.54),abs(floor(n*15.94)-role)),vec4(.25));
  c=mix(c,vec3(.065,.091,.128),w*(.79-.62*near));
 }
 c+=texture(bloom,p).rgb*vec3(.067,.064,.047);
 ${style.grade}
 float keepLight=smoothstep(.55,.95,max(c.r,c.g));
 c=mix(c,c*vec3(.44,.5,.74)+vec3(.004,.006,.022),gloom*(1.-keepLight));
 c+=flash*vec3(.5,.035,.01)*smoothstep(.2,1.45,dot(q,q));
 ivec2 extent=textureSize(pic,0);
 o=vec4(c,texelFetch(pic,clamp(ivec2(p*vec2(extent)),ivec2(0),extent-1),0).a);
}`,
);
// Procedural unit meshes. One instanced submission per mesh family.
const meshes = {};
let list = [];
function tri(a, b, c, n) {
  if (!n) {
    const u = b.map((v, i) => v - a[i]),
      v = c.map((v, i) => v - a[i]);
    n = [u[1] * v[2] - v[1] * u[2], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  }
  for (const p of [a, b, c]) list.push(...p, ...n);
}
function quad(a, b, c, d, n) {
  tri(a, b, c, n);
  tri(a, c, d, n);
}
function mesh(name) {
  let old = meshes[name];
  if (old) {
    gl.deleteBuffer(old.buf);
    gl.deleteBuffer(old.ins);
    gl.deleteVertexArray(old.vao);
  }
  let vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  let buf = gl.createBuffer(),
    ins = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW);
  attrib(0, 3, 6, 0);
  attrib(1, 3, 6, 3);
  gl.bindBuffer(gl.ARRAY_BUFFER, ins);
  for (let i = 0; i < 5; i++) attrib(2 + i, i == 4 ? 4 : 3, 16, i * 3, 1);
  meshes[name] = { vao, buf, ins, n: list.length / 6, data: new Float32Array(16 * 64), len: 0 };
  list = [];
}
function prism(name, n, t, rot = 0) {
  const point = (i, y, r) => [r * sin(((i + rot) * T) / n), y, r * cos(((i + rot) * T) / n)];
  for (let i = 0; i < n; i++) {
    let a = point(i, -0.5, 1),
      b = point(i + 1, -0.5, 1),
      c = point(i + 1, 0.5, t),
      d = point(i, 0.5, t);
    tri([0, -0.5, 0], b, a, [0, -1, 0]);
    tri([0, 0.5, 0], c, d, [0, 1, 0]);
    quad(a, b, c, d, [sin(((i + 0.5 + rot) * T) / n), 1 - t, cos(((i + 0.5 + rot) * T) / n)]);
  }
  mesh(name);
}
prism("box", 4, 1, 0.5);
prism("cyl", 16, 1);
prism("pole", 8, 1);
prism("peak", 8, 0.025);
prism("urn", 10, 0.68);
prism("block", 4, 0.8, 0.5);
prism("hipped", 4, 0.4, 0.5);
prism("lampglass", 8, 1.22);
for (let [name, n, h, smooth] of [
  ["orb", 12, 8, 1],
  ["gem", 7, 5, 0],
  ["bud", 5, 3, 1],
  ["rock", 8, 5, 0],
]) {
  function point(i, j) {
    let a = (i * T) / n + 0.32 * (j % 2),
      b = (j / h - 0.5) * PI,
      k = name == "rock" ? 1 + 0.13 * sin((i % n) * 32 + j * 9) : 1;
    let r = cos(b) * k;
    return [sin(a) * r, sin(b) * k, cos(a) * r];
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < h; j++) {
      let a = point(i, j),
        b = point(i + 1, j),
        c = point(i + 1, j + 1),
        d = point(i, j + 1);
      if (smooth) {
        for (let p of [a, b, d, d, b, c]) list.push(...p, ...p);
      } else {
        if (j > 0) tri(a, b, d);
        if (j < h - 1) tri(d, b, c);
      }
    }
  mesh(name);
}
tri([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.3, 0.5, 0.36], [0, 1, 0.3]);
mesh("leaf");
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
let basis = I;
function local(x, y, z, a = 0, s = 1, fn) {
  const b = basis,
    h = cos(a) * s,
    k = sin(a) * s;
  let m = new Array(12);
  for (let i = 0; i < 3; i++) {
    m[i] = h * b[i] - k * b[6 + i];
    m[i + 3] = s * b[i + 3];
    m[i + 6] = k * b[i] + h * b[6 + i];
    m[i + 9] = b[9 + i] + x * b[i] + y * b[i + 3] + z * b[i + 6];
  }
  basis = m;
  fn();
  basis = b;
}
let whiteHit = 0,
  layer = 0;
let artRole = 0;
function put(name, x, y, z, w, h, d, c, m = 0, a = 0, l = 0, r = 0) {
  const mesh = meshes[name],
    i = mesh.len;
  let f = mesh.data;
  if (i == f.length) {
    let t = new Float32Array(f.length * 2);
    t.set(f);
    f = mesh.data = t;
  }
  const b = basis,
    cs = cos(a),
    sn = sin(a),
    cr = cos(r),
    sr = sin(r),
    cl = cos(l),
    sl = sin(l);
  for (let j = 0; j < 3; j++) {
    const X = b[j] * cs - b[6 + j] * sn,
      Z = b[j] * sn + b[6 + j] * cs,
      Y = b[j + 3],
      v = Y * cl + Z * sl;
    f[i + j] = b[9 + j] + b[j] * x + b[3 + j] * y + b[6 + j] * z;
    f[i + 3 + j] = (X * cr + v * sr) * w;
    f[i + 6 + j] = (v * cr - X * sr) * h;
    f[i + 9 + j] = (Z * cl - Y * sl) * d;
  }
  c = rgb(c);
  f[i + 12] = c[0] + whiteHit;
  f[i + 13] = c[1] + whiteHit;
  f[i + 14] = c[2] + whiteHit;
  f[i + 15] = m + layer + artRole * 64;
  mesh.len = i + 16;
}
function box(x, y, z, w, h, d, c, m, a, l, r) {
  put("box", x, y, z, w * 0.707107, h, d * 0.707107, c, m, a, l, r);
}
function cyl(x, y, z, w, h, c, m = 0, name = "cyl", a = 0, l = 0, r = 0) {
  put(name, x, y, z, w, h, w, c, m, a, l, r);
}
function ball(x, y, z, w, h, d, c, m = 0, a = 0, l = 0, r = 0, name = "orb") {
  put(name, x, y, z, w, h, d, c, m, a, l, r);
}
function rod(x, y, z, X, Y, Z, w, c, m = 0, type = "pole") {
  const dx = X - x,
    dz = Z - z,
    dy = Y - y;
  cyl(
    (x + X) / 2,
    (y + Y) / 2,
    (z + Z) / 2,
    w,
    hypot(dx, dy, dz),
    c,
    m,
    type,
    atan2(dx, dz),
    atan2(hypot(dx, dz), dy),
  );
}
function upload() {
  for (const { ins, data, len } of Object.values(meshes))
    if (len) {
      gl.bindBuffer(gl.ARRAY_BUFFER, ins);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW, 0, len);
    }
}
function drawMeshes(bake = false) {
  for (let [key, m] of Object.entries(meshes))
    if (m.len && (!bake || !["land", "pool", "leaf"].includes(key))) {
      gl.bindVertexArray(m.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, m.len / 16);
    }
}
function clearMeshes() {
  for (const m of Object.values(meshes)) m.len = 0;
}


// ===== KAYNAK: Hanamori (1655–1965) — yol eğrisi, nehir, arazi, taş ve fener ağları =====
let path = [], total = 0, keepX, keepZ, startX, startZ, fallsX, fallsZ, glows = [], lamps = [], flags = [], trees = [], tufts = [];
let startS = 0, minS = 0, maxS = 0, bridgeX, bridgeZ, riverSide, bridgeS;
const halfLane = 1.17;
function layout(tall) {
  portrait = tall;
  const nodes = tall ? current().tall : current().wide;
  const goal = nodes[nodes.length - 1];
  keepX = goal[0];
  keepZ = goal[1] - 1.34;
  path = [];
  total = 0;
  let last;
  const interp = (a, b, c, d, t) =>
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  for (let i = 0; i < nodes.length - 1; i++) {
    let [a, b, c, d] = [
      nodes[max(0, i - 1)],
      nodes[i],
      nodes[i + 1],
      nodes[min(i + 2, nodes.length - 1)],
    ];
    for (let j = 0; j <= (i === nodes.length - 2 ? 28 : 27); j++) {
      let x = interp(a[0], b[0], c[0], d[0], j / 28),
        z = interp(a[1], b[1], c[1], d[1], j / 28);
      if (last) total += hypot(x - last.x, z - last.z);
      path.push((last = { x, z, s: total }));
    }
  }
  for (let i = 0; i < path.length; i++) {
    let a = path[max(0, i - 2)],
      b = path[min(path.length - 1, i + 2)],
      k = 1 / hypot(b.x - a.x, b.z - a.z);
    path[i].ux = (b.x - a.x) * k;
    path[i].uz = (b.z - a.z) * k;
  }
  riverSide = Math.sign(nodes[0][0]);
  bridgeX = riverSide * (portrait ? 5.84 : 9.78);
  bridgeZ = nodes[0][1];
  bridgeS = abs(nodes[0][0] - bridgeX);
  minS = bridgeS + (portrait ? 0.32 : 0.03);
  maxS = total - 1.13;
  [fallsX, fallsZ] = [river(-8.3), -8.3];
  let choices = tall ? current().high : current().sites;
  let placed = [];
  for (let [i, [xx, zz]] of choices.entries()) {
    let best = -Infinity,
      place;
    // Reserve a clear disk on dry ground around each foundation.
    for (let j = 0; j < 500; j++) {
      let a = 2.399963 * j,
        r = 0.161 * sqrt(j),
        x = xx + r * cos(a),
        z = zz + r * sin(a);
      if (abs(x) > (tall ? 5.88 : 10.15) || z > (tall ? 8.21 : 6.04) || z < (tall ? -3.05 : -3.7))
        continue;
      let t = snapLane(x, z),
        d = dist2point(x, z, route(t.s)),
        spacing = placed.reduce((v, b) => min(v, dist2point(x, z, b)), 20);
      let score =
        -r * 0.61 -
        abs(d - 3.16) -
        13 * max(0, 2.91 - d) -
        9 * max(0, 2.72 - spacing) -
        7 * max(0, 1.35 - bank(x, z)) -
        9 * max(0, 3.52 - hypot(x - keepX, z - keepZ));
      if (score > best) {
        best = score;
        place = { x, z, station: t.s, l: clamp(t.l, -0.88, 0.88) };
      }
    }
    placed.push({
      ...place,
      cost: 1,
    });
  }
  pads = placed;
  for (let dir of [-1, 1]) {
    const key = dir === 1 ? "positive" : "negative";
    for (let j = 0; j < path.length; j++) {
      let p = path[j],
        a = path[max(j - 1, 0)],
        b = path[min(j + 1, path.length - 1)];
      const turn = (dir * (a.ux * b.uz - a.uz * b.ux)) / (b.s - a.s);
      let half = min(halfLane, 0.74 / max(0.01, turn));
      for (let t of [...pads, { x: keepX, z: keepZ }]) {
        let x = t.x - p.x,
          z = t.z - p.z;
        let f = p.ux * x + p.uz * z,
          d = dir * (p.ux * z - p.uz * x);
        let safe = t.cost ? 1.725 : 2.286;
        if (abs(f) < safe && d > 0) half = min(half, max(0, d - sqrt(safe * safe - f * f)));
      }
      p[key] = half;
    }
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      b[key] = min(b[key], a[key] + 0.56 * (b.s - a.s));
    }
    for (let i = path.length - 2; i >= 0; i--) {
      const a = path[i],
        b = path[i + 1];
      a[key] = min(a[key], b[key] + 0.56 * (b.s - a.s));
    }
  }
  let score = -1e6;
  for (let j = 28; j < 80; j++) {
    let at = mix(minS, maxS, j / 100),
      v = route(at);
    const k =
      v.z * 0.31 - abs(v.x) * 0.38 - abs(j - 55) * 0.02 - 6 * max(0, 2.13 - distancePad(v.x, v.z - 1.6));
    if (k > score) {
      startS = at;
      score = k;
    }
  }
  let v = route(startS);
  startX = v.x;
  startZ = v.z;
}
function dist2point(x, z, b) {
  return hypot(b.x - x, b.z - z);
}
function route(s, lane = 0, restrict = false) {
  let lo = 1,
    hi = path.length - 1;
  while (lo < hi) {
    let mid = (lo + hi) >> 1;
    if (path[mid].s < s) lo = mid + 1;
    else hi = mid;
  }
  const b = path[lo],
    a = path[lo - 1],
    t = (s - a.s) / (b.s - a.s);
  let tx = mix(a.ux, b.ux, t),
    tz = mix(a.uz, b.uz, t),
    k = 1 / hypot(tx, tz);
  tx *= k;
  tz *= k;
  if (restrict) lane = clamp(lane, -mix(a.negative, b.negative, t), mix(a.positive, b.positive, t));
  return {
    offset: lane,
    x: mix(a.x, b.x, t) - tz * lane,
    z: mix(a.z, b.z, t) + tx * lane,
    a: atan2(tx, tz),
    tx,
    tz,
  };
}
function snapLane(x, z) {
  let best = Infinity,
    at = minS;
  for (let i = 1; i < path.length; i++) {
    let a = path[i - 1],
      b = path[i];
    if (b.s < minS || a.s > maxS) continue;
    let dx = b.x - a.x,
      dz = b.z - a.z;
    let t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz));
    let d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (d < best) {
      best = d;
      at = mix(a.s, b.s, t);
    }
  }
  at = clamp(at, minS, maxS);
  let a = route(at);
  return { s: at, l: (z - a.z) * a.tx - (x - a.x) * a.tz };
}
function lanePoint(s, l) {
  s = clamp(s, minS, maxS);
  l = clamp(l, -halfLane, halfLane);
  let v = route(s, l, true);
  return { s, l: v.offset, x: v.x, z: v.z };
}
function placeHero(s, l) {
  Object.assign(hero, lanePoint(s, l));
}
function limitArena(x, z) {
  const a = snapLane(x, z);
  return lanePoint(a.s, a.l);
}
function road(x, z) {
  let d = 1e4;
  for (let i = 0; i < path.length; i += 2) {
    let a = x - path[i].x,
      b = z - path[i].z;
    d = min(d, a * a + b * b);
  }
  return min(sqrt(d), hypot(keepX - x, keepZ - z) - 0.55);
}
function river(z) {
  let u = z - bridgeZ;
  return (
    bridgeX + riverSide * (0.43 * sin(0.7 * u) + 0.77 * sin(0.4 * u) + 0.67 * smoothCurve(abs(u) / 5))
  );
}
function smoothCurve(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
function bank(x, z) {
  let u = z - bridgeZ;
  let width = 1.52 + 0.18 * cos(u * 1.38) + 0.33 * smoothCurve(abs(u) / 5);
  return max(
    2.68 - road(x, z) - max(0, 2.54 - abs(x - bridgeX)) * 2.25,
    abs(x - river(z)) - width + 0.085 * sin(x * 4.1 + z * 2) + 0.065 * cos(x * 2 - z * 3.6),
    2.82 - abs(x - keepX) - max(0, abs(z - keepZ) - 1.72),
  );
}

function brink(x) {
  return (
    (portrait ? -8.92 : -6.156) +
    0.53 * sin(0.71 * x) +
    0.32 * cos(0.84 * x) +
    0.17 * cos(2.69 * x) -
    2.21 * clamp(1 - abs(x - keepX) / 4.06)
  );
}
function terra(x, z) {
  return z > brink(x) && abs(x) < 19.65;
}
function altitude(x, z) {
  let v = bank(x, z);
  return -min(1.1, max(0.0, -v * 1.85)) + 0.014 * sin(x * 2 + z) * clamp(road(x, z) - 2);
}
function distancePad(x, z) {
  let d = 100;
  for (let p of pads) d = min(d, (p.x - x) ** 2 + (p.z - z) ** 2);
  return sqrt(d);
}
function land() {
  let pts = [],
    N = 261,
    M = 216;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= M; j++) {
      let x = (i / N - 0.5) * 48,
        z = (j / M - 0.5) * 42,
        y = altitude(x, z),
        d = road(x, z),
        b = bank(x, z);
      let shade =
        1 - 0.12 * clamp(1 - b) - 0.4 * clamp(1.65 - distancePad(x, z)) - 0.27 * clamp((d - 2) * 0.5);
      pts.push([x, y, z, d, b, shade]);
    }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      let k = i * (M + 1) + j;
      if (!terra(pts[k][0], pts[k][2])) continue;
      for (let u of [k, k + 1, k + M + 1, k + 1, k + M + 1, k + M + 2]) list.push(...pts[u]);
    }
  mesh("land");
  put("land", 0, 0, 0, 1, 1, 1, 0, 3);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      let k = i * (M + 1) + j;
      if (!terra(pts[k][0], pts[k][2]) || pts[k][4] > 0.85) continue;
      for (let u of [k, k + 1, k + M + 1, k + 1, k + M + 1, k + M + 2]) {
        let p = pts[u];
        list.push(p[0], -0.62, p[2], 0, p[4], 0);
      }
    }
  mesh("pool");
  put("pool", 0, 0, 0, 1, 1, 1, 0, 4);
}
const { red, ruby, beam, wood, roof, edge, gold, cream, ink } = paint;
const slate = [0x53607a, 0x647482, 0x556179, 0x50657b, 0x46516a, 0x697482],
  moss = [0x668936, 0x8a9d3a, 0x357349, 0x428448, 0x36764b, 0x82a942];
function rock(x, y, z, w, h, d, green = true) {
  let a = R(0, T);
  put("rock", x, y, z, w, h, d, pick(slate), 9, a, R(-0.14, 0.14), R(-0.2, 0.2));
  if (green) put("gem", x, y + h * 0.74, z, w * 0.86, h * 0.32, d * 0.87, pick(moss), 6, a);
}
function glow(x, y, z, r, c, power = 1, source = false) {
  let b = basis,
    X = x * b[0] + y * b[3] + z * b[6] + b[9],
    Y = x * b[1] + y * b[4] + z * b[7] + b[10],
    Z = x * b[2] + y * b[5] + z * b[8] + b[11];
  glows.push({ x: X, y: Y, z: Z, r, c, power, phase: R(0, 6) });
  if (source && lamps.length < 108) lamps.push(X, Y, Z);
}
function lantern(x, y, z, s = 1, lit = true) {
  local(x, y, z, 0, s, () => {
    cyl(0, 0, 0, 0.186, 0.52, wood, 0, "pole");
    ball(0, 0, 0, 0.209, 0.26, 0.209, 0xffa534, 2);
    for (let j = -2; j <= 2; j++)
      cyl(0, j * 0.078, 0, 0.215 - abs(j) * 0.017, 0.013, 0xe8661a, 10, "cyl");
    cyl(0, -0.339, 0, 0.025, 0.18, red);
    glow(0, 0, 0.06, 1.55 * s, 0xff6212, 0.67, lit);
  });
}
function stoneLamp(x, z, s = 1) {
  local(x, 0, z, 0, s, () => {
    let gray = 0x788090;
    box(0, 0.09, 0, 0.62, 0.18, 0.62, gray, 9);
    box(0, 0.47, 0, 0.22, 0.84, 0.22, slate[3], 9);
    box(0, 0.84, 0, 0.59, 0.12, 0.59, gray, 9);
    box(0, 1.1, 0, 0.38, 0.47, 0.38, 0xffbb46, 2);
    for (let i of [-1, 1]) for (let j of [-1, 1]) box(0.2 * i, 1.1, 0.2 * j, 0.06, 0.44, 0.06, wood);
    put("block", 0, 1.37, 0, 0.55, 0.16, 0.55, slate[2], 9);
    cyl(0, 1.51, 0, 0.37, 0.22, roof, 0, "peak");
    ball(0, 1.69, 0, 0.08, 0.1, 0.08, gold, 1);
    glow(0, 1.1, 0.17, 1.43 * s, 0xff7718, 0.68, true);
  });
}
function rope(x, z, X, Z, y, sag) {
  const point = (t) => [mix(x, X, t), y - 4 * sag * t * (1 - t), mix(z, Z, t)];
  for (let i = 0; i < 28; i++) {
    rod(...point(i / 28), ...point((i + 1) / 28), 0.024, wood, 7);
    if (i % 7 == 3) {
      let [a, b, c] = point(i / 28);
      rod(a, b, c, a, b - 0.19, c, 0.019, gold);
      lantern(a, b - 0.37, c, 0.89, false);
    }
  }
}
// ===================================================================================================
// MASAL — bizim dünyamız: Fenerköy yolu, köy meydanı, taş kemer, fener kuleleri
// ===================================================================================================
const NIGHT = 5, DAWN = 0;
const pavers = [0xd2a477, 0xdebc95, 0xc59675, 0xe7c39c];
const leaves = [0xffc4d7, 0x98ffe4, 0xff9639, 0xf0ffff, 0xff8436, 0xe5acff];
const undergrowth = [
  [0x749630, 0xaece42, 0x2a7445, 0x15805d, 0x41934d, 0x94bd33],
  [0x19865d, 0x327b74, 0xb0cb38, 0x61c18d, 0x076b67, 0x85d67c],
  [0x9e4c22, 0xefa82c, 0xb25c22, 0xc43414, 0xc18219, 0xd54512],
  [0x8dadcf, 0xf0ffff, 0xa3c3dc, 0x97cce5, 0x76aacb, 0xc8eafa],
  [0x482444, 0x402944, 0xb2301f, 0x6d2945, 0xff5617, 0x762030],
  [0x5536a5, 0x6a61bf, 0x29609e, 0x293f87, 0x2f8fbd, 0xc35bff],
];
function bamboo(x, z, s) {
  for (let j = 0; j < 8; j++) {
    let u = x + R(-0.95, 0.95) * s,
      v = z + R(-0.94, 0.94) * s,
      h = R(3.1, 6.7) * s,
      dx = R(-0.23, 0.23),
      r = R(0.056, 0.11) * s;
    for (let i = 0; i < 9; i++) {
      let a = (h * i) / 9,
        b = (h * (i + 1)) / 9;
      rod(u + dx * a, a, v, u + dx * b, b, v, r, grad(0x0f544a, 0xa9da61, i * 0.1), 6);
      rod(u + dx * b, b, v, u + dx * (b + 0.044), b + 0.044, v, r * 1.18, 0xbae588, 6);
      if (i >= 3 && i % 2 == 0) {
        let g = R(0, T),
          X = u + dx * b + s * cos(g) * 0.92,
          Z = v + s * sin(g) * 0.94;
        rod(u + dx * b, b, v, X, b + 0.31, Z, 0.04, 0x95ae39, 6, "peak");
        for (let k = 0; k < 19; k++) {
          let a = k * 2.4;
          put(
            "leaf",
            X + 0.35 * cos(a) * s,
            b + R(0.11, 0.46) * s,
            Z + 0.39 * sin(a) * s,
            0.14 * s,
            0.73 * s,
            0.28,
            pick(moss),
            5,
            1.57 - a,
            R(1.29, 2.37),
          );
        }
      }
    }
  }
}
let biome = NIGHT;
const road2 = {
  wide: [[-17, -1.6], [-12, -1.6], [-9.2, -1.6], [-7.1, 0.3], [-6.1, 3.0], [-3.6, 4.4], [-1.1, 3.0], [0.6, 0.2], [2.9, -0.3], [4.4, 2.2], [6.7, 2.9], [8.0, 0.6], [7.5, -2.5]],
  tall: [[-11, 5.6], [-6, 5.6], [-3.6, 5.6], [-1.1, 7.0], [2.0, 6.8], [3.8, 4.4], [2.6, 1.8], [-0.6, 0.7], [-1.0, -1.9], [1.2, -4.5]],
  sites: [[-9.3, 2.4], [-3.4, 0.9], [-0.2, 6.0], [2.3, 3.4], [5.4, -1.3]],
  high: [[-3.9, 2.4], [0.3, 4.2], [5.0, 8.0], [5.6, 0.6], [-3.6, -0.9]],
};
const current = () => road2;
const paintNew = { plaster: 0xeadfc8, timber: 0x4a3024, tile: 0xa8492e, tileDark: 0x7c3323, stone: 0xb9ad94, stoneDark: 0x857c6b, iron: 0x3b4a53, brass: 0xc99245, glass: 0xffc163 };

function windowBox(x, y, z, w, h, a, lit = true) {
  local(x, y, z, a, 1, () => {
    box(0, 0, 0, w + 0.13, h + 0.13, 0.07, paintNew.timber);
    box(0, 0, 0.035, w, h, 0.05, lit ? 0xffb14a : 0x26333d, lit ? 2 : 0);
    box(0, 0, 0.068, 0.045, h, 0.03, paintNew.timber);
    box(0, h * 0.1, 0.068, w, 0.04, 0.03, paintNew.timber);
    for (let i of [-1, 1]) box(i * (w * 0.5 + 0.15), 0, 0.03, 0.17, h + 0.06, 0.05, 0x2f6a63);
    if (lit) glow(0, 0, 0.14, 0.82, 0xff8c2a, 0.42, false);
  });
}
function tiledRoof(y, w, d, h) {
  put("hipped", 0, y + h * 0.5, 0, w * 0.707, h, d * 0.707, paintNew.tile, 8);
  box(0, y + h, 0, w * 0.4, 0.08, d * 0.4, paintNew.tileDark, 8);
  box(0, y - 0.03, 0, w, 0.09, d, paintNew.tileDark, 8);
  for (let n = 0; n < 4; n++)
    local(0, y, 0, (n * PI) / 2, 1, () => {
      const A = (n % 2 ? d : w) * 0.5, B = (n % 2 ? w : d) * 0.5;
      for (let i = -7; i <= 7; i++) {
        const k = i / 7;
        rod(k * A, 0.03, B, k * A * 0.4, h + 0.02, B * 0.4, abs(i) === 7 ? 0.05 : 0.028, abs(i) === 7 ? 0xc2603f : 0xb9573a, 8);
      }
    });
}
// Taş zemin kat, cumbalı ahşap üst kat, kiremit çatı.
function house(x, z, a, s, w = 1.9, d = 1.6) {
  local(x, 0, z, a, s, () => {
    box(0, 0.62, 0, w, 1.24, d, paintNew.stone, 9);
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) box(i * w * 0.14 + (j % 2) * 0.1, 0.26 + j * 0.34, d * 0.5 + 0.012, w * 0.12, 0.26, 0.03, j % 2 ? 0xa99c82 : 0xc8bda5, 9);
    box(0, 0.5, d * 0.5 + 0.05, 0.5, 0.98, 0.08, 0x6b3a22, 7);
    ball(0.15, 0.5, d * 0.5 + 0.1, 0.035, 0.035, 0.035, paintNew.brass, 1);
    windowBox(-w * 0.33, 0.72, d * 0.5 + 0.02, 0.26, 0.34, 0);
    windowBox(w * 0.33, 0.72, d * 0.5 + 0.02, 0.26, 0.34, 0);
    const W2 = w + 0.44, D2 = d + 0.44;
    box(0, 1.28, 0, W2 + 0.1, 0.12, D2 + 0.1, paintNew.timber, 7);
    for (let i of [-1, 0, 1]) rod(i * w * 0.42, 0.95, d * 0.5, i * w * 0.48, 1.26, D2 * 0.5, 0.05, paintNew.timber, 7);
    box(0, 1.94, 0, W2, 1.24, D2, paintNew.plaster, 0);
    for (let n = 0; n < 4; n++)
      local(0, 1.94, 0, (n * PI) / 2, 1, () => {
        const L = (n % 2 ? D2 : W2) * 0.5, B = (n % 2 ? W2 : D2) * 0.5 + 0.02;
        for (let i of [-1, 1]) { box(i * L, 0, B, 0.11, 1.24, 0.09, paintNew.timber, 7); rod(i * L, -0.56, B, i * L * 0.62, 0.5, B, 0.035, paintNew.timber, 7); }
        box(0, 0.58, B, 2 * L, 0.09, 0.09, paintNew.timber, 7); box(0, -0.56, B, 2 * L, 0.09, 0.09, paintNew.timber, 7);
        if (n !== 2) for (let i of n % 2 ? [0] : [-1, 0, 1]) windowBox(i * L * 0.56, 0.03, B, 0.3, 0.56, 0, (i + n) % 3 !== 1);
      });
    tiledRoof(2.62, W2 + 0.62, D2 + 0.62, 0.86);
    box(W2 * 0.24, 3.36, -0.12, 0.27, 0.72, 0.27, paintNew.stoneDark, 9);
    box(W2 * 0.24, 3.74, -0.12, 0.36, 0.09, 0.36, paintNew.tileDark, 8);
  });
}
function clockTower(x, z, a, s) {
  local(x, 0, z, a, s, () => {
    box(0, 0.24, 0, 1.92, 0.48, 1.92, paintNew.stoneDark, 9);
    box(0, 2.25, 0, 1.36, 3.7, 1.36, paintNew.stone, 9);
    for (let n = 0; n < 4; n++)
      local(0, 0, 0, (n * PI) / 2, 1, () => {
        for (let j = 0; j < 9; j++) for (let i of [-1, 1]) box(i * 0.63, 0.62 + j * 0.41, 0.66, j % 2 ? 0.3 : 0.22, 0.32, 0.1, j % 2 ? 0xd4c8ae : 0xa3977e, 9);
        box(0, 4.08, 0.68, 1.62, 0.13, 0.2, paintNew.stoneDark, 9);
        if (n === 0) { box(0, 0.98, 0.7, 0.52, 1, 0.09, 0x5b3120, 7); cyl(0, 1.5, 0.7, 0.26, 0.09, 0x5b3120, 7, "cyl", 0, PI / 2); }
        if (n !== 2) {
          cyl(0, 3.28, 0.7, 0.53, 0.1, paintNew.brass, 1, "cyl", 0, PI / 2);
          cyl(0, 3.28, 0.74, 0.45, 0.08, 0xfff0c4, 10, "cyl", 0, PI / 2);
          for (let k = 0; k < 12; k++) box(0.37 * sin((k * T) / 12), 3.28 + 0.37 * cos((k * T) / 12), 0.79, 0.035, 0.07, 0.02, 0x2b2420, 0, 0, 0, -(k * T) / 12);
          rod(0, 3.28, 0.8, 0.14, 3.46, 0.8, 0.026, 0x2b2420); rod(0, 3.28, 0.8, -0.05, 3.6, 0.8, 0.018, 0x2b2420);
          glow(0, 3.28, 0.86, 1.15, 0xffc46a, 0.5, true);
        }
      });
    for (let i of [-1, 1]) for (let j of [-1, 1]) cyl(i * 0.52, 4.56, j * 0.52, 0.09, 0.86, paintNew.stone, 9);
    ball(0, 4.62, 0, 0.27, 0.3, 0.27, paintNew.brass, 1); cyl(0, 4.4, 0, 0.33, 0.08, paintNew.brass, 1);
    box(0, 5.03, 0, 1.5, 0.12, 1.5, paintNew.stoneDark, 9);
    cyl(0, 5.55, 0, 0.98, 0.98, paintNew.tile, 8, "peak", 0.39);
    for (let k = 0; k < 8; k++) rod(0.95 * sin((k * T) / 8), 5.1, 0.95 * cos((k * T) / 8), 0, 6.04, 0, 0.025, 0xc2603f, 8);
    cyl(0, 6.16, 0, 0.035, 0.44, paintNew.brass, 1); ball(0, 6.4, 0, 0.09, 0.09, 0.09, paintNew.brass, 1);
  });
}
function village() {
  local(keepX, 0, keepZ, 0, 1, () => {
    for (let k = 0; k < 3; k++) box(0, 0.05 + k * 0.1, 1.86 - k * 0.24, 2.5 - k * 0.12, 0.12, 0.42, 0xb0a792, 9);
    put("block", 0, 0.14, 0.05, 3.1, 0.3, 2.5, 0x8f8775, 9);
    for (let i = -4; i <= 4; i++) for (let j = 0; j < 4; j++) box(i * 0.5 + (j % 2) * 0.22, 0.3, 0.2 + j * 0.36, 0.44, 0.04, 0.31, pick([0xa79d87, 0xb8ae97, 0x968d79]), 9);
  });
  clockTower(keepX, keepZ - 0.75, riverSide * 0.12, 0.94);
  house(keepX - 1.98, keepZ + 0.1, 0.24, 0.84);
  house(keepX + 1.98, keepZ + 0.05, -0.26, 0.88, 1.8, 1.7);
  for (let i of [-1, 1]) {
    const x = keepX + i * 1.24, z = keepZ + 1.72;
    cyl(x, 0.8, z, 0.05, 1.6, paintNew.iron, 1); rod(x, 1.56, z, x + i * 0.3, 1.62, z, 0.03, paintNew.iron, 1);
    lantern(x + i * 0.3, 1.32, z, 0.82);
  }
  // Çatılar arasında bayraksız, renkli bir ışık ipi
  rope(keepX - 1.75, keepZ + 1.05, keepX + 1.75, keepZ + 1.05, 2.72, 0.17);
}
function gate(x, y, z, a, s) {
  local(x, y, z, a, s, () => {
    for (let i of [-1, 1]) {
      const v = 1.95 * i;
      box(v, 1.35, 0, 0.62, 2.7, 0.62, paintNew.stone, 9);
      for (let j = 0; j < 7; j++) box(v, 0.3 + j * 0.37, 0.02, j % 2 ? 0.7 : 0.66, 0.3, 0.66, j % 2 ? 0xc9bda3 : 0x9d927c, 9);
      box(v, 2.78, 0, 0.84, 0.16, 0.84, paintNew.stoneDark, 9);
      rod(v * 0.98, 2.4, 0.34, v * 0.98, 2.44, 0.66, 0.03, paintNew.iron, 1);
      lantern(v * 0.98, 2.1, 0.66, 1.16);
    }
    for (let k = 0; k < 14; k++) {
      const a0 = PI * (k / 14), a1 = PI * ((k + 1) / 14);
      rod(-1.72 * cos(a0), 2.66 + 0.92 * sin(a0), 0, -1.72 * cos(a1), 2.66 + 0.92 * sin(a1), 0, 0.25, k % 2 ? 0xc9bda3 : 0x9d927c, 9, "pole");
    }
    box(0, 3.72, 0, 4.5, 0.12, 0.72, paintNew.timber, 7);
    local(0, 0, 0, 0, 1, () => tiledRoof(3.8, 4.9, 1.16, 0.44));
  });
}
function bridge() {
  local(bridgeX, 0, bridgeZ, 0, 1, () => {
    for (let i = 0; i < 24; i++) {
      const k = i / 12 - 1, b = k + 1 / 12, y = 0.12 + 0.29 * (1 - k * k), y2 = 0.12 + 0.29 * (1 - b * b);
      box(k * 3 + 0.125, y - 0.13, 0, 0.243, 0.2, 3.56, i % 3 == 0 ? 0x8a6647 : 0x765238, 7, 0, 0, -k * 0.185);
      for (let j of [-1, 1]) {
        const v = 1.81 * j;
        if (i % 3 == 0) { cyl(k * 3, y + 0.3, v, 0.05, 0.9, paintNew.iron, 1); ball(k * 3, y + 0.78, v, 0.075, 0.075, 0.075, paintNew.brass, 1); }
        for (let h of [0.22, 0.44, 0.68]) rod(k * 3, y + h, v, b * 3, y2 + h, v, h > 0.6 ? 0.05 : 0.027, paintNew.iron, 1);
        rod(k * 3, y - 0.27, v, b * 3, y2 - 0.27, v, 0.16, paintNew.stoneDark, 9);
      }
    }
  });
  gate(bridgeX + 1.14 * riverSide, 0.32, bridgeZ, -riverSide * 0.99, portrait ? 0.84 : 0.96);
}
function padStone(p) {
  local(p.x, 0, p.z, 0, 1, () => {
    cyl(0, 0.07, 0, 1.12, 0.13, 0x8d836e, 9, "cyl"); cyl(0, 0.16, 0, 0.95, 0.09, 0xb3a78d, 9, "cyl"); cyl(0, 0.22, 0, 0.72, 0.06, 0x6f6655, 9, "cyl");
    for (let j = 0; j < 8; j++) box(1.02 * sin((j * T) / 8), 0.15, 1.02 * cos((j * T) / 8), 0.3, 0.1, 0.2, j % 2 ? 0xa79b83 : 0x7a705d, 9, -(j * T) / 8);
  });
}

// ===== KAYNAK: Hanamori (2372–2855) — ağaçlar, bahçe, pişirme ve çizim geçişleri =====
// Branches are built as a hierarchy of tapering, wind-swept segments.
// Each spray has a shaded core, a broken silhouette and a sparse rim of blades.
const orchard = [
    [0x933c45, 0xce6971, 0xe88b91, 0xf7b1ab, 0xffcdc0],
    [0x102e32, 0x255043, 0x498047, 0x80a34d, 0xb3c86c],
    [0x6d241f, 0xa12e13, 0xdc4616, 0xf07320, 0xffa839],
    [0x244056, 0x507282, 0xa4bdc5, 0xd2e0db, 0xf3f9ed],
    [0x2d1b29, 0x581e21, 0x8d271a, 0xc94516, 0xf37821],
    [0x2a3057, 0x535084, 0x8a72ba, 0xc09bde, 0xffb6dd],
  ],
  evergreen = [0x0d2529, 0x153738, 0x265749, 0x50734a, 0x829051];
function crown(x, y, z, s, pal, slim) {
  let w = s * R(0.89, 1.4),
    b = slim ? 0.28 : 0.42;
  for (let j = 0; j < 13; j++) {
    let a = j * 2.4,
      d = sqrt(j / 13),
      v = (1 - d * d) * b;
    let X = x + cos(a) * d * w,
      Y = y + s * (v + R(-0.11, 0.095)),
      Z = z + sin(a) * d * s * 0.86;
    let q = R(0.297, 0.53) * s;
    let k = clamp(floor(1.19 + 1.42 * v - 0.69 * cos(a) * d + R(-0.86, 1.01)), 0, 3);
    ball(X, Y, Z, q * 1.18, q * b * 0.91, q * 0.91, pal[k], 5, a, 0, 0, "bud");
    for (let n = 0; n < 16; n++) {
      let t = n * 2.4,
        l = sqrt(n / 16),
        px = X + q * cos(t) * l,
        py = Y + q * R(-0.23, 0.49) * b,
        pz = Z + q * sin(t) * l;
      let c = pal[clamp(k + floor(R(0.03, 2.2)), 0, 4)],
        r = q * R(0.23, 0.55);
      ball(px, py, pz, r * 1.37, r * 0.91 * b, r, c, 5, t, 0, 0, "bud");
      for (let h = 0; h < 4; h++) {
        put(
          "leaf",
          px + R(-r, r),
          py + r * R(-0.24, 0.64),
          pz + R(-r, r),
          r * R(0.52, 1.48),
          r * R(0.64, 1.44),
          r * 0.55,
          pal[clamp(k + floor(R(0.25, 3.2)), 0, 4)],
          5,
          a + 2.4 * h,
          R(-1.4, 1.4),
          R(-2, 2),
        );
      }
    }
  }
}
function windswept(x, z, size, sign, kind = 0) {
  const pal = kind === 1 ? evergreen : orchard[biome],
    bark = kind === 1 ? 0x202624 : 0x382527;
  local(x, 0.01, z, sign * 0.19, size, () => {
    const limb = (a, b, w, t = 1) => rod(...a, ...b, w, bark, 7, t ? "urn" : "peak");
    const trunk = [
      [0, -0.25, 0],
      [-0.17 * sign, 0.71, 0.06],
      [0.29 * sign, 1.61, 0.21],
      [0.17 * sign, 2.12, 0.13],
      [0.63 * sign, 2.81, 0.09],
      [1.36 * sign, 3.32, -0.28],
      [1.96 * sign, 3.53, -0.29],
    ];
    for (let i = 0; i < 8; i++)
      limb(trunk[1], [cos(i * 2.4) * R(0.54, 1.27), 0, sin(i * 2.4) * 1.01], 0.184, 0);
    for (let i = 1; i < trunk.length; i++) {
      const a = trunk[i - 1],
        b = trunk[i];
      limb(a, b, 0.354 - i * 0.047);
      ball(...b, 0.3 - i * 0.041, 0.33 - i * 0.041, 0.31 - i * 0.041, bark, 7, 0, 0, 0, "gem");
    }
    for (let i = 0; i < 13; i++) {
      let j = 2 + floor(i / 3),
        a = trunk[j],
        t = i * 2.4,
        l = R(1.15, 2.49) * (1.37 - j * 0.143),
        X = a[0] + cos(t) * l * sign,
        Y = a[1] + R(0.25, 1.21),
        Z = a[2] + sin(t) * l;
      let first = [mix(a[0], X, 0.58), mix(a[1], Y, 0.42), mix(a[2], Z, 0.36)],
        end = [X, Y, Z];
      limb(a, first, 0.128);
      limb(first, end, 0.083);
      for (let k = 0; k < 6; k++) {
        const b = [X + R(-0.85, 0.85), Y + R(0.059, 0.43), Z + R(-0.62, 0.62)];
        limb(end, b, 0.037, 0);
        limb(b, [b[0] + 0.235, b[1] + 0.099, b[2] + 0.34], 0.019, 0);
      }
      if (biome !== 4 || i % 4 === 0) crown(X, Y + 0.49, Z, R(0.436, 0.98), pal, kind === 1);
    }
  });
}
function peakTree(x, y, z, s) {
  let c = biome === 3 ? 0x546776 : pick([0x213438, 0x172f34, 0x2a453e, 0x375449]);
  cyl(x, y + 2 * s, z, 0.102 * s, 4.22 * s, wood, 7, "peak");
  for (let i = 0; i < 11; i++) {
    let r = (1 - i / 12) * s * 0.72,
      h = y + (1 + i * 0.298) * s;
    for (let j = 0; j < 8; j++) {
      let a = j * 2.4 + i,
        w = R(0.68, 1.18) * r;
      let X = x + cos(a) * w,
        Z = z + sin(a) * w,
        Y = h - R(0.12, 0.51) * s;
      rod(x, h + 0.148 * s, z, X, Y, Z, s * 0.166 * (1 - i * 0.062), c, 6, "peak");
      if (biome == 3)
        rod(x, h + 0.241 * s, z, X, Y + 0.084 * s, Z, 0.138 * s * (1 - i * 0.067), 0xe9f1f1, 5, "peak");
    }
  }
}
function basalt(x, z, w, h, d, c) {
  let rot = R(-0.25, 0.25),
    y = altitude(x, z);
  put("rock", x, y + 0.033, z, w, h, d, c, 9, rot, R(-0.37, 0.27), R(-0.24, 0.16));
  for (let i = 0; i < 4; i++) {
    let a = R(0, T),
      r = R(0.2, 0.58);
    put("rock", x + w * cos(a) * 0.81, y, z + d * sin(a) * 0.8, r * w, r * h, r * d, c, 9, a);
  }
}
function garden() {
  const w = portrait ? 7.75 : 13.74,
    t = portrait ? 14.16 : 10.99;
  const free = (x, z, r) =>
    road(x, z) > 1.82 + r &&
    distancePad(x, z) > 1.19 + r &&
    hypot(keepX - x, keepZ - z) > 2.76 + r &&
    bank(x, z) > 0.03 &&
    terra(x, z);
  let stones = [
    [0x626555, 0x796f5c, 0x8c8b6a, 0x536159],
    [0x316559, 0x596b58, 0x939573, 0x586252],
    [0x663828, 0x886642, 0x925833, 0x604536],
    [0x66788b, 0x667580, 0x819097, 0x73889a],
    [0x443235, 0x352a2a, 0x331e1f, 0x5d413d],
    [0x2d3955, 0x45475c, 0x514a62, 0x424460],
  ][biome];
  // The rear rim opens on a sea of ridges.
  for (let i = 0; i < 136; i++) {
    let x = R(-20, 20),
      z = brink(x) + R(-0.58, 0.69);
    if (road(x, z) < 2.51) continue;
    basalt(x, z, R(0.44, 1.22), R(0.12, 0.5), R(0.36, 0.96), pick(stones));
    if (i % 2 === 0 && abs(x - keepX) > 2.9 && abs(x) > 0.32 * w) peakTree(x, -0.216, z, R(0.29, 0.816));
  }
  for (let j of [-1, 1]) {
    let x = w * j;
    for (let i = 0; i < 51; i++) {
      let u = x + R(-2.58, 3) * j,
        v = R(-7.8, t);
      if (!free(u, v, 1.5) || distancePad(u, v - 1.35) < 2.04) continue;
      basalt(u, v, R(0.79, 1.49), R(0.89, 2.11), R(0.79, 1.1), pick(stones));
      if (i % 2 === 0 && distancePad(u, v - 2.97) > 2.64 && road(u, v - 2.97) > 2.39)
        peakTree(u, 0.19, v, R(0.51, 1.36));
    }
  }
  let edge = riverSide;
  // Each trunk has open air behind the crown and an unbroken view of the trail below.
  const sites = portrait
    ? [
        [edge * 6.23, -5.1, 0.86, -edge, 0],
        [-edge * 7.46, -2.11, 0.69, edge, 1],
        [edge * 9.22, 1, 0.74, -edge, 0],
        [-edge * 9.43, 6.7, 0.87, edge, 0],
        [edge * 7.49, 16.46, 1.06, -edge, 1],
        [-edge * 7.53, 16.81, 1.15, edge, 0],
        [-1.82, 18.3, 1.42, -1, 1],
      ]
    : [
        [edge * 7.065, -4.28, 0.94, -edge, 0],
        [-edge * 12.78, -3.34, 1.13, edge, 1],
        [edge * 14.81, -2.48, 1.108, -edge, 0],
        [edge * 13.82, 8.48, 0.846, -edge, 1],
        [-edge * 14.54, 7.51, 1.045, edge, 0],
        [edge * 8.15, 13.39, 1.12, -edge, 0],
        [-edge * 9.33, 13.17, 1.18, edge, 1],
        [0.45, 16.14, 1.16, 1, 1],
      ];
  for (let [x, z, s, sign, k] of sites) {
    if (z < 0 && hypot(x - keepX, z - keepZ) < 3.91) continue;
    if (z < 0 && road(x, z) < 2.57) {
      z -= 2.16;
      x += sign * 1.16;
    }
    if (road(x, z) < 1.99) continue;
    if (biome === 3) {
      for (let j = 0; j < 4; j++) peakTree(x + R(-1.12, 1.07), 0, z + R(-0.6, 0.6), s * R(0.81, 1.51));
    } else if (biome === 1 && k === 1) bamboo(x, z, s);
    else windswept(x, z, s, sign, k);
  }
  // Broken bank, moss and reeds.
  for (let i = 0; i < 230; i++) {
    let z = R(portrait ? -8.66 : -6.12, 16),
      x = river(z) + pick([-1, 1]) * R(1.42, 2.19),
      r = R(0.073, 0.57);
    if (road(x, z) < 2.31 || distancePad(x, z) < 1.33) continue;
    basalt(x, z, r, r * R(0.32, 1.16), r * 0.83, pick(stones));
  }
  let grass = [
    [0xa0aa51, 0xbbaf5b, 0x507b49, 0x345942, 0x789547, 0xdec070],
    [0x567b3c, 0x77ac61, 0x204948, 0x36654b, 0x739d58, 0xa4c562],
    [0xba6a28, 0xda9836, 0x773e26, 0x653928, 0x967a3f, 0xeeb24b],
    [0x8ea292, 0xc3ccca, 0x415962, 0x8a9ea8, 0xd4d9d9, 0xf8faf5],
    [0x8c3423, 0x653333, 0x412227, 0x2d1b20, 0x733328, 0xf7862f],
    [0x875c9e, 0x645e84, 0x1d3141, 0x2e4a5e, 0x566273, 0xc7b5d1],
  ][biome];
  for (let i = 0; i < 7700; i++) {
    let x = R(-w - 2, w + 2),
      z = R(portrait ? -9.23 : -7, t + 3);
    if (!free(x, z, 0.07)) continue;
    let dist = road(x, z) - 1.8;
    let density = sin(0.65 * x + z) + 0.76 * cos(1.7 * z - 0.5 * x) + 0.32 * sin(5 * z + x);
    if (density < -0.52 && i % 6) continue;
    let h = R(0.063, 0.36) * clamp(dist, 0.21, 1.25),
      a = R(0, T),
      g = density > 1.02 ? 3 : 0;
    if (i % 24 === 0 && free(x, z, 0.99) && distancePad(x, z) > 2.46) {
      let r = R(0.28, 0.852);
      basalt(x, z, r * 1.29, r * R(0.61, 1.28), r * 0.72, pick(stones));
    }
    if (density > 1.14 && dist > 0.95 && i % 14 === 0)
      crown(
        x,
        0.06,
        z,
        R(0.23, 0.52),
        biome == 3 ? orchard[3] : biome === 4 || biome === 5 ? orchard[biome] : evergreen,
        true,
      );
    if (i % 43 === 0) {
      let flower = biome === 0 ? pick([0xc63920, 0xf9db98, 0xe04d20]) : pick(orchard[biome]);
      for (let j = 0; j < 11; j++) {
        let u = x + R(-0.36, 0.36),
          v = z + R(-0.39, 0.39),
          k = R(0.15, 0.353);
        rod(u, 0.02, v, u + 0.046, k, v, 0.009, grass[3], 6);
        ball(u + 0.045, k, v, 0.048, 0.045, 0.048, flower, 5, 0, 0, 0, "bud");
      }
    }
    for (let j = 0; j < 12; j++) {
      let r = R(0.46, 1.38) * h;
      put(
        "leaf",
        x + R(-0.22, 0.22),
        r * 0.37,
        z + R(-0.19, 0.19),
        r * R(0.18, 0.39),
        r,
        0.036,
        grass[(j + g) % 5],
        6,
        a + j * 2.4,
        R(-0.47, 0.48),
        R(-0.33, 0.36),
      );
    }
    if (i % 12 === 0) tufts.push([x, z, h]);
  }
  for (let j of [-1, 1]) {
    for (let at = minS + 3.38; at < total - 1.14; at += R(0.19, 0.6)) {
      let { x, z, a } = route(at, R(1.76, 2.16) * j);
      if (bank(x, z) < 0.12 || distancePad(x, z) < 1.11 || road(x, z) < 1.46) continue;
      let s = R(0.06, 0.25);
      put("rock", x, 0.001, z, s * 0.66, 0.47 * s, s * 1.23, pick(stones), 9, a);
      if (R() < 0.077 && free(x, z, 0.27)) stoneLamp(x, z, 0.64);
    }
  }
  for (let i = 0; i < 1600; i++) {
    let at = R(minS + 3.09, total),
      l = R(-2, 2);
    if (abs(l) < 1.46 && i % 3) continue;
    let { x, z, a } = route(at, l);
    if (bank(x, z) < 0.17) continue;
    let r = R(0.014, 0.064);
    ball(
      x,
      0.017,
      z,
      r * 0.56,
      0.012,
      r,
      i % 3 ? pick(pavers) : pick(orchard[biome]),
      i % 3 ? 9 : 5,
      a + i,
      0,
      0,
      "bud",
    );
  }
  let L = keepX - edge * 3.41;
  if (free(L, keepZ + 0.17, 0.08) && biome !== 3) windswept(L, keepZ + 0.17, 0.711, -edge, 0);
  // Amber pattern of sunlight at the waterline and a clump of native reeds.
  for (let j = 0; j < 78; j++) {
    let z = R(brink(bridgeX), 13),
      x = river(z) + R(-1.34, 1.38);
    if (bank(x, z) > -0.59 || abs(z - bridgeZ) < 2.24 || biome >= 3) continue;
    let r = R(0.078, 0.23);
    cyl(x, -0.592, z, r, 0.015, 0x467864, 6, "pole", j);
    if (j % 6 === 0)
      for (let i = 0; i < 7; i++) {
        let a = (i * T) / 7;
        ball(
          x + cos(a) * 0.058,
          -0.511,
          z + 0.058 * sin(a),
          0.082,
          0.052,
          0.077,
          i % 3 ? 0xffcbbb : 0xf19889,
          5,
          a,
          0.59,
          0,
          "bud",
        );
      }
  }
}
let base, baseAO, skyShadow, scene, down, blurX, castMap;
const silhouettes = prog(
  instGL +
    viewGL +
    `
void main(){
 int entity=int(dye.a)>>6;
 vec3 p=ip+mat3(ax,ay,az)*pos;
 p.xz+=vec2(.516,.572)*p.y;
 p.y=.02;
 gl_Position=project(p);
 if(entity==15||int(dye.a)==11)gl_Position.xy=vec2(-5.);
}`,
  `out vec4 color;void main(){color=vec4(1.);}`,
);

function lightScene(fixed) {
  use(world);
  camera(world);
  sample(world.shadowMap, skyShadow.z);
  gl.uniform1i(world.count, fixed ? lamps.length / 3 : 0);
  gl.uniform1i(world.activeModels, !fixed);
  if (fixed) gl.uniform3fv(world.lights, lamps);
}
function buildGarden() {
  clearMeshes();
  seed = 2403; // gece ve şafak aynı bahçeyi kurar
  moss.splice(0, 6, ...undergrowth[biome]);
  pavers.splice(
    0,
    4,
    ...[
      [0xc79c80, 0xd7b292, 0xcfa988, 0xe1bd99],
      [0x859f89, 0xabb799, 0x94ab8c, 0xb7c8aa],
      [0xcb8153, 0xc68761, 0xe2ae6a, 0xd89753],
      [0xb0c9e4, 0xdaf2ff, 0xc3deff, 0x8da8c4],
      [0x7c4553, 0x88494b, 0x663f4e, 0x5b3547],
      [0x7172b0, 0x9583bf, 0x785eaa, 0x5f659d],
    ][biome],
  );
  glows = [];
  lamps = [];
  flags = [];
  trees = [];
  tufts = [];
  land();
  village();
  bridge();

  garden();
  for (let p of pads) padStone(p);
  upload();
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LESS);
  gl.disable(gl.BLEND);
  if (!skyShadow) skyShadow = target(soft ? 1024 : 2048, soft ? 1024 : 2048, true, false);
  bind(skyShadow);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  use(shadowProg);
  gl.colorMask(false, false, false, false);
  drawMeshes(true);
  gl.colorMask(true, true, true, true);
  bind(base);
  gl.clearColor(0.07, 0.14, 0.22, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  use(horizon);
  camera(horizon);
  full();
  gl.enable(gl.DEPTH_TEST);
  lightScene(true);
  drawMeshes();
  clearMeshes();
  gl.disable(gl.DEPTH_TEST);
  bind(baseAO);
  use(occlusion);
  sample(occlusion.pic, base.t);
  sample(occlusion.depth, base.z, 1);
  gl.uniform2f(occlusion.span, viewW, viewH);
  gl.uniform1f(occlusion.slope, C / S);
  full();
}
function adjustResolution() {
  free(scene);
  free(down);
  free(blurX);
  gW = round(gW * 0.8);
  gH = round(gH * 0.8);
  scene = target(gW, gH, true);
  down = target(Math.ceil(gW / 4), Math.ceil(gH / 4));
  blurX = target(down.w, down.h);
}
function allocate() {
  for (let a of [base, baseAO, scene, down, blurX, castMap]) free(a);
  castMap = target(round(gW * 0.48), round(gH * 0.48));
  base = target(gW, gH, true);
  baseAO = target(gW, gH);
  scene = target(gW, gH, true);
  down = target(Math.ceil(gW / 4), Math.ceil(gH / 4));
  blurX = target(down.w, down.h);
  buildGarden();
}
function renderWorld() {
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  bind(castMap);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  use(silhouettes);
  camera(silhouettes);
  upload();
  drawMeshes();
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.depthFunc(gl.ALWAYS);
  bind(scene);
  use(backdrop);
  camera(backdrop);
  gl.uniform3f(backdrop.falls, fallsX, fallsZ, 1.13);
  sample(backdrop.pic, baseAO.t);
  sample(backdrop.depth, base.z, 1);
  sample(backdrop.actorShadows, castMap.t, 2);
  full();
  gl.depthFunc(gl.LEQUAL);
  lightScene(false);
  drawMeshes();
  clearMeshes();
}
function post() {
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  use(filterBloom);
  for (let i = 0; i < 3; i++) {
    bind(i == 1 ? blurX : down);
    sample(filterBloom.pic, [scene, down, blurX][i].t);
    gl.uniform2f(filterBloom.delta, [1 / gW, 1.36 / down.w, 0][i], [1 / gH, 0, 1.36 / down.h][i]);
    gl.uniform1i(filterBloom.phase, i);
    full();
  }
  bind(null);
  use(finish);
  sample(finish.pic, scene.t);
  sample(finish.bloom, down.t, 1);
  gl.uniform2f(finish.dx, 1 / gW, 1 / gH);
  gl.uniform2f(finish.shift, driftX, driftY);
  gl.uniform4f(finish.tracking, cameraDX / U, -cameraDY / V, cameraZoom, 0);
  gl.uniform1f(finish.gloom, gloom);
  gl.uniform1f(finish.flash, flash);
  full();
}

// ===== KAYNAK: Hanamori (2884–3093, 3208–3318) — parıltı fırçaları ve gövde ağları =====
// Instanced, signed-distance billboards. All coordinates are in world units.
const fx = prog(
  viewGL +
    `
layout(location=0) in vec3 center;
layout(location=1) in vec4 info;
layout(location=2) in vec4 color;
layout(location=3) in vec3 anim;
out vec2 q;out vec4 tint;flat out int kind;out float life;
void main(){
 q=vec2((gl_VertexID&1)*2-1,(gl_VertexID>>1)*2-1);
 kind=int(info.z);life=anim.y;tint=color;
 vec2 r=q*info.xy;
 r=mat2(cos(info.w),sin(info.w),-sin(info.w),cos(info.w))*r;
 vec3 p=center+(anim.x==1.?vec3(r.x,0.,-r.y):vec3(r.x,r.y*tilt.y,-r.y*tilt.x));
 gl_Position=project(p);gl_Position.z-=anim.z;
}`,
  noiseGL +
    `
in vec2 q;in vec4 tint;flat in int kind;in float life;
out vec4 o;
void main(){
 float d=length(q),a=0.,k=1.,px=fwidth(d)*.78;
 vec3 c=tint.rgb;
 if(kind==0){a=max(0.,exp(-4.3*d*d)-.014);}
 if(kind==1){a=max(0.,exp(-4.9*d*d)-.009)+.57*exp(-34.*d*d);}
 if(kind==2){a=1.-smoothstep(.8-px,.8+px,d);}
 if(kind==3){
  float r=abs(d-.86);a=1.-smoothstep(.021-px,.021+px,r);
  a+=.29*exp(-15.*r);
 }
 if(kind==4){
  vec2 z=abs(q);a=max(0.,1.-z.x-z.y-5.*z.x*z.y);a=sqrt(a);
 }
 if(kind==5){
  float r=length(q*vec2(1.+.33*q.y,1.))+.21*exp(-abs(q.x)*6.)*max(q.y,0.);
  a=(1.-smoothstep(.75,.99,r));c*=.9+.19*q.x;
 }
 // Curved slash with a leading hotspot and independently decaying wake.
 if(kind==6){
   // Polar speed strokes, after glsl-studies vfx_stylized 01. The lead
   // travels along the arc while three hairline wakes shear out behind it.
   float x=atan(q.y,q.x+.000001)/2.1;
   float phase=life-.276*(x+1.);
   float span=max(0.,1.-x*x);
   float edge=d-.793+.173*x*x;
   float unitPx=max(.0018,px);
   float fleck=n2(vec2(8.*x-3.1*life,edge*43.));
   edge+=.009*span*(fleck-.5);
   float width=.009+.058*span*(1.-life);
   float band=abs(edge+width*.42);
   float blade=1.-smoothstep(.2*width,width+unitPx,band);
   float white=1.-smoothstep(.002,.008+unitPx,abs(edge-.009));
   float glow=exp(-abs(edge)*15.);
   float wakes=0.;
   for(int index=0;index<3;index++){
     float k=float(index);
     float s=fract(x*(1.99+k)+.57*k-1.36*life);
     float longEdge=abs(edge+width*(1.92+.58*k)+span*(k*.026+.033*s));
     wakes+=(1.-smoothstep(.001,.0046+unitPx,longEdge))*(4.*s*(1.-s));
   }
   float envelope=smoothstep(-.112,.031,phase)*(1.-smoothstep(.09,.582,phase))*smoothstep(0.,.26,span);
   a=envelope*(.135*glow+blade*(.44+.31*fleck)+white+.43*wakes);
   c=mix(c*vec3(.62,.85,1.),vec3(.92,1.,1.),white*.95);
 }
 if(kind==7){
  float r=abs(d-.84);
  a=exp(-34.*r)*1.5+.43*exp(-8.*r)+.12*max(0.,1.-d);
  c=mix(c,vec3(1),exp(-r*65.));
 }
 if(kind==8){
  float t=abs(q.x);
  a=(exp(-t*4.)+.76*exp(-t*16.))*(1.-q.y*q.y)*(.73+.47*n2(vec2(q.x*24.,q.y*3.-life*12.)));
  c=mix(c,vec3(1.,1.,.8),exp(-13.*t));
 }
 // Ritual floor. The outside rim is the hit boundary, the inside line the cast clock.
 if(kind==10||kind==11){
    float r=d*1.09;
    float u=atan(q.x,q.y+1.e-6)/6.2831853+.5;
    float inner=kind==11?.38142:.0;
    float p=max(.003,px);
    float edge=1.-smoothstep(.018,.033+p,abs(r-.975));
    if(kind==11)edge=max(edge,1.-smoothstep(.008,.023+p,abs(r-inner)));
    float f=smoothstep(inner,inner+p,r)*(1.-smoothstep(1.-p,1.,r));
    float run=abs(r-mix(inner,.946,life));
    float teeth=abs(fract(24.*(u+life*.09))-.5);
    float mark=step(.379,teeth)*smoothstep(.791,.804,r)*(1.-smoothstep(.91,.92,r));
    float diamond=abs(fract((u-life*.12)*8.)-.5)*.56+abs(r-.713);
    float ornament=1.-smoothstep(.009,.019+p,abs(diamond-.058));
    float fill=1.-smoothstep(.0,.029+p,run);
    float wire=max(ornament,max(mark,1.-smoothstep(.002,p+.008,abs(r-.763))));
    float clockEdge=step(u,life)*smoothstep(.857,.866,r)*step(r,.93);
    float lines=max(max(fill,edge),max(clockEdge,wire*.86));
    a=f*(.34+.22*life+.135*sin(9.*life)*sin(9.*life)+lines);
    c=mix(mix(vec3(.376,.008,.073),vec3(1.,.14,.07),.37+.48*life),c,lines);
    c+=vec3(.35,.27,.14)*(fill+edge)*life;
 }
 if(kind==12){
   float u=atan(q.x,q.y+1.e-6),v=d*1.06;
   float h=n2(vec2(sin(u*7.-life*3.)*5.,v*7.+life*6.));
   float w=v-.57-.091*sin(5.*u+3.*v-life*6.);
   float rail=exp(-39.*abs(w))+.5*exp(-79.*abs(w-.078));
   float curl=fract(u*1.59155+.9*v-life);
   a=(rail+(.69+.35*h)*exp(-8.*abs(w))*smoothstep(0.,.72,curl))*(1.-life);
   c=mix(c,vec3(.88,1.,1.),rail*.68);
 }
 if(kind==13){
    float r=d*1.1;
    float u=atan(q.x,q.y+1.e-6);
    float l=abs(cos(u*8.));
    float diamond=abs(r-.68)+abs(fract(u*1.27324+.5)-.5)*.25;
    a=.57*exp(-84.*abs(r-.88))+.58*exp(-87.*abs(r-.57))+
       .56*exp(-159.*abs(diamond-.066))+.68*exp(-96.*abs(r-.76))*step(.42,l);
    a+=.7*exp(-72.*abs(r-.382-.13*cos(5.*u)));
    c+=.31*a;
 }
 if(kind==14){
    float u=atan(q.x,q.y+1.e-6);
    float r=d*(.9+.22*cos(9.*u+1.71*sin(3.*u)));
    float ray=pow(max(0.,cos(9.*u+sin(u*3.)*.91)),5.);
    a=max(0.,1.-d)*(.18+ray*.6)+.73*exp(-26.*abs(r-.37-life*.48));
    c+=.38*ray;
 }

 if(kind==9){a=1.-smoothstep(1.-px,1.,abs(q.x)+abs(q.y));}
 o=vec4(c,clamp(a*tint.a,0.,1.));
}`,
);
function batch() {
  let vao = gl.createVertexArray(),
    buf = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  attrib(0, 3, 14, 0, 1);
  attrib(1, 4, 14, 3, 1);
  attrib(2, 4, 14, 7, 1);
  attrib(3, 3, 14, 11, 1);
  return { vao, buf, a: new Float32Array(14 * 4096), n: 0 };
}
const dark = batch(),
  light = batch();
function sprite(k, x, y, z, w, h, c, a = 1, rot = 0, flat = 0, bias = 0.0009, t = 0, add = true) {
  const b = add ? light : dark,
    f = b.a,
    i = b.n;
  if (i == f.length) return;
  c = rgb(c);
  f[i] = x;
  f[i + 1] = y;
  f[i + 2] = z;
  f[i + 3] = w;
  f[i + 4] = h;
  f[i + 5] = k;
  f[i + 6] = rot;
  f[i + 7] = c[0];
  f[i + 8] = c[1];
  f[i + 9] = c[2];
  f[i + 10] = a;
  f[i + 11] = flat;
  f[i + 12] = t;
  f[i + 13] = bias;
  b.n += 14;
}
function drawFX() {
  use(fx);
  camera(fx);
  gl.depthMask(false);
  gl.enable(gl.BLEND);
  gl.colorMask(true, true, true, false);
  for (let b of [dark, light]) {
    gl.blendFunc(gl.SRC_ALPHA, b == dark ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    gl.bindVertexArray(b.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
    gl.bufferData(gl.ARRAY_BUFFER, b.a, gl.STREAM_DRAW, 0, b.n);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b.n / 14);
    b.n = 0;
  }
  gl.colorMask(true, true, true, true);
  gl.depthMask(true);
}
const blue = 0x32f9ff,
  ivory = 0xfff6d9,
  fire = 0xff6a11;
function shade(x, z, r, y = 0) {
  sprite(
    0,
    x + r * 0.19,
    y + 0.041,
    z + r * 0.19,
    r * 1.23,
    r,
    0x191326,
    0.37,
    -0.46,
    1,
    0.00035,
    0,
    false,
  );
  sprite(0, x, y + 0.04, z, r * 0.81, r * 0.65, 0x100c1b, 0.58, 0, 1, 0.00033, 0, false);
}
function aura(x, y, z, r, c, p = 0.7, b = 0.018) {
  sprite(1, x, y, z, r, r, c, p, 0, 0, b);
}
function ring(x, y, z, r, c, p = 0.7, b = 0.002) {
  sprite(3, x, y, z, r, r, c, p, 0, 1, b);
}
function spark(x, y, z, r, c, p = 1, a = 0) {
  sprite(4, x, y, z, r, r * 1.46, c, p, a, 0, 0.016);
}
function season() {
  for (const l of glows) {
    const v = sin(l.phase + clock * 3.66) * 0.05 + 0.95;
    aura(l.x, l.y, l.z, l.r * 0.65, l.c, l.power * v * 0.281, 0.021);
    aura(l.x, l.y, l.z, l.r * 0.33, 0xffcd56, 0.228, 0.017);
  }
  const calm = gentle || lite;
  for (const [i, [x, z, h]] of tufts.entries()) if (!lite || i % 2) for (let k = 0; k < 3; k++) put("leaf", x + k * 0.043, h * 0.53, z, 0.093, h * 1.23, 0.26, moss[k], 11, k * 2.15, 0, 1.07);
  for (let i = 0; i < (gentle ? 14 : lite ? 60 : 120); i++) {
    const a = clock * 0.92 + i * 23.992, phase = (i * 29.125 + clock * (0.49 + 0.14 * sin(i * 46))) % 7.1, r = 0.028 + 0.056 * (0.5 + 0.5 * sin(i * 77));
    const x = ((i * 3.775) % 34) - 17 + 0.41 * phase + 0.47 * cos(a), z = ((i * 13.151) % 30) - 15 + 0.46 * sin(a * 0.79);
    sprite(5, x, 6.89 - phase, z, r * (0.34 + 0.7 * abs(sin(2 * a))), r * 1.19, i % 4 ? leaves[biome] : 0xffa7b8, clamp(phase * 3) * 0.93, a, 0, 0.0001, 0, false);
  }
  // ateş böcekleri
  for (let i = 0; i < (calm ? 12 : 26); i++) {
    const x = ((i * 7.341) % 31) - 15.5 + 0.44 * sin(i + clock), z = ((i * 23.83) % 21) - 10.5 + 0.35 * cos(i + clock), y = 0.5 + 0.43 * cos(clock * 0.7 + i) + 0.48 * sin(i * 12) ** 2, t = 0.5 + 0.5 * cos(i * 56 + clock * 1.57);
    aura(x, y, z, 0.187, 0xffb539, t * 0.79, 0.001); spark(x, y, z, 0.052, ivory, t);
  }
}
function footing(x, z) {
  let a = abs(x - bridgeX);
  return 0.423 * clamp(1 - (a * a) / 10.24) * (1 - smoothCurve((abs(z - bridgeZ) - 1.27) / 0.86));
}
// Swept sections produce continuous, curved guard hairs, sword facets and ears.
function loft(key, sections, facets = 16) {
  const p = (i, j) => {
    let [x, y, z, w, d] = sections[j],
      a = (i * T) / facets;
    return [x + w * cos(a), y, z + d * sin(a)];
  };
  const vertex = (i, j) => {
    const q = p(i, j),
      a = p(i, max(0, j - 1)),
      b = p(i, min(sections.length - 1, j + 1)),
      r = p(i + 1, j),
      l = p(i - 1, j);
    let dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      u = r[0] - l[0],
      v = r[2] - l[2];
    const x = dy * v,
      y = dz * u - dx * v,
      z = -dy * u,
      d = hypot(x, y, z) || 1;
    list.push(...q, x / d, y / d, z / d);
  };
  for (let j = 1; j < sections.length; j++)
    for (let i = 0; i < facets; i++) {
      vertex(i, j - 1);
      vertex(i, j);
      vertex(i + 1, j - 1);
      vertex(i, j);
      vertex(i + 1, j);
      vertex(i + 1, j - 1);
    }
  mesh(key);
}
function nod(degrees, fn) {
  const b = basis,
    h = cos(degrees),
    v = sin(degrees);
  let m = b.slice();
  for (let j = 0; j < 3; j++) {
    m[j + 3] = h * b[j + 3] + v * b[6 + j];
    m[j + 6] = h * b[6 + j] - v * b[j + 3];
  }
  basis = m;
  fn();
  basis = b;
}
loft(
  "cloak",
  [
    [0, 0, 0, 0.66, 0.54],
    [0, 0.17, 0.028, 0.61, 0.504],
    [0, 0.54, 0.082, 0.438, 0.351],
    [0, 0.89, 0.11, 0.344, 0.279],
    [0, 1.27, 0.119, 0.408, 0.341],
    [0, 1.386, 0.092, 0.275, 0.224],
  ],
  20,
);
// ===================================================================================================
// MASAL — durum
// ===================================================================================================
const cyan = 0x24eaff, honey = 0xffc65e, ice = 0x73faff, ether = 0xffe08a;
let hero, pads, loot = [], sparks = [], walkTo = null, joystick = null, dust = 0;
let gloom = 1, gloomTo = 1, victory = 0;
let duel, foes = [], fading = [], shots = [], events = [], dashTrace = [], dashDust = 0;
let phase = "ready", paused = false, hp = 100, kills = 0, spawned = 0, queue = [], timer = 0, runTime = 0, lastHit = -1;
let spec = { signs: 0, sun: true, sky: true, rows: 0, abreast: 0 }, lamp = false, allLit = false, easy = false, haste = 1, torn = true, weak = 0, weakAt = -9, stalled = false, darkAge = 0, ended = true;
const strength = 1, keys = {};
// Bölüm 5–10: yapılan asa, yağmur, kırılan söz kalkanı sayısı, nöbetleşe yanan kuleler.
let wand = null, raining = false, freed = 0, turnAge = 0;
const WAND = { bakir: 0xff9a4a, folyo: 0x9fd8ff, civi: 0xd5e2ff, cubukG: 0xc79bff };
const GRIP = { lastik: 0x23252b, tahta: 0x8a5a2e, cam: 0xbfe8e0, silgi: 0xe58f9a };
const emitView = (name, a) => { if (api["on" + name]) api["on" + name](a); };
/** Kule mercekleri: kaynak oyundaki üç kulenin (kor, ayaz, fırtına) ışık karşılığı. */
const lens = [
  { col: 0xffa93a, glass: 0xffdf8a, power: 34, range: 4.9 },
  { col: 0x7fe3ff, glass: 0xc6f4ff, power: 22, range: 5.1 },
  { col: 0xe3a2ff, glass: 0xf1d2ff, power: 28, range: 5.3 },
];
const TYPES = [0, 0, 2, 1, 0];

function isil() {
  const p = hero, x = p.x, z = p.z, y = footing(x, z), t = clock, run = p.speed, beat = sin(p.gait);
  const yellow = 0xe9a71f, yellowDark = 0xb97a12, navy = 0x23344a, boot = 0x7b2f22, skin = 0xf2c49c, hair = 0x2a1c1c, leather = 0x7a4a29, red = 0xc03a22;
  const cheer = p.cheer > 0 ? sin(min(1, p.cheer) * PI) : 0, slash = clamp((p.swipe || 0) / 0.28), cut = sin(slash * PI), leap = p.dash ? sin(p.dash.t * PI) : 0;
  shade(x, z, 0.837, y);
  // Alın lambasının yere düşen ışığı
  sprite(1, x + sin(p.visualYaw) * 1.5, y + 0.09, z + cos(p.visualYaw) * 1.5, 2.1, 1.7, 0xffc76a, 0.3, 0, 1, 0.002);
  ring(x, y + 0.06, z, 0.86, 0xffe2a5, 0.35);
  artRole = 13; layer = 32;
  local(x, y + 0.014 + 0.3 * cheer + 0.3 * leap, z, p.visualYaw + max(0, p.spin || 0) * 16.1, 1.12, () => {
    const bob = 0.014 * sin(t * 3) + 0.074 * abs(beat) * run;
    for (let i of [-1, 1]) {
      const q = beat * i * run, u = 0.24 * max(0, cos(p.gait) * run * i), X = i * 0.2, Z = q * 0.383, knee = [X, 0.42 + u * 0.55, 0.09 + q * 0.18];
      rod(i * 0.17, 0.86 + bob, 0.02, ...knee, 0.158, navy);
      rod(...knee, X, 0.18 + u, Z, 0.13, boot);
      cyl(X, 0.31 + u * 1.1, Z * 0.6 + 0.02, 0.158, 0.075, 0xa5472f);
      ball(X, 0.1 + u, Z + 0.06, 0.152, 0.115, 0.24, boot, 0, 0, q * 0.19);
      ball(X, 0.045 + u, Z + 0.06, 0.158, 0.045, 0.245, 0x3a2620);
    }
    local(0, 0.27 + bob + (p.form === 2 ? 0.1 * cut : 0), 0.08 * run + 0.17 * cut, (p.form === 1 ? 0.46 : -0.548) * cut, 1, () =>
      nod(0.05 + 0.16 * run - 0.1 * cheer + 0.2 * leap + 0.09 * cut - max(0, duel ? duel.hurt : 0), () => {
        put("cloak", 0, 0.08, -0.06, 0.9, 0.92, 0.94, yellow);
        for (let j = 0; j < 16; j++) {
          const b = (j * T) / 16, v = 0.07 * run * sin(p.gait + 2 * b) + 0.02 * cos(b * 3 + t * 4);
          rod(sin(b) * 0.4, 0.62, -0.03 + cos(b) * 0.32, sin(b) * 0.61, 0.09 + v, cos(b) * 0.5 - 0.05, 0.1, j % 2 ? yellow : 0xf3b935, 0, "urn");
          box(sin(b) * 0.6, 0.1 + v, cos(b) * 0.49 - 0.05, 0.24, 0.045, 0.07, yellowDark, 0, b, -0.3);
        }
        for (let j = 0; j < 4; j++) ball(0.03, 0.4 + j * 0.2, 0.42 - j * 0.035, 0.036, 0.036, 0.02, 0x5b3a12);
        cyl(0, 0.75, -0.03, 0.4, 0.09, leather); box(0, 0.75, 0.36, 0.14, 0.12, 0.05, paintNew.brass, 1);
        // çapraz askı ve dedektif çantası
        rod(-0.28, 1.24, 0.17, 0.38, 0.7, 0.27, 0.042, leather); rod(-0.28, 1.24, -0.22, 0.42, 0.7, -0.26, 0.042, leather);
        box(0.5, 0.55, -0.02, 0.2, 0.36, 0.5, leather); box(0.52, 0.66, -0.02, 0.2, 0.18, 0.53, 0x935a31); box(0.62, 0.55, -0.02, 0.05, 0.09, 0.1, paintNew.brass, 1);
        for (let i of [-1, 1]) {
          const up = i < 0 ? 0.32 : 0, sw = beat * run * i, elbow = [0.53 * i, 0.93 + cheer * 0.42, 0.06 - 0.15 * sw + up * 0.32], wrist = i < 0 ? [0.5 * i - 0.13 * cut, 0.86 + 0.14 * cut + cheer * 0.8, 0.36 + 0.16 * cut] : [0.5 * i, 0.72 + cheer * 0.95 + 0.2 * cut, 0.24 - 0.22 * sw];
          rod(i * 0.34, 1.19, -0.02, ...elbow, 0.15, yellow, 0, "urn"); rod(...elbow, ...wrist, 0.125, 0xf3b935);
          ball(...elbow, 0.14, 0.14, 0.14, yellow); cyl(...wrist, 0.135, 0.06, yellowDark);
          ball(wrist[0], wrist[1] - 0.03, wrist[2] + 0.06, 0.098, 0.098, 0.1, skin);
          if (i < 0) {
            // Fener asası: kaynaktaki kılıç savurmasının açıları, ucunda ışık veren fener.
            const yaw = slash > 0 ? (p.form === 1 ? 1.66 - slash * 3.43 : -1.82 + slash * 3.65) : 0.16;
            local(...wrist, yaw, 1, () => nod(slash > 0 ? -0.3 - 0.195 * slash - (p.form === 2 ? 0.78 * slash : 0) : -0.72 + 0.04 * sin(t * 2), () => {
              rod(0, 0, -0.62, 0, 0, 1.12, 0.038, wand ? WAND[wand.core] || 0x6b3d22 : 0x6b3d22, wand ? 1 : 7);
              if (wand) cyl(0, 0, -0.04, 0.072, 0.34, GRIP[wand.grip] || 0x23252b, 0, "cyl", 0, PI / 2); // tutulan yerdeki yalıtkan sap
              for (let k of [-0.6, -0.06, 0.1, 1.08]) cyl(0, 0, k, 0.055, 0.045, paintNew.brass, 1, "pole", 0, PI / 2);
              rod(0, 0, 1.1, 0, 0.13, 1.3, 0.03, paintNew.brass, 1);
              const g = lamp ? 1 : 0;
              ball(0, 0, 1.36, 0.17, 0.2, 0.17, g ? 0xffe2a0 : 0x56626c, g ? 10 : 0);
              for (let k = 0; k < 6; k++) rod(0.17 * sin(k * 1.047), -0.18, 1.36 + 0.17 * cos(k * 1.047), 0.17 * sin(k * 1.047), 0.17, 1.36 + 0.17 * cos(k * 1.047), 0.017, paintNew.brass, 1);
              cyl(0, 0.2, 1.36, 0.19, 0.06, paintNew.brass, 1); cyl(0, 0.27, 1.36, 0.1, 0.09, paintNew.brass, 1); cyl(0, -0.2, 1.36, 0.18, 0.05, paintNew.brass, 1);
              // Çantadaki pilden fenere giden tel. Yol kapalıysa taneler dolaşır; açıksa hiçbir yerde akım yoktur: tel sönük, yalnız kopuk yer işaretli ve durağan.
              if (g) { rod(0.05, 0.05, -0.55, 0.05, 0.05, 1.2, 0.02, 0x2f8a68); for (let k = 0; k < 4; k++) ball(0.055, 0.055, -0.5 + ((t * 0.9 + k / 4) % 1) * 1.7, 0.035, 0.035, 0.05, 0xffe9a8, 10); }
              else { rod(0.05, 0.05, -0.55, 0.05, 0.05, 0.36, 0.02, 0x2f8a68); rod(0.05, 0.05, 0.6, 0.05, 0.05, 1.2, 0.02, 0x2f8a68); for (let k of [0.38, 0.58]) ball(0.055, 0.06, k, 0.05, 0.05, 0.04, 0xff6b4a, 10); }
              if (slash > 0 && g) rod(0, 0, 1.36, 0, 0, 2.15, 0.05 * slash, 0xfff3c8, 10, "peak");
            }));
          }
        }
        // arkaya inmiş kapüşon
        ball(0, 1.34, -0.25, 0.4, 0.23, 0.27, yellow); ball(0, 1.42, -0.2, 0.3, 0.16, 0.2, yellowDark);
        local(0, 1.76, 0.03, 0.05 * sin(t * 1.7), 1, () =>
          nod(-0.16 + 0.06 * run - 0.12 * cheer, () => {
            ball(0, -0.02, 0.02, 0.43, 0.42, 0.4, skin);
            ball(0, 0.08, -0.1, 0.475, 0.45, 0.42, hair);
            for (let j = 0; j < 11; j++) { const b = -1.9 + j * 0.38; ball(0.41 * sin(b) * 1.06, -0.18 - 0.05 * cos(j * 2), -0.16 + 0.1 * cos(b), 0.15, 0.23, 0.15, hair, 0, 0, 0, 0, "bud"); }
            for (let j = 0; j < 6; j++) rod(-0.33 + j * 0.13, 0.36, 0.24, -0.36 + j * 0.13 + 0.05 * sin(j), 0.13 + 0.045 * (j % 2), 0.4, 0.075, hair, 0, "peak");
            const blink = 1 - 0.93 * max(0, cos(1.3 * t)) ** 180;
            for (let i of [-1, 1]) {
              ball(i * 0.155, -0.03, 0.385, 0.062, 0.085 * blink, 0.035, 0x231a1c); ball(i * 0.155 + 0.02, 0.005, 0.415, 0.02, 0.025 * blink, 0.012, 0xffffff, 10);
              ball(i * 0.25, -0.15, 0.335, 0.065, 0.035, 0.03, 0xe98d6e); ball(i * 0.43, -0.03, 0.0, 0.06, 0.09, 0.07, skin);
              rod(i * 0.09, 0.105, 0.4, i * 0.225, 0.115, 0.355, 0.018, hair);
            }
            ball(0, -0.095, 0.42, 0.035, 0.03, 0.03, 0xe0a67e);
            for (let j = -2; j <= 2; j++) ball(j * 0.032, -0.205 + 0.011 * j * j, 0.375, 0.022, 0.015, 0.02, 0x9c3b2c);
            // alın lambası
            cyl(0, 0.2, -0.03, 0.462, 0.075, 0x24313d); cyl(0, 0.23, 0.42, 0.13, 0.1, paintNew.brass, 1, "cyl", 0, PI / 2 - 0.1); cyl(0, 0.235, 0.475, 0.1, 0.06, 0xfff1c9, 10, "cyl", 0, PI / 2 - 0.1);
          }),
        );
        // atkı (kaynak oyundaki kumaş salınımı)
        ball(0, 1.32, 0.0, 0.4, 0.13, 0.38, red); ball(0, 1.38, 0.0, 0.37, 0.09, 0.36, 0xd64c2e, 0, 0, 0, -0.1);
        for (let k of [-1, 1]) {
          let last = [0.26, 1.33, -0.24];
          for (let j = 1; j <= 20; j++) {
            const u = j / 20, d = 5.41 * t - 7.44 * u + k * 0.36;
            const X = 0.26 + u * (0.72 + 0.2 * k - 0.4 * run) + 0.07 * sin(4 * t - u * 6) * u, Y = 1.33 + (0.12 + 0.14 * k) * u + 0.13 * sin(d) * u - 0.62 * u * u * (1 - run), Z = -0.24 - u * (0.6 + run * 1.1) + 0.13 * cos(d) * u;
            const dx = X - last[0], dy = Y - last[1], dz = Z - last[2], l = hypot(dx, dy, dz);
            box(X - dx * 0.5, Y - dy * 0.5, Z - dz * 0.5, 0.04, (k === 1 ? 0.21 : 0.13) * (1 - 0.6 * u ** 5), l + 0.034, j === 17 ? honey : k === 1 ? 0xd64c2e : red, 0, atan2(dx, dz), -atan2(dy, hypot(dx, dz)), 0.5 * cos(d));
            last = [X, Y, Z];
          }
        }
      }),
    );
  });
  layer = 0; artRole = 0;
  const w = p.visualYaw + (slash > 0 ? 0 : -0.25), fx = x + 1.05 * sin(w), fz = z + 1.05 * cos(w);
  if (lamp) { aura(fx, y + 1.95, fz, 0.95 + 0.08 * sin(t * 5), 0xffa63c, 0.6); sprite(1, x, y + 0.1, z, 3.1, 2.7, 0xffb04a, 0.3, 0, 1, 0.003); }
  aura(x + 0.55 * sin(p.visualYaw), y + 2.32, z + 0.55 * cos(p.visualYaw), 0.4, 0xffe3a0, 0.5);
}

// Fener kulesi: taş kaide, demir gövde, camlı fener. Pil sandığı yanındadır.
function lanternTower(p) {
  const { x, z } = p, on = p.on, c = lens[p.type].col, wake = p.wake;
  // Işıl kulenin arkasındaysa kulenin gövdesi seyrek çizilir (rol 12): kahraman görünür kalır.
  const veil = z > hero.z + 0.1 && (z - hero.z) * S < 4.1 * C && abs(x - hero.x) < 1.25;
  shade(x + 0.2, z + 0.15, 1.2);
  local(x, 0.24, z, 0.3, 1, () => {
    put("block", 0, 0.16, 0, 0.62, 0.32, 0.62, paintNew.stoneDark, 9);
    if (veil) artRole = 12;
    cyl(0, 0.44, 0, 0.3, 0.28, paintNew.stone, 9, "urn"); cyl(0, 0.62, 0, 0.27, 0.07, paintNew.brass, 1);
    cyl(0, 1.36, 0, 0.105, 1.5, 0x4d6069, 1, "cyl"); for (let k of [0.9, 1.5]) cyl(0, k, 0, 0.145, 0.07, paintNew.brass, 1);
    for (let i of [-1, 1]) { rod(0, 1.82, 0, i * 0.36, 2.06, 0, 0.035, 0x4d6069, 1); }
    box(0, 2.12, 0, 0.78, 0.09, 0.78, 0x4d6069, 1);
    put("lampglass", 0, 2.55, 0, 0.36, 0.78, 0.36, on > 0.02 ? grad(0x46525c, lens[p.type].glass, on) : 0x3c4954, on > 0.5 ? 10 : on > 0.02 ? 2 : 0);
    for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.7854; rod(0.36 * sin(a), 2.16, 0.36 * cos(a), 0.45 * sin(a), 2.95, 0.45 * cos(a), 0.04, 0x33424b, 1); }
    ball(0, 2.5, 0, 0.12, 0.2, 0.12, on > 0.02 ? 0xffffff : 0x8a949b, on > 0.02 ? 10 : 0);
    box(0, 2.99, 0, 0.96, 0.09, 0.96, 0x33424b, 1); put("hipped", 0, 3.2, 0, 0.68, 0.36, 0.68, 0xb2603c, 1); cyl(0, 3.48, 0, 0.1, 0.22, paintNew.brass, 1, "urn"); ball(0, 3.64, 0, 0.07, 0.07, 0.07, paintNew.brass, 1);
    artRole = 0;
    // pil sandığı ve kablosu
    box(0.78, 0.2, 0.34, 0.5, 0.36, 0.34, 0x9b3527); box(0.78, 0.4, 0.34, 0.54, 0.07, 0.38, 0x5b2119); for (let i of [-1, 1]) cyl(0.78 + i * 0.13, 0.48, 0.34, 0.045, 0.12, paintNew.brass, 1);
    let q = [0.65, 0.53, 0.34]; for (let j = 1; j <= 9; j++) { const u = j / 9, gap = ((p.torn && !p.lit) || p.off) && (j === 5 || j === 6), n = [0.65 - 0.55 * u, 0.53 - 0.5 * sin(u * PI) + 0.35 * u, 0.34 - 0.24 * u]; gap || rod(...q, ...n, 0.034, 0x2f8a68); q = n; }
    // Işık taneleri yalnız yol kapalıyken görünür. Yol açıksa telin hiçbir yerinde akım yoktur; yalnız kopuk uçlar durağan işaretlenir.
    if (p.lit && !p.off) for (let k = 0; k < 4; k++) { const u = (clock * 0.55 + k / 4) % 1; ball(0.65 - 0.55 * u, 0.56 - 0.5 * sin(u * PI) + 0.35 * u, 0.36 - 0.24 * u, 0.05, 0.05, 0.05, 0xffe9a8, 10); }
    if ((p.torn && !p.lit) || p.off) { const f = 0.04; ball(0.375, 0.24, 0.24, f + 0.03, f + 0.03, 0.05, 0xff6b4a, 10); ball(0.28, 0.27, 0.2, f, f, 0.05, 0xff6b4a, 10); }
  });
  if (on > 0.02) {
    const v = 0.94 + 0.06 * sin(clock * 5 + x), k = on * v + wake * 0.6;
    aura(x, 2.8, z, 1.7 + wake * 1.6, c, 0.62 * k, 0.05); aura(x, 2.8, z, 0.75, 0xfff0b8, 0.8 * k, 0.06);
    sprite(1, x, 0.26, z, 4.6 + wake * 2, 4.3 + wake * 2, 0xff9e34, 0.34 * k, 0, 1, 0.004); sprite(1, x, 0.27, z, 2.3, 2.1, 0xffd78a, 0.28 * k, 0, 1, 0.005);
    for (let i = 0; i < 4; i++) { const a = clock * 0.9 + i * 1.57, r = 0.9 + 0.2 * sin(clock * 1.7 + i * 2); spark(x + r * cos(a), 2.7 + 0.5 * sin(clock * 1.3 + i), z + r * sin(a), 0.07, 0xffe9a8, 0.8 * on); }
  }
  if (p.mark && on < 0.5) { const b = 0.5 + 0.5 * sin(clock * 4); ring(x, 0.33, z, 1.25 + 0.1 * b, honey, 0.6 + 0.4 * b, 0.02); }
  // Kıvılcım yalnız kaçak yolda ve pil sandığının yanında: orada gerçekten akım vardır.
  if (p.trip > 0) for (let i = 0; i < 3; i++) spark(x + 0.6 + 0.4 * (rand() - 0.5), 0.75 + 0.3 * (rand() - 0.5), z + 0.5, 0.1, 0xffb08a, p.trip);
}

// Karasis: ışıkta dağılan gölge yaratığı. kind 0 gölge, 1 hızlı, 2 kabuklu, 3 öncü/reis. Yürüyüş ve vuruş tepkisi kaynaktaki düşman ritmindedir.
function karasis(e, fade = 0) {
  const boss = e.kind === 3, swift = e.kind === 1, x = e.x, z = e.z, y = footing(x, z), t = e.step, v = sin(t), s = e.size * (1 - fade) ** 0.6;
  if (s < 0.05) return;
  sprite(0, x, y + 0.05, z, 1.25 * s, 0.95 * s, 0x0c0a1c, 0.62 * (1 - fade), 0, 1, 0.0004, 0, false);
  const sign = duel.seal && duel.seal.source === e, pose = sign ? sin((PI * 0.88 * duel.seal.age) / duel.seal.duration) : 0;
  const lit = clamp(e.hit * 0.55 + fade * 1.3), tone1 = boss ? (e.rage ? 0x8a3568 : 0x4d358f) : swift ? 0x2f6aa0 : 0x5a49a0, tone2 = boss ? 0x8a62e0 : swift ? 0x62b4e0 : 0x9a86ea;
  const dark = grad(tone1, 0xffc877, lit), mid = grad(tone2, 0xffe2a4, lit), eye = e.broken > 0 ? 0x9fe9ff : boss ? 0xffc85a : swift ? 0xa9f4ff : 0xf6e9ff, m = fade > 0.15 ? 10 : 0;
  artRole = 14;
  local(x, y + 0.03 + abs(v) * 0.09 * s + 0.14 * pose * s + fade * 0.9, z, e.a, s, () =>
    nod((e.broken > 0 ? 0.5 : 0) - 0.34 * e.hit - 0.24 * pose, () => {
      for (let i of [-1, 1]) ball(0.19 * i, 0.1 + max(0, 0.13 * i * v), 0.16 * v * i + 0.04, 0.15, 0.11, 0.2, dark, m, 0, 0, 0, "bud");
      // damla gövde ve pelerin etekleri
      ball(0, 0.52, 0, 0.44, 0.45, 0.4, dark, m);
      for (let j = 0; j < 9; j++) { const a = j * 0.698, r = 0.36; rod(r * 0.9 * sin(a), 0.45, r * 0.85 * cos(a), (r + 0.1) * sin(a), 0.13 + 0.04 * sin(t * 1.3 + j * 2), (r + 0.08) * cos(a), 0.125, j % 2 ? mid : dark, m, "urn"); }
      ball(0, 0.86, 0.02, 0.37, 0.34, 0.34, dark, m); ball(0, 0.8, 0.2, 0.27, 0.23, 0.19, mid, m);
      // kulaklar / boynuz kıvrımı
      for (let i of [-1, 1]) {
        if (swift) rod(0.2 * i, 1.05, -0.05, 0.34 * i, 1.16 + 0.05 * v, -0.62, 0.13, mid, m, "peak");
        else { rod(0.2 * i, 1.06, 0, 0.37 * i, 1.42, -0.06, 0.13, dark, m, "peak"); rod(0.21 * i, 1.09, 0.04, 0.34 * i, 1.33, 0, 0.07, mid, m, "peak"); }
        const wrist = [0.52 * i, 0.5 + 0.09 * i * v + 0.5 * pose, 0.26 + 0.1 * v * i];
        rod(0.34 * i, 0.68, 0.04, ...wrist, 0.1, mid, m); ball(...wrist, 0.115, 0.115, 0.115, dark, m);
        const w = 1 - 0.92 * max(0, cos(t * 0.23 + e.lane * 4)) ** 120;
        ball(i * 0.155, 0.89, 0.325, 0.118, (boss ? 0.085 : 0.14) * w, 0.05, eye, 10, i * 0.33, 0, boss ? i * 0.45 : 0);
        ball(i * 0.145, 0.885, 0.372, 0.036, 0.05 * w, 0.02, 0x1b1138, 0, i * 0.33);
      }
      ball(0, 0.72, 0.372, 0.07, boss ? 0.025 : 0.035 + 0.02 * abs(v), 0.03, 0x120b28);
      for (let j = 0; j < 3; j++) ball(-0.03 * j + 0.05 * sin(t * 0.7 + j), 1.2 + j * 0.12, -0.08 * j, 0.17 - j * 0.042, 0.14 - j * 0.03, 0.16 - j * 0.04, mid, m);
      if (boss) {
        const g = e.broken > 0 ? 0x9fe9ff : e.rage ? 0xff7a4a : 0xffb84a;
        cyl(0, 1.12, 0, 0.36, 0.1, 0x1a1230, 1);
        for (let j = 0; j < 7; j++) { const a = j * 0.8976; rod(0.33 * sin(a), 1.13, 0.33 * cos(a), 0.45 * sin(a), 1.44 + 0.1 * cos(j * 2.1) + 0.14 * pose, 0.45 * cos(a), 0.085, j % 2 ? 0x6e4fc4 : 0x3a2878, 1, "peak"); }
        box(0, 1.16, 0.37, 0.14, 0.14, 0.05, g, 10, 0, 0, 0.785);
        for (let i of [-1, 1]) for (let j = 0; j < 3; j++) box(i * (0.4 + 0.05 * j), 0.78 - 0.09 * j, -0.02, 0.3, 0.1, 0.46, j % 2 ? 0x4b3692 : 0x251a4d, 1, 0, 0, -i * 0.36);
        if (!e.elite) for (let j = 0; j < 5; j++) { const a = clock * 0.8 + j * 1.2566; ball(0.92 * sin(a), 0.8 + 0.12 * sin(clock * 2 + j), 0.92 * cos(a), 0.09, 0.13, 0.09, g, 10, 0, 0, 0, "gem"); }
      }
      if (e.shelled) for (let j = 0; j < 10; j++) { // gölge kabuğu: vuruş geçmez, kule ışığı açar
        const a = j * 0.628 + (j % 2) * 0.2, h = j % 2 ? 0.98 : 0.5, r = j % 2 ? 0.44 : 0.53;
        put("gem", r * sin(a), h, r * cos(a), 0.24, 0.31, 0.12, j % 3 ? 0x7d8fb8 : 0xa9b7d8, 1, a, 0.2 * (j % 2 ? -1 : 1));
      }
    }),
  );
  artRole = 0;
  if (e.cutter && !fade) for (let i of [-1, 1]) { const a = e.a + i * (0.5 + 0.2 * sin(t * 2)); rod(x, y + 0.75 * s, z, x + 0.95 * s * sin(a), y + 1.15 * s, z + 0.95 * s * cos(a), 0.085, 0xd7e6ff, 10, "peak"); }
  if (fade) { aura(x, y + 0.7 + fade, z, 1.5 * s + 0.4, 0xffc060, 0.75 * (1 - fade)); return; }
  if (e.shelled) ring(x, y + 0.07, z, 0.72 * s, 0xa9b7d8, 0.7);
  if (e.slow > 0) ring(x, y + 0.071, z, s * 0.61, cyan, 0.81);
  if (boss) aura(x, y + 1.11 * s, z, 1.12 * s, e.rage ? 0xff6a4a : 0x8a5cff, 0.24); else aura(x, y + 0.6 * s, z, 1.05 * s, swift ? 0x58b8ff : 0x9a86ff, 0.2);
}
// Dokuz Kuyruk: kaynaktaki dokuz tüylü ruhun koşusu ve kuyruk dalgası; gövde bizim dokuz kuyruklu Anka kuşumuz.
function anka(v) {
  const t = v.t / v.d, f = clamp(t * 5.68) * clamp((1 - t) * 6.5), a = v.a || 0;
  if (f < 0.015) return;
  const beat = t * T * 2.6, flap = sin(beat), x = v.x, z = v.z, y = footing(x, z) + 1.0 + 0.8 * sin(PI * t) + 0.12 * flap, n9 = lite ? 10 : 18;
  shade(x, z, 1.57 * f, footing(x, z));
  artRole = 13;
  local(x, y, z, a, f * 1.42, () => {
    const speed = v.t * 5.2;
    for (let j = -4; j <= 4; j++) {
      const n = j / 4, k = abs(n), len = 3.1 - 1.18 * k + 0.212 * sin(speed + j);
      let q = [0, 0.75, -0.7];
      for (let i = 1; i <= n9; i++) {
        const g = i / n9, arc = g * (1.8 - g * 0.8), ph = 2.48 * speed - 5.04 * g + j * 0.78;
        const xx = n * arc * (2.23 + 0.18 * sin(ph)) + 0.21 * g * cos(ph), yy = 0.75 + (1.75 - 1.5 * k) * g + 0.31 * g * sin(ph + 0.68) + 0.26 * sin(5.08 * g + j * 0.51) * arc, zz = -0.6 - len * g + 0.126 * sin(ph + 1.97) * g;
        const w = 0.028 + 0.213 * (1 - 0.2 * k) * sin(PI * g) ** 0.62, c = g > 0.86 ? 0xfff6d9 : g > 0.72 ? 0x2fc6b4 : grad(0xc22a1c, 0xffc14a, g * 1.3);
        rod(...q, xx, yy, zz, w, c, 18, "pole"); ball(xx, yy, zz, w, w, w, c, 18, 0, 0, 0, "gem"); q = [xx, yy, zz];
      }
      ball(q[0], q[1], q[2], 0.17, 0.17, 0.08, 0x2fc6b4, 18); ball(q[0], q[1], q[2] + 0.05, 0.08, 0.08, 0.06, 0xfff6d9, 10);
    }
    ball(0, 0.8, -0.05, 0.42, 0.4, 0.86, 0xe0522a, 18); ball(0, 0.86, 0.42, 0.36, 0.36, 0.42, 0xffa53a, 18);
    for (let i of [-1, 1]) for (let j = 0; j < 9; j++) { // kanat tüyleri
      const u = j / 8, lift = flap * (0.35 + 0.75 * u), X = i * (0.35 + 1.75 * u), Y = 1 + lift, Z = 0.35 - 0.3 * u;
      if (j) rod(i * (0.35 + 1.75 * (u - 0.125)), 1 + flap * (0.35 + 0.75 * (u - 0.125)), 0.35 - 0.3 * (u - 0.125), X, Y, Z, 0.12 - 0.05 * u, 0xffb547, 18);
      rod(X, Y, Z, X + i * 0.28 * u, Y - 0.12 - 0.1 * flap, Z - 1.05 + 0.3 * u, 0.15, j % 3 === 2 ? 0x2fc6b4 : j % 2 ? 0xff8a33 : 0xffd56e, 18, "peak");
    }
    rod(0, 0.95, 0.6, 0, 1.42, 1.0, 0.2, 0xffb547, 18, "urn"); ball(0, 1.52, 1.08, 0.23, 0.23, 0.26, 0xffd98a, 18);
    rod(0, 1.5, 1.28, 0, 1.42, 1.62, 0.08, 0xf2f0e0, 18, "peak");
    for (let i of [-1, 1]) { ball(i * 0.13, 1.58, 1.24, 0.045, 0.055, 0.045, 0x241022); rod(i * 0.05, 1.68, 1.02, i * 0.2, 2.1 + 0.05 * flap, 0.78, 0.055, 0x2fc6b4, 18, "peak"); }
    rod(0, 1.7, 1.04, 0, 2.22, 0.86, 0.06, 0xffe9a8, 18, "peak");
  });
  artRole = 0;
  aura(x, y + 0.9, z, 4.2, 0xff9a2e, 0.17 * f, 0.022); sprite(13, x, footing(x, z) + 0.21, z, 2.68 * f, 2.68 * f, honey, 0.71 * f, t, 1, 0.003, t);
  for (let j = 0; j < 12; j++) { const q = j / 12, b = 2 * j + 4 * t; spark(x + 1.68 * cos(b), y - 0.6 + q * 2.67, z + 1.78 * sin(b), 0.144 * f, ivory, 0.92 * f, b); }
}
function dustMote(c) {
  const y = c.y + 0.05 * sin(clock * 3 + c.phase);
  aura(c.x, y, c.z, 0.42, 0xffb23c, 0.6); spark(c.x, y, c.z, 0.17 + 0.03 * sin(clock * 6 + c.phase), 0xfff3c4, 1, clock + c.phase);
}
// ===================================================================================================
// MASAL — ses (kaynaktaki sentezleyici)
// ===================================================================================================
let ac = null, master = null, sound = true, nextNote = 0, noteAt = 0;
function audioStart() {
  if (!sound) return;
  if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.3; master.connect(ac.destination); } catch { ac = null; }
  if (ac && ac.state === "suspended") ac.resume();
}
function tone(f, end, d = 0.15, vol = 0.16, type = "sine", delay = 0) {
  if (!ac || !sound || document.hidden) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(end, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.007); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.01);
}
function song(seq, d = 0.148) { seq.forEach((f, i) => { tone(f, f * 1.001, 0.76, 0.205, "sine", i * d); tone(2 * f, 2 * f, 0.4, 0.042, "triangle", i * d); }); }
function thump(v = 1) { tone(124, 36, 0.24, v * 0.43, "sine"); tone(302, 66, 0.074, v * 0.111, "triangle"); }
function hiss(d, v = 1) {
  if (!ac || !sound || document.hidden) return;
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate * d), ac.sampleRate), arr = b.getChannelData(0);
  for (let j = 0; j < arr.length; j++) arr[j] = (rand() - 0.5) * Math.sin((PI * j) / arr.length);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = b; src.connect(f); f.connect(g); g.connect(master); g.gain.value = v * 0.45;
  f.type = "bandpass"; f.frequency.setValueAtTime(4200, ac.currentTime); f.frequency.exponentialRampToValueAtTime(343, ac.currentTime + d); src.start();
}
// Gece ezgisi: re minör, yavaş tel sesi. Dövüşte kaynaktaki davul düzeni (summerBeat) çalar.
const TUNE = [294, 0, 349, 440, 0, 392, 349, 0, 330, 0, 294, 262, 0, 220, 262, 0, 294, 0, 440, 523, 0, 466, 440, 0, 392, 349, 0, 330, 294, 0, 0, 0];
function music(dt) {
  if (!ac || !sound) return;
  if (phase === "play" && !paused) return summerBeat(dt);
  nextNote -= dt; if (nextNote > 0) return;
  nextNote += 0.36; if (nextNote < 0) nextNote = 0.1;
  const f = TUNE[noteAt % TUNE.length] * (biome === DAWN ? 1.122 : 1);
  if (f) { tone(f, f * 0.999, 0.9, 0.05, "triangle"); tone(f * 2, f * 2, 0.35, 0.014, "sine"); }
  if (noteAt % 8 === 0) tone(147, 146, 1.7, 0.055, "sine");
  noteAt++;
}

// ===================================================================================================
// MASAL — bilgi dövüşü yönetir: karanlık fener dağıtamaz, kabuğu yalnız kule ışığı açar
// ===================================================================================================
let idle = 0, napping = false; // son dalgada son dokunuştan beri geçen dövüş süresi
const wake = () => { idle = 0; if (napping) { napping = false; emitView("Wake"); } };
let focus = null, zoomNow = 1, panX = 0, panY = 0, quality = "tam", lite = false, soft = false, running = false, onQuality = null, stats = { frame: 16, bake: 0 };
const gentle = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
function newDuel() {
  duel = { focus: 18, chain: 0, chainLeft: 0, combo: 0, comboLeft: 0, parries: 0, evades: 0, received: 0, summons: 0, highest: 0, seal: null, next: 1.34, order: 0, spirit: null, fx: [], digits: [], notice: "", noticeId: 0, color: ivory, show: 0, hold: 0, sting: 0, after: 0, zoom: 0, dodge: 0, ready: 0, hurt: 0, callout: 0, quick: 0, early: 0, drumStep: 0, drumClock: 0, token: 0, littleAt: -9, prey: null, panX: 0, panY: 0, combatCam: 0 };
}
function noLight() { callout("IŞIK YOK", 0xa9c4ff, 0.8); tone(167, 135, 0.18); }
function weakHit(e) {
  burst(e.x, e.size * 0.6, e.z, 0x8fa4d8, 4, 0.5); if (clock - weakAt < 0.3) return; weakAt = clock; weak++;
  if (weak === 1 || weak % 5 === 0) noLight();
  if (clock - lastHit > 0.1) { lastHit = clock; tone(210, 120, 0.12, 0.07, "triangle"); }
  if (weak >= 5 && darkAge > 6) stall();
}
function clink(e) {
  e.hit = 0.35; e.clinks = (e.clinks || 0) + 1; burst(e.x, e.size * 0.7, e.z, 0xc3d2f2, 3, 0.7);
  if (clock - lastHit > 0.1) { lastHit = clock; tone(1480, 990, 0.09, 0.06, "triangle"); }
  if (!duel.seal && duel.show <= 0) callout(e.sealed !== undefined ? "SÖZ KALKANI! DEFTERİ AÇ" : "KABUK! KULENİN IŞIĞI GEREK", 0xc3d2f2, 0.9);
  if (allLit && e.clinks > 9) openShell(e, honey); // kule menzilinin dışında kalan kabuk oyunu kilitlemez
}
function openShell(e, c) {
  if (!e.shelled || (e.sealed !== undefined && e.sealed >= freed)) return;
  e.shelled = false; e.stun = max(e.stun, 0.8); burst(e.x, e.size * 0.8, e.z, 0xc3d2f2, 22, 1.4); burst(e.x, e.size * 0.8, e.z, c, 10, 1); artBurst(e.x, e.z, 1.9 * e.size, c); tone(880, 1760, 0.3, 0.12, "triangle"); hiss(0.2, 0.6);
  if (!duel.seal && duel.show <= 0) callout("KABUK AÇILDI", honey, 0.7);
}
function dissolve(e, col) {
  fading.push({ ...e, t: 0, hit: 1 }); burst(e.x, e.size * 0.59, e.z, col, e.kind === 3 ? 40 : 8, e.kind === 3 ? 2 : 0.9);
  const f = [523, 587, 698, 784, 880, 1047][kills % 6]; tone(f, f * 1.02, 0.3, 0.08);
}
function stall() { if (!stalled && !allLit && phase === "play") { stalled = true; emitView("Stall"); } }
function mote(x, y, z) { if (loot.length > 90) return; const a = rand() * T, r = 0.6 + rand() * 1.4; loot.push({ x, y, z, dx: r * cos(a), dz: r * sin(a), dy: 2.4 + rand() * 1.6, t: 0, phase: rand() * 6 }); }
function hitWave(x, z, r, c = cyan) { events.push({ k: 7, x, z, y: 0.1, r, c, t: 0, d: 0.4 }); }
function burst(x, y, z, c = honey, n = 12, v = 1) {
  n = lite ? ceil(n * 0.5) : n;
  for (let i = 0; i < n && sparks.length < 520; i++) { const a = rand() * T, r = (1 + rand() * 4) * v; sparks.push({ x, y, z, dx: r * cos(a), dy: (1.6 + rand() * 4) * v, dz: r * sin(a), t: 0, d: 0.22 + rand() * 0.45, c: i % 5 === 0 ? ivory : c, s: 0.033 + rand() * 0.055 }); }
}
const ceil = Math.ceil;
// ===================================================================================================
// KAYNAK: Hanamori (4319–6160) — dövüş akışı, efektler ve hareket (uyarlandı)
// ===================================================================================================
function charge(n) {
  let d = duel;
  if (d.spirit || phase !== "play" || !lamp || !spec.sky) return;
  let old = d.focus;
  d.focus = min(100, d.focus + n);
  if (old < 100 && d.focus >= 100) {
    d.ready = 1.78;
    d.chargedAt = clock;
    song([659, 988, 1318], 0.085);
    hitWave(hero.x, hero.z, 2.28, ether);
  }
}
function beatStop(amt, force) {
  if (gentle) return;
  duel.hold = max(duel.hold, amt);
  duel.sting = max(duel.sting, force);
  shake = max(shake, force * 0.128);
}
function chainGain(n = 1) {
  let d = duel;
  if (d.comboLeft <= 0) d.combo = 0;
  const before = d.combo;
  d.combo += n;
  if (floor(d.combo / 10) > floor(before / 10)) {
    let ticks = floor(d.combo / 10) - floor(before / 10);
    hero.q = max(0, hero.q - 0.84 * ticks);
    charge(3 * ticks);
    tone(987, 1318, 0.184, 0.094);
  }
  d.comboLeft = 2.17;
  d.highest = max(d.highest, d.combo);
  d.quick = 0.143;
}
function artBurst(x, z, r, c, k = "nova", d = 0.52, y = 0) {
  const u = { x, z, y: y || footing(x, z) + 0.135, r, c, k, t: 0, d };
  duel.fx.push(u);
  return u;
}
function hitGlint(e, c, r) {
  let b = artBurst(e.x, e.z, r, c, "spark", 0.238, footing(e.x, e.z) + e.size * 0.826);
  b.a = clock * 12;
}
function impactAudio(weight = 1) {
  tone(166, 39, 0.22, 0.31 * weight, "sine");
  tone(1310, 327, 0.055, 0.074 * weight, "triangle");
  tone(2330, 937, 0.071, 0.04 * weight, "triangle");
  hiss(0.077, 0.5 * weight);
}
function targets(x, z, r, shelledFirst = false) {
  let best = null,
    score = -1e9;
  for (let e of foes)
    if (e.hp > 0 && hypot(e.x - x, e.z - z) <= r + 0.24 * e.size && e.s > bridgeS - 1.4) {
      let a = e.s + 0.42 * e.kind + (shelledFirst && e.shelled ? 90 : 0);
      if (a > score) {
        best = e;
        score = a;
      }
    }
  return best;
}
function slash(p, a, r, life, c, delay = 0) {
  events.push({ k: 6, x: p.x, z: p.z, y: 0.61, r, c, a, t: -delay, d: life });
}
function chief() {
  let lead = null;
  for (let e of foes) if (e.hp > 0 && e.kind === 3 && (!lead || e.s > lead.s)) lead = e;
  return lead;
}
function insideSign(s, p) {
  return s.marks.some((m) => dist(m, p) <= m.r && dist(m, p) >= (m.inner || 0));
}
function breakGuard(e, bonus) {
  if (e.hp <= 0 || e.kind !== 3 || e.broken > 0 || e.shelled) return;
  e.poise = min(100, (e.poise || 0) + bonus);
  if (e.poise >= 100) {
    e.poise = 0;
    e.broken = 2.18;
    e.stun = 2.18;
    if (duel.seal?.source === e) duel.seal = null;
    duel.next = max(duel.next, 2.4);
    artBurst(e.x, e.z, 3.24, 0xffd06d);
    burst(e.x, 1.38, e.z, 0xffdc7c, 21, 1.75);
    callout("KALKAN DAĞILDI", honey, 1.28);
    beatStop(0.046, 0.72);
    impactAudio(1.46);
    song([554, 880], 0.07);
  }
}
function lockOn(p) {
  let e = duel.prey;
  if (!e) return;
  let { x, z } = controller();
  if (e.hp <= 0 || p.dash || x || z || phase !== "play") {
    duel.prey = null;
    walkTo = null;
    return;
  }
  let reach = dist(p, e);
  if (reach > 2.04) walkTo = lanePoint(e.s + (p.s < e.s ? -1.31 : 1.31), e.lane * 0.54);
  else walkTo = null;
}
function markEnemy(e) {
  duel.prey = e;
  let target = lanePoint(e.s + 1.67, e.lane * 0.51);
  walkTo = target;
  tone(707, 427, 0.107, 0.083, "triangle");
}
function onEnemy(x, y) {
  if (phase !== "play") return null;
  let best = null,
    score = 2;
  for (let e of foes) {
    if (e.s < bridgeS - 1.32 || e.hp <= 0) continue;
    const [a, b] = proj(e.x, e.size * 0.79 + footing(e.x, e.z), e.z);
    const r = max(17, scale * cameraZoom * e.size * 0.7);
    const err = hypot((a - x) / r, (b - y) / (r * 1.17));
    if (err < 1 && err < score) {
      score = err;
      best = e;
    }
  }
  return best;
}
function damageDigit(e, n, type = 0) {
  let d = duel;
  if (d.digits.length >= 7) return;
  let big = type > 0;
  if (!big && clock - (d.littleAt || -9) < 0.26) return;
  if (d.digits.some((p) => p.t < 0.27 && dist(p, e) < 1.34 && p.type >= type)) return;
  if (!big) d.littleAt = clock;
  const side = ++d.token % 2 === 0 ? 1 : -1;
  d.digits.push({
    x: e.x,
    z: e.z,
    y: e.size * 1.25 + footing(e.x, e.z) + 0.34,
    t: 0,
    l: big ? 0.75 : 0.496,
    n: round(n),
    type,
    side,
  });
}
function callout(s, c = ivory, t = 0.93) {
  duel.notice = s;
  duel.noticeId = (duel.noticeId || 0) + 1;
  duel.color = c;
  duel.show = t;
  duel.callout = t;
}
function swordChain(p, v) {
  const d = duel;
  if (d.chainLeft <= 0) d.chain = 0;
  let step = d.chain,
    fin = step === 2;
  d.chain = (step + 1) % 3;
  d.chainLeft = 1.23;
  p.form = step;
  p.cd = [0.338, 0.367, 0.543][step];
  p.swipe = 0.28;
  p.a = atan2(v.x - p.x, v.z - p.z);
  const col = !lamp ? 0x6f7fa6 : wand && spec.staff ? WAND[wand.core] || 0xffb343 : fin ? 0xffb343 : step ? 0x8bfafa : 0xffeabc;
  slash(
    p,
    p.a - PI * 0.5 + (step === 1 ? 0.36 : -0.14),
    dist(v, p) + (fin ? 1.74 : 1.17),
    fin ? 0.429 : 0.29,
    col,
  );
  if (fin) {
    slash(p, p.a - 2.21, 3.58, 0.37, ivory, 0.053);
    hitWave(p.x, p.z, 2.66, 0xf18739);
    if (wand && spec.staff && lamp) waveStrike(p, col);
    impactAudio(0.8);
    beatStop(0.028, 0.52);
  }
  let n = 0;
  for (let e of foes) {
    if (e.hp <= 0 || dist(p, e) > (fin ? 3.38 : 2.91) || (!fin && dist(e, v) > 1.76)) continue;
    const critical = fin && (e.slow > 0 || e.kind === 3);
    const power = round(
      strength * (e === v ? [22, 28, 49][step] : fin ? 24 : 10) * (critical ? 1.48 : 1),
    );
    if (e === v && lamp && !e.shelled) {
      damageDigit(e, power, fin ? 1 : 0);
      hitGlint(e, col, fin ? 1.03 : 0.65);
    }
    damage(e, power, col, fin ? 0.26 : 0.049);
    n++;
  }
  if (n) {
    chainGain();
    charge((fin ? 6 : 3) + min(2, n - 1));
  }
  tone([507, 698, 413][step], fin ? 87 : 184, 0.107, fin ? 0.11 : 0.058, "triangle");
  hiss(fin ? 0.229 : 0.118, fin ? 0.76 : 0.47);
}
/** Yeni asa: üçüncü vuruş ileriye bir ışık dalgası yollar; aynı sıradaki gölgeleri deler. */
function waveStrike(p, col) {
  const fx = sin(p.a), fz = cos(p.a);
  for (let j = 1; j <= 5; j++) { artBurst(p.x + fx * j * 1.35, p.z + fz * j * 1.35, 0.75 + j * 0.06, col, "nova", 0.3 + j * 0.06); }
  for (const e of foes) { const dx = e.x - p.x, dz = e.z - p.z, ahead = dx * fx + dz * fz, side = abs(dx * fz - dz * fx); if (e.hp > 0 && ahead > 1.2 && ahead < 7.4 && side < 0.9) { damageDigit(e, 34, 1); damage(e, 34, col, 0.3); } }
  tone(660, 1320, 0.28, 0.1, "triangle");
}
function damage(e, n, col, knock = 0, byTower = false) {
  if (e.hp <= 0) return;
  // MASAL: kabuk yalnız kule ışığında açılır; fenere ışık gelmiyorsa vuruş gölgeyi dağıtamaz.
  if (e.shelled) return clink(e);
  if (!lamp && !byTower) { e.hit = 0.5; e.stun = max(e.stun, 0.12); e.s = max(bridgeS, e.s - knock * 0.3); return weakHit(e); }
  if (e.broken > 0) n *= 1.63;
  if (e.kind === 3 && !e.elite && e.broken <= 0 && knock > 0)
    breakGuard(e, knock >= 1.3 ? 24 : knock >= 0.19 ? 8 : 2);
  e.hp -= n;
  e.hit = 1;
  if (e.hp <= 0) {
    kills++;
    for (let i = [1, 1, 2, 7][e.kind]; i--; ) mote(e.x, e.size * 0.56, e.z);
    dissolve(e, col);
    if (e.kind == 3) {
      if (duel.seal?.source === e) duel.seal = null;
      charge(e.elite ? 16 : 25);
      artBurst(e.x, e.z, 3.52, honey);
      beatStop(0.069, 0.881);
      shake = 0.219;
      thump();
      song([330, 494, 659]);
      callout(e.elite ? "ÖNCÜ IŞIĞA DÖNDÜ" : "KARASİS IŞIĞA DÖNDÜ", honey, 1.16);
    }
  } else {
    e.s -= knock * (e.kind == 3 ? 0.24 : e.kind == 2 ? 0.59 : 1);
    e.stun = max(e.stun, knock * 0.246);
    burst(e.x, e.size * 0.67, e.z, col, 4);
  }
  if (clock - lastHit > 0.082) {
    lastHit = clock;
    tone(376, 123, 0.083, 0.093, "triangle");
  }
}
function cast(which, placed = null) {
  if (phase != "play" || paused) return;
  let p = hero;
  if (which == 0) {
    if (p.spinCD > 0) {
      if (p.spinCD < 0.159) duel.early = 0.17;
      return;
    }
    duel.early = 0;
    p.spinCD = 5 * haste;
    p.spin = 0.52;
    const s = duel.seal;
    const perfect = s && s.duration - s.age <= s.parry && insideSign(s, p);
    if (perfect) resolveSign(s);
    p.cd = 0.28;
    shake = 0.142;
    hiss(0.38, 1.9);
    thump();
    for (let j = 0; j < 5; j++)
      slash(p, j * 1.83, 3.91 + j * 0.26, 0.43, j % 2 ? 0xffd583 : 0x7cffe9, j * 0.058);
    hitWave(p.x, p.z, 4.63);
    burst(p.x, 0.5, p.z, cyan, 21, 1.84);
    let count = 0,
      shatter = 0;
    for (let e of foes)
      if (e.hp > 0 && dist(e, p) < 4.04 + e.size * 0.38) {
        const frozen = e.slow > 0;
        const n = round((frozen ? 114 : 63) * strength);
        if (frozen) {
          shatter++;
          burst(e.x, 0.73, e.z, ice, 9, 1.53);
          e.slow = 0;
        }
        if ((count++ === 0 || e.kind === 3) && lamp && !e.shelled) {
          damageDigit(e, n, frozen ? 2 : 1);
          hitGlint(e, ice, 0.99);
        }
        damage(e, n, cyan, 1.65);
      }
    if (count) {
      chainGain(count);
      charge(min(17, 4 + count * 2));
      if (shatter && !duel.seal && lamp) callout("BUZ IŞIĞI ×" + shatter, ice);
      beatStop(0.026, 0.72);
    }
    artBurst(hero.x, hero.z, 4.24, ether, "vortex", 0.644);
    if (perfect) callout("TAM KARŞI VURUŞ!", ether, 1.27);
  } else {
    if (p.q > 0 || !spec.sun) return;
    if (!lamp) return noLight();
    let best,
      value = -1;
    for (let e of foes) {
      if (e.hp <= 0 || e.s < bridgeS - 0.95) continue;
      let v = e.s * 0.42 + (e.kind == 3 ? 8 : 0);
      for (let e2 of foes) if (e2.hp > 0 && dist(e, e2) < 2.75) v += 1 + e2.kind * 0.68;
      if (v > value) {
        value = v;
        best = e;
      }
    }
    if (!best) {
      callout("GÖLGE YOK", ivory, 0.6);
      return;
    }
    p.q = 12 * haste;
    if (duel.prey?.hp > 0) best = duel.prey;
    let x = best.x,
      z = best.z;
    for (let j = 0; j < 3; j++)
      events.push({ k: 8, x, z, y: 3.43, r: 1.88, c: fire, t: -0.31 * j, d: 0.56, hit: false });
    song([440, 660, 880], 0.067);
  }
}
function dashTo(tx, tz) {
  if (paused) return false;
  const p = hero;
  if (p.dash || p.dashCD > 0) return false;
  let target;
  if (tx !== undefined) target = limitArena(tx, tz);
  else {
    let { x, z } = controller();
    if (!x && !z && duel.seal && insideSign(duel.seal, p)) {
      const s = duel.seal;
      let pts = [
        lanePoint(p.s - 4.65, 0),
        lanePoint(p.s + 4.65, 0),
        lanePoint(p.s - 3.62, -0.6),
        lanePoint(p.s + 3.62, 0.6),
      ];
      if (s.kind === 1) pts.unshift(lanePoint(s.marks[0].s, 0));
      target =
        pts.find((a) => !insideSign(s, a)) || pts.sort((a, b) => abs(b.s - p.s) - abs(a.s - p.s))[0];
    } else if (!x && !z && walkTo) target = walkTo;
    else {
      if (!x && !z) {
        x = sin(p.a);
        z = cos(p.a);
      }
      const dir = route(p.s),
        scaleBy = 4.65 / hypot(x, z);
      target = lanePoint(
        p.s + scaleBy * (x * dir.tx + z * dir.tz),
        p.l + scaleBy * (z * dir.tx - x * dir.tz),
      );
    }
  }
  let ds = target.s - p.s,
    dl = target.l - p.l;
  let len = hypot(ds, dl),
    k = min(1, 4.65 / max(0.001, len));
  if (len < 0.23) return false;
  const end = lanePoint(p.s + ds * k, p.l + dl * k);
  // Parameterize by travel distance so tight bends cannot accelerate the dash.
  const arc = [0];
  let prev = p;
  for (let j = 1; j <= 44; j++) {
    const v = lanePoint(mix(p.s, end.s, j / 44), mix(p.l, end.l, j / 44));
    arc.push(arc[j - 1] + dist(v, prev));
    prev = v;
  }
  if (arc[44] < 0.15) return false;
  duel.dodge = 0.34;
  if (duel.seal && insideSign(duel.seal, p)) duel.seal.dodge = true;
  if (phase === "play") {
    artBurst(p.x, p.z, 1.116, ice, "nova", 0.285);
    tone(425, 107, 0.16, 0.11, "triangle");
  }
  p.dash = { s: p.s, l: p.l, end, d: 0.094 + 0.026 * arc[44], arc, j: 1, t: 0, seen: new Set() };
  p.dashCD = phase === "play" ? 2.48 * haste : 0.56;
  p.a = atan2(end.x - p.x, end.z - p.z);
  p.visualYaw = p.a;
  walkTo = null;
  dashTrace = [];
  dashDust = 0;
  hiss(0.18, 0.74);
  tone(309, 1026, 0.17, 0.07, "triangle");
  return true;
}
function controller() {
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    z = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  if (joystick?.drag) {
    if (joystick.fixed && hypot(joystick.x - joystick.x0, joystick.y - joystick.y0) < 7)
      return { x: 0, z: 0 };
    x = joystick.x - joystick.x0;
    z = (joystick.y - joystick.y0) / S;
  }
  return { x, z };
}
function moveHero(p, dt) {
  const beforeX = p.x,
    beforeZ = p.z;
  let { x, z } = controller();
  if (x || z) walkTo = null;
  let step = 8.75 * dt;
  if (walkTo) {
    const b = walkTo;
    let u = b.s - p.s,
      v = b.l - p.l,
      m = hypot(u, v);
    let arc = dist(route(p.s - 0.08, p.l), route(p.s + 0.08, p.l)) / 0.16;
    let t = min(1, step / max(hypot(u * clamp(arc, 0.64, 2), v), 1e-6));
    placeHero(p.s + u * t, p.l + v * t);
    if (m < 0.085) {
      walkTo = null;
      if (b.face) p.face = b.face;
    }
  } else if (x || z) {
    const d = route(p.s),
      mag = hypot(x, z);
    let ds = (x * d.tx + z * d.tz) / mag,
      dl = (z * d.tx - x * d.tz) / mag;
    // Transform the input into the tangent frame. Adjust for the different
    // arc lengths on the inside and outside of a bend.
    let left = route(p.s - 0.08, p.l),
      right = route(p.s + 0.08, p.l);
    let scaleAlong = clamp(0.16 / max(0.01, dist(left, right)), 0.56, 1.8);
    if (joystick?.drag) step *= min(1, mag / 30);
    placeHero(p.s + step * ds * scaleAlong, p.l + step * dl);
  }
  const vx = p.x - beforeX,
    vz = p.z - beforeZ,
    r = hypot(vx, vz);
  if (r > 0.0001) {
    if (floor(p.gait / PI) !== floor((p.gait + r * 2.04) / PI)) {
      for (let n = 0; n < 3; n++)
        sparks.push({
          x: p.x + rand() * 0.28 - 0.14,
          y: footing(p.x, p.z) + 0.17,
          z: p.z,
          dx: -vx / r,
          dy: 0.35 + rand(),
          dz: -vz / r,
          t: 0,
          d: 0.21 + rand() * 0.18,
          c: 0xffd8a8,
          s: 0.044,
        });
    }
    p.gait += r * 2.04;
    if (p.swipe < 0.065) p.a = atan2(vx, vz);
    p.face = null;
  } else if (p.face) p.a = atan2(p.face.x - p.x, p.face.z - p.z);
  p.speed = mix(p.speed, clamp(r / (dt * 7.94)), 1 - exp(-dt * 22));
}
function dashMotion(p, dt) {
  p.dashCD = max(0, (p.dashCD || 0) - dt);
  if (!p.dash) return;
  const d = p.dash;
  d.t = min(1, d.t + dt / d.d);
  const distance = (1 - (1 - d.t) ** 1.48) * d.arc[44];
  while (d.j < 44 && d.arc[d.j] < distance) d.j++;
  const f =
    d.t >= 1
      ? 1
      : (d.j - 1 + clamp((distance - d.arc[d.j - 1]) / max(1e-7, d.arc[d.j] - d.arc[d.j - 1]))) / 44;
  const x = p.x,
    z = p.z;
  placeHero(mix(d.s, d.end.s, f), mix(d.l, d.end.l, f));
  const dx = p.x - x,
    dz = p.z - z,
    len = dx * dx + dz * dz;
  if (len > 0.0000001) {
    p.a = atan2(dx, dz);
    const near = (o) => {
      const a = clamp(((o.x - x) * dx + (o.z - z) * dz) / len);
      return hypot(o.x - x - dx * a, o.z - z - dz * a);
    };
    if (phase === "play")
      for (let e of foes) {
        if (e.hp <= 0 || d.seen.has(e) || near(e) > 0.74 + 0.32 * e.size) continue;
        d.seen.add(e);
        if (d.seen.size === 1) hitGlint(e, ice, 0.98);
        if (d.seen.size <= 7) charge(2.84);
        chainGain();
        damage(e, 22 * strength, cyan, 0.22);
      }
    for (let c of loot) if (near(c) < 2.74) c.fly = true;
    const step = sqrt(len);
    for (; dashDust < step; dashDust += 0.088) {
      let k = dashDust / step,
        xx = x + k * dx,
        zz = z + k * dz;
      dashTrace.push({ x: xx, z: zz, y: 0.49 + footing(xx, zz) + 0.42 * sin(PI * d.t), a: p.a, t: 0 });
    }
    dashDust -= step;
  }
  if (d.t === 1) {
    p.dash = null;
    if (d.seen.size >= 3) {
      p.dashCD = min(p.dashCD, 0.424);
      p.spinCD = max(0, p.spinCD - 1.33);
      impactAudio(0.83);
      beatStop(0.024, 0.5);
      if (!duel.seal && duel.show <= 0) lamp && callout("ATILMA ×" + d.seen.size, honey, 0.67);
      hitWave(p.x, p.z, 2.19, 0xff5722);
      song([494, 740], 0.046);
      slash(p, p.a - 1.61, 2.45, 0.34, 0xff6326);
    }
    burst(p.x, 0.48, p.z, 0xffdf9e, 11, 0.68);
    hitWave(p.x, p.z, 1.32, 0xffcb81);
  }
}
function showTrail() {
  for (let i = 0; i < dashTrace.length; i++) {
    const v = dashTrace[i],
      a = 1 - v.t / 0.31;
    if (i > 0 && i % 2 === 0) {
      const u = dashTrace[i - 2];
      for (let j of [-1, 1]) {
        let spread = 0.33 * j + 0.12 * cos(13 * v.t + v.y * 2);
        const X = cos(v.a) * spread,
          Z = -sin(v.a) * spread;
        rod(
          u.x + X,
          u.y + 0.28 * j + 0.29,
          u.z + Z,
          v.x + X,
          v.y + 0.28 * j + 0.29,
          v.z + Z,
          0.032 * a + 0.002,
          j > 0 ? 0xffd389 : 0x2bfff7,
          10,
        );
      }
    }
    const r = a * 0.4;
    sprite(1, v.x, v.y, v.z, r + 0.03, r + 0.03, 0x34d5ff, 0.25 * a, 0, 0, 0.017);
    let w = 0.27 * sin(i * 0.116 + v.t * 4);
    spark(
      v.x + w * cos(v.a),
      v.y + 0.04 * sin(i * 0.56),
      v.z - w * sin(v.a),
      0.117 * a,
      0x91ffff,
      0.69 * a,
      i * 0.15,
    );
  }
  if (phase === "play" && hero.dashCD > 0) {
    for (let i = 0; i < 18; i++) {
      let theta = (i * T) / 18;
      const f = 1 - hero.dashCD / (2.48 * haste);
      let x = hero.x + 0.919 * sin(theta),
        z = hero.z + 0.919 * cos(theta);
      sprite(
        2,
        x,
        footing(hero.x, hero.z) + 0.09,
        z,
        0.049,
        0.049,
        cyan,
        i / 18 < f ? 0.9 : 0.18,
        0,
        1,
        0.004,
      );
    }
  }
}
function prepareSign() {
  const d = duel;
  let e = chief();
  if (e?.broken > 0) {
    d.next = 0.32;
    return;
  }
  if (!e) {
    for (let u of foes)
      if (
        u.hp > 0 &&
        u.s > bridgeS - 1.17 &&
        (!e || u.kind > e.kind || (u.kind === e.kind && u.hp > e.hp))
      )
        e = u;
  }
  if (!e) {
    d.next = 0.24;
    return;
  }
  const high = e.kind === 3 && !e.elite,
    angry = !!e.rage;
  let n = d.order++,
    kind = 0;
  if (high || spec.signs > 1) kind = (n + spec.signs) % 3;
  if (n === 0 && spec.first) kind = 0;
  if (angry) kind = (n + 1) % 3;
  const dir = hero.s < (minS + maxS) * 0.5 ? 1 : -1;
  const span = kind === 2 ? 1.63 : kind === 1 ? 2.8 : high ? 2.94 : 2.47;
  const duration = (high ? 1.38 : 1.51) + (kind === 1 ? 0.24 : 0) - (angry ? 0.251 : 0) + (easy ? 0.9 : 0.25);
  const spot = { ...lanePoint(hero.s, hero.l), r: span };
  const marks = [spot];
  if (kind === 2) {
    for (let i = 1; i <= (angry ? 2 : 1); i++) {
      const v = lanePoint(hero.s + i * dir * 3.28, hero.l * 0.32);
      if (abs(v.s - marks[marks.length - 1].s) > 2.31) marks.push({ ...v, r: span });
    }
  }
  if (kind === 1) {
    // Standing in the pale central eye is safe.
    Object.assign(spot, lanePoint(hero.s + dir * 2.37, 0), { r: 4.09, inner: 1.56 });
  }
  d.seal = {
    source: e,
    kind,
    marks,
    age: 0,
    duration,
    parry: (0.435 + (spec.first ? 0.069 : 0)) * (easy ? 1.6 : 1),
    angry,
    high,
    dodge: false,
  };
  e.ritual = duration;
  tone(122, 190, 0.39, 0.181, "triangle");
  tone(523, 494, 0.43, 0.098);
  tone(262, 220, 0.58, 0.128);
}
function resolveSign(s) {
  const d = duel,
    e = s.source;
  d.seal = null;
  const inZone = insideSign(s, hero);
  const parry = inZone && hero.spin > 0.04;
  const evade = d.dodge > 0 && (inZone || s.dodge);
  const clear = parry || evade || !inZone;
  if (e) e.ritual = 0;
  for (const m of s.marks) {
    const c = parry ? ether : evade ? ice : 0xff4036;
    const v = artBurst(m.x, m.z, m.r, c, s.kind === 1 ? "rift" : "eruption", 0.57);
    v.inner = m.inner || 0;
    if (!v.inner) burst(m.x, 0.2, m.z, c, 16, 1.27);
  }
  if (parry || evade) {
    const col = parry ? ether : honey;
    hero.dashCD = 0;
    hero.spinCD = parry ? 0.74 : max(0, hero.spinCD - 2.06);
    if (parry) d.parries++;
    else d.evades++;
    callout(parry ? "TAM KARŞI VURUŞ!" : "TAM KAÇIŞ!", col, 1.17);
    chainGain(3);
    charge(parry ? 32 : 20);
    hitWave(hero.x, hero.z, 3.1, col);
    artBurst(hero.x, hero.z, 3.61, col);
    if (e && e.hp > 0) {
      if (parry) {
        const pow = round(83 * strength + 0.094 * e.maxhp);
        damageDigit(e, pow, 2);
        damage(e, pow, col, 1.18);
        events.push({
          k: 12,
          x: hero.x,
          y: 1.04,
          z: hero.z,
          X: e.x,
          Y: e.size * 0.84,
          Z: e.z,
          t: 0,
          d: 0.33,
          c: ether,
        });
        if (e.hp > 0) e.stun = max(0.88, e.stun);
        breakGuard(e, 62);
      } else breakGuard(e, 31);
    }
    if (parry) hp = min(100, hp + 2);
    d.after = 0.34;
    beatStop(0.052, 0.96);
    song([880, 1319, 1760], 0.054);
    impactAudio();
  } else if (!clear) {
    const loss = (s.high ? (s.angry ? 12 : 9) : 6) * (easy ? 0.4 : 1);
    d.received++;
    d.combo = 0;
    d.hurt = 0.38;
    hp = max(0, hp - loss);
    flash = 0.891;
    beatStop(0.041, 0.89);
    thump(1.41);
    callout("MEYDANIN IŞIĞI AZALDI", 0xffb08f, 0.9);
    if (!hp) dim();
  } else {
    thump(0.68);
    charge(4);
  }
  d.next = (s.angry ? 1.27 : s.high ? 1.81 : 2.24) + (easy ? 1.6 : 0.5);
}
function unleash() {
  let d = duel;
  if (phase !== "play" || paused || d.spirit || !spec.sky) return;
  if (!lamp) return noLight();
  if (d.focus < 100) {
    callout("ÖNCE IŞIK TOPLA", honey, 0.91);
    return;
  }
  let lead = foes.reduce((a, b) => (b.hp > 0 && b.s > bridgeS - 1.67 && (!a || b.s > a.s) ? b : a), null);
  if (!lead && spawned < queue.length) lead = { s: bridgeS + 3.72 };
  if (!lead) return;
  const start = min(total, lead.s + 2.26);
  d.spirit = {
    t: 0,
    d: 1.87,
    from: start,
    to: max(bridgeS - 1.75, start - 16.2),
    seen: new Set(),
    s: start,
    x: hero.x,
    z: hero.z,
  };
  d.summons++;
  d.focus = 0;
  d.ready = 0;
  artBurst(hero.x, hero.z, 3.42, honey);
  burst(hero.x, 0.7, hero.z, honey, 20, 1.37);
  callout("DOKUZ KUYRUKLU ANKA", honey, 1.37);
  d.after = 0.44;
  beatStop(0.025, 0.47);
  tone(116, 54, 1.31, 0.33);
  tone(146.8, 293.6, 0.65, 0.126, "triangle");
  song([294, 440, 587, 880, 1175], 0.101);
  hiss(0.9, 0.86);
}
function spiritTick(dt) {
  let v = duel.spirit;
  if (!v) return;
  v.t += dt;
  const f = clamp((v.t - 0.26) / 1.42);
  v.s = mix(v.from, v.to, f * f * (2.55 - 1.55 * f));
  let spot = route(v.s, 0);
  v.x = spot.x;
  v.z = spot.z;
  v.a = spot.a + PI;
  if (v.t > 0.24)
    for (let e of foes) {
      if (e.hp <= 0 || v.seen.has(e) || abs(e.s - v.s) > 1.8) continue;
      v.seen.add(e);
      const high = e.kind === 3;
      const n = round((high ? 255 : 120) * strength);
      if (high || v.seen.size % 5 === 1) {
        hitGlint(e, honey, 1.15);
        damageDigit(e, n, 2);
      }
      damage(e, n, honey, 1.26);
      breakGuard(e, 41);
      if (e.hp > 0) e.stun = max(e.stun, high ? 0.72 : 1.1);
      if (v.seen.size % 4 === 1) {
        impactAudio(0.714);
        duel.sting = 0.61;
      }
      chainGain();
    }
  if (v.t > v.d) {
    duel.spirit = null;
    hitWave(v.x, v.z, 2.3, ice);
  }
}
function raidTick(dt) {
  const d = duel;
  panBattle(d, dt);
  d.show -= dt;
  d.hurt -= dt;
  d.dodge -= dt;
  d.ready -= dt;
  d.quick -= dt;
  d.chainLeft -= dt;
  d.comboLeft -= dt;
  d.sting *= exp(-14 * dt);
  d.after -= dt;
  d.zoom = mix(d.zoom, phase === "play" && d.spirit ? 1 : 0, 1 - exp(-dt * 5.5));
  for (let f of d.fx) f.t += dt;
  if (d.fx.length) d.fx = d.fx.filter((f) => f.t < f.d);
  for (let f of d.digits) f.t += dt;
  if (d.digits.length) d.digits = d.digits.filter((f) => f.t < f.l);
  spiritTick(dt);
  if (phase !== "play") {
    d.seal = null;
    return;
  }
  for (let e of foes)
    if (e.hp > 0 && e.kind === 3) {
      e.broken = max(0, (e.broken || 0) - dt);
      e.trailing = max(e.hp, (e.trailing || e.maxhp) - dt * 0.37 * e.maxhp);
      if (!e.elite && e.hp <= 0.5 * e.maxhp && !e.rage) {
        e.rage = true;
        e.vel *= 1.18;
        e.roar = 0.67;
        if (!d.seal) d.next = min(0.47, d.next);
        callout("KARASİS KÖPÜRDÜ", 0xff8658);
        artBurst(e.x, e.z, 3.3, 0xff4635);
        thump(1.18);
        tone(171, 57, 0.76, 0.158, "triangle");
      }
      e.roar = max(0, (e.roar || 0) - dt);
    }
  if (d.seal) {
    const s = d.seal;
    s.age += dt;
    if (s.age > s.duration - s.parry && !s.warned) {
      s.warned = true;
      tone(770, 883, 0.139, 0.13);
      tone(1155, 1324, 0.13, 0.058);
    }
    if (s.age >= s.duration) resolveSign(s);
  } else if (spec.signs && lamp && (d.next -= dt) <= 0) prepareSign();
}
function panBattle(d, dt) {
  let focus = d.spirit || hero;
  d.panX = mix(d.panX || 0, (focus.x - cx) / viewW, 1 - exp(-3.36 * dt));
  d.panY = mix(d.panY || 0, ((focus.z - cz) * S - C * 1.14) / viewH, 1 - exp(-3.36 * dt));
  d.combatCam = mix(d.combatCam || 0, phase === "play" && !gentle ? 1 : 0, 1 - exp(-3.27 * dt));
}
function aimIndicator() {
  let aim = null;
  if (aim?.target) {
    const a = aim.target,
      y = footing(a.x, a.z) + 0.19;
    ring(a.x, y, a.z, 3.845, 0xffd459, 1, 0.016);
    sprite(13, a.x, y, a.z, 3.63, 3.63, honey, 1, 0.54 * clock, 1, 0.018, 0.6);
    sprite(2, a.x, y, a.z, 4.133, 4.133, 0xe07c1f, 0.314, 0, 1, 0.009, 0.3, false);
    spark(a.x, y + 0.77, a.z, 0.42, honey, 0.87);
  }
  let e = duel.prey;
  if (e && e.hp > 0 && phase === "play") {
    const y = footing(e.x, e.z) + e.size * (e.kind === 3 ? 2.08 : 1.69) + 0.195 + 0.08 * sin(clock * 5.2);
    const a = 0.225;
    for (let i of [-1, 1]) rod(e.x, y, e.z, e.x + i * a, y + 0.257, e.z, 0.048, 0xffd982, 10);
    ring(e.x, footing(e.x, e.z) + 0.143, e.z, e.size, honey, 0.83);
  }
}
function arenaEffects() {
  aimIndicator();
  const d = duel,
    s = d.seal;
  if (s) {
    const f = clamp(s.age / s.duration);
    let hot = s.duration - s.age <= s.parry;
    const c = hot ? 0xffce47 : 0xff4437;
    for (let m of s.marks) {
      const r = m.r,
        y = footing(m.x, m.z) + 0.085;
      sprite(m.inner ? 11 : 10, m.x, y, m.z, r * 1.09, r * 1.09, c, 1, 0, 1, 0.009, f, false);
      if (hot) ring(m.x, y + 0.034, m.z, r * 1.16, honey, 0.945, 0.021);
      for (let i = 0; i < 8; i++) {
        let a = i * PI * 0.25 + f * 1.68;
        let x = m.x + 0.986 * r * cos(a),
          z = m.z + 0.986 * r * sin(a);
        spark(x, y + 0.098, z, 0.069 + 0.114 * f, c, 0.853);
        if (f > 0.68) sprite(8, x, y + 0.26, z, 0.18, 0.54, c, (f - 0.68) * 1.86, 0, 0, 0.02, f);
      }
    }
    let p = s.source;
    if (p && p.hp > 0) {
      const y = footing(p.x, p.z) + p.size * 1.83 + 0.166;
      sprite(13, p.x, y, p.z, 0.79, 0.79, c, 0.88, f * PI, 0, 0.022, f);
      aura(p.x, y, p.z, 1.32, c, 0.81, 0.058);
      spark(p.x, y, p.z, 0.274, c, 1);
    }
  }
  if (d.spirit) anka(d.spirit);
  for (let e of foes)
    if (e.kind === 3 && !e.elite) {
      let r = e.size * (1.29 + 0.076 * sin(2.85 * clock)),
        h = footing(e.x, e.z);
      if (e.broken > 0) {
        for (let i = 0; i < 3; i++) {
          let a = i * 2.094 + clock * 5;
          spark(e.x + 0.61 * cos(a), h + 1.59 * e.size, e.z + 0.61 * sin(a), 0.2, ice, 0.91, a);
        }
      } else {
        sprite(
          13,
          e.x,
          h + 0.125,
          e.z,
          r,
          r,
          e.rage ? 0xff453b : 0xffaa35,
          e.rage ? 0.95 : 0.58,
          clock * 0.307,
          1,
          0.002,
          0,
        );
        if (e.rage)
          for (let i = 0; i < 8; i++) {
            let a = i * PI * 0.25 + tintSpin(clock),
              t = (clock * 1.32 + 0.49 * i) % 1;
            sprite(
              8,
              e.x + cos(a) * 1.181,
              h + 0.653 + t * 1.6,
              e.z + sin(a) * 1.181,
              0.37,
              1.01,
              0xff461c,
              0.9 * (1 - t),
              0.15 * sin(a),
              0,
              0.009,
              t,
            );
          }
      }
    }
  for (let b of d.fx) {
    const { x, y, z, r, c, k } = b,
      t = clamp(b.t / b.d),
      f = 1 - t;
    if (k === "spark") {
      spark(x, y, z, r * (0.4 + f * 0.6), c, f, b.a);
      sprite(4, x, y, z, r * 1.32, r * 0.39, 0xfff8c2, f, b.a + 0.883, 0, 0.048);
      aura(x, y, z, r * 1.3, c, 0.711 * f, 0.04);
    } else if (k === "vortex") {
      sprite(12, x, y + 0.38, z, 1.22 * r, 1.22 * r, c, 0.465, t * 2, 1, 0.022, t);
      for (let i = 0; i < 3; i++) {
        let a = (i * T) / 3 + t * 5.45;
        spark(x + r * 0.744 * cos(a), y + 0.63 + t * 0.42, z + r * 0.744 * sin(a), 0.39, c, 0.69 * f, -a);
      }
    } else if (k === "rift" || k === "eruption") {
      const peak = sin(PI * sqrt(t));
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        const R = r * (k === "rift" ? 0.714 : 0.616) * (0.45 + 0.69 * t);
        const v = peak * (1.52 + 0.73 * sin(26 * j));
        const xx = x + cos(a) * R,
          zz = z + sin(a) * R;
        sprite(8, xx, y + v * 0.64, zz, 0.442, v, c, 0.859 * peak, -cos(a) * 0.46, 0, 0.017, t);
        if (t < 0.62) cyl(xx, y + v * 0.22, zz, 0.144 * f, v * 0.85, c, 10, "peak", a, 0.46);
      }
      ring(x, y, z, r * 1.153, c, f);
      if (k !== "rift") sprite(14, x, y, z, r, r, c, f, t, 1, 0.016, t);
    } else {
      let g = sqrt(t),
        radius = r * (0.47 + 0.53 * g);
      sprite(13, x, y, z, radius, radius, c, f, 0.671 * t, 1, 0.01, t);
      sprite(14, x, y + 0.041, z, radius, radius, c, f, t * 1.12, 1, 0.012, t);
      if (k === "solar") {
        for (let j = 0; j < 6; j++) {
          let a = (j * T) / 6;
          sprite(
            8,
            x + 1.33 * g * cos(a),
            y + 0.96,
            z + 1.33 * g * sin(a),
            0.352,
            2.33,
            c,
            0.71 * f,
            -0.43 * cos(a),
            0,
            0.012,
            t,
          );
        }
      }
    }
  }
}
function tintSpin(t) {
  return t * 0.78;
}
function summerBeat(dt) {
  let d = duel;
  d.drumClock -= dt;
  if (d.drumClock > 0) return;
  const b = d.drumStep++,
    n = b % 16,
    high = !!chief();
  const root = [146.83, 130.81, 116.54, 110][floor(b / 16) % 4],
    stride = high ? 0.244 : 0.265;
  d.drumClock += stride;
  if (n === 0 || n === 8 || n === 11 || (n === 6 && high)) {
    tone(root * 0.501, root * 0.5, 0.912, 0.086);
    tone(164, 58, 0.284, 0.19);
    tone(327, 118, 0.154, 0.073, "triangle");
  }
  if (n === 4 || n === 12 || (n === 14 && high)) {
    tone(261, 161, 0.139, 0.089, "triangle");
    tone(721, 533, 0.059, 0.038);
    if (high) tone(387, 112, 0.126, 0.073, "sine", 0.097);
  }
  if (n === 0 || n === 5 || n === 8 || n === 13 || n === 15 || (high && n === 2)) {
    let pitch = [293.66, 349.23, 440, 523.25, 587.33, 466.16, 392, 349.23][
      (floor(b / 16) * 3 + floor(n * 0.5)) % 8
    ];
    tone(pitch * 1.009, pitch, 0.65, 0.104, "sine");
    tone(pitch * 2, pitch * 1.999, 0.234, 0.037, "triangle");
  }
}
function stepShots(dt) {
    for (let s of shots) {
      let e = s.e,
        dx = e.x - s.x,
        dz = e.z - s.z,
        dy = e.size * 0.7 - s.y,
        d = hypot(dx, dy, dz),
        r = dt * 19;
      if (d <= r + 0.08) {
        if (e.hp > 0) {
          const power = lens[s.type].power;
          openShell(e, s.c);
          damage(e, power, s.c, 0, true);
          if (s.type === 0) {
            let radius = 1.13 + 0.18 * 2;
            for (let u of foes)
              if (u !== e && u.hp > 0 && dist(e, u) < radius) damage(u, power * 0.46, fire, 0, true);
            hitWave(e.x, e.z, radius, fire);
          } else if (s.type === 1) {
            for (let u of foes)
              if (u.hp > 0 && dist(e, u) < 1.81) {
                u.slow = max(u.slow, 0.82 + 0.29 * 2);
                if (u !== e) damage(u, power * 0.23, cyan, 0, true);
              }
            hitWave(e.x, e.z, 1.84, cyan);
          } else {
            let zapped = new Set([e]),
              last = e;
            for (let n = 0; n < 2 + 1; n++) {
              let best = null,
                d = 2.49;
              for (let u of foes)
                if (u.hp > 0 && !zapped.has(u) && dist(last, u) < d) {
                  d = dist(last, u);
                  best = u;
                }
              if (!best) break;
              zapped.add(best);
              events.push({
                k: 12,
                x: last.x,
                z: last.z,
                y: last.size * 0.79,
                X: best.x,
                Z: best.z,
                Y: best.size * 0.79,
                c: s.c,
                t: 0,
                d: 0.22,
              });
              damage(best, power * 0.76 ** (n + 1), s.c, 0, true);
              last = best;
            }
          }
        } else burst(s.x, s.y, s.z, s.c, 4);
        s.dead = true;
      } else {
        s.x += (dx * r) / d;
        s.z += (dz * r) / d;
        s.y += (dy * r) / d;
        s.a = atan2(dy * C - dz * S, dx);
      }
    }
    shots = shots.filter((s) => !s.dead);
}
function updateFx(dt) {
  if (dashTrace.length) dashTrace = dashTrace.filter((v) => (v.t += dt) < 0.31);
  for (let e of events) {
    e.t += dt;
    if (e.k == 8 && e.t >= 0.11 && !e.hit) {
      e.hit = true;
      shake = 0.196;
      thump();
      hiss(0.23, 0.95);
      hitWave(e.x, e.z, 3.48, gold);
      burst(e.x, 0.4, e.z, fire, 26, 1.72);
      for (let u of foes)
        if (u.hp > 0 && dist(e, u) < 3.31) {
          let power = round(49 * strength);
          if ((!e.first || u.kind === 3) && !u.shelled) damageDigit(u, power, 1);
          e.first = true;
          damage(u, power, fire, 0.2);
          chainGain();
        }
      if (e.first) charge(3.75);
      artBurst(e.x, e.z, 3.42, 0xffa52a, "solar", 0.39);
    }
  }
  events = events.filter((e) => e.t < e.d);
  for (let p of sparks) {
    p.t += dt;
    p.dy -= 11 * dt;
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    p.z += p.dz * dt;
  }
  sparks = sparks.filter((p) => p.t < p.d && p.y > 0);
}
function combatEffects() {
  arenaEffects();
  showTrail();
  for (let s of shots) {
    aura(s.x, s.y, s.z, 0.61, s.c, 0.86);
    spark(s.x, s.y, s.z, 0.21, 0xfff8d0);
    sprite(2, s.x, s.y, s.z, 0.261, 0.069, s.c, 0.92, s.a, 0, 0.01);
  }
  for (let e of events)
    if (e.t >= 0) {
      let t = e.t / e.d,
        c = e.c,
        r = e.r;
      if (e.k == 12) {
        let prev = [e.x, e.y, e.z];
        for (let j = 1; j <= 6; j++) {
          const u = j / 6,
            q = j === 6 ? 0 : 0.16,
            next = [
              mix(e.x, e.X, u) + q * sin(j * 44),
              mix(e.y, e.Y, u) + q * sin(51 * j),
              mix(e.z, e.Z, u) + q * cos(17 * j),
            ];
          rod(...prev, ...next, (1 - t) * 0.047, c, 10);
          spark(...next, 0.095, c, 0.9 * (1 - t));
          prev = next;
        }
      }
      if (e.k == 6) sprite(6, e.x, e.y, e.z, r, r, c, r > 3.8 ? 0.78 : 1, e.a + 0.37 * t, 1, 0.029, t);
      if (e.k == 7) {
        let v = r * (1 - (1 - t) ** 3);
        sprite(7, e.x, e.y, e.z, v, v, c, 1 - t, 0, 1, 0.01, t);
      }
      if (e.k == 8) {
        let k = sin(PI * sqrt(t));
        sprite(8, e.x, e.y, e.z, r * k, 5.28, c, k, 0, 0, 0.079, t);
        aura(e.x, 0.35, e.z, 3.13, c, k * 0.92, 0.021);
        ring(e.x, 0.16, e.z, 3.67, gold, k);
      }
    }
  for (let p of sparks) {
    let q = 1 - p.t / p.d;
    sprite(
      9,
      p.x,
      p.y,
      p.z,
      p.s * q,
      p.s * 2.5 * q,
      p.c,
      0.95,
      atan2(-p.dx, p.dy * C - p.dz * S),
      0,
      0.013,
    );
  }
  if (walkTo && !duel.prey) {
    const dest = walkTo;
    ring(dest.x, 0.12 + footing(dest.x, dest.z), dest.z, 0.43 + 0.074 * sin(clock * 9), honey, 0.86);
    const len = abs(hero.s - dest.s);
    for (let i = 0.48 + ((clock * 2.4) % 0.54); i < len; i += 0.54) {
      let v = lanePoint(mix(hero.s, dest.s, i / len), mix(hero.l, dest.l, i / len));
      spark(v.x, 0.17 + footing(v.x, v.z), v.z, 0.083, 0xffe6a8, 0.8);
    }
  }
}

// ===================================================================================================
// MASAL — dalga, hareket, kamera, döngü
// ===================================================================================================
function enemy(kind, lane, s, o = {}) {
  const size = kind === 3 ? (o.final ? 2 : o.elite ? 1.5 : 1.75) : [0.98, 0.84, 1.2][kind], base = spec.hp * (easy ? 0.72 : 1);
  const maxhp = round(base * (kind === 3 ? (o.final ? 21 : o.elite ? 7.5 : 11) : [1, 0.75, 1.7][kind]));
  return { kind, hp: maxhp, maxhp, size, step: rand() * T, hit: 0, stun: 0, slow: 0, s, lane, shelled: !!o.shell && !(o.seal !== undefined && o.seal < freed), sealed: o.seal, cutter: !!o.cutter, elite: !!o.elite, final: !!o.final, vel: [1.5, 2.3, 1.2, 1.02][kind] * (easy ? 0.66 : 1), ...route(s, lane) };
}
/** Dalgayı kurar. o: kurallardaki reçete + {tear, prologue}. Aynı reçete her denemede aynı dalgayı verir. */
function beginFight(o) {
  spec = { signs: 0, ...o }; newDuel(); foes = []; fading = []; shots = []; events = []; loot = []; queue = []; dashTrace = []; walkTo = null; joystick = null;
  spawned = 0; kills = 0; timer = 0; weak = 0; stalled = false; darkAge = 0; hp = 100; torn = !o.tear; ended = false; paused = false; wake();
  turnAge = 0; pads.forEach((p, i) => { p.off = !!spec.turns && i === spec.turns[1]; p.pending = !!spec.sweep && p.lit; });
  hero.dash = null; hero.dashCD = hero.q = hero.spinCD = hero.cd = hero.spin = hero.swipe = 0;
  const chiefs = spec.chief ? (spec.chief === 2 ? [2, spec.rows - 1] : [floor(spec.rows * 0.5)]) : [];
  for (let j = 0; j < spec.rows; j++) {
    const c = chiefs.indexOf(j), gap = easy ? 1.75 : 1.4, rest = floor(j / 5) * 3; // beş sırada bir soluk arası
    if (c >= 0) { const final = spec.chief === 2 && c === 1; queue.push({ t: j * gap + rest, k: 3, l: 0, elite: !final && spec.signs < 2, final, shell: spec.shell > 0 && spec.signs > 1 }); continue; }
    for (let i = 0; i < spec.abreast; i++) {
      const at = j * spec.abreast + i;
      const shell = spec.shell > 0 && i === (j % spec.abreast) && j > 0 && queue.filter((q) => q.shell && q.k === 2).length < spec.shell;
      // Söz kalkanlı bölümde her şerit bir sözün kalkanını taşır; her üçüncü sıra kalkansız gelir.
      const seal = spec.seals && j % 3 !== 1 ? i % spec.seals : undefined, kind = shell ? 2 : spec.swift && at % 5 === 4 ? 1 : 0;
      queue.push({ t: j * gap + rest + i * 0.05, k: kind, l: (i - (spec.abreast - 1) * 0.5) * 0.86 + 0.083 * sin(i + 7 * j), shell: shell || seal !== undefined, seal, cutter: kind === 1 && !!spec.mixed });
    }
  }
  const front = bridgeS + 3.4;
  while (spawned < min(spec.abreast * 2, queue.length)) { const q = queue[spawned]; foes.push(enemy(q.k, q.l, front - floor(spawned / spec.abreast) * 1.2, q)); spawned++; }
  for (const q of queue) q.t = max(0, q.t - 1.6);
  phase = "play"; thump(1.1); song([220, 330, 440], 0.105);
}
function dim() { // meydanın ışığı bitti: ceza yok, dalga yeniden denenir
  phase = "ready"; ended = true; duel.seal = null; duel.spirit = null; gloomTo = 0.95; song([330, 277, 220], 0.21); emitView("Dim");
}
function tear() {
  torn = true; stalled = false; weak = 0; darkAge = 0; duel.seal = null; duel.spirit = null;
  const at = spec.tearPad === null || spec.tearPad === undefined ? null : pads[spec.tearPad];
  allLit = false; if (at) { at.lit = false; at.torn = true; at.pending = false; } else lamp = false;
  const to = at || hero, from = chief() || foes[0]; if (from) events.push({ k: 12, x: from.x, y: from.size, z: from.z, X: to.x, Y: at ? 1.6 : 1.1, Z: to.z, t: 0, d: 0.5, c: 0x9a7cff });
  if (spec.tearStyle === "cutter") queue.splice(spawned++, 0, { t: 0 }); // kesici gölge de dalganın sayısına girer
  if (spec.tearStyle === "cutter") foes.push(enemy(1, 0.4, max(bridgeS, (at || hero).station || hero.s) - 0.6, { cutter: true }));
  burst(to.x, 1.4, to.z, spec.tearStyle === "wet" ? 0x6fc0ff : 0x9fc4ff, 26, 1.5); artBurst(to.x, to.z, 2.6, 0x7c62e8); if (!at) duel.hurt = 0.38; beatStop(0.09, 1); thump(1.3); hiss(0.4, 0.9); song([440, 330, 247], 0.09);
  callout(!at ? "FENERİN YOLU KOPTU!" : spec.tearStyle === "wet" ? "BEZ ISLANDI, FENER SÖNDÜ!" : spec.tearStyle === "cutter" ? "KESİCİ GÖLGE YOLU KESTİ!" : "KULENİN FENERİ SÖNDÜ!", 0xa9c4ff, 1.6); emitView("Tear");
}
/** Yanan fener kendi sokağını temizler: menziline gölge toplanınca bir ışık süpürmesi. */
function sweep(p) {
  const near = foes.filter((e) => e.hp > 0 && e.kind !== 3 && !e.shelled && dist(e, p) < 6.8);
  if (near.length < 4 && !(spawned >= queue.length && near.length)) return;
  p.pending = false; p.wake = 1;
  artBurst(p.x, p.z, 7, honey, "solar", 0.9); hitWave(p.x, p.z, 7, honey); hitWave(p.x, p.z, 4.5, ivory); burst(p.x, 2.6, p.z, honey, 36, 1.8);
  for (const e of near) damage(e, 9999, honey, 0, true);
  callout("SOKAK TEMİZLENDİ!", honey, 1.3); thump(1); song([523, 659, 784, 1046], 0.06);
}
function stepFoes(dt) {
  while (spawned < queue.length && queue[spawned].t <= timer) {
    const q = queue[spawned++]; foes.push(enemy(q.k, q.l, bridgeS - (portrait ? 1.04 : 2.18), q));
    if (q.k === 3) { callout(q.final ? "BÜYÜK KARASİS" : q.elite ? "KARASİS ÖNCÜSÜ" : "KARASİS REİSİ", 0xffb84a, 1.4); thump(1.37); tone(147, 73, 0.82, 0.23, "triangle"); }
  }
  let place = 0;
  for (const e of foes) {
    if (e.hp <= 0) continue;
    e.hit = max(0, e.hit - 7.85 * dt); e.stun -= dt; e.slow -= dt;
    let v = e.stun > 0 ? 0 : e.vel * (e.slow > 0 ? 0.54 : 1);
    if (e.kind !== 3 && v > 0) for (const f of foes) if (f.s > e.s && f.s - e.s < 0.89 && abs(e.lane - f.lane) < 0.4 && f.hp > 0) { v *= 0.49 + 0.51 * clamp((f.s - e.s) / 0.89); break; }
    if (duel.seal?.source === e) v *= 0.66;
    if (!allLit) { const stop = maxS - 1.6 - 0.36 * place++; if (e.s > stop) v = 0; else v *= 0.75; } // karanlık yolda ceza yok: gölgeler bekler
    e.s += v * dt; e.step += (v + 0.25) * dt * 6.2; Object.assign(e, route(e.s, e.lane + 0.072 * sin(e.step * 0.29 + e.lane * 5)));
    if (e.s >= total - 0.3) {
      if (duel.seal?.source === e) duel.seal = null;
      e.hp = 0; kills++; hp = max(0, hp - [7, 6, 12, 34][e.kind] * (easy ? 0.45 : 1)); flash = 0.8; shake = gentle ? 0 : 0.188; burst(e.x, 0.74, e.z, 0x8a6cff, 19); thump(1.2);
      if (hp <= 0) return dim();
    }
  }
}
function motion(dt) {
  const p = hero;
  p.q = max(0, p.q - dt); p.cd -= dt; p.spin = max(0, (p.spin || 0) - dt); p.spinCD = max(0, p.spinCD - dt); p.swipe = max(0, p.swipe - dt);
  if (phase === "play") {
    lockOn(p);
    // Rahat dövüş: öğrenci beklerse Işıl en yakın gölgeye kendisi yürür.
    const c = controller(); p.rest = c.x || c.z || walkTo || p.dash || p.swipe > 0 ? 0 : (p.rest || 0) + dt;
    if (easy && lamp && p.rest > 0.7 && !duel.prey) { const e = targets(p.x, p.z, 7); if (e && dist(e, p) > 2.4 && !e.shelled) markEnemy(e); }
  }
  const dashing = !!p.dash; dashMotion(p, dt); if (!dashing) moveHero(p, dt);
  const theta = p.a - p.visualYaw; p.visualYaw += atan2(sin(theta), cos(theta)) * (1 - exp(-dt * (p.swipe > 0 ? 51 : 26))); p.cheer = max(0, p.cheer - dt);
  if (phase !== "play") return;
  if (p.cd <= 0 && !dashing) {
    const near = duel.prey?.hp > 0 && dist(duel.prey, p) < 2.76 ? duel.prey : targets(p.x, p.z, 2.67);
    if (near) swordChain(p, near);
  }
  for (const b of pads) {
    b.cd -= dt; if (!b.lit || b.off || b.on < 0.5 || b.cd > 0) continue;
    const l = lens[b.type], e = targets(b.x, b.z, l.range, true); if (!e) continue;
    b.cd = 0.72 * (b.type === 2 ? 1.12 : 1); b.wake = 0.6; shots.push({ x: b.x, z: b.z, y: 2.8, e, type: b.type, c: l.col }); tone(784, 392, 0.12, 0.05, "triangle");
  }
}
function stepLoot(dt) {
  for (const c of loot) {
    c.t += dt; const d = dist(c, hero), floorY = 0.36 + footing(c.x, c.z);
    if (c.t > 0.3 && (d < 2.4 || c.fly || c.t > 6)) { const k = min(1, ((9 + c.t * 3) * dt) / max(0.001, d)); c.x = mix(c.x, hero.x, k); c.z = mix(c.z, hero.z, k); c.y = mix(c.y, 1, k); if (d < 0.45) { c.dead = true; dust++; charge(1.2); const f = [784, 880, 988, 1175][dust % 4]; tone(f, f * 1.04, 0.16, 0.06); } }
    else { c.dy -= 9 * dt; c.x += c.dx * dt; c.z += c.dz * dt; c.y += c.dy * dt; if (c.y < floorY) { c.y = floorY; c.dy = 0; c.dx *= 0.5; c.dz *= 0.5; } }
  }
  loot = loot.filter((c) => !c.dead);
}
function update(dt) {
  if (duel.hold > 0 && !paused) { duel.hold -= dt; return; }
  if (duel.after > 0 && !gentle) dt *= 0.714;
  clock += dt; shake = gentle ? 0 : shake * exp(-dt * 12); flash = max(0, flash - dt * 2.76); gloom = mix(gloom, gloomTo, 1 - exp(-dt * 1.6));
  for (const p of pads) { const live = p.lit && !p.off; p.on = mix(p.on, live ? 1 : 0, 1 - exp(-dt * (live ? 5 : 9))); if (!live && p.on < 0.02) p.on = 0; p.wake = max(0, p.wake - dt * 1.6); p.trip = max(0, p.trip - dt * 1.4); }
  music(dt); if (paused) { updateFx(dt); return; }
  if (phase === "play") {
    for (const p of pads) if (p.pending && p.lit) sweep(p);
    // Nöbetçi şalter: kuleler sırayla yanar; sönen kulenin yolu o sırada açıktır.
    if (spec.turns && allLit && (turnAge += dt) > 9) { turnAge = 0; for (const i of spec.turns) pads[i].off = !pads[i].off; callout("NÖBET DEĞİŞTİ", honey, 0.7); tone(392, 523, 0.2, 0.1); }
  }
  for (const f of fading) f.t += dt; fading = fading.filter((f) => f.t < 0.55);
  if (duel.early > 0) { duel.early -= dt; if (hero.spinCD <= 0 && phase === "play") cast(0); }
  // Rahat ayarda son dalga (spec.call) kendi kendine kazanılmaz: 10 saniye dokunulmazsa iki taraf da durur, Işıl bir hamle bekler. Ceza yok.
  if (phase === "play" && easy && spec.call && allLit) {
    const c = controller(); if (c.x || c.z) wake(); idle += dt;
    if (idle > 10) { if (!napping) { napping = true; duel.seal = null; hero.speed = 0; emitView("Idle"); } stepLoot(dt); updateFx(dt); return; }
  }
  raidTick(dt); motion(dt);
  if (phase === "play") {
    timer += dt; stepFoes(dt);
    if (phase === "play") {
      stepShots(dt); foes = foes.filter((e) => e.hp > 0);
      if (!torn && allLit && kills >= queue.length * 0.4) tear();
      if (!allLit) { darkAge += dt; if (darkAge > 13 || (lamp && foes.every((e) => e.shelled) && spawned >= queue.length)) stall(); }
      if (!foes.length && spawned >= queue.length && !ended) {
        if (allLit) { ended = true; phase = "clear"; duel.seal = null; duel.prey = null; hero.cheer = 1; song([392, 494, 587, 784], 0.12); callout("SOKAK AYDINLANDI!", honey, 1.6); setTimeout(() => emitView("Clear"), 1500); } else stall();
      }
    }
  }
  stepLoot(dt); updateFx(dt);
  if (victory > 0 && !gentle) { victory -= dt; if (rand() < dt * 2.2) { const c = [honey, 0xff8f6b, 0x8fe0d0][floor(rand() * 3)]; burst(rand() * 14 - 7, 3 + rand() * 3, rand() * 7 - 4, c, 22, 1.2); } }
}
function moveCamera(dt) {
  let z = 1, dx = 0, dy = 0; const d = duel;
  if (focus) {
    z = focus.zoom; const p = focus.pad;
    dx = clamp(U * (focus.fx - 0.5) - (p.x - cx) * scale * z, (-U * (z - 1)) / 2, (U * (z - 1)) / 2); dy = clamp(V * (focus.fy - 0.5) - ((p.z - cz) * S - 1.5 * C) * scale * z, (-V * (z - 1)) / 2, (V * (z - 1)) / 2);
  } else if (phase === "play" && !gentle) { // kaynaktaki dövüş kamerası: kahramana doğru kayar, büyük anlarda yaklaşır
    const k = (d.combatCam || 0) * (portrait ? 0.05 : 0.13) + d.zoom * (portrait ? 0.071 : 0.11) + 0.017 * d.sting;
    z = 1 + k; dx = U * (0.5 - clamp(0.5 + 0.93 * d.panX, 0.054, 0.946)) * k; dy = V * (0.5 - clamp(0.5 + 0.92 * d.panY, 0.054, 0.946)) * k;
  }
  const k = gentle ? 1 : 1 - exp(-dt * (phase === "play" && !focus ? 9 : 4.2));
  zoomNow = mix(zoomNow, z, k); panX = mix(panX, dx, k); panY = mix(panY, dy, k);
  cameraZoom = zoomNow; const mx = (U * (zoomNow - 1)) / 2, my = (V * (zoomNow - 1)) / 2; cameraDX = clamp(panX, -mx, mx); cameraDY = clamp(panY, -my, my);
}
function effects() {
  for (const p of pads) lanternTower(p);
  for (const e of foes) if (e.hp > 0) karasis(e);
  for (const e of fading) karasis(e, e.t / 0.55);
  for (const c of loot) dustMote(c);
  isil(); combatEffects();
  if (raining) for (let j = 0; j < (lite ? 70 : 150); j++) { const x = ((j * 7.37) % 34) - 17, z = ((j * 3.91) % 20) - 10, y = 7 - ((clock * 13 + j * 1.83) % 7); sprite(0, x + 0.16 * y, y, z, 0.05, 0.62, 0xa9cfff, 0.42, -0.16); }
  if (biome === NIGHT) for (const p of pads) { if (p.on > 0.4) continue; const n = lite ? 3 : 5; for (let j = 0; j < n; j++) { const v = route(clamp(p.station + (j - n / 2) * 0.9 + 0.5 * sin(clock * 0.4 + j), 0.1, total - 0.2), 0.9 * sin(j * 2.3 + clock * 0.3)); sprite(0, v.x, 0.35 + footing(v.x, v.z), v.z, 2.0, 0.85, 0x171236, 0.26 * (1 - p.on), 0, 0, 0.012, 0, false); } }
}
function paintFrame() {
  driftX = (sin(clock * 171) * shake) / viewW; driftY = (sin(clock * 199) * shake) / viewH;
  season(); effects(); renderWorld(); drawFX(); post();
}
let last = 0, acc = 0, seen = 0, slow = 0, cost = 0, covered = false; const probePx = new Uint8Array(4);
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden || covered) { last = now; return; } // kapalı ya da afişle örtülü sahne çizilmez
  if (soft && now - last < max(220, cost * 4)) return; // yazılım çizici: 4–5 kare yeter, düğmeler akıcı kalır
  const raw = now - last, dt = clamp(raw * 0.001, 0, soft ? 0.25 : 0.085); last = now;
  if (raw < 400) stats.frame = mix(stats.frame, raw, 0.05);
  // Kare kaçırılıyorsa önce hafif düzeye geçilir, sonra çizim çözünürlüğü iner (kaynaktaki yöntem).
  if (quality === "oto" && !soft && ++seen > 40) {
    if (raw > 24) slow++;
    if (seen >= 150) { if (slow > 45) { if (!lite) { lite = true; onQuality && onQuality("hafif"); } else if (gW * gH > 420000) adjustResolution(); } slow = 0; seen = 0; }
  }
  acc += dt; const tick = 1 / 60; let n = 0; while (acc >= tick && n++ < 16) { update(tick); acc -= tick; } if (n >= 16) acc = 0;
  moveCamera(dt); paintFrame(); if (api.onFrame) api.onFrame(dt);
  if (soft) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, probePx); cost = mix(cost, performance.now() - now, 0.5); }
}
function resize() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, aspect = w / h, px = soft ? 150000 : lite ? 760000 : 1500000;
  D = min(devicePixelRatio || 1, 2, Math.sqrt((soft ? 300000 : 1740000) / (w * h)));
  W = canvas.width = round(w * D); H = canvas.height = round(h * D); U = w; V = h;
  const tall = aspect < 1.08; layout(tall);
  cx = tall ? 0 : 0.44 * riverSide; cz = tall ? 0.2 : -1.49;
  viewH = tall ? max(22.97, 15.38 / aspect) : min(max(17.17, 25.7 / aspect), 37.2 / aspect); viewW = viewH * aspect; scale = V / viewH;
  const k = min(max(1, 1.39 / D), sqrt(px / (W * H))); gW = round(W * k); gH = round(H * k);
  const t0 = performance.now(); allocate(); stats.bake = performance.now() - t0;
}
// Yön değişince dövüş sürer: herkes yol boyunca aynı orana taşınır.
function rebuild() {
  const old = pads, a = minS, b = maxS, o = bridgeS, end = total, l = hero && hero.l, at = hero && hero.s; resize();
  pads.forEach((p, i) => Object.assign(p, { i, type: TYPES[i], lit: false, on: 0, wake: 0, trip: 0, cd: 0, torn: false }, old && old[i] ? { lit: old[i].lit, on: old[i].on, torn: old[i].torn } : {}));
  if (!hero) return;
  hero.dash = null; walkTo = joystick = null; dashTrace = []; loot = []; shots = []; events = []; if (duel) { duel.seal = null; duel.spirit = null; duel.fx = []; duel.digits = []; }
  placeHero(minS + ((at - a) * (maxS - minS)) / (b - a), l);
  for (const e of foes) { e.s = bridgeS + ((e.s - o) * (total - bridgeS)) / (end - o); Object.assign(e, route(e.s, e.lane)); }
  if (focus) api.focus(focus.at, focus.fx, focus.fy);
}
const playing = () => phase === "play" && !paused;
let lastTap = -1e4;
const api = {
  /** Yazılım çizicide çok düşük, tablette tam çözünürlük. quality: 'oto' | 'tam' | 'hafif' */
  start(q) {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info"), name = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    soft = /swiftshader|llvmpipe|software|basic render/i.test(name); quality = q; lite = soft || q === "hafif"; stats.renderer = name;
    newDuel(); rebuild(); hero = { s: startS, l: 0, x: startX, z: startZ, a: -0.2, visualYaw: -0.2, speed: 0, gait: 0, cheer: 0, swipe: 0, spin: 0, spinCD: 0, dashCD: 0, q: 0, cd: 0, form: 0 }; placeHero(minS + (maxS - minS) * 0.42, 0);
    moveCamera(1); paintFrame(); last = performance.now(); if (!running) { running = true; requestAnimationFrame(loop); }
    let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(rebuild, 180); });
  },
  setQuality(q) { quality = q; const was = lite; lite = soft || q === "hafif"; if (was !== lite || q === "tam") rebuild(); },
  onQualityChange(fn) { onQuality = fn; },
  /** Kuralların söylediği ışık durumu. lit: yanan kuleler, open: yolu açık kuleler. */
  power(o) {
    const relit = o.lamp && !lamp; lamp = o.lamp; const was = allLit; allLit = o.all;
    pads.forEach((p, i) => { const lit = o.lit.includes(i); if (lit && !p.lit && spec.sweep && phase === "play") p.pending = true; p.lit = lit; p.torn = o.open.includes(i); });
    const n = o.freed || 0, broke = n > freed && phase === "play"; freed = n;
    if (broke) { for (const e of foes) if (e.sealed !== undefined && e.shelled && e.sealed < n) openShell(e, honey); artBurst(hero.x, hero.z, 4.5, ivory); hitWave(hero.x, hero.z, 5.4, honey); song([523, 659, 880], 0.07); thump(1); callout("SÖZ KALKANI KIRILDI!", honey, 1.3); stalled = false; darkAge = 0; }
    if (allLit && !was) { darkAge = 0; stalled = false; weak = 0; }
    if (!focus || biome === DAWN) gloomTo = biome === DAWN ? 0 : 0.8 - 0.1 * o.lit.length - (lamp ? 0.08 : 0);
    if (relit && phase === "play") api.relight();
  },
  /** Yol dövüşün ortasında kapandı: ışık patlaması gölgeleri geri savurur. */
  relight() {
    wake();
    artBurst(hero.x, hero.z, 5, honey, "solar", 0.7); artBurst(hero.x, hero.z, 3.4, ivory); hitWave(hero.x, hero.z, 5.4, honey); burst(hero.x, 1.2, hero.z, honey, 40, 1.8); song([392, 494, 587, 784, 988], 0.07); thump(1);
    for (const e of foes) if (e.hp > 0 && dist(e, hero) < 6.5) { e.stun = 1.3; e.hit = 1; if (!e.shelled) { e.s = max(bridgeS, e.s - 0.7); } }
    duel.next = 2.4; charge(26); callout("IŞIK GERİ GELDİ!", honey, 1.3);
  },
  cover(on) { covered = on; },
  /** Yapılan asa: { core, grip } ya da null. */
  staff(o) { wand = o; },
  rain(on) { raining = on; },
  /** Yanlışın dünyadaki cevabı: kameranın baktığı yerde. */
  react(code) {
    const q = focus ? focus.pad : hero, col = { E_FAULT: honey, E_WET: 0x6fc0ff, E_GRIP: 0xff8a6a, E_CLAIM: 0x9a62e0, E_PAIR: 0xa9b7d8 }[code];
    if (!col) return;
    burst(q.x, code === "E_WET" ? 3 : 1.6, q.z, col, 30, code === "E_WET" ? 0.6 : 1.1); hitWave(q.x, q.z, 2.4, col);
    if (code === "E_GRIP") { duel.hurt = 0.38; hiss(0.15, 0.5); }
    if (code === "E_WET") for (let k = 0; k < 3; k++) tone(900 - k * 140, 300, 0.12, 0.08, "sine", k * 0.11);
    if (code === "E_CLAIM") for (let k = 0; k < 4; k++) tone(180 - k * 12, 140 - k * 10, 0.11, 0.09, "triangle", k * 0.13); // Karasis güler
    if (code === "E_PAIR") for (let k = 0; k < 3; k++) tone(240, 200, 0.05, 0.1, "square", k * 0.08); // kutu tıkırdar
    if (code === "E_FAULT") song([784, 587], 0.09);
  },
  snap() { pads.forEach((p) => { p.on = p.lit ? 1 : 0; }); gloom = gloomTo; },
  lightUp(i) { const p = pads[i]; p.wake = 1; hero.cheer = 1; burst(p.x, 2.8, p.z, honey, lite ? 14 : 40, 1.3); hitWave(p.x, p.z, 5.2, honey); hitWave(p.x, p.z, 3, honey); shake = gentle ? 0 : 0.05; thump(0.7); song([392, 494, 587, 784], 0.07); },
  /** Yanlış parça: yalnız kaçakta kıvılcım ve cızırtı olur. Açık yolda akım yoktur, yalnız tok bir ses gelir. */
  trip(i, leak) { tone(150, 92, 0.35, 0.16, "triangle"); if (!leak) return; if (i !== "isil") pads[i].trip = 1; hiss(0.12, 0.5); },
  /** i: kule sırası | 'isil' | null */
  focus(i, fx, fy) { const q = i === "isil" ? hero : pads[i]; focus = i === null ? null : { at: i, pad: q, fx, fy, zoom: portrait ? 1.2 : clamp(0.86 / max(0.2, 0.5 - ((q.x - cx) * scale) / U), 1.6, 2.2) }; if (i !== null && i !== "isil" && phase !== "play") { const p = pads[i]; walkTo = { ...lanePoint(p.station, p.l), face: p }; } },
  at(i) { const p = i === "isil" ? hero : pads[i]; return proj(p.x, (i === "isil" ? 2.9 : 3.9) + footing(p.x, p.z), p.z); },
  fight(o) { beginFight(o); }, pause(on) { paused = on; if (on) joystick = null; },
  stop() { freed = 0; if (pads) pads.forEach((p) => { p.off = false; p.pending = false; }); phase = "ready"; ended = true; foes = []; fading = []; shots = []; queue = []; spawned = 0; duel.seal = null; duel.spirit = null; duel.show = 0; duel.digits = []; paused = false; walkTo = null; },
  /** Kural 'koptu' dedi ama dövüş henüz koparmadı (kayıttan dönüş): sessizce eşitle. */
  tearNow() { torn = true; },
  busy: () => phase !== "ready", playing,
  easy(on) { easy = on; haste = on ? 0.8 : 1; },
  dash() { wake(); if (playing()) dashTo(); }, spin() { wake(); if (playing()) cast(0); }, sun() { wake(); if (playing()) cast(1); }, tails() { wake(); if (playing()) unleash(); },
  dawn(on) { const b = on ? DAWN : NIGHT; if (b === biome) return; biome = b; foes = []; const t0 = performance.now(); buildGarden(); stats.bake = performance.now() - t0; gloomTo = on ? 0 : 0.8; gloom = gloomTo; victory = on ? 14 : 0; if (on) song([294, 370, 440, 587, 740, 880], 0.15); },
  down(x, y) { audioStart(); wake(); joystick = { x0: x, y0: y, x, y, drag: false }; },
  move(x, y) { if (!joystick) return; joystick.x = x; joystick.y = y; if (!joystick.drag && hypot(x - joystick.x0, y - joystick.y0) > 12) { joystick.drag = true; if (duel) duel.prey = null; } const r = hypot(x - joystick.x0, y - joystick.y0); if (r > 62) { joystick.x0 = x - ((x - joystick.x0) * 62) / r; joystick.y0 = y - ((y - joystick.y0) * 62) / r; } },
  up() {
    if (!joystick) return; const j = joystick; joystick = null; if (j.drag || paused) return;
    const e = onEnemy(j.x, j.y); if (e) { markEnemy(e); return; }
    const goal = limitArena((j.x - cameraDX - U * 0.5) / (scale * cameraZoom) + cx, (j.y - cameraDY - V * 0.5) / (scale * S * cameraZoom) + cz), now = performance.now();
    if (phase === "play" && now - lastTap < 330) dashTo(goal.x, goal.z); else { duel.prey = null; walkTo = goal; } lastTap = now;
  },
  cancel() { joystick = null; }, stick: () => (joystick?.drag ? joystick : null),
  key(code, on) { if (on && /^(Arrow|Key[WASD]$)/.test(code)) wake(); keys[code] = on; },
  hud() {
    const c = chief(), s = duel.seal;
    return { left: queue.length - kills, total: queue.length, hp, focus: duel.focus, dash: (hero.dashCD || 0) / (2.48 * haste), spin: hero.spinCD / (5 * haste), sun: hero.q / (12 * haste), combo: duel.comboLeft > 0 ? duel.combo : 0, lamp, spirit: !!duel.spirit,
      chief: c && { hp: c.hp / c.maxhp, poise: c.broken > 0 ? 1 : (c.poise || 0) / 100, broken: c.broken > 0, final: c.final, elite: c.elite, shelled: c.shelled },
      sign: s && { near: insideSign(s, hero), hot: s.duration - s.age <= s.parry, eye: s.kind === 1, t: s.age / s.duration },
      notice: duel.show > 0 ? duel.notice : "", noticeId: duel.noticeId, color: duel.color,
      digits: duel.digits.map((b) => { const t = b.t / b.l, f = 1 - (1 - t) ** 3, [x, y] = proj(b.x, b.y, b.z); return { x: x + b.side * (18 + 23 * f), y: y - (18 + 44 * f - 15 * t * t), n: b.n, type: b.type, a: clamp((1 - t) * 4), k: 1 + 0.41 * sin(PI * min(1, t * 3.74)) }; }) };
  },
  sound(on) { sound = on; if (on) audioStart(); else if (ac) ac.suspend(); }, audioStart, tone, song, thump, hiss,
  stats: () => ({ ...stats, gW, gH, lite, soft, dust, weak, foes: foes.length, kills, hp, phase, parries: duel.parries, received: duel.received }), hero: () => { const [x, y] = proj(hero.x, 1, hero.z); return { x: hero.x, z: hero.z, px: x, py: y }; },
  lead() { const e = foes.reduce((a, b) => (b.hp > 0 && !b.shelled && b.s > bridgeS && (!a || b.s > a.s) ? b : a), null); return e && proj(e.x, e.size * 0.6, e.z); },
};
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); });
canvas.addEventListener("webglcontextrestored", () => location.reload());
return api;
};
