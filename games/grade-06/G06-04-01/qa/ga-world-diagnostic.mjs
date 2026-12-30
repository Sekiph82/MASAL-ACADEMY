import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { frameMetrics } from '../../../../vendor/game-anything/harness/cli/lib/art.mjs';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});
try {
  const page = await browser.newPage();
  await page.setViewport({
    width: Number(process.env.GAME_WIDTH || 1400),
    height: Number(process.env.GAME_HEIGHT || 876),
    deviceScaleFactor: 1
  });
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4190/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__);
  await page.waitForSelector('[data-action="start"]', { visible: true });
  await (await page.$('[data-action="start"]')).click();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await page.addScriptTag({ content: await readFile(new URL('../../../../vendor/game-anything/harness/core/agents.browser.js', import.meta.url), 'utf8') });
  const setup = await page.evaluate(async () => {
    const uiSnapshot = (label) => ({
      label,
      stage: window.__GA__.state().stage,
      gameStarted: window.__ctx.game.state.started,
      introOpen: window.__ctx.game.ui.introOpen,
      completeOpen: window.__ctx.game.ui.completeOpen,
      pauseOpen: window.__ctx.game.ui.pauseOpen,
      canvas: (() => { const r = document.querySelector('#app').getBoundingClientRect(); return { x:r.x, y:r.y, width:r.width, height:r.height, visibility:getComputedStyle(document.querySelector('#app')).visibility }; })(),
      panelHidden: document.querySelector('.lesson-panel')?.hidden,
      topAtCenter: document.elementsFromPoint(innerWidth * .65, innerHeight * .5).slice(0, 5).map((el) => `${el.tagName}.${el.className || ''}#${el.id || ''}`)
    });
    const seed = 1001;
    const episode = await window.__GA_AGENTS__.episode('informed', seed, { episodes: 1, randomEpisodes: 0, idleEpisodes: 0, maxSteps: 30, minWinSteps: 2, rollouts: 1, rolloutDepth: 4, keepTrace: true });
    const afterEpisode = uiSnapshot('after episode');
    window.__GA__.reset(seed);
    await new Promise((resolve) => setTimeout(resolve, 450));
    const afterReset = uiSnapshot('after reset');
    const hitSamples = [[.65,.5],[.9,.5],[.3,.8],[.99,.99]].map(([x,y]) => ({x,y,
      stack: document.elementsFromPoint(innerWidth*x,innerHeight*y).slice(0,8).map((el) => {
        const r=el.getBoundingClientRect(), c=getComputedStyle(el);
        return {tag:el.tagName,id:el.id,cls:typeof el.className==='string'?el.className:'svg',rect:[r.x,r.y,r.width,r.height],bg:c.backgroundColor,display:c.display,visibility:c.visibility};
      })
    }));
    return { episodeError: episode.error || null, trace: episode.trace, afterEpisode, afterReset, hitSamples };
  });
  const resetMetrics = await frameMetrics(page);
  const rows = await page.evaluate(async (trace) => {
    const rows = [];
    const stops = [...new Set([0, 3, 10, Math.floor(trace.length / 2)].map((x) => Math.min(x, trace.length - 1)))].sort((a, b) => a - b);
    let at = 0;
    for (const stop of stops) {
      while (at < stop) {
        const id = trace[at++];
        const action = window.__GA__.legalActions().find((entry) => entry.id === id);
        if (action) window.__GA__.step(action);
      }
      await new Promise((resolve) => setTimeout(resolve, 450));
      rows.push({ stop, nextAction: trace[stop], stage: window.__GA__.state().stage,
        actions: [...document.querySelectorAll('[data-ga-action]')].filter((el) => {
          const box = el.getBoundingClientRect(); return box.width > 0 && box.height > 0;
        }).map((el) => ({ id: el.dataset.gaAction, worldObject: el.dataset.gaWorldObject || null, world: !!el.closest('[data-ga-world]') })) });
    }
    return rows;
  }, setup.trace);
  console.log(JSON.stringify({
    trace: setup.trace,
    afterReset: setup.afterReset,
    hitSamples: setup.hitSamples,
    resetMetrics: {
      worldShare: resetMetrics.worldShare,
      actions: resetMetrics.actions,
      actionsInWorld: resetMetrics.actionsInWorld,
      textOcclusions: resetMetrics.textOcclusions?.slice(0, 4)
    },
    rows
  }, null, 2));
} finally { await browser.close(); }
