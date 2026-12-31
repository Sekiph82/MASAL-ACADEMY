// Grafik karşılaştırma kareleri: sabit yer, kamera, saat. “Önce” ve “sonra” aynı betikle çekilir.
// Kullanım (tarayıcı sırasıyla): node qa/grafik.mjs <oyun klasörü> <çıktı klasörü> [görünüş,görünüş]
// Oyun dosyaları değiştirilmez; sabitleme kancaları yalnız bu sunucunun yolladığı main.js metnine eklenir.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname, normalize, sep, resolve } from 'node:path';
const { chromium } = await import(new URL('../../../../node_modules/@playwright/test/index.mjs', import.meta.url).href);
const game = resolve(process.argv[2]), out = resolve(process.argv[3]), only = process.argv[4]?.split(',');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const hook = (src) => {
  const rep = (a, b) => { if (!src.includes(a)) throw new Error(`kanca yeri yok: ${a}`); src = src.replace(a, b); };
  rep('clock += dt;', 'clock = window.__PIN__ ? window.__PIN__.t : clock + dt; if (window.__PIN__?.rise) rise = window.__PIN__.rise;');
  rep('camera.lookAt(look);', 'camera.lookAt(look); if (window.__PIN__) { const P = window.__PIN__; camera.position.set(...P.cam); camera.lookAt(...P.at); }');
  return `${src}\nwindow.__PINH__ = { player, folk, renderer, scene, camera, draw: () => (window.__DRAW__ ? window.__DRAW__() : renderer.render(scene, camera)) };\n`;
};
const server = createServer((req, res) => {
  const p = normalize(join(game, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(game + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
  res.end(p.endsWith(`${sep}main.js`) ? hook(readFileSync(p, 'utf8')) : readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
// cam/at: kamera ve baktığı yer; kid: çocuğun [x, z, yön]; who: yanına getirilen komşular; t: oyun saati (120 = akşam).
export const VIEWS = {
  '1-deniz': { cam: [3, 5.5, 23], at: [13, 0, 36], kid: [7, 27, 0.6], t: 20 },
  '2-kumsal': { cam: [-22, 4.2, 15], at: [-31, -0.3, 22], kid: [-27, 17.5, -1.1], t: 33 },
  '3-meydan': { cam: [-2, 7.5, 17], at: [-4, 0.8, 0], kid: [-3, 7, 3.14], t: 20 },
  '4-ev': { cam: [-4.2, 3.4, 6.4], at: [-9, 1.5, -1.2], kid: [-6.2, 2.4, -2.4], t: 20 },
  '5-yakin': { cam: [-8.3, 1.75, 7.5], at: [-8.9, 1.05, 4.3], kid: [-8.2, 4.7, 0.15], who: { dede: [-9.6, 4.3, 0.35] }, t: 20 },
  '6-cayir': { cam: [-12, 5, 22], at: [-21, 0.6, 9], kid: [-16, 17, -2.2], t: 20 },
  '7-aksam': { cam: [4, 3.8, 9], at: [-2.5, 1.2, -1], kid: [-0.2, 3.2, -2.4], t: 120 },
  '8-imece': { cam: [1.2, 5.5, -0.5], at: [1.2, 2.6, 14.5], kid: [0, 9.5, 0], rise: 2, t: 60, who: { dede: [-2.6, 10, 0], deniz: [-1.2, 10.4, 0], nermin: [2.4, 10.2, 0], sevim: [3.8, 10, 0], leyla: [5, 10.6, 0] } },
};
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1400, height: 876 } });
const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text().slice(0, 300)); });
const report = {};
for (const [name, v] of Object.entries(VIEWS)) {
  if (only && !only.some((o) => name.startsWith(o))) continue;
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?mute&seed=1`);
  await page.waitForSelector('html[data-ready]');
  await page.addStyleTag({ content: '#app > :not(canvas) { display: none !important; }' });
  await page.evaluate((v) => {
    window.__PIN__ = v;
    const H = window.__PINH__;
    H.player.root.position.set(v.kid[0], 0, v.kid[1]); H.player.root.rotation.y = v.kid[2];
    for (const [id, [x, z, ry]] of Object.entries(v.who || {})) { H.folk[id].root.position.set(x, 0, z); H.folk[id].root.rotation.y = ry; }
  }, v);
  await page.waitForTimeout(1800);
  await page.screenshot({ type: 'jpeg', quality: 90, path: join(out, `${name}.jpg`) });
  // Kare süresi: ekran tazelemeye bağlı aralık ve tek karenin çizim bedeli (GPU bitene dek beklenir).
  report[name] = await page.evaluate(async () => {
    const H = window.__PINH__, gl = H.renderer.getContext(), px = new Uint8Array(4), cost = [], raf = [];
    const sum = (a) => { const s = [...a].sort((x, y) => x - y); return { n: s.length, median: +s[s.length >> 1].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), worst: +s.at(-1).toFixed(2) }; };
    let last = await new Promise(requestAnimationFrame);
    for (let i = 0; i < 180; i++) { const now = await new Promise(requestAnimationFrame); raf.push(now - last); last = now; }
    for (let i = 0; i < 150; i++) { const t0 = performance.now(); H.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); cost.push(performance.now() - t0); if (i % 30 === 29) await new Promise(requestAnimationFrame); }
    H.renderer.info.autoReset = false; H.renderer.info.reset(); H.draw();
    const r = { frame: sum(raf), render: sum(cost.slice(10)), calls: H.renderer.info.render.calls, tris: H.renderer.info.render.triangles, gpu: (() => { const d = gl.getExtension('WEBGL_debug_renderer_info'); return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?'; })() };
    H.renderer.info.autoReset = true;
    return r;
  });
  console.log(name, JSON.stringify(report[name]));
}
writeFileSync(join(out, 'sureler.json'), JSON.stringify(report, null, 2));
console.log('hata', errors.length, errors.slice(0, 6));
await browser.close(); server.close();
