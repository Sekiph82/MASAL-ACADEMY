import { BoxGeometry, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, SphereGeometry, Vector3, type IUniform } from 'three'
import { Atolye, Yapi, type Esya } from './kit'
import { zerre } from './zerre'

const {PI,max,min,sin,cos}=Math
const smooth=(a: number,b: number,x: number)=>{ const t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t) }
export interface Kosul { su: boolean; isi: boolean; isik: boolean; hava: boolean }
const R=1.32, H=1.12

// Önü kesik toprak yatağı: tohumun toprağın içinde ne yaptığı dışarıdan görülür.
export class Yatak {
  readonly root=new Group()
  readonly kosul: Kosul={su:true,isi:true,isik:true,hava:true}
  buyume=0
  hedef=0
  private readonly toprak: Esya; private readonly kok: Esya; private readonly sap: Esya; private readonly yaprak: Esya; private readonly tohum: Esya
  private readonly bulut: Esya; private readonly buz: Esya; private readonly gunes: Esya; private readonly kubbe: Esya; private readonly gol: Esya
  private readonly yagmur; private readonly kar; private readonly hava; private readonly isin
  private readonly tepe=new Group()
  private readonly w={su:1,isi:1,isik:1,hava:1}
  private zaman=0

  constructor(uniforms: Record<string,IUniform>,lighting: string,kenar='#2fae9c') {
    const kit=new Atolye(uniforms,lighting)
    const yarim=new CylinderGeometry(R,R*.86,H,40,1,false,-PI/2,PI) // düz yüzü +z tarafında kesilecek
    yarim.rotateY(PI)
    const y=new Yapi().ekle(yarim,'#6b3f22',.12,[0,H/2,0])
    const yuz=new BoxGeometry(2*R,H,.05,20,10,1); { const p=yuz.getAttribute('position'); for (let i=0;i<p.count;i++) p.setX(i,p.getX(i)*(1-.3*max(0,.5-p.getY(i)/H)**2.2)) }
    y.ekle(yuz,(_x,yy)=>new Color('#7a4a28').lerp(new Color('#3f2417'),.5-yy/H),.12,[0,H/2,.02])
    for (let i=0;i<26;i++) { const a=(i*.618)%1, b=(i*.755)%1; y.top(.03+.035*((i*.37)%1),i%3 ? '#a98463' : '#cbb8a0',[(a-.5)*2.35,.12+b*.85,.045],[1,.8,.5],.4,7) }
    for (let i=0;i<34;i++) { const a=PI*((i*.618)%1), r=R*Math.sqrt((i*.755)%1)*.94; y.top(.05+.05*((i*.41)%1),'#5d3820',[r*cos(a),H,-r*sin(a)],[1,.55,1],.1,7) }
    this.toprak=kit.esya(y,{puruz:.55})
    // Yatağın kabuğu: kaynak dünyanın cilalı yapraklarıyla aynı aileden, dalgalı kenarlı bir kâse.
    const k=new Yapi(), kase=new CylinderGeometry(R+.13,R*.9,H+.1,56,6,true,PI/2,PI)
    { const p=kase.getAttribute('position'); for (let i=0;i<p.count;i++) { const yy=p.getY(i)/(H+.1)+.5, a=Math.atan2(p.getZ(i),p.getX(i)), f=1+.07*yy*sin(9*a)+.05*yy*yy; p.setXYZ(i,p.getX(i)*f,p.getY(i)+.07*yy*cos(9*a),p.getZ(i)*f) } kase.computeVertexNormals() }
    const dip=new Color(kenar).multiplyScalar(.35), uc=new Color(kenar).lerp(new Color('#eafff2'),.35)
    k.ekle(kase,(_x,yy)=>dip.clone().lerp(uc,max(0,min(1,yy/H+.5))**1.6),1.15,[0,H/2-.02,0])
    k.boru([[-R-.1,H+.02,.03],[-R-.12,.3,.05],[-R*.6,-.05,.07],[0,-.09,.09],[R*.6,-.05,.07],[R+.12,.3,.05],[R+.1,H+.02,.03]],.062,kenar,1.2,60,10)
    this.root.add(kit.esya(k).mesh,this.toprak.mesh)

    this.tohum=kit.esya(new Yapi().ekle(new CapsuleGeometry(.12,.15,8,16),'#c98a4b',.9,[0,.62,.1],[0,0,1.15],[1,1,.8]).top(.03,'#5a2d16',[.02,.7,.18],[1.4,.7,.6],.6,8))
    this.kok=kit.esya(new Yapi().boru([[0,0,0],[.05,-.14,.02],[-.03,-.3,.02],[.03,-.5,.01]],.035,'#f6e9cd',.5,16,8,.7).boru([[.04,-.12,.01],[.2,-.2,.02],[.3,-.32,.01]],.018,'#f6e9cd',.5,8,6,.6).boru([[-.02,-.26,.01],[-.18,-.33,.02],[-.27,-.45,.01]],.018,'#f6e9cd',.5,8,6,.6))
    this.sap=kit.esya(new Yapi().boru([[0,0,0],[-.05,.2,0],[.03,.45,-.02],[0,.7,-.03],[.02,1,0]],.045,'#8fd357',.7,22,9,.35))
    const leaf=new SphereGeometry(1,18,10); { const p=leaf.getAttribute('position'); for (let i=0;i<p.count;i++) { const u=p.getX(i)*.5+.5; p.setXYZ(i,u*.5,p.getY(i)*.035+.12*sin(u*2.6),p.getZ(i)*.2*sin(PI*min(1,.12+u*.86))) } leaf.computeVertexNormals() }
    const l=new Yapi(); for (const [a,s,e] of [[.35,1,.2],[PI-.35,1,.2],[1.7,.62,.75],[-1.4,.62,.75]] as const) l.ekle(leaf,(x,_y,z)=>new Color('#2f9d3c').lerp(new Color('#a5ea62'),x*.9+Math.abs(z)*.8),.9,[0,0,0],[0,a,e],s)
    this.yaprak=kit.esya(l)
    this.kok.mesh.position.set(.02,.58,.1); this.sap.mesh.position.set(0,.66,.1)
    this.root.add(this.tohum.mesh,this.kok.mesh,this.sap.mesh,this.yaprak.mesh)

    const c=new Yapi(); for (const [x,yy,z,r] of [[0,0,0,.36],[.36,-.05,.03,.27],[-.38,-.06,0,.29],[.13,.2,-.05,.26],[-.17,.17,.05,.25],[.62,-.12,0,.16],[-.64,-.12,0,.17]] as const) c.top(r,'#cfe9ff',[x,yy,z],[1,.86,.9],.5,18)
    this.bulut=kit.esya(c,{parla:.12,golge:false}); this.bulut.mesh.position.set(-.78,2.75,-.25)
    const b=new Yapi(); for (let i=0;i<15;i++) { const a=PI*(i+.5)/15, h=.24+.3*((i*.618)%1), r=R*(.62+.5*((i*.37)%1)); b.ekle(new ConeGeometry(.085+.05*((i*.7)%1),h,5),'#aee6ff',1.5,[r*cos(a),H+h*.35,-r*sin(a)*.8+.05],[.3*cos(3*i),0,.35*cos(a)]) }
    b.ekle(new IcosahedronGeometry(.27,0),'#8fd8ff',1.6,[0,1.62,0],[.3,.4,0]).ekle(new IcosahedronGeometry(.17,0),'#d5f4ff',1.6,[.25,1.45,.05]).ekle(new IcosahedronGeometry(.15,0),'#bdeaff',1.6,[-.24,1.47,.03])
    this.buz=kit.esya(b,{parla:.25,golge:false}); this.buz.mesh.position.set(0,0,-.05)
    const g=new Yapi().top(.25,'#ffb23a',[0,0,0],1,1,20); for (let i=0;i<10;i++) { const a=2*PI*i/10; g.ekle(new ConeGeometry(.06,.2,6),'#ff8a2b',1,[.4*cos(a),.4*sin(a),0],[0,0,a-PI/2]) }
    this.gunes=kit.esya(g,{parla:1.1,golge:false}); this.gunes.mesh.position.set(0,2.95,-.35)
    const d=new SphereGeometry(1.75,40,22,0,2*PI,0,PI*.62); this.kubbe=kit.esya(new Yapi().ekle(d,'#1c1236',.9,[0,.55,-.1]),{ort:.42}); this.kubbe.mesh.renderOrder=11
    const s=new CylinderGeometry(R*.99,R*.88,H+.12,40,1,false,-PI/2,PI); s.rotateY(PI); this.gol=kit.esya(new Yapi().ekle(new BoxGeometry(2*R,H+.16,.03),'#2f8fe0',1.5,[0,H/2+.08,.27]).ekle(s,'#3f9ff0',1.5,[0,H/2+.1,.2]),{ort:.5}); this.gol.mesh.renderOrder=12
    this.tepe.add(this.bulut.mesh,this.gunes.mesh)
    this.root.add(this.tepe,this.buz.mesh,this.kubbe.mesh,this.gol.mesh)
    const box=(m: {mesh: {position: Vector3}},x: number,yy: number,z: number)=>m.mesh.position.set(x,yy,z)
    this.yagmur=zerre(uniforms,{n:70,kutu:[1.35,1.5,.8],hiz:[0,-2.3,0],renk:[.45,.8,1.25],boy:.075,uzun:1,savrul:0}); box(this.yagmur,-.7,H,-.3)
    this.kar=zerre(uniforms,{n:60,kutu:[2.7,1.9,1.5],hiz:[.12,-.34,0],renk:[.9,1.05,1.3],boy:.085}); box(this.kar,0,H,-.4)
    this.hava=zerre(uniforms,{n:26,kutu:[2.1,.95,.02],hiz:[0,.14,0],renk:[.85,1,1.1],boy:.045,savrul:.015}); box(this.hava,0,.08,.12)
    this.isin=zerre(uniforms,{n:44,kutu:[1.6,1.7,1.1],hiz:[0,-.25,0],renk:[1.3,.95,.4],boy:.06}); box(this.isin,0,H,-.4)
    for (const x of [this.yagmur,this.kar,this.hava,this.isin]) this.root.add(x.mesh)
    this.update(0,true)
  }

  // Koşul düğmelerinin asılı durduğu yerler (yatağın kendi uzayında).
  static readonly ASKI={su:new Vector3(-.95,3.5,0),isi:new Vector3(0,1.75,.2),isik:new Vector3(.95,3.5,0)} as const

  update(dt: number,instant=false) {
    this.zaman+=dt
    const {w,kosul}=this, k=instant ? 1 : 1-Math.exp(-4*dt)
    for (const n of ['su','isi','isik','hava'] as const) w[n]+=(Number(kosul[n])-w[n])*k
    const batik=1-w.hava
    this.toprak.u.uTon.value.setRGB(2.7-1.97*w.su,2.5-1.86*w.su,2.2-1.6*w.su).multiplyScalar(.45+.55*w.isik)
    this.bulut.mesh.scale.setScalar(max(.001,w.su)); this.yagmur.guc.value=w.su; this.yagmur.mesh.visible=w.su>.03
    this.buz.mesh.scale.setScalar(max(.001,1-w.isi)); this.kar.guc.value=1-w.isi; this.kar.mesh.visible=w.isi<.97
    this.gunes.mesh.scale.setScalar(max(.001,w.isik)); this.gunes.mesh.rotation.z=.25*this.zaman; this.isin.guc.value=w.isik; this.isin.mesh.visible=w.isik>.03
    this.kubbe.mesh.visible=w.isik<.97; this.kubbe.u.uOrt.value=.4*(1-w.isik); this.kubbe.mesh.scale.setScalar(.6+.4*(1-w.isik))
    this.gol.mesh.visible=batik>.03; this.gol.u.uOrt.value=.34*batik; this.hava.guc.value=w.hava; this.hava.mesh.visible=w.hava>.03
    const gap=this.hedef-this.buyume
    this.buyume=instant ? this.hedef : Math.abs(gap)<.002 ? this.hedef : this.buyume+Math.sign(gap)*min(Math.abs(gap),dt*(gap>0 ? .36 : 1.4))
    const g=this.buyume, soluk=1-w.isik, up=smooth(.3,.85,g), kok=smooth(.04,.5,g), yap=smooth(.62,1,g)
    this.kok.mesh.scale.set(max(.001,.6+.5*kok),max(.001,kok),1); this.kok.mesh.visible=kok>.01
    // Karanlıkta filiz uzar, incelir, solar; yaprakları küçük kalır.
    const boy=(1.15+.45*soluk)*up
    this.sap.mesh.scale.set(1-.35*soluk,max(.001,boy),1-.35*soluk); this.sap.mesh.visible=up>.01
    this.sap.u.uTon.value.setRGB(1+.8*soluk,1+.14*soluk,1+.8*soluk); this.sap.u.uParla.value=.35*soluk; this.yaprak.u.uParla.value=.3*soluk
    this.yaprak.mesh.position.set(.02*boy,.66+boy-.02,.1); this.yaprak.mesh.scale.setScalar(max(.001,(1.25-.75*soluk)*yap)); this.yaprak.mesh.visible=yap>.01
    this.yaprak.mesh.rotation.set(0,.1*sin(this.zaman),.04*sin(1.3*this.zaman)); this.yaprak.u.uTon.value.setRGB(1+2.6*soluk,1+.15*soluk,1+.6*soluk)
    const sis=kosul.hava ? 1 : .72, solgun=!kosul.su ? .82 : 1; this.tohum.u.uTon.value.setRGB(sis*solgun,sis*solgun,sis)
  }
}
