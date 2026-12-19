// Şehir Mimarı (G06-01-17) — tablet E2E (GAME_CONTRACT.md §8 kapı 3). İskeleden üretildi.
import { expect, test } from '@playwright/test';

const ID = 'G06-01-17';

test('kabukta açılır; ilk dokunuş oyun durumunu değiştirir', async ({ page }) => {
  await page.goto('/?kabuk');
  await page.getByRole('button', { name: /Matematik/ }).tap();
  await page.getByRole('button', { name: /Şehir Mimarı/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  const first = frame.locator('[data-ga-action]').first();
  await expect(first).toBeVisible({ timeout: 15_000 });
  const before = await frame.locator('html').evaluate(() => (window as any).__GA__.state().turn);
  await first.tap();
  await expect.poll(() => frame.locator('html').evaluate(() => (window as any).__GA__.state().turn)).toBeGreaterThan(before);
});

test('her adım türünde tüm yasal eylem hedefleri ekranda, ≥48 px ve örtülmemiş', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html`);
  await page.locator('[data-ga-action]').first().waitFor();
  // 3D katman yüklenince düzen bir kez yeniden kurulur; ölçümü ondan sonra yap.
  await page.waitForFunction(() => { const g = (window as any).__G17__; return g && (g.reason() || g.stats()?.loaded); }, null, { timeout: 20_000 });
  const problems = await page.evaluate(async () => {
    const G = (window as any).__GA__;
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
          if (hit !== el) out.push(`${key} ${a.id}: örtülü`);
        }
      }
      G.step(G.legalActions().find((a: any) => a.id === id));
    }
    return out;
  });
  expect(problems).toEqual([]);
});

// 3D dilim: yükleme süresi, sahne bütçesi (çizim/üçgen), paket boyutu ve 3 sahnenin ekran görüntüsü (kanıt).
test('3D görünüm yüklenir, witness ile biter; performans ve sahne görüntüleri kaydedilir', async ({ page }, info) => {
  test.setTimeout(120_000); // yazılım WebGL (SwiftShader) dört sahnede yavaş
  const fs = await import('node:fs');
  const dir = 'reports/evidence/shots/G06-01-17'; fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  await page.goto(`/games/${ID}/game/index.html?seed=1`);
  await page.locator('[data-ga-action="lay-row"]').waitFor();
  const firstAction = Date.now() - t0;
  await page.waitForFunction(() => { const g = (window as any).__G17__; return g && (g.reason() || g.stats()?.loaded); }, null, { timeout: 20_000 });
  const ready3d = Date.now() - t0;
  const view = await page.evaluate(() => (window as any).__G17__.view());
  const shot = async (name: string) => { await page.waitForTimeout(900); await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png` }); };
  const play = (n: number) => page.evaluate((n) => { const G = (window as any).__GA__; const R = (window as any).GAME_RULES; for (let k = 0; k < n && G.status() === 'playing'; k++) { const id = R.solve(G.state(), 1)[0]; G.step(G.legalActions().find((a: any) => a.id === id)); } }, n);
  const until = (li: number) => page.evaluate((li) => { const G = (window as any).__GA__; const R = (window as any).GAME_RULES; let k = 0; while (G.state().li < li && k++ < 300) { const id = R.solve(G.state(), 1)[0]; G.step(G.legalActions().find((a: any) => a.id === id)); } }, li);
  await page.locator('[data-ga-action="lay-row"]').tap(); await page.locator('[data-ga-action="lay-row"]').tap();
  await shot('1-tile');
  const s1 = await page.evaluate(() => (window as any).__G17__.stats());
  await until(2);
  const bad = await page.evaluate(() => { const S = (window as any).__GA__.state(); const T = S.tasks['G06-01-17-L03'][0]; return T.steps[0].cuts.find((c: any) => !c.ok).id; });
  await page.locator(`[data-ga-action="cut-${bad}"]`).tap();
  await shot('2-cut-bad');
  await until(3);
  await page.evaluate(() => { const G = (window as any).__GA__; const d = G.state().tasks['G06-01-17-L04'][0].data; const st = (id: string) => G.step(G.legalActions().find((a: any) => a.id === id)); for (const v of [d.big, d.pa, d.big]) { for (const ch of String(v)) st(`key-${ch}`); st('check'); } });
  await shot('3-pool-error');
  const s3 = await page.evaluate(() => (window as any).__G17__.stats());
  await until(4); await page.waitForTimeout(2200);
  await shot('4-town');
  const s4 = await page.evaluate(() => (window as any).__G17__.stats());
  await play(400);
  expect(await page.evaluate(() => (window as any).__GA__.status())).toBe('won');
  const bytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((n: number, r: any) => n + (r.encodedBodySize || 0), 0) + ((performance.getEntriesByType('navigation')[0] as any)?.encodedBodySize || 0));
  const perf = { project: info.project.name, view, firstActionMs: firstAction, ready3dMs: ready3d, sceneTile: s1, scenePool: s3, sceneTown: s4, transferredBytes: bytes };
  fs.writeFileSync(`reports/evidence/perf-G06-01-17-${info.project.name}.json`, JSON.stringify(perf, null, 2));
  if (view === '3d') { expect(s3.calls).toBeLessThanOrEqual(150); expect(s3.triangles).toBeLessThanOrEqual(150_000); expect(s4.calls).toBeLessThanOrEqual(150); }
});
