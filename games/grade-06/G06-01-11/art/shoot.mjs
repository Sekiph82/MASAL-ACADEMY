import { chromium } from 'playwright'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 876 } }), d = import.meta.dirname, o = process.argv[2];
for (const f of ['sahne', 'pafta']) { await p.goto(pathToFileURL(path.join(d, f + '.html')).href); await p.waitForTimeout(700); await p.screenshot({ path: `${o}/${f}.png` }); } await b.close();
