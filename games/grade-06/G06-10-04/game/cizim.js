// Takım Menajeri — küçük WebGL çizici: perspektifli zemin, ayakta duran resim kartları ve gökyüzü.
// Dış kitaplık yok. Dünya: x boy, y yükseklik, z derinlik (+z kameraya yakın).
(() => {
  'use strict';
  const VS = `attribute vec3 p;attribute vec2 u;attribute float a;uniform vec4 cam;uniform vec3 scr;uniform float flat2;
varying vec2 v;varying float al;varying vec3 wp;
void main(){v=u;al=a;wp=p;
 if(flat2>.5){gl_Position=vec4(p.x/scr.x*2.-1.,1.-p.y/scr.y*2.,0.,1.);return;}
 float d=cam.z-p.z;
 gl_Position=vec4(2.*cam.w*(p.x-cam.x)/scr.x,(1.-2.*scr.z/scr.y)*d-2.*cam.w*(cam.y-p.y)/scr.y,0.,d);}`;
  const FS = `precision mediump float;varying vec2 v;varying float al;uniform sampler2D tex;uniform vec4 tint;uniform vec3 lit;
void main(){vec4 c=texture2D(tex,v)*al;c.rgb=mix(c.rgb,tint.rgb*c.a,tint.a)*lit;if(c.a<.01)discard;gl_FragColor=c;}`;
  const GS = `precision mediump float;varying vec3 wp;uniform sampler2D grass;uniform sampler2D lines;uniform sampler2D shade;
uniform float time;uniform vec2 half_;uniform vec3 lit;
void main(){
 vec3 g=texture2D(grass,wp.xz/4.6).rgb;
 vec3 g2=texture2D(grass,wp.zx/23.+.37).rgb;
 g=mix(g,g2,.45);
 // ılık, tozlu yaz sonu çimeni: neon değil
 float stripe=step(.5,fract((wp.x+half_.x)/8.));
 g*=mix(.96,1.04,stripe);
 float grey=dot(g,vec3(.3,.55,.15));
 g=mix(vec3(grey),g,.66)*vec3(1.2,1.06,.78)+vec3(.045,.025,0.);
 float patch_=texture2D(shade,wp.zx*vec2(.013,.021)+.41).r;
 g=mix(g,vec3(.66,.6,.3),patch_*.16);
 // büyük, yumuşak ağaç gölgeleri sahanın üstünde yavaşça kayar (main.js aynı hesabı oyunculara uygular)
 float s=texture2D(shade,wp.xz*vec2(.019,.029)+vec2(time*.0021,time*.0008)).r;
 float near=smoothstep(6.,15.,wp.z);
 float dark=clamp(s*.92+near*.28,0.,1.);
 g*=mix(vec3(1.08,1.05,.95),vec3(.52,.62,.64),dark);
 vec2 lu=(wp.xz+half_+1.)/(2.*half_+2.);
 if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){float l=texture2D(lines,lu).a;g=mix(g,vec3(.94,.93,.82)*(1.-dark*.3),l*.68);}
 // sahanın arkasında kaldırım, yol ve yokuşa tırmanan (daralan) arnavut kaldırımlı sokak
 if(wp.z<-19.4&&(wp.z>-26.||abs(wp.x+1.)<4.5+(-26.-wp.z)*-.06)){ // gerisi bahçe çimeni: yukarıdan bakışta düz boz bir alan kalmaz
  float road=step(wp.z,-22.6);
  vec2 cell=floor(vec2(wp.x*1.6+step(1.,mod(floor(wp.z*1.6),2.))*.5,wp.z*1.6));
  float n=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
  vec3 stone=mix(vec3(.74,.66,.52),vec3(.83,.75,.6),n);
  vec3 tar=mix(vec3(.69,.6,.47),vec3(.76,.67,.53),n);
  g=mix(stone,tar,road);
  g*=1.-.1*s;
 }
 gl_FragColor=vec4(g*lit,1.);}`;

  function make(canvas) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const program = (vs, fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'u'); gl.bindAttribLocation(p, 2, 'a');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const loc = {};
      for (const n of ['cam', 'scr', 'flat2', 'tex', 'tint', 'grass', 'lines', 'shade', 'time', 'half_', 'lit']) loc[n] = gl.getUniformLocation(p, n);
      return { p, loc };
    };
    let sprite, ground, buffer;
    const data = new Float32Array(6 * 6);
    /** Çizicinin ekran kartındaki her şeyi; bağlam geri gelince yeniden kurulur. */
    function setup() {
      sprite = program(VS, FS); ground = program(VS, GS);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const [i, n, o] of [[0, 3, 0], [1, 2, 12], [2, 1, 20]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 24, o); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    }
    setup();
    const view = { lit: [1, 1, 1], W: 1, H: 1, cx: 0, camH: 6, camZ: 22, f: 1000, yh: 200 };

    const made = []; // bağlam kaybolursa resimler aynı nesnelere yeniden yüklenir
    function texture(source, { repeat = false } = {}) {
      const out = { t: upload(source, repeat), w: source.width, h: source.height };
      made.push({ out, source, repeat });
      return out;
    }
    function upload(source, repeat) {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      const pot = (n) => (n & (n - 1)) === 0;
      const mip = pot(source.width) && pot(source.height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat && mip ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat && mip ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    // Tarayıcı ekran kartı bağlamını alırsa saha boş kalmasın: geri istenir ve her şey yeniden kurulur.
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { setup(); current = null; for (const m of made) m.out.t = upload(m.source, m.repeat); });
    let current = null;
    const use = (pr) => {
      if (current === pr) return;
      current = pr; gl.useProgram(pr.p);
      gl.uniform4f(pr.loc.cam, view.cx, view.camH, view.camZ, view.f);
      gl.uniform3f(pr.loc.scr, view.W, view.H, view.yh);
      gl.uniform3fv(pr.loc.lit, view.lit);
    };
    const write = (c, uv, alpha) => {
      const order = [0, 1, 2, 0, 2, 3];
      for (let i = 0; i < 6; i++) { const k = order[i]; data.set([c[k][0], c[k][1], c[k][2] || 0, uv[k][0], uv[k][1], alpha], i * 6); }
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
    /** Köşeler sol üstten saat yönünde. o: {alpha, uv, flip, tint:[r,g,b,miktar], screen} */
    function quad(tex, corners, o = {}) {
      use(sprite);
      gl.uniform1f(sprite.loc.flat2, o.screen ? 1 : 0);
      gl.uniform4fv(sprite.loc.tint, o.tint || [0, 0, 0, 0]);
      gl.uniform3fv(sprite.loc.lit, o.lit || view.lit);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.uniform1i(sprite.loc.tex, 0);
      let uv = o.uv || UV;
      if (o.flip) uv = [uv[1], uv[0], uv[3], uv[2]];
      write(corners, uv, o.alpha ?? 1);
    }
    /** Ayakta duran resim: x,z ayak noktası, w×h metre; ax, ay resim içindeki ayak noktası (0..1). */
    function stand(tex, x, z, w, h, o = {}) {
      const ax = o.ax ?? 0.5, ay = o.ay ?? 1, y = o.y || 0;
      const l = x - w * (o.flip ? 1 - ax : ax), t = y + h * ay;
      const s = o.sway || 0; // rüzgâr: yalnız tepe köşeleri sallanır
      quad(tex, [[l + s, t, z], [l + w + s, t, z], [l + w, t - h, z], [l, t - h, z]], o);
    }
    /** Yere yatık resim (gölge, halka, işaret). */
    function flat(tex, x, z, w, d, o = {}) {
      quad(tex, [[x - w / 2, 0.01, z - d / 2], [x + w / 2, 0.01, z - d / 2], [x + w / 2, 0.01, z + d / 2], [x - w / 2, 0.01, z + d / 2]], o);
    }
    function drawGround(grass, lines, shade, time, halfL, halfW) {
      use(ground);
      gl.uniform1f(ground.loc.flat2, 0);
      [[grass, 'grass'], [lines, 'lines'], [shade, 'shade']].forEach(([t, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(ground.loc[n], i); });
      gl.uniform1f(ground.loc.time, time);
      gl.uniform2f(ground.loc.half_, halfL, halfW);
      const far = -60, near = view.camZ - 4, x0 = view.cx - 70, x1 = view.cx + 70;
      write([[x0, 0, far], [x1, 0, far], [x1, 0, near], [x0, 0, near]], UV, 1);
    }
    function begin(W, H, cam) {
      Object.assign(view, { W, H }, cam);
      current = null;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.45, 0.68, 0.9, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    }
    /** Dünya noktasının ekran (CSS pikseli) karşılığı; s = o derinlikte 1 metre kaç piksel. */
    function project(x, y, z) {
      const d = view.camZ - z, s = view.f / d;
      return { x: view.W / 2 + (x - view.cx) * s, y: view.yh + (view.camH - y) * s, s };
    }
    return { gl, view, lost: () => gl.isContextLost(), texture, quad, stand, flat, ground: drawGround, begin, project };
  }
  window.CIZIM = { make };
})();
