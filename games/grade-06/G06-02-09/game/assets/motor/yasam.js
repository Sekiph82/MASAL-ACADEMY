/* Liquid Bloom motoru (c) 2026 Linus (LinusKon), MIT; MASAL uyarlaması. Bkz. LinusKon-MIT.txt */
import{Vector3 as D3}from"../three/three.module.js";import{BackSide as w3,BoxGeometry as k3,DataArrayTexture as z3,DataTexture as M3,DepthTexture as S3,DoubleSide as Du,FramebufferTexture as A3,HalfFloatType as P3,Line as T3,LinearFilter as B3,LinearMipmapLinearFilter as F3,Matrix4 as d1,Mesh as p1,PerspectiveCamera as I3,Points as L3,Scene as R3,ShaderMaterial as Mr,UnsignedByteType as C3,Vector2 as qi,Vector3 as xn,Vector4 as Vu,WebGLRenderTarget as yl,WebGLRenderer as q3}from"../three/three.module.js";import{BufferGeometry as ju,Float32BufferAttribute as v1,OrthographicCamera as _u,Mesh as Ou}from"../three/three.module.js";var Xu=new _u(-1,1,1,-1,0,1),kl=class extends ju{constructor(){super(),this.setAttribute("position",new v1([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new v1([0,2,0,0,2,0],2))}},Yu=new kl,Mo=class{constructor(e){this._mesh=new Ou(Yu,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Xu)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};import{DoubleSide as a0,ShaderMaterial as l0}from"../three/three.module.js";import{BufferAttribute as An,BufferGeometry as s0,CatmullRomCurve3 as M1,Vector3 as Pn}from"../three/three.module.js";import{Box3 as g1,BufferAttribute as Hu,BufferGeometry as Ku,Frustum as Zu,Matrix4 as Ju}from"../three/three.module.js";var Ar=["crystal","ribbon","amber","bells","pearl","lantern"];function Pr(d){if(d===183918)return"nocturne";if(d===183922)return"citrine"}function Vi(d){if(d===94133)return"crystal";if(d===57608)return"ribbon";if(d===36104)return"amber";if(d===76319)return"bells";if(d===64827)return"pearl";if(d===91247)return"lantern"}function zn(d){return d==="bells"||d==="pearl"||d==="lantern"}var le=32,Ro={start:76,end:109,depth:42},ys=8,We=d=>Math.floor(d/le+.5),mt=(d,e)=>`${d},${e}`;function Mn(d,e){let t=Math.max(0,1-d/(e*e));return t*t*(3-2*t)}function De(d,e,t){let o=d^Math.imul(e,2654435761)^Math.imul(t,1821285621);return o=Math.imul(o^o>>>16,2146121005),o=Math.imul(o^o>>>15,2221713035),(o^o>>>16)>>>0}var Sn=new WeakMap;function $u(d,e,t){let o=l=>t&&e[l]<28?1:e[l+2],s=l=>t&&e[l+1]<56?1:e[l+3],i=0;for(let l=0;l<e.length;l+=4)i+=6*Math.ceil(e[l]/o(l))*Math.ceil(e[l+1]/s(l));if(i===d.index.count)return;let r=d.getAttribute("position").count>65535?new Uint32Array(i):new Uint16Array(i),n=0,a=0;for(let l=0;l<e.length;l+=4){let h=e[l],c=e[l+1],f=o(l),u=s(l);for(let p=0;p<h;p+=f){let m=n+p*(c+1),v=n+Math.min(p+f,h)*(c+1);for(let b=0;b<c;b+=u){let y=Math.min(b+u,c);r[a++]=m+b,r[a++]=v+b,r[a++]=m+y,r[a++]=v+b,r[a++]=v+y,r[a++]=m+y}}n+=(h+1)*(c+1)}return r}function Qu(d){let e=d-1,t=4,o=t/2,s=new Uint16Array(12*((e/t)**2+e-e/t)),i=0;function r(n,a,l,h){let c=h?1:t;for(let f=0;f<t;f+=c)s[i++]=n,s[i++]=a+f*l,s[i++]=a+(f+c)*l}for(let n=0;n<e;n+=t)for(let a=0;a<e;a+=t){let l=n*d+a,h=l+t*d,c=l+o*(d+1);r(c,l,d,a===0),r(c,h,1,n+t===e),r(c,h+t,-d,a+t===e),r(c,l+t,-1,n===0)}return s}var e0,t0=new WeakMap,o0=new WeakMap;function zl(d,e,t=!1){let o=t?o0:t0,s=o.get(d);if(s)return s;let i=Sn.get(d);if(!e&&!i)return d;let r=i?$u(d,i,t):e0??=Qu(Math.sqrt(d.getAttribute("position").count));if(!r)return o.set(d,d),d;let n=new Ku;return n.attributes=d.attributes,n.boundingSphere=d.boundingSphere,n.boundingBox=d.boundingBox,n.setIndex(new Hu(r,1)),o.set(d,n),d.addEventListener("dispose",()=>n.dispose()),n}var Ui=3*1024,b1=new WeakMap;function y1(d,e,t){let o=e[t];if(!o){let s=d.index.array,i=Math.min(s.length,(t+1)*Ui),r=1/0,n=0;for(let c=t*Ui;c<i;c++)r=Math.min(r,s[c]),n=Math.max(n,s[c]);let a=d.getAttribute("position").array;o=e[t]=new g1;let{min:l,max:h}=o;for(let c=r*3;c<=n*3;c+=3)l.x=Math.min(l.x,a[c]),l.y=Math.min(l.y,a[c+1]),l.z=Math.min(l.z,a[c+2]),h.x=Math.max(h.x,a[c]),h.y=Math.max(h.y,a[c+1]),h.z=Math.max(h.z,a[c+2])}return o}var Tr=class{meshes=[];originals=[];use(e,t){t!==e.geometry&&(this.meshes.push(e),this.originals.push(e.geometry),e.geometry=t)}restore(){for(let e=0;e<this.meshes.length;e++)this.meshes[e].geometry=this.originals[e];this.meshes.length=this.originals.length=0}},Br=class{secondary=new Tr;primary=new Tr;hidden=[];trimmed=[];projection=new Ju;view=new Zu;box=new g1;visible(e,t,o,s,i,r){let n=this.box.copy(e).translate(t);return o?(n.expandByScalar(1.25),n.min.y=Math.min(n.min.y,0),n.max.y=Math.max(n.max.y,64)):(n.expandByScalar(n.distanceToPoint(r)<6?7:3.5),s>0&&(n.min.y=Math.min(n.min.y,-4.01)-s,n.max.y-=s)),n.max.y>=i-.06&&this.view.intersectsBox(n)}crop(e,t,o,s,i){this.view.setFromProjectionMatrix(this.projection.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse));for(let r of e.cells.values()){let n=s?0:Math.hypot(r.x-e.origin.x-t.x,r.z-e.origin.z-t.z),a=Math.max(0,Math.min(1,(n-Ro.start)/(Ro.end-Ro.start))),l=Ro.depth*(a*a*(3-2*a))**4;for(let h of r.surfaces){let{mesh:c,kind:f}=h,u=f==="bed",p=c.geometry;if(!c.visible||(u?s:f!=="body"))continue;if(!u&&n>Ro.end+.001){this.hidden.push(c),c.visible=!1;continue}if(h.displaced||!u&&r.site==="drift"||!this.view.intersectsObject(c))continue;let m=p.index.count,v=Math.ceil(m/Ui),b=0,y=v;if(!this.visible(p.boundingBox,c.position,u,l,i,t))y=0;else if(v>2){let x=b1.get(p);for(x||(x=[],b1.set(p,x));b<y&&!this.visible(y1(p,x,b),c.position,u,l,i,t);)b++;for(;y>b+1&&!this.visible(y1(p,x,y-1),c.position,u,l,i,t);)y--}b===y?(this.hidden.push(c),c.visible=!1):(b||y<v)&&(this.trimmed.push(p),p.setDrawRange(b*Ui,Math.min(m,y*Ui)-b*Ui))}}}uncrop(){for(let e of this.hidden)e.visible=!0;for(let e of this.trimmed)e.setDrawRange(0,1/0);this.hidden.length=this.trimmed.length=0}prepare(e,t,o,s){let i=o?11:20,r=o?9:14;for(let n of e.cells.values()){let a=n.x-e.origin.x,l=n.z-e.origin.z;for(let h of n.surfaces){let c=h.kind==="bed",f=h.mesh;if(h.displaced||c&&(Math.max(Math.abs(a),Math.abs(l))>2*le||f.geometry.hasAttribute("uv1")))continue;let u=f.geometry.boundingBox,p=Math.max(0,u.min.x+a-t.x,t.x-a-u.max.x),m=Math.max(0,u.min.z+l-t.z,t.z-l-u.max.z),v=f.geometry;p*p+m*m>(c?r*r:i*i)?this.primary.use(f,zl(v,c)):c||(v.index&&v.index.count>=18e3&&this.primary.use(f,zl(v,!1,!0)),s&&this.secondary.use(f,zl(v,!1)))}}}focus(){this.secondary.restore()}restore(){this.uncrop(),this.secondary.restore(),this.primary.restore()}};var{sin:ut,cos:fo,PI:Ei,max:x1,pow:S1}=Math,F=Ei*2;function w1(d,e,t,o,s){t*=3,o*=3,s*=3;let i=d[s]-d[o],r=d[s+1]-d[o+1],n=d[s+2]-d[o+2],a=d[t]-d[o],l=d[t+1]-d[o+1],h=d[t+2]-d[o+2],c=r*h-n*l,f=n*a-i*h,u=i*l-r*a;e[t]+=c,e[t+1]+=f,e[t+2]+=u,e[o]+=c,e[o+1]+=f,e[o+2]+=u,e[s]+=c,e[s+1]+=f,e[s+2]+=u}var gt=class{patches=[];vertices=0;indexCount=0;patch(e,t,o,s,i=!1){let r=(e+1)*(t+1),n=new Float32Array(r*3),a=new Float32Array(r*4),l=0,h=0;for(let c=0;c<=e;c++){let f=c/e;for(let u=0;u<=t;u++){let p=s(f,u/t);n[l++]=p[0],n[l++]=p[1],n[l++]=p[2],a[h++]=o[0],a[h++]=o[1],a[h++]=o[2],a[h++]=o[3]}}this.patches.push({length:e,width:t,closed:i,positions:n,inks:a}),this.vertices+=r,this.indexCount+=e*t*6}strand(e,t,o,s=26,i=8){let r=new M1(e.map(h=>new Pn(...h))),n=r.computeFrenetFrames(s,!1),a=r.getSpacedPoints(s),l=new Pn;this.patch(s,i,o,(h,c)=>{let f=Math.round(h*s),u=h*(t.length-1),p=Math.min(t.length-2,Math.floor(u)),m=t[p]+(t[p+1]-t[p])*(u-p);return l.copy(a[f]).addScaledVector(n.normals[f],m*fo(c*F)).addScaledVector(n.binormals[f],m*ut(c*F)),[l.x,l.y,l.z]},!0)}bead(e,t,o,s,i=0){let r=t>.08?16:8;this.patch(r,r,s,(n,a)=>{let l=(n-.5)*Ei,h=t*fo(l)*(1-i*ut(l));return[e[0]+h*fo(a*F),e[1]+o*ut(l),e[2]+h*ut(a*F)]},!0)}geometry(){let e=new Float32Array(this.vertices*3),t=new Float32Array(this.vertices*4),o=new Float32Array(this.vertices*2),s=new Float32Array(e.length),i=this.vertices>65535?new Uint32Array(this.indexCount):new Uint16Array(this.indexCount),r=[],n=0,a=0,l=0;for(let p of this.patches){let{length:m,width:v,closed:b}=p;r.push(m,v,m>=5?2:1,v>=(b?8:5)?2:1),e.set(p.positions,n*3),t.set(p.inks,n*4);for(let y=0;y<=m;y++){let x=y/m;for(let g=0;g<=v;g++)o[a++]=x,o[a++]=g/v}for(let y=0;y<m;y++){let x=n+y*(v+1),g=x+v+1;for(let k=0;k<v;k++){let w=x+k,S=g+k;i[l++]=w,i[l++]=S,i[l++]=w+1,i[l++]=S,i[l++]=S+1,i[l++]=w+1,w1(e,s,w,S,w+1),w1(e,s,S,S+1,w+1)}}n+=(m+1)*(v+1)}let h=new s0;h.setAttribute("position",new An(e,3)),h.setIndex(new An(i,1)),h.setAttribute("uv",new An(o,2)),h.setAttribute("ink",new An(t,4));let c=new An(s,3);h.setAttribute("normal",c),h.normalizeNormals(),c.needsUpdate=!0;let f=new Pn,u=new Pn;n=0;for(let{length:p,width:m,closed:v}of this.patches){let b=n+(p+1)*(m+1);if(v)for(let y=n;y<b;y+=m+1){let x=y+m;f.fromBufferAttribute(c,y).add(u.fromBufferAttribute(c,x)).normalize(),c.setXYZ(y,f.x,f.y,f.z),c.setXYZ(x,f.x,f.y,f.z)}n=b}return h.computeBoundingSphere(),h.boundingSphere.radius+=1.8,Sn.set(h,r),h}},k1=new M1([[-1.09,-.32,.19],[-4.1,.04,.41],[-6.28,.95,1.07],[-7.42,3.21,1.72],[-6.68,5.28,1.94],[-4.81,6.31,1.84],[-2.79,6.47,1.34],[-1.27,5.57,1.09],[-1.13,4.54,.69],[-1.73,4.03,.33],[-2.33,4.09,.012]].map(([d,e,t])=>new Pn(d,e,t)));function z1(d,e,t,o,s,i){let[r,n,a]=e,l=t===1,h=fo(o),c=ut(o),f=l?148:68,u=k1.getPoints(f),p=u.map((v,b)=>k1.getTangent(b/f));function m(v,b){let y=Math.round(v*f),x=u[y],g=p[y],k=b*F+.49*ut(v*4.1)+v*.78,w=.085*ut(k*5+v*8.3)+.057*fo(k*9-v*6.1+i)+.028*ut(k*16+ut(v*8)*1.1)+.011*fo(k*23+7*v),S=x.z*(1+w),U=S*fo(k)/Math.hypot(g.x,g.y),G=ut(k)*S,C=(x.x-g.y*U-.34*G*G+.32*G*ut(v*7.5))*t*s,T=(x.y+g.x*U+.23*G*fo(v*6.2)-.085*G*G)*t,N=(G*(1.76+.57*ut(Ei*v))+.75*ut(v*7.25+.54)-.32*v)*t;return[r+h*C-c*N,n+T,a+c*C+h*N]}if(d.patch(f,l?132:48,[0,i,t,0],m,!0),!!l)for(let v=0;v<7;v++){let b=m(.859+.015*ut(v*4),.45+v*.036),y=.24+.39*(1+ut(v*2.52)),x=.045+y*.098,g=[b[0]+.11,b[1]-y,b[2]];d.strand([b,[b[0]+.09,b[1]-y*.45,b[2]],g],[x*1.27,.016,x*.48],[3,v,.85,0],14),d.bead(g,x,x*1.55,[3,v,.85,0],.43)}}function Ml(d){let e=new gt;z1(e,[-.63,0,-.68],1,.026,1,.64),z1(e,[3.65,-.05,4.33],.18,.42,-1,.25);for(let[t,o,s,i,r]of[[-8.4,3.26,6.25,1.55,-.51],[-9.2,-3.82,5.31,1.73,.12],[8.21,3.96,4.31,.93,.46],[9.35,-7.68,6.1,3.4,.87],[11.7,5.24,5.2,2.17,-1.31],[-7.6,10.98,6.2,1.57,.57],[-7.85,-11.12,6.42,2.33,-.36],[9.9,10.96,6.09,1.47,.59]])e.patch(60,36,[0,r,.52,0],(n,a)=>{let l=a*Ei,h=S1(x1(0,ut(Ei*n)),1.68),c=s*(n*2-1)+i*.51*ut(l)*h,f=fo(l)*i*(.34+.59*h)+.35*ut(7.22*n+o),u=i*h*ut(l)*(.87+.19*ut(9.7*n+o)+.07*fo(18*a+11*n))-.126,p=t+c*fo(r)-f*ut(r),m=o+c*ut(r)+f*fo(r),v=d&&p>3?Math.min(1,x1(0,(Math.abs(m-5.95)-1.64)/1.78)):1;return[p,(u+.126)*v*v*(3-2*v)-.126,m]});return e.geometry()}function A1(){let d=new gt;for(let[e,t,o,s,i]of[[-12,7.4,-22,2.53,.6],[14,5.77,-17.22,1.64,3.9],[17,9,8,2.35,1.63],[4.6,6.97,22.22,3.63,4.4],[-11.2,5.58,20.7,1.93,2.7],[-16.63,4.5,-6.87,1.06,3.8]])d.patch(44,54,[0,i,.66,0],(r,n)=>{let a=F*n+r*1.83,l=ut(Ei*r)*(.093+1.05*S1(r,3.71))*(1+.15*fo(5*a+i+r*4.1)+.049*ut(9*a+r*13)),h=s*l*3.04;return[e+h*fo(a)+s*.28*ut(4.6*r),t+s*(r-.5+l*.42*ut(3*a+i)),o+h*ut(a)*.81]},!0),d.bead([e-.03,t-s*.61,o],s*.035,s*.067,[0,i,.44,0],.26);return d.geometry()}var Zt=`uniform vec4 uPhase, uGate;
uniform float uTime;
uniform vec3 uOrigin;
uniform vec2 uClimate;
uniform sampler2D uNoise;
vec4 lattice(vec2 p) {
vec2 f=fract(p);
return textureLod(uNoise,(floor(p)+f*f*(3.-2.*f)+.5)/256.,0.)-.5;
}
float outerBank(vec2 p) {
vec2 here=p+uOrigin.xz;
float north=40.*(1.-smoothstep(18.,48.,abs(here.x)));
return smoothstep(80.,111.,max(abs(here.x),max(here.y,-here.y-north)));
}
vec3 straits(vec2 p) {
vec2 q=(p/33.+uClimate)*.0245436926;
float head=sin(dot(q,vec2(13.,7.)))+.72*sin(dot(q,vec2(-8.,16.)))
+.29*sin(dot(q,vec2(27.,-19.)));
return smoothstep(vec3(-.83,-.12,.57),vec3(-.57,.12,.83),vec3(head));
}
vec2 provinceFlow(vec2 p,vec2 original) {
float reach=outerBank(p);
if (reach==0.) return original;
float row=1.08+dot(straits(p),vec3(2.03,1.32,2.43));
row+=.6*abs(fract(original.x*.25)-.5)-.15;
return vec2(mix(original.x,row,reach),original.y);
}
vec3 orchard(vec3 dye,vec2 p) {
float reach=outerBank(p);
if (reach==0.) return dye;
vec3 s=straits(p);
vec3 ember=vec3(1.48*dye.g+.31*dye.r,.29*dye.g+.42*dye.r,.22*dye.b);
vec3 plum=vec3(dye.g*1.28,.62*dye.r+.13*dye.b,.92*dye.b+.43*dye.g);
vec3 iris=vec3(.19*dye.b+.53*dye.r,.68*dye.g+.24*dye.r,1.27*dye.g+.43*dye.b);
return mix(dye,mix(mix(ember,plum,s.y),iris,s.z),reach*s.x*.87);
}
vec4 currentLattice(vec2 p) {
ivec2 i=ivec2(floor(p));
ivec2 lo=i & ivec2(255), hi=(i+ivec2(1)) & ivec2(255);
vec2 f=fract(p);
f=f*f*(3.-2.*f);
vec4 a=mix(texelFetch(uNoise,lo,0),texelFetch(uNoise,ivec2(hi.x,lo.y),0),f.x);
vec4 b=mix(texelFetch(uNoise,ivec2(lo.x,hi.y),0),texelFetch(uNoise,hi,0),f.x);
return mix(a,b,f.y)-.5;
}
vec2 inkSpace(vec2 p) {
vec2 a=p/53.+uPhase.xy, b=p/17.3+uPhase.zw;
vec2 tide=43.*sin(a)+3.2642*sin(b)+vec2(13.,-15.)*(cos(a.yx)-1.)+3.7*(cos(b.yx)-1.);
float wild=smoothstep(13.,30.,length(p+uOrigin.xz));
if (wild>0.) {
vec2 q=p/33.+uClimate;
vec2 eddy=currentLattice(q*6.).rg;
vec2 tail=currentLattice(q*11.+.63*eddy.yx).ba;
vec2 fold=5.2*eddy+1.48*tail;
float reach=outerBank(p);
if (reach>0.) {
vec3 s=straits(p);
vec2 stretch=mix(vec2(.92,1.1),vec2(1.24,.49),s.x);
stretch=mix(mix(stretch,vec2(1.19,1.26),s.y),vec2(.58,.84),s.z);
fold*=mix(vec2(1.),stretch,reach);
}
tide+=wild*fold;
}
return tide;
}
float swell(vec2 wave,vec2 xz) {
float t = uTime*.27;
float bend = .025*sin(wave.x*.91+t+.78*cos(wave.y*1.32-t*.4));
bend += .022*cos(wave.y*1.27+t*.54+.53*sin(wave.x*1.6-t*.48));
vec2 here=xz+uOrigin.xz;
if (max(abs(here.x),abs(here.y))<14.) {
float seam = here.x-(.14+.23*sin((here.y+3.12)*1.06));
float raised = exp(-seam*seam*10.)*(1.-smoothstep(.9,2.53,abs(here.y+1.64)));
bend += raised*(.071+.087*uGate.z);
float lip = here.x+3.52+.91*sin(here.y*.85+here.x*.16+t*.34);
bend += exp(-lip*lip*3.6)*.12*(1.-smoothstep(2.1,4.5,abs(here.y-4.)));
}
return bend;
}
`;var Ws=`uniform float uMirror;
uniform vec3 uWalker, uWeather, uLeftFoot, uRightFoot;
uniform vec4 uNib;
uniform vec4 uFlight, uPulse;
uniform vec2 uPulseInfo, uSeed;
uniform float uLevel;
uniform highp sampler2DArray uPigments;
uniform sampler2D uLandscape;
uniform vec2 uMapScale;
uniform highp sampler2DShadow uSunDepth;
uniform mat4 uSunMatrix;
uniform float uShadowTexel;
uniform vec3 SUN, uDusk;
const vec3 KEY = vec3(-.308,.635,-.708);
const float TAU = 6.2831853;
float sat(float x) { return clamp(x,0.,1.); }
float sq(float x) { return x*x; }
vec2 turn(vec2 p, float a) {
float s = sin(a), c = cos(a);
return mat2(c,s,-s,c)*p;
}
vec4 n4(vec2 p) {
vec2 f = fract(p);
return texture(uNoise,(floor(p)+f*f*(3.-2.*f)+.5)/256.)-.5;
}
float paintLod(float s) {
return clamp(log2(max(fwidth(s)*1400.,1.)),0.,4.);
}
vec3 samplePaint(float row, float s, float lod) {
return textureLod(uPigments,vec3(s,.5,row),lod).rgb;
}
vec3 paint(float row, float s) {
return samplePaint(row,s,paintLod(s));
}
float thread(float f, float width) {
float aa = max(fwidth(f)*.55,.0001);
float cover = 1.-smoothstep(width-aa,width+aa,abs(fract(f+.5)-.5));
return cover*min(1.,1.2*width/aa)*(1.-smoothstep(.124,.297,aa));
}
vec2 twist(vec2 p, vec2 c, float strength) {
vec2 d = p-c;
return c+turn(d,strength*exp(-dot(d,d)));
}
vec2 knead(vec2 p, float t) {
vec2 q = p*.63;
q += .75*sin(q.yx*1.16 + vec2(t*.43,1.6-t*.29));
vec2 cell = floor(q*.5);
vec2 d = mod(q,2.)-1.;
vec3 seed = textureLod(uNoise,(cell+.5)/256.,0.).xyz-.5;
vec2 offset = seed.xy*.28;
vec2 r = d-offset;
float a = (seed.z*8.7+1.3*sin(1.3*t+cell.y-cell.x)) * sq(max(0.,1.-dot(r,r)*1.49));
q += turn(r,a)-r;
q += .27*n4(q*1.6+vec2(0.,t*.17)).rg;
q += .062*n4(q*4.7-vec2(t*.13,0.)).ba;
return q;
}
uniform float uCoast;
float basin() {
return mod(3.*uSeed.x+5.*uSeed.y+7.,8.);
}
float bayBlend(vec2 here) {
return smoothstep(7.8,14.,length((here-vec2(0.,1.8))*vec2(.74,1.)));
}
vec2 province(vec2 p) {
vec2 here = p+uOrigin.xz;
vec2 at = p/33.+uClimate+mod(vec2(floor(uSeed.y/256.),uSeed.y),256.);
vec4 tide = lattice(at);
vec4 eddy = lattice(2.*at+.56*tide.xy);
float shift = 4.15*tide.z+2.58*eddy.w;
float fork = 1.75*clamp(here.x*.092,-1.,1.)+1.9*smoothstep(-8.,16.,here.y);
float depth = -here.y;
float falls = 2.34*smoothstep(27.,47.,depth)+2.53*smoothstep(55.,81.,depth);
float gorge = (1.-smoothstep(9.,28.,abs(here.x)))*(1.-smoothstep(92.,129.,depth));
shift = mix(fork,shift+falls*gorge,smoothstep(17.,34.,length(here)));
vec2 region=provinceFlow(p,vec2(basin()+shift,bayBlend(here)));
if (uCoast>0.) {
float trail=1.-smoothstep(12.,34.,abs(here.x+64.)+4.*tide.x);
trail*=smoothstep(-38.,-13.,depth)*(1.-smoothstep(uCoast+15.,uCoast+39.,depth));
float flow=depth+8.*eddy.y+4.*tide.x;
float shore=6.56-2.47*smoothstep(10.,55.,flow)-1.96*smoothstep(77.,118.,flow);
if (uCoast>160.) {
shore-=1.15*smoothstep(143.,181.,flow)+1.55*smoothstep(203.,241.,flow)
+2.32*smoothstep(269.,306.,flow);
}
region.x+=trail*(mod(shore+.55*tide.g+.36*eddy.w-region.x+4.,8.)-4.);
}
vec2 basinDye=textureLod(uLandscape,(p+2.6*tide.xy+2.1*eddy.zw)*uMapScale.x+.5,0.).ba;
region.x=mix(region.x,.45*tide.x+.34*eddy.y,basinDye.y)+8.*basinDye.x;
return region;
}
vec3 sampleLocal(vec2 region, float layer, float s, float lod) {
float dye = region.x+layer;
vec2 pair = 8.+mod(floor(dye)+vec2(0.,1.),8.);
return mix(samplePaint(pair.x,s,lod),samplePaint(pair.y,s,lod),smoothstep(.17,.83,fract(dye)));
}
vec3 localPaint(vec2 region, float layer, float s) {
return sampleLocal(region,layer,s,paintLod(s));
}
float rinse(vec3 p, float bed) {
if (uPulse.w==0. || uPulseInfo.y!=bed) return 0.;
vec3 d = p-uPulse.xyz;
float release = smoothstep(.06,mix(.38,.88,step(0.,uPulse.w)),uPulseInfo.x);
float reach = 1.-smoothstep(.12,2.62,dot(d,d));
return uPulse.w*(1.-release)*reach;
}
float wetLip(vec3 p,vec3 sole) {
vec2 q=p.xz-sole.xz;
float press=(1.-smoothstep(.014,.16,sole.y-uWalker.y))*(1.-smoothstep(.04,.22,abs(p.y-sole.y)));
float radius=.163+.019*sin(uTime*2.3+q.y*18.+q.x*10.)+.01*cos(29.*q.x-14.*q.y-uTime);
float ledge=length(q)-radius;
float light=sat(.39-dot(q,vec2(2.9,4.1)));
return press*(exp(-sq(ledge*106.))*(.04+.58*light)+.15*exp(-sq(ledge*27.)));
}
vec3 glazeAt(vec3 p,vec3 color,vec4 drive) {
vec3 d=p-uWalker;
if (dot(d,d)<6.25 && uFlight.x<1.) {
float heel=dot(d.xz,d.xz*vec2(3.8,2.83));
if (drive.w>0.) {
float along=dot(d.xz,drive.xy);
float across=dot(d.xz,vec2(-drive.y,drive.x));
heel=mix(heel,1.46*sq(along-.11)+3.9*sq(across),drive.w);
}
vec2 axis = vec2(.399,.917);
float along = dot(d.xz,axis);
float across = dot(d.xz,vec2(axis.y,-axis.x));
float penumbra = .32*exp(-sq((along-.54+.26*drive.w)*1.78)-sq(across*3.4));
float foot = .55*exp(-heel*2.7)+.18*exp(-heel*.65);
float contact = (1.-uFlight.x)*(1.-smoothstep(.1,.65,abs(d.y)));
color *= 1.-vec3(1.,.96,.83)*mix(foot,1.,penumbra)*contact;
if (heel<1.85 && abs(d.y)<.31 && uFlight.x<.01) {
float rim=max(wetLip(p,uLeftFoot),wetLip(p,uRightFoot));
color+=(vec3(.6,.72,.87)+.54*color)*rim*(1.-drive.w);
}
}
if (uNib.w>0. && uMirror<.5) {
float f=distance(p,uNib.xyz)/uNib.w;
float line=exp(-sq((f-.94)*31.));
color+=vec3(1.,.85,.66)*(.42*line+.067*(1.-smoothstep(.15,1.,f)));
}
return color;
}
vec2 terrainLight(vec2 p) {
return textureLod(uLandscape,p*uMapScale.x+.5,0.).rg*uMapScale.y;
}
float ridgeShade(vec3 p) {
return 1.-.81*smoothstep(-.14,1.45,terrainLight(p.xz).r-p.y);
}
float localSun(vec3 p,vec3 n) {
vec3 m = (uSunMatrix*vec4(p,1.)).xyz*.5+.5;
float edge = max(abs(m.x-.5),abs(m.y-.5));
if (edge>=.493 || m.z>=1. || m.z<=0.) return 1.;
float slope = 1.-abs(dot(n,SUN));
m.z -= (.48+2.13*slope)*uShadowTexel;
float fade=smoothstep(.406,.493,edge);
if (uMirror>.5) return mix(textureLod(uSunDepth,m,0.),1.,fade);
vec3 a=vec3(1.09,.41,0.)*uShadowTexel;
vec3 b=vec3(-a.y,a.x,0.);
float sum=textureLod(uSunDepth,m+a,0.)+textureLod(uSunDepth,m-a,0.)
+textureLod(uSunDepth,m+b,0.)+textureLod(uSunDepth,m-b,0.);
return mix(sum*.25,1.,fade);
}
float sunlit(vec3 p,vec3 n) {
return localSun(p,n)*ridgeShade(p);
}
vec3 horizon(vec3 d) {
float h=sat(d.y);
float sun=sat(dot(d,SUN)), beam=sq(sq(sun));
float west=.5+.5*dot(d.xz,SUN.xz);
vec3 low=mix(vec3(1.03,.44,.51),vec3(1.42,.54,.21),west);
vec3 dusk=mix(vec3(.62,.27,.63),vec3(1.37,.307,.174),sq(west));
vec3 high=mix(vec3(.142,.173,.60),vec3(.215,.114,.50),.48+.42*d.x);
high+=uWeather.x*vec3(.054,-.014,.028)+uWeather.y*vec3(-.041,.07,.087);
vec3 sky=mix(low,dusk,smoothstep(.01,.34,h));
sky=mix(sky,high,smoothstep(.19,.84,h));
if (any(greaterThan(uDusk,vec3(0.)))) {
float dome=smoothstep(.015,.59,h);
sky=mix(sky,mix(vec3(.54,.97,.89),vec3(.014,.17,.39),dome),uDusk.x);
sky=mix(sky,mix(vec3(1.36,.68,.56),vec3(.231,.36,.82),dome),uDusk.y*.93);
sky=mix(sky,mix(vec3(.214,.058,.17),vec3(.009,.012,.083),dome),uDusk.z);
}
vec3 gold=vec3(.3,.088,.012)*beam+vec3(.72,.385,.099)*sq(sq(sq(beam)));
sky+=mix(gold,vec3(.068,.111,.37)*beam,uDusk.z);
return sky;
}
uniform sampler2D uParched;
uniform vec3 uTide;
vec3 parch(vec3 col, vec3 p) {
vec4 site=textureLod(uParched,p.xz/256.+.5,0.);
float dry=site.r*(1.-smoothstep(1.9,7.2,abs(p.y+32.-128.*site.b)));
float front=8.*site.g-4.;
float grey=sqrt(max(0.,dot(col,vec3(.31,.52,.17))));
vec3 chalk=mix(vec3(.07,.075,.115),vec3(1.05,1.,.95),smoothstep(.1,1.02,grey));
col=mix(col,chalk,.95*dry*smoothstep(-.3,.45,front));
return col+uTide*site.a*dry*exp(-5.*front*front);
}
vec3 haze(vec3 col, vec3 p, vec3 v) {
float range=length(p-cameraPosition);
const float clear=8.5;
if (range<=clear) return col;
float start=mix(cameraPosition.y,p.y,clear/range);
float dh=abs(p.y-start)*.093;
float column=dh<.001 ? 1.-.5*dh : (1.-exp(-dh))/dh;
float valley=column*exp(-.093*max(0.,min(start,p.y)));
float haze=range-clear;
float air=1.-exp(-(.000048*haze+.0105)*haze*(.67+.46*valley));
float west=sq(sq(sat(dot(-v,SUN))));
vec3 shade=mix(vec3(.19,.133,.355),vec3(.087,.111,.29),valley);
vec3 mist=mix(shade,vec3(.47,.166,.201),west);
mist=mix(mist,vec3(.096,.266,.39)+vec3(.22,.18,.09)*west,uDusk.x);
mist+=uDusk.y*vec3(.21,.133,.14);
mist=mix(mist,mix(vec3(.033,.033,.128),vec3(.138,.057,.212),west),uDusk.z);
if (range>46.) mist=mix(mist,horizon(-v),.84*smoothstep(46.,185.,range));
return mix(col,mist,air);
}
vec3 atmosphere(vec3 col, vec3 p, vec3 v) {
return haze(parch(col,p),p,v);
}
vec3 environmentLobe(sampler2D environment,vec3 r,float roughness) {
vec3 ray=mat3(viewMatrix)*vec3(r.x,-r.y,r.z);
vec2 uv=.5+ray.xy*vec2(.493,-.493);
float window=1.-smoothstep(-.57,.18,ray.z);
vec3 seen=textureLod(environment,uv,roughness).rgb;
return seen*(window/(1.+.54*max(seen.r,max(seen.g,seen.b))));
}
vec3 litVarnish(vec3 body, vec3 n, vec3 v, vec3 p, float gloss, float film, float sun) {
vec3 r = reflect(-v,n);
float nv = sat(dot(n,v));
float grazing = sq(sq(1.-nv));
float wet = sat(1.17*gloss-.4);
float facing = max(dot(n,KEY)*.87+.13,0.);
vec3 fill = mix(vec3(.262,.138,.241),vec3(.398,.386,.62),.5+.5*n.y);
fill += vec3(.286,.214,.202)*max(n.z,0.);
float skylight=.5+.5*n.y;
fill*=mix(vec3(.61,.57,.79),vec3(1.1,1.09,1.),skylight);
fill+=uDusk.x*vec3(.006,.081,.049)+uDusk.y*vec3(.096,.083,.121);
fill*=1.-uDusk.z*vec3(.16,.38,.11);
float back=sat(dot(-n,SUN));
vec3 daylight=vec3(1.26,.987,.787)+uDusk.x*vec3(-.3,.09,.34);
vec3 light=fill*(.44+.53*sun) + mix(daylight,vec3(.47,.46,.86),uDusk.z)*facing*sun;
light+=vec3(.164,.050,.039)*sq(back)*sun*(.52+.48*wet);
float depth = (.121+.243*wet)*(1.-.71*nv);
vec3 dye = body*(1.-depth*max(vec3(0.),1.-body));
vec3 diffuse = dye*light*(1.-.24*grazing*wet);
float focus = .21+.79*wet*wet;
float line = r.y-.18-.24*sin(3.5*r.x+p.y*.23)-.13*r.z;
float strip = dot(r,vec3(.41,.58,.702))-.83;
float soft = .31*exp(-sq(line)*44.)+.55*exp(-sq(strip)*192.);
float core = exp(-sq(line)*1710.*focus)+1.31*exp(-sq(strip)*2750.*focus);
core += .62*exp(-sq(r.y+.32+.19*r.z)*380.*focus);
vec3 pearl = 1.+(.08+.21*grazing)*cos(vec3(0.,2.,4.)+nv*8.3+film*4.5);
vec3 env = mix(vec3(.071,.036,.158),horizon(r),smoothstep(-.32,.36,r.y));
vec3 reflection = (env*(.027+.41*grazing)+soft*(.089+.58*grazing))*pearl;
reflection += vec3(.87,.93,1.)*core*sqrt(focus)*(.096+.65*grazing);
reflection *= .57+.43*sun;
float solar = sat(dot(r,SUN));
float key = sat(dot(r,KEY));
vec3 hot = vec3(1.,.66,.372)*(4.62*exp((solar-1.)*387.*focus)+.29*exp((solar-1.)*45.));
hot += vec3(1.,.842,.735)*2.62*exp((key-1.)*248.*focus);
return diffuse + gloss*(reflection+hot*focus*sun);
}
vec3 varnish(vec3 body, vec3 n, vec3 v, vec3 p, float gloss, float film) {
return litVarnish(body,n,v,p,gloss,film,1.);
}
float flecks(vec2 domain, float wet) {
vec2 cell = floor(domain);
vec4 seed = textureLod(uNoise,(cell+.5)/256.,0.);
vec2 p = fract(domain)-.5-(seed.xy-.5)*.49;
float radius = .036+.109*seed.w*seed.w;
float aa = max(length(fwidth(domain))*.48,.001);
float d = length(p);
float edge = 1.-smoothstep(.0,.014+aa,abs(d-radius));
float glint = 1.-smoothstep(.0,.42*radius+aa,length(p-vec2(-.37,.49)*radius));
float mask = smoothstep(.84-.32*wet,.9,seed.z)*(1.-smoothstep(.49,1.6,aa/radius));
return mask*(edge*(.15+.11*p.y/radius)+.91*glint);
}
vec3 surfaceSlope(vec3 p, vec3 n, float h) {
vec3 dx = dFdx(p), dy = dFdy(p);
vec3 a = cross(dy,n), b = cross(n,dx);
float det = dot(dx,a);
return (a*dFdx(h)+b*dFdy(h)) * sign(det)/max(abs(det),1.e-9);
}
vec3 relief(vec3 p, vec3 n, float h) {
vec3 grad = surfaceSlope(p,n,h);
return normalize(n - grad*inversesqrt(1.+dot(grad,grad)*2.));
}
vec3 striae(vec3 p, vec3 n, float phase) {
vec3 g = surfaceSlope(p,n,phase);
float resolved = 1.-smoothstep(.62,2.1,fwidth(phase));
return g*(resolved*cos(phase)*inversesqrt(441.+dot(g,g)));
}
`;var P1=`uniform mat4 modelMatrix;
uniform sampler2D uReflection;
uniform float uCut, uResMotion;
uniform vec4 uDrive;
varying vec3 vPos, vNormal;
varying vec2 vUv;
varying vec4 vInk, vFilm;
varying float vEnergy;
void main() {
vec3 p=vPos, v=normalize(cameraPosition-p);
if (uMirror>.5 && p.y<uLevel-.05) discard;
if (uMirror<.5 && uCut>0. && distance(cameraPosition,p)<uCut) discard;
float t=uTime*(.085+.915*uResMotion);
float kind=vInk.x, phase=vInk.y, tint=vInk.z;
float u=vUv.x, a=TAU*vUv.y;
vec3 n=dot(vNormal,v)<0. ? -vNormal : vNormal;
n=normalize(n+.001*v);
float facing=sat(dot(n,v));
if (kind>25.5 && kind<26.5) {
float q=fract(.29*t+phase);
if (tint<.5 && (q<.02 || q>.98)) discard;
float flash=.5+.5*sin(2.32*t+phase);
vec3 spark=mix(vec3(2.3,.89,.089),vec3(2.91,.36,.026),tint);
spark*=.67+.51*flash+.47*sq(1.-facing);
spark+=vec3(1.6,1.41,.66)*sq(sq(facing));
gl_FragColor=vec4(atmosphere(spark,p,v),1.);
return;
}
vec3 local=p-modelMatrix[3].xyz;
local.xz+=vFilm.xy;
float wet=sat(vEnergy+.7*vFilm.w+.64*abs(rinse(p,0.)));
vec2 span=fwidth(vUv);
float fine=1.-smoothstep(.055,.24,length(fwidth(local)));
vec2 field=vec2(local.x+.61*local.z,local.y-.47*local.z);
vec2 domain=field;
vec3 body, lamp;
float line, seam, grain, row, dye, bump, glow;
float lip=0., gloss=1., thickness=1., wireWidth=.031;
float access=1., tracing=1., scattering=0.;
bool pearl=kind>24.5 && kind<25.5;
if (kind<20.5) {
bool night=vInk.w>.5;
vec2 sap=lattice(.66*field+vec2(phase,-.067*t)).xy;
vec2 fibre=vec2(cos(a),sin(a))*8.6+u*vec2(5.8,-2.73)+1.07*sap;
vec4 grainMap=n4(fibre+phase);
float braid=8.*vUv.y+.61*sin(a*3.+12.*u+phase)+.73*sap.x+.22*grainMap.x;
float pool=.5+.5*cos(TAU*braid);
float ribbon=sin(a*4.+4.8*u+1.46*sap.y);
line=.21*ribbon+.39*sap.x+.15*cos(17.*u+phase)+.23*tint;
grain=4.*braid+.47*sap.y;
seam=braid+.084*cos(5.*u+phase);
row=night ? 13. : 8.;
dye=.12+.23*pool;
body=night ? vec3(.043,.007,.152) : vec3(.006,.064,.088);
float bud=smoothstep(.12,.48,grainMap.a+.26*sap.y)*sq(pool);
body*=.48+.72*pool+.23*ribbon+.33*grainMap.b+.51*bud;
lamp=night ? vec3(.61,.18,.98) : vec3(.075,.77,.53);
glow=.021+.061*sq(pool)+.17*bud;
gloss=.51+.32*pool+.31*bud;
thickness=1.81-.42*pool;
bump=.031*pool+.017*sin(3.*a+8.*u+phase)+.022*grainMap.b+.016*bud;
} else if (kind<21.5) {
float rib=6.*vUv.y, crest=.5+.5*cos(TAU*rib);
float fall=3.8*u-.51*t+.47*sin(3.*a+phase)+.31*cos(a);
vec2 sap=lattice(vec2(2.8*cos(a)+.67*sin(3.*a),fall)+phase).xy;
float skirt=smoothstep(.24,.93,u);
float channel=sq(1.-crest);
float stream=.5+.5*cos(TAU*(fall+.19*sap.x));
float drop=channel*sq(sq(stream));
float skin=sq(crest)*(.71+.29*skirt);
float resolved=1.-smoothstep(.07,.33,6.*span.y+3.8*span.x);
lip=exp(-sq((u-.963)*25.));
line=.23*crest+.24*sin(3.*a+2.3*u+phase)+.19*sap.x+.26*u+.1*tint;
seam=rib+.5+.043*sin(11.*u+phase);
grain=4.*rib+.25*sin(2.*fall)+.21*sap.y;
row=8.;
dye=.27+.21*skirt;
body=mix(vec3(.003,.018,.104),vec3(.002,.68,.55),.1+.84*skirt);
body*=.41+.65*crest+.22*tint;
lamp=mix(vec3(.02,.78,1.38),vec3(.23,1.72,1.13),tint);
glow=.035+.21*skirt*crest+.48*drop*resolved;
thickness=1.58-.84*skirt+.71*channel-.48*skin;
scattering=skirt*(.1+.5*skin);
gloss=.74+.36*skin+.69*drop*resolved;
access=.68+.32*smoothstep(.04,.51,u);
bump=.036*crest+.031*drop+.009*lip;
fine*=resolved;
} else if (kind<22.5) {
float run=4.13*u-.65*t+.21*sin(a)+phase;
float drop=sq(sq(.5+.5*cos(TAU*run)));
line=.33*run+.08*sin(2.*a+phase);
seam=run;
grain=5.*vUv.y;
row=5.;
dye=.38;
lip=smoothstep(.76,.98,u);
body=vec3(.96,.38,.009);
lamp=vec3(1.84,.93,.12);
glow=.41+.53*drop+.41*lip;
thickness=.41;
bump=.004*drop;
} else if (kind<23.5) {
bool night=vInk.w>.5, landing=tint>1.5;
float width=landing ? min(u,1.-u)*2. : sin(3.14159265*u);
float crossLeaf=landing ? width*cos(a) : 2.*vUv.y-1.;
float mid=landing ? width*sin(a) : u;
vec2 sap=lattice(field*.94+vec2(phase,.05*t)).yz;
float reach=abs(crossLeaf);
float branch=mid+.39*reach-.063*reach*reach+.044*sap.x;
float central=exp(-sq(crossLeaf*38.));
lip=landing ? exp(-sq((u-.5)*35.)) : smoothstep(.89,1.,reach);
line=.47*branch+.24*sin(5.*crossLeaf+phase)+.21*sap.y+.033*cos(3.*mid+t*.32);
seam=branch*(landing ? 7. : 11.);
grain=3.*seam+.34*sap.y;
row=night ? 13. : 3.;
dye=.39;
body=night ? vec3(.084,.018,.27) : vec3(.008,.25,.21);
body*=1.18-.71*reach;
lamp=night ? vec3(1.18,.21,.55) : vec3(.23,1.34,.8);
glow=.085+.22*central+.16*reach;
gloss=.82;
thickness=.64+width;
bump=.008*cos(TAU*seam)+.012*central;
} else if (kind<25.5) {
bool fan=vInk.w>.5, spill=vInk.w>1.5;
vec3 ray=refract(-v,n,.707);
float chord=pearl ? -dot(ray,n)*vInk.w : .28;
vec3 deep=local+ray*chord;
domain=vec2(deep.x-.51*deep.z,deep.y+.47*deep.z);
vec2 nacre=lattice(.88*domain+vec2(phase,.04*t)).rg;
float path=dot(deep,vec3(.73,.96,-.23))+.47*nacre.x;
float sheen=8.9*facing+1.75*path+.3*sin(.48*t+phase);
vec3 prism=.5+.5*cos(sheen+vec3(.29,2.11,4.64));
row=6.;
gloss=1.24;
if (pearl) {
float heart=sq(facing)*(.91+.09*cos(.7*t+phase));
float pearlLight=sat(.43+.57*dot(n,vec3(-.68,.69,.24)));
float belt=1.27*path+.43*nacre.y;
float waterline=.89+cos(3.14159265*u);
line=.13*belt+.074*sin(sheen)+.06*nacre.x;
grain=3.*belt;
seam=belt;
tracing=.12;
dye=.065;
body=mix(vec3(.055,.21,.68),vec3(.81,.084,.029),tint);
body*=.32+1.07*pearlLight;
body+=prism*(.034+.19*sq(1.-facing));
lamp=mix(vec3(.15,.57,1.46),vec3(1.53,.39,.071),tint);
glow=.035+(.08+.31*pearlLight)*heart;
thickness=.72+.43*chord+.51*(1.-heart);
access=.28+.72*smoothstep(-.04,.54,waterline);
bump=0.;
} else if (spill) {
float fall=5.*u-1.12*t;
float fold=sin(a)+.042*sin(2.*fall+phase)+.09*nacre.y;
float pulse=.5+.5*cos(3.6*fall+7.*fold);
line=.47*fold+.065*fall+.11*nacre.x;
seam=2.41*fold+.13*nacre.x;
grain=7.13*fold+.054*fall;
dye=.44;
body=vec3(.026,.46,.74)+.19*prism;
lamp=vec3(.19,1.01,1.32);
glow=.18+.32*sq(pulse);
thickness=.38+.45*pulse;
bump=.008*cos(11.*fold)+.009*pulse;
} else {
float water=fan ? 0. : 1.-smoothstep(.36,.49,u);
float flute=fan ? 12.*vUv.y+.046*sin(9.84*vUv.y-4.92+phase)
: 10.*vUv.y-.059*sin(-3.*a+phase);
float growth=fan ? sin(3.14159265*u) : 2.*u;
float ridge=.5+.5*cos(TAU*flute);
float band=growth*6.7+.13*ridge+.23*sin(3.*a+phase+2.3*growth);
float terrace=.5+.5*cos(TAU*band);
float flank=sq(1.-ridge);
float wave=6.4*growth+.13*sin(3.*a+phase)+.14*nacre.x;
float ripple=.5+.5*cos(TAU*(wave-.46*t));
float seat=water*(1.-smoothstep(.17,1.96,tint));
lip=exp(-sq((u-.49)*27.));
line=mix(.051*band+.13*nacre.x,.083*(wave+.12*ripple)+.07*nacre.y,water);
grain=mix(4.*band+.13*sin(a*5.+phase),3.*wave,water);
seam=mix(band,wave,water);
dye=.12+.14*water;
body=mix(vec3(.51,.38,.46)+.46*prism,vec3(.041,.35,.61)+.18*prism,water);
body*=mix(.43+.56*ridge+.11*terrace,1.,water);
lamp=mix(vec3(1.37,.83,.64),vec3(.47,1.21,1.38),.36+.56*water);
glow=.041+.12*sq(ridge)+.11*ripple*water;
thickness=1.56+.58*flank-.73*water-.43*ridge;
access=mix((.69+.31*smoothstep(.06,.86,growth))*(1.-.32*flank),
1.-.84*seat,water);
tracing=mix(.41,.24,water);
gloss=.86+.36*ridge+.26*water;
bump=mix(.042*ridge+.014*sq(terrace)+.01*lip,.012*ripple,water);
fine*=1.-smoothstep(.12,.42,max(13.4*span.x,12.*span.y));
}
} else {
float rib=10.*vUv.y;
float across=abs(fract(rib+.5)-.5);
float shade=1.-smoothstep(.0,.21,across);
vec2 sap=lattice(vec2(4.*cos(a)+1.1*sin(3.*a+phase),6.3*u+sin(a))+phase).zw;
float core=u-.49+.136*v.y+.056*sap.x;
float heart=exp(-sq(core*4.46))*(.16+.84*facing);
float pulse=.87+.13*sin(1.03*t+phase+.82*sin(3.*a));
float arch=across*(1.-.76*across);
float height=u+.28*arch+.056*sap.y;
line=.52*height+.06*cos(5.*a+.42*t)+.17*sap.x+.07*tint;
seam=rib;
grain=12.*height+.34*sin(4.*a+phase+7.*u);
wireWidth=.023;
row=11.;
dye=.18;
body=mix(vec3(.22,.002,.036),vec3(1.08,.088,.008),.18+.82*heart);
body*=1.-.69*shade;
lamp=mix(vec3(1.45,.052,.005),vec3(2.08,.81,.054),sat(heart+.16*tint));
float skin=.5+.5*cos(TAU*(7.6*height+2.13*sap.x-.146*sin(a*4.+5.*u)));
float fibre=smoothstep(.56,.89,skin)*(.49+.61*sap.y);
glow=(.163+1.76*heart)*pulse*(1.-.76*shade)*(.88+.32*fibre);
gloss=.57+.43*shade+.21*sq(1.-facing);
thickness=.38+1.15*shade+1.01*(1.-heart)+.61*sap.y;
tracing=.29+.59*(1.-smoothstep(.01,.32,across));
access=(1.-.22*shade)*(.6+.4*smoothstep(.08,.32,u));
scattering=.08+.23*heart;
bump=-.029*shade+.008*cos(TAU*rib)-.003*sin(TAU*grain)+.004*skin;
fine*=1.-smoothstep(.08,.35,10.*span.y+12.*span.x);
}
float wire=thread(seam,wireWidth)*tracing, vein=thread(grain,.035)*tracing;
if (kind>26.5) thickness+=1.57*vein;
body=mix(body,samplePaint(row,line,paintLod(line)),dye);
body+=lamp*(.19*lip+.15*wire+.06*vein);
body=mix(body,vec3(1.09,.76,.43),.24*wet);
float sparkle=0.;
if (uMirror<.5) {
vec3 ridges=striae(p,n,37.*line+phase);
n=normalize(mix(n,relief(p,n,bump),fine)-.059*tracing*ridges);
sparkle=flecks(8.3*domain,sat(lip+.6*wet))*tracing;
}
float nv=sat(dot(n,v)), sun=sunlit(p,n);
vec3 cavity=mix(vec3(.05,.024,.14),vec3(1.),access);
body*=cavity;
vec3 color=litVarnish(body,n,v,p,gloss+.21*wet,line,sun);
float against=sq(sq(sat(dot(-v,SUN))));
float back=sat(dot(-n,SUN));
float through=.49+.26*sat(dot(-n,KEY))+.42*against*(.4+.6*sun);
float depth=max(.05,thickness-.29*lip)/sqrt(.5+.5*nv*nv);
vec3 transmission=exp(-depth*(1.15-.97*min(lamp,vec3(1.))));
float fill=scattering*back*(.36+.64*sun)*(.41+.59*against);
color+=lamp*transmission*cavity*(through*(glow+.31*lip+.12*wet)+fill);
color+=mix(lamp,vec3(1.4,1.21,.86),.36)*(.25*wire+.13*vein+.12*sq(1.-nv));
color+=body*(.13+.13*wet)+vec3(1.11,1.04,.93)*sparkle;
if (pearl && uMirror<.5) {
vec3 bounced=reflect(-v,n);
float arc=bounced.y-.31+.163*bounced.x;
vec3 shell=mix(vec3(.039,.41,.6),vec3(.059,.016,.103),smoothstep(-.78,-.42,bounced.y));
vec3 shine=mix(shell,horizon(bounced),smoothstep(.04,.27,bounced.y));
float window=sat(dot(bounced,vec3(-.544,.73,.414)));
float film=nv*8.8+.31*sin(phase+t*.23)+1.4*line;
vec3 tinting=.63+.37*cos(vec3(.53,2.62,4.72)+film);
vec3 silk=shine*mix(vec3(1.),tinting,.65);
vec3 gorge=environmentLobe(uReflection,bounced,1.86+.57*nv);
silk+=gorge*(.49+.61*sq(1.-nv));
color*=mix(vec3(.35,.24,.48),vec3(1.),smoothstep(-.7,.36,n.y));
color+=silk*(.11+.78*sq(1.-nv)+.31*exp(-sq(arc)*159.));
color+=tinting*(.043+.25*sq(1.-nv))*(.5+.5*n.y);
color+=vec3(1.,.92,.84)*(2.46*exp((window-1.)*130.)+.56*exp((window-1.)*15.));
color+=gorge*(.093+.193*sq(nv));
}
gl_FragColor=vec4(atmosphere(glazeAt(p,color,uDrive),p,v),1.);
}
`;var{cos:Je,exp:c0,max:Rr,min:Tn,PI:jo,sin:Ie,sqrt:h0}=Math,Wi=d=>c0(-d*d);function T1(d,e,t,o,s,i,r){d.patch(6,8,[-26,i,r?1:0,t],(n,a)=>{let l=Je(jo*n),h=s*Ie(jo*n)*(1-.37*l);return[e+h*Je(F*a),t+s*l*(r?1.22:2.13),o+h*Ie(F*a)]},!0)}function Gi(d,e,t,o,s,i,r,n){let a=Je(t),l=Ie(t);d.patch(10,6,[-23,r,.5+.49*Ie(r),n?1:0],(h,c)=>{let f=2*c-1,u=Ie(jo*h),p=i*u*(f+.22*Ie(4*h+r)),m=o*h-.12*i*f*f*u,v=i*u*(.58+.28*f*f+f*.41*Ie(5*h+r));return[e[0]+a*m-l*p,e[1]+s*h+v,e[2]+l*m+a*p]})}function B1(d,e,t,o,s,i){d.patch(16,32,[23,s,2,i?1:0],(r,n)=>{let a=-F*n,l=Tn(1,2*r),h=Rr(0,2*r-1),c=t*l*(1-h*h)*(1+.08*Je(3*a+s)+.032*Ie(7*a)),f=c*Je(a),u=c*Ie(a)*(i?1.22:.94),p=.13*l*l*(1-h)*(.74+.26*Je(4*a+s));return[e[0]+f,e[1]-o*u+p-.59*h,e[2]+u]},!0)}function Lr(d,e,t,o,s){let i=e.length*5;d.strand(e,[1.42*t,.9*t,.71*t,.36*t,.094*t],[20,o,.5+.45*Je(o),s?1:0],i,t>.65?14:8)}function f0(d,e,t,o){let[s,i,r]=e,n=.19*t*Je(o),a=.25*t,l=t>1.12,h=t*(2.47+.22*Ie(o));d.patch(l?18:12,l?36:24,[-21,o,.5+.46*Ie(o),0],(f,u)=>{let p=F*u+.22*Ie(4*f+o),m=Je(6*F*u),v=.66*h0(Rr(0,1-(1-f)**7))+.26*f**3+.17*Wi((f-.92)*10),b=t*v*(1+.093*m+.047*Ie(3*p+o)),y=t*f**3*(.17*m+.32*Ie(p));return[s+n*f*f+b*Je(p),i-h*f+y,r+a*f*f+b*Ie(p)]},!0);let c=l?3:1;for(let f=0;f<c;f++){let u=o+f*2.4,p=f?.47:0,m=h+t*(f?.17+.23*Ie(u):.59),v=n+t*p*Je(u),b=a+t*p*Ie(u);d.patch(14,8,[-22,u,f?.45:1,0],(y,x)=>{let g=t*(f?.025:.041)*(1+2.63*Wi((y-.916)*17))*Tn(1,14*(1-y));return[s+v*y+g*Je(F*x),i-m*y,r+b*y+g*Ie(F*x)]},!0),i-m>4.6&&(Math.abs(s+v)>2||i-m>7.8)&&T1(d,s+v,i-m-.81,r+b,.038+.017*t,u,!1)}for(let f=0;f<3;f++){let u=o+F*f/3;Gi(d,e,u,.96*t,-.84*t,.29*t,u,!1)}}function u0(d,e){B1(d,[4.45,7.38,-4.65],1.83,0,e,!1),d.patch(56,24,[20,e,.91,0],(i,r)=>{let n=F*r,a=Tn(1,i/.84),l=1.35+.39*Je(7*i)+.09*Ie(14*i+e),h=4.45+1.46*Ie(jo*i)-.56*Ie(F*i),c=2.81+4.48*a+.09*Ie(F*a);return[h+l*Ie(n),c-.87*(1-Je(n))+.074*Ie(n*3)*Ie(7*i),8.65-13.3*i]},!0),Lr(d,[[5.6,1.2,-5.4],[4.27,4.3,-5.1],[4.4,6.6,-4.7],[5.55,6.91,-4.65]],1.22,e,!1);let t=Ie(e),o=Je(e),s=(i,...r)=>Lr(d,r,i,e+r[0][0],!1);s(1.64,[-7.2,1.1,1.4],[-8.52,6.4,.17],[-7.15,11.5,-1.4],[-4.3,12.6+t,-2],[-1.47,11.2,-2.8]),s(1.16,[-9.8,1.3,-4.1],[-7.76,6.49,-1.3],[-8.6,10.4,1.2],[-6.81,14.7,1],[-4.53,14.22,.43]),s(1.87,[9.21,1.33,-6.4],[8.26,7.1,-8.6],[9.39,12.4,-8],[5.84,16.7+o,-8.1],[1.38,15.3,-8.7]),s(1.38,[-8.2,1.6,-9.2],[-9.64,8.3,-8.6],[-7.42,14.44,-10.7],[-3.34,17.79,-11.4],[3.7,16.32,-10.3],[6.83,13.86,-9.5]),s(1.19,[9.42,1.5,4.3],[9.8,7.25,1.68],[8.42,12.4,.1],[5.9,14.1,1],[3.72,12.32,1.41]),s(.76,[-8.31,6.1,.35],[-7,8,3.48],[-5.33,8.92,5.15],[-4.45,8.04,5.42]),s(.48,[-7.8,6.4,.41],[-6.68,7.96,-.78],[-5.1,8.18,-.57],[-4.1,7.39,-.49]),s(.66,[-9.1,8.41,-8.7],[-7.32,11.34,-7.7],[-5.64,10.46,-7.21]),s(.46,[-7.13,11.36,-1.58],[-6.52,12.93,-3],[-3.51,12.64,-3.77],[-2.26,13.4,-5.17]),s(.73,[8.4,7.4,-8.27],[7.87,11.43,-6.35],[6.34,12.6,-5.28],[5.22,12.3,-5.51]),s(.48,[8.31,8.6,-8.37],[6.42,9.63,-9.47],[3.72,9.12,-9.66]),s(.51,[9.8,7.26,1.69],[9.1,8.62,3.84],[8.07,7.55,5.66]),s(.46,[9.28,1.72,6.7],[8.23,5.1,7.9],[6.8,5.97,8.27],[6.04,5.37,7.91]),s(.51,[-6.35,2.07,7.3],[-5.47,4.7,7.21],[-4.34,5.15,8],[-3.67,4.94,8.41]);for(let[i,r,n,a]of[[-1.47,11.2,-2.8,1.41],[-4.53,14.22,.43,1.08],[1.38,15.3,-8.7,1.94],[6.83,13.86,-9.5,1.27],[3.72,12.32,1.41,1.42],[-4.45,8.04,5.42,1.26],[-4.1,7.39,-.49,1.03],[-5.64,10.46,-7.21,1.54],[-2.26,13.4,-5.17,.81],[5.22,12.3,-5.51,.95],[3.72,9.12,-9.66,1.16],[8.07,7.55,5.66,1.14],[6.04,5.37,7.91,.63],[-3.67,4.94,8.41,.54],[-5.33,8.92,5.15,.77],[5.9,14.1,1,.92]])f0(d,[i,r,n],a,e+i+n);for(let[i,r]of[[-6.3,7.5],[-6.52,1.19],[9.1,5.2],[8.63,-5.6],[-7.27,-7.18]])for(let n=0;n<7;n++){let a=e+i+2.4*n;Gi(d,[i,2.81,r],a,1.4+.72*Je(a),1.3+.97*Ie(3*a),.5+.14*Ie(a),a,!1)}}var F1=[[6.36,6.46,-5.58,2.77,1],[-8.13,7.4,-8.15,1.82,.04],[8.74,5.44,.3,1.44,.07],[5.96,4.18,4.11,1.19,.16],[4.69,4.18,4.83,.52,.93],[-8.84,5.23,2.91,1.09,.91],[4.44,3.51,7.91,.64,.97],[3.78,3.51,7.52,.24,.19],[-6.08,3.84,6.36,.36,.18],[4.31,4.42,-9.24,1.02,.89],[-8.56,4.12,6.67,.68,.11],[-7.46,4.12,6.85,.45,.66]];function d0(d,e,t,o,s,i){let r=s>2.1,n=[24,i,4,0],a=F1.filter(l=>l[1]===t);d.patch(r?20:16,r?50:40,n,(l,h)=>{let c=-F*h,f=Tn(1,l/.5),u=Rr(0,2*l-1),p=Je(10*c+.37*Ie(3*c+i)),m=.083*Je(3*c+i)+.028*p,v=(t-2.38)*u,b=s*f*(1+m)*(.97+.046*Wi((l-.5)*12)-.57*Ie(2.36*u)),y=Wi((l-.494)*13)*(.19+.037*p+.044*Je(4*c+i)),x=e+b*Je(c),g=o+.93*b*Ie(c);if(n[2]=4,l<=.5)for(let k of a)n[2]=Tn(n[2],((x-k[0])**2+(g-k[2])**2)/(k[3]*k[3]));return[x,t+y-v,g]},!0)}function Fr(d,e,t,o,s,i,r){d.patch(s>7?28:20,60,[24,r,.75,1],(n,a)=>{let l=(a-.5)*2.46,h=Ie(jo*n),c=Je(jo*n),f=Je(12*F*a+.29*Ie(4*l+r)),u=s*h*(1-.24*l*l+.031*f+.043*Je(4*l+r)),p=.79*u*Ie(l),m=u*Je(l),v=s*h*(.23*l*l-.21*(1-h)+.084*c*(1-(2*a-1)**8)+.037*f);return[e+p+i*m,t+m-i*p,o-.42*m+v]})}function Ir(d,e,t,o,s,i,r){d.patch(18,16,[24,r,.42,2],(n,a)=>{let l=Ie(F*a),h=i+(.13*l+.04*Ie(5*n))*(1+.72*n*n),f=s*(1+.083*Je(3*h+r)+.13*Ie(1.6*jo*n)-.19*Wi(9*n))+.065*Je(F*a)+.064*Ie(10*l+4*n+r);return[e+f*Je(h),t+.27-.31*Wi(10*n)-(t-2.44)*n*n,o+.93*f*Ie(h)]},!0)}function p0(d,e){for(let[t,o,s,i]of[[-4.8,7.85,-4.25,1.97],[-5.84,6.84,-1.27,1.81],[-5.04,5.82,1.43,1.84],[-4.29,4.82,4.16,1.81],[-4.87,3.84,6.85,1.95],[6.46,6.46,-5.73,3.98],[8.63,5.44,-.82,3.14],[5.43,4.18,4.3,2.82],[4.15,3.51,7.82,1.69],[-8.42,7.4,-8.2,3.87],[-8.97,5.23,2.13,2.57],[-8.5,4.12,6.75,1.81],[4.32,4.42,-9.47,1.98]])d0(d,t,o,s,i,e+t+s);Fr(d,6.68,5.59,-7.24,11.59,-.28,e),Fr(d,-8.84,6.26,-9.05,7.66,.43,e+1),Fr(d,8.41,4.27,-.39,6.78,.51,e+2),Fr(d,-9.12,4.13,1.77,4.65,-.38,e+4),Ir(d,6.46,6.46,-5.73,3.98,2.45,e+.73),Ir(d,6.46,6.46,-5.73,3.98,.96,e+.73),Ir(d,-8.42,7.4,-8.2,3.87,.94,e-16.62),Ir(d,5.43,4.18,4.3,2.82,2.03,e+9.73);for(let[t,o,s,i,r]of F1){let n=i>1.6?24:i>.85?16:10;d.patch(n,n*2,[25,e+t,r,i],(a,l)=>{let h=i*Ie(jo*a);return[t+h*Je(F*l),o+i*(.89+Je(jo*a)),s+h*Ie(F*l)]},!0)}}function m0(d,e,t,o){let[s,i,r]=e,n=t*(2.54+.25*Je(o)),a=.27*t*Ie(o),l=t>1.2;d.patch(l?22:14,l?40:30,[27,o,.5+.49*Ie(2*o),0],(c,f)=>{let u=F*f,p=u+.19*Ie(4*c+o),m=(.5+.5*Je(10*u))**2,v=Ie(jo*c)**.69*(1.27-.51*c-.34*c**3),b=t*v*(1-.175*m+.058*Je(5*u+o));return[s+a*c+b*Je(p),i-n*c+.12*t*m*Ie(jo*c),r+b*Ie(p)+.21*t*c*c]},!0);for(let c=0;c<5;c++){let f=F*c/5+.19*Ie(o);Gi(d,e,f,t*1.13,-.8*t,.41*t,f+o,!0)}let h=l?6:3;for(let c=0;c<h;c++){let f=o+2.4*c,u=t*(.41+.19*c),p=s+a+u*Je(f),m=Math.abs(p)<2.4?6.7:3.65;T1(d,p,Rr(m,i-n-.67+1.23*Ie(3*f)+.3*c),r+.21*t+u*Ie(f),.036+.018*Je(2*f),f,!0)}}function v0(d,e){for(let[o,s,i,r,n]of[[4.25,8.58,-4.36,1.87,0],[5.51,7.26,-.74,1.71,.12],[5.27,5.87,2.55,1.68,.23],[4.45,4.1,6.63,1.93,.52]])B1(d,[o,s,i],r,n,e+o,!0),Lr(d,[[o+2.56,1.72,i-.93],[o+1.88,s-1.61,i+.26],[o,s-.32,i]],.52,e+i,!0);let t=(o,...s)=>{let i=s[s.length-1],r=e+i[0]+i[2];Lr(d,s,.39*o,r,!0),m0(d,i,o,r);let n=s[s.length-3];Gi(d,n,r,1.8*o,.9*o,.67*o,r,!0),Gi(d,n,r+2.67,1.4*o,-.75*o,.54*o,r+1,!0)};t(2.38,[-8.18,1.43,-.5],[-9.1,6.4,-1.82],[-7.15,13.4,-4.1],[-4.03,14.41,-3.42],[-3.71,12.6,-2.85]),t(1.53,[-8.23,2,1],[-8.49,6.31,3.45],[-6.22,9.43,4.74],[-4.54,9.18,5.67],[-4.45,7.89,5.72]),t(.72,[-8.54,6.36,3.41],[-6.77,6.48,4.71],[-6.48,5.74,5.12]),t(.68,[-6.8,2,7.3],[-5.76,5.98,8.15],[-3.76,5.41,8.68]),t(1.38,[-8.44,1.14,-8.37],[-10.49,7.35,-9.43],[-8.44,11.2,-10.35],[-6.42,9.08,-9.24]),t(1.79,[-8.44,1.14,-8.37],[-7.85,9.21,-10.56],[-5.68,16.69,-10.7],[-2.46,16.2,-10.81],[-2.25,14.81,-10.41]),t(2.83,[9.76,1.53,-7.75],[8.17,8.3,-10.31],[8.4,15.55,-9.6],[4.01,19.42,-10.81],[2.84,17.41,-9.21]),t(1.28,[8.13,8,-10.36],[6.75,10.86,-9.74],[4.71,10.1,-10.58],[4.67,9.18,-10.32]),t(1.53,[10.59,1.47,-2.1],[9.35,10.77,-3.49],[8.86,14.85,-5.3],[7.13,13.72,-4.48]),t(1.87,[10.31,1.33,4.15],[9.57,6.6,2.92],[11.24,12.26,1.16],[8.42,14.29,.25],[8.19,12.82,1.32]),t(1.17,[9.57,6.6,2.92],[9.42,9.66,4.57],[8.03,9.34,5.91],[8.18,8.41,5.73]),t(.9,[8.01,1.64,8.12],[8.76,5.92,7.93],[7.08,6.18,8.41],[6.91,5.62,8.57]);for(let[o,s]of[[-6.52,7.3],[-7.61,1.39],[-8.53,-6.2],[9.3,4.52],[8.48,-7.75]])for(let i=0;i<6;i++){let r=e+s+2.4*i;Gi(d,[o,2.81,s],r,1.3+.83*Je(r),1.76+1.42*Ie(3*r),.73+.22*Ie(r),r,!0)}}function I1(d,e,t,o){let s=new gt,i=(De(e,t,o)&65535)*F/65536;return d==="bells"?u0(s,i):d==="pearl"?p0(s,i):v0(s,i),{geometry:s.geometry(),perch:1}}function L1(d){return new l0({uniforms:d.uniforms,side:a0,vertexShader:d.vertexShader,fragmentShader:Zt+Ws+P1})}import{BufferAttribute as S0,BufferGeometry as A0,CustomBlending as P0,DataTexture as _1,LinearFilter as O1,Mesh as T0,OneMinusSrcAlphaFactor as X1,OneFactor as B0,ShaderMaterial as F0,SrcAlphaFactor as I0}from"../three/three.module.js";var C1=48216,Ot=4.4,Er=d=>7.1*(1-Math.abs(d)/(2*le)),{abs:_t,floor:qr,max:ts,min:Bn,sin:R1}=Math,Cr=le*6;function os(d,e,t){let o=qr(e/Cr+.5),s=qr(t/Cr+.5),i;if(!o&&!s){if(e<17||_t(t)>63)return 0;let a=(e-57)/49,l=t/51;i=ts(a*a+l*l,(e-65)/25,(42-e)/20.5)}else{let a=De(d^409303,o,s),l=e-o*Cr-((a&31)-16),h=t-s*Cr-((a>>>5&31)-16);if(_t(l)>=79||_t(h)>=79)return 0;let c=l/(55+(a>>>10&15)),f=h/(54+(a>>>14&15));i=c*c+f*f+(a>>>18&1?.32:-.32)*c*f}if(i>=1.19)return 0;let r=R1(.119*e+.067*t+(d&31))*R1(.11*t-.049*e),n=ts(0,Bn(1,(1.07+.11*r-i)*1.94));return n*n*(3-2*n)}function Ni(d,e,t){return os(d,e*le,t*le)>.49}var q1=["crystal","ribbon","amber","drift","grotto"],Dr=[...q1,"bells","pearl","lantern"];function D1(d){let e=Vi(d);return e?zn(e)?-10:-4:0}function Al(d,e,t){if(e!==-2||t>1||t%2===0)return!1;let o=D1(d);return o<0&&t>o}var Sl=[...Dr,"harps","nocturne","citrine",void 0],V1={crystal:6.68,ribbon:4.05,amber:2.17,drift:.24,grotto:6.2,bells:.72,pearl:7.18,lantern:5.03,harps:7.47,nocturne:5.54,citrine:1.89};function Gr(d,e,t){let o=e-d.x,s=t-d.z,i=d.wide?.74*o*o+s*s:o*o+.74*s*s,r=Bn(1,ts(0,(1764-i)/1440));return r*r*(3-2*r)}function b0(d,e,t){let o=De(d^2722834,qr(e/4),qr(t/4)),s=3*((e&2)/2+(t&2))+(e&1)+2*(t&1)-1;for(let i=1;i<Sl.length;i++){let r=De(o,i,757)%(i+1);s===i?s=r:s===r&&(s=i)}return Sl[s]}function y0(d,e,t){if(ts(_t(e),_t(t))<6)return;let o=Vi(d);if(!o&&d!==65842&&d!==21405)return;let s=De(d,e,t);if(s%11===0||s%5===0||Ni(d,e,t))return;if(!o)return s&1?"drift":"grotto";let i=zn(o)?Dr:q1;return i[(s>>>8)%i.length]}var Vr=class{constructor(e,t=new Set){this.seed=e;this.kept=t;this.openHome=!t.has("0,0"),this.end=D1(e),this.first=!!this.end||e===65842||e===21405}seed;kept;end;first;openHome;sectors=[];areas=[];draw(e,t){let{seed:o}=this,s=3*e,i=3*t;if(this.kept.has(mt(e,t))){let c=y0(o,s,i);return c&&{kind:c,x:s*le,z:i*le,wide:!1,bend:0,length:0}}if(!(e&1||t&1)||!e&&t===-1||e===1&&!t)return;let r=De(o^328665,e,t),n=e===-1&&!t,a=!e&&t===1,l;if(n||a){if(this.first)return;let c=De(o,92,319);l=n?Pr(o)??Dr[c%8]:Dr[(c+1+(c>>>8)%7)%8],s=n?-2:0,i=a?2:0}else if(l=b0(o,e,t),!l||(e&1&&(s+=(r>>>3)%3-1),t&1&&(i+=(r>>>8)%3-1),Ni(o,s,i)&&(s=3*e,i=3*t),this.first&&(_t(s+2)<3&&i>=this.end-2&&i<=(this.end?4:2)||_t(s)<2&&_t(i-2)<2)))return;let h=n||!a&&!!(r&1);return{kind:l,x:s*le,z:i*le,wide:h,bend:(r&2?1:-1)*(3+(r>>>17&3)),length:64+(r>>>22&15)}}sector(e,t){let o=(e&15)+16*(t&15),s=this.sectors[o];if(s?.a===e&&s.b===t)return s.basin;let i=this.draw(e,t);return this.sectors[o]={a:e,b:t,basin:i},i}area(e,t){let o=(e&15)+16*(t&15),s=this.areas[o];if(s?.i===e&&s.j===t)return s;let i={i:e,j:t,basins:[]},r=Math.round(e/3),n=Math.round(t/3);for(let a=n-1;a<=n+1;a++)for(let l=r-1;l<=r+1;l++){let h=this.sector(l,a);if(!h)continue;let c=_t(h.x-e*le),f=_t(h.z-t*le);ts(c,f)>2*le||(i.basins.push(h),!c&&!f?i.core=h:h.length&&(h.wide?!f&&c===le:!c&&f===le)&&(i.bank=h))}return this.areas[o]=i,i}landing(e,t){if(this.first){if(!e&&t===2)return"grotto";if(e===-2){if(this.end&&t<=0&&t%2===0&&t>=this.end)return Ar[-t/2];if(t===(this.end?2:0))return"drift"}}}kind(e,t){if(!e&&!t)return"cove";let o=this.landing(e,t)??this.area(e,t).core?.kind;if(o)return o;if(!Al(this.seed,e,t)){if(Ni(this.seed,e,t))return"wood";if(!e&&t===-2&&this.seed===73091||ts(_t(e),_t(t))>=4&&De(this.seed,e,t)%11===0&&this.kept.has(mt(Math.round(e/3),Math.round(t/3))))return"harps"}}nearest(e,t){let o=1/0,s;for(let i of this.area(We(e),We(t)).basins){let r=(e-i.x)**2+(t-i.z)**2;r<o&&(o=r,s=i)}return s}nearby(e,t){let o=new Map,s=h=>(h.x-e)**2+(h.z-t)**2,i=h=>{let c=o.get(h.kind);(!c||s(h)<s(c))&&o.set(h.kind,h)};i({kind:"cove",x:0,z:0}),i({kind:"wood",x:2*le,z:0});let r=Math.round(e/(3*le)),n=Math.round(t/(3*le)),a=(h,c)=>{let f=this.sector(h,c);f?i(f):(h||c)&&!(h&1||c&1)&&i({kind:"wood",x:3*h*le,z:3*c*le})};for(let h=n-5;h<=n+5;h++)for(let c=r-5;c<=r+5;c++)a(c,h);for(let h=this.end;h<=2;h+=2){let c=this.landing(-2,h);c&&i({kind:c,x:-2*le,z:h*le})}this.first&&i({kind:"grotto",x:0,z:2*le});let l=this.kind(0,-2);l&&i({kind:l,x:0,z:-2*le});for(let h=6;o.size<Sl.length+1;h++){for(let c=r-h;c<=r+h;c++)a(c,n-h),a(c,n+h);for(let c=n-h+1;c<n+h;c++)a(r-h,c),a(r+h,c)}return Array.from(o.values()).sort((h,c)=>s(h)-s(c))}};function Pl(d,e,t){let o=d.landing(e,t)??d.area(e,t).core?.kind;return o==="harps"||o==="citrine"||o==="nocturne"?void 0:o}function U1(d,e,t){let{end:o}=d,s=1/0;if(d.first){let i=o?2*le*ts(o/2,Bn(1,Math.round(t/(2*le)))):0;s=Bn(ts(_t(e+2*le),_t(t-i)),ts(_t(e),_t(t-2*le)))}for(let i of d.area(We(e),We(t)).basins)s=Bn(s,ts(_t(e-i.x),_t(t-i.z)));return s}import{BufferAttribute as Oi,BufferGeometry as g0}from"../three/three.module.js";var{floor:Nr,max:Ln,min:Tl,abs:Gt,sin:gs,sqrt:G1}=Math,Bl=d=>d*d*(3-2*d),Ye=d=>Bl(Ln(0,Tl(1,d)));function Wr(d,e,t){let o=Nr(e),s=Nr(t),i=Bl(e-o),r=Bl(t-s),n=De(d,o,s)*(1-i)+De(d,o+1,s)*i,a=De(d,o,s+1)*(1-i)+De(d,o+1,s+1)*i;return(n*(1-r)+a*r)/2147483648-1}function E1(d,e,t){let o=28+5*e,s=45+5*t,i=8.45+2.5*t,r=1.7+2.2*e,n=10.2+5*e,a=26.8+6*t;return i*Ye((d-12)/(o-12))-(i-r)*Ye((d-o)/(s-o))+(n-r)*Ye((d-s)/(66-s))+(a-n)*Ye((d-64)/(24+6*e))-(a-9)*Ye((d-94)/32)}function x0(d,e,t,o,s,i,r){let n=De(d,0,0),a=(n&255)/255,l=(n>>>8&255)/255,h=(n>>>16)*96e-6,c=E1(t,a,l),f=e<0?-1:1,u=gs(.215*t+h+f*1.36),p=Gt(e)-(3.28+1.07*u+.93*s+.51*r),m=Ye(p/4.6),v=Ye((p-3.9)/3.2),b=Ye((p-4.8+1.7*i)/9.6),y=Ye((o-12)/14),x=Ye((t-65)/24),g=Ye((t-15)/13)*(1-Ye((t-67)/14)),k=.5+.5*gs(.16*t+f*2.1+h),w=(3.7+2.7*k+1.35*s)*m-g*(3.8-1.1*u)*v,S=(12.6+4.8*k+3.6*i+1.48*r)*b,U=c+y*((w+S)*(1-x)-(4.6*m+10.6*b)*x+(1.02*s+.56*r)*Ye((Gt(e)-.87)/4.2));if(e>0&&t>35&&t<75){let G=Gt(t-63.7+.472*e),C=Ye(e/9)*(1-Ye((G-2.1)/8.4)),T=E1(63.7,a,l)+.47*e+.67*i+.26*r;U+=(T-U)*C}return U}function w0(d,e,t,o){let s=e*e+t*t;if(s<=144)return 0;let i=G1(s),r=Wr(d,e*.019,t*.019),n=Wr(d+9,e*.045,t*.045),a=o?7.4+r*2.1+n*.74+.27*gs(.23*e+.14*t)*gs(.31*t):0;if(o===1)return a;let l=e+9.5*r+2.72*n,h=t+7*r-2.2*n,c=Wr(d+13,(l+.47*h)/33,(h-.47*l)/38),f=Wr(d+19,(l+.52*h)*.092,(h-.49*l)*.106),u=Gt(gs(.079*l+.035*h+.68*c+(d&255))+.48*c+.093*f),p=.5+.5*gs(.089*h-.042*l+1.13*c+(d>>>8&255)),m=.24*Ye((u-.035)/.38)+.76*Ye((u-.32)/.91),v=16.3+5.4*r+8.7*p+2.3*n,b=Ye((i-12)/23)*(2.5+3.8*p+v*m+1.44*n+.84*f),y=-t;if(y>4&&y<136&&Gt(e)<37){let x=Ye((y-4)/8)*(1-Ye((y-102)/34))*(1-Ye((Gt(e)-14)/23));b+=(x0(d,e,y,i,n,c,f)-b)*x}return b+=(a-b)*o,b>34?34+4*(b-34)/(b-30):Ln(0,b)}function Wt(d,e,t,o=os(d.seed,e,t)){let{seed:s,end:i}=d,r=U1(d,e,t);if(r<=12)return 3;let n=w0(s,e,t,o),a=r>=34?n:3+(n-3)*Ye((r-12)/22);if(r<80&&a>3){let c=Ye((Ln(Gt(e),t,-126-t)-15)/9);for(let f of d.area(We(e),We(t)).basins){if(!f.length)continue;let u=f.wide?e-f.x:t-f.z,p=f.wide?t-f.z:e-f.x;if(Gt(u)>=f.length||Gt(p)>35)continue;let m=Gt(p-f.bend*gs(u*.081)),v=(1-Ye((m-5)/23))*(1-Ye((Gt(u)-44)/(f.length-44)));a-=Ln(0,a-3.72)*.94*v*c}}if(d.openHome&&t>-8&&t<53&&Gt(e)<53){if(Gt(e)>7&&t<18){let c=Gt(e),f=e>0,u=f?7.1*Ye((c-11)/24):3*Ye((c-11)/18),p=(1-Ye((Gt(t-Er(c))-3.2)/6.5))*Ye((c-7)/4);a+=(u-a)*p*(1-Ye((c-(f?32:41))/11))}if(t>9&&Gt(e)<10){let c=(1-Ye((Gt(e)-2.7)/7))*Ye((t-9)/3)*(1-Ye((t-41)/11));a+=(3*Ye((t-12)/18)-a)*c}}if(!i||Gt(e+2*le)>26||t>2*le+23||t<i*le-23)return a;let l=Ln(Gt(e+2*le-2.6*gs(t*Math.PI/le)),t-2*le,i*le-t),h=3+Ye((r-12)/19)*(1.41+.52*gs(.29*t+.28*e));return a+(h-a)*(1-Ye((l-4)/19))}var io=112,Co=le/io,Mt=io+1,Ns=io+3,ji=new Float32Array(Ns*Ns),fi=new Uint16Array(io*io*6),Rn=new Float32Array(Mt*Mt*2);for(let d=0;d<Mt;d++)for(let e=0;e<Mt;e++){let t=2*(d*Mt+e);Rn[t]=(e-io/2)*Co,Rn[t+1]=(d-io/2)*Co}var k0=new Oi(fi,1),z0=new Oi(Rn,2),_i=0;for(let d=0;d<io;d++)for(let e=0;e<io;e++){let t=d*Mt+e;fi[_i++]=t,fi[_i++]=t+Mt,fi[_i++]=t+1,fi[_i++]=t+1,fi[_i++]=t+Mt,fi[_i++]=t+Mt+1}function js(d,e){return Math.round((e+le/2)/Co)*Mt+Math.round((d+le/2)/Co)}function Fl(d,e,t){let o=(e+le/2)/Co,s=(t+le/2)/Co,i=Tl(io-1,Nr(o)),r=Tl(io-1,Nr(s)),n=o-i,a=s-r,l=3*(r*Mt+i)+1;return n+a<=1?d[l]*(1-n-a)+d[l+3]*n+d[l+3*Mt]*a:d[l+3+3*Mt]*(n+a-1)+d[l+3]*(1-a)+d[l+3*Mt]*(1-n)}var xt=Ot+2.8,_s=xt-Ot-.3,Os=xt+Co;function jr(d,e,t){let o=(e-d.x)**2+(t-d.z)**2;return o<xt*xt?Ye((xt-G1(o))/_s):0}function W1(d,e,t,o,s){let i=d.getAttribute("position");for(let r=0;r<i.count;r++){let n=t+i.getX(r),a=o+i.getZ(r);for(let l of s){let h=jr(l,n,a);if(!h)continue;let c=i.getY(r),f=Wt(e,n,a),u=c-f;u<5.5&&i.setY(r,c+h*(l.y-f)*(1-Ye((u-1)/4.5)));break}}d.boundingBox=d.boundingSphere=null}function Il(d,e,t,o){let s=d.getAttribute("uv1");if(!o.length&&!s)return;let i=d.getAttribute("position");if(s?s.array.fill(0):(s=new Oi(new Float32Array(i.count*2),2),d.setAttribute("uv1",s)),o.length)for(let r=0;r<i.count;r++){let n=i.getX(r),a=i.getZ(r);for(let l of o){let h=l.x-e-n,c=l.z-t-a;if(!(h*h+c*c>=xt*xt)){s.setXY(r,h+8,c+8);break}}}s.needsUpdate=!0}function N1(d,e,t,o){let{seed:s}=d,i=e*io-io/2,r=t*io-io/2,n=new Uint8Array(Mt*Mt*2);for(let h=0;h<Ns;h++)for(let c=0;c<Ns;c++){let f=(i+c-1)*Co,u=(r+h-1)*Co,p=os(s,f,u),m=Wt(d,f,u,p);if(o.length)for(let v of o){let b=jr(v,f,u);if(b){m+=(v.y-m)*b;break}}ji[h*Ns+c]=m,c>0&&c<=Mt&&h>0&&h<=Mt&&(n[2*((h-1)*Mt+c-1)]=Math.round(p*255))}let a=new Float32Array(Mt*Mt*3),l=new Float32Array(a.length);for(let h=0;h<Mt;h++)for(let c=0;c<Mt;c++){let f=h*Mt+c,u=(h+1)*Ns+c+1;a[3*f]=Rn[2*f],a[3*f+1]=ji[u],a[3*f+2]=Rn[2*f+1];let p=ji[u-1]-ji[u+1],m=ji[u-Ns]-ji[u+Ns],v=1/Math.sqrt(p*p+m*m+4*Co*Co);l[3*f]=p*v,l[3*f+1]=2*Co*v,l[3*f+2]=m*v}return{pos:a,normal:l,woods:n}}function j1({pos:d,normal:e,woods:t}){let o=new g0;return o.setIndex(k0),o.setAttribute("position",new Oi(d,3)),o.setAttribute("normal",new Oi(e,3)),o.setAttribute("uv",z0),o.setAttribute("canopy",new Oi(t,2,!0)),o}var Ll=`vec3 ridgeDye(vec3 p) {
vec2 slope=(textureLod(uHighlands,chart(p.xz),0.).ba*255.-128.)/127.;
vec3 n=vec3(slope.x,sqrt(max(0.,1.-dot(slope,slope))),slope.y);
vec3 v=normalize(cameraPosition-p);
vec2 q=p.xz/33.+uClimate;
vec4 swells=lattice(q*3.);
vec2 run=lattice(7.*q+swells.ba).rg;
vec4 fold=lattice(17.*q+run+swells.rg+.092*p.y);
float tide=p.y*.063+.47*swells.g+.16*run.x+.083*sin(p.y+3.*run.y+.043*uTime)+.048*fold.z;
vec2 region=province(p.xz);
vec3 coat=sampleLocal(region,.46*swells.b+.32*run.y,tide,4.);
n=normalize(n+.12*vec3(fold.x,.58*run.x,fold.y));
float light=ridgeShade(p);
float sun=sat(.19+.91*dot(n,KEY))*light;
float edge=sq(1.-sat(dot(n,v)));
vec3 rim=mix(vec3(.34,.24,.61),vec3(1.22,.5,.21),sq(sat(dot(-v,SUN))));
vec3 ambient=mix(vec3(.162,.112,.26),vec3(.372,.319,.527),.52*n.y+.46*light);
vec3 color=coat*(ambient+vec3(1.24,.89,.67)*sun);
float stratum=smoothstep(.78,.98,cos(15.*tide+.85*fold.y));
float sheen=sq(sq(sat(dot(reflect(-v,n),SUN))));
color+=rim*(.013+edge*(.062+.43*sun)+light*(.14+.35*stratum)*sq(sheen));
color+=coat*(stratum-.36)*(.12+.23*sun)*(.58+fold.r);
return atmosphere(color,p,v);
}
`;var _o=2,xs=7*le/_o,He=2*xs+1,_r=2.5*le/_o,Y1=5,Cn=`
uniform sampler2D uHighlands;
const int sideLength = ${He};
const float spacing = ${_o}.;
vec2 chart(vec2 xz) { return xz/spacing/float(sideLength)+.5; }
float altitude(vec4 data) { return dot(data.rg,vec2(256.,1.))*(255./1024.); }
`;function H1(d){return Cn+`#define main sculpture
`+d+`
#undef main
void main() {
    float d=distance(modelMatrix[3].xz,uWalker.xz);
    if (d>=${Ro.end}.) {
        gl_Position=vec4(0.,0.,2.,1.);
        return;
    }
    sculpture();
    if (d>${Ro.start}.) {
        float bed=altitude(textureLod(uHighlands,chart(vPos.xz),0.));
        float fall=smoothstep(${Ro.start}.,${Ro.end}.,d);
        vPos.y=mix(vPos.y,min(vPos.y,bed-4.),fall)-${Ro.depth}.*fall*fall*fall*fall;
        gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
    }
}`}function K1(d){return Cn+`#define main liquidBed
`+d+`
#undef main
void main() {
    vec2 source=uv+modelMatrix[3].xz;
    float d=distance(source,uWalker.xz);
    if (d<61.) liquidBed();
    if (d>43.) {
        vec2 node=floor(source/spacing+.5);
        vec2 xz=spacing*node;
        vec4 sampleHeight=texelFetch(uHighlands,ivec2(node)+sideLength/2,0);
        vec3 hill=vec3(xz.x,altitude(sampleHeight),xz.y);
        if (d>=61.) vPos=hill;
        else vPos=mix(vPos,hill,smoothstep(43.,61.,d));
        gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
    }
}`}function Z1(d){return Cn+Ll+`
#define main liquidBed
`+d+`
#undef main
void main() {
    float d=distance(vPos.xz,uWalker.xz);
    if (d<57.) liquidBed();
    if (d>41.) {
        vec3 hill=ridgeDye(vPos);
        if (d<57.) hill=mix(gl_FragColor.rgb,hill,smoothstep(41.,57.,d));
        gl_FragColor=vec4(hill,1.);
    }
}`}var L0=Cn+`
varying vec3 vHill;
void main() {
    ivec2 texel=ivec2(gl_VertexID%sideLength,gl_VertexID/sideLength);
    vec2 xz=vec2(texel-sideLength/2)*spacing;
    vHill=vec3(xz.x,altitude(texelFetch(uHighlands,texel,0)),xz.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(vHill,1.);
}`,R0=Cn+Ll+`
varying vec3 vHill;
void main() {
    float d=distance(vHill.xz,uWalker.xz);
    float a=1.-smoothstep(159.,202.,d);
    if (uMirror>.5) a*=smoothstep(36.,68.,d)*smoothstep(uLevel,uLevel+1.,vHill.y);
    if (a<=0.) discard;
    gl_FragColor=vec4(ridgeDye(vHill),a);
}`,Or=class{constructor(e,t,o){this.land=e;this.atlas.minFilter=this.atlas.magFilter=O1,t.uHighlands={value:this.atlas};let s=t.SUN.value;this.west=s.x/s.z,this.units=-Y1*s.z/(_o*s.y),this.visibility.minFilter=this.visibility.magFilter=O1,t.uLandscape={value:this.visibility},t.uMapScale={value:[1/(_o*He),255/this.units]};let i=new Uint16Array(6*(He-1)*(He-1)),r=0,n=i.length;for(let h=-xs;h<xs;h++)for(let c=-xs;c<xs;c++){let f=c>=-_r&&c<_r&&h>=-_r&&h<_r;f&&(n-=6);let u=f?n:r;f||(r+=6);let p=(h+xs)*He+c+xs;i[u]=p,i[u+1]=p+He,i[u+2]=p+1,i[u+3]=p+1,i[u+4]=p+He,i[u+5]=p+He+1}this.outside=r;let a=new A0;a.setIndex(new S0(i,1));let l=new F0({uniforms:t,vertexShader:L0,fragmentShader:o+R0,blending:P0,blendSrc:I0,blendDst:X1,blendSrcAlpha:B0,blendDstAlpha:X1});this.mesh=new T0(a,l),this.mesh.frustumCulled=!1,this.mesh.renderOrder=4}land;mesh;heights=new Float32Array(He*He);data=new Uint8Array(He*He*4);atlas=new _1(this.data,He,He);skyline=new Uint8Array(He*He*4);visibility=new _1(this.skyline,He,He);west;units;outside;x=1/0;z=1/0;reflect(e){if(this.mesh.geometry.setDrawRange(0,1/0),e.x===this.x&&e.z===this.z)return;let t=(e.x-this.x)/_o,o=(e.z-this.z)/_o;this.x=e.x,this.z=e.z;let s=Math.max(0,-t),i=Math.min(He,He-t),r=Math.max(0,-o),n=Math.min(He,He-o),a=this.heights,l=this.data;if(s<i&&r<n){let u=t+He*o,p=Math.max(0,-u),m=Math.max(0,u);a.copyWithin(p,m),l.copyWithin(4*p,4*m),this.skyline.copyWithin(4*p,4*m)}for(let u=0;u<He;u++){let p=this.z+(u-xs)*_o;for(let m=0;m<He;m++){let v=u*He+m;if(u>=r&&u<n&&m>=s&&m<i)continue;let b=this.x+(m-xs)*_o;a[v]=Wt(this.land,b,p);let y=0,x=0;for(let g of this.land.area(We(b),We(p)).basins){let k=Gr(g,b,p);y+=k,x+=k*V1[g.kind]}this.skyline[4*v+2]=Math.round(255*x/(8*Math.max(1,y))),this.skyline[4*v+3]=Math.round(255*Math.min(1,y))}}for(let u=0;u<He;u++)for(let p=0;p<He;p++){if(u>r&&u<n-1&&p>s&&p<i-1)continue;let m=u*He+p,v=Math.round(a[m]*1024),b=a[p?m-1:m]-a[p<He-1?m+1:m],y=a[u?m-He:m]-a[u<He-1?m+He:m],x=127/Math.sqrt(b*b+y*y+4*_o*_o);l[4*m]=v>>>8,l[4*m+1]=v&255,l[4*m+2]=Math.round(128+b*x),l[4*m+3]=Math.round(128+y*x)}let{skyline:h,west:c,units:f}=this;for(let u=0;u<He;u++)h[4*u]=0,h[4*u+1]=Math.round(f*a[u]);for(let u=1;u<He;u++){let p=(u-1)*He*4,m=Math.max(h[p],h[p+1]);for(let v=0;v<He;v++){let b=p+4*v,y=b+He*4,x=Math.max(h[b],h[b+1]);h[y]=Math.max(0,Math.round(x+(m-x)*c-Y1)),h[y+1]=Math.round(f*a[y/4]),m=x}}this.visibility.needsUpdate=!0,this.atlas.needsUpdate=!0}foreground(e){this.mesh.geometry.setDrawRange(0,this.outside);for(let{x:t,z:o,surfaces:s}of e.cells.values())s[0].mesh.visible=Math.max(Math.abs(t-this.x),Math.abs(o-this.z))<=2*le}};import{AdditiveBlending as q0,BufferGeometry as sh,Color as D0,DynamicDrawUsage as Yi,Float32BufferAttribute as Jr,InstancedBufferAttribute as V0,InstancedMesh as U0,Matrix4 as E0,Mesh as G0,Points as W0,Quaternion as N0,ShaderMaterial as Gl,SphereGeometry as j0,Vector3 as Ks}from"../three/three.module.js";var Xr=d=>1.65+2.26*d,Yr=d=>.45-.208*d;function Hr(d){return{x:0,y:0,z:0,vx:0,vz:0,pressure:0,impact:0,radius:d}}var{sin:qe,cos:ft,PI:ui,max:qn,pow:Xi,abs:Cl}=Math,qo=[5.21,5.21,-2.66],C0=[6.2,-1.35],Dn=[[1.48,.01,1.8],[4.49,.02,2.72],[7.6,.02,.94],[7.43,.01,-4.3]],Ys=-3.12,Kr=[],Xs=class extends gt{vertexCount=0;backs=[];seams=[];patch(e,t,o,s,i=!1){super.patch(e,t,o,s,i),this.vertexCount+=(e+1)*(t+1)}lamina(e,t,o,s,i){if(!s)return this.patch(e,t,o,i);let r=this.vertexCount,n=[];this.patch(e,t,o,(a,l)=>{let h=i(a,l);return n.push(h),h}),this.backs.push(()=>this.patch(e,t,o,(a,l)=>{let h=t+1,c=Math.round(a*e)*h+Math.round(l*t),f=n[c];if(a===0||a===1||l===0||l===1)return this.seams.push(r+c,this.vertexCount+c),f;let u=n[c-h],p=n[c+h],m=n[c-1],v=n[c+1],b=p[0]-u[0],y=p[1]-u[1],x=p[2]-u[2],g=v[0]-m[0],k=v[1]-m[1],w=v[2]-m[2],S=y*w-x*k,U=x*g-b*w,G=b*k-y*g,C=2*l-1,T=16*a*(1-a)*l*(1-l),N=.65+.35/(1+52*C*C),Z=s*N*Math.sqrt(T)/qn(1e-9,Math.hypot(S,U,G));return[f[0]-Z*S,f[1]-Z*U,f[2]-Z*G]}))}geometry(){for(let o of this.backs)o();this.backs.length=0;let e=super.geometry(),t=e.getAttribute("normal");for(let o=0;o<this.seams.length;o+=2){let s=this.seams[o];t.setXYZ(this.seams[o+1],t.getX(s),t.getY(s),t.getZ(s))}return this.seams.length=0,e}};function Rl(d){return[d,4.26+.38*ft(d*1.43+.54)+.12*qe(3.25*d)+.037*d,Ys+.27*qe(1.21*d)+.14*d]}function J1(d,e,t,o,s){let[i,r,n]=e,a=t===1,l=a?9:6,h=ft(o),c=qe(o),f=(u,p,m)=>[i+t*(h*u+c*m),r+t*p,n+t*(h*m-c*u)];for(let u=0;u<l+(a?6:3);u++){let p=u>=l,m=F*((p?(u-l+.62)/(a?6:3):u/l)+.026)+.093*qe(u*4.67),v=u*3.92+s,b=(p?2.18:4.53)*(1+.18*qe(v))*(qe(m)<-.44?.64:1),y=(p?1.12:1.98)*(1.03+.14*ft(u*2.5)),x=Math.min(3,Math.floor(2.05+1.9*ft(m)));d.lamina(a?46:15,a?38:10,[1,v,t,x],y*.057*t,(g,k)=>{let w=2*k-1,S=qn(0,qe(ui*(.022+.978*g))),U=.68*qe(w*8.2+g*3.5+v)+.28*qe(w*14.3-g*4.5-v)+.13*ft(w*28+g*4+v),G=qe(m+1.9)*.38*g+.16*qe(ui*g)+.15*qe(v)*w*g,C=m+G,T=qe(C),N=ft(C),Z=y*(w+.037*U)*Xi(S,p?.68:.57)*(.41+1.05*g),H=b*Xi(g,.92)+.12+.16*U*g*S,D=y*Xi(S,.72)*(.34*w*w+.091*U+.48*w*qe(g*3.47+v)),oe=(p?.21:-.1)+g*(p?2.25:.88)+.55*qe(ui*g)-.36*qe(F*g)+.63*g*qe(v+.3)+D+.23*H*qe(m),ae=.46*g*g-.135*Cl(Z)*qe(v),ve=H*N-Z*T,ce=a?qn(0,-ve-1.1)*1.02:0;return f(ve,H*T+Z*N-ae+ce,oe)})}d.bead(f(0,0,.45),.58*t,.53*t,[3,s,1,0]);for(let u=0;u<(a?41:7);u++){let p=u*2.39996,m=.35+.82*(.5+.5*qe(u*13.82)),v=f(m*ft(p),m*qe(p),1.28+.44*qe(5.1*u)),b=t*(.03+.024*(1+qe(u*4.35)));d.strand([f(.18*ft(p),.18*qe(p),.29),f(.56*m*ft(p),.75*m*qe(p),1.1),v],[.034*t,.017*t,.012*t],[3,u,1,0],a?12:6,5),d.bead(v,b,b*1.43,[3,u,1.1,0],.16)}if(a)for(let u=0;u<9;u++){let p=-.53-.185*u,m=-1.33-.82*qe(u*.68)-.26*ft(u*2.1),v=.96+.35*qe(u*3.6),b=.052+.06*(1+ft(u*2.83)),y=f(p,m,v);Kr[u]=y,d.strand([f(.1,0,.36),f(p*.72,-.28,v),f(p,-.71,v+.12),y],[.052,.032,.019,.016,.032],[3,u,.96,0]),d.bead(y,b,1.6*b,[3,u,1.24,0],.53)}}function $1(){let d=new Xs,[e,t]=C0,o=[e,-.26,t],s=[6.3,2.82,-2.85];d.strand([o,[6.53,.88,-1.86],s,[5.64,3.78,-3.28],qo],[1.03,.53,.59,.45,.29],[2,.25,1,0],58,38);for(let r=0;r<17;r++){let n=r*F/17,a=ft(n),l=qe(n),h=[e+1.71*a,.04,t+1.62*l],c=.066+.05*ft(r*2.2);d.strand([h,[e+.77*a,.46,t+.7*l],[6.53+.55*a,1.43,-2.08+.56*l],[6.3+.46*a,2.82,-2.85+.46*l],[5.61+.37*a,3.72,-3.2+.38*l],qo],[.006,c*1.21,c,.62*c,.75*c,.02],[r%4===1?3:2,r*.17,.79,0],40,7)}for(let r=0;r<Dn.length;r++){let n=Dn[r];for(let a=-3;a<=3;a++){let l=a+3+r*9,h=n[0]+a*.25-.27*qe(a*4.5),c=n[2]-.28*a+.37*ft(a*4.7),f=a*.11,u=[e+.54*qe(l),1.2+.36*ft(a*2.93),t-.52+.51*ft(l)],p=.2+.095*(1+ft(l*3.39)),m=[h,-.025,c],v=[e+.42*(h-e)+f,.074+.042*ft(l),t+.46*(c-t)],b=.035+.056*(1-Cl(a)/3);d.strand([u,[e+(h-e)*.18+f,p,t+(c-t)*.22],v,[h*.77+v[0]*.23,.047,c*.78+v[2]*.22+f],m],[b*.41,b,b*.81,b*.44,.002],[a%3===0?3:2,l,1,r],30,8),d.strand([v,[v[0]-.32,.06,v[2]+.55],[h+.38*qe(l),-.047,c+.62*ft(l+.2)]],[b*.6,b*.29,.002],[3,l,.81,r],14,5)}}J1(d,qo,1,-.43,.632),d.patch(72,96,[1,11.28,1.01,0],(r,n)=>{let[a,l,h]=Rl(.14+4.9*(n-.5)),c=qe(r*ui),f=qe(8*n+1.4*r)+.14*qe(23*n+2.6*r),u=c*(1.31+f*.49);return[qo[0]*(1-r)+a*r-.24*c,qo[1]*(1-r)+l*r+u,qo[2]*(1-r)+h*r+c*(1.31+1.69*(.5-n)+.23*f)]});let i=(r,n,a)=>[qo[0]+.909*r*ft(n)-.417*a,qo[1]+r*qe(n)+.16*a,qo[2]+.417*r*ft(n)+.909*a];d.patch(22,36,[3,.632,1.18,0],(r,n)=>{let a=F*n+.81*r,l=(.078+.156*(1-r)**5+.154*qe(ui*r**6))*(1+.18*ft(6*a-r*4))*(1-r**19);return i(l,a,.69+1.33*r-.19*r**12)},!0);for(let r=0;r<30;r++){let n=r*F/30,a=.026+.011*qe(r*3.8);d.bead(i(.206+.036*ft(6*n-3.6),n,1.835+.023*qe(r*4)),a,1.3*a,[3,r,1.1,0])}return d.geometry()}function Q1(){let d=new Xs;for(let[e,t,o,s]of[[6.55,3.88,.17,-1.12],[6.13,4.2,.082,-.73],[-5.24,1.62,.12,.41],[-5.85,-2.25,.25,1.4],[6.52,-6.6,.42,2.4],[-3.06,10.1,.16,2.3]]){let i=[e,4.94*o,t];d.strand([[e+.28,-.1,t+.13],[e-.16,o*2.31,t-.1],i],[.19,.052,.12],[2,e,o,0],12,8),J1(d,i,o,s,1.635+t)}return d.geometry()}function ql(){let d=new gt,e=65;d.patch(124,22,[6,.27,1,0],(t,o)=>{let[s,i,r]=Rl(.14+5.08*(t-.5)),n=o*F,l=(.136+.045*ft(12.6*s)+.036*qe(7.2*s))*Xi(qn(0,qe(ui*t)),.29);return[s,i+l*ft(n)*1.14,r+l*qe(n)]},!0);for(let t=0;t<e;t++){let o=(t/(e-1)-.5)*4.6+.14,s=t*2.39996,i=Cl(o)*.43,r=(.016+.032*(.5+.5*qe(t*2.6))+.065*i*i)*(t%5===1?1.45:.89),[,n,a]=Rl(o);d.patch(50,7,[4,t,o,r],(l,h)=>{let c=F*h+.56*qe(l*6+s),f=qn(0,(l-.67)/.33),u=Xi(1-l,8),p=r*(1+.29*qe(4*l+s)+1.37*f)*(1-.72*f*f)*(1-u*.95)+.064*qe(u*ui),m=(.05*qe(o*3.1+l*5.8)+.034*qe(t+l*8.2))*(1-u),v=n*Xi(1-l,1.87)+.029*u-.197*f*f+f*p*qe(c),b=a+(1-u)*.123*ft(s)+(1.29+1.33*(.5+.5*ft(o*3.63)))*f*f+(1-f)*p*qe(c);return[o+m+ft(c)*p+f*f*(.31*qe(o*3.12)+.29*o),v,b]},!0)}return d.geometry()}var _0=new Ks(0,1,0),eh=[2486015,15350271,16738161,16757035,8750538,14395529,1052954,16776694].map(d=>new D0(d)),Qr=8,ea=17,Wl=3,Hs=16,Dl=8,th=Qr*(ea+Wl)+Hs+Dl+2,ih=.65,O0=new Ks,oh=new Ks;function En(d,e,t){let{origin:o,shore:s}=d.world,i=oh.subVectors(t,e).length();if(!(i<1e-7)&&(s.cast(O0.subVectors(e,o),oh.divideScalar(i),i+1e-5,"solid"),!!s.target))return t.addVectors(o,s.point),s.target.kind}var Vn=class{last=new Ks;joined=1/0;launched=!1;reset(){this.launched=!1,this.joined=1/0}advance(e,t,o,s,i,r,n){if(this.joined===1/0){let a=this.launched&&En(e,this.last,t);if(this.last.copy(t),this.launched=!0,!a)return 1;if(this.joined=o,a==="bed"&&n>=.045&&r<-.38&&e.world.shore.normal.y>0){let l=Math.min(.34,n*(1.1-.52*r));e.paint.stamp("spray",t.x,t.y,t.z,s,i,.14+1.4*n,l)}}return t.copy(this.last),Math.max(0,1-(o-this.joined)/.095)}},$r=[[-1,-.35],[-.75,.24],[-.47,.51],[-.33,.82],[-.23,.96],[-.08,1],[.09,.96],[.24,.78],[.44,.43],[.78,.18],[1,-.35]],no=4,Lt=$r.length,nh=8,Zr=(2*Hs*2+Qr*Wl*nh)*no*Lt,Vl=class{born=-1/0;end=-1/0;x=0;y=0;z=0;sx=0;sz=0;windX=0;windZ=0;heading=0;phase=0;radius=0;height=0;duration=0;wings=0;lift=!1;count=0;drops=Array.from({length:ea},()=>({x:0,z:0,vx:0,vz:0,delay:0,arc:0,radius:0,thread:!1,shade:0,duration:0,flight:new Vn}))};function rh(d,e){return .53+e*(d?.35:.94)}var ah=`
  vec3 raisedPaint(vec3 pos, vec2 q, out float s) {
    vec2 region = province(pos.xz);
    vec2 curl = n4(q+vec2(uTime*.48,0.)).xy;
    s = .61*q.y+.16*curl.x+.078*sin(2.*q.x+curl.y*4.)+.036*sin(5.*q.y+q.x);
    vec3 ink = mix(paint(0.,s),paint(7.,s+.18),.42+.36*sin(q.x+q.y));
    ink = mix(ink,localPaint(region,3.,s),region.y);
    ink = mix(ink,paint(6.,s+.07),.23+.14*curl.y);
    return ink+vec3(.43,.32,.24)*thread(1.95*s+.17*curl.y,.019);
  }`,Ul=class{flight=new Vn;born=-1/0;x=0;y=0;z=0;fx=0;fz=0;grade=0;cross=0;force=0;radius=0;distance=0;speed=0;flick=0;linked=!1},El=class{mesh;position=new Jr(new Float32Array(Zr*3),3).setUsage(Yi);normal=new Jr(new Float32Array(Zr*3),3).setUsage(Yi);dye=new Jr(new Float32Array(Zr*2),2).setUsage(Yi);cursor=0;constructor(e,t){let o=new sh,s=[];for(let i=0;i<Zr;i+=no*Lt)for(let r=1;r<no;r++)for(let n=1;n<Lt;n++){let a=i+r*Lt+n;s.push(a-Lt-1,a-Lt,a-1,a-1,a-Lt,a)}o.setIndex(s),o.setAttribute("position",this.position),o.setAttribute("normal",this.normal),o.setAttribute("uv",this.dye),this.mesh=new G0(o,new Gl({uniforms:e,vertexShader:`varying vec3 vPos, vNormal;
        varying vec2 vDye;
        void main() {
          vPos = position;
          vNormal = normal;
          vDye = uv;
          gl_Position = projectionMatrix*viewMatrix*vec4(position,1.);
        }`,fragmentShader:t+ah+`
        varying vec3 vPos, vNormal;
        varying vec2 vDye;
        void main() {
          vec3 v = normalize(cameraPosition-vPos);
          float s;
          vec3 ink = raisedPaint(vPos,vDye*vec2(.48,1.4),s);
          vec3 n = relief(vPos,normalize(vNormal),.003*sin(19.*s));
          vec3 c = varnish(ink,n,v,vPos,1.27,s)+.29*ink;
          gl_FragColor = vec4(c,1.);
        }`})),this.mesh.frustumCulled=!1,this.mesh.visible=!1}span(e,t,o,s,i){for(let r=-1;r<=1;r+=2)for(let n=0;n<no;n++){let a=n/(no-1),l=1-a,h=s-e.born*l-t.born*a,c=h/ih,f=o<0?-.67*l:o>0?(.18+Math.min(.39,h*t.speed))*a:0,u=o<0?a:o>0?l:1,p=e.fx*l+t.fx*a,m=e.fz*l+t.fz*a,v=e.grade*l+t.grade*a,b=e.cross*l+t.cross*a,y=(e.x-i.x)*l+(t.x-i.x)*a+p*f,x=(e.z-i.z)*l+(t.z-i.z)*a+m*f,g=e.y*l+t.y*a-i.y+v*f,k=e.distance*l+t.distance*a+f,w=.56*Math.sin(k*2.19-4*c+r*1.4)+.44*Math.cos(k*3.7+2*c-r*.9),S=Math.max(0,w)**3,U=(1-c*c)*u*(e.force*l+t.force*a),G=U*(.24+.11*Math.sin(c*4.4)+.082*w+.19*S),C=.16+.21*U+.052*w,T=.63*(e.radius*l+t.radius*a)+.69*c+.085*w+.07*u;for(let N=0;N<Lt;N++){let Z=$r[r>0?N:Lt-1-N],H=Z[1],D=r*(T+C*Z[0]+U*H*H*(.1*w+.15*S)),oe=g+b*D+G*H-.057-.12*(1-u);this.position.setXYZ(this.cursor,y-m*D,oe,x+p*D),this.dye.setXY(this.cursor++,k+.43*c,r*(1.2+.58*Z[0]+.09*w))}for(let N=this.cursor-Lt;N<this.cursor;N++){let Z=Math.max(N-1,this.cursor-Lt),H=Math.min(N+1,this.cursor-1),D=this.position.getX(H)-this.position.getX(Z),oe=this.position.getY(H)-this.position.getY(Z),ae=this.position.getZ(H)-this.position.getZ(Z);this.normal.setXYZ(N,oe*m-ae*v,ae*p-D*m,D*v-oe*p)}}}fan(e,t,o,s){let i=o/e.duration,r=e.phase+t*2.7,n=(t===0?2.03:t===1?1.64:1.32)+.24*Math.sin(r),a=e.wings===1?4:nh,l=this.cursor,h=e.x-s.x+e.windX*o,c=e.z-s.z+e.windZ*o,f=e.y-s.y+(e.sx*e.windX+e.sz*e.windZ)*o,u=i*(2-i),p=e.radius*rh(e.lift,u),m=e.height*(t===0?1:t===1?.78:.48),v=e.heading+t*2.49+.14*Math.sin(r+2*i);for(let y=0;y<a*no;y++){let x=(y-Math.floor(y/no))/(a*(no-1)),g=v+(.5-x)*n,k=Math.cos(g),w=Math.sin(g),S=.69*Math.sin(r+9*x-4*i)+.31*Math.sin(r*3+15*x+5*i),U=4*x*(1-x),G=Math.min(1,i*(1.14+.16*S+.07*t)),C=(1-G)**2*(.32+6*G)*U,T=m*C*(.93+.22*S),N=p*(1+.102*S),Z=e.radius*(.21+.285*C),H=T*(.196+.275*u+.135*S),D=k*e.sx+w*e.sz,oe=1/Math.sqrt(1+D*D);for(let ae=0;ae<Lt;ae++){let ve=$r[ae][0],ce=$r[ae][1],se=(N+Z*ve+H*ce*ce)*oe,I=f+se*D+T*ce-.047-.11*(1-U)-.12*G**4;this.position.setXYZ(this.cursor,h+k*se,I,c+w*se),this.dye.setXY(this.cursor++,r+3.8*x+.41*i,.47*ve+.17*ce+.19*S+.21*i)}}let b=this.position;for(let y=0;y<a*no;y++){let x=y===0?0:y%no===0?2*Lt:Lt,g=y===a*no-1?0:y%no===no-1?2*Lt:Lt;for(let k=0;k<Lt;k++){let w=l+y*Lt+k,S=k===0?w:w-1,U=k===Lt-1?w:w+1,G=b.getX(U)-b.getX(S),C=b.getY(U)-b.getY(S),T=b.getZ(U)-b.getZ(S),N=b.getX(w+g)-b.getX(w-x),Z=b.getY(w+g)-b.getY(w-x),H=b.getZ(w+g)-b.getZ(w-x);this.normal.setXYZ(w,C*H-T*Z,T*N-G*H,G*Z-C*N)}}}finish(){this.mesh.visible=this.cursor>0,this.cursor&&(this.mesh.geometry.setDrawRange(0,this.cursor/(no*Lt)*(no-1)*(Lt-1)*6),this.position.addUpdateRange(0,3*this.cursor),this.normal.addUpdateRange(0,3*this.cursor),this.dye.addUpdateRange(0,2*this.cursor),this.position.needsUpdate=this.normal.needsUpdate=this.dye.needsUpdate=!0,this.cursor=0)}},ta=class{mesh;cursor=0;time=0;next=0;release=1.9;previous=new Ks;seamX=0;releasedAt=1/0;center=new Ks;extent=new Ks;spin=new N0;matrix=new E0;dir=new Ks;curve=new V0(new Float32Array(th*4),4).setUsage(Yi);splashes=Array.from({length:Qr},()=>new Vl);pigment=Array.from({length:Dl},()=>({born:-1/0,x:0,y:0,z:0,vx:0,vy:0,vz:0,radius:0,shade:0,flight:new Vn}));fleck=0;untilShed=.8;drive;neck;ankleX=0;ankleZ=0;crest=0;wake=Array.from({length:Hs},()=>new Ul);banks;nextFlick=0;origin;constructor(e,t,o){this.origin=o,this.drive=e.uDrive.value;let s=new j0(1,10,12);s.setAttribute("curve",this.curve),this.mesh=new U0(s,new Gl({uniforms:e,vertexShader:`varying vec3 vPos, vNormal;
        varying vec4 vColor;
        uniform vec3 uLeftFoot, uRightFoot;
        attribute vec4 curve;
        varying vec2 vDye;
        void main() {
          // W: pear bias below one, either sole at +/-1, splash ligament
          // at 2..3, or the walker's own pigment at 4 + pear bias.
          vColor = vec4(instanceColor,step(4.,curve.w));
          vDye = position.xy*vec2(.77,.52)+position.z*vec2(.4,-.24)+vColor.rg;
          if (abs(curve.w)==1.) {
            // Evaluate both halves of the pulled neck on one curve. The
            // current sole uniforms are written *after* the particle update.
            vec3 base = instanceMatrix[3].xyz;
            vec3 d = (curve.w<0. ? uLeftFoot : uRightFoot)-base+vec3(0.,.036,0.);
            float u = mix(curve.x,curve.y,.5+.5*position.y);
            vec3 bend = vec3(-.22*d.x+.045*curve.w,-.1*abs(d.y),-.22*d.z);
            vec3 tangent = d+4.*(1.-2.*u)*bend;
            float speed = length(tangent);
            vec3 axis = speed>.0001 ? tangent/speed : vec3(0.,1.,0.);
            // A continuous frame around the up vector: no seam when a
            // sprint bends the upper rings almost parallel to the ground.
            float signY = axis.y<0. ? -1. : 1.;
            vec3 x = vec3(1.,0.,0.)-axis.x*(axis+vec3(0.,signY,0.))/(1.+abs(axis.y));
            vec3 z = cross(x,axis);
            float waist = 2.*u-1.;
            float r = instanceMatrix[0].x*(.52+1.41*waist*waist+.31*curve.z);
            float dr = instanceMatrix[0].x*5.64*waist;
            vPos = base+u*d+4.*u*(1.-u)*bend+r*(x*position.x+z*position.z);
            float stretch = max(.00001,.5*(curve.y-curve.x)*speed);
            float axial = normal.y-dr*dot(normal.xz,position.xz)/max(speed,.0001);
            vNormal = normalize((x*normal.x+z*normal.z)*stretch+axis*r*axial);
            vDye.y = u*1.43+vColor.g;
          } else {
            float y = position.y;
            float slope = curve.w-4.*vColor.a;
            float radius = 1.+slope*y;
            if (slope>=2.) {
              // A thin spot migrates towards the bead. As it breaks, the
              // remaining paint gathers in the free end of the lower strand.
              float age = curve.w-2.;
              float x = y-.12-.42*age;
              float pinch = (.26+.62*age)*exp(-4.8*x*x);
              radius = 1.+.47*y*y-pinch;
              slope = .94*y+9.6*x*pinch;
            }
            mat3 axes = mat3(instanceMatrix);
            vec3 radial = axes[0]*position.x+axes[2]*position.z;
            vPos = instanceMatrix[3].xyz+radius*radial+y*axes[1]+curve.xyz*(1.-y*y);
            axes[1] += slope*radial-2.*y*curve.xyz;
            axes[0] *= radius;
            axes[2] *= radius;
            mat3 cofactor = mat3(cross(axes[1],axes[2]),cross(axes[2],axes[0]),cross(axes[0],axes[1]));
            vNormal = normalize(cofactor*normal);
          }
          gl_Position = projectionMatrix * viewMatrix * vec4(vPos,1.);
        }`,fragmentShader:t+ah+`
        varying vec3 vPos, vNormal;
        varying vec4 vColor;
        varying vec2 vDye;
        void main() {
          vec3 v = normalize(cameraPosition-vPos);
          vec3 n = normalize(vNormal);
          float s;
          vec3 ink = mix(raisedPaint(vPos,vDye,s),vColor.rgb,.29+.71*vColor.a);
          vec3 c = varnish(ink,n,v,vPos,1.34,s);
          c += ink*(.32+.42*max(0.,-n.y));
          c += vec3(1.35,1.17,.93)*pow(sat(dot(n,normalize(v+vec3(.42,.66,.13)))),54.);
          // Keep even the tiniest ink beads out of the camera streaks.
          gl_FragColor=vec4(c,mix(1.,uMirror,vColor.a));
        }`}),th),this.mesh.frustumCulled=!1,this.mesh.instanceMatrix.setUsage(Yi),this.mesh.setColorAt(0,eh[3]),this.mesh.instanceColor.setUsage(Yi),this.mesh.count=0,this.banks=new El(e,t),this.mesh.add(this.banks.mesh)}reset(){this.neck=void 0;for(let e of this.splashes)e.end=-1/0;for(let e of this.wake)e.born=-1/0,e.distance=0;this.nextFlick=0;for(let e of this.pigment)e.born=-1/0;this.untilShed=.8,this.mesh.count=0,this.banks.mesh.visible=!1,this.releasedAt=1/0,this.release=this.time+1.9,this.next=0}burst(e,t,o){this.neck=void 0,this.pour(e,Math.abs(t),t<0?0:1,o,t)}splash(e,t,o,s){this.pour(e,t,o,s,0)}pour(e,t,o,s,i){let r=this.splashes[this.cursor];this.cursor=(this.cursor+1)%Qr;let n=Math.hypot(e.vx,e.vz),a=o<2?n:0,l=Math.min(1,Math.max(0,(a-2.45)/(8.85-2.45))),h=i>0,c=i<0,f=Math.atan2(this.drive.y,this.drive.x);r.born=this.time,r.x=e.x,r.y=e.y,r.z=e.z,r.sx=s?.x??0,r.sz=s?.y??0;let u=a?(r.sx*e.vx+r.sz*e.vz)/a:0,p=.079/Math.max(Math.sqrt(1+u*u),n/12);r.windX=e.vx*p,r.windZ=e.vz*p,r.lift=c,c&&(this.neck=r,this.ankleX=-.15*this.drive.y,this.ankleZ=.15*this.drive.x),r.phase=Math.random()*6.283;let m=i?Math.random()<.5?1:-1:o?1:-1;r.heading=f+m*(i?1.6-.36*l:1.88)+.33*Math.sin(r.phase),r.wings=h?Wl:c?2:o<2?1:0,r.radius=e.radius*(i?.81:.64),r.height=h?.29+(.58+.14*l)*t:c?.52*t:t*(.29+.23*l),r.duration=h?.52+.29*t:c?.44:.34+.12*l,r.end=r.born+r.duration,r.count=h?ea:c?ea-4:o<2?8+Math.round(4*l):10;for(let v=0;v<r.count;v++){let b=r.drops[v],y=v<(r.wings||2),x=v%Math.max(1,r.wings),g=r.wings?r.heading+x*2.49+(Math.random()-.5)*(y?.41:1.78):r.phase+v*2.4,k=Math.cos(g),w=Math.sin(g),S=k*r.sx+w*r.sz,U=t*(y?1.08-.09*x:.54+Math.random()*.55),G=1/Math.sqrt(1+S*S),C=r.radius*(y?.63:.41+Math.random()*.56)*G,T=U*(h?1.84:c?.56:.89+.49*l)*G;b.x=C*k,b.z=C*w,b.vx=k*T+r.windX,b.vz=w*T+r.windZ,b.delay=y?.014*x:Math.random()*(h?.105:.052),b.arc=(h?1.13:c?.61:.27+.22*l)*U**2,b.duration=.16+.57*Math.sqrt(b.arc),r.end=Math.max(r.end,r.born+b.delay+b.duration+1.8),b.flight.reset(),b.radius=U*(y?i?.094:.054+.026*l:.018+Math.random()*(i?.047:.021)),b.thread=y,b.shade=i?(x+4)%6:v%5===4?3:o}}skim(e,t,o){let s=Math.hypot(e.vx,e.vz);if(!s)return;let i=this.wake[(this.crest+Hs-1)%Hs],r=this.wake[this.crest];this.crest=(this.crest+1)%Hs;let n=Math.hypot(e.x-i.x,e.z-i.z);r.born=this.time,r.x=e.x,r.y=e.y,r.z=e.z,r.fx=e.vx/s,r.fz=e.vz/s,r.speed=s,r.force=t,r.radius=e.radius,r.grade=o.x*r.fx+o.y*r.fz,r.cross=o.y*r.fx-o.x*r.fz,r.linked=this.time-i.born<.18&&n<1.25&&Math.abs(e.y-i.y)<.35+n&&r.fx*i.fx+r.fz*i.fz>.45,r.distance=i.distance+(r.linked?n:1),r.flick=0,r.distance>=this.nextFlick&&(r.flick=(Math.random()<.5?1:-1)*(.65+.35*Math.random()),r.flight.reset(),this.nextFlick=r.distance+1.35+Math.random()*1.65)}plumes(e,t){let o;for(let s=0;s<Hs;s++){let i=this.wake[(this.crest+s)%Hs],r=this.time-i.born;if(r<ih&&(o&&i.linked?this.banks.span(o,i,0,this.time,this.origin):(o&&this.banks.span(o,o,1,this.time,this.origin),this.banks.span(i,i,-1,this.time,this.origin)),o=i),!i.flick||r>=1.6)continue;let n=r/.45,a=Math.abs(i.flick),l=Math.sign(i.flick)*(.43+.85*n*a),h=.064*i.speed*n*(1-.48*n),c=.072+4*n*(1-n)*a*.61;this.center.set(i.x+h*i.fx-l*i.fz,i.y+h*i.grade+l*i.cross+c,i.z+h*i.fz+l*i.fx);let f=.85*i.flick/.45,u=.064*i.speed*(1-.96*n)/.45,p=u*i.fx-f*i.fz,m=u*i.fz+f*i.fx,v=u*i.grade+f*i.cross+4*(1-2*n)*a*.61/.45,b=i.flight.advance(t,this.center,this.time,p,m,v,.082*a);b>0&&this.place(e++,p,v,m,.082*a*b,1+.34*b,i.flick<0?4:5)}return o&&this.banks.span(o,o,1,this.time,this.origin),this.banks.finish(),e}shed(e,t,o){let{feet:s,motion:i,flight:r}=t,{velocity:n,run:a,slide:l,bank:h}=i,c=n.length();if(!t.reduced&&c>1&&(this.untilShed-=c*o,this.untilShed<=0)){this.untilShed+=1.65+1.6*Math.random();let f=this.pigment[this.fleck];f.shade=6+(this.fleck&1),this.fleck=(this.fleck+1)%Dl;let u=Math.random()<.55,p=Math.random()<.5+.33*h?-1:1,m=l*(1-r.x),v=p*.158+.084*m,b=u?.105-.21*a*(1-r.x)-.13*r.x:.123,y=u?1.22-.08*a-.26*m+.093*r.y:.51-.16*m,{x,y:g}=this.drive;f.x=s.x-v*g-b*x,f.y=s.y+y,f.z=s.z+v*x-b*g;let k=.45+.22*Math.random(),w=p*(1.05+.81*Math.random());f.vx=k*n.x-w*g,f.vy=1.55+1.2*Math.random()+1.8*r.y,f.vz=k*n.y+w*x,f.radius=.037+.021*Math.random(),f.born=this.time,f.flight.reset()}for(let f of this.pigment){if(f.born===-1/0)continue;let u=this.time-f.born;if(t.reduced||u>=1.3){f.born=-1/0;continue}this.center.set(f.x+u*f.vx,f.y+u*(f.vy-8*u),f.z+u*f.vz);let p=f.vy-16*u,m=f.flight.advance(t,this.center,this.time,f.vx,f.vz,p,f.radius);if(!m){f.born=-1/0;continue}let v=Math.min(1,Math.abs(p)*.23)*m,b=f.radius*m*Math.min(1,(1.3-u)*5);this.place(e++,f.vx,p,f.vz,b,1+.29*v,f.shade,4+.22*v)}return e}place(e,t,o,s,i,r,n,a=0){this.dir.set(t,o,s).normalize(),this.spin.setFromUnitVectors(_0,this.dir),this.extent.set(i,i*r,i),this.matrix.compose(this.center.sub(this.origin),this.spin,this.extent),this.mesh.setMatrixAt(e,this.matrix),this.mesh.setColorAt(e,eh[n]),this.curve.setXYZW(e,0,0,0,a)}peel(e,t,o){for(let s=-1;s<=1;s+=2){let i=o/(s<0?.32:.263);if(i>=1)continue;let r=Math.max(0,(i-.55)/.45),n=.12*Math.max(0,1-i/.55)-.5*r*(2-r),a=s*this.ankleX,l=s*this.ankleZ,h=(.094-.047*i)*(1-r*r);for(let c=0;c<2;c++)this.center.set(t.x+a,t.y+a*t.sx+l*t.sz-.047,t.z+l),this.place(e,0,1,0,h,1,s<0?4:5),this.curve.setXYZW(e++,c?.5-n:0,c?1:.5+n,r,s)}return e}closeSeam(e){this.seamX=e,this.releasedAt=this.time}returns(e,t,o){let s=En(e,this.previous,this.center);return s==="bed"&&o>t.impact&&e.world.shore.normal.y>0&&(t.x=this.center.x,t.y=this.center.y,t.z=this.center.z,t.impact=o),!!s}nectar(e,t,o){let s=e-this.time;this.time=e;let i=0,r=e-this.release;if(r>=0&&!this.origin.x&&!this.origin.z){let[n,a,l]=Kr[this.next];this.center.set(n,a-4.38*r*r,l),this.previous.set(n,a-Math.max(.31,4.38*Math.max(0,r-s)**2),l),r>2.6||this.center.y<this.previous.y&&this.returns(o,t,.57)?(this.next=(this.next+5)%Kr.length,this.release=e+2.86+1.71*Math.sin(this.next*4.05)):this.place(i++,0,-1,0,.079,1.24+.48*r,3,.31)}if(e>=this.releasedAt){let n=e-this.releasedAt,a=Math.max(0,n-s);this.center.set(this.seamX,2.58-4.5*n*n,Ys+.13+.91*n),this.previous.set(this.seamX,2.58-4.5*a*a,Ys+.13+.91*a),n>2.6||this.returns(o,t,.79)?this.releasedAt=1/0:this.place(i++,0,-1,0,.11,1.21+.8*n,3,.28)}for(let n of this.splashes){if(e>=n.end)continue;let a=e-n.born;if(a<n.duration)for(let f=0;f<n.wings;f++)this.banks.fan(n,f,a,this.origin);n===this.neck&&n.lift&&a<.32&&(i=this.peel(i,n,a));let l=Math.min(1,a/n.duration),h=n.wings?rh(n.lift,l*(2-l))/.63:1,c=a<n.duration;for(let f=0;f<n.count;f++){let u=n.drops[f],p=a-u.delay;if(p<0)continue;let m=p/u.duration,v=u.x+p*u.vx,b=u.z+p*u.vz,y=Math.max(0,p-u.duration),x=n.y+v*n.sx+b*n.sz+.018+4*m*(1-m)*u.arc-4.9*y*y;this.center.set(n.x+v,x,n.z+b);let g=(1-2*m)*4*u.arc/u.duration+u.vx*n.sx+u.vz*n.sz-9.8*y,k=u.flight.advance(o,this.center,e,u.vx,u.vz,g,u.radius);if(!k)continue;c=!0;let w=Math.min(1,Math.abs(1-2*m))*k,S=1+.7*w*w,U=u.radius*k/Math.cbrt(S);if(this.place(i++,u.vx,g,u.vz,U,S,u.shade,.29*w),u.thread&&m<.71&&k===1){let G=v-u.x*h-n.windX*a,C=b-u.z*h-n.windZ*a,T=.065+4*m*(1-m)*u.arc+G*n.sx+C*n.sz,N=Math.min(1,m/.46),Z=Math.max(0,(m-.46)/.25),H=(1-Z)**2*(1+2*Z),D=1-.5*H;this.center.set(n.x+v-G*D,x-T*D,n.z+b-C*D);let oe=u.radius*(1.13-.53*N),ae=Math.sqrt(H);this.place(i,G,T,C,oe*ae,.5*ae*Math.hypot(G,T,C)/oe,u.shade),this.curve.setXYZW(i++,-.21*G*H,.1*T*H,-.21*C*H,2+N*H)}}c||(n.end=e)}i=this.plumes(i,o),i=this.shed(i,o,s),this.mesh.count=i,i&&(this.mesh.instanceMatrix.needsUpdate=!0,this.curve.needsUpdate=!0,this.mesh.instanceColor.needsUpdate=!0)}};function lh(d){let e=[];for(let o=0;o<640;o++){let s=2.39996*o,i=1.02+14.2*(o*.61803399%1);e.push(2.3+Math.cos(s)*i,.38+7.42*(o*.47491%1),-1+Math.sin(s)*i)}let t=new sh;return t.setAttribute("position",new Jr(e,3)),new W0(t,new Gl({uniforms:d,blending:q0,transparent:!0,depthWrite:!1,vertexShader:`uniform float uTime, uHeight;
      uniform vec3 uWalker;
      varying float vLight;
      void main() {
        float a=position.x*37.27+position.z*13.259;
        vec3 p=position+.23*sin(vec3(.31,.43,.27)*uTime+vec3(a,a+1.,a*2.));
        p.xz += 32.*floor((uWalker.xz-p.xz)/32.+.5);
        // Recycle a vertical column around the walker instead of lifting
        // the whole cloud in lockstep with each climb or drop.
        p.y += 7.42*floor((uWalker.y+2.42-p.y)/7.42+.5);
        vec4 eye=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        float s=.5+.5*sin(a*.74+uTime*.92);
        float z=max(1.,-eye.z);
        vLight=s*s*smoothstep(.72,2.5,z)*(1.-smoothstep(10.,16.,length(p.xz-uWalker.xz)));
        vLight*=1.-smoothstep(2.85,3.71,abs(p.y-uWalker.y-2.42));
        gl_PointSize=clamp(uHeight*(.018+.039*s)/z,1.5,9.);
      }`,fragmentShader:`varying float vLight;
      void main() {
        vec2 d=gl_PointCoord-.5;
        float a=exp(-dot(d,d)*26.);
        gl_FragColor=vec4(vec3(2.4,1.45,.59),vLight*a);
      }`}))}import{GLSL3 as Z0,HalfFloatType as J0,LinearFilter as fh,NoBlending as $0,RawShaderMaterial as uh,UnsignedByteType as Q0,Vector2 as Zs,Vector4 as oa,WebGLRenderTarget as sa}from"../three/three.module.js";var Nl=`precision highp float;
precision highp sampler2D;
uniform vec4 uMark[MAX_MARKS + MAX_FANS];
uniform vec4 uAxis[MAX_MARKS + MAX_FANS];
uniform int uMarkCount, uFanCount;
uniform vec4 uMarkRange;
bool nearMarks(vec2 p) {
return all(greaterThanEqual(p, uMarkRange.xy)) && all(lessThanEqual(p, uMarkRange.zw));
}
vec2 padSpace(vec2 q, vec2 forward) {
return vec2(dot(q, vec2(-forward.y, forward.x)), dot(q, forward));
}
float footprint(vec2 p, float kind) {
if (kind < 0.5) {
float heel = length((p + vec2(0.0, 0.25)) * vec2(1.0, 1.16)) - 0.57;
vec2 toes = vec2(abs(p.x), p.y);
float outer = length((toes - vec2(0.48, 0.43)) * vec2(1.12, 1.0)) - 0.218;
float middle = length((toes - vec2(0.0, 0.64)) * vec2(1.1, 1.0)) - 0.235;
return min(heel, min(outer, middle));
}
if (kind < 1.5) {
p.x *= 1.23 + 0.21 * p.y;
p.y = (p.y + 0.37 + 0.24 * p.x * p.x) * 0.72;
return length(p) - 0.91;
}
if (kind < 2.5) return length((p - vec2(0.0, 0.046)) * vec2(1.05, 0.93)) - 0.49;
return length(p) - 0.61;
}
float tip(vec2 p, float x, float head, float fork, float stop, float width) {
if (head < fork || head > stop + 0.23) return 0.0;
float bulb = smoothstep(stop - 0.16, stop, head);
float radius = width * (1.0 + 0.52 * bulb);
vec2 d = (p - vec2(x, min(head, stop))) / vec2(radius, 1.16 * radius);
return (1.0 - smoothstep(0.14, 1.42, dot(d, d))) * (1.0 - smoothstep(stop, stop + 0.23, head));
}
float fingers(vec2 p, float age, float phase, float shoulder) {
float head = 0.14 + age * (1.12 - 0.153 * age);
if (abs(p.y - head) > 0.43) return 0.0;
float stem = 0.091 * sin(4.7 * head + phase) + 0.041 * sin(8.6 * head - phase);
float split = 0.49 + 0.09 * cos(phase);
float left = stem - (head - split) * (0.89 + 0.22 * sin(3.1 * head + phase));
float right = stem + (head - 0.33) * (0.83 - 0.21 * cos(3.8 * head + phase));
float middle = tip(p, stem, head, 0.14, 1.55 + 0.08 * sin(phase), 0.17 - 0.047 * head + shoulder);
float a = tip(p, left, head, split, 1.24, 0.113 + shoulder);
float b = tip(p, right, head, 0.33, 1.04, 0.117 + shoulder);
float c = tip(p, left + (head - 0.84) * 0.89, head, 0.84, 1.41, 0.082 + shoulder);
float d = tip(p, right - (head - 0.69) * 0.69, head, 0.69, 1.31, 0.086 + shoulder);
return max(middle, max(max(a, b), max(c, d)));
}
`;var Hi=`uniform highp usampler2D uCoats;
vec3 coatInk(int slot) {
return uintBitsToFloat(texelFetch(uCoats,ivec2(slot,0),0).rgb);
}
#ifdef PICKUPS
uniform sampler2D uSwatch;
uniform int uPickupCount;
uniform vec3 uPickup[PICKUPS];
uniform vec3 uPool[PICKUPS];
layout(location=0) out highp uvec4 pigment;
void main() {
int slot=int(gl_FragCoord.x);
vec3 c=coatInk(slot);
for (int i=0;i<uPickupCount;i++) {
vec3 pick=uPickup[i];
if (int(pick.x)!=slot) continue;
vec3 fresh=uPool[i];
if (pick.y>=0.) {
ivec2 p=ivec2(2*int(pick.y),0);
fresh=.25*(texelFetch(uSwatch,p,0).rgb+texelFetch(uSwatch,p+ivec2(1,0),0).rgb+
texelFetch(uSwatch,p+ivec2(0,1),0).rgb+texelFetch(uSwatch,p+ivec2(1,1),0).rgb);
}
c=mix(fresh,c,pick.z);
}
pigment=floatBitsToUint(vec4(c,1.));
}
#endif
`;var ch=`uniform sampler2D uSurface, uDynamics;
uniform float uFieldSpan, uTexel, uDt, uLag, uSlide;
uniform bool uReset;
uniform vec2 uScroll;
uniform vec2 uGrain;
uniform vec4 uBloom;
uniform vec4 uTouch[3];
uniform vec3 uMotion[3];
layout(location = 0) out vec4 surface;
layout(location = 1) out vec4 dynamics;
#if BYTE_FIELD
uniform sampler2D uSurfaceLow, uDynamicsLow;
layout(location = 2) out vec4 surfaceLow;
layout(location = 3) out vec4 dynamicsLow;
const vec4 SURFACE_UNIT = vec4(vec3(0.94, 0.94, 0.27) / 127.0, 1.0 / 255.0);
const vec4 DYNAMIC_UNIT = vec4(5.0, 5.0, 3.0, 0.24) / 127.0;
const vec4 BIAS = vec4(128.0, 128.0, 128.0, 0.0);
vec4 unpackField(sampler2D hi, sampler2D lo, vec2 uv) {
return textureLod(hi, uv, 0.0) * 255.0 + (textureLod(lo, uv, 0.0) * 255.0 - 128.0) / 254.0;
}
void packField(vec4 v, out vec4 hi, out vec4 lo) {
vec4 nearest = floor(v + 0.5);
hi = nearest / 255.0;
lo = ((v - nearest) * 254.0 + 128.0) / 255.0;
}
#endif
vec4 sampleSurface(vec2 uv) {
#if BYTE_FIELD
return (unpackField(uSurface, uSurfaceLow, uv) - BIAS) * SURFACE_UNIT;
#else
return textureLod(uSurface, uv, 0.0);
#endif
}
vec4 sampleDynamics(vec2 uv) {
#if BYTE_FIELD
return (unpackField(uDynamics, uDynamicsLow, uv) - 128.0) * DYNAMIC_UNIT;
#else
return textureLod(uDynamics, uv, 0.0);
#endif
}
void storeField(vec4 s, vec4 d) {
#if BYTE_FIELD
packField(s / SURFACE_UNIT + BIAS, surface, surfaceLow);
packField(d / DYNAMIC_UNIT + 128.0, dynamics, dynamicsLow);
#else
surface = s;
dynamics = d;
#endif
}
float grain(vec2 p) {
return 0.61 * sin(dot(p, vec2(2.3, 1.71)) + uGrain.x)
+ 0.39 * sin(dot(p, vec2(-1.54, 3.2)) + uGrain.y);
}
void main() {
if (uReset) {
storeField(vec4(0.0), vec4(0.0));
return;
}
vec2 uv = gl_FragCoord.xy * uTexel;
vec2 world = (uv - 0.5) * uFieldSpan;
float cell = uTexel * uFieldSpan;
float edge = smoothstep(cell, cell + 1.2, 0.5 * uFieldSpan - max(abs(world.x), abs(world.y)));
uv += uScroll;
vec4 old = sampleSurface(uv);
vec4 dyn = sampleDynamics(uv);
float target = 0.0, contact = 0.0, strike = 0.0, pigment = 0.0, grip = 0.0;
vec2 drag = vec2(0.0), kick = vec2(0.0);
float age = uBloom.w - uLag;
bool bloom = uBloom.z != 0.0 && age >= 0.0 && age < 0.64;
if (bloom) {
vec2 gap = world - uBloom.xy;
float d2 = dot(gap, gap);
if (d2 < 9.0) {
float power = abs(uBloom.z);
float fold = grain(world);
float d = sqrt(d2) * (1.0 + 0.105 * fold) + 0.08 * dot(old.rg, gap);
vec2 radial = gap * inversesqrt(d2 + 0.045);
vec2 curl = vec2(-radial.y, radial.x);
bool hit = uLag == 0.0 && uBloom.w == 0.0;
float shape, wet, mask;
if (uBloom.z < 0.0) {
float neck = exp(-(5.8 + 25.0 * age) * d * d);
float pool = exp(-2.6 * d * d);
float lift = smoothstep(0.0, 0.085, age) * (1.0 - smoothstep(0.11, 0.29, age));
float seal = 1.0 - smoothstep(0.19, 0.37, age);
mask = pool * seal;
shape = power * (0.296 * lift * neck - (0.095 - 0.043 * lift) * pool) * seal;
wet = power * (0.87 * pool + 0.16 * neck) * seal;
drag += mask * power * (radial * (1.6 - 5.9 * lift) + 1.7 * curl);
if (hit) kick += pool * power * (1.3 * curl - 1.8 * radial);
} else {
float scale = 0.64 + 0.49 * power;
float reach = scale * 0.81 + age * (3.0 - 1.74 * age);
float x = (d - reach) / (0.19 + 0.13 * scale + 0.16 * age);
float crest = exp(-x*x);
float trough = exp(-1.25 * (x+1.38) * (x+1.38));
float well = exp(-2.75 * d*d / (scale*scale));
float shove = 1.0 - smoothstep(0.045, 0.34, age);
float roll = (1.0 - smoothstep(0.07, 0.64, age)) * (1.0 - smoothstep(2.36, 3.0, d));
float mass = 0.4 + 0.6 * power;
mask = mass * (well * shove + (crest + 0.56 * trough) * roll);
shape = mass * (roll * ((0.192 + 0.054 * fold) * crest - 0.064 * trough) - 0.205 * well * shove);
wet = mass * (1.08 * well * shove + roll * ((0.72 - 0.18 * fold) * crest + 0.45 * trough));
drag += mass * roll * ((3.6 * crest - 2.2 * trough) * radial + 2.1 * fold * crest * curl);
if (hit) kick += mass * (3.4 * radial + 1.36 * curl * fold) * (well + 0.74 * crest);
}
target += shape;
contact = mask;
pigment = wet;
if (hit) strike = min(1.0, 2.2 * mask);
}
}
for (int i = 0; i < 3; ++i) {
vec4 touch = uTouch[i];
vec3 m = uMotion[i];
if (touch.w + m.z <= 0.0 || (m.z > 0.0 && uLag > 0.0)) continue;
if (i == 0 && uBloom.z != 0.0 && uBloom.w < 0.38 && uSlide == 0.0
&& distance(touch.xy, uBloom.xy) < 0.035) continue;
float lag = i == 0 && uSlide == 0.0 ? 0.0 : uLag;
vec2 q = (world - touch.xy + m.xy * lag) / touch.z;
float r2 = dot(q, q);
if (r2 >= 6.25) continue;
float speed = length(m.xy);
vec2 v = m.xy * (5.4 / max(5.4, speed));
float slide = i == 0 ? uSlide * smoothstep(0.1, 1.0, speed) : 0.0;
float strength = max(touch.w, m.z);
float fold = grain(world);
float rush = smoothstep(1.3, 8.8, speed);
float leading = dot(v, q) * 0.18;
float r = sqrt(r2) * (1.0 + 0.095 * fold) - 0.13 * leading;
float zone = 1.0 - smoothstep(1.24, 1.94, r);
float rim = 1.0 - smoothstep(0.0, 0.69, abs(r - 1.02));
float profile = (0.109 + 0.023 * fold + 0.038 * leading) * rim - 0.146 * exp(-2.48 * r2);
float core = exp(-0.94 * r2) * (1.0 - smoothstep(4.0, 6.25, r2));
vec2 pull = core * (v * (1.0 - 1.64 * r2) + 1.64 * q * dot(v, q));
pull += q * (0.76 * rim + 1.43 * core) * (0.54 + rush);
if (i == 1) pull += vec2(q.y, -q.x) * (3.45 * core / (1.0 + 0.4 * speed));
float dye = core + (0.29 + 0.16 * rush) * rim;
if (slide > 0.0) {
vec2 axis = m.xy / speed;
vec2 side = vec2(-axis.y, axis.x);
float x = dot(q, side) + 0.093 * fold, y = dot(q, axis);
float nose = y + 0.32 * x * x;
float reach = smoothstep(-2.07, -1.05, y) * (1.0 - smoothstep(0.82, 1.58, nose));
float width = 0.85 + 0.29 * smoothstep(-0.9, 1.5, -y) + 0.14 * fold;
float lip = (abs(x) - width) * 3.15;
float bank = exp(-lip * lip);
float trench = exp(-2.64 * x * x);
float bow = 1.0 - smoothstep(0.0, 0.59, abs(nose - 0.94));
float furrow = (0.178 + 0.046 * fold) * bank - 0.168 * trench + 0.29 * bow * trench;
profile = mix(profile, furrow * smoothstep(0.0, 0.25, reach), slide);
zone = mix(zone, reach * (1.0 - smoothstep(1.24, 1.86, abs(x))), slide);
vec2 rake = v * (1.22 * trench - (0.53 + 0.17 * fold) * bank);
rake += side * (x * (4.3 * trench + 1.46 * bank) * (1.0 + bow));
pull = mix(pull, reach * rake, slide);
core = mix(core, reach * (trench + 0.57 * bank), slide);
dye = mix(dye, reach * (trench + (0.75 - 0.17 * fold) * bank), slide);
}
target += profile * strength;
contact = max(contact, zone * strength);
if (m.z > 0.0) strike = max(strike, zone);
drag += touch.w * pull;
grip += touch.w * core;
kick += m.z * core * mix(2.48 * q + 0.32 * v, 0.68 * pull, slide);
float stirred = touch.w * (0.78 + 0.22 * min(speed, 1.0));
pigment = max(pigment, dye * max(stirred, m.z));
}
float dent = 0.0;
if (uLag == 0.0 && nearMarks(world)) {
for (int i = 0; i < uMarkCount; ++i) {
vec4 m = uMark[i];
vec2 q = (world - m.xy) / m.z;
if (m.w <= 0.0 || dot(q, q) > 6.25) continue;
vec4 axis = uAxis[i];
vec2 pad = padSpace(q, axis.xy);
float d = footprint(pad, axis.w);
float aa = clamp(0.48 * cell / m.z, 0.088, 0.49);
float load = 1.0 - smoothstep(-aa, aa, d);
float lip = 1.0 - smoothstep(0.0, aa + 0.27, abs(d - 0.21));
float strength = 0.058, push = 0.31;
vec2 jet = q;
if (axis.w >= 0.5 && axis.w < 1.5) {
strength = 0.046;
push = 0.9;
lip *= smoothstep(-1.41, -0.27, pad.y);
jet += axis.xy * (0.64 * axis.z - 0.81 * pad.y);
} else if (axis.w >= 1.5 && axis.w < 2.5) {
strength = 0.097;
push = 1.85;
jet += vec2(-q.y, q.x) * (0.41 * grain(world));
} else if (axis.w >= 2.5) {
strength = 0.036;
push = 0.59;
}
float weight = m.w * (load + 0.51 * lip);
dent += strength * m.w * (0.52 * lip - load);
kick += push * weight * (jet + axis.xy * (0.16 * axis.z));
pigment = max(pigment, 0.81 * weight);
}
}
if (uDt > 0.0 && uFanCount > 0 && nearMarks(world)) {
float front = 0.0;
for (int j = 0; j < uFanCount; ++j) {
int i = MAX_MARKS + j;
vec4 m = uMark[i];
float elapsed = m.w - uLag;
vec2 q = (world - m.xy) / m.z;
if (elapsed <= 0.0 || dot(q, q) > 4.0) continue;
vec4 axis = uAxis[i];
front = max(front, fingers(padSpace(q, axis.xy), elapsed, axis.z, 0.5 * cell / m.z));
}
target += 0.076 * front;
contact = max(contact, 0.54 * front);
}
target = clamp(target, -0.22, 0.23);
float hold = max(strike, 1.0 - exp(-61.0 * contact * uDt));
float rest = clamp(mix(dyn.a * (1.0 - 0.93 * uDt), target, hold) + dent, -0.22, 0.23);
vec2 dx = vec2(uTexel, 0.0);
float w = sampleSurface(uv - dx).b, e = sampleSurface(uv + dx).b;
float s = sampleSurface(uv - dx.yx).b, n = sampleSurface(uv + dx.yx).b;
float lap = w + e + s + n - 4.0 * old.b;
float c = min(1.64 / cell, 0.5 * 60.0);
float vy = dyn.b + uDt * (c * c * lap + 117.0 * (rest - old.b));
vy = vy * (1.0 - 8.7 * uDt) * (1.0 - 0.76 * hold) + 3.6 * (rest - dyn.a);
vy = clamp(vy, -3.0, 3.0) * edge;
float height = clamp(mix(old.b + uDt * vy, target, hold) + dent, -0.25, 0.25) * edge;
vec2 flow = dyn.rg + kick + uDt * (10.4 * drag - (3.85 + 7.2 * grip) * dyn.rg);
flow = clamp(flow, -5.0, 5.0) * edge;
vec2 slope = vec2(e - w, n - s) * (0.5 / cell);
vec2 travel = uDt * (flow - 0.68 * slope);
vec4 carried = old;
if (dot(travel, travel) > 1e-12) carried = sampleSurface(uv - travel / uFieldSpan);
vec2 offset = carried.rg - travel;
float distanceMoved = max(length(offset), 0.00001);
float recovery = 0.235 + 0.014 / distanceMoved;
offset *= min(0.93 / distanceMoved, max(0.0, 1.0 - recovery * uDt));
float agitation = max(min(1.0, pigment), carried.a - uDt * (0.19 * carried.a + 0.031));
storeField(vec4(offset * edge, height, agitation * edge), vec4(flow, vy, rest * edge));
}
`;var hh=`uniform sampler2D uDye, uFlow;
uniform bool uHasDye;
uniform float uDt, uFieldSpan, uLag, uTexel;
uniform vec2 uScroll;
uniform vec4 uTint[MAX_MARKS + MAX_FANS];
layout(location = 0) out vec4 film;
#if BYTE_FIELD
uniform sampler2D uDyeLow, uFlowLow;
layout(location = 1) out vec4 filmLow;
#endif
vec2 velocity(vec2 uv) {
vec2 v = textureLod(uFlow, uv, 0.0).rg;
#if BYTE_FIELD
vec2 low = textureLod(uFlowLow, uv, 0.0).rg;
v = (255.0 * v - 128.0 + (255.0 * low - 128.0) / 254.0) * (5.0 / 127.0);
#endif
return v;
}
vec4 carry(vec2 uv) {
if (!uHasDye) return vec4(0.0);
vec2 src = uv + uScroll;
if (uDt > 0.0) {
float dt = 0.79 * uDt / uFieldSpan;
vec2 v = velocity(uv);
if (dot(v, v) > 1.e-6) src -= dt * velocity(uv - 0.5 * dt * v);
}
vec4 dye = textureLod(uDye, src, 0.0);
#if BYTE_FIELD
dye += (textureLod(uDyeLow, src, 0.0) - 128.0 / 255.0) / 254.0;
#endif
if (dye.a < 0.0005) return vec4(0.0);
return dye * max(0.0, 1.0 - uDt * (0.168 + 0.038 / dye.a));
}
void main() {
vec2 uv = gl_FragCoord.xy * (0.5 * uTexel);
vec2 p = (uv - 0.5) * uFieldSpan;
vec4 dye = carry(uv);
if (nearMarks(p)) {
if (uLag == 0.0) {
for (int i = 0; i < uMarkCount; ++i) {
vec4 ink = uTint[i];
if (ink.a <= 0.0) continue;
vec4 m = uMark[i];
vec2 q = (p - m.xy) / m.z;
if (dot(q, q) > 6.25) continue;
vec4 axis = uAxis[i];
float d = footprint(padSpace(q, axis.xy), axis.w);
float aa = clamp(0.27 * uTexel * uFieldSpan / m.z, 0.079, 0.32);
float coat = 1.0 - smoothstep(-aa, aa, d);
vec3 pigment = ink.r < 0.0 ? coatInk(int(-1.0-ink.r)) : ink.rgb;
dye = mix(dye, vec4(pigment, 1.0), ink.a * coat);
}
}
if (uDt > 0.0) {
for (int j = 0; j < uFanCount; ++j) {
int i = MAX_MARKS + j;
vec4 m = uMark[i];
float age = m.w - uLag;
if (age <= 0.0) continue;
vec2 q = (p - m.xy) / m.z;
if (dot(q, q) > 4.0) continue;
vec4 axis = uAxis[i], ink = uTint[i];
float feed = fingers(padSpace(q, axis.xy), age, axis.z, 0.0);
dye = mix(dye, vec4(ink.rgb, 1.0), ink.a * 0.48 * feed);
}
}
}
float edge = 0.5 * uFieldSpan - max(abs(p.x), abs(p.y));
dye *= smoothstep(uTexel * uFieldSpan, 0.56, edge);
#if BYTE_FIELD
vec4 bytes = dye * 255.0;
vec4 nearest = floor(bytes + 0.5);
film = nearest / 255.0;
filmLow = ((bytes - nearest) * 254.0 + 128.0) / 255.0;
#else
film = dye;
#endif
}
`;var di=1/60,ed=4,dh=13,pi=16,_l=4,td={paw:0,wake:1,pearl:2,spray:3},jl=()=>new Float32Array(4*(pi+_l)),ia=class{constructor(e,t){this.renderer=e;let o=!e.extensions.has("EXT_color_buffer_float"),s={type:o?Q0:J0,count:o?4:2,minFilter:fh,magFilter:fh,depthBuffer:!1,generateMipmaps:!1};this.read=new sa(t,t,s),this.write=new sa(t,t,s);let i={...s,count:o?2:1};this.dyeRead=new sa(2*t,2*t,i),this.dyeWrite=new sa(2*t,2*t,i),this.uniforms={uField:{value:this.read.texture},uDye:{value:null},uCoats:{value:null},uHasDye:{value:!1},uFieldSpan:{value:36},uTexel:{value:1/t},uEncoded:{value:Number(o)},uFieldCenter:{value:new Zs},uSkimPath:{value:new Float32Array(24)},uFollower:{value:new oa(0,0,0,0)}};let r={...this.marks,uFieldSpan:this.uniforms.uFieldSpan,uTexel:this.uniforms.uTexel,uScroll:this.inputs.uScroll,uLag:this.inputs.uLag,uDt:this.inputs.uDt},n={glslVersion:Z0,defines:{BYTE_FIELD:Number(o),MAX_MARKS:pi,MAX_FANS:_l},vertexShader:`in vec3 position;
        void main() { gl_Position = vec4(position, 1.0); }`,depthTest:!1,depthWrite:!1,blending:$0};this.pass=new Mo(new uh({...n,uniforms:{...r,...this.inputs},fragmentShader:Nl+ch})),this.tracer=new Mo(new uh({...n,fragmentShader:Nl+Hi+hh,uniforms:{...r,...this.film,uCoats:this.uniforms.uCoats,uDye:this.uniforms.uDye,uHasDye:this.uniforms.uHasDye}})),this.reset()}renderer;pulse=new oa(0,0,0,0);pulseInfo=new Zs(2,0);uniforms;pass;tracer;read;write;dyeRead;dyeWrite;dyeLife=0;marks={uMark:{value:jl()},uAxis:{value:jl()},uMarkCount:{value:0},uMarkRange:{value:new oa},uFanCount:{value:0}};film={uTint:{value:jl()},uFlow:{value:null},uFlowLow:{value:null},uDyeLow:{value:null}};remainder=0;lifetime=0;center=new Zs;previous=new Zs;origin=new Zs;walker=new Zs;following=!1;inputs={uSurface:{value:null},uDynamics:{value:null},uSurfaceLow:{value:null},uDynamicsLow:{value:null},uTouch:{value:new Float32Array(12)},uMotion:{value:new Float32Array(9)},uSlide:{value:0},uBloom:{value:new oa},uGrain:{value:new Zs},uDt:{value:0},uLag:{value:0},uReset:{value:!1},uScroll:{value:new Zs}};get dyeMaterial(){return this.tracer.material}contextLost(){this.read.dispose(),this.write.dispose(),this.dyeRead.dispose(),this.dyeWrite.dispose()}reset(){this.pulse.set(0,0,0,0),this.pulseInfo.set(2,0),this.following=!1,this.uniforms.uFollower.value.set(0,0,0,0),this.uniforms.uSkimPath.value.fill(0),this.clearBed()}clearFilm(){this.dyeLife=this.marks.uFanCount.value=0,this.uniforms.uHasDye.value&&(this.uniforms.uHasDye.value=!1,this.uniforms.uDye.value=this.film.uDyeLow.value=null,this.dyeRead.dispose(),this.dyeWrite.dispose())}clearBed(){this.remainder=this.lifetime=0,this.clearFilm(),this.draw(0,!0)}follow(e,t,o,s){if(this.following){let n=this.walker.x-e,a=this.walker.y-t,l=this.uniforms.uFollower.value;l.x+=n,l.y+=a,l.z+=n,l.w+=a}this.walker.set(e,t),this.following=!0;let i=36/16;this.center.set(Math.round(e/i)*i,Math.round(t/i)*i),this.lifetime||this.previous.copy(this.center);let r=this.uniforms.uSkimPath.value;if(r[3]&&(o!==this.origin.x||s!==this.origin.y))for(let n=0;n<r.length;n+=4)r[n]+=this.origin.x-o,r[n+2]+=this.origin.y-s;this.origin.set(o,s),this.uniforms.uFieldCenter.value.subVectors(this.previous,this.origin),this.inputs.uScroll.value.subVectors(this.center,this.previous).multiplyScalar(1/36)}skim(e,t,o){let s=this.uniforms.uSkimPath.value;if(!o&&!s[3])return;for(let a=3;a<s.length;a+=4)s[a]=Math.max(0,s[a]-e*.55);if(!o)return;let i=t.x-this.origin.x,r=t.y,n=t.z-this.origin.y;!s[3]||(i-s[0])**2+(r-s[1])**2+(n-s[2])**2>1.5**2?s.fill(0):(!s[7]||(s[0]-s[4])**2+(s[1]-s[5])**2+(s[2]-s[6])**2>=.76**2)&&s.copyWithin(4,0,s.length-4),s[0]=i,s[1]=r,s[2]=n,s[3]=Math.max(s[3],o)}contacts(e,t){let o=this.marks.uMark.value,s=this.marks.uAxis.value,i=this.film.uTint.value,r=this.marks.uMarkRange.value,n=t*di,a=this.previous.x-this.center.x,l=this.previous.y-this.center.y,h=0;for(let c=0;c<this.marks.uFanCount.value;++c){let f=(pi+c)*4,u=o[f]+a,p=o[f+1]+l,m=o[f+3]+n;if(m>2.45||Math.max(Math.abs(u),Math.abs(p))>=36/2)continue;let v=(pi+h++)*4;v!==f&&(s.copyWithin(v,f,f+4),i.copyWithin(v,f,f+4)),o[v]=u,o[v+1]=p,o[v+2]=o[f+2],o[v+3]=m}this.dyeLife-=n,this.marks.uMarkCount.value=e.count;for(let c=0;c<e.count;++c){let f=e.marks[c],u=4*c;o[u]=f.x-this.center.x,o[u+1]=f.z-this.center.y,o[u+2]=f.radius,o[u+3]=f.impact;let p=Math.hypot(f.vx,f.vz),m=(2.31*f.x-3.75*f.z)%(2*Math.PI);if(s[u]=p>.02?f.vx/p:Math.cos(m),s[u+1]=p>.02?f.vz/p:Math.sin(m),s[u+2]=Math.min(1,p/3),s[u+3]=td[f.kind],i[u+3]=f.amount,!f.amount||(this.dyeLife=dh,f.slot>=0?i[u]=-1-f.slot:f.dye.toArray(i,u),f.kind!=="pearl"||f.radius<.45))continue;if(h===_l){let b=4*pi;o.copyWithin(b,b+4),s.copyWithin(b,b+4),i.copyWithin(b,b+4),h--}let v=(pi+h++)*4;o.copyWithin(v,u,u+4),s.copyWithin(v,u,u+4),i.copyWithin(v,u,u+4),s[v+2]=m,o[v+3]=0}this.marks.uFanCount.value=h,this.dyeLife<=0&&this.clearFilm(),r.set(36,36,-36,-36);for(let c=-h;c<e.count;++c){let f=4*(c<0?pi-1-c:c),u=o[f],p=o[f+1],m=2.5*o[f+2];r.x=Math.min(r.x,u-m),r.y=Math.min(r.y,p-m),r.z=Math.max(r.z,u+m),r.w=Math.max(r.w,p+m)}}update(e,t,o,s,i,r,n){let a=this.uniforms.uFollower.value,l=Math.exp(-7.4*e),h=Math.exp(-3.45*e);a.set(a.x*l,a.y*l,a.z*h,a.w*h),this.skim(e,t,r);let c=t.impact+o.impact+s.impact+n.count;if(c+t.pressure+o.pressure+s.pressure>0)this.lifetime=dh;else if(this.lifetime===0)return;this.remainder+=Math.min(e,ed*di);let f=Math.floor((this.remainder+1e-9)/di);if(this.remainder-=f*di,!f&&!c)return;if(this.lifetime-=f*di,this.lifetime<=0){this.clearBed();return}this.inputs.uSlide.value=i;let{center:u,origin:p,pulse:m,pulseInfo:v}=this;this.inputs.uBloom.value.set(m.x+(p.x-u.x),m.z+(p.y-u.y),m.w*v.y,v.x);let b=2*Math.PI;this.inputs.uGrain.value.set((2.3*u.x+1.71*u.y)%b,(3.2*u.y-1.54*u.x)%b),this.bind(0,t),this.bind(1,o),this.bind(2,s),this.contacts(n,f),this.draw(f,!1)}bind(e,t){let o=this.inputs.uTouch.value,s=this.inputs.uMotion.value,i=e*4,r=e*3;o[i]=t.x-this.center.x,o[i+1]=t.z-this.center.y,o[i+2]=t.radius,o[i+3]=t.pressure,s[r]=t.vx,s[r+1]=t.vz,s[r+2]=t.impact}draw(e,t){let{renderer:o,inputs:s}=this,i=o.getRenderTarget(),r=o.getActiveCubeFace(),n=o.getActiveMipmapLevel(),a=o.autoClear,l=o.xr.enabled;o.autoClear=o.xr.enabled=!1,s.uReset.value=t,s.uDt.value=e?di:0;try{for(let h=Math.max(1,e)-1;h>=0;h--){s.uLag.value=h*di;let c=this.read.textures;if(s.uSurface.value=t?null:c[0],s.uDynamics.value=t?null:c[1],this.uniforms.uEncoded.value&&(s.uSurfaceLow.value=t?null:c[2],s.uDynamicsLow.value=t?null:c[3]),o.setRenderTarget(this.write),this.pass.render(o),this.dyeLife>0&&(this.uniforms.uHasDye.value||h===0)){this.film.uFlow.value=this.write.textures[1],this.uniforms.uEncoded.value&&(this.film.uFlowLow.value=this.write.textures[3]),o.setRenderTarget(this.dyeWrite),this.tracer.render(o);let u=this.dyeRead;this.dyeRead=this.dyeWrite,this.dyeWrite=u,this.uniforms.uHasDye.value=!0,this.uniforms.uDye.value=this.dyeRead.texture,this.uniforms.uEncoded.value&&(this.film.uDyeLow.value=this.dyeRead.textures[1])}s.uScroll.value.set(0,0);let f=this.read;this.read=this.write,this.write=f,this.uniforms.uField.value=this.read.texture}this.previous.copy(this.center),this.uniforms.uFieldCenter.value.subVectors(this.previous,this.origin)}finally{o.setRenderTarget(i,r,n),o.autoClear=a,o.xr.enabled=l}}};import{Color as fd,InstancedBufferAttribute as Ov,InstancedBufferGeometry as Xv,Mesh as Yv,ShaderMaterial as Hv,Sphere as Kv,SphereGeometry as Zv,Vector3 as Jv}from"../three/three.module.js";var uo=[{name:"Sunblush",points:5,tier:0,low:"#750b35",tint:"#ff4078",rim:"#ffc3a6"},{name:"Tidebell",points:7,tier:0,low:"#3d24ad",tint:"#657cff",rim:"#96f6ff"},{name:"Pearldrop",points:8,tier:1,low:"#9c419f",tint:"#ffd6ed",rim:"#fff9ee"},{name:"Fountain fern",points:6,tier:0,low:"#084c7c",tint:"#26e6bc",rim:"#bbffba"},{name:"Ember lily",points:12,tier:1,low:"#ce290f",tint:"#ff9621",rim:"#ff3522"},{name:"Star orchid",points:40,tier:3,low:"#ffb221",tint:"#fff4dc",rim:"#fff9ec"},{name:"Honeycup",points:6,tier:0,low:"#f87a09",tint:"#ffe347",rim:"#fffdb1"},{name:"Plumcap",points:5,tier:0,low:"#651888",tint:"#cd6dfa",rim:"#ffbfe8"},{name:"Sea glass",points:10,tier:1,low:"#007577",tint:"#42ecc1",rim:"#cdfff4"},{name:"Foxfire",points:11,tier:1,low:"#a20f42",tint:"#ff5f29",rim:"#ffdb46"},{name:"Velvet plume",points:9,tier:1,low:"#3c1d93",tint:"#9662f8",rim:"#edbeff"},{name:"Heartvine",points:18,tier:2,low:"#ab0946",tint:"#ff589f",rim:"#ffe1d6"},{name:"Moonsail",points:21,tier:2,low:"#228ca6",tint:"#abfff2",rim:"#fffef3"},{name:"Firewheel",points:23,tier:2,low:"#8d0937",tint:"#ff3629",rim:"#ffbd32"},{name:"Dusk moth",points:45,tier:3,low:"#180b50",tint:"#9749ff",rim:"#54fff7"},{name:"Cloud harp",points:50,tier:3,low:"#2647bc",tint:"#59caff",rim:"#f2ffff"},{name:"Prism iris",points:24,tier:2,low:"#291c98",tint:"#46dfff",rim:"#f2fcff"},{name:"Silk lantern",points:25,tier:2,low:"#920954",tint:"#ff8298",rim:"#ffec94"},{name:"Coral crown",points:26,tier:2,low:"#a60c27",tint:"#ff633d",rim:"#ffe68f"},{name:"Star geode",points:55,tier:3,low:"#301062",tint:"#9872ff",rim:"#86fff6"},{name:"Cloud koi",points:60,tier:3,low:"#bd1850",tint:"#fff1dd",rim:"#ffaa36"},{name:"Sun nautilus",points:65,tier:3,low:"#aa3d00",tint:"#ffbf31",rim:"#fffac7"},{name:"Rain parasol",points:70,tier:3,low:"#092578",tint:"#06ded7",rim:"#aaffee"},{name:"Pearl cradle",points:75,tier:3,low:"#652076",tint:"#ffb9cf",rim:"#bafaff"},{name:"Phoenix bud",points:80,tier:3,low:"#370957",tint:"#ff3517",rim:"#ffcd38"},{name:"Dew tulip",points:32,tier:2,low:"#7c1236",tint:"#ff9e33",rim:"#fff7bd"},{name:"Prism cup",points:32,tier:2,low:"#411b86",tint:"#6cbcfa",rim:"#ffcdfa"},{name:"Silk star",points:32,tier:2,low:"#8b2059",tint:"#ff5990",rim:"#c9fff0"},{name:"Echo orchid",points:32,tier:2,low:"#510491",tint:"#c184ff",rim:"#ffdef5"},{name:"Sail lily",points:32,tier:2,low:"#045b7b",tint:"#1edda5",rim:"#fff197"},{name:"Charm bells",points:32,tier:2,low:"#91315b",tint:"#ffac59",rim:"#ffdafa"}],Jt={tulip:25,prism:26,air:27,echo:28,glide:29,chime:30},Ol=d=>d>=Jt.tulip&&d<=Jt.chime,od=6,Ki=8,sd=[];function na(d){return d&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&Number.isFinite(d.z)}function id(d){if(!d||typeof d.id!="string"||!Number.isInteger(d.kind)||!uo[d.kind]||!Number.isInteger(d.gene)||d.gene<0||d.gene>4294967295||typeof d.awarded!="boolean")return!1;if(!d.at)return!0;let e=d.at.pin;return na(d.at)&&(!e||Number.isInteger(e.i)&&Number.isInteger(e.j)&&Number.isInteger(e.mesh)&&Number.isInteger(e.face)&&e.mesh>=0&&e.face>=0&&Number.isFinite(e.u)&&Number.isFinite(e.v))}function ph(d){return d.pin?mt(d.pin.i,d.pin.j):mt(We(d.x),We(d.z))}var ra=class{plots=[];sites=new Map;home=0;trail;picked=new Map;planted=new Map;bag=[];discoveries=new Set;points=0;completed=0;nectarFlowers=0;get nectar(){return this.completed+this.nectarFlowers}store;constructor(e,t){if(this.store=t,!!e){if(Array.isArray(e.plots))for(let o of e.plots)na(o)&&Number.isFinite(o.yaw)&&this.register(o,o.filled===!0);else e.plot&&na(e.plot)&&Number.isFinite(e.plot.yaw)&&this.register(e.plot,!1);if(this.home=e.home&&this.plots[e.home-1]?e.home:this.plots.length,this.plot&&e.trail&&na(e.trail)&&Number.isFinite(e.trail.yaw)&&Number.isFinite(e.trail.pitch)&&Number.isFinite(e.trail.facing)&&(this.trail=e.trail),!!Array.isArray(e.plants))for(let o of e.plants)!id(o)||this.picked.has(o.id)||(o.sap!==void 0&&(!Array.isArray(o.sap)||o.sap.length!==3||!o.sap.every(s=>Number.isFinite(s)&&s>=0&&s<=16))&&delete o.sap,this.picked.set(o.id,o),o.awarded&&this.credit(o.kind),o.at?this.root(o,o.at):this.bag.push(o))}}get plot(){return this.plots[this.home-1]}get canExpand(){return this.plots.at(-1)?.filled===!0}register({x:e,y:t,z:o,yaw:s},i){let r={x:e,y:t,z:o,yaw:s,filled:i,count:0,order:this.plots.length+1};this.plots.push(r),i&&this.completed++;let n=mt(We(e),We(o)),a=this.sites.get(n);return a?a.push(r):this.sites.set(n,[r]),r}plotsInCell(e,t){return this.sites.get(mt(e,t))??sd}plotAt(e,t,o=Ot){if(!this.plots.length)return;let s=this.plot,i=o*o;if(s&&(e-s.x)**2+(t-s.z)**2<=i)return s;if(this.plots.length===1)return;let r=We(e+o),n=We(t+o);for(let a=We(e-o);a<=r;a++)for(let l=We(t-o);l<=n;l++)for(let h of this.plotsInCell(a,l))if((e-h.x)**2+(t-h.z)**2<=i)return h}gardenOf(e){return e.pin?.mesh===0?this.plotAt(e.x,e.z):void 0}occupy(e){++e.count===Ki&&!e.filled&&(e.filled=!0,this.completed++)}onSite(e,t){let o=0,s=We(e+Ot),i=We(t+Ot);for(let r=We(e-Ot);r<=s;r++)for(let n=We(t-Ot);n<=i;n++){let a=this.planted.get(mt(r,n));if(a)for(let l of a){let h=l.at;h.pin?.mesh===0&&(h.x-e)**2+(h.z-t)**2<=Ot**2&&o++}}return o}grow(e){if(this.plots.length&&!this.canExpand)return;let t=this.onSite(e.x,e.z);if(t>Ki)return;let o=this.register(e,t===Ki);return o.count=t,this.home=o.order,this.save(),o}visit(e){this.home!==e.order&&(this.home=e.order,this.save())}credit(e){this.discoveries.add(e),this.points+=uo[e].points,Ol(e)&&this.nectarFlowers++}root(e,t,o=this.gardenOf(t)){e.at=t,o&&this.occupy(o);let s=ph(t),i=this.planted.get(s);i||this.planted.set(s,i=new Set),i.add(e)}save(){let e=this.bag.slice();for(let o of this.planted.values())for(let s of o)e.push(s);let t=this.plots.map(({x:o,y:s,z:i,yaw:r,filled:n})=>({x:o,y:s,z:i,yaw:r,filled:n}));this.store({plots:t,home:this.home,trail:this.trail,plants:e})}pick(e){if(this.bag.length>=od)return!1;let t=this.picked.get(e.id);if(t){if(!t.at)return!1;let o=this.gardenOf(t.at);o&&o.count--;let s=ph(t.at),i=this.planted.get(s);i.delete(t),i.size||this.planted.delete(s),t.at=void 0}else{let{id:o,kind:s,gene:i,sap:r}=e;t={id:o,kind:s,gene:i,awarded:!1},r&&(t.sap=r),this.picked.set(o,t)}return this.bag.unshift(t),this.save(),!0}cycle(){this.bag.length<2||(this.bag.push(this.bag.shift()),this.save())}plant(e){let t=this.gardenOf(e);if(t&&t.count>=Ki)return;let o=this.bag.shift();if(!o)return;this.root(o,e,t);let s=!o.awarded&&!!t;return s&&(o.awarded=!0,this.credit(o.kind)),this.save(),s?uo[o.kind].points:0}};import{MathUtils as aa,Triangle as nd,Vector3 as Do}from"../three/three.module.js";var{abs:Vo,cos:Xl,min:la,max:Gn,sin:Zi}=Math,mh=new Do(0,-1,0),Kl=new Do,Zl=new Do,Jl=new Do,Ke=new Do,mi=new Do,ca=new Do,vh=.66,bh=.87,rd={common:[7,3,7,0,6],uncommon:[9,10,2,9,4],rare:11},ad={common:[1,0,3,1,6],uncommon:[8,2,8,4],rare:12},ld={common:[6,0,1,3,6],uncommon:[4,10,2,8],rare:13};function cd(d,e,t,o,s){let i=d>.48?rd:e<8?ad:ld,r=o>>>16;if(s&&r<650){if(d>.9)return 14;if(e>22)return 15}if(r<3932)return i.rare;let n=(o&3)===0?o>>>2:t,a=n%100<32?i.uncommon:i.common;return a[(n>>>8)%a.length]}function yh(d,e,t,o){return Vo(Wt(d,e+.52,t)-o)<.36&&Vo(Wt(d,e-.52,t)-o)<.36&&Vo(Wt(d,e,t+.52)-o)<.36&&Vo(Wt(d,e,t-.52)-o)<.36}var gh=new WeakMap;function $l(d,e){let{seed:t}=d,o=gh.get(e);if(o)return o;let{x:s,z:i,wood:r,perch:n,site:a}=e,l=mt(s/le,i/le)+":",h=De(t^4665682,s/le,i/le),c=[],f=(T,N,Z,H=0)=>{c.push({id:l+T,kind:N,gene:De(h,T,s+7*i),mesh:H,vertex:Z})},u=a==="crystal"?16:a==="ribbon"?17:a==="amber"?18:0,p=a==="bells"?22:a==="pearl"?23:a==="lantern"?24:0;u?(f(-33,u,js(-1.7,6.2)),n>=0&&f(-34,u+3,n,1)):p?(f(-36,p-6,js(-1.7,6.2)),n>=0&&f(-37,p,n,1)):n>=0&&f(-1,a==="drift"?12:5,n,1);let m=!s&&!i,v=s===2*le&&!i;if(m||v){let T=v?[[1.78,7.46,0],[-1.85,5.48,1],[-2.66,5.12,2],[2.71,3.68,3],[3.48,3.39,1],[-3.61,1.53,4],[-3.23,2.26,2],[-2.72,1.42,0],[1.14,-1.76,2],[1.92,-2.12,3],[-4.28,3.7,3],[3.5,7.5,4],[-3.68,7.89,0],[-4.21,7.22,0],[-4.38,6.78,2],[3.5,1.7,9],[4.4,1.6,7],[3.2,.6,10],[-1.72,-1.4,11]]:[[1.02,6,0],[1.87,5.7,1],[-1.85,4.65,2],[-2.39,5.46,3],[-2.69,4.22,0],[2.17,2.75,1],[2.69,2.07,4],[3.52,2.04,0],[-2.45,8.29,0],[-3.29,8.79,2],[2.81,9.22,3],[3.22,8.36,1],[-1.37,-6.1,4],[1.67,-7,3],[2.1,-7.8,2],[-3.7,3.1,6],[-4.5,3.6,8],[.2,-7.7,12]];for(let N=0;N<T.length;N++){let[Z,H,D]=T[N];f(-2-N,D,js(Z,H))}}let b=v?[14,-.86,-10.2]:!s&&i===-le?[13,1.45,4]:!s&&i===-3*le?[15,0,4]:void 0;b&&f(-32,b[0],js(b[1],b[2]));let y=De(h,713,911),x=((y&4095)/4095-.5)*24,g=((y>>>12&4095)/4095-.5)*24,k=!a&&!m&&!v&&!b&&y>>>31===0,w=De(h,397,641),S=((w&4095)/4095-.5)*10,U=((w>>>12&4095)/4095-.5)*22,G=!a&&!m&&!v&&!b&&w>>>24<42,C=r?22:13;for(let T=0;T<C;T++){let N=De(h,T,432),Z=De(h,T,113),H=((N&65535)/65535-.5)*27.5,D=((N>>>16)/65535-.5)*27.5,oe=r?3+(N&1):2+(N&1);for(let ae=0;ae<oe;ae++){let ve=T*4+ae,ce=De(N,ae,239),se=ae*2.4+N%483*.013,I=ae?.83+.21*ae:0,P=H+Xl(se)*I,z=D+Zi(se)*I;if(m&&Vo(P)<8&&z>-10&&z<10.5||v&&Vo(P)<5.6&&z>-3&&z<9.1||b&&(P-b[1])**2+(z-b[2])**2<1.8||(u||p)&&(P+1.7)**2+(z-6.2)**2<2.56)continue;let M=os(t,s+P,i+z),B=Wt(d,s+P,i+z,M);if(Vo(Wt(d,s+P+.42,i+z)-B)>.38||Vo(Wt(d,s+P,i+z+.42)-B)>.38)continue;let L=cd(M,B,Z,ce,ae===0);f(ve,L,js(P,z)),k&&(P-x)**2+(z-g)**2<3.24&&(k=!1),G&&(P-S)**2+(z-U)**2<3.24&&(G=!1)}}if(k){let T=s+x,N=i+g,Z=os(t,T,N),H=Wt(d,T,N,Z);if(yh(d,T,N,H)){let D=Z>.48?17:H<10?18:16;f(-35,D+((y>>>24&7)===0?3:0),js(x,g)),G&&(x-S)**2+(g-U)**2<3.24&&(G=!1)}}if(G){let T=s+S,N=i+U,Z=os(t,T,N),H=Wt(d,T,N,Z);if(yh(d,T,N,H)){let D=Z>.48?22:H<10?23:24;f(-38,D,js(S,U))}}return gh.set(e,c),c}function kh(d,e){let t=d.mesh.geometry,o=t.getAttribute("position"),s=t.index.array;return e+2>=s.length?!1:(Kl.fromBufferAttribute(o,s[e]),Zl.fromBufferAttribute(o,s[e+1]),Jl.fromBufferAttribute(o,s[e+2]),!0)}function hd(d,e,t,o){let{x:s,y:i,z:r}=o,n={x:s,y:i,z:r};if(e.kind==="cast"||e.kind==="bloom")return n;let a=e.x/le,l=e.z/le,h=d.cells.get(mt(a,l)).surfaces.indexOf(e);return Ke.copy(o).sub(d.origin).sub(e.mesh.position),kh(e,t)&&nd.getBarycoord(Ke,Kl,Zl,Jl,mi)&&(n.pin={i:a,j:l,mesh:h,face:t,u:mi.y,v:mi.z}),n}function Yl(d,e,t,o=e.cells.get(mt(d.i,d.j))){let s=o?.surfaces[d.mesh];return!s||!kh(s,d.face)?!1:(t.copy(Kl).multiplyScalar(1-d.u-d.v).addScaledVector(Zl,d.u).addScaledVector(Jl,d.v).add(s.mesh.position).add(e.origin),!0)}function xh(d,e){ca.copy(d.local),ca.y+=.85,mi.subVectors(e,d.world.origin).sub(ca),mi.y+=.34;let t=mi.length();return t<.38?!0:(d.world.shore.cast(ca,mi.multiplyScalar(1/t),t-.16,"solid"),!d.world.shore.target)}var Hl=class{at=new Do;flower;scale=1;yaw=0;growth=1};function wh(d,e,t,o,s){let i=d.x-e,r=d.z-o,n=d.y-t,a=Gn(0,1-(i*i+r*r+n*n)/2.56),l=s*a*a*a;d.x+=i*l,d.z+=r*l}var ha=class{constructor(e){this.springs=e}springs;onPour=new WeakMap;visible=[];count=0;mount;face=0;blooms=new Map;splash=new Do;spot=new Do;normal=new Do(0,1,0);closest=new Do;carried;swimmers=[];focus;high=!1;room=!1;site;get inBed(){return!!this.site}get full(){return!!this.site&&this.site.count>=Ki}rooted(e,t,o){let s=e.pin;if(s&&Yl(s,o,Ke,t))return;let i=this.onPour.get(e);if(!i||i.revision!==o.revision){let{origin:r,shore:n}=o;Ke.set(e.x-r.x,e.y+1.35,e.z-r.z),n.cast(Ke,mh,100,"solid"),i={y:n.target?n.point.y:o.groundAt(e.x,e.z),revision:o.revision},this.onPour.set(e,i)}Ke.set(e.x,i.y,e.z)}include(e,t,o=1){let{feet:s}=e,i=(Ke.x-s.x)**2+(Ke.z-s.z)**2,r=uo[t.kind].tier,n=r===3?54:r===2?38:31;if(i>=n*n)return;let a=this.visible[this.count]??=new Hl;this.count++,a.at.copy(Ke),a.flower=t;let l=t.kind,h=l>=14&&l<=17||l===20||l===21||l===23;a.yaw=h?((t.gene&1023)-512)*.00112:(t.gene&1023)*.006135923;let c=r===3?1.08:.81+.32*(t.gene>>>24)/255;if(i<400&&e.world.floats.size&&!("at"in t)){let f=e.world.afloat(Ke.x,Ke.z,Ke.y)-Ke.y;if(f>0){let u=1-aa.smoothstep(i,289,400),p=aa.smoothstep(f,0,.19)*u;c*=1-.34*p,a.at.y+=f*u-.13*p,wh(a.at,s.x,s.y,s.z,p);for(let m of this.swimmers)wh(a.at,m.x,m.y,m.z,1.45*p*m.swim)}}a.scale=c*(1-aa.smoothstep(i,(n-6)**2,n*n)),a.growth="mesh"in t?this.springs.growth(Ke):o}update(e,t){let{world:o,feet:s,journal:{collection:i,land:r},motion:n,controls:a}=e;this.count=0;for(let[f,u]of o.cells){if(Vo(u.x-s.x)>73||Vo(u.z-s.z)>73)continue;for(let m of $l(r,u)){if(i.picked.has(m.id))continue;let{mesh:v}=u.surfaces[m.mesh];Ke.fromBufferAttribute(v.geometry.getAttribute("position"),m.vertex),Ke.add(v.position).add(o.origin),!(!m.mesh&&o.rootedAt(Ke.x,Ke.z))&&this.include(e,m)}let p=i.planted.get(f);if(p)for(let m of p)this.rooted(m.at,u,o),this.include(e,m)}for(let f of this.springs.seedlings)f.growth<=0||i.picked.has(f.id)||(Ke.set(f.x,f.y,f.z),this.include(e,f,f.growth));if(this.mount=this.focus=void 0,this.site=void 0,this.high=this.room=!1,!t||!n.grounded||n.sliding)return;let l=Zi(a.yaw),h=-Xl(a.yaw);i.bag.length&&(this.aim(e,l,h,.54),!this.room&&this.site&&!this.full&&this.aim(e,l,h,-.38));let c=1/0;for(let f=0;f<this.count;f++){let{at:u,flower:p}=this.visible[f],m=u.x-s.x,v=u.y-s.y,b=u.z-s.z,y=m*m+b*b;if(!e.journal.awakened&&!("at"in p)||(p.kind===5&&y<83&&v>1.5&&l*m+h*b>-.5&&(this.high=!0),Vo(v)>1.17||y>4.25||y+v*v>4.75||this.visible[f].growth<1))continue;let x=y+1.28*v*v-1.17*(l*m+h*b);x>=c||!xh(e,u)||(this.focus=p,this.closest.copy(u),c=x)}}aim(e,t,o,s){let{local:i,world:{origin:r,shore:n},journal:{collection:a}}=e;if(Ke.set(i.x+t*1.46-o*s,i.y+1.03,i.z+o*1.46+t*s),n.cast(Ke,mh,2.55,"solid"),!n.target)return;Ke.addVectors(n.point,r);let l=n.target.kind==="bed"?a.plotAt(Ke.x,Ke.z):void 0;if(!(this.site&&this.site!==l)&&(this.site=l,this.mount=n.target,this.face=n.triangle,this.spot.copy(Ke),this.normal.copy(n.normal),!(this.full||this.normal.y<=.53))){for(let h=0;h<this.count;h++){let{at:c}=this.visible[h];if(Vo(c.y-Ke.y)<.81&&(c.x-Ke.x)**2+(c.z-Ke.z)**2<vh*vh)return}this.room=xh(e,this.spot)}}get hasSpot(){return this.mount!==void 0}gather(e,t,o,s){this.carried={id:e,from:t.clone(),growth:o,time:s}}reset(){this.carried=void 0,this.blooms.clear(),this.focus=void 0}uproot(e){this.blooms.delete(e)}nearest(e,t,o,s){let{world:i,journal:{collection:r}}=e,n=o?1/0:1.35**2,a;for(let[l,h]of i.cells){let c=r.planted.get(l);if(c)for(let f of c){let u=f.at;if(f===s||u.pin?.mesh!==0||o&&r.plotAt(u.x,u.z)!==o||!Yl(u.pin,i,Ke,h))continue;let p=t.distanceToSquared(Ke);p<=n&&(a=f,n=p)}}return a}feed(e,t,o,s,i,r){let n=this.nearest(e,this.splash.set(o,s,i));if(!n)return;let a=n.sap;if(n.sap=[r.r,r.g,r.b],e.journal.collection.save(),!e.reduced){let l=e.time+t.run(e,n,this.splash),h=this.blooms.get(n)?.planted??-1/0;this.blooms.set(n,{planted:h,drinking:l,before:a})}e.sound.cue("bloom",.42)}plant(e,t,o){let s=hd(e.world,this.mount,this.face,this.spot),i=e.journal.collection.plant(s);if(i!==void 0&&!e.reduced&&(this.blooms.set(t,{planted:e.time,drinking:-1/0}),this.site&&this.site.count>1)){let r=this.nearest(e,this.spot,this.site,t);r&&o.run(e,t,r)}return i}draw(e,t){let{world:{origin:o},motion:s,local:i,journal:{collection:{bag:r}},time:n}=t;if(e.begin(t.camera),this.blooms.size)for(let[a,l]of this.blooms)(t.reduced||n>Gn(l.planted+2.45,l.drinking+1.95))&&this.blooms.delete(a);for(let a=0;a<this.count;a++){let{at:l,flower:h,scale:c,yaw:f,growth:u}=this.visible[a],p=this.blooms.size?this.blooms.get(h):void 0,m=p?n-p.planted:1/0,v=h===this.focus?1:Gn(0,1-m*.59),b=la(u,.045+m/(1.86+.53*(h.gene&255)/255)),y=p?la(1.3,(n-p.drinking)*.72):1.3;e.add(h,l.x-o.x,l.y-.047,l.z-o.z,c,f,v,!1,b,y,p?.before)}for(let a of this.springs.places.values())!a.offering||a.distance>38||e.add(a.flower,a.site.x-o.x,a.giftY,a.site.z-o.z,bh,0,a.distance<12?.76:0,!0,Gn(.045,a.shoot));if(this.carried&&(t.reduced||r[0]?.id!==this.carried.id||n-this.carried.time>=1.32)&&(this.carried=void 0),r.length&&t.controls.active&&!t.studio.enabled){let a=Zi(s.heading),l=Xl(s.heading),h=t.reduced?0:.026*Zi(2.07*n)+s.pace*.05*Zi(s.stride);for(let c=0;c<la(3,r.length);c++){let f=r[c],u=c===2?.26:c===1?.47:.38,p=.12+c*.048;Ke.set(i.x+l*u-a*p,i.y+.35+h-.16*s.slide,i.z+a*u+l*p);let m=0,v=0,b=c?.38:.61,y=1;if(!c&&this.carried){let x=n-this.carried.time,g=aa.smoothstep(x,0,1.32);m=Zi(Math.PI*g),v=(1-g)*(2*Math.PI+Math.atan2(a,l)),b+=(1-g)*(bh-b)+.2*m,y=Gn(.045,la(1,this.carried.growth+2.4*x)),Ke.lerp(this.splash.subVectors(this.carried.from,o),1-g),Ke.x+=.79*l*m,Ke.z+=.79*a*m,Ke.y+=1.54*m}e.add(f,Ke.x,Ke.y,Ke.z,b*(uo[f.kind].tier===3?.75:1),-s.heading+c*1.91+v,c?.12:.54+.43*m,!0,y)}}e.end()}};var{sin:o4,cos:s4,abs:i4,max:n4,PI:ud}=Math,r4=ud*2;var dd=4,a4=new fd;function zh(){return{uRunnerCount:{value:0},uRunners:{value:new Float32Array(12*dd)}}}import{BufferAttribute as Fd,CylinderGeometry as F4,DoubleSide as Id,Group as Ql,InstancedBufferAttribute as Ld,InstancedBufferGeometry as Rd,Mesh as Ih,PlaneGeometry as Cd,ShaderMaterial as Lh,SphereGeometry as ec,TorusGeometry as qd,Vector3 as fa}from"../three/three.module.js";import{BufferAttribute as pd,BufferGeometry as md,Float32BufferAttribute as h4,InstancedBufferAttribute as f4,InterleavedBuffer as u4,InterleavedBufferAttribute as d4,MathUtils as p4,TriangleFanDrawMode as m4,TriangleStripDrawMode as v4,TrianglesDrawMode as b4,Vector3 as y4}from"../three/three.module.js";function Sh(d,e=!1){let t=d[0].index!==null,o=new Set(Object.keys(d[0].attributes)),s=new Set(Object.keys(d[0].morphAttributes)),i={},r={},n=d[0].morphTargetsRelative,a=new md;a.morphTargetsRelative=n;let l=0;for(let h=0;h<d.length;++h){let c=d[h],f=0,u=0;if(t!==(c.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in c.attributes){if(!o.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;i[p]===void 0&&(i[p]=[]),i[p].push(c.attributes[p]),f++}if(f!==o.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(n!==c.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in c.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(c.morphAttributes[p].length!==d[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(c.morphAttributes[p]),u++}if(u!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=c.index.count;else if(c.attributes.position!==void 0)p=c.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;a.addGroup(l,p,h),l+=p}}if(t){let h=0,c=[];for(let f=0;f<d.length;++f){let u=d[f].index;for(let p=0;p<u.count;++p)c.push(u.getX(p)+h);h+=d[f].attributes.position.count}a.setIndex(c)}for(let h in i){let c=Mh(i[h]);if(!c)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;a.setAttribute(h,c)}for(let h in r){let c=r[h][0].length;if(c!==0){a.morphAttributes=a.morphAttributes||{},a.morphAttributes[h]=[];for(let f=0;f<c;++f){let u=[];for(let m=0;m<r[h].length;++m)u.push(r[h][m][f]);let p=Mh(u);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;a.morphAttributes[h].push(p)}}}return a}function Mh(d){let e,t,o,s=-1,i=0;for(let l=0;l<d.length;++l){let h=d[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(o===void 0&&(o=h.normalized),o!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;i+=h.count*t}let r=new e(i),n=new pd(r,t,o),a=0;for(let l=0;l<d.length;++l){let h=d[l];if(h.isInterleavedBufferAttribute){let c=a/t;for(let f=0,u=h.count;f<u;f++)for(let p=0;p<t;p++){let m=h.getComponent(f,p);n.setComponent(f+c,p,m)}}else r.set(h.array,a);a+=h.count*t}return s!==void 0&&(n.gpuType=s),n}import{BufferAttribute as Wn,BufferGeometry as yd,CatmullRomCurve3 as gd,Color as Th,CylinderGeometry as z4,DoubleSide as xd,Euler as wd,Matrix4 as kd,Mesh as zd,Quaternion as Md,ShaderMaterial as Sd,SphereGeometry as Ad,TubeGeometry as Pd,Vector3 as Nn}from"../three/three.module.js";var Ah=`attribute vec4 renk;
varying vec3 vPos, vNormal, vYer;
varying vec4 vRenk;
void main() {
mat4 m = modelMatrix;
#ifdef USE_INSTANCING
m = m*instanceMatrix;
#endif
vec4 q = m*vec4(position,1.);
vPos = q.xyz; vYer = position; vRenk = renk;
vNormal = mat3(m)*normal;
gl_Position = projectionMatrix*viewMatrix*q;
}
`;var Ph=`uniform vec3 uTon;
uniform float uParla;
uniform float uOrt;
uniform float uPuruz;
varying vec3 vPos, vNormal, vYer;
varying vec4 vRenk;
void main() {
if (uMirror>.5 && vPos.y<uLevel-.05) discard;
vec3 v = normalize(cameraPosition-vPos), n = normalize(vNormal);
if (dot(n,v)<0.) n = -n;
vec4 a = n4(vYer.xy*3.1+vYer.z), b = n4(vYer.zy*7.3+vYer.x*2.);
vec3 dye = vRenk.rgb*uTon*(1.+uPuruz*(.8*a.x+.7*b.y)+.05*a.z);
if (uPuruz>.2) dye = mix(dye,dye*2.1+.03,smoothstep(.62,.72,b.x)*.5);
float sun = sunlit(vPos,n), rim = sq(1.-sat(dot(n,v)));
vec3 color = litVarnish(dye,n,v,vPos,vRenk.a,a.y+vYer.y,.4+.6*sun);
color += dye*(.1+uParla)+sqrt(max(dye,0.))*rim*(.16+.5*uParla);
float alpha = uOrt<1. ? sat(uOrt+.75*rim) : 1.;
gl_FragColor = vec4(haze(color,vPos,v),alpha);
}
`;var St=class{p=[];n=[];c=[];ekle(e,t,o=.6,s=[0,0,0],i=[0,0,0],r=1){let n=typeof r=="number"?[r,r,r]:r,a=new kd().compose(new Nn(...s),new Md().setFromEuler(new wd(...i)),new Nn(...n)),l=e.index?e.toNonIndexed():e.clone(),h=typeof t=="string"?new Th(t):null,c=l.getAttribute("position"),f=[];for(let u=0;u<c.count;u++){let p=h??t(c.getX(u),c.getY(u),c.getZ(u));f.push(p.r,p.g,p.b,o)}return l.applyMatrix4(a),this.p.push(...l.getAttribute("position").array),this.n.push(...l.getAttribute("normal").array),this.c.push(...f),this}top(e,t,o,s=1,i=.6,r=18){return this.ekle(new Ad(e,r,Math.round(r*.7)),t,i,o,[0,0,0],s)}boru(e,t,o,s=.5,i=20,r=8,n=0){let a=new gd(e.map(h=>new Nn(...h))),l=new Pd(a,i,t,r);if(n){let h=l.getAttribute("position"),c=new Nn,f=new Nn;for(let u=0;u<=i;u++){a.getPointAt(u/i,f);for(let p=0;p<=r;p++){let m=u*(r+1)+p;c.fromBufferAttribute(h,m).sub(f).multiplyScalar(1-n*u/i).add(f),h.setXYZ(m,c.x,c.y,c.z)}}}return this.ekle(l,o,s)}geometri(){let e=new yd,t=this.p.length/3;e.setAttribute("position",new Wn(Float32Array.from(this.p),3)),e.setAttribute("normal",new Wn(Float32Array.from(this.n),3)),e.setAttribute("renk",new Wn(Float32Array.from(this.c),4));let o=new Float32Array(4*t);for(let s=0;s<t;s++)o[4*s]=2;return e.setAttribute("ink",new Wn(o,4)),e.setAttribute("uv",new Wn(new Float32Array(2*t),2)),e}},Js=class{constructor(e,t){this.uniforms=e;this.lighting=t}uniforms;lighting;esya(e,{parla:t=0,ort:o=1,puruz:s=0,golge:i=!0}={}){let r={uTon:{value:new Th(1,1,1)},uParla:{value:t},uOrt:{value:o},uPuruz:{value:s}},n=new zd(e instanceof St?e.geometri():e,new Sd({uniforms:{...this.uniforms,...r},side:xd,vertexShader:Ah,fragmentShader:this.lighting+Ph,transparent:o<1,depthWrite:o>=1}));return n.frustumCulled=!1,o<1?(n.layers.set(2),n.renderOrder=7):i&&n.layers.enable(1),{mesh:n,u:r}}};var Bh=`uniform float uTime, uRuzgar;
attribute float kat;
attribute float bolum;
varying vec3 vPos, vNormal, vYer;
varying float vKat, vBolum;
void main() {
float len = bolum>1.5 ? .05 : bolum>.5 ? .135 : .085;
vec3 droop = vec3(.35*sin(uTime*3.+position.x*5.)*uRuzgar,-.42,-.55-uRuzgar);
vec3 q = position+normal*len*kat+droop*len*kat*kat;
vYer = position; vKat = kat; vBolum = bolum;
vec4 w = modelMatrix*vec4(q,1.);
vPos = w.xyz; vNormal = mat3(modelMatrix)*normal;
gl_Position = projectionMatrix*viewMatrix*w;
}
`;var Fh=`uniform vec3 uPolenRenk;
uniform float uPolenVar;
varying vec3 vPos, vNormal, vYer;
varying float vKat, vBolum;
float karma(vec3 p) { p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
void main() {
if (uMirror>.5 && vPos.y<uLevel-.05) discard;
vec3 yon = normalize(vYer-(vBolum>1.5 ? vec3(0.,.08,.42) : vBolum>.5 ? vec3(0.) : vec3(0.,-.03,-.5)));
vec3 h = floor(yon*46.);
float kil = karma(h+vBolum*17.);
float ic = length(fract(yon*46.)-.5);
if (vKat>.02 && (kil<.12+.55*vKat || ic>.62*(1.08-vKat))) discard;
vec3 v = normalize(cameraPosition-vPos), n = normalize(vNormal);
float serit = vBolum<.5 ? smoothstep(-.12,.12,sin(17.*(vYer.z+.5)+1.1)) : vBolum<1.5 ? smoothstep(-.1,.02,vYer.z+.04*sin(9.*vYer.x)) : .82;
vec3 bal = mix(vec3(1.02,.45,.035),vec3(1.2,.72,.16),kil), koyu = vec3(.05,.022,.045);
vec3 dye = mix(koyu,bal,serit);
if (vBolum<.5) dye = mix(dye,vec3(1.1,1.02,.9),smoothstep(-.78,-.86,vYer.z));
if (vBolum>1.5) dye = mix(dye,vec3(1.12,.86,.5),smoothstep(.56,.66,vYer.z));
float tane = step(.74-.3*uPolenVar,karma(floor(yon*17.)+5.))*step(length(fract(yon*17.)-.5),.36);
float alt = smoothstep(.35,-.2,yon.y)*(vBolum>1.5 ? .5 : 1.);
float polen = uPolenVar*tane*alt*step(.3,vKat);
dye = mix(dye*(.42+.58*vKat),uPolenRenk*1.15,polen);
float sun = sunlit(vPos,n), rim = sq(1.-sat(dot(n,v)));
vec3 color = litVarnish(dye,n,v,vPos,.16,.3,.45+.55*sun);
color += dye*(.16+.5*rim)+vec3(1.,.72,.4)*rim*rim*.35*vKat+uPolenRenk*polen*.35;
gl_FragColor = vec4(haze(color,vPos,v),uMirror);
}
`;var{sin:jn,cos:Dd,PI:_n,min:tc,max:oc,exp:On,hypot:Vd,atan2:sc}=Math,ic=13,ua=class{root=new Ql;govde=new Ql;kanat=[];polen={renk:{value:new fa(1,.6,.1)},miktar:{value:0}};polenHedef=0;yer=new fa(-64,4,8);eski=new fa;yol;bekle;bak;yon=0;egim=0;neseli=10;ruzgar={value:0};tasi=new Ql;constructor(e,t){let o=[[new ec(1,30,22),0,[0,-.03,-.5],[.35,.33,.47]],[new ec(1,28,20),1,[0,0,0],[.33,.31,.34]],[new ec(1,26,18),2,[0,.08,.42],[.3,.28,.25]]],s=Sh(o.map(([f,u,p,m])=>(f.scale(m[0],m[1],m[2]),f.computeVertexNormals(),f.translate(p[0],p[1],p[2]),f.setAttribute("bolum",new Fd(new Float32Array(f.getAttribute("position").count).fill(u),1)),f))),i=new Rd;i.setIndex(s.index);for(let[f,u]of Object.entries(s.attributes))i.setAttribute(f,u);i.setAttribute("kat",new Ld(Float32Array.from({length:ic},(f,u)=>u/(ic-1)),1)),i.instanceCount=ic;let r=new Ih(i,new Lh({uniforms:{...e,uRuzgar:this.ruzgar,uPolenRenk:this.polen.renk,uPolenVar:this.polen.miktar},vertexShader:Bh,fragmentShader:t+Fh}));r.frustumCulled=!1;let n=new Js(e,t),a=new St;for(let f of[-1,1]){a.top(.098,"#150a18",[f*.165,.13,.6],[.8,1.18,.7],1.5,20).top(.03,"#ffffff",[f*.15,.185,.668],1,.2,10).top(.014,"#ffffff",[f*.185,.1,.668],1,.2,8),a.top(.052,"#ff7a86",[f*.235,.005,.575],[1,.6,.6],.3,12),a.boru([[f*.08,.3,.5],[f*.13,.47,.6],[f*.2,.55,.74]],.016,"#2a1226",.6,14,7).top(.036,"#ffb52e",[f*.2,.555,.745],1,.6,10);for(let u=0;u<3;u++)a.boru([[f*.17,-.2,.12-.2*u],[f*.32,-.3,.13-.24*u],[f*.27,-.47,.1-.26*u]],.026,"#24101f",.7,10,7,.35)}a.ekle(new qd(.052,.011,8,18,_n),"#3a1420",.6,[0,.028,.672],[.1,0,_n]);let l=n.esya(a).mesh,h=n.esya(new St().top(.075,"#ffffff",[-.29,-.43,-.36],[.8,1,.9],.3,12).top(.075,"#ffffff",[.29,-.43,-.36],[.8,1,.9],.3,12));this.sepet=h;let c=new Lh({uniforms:{uTime:e.uTime},transparent:!0,depthWrite:!1,side:Id,vertexShader:"varying vec2 v; varying vec3 q; void main() { v=uv; vec3 p=position; p.z+=.05*sin(3.1*uv.x); vec4 w=modelViewMatrix*vec4(p,1.); q=w.xyz; gl_Position=projectionMatrix*w; }",fragmentShader:`varying vec2 v; varying vec3 q; uniform float uTime;
        void main() { vec2 p=vec2(v.x,2.*v.y-1.); float w=pow(max(0.,sin(3.1416*pow(p.x,.72))),.62)*(.62+.38*p.x); float d=abs(p.y)-w; if (d>0.) discard;
          float aa=fwidth(p.y)*1.5; float kenar=smoothstep(-.1-aa,-.03,d); float damar=0.;
          for (int i=0;i<4;i++) { float f=(float(i)-1.5)*.48*p.x; damar=max(damar,1.-smoothstep(.0,.03+aa,abs(p.y-f*(1.-.25*p.x)))); }
          damar=max(damar,(1.-smoothstep(0.,.025,abs(fract(p.x*3.+.3*p.y)-.5)))*.6);
          vec3 zar=.6+.4*cos(vec3(0.,2.1,4.2)+5.*p.x+3.*p.y+.7*uTime);
          vec3 c=mix(vec3(.75,.92,1.)*.7+.35*zar,vec3(1.,.8,.45),.75*max(kenar,damar)); gl_FragColor=vec4(c,.2+.6*max(kenar,.7*damar)); }`});for(let f of[-1,1])for(let u of[0,1]){let p=new Cd(u?.62:.92,u?.4:.54,14,4);p.translate(u?.31:.46,0,0),f<0&&p.scale(-1,1,1);let m=new Ih(p,c);m.position.set(f*.13,.25,.02-.2*u),m.renderOrder=8,m.layers.set(2),m.frustumCulled=!1,m.userData={s:f,back:u},this.kanat.push(m),this.govde.add(m)}this.govde.add(r,l,h.mesh),this.tasi.position.set(0,-.72,.08),this.govde.add(this.tasi),this.root.add(this.govde)}sepet;sole(e,t){return t.set(this.root.position.x,this.root.position.y+3,this.root.position.z)}uc(e,t=1.1,o){let s=this.yer.clone(),i=s.distanceTo(e),r=s.clone().lerp(e,.5);r.y+=.35+.16*i,this.yol?.bitti?.(),this.yol={from:s,mid:r,to:e.clone(),t:0,sure:t,bitti:o},this.bekle=e.clone()}izle(e){let t=this.yol?.bitti;this.yol=void 0,t?.(),this.bekle=e}yaklas(e){this.yol=void 0,this.yer.set(e.x+.5,e.y+.45,e.z-.3),this.eski.copy(this.yer)}sevin(){this.neseli=0}get ucuyor(){return!!this.yol}poleniYukle(e){e&&(this.polen.renk.value.copy(e),this.sepet.u.uTon.value.setRGB(e.x,e.y,e.z)),this.polenHedef=e?1:0}update(e,t,o,s,i,r,n,a,l,h,c){if(!c)return;let{yer:f,eski:u,yol:p}=this;if(u.copy(f),p){p.t=tc(1,p.t+e/p.sure);let g=p.t*p.t*(3-2*p.t),k=(1-g)*(1-g),w=2*g*(1-g),S=g*g;f.set(k*p.from.x+w*p.mid.x+S*p.to.x,k*p.from.y+w*p.mid.y+S*p.to.y,k*p.from.z+w*p.mid.z+S*p.to.z),p.t>=1&&(this.yol=void 0,p.bitti?.())}else{let g=this.bekle??new fa(o.x+c.x,o.y+1.05,o.z+c.z);f.lerp(g,1-On(-(this.bekle?5:16)*e))}let m=(f.x-u.x)/oc(e,.001),v=(f.z-u.z)/oc(e,.001),b=Vd(m,v),y=this.yon;!this.bekle&&!p?y=_n-s:b>.5?y=sc(m,v):this.bak&&(y=sc(this.bak.x-f.x,this.bak.z-f.z)),this.yon+=sc(jn(y-this.yon),Dd(y-this.yon))*(1-On(-6*e)),this.egim+=(tc(.45,.07*b+.2*a)-this.egim)*(1-On(-6*e)),this.neseli+=e;let x=this.neseli<1.3?this.neseli/1.3:0;this.root.position.set(f.x-c.x,f.y+.05*jn(2.3*t)+.35*jn(_n*x),f.z-c.z),this.root.rotation.set(0,this.yon+2*_n*x*x*(3-2*x),0),this.govde.rotation.set(this.egim,0,.05*jn(1.7*t)),this.ruzgar.value+=(tc(1,b*.12)-this.ruzgar.value)*(1-On(-5*e));for(let g of this.kanat){let{s:k,back:w}=g.userData,S=jn(t*46+w*.7);g.rotation.set(-1.25+.12*w,k*(.35+.25*w),k*(.55+.62*S),"ZYX")}this.polen.miktar.value+=(this.polenHedef-this.polen.miktar.value)*(1-On(-4*e)),this.sepet.mesh.scale.setScalar(oc(.001,this.polen.miktar.value)),this.sepet.mesh.position.set(0,0,0)}};import{BoxGeometry as C2,Color as q2,ConeGeometry as bf,CylinderGeometry as yf,Group as gf,SphereGeometry as kf,Vector3 as ho}from"../three/three.module.js";import{BufferAttribute as Ch,BufferGeometry as Gd,DoubleSide as Rh,DynamicDrawUsage as Wd,InstancedBufferAttribute as Nd,InstancedBufferGeometry as qh,InterleavedBuffer as jd,InterleavedBufferAttribute as rc,Mesh as Dh,PlaneGeometry as _d,ShaderMaterial as ac,Vector3 as $t}from"../three/three.module.js";var da=`attribute vec4 iAt, iFrame, iGait;
attribute vec4 iSurface, iPose;
uniform sampler2D uField;
uniform vec2 uFieldCenter;
uniform float uFieldSpan, uEncoded;
varying vec2 vUV;
varying vec3 vPos;
#ifdef CONTACT
varying vec4 vWeight;
varying vec3 vStep;
#else
attribute vec4 ink, iHead, iLife, iMark, iRig;
attribute vec2 iStain;
varying vec4 vInk, vMark;
flat varying vec2 vStain;
varying vec3 vRest, vNormal, vComb;
varying float vBlink, vWet;
#endif
mat2 pivot(float a) {
float c=cos(a), s=sin(a);
return mat2(c,s,-s,c);
}
float skin(vec2 p) {
float h=textureLod(uField,(p-uFieldCenter)/uFieldSpan+.5,0.).b;
return swell(inkSpace(p),p)+mix(h,(h*255.-128.)*.27/127.,uEncoded);
}
void main() {
mat2 facing=mat2(iFrame.y,-iFrame.x,iFrame.x,iFrame.y);
vec3 p=position;
vUV=uv;
#ifdef CONTACT
vec2 d=facing*(p.xz*vec2(.83,.93)+vec2(0.,-.042))*iAt.w;
vPos=iAt.xyz+vec3(d.x,.026+dot(d,iFrame.zw),d.y);
if (iSurface.x>.5) vPos.y+=skin(vPos.xz);
float weight=(1.-min(.79,iGait.z*2.38))*(1.-iPose.x)*(1.+.12*iPose.y);
vWeight=vec4(weight,iGait.y,iSurface.z,iGait.w);
vStep=vec3(iSurface.w,iGait.x,iSurface.y);
#else
vec3 n=normal;
bool hair=ink.x>=16.;
float part=hair ? ink.x-16. : ink.x, side=ink.y, kind=mod(ink.w,16.);
float tip=step(16.,ink.w);
vInk=vec4(part,side,ink.z,kind);
vMark=vec4(iMark.xyz,hair ? tip : -1.);
vBlink=iHead.w;
vStain=iStain;
vWet=iSurface.y;
vRest=p;
vComb=vec3(.37*p.x,-.91,-.49);
if (hair) {
float lod=smoothstep(4.8,7.5,distance(iAt.xyz+vec3(0.,.55,0.),cameraPosition)/iAt.w);
if (lod>=1.) {
gl_Position=vec4(0.,0.,2.,1.);
return;
}
p-=n*(.107*lod);
float wet=iSurface.y*tip*(1.-smoothstep(.103,.305,p.y));
if (wet>0.) {
vec2 lock=sin(p.xz*vec2(105.,118.)+p.y*vec2(24.,17.)+iMark.y);
p.xz-=.0077*wet*lock;
p.y-=.009*wet;
p-=.0045*wet*n;
n.xz-=.17*wet*lock;
}
float loose=tip*(1.-.88*wet)*iMark.w;
p.x+=loose*.005*sin(3.6*uTime+12.*p.y+6.*p.z+iMark.y);
p.yz-=loose*vec2(.006*iGait.y,.033*abs(iGait.x));
}
vec3 head=vec3(0.,iRig.xy);
if (part==8.) {
float age=iLife.z, j=side;
float pulse=smoothstep(.07,.34,age)*(1.-smoothstep(1.21,1.86,age));
float spread=.55+.52*iMark.w*age;
float radius=j<.5 ? .148 : .044+.009*sin(j*4.);
vec2 center=vec2((j<.5 ? .055 : .35*cos(2.26*j))*spread,
iRig.z+.38*age*iMark.w+.162*sin(2.26*j));
if (age<0.) {
pulse=j<.5 ? .94 : 0.;
center=vec2(0.,iRig.z+.086+.029*iMark.w*sin(2.3*uTime));
vInk.z=1.;
}
vec3 billboard=vec3(center+position.xy*radius*pulse,0.)*mat3(viewMatrix);
vPos=iAt.xyz+(billboard+vec3(0.,iGait.z,0.))*iAt.w;
vNormal=vec3(0.,1.,0.);
} else {
float spring=iGait.w-1.;
float stroke=iMark.w*iGait.y;
float reach=iMark.w*iGait.x;
float swim=iPose.x, rest=iPose.y, dip=iPose.z, shift=iPose.w;
float waddle=stroke*(kind==8. ? .143 : kind==2. ? .119 : kind==4. ? .106 : kind==7. || kind==10. ? .068 : .041);
float pitch=kind==0. ? .154*stroke : kind==6. ? .085*stroke : 0.;
if (kind==0. || kind==6.) waddle=0.;
float t=uTime+iMark.y;
float settle=rest*(kind==2. ? .012 : kind==4. ? .026 : kind==5. ? .207 :
kind==1. ? .134 : kind==0. ? .061 : .083);
if ((part>.5 && part<5.5) || part==9.) {
p-=head;
vRest-=head;
vComb=vec3(5.*vRest.x,5.*vRest.y+.22,-.69);
if (part==2.) {
vec3 base=vec3(side*.145,.102,0.);
if (kind==0.) base.xy=vec2(side*.088,.127);
if (kind==2.) base=vec3(side*.235,.086-.067*mod(ink.z,3.),.004);
if (kind==3.) base=vec3(side*.193,.14,.027);
if (kind==9.) base=vec3(side*.256,.064,-.046);
if (kind==10. || kind==11.) base=vec3(side*.187,kind==10. ? .099 : .193,-.046);
float hinge=kind==3. ? -.57 : kind==4. ? .45 : kind==0. ? 1. : .73;
float twitch=kind==5. ? .13*iRig.w : iRig.w;
if (kind==2.) twitch+=(.114+.157*swim)*sin(t*4.+mod(ink.z,3.)+.62*side)*iMark.w;
if (kind==1. || kind==7.) twitch*=.54+.46*side;
float flex=smoothstep(.043,kind==0. || kind==3. ? .51 : .264,length(p-base));
float fanAngle=side*iLife.x*hinge+twitch;
mat2 fan=pivot(fanAngle*(.57+.61*flex));
p.xy=base.xy+fan*(p.xy-base.xy);
n.xy=fan*n.xy;
float lag=(kind==3. ? 1.09 : .71)*reach+.068*side*stroke+.18*iLife.x;
lag+=flex*(.136*stroke-.74*spring+.069*sin(3.8*t+side-2.4*flex)*iMark.w);
if (kind==0.) lag-=flex*(.59*abs(stroke)+.52*rest+.19*iMark.z);
if (kind==3.) lag+=flex*(.39*stroke-.32*iMark.z*iMark.w);
if (kind==2.) p.z-=swim*flex*.16;
mat2 flick=pivot(lag);
p.yz=base.yz+flick*(p.yz-base.yz);
n.yz=flick*n.yz;
vComb=p-base;
} else if (part==3.) {
float x=2.*uv.x-1.;
float arch=kind==3. ? -.006 : kind==1. || kind==7. ? .004 : .002;
float shut=(kind==2. ? .043 : .033)+arch*x+.012*(1.-x*x);
p.y=mix(p.y,shut,iHead.w*.941);
p.z+=iHead.w*(ink.z>.5 ? .01 : -.007);
} else if (part==5. || (part==4. && ink.z>.5 && kind!=2.)) {
p.y+=.0025*sin(uTime*9.+iMark.y)*iMark.w;
} else if (part==9. && kind==5.) {
p.x+=(.049*iRig.w+.029*stroke)*smoothstep(.166,.386,p.y);
} else if (part==9. && ink.z==2.) {
p.y+=uv.x*uv.x*(.012*stroke+.009*sin(4.3*t+side)*iMark.w);
}
mat2 tilt=pivot(iHead.x), lift=pivot(-iHead.y), look=pivot(-iHead.z);
p.xy=tilt*p.xy; n.xy=tilt*n.xy;
p.yz=lift*p.yz; n.yz=lift*n.yz;
p.xz=look*p.xz; n.xz=look*n.xz;
vComb.xy=tilt*vComb.xy;
vComb.yz=lift*vComb.yz;
vComb.xz=look*vComb.xz;
p+=head;
p.x-=waddle*.68+(kind==4. ? .186 : kind==7. ? .098 : 0.)*rest;
p.y+=head.y*spring*.79+head.z*pitch*.76-dip;
p.z+=.026*stroke-.044*spring+(kind==4. ? -.023*rest : .34*dip);
} else if (part==11.) {
vec3 root=vec3(.296*side,.804,.081);
mat2 flap=pivot(side*(iRig.w+.094*stroke*side));
p.xy=root.xy+flap*(p.xy-root.xy);
n.xy=flap*n.xy;
p.x-=.58*waddle+.146*side*spring;
p.y+=root.y*spring-.63*dip;
vComb=vec3(.11*side,-.91,-.67);
} else if (part==10.) {
vec3 root=vec3(.213*side,.793,-.126);
float flex=smoothstep(.03,.67,length(p-root));
mat2 flap=pivot(side*(iRig.w*(.82-.23*mod(ink.z,2.))-
.083*flex*cos(19.*t+.53*sin(2.3*t))*iMark.w));
p.xy=root.xy+flap*(p.xy-root.xy);
n.xy=flap*n.xy;
p.x-=.45*waddle;
p.y+=root.y*spring-settle;
} else if (part==6.) {
float front=ink.z, pair=kind==0. ? -front : kind==6. ? front : kind==4. || kind==8. ? side : front*side;
bool haunch=kind==0. && front<0.;
float hip=kind==2. ? .235 : kind==5. || haunch ? .637 : kind==4. ? .452 :
kind==8. || kind==9. ? .409 : kind==10. ? .332 : kind==11. ? .603 : .519;
float foot=1.-smoothstep(.071,hip,p.y);
float swing=max(0.,pair*iGait.y)*(1.-swim);
float lift=swing*(1.4-.4*swing);
vec2 pad=vec2(side*(front>0. ? .232 : .268),front>0. ? .363 : -.305);
if (kind==2.) pad=vec2(side*.37,front>0. ? .348 : -.384);
if (kind==8.) pad=vec2(side*.179,.053);
vec2 sweep=pair*(vec2(iSurface.w,iGait.x)+iLife.w*vec2(pad.y,-pad.x));
float toe=p.z-pad.y;
float roll=lift*sweep.y*(haunch ? 1.43 : 2.46);
float rise=kind==2. ? .063 : kind==4. ? .076 : kind==5. || haunch ? .167 : .111;
float upper=1.-foot;
p.xz+=foot*sweep*(1.-swim);
p.x+=side*(.034*lift*foot+.039*upper*rest)-upper*front*.57*waddle;
p.y+=foot*(rise*lift+toe*roll+max(0.,front)*.27*iGait.z);
p.y+=upper*(hip*spring+pitch*pad.y-settle);
n.z-=n.y*roll*foot;
if (haunch) {
p.z-=.109*lift*foot;
p.x+=side*.052*upper*(lift-.51*stroke);
}
p.y+=.102*foot*iSurface.z;
p.z-=.183*foot*iSurface.z;
float beg=foot*max(0.,front)*iMark.z*iMark.w;
p.y+=(kind==3. ? .148 : .085)*beg;
p.z+=(kind==5. ? .188 : .126)*beg;
p.x-=side*.041*beg;
if (kind==2.) {
float paddle=side*front*shift;
p.x+=side*foot*(.076*paddle-.068*swim);
p.y+=foot*(.133*swim-.046*paddle);
p.z+=foot*(.196*paddle-.172*swim);
} else {
p.x+=upper*shift*max(0.,-front);
}
} else if (part==7.) {
float f=kind==4. ? smoothstep(-.74,.69,p.z) : kind==2. ? smoothstep(.55,1.29,-p.z) :
smoothstep(.0,kind==3. ? .52 : .87,length(vec2(p.y-.5,p.z+.5)));
float ripple=sin(t*(kind==2. ? 3.9 : 2.84)-f*4.7)*iMark.w;
float drive=iLife.y*(.31+.69*f)+f*(.149*ripple+.88*reach);
if (kind==4.) drive=drive*.32-.717*f*rest;
if (kind==2.) drive*=1.-swim;
mat2 swish=pivot(drive);
vec2 root=kind==4. ? vec2(0.) : vec2(0.,-.49);
p.xz=root+swish*(p.xz-root);
n.xz=swish*n.xz;
p.y+=f*(.19*reach+.036*ripple-.037*stroke)+spring*p.y*(1.-.87*f);
p.y-=(pitch*.45+settle)*(1.-f);
p.x+=waddle*(.28-.81*f);
if (kind==2.) {
p.y-=.241*f*swim;
} else {
p.x+=shift*(1.-.64*f);
}
if (kind==3.) p.x+=f*.141*iLife.y;
if (kind==7. || kind==1.) {
p.x+=f*.098*sin(3.6*t-4.3*p.y)*iMark.w;
p.y-=f*rest*(kind==7. ? .476 : .248);
}
vComb=vec3(p.x,p.y-.32,p.z+.47);
} else {
float lower=1.-smoothstep(.16,.72,p.y);
float neck=smoothstep(.037,.51,p.z)*smoothstep(.134,.69,p.y);
float heave=spring+.097*reach*lower;
float roll=waddle*(kind==4. ? 1.37 : kind==8. ? .83 : 1.8*p.z);
p.x=p.x*(1.-.534*heave)+waddle*(lower-.52-p.z);
p.z=p.z*(1.-.406*heave)+.028*lower*stroke;
p.y=p.y*(1.+heave)+(roll*p.x+pitch*p.z)*(1.-lower);
p.y-=mix(settle,dip,neck);
n.x-=roll*n.y;
n.z-=pitch*n.y;
if (kind==2.) p.y-=.019*lower*(abs(iGait.y)+3.*abs(iGait.x))*(1.-swim);
else p.x+=shift*smoothstep(.0,.53,-p.z);
if (kind==0.) p.z-=.073*stroke*smoothstep(.06,.54,-p.z);
if (kind==7.) p.y+=.093*abs(stroke)*(1.-lower)*(1.-neck);
if (kind==4.) {
p.y-=.061*lower*iSurface.z;
p.x-=.169*rest*neck;
p.xz*=1.+.065*lower*iSurface.z+.049*rest;
}
n.y*=1.-1.52*heave;
}
if (kind==2. && swim>0.) {
float z=part==0. || part==6. || part==7. ? min(.404,position.z) : .404;
float wave=4.8*t+3.94*z;
float amplitude=swim*iMark.w*(.052+.203*smoothstep(.17,1.24,-z));
p.x+=amplitude*sin(wave);
if (z<.404) n.z-=3.94*amplitude*cos(wave)*n.x;
}
p.xz=facing*p.xz;
n.xz=facing*n.xz;
vComb.xz=facing*vComb.xz;
float contact=(1.-swim)*(1.-smoothstep(.06,.46,p.y));
p.y+=iGait.z+contact*dot(p.xz,iFrame.zw)-.25*swim;
vPos=iAt.xyz+p*iAt.w;
if (contact>0. && iSurface.x>.5) vPos.y+=contact*skin(vPos.xz)*(1.-smoothstep(.025,.21,iGait.z));
vNormal=n;
}
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
}
`;var nc=`varying vec2 vUV;
varying vec3 vPos;
#ifdef CONTACT
varying vec4 vWeight;
varying vec3 vStep;
void main() {
vec2 q=(vUV*2.-1.)*vec2(.83,-.93)+vec2(0.,-.042);
float kind=floor(vWeight.w+.5);
vec2 spread=kind==8. ? vec2(7.,7.5) : kind==11. ? vec2(5.,3.4) :
kind==4. || kind==10. ? vec2(5.,4.5) : kind==2. || kind==9. ? vec2(9.,3.7) :
kind==1. || kind==5. ? vec2(9.4,4.6) : vec2(6.7,4.7);
float core=exp(-dot(q*q,spread));
vec2 castOffset=q-vec2(.095,.138);
float shade=1.-smoothstep(.04,.66,dot(castOffset,castOffset));
float fore=sign(q.y), side=sign(q.x);
float pair=kind==0. ? -fore : kind==6. ? fore : kind==4. || kind==8. ? side : fore*side;
vec2 pad=vec2(side*(fore>0. ? .232 : .268),fore>0. ? .363 : -.305);
if (kind==2.) pad=vec2(side*.37,fore>0. ? .348 : -.384);
if (kind==8.) pad=vec2(side*.179,.053);
vec2 foot=q-pad-pair*(vStep.xy+vStep.z*vec2(pad.y,-pad.x));
float support=(1.-vWeight.z)*(1.-smoothstep(.02,.82,pair*vWeight.y));
float paws=exp(-dot(foot*foot,vec2(108.,86.)))*support;
float fade=1.-smoothstep(13.,25.,distance(cameraPosition,vPos));
gl_FragColor=vec4(.009,.003,.017,vWeight.x*fade*sat(.586*core+.314*shade+.41*paws));
}
#else
varying vec4 vInk, vMark;
flat varying vec2 vStain;
varying vec3 vRest, vNormal, vComb;
varying float vBlink, vWet;
const vec3 ivory=vec3(1.053,.957,.876);
const vec3 night=vec3(.018,.024,.063);
const vec3 copper=vec3(.869,.275,.066);
vec3 cornea(vec3 n,vec3 v,float aa,float kind) {
vec2 q=2.*vUV-1.;
q.y*=sqrt(max(0.,1.-q.x*q.x));
q.x=(q.x+.078)*vInk.y;
float r=length(q);
vec3 iris=kind==8. ? vec3(.114,.51,.743) : kind==10. ? vec3(.496,.203,.398) :
kind==7. ? vec3(.296,.589,.251) : kind==1. ? vec3(.89,.418,.122) :
kind==2. ? vec3(.044,.315,.313) : kind==0. ? vec3(.297,.109,.158) : vec3(.418,.162,.064);
vec3 reflected=reflect(-v,n);
vec2 bulge=(mat3(viewMatrix)*n).xy;
vec2 pupilAt=q+.094*bulge-vec2(0.,.057);
float pupil=length(pupilAt*vec2(kind==7. ? 1.42 : 1.,.95));
float rays=aa<.085 ? lattice(pupilAt*10./max(.14,pupil)).r*(1.-smoothstep(.026,.085,aa)) : 0.;
float ring=smoothstep(.451-aa,.578+aa,pupil)*(1.-smoothstep(.736,.958,r));
float lid=1.-smoothstep(.24,.88,q.y);
vec3 col=vec3(.008,.005,.014)+ring*iris*(.91+.72*rays)*sat(.61-.72*q.y)*lid;
col+=vec3(.067,.106,.181)*smoothstep(.12,.71,reflected.y)*lid;
vec2 sky=q-.21*bulge;
float mainLight=1.-smoothstep(.128-aa,.201+aa,length((sky-vec2(-.272,.346))*vec2(.91,1.14)));
float pin=1.-smoothstep(.046-aa,.072+aa,length(sky-vec2(.168,.193)));
float tear=exp(-sq((r-.849)*13.))*sat(-q.y-.32);
float glint=exp((sat(dot(reflected,SUN))-1.)*94.)*sunlit(vPos,n);
col+=vec3(1.68,1.84,2.06)*(mainLight+.63*pin)+.64*tear*vec3(.72,.86,1.);
col+=vec3(2.61,1.92,1.34)*glint+vec3(.37,.58,.86)*sat(reflected.y)*sq(sq(1.-sat(dot(n,v))));
return mix(col,vec3(.019,.008,.019),vBlink);
}
vec3 calico(vec3 p) {
vec2 at=vec2(p.z+.18*p.x,p.y+.063*p.x);
vec2 q=at+.053*lattice(at*7.).xy+.011*lattice(at*30.).zw;
float ginger=sin(13.*q.x+2.1*q.y)+.48*cos(12.*q.y-3.*q.x);
float inkSpot=sin(15.7*q.x-4.*q.y+.7)+.65*cos(17.*q.y+8.*q.x);
vec3 coat=mix(ivory,copper,smoothstep(.021,.155,ginger));
coat=mix(coat,vec3(.042,.038,.056),smoothstep(.462,.593,inkSpot));
return mix(ivory,coat,smoothstep(.18,.41,p.y)*(1.-smoothstep(.22,.36,p.z)));
}
float stipple(vec2 q,float r,float aa) {
q.x+=.5*mod(floor(q.y),2.);
vec3 offset=textureLod(uNoise,(floor(q)+.5)/256.,0.).xyz-.5;
float d=length(fract(q)-.5-.28*offset.xy)-r*(1.+.56*offset.z);
return (1.-smoothstep(-aa,aa,d))*(1.-smoothstep(.3,.9,aa));
}
vec3 markings(float kind,float part,vec3 p,vec2 grain,float px) {
bool face=part==1., foot=part==6., tail=part==7.;
float x=abs(p.x), y=p.y, z=p.z;
float edge=.023*grain.x+.008*grain.y;
float bib=(z-.29)-.337*x-.39*(y-.32)+edge;
float cheek=-y-.016+edge+.032*cos(25.*x);
float chin=smoothstep(-.018,.016,cheek)*smoothstep(.011,.146,z);
float muzzle=1.-smoothstep(.085,.132,length(vec2(x,(y+.071)*1.18))+edge);
float apron=smoothstep(-.065,.038,bib);
float sock=1.-smoothstep(.061,.109,y+edge);
vec3 base=ivory;
if (kind==0.) {
base=mix(vec3(.601,.063,.162),vec3(1.02,.269,.403),sat(.44+y*.51+.24*grain.y));
if (face) {
float eyeRing=length(vec2(x-.123,y-.045)*vec2(1.,.78));
float cream=max(smoothstep(.098,.143,-y+edge),.86*(1.-smoothstep(.043,.072,eyeRing+edge)));
base=mix(base,ivory,cream*smoothstep(.035,.122,z));
base*=1.-.22*muzzle;
} else if (foot) base=mix(base,ivory,sock*.74);
else if (tail) base=mix(base,ivory,.65);
else {
float petal=abs(y-.54-.224*z)+.34*abs(z+.14)+edge;
base=mix(base,vec3(1.22,.39,.488),.52*(1.-smoothstep(.02,.18,petal)));
base=mix(base,ivory,.88*max(1.-smoothstep(.19,.32,y+edge),smoothstep(.1,.244,bib)));
}
} else if (kind==1.) {
base=mix(vec3(.459,.104,.042),vec3(1.02,.332,.081),sat(.28+y*.61+.47*grain.x));
if (face) {
float line=y-.024-.023*cos(x*14.)+.107*exp(-sq(x*10.))-edge;
float white=max(muzzle*(1.-smoothstep(-.071,-.034,y)),1.-smoothstep(-.056,-.017,line));
base=mix(base,ivory,white*smoothstep(-.066,.056,z));
float stripe=abs(y-.025+.12*(x-.114));
base*=1.-.48*exp(-sq(stripe*57.))*smoothstep(.125,.175,x)*smoothstep(.051,.145,z);
} else if (foot) base=mix(vec3(.044,.019,.021),base,smoothstep(.12,.242,y+edge));
else if (!tail) {
float cape=smoothstep(.53,.81,y-.21*z-.59*x+edge);
base=mix(base,vec3(.58,.105,.034),.67*cape);
base=mix(base,ivory,max(apron,1.-smoothstep(.12,.21,y+edge)));
}
} else if (kind==2.) {
float shade=face ? y+.045+edge : y-.169-.216*z+edge;
if (foot) shade=y+.047;
if (tail) shade=.19;
vec3 pool=mix(vec3(.038,.424,.529),vec3(.227,.912,.872),sat(.59+.59*grain.x+.36*grain.y));
base=mix(vec3(1.219,1.023,.634),pool,smoothstep(-.067,.067,shade));
vec2 map=face ? vec2(p.x,y-.45*z) : vec2(p.x+z*.89,y+.36*z);
float spots=stipple(map*21.+grain*.16,.112,.032+18.*px);
base=mix(base,vec3(.017,.132,.274),spots*smoothstep(.025,.11,shade)*.84);
} else if (kind==3.) {
base=mix(vec3(.495,.168,.068),vec3(.958,.526,.237),sat(.54+.61*grain.x));
if (face) {
float patchArea=length(vec2(x-.144,y-.069)*vec2(.82,.74))+edge;
base=mix(vec3(.239,.071,.028),base,smoothstep(.045,.103,patchArea));
float blaze=x-.026-.43*abs(y-.065)+edge;
float mask=max(1.-smoothstep(-.014,.014,blaze),1.-smoothstep(-.098,-.051,y+.28*x+edge));
base=mix(base,ivory,max(mask,muzzle)*smoothstep(.014,.109,z));
} else {
float saddle=length(vec2((z+.18)*.68,y-.89))+.21*x+edge;
base=mix(base,vec3(.425,.119,.042),.59*(1.-smoothstep(.21,.49,saddle)));
float cream=tail ? smoothstep(.792,.902,y+edge) : foot ? sock : max(apron,1.-smoothstep(.14,.246,y+edge));
base=mix(base,ivory,.8*cream);
}
} else if (kind==4.) {
base=night*(1.21+.54*grain.x+.44*grain.y);
if (face) {
float brow=length(vec2((x-.102)*.86,(y-.093)+.35*(x-.104)));
float cheekBand=abs(length(vec2((x-.111)*.85,y-.002))-.097);
float mask=(1.-smoothstep(.023,.048,cheekBand+edge))*smoothstep(.116,.17,x);
mask=max(mask,1.-smoothstep(.03,.056,brow+edge));
mask=max(mask,1.-smoothstep(.085,.116,length(vec2(x,y+.052))+edge));
base=mix(base,ivory,mask*smoothstep(.025,.124,z));
} else if (tail) {
float a=atan(-p.x+.0001,-p.z-.03);
float band=smoothstep(-.374,.841,sin(a*9.62+2.77+grain.x*.74+grain.y*.226));
base=mix(base,vec3(.452,.406,.794),band*(.63+.36*grain.y));
} else if (!foot) {
float silver=smoothstep(.12,.66,-z+.37-y*.61+edge);
base=mix(base,vec3(.521,.419,.784),silver*.76);
}
} else if (kind==5.) {
float saddle=face ? y-.101+edge : y-.595+.16*x-.29*z+edge;
vec3 velvet=mix(vec3(1.079,.687,.179),vec3(.638,.237,.068),smoothstep(-.135,.092,saddle));
vec2 spots=face ? vec2(p.x,y-.7*z)*18. : vec2(p.z+.18*x,y-.68*x)*8.3;
float white=stipple(spots+.11*grain,.171,px*(face ? 17. : 8.)+.035)*smoothstep(-.028,.036,saddle);
if (foot) base=mix(vec3(.088,.033,.018),velvet,smoothstep(.058,.087,y));
else base=mix(velvet,ivory,max(white,face ? max(muzzle,.51*chin) : .5*apron));
} else if (kind==6.) {
if (face || foot) base=foot ? mix(vec3(.168,.103,.077),ivory,smoothstep(.053,.077,y)) : ivory;
else base=mix(vec3(.445,.262,.708),vec3(1.047,.874,1.18),sat(.44+.55*grain.x+.3*grain.y+.19*y));
} else if (kind==7.) {
if (face) {
float blaze=x-.028+edge-.35*abs(y-.045);
float patchArea=smoothstep(-.019,.009,blaze)*smoothstep(-.112,-.021,y+edge)*smoothstep(.01,.121,z);
float flame=.78+.22*sin(55.*x+13.*y+grain.y*3.);
base=mix(ivory,copper*flame,patchArea);
base=mix(base,vec3(.043,.037,.044),smoothstep(.133,.168,y+edge)*smoothstep(.024,.048,x));
} else if (tail) base=mix(ivory,copper,.46*(1.-smoothstep(.39,.581,y)));
else if (foot) base=mix(ivory,copper,.81*smoothstep(.12,.172,y));
else base=calico(p);
} else if (kind==8.) {
base=mix(night,vec3(.036,.121,.264),sat(.44+.31*grain.x+.24*y));
if (face) {
float patchArea=length(vec2((x-.129)*1.16,y+.024))+.42*edge;
float mask=(1.-smoothstep(.191,.207,patchArea))*smoothstep(.014,.116,z);
float blush=length(vec2(x-.208,(y+.086)*1.54));
base=mix(base,mix(ivory,vec3(1.39,.248,.094),.86*(1.-smoothstep(.027,.073,blush))),mask);
} else if (foot) base=mix(vec3(1.39,.212,.036),vec3(.87,.077,.024),smoothstep(.028,.17,y));
else if (part==0.) {
float bibEdge=length(vec2(x,(y-.403)*.7))+.52*edge;
base=mix(base,ivory,(1.-smoothstep(.313,.357,bibEdge))*smoothstep(.097,.196,z));
}
} else if (kind==9.) {
base=mix(vec3(.124,.041,.041),vec3(.492,.188,.072),sat(.56+.34*grain.x+.29*y));
if (face) {
float pads=length(vec2(x-.087,(y+.084)*1.51))+.51*edge;
float pale=max(1.-smoothstep(.089,.135,pads),smoothstep(.066,.12,-y+edge));
base=mix(base,vec3(1.12,.829,.476),pale*smoothstep(-.067,.124,z));
float brow=length(vec2(x-.155,(y-.11)*1.76));
base=mix(base,ivory,.58*(1.-smoothstep(.021,.048,brow)));
} else if (tail) {
float line=-z+.034*grain.x+.054*sin(12.*p.x);
base=mix(base,vec3(.026,.617,.579),smoothstep(1.062,1.211,line));
base=mix(base,ivory,1.-smoothstep(.014,.041,abs(line-1.02)));
} else if (foot) base*=.41+.59*smoothstep(.041,.176,y);
else base=mix(base,vec3(1.131,.737,.386),smoothstep(.04,.16,bib)+.52*(1.-smoothstep(.082,.217,y))*(1.-apron));
} else if (kind==10.) {
base=mix(vec3(.026,.159,.117),vec3(.193,.462,.127),sat(.51+.27*grain.y+.41*grain.x));
if (face) {
float brow=y-.141+.52*x-.064*cos(23.*x)+edge;
base=mix(vec3(1.14,.724,.496),base,smoothstep(-.028,.009,brow)*.83);
float blush=length(vec2(x-.178,(y+.046)*1.67));
base=mix(base,vec3(1.23,.172,.192),.63*(1.-smoothstep(.021,.069,blush)));
base=mix(base,ivory,.84*muzzle);
} else if (foot) base=vec3(.617,.237,.128);
else base=mix(base,vec3(1.02,.638,.362),1.-smoothstep(.19,.33,y-.46*z+edge));
} else {
base=mix(vec3(.451,.143,.052),vec3(1.018,.546,.193),sat(.65+.37*grain.x-.16*y));
if (face) {
float bridge=length(vec2(x*.71,(y+.073)*1.12))+.38*edge;
float mask=(1.-smoothstep(.124,.159,bridge))*smoothstep(.17,.263,z);
base=mix(base,vec3(.268,.093,.055),mask);
base=mix(base,ivory,.58*smoothstep(.147,.219,-y+edge));
} else if (foot) base*=.37+.63*smoothstep(.048,.177,y+edge);
else {
vec2 map=vec2(z+.17*x,y-.77*x)*5.4+.14*grain;
float dapple=stipple(map,.214,px*5.4+.035)*smoothstep(.35,.579,y);
base=mix(base,vec3(1.27,.898,.48),max(dapple,.71*apron));
}
}
return base;
}
float vein(float phase,float width,float footprint) {
float aa=max(.0001,.5*footprint);
float cover=1.-smoothstep(width-aa,width+aa,abs(fract(phase+.5)-.5));
return cover*min(1.,width/aa)*(1.-smoothstep(.16,.43,aa));
}
vec2 fibres(vec2 st,vec2 pixel) {
float px=max(pixel.x,.28*pixel.y);
if (px>.52 || uMirror>.5) return vec2(0.);
vec2 clump=lattice(st*vec2(1.67,1.13)).rg;
st.x+=.29*clump.x+.094*clump.y+.104*sin(st.y*2.6+.84*st.x);
vec2 nap=clump.yx*(1.-smoothstep(.18,.52,px));
if (px<.115) {
vec2 tufts=lattice(st*vec2(7.3,1.77)).ba;
nap+=tufts*(1.-smoothstep(.039,.115,px));
st.x+=.045*tufts.y;
if (px<.029) nap+=lattice(st*vec2(31.,4.6)).rg*(1.-smoothstep(.009,.029,px));
if (px<.011) nap+=lattice(st*vec2(83.,11.)).ba*(1.-smoothstep(.004,.011,px));
}
return nap;
}
void main() {
float px=max(.0003,.46*length(fwidth(vRest)));
vec2 uvPx=fwidth(vUV);
if (uMirror>.5 && vPos.y<uLevel-.05) discard;
vec3 v=normalize(cameraPosition-vPos), n=vNormal*inversesqrt(max(1.e-8,dot(vNormal,vNormal)));
if (dot(n,v)<0.) n=-n;
float part=floor(vInk.x+.5), kind=floor(vInk.w+.5), joy=vMark.z;
float detail=floor(vInk.z+.5), u=vUV.x, a=TAU*vUV.y;
vec3 p=vRest;
if (part==8.) {
vec2 q=2.*vUV-1.;
float shape=length(vec2(q.x,q.y-.49*sqrt(abs(q.x))+.117))-.753;
if (vInk.y>.5) shape=sqrt(abs(q.x))+sqrt(abs(q.y))-.99;
if (shape>0. || (vInk.z>.5 && shape<-.28)) discard;
vec3 light=vInk.y>.5 ? vec3(3.,1.72,.29) : mix(vec3(1.88,.031,.26),vec3(2.,.52,.75),sat(q.y+.34));
if (vInk.z>.5) light=mix(vec3(.49,.018,.082),vec3(2.2,1.38,1.23),smoothstep(.12,.19,-shape));
light+=1.84*exp(-sq(length(q-vec2(-.388,.47))*7.));
gl_FragColor=vec4(haze(light,vPos,v),1.);
return;
}
if (part==3.) {
vec3 color=detail==0. ? cornea(n,v,clamp(max(uvPx.x,uvPx.y),.012,.32),kind) :
detail==1. ? vec3(.049,.021,.024) : vec3(.122,.052,.044)+.036*sat(n.y);
gl_FragColor=vec4(haze(color,vPos,v),1.);
return;
}
vec2 map=vec2(p.x+.77*p.z,p.y-.29*p.z);
vec2 grain=lattice(8.*map+vMark.x).rg;
if (px<.025 && uMirror<.5) grain+=.41*lattice(map*34.).ba*(1.-smoothstep(.009,.025,px));
bool hair=vMark.w>=0., fleece=kind==6. && detail==6.;
bool pearl=detail==8., film=part==10. || (part==7. && (detail==4. || detail==5.));
float gloss=kind==2. ? .84 : .0, alpha=1., emission=0., ao=1.;
float membrane=0., rib=0.;
vec3 color=markings(kind,part,p,grain,px);
float nv=sat(dot(n,v)), rim=sq(1.-nv);
vec2 scale=vec2(19.,8.6);
if (part==1.) scale=vec2(10.,4.8);
if (part==6. || part==2. || part==7. || detail==5.)
scale=vec2(3.2,part==7. ? 9. : 3.8);
if (fleece) scale=vec2(1.3,1.9);
if (part==0. && !fleece) {
float neckY=kind==2. || kind==10. ? .253 : kind==4. || kind==7. ? .512 :
kind==9. ? .411 : kind==5. ? .839 : kind==3. || kind==8. ? .749 : .655;
float chin=exp(-sq(p.x*3.09)-sq((p.y-neckY)*7.8))*smoothstep(.128,.394,p.z);
float elbow=exp(-sq((abs(p.x)-.267)*10.)-sq((abs(p.z)-.317)*9.));
float seat=exp(-sq((p.y-.455)*4.4))*smoothstep(.34,.604,-p.z);
ao*=1.-.64*chin-.42*elbow*(1.-smoothstep(.11,.261,p.y))-.31*seat;
ao*=.267+.733*smoothstep(.03,.419,p.y);
} else if (part==1.) {
float cheek=length(vec2(abs(p.x)-.119,p.y-.031));
float ears=exp(-sq((abs(p.x)-.184)*14.)-sq((p.y-.134)*18.)-sq(p.z*7.));
ao-=.248*exp(-sq((cheek-.039)*36.))*smoothstep(.061,.135,p.z)+.36*ears;
ao*=.59+.41*smoothstep(-.211,-.058,p.y);
} else if (part==4.) {
color=kind==2. ? vec3(.312,.061,.049) : vec3(.087,.029,.037);
if (detail==1.) color*=.18;
gloss=.02;
} else if (part==5.) {
color=kind==0. || kind==6. || kind==7. ? vec3(.764,.242,.246) :
kind==3. || kind==5. ? vec3(.129,.052,.047) : vec3(.033,.022,.034);
color*=.81+.38*u;
gloss=.43;
if (kind==8.) {
float stripe=u+.076*sin(a);
color=mix(vec3(.021,.346,.421),vec3(1.54,.72,.063),smoothstep(.32,.351,stripe));
color=mix(color,vec3(1.38,.107,.023),smoothstep(.52,.55,stripe));
color*=smoothstep(-.998,-.952,sin(a))*(detail>0. ? 1. : .76);
gloss=.62;
}
} else if (part==6.) {
ao=(.41+.59*smoothstep(.0,.061,p.y))*(1.-.32*smoothstep(.077,.217,p.y));
if (kind==0. && detail<0.) ao=mix(ao,1.,smoothstep(.15,.319,p.y));
if (kind==8.) gloss=.38;
} else if (part==11.) {
float tip=smoothstep(.45,.986,u);
color=mix(color,vec3(.042,.317,.411),tip*(.52+.091*detail));
color=mix(color,ivory,.76*smoothstep(.921,.966,u));
ao=.59+.41*smoothstep(.06,.47,u);
gloss=.19;
} else if (part==2.) {
float inside=smoothstep(.17,.69,sin(a))*smoothstep(.17,.36,u)*(1.-smoothstep(.75,.97,u));
ao=.56+.44*smoothstep(.051,.386,u);
if (kind==0.) {
float x=cos(a), blade=1.-smoothstep(.004,.044+px*4.,abs(x-.07*sin(u*8.)));
float threadlet=vein(u*6.4-abs(x)*1.55+.18*sin(x*4.+u*3.),.025,dot(uvPx,vec2(7.,10.)));
float petal=smoothstep(.024,.49,u)*(.24+.76*smoothstep(-.17,.49,sin(a)));
color=mix(vec3(.533,.075,.164),vec3(1.124,.652,.688),petal);
rib=max(blade,.76*threadlet);
membrane=smoothstep(.09,.37,u)*(1.-.63*smoothstep(.66,.98,abs(x)));
emission=.09*petal+.09*rim;
gloss=.15;
} else if (kind==2.) {
color=mix(vec3(.139,.636,.682),vec3(1.18,.49,.307),smoothstep(.034,.42,u));
color=mix(color,vec3(1.31,.078,.392),smoothstep(.51,.96,u));
if (detail>=3.) {
color=mix(vec3(1.1,.104,.339),vec3(1.44,.623,.704),u);
membrane=.54+.46*u;
} else rib=.91-.33*u;
gloss=.84;
emission=.1+.095*u;
} else if (kind==3.) {
color=mix(vec3(.315,.079,.029),vec3(.959,.437,.195),sat(.29+.42*u+.54*grain.y));
if (detail==2.) {
color=mix(vec3(1.557,.67,.023),vec3(.324,.062,.003),smoothstep(.035,.53,u));
emission=.89;
gloss=1.08;
} else {
color*=.63+.26*detail+.147*cos(a*2.+u*2.1);
scale=vec2(1.35,3.71);
}
} else {
vec3 lining=kind==4. ? vec3(.149,.096,.247) : vec3(.938,.351,.288);
if (kind==1.) {
color=mix(copper,vec3(.046,.019,.023),smoothstep(.43,.84,u-.063*grain.y));
lining=mix(ivory,vec3(.139,.046,.033),smoothstep(.35,.95,sin(a)));
} else if (kind==7.) color=mix(copper,night,smoothstep(.22,.63,u));
else if (kind==6.) color=vec3(.783,.561,.926);
else if (kind==9. || kind==11.) {
color*=.51;
lining=vec3(.718,.231,.132);
}
color=mix(color,lining,inside);
ao*=1.-.39*inside;
float lane=cos(a)-.12*sin(4.1*u);
float stem=1.-smoothstep(.025,.092+2.*px,abs(lane));
float fork=vein(4.8*u-1.08*abs(lane)+.16*grain.x,.032,dot(uvPx,vec2(5.3,6.8)));
membrane=.75*smoothstep(.08,.54,u)*(1.-smoothstep(.67,.99,abs(lane)));
rib=max(stem,.74*fork)*smoothstep(.18,.46,u);
}
} else if (part==9. && !fleece) {
if (detail==2.) color=(kind==1. ? vec3(.159,.063,.032) : ivory*.78);
else if (kind==5.) {
color=detail==0. ? vec3(.492,.221,.056) : mix(vec3(.925,.33,.018),vec3(1.43,1.06,.281),u);
gloss=.39; emission=.24*detail;
} else if (kind==6.) {
color=mix(vec3(.847,.249,.031),vec3(1.428,.846,.271),.5+.5*sin(6.*u+2.*a));
color*=.89+.13*sin(151.*u)*(1.-smoothstep(.006,.023,uvPx.x));
gloss=.96; emission=.21;
} else if (kind==8.) {
color=mix(night,vec3(.061,.347,.52),u);
} else if (kind==11.) {
if (detail==3.) {
color=mix(vec3(.947,.102,.009),vec3(1.54,.589,.021),sat(.11+.88*u+.33*grain.x));
gloss=.46;
} else {
color=mix(vec3(.038,.181,.041),vec3(.372,.779,.047),u);
gloss=.29;
}
}
}
if (kind==10. && part==0. && detail>=9.) {
float light=sat(.11+.76*u+.13*grain.x);
vec3 tip=detail==9. ? vec3(.12,.769,.424) : detail==10. ? vec3(.58,.864,.111) : vec3(.064,.623,.357);
color=mix(vec3(.018,.114,.091),tip,light);
color=mix(color,vec3(1.4,.79,.127),.89*smoothstep(.804,.968,u));
ao=.46+.54*light;
gloss=.37;
rib=.52*(1.-smoothstep(.043,.107+px*5.,abs(cos(a))));
} else if (pearl) {
float edge=smoothstep(.732,.967,u-.071*cos(6.28*vUV.y));
float phase=9.*nv+1.9*u+1.43*grain.y;
vec3 lustre=.609+.391*cos(phase+vec3(0.,2.,4.));
float lip=smoothstep(.73,.96,u+.19*sq(2.*vUV.y-1.));
if (kind==4.) {
float sliver=edge*sat(.43+.78*grain.x+.18*grain.y);
color+=lustre*sliver*(.154+.49*rim);
emission=.113*sliver;
gloss=.09+.43*sliver;
} else {
float mantle=part==7. ? 1. : 1.-.81*smoothstep(.218,.55,p.z+.098*grain.x);
color+=lustre*(.031+.306*rim+.139*lip)*mantle;
gloss=.52*mantle;
}
ao*=.879+.121*smoothstep(.11,.61,u);
} else if (film) {
vec3 rainbow=.64+.36*cos(vec3(0.,2.1,4.2)+9.*nv+4.*u+1.7*sin(a));
bool bone=part==10. ? detail>=2. : detail==5.;
if (bone) {
color=kind==2. ? vec3(.142,.376,.477) : vec3(.856,.389,.105);
rib=1.;
gloss=.48;
} else if (part==10.) {
float lane=vUV.y-.5-.096*sin(TAU*u+2.);
rib=.88*vein(6.3*u-1.83*abs(lane)+.19*sin(2.*a+4.*u),.031,dot(uvPx,vec2(7.4,4.2)));
color=mix(vec3(.38,.649,.856),rainbow,.43);
alpha=.27+.46*rim;
membrane=.62+.38*smoothstep(.03,.62,u);
} else {
if (kind==2.) {
color=mix(vec3(.098,.903,.939),vec3(1.49,.184,.549),.5+.5*sin(16.*u+4.8*vUV.y+2.*nv));
color=mix(color,rainbow,.37);
rib=.89*vein(u*16.-.79*vUV.y+.18*sin(2.1*a+5.*u),.046,dot(uvPx,vec2(17.,3.2)));
membrane=.46+.54*vUV.y;
} else {
color=mix(vec3(1.36,.449,.093),rainbow,smoothstep(.0,.32,u));
rib=.84*vein(12.*cos(a)+.39*sin(4.*u+a),.061,dot(uvPx,vec2(1.56,2.46+75.4*abs(sin(a)))));
membrane=smoothstep(.0,.33,u);
}
alpha=.35+.38*rim;
}
if (!bone) {
alpha=mix(alpha,1.,rib);
gloss=.87-.56*rib;
emission=.15*(1.-rib);
}
} else if (kind==1. && part==7.) {
float fire=smoothstep(.589,1.069,p.y+.147*grain.x);
color=mix(vec3(.518,.091,.021),vec3(1.61,.428,.099),fire);
color=mix(color,vec3(1.653,1.219,.976),smoothstep(.942,1.364,p.y));
gloss=fire*(hair ? .12 : .97);
emission=fire*(hair ? .54 : .183+.39*rim);
} else if (fleece) {
float low=part==0. ? smoothstep(.08,.78,p.y) : 1.;
ao=(.39+.61*smoothstep(.01,.55,u))*(.53+.47*low);
color*=.91+.12*cos(3.*a+u*4.6)+.27*grain.y;
}
vec3 along=vComb-n*dot(n,vComb);
along*=inversesqrt(.012+dot(along,along));
vec3 across=cross(n,along);
float nap=0., lay=0.;
if (kind==2. && (part==0. || part==1. || part==6.)) {
if (uMirror<.5 && px<.011) {
vec2 pores=vec2(vUV.y,u*.39)*(part==0. ? 239. : 169.);
float bumps=stipple(pores,.338,.091+65.*px);
color*=.96+.124*bumps+.055*grain.y;
lay=.28*bumps+.18*grain.y;
}
gloss=.948;
} else if (hair) {
nap=.64*vMark.w-.18+.49*grain.y;
ao*=.741+.304*vMark.w;
} else if (gloss<.32 && part!=4. && !pearl) {
vec2 st=scale*vUV.yx;
float sweep=part==0. && !fleece ? 1.33 : .26;
st.x+=sweep*u;
vec2 pile=fibres(st,scale*uvPx.yx+vec2(sweep*uvPx.x,0.));
nap=.68*pile.x;
lay=pile.y;
} else if (part==5. && px<.006) {
lay=.41*lattice(map*143.).r*(1.-smoothstep(.002,.006,px));
}
n+=.224*lay*across-.067*nap*along;
n*=inversesqrt(max(1.e-8,dot(n,n)));
float wet=0.;
if ((vWet>0. || vStain.y>0.) && (part==0. || part==6. || part==7.)) {
float height=part==6. ? .233 : kind==2. ? .277 : part==7. ? .18 : .193;
float tip=hair ? vMark.w : .49;
float wick=p.y-.045*grain.x-.018*nap-.042*tip;
float soak=(1.-smoothstep(.028,height,wick))*(.76+.24*tip);
if (part==0. && kind!=2.) soak*=.79;
wet=vWet*soak;
if (soak*vStain.y>0.) color=mix(color,coatInk(int(vStain.x)),(.77+.17*tip)*vStain.y*soak);
ao*=1.-wet*(.28+.17*sat(-nap)+.12*(1.-tip));
gloss=max(gloss,wet*(hair ? .54+.42*tip : .91));
nap*=1.-.61*wet;
}
color*=max(.51,1.+.37*nap+.082*grain.x)*(1.+.092*(vMark.x-.5))*(1.-.44*rib);
float sun=sunlit(vPos,n);
float nl=dot(n,SUN);
float wrap=sat((nl+.29)/1.29);
float bounce=sat(dot(n,vec3(.53,.47,.704))+.084);
vec3 fill=mix(vec3(.186,.103,.173),vec3(.426,.513,.699),.5+.5*n.y);
fill+=vec3(.517,.383,.293)*bounce+vec3(.025,.093,.091)*sat(-n.x);
fill+=uDusk.x*vec3(.012,.073,.041)+uDusk.y*vec3(.083,.056,.098);
vec3 diffuse=color*(fill*(.79+.21*sun)+vec3(1.39,.976,.676)*wrap*sun)*ao;
if (uMirror<.5 && gloss<.86) {
vec3 strand=along+.23*lay*across+n*(.17+.12*nap);
float silk=exp(-sq(dot(strand,v+SUN)*3.32))*sun*wrap;
float fringe=sat(.32+.68*nl-.48*dot(v,SUN));
float velvet=rim*(.127+.56*fringe*sun)*(1.-.83*wet);
vec3 sheen=vec3(1.42,1.029,.734)*(velvet+.242*silk)+vec3(.089,.126,.194)*rim;
diffuse+=sqrt(color)*sheen*max(.26,1.+.54*nap)*sqrt(ao);
}
if (gloss>.0) diffuse=mix(diffuse,litVarnish(color,n,v,vPos,gloss,grain.x,.47+.53*sun)*ao,sat(gloss));
if (membrane>0.) {
float incidence=sat(-nl);
float scatter=sat(-dot(v,SUN));
float path=(.14+.56*(1.-membrane)+2.8*rib)/(.31+.69*incidence);
vec3 filterTint=part==2. ? vec3(1.28,.49,.38) : vec3(1.12,.87,.67);
vec3 absorption=vec3(.43,.73,.96)+.91*max(vec3(0.),1.-color);
diffuse+=sun*membrane*incidence*(.55+1.21*scatter)*filterTint*
(.24+.76*sqrt(color))*exp(-absorption*path);
}
float windowGloss=kind==2. || part==5. || (kind==3. && part==2. && detail==2.) ? gloss : wet*gloss;
if (windowGloss>0. && uMirror<.5) {
vec3 r=reflect(-v,n);
float window=sat(dot(r,vec3(.53,.47,.704)));
float shine=exp((window-1.)*87.)+.31*exp(-sq((r.y-.493-.154*r.x)*12.7));
diffuse+=vec3(.889,.967,1.071)*shine*windowGloss*ao;
}
diffuse+=color*(emission+.117*joy);
gl_FragColor=vec4(haze(diffuse,vPos,v),alpha);
}
#endif
`;var{sin:me,cos:Ae,PI:ao,max:So,min:Oo,hypot:Vh,abs:po,exp:pa,sqrt:Ji}=Math,ma=[[.801,.377,1.63,.544],[.903,.537,1.43,.547],[.397,.554,.811,.235],[.961,.497,1.35,.584],[.684,.482,1.107,.452],[1.048,.483,1.55,.647],[.931,.454,1.43,.563],[.752,.516,1.32,.515],[1.029,.126,1.51,.402],[.648,.563,1.036,.416],[.477,.501,1.163,.332],[.918,.531,1.637,.603]],Od=[[[.528,0,.503,.503],[.476,.201,.713,.271],[.342,.293,.798,.139],[.151,.362,.838,.109],[-.079,.432,.94,.086],[-.298,.462,.963,.079],[-.491,.357,.858,.113],[-.608,.198,.696,.227],[-.648,0,.453,.453]],[[.661,0,.648,.648],[.589,.206,.835,.356],[.407,.342,.938,.184],[.208,.371,.873,.158],[-.045,.338,.819,.208],[-.247,.318,.827,.269],[-.426,.334,.853,.222],[-.614,.227,.751,.302],[-.696,0,.554,.554]],[[.657,0,.296,.296],[.582,.214,.411,.154],[.392,.33,.468,.068],[.17,.372,.493,.023],[-.059,.359,.472,.012],[-.316,.319,.421,.037],[-.527,.257,.366,.066],[-.691,.164,.309,.095],[-.811,0,.194,.194]],[[.645,0,.604,.604],[.578,.236,.877,.301],[.406,.377,.971,.144],[.172,.436,.924,.108],[-.061,.424,.861,.136],[-.269,.386,.859,.178],[-.459,.373,.854,.143],[-.603,.259,.734,.249],[-.675,0,.509,.509]],[[.602,0,.389,.389],[.514,.334,.655,.139],[.327,.486,.792,.061],[.075,.549,.867,.037],[-.147,.555,.889,.035],[-.33,.517,.832,.04],[-.483,.433,.724,.076],[-.575,.248,.621,.169],[-.618,0,.394,.394]],[[.612,0,.738,.738],[.536,.181,.982,.472],[.385,.293,1.071,.299],[.196,.369,.943,.249],[-.047,.371,.879,.268],[-.265,.344,.904,.332],[-.429,.332,.908,.301],[-.574,.21,.82,.384],[-.626,0,.614,.614]],[[.571,0,.588,.588],[.48,.254,.827,.314],[.317,.388,.935,.234],[.119,.435,.916,.209],[-.104,.448,.918,.205],[-.311,.439,.923,.215],[-.484,.354,.885,.251],[-.576,.208,.765,.332],[-.613,0,.561,.561]],[[.622,0,.471,.471],[.545,.203,.669,.231],[.385,.362,.794,.128],[.172,.418,.77,.113],[-.047,.412,.799,.127],[-.267,.408,.881,.176],[-.432,.416,.907,.14],[-.589,.274,.803,.222],[-.65,0,.52,.52]],[[.456,0,.545,.545],[.421,.184,.788,.298],[.307,.325,.948,.171],[.143,.404,1.055,.11],[-.034,.426,1.037,.087],[-.19,.396,.937,.108],[-.342,.316,.761,.156],[-.456,.185,.563,.219],[-.508,0,.357,.357]],[[.713,0,.462,.462],[.604,.193,.667,.185],[.41,.33,.738,.084],[.164,.368,.704,.062],[-.117,.352,.674,.067],[-.329,.354,.666,.103],[-.559,.287,.583,.13],[-.736,.19,.458,.173],[-.843,0,.31,.31]],[[.548,0,.401,.401],[.482,.216,.61,.163],[.317,.343,.792,.089],[.12,.431,.903,.059],[-.091,.46,.927,.048],[-.286,.425,.873,.061],[-.466,.335,.757,.113],[-.576,.193,.622,.213],[-.629,0,.412,.412]],[[.694,0,.57,.57],[.61,.278,.927,.244],[.453,.401,1.043,.139],[.191,.468,.979,.101],[-.098,.496,.985,.108],[-.374,.493,1.029,.132],[-.593,.427,.967,.154],[-.714,.287,.864,.261],[-.777,0,.558,.558]]],Uh=[[.227,.236,.197,.094,.108,-.056,.119,.031,.04],[.276,.227,.232,.154,.102,-.047,.124,.036,.037],[.32,.158,.235,.067,.219,-.009,.152,.031,.035],[.27,.252,.222,.127,.139,-.059,.124,.042,.044],[.291,.224,.214,.099,.104,-.046,.106,.035,.035],[.253,.227,.201,.111,.103,-.049,.134,.035,.036],[.184,.223,.184,.135,.092,-.071,.118,.034,.035],[.293,.247,.232,.062,.106,-.032,.119,.039,.038],[.354,.319,.321,.017,.134,-.061,.159,.045,.051],[.336,.264,.242,.097,.148,-.045,.148,.041,.043],[.311,.225,.207,.196,.102,-.063,.125,.036,.041],[.351,.302,.284,.151,.19,-.068,.204,.036,.026]],qt=d=>pa(-d*d),ze=d=>So(0,me(ao*d)),lc=class extends gt{offset=0;distant=[];patch(e,t,o,s,i=!1){super.patch(e,t,o,s,i);let r=t+1,n=t>=14?3:t>=6?2:1,a=e>=28?3:e>=6?2:1;for(let l=0;l<e;l+=a){let h=this.offset+l*r,c=this.offset+Oo(l+a,e)*r;for(let f=0;f<t;f+=n){let u=Oo(f+n,t);this.distant.push(h+f,c+f,h+u,c+f,c+u,h+u)}}this.offset+=(e+1)*r}};function ot(d,e,t,o,s,i=6){let r=new $t,n=new $t,a=new $t,l=new $t,h=new $t;d.patch(s,i,e,(c,f)=>{f||(h.set(...t(c)),l.set(...t(So(0,c-.002))),r.set(...t(Oo(1,c+.002))).sub(l).normalize(),c||n.set(po(r.x)<.88?1:0,po(r.x)<.88?0:1,0),a.crossVectors(n,r).normalize(),n.crossVectors(r,a));let u=o(c),p=u*Ae(F*f),m=u*me(F*f);return[h.x+p*n.x+m*a.x,h.y+p*n.y+m*a.y,h.z+p*n.z+m*a.z]},!0)}function Xd(d,e){let t=d.getAttribute("position"),o=d.getAttribute("normal"),s=d.getAttribute("ink"),i=d.getAttribute("uv"),r=d.index,n=new $t,a=new $t,l=new $t,h=new $t,c=new $t,f=new $t,u=new $t,p=new $t,m=e>=8?1700:e===6?1870:3370,[v,b]=ma[e],[,,,,,y,x,g,k]=Uh[e],w=931+e,S=0,U=()=>((w=Math.imul(1664525,w)+1013904223|0)>>>0)/4294967296,G=3*(e>=8?16e3:e===6?24500:32e3),C=new Float32Array(G*8),T=new Int8Array(G*4);for(let H=0;H<8;H++)for(let D=H*3;D<r.count&&S<C.length;D+=24){let oe=r.getX(D),ae=r.getX(D+1),ve=r.getX(D+2),ce=s.getX(oe),se=s.getZ(oe);if(!(ce===0||ce===1||ce===6||ce===7&&e!==7||ce===2&&e!==0||ce===9&&se===6)||se>=8||ce===0&&e===6&&se!==6||ce===2&&e===3&&se===2||e===8&&(ce===6||ce===7))continue;n.fromBufferAttribute(t,oe),a.fromBufferAttribute(t,ae).sub(n),l.fromBufferAttribute(t,ve).sub(n);let I=u.crossVectors(a,l).length()*.5,P=Math.floor(I*m*(ce===1?2.7:ce===2?1.5:1)+U());for(let z=0;z<P&&S<C.length;z++){let M=Ji(U()),B=U()*M,L=M-B,j=1-M;c.copy(n).addScaledVector(a,L).addScaledVector(l,B);let{x:A,y:W,z:R}=c;if(W<.042)continue;let O=ce===1,_=W-v;if(O&&R>b&&((po(A)-x)**2/(g+.01)**2+(_-.036)**2/(k+.01)**2<1.13||po(A)<.129&&_<y+.025&&_>y-.094))continue;h.set(o.getX(oe)*j+o.getX(ae)*L+o.getX(ve)*B,o.getY(oe)*j+o.getY(ae)*L+o.getY(ve)*B,o.getZ(oe)*j+o.getZ(ae)*L+o.getZ(ve)*B).normalize();let K=se===6&&(ce===0||ce===9),X=ce===0&&R>.28,Y=(e===1||e===7)&&(X||O&&_<-.045),J=ce===7&&e===1,ee=me(11*W+7*R+e),V=me(54*A+11*W+1.8*Ae(19*R+9*W)),E=me(51*R-23*W+1.4*Ae(17*A-11*W)),$=.94+.21*V*E+.18*me(23*W+17*R+2*V),re=(e===8?.014:e===9?.018:K?.017:J?.062:O&&!Y?.016:Y?e===7?.043:.076:ce===6||e===7?.017:e===4||e===0?.046:.034)*$*(.68+.91*U());O?p.set(A*5,_*5+.22,-.69):ce===7?p.set(J?-.23:0,J?1:-.2,-.3):p.set(A*(.37+.51*ee),-.91,X?-.16:-.49+.28*ee),p.x+=.22*(U()-.5)-.36*V,p.z+=.19*(U()-.5)-.39*E,p.addScaledVector(h,-p.dot(h)),p.addScaledVector(h,.36+.56*U()).normalize(),u.set(U()-.5,U()-.5,U()-.5).cross(p).normalize(),u.multiplyScalar((J?.0021:Y?.0039:.00255)*(.56+.76*U())),f.copy(c).addScaledVector(p,re),c.addScaledVector(h,-.0024),h.addScaledVector(p,.24).normalize();let fe=i.getX(oe)*j+i.getX(ae)*L+i.getX(ve)*B,de=i.getY(oe)*j+i.getY(ae)*L+i.getY(ve)*B;for(let be=-1;be<=1;be++){let ge=be?c:f;C[S++]=ge.x+be*u.x,C[S++]=ge.y+be*u.y,C[S++]=ge.z+be*u.z,C[S++]=h.x,C[S++]=h.y,C[S++]=h.z,C[S++]=fe,C[S++]=de;let we=S/2-4;T[we]=ce+16,T[we+1]=s.getY(oe),T[we+2]=se,T[we+3]=e+(be?0:16)}}}let N=new Gd,Z=new jd(C.subarray(0,S),8);return N.setAttribute("position",new rc(Z,3,0)),N.setAttribute("normal",new rc(Z,3,3)),N.setAttribute("uv",new rc(Z,2,6)),N.setAttribute("ink",new Ch(T.subarray(0,S/2),4)),N}function Yd(d){let e=new lc,t=new gt,o=d===0,s=d===1,i=d===2,r=d===3,n=d===4,a=d===5,l=d===6,h=d===7,c=d===8,f=d===9,u=d===10,p=d===11,[m,v,,b]=ma[d],[y,x,g,k,w,S,U,G,C]=Uh[d],T=(z,M=0,B=0)=>[z,M,B,d],N=Od[d],Z=N.length-1,H=(z,M)=>{let B=Oo(Z,So(0,z*Z)),L=Oo(Z-1,Math.floor(B)),j=B-L,A=N[So(0,L-1)],W=N[L],R=N[L+1],O=N[Oo(Z,L+2)],_=-.5*j*(1-j)**2,K=-.5*j*j*(1-j),X=1-2.5*j*j+1.5*j*j*j,Y=1-_-K-X,J=_*A[0]+X*W[0]+Y*R[0]+K*O[0],ee=_*A[1]+X*W[1]+Y*R[1]+K*O[1],V=_*A[2]+X*W[2]+Y*R[2]+K*O[2],E=_*A[3]+X*W[3]+Y*R[3]+K*O[3],$=F*M,re=me($),fe=Ae($),de=1+.017*Ae(3*$+8*z)+.009*Ae(8*$-6*z),be=qt((z-.29)*8)*qt((re-.14)*2);return[ee*fe*de*(1-.095*re+.066*be),E+(V-E)*(.5+.5*re),J]};e.patch(40,36,T(0),H,!0);let D=i?.043:.033,oe=z=>y*Ji(So(0,1-z*z))*(1+(l?-.13:r?.208:s||h?.158:o||a?.136:.093)*qt((z+.31)*3.05)+(l?.17:-.052)*z),ae=(z,M)=>{let B=po(z),L=M/x,j=g*Ji(So(0,1-L*L))*Ji(So(0,1-(z/So(1e-4,oe(L)))**2)),A=Oo(1,j/.065),W=p?qt((z/w)**2)*qt(((M-S)/.147)**2):qt(z/w)*qt((M-S-.012)/(i?.104:l?.146:.118)),R=qt((B-w*.56)/(w*.68))*qt((M-S+.033)/(i?.056:.062)),O=qt((B-U)/(G*1.46))*qt((M-D)/(C*1.48)),_=qt((B-U)/.076)*qt((M-D-C-.019+(r?.42:-.18)*(B-U))/.034),K=qt((M-S+.073)/.032)*qt(z/(w*1.1)),X=qt((B-.159)/.095)*qt((M+.068)/.079);return j+A*(k*W+(f?.083:r?.067:o?.056:i||p?.008:.038)*R+.023*K+(l?.002:r?.065:h||s?.044:.026)*X-.011*O+(r?.021:.012)*_)},ve=(z,M,B=0)=>[z,m+M,v+ae(z,M)+B];e.patch(48,76,T(1),(z,M)=>{let B=me(ao*(z-.5)),L=F*M,j=oe(B)*Ae(L);return me(L)>0?ve(j,B*x):[j,m+B*x,v+g*ze(z)*me(L)]},!0);let ce=z=>{let M=po(z)/(i?.226:w);return i?-.045+.023*M**4-.007*M**12:S-(r?.077:.053)-.008*me(ao*M)+.012*M*M},se=z=>{let M=(z*2-1)*(i?.235:w*1.03);return ve(M,ce(M),.001)};if(c||ot(e,T(4),se,z=>(i?.0049:.0044)*ze(z)**.27,38),c){for(let z of[-1,1])e.patch(23,22,T(5,0,z),(M,B)=>{let L=F*B,j=(1-M**2)**.65,A=m+S+.015-.049*ze(.67*M)-.022*M,W=(z>0?.096:.048)*j*(1+.29*ze(M));return[.117*j*Ae(L)*(1-.42*M),A+z*(W*(1+me(L))+.002*j),v+.267+.278*M]},!0);for(let z=-1;z<=1;z++)ot(e,T(9,z,1),M=>[.053*z+.049*M,m+.26+(.097+.019*z)*M+.026*ze(M),v-.091-.175*M],M=>.038*ze(M)**.61,12,8)}else if(!i&&!p){ot(e,T(4),B=>ve(0,S+(ce(0)-S)*B,.002),()=>.0036,8,5);let z=r||f?.065:n?.047:a||u?.043:s?.038:.032,M=(o||l?.51:.74)*z;e.patch(14,26,T(5),(B,L)=>{let j=F*L,A=me(ao*(B-.5)),W=Ae(j)*z*ze(B)*(.92+.34*A),R=S+M*(A+.14*(W/z)**2);return ve(W,R,z*(.117+.49*ze(B)*me(j)))},!0)}for(let z of[-1,1]){let M=(A,W)=>{let R=2*A-1,O=U+R*G,_=ze(A)**(s||h?.6:.5),K=(r?-.14:s||h?.115:.048)*R,X=D+C*(K+(2*W-1)*_+.035*R*R),Y=.0046+.017*_*(1-(2*W-1)**2);return ve(z*O,X,Y)};e.patch(16,11,T(3,z),M);for(let A of[0,1])ot(e,T(3,z,A?1:2),W=>M(W,A),W=>(A?.0047:.0033)*(.51+.49*ze(W)),17);if(a||o||r)for(let A=0;A<4;A++){let[W,R,O]=M(.72+.064*A,1);ot(e,T(3,z,1),_=>[W+z*.031*_,R+(.01+.003*A)*_*_,O+.016*_],_=>.0025*(1-_),5,4)}i&&ot(e,T(1,z,3),A=>{let W=F*A;return ve(z*(U+.043*Ae(W)),D+.042*me(W),-.001)},()=>.012,22,8);let B=p?.092:i?.067:r||f?.033:s||n||a?.021:.018,L=p?S+.035:i?.001:S-.003,j=i||p?.003:r||f?.034:a||n||u?.024:s?.021:.014;if(c||ot(e,T(4,z,1),A=>ve(z*(B+(A-.5)*(i?.012:p?.032:.019)),L+(p?.023*A:o||l?.018*A:.005*me(ao*A)),j),A=>(p?.014:r||f||n||a?.009:.005)*ze(A)**.4,8),!i&&!l&&!a&&!c)for(let A=0;A<9;A++){let W=A%2?1:-1,[R,O,_]=ve(z*w*(.57+.14*(A%3)),S-.012-.012*(A%4)),K=(h||f?.331:o?.286:r||p||u?.139:.218)*(.84+.15*Ae(A*5));ot(e,T(9,z,2),X=>[R+z*K*X,O+(.033*A-.095)*X-.12*X*X+.03*W*ze(X),_+.063*X-.093*X*X],X=>.00162*(1-X**1.5),8,4)}if(c){for(let R=0;R<5;R++)e.patch(15,12,T(11,z,R),(O,_)=>{let K=F*_,X=ze(O)**.61,Y=R*.25,J=.107*X*Ae(K),ee=(.588+.14*ze(Y))*O;return[z*(.296+.133*X+.107*O+.052*X*me(K)),.804-.118*Y-ee*(.99-.63*Y)-J*Y,.081-.116*Y-ee*(.19+.81*Y)+J*(1-.34*Y)]},!0);let A=T(6,z,-1),W=z*.179;ot(e,A,R=>[W-.035*z*R,.034+(b-.034)*R,-.031-.051*R],R=>.064+.031*R,9,10),e.patch(12,22,A,(R,O)=>{let _=F*O,K=Ae(_),X=ze(R)**.51;return[W+.133*X*K+.019*z*R,.043-.016*R+.038*X*me(_),-.103+R*(.313-.047*K*K+.016*Ae(2*ao*K))]},!0);for(let R=-1;R<=1;R++)ot(e,A,O=>[W+.112*R*O,.041-.019*O+.018*ze(O),-.061+(.309-.039*po(R))*O],O=>.026*(1-O**9),11,7);continue}else if(i)for(let A=0;A<3;A++){let W=R=>[z*(.235+(.201+.039*A)*R+.012*ze(R)),m+.086-.067*A+(.214-.11*A)*R-.035*ze(R),v+.004-.061*R*R];ot(e,T(2,z,A),W,R=>.033*(1-R)**.76+.002,16,10);for(let R=1;R<=15;R++)for(let O of[-1,1]){let _=.19+.05*R,[K,X,Y]=W(_),J=.047+.019*ze(_)+.008*me(R*4.8+A);ot(e,T(2,z,A+3),ee=>[K+z*J*(.3+.22*ee-.69*O*(1-A*.48))*ee,X+J*(O*.93+.21)*ee,Y+J*(.35*me(R)-.28*ee)*ee],ee=>.0069*(1-ee)**.67,4,4)}}else if(r){let A=W=>[z*(.193+.163*W+.068*ze(W)),m+.14-.642*W,v+.027+.091*W-.074*W*W];ot(e,T(2,z),A,W=>(.073+.039*W)*ze(W)**.38,17,14);for(let W=0;W<14;W++){let R=W*F/14,O=.929+.068*Ae(1.83*W),_=K=>{let[X,Y,J]=A(K*O),ee=R+.29*me(11*K+R),V=.041+.072*ze(.79*K),E=13*K+.96*Ae(R);return[X+z*(V*Ae(ee)+.023*me(E)+.031*me(26*K+R)*K**6),Y+.024*Ae(26*K+R)*K**6,J+V*me(ee)+.019*Ae(E)-.009*me(19*K)]};if(ot(e,T(2,z,1),_,K=>(.018+.017*ze(K))*(1-K**10),30,8),W<7||W===12){let[K,X,Y]=_(W===3?.978:.34+.586*(W*7%13)/12),J=W===3?.028:.014+.007*ze(W/9);e.patch(11,10,T(2,z,2),(ee,V)=>{let E=J*ze(ee)*(1+.32*Ae(ao*ee));return[K+E*Ae(F*V),X+J*(3.5*ee-2.78),Y+.032+E*me(F*V)]},!0)}}}else e.patch(o?28:16,24,T(2,z),(A,W)=>{let R=F*W,O=z===1?.139:.045,_=ze(A),K=.129,X=.105,Y=.152,J=.232,ee=-.026*A,V=.019,E=.139*(1-.81*A)*_**.43;o?(K=.088,X=.127,Y=.158+.096*z,J=.604-z*.054,ee=-.19*A+.194*A**5,V=-.023,E=(.085+.056*A)*_**.49):s?(K=.134,X=.105,Y=.139,J=.288,ee=.028-.121*A,E=.144*(1-.81*A)*_**.43):h?(K=.156,X=.116,Y=.116,J=.161,ee=.128*A,V=.014,E=.143*(1-.76*A)*_**.36):n?(K=.175,X=.116,Y=.081,J=.176,E=.112*_**.44):f||u||p?(K=f?.256:.187,X=p?.193:f?.064:.099,Y=f?.102:.071,J=p?.151:f?.105:.142,E=(u?.092:.074)*_**.46,ee=-.046-.013*A):(l||a)&&(K=.155,X=l?.058:.093,Y=l?.261:.217,J=l?-.041:.139,E=(l?.065:.073)*_**.61);let $=Y+V*ao*Ae(ao*A)+(o?2*O*A**3:0),re=J-(o?.86*A**6:0),fe=E*Ae(R)/Vh($,re),de=E*(.44*me(R)-.51*So(0,me(R))**3+.13*me(3*R)*_);return[z*(K+Y*A+V*_+(o?.5*O*A**4:0)+re*fe),m+X+J*A-(o?.123*A**7:0)-$*fe,v-.012+ee+de-.32*E*Ae(R)]},!0);if(a){ot(e,T(9,z),A=>[z*(.095+.081*A),m+.166+.14*A,v+.001-.025*A],A=>.024-.006*A,9);for(let A=0;A<8;A++){let W=A*2.4,R=A<4?.093:.058;ot(e,T(9,z,1),O=>[z*(.17+.039*O)+.068*Ae(W)*O*(A<4?.64:1),m+.292+R*O,v-.026+.061*me(W)*O],O=>.027*ze(O)**.68,8,7)}for(let A of[0,1]){let W=(R,O)=>{let K=(A?.069:.117)*ze(R)**.63*(.48+R)*(O*2-1),X=A?.065:.37;return[z*(.213+(A?.502:.623)*R-X*K),.793+X*R+K+.046*ze(R),-.126-.29*R+K*.29+.033*ze(O)*ze(R)]};t.patch(24,9,T(10,z,A),W);for(let R of[0,1])ot(e,T(10,z,A+2),O=>W(O,R),()=>.0046,24,5);for(let R=1;R<=3;R++)ot(e,T(10,z,A+2),O=>W(O,.25*R+.096*me(ao*O*2+R)),O=>.0037-.0027*O,19,4)}}l&&ot(e,T(9,z,1),A=>{let W=A*F*1.69-1.18,R=.161*(1-A)**1.35+.006;return[z*(.253+R*me(W)),m+.177+R*Ae(W),v+.082+.109*A]},A=>(.049-.036*A)*(1+.06*me(151*A))*(1-A**22),76,12);for(let A of[-1,1]){let W=T(6,z,A),R=A>0,O=o&&!R,_=z*(i?.334:R?.232:.268),K=R?.318:-.35,X=a?.049:l||u?.057:i?.048:s||h?.065:n||O||p?.096:.079,Y=(J,ee)=>{let V=F*ee,E=ze(J),$=qt((J-.62)*(O?2.94:4.9)),re=O?.052*E:(i?.107:.032)*E-.111*J*J,fe=i?-.09*A*E:R?-.058*E:.078*$-.054*qt((J-.31)*6),de=O?.155:i?.031:a?.063:n?.116:.087,be=(X*(.86+.19*qt((J-.13)*15))+de*$)*(1-J**9)*Oo(1,J*16);return[_+z*re+be*Ae(V),.019+(b+(O?.187:0)-.019)*J,K+fe+.026*J+(O?1.1:R?1:1.24)*be*me(V)]};if(e.patch(16,12,W,Y,!0),O)for(let J=0;J<23;J++){let ee=J*2.4,V=.121+.049*Ae(3.14*J);ot(e,W,E=>{let $=ee+1.53*E,re=Y(.624+V*me($)*E,(z<0?.5:0)+.69*V*Ae($)*E);return re[0]+=z*(.008+.013*ze(E)),re},E=>.024*ze(E)**.72*(1-.28*E),12,7)}if(i){let J=R?4:5;for(let ee=0;ee<J;ee++){let V=ee/(J-1)-.5;ot(e,W,E=>[_+(.087*z+.143*V)*E,.021+.016*ze(E)-.011*E,K+(.117-.103*V*z-.111*po(V))*E*A],E=>.023*(1-E**7),7)}}else{let J=l||a,ee=J?2:4;for(let V=0;V<ee;V++){let E=2*V/(ee-1)-1;e.patch(7,10,W,($,re)=>{let fe=ze($)**.71,de=J?.096:O?.107:.086;return[_+X*((J?.47:.72)*E+(J?.46:.35)*fe*Ae(F*re)),-.005+de*(.5-.5*Ae(ao*$)),K+(J?.046:.037)+.025*(1-E*E)+(O?.169:n||r?.093:.072)*fe*me(F*re)-.029*$]},!0)}}}}if(u)for(let z=0;z<12;z++)for(let M=0;M<15;M++){let B=13.7*z+5.3*M,L=.216+.061*z+.013*me(B),j=-.046+.042*(M+.5*(z%2))+.006*Ae(B),[A,W,R]=H(L,j);if(W<.245||R>.18&&W<.576)continue;let O=Ae(F*j),_=me(F*j),K=.157+.041*Ae(B*2.7),X=.33+.49*L;e.patch(8,8,T(0,0,9+M%3),(Y,J)=>{let ee=F*J,V=.091*ze(Y)**.68*(1-.41*Y),E=V*Ae(ee),$=.67*V*me(ee),re=K*(Y-.24+.27*ze(Y))+$*X;return[A+O*re-_*E,W+_*re+O*E+.049*Y,R-.223*Y*X+$]},!0)}else if(p){let z=m+.384;e.bead([0,z,v],.127,.111,T(9,0,3)),ot(e,T(9,0,4),M=>[.018*M,z+.093+.054*M,v],M=>.015-.008*M,6,6);for(let M of[-1,1])e.patch(13,9,T(9,M,5),(B,L)=>{let j=F*L,A=.058*ze(B)**.67;return[.013+M*(.164+.032*M)*B,z+.128+.051*ze(B)-.046*B+A*(.22*me(j)+.4*Ae(j)),v+.047*B*M+A*Ae(j)]},!0)}if(l){let z=(M,B,L,j,A)=>{let W=new $t(0,0,1).cross(B).normalize(),R=new $t().crossVectors(B,W);ot(e,T(A?9:0,0,6),O=>{let _=j+8.9*O,K=L*(.79-.61*O),X=L*(.15+.93*ze(.71*O)),Y=K*Ae(_),J=K*me(_);return[M[0]+W.x*Y+R.x*J+B.x*X,M[1]+W.y*Y+R.y*J+B.y*X,M[2]+W.z*Y+R.z*J+B.z*X]},O=>L*(.56-.26*O)*(1-O**9),14,6)};for(let M=0;M<342;M++){let B=1-1.91*(M+.5)/342,L=M*2.4,j=Ji(1-B*B),A=new $t(j*Ae(L),B,j*me(L)),W=H(.5-Math.asin(A.z)/ao,Math.atan2(B,A.x)/F);z(W,A,.071+.017*me(M*45),L*1.7,!1)}for(let M=0;M<106;M++){let B=1-2*(M+.5)/106,L=M*2.4,j=Ji(1-B*B),A=new $t(j*Ae(L),B,j*me(L));A.z>.22&&A.y<.53&&(po(A.x)<.88||A.y>.02)||z([.195*A.x,m+.217*B,v+.204*A.z],A,.048+.009*me(M*7),L,!0)}}function I(z,M,B,L){for(let j=0;j<B;j++)for(let A=0;A<M;A++){let W=j*23.7+A*14.86,R=n?.298:.084,O=(j+.5+R*me(W))/B,_=(A+.5*(j%2)+R*Ae(W*1.04))/M,[K,X,Y]=z(O,_);if(!L&&(X<.227||X>.848||(h?Y<.189&&Y>-.318:Y>.012||po(K)<.12))||L&&(O<.21||O>.95)||n&&(me(W*1.29)<-.53||!L&&Y>-.139+.12*me(W)))continue;let J=T(L?7:0,0,8),ee=n?.91+.21*me(W*1.21):1;e.patch(4,6,J,(V,E)=>{let $=(2*E-1)*ze(V)**.44,re=O+ee*(1.55*V-.73)/B,fe=_+(.607*$+.21*R*me(W)*V)/M,de=z(re,fe),be=(L?.006:n?.011:.009)*(V*1.5-.31+.55*ze(V)-.44*$*$);if(L&&n){let ge=.17-3.13*re;de[0]+=be*Ae(F*fe)*me(ge),de[1]+=be*me(F*fe),de[2]-=be*Ae(F*fe)*Ae(ge)}else L?(de[0]+=be*Ae(F*fe),de[2]+=be*me(F*fe)):(de[0]+=be*Ae(F*fe),de[1]+=be*me(F*fe),de[2]+=be*(1-2*re));return de})}}if((h||n)&&I(H,h?43:50,h?27:31,!1),h||n){let z=(M,B)=>{let L=F*B;if(n){let A=.17-3.13*M,W=(.162+.052*ze(M))*(1-M**14)**.5;return[(.665+W*Ae(L))*me(A),.235+.174*(1-M)**5+W*me(L),-(.698+W*Ae(L))*Ae(A)-.03+.292*(1-M)**11]}let j=(.119-.063*M)*(1-.35*M**15);return[.341*M+.116*me(F*(M-.2))*M+j*Ae(L),.546+.664*M,-.469-.365*me(M*2.86)+j*me(L)]};if(e.patch(39,20,T(7),z,!0),I(z,n?15:9,n?36:15,!0),h){let[M,B,L]=z(1,.25);for(let j=0;j<3;j++){let A=j===0?-1:1,W=j!==2,R=[.442,.476,.084][j],O=(_,K)=>{let X=F*K,Y=.008*Ae(21*X+3*_)*ze(_),J=(W?.121:.077)*ze(_)**.62,ee=J*Ae(X),V=J*(.177*me(X)+.14*Ae(4*X+_));return[M+A*([.246,.39,.381][j]*_+(j?-.046:.06)*ze(_)+ee*R*1.93),B-.048+R*_+(.091-.039*j)*ze(_)-ee*(j?.92:.56)+Y,L-.059-.119*_-.061*ze(_)+V+.41*ee+A*.117*_]};t.patch(26,36,T(7,A,4),O,!0);for(let _=0;_<8;_++)ot(e,T(7,A,5),K=>O(K,.5*_/7),K=>.0036-.0023*K,22,4)}}}else if(s){let z=M=>[.316*M+.127*ze(M),.511+.793*M-.122*ze(M),-.487-.447*ze(.84*M)-.196*M];ot(e,T(7),z,M=>(.183+.058*ze(M))*ze(M)**.64,34,24);for(let M=0;M<11;M++){let B=M*2.4,L=.15+.44*M/10;ot(e,T(7,0,1),j=>{let[A,W,R]=z(L+.41*j),O=.123+.096*me(ao*j*.73);return[A+O*Ae(B+.42*j),W+.085*ze(j*.73),R+O*me(B+.42*j)]},j=>(.068+.054*ze(j))*(1-j)**.77,17,10)}}else if(i){let z=M=>[.294*M+.112*me(7*M),.21+.319*M**3,-.522-.721*M-.049*me(6*M)];ot(e,T(7),z,M=>.161*(1-M)**.78,32,16);for(let M of[-1,1]){let B=(L,j)=>{let[A,W,R]=z(L),O=(M>0?.214+.07*Ae(7*L):.13)*ze(L)**.54;return[A+M*O*j*(.55*me(8*L)+.18*me(24*L)),W+M*O*j,R-.124*j*L]};t.patch(36,9,T(7,M,4),B),ot(e,T(7,M,5),L=>B(L,1),()=>.0044,39,5)}}else if(r)ot(e,T(7),z=>[.066*ze(z),.509+.48*z*z,-.546-.256*ze(.736*z)],z=>(.088+.021*z)*ze(z)**.51,21,12);else if(o)e.bead([0,.472,-.651],.16,.159,T(7));else if(f)ot(e,T(7),z=>[.284*z*z+.083*ze(z),.332-.189*ze(.83*z)+.12*z**5,-.574-.834*z],z=>(.209-.156*z)*(1-z**12)**.53,32,18);else if(c)for(let z=-2;z<=2;z++)ot(e,T(7,z),M=>[.087*z*M,.353+.108*M,-.275-(.402-.017*z*z)*M],M=>.069*ze(M)**.57,12,8);else(l||a)&&ot(e,T(7),z=>[.047*ze(z),.489+(a?.342:.232)*z,-.476-.213*ze(.81*z)],z=>(a?.088:.124)*ze(z)**.58,15,12);for(let z=0;z<4;z++)e.patch(1,1,T(8,z),(M,B)=>[M*2-1,B*2-1,0]);let P=e.geometry();return P.setAttribute("ink",new Ch(new Int8Array(P.getAttribute("ink").array),4)),{body:P,distant:e.distant,fur:i?null:Xd(P,d),film:h||i||a?t.geometry():null}}var Hd=48,va=class{geometry=new qh;mesh;at=this.channel("iAt");frame=this.channel("iFrame");gait=this.channel("iGait");surface=this.channel("iSurface");pose=this.channel("iPose");channel(e,t=4){let o=new Nd(new Float32Array(t*Hd),t);return o.setUsage(Wd),this.geometry.setAttribute(e,o),o}constructor(e,t,o){this.geometry.setIndex(t.index);for(let s in t.attributes)this.geometry.setAttribute(s,t.getAttribute(s));this.geometry.instanceCount=0,this.mesh=new Dh(this.geometry,o),this.mesh.frustumCulled=!1,e.add(this.mesh)}add(e,t,o,s,i,r){let n=this.geometry.instanceCount++;return this.at.setXYZW(n,t,e.y,o,s),this.frame.setXYZW(n,me(e.yaw),Ae(e.yaw),e.slopeX,e.slopeZ),this.gait.setXYZW(n,e.step*e.along,e.swing,e.jump,i),this.surface.setXYZW(n,Number(e.onBed),r,e.skim,e.step*e.across),n}finish(){this.mesh.visible=this.geometry.instanceCount>0,this.mesh.visible&&(this.at.needsUpdate=this.frame.needsUpdate=this.gait.needsUpdate=!0,this.surface.needsUpdate=this.pose.needsUpdate=!0)}},cc=class extends va{head=this.channel("iHead");life=this.channel("iLife");mark=this.channel("iMark");rig=this.channel("iRig");stain=this.channel("iStain",2);fur;film;nearest=1/0;close;distant;detailed=!1;constructor(e,t,o,s){super(e,t,o),this.close=t.index,this.geometry.setIndex(s),this.distant=this.geometry.index,this.mesh.onBeforeRender=()=>{this.geometry.setIndex(this.detailed&&!o.uniforms.uMirror.value?this.close:this.distant)}}attach(e,t,o){let s=new qh;s.setIndex(t.index);for(let r in t.attributes)s.setAttribute(r,t.getAttribute(r));for(let r in this.geometry.attributes)r.startsWith("i")&&r!=="ink"&&s.setAttribute(r,this.geometry.getAttribute(r));let i=new Dh(s,o);return i.frustumCulled=!1,e.add(i),i}finish(){super.finish(),this.mesh.visible&&(this.detailed=this.nearest<8.8,this.head.needsUpdate=this.life.needsUpdate=this.mark.needsUpdate=this.rig.needsUpdate=!0,this.stain.needsUpdate=!0),this.fur&&(this.fur.visible=this.nearest<7.5),this.film&&(this.film.visible=this.mesh.visible,this.film.geometry.instanceCount=this.geometry.instanceCount),this.nearest=1/0}},Xn=class{coats;shade;constructor(e,t,o){let s=o+Hi+nc,i=new ac({uniforms:t,side:Rh,vertexShader:Zt+da,fragmentShader:s}),r=new ac({uniforms:t,side:Rh,vertexShader:Zt+da,fragmentShader:s,transparent:!0,depthWrite:!1,forceSinglePass:!0});this.coats=ma.map((n,a)=>{let{body:l,distant:h,fur:c,film:f}=Yd(a),u=new cc(e,l,i,h);return c&&(u.fur=u.attach(e,c,i),u.fur.layers.set(2)),f&&(u.film=u.attach(e,f,r)),u}),this.shade=new va(e,new _d(2,2,8,8).rotateX(-ao/2),new ac({uniforms:t,defines:{CONTACT:1},vertexShader:Zt+da,fragmentShader:o+nc,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),this.shade.mesh.layers.set(2)}begin(){for(let e of this.coats)e.geometry.instanceCount=0;this.shade.geometry.instanceCount=0}show(e,t,o,s){let{camera:i,world:r,time:n,reduced:a}=t,l=e.x-r.origin.x,h=e.z-r.origin.z,c=i.matrixWorldInverse.elements,f=l-i.position.x,u=h-i.position.z,p=e.y+.55-i.position.y,m=c[0]*f+c[4]*p+c[8]*u,v=-(c[2]*f+c[6]*p+c[10]*u),b=1/i.projectionMatrix.elements[0],y=2.45+po(c[6])*po(p)*2;if(v+y<0||po(m)>(v+y)*b+y)return;let x=n+e.phase,g=e.petAge,k=e.pace,w=e.size*o,S=a?.22:1,U=g<1.9?me(ao*g/1.9):0,G=U*S,C=pa(-((g-.11)**2)*174)+.63*pa(-((g-.72)**2)*137),{kind:T,swing:N,pop:Z,soak:H,interest:D,swim:oe}=e,ae=ma[T],ve=T===0,ce=T===1,se=T===2,I=T===3,P=T===4,z=T===5,M=T===6,B=T===7,L=T===8,j=T===9,A=T===10,W=T===11,R=me(e.stride)*k*(1-.92*e.skim),O=e.turn*k,_=(1-k)*(1-D)*(1-U)*(1-oe),K=So(0,Ae(.91*x+e.dye*3))**4*_,X=e.bask*(1-.84*U)*(1-.43*D),Y=(e.sniff+.4*K)*(1-X)*(1-oe)*S,J=Y*(z?.266:I||ce?.177:se||A?.038:.092)+X*(se?.087:P||W?.162:z?.338:.22),ee=ve?.06*N-.067*R:M?.051*N-.032*R:(se?.009:P?.022:I?.047:B?.019:.033)*(N*N-R*R+.87*R*N),V=g>.72&&g<1.9?me((g-.72)*19)*pa(-5*(g-.72)):0,E=x*(1.93+.11*T+.34*e.dye)+.24*me(x*.93),$=(P||A?.044:.029)*(1-.7*k)*me(E),re=1+S*($-(P?.193:.142)*C+.064*V+ee)+.081*Z,fe=this.coats[T],de=Vh(f,p,u)/w;fe.nearest=Oo(fe.nearest,de);let be=fe.add(e,l,h,w,re,H.wet);fe.fur&&de<7.501&&(fe.fur.geometry.instanceCount=be+1);let ge=So(0,Ae(1.57*x+.46*me(x*1.13)))**6*(1-X),we=ge*me(8.6*x+e.phase),Ve=me(x*(.83+.048*T)+.51*Ae(1.37*x)),Ee=I||j?.31*D+.216*ge:P?.17*D:.097*D,bt=S*(Ve*(.055+Ee)+(P||L?.148:.04)*N-.132*O)+(I?.246:.137)*G*me(11*g)-(P?.247:.071)*X,Et=.066+.245*D+S*(.043*me(E-.68)+.043*R-.56*ee)+(ve?.266:.157)*G-(se?.19:z?.56:.396)*Y-(se?.133:.336)*X+.107*oe,jt=So(0,Oo(1,1.22-po(me((.748+.099*e.dye)*x+.17*me(1.34*x)))*10)),Kt=g<1.55?Oo(1,g*9,(1.55-g)*4):0,ms=X*(.76+.24*me(E*.58))*(1-D),vs=e.look+.131*Ve*(1-D)*S-(P?.82:B?.54:.146)*X;fe.head.setXYZW(be,bt,Et,vs,So(jt*jt*(3-2*jt),Kt,ms));let Es=I?(.17+.45*D+.34*ge)*me(10.2*x):B?.34*me(1.97*x)+.29*we:se?.113*me(2.6*x):ce?.262*me(2.1*x):j?.31*me(2.21*x):P?.116*me(E*.73):.207*me(3.2*x),wn=se?me(4.8*x)*oe:I?-.122*Es+.114*U*me(14*g):B?.071*N:ce?-.051*O:P?-.061*N:j?.082*R:0;fe.pose.setXYZW(be,oe,X,J,wn*S);let _e=s&&g>1.86?-1:g,Ft=e.step*e.swivel;fe.life.setXYZW(be,S*(.082*me(E-1.09)+.19*we+.107*N-.12*R+.069*D)-(ve?.58:.34)*G-(ve||M?.32:.099)*X,S*(Es+(se?.37:.21)*N-.18*R-.36*O)*(1-.81*X)+(I?.92:.48)*G*me(14*g),_e,Ft);let Ct=z?(.19+.37*k+.16*U)*me(19*x+.53*me(2.3*x)):L?.12*ge+.11*D+.22*k+U*(.88+.29*me(17*g)):(ce||B?.282:.139)*we+.061*Ve-.14*O;fe.rig.setXYZW(be,ae[0],ae[1],ae[2]-J*.75-.25*oe,Ct*S*(1-.74*X)),fe.mark.setXYZW(be,e.dye,e.phase,U,S),fe.stain.setXY(be,H.slot,H.stain);let q=this.shade.add(e,l,h,w,T,Ft);this.shade.pose.setXY(q,oe,X)}end(){for(let e of this.coats)e.finish();this.shade.finish()}};import{Color as Jd,DataTexture as $d,DoubleSide as Qd,DynamicDrawUsage as e2,Float32BufferAttribute as t2,Frustum as o2,InstancedBufferGeometry as s2,InstancedInterleavedBuffer as i2,InterleavedBufferAttribute as $i,LinearFilter as n2,Matrix4 as r2,Mesh as a2,RGFormat as l2,ShaderMaterial as c2,Sphere as h2,Vector3 as f2}from"../three/three.module.js";var Eh=`uniform float uTime, uResMotion;
attribute vec4 ink, aRoot, aGene, aBend, aBud, aSap, aJoint;
attribute vec2 aLag;
varying vec3 vPos, vNormal, vSurface, vTrait;
flat varying vec4 vInk, vSap;
flat varying vec3 vBefore;
mat2 swivel(float angle) {
float c=cos(angle), s=sin(angle);
return mat2(c,s,-s,c);
}
void fiddlehead(inout vec3 p, inout vec3 n, float age) {
float size=aJoint.w>1.5 ? .69 : 1.;
vec2 dir=aJoint.w>1.5 ? vec2(cos(2.12),sin(2.12)) : vec2(1.,0.);
float y=(ink.x==0. ? position.y : aJoint.y)/size;
float t=max(0.,y-.105);
float closed=max(aBend.w,1.-smoothstep(.19,.82,age));
if (ink.x==2.) {
float start=.12+.57*y+.034*sin(ink.y);
float open=smoothstep(start,start+.245,age);
float fold=smoothstep(.04+.23*(1.-y),.86,aBend.w);
vec3 limb=p-aJoint.xyz;
float lengthwise=dot(limb.xz,dir);
float side=sign(lengthwise);
mat2 hinge=swivel(side*(.92+.27*uv.x)*max(fold,1.-open));
vec2 plane=hinge*vec2(lengthwise,limb.y);
limb.xz+=dir*(plane.x-lengthwise);
limb.y=plane.y;
p=aJoint.xyz+limb*(.04+.96*open);
float lateral=dot(n.xz,dir);
plane=hinge*vec2(lateral,n.y);
n.xz+=dir*(plane.x-lateral);
n.y=plane.y;
}
if (closed<.001 || t==0.) return;
float curvature=closed*(size<1. ? 3.44 : 2.94);
float angle=t*curvature;
float ca=cos(angle), sa=sin(angle);
float base=size*(-.135*y+.04*sin(3.49*y));
float x=dot(p.xz,dir)-base;
float dy=p.y-size*y;
p.xz+=dir*(size*(1.-ca)/curvature+x*(ca-1.)+sa*dy);
p.y+=size*(sa/curvature-t)-x*sa+dy*(ca-1.);
float nx=dot(n.xz,dir);
n.xz+=dir*(nx*(ca-1.)+n.y*sa);
n.y=n.y*ca-nx*sa;
}
void coastalBloom(inout vec3 p, inout vec3 n, float age) {
vec3 limb=p-aJoint.xyz;
float kind=ink.w, organ=ink.x, id=ink.y;
if (kind==16.) {
bool fan=id<2.;
float start=fan ? .23+.055*abs(id) : .42+.023*id;
float open=smoothstep(start,start+.35,age-.074*uv.x);
if (fan) {
mat2 fanOut=swivel(.94*id*(1.-open));
limb.xy=fanOut*limb.xy;
n.xy=fanOut*n.xy;
limb.x*=.19+.81*open;
} else {
limb.y+=.65*uv.x*(1.-open);
limb.xz*=.08+.92*open;
}
limb*=smoothstep(start-.15,start+.16,age);
} else if (kind==17.) {
if (organ==2.) {
float fall=smoothstep(.56+.023*id,.9+.023*id,age);
mat2 twist=swivel(2.6*(1.-fall)*uv.x);
limb.xz=twist*limb.xz*fall;
n.xz=twist*n.xz;
limb.y*=fall;
} else {
float pleat=organ==3. ? .028*id+.068*uv.x : 0.;
limb.y*=smoothstep(.16,.56,age);
limb.xz*=smoothstep(.26+pleat,.69+pleat,age);
}
} else if (kind==18.) {
float reach=smoothstep(.22+.032*id,.6+.032*id,age);
mat2 turn=swivel(.78*(1.-reach));
limb.xz=turn*limb.xz*reach*reach;
limb.y*=reach;
n.xz=turn*n.xz;
} else if (kind==19.) {
float start=id==14. ? .18 : .28+.014*id+.134*(1.-mod(id,2.));
float rise=smoothstep(start,start+.36,age);
mat2 hook=swivel(1.17*(1.-rise));
limb.xz=hook*limb.xz*rise;
limb.y*=rise*rise;
n.xz=hook*n.xz;
} else {
float start=kind==20. ? .26+.105*step(0.,id)+(organ==2. ? .18*uv.x : 0.)
: .19+.49*min(1.,(id+(organ==3. ? uv.x : 0.))/18.);
float open=smoothstep(start,start+.31,age);
mat2 coil=swivel((kind==20. ? -1.87 : 1.24)*(1.-open));
limb.xy=coil*limb.xy;
n.xy=coil*n.xy;
limb*=open;
}
p=aJoint.xyz+limb;
}
void havenBloom(inout vec3 p, inout vec3 n, float age) {
vec3 limb=p-aJoint.xyz;
float id=ink.y, phase=.93*uTime+6.2831853*aGene.w;
if (ink.w==22.) {
float open=smoothstep(.21+.032*id,.72+.032*id,age);
float pulse=uResMotion*sin(phase+.898*id);
mat2 fan=swivel(.75*(1.-open)+.036*pulse);
limb.xz=fan*limb.xz*(.16+.84*open+.027*pulse);
n.xz=fan*n.xz;
limb*=open;
} else if (ink.w==23.) {
if (ink.x==2.) {
float open=smoothstep(.34,.89,age);
mat2 hinge=swivel(id*(.68*(1.-open)+.057*uResMotion*sin(phase)));
limb.yz=hinge*limb.yz;
n.yz=hinge*n.yz;
limb*=smoothstep(.17,.63,age);
} else {
limb*=smoothstep(.55,.97,age);
}
} else {
float start=.18+.041*id;
float open=smoothstep(start,start+.39,age);
float tip=ink.x==2. ? uv.x*uv.x : 0.;
float flicker=.18*uResMotion*sin(phase*1.47+id+2.2*uv.x);
mat2 curl=swivel(tip*(1.76*(1.-open)+flicker));
limb.xz=curl*limb.xz*open;
n.xz=curl*n.xz;
limb*=open;
}
p=aJoint.xyz+limb;
}
void unfurl(inout vec3 p, inout vec3 n, float age) {
float organ=ink.x, kind=ink.w;
float phase=.5+.5*sin(ink.y*1.71+aGene.w*3.);
if (organ==1. || organ==4.25) {
float tip=organ==1. ? uv.x : ink.z;
float start=.025+.19*phase+.092*tip;
float leaf=smoothstep(start,start+.29,age);
p.xz*=.04+.96*leaf;
p.y=p.y*(.41+.59*leaf)+.29*tip*leaf*(1.-leaf);
} else if (kind==3.) {
fiddlehead(p,n,age);
} else if (kind>=22. && kind<=24.) {
if (organ>=2. && organ<=4.) havenBloom(p,n,age);
if (age>=1.) return;
} else if (kind>=16. && kind<=21. && organ>=2. && organ<=4. && (organ!=4. || kind==17. || kind==18. || kind==21.)) {
coastalBloom(p,n,age);
} else if (organ==2.) {
vec3 limb=p-aJoint.xyz;
float start=.29+.13*phase+.11*uv.x;
if (kind==8.) start=.12+1.24*aJoint.y+.072*uv.x;
if (kind==10.) start=.045+.42*aJoint.y+.066*uv.x;
if (kind==2. || kind==6.) start+=.18*(aJoint.y-.64);
if (kind==13.) start=.32+.22*fract(ink.y/27.02)+.05*uv.x;
float leaf=smoothstep(start,min(.997,start+.36),age);
float shut=1.-leaf;
if (kind==5. || kind==13. || kind==14.) {
limb.z+=shut*(.43*length(limb.xy)+.16*uv.x);
limb.xy*=.095+.905*leaf;
mat2 twist=swivel((kind==13. ? 1.18 : .31)*shut);
limb.xy=twist*limb.xy;
n.xy=twist*n.xy;
} else {
float rise=kind==4. ? .91 : kind==12. ? .26 : .66;
limb.y+=rise*length(limb.xz)*shut;
limb.xz*=.085+.915*leaf;
mat2 twist=swivel(shut*(kind==12. ? 2.12 : .74)*uv.x);
limb.xz=twist*limb.xz;
n.xz=twist*n.xz;
}
p=aJoint.xyz+limb*(.035+.965*smoothstep(start-.18,start+.17,age));
} else if (organ==3. && kind!=15.) {
vec3 limb=p-aJoint.xyz;
float start=.16+.2*aJoint.y;
float drop=smoothstep(start-.09,start+.24,age);
float open=smoothstep(start+.095*uv.x,start+.41+.095*uv.x,age);
limb.xz*=.06+.94*open;
limb.y*=.045+.955*drop;
if (kind==7.) limb.y-=.16*drop*(1.-open)*uv.x;
p=aJoint.xyz+limb;
} else if (organ==4.) {
float start=kind==15. ? .45+.13*aJoint.x : .34+.12*aJoint.y;
p=mix(aJoint.xyz,p,smoothstep(start-.08,start+.34,age));
}
float h=max(0.,p.y);
float shoot=smoothstep(.0,.285+.185*h,age);
p.y+=h*(shoot-1.);
p.xz*=.41+.59*shoot;
}
void main() {
vInk=ink;
vSap=aSap;
vBefore=aBud.rgb;
vTrait=vec3(aGene.zw,aBend.z);
vSurface=vec3(uv,position.y);
mat2 turn=mat2(aGene.x,-aGene.y,aGene.y,aGene.x);
vec3 p=position;
vec3 n=normal;
bool haven=ink.w>=22. && ink.w<=24. && ink.x>=2. && ink.x<=4. && uResMotion>0.;
if (aBud.w<1. || (ink.w==3. && aBend.w>.001) || haven) unfurl(p,n,aBud.w);
float phase=6.2831853*aGene.w;
float lift=1.+.068*aBend.z+.07*(aGene.w-.5);
float span=1.+.155*aBend.z+.14*(aGene.z-.5);
float beat=uTime*(1.16+.35*aGene.z)+phase;
vec2 lean=aBend.xy+uResMotion*vec2(.022*sin(beat),.017*cos(.73*beat+phase));
vec2 bow=lean+.84*aLag;
lift-=.45*dot(bow,bow);
if (ink.x==1. || (ink.x==2. && (ink.w<22. || ink.w>=25.)) || ink.x==4.25) {
float tip=ink.x==4.25 ? ink.z : uv.x;
float open=tip*tip;
float flutter=sin(1.53*beat+ink.y-1.94*tip);
vec2 curl=(open*(.64*aLag-.21*lean))*turn;
p.y+=dot(curl,p.xz)+open*(.026*uResMotion*flutter+.034*aBend.z);
n.xz-=curl*n.y;
p.xz*=1.+open*.056*aBend.z;
if (ink.w==14. && ink.x==2.) {
float a=sign(position.x)*(.16*uResMotion*sin(1.47*beat)-.22*aBend.z);
turn=turn*mat2(cos(a),sin(a),-sin(a),cos(a));
} else if (ink.x==2. && (ink.w==17. || ink.w==20.)) {
float wave=open*uResMotion*smoothstep(.56,.94,aBud.w);
float a=1.64*beat-3.3*tip+.49*ink.y;
p.xz+=wave*vec2(.056*sin(a),.081*cos(a));
}
}
float h=max(0.,p.y);
p.xz=turn*p.xz*span+lean*h*(.29+.57*h)+aLag*h*h*(1.-.23*h);
p.y*=lift;
vNormal.xz=turn*n.xz/span;
vec2 slope=lean*(.29+1.14*h)+aLag*h*(2.-.69*h);
vNormal.y=(n.y-dot(slope,vNormal.xz))/lift;
vPos=aRoot.xyz+p*aRoot.w;
if (ink.x==5.) {
float life=fract(ink.y+aGene.w+.217*uTime*uResMotion);
vPos.y+=(life-.35)*1.22*aRoot.w;
float shine=sin(3.14159265*life)*(.78+.22*cos(beat*2.8+22.*ink.y)*uResMotion);
shine*=smoothstep(.58,.96,aBud.w);
vPos+=vec3((uv-.5)*vec2(.136,.214)*aRoot.w*shine,0.)*mat3(viewMatrix);
vInk.z=shine;
}
gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
}
`;var Gh=`uniform float uResMotion, uCut;
uniform vec4 uBotany[SWATCHES];
varying vec3 vPos, vNormal, vSurface, vTrait;
flat varying vec4 vInk, vSap;
flat varying vec3 vBefore;
vec3 petalDye(int kind, float trait, float u, float margin) {
int base=kind*3;
vec3 throat=uBotany[base].rgb;
vec3 heart=uBotany[base+1].rgb;
vec3 lip=uBotany[base+2].rgb;
if (kind==0) heart.b*=.54+1.58*trait;
else if (kind==1) heart.rg*=vec2(.56+1.68*trait,1.-.68*trait);
else if (kind==2) heart=mix(vec3(.47,.76,1.06),heart,trait);
else if (kind==3) heart.b*=1.61-.93*trait;
else if (kind==4) heart.g*=.44+1.05*trait;
else heart=mix(heart,mix(throat,lip,trait),.23);
vec3 dye=mix(throat,1.14*heart,smoothstep(.025,.509,u));
return mix(dye,1.15*lip,sat(.83*smoothstep(.55,1.,u)+.29*margin));
}
void main() {
if (uMirror>.5 && vPos.y<uLevel-.05) discard;
if (uMirror<.5 && distance(cameraPosition,vPos)<max(.21,uCut)) discard;
vec3 v=normalize(cameraPosition-vPos);
float organ=vInk.x, focus=vTrait.z;
int kind=int(vInk.w);
vec2 uv=vSurface.xy;
if (organ>4.5) {
vec2 d=abs(2.*uv-1.);
float ray=sq(sat(1.-max(d.x,d.y)-8.*d.x*d.y));
if (ray<.026) discard;
vec3 spark=kind==5 ? vec3(1.,.748,.225) : uBotany[kind*3+2].rgb;
vec3 starlight=spark*(.69+8.*ray)*(.72+.72*vInk.z);
gl_FragColor=vec4(atmosphere(starlight,vPos,v),1.);
return;
}
vec3 n=normalize(vNormal);
if (dot(n,v)<0.) n=-n;
float u=uv.x, id=vInk.y, tint=vTrait.x, gene=vTrait.y;
bool blade=organ>.5 && organ<2.5;
float sun=sunlit(vPos,n);
vec2 pixel=fwidth(uv);
float rim=sq(1.-sat(dot(n,v)));
if (organ>4.) {
vec3 r=reflect(-v,n);
vec3 pool=mix(vec3(.003,.057,.061),vec3(.082,.412,.13),tint);
float caustic=sq(sat(dot(refract(-v,n,.752),-KEY)));
vec3 drop=litVarnish(pool,n,v,vPos,1.12,gene,sun)
+vec3(.47,.86,.72)*(.36*rim+sun*sq(sq(caustic)))
+vec3(1.6,1.46,1.17)*pow(sat(r.y),22.);
gl_FragColor=vec4(atmosphere(drop,vPos,v),1.);
return;
}
bool leaf=organ==1. || (kind==3 && blade);
float flutes=kind==11 ? 2. : kind==24 || kind==30 ? 4. : 5.;
float across=blade ? uv.y*2.-1. : cos(TAU*uv.y*flutes);
float w=abs(across);
float distanceToLip=blade ? min(.57*(1.-w),1.-u) : 1.-u;
float edge=1.-smoothstep(0.,.194,distanceToLip);
float hem=1.-smoothstep(.006,.047,abs(distanceToLip-.034));
float tuck=1.-smoothstep(.0,.071,abs(distanceToLip-.103));
float t=uTime*(.09+.31*uResMotion);
vec2 stream=vec2(3.1*u-.19*t,2.3*across+gene*17.+id);
vec2 paintFlow=lattice(stream).xy;
float root=u+.128*paintFlow.x+.053*sin(9.*across+id+gene*TAU-.55*t);
float fold=across*(1.48+.64*u)+.24*paintFlow.y+.157*sin(u*6.24+id+t);
float reach=leaf ? 1.08 : .66+.41*tint;
float costa=across+.042*sin(7.*u+id)*u;
float width=.147-.078*u;
float keel=blade ? 1.-smoothstep(.014,width,abs(costa)) : smoothstep(.74,1.,across);
float gutter=blade ? 1.-smoothstep(.0,.083,abs(abs(costa)-width)) : 0.;
float rib=keel*(1.-smoothstep(.027,.136,pixel.y));
float arch=(5.+3.*gene)*u-reach*w*(.57+.79*w)+.17*across+.092*sin(7.*u+id);
float bladeMask=smoothstep(.04,.18,u)*(1.-smoothstep(.79,.99,u));
float branch=thread(arch,.086-.048*w);
float fork=thread(arch+.91*max(0.,w-.36),.043)*smoothstep(.31,.56,w);
float veins=bladeMask*(1.-edge)*sat(branch+fork*.76);
float vein=sat(.91*rib+(blade ? (leaf ? .93 : .74)*veins : .24*veins));
float pleat=blade ? across*(1.17+.69*u)+.12*sin(5.*u+id+2.8*across)
: uv.y*flutes+.034*sin(6.*u+id);
float pillow=.5+.5*cos(TAU*pleat);
float reliefMask=1.-smoothstep(.11,.45,fwidth(pleat));
float high=mix(.5,pillow,reliefMask);
float fibre=blade ? (7.+6.*gene)*across*(.59+.41*u)+.43*sin(3.1*across+6.*u+id)
: uv.y*(kind==7 ? 36. : 15.)+.26*sin(4.*u+id);
float silk=thread(fibre,.086);
float detail=1.-smoothstep(.034,.147,max(pixel.x,pixel.y));
float grain=0., grainMask=0.;
if (uMirror<.5) {
vec2 cloth=organ==4. ? vec2(5.*u,10.*uv.y+2.25*u) : vec2(21.*u+id,3.4*fibre);
float footprint=length(fwidth(cloth));
if (organ==4.) {
vec2 cell=vec2(floor(cloth.x),mod(floor(cloth.y),10.));
vec4 seed=textureLod(uNoise,(cell+floor(17.*gene+id)+.5)/256.,0.);
vec2 d=fract(cloth)-.5-.24*(seed.xy-.5);
grain=(1.-smoothstep(.0,.125,dot(d,d)))*(.68+.32*seed.a)-.24;
grainMask=1.-smoothstep(.13,.6,footprint);
} else {
grain=lattice(cloth).g;
grainMask=1.-smoothstep(.21,.94,footprint);
}
}
float pile=grain*grainMask;
vec3 honey=vec3(1.46,.647+.247*tint,.043);
vec3 dye;
float radiance=0.;
if (organ<1.5) {
float green=sat(.51*root+.28*tint+.19*cos(id)+.15*paintFlow.y);
dye=mix(vec3(.002,.034,.069),vec3(.042,.47,.136),green);
dye*=.63+.46*smoothstep(.04,.7,u)+.19*pile+.13*silk+.21*high;
dye+=vec3(.157,.265,.067)*vein+vec3(.11,.13,.013)*edge;
if (organ<.5) dye*=.65;
} else if (organ<3.5) {
dye=petalDye(kind,tint,root,edge);
dye=mix(dye,honey,vInk.z*(.72+.22*paintFlow.x));
float tier=uBotany[kind*3].w;
radiance=.067+.085*edge;
if (tier>=2.) radiance+=(tier-1.)*(.128+.118*vein+.096*edge);
if (kind==0 || kind==13) {
float tongues=sat(.5+.5*cos(5.7*fold+2.*paintFlow.y));
float pool=1.-smoothstep(.095,.315,root-.19*tongues);
dye=mix(dye,vec3(.104,.002,.028),.89*pool);
if (kind==13) dye=mix(dye,honey,.54*tongues*smoothstep(.32,.95,u));
} else if (kind==1 || kind==11) {
float lobe=smoothstep(.16,.97,across);
dye=mix(dye,uBotany[kind*3+2].rgb,.47*lobe*smoothstep(.32,.93,root));
radiance+=.19*lobe;
} else if (kind==4 || kind==7) {
bool cap=kind==7;
vec2 freq=cap ? vec2(5.,13.) : vec2(11.,8.);
vec2 cell=uv*freq+id+7.*gene;
vec4 spot=textureLod(uNoise,(floor(cell)+.5)/256.,0.);
float r=length(fract(cell)-.5-.44*(spot.xy-.5));
float aa=max(.001,.53*length(pixel*freq));
float rad=cap ? .14+.19*spot.z : .16;
float dotMask=(1.-smoothstep(rad-aa,rad+aa,r))*step(.57,spot.w)
*(1.-smoothstep(.36,.69,u))*(1.-smoothstep(.1,.53,aa));
if (cap) {
float gill=smoothstep(.77,.85,u);
dye=mix(dye,vec3(1.16,.781,.984),dotMask+(.38+.47*silk)*gill);
radiance+=(.3+.24*silk)*gill+.23*dotMask;
} else dye*=1.-.82*dotMask;
} else if (kind==5) {
dye=mix(dye,honey,.79*smoothstep(.84,1.,abs(across)));
} else if (kind==8 || kind==12) {
float seam=smoothstep(.63,1.,u)*(.36+.64*edge);
dye+=vec3(.29,.53,.57)*seam;
radiance+=.26*seam;
} else if (kind==9) {
float seam=smoothstep(.63,1.,across);
float lamp=sat(1.-sq(2.48*(root-.57)));
dye=mix(dye,honey,seam*.59+.25*lamp);
radiance+=.61*lamp+.24*seam;
} else if (kind==14) {
vec2 q=vec2((u-.663)*5.7,across*1.96);
float r=length(q)+.093*paintFlow.y;
float aa=.064+min(.36,length(pixel*vec2(3.,2.)));
float halo=1.-smoothstep(.08,.08+aa,abs(r-.88));
dye=mix(dye,vec3(.015,.006,.072),1.-smoothstep(.78,.78+aa,r));
dye+=vec3(.12,.96,1.24)*(halo+.93*(1.-smoothstep(.25,.25+aa,r)));
radiance+=.56*halo;
} else if (kind==16) {
float prism=.5+.5*detail*cos(3.*TAU*across+2.8*dot(n,v)+tint);
float beard=(1.-smoothstep(.056,.218,w))*bladeMask*step(2.,id);
dye=mix(dye,vec3(.236,.042,.873),.55*prism*(1.-edge));
dye=mix(dye,honey,beard*(.81+.19*silk));
radiance+=.24*edge+.18*beard;
} else if (kind==17) {
float seam=blade ? edge : smoothstep(.34,.5,abs(uv.y-.5));
float glow=sat(1.-sq(2.76*(u-.59)));
dye=mix(dye,honey,.62*seam+.19*glow);
radiance+=.29*seam+(blade ? .07 : .49)*glow;
} else if (kind==18) {
float rimGold=1.-smoothstep(.024,.084,abs(u-.805));
dye=mix(dye,honey,rimGold);
float bore=smoothstep(.823,.973,u);
dye=mix(dye,vec3(.073,.001,.011),bore);
radiance=radiance*(1.-bore)+.49*rimGold;
} else if (kind==19) {
float bevel=1.-smoothstep(.014,.076+min(.12,pixel.y),min(uv.y,1.-uv.y));
float flash=sq(sat(dot(reflect(-v,n),KEY)));
dye*=.44+.47*mod(id,2.)+.37*flash;
dye+=vec3(.049,.664,.93)*(.63*bevel*detail+flash*flash);
radiance+=.31*bevel*detail;
if (id==14.) dye+=vec3(.22,.69,.72)*(.56+u);
} else if (kind==20) {
if (blade) {
dye=mix(dye,vec3(.94,1.,1.14),smoothstep(.02,.34,u)*.91);
} else {
float spot=smoothstep(.39,.56,.5+.42*sin(17.*u+7.*uv.y*TAU+id)+paintFlow.x);
dye=mix(vec3(1.14,.321,.013),vec3(1.27,.77,.139),.45*spot*detail+.28*silk);
dye=mix(dye,vec3(.84,.034,.012),.81*smoothstep(.36,.51,root+.131*across)*(1.-spot*detail));
float eye=length(vec2(3.4*(u-.166),cos(TAU*uv.y)*.72));
float aa=.021+min(.29,3.4*pixel.x+3.*pixel.y);
dye=mix(dye,vec3(.046,.009,.065),(1.-smoothstep(.093,.093+aa,eye))*detail);
dye+=vec3(1.28,1.07,.62)*(1.-smoothstep(.021,.051+aa,eye))*detail;
}
} else if (kind==21) {
float suture=1.-smoothstep(.028,.146,min(u,1.-u));
float pearl=.5+.5*detail*cos(3.*TAU*uv.y+1.1*sin(.68*id));
dye=mix(vec3(.681,.092,.004),honey,.29+.49*pearl+.15*paintFlow.y);
dye=mix(dye,vec3(1.27,1.03,.59),.83*suture);
if (id==18.) dye*=1.-.94*smoothstep(.16,.76,u);
radiance+=.22*suture;
} else if (kind==22) {
float fall=u+.139*sq(across)+.025*paintFlow.y;
float band=1.-smoothstep(.009,.033+pixel.x,abs(abs(fall-.794)-.083));
float pool=smoothstep(.7,1.,cos(8.7*fall-2.64*t+.86*id));
float seam=detail*band*(1.-smoothstep(.76,.98,w));
dye=mix(dye,vec3(.007,.037,.301),.72*sq(w)*(1.-edge));
dye+=vec3(.041,.8,.96)*(seam+.49*vein)*(.54+.89*pool);
dye=mix(dye,honey,.68*smoothstep(.923,1.,u)*(1.-w));
radiance+=.24*seam+.41*pool*(vein+.56*edge);
} else if (kind==23) {
float ribs=.5+.5*cos(4.*TAU*across);
float strata=detail*cos(15.*TAU*u+.92*paintFlow.x+2.3*ribs)
*(1.-smoothstep(.009,.034,pixel.x));
float film=7.6*dot(n,v)+2.47*paintFlow.x+3.*u+.47*strata;
vec3 nacre=.56+.42*cos(vec3(.12,2.22,4.31)+film);
if (blade) {
dye=mix(dye,nacre,.24+.29*rim+.13*ribs*detail);
dye+=vec3(.22,.17,.12)*(.81*ribs*detail+.37*strata+edge);
radiance+=.14*edge;
} else {
vec3 fire=mix(vec3(.039,.29,.7),vec3(1.2,.491,.149),smoothstep(-.36,.66,n.y));
dye=fire*.67+nacre*(.41+.52*rim)+.17;
radiance+=.36+.26*rim;
}
} else if (kind==24) {
float coal=.5+.5*sin(8.*root-2.24*t+1.8*paintFlow.y+id);
if (blade) {
float charred=smoothstep(.41,.99,w)*(1.-.68*edge);
dye=mix(dye,vec3(.073,.002,.162),.91*charred);
dye+=vec3(1.22,.263,.006)*(vein*(.43+.66*coal)+.37*silk*coal);
radiance+=.21*coal+.25*vein;
} else {
dye=mix(vec3(1.17,.049,.004),vec3(1.55,.89,.083),.39*coal+.46*keel+.15*silk);
radiance+=.84+.41*coal;
}
}
float glossStripe=.14*silk+.23*pile;
dye*=.71+.32*paintFlow.y+.13*vein+.117*sin(5.*fold+.66*t)+glossStripe+.28*high;
dye+=mix(uBotany[kind*3+2].rgb,honey,.21)*(.207*vein+.047*silk+.066*hem*detail);
} else {
dye=mix(vec3(.092,.002,.024),honey,sat(.5+.5*vInk.z));
dye*=.42+.53*u+.16*silk+.77*pile+.11*high;
radiance=.29*max(vInk.z,0.);
}
if (any(greaterThan(vSap.rgb,vec3(0.)))) {
float route=.47*max(0.,vSurface.z);
if (organ>1.5) route+=.082+.19*u;
route+=.054*paintFlow.x-.08*vein;
float arrival=smoothstep(route-.075,route+.12,vSap.a);
float surge=4.*arrival*(1.-arrival);
float wet=any(greaterThan(vBefore,vec3(0.))) ? 1. : arrival;
vec3 sap=mix(vBefore,vSap.rgb,arrival);
float load=organ<1.5 ? .32+.28*vein : organ<3.5 ? .48+.24*vein-.17*edge : .16;
float body=.91+.35*vein+.23*silk+.18*paintFlow.y+.18*edge;
if (kind>=25 && kind<=30 && (organ==2. || organ==3.)) {
load=.97-.38*edge;
body*=.19+.83*smoothstep(.025,.59,root)+.22*vein;
}
dye=mix(dye,sap*body,wet*load);
dye+=sap*(.08+.21*vein+.78*surge)*wet;
radiance+=surge*(.38+.49*vein);
}
if (kind>=28 && kind<=30 && (organ==2. || organ==3.)) {
float trim, recess;
if (kind==28) {
float eye=length(vec2(4.9*(u-.69),2.31*(w-.47)))+.064*paintFlow.y;
trim=1.-smoothstep(.045,.156,abs(abs(eye-.62)-.19));
recess=.69*(1.-smoothstep(.75,1.,eye))*(1.-trim);
} else if (kind==29) {
float seam=abs(across+.62*(1.-u*u));
trim=(1.-smoothstep(.027,.085,seam))*bladeMask;
recess=.56*bladeMask*(1.-smoothstep(.026,.091,abs(seam-.12)));
} else {
trim=smoothstep(.87,.97,u);
recess=gl_FrontFacing ? .82*(1.-trim) : .54*(1.-smoothstep(.026,.076,abs(u-.83)));
}
trim*=.48+.52*detail;
dye=mix(dye*(1.-recess),uBotany[kind*3+2].rgb,.82*trim);
radiance+=.25*trim;
}
float bell=organ==3. ? 1. : 0.;
float tissue=blade ? 1. : bell*.76;
float velvet=kind==10 || kind==14 ? 1. : .52;
float pearl=kind==8 || kind==12 || kind==15 || kind==16 || kind==19 || kind==21 || kind==22 || kind==23 ? .22 : 0.;
float cup=1.-smoothstep(.07,.47,u);
float raised=.0051*pillow+.0017*paintFlow.x+.0043*keel-.0017*gutter+.0027*hem-.0015*tuck;
float ribs=bladeMask*sq(.5+.5*cos(TAU*arch));
vec3 slope=surfaceSlope(vPos,n,raised)*(.33+.67*tissue)*detail*reliefMask;
if (uMirror<.5) {
float fine=1.-smoothstep(.063,.36,fwidth(arch));
slope+=surfaceSlope(vPos,n,.0023*ribs)*fine*tissue;
slope+=surfaceSlope(vPos,n,grain)*(organ==4. ? .0038 : .00056)*grainMask;
}
n=normalize(n-slope*inversesqrt(1.+2.31*dot(slope,slope)));
float polish=.38-.16*velvet+pearl+.23*edge+.24*vein+.119*high+.14*hem*detail;
float gloss=mix(organ==4. ? .45+.27*pile : .55,polish,tissue);
float pocket=detail*(.19*gutter+.17*tuck)+.23*cup*(1.-.48*edge);
vec3 color=litVarnish(dye,n,v,vPos,gloss,fold,sun)*(1.-tissue*pocket);
if (tissue>0.) {
float back=sat(.15-.66*dot(n,SUN)-.21*dot(n,KEY));
float alignment=sq(sat(dot(-v,SUN)));
float depth=(.21+.49*(1.-edge)+.84*vein+.26*cup+.22*high)*(1.+.34*rim);
vec3 filterDye=clamp(dye,0.,1.);
vec3 transmitted=exp(-(3.21-2.63*filterDye)*depth)*(.17+.95*filterDye);
color+=transmitted*vec3(1.31,.91,.65)*tissue*(.13+sun*back*(1.57+1.83*alignment));
vec3 fuzz=mix(sqrt(filterDye),vec3(1.,.76,.59),.22);
color+=fuzz*tissue*(rim*(.23+.34*velvet+.21*pile)+.154*edge+.092*hem*detail)*(.47+.53*sun);
color+=honey*cup*(.047+.175*vein+.18*max(pile,0.))*(.37+.63*sun);
} else if (organ==4.) {
float pollen=sat(.17+pile)*(.37+.63*u);
color+=vec3(1.68,.85,.164)*pollen*(.22+.78*sun*sat(dot(n,SUN))+.36*rim);
}
color+=dye*(radiance+.069+focus*(.28+.25*vein));
color+=focus*(vec3(1.,.806,.482)+dye)*(.061+.38*rim+.14*edge);
color*=.43+.57*smoothstep(-.06,.32,vSurface.z);
gl_FragColor=vec4(atmosphere(color,vPos,v),1.);
}
`;var{sin:Q,cos:ue,PI:Fe,pow:lo,max:co,min:Xo,sqrt:hc,exp:fc,abs:u2}=Math,ws=[0,0,0,0],uc=class extends Xs{fine;joints=[];hinges=new WeakMap;hub=[0,0,0];frond=0;constructor(e){super(),this.fine=e}patch(e,t,o,s,i=!1){super.patch(e,t,o,s,i);let r=this.hinges.get(o),[n,a,l]=r??this.hub,h=r?r[3]:this.frond;for(let c=0;c<(e+1)*(t+1);c++)this.joints.push(n,a,l,h)}blade(e,t,o,s,i){let r=o[0]===1?.019:Xo(.034,.009+.0025*t);o[0]===2&&this.hinges.set(o,[...i??s(0,.5),this.frond]),this.lamina(e,t,o,this.fine?r:0,s)}drop([e,t,o],s,i,r=1,n=0,a=e*17+t*4){let l=s>.06;this.patch(this.fine?l?6:3:2,this.fine?l?10:5:l?6:4,[4,a,r,0],(h,c)=>{let f=(h-.5)*Fe,u=s*ue(f)*(1-n*Q(f));return[e+u*ue(F*c),t+i*Q(f),o+u*Q(F*c)]},!0)}stalk(e,t=.032){this.strand(e,[t*2,t,t*.71,t*.86],ws,this.fine?9:5,this.fine?6:3)}leaves(e){let t=e===1||e===4||e===10||e===12||e===15||e===16;for(let o=0;o<6;o++){let s=o*2.4+e,i=o*4.17+e,r=.41+.09*ue(i),n=(t?.43:.27)+.11*Q(i),a=t?.071:.119,l=(h,c)=>{let f=2*c-1,u=Q(Fe*h),p=s+.41*h*Q(i),m=a*(.037+u*(1.24-.52*h)),v=m*f,b=.018+r*h*(.66+.34*h),y=.012+n*h+(.17+.07*ue(i))*u+m*(.43*f*f+.48*f*Q(i+h*3)+f**4*(.18*Q(8*h+i)-.21*h));return[b*ue(p)-v*Q(p),y,b*Q(p)+v*ue(p)]};if(this.blade(this.fine?6:3,this.fine?4:2,[1,i,0,0],l),this.fine&&o%3===0){let h=o===0?.6666666666666666:.5,[c,f,u]=l(h,.5),p=o===0?.031:.018;this.patch(4,7,[4.25,i,h,0],(m,v)=>{let b=Fe*(m-.5),y=p*ue(b);return[c+y*ue(F*v),f+p*(.58+.89*Q(b)),u+y*Q(F*v)]},!0)}}}disk([e,t,o],s,i){let r=i?8:6,n=i?.54:1;this.hub=[e,t,o];let a=ue(s),l=Q(s),h=(c,f,u)=>[e+n*c,t+n*(f*a-u*l),o+n*(u*a+f*l)];for(let c=0;c<r;c++){let f=c*3.87+t*9;this.blade(this.fine?5:3,i?2:this.fine?6:3,[2,f,0,0],(u,p)=>{let m=2*p-1,v=c*F/r+(i?.41:.13)*u,b=i?.07+lo(Q(Fe*u),.57)*(.46+u):.09+Q(u*2.15),y=m*(i?.113:.245)*b,x=i?0:u*u*(.017*ue(8*m+f)-.081*m*m-.037*fc(-13*m*m)),g=.045+u*(.437+.025*Q(f))+x,k=u*((i?.08:.21)+.054*ue(f))+.04*Q(Fe*u)+b*(.041*m*m+.049*m*Q(f)+.017*u*Q(7*m+f));return h(g*ue(v)-y*Q(v),k,g*Q(v)+y*ue(v))})}if(this.drop(h(0,.054,0),.118*n,.095*n,i?1:-1),!i)for(let c=0;c<8;c++){let f=c*F/8;this.drop(h(.108*ue(f),.091+.019*Q(c*4),.108*Q(f)),.032,.047)}}poppy(){let e=[.037,.767,-.022];this.stalk([[0,-.14,0],[-.064,.24,.051],[.026,.51,.033],e]),this.disk(e,.34,!1)}bells(){let e=[.16,1.136,-.05];this.stalk([[0,-.14,0],[.04,.37,-.03],[-.07,.85,-.08],[.046,1.16,-.07],e]);for(let t=0;t<4;t++){let o=.75+t*2.4,s=ue(o),i=Q(o),r=1.08-t*.083,[n,a,l]=t===3?e:[.27*s,.77+.148*t,.27*i];if(this.hub=[n,a,l],t<3){let h=t===0?[.025,.44,-.037]:[-.037,.47+.16*t,-.062];this.strand([h,[n*.7,a+.017,l*.64],[n,a,l]],[.022,.015,.026],ws,this.fine?5:3,this.fine?4:3)}this.patch(this.fine?6:4,this.fine?15:10,[3,t*2.7,0,0],(h,c)=>{let f=c*F,u=lo(h,5),p=ue(5*f),m=r*(.015+.089*hc(Q(h*Fe*.94))+.097*u)*(1+.062*p),v=.083*h*h*r;return[n+v*s+m*ue(f),a-r*(.249*h+.038*p*u),l+v*i+m*Q(f)]},!0),this.drop([n+.029*s*r,a-.162*r,l+.029*i*r],.035*r,.176*r,1,.52)}}daisies(){for(let e=0;e<3;e++){let t=e*F/3+.36,o=.241*ue(t),s=.241*Q(t),i=[o,.612+.147*e,s];this.stalk([[0,-.12,0],[o*.22,.24,s*.43],[o*.98,i[1]-.21,s*.86],i],.023),this.disk(i,.32+.26*Q(t),!0)}}fern(){for(let e=0;e<2;e++){let t=e?.69:1,o=ue(e*2.12),s=Q(e*2.12),i=(l,h,c)=>[t*(o*l-s*c),t*h,t*(s*l+o*c)],r=l=>-.135*l+.04*Q(3.49*l);this.frond=e+1,this.hub=i(r(.9),.9,0),this.stalk([i(0,-.16,0),i(r(.33),.33,0),i(r(.65),.65,0),i(r(.9),.9,0)],.034*t);let n=e?5:8;for(let l=0;l<n;l++)for(let h=-1;h<=1;h+=2){let c=l/n,f=.19+.69*c+.021*h,u=(.28+.14*Q(Fe*c)-.164*c)*(h>0?1:.87);this.blade(this.fine?4:2,2,[2,l*2.23+h,0,0],(p,m)=>{let v=2*m-1,b=Q(Fe*p),y=.58*Q(5*c+e)+.26*p,x=(.003+.066*b)*v,g=h*u*(1.39*p-.43*p*p);return i(r(f)+ue(y)*g,f+.204*p*p+.069*b+.85*x,Q(y)*g+.57*x+.043*b*v*v)})}let a=(l,h)=>{let c=6.9*l,f=(.035-.021*l)*ue(h*F),u=.177-.135*l+f;return i(r(.9)+.177-u*ue(c),.9+u*Q(c),(.035-.021*l)*Q(h*F))};this.patch(this.fine?21:11,this.fine?6:3,[3,e,.46,0],a,!0),this.drop(a(1,.25),.042*t,.045*t)}this.frond=0}lily(){let e=[.058,.651,.031];this.hub=e,this.stalk([[0,-.13,0],[-.043,.29,.013],[.034,.49,.061],e]);for(let t=0;t<6;t++){let o=t*F/6;this.blade(this.fine?9:5,this.fine?4:2,[2,t*5.1,0,0],(i,r)=>{let n=2*r-1,a=Q(Fe*i),l=o+.23*Q(4*i)+.14*n*a,h=.024+.221*(1-ue(3.98*i)),c=n*(.012+.118*a),f=(.31+.057*ue(3*o))*Q(3.66*i)+.099*i+.055*a*n*n+.03*n*Q(7*i+o);return[e[0]+h*ue(l)-c*Q(l),e[1]+f,e[2]+h*Q(l)+c*ue(l)]});let s=[e[0]+.176*ue(o),1.106+.065*Q(o*2),e[2]+.176*Q(o)];this.strand([e,[e[0]+.041*ue(o),.983,e[2]+.041*Q(o)],s],[.02,.01],[4,o,.72,0],this.fine?4:2,3),this.drop(s,.035,.051,-.85)}this.drop([e[0],.685,e[2]],.086,.081)}orchid(){let e=[0,1.063,.032];this.hub=e,this.stalk([[0,-.16,0],[.086,.35,.036],[-.108,.74,-.106],e],.042);for(let t=0;t<6;t++){let o=t===3||t===4,s=t===5,i=o?t===3?.36:Fe-.36:s?-Fe*.5:Fe*.5+t*F/3,r=ue(i),n=Q(i);this.blade(this.fine?8:5,this.fine?6:4,[2,t*4.27,s?.91:0,0],(a,l)=>{let h=2*l-1,c=lo(Q(Fe*a),o?.54:.84),f=h*(.018+(o?.246:s?.153:.112)*c*(.61+.83*a)),u=(s?.303:.562)*a+.034*c*Q(7*h+t*3)*a,p=(o?.153:s?.423:-.034)*a+.122*c*h*h+.049*Q(5*a+t)*c,m=u*n+f*r;return[u*r-f*n,e[1]+.858*m+.514*p,e[2]-.514*m+.858*p]})}this.drop([0,1.095,.154],.104,.14,1,.23);for(let t of[-1,1]){let o=[t*.493,.684,.256];this.strand([e,[t*.292,1.01,.251],[t*.547,.861,.213],o],[.024,.013,.008],[4,t,1,0],this.fine?8:4,4),this.drop(o,.046,.097,1,.44)}}honeycup(){for(let e of[-1,1]){let t=e*.191,o=e>0?.73:.49,s=-e*.118,i=e>0?1:.79;this.hub=[t,o,s],this.stalk([[0,-.11,0],[t*.22,.19,s*.55],[t,o-.22,s*.73],[t,o,s]],.026);for(let r=0;r<5;r++)this.blade(this.fine?6:3,this.fine?4:2,[2,r*2.6+e,0,0],(n,a)=>{let l=2*a-1,h=Q(n*Fe),c=r*F/5+.14*n,f=i*(.029+.23*Q(2.06*n)-.057*l*l*h),u=i*l*(.029+.164*lo(h,.61)),p=f*ue(c)-u*Q(c);return[t+p,o+i*(.31*n*n+.055*h)-e*.32*p,s+f*Q(c)+u*ue(c)]});if(this.drop([t,o+.061*i,s],.103*i,.097*i),this.fine)for(let r=0;r<6;r++){let n=r*F/6;this.drop([t+.093*i*ue(n),o+.126*i,s+.093*i*Q(n)],.026,.037)}}}plumcap(){for(let e=0;e<3;e++){let t=e*2.4,o=1-.23*e,s=ue(t)*(e?.305:.088),i=Q(t)*.32,r=.574*o;this.hub=[s,r,i],this.strand([[0,-.11,0],[s*.83,r*.43,i*.75],[s,r,i]],[.103*o,.069*o,.058*o],ws,this.fine?6:3,this.fine?7:4),this.patch(this.fine?9:5,this.fine?20:10,[3,e*2.33,0,0],(n,a)=>{let l=a*F,h=n*Fe*.65,c=co(0,(n-.8)*5),f=o*.36*Q(h)*(1-.9*c)*(1+.039*ue(5*l+e));return[s+f*ue(l),r+o*(.084+.287*ue(h)+.045*c)+f*(.13*Q(l+e)+.046*ue(5*l)),i+f*Q(l)]},!0)}}rosette(){this.strand([[0,-.12,0],[0,.28,0],[0,.65,0]],[.079,.06,.021],ws,3,this.fine?6:4);for(let e=0;e<3;e++)for(let t=0;t<7-e;t++){let o=t*F/(7-e)+e*2.4;this.blade(this.fine?6:3,this.fine?4:2,[2,o+e*3,0,0],(s,i)=>{let r=2*i-1,n=Q(s*Fe),a=o+.31*s,l=r*(.013+(.142-.026*e)*lo(n,.72)),h=.012+(.503-.18*e)*s+.074*n,c=.073+.095*e+(.22+.144*e+.068*ue(4*o))*s*s+.103*n+.086*r*r*n;return[h*ue(a)-l*Q(a),c,h*Q(a)+l*ue(a)]})}this.hub=[0,.65,0],this.drop([0,.658,0],.082,.118,1,.32)}foxfire(){let e=[0,1.19,0];this.stalk([[0,-.14,0],[-.08,.32,.035],[.018,.82,-.02],e]);for(let t=0;t<3;t++){let o=t*2.4+.48,s=.317*ue(o),i=.317*Q(o),r=1.26-.191*t,n=1-.115*t;this.hub=[s,r,i];let a=t===0?e:t===1?[.018,.82,-.02]:[-.024,.602,.016];this.strand([a,[s*.7,r+.087,i*.7],[s,r,i]],[.03,.018,.029],ws,this.fine?6:3,4),this.patch(this.fine?8:4,this.fine?20:10,[3,t*2.8,0,0],(l,h)=>{let c=h*F+.47*l,f=n*(.019+.185*lo(Q(Fe*l),.68)*(1.19-.49*l))*(1+.15*ue(5*F*h));return[s+f*ue(c),r-n*.438*l,i+f*Q(c)]},!0),this.drop([s,r-n*.455,i],.042*n,.097*n,1,.42)}}plume(){this.stalk([[0,-.15,0],[0,.41,0],[.041,.92,-.011],[.143,1.26,-.031]]);for(let e=0;e<24;e++){let t=e/24,o=e*2.4,s=1-.67*t*t;this.blade(this.fine?5:3,this.fine?4:2,[2,e*2.1,0,0],(i,r)=>{let n=2*r-1,a=Q(Fe*i),l=o+.41*i,h=(.008+.124*lo(a,.58))*n*s,c=s*(.013+.209*i+.086*a);return[.137*t*t+c*ue(l)-h*Q(l),.391+.815*t+s*(.196*i+.046*a*n*n),-.031*t+c*Q(l)+h*ue(l)]})}this.hub=[.143,1.26,-.031],this.drop([.143,1.26,-.031],.042,.074)}heartvine(){for(let e of[-1,1]){let t=e>0?1:.81,o=s=>[t*e*(s*.86-.2),t*(1.21-.33*(s-.47)**2),t*e*(.161*Q(s*4)-.035)];this.strand([[0,-.12,0],[-e*.16,.51*t,0],o(0),o(.19),o(.58),o(.97)],[.053,.029,.021,.017],ws,this.fine?17:10,this.fine?6:3);for(let s=0;s<3;s++){let[i,r,n]=o(.19+s*.39),a=r-t*(.063+.065*s);this.hub=[i,a,n],this.strand([[i,r+.014,n],[i,a,n]],[.018,.011],ws,2,3),this.patch(this.fine?8:5,this.fine?12:8,[3,e+s*3.2,0,0],(l,h)=>{let c=h*F,f=ue(c),u=Q(Fe*l),p=.153*t*lo(u,.58)*(1.51-1.16*l);return[i+p*f,a+t*(.093*f*f*u-.336*l),n+.58*p*Q(c)]},!0),this.drop([i,a-.343*t,n],.031*t,.063*t,1,.4)}}}moonsail(){let e=[0,.501,0];this.hub=e,this.stalk([[0,-.134,0],[.062,.21,.026],e],.044),this.blade(this.fine?11:6,this.fine?22:11,[2,.76,0,0],(t,o)=>{let s=2*o-1,i=3.73*s-.73*t+.68,r=.5+.5*ue(i-.38),n=.062+.145*Q(Fe*t*.81)+t*t*(.26+.057*s),a=.51*t+(.61*r-.255)*t*t+.084*s*t;return[n*Q(i)+.13*t*t,a+e[1],-n*ue(i)+.21*t*t]}),this.strand([e,[0,.808,.014],[.031,1.043,.105]],[.068,.078,.024],[4,1,.92,0],this.fine?8:4,this.fine?9:5),this.drop([.031,1.043,.105],.029,.037)}firewheel(){let e=[0,.941,0];this.hub=e,this.stalk([[0,-.15,0],[.104,.24,.013],[-.063,.67,-.072],e],.04);for(let t=0;t<14;t++){let o=t*F/14;this.blade(this.fine?8:5,this.fine?4:2,[2,t*1.93,0,0],(s,i)=>{let r=2*i-1,n=Q(s*Fe),a=o+1.24*s*s,l=.106+(.477+.035*ue(t*4))*s-.057*r*n,h=r*(.02+.085*n),c=.102*n+.042*r*n+.09*s*Q(7*s+t*3),f=l*Q(a)+h*ue(a);return[l*ue(a)-h*Q(a),e[1]+.741*f+.671*c,-.671*f+.741*c]}),this.drop([.134*ue(o),e[1]+.099*Q(o)+.04,.051-.09*Q(o)],.033,.036)}this.drop(e,.164,.151,-.94)}moth(){let e=[0,.911,0];this.hub=e,this.stalk([[0,-.14,0],[.033,.261,-.028],[-.086,.66,-.061],e]);for(let t of[-1,1]){for(let s=0;s<2;s++)this.blade(this.fine?10:6,this.fine?8:4,[2,s*3.1+t,0,0],(i,r)=>{let n=2*r-1,a=Q(i*Fe),l=lo(a,.62),h=s?.24*lo(i,6):0,c=n*(.014+(s?.216:.272)*l),f=i*(s?.47:.655)+.034*Q(n*10+3*i)*l,u=(s?-.294:.493)*i+.79*c-h,p=.27*a+.144*l*n*n+.088*n*a;return[t*(f+(s?.55:-.54)*c),e[1]+.94*u+.34*p,.94*p-.34*u]});let o=[.244*t,1.49,.319];this.strand([e,[.053*t,1.182,.103],[.184*t,1.364,.319],o],[.029,.013,.018],[4,t,.71,0],this.fine?8:4,4),this.drop(o,.049,.064)}this.drop([0,.941,.048],.078,.212,.72,.51)}cloudHarp(){let e=[0,.394,0];this.stalk([[0,-.14,0],[.046,.18,.031],e],.055);let t=o=>[.51*o,1.262+.275*o*o,.22*(1-o*o)-.26*o];for(let o of[-1,1]){let s=t(o);this.hub=s,this.strand([e,[.38*o,.63,-.17*o],[.548*o,1.031,-.254*o],s],[.075,.105,.053,.031],[3,o,0,0],this.fine?12:6,this.fine?8:4),this.drop(s,.057,.113,1,.39);for(let i=0;i<3;i++)this.blade(this.fine?6:3,this.fine?4:2,[2,i+.19*o,0,0],(r,n)=>{let a=2*n-1,l=Q(r*Fe),h=.109*a*l;return[o*(.472+.041*i+(.25-.046*i)*l+h),.805+.175*i+.45*r,-.237*o+.062*l+.124*r-.63*h]})}this.strand([t(-1),t(-.5),t(0),t(.5),t(1)],[.034,.05,.034],[3,.93,.33,0],this.fine?14:8,this.fine?6:4);for(let o=-3;o<=3;o++){let[s,i,r]=t(o*.238);this.hub=[s,i,r];let n=[s,.574+.078*(o+3)+.034*ue(o*2),r];this.strand([[s,i,r],n],[.022,.009,.025],[4,o,.84,0],2,4),this.drop(n,.047,.093,1,.48)}}prismIris(){let e=[0,.844,0];this.hub=e,this.stalk([[0,-.14,0],[-.057,.29,.063],[.052,.56,.04],e],.038);for(let t=-1;t<=1;t++){let o=t*.94,s=ue(o),i=Q(o);this.blade(this.fine?8:4,this.fine?12:6,[2,t,0,0],(n,a)=>{let l=2*a-1,h=lo(Q(2.22*n),.86),c=ue(l*3*Fe),f=(.677-.074*t*t)*n+n*n*(.049*c-.145*l*l),u=l*(.014+.225*h);return[i*f+s*u,e[1]+s*f-i*u,-.213*n+.108*t*t*n+h*(.089*l*l+.052*c)]}),this.blade(this.fine?9:5,this.fine?6:4,[2,4+t,0,0],(n,a)=>{let l=2*a-1,h=Fe*.5+t*F/3,c=Q(n*Fe),f=.024+.523*Q(1.94*n),u=l*(.012+.173*c*(.54+1.25*n)),p=.197*Q(n*Fe)-.223*n*n+c*(.066*l*l+.024*ue(9*l+3*n));return[f*ue(h)-u*Q(h),e[1]+p,f*Q(h)+u*ue(h)]});let r=[.117*t,1.082-.058*t*t,.089];this.strand([e,[t*.06,1.035,.008],r],[.026,.012],[4,t,.85,0],this.fine?5:2,4),this.drop(r,.039,.059)}}silkLantern(){let e=[.149,1.406,.064],t=[e[0],.887,e[2]];this.hub=e,this.strand([[0,-.13,0],[-.224,.41,-.101],[-.33,1.102,-.059],[-.18,1.483,.017],e],[.072,.031,.026,.022,.041],ws,this.fine?18:10,this.fine?6:4);for(let o=0;o<8;o++)this.patch(this.fine?9:5,this.fine?6:3,[3,o,0,0],(s,i)=>{let r=2*i-1,n=o*F/8+r*(.44+.14*s)+.54*s,a=Q(Fe*s),l=.024+.29*lo(a,.71)*(1.24-.52*s)+.149*s**5-.057*a*r*r;return[e[0]+l*ue(n),e[1]-.549*s+.094*r*r*s*s,e[2]+l*Q(n)]});this.drop([e[0],1.132,e[2]],.156,.289,.93,.19),this.drop(t,.072,.087);for(let o=0;o<5;o++){let s=o*F/5;this.blade(this.fine?9:5,this.fine?4:2,[2,o,o%2?.64:0,0],(i,r)=>{let n=s+.77*Q(4*i+s),a=.147*i+.045*Q(6*i+s)*i,l=(2*r-1)*(.008+(.052+.033*i)*Q(2.9*i));return[t[0]+a*ue(n)-l*Q(n),t[1]-(.446+.113*ue(2*s))*i+.45*l,t[2]+a*Q(n)+l*ue(n)]})}}coralCrown(){let e=[0,.571,0];this.hub=e,this.stalk([[0,-.12,0],[.076,.204,.071],[-.046,.374,.066],e],.054);for(let t=0;t<10;t++){let o=t>=7,s=o?(t-7)*F/3+.36:t*F/7,i=o?.173:.453,r=(o?.847:.502)+.091*ue(t*4),n=(a,l,h)=>{let c=s+.37*Q(3.68*a),f=i*(1.59*a-.59*a*a)+h;return[f*ue(c)-l*Q(c),e[1]+r*a-(o?.14:.53)*h,f*Q(c)+l*ue(c)]};if(this.patch(this.fine?10:5,this.fine?12:6,[3,t,0,0],(a,l)=>{let h=co(0,5*a-4),c=a*1.25-h*(1+.17*h),f=(.037+.023*Q(Fe*c)+.092*c**5-.026*h)*(1+.086*ue(3*F*l));return n(c,f*Q(F*l),f*ue(F*l))},!0),this.fine||o){let a=n(1.138,0,0);this.strand([n(.81,0,0),n(1,.026,0),a],[.013,.008],[4,t,1,0],this.fine?4:2,3),this.drop(a,.036,.044,1,0,t)}}}starGeode(){let e=[0,.762,0];this.hub=e,this.stalk([[0,-.12,0],[.07,.238,-.061],[-.096,.545,-.027],e],.051);for(let t=0;t<=14;t++){let o=t===14,s=t%2===0,i=t*F/14,r=ue(i),n=Q(i),a=o?6:4;for(let l=0;l<a;l++)this.patch(this.fine||s?3:2,1,[3,t,0,0],(h,c)=>{let f=F*(l+c)/a,u=Q(Fe*h),p=.004+u*(o?.177:s?.146:.111),m=o?.071+.483*h:s?(.585+.077*ue(3*i))*h:.312*h,v=o?0:s?.231*h+.317*u:.626*h,b=p*Q(f),y=v+p*ue(f),x=y*n+b*r;return[y*r-b*n,e[1]+.84*m-.543*x,.543*m+.84*x]})}if(this.fine)for(let t=0;t<7;t++){let o=(t+.5)*F/7,s=.166*Q(o);this.drop([.166*ue(o),e[1]+.216-.543*s,.14+.84*s],.025,.034)}}cloudKoi(){let e=[0,.941,0];this.hub=e,this.stalk([[0,-.14,0],[-.124,.321,.054],[.071,.686,-.048],e],.036),this.drop(e,.117,.125);for(let t of[-1,1]){let o=(i,r,n)=>[t*i,e[1]+t*.844*r+.536*n,.844*n-t*.536*r],s=(i,r,n)=>{let a=.149+2.24*i,l=.323+r;return o(l*ue(a),l*Q(a),.064*Q(Fe*i)+n)};this.patch(this.fine?14:7,this.fine?12:6,[3,t,0,0],(i,r)=>{let n=.002+.027*i+.157*lo(Q(Fe*i),.61)*(1.67-1.46*i);return s(i,n*ue(F*r),.77*n*Q(F*r))},!0);for(let i of[-1,1])this.blade(this.fine?12:6,this.fine?4:2,[2,t*(i<0?2:3),0,0],(r,n)=>{let a=2*n-1,l=Q(Fe*r),h=a*(.005+.094*l),c=.323*ue(2.389)-(.447+.072*i)*Q(2.07*r)+h*Q(3.4*r),f=.323*Q(2.389)+.12*Q(4.73*r)+.221*r*i+h*ue(3.4*r);return o(c,f,.09*l+.091*r*Q(5*r+i)+.054*a*a*l)},e);this.blade(this.fine?6:3,this.fine?4:2,[2,t,.48,0],(i,r)=>{let n=(2*r-1)*(.012+.077*Q(Fe*i));return s(.31+.38*i,-.078-.207*i,.091*Q(Fe*i)+n)},e)}}sunNautilus(){let e=[-.073,.997,0];this.hub=e,this.stalk([[0,-.132,0],[-.135,.318,.092],[-.188,.72,-.035],e],.045);let t=(o,s,i)=>{let r=o*F/9,n=-.406-r,a=.054*fc(.173*r),l=a*(1+s)*Q(n);return[e[0]+a*(1+s)*ue(n),e[1]+.88*l+.475*a*i,-.475*l+.88*a*i]};for(let o=0;o<18;o++)this.patch(this.fine?5:2,this.fine?12:6,[3,o,0,0],(s,i)=>{let r=F*i,n=.483+.079*Q(Fe*s);return t(o+s,n*ue(r),.86*n*Q(r))},!0);this.patch(this.fine?5:3,this.fine?12:6,[3,18,0,0],(o,s)=>{let i=F*s,r=.483*(1-o*o);return t(18+.15*Q(Fe*o)-.36*o*o,r*ue(i),.86*r*Q(i))},!0),this.drop(e,.054,.052,1,0,0);for(let o=-1;o<=1;o++){let s=[.369+o*.133,.46+.076*o*o,.248-.087*o];this.strand([t(17.56,0,0),t(18.29,.21*o,.091),s],[.021,.013,.009],[4,18,.82,0],this.fine?7:3,4),this.drop(s,.038,.063,1,0,18)}}rainParasol(){let e=[.029,1.321,.015];this.hub=e,this.stalk([[0,-.14,0],[-.06,.38,.093],[.08,.839,-.021],e],.039);for(let t=0;t<7;t++){let o=t*F/7,s=.598+.033*ue(4*t),i=(f,u)=>{let p=2*u-1,m=Q(Fe*f),v=f*f*p*p,b=o+.243*m+p*(.473-.145*f**4),y=.018+s*Q(1.74*f)-.113*v,x=.152*m-.237*f*f+.134*v-.059*p*p*m+.037*m*ue(2*Fe*p);return[e[0]+y*ue(b),e[1]+x,e[2]+y*Q(b)]};this.blade(this.fine?8:4,this.fine?6:4,[2,t,0,0],i,e);let r=i(1,.5),[n,a,l]=r,h=.324+.139*Q(4.12*t),c=[n-.053*Q(o),a-h,l+.053*ue(o)];this.strand([r,[n+.036*ue(o),a-.41*h,l+.036*Q(o)],c],[.024,.009,.014],[4,t,.74,0],this.fine?5:3,4),this.drop(c,.053,.104,1,.55,t)}this.drop([e[0],e[1]+.079,e[2]],.103,.159,1,.54,7)}pearlCradle(){let e=[0,.721,-.197];this.hub=e,this.stalk([[0,-.13,0],[.092,.242,-.041],[-.069,.48,-.161],e],.061);for(let t of[-1,1]){let o=t>0?1.396:-.034,s=ue(o),i=Q(o);this.blade(this.fine?8:5,this.fine?32:16,[2,t,0,0],(r,n)=>{let a=2*n-1,l=a*(1.19+.098*r),h=ue(8*Fe*a),c=.031+r*((t>0?.835:.749)-.243*a*a)+.041*h*r**4,f=c*ue(l),u=Q(Fe*r),p=t*(.192*u-.149*r*a*a+.037*h*r-.047*r**5);return[c*Q(l),e[1]+i*f+s*p,e[2]+s*f-i*p]},e)}this.patch(this.fine?10:6,this.fine?16:8,[3,0,0,0],(t,o)=>{let s=(t-.5)*Fe,i=.217*ue(s);return[.052+i*ue(F*o),.797+.216*Q(s),.159+i*Q(F*o)]},!0);for(let t=0;t<5;t++){let o=2.68+.69*t,s=.041+.022*Q(t*2.4);this.drop([.24*ue(o),.688+.016*ue(o),.094+.193*Q(o)],s,s,1,0,0)}}phoenixBud(){let e=[0,.556,0];this.hub=e,this.stalk([[0,-.135,0],[-.071,.23,-.051],e],.048),this.patch(this.fine?10:5,this.fine?16:8,[3,0,0,0],(t,o)=>{let s=o*F+t,i=.188*lo(Q(Fe*t),.68)*(1.35-.71*t)*(1+.092*ue(4*F*o));return[i*ue(s)+.056*t*t,e[1]+.736*t,i*Q(s)]},!0);for(let t=0;t<10;t++){let o=t>=5,s=t*F/5+(o?.62:0);this.blade(this.fine?10:5,this.fine?4:2,[2,t,0,0],(i,r)=>{let n=2*r-1,a=Q(Fe*i),l=a*n*n,h=o?.021+.55*Q(2.21*i):.027+.357*a+.173*i**4,c=s+(o?-.51*i:1.59*i+.329*a)+n*(o?.29:.39)*lo(a,.61),f=h-.068*l+.044*n*a,u=o?.268*a-.117*i*i+.107*l:(.963+.147*ue(5.1*t))*i+.098*a*n;return[f*ue(c)+(o?0:.169*i**3),e[1]+u,f*Q(c)]},e)}}echoOrchid(e){for(let t=0;t<4;t++){let o=t&1,s=t*Fe/2;this.blade(this.fine?9:5,this.fine?12:6,[2,t,0,0],(i,r)=>{let n=2*r-1,a=i*i*(1-ue(Fe*n)),l=n*n,h=s+n*(o?.61:1.04)*(.27+.73*Q(2.43*i+.58))**.62,c=.027+i*(.48-(o?.16:.091)*l)+(o?.036:.071)*a,f=o?-.14*l:.17*l+.098*(t?-n:n),u=e[1]+i*(.26+f)+.024*a*Q(3*Fe*n);return[c*ue(h),u,c*Q(h)]},e),o&&this.blade(this.fine?7:4,this.fine?8:4,[2,t,.29,0],(i,r)=>{let n=2*r-1,a=Q(Fe*i),l=s+.66*n*(.52+.48*a),h=.027+.34*i-.11*i**4*ue(F*n),c=.19*i+.084*a+.095*i*n*n-.072*i**4;return[h*ue(l),e[1]+c,h*Q(l)]},e)}}sailLily(e){for(let t=0;t<5;t++){let o=t*F/5;this.blade(this.fine?10:5,this.fine?8:4,[2,t,0,0],(s,i)=>{let r=2*i-1,n=1.16*(1.012-s*s)**.66,a=o+n*(r<0?r:.23*r),l=.037+.64*s*(1-.19*r*r),h=.104*s+.038*Q(Fe*s)+n*s*(.24*r*r+.084*r+.054*Q(Fe*r));return[l*ue(a),e[1]+h,l*Q(a)]},e)}}charmBells(e){for(let t=0;t<8;t++){let o=t*F/8,s=ue(o),i=Q(o),r=e[1]+(t&1?.31:.41),n=[.42*s,r,.42*i];this.strand([e,[.23*s,r+.04,.23*i],n],[.042,.019,.028],ws,this.fine?7:4,4),this.hub=n;let a=t&1?.25:.31;this.patch(this.fine?8:5,this.fine?16:8,[3,t,0,0],(c,f)=>{let u=F*f,p=ue(4*u),m=c**4,v=(.023+.054*Q(c*Fe)**.6+.108*m)*(1+.084*p),b=a*(c+.086*m*p),y=v*ue(u),x=v*Q(u),g=.42+.6*b+.8*y;return[g*s-x*i,r-.8*b+.6*y,g*i+x*s]},!0);let l=.42+.69*a,h=[l*s,r-.92*a,l*i];this.strand([n,h],[.009,.012],[4,t,.87,0],2,3),this.drop(h,.034,.048,1,.37)}this.hub=e}riverFlower(e){let t=e===Jt.prism,o=e===Jt.air,s=e===Jt.glide,i=e===Jt.chime,r=t?3:o?9:6,n=o||s?.86:.7,a=[0,n,0];if(this.hub=a,this.stalk([[0,-.14,0],[-.048,.26,-.037],[.028,.57,.01],a],.035),e===Jt.echo)this.echoOrchid(a);else if(s)this.sailLily(a);else if(i)this.charmBells(a);else for(let l=0;l<r;l++){let h=F*l/r;this.blade(this.fine?10:5,this.fine?8:4,[2,l,0,0],(v,b)=>{let y=2*b-1,x=Q(v*Fe),g=y*y,k=t?.36*(.14+x)**.6:o?.124*(.07+x)**.67:.214*(.13+Q(2.2*v)),w=h+(o?.57:.18)*v,S=o?.023*g:.094*g,U=y*k,C=.047+(t?.51*v:o?.59*v:.35*Q(v*1.96))-S*x+.04*x*(1-g),T=t?.34*v*v+.11*x*u2(y):o?.31*x*v-.056*v+.095*U:v*(.2+.24*v+.033*ue(l*Fe))+v**4*(.054*ue(y*Fe)-.031*ue(y*F));return[C*ue(w)-U*Q(w),n+T+S*x,C*Q(w)+U*ue(w)]},a);let c=h+.42*F/r,f=ue(c),u=Q(c),p=o?.29:.196,m=[p*f,n+(o?.485:.444)+.055*Q(l*2.4),p*u];this.strand([a,[.149*f,n+.17,.149*u],m],[.016,.007],[4,l,.82,0],this.fine?5:3,3),this.drop(m,.025,.051)}this.drop([0,n+.07,0],.127,.077,-1),this.drop([0,n+(s?.26:o||e===Jt.echo?.36:.535),0],.113,.171,1,.56)}grow(e){switch(e!==8&&this.leaves(e),e){case 0:this.poppy();break;case 1:this.bells();break;case 2:this.daisies();break;case 3:this.fern();break;case 4:this.lily();break;case 5:this.orchid();break;case 6:this.honeycup();break;case 7:this.plumcap();break;case 8:this.rosette();break;case 9:this.foxfire();break;case 10:this.plume();break;case 11:this.heartvine();break;case 12:this.moonsail();break;case 13:this.firewheel();break;case 14:this.moth();break;case 15:this.cloudHarp();break;case 16:this.prismIris();break;case 17:this.silkLantern();break;case 18:this.coralCrown();break;case 19:this.starGeode();break;case 20:this.cloudKoi();break;case 21:this.sunNautilus();break;case 22:this.rainParasol();break;case 23:this.pearlCradle();break;case 24:this.phoenixBud();break;case Jt.tulip:case Jt.prism:case Jt.air:case Jt.echo:case Jt.glide:case Jt.chime:this.riverFlower(e);break}if(uo[e].tier===3||Ol(e))for(let s=0;s<9;s++){let i=s*2.4;this.patch(1,1,[5,s/9,0,0],()=>[.54*ue(i),1.1,.54*Q(i)])}if(this.fine&&e===0)for(let s=0;s<11;s++){let i=s*2.4,r=ue(i),n=Q(i),a=.172+.036*Q(s*4.3),l=[.037+.144*r,.767+.943*a-.048*n,-.022+.333*a+.136*n];this.strand([[.037,.797,-.022],[.037+.105*r,.856-.03*n,.012+.09*n],l],[.012,.006],[4,i,.67,0],3,3),this.drop(l,.021,.03,.98)}let t=this.geometry(),o=t.getAttribute("ink");t.setAttribute("aJoint",new t2(this.joints,4));for(let s=0;s<o.count;s++)o.setW(s,e);return t}},dc=22;function Wh(d){return new i2(new Float32Array(d*dc),dc).setUsage(e2)}var pc=class{mesh;data=Wh(32);constructor(e,t,o,s){let i=new uc(s).grow(o),r=new s2;r.setIndex(i.index);for(let[n,a]of Object.entries(i.attributes))r.setAttribute(n,a);this.mesh=new a2(r,t),this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.bind(),e.add(this.mesh)}bind(){let e=this.mesh.geometry;e.setAttribute("aRoot",new $i(this.data,4,0)),e.setAttribute("aGene",new $i(this.data,4,4)),e.setAttribute("aBend",new $i(this.data,4,8)),e.setAttribute("aBud",new $i(this.data,4,12)),e.setAttribute("aSap",new $i(this.data,4,16)),e.setAttribute("aLag",new $i(this.data,2,20))}grow(){let e=Wh(2*this.data.count);e.array.set(this.data.array),this.mesh.geometry.dispose(),this.data=e,this.bind()}},ba=8,mc=16,ks=ba*mc,vc=class{window=new f2(0,0,1/mc);pixels=new Uint8Array(ks*ks*2);texture=new $d(this.pixels,ks,ks,l2);stamps=[];count=0;dirty=!0;constructor(){this.texture.minFilter=this.texture.magFilter=n2}begin(e){this.window.set(Math.round(e.x),Math.round(e.z),1/mc),this.count=0}add(e,t,o,s){let i=(e-this.window.x)*ba+ks/2-.5,r=(o-this.window.y)*ba+ks/2-.5,n=this.count,a=this.stamps;(a[n]!==i||a[n+1]!==r||a[n+2]!==t||a[n+3]!==s)&&(a[n]=i,a[n+1]=r,a[n+2]=t,a[n+3]=s,this.dirty=!0),this.count+=4}end(){let e=this.stamps,t=this.pixels;if(!(!this.dirty&&e.length===this.count)){this.dirty=!1,e.length=this.count,t.fill(0);for(let o=0;o<e.length;o+=4){let s=e[o],i=e[o+1],r=co(0,Xo(1,e[o+2]/48)),n=ba*.54*e[o+3],a=1/(n*n),l=Xo(ks-1,s+n),h=Xo(ks-1,i+n);for(let c=co(0,Math.ceil(i-n));c<=h;c++)for(let f=co(0,Math.ceil(s-n));f<=l;f++){let u=1-((f-s)**2+(c-i)**2)*a;if(u<=0)continue;let p=(c*ks+f)*2,m=Math.round(255*u*u*u);t[p]>=m||(t[p]=m,t[p+1]=Math.round(m*r))}}this.texture.needsUpdate=!0}}},ya=class{batches;roots=new vc;uniforms;view=new o2;transform=new r2;bounds=new h2;bends=new Map;retire=(e,t)=>{e.frame!==this.frame&&this.bends.delete(t)};frame=0;clock=0;dt=0;constructor(e,t,o){this.uniforms=t,t.uRootPrints={value:this.roots.texture},t.uRootWindow={value:this.roots.window};let s=new Float32Array(uo.length*12),i=new Jd;for(let[a,l]of uo.entries())i.set(l.low).toArray(s,a*12),s[a*12+3]=l.tier,i.set(l.tint).toArray(s,a*12+4),i.set(l.rim).toArray(s,a*12+8);let r=new c2({uniforms:{...t,uBotany:{value:s}},defines:{SWATCHES:uo.length*3},side:Qd,vertexShader:Eh,fragmentShader:o+Gh}),n=uo.length;this.batches=Array.from({length:2*n},(a,l)=>new pc(e,r,l%n,l<n))}reset(){this.bends.clear(),this.clock=this.uniforms.uTime.value}begin(e){this.view.setFromProjectionMatrix(this.transform.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse));let t=this.uniforms.uTime.value;this.dt=Xo(.065,co(0,t-this.clock)),this.clock=t,this.frame++,this.roots.begin(this.uniforms.uWalker.value);for(let{mesh:o}of this.batches)o.geometry.instanceCount=0}add({kind:e,gene:t,sap:o},s,i,r,n,a,l,h=!1,c=1,f=1.3,u){let p=this.uniforms.uWalker.value,m=s-p.x,v=r-p.z,b=i-p.y,y=m*m+v*v;if(!h&&y<64&&this.roots.add(s,i,r,n*(.21+.79*c)),y>=9){let ce=this.bounds;if(ce.center.set(s,i+.82*n,r),ce.radius=1.58*n,!this.view.intersectsSphere(ce)){let se=this.uniforms.uLevel.value;if(ce.center.y+ce.radius<se-.05||(ce.center.y=2*se-ce.center.y,!this.view.intersectsSphere(ce)))return}}let x=this.uniforms.uEye.value,g=s-x.x,k=i-x.y,w=r-x.z,S=l>0||g*g+k*k+w*w<196*n*n,U=this.batches[e+(S?0:uo.length)],G=U.mesh.geometry.instanceCount++;G===U.data.count&&U.grow();let C=U.data.array,T=G*dc;C[T]=s,C[T+1]=i,C[T+2]=r,C[T+3]=n,C[T+4]=ue(a),C[T+5]=Q(a),C[T+6]=(t&65535)/65535,C[T+7]=(t>>>16)/65535;let N=0,Z=0,H=0,D=0,oe=0,ae=this.uniforms.uResMotion.value,ve=b<.46&&b>-1.25&&y<9;if(!h&&ae&&(ve||e===3||this.bends.size)){let ce=this.bends.get(t),se=this.uniforms.uFollower.value,I=ve?Xo(1,1.38*(se.x*se.x+se.y*se.y)):0,P=1.07+.66*I,z=0;if(e===3){let M=this.uniforms.uTouchWorld.value;if(M.w>.04){let B=M.x-x.x,L=M.y-x.y,j=M.z-x.z,A=k+.56*n,W=Xo(1,co(0,(g*B+A*L+w*j)/co(.001,B*B+L*L+j*j))),R=(g-W*B)**2+(A-W*L)**2+(w-W*j)**2;z=Xo(1,M.w*1.68)*co(0,Xo(1,(.49-R)/.34))}}if(!ce&&(ve&&y<P*P||z>0)&&(ce={x:0,z:0,vx:0,vz:0,tipX:0,tipZ:0,curl:0,frame:0},this.bends.set(t,ce)),ce){let M=hc(y),B=ve?Xo(1,(.46-b)*4,(b+1.25)*2):0,L=co(0,1-M/1.07)*B,j=co(0,1-M/P)*B*I,A=(.72*L*L+.37*j)/co(.21,M),W=.23*j/co(1,hc(se.x*se.x+se.y*se.y)),R=this.dt,O=1/(1+R*(14+226*R));ce.vx=(ce.vx+226*R*(m*A-se.x*W-ce.x))*O,ce.vz=(ce.vz+226*R*(v*A-se.y*W-ce.z))*O,N=ce.x+=ce.vx*R,Z=ce.z+=ce.vz*R;let _=R/(R+.063);if(ce.tipX+=_*(N-ce.tipX),ce.tipZ+=_*(Z-ce.tipZ),D=ce.tipX-N,oe=ce.tipZ-Z,e===3){let K=co(z,Xo(1,co(0,(L-.14)*2.5)));H=ce.curl+=(K-ce.curl)*(1-fc(-R*(K>ce.curl?14:2.13)))}(ve||H>.001||z>0||N*N+Z*Z+D*D+oe*oe>1e-5)&&(ce.frame=this.frame)}}if(ae){let ce=this.uniforms.uOrigin.value,se=.89*this.clock-.46*(s+ce.x)-.29*(r+ce.z),I=.047*Q(se+.45*C[T+7]),P=.047*Q(se-.62-.37*C[T+6]+.45*C[T+7])-I;N+=I,Z+=.57*I,D+=P,oe+=.57*P}C[T+8]=N,C[T+9]=Z,C[T+10]=l,C[T+11]=H,C[T+12]=u?.[0]??0,C[T+13]=u?.[1]??0,C[T+14]=u?.[2]??0,C[T+15]=c,C[T+16]=o?.[0]??0,C[T+17]=o?.[1]??0,C[T+18]=o?.[2]??0,C[T+19]=f,C[T+20]=D,C[T+21]=oe}end(){this.bends.forEach(this.retire),this.roots.end();for(let{mesh:e,data:t}of this.batches)e.visible=e.geometry.instanceCount>0,e.visible&&(t.needsUpdate=!0)}};import{MathUtils as z2,Vector3 as c5,Vector4 as h5}from"../three/three.module.js";import{Color as d2,Float32BufferAttribute as p2,GLSL3 as m2,InstancedBufferGeometry as v2,Mesh as Nh,NearestFilter as jh,NoBlending as bc,RGBAIntegerFormat as b2,ShaderMaterial as yc,Triangle as y2,UnsignedIntType as g2,Vector3 as Qi,WebGLRenderTarget as gc}from"../three/three.module.js";var Hh=48,ga=2,Po=12,xc=16,Ao=72,x2=new Qi(0,-1,0),_h=new Qi,Oh=new Qi,Xh=new Qi,to=new Qi,Yh={spray:0,wake:1,paw:2,pearl:3},w2=`
uniform vec3 uPlace[${Po}];
uniform vec4 uSourceSoil[${Po}];
uniform vec2 uTerrace[${Po}];
uniform vec3 uSlope[${Po}];
varying vec3 vPos, vBank;
varying vec2 vCanopy, vSource;
varying vec4 vMirror;
flat varying vec2 vTerrace;
void main(){
    int i=gl_InstanceID;
    vec2 d=position.xy*.011;
    vBank=uSlope[i];
    vPos=uPlace[i]+vec3(d.x,-dot(d,vBank.xz)/max(.2,vBank.y),d.y);
    vSource=uSourceSoil[i].xy+d;
    vCanopy=uSourceSoil[i].zw;
    vTerrace=uTerrace[i];
    vMirror=vec4(0.,0.,0.,1.);
    gl_Position=vec4((position.x+1.+2.*float(i))/${Po}.-1.,position.y,0.,1.);
}`,k2=Zt+`
uniform sampler2D uField;
uniform float uFieldSpan,uEncoded;
uniform vec2 uFieldCenter;
void main(){
    vec2 st=gl_FragCoord.xy/${Ao}.;
    vec2 p=(st-.5)*uFieldSpan+uFieldCenter;
    float h=textureLod(uField,st,0.).b;
    h=mix(h,(h*255.-128.)*.27/127.,uEncoded)+swell(inkSpace(p),p);
    gl_FragColor=vec4((128.+254.*h)/255.,0.,0.,1.);
}`,Yn=class{colors=new Array(Po);pixels=new Uint8Array(Po*16);used=0;busy=!1},xa=class{constructor(e){this.world=e}world;marks=Array.from({length:xc},()=>({kind:"spray",x:0,y:0,z:0,vx:0,vz:0,radius:0,impact:0,amount:0,dye:new d2(0),slot:-1}));count=0;onFeed;batches=[new Yn,new Yn,new Yn];pending;places=new Float32Array(Po*3);soil=new Float32Array(Po*4);terraces=new Float32Array(Po*2);slopes=new Float32Array(Po*3);probe=new Qi;swatch=new gc(2*Po,2,{depthBuffer:!1});coats=new gc(Hh,1,{type:g2,format:b2,depthBuffer:!1,minFilter:jh,magFilter:jh});nextCoats=this.coats.clone();pickupCount={value:0};pickup=new Float32Array(3*ga);pool=new Float32Array(3*ga);absorb;height=new gc(Ao,Ao,{depthBuffer:!1});meter=new Uint8Array(Ao*Ao*4);sampler;survey;surveyRequested=!1;surveying=!1;surveyX;surveyZ=0;nextSurvey=0;epoch=0;left=1/0;back=1/0;bind(e,t){let o=new v2;o.setAttribute("position",new p2([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)),o.setIndex([0,1,2,2,1,3]),this.sampler=new Nh(o,new yc({uniforms:{...e,uPlace:{value:this.places},uSourceSoil:{value:this.soil},uTerrace:{value:this.terraces},uSlope:{value:this.slopes}},vertexShader:w2,fragmentShader:t,defines:{SIPHON:1},depthWrite:!1,depthTest:!1,blending:bc})),this.sampler.frustumCulled=!1,e.uCoats.value=this.coats.texture,this.absorb=new Mo(new yc({glslVersion:m2,defines:{PICKUPS:ga},fragmentShader:Hi,vertexShader:"void main(){ gl_Position=vec4(position,1.); }",uniforms:{uCoats:e.uCoats,uSwatch:{value:this.swatch.texture},uPickupCount:this.pickupCount,uPickup:{value:this.pickup},uPool:{value:this.pool}},depthWrite:!1,depthTest:!1,blending:bc})),this.survey=new Mo(new yc({uniforms:e,vertexShader:"void main(){ gl_Position=vec4(position,1.); }",fragmentShader:k2,depthWrite:!1,depthTest:!1,blending:bc}))}prime(e,t){e.initRenderTarget(this.coats),e.compile(new Nh(this.sampler.geometry,[this.sampler.material,this.absorb.material,this.survey.material]),t)}contextLost(){this.reset(),this.swatch.dispose(),this.coats.dispose(),this.nextCoats.dispose(),this.height.dispose(),this.sampler.geometry.dispose()}reset(){this.count=this.pickupCount.value=0,this.epoch++,this.pending=void 0;for(let e of this.batches)e.colors.fill(void 0),e.busy||(e.used=0);this.left=this.back=1/0,this.nextSurvey=0,this.surveyX=void 0,this.surveyRequested=!1}cancel(e){for(let t of this.batches){let o=t.colors.indexOf(e);o>=0&&(t.colors[o]=void 0)}}wet(e,t,o){let{origin:s,shore:i}=this.world;return this.probe.set(e-s.x,t+.19,o-s.z),i.cast(this.probe,x2,.46,"solid"),i.target?.kind==="bed"||i.target?.kind==="pool"?i.target:void 0}colorCoat(e,t,o,s){let i=3*this.pickupCount.value++;this.pickup[i]=e,this.pickup[i+1]=o,this.pickup[i+2]=t,s?.toArray(this.pool,i)}dip(e,t,o,s,i=0){if(typeof s=="number"&&this.pickupCount.value===ga)return!1;let r=this.wet(e,t,o);if(!r)return!1;if(r.kind==="pool"){for(let S of this.world.floats)if(S.mass===r)return typeof s=="number"?this.colorCoat(s,i,-1,S.color):(this.cancel(s),s.copy(S.color)),!0;return!1}let n=this.pending??this.batches.find(S=>!S.busy);if(!n||n.used===Po)return!1;let{mesh:a}=r,{point:l,triangle:h}=this.world.shore,{geometry:c}=a,f=c.getAttribute("position"),u=c.index.array,p=u[h],m=u[h+1],v=u[h+2];if(this.probe.subVectors(l,a.position),!y2.getBarycoord(this.probe,_h.fromBufferAttribute(f,p),Oh.fromBufferAttribute(f,m),Xh.fromBufferAttribute(f,v),to))return!1;this.pending=n;let b=n.used++;typeof s=="number"?this.colorCoat(s,i,b):(this.cancel(s),n.colors[b]=s),l.toArray(this.places,3*b);let y=c.getAttribute("normal"),x=c.getAttribute("uv"),g=c.getAttribute("canopy");_h.fromBufferAttribute(y,p).multiplyScalar(to.x).addScaledVector(Oh.fromBufferAttribute(y,m),to.y).addScaledVector(Xh.fromBufferAttribute(y,v),to.z).normalize().toArray(this.slopes,3*b);let k=b*4;this.soil[k]=a.position.x+x.getX(p)*to.x+x.getX(m)*to.y+x.getX(v)*to.z,this.soil[k+1]=a.position.z+x.getY(p)*to.x+x.getY(m)*to.y+x.getY(v)*to.z,this.soil[k+2]=g.getX(p)*to.x+g.getX(m)*to.y+g.getX(v)*to.z,this.soil[k+3]=g.getY(p)*to.x+g.getY(m)*to.y+g.getY(v)*to.z;let w=c.getAttribute("uv1");return w&&w.getX(v)>0?(this.terraces[2*b]=a.position.x+f.getX(v)+w.getX(v)-8,this.terraces[2*b+1]=a.position.z+f.getZ(v)+w.getY(v)-8):this.terraces[2*b]=this.terraces[2*b+1]=1e4,!0}stamp(e,t,o,s,i,r,n,a,l,h=1){if(!this.wet(t,o,s))return;let c=this.count;if(c===xc){let u=Yh[e];for(let p=0;p<this.count;p++){let m=Yh[this.marks[p].kind];m<u&&(c=p,u=m)}if(c===xc)return}else this.count++;let f=this.marks[c];f.kind=e,f.x=t,f.y=o,f.z=s,f.vx=i,f.vz=r,f.radius=n,f.impact=a,f.slot=-1,typeof l=="number"?(f.slot=l,f.amount=h):l&&h>0&&l.r+l.g+l.b>0?(f.dye.copy(l),f.amount=h,e==="pearl"&&this.onFeed?.(t,o,s,f.dye)):(f.dye.setRGB(0,0,0),f.amount=0)}surface(e,t){this.surveyRequested=!0;let o=(e-this.left)*(Ao/36)-.5,s=(t-this.back)*(Ao/36)-.5;if(o<0||o>=Ao-1||s<0||s>=Ao-1)return 0;let i=Math.floor(o),r=Math.floor(s),n=o-i,a=s-r,l=4*(i+r*Ao),h=this.meter,c=l+4*Ao;return((1-a)*((1-n)*h[l]+n*h[l+4])+a*((1-n)*h[c]+n*h[c+4])-128)/254}capture(e,t,o){let s=this.pending,i=this.surveyRequested&&!this.surveying&&o>=this.nextSurvey;if(this.surveyRequested=!1,!s&&!i)return;let r=e.getRenderTarget();try{if(s&&(this.sampler.geometry.instanceCount=s.used,e.setRenderTarget(this.swatch),e.render(this.sampler,t)),i){this.nextSurvey=o+.08,e.setRenderTarget(this.height),this.survey.render(e);let n=this.sampler.material.uniforms.uFieldCenter.value;this.surveyX=n.x+this.world.origin.x,this.surveyZ=n.y+this.world.origin.z}}finally{e.setRenderTarget(r)}}finish(e){if(this.pickupCount.value){let o=e.getRenderTarget();e.setRenderTarget(this.nextCoats),this.absorb.render(e),e.setRenderTarget(o);let s=this.coats;this.coats=this.nextCoats,this.nextCoats=s,this.sampler.material.uniforms.uCoats.value=this.coats.texture,this.pickupCount.value=0}let t=this.pending;t&&(t.colors.some(Boolean)?this.collect(e,t):t.used=0,this.pending=void 0),this.surveyX!==void 0&&(this.soundings(e,this.surveyX,this.surveyZ),this.surveyX=void 0)}async collect(e,t){t.busy=!0;let o=this.epoch;try{let s=t.pixels;await e.readRenderTargetPixelsAsync(this.swatch,0,0,2*t.used,2,s);for(let i=0;i<t.used;i++){let r=t.colors[i];if(!r)continue;let n=i*8,a=n+t.used*8;r.setRGB((s[n]+s[n+4]+s[a]+s[a+4])/1020,(s[n+1]+s[n+5]+s[a+1]+s[a+5])/1020,(s[n+2]+s[n+6]+s[a+2]+s[a+6])/1020)}}catch(s){if(o===this.epoch&&!e.getContext().isContextLost())throw s}finally{t.colors.fill(void 0,0,t.used),t.busy=!1,t.used=0}}async soundings(e,t,o){this.surveying=!0;let s=this.epoch;try{await e.readRenderTargetPixelsAsync(this.height,0,0,Ao,Ao,this.meter),s===this.epoch&&(this.left=t-36/2,this.back=o-36/2)}catch(i){if(s===this.epoch&&!e.getContext().isContextLost())throw i}finally{this.surveying=!1}}};var{clamp:m5,damp:v5,smoothstep:Kh}=z2,{abs:b5,atan2:y5,cos:g5,exp:x5,hypot:w5,max:k5,min:z5,PI:M5,sin:S5}=Math;var M2=[["Mallow","Peony","Lulu","Sorbet","Pipkin","Puff","Bramble","Peach"],["Saffron","Ginger","Maple","Cider","Ember","Pecan","Russet","Fig"],["Ripple","Dew","Tide","Minnow","Nori","Pebble","Taffy","Sprig"],["Truffle","Waffle","Butter","Button","Muffin","Dumpling","Churro","Biscuit"],["Juniper","Clove","Plum","Boba","Miso","Mochi","Bean","Pickle"],["Clover","Pollen","Floss","Honey","Lemon","Blossom","Poppy","Sunny"],["Bonbon","Marshmallow","Pearl","Coconut","Bubbles","Wisp","Vanilla","Snowdrop"],["Tango","Tinsel","Dottie","Milk","Sesame","Pudding","Mango","Daisy"],["Inky","Skipper","Pip","Kipper","Beakie","Tern","Skittle","Fizzy"],["Skip","Bram","Plip","Drizzle","Ollie","Kelp","Suds","Puddle"],["Nutmeg","Sorrel","Briar","Thimble","Cress","Chive","Acorn","Basil"],["Tapioca","Cocoa","Crumble","Yuzu","Custard","Nibbles","Fudge","Oat"]],wc=class{slot=-1;dipped=-1/0;pressed=-1/0;charge=0;wet=0;stain=0;dry(e){this.wet=1-Kh(e-this.pressed,.58,5.6),this.stain=1-Kh(e-this.dipped,5,23)}},wa=class{id;kind;rank;homeX;homeZ;nestX;nestZ;parent;station=-1;stranded=0;recall=0;name;phase;dye;size;side;x;z;y=0;bed=0;slopeX=0;slopeZ=0;vx=0;vz=0;yaw;turn=0;look=0;interest=0;sniff=0;pace=0;stride=0;across=0;along=0;swivel=0;step=0;swing=0;jump=0;pop=0;onBed=!0;wake=0;skim=0;swim=0;bask=0;crossing=-1/0;soak=new wc;petAge=2;alarm=0;planIn=0;ready=!1;blocked=!1;constructor(e,t,o,s,i,r,n){this.id=e,this.kind=t,this.rank=s,this.homeX=this.nestX=i,this.homeZ=this.nestZ=r;let a=De(o,s,t);this.name=M2[t][o+s*3&7],this.dye=(a&255)/255,this.phase=(a>>>8&255)*.02454,this.size=(s?.64+.09*(s-1):1.04)+.08*((a>>>16)/65535-.5),this.side=s?s%2?-1:1:o&1?-1:1,this.x=i,this.z=r,this.yaw=n}};import{AdditiveBlending as T2,BufferAttribute as vi,BufferGeometry as Qh,DoubleSide as ef,Group as B2,Mesh as tf,ShaderMaterial as of,Vector2 as F2,Vector3 as en,Vector4 as kc}from"../three/three.module.js";var Zh=`const vec3 BODIES[5] = vec3[5](vec3(.94,.055,.17),vec3(.02,.55,.36),vec3(.035,.42,.86),vec3(1.12,.43,.045),vec3(.5,.56,.95));
const vec3 CRESTS[5] = vec3[5](vec3(1.35,.62,.42),vec3(.72,1.2,.42),vec3(.42,1.15,1.3),vec3(1.5,1.12,.42),vec3(1.25,1.12,.98));
float share(vec4 most,int i) { return i<4 ? most[i] : max(0.,1.-dot(most,vec4(1.))); }
vec3 folded(vec4 most,float fold,float s) {
float lod = paintLod(s), radius = min(.5,.02+.56*fwidth(fold));
float lo = fract(fold)-radius, hi = lo+2.*radius, start = 0.;
vec3 dye = vec3(0.);
for (int i=0;i<5;i++) {
float width = share(most,i);
if (width<=.003) continue;
float end = start+width;
float area = max(0.,min(hi,end)-max(lo,start))+max(0.,min(hi-1.,end)-start)+max(0.,end-max(lo+1.,start));
if (area>0.) dye += area*samplePaint(float(i)+2.,s,lod);
start = end;
}
return dye/(2.*radius);
}
void sheen(vec4 most,out vec3 body,out vec3 crest) {
body = crest = vec3(0.);
for (int i=0;i<5;i++) {
float width = share(most,i);
body += width*BODIES[i];
crest += width*CRESTS[i];
}
}
`;var Jh=`uniform float uTime;
uniform vec3 uSallan;
attribute vec4 ink;
attribute float organ;
varying vec3 vPos, vNormal;
varying vec2 vUv;
varying vec4 vInk;
varying float vOrgan;
void main() {
vec3 p = (modelMatrix*vec4(position,1.)).xyz;
float h = position.y, u = uv.x, t = uTime+uSallan.z;
float petal = step(2.5,organ)*step(organ,3.5), leaf = step(.5,organ)*step(organ,2.5);
vec2 wind = vec2(sin(.83*t)+.35*sin(1.9*t+1.),cos(.67*t+.6)+.3*sin(1.6*t))*.021*uSallan.x;
p.xz += wind*h;
p.y += uSallan.x*(petal*.05*u*u*sin(1.17*t+ink.y)+leaf*.03*u*u*sin(.9*t+ink.y*2.));
vPos = p; vUv = uv; vInk = ink; vOrgan = organ;
vNormal = mat3(modelMatrix)*normal;
gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}
`;var $h=`uniform sampler2D uReflection;
uniform float uCut;
uniform vec4 uDrive;
uniform vec4 uBoya;
uniform vec3 uHal;
uniform vec2 uVurgu;
uniform vec3 uPolen;
varying vec3 vPos, vNormal;
varying vec2 vUv;
varying vec4 vInk;
varying float vOrgan;
void main() {
vec3 p = vPos;
if (uMirror>.5 && p.y<uLevel-.05) discard;
vec3 v = normalize(cameraPosition-p);
vec3 n = normalize(vNormal);
bool under = dot(n,v)<0.;
if (under) n = -n;
float o = floor(vOrgan+.5), id = vInk.y, t = uTime, u = vUv.x;
bool sheet = o>.5 && o<3.5;
float across = 2.*vUv.y-1., w = abs(across);
float climb = o<.5 ? .4*u : o<1.5 ? .24+.34*u : o<2.5 ? .4+.1*u : o<3.5 ? .44+.56*u : .5;
float spine = across+.055*sin(6.*u+id)*sin(3.1416*u);
float rib = 1.-smoothstep(.012,.075-.045*u,abs(spine));
float bough = u*6.4+.3*sin(id)-abs(spine)*(1.05+1.25*abs(spine));
float inside = smoothstep(.03,.17,u)*(1.-smoothstep(.87,.985,u));
float branch = thread(bough,.052)*inside, twig = thread(2.*bough+.6*abs(spine),.043)*inside*smoothstep(.28,.6,w);
float vein = sheet ? sat(rib+.86*branch+.55*twig) : 0.;
vec2 q = knead(vec2(1.45*across+id,2.7*u-.07*t),.15*t);
if (o<.5) { q = knead(vec2(2.*cos(TAU*vUv.y)+id,5.*u+sin(TAU*vUv.y)),.15*t); vein = thread(4.*vUv.y+4.6*u+.11*sin(7.*u+id),.1); }
float band = .74*q.x+.21*sin(1.9*q.y), edge = o==3. ? max(smoothstep(.74,1.,w),smoothstep(.86,1.,u)) : 0.;
float level = 1.24*uHal.x-.1;
float wet = step(.0001,uHal.x)*smoothstep(-.085,.045,level-climb+.17*vein);
float lead = (1.-smoothstep(.9,1.,uHal.x))*uHal.x*exp(-sq((level-climb+.07)*9.));
vec4 fine = n4(vec2(11.*q.x+id,4.3*q.y));
float fold = .5+.5*cos(TAU*band), silk = thread(band*6.4+.2*fine.x,.075);
vec3 husk = mix(vec3(.43,.45,.56),vec3(.94,.90,.89),smoothstep(.1,.93,fold));
husk *= .74+.3*u+.13*fine.y;
husk = mix(husk,vec3(.27,.29,.40),.55*vein+.18*silk);
vec3 body, crest;
sheen(uBoya,body,crest);
vec3 lush = folded(uBoya,1.3*band+.2*sin(1.7*q.y),.41*band+.12*u);
lush = mix(lush,crest,sat(.55*sq(edge)+.2*silk+.25*smoothstep(.7,1.,u)*(o==3. ? 1. : .2)));
lush = mix(lush,crest*1.15,vein*(.35+.3*fold));
if (uBoya.w>.5) { float l=dot(lush,vec3(.3,.55,.15)); lush=mix(lush,vec3(1.25,.9,.06)*(.3+1.15*l),.86); crest=mix(crest,vec3(1.3,1.12,.5),.8); }
float glow = .24;
vec3 leafy = mix(vec3(.02,.21,.12),vec3(.25,.62,.2),.4*fold+.45*vein+.2*u);
if (o<2.5) { lush = leafy; crest = vec3(.5,1.05,.45); glow = .06; }
if (o==3.) lush = mix(lush*.38,lush,smoothstep(.04,.42,u));
if (o==4.) { lush = mix(vec3(.95,.78,.62),vec3(1.05,.92,.6),u); glow = .1; }
if (o==5.) { float grain = smoothstep(.35,.75,n4(vec2(31.*vUv.y+id,23.*u)).x+.2*fine.y); lush = mix(uPolen*.55,uPolen*1.35,grain); glow = .5; }
if (o==6.) { float below = 1.-smoothstep(.36,.5,u); lush = mix(vec3(.98,.9,.72),vec3(.42,.74,.24),below);
lush = mix(lush,mix(vec3(.92,.12,.09),vec3(1.05,.5,.1),fold*.5+.2*u),uHal.y*below); if (under) lush = mix(vec3(1.05,.86,.7),lush,.18); glow = under ? .22 : .08+.3*uHal.y*below; }
if (o==7.) { lush = mix(vec3(.95,.36,.52),vec3(1.2,.75,.7),fold); glow = .2; }
if (o==8.) { lush = mix(vec3(1.,.95,.82),vec3(.36,.17,.07),uHal.y); glow = .2*(1.-uHal.y); }
if (o==3. || o==4. || o==5.) lush = mix(lush,vec3(.42,.3,.24)*(.7+.4*fold),uHal.z);
vec3 dye = mix(husk,lush*(1.+.16*fine.z),wet);
float ridge = .022*rib+.007*branch+.011*fold+.005*fine.x+.012*edge;
float resolved = 1.-smoothstep(.02,.07,fwidth(u)+.5*fwidth(across));
if (sheet) n = normalize(mix(n,relief(p,n,ridge),resolved));
vec3 receiver = p;
if (sheet && dot(n,KEY)<0.) receiver -= n*.1;
float sun = sunlit(receiver,n), rim = sq(1.-sat(dot(n,v)));
float gloss = o==7. ? 1.3 : o==5. ? .3 : .62+.34*wet+.16*vein;
vec3 color = litVarnish(dye,n,v,p,gloss,band,sun);
if (sheet) {
float back = sat(.2-.8*dot(n,KEY)), forward = sq(sat(dot(-v,SUN)));
vec3 through = clamp(.75*dye+.1,0.,1.);
color += through*exp(-(2.5-2.*through)*(.5+.4*vein))*vec3(1.3,.95,.74)*(.15+sun*back*(1.05+1.7*forward));
}
color += mix(sqrt(max(dye,0.)),vec3(1.,.86,.74),.3)*rim*(.2+.2*edge);
color += wet*(lush*glow+(o<3.5 && o>2.5 ? crest*vein*.14 : vec3(0.)))*(1.-.7*uHal.z);
color += lead*crest*(1.1+vein);
if (uVurgu.y>0. && abs(o-uVurgu.x)<.5) color += (vec3(1.1,.95,.5)*.4+lush*.35)*uVurgu.y*(.55+.45*sin(4.*t));
if (uMirror<.5) color += environmentLobe(uReflection,reflect(-v,n),2.1-.7*wet)*(.05+.25*rim);
gl_FragColor = vec4(haze(glazeAt(p,color,uDrive),p,v),1.);
}
`;var{cos:Dt,max:Hn,min:Kn,PI:Yo,sin:nt,sqrt:I2}=Math,mo=2*Yo,Uo=(d,e,t)=>{let o=Hn(0,Kn(1,(t-d)/(e-d)));return o*o*(3-2*o)},zs=(d,e,t)=>d+(e-d)*t,sf=d=>d>.93,$s={mercan:{boya:new kc(.82,0,0,.18),polen:new en(1.25,.55,.04),yaprak:5,en:1.06,boy:1.62,sivri:.3},mavi:{boya:new kc(0,.12,.8,0),polen:new en(1.15,1.02,.22),yaprak:7,en:.66,boy:1.72,sivri:1},sari:{boya:new kc(.08,0,0,.84),polen:new en(.95,.2,.12),yaprak:9,en:.5,boy:1.42,sivri:.55}},nf=(d,e,t)=>zs((24+66*Uo(0,.4,d)+34*Uo(.42,1,d))*Yo/180,(t+26*Uo(.05,.5,d)-44*Uo(.6,1,d))*Yo/180,e),ka=6,rf=1.1,za=1.42,af=5,tn=class{constructor(e,t,o,s,i,r=1.05){this.tur=o;this.at=s;this.yaw=i;this.boy=r;let n=$s[o],a=[],l=[],h=[],c=[],f=(w,S,U,G,C=0)=>{let T=a.length/2;this.sheets.push({first:T,rows:w,across:S,closed:U});for(let N=0;N<=w;N++)for(let Z=0;Z<=S;Z++){if(a.push(N/w,Z/S),l.push(2,C,1,0),h.push(G),!N||!Z)continue;let H=T+N*(S+1)+Z,D=H-S-1;c.push(D-1,H-1,D,H-1,H,D)}};f(16,10,!0,0);for(let w=0;w<5;w++)f(9,6,!1,1,w*1.9);for(let w=0;w<5;w++)f(8,6,!1,2,w*2.3);for(let w=0;w<n.yaprak;w++)f(16,12,!1,3,w*2.4+.5);for(let w=0;w<ka;w++)f(10,6,!0,4,w),f(9,12,!0,5,w*1.7);f(28,28,!0,6);for(let w=0;w<3;w++)f(8,10,!0,7,w);for(let w=0;w<af;w++)f(7,9,!0,8,w);let u=a.length/2,p=this.g;p.setAttribute("position",new vi(new Float32Array(3*u),3)),p.setAttribute("normal",new vi(new Float32Array(3*u),3)),p.setAttribute("uv",new vi(Float32Array.from(a),2)),p.setAttribute("ink",new vi(Float32Array.from(l),4)),p.setAttribute("organ",new vi(Float32Array.from(h),1)),p.setIndex(c);let m=new of({side:ef,vertexShader:Jh,fragmentShader:t+Zh+$h,uniforms:{...e,uSallan:{value:new en(1,0,s.x*1.7)},uBoya:{value:n.boya},uHal:{value:this.hal},uVurgu:{value:this.vurgu},uPolen:{value:n.polen}}}),v=new tf(p,m);v.frustumCulled=!1,v.layers.enable(1),this.root.add(v),this.root.rotation.set(.3,i,0,"YXZ");let b=48,y=8,x=new Float32Array((b+1)*(y+1)*3),g=new Float32Array((b+1)*(y+1)*2),k=[];for(let w=0;w<=b;w++)for(let S=0;S<=y;S++){let U=w/b,G=w*(y+1)+S,C=mo*S/y,T=.034+.016*nt(Yo*U),[N,Z,H]=this.tupNoktasi(U);if(x.set([N+T*Dt(C),Z,H+T*nt(C)],3*G),g.set([U,S/y],2*G),w&&S){let D=G,oe=G-y-1;k.push(oe-1,D-1,oe,D-1,D,oe)}}this.tupYol=new Qh,this.tupYol.setAttribute("position",new vi(x,3)),this.tupYol.setAttribute("uv",new vi(g,2)),this.tupYol.setIndex(k),this.tup=new tf(this.tupYol,new of({transparent:!0,depthWrite:!1,blending:T2,side:ef,uniforms:{uBoy:this.isik,uTime:e.uTime,uPolen:{value:n.polen}},vertexShader:"varying vec2 v; void main() { v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`varying vec2 v; uniform float uBoy,uTime; uniform vec3 uPolen;
        void main() { if (v.x>uBoy) discard; float bas=exp(-60.*(uBoy-v.x)); float dalga=.6+.4*sin(26.*v.x-5.*uTime);
          gl_FragColor=vec4((uPolen+.25)*(.75*dalga+2.*bas),.95); }`})),this.tup.frustumCulled=!1,this.tup.layers.set(2),this.tup.visible=!1,this.tup.renderOrder=6,this.root.add(this.tup),this.poz()}tur;at;yaw;root=new B2;hal=new en;vurgu=new F2(0,0);sheets=[];g=new Qh;tupYol;tup;isik={value:0};open=0;kesit=0;dokul=0;hedef={uyan:0,open:.12,kesit:0,meyve:0,solma:0,dokul:0,tup:0};tupBoy=0;pozlu="";boy;tupNoktasi(e){let t=this.boy;if(e<.72){let s=e/.72;return[.018*nt(9*s),t+.1+zs(za+.1,.56,s),.03+.03*nt(Yo*s)]}let o=(e-.72)/.28;return[.12*nt(Yo*.5*o),t+.1+zs(.56,.36,o),.03+.12*o]}secim={bascik:5,tac:1.2};yer(e,t=new en){let o=this.boy;if(e==="tepecik")t.set(0,o+za+.17,.1);else if(e==="yumurtalik")t.set(0,o+.36,.3);else if(e==="bascik"){let s=this.hedef.open,i=(this.secim.bascik+.5)*mo/ka+.12,r=.13+zs(.2,.86,s);t.set(r*nt(i),o+.15+.87*rf*(.5+.5*s),r*Dt(i))}else{let s=$s[this.tur],i=this.hedef.open,r=s.yaprak,n=Math.round(this.secim.tac*r/mo-.5),a=(n+.5)*mo/r,l=.16,h=o+.02;for(let c=1;c<=10;c++){let f=nf((c-.5)/16,i,16);l+=Dt(f)*s.boy/16,h+=nt(f)*s.boy/16}t.set(l*nt(a),h+.04,l*Dt(a))}return t.applyEuler(this.root.rotation).add(this.at)}poz(){let e=[this.open,this.kesit,this.hal.y,this.dokul].map(v=>v.toFixed(4)).join();if(e===this.pozlu)return;this.pozlu=e;let{g:t,sheets:o,open:s,kesit:i,dokul:r}=this,n=$s[this.tur],a=this.hal.y,l=this.boy,h=t.getAttribute("position").array,c=(v,b,y,x)=>{h[3*v]=b,h[3*v+1]=y,h[3*v+2]=x},f=(v,b)=>{for(let y=0;y<=v.rows;y++)for(let x=0;x<=v.across;x++)b(y/v.rows,x/v.across,v.first+y*(v.across+1)+x)},u=Kn(1,1.7*r),p=0;f(o[p++],(v,b,y)=>{let x=-.5+(l+.58)*v,g=1-Uo(0,.8,x+.5),k=.115*(1-.2*v)+.2*g*g+.2*Uo(.86,1,v),w=b*mo;c(y,k*Dt(w)*(1+.07*nt(4*w+5*v)),x,k*nt(w)*(1+.07*nt(4*w+5*v)))});for(let v=0;v<5;v++){let b=v*2.4+.6,y=Dt(b),x=nt(b),g=.1+.13*v,k=1.12-.09*v;f(o[p++],(w,S,U)=>{let G=2*S-1,C=.1+k*w,T=.27*Hn(.03,nt(Yo*(.06+.92*w)))**.8;c(U,y*C-x*T*G,g+.42*nt(w*2.4)-.2*w+.06*G*G,x*C+y*T*G)})}let m=(v,b,y,x,g,k,w,S,U=0)=>{let G=o[p++],C=G.rows,T=.16,N=l+.02+S;for(let Z=0;Z<=C;Z++){let H=Z/C;if(Z){let ve=nf(H-.5/C,x,16)-k*1.7*H;T=Hn(.05,T+Dt(ve)*b/C),N+=nt(ve)*b/C}let D=nt(Yo*(.1+.86*H))**zs(.62,.95,g)*(1-.32*g*H),oe=Kn(1.25,y*D/Hn(.2,T)),ae=zs(.95*(1-x),0,x)*H*H;for(let ve=0;ve<=G.across;ve++){let ce=2*ve/G.across-1,se=v+ae+ce*oe,I=x*H*H*(.045*nt(8*ce+w)+.1*ce*ce),P=T+U*(.5+.4*(w*.618%1)),z=P*Dt(se);c(G.first+Z*(G.across+1)+ve,P*nt(se),zs(N+I,.07+.06*nt(5*H+w)+.31*z,U),z)}}};for(let v=0;v<5;v++)m(v*mo/5+.63,.82,.23,Kn(1,s*1.1)*.9,.8,0,v,-.05);for(let v=0;v<n.yaprak;v++)m((v+.5)*mo/n.yaprak,n.boy*(1-.55*u),n.en*.62*(1-.45*u),s,n.sivri,u,v*2.4,(v&1)*.03,Uo(.5,1,r));for(let v=0;v<ka;v++){let b=(v+.5)*mo/ka+.12,y=rf*(1-.5*r)*(.5+.5*s),x=zs(.2,.86,s),g=nt(b),k=Dt(b),w=G=>[.13+x*G*(.35+.65*G),l+.1+y*(G-.13*G*G)];f(o[p++],(G,C,T)=>{let[N,Z]=w(G),H=C*mo,D=.028*(1-.3*G);c(T,N*g+D*Dt(H),Z,N*k+D*nt(H))});let[S,U]=w(1);f(o[p++],(G,C,T)=>{let N=(G-.5)*Yo,Z=C*mo,H=1-.36*Dt(Z)**8,D=.125*Dt(N)*H,oe=.21*nt(N),ae=D*nt(Z),ve=D*Dt(Z);c(T,(S+ae*.9)*g+oe*k,U+.05+ve,(S+ae*.9)*k-oe*g)})}f(o[p++],(v,b,y)=>{let x=(za+.06)*v,g=.29*(1+.95*a),k=Uo(0,.05,v)*(1-Uo(.2,.46,v)),w=(.055+.03*Uo(.9,1,v))*(1-.75*a*Uo(.42,.6,v))+(g-.05)*k**.72,S=i*zs(.95,.7,v),U=S+b*(mo-2*S),G=1-.45*a*Uo(.42,1,v);c(y,w*nt(U),l+.06+x*G+(k>0?.32*a*k*v:0),w*Dt(U))});for(let v=0;v<3;v++){let b=v*mo/3,y=.1*nt(b),x=.1*Dt(b),g=l+(za+.13)*(1-.45*a),k=.13*(1-.6*a);f(o[p++],(w,S,U)=>{let G=(w-.5)*Yo,C=S*mo,T=k*Dt(G);c(U,y+T*Dt(C),g+.8*k*nt(G),x+T*nt(C))})}for(let v=0;v<af;v++){let b=(v-2)*.78,y=.13*(1+.7*a),x=.062*(1+.75*a),g=y*nt(b),k=y*Dt(b)*.7,w=l+.3+.09*(v&1)+.12*a;f(o[p++],(S,U,G)=>{let C=(S-.5)*Yo,T=U*mo,N=x*Dt(C)*(1-.2*nt(C));c(G,g+N*Dt(T),w+1.35*x*nt(C),k+N*nt(T))})}this.shade(),t.getAttribute("position").needsUpdate=!0}shade(){let e=this.g.getAttribute("normal"),t=this.g.getAttribute("position").array,o=e.array;for(let{first:s,rows:i,across:r,closed:n}of this.sheets){let a=r+1;for(let l=0;l<=i;l++)for(let h=0;h<=r;h++){let c=s+l*a+h,f=3*(l?c-a:c),u=3*(l<i?c+a:c),p=3*(h?c-1:n?c+r-1:c),m=3*(h<r?c+1:n?c-r+1:c),v=t[u]-t[f],b=t[u+1]-t[f+1],y=t[u+2]-t[f+2],x=t[m]-t[p],g=t[m+1]-t[p+1],k=t[m+2]-t[p+2],w=g*y-k*b,S=k*v-x*y,U=x*b-g*v,G=I2(w*w+S*S+U*U);G>1e-9?(o[3*c]=w/G,o[3*c+1]=S/G,o[3*c+2]=U/G):(o[3*c]=0,o[3*c+1]=1,o[3*c+2]=0)}}e.needsUpdate=!0}update(e,t,o=!1){let{hedef:s,hal:i}=this,r=(n,a,l)=>o||Math.abs(a-n)<.002?a:n+Hn(-l*e,Kn(l*e,(a-n)*(1-Math.exp(-3.4*e))*1.7));i.x=r(i.x,s.uyan,.55),i.y=r(i.y,s.meyve,.5),i.z=r(i.z,s.solma,.6),this.open=r(this.open,s.open,.6),this.kesit=r(this.kesit,s.kesit,.9),this.dokul=r(this.dokul,s.dokul,.5),this.tupBoy=r(this.tupBoy,s.tup,.42),this.isik.value=this.tupBoy,this.tup.visible=this.tupBoy>.005&&i.y<.3,this.root.position.subVectors(this.at,t),this.poz()}get meyveTamam(){return sf(this.hal.y)&&sf(this.dokul)}get tupTamam(){return this.tupBoy>.98}};import{BoxGeometry as df,CapsuleGeometry as R2,Color as yi,ConeGeometry as pf,CylinderGeometry as zc,Group as mf,IcosahedronGeometry as Mc,SphereGeometry as vf,Vector3 as Sc}from"../three/three.module.js";import{AdditiveBlending as lf,BufferAttribute as cf,BufferGeometry as hf,NormalBlending as L2,Points as ff,ShaderMaterial as uf,Vector3 as Zn}from"../three/three.module.js";function bi(d,{n:e,kutu:t,hiz:o,renk:s,boy:i,uzun:r=0,parlak:n=!0,savrul:a=.1}){let l=new hf,h=new Float32Array(3*e);for(let u=0;u<e;u++)h[3*u]=u*.61803399%1,h[3*u+1]=u*.7548777%1,h[3*u+2]=u*.5698403%1;l.setAttribute("position",new cf(h,3));let c={value:1},f=new ff(l,new uf({transparent:!0,depthWrite:!1,blending:n?lf:L2,uniforms:{uTime:d.uTime,uHeight:d.uHeight,uKutu:{value:new Zn(...t)},uHiz:{value:new Zn(...o)},uRenk:{value:new Zn(...s)},uBoy:{value:i},uUzun:{value:r},uSavrul:{value:a},uGuc:c},vertexShader:`uniform float uTime,uHeight,uBoy,uSavrul,uGuc; uniform vec3 uKutu,uHiz; varying float a;
      void main() { vec3 q=fract(position+uTime*uHiz/uKutu*(.75+.5*position.y)); a=smoothstep(0.,.12,min(min(q.x,1.-q.x),min(q.y,1.-q.y)))*uGuc;
        vec3 w=(q-vec3(.5,0.,.5))*uKutu; w+=uSavrul*sin(vec3(2.1,1.7,1.3)*uTime+position*40.);
        vec4 e=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*e; gl_PointSize=clamp(uHeight*uBoy*(.6+.8*position.z)/max(.3,-e.z),1.5,60.); }`,fragmentShader:`uniform vec3 uRenk; uniform float uUzun; varying float a;
      void main() { vec2 d=gl_PointCoord-.5; if (uUzun>.5) d.x*=5.; if (uUzun<-.5) d.y*=7.; float r=dot(d,d); float k=exp(-r*22.); if (k<.02) discard; gl_FragColor=vec4(uRenk*(.7+.8*exp(-r*90.)),k*a); }`}));return f.frustumCulled=!1,f.layers.set(2),f.renderOrder=9,{mesh:f,guc:c}}var Ma=class{mesh;u;yas=9;constructor(e){let o=new hf,s=new Float32Array(360);for(let i=0;i<120;i++){let r=1-2*(i+.5)/120,n=Math.sqrt(1-r*r);s.set([n*Math.cos(2.4*i),r,n*Math.sin(2.4*i)],3*i)}o.setAttribute("position",new cf(s,3)),this.u={uYas:{value:9},uHeight:e.uHeight,uRenk:{value:new Zn(1.6,1,.3)},uGen:{value:1}},this.mesh=new ff(o,new uf({transparent:!0,depthWrite:!1,blending:lf,uniforms:this.u,vertexShader:`uniform float uYas,uHeight,uGen; varying float a;
        void main() { float k=fract(position.x*91.7+position.z*47.3), t=clamp(uYas*(.55+.5*k),0.,1.); vec3 w=position*uGen*(1.-pow(1.-t,2.6))*(.35+k); w.y+=.5*t-.9*t*t;
          vec4 e=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*e; a=(1.-t)*smoothstep(0.,.05,t); gl_PointSize=clamp(uHeight*.075*(.4+k)*(1.-.5*t)/max(.3,-e.z),1.,52.); }`,fragmentShader:`uniform vec3 uRenk; varying float a;
        void main() { vec2 d=abs(2.*gl_PointCoord-1.); float r=length(d), s=exp(-16.*min(d.x,d.y))*(1.-smoothstep(.45,1.,r)); gl_FragColor=vec4(uRenk+.7*s,a*(s+exp(-7.*r*r))); }`})),this.mesh.frustumCulled=!1,this.mesh.layers.set(2),this.mesh.renderOrder=10,this.mesh.visible=!1}at(e,t,o=1){this.yer.copy(e),this.yas=0,this.u.uRenk.value.set(...t),this.u.uGen.value=o}yer=new Zn;update(e,t){this.yas+=e,this.u.uYas.value=this.yas,this.mesh.visible=this.yas<2,this.mesh.position.subVectors(this.yer,t)}};var{PI:oo,max:is,min:Sa,sin:Qs,cos:on}=Math,Ac=(d,e,t)=>{let o=is(0,Sa(1,(t-d)/(e-d)));return o*o*(3-2*o)},so=1.32,Rt=1.12,gi=class{root=new mf;kosul={su:!0,isi:!0,isik:!0,hava:!0};buyume=0;hedef=0;toprak;kok;sap;yaprak;tohum;bulut;buz;gunes;kubbe;gol;yagmur;kar;hava;isin;tepe=new mf;w={su:1,isi:1,isik:1,hava:1};zaman=0;constructor(e,t,o="#2fae9c"){let s=new Js(e,t),i=new zc(so,so*.86,Rt,40,1,!1,-oo/2,oo);i.rotateY(oo);let r=new St().ekle(i,"#6b3f22",.12,[0,Rt/2,0]),n=new df(2*so,Rt,.05,20,10,1);{let g=n.getAttribute("position");for(let k=0;k<g.count;k++)g.setX(k,g.getX(k)*(1-.3*is(0,.5-g.getY(k)/Rt)**2.2))}r.ekle(n,(g,k)=>new yi("#7a4a28").lerp(new yi("#3f2417"),.5-k/Rt),.12,[0,Rt/2,.02]);for(let g=0;g<26;g++){let k=g*.618%1,w=g*.755%1;r.top(.03+.035*(g*.37%1),g%3?"#a98463":"#cbb8a0",[(k-.5)*2.35,.12+w*.85,.045],[1,.8,.5],.4,7)}for(let g=0;g<34;g++){let k=oo*(g*.618%1),w=so*Math.sqrt(g*.755%1)*.94;r.top(.05+.05*(g*.41%1),"#5d3820",[w*on(k),Rt,-w*Qs(k)],[1,.55,1],.1,7)}this.toprak=s.esya(r,{puruz:.55});let a=new St,l=new zc(so+.13,so*.9,Rt+.1,56,6,!0,oo/2,oo);{let g=l.getAttribute("position");for(let k=0;k<g.count;k++){let w=g.getY(k)/(Rt+.1)+.5,S=Math.atan2(g.getZ(k),g.getX(k)),U=1+.07*w*Qs(9*S)+.05*w*w;g.setXYZ(k,g.getX(k)*U,g.getY(k)+.07*w*on(9*S),g.getZ(k)*U)}l.computeVertexNormals()}let h=new yi(o).multiplyScalar(.35),c=new yi(o).lerp(new yi("#eafff2"),.35);a.ekle(l,(g,k)=>h.clone().lerp(c,is(0,Sa(1,k/Rt+.5))**1.6),1.15,[0,Rt/2-.02,0]),a.boru([[-so-.1,Rt+.02,.03],[-so-.12,.3,.05],[-so*.6,-.05,.07],[0,-.09,.09],[so*.6,-.05,.07],[so+.12,.3,.05],[so+.1,Rt+.02,.03]],.062,o,1.2,60,10),this.root.add(s.esya(a).mesh,this.toprak.mesh),this.tohum=s.esya(new St().ekle(new R2(.12,.15,8,16),"#c98a4b",.9,[0,.62,.1],[0,0,1.15],[1,1,.8]).top(.03,"#5a2d16",[.02,.7,.18],[1.4,.7,.6],.6,8)),this.kok=s.esya(new St().boru([[0,0,0],[.05,-.14,.02],[-.03,-.3,.02],[.03,-.5,.01]],.035,"#f6e9cd",.5,16,8,.7).boru([[.04,-.12,.01],[.2,-.2,.02],[.3,-.32,.01]],.018,"#f6e9cd",.5,8,6,.6).boru([[-.02,-.26,.01],[-.18,-.33,.02],[-.27,-.45,.01]],.018,"#f6e9cd",.5,8,6,.6)),this.sap=s.esya(new St().boru([[0,0,0],[-.05,.2,0],[.03,.45,-.02],[0,.7,-.03],[.02,1,0]],.045,"#8fd357",.7,22,9,.35));let f=new vf(1,18,10);{let g=f.getAttribute("position");for(let k=0;k<g.count;k++){let w=g.getX(k)*.5+.5;g.setXYZ(k,w*.5,g.getY(k)*.035+.12*Qs(w*2.6),g.getZ(k)*.2*Qs(oo*Sa(1,.12+w*.86)))}f.computeVertexNormals()}let u=new St;for(let[g,k,w]of[[.35,1,.2],[oo-.35,1,.2],[1.7,.62,.75],[-1.4,.62,.75]])u.ekle(f,(S,U,G)=>new yi("#2f9d3c").lerp(new yi("#a5ea62"),S*.9+Math.abs(G)*.8),.9,[0,0,0],[0,g,w],k);this.yaprak=s.esya(u),this.kok.mesh.position.set(.02,.58,.1),this.sap.mesh.position.set(0,.66,.1),this.root.add(this.tohum.mesh,this.kok.mesh,this.sap.mesh,this.yaprak.mesh);let p=new St;for(let[g,k,w,S]of[[0,0,0,.36],[.36,-.05,.03,.27],[-.38,-.06,0,.29],[.13,.2,-.05,.26],[-.17,.17,.05,.25],[.62,-.12,0,.16],[-.64,-.12,0,.17]])p.top(S,"#cfe9ff",[g,k,w],[1,.86,.9],.5,18);this.bulut=s.esya(p,{parla:.12,golge:!1}),this.bulut.mesh.position.set(-.78,2.75,-.25);let m=new St;for(let g=0;g<15;g++){let k=oo*(g+.5)/15,w=.24+.3*(g*.618%1),S=so*(.62+.5*(g*.37%1));m.ekle(new pf(.085+.05*(g*.7%1),w,5),"#aee6ff",1.5,[S*on(k),Rt+w*.35,-S*Qs(k)*.8+.05],[.3*on(3*g),0,.35*on(k)])}m.ekle(new Mc(.27,0),"#8fd8ff",1.6,[0,1.62,0],[.3,.4,0]).ekle(new Mc(.17,0),"#d5f4ff",1.6,[.25,1.45,.05]).ekle(new Mc(.15,0),"#bdeaff",1.6,[-.24,1.47,.03]),this.buz=s.esya(m,{parla:.25,golge:!1}),this.buz.mesh.position.set(0,0,-.05);let v=new St().top(.25,"#ffb23a",[0,0,0],1,1,20);for(let g=0;g<10;g++){let k=2*oo*g/10;v.ekle(new pf(.06,.2,6),"#ff8a2b",1,[.4*on(k),.4*Qs(k),0],[0,0,k-oo/2])}this.gunes=s.esya(v,{parla:1.1,golge:!1}),this.gunes.mesh.position.set(0,2.95,-.35);let b=new vf(1.75,40,22,0,2*oo,0,oo*.62);this.kubbe=s.esya(new St().ekle(b,"#1c1236",.9,[0,.55,-.1]),{ort:.42}),this.kubbe.mesh.renderOrder=11;let y=new zc(so*.99,so*.88,Rt+.12,40,1,!1,-oo/2,oo);y.rotateY(oo),this.gol=s.esya(new St().ekle(new df(2*so,Rt+.16,.03),"#2f8fe0",1.5,[0,Rt/2+.08,.27]).ekle(y,"#3f9ff0",1.5,[0,Rt/2+.1,.2]),{ort:.5}),this.gol.mesh.renderOrder=12,this.tepe.add(this.bulut.mesh,this.gunes.mesh),this.root.add(this.tepe,this.buz.mesh,this.kubbe.mesh,this.gol.mesh);let x=(g,k,w,S)=>g.mesh.position.set(k,w,S);this.yagmur=bi(e,{n:70,kutu:[1.35,1.5,.8],hiz:[0,-2.3,0],renk:[.45,.8,1.25],boy:.075,uzun:1,savrul:0}),x(this.yagmur,-.7,Rt,-.3),this.kar=bi(e,{n:60,kutu:[2.7,1.9,1.5],hiz:[.12,-.34,0],renk:[.9,1.05,1.3],boy:.085}),x(this.kar,0,Rt,-.4),this.hava=bi(e,{n:26,kutu:[2.1,.95,.02],hiz:[0,.14,0],renk:[.85,1,1.1],boy:.045,savrul:.015}),x(this.hava,0,.08,.12),this.isin=bi(e,{n:44,kutu:[1.6,1.7,1.1],hiz:[0,-.25,0],renk:[1.3,.95,.4],boy:.06}),x(this.isin,0,Rt,-.4);for(let g of[this.yagmur,this.kar,this.hava,this.isin])this.root.add(g.mesh);this.update(0,!0)}static ASKI={su:new Sc(-.95,3.5,0),isi:new Sc(0,1.75,.2),isik:new Sc(.95,3.5,0)};update(e,t=!1){this.zaman+=e;let{w:o,kosul:s}=this,i=t?1:1-Math.exp(-4*e);for(let v of["su","isi","isik","hava"])o[v]+=(Number(s[v])-o[v])*i;let r=1-o.hava;this.toprak.u.uTon.value.setRGB(2.7-1.97*o.su,2.5-1.86*o.su,2.2-1.6*o.su).multiplyScalar(.45+.55*o.isik),this.bulut.mesh.scale.setScalar(is(.001,o.su)),this.yagmur.guc.value=o.su,this.yagmur.mesh.visible=o.su>.03,this.buz.mesh.scale.setScalar(is(.001,1-o.isi)),this.kar.guc.value=1-o.isi,this.kar.mesh.visible=o.isi<.97,this.gunes.mesh.scale.setScalar(is(.001,o.isik)),this.gunes.mesh.rotation.z=.25*this.zaman,this.isin.guc.value=o.isik,this.isin.mesh.visible=o.isik>.03,this.kubbe.mesh.visible=o.isik<.97,this.kubbe.u.uOrt.value=.4*(1-o.isik),this.kubbe.mesh.scale.setScalar(.6+.4*(1-o.isik)),this.gol.mesh.visible=r>.03,this.gol.u.uOrt.value=.34*r,this.hava.guc.value=o.hava,this.hava.mesh.visible=o.hava>.03;let n=this.hedef-this.buyume;this.buyume=t?this.hedef:Math.abs(n)<.002?this.hedef:this.buyume+Math.sign(n)*Sa(Math.abs(n),e*(n>0?.36:1.4));let a=this.buyume,l=1-o.isik,h=Ac(.3,.85,a),c=Ac(.04,.5,a),f=Ac(.62,1,a);this.kok.mesh.scale.set(is(.001,.6+.5*c),is(.001,c),1),this.kok.mesh.visible=c>.01;let u=(1.15+.45*l)*h;this.sap.mesh.scale.set(1-.35*l,is(.001,u),1-.35*l),this.sap.mesh.visible=h>.01,this.sap.u.uTon.value.setRGB(1+.8*l,1+.14*l,1+.8*l),this.sap.u.uParla.value=.35*l,this.yaprak.u.uParla.value=.3*l,this.yaprak.mesh.position.set(.02*u,.66+u-.02,.1),this.yaprak.mesh.scale.setScalar(is(.001,(1.25-.75*l)*f)),this.yaprak.mesh.visible=f>.01,this.yaprak.mesh.rotation.set(0,.1*Qs(this.zaman),.04*Qs(1.3*this.zaman)),this.yaprak.u.uTon.value.setRGB(1+2.6*l,1+.15*l,1+.6*l);let p=s.hava?1:.72,m=s.su?1:.82;this.tohum.u.uTon.value.setRGB(p*m,p*m,p)}};var{sin:st,cos:wt,PI:ns,max:xi,min:Jn,exp:Aa,hypot:D2,atan2:xf}=Math,Ms={ruzgar:-4.5,hayvan:1.75,kurk:4.6},Pa={x:-2.15,z:-.9},wf=[-.15,2.2,2.55],V2={mercan:0,mavi:1,sari:2},sn={x:-64,z:-183.2};var Pc={places:new Map,seedlings:[],banks:[],latentMaterials:[],growth:()=>1,reset(){},update(){},surfaceAt:()=>{},freeze:()=>()=>0};function U2(d,e){let t=new St;if(e==="tuylu"){t.boru([[0,-.34,0],[.01,-.2,0],[0,.02,0]],.02,"#d9c59a",.4,12,7).top(.052,"#7b5230",[0,-.4,0],[.8,1.7,.8],.6,12);for(let o=0;o<34;o++){let s=o*2.4,i=.25+.62*(o*.618%1),r=wt(s)*wt(i),n=st(s)*wt(i),a=st(i);t.boru([[0,.02,0],[.17*r,.02+.17*a,.17*n],[.36*r,.02+.34*a,.36*n]],.0085,"#fff6df",.5,5,4).top(.024,"#fffaf0",[.36*r,.02+.34*a,.36*n],1,.5,6)}}else if(e==="etli"){let o=(s,i)=>{t.top(.19,"#e8192f",[s,-.12,i],[1,.94,1],1.5,24).boru([[s,.04,i],[s*.7,.22,i],[0,.42,0]],.014,"#5f8f36",.5,10,6)};o(-.16,0),o(.18,.04),t.ekle(new kf(1,16,8),"#3fae49",.9,[.15,.43,0],[0,0,-.35],[.19,.022,.09])}else{t.top(.17,"#8d6a2e",[0,-.1,0],[1,1.12,1],.5,20);for(let o=0;o<64;o++){let s=1-2*(o+.5)/64,i=Math.sqrt(1-s*s),r=2.4*o,n=i*wt(r),a=i*st(r);t.boru([[.15*n,-.1+.17*s,.15*a],[.25*n,-.1+.28*s,.25*a],[.275*n,-.1+.305*s+.035,.275*a],[.25*n,-.1+.29*s+.055,.25*a]],.011,"#c9a452",.6,7,5,.6)}}return d.esya(t)}var Ta=class{constructor(e,t,o,s){this.scene=e;this.uniforms=t;this.lighting=o;this.walk=s;this.flora=new ya(e,t,o),this.critters=new Xn(e,t,o),this.kit=new Js(t,o),this.patlama=[0,1,2].map(()=>new Ma(t)),e.add(this.grup,...this.patlama.map(i=>i.mesh)),s.world.fixtures.push({x:sn.x,z:sn.z,r:7.4})}scene;uniforms;lighting;walk;wildlife={clearCoats(){}};portrait={active:!1};browsing=!1;field=new ha(Pc);flora;critters;kit;patlama;grup=new gf;cicekler=[];yataklar=[];hayvan=[];tohum;ucanTohum;ekler=[];anahtar="";zemin=0;isler=[];isaret=new Map;yan=new Map;onceki;kam={hedef:new ho,yon:0,egim:.2,uzak:9};simdi={hedef:new ho,yon:0,egim:.2,uzak:9,hazir:!1};serbest=!1;serbestlik=0;ari;advance(e){for(let t of this.isler.slice())(t.t-=e)<=0&&(this.isler.splice(this.isler.indexOf(t),1),t.f())}reset(){this.field.reset(),this.flora.reset()}sonra(e,t){this.isler.push({t:this.walk.reduced?e*.4:e,f:t})}y(e,t){return this.walk.world.afloat(e,t)}nokta(e,t,o=0){let{yon:s}=this.kam,i=sn.x+e*wt(s)+t*st(s),r=sn.z-e*st(s)+t*wt(s);return new ho(i,this.zemin+o,r)}yanda(){let{hedef:e,yon:t}=this.kam;return this.ari.bak=this.nokta(-1,12),new ho(e.x+2.05*wt(t),e.y+.95,e.z-2.05*st(t))}parmak(e,t,o,s){let i=this.walk.world.origin,r=e.getWorldDirection(new ho),n=new ho(t,o,.5).unproject(e).sub(e.position).normalize(),a=this.nokta(0,1.7,1.6).sub(i).sub(e.position).dot(r)/n.dot(r);this.onceki??=this.ari.bekle?.clone(),this.ari.izle(n.multiplyScalar(a).add(e.position).add(i).add(new ho(0,s,0)))}birak(){this.onceki&&(this.ari.uc(this.onceki,.8),this.onceki=void 0)}get tohumYerde(){return!!this.tohum&&this.tohum.mesh.parent!==this.ari.tasi}get meyveTamam(){return!this.cicekler[0]||this.cicekler[0].meyveTamam}koy(e,t,o){return e.userData.dunya=t,this.grup.add(e),this.ekler.push({mesh:e,guncelle:o}),e}parilti(e,t,o=1){let s=this.patlama.shift();this.patlama.push(s),s.at(e,t,o)}kur(e,t){for(let i of[...this.grup.children])this.grup.remove(i),i.traverse(r=>{let n=r.geometry;n&&(n.dispose(),r.material&&r.material.dispose())});this.cicekler=[],this.yataklar=[],this.hayvan=[],this.ekler=[],this.isler=[],this.isaret.clear(),this.yan.clear(),this.onceki=void 0,this.ari.tasi.clear(),this.tohum=void 0,this.ucanTohum=void 0,this.ari.poleniYukle(null);let{kam:o}=this,s=e.li*4+e.ti;o.yon=[0,.3,-.25,.15,-.12][s%5],this.zemin=this.y(sn.x,sn.z),t.kind==="cicek"&&this.cicekKur(t.flowers,s+Object.values(e.visits).reduce((i,r)=>i+r,0)),t.kind==="yay"&&this.yayKur(t.seed),(t.kind==="deney"||t.kind==="gosteri")&&this.deneyKur(t.kind==="gosteri"),t.kind==="onar"&&this.yerKur(t.place)}cicekKur(e,t){let o=e.length,s=o>3?3.55:3.9,i=[...Array(o).keys()].map(a=>(a-(o-1)/2)*s),r=1,n=[i[r],...i.filter((a,l)=>l!==r)];e.forEach((a,l)=>{let h=n[l],c=.022*h*h+(l?-.35:.35),f=this.nokta(h,c),u=new tn(this.uniforms,this.lighting,a,f,this.kam.yon-.09*h,l?1+.12*(l%2):1.05);u.hedef.open=l?.92:.9,u.hedef.uyan=l?1:0,u.update(0,this.walk.world.origin,!0),this.grup.add(u.root),this.cicekler.push(u);let p=(t*7+l*5+e.length*3+V2[a])*2654435761>>>5,m=p&1?1:-1,v=!!(p&2);u.secim={bascik:m>0?v?1:0:v?4:5,tac:-m*(p&4?1.25:.85)};let b={bascik:[m*.8,-.8],tepecik:[-m*.55,-1],tac:[-m*1.1,.55],yumurtalik:[m*1.15,.95]};for(let y of["bascik","tepecik","tac"]){let x=l?`al-${l}-${y}`:`kon-${y}`;this.isaret.set(x,u.yer(y)),this.yan.set(x,b[y])}if(!l){this.isaret.set("tup-uc",u.yer("tepecik"));for(let y of["yumurtalik","bascik","tac"])this.yan.set(`tup-${y}`,y==="bascik"?[m*1.1,-.7]:b[y]);for(let y of["yumurtalik","bascik","tac"])this.isaret.set(`tup-${y}`,u.yer(y));this.isaret.set("ac",u.yer("yumurtalik"))}})}yayKur(e){let{uniforms:t}=this,o=new tn(t,this.lighting,"mavi",this.nokta(Pa.x,Pa.z),this.kam.yon,1.05);o.hedef={uyan:1,open:.95,kesit:0,meyve:.9,solma:1,dokul:1,tup:0},o.update(0,this.walk.world.origin,!0),this.grup.add(o.root),this.cicekler.push(o);let s=this.nokta(Ms.ruzgar,-.7,1.7);for(let[n,a]of[[.2,-1.1],[.34,-.8]]){let l=bi(t,{n:70,kutu:[5.2,1.9,1.4],hiz:[1.9+n,.1,0],renk:[.75,1,1.05],boy:n*.5,uzun:-1,savrul:.16});l.mesh.rotation.y=this.kam.yon,this.koy(l.mesh,s.clone().add(new ho(0,a,0)))}this.ruzgarlar();let i=this.hayvanKoy(11,this.nokta(Ms.hayvan,.35),1.45,-.12),r=this.hayvanKoy(6,this.nokta(Ms.kurk,.1),1.62,-.35);for(let n of["ruzgar","hayvan","kurk"])this.isaret.set(`yay-${n}`,this.nokta(Ms[n],.9,-.25)),this.isaret.set(`hedef-yay-${n}`,this.nokta(Ms[n],.4,1.45));this.tohum=U2(this.kit,e),this.tohum.mesh.scale.setScalar(1.45),this.tohum.mesh.position.y=-.2,this.ari.tasi.add(this.tohum.mesh)}ruzgarlar(){let e=this.nokta(Ms.ruzgar,-.7,1.6),{yon:t}=this.kam;for(let o=0;o<9;o++){let s=this.kit.esya(new St().ekle(new kf(1,10,6),o%2?"#8fe3c4":"#ffc27a",.9,[0,0,0],[0,0,0],[.15,.014,.07]),{parla:.25,golge:!1}),i=o/9;this.koy(s.mesh,e.clone(),()=>{let r=(i+.16*this.walk.time)%1,n=(r-.5)*4.6,a=.75*st(7*r+o*1.7);s.mesh.userData.dunya.set(e.x+n*wt(t),e.y+a,e.z-n*st(t)),s.mesh.rotation.set(5*r+o,3*r,8*r),s.mesh.scale.setScalar(xi(.01,st(ns*r)))})}}hayvanKoy(e,t,o,s){let i=new wa(`masal-${e}`,e,e*77+5,0,t.x,t.z,this.kam.yon+s);return i.size=o,i.y=i.bed=this.y(t.x,t.z),i.ready=!0,i.soak.slot=0,i.interest=.6,this.hayvan.push({a:i,hiz:0}),i}deneyKur(e){[-1.95,1.95].forEach((t,o)=>{let s=new gi(this.uniforms,this.lighting,o?"#e8697c":"#2fae9c");if(s.root.rotation.y=this.kam.yon-.12*t*.5,this.koy(s.root,this.nokta(t,0,.12)),this.yataklar.push(s),e&&(s.kosul.hava=!o,s.update(0,!0)),o)for(let i of["su","isi","isik"])for(let r of["kur","sor"])this.isaret.set(`${r}-${i}`,this.nokta(t+gi.ASKI[i].x*1.25,.3,gi.ASKI[i].y+.1))}),this.isaret.set("kapak",this.nokta(1.95,.3,1.6)),this.isaret.set("yatak-0",this.nokta(-1.95,.6,-.12)),this.isaret.set("yatak-1",this.nokta(1.95,.6,-.12))}yerKur(e){if(this.isaret.set("onar-hedef",this.nokta(0,.3,e==="sera"?1.9:1.1)),e==="sera"){let r=new tn(this.uniforms,this.lighting,"mercan",this.nokta(0,0),this.kam.yon,1);r.hedef.uyan=1,r.hedef.open=.92,r.update(0,this.walk.world.origin,!0),this.grup.add(r.root),this.cicekler.push(r);let n=new St;for(let h=0;h<8;h++){let c=ns*2*h/8+ns/8;n.boru([[2.45*wt(c),-.1,2.45*st(c)],[2.45*wt(c),2.1,2.45*st(c)],[1.6*wt(c),3.7,1.6*st(c)],[0,4.35,0]],.045,"#fff1d6",1,20,8)}for(let[h,c]of[[.05,2.45],[2.1,2.45],[3.42,1.86]]){let f=[];for(let u=0;u<=24;u++)f.push([c*wt(2*ns*u/24),h,c*st(2*ns*u/24)]);n.boru(f,.035,"#fff1d6",1,60,7)}n.top(.13,"#ffb347",[0,4.45,0],1,1.2);let a=new St().ekle(new yf(2.42,2.42,2.1,8,1,!0,ns/8),"#c9f3ff",1.6,[0,1.05,0]).ekle(new bf(2.42,2.3,8,1,!0,ns/8),"#c9f3ff",1.6,[0,3.2,0]),l=new gf;l.add(this.kit.esya(n).mesh,this.kit.esya(a,{ort:.1}).mesh),l.rotation.y=this.kam.yon,this.koy(l,this.nokta(0,0,0));return}let t={buz:{isi:!1},batak:{hava:!1},magara:{isik:!1},col:{su:!1}},o=new gi(this.uniforms,this.lighting,{buz:"#6fb7e8",batak:"#5d9a55",magara:"#8a63c9",col:"#e0a050"}[e]);Object.assign(o.kosul,t[e]),o.root.rotation.y=this.kam.yon,o.root.scale.setScalar(1.2),o.hedef=e==="magara"?1:0,o.update(0,!0),this.koy(o.root,this.nokta(0,0,.14)),this.yataklar.push(o);let s=new St;for(let r=0;r<26;r++){let n=ns*(.02+.96*(r*.618%1)),a=2.5+1.9*(r*.755%1),l=a*wt(n),h=-.55*a*st(n),c=r*.37%1;if(e==="buz"&&s.ekle(new bf(.16+.2*c,.7+1.7*c,6),r%2?"#a7e2ff":"#e6fbff",1.5,[l,.3+.7*c,h],[.25*st(r),r,.25*wt(r)]),e==="batak"&&(s.boru([[l,-.1,h],[l+.05,.9+c,h],[l+.22*st(r),1.6+1.2*c,h]],.03,"#6f9a3c",.6,10,6,.5),r%2&&s.ekle(new yf(.075,.075,.42,10),"#6b3d1d",.4,[l+.2*st(r),1.65+1.15*c,h])),e==="col"&&s.top(.5+.6*c,r%2?"#e8b05c":"#f3cb84",[l*1.15,-.18,h*1.2],[1.5,.42,1],.25,16),e==="magara"){let f=ns*(r+.5)/26;s.top(.5+.28*c,r%2?"#4b3a78":"#33265a",[2.75*wt(f),2.9*st(f),-.75-.4*c],[1,1.1,1],.9,12)}}let i=this.kit.esya(s,{puruz:e==="col"?.15:0}).mesh;i.rotation.y=this.kam.yon,this.koy(i,this.nokta(0,0,0))}goster(e){this.onceki=void 0;let t=e.tasks[e.li][e.ti],o=`${e.li}|${Object.values(e.visits).join()}|${e.ti}|${t.key}`,s=o!==this.anahtar,i=e.fb;s&&(this.anahtar=o,this.kur(e,t),this.ari.yaklas(this.nokta(0,.2,2.6)));let{ari:r,kam:n,cicekler:a,yataklar:l}=this,h=this.walk.sound;if(this.serbest=!1,t.kind==="cicek"){let c=a[0],f=["tup","meyve","bitti","end"].includes(e.step),u=["meyve","bitti","end"].includes(e.step),p=["bitti","end"].includes(e.step);c.hedef.uyan=f?1:0,c.hedef.kesit=f?1:0,c.hedef.tup=u?1:0,c.hedef.solma=u?1:0,c.hedef.dokul=u?1:0,c.hedef.meyve=u?1:0,u&&i?.k==="tup"&&(c.hedef.solma=c.hedef.dokul=c.hedef.meyve=0,this.sonra(2.7,()=>{this.parilti(c.yer("yumurtalik"),[1.6,1.1,.4],1.2),h.cue("pearl",.9),r.sevin()}),this.sonra(3.1,()=>{c.hedef.solma=c.hedef.dokul=c.hedef.meyve=1,h.cue("bloom",.9)}));let m=a.length;f?(n.hedef.copy(c.yer("yumurtalik")).add(new ho(0,.42,0)),n.uzak=p?5.6:4.9,n.egim=.2):(n.hedef.copy(this.nokta(0,0,1.45)),n.uzak=m>3?11.2:m>2?9.9:7.7,n.egim=.3);let v=(b,y)=>{let x=a[y].yer(b),g=n.yon;return x.add(new ho(.32*wt(g)+.5*st(g),b==="tac"?.5:.42,-.32*st(g)+.5*wt(g)))};if(s&&(r.uc(this.nokta(m>2?1.95:0,-.5,2.9),1.6),r.bak=this.nokta(1.2,12)),i?.k==="al"){let b=i.flower,y=i.part??"bascik";r.uc(v(y,b),1,()=>{if(i.err){h.cue("release",.6);return}r.poleniYukle($s[a[b].tur].polen),this.parilti(a[b].yer("bascik"),$s[a[b].tur].polen.toArray(),.7),h.cue("petal",.7),h.chime(2,.6,0)})}else e.pollen!==null&&e.step==="kondur"&&r.poleniYukle($s[a[e.pollen].tur].polen);i?.k==="kon"&&r.uc(v(i.part??"tepecik",0),1.05,()=>{let b=$s[a[i.flower].tur].polen.toArray();this.parilti(c.yer(i.part),b,i.err?.45:1),i.err==="E_SPECIES"?(r.poleniYukle(null),h.cue("release",.7)):i.err?h.cue("release",.6):(r.poleniYukle(null),h.cue("gate",.9),h.chime(4,.8,0),this.sonra(.9,()=>{e.step==="tup"&&r.uc(this.yanda(),1.2)}))}),i?.k==="tup"&&i.err&&(c.hedef.tup=.16,this.sonra(1.4,()=>{c.hedef.tup=0}),h.cue("release",.6)),i?.k==="tup"&&!i.err&&h.cue("root",.9),i?.k==="ac"&&(this.parilti(c.yer("yumurtalik"),[1.5,.7,.3],1.5),h.cue("nectar",.9),r.sevin()),f&&i?.k!=="kon"&&!r.ucuyor&&r.uc(this.yanda(),.8),e.step==="topla"&&r.poleniYukle(null)}if(t.kind==="yay"&&(n.hedef.copy(this.nokta(0,0,1.35)),n.uzak=8.8,n.egim=.16,s&&(r.uc(this.nokta(...wf),1.4),r.bak=this.nokta(-1.5,12)),i?.k==="yay"&&this.tohum&&this.tohumUcur(i.carrier,!!i.err,t.seed)),t.kind==="deney"||t.kind==="gosteri"){n.hedef.copy(this.nokta(0,0,1.62)),n.uzak=8.3,n.egim=.09,s&&(r.uc(this.nokta(0,-1.4,2.3),1.4),r.bak=this.nokta(-1.5,12));let[c,f]=l;if(t.kind==="deney"){Object.assign(f.kosul,e.set);let u=e.run&&["sonuc","bitti","end"].includes(e.step)||i?.k==="baslat";c.hedef=u?1:0,f.hedef=u&&e.run.b?1:0,i?.k==="baslat"&&(h.cue("root",.8),this.sonra(2.6,()=>h.cue("bloom",.8)),i.err&&this.sonra(4.6,()=>{c.hedef=f.hedef=0})),i?.k==="sonuc"&&!i.err&&(r.sevin(),this.parilti(this.nokta(0,.8,2.6),[1.5,1.1,.4],1.6),h.cue("nectar",.8))}else e.step!=="gosteri"&&e.step!=="intro"&&(c.hedef=1,i?.k==="kapak"&&(h.cue("pour",.8),this.sonra(2.4,()=>h.cue("bloom",.7))))}t.kind==="onar"&&this.onarGoster(e,t,s,i)}onarGoster(e,t,o,s){let{ari:i,kam:r,cicekler:n,yataklar:a}=this,l=this.walk.sound,h=t.place==="sera",c=a[0],f=n[0];r.hedef.copy(this.nokta(0,0,h?1.95:1.62)),r.uzak=h?8.6:6.4,r.egim=h?.2:.1,o&&i.uc(this.nokta(h?3.3:2.5,.4,h?1.9:1.75),1.5),i.bak=this.nokta(-3,9),s?.k==="onar"&&i.uc(h?this.nokta(.95,.9,3.3):this.nokta(1.9,.3,2.3),.9,()=>{if(s.err){this.parilti(this.nokta(0,.5,1.9),[.5,.65,.9],.6),l.cue("release",.7);return}i.sevin(),this.parilti(this.nokta(0,.5,2),[1.5,1.1,.4],1.7),l.cue("gate",.9),l.chime(4,.8,0),h?(f.hedef.kesit=1,this.sonra(.3,()=>{f.hedef.tup=1}),this.sonra(2.9,()=>{f.hedef.solma=f.hedef.dokul=f.hedef.meyve=1,l.cue("bloom",.9)})):(Object.assign(c.kosul,{su:!0,isi:!0,isik:!0,hava:!0}),this.sonra(.8,()=>{c.hedef=1}))})}tohumUcur(e,t,o){let{ari:s,hayvan:i}=this,r=this.walk.sound,n=e==="ruzgar"?this.nokta(Ms.ruzgar,-.7,2):e==="hayvan"?this.nokta(Ms.hayvan,.9,1.6):this.nokta(Ms.kurk,.3,1.75),a=this.tohum.mesh;s.uc(n.clone().add(new ho(0,.75,0)),1,()=>{let l=s.yer.clone().add(new ho(0,-.92,0));s.tasi.remove(a),this.grup.add(a),a.userData.dunya=l;let h=(c,f,u,p)=>{this.ucanTohum={m:a,from:l.clone(),to:c,t:0,sure:f,yay:u,bitti:p}};if(t){let c=this.nokta(Pa.x+.75,Pa.z+1.35,.35);r.cue("release",.7),h(c,1.3,.7,()=>this.sonra(1.1,()=>{this.grup.remove(a),a.position.set(0,-.2,0),a.rotation.set(0,0,0),s.tasi.add(a),s.uc(this.nokta(...wf),.9)}));return}if(r.cue("gate",.7),o==="tuylu")h(this.nokta(9,-7,6.2),4.2,1.4,()=>{this.grup.remove(a)});else if(o==="etli"){let{a:c}=i[0],f=new ho(c.x+.75*c.size*st(c.yaw),c.y+.62*c.size,c.z+.75*c.size*wt(c.yaw));h(f,.8,.2,()=>{this.grup.remove(a),c.petAge=0,r.cue("pet",.6),this.parilti(f,[1.5,.4,.4],.5),this.sonra(1.7,()=>{i[0].hedef=this.nokta(6.5,-4.5)})})}else{let{a:c}=i[1];h(new ho(c.x,c.y+.82*c.size,c.z),.7,.1,()=>{this.ucanTohum={m:a,from:l,to:l,t:1,sure:1,yay:0,tak:c},c.petAge=0,r.cue("pet",.6),this.sonra(1.7,()=>{i[1].hedef=this.nokta(7.5,-3.6)})})}this.sonra(1.6,()=>{s.sevin(),s.uc(this.nokta(-.6,2.2,2.5),1)})})}update(e){let{walk:t,ari:o}=this,s=t.world.origin;this.field.update(t,!1),this.field.draw(this.flora,t);for(let n of this.cicekler)n.update(e,s);for(let n of this.yataklar)n.update(e);let i=this.ucanTohum;if(i)if(i.tak){let n=i.tak;i.m.userData.dunya.set(n.x-.12*n.size*wt(n.yaw)-.1*st(n.yaw),n.y+.79*n.size,n.z+.12*n.size*st(n.yaw))}else{i.t=Jn(1,i.t+e/i.sure);let n=i.t,a=i.m.userData.dunya;a.lerpVectors(i.from,i.to,i.yay>1?n*n*(2-n):n*n),a.y+=i.yay*st(ns*n)+(i.yay>1?.25*st(9*n):0),i.m.rotation.z=i.yay>1?.35*st(8*n):1.4*n,i.t>=1&&(this.ucanTohum=void 0,i.bitti?.())}for(let n of this.ekler)n.guncelle?.(e);for(let n of this.grup.children){let a=n.userData.dunya;a&&n.position.subVectors(a,s)}this.critters.begin();for(let n of this.hayvan){let{a}=n,l=0;if(n.hedef){let h=n.hedef.x-a.x,c=n.hedef.z-a.z,f=D2(h,c),u=xf(h,c),p=xf(st(u-a.yaw),wt(u-a.yaw));a.yaw+=p*(1-Aa(-3*e)),l=f>.4?1.5*xi(0,wt(p)):0,a.x+=l*e*st(a.yaw),a.z+=l*e*wt(a.yaw),a.y=this.y(a.x,a.z)}n.hiz+=(l-n.hiz)*(1-Aa(-5*e)),a.pace=Jn(1,n.hiz),a.stride+=n.hiz*e*4.6,a.swing=.5*a.pace*st(a.stride),a.step=.12*a.pace*st(a.stride),a.petAge+=e,this.critters.show(a,t,1,!1)}this.critters.end();for(let n of this.patlama)n.update(e,s);t.controls.move.lengthSq()>.02&&!this.serbest&&(this.serbest=!0,o.bekle=void 0),this.serbestlik+=((this.serbest?1:0)-this.serbestlik)*(1-Aa(-4*e))}cek=(e,t)=>{let{kam:o,simdi:s,serbestlik:i}=this,{camera:r,controls:n}=e,a=s.hazir&&!e.reduced?1-Aa(-2.6*t):1,l=xi(1,1.62/r.aspect,r.aspect>2?1.16:1),h=r.aspect>2?-.05*o.uzak:0,c=this.serbest?0:1;if(s.hazir=!0,s.hedef.x+=(o.hedef.x-s.hedef.x)*a,s.hedef.y+=(o.hedef.y+h-s.hedef.y)*a,s.hedef.z+=(o.hedef.z-s.hedef.z)*a,s.yon+=(o.yon-s.yon)*a,s.egim+=(o.egim-s.egim)*a,s.uzak+=(o.uzak*l-s.uzak)*a,i>.995)return;let f=s.yon-xi(-.6,Jn(.6,n.yaw))*c,u=xi(-.02,Jn(1,s.egim-xi(-.25,Jn(.35,n.pitch+.1))*c)),p=s.uzak,m=e.world.origin,v=new ho(s.hedef.x-m.x+p*st(f)*wt(u),s.hedef.y+p*st(u),s.hedef.z-m.z+p*wt(f)*wt(u)),b=r.position.clone(),y=r.quaternion.clone(),x=r.fov;if(r.position.copy(v),r.lookAt(s.hedef.x-m.x,s.hedef.y,s.hedef.z-m.z),r.fov=46+(x-46)*i,i>.005){let g=i*i*(3-2*i);r.position.lerp(b,g),r.quaternion.slerp(y,g)}r.updateProjectionMatrix(),r.updateMatrixWorld(),e.world.shore.cut=i<.5?xi(p*.42,p-3.1):e.world.shore.cut}};import{DoubleSide as N2,Mesh as j2,ShaderMaterial as Pf,SphereGeometry as _2,Vector4 as O2}from"../three/three.module.js";var zf=`uniform mat4 modelMatrix;
uniform float uCut;
uniform vec4 uDrive;
varying vec3 vPos, vNormal;
varying vec2 vUv;
varying vec4 vInk, vFilm;
varying float vEnergy;
void main() {
vec3 p=vPos, v=normalize(cameraPosition-p);
if (uMirror>.5 && p.y<uLevel-.05) discard;
if (uMirror<.5 && uCut>0. && distance(cameraPosition,p)<uCut) discard;
vec3 n=normalize(vNormal);
if (dot(n,v)<0.) n=-n;
float sun=sunlit(p,n);
vec3 at=p-modelMatrix[3].xyz;
at.xz+=vFilm.xy;
float id=vInk.y;
float t=.19*uTime;
float hot=.5+.5*vInk.z;
vec3 color;
if (vInk.x>6.5) {
float fall=sqrt(.055+vUv.x)*4.8-uTime*.89+id;
float angle=vUv.y*TAU+.48*sin(4.2*fall+id)+vFilm.x;
float swell=pow(.5+.5*cos(TAU*fall),6.);
float s=.22*fall+.176*sin(angle)+.05*cos(angle*3.+fall);
float strand=thread(3.*s+.51*fall,.034);
vec3 dye=mix(paint(15.,s),paint(5.,s),hot);
vec3 core=mix(vec3(.014,1.05,1.45),vec3(1.66,.42,.045),hot);
n=relief(p,n,.005*sin(5.*angle+2.3*fall)+.011*swell);
color=litVarnish(dye,n,v,p,1.28,s,sun);
color+=core*(.29+.48*swell+.27*strand+.72*vEnergy)+dye*.23;
} else {
vec2 q=vec2(.71*at.x+.48*at.z,.83*at.y-.27*at.z);
q+=vec2(.48*sin(.82*at.y+.28*at.z),.63*sin(.77*at.x+.29*at.z));
vec2 flow=knead(q+vec2(.09*t,.15*sin(t)),t+.17*id);
float tongue=.36*flow.y+.19*flow.x+.24*at.y+.13*at.z+.05*sin(3.1*flow.x+t);
float s=tongue+.046*sin(9.3*tongue+1.62*flow.x)+.012*sin(33.*tongue+flow.y);
float wire=thread(s*2.17+.072*sin(4.3*flow.x+t),.013);
float lace=thread(s*10.37+.38*flow.y,.055);
float pocket=.5+.5*sin(1.69*flow.x+2.12*flow.y+.31*sin(at.y+id)+t);
float west=-.34*at.x+.97*sin(.43*at.z+.71)-.48+.38*flow.y;
float warm=mix(smoothstep(-.78,.94,west),hot,abs(vInk.z));
float portal=smoothstep(6.18,8.42,-at.z+.32*sin(1.4*at.y+.8*at.x));
warm=mix(warm,.96,portal);
float edge=1.-smoothstep(.13,1.67,vInk.w);
float milk=smoothstep(.69,.98,pocket)*(.44+.4*edge);
vec3 laguna=mix(paint(14.,s),paint(15.,.81*s+.23*flow.x),.57+.32*cos(.56*at.z+flow.x));
vec3 amber=mix(paint(7.,s+.18),paint(5.,s*.72-.09*flow.y),.28+.3*edge);
vec3 dye=mix(laguna,amber,warm);
dye=mix(dye,paint(6.,s+.36),milk);
dye=mix(dye,vec3(1.34,.69,.21),.62*wire);
dye+=lace*(.047+.14*dye);
float pulse=rinse(p,0.);
float wet=sat(vEnergy+abs(pulse)*.71+vFilm.w*.61);
dye=mix(dye,paint(4.,s-.35*wet),wet*.61);
vec3 line=striae(p,n,31.*s+flow.y*3.4);
n=relief(p,n,.014*sin(7.9*tongue)+.006*sin(4.5*flow.y+flow.x));
n=normalize(n-.042*line);
float nv=sat(dot(n,v));
color=litVarnish(dye,n,v,p,.98+.33*wet+.13*milk,s,sun);
float incidence=dot(n,KEY);
float insideCos=sqrt(.51+.49*incidence*incidence);
float path=max(.035,vInk.w)*(.82+.48*milk)/insideCos;
vec3 absorb=mix(vec3(2.67,.68,.39),vec3(.32,1.44,2.89),warm);
vec3 trans=exp(-path*(absorb+.36*(1.-min(dye,vec3(1.)))));
float forward=sat(dot(-v,SUN));
float through=(.19+.76*sat(-incidence)+.34*sq(sq(forward)))*(.4+.6*pocket);
vec3 lamp=mix(vec3(.13,.97,1.62),vec3(1.78,.48,.14),warm);
vec3 fire=1.+.57*cos(vec3(.1,2.2,4.2)+9.*nv+3.1*tongue+.42*sin(t+flow.y));
color+=trans*lamp*through*(.48+.78*dye)*fire;
color+=vec3(1.84,.54,.075)*portal*(.12+.67*edge+.26*milk)*(.45+.55*pocket+.58*dye);
color+=dye*(.24+.13*edge+.24*wet+.16*milk);
color+=lamp*(.034+.072*wire+.18*wet+.11*pow(1.-nv,3.));
color+=vec3(.81,1.11,1.31)*flecks(12.*q+flow,edge);
color*=.68+.32*smoothstep(2.95,3.67,at.y);
}
gl_FragColor=vec4(atmosphere(glazeAt(p,color,uDrive),p,v),1.);
}
`;var Mf=`uniform sampler2D uThrough;
uniform vec2 uPixel;
uniform vec4 uFollower;
uniform float uResMotion;
varying vec3 vPoint, vSurface;
varying vec2 vFocal;
varying float vInside, vCrossing;
void main() {
vec3 p=vPoint+bathCenter+vec3(uBath.x,0.,uBath.z);
vec3 v=normalize(cameraPosition-p);
vec3 n=normalize(vSurface)*(1.-2.*vInside);
vec2 q=vPoint.xz+vPoint.y*vec2(.42,-.72);
float t=uTime*.74;
vec2 a=q+vec2(.46*sin(q.y+t),.33*cos(q.x*1.48-t));
vec4 film=n4(a*1.3+vec2(.28*t,-.21*t));
float wave=sin(dot(a,vec2(3.2,1.3))-1.37*t+film.g);
float comb=sin(dot(a,vec2(-1.33,4.11))+1.13*t+1.62*film.r);
vec3 gap=p-uWalker-vec3(0.,.91,0.);
float d=length(gap);
float weight=smoothstep(.03,.6,length(uFollower.xy));
float wake=weight*exp(-.79*d*d)*sin(9.3*d-4.24*t);
float reliefHeight=.022*wave+.014*comb+.009*film.r+.037*wake;
n=relief(p,n,reliefHeight*(.36+.64*uResMotion));
float nv=sat(dot(n,v));
float ratio=mix(1./1.36,1.36,vInside);
float critical=1.-ratio*ratio*(1.-nv*nv);
float tir=1.-smoothstep(-.045,.105,critical);
vec3 bent=refract(-v,n,ratio);
vec2 screen=gl_FragCoord.xy*uPixel;
vec2 bend=(mat3(viewMatrix)*(bent+v)).xy;
vec2 shift=bend*vec2(uPixel.x/uPixel.y,1.)*(.041+.033*uResMotion)*(1.-tir);
vec2 edge=min(screen,1.-screen);
shift*=smoothstep(.0,.063,min(edge.x,edge.y));
vec4 clear=texture(uThrough,screen);
vec4 through=texture(uThrough,clamp(screen+shift,.001,.999));
float guard=smoothstep(.03,.86,min(through.a,clear.a));
vec3 glass=mix(clear.rgb,through.rgb,guard);
vec3 ray=reflect(-v,n);
float stripe=ray.y-.17-.38*sin(3.9*ray.x+.76*ray.z+film.y*.28);
float arcs=exp(-220.*sq(stripe))+.61*exp(-96.*sq(stripe+.33));
vec3 fire=.74+.45*cos(vec3(.4,2.2,4.2)+8.4*nv+2.9*film.x+.82*wave+.64*comb);
vec3 amber=vec3(1.53,.47,.13), cyan=vec3(.048,.86,1.23);
vec3 light=mix(amber,cyan,smoothstep(-.64,.46,ray.x+.3*ray.z));
vec3 reflected=mix(.54*horizon(ray),light*(.27+.26*ray.y),.54+.38*vInside);
reflected+=light*arcs*.53+vec3(2.4,1.6,.84)*exp((sat(dot(ray,SUN))-1.)*314.);
if (vInside>.5) {
vec3 bounce=p-cameraPosition+ray*min(2.8,.33*distance(cameraPosition,p));
vec3 view=mat3(viewMatrix)*bounce;
vec2 uv=.5+.5*vFocal*view.xy/max(.01,-view.z);
vec2 border=min(uv,1.-uv);
vec4 room=textureLod(uThrough,clamp(uv,.001,.999),0.);
float coverage=smoothstep(.0,.1,min(border.x,border.y))*room.a;
vec3 interior=mix(glass,room.rgb,.69*coverage);
reflected=mix(interior,reflected,.17+.11*arcs);
}
float fresnel=.026+.88*pow(1.-nv,5.);
vec3 color=mix(glass,reflected*mix(fire,vec3(1.),.57*vInside),mix(fresnel,.94,tir));
float rim=1.-smoothstep(.01,.14,abs(p.y-3.04+.035*wave));
float vein=thread(.42*q.y+.163*comb+.061*wave+film.g-.23*t,.009);
color+=(.018+.21*rim+.18*arcs+.21*abs(wake)+.063*vein)*fire*light;
color+=vec3(.56,1.2,1.48)*flecks(a*6.+film.xy-.14*t,1.);
float amount=uBath.w*vCrossing*mix(.22,1.,clear.a);
gl_FragColor=vec4(mix(clear.rgb,color,amount),clear.a);
}
`;var Sf=`uniform mat4 uWorld, uInverseProjection;
uniform float uTime;
uniform bool uStudio;
const vec3 opalScatter=vec3(.026,.042,.055);
const vec3 opalExtinction=opalScatter+vec3(.104,.029,.019);
const vec3 opalKey=normalize(vec3(-.224,.738,-.637));
float bathLightPath(vec3 p,vec3 scale,vec3 beam,float invA) {
vec3 q=p*scale;
float b=dot(q,beam)*invA;
return max(0.,sqrt(max(0.,b*b+(1.-dot(q,q))*invA))-b);
}
vec3 bathSource(vec3 p,vec3 scale,vec3 beam,float invA,float phase) {
float path=bathLightPath(p,scale,beam,invA);
vec2 q=p.xz+opalKey.xz*path;
float slit=q.x+.44*q.y+.28*sin(1.63*q.y+.42*uTime);
float shaft=exp(-1.42*slit*slit)+.59*exp(-4.1*(slit+2.4)*(slit+2.4));
float ripples=.86+.14*sin(7.2*slit+.51*q.y+uTime);
vec3 key=vec3(1.13,.72,.37)*phase*(.11+.68*shaft*ripples);
vec3 sky=vec3(.029,.26,.44)*(.84+.056*p.y);
return sky+key*exp(-opalExtinction*path);
}
float bathFocus(vec2 q,float path) {
q+=.32*sin(q.yx*1.24+vec2(.45,-.39)*uTime);
vec3 waves=sin(vec3(3.45*q.x+1.13*q.y,3.81*q.y-1.54*q.x,2.37*q.x-3.53*q.y)
+vec3(-.92,.73,.54)*uTime);
vec3 h=waves*vec3(.066,.054,.04)*(.265*min(path,5.));
float xx=1.+dot(h,vec3(11.90,2.37,5.62));
float yy=1.+dot(h,vec3(1.28,14.52,12.46));
float xy=dot(h,vec3(3.90,-5.87,-8.37));
float area=xx*yy-xy*xy;
return 1./(1.+51.*area*area);
}
vec3 immerse(vec3 color,vec2 uv,float depth) {
if (uStudio || uBath.w<=0.) return color;
vec4 eye=uInverseProjection*vec4(uv*2.-1.,depth*2.-1.,1.);
vec3 ray=mat3(uWorld)*(eye.xyz/eye.w);
float hit=length(ray);
vec3 dir=ray/max(hit,.0001);
vec3 origin=uWorld[3].xyz-bathCenter-vec3(uBath.x,0.,uBath.z);
vec3 scale=1./bathRadii(), d=dir*scale, o=origin*scale;
float a=dot(d,d), b=dot(o,d), c=dot(o,o)-1.;
float disc=b*b-a*c;
if (disc<=0.) return color;
float root=sqrt(disc);
float enter=max(0.,(-b-root)/a), leave=(root-b)/a;
float distanceInBath=min(leave,hit)-enter;
if (distanceInBath<=0.) return color;
float divisor=1.1936-.88*dot(dir,opalKey);
float phase=.8064*inversesqrt(divisor)/divisor;
vec3 beam=opalKey*scale;
float invA=1./dot(beam,beam);
vec3 start=origin+dir*enter;
vec3 stepRay=dir*distanceInBath;
vec3 nearLight=bathSource(start+.25*stepRay,scale,beam,invA,phase);
vec3 farLight=bathSource(start+.75*stepRay,scale,beam,invA,phase);
vec3 transmission=exp(-opalExtinction*(.5*distanceInBath));
vec3 scatter=(1.-transmission)*(nearLight+transmission*farLight)*opalScatter/opalExtinction;
vec3 bed=color;
if (hit<leave) {
vec3 p=start+stepRay;
float path=bathLightPath(p,scale,beam,invA);
float focus=bathFocus(p.xz+opalKey.xz*path,path)*smoothstep(0.,.21,leave-hit);
vec3 light=vec3(.66,1.36,1.48)*exp(-opalExtinction*path);
bed+=light*focus*(.19+.49*color)*smoothstep(.02,.38,distanceInBath);
}
return mix(color,bed*transmission*transmission+scatter,uBath.w);
}
`;var{abs:Af,cos:Nt,exp:X2,max:Y2,min:H2,PI:nn,sin:ct,sqrt:K2}=Math,ei=d=>X2(-d*d);function Tf(d,e,t){let o=new gt,s=De(d,e,t)%65536*F/65536,i=7.35,r=-9.14,n=56,a=10,l=n+a,h=y=>i+(r-i)*y,c=[];function f(y,x,g,k=0,w=!1){let S=nn*y,U=Nt(S),G=ct(S),C=ei((x-3.76)*.46),T=ei((x+5.53)*.42),N=ei((x+.55)*.65),Z=4.26*ei((x-(U>0?3.91:-5.12))*.49),H=4.8*S+.7*ct(.53*x+s)+.32*x,D=.31*ct(H)+.185*ct(2.7*H+s)+.068*Nt(5.3*H+1.2*x),oe=3.94+1.91*C+2.04*T-1.12*N+.22*ct(.8*x+s),ae=5.76+1.37*C+1.65*T-1.12*N+.41*Nt(.51*x+s),ve=1.52+.36*ct(H+.82)+.63*U*U+.56*(1-G)+.28*Nt(1.71*x+2*S);w&&c.push(ve*(1-.87*Af(k)));let ce=D+ve*g+.17*ct(1.95*x+3*S)+.16*Af(k),se=U*(oe+ce)+.47*ct(x*.46+s)+G*(.82*Nt(S*2.7+.34*x)+.4),I=2.38+(ae+ce+.68*U)*G+Z*(1-G)-.25*ct(nn*g)*(1-G),P=x+.39*ct(3*S+.29*x+s)+.31*Nt(6*S-.17*x)+k*(1.03+.22*Nt(5*S+s));return[se,I,P]}o.patch(76,2*l,[5,s,0,0],(y,x)=>{let g=Math.round(x*2*l);if(g<=n)return f(y,h(g/n),0,0,!0);if(g<l){let w=nn*(g-n)/a;return f(y,r,.5-.5*Nt(w),-ct(w),!0)}if(g<=l+n)return f(y,h(1-(g-l)/n),1,0,!0);let k=nn*(g-l-n)/a;return f(y,i,.5+.5*Nt(k),ct(k),!0)},!0);for(let y of[0,1])o.patch(n,10,[5,s,0,0],(x,g)=>f(y,h(x),g,0,!0));function u(y,x,g,k,w){let S=[],U=[];for(let G=0;G<=40;G++){let C=G/40;S.push(f(C,y,x,g)),U.push(k*(1+.28*ct(C*22+s)+.18*Nt(C*47-2*s)))}o.strand(S,U,[5,s+y,w,2*k],86,10)}u(i,.23,.955,.22,.92),u(i,.62,1.02,.12,-.64),u(-.55,-.026,0,.24,-.93),u(-8.71,-.078,0,.23,1),u(r,.38,-1,.19,.82);function p(y,x,g,k,w,S=0){let U=s+y*28+x,[G,C,T]=f(y,x,g?.21:0,g?.86:0),N=S?C-S:2.72,Z=.24*ct(U)+.1*Nt(U*3);o.patch(22,9,[7,U,k,2*w],(H,D)=>{let oe=F*D+.4*ct(4*H+U),ae=w*(.42+1.46*ei(H*6)+.69*ei((H-1)*8)+.08*ct(17*H+U));return[G+H*Z+Nt(oe)*ae,C+.24+(N-C-.24)*H,T+.07*ct(5*H+U)+ct(oe)*ae]},!0),S&&o.bead([G+Z,N,T+.07*ct(5+U)],w*1.53,w*2.24,[3,U,k,w*3],.38)}for(let y=0;y<5;y++)p(.185+.022*y,i,!0,-1,.098+.068*Nt(2.7*y)),p(.738+.022*y,i,!0,1,.12+.069*ct(4*y)),p(.19+.026*y,-5.31,!1,.88,.14+.07*Nt(4*y)),p(.715+.027*y,2.6,!1,-.9,.095+.054*ct(2*y));for(let y=0;y<9;y++)p(.314+.047*y,i,!0,y<4?-.77:.82,.068+.08*ei((y-6)*.71),.34+.72*ei((y-6)*.83)+.23*ct(2.7*y));function m(y,x,g,k){let w=Math.sign(y);for(let S=0;S<6;S++){let U=S/5,G=s+x+3.91*S,C=g*(.54+.48*ct(nn*U)+.12*Nt(G)),T=.135*g*(.71+.24*Nt(G));o.patch(19,11,[5,G,k,T*1.4],(N,Z)=>{let H=F*Z+N*1.83+.42*ct(G),D=T*K2(Y2(0,1-N*N))*(.74+.38*ct(nn*N)+.11*Nt(4*H+N*6)),oe=g*((U-.29)*(.42+.43*N)+.23*ct(3.9*N+U));return[y+w*oe+D*Nt(H),2.66+C*N,x+g*(.18*Nt(G)+.18*N*N)+.62*D*ct(H)]},!0)}}m(-5.68,7.69,5.27,.78),m(5.96,7.11,3.79,-.86),m(-3.64,-3.55,2.03,-1),m(3.54,1.41,1.66,.97),m(3.78,-7.4,2.85,.78),m(-4.83,-9.4,3.64,-.9);let v=o.geometry(),b=v.getAttribute("ink");for(let y=0;y<c.length;y++)b.setW(y,c[y]);return v}function Bf(d){return new Pf({uniforms:d.uniforms,side:N2,vertexShader:d.vertexShader,fragmentShader:Zt+Ws+zf})}var Tc=`
uniform vec4 uBath;
const vec3 bathCenter = vec3(0.,2.45,0.);
vec3 bathRadii() { return vec3(4.96-.38*(uBath.y-4.9),uBath.y,7.84); }
`,Ff=Tc+Sf,Ba=class{tide=new O2(0,4.9,0,0);film;constructor(e,t,o,s){t.uBath={value:this.tide};let i=new Pf({uniforms:t,depthWrite:!1,vertexShader:Tc+`
        varying vec3 vPoint, vSurface;
        varying vec2 vFocal;
        varying float vInside, vCrossing;
        void main() {
          vFocal=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
          vec3 r=bathRadii(), eye=(cameraPosition-modelMatrix[3].xyz)/r;
          float signedGap=length(eye)-1.;
          vInside=1.-step(0.,signedGap);
          vCrossing=smoothstep(0.,.064,abs(signedGap));
          // Reverse winding from inside the bath: one interface per ray.
          vec3 unit=position;
          if (vInside>.5) unit.x=-unit.x;
          vPoint=unit*r;
          vSurface=unit/r;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(vPoint,1.);
        }`,fragmentShader:o+Tc+Mf}),r=new _2(1,80,48);r.computeBoundingSphere(),r.boundingSphere.radius=8,this.film=new j2(r,i),this.film.visible=!1,this.film.layers.set(2),this.film.renderOrder=6.5,this.film.onBeforeRender=s,e.add(this.film)}update(e){let{world:t,camera:{position:o}}=e,{tide:s,film:i}=this,r=1024,n=1/0;for(let a of t.cells.values()){if(a.site!=="grotto")continue;let l=a.x-t.origin.x,h=a.z-t.origin.z-1.96,c=l-o.x,f=h-o.z,u=c*c+f*f;u<r?(n=r,r=u,s.x=l,s.z=h):u<n&&(n=u)}s.w=H2(1,(1024-r)/400,(n-r)/180),i.visible=s.w>0,i.visible&&(s.y=4.9+(e.reduced?0:.104*ct(.53*e.time)+.047*ct(1.38*e.time)),i.position.set(s.x,2.45,s.z))}};import{Vector3 as Q2}from"../three/three.module.js";import{Mesh as Z2}from"../three/three.module.js";function Ss(d){let e=1/0,t=-1/0,o=1/0,s=-1/0;for(let r=0;r<d.points.length;r++){let[n,,a]=d.points[r],l=d.radii?.[r]??d.radius;e=Math.min(e,n-l),t=Math.max(t,n+l),o=Math.min(o,a-l),s=Math.max(s,a+l)}let i=d.kind==="pull"?3.8:d.trough?2.2:.65;return{left:e-i,right:t+i,back:o-i,front:s+i}}function wi(d,e,t,o,s){return d.right>=e&&d.left<=t&&d.front>=o&&d.back<=s}function If(d,e,t,o,s,i,r,n,a){let l=1+t*(o*r+s*n+i*a),h=t*(d[e]*r+d[e+1]*n+d[e+2]*a),c=l*d[e]-h*o,f=l*d[e+1]-h*s,u=l*d[e+2]-h*i,p=Math.sqrt(c*c+f*f+u*u);p>1e-8&&(d[e]=c/p,d[e+1]=f/p,d[e+2]=u/p)}function J2(d,e,t,o,s,i,r,n,a){let{points:l,radius:h}=r,[c,f,u]=l[0],p=h*h,m=c-s,v=u-i,b=!1;if(r.kind==="pull"){let[y,x,g]=l[1],k=y-c,w=x-f,S=g-u,U=n?Math.min(1,.38*h/Math.max(.001,Math.hypot(k,S))):1,G;e:for(let C=0;C<d.length;C+=3){let T=d[C]-m,N=d[C+1]-f,Z=d[C+2]-v,H=T*T+N*N+Z*Z;if(H>=p)continue;let D=H/p,oe=Mn(H,h),ae=-12*D*(1-D)/p,ve=0,ce=0;G??=a(r);for(let se of G){if(!n&&e[C+1]>=se.y+1)continue;let I=s+d[C]-se.x,P=i+d[C+2]-se.z,z=Math.sqrt(I*I+P*P);if(z>=xt)continue;if(z<=xt-_s)continue e;let M=(xt-z)/_s,B=1-M*M*(3-2*M),L=oe*6*M*(1-M)/(_s*z);oe*=B,ae*=B,ve=I*L,ce=P*L;break}If(t,C,1,T*ae+ve,N*ae,Z*ae+ce,k*U,w,S*U),d[C]+=k*oe*U,d[C+1]+=w*oe,d[C+2]+=S*oe*U,b=!0}}else for(let y=0;y<d.length;y+=3){if(d[y]===e[y]&&d[y+1]===e[y+1]&&d[y+2]===e[y+2])continue;let x=s+d[y],g=d[y+1],k=i+d[y+2],w=x-c,S=g-f,U=k-u,G=w*w+S*S+U*U;for(let N=1;N<l.length;N++){let Z=l[N-1],H=l[N],D=H[0]-Z[0],oe=H[1]-Z[1],ae=H[2]-Z[2],ve=x-Z[0],ce=g-Z[1],se=k-Z[2],I=Math.min(1,Math.max(0,(ve*D+ce*oe+se*ae)/(D*D+oe*oe+ae*ae+1e-10))),P=ve-D*I,z=ce-oe*I,M=se-ae*I,B=P*P+z*z+M*M;B<G&&(w=P,S=z,U=M,G=B)}if(G>=p)continue;let C=Math.min(1,Mn(G,h)*1.5),T=G/p;for(let N=y;N<y+3;N++)t[N]+=(o[N]-t[N])*C;C<1&&If(t,y,-18*T*(1-T)/p,w,S,U,e[y]-d[y],e[y+1]-d[y+1],e[y+2]-d[y+2]);for(let N=y;N<y+3;N++)d[N]+=(e[N]-d[N])*C;b=!0}return b}var Bc=1.24,Fc=.17;function $2(d,e,t,o,s,i){let{points:r,radius:n}=s,a=.5*Bc/n,l=Ss(s),h=l.left-t,c=l.right-t,f=l.back-o,u=l.front-o,p=!1,m;for(let v=0;v<d.length;v+=3){let b=d[v],y=d[v+2];if(b<h||b>c||y<f||y>u)continue;let x=t+b,g=o+y,k=d[v+1],w=1/0,S=0,U=0;for(let se=r.length===1?0:1;se<r.length;se++){let I=r[Math.max(0,se-1)],P=r[se],z=P[0]-I[0],M=P[2]-I[2],B=z*z+M*M,L=B?Math.min(1,Math.max(0,((x-I[0])*z+(g-I[2])*M)/B)):0,j=x-I[0]-z*L,A=g-I[2]-M*L,W=j*j+A*A,R=P[1]-I[1],O=I[1]+R*L;if(O>=w)continue;let _=Math.sqrt(W),K=O+(_<n?a*W:Bc*(_-.5*n));if(K>=w)continue;w=K;let X=_<n?2*a:Bc/_,Y=L>0&&L<1?R/B:0;S=j*X+z*Y,U=A*X+M*Y}if(w>=k+Fc)continue;let G=Math.max(0,Math.min(1,.5+.5*(w-k)/Fc)),C=Math.max(.05,e[v+1]),T=-e[v]/C,N=-e[v+2]/C,Z=w+(k-w)*G-Fc*G*(1-G)-k,H=(1-G)*(S-T),D=(1-G)*(U-N);m??=i(s);let oe=!1;for(let se of m){let I=x-se.x,P=g-se.z,z=Math.sqrt(I*I+P*P);if(z>=xt)continue;if(z<=xt-_s){oe=!0;break}let M=(xt-z)/_s,B=1-M*M*(3-2*M),L=6*M*(1-M)/(_s*z);H=H*B+Z*I*L,D=D*B+Z*P*L,Z*=B;break}if(oe)continue;d[v+1]=k+Z;let ae=-(T+H),ve=-(N+D),ce=1/Math.sqrt(ae*ae+1+ve*ve);e[v]=ae*ce,e[v+1]=ce,e[v+2]=ve*ce,p=!0}return p}var $n=class{constructor(e,t,o,s,i,r){this.laterPlots=r;this.x=o,this.z=s,this.kind=i,this.mesh=new Z2(e,t),this.mesh.renderOrder=i==="veil"?6:i==="bed"?2:1,i!=="bed"&&i!=="pool"&&this.mesh.layers.enable(1),e.boundingBox||e.computeBoundingBox();let{min:n,max:a}=e.boundingBox;this.footprint={left:n.x+o,right:a.x+o,back:n.z+s,front:a.z+s}}laterPlots;mesh;x;z;kind;bounce;airy=!1;hold;rest;normals;footprint;get displaced(){return this.rest!==void 0}get restPositions(){return this.rest??this.mesh.geometry.getAttribute("position").array}touches(e){let{min:t,max:o}=this.mesh.geometry.boundingBox,s=this.footprint;return wi(e,Math.min(s.left,this.x+t.x),Math.max(s.right,this.x+o.x),Math.min(s.back,this.z+t.z),Math.max(s.front,this.z+o.z))}reshape(e){let t=this.mesh.geometry,o=t.getAttribute("position"),s=t.getAttribute("normal"),i=o.array,r=s.array;this.rest&&(i.set(this.rest),r.set(this.normals));let n=!1,a=this.kind==="bed";for(let l of e){let h=l.trough===!0;if(!(l.kind==="pour"||h&&!a||l.trough===!1&&a)&&!(l.kind==="melt"&&!h&&!n)){if(h){let{left:c,right:f,back:u,front:p}=Ss(l);if(!wi(this.footprint,c,f,u,p))continue}else if(!n){let[c,f,u]=l.points[0],p=l.radius;if(!wi(this.footprint,c-p,c+p,u-p,u+p)||!this.rest&&(f-p>t.boundingBox.max.y||f+p<t.boundingBox.min.y))continue}if(this.rest??=i.slice(),this.normals??=r.slice(),h){n=$2(i,r,this.x,this.z,l,this.laterPlots)||n;continue}n=J2(i,this.rest,r,this.normals,this.x,this.z,l,a,this.laterPlots)||n}}this.rest&&(o.clearUpdateRanges(),s.clearUpdateRanges(),o.needsUpdate=s.needsUpdate=!0,n||(this.rest=this.normals=void 0),t.computeBoundingBox(),t.computeBoundingSphere(),t.boundingSphere.radius+=1.8)}};var Ic=new Q2(-.12,0,7.12);function ti(d){return null}var rn=class{static initialSeed=183917;seed;land;key;strokes;undone;visit;collection;clearBanks;waters={};awakened=0;checkpoint=0;constructor(){this.seed=76319,this.key=`liquid-bloom.1.${this.seed}`,this.visit=ti(this.key+".visit");let e=this.key+".garden";this.collection=new ra(ti(e),n=>void 0),this.strokes=ti(this.key+".shapes")??[],this.undone=ti(this.key+".redo")??[];let t=this.key+".clearings",o=ti(t),s=new Set(Array.isArray(o)?o:void 0);if(!Array.isArray(o)){for(let n of[this.visit,this.collection.trail])n&&s.add(mt(We(n.x),We(n.z)));for(let n of this.collection.planted.keys())s.add(n);for(let{x:n,z:a}of this.collection.plots)for(let l=We(n-Ot);l<=We(n+Ot);l++)for(let h=We(a-Ot);h<=We(a+Ot);h++)s.add(mt(l,h));[...s]}this.clearBanks=s;for(let[n,a]of Object.entries(ti(this.key+".waters")??{})){let{x:l,z:h,rise:c,font:f,kin:u}=a??{},p=f?[f.x,f.z,f.hx,f.hz,f.tall]:[];[l,h,c,...p].every(Number.isFinite)&&(this.waters[n]=a,a.grown&&this.awakened++,u&&![u.x,u.z,u.rise].every(Number.isFinite)&&delete a.kin,a.breed&&!Object.hasOwn(Jt,a.breed)&&delete a.breed,a.lip!==void 0&&!Number.isFinite(a.lip)&&delete a.lip)}let i=this.key+".oldBanks",r=ti(i);Array.isArray(r)||(r=this.earlierBanks(),void 0),this.land=new Vr(this.seed,new Set(r))}earlierBanks(){let e=new Set,t=(n,a,l=n,h=a,c=4)=>{for(let f=Math.ceil((We(n)-c)/3);f<=Math.floor((We(l)+c)/3);f++)for(let u=Math.ceil((We(a)-c)/3);u<=Math.floor((We(h)+c)/3);u++)e.add(mt(f,u))},o=n=>{let a=/^(-?\d+),(-?\d+)/.exec(n);a&&t(le*Number(a[1]),le*Number(a[2]))},{collection:s,visit:i}=this;for(let n of[i,s.trail,...s.plots])n&&t(n.x,n.z);for(let n of this.clearBanks)o(n);for(let n of s.planted.keys())o(n);for(let n of s.picked.keys())o(n);let r=this.readFriends();if(r)for(let n of[...r.known,...r.walking])o(n);for(let n of[this.strokes,this.undone])for(let a of n){let{left:l,right:h,back:c,front:f}=Ss(a);t(l,c,h,f)}for(let n of Object.values(this.waters))for(let a of[n,n.font,n.kin])a&&t(a.x,a.z,a.x,a.z,8);return[...e]}pin(e){this.waters[e.id]||(this.waters[e.id]={...e},this.key+"",this.waters,void 0)}wake(e,t,o){this.pin(e),this.waters[e.id].breed=o,this.waters[e.id].grown||this.awakened++;let s=this.waters[e.id].grown??={};s[t]||(s[t]=Date.now(),this.key+"",this.waters,void 0)}remember(e,t,o,s,i=!1){let r=performance.now();!i&&r<this.checkpoint||(this.checkpoint=r+3e3,this.key+"",e.x,e.y,e.z,void 0)}readFriends(){let e=ti(this.key+".friends");if(Array.isArray(e))return{walking:e,known:[],spent:0};if(e&&Array.isArray(e.walking)&&Array.isArray(e.known)&&Number.isSafeInteger(e.spent)&&e.spent>=0&&e.spent<=e.known.length)return e}rememberFriends(e){this.key+""}record(e){this.undone.length&&(this.undone.length=0,this.key+"",this.undone,void 0),this.strokes.push(e),this.key+"",this.strokes}rewind(e){let o=(e?this.undone:this.strokes).pop();return o&&((e?this.strokes:this.undone).push(o),this.key+"",this.strokes,this.key+"",this.undone,void 0),o}};import{Color as op,DynamicDrawUsage as sp,Float32BufferAttribute as ip,InstancedBufferGeometry as np,InstancedInterleavedBuffer as rp,InterleavedBufferAttribute as an,MathUtils as Ho,Mesh as ap,ShaderMaterial as lp,Sphere as cp,Vector3 as Bs}from"../three/three.module.js";var Lf=`uniform vec2 uPixel;
attribute vec3 aPos;
attribute vec3 aVel;
attribute vec4 aParams;
attribute vec4 aAnim;
attribute vec3 aOrigin;
attribute vec3 aDye;
varying vec3 vDye;
varying vec2 vQuad;
varying vec2 vDir;
varying vec2 vSide;
varying vec2 vAspect;
varying vec2 vCenterUv;
varying vec2 vBaseUv;
varying float vBaseValid;
varying vec2 vRadUv;
varying float vRadPx;
varying float vAa;
varying vec3 vViewPos;
varying vec4 vParams;
varying vec4 vAnim;
varying float vVelLen;
void main() {
float radius = aParams.x;
float lifeFade = aParams.y;
vec4 mvCenter = modelViewMatrix * vec4(aPos, 1.0);
float depth = -mvCenter.z;
if (depth <= max(0.16, radius * 1.35) || radius <= 0.001 || lifeFade <= 0.004) {
gl_Position = vec4(2., 2., 2., 1.);
return;
}
float projX = abs(projectionMatrix[0][0]);
float projY = abs(projectionMatrix[1][1]);
vec2 radUv = vec2(radius * projX, radius * projY) / depth * 0.5;
float radPx = radUv.y / max(uPixel.y, 1e-6);
vec4 clipCenter = projectionMatrix * mvCenter;
vec2 centerUv = (clipCenter.xy / max(clipCenter.w, 1e-5)) * 0.5 + 0.5;
vec4 mvBase = modelViewMatrix * vec4(aOrigin, 1.0);
vec2 baseUv = centerUv;
float baseValid = 0.0;
if (-mvBase.z > 0.12) {
vec4 clipBase = projectionMatrix * mvBase;
baseUv = (clipBase.xy / max(clipBase.w, 1e-5)) * 0.5 + 0.5;
float inside = step(0.02, baseUv.x) * step(baseUv.x, 0.98)
* step(0.02, baseUv.y) * step(baseUv.y, 0.98);
baseValid = inside * smoothstep(0.12, 0.45, -mvBase.z);
}
vec3 viewVel = mat3(modelViewMatrix) * aVel;
float velLen = length(viewVel.xy);
float st = clamp(aParams.z, -0.35, 0.85);
vec2 dir = st > 0.005 && velLen > 0.06 ? viewVel.xy / velLen : vec2(0.0, 1.0);
vec2 side = vec2(dir.y, -dir.x);
float lenScale = 1.0 + max(st, 0.0) * 0.58 + min(st, 0.0) * 0.42;
float widScale = 1.0 / sqrt(max(lenScale, 0.42));
float pad = 1.38;
vec2 quad = position.xy * pad;
float drawRadius = max(radius, depth * uPixel.y / max(projY, 0.1) * 0.65);
vec2 offset = side * (quad.x * drawRadius * widScale) + dir * (quad.y * drawRadius * lenScale);
mvCenter.z += min(radius * 0.14, depth * 0.12);
vec4 mvPos = vec4(mvCenter.xy + offset, mvCenter.z, 1.0);
vQuad = quad;
vDir = dir;
vSide = side;
vAspect = vec2(lenScale, widScale);
vCenterUv = centerUv;
vBaseUv = baseUv;
vBaseValid = baseValid;
vRadUv = radUv;
vRadPx = radPx;
vAa = 1.0 / max(radPx, 0.75);
vViewPos = mvPos.xyz;
vParams = aParams;
vAnim = aAnim;
vVelLen = velLen;
vDye = aDye;
if (aParams.w > 1.5) {
vec2 axis = mvCenter.xy - mvBase.xy * depth / max(-mvBase.z, 0.1);
float span = length(axis);
if (-mvBase.z < 0.12 || span < radius * 0.45) {
gl_Position = vec4(2., 2., 2., 1.);
return;
}
vSide = vec2(axis.y, -axis.x) / span;
vQuad = vec2(position.x * 1.28, position.y * 0.5 + 0.5);
mvPos = mix(mvBase, mvCenter, vQuad.y);
mvPos.xy += radius * vQuad.x * vSide;
mvPos.z += radius * (0.08 - 0.26 * vQuad.y);
}
gl_Position = projectionMatrix * mvPos;
}
`;var Rf=`uniform sampler2D uGlass;
uniform vec2 uPixel;
uniform float uReduced;
varying vec3 vDye;
varying vec2 vQuad;
varying vec2 vDir;
varying vec2 vSide;
varying vec2 vAspect;
varying vec2 vCenterUv;
varying vec2 vBaseUv;
varying float vBaseValid;
varying vec2 vRadUv;
varying float vRadPx;
varying float vAa;
varying vec3 vViewPos;
varying vec4 vParams;
varying vec4 vAnim;
varying float vVelLen;
float softbox(vec3 refl, vec3 lightDir, float halfW, float halfH, float cornerR, float aa) {
float d = dot(refl, lightDir);
if (d <= 0.12) return 0.0;
vec3 upRef = abs(lightDir.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
vec3 t = normalize(cross(upRef, lightDir));
vec3 b = cross(lightDir, t);
vec2 uv = vec2(dot(refl, t), dot(refl, b)) / d;
vec2 q = abs(uv) - vec2(halfW, halfH) + vec2(cornerR);
float dist = length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - cornerR;
return 1.0 - smoothstep(-aa, aa, dist);
}
void main() {
float radius = vParams.x;
float lifeFade = vParams.y;
float st = clamp(vParams.z, -0.35, 0.85);
float kind = vParams.w;
float seed = vAnim.x;
float phase = vAnim.y;
float accent = vAnim.z;
float prox = vAnim.w;
bool loaded = max(vDye.r, max(vDye.g, vDye.b)) > 0.0;
vec2 screenUv = gl_FragCoord.xy * uPixel;
vec2 uvMin = uPixel * 1.5;
vec2 uvMax = vec2(1.0) - uvMin;
float px = clamp(vAa, 0.0025, 0.85);
if (kind > 1.5) {
float t = vQuad.y;
float pinch = vParams.z;
float foot = (1.0 - t) * (1.0 - t);
float waist = t - 0.4 - 0.17 * pinch;
float recoil = smoothstep(0.78, 1.0, pinch);
float width = 0.12 + 0.94 * foot * foot + 0.86 * t * t * t
- 0.29 * pinch * exp(-22.0 * waist * waist) - recoil * 0.31;
float x = vQuad.x + 0.095 * sin(phase + 5.0 * t) * t * (1.0 - t);
float alpha = (1.0 - smoothstep(-px, px, abs(x) - width)) * lifeFade * (1.0 - recoil);
if (alpha < 0.02) discard;
float across = x / max(width, px);
float thick = sqrt(max(0.0, 1.0 - across * across));
vec3 bg = texture2D(uGlass, screenUv).rgb;
vec3 through = texture2D(uGlass, clamp(screenUv - vSide * vRadUv * x * 0.68, uvMin, uvMax)).rgb;
vec3 dye = loaded ? vDye : through;
vec3 lip = mix(through * 0.76, dye * (0.54 + 0.63 * thick), 0.46 + 0.42 * thick);
float line = across - 0.42 - 0.16 * sin(phase + t * 4.0);
lip += vec3(1.0, 0.95, 0.84) * (0.76 * exp(-60.0 * line * line) + 0.22 * (1.0 - thick));
gl_FragColor = vec4(mix(bg, lip, alpha), 1.0);
return;
}
vec2 p = vQuad;
float ang = atan(p.y, p.x + 1e-6);
float wobbleAmp = mix(0.040, 0.010, uReduced)
* (1.0 - 0.35 * kind)
* (0.65 + 0.35 * accent);
float wobble = wobbleAmp * (
sin(ang * 2.0 + phase * 1.10 + seed * 6.2831853) * 0.65
+ sin(ang * 3.0 - phase * 0.85 + seed * 19.31) * 0.35
);
float tailAmt = clamp(st, 0.0, 0.85) * smoothstep(0.06, 0.32, vVelLen);
float belly = 1.0
+ tailAmt * 0.09 * smoothstep(-0.15, 0.70, p.y)
- tailAmt * 0.28 * (1.0 - smoothstep(-1.0, 0.35, p.y));
vec2 pd = vec2(p.x / max(belly, 0.58), p.y);
float pLen = length(pd);
float targetR = 1.0 + wobble;
float sdf = pLen - targetR;
if (sdf > px * 0.75) discard;
float edgeCov = 1.0 - smoothstep(-px * 0.85, px * 0.65, sdf);
float cov = edgeCov * lifeFade;
if (cov < 0.02) discard;
float r = clamp(pLen / max(targetR, 0.5), 0.0, 1.0);
vec2 pUnit = pd / max(pLen, 1e-5);
float zSphere = sqrt(max(0.0, 1.0 - r * r));
float rimSteep = 1.0 + 0.22 * smoothstep(0.68, 0.98, r);
float capAmp = mix(0.024, 0.006, uReduced)
* (0.55 + 0.45 * accent)
* smoothstep(1.8, 7.0, vRadPx);
vec2 capGrad = vec2(
cos(p.x * 5.2 + phase * 1.35 + seed * 11.3),
sin(p.y * 4.8 - phase * 1.18 + seed * 7.7)
) * capAmp;
vec2 nxyLocal = (pUnit * r * rimSteep) + capGrad * (1.0 - 0.5 * r * r);
vec3 nLocal = normalize(vec3(
nxyLocal * vec2(1.0 / max(vAspect.y, 0.5), 1.0 / max(vAspect.x, 0.5)),
max(zSphere, 0.08)
));
vec3 nView = normalize(vec3(vSide * nLocal.x + vDir * nLocal.y, nLocal.z));
vec3 Vview = normalize(-vViewPos);
float ndv = clamp(dot(nView, Vview), 0.0, 1.0);
vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
vec3 camB = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
vec3 nWorld = normalize(camR * nView.x + camU * nView.y + camB * nView.z);
vec3 Vworld = normalize(camR * Vview.x + camU * Vview.y + camB * Vview.z);
vec3 Rworld = reflect(-Vworld, nWorld);
vec3 bgExact = max(texture2D(uGlass, clamp(screenUv, uvMin, uvMax)).rgb, vec3(0.0));
float ior = mix(1.44, 1.50, accent) - 0.03 * kind;
vec3 rd = -Vview;
vec3 t1 = refract(rd, nView, 1.0 / ior);
float chord = max(0.0, -2.0 * dot(nView, t1));
vec3 n2 = normalize(nView + chord * t1);
vec3 t2 = refract(t1, -n2, ior);
float tir = smoothstep(0.90, 0.995, r);
float coreMag = mix(0.46, 0.58, accent) * (1.0 - 0.14 * kind);
vec2 coreOffset = -nView.xy * coreMag * (1.0 - 0.16 * r * r);
vec2 rimOffset = clamp((t1.xy * 1.15 + t2.xy * 0.40) * 0.85, vec2(-1.4), vec2(1.4));
vec2 rawBend = mix(coreOffset, rimOffset, smoothstep(0.60, 0.98, r));
vec2 refrShift = rawBend * vRadUv * mix(0.88, 1.0, edgeCov);
vec3 refrCol;
if (vRadPx > 3.5) {
float dispAmt = (0.044 + 0.028 * accent)
* smoothstep(0.18, 0.96, r)
* (1.0 - 0.30 * kind);
vec2 uvR = clamp(screenUv + refrShift * (1.0 - dispAmt), uvMin, uvMax);
vec2 uvG = clamp(screenUv + refrShift, uvMin, uvMax);
vec2 uvB = clamp(screenUv + refrShift * (1.0 + dispAmt), uvMin, uvMax);
refrCol = vec3(
max(texture2D(uGlass, uvR).r, 0.0),
max(texture2D(uGlass, uvG).g, 0.0),
max(texture2D(uGlass, uvB).b, 0.0)
);
} else {
refrCol = max(texture2D(uGlass, clamp(screenUv + refrShift, uvMin, uvMax)).rgb, vec3(0.0));
}
vec2 belowUv = clamp(vCenterUv - vec2(0.0, vRadUv.y * 1.15), uvMin, uvMax);
vec3 pBelow = max(texture2D(uGlass, belowUv).rgb, vec3(0.0));
vec3 pigment = vDye;
bool scoop = loaded && kind < 0.5;
if (scoop) {
float peak = max(pigment.r, max(pigment.g, pigment.b));
pigment *= 1.0 + 0.8 * (1.0 - smoothstep(0.08, 0.72, peak));
}
if (!loaded) {
vec3 pBase = max(texture2D(uGlass, clamp(vBaseUv, uvMin, uvMax)).rgb, vec3(0.0));
float cBase = max(pBase.r, max(pBase.g, pBase.b)) - min(pBase.r, min(pBase.g, pBase.b));
float cBelow = max(pBelow.r, max(pBelow.g, pBelow.b)) - min(pBelow.r, min(pBelow.g, pBelow.b));
float cRefr = max(refrCol.r, max(refrCol.g, refrCol.b)) - min(refrCol.r, min(refrCol.g, refrCol.b));
float wBase = vBaseValid * (0.25 + cBase * 2.5);
float wBelow = 0.22 + cBelow * 2.0;
float wRefr = 0.14 + cRefr * 1.4;
vec3 raw = (pBase * wBase + pBelow * wBelow + refrCol * wRefr) / max(wBase + wBelow + wRefr, 1e-4);
float lum = dot(raw, vec3(0.2126, 0.7152, 0.0722));
vec3 sat = max(mix(vec3(lum), raw, 1.48), vec3(0.0));
float peak = max(sat.r, max(sat.g, sat.b));
pigment = peak > 1e-4 ? sat * (clamp(peak, 0.28, 1.05) / peak) : vec3(0.28);
}
vec3 ps = vec3(pUnit * r, zSphere);
float tiltA = seed * 6.2831853 + phase * 0.28;
float spinA = phase * 0.85 + seed * 12.7;
float ca = cos(tiltA);
float sa = sin(tiltA);
vec3 pRot = vec3(ps.x * ca - ps.y * sa, ps.x * sa + ps.y * ca, ps.z);
float cb = cos(spinA);
float sb = sin(spinA);
vec3 pr = vec3(pRot.x * cb + pRot.z * sb, pRot.y, -pRot.x * sb + pRot.z * cb);
float theta = atan(pr.z, pr.x + 1e-6);
float wave = 0.26 * sin(theta * 2.0 + phase * 0.55 + seed * 9.0)
+ 0.08 * sin(theta * 3.0 - phase * 0.40);
float bandDist = abs(pr.y - wave);
float bandW = mix(0.085, 0.165, 0.5 + 0.5 * sin(theta + phase * 0.45 + seed * 4.0));
if (scoop) bandW *= 1.36;
float detailFade = smoothstep(2.6, 8.5, vRadPx);
float ribbonAa = max(px * 1.4, 0.045);
float frontBack = smoothstep(-0.25, 0.55, pr.z);
float ribbonMain = 1.0 - smoothstep(bandW * 0.35, bandW + ribbonAa, bandDist);
float w2 = -0.34 + 0.14 * sin(theta * 2.0 - phase * 0.65 + seed * 5.1);
float ribbonSub = (1.0 - smoothstep(0.025, 0.065 + ribbonAa, abs(pr.y - w2))) * 0.55;
float ribbonMask = clamp(ribbonMain + ribbonSub, 0.0, 1.0) * detailFade;
float ribbonStrength = mix(0.76, 0.40, kind)
* mix(0.56, 1.0, frontBack)
* (0.85 + 0.22 * accent);
float thick = mix(0.28, 0.68, clamp(radius / 0.22, 0.0, 1.0)) * (0.45 + 0.55 * zSphere);
vec3 glassTint = mix(vec3(1.0), pigment * 0.65 + vec3(0.42), 0.32 * (1.0 - 0.35 * kind));
vec3 body = refrCol * mix(vec3(1.0), glassTint, thick * 0.42);
body = mix(body, body * 0.62 + pigment * 0.28 + pBelow * 0.25, tir * 0.45);
if (loaded) {
float path = chord * radius * (0.14 + 0.86 * zSphere) * vAspect.y;
float transmittance = exp(-(scoop ? 4.7 : 3.65) * path);
vec3 core = pigment * (0.82 + 0.24 * zSphere - 0.13 * nWorld.y);
if (scoop) core *= 0.74 + 0.45 * smoothstep(-0.8, 0.7, nLocal.y);
body = mix(core, refrCol * (0.6 + 0.4 * pigment), transmittance);
}
float ribLight = 0.52 + 0.65 * clamp(
dot(normalize(pRot + vec3(0.0, 0.0, 0.001)), vec3(-0.35, 0.78, 0.52)),
0.0,
1.0
);
float ribGloss = pow(clamp(0.5 + 0.5 * sin(theta * 2.0 + phase), 0.0, 1.0), 3.0) * 0.25;
vec3 ribCol = pigment * (ribLight + ribGloss);
if (loaded) {
float seam = abs(bandDist - bandW * 0.71);
float trim = (1.0 - smoothstep(0.0, max(0.024, px * 1.6), seam)) * detailFade;
vec3 ink = ribCol * (0.75 + 0.58 * frontBack);
if (scoop) ink += pigment * (0.44 + 0.45 * frontBack);
body = mix(body, ink, ribbonMask * 0.97);
body += (0.29 * pigment + vec3(0.13, 0.11, 0.09)) * trim;
} else {
body = mix(body, mix(body * 0.45, ribCol, 0.88), ribbonMask * ribbonStrength * (0.52 + 0.35 * (1.0 - kind)));
}
vec3 L1world = normalize(vec3(-0.38, 0.86, 0.33));
vec3 L2world = normalize(vec3(0.64, 0.50, -0.58));
vec3 L1view = normalize(vec3(dot(camR, L1world), dot(camU, L1world), dot(camB, L1world)));
vec2 cDir = length(L1view.xy) > 0.02 ? normalize(-L1view.xy) : vec2(0.45, -0.89);
float cAlign = dot(pUnit, cDir);
float cArc = smoothstep(0.28, 0.96, cAlign);
float cShift = 0.035 * sin(phase * 1.45 + seed * 15.0) * (1.0 - uReduced * 0.7);
float cRadOff = (r - (0.58 + cShift)) / (0.115 + px * 0.6);
float cDotOff = length(pUnit * r - cDir * (0.56 + cShift)) / (0.16 + px * 0.8);
float cRing = exp(-cRadOff * cRadOff);
float cDot = exp(-cDotOff * cDotOff);
float causticAmt = (cArc * cRing * 0.72 + cDot * 0.85)
* (0.68 + 0.42 * accent)
* (0.75 + 0.25 * ribbonMask)
* smoothstep(2.0, 6.0, vRadPx);
vec3 causticCol = mix(vec3(1.0, 0.98, 0.94), pigment * 1.35 + vec3(0.18), 0.48);
body += causticCol * causticAmt * 0.68;
float downMask = (1.0 - smoothstep(-0.85, 0.15, nWorld.y)) * (0.35 + 0.65 * prox);
body += pBelow * downMask * 0.22;
float edgeDark = smoothstep(0.76, 0.92, r) * (1.0 - smoothstep(0.92, 0.995, r));
body *= 1.0 - edgeDark * (0.28 + 0.08 * accent);
float menOff = (r - 0.935) / max(0.036, px * 1.15);
float meniscus = exp(-menOff * menOff);
float skyFacing = 0.42 + 0.58 * clamp(nWorld.y * 0.5 + 0.5, 0.0, 1.0);
body += mix(vec3(0.92, 0.96, 1.0), pigment + vec3(0.35), 0.22)
* meniscus
* skyFacing
* (0.26 + 0.16 * accent);
float fres = 0.04 + 0.96 * pow(max(1.0 - ndv, 0.0), 4.6);
float boxAa = clamp(px * 2.4, 0.032, 0.18);
float sb1 = softbox(Rworld, L1world, 0.42, 0.24, 0.075, boxAa);
float sb2 = softbox(Rworld, L2world, 0.16, 0.38, 0.045, boxAa * 0.95);
float glintExp = mix(65.0, 190.0, smoothstep(3.0, 18.0, vRadPx));
vec3 glintDir1 = normalize(L1world + vec3(0.06, 0.08, -0.04));
vec3 glintDir2 = normalize(L2world + vec3(-0.04, 0.12, 0.05));
float glint1 = pow(max(dot(Rworld, glintDir1), 0.0), glintExp) * (1.2 + 0.8 * accent);
float glint2 = pow(max(dot(Rworld, glintDir2), 0.0), glintExp * 1.15) * 0.95;
vec3 envCol = mix(pBelow * 0.55 + vec3(0.03), vec3(0.55, 0.62, 0.72), smoothstep(-0.15, 0.65, Rworld.y));
float rimFilmMask = smoothstep(0.52, 0.96, r) * (0.45 + 0.55 * fres);
float opd = 330.0 + 260.0 * (1.0 - ndv) + 65.0 * sin(ang * 2.0 + phase * 0.5 + seed * 6.2831853);
vec3 filmSpectral = 0.5 + 0.5 * cos(6.2831853 * (opd / vec3(640.0, 520.0, 460.0)) + 1.0);
float filmAmt = (0.14 + 0.12 * accent) * rimFilmMask * (1.0 - 0.25 * kind);
float reflMix = clamp(fres * 0.88 + 0.06, 0.0, 0.94);
vec3 lensCol = mix(body, envCol, reflMix * 0.62);
vec3 sb1Col = vec3(1.0, 0.97, 0.92) * (2.65 + 0.75 * accent);
vec3 sb2Col = vec3(0.84, 0.92, 1.0) * (1.45 + 0.45 * accent);
float sbBoost = 0.35 + 0.65 * clamp(fres * 1.45 + 0.28, 0.0, 1.0);
float d1 = pow(max(dot(Rworld, L1world), 0.0), 4.0);
lensCol += sb1Col * sb1 * (0.78 + 0.32 * d1) * sbBoost;
lensCol += sb2Col * sb2 * sbBoost;
lensCol += vec3(1.0, 0.985, 0.95) * glint1 * (2.6 + 1.1 * accent);
lensCol += vec3(0.90, 0.95, 1.0) * glint2 * 1.6;
lensCol += filmSpectral * filmAmt * (0.58 + 0.42 * skyFacing);
vec3 finalCol = mix(bgExact, max(lensCol, vec3(0.0)), cov);
gl_FragColor = vec4(finalCol, 1.0);
}
`;var{cos:ln,exp:As,max:Ko,min:vo,sin:Eo,sqrt:hp,PI:Df}=Math,cn=2*Df,Cf=2.399963229728653,Ts=32,qf=Ts+24,Lc=6,ki=20,hn=0,Ps=1,fp=2,Fa=3,Ia=class{birth=new Bs;p=new Bs;v=new Bs;state=hn;level=0;minor=!1;radius=0;size=0;fade=0;stretch=0;seed=0;phase=0;rate=0;accent=0;age=0;life=0;tier=0;angle=0;bob=0;delay=0;falling=0;settle=0;rise(e,t,o,s){this.state=e,this.size=t,this.seed=o,this.phase=s*cn,this.age=this.delay=this.falling=this.settle=0,this.p.copy(this.birth),this.level=this.birth.y}release(e){this.state=fp,this.delay=e,this.size=this.radius}},er=class extends Ia{dye=new op(0)},Qn=class extends er{goal=new Bs;pinch=0},La=class{cups=Array.from({length:Lc},()=>new Qn);pool=[...Array.from({length:Ts},()=>new Ia),...Array.from({length:qf-Ts},()=>new er),...this.cups];data=new rp(new Float32Array((this.pool.length+Lc)*ki),ki).setUsage(sp);anchor=new Bs;prevTouch=new Bs;handSpeed=new Bs;delta=new Bs;target=new Bs;reduced={value:0};seed;rng;touching=!1;stirring=!1;carried;cup=0;next=0;cursor=0;angle=0;mesh;constructor(e,t,o){this.rng=this.seed=o;let s=new np;s.setAttribute("position",new ip([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),s.setIndex([0,1,2,0,2,3]),s.setAttribute("aPos",new an(this.data,3,0)),s.setAttribute("aVel",new an(this.data,3,3)),s.setAttribute("aParams",new an(this.data,4,6)),s.setAttribute("aAnim",new an(this.data,4,10)),s.setAttribute("aOrigin",new an(this.data,3,14)),s.setAttribute("aDye",new an(this.data,3,17)),this.mesh=new ap(s,new lp({vertexShader:Lf,fragmentShader:Rf,uniforms:{uGlass:{value:e},uPixel:{value:t},uReduced:this.reduced}})),this.mesh.layers.set(2),this.mesh.renderOrder=7,s.boundingSphere=new cp,this.reset()}reset(){this.rng=this.seed;for(let e of this.pool)e.state=hn;this.touching=this.stirring=!1,this.carried=void 0,this.cursor=this.cup=0,this.angle=this.random()*cn,this.mesh.geometry.instanceCount=0,this.mesh.visible=!1}random(){let e=this.rng=this.rng+1831565813>>>0;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}slot(e,t){let o=this.pool[e],s=-1/0;for(let i=e;i<t;i++){let r=this.pool[i];if(r.state===hn)return r;if(r.state===Ps)continue;let n=r.falling+(1-r.fade)*4;n>s&&(s=n,o=r)}return o}scoop(e,t){let o=this.cups[this.cup],{x:s,y:i,z:r}=e.touch;e.paint.cancel(o.dye),o.dye.setRGB(0,0,0),e.paint.dip(s,i,r,o.dye)&&(this.cup=(this.cup+1)%Lc,this.carried=o,o.birth.copy(e.touch),o.rise(Ps,.372+this.random()*.035,this.random(),this.random()),o.v.set(0,0,0),o.radius=.075,o.fade=.2,o.stretch=o.pinch=0,o.rate=t?.25:.69,o.accent=1)}lift(e,t,o){e.level=this.prevTouch.y;let s=e.goal.copy(this.prevTouch);s.y+=t,this.delta.copy(this.prevTouch).y+=.006,En(o,this.delta,s)&&(s.y-=vo(e.radius,(s.y-e.level)*.36))}carry(e,t,o,s){let{p:i,v:r,goal:n}=e,a=Ho.smoothstep(e.age,0,.47);e.radius=e.size*(.27+.73*Ho.smoothstep(e.age,0,.34)),e.fade=vo(1,e.age/.09);let l=(o?1.08:1.36)+Eo(e.phase*2.5)*(o?.009:.042);this.lift(e,.085+(l-.085)*a,s),this.target.copy(i);let h=this.delta.subVectors(i,n).multiplyScalar(As(-t*(o?20:12)));h.clampLength(0,o?.18:.45),h.y=Ho.clamp(h.y,-.14,.16),i.copy(n).add(h),i.y=Ko(i.y,this.prevTouch.y+.04),r.subVectors(i,this.target).divideScalar(t).clampLength(0,4);let c=Ko(e.age/.54,i.distanceTo(e.birth)/1.28);e.pinch=Ko(e.pinch,Ho.smoothstep(c,.44,1)),e.stretch+=((.43*(1-e.pinch)+vo(.25,r.length()*.093))*(o?.46:1)-e.stretch)*(1-As(-t*14))}peel(e){let t=this.slot(0,Ts),o=this.cursor++,s=this.random()<.3,i=.04+this.random()*.11,r=this.angle+o*Cf+(this.random()-.5)*.45;t.birth.copy(this.prevTouch),t.birth.x+=ln(r)*i,t.birth.z+=Eo(r)*i;let n=s?.03+this.random()*.034:.038+this.random()*.052;t.rise(Ps,n,this.random(),this.random()),t.minor=s,t.p.y+=.018,t.v.set(ln(r)*.16,(.28+this.random()*.36)*(e?.62:1),Eo(r)*.16),t.v.x+=this.handSpeed.x*.35,t.v.z+=this.handSpeed.z*.35,t.radius=n*.16,t.fade=.05,t.stretch=e?.12:.34,t.rate=(.92+this.random()*.48)*(e?.32:1),t.life=6+this.random()*3.8,t.tier=s?.16+this.random()*.38:.18+o*.37%.8,t.angle=o*Cf+(s?Df*.85:0)+(this.random()-.5)*.38,t.bob=this.random()*cn}splash(e,t,o,s,i,r){let n=Math.round(((o?5:8)+t*(o?4:8))*(r?.57:1)),a=this.random()*cn,l=(o?.55:1)*(.52+.6*t);for(let h=0;h<n;h++){let c=this.slot(Ts,qf);r?c.dye.copy(r):c.dye.setRGB(0,0,0);let f=a+(h+(this.random()-.5)*.62)*cn/n,u=.08+this.random()*.09,p=(1.1+this.random()*1.15)*l,m=(r||t>.75)&&h===0,v=ln(f)*u,b=Eo(f)*u;c.birth.set(e.x+v,e.y+Ho.clamp(v*s+b*i,-u,u),e.z+b),c.rise(Fa,m?.056+this.random()*.016:.022+this.random()*(.024+.012*t),this.random(),this.random()),c.p.y+=.024,c.v.set(ln(f)*p,(.92+this.random()*.82)*l,Eo(f)*p),c.radius=c.size*.35,c.fade=.25,c.stretch=.22,c.rate=(1+this.random()*.6)*(o?.35:1),c.accent=m?.45:0}}steer(e,t,o){let s=t.controls.stirring&&!t.studio.enabled,i=t.pressing||s&&this.touching,r=t.pressing?t.touch:this.prevTouch;if(s&&!this.stirring&&t.pressing&&t.brush.pressure&&this.scoop(t,o),!s&&this.carried){let a=this.carried;a.age<.27&&this.lift(a,.45,t),a.release(a.age<.27?.21:.12),a.size=Ko(.21,a.size),a.v.copy(this.handSpeed).multiplyScalar(.29),a.v.y=0,this.carried=void 0}this.stirring=s&&i;let n=this.prevTouch.distanceToSquared(r)>4.84;if(this.touching&&(!i||n)){for(let a of this.pool)if(a.state===Ps&&a!==this.carried){let l=Ho.clamp((a.p.y-a.birth.y)/1.1,0,1);a.release((l*.19+this.random()*.08)*(o?.65:1))}}if(i){if(!this.touching||n)this.anchor.copy(r),this.handSpeed.set(0,0,0),this.next=.035;else{let l=this.delta.subVectors(r,this.anchor).multiplyScalar(1-As(-e*(o?12.5:8.8)));this.anchor.add(l),this.handSpeed.lerp(l.divideScalar(Ko(e,.008)).clampLength(0,4.2),1-As(-e*10))}this.prevTouch.copy(r);let a=Math.hypot(this.handSpeed.x,this.handSpeed.z);if(this.angle+=e*((o?.16:.68)+vo(.45,a*(o?.04:.14))),this.next-=e,this.next<=0){let l=0;for(let c=0;c<Ts;c++)this.pool[c].state===Ps&&l++;let h=o?18:24;l<h&&t.pressing&&this.peel(o),this.next=(.09+.13*l/h)*(o?1.45:1)*(.82+this.random()*.36)}}this.touching=i}swirl(e,t,o,s){let i=Eo(t*(s?.14:.34))*(s?.05:.18),r=ln(t*(s?.11:.29))*(s?.05:.18);for(let n=0;n<Ts;n++){let a=this.pool[n];if(a.state!==Ps)continue;let{tier:l,minor:h}=a,c=a.angle+this.angle*(1-.38*l)-(h?.35*l:0),f=1+.22*Eo(c-this.angle*.4+a.seed*3),u=(h?.16+.26*l:.22+.36*l*l+.52*l)*f,p=h?.18+.34*l:.24+.86*l,m=Eo(t*(s?.45:1.05)+a.bob)*.055*(s?.35:1),v=Ho.smoothstep(a.age,0,.7),b=Ko(.06,u*(.85+.3*o)*(.22+.78*v));this.target.set(ln(c)*b+i*l,(p*(s?.58:1)+m)*v+.08*(1-v),Eo(c)*b+r*l).add(this.anchor).sub(a.p);let y=(6.4+3*(1-l))*(s?.78:1);a.v.multiplyScalar(As(-e*4.2)).addScaledVector(this.target,y*e).addScaledVector(this.handSpeed,(.28+.22*l)*e)}for(let n=0;n<Ts;n++){let a=this.pool[n];if(a.state===Ps)for(let l=n+1;l<Ts;l++){let h=this.pool[l];if(h.state!==Ps)continue;let c=this.delta.subVectors(h.p,a.p),f=c.lengthSq(),u=(a.size+h.size)*1.48+.04,p=u*3.1;if(f>p*p||f<1e-8)continue;let m=hp(f),v=(m/u-1)*(s?2.4:3.6);if(m>=u){let b=Eo(t*(s?.25:.62)+a.seed*17.3+h.seed*29.1);if(b<=.12)continue;let y=(m-u)/(p-u);v=b*y*(1-y)*4*(s?.28:.92)}c.multiplyScalar(v*e/m),a.v.add(c),h.v.sub(c)}}}fall(e,t,o,s){let{p:i,v:r}=e,n=e.state===Fa,a=e instanceof Qn;e.falling+=t;let l=this.delta.copy(i);if(a){if(e.falling-t<e.delay)return i.lerp(e.goal,vo(1,t/Ko(1e-5,e.delay-e.falling+t))),e.radius=vo(e.size,e.radius+t*.87),e.fade=vo(1,e.fade+t*9),e.pinch=Ko(e.pinch,Ho.smoothstep(e.falling,0,e.delay)),!1;r.y-=t*(o?5.8:7.2),i.y+=t*r.y,i.y-=.79*e.radius}else{if(n){let c=As(-t*.92);r.x*=c,r.z*=c,r.y-=t*(o?6.4:9);let f=vo(1,e.age/.045);e.radius=e.size*(.35+.65*f),e.fade=vo(f,1-Ko(0,e.falling-2.5)*3.5)}else e.falling<e.delay?r.multiplyScalar(As(-t*3.8)):(r.y-=t*(o?3.1:4.25),r.multiplyScalar(As(-t*1.28)));i.addScaledVector(r,t)}let h=En(s,l,i);if(!h)return a&&(i.y+=.79*e.radius),!1;if(e.level=i.y,a&&h==="bloom"&&r.y<=0&&s.paint.onFeed?.(i.x,i.y,i.z,e.dye),(h==="bed"||h==="pool")&&r.y<=0&&s.world.shore.normal.y>0)if(a){let{dye:c}=e,f=s.world.shore.normal;this.splash(i,.48,o,-f.x/f.y,-f.z/f.y,c),s.paint.stamp("pearl",i.x,i.y,i.z,r.x,r.z,.67+.7*e.size,.9,c.r+c.g+c.b>0?c:void 0)}else e.size>=(n?.054:.076)&&r.y<-.34&&s.paint.stamp("spray",i.x,i.y,i.z,r.x,r.z,.15+e.size,.12+.08*vo(1,-r.y));return!0}update(e,t,o,s,i,r,n,a){if(!this.mesh.visible&&!a.pressing&&!this.touching&&!r)return;this.reduced.value=Number(n),this.steer(e,a,n),r>0&&this.splash(i,.25+.75*r,n,a.motion.incline.x,a.motion.incline.y),this.touching&&this.swirl(e,t,Ho.clamp((s.w-.5)*2,0,1),n);let l=1-As(-e*11),h=this.data.array,c=this.mesh.geometry.boundingSphere.makeEmpty(),f=0,u=0,p;for(let m of this.pool){if(m.state===hn)continue;let{p:v,v:b}=m,y=m instanceof Qn;if(m.age+=e,m.phase+=e*m.rate,m.state===Ps)if(y)this.carry(m,e,n,a);else{v.addScaledVector(b,e);let g=Ho.smoothstep(m.age,0,.34),k=Eo(t*(n?.65:1.6)+m.seed*cn)*(n?.018:.055);m.radius=m.size*(.14+.86*g)*(1+k),m.fade=vo(1,m.age/.14);let w=Ko(0,1-m.age/.42)*(n?.14:.38),S=Eo(m.phase*1.15)*(n?.02:.065);m.stretch+=(w+S+vo(.24,b.length()*.12)*(n?.35:1)-m.stretch)*l,m.age>=m.life&&m.release(0)}else{let g=m.state===Fa,k=!m.settle&&this.fall(m,e,n,a);if(k||m.settle>0){k&&!g&&(!p||m.size>p.size)&&(p=m),m.settle+=e;let w=m.settle/(g?.12:y?.34:.24);if(w>=1){m.state=hn;continue}m.radius=m.size*(1-(g?.55:.72)*w),m.fade=(1-w)**2,m.stretch+=(-.32-m.stretch)*l,v.y=m.level+m.radius*(y?.74*(1-w)**3:.16)}else{let w=g?vo(.55,b.length()*.2-.06):vo(.68,.14+b.length()*.3);if(m.stretch+=(w*(n?.42:1)-m.stretch)*l,!g&&m.falling>6&&(m.fade-=e*3.5),m.fade<=.004){m.state=hn;continue}}}let x=u++*ki;this.delta.subVectors(v,o).toArray(h,x),c.expandByPoint(this.delta),f=Ko(f,m.radius),b.toArray(h,x+3),h[x+6]=m.radius,h[x+7]=m.fade,h[x+8]=m.stretch,h[x+9]=+(m.state===Fa),h[x+10]=m.seed,h[x+11]=m.phase,h[x+12]=m.accent,h[x+13]=m.settle?1:Ho.clamp(1-(v.y-m.level)/.45,0,1),this.delta.subVectors(m.birth,o).toArray(h,x+14),m instanceof er?(h[x+17]=m.dye.r,h[x+18]=m.dye.g,h[x+19]=m.dye.b,y&&m.pinch<1&&(c.expandByPoint(this.delta),h.copyWithin(x+ki,x,x+ki),h[x+ki+8]=m.pinch,h[x+ki+9]=2,u++)):h[x+17]=h[x+18]=h[x+19]=0}return this.mesh.visible=u>0,this.mesh.geometry.instanceCount=u,u&&(c.radius+=2.5*f+.03,this.data.needsUpdate=!0),p}};import{LinearFilter as Uf,NoBlending as dp,ShaderMaterial as pp,Vector2 as mp,Vector3 as vp,Vector4 as bp,WebGLRenderTarget as yp}from"../three/three.module.js";var Vf=`uniform vec4 uSite[SITES];
uniform vec2 uReach[SITES];
uniform int uSites;
varying vec2 vUv;
void main() {
vec2 p = (vUv-.5)*256., at = p+uOrigin.xz;
float ragged = 1.7*lattice(at*.41).r+.8*lattice(at*1.3).g, most = -1e3;
gl_FragColor = vec4(0.);
for (int i=0;i<uSites;i++) {
vec4 site = uSite[i];
float r = length(p-site.xz), reach = uReach[i].x;
float dry = 1.-smoothstep(.66*reach,reach,r+ragged), front = r+.6*ragged-site.w;
float claim = dry*(.01+smoothstep(-.3,.45,front))-.0001*r;
if (claim<=most) continue;
most = claim;
gl_FragColor = vec4(dry,.5+.125*clamp(front,-4.,4.),(site.y+32.)/128.,uReach[i].y);
}
}
`;var Ra=12,Ef=512,Ca=class{chart=new yp(Ef,Ef,{minFilter:Uf,magFilter:Uf,depthBuffer:!1});uniforms={uParched:{value:this.chart.texture},uTide:{value:new vp}};sites=Array.from({length:Ra},()=>new bp);reach=Array.from({length:Ra},()=>new mp);count={value:0};pass;stale=!0;constructor(e){this.pass=new Mo(new pp({uniforms:{...e,uSite:{value:this.sites},uReach:{value:this.reach},uSites:this.count},defines:{SITES:Ra},vertexShader:"varying vec2 vUv; void main() { vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:Zt+Vf,blending:dp,depthTest:!1,depthWrite:!1}))}set(e,t,o,s,i,r,n){let a=this.sites[e],l=this.reach[e];a.x===t&&a.y===o&&a.z===s&&a.w===i&&l.x===r&&l.y===n||(a.set(t,o,s,i),l.set(r,n),this.stale=!0)}get room(){return Ra}show(e){this.count.value!==e&&(this.count.value=e,this.stale=!0)}draw(e){this.stale&&(this.stale=!1,e.setRenderTarget(this.chart),this.pass.render(e))}contextLost(){this.chart.dispose(),this.stale=!0}};import{DataArrayTexture as gp,DataTexture as xp,LinearFilter as wp,LinearMipmapLinearFilter as kp,RepeatWrapping as zp,SRGBColorSpace as Mp}from"../three/three.module.js";var Rc=["0:14134a 5:161164 16:192bb9 22:235ffa 27:143cbe 32:090a49 36:2f32bd 38:faebe2 39:ffa653 41:b83144 42:26105f 52:3815b5 56:491dcb 57:80dcff 59:194ded 67:0138cd 75:008bff 79:00dbff 84:39f9ff 86:fcf5db 89:618fff 90:2f3cbc 94:1c1893 100:14134a","0:27074b 11:3a138e 22:9821ec 30:632ffe 33:1648f0 38:261286 42:541ccc 47:d837fc 51:fd458f 54:ffab35 55:fff2cf 57:fb4820 61:811582 66:371478 74:1c0b5f 81:381de0 85:c48bff 86:ffeafb 88:8531f7 93:7e15ac 100:27074b","0:720448 9:d80859 21:ff285c 30:ed0663 37:9b075c 42:4a085a 44:8a0b77 49:f00a89 55:ff38a6 59:fe6599 61:ffd9ad 63:ff7751 68:ff304d 77:e30d56 81:c5014d 85:ff6555 86:ffd785 88:fb2274 92:d41865 100:720448","0:012e40 9:012055 12:402289 19:144891 25:007697 31:00d3b3 39:36f2af 40:ffe764 41:ff6c22 45:75374c 49:004c54 51:009079 56:008c83 63:02c9a7 71:08867c 82:032d3a 85:14b392 88:feee9b 89:ff9149 92:056978 100:012e40","0:401471 7:9130dd 12:f339d9 16:ff6b4a 20:c51994 24:5729ef 29:2546fe 32:a9fcff 36:00f9ff 44:05d2ef 58:0092bd 63:0259a9 72:0cdedf 76:b9ffff 79:18dee7 83:3779ff 89:4932e2 100:401471","0:ad2919 8:ed4912 26:ff9b1d 41:fff186 48:fffde2 56:ffbd29 68:ed4218 74:ff8137 78:fff185 92:e95d29 100:ad2919","0:678de4 9:b0a5ff 15:ece6f2 28:f5efe1 34:e4faff 46:6fd9ff 52:8183df 59:4047bd 66:8490e7 73:9e89f9 79:ffceab 83:fff5e0 94:9ad5ff 100:678de4","0:321556 8:6031ae 13:ff487d 16:ff973e 19:891751 26:450672 34:37127b 45:7844ee 49:f6defe 51:b749fd 56:b81cd9 68:ff1281 78:ff5f38 82:ffb04b 85:fff7b3 92:fe2864 100:321556","0:032747 8:00426b 17:007584 22:01bdb6 27:2affce 29:cffff1 31:09cdcf 39:007796 46:042552 49:201773 51:ed5d4e 52:ffde83 53:efffe8 55:00b790 66:00d4a5 74:008c78 79:004359 83:007caa 89:12f6f4 91:a8ffe3 93:02acd5 100:032747","0:003733 6:004837 11:007451 15:00c481 22:00e96b 25:94ff58 26:eaffe0 28:16ed84 36:00af62 43:00392c 47:04283b 49:004039 56:008c5c 63:00e179 69:00ac46 71:019541 73:92df1a 76:ffdc20 77:fffca8 78:ff8522 79:295b2b 85:00974a 89:02fb99 91:b7ffcd 92:05ceb2 100:003733","0:7b2315 9:d24c06 14:ff9212 22:ffcb0a 29:fff436 33:fff9cc 35:ffb416 42:f66203 48:bb2f0f 52:60142a 54:692356 55:06cdac 56:b4ffd3 58:fdb513 66:ffe20b 74:ff8f05 78:ff6c07 83:ffdc3d 84:fff5b2 86:ffc501 94:eb5007 100:7b2315","0:68042c 7:bc0636 13:fb1719 24:ff4304 28:ff7a03 31:ffc323 33:fff9bc 34:ffcd46 36:ff7602 41:ff450a 46:f30c22 53:a10031 58:67062a 61:bb0040 65:ff1241 71:ff482a 74:ff7346 77:ffae7b 78:fff1be 79:f44136 82:660d37 87:b70422 93:ff100f 96:dc044c 100:68042c","0:390538 6:810447 14:d80069 19:ff087c 26:ff009c 30:ff48bd 32:ff7892 33:ffec96 34:ff6446 36:fd145f 43:8c004a 47:45054f 52:380460 56:6f018b 61:ba00b7 68:ec00a7 75:ff0c8e 78:ff6bd8 79:ffeffa 80:ff88ed 84:af0686 91:700051 96:ad0744 100:390538","0:251356 6:391098 16:6326e8 22:943bff 31:beaaff 34:eceafe 36:75a7fe 42:5941da 48:2c249c 52:210f6a 58:5521b1 65:9434ea 71:d468fd 74:fff4e0 75:ff7a61 77:ae2d9b 83:4123b9 88:6f85ff 92:9cb7ff 95:5036c4 100:251356","0:060c49 8:071982 15:0321de 21:0740ff 27:008cff 31:2aeaff 32:affff0 33:eaffff 35:3176fc 38:0a42cb 44:0a0a60 50:0c115d 55:091c9f 61:001bf7 68:034dff 74:04adfe 76:25ffdf 77:ddfff6 78:ffce84 79:515de4 81:2326af 86:2416dc 90:6650ff 91:9da5ff 93:244ddd 100:060c49","0:092660 5:0b459f 10:0472df 17:0697f7 21:03dcf2 25:43ffce 28:d9ffe8 30:fff4d1 31:ecfff9 33:7effe4 38:09dab4 42:08bbb9 47:0079c5 53:102779 59:102289 66:3560eb 69:90baff 71:dbe8ff 72:fefff8 74:9ce9ff 79:27c8ff 83:009add 87:00d6cf 90:19ffd9 91:b2ffbb 92:00cfb8 96:06529c 100:092660"];function Gf(){let e=new Uint8Array(2048*Rc.length*4);Rc.forEach((r,n)=>{let a=r.split(" ").map(h=>{let[c,f]=h.split(":");return[Number(c),...f.match(/../g).map(u=>parseInt(u,16))]}),l=n*2048*4;for(let h=0,c=1;h<2048;h++){let f=100*h/2048;for(;f>a[c][0];)c++;let u=a[c-1],p=a[c],m=(f-u[0])/(p[0]-u[0]);m=m*m*(3-2*m);for(let v=0;v<3;v++)e[l+h*4+v]=u[v+1]*(1-m)+p[v+1]*m;e[l+h*4+3]=255}});let t=new gp(e,2048,1,Rc.length);t.colorSpace=Mp;let o=new Uint8Array(256*256*4),s=211983;for(let r=0;r<o.length;r++)s^=s<<13,s^=s>>>17,s^=s<<5,o[r]=s&255;let i=new xp(o,256,256);for(let r of[i,t])r.wrapS=r.wrapT=zp,r.magFilter=wp,r.minFilter=kp,r.generateMipmaps=r.needsUpdate=!0;return{uPigments:{value:t},uNoise:{value:i}}}import{CatmullRomCurve3 as Ap,DoubleSide as Pp,ShaderMaterial as Tp,Vector3 as qa}from"../three/three.module.js";var Wf=`uniform mat4 modelMatrix;
uniform sampler2D uThrough, uReflection;
uniform vec2 uPixel;
uniform float uCut, uResMotion;
uniform vec4 uDrive;
varying vec3 vPos, vNormal;
varying vec2 vUv;
varying vec4 vInk, vFilm;
varying float vEnergy;
float comb(vec2 p) {
vec2 pitch=vec2(1.,1.73205);
vec2 a=abs(mod(p,pitch)-.5*pitch);
vec2 b=.5*pitch-a;
vec2 q=dot(a,a)<dot(b,b) ? a : b;
return .5-max(q.x,dot(q,vec2(.5,.8660254)));
}
void main() {
vec3 p=vPos, v=normalize(cameraPosition-p);
if (uMirror>.5 && p.y<uLevel-.05) discard;
if (uMirror<.5 && uCut>0. && distance(cameraPosition,p)<uCut) discard;
vec3 face=cross(dFdx(p),dFdy(p));
face*=inversesqrt(max(1.e-20,dot(face,face)));
if (dot(face,v)<0.) face=-face;
vec3 n=dot(vNormal,v)<0. ? -vNormal : vNormal;
n=normalize(n+.001*v);
vec3 local=p-modelMatrix[3].xyz;
local.xz+=vFilm.xy;
float t=uTime*(.085+.915*uResMotion), phase=vInk.y, tint=vInk.z;
float u=vUv.x, a=vUv.y*TAU;
float wet=sat(vEnergy+.7*vFilm.w+.64*abs(rinse(p,0.)));
bool cut=vInk.x<13.5, silk=vInk.x>13.5 && vInk.x<14.5;
bool landing=vInk.w<.5;
float lip=exp(-sq((u-.375)*51.));
vec2 span=fwidth(vUv);
float footprint=length(fwidth(local));
float detail=1.-smoothstep(.055,.24,footprint);
float line=0., grain=0., seam=0., edge=0., warmth=tint, glow=0.;
float thickness=1., bump=0., gloss=1.;
float access=1., facet=0., inclusion=0., tracing=1.;
vec2 field=vec2(local.x+.61*local.z,local.y-.47*local.z);
vec2 domain=field;
vec3 body, lamp;
vec2 rows;
if (cut) {
float bevel=abs(fract(vUv.y*6.+.5)-.5);
float sharp=landing ? smoothstep(.35,.46,u) : 1.;
facet=(.51+.47*smoothstep(.0,.065,bevel))*sharp;
float nv=sat(dot(n,v));
float prism=landing ? 1. : min(1.,4.*min(u,1.-u));
float side=dot(n,vec3(.68,-.23,.39));
float fire=.5+.5*cos(2.7*side+phase+2.1*nv);
float radius=landing ? 1. : vInk.w-1.;
thickness=.14+radius*prism*(1.39-.54*nv+.23*fire);
vec2 radial=vec2(cos(a+phase),sin(a+phase))*radius*prism;
vec3 stone=vec3(radial.x,(u-.5)*(2.64+5.38*radius),radial.y);
if (landing) stone=local;
vec3 deep=stone+thickness*vec3(-radial.x*.48,-v.y*.61,-radial.y*.48);
if (landing) deep=stone+thickness*refract(-v,n,.68);
domain=vec2(.88*deep.x+.45*deep.z,.68*deep.y-.36*deep.z);
vec2 drift=lattice(.8*domain+vec2(.041*t,phase)).xy;
float plane=dot(deep,vec3(.13,.38,-.21))+.069*drift.x;
float echo=dot(stone,vec3(-.24,.19,.18))+.055*drift.y;
float fault=abs(fract(plane+.31*echo+phase)-.5);
float layer=(1.-smoothstep(.014,.18,fault))*(.58+.42*cos(7.*echo+phase));
grain=2.82*plane-.43*echo;
inclusion=layer*smoothstep(.07,.55,thickness);
thickness+=.91*inclusion;
access=1.-.43*inclusion;
line=.38*plane+.46*echo+.29*sin(phase+side)+.056*layer;
seam=6.*vUv.y;
edge=sharp*(1.-smoothstep(.006,.093,bevel));
if (landing) seam=mix(.5,seam,smoothstep(.0,.06,u));
edge+=landing ? lip : exp(-sq((u-.75)*89.))+.7*exp(-sq((u-.25)*89.));
warmth=smoothstep(.21,.83,.77*tint+.38*fire+.19*side-.08);
rows=vec2(8.,13.);
body=mix(vec3(.002,.155,.205),vec3(.094,.012,.27),warmth)*(.39+fire);
lamp=mix(vec3(.028,1.24,1.41),vec3(.93,.36,1.67),warmth);
glow=.045+.18*fire*fire+.17*(1.-prism)+.21*sq(.5+.5*cos(8.6*plane+.31*t));
tracing=.58;
gloss=1.16;
bump=.0024*sin(14.*echo);
} else if (silk) {
float across=cos(a);
float run=vInk.w>2.5 ? 1.-u : vInk.w>1.5 ? 2.*abs(u-.5) : u;
if (landing) {
across=.18*local.x+.23*local.z+.27*sin(.72*local.z+phase);
run=u*.84;
} else if (vInk.w>2.5) across=sin(a);
float fall=run*6.3-.84*t;
domain=vec2(3.81*across+phase,fall)+.3*vFilm.xy;
vec2 slip=lattice(domain*vec2(1.2,.48)).rg;
float fold=across+.072*sin(7.*run+phase+.45*sin(.42*t))+.048*slip.x;
float pour=fall+1.14*fold+.51*slip.y;
float lace=.5+.5*cos(12.41*fold-.54*run+phase);
float jet=sq(sq(.5+.5*cos(3.8*pour)));
float curl=sin(8.*across+3.*u+phase);
line=1.13*fold+.18*slip.y+.064*sin(12.*fold+pour)+.057*run;
grain=18.7*fold+.19*sin(2.9*pour)+.21*slip.x;
seam=2.47*fold+.091*sin(pour+phase)+.28*slip.x;
edge=landing ? lip : smoothstep(.87,1.,abs(across));
warmth=smoothstep(.32,.81,.63*tint+.43*lace+.21*slip.x+.22*edge);
rows=vec2(2.,5.);
body=mix(vec3(.46,.004,.11),vec3(.83,.21,.023),warmth)*(.38+.88*lace);
lamp=mix(vec3(1.7,.096,.45),vec3(1.66,.87,.22),warmth);
glow=.041+.3*jet*(.31+lace)+.07*lace;
thickness=1.44-.82*edge-.33*jet+.28*curl;
gloss=.58+.29*lace+.38*jet;
access=.74+.26*lace;
tracing=.55+.36*jet;
bump=.019*sin(29.*fold)+.013*jet+.017*curl;
detail*=1.-smoothstep(.025,.095,span.y);
} else {
bool tube=vInk.w>1.5;
float rib=28.*u+(.85*cos(a+.64)+.13*sin(3.*a+phase))/TAU;
float chamber=landing ? u*3.3 : tube ? u*1.6 : rib;
float cavity=landing ? 0. : tube ? smoothstep(.625,.94,u) : smoothstep(.875,.984,u);
float curve=landing ? sin(5.*a) : cos(a);
float axis=chamber+.24*curve;
vec3 ray=refract(-v,n,.71);
float band=.5+.5*cos(TAU*chamber);
float depth=tube ? .19+.23*u : .67-.36*band;
domain=field+depth*vec2(ray.x-.6*ray.z,ray.y+.53*ray.z);
vec2 pulp=lattice(domain*1.41+vec2(phase,.054*t)).ba;
float cell=comb(1.88*domain+.49*pulp);
float pocket=detail*smoothstep(.01,.28,cell)*sat(.54+1.16*pulp.y);
float wave=.5+.5*cos(3.23*axis+.6*phase-.46*t+1.35*pulp.x);
float rim=tube ? exp(-sq((u-.625)*23.)) : exp(-sq((u-.875)*64.));
edge=landing ? lip : tube ? rim : .31*band*band+rim;
line=.264*axis+.13*curve+.085*wave+.21*pulp.x+.075*sin(2.4*domain.x+domain.y);
grain=cell;
seam=chamber-.08+.04*pulp.y;
warmth=sat(.09+.81*tint+.18*cos(2.41*axis)+.33*wave-.18*band-.57*cavity);
rows=vec2(11.,10.);
body=mix(vec3(.24,.006,.013),vec3(.84,.163,.003),warmth)*(.34+.66*wave);
lamp=mix(vec3(1.47,.11,.013),vec3(1.87,.76,.042),warmth);
glow=(.092+.52*wave+.14*pocket)*(.43+.61*band)+.16*edge;
thickness=2.11-.87*wave-.67*edge-.42*pocket+1.1*cavity;
access=(1.-.84*cavity)*(.67+.33*wave);
gloss=.94+.29*band;
tracing=.45+.45*pulp.y;
bump=.025*band+.018*sq(band)+.007*sin(5.*a+phase+7.*u);
if (!landing && !tube) detail*=1.-smoothstep(.11,.36,28.*span.x);
}
float wire=thread(seam,cut ? .013 : .023)*tracing;
float vein=thread(grain,cut ? .019 : .042)*tracing;
float lod=paintLod(line);
vec3 pigment=mix(samplePaint(rows.x,line,lod),samplePaint(rows.y,line,lod),warmth);
body=mix(body,pigment,cut ? .39 : silk ? .58 : .41);
body+=lamp*(.16*edge+.22*wire+.064*vein);
body=mix(body,vec3(1.11,.81,.48),.28*wet);
n=normalize(mix(n,face,facet));
float velvet=0., sparkle=0.;
if (uMirror<.5) {
float stroke=silk ? TAU*grain : 38.*line+phase;
vec3 slope=surfaceSlope(p,n,stroke);
float power=dot(slope,slope);
float resolve=1.-smoothstep(.62,2.1,fwidth(stroke));
vec3 ridges=slope*(resolve*cos(stroke)*inversesqrt(441.+power));
n=normalize(mix(n,relief(p,n,bump),detail)-(silk ? .103 : .031)*ridges);
if (silk) {
vec3 crosswise=slope*inversesqrt(.01+power);
vec3 along=cross(n,crosswise);
vec3 halfLight=KEY+v;
float lobe=exp(-sq(4.1*dot(crosswise,halfLight))-sq(1.22*dot(along,halfLight)));
velvet=lobe*(.16+.84*sat(dot(n,KEY)))*(.5+.5*tracing)*detail;
}
sparkle=flecks(8.2*domain,sat(edge+.5*wet))*tracing;
}
float nv=sat(dot(n,v)), sun=sunlit(p,n);
vec3 cavity=mix(vec3(.08,.018,.11),vec3(1.),access);
body*=cavity;
vec3 color=litVarnish(body,n,v,p,gloss+.22*wet,line,sun);
float through=.42+.46*sat(dot(-n,KEY))+.36*sq(sq(sat(dot(-v,SUN))));
float path=max(.06,thickness-.32*edge)/sqrt(.54+.46*nv*nv);
vec3 absorb=1.12-.94*min(lamp,vec3(1.));
if (!cut && !silk) absorb+=vec3(.04,.17,.57);
vec3 glass=exp(-path*absorb);
vec3 spectrum=1.+.45*cos(vec3(.07,2.16,4.31)+9.3*nv+2.8*line+phase);
color+=lamp*glass*through*cavity*(glow+.31*edge+.15*vein+.17*wet)*spectrum;
color+=mix(lamp,vec3(1.36,1.31,1.18),.45)*(.46*wire+.11*vein+.16*sq(1.-nv));
color+=body*(.12+.13*wet)+vec3(.97,1.14,1.26)*sparkle;
color+=mix(lamp,vec3(1.5,1.19,.99),.56)*velvet*(.24+.76*sun);
if (cut && !landing && uMirror<.5) {
float range=distance(cameraPosition,p);
if (range<39.) {
vec2 screen=gl_FragCoord.xy*uPixel;
vec3 ray=refract(-v,n,.68);
vec2 bend=(mat3(viewMatrix)*(ray+v)).xy;
vec2 shift=bend*vec2(uPixel.x/uPixel.y,1.)*min(.163,.86*path/max(range,.5));
vec2 room=min(screen,1.-screen);
shift*=smoothstep(.0,.085,min(room.x,room.y));
vec2 sampleAt=clamp(screen+shift,.002,.998);
vec4 behind=textureLod(uThrough,sampleAt,0.);
vec2 dispersion=.036*shift;
behind.r=textureLod(uThrough,sampleAt-dispersion,0.).r;
behind.b=textureLod(uThrough,sampleAt+dispersion,0.).b;
if (behind.a<.98) behind=textureLod(uThrough,screen,0.);
vec3 r=reflect(-v,n);
vec3 reflected=mat3(viewMatrix)*vec3(r.x,-r.y,r.z);
vec2 probe=.5+vec2(.47,-.47)*reflected.xy;
vec3 sky=mix(horizon(r),textureLod(uReflection,probe,1.65).rgb,1.-smoothstep(-.58,-.03,reflected.z));
float rim=1.-nv;
float fresnel=.052+.948*sq(sq(rim))*rim;
vec3 transmitted=behind.rgb*exp(-path*(.085+.62*absorb));
vec3 clear=transmitted*(1.-fresnel)+sky*fresnel;
float clarity=(1.-smoothstep(23.,39.,range))*smoothstep(.015,.24,u);
clarity*=max(.0,.84-.42*sat(edge)-.24*sat(wire+vein)-.34*inclusion-.12*wet);
color=mix(color,clear+.084*lamp*glass,clarity);
color+=spectrum*(edge*.102+fresnel*.084)*through;
}
}
gl_FragColor=vec4(atmosphere(glazeAt(p,color,uDrive),p,v),1.);
}
`;var{cos:Ze,exp:Nf,floor:Da,max:tr,min:Go,PI:Cc,sin:Oe,sqrt:Dc}=Math,Bp={crystal:13,ribbon:14,amber:15},fn=d=>Nf(-d*d),jf=d=>(d&65535)*F/65536;function Zo(d,e,t,o,s,i,r){let n=e==="crystal",a=e==="amber";d.patch(16,n?24:32,[Bp[e],t,.5+.31*Oe(t),0],(l,h)=>{let c=-F*h,f=tr(0,(l-.375)*1.6),u=Oe(5*c+t)+.45*Ze(8*c+.4*t),p=Go(1,l/.375),m=s;if(n)p*=1-.14*f-.055*Go(1,f*10),m-=(s-2.53)*f;else{let y=fn((l-.38)*13);p*=(1+.045*u)*(1-(a?.61:.4)*Oe(Cc*f)**2-.15*f),m+=y*(.064+.043*u)-(s-2.5)*f}let v=c+.24*Oe(t),b=n?.8660254/Ze((h*6-Da(h*6)-.5)*Cc/3):1;return[o+p*r*b*Ze(v),m,i+p*r*b*Oe(v)*(n?1:.9)]},!0)}function zi(d,e,t,o,s,i){let r=new qa(t[0]-e[0],t[1]-e[1],t[2]-e[2]),n=r.length();r.divideScalar(n);let a=new qa(r.y,-r.x,0).normalize(),l=new qa().crossVectors(r,a),h=n>9?24:n>4?12:8,c=o>1.2?24:o>.54?12:6;d.patch(h,c,[13,s,i,1+o],(f,u)=>{let p=6*u,m=Da(p),v=p-m,b=s+F*m/6,y=b+F/6,x=Go(1,4*f,4*(1-f)),g=o*x*((1-v)*Ze(b)+v*Ze(y)),k=o*x*((1-v)*Oe(b)+v*Oe(y)),w=n*f+(.47*g-.19*k)*f;return[e[0]+w*r.x+g*a.x+k*l.x,e[1]+w*r.y+g*a.y+k*l.y,e[2]+w*r.z+k*l.z]},!0)}function Mi(d,e,t,o,s,i){for(let r=0;r<8;r++){let n=i+r*2.4,a=Dc(r/7),l=s*a*Ze(n),h=s*a*Oe(n),c=s*(.95-.51*a+.14*Ze(3*n));zi(d,[e+.13*l,t-.21*s,o+.13*h],[e+.34*l,t+c,o+.32*h],s*(.128-.065*a),n,.5+.48*Oe(2*n))}}function Fp(d,e){Zo(d,"crystal",e,3.65,8.15,-4.9,2.02),Zo(d,"crystal",e+2,4.92,7.08,-2.13,1.68),Zo(d,"crystal",e+4,5.38,6.04,.83,1.75),Zo(d,"crystal",e+1,5.25,4.92,3.74,1.74),Zo(d,"crystal",e+3,4.27,3.86,6.53,1.81);for(let t of[-1,1]){let o=e+t*1.73,s=Oe(o),i=Ze(o),r=(n,a,l,h,c,f,u)=>zi(d,[t*n,1.15,a],[t*l,h,c],f,o+n,u);r(8.31,-9.4,-1.5,14.4+t*.65+.63*s,-8.98,1.75,.12),r(8.76,-8.7,5.4+s,17.9+1.45*i,-9.3,2.22,.78),r(8.13,-7,11.6+.89*i,12.72+1.8*s,-7.9,1.6,.35),r(10.15,-2.7,8.7+.74*s,13.4+2*i,-3.7,1.84,.08),r(9.12,-1.5,12.37,8.6+1.7*s,.19,1.27,.95),r(9.32,2.92,8.2+.45*i,9.2+s,2.4,1.11,.6);for(let n=0;n<4;n++){let a=2.01+n*1.1,l=o+2.32*n,h=12.05-n*.94+.46*Oe(l);zi(d,[t*a,h+.9,-8.85],[t*(a-.81),h-1.94-.67*Ze(l),-7.84],.34+.14*Ze(l),l,.29)}Mi(d,t*8.85,3,5.23,5.14,o),Mi(d,t*5.71,3,-9.23,5.41,o+1)}zi(d,[-.53,14.32,-8.14],[.27,6.67,-6.68],1.52,e,.68),zi(d,[.29,6.37,-6.63],[.42,5.58,-6.52],.24,e+.3,.12),zi(d,[-6.85,1.12,-2.6],[-2.44,11.74+Oe(e),-3.4],1.56,e+.64,.88),zi(d,[-6.25,1.72,-1.8],[-8.4,14.5+Ze(e),-.1],1.64,e+1.84,.17),Mi(d,-5.17,3,.53,6.7,e),Mi(d,-5.74,3,6.74,3.62,e+3),Mi(d,-3.31,3,-5.52,3.03,e+1),Mi(d,7.45,3,-1.76,4.71,e+4)}function Si(d,e,t,o,s,i,r,n=!1){let a=new Ap(e.map(p=>new qa(...p))).getPoints(i),l=0,h=0,c=0,f=0,u=0;return d.patch(i,r,[14,o,s,n?2:1],(p,m)=>{let v=Math.round(i*p),b=a[v];if(m===0){let S=a[tr(0,v-1)],U=a[Go(i,v+1)],G=Math.hypot(U.x-S.x,U.y-S.y);l=(S.y-U.y)/G,h=(U.x-S.x)/G,c=t*Go(1,v,i-v)*(.89+.16*Oe(9*p+o)+.4*fn((p-.96)*7));let C=.72*Oe(7*p+o)+.25*Ze(13*p+o);f=Ze(C),u=Oe(C)}let y=m*F,x=Ze(y),k=.113*Oe(8*x+3*p+o)+.044*Ze(16*x-4*p)+Oe(y)*(.145+.036*Ze(11*x+o)),w=c*(x*f-k*u);return[b.x+l*w,b.y+h*w,b.z+c*(x*u+k*f)]},!0),a}function Ip(d,e){Zo(d,"ribbon",e,-4.21,7.54,-3.58,1.96),d.patch(48,28,[14,e+.4,.47,3],(i,r)=>{let n=F*r,a=Oe(n),l=Ze(n),h=Go(1,i/.88),c=1.58+.24*Ze(8*i)+.13*Oe(15*i+e),f=2.81+3.66*h+.12*Oe(F*h)-.65*tr(0,10*i-9),u=.11*a*a+.037*Oe(6*a+5*i)*a;return[-5.51-1.04*Oe(i*4.3)+a*c,f+u-.49*(1-l),8.57-11.85*i]},!0);let t=Oe(e),o=Ze(e),s=Si(d,[[-9,1.23,-5],[-8.4,10.54,-6.2],[-6.4,15.5+t,-8.2],[-3,14.93,-9.3],[1.26,11.62+.54*o,-8.1],[6.8,12.18,-7],[8.42,7,-6],[7.23,1.31,-5]],1.63,e,.24,64,36,!0);Si(d,[[-9.56,1.6,-9.3],[-10.41,12.12,-8.4],[-7.21,16.6+t,-8.9],[-2.51,16.79,-9.7],[2,14.62+o,-9.6],[6.83,17.1,-8.9],[9.44,11.51,-8.2],[9.02,1.21,-7.22]],.75,e+2,.94,54,18,!0),Si(d,[[-4.7,15.28,-8.43],[-4.19,12.82,-7.97],[-5.28,9.15,-7.56],[-3.67,6.12,-7.28],[-4.6,3.84,-7.16],[-6.21,1.21,-6.73]],1.85,e+.71,.59,36,32),Si(d,[[4.57,12.21,-7.39],[4.84,10.35,-4.64],[4.39,7.69,-2.9],[5.84,4.8,-1.26],[4.81,3.5,.23],[4.23,1.41,1.54]],1.88,e+1.74,.13,42,36),Si(d,[[6.54,12.21,-6.8],[7.78,8.6,-4.1],[7.77,5.78,-.38],[6.03,4.67,2.16],[6.64,1.08,4.26]],1.01,e-1.53,.91,34,24),Si(d,[[-8.24,13.4,-6.2],[-10.02,11.8,-4.63],[-10.12,6.18,-1.72],[-8.87,4.34,1.76],[-9.56,1.12,4.41]],1.44,e+4.1,.39,34,26);for(let i=0;i<15;i++){let r=e+2.4*i,{x:n,y:a,z:l}=s[29+i],h=9.76-2.82*fn((n-.87)*.63)+.95*Ze(r),c=.065+.064*(.5+.5*Oe(r));d.patch(16,8,[14,r,.87,1],(f,u)=>{let p=c*(.41+1.83*fn(f*6)+1.13*fn((1-f)*8))*Go(1,16*(1-f));return[n+.14*f*Oe(r+4*f)+p*Ze(F*u),a+(h-a)*f,l+.19*f+p*Oe(F*u)]},!0)}for(let[i,r,n,a]of[[4.8,3.52,4.84,2.32],[5.15,4.34,1.95,2.93],[7.96,5.15,-1.61,2.46],[7.23,4.1,-6.42,3.14],[-8.56,3.8,-.44,2.47],[-8.26,4.85,-4.21,2.45]])Zo(d,"ribbon",e+i+n,i,r,n,a)}function Lp(d,e){let t=.042*Oe(e);d.patch(160,36,[15,e,.82,1],(o,s)=>{let i=Go(1,o/.875),r=tr(0,(o-.875)*8),n=-.77+t+(1-i)*F*2.18,a=s*F,l=Ze(n),h=Oe(n),c=Oe(a),f=8.19*Nf((i-1)*2.81),u=i**18,p=F*28*o+.85*Ze(a+.64)+.13*Oe(3*a+e),m=1+.068*Ze(p)+.034*Ze(2*p)+.18*fn((o-.875)*46),v=1-.24*Go(1,r*5)-.76*r**3,b=f*.432*m*v*Go(1,32*i),y=f+Ze(a)*b,x=b*c,g=u*1.43,k=Oe(g)*x;return[2.24+l*y-h*k,10.39+h*y+l*k,-7.93+4.94*u+x*Ze(g)-3.71*r]},!0)}function qc(d,e,t,o,s,i,r,n,a){d.patch(a?16:12,a?12:6,[15,n,.29+.18*Oe(n),2],(l,h)=>{let c=Go(1,l/.625),f=tr(0,(l-.625)/.375),u=F*h+.17*Oe(n)+.58*(1-c),p=c*c,v=i*(.52+.48*c**3+.24*(1-c)**5+.08*Oe(7*c+n)*(1-c))*(1-.27*Go(1,f*3)-.73*f**3),b=.8660254/Ze((h*6-Da(h*6)-.5)*Cc/3),y=Oe(u)*v*b;return[e+r*p+v*b*Ze(u),t+s*c-y*p*.72-.57*i*f,o+.83*i*p+y*(1-.3*p)-.69*i*f]},!0)}function Rp(d,e){Zo(d,"amber",e,-3.69,7.54,-3.53,1.93),Zo(d,"amber",e+2,-5.43,6.33,-1.08,1.83),Zo(d,"amber",e-1,-5.65,5.22,1.82,1.82),Zo(d,"amber",e+4,-5.31,4.11,4.76,1.88),Lp(d,e);for(let t=0;t<15;t++){let o=Da(t/5),s=t%5,i=e+2.4*t,r=-10.18+1.61*s+.73*(o%2),n=8.45+1.98*Oe(s*.91+.3)-o*1.74+.39*Ze(i);qc(d,r,2.38,-10.4+o*1.54,n,.88+.12*Oe(i),.43*(s-2),i,!0)}for(let[t,o,s]of[[-9.36,-1.54,6.76],[-8.86,4,3.74],[9.91,2.4,4.23],[5.31,4.91,2.95],[3.48,-6.28,3.81]])for(let i=0;i<7;i++){let r=e+t+2.4*i,n=.28*s*Dc(i/6);qc(d,t+n*Ze(r),2.56,o+n*Oe(r),s*(1-.076*i),.117*s,.48*n*Ze(r),r,!1)}}function _f(d,e,t,o){let s=new gt,i=jf(De(e,t,o));return d==="crystal"?Fp(s,i):d==="ribbon"?Ip(s,i):Rp(s,i),{geometry:s.geometry(),perch:1}}function Of(d,e,t,o,s){let i=new gt,r=jf(e);if(d==="crystal")Mi(i,t,o,s,4.37,r);else if(d==="ribbon")for(let n=0;n<3;n++){let a=r+2.4*n,l=3.74+.56*Ze(a)-.68*n,h=s-.69+.67*n,c=.28*Oe(a);Si(i,[[t-.99,o-.83,h],[t-.92+c,o+l*.75,h+.12],[t+c,o+l,h],[t+.96,o+l*.65,h-.14],[t+.84,o-.74,h]],.39,a,.5+.43*Ze(a),20,14,!0)}else for(let n=0;n<9;n++){let a=r+2.4*n,l=.99*Dc(n/8);qc(i,t+.84*l*Ze(a),o-.73,s+l*Oe(a),4.72-.34*n+.48*Ze(a),.51-.023*n,.52*l*Ze(a),a,!1)}return i.geometry()}function Xf(d){return new Tp({uniforms:d.uniforms,side:Pp,vertexShader:d.vertexShader,fragmentShader:Zt+Ws+Wf})}import{Vector3 as $c}from"../three/three.module.js";import{BufferGeometry as Cp,Float32BufferAttribute as or}from"../three/three.module.js";var{abs:qp,ceil:sr,floor:nr,max:dt,min:Xt,round:Va,sqrt:To}=Math,bo=8,un=ys*bo,Pt=un+2,Ai=4,ir=1.5,rs=8;function Yf(d,e,t){let{points:o,radii:s,rest:i=o}=d,[r,n,a]=t.points[0],l=t.points[t.points.length-1],h=t.radius+e*.75,c,f,u;function p(v){c??=o.slice(0,v),f??=s?.slice(0,v),u??=i.slice(0,v)}function m(v,b,y=1){let x=v[0]-r,g=v[1]-n,k=v[2]-a,w=Mn(x*x+g*g+k*k,h);if(w?(p(b),c.push([v[0]+(l[0]-r)*w,v[1]+(l[1]-n)*w,v[2]+(l[2]-a)*w])):c?.push(v),u){let S=i[b];if(y===1)u.push(S);else{let U=i[b-1];u.push([U[0]+(S[0]-U[0])*y,U[1]+(S[1]-U[1])*y,U[2]+(S[2]-U[2])*y])}}if(f&&s){let S=y===1?s[b]:s[b-1]*(1-y)+s[b]*y;if(w&&o.length>1){let U=o[dt(0,b-1)],G=o[dt(1,b)],C=G[0]-U[0],T=G[1]-U[1],N=G[2]-U[2],Z=(x*x+g*g+k*k)/(h*h),H=-12*Z*(1-Z)*(x*C+g*T+k*N)/(h*h),D=C+H*(l[0]-r),oe=T+H*(l[1]-n),ae=N+H*(l[2]-a),ve=(D*D+oe*oe+ae*ae)/dt(1e-10,C*C+T*T+N*N);ve>1&&(S=dt(.17,S*dt(.67,1/To(To(ve)))))}f.push(S)}}m(o[0],0);for(let v=1;v<o.length;v++){let b=o[v-1],y=o[v],x=y[0]-b[0],g=y[1]-b[1],k=y[2]-b[2],w=x*x+g*g+k*k;if(w>.25*.25){let S=((r-b[0])*x+(n-b[1])*g+(a-b[2])*k)/w,U=r-b[0]-S*x,G=n-b[1]-S*g,C=a-b[2]-S*k,T=h*h-U*U-G*G-C*C;if(T>0){let N=To(T/w),Z=dt(0,S-N),H=Xt(1,S+N);if(Z<H){p(v);let D=dt(2,sr((H-Z)*To(w)/.25));for(let oe=Z===0?1:0;oe<=D;oe++){let ae=Z+(H-Z)*oe/D;ae<1&&m([b[0]+ae*x,b[1]+ae*g,b[2]+ae*k],v,ae)}}}}m(y,v)}return c?{points:c,radii:f,rest:u}:d}var Vc=class{field=new Float32Array(Pt).fill(Ai);distance=new Float32Array(Pt).fill(1/0);depth=new Float32Array(Pt);pigment=new Uint8Array(Pt);mixture;slice;drag;offset;first=Pt;last=0;vertices;lay(e,t,o,s){let i=s===-Ai?Xt(s,-this.depth[e]):s,r=.5*ir+dt(0,-Xt(i,o)),n=o<=0&&i>0&&this.slice?.[e]===255,a=i>=Ai||n?1:Xt(1,.5+.5*(i-o)/r);if(!(a<=0)){if(this.depth[e]+=(-o-this.depth[e])*a,a===1)this.pigment[e]=t;else if(this.pigment[e]!==t){let l=this.mixture??=new Float32Array(Pt*rs),h=e*rs;this.pigment[e]!==rs&&(l.fill(0,h,h+rs),l[h+this.pigment[e]]=1,this.pigment[e]=rs);for(let c=h;c<h+rs;c++)l[c]*=1-a;l[h+t]+=a}if(this.drag||this.offset){let l=this.offset??=new Float32Array(Pt*3);for(let h=e*3;h<e*3+3;h++)l[h]+=((this.drag?.[h]??0)-l[h])*a}}}};function Dp(d,e,t,o,s,i,r,n,a,l,h,c){let f=(s[0]-t)*bo,u=s[1]*bo,p=(s[2]-o)*bo,m=(i[0]-s[0])*bo,v=(i[1]-s[1])*bo,b=(i[2]-s[2])*bo,y=m*m+v*v+b*b,x=y?1/y:0,g=n-r,k=dt(r,n)+Ai,w=g*g>=y,S=To(dt(0,1-g*g*x)),U=S?g*x/S:0,G=-1-k,C=un+k;if(f+dt(0,m)<G||f+Xt(0,m)>C||p+dt(0,b)<G||p+Xt(0,b)>C)return;let T=dt(0,m?((m>0?G:C)-f)/m:0,b?((b>0?G:C)-p)/b:0),N=Xt(1,m?((m>0?C:G)-f)/m:1,b?((b>0?C:G)-p)/b:1);if(T>N)return;let Z=a&&(h!==s||c!==i),H=h[0]-s[0],D=h[1]-s[1],oe=h[2]-s[2],ae=c[0]-i[0]-H,ve=c[1]-i[1]-D,ce=c[2]-i[2]-oe;function se(P,z,M){P[z]=H+ae*M,P[z+1]=D+ve*M,P[z+2]=oe+ce*M}let I=dt(1,sr((N-T)*To(y)/(2*k)));for(let P=0;P<I;P++){let z=T+(N-T)*P/I,M=T+(N-T)*(P+1)/I,B=dt(-1,sr(f+Xt(z*m,M*m)-k)),L=Xt(un,nr(f+dt(z*m,M*m)+k)),j=sr(u+Xt(z*v,M*v)-k),A=nr(u+dt(z*v,M*v)+k),W=dt(-1,sr(p+Xt(z*b,M*b)-k)),R=Xt(un,nr(p+dt(z*b,M*b)+k));for(let O=j;O<=A;O++)for(let _=W;_<=R;_++){let K=O*Pt+_+1,X=d.get(K);if(!X){if(!a)continue;X=new Vc,d.set(K,X)}X.first===Pt&&e.push(X),X.first=Xt(X.first,B+1),X.last=dt(X.last,L+1);let Y=O-u,J=_-p,ee=Y*v+J*b;Z&&(X.drag??=new Float32Array(Pt*3));let V=a?X.drag:void 0;if(!l){for(let re=B;re<=L;re++){let fe=re-f,de=dt(0,Xt(1,(fe*m+ee)*x)),be=fe-de*m,ge=Y-de*v,we=J-de*b,Ve=be*be+ge*ge+we*we;Ve<X.distance[re+1]&&(X.distance[re+1]=Ve,V&&se(V,3*(re+1),de))}continue}let E=Y*Y+J*J,$=(Y-v)*(Y-v)+(J-b)*(J-b);for(let re=B;re<=L;re++){let fe=re-f,de=(fe*m+ee)*x,be,ge;if(w||de<=0&&g<=0||de>=1&&g>=0)ge=(w?g<=0:de<=0)?0:1,be=ge===0?To(fe*fe+E)-r:To((fe-m)*(fe-m)+$)-n;else{let we=fe-de*m,Ve=Y-de*v,Ee=J-de*b,bt=To(we*we+Ve*Ve+Ee*Ee);ge=de+U*bt,be=ge<=0?To(fe*fe+E)-r:ge>=1?To((fe-m)*(fe-m)+$)-n:bt*S-r-de*g}be<X.distance[re+1]&&(X.distance[re+1]=be,V&&se(V,3*(re+1),dt(0,Xt(1,ge))))}}}}function Hf({radius:d,radii:e}){let t=d;if(e)for(let o of e)t=dt(t,o);return t}function Kf(d,e,t){let o=new Map,s=[],i=t.filter(n=>n.kind==="pull"),r=0;for(let n of t){if(n.kind==="pull"){r++;continue}let a=n.kind==="pour";if(!a&&!o.size)continue;let l=n;if(r<i.length){let v=Hf(n);for(let b=r;b<i.length;b++)l=Yf(l,v,i[b])}let{points:h,radii:c,rest:f=h}=l;for(let v=h.length===1?0:1;v<h.length;v++){let b=dt(0,v-1);Dp(o,s,d,e,h[b],h[v],(c?.[b]??n.radius)*bo,(c?.[v]??n.radius)*bo,a,!!c,f[b],f[v])}let u=a?1:-1,p=n.radius*bo,m=c?Ai:(p+Ai)**2;for(let v of s){for(let b=v.first;b<=v.last;b++){let y=v.distance[b];if(v.distance[b]=1/0,y>=m)continue;let x=c?y:To(y)-p,g=v.field[b]*u,k=dt(0,ir-qp(x-g));if(v.field[b]=u*dt(-Ai,Xt(g,x)-k*k/(4*ir)),a&&v.lay(b,n.pigment,x,g),(!a||v.slice)&&x<g+ir){let w=v.slice??=new Uint8Array(Pt),S=Xt(1,.5+.5*(g-x)/ir);w[b]=Va(w[b]+((a?0:255)-w[b])*S)}}v.first=Pt,v.last=0}s.length=0}return Vp(o)}function Vp(d){let e=[],t=[],o=[],s=[],i=[],r=[],n=[],a=new Float32Array(8),l=new Float32Array(8),h=new Float32Array(rs);function c(m,v){let b=0;for(let y=m+3;y>=m;y--)b=b*64+Va(63*h[y]/v);return b}function f(m,v){let b=d.get(m),y=b.vertices??=new Int32Array(Pt);if(y[v])return y[v]-1;let x=e.length/3;y[v]=x+1;for(let P=0;P<8;P+=2){let z=d.get(m+(P&2?Pt:0)+(P>>2));a[P]=z.field[v],a[P+1]=z.field[v+1],n[P]=n[P+1]=z}l.fill(0);let g=0,k=0,w=0,S=0;for(let P=0;P<7;P++)for(let z=1;z<=4;z*=2){if(P&z)continue;let M=P|z,B=a[P],L=a[M];if(B<0==L<0)continue;let j=dt(.001,Xt(.999,B/(B-L)));g+=z===1?j:P&1,k+=z===2?j:P>>1&1,w+=z===4?j:P>>2,l[P]+=1-j,l[M]+=j,S++}let U=nr(m/Pt),G=m-U*Pt-1,C=(v-1+Va(g/S*65536)/65536)/bo,T=(G+Va(w/S*65536)/65536)/bo,N=(U+k/S)/bo;e.push(C,N,T);let Z=0,H=0,D=0,oe=0,ae=0;h.fill(0);for(let P=0;P<8;P++){let z=l[P];if(!z)continue;let M=n[P],B=v+(P&1),L=M.pigment[B];if(L===rs)for(let j=0;j<rs;j++)h[j]+=M.mixture[B*rs+j]*z;else h[L]+=z;M.offset&&(Z+=M.offset[B*3]*z,H+=M.offset[B*3+1]*z,D+=M.offset[B*3+2]*z),oe+=M.depth[B]*z,M.slice&&(ae+=M.slice[B]*z)}s.push(Z/S,D/S),o.push(8,N+H/S,oe/(bo*S),ae/(255*S)),r.push(c(0,S),c(4,S));let ve=a[1]-a[0]+a[3]-a[2]+a[5]-a[4]+a[7]-a[6],ce=a[2]-a[0]+a[3]-a[1]+a[6]-a[4]+a[7]-a[5],se=a[4]-a[0]+a[5]-a[1]+a[6]-a[2]+a[7]-a[3],I=To(ve*ve+ce*ce+se*se);return I?t.push(ve/I,ce/I,se/I):t.push(0,1,0),x}function u(m,v,b,y,x){x?i.push(m,v,b,m,b,y):i.push(m,y,b,m,b,v)}for(let[m,v]of d){let b=m-nr(m/Pt)*Pt-1;if(b<0||b>=un)continue;let y=d.get(m+Pt),x=d.get(m+1);if(!(!y||!x))for(let g=1;g<=un;g++){let k=v.field[g]<0;k!==v.field[g+1]<0&&u(f(m,g),f(m-Pt,g),f(m-Pt-1,g),f(m-1,g),k),k!==y.field[g]<0&&u(f(m,g),f(m-1,g),f(m-1,g-1),f(m,g-1),k),k!==x.field[g]<0&&u(f(m,g),f(m,g-1),f(m-Pt,g-1),f(m-Pt,g),k)}}if(!i.length)return null;let p=new Cp;return p.setAttribute("position",new or(e,3)),p.setAttribute("normal",new or(t,3)),p.setAttribute("uv",new or(s,2)),p.setAttribute("uv1",new or(r,2)),p.setAttribute("ink",new or(o,4)),p.setIndex(i),p}import{Color as Ep,DataTexture as Gp,LinearFilter as Wp}from"../three/three.module.js";var{abs:Hb,floor:Kb,max:Zb,min:Jb}=Math,rr=le/112,Up=64,$b=2*Up+1;var Qb=24/rr**2;var{abs:ny,ceil:ry,cos:ay,floor:ly,hypot:cy,max:hy,min:fy,PI:uy,sin:dy,sqrt:py}=Math,Pi=0;var Uc=5;var Np=[[.94,.055,.17],[.02,.55,.36],[.035,.42,.86],[1.12,.43,.045],[.5,.56,.95]];function jp(d,e,t){t.setRGB(0,0,0);for(let o=0;o<Uc;o++){let s=d[Uc*e+o],i=Np[o];t.r+=s*i[0],t.g+=s*i[1],t.b+=s*i[2]}return t}var{abs:_p,ceil:Zf,floor:Jf,max:dn,min:Fs}=Math,Bo=256,$f=128,Ua=class{paths=new Map;stained=new Set;data=new Uint8Array(Bo*Bo*4);banks=new Gp(this.data,Bo,Bo);tone=new Ep;x=1/0;z=1/0;stale=!0;constructor(){this.banks.minFilter=this.banks.magFilter=Wp,this.banks.needsUpdate=!0}change(e,t){if(this.paths.delete(e)&&(this.stale=!0),!t)return;let{at:o,n:s,kind:i}=t,r={left:1/0,right:-1/0,back:1/0,front:-1/0,wet:0};for(let n=0;n<s;n++)i[n]===Pi&&(r.left=Fs(r.left,o[3*n]),r.right=dn(r.right,o[3*n]),r.back=Fs(r.back,o[3*n+2]),r.front=dn(r.front,o[3*n+2]));this.paths.set(e,r)}at(e,t,o,s,i=.84){let r=i*i,n=!1;for(let[a,l]of this.paths){if(e<l.left-i||e>l.right+i||o<l.back-i||o>l.front+i)continue;let{at:h,kind:c,n:f,time:u}=a.course;for(let p=1;p<f&&u[p]<=a.front;p++){if(c[p]!==Pi||c[p-1]!==Pi)continue;let m=3*(p-1),v=h[m],b=h[m+2],y=h[m+3]-v,x=h[m+5]-b,g=y*y+x*x;if(g<1e-8)continue;let k=Fs(1,dn(0,((e-v)*y+(o-b)*x)/g)),w=v+k*y,S=b+k*x,U=(e-w)**2+(o-S)**2;if(U>=r||_p(t-h[m+1]-k*(h[m+4]-h[m+1]))>.48+U)continue;r=U,n=!0;let G=p;for(;G<Fs(p+3,f-1)&&c[G+1]===Pi&&u[G+1]<=a.front;)G++;let C=h[3*G]-v,T=h[3*G+2]-b,N=Math.hypot(C,T);N>.01?s.set(C/N,T/N,w,S):s.set(y/Math.sqrt(g),x/Math.sqrt(g),w,S)}}return n}mark(e,t,o){let s=(e-this.x)*(Bo/$f)+(Bo-1)*.5,i=(t-this.z)*(Bo/$f)+(Bo-1)*.5,r=4.8,{data:n}=this;if(s<-r||i<-r||s>Bo+r||i>Bo+r)return!1;for(let a=dn(0,Zf(i-r));a<=Fs(Bo-1,Jf(i+r));a++)for(let l=dn(0,Zf(s-r));l<=Fs(Bo-1,Jf(s+r));l++){let h=dn(0,1-((s-l)**2+(i-a)**2)/(r*r)),c=Math.round(255*h*h),f=4*(l+a*Bo);n[f+3]>=c||(n[f]=Fs(255,c*o.r),n[f+1]=Fs(255,c*o.g),n[f+2]=Fs(255,c*o.b),n[f+3]=c)}return!0}draw(e,t){let o=this.stale||e.x!==this.x||e.z!==this.z;if(o){this.x=e.x,this.z=e.z,this.data.fill(0);for(let s of this.paths.values())s.wet=0;this.stained.clear(),this.stale=!1}for(let[s,i]of this.paths){let{at:r,kind:n,dye:a,n:l,time:h}=s.course;for(;i.wet<l&&h[i.wet]<=s.front;i.wet++){let c=i.wet;n[c]!==Pi||c%2&&n[c+1]===Pi||(o=this.mark(r[3*c],r[3*c+2],jp(a,c,this.tone))||o)}}for(let s of t)if(!this.stained.has(s)&&s.depth>.03&&s.depth>=s.pond.depth*.92){let{nodes:i}=s.pond;for(let r=0;r<i.length;r+=2)i.length>40&&(i[r]+i[r+1])%3||(o=this.mark(i[r]*rr,i[r+1]*rr,s.color)||o);this.stained.add(s)}o&&(this.banks.needsUpdate=!0)}};import{DynamicDrawUsage as Op}from"../three/three.module.js";var{abs:ar,cos:Tt,max:as,min:oi,PI:si,sin:et,sqrt:Xp}=Math,Is=(d,e)=>as(-e,oi(e,d)),lr=3;function Qf(d,e,t,o,s,i){let r=i?-1:1,n=t[1]-e[1]-r*1.22*o;d.patch(14,7,[-3,s,i?.86:1.12,0],(a,l)=>{let h=oi(1,a*1.75),c=as(0,(14*a-8)/6),f=i?h*(2-h):h*h,u=(1-c)*(.014+o*.58*(1-h)**3)+o*et(si*c)**.65;return[e[0]+(t[0]-e[0])*f+u*et(F*l),e[1]+n*h+r*2.44*o*c,e[2]+(t[2]-e[2])*f+u*Tt(F*l)]},!0)}function Yp(d,e,t,o,s,i,r){let n=s<1,a=6+Math.floor(i*.47),l=n?4:13,h=n?2:5,c=n?3:7,f=l+h+c,u=a*(n?4:10),p=t>5.5?.81:t-lr+.15,m=n?.035:.108;function v(b,y){let x=oi(1,b/l),g=si*as(0,oi(1,(b-l)/h)),k=as(0,(b-l-h)/c),w=x*(1-k**1.57),S=y+.18*w+.035*et(3*y+i)*w,U=et(S),G=Tt(S),C=Tt(y*a+.34*et(3*y+i)),T=1+.055*C-.022*C**2+.041*et(3*y+i)+.026*Tt(2*y-i),N=w*(s*T+m*et(g)),Z=(.112+.048*C+.04*et(2*y-i))*U*U+.03*C,H=w**2*(.012*et(2*a*y+i)+Z*w**3),D=t-r*G*w+oi(s,2.7)*H-m*(1-Tt(g))-(p-2*m)*k**.72;return[e+N*U,D,o+N*G*.94]}if(d.patch(f,u,[10,i,1,0],(b,y)=>v(Math.round(b*f),F*y),!0),!n&&(d.patch(3,u,[6,i,.8,0],(b,y)=>{let x=y*F,g=v(l+h*(.13+.59*b),x),k=.018+.006*et(3*x+i);return[g[0]+k*et(x),g[1]+.012*Tt(si*b),g[2]+k*Tt(x)]},!0),!(t<3.55)))for(let b=0;b<a;b++){let y=F*b/a,x=i+2.4*b,g=v(l+h*.73,y),k=oi(g[1]-lr+.07,(.51+.27*Tt(x))*(t-lr)),w=.047+.018*et(x*1.73),S=[g[0]+.066*et(y),g[1]-k,g[2]+.066*Tt(y)];Qf(d,g,S,w,x,!0)}}function Ec(d,e,t,o,s,i,r,n,a){let l=et(r),h=Tt(r*1.43),c=[n,r,n===-11?.52:.74,Math.floor(ar(r))%4];d.lamina(a,a<9?5:10,c,a>=13?i*.074:0,(f,u)=>{let p=2*u-1,m=et(si*f),v=f**5,b=.12*et(p*7+r+f*3.4)+.043*Tt(p*16+r-f*2.1),y=i*m**.67*(.55+.86*f),x=y*(p+.04*b)+.21*i*et(f*si)*l,g=y*(.38*p*p+.31*h*p*(f+.3)+b),k=t+.28*l*f+.09*et(si*f),w=o*(.89*f+.11*v+.12*m)-g*.72,S=s*(f+.16*m-.21*v)+g*.72+.19*i*v*h;return[e[0]+w*et(k)+x*Tt(k),e[1]+S,e[2]+w*Tt(k)-x*et(k)]})}function Hp(d,e,t,o,s,i,r){let n=s<1,a=r>=3,l=n?8:a?11:6,h=(a?si:e>0?1.82:-1.82)+.22*et(i);for(let c=0;c<l;c++){let f=2*c/(l-1)-1,u=i+c*2.4,p=n?c*F/l+.36*i:h+f*(a?1.87:1.08),m=n?.06*s:s*(.62+.075*et(u)),v=[e+m*et(p),t-.047,o+m*Tt(p)],b=.81+.17*et(u),y=n?s*(c%2?.48:.95):r*(1-.68*f*f)*(1.12+.16*Tt(u)),x=n?s*b:s*b*(a?1.14:.72),g=n?s*.36:s*(a?.44:.31);Ec(d,v,p,x,y,g,u,c%3===1?-12:-1,n?6:a?17:10),!n&&c%2===0&&Ec(d,v,p+.21,x*1.12,y*.47,g*.84,u+4.3,-11,9)}if(n){d.bead([e,t+.053,o],s*.15,s*.19,[3,i,1.1,1]);return}if(a)for(let c=-2;c<=2;c++){let f=si+c*.58,u=i+2.38*c,p=[e+1.21*et(f),t-.06,o+1.21*Tt(f)];Ec(d,p,f,1.55+.25*et(u),2.91+.52*Tt(u),.89,u,-12,15)}for(let c=0;c<(a?15:5);c++){let f=i+2.4*c,u=h+1.33*et(f),p=(.59+.12*Tt(3.7*c))*s,m=r*(.38+.14*et(1.71*c)),v=[e+.41*s*et(u),t-.04,o+.41*s*Tt(u)],b=[e+p*et(u),t+m,o+p*Tt(u)];Qf(d,v,b,.065,f,!1)}}var Ea=new WeakMap;function eu(d,e){for(let t of["position","normal"])d.getAttribute(t).setUsage(Op);Ea.set(d,new Wc(...e))}function tu(d,e,t){let o=De(d^639858,e,t),s=o&1?1:-1,i=[];function r(n,a,l,h,c,f){n*=s;let u=F*De(o,i.length,29)/4294967296,p=new Xs,m=lr+h;Yp(p,n,m,a,l,u,c),Hp(p,n,m,a,l,u,f*(1+.13*Tt(u))),i.push({geometry:p.geometry(),buoy:[n,a,l,m,u]})}r(.42,-5.05,3.12,1.69,.24,5.78),r(-.14,6.72,2.35,.28,.16,.89),r(-.57,1.25,2.56,.84,.22,1.42),r(-6.68,4.61,2.08,.46,.19,1.27),r(-7.13,-2.1,2.54,1.38,.23,2.64),r(6.62,.56,2.67,.63,.26,2.23),r(6.87,-6.34,2.26,2.93,.26,2.51);for(let[n,a,l]of[[-3.57,8.6,.63],[2.46,9.1,.47],[3.34,7.98,.76],[-4.57,.86,.47],[3.58,3.66,.58],[8.4,6.43,.86],[-6.04,-7.14,.84],[.84,-10.54,.61]])r(n,a,l,.115,.018,0);return{bodies:i,perch:0}}var Gc=class{position;normal;points;normals;bounds;constructor(e){this.position=e.getAttribute("position"),this.normal=e.getAttribute("normal"),this.points=this.position.array.slice(),this.normals=this.normal.array.slice(),this.bounds=e.boundingBox.clone()}},Wc=class{constructor(e,t,o,s,i){this.x=e;this.z=t;this.r=o;this.y=s;this.phase=i}x;z;r;y;phase;rest;moving=!1;planted;dx=0;dz=0;heave=0;sx=0;sz=0;speed=0;roll=0;pitch=0;restPoint(e,t){if(!this.moving)return;t.x-=this.dx,t.z-=this.dz;let o=t.x-(e.x+this.x),s=t.z-(e.z+this.z);t.y-=this.heave+this.sx*o+this.sz*s}moor(e){let t=this.rest;!t||!this.moving||(t.position.array.set(t.points),t.normal.array.set(t.normals),t.position.needsUpdate=t.normal.needsUpdate=!0,e.boundingBox.copy(t.bounds),this.moving=!1,this.dx=this.dz=this.heave=this.sx=this.sz=this.speed=this.roll=this.pitch=0)}update(e,t,o){let{world:s,feet:i,motion:r,paint:n,brush:a,local:l}=t,h=e.mesh.geometry,c=this.r,f=e.x+this.x,u=e.z+this.z,p=r.grounded&&s.shore.underfoot===e,m=i.x-f-this.dx,v=i.z-u-this.dz;if(e.displaced)return;if(t.studio.enabled){p&&(this.restPoint(e,i),l.subVectors(i,s.origin)),this.moor(h);return}if(m*m+v*v>1296||(this.planted??=!!t.journal.collection.plotAt(f,u,Ot+1.15*c+.54),this.planted))return;let b=f+this.dx,y=u+this.dz,x=.82*c,g=0,k=0,w=0;if(as(ar(m),ar(v))<36/2+x){let _=n.surface(b-x,y),K=n.surface(b+x,y),X=n.surface(b,y+x),Y=n.surface(b,y-x);g=(K+_+X+Y+2*n.surface(b,y))/6,k=K-_,w=X-Y}let S=t.time*.24+this.phase,U=c<1,G=t.reduced?.23:1,C=i.y-lr-this.heave-this.sx*m-this.sz*v,T=p?oi(1,as(0,C*3.6)):0,N=T*(U?.043:.096),Z=b-a.x,H=y-a.z,D=Z*Z+H*H+(this.y-a.y)**2,oe=t.touchWorld.w*as(0,1-D/(c+.89)**2)*(U?.45:.09),ae=U?.39:.205,ve=G*(ae*et(S)+Is(Z*oe-k*.86,.27)),ce=G*(ae*.77*Tt(S*.79)+Is(H*oe-w*.86,.27)),se=G*(.027*et(S*2.32)+Is(g,.085)-.06*oe)-N,I=G*(Is(.5*k,.084)+.018*Tt(2.6*S))-N*Is(m/c,1),P=G*(Is(.5*w,.084)+.018*et(2.1*S))-N*Is(v/c,1),z=T*G*(.73*r.landing+(r.step?.11:0));this.speed-=z,this.roll-=z*Is(m/c,1)*.66,this.pitch-=z*Is(v/c,1)*.66;let M=oi(.05,o),B=1-Math.exp(-M*(U?3.4:1.78)),L=(ve-this.dx)*B,j=(ce-this.dz)*B,A=Math.exp(-7.8*M);this.speed=this.speed*A+(se-this.heave)*69*M,this.roll=this.roll*A+(I-this.sx*x)*54*M,this.pitch=this.pitch*A+(P-this.sz*x)*54*M;let W=this.speed*M,R=this.roll*M/x,O=this.pitch*M/x;if(this.dx+=L,this.dz+=j,this.heave+=W,this.sx+=R,this.sz+=O,p){let _=W+R*m+O*v;i.x+=L,i.y+=_,i.z+=j,l.x+=L,l.y+=_,l.z+=j}this.move(h)}move(e){let{position:t,normal:o,points:s,normals:i,bounds:r}=this.rest??=new Gc(e);this.moving=!0;let n=t.array,a=o.array,{dx:l,dz:h,heave:c,sx:f,sz:u}=this;for(let y=0;y<n.length;y+=3){let x=s[y],g=s[y+2];n[y]=x+l,n[y+1]=s[y+1]+c+f*(x-this.x)+u*(g-this.z),n[y+2]=g+h;let k=i[y+1],w=i[y]-f*k,S=i[y+2]-u*k,U=1/Xp(as(1e-12,w*w+k*k+S*S));a[y]=w*U,a[y+1]=k*U,a[y+2]=S*U}t.needsUpdate=o.needsUpdate=!0;let p=e.boundingBox,m=r.min,v=r.max,b=ar(f)*as(this.x-m.x,v.x-this.x)+ar(u)*as(this.z-m.z,v.z-this.z);p.min.set(Math.fround(m.x+l),m.y+c-b,Math.fround(m.z+h)),p.max.set(Math.fround(v.x+l),v.y+c+b,Math.fround(v.z+h))}};function Nc(d,e,t){return t.copy(e),d&&Ea.get(d.mesh.geometry)?.restPoint(d,t),t}function Ga(d){let e=d.mesh.geometry;Ea.get(e)?.moor(e)}function ou(d,e,t){for(let o=1;o<d.surfaces.length;o++){let s=d.surfaces[o];Ea.get(s.mesh.geometry).update(s,e,t)}}import{BufferAttribute as au,BufferGeometry as em,Sphere as tm,Vector3 as om}from"../three/three.module.js";import{CatmullRomCurve3 as Jp,Vector3 as $p}from"../three/three.module.js";import{CatmullRomCurve3 as cr,Vector3 as Jo}from"../three/three.module.js";var{sin:Me,cos:rt,PI:kt,pow:su,max:at,min:ii,abs:Ls,hypot:ni,atan2:pn}=Math,Wa=15.45,Wo=(d,e,t)=>d<e?e:d>t?t:d,vt=(d,e)=>su(at(0,d),e);function Yt(d,e,t){let o=ni(d,e,t);return o>1e-6?[d/o,e/o,t/o]:[0,1,0]}function ri(d,e){return[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]]}function ja(d,e){return d[0]*e[0]+d[1]*e[1]+d[2]*e[2]}function Bt(d,e){return[Wo(d,-Wa,Wa),Wo(e,-Wa,Wa)]}function Na(d,e,t){let o=d.length,s=[],i=m=>{let v=d[at(0,m-1)],b=d[ii(o-1,m+1)];return Yt(b.x-v.x,b.y-v.y,b.z-v.z)},r=i(0),n=ja(e,r),a=e[0]-r[0]*n,l=e[1]-r[1]*n,h=e[2]-r[2]*n,c=ni(a,l,h)>.1?Yt(a,l,h):Yt(-r[2],0,r[0]),f=Yt(...ri(c,r));ja(ri(r,f),c)<0&&(c=[-c[0],-c[1],-c[2]]);let u=f,p=c;for(let m=0;m<o;m++){let v=i(m);if(m>0){let b=ja(u,v);u=Yt(u[0]-v[0]*b,u[1]-v[1]*b,u[2]-v[2]*b),p=Yt(...ri(v,u))}s.push({p:[d[m].x,d[m].y,d[m].z],t:v,n:u,b:p})}if(t&&s[Math.floor(o*.5)].n[1]<0)for(let v of s)v.n=[-v.n[0],-v.n[1],-v.n[2]],v.b=[-v.b[0],-v.b[1],-v.b[2]];return s}function hr(d,e){let t=d.length-1,o=Wo(e,0,1)*t,s=Math.round(o);if(Ls(s-o)<1e-8)return d[s];let i=ii(t-1,Math.floor(o)),r=o-i,n=d[i],a=d[i+1],l=Yt(n.t[0]+(a.t[0]-n.t[0])*r,n.t[1]+(a.t[1]-n.t[1])*r,n.t[2]+(a.t[2]-n.t[2])*r),h=Yt(n.n[0]+(a.n[0]-n.n[0])*r,n.n[1]+(a.n[1]-n.n[1])*r,n.n[2]+(a.n[2]-n.n[2])*r),c=ja(h,l);h=Yt(h[0]-l[0]*c,h[1]-l[1]*c,h[2]-l[2]*c);let f=Yt(...ri(l,h));return{p:[n.p[0]+(a.p[0]-n.p[0])*r,n.p[1]+(a.p[1]-n.p[1])*r,n.p[2]+(a.p[2]-n.p[2])*r],t:l,n:h,b:f}}function iu(d,e,t,o){let s=new gt,i=De(d,e,t),r=0,n=(q,te)=>q+(te-q)*(De(i,++r,Math.imul(e,3)^t)/4294967296),a=d===73091&&e===0&&t===-2,l=a?0:Math.floor(n(0,4)),h=a||n(0,1)<.5?1:-1,c=a?0:n(0,F),f=rt(c),u=Me(c),p=a?0:n(-.95,.95),m=a?0:n(-.95,.95),v=n(0,F),b=(q,te)=>a?Bt(q,te):Bt(p+q*f-te*u,m+q*u+te*f),y=62,x=70;function g([q,te,ie],he,pe,ke,xe,Pe=.36){let Re=at(.014,he),Be=at(.03,pe);s.patch(7,7,[3,xe,ke,0],(Ge,Se)=>{let Ce=(Ge-.5)*kt,Te=Re*at(.09,rt(Ce))*(1-Pe*Me(Ce)),je=F*Se,[Xe,Ne]=Bt(q+Te*rt(je),ie+Te*Me(je));return[Xe,te+Be*Me(Ce),Ne]},!0)}function k(q,te,ie,he,pe,ke,xe,Pe,Re){let Be=Yt(te[0],te[1],te[2]),Ge=Ls(Be[1])<.85?[0,1,0]:[1,0,0],Se=Yt(...ri(Be,Ge)),Ce=Yt(...ri(Be,Se));s.patch(Pe,Re,[pe,xe,ke,0],(Te,je)=>{let Xe=1+.55*vt(1-Te,2.2)-.38*Te+.16*Me(kt*Te),Ne=at(.015,ie*Xe*(1-.25*Te*Te)),tt=F*je,Ue=Me(tt)*Ne,Qe=rt(tt)*Ne,pt=he*Te,[ht,yt]=Bt(q[0]+Be[0]*pt+Se[0]*Ue+Ce[0]*Qe,q[2]+Be[2]*pt+Se[2]*Ue+Ce[2]*Qe);return[ht,q[1]+Be[1]*pt+Se[1]*Ue+Ce[1]*Qe,yt]},!0)}function w([q,te,ie],he,pe,ke){let xe=n(.65,1.55),[Pe,Re]=Bt(q+xe*rt(he),ie+xe*Me(he)),Be=Pe-q,Ge=Re-ie,Se=o(Pe,Re)-.36,Ce=n(.46,.86);s.patch(18,6,[7,ke,Ce,he],(Te,je)=>{let Xe=vt(Te,5.2),Ne=Me(kt*Te),tt=F*je+.44*Me(6.5*Te+ke),Ue=at(.012,pe*(1-.32*Ne+.1*Me(10*Te+ke)+1.9*Xe)),Qe=Ne*(.14+.08*Me(8*Te+ke)),[pt,ht]=Bt(q+Be*Xe-Ge*Qe+Ue*rt(tt),ie+Ge*Xe+Be*Qe+Ue*Me(tt));return[pt,Se+(te-Se)*vt(1-Te,1.42),ht]},!0)}function S([q,te,ie],he,pe,ke,xe,Pe,Re){let Be=rt(he),Ge=Me(he),Se=n(.24,.56);s.patch(11,7,[1,Pe,.56,Re%4],(Ce,Te)=>{let je=Te*2-1,Xe=vt(Me(kt*Ce)+.06,.68),Ne=Me(6.2*je+Ce*5.2+Pe)+.4*rt(11*je-Ce*3.8),tt=pe*(Ce-Se*vt(Ce,6.4))+xe*je*.14*Xe,Ue=xe*Xe*(je+.05*Ne),Qe=xe*Xe*(.32*je*je+.35*je*Me(4*Ce+Pe)+.075*Ne),pt=ke*Ce+Qe+pe*(.24*Me(kt*Ce)-.12*Me(F*Ce)),[ht,yt]=Bt(q+Be*tt+Ge*Ue,ie+Ge*tt-Be*Ue);return[ht,te+pt,yt]})}function U(q,te,ie,he,pe){let[ke,xe]=Bt(q,te),Pe=o(ke,xe),Re=o(ke-.48,xe)-o(ke+.48,xe),Be=o(ke,xe-.48)-o(ke,xe+.48),Ge=Re*Re+Be*Be>.55,Se=Ge?pn(Be,Re):n(0,F),Ce=he&&n(0,1)<(Ge?.85:.55),Te=Ce?ie*n(.28,.62):-.06,je=Ce?.36*ie*rt(Se):0,Xe=Ce?.36*ie*Me(Se):0;Ce&&s.patch(7,5,[-2,Se,.72,0],(Ue,Qe)=>{let pt=at(.018,ie*(.048+.11*vt(1-Ue,3.6)+.05*vt(Ue,6))),ht=Ue*Ue*(1+.35*Me(kt*Ue)),yt=F*Qe,[eo,It]=Bt(ke+je*ht+pt*rt(yt),xe+Xe*ht+pt*Me(yt));return[eo,Pe-.42+Ue*(Te+.42),It]},!0);let Ne=3+(n(0,1)<.5?1:0),tt=n(-.42,.52);for(let Ue=0;Ue<Ne;Ue++){let Qe=Ue/(Ne-1)-.5,pt=Se+Qe*(Ge?2.4:4.1)+n(-.22,.22),ht=rt(pt),yt=Me(pt),eo=n(0,F),It=ie*n(.54,1.24),Gs=It*n(.18,.38),kn=It*(pe?.68:1.02),xl=It*((pe?.92:Ge?-.18:.46)+tt+.38*Qe);s.patch(8,5,[-1,eo,.52+.14*(Ue%2),Ue%4],(bs,wl)=>{let hi=2*wl-1,Di=Me(kt*bs),Sr=Gs*((.06+vt(Di,.66))*hi+.48*Me(4*bs+eo)*bs),m1=kn*(bs-(.2+.1*tt)*vt(bs,5.5)+.05*hi*Di),Gu=xl*bs+It*(.34*Di-.12*Me(F*bs))+Gs*Di*(.48*hi*hi+hi*Qe),[Wu,Nu]=Bt(ke+je+ht*m1+yt*Sr,xe+Xe+yt*m1-ht*Sr);return[Wu,Pe+Te+Gu,Nu]})}if(pe){let Ue=n(0,F);s.patch(9,5,[-3,Ue,.68,0],(Qe,pt)=>{let ht=at(.014,ie*(.032+.125*su(Me(kt*vt(Qe,3.4)),2))*(1-.78*vt(Qe,16))),yt=ie*.34*Me(3.8*Qe)*Qe,eo=F*pt,[It,Gs]=Bt(ke+yt*rt(Se)+ht*rt(eo),xe+yt*Me(Se)+ht*Me(eo));return[It,Pe+ie*1.48*Qe-.07,Gs]},!0)}}function G(q,te,ie,he,pe,ke,xe,Pe){let Be=new cr(q.map(Se=>new Jo(...Se))).getPoints(he),Ge=Na(Be,[0,0,1],!1);s.patch(he,pe,[ke,Pe,xe,0],(Se,Ce)=>{let Te=hr(Ge,Se),je=1+.14*Me(kt*Se*2.5+Pe)+.18*vt(1-Se,4),Xe=at(.04,(te+(ie-te)*Se)*je),Ne=F*Ce,tt=Me(Ne)*Xe*(1+.09*Me(4*Ne+7*Se+Pe)),Ue=rt(Ne)*Xe*(1+.09*Me(4*Ne+7*Se+Pe)),[Qe,pt]=Bt(Te.p[0]+Te.n[0]*tt+Te.b[0]*Ue,Te.p[2]+Te.n[2]*tt+Te.b[2]*Ue);return[Qe,Te.p[1]+Te.n[1]*tt+Te.b[1]*Ue,pt]},!0)}let C=a?2.65:l===1?n(2.35,3.65):l===3?n(1.85,2.95):n(2.15,3.45),T=a?2.15:n(1.88,2.38),N=a?1.12:n(.92,1.32),Z;if(a)Z=[[10.2,5.1],[5.2,3.58],[0,1.22],[-5.6,-1.5],[-10.8,-4.8]];else{let Be=function(Ge,Se){let Ce=q*Ge;for(let Te=0;Te<24&&ke>.8;Te++){let je=c+Te*5*kt/12;f=rt(je),u=Me(je);let Xe=o(...b(Ce,pe[0][1]+Se)),Ne=o(...b(-Ce,pe[4][1]+Se)),tt=Ls(Ne-Xe)/(2*Ce);for(let Ue=1;Ue<16&&tt<ke;Ue++){let Qe=Ue>>2,pt=Ue/4-Qe,ht=pe[Qe],yt=pe[Qe+1],It=o(...b((ht[0]+(yt[0]-ht[0])*pt)*Ge,ht[1]+(yt[1]-ht[1])*pt+Se))+Me(Ue*kt/16)*(.58+.55*C);tt=at(tt,(It-Xe)*8/(Ce*Ue),(It-Ne)*8/(Ce*(16-Ue)))}tt<ke&&(ke=tt,xe=je,Pe=Ge,Re=Se)}},q=l===1?n(10.6,11.8):n(9.9,11.6),te=n(2,4.1)*-h,ie=n(-1.2,1.2),he=l===3?n(-2.1,2.1):n(-1,1),pe=[[q,-.45*te],[q*.5,.42*te+ie*.4+he*.45],[0,.92*te+ie],[-q*.5,.36*te+ie*.4-he*.45],[-q,-.55*te]],ke=1/0,xe=c,Pe=1,Re=0;Be(1,0),ke>1&&Be(.76,te),f=rt(xe),u=Me(xe),Z=pe.map(([Ge,Se])=>b(Ge*Pe,Se+Re))}let D=new cr(Z.map(([q,te])=>new Jo(q,0,te))).getPoints(y),oe=D.map(q=>o(q.x,q.z)),ae=new Array(y+1),ve=oe[0],ce=oe[y];for(let q=0;q<=y;q++){let te=q/y,ie=ve+(ce-ve)*te,he=C*vt(Me(kt*te),1.28),pe=oe[q]+.58*Me(kt*te);ae[q]=at(ie+he,pe+he*.55)}let se=new Float32Array(y);for(let q=0;q<y;q++)se[q]=1.08*D[q].distanceTo(D[q+1]);for(let q=1;q<y;q++)ae[q]=at(ae[q],ae[q-1]-se[q-1]);for(let q=y-1;q>0;q--)ae[q]=at(ae[q],ae[q+1]-se[q]);for(let q=1;q<y;q++)ae[q]=ii(ae[q],ae[q-1]+se[q-1]);for(let q=y-1;q>0;q--)ae[q]=ii(ae[q],ae[q+1]+se[q]);for(let q=0;q<3;q++){let te=ae[0];for(let ie=1;ie<y;ie++){let he=ae[ie];ae[ie]=(te+2*he+ae[ie+1])*.25,te=he}}function I(q,te){let{x:ie,z:he}=D[q],pe=o(ie+.2,he)-o(ie-.2,he),ke=o(ie,he+.2)-o(ie,he-.2),xe=Wo((ni(pe,ke)-.28)*1.5,0,.24),Pe=.96*D[q].distanceTo(D[te]);ae[q]=Wo(oe[q]-.08+xe,ae[te]-Pe,ae[te]+Pe)}I(0,1),I(y,y-1);let P=[];for(let q=0;q<=y;q++){let te=D[at(0,q-1)],ie=D[ii(y,q+1)],he=at(1e-4,ni(ie.x-te.x,ie.z-te.z));P.push([(ie.z-te.z)/he,(te.x-ie.x)/he])}let z=a?-1:-h;function M(q,te){let ie=Wo(q,0,1)*y,he=ii(y-1,Math.floor(ie)),pe=ie-he,ke=D[he].x+(D[he+1].x-D[he].x)*pe,xe=D[he].z+(D[he+1].z-D[he].z)*pe,Pe=ae[he]+(ae[he+1]-ae[he])*pe,Re=P[he][0]+(P[he+1][0]-P[he][0])*pe,Be=P[he][1]+(P[he+1][1]-P[he][1])*pe,Ge=at(1e-4,ni(Re,Be)),Se=Re/Ge,Ce=Be/Ge,Te=F*te,je=Me(Te),Xe=rt(Te),Ne=ii(1,10*q*(1-q)),tt=Me(kt*q),Ue=T*(.76+.28*tt+.055*Me(9*q+v))*(.86+.14*Ne),Qe=.036*Me(6*Te+12*q+v)+.018*rt(9*Te-14*q),ht=.032*(je*z>.25?1:.4)*rt(28*q+v)*at(0,Ls(je)-.55),yt=Ue*je*(1+Qe),eo=-.06*(1-Ne)*(1-Xe*.5),It=Wo(Xe*3.5,0,1),Gs=vt(at(0,(Ls(je)-.6)/.34),1.7)*(1-vt(at(0,(Ls(je)-.95)/.12),2))*It,kn=je*z>0?1.38:.82,xl=.28+.72*Ne,bs=Gs*(.18*kn+ht)*xl-.06*(1-Xe)*Ne*It,wl=N*(.42+.58*tt+.1*rt(11*q+v))*(1+.08*Me(3*Te+10*q+v)),hi=(Xe>=0?bs-.1*(1-Xe)*(1-It):wl*Xe-.1*(1-Ls(Xe)))+eo,[Di,Sr]=Bt(ke+yt*Se,xe+yt*Ce);return[Di,Pe+hi,Sr]}s.patch(y,26,[0,v+.7,.56,0],M,!0);let B=ae[Math.floor(y*.5)];function L(q,te){let ie=0,he=1/0;for(let pe=0;pe<=y;pe++){let ke=D[pe].x-q,xe=D[pe].z-te,Pe=ke*ke+xe*xe;Pe<he&&(he=Pe,ie=pe/y)}return ie}function j(q){let te=Wo(q,0,1)*y,ie=ii(y-1,Math.floor(te)),he=te-ie;return ae[ie]+(ae[ie+1]-ae[ie])*he}let A=a?18:l===1?n(16,21.6):l===3?n(11.6,16.4):n(12.8,19.6),W,R,O,_;if(a){let q=o(-7.2,-9.8),te=B;W=[[-7.2,q-1.5,-9.8],[-5.9,te+6.8,-6.3],[-3.5,te+14.4,-2.5],[-.3,te+18,1],[2.8,te+15.1,3.2],[4.9,te+12,4.4],[5.5,te+11.2,5.1]],R=1.92,O=1.18,_=Yt(.75,0,-.66)}else{let[q,te]=b(-6.8,-8.8*h),ie=o(q,te),he=B,pe=n(3.6,5.8),ke=l===0?n(.58,.72):l===1?n(.68,.84):n(.54,.68),[xe,Pe]=b(-5.2,-5.6*h),[Re,Be]=b(-2.6,-2.2*h),[Ge,Se]=b(.5,.8*h),[Ce,Te]=b(pe*.68,2.4*h),[je,Xe]=b(pe*.96,3.4*h),[Ne,tt]=b(pe*1.08,(l===1?4.4:3.9)*h),Ue=l===1?1.06:1;W=[[q,ie-1.5,te],[xe,he+A*(l===1?.44:.38),Pe],[Re,he+A*.82,Be],[Ge,he+A*Ue,Se],[Ce,he+A*(l===3?.8:.84),Te],[je,he+A*ke,Xe],[Ne,he+A*at(.52,ke-.08),tt]],R=l===3?n(2.15,2.55):l===1?n(1.48,1.88):n(1.75,2.18),O=l===3?n(.95,1.2):n(1.02,1.32),_=Yt(f+h*u,0,u-h*f)}let X=new cr(W.map(q=>new Jo(...q))).getPoints(x),Y=Math.floor(x*.08);for(let q=Y;q<=x;q++){let te=q/x,ie=Math.round(L(X[q].x,X[q].z)*y),he=Wo((te-.08)/.135,0,1),pe=te>.84?5.2:5.8+1.03*R,ke=at(ae[ie],oe[ie])+pe;X[q].y+=at(0,ke-X[q].y)*he*he*(3-2*he)}for(let q=0;q<2;q++){let te=X.map(ie=>ie.y);for(let ie=Y;ie<x;ie++)X[ie].y=(te[ie-1]+2*te[ie]+te[ie+1])*.25}let J=Na(X,_,!0),ee=a?16:13+Math.floor(n(0,6)),V=a?-.45:n(.28,.56)*h,E=v+1.4;function $(q,te){let ie=hr(J,q),he=F*te,pe=Me(he),ke=rt(he),xe=vt(Me(kt*Wo(q,.008,.992)),.52),Pe=.82*vt(1-q,4.6),Re=.14*vt(q,6),Be=at(.11,xe*(1+.14*Me(7.5*q+E))+Pe+Re),Ge=.048*Me(5*he+7.2*q+E)+.024*rt(9*he-5.4*q),Se=1.55+.72*Me(kt*q)*(l===3?1.24:1),Ce=l===3?.12*rt(2*he+E)*Me(kt*q):0,Te=at(0,ke*(V>=0?1:-1))*(.42+.34*Me(kt*q)),je=pe<0?.095*Ls(pe)*(.5+.5*rt(ee*F*q)):0,Xe=pe<-.5?.24*vt((-pe-.5)/.5,1.5)*xe:0,Ne=O*Be*(pe*(1+Ge+Ce)-Xe-je),tt=R*Be*Se*ke*(1+Ge*.85);Ne-=Te*O*Be*.78,tt+=(V>=0?-1:1)*Te*R*.22*Be;let Ue=.38*Me(kt*q*1.15)*(l===2?-h:h),Qe=rt(Ue),pt=Me(Ue),ht=Ne*Qe-tt*pt,yt=Ne*pt+tt*Qe,[eo,It]=Bt(ie.p[0]+ie.n[0]*ht+ie.b[0]*yt,ie.p[2]+ie.n[2]*ht+ie.b[2]*yt);return[eo,ie.p[1]+ie.n[1]*ht+ie.b[1]*yt,It]}s.patch(x,40,[0,E,.74,0],$,!0);let re,fe=0,de=0,be=E+2.1;function ge(q,te){let ie=hr(re,q),he=F*te,pe=Me(he),ke=rt(he),xe=at(.08,vt(Me(kt*Wo(q,.01,.99)),.56)+.55*vt(1-q,4.5)),Pe=.045*Me(5*he+6.5*q+be)+.022*rt(8*he-4*q),Re=de*xe*pe*(1+Pe),Be=fe*xe*(1.35+.45*Me(kt*q))*ke*(1+Pe*.8),[Ge,Se]=Bt(ie.p[0]+ie.n[0]*Re+ie.b[0]*Be,ie.p[2]+ie.n[2]*Re+ie.b[2]*Be);return[Ge,ie.p[1]+ie.n[1]*Re+ie.b[1]*Be,Se]}if(l===2){let[q,te]=b(-4.5,9.2*h),[ie,he]=b(-3.2,6.2*h),[pe,ke]=b(-1.2,3*h),[xe,Pe]=b(1.4,.8*h),Re=o(q,te),Be=B+A*n(.56,.72),Ge=new cr([new Jo(q,Re-1.3,te),new Jo(ie,Re+(Be-Re)*.55,he),new Jo(pe,Be,ke),new Jo(xe,at(j(.5)+5.6,Be-2.2),Pe)]).getPoints(30);re=Na(Ge,Yt(.5*f+.5*h*u,0,.5*u-.5*h*f),!0),fe=1.02,de=.64,s.patch(30,18,[0,be,.68,1],ge,!0)}else{let q=X[Math.floor(x*.14)],te=o(q.x,q.z),ie=a?pn(-.78,-.62):pn(W[0][2]-D[y/2].z,W[0][0]-D[y/2].x),he=rt(ie),pe=Me(ie),ke=-pe*h,xe=he*h,[Pe,Re]=Bt(q.x+he*1.6+ke*1.2,q.z+pe*1.6+xe*1.2),[Be,Ge]=Bt(q.x+he*2.5+ke*2.8,q.z+pe*2.5+xe*2.8),[Se,Ce]=Bt(q.x+he*1.3+ke*3.9,q.z+pe*1.3+xe*3.9),Te=new cr([new Jo(q.x,te-.9,q.z),new Jo(Pe,te+A*.24,Re),new Jo(Be,te+A*.34,Ge),new Jo(Se,te+A*.22,Ce)]).getPoints(30);re=Na(Te,[he,0,pe],!0),fe=1.18,de=.62,s.patch(30,18,[0,be,.62,1],ge,!0)}let we=X[Math.floor(x*.12)],Ve=o(we.x,we.z),Ee=[we.x,at(Ve+2.2,we.y*.65+Ve*.35),we.z],bt=pn(we.z-D[y/2].z,we.x-D[y/2].x),Et=[-1.05,-.35,.38,1.08];for(let q=0;q<Et.length;q++){let te=bt+Et[q]+n(-.14,.14),ie=n(2.7,3.9),he=n(-.42,.42),pe=[];for(let ke=0;ke<=4;ke++){let xe=ke/4,[Pe,Re]=Bt(Ee[0]+ie*xe*rt(te+he*Me(kt*xe)),Ee[2]+ie*xe*Me(te+he*Me(kt*xe))),Be=o(Pe,Re),Ge=xe===0?Ee[1]:Be+(Ee[1]-Be)*vt(1-xe,2.4)-.55*vt(xe,4);pe.push([Pe,Ge,Re])}G(pe,q===1||q===2?.64:.46,.14,15,9,q===3?2:0,.65,v+q*1.1)}let jt=l===1||l===3||a?2:1,Kt=z>0?.175:.825;for(let q=0;q<jt;q++){let te=q===0?.34:.5,ie=q===0?.84:.68,he=$(te,.78),pe=M(ie,Kt),ke=D[Math.round(ie*y)],xe=pe[0]-ke.x,Pe=pe[2]-ke.z,Re=at(1e-4,ni(xe,Pe)),Be=xe/Re,Ge=Pe/Re,[Se,Ce]=q===0?Bt(pe[0]+Be*1.45,pe[2]+Ge*1.45):Bt(pe[0]+Be*.18,pe[2]+Ge*.18),Te=q===0?o(Se,Ce)-.65:pe[1]-.28,je=(he[0]+Se)*.5+Be*1.15,Xe=(he[2]+Ce)*.5+Ge*1.15,Ne=(he[1]+Te)*.5+.6;G([he,[je,Ne,Xe],[Se,Te,Ce]],.28-q*.06,.34-q*.05,20,9,2,.72,v+3.4+q)}let ms=[],vs=a?[5,5,4]:l===1?[6,5,4]:l===2?[5,5,2]:[4,5,4],Es=[[.34,.48],[.54,.7],[.75,.89]],wn=[[.82,.66],[.6,.43],[.37,.22]];for(let q=0;q<vs.length;q++){let te=vs[q],[ie,he]=Es[q],[pe,ke]=wn[q];for(let xe=0;xe<te;xe++){let Pe=te>1?xe/(te-1):.5,Re=ie+(he-ie)*Pe,Be=pe+(ke-pe)*Pe,Ge=.75+(xe%2===0?-.024:.024),Se=$(Re,Ge),Ce=hr(J,Re);Se[0]+=Ce.n[0]*.1,Se[1]+=Ce.n[1]*.1,Se[2]+=Ce.n[2]*.1;let Te=Kt+(q-1)*.012+(xe%2===0?.01:-.01),je=M(Be,Te);je[1]-=.12,ms.push({top:Se,bot:je,out:Ce.b})}}if(l===2){let q=z>0?.825:.175;for(let te=0;te<3;te++){let ie=te/2,he=ge(.62+.16*ie,.75),pe=M(.46-.1*ie,q);pe[1]-=.12,ms.push({top:he,bot:pe,out:hr(re,.62+.16*ie).b})}}for(let q=0;q<ms.length;q++){let te=ms[q],ie=te.bot[0]-te.top[0],he=te.bot[1]-te.top[1],pe=te.bot[2]-te.top[2],ke=at(.5,ni(ie,he,pe)),xe=[ie/ke,he/ke,pe/ke],Pe=Wo((ke-5.2)/12.2,0,1),Re=.036+.072*vt(Pe,1.32)+(q%3===0?.012:0),Be=.09+.2*Pe,Ge=pn(te.out[2],te.out[0]),Se=(Pe*5.2+q*.27+(a?.15:n(0,.4)))%F,Ce=.48+.44*Pe,Te=Ls(xe[1])<.85?[0,1,0]:[1,0,0],je=Yt(...ri(xe,Te)),Xe=Yt(...ri(xe,je));if(s.patch(18,7,[7,Se,Ce,Ge],(Ne,tt)=>{let Ue=Be*Me(kt*Ne),Qe=1-.19*Me(kt*Ne)+.48*vt(1-Ne,10)+.36*vt(Ne,9),pt=.06*Me(14*Ne+Se),ht=at(.018,Re*(Qe+pt)),yt=F*tt,eo=Me(yt)*ht,It=rt(yt)*ht,[Gs,kn]=Bt(te.top[0]+ie*Ne+te.out[0]*Ue+je[0]*eo+Xe[0]*It,te.top[2]+pe*Ne+te.out[2]*Ue+je[2]*eo+Xe[2]*It);return[Gs,te.top[1]+he*Ne+te.out[1]*Ue+je[1]*eo+Xe[1]*It,kn]},!0),k(te.top,xe,Re*2.15,.38+.32*Pe,0,.84,Se,6,7),k([te.bot[0],te.bot[1]+.06,te.bot[2]],[-xe[0],-xe[1],-xe[2]],Re*1.85,.24+.1*Pe,2,.66,Se,5,5),q<8&&q%2===0){let Ne=[te.top[0]+te.out[0]*(Re*2.4+.06)+xe[0]*.42,te.top[1]+te.out[1]*(Re*2.4+.06)+xe[1]*.42,te.top[2]+te.out[2]*(Re*2.4+.06)+xe[2]*.42];g(Ne,Re*1.05,Re*1.9,.9,Se+.6)}}for(let q=0;q<6;q++){let te=.62+q*.064,ie=V>=0?.04+.02*(q%2):.46-.02*(q%2),he=$(te,ie),pe=q===5?.19:.095+.055*(q%3);g([he[0],he[1]-pe*1.15,he[2]],pe,pe*(1.55+.35*(q%2)),.88,v+q*.8)}let _e=l===0||l===2?2:1;for(let q=0;q<_e;q++){let ie=$(a?q===0?.66:.54:q===0?.92:.78,V>=0?.03:.47),he=pn(ie[2]-D[28].z,ie[0]-D[28].x),pe=Math.round(L(ie[0],ie[2])*y);ni(ie[0]-D[pe].x,ie[2]-D[pe].z)>T+.9&&w(ie,he,.085+.025*q,v+4.1+q*.7)}let Ft=l===2?4:3;for(let q=0;q<Ft;q++){let te=bt+(q-(Ft-1)*.5)*.92+n(-.18,.18),ie=n(2.4,3.8),[he,pe]=Bt(we.x+rt(te)*ie,we.z+Me(te)*ie);S([he,o(he,pe)-.12,pe],te,n(2.3,3.6),n(.75,1.55),n(.68,1.08),v+q*1.3,q)}let Ct=[];if(a)Ct.push([11.4,9.2,!1,!0],[7.6,-.4,!0,!1],[-.8,7.6,!0,!0],[-11.8,-.2,!1,!0],[-9.2,-9.8,!0,!1],[-13.4,-7.2,!1,!1]);else{let q=D[0],te=D[y],ie=P[0],he=P[y];Ct.push([q.x+ie[0]*4.4,q.z+ie[1]*4.4,!1,!0],[q.x-ie[0]*4.6,q.z-ie[1]*4.6,!0,!1],[te.x+he[0]*4.1,te.z+he[1]*4.1,!0,!0],[te.x-he[0]*4.2,te.z-he[1]*4.2,!1,!0],[D[22].x+P[22][0]*5.2,D[22].z+P[22][1]*5.2,!0,!1],[D[40].x-P[40][0]*5.6,D[40].z-P[40][1]*5.6,!1,!1])}for(let q=0;q<Ct.length;q++){let[te,ie,he,pe]=Ct[q];U(te,ie,n(1.05,1.85),he,pe)}return s.geometry()}var{sin:it,cos:yo,max:Kp,PI:Rs}=Math;function Zp(d,e,t){let o=(e/33+(d&255))%256*(F/256),s=(t/33+(d>>>8&255))%256*(F/256);return it(13*o+7*s)+.72*it(16*s-8*o)+.29*it(27*o-19*s)}var fr=class extends gt{crest=[0,0,0,0];patch(e,t,o,s,i=!1){if(o[0]<0||o[0]===7)return super.patch(e,t,o,s,i);let r=this.crest;super.patch(e,t,o,(n,a)=>{let l=s(n,a),h=(l[0]>0?1:0)+(l[2]>0?2:0);return l[1]>r[h]&&(r[h]=l[1]),l},i)}crown(e,t,o,s,i,r){let n=0;for(let x=0;x<4;x++){let g=x&1?8:-8,k=x&2?8:-8;for(let w=-5;w<=5;w+=5)for(let S=-5;S<=5;S+=5)this.crest[x]=Kp(this.crest[x],s(g+w,k+S)+2);this.crest[x]<this.crest[n]&&(n=x)}let a=n&1?8:-8,l=n&2?8:-8,h=this.crest[n]+i(3.4,5.8),c=Zp(e,t*le+a,o*le+l),f=.89*c+i(-1.12,1.12),u=yo(f),p=it(f),m=i(0,1)<.5?-1:1,v=i(.81,1.14),b=(x,g,k)=>[a+m*u*x-p*k,h+g*v,l+m*p*x+u*k],y=c<-.7?this.eye(b,i):c<0?this.flutes(b,i):c<.7?this.plume(b,i):this.shelves(b,i);r(y,f,i(.115,.235))}eye(e,t){let o=t(0,F),s=t(6.6,9.3),i=t(1.13,1.44),r=t(-1.4,1.4),n=(a,l,h)=>{let c=F*i*a,f=F*l+a*4.1,u=1-.64*a**3,p=.12*it(4*f+c+o)+.056*yo(7*f-2*c),m=(h?.17:1.17+p)*(1-.38*a)*it(Rs*a)**.36,v=m*yo(f)+(h?1.41*it(Rs*a):0);return e((4.76*u+v)*it(c),s+.95-(s*u+v)*yo(c),1.35*m*it(f)+1.34*it(c*1.62+o)+r*yo(c)+(h?.43:0))};return super.patch(58,16,[0,o,.63,0],(a,l)=>n(a,l,!1),!0),super.patch(50,7,[2,o,.66,1],(a,l)=>n(a,l,!0),!0),this.bead(n(1,0,!1),.52,.81,[3,o,.84,0],.3),n(.031,.01,!1)}flutes(e,t){let o=Math.floor(t(4,7)),s=t(16.8,22.5),i=t(0,F),r=t(-.72,.72),n=t(-1.5,1.5);for(let l=0;l<o;l++){let h=2*l/(o-1)-1,c=i+2.4*l,f=s*(.46+.54/(1+3*(h-r)**2))*t(.88,1.14),u=t(3.7,4.7)/o,p=t(-.73,.73);super.patch(22,14,[l%3===1?5:0,c,.56,0],(m,v)=>{let b=m<=.86?m/.86:1-.22*((m-.86)/.14)**2,y=F*v+2.6*b,x=b**7,g=(1-b)**5,k=u*(.78+.47*g+.87*x+.11*it(5*y+4*b+c))*Math.min(1,15*m)*(1-m**22),w=h*(1.23*(1-g)+3.42*b)+p*it(Rs*b)+.36*it(6*b+i),S=n*it(Rs*b)+1.42*b*yo(c)+.34*it(10*b+i);return e(w+k*yo(y),f*b+x*k*(.33*yo(y)+.12*it(4*y+c)),S+k*it(y))},!0)}let a=e(.36*it(i),.22,.34*it(i));return this.bead(a,.48,.7,[3,i,.73,0],.32),a}plume(e,t){let o=t(0,F),s=Math.floor(t(5,8)),i=t(-1.1,1.1),r=t(12.7,18.4);for(let a=0;a<s;a++){let l=2*a/(s-1)-1,h=o+a*2.4,c=r*(1-.53*l*l)*t(.81,1.15),f=t(1.72,3.3),u=it(h)*2.15;super.patch(19,13,[0,h,.76,0],(p,m)=>{let v=F*m,b=it(v),y=p**5,x=(1.18+p)*it(Rs*p)**.56,g=.13*it(8*b+6*p+h)+.059*it(15*b-4*p),k=x*(.36*b*b+.24*yo(v)+g+.35*b*yo(h+p*3.7)),w=5.16*l*(p+.25*it(Rs*p))+x*b+i*p*(1-p);return e(w,c*(p-.14*y)+x*(.22*b+g),u*p+k+f*y)},!0)}let n=e(0,.86,0);return this.bead(n,.71,1.23,[3,o,.85,0],.26),n}shelves(e,t){let o=Math.floor(t(2,5)),s=t(0,F),i=t(3.4,4.6),r=t(-.26,.26);for(let n=0;n<o;n++){let a=n/(o-1),l=s+n*2.4,h=5.92-1.74*a,c=1.36+i*n,f=a*2.23,u=(m,v)=>{let b=F*v+.73*m,y=it(Rs*m)**.66,x=h*y*(1+.068*it(4*b+l)+.036*yo(7*b-3*m)),g=x*yo(b),k=x*it(b),w=r*k+.041*g*g+.28*y*it(3*b+l);return e(g+f,c+w+.61*yo(Rs*m),.76*k+.67*a)};if(super.patch(11,29,[0,l,.47,0],u,!0),n!==o-1)continue;let p=t(6.4,10.1);super.patch(17,13,[2,l,.67,2],(m,v)=>{let b=F*v,y=3.66*(1-m)**.81,x=yo(b),g=y*x+2.35*m*m;return e(f+g,c+.041*g*g+p*m,.67+y*(.13*it(b)+.29*x*x+.061*it(7*x+5*m))+1.17*it(Rs*m))},!0)}return e(0,.96,0)}};var{sin:ne,cos:ye,PI:$e,pow:Vt,max:mn,min:_a,abs:Cs,hypot:Qp}=Math;function nu(d,e,t,o){let{seed:s}=d,i=De(s,e,t);if(d.kind(e,t)==="harps")return iu(s,e,t,o);let n=mn(Cs(e),Cs(t))>=3&&!(t===-3&&Cs(e)<=1)&&!(t===-4&&e===0)&&De(s^7925,e,t)%13!==0?new fr:new gt,a=0,l=(I,P)=>I+(P-I)*(De(i,++a,e)/4294967296),h=l(0,F),c=ye(h),f=ne(h),u=l(-1.3,1.3),p=l(-1.4,1.4),m=(I,P)=>[u+I*c-P*f,p+I*f+P*c],v=l(0,F),b=ne(e*.73+t*.41+(s&255))+ye(t*.51-e*.26+(s>>>8&255));function y([I,P,z],M,B){n.patch(11,7,[3,l(0,11),.82,0],(L,j)=>{let A=B*(.14+.73*Vt(1-L,7)+.9*Vt(ne(L*L*$e),3))*(1-Vt(L,19));return[I+A*ye(F*j),P-M*L,z+A*ne(F*j)]},!0)}function x([I,P,z],M,B){let L=l(0,F),j=l(.56,1.48),A=j*ye(M),W=j*ne(M),R=o(I+A,z+W)-.39;n.patch(26,8,[7,L,l(.38,.92),M],(O,_)=>{let K=Vt(O,6),X=ne($e*O),Y=F*_+.48*ne(7*O+L),J=B*(1-.35*X+.12*ne(12*O+L)+2.3*K),ee=X*(.15+.07*ne(9*O+L));return[I+A*K-W*ee+J*ye(Y),R+(P-R)*Vt(1-O,1.41),z+W*K+A*ee+J*ne(Y)]},!0)}function g(I,P,z,M,B,L){let j=ye(z),A=ne(z),W=l(0,F),R=o(I+j*M,P+A*M),O=o(I-j*M,P-A*M),_=M*l(.17,.255),K=l(-.39,.39),X=l(-1.35,1.35);function Y(ee,V){let E=$e*ee,$=F*V+X*ne(E),re=ne(E),fe=ye(5*$+7*ee+W)+.43*ne(9*$-6*ee),de=_*(1+.22*ne(9*ee+W)+.104*fe)*(.44+.56*Vt(re,.44)),be=de*ne($),ge=(M+de*ye($))*ye(E)+K*M*re+.34*be*ne(6*ee),we=be*(1.83+.47*re)+.85*ne(F*ee+W)*re,Ve=R+(O-R)*ee-1.06+(B+1.06+de*ye($))*re-.145*be*be;return[I+j*ge-A*we,Ve,P+A*ge+j*we]}n.patch(L?64:47,L?34:26,[0,W,l(.52,.91),0],Y,!0);let J=l(.31,.57);for(let ee=0;ee<(L?5:3);ee++){let V=J+.028*ee,E=Y(V,.49-X*ne($e*V)/F+.03*ne(ee*4));E[1]+=.31,L&&ee===0&&J<.4?x(E,z,.11):y(E,l(.71,1.91),l(.077,.19))}}function k([I,P,z],M,B,L,j,A,W=!1){let R=l(0,F),O=l(.21,.64),_=l(-.42,.42),K=ye(M),X=ne(M);n.patch(A?12:23,A?7:14,[A?1:0,R,.52,W?-1:0],(Y,J)=>{let ee=Vt(ne($e*Y)+(A?.04:0),.67),V=A?J*2-1:ne(F*J),E=ne(7*V+Y*6+R)+.48*ye(13*V-Y*4),$=B*(Y-O*Vt(Y,7))+j*V*.19*ee,re=j*ee*(V+.051*E)+_*B*Y*Y,fe=j*ee*(.31*V*V+.39*V*ne(4*Y+R)+.085*E+(A?0:.25*ye(F*J))),de=L*Y+fe+B*(.24*ne($e*Y)-.13*ne(F*Y));return[I+K*$-X*re,P+de,z+X*$+K*re]},!A)}function w(I,P,z,M){let B=ye(z),L=ne(z),j=l(0,F),A=l(5.3,8.2)*(b<0?-1:1),W=o(I,P),R=l(-1.8,2.8),O=(_,K,X)=>[I+B*_-L*X,K,P+L*_+B*X];for(let _=0;_<3;_++){let V=function(_e){let Ft=(1-_e)**3,Ct=_e**4,q=K+A*_e,te=1.56+.68*ne(_e*8.1)+2.6*Ct,ie=te*ye(q)+R*_e*_e+.84*ne(6.2*_e),he=te*ne(q)+1.12*ne(5.1*_e),pe=O(ie,Y+(J-Y)*_e,he);return pe[0]+=(X[0]-pe[0])*Ft,pe[2]+=(X[2]-pe[2])*Ft,pe},Es=function(_e,Ft){let Ct=F*Ft,q=ne(Ct),te=ne($e*_e),ie=ms*(.56+.7*te+.12*ne(10*_e+K))*(1-(1-_e)**15)*(1-_e**7),he=.095*ye(5*Ct+8*_e+K)+.043*ne(9*Ct-5*_e),pe=ie*(q+.75*he)+Et*_e+1.91*te*ne(6*_e+K),ke=ie*(.36*ye(Ct)+he+.21*q*q+vs*q*te),xe=bt*_e+.41*ie*q*te;return[ge[0]+Ve*xe-Ee*pe,ge[1]+(jt-ge[1])*_e+Kt*te+ke,ge[2]+Ee*xe+Ve*pe]},K=j+F*_/3,X=O(3.65*ye(K),0,6.7*ne(K)),Y=o(X[0],X[2])-1.45,J=mn(Y+5.5,W+M*(_===0?1:_===1?.81:.64)),ee=_===0?1.48:_===1?1.07:.82,E=X,$=0;n.patch(_?34:42,_?14:20,[_===2?2:0,j+_,.72,_],(_e,Ft)=>{Ft===0&&(E=V(_e),$=ee*(1+1.24*(1-_e)**6+.18*ye(12*_e+K))*(1-_e**5)*Math.min(1,24*_e));let Ct=F*Ft+A*_e*.46,q=$*(1+.13*ne(4*Ct+7*_e+K)+.065*ye(7*Ct-5*_e));return[E[0]+q*ye(Ct),E[1],E[2]+q*ne(Ct)]},!0);let re=V(.96),fe=z+K+A,de=_===0?5:3,be=M*l(.33,.51);for(let _e=0;_e<de;_e++){let Ft=_e/(de-1)-.5;k(re,fe+Ft*2.35,be*l(.73,1.17),be*(Ft+.22-_*.19),be*.29,!0)}if(_===2){x(re,fe,.148);continue}let ge=V(_?.79:.53),we=_?z+l(1.9,3.87):z,Ve=ye(we),Ee=ne(we),bt=l(7.3,12.1),Et=l(-3.4,3.4),jt=ge[1]+l(-2.65,3.82),Kt=l(2.2,4.8),ms=l(1.8,3.35),vs=l(-.59,.59);n.patch(29,18,[0,K,.71,0],Es,!0);let wn=Es(.73,.31);k(wn,we+.97,4.23,-2.27,1.14,!1);for(let _e=0;_e<4;_e++){let Ft=Es(.46+.08*_e,.41+.027*ne(_e*3.7));Ft[1]+=.26;let Ct=l(1.12,3.57),q=Ft[1]-o(Ft[0],Ft[2])-3.4;q>.5&&y(Ft,Math.min(Ct,q),l(.12,.29))}}}function S(I,P,z,M,B=!1){let L=ye(z),j=ne(z),A=l(0,F),W=M>2.5&&!B,R=B?l(-.25,.23):l(.22,1.22),O=B?Math.floor(l(4,8)):W?Math.floor(l(8,12)):7,_=B?l(1.31,2.83):F,K=B?-.11*M:M*l(1.21,1.68),X=o(I,P),Y=B?0:M*l(.24,.53),J=(ee,V,E)=>[I+L*ee-j*E,X+V,P+j*ee+L*E];if(!B){let ee=M*.142,V=J(.204*M,(K+.73)*.29-.73,Y*.0841);n.patch(W?31:17,W?21:12,[2,A,.7,0],(E,$)=>{let re=F*$+2.9*E,fe=ee*(.67+2.18*Vt(1-E,5)+.68*Vt(E,5))*(1+.13*ne(6*re+E*6));return J(.21*M*ne(F*E)+fe*ye(re),(K+.73)*E-.73,Y*E*E+fe*ne(re))},!0);for(let E=0;E<(W?6:3);E++){let $=A+E*2.4,re=M*l(.86,1.46),fe=l(-.48,.48),de=I-V[0],be=P-V[2],ge=0,we=0,Ve=0;n.patch(14,8,[E%3===1?3:2,A+E,.64,E%4],(Ee,bt)=>{if(bt===0){let jt=re*Ee;ge=V[0]+Ee*de+jt*ye($+fe*ne($e*Ee)),Ve=V[2]+Ee*be+jt*ne($+fe*ne($e*Ee));let Kt=o(ge,Ve);we=Kt+(V[1]-Kt)*Vt(1-Ee,4)-.19*Vt(Ee,6)}let Et=ee*(1-Ee**2)*(.71+.17*ne(9*Ee+A))*(E%3===1?.48:1);return[ge-Et*ne($)*ye(F*bt),we+Et*ne(F*bt),Ve+Et*ye($)*ye(F*bt)]},!0)}for(let E=0;E<(W?3:1);E++){let $=z+A+E*2.08,re=M*l(.45,.77),fe=ye($)*re,de=ne($)*re,be=[I+fe,X+K*l(.27,.53),P+de];n.strand([V,[I+fe*.65,V[1]+M*.056,P+de*.65],be],[ee*.64,ee*.38,ee*.21],[2,A+E,.65,E],12,7);for(let ge=-1;ge<=(W?1:0);ge++)k(be,$+.91*ge,M*l(.37,.6),M*l(.11,.45),M*.17,!0);k([I+.27*fe,X-.07,P+.27*de],$+1.03,M,M*.33,M*.32,!1)}n.bead(J(0,K,Y),M*.195,M*.18,[3,A,.94,0])}for(let ee=0;ee<O;ee++){let V=B?$e*.5+_*(ee/(O-1)-.5):_*ee/O+A,E=A+ee*2.4,$=M*l(.79,1.17),re=$*(B?.31:.49),fe=l(-.4,.4);n.patch(W?19:11,W?13:8,[1,E,W?.76:.43,ee%4],(de,be)=>{let ge=be*2-1,we=Vt(ne(.07+3.01*de),.62),Ve=V+fe*de+.19*ne($e*de),Ee=ne(6.6*ge+4*de+E)+.37*ne(13*ge-4*de),bt=re*ge*we*(.44+.98*de),Et=$*de*(1+.046*Ee)+.017*M,jt=Et*ye(Ve)-bt*ne(Ve),Kt=Et*ne(Ve)+bt*ye(Ve),vs=re*we*(.35*ge*ge+.43*ge*ye(5*de+E)+.105*Ee)+$*(.22*de+.19*ne($e*de)-.125*ne(F*de)+.13*de*ye(E));return J(jt,K+Kt*ye(R)+vs*ne(R),Y+vs*ye(R)-Kt*ne(R))})}if(W)for(let ee=-2;ee<=2;ee++)y(J(ee*M*.071,K,Y+.083*M),l(.84,1.73),l(.09,.16))}function U([I,P,z],M,B){let L=ye(M),j=ne(M),A=l(-1.76,1.76),W=l(0,F),R=B?l(1.32,2.14):0,O=l(.95,2.47),_=Math.floor(l(5,9));for(let K=0;K<_;K++){let X=2*K/(_-1)-1,Y=K===Math.floor(_/2)||B&&K===1,J=X<0?-1:1,ee=Y?l(.47,.85):l(.045,.138),V=1.48*X+J*R*.4,E=o(I+L*O-j*V,z+j*O+L*V)-.52;n.patch(Y?35:25,Y?14:7,[7,W+K*.44,.71,M],($,re)=>{let fe=ne($e*$),de=Vt($,6),be=F*re,ge=ye(be),we=(A+J*R)*fe+V*$+X*.36*ne(F*$),Ve=O*(.38*$+.62*de)+.58*fe*ne(5*$+X),Ee=.94*ne(5*$+W)+.73*X*$,bt=ee*(.26+.74*Vt($,.34)+.95*de),Et=ne(be)*(Y?.23:1)+.14*ne(ge*8+$*5+W),jt=Ve+bt*(Et*ye(Ee)-ge*ne(Ee)),Kt=we+bt*(ge*ye(Ee)+Et*ne(Ee));return[I+L*jt-j*Kt,E+(P-E)*Vt(1-$,1.53),z+j*jt+L*Kt]},!0)}}function G(I,P,z){let M=1.71*e+2.42*t+b*.31+(s&127),B=Math.floor(3.52*(.5+Math.atan2(ne(M),ye(M))/F)),L=l(4.6,5.93),j=o(I,P)+l(6.43,8.3),A=l(0,F),W=b>0?1:-1,R=ye(z),O=ne(z),_=l(.12,.37),K=(E,$,re)=>[I+L*(E*R-re*O),j+L*$,P+L*(E*O+re*R)];function X(E,$){let re=F*$+1.46*E,fe=.085*ne(5*re+6*E+A)+.037*ye(9*re-E*5),de=Vt(ne($e*E),.61);if(B===0){let we=de*(.38+.63*E)*(1+fe),Ve=we*ye(re),Ee=.36*E*E/(1+37*Ve*Ve);return K(Ve+_*(1-E)**3,1.16*E-.66-Ee+.58*Ve*Ve,.72*we*ne(re)+.26*Ve)}if(B===1){let we=2*E-1,Ve=de*(.67+.2*ye(4.1*we+A)+fe),Ee=.72*we*we+_*we*W-.17*ye(we*6.4);return K(we*1.26,Ee+.26*Ve*ye(re),Ve*ne(re)+.53*we*we)}if(B===2){let we=W*E*5.56,Ve=de*(.32+.13*ne(7*E)+fe),Ee=.67+.33*E+Ve*ye(re);return K(Ee*ye(we),.79*E-.42+.25*ye(2*we)+Ve*ne(re),Ee*ne(we))}let be=1.26*de*(1+fe),ge=be*be*(.22+.11*ne(3*re+A)+.49*_*ne(re));return K(be*ye(re),.52*E-ge,be*ne(re)*.88)}n.patch(58,52,[0,A,.68,0],X,!0);let Y=B===0||B===3,J=B===3||B===1&&_>.25?2:1;for(let E=0;E<J;E++){let $=Y?X(B===3?.32:.19,.26+.48*E):X(.34+.37*E,B===1?.39:.66);$[1]+=.38,U($,z+$e*(E+.21),E===0&&B!==3)}let ee=Math.floor(l(3,7));for(let E=0;E<ee;E++){let $=Y?X(.21,.54+E*.04):X(.57+E*.037,B===1?.36:.67);$[1]+=.21,y($,l(.76,2.33),l(.08,.22))}B===0&&n.bead(K(_,-.72,0),L*.087,L*.14,[3,A,.67,0],.4);let V=Y?X(.49,.87):X(.82,.38);for(let E=0;E<(B===1?3:2);E++){let $=[V[0],V[1]-.5*E,V[2]];k($,z+$e*.64+.36*E,l(2.23,4.2),l(-1.66,1.23),l(.68,1.29),E===1)}}function C(I,P,z,M,B,L){let j=l(1.12,1.69)*F*L,A=l(0,F),W=o(I+ye(z)*M,P+ne(z)*M);function R(_,K){let X=z+j*_,Y=F*K+3.2*_,J=.11*ne(5*Y+_*6)+.05*ye(9*Y-_*11),ee=M*(.31+.09*ye(12*_+A)+J*.48)*(1-.89*Vt(_,5)-.72*Vt(1-_,12)),V=M*(1+.19*ne(8*_)-.39*_)+ee*ye(Y),E=W-1.45+(B+1.45)*_+ee*ne(Y)*1.27-1.1*Vt(_,11);return[I+V*ye(X),E,P+V*ne(X)]}n.patch(M>3?98:66,M>3?28:21,[0,A,.68,0],R,!0);let O=R(1,.5);n.bead(O,M*.102,M*.12,[3,A,.69,0]),x(O,z+j,M*.061);for(let _=0;_<4;_++){let K=.76+_*.042,X=R(K,.75-3.2*K/F);X[1]+=.22,y(X,l(.69,1.59),l(.087,.17))}}function T(I,P,z,M){let B=ye(z),L=ne(z),j=l(0,F),A=M*l(.36,.78),W=0;n.patch(29,16,[0,j,.46,0],(R,O)=>{let _=M*(R*2-1),K=.49*ne(4.7*R+j);O===0&&(W=o(I+B*_-L*K,P+L*_+B*K));let X=A*ne($e*R)**2*(.81+.19*ye(9*R+j)),Y=$e*O,J=ne(Y)*X,ee=K+ye(Y)*(.11+.47*X)+.53*J,V=W-.29+J*(1+.078*ye(7*Y+6*R));return[I+B*_-L*ee,V,P+L*_+B*ee]})}function N(I,P){let z=l(0,F),M=(I.length-1)*9,L=new Jp(I.map(Y=>new $p(...Y))).getPoints(M),j=0,A=0,W=0,R=0,O=0,_=-1;function K(Y){let J=Math.round(M*Y);if(J===_)return;_=J;let ee=L[mn(0,J-1)],V=L[_a(M,J+1)],E=Qp(V.x-ee.x,V.z-ee.z);j=(V.z-ee.z)/E,A=(ee.x-V.x)/E;let $=Math.sqrt(_a(1,16*Y*(1-Y)));W=P*$*(1+.126*ne(14*Y+z)+.077*ne(25*Y-z)),R=P*(.47+.12*ye(12*Y+z)),O=.18*ne(9*Y+z)}function X(Y,J){K(Y);let ee=L[_],V=F*J,E=ne(V),$=.052*ne(5*V+14*Y+z)+.024*ye(8*V-17*Y),re=W*E*(1+$),fe=R*W/P*(ye(V)-1)+W*E*(O+E*(.23+$));return[ee.x+re*j,ee.y+fe,ee.z+re*A]}n.patch(M,20,[0,z,.43,0],X,!0);for(let Y=0;Y<3;Y++){let J=.32+Y*.22+l(-.04,.04);K(J);let ee=e===0&&t<0&&t>=-3?j*L[_].x<0?-1:1:Y===1?-1:1,V=X(J,.5-.19*ee),E=Math.atan2(A*ee,j*ee);k(V,E+.3,l(3.7,5.8),l(-2.7,-.8),P*.79,!1),k(V,E-.31,3.8,l(-1.5,.3),P*.53,!0),Y===1&&Cs(V[0])>4&&V[1]>o(V[0],V[2])+5&&(x(V,E,.156),x(X(J+.022,.5-.15*ee),E+.37,.076));for(let $=0;$<4;$++){let re=J+($-1.5)*.017,fe=X(re,.5-ee*(.07+.032*$));fe[1]+=.16;let de=fe[1]-o(fe[0],fe[2])-3.9;de>.6&&y(fe,_a(de,l(1.2,3.55)),l(.11,.22))}}}function Z(I,P,z,M,B){let L=l(0,F),j=ye(z),A=ne(z),W=o(I,P),R=B*l(.31,.64),O=(V,E,$)=>[I+j*V-A*$,W+E,P+A*V+j*$];function _(V,E){let $=F*E+3.2*V,re=B*(.092+.16*(1-V)**5+.073*V**9)*(1+.17*ye(5*$+9*V+L))*_a(1,V*21);return O(R*V*V+B*.138*ne(F*V)+re*ye($),(M+1.24)*V-1.24,.163*B*ne($e*V)+re*ne($))}n.patch(28,12,[2,L,.74,0],_,!0);let K=Math.floor(l(4,8)),X=l(.29,.79);function Y(V,E){let $=F*E+.83*V,fe=.16*ne(K*$+L-2.6*V)+.047*ye(K*$*2+L-5*V),de=B*(.025+.93*V+.28*ne($e*V)-.26*V**9)*(1+fe*V),be=B*(.82*V-.52*V**5-.085+fe*1.51*V),ge=de*ye($),we=de*ne($);return O(R+ge,M+be-X*ge,we)}n.patch(14,48,[1,L,.67,1],Y,!0);let J=O(R,M,0);n.bead(J,B*.171,B*.23,[3,L,.86,0]);for(let V=0;V<5;V++){let E=z+L+F*V/5;k(J,E,B*l(1.12,1.64),B*l(-.67,.55),B*.39,!0);let $=Y(.66,.78+.055*V);y($,B*l(.31,.91),B*l(.026,.051))}let ee=_(.61,.47);for(let V=-1;V<=1;V++)k(ee,z+V*.79,B*.92,B*(.17+V*.41),B*.34,!0)}function H(I,P,z){let M=o(I,P),B=o(I-.52,P)-o(I+.52,P),L=o(I,P-.52)-o(I,P+.52),j=B*B+L*L>.62,A=j?Math.atan2(L,B):l(0,F),W=!j&&M<13+3*b,R=3+Math.floor(l(0,W?4:3)),O=l(-.49,.58),_=l(0,1)<(j?.74:.35),K=_?z*l(.26,.68):-.09,X=_?.4*z*ye(A):0,Y=_?.4*z*ne(A):0;_&&n.patch(10,6,[-2,A,.73,0],(J,ee)=>{let V=z*(.049+.12*(1-J)**4+.06*J**7),E=J*J*(1+.42*ne($e*J));return[I+X*E+V*ye(F*ee),M-.48+J*(K+.48),P+Y*E+V*ne(F*ee)]},!0);for(let J=0;J<R;J++){let ee=J/(R-1)-.5,V=A+ee*(j?2.56:4.41)+l(-.23,.23),E=ye(V),$=ne(V),re=l(0,F),fe=z*l(.48,1.25),de=fe*l(.15,.43),be=fe*(W?.61:1.05),ge=fe*((W?.96:j?-.22:.48)+O+.45*ee);n.patch(10,6,[-1,re,.49,J%4],(we,Ve)=>{let Ee=2*Ve-1,bt=ne($e*we),Et=de*((.041+bt**.67)*Ee+.61*ne(4*we+re)*we),jt=be*(we-(.21+.12*O)*we**6+.06*Ee*bt),Kt=ge*we+fe*(.37*bt-.14*ne(F*we))+de*bt*(.54*Ee*Ee+Ee*ee);return[I+X+E*jt-$*Et,M+K+Kt,P+Y+$*jt+E*Et]})}if(W){let J=l(0,F);n.patch(12,6,[-3,J,.64,0],(ee,V)=>{let E=z*(.027+.137*ne($e*ee**4)**2)*(1-ee**24),$=z*.37*ne(4*ee)*ee;return[I+$*ye(A)+E*ye(F*V),M+z*1.55*ee-.084,P+$*ne(A)+E*ne(F*V)]},!0)}}let D=I=>-I-t*le,oe=I=>o(0,D(I));if(e===0&&t===-1){let I=s&1?1:-1,P=o(4*I,D(14)),z=oe(29)+l(6.1,8.6);N([[3.9*I,P+.67,D(12.4)],[4*I,P+1.17,D(14.5)],[4.8*I,oe(19)+2.8,D(19)],[4.4*I,oe(23)+4.8,D(23)],[0,z-.54,D(26.7)],[-5.7*I,z+.61,D(28.3)],[-9.8*I,z+1.14,D(32)],[-10.7*I,z-.7,D(36.3)],[-8.1*I,oe(41)+3.2,D(41)],[-4.3*I,oe(44)-.64,D(44)]],1.74),T(6.18*I,D(15.35),1.34,1.76),S(-5.85*I,D(15.9),I*.54,l(2.05,2.47)),Z(-8.8*I,D(21.8),I>0?.85:$e-.85,l(9.2,13.3),l(4.3,5.7)),Z(10.5*I,D(30.1),I>0?$e-.52:.52,l(14,22),l(5.1,7.1)),b>0?C(10.6*I,D(40.4),h,4.3,l(12,17),I):g(10.1*I,D(40.7),1.32,6.3,l(8.1,14),!0);for(let M=0;M<7;M++){let B=M===0||l(0,1)<.48?-I:I,L=11.1+M*5.12+l(-1.36,1.36),j=l(4.12,7.1),A=l(.98,2.36);H(B*j,D(L),A),H(B*(j-.76),D(L+l(.88,1.92)),A*l(.35,.72)),M%3===2&&H(-B*l(4.7,6.7),D(L-2.3),A*1.24)}return n.geometry()}if(e===0&&t===-2){let I=o(-3.85,D(47.6)),P=oe(64)+l(19.1,22.1),z=l(-.26,.48),M=mn(7.25,I+4.35),B=(s&1)!==0,L=P+2.84,j=L-16.4,A=oe(79)-1.34,W=L-A,R=B?[[-8.6,20.8,D(63.8+z)],[-12.7,24.1,D(60.7)],[-13,26.4,D(56.5)],[-10.1,28.4,D(53.5+z)],[-6.2,30.6,D(54.3)],[-4.3,P,D(58.9)],[-3.1,P+1.9,D(64.3)]]:[[-7.9,16.4+.21*j,D(64.3)],[-8.6,16.4+.41*j,D(68.7)],[-6.3,16.4+.6*j,D(72.1+z)],[-2.2,16.4+.79*j,D(71.4)]];N([[-3.6,I-.55,D(45.8)],[-3.85,I+.75,D(47.6)],[-4.6,M,D(52)],[-3.68,mn(12,M+3.1),D(57.2)],[-4.3,16.4,D(61.1)],...R,[1.8,L,D(68.8)],[7.6,L-.24*W,D(69.3)],[10.8,L-.49*W,D(73)],[8.6,L-.76*W,D(77.5)],[4.15,A,D(79)]],1.73),B?Z(-8.35,D(58.1),h,P+8.7-o(-8.35,D(58.1)),5.7):b>0?G(-11.3,D(54.9),h):w(-13.2,D(56),1.25,l(19,27)),s&2?(G(11.5,D(46.2),h),S(12.5,D(65.1),.71,l(1.68,2.35),!0)):b>.19?(Z(9.4,D(49),2.51,l(11.7,18.2),l(4.6,6.4)),S(12.5,D(63.6),.71,l(1.68,2.35),!0)):(g(10.9,D(48.6),-.17,6.3,l(10,13.6),!1),Z(14.7,D(65.5),3.81,l(12.4,19.8),l(3.8,5.1))),H(11.8,D(53.4),1.59),H(13.1,D(61.7),1.74),b<-.3?S(-10.1,D(73.1),.75,l(4.6,5.6)):C(-10.9,D(73.4),h,4.73,l(14,22),1);for(let O=0;O<12;O++){let _=47.5+O*2.71+l(-1.21,1.21),K=l(-1,1)>.15?l(3.88,7.5):-l(4.2,9.4);K>0&&Cs(_-63.7+.472*K)<4.8||H(K,D(_),l(.91,2.31))}return n.geometry()}if(e===1&&t===-2){C(-1.3,-4.3,h,5.3,l(14.2,23.5),-1),S(6.8,6.2,h+.31,l(3.3,5.2)),Z(-8.3,15,h,l(12.4,23),l(4.2,6.8));for(let I=0;I<7;I++)H(l(-8,11),l(-14,13),l(1.2,2.74));return n.geometry()}if(e===0&&t===-3){let I=oe(92),P=b<0?-1:1;N([[4.25*P,oe(81)-2,D(81)],[5.3*P,oe(85)+.75,D(85)],[5.8*P,I+3.1,D(89)],[4.55*P,I+5.6,D(92.5)],[0,I+6.82,D(95.3)],[-5.2*P,I+6.1,D(94.6)],[-9.2*P,I+2.66,D(96.4)],[-9.4*P,I-3.1,D(102.3)],[-5.8*P,oe(106)-.47,D(106)]],2.01),Z(-10.4*P,D(91.7),h,l(21,29),l(6.3,8.2)),Z(9.2*P,D(101),h+1.6,l(19,32),l(5.3,7.8)),S(-7.4*P,D(84.2),.2,l(3,4.07)),g(-2.1,D(117),.42,8.31,l(13.8,20.1),!0);for(let z=0;z<11;z++){let M=(z%2?1:-1)*l(3.8,9.7);H(M,D(79.7+z*3.01+l(-.8,.8)),l(1.2,2.43))}return n.geometry()}let{bank:ae,core:ve}=d.area(e,t);if(ve?.kind==="nocturne"){let I=ve.wide?$e*.5:0;for(let P=-1;P<=1;P++){let z=P*8.2;g(-ne(I)*z,ye(I)*z,I+.12*ne(v+P),6.9-Cs(P),P?6.7:10.2,!P)}return S(2.9*ye(I),2.9*ne(I),v,1.45,!0),n.geometry()}if(ve?.kind==="citrine"){let I=ve.wide?$e*.5:0;for(let P of[-1,1]){let z=ye(I)*3.85*P,M=ne(I)*3.85*P,B=I+(P===1?0:$e)+.17*ne(v);for(let L=0;L<9;L++){let j=(L-4)/4;k([z,2.52,M],B+j*1.67,6.6+Cs(j)*3.6,(17.5-10*j*j)*l(.97,1.09),1.9,!1,!0)}S(z+2.7*ne(I),M-2.7*ye(I),B,2,!0)}return n.geometry()}if(ae){let I=Math.atan2(ae.z-t*le,ae.x-e*le);for(let P=0;P<5;P++){let z=l(-11,11),M=(P%2?1:-1)*l(8,12),B=ye(I)*z-ne(I)*M,L=ne(I)*z+ye(I)*M;P?H(B,L,l(1.1,2.4)):S(B,L,I,l(2.2,3.8),!0)}return n.geometry()}let ce=l(0,1)<.3+.22*b?0:Math.floor(l(1,6));if(ce===0)w(...m(-4.1,1.65),h,l(17.8,29.8)),Z(...m(6.9,-7.4),h+1.38,l(9.6,17.3),l(3.7,6.1));else if(ce===1)S(...m(-4.8,1.7),h-1.3,l(4.5,6.42)),S(...m(4.1,-6.6),h+.46,l(1.82,2.49)),Z(...m(7.6,5.1),h+1.62,l(14,24.8),l(4.5,7.3));else if(ce===2){G(...m(-2.8,-1.2),h+l(-.85,.85));let[I,P]=m(5.1,6.7),z=o(I,P)+l(2.9,5.7);for(let M=0;M<3;M++)k([I+M*.34,z-M*.48,P],h+$e+.43*M,l(3.23,5.9),l(-1.68,1.7),1.13,!1);S(I,P,h+2.48,l(1.4,2.4),!0)}else if(ce===3){let I=b<0?-1:1;C(...m(-4.2,-3.7),h,l(4.4,6.31),l(12.1,17.3),I),l(0,1)<.57?C(...m(5.5,3.9),h+$e,3.16,l(7.9,11.9),-I):Z(...m(6.5,6.4),h+2.47,l(12.3,24.6),l(3.6,6.71))}else if(ce===4){let I=l(7.3,10.1);g(...m(0,-3.3),h,I,l(10.4,18.8),!0),b>.35?g(...m(-1.8,6.3),h-1.17,5.62,8.38,!1):S(...m(4.8,6.7),h-.61,l(1.37,2.46),!0)}else{let I=Math.floor(l(5,9));for(let P=0;P<I;P++){let z=P/(I-1)*2.99,M=l(6.3,8.9);S(...m(M*ye(z),-M*ne(z)),h+$e*.5-z,l(1.35,3.1)+3.51*ne(z)**6,!0)}}if(ce===2||ce===4||ce===5){let I=[],P=l(6.6,11.8),z=l(-3.3,3.3),[M,B]=m(-12.4,z),[L,j]=m(12.4,z),A=o(M,B)-.66,W=o(L,j)-.66;for(let R=0;R<=6;R++){let O=R/6,[_,K]=m(24.8*O-12.4,z+ne(F*O)*4.65);I.push([_,A+(W-A)*O+P*ne($e*O),K])}N(I,l(1.58,2.31))}let se=Math.floor(l(2,ce<=1||b<-.55?4:5));for(let I=0;I<se;I++){let P=v+I*2.4,z=l(9.8,12.25)/mn(Cs(ye(P)),Cs(ne(P))),M=z*ye(P),B=z*ne(P);l(-1,1)>.35*b?T(M,B,P+$e*.5,l(2.36,4.46)):S(M,B,P+$e*.5,l(1.42,3.62),!0);let L=l(1.18,2.62);H(M-2.4*ne(P),B+2.4*ye(P),L),H(M-3.2*ne(P)-ye(P),B+3.2*ye(P)-ne(P),L*.51)}for(let I=0;I<3;I++){let P=v+1.07+I*2.4,z=l(4.6,8.2);H(z*ye(P),z*ne(P),l(1.13,2.45))}return n instanceof fr&&n.crown(s,e,t,o,l,x),n.geometry()}var{abs:Oa,atan2:jc,cos:lt,hypot:_c,max:$o,min:qs,PI:Qt,sin:Le}=Math;function ru(d,e,t,o,s){let i=new gt,{seed:r}=d,n=d.openHome&&!t&&(e===1||e===2),a=De(r^6221079,e,t),l=0,h=(se,I)=>se+(I-se)*De(a,++l,e)/4294967296,c=e===2&&t===0,f=c||a%5===0,u=c||(a&8)!==0?1:-1,p=u*h(3.18,3.43),m=h(-6.55,-5.83),v=h(0,F),b=h(.12,.52),y=s?Math.sqrt(s.length/2):0,x=(y-1)/le;function g(se,I,P,z=se,M=I,B=P){if(!s)return;let L=z-se,j=M-I,A=L*L+j*j,W=$o(P,B)+1.38,R=$o(1,Math.ceil((qs(se,z)-W+le/2)*x)),O=qs(y-2,Math.floor(($o(se,z)+W+le/2)*x)),_=$o(1,Math.ceil((qs(I,M)-W+le/2)*x)),K=qs(y-2,Math.floor(($o(I,M)+W+le/2)*x));for(let X=_;X<=K;X++)for(let Y=R;Y<=O;Y++){let J=Y/x-le/2-se,ee=X/x-le/2-I,V=A?$o(0,qs(1,(L*J+j*ee)/A)):0,E=Math.sqrt((J-L*V)**2+(ee-j*V)**2)-P-(B-P)*V,$=qs(1,(1.38-E)/1.58,Y*.36,X*.36,(y-1-Y)*.36,(y-1-X)*.36),re=2*(Y+X*y)+1;$*255>s[re]&&(s[re]=Math.round($*255))}}function k([se,I,P],z,M,B,L,j,A=-11,W=!1){let R=lt(z),O=Le(z),_=h(0,40),K=h(.08,.29),X=h(-.65,.65),Y=h(.19,.42),J=M*Y,ee=M*h(-.26,.26);i.patch(j,j>=7&&!W?4:3,[A,_,qs(1,.35+M*.19),0],(V,E)=>{let $=2*E-1,re=Le(Qt*V),fe=W&&Math.round(j*V)%2===0?.22:1,de=L*fe*(.025+re**.7)*(.68+.72*V),be=$*de+ee*V*V,ge=M*(V-K*V**6)+de*$*(.15*X+.34*$),we=de*(.37*$*$+$*X*Le(4*V+_)+.096*lt(6*$+4*V+_));return[se+R*ge-O*be,I+B*V+J*re+we,P+O*ge+R*be]})}function w([se,I,P],z,M,B){let L=h(0,40),j=lt(L),A=Le(L),W=qs(z*.12,.36);i.patch(17,7,[-12,L,.85,0],(R,O)=>{let _=F*O+R*2.6,K=lt(3*_+L),X=$o(0,(R-.53)/.47),Y=Le(Qt*(R*4.25+.12))**6,J=M*(.115+.45*Y*(.36+R)+Le(Qt*X)**2*(B?.9+.27*K:.28))*(1-R**23),ee=W*R*Le(6*R+L)+J*Le(_),V=W*R*lt(4*R+L)+J*lt(_)*(B?1.5:1),E=B?M*X*(1-K)*.62:0;return[se+j*V-A*ee,I-z*R+E,P+A*V+j*ee]},!0)}function S(){let se=o(p,m)+h(5.58,6.35),I=[0,.35,.72,1.09,1.42,1.6,1.78,1.92,1.94,1.81,1.57,1.19,.82,.47,0],P=[0,.015,.025,.035,.02,0,-.08,-.13,.01,.29,.58,.84,1.17,1.57,1.82];i.patch(14,36,[10,h(0,40),1,0],(z,M)=>{let B=Math.round(z*14),L=-F*M,j=Le(6*L+v+5*z),A=Le(3*L-7*z),W=Le(Qt*z)**4,R=I[B]*(1+W*(.064*j+.034*A));return[p+R*lt(L),se-P[B]+W*(.073*j+.047*A),m+R*Le(L)]},!0);for(let z=0;z<3;z++){let M=v+z*F/3,B=p+u*.35+.72*lt(M),L=m+.72*Le(M),j=o(B,L)-.51;i.patch(26,9,[9,h(0,40),.31,se-j-.61],(A,W)=>{let R=M+u*6.9*A,O=F*W-2*A,_=.72-.49*Le(Qt*A)**4+.55*A**5,K=(.285+.13*Le(8*A+M)+.13*(1-A)**5+.16*A**4)*(1+.13*lt(O*4+R));return!W&&Math.round(A*26)===2&&g(p+u*.35*(1-A)+_*lt(R),m+_*Le(R),K),[p+u*.35*(1-A)+_*lt(R)+K*lt(O),j+A*(se-j-.61),m+_*Le(R)+K*Le(O)]},!0)}for(let z=0;z<2;z++)i.patch(36,6,[z?10:9,h(0,40),.16,11],(M,B)=>{let L=v+Qt*z+u*F*1.32*M,j=F*B,A=.18*Le(Qt*M)**.56,W=.66+1.22*M+.37*Le(Qt*M)+A*lt(j);return[p+W*lt(L),se-1.34+1.46*M+.16*Le(3*L)+A*Le(j),m+W*Le(L)]},!0);for(let z=0;z<10;z++){let M=z*F/10+v,B=[p+1.26*lt(M),se-.49,m+1.26*Le(M)];k(B,M+.42*u,h(1.06,1.7),h(-1.25,-.56),.47,8),z%2===0&&w(B,h(1.19,2.02),.15,z%4===0)}}f&&S();function U(se,I,P,z){c&&n&&I<2&&Oa(se)<5.5&&(P*=.42);let M=[se,o(se,I)-.09,I],B=h(0,F);for(let L=0;L<(z?7:5);L++){let j=P*h(.62,1.13);k(M,B+L*2.4,j,P*h(.12,.79),j*h(.19,.36),z?7:5,L===1?-1:-11)}if(z)for(let L=-1;L<=1;L+=2)k(M,B+L*.89,P*.64,P*h(.83,1.34),P*.25,16,-11,!0)}function G([se,I,P],z,M){let B=M?h(2.4,4.1):h(1.5,2.9),L=h(-.69,.69),j=h(0,40),A=M?.47:.31,W=se,R=I,O=P,_=0,K=0,X=A;i.patch(M?10:7,M?7:5,[9,j,A,-B],(Y,J)=>{if(J===0){let re=W,fe=O,de=X,be=Le(Qt*Y),ge=z+L*be;O=P+B*Y*Le(ge);let we=$o(2.69,Math.sqrt($o(0,6.69**2-(O-5)**2)));W=Math.sign(se)*$o(we,Oa(se)+Math.sign(se)*B*Y*lt(ge));let Ve=o(W,O);R=Ve+(I-Ve)*(1-Y)**2.7+be*(.14+.088*Le(7*Y+j))-.26*Y**6,X=A*(1-.82*Y)*(1+.16*Le(10*Y+j)+.14*be);let Ee=ge+Math.atan(Y*L*Qt*lt(Qt*Y));_=lt(Ee),K=Le(Ee),Y>0&&R-Ve<X*(2.3-1.2*Y)+.44&&g(re,fe,de,W,O,X)}let ee=J*F,V=Le(ee),E=X*(1+.15*lt(3*ee+8*Y+j)),$=E*(lt(ee)+.34*V*Le(8*Y+j));return[W-K*$,R+E*V*(2.3-1.2*Y),O+_*$]},!0)}function C([se,I,P],z,M,B,L){let j=lt(z),A=Le(z),W=h(-.26,.26),R=h(-.43,.43),O=M*h(.02,.68),_=M*h(.26,.45),K=h(0,40);function X(J,ee){let V=F*ee,E=Le(V),$=Le(Qt*J)**.67,re=_*(.13*(1-J)+$*(.44+1.11*J)),fe=.09*lt(5*V+K+J*5)+.04*Le(8*V-J*9),de=re*E+M*W*J*J,be=re*(.29*lt(V)+.27*E*E+R*E+fe),ge=M*J+.19*re*E;return[se+j*ge-A*de,I+O*J+.23*M*Le(Qt*J)+be,P+A*ge+j*de]}i.patch(B?13:9,B?10:8,[10,K,.81,0],X,!0);let Y=B?4:3;for(let J=0;J<Y;J++){let ee=2*J/(Y-1)-1,V=X(.68-.17*Oa(ee),ee<0?.64:.36),E=M*h(.48,.85);k(V,z+1.31*ee,E,E*(h(-.55,.51)-b),E*.36,B?8:6)}L&&(w(X(.54,.45),h(1.62,3.71),.18,!0),w(X(.71,.48),h(1.38,2.52),.13,!1))}function T(se,I,P){if(n&&e*le+se<58){let V=Er(e*le+se),E=P?5.35:4.5;Oa(I-V)<E&&(I=V+((c?I>0:I>V)?E:-E))}let z=o(se,I)-.82,M=P?h(10.7,16.4):h(7.81,13.25),B=h(0,40),L=P?h(.81,1.06):h(.46,.68),j=h(-1.8,1.8),A=h(4.31,7.9),W=Math.sign(se);function R(V){let E=A*V+B,$=Le(Qt*V);return[se+W*j*V*V+.79*$*lt(E),z+M*V,I+1.25*$*Le(E)+1.42*V*V*Le(v)]}let O=R(.82/M);g(O[0],O[2],L*1.4);let _=Math.round(L*2.66),K=[se,z,I],X=0;i.patch(P?22:14,P?14:9,[9,B,L,M],(V,E)=>{E===0&&(K=R(V),X=L*(.86+.94*(1-V)**6+.12*lt(12*V+B)+.25*V*V)*(1-V**11));let $=Math.floor(V*M*.25),re=E*_+B*.163+$*.412,fe=(re-Math.floor(re)-.5)*F*L/_,de=V*M-4*$-2.26-.45*Le(B+F*E+2*$),be=$o(0,1-1.55*fe*fe-.8*de*de),ge=F*E+.86*Le(4*V+B)+.78*V,we=X*(1+.193*lt(4*ge+7*V+B)+.074*Le(7*ge-8*V)+.36*be*be);return[K[0]+we*lt(ge),K[1],K[2]+we*Le(ge)]},!0);let Y=P?3:2,J=f&&_c(se-p,I-m)<12,ee=J?jc(I-m,se-p):B;for(let V=0;V<Y;V++){G(R(h(.16,.27)),B+V*F/Y,P);let E=ee+(V-(Y-1)*.5)*(J?1.28:F/Y)+h(-.25,.25);C(R(.95-V*.164),E,P?h(4.31,6.42):h(3.2,4.86),P,P&&V===2)}for(let V=-1;V<=1;V++){let E=B+1.71*V,$=h(1.28,2.61);U(se+$*lt(E),I+$*Le(E),V?h(.71,1.36):h(1.6,2.46),!V)}return R}function N(se,I,P){let[z,M,B]=se,L=I[0]-z,j=I[2]-B,A=_c(L,j),W=-j/A,R=L/A,O=h(0,40),_=P?h(1.46,1.96):h(.81,1.27),K=h(2.45,3.71),X=h(-.78,.78),Y=!P&&f&&z*u>0?1.47*u:0;function J(V,E){let $=F*E,re=Le($),fe=Le(Qt*V)**.7,de=_*(.31+.67*fe+.13*Le(10*V+O)),be=.096*Le(5*$+7*V+O)+.051*lt(8*$-6*V),ge=de*re+fe*(X+.54*Le(F*V+O)),we=M+(I[1]-M)*V+K*fe+de*(.41*lt($)+be+.27*re*Le(5*V+O));return[z+L*V+W*ge+Y*fe,we,B+j*V+R*ge]}i.patch(P?28:20,P?14:10,[9,O,_*.68,A+K*.76],J,!0);let ee=jc(R,W);for(let V of[-1,1]){let E=V<0?.24:.76;if(P){let $=[],re=h(1.68,3.14);for(let fe=0;fe<=5;fe++){let de=fe/5,be=J(.5+V*(.46-.29*de),.33+.24*de);be[1]+=.13-re*Le(Qt*de),be[2]+=.72*Le(F*de),$.push(be)}i.strand($,[.23,.09,.073,.14,.075,.21],[7,h(0,40),.75,0],16,6)}for(let $=-1;$<=1;$++){let re=J(E+.036*$,.39+.036*$),fe=qs(h(2.01,5.41),re[1]-o(re[0],re[2])-.85);fe>.55&&w(re,fe,$?.155:.275,!$)}for(let $=0;$<(P?4:3);$++){let re=J(E+.097*($-1),$===1?.81:.19),fe=f&&_c(re[0]-p,re[2]-m)<6?jc(re[2]-m,re[0]-p):ee+($===1?Qt:0);k(re,fe+h(-.96,.96),h(1.73,3.38),h(-2.16,.75),.79,8)}}}let Z=h(-1.67,1.67),H=c?1.13:h(.25,5.31),D=T(-h(8.72,9.76),H+Z,!0),oe=T(h(8.72,9.76),H-Z,!0),ae=T(-h(6.13,8.36),h(-13.8,-12),!0),ve=T(h(6.13,8.36),h(-13.8,-12),!0),ce=T(-u*(h(5.29,6.47)+(c&&n?2.6:0)),h(-6.48,-4.09),!0);N(D(.43),oe(.43),!0),N(ae(.63),ve(.62),!0),N((u===1?D:oe)(.64),ce(.53),!1),(c||a&16)&&N((u===1?oe:D)(.67),(u===1?ve:ae)(.54),!1);for(let se of[-1,1]){for(let I=0;I<3;I++)T(se*h(11.8,14.62),-8.81+I*9.75+h(-2.8,2.8),!1);(se===u||a&32)&&T(se*h(6.8,9.52),h(12,14.5),!1);for(let I=0;I<4;I++){let P=se*(I<2?h(3.41,4.53):h(5.81,6.58));U(P,-10+I*6.23+h(-.94,.94),h(.87,1.54),I%2===0)}}return{geometry:i.geometry(),perch:f?1:-1}}function lu(d){let e=d.getAttribute("position"),t=d.getAttribute("ink"),o=4.8,s=-1;for(let i=0;i<e.count;i++){let r=e.getY(i);r>o&&t.getX(i)===0&&(o=r,s=i)}return s}function cu(d,e,t,o){let{seed:s}=d,i=e*le,r=t*le,n=Pl(d,e,t),a=Al(s,e,t),l=!n&&!a&&Ni(s,e,t),h=N1(d,e,t,o),c=[],f=-1;if(!e&&!t)for(let u of[Ml,$1,Q1,ql,A1]){let p=u(d.openHome);u===Ml&&(f=lu(p)),c.push({geometry:p,skin:u===ql?"veil":void 0})}else if(n==="drift"){let u=tu(s,e,t);f=u.perch,c.push(...u.bodies)}else if(n==="grotto")c.push({geometry:Tf(s,e,t),skin:"opal"});else if(zn(n)){let u=I1(n,s,e,t);f=u.perch,c.push({geometry:u.geometry,skin:"evening"})}else if(n){let u=_f(n,s,e,t);f=u.perch,c.push({geometry:u.geometry,skin:"mineral"})}else if(!a){let u=(p,m)=>Wt(d,p+i,m+r);if(l){let p=ru(d,e,t,u,h.woods);f=p.perch,c.push({geometry:p.geometry})}else{let p=nu(d,e,t,u);De(s^7925,e,t)%13===0&&(f=lu(p)),c.push({geometry:p})}}return{site:n,pass:a,wood:l,soil:h,bodies:c,perch:f}}function hu(d){let e=d.bodies.map(({skin:t,buoy:o,index:s,attributes:i,center:r,radius:n,grid:a})=>{let l=new em().setIndex(new au(s,1));for(let h of i)l.setAttribute(h.name,new au(h.array,h.itemSize,h.normalized));return l.boundingSphere=new tm(new om().fromArray(r),n),Sn.set(l,a),{geometry:l,skin:t,buoy:o}});return{...d,bodies:e}}import{Vector3 as Ti,Vector4 as Oc}from"../three/three.module.js";var Xc=3,sm=48,im=1.35,nm=.65,rm=.095,am=.45*.45,lm=.14,cm=5,hm=4,fm=3,um=2,dm=1,Yc=class{at=new Ti;replies=[];nextNote=0;age=0;maxAge=0;force=0;maxRadius=0;speed=0;get active(){return this.age<this.maxAge}excite(e){this.force=e,this.maxRadius=6.5+6*e,this.speed=4.6+1.4*e,this.maxAge=this.maxRadius/this.speed+im}};function pm(d,e,t){return d<e?e:d>t?t:d}function Hc(d){return d===7?cm:d===1?hm:d===-1?fm:d===3?um:dm}function fu(d,e){return d===7?.38:d===1?Math.max(1.15,Math.min(2.1,1.45*Math.min(e,1.1))):d===-1?1.05:d===3?.95:1.85}function mm(d){return d===1?.32:d===-1?.45:.5}function vm(d,e,t){if(d===1||d===-1){let o=Math.round(t);if(o>=0&&o<=3)return o}return Math.floor(Math.abs(e)*1.7+Math.abs(t))%4}function uu(d,e,t){let o=d.getAttribute("position"),s=d.getAttribute("ink"),i=d.getAttribute("uv"),r=[];for(let h=0;h<o.count;){let c=h,f=s.getX(h),u=f===-11||f===-12?-1:f;for(h++;h<o.count&&i.getX(h)>=i.getX(h-1);)h++;if(u!==1&&u!==-1&&u!==2&&u!==3&&u!==7)continue;let p=s.getY(c),m=s.getZ(c),v=s.getW(c),b=u===7?.81:mm(u),y=c,x=1/0;for(let g=c;g<h;g++){let k=Math.abs(i.getX(g)-b)+(u===1?.35*Math.abs(i.getY(g)-.5):0);k<x&&(x=k,y=g)}r.push({vertex:y,kind:u,priority:Hc(u),sector:v,scale:m,phase:p,x:o.getX(y),y:o.getY(y),z:o.getZ(y)})}r.sort((h,c)=>c.priority!==h.priority?c.priority-h.priority:h.kind===7?h.x-c.x||h.z-c.z:c.scale-h.scale);let n=[],a=[],l=0;for(let h=0;h<r.length&&a.length<sm;h++){let c=r[h],f=!1,u=fu(c.kind,c.scale);for(let v=0;v<n.length;v++){let b=n[v],y=c.x-b.x,x=c.y-b.y,g=c.z-b.z,k=y*y+x*x+g*g,w=b.kind===c.kind?u:Math.min(u,fu(b.kind,b.scale));if(c.kind===3&&b.kind===1&&(w=.85),c.kind===7&&b.kind!==7&&(w=.35),c.kind===2&&b.kind!==2&&(w=1.65),k<w*w){f=!0;break}}if(f)continue;n.push(c);let p=c.kind===7?l++&3:vm(c.kind,c.phase,c.sector),m={geometry:d,cellX:e,cellZ:t,vertex:c.vertex,kind:c.kind,degree:p,lastNoteTime:-10};a.push(m)}return a}var Xa=class{uniforms={uResCount:{value:0},uResBounds:{value:new Oc},uResWave:{value:Array.from({length:Xc},()=>new Oc)},uResParams:{value:Array.from({length:Xc},()=>new Ti)},uResMotion:{value:1},uPluck:{value:new Oc(0,2,0,0)}};attached=new Map;waves=Array.from({length:Xc},()=>new Yc);local=new Ti;point=new Ti;lo=new Ti;hi=new Ti;clock=0;brushing;previous=new Ti(1/0,1/0,1/0);attach(e,t,o){this.attached.set(e,{x:t,z:o})}detach(e){this.attached.delete(e),this.brushing?.geometry===e&&(this.brushing=void 0);for(let{replies:t}of this.waves)for(let o=t.length-1;o>=0;o--)t[o].anchor.geometry===e&&t.splice(o,1)}reset(){for(let e of this.waves)e.replies.length=0,e.maxAge=0;for(let e of this.attached.values())if(e.voices)for(let t of e.voices)t.lastNoteTime=-10;this.uniforms.uResCount.value=0,this.uniforms.uPluck.value.y=2,this.brushing=void 0,this.previous.setScalar(1/0)}strike(e,t){let o=this.waves[0];for(let s of this.waves){if(s.active&&s.age<=lm&&e.distanceToSquared(s.at)<am){t>s.force&&(s.excite(t),s.replies.length=0,this.scheduleReplies(s));return}(!s.active||o.active&&s.age>o.age)&&(o=s)}o.at.copy(e),o.age=0,o.nextNote=0,o.replies.length=0,o.excite(t),this.scheduleReplies(o)}read(e){let t=this.point.fromBufferAttribute(e.geometry.getAttribute("position"),e.vertex);return t.x+=e.cellX,t.z+=e.cellZ,t}scheduleReplies(e){let t=[],o=e.maxRadius**2;for(let[r,n]of this.attached){let a=this.local.copy(e.at);if(a.x-=n.x,a.z-=n.z,!(r.boundingBox.distanceToPoint(a)>e.maxRadius)){n.voices??=uu(r,n.x,n.z);for(let l of n.voices){if(this.clock-l.lastNoteTime<nm||this.isReplyPending(l))continue;let h=this.read(l),c=h.distanceToSquared(e.at);c>=o||t.push({anchor:l,x:h.x,y:h.y,z:h.z,d2:c})}}}t.sort((r,n)=>r.d2-n.d2||Hc(n.anchor.kind)-Hc(r.anchor.kind));let s=e.force<.25?3:e.force<.65?4:5,i=[];for(let r=0;r<t.length&&i.length<s;r++){let n=t[r],a=!1;for(let l=0;l<i.length;l++){let h=i[l],c=n.x-h.x,f=n.y-h.y,u=n.z-h.z,p=n.anchor.kind===7&&h.anchor.kind===7?.38:1.05;if(c*c+f*f+u*u<p*p){a=!0;break}}a||i.push(n)}for(let r=0;r<i.length;r++){let n=i[r],a=n.anchor.kind===1?.035:n.anchor.kind===7?.01:.025,l=n.anchor.kind===7?.94:n.anchor.kind===1?.86:n.anchor.kind===3?.72:n.anchor.kind===-1?.64:.55,h=1-r*.09,c=(.22+.68*e.force)*l*h;e.replies.push({anchor:n.anchor,lag:a,level:c})}}pluck(e,t,o,s){let i=this.previous.distanceToSquared(e);if(i<.0025||(this.previous.copy(e),!Number.isFinite(i)))return;let r,n=2.64*2.64;for(let[u,p]of this.attached){let m=this.local.copy(e);if(m.x-=p.x,m.z-=p.z,m.y+=1.46,!(u.boundingBox.distanceToPoint(m)>2.64)){p.voices??=uu(u,p.x,p.z);for(let b of p.voices){if(b.kind!==7)continue;let y=this.point.fromBufferAttribute(u.getAttribute("position"),b.vertex).sub(m),x=y.x*y.x+y.z*y.z+.45*y.y*y.y;x<n&&(n=x,r=b)}}}if(r===this.brushing)return;this.brushing=r;let a=this.uniforms.uPluck.value;if(!r||a.y<.097||this.clock-r.lastNoteTime<.48||this.isReplyPending(r))return;r.lastNoteTime=this.clock;let l=r.geometry.getAttribute("ink"),h=this.read(r).sub(e),c=(h.x*Math.cos(t)+h.z*Math.sin(t))/Math.max(.9,Math.hypot(h.x,h.z)),f=.92-.4*n/(2.64*2.64);a.set(l.getY(r.vertex),0,f,c),s(r.degree,f*(o?.68:1),c)}isReplyPending(e){for(let{replies:t}of this.waves)for(let o of t)if(o.anchor===e)return!0;return!1}update(e,t,o,s,i,r){this.clock+=e,this.uniforms.uPluck.value.y+=e,this.pluck(o,s,i,r);let{uResCount:n,uResBounds:a,uResMotion:l,uResWave:h,uResParams:c}=this.uniforms;l.value=+!i,this.lo.setScalar(1/0),this.hi.setScalar(-1/0);let f=0;for(let m of this.waves){if(!m.active)continue;if(m.age+=e,!m.active){m.replies.length=0;continue}h.value[f].set(m.at.x-t.x,m.at.y-t.y,m.at.z-t.z,m.age),c.value[f++].set(m.force,m.maxRadius,m.speed);let v=Math.min(m.maxRadius,m.age*m.speed+.35);if(this.lo.min(this.local.copy(m.at).addScalar(-v)),this.hi.max(this.local.copy(m.at).addScalar(v)),!(m.age<m.nextNote))for(let b=0;b<m.replies.length;b++){let y=m.replies[b],x=this.read(y.anchor),g=x.distanceTo(m.at);if(g>=m.maxRadius||m.age<g/m.speed+y.lag)continue;m.replies.splice(b,1);let k=1-pm((g/m.maxRadius-.35)/.65,0,1),{x:w,y:S,z:U}=x.sub(o),G=Math.hypot(w,U),C=Math.hypot(w,S,U),T=(w*Math.cos(s)+U*Math.sin(s))/Math.max(.25,G),N=1/(1+Math.max(0,C-3)*.14),Z=y.level*k*N*(i?.72:1);Z>.025&&(y.anchor.lastNoteTime=this.clock,m.nextNote=m.age+rm,r(y.anchor.degree,Z,T));break}}if(n.value=f,!f)return;let u=this.local.lerpVectors(this.lo,this.hi,.5),p=0;for(let m of this.waves)if(m.active){let v=Math.min(m.maxRadius,m.age*m.speed+.35);p=Math.max(p,u.distanceTo(m.at)+v)}u.sub(t),a.value.set(u.x,u.y,u.z,p*p)}};import{Ray as bm,Triangle as Kc,Vector3 as xo}from"../three/three.module.js";var go=.68,ur=.37,Ya=.235,dr=1.51,pr=Math.cos(50*Math.PI/180),ls=new xo,No=new xo,hs=new xo,fs=new xo,cs=new xo,Qo=new bm,mr=new xo(0,-1,0),ym=new xo(0,1,0),Ha=new xo,br=Array.from({length:5},()=>new xo);function Zc(d,e,t,o,s){d.y>=t&&d.y<=o&&br[s++].copy(d);let i=d.y<e.y?t:o,r=d.y<e.y?o:t;return(d.y-i)*(e.y-i)<0&&br[s++].lerpVectors(d,e,(i-d.y)/(e.y-d.y)),(d.y-r)*(e.y-r)<0&&br[s++].lerpVectors(d,e,(r-d.y)/(e.y-d.y)),s}function gm(d,e){let t=Zc(No,hs,d,e,0);t=Zc(hs,fs,d,e,t),t=Zc(fs,No,d,e,t);let o=!1,s=!1,i=1/0;for(let r=0,n=t-1;r<t;n=r++){let a=br[n],l=br[r],h=l.x-a.x,c=l.z-a.z,f=a.x*l.z-a.z*l.x;f>0&&(o=!0),f<0&&(s=!0);let u=h*h+c*c,p=u?Math.max(0,Math.min(1,-(a.x*h+a.z*c)/u)):0,m=a.x+h*p,v=a.z+c*p,b=m*m+v*v;b<i&&(i=b,cs.lerpVectors(a,l,p))}return o===s?i:0}var vr=new Int32Array(0),Jc=class{nx;nz;offsets;triangles;constructor(e){let{min:t,max:o}=e.boundingBox;this.nx=1+Math.floor((o.x-t.x)/go),this.nz=1+Math.floor((o.z-t.z)/go);let s=e.getAttribute("position").array,i=e.index.array,r=s.length/3*2;vr.length<r&&(vr=new Int32Array(r));for(let a=0,l=0;a<s.length;a+=3,l+=2)vr[l]=Math.floor((s[a]-t.x)/go),vr[l+1]=Math.floor((s[a+2]-t.z)/go)*this.nx;let n=this.offsets=new Uint32Array(this.nx*this.nz+1);this.fill(i);for(let a=1;a<n.length;a++)n[a]+=n[a-1];this.triangles=new Uint32Array(n[n.length-1]),this.fill(i,this.triangles)}fill(e,t){let o=vr;for(let s=e.length-3;s>=0;s-=3){let i=2*e[s],r=2*e[s+1],n=2*e[s+2],a=Math.min(o[i],o[r],o[n]),l=Math.max(o[i],o[r],o[n]),h=Math.min(o[i+1],o[r+1],o[n+1]),c=Math.max(o[i+1],o[r+1],o[n+1]);for(let f=h;f<=c;f+=this.nx)for(let u=f+a;u<=f+l;u++)t?t[--this.offsets[u]]=s:this.offsets[u]++}}};function xm(d){let{min:e,max:t}=d.boundingBox;if(e.x!==-le/2||e.z!==-le/2||t.x!==le/2||t.z!==le/2)return;let o=d.getAttribute("position").array,s=d.index.array,i=Math.sqrt(o.length/3),r=i-1;if(!Number.isInteger(i)||!r||s.length!==6*r*r)return;let n=le/r;for(let a=0,l=0,h=0;a<i;a++){let c=Math.fround((a-r/2)*n);for(let f=0;f<i;f++,l++){if(o[3*l]!==Math.fround((f-r/2)*n)||o[3*l+2]!==c)return;if(!(f===r||a===r)){if(s[h]!==l||s[h+1]!==l+i||s[h+2]!==l+1||s[h+3]!==l+1||s[h+4]!==l+i||s[h+5]!==l+i+1)return;h+=6}}}return i}var Ka=class{surfaces=new Set;normal=new xo;support=new xo(0,1,0);floor=new xo(0,1,0);get walkable(){return this.floor.y>=pr}uphill(e,t){return-(e*this.floor.x+t*this.floor.z)/Math.max(this.floor.y,pr)}point=new xo;target;underfoot;triangle=0;cut=0;onBed=!0;bedHeight=0;bins=new WeakMap;beds=new Map;probe=new xo;planes=[];index(e){let t=e.mesh.geometry,o=this.bins.get(t);if(!o){let s=e.kind==="bed"?xm(t):void 0;s&&(o=this.beds.get(s)),o||(o=new Jc(t),s&&this.beds.set(s,o)),this.bins.set(t,o)}return o}changed(e){this.bins.delete(e.mesh.geometry)}cast(e,t,o,s){this.target=void 0;let i=o,r=s==="brush"||s==="hand";Qo.direction.copy(t);let n=Math.sign(t.x),a=Math.sign(t.z),l=go/Math.abs(t.x),h=go/Math.abs(t.z);for(let c of this.surfaces){if(s==="ground"&&c.kind!=="bed"||s==="wall"&&c.kind==="bed"||!r&&c.kind==="veil"||s!=="solid"&&s!=="hand"&&c.kind==="pool")continue;let f=c.mesh.geometry,u=f.boundingBox;Qo.origin.subVectors(e,c.mesh.position);let p=0;if(!u.containsPoint(Qo.origin)&&(!Qo.intersectBox(u,cs)||(p=cs.distanceTo(Qo.origin),p>=i)))continue;let m=this.index(c),v=f.getAttribute("position").array,b=f.index.array,y=f.getAttribute("ink")?.array,x=Qo.origin.x-u.min.x,g=Qo.origin.z-u.min.z,k=Math.max(0,Math.min(m.nx-1,Math.floor((x+p*t.x)/go))),w=Math.max(0,Math.min(m.nz-1,Math.floor((g+p*t.z)/go))),S=n?((k+(n>0?1:0))*go-x)/t.x:1/0,U=a?((w+(a>0?1:0))*go-g)/t.z:1/0;for(;p<i&&k>=0&&w>=0&&k<m.nx&&w<m.nz;){let G=w*m.nx+k;for(let C=m.offsets[G];C<m.offsets[G+1];C++){let T=m.triangles[C],N=b[T],Z=b[T+1],H=b[T+2];if(!r&&y){let oe=y[4*N];if(oe===7||oe<0&&!(s==="camera"&&oe===-21)||s==="wall"&&c.airy&&oe!==2)continue}if(No.fromArray(v,3*N),hs.fromArray(v,3*Z),fs.fromArray(v,3*H),!Qo.intersectTriangle(No,hs,fs,!1,cs))continue;let D=cs.distanceTo(Qo.origin);if(!(D>=i)&&!(r&&D<this.cut&&c.kind!=="bed"&&c.kind!=="veil")){if(i=D,t===mr){Kc.getNormal(No,hs,fs,ls),ls.y<0&&ls.negate(),Kc.getBarycoord(cs,No,hs,fs,Ha);let oe=f.getAttribute("normal").array;this.normal.copy(No.fromArray(oe,3*N)).multiplyScalar(Ha.x).addScaledVector(hs.fromArray(oe,3*Z),Ha.y).addScaledVector(fs.fromArray(oe,3*H),Ha.z).normalize()}else this.normal.crossVectors(hs.sub(No),fs.sub(No)).normalize();this.normal.dot(t)>0&&this.normal.negate(),this.target=c,this.triangle=T}}S<U?(p=S,S+=l,k+=n):(p=U,U+=h,w+=a)}}return this.point.copy(e).addScaledVector(t,i),i}plant(){this.underfoot=this.target,this.support.copy(this.normal),this.floor.copy(ls)}height(e,t,o,s=!1){if(this.probe.set(e,t+(s?.07:ur),o),this.cast(this.probe,mr,100,"solid"),this.target?this.plant():this.underfoot=void 0,this.onBed=this.target?.kind==="bed",this.onBed)return this.bedHeight=this.point.y,this.bedHeight;let i=this.target?this.point.y:-1/0;return this.probe.y=Math.max(48,t+8),this.cast(this.probe,mr,Math.max(100,this.probe.y+24),"ground"),this.bedHeight=this.target?this.point.y:t,this.onBed=this.bedHeight>=i,this.onBed&&this.target&&this.plant(),Math.max(i,this.bedHeight)}headroom(e,t){this.probe.set(e.x,e.y+.38,e.z);let o=dr-.38,s=this.cast(this.probe,ym,o+t,"wall");return this.target?Math.max(0,s-o):t}walls(e,t,o){let s=t?dr-Ya:dr,i=Ya+t,r=o?.07:ur,n=this.planes;n.length=0;e:for(let a of this.surfaces){if(a.kind==="bed"||a.kind==="veil"||a.kind==="pool")continue;let{geometry:l,position:h}=a.mesh,{min:c,max:f}=l.boundingBox,u=e.x-h.x,p=e.z-h.z,m=e.y-h.y;if(u+i<c.x||u-i>f.x||p+i<c.z||p-i>f.z||m+s<c.y||m+r>f.y)continue;let v=n.length,b=Ya,y=this.index(a),x=l.index.array,g=l.getAttribute("position").array,k=l.getAttribute("ink")?.array,w=Math.max(0,Math.floor((u-i-c.x)/go)),S=Math.min(y.nx-1,Math.floor((u+i-c.x)/go)),U=Math.max(0,Math.floor((p-i-c.z)/go)),G=Math.min(y.nz-1,Math.floor((p+i-c.z)/go));for(let C=U;C<=G;C++)for(let T=w;T<=S;T++){let N=C*y.nx+T;for(let Z=y.offsets[N];Z<y.offsets[N+1];Z++){let H=y.triangles[Z];if(k){let se=k[4*x[H]];if(se===7||se<0||a.airy&&se!==2)continue}let D=3*x[H],oe=3*x[H+1],ae=3*x[H+2];if(Math.max(g[D+1],g[oe+1],g[ae+1])<m+r||Math.min(g[D+1],g[oe+1],g[ae+1])>m+s)continue;No.set(g[D]-u,g[D+1]-m,g[D+2]-p),hs.set(g[oe]-u,g[oe+1]-m,g[oe+2]-p),fs.set(g[ae]-u,g[ae+1]-m,g[ae+2]-p);let ve=gm(r,s);if(ve>=i*i)continue;if(a.kind==="cast"||!o&&cs.y<=r+1e-8){Kc.getNormal(No,hs,fs,ls);let se=ls.dot(No);if(t&&a.kind==="cast"&&se>0||!o&&cs.y<=r+1e-8&&Math.abs(ls.y)>=pr&&se*ls.y<0)continue}if(!t)return!1;if(ve<1e-12){n.length=v;continue e}let ce=Math.sqrt(ve);b=Math.min(b,ce),n.push(cs.x/ce,cs.z/ce,ce)}}for(let C=v+2;C<n.length;C+=3)n[C]-=b}return!0}sweep(e,t,o,s){this.walls(e,Math.hypot(t,o),s);let i=this.planes;for(let r=0;i.length;r++){let n=1e-10,a=0,l=0;for(let h=0;h<i.length;h+=3){let c=i[h],f=i[h+1],u=t*c+o*f-i[h+2];u>n&&(n=u,a=c,l=f)}if(!a&&!l)break;if(r===3)return this.probe.set(0,0,0);t-=a*n,o-=l*n}return this.probe.set(t,0,o)}clearStep(e){if(this.probe.set(e.x,e.y+dr,e.z),this.cast(this.probe,mr,dr+.02,"solid"),this.target?.kind!=="bed"||Math.abs(this.point.y-e.y)>.02||ls.y<pr||!this.walls(e,0,!1))return!1;this.probe.set(e.x,e.y+.9,e.z);for(let t=0;t<5;t++)if(Qo.direction.set(t===1?1:t===2?-1:0,1,t===3?1:t===4?-1:0).normalize(),this.cast(this.probe,Qo.direction,100,"wall"),!this.target)return!0;return!1}tread(e,t,o,s){let i=this.floor,r=Ya/Math.hypot(i.x,i.z);return this.probe.set(e-i.x*r,s+ur,o-i.z*r),this.cast(this.probe,mr,ur,"solid"),this.target===this.underfoot&&this.point.y>=t&&ls.y>=pr}slide(e,t,o,s,i){for(let r=0;r<3;r++){if(t*t+o*o<1e-10)return this.height(e.x,e.y,e.z,s);let n=this.sweep(e,t,o,s);t=n.x,o=n.z;let a=e.x+t,l=e.z+o,h=this.height(a,e.y,l,s),c=h-e.y,f=s?i:ur;if(c<=1e-10||c<=f&&(this.walkable||!s&&this.tread(a,h,l,e.y)))return e.x=a,e.z=l,h;let u=this.floor,p=t*u.x+o*u.z;if(p>=0)break;let m=-p;!s&&this.onBed&&!this.walkable&&(m=Math.max(m,c*u.y));let v=m/(u.x*u.x+u.z*u.z);if(m>-2*p||t*t+o*o+p*v<0)break;t+=u.x*v,o+=u.z*v}return this.height(e.x,e.y,e.z,s)}};var wm=new $c(0,-1,0),du=[],km=["amber","crystal","ribbon","amber","ribbon","crystal"];function zm(d,e,t,o){for(let{mesh:s,vertex:i}of $l(d,e)){let r=e.surfaces[s].restPositions,n=3*i;if((r[n]-t)**2+(r[n+2]-o)**2<2.3**2)return!0}return!1}var Qc=[];for(let d=-3;d<=3;d++)for(let e=-3;e<=3;e++)d*d+e*e<=13&&Qc.push([d,e]);Qc.sort(([d,e],[t,o])=>d*d+e*e-t*t-o*o);function Mm(d,e,t,o){let s=d,i=d+ys,r=e,n=e+ys,a=!1,l=[];for(let h=t.length-1;h>=0;h--){let c=o[h],f=t[h];f.trough||!wi(c,s,i,r,n)||(f.kind==="pull"&&(s=Math.min(s,c.left),i=Math.max(i,c.right),r=Math.min(r,c.back),n=Math.max(n,c.front)),f.kind==="pour"&&(a=!0),l.push(f))}return a?l.reverse():null}var Za=class{constructor(e,t,o,s,i,r,n,a,l){this.opal=r;this.mineral=n;this.evening=a;this.prism=l;this.scene=e,this.journal=t,this.shell=o,this.sheet=s,this.veil=i,this.startWorker(t.land)}opal;mineral;evening;prism;origin=new $c;shore=new Ka;resonance=new Xa;cells=new Map;habitat;revision=0;probe=new $c;scene;journal;shell;sheet;veil;pending=[];worker;working;previewArea;onShape;fixtures=[];floats=new Set;currents=new Ua;startWorker({seed:e,kept:t}){if(typeof Worker>"u")return;let o;try{o=new Worker(new URL("./bank-worker.js",import.meta.url),{type:"module"})}catch(s){if(s instanceof DOMException&&s.name==="SecurityError")return;throw s}o.onmessage=({data:s})=>{s?(this.working.bank=s,this.working=void 0):this.worker=o,this.prepareBank()},o.onerror=o.onmessageerror=()=>{this.worker=this.working=void 0,o.terminate()},o.postMessage({seed:e,kept:t})}bedPlots(e,t){let o=e*le,s=t*le,i=le/2+Os;return this.plotsIn(o-i,o+i,s-i,s+i)}prepareBank(){if(!this.worker||this.working)return;let e=this.pending[0]?.bank?this.pending[1]:this.pending[0];if(!e||e.bank)return;let{i:t,j:o}=e,s=this.bedPlots(t,o).map(({x:i,y:r,z:n})=>({x:i,y:r,z:n}));this.working=e,this.worker.postMessage({i:t,j:o,plots:s})}plotsIn(e,t,o,s,i=0){let{collection:r}=this.journal;if(i>=r.plots.length)return du;let n,a=We(t),l=We(s);for(let h=We(o);h<=l;h++)for(let c=We(e);c<=a;c++)for(let f of r.plotsInCell(c,h))f.order<=i||f.x<e||f.x>t||f.z<o||f.z>s||(n??=[]).push(f);return n??du}laterPlots=e=>{let t=Number(e.afterPlot??0);if(e.trough){let{left:r,right:n,back:a,front:l}=Ss(e);return this.plotsIn(r-xt,n+xt,a-xt,l+xt,t)}let[o,,s]=e.points[0],i=e.radius+xt;return this.plotsIn(o-i,o+i,s-i,s+i,t)};surfacePlots(e,t,o){e.boundingBox||e.computeBoundingBox();let{min:s,max:i}=e.boundingBox;return this.plotsIn(t+s.x-xt,t+i.x+xt,o+s.z-xt,o+i.z+xt)}mount(e,t,o,s,i=s==="bed"?this.sheet:this.shell){if(s==="body"&&this.journal.collection.plots.length){let n=this.surfacePlots(e,t,o);n.length&&W1(e,this.journal.land,t,o,n)}let r=new $n(e,i,t,o,s,this.laterPlots);return r.mesh.position.set(t-this.origin.x,0,o-this.origin.z),s==="veil"&&(r.mesh.onBeforeRender=this.veil),s!=="cast"&&this.journal.strokes.length&&r.reshape(this.journal.strokes),s==="body"&&this.resonance.attach(e,t,o),this.shore.surfaces.add(r),this.scene.add(r.mesh),r}mineralBody(e,t,o,s){let i=this.mount(e,t,o,"body",this.mineral);return s&&(i.mesh.renderOrder=5,i.mesh.onBeforeRender=this.prism),i}remove(e){e.kind==="body"&&this.resonance.detach(e.mesh.geometry),this.shore.surfaces.delete(e),this.scene.remove(e.mesh);let t=e.mesh.geometry;e.kind==="bed"&&(t.setIndex(null),t.deleteAttribute("uv")),t.dispose()}raise(e,t,o,s,i){let r=new $n(e,i,t,o,s,this.laterPlots);return r.mesh.position.set(t-this.origin.x,0,o-this.origin.z),this.shore.surfaces.add(r),this.scene.add(r.mesh),r}load(e,t,o,s){let i=e*le,r=t*le,{seed:n,land:a,strokes:l}=this.journal,h=this.bedPlots(e,t),{site:c,pass:f,wood:u,perch:p,soil:m,bodies:v}=s?hu(s):cu(a,e,t,h),b={x:i,z:r,site:c,wood:u,perch:p,surfaces:[],casts:o??new Map},y=mt(e,t);this.cells.set(y,b);let x=j1(m),g=this.mount(x,i,r,"bed");Il(x,i,r,g.displaced?this.surfacePlots(x,i,r):h),b.surfaces.push(g);for(let{geometry:k,skin:w,buoy:S}of v)S&&eu(k,S),w==="mineral"?b.surfaces.push(this.mineralBody(k,i,r,c==="crystal")):b.surfaces.push(this.mount(k,i,r,w==="veil"?"veil":"body",w==="opal"||w==="evening"?this[w]:this.shell));if(!c&&!u&&(e||t)&&!this.journal.clearBanks.has(y)){let k=De(n^29029,e,t);if(f||k%4===0&&Math.abs(e)>=2&&!a.area(e,t).bank&&!a.area(e,t).core){let w=(S,U)=>Wt(a,S+i,U+r);for(let S=f&&t===1?1:0;S<(f?2:1);S++){let U=De(k,S,4),G=(8+(U&7)*.49)*(f?S?1:-1:U&8?1:-1),C=f?S?-7.3:7.3:(U>>>9&255)*.09-11.5,T=w(G,C);if(!f&&(Math.abs(w(G+.9,C)-T)>.57||Math.abs(w(G,C+.9)-T)>.57)||zm(a,b,G,C))continue;let N=f?km[(t+11)/2-S]:T<9?"amber":T<18?"ribbon":"crystal";b.surfaces.push(this.mineralBody(Of(N,U,G,T,C),i,r,N==="crystal"))}}}!o&&l.some(k=>k.kind==="pour")&&this.recast(b,l,l.map(Ss))}naturalGround(e,t){let o=Wt(this.journal.land,e,t),s=this.journal.collection.plotAt(e,t,xt);return s?o+(s.y-o)*jr(s,e,t):o}groundAt(e,t){let o=this.cells.get(mt(We(e),We(t)));if(!o)return this.naturalGround(e,t);let s=o.surfaces[0];return s.displaced?(this.probe.set(e-this.origin.x,Math.max(58,s.mesh.geometry.boundingBox.max.y+1),t-this.origin.z),this.shore.cast(this.probe,wm,this.probe.y+80,"ground"),this.shore.target?this.shore.point.y:this.naturalGround(e,t)):Fl(s.mesh.geometry.getAttribute("position").array,e-o.x,t-o.z)}afloat(e,t,o=this.groundAt(e,t)){let s=o;for(let i of this.floats)i.level>s&&i.holds(e,t)&&(s=i.level);return s}terrace(e){let t={left:e.x-Os,right:e.x+Os,back:e.z-Os,front:e.z+Os};for(let o=0;o<this.pending.length;o++){let{i:s,j:i}=this.pending[o];Math.abs(s*le-e.x)<=le/2+Os&&Math.abs(i*le-e.z)<=le/2+Os&&(this.pending[o]={i:s,j:i})}for(let o of this.cells.values())if(o.surfaces.some(s=>s.touches(t))){for(let s of o.surfaces)this.remove(s);this.load(o.x/le,o.z/le,o.casts)}this.revision++,this.onShape?.(t)}follow(e){let t=We(e.x),o=We(e.z);if(!this.cells.size||t*le!==this.origin.x||o*le!==this.origin.z){this.origin.set(t*le,0,o*le),this.pending.length=0;for(let[r,n]of this.cells){let a=t-n.x/le,l=o-n.z/le;if(!(a*a+l*l<=13)){for(let h of n.surfaces)this.remove(h);for(let h of n.casts.values())this.remove(h);this.cells.delete(r)}}for(let r of this.shore.surfaces)r.mesh.position.set(r.x-this.origin.x,0,r.z-this.origin.z);for(let[r,n]of Qc){let a=t+r,l=o+n;this.cells.has(mt(a,l))||(Math.max(Math.abs(r),Math.abs(n))<=2?this.load(a,l):this.pending.push({i:a,j:l}))}this.prepareBank();let i=this.cells.get(mt(t,o));this.habitat=i.site??(i.wood?"wood":void 0);return}let s=this.pending.shift();s&&(this.prepareBank(),this.load(s.i,s.j,void 0,s.bank))}recast(e,t,o,s){for(let i=e.z-le/2;i<e.z+le/2;i+=ys)for(let r=e.x-le/2;r<e.x+le/2;r+=ys){if(s&&!wi(s,r,r+ys,i,i+ys))continue;let n=mt(r,i),a=e.casts.get(n),l=Mm(r,i,t,o);if(a&&(this.remove(a),e.casts.delete(n)),!l)continue;let h=Kf(r,i,l);h&&e.casts.set(n,this.mount(h,r,i,"cast"))}}shape(e,t){this.revision++;let o=t?[...this.journal.strokes,e]:this.journal.strokes,s=e.trough?void 0:o.map(Ss),i=Ss(e),r=this.previewArea;this.previewArea=t?i:void 0;let n=r?{left:Math.min(i.left,r.left),right:Math.max(i.right,r.right),back:Math.min(i.back,r.back),front:Math.max(i.front,r.front)}:i;for(let a of this.cells.values()){if(e.kind!=="pour")for(let l of a.surfaces){if(e.trough&&l.kind!=="bed"||!l.touches(n))continue;let h=l.displaced;if(a.site==="drift"&&l.kind==="body"&&Ga(l),l.reshape(o),l.kind==="bed"&&(h||l.displaced)){let c=l.mesh.geometry;Il(c,a.x,a.z,this.surfacePlots(c,a.x,a.z))}this.shore.changed(l)}s&&wi(n,a.x-le/2,a.x+le/2,a.z-le/2,a.z+le/2)&&this.recast(a,o,s,n)}this.onShape?.(n,t?e:void 0)}rootedAt(e,t,o=0){return this.fixtures.some(s=>(s.x-e)**2+(s.z-t)**2<(s.r+o)**2)}hideBed(e){for(let t of this.cells.values())t.surfaces[0].mesh.visible=!e}};import{DepthTexture as Pm,DoubleSide as Tm,LessEqualCompare as Bm,LinearFilter as Fm,LinearMipmapLinearFilter as Im,Matrix4 as Lm,OrthographicCamera as Rm,ShaderMaterial as Cm,UnsignedIntType as qm,Vector3 as Dm,WebGLRenderTarget as Vm}from"../three/three.module.js";var pu=`uniform float uTime;
uniform vec4 uPetals;
uniform vec4 uGate;
uniform float uSplit;
uniform vec4 uTouchWorld, uImprint, uDrive;
uniform vec4 uFlight, uPulse, uFollower;
uniform vec2 uPulseInfo;
uniform vec4 uSkimPath[6];
uniform vec3 uWalker, uOrigin, uEye;
attribute vec4 ink;
#ifndef USE_UV1
attribute vec2 uv1;
#endif
varying vec4 vLayersA, vLayersB;
varying vec3 vPos;
varying vec3 vNormal;
varying vec2 vUv;
varying vec4 vInk;
varying float vEnergy;
varying vec4 vFilm;
vec4 portions(float code) {
return mod(floor(code/vec4(1.,64.,4096.,262144.)),64.);
}
void press(inout vec3 p, vec3 gap, vec3 axis, vec2 tow, float radius, float depth, float load) {
float len = length(gap);
float r = len/radius;
if (r>1.8) return;
float d = r-1.;
float lip = exp(-8.*d*d);
float core = exp(-3.25*r*r);
float h = (.88*lip-core)*depth*load;
float slope = (6.5*r*core-14.08*d*lip)*depth*load/radius;
vec3 grad = gap*(slope/max(len,.001));
vNormal -= dot(normal,axis)*(grad-normal*dot(normal,grad));
p += axis*h;
vFilm.xy += load*(tow*(.23*lip-.53*core)-gap.xz*(.39*lip+.46*core));
vFilm.z += h;
vFilm.w = max(vFilm.w,load*(core+.68*lip));
}
void bloom(inout vec3 p, vec3 gap) {
float d2 = dot(gap,gap);
if (d2>=7.84 || abs(gap.y)>=1.55) return;
float seal = (1.-smoothstep(.13,.49,abs(dot(gap,normal))))*(1.-smoothstep(1.,1.55,abs(gap.y)));
if (seal==0.) return;
float age = uPulseInfo.x;
float power = abs(uPulse.w);
float d = sqrt(d2);
vec3 radial = gap/max(.001,d);
float h, slope, wet;
if (uPulse.w<0.) {
float lift = smoothstep(0.,.085,age)*(1.-smoothstep(.11,.29,age));
float k = 5.8+25.*age;
float neck = .29*lift*exp(-k*d2);
float well = .079*exp(-2.6*d2);
float load = power*seal*(1.-smoothstep(.19,.57,age));
h = (neck-well)*load;
slope = (5.2*well-2.*k*neck)*d*load;
wet = power*seal*(1.-smoothstep(.15,.82,age))*exp(-2.45*d2);
vFilm.xy += gap.xz*wet*(.45+.86*lift);
} else {
float load = (.42+.58*power)*seal;
float roll = 1.-smoothstep(.06,.82,age);
float radius = .53+.39*power+age*(2.48-1.67*age);
float delta = d-radius;
float lip = exp(-7.6*delta*delta);
float well = exp(-3.6*d2);
float pressDown = 1.-smoothstep(.055,.42,age);
vec3 rib = vec3(4.2,1.8,2.4);
float cord = .16+.042*sin(dot(gap,rib));
float bank = cord*lip*roll;
float sink = .142*well*pressDown;
h = (bank-sink)*load;
slope = (-15.2*delta*bank+7.2*d*sink)*load;
vec3 grad = rib*(.042*cos(dot(gap,rib))*lip*roll*load);
vNormal -= normal.y*(grad-normal*dot(grad,normal));
wet = load*(1.-smoothstep(.27,1.59,age))*(.8*exp(-.91*d2)+.55*lip*roll);
vFilm.xy -= (gap.xz+.47*vec2(-gap.z,gap.x))*wet*.76;
}
vec3 grad = radial*slope;
vNormal -= normal.y*(grad-normal*dot(grad,normal));
p.y += h;
vFilm.z += h;
vFilm.w = max(vFilm.w,wet);
}
void skim(inout vec3 p, vec3 anchor) {
vec3 gap = anchor-uSkimPath[0].xyz;
float best = dot(gap,gap);
if (best>30.25) return;
float fade = 1.-smoothstep(3.7,5.5,sqrt(best));
float load = uSkimPath[0].w;
vec2 tow = uDrive.xy;
for (int i=1; i<6; ++i) {
vec4 a = uSkimPath[i-1], b = uSkimPath[i];
if (b.w<=0.) break;
vec3 delta = b.xyz-a.xyz;
vec3 q = anchor-a.xyz;
float along = clamp(dot(q,delta)/max(.00001,dot(delta,delta)),0.,1.);
q -= delta*along;
float dist2 = dot(q,q);
if (dist2<=best) {
gap = q;
best = dist2;
load = mix(a.w,b.w,along);
tow = -delta.xz*inversesqrt(max(.00001,dot(delta,delta)));
}
}
fade *= 1.-smoothstep(.12,.36,abs(dot(gap,normal)));
float twist = dot(gap.xz,vec2(-tow.y,tow.x));
float width = .5+.17*load+.07*sin(4.*twist+dot(anchor.xz,vec2(1.963495,2.552544)));
press(p,gap,vec3(0.,1.,0.),tow,width,.146,load*fade);
}
vec3 flex(vec3 anchor, float u, float touch) {
vec3 shift = vec3(0.);
if (uPulse.w!=0.) {
vec3 gap = anchor-uPulse.xyz;
float d2 = dot(gap,gap);
if (d2<18.) {
float d = sqrt(d2);
float age = uPulseInfo.x-.137*d-.171*u*u;
if (age>0.) {
float load = uPulse.w>0. ? uPulse.w : .41*uPulse.w;
float ring = load*(1.-smoothstep(1.1,4.2,d))*sin(10.9*age)
* exp(-3.45*age)*(1.-smoothstep(.69,.84,age));
shift.xz = .64*ring*gap.xz*inversesqrt(.11+dot(gap.xz,gap.xz));
shift.y = -.31*ring;
}
}
}
if (uTouchWorld.w>.001 && touch<2.8) {
vec2 gap = anchor.xz-uTouchWorld.xz;
float grip = uTouchWorld.w;
float turn = 1.12*uTime-1.87*touch-2.48*u;
float curl = .79+.21*sin(turn);
float unwind = sin(8.3*(1.-grip)-1.7*u);
float falloff = grip*(1.-smoothstep(.23,2.8,touch));
shift.xz += falloff*(vec2(gap.y,-gap.x)*(.22*curl+.18*unwind)-.063*gap);
shift.y += falloff*(.16*curl-.095*unwind);
}
return shift;
}
void main() {
vec3 p = (modelMatrix*vec4(position,1.)).xyz;
vec3 anchor = p;
vNormal = normal;
vFilm = vec4(0.);
float t = uTime;
float phase = ink.y;
float kind = abs(ink.x);
bool shoot = ink.x<0.;
float u = uv.x;
float touch = distance(p,uTouchWorld.xyz);
float local = (1.-smoothstep(.12,2.36,touch))*uTouchWorld.w;
vec3 body = anchor-uWalker;
float passing = 0., release = 0., pin = 0.;
vec2 part = vec2(0.);
if (dot(body,body)<25.) {
float y = body.y-.73+.19*uDrive.w;
float level = (1.-smoothstep(.59,1.35,abs(y)))*smoothstep(.01,.38,body.y);
level *= 1.-.71*uFlight.x;
float d = length(body.xz);
float rush = smoothstep(.04,.84,length(uFollower.xy));
vec2 fast = body.xz-uFollower.xy;
vec2 slow = body.xz-uFollower.zw;
float first = 1.-smoothstep(.15,1.69,d);
float second = 1.-smoothstep(.12,1.7,length(fast));
float last = 1.-smoothstep(.21,1.86,length(slow));
passing = first*level;
release = level*rush*(1.-first)*max(second,last);
vec2 away = body.xz*inversesqrt(.105+dot(body.xz,body.xz));
float gather = (1.-smoothstep(.84,2.28,d))*(1.-first);
part = away*level*(first*(.86+.36*rush)-.32*gather);
part += level*rush*(.73*second*fast-.48*last*slow-.17*second*uFollower.xy);
if (shoot || kind==1.) {
float tip = u*u;
vec2 q = mix(fast,slow,.77*tip);
float lag = smoothstep(.08,.78,length(uFollower.zw))*(1.-smoothstep(.23,1.63,length(q)));
vec2 wave = q*.68-.29*uFollower.xy+.18*uFollower.zw;
part += level*tip*(wave*lag-.26*rush*second*fast);
}
pin = (1.-smoothstep(.19,.97,d))*(1.-smoothstep(.08,.56,abs(body.y)))*(1.-uFlight.x);
local = max(local,max(.71*passing,.55*release));
}
float energy = local;
if (shoot && kind==26.) {
float wind=t*(.085+.915*uResMotion);
if (ink.z<.5) {
float q=fract(.29*wind+phase);
float bead=smoothstep(0.,.12,min(q,1.-q));
p.y=ink.w+(p.y-ink.w)*bead+.7-1.4*q;
} else {
p+=vec3(.32*sin(.57*wind+phase),.48*cos(.81*wind+phase),.21*sin(.73*wind-phase));
}
} else if (shoot) {
float bend = u*u*(2.-u);
if (kind==2.) bend = 2.7*bend*(1.-u);
float current = .84*t-dot(position.xz,vec2(.47,.32))-u*1.83;
float flutter = sin(1.81*t+phase-3.5*u);
vec3 flow = flex(anchor,u,touch);
flow.xz += vec2(.115*sin(current)+.039*flutter,.073*cos(current*.83+.4*phase));
flow.xz += .71*part;
flow.y += .032*flutter-.16*passing+.072*release;
flow *= inversesqrt(1.+dot(flow,flow));
flow.y -= .33*dot(flow.xz,flow.xz);
p += bend*flow;
vNormal.y -= dot(normal,flow)*u*(4.-3.*u)*(kind==2. ? 0. : .7);
vFilm.xy -= .35*bend*flow.xz;
energy = max(local,.7*bend*length(flow));
} else if (kind < .5) {
float ease = smoothstep(.0,1.7,p.y)*ink.z;
float curl=position.z*1.46+position.x*.82+u*6.-.52*t;
float swell=-t*.37+12.*u+phase+1.03*position.z;
float w=sin(curl);
p += normal*ease*(.044*w+.078*sin(swell));
vec3 grad=.044*cos(curl)*vec3(.82,0.,1.46);
grad.z+=.08034*cos(swell);
vNormal-=ease*(grad-normal*dot(grad,normal));
p.x += ease*u*.15*sin(t*.41+u*4.);
p.y += ease*(.133*sin(u*6.6+.48*t)+.035*w);
p += normal*ease*(.087*release-.06*passing);
} else if (kind < 1.5) {
float sway = sin(phase*.8+t*.57+dot(position.xz,vec2(.45,.33))-1.43*u);
float breath = .45+.55*sin(t*.62+phase*.71-u*1.62);
float spread = uPetals[int(ink.w)] * step(.8,ink.z);
spread = max(spread,local);
float bend = u*u*ink.z;
if (ink.z>1.) bend *= sin(3.14159265*u);
p.y += (.19*sway+.23*breath+spread*(.48+.53*u)-.57*release)*bend;
p.z += (.24*breath+spread*.52)*bend;
p.x += sin(t*.41+phase+u*.67)*bend*.14;
vec3 flow = flex(anchor,u,touch);
p += bend*flow;
p.xz += part*(.74*min(u*u,bend*2.));
vFilm.xy -= .42*bend*flow.xz;
energy = max(spread,bend*length(flow));
} else if (kind < 3.5) {
energy = max(local,uPetals[int(ink.w)]*(1.-smoothstep(.35,2.5,p.y)));
p.y += .045*energy*(1.-smoothstep(0.,.9,p.y));
} else if (kind < 4.5) {
float middle = smoothstep(0.,.4,u)*(1.-smoothstep(.63,1.,u));
float top = smoothstep(.012,.32,u);
float reach = mix(uGate.y,uGate.z,smoothstep(.27,.77,u));
float side = ink.z < uSplit ? -1. : 1.;
float gap = 1.28+.2*sin(3.1*u);
float run = max(0.,side*(ink.z-uGate.x));
float sweep = uGate.x-ink.z+side*sqrt(run*run+gap*gap);
p.x += top*reach*sweep;
p.x += (.048*sin(phase*.73+u*9.-t*1.04)+.074*sin(p.z*2.+t*.67))*middle;
p.z += (.049*sin(t+phase+u*5.63)+.21*reach*cos(phase*.31)+.41*part.y)*middle;
vec2 hero=uWalker.xz+uOrigin.xz;
vec2 eye=uEye.xz+uOrigin.xz;
if ((eye.y+3.12)*(hero.y+3.12)<0. && abs(eye.y-hero.y)>.1) {
float opening=mix(hero.x,eye.x,(-3.12-hero.y)/(eye.y-hero.y));
float away=ink.z-opening;
p.x += top*(1.-reach)*sign(away)*.87*(1.-smoothstep(.0,1.9,abs(away)));
}
float surge = pow(.5+.5*cos(17.4*u-3.2*t+phase),9.);
p += normal*(ink.w*(.43*surge+.12*sin(u*45.-t*5.7))*middle);
energy = max(local,reach);
} else if (kind>6.5 && kind<7.5) {
float belly=sin(3.14159265*u);
float fall=sin(22.*u-3.7*t+phase);
p.xz += vec2(.073*sin(.91*t+u*4.+phase),.051*cos(t+u*7.3+phase))*belly;
p += normal*belly*(fall*.016+local*.085);
p.xz += (part*1.06+.62*flex(anchor,u,touch).xz)*belly;
}
bool solid = !shoot && kind!=4. && kind!=7.;
if (solid && (kind<.5 || kind>1.5)) {
p.xz += part*(kind>2.5 && kind<3.5 ? .37 : .19);
p.y += .076*release-.044*passing;
}
vFilm.xy -= part*.36;
vFilm.w = max(.53*passing,.45*release);
if (solid) p = mix(p,anchor,pin);
if (uTouchWorld.w>.001 && touch<1.47) {
vec3 gap = anchor-uTouchWorld.xyz;
float grip = uTouchWorld.w*(2.-uTouchWorld.w);
if (shoot) grip *= smoothstep(0.,.38,u);
else if (solid) grip *= 1.-pin;
float cling = grip*(1.-smoothstep(.12,1.47,touch));
vec3 tangent = gap-normal*dot(gap,normal);
vec3 shear = cling*(.29*tangent+(.19+.08*sin(t*2.4-4.*touch))*cross(normal,gap));
p -= shear;
vFilm.xy += shear.xz+vec2(.23,-.54)*shear.y;
press(p,gap,normal,vec2(0.),.49+.14*grip,.129,grip);
}
if (solid) {
bool jump = uPulseInfo.y<.5 && uPulse.w!=0.;
if (jump) bloom(p,anchor-uPulse.xyz);
if (uImprint.w<.99 && uDrive.w<1.) {
float load = (1.-smoothstep(.06,.99,uImprint.w))*(1.-uDrive.w)*(1.-uFlight.x);
if (jump) load *= smoothstep(.04,.35,distance(uImprint.xyz,uPulse.xyz));
vec3 gap = anchor-uImprint.xyz;
load *= 1.-smoothstep(.13,.38,abs(dot(gap,normal)));
press(p,gap,vec3(0.,1.,0.),uDrive.xy*(.39+.42*uDrive.z),
.433+.108*uDrive.z+.19*uImprint.w,.118,load);
}
if (uSkimPath[0].w>0.) skim(p,anchor);
if (vFilm.z<-.04 && pin>0.) {
float fill = pin*(-.04-vFilm.z);
p.y += fill;
vFilm.z += fill;
vNormal = mix(vNormal,normal,pin);
}
}
vFilm.w = min(1.,vFilm.w);
energy = max(energy,.71*vFilm.w);
resonate(p,vNormal,energy,anchor,ink,uv,pin);
vInk = vec4(kind,ink.yzw);
vPos = p;
vUv = uv;
vLayersA = vLayersB = vec4(0.);
if (kind==8.) {
vUv = anchor.xz+uv;
vec4 a = portions(uv1.x), b = portions(uv1.y);
float total = max(1.,dot(a+b,vec4(1.)));
vLayersA = a/total;
vLayersB = b/total;
}
vEnergy = energy;
gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
}
`;var mu=`uniform float uResCount;
uniform vec4 uResBounds;
uniform vec4 uResWave[3];
uniform vec3 uResParams[3];
uniform float uResMotion;
uniform vec4 uPluck;
void resonate(inout vec3 p, inout vec3 n, inout float energy, vec3 anchor, vec4 inkData, vec2 surfaceUV, float pin) {
if (inkData.x==7. && uPluck.y<1.25 && abs(inkData.y-uPluck.x)<.0001) {
float bell = sin(3.14159265*surfaceUV.x);
float env = uPluck.z*exp(-3.1*uPluck.y);
float travel = sin(29.*uPluck.y+1.6*bell)*bell;
float lift = surfaceUV.x-.94+uPluck.y*2.1;
float glint = exp(-91.*lift*lift);
float dir = uPluck.w<0. ? -1. : 1.;
p.xz += vec2(cos(inkData.w),sin(inkData.w))*(dir*.31*travel*env*uResMotion);
p += n*(.052*bell*glint*uPluck.z*uResMotion);
energy = max(energy,min(1.,env*(.45+.52*bell)+glint*.91*uPluck.z)*(.62+.38*uResMotion));
}
if (uResCount < 0.5) return;
vec3 bGap = anchor - uResBounds.xyz;
if (dot(bGap, bGap) > uResBounds.w) return;
float kind = abs(inkData.x);
if ((kind > 7.5 && inkData.x>=0.) || (kind > 4.5 && kind < 6.5)) return;
bool shoot = inkData.x < 0.;
bool isPetal = !shoot && kind > 0.5 && kind < 1.5;
bool isStem = !shoot && kind > 1.5 && kind < 2.5;
bool isNectar = !shoot && kind > 2.5 && kind < 3.5;
bool isVeil = !shoot && kind > 3.5 && kind < 4.5;
bool isString = !shoot && kind > 6.5 && kind < 7.5;
bool isShortShoot = shoot && kind > 1.5 && kind < 2.5;
bool solid = !shoot && !isVeil && !isString;
float u = surfaceUV.x;
float v = surfaceUV.y;
float phase = inkData.y;
float motion = uResMotion;
float bend = 0.;
if (shoot) {
bend = u * u * (2. - u);
if (isShortShoot) bend = 2.7 * bend * (1. - u);
} else if (isPetal) {
bend = u * u * min(inkData.z, 1.15);
if (inkData.z > 1.) bend *= sin(3.14159265 * u);
} else if (isString) {
bend = sin(3.14159265 * u);
} else if (isNectar) {
bend = 0.25 + 0.55 * smoothstep(0., 0.85, anchor.y);
} else if (isStem) {
bend = 0.14 * smoothstep(0.05, 0.9, u);
} else if (isVeil) {
bend = 0.45 * smoothstep(0., 0.35, u) * (1. - smoothstep(0.68, 1., u));
}
float uLag = isString ? 0.08 * abs(u - 0.5)
: (isPetal || shoot) ? 0.16 * u
: isStem ? 0.18 * u
: 0.04 * u;
float veinOffset = 0.02 * sin(phase * 1.7 + v * 6.2831853);
float kindGain = isString ? 0.86
: isNectar ? 0.72
: isPetal ? 0.66
: shoot ? 0.62
: isStem ? 0.54
: kind < 0.5 ? 0.24
: 0.36;
float resEnergy = 0.;
vec3 resShift = vec3(0.);
vec2 resTilt = vec2(0.);
for (int i = 0; i < 3; ++i) {
if (float(i) >= uResCount) break;
vec4 w = uResWave[i];
vec3 par = uResParams[i];
vec3 gap = anchor - w.xyz;
float dist2 = dot(gap, gap);
float maxR = par.y;
if (dist2 >= maxR * maxR) continue;
float dist = sqrt(dist2);
float speed = max(0.5, par.z);
float age = w.w - dist / speed - uLag;
if (age <= 0. || age >= 1.35) continue;
float reach = 1. - smoothstep(maxR * 0.45, maxR, dist);
float attack = smoothstep(0., 0.085, age);
float decay = exp(-3.1 * age);
float fade = 1. - smoothstep(0.95, 1.35, age);
float env = par.x * reach * attack * decay * fade;
float kink = 0.;
if (isPetal || shoot || isStem) {
float kd = u - clamp(age * 1.45, 0., 1.15) + veinOffset;
kink = exp(-kd * kd * 26.) * (0.45 + 0.55 * sin(3.14159265 * clamp(u, 0., 1.)));
} else if (isString) {
float sd = (1. - abs(2. * u - 1.)) - clamp(1. - age * 1.6, 0., 1.);
kink = exp(-sd * sd * 18.);
} else if (isNectar) {
float nd = age - 0.16;
kink = exp(-nd * nd * 32.);
}
resEnergy = max(resEnergy, env * kindGain * (0.62 + 0.68 * kink));
if (motion > 0.001 && bend > 0.001) {
vec2 dirXZ = gap.xz * inversesqrt(0.16 + dot(gap.xz, gap.xz));
if (isString) {
float osc = sin(22. * age + phase * 0.4) * exp(-2.4 * age);
float pluck = 0.21 * par.x * reach * attack * osc * fade * bend;
resShift += n * (pluck * 0.72);
resShift.xz += dirXZ * (pluck * 0.48);
resTilt += dirXZ * (pluck * 0.16);
} else {
float flexWave = sin(7.8 * age - 1.15 * u) * exp(-2.1 * age);
float amp = par.x * reach * attack * fade * bend;
float lift = isPetal ? 0.29 * amp * (0.45 + 0.55 * kink) * exp(-1.8 * age)
: shoot ? 0.18 * amp * (flexWave + 0.35 * kink)
: isNectar ? 0.12 * amp * sin(10.5 * age)
: 0.06 * amp * flexWave;
resShift.xz += dirXZ * (0.34 * amp * flexWave);
resShift.y += lift;
resShift += n * (0.042 * amp * kink * (isPetal ? 1. : 0.65));
resTilt += dirXZ * (0.14 * amp * kink);
}
}
}
if (resEnergy <= 0.001 && dot(resShift, resShift) <= 0.000001) return;
if (motion > 0.001) {
float lock = solid ? (1. - pin) : 1.;
float sLen2 = dot(resShift, resShift);
if (sLen2 > 0.36) resShift *= inversesqrt(sLen2) * 0.6;
p += resShift * lock;
vec3 nt = n + vec3(resTilt.x, 0., resTilt.y) * lock;
float nl2 = dot(nt, nt);
if (nl2 > 1e-6) n = nt * inversesqrt(nl2);
}
float eScale = motion > 0.001 ? 1. : 0.42;
resEnergy = min(0.76, resEnergy * eScale);
energy = max(energy, resEnergy + 0.14 * resEnergy * max(0., 1. - energy));
}
`;var e1=mu+`
`+pu,bu=new Dm(-.3,.386,-.875).normalize(),vu=bu.clone().multiplyScalar(35),Ja=class{eye=new Rm(-16,16,16,-16,.1,69);depth;relief;uniforms;constructor(e,t){let o=new Pm(e,e,qm);o.compareFunction=Bm,o.minFilter=o.magFilter=Fm,this.depth=new Vm(e,e,{depthTexture:o,minFilter:Im,generateMipmaps:!0}),this.eye.position.copy(vu),this.eye.lookAt(0,0,0),this.eye.layers.set(1),this.eye.updateMatrixWorld();let s=new Lm().multiplyMatrices(this.eye.projectionMatrix,this.eye.matrixWorldInverse);this.uniforms={uSunDepth:{value:o},uSunFilter:{value:this.depth.texture},uSunMatrix:{value:s},uShadowTexel:{value:1/e},SUN:{value:bu}},this.relief=new Cm({vertexShader:e1,uniforms:t,side:Tm,fragmentShader:`varying vec4 vInk;
        varying vec2 vUv;
        void main() {
          float kind=vInk.x;
          vec2 filterDye=vec2(0.);
          if (kind==1.) filterDye=vec2(.51,.105)*smoothstep(.09,.82,vUv.x);
          if (kind==4.) filterDye=vec2(.14,.47);
          if (kind==13.) filterDye=mix(vec2(.07,.67),vec2(.53,.38),clamp(vInk.z,0.,1.));
          if (kind==15. || kind==27.) filterDye=vec2(.77,.034);
          if (kind==21.) filterDye=vec2(.018,.73)*(.61+.39*vUv.x);
          if (kind==24.) filterDye=vec2(.28,.31);
          gl_FragColor=vec4(1.,gl_FragCoord.z,filterDye.x,1.-filterDye.y);
        }`})}release(){this.depth.dispose()}cast(e,t,o){let{eye:s,uniforms:i}=this,r=i.uShadowTexel.value*32;s.position.copy(o).add(vu),s.position.y+=1,s.updateMatrixWorld();let n=s.matrixWorldInverse.elements,a=s.projectionMatrix.elements;a[12]=(Math.round(n[12]/r)*r-n[12])*a[0],a[13]=(Math.round(n[13]/r)*r-n[13])*a[5],i.uSunMatrix.value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),e.setRenderTarget(this.depth),t.overrideMaterial=this.relief;try{e.render(t,s)}finally{t.overrideMaterial=null}}};import{MathUtils as a3,PerspectiveCamera as l3,Raycaster as c3,Vector2 as h3,Vector3 as Lo,Vector4 as gn}from"../three/three.module.js";var $a=class{ready=Promise.resolve();constructor(e){}field(e){}touch(...e){}play(...e){}};var Um={bells:{calls:["bell","bird","stream"],pitch:1.08,cutoff:6200,gap:5.2},pearl:{calls:["pearl","stream","bell"],pitch:.93,cutoff:4800,gap:6.8},lantern:{calls:["lamp","bird","bell"],pitch:.87,cutoff:3700,gap:8.1},crystal:{calls:["bell","pearl","bird"],pitch:1.16,cutoff:7600,gap:7.3},ribbon:{calls:["stream","bell","lamp"],pitch:1.03,cutoff:5100,gap:5.7},amber:{calls:["lamp","pearl","stream"],pitch:.96,cutoff:3200,gap:7.7},drift:{calls:["bird","lamp","pearl"],pitch:1.06,cutoff:5500,gap:9.3},grotto:{calls:["pearl","bell","stream"],pitch:.82,cutoff:2150,gap:8.7},wood:{calls:["bird","stream","lamp"],pitch:.98,cutoff:6800,gap:6.3},bay:{calls:["stream","pearl","bird"],pitch:1,cutoff:4600,gap:7.1}},Em={bell:.18,pearl:.17,lamp:.19,bird:.135,stream:.14},Qa=class{constructor(e,t){this.takes=t;let o=e.context;this.level=o.createGain(),this.color=o.createBiquadFilter(),this.color.Q.value=-4;let s=o.createStereoPanner();this.pan=s.pan,this.level.connect(this.color).connect(s).connect(e)}takes;level;color;pan;habitat;listening=!1;waterNext=!1;source;index=0;end=0;next=0;hasSpace(e,t){return e>this.end+.75&&e+t<this.next-.5}update(e,t){let o=t.habitat??"bay",s=this.level.gain;if(this.habitat!==o){if(this.source&&e<this.end){let b=s.value;s.cancelScheduledValues(e),s.setValueAtTime(b,e),this.end=Math.min(this.end,e+.82),s.linearRampToValueAtTime(0,this.end),this.source.stop(this.end)}this.source=void 0,this.habitat=o,this.index=0,this.next=e+1.5+Math.random()}if(this.listening!==!!t.rest&&(this.listening=!!t.rest,this.waterNext=this.listening,this.listening&&(this.next=Math.max(this.end+.43,Math.min(this.next,e+.78)))),e<this.next)return;let i=Um[o],r=this.waterNext?"stream":i.calls[this.index],n=this.takes.field(r);if(this.waterNext){this.waterNext=!1;let b=i.calls.indexOf("bird");this.index=b>=0?b:0}else this.index=(this.index+(Math.random()<.5?1:2))%i.calls.length;if(!n){this.next=e+1;return}let a=r==="stream",l=this.level.context.createBufferSource();l.buffer=n;let h=(r==="bird"?1:i.pitch)*(.93+.14*Math.random());l.playbackRate.value=h;let c=n.duration*(a?.69+.3*Math.random():1),f=a?(n.duration-c)*Math.random():0,u=c/h;this.end=e+u,this.next=this.end+i.gap*(this.listening?.67:1)*(.74+.63*Math.random());let p=(Math.random()<.5?-1:1)*(.27+.36*Math.random()),m=a?.48*p+.4*t.falls*t.pan:p;this.pan.cancelScheduledValues(e),this.pan.setValueAtTime(m,e),this.pan.linearRampToValueAtTime(m+(Math.random()-.5)*(a?.54:.16),this.end),this.color.frequency.value=i.cutoff*(1-.28*t.canopy+.1*t.opening);let v=Em[r]*(.78+.22*Math.random())*(a?1-.52*t.falls:1);s.setValueAtTime(0,e),s.linearRampToValueAtTime(v,e+(a?u*.29:.012)),s.setValueAtTime(v,this.end-(a?u*.36:.07)),s.linearRampToValueAtTime(0,this.end),l.connect(this.level),l.start(e,f,c),this.source=l}};var Gm=[1.25,1.5,2,2.25],Wm={step:.09,lift:.12,land:.12,skim:.21,stroke:.16,drop:.18,melt:.24,release:.12,undo:.085,redo:.085,select:.063,bloom:.38,gate:.65,pearl:.11,button:.046,slide:.24,pluck:.1,root:.16,nectar:.76,sip:.54,pet:.35},Fo=(d,e)=>d+Math.random()*(e-d),el=class{constructor(e,t,o,s){this.ctx=e;this.score=t;this.ambience=s;this.glaze=e.createPeriodicWave(new Float32Array(4),new Float32Array([0,1,.21,.072])),this.petal=e.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.052,.26,.024,.093])),this.noise=e.createBuffer(1,3*22050,22050);let i=this.noise.getChannelData(0);for(let n=0;n<i.length;n++)i[n]=Fo(-1,1);this.close=e.createGain(),this.close.connect(o),this.takes=new $a(this.close),this.nature=new Qa(s,this.takes),this.reflected=e.createGain(),this.reflected.gain.value=.135;let r=e.createBiquadFilter();r.frequency.value=2300,this.close.connect(r).connect(this.reflected);for(let n of[-1,1]){let a=e.createDelay(.2);a.delayTime.value=n===1?.127:.073;let l=e.createStereoPanner();l.pan.value=n*.64,this.reflected.connect(a).connect(l).connect(o)}for(let n=0;n<4;n++){let a=e.createBufferSource();a.buffer=this.noise,a.loop=!0,a.playbackRate.value=.67+n*.103;let l=e.createBiquadFilter();l.type="bandpass",l.Q.value=n<2?.62:1.04;let h=e.createGain();h.gain.value=0;let c=e.createStereoPanner();a.connect(l).connect(h).connect(c).connect(n<2?s:o),a.start(0,Fo(0,3)),this.streams.push({level:h.gain,cutoff:l.frequency,pan:c.pan})}}ctx;score;ambience;noise;glaze;petal;close;takes;nature;get ready(){return this.takes.ready}reflected;streams=[];next={};last=0;credits=8;nextAir=0;nextBead=0;bead=0;depth=0;update(e,t){let{canopy:o,falls:s,opening:i,pan:r,slide:n,run:a,stirring:l}=t;this.depth=o*(1-i),this.reflected.gain.setTargetAtTime(.083+.143*this.depth,e,.22);for(let h=0;h<4;h++){let c=this.streams[h],f=h%2===1,u=Math.sin(e*(f?.69:.43)+h*2),p=n*(1+.21*Math.sin(22*e+h)+.13*Math.sin(37*e)),m=h<2?s*(f?.057:.092)*(1+.16*u):(.05*l+.04*a)*(1+.27*u)+(f?.073:.17)*p,v=(f?1510:542)*(1+.17*u-.42*this.depth),b=h<2?v:(v+410*a+260*l)*(1-n)+n*((f?850:237)+93*p);c.level.setTargetAtTime(m,e,h<2?.21:.073),c.pan.setTargetAtTime((f?1:-1)*.29+(h<2?.69*r:.09*u),e,.09),c.cutoff.setTargetAtTime(b,e,.091)}if(this.nature.update(e,t),e>=this.nextAir&&this.nature.hasSpace(e,3.7)){let h=Fo(-.8,.8),c=.023+.013*o+.007*i,f=this.score.pitch(e,this.depth>.45?2:4);this.ring(e,f*.991,f,.52,c,3.3,h,.38,this.petal,this.ambience),this.ring(e+.19,f*1.991,f*2,.72,c*.37,2.1,-h,.51,this.glaze,this.ambience),this.nextAir=e+Fo(9,17)-1.6*o}if(s>.1&&e>=this.nextBead){let h=this.score.pitch(e,3+Math.floor(Fo(0,3)));this.ring(e,h*.76,h*2,.054,.046*s,.43,r*.74+Fo(-.23,.23),.009,this.glaze,this.ambience),this.nextBead=e+Fo(1.12,3.26)/(.5+s)}}envelope(e,t,o,s,i,r){let n=this.ctx.createGain();if(n.gain.setValueAtTime(0,t),n.gain.linearRampToValueAtTime(o,t+s),n.gain.exponentialRampToValueAtTime(o*.001,t+s+i),r){let a=this.ctx.createStereoPanner();a.pan.value=Math.max(-1,Math.min(1,r)),n.connect(a).connect(e)}else n.connect(e);return n}ring(e,t,o,s,i,r,n,a=.005,l=this.glaze,h=this.close){let c=this.ctx.createOscillator();c.setPeriodicWave(l),c.frequency.setValueAtTime(t,e),c.frequency.exponentialRampToValueAtTime(o,e+s),c.connect(this.envelope(h,e,i,a,r,n)),c.start(e),c.stop(e+a+r)}brush(e,t,o,s,i,r,n=.006){let a=this.ctx.createBufferSource();a.buffer=this.noise;let l=this.ctx.createBiquadFilter();l.type="bandpass",l.Q.value=1.23+.4*this.depth,l.frequency.setValueAtTime(t,e),l.frequency.exponentialRampToValueAtTime(o,e+n+i*.42),a.connect(l).connect(this.envelope(this.close,e,s,n,i,r)),a.start(e,Fo(0,1.5)),a.stop(e+n+i)}chime(e,t,o){let s=this.ctx.currentTime,i=e<4?this.score.pitch(s,e+2):this.score.pitch(s,5)*Gm[e-4],r=.082*t;t>.54&&this.takes.play("plip",.108*t,o,1.18+.07*e),this.ring(s,i*.965,i,.035,r,1.91,o,.016,this.petal),this.ring(s+.026,i*2.04,i*2.001,.083,r*.42,1.26,o*.81,.034),this.brush(s,1850,830,.14*t,.33,o,.008)}harvest(e){let t=this.ctx.currentTime,o=this.score.pitch(t,1);this.takes.touch("plant",t,.28,-.08,.88+.045*e),this.takes.play("tread",.22,-.08,.79),this.takes.play("plip",.32,.11,.94+e*.055),this.ring(t,o*1.54,o*.47,.116,.191,.48,0,.011),this.brush(t,1760,246,.32,.32,.1,.007),this.brush(t+.086,450,3150,.156,.57,-.17,.142);for(let s=0;s<3+e;s++){let i=t+.081+s*.091+.003*s*s,r=this.score.pitch(t,2+s%4)*(s<3?1:2),n=Math.sin(s*2.47-.62)*.38,a=.132/(1+s*.23);this.ring(i,r*.76,r,.034,a,1.56,n,.013,this.petal),this.ring(i+.019,r*2.039,r*2.002,.064,a*.37,.98,-n,.024)}this.ring(t+.32,o*1.976,o*2,.19,.079,2.49,0,.094,this.glaze)}crossing(e,t){let o=this.ctx.currentTime,s=this.score.pitch(o,2);if(t){this.ring(o,s*.96,s,.064,.057,.84,e?.16:-.16,.041);return}this.takes.play(e?"petal":"veil",.29,0,e?.87:.75);for(let i=0;i<4;i++){let r=o+i*.148,n=(i%2?1:-1)*(e?.23+.14*i:.72-.15*i),a=this.score.pitch(o,e?5-i:2+i);this.brush(r,e?1400:217,e?170:1830,.26,.69,n,.15),this.ring(r,a*(e?1.62:.5),a,.216,.075,1.43,n,.13,this.petal)}this.ring(o,s*(e?.95:.29),s*.5,.58,.12,1.55,0,.16)}play(e,t,o){let s=this.ctx.currentTime;if(!(t>0)||s<(this.next[e]??0)||(this.credits=Math.min(8,this.credits+(s-this.last)*18),this.last=s,this.credits<1))return;this.credits--,this.next[e]=s+Wm[e];let i=Math.sqrt(Math.min(1.7,t)),r=this.score.pitch(s,2+Math.floor(Fo(0,3))),n=Math.max(-1,Math.min(1,o));switch(e){case"step":{this.takes.play("tread",.235*i,n,1.11-.17*i);let a=Fo(149,179)+n*9;this.ring(s,a,77+n*7,.079,.139*i,.28,n),this.brush(s,Fo(950,1280),295,.19*i,.31,n,.014),this.ring(s+Fo(.078,.12),r*.65,r,.046,.041*i,.39,n*.65);break}case"lift":this.takes.play("lift",.27*i,n,1.07-.13*i),this.brush(s,273,1600,.24*i,.27,n,.031),this.ring(s+.019,r*.38,r,.143,.094*i,.4,n,.047),this.ring(s+.155,r*.86,r*2,.043,.042*i,.23,n-.13);break;case"land":this.next.step=s+.14,this.takes.play("land",.34*i,n,1.18-.26*i),this.ring(s,164,53,.117,.205*i,.43,n,.009),this.brush(s,1100,220,.42*i,.52,n,.016);for(let a of[-1,1]){let l=s+.093+a*.034;this.brush(l,1460,510,.17*i,.39,a*.52,.042),this.ring(l+.026,r*.68,r*(a>0?1:.5),.082,.065*i,.66,a*.46)}break;case"slide":case"skim":this.takes.play("glide",.213*i,n,1.08),this.ring(s,e==="skim"?154:211,58,.19,.128*i,.49,n,.019),this.brush(s,1380,318,.43*i,.62,n,.032),this.brush(s+.091,370,162,.36*i,.54,n+.22,.084);break;case"stroke":this.takes.play("stroke",.145*i,n,1.06-.21*i),this.brush(s,420,1200+i*580,.24*i,.78,n,.057),this.ring(s+.012,206,84,.106,.077*i,.38,n,.022),this.ring(s,r*.46,r*.5,.21,.091*i,1.11,n,.095);break;case"melt":this.takes.touch("shape",s,.21*i,n,.79),this.takes.play("melt",.26*i,n,.81),this.brush(s,1740,136,.32*i,.88,n,.06),this.ring(s,r*1.036,r*.25,.44,.097*i,.95,n,.064),this.ring(s+.14,r,r*.5,.32,.052*i,.84,n+.25,.082);break;case"drop":case"pearl":case"release":{this.takes.play(e==="release"?"unstick":"bead",.174*i,n,e==="pearl"?1.27:.94);let a=e==="drop"?r:this.score.pitch(s,2+this.bead++%4);this.brush(s,1440,587,.094*i,.18,n),this.ring(s,a*.61,a*2,.042,.082*i,.26,n),this.ring(s+.04,a*1.027,a,.083,.078*i,e==="release"?.72:1.91,n*.75,.023);break}case"bloom":case"gate":{let a=e==="gate";this.takes.play(a?"veil":"petal",(a?.34:.22)*i,n,a?.74:.89),this.brush(s,239,a?719:1973,.21*i,1.02,n,.19);for(let l=0;l<4;l++){let h=s+l*(a?.102:.074),c=this.score.pitch(h,l+2)*(a?.5:1);this.ring(h,c*(a?.91:.978),c,.135,.078*i,a?2.75:1.62,n+(l-1.5)*.19,a?.109:.053,this.petal)}a&&this.ring(s,r*.25,r*.5,.29,.123*i,2.4,n,.142);break}case"nectar":{let a=s+.48;this.brush(a,720,3260,.112*i,.83,-.18,.156);for(let l=0;l<4;l++){let h=a+l*(.144+.018*l),c=this.score.pitch(h,2+l)*2;this.ring(h,c*.68,c,.078,.084*i,1.93,.35*Math.sin(l*2),.026,this.petal),this.ring(h+.025,c*2.028,c*2,.105,.031*i,1.18,0,.039)}break}case"pet":this.takes.play("soft",.15*i,n,.9),this.brush(s,Fo(780,1090),264,.18*i,.36,n,.018),this.takes.touch("pet",s+.045,.45*i,n,.97);break;case"sip":this.takes.touch("pet",s+.45,.22*i,n,.91),this.takes.play("bead",.18*i,n*.4,1.13),this.ring(s+.19,r*.66,r*1.2,.19,.091*i,.63,n*.7,.08),this.brush(s+.31,2240,396,.132*i,.31,n,.047),this.ring(s+.39,r*1.8,r,.067,.099*i,.8,n,.019,this.petal);break;case"pluck":this.takes.play("unstick",.16*i,n,1.23),this.brush(s,970,3940,.12*i,.14,n,.015),this.ring(s+.036,r*.68,r,.051,.092*i,.64,n,.012,this.petal),this.ring(s+.13,r*1.94,r*2,.024,.038*i,.71,n+.16,.011);break;case"root":if(this.takes.touch("plant",s,.26*i,n,1.12-.3*i),this.takes.play("tread",.15*i,n,.72),this.takes.play("petal",.15*i,n,1.13),this.ring(s,172,69,.1,.123*i,.37,n,.019),this.brush(s,1316,287,.21*i,.48,n,.008),t>=1){this.takes.play("pour",.34,0,.72),this.brush(s,210,1230,.33,1.79,-.32,.36),this.brush(s+.32,362,1620,.28,1.42,.41,.48),this.ring(s+.04,68,123,.65,.135,2.11,0,.18);for(let a=0;a<4;a++){let l=s+.42+.29*a,h=this.score.pitch(l,2+a);this.ring(l,h*.94,h,.083,.088,1.68,.34*(a-1.5),.041,this.petal)}}else this.ring(s+.082,r*.76,r,.062,.09*i,.86,n,.012,this.petal);break;case"undo":case"redo":{let a=e==="undo";this.takes.play(a?"unstick":"soft",.14*i,n,a?.83:1.24),this.brush(s,a?1700:390,a?390:1700,.154*i,.22,n,.026),this.ring(s,r,r*(a?.5:2),.103,.069*i,.39,n,.017);break}case"select":case"button":{this.takes.play("bead",.094*i,n,e==="button"?1.28:1.55);let a=e==="button"?r*.5:this.score.pitch(s,2+this.bead++%4);this.brush(s,1920,730,.138*i,.11,n),this.ring(s,a*1.87,a,.034,.096*i,.23,n),this.ring(s+.028,a*.85,a*2,.023,.037*i,.18,n+.08)}}}};var vn=.20833333333333334,yr=d=>440*2**((d-69)/12),Bi=[38,54,57,61,64,69],Ds=[35,50,57,61,64,66],us=[30,52,57,61,64,69],wo=[31,50,55,59,66,69],Fi=[40,50,55,59,66,71],ds=[33,52,55,59,62,69],tl=[36,52,55,59,62,67],yu=[34,50,53,57,60,65],gr=[33,52,57,61,66,71],ol=[38,55,59,62,64,71],sl=[6,4,11,5,14,3],il=[1,5,3,4,6,3,12,2],t1=[2,2,5,3,8,5,10,4,14,3],nl=[4,5,9,4,10,3,13,4],o1=[7,4,12,3],rl=[{chords:[Bi,Ds,wo,ds],drums:1,reply:o1},{chords:[Bi,us,wo,gr],drums:2,reply:sl},{chords:[Ds,us,wo,ds],drums:2,reply:sl},{chords:[Ds,Fi,ol,gr],drums:3,reply:il},{chords:[wo,us,Fi,Bi],drums:2,reply:t1},{chords:[wo,us,tl,ds],drums:1,reply:nl},{chords:[tl,Ds,yu,ds],drums:3,reply:il},{chords:[wo,Bi,Fi,gr],drums:2,reply:o1},{chords:[ol,Bi,tl,wo],drums:0,reply:nl},{chords:[Fi,us,wo,ds],drums:1,reply:t1},{chords:[Ds,us,wo,ds],drums:3,reply:sl},{chords:[Ds,us,Fi,gr],drums:2,reply:nl},{chords:[wo,us,Ds,ol],drums:1,reply:il},{chords:[tl,wo,yu,ds],drums:2,reply:t1},{chords:[Bi,us,wo,Fi],drums:3,reply:nl},{chords:[Ds,ds,wo,gr],drums:3,reply:sl},{chords:[wo,us,Fi,ds],drums:2,reply:il},{chords:[Bi,Ds,ol,ds],drums:1,reply:o1}],gu=rl.length*128,xu=[[0,7,10],[0,6,13],[0,10,14],[0,3,11]];function Io(d){let e=Math.imul(d^5289,73244475);return(Math.imul(e^e>>>16,73244475)>>>0)/4294967296}function xr(d,e,t){let o=d.createBuffer(1,Math.ceil(e*24e3),24e3),s=o.getChannelData(0);for(let i=0;i<s.length;i++){let r=i/o.sampleRate;s[i]=t(r,i)*Math.min(1,i/36,(s.length-i-1)/250)}return o}function Nm(d){return xr(d,4.5,(e,t)=>{let o=440*Math.PI*e+.14*Math.sin(10*e),s=.53*Math.exp(-5*e)*Math.sin(2.003*o),i=e<.08?(Io(t)-.5)*.14*Math.exp(-95*e):0,r=e<.65?.12*Math.exp(-11*e)*Math.sin(5.94*o):0;return Math.exp(-1.04*e)*(.67*Math.sin(o+s)+.22*Math.sin(.997*o)+.19*Math.sin(2.001*o)+.09*Math.exp(-2*e)*Math.sin(3.009*o)+r+i)})}var al=class{constructor(e,t,o=t){this.ctx=e;this.rhythm=o;this.keys=e.createBiquadFilter(),this.keys.frequency.value=2550,this.keys.Q.value=-3,this.keys.connect(t);for(let s of[-1,1]){let i=e.createDelay(1);i.delayTime.value=(s<0?2:3)*vn;let r=e.createGain();r.gain.value=s<0?.105:.14;let n=e.createStereoPanner();n.pan.value=s*.63,this.keys.connect(i).connect(r).connect(n).connect(t)}this.tine=Nm(e),this.reed=xr(e,1.7,s=>{let i=440*Math.PI*s+.065*Math.sin(27*s);return Math.min(1,44*s)*Math.exp(-2.9*s)*(Math.sin(i)+.29*Math.sin(i*2.01)+.36*Math.exp(-18*s)*Math.sin(4.9*i))}),this.kick=xr(e,.55,(s,i)=>{let r=2*Math.PI*(47*s+2.62*(1-Math.exp(-39*s)));return Math.exp(-10*s)*Math.tanh(1.52*Math.sin(r))+.34*(Io(i)-.5)*Math.exp(-129*s)}),this.rim=xr(e,.37,(s,i)=>{let r=2*Math.PI*s,n=Math.sin(r*473)+.44*Math.sin(r*834)+.21*Math.sin(r*1673),a=Math.exp(-29*Math.abs(s-.012))+.35*Math.exp(-45*Math.abs(s-.032));return .53*n*Math.exp(-54*s)+.48*Math.sin(r*187)*Math.exp(-24*s)+(Io(i)-.5)*a}),this.hat=xr(e,.42,(s,i)=>{let r=2*Math.PI*s,n=.11*Math.sin(r*5347)+.08*Math.sin(r*7683)+.06*Math.sin(r*4112);return(Io(i)-Io(i-1)+n)*Math.exp(-13*s)}),this.sub=e.createPeriodicWave(new Float32Array(5),new Float32Array([0,1,.43,.19,.07]))}ctx;rhythm;start=1/0;next=0;keys;tine;reed;rim;hat;kick;sub;pitch(e,t){let o=Math.floor(Math.max(0,e-this.start)/vn)%gu;return yr(rl[o>>7].chords[o>>5&3][t])}space(e,t,o){this.keys.frequency.setTargetAtTime(2650-1500*t+950*o,e,.21)}play(e,t,o,s,i=0,r=0){let n=this.ctx.createBufferSource();n.buffer=e,n.playbackRate.value=o;let a=this.ctx.createGain();a.gain.value=s,n.connect(a);let l=e===this.tine||e===this.reed?this.keys:this.rhythm;if(i){let h=this.ctx.createStereoPanner();h.pan.value=i,a.connect(h).connect(l)}else a.connect(l);if(n.start(t),r){let h=e===this.hat?.047:.56;a.gain.setValueAtTime(s,t+r),a.gain.exponentialRampToValueAtTime(s*.001,t+r+h),n.stop(t+r+h)}}bass(e,t,o,s){let i=this.ctx.createOscillator();i.setPeriodicWave(this.sub);let r=yr(t);i.frequency.setValueAtTime(r*(s?1.123:1.018),e),i.frequency.exponentialRampToValueAtTime(r,e+(s?.12:.064));let n=this.ctx.createGain(),a=s?.119:.157;n.gain.setValueAtTime(0,e),n.gain.linearRampToValueAtTime(a,e+.058),n.gain.exponentialRampToValueAtTime(.69*a,e+o),n.gain.exponentialRampToValueAtTime(1e-4,e+o+.51),i.connect(n).connect(this.rhythm),i.start(e),i.stop(e+o+.51)}schedule(e){let t=this.ctx.currentTime;for(Number.isFinite(this.start)||(this.start=t+.035),this.next=Math.max(this.next,Math.floor((t-this.start)/vn));this.start+this.next*vn<t+e;){let o=this.next++,s=o%gu,i=this.start+o*vn+(s%2?.036:s%4?.011:0)+.007*Io(s);if(i<t-.025)continue;let r=s>>7,{chords:n,drums:a,reply:l}=rl[r],h=s>>4&7,c=s&15,f=n[h>>1],u=h%2===1,p=h===7&&c>=8,m=r===rl.length-1&&h>=4,v=(r+(h>>1))%3===1,b=.92+.14*Io(s+3109);if(c===(u?v?3:2:0)){let g=u?3:4,k=.009+Io(s+131)*.011;for(let w=0;w<g;w++){let S=u?v?5-w:w+2:w+1,U=f[S],G=yr(U)/220*(.999+.002*Io(s+w)),C=(u?.062:.091)*b*(1-.052*w);this.play(this.tine,i+k*w,G,C,(U-61)*.025,u?.94:2.13)}}if(u&&!p&&!(m&&h===7))for(let g=0;g<l.length;g+=2){if(c!==l[g]||h===1&&g>2)continue;let k=f[l[g+1]]+(v&&h===5?12:0);this.play(this.reed,i+.019,yr(k)/220,.063*b,v?-.22:.18)}else!u&&c===(v?9:11)&&this.play(this.tine,i,yr(f[5])/220,.056,.21,.65);if(p||m||s<16||!a&&h<4||(c===0&&(!u||a>=2)&&this.bass(i+.043,f[0],u?.53:1.18,!1),!a))continue;let y=xu[(h+r)%xu.length];if(c===y[2]&&a>=2&&(u||v)&&this.bass(i+.038,f[0]+(u?7:12),.26,!0),(!c||a>=2&&c===y[1]||a===3&&c===y[2])&&this.play(this.kick,i,.98+.035*Io(s),(c?.196:.254)*b),(c===4||c===12&&a>=2||c===15&&h===3&&a===3)&&this.play(this.rim,i+.023,.94+.073*Io(s),(c===15?.051:.132)*b,-.13),a>=2&&c===14&&h===(a===3?3:5))for(let g=0;g<4;g++)this.play(this.hat,i+g*vn/2,.89+g*.052,.057-.008*g,.27-.13*g,.022);else if(c%(a===1?4:2)===(a===1?2:0)){let g=c%4!==0,k=c===6&&v&&u;this.play(this.hat,i+.009,.81+.17*Io(s),(g?.063:.033)*b,g?.24:-.23,k?.21:.028+.032*Io(s+5))}}}};function bn(d){if(!(d instanceof DOMException))throw d}function ai(d,e,t,o=.009){d.cancelScheduledValues(t),d.setTargetAtTime(e,t,o),d.setValueAtTime(e,t+7*o)}var s1=class{constructor(e,t,o,s,i){this.ctx=e;this.master=e.createGain(),this.master.gain.value=0,this.music=e.createGain(),this.music.gain.value=t,this.effects=e.createGain(),this.effects.gain.value=o,this.ambience=e.createGain(),this.ambience.gain.value=s,this.voices=e.createGain(),this.voices.gain.value=i;let r=e.createWaveShaper(),n=new Float32Array(1025);for(let a=0;a<n.length;a++){let l=a/512-1;n[a]=Math.abs(l)<=.66?l:Math.sign(l)*(.66+.28*Math.tanh((Math.abs(l)-.66)/.28))}r.curve=n,this.music.connect(r),this.effects.connect(r),this.ambience.connect(r),this.voices.connect(r),r.connect(this.master).connect(e.destination),this.keys=e.createGain(),this.rhythm=e.createGain(),this.keys.connect(this.music),this.rhythm.connect(this.music),this.score=new al(e,this.keys,this.rhythm),this.foley=new el(e,this.score,this.effects,this.ambience)}ctx;master;music;effects;ambience;voices;score;foley;keys;rhythm;rest=0;nextSpace=0;update(e){let t=this.ctx.currentTime;if(this.score.schedule(.46),t<this.nextSpace)return;this.nextSpace=t+.05;let o=e.rest??0;if(o!==this.rest){let s=o>this.rest?.55:.24;ai(this.rhythm.gain,1-o,t,s),ai(this.keys.gain,1-.6*o,t,s),this.rest=o}this.score.space(t,e.canopy,e.opening),this.foley.update(t,e)}},ll=class{sound;active=!1;suspendTimer;music=.8;effects=.85;ambience=.72;voices=.92;talking=!1;get narration(){return this.active?this.sound?.voices:void 0}speaking(e){this.talking=e;let t=this.sound;t&&ai(t.music.gain,this.music*(e?.65:1),t.ctx.currentTime,e?.065:.27)}setMix(e,t,o,s){this.music=Math.min(1,Math.max(0,e)),this.effects=Math.min(1,Math.max(0,t)),this.ambience=Math.min(1,Math.max(0,o)),this.voices=Math.min(1,Math.max(0,s));let i=this.sound;if(!i)return;let r=i.ctx.currentTime;ai(i.music.gain,this.music*(this.talking?.65:1),r),ai(i.effects.gain,this.effects,r),ai(i.ambience.gain,this.ambience,r),ai(i.voices.gain,this.voices,r)}device(){if(!this.sound){if(!globalThis.AudioContext)return;let e;try{e=new AudioContext({latencyHint:"interactive"})}catch(t){bn(t);return}this.sound=new s1(e,this.music,this.effects,this.ambience,this.voices),e.onstatechange=()=>{this.active&&e.state==="interrupted"&&e.resume().catch(bn)}}return this.sound}feedback(){if(!this.effects)return;let e=this.device();if(!e)return;let{ctx:t}=e;window.clearTimeout(this.suspendTimer),t.resume().catch(bn);let o=t.currentTime,s=t.createOscillator(),i=t.createGain();s.frequency.setValueAtTime(346,o),s.frequency.exponentialRampToValueAtTime(643,o+.038),s.frequency.exponentialRampToValueAtTime(586,o+.11),i.gain.setValueAtTime(0,o),i.gain.linearRampToValueAtTime(.073*this.effects,o+.006),i.gain.exponentialRampToValueAtTime(1e-4,o+.132),s.connect(i).connect(t.destination),s.start(o),s.stop(o+.135),this.suspendTimer=window.setTimeout(()=>{t.suspend().catch(bn)},260)}setActive(e){if(!e&&!this.sound)return;let t=this.device();if(!t)return;let{ctx:o,master:s,score:i}=t;this.active=e,window.clearTimeout(this.suspendTimer),ai(s.gain,e?1:0,o.currentTime,e?.028:.016),e?(o.resume().catch(bn),i.schedule(1.5)):this.suspendTimer=window.setTimeout(()=>{o.suspend().catch(bn)},140)}update(e,t){this.active&&this.sound?.update(t)}chime(e,t,o){this.active&&this.sound?.foley.chime(e,t,o)}cue(e,t=1,o=0){this.active&&this.sound?.foley.play(e,t,o)}harvest(e){this.active&&this.sound?.foley.harvest(e)}crossing(e,t){this.active&&this.sound?.foley.crossing(e,t)}step(e,t){this.active&&this.sound?.foley.play("step",e,t)}burst(e){this.active&&this.sound?.foley.play(e<0?"lift":"land",Math.abs(e),0)}skim(){this.active&&this.sound?.foley.play("skim",1,0)}stroke(e,t){this.active&&this.sound?.foley.play("stroke",e,t)}drop(e,t){this.active&&this.sound?.foley.play("drop",e,t)}};import{Vector2 as Ii}from"../three/three.module.js";var wu=235,cl=class{constructor(e,t,o){this.canvas=e;this.stop=o;this.studio=t;let s=()=>{this.freeCursor=!this.freeCursor,e.focus({preventScroll:!0}),this.syncLook()};this.mouseButton.addEventListener("click",()=>{this.retryLock?(e.focus({preventScroll:!0}),this.capture()):s()}),e.addEventListener("click",()=>{this.retryLock&&this.capture()}),document.addEventListener("pointerlockerror",this.declined),document.addEventListener("pointerlockchange",()=>{let c=document.pointerLockElement===e;if(c&&!this.looking){document.exitPointerLock();return}let f=this.captured&&!c&&this.looking;this.captured=c,c&&this.retryLock&&(this.retryLock=!1,this.hintMouse()),e.classList.toggle("captured",c),f&&this.onUnlock?.()}),this.slideButton.addEventListener("pointerdown",c=>{c.preventDefault(),this.interactive&&(this.sprinting||this.ride||this.glide)&&!t.enabled&&(this.slideTap=.16)});let i=document.getElementById("jump");i.addEventListener("pointerdown",c=>{c.preventDefault(),!(!this.interactive||t.enabled)&&(this.jumpTap=.14,this.leaping=!0)});for(let c of["pointerup","pointercancel","pointerleave"])i.addEventListener(c,()=>{this.leaping=!1});let r=()=>{this.walker=-1,this.stick.hidden=!0,this.touchSprint=!1,this.stick.classList.remove("sprint"),this.touchMove.set(0,0)},n=c=>this.captured?this.cursor:this.cursor.set(2*c.clientX/innerWidth-1,1-2*c.clientY/innerHeight),a=c=>{this.zoom=Math.min(1.77,Math.max(.49,this.zoom*c))},l=(c,f)=>{let u=Math.min(.006,3.3/Math.max(innerHeight,innerWidth*.68));this.yawGoal+=c*u,this.pitchGoal-=f*u,this.hover=!1};e.addEventListener("contextmenu",c=>c.preventDefault()),e.addEventListener("wheel",c=>{if(!this.interactive||c.ctrlKey)return;c.preventDefault();let f=c.deltaY*(c.deltaMode===1?16:1);a(Math.exp(f*.0011))},{passive:!1}),e.addEventListener("pointerleave",()=>{this.hover=!1}),e.addEventListener("pointerdown",c=>{if(!this.interactive||c.button!==0&&c.button!==2)return;let f=c.pointerType==="touch",u=f&&!t.channel&&c.clientX<innerWidth*.43&&(!t.enabled||c.clientY>innerHeight*.62&&c.clientX<innerWidth*.24);if(f&&this.pinch===-1&&this.walker===-1&&(this.pen!==-1||this.aim!==-1&&!u))this.pen!==-1&&(t.finish(!1),this.aim=this.pen,this.pen=-1,this.lastAim.set((1+this.cursor.x)*innerWidth*.5,(1-this.cursor.y)*innerHeight*.5)),this.pinch=c.pointerId,this.other.set(c.clientX,c.clientY),this.dragging=!0,this.stirring=!1;else if(u&&this.walker===-1)this.walker=c.pointerId,this.origin.set(c.clientX,c.clientY),this.stick.style.left=`${c.clientX}px`,this.stick.style.top=`${c.clientY}px`,this.knob.style.transform="",this.stick.hidden=!1;else if(this.pen===-1&&this.aim===-1)n(c),this.hover=!f,t.enabled&&c.button===0&&!c.altKey?(this.pen=c.pointerId,t.begin(this.cursor)):(this.aim=c.pointerId,this.downAt=performance.now(),this.releasePoint=!1,this.firstAim=!0,this.captured?(this.reach(),this.lastAim.set((1+this.cursor.x)*innerWidth*.5,(1-this.cursor.y)*innerHeight*.5)):this.lastAim.set(c.clientX,c.clientY),this.aimStart.copy(this.lastAim),this.dragging=t.enabled||c.button===2||c.altKey,this.stirring=!1);else return;this.captured||e.setPointerCapture(c.pointerId)}),e.addEventListener("pointermove",c=>{if(this.interactive){if(c.pointerId===this.walker){this.touchMove.set(c.clientX-this.origin.x,c.clientY-this.origin.y),this.touchSprint=!t.enabled&&this.touchMove.length()>(this.touchSprint?55:71),this.stick.classList.toggle("sprint",this.touchSprint),this.touchMove.multiplyScalar(1/46).clampLength(0,1);let f=this.touchSprint?46:33;this.knob.style.transform=`translate(${this.touchMove.x*f}px,${this.touchMove.y*f}px)`}else if(this.pinch!==-1&&(c.pointerId===this.pinch||c.pointerId===this.aim)){let f=c.pointerId===this.pinch?this.other:this.lastAim,u=this.other.distanceTo(this.lastAim);l((c.clientX-f.x)*.5,(c.clientY-f.y)*.5),f.set(c.clientX,c.clientY);let p=this.other.distanceTo(this.lastAim);u>12&&p>12&&a(u/p)}else if(c.pointerId===this.pen)t.move(n(c));else if(c.pointerId===this.aim){let f=this.captured?c.movementX:c.clientX-this.lastAim.x,u=this.captured?c.movementY:c.clientY-this.lastAim.y;this.lastAim.set(Math.max(0,Math.min(innerWidth,this.lastAim.x+f)),Math.max(0,Math.min(innerHeight,this.lastAim.y+u))),!this.dragging&&performance.now()-this.downAt>=wu&&(this.stirring=!0),!this.stirring&&(this.dragging||this.lastAim.distanceToSquared(this.aimStart)>36)&&(this.dragging=!0,l(f,u))}else if(c.pointerType!=="touch"&&!this.releasePoint)if(this.looking&&!t.enabled&&!this.browsing){let{movementX:f,movementY:u}=c;(!this.enteringLook||Math.abs(f)+Math.abs(u)<96)&&l(f,u),(f||u)&&(this.enteringLook=!1)}else this.hover=!0,n(c)}});let h=c=>{if(c.pointerId===this.walker&&r(),c.pointerId===this.pinch?this.pinch=-1:c.pointerId===this.aim&&this.pinch!==-1&&(this.aim=this.pinch,this.pinch=-1,this.lastAim.copy(this.other)),c.pointerId===this.pen){let f=c.type==="pointerup";f&&t.move(n(c)),this.pen=-1,t.finish(f)}c.pointerId===this.aim&&(c.type==="pointerup"&&!this.dragging&&(n(c),this.stirring?(this.releasePoint=!0,this.captured||this.lastAim.set(c.clientX,c.clientY)):this.tap=!0),this.aim=-1,this.stirring=!1)};e.addEventListener("pointerup",h),e.addEventListener("pointercancel",h),e.addEventListener("lostpointercapture",h),window.addEventListener("keydown",c=>{if(!this.interactive||c.target instanceof HTMLButtonElement||c.target instanceof HTMLInputElement)return;let f=c.code==="KeyW"||c.code==="KeyA"||c.code==="KeyS"||c.code==="KeyD",u=c.key.toLowerCase(),p=c.code==="KeyZ"&&u!=="y"||(!f||c.metaKey||c.ctrlKey)&&u==="z";if(t.key(c,p)){t.enabled&&(this.slideTap=this.jumpTap=0),c.preventDefault();return}if(!(c.metaKey||c.ctrlKey||c.altKey)){if(c.code==="Tab"&&!c.shiftKey&&!this.mouseButton.hidden){c.repeat||s(),c.preventDefault();return}if(p){(this.ride||this.glide||c.shiftKey)&&!c.repeat&&!t.enabled&&(this.slideTap=.16);return}if(c.code==="Space"){c.preventDefault(),!c.repeat&&!t.enabled&&(this.jumpTap=.14,this.leaping=!0);return}c.code.startsWith("Arrow")&&c.preventDefault(),!c.repeat&&this.keys.add(c.code)}}),window.addEventListener("keyup",c=>{this.keys.delete(c.code),c.code==="Space"&&(this.leaping=!1)}),window.addEventListener("blur",()=>this.clear())}canvas;stop;keys=new Set;walker=-1;aim=-1;pen=-1;pinch=-1;other=new Ii;origin=new Ii;touchMove=new Ii;aimStart=new Ii;lastAim=new Ii;downAt=0;dragging=!1;releasePoint=!1;firstAim=!1;stick=document.querySelector("#stick");knob=this.stick.querySelector("span");slideButton=document.getElementById("slide");touchSprint=!1;sprinting=!1;ride=!1;glide=!1;mouse=matchMedia("(pointer: fine)");mouseButton=document.getElementById("mouse-look");freeCursor=!1;looking=!1;captured=!1;enteringLook=!1;retryLock=!1;mouseLook=!0;browsing=!1;onUnlock;carving=!1;slideTap=0;jumpTap=0;yawGoal=0;pitchGoal=-.1;yaw=0;pitch=this.pitchGoal;zoom=1;move=new Ii;cursor=new Ii;studio;stirring=!1;tap=!1;leaping=!1;active=!1;travelling=!1;resting=!1;hover=!1;get interactive(){return this.active&&!this.travelling&&!this.resting}reach(){this.cursor.set(Math.min(.53,.22*innerHeight/innerWidth),-.38)}get lookCue(){if(!this.mouseButton.hidden){if(this.retryLock)return"click";if(this.freeCursor)return"tab"}}hintMouse(){let e=this.mouseButton,t=this.lookCue;e.classList.toggle("resume-look",!!t),e.querySelector("kbd").hidden=t==="click",t==="click"?e.removeAttribute("aria-keyshortcuts"):e.setAttribute("aria-keyshortcuts","Tab"),e.querySelector("span").textContent=t==="click"?"Click to look around":t?"Look around":"Free cursor"}declined=()=>{!this.looking||this.retryLock||document.pointerLockElement===this.canvas||(this.retryLock=!0,this.hintMouse())};capture(){this.enteringLook=!0,this.canvas.requestPointerLock?.()?.catch(this.declined)}syncLook(e=this.browsing){this.browsing=e;let t=this.mouseLook&&this.mouse.matches&&this.interactive&&!this.studio.enabled&&!e;this.mouseButton.hidden===t&&(this.mouseButton.hidden=!t);let o=t&&!this.freeCursor;this.looking!==o&&(this.looking=o,this.hover=!1,this.aim=-1,this.tap=this.stirring=this.releasePoint=!1,o?this.capture():(this.captured=this.retryLock=!1,document.pointerLockElement===this.canvas&&document.exitPointerLock()),t&&this.hintMouse())}look(e=0,t=-.1){this.yaw=this.yawGoal=e,this.pitch=this.pitchGoal=t,this.zoom=1}clear(){this.walker=this.aim=this.pen=this.pinch=-1,this.stick.hidden=!0,this.touchMove.set(0,0),this.stick.classList.remove("sprint"),this.sprinting=this.touchSprint=!1,this.slideButton.hidden=!0,this.slideTap=this.jumpTap=0,this.stop(),this.move.set(0,0),this.tap=this.stirring=this.hover=this.releasePoint=this.leaping=!1,this.keys.clear(),this.studio.finish(!1)}takeJump(e,t){let o=this.jumpTap>0&&e&&!this.studio.enabled;return this.jumpTap=o||this.studio.enabled?0:Math.max(0,this.jumpTap-t),o&&(this.slideTap=0),o}takeSlide(e,t,o,s){if(this.ride!==o||this.glide!==s){this.ride=o,this.glide=s;let a=o?"Ride":s?"Glide":"Slide";this.slideButton.querySelector("span").textContent=a,this.slideButton.title=a+" (Z)"}let i=this.sprinting||o||s,r=i&&e&&this.slideTap>0;this.slideTap=r||!i?0:Math.max(0,this.slideTap-t);let n=(o||s||this.walker!==-1&&this.sprinting)&&e&&!r;return this.slideButton.hidden===n&&(this.slideButton.hidden=!n),r}update(e){if(!this.interactive)return;let t=this.keys;this.yawGoal+=(Number(t.has("ArrowRight"))-Number(t.has("ArrowLeft")))*e*1.8,this.pitchGoal+=(Number(t.has("ArrowUp"))-Number(t.has("ArrowDown")))*e*1.22,this.pitchGoal=Math.max(-1.46,Math.min(.315,this.pitchGoal));let o=1-Math.exp(-(this.looking?45:24)*e);this.yaw+=(this.yawGoal-this.yaw)*o,this.pitch+=(this.pitchGoal-this.pitch)*o;let s=this.touchMove.x+Number(t.has("KeyD"))-Number(t.has("KeyA")),i=-this.touchMove.y+Number(t.has("KeyW"))-Number(t.has("KeyS"));this.carving=Math.abs(s)>.28||i<-.24;let r=Math.sin(this.yaw),n=Math.cos(this.yaw);if(this.move.set(n*s+r*i,r*s-n*i).clampLength(0,1),this.sprinting=!this.studio.enabled&&this.move.lengthSq()>.01&&(this.touchSprint||t.has("ShiftLeft")||t.has("ShiftRight")),this.move.multiplyScalar(this.sprinting?8.85:2.45),this.aim!==-1&&!this.dragging&&performance.now()-this.downAt>=wu&&(this.stirring=!0),this.releasePoint||this.aim!==-1&&this.stirring){let a=this.firstAim?this.aimStart:this.lastAim;this.cursor.set(2*a.x/innerWidth-1,1-2*a.y/innerHeight),this.stirring=!this.studio.enabled,this.firstAim||(this.releasePoint=!1),this.firstAim=!1}else this.aim===-1&&(this.stirring=!this.studio.enabled&&t.has("KeyE"),this.stirring&&this.reach())}};import{MathUtils as Jm,Vector2 as r1,Vector4 as $m}from"../three/three.module.js";import{Vector4 as ku}from"../three/three.module.js";var jm=["air","echo","glide"],zu=120,i1={tulip:{name:"Dew Tulip",note:"Climb the leaves",glow:0},prism:{name:"Prism Bloom",note:"Follow its three streams",glow:0},air:{name:"Gravity Flower",note:"Jump in the glow to float",glow:1},echo:{name:"Echo Orchid",note:"Jump in the glow, then again in mid-air",glow:2},glide:{name:"Glider Lily",note:"Step into the glow to slide from a standstill",glow:3},chime:{name:"Bell Choir",note:"Walk around the lights to play eight notes",glow:4}};var{abs:_m,atan2:Om,cos:Xm,hypot:Ym,max:Mu,min:Hm,PI:Km,sin:Zm}=Math,n1=5.3,Su=2*Km,hl=class{left={air:0,echo:0,glide:0};uniforms={uGift:{value:new ku},uKeys:{value:new ku}};onGift;site;inside=!1;foot=-1;hand=-1;lastNote=-1/0;update(e,t,o){let{motion:s,world:i,feet:r,controls:n,studio:a}=t,{origin:l}=i,h=n.interactive&&!a.enabled&&!n.browsing;if(h)for(let C of jm)this.left[C]>0&&(this.left[C]=Mu(0,this.left[C]-e));let c=this.uniforms.uGift.value,f=this.uniforms.uKeys.value;if(!o?.spilling||!i1[o.breed].glow||!t.journal.waters[o.site.id]?.grown){c.w=0,this.site=void 0;return}let{breed:u,bloom:p,site:{id:m,x:v,z:b}}=o;if(m!==this.site&&(this.foot=this.hand=-1,this.inside=!1,this.site=m,f.set(-1,0,n1,0)),c.set(v-l.x,b-l.z,p.yaw,i1[u].glow),f.y=Mu(0,f.y-e*1.22),f.w=Hm(1,f.w+e*2.1),!h)return;let y=r.x-v,x=r.z-b,g=o.distance,k=r.y<o.drinker.y+p.rim[1]+1.35&&r.y>o.drinker.y-3.7,w=g<=n1&&k;if(u==="chime"){let C=w&&g>1&&s.grounded?this.sector(y,x,p.yaw):-1,T=-1;if(t.pressing){let Z=t.brush,H=Z.x-v,D=Z.z-b,oe=Ym(H,D);oe>1&&oe<n1&&_m(Z.y-o.drinker.y)<5&&(T=this.sector(H,D,p.yaw))}let N=T>=0&&T!==this.hand?T:C!==this.foot||s.landing?C:-1;if(N>=0&&t.time-this.lastNote<.095)return;if(this.foot=C,this.hand=T,N>=0){this.lastNote=t.time;let Z=Xm(p.yaw+Su*N/8-n.yaw);t.sound.chime(N,.57+.14*s.landing,.54*Z),p.drink.z=.82,f.x=N,f.y=1}return}let S=w&&s.grounded,U=u==="glide"?S&&!this.inside:w&&s.jumped&&!s.secondJump;if(this.inside=S,!U||u!=="air"&&u!=="echo"&&u!=="glide")return;let G=this.left[u]>zu-12;this.left[u]=zu,f.y=1,p.drink.z=.88,G||(t.sound.chime(i1[u].glow,.74,.1*Zm(p.yaw)),this.onGift?.(u))}sector(e,t,o){return Math.round((Om(t,e)-o)*8/Su)&7}};var{clamp:Li,damp:Ri,smoothstep:fl}=Jm,{abs:Au,atan2:ul,cos:wr,exp:a1,floor:Pu,hypot:kr,max:ps,min:yn,PI:dl,sin:zr}=Math,Tu=21.5,l1=.45,pl=class{velocity=new r1;incline=new r1;grade=0;turnRate=0;airborne=!1;footing=!0;grace=0;bounced=!1;inward=new r1;vertical=0;weight=1;gifts=new hl;jumped=!1;secondJump=!1;echoed=!1;glide=0;water=new $m;flowing=!1;riding=!1;heading=0;pace=0;stride=-.71;run=0;slide=0;bank=0;step=!1;landing=0;get canSlide(){return this.grounded&&this.slide<.09&&!this.sliding&&(this.flowing||this.gifts.left.glide>0||this.velocity.lengthSq()>4.15**2)}get grounded(){return!this.airborne}get canJump(){return this.grounded?this.footing:this.grace>0||this.gifts.left.echo>0&&!this.echoed}get sliding(){return this.glide>0}stop(e=!1){this.velocity.set(0,0),this.flowing=this.riding=!1,this.pace=this.run=this.slide=this.bank=this.glide=this.grade=0,this.turnRate=0,this.landing=this.grace=0,this.step=this.jumped=this.secondJump=!1,e&&(this.airborne=this.bounced=this.echoed=!1,this.footing=!0,this.vertical=0)}keep(e,t,o,s,i,r){let{x:n,y:a}=this.inward,l=kr(s,i),h=n*i<a*s?-1:1;for(let c of[.35,.8,1.25]){let f=h*wr(c)*l,u=zr(c)*l;e.x=t,e.z=o;let p=r.slide(e,n*u-a*f,a*u+n*f,!1,0);if(e.y-p<l1)return p}return e.x=t,e.z=o,r.height(t,e.y,o)}align(e,t){let o=this.incline,s=this.grounded?-1/ps(.56,e.y):0,i=e.x*s-o.x,r=e.z*s-o.y,n=t?yn(1-a1(-18*t),7*t/ps(.001,kr(i,r))):1;o.x+=n*i,o.y+=n*r}skim(e,t){let o=this.velocity,s=o.length(),i=this.water;if(this.flowing&&(this.riding||i.x*o.x+i.y*o.y>.64*s)){this.riding=!0;let u=Li((i.x*i.w-i.y*i.z)*4.7,-2.8,2.8),p=ps(5.25,yn(9.1,5.9-2.7*this.grade)),m=i.x*p-i.y*u,v=i.y*p+i.x*u;o.set(Ri(o.x,m,16,e),Ri(o.y,v,16,e)),this.glide=.73;return}this.riding=!1;let r=0,n=0;if(t.lengthSq()>.01){let u=ul(o.cross(t),o.dot(t));n=fl(Au(u),1.82,2.91),r=Li(u*4,-1.78,1.78)*e*(1-n)}let a=(this.gifts.left.glide>0?1.06:3.38)+.121*s+11*n+7.6*this.grade,h=Li(s-e*a,0,13)/s,c=wr(r)*h,f=zr(r)*h;o.set(o.x*c-o.y*f,o.x*f+o.y*c),this.glide-=e*(1+.44*this.grade)}advance(e,t,o,s,i,r,n){let a=this.velocity;if(this.grounded&&(this.footing=o.walkable),this.jumped=r&&this.canJump&&o.headroom(t,.09)>=.09,this.secondJump=this.jumped&&this.airborne&&this.grace===0,this.jumped){this.secondJump&&(this.echoed=!0);let k=this.grounded?Li(o.uphill(a.x,a.y),0,6):0;this.vertical=9.18+.67*this.run+(this.sliding?.38:0)+.48*k,a.multiplyScalar(1-.04*k),this.airborne=!0,this.glide=this.grace=0}else i&&(this.glide=this.gifts.left.glide>0?2.26:1.24,this.flowing?(this.riding=!0,a.set(this.water.x,this.water.y).multiplyScalar(5.6)):(a.lengthSq()<.81&&(s.lengthSq()>.01?a.copy(s):a.set(zr(this.heading),-wr(this.heading))),a.setLength(ps(7.6,a.length()+1.48))));if(this.sliding)this.skim(e,s);else{let k=s.lengthSq()>2.45*2.45+.01,w=this.grounded?k?6.1:10.5:s.lengthSq()<.01?.28:3.4,S=1-a1(-w*e),U=.42*ps(this.grade,0)+.8*fl(this.grade,.7,1.15),G=this.airborne?1:1/(1+U)+(k?.11*ps(0,-this.grade):0);a.multiplyScalar(1-S).addScaledVector(s,G*S)}let l=t.x,h=t.y,c=t.z,f=ps(1,Math.ceil(ps(a.length(),Au(this.vertical))*e/.16)),u=e/f,p=!this.sliding&&s.lengthSq()<2.45*2.45+.01;this.landing=0;for(let k=0;k<f;k++){let w=(this.vertical-.5*Tu*this.weight*u)*u,S=t.x,U=t.z,G=a.x*u,C=a.y*u,T=p&&!this.airborne&&t.y-o.bedHeight>=l1?o.underfoot?.hold?.(S+G,t.y,U+C,this.inward):void 0;if(T!==void 0&&T>0){let Z=kr(G,C),H=yn(T,Z);G+=this.inward.x*H,C+=this.inward.y*H;let D=yn(2.2,Z/ps(1e-6,kr(G,C)));G*=D,C*=D}let N=o.slide(t,G,C,this.airborne,w);if(T!==void 0&&t.y-N>=l1&&(N=this.keep(t,S,U,G,C,o)),!this.airborne&&t.y-N>.32&&(this.airborne=!0,this.grace=this.footing?.115:0,this.glide=0),this.footing=o.walkable,!this.airborne){t.y=N;continue}if(this.grace=ps(0,this.grace-u),this.vertical-=Tu*this.weight*u,w>0){let Z=o.headroom(t,w);t.y+=Z,Z<w&&(this.vertical=0)}else t.y+=w;if(t.y<=N){if(t.y=N,this.jumped&&this.vertical>0)continue;this.landing=.05+.95*fl(-this.vertical,1.35,10.6);let Z=this.vertical<-3&&o.underfoot?.bounce?.(t.x,t.z);if(Z){this.echoed=!1,this.vertical=n||!this.bounced?yn(Z,3.1-1.13*this.vertical):-.74*this.vertical,this.bounced=!0;continue}this.vertical=this.grace=0,this.airborne=this.bounced=this.echoed=!1}}this.align(o.support,this.landing?0:e);let m=t.x-l,v=t.z-c,b=kr(m,v),y=b/e;a.set(m/e,v/e),y<2.55&&(this.glide=0),(!this.sliding||!this.grounded)&&(this.riding=!1);let x=this.grounded&&b>.003&&!this.landing?Li((t.y-h)/b,-.85,1.15):0;this.grade=Ri(this.grade,x,7,e),this.pace=Ri(this.pace,yn(1,y*.43),12,e);let g=fl(y,2.45-.08,8.85-.58);if(this.run=Ri(this.run,g,g>this.run?19:11,e),this.slide=Ri(this.slide,this.sliding?1:0,this.sliding?21:12,e),this.pace<.001&&(this.pace=0),this.run<.001&&(this.run=0),this.slide<.001&&(this.slide=0),b>1e-4){let w=(this.grounded&&!this.sliding&&m*s.x+v*s.y<0?ul(s.x,-s.y):ul(m,-v))-this.heading,S=ul(zr(w),wr(w)),U=11.8-3.3*this.run,G=Li(S*10.8,-U,U),C=1-a1(-34*e);this.heading+=G*e+(this.turnRate-G)*(C/34),this.turnRate+=(G-this.turnRate)*C}else this.turnRate=0;if(this.bank=Ri(this.bank,Li(this.turnRate/3.3,-1,1),7.2,e),this.step=!1,this.grounded&&!this.sliding){let k=m*zr(this.heading)-v*wr(this.heading),w=k<0?2*dl*Yr(this.run):0,S=Pu((this.stride-w)/dl);this.stride+=k*2*dl/Xr(this.run),this.step=y>.093&&Pu((this.stride-w)/dl)!==S}return b}};import{Mesh as Qm,PlaneGeometry as e3,Raycaster as t3,ShaderMaterial as o3,Vector3 as ml,Vector4 as s3}from"../three/three.module.js";var Ci=d=>document.querySelector("#"+d),{hypot:c1,max:i3,min:n3,round:Bu}=Math;function r3(){let d=new Qm(new e3(2.12,2.12),new o3({transparent:!0,depthWrite:!1,depthTest:!1,vertexShader:`varying vec2 at;
      void main(){ at=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`varying vec2 at;
      void main(){
        float r=length(at);
        float aa=max(fwidth(r),.0001);
        float ring=abs(r-.992)/aa;
        float ink=1.-smoothstep(.42,1.37,ring);
        float point=1.-smoothstep(1.25,2.45,r/aa);
        gl_FragColor=vec4(mix(vec3(.024,.014,.08),vec3(1.34,1.08,.92),max(ink,point)),
          .81*max(1.-smoothstep(1.,2.9,ring),1.-smoothstep(2.,3.8,r/aa)));
      }`}));return d.renderOrder=12,d.layers.set(2),d.visible=!1,d}var vl=class{constructor(e,t,o,s,i){this.canvas=e;this.camera=t;this.world=o;this.journal=s;this.sound=i;t.layers.enable(2),Ci("shape").onclick=()=>this.toggle(),Ci("finish").onclick=()=>this.toggle(),Ci("undo").onclick=()=>this.undo(!1),Ci("redo").onclick=()=>this.undo(!0),this.width.onchange=()=>{this.sound.cue("select",.45),this.focus()}}canvas;camera;world;journal;sound;edge=r3();nib=new s3(0,0,0,0);tip=new ml;streams;enabled=!1;trail=[];bank;fromStream=!1;picker=new t3;anchor=new ml;head=new ml;width=document.querySelector("#width");panel=document.getElementById("studio");hint=document.getElementById("hint");channel;framing=0;phase="dig";screen=new ml;marks=document.getElementById("channel-marks");start=document.getElementById("channel-start");end=document.getElementById("channel-end");draft;dirty=!1;painted=!1;sincePreview=0;get drawing(){return this.draft!==void 0}get instruction(){if(!(!this.enabled||this.drawing)){if(!this.channel)return"trench";if(this.phase==="dig"||this.phase==="retry")return this.phase}}radius(){return this.channel?.93:.75+Number(this.width.value)*.01}focus(){this.canvas.focus({preventScroll:!0})}refresh(){this.panel.hidden=!this.enabled,this.canvas.classList.toggle("shaping",this.enabled),Ci("shape").setAttribute("aria-pressed",String(this.enabled)),Ci("undo").disabled=!this.journal.strokes.at(-1)?.trough,Ci("redo").disabled=!this.journal.undone.at(-1)?.trough,this.panel.toggleAttribute("data-channel",!!this.channel),this.phase="dig",this.channel||(this.marks.hidden=!0),this.hint.textContent=this.channel?"Drag from the drop to the flower":"Drag to dig a channel · Tap a stream to make a pond",this.focus()}toggle(){this.finish(!1),this.enabled=!this.enabled,this.channel=void 0,this.sound.cue("button",.6),this.refresh()}guide(e){this.finish(!1),this.channel=e,this.enabled=!0,this.sound.cue("select",.52),this.refresh(),e||(this.hint.textContent="Dig from the nearest stream to the roots")}followStream(e,t){this.phase=e?"flow":this.phase==="wait"?"retry":"dig",t&&(this.channel=t),this.hint.textContent=e?"Here comes the colour…":this.phase==="retry"?"Keep going from the drop, or undo and try again":"Drag from the drop to the flower"}undo(e){if(this.finish(!1),!(e?this.journal.undone:this.journal.strokes).at(-1)?.trough)return;let t=this.journal.rewind(e);t&&(this.world.shape(t,!1),this.sound.cue(e?"redo":"undo",.64)),this.refresh()}key(e,t){if(t&&(e.ctrlKey||e.metaKey||this.enabled&&!e.altKey))return e.repeat||this.undo(e.shiftKey),!0;if(e.metaKey||e.ctrlKey||e.altKey)return!1;if(e.code==="KeyB"&&!e.repeat)this.toggle();else if(this.enabled&&(e.code==="BracketLeft"||e.code==="BracketRight"))this.width.valueAsNumber+=e.code==="BracketLeft"?-7:7;else return!1;return!0}project(e){return this.screen.subVectors(e,this.world.origin).project(this.camera)}mark(e,t){let{x:o,y:s}=this.project(t),i=`translate(${Bu((1+o)*innerWidth/2)}px, ${Bu((1-s)*innerHeight/2)}px)`;e.style.transform!==i&&(e.style.transform=i)}snap(e,t){let{x:o,y:s}=this.project(t);return c1((o-e.x)*innerWidth,(s-e.y)*innerHeight)>48?!1:(this.tip.copy(t),!0)}pick(e){let{shore:t,origin:o}=this.world;this.picker.setFromCamera(e,this.camera);let{ray:s}=this.picker;return this.channel&&(this.snap(e,this.channel.from)||this.snap(e,this.channel.to))?!0:this.draft?this.sight():(t.cast(s.origin,s.direction,this.channel?64:23,"ground"),t.target?(this.tip.copy(t.point).add(o),!0):!1)}sight(){let{ray:{origin:e,direction:t}}=this.picker,{tip:o}=this,s=this.world.origin,i=a=>(o.copy(e).addScaledVector(t,a).add(s),o.y<=this.bank(o.x,o.z)),r=0,n=.5;for(;!i(n);)if(r=n,n+=.2+.03*n,n>(this.channel?64:24))return!1;for(let a=0;a<9;a++){let l=.5*(r+n);i(l)?n=l:r=l}return i(n),!0}begin(e){if(!this.enabled||!this.pick(e))return;this.head.copy(this.tip);let{x:t,z:o}=this.anchor.copy(this.tip),s=this.radius();this.draft={kind:"melt",trough:!0,points:[],radius:s,pigment:4,afterPlot:this.journal.collection.plots.length},this.bank=this.streams.freeze(t,o,20),this.fromStream=this.wet(t,o),this.trail.length=0,this.trail.push([t,this.bank(t,o),o]),this.furrow(this.draft),this.sincePreview=0,this.dirty=!0,this.sound.cue("melt",.81,e.x)}move(e){let t=this.draft;if(t){if(!this.pick(e)){this.tip.copy(this.head);return}this.tip.sub(this.anchor).clampLength(0,18).add(this.anchor),!(this.tip.distanceToSquared(this.head)<.07**2)&&(this.scratch(t),this.head.copy(this.tip))}}scratch(e){let{trail:t,tip:{x:o,z:s}}=this,i=t[t.length-1],r=t[t.length-2],n=[o,this.bank(o,s),s];n[1]===n[1]&&(r&&c1(i[0]-r[0],i[2]-r[2])<.34?t[t.length-1]=n:t.push(n),this.furrow(e),this.dirty=!0)}wet(e,t){let o=this.channel?.from;return!!(o&&(o.x-e)**2+(o.z-t)**2<.95**2)||this.streams.surfaceAt(e,t)!==void 0}furrow({points:e,radius:t}){let{trail:o,fromStream:s}=this,i=o.length,r=.62*t,[n,,a]=o[i-1],l=!s&&i>1&&this.wet(n,a),h=1/0;e.length=i;for(let c=0;c<i;c++){let f=l?i-1-c:c,[u,p,m]=o[f],v=p-r;if(s||l){let[b,,y]=o[c?l?f+1:f-1:f];v=h=i3(v-1.7,n3(v,h-.045*c1(u-b,m-y)))}e[f]?(e[f][0]=u,e[f][1]=v,e[f][2]=m):e[f]=[u,v,m]}}finish(e){let t=this.draft;t&&(e&&(this.tip.distanceToSquared(this.head)>.012**2&&this.scratch(t),this.journal.record(t),this.sound.cue("release",.58)),(this.painted||e)&&this.world.shape(t,!1),this.draft=this.bank=void 0,this.dirty=this.painted=!1,this.refresh(),this.channel&&e&&(this.phase="wait")),this.edge.visible=!1,this.nib.w=0}update(e,t,o){if(this.enabled)if(this.channel&&(this.mark(this.start,this.channel.from),this.mark(this.end,this.channel.to),this.marks.hidden=this.framing<.96||this.phase==="flow",this.marks.classList.toggle("drawing",this.drawing)),this.draft&&(this.sincePreview+=o,this.dirty&&(!this.painted||this.sincePreview>=1/32)&&(this.world.shape(this.draft,!0),this.sincePreview=0,this.dirty=!1,this.painted=!0)),this.edge.visible=!!this.draft||t&&this.pick(e),this.edge.visible){let s=this.edge.position.subVectors(this.tip,this.world.origin),i=this.draft?.radius??this.radius();this.edge.scale.setScalar(i),this.edge.quaternion.copy(this.camera.quaternion),this.nib.set(s.x,s.y,s.z,i)}else this.nib.w=0}};var{clamp:li,damp:ko,smoothstep:Ht}=a3,{sin:zt,cos:At,exp:h1,hypot:Vs,max:Ut,min:es,abs:zo}=Math,f3=new Lo(0,-1,0),u3=[[0,.45],[0,1],[0,.05],[.83,.9],[-.83,.9]],ci=class{constructor(e=0){this.value=e}value;speed=0;follow(e,t,o){if(!o)return this.speed=0,this.value=e;let s=this.value-e,i=this.speed+t*s,r=h1(-t*o);return this.speed=(this.speed-t*o*i)*r,this.value=e+(s+o*i)*r,this.value}},bl=class{camera=new l3(67,1,.043,240);controls;studio;sound=new ll;field;paint;world;journal;gate=new gn(.14,0,0,0);petals=new gn(0,0,0,0);touchWorld=new gn(0,0,0,0);split={value:0};entrance;feet=Ic.clone();local=new Lo;foot=Hr(.39);imprint=new gn(0,0,0,1);brush=Hr(.56);drip=Hr(.28);motion=new pl;drive=new gn(0,-1,0,0);flight=new gn(0,0,0,0);planted=new Lo;anchorage=new Lo;plantedSlope=new h3;plantedOnBed=!0;pulseAt=new Lo;reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;sing=(e,t,o)=>this.sound.chime(e,t,o);titleAngle=0;nextStrike=0;mix={canopy:0,falls:0,pan:0,opening:0,stirring:0,run:0,slide:0};rill={falls:0,pan:0};pick=new c3;pivot=new Lo;arm=new Lo;probe=new Lo;touch=new Lo;stepAge=1/0;bedStep=!0;tapping=0;pull=0;held=!1;crossed=!1;skimming=!1;sprayDistance=0;baseFov=67;incline=new ci;boom=new ci(6.25);speedView=new ci;lowView=new ci;suspension=new ci;elevation=new ci;lift=0;framing=0;gardenView=!1;restTime=0;overlook=0;tending=0;channelCenter=new Lo;channelRange=0;channelAngle=1.28;channelTurn=0;bloomView;time=0;get pressing(){return this.held}get shutter(){return this.reduced?0:Ut(this.motion.run,.78*this.motion.slide)}constructor(e,t,o,s){this.field=t,this.world=o,this.journal=s,this.paint=new xa(o),this.camera.rotation.order="YXZ",this.studio=new vl(e,this.camera,o,s,this.sound),this.controls=new cl(e,this.studio,()=>this.halt());let i=Vi(s.seed);if(this.entrance=i?new Lo(-2*le,3,10.7-2*le*Ar.indexOf(i)):Ic,s.visit){let{x:r,y:n,z:a,yaw:l,pitch:h,facing:c}=s.visit;this.feet.set(r,n,a),this.motion.heading=c,this.controls.look(l,h)}else if(i)this.feet.copy(this.entrance),this.controls.look(0,-.085);else if(s.seed===21405||s.seed===65842){let r=s.seed===65842;this.feet.set(r?-2*le:0,3,(r?0:2*le)+10.7),this.controls.look(0,r?-.27:-.11)}else s.seed===C1?(this.feet.set(64,0,7.1),this.controls.look(0,-.14)):Pr(s.seed)&&s.land.area(-2,0).core?(this.feet.set(-2*le+13.3,3,0),this.motion.heading=-Math.PI*.5,this.controls.look(this.motion.heading,-.035)):s.seed!==rn.initialSeed&&(this.feet.set(15.25,0,-56.5),this.motion.heading=-1.13,this.controls.look(this.motion.heading));this.arrive()}halt(e=!1){this.motion.stop(e),this.skimming=!1,this.foot.pressure=this.foot.impact=0,this.stepAge=1/0}arrive(){this.world.follow(this.feet);for(let t of this.world.cells.values())if(!(t.site!=="drift"||t.x!==this.world.origin.x||t.z!==this.world.origin.z))for(let o of t.surfaces)Ga(o);let e=this.local.subVectors(this.feet,this.world.origin);e.y=this.feet.y=this.world.shore.height(e.x,e.y,e.z),this.incline.follow(0,0,0),this.lift=0,this.halt(!0),this.flight.set(0,0,0,0),this.motion.align(this.world.shore.support,0),this.cameraRig(0)}clearGround(){let{world:e,feet:t,controls:{yaw:o,pitch:s},motion:{heading:i}}=this,{shore:r,origin:n}=e,a=new Lo,l=zt(o),h=-At(o),c,f=1/0;for(let u of[1.6,2.6,4,6,9,14,21]){if(u>=f)break;for(let p=0;p<16;p++){let m=2.39996*p,v=o+m,b=t.x+u*zt(v),y=t.z-u*At(v),x=e.groundAt(b,y),g=u+2*zo(x-t.y)+1.6*(1-At(m));if(g>=f||!r.clearStep(a.set(b,x,y).sub(n)))continue;let k=0;for(let w=0;w<10&&k<1.4;w++){let S=a.x,U=a.z,G=r.slide(a,.16*l,.16*h,!1,0),C=(a.x-S)*l+(a.z-U)*h;if(C<.02||G<a.y-.32)break;a.y=G,k+=C}if(g+=4*Ut(0,1.4-k),!(g>=f)&&(f=g,c={x:b,y:x,z:y,yaw:o,pitch:s,facing:i},f<2.1))return c}}return c}relocate(e){this.controls.clear(),this.gardenView=!1,this.overlook=0,this.tending=0,this.studio.framing=0,this.bloomView=void 0,e?this.feet.set(e.x,e.y,e.z):this.feet.copy(this.entrance),this.motion.heading=e?.facing??0,this.controls.look(e?.yaw,e?.pitch??(Vi(this.journal.seed)?-.085:-.1)),this.gate.set(.14,0,0,0),this.petals.set(0,0,0,0),this.touchWorld.w=this.foot.pressure=this.brush.pressure=0,this.held=this.crossed=!1,this.imprint.w=1,this.tapping=this.nextStrike=0,this.world.resonance.reset(),this.field.reset(),this.paint.reset(),this.arrive(),this.save()}get restingFeet(){return this.motion.grounded?Nc(this.world.shore.underfoot,this.feet,this.anchorage):this.anchorage}save(){this.journal.remember(this.restingFeet,this.controls.yaw,this.controls.pitch,this.motion.heading,!0)}resize(e,t){this.camera.aspect=e/t,this.baseFov=li(67+24*(1.49-e/t),65,88),this.camera.fov=this.lens(),this.camera.updateProjectionMatrix()}lens(){let e=this.reduced?0:11.5*this.speedView.value+3.2*this.lowView.value;return this.baseFov+e*es(1,(104-this.baseFov)/26)}lookAhead(e){let{local:t,controls:o,motion:s,world:i}=this,r=0;if(s.grounded&&i.shore.onBed&&s.pace>.02&&!this.studio.enabled){let n=3.6+2.4*s.run;if(this.probe.set(t.x+zt(o.yaw)*n,Ut(48,t.y+8),t.z-At(o.yaw)*n),i.shore.cast(this.probe,f3,100,"ground"),i.shore.target){let a=(i.shore.point.y-t.y)/n;r=li(a*.55,-.28,.24)*s.pace*(1-Ht(zo(o.pitch+.1),.12,.49))}}this.incline.follow(r,9.6,e)}clearance(e,t,o){let{shore:s}=this.world;this.arm.set(-zt(o)*At(e),zt(e),At(o)*At(e));let i=s.cast(this.pivot,this.arm,t+.19,"camera");for(let r=-1;r<=1;r+=2)this.probe.copy(this.pivot),this.probe.x+=r*.105*At(o),this.probe.z+=r*.105*zt(o),i=s.cast(this.probe,this.arm,i,"camera");return Ut(.14,i-.19)}aboveGround(e,t,o){let{shore:s}=this.world,i=-zt(o),r=At(o);this.probe.copy(this.pivot),this.probe.y-=.24;let n=e,a=1.552;for(let l=0;l<=6;l++){let h=l===0?n:(n+a)*.5;if(this.arm.set(i*At(h),zt(h),r*At(h)),s.cast(this.probe,this.arm,t+.28,"ground"),s.target)n=h;else{if(l===0)return e;a=h}}return a}watchBloom({x:e,y:t,z:o},s,i){let{yaw:r,pitch:n,zoom:a}=this.controls,{shore:l,origin:h}=this.world,c=this.camera.aspect<1?160:106,f=(s+3.9)*Ut(0,c/innerHeight-.1),u=new Lo(e,t+s*.5+1.39+f,o),p=this.bloomRange(s),m=0,v=1/0;for(let b of[0,-.4,.4,-.7,.7,-1,1,-1.3,1.3]){let y=zt(r+b),x=At(r+b),g=this.probe.set(-y*At(.3),zt(.3),x*At(.3)).multiplyScalar(p).add(u).sub(h),k=0;for(let[w,S]of u3){let U=this.arm.set(e+w*x,t+.67+(s+2.16)*S,o+w*y).sub(h).sub(g),G=U.length();if(l.cast(g,U.multiplyScalar(1/G),G-.23,"camera"),l.target&&l.target!==i&&(k+=w?1:3),k>=v)break}if(k<v&&(v=k,m=b),!k)break}this.bloomView={since:this.time,from:this.channelCenter.clone(),to:u,range:this.channelRange,rise:s,turn:m,yaw:r,pitch:n,zoom:a}}bloomRange(e){let t=Ut((e+3.9)/.65,5.7/(.83*this.camera.aspect));return Ut(6,t/(2*Math.tan(this.camera.fov*Math.PI/360)))}releaseBloom(e=!1){e&&this.bloomView&&!this.reduced?this.bloomView.taken=this.time:this.bloomView=void 0}cameraRig(e){let{camera:t,controls:o,local:s,motion:i}=this,{stride:r,bank:n}=i,a=this.speedView.follow(this.reduced?0:i.run,19,this.reduced?0:e),l=this.lowView.follow(this.reduced?0:i.slide,23,this.reduced?0:e),h=a*(1-l)*(1-this.flight.x),c=es(1,this.stepAge*5.5),f=16*c*c*(1-c)*(1-c),u=.028*zt(r+.23)*h,p=h*(.016*zt(2*r-.8)-.011*f),m=this.lens();t.fov!==m&&(t.fov=m,t.updateProjectionMatrix()),this.lookAhead(e);let v=li(1-t.aspect,0,.65),b=this.flight.x,y=this.suspension.follow(this.reduced?0:this.flight.z,29,this.reduced?0:e),x=this.gardenView&&!this.studio.enabled?1:0;this.overlook=this.reduced||!e?x:ko(this.overlook,x,5.8,e);let g=this.journal.collection.bag.length&&o.active&&!this.studio.enabled&&!x&&i.grounded?(1-Ht(i.pace,.28,.82))*(1-Ht(zo(o.pitch+.13),.15,.44)):0;this.tending=this.reduced||!e?0:ko(this.tending,g,4.8,e);let k=(6.25+v*1.76+.32*a-.56*l+.24*b+this.overlook*(2.54+v*2.65)+this.tending*.48)*o.zoom,w=s.y+.845-.17*b-.2*l,S=this.elevation.follow(w,i.vertical>0?12:20-4*b,e),U=s.y+li(S-s.y,.5-.45*b,1.91)+p-.073*y;this.pivot.set(s.x+u*At(o.yaw),U,s.z+u*zt(o.yaw));let G=.174+v*.12-.039*l,C=G-o.pitch-this.incline.value+.4*this.tending,T=es(1.552,C+this.overlook*(Ut(C,1.04)-C)),{studio:N}=this,Z=N.channel,H=this.bloomView;H&&(this.time-(H.taken??H.since)>(H.taken?1.32:10)||N.enabled||x||!o.interactive||o.move.lengthSq()||!i.grounded||o.zoom!==H.zoom||zo(H.yaw-o.yaw)+zo(H.pitch-o.pitch)>.15||o.stirring)&&(H=this.bloomView=void 0);let D=Z||H?1:0,oe=N.framing=H?.taken?1-Ht(this.time-H.taken,.07,1.3):this.reduced||!e||zo(N.framing-D)<.002?D:ko(N.framing,D,Z?7:3.9,e);if(Z){let{from:A,to:W}=Z;this.channelCenter.lerpVectors(A,W,.5);let R=zo((W.x-A.x)*At(o.yaw)+(W.z-A.z)*zt(o.yaw)),O=Ut(R/(.76*t.aspect),A.distanceTo(W)/(innerHeight<500?.52:.66));this.channelRange=Ut(6,.9+O/(2*Math.tan(m*Math.PI/360))),this.channelAngle=1.28,this.channelTurn=0}else if(H){let A=this.reduced?1:Ht(this.time-H.since,0,2.45);this.channelCenter.lerpVectors(H.from,H.to,A),this.channelRange=H.range+A*(this.bloomRange(H.rise)-H.range),this.channelAngle=1.28-A*.98,this.channelTurn=H.turn*A}oe&&(k+=(this.channelRange-k)*oe,this.pivot.lerp(this.probe.subVectors(this.channelCenter,this.world.origin),oe),H?.taken&&(this.pivot.y+=2.25*zt(oe*Math.PI)),T+=(this.channelAngle-T)*oe);let ae=o.yaw+this.channelTurn*oe,ve=this.aboveGround(T,k,ae)-T;this.lift=e?ko(this.lift,ve,ve>this.lift?15:4,e):ve;let ce=es(1.552,T+this.lift),se=this.clearance(ce,k,ae);se<3.3&&ve>this.lift&&(this.lift=ve,ce=T+ve,se=this.clearance(ce,k,ae));let I=es(k,Ut(3.28,k*oe,se)),P=this.boom.follow(I,I<this.boom.value?13:9,oe?0:e);this.world.shore.cut=H?oe*Ut(0,P-2.35):se<P-.05?P-.29:0,t.position.copy(this.pivot).addScaledVector(this.arm,P);let z=this.studio.enabled?es(.26,86/innerHeight):o.active?0:v*.17;this.framing=e&&!this.reduced?ko(this.framing,z,8,e):z;let M=(G*es(1,P/4.55)-this.framing)*(1-oe)-.06*oe,B=h*.005*At(r)-n*(.023*a+.023*l),L=.0023*h*(zt(2*r)-.62*f),j=!o.active&&!this.journal.visit&&!this.reduced?.079*zt(this.time*.18):0;this.titleAngle=this.reduced?0:ko(this.titleAngle,j,4.2,e),t.rotation.set(li(M-ce+L,-1.55,.36),-ae+this.titleAngle,B),!o.active&&!this.journal.visit&&this.journal.seed===73091&&this.world.origin.z===-64&&(t.position.set(-12+this.titleAngle*12,33,21),t.lookAt(-5+v*7,28,.4),this.world.shore.cut=0),t.updateMatrixWorld()}move(e,t){let{controls:o,motion:s,feet:i,local:r,world:n}=this;this.studio.enabled&&(s.run>0||s.slide>0)&&this.halt(),s.grounded&&(this.planted.copy(i),this.plantedOnBed=n.shore.onBed||n.shore.underfoot?.kind==="pool",this.plantedSlope.copy(s.incline));let a=s.water;s.flowing=o.interactive&&!o.carving&&!this.studio.enabled&&!this.gardenView&&s.grounded&&n.shore.onBed&&n.currents.at(i.x,i.y,i.z,a),s.flowing&&(a.z-=i.x,a.w-=i.z);let l=o.takeJump(s.canJump,e),h=s.gifts.left.glide>0&&o.interactive&&!this.studio.enabled&&!o.browsing,c=o.takeSlide(s.canSlide&&!l,e,s.flowing,h);c&&h&&!s.flowing&&s.velocity.lengthSq()<.81&&!o.move.lengthSq()&&s.velocity.set(zt(o.yaw),-At(o.yaw));let f=s.grounded?n.shore.underfoot:void 0,u=s.advance(e,r,n.shore,o.move,c,l,o.leaping);f&&!s.grounded&&Nc(f,this.planted,this.anchorage),i.addVectors(n.origin,r),n.follow(i),r.subVectors(i,n.origin),this.drive.set(zt(s.heading),-At(s.heading),s.run,s.slide),this.contactPaint(e,u,t),(!this.studio.drawing||u>1e-4)&&this.cameraRig(e),o.active&&s.grounded&&(u>1e-4||s.landing)&&this.journal.remember(this.restingFeet,o.yaw,o.pitch,s.heading)}contactPaint(e,t,o){let{motion:s,foot:i,feet:r,world:n,drive:a}=this,{velocity:l,stride:h,pace:c,run:f,jumped:u,landing:p}=s,{pulse:m,pulseInfo:v}=this.field,b=s.sliding&&s.grounded,y=u||p>0,x=n.shore.onBed||n.shore.underfoot?.kind==="pool";if(this.stepAge+=e,i.impact=0,y){this.stepAge=0,this.bedStep=u?!s.secondJump&&this.plantedOnBed:x;let g=this.pulseAt.copy(u&&!s.secondJump?this.planted:r);s.secondJump&&this.sound.chime(3,.55,0);let k=u?-1+.12*f:.25+.75*p;m.w=k,v.set(0,this.bedStep?1:0),i.x=g.x,i.y=g.y,i.z=g.z,i.vx=l.x,i.vz=l.y,i.radius=u?.64:.74+.4*p,i.impact=this.bedStep?u?.96:1.25+.85*p:0,o.burst(i,k,u?this.plantedSlope:s.incline),this.sound.burst(k),p&&n.resonance.strike(r,k)}else if(b||s.step){this.stepAge=0,this.bedStep=x;let g=Math.floor(h/Math.PI),k=b?0:g&1?-1:1,w=.5*(h/Math.PI-g),S=b?.13:.04+(.5*Yr(f)-w)*Xr(f)*c;i.x=r.x-a.y*k*.15+a.x*S,i.z=r.z+a.x*k*.15+a.y*S;let U=s.incline,G=U.x*(i.x-r.x)+U.y*(i.z-r.z);if(i.y=r.y+li(G,-.39,.39),i.vx=l.x,i.vz=l.y,i.radius=b?.73:.45+.11*f,b)this.skimming||(i.impact=this.bedStep?1:0,this.sound.skim(),this.sprayDistance=.55),this.sprayDistance+=t,this.sprayDistance>=.55&&(this.sprayDistance%=.55,o.skim(i,.53+.47*f,U));else{let C=es(1,.57+.37*c+.1*f);i.impact=this.bedStep?C:0,o.splash(i,C,k<0?0:1,U),this.sound.step(C,k*.32)}}if(!y&&m.w&&(v.x+=e,v.x>=1.6&&(v.x=2,m.w=0)),m.w&&(m.x=this.pulseAt.x-n.origin.x,m.y=this.pulseAt.y,m.z=this.pulseAt.z-n.origin.z),this.flight.set(ko(this.flight.x,s.grounded?0:1,s.grounded?25:18,e),li(s.vertical/9,-1,1),Ut(0,m.w)*(1-Ht(v.x,.012,.36)),Ut(0,-m.w)*(1-Ht(v.x,0,.3))),this.skimming&&!b&&!s.step&&!y&&(this.stepAge=.16,this.sound.cue("slide",.28)),this.skimming=b,i.pressure=this.bedStep&&s.grounded?b?1:(1-Ht(this.stepAge,.082,.36))*.97:0,this.imprint.set(i.x-n.origin.x,i.y,i.z-n.origin.z,this.bedStep?1:es(1,this.stepAge)),this.restTime=this.controls.resting?this.restTime+e:0,this.restTime>.46&&!this.reduced&&s.grounded&&n.shore.onBed){let g=this.restTime-.46,k=.5-.5*At(.716*g+.17*zt(1.23*g));i.x=r.x,i.y=r.y,i.z=r.z,i.vx=.23*At(.55*g),i.vz=.22*zt(.55*g),i.radius=.47+.72*k,i.pressure=.16*k}}stir(e,t){let{camera:o,controls:s,brush:i,pick:r,world:n,studio:a}=this,{origin:l,shore:h}=n;i.impact=0,s.tap&&(this.tapping=.15);let c=s.tap||s.stirring||this.tapping>0,f=!1;if(a.drawing?(c=!0,this.touch.copy(a.tip)):c&&(r.setFromCamera(s.cursor,o),h.cast(r.ray.origin,r.ray.direction,21,"hand"),c=!!h.target,f=h.target?.kind==="bed"||h.target?.kind==="pool",this.touch.addVectors(h.point,l)),c){let u=!this.held||s.tap,p=u?1:1-h1(-16*e),m=(this.touch.x-i.x)*p,v=(this.touch.z-i.z)*p;i.x+=m,i.z+=v,i.y+=(this.touch.y-i.y)*p,i.vx=u?0:m/e,i.vz=u?0:v/e;let b=es(1,Vs(i.vx,i.vz)*.18);i.radius=u?.65:ko(i.radius,.84-.18*b,5.6,e),i.impact=f&&(u||!i.pressure)?1:0,i.pressure=f?1:0,this.pull+=u?0:Vs(m,v),(u||b>.18&&this.time>=this.nextStrike)&&(n.resonance.strike(this.touch,.62+.38*b),this.nextStrike=this.time+1.95),!a.drawing&&(u||this.pull>1.26)&&(this.sound.stroke(.5+.36*b,s.cursor.x),f&&t.splash(i,u?.87:.45,2),this.pull=0),this.touchWorld.w=u?.68:ko(this.touchWorld.w,1,13,e)}else i.pressure=0,this.touchWorld.w*=h1(-2.35*e),this.held&&!a.enabled&&this.sound.cue("release",.38,s.cursor.x);this.touchWorld.set(i.x-l.x,i.y,i.z-l.z,this.touchWorld.w),this.held=c,this.tapping-=e,s.tap=!1}garden(e,t){let{controls:o,feet:s,brush:i,petals:r,gate:n,mix:a,drip:l}=this,h=n.x-s.x,c=Ys-s.z,f=Vs(h,c),u=this.held&&!this.studio.enabled&&zo(i.x)<2.95&&zo(i.z-Ys)<3.95&&zo(c)>.79,p=u?i.x:s.x,v=(u?i.z:s.z)-Ys,b=.14+.23*zt(v*1.06),y=1-Ht(zo(v),.56,2.31),x=(1-Ht(zo(p-b),.32,1.15))*(1-Ht(zo(v-1.58),1.52,2.76)),g=Ut(y,x*.87)*(1-Ht(zo(p),2.02,3.15));if(g>.03){let k=li(p,-1.97,2.22);n.z<.032&&(this.split.value=k),n.x=ko(n.x,k,9.7,e)}n.z=ko(n.z,g,g>n.z?7.7:1.93,e),n.y=ko(n.y,g,g>n.y?2.8:5.1,e),n.w=ko(n.w,n.z,5.5,e),!this.crossed&&n.z>.57?(this.crossed=!0,this.sound.cue("gate",.82,a.pan)):this.crossed&&n.z<.41&&(this.crossed=!1,t.closeSeam(n.x),this.sound.cue("release",.54,a.pan));for(let k=0;k<Dn.length;k++){let w=Dn[k],S=1-Ht(Vs(w[0]-s.x,w[2]-s.z),.64,3.28),U=this.held?1-Ht(Vs(w[0]-i.x,w[2]-i.z),.35,2.95):0,G=this.field.pulse.w>0?this.field.pulse.w*(1-Ht(this.field.pulseInfo.x,.18,.94))*(1-Ht(Vs(w[0]-this.pulseAt.x,w[2]-this.pulseAt.z),1.25,5.8)):0,C=Ut(S,U,G,k===0?n.z*.79:0),T=r.getComponent(k);r.setComponent(k,ko(T,C,C>T?3.6:1.18,e)),T<.62&&r.getComponent(k)>=.62&&this.sound.cue("bloom",.65,.51-k*.27)}if(a.canopy=Ut(1-Ht(Vs(s.x-qo[0],s.z-qo[2]),1.24,7.6),.88*os(this.journal.seed,s.x,s.z)),a.falls=1-Ht(f,.86,9.73),a.pan=(h*At(o.yaw)+c*zt(o.yaw))/Ut(1,f),this.rill.falls>a.falls&&(a.falls=this.rill.falls,a.pan=this.rill.pan),a.opening=n.z,a.stirring=this.touchWorld.w,a.habitat=this.world.habitat,a.rest=Number(o.resting),a.run=this.motion.run,a.slide=this.motion.grounded?this.motion.slide:0,l.impact){let k=l.x-s.x,w=l.z-s.z,S=Vs(k,w);t.splash(l,l.impact,3),this.sound.drop(l.impact/(1+.087*S),(k*At(o.yaw)+w*zt(o.yaw))/Ut(1,S))}this.sound.update(e,a)}beads(e,t){let o=t.update(e,this.time,this.world.origin,this.touchWorld,this.feet,this.motion.landing,this.reduced,this);if(!o)return;let s=o.p.x-this.feet.x,i=o.p.z-this.feet.z,r=Vs(s,i),n=(s*At(this.controls.yaw)+i*zt(this.controls.yaw))/Ut(1,r);this.sound.cue("pearl",es(1,o.size*5)/(1+.11*r),n)}update(e,t,o){this.time+=e,this.controls.update(e);for(let s of this.world.cells.values())s.site==="drift"&&ou(s,this,e);this.move(e,t),this.studio.update(this.controls.cursor,this.controls.active&&this.controls.hover,e),this.stir(e,t),this.drip.impact=0,t.nectar(this.time,this.drip,this),this.beads(e,o),this.world.resonance.update(e,this.world.origin,this.feet,this.controls.yaw,this.reduced,this.sing),this.garden(e,t),this.field.follow(this.feet.x,this.feet.z,this.world.origin.x,this.world.origin.z)}flow(e){let t=this.skimming?this.motion.slide:0;this.field.update(e,this.foot,this.brush,this.drip,this.bedStep?t:0,this.bedStep?0:t,this.paint),this.paint.count=0}};var Fu=`varying vec3 vRay;
vec3 dab(vec2 p,vec2 center,vec2 width) {
vec2 q=(p-center)/width;
return vec3(.5*min(width.x,width.y)*(1.-dot(q,q)),q);
}
vec3 foldCloud(vec3 a,vec3 b) {
return vec3(max(a.x,b.x),mix(a.yz,b.yz,smoothstep(-.028,.028,b.x-a.x)));
}
vec3 peony(float column,vec2 p) {
float k=mod(column,8.);
vec4 s=lattice(vec2(k,71.));
if (k==7.) s=vec4(.21,.42,-.23,.18);
if (k==0.) s=vec4(.04,.09,.26,-.11);
p-=vec2(column+.5+.17*s.z,.201+.137*s.x);
float rise=.152+.236*s.y;
vec3 bank=dab(p,vec2(.0,.0),vec2(.424+.203*s.w,.065+.043*s.x));
bank=foldCloud(bank,dab(p,vec2(-.242,.058),vec2(.155-.09*s.z,.102+.077*s.w)));
bank=foldCloud(bank,dab(p,vec2(.231,.065),vec2(.172+.094*s.x,.104-.072*s.z)));
bank=foldCloud(bank,dab(p,vec2(.24*s.z,rise),vec2(.183+.089*s.y,.146+.092*s.x)));
bank=foldCloud(bank,dab(p,vec2(-.14,rise*.73),vec2(.126+.068*s.w,.121+.068*s.y)));
return foldCloud(bank,dab(p,vec2(.141,rise*.81),vec2(.139-.048*s.w,.095+.053*s.z)));
}
void main() {
vec3 d=normalize(vRay);
float h=sat(d.y), mu=sat(dot(d,SUN)), warmth=sq(sq(mu));
float pixel=max(.00018,length(fwidth(d))*.48);
vec3 color=horizon(d);
vec2 wind=turn(d.xz/(.21+h),-.51)*vec2(1.83,9.1);
wind.x-=uTime*.007;
vec4 gust=lattice(wind*.51);
wind.y+=1.13*gust.r;
vec4 veil=lattice(wind);
float wisp=.64*veil.a+.39*gust.b+.16*lattice(wind*vec2(2.3,4.1)).g;
float silk=.28*smoothstep(.08,.32,wisp)+.24*smoothstep(.238,.27,wisp);
vec3 high=vec3(1.57,.646,.72)+warmth*vec3(.45,.16,-.24);
high=mix(high,vec3(.7,1.,1.16),uDusk.x);
color=mix(color,mix(high,vec3(.146,.083,.372),uDusk.z),silk*smoothstep(.1,.42,h));
if (uDusk.z>.32) {
vec2 place=59.*d.xz/(1.+h);
vec3 dotInk=n4(floor(place)*3.371).rgb;
vec2 delta=fract(place)-.5-.31*dotInk.xy;
float size=.0011+.58*sq(59.*pixel);
float stars=.0031/size*exp(-dot(delta,delta)/size)*smoothstep(.19,.53,dotInk.b);
color+=stars*vec3(1.32,1.28,1.61)*smoothstep(.03,.32,h)*smoothstep(.32,.87,uDusk.z);
}
float radius=length(d-SUN);
float sun=1.-smoothstep(.053-pixel,.053+pixel,radius);
color+=mix(vec3(2.42,1.32,.38),vec3(.68,.79,1.68),uDusk.z)*exp(-17.*radius);
color+=sun*mix(vec3(6.2,5.35,2.92),vec3(1.67,2.,3.4),uDusk.z)*(1.-.24*sat(sq(radius/.053)));
if (h>.025 && h<.91) {
vec2 compass=vec2(dot(d.xz,vec2(-SUN.z,SUN.x)),dot(d.xz,SUN.xz));
float azimuth=atan(compass.x,compass.y)*(8./TAU);
vec2 q=normalize(d.xz)*(3.8+8.7*h)-vec2(.019,.004)*uTime;
vec4 curl=lattice(q);
vec4 bud=lattice(q*2.37+.7*curl.rg);
vec4 fringe=lattice(q*5.3+.85*bud.gb);
float nib=lattice(q*12.8+fringe.rb).a;
vec2 p=vec2(azimuth+.045*sin(.034*uTime),h)+.059*curl.gb+.021*bud.rg;
float column=floor(p.x);
float other=column+(fract(p.x)<.5 ? -1. : 1.);
vec3 bank=foldCloud(peony(column,p),peony(other,p));
float scallop=.045*(.22-abs(bud.b))+.021*(.19-abs(fringe.a))+.004*nib;
float edge=bank.x+scallop-.18*(1.-smoothstep(.1,.245,radius));
float density=smoothstep(-pixel,pixel,edge)*smoothstep(.025,.145,h);
float side=-compass.x*inversesqrt(.038+sq(compass.x));
float facing=dot(bank.yz,vec2(.67*side,.72))+.53*curl.a+.31*bud.g+.11*fringe.r;
float cavity=smoothstep(.014,.134,edge+.036*bud.r+.018*fringe.g);
float cap=smoothstep(.01,.47,facing+.12*curl.y-.17*cavity);
float blush=.73*smoothstep(-.98,.61,facing)+.27*smoothstep(-.42,-.15,facing);
vec3 shadow=mix(vec3(.274,.15,.432),vec3(.73,.174,.318),warmth);
vec3 pink=mix(vec3(1.08,.326,.614),vec3(1.56,.337,.287),warmth);
vec3 peach=mix(vec3(1.61,.646,.72),vec3(2.17,.86,.318),warmth);
shadow=mix(shadow,vec3(.075,.26,.33),.78*uDusk.x);
shadow=mix(shadow,vec3(.115,.056,.32),.87*uDusk.z);
pink=mix(pink,vec3(.34,.63,.84),uDusk.x);
pink=mix(pink,vec3(.184,.048,.318),uDusk.z);
peach=mix(peach,vec3(1.,1.26,1.12),uDusk.x);
peach=mix(peach,vec3(.39,.242,.626),uDusk.z);
vec3 bankColor=mix(shadow,pink,blush);
bankColor=mix(bankColor,peach,cap*(.57+.35*smoothstep(.22,.86,facing)));
bankColor*=1.-cavity*(.075+.24*(1.-cap))*vec3(.96,.89,.51);
bankColor+=vec3(.59,.276,.144)*exp(-abs(edge)*32.)*(.29+.71*cap)*(.53+.47*warmth);
bankColor+=vec3(.32,.25,.27)*uDusk.y*(.4+.6*cap);
float cut=facing+.29*bud.a+.19*fringe.g+.045*nib;
float lining=1.-smoothstep(.002,.012+pixel,abs(edge));
float rim=lining*(.22+.78*smoothstep(-.34,.65,cut));
rim+=.42*(1.-smoothstep(.012,.084,abs(cut-.38)))*sat(.46+curl.x);
bankColor+=vec3(1.33,.69,.295)*rim*(.49+.82*warmth);
color=mix(color,bankColor*(1.-.53*uDusk.z),density);
}
gl_FragColor=vec4(color,1.);
}
`;var Iu=`uniform sampler2D uThrough, uReflection;
uniform vec2 uPixel;
uniform float uCut;
uniform vec4 uDrive;
varying vec3 vPos;
varying vec3 vNormal;
varying vec2 vUv;
varying float vEnergy;
varying vec4 vFilm;
varying vec4 vLayersA, vLayersB;
vec3 clayDye(float fold, float stream) {
float radius=min(.5,.009+.56*fwidth(fold));
float lo=fract(fold)-radius, hi=lo+2.*radius;
float lod=paintLod(stream);
float start=0.;
vec3 dye=vec3(0.);
for (int i=0;i<8;i++) {
vec4 layers=i<4 ? vLayersA : vLayersB;
float width=layers[i&3];
if (width<=0.) continue;
float end=start+width;
float area=max(0.,min(hi,end)-max(lo,start))
+max(0.,min(hi-1.,end)-start)
+max(0.,end-max(lo+1.,start));
if (area>0.) dye+=area*samplePaint(float(i),stream,lod);
start=end;
}
return dye/(2.*radius);
}
void main() {
vec3 p = vPos;
if (uMirror>.5 && p.y<uLevel-.05) discard;
vec3 v = normalize(cameraPosition-p);
vec3 n = normalize(vNormal);
if (dot(n,v)<0.) n = -n;
float kind = vInk.x, id = vInk.y, scale = vInk.z;
vec2 uv = vUv;
uv.x += dot(vFilm.xy,vec2(.079,-.054))*uv.x*(1.-uv.x)*4.;
float shear = dot(vFilm.xy,vec2(.083,.104));
if (kind>.5 && kind<1.5) shear *= 4.*uv.y*(1.-uv.y);
uv.y += shear;
if (uMirror<.5 && uCut>0. && abs(kind-4.)>.5 && distance(cameraPosition,p)<uCut) discard;
float t = uTime;
float across = uv.y*TAU;
float u = uv.x;
vec3 receiver = p;
if (abs(kind-1.)<.001 && scale<1.005 && dot(n,KEY)<0.) {
float belly=16.*vUv.x*(1.-vUv.x)*vUv.y*(1.-vUv.y);
receiver-=n*(.132*scale*sqrt(max(0.,belly)));
}
float sun = sunlit(receiver,n);
bool touched = vFilm.w+fwidth(vFilm.w)>0.;
bool folded = kind<.5 || abs(kind-5.)<.5;
vec2 where = vec2(0.), dye = vec2(0.);
if (abs(kind-8.)<.5) where=inkSpace(vUv+vFilm.xy);
else if (kind<7.5) {
vec2 surface = p.xz+vFilm.xy;
if (folded || touched) where=inkSpace(surface);
bool dyed = kind<2.5 || folded || kind>6.5 || touched;
if (dyed && bayBlend(surface+uOrigin.xz)>0.) dye=province(surface);
}
float wild = dye.y;
vec3 color;
if (kind < .5) {
float life = t*.125 + id;
vec2 r = vec2(cos(across),sin(across));
vec2 q = vec2(11.*u+.24*sin(life+across)+.29*where.y,2.1*r.y+1.2*r.x+.18*p.y);
q.x -= .34*sin(life);
vec2 flow = knead(q,life);
float b = across/TAU*3.+.205*flow.y+.132*flow.x+.134*sin(16.*u+life+flow.y*3.1);
float s = b+.027*sin(11.*b+2.5*flow.x)+.009*sin(46.*b-1.2*flow.y);
float micro = thread(s*13.+flow.y,.072);
float copper = thread(s*1.68+flow.y*.41+.02*sin(life*3.),.014)*(.5+.49*cos(3.*flow.y+life));
float seam = uv.y-.171-.037*sin(6.42*u+life*.23)-.009*sin(flow.x*5.2);
copper = max(copper,thread(seam,.0014+.0011*cos(15.*u))*smoothstep(.23,.49,u));
float grain = n4(vec2(flow.x*5.1,s*214.)).r;
float lentil = smoothstep(-.55,.8,sin(q.x*1.17+q.y*.52+sin(life)*.3)+n4(q*.83).x);
vec3 base = mix(paint(0.,s),paint(1.,s*.73+.15*flow.y),lentil*.82);
float wallLod = paintLod(s+.21);
vec3 river = wild>0. ? sampleLocal(dye,-1.15+.86*lentil,s+.21,wallLod) : vec3(0.);
base = mix(base,river*.78,wild);
if (vInk.w<-.5) {
float fire=smoothstep(-.73,.84,sin(TAU*s)+.48*flow.x);
river=mix(vec3(.26,.052,.012),vec3(1.35,.69,.045),fire);
base=mix(base,river,.94);
}
float porcelain = smoothstep(.38,.87,.42*cos(q.y*2.14+flow.x)+.32*sin(flow.y+life*.28)+n4(flow).y);
base = mix(base,paint(6.,s+.02),porcelain*(.88-.41*wild));
base = mix(base,vec3(1.28,.245,.036),copper*.87);
float under = smoothstep(-.2,.68,sin(4.1*flow.y+s*8.6-life));
vec3 heart = mix(vec3(.005,.8,1.36),vec3(1.31,.025,.45),under);
base = mix(base,mix(heart,river*1.43,wild),sat(vEnergy*.88));
base = base*(1.+.16*grain+micro*.14) + vec3(.21,.26,.38)*micro*.32;
vec2 veil=mat2(.8,-.6,.6,.8)*(vec2(flow.x*5.,b*8.5)+1.39*q+.63*sin(flow.yx*4.+life));
vec4 drift=n4(veil);
vec2 pull=mat2(1.28,1.72,-1.72,1.28)*veil+2.9*drift.zw;
vec4 foamlet=n4(pull);
float border=.54*drift.x+.36*foamlet.a+.196*sin(b*14.+flow.y*3.)-.13;
float aa=max(.012,.63*fwidth(border));
float density=smoothstep(.05,.78,.3+.49*cos(6.1*b+drift.y+life*.22)+.36*drift.b);
float lace=density*(1.-smoothstep(.089,.31,aa));
float line=(1.-smoothstep(.006,.041+aa,abs(border)))*lace;
float bubble=smoothstep(-.19,.18,border)*density;
float back=smoothstep(.06,.39,foamlet.x+.27*drift.a);
base*=1.+.29*drift.y+.17*foamlet.z-.19*bubble-.17*back*lace;
float groove = .023*sin(b*TAU*1.24)+.014*sin(3.*flow.y+flow.x)+.017*drift.a+.011*bubble;
vec3 brush = striae(p,n,b*34.+2.3*flow.x+.67*flow.y);
n = relief(p,n,groove*min(scale,1.));
n = normalize(n-brush*(.057-.023*porcelain));
color = litVarnish(base,n,v,p,.86+.33*porcelain+.19*under+.24*vEnergy,b,sun);
float trans=sq(1.-sat(dot(n,v)))*(.37+.63*sat(dot(-v,SUN)));
vec3 shell=mix(vec3(.162,.67,.85),vec3(1.57,.83,.31),sat(lentil+.44*porcelain));
color+=(shell+.37*base)*(.25*line+.39*trans*(.47+bubble))*(.18+.82*sun);
color+=mix(base,vec3(.26,.67,.79),.41)*back*lace*(.041+.23*sun);
float bounce = max(0.,-n.y)*(.21+.2*cos(where.y+life*.45));
color += vec3(.014,.175,.4)*bounce+vec3(.49,.085,.025)*copper;
color += base*mix(vec3(.11,.19,.49),vec3(.29),wild)*(.5+.5*sin(q.y*3.1-life+flow.x));
float foam = flecks(q*vec2(14.,26.)+flow,vEnergy);
color += (.28+.51*sun)*foam+base*vEnergy*.72;
color += mix(vec3(.02,.94,1.14),river,wild)*smoothstep(.38,.95,cos(s*TAU+flow.x*2.))*.43*under;
if (uMirror<.5) {
vec3 r=reflect(-v,n);
vec3 window=environmentLobe(uReflection,r,1.72+1.75*porcelain+.51*back);
color+=window*(.092+.49*trans+.13*porcelain+.09*bubble);
}
} else if (kind < 1.5) {
bool trumpet=abs(scale-.67)<.001;
bool leaf=abs(scale-.52)<.001 || abs(scale-.49)<.001;
float x=vUv.x;
float crosswise=trumpet ? sin(3.*TAU*vUv.y) : 2.*vUv.y-1.;
float f=trumpet ? sin(3.*across) : 2.*uv.y-1.;
float w=abs(crosswise);
float edge=trumpet ? smoothstep(.81,1.,x) : max(smoothstep(.71,1.,w),smoothstep(.8,1.,x));
float tip=smoothstep(.44,1.,x);
float resolve=1.-smoothstep(.016,.055,max(fwidth(x),fwidth(crosswise)));
float spine=crosswise+.046*sin(x*6.8+id)*sin(x*3.14159);
float keel=exp(-sq(spine/(.062-.035*x)));
float capillary=keel*resolve;
float groove=exp(-sq((abs(spine)-(.083-.049*x))/.021));
float shoulder=groove*resolve;
float branchX=abs(spine);
float branchY=x*(7.+2.*sin(id))+.15*sin(8.*x+id)+.14*spine;
float bough=branchY-branchX*(.71+1.04*branchX);
float fork=bough+.86*max(0.,branchX-.27);
float neck=smoothstep(.03,.18,x)*(1.-smoothstep(.78,.97,x));
float branches=thread(bough,.063-.04*w);
float fans=thread(fork,.039)*smoothstep(.24,.48,w);
float vein=sat(branches+.71*fans)*neck*(1.-edge);
float velvet=spine*(16.+4.*cos(id))*(.66+.37*x)+.53*sin(7.1*x+3.*spine+id);
float silk=thread(velvet,.08);
vec2 flock=vec2(47.*x+id,5.5*velvet);
float pile=lattice(flock).r*(1.-smoothstep(.21,.92,length(fwidth(flock))));
float s=f+.096*sin(6.*u+id+1.5*f)+.08*f*cos(4.*u+id);
vec2 q=vec2(s*4.,u*3.-t*.048);
vec4 marble=lattice(q*1.84+id);
float streak=s*1.83+.18*marble.x+.079*lattice(q*3.56-.56*marble.rb).g+.052*cos(id+5.3*u+t*.13)+.13*u;
float thin=thread(streak*18.,.033);
float lamina=streak+id*.17;
float petalLod=paintLod(lamina);
vec3 base=samplePaint(2.,lamina,petalLod);
base.b+=.28*base.r*smoothstep(-.77,.62,cos(id+u*2.17+f));
base=mix(base,paint(7.,streak*.56+u),.37*tip+.25*sq(cos(id)));
vec3 sap=vec3(1.07,.198,.042);
if (wild>0.) {
float lipDye=(leaf ? .89 : 3.05)+.36*cos(id);
vec3 petal=sampleLocal(dye,lipDye+.53*tip+.25*marble.y,lamina,petalLod);
base=mix(base,petal,wild);
sap=mix(sap,sampleLocal(dye,lipDye+.36,.26,3.),wild);
}
float inner=.48+.33*sin(f*3.+id)+.19*cos(u*8.3+id);
base*=.42+.71*inner+.31*marble.a+.14*silk+.22*pile-.16*shoulder;
base+=sap*(.21*vein+.083*thin+.36*capillary)*(.69+vEnergy);
vec2 cell=vUv*vec2(8.,7.)+floor(4.*id);
vec4 seed=textureLod(uNoise,(floor(cell)+.5)/256.,0.);
vec2 offset=fract(cell)-.5-.48*(seed.xy-.5);
float radius=.063+.151*seed.z;
float footprint=length(fwidth(cell))/radius;
float density=smoothstep(.69,.92,seed.w)*neck;
float visible=1.-smoothstep(.36,1.21,footprint);
float d=length(offset)/radius;
float dew=density*visible*(1.-smoothstep(.79,1.08,d));
float lens=sqrt(max(0.,1.-d*d))*density;
float ring=density*visible*(1.-smoothstep(.02,.24,abs(d-1.)));
float ridge=.012*sin(s*28.+marble.g)+.003*sin(streak*26.)
+.024*keel-.005*groove+.005*neck*sq(.5+.5*cos(TAU*bough))+.015*edge;
vec3 brush=striae(p,n,velvet*TAU);
vec3 slope=surfaceSlope(p,n,ridge)*resolve+surfaceSlope(p,n,.31*radius*lens)*visible;
slope*=scale;
n=normalize(n-slope*inversesqrt(1.+2.*dot(slope,slope))-.061*brush);
float grazing=sq(1.-sat(dot(n,v)));
float back=sat(.19-.81*dot(n,KEY));
float forward=sq(sat(dot(-v,SUN)));
float tissue=sat(.12+.64*edge+.28*tip+.13*marble.b+.13*vEnergy);
float path=(.94-.74*tissue+.66*capillary+.34*vein)*(1.+.34*grazing);
vec3 pigment=clamp(.7*base+.3*sap,0.,1.);
vec3 scatter=(.16+pigment)*exp(-(2.91-2.37*pigment)*path);
float gloss=.35+.35*tissue+.16*vein+.13*vEnergy;
color=litVarnish(base*(1.-.39*ring),n,v,p,mix(gloss,1.29,dew),s,sun);
color+=scatter*vec3(1.32,.92,.69)*(.13+sun*back*(1.11+1.77*forward));
color+=mix(sqrt(pigment),vec3(1.,.76,.52),.27)*grazing*(.37+.23*pile)*(1.-dew);
color+=vec3(1.06,.83,.65)*lens*visible*sat(dot(n,-KEY))*(.25+.89*sun);
float lit=exp(-x*5.8)*(.94+vEnergy*1.54)+vEnergy*.094;
color+=vec3(1.76,.39,.026)*lit*(.31+capillary+vein*.85);
color+=sap*(sq(sq(edge))+.21*capillary)*(.2+.35*back+.78*vEnergy);
float pollen=flecks(vUv*vec2(41.,29.)+floor(id*11.),.67+.29*vEnergy);
color+=vec3(2.12,1.22,.33)*pollen*(.31+.69*sun)*(1.-smoothstep(.13,.68,x));
color+=base*(.16+.26*inner)+sap*vEnergy*(.28+vein*.73+thin*.32);
} else if (kind < 2.5) {
float twist=5.*u+.52*t+id;
vec2 bark=vec2(cos(across),sin(across));
vec4 knot=n4(4.8*bark+vec2(1.31,6.72)*u+id);
float lane=uv.y*2.+u*.4+.087*sin(twist)+.088*knot.r;
float vein=lane+.045*sin(TAU*3.*lane-u*3.+.22*t)+.027*knot.z;
float ridge=.5+.5*cos(TAU*lane*3.+1.19*knot.y);
float skin=.034*ridge+.013*knot.r+.009*sin(7.*across+3.*u+id);
vec3 brush=striae(p,n,TAU*lane*6.+.78*knot.b);
float detail=1.-smoothstep(.042,.25,fwidth(lane));
n=normalize(mix(n,relief(p,n,skin),detail)-.066*brush);
float sap=thread(lane,.018+.009*knot.b);
float twin=thread(vein+.072+.02*knot.g,.009);
vec3 body=paint(3.,vein);
vec3 base=mix(body,.69*localPaint(dye,.85,vein),wild);
base*=.47+.43*ridge+.32*knot.z;
float pulse=exp(-sq(7.*sin(3.14159*(u-t*.091-id*.335))));
color=litVarnish(base,n,v,p,.73+.41*ridge+.24*vEnergy,lane,sun);
color+=vec3(1.24,.502,.072)*(sap+.52*twin+.76*vEnergy)*(.16+.63*pulse+.32*sun);
color+=base*(.16+.35*sq(1.-sat(dot(n,v))));
} else if (kind < 3.5) {
float a = sat(dot(v,n));
float ring = sq(1.-a);
if (scale>1.05 && scale<1.21) {
float lobe=.5+.5*cos(6.*across+.86*u);
float split=smoothstep(.68,.97,u);
float grit=flecks(vUv*vec2(9.,12.)+floor(7.*id),1.);
vec3 gild=mix(vec3(.37,.028,.007),vec3(1.52,.71,.052),.32+.58*lobe);
if (scale>1.15) gild=mix(vec3(.29,.009,.068),gild,split);
color=gild*(.57+sun*sat(.21+.79*dot(n,KEY))+.49*vEnergy)
+vec3(1.76,1.12,.39)*(.32*ring+grit*(.5+sun));
} else {
vec3 r = reflect(-v,n);
vec3 lens = refract(-v,n,.71);
float bright = .35+.55*max(0.,-r.y)+.19*sin(id+u*5.1+t*.52);
vec3 syrup = mix(vec3(.54,.021,.001),vec3(1.46,.53,.01),bright);
color = litVarnish(syrup,n,v,p,1.36,bright,sun);
float caustic = exp(-sq((lens.y+.18+.21*lens.x)*12.));
color += scale*(vec3(1.46,.39,.006)*(.08+1.14*bright+vEnergy)+vec3(1.2,.86,.14)*ring);
color += vec3(4.7,3.8,1.83)*pow(sat(r.y),19.) + vec3(2.7,1.43,.076)*caustic;
color += vec3(4.1,3.4,1.96)*pow(sat(dot(r,vec3(.45,.61,.65))),44.);
}
} else if (kind < 4.5) {
float stream = u*17.4-t*3.2+id;
float phase = id*.1297+.22*sin(u*2.8+id)+uv.y*.37+.048*cos(stream);
float fib = thread(uv.y*4.+.27*sin(u*8.+id),.039);
float drip = pow(.5+.5*cos(stream),8.);
float gold = 1.-smoothstep(.01,.084,abs(vInk.z-.14));
float side = smoothstep(.73,2.4,abs(vInk.z));
vec3 base = mix(paint(4.,phase),vec3(.92,.83,.63),gold);
base = mix(base,paint(7.,phase+.07),.77*side);
n = normalize(n-.051*striae(p,n,across*3.+.61*sin(stream)));
float grazing = sq(1.-sat(dot(n,v)));
vec3 tint = mix(vec3(.005,.83,1.12),vec3(.89,.018,.43),side);
tint = mix(tint,vec3(1.8,.97,.27),gold);
color = litVarnish(base,n,v,p,1.17+.28*drip,phase,sun);
color += tint*(.155+.31*drip+.29*fib+.3*vEnergy+.54*grazing);
color += vec3(1.65,1.13,.39)*gold*(.31+vEnergy+drip*.38);
color += (.46*drip+.18*fib)*pow(sat(dot(n,v)),6.);
if (uMirror<.5) {
vec2 screen = gl_FragCoord.xy*uPixel;
vec3 through = refract(-v,n,.745);
float thickness = vInk.w*(1.+.43*drip);
vec2 shift = (mat3(viewMatrix)*(through+v)).xy*(.042+thickness*.39);
float border = min(min(screen.x,screen.y),1.-max(screen.x,screen.y));
shift *= smoothstep(.0,.073,border);
vec2 coord = clamp(screen+shift,.001,.999);
vec3 lens = texture(uThrough,coord).rgb;
lens.r = texture(uThrough,clamp(coord+.038*shift,.001,.999)).r;
lens.b = texture(uThrough,clamp(coord-.038*shift,.001,.999)).b;
float transmit = (.64-.23*side)*(1.-grazing)*(.91-.49*gold);
vec3 filterDye = mix(vec3(1.),.27+.77*tint,sat(.34+4.1*thickness));
color = mix(color,lens*filterDye+base*.29,transmit);
}
} else if (kind<5.5) {
vec2 q = where*.11+p.y*vec2(.04,.21);
vec2 flow = knead(q*2.14,t*.071);
float fold = p.y*.149+.18*sin(q.x*2.+q.y*1.5)+.123*n4(q*1.6).r+.21*flow.x+.094*flow.y;
vec3 c = mix(paint(0.,fold),paint(6.,fold*.93),.43+.31*sin(where.x*.33));
c = mix(c,localPaint(dye,.53*sin(q.y+flow.x),fold),wild*.93);
n = relief(p,n,.032*sin(fold*34.)+.01*sin(fold*66.));
color = litVarnish(c,n,v,p,.81,fold,sun);
} else if (kind<6.5) {
float b = across/TAU+.045*sin(19.*uv.x-t*.39);
float glaze = smoothstep(-.84,.61,-n.y);
vec3 lip = mix(paint(2.,b),paint(4.,(p.x+uOrigin.x)*1.71+b),glaze);
color = litVarnish(lip,n,v,p,1.1,b,sun);
color += vec3(1.5,.72,.12)*exp(-sq(12.*(p.x+uOrigin.x-.14)));
color += lip*(.21+.35*glaze);
} else if (kind<7.5) {
float streak=uv.y+.075*sin(15.*u+id-t*2.4)+id*.7;
float rivulet=pow(.5+.5*cos(29.*u-4.*t+id*1.42),11.);
vec3 base = mix(paint(4.,streak),localPaint(dye,1.57,streak+.3),wild);
float glint=thread(streak*5.+rivulet*.091,.029);
color=litVarnish(base,n,v,p,1.12+.29*rivulet,streak,sun);
color+=base*(.39+.48*rivulet+.57*vEnergy)+vec3(.36,.66,.83)*glint;
color+=vec3(1.46,.87,.29)*vEnergy*vEnergy;
} else if (kind>8.5) {
color = woodlandDye(kind,id,uv,p,n,v,sun,vEnergy);
} else {
float y=vInk.y, depth=vInk.z, face=sat(vInk.w);
vec2 q=where*vec2(1.27,1.17)+vec2(.67,-1.62)*y;
vec2 grain=knead(q,0.);
float roll=.56*grain.x+.49*grain.y+.22*y+1.26*depth;
float curl=sin(3.4*grain.x-2.32*depth+.82*sin(4.1*roll));
float sheet=roll+.119*curl+.056*sin(6.2*roll-1.8*grain.y);
float fold=2.6*sheet+.74*depth+.069*sin(15.*sheet+grain.x);
float stream=sheet+.048*sin(2.7*grain.y+.14*t+roll);
stream+=.029*sin(19.*stream+grain.y-.11*t)+.012*lattice(grain*12.).x;
vec3 poured=clayDye(fold,stream);
float filament=thread(stream*7.1+grain.y*.28,.04);
float white=thread(sheet*1.64+grain.x*.21,.012);
float lip=4.*face*(1.-face);
float edge=thread(fold,.034);
poured*=1.+.22*filament+.13*face+.12*edge;
poured+=.13*filament+vec3(1.,.78,.44)*white*.51;
vec3 brush=striae(p,n,stream*28.+1.3*grain.y);
n=relief(p,n,.008*sin(9.6*sheet)+.009*lip+.0019*cos(TAU*fold));
n=normalize(n-.038*brush);
float gloss=1.07+.27*vEnergy+.23*lip+.14*face;
color=litVarnish(poured,n,v,p,gloss,stream,sun);
color+=poured*(.35+.45*vEnergy+.21*max(0.,-n.y)+.16*face);
color+=(.18+.22*sun)*lip*(.38+poured)+.64*flecks(q*14.+grain,vEnergy);
}
float grounded = smoothstep(-.123,.57,p.y-terrainLight(p.xz).g);
color *= mix(vec3(.52,.46,.65),vec3(1.),grounded);
float draw = length(vFilm.xy);
float cut = dot(where,vec2(.81,.46))+.49*p.y+1.7*draw+.81*vFilm.z;
float cutLod = paintLod(cut);
if (vFilm.w>.001) {
float ridge = smoothstep(.004,.055,vFilm.z);
float glint = pow(sat(.37+.63*dot(reflect(-v,n),KEY)),14.);
float cord = .5+.5*cos(58.*draw+21.*vFilm.z);
float well = smoothstep(.004,.073,-vFilm.z);
float pulse = rinse(p,0.);
float press = sat(vFilm.w)*(.49+.27*well+.22*cord);
if (kind<7.5) {
vec3 stain = sampleLocal(dye,3.+.67*cord+.51*pulse,cut,cutLod);
stain = mix(samplePaint(4.,cut,cutLod),stain,wild);
color = mix(color,stain*(.9+.67*abs(pulse)+.48*glint)+.23*color,press);
}
color *= 1.-.21*well+.14*press*cord;
color += (vec3(.36,.35,.33)+.22*color)*ridge*(.21+.87*glint+.26*cord+.25*abs(pulse));
}
color = atmosphere(glazeAt(p,color,uDrive),p,v);
if (kind==4. && uMirror<.5) {
float range=distance(cameraPosition,p);
if (range<1.9) color=mix(texture(uThrough,gl_FragCoord.xy*uPixel).rgb,color,smoothstep(.78,1.9,range));
}
gl_FragColor = vec4(color,1.);
}
`;var Lu=`varying vec4 vInk;
vec3 heartwood(float id,vec2 uv,vec3 p,vec3 n,vec3 v,float sun,float energy) {
float radius=vInk.z, run=vInk.w;
float along=uv.x*abs(run), a=TAU*uv.y;
vec2 radial=vec2(cos(a),sin(a));
vec4 stain=lattice(id+radial*(1.7+2.3*radius)+along*vec2(.51,-.37));
vec2 scales=radial*(4.+7.*radius)+along*vec2(-1.12,1.38)+stain.rb*.74;
vec4 flake=lattice(scales);
float tier=floor(along*.25), eyes=max(1.,floor(radius*2.66+.5));
float across=fract(uv.y*eyes+id*.163+tier*.412)-.5;
vec2 eye=vec2(across*TAU*radius/eyes,
(along-4.*tier-2.26-.45*sin(id+a+2.*tier))*.61);
eye.x+=.19*eye.y+.067*stain.y;
float shoulder=(1.-smoothstep(.08,.73,length(eye)))*smoothstep(.24,.51,radius);
float scale=1.08+.21*sin(id+tier*3.2+a)+.13*stain.z;
vec2 centre=eye+.084*flake.rg+.12*stain.ba;
float ring=length(centre*vec2(1.18,.87))*scale;
float knot=shoulder*(1.-smoothstep(.22,.52,ring))*(.72+.49*stain.g);
float heart=1.-smoothstep(.017,.11,length((centre+vec2(.028,-.014))*vec2(1.6,.74)));
float burl=.5+.5*cos(47.*ring+4.1*eye.y+1.54*flake.a);
float warp=eye.x*shoulder*(.62+.35*stain.b);
float ribs=max(5.,floor(radius*20.+.5));
float grain=uv.y*ribs-4.2*warp+.48*sin(3.*a+along*.96+id)+.86*stain.x+.23*flake.z;
float span=fwidth(grain);
float resolve=1.-smoothstep(.13,.46,span);
float plate=.5-.5*cos(TAU*grain);
float wall=smoothstep(.018,.56,plate);
float lip=.5+.5*sin(TAU*(grain+.047));
float crest=wall*(.54+.46*lip);
float chip=0., split=0., fibre=0., hair=0.;
if (uMirror<.5) {
vec4 cut=lattice(scales*2.23+flake.gb*1.16+along*vec2(3.5,.67));
float breakage=smoothstep(-.21,.17,cut.a+.54*flake.r-.19*stain.r);
float seam=3.*grain+.25*flake.b+.16*cut.r;
split=thread(seam,.067)*(.34+.66*breakage);
chip=breakage*(.48+.52*cos(TAU*seam))+.36*cut.g;
vec2 fibres=vec2(uv.y*256.+11.*(stain.x-warp)+2.7*flake.r,along*6.4+id);
hair=1.-smoothstep(.24,1.,max(fwidth(fibres.x),fwidth(fibres.y)));
fibre=lattice(fibres).g;
}
float cleft=thread(grain,.086+.078*flake.g);
float wear=smoothstep(-.26,.36,stain.a+.39*flake.g+.16*sin(id));
float ridge=mix(.49,crest,resolve);
float curl=mix(.5,burl,1.-smoothstep(.78,2.61,fwidth(ring)*47.));
float bark=mix(ridge,.29+.62*curl,knot);
float patina=1.-smoothstep(.083,.29,span);
float flakes=chip*patina;
vec3 wood=mix(vec3(.083,.017,.032),vec3(.346,.102,.04),wear);
wood+=vec3(.239,.109,.047)*max(-.14,bark+.34*flake.r+.42*flakes+.43*hair*fibre);
wood+=vec3(.264,.157,.076)*ridge*wear*sat(.52+flake.a-.41*flakes);
wood=mix(wood,vec3(.197,.042,.019)+vec3(.415,.171,.061)*curl,knot);
float hollow=mix((1.-wall)*resolve+.54*cleft+.34*split,heart+.28*(1.-curl),knot);
float shade=1.-.71*sat(hollow);
float sap=smoothstep(.065,.49,stain.g+.35*flake.b+.19*sin(3.7*along+.72*uTime+id));
float channel=abs(fract(grain+.382)-.5);
float pool=sap*(1.-knot)*(1.-smoothstep(.008,.106+.052*flake.a,channel));
float resin=pool*resolve;
float wet=sat(.14+.27*stain.r+.27*sap+.69*energy+.88*resin);
wood+=vec3(1.14,.359,.022)*resin;
float height=.039*crest+.021*wall+.017*flake.g+.038*pool;
height=mix(height,.073+.025*burl-.088*heart,knot);
float wash=0., bead=0.;
if (run<0.) {
float head=dot(p.xz,vec2(4.,-7.))*(TAU/32.)-.76*uTime;
float tide=sin(head+.53*sin(2.*head-3.5));
float level=uv.x-.38*radial.y+.09*tide+.08*flake.a-.31+.047*(1.-wall);
float damp=smoothstep(-.186,.027,level);
wash=smoothstep(-.039,.069,level);
bead=1.-smoothstep(.002,.039,abs(level-.024));
float stream=2.43*(.87-.38*radial.y+.11*stain.x+.052*tide)+.065*sin(3.*head+7.*level);
float ribbon=.5+.5*cos(TAU*stream);
vec3 river=mix(vec3(.008,.078,.19),vec3(.015,.85,.69),ribbon);
river=mix(river,vec3(1.31,.068,.19),smoothstep(.13,.65,tide+.25*stain.y));
vec3 pour=mix(orchard(river,p.xz),vec3(1.76,.68,.074),.9*smoothstep(.75,.98,ribbon));
wood=mix(wood*(1.-.46*damp),pour,wash)+vec3(.64,.315,.082)*bead;
height=mix(height,.044+.019*ribbon,wash)+.029*bead;
shade=mix(shade,1.,wash);
wet=mix(wet,1.,damp);
}
float detail=resolve*min(1.,radius*2.);
vec3 slope=surfaceSlope(p,n,height);
if (uMirror<.5) {
slope+=(1.-wash)*(patina*surfaceSlope(p,n,.012*chip)+hair*surfaceSlope(p,n,.0038*fibre));
}
slope*=detail;
vec3 face=normalize(n-slope*inversesqrt(1.+1.49*dot(slope,slope)));
float gloss=.155+.117*bark+.72*wet*wet;
vec3 c=litVarnish(wood,face,v,p,gloss,bark,sun);
float exposed=sat(.5+.5*face.y+.34*dot(face,KEY));
c+=wood*(.114+.197*exposed+.097*wash+.59*energy);
c+=vec3(.94,.351,.058)*(resin*(1.-wash)+.39*bead)*(.35+.55*exposed+.34*sun);
return c*shade;
}
vec3 woodlandDye(float kind,float id,vec2 uv,vec3 p,vec3 n,vec3 v,float sun,float energy) {
if (kind<9.5) return heartwood(id,uv,p,n,v,sun,energy);
float u=uv.x, t=uTime*.115, a=TAU*uv.y;
float phase=.5+.5*cos(1.84*id+.43*sin(id));
vec2 radial=vec2(cos(a),sin(a));
vec2 cell=radial*1.62+vec2(3.7*u+id,1.75*u-.71*id);
vec4 swash=lattice(cell+vec2(-t*.27,0.));
float tide=sin(5.7*u-t+id+swash.x);
float detail=1.-smoothstep(.026,.119,max(fwidth(u),fwidth(uv.y)));
if (kind<10.5) {
vec2 runs=lattice(radial*(2.4+.37*tide)+cell*.83-t*.2).rg;
float line=uv.y*7.+.39*runs.y+.55*runs.x+.21*tide+.096*sin(a*4.+8.*u-id);
float copper=thread(line+.33*swash.a,.037);
float flicker=thread(line*6.+.17*swash.b,.063);
float curl=.5+.5*cos(line*TAU);
float sheen=smoothstep(.13,.96,curl+.12*swash.y);
float core=smoothstep(-.34,.42,runs.x+.5*swash.z+.17*tide);
float w=abs(radial.y);
float spine=1.-smoothstep(.012,.137,w);
float vein=8.*u-1.55*w-.38*w*w+.23*sin(5.*u+id);
float ribs=thread(vein,.067)*smoothstep(.04,.3,w);
vec3 nest=mix(vec3(.008,.089,.139),vec3(.035,.55,.302),core);
nest=mix(nest,vec3(.277,.062,.68),.34*sheen+.35*phase);
vec3 sap=orchard(nest,p.xz);
sap+=copper*mix(vec3(.63,.21,.04),vec3(1.14,.69,.092),phase)*(.78+.61*core);
sap*=.78+.16*flicker+.31*runs.x+.22*curl;
sap+=vec3(.357,.383,.092)*(.72*spine+.38*ribs);
vec3 slope=surfaceSlope(p,n,.017*curl+.034*spine+.012*cos(TAU*vein)+.007*swash.b)*detail;
n=normalize(n-slope*inversesqrt(1.+2.*dot(slope,slope)));
vec3 c=litVarnish(sap,n,v,p,.41+.34*sheen+.21*spine,curl,sun);
float grazing=sq(1.-sat(dot(n,v)));
float back=sat(-dot(n,SUN))*sun;
c+=vec3(.11,.57,.45)*grazing*(.09+.19*core)+sap*(.18+.54*energy+.61*back*(1.-.7*spine));
return c+vec3(.95,.46,.087)*copper*(.345+.48*energy);
}
bool pendant=kind>11.5;
float f=pendant ? sin(3.*(a+2.6*u)+id) : uv.y*2.-1.;
float w=abs(f), rim=pendant ? smoothstep(.66,.96,u) : smoothstep(.71,.99,w);
float mainRib=1.-smoothstep(.018,.117-.053*u,w);
float fan=u*8.3-1.73*w-.43*w*w+.31*sin(4.*u+id);
float capillary=thread(fan,.071-.034*w)*smoothstep(.0,.28,w);
float branch=thread(3.*fan+2.14*w,.045)*smoothstep(.12,.48,w);
float q=2.6*w+.19*tide+.26*swash.y+.51*u;
float striation=thread(q*3.+.087*swash.g,.084);
float open=smoothstep(-.26,.6,u+.58*swash.x+.27*swash.b);
float opal=smoothstep(.25,.99,phase+.21*swash.r);
vec3 blade=mix(vec3(.005,.059,.068),vec3(.026,.53,.167),open);
blade=mix(blade,vec3(.008,.249,.31),opal*.87);
blade+=mix(vec3(.32,.26,.021),vec3(.032,.245,.22),phase)*max(0.,rim+.46*u+.21*tide);
vec3 petal=mix(vec3(1.05,.058,.188),vec3(1.35,.49,.023),smoothstep(.06,.84,phase));
petal=mix(petal,vec3(.64,.065,1.12),.86*smoothstep(.82,.99,phase));
petal=mix(petal*.42,petal,open)+vec3(.34,.16,.22)*rim;
vec3 body=pendant ? petal : orchard(blade,p.xz);
float fold=.5+.5*cos(TAU*fan);
float vein=mainRib*detail+.67*capillary+.28*branch;
float flesh=pendant ? sq(sin(3.14159265*(u*4.25+.12))) : 1.-fold;
body*=.73+.35*flesh+.18*swash.g;
body+=vec3(.65,.76,.22)*(.43*vein+.07*striation);
float height=.023*mainRib+.012*flesh+.009*rim+.003*sin(q*21.);
vec3 slope=surfaceSlope(p,n,height)*detail*(pendant ? .42 : 1.);
n=normalize(n-slope*inversesqrt(1.+2.*dot(slope,slope)));
vec3 c=litVarnish(body,n,v,p,.36+.38*rim+.25*vein,q,sun);
float back=sat(.14-dot(n,SUN));
float path=(.86-.66*rim+.63*vein+.24*flesh);
vec3 through=exp(-(2.57-2.03*clamp(body,0.,1.))*path)*(.09+body);
c+=through*(.17+sun*back*(1.24+sq(sat(dot(-v,SUN)))));
c+=body*(.14+.19*open+.42*energy);
return c+vec3(.82,.69,.24)*(rim*.125+vein*.087+energy*.1)*(.43+back+sq(1.-sat(dot(n,v))));
}
`;var f1=`uniform vec4 uPlot;
uniform float uSoilTime;
uniform int uRunnerCount;
uniform vec4 uRunners[12];
flat varying vec2 vTerrace;
vec3 soilLayer(vec3 color, vec2 d, vec3 n, vec3 v, float sun, vec4 f, float px, bool preview) {
float radius = length(d);
if (radius>4.94) return color;
vec4 scallop = lattice(1.95*d);
float edge = radius-4.4+.105*scallop.x+.034*sin(5.2*d.x+1.7*d.y)*sin(4.8*d.y);
float aa = min(px,.091);
float inside = 1.-smoothstep(-.084-aa,.063+aa,edge);
float border = exp(-sq(edge/(.033+aa)));
float wash = exp(-sq(edge/.157));
if (preview) {
bool blocked = uPlot.w<0.;
vec3 tint = blocked ? vec3(.35,.018,.037) : vec3(.123,.068,.037);
vec3 ink = blocked ? vec3(2.2,.087,.04) : vec3(.86,1.6,.84);
float line = border;
if (abs(edge)<.33) {
float angle = atan(d.y,d.x);
float leaf = cos(33.*angle+1.54*sin(7.*angle));
float curl = edge+.097+.052*leaf+.054*scallop.z;
float strand = exp(-sq(curl/(.014+aa)));
line += (.24+.43*smoothstep(.1,.93,leaf))*strand;
if (blocked) line *= .12+.88*smoothstep(-.36,.21,leaf);
}
vec3 stain = mix(color,.48*color+tint*(.74+.38*scallop.w),inside);
return stain+ink*(.17*wash+line*.044/(.044+aa));
}
bool growing = uPlot.w==2. && distance(vTerrace,uPlot.xz)<.01;
float age = (growing ? uSoilTime : 10.)-.297*radius-.142*scallop.y;
float lineWeight = border*.042/(.042+px);
if (age<-.26) return color+vec3(.46,.72,.29)*lineWeight;
float settled = smoothstep(-.09,.28,age);
float front = exp(-sq((age-.065)*9.));
vec2 at = d+f.xy;
vec2 q = twist(at*.94,vec2(-1.53,1.44),2.87);
q = twist(q,vec2(1.24,-1.38),-3.36);
vec4 bank = lattice(q*.91);
vec4 folds = lattice(3.75*q+1.42*bank.xy);
vec4 clods = lattice(10.82*at+.74*folds.zw);
vec4 dust = textureLod(uNoise,(at*87.+.5)/256.,max(0.,log2(px*148.)))-.5;
float silt = .5+.47*bank.x+.61*folds.w+.37*clods.x+.27*dust.z;
float dry = smoothstep(.13,.89,silt);
vec3 soil = mix(vec3(.098,.032,.022),vec3(.369,.118,.042),dry);
soil *= 1.+.48*folds.x+.38*clods.z+.69*dust.x;
float seam = bank.z+.206*folds.x+.036*clods.w;
float face = smoothstep(-.23,.32,folds.y+.51*bank.w);
float fissure = 1.-smoothstep(.001,.022+aa,abs(seam));
float gold = 1.-smoothstep(.001,.014+aa,abs(seam-.024));
float resolve = .017/(.017+aa);
soil *= 1.-.78*fissure*face*resolve;
soil += vec3(.52,.235,.048)*gold*resolve*face;
float moss = smoothstep(.13,.49,.43*folds.z+.44*clods.y+.45*dust.y+.24*scallop.w);
float bankMoss = smoothstep(-1.51,-.19,edge)*moss;
soil = mix(soil,vec3(.092,.19,.023)*(1.21+1.1*dust.y),bankMoss);
vec2 cell = 9.6*at+.49*folds.xy;
vec4 seed = textureLod(uNoise,(floor(cell)+.5)/256.,0.);
vec2 grit = fract(cell)-.5-.44*(seed.xy-.5);
float r = .087+.177*sq(seed.w);
float air = length(grit)-r;
float blur = .02+px*9.6;
float crumb = (1.-smoothstep(-blur,blur,air))*(1.-smoothstep(.48,1.97,blur/r));
float contact = 1.-smoothstep(0.,.13+blur,abs(air-.036));
soil *= 1.-.47*contact*resolve;
soil = mix(soil,soil*(.42+1.27*seed.y),crumb);
float mica = smoothstep(.82,.996,seed.z)*crumb;
soil += vec3(.79,.382,.065)*(mica+.53*smoothstep(.328,.485,dust.w+.16*folds.z));
float pressed = smoothstep(.01,.13,-f.b);
float opened = smoothstep(.022,.52,f.a+.23*length(f.xy)+.7*abs(f.b));
#ifdef SIPHON
return mix(color,mix(soil,color,.54*opened),inside*settled);
#endif
vec2 slope = .35*clods.zy+.44*dust.xy+.79*crumb*grit/r;
slope += d*(.13*wash*clamp(11.*edge,-1.,1.));
vec3 normal = normalize(n+vec3(slope.x,0.,slope.y)*abs(n.y));
float diffuse = max(dot(normal,KEY),0.);
vec3 lit = soil*(vec3(.45,.387,.43)+sun*(.15+vec3(1.03,.935,.83)*diffuse));
lit *= (1.-.42*pressed)*(1.-.38*wash);
float wet = sat(.75-.49*dry+.27*bank.y+.35*opened);
float sky = sq(sq(1.-sat(dot(normal,v))));
float spark = pow(sat(dot(reflect(-v,normal),KEY)),24.);
lit += vec3(.97,.77,.52)*sun*spark*(.16*wet+.84*mica);
lit += color*(.016+.033*wet+.092*sky);
lit = mix(lit,color,.54*opened);
vec3 brink = mix(vec3(.26,.58,.465),vec3(.86,.396,.091),.5+scallop.w);
float glint = .24+.53*sky+.49*spark+.29*clods.x;
vec3 result = mix(color,lit,inside*settled);
result += vec3(1.39,.68,.132)*front*inside*(.62+folds.z);
result += mix(vec3(.46,.72,.29),brink*glint,settled)*lineWeight;
return result;
}
vec3 rootRunner(vec3 soil, vec2 p, vec3 n, vec3 v, float sun, float px, int k) {
vec4 path=uRunners[k], tail=uRunners[k+1], head=uRunners[k+2];
vec2 delta=path.zw-path.xy, d=p-path.xy;
float span=length(delta);
vec2 dir=span>.001 ? delta/span : vec2(1.,0.);
vec2 side=vec2(-dir.y,dir.x);
float along=dot(d,dir), crosswise=dot(d,side);
if (along<-.28 || along>span+.28 || abs(crosswise)>.58) return soil;
float u=sat(along/max(.001,span));
float phase=span*7.31+dir.x*2.;
float swell=4.*u*(1.-u);
float winding=swell*min(.21,.153*span);
float arc=winding*(sin(4.2*along+phase)+.31*sin(9.*along-phase));
float braid=sin(9.3*along+phase);
float rise=cos(9.3*along+phase);
float fork=.071*swell*braid;
float lateral=crosswise-arc;
float front=sat(tail.w)*span;
float beyond=along-clamp(along,0.,front);
float aa=clamp(px,.001,.085);
float tip=exp(-sq((along-front)*7.5))*(1.-smoothstep(.0,.49,head.a));
float settle=smoothstep(.22+.57*u,1.29+.59*u,head.a);
float thick=(1.-settle)*(.083+.039*tip+.011*rise);
float layer=length(vec2(lateral-fork,beyond));
float threadDist=length(vec2(lateral+fork,beyond));
float edge=min(layer-thick,threadDist-.66*thick);
if (edge>.11+aa) return soil;
float veil=1.-smoothstep(-aa,aa,edge);
float split=smoothstep(-.018-aa,.018+aa,layer-threadDist-.025*rise);
float skin=mix(lateral-fork,lateral+fork,split);
float radius=max(.009,thick*(1.-.34*split));
float x=clamp(skin/radius,-1.,1.);
float trace=smoothstep(.24,.81,u+.18*braid);
vec3 ink=mix(tail.rgb,head.rgb,mix(trace,1.-trace,.73*split));
float stripe=exp(-sq((x-.31+.24*rise)*4.1));
float crown=sqrt(max(0.,1.-x*x));
vec3 normal=normalize(n+vec3(side.x,.0,side.y)*(.75*x)+vec3(0.,.48,0.));
float shine=pow(sat(dot(reflect(-v,normal),KEY)),30.);
float gloss=sq(1.-sat(dot(normal,v)));
vec3 sap=ink*(.64+.87*crown+.35*stripe+.86*tip);
sap+=vec3(1.,.91,.72)*(.22*stripe+.31*gloss+sun*shine+tip*.23)*crown;
float show=(1.-settle)*smoothstep(0.,.15,tail.a);
float trench=exp(-sq(max(0.,edge)*24.));
soil*=1.-.57*show*trench;
return mix(soil,sap,veil*show)+ink*trench*show*(.08+.33*tip);
}
vec3 gardenSoil(vec3 color, vec3 p, vec3 n, vec3 v, float sun, vec4 f) {
float px = max(.0005,.44*length(fwidth(p.xz)));
if (vTerrace.x<1.e4) color = soilLayer(color,p.xz-vTerrace,n,v,sun,f,px,false);
for (int i=0;i<uRunnerCount;i++) color=rootRunner(color,p.xz,n,v,sun,px,3*i);
#ifndef SIPHON
if (abs(uPlot.w)==1.) color = soilLayer(color,p.xz-uPlot.xz,n,v,sun,f,px,true);
#endif
return color;
}
`;var Ru=`uniform sampler2D uField;
uniform float uFieldSpan, uEncoded, uLevel, uTexel;
uniform mat4 uReflectedView;
uniform vec2 uFieldCenter;
uniform vec3 uWalker, uLeftFoot, uRightFoot;
uniform vec4 uFlight, uFollower, uDrive;
attribute vec2 canopy;
varying vec2 vCanopy;
#ifndef USE_UV1
attribute vec2 uv1;
#endif
flat varying vec2 vTerrace;
varying vec3 vPos, vBank;
varying vec4 vMirror;
varying vec2 vSource;
float heightAt(vec2 st) {
float h = textureLod(uField,st,0.).b;
return mix(h,(h*255.-128.)*.27/127.,uEncoded);
}
vec3 cling(vec3 pos,vec3 foot) {
vec3 d = pos-foot;
float seal = 1.-smoothstep(.043,.24,abs(dot(d,normal)));
float w = max(0.,1.-4.25*dot(d.xz,d.xz));
return seal*vec3(w*w,-17.*w*d.xz);
}
void main() {
vec3 pos = (modelMatrix*vec4(position,1.)).xyz;
vec2 xz = pos.xz;
vec2 st = (xz-uFieldCenter)/uFieldSpan+.5;
float h = heightAt(st);
vBank = normal;
vCanopy = canopy;
vTerrace = uv1.x>0. ? xz+(uv1-8.) : vec2(1.e4);
vec3 gap = pos-uWalker;
if (dot(gap,gap)<4. && abs(gap.y)<1.42 && uFlight.x<1.) {
float ground = (1.-uFlight.x)*(1.-uFlight.w);
vec3 a = cling(pos,uLeftFoot), b = cling(pos,uRightFoot);
float w = a.x+b.x-a.x*b.x;
vec2 dw = a.yz*(1.-b.x)+b.yz*(1.-a.x);
float rise = max(0.,-h-.035);
vec2 grad = dw*(rise+.174-.4*w);
if (rise>0. && w>0.) {
vec2 dx = vec2(uTexel,0.);
grad -= w*vec2(heightAt(st+dx)-heightAt(st-dx),heightAt(st+dx.yx)-heightAt(st-dx.yx))
/(2.*uFieldSpan*uTexel);
}
h += ground*w*(rise+.174-.2*w);
float speed = length(uFollower.xy);
vec2 axis = -uFollower.xy/max(.04,speed), side = vec2(-axis.y,axis.x);
float y = dot(gap.xz,axis), x = dot(gap.xz,side);
float bow = y-.48+.67*x*x;
float gate = smoothstep(.025,.38,speed)*(1.-smoothstep(.09,.41,abs(dot(gap,normal))));
float gather = (.084+.041*uDrive.z)*gate*exp(-7.*bow*bow-1.87*x*x);
h += ground*gather;
grad -= gather*(14.*bow*(axis+1.34*x*side)+3.74*x*side);
float drag = length(uFollower.zw);
if (drag>.055) {
vec2 back = uFollower.zw/drag;
vec2 across = vec2(-back.y,back.x);
float along = dot(gap.xz,back);
float lateral = dot(gap.xz,across);
float spread = smoothstep(.055,1.75,drag);
float offset = along-.44-.29*spread;
float radius = .55+.21*spread+.19*offset;
float edge = abs(lateral)-radius;
float load = smoothstep(.055,.64,drag)*(1.-smoothstep(.09,.37,abs(dot(gap,normal))));
load *= (1.-smoothstep(2.56,4.,dot(gap,gap)))*(1.-smoothstep(1.1,1.42,abs(gap.y)));
float roll = load*exp(-4.8*offset*offset)*(.043+.043*spread);
float rim = roll*exp(-15.*edge*edge);
float dip = -.51*roll*exp(-13.*(edge+.32)*(edge+.32));
float fold = rim+dip;
float slope = -30.*edge*rim-26.*(edge+.32)*dip;
vec2 bank = slope*(sign(lateral)*across-.19*back)-9.6*offset*fold*back;
h += ground*(1.-w)*fold;
grad += (1.-w)*bank-dw*fold;
}
vBank = normalize(normal-vec3(grad.x,0.,grad.y)*(normal.y*ground));
}
vMirror = uReflectedView * vec4(pos.x,uLevel,pos.z,1.);
vSource = uv+modelMatrix[3].xz;
float bend = swell(inkSpace(vSource),vSource);
vPos = pos+vec3(0.,bend+h,0.);
gl_Position = projectionMatrix * viewMatrix * vec4(vPos,1.);
}
`;var u1=`uniform sampler2D uField, uReflection, uDye, uBanks;
uniform bool uHasDye;
uniform float uFieldSpan, uTexel, uEncoded;
uniform vec4 uPetals, uDrive;
uniform vec2 uFieldCenter;
varying vec3 vPos, vBank;
uniform vec2 uLamps;
varying vec2 vCanopy;
varying vec2 vSource;
varying vec4 vMirror;
#ifndef SIPHON
uniform sampler2D uSunFilter;
uniform sampler2D uRootPrints;
uniform vec3 uRootWindow;
uniform vec4 uGift;
uniform vec4 uKeys;
vec3 rootLight(vec3 col, vec2 p) {
if (uGift.w==0.) return col;
vec2 v=p-uGift.xy;
float edge=uKeys.z, d2=dot(v,v);
if (d2<.86 || d2>(edge+.42)*(edge+.42)) return col;
float r=sqrt(d2);
float a=(atan(v.y,v.x)-uGift.z)*1.27323954;
float petal=floor(a+.5), arc=abs(a-petal);
float t=sat((r-1.)/(edge-1.));
float hull=.45*sqrt(max(0.,4.*t*(1.-t)));
float ink=1.-smoothstep(hull,hull+.04,arc);
float shell=1.-smoothstep(.0,.021,abs(arc-hull));
float hair=1.-smoothstep(.0,.012,arc);
bool choir=uGift.w>3.5;
float note=mod(petal,8.);
float hit=(!choir || note==uKeys.x) ? uKeys.y : 0.;
vec3 tint=choir ? .60+.39*cos(.74*note+vec3(.1,2.7,-1.4)) :
uGift.w<1.5 ? vec3(.60,.89,1.) : uGift.w<2.5 ? vec3(1.,.45,.92) : vec3(.22,1.,.82);
float pearl=length(vec2(arc*3.,(t-.66)*3.25));
float seed=1.-smoothstep(.06,.115,pearl);
float lip=1.-smoothstep(.008,.034,abs(pearl-.19));
float ring=1.-smoothstep(.01,.07,abs(r-edge+.085+.48*arc*arc));
float ripple=hit*(1.-smoothstep(0.,.17,abs(t-(1.-hit))));
float gleam=(.16+.58*hit+.84*ripple)*ink+.45*shell+.23*hair+.30*ring+.59*lip+1.4*seed;
float reach=smoothstep(1.,1.9,r)*(1.-smoothstep(edge,edge+.16,r));
return col+uKeys.w*reach*(.13+1.36*tint)*gleam;
}
vec3 underGlass(vec3 p,inout float sun) {
vec3 m=(uSunMatrix*vec4(p,1.)).xyz*.5+.5;
float border=max(abs(m.x-.5),abs(m.y-.5));
if (border>.49 || m.z<=0. || m.z>=1.) return vec3(0.);
float texels=1./(32.*uShadowTexel);
vec4 guide=textureLod(uSunFilter,m.xy,log2(.256*texels));
if (guide.r<.012) return vec3(0.);
float gap=(m.z-guide.g/guide.r)*68.9;
float blend=smoothstep(.34,1.74,gap)*(1.-smoothstep(.406,.49,border));
if (blend<=0.) return vec3(0.);
float radius=clamp(.069*gap,.046,.39);
vec4 pane=textureLod(uSunFilter,m.xy,log2(radius*texels));
sun=mix(sun,1.-pane.r,.89*blend);
return blend*(vec3(1.,.283,.084)*pane.b+vec3(.072,.648,1.)*(1.-pane.a));
}
#endif
vec4 field(vec2 uv) {
vec4 f = texture(uField,uv);
f.rgb = mix(f.rgb,(f.rgb*255.-128.)*vec3(.94,.94,.27)/127.,uEncoded);
return f;
}
void main() {
vec3 p = vPos;
vec3 v = normalize(cameraPosition-p);
float dist = length(cameraPosition-p);
vec2 uv = (p.xz-uFieldCenter)/uFieldSpan+.5;
vec4 f = field(uv);
vec2 dx = vec2(uTexel,0.);
float scale = .5/(uFieldSpan*uTexel);
vec3 across = (field(uv+dx).rgb-field(uv-dx).rgb)*scale;
vec3 along = (field(uv+dx.yx).rgb-field(uv-dx.yx).rgb)*scale;
vec2 slope = vec2(across.b,along.b);
float area = (1.+across.x)*(1.+along.y)-across.y*along.x;
float packedDye = smoothstep(1.075,2.33,area);
float stretched = 1.-smoothstep(.23,.94,area);
vec4 stain = uHasDye ? textureLod(uDye,uv,0.) : vec4(0.);
float coverage = stain.a*smoothstep(.004,.063,stain.a);
float agitation = f.a;
float bank = smoothstep(.007,.074,f.b);
float well = smoothstep(.009,.107,-f.b);
float draw = length(f.rg);
float t = uTime*.132;
vec2 at = p.xz+uOrigin.xz+f.rg;
vec2 wave = inkSpace(vSource);
vec2 local = wave+f.rg;
vec2 q = local + .17*slope;
float pressure = vCanopy.y;
q += vec2(.73,-1.16)*pressure*pressure;
q.x += .78*sin(.63*q.y+.48*t)+.45*cos(q.y*1.17-.35*t+q.x*.62);
q.y += .56*sin(q.x*1.17-.51*t)+.46*cos(q.y*.67+.42*t);
q = twist(q*.57,vec2(-.39,3.38),2.42+.67*sin(.81*t));
q = twist(q,vec2(1.1,1.21),-2.65+.87*cos(1.02*t));
q = twist(q,vec2(-1.99,.3),1.92+sin(t*.56));
q = twist(q,vec2(1.4,-2.8),-2.65+.58*cos(t*.62));
vec2 flow = knead(q*1.27,t);
vec2 small = n4(flow*3.7+q*.83-t*.09).rg;
vec2 veins = n4(flow*8.7+small*.38).ba;
float body = flow.x+.217*sin(flow.y*2.3+t*.26)+.145*flow.y+.093*small.x+.02*veins.x;
float band = .604*body+.045*sin(9.2*body+flow.y*.78)+.026*cos(flow.y*3.6+body*11.);
band += .0085*sin(band*38.+flow.y*1.9)+.0037*veins.y;
float lace = thread(band*8.6+.25*small.y,.047);
float micro = thread(band*24.+flow.y*.83+veins.y*.15,.034);
float seamScale = .5+.5*sin(flow.y*4.6+flow.x*1.4+t*.23);
float wire = thread(band*1.3+flow.y*.18+.033*sin(q.x*3.7+q.y*1.42),.0038+.004*seamScale);
wire *= .34+.61*seamScale;
vec2 region = province(vSource+f.rg);
float lod = paintLod(band);
vec3 n = normalize(vBank-vec3(slope.x,0.,slope.y)*vBank.y);
vec3 nx = dFdx(n), ny = dFdy(n);
float spread = smoothstep(.00025,.037,dot(nx,nx)+dot(ny,ny));
if (dot(n,v)<0.) n=-n;
vec3 axis = surfaceSlope(p,n,body);
float path = (.014+.016*bank+.009*draw)*inversesqrt(1.+.53*dot(axis,axis));
float buried = band-path*(1.+.43*packedDye-.34*stretched)*dot(axis,v);
float canopy = 1.-smoothstep(1.2,6.15,length((at-vec2(5.2,-1.51))*vec2(.84,1.)));
float blush = smoothstep(.18,.81,cos(flow.y*1.47-band*1.51+.7)+.59*small.x);
float shell = smoothstep(.06,.91,.35*sin(.9*flow.x+.8*t)+.72*cos(1.42*flow.y+sin(flow.x*1.26))+.39*small.y);
vec3 pigment = vec3(0.);
if (region.y<1.) {
float pink = smoothstep(-.46,.71,.66*sin(q.y*.96+q.x*1.12-.45*t)+.34*small.x);
float ebb = 1.-smoothstep(2.1,5.8,length(at-vec2(.14,-3.12)));
pigment = mix(samplePaint(0.,buried,lod),samplePaint(1.,buried+.044,lod),.77*pink);
pigment = mix(pigment,samplePaint(3.,buried+.27,lod),canopy*.96);
pigment = mix(pigment,samplePaint(4.,buried+.41,lod),ebb*.66);
pigment = mix(pigment,samplePaint(7.,buried+.39,lod),.39*blush*(1.-canopy));
}
if (region.y>0.) {
float inlet = .73*blush-.54*shell+.28*veins.x;
pigment = mix(pigment,sampleLocal(region,inlet,buried,lod),region.y);
}
float opal = shell*.72*(1.-.79*canopy)*(1.-.78*region.y);
pigment = mix(pigment,samplePaint(6.,buried*1.14,paintLod(band*1.14)),opal);
float pulse = rinse(p,1.);
float exposed = smoothstep(.022,.51,agitation+.14*draw+.11*well);
float bloom = exposed*abs(pulse);
float depth = band+.26+.087*sin(11.*band+t)+.34*agitation+.22*(f.r+f.g)+.12*pulse;
float turned = smoothstep(-.02,.55,cos(depth*13.7+flow.y*1.86+f.g*4.46));
float innerLod = paintLod(depth);
float wireIn = thread(depth*2.7+flow.y*.16,.02);
vec3 inner = vec3(0.);
if (exposed>0.) {
if (region.y<1.) inner = mix(samplePaint(7.,depth,innerLod),samplePaint(4.,depth+.27,innerLod),turned);
if (region.y>0.) inner = mix(inner,sampleLocal(region,2.4+1.33*turned+.62*pulse,depth,innerLod),region.y);
inner = mix(inner,vec3(1.6,.81,.18),wireIn*.75);
}
float dragged = smoothstep(.035,.32,draw)*exposed;
float comb = thread(4.7*draw+.81*agitation+1.35*f.b+.14*small.y,.048)*dragged;
float cut = exposed*(.79+.18*well-.42*bank)+comb*.29*(1.-well);
pigment = mix(pigment,inner,sat(cut+.26*bloom));
vec2 sediment = n4(vec2(145.*band+veins.x,flow.y*4.75)).rg;
float fiber = n4(vec2(454.*band+small.x*2.,flow.y*19.)).a;
pigment *= 1.+.19*small.y+.13*veins.x+.22*sediment.x+.12*fiber;
pigment = mix(pigment,vec3(1.19,.38,.066),wire*.86);
pigment += vec3(.24,.21,.26)*(.38*lace+.19*micro);
pigment += vec3(.04,.059,.078)*smoothstep(.22,.44,sediment.g+.19*small.y);
float fall = at.y+3.12;
float seam = at.x-.14-.23*sin(fall*1.06);
float crease = exp(-sq(seam*14.))*(1.-smoothstep(1.4,2.83,abs(fall-1.55)));
float shaft = exp(-sq((at.x-uGate.x-.21*sin(fall*1.18))*(2.61-.62*uGate.w)));
float reach = .82+3.52*uGate.w;
shaft *= smoothstep(-.78,.18,fall)*(1.-smoothstep(reach*.42,reach,fall))*uGate.w;
float gold = max(crease,shaft);
pigment = mix(pigment,vec3(1.17,.73,.48),gold*.89);
float ripple = .0094*sin(TAU*body*.89)+.0056*sin(5.4*flow.y-1.3*flow.x);
ripple += .005*small.r+.008*agitation+.011*coverage;
float nearFilm = 1.-smoothstep(3.,12.,dist);
float wet = sat(.47+.37*shell+.22*small.y+.58*bank+.39*dragged-.26*well+.5*coverage);
float wash=0.;
vec3 runoff=vec3(0.);
if (pressure>0.) {
float head=dot(p.xz+f.rg,vec2(4.,-7.))*(TAU/32.)-.76*uTime;
float tide=sin(head+.53*sin(2.*head-4.*pressure));
float level=pressure+.051*tide+.061*small.x+.045*agitation;
float stream=level*2.43+.054*sin(3.*head+level*7.)+.023*veins.y;
float ribbon=.5+.5*cos(TAU*stream);
float goldEdge=smoothstep(.75,.98,ribbon);
float pool=smoothstep(.07,.58,level);
float tongue=smoothstep(.13,.65,tide+.25*small.y);
vec3 river=mix(vec3(.008,.078,.19),vec3(.015,.85,.69),ribbon);
river=mix(river,vec3(1.31,.068,.19),tongue);
runoff=mix(orchard(river,p.xz),vec3(1.76,.68,.074),goldEdge*.9);
runoff*=1.-.57*smoothstep(.8,.98,level);
wash=pool*(.4+.46*ribbon)*(1.-.73*exposed);
ripple+=pool*(.031*ribbon+.023*level);
wet=mix(wet,1.,.81*pool);
}
float sun=localSun(p,vBank);
#ifndef SIPHON
float skyLight=ridgeShade(p);
vec3 filtered=underGlass(p,sun)*skyLight;
sun*=skyLight;
#endif
if (vCanopy.x>.001) {
float moss = smoothstep(-.58,.53,small.y+.5*flow.y+.29*shell);
float goldLeaf = smoothstep(.4,.94,flow.x-.26*flow.y+.17*small.x);
vec3 mossDye = mix(vec3(.012,.063,.098),vec3(.042,.37,.22),moss);
mossDye = mix(orchard(mossDye,p.xz),vec3(.62,.245,.048),goldLeaf*.73);
mossDye += vec3(.38,.56,.13)*(.32*lace+.47*wire+.18*micro);
float glass = (.70-.32*wet+.26*(1.-sun))*(1.-.72*exposed);
pigment = mix(pigment,.28*pigment+mossDye,vCanopy.x*sat(glass+.26));
}
float backdrop = smoothstep(.052,.34,1.-vBank.y)*smoothstep(2.,7.,dist);
backdrop = max(backdrop,.68*smoothstep(8.,24.,dist));
backdrop *= (1.-.95*exposed)*(1.-.64*vCanopy.x);
if (backdrop>.001) {
vec2 cliff=lattice(.092*wave+.11*p.y).xy;
float strata=.071*p.y+.39*cliff.x+.21*cliff.y+.027*sin(7.*cliff.x+.36*t);
vec3 mineral=sampleLocal(region,.21*cliff.y,strata,4.);
mineral *= .60/(1.+1.7*min(min(mineral.r,mineral.g),mineral.b));
pigment = mix(pigment,mineral,.85*backdrop);
wet *= 1.-.48*backdrop;
ripple *= 1.-.78*backdrop;
}
pigment=mix(pigment,runoff,wash);
vec2 alongBank=p.xz+f.rg+.37*small+.13*veins;
vec4 water=textureLod(uBanks,alongBank/128.+.5,0.);
float bleed=water.a*(1.-smoothstep(34.,45.,distance(p.xz,uWalker.xz)));
if (bleed>.001) {
vec3 washDye=water.rgb/max(.004,water.a);
float capillary=smoothstep(.18,.86,bleed+.22*sin(TAU*band*2.3)+.18*small.y);
vec3 vein=washDye*(.27+.29*shell+.18*lace+.54*wire);
pigment=mix(pigment,vein,.79*capillary*(1.-.64*exposed));
}
float peak = max(pigment.r,max(pigment.g,pigment.b));
pigment *= 1.+packedDye*(.14-.46*(1.-pigment/max(.05,peak)));
vec3 carried = stain.rgb/max(.004,stain.a);
pigment = mix(pigment,carried*(1.+.18*small.y+.14*sediment.x),coverage);
#ifdef SIPHON
vec3 base = gardenSoil(pigment,p,n,n,1.,f);
gl_FragColor=vec4(clamp(mix(base,pigment,coverage),0.,1.),1.);
return;
#endif
vec2 cells=mat2(.8,.6,-.6,.8)*(1.87*local+vec2(11.3*body,3.5*flow.y))+.86*small+.38*veins;
vec4 drops=n4(cells);
float island=.63*drops.r+.35*veins.x+.26*sin(TAU*band*2.+1.46*small.x)-.154;
float width=max(.009,.65*fwidth(island));
float suspension=nearFilm*smoothstep(.12,.84,small.x+.52*seamScale+.6*packedDye+.19*stretched)*(1.-coverage);
float laceMask=suspension*(1.-smoothstep(.062,.24,width));
float skin=smoothstep(-width,width,island);
float line=1.-smoothstep(.004,.036+width,abs(island));
float dome=smoothstep(-.121,.11,island);
vec2 through=cells-(.128+.186*dome)*v.xz;
float pocket=smoothstep(.012,.19,.63*n4(through).r+.35*veins.x+.26*sin(TAU*band*2.+1.46*small.x));
pigment*=1.+laceMask*(.19*skin-.37*pocket-.17*line+.34*max(skin-pocket,0.));
vec3 pearl=mix(vec3(.38,.67,.76),vec3(1.24,.73,.38),seamScale);
pigment+=pearl*line*laceMask*(.09+.33*sun);
ripple+=.0038*suspension*dome;
float root=0.;
#ifndef SIPHON
vec2 rootOffset=p.xz-uWalker.xz;
float range2=dot(rootOffset,rootOffset);
if (range2<44.) {
vec2 printAt=(p.xz-uRootWindow.xy)*uRootWindow.z+.5;
vec2 mark=textureLod(uRootPrints,printAt,0.).rg;
float separation=abs(p.y*mark.r-48.*mark.g);
root=mark.r*(1.-smoothstep(.108,.28,separation))*(1.-smoothstep(25.,44.,range2));
}
#endif
ripple+=.027*root;
float wetRim = smoothstep(1.8,11.,length(surfaceSlope(p,n,coverage)));
vec3 brush = striae(p,n,body*37.+flow.y*2.3+1.13*veins.x);
n = relief(p,n,swell(wave,vSource)+ripple*(.16+.84*nearFilm)+.022*crease);
n = normalize(n-brush*(.055-.024*wet)*nearFilm);
float fresnel = sq(sq(1.-sat(dot(n,v))));
vec3 r = reflect(-v,n);
vec2 ref = vec2(.5,-.5)*vMirror.xy/max(vMirror.w,.01)+.5;
vec2 bend = (viewMatrix*vec4(n.x,0.,n.z,0.)).xz;
ref += bend*vec2(.17,-.219)*(1.-.5*fresnel);
float edge = smoothstep(.0,.085,min(min(ref.x,ref.y),1.-max(ref.x,ref.y)));
float roughness = .18+.33*(1.-fresnel)+1.84*sq(1.-wet)+.84*(1.-nearFilm)+1.79*spread;
float flatness = (1.-smoothstep(.13,1.7,abs(p.y-uLevel)))*smoothstep(.41,.94,vBank.y);
vec3 reflection = textureLod(uReflection,clamp(ref,.002,.998),roughness).rgb;
float shadow = exp(-sq((at.x+7.)*.37)-sq((at.y+.25)*.293))+.81*exp(-sq((at.x-6.2)*.56)-sq((at.y+1.4)*.46));
float gloss = (.51+.54*wet+.27*bank)*(1.-.36*spread)*(1.-.44*backdrop);
vec3 coat = litVarnish(pigment,n,v,p,gloss,body,sun);
coat *= 1.-.46*shadow;
#ifndef SIPHON
float focus=.45+.36*sq(sat(dot(n,SUN)))+.19*cos(16.*body+4.*flow.y);
coat+=filtered*focus*(.19+pigment*1.34)*sat(vBank.y);
#endif
float film = .039+.103*wet+.473*fresnel+.031*sin(6.*band+flow.y);
float pool = edge*flatness;
vec3 color = mix(coat,reflection,film*pool*(1.-.47*exposed));
color += reflection*(.012+.081*fresnel)*pool;
if (uDusk.z>.0) {
vec2 left=p.xz-uLamps-vec2(-4.45,5.72), right=p.xz-uLamps-vec2(4.67,-10.32);
float halo=exp(-.128*dot(left,left))+exp(-.075*dot(right,right));
float wick=.91+.09*sin(1.04*uTime+.4*small.x);
color+=vec3(1.2,.246,.026)*halo*wick*uDusk.z*(.14+.48*wet+.24*wire)*sat(n.y);
}
color += runoff*wash*.21;
float veinGlow = dot(uPetals,vec4(.31,.28,.22,.19));
color += vec3(1.45,.54,.081)*(gold*(.32+1.7*uGate.w)+canopy*veinGlow*wire*1.38);
float meniscus = smoothstep(.051,.38,length(slope));
float fold = smoothstep(-.08,.35,dot(slope,vec2(.83,.55)));
float glint = pow(sat(.37+.63*dot(r,KEY)),12.);
color *= 1.-.23*well;
color += inner*(exposed*(.27+.32*comb)+bloom*(.35+.42*lace))*(1.-coverage);
float forward = sq(sq(sat(dot(-v,SUN))));
float thin = stretched*bank*sun*(.12+.67*forward+.18*fresnel);
color += thin*(vec3(.36,.12,.052)+pigment*vec3(1.14,.86,.71));
vec3 bankLight = mix(vec3(.33,.32,.39),reflection,pool);
color += (.31*bankLight+vec3(.33,.31,.28))*(bank+.6*meniscus)*(.06+.29*fold+.72*glint);
color += vec3(.0,.41,.19)*canopy*(.27+.69*wire+.41*lace);
float pore = flecks(local*22.4+vec2(body,flow.y)*3.72,exposed);
color += vec3(1.,.93,.89)*pore*(.68+.95*exposed);
vec3 earth = gardenSoil(color,p,n,v,sun,f);
color = mix(earth,color,coverage);
color *= 1.-.34*wetRim*(1.-.65*coverage);
color*=1.-vec3(.78,.74,.63)*root;
float inkCrest = coverage*smoothstep(.016,.065,f.b);
color += inkCrest*(vec3(.54,.61,.68)+.37*carried)*(.72+.28*sun);
#ifndef SIPHON
color = atmosphere(rootLight(glazeAt(p,color,uDrive),p.xz),p,v);
#endif
gl_FragColor = vec4(color,1.);
}
`;var Cu=`uniform sampler2D uScene, uGlow, uDepth;
uniform mat4 uPrevious;
uniform float uShutter;
uniform bool uLight;
uniform vec3 uDusk;
uniform vec2 uPixel;
varying vec2 vUv;
float luma(vec3 c) { return dot(c,vec3(.24,.66,.10)); }
vec3 exposed(vec3 x) {
vec3 c = pow(max(vec3(0.),1.055*x-.055*luma(x)),vec3(1.19));
float hi = max(c.r,max(c.g,c.b));
if (hi < .71) return c;
float cap = 1.-.29*.29/(hi-.42);
float white = .063*max(0.,hi-1.);
return mix(c*(cap/hi),vec3(cap),white/(1.+white));
}
vec3 shutter(vec2 uv, vec3 base, float z) {
vec4 old = uPrevious*vec4(vec3(uv,z)*2.-1.,1.);
if (old.w<=.001 || z>=1.) return base;
vec2 path = (.5*old.xy/old.w+.5-uv)*uShutter;
path *= .37+.81*smoothstep(.117,.56,length(uv-.5));
float span = length(path/uPixel);
if (span<1.18) return base;
float sweep=min(span,uLight ? 10.8 : 16.);
path*=sweep/span;
int taps=int(ceil(sweep*.25));
float spacing=.48/float(taps);
vec3 sum = base*1.24;
float weight = 1.24;
float tolerance = 1.-z+.00042;
for (int i=1;i<=taps;++i) {
float a = float(i)*spacing;
vec2 offset = path*a;
vec4 before = textureLod(uScene,uv-offset,0.);
vec4 after = textureLod(uScene,uv+offset,0.);
vec2 depth = vec2(textureLod(uDepth,uv-offset,0.).r,textureLod(uDepth,uv+offset,0.).r);
vec2 w = (1.-a*a*2.05)*vec2(before.a,after.a)*(1.-smoothstep(.07,.29,abs(depth-z)/tolerance));
sum += w.x*before.rgb+w.y*after.rgb;
weight += w.x+w.y;
}
return mix(base,sum/weight,smoothstep(1.18,2.85,span));
}
float contactShade(vec2 uv,float depth,float inv,vec2 axis) {
vec2 radius=clamp(.076*inv,.0037,.021)*vec2(uPixel.x/uPixel.y,1.);
vec2 a=radius*axis, b=radius*vec2(-axis.y,axis.x);
vec4 tap=vec4(textureLod(uDepth,uv+a,0.).r,textureLod(uDepth,uv-a,0.).r,
textureLod(uDepth,uv+b,0.).r,textureLod(uDepth,uv-b,0.).r);
vec4 delta=(tap-depth)*(2.*uInverseProjection[2][3]/(inv*inv));
vec4 falloff=1.-smoothstep(.28,.91,abs(delta));
vec4 shade=clamp(delta*6.4,-1.,1.)*falloff;
vec2 pair=max(vec2(0.),shade.xz+shade.yw-.055);
return min(.47,.207*(pair.x+pair.y));
}
void main() {
vec2 uv = vUv;
vec4 scene = texture(uScene,uv);
vec3 base = scene.rgb;
vec2 p = uPixel*.63;
vec3 l = texture(uScene,uv-vec2(p.x,0.)).rgb;
vec3 r = texture(uScene,uv+vec2(p.x,0.)).rgb;
vec3 t = texture(uScene,uv-vec2(0.,p.y)).rgb;
vec3 b = texture(uScene,uv+vec2(0.,p.y)).rgb;
float dx = abs(luma(l-r)), dy = abs(luma(t-b));
vec3 aa = mix(l+r,t+b,dx/(dx+dy+.0001))*.5;
base = mix(base,aa,.49*smoothstep(.14,.73,max(dx,dy)));
float depth=textureLod(uDepth,uv,0.).r;
float inv=uInverseProjection[2][3]*(depth*2.-1.)+uInverseProjection[3][3];
if (!uLight && !uStudio && inv>.035) {
float ao=contactShade(uv,depth,inv,vec2(.95,.31));
if (inv>.067) {
float foot=contactShade(uv,depth,inv,vec2(-.923,1.92));
ao+=foot*(1.-ao)*.45*smoothstep(.067,.119,inv);
}
base*=1.-ao*vec3(1.,.952,.764)*smoothstep(.035,.063,inv);
}
if (uShutter>0. && scene.a>.5) base=shutter(uv,base,depth);
base=immerse(base,uv,depth);
vec4 light = texture(uGlow,uv);
float beam=light.a-.5;
vec3 shaft=vec3(1.,.566,.254)+uDusk.x*vec3(-.44,.32,.64)+uDusk.y*vec3(-.07,.19,.17)+uDusk.z*vec3(-.61,-.1,.73);
base*=1.+vec3(.74,.60,.43)*min(0.,beam);
float scatter=(1.12-.59*uDusk.z)*(1.-smoothstep(.29,1.38,luma(base)));
base+=shaft*max(beam,0.)*scatter*(1.-.52*smoothstep(.087,.239,inv));
vec2 d = uv-.5;
vec3 c = exposed((base+.117*light.rgb)*(.976-.388*dot(d,d)));
c = mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
gl_FragColor = vec4(c+(grain-.5)/255.,1.);
}
`;var qu=`uniform sampler2D uSource, uDepth;
uniform highp sampler2DShadow uSunDepth;
uniform mat4 uSunMatrix, uWorld, uInverseProjection;
uniform vec3 SUN;
uniform vec2 uStride;
uniform bool uStudio, uLight;
varying vec2 vUv;
#ifdef EXTRACT
uniform vec2 uMistDrift;
uniform sampler2D uNoise;
float shafts() {
if (uStudio) return .5;
float z=textureLod(uDepth,vUv,0.).r;
vec4 eye=uInverseProjection*vec4(vUv*2.-1.,z*2.-1.,1.);
vec3 path=mat3(uWorld)*eye.xyz;
float len=length(path);
vec3 dir=path/len;
float mu=dot(dir,SUN);
float gain=.016+.323*inversesqrt(max(.112,1.39-1.255*mu));
float metres=min(23.,len/eye.w);
vec3 origin=(uSunMatrix*uWorld[3]).xyz*.5+.5;
vec3 line=mat3(uSunMatrix)*(dir*.5);
vec2 stop=(step(vec2(0.),line.xy)-origin.xy)/(line.xy+mix(vec2(-1.e-8),vec2(1.e-8),step(vec2(0.),line.xy)));
metres=min(metres,min(stop.x,stop.y));
if (metres<.08) return .5;
int samples=uLight ? 9 : 16;
float ds=metres/float(samples);
float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
vec3 stride=line*ds;
vec3 coord=origin+stride*jitter;
vec2 lean=SUN.xz/SUN.y;
vec2 fibreStep=(dir.xz-dir.y*lean)*ds;
vec2 fibre=uWorld[3].xz-uWorld[3].y*lean+uMistDrift+fibreStep*jitter;
float lit=0., weight=1.;
float atten=exp(-.054*ds);
for (int i=0;i<samples;++i) {
float visibility=textureLod(uSunDepth,coord,0.);
if (!uLight) {
vec2 veil=textureLod(uNoise,fibre/256.,0.).rg;
float cloud=smoothstep(.39,.75,veil.r*.81+veil.g*.19);
visibility*=.44+1.66*cloud;
fibre+=fibreStep;
}
lit+=weight*visibility;
weight*=atten;
coord+=stride;
}
float energy=(1.-atten)*lit;
return .5+gain*(energy-.46*(1.-weight));
}
vec3 bright(vec2 uv) {
vec3 c=textureLod(uSource,uv,0.).rgb;
float peak=max(c.r,max(c.g,c.b));
return min(c,vec3(3.8))*smoothstep(.95,2.35,peak)*smoothstep(.32,.91,dot(c,vec3(.26,.6,.14)));
}
#endif
void main() {
#ifdef EXTRACT
vec3 glow=bright(vUv)*.194;
glow+=(bright(vUv-uStride)+bright(vUv+uStride))*.176;
glow+=(bright(vUv-2.*uStride)+bright(vUv+2.*uStride))*.130;
glow+=(bright(vUv-3.35*uStride)+bright(vUv+3.35*uStride))*.097;
gl_FragColor=vec4(glow,shafts());
#else
vec4 mid=textureLod(uSource,vUv,0.);
vec4 inner=textureLod(uSource,vUv-uStride*1.38,0.)+textureLod(uSource,vUv+uStride*1.38,0.);
vec3 outer=textureLod(uSource,vUv-uStride*3.33,0.).rgb+textureLod(uSource,vUv+uStride*3.33,0.).rgb;
vec3 glow=mid.rgb*.19+inner.rgb*.298+outer*.107;
vec2 axis=vec2(1.1/float(textureSize(uSource,0).x),0.);
float crossLight=textureLod(uSource,vUv-axis,0.).a+textureLod(uSource,vUv+axis,0.).a;
float beam=mid.a*.46+inner.a*.102+crossLight*.168;
if (!uStudio && !uLight) {
vec3 key=SUN*mat3(uWorld);
vec2 toSun=key.xy/vec2(uInverseProjection[0][0],uInverseProjection[1][1])+(vUv*2.-1.)*key.z;
vec2 across=vec2(toSun.y,-toSun.x)*inversesqrt(.011+dot(toSun,toSun));
vec2 delta=across*vec2(.032,.046);
float neighbours=textureLod(uSource,vUv+delta,0.).a+textureLod(uSource,vUv-delta,0.).a;
float contrast=clamp(beam-.5*neighbours,-.065,.139);
beam+=contrast*1.34*smoothstep(.36,.58,beam)*smoothstep(.0,.8,-key.z);
}
gl_FragColor=vec4(glow,beam);
#endif
}
`;var Us=Zt+Ws,Uu=`varying vec2 vUv;
void main() { vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,gl=class{walk;garden;renderer;scene=new R3;parch;latent;maps=[];mirrored=new I3;marbler;phase=new Vu;weather=new xn;dusk=new xn;addSky(e,t){let o=this.dusk;switch(e){case"bells":case"crystal":o.x+=t;break;case"drift":o.x+=.57*t,o.y+=.18*t;break;case"pearl":o.y+=t;break;case"citrine":o.y+=.66*t;break;case"lantern":o.z+=.82*t;break;case"nocturne":o.z+=t;break;case"grotto":o.x+=.34*t,o.z+=.64*t;break}}lamps=new qi;region=new qi;level={value:0};cut={value:0};leftFoot=new xn;rightFoot=new xn;sunlight;distance;drops;lenses;immersion;mode="auto";sceneMap;reflection;surroundings={value:null};through=new A3(1,1);glass={value:null};lastGlass=0;glassReady=!1;reflectionAge=0;light={value:!1};bright;glow;extract;vertical;output;clock={value:0};height={value:1};mirror={value:0};pixel=new qi;shutter={value:0};studio={value:!1};reprojection=new d1;previousView=new d1;reflectedView=new d1;shadowAge=0;previousOrigin=new xn;detail=new Br;hasView=!1;primed=!1;mistDrift=new qi;horizontalStride=new qi;verticalStride=new qi;mobile=matchMedia("(pointer:coarse)").matches;software;scale=1;get olcek(){return this.scale}samples=0;missed=0;cooldown=90;constructor(e,t){let o=this.renderer=new q3({canvas:e,context:t,alpha:!1,antialias:!1}),s=t.getExtension("WEBGL_debug_renderer_info");this.software=!!s&&/SwiftShader|llvmpipe|softpipe|Microsoft Basic Render Driver/i.test(t.getParameter(s.UNMASKED_RENDERER_WEBGL));let i=new ia(o,this.software?160:this.mobile?352:512),r=new rn,n=o.extensions.has("EXT_color_buffer_float")?P3:C3;this.reflection=new yl(1,1,{type:n,minFilter:F3,generateMipmaps:!0}),this.through.type=n,this.through.minFilter=this.through.magFilter=B3,this.sceneMap=new yl(1,1,{type:n,depthTexture:new S3(1,1)}),this.bright=new yl(1,1,{type:n,depthBuffer:!1}),this.glow=new yl(1,1,{type:n,depthBuffer:!1});let a=new Mr({side:Du,vertexShader:H1(e1),fragmentShader:Us+Lu+Iu}),l=new Mr({side:Du,vertexShader:Zt+K1(Ru),fragmentShader:Us+f1+Z1(u1)}),h=(C,T,N)=>{N===this.walk.camera&&this.captureGlass()},c=Bf(a),f=Xf(a),u=L1(a),p=new xn,m=this,v=function(C,T,N,Z,H){if(m.glassReady||N!==m.walk.camera||H!==f)return;let D=Z.boundingSphere;p.copy(D.center).applyMatrix4(this.matrixWorld),!(p.distanceToSquared(N.position)>(D.radius+40)**2)&&(m.captureGlass(),m.glassReady=!0)},b=new Za(this.scene,r,a,l,h,c,f,u,v),y=this.walk=new bl(e,i,b,r),x={...b.resonance.uniforms,uTime:this.clock,uGate:{value:y.gate},uPetals:{value:y.petals},uTouchWorld:{value:y.touchWorld},uSplit:y.split,uWalker:{value:y.local},uOrigin:{value:b.origin},uPhase:{value:this.phase},uClimate:{value:this.region},uNib:{value:y.studio.nib},uWeather:{value:this.weather},uLevel:this.level,uEye:{value:y.camera.position},uCut:this.cut,uLeftFoot:{value:this.leftFoot},uRightFoot:{value:this.rightFoot},uImprint:{value:y.imprint},uDrive:{value:y.drive},uSkimPath:i.uniforms.uSkimPath,uFlight:{value:y.flight},uPulse:{value:i.pulse},uPulseInfo:{value:i.pulseInfo},uFollower:i.uniforms.uFollower,uSeed:{value:new qi(r.seed&65535,r.seed>>>16)},uCoast:{value:-le*r.land.end},uDusk:{value:this.dusk},uLamps:{value:this.lamps}};this.sunlight=new Ja(this.software?512:this.mobile?1024:2048,x);let g=Gf(),k=this.parch=new Ca({...x,...g}),w={...x,...g,...i.uniforms,...this.sunlight.uniforms,uPlot:{value:new Vu(0,0,0,0)},uSoilTime:{value:10},...zh(),...k.uniforms,...y.motion.gifts.uniforms,uBanks:{value:b.currents.banks},uHeight:this.height,uMirror:this.mirror,uReflection:this.surroundings,uReflectedView:{value:this.reflectedView},uThrough:this.glass,uPixel:{value:this.pixel}},S=new p1(new k3(2,2,2),new Mr({uniforms:w,side:w3,depthWrite:!1,vertexShader:`varying vec3 vRay;
        void main() {
          vRay=position;
          gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
        }`,fragmentShader:Us+Fu}));S.frustumCulled=!1,S.renderOrder=3,this.distance=new Or(r.land,w,Us),a.uniforms=l.uniforms=c.uniforms=f.uniforms=u.uniforms=w,this.immersion=new Ba(this.scene,w,Us,h),y.paint.bind(w,Us+f1+u1),y.studio.streams=Pc,this.latent=new p1(S.geometry,[c,f,u,i.dyeMaterial]),this.marbler=new ua(w,Us),this.drops=new ta(w,Us,b.origin),this.lenses=new La(this.through,this.pixel,r.seed),this.lenses.mesh.onBeforeRender=h,this.scene.add(this.lenses.mesh);let U=lh(w);U.frustumCulled=!1,this.scene.add(S,this.distance.mesh,this.marbler.root,this.drops.mesh,U,y.studio.edge),this.garden=new Ta(this.scene,w,Us,y),this.garden.ari=this.marbler,this.scene.onBeforeRender=(C,T,N)=>{this.detail.crop(b,y.local,N,T.overrideMaterial!==null,N===this.mirrored?this.level.value:-1/0)},this.scene.onAfterRender=()=>this.detail.uncrop();for(let{value:C}of Object.values(w))(C instanceof M3||C instanceof z3)&&this.maps.push(C);let G=(C,T,N)=>new Mo(new Mr({uniforms:{...this.sunlight.uniforms,uWorld:{value:y.camera.matrixWorld},uInverseProjection:{value:y.camera.projectionMatrixInverse},uDepth:{value:this.sceneMap.depthTexture},uSource:{value:C.texture},uStride:{value:T},uNoise:w.uNoise,uMistDrift:{value:this.mistDrift},uStudio:this.studio,uLight:this.light},defines:N?{EXTRACT:1}:{},vertexShader:Uu,fragmentShader:qu,depthTest:!1,depthWrite:!1}));this.extract=G(this.sceneMap,this.horizontalStride,!0),this.vertical=G(this.bright,this.verticalStride,!1),this.output=new Mo(new Mr({uniforms:{uScene:{value:this.sceneMap.texture},uGlow:{value:this.glow.texture},uPixel:{value:this.pixel},uDepth:{value:this.sceneMap.depthTexture},uPrevious:{value:this.reprojection},uShutter:this.shutter,uBath:a.uniforms.uBath,uTime:this.clock,uStudio:this.studio,uLight:this.light,uDusk:{value:this.dusk},uWorld:{value:y.camera.matrixWorld},uInverseProjection:{value:y.camera.projectionMatrixInverse}},vertexShader:Uu,fragmentShader:Ff+Cu,depthTest:!1,depthWrite:!1})),this.resize()}travel(e){this.walk.relocate(e),this.garden.reset(),this.drops.reset(),this.lenses.reset(),this.hasView=!1}captureGlass(){this.renderer.copyFramebufferToTexture(this.through),this.glass.value=this.through,this.lastGlass=this.clock.value}releaseGlass(){this.glass.value=null,this.through.dispose()}releaseViews(){this.hasView=!1,this.sunlight.release(),this.sceneMap.dispose(),this.reflection.dispose(),this.bright.dispose(),this.glow.dispose(),this.releaseGlass()}contextLost(){this.primed=!1,this.releaseViews(),this.walk.paint.contextLost(),this.garden.wildlife.clearCoats(),this.walk.field.contextLost();for(let e of this.maps)e.dispose();this.output.dispose(),this.parch.contextLost(),this.scene.traverse(e=>{(e instanceof p1||e instanceof L3||e instanceof T3)&&e.geometry.dispose()})}quality(e){return e===this.mode?!1:(this.mode=e,this.scale=e==="light"?.72:1,this.resize(),!0)}resize(){let e=innerWidth,t=innerHeight,o=(this.software?96e3:this.mobile?118e4:255e4)*(this.mode==="fine"?1.45:1),s=Math.min(Math.max(devicePixelRatio,1.25),1.9,Math.sqrt(o/(e*t)))*this.scale,i=Math.max(2,Math.round(e*s)),r=Math.max(2,Math.round(t*s)),n=this.mode==="light"||this.software?.33:this.mode==="fine"?.72:this.mobile?.4:.55,a=Math.ceil(i*n),l=Math.ceil(r*n),h=i!==this.sceneMap.width||r!==this.sceneMap.height,c=this.software||this.mode==="light"||this.scale<.86;return!h&&this.primed&&a===this.reflection.width&&l===this.reflection.height&&this.walk.camera.aspect===e/t&&this.light.value===c?!1:(h&&this.renderer.setSize(i,r,!1),this.walk.resize(e,t),this.hasView=!1,this.sceneMap.setSize(i,r),(i!==this.through.image.width||r!==this.through.image.height)&&(this.releaseGlass(),this.through.image.width=i,this.through.image.height=r,this.through.needsUpdate=!0),this.reflection.setSize(a,l),this.bright.setSize(Math.ceil(i/4),Math.ceil(r/4)),this.glow.setSize(Math.ceil(i/4),Math.ceil(r/4)),this.pixel.set(1/i,1/r),this.height.value=r,this.horizontalStride.set(5.8/i,0),this.verticalStride.set(0,5.8/r),this.light.value=c,this.cooldown=18,this.missed=this.samples=0,!0)}budget(e){if(this.cooldown>0){this.cooldown--;return}e>.021&&this.missed++,this.samples++;let t=this.samples===15&&this.missed>=10,o=this.samples===42&&this.missed>=12;if(!t&&!o&&this.samples<132)return;let s=t?-.18:o?-.1:this.missed<4?.05:0;this.missed=this.samples=0;let i=Math.max(.62,Math.min(1,this.scale+s));Math.abs(i-this.scale)<.001||(this.scale=i,this.resize())}climate(){let{feet:e,world:t,journal:o}=this.walk,{x:s,z:i}=t.origin,r=Math.PI*2;this.phase.set(s/53%r,i/53%r,s/17.3%r,i/17.3%r);let n=o.seed;this.region.set((s/33+(n&255))%256,(i/33+(n>>>8&255))%256);let a=this.walk.reduced?0:this.clock.value*.027;this.mistDrift.set((s+a)%256,(i+a*.4)%256);let l=Math.min(1,Math.max(0,(Math.hypot(e.x,e.z)-12)/19)),h=Math.sin(e.x*.037+e.z*.062+n%641),c=Math.cos(e.z*.04-e.x*.053+n%811);this.weather.set(l*(.5+.5*h),l*(.5+.5*c),l);let f=s/le,u=i/le,p=o.land.landing(f,u),m=Math.max(Math.abs(e.x-s),Math.abs(e.z-i)),v=Math.min(1,Math.max(0,(16-m)*.2)),b=v*v*(3-2*v),y=this.dusk;y.setScalar(0),this.addSky(p,b),this.lamps.setScalar(p==="lantern"?0:500);for(let x of o.land.area(f,u).basins){let g=Gr(x,e.x,e.z);g&&(this.addSky(x.kind,g),x.kind==="lantern"&&this.lamps.set(x.x-s,x.z-i))}y.divideScalar(Math.max(1,y.x+y.y+y.z)),this.level.value=Math.max(0,t.shore.bedHeight*l)}expose(e){let{camera:t,world:{origin:o},shutter:s}=this.walk;if(this.shutter.value=0,s>0&&this.hasView&&e>0&&e<.075){let i=o.x-this.previousOrigin.x,r=o.z-this.previousOrigin.z;this.reprojection.makeTranslation(i,0,r).multiply(t.matrixWorld).multiply(t.projectionMatrixInverse).premultiply(this.previousView),this.shutter.value=s*Math.min(2.35,.019/e)}this.previousView.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this.previousOrigin.copy(o),this.hasView=!0}frame(e,t){let{renderer:o,walk:s,mirrored:i,scene:r}=this;if(!this.primed){o.setRenderTarget(this.sceneMap),o.compile(this.latent,s.camera,r),s.paint.prime(o,s.camera),o.compile(r,s.camera);for(let u of o.info.programs)u.getUniforms();o.setRenderTarget(null),this.primed=!0}if(e>0){this.mode==="auto"&&this.budget(e);let u=this.software?Math.min(4,Math.ceil(e/.065)):1,p=Math.min(.065,e/u);for(let m=0;m<u;m++)this.garden.advance(p),s.update(p,this.drops,this.lenses)}this.clock.value=s.time,this.climate();let{camera:n,world:a,motion:l}=s;this.garden.cek(s,e),t?.(s),this.reflectionAge+=e,this.shadowAge+=e;let h=!!t||e<=0||this.mode==="fine"||!this.hasView||!a.origin.equals(this.previousOrigin)||s.pressing||!l.grounded||l.sliding,c=h||this.reflectionAge>=.031||Math.abs(i.position.x-n.position.x)+Math.abs(i.position.z-n.position.z)+Math.abs(i.position.y+n.position.y-2*this.level.value)>.256||Math.abs(i.rotation.x+n.rotation.x)+Math.abs(i.rotation.y-n.rotation.y)+Math.abs(i.rotation.z+n.rotation.z)>.009||Math.abs(i.projectionMatrix.elements[5]-n.projectionMatrix.elements[5])>.012,f=h||this.shadowAge>=.031||!c&&this.shadowAge>=.014;this.expose(e),this.marbler.update(Math.min(e,.065),s.time,s.local,l.heading,l.pace,l.stride,s.touchWorld,l.run,l.slide,l.incline,a.origin),this.marbler.sole(-1,this.leftFoot),this.marbler.sole(1,this.rightFoot),this.garden.update(Math.min(e,.065)),this.parch.draw(o),e>0&&(s.paint.capture(o,n,s.time),s.flow(Math.min(e,.065))),this.immersion.update(s),this.cut.value=a.shore.cut;try{this.mode!=="fine"&&this.detail.prepare(a,n.position,this.light.value,f||c),f&&(this.sunlight.cast(o,r,s.local),this.shadowAge=0),c&&(this.reflectedView.copy(this.previousView),i.position.copy(n.position),i.position.y=2*this.level.value-n.position.y,i.rotation.set(-n.rotation.x,n.rotation.y,-n.rotation.z,"YXZ"),i.projectionMatrix.copy(n.projectionMatrix),i.projectionMatrixInverse.copy(n.projectionMatrixInverse),this.distance.reflect(a.origin),this.mirror.value=1,this.surroundings.value=null,a.hideBed(!0),o.setRenderTarget(this.reflection),o.render(r,i),this.reflectionAge=0,this.mirror.value=0),this.detail.focus(),this.surroundings.value=this.reflection.texture,this.distance.foreground(a),this.glassReady=!1,o.setRenderTarget(this.sceneMap),o.render(r,n)}finally{this.mirror.value=0,this.detail.restore(),a.hideBed(!1)}o.setRenderTarget(this.bright),this.extract.render(o),o.setRenderTarget(this.glow),this.vertical.render(o),o.setRenderTarget(null),this.output.render(o),e>0&&s.paint.finish(o),this.glass.value&&this.clock.value-this.lastGlass>6&&this.releaseGlass()}};function Eu(){if(document.getElementById("stick"))return;let d=document.createElement("div");d.innerHTML=`<div id="stick" hidden><span></span></div><div hidden inert>
    <i id="slide"><span></span></i><i id="mouse-look"><kbd></kbd><span></span></i><i id="jump"></i>
    <i id="studio"></i><i id="hint"></i><input id="width" type="range" min="0" max="100" value="50" tabindex="-1">
    <i id="shape"></i><i id="finish"></i><i id="undo"></i><i id="redo"></i>
    <i id="channel-marks"></i><i id="channel-start"></i><i id="channel-end"></i><i id="storage"></i></div>`,document.body.append(d)}function V3(d,e={}){Eu();let t=d.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,powerPreference:"high-performance"});if(!t)return null;let o=new gl(d,t),{walk:s,garden:i}=o,{controls:r,sound:n}=s,a=new D3;r.mouseLook=!1,r.syncLook(!0),r.active=!0,e.azHareket!==void 0&&(s.reduced=e.azHareket),e.kalite&&o.quality(e.kalite);let l=0,h=0,c=!1,f=!1,u=!0,p=!1,m,v=[],b,y=()=>n.setActive(!u&&p&&!document.hidden),x=w=>{if(h=0,c||f)return;let S=l?Math.min(.25,(w-l)/1e3):1/60;l=w,v.push(S*1e3),v.length>240&&v.shift();try{o.frame(S),b?.()}catch(U){c=!0,m?.(U);return}h=requestAnimationFrame(x)},g=()=>{!h&&!c&&!f&&!document.hidden&&(l=0,h=requestAnimationFrame(x))},k=0;return addEventListener("resize",()=>{clearTimeout(k),k=window.setTimeout(()=>{f||o.resize()},96)}),document.addEventListener("visibilitychange",()=>{y(),document.hidden?(r.clear(),cancelAnimationFrame(h),h=0):g()}),d.addEventListener("webglcontextlost",w=>{w.preventDefault(),f=!0,o.contextLost()}),d.addEventListener("webglcontextrestored",()=>{f=!1,s.field.reset(),o.resize(),g()}),{basla:g,goster:w=>i.goster(w),yer(w){let S=w==="ari"?a.copy(i.ari.yer).setY(i.ari.yer.y-.72):w==="tohum"?a.copy(i.ari.yer).setY(i.ari.yer.y-.98):i.isaret.get(w);return S?(a.subVectors(S,s.world.origin).project(s.camera),a.z>1?null:[(a.x+1)*.5*innerWidth,(1-a.y)*.5*innerHeight]):null},yan:w=>i.yan.get(w)??null,parmak(w,S,U){i.parmak(s.camera,2*w/innerWidth-1,1-2*S/innerHeight,U)},birak:()=>i.birak(),get tohumYerde(){return i.tohumYerde},get meyve(){return i.meyveTamam},_:{cove:o,walk:s,garden:i},ses(w){u=!w,y()},uyan(){p||(p=!0,y())},kalite:w=>o.quality(w),azHareket(w){s.reduced=w},herKare(w){b=w},hata(w){m=w},get serbest(){return i.serbest},don(){i.serbest=!1,r.clear()},olcum(){let w=[...v].sort((S,U)=>S-U);return{orta:w[w.length>>1],p95:w[Math.floor(w.length*.95)],olcek:o.olcek}},dondur(w){c=w,w||g()}}}window.YasamDunya=V3;window.dispatchEvent(new Event("yasam-hazir"));
