import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, Euler, Matrix4, Mesh, Quaternion, ShaderMaterial,
  SphereGeometry, TubeGeometry, Vector3, type IUniform } from 'three'
import vertexShader from './glsl/esya.vert.glsl?raw'
import fragment from './glsl/esya.frag.glsl?raw'

type V3=readonly [number,number,number]
// Küçük parçaları tek ağda toplayan yardımcı: her köşe kendi rengini ve parlaklığını taşır.
export class Yapi {
  private readonly p: number[]=[]; private readonly n: number[]=[]; private readonly c: number[]=[]
  ekle(g: BufferGeometry,color: string | ((x: number,y: number,z: number)=>Color),gloss=.6,at: V3=[0,0,0],rot: V3=[0,0,0],scale: V3 | number=1) {
    const s=typeof scale==='number' ? [scale,scale,scale] as const : scale
    const m=new Matrix4().compose(new Vector3(...at),new Quaternion().setFromEuler(new Euler(...rot)),new Vector3(...s))
    const q=(g.index ? g.toNonIndexed() : g.clone()), flat=typeof color==='string' ? new Color(color) : null
    const src=q.getAttribute('position')
    const tint: number[]=[]
    for (let i=0;i<src.count;i++) { const c=flat ?? (color as (x: number,y: number,z: number)=>Color)(src.getX(i),src.getY(i),src.getZ(i)); tint.push(c.r,c.g,c.b,gloss) }
    q.applyMatrix4(m)
    this.p.push(...q.getAttribute('position').array); this.n.push(...q.getAttribute('normal').array); this.c.push(...tint)
    return this
  }
  top(r: number,color: string,at: V3,scale: V3 | number=1,gloss=.6,detail=18) { return this.ekle(new SphereGeometry(r,detail,Math.round(detail*.7)),color,gloss,at,[0,0,0],scale) }
  boru(points: V3[],r: number,color: string,gloss=.5,rows=20,sides=8,taper=0) {
    const path=new CatmullRomCurve3(points.map(p=>new Vector3(...p))), g=new TubeGeometry(path,rows,r,sides)
    if (taper) { const p=g.getAttribute('position'), v=new Vector3(), c=new Vector3()
      for (let i=0;i<=rows;i++) { path.getPointAt(i/rows,c); for (let j=0;j<=sides;j++) { const k=i*(sides+1)+j; v.fromBufferAttribute(p,k).sub(c).multiplyScalar(1-taper*i/rows).add(c); p.setXYZ(k,v.x,v.y,v.z) } } }
    return this.ekle(g,color,gloss)
  }
  geometri() {
    const g=new BufferGeometry(), n=this.p.length/3
    g.setAttribute('position',new BufferAttribute(Float32Array.from(this.p),3)); g.setAttribute('normal',new BufferAttribute(Float32Array.from(this.n),3))
    g.setAttribute('renk',new BufferAttribute(Float32Array.from(this.c),4))
    // Gölge geçişi motorun kendi köşe düzenini bekler.
    const ink=new Float32Array(4*n); for (let i=0;i<n;i++) ink[4*i]=2
    g.setAttribute('ink',new BufferAttribute(ink,4)); g.setAttribute('uv',new BufferAttribute(new Float32Array(2*n),2))
    return g
  }
}

export interface Esya { mesh: Mesh; u: Record<'uTon' | 'uParla' | 'uOrt' | 'uPuruz',IUniform> }
export class Atolye {
  constructor(private readonly uniforms: Record<string,IUniform>,private readonly lighting: string) {}
  esya(y: Yapi | BufferGeometry,{parla=0,ort=1,puruz=0,golge=true}={}): Esya {
    const u={uTon:{value:new Color(1,1,1)},uParla:{value:parla},uOrt:{value:ort},uPuruz:{value:puruz}}
    const mesh=new Mesh(y instanceof Yapi ? y.geometri() : y,new ShaderMaterial({uniforms:{...this.uniforms,...u},side:DoubleSide,vertexShader,
      fragmentShader:this.lighting+fragment,transparent:ort<1,depthWrite:ort>=1}))
    mesh.frustumCulled=false
    if (ort<1) { mesh.layers.set(2); mesh.renderOrder=7 } else if (golge) mesh.layers.enable(1)
    return {mesh,u}
  }
}
export { CylinderGeometry }
