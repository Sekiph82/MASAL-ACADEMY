// Kabuk taklidi (başsız): olaylar üst pencereye ulaşıyor mu, ad yalnız ekranda mı, kayıt geri yükleniyor mu?
// Adımlar kuraldan sürülür (dokunma yolu qa/smoke.cjs'te).
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const ROOT = path.join(__dirname, '..', 'game');
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const HOST = `<!doctype html><body style="margin:0"><iframe id="f" src="index.html?mute&seed=1" style="width:1280px;height:560px;border:0"></iframe><script>
window.log=[];let seq=0;window.send=(type,payload)=>f.contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-04-16',seq:seq++,type,payload},location.origin);
addEventListener('message',e=>{if(e.data&&e.data.channel==='masal-sdk')log.push(e.data)});</script></body>`;
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/host.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(HOST); }
  const p = path.join(ROOT, u);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
});
server.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const out = {};
  try {
    const pg = await b.newPage({ viewport: { width: 1280, height: 560 } });
    const external = []; pg.on('request', (r) => { if (!r.url().startsWith(`http://127.0.0.1:${server.address().port}/`) && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) external.push(r.url()); });
    const open = async () => {
      await pg.goto(`http://127.0.0.1:${server.address().port}/host.html`);
      await pg.waitForFunction(() => window.log.some((m) => m.type === 'ready'), null, { timeout: 60000 });
      const f = pg.frames().find((x) => x.url().includes('index.html'));
      await f.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
      return f;
    };
    const step = async (f, n) => { for (let i = 0; i < n; i++) { if (await f.evaluate(() => { const s = window.__GA__.state(); if (s.done) return true; window.__GA__.step(window.GAME_RULES.goodAction(s)); return false; })) break; await pg.waitForTimeout(30); } };
    let f = await open();
    await pg.evaluate(() => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deniz' } }));
    await pg.waitForTimeout(400);
    out.greetAtStart = (await f.textContent('#panel')).includes('Merhaba Deniz!');
    await step(f, 9); await pg.waitForTimeout(600);
    const snap = await pg.evaluate(() => [...window.log].reverse().find((m) => m.type === 'save')?.payload.snapshot);
    // olay kuyruğu geçicidir (her adımda boşalır), kayda ait değildir
    const state = () => f.evaluate(() => JSON.stringify({ ...window.__GA__.state(), events: [], mute: undefined }));
    const before = await state();
    // çocuk sesi kapatır: seçim kayda girmeli ve kabuğun aynı ayarı yinelemesi onu ezmemeli
    await pg.evaluate(() => window.send('init', { locale: 'tr', muted: false, profile: { nickname: 'Deniz' } }));
    await pg.waitForTimeout(300);
    await f.click('#mute'); await pg.waitForTimeout(600);
    const quiet = await pg.evaluate(() => [...window.log].reverse().find((m) => m.type === 'save')?.payload.snapshot);
    const first = await pg.evaluate(() => window.log);
    f = await open();
    await pg.evaluate((s) => { window.send('init', { locale: 'tr', muted: false, savedSnapshot: s, profile: { nickname: 'Deniz' } }); window.send('set_muted', { muted: false }); }, quiet);
    await pg.waitForTimeout(900);
    out.muteKept = await f.getAttribute('#mute', 'aria-pressed') === 'true';
    out.restored = before === await state();
    await pg.evaluate(() => window.send('set_muted', { muted: true })); await pg.waitForTimeout(200);
    await pg.evaluate(() => window.send('set_muted', { muted: false })); await pg.waitForTimeout(300);
    out.hostChange = await f.getAttribute('#mute', 'aria-pressed') === 'false';
    out.snapSame = !!snap;
    await step(f, 100); await pg.waitForTimeout(700);
    out.greetAtEnd = (await f.textContent('#panel')).includes('Eline sağlık Deniz!');
    const all = [...first, ...await pg.evaluate(() => window.log)];
    out.events = {}; for (const m of all) out.events[m.type] = (out.events[m.type] || 0) + 1;
    out.nameLeaked = /Deniz/.test(JSON.stringify(all));
    out.completed = all.filter((m) => m.type === 'level_completed').map((m) => m.payload.levelId.slice(-3));
    out.external = external;
  } catch (e) { out.error = String(e.message || e); }
  await b.close(); server.close();
  console.log(JSON.stringify(out));
  process.exit(out.error || !out.restored || !out.muteKept || !out.hostChange || out.nameLeaked || !out.greetAtEnd || !out.greetAtStart || out.external.length ? 1 : 0);
});
