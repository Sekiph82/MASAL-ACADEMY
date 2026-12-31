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
  const FS = `precision mediump float;varying vec2 v;varying float al;uniform sampler2D tex;uniform vec4 tint;
void main(){vec4 c=texture2D(tex,v)*al;c.rgb=mix(c.rgb,tint.rgb*c.a,tint.a);if(c.a<.01)discard;gl_FragColor=c;}`;
  const GS = `precision mediump float;varying vec3 wp;uniform sampler2D grass;uniform sampler2D lines;uniform sampler2D shade;
uniform float time;uniform vec2 half_;
void main(){
 vec3 g=texture2D(grass,wp.xz/4.6).rgb;
 vec3 g2=texture2D(grass,wp.zx/23.+.37).rgb;
 g=mix(g,g2,.35);
 // biçilmiş çim şeritleri ve ılık öğle sonrası rengi
 float stripe=step(.5,fract((wp.x+half_.x)/8.));
 g*=mix(.94,1.07,stripe);
 g=mix(vec3(dot(g,vec3(.33))),g,.93)*(1.+(g.g-.42)*.5);
 g=g*vec3(1.16,1.12,.82)+vec3(.015,.02,0.);
 // ağaç gölgeleri: rüzgârla hafifçe kımıldar
 vec2 sway=vec2(sin(time*.9+wp.z*.6),cos(time*.7+wp.x*.4))*.0035;
 float s=texture2D(shade,wp.xz*vec2(.031,.05)+sway).r;
 float near=smoothstep(3.,13.,wp.z);
 float far=smoothstep(-9.,-17.,wp.z);
 float dark=clamp(s*.95+near*.3,0.,1.);
 g*=mix(vec3(1.1,1.07,.95),vec3(.45,.6,.66),dark);
 g=mix(g,vec3(.72,.78,.42),far*.3);
 vec2 lu=(wp.xz+half_+1.)/(2.*half_+2.);
 if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){float l=texture2D(lines,lu).a;g=mix(g,vec3(.95,.96,.84)*(1.-dark*.3),l*.75);}
 gl_FragColor=vec4(g,1.);}`;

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
      for (const n of ['cam', 'scr', 'flat2', 'tex', 'tint', 'grass', 'lines', 'shade', 'time', 'half_']) loc[n] = gl.getUniformLocation(p, n);
      return { p, loc };
    };
    const sprite = program(VS, FS), ground = program(VS, GS);
    const buffer = gl.createBuffer(), data = new Float32Array(6 * 6);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [i, n, o] of [[0, 3, 0], [1, 2, 12], [2, 1, 20]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 24, o); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const view = { W: 1, H: 1, cx: 0, camH: 6, camZ: 22, f: 1000, yh: 200 };

    function texture(source, { repeat = false } = {}) {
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
      return { t, w: source.width, h: source.height };
    }
    let current = null;
    const use = (pr) => {
      if (current === pr) return;
      current = pr; gl.useProgram(pr.p);
      gl.uniform4f(pr.loc.cam, view.cx, view.camH, view.camZ, view.f);
      gl.uniform3f(pr.loc.scr, view.W, view.H, view.yh);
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
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.uniform1i(sprite.loc.tex, 0);
      let uv = o.uv || UV;
      if (o.flip) uv = [uv[1], uv[0], uv[3], uv[2]];
      write(corners, uv, o.alpha ?? 1);
    }
    /** Ayakta duran resim: x,z ayak noktası, w×h metre; ax, ay resim içindeki ayak noktası (0..1). */
    function stand(tex, x, z, w, h, o = {}) {
      const ax = o.ax ?? 0.5, ay = o.ay ?? 1, y = o.y || 0;
      const l = x - w * (o.flip ? 1 - ax : ax), t = y + h * ay;
      quad(tex, [[l, t, z], [l + w, t, z], [l + w, t - h, z], [l, t - h, z]], o);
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
      const far = -19.8, near = Math.min(view.camZ - 4, 18), x0 = view.cx - 42, x1 = view.cx + 42;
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
    return { gl, view, texture, quad, stand, flat, ground: drawGround, begin, project };
  }
  window.CIZIM = { make };
})();
