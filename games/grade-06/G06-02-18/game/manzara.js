// Termal Mühendis — görünüm gereçleri: dokular, kaya biçimleri, kaya ve kül malzemesi, gökyüzü, deniz, uzak sıradağlar, lav.
import * as THREE from './assets/three/three.module.js';

export const SUN = new THREE.Vector3(0.17, 0.125, -0.977).normalize();
export const HAZE = new THREE.Color(0x5d6586);

export const glsl = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;

// ------------------------------------------------------------------ dokular (Codex ImageGen, bu oyun için)
/** Resmi yükler, doğrusal ortalama parlaklığını ölçer. */
export async function loadTextures() {
  const loader = new THREE.TextureLoader();
  const one = async (name, srgb = true) => {
    const t = await loader.loadAsync(`assets/era/${name}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    g.drawImage(t.image, 0, 0, 32, 32);
    const d = g.getImageData(0, 0, 32, 32).data; let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += ((d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722) / 255) ** 2.2;
    t.userData.mean = Math.max(0.01, sum / (d.length / 4));
    return t;
  };
  const [rock, ash, suit, clouds, brass, drum, plank, bark, plaster] = await Promise.all([one('rock'), one('ash'), one('suit'), one('clouds', false), one('brass'), one('drum'), one('plank'), one('bark'), one('plaster')]);
  clouds.wrapT = THREE.ClampToEdgeWrapping;
  return { rock, ash, suit, clouds, brass, drum, plank, bark, plaster };
}

// ------------------------------------------------------------------ kaya biçimi
const h3 = (i, j, k) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1442695041)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const mixf = (a, b, t) => a + (b - a) * t;
export function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  return mixf(mixf(mixf(h3(i, j, k), h3(i + 1, j, k), a), mixf(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b),
    mixf(mixf(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), mixf(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c);
}

/** Köşeleri ortaklaşa, yumuşak gölgeli, kesikli ve gürültülü kaya. */
export function rockGeometry(seed, detail = 8, sharp = 0.5) {
  const src = new THREE.IcosahedronGeometry(1, detail), sp = src.attributes.position;
  const map = new Map(), verts = [], idx = [];
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i), key = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;
    let n = map.get(key);
    if (n === undefined) { n = verts.length; verts.push(new THREE.Vector3(x, y, z)); map.set(key, n); }
    idx.push(n);
  }
  src.dispose();
  let s = seed * 7919 + 13; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cuts = Array.from({ length: 9 }, () => ({ n: new THREE.Vector3(rnd() - 0.5, rnd() - 0.35, rnd() - 0.5).normalize(), d: 0.62 + rnd() * 0.34 }));
  const pos = new Float32Array(verts.length * 3), col = new Float32Array(verts.length * 3), o = seed * 3.17;
  verts.forEach((v, i) => {
    const big = noise3(v.x * 1.5 + o, v.y * 1.5, v.z * 1.5) - 0.5;
    const ridge = 1 - Math.abs(noise3(v.x * 2.8, v.y * 2.8 + o, v.z * 2.8) * 2 - 1);
    v.multiplyScalar(1 + big * sharp * 1.5 + ridge * sharp * 0.34);
    for (const c of cuts) { const over = v.dot(c.n) - c.d; if (over > 0) v.addScaledVector(c.n, -over * 0.82); }
    const l = v.length() || 1;
    const fine = (1 - Math.abs(noise3(v.x * 6 + o, v.y * 9, v.z * 6) * 2 - 1)) * 0.09 + (noise3(v.x * 13, v.y * 13, v.z * 13 + o) - 0.5) * 0.055;
    v.multiplyScalar(1 + (fine - 0.05) / l);
    if (v.y < -0.3) v.y = -0.3 + (v.y + 0.3) * 0.3;
    pos.set([v.x, v.y, v.z], i * 3);
    const ao = Math.max(0.45, Math.min(1.15, 0.45 + ridge * 0.4 + (v.y + 0.35) * 0.45));
    const warm = noise3(v.x * 2 + o, v.y * 5, v.z * 2) - 0.5;
    col.set([ao * (1 + warm * 0.22), ao, ao * (1 - warm * 0.18)], i * 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Yüzey kabartması: yükseklik değerinin ekran türevinden normal. */
const BUMP = (k) => `
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec2 dh=vec2(dFdx(bumpH),dFdy(bumpH))*${k.toFixed(3)};
 normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}`;

/** Üç yönden izdüşümlü bazalt: dikiş ve gerilme yok, üstlerde kül birikir. */
export function rockMaterial(tex, color, rim = 0.06) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.02, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.rockMap = { value: tex.rock }; sh.uniforms.ashMap = { value: tex.ash };
    sh.vertexShader = 'varying vec3 vRw;varying vec3 vRn;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  vec4 rw=vec4(transformed,1.);vec3 rn=objectNormal;
  #ifdef USE_INSTANCING
  rw=instanceMatrix*rw;rn=mat3(instanceMatrix)*(rn/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));
  #endif
  vRw=(modelMatrix*rw).xyz;vRn=normalize(mat3(modelMatrix)*rn);`);
    sh.fragmentShader = `varying vec3 vRw;varying vec3 vRn;uniform sampler2D rockMap,ashMap;${glsl}
float tri(sampler2D t,vec3 p,vec3 w){return dot(vec3(texture2D(t,p.zy).g,texture2D(t,p.xz).g,texture2D(t,p.xy).g),w);}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 wn=normalize(vRn);vec3 bw=pow(abs(wn),vec3(5.));bw/=bw.x+bw.y+bw.z;
  float t1=tri(rockMap,vRw*.23,bw)/${tex.rock.userData.mean.toFixed(4)};
  float t2=tri(rockMap,vRw*1.13+.37,bw)/${tex.rock.userData.mean.toFixed(4)};
  float strata=vn(vec2(vRw.y*3.2+vn(vRw.xz*.6)*2.,vRw.x*.21+vRw.z*.17));
  float bumpH=(t1*.62+t2*.38);
  diffuseColor.rgb*=clamp(.25+.5*t1,.2,2.2)*clamp(.62+.38*t2,.45,1.6)*(.72+.56*strata);
  float dust=smoothstep(.62,.95,wn.y+(vn(vRw.xz*1.7)-.5)*.45);
  float grain=texture2D(ashMap,vRw.xz*.29).g/${tex.ash.userData.mean.toFixed(4)};
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.046,.042,.055)*clamp(.45+.55*grain,.3,2.),dust*.8);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${BUMP(0.018)}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  float rv=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=vec3(.9,.34,.14)*rv*${rim.toFixed(3)};`);
  };
  m.customProgramCacheKey = () => 'rock' + rim;
  return m;
}

/** Kara bazalt külü: iki ölçekte döndürülmüş örnekleme (tekrar görünmez), ince kabartı, camsı parıltı, lav ışığı. */
export function groundMaterial(tex, uniforms) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.86, metalness: 0, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = uniforms.time; sh.uniforms.ashMap = { value: tex.ash }; sh.uniforms.rockMap = { value: tex.rock };
    sh.vertexShader = 'attribute float glow;varying float vGlow;varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;vW=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = `varying float vGlow;varying vec3 vW;uniform float time;uniform sampler2D ashMap,rockMap;${glsl}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec2 p=vW.xz; mat2 R=mat2(.8,.6,-.6,.8);
  float warp=vn(p/7.);
  float a1=texture2D(ashMap,p/4.3+warp*.13).g/${tex.ash.userData.mean.toFixed(4)};
  float a2=texture2D(ashMap,R*p/1.27+.31).g/${tex.ash.userData.mean.toFixed(4)};
  float big=vn(p/37.+3.), mid=vn(p/6.3+9.);
  float slab=smoothstep(.64,.8,vn(p/11.+21.));
  float rk=texture2D(rockMap,R*p/7.).g/${tex.rock.userData.mean.toFixed(4)};
  float grain=mix(min(a1,2.4)*.7+min(a2,2.4)*.3,rk,slab*.75);
  // Kül dalgacıkları: komşu örnek farkından dünya eğimi (süzgeçli dokudan, piksel karıncalanması yapmaz).
  float fadeN=1.-smoothstep(8.,45.,length(vViewPosition));
  vec2 slope=(vec2(texture2D(ashMap,(p+vec2(.07,0.))/4.3+warp*.13).g,texture2D(ashMap,(p+vec2(0.,.07))/4.3+warp*.13).g)/${tex.ash.userData.mean.toFixed(4)}-a1);
  slope=clamp(slope,-1.2,1.2)*fadeN+(vec2(vn(p*1.3+vec2(.2,0.)),vn(p*1.3+vec2(0.,.2)))-vn(p*1.3))*1.6;
  float fade=smoothstep(12.,70.,length(vViewPosition));
  diffuseColor.rgb*=clamp(mix(.66+.34*grain,1.,fade*.7),.55,1.7)*(.62+big*.55+mid*.3);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.8,.92),slab);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  normal=normalize(normal-(viewMatrix*vec4(slope.x,0.,slope.y,0.)).xyz*.22);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  {vec2 c=vW.xz*26.;float sp=step(.992,h21(floor(c)))*smoothstep(.4,.1,length(fract(c)-.5));
   float tw=pow(max(0.,sin(h21(floor(c)+3.)*40.+dot(normalize(vViewPosition),vec3(21.,13.,7.)))),6.);
   totalEmissiveRadiance+=vec3(1.,.72,.55)*sp*tw*.55*(1.-smoothstep(5.,22.,length(vViewPosition)));}
  totalEmissiveRadiance+=vec3(1.,.18,.015)*vGlow*vGlow*(.2+.14*sin(time*1.7+vW.z*.8))*(.45+min(a2,2.)*.35);`);
  };
  m.customProgramCacheKey = () => 'ash';
  return m;
}

// ------------------------------------------------------------------ gökyüzü ve deniz (tek güneş)
const SKY = `
vec3 skyBase(vec3 n,vec3 sun){float h=max(n.y,0.);float s=max(dot(n,sun),0.);
 float toward=pow(clamp(dot(normalize(vec3(n.x,0.,n.z)+1e-4),normalize(vec3(sun.x,0.,sun.z)))*.5+.5,0.,1.),3.);
 vec3 low=mix(vec3(.2,.22,.36),vec3(.82,.42,.28),toward);
 vec3 c=mix(low,mix(vec3(.19,.2,.4),vec3(.45,.28,.42),toward),smoothstep(0.,.11,h));
 c=mix(c,vec3(.075,.13,.34),smoothstep(.09,.3,h));c=mix(c,vec3(.016,.036,.13),smoothstep(.28,.85,h));
 c+=vec3(1.,.5,.2)*pow(s,10.)*.3+vec3(1.,.7,.42)*pow(s,140.)*.7;return c;}`;

export function skyDome(tex) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, time: { value: 0 }, clouds: { value: tex.clouds }, haze: { value: HAZE } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 sun,haze;uniform float time;uniform sampler2D clouds;${SKY}
void main(){vec3 n=normalize(d);float h=n.y;float s=max(dot(n,sun),0.);
 vec3 c=skyBase(n,sun);
 float az=atan(n.x,-n.z)/6.2831853;
 float c1=texture2D(clouds,vec2(az*3.+time*.0007,h*2.5-.03)).r;
 float c2=texture2D(clouds,vec2(az*5.-time*.0004+.37,h*4.2+.18)).r;
 float cl=clamp(c1+c2*.55,0.,1.)*smoothstep(.005,.05,h)*(1.-smoothstep(.34,.55,h));
 vec3 dark=vec3(.085,.075,.17),lit=mix(vec3(.62,.3,.42),vec3(1.35,.52,.25),pow(s,2.));
 vec3 cc=mix(dark,lit,clamp(smoothstep(.12,.75,c1)*(.35+.65*s)+pow(s,12.)*.5,0.,1.));
 c=mix(c,cc,smoothstep(.02,.5,cl)*.96);
 c+=vec3(1.,.9,.7)*smoothstep(.99968,.99985,s)*5.*(1.-cl*.6);
 c=mix(c,mix(haze,vec3(.55,.34,.34),pow(s,6.)),1.-smoothstep(-.05,.006,h));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1900, 48, 32), m);
  s.renderOrder = -10; s.frustumCulled = false;
  return s;
}

export function seaPlane() {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(4200, 4200), new THREE.ShaderMaterial({
    uniforms: { sun: { value: SUN }, time: { value: 0 }, haze: { value: HAZE } }, fog: false,
    vertexShader: 'varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 wp;uniform vec3 sun,haze;uniform float time;${glsl}${SKY}
vec2 wave(vec2 p,float t){float e=.35;float a=vn(p+t),b=vn(p+vec2(e,0.)+t),c=vn(p+vec2(0.,e)+t);return vec2(b-a,c-a)/e;}
void main(){vec3 v=normalize(wp-cameraPosition);float d=length(wp.xz-cameraPosition.xz);
 float near=1.-smoothstep(200.,900.,d);
 vec2 g=wave(wp.xz*.016,time*.11)*.075+wave(wp.xz*.071,-time*.3)*.055*near+wave(wp.xz*.24,time*.55)*.03*near*near;
 vec3 nr=normalize(vec3(-g.x,1.,-g.y));vec3 rf=reflect(v,nr);rf.y=abs(rf.y);
 float fr=.04+.96*pow(1.-clamp(dot(-v,nr),0.,1.),4.);
 vec3 c=mix(vec3(.018,.034,.075),skyBase(rf,sun)*.92,clamp(fr+.18,0.,1.));
 float az=clamp(dot(normalize(vec2(v.x,v.z)),normalize(vec2(sun.x,sun.z))),0.,1.);
 float path=pow(az,90.);
 float streak=vn(vec2(wp.x*.02+time*.2,wp.z*.11))*vn(vec2(wp.x*.075,wp.z*.33-time*.6));
 c+=vec3(1.,.6,.28)*path*(.14+1.7*smoothstep(.22,.55,streak));
 float s=max(dot(rf,sun),0.);c+=vec3(1.,.78,.45)*(pow(s,500.)*1.6)*(.4+near);
 c=mix(c,mix(haze,vec3(.6,.36,.32),pow(az,14.)),smoothstep(500.,1900.,d)*.9);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  }));
  sea.rotation.x = -Math.PI / 2;
  return sea;
}

// ------------------------------------------------------------------ uzak sıradağlar
/** Sırtlı bir dağ kütlesi: yumuşak gölgeli yükseklik ağı. */
export function massif(seed, w, depth, h, nx = 96, nz = 64) {
  const g = new THREE.PlaneGeometry(w, depth, nx, nz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w * 2, v = p.getZ(i) / depth * 2;
    const env = Math.max(0, 1 - (u * u * 0.9 + v * v * 1.1));
    let amp = 1, f = 1.7, sum = 0, norm = 0, prev = 1;
    for (let o = 0; o < 5; o++) {
      let r = 1 - Math.abs(noise3(u * f * 2.2 + seed, v * f * 1.2, o * 5.3) * 2 - 1); r = Math.pow(r, 1.5);
      sum += r * amp * prev; norm += amp; prev = 0.45 + r * 0.55; amp *= 0.52; f *= 2.07;
    }
    const peaks = 0.55 + noise3(u * 2.6 + seed * 3, 0.5, 0.5) * 0.9;
    p.setY(i, Math.pow(env, 0.85) * h * peaks * (0.28 + (sum / norm) * 1.15) - 4 + Math.min(0, env - 0.02) * h);
  }
  g.computeVertexNormals();
  return g;
}

export function mountainMaterial() {
  return new THREE.ShaderMaterial({
    fog: false, uniforms: { sun: { value: SUN }, haze: { value: HAZE } },
    vertexShader: 'varying vec3 wp,wn;varying float hy;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;hy=position.y;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 wp,wn;varying float hy;uniform vec3 sun,haze;${glsl}
void main(){vec3 v=wp-cameraPosition;float d=length(v);v/=d;
 vec3 n=normalize(wn+(vec3(vn(wp.xz*.09),0.,vn(wp.zy*.09+5.))-.5)*.8);
 float g=vn(wp.xz*.035+hy*.05),strata=vn(vec2(hy*.11+g*1.6,wp.x*.006));
 vec3 rock=vec3(.028,.036,.062)*(.55+strata*.7+g*.5);
 float ndl=max(dot(n,normalize(vec3(sun.x+.75,.32,sun.z+.55))),0.);
 vec3 c=rock*(.55+n.y*.75)+rock*vec3(5.5,2.7,1.9)*ndl*ndl;
 float rim=pow(max(dot(v,sun),0.),5.)*pow(1.-abs(dot(n,v)),2.);c+=vec3(.55,.24,.12)*rim*.5;
 float f=1.-exp(-max(0.,d-90.)*.00105);f=clamp(f+(1.-smoothstep(0.,55.,hy))*.22,0.,.95);
 c=mix(c,mix(haze,vec3(.62,.36,.34),pow(max(dot(v,sun),0.),9.)),f);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
}

// ------------------------------------------------------------------ lav
/** Koyu kabuk plakaları; yalnız aralıklar kızıl turuncu yanar, akıntı plakaları sürükler. */
export function lavaMaterial(tex, uniforms) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { time: uniforms.time, fogc: { value: HAZE }, rockMap: { value: tex.rock } },
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute float edge;varying vec2 q;varying float e;varying float fz;void main(){q=uv;e=edge;vec4 mv=modelViewMatrix*vec4(position,1.);fz=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: `varying vec2 q;varying float e;varying float fz;uniform float time;uniform vec3 fogc;uniform sampler2D rockMap;${glsl}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h21(i+g),h21(i+g+19.7));o=.5+.4*sin(time*.22+6.2831*o);float d=length(g+o-f);if(d<a){b=a;a=d;id=h21(i+g+3.1);}else if(d<b)b=d;}return vec3(a,b,id);}
void main(){vec2 p=q*.55+vec2(0.,-time*.11);
 p+=(vec2(vn(p*1.7),vn(p*1.7+9.))-.5)*.75+(vec2(vn(p*6.),vn(p*6.+4.))-.5)*.16;
 vec3 v=vor(p);float gap=v.y-v.x;float mid=1.-smoothstep(.15,.9,e);
 float tex=texture2D(rockMap,q*.21+vec2(0.,-time*.03)).g/${tex.rock.userData.mean.toFixed(4)};
 float open=.035+.12*vn(p*.8+3.)*mid;
 float crack=1.-smoothstep(open*.35,open,gap);
 float halo=1.-smoothstep(open,open+.34,gap);
 float melt=smoothstep(.66,.9,vn(q*.19+vec2(0.,-time*.07)))*mid;
 vec3 crust=vec3(.024,.016,.02)*clamp(.3+.7*tex,.25,2.4)+vec3(.5,.045,.006)*halo*halo*(.35+mid*.65)+vec3(.09,.008,.002)*mid*(1.-v.x);
 float pulse=.82+.18*sin(time*2.1+v.z*40.+q.y*.4);
 vec3 hot=mix(vec3(.85,.07,.004),vec3(2.5,.62,.05),smoothstep(.2,1.,crack)*(.35+.65*vn(q*1.3+time*.5)))*pulse;
 vec3 c=mix(crust,hot,crack);
 c=mix(c,hot*(.75+.5*vn(q*3.-time)),melt);
 float a=1.-smoothstep(.8,1.06,e+(vn(q*1.1)-.5)*.45);
 c=mix(c,fogc,clamp((fz-70.)/330.,0.,.6));
 gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
}
