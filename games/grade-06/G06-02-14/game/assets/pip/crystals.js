// Kaynak: LinusKon/pip-and-pigment@e1e594f src/relics.js (MIT, Copyright (c) 2026 Linus). MASAL uyarlaması: yalnız kristal biçimi ve cam gölgelendiricisi alındı; ışık tohumu
import { Forms, tau } from './forms.js'

export function crystal() {
  const f = new Forms()
  const cut = (a,b,c,tint) => {
    const i = f.positions.length / 3
    f.point(...a,0,0,tint)
    f.point(...b,1,0,tint)
    f.point(...c,0,1,tint)
    f.indices.push(i,i+1,i+2)
  }
  const ring = (i,r,y) => [r*Math.sin(i*tau/6),y,r*Math.cos(i*tau/6)]
  for (let i=0; i<6; i++) {
    const a = ring(i,.294,.042), b = ring(i+1,.294,.042)
    const c = ring(i,.29,.011), d = ring(i+1,.29,.011)
    const crown = ring(i+.5,.145,.255), keel = ring(i+.5,.148,-.23)
    cut(a,b,crown,i%2 ? 0x38f6ff : 0xa8ffff)
    cut(a,crown,ring(i-.5,.145,.255),i%2 ? 0x038ae2 : 0x05c8fa)
    cut(crown,[0,.406,0],ring(i-.5,.145,.255),0x7affff)
    cut(c,d,b,0x1871ef)
    cut(c,b,a,0x78faff)
    cut(d,c,keel,i%2 ? 0x5614e8 : 0x166af9)
    cut(keel,c,ring(i-.5,.148,-.23),i%2 ? 0x246efc : 0x912de8)
    cut([0,-.406,0],keel,ring(i-.5,.148,-.23),0x5016c1)
  }
  return f
}
export const transform = `
  P = (instanceMatrix * vec4(position,1.)).xyz;
  N = mat3(instanceMatrix)*normal;
  // Project a second cut through the front facet in the spinning stone's
  // local frame. Each triangle has its own refraction and parallax.
  vec3 ray = normalize(P-cameraPosition)*mat3(instanceMatrix);
  objectP = position+.38*refract(ray,faceforward(normal,ray,normal),.68);
`
export const glass = `
  vec3 r = reflect(-V,n);
  float bevel = min(min(st.x,st.y),1.-st.x-st.y);
  float edge = vein(bevel,.025,max(.008,.65*fwidth(bevel)));
  float facing = clamp(dot(n,V),0.,1.);
  float cut = abs(objectP.x)+.56*abs(objectP.z)+.83*abs(objectP.y);
  float reflected = .5+.5*sin(6.*r.x+4.*r.y+9.*objectP.y);
  // The reflected film walks from violet to lagoon to rose at glancing angles.
  // Keep the transmitted blue visible between the narrow bands of light.
  vec3 film = .5+.5*cos(8.1*facing+5.*cut+vec3(1.7,4.1,5.6));
  float split = cut-.34+.09*r.x;
  vec3 caustic = vec3(line(split-.022,.023),line(split,.026),line(split+.022,.023));
  float gleam = pow(max(0.,dot(r,normalize(vec3(-.28,.64,.69)))),16.);
  col = ink*(.66+.32*reflected) + vec3(.02,.11,.19)*reflected;
  col += film*vec3(.47,.36,.3)*(.96-.42*facing);
  col += caustic*(.26+.4*reflected)+vec3(.62,.91,1.)*gleam;
  col = mix(col,mix(vec3(.09,.13,.68),vec3(.93,1.,1.),reflected),edge*.76);
  col = mix(vec3(.035,.055,.31),col,smoothstep(.04,.36,facing));
`
