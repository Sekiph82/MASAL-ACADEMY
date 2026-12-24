attribute vec4 renk; // renk ve parlaklık
varying vec3 vPos, vNormal, vYer;
varying vec4 vRenk;
void main() {
    mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
    m = m*instanceMatrix;
    #endif
    vec4 q = m*vec4(position,1.);
    vPos = q.xyz; vYer = position; vRenk = renk;
    vNormal = mat3(m)*normal;
    gl_Position = projectionMatrix*viewMatrix*q;
}
