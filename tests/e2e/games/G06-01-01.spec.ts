// Faktör Fabrikası (G06-01-01) — tablet E2E (GAME_CONTRACT.md §8 kapı 3). Emülasyon SM-X810 cihaz kabulü değildir.
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const ID = 'G06-01-01';
const URL = `/games/${ID}/game/index.html`;
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } });
test.describe.configure({ timeout: 90_000 });
type W = { __GA__: any; __VIEW3D__: { pointFor: (id: string) => { x: number; y: number } | null; stats: () => Record<string, unknown> }; GAME_RULES: any };

test('kabukta açılır; ilk dokunuş oyun durumunu değiştirir', async ({ page }) => {
  await page.goto('/?kabuk');
  await page.getByRole('button', { name: /Matematik/ }).tap();
  await page.getByRole('button', { name: /Faktör Fabrikası/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  const first = frame.locator('[data-ga-prompt]').first();
  await expect(first).toBeVisible({ timeout: 30_000 });
  const before = await frame.locator('html').evaluate(() => (window as any).__GA__.state().turn);
  await first.tap();
  await expect.poll(() => frame.locator('html').evaluate(() => (window as any).__GA__.state().turn)).toBeGreaterThan(before);
});

for (const mode of ['3d', '2d'] as const) test(`[${mode}] her seviye ve adım türünde tüm yasal eylem hedefleri ekranda, ≥48 px ve örtülmemiş`, async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(`${URL}${mode === '2d' ? '?view=2d' : ''}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator(`html[data-view="${mode}"]`)).toHaveCount(1, { timeout: 60_000 });
  const problems = await page.evaluate(async () => {
    const G = (window as unknown as W).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    const seen = new Set<string>(); const out: string[] = [];
    const tick = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    for (const id of route) {
      const s = G.state();
      const key = `${s.li}:${G.legalActions().filter((a: any) => !a.idle).map((a: any) => a.type).sort().join('+')}`;
      if (!seen.has(key)) {
        seen.add(key); await tick();
        for (const a of G.legalActions()) {
          if (a.idle) continue;
          const el = document.querySelector(`[data-ga-action="${a.id}"]`) as HTMLElement | null;
          if (!el) { out.push(`${key} ${a.id}: düğme yok`); continue; }
          el.scrollIntoView({ block: 'nearest' });
          const r = el.getBoundingClientRect();
          if (r.width < 47.5 || r.height < 47.5) out.push(`${key} ${a.id}: küçük ${Math.round(r.width)}×${Math.round(r.height)}`);
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { out.push(`${key} ${a.id}: ekran dışı`); continue; }
          const hit = document.elementFromPoint(x, y)?.closest('[data-ga-action]');
          if (hit !== el) out.push(`${key} ${a.id}: örtülü (${(hit as HTMLElement | null)?.dataset.gaAction ?? document.elementFromPoint(x, y)?.id ?? '?'})`);
        }
      }
      G.step(G.legalActions().find((a: any) => a.id === id));
    }
    return out;
  });
  expect(problems).toEqual([]);
});

/** Verilen görev ve adım türüne kadar tanık rotasıyla ilerler. */
async function goTask(page: Page, tid: string, kind?: string) {
  return page.evaluate(({ tid, kind }) => {
    const w = window as unknown as W; const R = w.GAME_RULES; const G = w.__GA__;
    let s = G.snapshot(); s.unlocked = R.LEVELS.length - 1;
    R.jumpTo(s, R.LEVELS.findIndex((l: any) => l.taskIds.includes(tid))); G.restore(s);
    for (let i = 0; i < 400; i++) { s = G.snapshot(); if (R.task(s).id === tid && (!kind || R.step(s).kind === kind)) break; G.step(R.solve(s, 1)[0]); }
    return `${R.task(G.snapshot()).id}:${R.step(G.snapshot()).kind}`;
  }, { tid, kind });
}

test('3D ana görünüm: pres düğmesine 3D dokunuş DOM eylemiyle aynı; palet ızgarası ve kalan modelle birebir', async ({ page }) => {
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html[data-view="3d"]')).toHaveCount(1, { timeout: 60_000 });
  await expect(page.locator('#stage3d')).toBeVisible();
  await expect(page.locator('#stage')).toBeHidden();
  expect(await goTask(page, '002', 'palet')).toBe('002:palet');
  // 5 satır: 24 = 5 × 4 + 4 → ızgarada 20 sandık, kovada 4
  for (const k of ['key-5', 'press']) await page.locator(`[data-ga-action="${k}"]`).dispatchEvent('click');
  await page.waitForTimeout(400);
  let st = await page.evaluate(() => (window as unknown as W).__VIEW3D__.stats());
  expect([st.crates, st.rem]).toEqual([20, 4]);
  await expect(page.locator('.tag.bin')).toHaveText(/4/);
  // 3D pres düğmesine dokunuş = DOM "Presle"
  await page.locator('[data-ga-action="key-3"]').dispatchEvent('click');
  const pt = await page.evaluate(() => (window as unknown as W).__VIEW3D__.pointFor('press'));
  expect(pt).not.toBeNull();
  expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, pt!)).toBe('stage3d');
  const before = await page.evaluate(() => (window as unknown as W).__GA__.snapshot());
  await page.touchscreen.tap(pt!.x, pt!.y);
  await expect(page.locator('#feedback[data-ga-confirmed="press"]')).toHaveCount(1);
  const via3d = await page.evaluate(() => JSON.stringify((window as unknown as W).__GA__.state()));
  await page.evaluate((snap) => (window as unknown as W).__GA__.restore(snap), before);
  await page.locator('[data-ga-action="press"]').dispatchEvent('click');
  expect(await page.evaluate(() => JSON.stringify((window as unknown as W).__GA__.state()))).toBe(via3d);
  await page.waitForTimeout(400);
  st = await page.evaluate(() => (window as unknown as W).__VIEW3D__.stats());
  expect([st.crates, st.rem]).toEqual([24, 0]);
  await expect(page.locator('.wall span')).toHaveText(['3 × 8']);
  expect(Number(st.calls)).toBeLessThanOrEqual(60);
});

test('WebGL yok → 2D teknik yedek; oyun DOM düğmeleriyle sonuna kadar biter', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error — test: WebGL bağlamı yok
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) { return /webgl/i.test(type) ? null : orig.call(this, type as '2d', ...(rest as [])); };
  });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html[data-view="2d"]')).toHaveCount(1, { timeout: 60_000 });
  await expect(page.locator('#stage')).toBeVisible();
  const status = await page.evaluate(async () => {
    const G = (window as unknown as W).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    const tick = () => new Promise((r) => setTimeout(r, 0));
    for (const id of route) {
      await tick();
      const b = document.querySelector(`[data-ga-action="${id}"]`) as HTMLButtonElement | null;
      if (!b) return `düğme yok: ${id}`;
      b.click();
    }
    await tick();
    return G.status();
  });
  expect(status).toBe('won');
});

test('3D bağlam kaybı → oyun 2D yedekte sürer', async ({ page }) => {
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html[data-view="3d"]')).toHaveCount(1, { timeout: 60_000 });
  await page.evaluate(() => (document.getElementById('stage3d') as HTMLCanvasElement).getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext());
  await expect(page.locator('html[data-view="2d"]')).toHaveCount(1);
  await page.locator('[data-ga-action="key-6"]').tap();
  await expect(page.locator('#feedback[data-ga-confirmed="key-6"]')).toHaveCount(1);
});

test('yanlış cevap: neden açıklanır, ses kapatılabilir, sınav düz sayfa', async ({ page }) => {
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html[data-view]')).toHaveCount(1, { timeout: 60_000 });
  await page.locator('#mute').tap();
  await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'true');
  await goTask(page, '054', 'choice');
  await page.locator('[data-ga-action="pick-p3x20"]').tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'warn');
  await expect(page.locator('#feedback')).toContainText('çevre');
  await expect(page.locator('.tag.warn')).toContainText('46 m');
  await page.evaluate(() => { const w = window as unknown as W; const s = w.__GA__.snapshot(); s.unlocked = w.GAME_RULES.LEVELS.length - 1; w.GAME_RULES.jumpTo(s, w.GAME_RULES.LEVELS.length - 1); w.__GA__.restore(s); });
  await expect(page.locator('html[data-part="exam"]')).toHaveCount(1);
  await expect(page.locator('#hotspots')).toBeHidden();
  await expect(page.locator('[data-ga-action="hint"]')).toHaveCount(0);
});

test('kanıt: sahne ekran görüntüleri (yalnız SM-X810 profilleri)', async ({ page }, info) => {
  test.skip(!/sm-x810-(landscape|chrome-ui)/.test(info.project.name), 'kanıt yalnız iki profilde');
  test.setTimeout(120_000);
  const dir = `reports/evidence/shots/${ID}/${info.project.name}`; mkdirSync(dir, { recursive: true });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html[data-view="3d"]')).toHaveCount(1, { timeout: 60_000 });
  const shot = async (name: string) => { await page.waitForTimeout(900); await page.screenshot({ path: `${dir}/${name}.png` }); };
  await shot('01-model-start');
  await page.locator('[data-ga-action="key-6"]').dispatchEvent('click'); await shot('02-model-grid');
  await goTask(page, '002', 'palet');
  for (const k of ['key-2', 'press', 'key-5', 'press']) await page.locator(`[data-ga-action="${k}"]`).dispatchEvent('click');
  await shot('03-palet-remainder');
  await goTask(page, '004', 'choice'); await shot('04-robots');
  await goTask(page, '012', 'multi'); await page.locator('[data-ga-action="tog-k6"]').dispatchEvent('click'); await shot('05-kalan-transfer');
  await goTask(page, '038', 'verdict'); await shot('06-verdict');
  await goTask(page, '050', 'chips'); await shot('07-chips');
  await goTask(page, '054', 'choice'); await page.locator('[data-ga-action="pick-p3x20"]').dispatchEvent('click'); await shot('08-cevre-wrong');
  await goTask(page, '089'); await shot('09-exam');
});
