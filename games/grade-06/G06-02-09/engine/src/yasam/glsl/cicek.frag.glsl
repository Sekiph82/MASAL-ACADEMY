// Uyuyan çiçeğin kabuğu ve damarları kaynak motorun sleeper.frag.glsl dosyasından uyarlandı.
// Organlar ayrı renk alır: öğrenci başçığı, tepeciği ve yumurtalığı biçiminden de renginden de ayırt edebilsin.
uniform sampler2D uReflection;
uniform float uCut;
uniform vec4 uDrive;
uniform vec4 uBoya;    // türün boya payları
uniform vec3 uHal;     // uyanma, meyve, solma
uniform vec2 uVurgu;   // parlayan organ, güç
uniform vec3 uPolen;   // bu türün polen rengi
varying vec3 vPos, vNormal;
varying vec2 vUv;
varying vec4 vInk;
varying float vOrgan;

void main() {
    vec3 p = vPos;
    if (uMirror>.5 && p.y<uLevel-.05) discard;
    vec3 v = normalize(cameraPosition-p);
    vec3 n = normalize(vNormal);
    bool under = dot(n,v)<0.;
    if (under) n = -n;
    float o = floor(vOrgan+.5), id = vInk.y, t = uTime, u = vUv.x;
    bool sheet = o>.5 && o<3.5;
    float across = 2.*vUv.y-1., w = abs(across);
    float climb = o<.5 ? .4*u : o<1.5 ? .24+.34*u : o<2.5 ? .4+.1*u : o<3.5 ? .44+.56*u : .5;
    float spine = across+.055*sin(6.*u+id)*sin(3.1416*u);
    float rib = 1.-smoothstep(.012,.075-.045*u,abs(spine));
    float bough = u*6.4+.3*sin(id)-abs(spine)*(1.05+1.25*abs(spine));
    float inside = smoothstep(.03,.17,u)*(1.-smoothstep(.87,.985,u));
    float branch = thread(bough,.052)*inside, twig = thread(2.*bough+.6*abs(spine),.043)*inside*smoothstep(.28,.6,w);
    float vein = sheet ? sat(rib+.86*branch+.55*twig) : 0.;
    vec2 q = knead(vec2(1.45*across+id,2.7*u-.07*t),.15*t);
    if (o<.5) { q = knead(vec2(2.*cos(TAU*vUv.y)+id,5.*u+sin(TAU*vUv.y)),.15*t); vein = thread(4.*vUv.y+4.6*u+.11*sin(7.*u+id),.1); }
    float band = .74*q.x+.21*sin(1.9*q.y), edge = o==3. ? max(smoothstep(.74,1.,w),smoothstep(.86,1.,u)) : 0.;
    float level = 1.24*uHal.x-.1;
    float wet = step(.0001,uHal.x)*smoothstep(-.085,.045,level-climb+.17*vein);
    float lead = (1.-smoothstep(.9,1.,uHal.x))*uHal.x*exp(-sq((level-climb+.07)*9.));
    vec4 fine = n4(vec2(11.*q.x+id,4.3*q.y));
    float fold = .5+.5*cos(TAU*band), silk = thread(band*6.4+.2*fine.x,.075);
    vec3 husk = mix(vec3(.43,.45,.56),vec3(.94,.90,.89),smoothstep(.1,.93,fold));
    husk *= .74+.3*u+.13*fine.y;
    husk = mix(husk,vec3(.27,.29,.40),.55*vein+.18*silk);
    vec3 body, crest;
    sheen(uBoya,body,crest);
    vec3 lush = folded(uBoya,1.3*band+.2*sin(1.7*q.y),.41*band+.12*u);
    lush = mix(lush,crest,sat(.55*sq(edge)+.2*silk+.25*smoothstep(.7,1.,u)*(o==3. ? 1. : .2)));
    lush = mix(lush,crest*1.15,vein*(.35+.3*fold));
    if (uBoya.w>.5) { float l=dot(lush,vec3(.3,.55,.15)); lush=mix(lush,vec3(1.25,.9,.06)*(.3+1.15*l),.86); crest=mix(crest,vec3(1.3,1.12,.5),.8); }
    float glow = .24;
    vec3 leafy = mix(vec3(.02,.21,.12),vec3(.25,.62,.2),.4*fold+.45*vein+.2*u);
    if (o<2.5) { lush = leafy; crest = vec3(.5,1.05,.45); glow = .06; }
    // Taç yaprağın dibi koyulaşır: ortadaki organlar öne çıkar.
    if (o==3.) lush = mix(lush*.38,lush,smoothstep(.04,.42,u));
    if (o==4.) { lush = mix(vec3(.95,.78,.62),vec3(1.05,.92,.6),u); glow = .1; }
    if (o==5.) { float grain = smoothstep(.35,.75,n4(vec2(31.*vUv.y+id,23.*u)).x+.2*fine.y); lush = mix(uPolen*.55,uPolen*1.35,grain); glow = .5; }
    if (o==6.) { float below = 1.-smoothstep(.36,.5,u); lush = mix(vec3(.98,.9,.72),vec3(.42,.74,.24),below);
        lush = mix(lush,mix(vec3(.92,.12,.09),vec3(1.05,.5,.1),fold*.5+.2*u),uHal.y*below); if (under) lush = mix(vec3(1.05,.86,.7),lush,.18); glow = under ? .22 : .08+.3*uHal.y*below; }
    if (o==7.) { lush = mix(vec3(.95,.36,.52),vec3(1.2,.75,.7),fold); glow = .2; }
    if (o==8.) { lush = mix(vec3(1.,.95,.82),vec3(.36,.17,.07),uHal.y); glow = .2*(1.-uHal.y); }
    // Döllenmeden sonra taç yapraklar solar; işi bitti.
    if (o==3. || o==4. || o==5.) lush = mix(lush,vec3(.42,.3,.24)*(.7+.4*fold),uHal.z);
    vec3 dye = mix(husk,lush*(1.+.16*fine.z),wet);
    float ridge = .022*rib+.007*branch+.011*fold+.005*fine.x+.012*edge;
    float resolved = 1.-smoothstep(.02,.07,fwidth(u)+.5*fwidth(across));
    if (sheet) n = normalize(mix(n,relief(p,n,ridge),resolved));
    vec3 receiver = p;
    if (sheet && dot(n,KEY)<0.) receiver -= n*.1;
    float sun = sunlit(receiver,n), rim = sq(1.-sat(dot(n,v)));
    float gloss = o==7. ? 1.3 : o==5. ? .3 : .62+.34*wet+.16*vein;
    vec3 color = litVarnish(dye,n,v,p,gloss,band,sun);
    if (sheet) {
        float back = sat(.2-.8*dot(n,KEY)), forward = sq(sat(dot(-v,SUN)));
        vec3 through = clamp(.75*dye+.1,0.,1.);
        color += through*exp(-(2.5-2.*through)*(.5+.4*vein))*vec3(1.3,.95,.74)*(.15+sun*back*(1.05+1.7*forward));
    }
    color += mix(sqrt(max(dye,0.)),vec3(1.,.86,.74),.3)*rim*(.2+.2*edge);
    color += wet*(lush*glow+(o<3.5 && o>2.5 ? crest*vein*.14 : vec3(0.)))*(1.-.7*uHal.z);
    color += lead*crest*(1.1+vein);
    if (uVurgu.y>0. && abs(o-uVurgu.x)<.5) color += (vec3(1.1,.95,.5)*.4+lush*.35)*uVurgu.y*(.55+.45*sin(4.*t));
    if (uMirror<.5) color += environmentLobe(uReflection,reflect(-v,n),2.1-.7*wet)*(.05+.25*rim);
    gl_FragColor = vec4(haze(glazeAt(p,color,uDrive),p,v),1.);
}
