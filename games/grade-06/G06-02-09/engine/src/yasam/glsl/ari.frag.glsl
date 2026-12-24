// Mırıl'ın tüyü: iç içe katmanlar, her katmanda seyrelen kıllar. Polen kıllara takılır; rengi hangi çiçekten geldiğini söyler.
uniform vec3 uPolenRenk;
uniform float uPolenVar;
varying vec3 vPos, vNormal, vYer;
varying float vKat, vBolum;
float karma(vec3 p) { p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
void main() {
    if (uMirror>.5 && vPos.y<uLevel-.05) discard;
    vec3 yon = normalize(vYer-(vBolum>1.5 ? vec3(0.,.08,.42) : vBolum>.5 ? vec3(0.) : vec3(0.,-.03,-.5)));
    vec3 h = floor(yon*46.);
    float kil = karma(h+vBolum*17.);
    float ic = length(fract(yon*46.)-.5);
    if (vKat>.02 && (kil<.12+.55*vKat || ic>.62*(1.08-vKat))) discard;
    vec3 v = normalize(cameraPosition-vPos), n = normalize(vNormal);
    float serit = vBolum<.5 ? smoothstep(-.12,.12,sin(17.*(vYer.z+.5)+1.1)) : vBolum<1.5 ? smoothstep(-.1,.02,vYer.z+.04*sin(9.*vYer.x)) : .82;
    vec3 bal = mix(vec3(1.02,.45,.035),vec3(1.2,.72,.16),kil), koyu = vec3(.05,.022,.045);
    vec3 dye = mix(koyu,bal,serit);
    if (vBolum<.5) dye = mix(dye,vec3(1.1,1.02,.9),smoothstep(-.78,-.86,vYer.z));
    if (vBolum>1.5) dye = mix(dye,vec3(1.12,.86,.5),smoothstep(.56,.66,vYer.z));
    float tane = step(.74-.3*uPolenVar,karma(floor(yon*17.)+5.))*step(length(fract(yon*17.)-.5),.36);
    float alt = smoothstep(.35,-.2,yon.y)*(vBolum>1.5 ? .5 : 1.);
    float polen = uPolenVar*tane*alt*step(.3,vKat);
    dye = mix(dye*(.42+.58*vKat),uPolenRenk*1.15,polen);
    float sun = sunlit(vPos,n), rim = sq(1.-sat(dot(n,v)));
    vec3 color = litVarnish(dye,n,v,vPos,.16,.3,.45+.55*sun);
    color += dye*(.16+.5*rim)+vec3(1.,.72,.4)*rim*rim*.35*vKat+uPolenRenk*polen*.35;
    gl_FragColor = vec4(haze(color,vPos,v),uMirror);
}
