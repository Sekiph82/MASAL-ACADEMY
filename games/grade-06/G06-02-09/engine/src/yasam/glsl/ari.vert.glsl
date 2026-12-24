uniform float uTime, uRuzgar;
attribute float kat;   // tüy katmanı 0–1
attribute float bolum; // 0 karın, 1 göğüs, 2 baş
varying vec3 vPos, vNormal, vYer;
varying float vKat, vBolum;
void main() {
    float len = bolum>1.5 ? .05 : bolum>.5 ? .135 : .085;
    vec3 droop = vec3(.35*sin(uTime*3.+position.x*5.)*uRuzgar,-.42,-.55-uRuzgar);
    vec3 q = position+normal*len*kat+droop*len*kat*kat;
    vYer = position; vKat = kat; vBolum = bolum;
    vec4 w = modelMatrix*vec4(q,1.);
    vPos = w.xyz; vNormal = mat3(modelMatrix)*normal;
    gl_Position = projectionMatrix*viewMatrix*w;
}
