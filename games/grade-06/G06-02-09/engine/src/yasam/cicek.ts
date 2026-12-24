import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, ShaderMaterial, Vector2, Vector3, Vector4, type IUniform } from 'three'
import pour from '../glsl/pour.glsl?raw'
import vertexShader from './glsl/cicek.vert.glsl?raw'
import fragment from './glsl/cicek.frag.glsl?raw'

const {cos,max,min,PI,sin,sqrt}=Math
const TAU=2*PI
const smooth=(a: number,b: number,x: number)=>{ const t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t) }
const mix=(a: number,b: number,t: number)=>a+(b-a)*t

const hazir=(x: number)=>x>.93
export type Tur='mercan' | 'mavi' | 'sari'
export type Organ='bascik' | 'tepecik' | 'tac' | 'yumurtalik'
// Üç tür yalnız renkle değil, taç yaprak sayısı ve biçimiyle de ayrılır.
export const TURLER: Record<Tur,{boya: Vector4; polen: Vector3; yaprak: number; en: number; boy: number; sivri: number}>={
  mercan:{boya:new Vector4(.82,0,0,.18),polen:new Vector3(1.25,.55,.04),yaprak:5,en:1.06,boy:1.62,sivri:.3},
  mavi:{boya:new Vector4(0,.12,.8,0),polen:new Vector3(1.15,1.02,.22),yaprak:7,en:.66,boy:1.72,sivri:1},
  sari:{boya:new Vector4(.08,0,0,.84),polen:new Vector3(.95,.2,.12),yaprak:9,en:.5,boy:1.42,sivri:.55},
}
// Taç yaprağın u noktasındaki eğimi: tomurcukta dik, açıkken yatık.
const spread=(u: number,o: number,dish: number)=>mix((24+66*smooth(0,.4,u)+34*smooth(.42,1,u))*PI/180,(dish+26*smooth(.05,.5,u)-44*smooth(.6,1,u))*PI/180,o)
const STAMENS=6, STAMP=1.1, STYLE=1.42, OVULES=5

interface Sheet { first: number; rows: number; across: number; closed: boolean }

// Büyük, anatomisi okunur bir çiçek: çanak yaprak, taç yaprak, erkek organ (sapçık + başçık),
// dişi organ (tepecik, dişicik borusu, yumurtalık) ve yumurtalığın içindeki tohum taslakları.
export class Cicek {
  readonly root=new Group()
  readonly hal=new Vector3()          // uyanma, meyve, solma
  readonly vurgu=new Vector2(0,0)
  private readonly sheets: Sheet[]=[]
  private readonly g=new BufferGeometry()
  private readonly tupYol: BufferGeometry
  private readonly tup: Mesh
  private readonly isik={value:0}
  open=0; kesit=0; dokul=0
  hedef={uyan:0,open:.12,kesit:0,meyve:0,solma:0,dokul:0,tup:0}
  private tupBoy=0
  private pozlu=''
  readonly boy: number

  constructor(uniforms: Record<string,IUniform>,lighting: string,readonly tur: Tur,readonly at: Vector3,readonly yaw: number,boy=1.05) {
    this.boy=boy
    const t=TURLER[tur], coords: number[]=[], ink: number[]=[], organs: number[]=[], faces: number[]=[]
    const sheet=(rows: number,across: number,closed: boolean,organ: number,id=0)=>{
      const first=coords.length/2
      this.sheets.push({first,rows,across,closed})
      for (let i=0;i<=rows;i++) for (let j=0;j<=across;j++) {
        coords.push(i/rows,j/across); ink.push(2,id,1,0); organs.push(organ)
        if (!i || !j) continue
        const b=first+i*(across+1)+j, a=b-across-1
        faces.push(a-1,b-1,a,b-1,b,a)
      }
    }
    sheet(16,10,true,0)
    for (let k=0;k<5;k++) sheet(9,6,false,1,k*1.9)
    for (let k=0;k<5;k++) sheet(8,6,false,2,k*2.3)
    for (let k=0;k<t.yaprak;k++) sheet(16,12,false,3,k*2.4+.5)
    for (let k=0;k<STAMENS;k++) { sheet(10,6,true,4,k); sheet(9,12,true,5,k*1.7) }
    sheet(28,28,true,6)
    for (let k=0;k<3;k++) sheet(8,10,true,7,k)
    for (let k=0;k<OVULES;k++) sheet(7,9,true,8,k)
    const n=coords.length/2, g=this.g
    g.setAttribute('position',new BufferAttribute(new Float32Array(3*n),3))
    g.setAttribute('normal',new BufferAttribute(new Float32Array(3*n),3))
    g.setAttribute('uv',new BufferAttribute(Float32Array.from(coords),2))
    g.setAttribute('ink',new BufferAttribute(Float32Array.from(ink),4))
    g.setAttribute('organ',new BufferAttribute(Float32Array.from(organs),1))
    g.setIndex(faces)
    const material=new ShaderMaterial({side:DoubleSide,vertexShader,fragmentShader:lighting+pour+fragment,uniforms:{...uniforms,
      uSallan:{value:new Vector3(1,0,at.x*1.7)},uBoya:{value:t.boya},uHal:{value:this.hal},uVurgu:{value:this.vurgu},uPolen:{value:t.polen}}})
    const mesh=new Mesh(g,material)
    mesh.frustumCulled=false
    mesh.layers.enable(1)
    this.root.add(mesh)
    this.root.rotation.set(.3,yaw,0,'YXZ') // yüzünü oyuncuya hafifçe eğer: içi görünsün
    // Polen tüpü: tepecikten dişicik borusu boyunca yumurtalığa uzanan ışıklı ip.
    const rows=48, sides=8, tp=new Float32Array((rows+1)*(sides+1)*3), tu=new Float32Array((rows+1)*(sides+1)*2), ti: number[]=[]
    for (let i=0;i<=rows;i++) for (let j=0;j<=sides;j++) {
      const u=i/rows, k=i*(sides+1)+j, a=TAU*j/sides, r=.034+.016*sin(PI*u)
      const [x,y,z]=this.tupNoktasi(u)
      tp.set([x+r*cos(a),y,z+r*sin(a)],3*k); tu.set([u,j/sides],2*k)
      if (i && j) { const b=k, c=k-sides-1; ti.push(c-1,b-1,c,b-1,b,c) }
    }
    this.tupYol=new BufferGeometry()
    this.tupYol.setAttribute('position',new BufferAttribute(tp,3)); this.tupYol.setAttribute('uv',new BufferAttribute(tu,2)); this.tupYol.setIndex(ti)
    this.tup=new Mesh(this.tupYol,new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,
      uniforms:{uBoy:this.isik,uTime:uniforms.uTime,uPolen:{value:t.polen}},
      vertexShader:'varying vec2 v; void main() { v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:`varying vec2 v; uniform float uBoy,uTime; uniform vec3 uPolen;
        void main() { if (v.x>uBoy) discard; float bas=exp(-60.*(uBoy-v.x)); float dalga=.6+.4*sin(26.*v.x-5.*uTime);
          gl_FragColor=vec4((uPolen+.25)*(.75*dalga+2.*bas),.95); }`}))
    this.tup.frustumCulled=false
    this.tup.layers.set(2); this.tup.visible=false; this.tup.renderOrder=6
    this.root.add(this.tup)
    this.poz()
  }

  private tupNoktasi(u: number): [number,number,number] {
    const top=this.boy
    if (u<.72) { const s=u/.72; return [.018*sin(9*s),top+.1+mix(STYLE+.1,.56,s),.03+.03*sin(PI*s)] }
    const s=(u-.72)/.28; return [.12*sin(PI*.5*s),top+.1+mix(.56,.36,s),.03+.12*s]
  }

  // Hangi başçık ve hangi taç yaprak gösterilecek? Her çiçekte değişir: yer ezberlenmesin, biçim tanınsın.
  secim={bascik:5,tac:1.2}
  // Organın dünyadaki yeri: düğmelerin çizgisi tam buraya bağlanır, arı buraya konar.
  yer(organ: Organ,out=new Vector3()) {
    const top=this.boy
    if (organ==='tepecik') out.set(0,top+STYLE+.17,.1)
    else if (organ==='yumurtalik') out.set(0,top+.36,.3)
    else if (organ==='bascik') { const o=this.hedef.open, a=(this.secim.bascik+.5)*TAU/STAMENS+.12, r=.13+mix(.2,.86,o); out.set(r*sin(a),top+.15+.87*STAMP*(.5+.5*o),r*cos(a)) }
    else { // taç yaprağın ortası: istenen yöne en yakın yaprak
      const t=TURLER[this.tur], o=this.hedef.open, n=t.yaprak, q=Math.round(this.secim.tac*n/TAU-.5), b=(q+.5)*TAU/n; let r=.16, y=top+.02
      for (let i=1;i<=10;i++) { const e=spread((i-.5)/16,o,16); r+=cos(e)*t.boy/16; y+=sin(e)*t.boy/16 }
      out.set(r*sin(b),y+.04,r*cos(b)) }
    return out.applyEuler(this.root.rotation).add(this.at)
  }

  private poz() {
    const key=[this.open,this.kesit,this.hal.y,this.dokul].map(x=>x.toFixed(4)).join()
    if (key===this.pozlu) return
    this.pozlu=key
    const {g,sheets,open,kesit,dokul}=this, t=TURLER[this.tur], fruit=this.hal.y, top=this.boy
    const p=(g.getAttribute('position') as BufferAttribute).array
    const put=(k: number,x: number,y: number,z: number)=>{ p[3*k]=x; p[3*k+1]=y; p[3*k+2]=z }
    const each=(s: Sheet,f: (u: number,v: number,k: number)=>void)=>{
      for (let i=0;i<=s.rows;i++) for (let j=0;j<=s.across;j++) f(i/s.rows,j/s.across,s.first+i*(s.across+1)+j)
    }
    const solgun=min(1,1.7*dokul); let s=0 // önce solar, sonra dökülür
    each(sheets[s++],(u,v,k)=>{ // sap ve çiçek tablası
      const h=-.5+(top+.58)*u, flare=1-smooth(0,.8,h+.5), r=.115*(1-.2*u)+.2*flare*flare+.2*smooth(.86,1,u), a=v*TAU
      put(k,r*cos(a)*(1+.07*sin(4*a+5*u)),h,r*sin(a)*(1+.07*sin(4*a+5*u)))
    })
    for (let q=0;q<5;q++) { // yapraklar
      const a=q*2.4+.6, c=cos(a), d=sin(a), h=.1+.13*q, L=1.12-.09*q
      each(sheets[s++],(u,v,k)=>{ const x=2*v-1, out=.1+L*u, w=.27*max(.03,sin(PI*(.06+.92*u)))**.8
        put(k,c*out-d*w*x,h+.42*sin(u*2.4)-.2*u+.06*x*x,d*out+c*w*x) })
    }
    const blade=(a: number,L: number,W: number,o: number,sivri: number,sag: number,phase: number,lift: number,dus=0)=>{
      const sh=sheets[s++], rows=sh.rows; let rho=.16, y=top+.02+lift
      for (let i=0;i<=rows;i++) {
        const u=i/rows
        if (i) { const e=spread(u-.5/rows,o,16)-sag*1.7*u; rho=max(.05,rho+cos(e)*L/rows); y+=sin(e)*L/rows }
        const body=sin(PI*(.1+.86*u))**mix(.62,.95,sivri)*(1-.32*sivri*u), half=min(1.25,W*body/max(.2,rho))
        const curl=mix(.95*(1-o),0,o)*u*u
        for (let j=0;j<=sh.across;j++) { const x=2*j/sh.across-1, b=a+curl+x*half
          const ruffle=o*u*u*(.045*sin(8*x+phase)+.1*x*x)
          const R=rho+dus*(.5+.4*((phase*.618)%1)), z=R*cos(b)
          // Dökülen yaprak kökün çevresinde yere serilir (kök çiçek .3 radyan öne eğik).
          put(sh.first+i*(sh.across+1)+j,R*sin(b),mix(y+ruffle,.07+.06*sin(5*u+phase)+.31*z,dus),z) }
      }
    }
    for (let q=0;q<5;q++) blade(q*TAU/5+.63,.82,.23,min(1,open*1.1)*.9,.8,0,q,-.05)
    for (let q=0;q<t.yaprak;q++) blade((q+.5)*TAU/t.yaprak,t.boy*(1-.55*solgun),t.en*.62*(1-.45*solgun),open,t.sivri,solgun,q*2.4,(q&1)*.03,smooth(.5,1,dokul))
    for (let q=0;q<STAMENS;q++) { // erkek organ: sapçık ve iki loplu başçık
      const a=(q+.5)*TAU/STAMENS+.12, len=STAMP*(1-.5*dokul)*(.5+.5*open), reach=mix(.2,.86,open)
      const c=sin(a), d=cos(a), end=(u: number)=>[.13+reach*u*(.35+.65*u),top+.1+len*(u-.13*u*u)] as const
      each(sheets[s++],(u,v,k)=>{ const [r,h]=end(u), b=v*TAU, w=.028*(1-.3*u); put(k,r*c+w*cos(b),h,r*d+w*sin(b)) })
      const [r,h]=end(1)
      each(sheets[s++],(u,v,k)=>{ const e=(u-.5)*PI, b=v*TAU, lobe=1-.36*cos(b)**8, w=.125*cos(e)*lobe
        // Başçık yatık durur: uzun ekseni çiçeğin çevresine teğettir.
        const along=.21*sin(e), x=w*sin(b), z=w*cos(b)
        put(k,(r+x*.9)*c+along*d,h+.05+z,(r+x*.9)*d-along*c) })
    }
    each(sheets[s++],(u,v,k)=>{ // yumurtalık + dişicik borusu; önden pencere açılır
      const h=(STYLE+.06)*u, belly=.29*(1+.95*fruit), b=smooth(0,.05,u)*(1-smooth(.2,.46,u))
      const r=(.055+.03*smooth(.9,1,u))*(1-.75*fruit*smooth(.42,.6,u))+(belly-.05)*b**.72
      const gap=kesit*mix(.95,.7,u), a=gap+v*(TAU-2*gap)
      const shrink=1-.45*fruit*smooth(.42,1,u)
      put(k,r*sin(a),top+.06+h*shrink+(b>0 ? .32*fruit*b*u : 0),r*cos(a))
    })
    for (let q=0;q<3;q++) { // tepecik: üç yapışkan lop
      const a=q*TAU/3, x0=.1*sin(a), z0=.1*cos(a), y0=top+(STYLE+.13)*(1-.45*fruit), size=.13*(1-.6*fruit)
      each(sheets[s++],(u,v,k)=>{ const e=(u-.5)*PI, b=v*TAU, w=size*cos(e); put(k,x0+w*cos(b),y0+.8*size*sin(e),z0+w*sin(b)) })
    }
    for (let q=0;q<OVULES;q++) { // tohum taslakları, döllenince tohum
      const a=(q-2)*.78, r=.13*(1+.7*fruit), size=.062*(1+.75*fruit), x0=r*sin(a), z0=r*cos(a)*.7, y0=top+.3+.09*(q&1)+.12*fruit
      each(sheets[s++],(u,v,k)=>{ const e=(u-.5)*PI, b=v*TAU, w=size*cos(e)*(1-.2*sin(e)); put(k,x0+w*cos(b),y0+1.35*size*sin(e),z0+w*sin(b)) })
    }
    this.shade()
    g.getAttribute('position').needsUpdate=true
  }

  private shade() {
    const normal=this.g.getAttribute('normal') as BufferAttribute, p=this.g.getAttribute('position').array, n=normal.array
    for (const {first,rows,across,closed} of this.sheets) {
      const w=across+1
      for (let i=0;i<=rows;i++) for (let j=0;j<=across;j++) {
        const k=first+i*w+j, a=3*(i ? k-w : k), b=3*(i<rows ? k+w : k)
        const c=3*(j ? k-1 : closed ? k+across-1 : k), d=3*(j<across ? k+1 : closed ? k-across+1 : k)
        const ux=p[b]-p[a], uy=p[b+1]-p[a+1], uz=p[b+2]-p[a+2], vx=p[d]-p[c], vy=p[d+1]-p[c+1], vz=p[d+2]-p[c+2]
        const x=vy*uz-vz*uy, y=vz*ux-vx*uz, z=vx*uy-vy*ux, l=sqrt(x*x+y*y+z*z)
        if (l>1e-9) { n[3*k]=x/l; n[3*k+1]=y/l; n[3*k+2]=z/l } else { n[3*k]=0; n[3*k+1]=1; n[3*k+2]=0 }
      }
    }
    normal.needsUpdate=true
  }

  update(dt: number,origin: Vector3,instant=false) {
    const {hedef,hal}=this, ease=(from: number,to: number,rate: number)=>instant ? to : Math.abs(to-from)<.002 ? to : from+max(-rate*dt,min(rate*dt,(to-from)*(1-Math.exp(-3.4*dt))*1.7))
    hal.x=ease(hal.x,hedef.uyan,.55); hal.y=ease(hal.y,hedef.meyve,.5); hal.z=ease(hal.z,hedef.solma,.6)
    this.open=ease(this.open,hedef.open,.6); this.kesit=ease(this.kesit,hedef.kesit,.9); this.dokul=ease(this.dokul,hedef.dokul,.5)
    this.tupBoy=ease(this.tupBoy,hedef.tup,.42); this.isik.value=this.tupBoy; this.tup.visible=this.tupBoy>.005 && hal.y<.3
    this.root.position.subVectors(this.at,origin)
    this.poz()
  }
  get meyveTamam() { return hazir(this.hal.y) && hazir(this.dokul) }
  get tupTamam() { return this.tupBoy>.98 }
}
