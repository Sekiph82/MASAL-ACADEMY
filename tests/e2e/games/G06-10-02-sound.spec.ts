import { expect, test } from '@playwright/test';

const GAME = '/games/grade-06/G06-10-02/game/index.html';

test('sound toggle suppresses and restores feedback cues during a pass decision', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__soundCueStarts = 0;
    class FakeParam {
      setValueAtTime() {}
      exponentialRampToValueAtTime() {}
    }
    class FakeGain {
      gain = new FakeParam();
      connect() { return (window as any).__fakeAudioDestination; }
    }
    class FakeOscillator {
      frequency = { value: 0 };
      type = '';
      connect() { return new FakeGain(); }
      start() { (window as any).__soundCueStarts += 1; }
      stop() {}
    }
    (window as any).__fakeAudioDestination = {};
    (window as any).AudioContext = class FakeAudioContext {
      currentTime = 0;
      destination = (window as any).__fakeAudioDestination;
      createOscillator() { return new FakeOscillator(); }
      createGain() { return new FakeGain(); }
    };
  });

  await page.goto(GAME);
  await page.locator('#start').tap();
  await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'true');

  await page.locator('#mute').tap();
  await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('[data-player="player-3"]').tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'error');
  expect(await page.evaluate(() => (window as any).__soundCueStarts)).toBe(0);

  await page.locator('#mute').tap();
  await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-player="player-2"]').tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'success');
  expect(await page.evaluate(() => (window as any).__soundCueStarts)).toBe(1);
});
