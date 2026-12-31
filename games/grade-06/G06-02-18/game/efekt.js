// Termal Mühendis — toz, alev, kıvılcım, tahta izi ve arkadan gelen kül bulutu.
import * as THREE from './assets/three/three.module.js';
import { glsl, rockGeometry } from './sahne.js';

/** Tek çizim çağrılı parçacık havuzu. */
export function particles(n, { additive = false, gravity = -6, drag = 1.6, soft = 1 } = {}) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), size = new Float32Array(n), vel = new Float32Array(n * 3), life = new Float32Array(n), max = new Float32Array(n), grow = new Float32Array(n), base = new Float32Array(n), alpha = new Float32Array(n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('tint', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { scale: { value: 500 } },
    vertexShader: 'attribute float size;attribute vec4 tint;varying vec4 c;uniform float scale;void main(){c=tint;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(180.,size*scale/max(1.,-mv.z));gl_Position=projectionMatrix*mv;}',
    fragmentShader: `varying vec4 c;void main(){vec2 p=gl_PointCoord-.5;float a=smoothstep(.5,${(0.5 - 0.4 * soft).toFixed(2)},length(p))*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
  const points = new THREE.Points(g, m); points.frustumCulled = false; points.renderOrder = 3;
  let k = 0;
  return {
    points,
    emit(p, v, color, a, s, t, gr = 0) {
      const i = k = (k + 1) % n;
      pos.set([p.x, p.y, p.z], i * 3); vel.set([v.x, v.y, v.z], i * 3); col.set([color.r, color.g, color.b, a], i * 4); base[i] = s; size[i] = s; life[i] = max[i] = t; grow[i] = gr; alpha[i] = a;
    },
    step(dt) {
      const d = Math.max(0, 1 - drag * dt);
      for (let i = 0; i < n; i++) {
        if (life[i] <= 0) { size[i] = 0; continue; }
        life[i] -= dt;
        vel[i * 3] *= d; vel[i * 3 + 1] = vel[i * 3 + 1] * d + gravity * dt; vel[i * 3 + 2] *= d;
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        const u = Math.max(0, life[i] / max[i]); size[i] = base[i] * (1 + grow[i] * (1 - u)); col[i * 4 + 3] = alpha[i] * Math.min(1, u * 2.2);
      }
      g.attributes.position.needsUpdate = true; g.attributes.tint.needsUpdate = true; g.attributes.size.needsUpdate = true;
    },
    clear() { life.fill(0); size.fill(0); g.attributes.size.needsUpdate = true; },
  };
}

/** Tahtanın açtığı iz: koyu oluk ve iki yanında kabarık kenar. */
export function track(n = 220) {
  const offs = [-0.3, -0.21, -0.15, 0.15, 0.21, 0.3], shade = [0, 0.95, 0.5, 0.5, 0.95, 0];
  const pos = new Float32Array(n * offs.length * 3), col = new Float32Array(n * offs.length * 4), idx = [];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  for (let r = 0; r < n - 1; r++) for (let c = 0; c < offs.length - 1; c++) { const a = r * offs.length + c, b = a + 1, d = a + offs.length, e = d + 1; idx.push(a, d, b, b, d, e); }
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide }));
  mesh.frustumCulled = false; mesh.renderOrder = 2;
  const rows = [];
  const ridge = new THREE.Color(0x8a6670), groove = new THREE.Color(0x0c0710);
  return {
    mesh,
    add(x, y, z, on) {
      const last = rows[rows.length - 1];
      if (last && Math.hypot(last.x - x, last.z - z) < 0.55) return;
      rows.push({ x, y, z, on }); if (rows.length > n) rows.shift();
      for (let r = 0; r < n; r++) {
        const p = rows[r] || rows[rows.length - 1], q = rows[Math.min(rows.length - 1, r + 1)] || p, o = rows[Math.max(0, r - 1)] || p;
        const dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
        offs.forEach((w, c) => {
          const i = r * offs.length + c, side = c === 1 || c === 4;
          pos.set([p.x + nx * w, p.y + (side ? 0.07 : 0.025), p.z + nz * w], i * 3);
          const cc = side ? ridge : groove, fade = Math.min(1, r / 60) * (p.on && q.on ? 1 : 0) * (r < rows.length - 1 ? 1 : 0);
          col.set([cc.r, cc.g, cc.b, shade[c] * fade * (side ? 0.5 : 0.62)], i * 4);
        });
      }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
    },
    clear() { rows.length = 0; col.fill(0); g.attributes.color.needsUpdate = true; },
  };
}

/** Kül bulutu: ışıklandırılmış, kaynayan küme. Ön yüzü katı bir duvar gibi ilerler. */
export function ashCloud(count = 150) {
  const uniforms = { time: { value: 0 }, flash: { value: 0 } };
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const mat = new THREE.ShaderMaterial({
    uniforms, fog: false,
    vertexShader: `uniform float time;varying vec3 n;varying vec3 w;varying float k;${glsl}
float n3(vec3 p){return (vn(p.xy+p.z*7.31)+vn(p.yz+p.x*3.17)+vn(p.zx+p.y*5.43))/3.;}
void main(){vec3 p=position;float id=float(gl_InstanceID);
 float a=n3(p*2.1+vec3(id,time*.45,0.)),b=n3(p*5.3+vec3(0.,id,time*.8)),c=n3(p*11.+id);
 p*=1.+(a-.5)*.7+(b-.5)*.34+(c-.5)*.1;k=a*.55+b*.3+c*.15;
 vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.);w=wp.xyz;n=normalize(mat3(modelMatrix*instanceMatrix)*normalize(position+(vec3(a,b,c)-.5)*.9));
 gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `uniform float time,flash;varying vec3 n,w;varying float k;${glsl}
void main(){vec3 v=normalize(cameraPosition-w);vec3 nn=normalize(n);float f=abs(dot(nn,v));
 float g=fbm(w.xz*.55+w.y*.4+time*.3);
 float bil=vn(vec2(w.x+w.z,w.y)*1.5-time*.7)*.65+vn(vec2(w.x-w.z,w.y)*3.4)*.35, puf=vn(vec2(w.x-w.z,w.y)*.6+time*.25);
 if(f+(bil-.5)*.7<.42 && h21(gl_FragCoord.xy)>(f+(bil-.5)*.7)*2.2) discard;
 nn=normalize(nn+(vec3(bil,puf,g)-.5)*.9);f=abs(dot(nn,v));
 float sky=max(dot(nn,normalize(vec3(.35,.8,-.45))),0.),under=max(-nn.y*.8+.35,0.);
 vec3 c=vec3(.022,.012,.015)*(.6+g*1.1);
 c+=vec3(.2,.11,.085)*sky*sky*(.25+k*1.1);
 c+=vec3(1.1,.24,.02)*under*under*smoothstep(.55,.2,k)*1.5;
 c+=vec3(.55,.2,.06)*pow(1.-f,3.)*sky;
 c*=(.3+1.15*smoothstep(.3,.72,k))*(.4+1.3*bil)*(.6+.8*puf);
 c+=vec3(.7,.6,1.)*flash*smoothstep(.45,.75,g)*1.6;
 float d=length(cameraPosition-w);c=mix(c,vec3(.28,.14,.17),clamp((d-60.)/220.,0.,.55));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count); mesh.frustumCulled = false;
  let s = 913; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // x: yana, y: yükseklik, b: ön yüzden geriye, r: boy
  const P = Array.from({ length: count }, (_, i) => {
    // Kanatlar: kül yaklaştıkça yamacın iki yanından öne taşar ve ekranın kenarlarını kapatır.
    if (i % 5 === 0) { const side = i % 10 ? 1 : -1; return { x: side * (19 + rnd() * 22), h: rnd() * rnd() * 16, b: -rnd() * 38, r: 2.6 + rnd() * 3, ph: rnd() * 6.3, sp: 0.5 + rnd(), wing: true }; }
    const front = i < count * 0.55, x = (rnd() - 0.5) * (front ? 62 : 84), h = front ? rnd() * rnd() * 17 : 4 + rnd() * 30;
    return { x, h, b: front ? rnd() * 6 + h * 0.25 : 10 + rnd() * 24 + h * 0.3, r: front ? 2.2 + rnd() * 2.8 : 5 + rnd() * 6, ph: rnd() * 6.3, sp: 0.5 + rnd() };
  });
  const dummy = new THREE.Object3D(), bolts = [];
  return {
    mesh, uniforms,
    /** frontZ: ön yüzün dünya z'si; groundAt(x, s): zemin yüksekliği. */
    update(t, frontS, cx, groundAt, near = 0) {
      uniforms.time.value = t;
      uniforms.flash.value = Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 5.7) - 0.82) * 6;
      P.forEach((p, i) => {
        // Dipte öne kaynar: küreler yuvarlanarak öne çıkıp yukarı kıvrılır.
        const roll = (t * p.sp * 0.55 + p.ph) % 6.283, back = p.b + Math.cos(roll) * 1.8 - p.r * 0.7;
        const ss = frontS - back, x = cx + p.x + Math.sin(t * 0.6 + p.ph) * 1.2;
        dummy.position.set(x, groundAt(cx + p.x * 0.4, ss) + p.h + p.r * 0.45 + Math.sin(roll) * 1.3, -ss);
        dummy.scale.setScalar(p.r * (1 + 0.12 * Math.sin(t * 1.9 + p.ph)) * (p.wing ? Math.max(0.001, Math.min(1, near * 1.6 - 0.25)) : 1));
        dummy.rotation.set(-t * p.sp * 0.5 + p.ph, p.ph, Math.sin(t * 0.3 + p.ph));
        dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      return bolts;
    },
  };
}

/** Lav bombası: yerde kızıl halka, sonra gökten taş. */
export function bombs(scene) {
  const rock = rockGeometry(41, 2, 0.5);
  const hot = new THREE.MeshStandardMaterial({ color: 0x2a1210, emissive: 0xff5a12, emissiveIntensity: 1.5, roughness: 0.8, flatShading: true });
  const ring = new THREE.RingGeometry(1.5, 2.2, 40); ring.rotateX(-Math.PI / 2);
  const disc = new THREE.CircleGeometry(1.5, 30); disc.rotateX(-Math.PI / 2);
  const pool = Array.from({ length: 4 }, () => {
    const g = new THREE.Group();
    const r = new THREE.Mesh(rock, hot), o = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xff7a22, transparent: true, depthTest: false })), d = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: 0xff3a08, transparent: true, opacity: 0.3, depthTest: false }));
    o.renderOrder = d.renderOrder = 4; g.add(o, d); scene.add(g, r); g.visible = r.visible = false;
    return { g, r, o, d, life: 0 };
  });
  return {
    update(list, posOf, t) {
      let k = 0;
      for (const b of list) {
        if (b.done || b.t < 0 || k >= pool.length) continue;
        const e = pool[k++], p = posOf(b);
        e.g.visible = e.r.visible = true;
        e.g.position.set(p.x, p.y + 0.12, p.z);
        const u = 1 - b.t / 1.8;
        e.o.material.opacity = 0.5 + 0.5 * Math.sin(t * 18); e.d.scale.setScalar(0.2 + u * 0.8);
        e.r.position.set(p.x + (1 - u) * 9, p.y + 0.5 + (1 - u * u) * 36, p.z - (1 - u) * 12);
        e.r.rotation.set(t * 4, t * 3, 0); e.r.scale.setScalar(0.85);
      }
      for (; k < pool.length; k++) pool[k].g.visible = pool[k].r.visible = false;
    },
    clear() { pool.forEach((e) => (e.g.visible = e.r.visible = false)); },
  };
}
