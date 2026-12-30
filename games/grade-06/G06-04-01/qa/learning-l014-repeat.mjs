import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const require = createRequire(resolve('games/grade-06/G06-04-01/source/package.json'));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4189/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 120000 });
  await page.tap('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);

  const restored = await page.evaluate(() => {
    const api = window.__GA__;
    const snapshot = api.snapshot();
    Object.assign(snapshot, { stage: 'permission-request-complete', turn: 1000, announcementPlayed: true, announcementHeard: true, listeningMistakes: 0 });
    return api.restore(snapshot);
  });
  assert.equal(restored, true, 'isolated fixture can resume at L014');
  await page.waitForSelector('[data-ga-action="start-positive-statement-intonation"]');
  await page.tap('[data-ga-action="start-positive-statement-intonation"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'statement-intonation-ready');
  await page.tap('[data-ga-action="play-positive-statement-model"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'statement-intonation-playing');
  await page.evaluate(() => {
    window.__ctx.lessonPositiveStatementAudio.pause();
    window.__ctx.lessonPositiveStatementAudio.dispatchEvent(new Event('ended'));
  });
  await page.waitForFunction(() => window.__GA__.state().stage === 'statement-intonation-repeat-1-ready');

  for (let repeat = 1; repeat <= 3; repeat += 1) {
    const playId = `play-positive-statement-repeat-${repeat}`;
    const acknowledgeId = `acknowledge-positive-statement-repeat-${repeat}`;
    await page.tap(`[data-ga-action="${playId}"]`);
    await page.waitForFunction((n) => window.__GA__.state().stage === `statement-intonation-repeat-${n}-playing`, {}, repeat);
    await page.evaluate(() => {
      window.__ctx.lessonPositiveStatementAudio.pause();
      window.__ctx.lessonPositiveStatementAudio.dispatchEvent(new Event('ended'));
    });
    await page.waitForFunction((n) => window.__GA__.state().stage === `statement-intonation-repeat-${n}-heard`, {}, repeat);
    const prompt = await page.$eval('[aria-label="İngilizce öğrenme"]', (panel) => panel.innerText);
    assert.match(prompt, new RegExp(`Tekrar ${repeat}/3`));
    assert.match(prompt, /sesli tekrar ettiysen/i, 'acknowledgement is presented as learner self-report');
    assert.equal(await page.evaluate(() => window.__GA__.restore(window.__GA__.snapshot())), true, `repeat ${repeat} snapshot restores`);
    await page.tap(`[data-ga-action="${acknowledgeId}"]`);
    const expected = repeat < 3 ? `statement-intonation-repeat-${repeat + 1}-ready` : 'statement-intonation-contour';
    await page.waitForFunction((stage) => window.__GA__.state().stage === stage, {}, expected);
  }
  await page.tap('[data-ga-action="choose-falling-positive-statement-contour"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'statement-intonation-match');
  await page.tap('[data-ga-action="match-positive-statement-to-classroom-rule"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'statement-intonation-complete');
  await page.tap('[data-ga-action="start-class-leader-duty-sentence"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'duty-sentence-ready');

  assert.deepEqual(errors, []);
  console.log(JSON.stringify({
    pass: true,
    level: 'G06-04-01-L014',
    checks: ['model audio completion enters guided repeat', 'three touch-controlled replay and self-report steps', 'snapshot restore in each heard state', 'contour and meaning tasks complete', 'continues to L015'],
    device: 'Windows Chrome headless with Android touch emulation; audio-ended events simulated; not physical Android',
    viewport: '1400x876 DPR 1',
    errors,
  }));
} finally {
  await browser.close();
}
