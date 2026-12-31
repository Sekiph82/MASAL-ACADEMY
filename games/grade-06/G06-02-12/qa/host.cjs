// Kabuk taklidi: olaylar üst pencereye ulaşıyor mu, ad yalnız ekranda mı, kayıt geri yükleniyor mu?
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', 'game');
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const HOST = `<!doctype html><body style="margin:0"><iframe id="f" src="index.html?mute&seed=1" style="width:1280px;height:560px;border:0"></iframe><script>
window.log=[];let seq=0;window.send=(type,payload)=>f.contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-02-12',seq:seq++,type,payload},location.origin);
addEventListener('message',e=>{if(e.data&&e.data.channel==='masal-sdk')log.push(e.data)});</script></body>`;
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/host.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(HOST); }
  const p = path.join(ROOT, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p));
});
srv.listen(0, async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 560 } });
  const open = async () => {
    await pg.goto(`http://127.0.0.1:${srv.address().port}/host.html`);
    await pg.waitForFunction(() => window.log.some((m) => m.type === 'ready'), null, { timeout: 60000 });
    return pg.frames().find((f) => f.url().includes('index.html'));
  };
  const step = async (f, n) => { for (let i = 0; i < n; i++) { if (await f.evaluate(() => { const s = window.__GA__.state(); if (s.done) return true; window.__GA__.step(window.GAME_RULES.goodAction(s)); return false; })) break; await pg.waitForTimeout(10); } };
  let f = await open();
  await pg.evaluate(() => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deniz' } }));
  await pg.waitForTimeout(300);
  const greet = await f.textContent('#say');
  await step(f, 30); await pg.waitForTimeout(600);
  const snap = await pg.evaluate(() => [...window.log].reverse().find((m) => m.type === 'save')?.payload.snapshot);
  const before = await f.evaluate(() => JSON.stringify(window.__GA__.state()));
  const first = await pg.evaluate(() => window.log.map((m) => m.type));
  f = await open();
  await pg.evaluate((s) => window.send('init', { locale: 'tr', muted: true, savedSnapshot: s }), snap);
  await pg.waitForTimeout(500);
  const after = await f.evaluate(() => JSON.stringify(window.__GA__.state()));
  await step(f, 400); await pg.waitForTimeout(600);
  const all = await pg.evaluate(() => window.log);
  const types = {}; for (const t of [...first, ...all.map((m) => m.type)]) types[t] = (types[t] || 0) + 1;
  console.log('olaylar', JSON.stringify(types));
  console.log('selam', greet.startsWith('Deniz'), '| ad olaylarda/kayıtta', /Deniz/.test(JSON.stringify(all) + JSON.stringify(snap)), '| kayit geri yuklendi', before === after);
  console.log('bitis', JSON.stringify(all.find((m) => m.type === 'level_completed')?.payload));
  await b.close(); srv.close();
});
