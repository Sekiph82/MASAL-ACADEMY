import { BufferAttribute, CylinderGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial,
  SphereGeometry, TorusGeometry, Vector2, Vector3, Vector4, type IUniform } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Atolye, Yapi } from './kit'
import vertexShader from './glsl/ari.vert.glsl?raw'
import fragment from './glsl/ari.frag.glsl?raw'

const {sin,cos,PI,min,max,exp,hypot,atan2}=Math
const KAT=13

// Mırıl: tüylü bir yaban arısı. Kaynak oyunun kahramanı Marbler'ın yerini alır ve aynı çağrı yüzeyini taşır.
export class Ari {
  readonly root=new Group()
  private readonly govde=new Group()
  private readonly kanat: Mesh[]=[]
  readonly polen={renk:{value:new Vector3(1,.6,.1)},miktar:{value:0}}
  polenHedef=0
  readonly yer=new Vector3(-64,4,8)      // dünya konumu
  private readonly eski=new Vector3()
  private yol?: {from: Vector3; mid: Vector3; to: Vector3; t: number; sure: number; bitti?: ()=>void}
  bekle?: Vector3                        // sahnede beklediği yer; yoksa yürüyüşü izler
  bak?: Vector3
  private yon=0
  private egim=0
  private neseli=10
  private readonly ruzgar={value:0}
  readonly tasi=new Group()              // taşınan tohum buraya asılır

  constructor(uniforms: Record<string,IUniform>,lighting: string) {
    const parts=[[new SphereGeometry(1,30,22),0,[0,-.03,-.5],[.35,.33,.47]],[new SphereGeometry(1,28,20),1,[0,0,0],[.33,.31,.34]],[new SphereGeometry(1,26,18),2,[0,.08,.42],[.3,.28,.25]]] as const
    const base=mergeGeometries(parts.map(([g,id,at,s])=>{ g.scale(s[0],s[1],s[2]); g.computeVertexNormals(); g.translate(at[0],at[1],at[2])
      g.setAttribute('bolum',new BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(id),1)); return g }))
    const fur=new InstancedBufferGeometry()
    fur.setIndex(base.index); for (const [k,a] of Object.entries(base.attributes)) fur.setAttribute(k,a)
    fur.setAttribute('kat',new InstancedBufferAttribute(Float32Array.from({length:KAT},(_,i)=>i/(KAT-1)),1)); fur.instanceCount=KAT
    const tuy=new Mesh(fur,new ShaderMaterial({uniforms:{...uniforms,uRuzgar:this.ruzgar,uPolenRenk:this.polen.renk,uPolenVar:this.polen.miktar},vertexShader,fragmentShader:lighting+fragment}))
    tuy.frustumCulled=false
    const kit=new Atolye(uniforms,lighting), y=new Yapi()
    for (const s of [-1,1]) {
      y.top(.098,'#150a18',[s*.165,.13,.6],[.8,1.18,.7],1.5,20).top(.03,'#ffffff',[s*.15,.185,.668],1,.2,10).top(.014,'#ffffff',[s*.185,.1,.668],1,.2,8)
      y.top(.052,'#ff7a86',[s*.235,.005,.575],[1,.6,.6],.3,12)
      y.boru([[s*.08,.3,.5],[s*.13,.47,.6],[s*.2,.55,.74]],.016,'#2a1226',.6,14,7).top(.036,'#ffb52e',[s*.2,.555,.745],1,.6,10)
      for (let k=0;k<3;k++) y.boru([[s*.17,-.2,.12-.2*k],[s*.32,-.3,.13-.24*k],[s*.27,-.47,.1-.26*k]],.026,'#24101f',.7,10,7,.35)
    }
    y.ekle(new TorusGeometry(.052,.011,8,18,PI),'#3a1420',.6,[0,.028,.672],[.1,0,PI])
    const yuz=kit.esya(y).mesh
    const sepet=kit.esya(new Yapi().top(.075,'#ffffff',[-.29,-.43,-.36],[.8,1,.9],.3,12).top(.075,'#ffffff',[.29,-.43,-.36],[.8,1,.9],.3,12))
    this.sepet=sepet
    const zar=new ShaderMaterial({uniforms:{uTime:uniforms.uTime},transparent:true,depthWrite:false,side:DoubleSide,
      vertexShader:'varying vec2 v; varying vec3 q; void main() { v=uv; vec3 p=position; p.z+=.05*sin(3.1*uv.x); vec4 w=modelViewMatrix*vec4(p,1.); q=w.xyz; gl_Position=projectionMatrix*w; }',
      fragmentShader:`varying vec2 v; varying vec3 q; uniform float uTime;
        void main() { vec2 p=vec2(v.x,2.*v.y-1.); float w=pow(max(0.,sin(3.1416*pow(p.x,.72))),.62)*(.62+.38*p.x); float d=abs(p.y)-w; if (d>0.) discard;
          float aa=fwidth(p.y)*1.5; float kenar=smoothstep(-.1-aa,-.03,d); float damar=0.;
          for (int i=0;i<4;i++) { float f=(float(i)-1.5)*.48*p.x; damar=max(damar,1.-smoothstep(.0,.03+aa,abs(p.y-f*(1.-.25*p.x)))); }
          damar=max(damar,(1.-smoothstep(0.,.025,abs(fract(p.x*3.+.3*p.y)-.5)))*.6);
          vec3 zar=.6+.4*cos(vec3(0.,2.1,4.2)+5.*p.x+3.*p.y+.7*uTime);
          vec3 c=mix(vec3(.75,.92,1.)*.7+.35*zar,vec3(1.,.8,.45),.75*max(kenar,damar)); gl_FragColor=vec4(c,.2+.6*max(kenar,.7*damar)); }`})
    for (const s of [-1,1]) for (const back of [0,1]) {
      const g=new PlaneGeometry(back ? .62 : .92,back ? .4 : .54,14,4); g.translate(back ? .31 : .46,0,0)
      if (s<0) g.scale(-1,1,1)
      const m=new Mesh(g,zar); m.position.set(s*.13,.25,.02-.2*back); m.renderOrder=8; m.layers.set(2); m.frustumCulled=false
      m.userData={s,back}; this.kanat.push(m); this.govde.add(m)
    }
    this.govde.add(tuy,yuz,sepet.mesh); this.tasi.position.set(0,-.72,.08); this.govde.add(this.tasi)
    this.root.add(this.govde)
  }
  private readonly sepet

  // Arı yere basmaz; boya yalnız kanat rüzgârıyla kıpırdar.
  sole(_side: number,out: Vector3) { return out.set(this.root.position.x,this.root.position.y+3,this.root.position.z) }

  uc(to: Vector3,sure=1.1,bitti?: ()=>void) {
    const from=this.yer.clone(), d=from.distanceTo(to), mid=from.clone().lerp(to,.5); mid.y+=.35+.16*d
    this.yol?.bitti?.()
    this.yol={from,mid,to:to.clone(),t:0,sure,bitti}; this.bekle=to.clone()
  }
  // Parmağı izler: süren uçuş hemen sonuçlanır.
  izle(p: Vector3) { const f=this.yol?.bitti; this.yol=undefined; f?.(); this.bekle=p }
  // Yeni sahne: uzun uçuş beklenmez, arı hedefinin yanında belirir.
  yaklas(to: Vector3) { this.yol=undefined; this.yer.set(to.x+.5,to.y+.45,to.z-.3); this.eski.copy(this.yer) }
  sevin() { this.neseli=0 }
  get ucuyor() { return !!this.yol }

  poleniYukle(renk: Vector3 | null) { if (renk) { this.polen.renk.value.copy(renk); this.sepet.u.uTon.value.setRGB(renk.x,renk.y,renk.z) } this.polenHedef=renk ? 1 : 0 }

  update(dt: number,time: number,feet: Vector3,yaw: number,_pace: number,_stride: number,_reach: Vector4,run: number,_slide: number,_slope: Vector2,origin?: Vector3) {
    if (!origin) return
    const {yer,eski,yol}=this
    eski.copy(yer)
    if (yol) {
      yol.t=min(1,yol.t+dt/yol.sure); const s=yol.t*yol.t*(3-2*yol.t), a=(1-s)*(1-s), b=2*s*(1-s), c=s*s
      yer.set(a*yol.from.x+b*yol.mid.x+c*yol.to.x,a*yol.from.y+b*yol.mid.y+c*yol.to.y,a*yol.from.z+b*yol.mid.z+c*yol.to.z)
      if (yol.t>=1) { this.yol=undefined; yol.bitti?.() }
    } else {
      const goal=this.bekle ?? new Vector3(feet.x+origin.x,feet.y+1.05,feet.z+origin.z)
      yer.lerp(goal,1-exp(-(this.bekle ? 5 : 16)*dt))
    }
    const vx=(yer.x-eski.x)/max(dt,1e-3), vz=(yer.z-eski.z)/max(dt,1e-3), speed=hypot(vx,vz)
    let aim=this.yon
    if (!this.bekle && !yol) aim=PI-yaw
    else if (speed>.5) aim=atan2(vx,vz)
    else if (this.bak) aim=atan2(this.bak.x-yer.x,this.bak.z-yer.z)
    this.yon+=atan2(sin(aim-this.yon),cos(aim-this.yon))*(1-exp(-6*dt))
    this.egim+=(min(.45,.07*speed+.2*run)-this.egim)*(1-exp(-6*dt))
    this.neseli+=dt
    const j=this.neseli<1.3 ? this.neseli/1.3 : 0
    this.root.position.set(yer.x-origin.x,yer.y+.05*sin(2.3*time)+.35*sin(PI*j),yer.z-origin.z)
    this.root.rotation.set(0,this.yon+2*PI*j*j*(3-2*j),0)
    this.govde.rotation.set(this.egim,0,.05*sin(1.7*time))
    this.ruzgar.value+=(min(1,speed*.12)-this.ruzgar.value)*(1-exp(-5*dt))
    for (const m of this.kanat) { const {s,back}=m.userData, beat=sin(time*46+back*.7); m.rotation.set(-1.25+.12*back,s*(.35+.25*back),s*(.55+.62*beat),'ZYX') }
    this.polen.miktar.value+=(this.polenHedef-this.polen.miktar.value)*(1-exp(-4*dt))
    this.sepet.mesh.scale.setScalar(max(.001,this.polen.miktar.value)); this.sepet.mesh.position.set(0,0,0)
  }
}
void CylinderGeometry; void cos
