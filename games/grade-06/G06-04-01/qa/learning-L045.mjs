import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4193/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);

  async function startLevel(turn) {
    assert.equal(await page.evaluate((nextTurn) => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-responsibility-complete', turn: nextTurn, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }), turn), true);
    await (await page.$('[data-ga-action="start-independent-class-leader-message"]')).tap();
    await (await page.$('[data-ga-action="inspect-class-leader-message-card"]')).tap();
  }
  async function typeAndSubmitDraft() {
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-draft');
    const input = await page.$('#leader-transfer-draft');
    const submit = await page.$('[data-ga-action="submit-class-leader-message-draft"]');
    assert.ok(input && submit, 'draft field and continuation action are visible');
    assert.equal(await submit.evaluate((button) => button.disabled), true, 'empty draft cannot continue');
    await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L045-draft-1400x876.png') });
    await input.type('Dear team, put the flags on the stage before assembly. Meet in the assembly hall at 9:00.');
    assert.equal(await submit.evaluate((button) => button.disabled), false, 'typed draft enables the self-check step');
    const typedText = await input.evaluate((field) => field.value);
    const snapshot = await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()));
    assert.ok(!snapshot.includes(typedText), 'learner draft is not stored in the game snapshot');
    await page.locator('[data-ga-action="submit-class-leader-message-draft"]').click({ timeout: 5000 });
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-complete');
    const completed = await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()));
    assert.ok(!completed.includes(typedText), 'learner draft is not stored after completion');
  }

  await startLevel(4500);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L045-opening-1400x876.png') });
  await (await page.$('[data-ga-action="choose-party-invitation-format"]')).tap();
  await (await page.$('[data-ga-action="choose-duty-note-format"]')).tap();
  await (await page.$('[data-ga-action="choose-visitor-reader"]')).tap();
  await (await page.$('[data-ga-action="choose-student-reader"]')).tap();
  await (await page.$('[data-ga-action="choose-lunch-duty-line"]')).tap();
  await (await page.$('[data-ga-action="choose-stage-flag-duty-line"]')).tap();
  await (await page.$('[data-ga-action="choose-library-time-detail-line"]')).tap();
  await (await page.$('[data-ga-action="choose-hall-time-detail-line"]')).tap();
  assert.equal(await page.evaluate(() => window.__GA__.state().listeningMistakes), 4);
  await typeAndSubmitDraft();

  await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-responsibility-complete', turn: 4600, listeningMistakes: 0 }));
  await startLevel(4600);
  await (await page.$('[data-ga-action="choose-duty-note-format"]')).tap();
  await (await page.$('[data-ga-action="choose-student-reader"]')).tap();
  await (await page.$('[data-ga-action="choose-stage-flag-duty-line"]')).tap();
  await (await page.$('[data-ga-action="choose-hall-time-detail-line"]')).tap();
  assert.equal(await page.evaluate(() => window.__GA__.state().listeningMistakes), 0);
  await typeAndSubmitDraft();
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L045', correctedRouteMistakes: 4, cleanRouteMistakes: 0, draft: 'typed in browser; page-only; omitted from snapshot; not automatically scored', independentMasteryCredit: 0, device: 'Chromium Android-touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
