uniform float uTime;
uniform vec3 uSallan; // salınım gücü, uyanma, evre
attribute vec4 ink;
attribute float organ;
varying vec3 vPos, vNormal;
varying vec2 vUv;
varying vec4 vInk;
varying float vOrgan;
void main() {
    vec3 p = (modelMatrix*vec4(position,1.)).xyz;
    float h = position.y, u = uv.x, t = uTime+uSallan.z;
    float petal = step(2.5,organ)*step(organ,3.5), leaf = step(.5,organ)*step(organ,2.5);
    vec2 wind = vec2(sin(.83*t)+.35*sin(1.9*t+1.),cos(.67*t+.6)+.3*sin(1.6*t))*.021*uSallan.x;
    p.xz += wind*h;
    p.y += uSallan.x*(petal*.05*u*u*sin(1.17*t+ink.y)+leaf*.03*u*u*sin(.9*t+ink.y*2.));
    vPos = p; vUv = uv; vInk = ink; vOrgan = organ;
    vNormal = mat3(modelMatrix)*normal;
    gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}
