import { fileURLToPath } from 'node:url';
import { openBrowser, loadPackage, openGame, serve } from '../../../../vendor/game-anything/harness/core/runtime.mjs';
import { frameMetrics } from '../../../../vendor/game-anything/harness/cli/lib/art.mjs';

const pkg = loadPackage(fileURLToPath(new URL('../', import.meta.url)));
const server = await serve(pkg.root);
const browser = await openBrowser(undefined, { manifest: pkg.manifest });
try {
  const trials = [];
  for (let trial = 1; trial <= 8; trial++) {
    const direct = await openGame(browser, pkg, server.base,
      { seed: 1001, fast: false, viewport: { width: 1180, height: 820 }, lang: 'tr' });
    try {
      const episode = await direct.page.evaluate(([o, seed]) => window.__GA_AGENTS__.episode('informed', seed,
        { ...o, keepTrace: true }), [pkg.playtest, 1001]);
      await direct.page.evaluate((seed) => window.__GA__.reset(seed), 1001);
      await direct.page.waitForTimeout(400);
      const metrics = await frameMetrics(direct.page);
      const layerSamples = metrics.worldShare === 0 ? await direct.page.evaluate(() =>
        [[.25,.2],[.5,.5],[.8,.5],[.95,.9]].map(([x,y]) => ({x,y, stack: document.elementsFromPoint(innerWidth*x,innerHeight*y)
          .slice(0,6).map((el) => { const r=el.getBoundingClientRect(), c=getComputedStyle(el);
            return {tag:el.tagName,id:el.id,cls:typeof el.className==='string'?el.className:'svg',rect:[r.x,r.y,r.width,r.height],bg:c.backgroundColor,opacity:c.opacity,visibility:c.visibility,display:c.display}; }) }))) : undefined;
      trials.push({ trial, agentReady: direct.agentReady, traceLength: episode.trace?.length,
        worldShare: metrics.worldShare, actions: metrics.actions, actionsInWorld: metrics.actionsInWorld,
        rect: await direct.page.locator('#app').boundingBox(), ...(layerSamples && { layerSamples }) });
    } finally { await direct.context.close(); }
    }
  console.log(JSON.stringify({ trials }, null, 2));
} finally { await browser.close(); await server.close(); }
