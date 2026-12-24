import { AdditiveBlending, BufferAttribute, BufferGeometry, NormalBlending, Points, ShaderMaterial, Vector3, type IUniform } from 'three'

export interface ZerreAyar { n: number; kutu: [number,number,number]; hiz: [number,number,number]; renk: [number,number,number]; boy: number; uzun?: number; parlak?: boolean; savrul?: number }
// Yağmur, kar, rüzgâr, hava kabarcığı: aynı kutu içinde dönen noktalar.
export function zerre(uniforms: Record<string,IUniform>,{n,kutu,hiz,renk,boy,uzun=0,parlak=true,savrul=.1}: ZerreAyar) {
  const g=new BufferGeometry(), p=new Float32Array(3*n)
  for (let i=0;i<n;i++) { p[3*i]=(i*.61803399)%1; p[3*i+1]=(i*.7548777)%1; p[3*i+2]=(i*.5698403)%1 }
  g.setAttribute('position',new BufferAttribute(p,3))
  const guc={value:1}
  const m=new Points(g,new ShaderMaterial({transparent:true,depthWrite:false,blending:parlak ? AdditiveBlending : NormalBlending,
    uniforms:{uTime:uniforms.uTime,uHeight:uniforms.uHeight,uKutu:{value:new Vector3(...kutu)},uHiz:{value:new Vector3(...hiz)},uRenk:{value:new Vector3(...renk)},uBoy:{value:boy},uUzun:{value:uzun},uSavrul:{value:savrul},uGuc:guc},
    vertexShader:`uniform float uTime,uHeight,uBoy,uSavrul,uGuc; uniform vec3 uKutu,uHiz; varying float a;
      void main() { vec3 q=fract(position+uTime*uHiz/uKutu*(.75+.5*position.y)); a=smoothstep(0.,.12,min(min(q.x,1.-q.x),min(q.y,1.-q.y)))*uGuc;
        vec3 w=(q-vec3(.5,0.,.5))*uKutu; w+=uSavrul*sin(vec3(2.1,1.7,1.3)*uTime+position*40.);
        vec4 e=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*e; gl_PointSize=clamp(uHeight*uBoy*(.6+.8*position.z)/max(.3,-e.z),1.5,60.); }`,
    fragmentShader:`uniform vec3 uRenk; uniform float uUzun; varying float a;
      void main() { vec2 d=gl_PointCoord-.5; if (uUzun>.5) d.x*=5.; if (uUzun<-.5) d.y*=7.; float r=dot(d,d); float k=exp(-r*22.); if (k<.02) discard; gl_FragColor=vec4(uRenk*(.7+.8*exp(-r*90.)),k*a); }`}))
  m.frustumCulled=false; m.layers.set(2); m.renderOrder=9
  return {mesh:m,guc}
}

// Bir kerelik parıltı patlaması.
export class Patlama {
  readonly mesh: Points
  private readonly u: Record<string,IUniform>
  private yas=9
  constructor(uniforms: Record<string,IUniform>) {
    const n=120, g=new BufferGeometry(), p=new Float32Array(3*n)
    for (let i=0;i<n;i++) { const y=1-2*(i+.5)/n, r=Math.sqrt(1-y*y); p.set([r*Math.cos(2.4*i),y,r*Math.sin(2.4*i)],3*i) }
    g.setAttribute('position',new BufferAttribute(p,3))
    this.u={uYas:{value:9},uHeight:uniforms.uHeight,uRenk:{value:new Vector3(1.6,1,.3)},uGen:{value:1}}
    this.mesh=new Points(g,new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:this.u,
      vertexShader:`uniform float uYas,uHeight,uGen; varying float a;
        void main() { float k=fract(position.x*91.7+position.z*47.3), t=clamp(uYas*(.55+.5*k),0.,1.); vec3 w=position*uGen*(1.-pow(1.-t,2.6))*(.35+k); w.y+=.5*t-.9*t*t;
          vec4 e=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*e; a=(1.-t)*smoothstep(0.,.05,t); gl_PointSize=clamp(uHeight*.075*(.4+k)*(1.-.5*t)/max(.3,-e.z),1.,52.); }`,
      fragmentShader:`uniform vec3 uRenk; varying float a;
        void main() { vec2 d=abs(2.*gl_PointCoord-1.); float r=length(d), s=exp(-16.*min(d.x,d.y))*(1.-smoothstep(.45,1.,r)); gl_FragColor=vec4(uRenk+.7*s,a*(s+exp(-7.*r*r))); }`}))
    this.mesh.frustumCulled=false; this.mesh.layers.set(2); this.mesh.renderOrder=10; this.mesh.visible=false
  }
  at(p: Vector3,renk: [number,number,number],gen=1) { this.yer.copy(p); this.yas=0; this.u.uRenk.value.set(...renk); this.u.uGen.value=gen }
  private readonly yer=new Vector3()
  update(dt: number,origin: Vector3) { this.yas+=dt; this.u.uYas.value=this.yas; this.mesh.visible=this.yas<2; this.mesh.position.subVectors(this.yer,origin) }
}
