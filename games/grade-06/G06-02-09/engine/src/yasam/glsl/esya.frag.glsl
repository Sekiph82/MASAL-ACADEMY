// Tohum, toprak, buz, yatak: motorun aynı verniği, düz renkle.
uniform vec3 uTon;     // çarpan renk
uniform float uParla;  // kendi ışığı
uniform float uOrt;    // 1 dolu, altı saydam
uniform float uPuruz;  // toprak dokusu
varying vec3 vPos, vNormal, vYer;
varying vec4 vRenk;
void main() {
    if (uMirror>.5 && vPos.y<uLevel-.05) discard;
    vec3 v = normalize(cameraPosition-vPos), n = normalize(vNormal);
    if (dot(n,v)<0.) n = -n;
    vec4 a = n4(vYer.xy*3.1+vYer.z), b = n4(vYer.zy*7.3+vYer.x*2.);
    vec3 dye = vRenk.rgb*uTon*(1.+uPuruz*(.8*a.x+.7*b.y)+.05*a.z);
    if (uPuruz>.2) dye = mix(dye,dye*2.1+.03,smoothstep(.62,.72,b.x)*.5);
    float sun = sunlit(vPos,n), rim = sq(1.-sat(dot(n,v)));
    vec3 color = litVarnish(dye,n,v,vPos,vRenk.a,a.y+vYer.y,.4+.6*sun);
    color += dye*(.1+uParla)+sqrt(max(dye,0.))*rim*(.16+.5*uParla);
    float alpha = uOrt<1. ? sat(uOrt+.75*rim) : 1.;
    gl_FragColor = vec4(haze(color,vPos,v),alpha);
}
