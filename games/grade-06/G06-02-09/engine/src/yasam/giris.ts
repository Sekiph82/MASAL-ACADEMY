import { Vector3 } from 'three'
import { Cove } from '../view'
import type { Durum } from './sahne'
import { iskele } from './iskele'

// main.js'in gördüğü dar yüz. Kural bilmez; durumu alır, sahneyi gösterir, işaretlerin ekrandaki yerini verir.
function kur(canvas: HTMLCanvasElement,ayar: {kalite?: 'auto' | 'light' | 'fine'; azHareket?: boolean; yazilim?: boolean}={}) {
  iskele()
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'})
  if (!gl) return null
  // Yazılım çizimi bu dünyayı taşıyamaz. Ayrı bir deneme bağlamı açmak ana iş parçacığını bir kez daha tutardı.
  const bilgi=gl.getExtension('WEBGL_debug_renderer_info')
  if (!ayar.yazilim && bilgi && /SwiftShader|llvmpipe|softpipe|Basic Render/i.test(gl.getParameter(bilgi.UNMASKED_RENDERER_WEBGL))) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null }
  const cove=new Cove(canvas,gl), p=new Vector3()
  // Sahne parça parça kurulur (cove.build). Bu yüz hemen döner; kurulum bitmeden gelen istekler saklanır.
  let walk: Cove['walk'], garden: Cove['garden'], hazir=false, durum: Durum | undefined, sira=0, gosterilen=0, istendi=false
  let son=0, kare=0, dur=false, kayip=false, sessiz=true, uyandi=false, hata: ((e: unknown)=>void) | undefined
  let sakin=ayar.azHareket, kalite=ayar.kalite
  const sure: number[]=[]
  let herKare: (()=>void) | undefined
  const ses=()=>{ if (hazir) walk.sound.setActive(!sessiz && uyandi && !document.hidden) }
  const tur=(now: number)=>{
    kare=0; if (dur || kayip) return
    const dt=son ? Math.min(.25,(now-son)/1000) : 1/60; son=now; sure.push(dt*1000); if (sure.length>240) sure.shift()
    try { cove.frame(dt); herKare?.() } catch (e) { dur=true; hata?.(e); return }
    kare=requestAnimationFrame(tur)
  }
  const basla=()=>{ istendi=true; if (hazir && !kare && !dur && !kayip && !document.hidden) { son=0; kare=requestAnimationFrame(tur) } }
  let boy=0; addEventListener('resize',()=>{ clearTimeout(boy); boy=window.setTimeout(()=>{ if (hazir && !kayip) cove.resize() },96) })
  document.addEventListener('visibilitychange',()=>{ ses(); if (document.hidden) { if (hazir) walk.controls.clear(); cancelAnimationFrame(kare); kare=0 } else if (istendi) basla() })
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); kayip=true; if (hazir) cove.contextLost(); else hata?.(new Error('context lost')) })
  canvas.addEventListener('webglcontextrestored',()=>{ if (!hazir) return; kayip=false; walk.field.reset(); cove.resize(); basla() })
  // setTimeout(0) iç içe çağrıda 4 ms bekletir ve arka sekmede saniyeye çıkar; ileti kuyruğu beklemez.
  const kanal=new MessageChannel(); let uyandir: (()=>void) | undefined; kanal.port1.onmessage=()=>uyandir?.()
  const sira_=()=>new Promise<void>(r=>{ uyandir=r; kanal.port2.postMessage(0) })
  // Nefes: ekran kartı sırasındaki işi bitirene kadar beklenir (beklemeden sorulur). Yoksa sonraki çağrı, dolu
  // komut kuyruğunda ana iş parçacığını saniyelerce tutar.
  const nefes=async()=>{
    const iz=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0); gl.flush(); await sira_()
    while (iz && !kayip && gl.getSyncParameter(iz,gl.SYNC_STATUS)!==gl.SIGNALED) await new Promise(r=>setTimeout(r,12))
    gl.deleteSync(iz)
  }
  const sahne=()=>{
    ;({walk,garden}=cove)
    const {controls}=walk
    controls.mouseLook=false; controls.syncLook(true)
    controls.active=true
    if (sakin!==undefined) walk.reduced=sakin
    if (durum) { garden.goster(durum); gosterilen=sira }
  }
  cove.build(nefes,sahne).then(()=>{
    if (kalite) cove.quality(kalite)
    cove.resize()
    hazir=true
    // Yükleme sırasında dokunulduysa son durum gösterilir.
    if (durum && sira!==gosterilen) garden.goster(durum)
    ses(); if (istendi) basla()
  }).catch(e=>hata?.(e))
  return {
    basla, goster: (s: Durum)=>{ durum=s; sira++; if (hazir) garden.goster(s) },
    // İşaretin ekrandaki yeri; kameranın arkasındaysa (ya da sahne henüz kurulmadıysa) null.
    yer(id: string): [number,number] | null {
      if (!hazir) return null
      const w=id==='ari' ? p.copy(garden.ari.yer).setY(garden.ari.yer.y-.72) : id==='tohum' ? p.copy(garden.ari.yer).setY(garden.ari.yer.y-.98) : garden.isaret.get(id); if (!w) return null
      p.subVectors(w,walk.world.origin).project(walk.camera)
      return p.z>1 ? null : [(p.x+1)*.5*innerWidth,(1-p.y)*.5*innerHeight]
    },
    // İşaretin organdan hangi yöne kaçacağı (ekran yönü); organı kapatmasın diye.
    yan: (id: string)=>hazir ? garden.yan.get(id) ?? null : null,
    // Sürükleme: arı (ve taşıdığı) parmağın altındaki noktayı izler. null: bırakıldı.
    parmak(x: number,y: number,yuk: number) { if (hazir) garden.parmak(walk.camera,2*x/innerWidth-1,1-2*y/innerHeight,yuk) }, birak: ()=>{ if (hazir) garden.birak() },
    get tohumYerde() { return hazir && garden.tohumYerde },
    get meyve() { return !hazir || garden.meyveTamam },
    get _() { return {cove,walk,garden} },
    ses(acik: boolean) { sessiz=!acik; ses() }, uyan() { if (!uyandi) { uyandi=true; ses() } },
    kalite: (k: 'auto' | 'light' | 'fine')=>{ kalite=k; if (hazir) cove.quality(k) }, azHareket(v: boolean) { sakin=v; if (hazir) walk.reduced=v },
    herKare(f: ()=>void) { herKare=f }, hata(f: (e: unknown)=>void) { hata=f },
    get serbest() { return hazir && garden.serbest }, don() { if (hazir) { garden.serbest=false; walk.controls.clear() } },
    olcum() { const a=[...sure].sort((x,y)=>x-y); return {orta:a[a.length>>1],p95:a[Math.floor(a.length*.95)],olcek:cove.olcek} },
    dondur(v: boolean) { dur=v; if (!v && istendi) basla() },
  }
}
declare global { interface Window { YasamDunya: typeof kur } }
window.YasamDunya=kur
window.dispatchEvent(new Event('yasam-hazir'))
