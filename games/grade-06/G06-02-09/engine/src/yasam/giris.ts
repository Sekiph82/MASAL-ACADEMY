import { Vector3 } from 'three'
import { Cove } from '../view'
import type { Durum } from './sahne'
import { iskele } from './iskele'

// main.js'in gördüğü dar yüz. Kural bilmez; durumu alır, sahneyi gösterir, işaretlerin ekrandaki yerini verir.
function kur(canvas: HTMLCanvasElement,ayar: {kalite?: 'auto' | 'light' | 'fine'; azHareket?: boolean}={}) {
  iskele()
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'})
  if (!gl) return null
  const cove=new Cove(canvas,gl), {walk,garden}=cove, {controls,sound}=walk, p=new Vector3()
  controls.mouseLook=false; controls.syncLook(true)
  controls.active=true
  if (ayar.azHareket!==undefined) walk.reduced=ayar.azHareket
  if (ayar.kalite) cove.quality(ayar.kalite)
  let son=0, kare=0, dur=false, kayip=false, sessiz=true, uyandi=false, hata: ((e: unknown)=>void) | undefined
  const sure: number[]=[]
  let herKare: (()=>void) | undefined
  const ses=()=>sound.setActive(!sessiz && uyandi && !document.hidden)
  const tur=(now: number)=>{
    kare=0; if (dur || kayip) return
    const dt=son ? Math.min(.25,(now-son)/1000) : 1/60; son=now; sure.push(dt*1000); if (sure.length>240) sure.shift()
    try { cove.frame(dt); herKare?.() } catch (e) { dur=true; hata?.(e); return }
    kare=requestAnimationFrame(tur)
  }
  const basla=()=>{ if (!kare && !dur && !kayip && !document.hidden) { son=0; kare=requestAnimationFrame(tur) } }
  let boy=0; addEventListener('resize',()=>{ clearTimeout(boy); boy=window.setTimeout(()=>{ if (!kayip) cove.resize() },96) })
  document.addEventListener('visibilitychange',()=>{ ses(); if (document.hidden) { controls.clear(); cancelAnimationFrame(kare); kare=0 } else basla() })
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); kayip=true; cove.contextLost() })
  canvas.addEventListener('webglcontextrestored',()=>{ kayip=false; walk.field.reset(); cove.resize(); basla() })
  return {
    basla, goster: (s: Durum)=>garden.goster(s),
    // İşaretin ekrandaki yeri; kameranın arkasındaysa null.
    yer(id: string): [number,number] | null {
      const w=id==='ari' ? p.copy(garden.ari.yer).setY(garden.ari.yer.y-.72) : id==='tohum' ? p.copy(garden.ari.yer).setY(garden.ari.yer.y-.98) : garden.isaret.get(id); if (!w) return null
      p.subVectors(w,walk.world.origin).project(walk.camera)
      return p.z>1 ? null : [(p.x+1)*.5*innerWidth,(1-p.y)*.5*innerHeight]
    },
    // İşaretin organdan hangi yöne kaçacağı (ekran yönü); organı kapatmasın diye.
    yan: (id: string)=>garden.yan.get(id) ?? null,
    // Sürükleme: arı (ve taşıdığı) parmağın altındaki noktayı izler. null: bırakıldı.
    parmak(x: number,y: number,yuk: number) { garden.parmak(walk.camera,2*x/innerWidth-1,1-2*y/innerHeight,yuk) }, birak: ()=>garden.birak(),
    get tohumYerde() { return garden.tohumYerde },
    get meyve() { return garden.meyveTamam },
    _: {cove,walk,garden},
    ses(acik: boolean) { sessiz=!acik; ses() }, uyan() { if (!uyandi) { uyandi=true; ses() } },
    kalite: (k: 'auto' | 'light' | 'fine')=>cove.quality(k), azHareket(v: boolean) { walk.reduced=v },
    herKare(f: ()=>void) { herKare=f }, hata(f: (e: unknown)=>void) { hata=f },
    get serbest() { return garden.serbest }, don() { garden.serbest=false; controls.clear() },
    olcum() { const a=[...sure].sort((x,y)=>x-y); return {orta:a[a.length>>1],p95:a[Math.floor(a.length*.95)],olcek:cove.olcek} },
    dondur(v: boolean) { dur=v; if (!v) basla() },
  }
}
declare global { interface Window { YasamDunya: typeof kur } }
window.YasamDunya=kur
window.dispatchEvent(new Event('yasam-hazir'))
