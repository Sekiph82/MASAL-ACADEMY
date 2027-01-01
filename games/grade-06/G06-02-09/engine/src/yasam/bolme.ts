import type { BufferGeometry } from 'three'

// Boya gölgelendiricisi tek parça derlenince ekran kartı sürücüsü onu 10 saniyede hazırlıyor. Aynı kod, köşe
// türüne göre beş küçük programa bölünür (sculpt.frag.glsl içindeki KINDS): her biri birkaç saniye, hepsi birlikte
// derlenir. Burada üçgenler tür öbeğine göre sıralanır ve her öbeğe kendi programı verilir. Piksel aynıdır.
export const OBEKLER=[1,2,4,8,16] as const
const obek=(k: number)=>k<.5 ? 0 : k<1.5 ? 1 : k<7.5 ? 2 : k>8.5 ? 4 : 3
const maske=new WeakMap<BufferGeometry,number>()

// Geometride bulunan öbeklerin bit maskesini verir; ilk çağrıda dizini yerinde sıralar.
export function bol(g: BufferGeometry) {
  let m=maske.get(g)
  if (m!==undefined) return m
  const index=g.index!, a=index.array, ink=g.getAttribute('ink'), n=a.length/3
  const tur=new Uint8Array(n), say=[0,0,0,0,0]
  for (let t=0;t<n;t++) say[tur[t]=obek(Math.abs(ink.getX(a[3*t])))]++
  const yer=[0,0,0,0,0]; for (let i=1;i<5;i++) yer[i]=yer[i-1]+say[i-1]
  const eski=a.slice()
  for (let t=0;t<n;t++) { const k=3*yer[tur[t]]++; a[k]=eski[3*t]; a[k+1]=eski[3*t+1]; a[k+2]=eski[3*t+2] }
  index.needsUpdate=true
  g.clearGroups(); m=0
  for (let i=0,bas=0,sira=0;i<5;i++) if (say[i]) { g.addGroup(bas,3*say[i],sira++); bas+=3*say[i]; m|=1<<i }
  maske.set(g,m)
  return m
}
