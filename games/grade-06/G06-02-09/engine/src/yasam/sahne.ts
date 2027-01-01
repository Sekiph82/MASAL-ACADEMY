import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, SphereGeometry, Vector3, type IUniform, type Mesh, type PerspectiveCamera, type Scene } from 'three'
import { Critters } from '../critter'
import { Flora } from '../flora'
import { Meadow } from '../meadow'
import type { Walk } from '../walk'
import { Animal } from '../wildlife'
import type { Ari } from './ari'
import { Cicek, TURLER, type Organ, type Tur } from './cicek'
import { Atolye, Yapi, type Esya } from './kit'
import { Yatak, type Kosul } from './yatak'
import { Patlama, zerre } from './zerre'

const {sin,cos,PI,max,min,exp,hypot,atan2}=Math
const YER={ruzgar:-4.5,hayvan:1.75,kurk:4.6}, ANA={x:-2.15,z:-.9}, ELDE=[-.15,2.2,2.55] as const // yayılma sahnesindeki yerler
type Gorev={ key: string; kind: 'cicek' | 'yay' | 'deney' | 'gosteri' | 'onar'; flowers?: Tur[]; seed?: 'tuylu' | 'etli' | 'cengelli'; v?: 'su' | 'isi' | 'isik'; place?: string }
// Kural durumunun görünüme yeten kesiti (rules.js yazar, burası yalnız okur).
export interface Durum { li: number; ti: number; step: string; pollen: number | null; set: Record<string,boolean> | null; run: { a: boolean; b: boolean; set: Record<string,boolean> } | null
  fb: Record<string,unknown> | null; tasks: Gorev[][]; visits: Record<string,number>; first: Record<string,unknown> }

const TUR_NO: Record<Tur,number>={mercan:0,mavi:1,sari:2}
export const MERKEZ={x:-64,z:-183.2}
export const sezon=()=>({uPlot:{value:{x:0,y:0,z:0,w:0}}})

// Springs'in yerini tutar: bu oyunda su kanalı yok, küçük kır çiçekleri olduğu gibi yaşar.
export const kaynak={places:new Map(),seedlings:[],banks:[],latentMaterials:[],growth:()=>1,reset() {},update() {},surfaceAt:()=>undefined,freeze:()=>()=>0}

function tohum(kit: Atolye,kind: string): Esya {
  const y=new Yapi()
  if (kind==='tuylu') {
    y.boru([[0,-.34,0],[.01,-.2,0],[0,.02,0]],.02,'#d9c59a',.4,12,7).top(.052,'#7b5230',[0,-.4,0],[.8,1.7,.8],.6,12)
    for (let i=0;i<34;i++) { const a=i*2.4, e=.25+.62*((i*.618)%1), c=cos(a)*cos(e), s=sin(a)*cos(e), h=sin(e); y.boru([[0,.02,0],[.17*c,.02+.17*h,.17*s],[.36*c,.02+.34*h,.36*s]],.0085,'#fff6df',.5,5,4).top(.024,'#fffaf0',[.36*c,.02+.34*h,.36*s],1,.5,6) }
  } else if (kind==='etli') {
    const kiraz=(x: number,z: number)=>{ y.top(.19,'#e8192f',[x,-.12,z],[1,.94,1],1.5,24).boru([[x,.04,z],[x*.7,.22,z],[0,.42,0]],.014,'#5f8f36',.5,10,6) }
    kiraz(-.16,0); kiraz(.18,.04)
    y.ekle(new SphereGeometry(1,16,8),'#3fae49',.9,[.15,.43,0],[0,0,-.35],[.19,.022,.09])
  } else {
    y.top(.17,'#8d6a2e',[0,-.1,0],[1,1.12,1],.5,20)
    for (let i=0;i<64;i++) { const h=1-2*(i+.5)/64, r=Math.sqrt(1-h*h), a=2.4*i, c=r*cos(a), s=r*sin(a)
      y.boru([[.15*c,-.1+.17*h,.15*s],[.25*c,-.1+.28*h,.25*s],[.275*c,-.1+.305*h+.035,.275*s],[.25*c,-.1+.29*h+.055,.25*s]],.011,'#c9a452',.6,7,5,.6) }
  }
  return kit.esya(y)
}

// Oyunun sahnesi: kurallar ne diyorsa dünyada onu gösterir. Karar vermez, puan vermez.
export class Bahce {
  readonly wildlife={clearCoats() {}}
  readonly portrait={active:false}
  readonly browsing=false
  private readonly field=new Meadow(kaynak as never)
  private readonly flora: Flora
  private readonly critters: Critters
  private readonly kit: Atolye
  private readonly patlama: Patlama[]
  private readonly grup=new Group()
  private cicekler: Cicek[]=[]
  private yataklar: Yatak[]=[]
  private hayvan: {a: Animal; hiz: number; hedef?: Vector3}[]=[]
  private tohum?: Esya
  private ucanTohum?: {m: Mesh; from: Vector3; to: Vector3; t: number; sure: number; yay: number; bitti?: ()=>void; tak?: Animal}
  private ekler: {mesh: Mesh | Group; guncelle?: (dt: number)=>void}[]=[]
  private anahtar=''
  private zemin=0
  private isler: {t: number; f: ()=>void}[]=[]
  readonly isaret=new Map<string,Vector3>()
  readonly yan=new Map<string,[number,number]>()
  private onceki?: Vector3
  readonly kam={hedef:new Vector3(),yon:0,egim:.2,uzak:9}
  private readonly simdi={hedef:new Vector3(),yon:0,egim:.2,uzak:9,hazir:false}
  serbest=false
  private serbestlik=0
  ari!: Ari

  constructor(private readonly scene: Scene,private readonly uniforms: Record<string,IUniform>,private readonly lighting: string,private readonly walk: Walk) {
    this.flora=new Flora(scene,uniforms,lighting)
    this.critters=new Critters(scene,uniforms,lighting)
    this.kit=new Atolye(uniforms,lighting)
    this.patlama=[0,1,2].map(()=>new Patlama(uniforms))
    scene.add(this.grup,...this.patlama.map(p=>p.mesh))
    walk.world.fixtures.push({x:MERKEZ.x,z:MERKEZ.z,r:7.4})
  }

  // Yayılma sahnesinin iki hayvanı: açılışta, programları derlenmeden önce kurulur.
  *hayvanlariKur() { for (const kind of [11,6]) { this.critters.coat(kind); yield } }

  advance(dt: number) {
    for (const i of this.isler.slice()) if ((i.t-=dt)<=0) { this.isler.splice(this.isler.indexOf(i),1); i.f() }
  }
  reset() { this.field.reset(); this.flora.reset() }
  private sonra(t: number,f: ()=>void) { this.isler.push({t:this.walk.reduced ? t*.4 : t,f}) }
  private y(x: number,z: number) { return this.walk.world.afloat(x,z) }
  // Sahne eksenleri: yon=0 iken kamera +z'den bakar.
  private nokta(sag: number,ileri: number,yuk=0) {
    const {yon}=this.kam, x=MERKEZ.x+sag*cos(yon)+ileri*sin(yon), z=MERKEZ.z-sag*sin(yon)+ileri*cos(yon)
    return new Vector3(x,this.zemin+yuk,z)
  }
  // Kesit sahnesinde arı çiçeğin yanında durur, içini kapatmaz.
  private yanda() { const {hedef,yon}=this.kam; this.ari.bak=this.nokta(-1,12); return new Vector3(hedef.x+2.05*cos(yon),hedef.y+.95,hedef.z-2.05*sin(yon)) }
  // Parmaktaki nokta, sahnenin ön düzlemine düşürülür; arı onun biraz üstünde uçar ki taşıdığı şey parmakta kalsın.
  parmak(camera: PerspectiveCamera,nx: number,ny: number,yuk: number) {
    const o=this.walk.world.origin, yon=camera.getWorldDirection(new Vector3()), isin=new Vector3(nx,ny,.5).unproject(camera).sub(camera.position).normalize()
    const t=this.nokta(0,1.7,1.6).sub(o).sub(camera.position).dot(yon)/isin.dot(yon)
    this.onceki??=this.ari.bekle?.clone(); this.ari.izle(isin.multiplyScalar(t).add(camera.position).add(o).add(new Vector3(0,yuk,0)))
  }
  birak() { if (this.onceki) { this.ari.uc(this.onceki,.8); this.onceki=undefined } }
  get tohumYerde() { return !!this.tohum && this.tohum.mesh.parent!==this.ari.tasi }
  get meyveTamam() { return !this.cicekler[0] || this.cicekler[0].meyveTamam }
  private koy(m: Mesh | Group,p: Vector3,guncelle?: (dt: number)=>void) {
    m.userData.dunya=p; this.grup.add(m); this.ekler.push({mesh:m,guncelle}); return m
  }
  private parilti(p: Vector3,renk: [number,number,number],gen=1) { const f=this.patlama.shift()!; this.patlama.push(f); f.at(p,renk,gen) }

  private kur(S: Durum,t: Gorev) {
    for (const m of [...this.grup.children]) { this.grup.remove(m); m.traverse(o=>{ const g=(o as Mesh).geometry; if (g) { g.dispose(); (o as Mesh<never,never>).material && ((o as unknown as {material: {dispose(): void}}).material.dispose()) } }) }
    this.cicekler=[]; this.yataklar=[]; this.hayvan=[]; this.ekler=[]; this.isler=[]; this.isaret.clear(); this.yan.clear(); this.onceki=undefined; this.ari.tasi.clear(); this.tohum=undefined; this.ucanTohum=undefined
    this.ari.poleniYukle(null)
    const {kam}=this, n=S.li*4+S.ti
    // Her iş dünyanın başka bir yönüne bakar: aynı açıklık, başka manzara.
    kam.yon=[0,.3,-.25,.15,-.12][n%5]
    this.zemin=this.y(MERKEZ.x,MERKEZ.z)
    if (t.kind==='cicek') this.cicekKur(t.flowers!,n+Object.values(S.visits).reduce((a,b)=>a+b,0))
    if (t.kind==='yay') this.yayKur(t.seed!)
    if (t.kind==='deney' || t.kind==='gosteri') this.deneyKur(t.kind==='gosteri')
    if (t.kind==='onar') this.yerKur(t.place!)
  }

  private cicekKur(turler: Tur[],tohum: number) {
    const n=turler.length, gap=n>3 ? 3.55 : 3.9, slots=[...Array(n).keys()].map(i=>(i-(n-1)/2)*gap), mid=n===2 ? 1 : 1
    const order=[slots[mid],...slots.filter((_,i)=>i!==mid)]
    turler.forEach((tur,i)=>{
      const side=order[i], ileri=.022*side*side+(i ? -.35 : .35), p=this.nokta(side,ileri), c=new Cicek(this.uniforms,this.lighting,tur,p,this.kam.yon-.09*side,i ? 1+.12*(i%2) : 1.05)
      c.hedef.open=i ? .92 : .9; c.hedef.uyan=i ? 1 : 0
      c.update(0,this.walk.world.origin,true); this.grup.add(c.root); this.cicekler.push(c)
      const h=(tohum*7+i*5+turler.length*3+TUR_NO[tur])*2654435761>>>5, sag=h&1 ? 1 : -1, arka=!!(h&2) // aynı görevde aynı, görevler arasında değişen seçim
      c.secim={bascik:sag>0 ? arka ? 1 : 0 : arka ? 4 : 5,tac:-sag*(h&4 ? 1.25 : .85)}
      const kac: Record<string,[number,number]>={bascik:[sag*.8,-.8],tepecik:[-sag*.55,-1],tac:[-sag*1.1,.55],yumurtalik:[sag*1.15,.95]}
      for (const o of ['bascik','tepecik','tac'] as Organ[]) { const k=i ? `al-${i}-${o}` : `kon-${o}`; this.isaret.set(k,c.yer(o)); this.yan.set(k,kac[o]) }
      if (!i) { this.isaret.set('tup-uc',c.yer('tepecik')); for (const o of ['yumurtalik','bascik','tac']) this.yan.set(`tup-${o}`,o==='bascik' ? [sag*1.1,-.7] : kac[o])
        for (const o of ['yumurtalik','bascik','tac'] as Organ[]) this.isaret.set(`tup-${o}`,c.yer(o)); this.isaret.set('ac',c.yer('yumurtalik')) }
    })
  }

  private yayKur(seed: string) {
    const {uniforms}=this
    // Ana bitki kendi boşluğunda durur: tohumun ondan uzaklaşması gerektiği görülür.
    const ana=new Cicek(uniforms,this.lighting,'mavi',this.nokta(ANA.x,ANA.z),this.kam.yon,1.05); ana.hedef={uyan:1,open:.95,kesit:0,meyve:.9,solma:1,dokul:1,tup:0}; ana.update(0,this.walk.world.origin,true); this.grup.add(ana.root); this.cicekler.push(ana)
    const ruz=this.nokta(YER.ruzgar,-.7,1.7)
    for (const [b,h] of [[.2,-1.1],[.34,-.8]] as const) { const w=zerre(uniforms,{n:70,kutu:[5.2,1.9,1.4],hiz:[1.9+b,.1,0],renk:[.75,1,1.05],boy:b*.5,uzun:-1,savrul:.16}); w.mesh.rotation.y=this.kam.yon; this.koy(w.mesh as unknown as Mesh,ruz.clone().add(new Vector3(0,h,0))) }
    this.ruzgarlar()
    const cap=this.hayvanKoy(11,this.nokta(YER.hayvan,.35),1.45,-.12), kuzu=this.hayvanKoy(6,this.nokta(YER.kurk,.1),1.62,-.35)
    void cap; void kuzu
    for (const k of ['ruzgar','hayvan','kurk'] as const) { this.isaret.set(`yay-${k}`,this.nokta(YER[k],.9,-.25)); this.isaret.set(`hedef-yay-${k}`,this.nokta(YER[k],.4,1.45)) }
    this.tohum=tohum(this.kit,seed); this.tohum.mesh.scale.setScalar(1.45); this.tohum.mesh.position.y=-.2; this.ari.tasi.add(this.tohum.mesh)
  }
  // Rüzgârın yeri yalnız noktalardan değil, kıvrılan ince yapraklardan da okunur.
  private ruzgarlar() {
    const c=this.nokta(YER.ruzgar,-.7,1.6), {yon}=this.kam
    for (let i=0;i<9;i++) {
      const e=this.kit.esya(new Yapi().ekle(new SphereGeometry(1,10,6),i%2 ? '#8fe3c4' : '#ffc27a',.9,[0,0,0],[0,0,0],[.15,.014,.07]),{parla:.25,golge:false}), f=i/9
      this.koy(e.mesh,c.clone(),()=>{ const t=(f+.16*this.walk.time)%1, s=(t-.5)*4.6, h=.75*sin(7*t+i*1.7); const p=e.mesh.userData.dunya as Vector3
        p.set(c.x+s*cos(yon),c.y+h,c.z-s*sin(yon)); e.mesh.rotation.set(5*t+i,3*t,8*t); e.mesh.scale.setScalar(max(.01,sin(PI*t))) })
    }
  }
  private hayvanKoy(kind: number,p: Vector3,size: number,donus: number) {
    const a=new Animal(`masal-${kind}`,kind,kind*77+5,0,p.x,p.z,this.kam.yon+donus) as Animal & {size: number}
    ;(a as {size: number}).size=size; a.y=a.bed=this.y(p.x,p.z); a.ready=true; a.soak.slot=0; a.interest=.6
    this.hayvan.push({a,hiz:0}); return a
  }

  private deneyKur(gosteri: boolean) {
    [-1.95,1.95].forEach((x,i)=>{
      const b=new Yatak(this.uniforms,this.lighting,i ? '#e8697c' : '#2fae9c'); b.root.rotation.y=this.kam.yon-.12*x*.5; this.koy(b.root,this.nokta(x,0,.12)); this.yataklar.push(b)
      if (gosteri) { b.kosul.hava=!i; b.update(0,true) }
      if (i) for (const k of ['su','isi','isik'] as const) for (const a of ['kur','sor']) this.isaret.set(`${a}-${k}`,this.nokta(x+Yatak.ASKI[k].x*1.25,.3,Yatak.ASKI[k].y+.1))
    })
    this.isaret.set('kapak',this.nokta(1.95,.3,1.6)); this.isaret.set('yatak-0',this.nokta(-1.95,.6,-.12)); this.isaret.set('yatak-1',this.nokta(1.95,.6,-.12))
  }

  private yerKur(yer: string) {
    this.isaret.set('onar-hedef',this.nokta(0,.3,yer==='sera' ? 1.9 : 1.1))
    if (yer==='sera') {
      const c=new Cicek(this.uniforms,this.lighting,'mercan',this.nokta(0,0),this.kam.yon,1); c.hedef.uyan=1; c.hedef.open=.92; c.update(0,this.walk.world.origin,true); this.grup.add(c.root); this.cicekler.push(c)
      const y=new Yapi(); for (let i=0;i<8;i++) { const a=PI*2*i/8+PI/8; y.boru([[2.45*cos(a),-.1,2.45*sin(a)],[2.45*cos(a),2.1,2.45*sin(a)],[1.6*cos(a),3.7,1.6*sin(a)],[0,4.35,0]],.045,'#fff1d6',1,20,8) }
      for (const [h,r] of [[.05,2.45],[2.1,2.45],[3.42,1.86]] as const) { const pts: [number,number,number][]=[]; for (let i=0;i<=24;i++) pts.push([r*cos(2*PI*i/24),h,r*sin(2*PI*i/24)]); y.boru(pts,.035,'#fff1d6',1,60,7) }
      y.top(.13,'#ffb347',[0,4.45,0],1,1.2)
      const cam=new Yapi().ekle(new CylinderGeometry(2.42,2.42,2.1,8,1,true,PI/8),'#c9f3ff',1.6,[0,1.05,0]).ekle(new ConeGeometry(2.42,2.3,8,1,true,PI/8),'#c9f3ff',1.6,[0,3.2,0])
      const g=new Group(); g.add(this.kit.esya(y).mesh,this.kit.esya(cam,{ort:.1}).mesh); g.rotation.y=this.kam.yon; this.koy(g,this.nokta(0,0,0))
      return
    }
    const kosul: Record<string,Partial<Kosul>>={buz:{isi:false},batak:{hava:false},magara:{isik:false},col:{su:false}}
    const b=new Yatak(this.uniforms,this.lighting,{buz:'#6fb7e8',batak:'#5d9a55',magara:'#8a63c9',col:'#e0a050'}[yer]); Object.assign(b.kosul,kosul[yer]); b.root.rotation.y=this.kam.yon; b.root.scale.setScalar(1.2)
    b.hedef=yer==='magara' ? 1 : 0; b.update(0,true); this.koy(b.root,this.nokta(0,0,.14)); this.yataklar.push(b)
    // Yerin kendisi de eksikliği anlatır: buz sarkıtları, kamışlar, kaya kemeri, kum tepeleri.
    const y=new Yapi()
    for (let i=0;i<26;i++) {
      const a=PI*(.02+.96*((i*.618)%1)), r=2.5+1.9*((i*.755)%1), x=r*cos(a), z=-.55*r*sin(a), k=(i*.37)%1
      if (yer==='buz') y.ekle(new ConeGeometry(.16+.2*k,.7+1.7*k,6),i%2 ? '#a7e2ff' : '#e6fbff',1.5,[x,.3+.7*k,z],[.25*sin(i),i,.25*cos(i)])
      if (yer==='batak') { y.boru([[x,-.1,z],[x+.05,.9+k,z],[x+.22*sin(i),1.6+1.2*k,z]],.03,'#6f9a3c',.6,10,6,.5); if (i%2) y.ekle(new CylinderGeometry(.075,.075,.42,10),'#6b3d1d',.4,[x+.2*sin(i),1.65+1.15*k,z]) }
      if (yer==='col') y.top(.5+.6*k,i%2 ? '#e8b05c' : '#f3cb84',[x*1.15,-.18,z*1.2],[1.5,.42,1],.25,16)
      if (yer==='magara') { const b=PI*(i+.5)/26; y.top(.5+.28*k,i%2 ? '#4b3a78' : '#33265a',[2.75*cos(b),2.9*sin(b),-.75-.4*k],[1,1.1,1],.9,12) }
    }
    const e=this.kit.esya(y,{puruz:yer==='col' ? .15 : 0}).mesh; e.rotation.y=this.kam.yon; this.koy(e,this.nokta(0,0,0))
    void Color; void BoxGeometry
  }

  // Kural durumunu dünyaya uygular. Aynı durum yeniden verilirse yalnız hedefler tazelenir.
  goster(S: Durum) {
    this.onceki=undefined
    const t=S.tasks[S.li][S.ti], key=`${S.li}|${Object.values(S.visits).join()}|${S.ti}|${t.key}`, yeni=key!==this.anahtar, fb=S.fb as {k?: string; err?: string; part?: string; flower?: number; carrier?: string; tool?: string} | null
    if (yeni) { this.anahtar=key; this.kur(S,t); this.ari.yaklas(this.nokta(0,.2,2.6)) }
    const {ari,kam,cicekler,yataklar}=this, sound=this.walk.sound
    this.serbest=false
    if (t.kind==='cicek') {
      const c=cicekler[0], kon=['tup','meyve','bitti','end'].includes(S.step), don=['meyve','bitti','end'].includes(S.step), mey=['bitti','end'].includes(S.step)
      c.hedef.uyan=kon ? 1 : 0; c.hedef.kesit=kon ? 1 : 0; c.hedef.tup=don ? 1 : 0; c.hedef.solma=don ? 1 : 0; c.hedef.dokul=don ? 1 : 0; c.hedef.meyve=don ? 1 : 0
      if (don && fb?.k==='tup') { // önce tüp iner, sonra döllenme, en son meyve
        c.hedef.solma=c.hedef.dokul=c.hedef.meyve=0
        this.sonra(2.7,()=>{ this.parilti(c.yer('yumurtalik'),[1.6,1.1,.4],1.2); sound.cue('pearl',.9); ari.sevin() })
        this.sonra(3.1,()=>{ c.hedef.solma=c.hedef.dokul=c.hedef.meyve=1; sound.cue('bloom',.9) })
      }
      const n=cicekler.length
      if (kon) { kam.hedef.copy(c.yer('yumurtalik')).add(new Vector3(0,.42,0)); kam.uzak=mey ? 5.6 : 4.9; kam.egim=.2 }
      else { kam.hedef.copy(this.nokta(0,0,1.45)); kam.uzak=n>3 ? 11.2 : n>2 ? 9.9 : 7.7; kam.egim=.3 }
      const bak=(o: Organ,i: number)=>{ const p=cicekler[i].yer(o), to=kam.yon; return p.add(new Vector3(.32*cos(to)+.5*sin(to),o==='tac' ? .5 : .42,-.32*sin(to)+.5*cos(to))) }
      if (yeni) { ari.uc(this.nokta(n>2 ? 1.95 : 0,-.5,2.9),1.6); ari.bak=this.nokta(1.2,12) }
      if (fb?.k==='al') {
        const i=fb.flower!, o=(fb.part ?? 'bascik') as Organ; ari.uc(bak(o,i),1,()=>{
          if (fb.err) { sound.cue('release',.6); return }
          ari.poleniYukle(TURLER[cicekler[i].tur].polen); this.parilti(cicekler[i].yer('bascik'),TURLER[cicekler[i].tur].polen.toArray() as [number,number,number],.7); sound.cue('petal' as never,.7); sound.chime(2,.6,0) })
      } else if (S.pollen!==null && S.step==='kondur') ari.poleniYukle(TURLER[cicekler[S.pollen].tur].polen)
      if (fb?.k==='kon') ari.uc(bak((fb.part ?? 'tepecik') as Organ,0),1.05,()=>{
        const renk=TURLER[cicekler[fb.flower!].tur].polen.toArray() as [number,number,number]
        this.parilti(c.yer(fb.part as Organ),renk,fb.err ? .45 : 1)
        if (fb.err==='E_SPECIES') { ari.poleniYukle(null); sound.cue('release',.7) } else if (fb.err) sound.cue('release',.6)
        else { ari.poleniYukle(null); sound.cue('gate',.9); sound.chime(4,.8,0); this.sonra(.9,()=>{ if (S.step==='tup') ari.uc(this.yanda(),1.2) }) } })
      if (fb?.k==='tup' && fb.err) { c.hedef.tup=.16; this.sonra(1.4,()=>{ c.hedef.tup=0 }); sound.cue('release',.6) }
      if (fb?.k==='tup' && !fb.err) sound.cue('root',.9)
      if (fb?.k==='ac') { this.parilti(c.yer('yumurtalik'),[1.5,.7,.3],1.5); sound.cue('nectar',.9); ari.sevin() }
      if (kon && fb?.k!=='kon' && !ari.ucuyor) ari.uc(this.yanda(),.8)
      if (S.step==='topla') ari.poleniYukle(null)
    }
    if (t.kind==='yay') {
      kam.hedef.copy(this.nokta(0,0,1.35)); kam.uzak=8.8; kam.egim=.16
      if (yeni) { ari.uc(this.nokta(...ELDE),1.4); ari.bak=this.nokta(-1.5,12) }
      if (fb?.k==='yay' && this.tohum) this.tohumUcur(fb.carrier!,!!fb.err,t.seed!)
    }
    if (t.kind==='deney' || t.kind==='gosteri') {
      kam.hedef.copy(this.nokta(0,0,1.62)); kam.uzak=8.3; kam.egim=.09
      if (yeni) { ari.uc(this.nokta(0,-1.4,2.3),1.4); ari.bak=this.nokta(-1.5,12) }
      const [a,b]=yataklar
      if (t.kind==='deney') {
        Object.assign(b.kosul,S.set)
        const sonuc=S.run && ['sonuc','bitti','end'].includes(S.step) || fb?.k==='baslat'
        a.hedef=sonuc ? 1 : 0; b.hedef=sonuc && S.run!.b ? 1 : 0
        if (fb?.k==='baslat') { sound.cue('root',.8); this.sonra(2.6,()=>sound.cue('bloom',.8)); if (fb.err) this.sonra(4.6,()=>{ a.hedef=b.hedef=0 }) }
        if (fb?.k==='sonuc' && !fb.err) { ari.sevin(); this.parilti(this.nokta(0,.8,2.6),[1.5,1.1,.4],1.6); sound.cue('nectar',.8) }
      } else if (S.step!=='gosteri' && S.step!=='intro') { a.hedef=1; if (fb?.k==='kapak') { sound.cue('pour' as never,.8); this.sonra(2.4,()=>sound.cue('bloom',.7)) } }
    }
    if (t.kind==='onar') this.onarGoster(S,t,yeni,fb)
  }

  private onarGoster(S: Durum,t: Gorev,yeni: boolean,fb: {k?: string; err?: string; tool?: string} | null) {
    const {ari,kam,cicekler,yataklar}=this, sound=this.walk.sound, sera=t.place==='sera', b=yataklar[0], c=cicekler[0]
    kam.hedef.copy(this.nokta(0,0,sera ? 1.95 : 1.62)); kam.uzak=sera ? 8.6 : 6.4; kam.egim=sera ? .2 : .1
    if (yeni) ari.uc(this.nokta(sera ? 3.3 : 2.5,.4,sera ? 1.9 : 1.75),1.5)
    ari.bak=this.nokta(-3,9)
    if (fb?.k!=='onar') return
    ari.uc(sera ? this.nokta(.95,.9,3.3) : this.nokta(1.9,.3,2.3),.9,()=>{
      if (fb.err) { this.parilti(this.nokta(0,.5,1.9),[.5,.65,.9],.6); sound.cue('release',.7); return }
      ari.sevin(); this.parilti(this.nokta(0,.5,2),[1.5,1.1,.4],1.7); sound.cue('gate',.9); sound.chime(4,.8,0)
      if (sera) { c.hedef.kesit=1; this.sonra(.3,()=>{ c.hedef.tup=1 }); this.sonra(2.9,()=>{ c.hedef.solma=c.hedef.dokul=c.hedef.meyve=1; sound.cue('bloom',.9) }) }
      else { Object.assign(b.kosul,{su:true,isi:true,isik:true,hava:true}); this.sonra(.8,()=>{ b.hedef=1 }) }
    })
  }

  private tohumUcur(tasiyici: string,yanlis: boolean,seed: string) {
    const {ari,hayvan}=this, sound=this.walk.sound, hedef=tasiyici==='ruzgar' ? this.nokta(YER.ruzgar,-.7,2) : tasiyici==='hayvan' ? this.nokta(YER.hayvan,.9,1.6) : this.nokta(YER.kurk,.3,1.75), m=this.tohum!.mesh
    ari.uc(hedef.clone().add(new Vector3(0,.75,0)),1,()=>{
      const from=ari.yer.clone().add(new Vector3(0,-.92,0)); ari.tasi.remove(m); this.grup.add(m); m.userData.dunya=from
      const birak=(to: Vector3,sure: number,yay: number,bitti?: ()=>void)=>{ this.ucanTohum={m,from:from.clone(),to,t:0,sure,yay,bitti} }
      if (yanlis) {
        const yere=this.nokta(ANA.x+.75,ANA.z+1.35,.35); sound.cue('release',.7) // ana bitkinin tam dibine düşer
        birak(yere,1.3,.7,()=>this.sonra(1.1,()=>{ this.grup.remove(m); m.position.set(0,-.2,0); m.rotation.set(0,0,0); ari.tasi.add(m); ari.uc(this.nokta(...ELDE),.9) })); return
      }
      sound.cue('gate',.7)
      if (seed==='tuylu') birak(this.nokta(9,-7,6.2),4.2,1.4,()=>{ this.grup.remove(m) })
      else if (seed==='etli') { const {a}=hayvan[0], agiz=new Vector3(a.x+.75*a.size*sin(a.yaw),a.y+.62*a.size,a.z+.75*a.size*cos(a.yaw)); birak(agiz,.8,.2,()=>{ this.grup.remove(m); a.petAge=0; sound.cue('pet',.6); this.parilti(agiz,[1.5,.4,.4],.5); this.sonra(1.7,()=>{ hayvan[0].hedef=this.nokta(6.5,-4.5) }) }) }
      else { const {a}=hayvan[1]; birak(new Vector3(a.x,a.y+.82*a.size,a.z),.7,.1,()=>{ this.ucanTohum={m,from,to:from,t:1,sure:1,yay:0,tak:a}; a.petAge=0; sound.cue('pet',.6); this.sonra(1.7,()=>{ hayvan[1].hedef=this.nokta(7.5,-3.6) }) }) }
      this.sonra(1.6,()=>{ ari.sevin(); ari.uc(this.nokta(-.6,2.2,2.5),1) })
    })
  }

  update(dt: number) {
    const {walk,ari}=this, origin=walk.world.origin
    this.field.update(walk,false); this.field.draw(this.flora,walk)
    for (const c of this.cicekler) c.update(dt,origin)
    for (const b of this.yataklar) b.update(dt)
    const u=this.ucanTohum
    if (u) {
      if (u.tak) { const a=u.tak; (u.m.userData.dunya as Vector3).set(a.x-.12*a.size*cos(a.yaw)-.1*sin(a.yaw),a.y+.79*a.size,a.z+.12*a.size*sin(a.yaw)) }
      else {
        u.t=min(1,u.t+dt/u.sure); const s=u.t, p=u.m.userData.dunya as Vector3
        p.lerpVectors(u.from,u.to,u.yay>1 ? s*s*(2-s) : s*s); p.y+=u.yay*sin(PI*s)+(u.yay>1 ? .25*sin(9*s) : 0)
        u.m.rotation.z=u.yay>1 ? .35*sin(8*s) : 1.4*s
        if (u.t>=1) { this.ucanTohum=undefined; u.bitti?.() }
      }
    }
    for (const e of this.ekler) e.guncelle?.(dt)
    for (const m of this.grup.children) { const p=m.userData.dunya as Vector3 | undefined; if (p) m.position.subVectors(p,origin) }
    this.critters.begin()
    for (const h of this.hayvan) {
      const {a}=h; let hiz=0
      if (h.hedef) { const dx=h.hedef.x-a.x, dz=h.hedef.z-a.z, d=hypot(dx,dz), aim=atan2(dx,dz), turn=atan2(sin(aim-a.yaw),cos(aim-a.yaw)); a.yaw+=turn*(1-exp(-3*dt)); hiz=d>.4 ? 1.5*max(0,cos(turn)) : 0; a.x+=hiz*dt*sin(a.yaw); a.z+=hiz*dt*cos(a.yaw); a.y=this.y(a.x,a.z) }
      h.hiz+=(hiz-h.hiz)*(1-exp(-5*dt)); a.pace=min(1,h.hiz); a.stride+=h.hiz*dt*4.6; a.swing=.5*a.pace*sin(a.stride); a.step=.12*a.pace*sin(a.stride); a.petAge+=dt
      this.critters.show(a,walk,1,false)
    }
    this.critters.end()
    for (const p of this.patlama) p.update(dt,origin)
    const move=walk.controls.move.lengthSq()>.02
    if (move && !this.serbest) { this.serbest=true; ari.bekle=undefined }
    this.serbestlik+=((this.serbest ? 1 : 0)-this.serbestlik)*(1-exp(-4*dt))
  }

  // Sahne kamerası. Parmakla yön verilince kaynak oyunun yürüyüş kamerasına geçer, bir işaret seçilince geri döner.
  cek=(walk: Walk,dt: number)=>{
    const {kam,simdi,serbestlik}=this, {camera,controls}=walk, k=simdi.hazir && !walk.reduced ? 1-exp(-2.6*dt) : 1
    const dar=max(1,1.62/camera.aspect,camera.aspect>2 ? 1.16 : 1), kisa=camera.aspect>2 ? -.05*kam.uzak : 0, bakis=this.serbest ? 0 : 1
    simdi.hazir=true
    simdi.hedef.x+=(kam.hedef.x-simdi.hedef.x)*k; simdi.hedef.y+=(kam.hedef.y+kisa-simdi.hedef.y)*k; simdi.hedef.z+=(kam.hedef.z-simdi.hedef.z)*k; simdi.yon+=(kam.yon-simdi.yon)*k; simdi.egim+=(kam.egim-simdi.egim)*k; simdi.uzak+=(kam.uzak*dar-simdi.uzak)*k
    if (serbestlik>.995) return
    const yaw=simdi.yon-max(-.6,min(.6,controls.yaw))*bakis, pitch=max(-.02,min(1,simdi.egim-max(-.25,min(.35,controls.pitch+.1))*bakis)), r=simdi.uzak
    const o=walk.world.origin, p=new Vector3(simdi.hedef.x-o.x+r*sin(yaw)*cos(pitch),simdi.hedef.y+r*sin(pitch),simdi.hedef.z-o.z+r*cos(yaw)*cos(pitch))
    const from=camera.position.clone(), q=camera.quaternion.clone(), fov=camera.fov
    camera.position.copy(p); camera.lookAt(simdi.hedef.x-o.x,simdi.hedef.y,simdi.hedef.z-o.z)
    camera.fov=46+(fov-46)*serbestlik
    if (serbestlik>.005) { const s=serbestlik*serbestlik*(3-2*serbestlik); camera.position.lerp(from,s); camera.quaternion.slerp(q,s) }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    walk.world.shore.cut=serbestlik<.5 ? max(r*.42,r-3.1) : walk.world.shore.cut
  }
}
