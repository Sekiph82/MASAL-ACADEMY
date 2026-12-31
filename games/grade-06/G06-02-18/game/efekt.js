// Termal Mühendis — toz, alev, kıvılcım, tahta izi ve arkadan gelen kül bulutu.
import * as THREE from './assets/three/three.module.js';
import { glsl, rockGeometry } from './sahne.js';

/** Tek çizim çağrılı parçacık havuzu. */
export function particles(n, { additive = false, gravity = -6, drag = 1.6, soft = 1, max: cap = 180 } = {}) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), size = new Float32Array(n), vel = new Float32Array(n * 3), life = new Float32Array(n), max = new Float32Array(n), grow = new Float32Array(n), base = new Float32Array(n), alpha = new Float32Array(n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('tint', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { scale: { value: 500 } },
    vertexShader: `attribute float size;attribute vec4 tint;varying vec4 c;uniform float scale;void main(){c=tint;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(${cap}.,size*scale/max(1.,-mv.z));gl_Position=projectionMatrix*mv;}`,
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
  const ridge = new THREE.Color(0x6a5058), groove = new THREE.Color(0x07050a);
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

/** Kül için kesintisiz gürültü dokusu (r: iri yumak, g: ince kıvrım). */
function billowTexture(n = 256) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), img = g.createImageData(n, n);
  const hash = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const w = (u, v) => hash(((u % p) + p) % p, ((v % p) + p) % p, s); return (w(i, j) * (1 - a) + w(i + 1, j) * a) * (1 - b) + (w(i, j + 1) * (1 - a) + w(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let big = 0, fine = 0, amp = 0.55;
    for (let o = 0; o < 4; o++) { const p = 5 << o; big += amp * (1 - Math.abs(vn(x / n * p, y / n * p, p, o) * 2 - 1)); fine += amp * vn(x / n * p * 2, y / n * p * 2, p * 2, o + 9); amp *= 0.5; }
    img.data.set([Math.min(255, big * 255), Math.min(255, fine * 255), 0, 255], (y * n + x) * 4);
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/** Kül bulutu: kameraya dönük, yumuşak kenarlı, ışıklı yumaklar; arkadan öne sıralanır, dibi yere karışır. */
export function ashCloud(count = 150) {
  const uniforms = { time: { value: 0 }, flash: { value: 0 }, billow: { value: billowTexture() } };
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const centre = new Float32Array(count * 4), extra = new Float32Array(count * 4);
  const aC = new THREE.InstancedBufferAttribute(centre, 4).setUsage(THREE.DynamicDrawUsage), aE = new THREE.InstancedBufferAttribute(extra, 4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('centre', aC); geo.setAttribute('extra', aE);
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec4 centre,extra;varying vec2 q;varying vec4 e;varying vec3 wp;
void main(){q=position.xy;e=extra;float r=centre.w;
 vec4 mv=viewMatrix*vec4(centre.xyz,1.);mv.xy+=position.xy*r*1.18;
 wp=(inverse(viewMatrix)*mv).xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float time,flash;uniform sampler2D billow;varying vec2 q;varying vec4 e;varying vec3 wp;
void main(){float seed=e.x,spin=e.y,ground=e.z,thin=e.w;
 float c=cos(spin),s=sin(spin);vec2 p=mat2(c,s,-s,c)*q;
 vec2 uv=p*.34+vec2(seed*.37,seed*.61);
 vec2 a=texture2D(billow,uv+vec2(0.,-time*.045)).rg, b=texture2D(billow,uv*2.2+vec2(time*.03,-time*.09)+a*.12).rg;
 float n=a.r*.68+b.r*.32;
 float rr=length(q)*1.18+(.55-n)*.78;
 float al=smoothstep(1.03,.6,rr);
 al*=smoothstep(-.3,2.2,wp.y-ground)*thin;
 if(al<.004)discard;
 vec3 nn=normalize(vec3(q*1.18+(vec2(a.g,b.g)-.5)*1.5,sqrt(max(.05,1.-min(1.,dot(q,q))))));
 float top=max(dot(nn,normalize(vec3(-.35,.8,.45))),0.), under=max(dot(nn,normalize(vec3(.15,-.9,.3))),0.);
 float fold=smoothstep(.42,.8,n);
 vec3 col=vec3(.022,.016,.02)+vec3(.15,.115,.12)*top*top*(.3+fold*1.1)+vec3(.035,.03,.042)*fold;
 col+=vec3(.95,.22,.025)*under*under*(1.-fold)*smoothstep(7.,0.,wp.y-ground)*.8;
 col+=vec3(.42,.2,.11)*smoothstep(.55,.98,rr)*(.25+top);
 col+=vec3(.32,.28,.62)*flash*smoothstep(.74,.95,b.r)*fold;
 float d=length(cameraPosition-wp);col=mix(col,vec3(.11,.1,.16),clamp((d-60.)/230.,0.,.6));
 gl_FragColor=vec4(col,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2.5;
  geo.instanceCount = count;
  let s = 913; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // x: yana, h: yükseklik, b: ön yüzden geriye, r: boy
  const P = Array.from({ length: count }, (_, i) => {
    // Kanatlar: kül yaklaştıkça yamacın iki yanından öne taşar ve ekranın kenarlarını kapatır.
    if (i % 5 === 0) { const side = i % 10 ? 1 : -1; return { x: side * (17 + rnd() * 22), h: rnd() * rnd() * 14, b: -rnd() * 36, r: 3 + rnd() * 3.4, ph: rnd() * 6.3, sp: 0.5 + rnd(), wing: true }; }
    const front = i < count * 0.6, x = (rnd() - 0.5) * (front ? 58 : 86), h = front ? rnd() * rnd() * 18 : 5 + rnd() * 30;
    return { x, h, b: front ? rnd() * 6 + h * 0.25 : 10 + rnd() * 24 + h * 0.3, r: front ? 2.4 + rnd() * 3 : 5.5 + rnd() * 6, ph: rnd() * 6.3, sp: 0.5 + rnd() };
  });
  const live = P.map(() => ({ x: 0, y: 0, z: 0, r: 0, g: 0, d: 0, p: null }));
  const eye = new THREE.Vector3();
  return {
    mesh, uniforms,
    /** frontS: ön yüzün yolu; groundAt(x, s): zemin yüksekliği; cam: sıralama için kamera. */
    update(t, frontS, cx, groundAt, near = 0, cam = null, side = null) {
      uniforms.time.value = t;
      uniforms.flash.value = Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 5.7) - 0.82) * 6;
      if (cam) eye.copy(cam.position);
      P.forEach((p, i) => {
        // Dipte öne kaynar: yumaklar yuvarlanarak öne çıkıp yukarı kıvrılır.
        const roll = (t * p.sp * 0.55 + p.ph) % 6.283, back = p.b + Math.cos(roll) * 1.8 - p.r * 0.7;
        const ss = frontS - back, o = live[i];
        o.x = cx + p.x * (p.wing ? 1 - 0.38 * near : 1) + Math.sin(t * 0.6 + p.ph) * 1.2; o.z = -ss; o.g = groundAt(cx + p.x * 0.4, ss);
        o.y = o.g + (p.h + p.r * 0.45) * (1 + near * 0.9) + Math.sin(roll) * 1.3;
        // Yandan bastıran duvar: ön yüz yola paraleldir, dir yönüne doğru derinleşir.
        if (side) { o.x = cx + side.dir * (back + p.r * 0.9); o.z = -(frontS + p.x * 0.55); o.g = groundAt(cx, -o.z); o.y = o.g + p.h * 0.8 + p.r * 0.45 + Math.sin(roll); }
        o.r = p.r * (1 + 0.12 * Math.sin(t * 1.9 + p.ph)) * (p.wing ? Math.max(0.001, Math.min(1, near * 1.6 - 0.25)) : 1);
        o.d = (o.x - eye.x) ** 2 + (o.y - eye.y) ** 2 + (o.z - eye.z) ** 2; o.p = p;
      });
      const order = live.slice().sort((a, b) => b.d - a.d);
      order.forEach((o, i) => {
        centre.set([o.x, o.y, o.z, o.r], i * 4);
        // Kameranın dibindeki yumak incelir: ekran tek renge boğulmaz.
        extra.set([o.p.ph, o.p.sp * 0.22 * t * (o.p.ph > 3 ? 1 : -1) + o.p.ph, o.g, Math.min(1, Math.max(0.12, (Math.sqrt(o.d) - o.r * 0.8) / 6))], i * 4);
      });
      aC.needsUpdate = true; aE.needsUpdate = true;
    },
  };
}

/** Tahtanın altından yalayan alev dilleri. */
export function flames() {
  const uniforms = { time: { value: 0 }, k: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'attribute float ph;varying vec2 q;varying float p;void main(){q=uv;p=ph;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float time,k;varying vec2 q;varying float p;${glsl}
void main(){float y=q.y,x=q.x*2.-1.;
 float n=fbm(vec2(q.x*5.+p*7.,y*2.4-time*4.2))+.35*vn(vec2(q.x*13.+p,y*7.-time*9.));
 float body=(n-.32)*2.1-y*1.35-x*x*x*x*.9+(k-.55)*.55;
 float a=smoothstep(0.,.42,body);if(a<.01)discard;
 vec3 c=mix(vec3(.4,.012,.0),vec3(.95,.15,.004),smoothstep(.05,.45,body));c=mix(c,vec3(1.25,.45,.04),smoothstep(.6,1.15,body));
 gl_FragColor=vec4(c,a*min(1.,k*1.5)*.6);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
  });
  // Tahta boyunca (yerel z) iki yan perde ve dört çapraz dil; uçları geriye (+z) yatık.
  const pos = [], uv = [], ph = [], idx = [];
  const quad = (a, b, c, d, seed) => { const n = pos.length / 3; pos.push(...a, ...b, ...c, ...d); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ph.push(seed, seed, seed, seed); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  for (const sx of [-1, 1]) quad([sx * 0.16, 0.0, -0.85], [sx * 0.19, 0.0, 0.95], [sx * 0.34, 0.5, 1.45], [sx * 0.26, 0.46, -0.45], sx * 1.7);
  for (let i = 0; i < 4; i++) { const z = -0.5 + i * 0.42; quad([-0.32, 0, z], [0.32, 0, z], [0.3, 0.55, z + 0.45], [-0.3, 0.55, z + 0.45], i * 2.3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 3; mesh.visible = false; mesh.frustumCulled = false;
  return { mesh, set(t, k) { uniforms.time.value = t; uniforms.k.value = k; mesh.visible = k > 0.03; } };
}

/** Lav fıskiyesi: kızıl turuncu damlalar, arkalarında sönen iz. Yol zamanın işlevidir. */
export function fountain(perSpot = 46, tail = 6) {
  const spots = 3, n = spots * perSpot * tail;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), size = new Float32Array(n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('tint', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { scale: { value: 500 } },
    vertexShader: 'attribute float size;attribute vec4 tint;varying vec4 c;uniform float scale;void main(){c=tint;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(90.,size*scale/max(1.,-mv.z));gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d)*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  });
  const points = new THREE.Points(g, m); points.frustumCulled = false; points.renderOrder = 3;
  const h = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  return {
    points,
    update(time, list) {
      for (let f = 0; f < spots; f++) {
        const at = list[f];
        for (let i = 0; i < perSpot; i++) {
          const id = f * perSpot + i, life = 1.7 + h(id, 1) * 1.4, t0 = ((time + h(id, 2) * life) % life);
          const vx = (h(id, 3) - 0.5) * 7, vz = (h(id, 4) - 0.5) * 7, vy = 8 + h(id, 5) * 11;
          for (let k = 0; k < tail; k++) {
            const j = id * tail + k, t = t0 - k * 0.055;
            if (!at || t < 0) { size[j] = 0; continue; }
            pos.set([at.x + vx * t, at.y + 0.3 + vy * t - 8 * t * t, at.z + vz * t], j * 3);
            const u = k / tail, hot = Math.max(0, 1 - t / 0.9);
            col.set([0.85 + hot * 0.45, 0.09 + hot * 0.22, 0.006, (1 - u) * 0.85], j * 4);
            size[j] = (0.55 + h(id, 6) * 0.8) * (1 - u * 0.72);
          }
        }
      }
      g.attributes.position.needsUpdate = true; g.attributes.tint.needsUpdate = true; g.attributes.size.needsUpdate = true;
    },
  };
}

/** Lav bombası: yerde kızıl halka, sonra gökten taş. */
export function bombs(scene) {
  const rock = rockGeometry(41, 6, 0.55);
  const hot = new THREE.MeshStandardMaterial({ color: 0x3a1a14, emissive: 0x5a1402, emissiveIntensity: 1, roughness: 0.8, flatShading: true });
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
