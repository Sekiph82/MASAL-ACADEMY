/* Coğrafya Kâşifi — Aerie'den alınan motor parçaları.
 * Copyright (c) 2026 Gokay Aydogan (Gokayfem) — MIT, tam metin: ../LICENSE-aerie.txt
 * tools/extract-aerie.mjs ile çıkarıldı; renk, sis, güneş ve derinlik sabitleri uyarlandı. Elle düzenlemeyin. */
import { Group as mn, Vector3 as W, Mesh as jt, DoubleSide as Ft, ShaderMaterial as Nt, Float32BufferAttribute as Vt, DynamicDrawUsage as ur, BufferAttribute as Ii, BufferGeometry as _t, Euler as Di, Quaternion as bi, CanvasTexture as Li, PlaneGeometry as Jn, Vector2 as ct, Vector4 as It, OrthographicCamera as xn, Scene as In, UnsignedIntType as Vi, DepthTexture as gi, WebGLRenderTarget as Xt, Sphere as ji, InstancedBufferAttribute as Ni, Box3 as _i, InstancedBufferGeometry as yi, IcosahedronGeometry as xs, RepeatWrapping as Rn, MeshDepthMaterial as Xr, BackSide as kt, SphereGeometry as Es, Matrix4 as ft, LinearFilter as Dt, LessEqualCompare as Ks, RedFormat as Ds, DataTexture as rr, TextureLoader as qs, Skeleton as gs, Uint16BufferAttribute as ir, Bone as Cr, SkinnedMesh as Ls } from 'three';
const BASE = new URL('../assets/aerie/', import.meta.url), LOAD = {};
const ORDER = ["boards","boardsN","boards","boards","boardsN","linen","leather","boards","boardsN","boards","boardsN","cliff","cliffN","moss","grassN","grass","grassN","gravel","grassN"];
const TEXTURES = new Proxy(LOAD, { get: (o, k) => (o[k] ??= new qs().loadAsync(new URL(k + '.webp', BASE).href)) });
var Qe=Math.PI;
var Ue=Qe*2;
var {sin:L,cos:k,sqrt:Dh,pow:zi,abs:we,min:St,max:xt}=Math;
var K=(...n)=>new W(...n);
var We=(n,e=0,t=1)=>xt(e,St(t,n));
var nt=(n,e,t)=>n+(e-n)*t;
function Re(n,e,t){return t=We((t-n)/(e-n)),t*t*(3-2*t)}
function pt(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296)}
function Pt(n,e=0,t=0,i=0){let r=new mn;return n?.add(r),r.position.set(e,t,i),r}
function Ke(n,e=1){return(typeof n=="number"?[(n>>16)/255,(n>>8&255)/255,(n&255)/255]:n).map(i=>i*e)}
function ot(n,e,t){return n=Ke(n),e=Ke(e),n.map((i,r)=>nt(i,e[r],t))}
function hr(n,e){let t=n.length-1,i=St(t-1,Math.floor(We(e)*t)),r=We(e)*t-i,s=n[xt(i-1,0)],o=n[i],a=n[i+1],c=n[St(i+2,t)];return o.map((l,u)=>l+r*.5*(a[u]-s[u]+r*(2*s[u]-5*l+4*a[u]-c[u]+r*(3*(l-a[u])+c[u]-s[u]))))}
var Be=class{constructor(){this.p=[],this.c=[],this.uv=[],this.i=[],this.offset=K(),this.yaw=0}point(e,t,i=0,r=0){this.yaw&&(e=e.clone().applyAxisAngle(K(0,1,0),this.yaw)),this.p.push(e.x+this.offset.x,e.y+this.offset.y,e.z+this.offset.z),this.c.push(...typeof t=="number"?Ke(t):t),this.uv.push(i,r)}tri(e,t,i,r,s=r,o=r){let a=this.p.length/3;this.point(e,r),this.point(t,s),this.point(i,o),this.i.push(a,a+1,a+2)}grid(e,t,i,r=!1){let s=this.p.length/3;for(let o=0;o<=t;++o)for(let a=0;a<=e;++a){let c=a/e,l=o/t,[u,d,h=c,p=l]=i(c,l,a,o);if(this.point(u,d,h,p),a<e&&o<t){let f=s+o*(e+1)+a,I=f+e+1;r?this.i.push(f,I,f+1,f+1,I,I+1):this.i.push(f,f+1,I,I,f+1,I+1)}}}ball(e,t,i,r,s,o,a,c=14,l=10,u=null){let d=u?new bi().setFromEuler(new Di(...u)):null;this.grid(c,l,(h,p)=>{let f=(p-.5)*Qe,I=h*Ue,m=k(f),R=K(r*m*k(I),s*L(f),o*m*L(I));return d&&R.applyQuaternion(d),[R.add(K(e,t,i)),typeof a=="function"?a(h,p):a]},!0)}box(e,t,i,r,s,o,a,c=null,l=0){let u=c?new bi().setFromEuler(new Di(...c)):null,d=[r,s,o];for(let h=0;h<3;h++)for(let p of[-1,1]){let f=(h+1)%3,I=(h+2)%3;this.grid(1,1,(m,R)=>{let S=[];S[h]=p*d[h]*.5,S[f]=(m-.5)*d[f],S[I]=(R-.5)*d[I];let J=K(...S);u&&J.applyQuaternion(u);let A=m*d[f],$=R*d[I];return[J.add(K(e,t,i)),a,(f===1||I===2?A:$)*.55+l,(f===1||I===2?$:A)*.36+l*.7]},p<0)}}tube(e,t,i=12,r=0,s=[1,0,0],o=null){e=e.map(f=>f.length===4?[...f,f[3]]:f),r=r||xt(3,e.length*3);let a=K(...s),c,l,u,d,h,p;this.grid(i,r,(f,I,m,R)=>{m||(c=hr(e,I),u=K(...c),p=K(...hr(e,St(1,I+.001))).sub(K(...hr(e,xt(0,I-.001)))).normalize(),we(a.dot(p))>.995&&(a=we(p.y)<.9?K(0,1,0):K(0,0,1)),l=K().crossVectors(p,a).normalize(),a=K().crossVectors(l,p),d=c[3],h=c[4]??d);let S=f*Ue,J=a.clone().multiplyScalar(k(S)*d).addScaledVector(l,L(S)*h),A=typeof t=="function"?t(f,I,m,R):t;return o?o(u,J,f,I,A,a,l,p):[J.add(u),A]})}rod(e,t,i,r,s=7,o=i){this.tube([[...e,i],[...t,o]],r,s,1)}geometry(){let e=new _t;for(let[t,i,r]of[["position",this.p,3],["color",this.c,3],["uv",this.uv,2]])e.setAttribute(t,new Vt(i,r));return e.setIndex(this.i),e.computeVertexNormals(),e}mesh(e,t){let i=new jt(this.geometry(),t);return e.add(i),i}};
function pc(n,e,t,i,r){let s=n.geometry(),o=[],a=[],c=[],l=new Ls(s,t);for(let u=0;u<i.length;u++){let d=new Cr;d.name=i[u][3]||"link"+u,d.position.copy(K(...i[u])),u&&d.position.sub(K(...i[u-1])),(c[u-1]||l).add(d),c.push(d)}for(let u=0;u<n.p.length;u+=3){let d=We(r(n.p[u],n.p[u+1],n.p[u+2]),0,c.length-1),h=Math.floor(d);o.push(h,St(h+1,c.length-1),0,0),a.push(1-(d-h),d-h,0,0)}return s.setAttribute("skinIndex",new ir(o,4)),s.setAttribute("skinWeight",new Vt(a,4)),l.bind(new gs(c)),l.frustumCulled=!1,e.add(l),c}
function Wh(){let n=document.createElement("canvas");n.width=1024,n.height=1536;let e=n.getContext("2d");e.fillStyle="#000",e.fillRect(0,0,1024,1536),e.lineJoin=e.lineCap="round";let t=(c,l,u,d,h,p,f)=>{e.save(),e.translate(c,l),e.rotate(p),e.scale(u,1),e.fillStyle=f,e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(h*.91,-d*.1,h*.59,-d*.66,0,-d),e.bezierCurveTo(-h*.13,-d*.6,-h*.79,-d*.36,0,0),e.fill(),e.lineWidth=h*.057,e.strokeStyle="#100000",e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(h*.16,-.32*d,0,-.73*d),e.stroke(),e.restore()};function i(c,l,u,d=[]){e.setLineDash(d),e.strokeStyle=l,e.lineWidth=u,e.stroke(new Path2D(c)),e.setLineDash([])}let r="#f40000",s="#8b0000",o="#ff7400";e.translate(512,0);for(let c of[-1,1]){e.save(),e.scale(c,1);for(let u=0;u<11;u++)for(let d=0;d<6;d++){let h=32+73*d+u%2*34,p=u*137+88;t(h,p,1,107,54,.39,"#005200")}let l=(u,d)=>"M"+u+" -6 C"+u+" 480 "+u+" 1120 "+u+" 1430 Q"+u+" "+d+" "+(u-73)+" "+d+" H-2";i(l(501,1521),s,16),i(l(494,1514),o,5),i(l(487,1506),r,3,[6,5]),i(l(446,1461),r,7),i(l(432,1443),s,3),i("M466 30 V1432 Q466 1485 404 1485 H-1",s,4);for(let u=0;u<29;u++){let d=1420-u*47;t(467,d,1,36,18,u%2===1?.34:-.32,u%2?r:o)}for(let u=0;u<7;u++)t(55+52*u,1484,1,47,23,1.48,o);i("M14 1173 Q136 1024 240 995 Q328 967 385 835 Q338 905 229 917 Q113 935 52 1042",r,7);for(let u=0;u<5;u++){let d=35+59*u,h=1092-37*u;t(d,h,1,111-u*7,43,1.04,o)}i("M33 1203 Q177 1123 290 1064 Q377 1010 382 928",s,5),i("M11 1225 Q133 1205 264 1138 Q327 1104 349 1055",r,5),t(68,1174,1,168,55,1.105,r),t(28,1254,1,204,47,1.252,r),t(42,1308,1,116,32,1.091,s),i("M0 790 Q-6 726 40 656 Q84 569 201 547 C243 539 277 515 301 471","#008700",7);for(let u=0;u<7;u++)t(18+24*u,711-23*u,1,119,35,.23,"#00a500");i("M0 1393 L32 1337 L0 1254",o,6),e.restore()}t(0,1054,1,230,95,.01,o),i("M0 1040 L37 1135 L0 1200 L-37 1135 Z",o,12),e.fillStyle=r;for(let c of[773,862,1134,1344,1420])e.beginPath(),e.arc(0,c,c===1134?11:6,0,2*Qe),e.fill();let a=new Li(n);return a.flipY=!1,a.anisotropy=8,a}
function o0(n,e){let t=[];for(let i of[-1,1]){let a=function(l,u){let[d,h,p,f]=o(l);return K(i*d,-.088+f+.068*L((u+.085)*Qe)-.14*u*u,nt(h,p,u))},r=new Be,s=pt(4047),o=l=>hr([[.18,-.43,.54,.013],[.58,-.48,.7,.083],[1.05,-.48,.8,.121],[1.5,-.51,.89,.106],[1.92,-.47,1,.073],[2.34,-.29,1.01,.04],[2.74,.018,.94,.012],[3.14,.66,.73,.05]],l);r.grid(66,13,(l,u)=>{let d=a(l*.949,.125+u*(.736-.157*Re(.75,1,l)));return d.y-=.031,[d,ot(4000014,11417618,u),-1,u]},i>0),r.grid(18,72,(l,u)=>{let d=(1+k(l*Ue))*.235,h=a(u,d);return h.y+=.079*(L(Ue*l)-.45)*(1-Re(.5,1,u)),[h,ot(10889238,16765286,(1+L(Ue*l))*.5),-1,u]},i<0);for(let l=0;l<4;l++){let u=[23,31,39,47][l],d=[1,.6,.378,.203][l],h=[.22,.078,0,-.02][l],p=[5641738,8265996,13255700,14990900][l],f=[15897902,14183466,16633722,16774887][l];for(let I=0;I<u;I++){let m=(I+.36)/u*(1-.016*l),R=m*(.91+l*.027)-zi(m,3)*(.093-.022*l),S=s()*.024,J=a(m,d+S),A=s()*100,$=.925+s()*.125,P=[.123,.082,.062,.052][l]*(1-.33*Re(.68,1,m)),T=g=>{let H=a(nt(R,m,g),nt(h,d+S,g));if(H.x-=i*.058*L(Qe*g)*(l===0?1:.45),H.y+=(l===0?0:.038+l*.022)*(1-.62*m)+.032*L(Qe*g),l===0){let y=Re(.622,.965,m);H.x+=i*(.093+.061*k(I*1.67))*y*g*g,H.z+=g*(.041+y*g*(.076+.056*L(I*2.57))),H.y+=y*g*g*(.026*L(I*1.715)-.023)}return H},U=J.clone().sub(a(R,h));U.y=0,U.normalize();let b=K(i*U.z,0,-i*U.x);r.grid(l===0?10:8,l===0?21:10,(g,H)=>{let y=g*2-1;H=1-zi(1-H,1.76);let v=P*(.68+.32*L(Qe*H*.69))*zi(We((1-H)*[5,3.5,2.4,2][l]),.345+.284*Re(.65,1,m)),M=T(H).addScaledVector(b,y*v);M.y+=v*(.21*(1-y*y)+.175*y+.042*(1-we(y)))+L(H*30+A)*.002;let q=l===0?Re(.38,1.12,H)+.094*y:Re(.1,.92,H),Q=ot(p,f,q),G=$*(1-.18*y*y+.024*k(49*H-we(y)*8+A))*(l===0?.73+.27*Re(.34,.73,H):1);return[M,Ke(Q,G),g+2*l,H+2*(I+48*l)]},i>0)}}for(let l=0;l<2;l++){let u=27+l*8;for(let d=0;d<u;d++){let h=(d+.5)/u,p=.82+.17*s();r.grid(6,9,(f,I)=>{let m=f*2-1,R=Math.pow(Math.min(1,(1-I)*3.23),.47),S=l===0?.134+.749*I:-.01+.512*I,J=h*(.922+.065*I)+m*R*.689/u,A=a(J,S);A.y-=(.056+.089*l+.023*(1-m*m)+.023*L(I*Qe))*(1-.564*J),A.z+=.046*I;let $=ot(l?14990900:11417618,l?16773602:16761688,.276+.724*I);return[A,Ke($,p*(1-.17*m*m)),f+4,I+2*d]},i<0)}}let c=pc(r,n,e.plume,[[i*.2,.04,-.24,"shoulder"],[i*.8,.11,-.15,"elbow"],[i*1.52,.2,-.32,"wrist"],[i*2.22,.11,-.12,"primaries"],[i*2.72,.08,.08,"tips"]],l=>{let u=we(l);return Re(.49,1.1,u)+Re(1.18,1.84,u)+Re(1.9,2.54,u)+Re(2.45,3.15,u)});t.push({s:i,bones:c})}return function(r,s,o,a,c,l,u){for(let{s:d,bones:h}of t){let p=(m,R)=>{let S=r-R,J=d*m;return(.56*L(2.86*S+J*1.31)+.293*L(5.53*S-.82*J)+.151*L(9.12*S+J*2.14))*(.049+.04*l)*(1-c)};if(u){let{sweep:m,tilt:R,heave:S,stroke:J}=u,A=J,$=Re(0,.18,A)*(1-Re(.21,.48,A)),P=Re(.18,.38,A)*(1-Re(.63,.79,A)),T=1-.83*c,U=o*T,b=m*(1-c),g=R*T,H=d*a,y=U*L(s+.108*L(s*2)),v=G=>L(s-G)-L(-G)*zi(k(.5*s),8),M=U*(.195*$-.142*P),q=(.016+.022*l)*L(r*3.37+d*.41);h[0].rotation.set(.036-.102*U*k(s)+.06*g+.058*H,-d*(.048*c+.176*b+.082*U*$),d*(.067+.676*y+.367*c-.122*H+.027*g+q)),h[1].rotation.set(.076*U*k(s-.36)-.051*g,-d*(.258*c+.292*b+.418*$*U-.052*P*U),d*(.09+.385*U*v(.81)+.127*c-.104*b-.06*H)),h[2].rotation.set(-.047-M-.143*U*k(s-.61)+.064*g,-d*(.247*c+.186*b-.37*U*$+.102*H),d*(-.167+.363*U*v(1.77)-.689*c-.182*U*$+.08*b+.047*H)),h[3].rotation.set(-M+.084*b,-d*(.161*b+.118*$*U),d*(.181*U*v(2.28)-.064-.131*c+.09*b+.042*L(4*r)-.073*H)),h[4].rotation.set(.143*P*U,0,d*(.127*U*v(2.76)+.086+.047*L(4*r-1.12)+.072*b+.16*S));let Q=(.061-.043*b-.04*$)*(1-c);h[0].rotation.z+=d*(p(.54,0)*.46+Q),h[1].rotation.z+=d*(p(1.41,.043)*.53+Q*.53),h[2].rotation.z+=d*(p(2,.091)*.87-.82*Q+.104*U*v(1.23)),h[3].rotation.z+=d*(p(2.55,.149)*1.18-.047+.092*U*v(2.31)),h[4].rotation.z+=d*(p(3.15,.228)*1.47+.17*U*v(2.83)),h[3].rotation.x+=.8*p(2.56,.064)+.097*U*v(1.78),h[4].rotation.x+=.95*p(3.16,.139)+.127*U*v(2.32);continue}let f=s+d*.028,I=c;h[0].rotation.set(.025-.11*o*k(f),-d*(.06*I+.04*o*k(f)),d*(.049+.65*o*L(f)+.392*I-.074*d*a+.027*L(1.82*r))),h[1].rotation.set(.07*o*k(f-.31),-d*.254*I,d*(.083+.31*o*L(f-1.5)+.12*I)),h[2].rotation.set(-.05-.15*o*k(f-.5),-d*.249*I,d*(-.177+.36*o*L(f-2.14)-.653*I+.1*l)),h[3].rotation.set(0,0,0),h[4].rotation.set(0,0,0),h[3].rotation.z=d*(.16*o*L(f-2.65)-.065-.162*I+.036*L(4*r)),h[4].rotation.z=d*(.083*o*L(f-2.76)+.052+.048*L(4*r-1.1)),h[1].rotation.z+=d*p(1,.04)*.5,h[2].rotation.z+=d*p(2,.11),h[3].rotation.z+=d*p(2.61,.16),h[4].rotation.z+=d*p(3.19,.21)}}}
function Ru(n,e,t,i,r,s,o=!1){n=n.map(h=>h.length===4?[...h,h[3]]:h);let a=new Be,c=new Be,l=pt(s);function u(h,p){let[f,I,m,R,S=R]=hr(n,p);return K(f+R*k(h),I+S*L(h),m)}let d=(h,p)=>Ke(ot(12959171,16776437,.48+.47*L(h)),o?.946+.054*p:1-.198*Re(.25,.76,L(h))*(1-Re(.56,.89,p))*Re(.02,.24,p));c.grid(42,48,(h,p)=>[u(h*Ue,p),d(h*Ue,p)]);for(let h=0;h<i;h++){let p=l()*Ue,f=l()*.968,I=u(p,f),m=u(p,f+.01).sub(I).normalize(),R=K(-L(p),k(p),0),S=K().crossVectors(R,m).normalize(),J=r*(.26+l()*.79)*(.44+.56*Re(0,.16,f)),A=.1*L(p*13+12*f)+L(p*27-f*8)*.06;o&&(m.lerp(K(0,-.09,1),Re(.5,.91,f)),J*=.61+.74*f);let $=I.clone().addScaledVector(m,J).addScaledVector(S,(.035+l()*.254)*J).addScaledVector(R,J*(A+.14*l()-.07)),P=(.0021+l()*.0041)*(o?1.28:1),T=Ke(d(p,f),.913+l()*.122);a.tri(I.clone().addScaledVector(R,-P),I.clone().addScaledVector(R,P),$,Ke(T,.932),Ke(T,.932),Ke(T,1.09));let U=a.uv.length;a.uv[U-4]=1,a.uv[U-2]=.5,a.uv[U-1]=1}if(o)return[c,a].map(h=>pc(h,e,h===a?t.strand:t.fur,[[0,0,0,"tail"],[0,0,.34],[0,0,.71],[0,0,1.03],[0,0,1.35]],(p,f,I)=>(I-.12)*2.9));c.mesh(e,t.fur),a.mesh(e,t.strand)}
var JI=`
#include <common>
#include <skinning_pars_vertex>
uniform float clock,wind;
uniform vec4 beatState;
varying vec3 C,P,N;
varying vec2 U;
void main(){
  vec3 objectNormal=normal,transformed=position;
  #ifdef PLUME
    float span=abs(position.x);
    float side=sign(position.x);
    float chord=position.z;
    float airflow=clock*7.32-.94*span-1.74*chord;
    float gust=.53*sin(airflow)+.32*sin(1.67*airflow+side*.91)+.15*sin(airflow*2.75+side*.524);
    float pressure=beatState.y*cos(beatState.x-1.34*chord-.47*span)+.237*beatState.z*side;
    float k=smoothstep(.3,3.08,span);
    float flex=(.019+.028*wind)*gust+.041*pressure;
    transformed.y+=k*flex*smoothstep(-.44,.96,chord);
    objectNormal.z-=k*flex;
    if(uv.x>=0.){
      float id=floor(uv.y*.5),tip=uv.y-2.*id,row=floor(uv.x*.5);
      float softness=tip*tip*tip*(1.-.22*row);
      float ripple=sin(14.2*clock-id*.861-tip*3.91+side*.51);
      float flutter=sin(24.6*clock+id*1.718-tip*2.713+side*.98);
      float deflect=softness*((.015+.022*wind)*ripple+.008*flutter+.029*pressure+.013*gust)*(.49+.79*k);
      transformed.y+=deflect;
      transformed.z+=(.009*flutter+.026*gust+.037*pressure)*k*softness;
      transformed.x+=side*softness*k*(.022*ripple+.013*pressure);
      objectNormal.z-=deflect*2.21;
    }
  #endif
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  #ifdef FLAG
    transformed.z+=uv.y*(.113*sin(clock*3.-uv.y*8.+position.x)+.047*sin(13.*uv.x+uv.y*4.+clock*3.));
    transformed.x+=uv.y*.1*cos(clock*2.+position.z);
  #endif
  #ifdef STRAND
    transformed.x+=.0036*uv.y*sin(clock*7.+position.z*21.+position.y*17.);
    transformed.y+=.0048*uv.y*cos(clock*8.+position.z*13.+position.x*41.);
  #endif
  #ifdef GREEN
    transformed.x+=.027*uv.y*sin(clock*2.6+position.x*2.+position.y*1.6);
    transformed.y+=.016*uv.y*cos(clock*1.7+position.z*3.);
  #endif
  #ifdef LEAF
    transformed.x+=.067*uv.y*sin(clock*1.6+position.x*.49+position.y*.42);
    transformed.y+=.04*uv.y*cos(clock*1.2+position.z);
  #endif
  C=color;U=uv;N=mat3(modelMatrix)*objectNormal;P=(modelMatrix*vec4(transformed,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
var j0=`
uniform sampler2D grain;
uniform vec3 sun;
float sat(float x){return clamp(x,0.,1.);}
float noise(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
float fbm(vec2 p){return .5*noise(p)+.27*noise(p*2.16)+.14*noise(p*4.23)+.07*noise(p*8.32)+.035*noise(p*17.6);}
vec3 mist(vec3 c,vec3 dir,float d,float y){
  float g=pow(sat(dot(dir,sun)),5.);
  float fog=1.-exp(-max(d-20.,0.)*(.00062+.00085*g));
  vec3 haze=mix(vec3(.60,.70,.80),vec3(1.,.83,.60),g);
  return mix(c,haze,fog);
}`;
var UI=j0+`
uniform sampler2D barkTex,woodTex,bumpTex,leaves;
uniform highp sampler2DShadow staticDepth,heroDepth;
uniform float clock,season,passShade;
uniform vec3 bulbs[6];
uniform mat4 staticVP,heroVP;
uniform sampler2D oakTex,oakN,linen,leather,reed,reedN,boards,boardsN;
#ifdef CAPE
 uniform sampler2D threadMap;
#endif
uniform vec3 center;
varying vec3 C,N,P;
varying vec2 U;
vec3 perturb(vec3 n,vec2 uv,vec3 bump,float amount){
 vec3 t=cross(dFdy(P),n), b=cross(n,dFdx(P));
 vec2 x=dFdx(uv),y=dFdy(uv);
 vec3 T=t*x.x+b*y.x,B=t*x.y+b*y.y;
 return normalize(n+amount*(T*bump.x+B*bump.y)*inversesqrt(max(1e-15,max(dot(T,T),dot(B,B)))));
}
float shade(highp sampler2DShadow depth,mat4 vp,float dx,float bias){
 vec3 q=(vp*vec4(P,1.)).xyz*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.498||q.z>1.||q.z<0.)return 1.;
 q.z-=bias;
 vec3 of1=vec3(.954,.37,0.)*dx,of2=vec3(.37,-.954,0.)*dx;
 float v=texture(depth,q)*2.;
 v+=texture(depth,q+of1)+texture(depth,q-of1)+texture(depth,q+of2)+texture(depth,q-of2);
 return v/6.;
}
void main(){
 vec3 c=C;
 vec3 d=P-cameraPosition;float dist=length(d);d/=dist;
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 #ifdef LEAF
   vec4 leaf=texture2D(leaves,U);
   float coverage=smoothstep(.128,.62,leaf.a)*(1.-smoothstep(61.,76.,dist)*passShade);
   if(coverage<.035)discard;
   c*=leaf.rgb*mix(vec3(1.09,1.079,1.),vec3(1.94,.916,.578),season);
   n=normalize(n+vec3(U.x-.5,.65*U.y,.2));
 #endif
 #ifdef BARK
   vec2 uv=U+vec2(.019*noise(U*4.9),.016*sin(U.x*6.28));
   vec3 albedo=texture2D(barkTex,uv).rgb, nm=texture2D(bumpTex,uv).xyz*2.-1.;
   float moss=smoothstep(.27,.71,noise(U*1.33)*.55+noise(U*4.1)*.36+.23*n.y+.12);
   vec2 q=uv*1.368;
   vec3 b=texture2D(oakTex,q).rgb;
   c*=mix(albedo*vec3(1.4,1.12,1.04),b*vec3(1.62,1.64,1.43),moss);
   n=perturb(n,uv,mix(nm,texture2D(oakN,q).xyz*2.-1.,moss),1.04);
 #endif
 #ifdef WOOD
   vec3 a=texture2D(woodTex,U).rgb;
   vec2 boardUV=U*vec2(.742,.621);
   vec3 grainCol=texture2D(boards,boardUV).rgb;
   c*=(.51+a*vec3(1.39,2.17,3.1))*(.56+grainCol*vec3(1.47,1.91,2.44));
   n=perturb(n,boardUV,texture2D(boardsN,boardUV).xyz*2.-1.,.72);
 #endif
 #ifdef STRAW
   vec2 q=U*vec2(9.,.56)+vec2(U.y*.061,0.);
   vec3 a=texture2D(reed,q).rgb;
   c*=.18+a*vec3(1.54,1.91,2.6);
   n=perturb(n,q,texture2D(reedN,q).xyz*2.-1.,.91);
 #endif
 #ifdef PLUME
   float lv=floor(U.x*.5);
   float k=fract(U.x*.5)*4.-1., e=abs(k);
   float v=fract(U.y*.5)*2.,id=floor(U.y*.5);
   float grad=min(.068,fwidth(k));
   float vane=v-.077*e-.025*e*e+.014*k;
   float split=noise(vec2(vane*52.,sign(k)*id));
   if(lv>=0.){
     float margin=.98-.38*smoothstep(.831,.972,split)*smoothstep(.56,.93,v);
     if(e>margin+grad)discard;
     float rachis=1.-smoothstep(.008,.027+grad,e);
     float fiber=noise(vec2(vane*(247.-lv*46.),id+e*1.1));
     float glint=smoothstep(.941,.993,v-.004*e);
     float occlusion=smoothstep(.33,.97,v-.15*e);
     float bar=1.-smoothstep(.021,.07,abs(vane-(.715+.029*cos(id))));
     c*=.76+.183*occlusion+.156*fiber+.09*split-.18*e*e;
     c=mix(c,c*vec3(.62,.36,.34),bar*step(lv,1.)*.83);
     c+=vec3(.36,.24,.12)*rachis*(1.-.69*v);
     c+=vec3(.12,.08,.03)*glint;
     if(lv==0.){
        float eye=length(vec2(k*.084,v-.818));
        float cut=smoothstep(.72,.862,vane);
        c+=vec3(.10,.03,.0)*cut*(.48+.52*cos(21.*k));
        float sigil=.4+.346*sin(.63*id);
        c=mix(c,vec3(.056,.249,.361),sigil*(1.-smoothstep(.036,.049,eye)));
        c+=vec3(.64,.645,.355)*sigil*(1.-smoothstep(.009,.017,abs(eye-.029)));
        c+=vec3(.39,.585,.487)*sigil*(1.-smoothstep(.009,.021,eye));
        c=mix(c,vec3(1.,.86,.55),.62*smoothstep(.951,.997,v-.007*e));
     }
     if(lv==1.)c+=vec3(.36,.25,.108)*(1.-smoothstep(.015,.042,abs(vane-.873)))*smoothstep(.19,.97,sin(id*2.4));
     n=perturb(n,vec2(k,v),vec3(.11*sign(k),.31*(fiber-.5),0.),.68);
   }
 #endif
 #ifdef CAPE
   vec2 uv=U;
   vec2 sewn=texture2D(threadMap,uv).rg;
   float gilding=sewn.r;
   float hem=min(min(uv.x,1.-uv.x),1.-uv.y);
   float dye=.45+.31*sin(uv.x*12.566+.23*sin(uv.y*7.))+.17*noise(uv*17.);
   vec3 velvet=mix(vec3(.045,.194,.176),vec3(.102,.463,.339),dye);
   velvet*=.8+.24*smoothstep(.15,.65,uv.y)+.22*sewn.g;
   velvet=mix(vec3(.033,.144,.159),velvet,smoothstep(.057,.086,hem));
   vec3 brocade=mix(vec3(.667,.376,.119),vec3(1.16,.843,.333),.68*gilding+.4*sewn.g);
   vec3 fibers=texture2D(linen,uv*vec2(2.8,3.3)).rgb*2.-1.;
   c=gl_FrontFacing?mix(velvet,brocade,gilding):mix(vec3(.19,.073,.056),brocade,.4*gilding);
   c*=.935+.121*noise(uv*169.);
   n=perturb(n,uv,fibers,.281);
 #endif
 #ifdef FLAG
   float e=abs(U.x-.5)*2.;
   float heart=abs(e+.96*abs(U.y*2.-1.)-.614);
   c=mix(c,vec3(.989,.705,.327),float(e>.851||heart<.066||abs(e-.7)<.016||abs(e+2.*abs(U.y-.5)-.28)<.045));
   n=perturb(n,U,texture2D(linen,U*1.2).xyz*2.-1.,.36);
 #endif
 #ifdef STRAND
   float fiber=noise(vec2(U.x*13.,U.y*1.7));
   c*=.877+.164*fiber+.085*U.y;
 #endif
 #ifdef HAIR
   float strand=noise(vec2(U.x*32.,U.y*3.));
   c*=.65+.68*strand+.14*sin(U.y*11.);
 #endif
 #ifdef WEAR
   vec2 q=U*vec2(1.07,.72);
   vec3 a=texture2D(linen,q).rgb*2.-1.;
   vec3 b=texture2D(leather,q).rgb*2.-1.;
   n=perturb(n,q,mix(a,b,smoothstep(.015,.124,c.r-c.g)),.38);
   c*=.87+.21*noise(U*128.)+.08*noise(U*26.);
 #endif
 #ifdef ACTOR
   c*=.963+.069*noise(U*297.);
 #endif
 float lit=1.;
 if(distance(P,center)<9.)lit*=shade(heroDepth,heroVP,.00152,.0014);
 float facing=dot(n,sun);
 float rim=pow(1.-sat(dot(-d,n)),3.);
 vec3 ambient=mix(vec3(.249,.221,.233),vec3(.616,.657,.729),sat(n.y*.57+.45));
 vec3 direct=vec3(1.,.665,.372)*pow(sat(facing+.06),.8);
 float spec=pow(sat(dot(n,normalize(sun-d))),24.);
 #ifdef LEAF
   ambient*=.79;
   direct+=vec3(.32,.277,.052)*sat(-facing+.3);
 #endif
 #if defined(FUR) || defined(STRAND)
   ambient=.53*ambient+vec3(.241,.254,.287);
   spec*=.32;
   direct*=.85;
   direct+=rim*vec3(.173,.111,.057);
 #endif
 #ifdef PLUME
   ambient+=vec3(.07,.04,.03);
   ambient+=vec3(.12,.07,.03)*rim;
   direct+=vec3(.30,.215,.142)*sat(-facing);
 #endif
 #ifdef GREEN
   ambient+=vec3(.14,.16,.051);
   direct+=vec3(.42,.26,.105)*sat(-facing+.4);
   c*=.78+.26*noise(U*18.)+.25*U.y+.135*(1.-smoothstep(.0,.087,abs(U.x-.5)));
 #endif
 #ifdef CAPE
   float sheen=pow(max(0.,1.-abs(dot(n,d))),2.32);
   ambient+=vec3(.063,.116,.114)+sheen*vec3(.145,.204,.218);
   ambient+=vec3(.125,.078,.022)*gilding;
   spec*=.26+2.89*gilding;
 #endif
 #ifdef METAL
  spec*=5.;
 #endif
 #ifdef EYE
  spec=pow(sat(dot(n,normalize(sun-d))),17.)*2.;
  c+=vec3(.072,.091,.123)*sat(n.y);
 #endif
 #ifdef HAIR
   spec*=.25;
   ambient+=vec3(.14,.09,.041);
   direct+=vec3(.91,.574,.247)*rim;
 #endif
 #ifdef HERO
   lit=.2+.8*lit;
   ambient+=vec3(.035,.028,.036);
 #endif
 vec3 col=c*ambient+lit*(direct*c+.084*spec*vec3(1.,.69,.48)+rim*sat(facing+.24)*vec3(.23,.129,.069));
 #if 0
  float radiance=0.;
  for(int i=0;i<6;i++){
    vec3 to=bulbs[i]-P;
    float ds=dot(to,to);
    radiance+=(.61+.39*dot(n,to*inversesqrt(ds+.01)))*max(0.,1.-ds*.181)/(.242+ds)*(1.+.04*sin(clock*7.+float(i)*21.));
  }
  col+=radiance*(.053+c)*vec3(.47,.219,.079);
 #endif
 #ifdef GLOW
   col=c*(.972+.04*sin(clock*6.63+P.z)+.019*sin(14.*clock+P.x));
 #endif
 gl_FragColor=vec4(mist(col,d,dist,P.y),1.);
 #ifdef LEAF
   gl_FragColor.a=coverage;
 #endif
}`;
var AI=j0+`
varying vec3 D;
uniform float clock;
void main(){
 vec3 d=normalize(D);float a=length(d-sun),h=d.y,g=pow(sat(dot(d,sun)),5.);
 vec3 col=mix(mix(vec3(.66,.76,.84),vec3(1.,.85,.63),g),vec3(.235,.46,.73),smoothstep(-.02,.62,h));
 vec2 q=d.xz/(max(h,.02)+.16)+vec2(.0032,.0014)*clock;
 float cloud=fbm(q*vec2(5.,8.)+vec2(.3*fbm(q*2.)));cloud+=.05*(noise(q*vec2(40.,90.))-.5);
 float k=smoothstep(.46,.72,cloud)*smoothstep(.015,.16,h);
 col=mix(col,mix(vec3(.80,.84,.90),vec3(1.,.95,.86),smoothstep(.5,.74,cloud)+.4*g),k*.86);
 col+=vec3(.30,.22,.10)*exp(-a*6.)+vec3(1.,.9,.68)*(1.-smoothstep(.03,.042,a));
 gl_FragColor=vec4(col,1.);
}`;
function $I(){let n=document.createElement("canvas");n.width=n.height=768;let e=n.getContext("2d"),t=pt(47285);function i(o,a,c,l,u){e.beginPath(),e.moveTo(o,a),e.quadraticCurveTo(o+c*.41,a+l*.235,o+c,a+l),e.lineWidth=u,e.strokeStyle="#564728",e.stroke()}function r(o,a,c,l,u){e.save(),e.translate(o,a),e.rotate(c),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(l*.43,l*.492,l,0),e.quadraticCurveTo(l*.49,-l*.44,0,0);let d=h=>"rgb("+[226*h,241*h,161*h].map(Math.round)+")";e.fillStyle=d(u),e.fill(),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(l*.46,l*.492,l,0),e.fillStyle=d(.69*u),e.fill(),e.restore()}for(let o=0;o<14;o++){let a=o*2.4,c=147+104*t(),l=382+k(a)*c,u=366+L(a)*c;i(372,462,l-372,u-462,5.7);for(let d=0;d<11;d++){let h=a+3.96*t()-1.98,p=61+31*t(),f=.17+.8*t(),I=380+(l-380)*f,m=462+(u-462)*f;i(I,m,p*k(h),p*L(h),2.77);for(let R=0;R<7;R++){let S=h+2.39*R,J=I+p*k(h)+34*k(S),A=m+p*L(h)+34*L(S);i(J-34*k(S),A-34*L(S),34*k(S),34*L(S),1.6);let $=(.48+.35*t())*(.922-.31*L(h))*(.72+.52*f);for(let P=0;P<9;P++){let T=S+2.39*P;r(J+8*k(T),A+8*L(T),T,13+t()*18,$*(.6+.68*t()))}}}}let s=new Li(n);return s.anisotropy=4,s}
function Tu(n,e,t){let i=new Xt(n,n,{depthTexture:new gi(n,n)});i.depthTexture.compareFunction=Ks,i.depthTexture.magFilter=i.depthTexture.minFilter=Dt;let r=new xn(-e,e,e,-e,.1,t);return{map:i,cam:r,vp:new ft,offset:t*.5}}
async function N0(n){let e=new qs,t=await Promise.all(ORDER.map(J=>TEXTURES[J]));for(let J of t)J.wrapS=J.wrapT=Rn,J.anisotropy=4;let i=new Uint8Array(256*256),r=pt(7385);for(let J=0;J<i.length;J++)i[J]=r()*256;let s=new rr(i,256,256,Ds);s.magFilter=s.minFilter=Dt,s.wrapS=s.wrapT=Rn,s.needsUpdate=!0;let o=Tu(4,37,122),a=Tu(768,3.7,19),c=Tu(4,73,231);c.cam.layers.set(2);a.cam.layers.set(3);let l=K(-.59,.683,-.85).normalize(),u=K(0,0,-1e4),d=K(-.80,.50,.34).normalize(),h={season:0,contact:0,bulbs:Array.from({length:6},()=>K()),grain:s,cliff:t[11],cliffN:t[12],moss:t[13],mossN:t[14],grass:t[15],grassN:t[16],gravel:t[17],gravelN:t[18],barkTex:t[0],woodTex:t[2],bumpTex:t[1],oakTex:t[3],oakN:t[4],linen:t[5],threadMap:Wh(),leather:t[6],reed:t[7],reedN:t[8],boards:t[9],boardsN:t[10],leaves:$I(),clock:0,wind:0,beatState:new It,sun:d,center:K(),staticDepth:o.map.depthTexture,passShade:0,heroDepth:a.map.depthTexture,staticVP:o.vp,heroVP:a.vp},p=Object.fromEntries(Object.entries(h).map(([J,A])=>[J,{value:A}])),f=J=>new Nt({uniforms:p,vertexColors:!0,side:Ft,vertexShader:JI,fragmentShader:UI,defines:Object.fromEntries(J.split(" ").map(A=>[A,1]))}),I={};for(let J of["plume","fur","actor","metal","eye","hair","cape","strand","wear"])I[J]=f("HERO "+J.toUpperCase());for(let J of["bark","wood","straw","leaf","plain","glow","flag","green"])I[J]=f(J.toUpperCase());I.leaf.alphaToCoverage=!0,I.contact=new Nt({transparent:!0,depthWrite:!1,side:Ft,vertexShader:"varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 U;void main(){gl_FragColor=vec4(.081,.03,.012,.61*(1.-smoothstep(.0,.51,length(U-.5))));}"}),I.touch=new Nt({uniforms:p,transparent:!0,side:Ft,depthWrite:!1,vertexColors:!0,vertexShader:"varying vec2 U;varying float opacity;void main(){U=uv;opacity=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float contact;varying vec2 U;varying float opacity;void main(){gl_FragColor=vec4(.049,.023,.019,contact*opacity*(1.-smoothstep(.02,.5,length(U-.5))));}"}),I.glint=I.glow;let m=new jt(new Es(600,32,18),new Nt({uniforms:p,side:kt,depthWrite:!1,vertexShader:"varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w;}",fragmentShader:AI}));m.layers.enable(1),m.frustumCulled=!1,m.renderOrder=999,n.add(m);let R=new Xr({side:Ft}),S=(J,A,$,P)=>{if(A.cam.position.copy(P).addScaledVector(A===c?l:d,A.offset),A.cam.lookAt(P),A.cam.updateMatrixWorld(),A===c){let U=(A.cam.right-A.cam.left)/A.map.width,b=A.cam.matrixWorldInverse.elements,g=A.cam.projectionMatrix.elements;for(let H of[12,13]){let y=b[H]/U;g[H]=(Math.round(y)-y)*2/A.map.width}A.cam.projectionMatrixInverse.copy(A.cam.projectionMatrix).invert()}A.vp.multiplyMatrices(A.cam.projectionMatrix,A.cam.matrixWorldInverse);let T=$.overrideMaterial;$.overrideMaterial=R,J.setRenderTarget(A.map),J.render($,A.cam),$.overrideMaterial=T};return{M:I,u:p,sun:d,bake(J,A,$){[[-9.88,-.585,-9.02],[-8.61,-.585,-8.15],[-6.22,-.58,-6.61],[-6.11,-.61,-8.08],[-14.56,.13,-5.74],[-10.096,-.43,-10.63]].forEach((T,U)=>p.bulbs.value[U].copy(K(...T)).applyAxisAngle(K(0,1,0),-.64).add(K(0,0,$.z-9))),u.set(0,0,-1e4),S(J,o,A,$)},terrain(J,A,$){$&&u.distanceToSquared(A)>324&&(u.copy(A),S(J,c,n,A));let P=$?c:o;p.passShade.value=+$,p.staticDepth.value=P.map.depthTexture,p.staticVP.value=P.vp},cast(J,A,$){p.center.value.copy($),I.strand.visible=!1,S(J,a,A,$),I.strand.visible=!0}}}
function HI(){let n=document.createElement("canvas"),e=512,t=n.getContext("2d");n.width=n.height=e,t.fillStyle="#49633c",t.fillRect(0,0,e,e);let i=pt(59383),r=[];for(let o=0;o<154;o++)r.push({x:i()*e,y:i()*e,size:24+34*i(),intensity:.59+.46*i()});for(let{x:o,y:a,size:c,intensity:l}of r)for(let u=0;u<152;u++){let d=i()*Ue,h=i()**.6,p=o+c*k(d)*h,f=a+c*L(d)*h,I=2+i()*7.6,m=d+.9*L(11*u),R=l*(.83+.36*i()-.27*h*L(d)-.16*h*k(d)-.28*h),S=[132*R,165*R,71*R].map(Math.round);for(let J of[-e,0,e])for(let A of[-e,0,e])p+J<-12||p+J>e+12||f+A<-12||f+A>e+12||(t.fillStyle="rgb("+S+")",t.beginPath(),t.ellipse(p+J,f+A,I,I*.52,m,0,Ue),t.fill(),t.fillStyle="rgba(235,236,146,.15)",t.beginPath(),t.ellipse(p+J,f+A-1,I*.94,I*.21,m,0,Ue),t.fill())}let s=new Li(n);return s.wrapS=s.wrapT=Rn,s.anisotropy=4,s}
function g0(n){let e=[],t=[],i=[],r=[],s=[],o=pt(9743);function a(h){return 1+.102*L(h.x*4.7+h.y*2.2)*k(h.z*5.2-h.y)+.073*L(7.1*h.y+h.x)*L(h.z*4.6+h.x)}function c(h,p,f,I,m){e.push(...h.toArray()),t.push(f,I),i.push(...p.toArray()),s.push(m)}let l=new xs(1,n?0:1),u=l.attributes.position;for(let h=0;h<u.count;h++){let p=K().fromBufferAttribute(u,h).normalize();c(p.clone().multiplyScalar(a(p)*(n?1:.905)),p,0,0,0),r.push(h)}if(l.dispose(),!n)for(let h=0;h<24;h++){let p=1-2*(h+.5)/24,f=Math.sqrt(1-p*p),I=h*2.39996,m=K(k(I)*f,p,L(I)*f),R=K(-L(I),0,k(I));R.applyAxisAngle(m,(o()-.5)*1.8);let S=K().crossVectors(m,R),J=m.clone().multiplyScalar(a(m)*(.823+.13*o())),A=.312+o()*.257,$=e.length/3;for(let[P,T]of[[0,0],[1,0],[1,1],[0,1]]){let U=J.clone().addScaledVector(R,(P-.5)*A*2.22).addScaledVector(S,(T-.5)*A*2);U.addScaledVector(m,(T-.5)*A*.483),c(U,m,P,T,1)}r.push($,$+1,$+2,$,$+2,$+3)}let d=new _t;d.setIndex(r);for(let[h,p,f]of[["position",e,3],["uv",t,2],["normal",i,3],["tip",s,1]])d.setAttribute(h,new Vt(p,f));return d}
function O0(n){let e=HI(),t=[g0(!1),g0(!0)],i=new Nt({side:Ft,alphaToCoverage:!0,uniforms:{...n.u,tile:{value:e}},vertexShader:`
   attribute vec4 anchor,tree;
   attribute float tip;
   uniform float clock;
   varying vec3 D,N,Q;
   varying vec4 hue;varying vec2 U;
   void main(){
     float a=tree.y,s=sin(a),c=cos(a);
     mat2 yaw=mat2(c,s,-s,c);
     vec3 p=position;
     p.xz=yaw*p.xz;
     vec3 n=normal;
     n.xz=yaw*n.xz;
     float pine=tree.z;
     float height=mix(tree.w,.616,pine);
     p.y*=height;
     p.xz*=1.-pine*(.57*p.y+.049);
     n.y+=pine*.49;
     n.y/=height;
     vec3 origin=(modelMatrix*vec4(anchor.xyz,1.)).xyz;
     float gust=sin(1.17*clock+dot(origin.xz,vec2(.334,.23)));
     float flutter=sin(clock*3.15+origin.y*.38+position.x*3.7+a);
     p.x+=(.012*gust+.009*flutter)*(.95+p.y);
     p.y+=.023*tip*uv.y*flutter;
     float relief=sin(5.1*p.x+3.71*p.z+a)*cos(6.71*p.z-1.86*p.y+a)*.105;
     p*=1.+relief;
     n.y+=relief;
     if(tip>.5)p*=1.-.129*smoothstep(150.,210.,distance(origin,cameraPosition));
     vec3 point=origin+p*anchor.w;
     Q=position*clamp(anchor.w*.32,.62,2.81)+a;
     D=point-cameraPosition;
     hue=vec4(tree.x,tip,pine,.91+.074*gust);
     N=n;U=uv;
     gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,fragmentShader:`
    uniform sampler2D tile,leaves;
    uniform vec3 sun;uniform float season;
    varying vec3 D,N,Q;varying vec4 hue;varying vec2 U;
    void main(){
      vec3 n=normalize(N);vec3 side=n*n;
      vec3 col;
      float cover=1.;
      #ifndef SOLID
      if(hue.y>.5){
        vec4 tuft=texture2D(leaves,U);
        cover=smoothstep(.15,.748,tuft.a)*(1.-smoothstep(150.,210.,length(D)));
        if(cover<.05)discard;
        col=tuft.rgb*vec3(.76,.88,.66)+vec3(.121,.143,.046);
        n=normalize(n+vec3(.46*(U.x-.5),.55*U.y,.044));
      }else
      #endif
      {
        col=texture2D(tile,Q.zy).rgb*side.x+texture2D(tile,Q.xz).rgb*side.y+texture2D(tile,Q.xy).rgb*side.z;
      }
      float d=length(D),g=pow(max(0.,dot(normalize(D),sun)),5.);
      float direct=max(dot(n,sun),0.);
      float rim=pow(1.-min(1.,abs(dot(n,normalize(D)))),2.);
      float orchard=.5+.5*cos(Q.x*.715+Q.z*.782);
      vec3 tint=mix(vec3(.74,.93,.79),vec3(.99,1.07,.76),orchard);
      tint=mix(tint,vec3(1.67,.792,.365),season*(.59+.31*orchard)*(1.-.86*hue.z));
      vec3 shaded=vec3(.384,.464,.51)+vec3(.262,.26,.22)*n.y;
      vec3 c=col*hue.x*tint*(shaded+direct*vec3(.96,.713,.351));
      c+=col*(rim*(.155+.85*g)+.041)*vec3(1.3,.97,.46)*hue.w;
      c+=vec3(.018,.029,.041);
      float fog=1.-exp(-d*(.00062+g*.00085));
      c=mix(c,mix(vec3(.60,.70,.80),vec3(1.,.83,.60),g),fog);
      gl_FragColor=vec4(c,cover);
    }`}),r=new Nt({uniforms:i.uniforms,vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,defines:{SOLID:1}});function s(o,a,c=!1){if(!a.length)return;let l=new yi().copy(t[+c]),u=new _i,d=K(),h=new Float32Array(a.length*4),p=new Float32Array(h.length);for(let m=0;m<a.length;m++){let[R,S,J,A,$,P=0]=a[m],T=A*.441,U=m*2.39996+R*.13+J*.035;h.set([R,S,J,T],m*4),p.set([$,U,P,.813+.153*k(m*58)],m*4);for(let b of[-1,1])u.expandByPoint(d.set(R,S,J).addScalar(T*1.79*b))}l.setAttribute("anchor",new Ni(h,4)),l.setAttribute("tree",new Ni(p,4)),l.instanceCount=a.length,l.boundingBox=u,l.boundingSphere=u.getBoundingSphere(new ji);let f=l.index.count,I=new jt(l,r);if(l.setDrawRange(0,c?f:240),!c){let m=new yi().copy(l);m.setDrawRange(240,f-240);let R=new jt(m,i);R.renderOrder=43,R.name="Leaf clusters",R.userData.foliage=!0,o.add(R)}I.name=c?"Distant woodland":"Foliage",I.layers.enable(1),I.renderOrder=42,o.add(I)}return s}
function F0(n,e,t){let i=new Xt(4,4,{samples:4,depthTexture:new gi(4,4,Vi)}),r=new Xt(4,4,{depthBuffer:!1}),s=new In,o=new xn(-1,1,1,-1,0,1),a={map:null},c=K(),l={plate:{value:a.map},grade:{value:new It},fade:{value:1},title:{value:0},img:{value:i.texture},dep:{value:i.depthTexture},glare:{value:r.texture},sunPos:{value:c},res:{value:new ct(1,1)},rush:{value:0},clock:e.u.clock,flash:{value:0}},u="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",d=`
 varying vec2 v;
 uniform vec3 sunPos;
 uniform vec2 res;
 uniform sampler2D dep,img,glare;
 uniform float clock,rush,flash,fade,title;
 uniform sampler2D plate;
 uniform vec4 grade;
 float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float depth(vec2 p){return .5001137/(1.0002273-texture2D(dep,p).x);}
 `,h=new Nt({uniforms:l,vertexShader:u,fragmentShader:d+`
 void main(){
   vec2 delta=(sunPos.xy-v)*.033;
   float jitter=rand(gl_FragCoord.xy);
   float glow=0.;vec2 p=v+delta*jitter;
   for(int i=0;i<26;++i) {
     float z=depth(p);
     glow+=smoothstep(1500.,2100.,z)*(.98-.026*float(i));
     p+=delta;
   }
   vec2 sz=vec2(4.)/res;
   vec3 bloom=vec3(0.);
   for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
      vec3 a=texture2D(img,v+vec2(float(i),float(j))*sz).rgb;
      bloom+=max(a-.71,vec3(0.))*.038;
   }
   gl_FragColor=vec4(bloom*2.32,glow*.059);
 }`}),p=new Nt({uniforms:l,vertexShader:u,fragmentShader:d+`
 void main(){
   vec2 delta=v-.5,aspect=vec2(res.x/res.y,1.);
   float l=length(delta),z=depth(v),ray=length((v-sunPos.xy)*aspect);
   vec2 size=1./res;
   float r=rand(gl_FragCoord.xy);
   float occ=0.;
   for(int i=0;i<8;i++){
     float a=(float(i)+r)*2.39996;
     float t=(float(i)+.9)/8.;
     float q=depth(v+vec2(sin(a),cos(a))*(.003+.015*t));
     float dz=(z-q)/z;
     occ+=smoothstep(.003,.02,dz)*(1.-smoothstep(.03,.29,dz));
   }
   vec3 col=texture2D(img,v).xyz;
   vec2 blur=delta*pow(l,2.)*(.004+.12*rush)*(1.-.69*smoothstep(.26,.49,1./z));
   for(int i=0;i<6;i++)col+=texture2D(img,v-blur*((float(i)+r)/6.-.24)).rgb;
   col*=.142857*(1.-occ*.036);
   if(grade.x>.1&&grade.z>0.){
     float coc=clamp(abs(grade.y/z-1.)*.84,0.,1.)*grade.z;
     vec3 gather=col;
     float weight=1.;
     for(int i=0;i<16;++i){
       float a=float(i)*2.39996+.43*r;
       vec2 tap=v+vec2(sin(a),cos(a))*(.0072*coc*sqrt((float(i)+.67)/16.))*vec2(1./aspect.x,1.);
       float w=.045+smoothstep(.0,.36,abs(grade.y/depth(tap)-1.));
       gather+=texture2D(img,tap).rgb*w;weight+=w;
     }
     col=mix(col,gather/weight,smoothstep(.015,.34,coc));
   }
   vec4 light=texture2D(glare,v);
   float vis=sunPos.z*(1.-smoothstep(.31,1.18,ray));
   float shaft=light.a*(.148+.28*exp(-ray*5.5));
   col+=vec3(1.,.62,.285)*vis*(shaft+.044*exp(-2.24*ray));
   col+=light.rgb*.292;
   col=mix(col,vec3(dot(col,vec3(.304,.565,.131))),.11);
   col=mix(col,col*col*(3.-2.*min(col,vec3(1.))),.224);
   col=col*vec3(.972,.962,.948)+vec3(.016,.011,.016);
   col*=1.-.17*smoothstep(.32,.80,l);
   col+=vec3(1.,.9,.7)*flash*.4;
   col+=.016*(rand(gl_FragCoord.xy+floor(clock*26.))-.5);
   if(grade.x>.1){
     float lum=dot(col,vec3(.22,.71,.07));
     vec3 tint=mix(vec3(.78,1.04,1.25),vec3(1.045,.965,.945),grade.w);
     col*=mix(tint,vec3(1.046,1.012,.984),smoothstep(.3,.96,lum)*.79);
     col+=vec3(-.022,.027,.066)*(1.-smoothstep(.12,.53,lum));
     col=mix(vec3(lum),col,1.09);
     col*=1.-.12*smoothstep(.26,.73,l);
     if(title>0.){vec4 ink=texture2D(plate,v);col=mix(col,ink.rgb,ink.a*title);}
     col*=fade;
   }
   gl_FragColor=vec4(col,1.);
 }`}),f=new jt(new Jn(2,2),p);return s.add(f),{resize(I,m){i.setSize(I,m),r.setSize(Math.ceil(I/3),Math.ceil(m/3)),l.res.value.set(I,m)},render(I,m,R,S=1,J=null){if(J){let A=[.46,.02,.42,.16,.74,.38,.92],$=J.chapter;l.grade.value.set(1,J.focus,J.dof,A[$]),l.fade.value=J.fade}else l.grade.value.set(0,0,0,0);I.updateMatrixWorld(),c.copy(I.position).addScaledVector(e.sun,100).project(I).multiplyScalar(.5).addScalar(.5),c.z=S*We(I.getWorldDirection(K()).dot(e.sun)*1.7),l.rush.value=m,l.flash.value=R,t.setRenderTarget(i),t.render(n,I),f.material=h,t.setRenderTarget(r),t.render(s,o),f.material=p,t.setRenderTarget(null),t.render(s,o)}}}
function x0(){let n=document.createElement("canvas");n.width=n.height=96;let e=n.getContext("2d"),t=e.createRadialGradient(48,48,0,48,48,48);for(let[i,r]of[[0,1],[.058,.91],[.109,.45],[.198,.21],[.406,.096],[.733,.028],[1,0]])t.addColorStop(i,"rgba(255,255,255,"+r+")");return e.fillStyle=t,e.fillRect(0,0,96,96),new Li(n)}
var Ui=0;
function K0(n){let e=[],t=()=>{},i=[],r=[];function s(u,d,h,p=1){let f=e[(i.length*7+3)%e.length],I=f.clone(!0),m=[];function R(J,A){J.isGroup&&m.push([J,A]),J.children.forEach(($,P)=>R($,A.children[P]))}R(f,I),I.position.set(...d),I.rotation.y=h,I.scale.multiplyScalar(p),u.add(I);let S=new Be;S.grid(1,1,(J,A)=>[K((J-.5)*.95,.022,(A-.5)*.71),16777215]),S.mesh(I,n.contact),i.push({person:I,links:m,yaw:h,scale:p})}function o(u,d,h,p){let f=Pt(u,d.x,Ui,d.z),I=new Be,m=new Be,R=new Be,S=new Be,J=[1276024,11814180,12415779,2710651][p%4],A=16234316,$=T=>1.42*(1-(T/4.2)**2)**.73;for(let T of[-1,1]){let U=function(b,g=0,H=1){let y=(b-.5)*8.4;return K(T*H*$(y),g+.75*(y/4.2)**4,y)};for(let b=0;b<7;b++)I.grid(24,2,(g,H)=>{let y=(b+H)/7;return[U(g,-.49+1.52*y,.22+.78*L(y*1.54)),Ke(b===5?J:9982512,.55+.42*y+.086*k(b*3)),g*2,y]},T>0);for(let b of[.28,.92,1.04]){let g=Array.from({length:17},(H,y)=>[...U(y/16,b,b<.3?.791:1).toArray(),b===1.04?.086:.036]);m.tube(g,b===1.04?4663323:A,6,26)}m.rod([0,7.2,0],[0,1.57,4.12*T],.019,3681054,5),m.rod([0,6.91,0],[T*1.38,1.08,0],.014,3745561,4),I.rod([0,1.29,4*T],[0,2.2,4.48*T],.133,6829080,7,.08),S.ball(0,2.21,4.48*T,.17,.24,.17,[1.6,.74,.22],8,6),m.rod([0,2.4,4.48*T],[0,2.56,4.48*T],.25,5779750,7,.034),I.rod([T*.73,1.37,1.32],[T*2.94,-.16,.47],.057,11168575,6),I.ball(T*2.84,-.09,.51,.144,.48,.119,8474665,7,6,[.29,0,T*.91])}for(let T=-11;T<=11;T++){let U=T*.31;I.box(0,.718,U,$(U)*1.93,.118,.301,Ke(13535569,.822+.155*k(T*3)))}I.rod([0,.7,0],[0,8.73,0],.129,7879965,9,.063);for(let T=0;T<6;T++)m.rod([0,1.02+T*.083,0],[0,1.09+T*.083,0],.146,15250529,8);function P(T,U){let b=(T-.52)*(2.28+2.16*U);return K(b+.33*(1-U),7.3-4.88*U+b*.18+.19*(1-L(Qe*T)),.91*L(Qe*T)*(.36+.64*L(Qe*U))-.24*b)}R.grid(16,24,(T,U)=>[P(T,U),ot(J,16505222,.18+.061*k(45*U)),T,U]);for(let T=0;T<=6;T++)m.tube(Array.from({length:6},(U,b)=>[...P(b/5,T/6).toArray(),T%6?.026:.069]),5254942,6,10);R.grid(9,5,(T,U)=>[K(1.86*T,8.5-U*(.88-.51*T)-.15*T,.22*L(5*T)),J,T,U]);for(let T=0;T<3;T++){let U=(T-1)*.68;I.rod([U,.766,-1.49],[U,1.39,-1.49],.32,10379580,9);for(let b of[.819,1.28])m.rod([U,b,-1.49],[U,b+.076,-1.49],.341,4403495,9)}for(let[T,U]of[[I,n.wood],[m,n.plain],[S,n.glow],[R,n.flag]]){let b=T.mesh(f,U);b.layers.enable(1),b.layers.enable(2)}r.push({p:f,i:p,yaw:h})}function a(u,d,h){let p=u("wood"),f=u("plain"),I=u("glow"),m=u("green"),R=(J,A,$)=>[d.x+h*A*L(J*Ue/28),d.y+$,d.z+h*A*k(J*Ue/28)],S=(J,A)=>R(J,1.408,A);for(let J=0;J<28;J++){let A=J*Ue/28,$=S(J,0);if(f.rod($,S(J,.946),J%2?.041:.076,5188121,5),p.rod(S(J,.9),S(J+1,.9),.069,11628088,6),f.rod(S(J,.425),S(J+1,.425),.031,11897692,5),J%2===0&&(f.rod($,R(J,.811,-1.95),.152,6828313,6),f.rod(S(J,.975),S(J,1.13),.1,13073964,6,.025)),J%4===1){I.rod(S(J,.964),S(J,1.31),.137,[1.9,.893,.208],6),f.rod(S(J,1.31),S(J,1.45),.21,4599850,6,.041),p.box(...R(J,1.461,.34),.761,.447,.35,9588784,[0,A,0]);for(let T=0;T<8;T++){let U=R(J+(T-4)*.093,1.463,.696+.128*L(T*5));m.ball(...U,.16,.18,.16,6985771,4,3),f.ball(U[0],U[1]+.14,U[2],.076,.09,.073,T%2?16482404:16763468,4,3)}}J%7===0&&(p.rod(R(J,1.192,0),R(J,1.192,.915*h),.103,5516568,7),f.rod(R(J,1.192,.722*h),R(J,1.32,.835*h),.087,11366468,6));let P=u("straw");for(let T=0;T<4;T++){let U=J+T*.25;P.rod(R(U,1.219,.9*h),R(U,1.331,.796*h-.124*L(U*21)),.125,11958835,4,.044)}}for(let J=0;J<9;J++){let A=J*Ue/9;for(let $ of[.351,.723])f.box(...R(J*28/9,1.019,$*h),.32*h,.131,.234,5318428,[0,A,0]);for(let $ of[-1,1])f.box(...R(J*28/9+$*.54,1.016,.54*h),.092,.41*h,.168,5516058,[0,A,0])}}let c=K();function l(u,d){t(u,.89);for(let{p:h,i:p,yaw:f}of r)h.position.y=Ui+.55+.115*L(u*1.46+p),h.rotation.set(.027*L(u*1.59+p),f+.067*k(u*.55+p),.052*k(u*1.4+p),"YXZ");for(let{person:h,links:p,yaw:f,scale:I}of i){let m=h.parent;if(!m.visible||!m.parent.visible)continue;h.getWorldPosition(c);let R=d.distanceTo(c);if(h.visible=R<65,!h.visible)continue;for(let J=1;J<p.length;J++)p[J][1].quaternion.copy(p[J][0].quaternion);h.rotation.z=p[0][0].rotation.z,h.scale.y=p[0][0].scale.y*I;let S=Math.atan2(d.x-c.x,d.z-c.z)-f-(m.rotation.y||0);h.rotation.y=f+.39*L(S),p[1][1].rotation.x-=Math.max(-.42,Math.min(.44,(d.y-c.y-1.44)/R))}}return{welcome:s,boat:o,balcony:a,animate:l}}
function Y0(n,e,t){let i=[];e.traverse(T=>{T.name==="tips"&&T.isBone&&i.push({bone:T,sign:Math.sign(T.position.x),trace:[]})});let r=5,s=38,o=i.length*r*s*2,a=new _t,c=new Ii(new Float32Array(o*3),3).setUsage(ur),l=new Ii(new Float32Array(o*3),3).setUsage(ur),u=[],d=[];for(let T=0;T<i.length*r;T++)for(let U=0;U<s;U++){let b=2*(T*s+U);for(let g of[-1,1])u.push(U/(s-1),g,T%r,T);U<s-1&&d.push(b,b+1,b+2,b+2,b+1,b+3)}a.setIndex(d),a.setAttribute("position",c),a.setAttribute("tangentAir",l),a.setAttribute("plume",new Vt(u,4));let h=new Nt({uniforms:{clock:t.u.clock,grain:t.u.grain,power:{value:0}},transparent:!0,depthWrite:!1,side:Ft,forceSinglePass:!0,vertexShader:`
      attribute vec3 tangentAir;
      attribute vec4 plume;
      uniform float power;
      varying vec4 U;
      varying float fade;
      void main(){
        vec4 p=viewMatrix*vec4(position,1.);
        vec3 axis=mat3(viewMatrix)*tangentAir;
        vec2 norm=vec2(-axis.y,axis.x);
        vec2 edge=norm*inversesqrt(max(.0000001,dot(norm,norm)));
        float s=plume.x;
        float width=(.028+.304*s+.31*s*s)*(.49+.51*power);
        if(plume.z<.5)width*=2.15;
        p.xy+=edge*plume.y*width;
        fade=smoothstep(1.38,3.65,-p.z);
        gl_Position=projectionMatrix*p;
        U=plume;
      }`,fragmentShader:`
      uniform sampler2D grain;
      uniform float power,clock;
      varying vec4 U;
      varying float fade;
      float turbulence(vec2 q){return texture2D(grain,(q+.5)/256.).r;}
      void main(){
        float s=U.x,band=U.z;
        float w=clock*3.6+U.w*8.68;
        float eddy=turbulence(vec2(11.*s-w,6.6*U.w+U.y*.8));
        float fine=turbulence(vec2(25.*s-w*2.41,U.y*4.+9.9*U.w));
        float streak=turbulence(vec2(4.*s-w*.71,5.*U.w+U.y*3.3));
        float r=U.y+(.26+.29*s)*(eddy-.51);
        float side=1.-smoothstep(.09,.996,abs(U.y));
        float density=exp(-5.4*r*r)*side;
        float flake=smoothstep(.231,.78,.61*eddy+.26*fine+.35*streak);
        float alpha=density*flake*smoothstep(.012,.087,s)*(1.-smoothstep(.11,.912,s));
        alpha*=band<.5?.218:.285;
        alpha*=power*fade*(.61+.59*streak);
        gl_FragColor=vec4(mix(vec3(.708,.827,.9),vec3(.982,.966,.864),.313+.38*fine),alpha);
      }`}),p=new jt(a,h);p.name="Wingtip vortices",p.frustumCulled=!1,p.renderOrder=9,n.add(p);let f=K(),I=K(),m=K(),R=K(),S=K(),J=K(),A=Array.from({length:s},()=>K()),$=-1;function P(T,U,b=0,g=0,H=0,y=!0){let v=b*Math.max(0,-k(g-.2)),M=y?We(.05+.81*U+.156*Math.abs(H)+v*.26):0;h.uniforms.power.value=M,p.visible=M>.056;let q=.49-.153*U;for(let Q=0;Q<i.length;Q++){let{bone:G,sign:V,trace:O}=i[Q],F=G.localToWorld(K(V*.353,-.191,.717));for((!y||T<$||T-$>.15||O[0]?.p.distanceToSquared(F)>25)&&(O.length=0),(T!==$||!O.length)&&O.unshift({p:F,t:T});O.length>2&&T-O[O.length-2].t>q;)O.pop();if(!p.visible)continue;let x=0;for(let _=0;_<s;_++){let z=T-_/(s-1)*q;for(;x<O.length-2&&O[x+1].t>z;)x++;let D=O[x],ie=O[x+1]||D,re=We((D.t-z)/Math.max(1e-6,D.t-ie.t));A[_].lerpVectors(D.p,ie.p,re)}for(let _=0;_<r;_++){let z=(Q*r+_)*s*2;for(let D=0;D<s;D++){let ie=D/(s-1),re=ie*q;m.copy(A[D]),S.subVectors(A[Math.min(D+1,s-1)],A[Math.max(0,D-1)]).normalize(),f.set(S.z,0,-S.x).normalize(),I.crossVectors(S,f).normalize();let me=_*2.39996+re*(24+7*U)+.69*L(T*5.8-ie*6+V),ue=_===0?0:(.018+.033*_+.94*ie)*(.28+.34*U+.12*k(_)),Ae=L(6.35*T+2.14*V-12.1*ie);m.addScaledVector(f,V*(ue*k(me)-.184*ie-.078*(_===4?1:0)+.152*ie*Ae)),m.addScaledVector(I,ue*L(me)-ie*(.13+.31*v)+.155*ie*L(4.8*T-ie*10.3)),m.y-=.346*ie*ie;let Ge=z+2*D;c.setXYZ(Ge,m.x,m.y,m.z),c.setXYZ(Ge+1,m.x,m.y,m.z)}for(let D=0;D<s;D++){let ie=z+D*2;J.fromBufferAttribute(c,Math.min(ie+2,z+2*s-2)),R.fromBufferAttribute(c,Math.max(ie-2,z)),S.subVectors(J,R).normalize(),l.setXYZ(ie,S.x,S.y,S.z),l.setXYZ(ie+1,S.x,S.y,S.z)}}}$=T,c.needsUpdate=l.needsUpdate=!0}return{move:P,material:h}}
var rn=(n,e,t,i)=>nt(n,e,1-Math.exp(-t*i));
function gI(n,e,t,i,r,s){n.cooldown-=e,n.pending=xt(0,n.pending-e),t.flap&&!n.held&&(n.pending=1.06),n.held=!!t.flap,!n.wing&&(n.pending>0||n.held||n.cooldown<=0||i>.24||r&&!n.fast)&&(n.manual=n.pending>0||n.held,n.pending=0,n.wing=1,n.stroke=0,n.frequency=(n.manual?1.42:1.08)+.28*r+.14*i,n.force=We(.76+.18*i+.16*r+.23*Number(n.manual),0,1.08));let o=0;if(n.wing){n.stroke=St(1,n.stroke+e*n.frequency);let c=n.stroke;n.phase=c*Ue,o=Math.max(0,-k(n.phase))**1.32*n.force,c>=1&&(n.wing=0,n.manual=!1,n.cooldown=r?.09:1.19+.61*L(n.time*1.43))}let a=We(-n.tilt)*.85;return n.amp=rn(n.amp||0,n.wing?n.force*(1-a*.8):0,16,e),n.sweep=rn(n.sweep,We(.68*n.rush+.48*a+.24*St(1,n.surge))*(1-.42*o)*(1-s),6,e),n.heave+=e*(o*1.93-.29*n.amp-n.bob*19-4.8*n.heave),n.bob+=e*n.heave,o}
function nf(){let n,e,t,i,r=!0,s=-1,o=-1,a=-1,c,l,u=!1,d=[293.66,369.99,440,554.37,587.33,739.99,880,1108.73,1174.66];function h(){if(n){n.state==="suspended"&&n.resume().catch(()=>{});return}if(!window.AudioContext)return;n=new AudioContext,e=n.createGain(),e.gain.value=r?.4:0,e.connect(n.destination);let m=n.createBuffer(2,n.sampleRate*4,n.sampleRate);for(let A=0;A<2;A++){let $=m.getChannelData(A),P=0;for(let T=0;T<$.length;T++)P=.979*P+.061*(Math.random()-.5),$[T]=P}let R=n.createBufferSource();R.buffer=m,R.loop=!0,t=n.createBiquadFilter(),t.type="lowpass",t.frequency.value=680,i=n.createGain(),i.gain.value=.18,R.connect(t),t.connect(i),i.connect(e),c=n.createGain(),c.gain.value=1e-4;let S=n.createBiquadFilter();S.type="bandpass",S.frequency.value=245,S.Q.value=.786,R.connect(S),S.connect(c),c.connect(e);let J=n.createBiquadFilter();J.type="bandpass",J.frequency.value=1640,J.Q.value=.479,l=n.createGain(),l.gain.value=1e-4,R.connect(J),J.connect(l),l.connect(e),R.start()}function p(m,R=.12,S=0,J=1.25,A="sine"){if(!n||!r)return;let $=n.currentTime+S,P=n.createGain(),T=n.createOscillator();T.type=A,T.frequency.value=m,P.gain.setValueAtTime(0,$),P.gain.linearRampToValueAtTime(R,$+Math.min(.13,J*.042)),P.gain.exponentialRampToValueAtTime(1e-5,$+J),T.connect(P),P.connect(e),T.start($),T.stop($+J+.016)}function f(m,R,S){let J=n.currentTime+R,A=n.createOscillator(),$=n.createGain();A.frequency.setValueAtTime(m,J),A.frequency.exponentialRampToValueAtTime(m*1.42,J+S*.41),A.frequency.exponentialRampToValueAtTime(m*.86,J+S),$.gain.setValueAtTime(0,J),$.gain.linearRampToValueAtTime(.031,J+S*.25),$.gain.exponentialRampToValueAtTime(1e-4,J+S),A.connect($),$.connect(e),A.start(J),A.stop(J+S+.02)}function I(m,R=.11){m.forEach((S,J)=>{p(d[S],.145,R*J,2.23),p(d[S]*2.002,.025,R*J,1.19)})}return{init:h,toggle(m=!1){return r=!r,m||(h(),n&&e.gain.setTargetAtTime(r?.4:0,n.currentTime,.027),r&&I([1,3])),r},pause(m,R=!1){u=!m,n&&e.gain.setTargetAtTime(r&&!R?m?.108:.4:0,n.currentTime,.15)},step({time:m,rush:R,phase:S,amp:J=1,zone:A=-1,stroke:$}){if(!n||!u)return;let P=n.currentTime;l.gain.setTargetAtTime((A===1?.539:A===3?.188:.002)*(.8+.225*Math.sin(2.7*m)),P,.63),i.gain.setTargetAtTime(.3+.18*J*(1+Math.sin(S-.7))+.68*R,P,.093),t.frequency.setTargetAtTime(671+220*Math.sin(S)+1450*R,P,.085);let T=$===void 0?Math.floor((S-2.6)/6.283185):+($>.289),U=$===void 0?T!==a:T===1&&a===0;a=T,U&&(c.gain.cancelScheduledValues(P),c.gain.setValueAtTime(.024,P),c.gain.linearRampToValueAtTime(.48*J+.17*R+.06,P+.11),c.gain.exponentialRampToValueAtTime(.001,P+.52));let b=Math.floor((m-1.37)/5.38);if(b>=0&&b!==o){o=b;let H=1256+323*Math.cos(b*2.5);f(H,0,.169),f(H*1.28,.16,.221),f(H*.92,.531,.132)}let g=Math.floor(m/2.28);if(s!==g){s=g;let H=[0,2,3,1,0,2,1,3][g%8];p(d[H]*.5,.049,0,5.127),p(d[H]*.75,.036,.21,5),p(d[(H+4)%8],.024,.626,3.6)}},event(m,R){m==="wind"&&I([1,3,4,6,8],.074),m==="perfect"&&I([1+(R.streak-1)%7,8],.057),m==="checkpoint"&&I([0,4,5,7],.15),m==="collect"&&I([1+(R.streak-1)%7]),m==="bridge"&&p(83,.44,0,.54,"triangle"),m==="finish"&&I(R.count>=R.goal?[0,2,4,6,8]:[3,1,0],.173),m==="start"&&(s=o=a=-1,u=!0,n&&e.gain.setTargetAtTime(r?.4:0,n.currentTime,.051),I([0,2,5]))}}}
export { Be as Builder, Ru as furTube, o0 as wings, N0 as materials, O0 as foliage, F0 as postProcess, x0 as haloTexture, j0 as airGLSL, K0 as boats, Y0 as wingAir, nf as windAudio, gI as flapStep, rn as damp, Pt as group, Ke as rgb, ot as mixRgb, Re as smooth };
