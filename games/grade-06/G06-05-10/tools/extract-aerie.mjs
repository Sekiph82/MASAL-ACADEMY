// Aerie'nin (Gokay Aydogan, MIT) motor parçalarını yazarın paketinden çıkarır; yalnız okur, içindeki kodu çalıştırmaz.
// node tools/extract-aerie.mjs <aerie index.html>   → game/aerie/aerie-core.js + game/assets/aerie/*.webp
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
const acorn = createRequire(import.meta.url)('acorn'), here = path.join(import.meta.dirname, '..');
const html = fs.readFileSync(process.argv[2], 'utf8');
const a = html.indexOf('<script>(()=>{') + 8, js = html.slice(a, html.indexOf('</script>', a));
const body = acorn.parse(js, { ecmaVersion: 'latest' }).body[0].expression.callee.body.body, start = js.indexOf('var Qe=Math.PI,Ue=Qe*2');
const THREE = { jt: 'Mesh', Nt: 'ShaderMaterial', Ni: 'InstancedBufferAttribute', W: 'Vector3', Jn: 'PlaneGeometry', yi: 'InstancedBufferGeometry', ji: 'Sphere', _i: 'Box3', Ft: 'DoubleSide', Vt: 'Float32BufferAttribute', _t: 'BufferGeometry', xs: 'IcosahedronGeometry', Rn: 'RepeatWrapping', Li: 'CanvasTexture', Di: 'Euler', bi: 'Quaternion', ur: 'DynamicDrawUsage', Ii: 'BufferAttribute', mn: 'Group', ct: 'Vector2', It: 'Vector4', Mi: 'Plane', ft: 'Matrix4', si: 'PerspectiveCamera', Dt: 'LinearFilter', Xt: 'WebGLRenderTarget', xn: 'OrthographicCamera', In: 'Scene', Vi: 'UnsignedIntType', gi: 'DepthTexture', Xr: 'MeshDepthMaterial', kt: 'BackSide', Es: 'SphereGeometry', Ks: 'LessEqualCompare', Ds: 'RedFormat', rr: 'DataTexture', qs: 'TextureLoader', gs: 'Skeleton', ir: 'Uint16BufferAttribute', Cr: 'Bone', Ls: 'SkinnedMesh' };
const D = new Map(), names = (p) => p.type === 'Identifier' ? [p.name] : p.type === 'ObjectPattern' ? p.properties.flatMap((x) => names(x.value)) : [];
for (const n of body) { if (n.type === 'FunctionDeclaration') D.set(n.id.name, { n, fn: 1 }); if (n.type === 'VariableDeclaration') for (const d of n.declarations) for (const x of names(d.id)) D.set(x, { n: d }); }
function ids(n, s = new Set()) { if (!n || typeof n !== 'object') return s; if (Array.isArray(n)) { n.forEach((x) => ids(x, s)); return s; } if (n.type === 'Identifier') s.add(n.name); if (n.type === 'MemberExpression' && !n.computed) return ids(n.object, s); if (n.type === 'Property' && !n.computed) return ids(n.value, s); if (n.type === 'MethodDefinition') return ids(n.value, s); for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') ids(n[k], s); return s; }

// Yama: [bul, koy]; bulunamazsa durur. Boş dizi parçayı aynen alır.
const mist = `
  float g=pow(sat(dot(dir,sun)),5.);
  float fog=1.-exp(-max(d-20.,0.)*(.00062+.00085*g));
  vec3 haze=mix(vec3(.60,.70,.80),vec3(1.,.83,.60),g);
  return mix(c,haze,fog);`;
const TEX = { l0: 'boards', u0: 'boardsN', d0: 'boards', h0: 'boards', f0: 'boardsN', m0: 'linen', p0: 'leather', R0: 'boards', T0: 'boardsN', I0: 'boards', S0: 'boardsN', J0: 'cliff', U0: 'cliffN', A0: 'moss', $0: 'grassN', H0: 'grass', P0: 'grassN', M0: 'gravel', b0: 'grassN' };
const P = {
  Ui: [['Ui=-5.8', 'Ui=0']],
  j0: [[/\n {2}float g=pow\(sat\(dot\(dir,sun\)\),6\.\);[\s\S]*?return mix\(c,haze,fog\*\.93\);/, mist]],
  AI: [[/`[\s\S]*`/, '`\nvarying vec3 D;\nuniform float clock;\nvoid main(){\n vec3 d=normalize(D);float a=length(d-sun),h=d.y,g=pow(sat(dot(d,sun)),5.);\n vec3 col=mix(mix(vec3(.66,.76,.84),vec3(1.,.85,.63),g),vec3(.235,.46,.73),smoothstep(-.02,.62,h));\n vec2 q=d.xz/(max(h,.02)+.16)+vec2(.0032,.0014)*clock;\n float cloud=fbm(q*vec2(5.,8.)+vec2(.3*fbm(q*2.)));cloud+=.05*(noise(q*vec2(40.,90.))-.5);\n float k=smoothstep(.46,.72,cloud)*smoothstep(.015,.16,h);\n col=mix(col,mix(vec3(.80,.84,.90),vec3(1.,.95,.86),smoothstep(.5,.74,cloud)+.4*g),k*.86);\n col+=vec3(.30,.22,.10)*exp(-a*6.)+vec3(1.,.9,.68)*(1.-smoothstep(.03,.042,a));\n gl_FragColor=vec4(col,1.);\n}`']],
  N0: [['threadMap:Wh()', 'threadMap:null'], ['c.cam.layers.set(2);', 'c.cam.layers.set(2);a.cam.layers.set(3);'], ['o=Tu(2048,37,122)', 'o=Tu(4,37,122)'], ['c=Tu(1536,73,231)', 'c=Tu(4,73,231)'], ['K(-.47,.177,-.9)', 'K(-.80,.50,.34)'], [/t=await Promise\.all\(\[[^\]]*\]\.map\(J=>e\.loadAsync\(J\)\)\)/, 't=await Promise.all(ORDER.map(J=>TEXTURES[J]))']],
  // Yaprak kümelerinde sis ve renk açık havaya göre
  O0: [['float fog=1.-exp(-d*(.0073+g*.007)-max(-D.y-9.,0.)*.004);', 'float fog=1.-exp(-d*(.00062+g*.00085));'], ['mix(vec3(.419,.297,.218),vec3(.97,.64,.37),g),fog*.917)', 'mix(vec3(.60,.70,.80),vec3(1.,.83,.60),g),fog)'], ['smoothstep(73.,119.,length(D))', 'smoothstep(150.,210.,length(D))'], ['smoothstep(76.,121.,distance(origin,cameraPosition))', 'smoothstep(150.,210.,distance(origin,cameraPosition))']],
  // Kanat: mavi yerine Anka renkleri
  o0: [['1387331,5271434', '4000014,11417618'], ['9217213,16315632', '10889238,16765286'], ['[1320772,2050924,6720673,9679548]', '[5641738,8265996,13255700,14990900]'], ['[10804207,10606314,15267326,16774887]', '[15897902,14183466,16633722,16774887]'], ['l?9808570:5465987,l?16773602:13621215', 'l?14990900:11417618,l?16773602:16761688']],
  UI: [['float lit=shade(staticDepth,staticVP,.00052+.00039*passShade,.00061+.00045*passShade);\n lit=mix(lit,1.,.39*passShade);', 'float lit=1.;'], ['#if defined(PLAIN) || defined(WOOD) || defined(GREEN) || defined(WEAR) || defined(ACTOR)', '#if 0'], ['c=mix(c,c*vec3(.57,.78,.82),bar', 'c=mix(c,c*vec3(.62,.36,.34),bar'], ['c+=vec3(.214,.32,.313)*rachis', 'c+=vec3(.36,.24,.12)*rachis'], ['c+=vec3(.06,.09,.09)*glint', 'c+=vec3(.12,.08,.03)*glint'], ['c+=vec3(.018,.153,.135)*cut', 'c+=vec3(.10,.03,.0)*cut'], ['c=mix(c,vec3(.847,.94,1.),.62*', 'c=mix(c,vec3(1.,.86,.55),.62*'], ['ambient+=vec3(.008,.047,.098);\n   ambient+=vec3(.008,.092,.12)*rim;', 'ambient+=vec3(.07,.04,.03);\n   ambient+=vec3(.12,.07,.03)*rim;']],
  // Son işlem: film yazısı çıkarıldı; derinlik uzak düzlemi 2200'e göre
  F0: [['(.021+.161*rush)', '(.004+.12*rush)'], ['a=V0(),', 'a={map:null},'], ['l.fade.value=J.fade,l.title.value=a.paint(J)', 'l.fade.value=J.fade'], ['return .280098/(1.00035012-texture2D(dep,p).x);', 'return .5001137/(1.0002273-texture2D(dep,p).x);'], ['float z=1.000075-.0600045/depth(p);', 'float z=depth(p);'], ['smoothstep(.996,.99998,z)', 'smoothstep(1500.,2100.,z)'], ['col+=vec3(.87,.24,.07)*flash*(.4+l);', 'col+=vec3(1.,.9,.7)*flash*.4;'], ['col*=1.-.31*smoothstep(.265,.782,l);', 'col*=1.-.17*smoothstep(.32,.80,l);']],
  K0: [['t=Ac(null,n,0,e),', 't=()=>{},'], ['s(f,[.47,.79,1.46],-.91*h,1.19),s(f,[-.48,.79,2.08],-.66*h,1.052),', ''], ['h.position.y=Ui+.115', 'h.position.y=Ui+.55+.115']],

};
const roots = ['Be', 'Ru', 'o0', 'N0', 'O0', 'F0', 'x0', 'j0', 'K0', 'Y0', 'nf', 'gI', 'rn', 'Pt', 'Ke', 'ot', 'Re'];
const skip = new Set(['qu', 'V0', 'Ac', ...Object.keys(TEX)]), seen = new Map(), used = new Set(), q = [...roots];
while (q.length) { const x = q.pop(); if (seen.has(x) || skip.has(x)) continue; const d = D.get(x); if (!d) throw new Error('yok ' + x); if (d.n.start < start) { if (!THREE[x]) throw new Error('THREE eşlemesi yok ' + x); used.add(x); continue; } seen.set(x, d); let src = js.slice(d.n.start, d.n.end); for (const y of ids(d.n)) if (D.has(y) && y !== x && !(x === 'F0' && y === 'V0')) q.push(y); }
const PATCH = Object.entries(P).flatMap(([own, l]) => l.map((p) => Object.assign([...p], { own })));
const parts = [], done = new Set();
for (const [x, d] of [...seen].sort((p, r) => p[1].n.start - r[1].n.start)) {
  if (done.has(d.n)) continue; done.add(d.n); let s = js.slice(d.n.start, d.n.end);
  for (const pt of PATCH) { const hit = typeof pt[0] === 'string' ? s.includes(pt[0]) : pt.own === x && pt[0].test(s); if (hit) { s = s.replace(pt[0], () => pt[1]); pt.used = 1; } }
  parts.push(d.fn ? s : `var ${s};`);
}
for (const p of PATCH) if (!p.used) console.log('YAMA YOK', p.own, String(p[0]).slice(0, 90));
const head = `/* Coğrafya Kâşifi — Aerie'den alınan motor parçaları.
 * Copyright (c) 2026 Gokay Aydogan (Gokayfem) — MIT, tam metin: ../LICENSE-aerie.txt
 * tools/extract-aerie.mjs ile çıkarıldı; renk, sis, güneş ve derinlik sabitleri uyarlandı. Elle düzenlemeyin. */
import { ${[...used].map((x) => `${THREE[x]} as ${x}`).join(', ')} } from 'three';
const BASE = new URL('../assets/aerie/', import.meta.url), LOAD = {};
const ORDER = ${JSON.stringify(Object.values(TEX))};
const TEXTURES = new Proxy(LOAD, { get: (o, k) => (o[k] ??= new qs().loadAsync(new URL(k + '.webp', BASE).href)) });
`;
const names2 = { Be: 'Builder', Ru: 'furTube', o0: 'wings', N0: 'materials', O0: 'foliage', F0: 'postProcess', x0: 'haloTexture', j0: 'airGLSL', K0: 'boats', Y0: 'wingAir', nf: 'windAudio', gI: 'flapStep', rn: 'damp', Pt: 'group', Ke: 'rgb', ot: 'mixRgb', Re: 'smooth' };
const out = head + parts.join('\n') + `\nexport { ${roots.map((r) => `${r} as ${names2[r]}`).join(', ')} };\n`;
acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'module' });
fs.writeFileSync(path.join(here, 'game/aerie/aerie-core.js'), out);
const dir = path.join(here, 'game/assets/aerie'); fs.mkdirSync(dir, { recursive: true });
const want = { boards: ['I0', 512], boardsN: ['S0', 512], linen: ['m0', 512], leather: ['p0', 512], cliff: ['J0', 1024], cliffN: ['U0', 1024], moss: ['A0', 512], grass: ['H0', 768], grassN: ['P0', 512], gravel: ['M0', 512] };
const tmp = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'aerie-')), list = [];
for (const [name, [v, size]] of Object.entries(want)) { const m = js.match(new RegExp('var ' + v.replace('$', '\\$') + '="data:image/jpeg;base64,([^"]+)"')); const f = path.join(tmp, name + '.jpg'); fs.writeFileSync(f, Buffer.from(m[1], 'base64')); list.push([f, path.join(dir, name + '.webp'), size]); }
const r = spawnSync('python', ['-I', '-c', 'import sys,json\nfrom PIL import Image\nfor a,b,s in json.loads(sys.argv[1]):\n  Image.open(a).convert("RGB").resize((s,s),Image.LANCZOS).save(b,quality=82,method=6)', JSON.stringify(list)], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr);
console.log('aerie-core', out.length, 'bayt;', [...seen.keys()].length, 'parça;', createHash('sha256').update(out).digest('hex').slice(0, 16));
