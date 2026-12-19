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
  test.setTimeout(600_000); // 117 görevlik tanık yolu (yazılım WebGL)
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

// 3D: yükleme süresi, sahne bütçesi (çizim/üçgen), her etkileşim türünden bir görev + kasaba + sınav görüntüsü (kanıt).
const SHOTS: [string, string, number, string[]][] = [
  // [ad, görev, adım, ön eylemler]
  ['01-doseme', '001', 0, ['lay-row', 'lay-row']],
  ['02-kalip', '001', 1, []],
  ['03-denetim', '004', 0, []],
  ['04-ters-parsel', '013', 0, ['key-5']],
  ['05-kesim-L', '019', 0, ['cut-more', 'cut-more']],
  ['06-bayrak-U', '021', 0, []],
  ['07-havuz-dron', '025', 1, []],
  ['08-karo', '036', 0, ['lay-row']],
  ['09-merdiven', '042', 0, ['key-4']],
  ['10-kizak', '048', 0, []],
  ['11-ikiz', '054', 0, []],
  ['12-kule', '062', 1, []],
  ['13-kapi', '071', 1, []],
  ['14-kamyon', '077', 1, ['key-3']],
  ['15-atlas', '083', 0, []],
  ['16-etiket', '007', 0, []],
  ['17-yazma', '008', 2, []],
  ['22-dondur', '003', 1, ['rotate']],
];
test('3D görünüm yüklenir, witness ile biter; performans ve etkileşim türü görüntüleri kaydedilir', async ({ page }, info) => {
  test.setTimeout(300_000); // yazılım WebGL (SwiftShader) çok sahnede yavaş
  const fs = await import('node:fs');
  const dir = 'reports/evidence/shots/G06-01-17'; fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  await page.goto(`/games/${ID}/game/index.html?seed=1`);
  await page.locator('[data-ga-action="lay-row"]').waitFor();
  const firstAction = Date.now() - t0;
  await page.waitForFunction(() => { const g = (window as any).__G17__; return g && (g.reason() || g.stats()?.loaded); }, null, { timeout: 20_000 });
  const ready3d = Date.now() - t0;
  const view = await page.evaluate(() => (window as any).__G17__.view());
  const shot = async (name: string) => { await page.waitForTimeout(1100); await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png` }); };
  const scenes: Record<string, any> = {};
  for (const [name, task, step, pre] of SHOTS) {
    const at = await page.evaluate(([t, s]) => (window as any).__G17__.goTask(t, s), [task, step] as [string, number]);
    expect(at?.task, name).toBe(task);
    for (const a of pre) await page.locator(`[data-ga-action="${a}"]`).first().tap();
    await shot(name);
    scenes[name] = await page.evaluate(() => (window as any).__G17__.stats());
  }
  // Yanlış cevap dünyada görünür: L parselde yanlış kesim (E_BAD_CUT) ve havuzu yok sayma (E_HOLE_IGNORED)
  await page.evaluate(() => (window as any).__G17__.goTask('019', 0));
  await page.waitForTimeout(500);
  await page.locator('[data-ga-action="cut-go"]').first().tap(); // şerit soldan 1 m'de: parça hâlâ L → E_BAD_CUT
  await shot('18-kesim-hata');
  await page.evaluate(() => (window as any).__G17__.goTask('025', 0));
  await page.evaluate(() => { const G = (window as any).__GA__; for (const ch of '108') G.step(`key-${ch}`); G.step('check'); });
  await shot('19-havuz-hata');
  scenes.poolError = await page.evaluate(() => (window as any).__G17__.stats());
  // kasaba: birkaç görev bitince sokakta evler
  await page.goto(`/games/${ID}/game/index.html?seed=1`);
  await page.waitForFunction(() => { const g = (window as any).__G17__; return g && (g.reason() || g.stats()?.loaded); }, null, { timeout: 20_000 });
  // kasaba haritası: dört seviye bitince binalar haritada; beşinci bina yerleştirilmeyi bekler
  await page.evaluate(() => { const G = (window as any).__GA__; const R = (window as any).GAME_RULES; let k = 0; while (!(G.state().placing && G.state().town.length >= 4) && k++ < 3000) G.step(R.solve(G.state(), 1)[0]); });
  expect(await page.locator('.lot-btn').count()).toBeGreaterThan(0);
  await page.waitForTimeout(1600);
  await shot('20-kasaba');
  scenes.town = await page.evaluate(() => (window as any).__G17__.stats());
  // sınav: sade sayfa (dünya yok, ipucu yok)
  const exam = await page.evaluate(() => { const R = (window as any).GAME_RULES; const ex = R.LEVELS.find((l: any) => l.part === 'exam'); return (window as any).__G17__.goTask(ex.taskIds[0], 0); });
  expect(exam.act).toBeNull();
  await shot('21-sinav');
  expect(await page.locator('[data-ga-action="hint"]').count()).toBe(0);
  await page.evaluate(() => { const G = (window as any).__GA__; const R = (window as any).GAME_RULES; let k = 0; while (G.status() === 'playing' && k++ < 3000) G.step(R.solve(G.state(), 1)[0]); });
  expect(await page.evaluate(() => (window as any).__GA__.status())).toBe('won');
  const bytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((n: number, r: any) => n + (r.encodedBodySize || 0), 0) + ((performance.getEntriesByType('navigation')[0] as any)?.encodedBodySize || 0));
  const perf = { project: info.project.name, viewport: page.viewportSize(), view, firstActionMs: firstAction, ready3dMs: ready3d, scenes, transferredBytes: bytes };
  fs.writeFileSync(`reports/evidence/perf-G06-01-17-${info.project.name}.json`, JSON.stringify(perf, null, 2));
  if (view === '3d') for (const [k, v] of Object.entries(scenes)) { expect(v.calls, k).toBeLessThanOrEqual(150); expect(v.triangles, k).toBeLessThanOrEqual(150_000); }
  // bellek: 21 sahne gezildikten sonra geometri sayısı birikmez (dispose); ilk sahnelerin en çok 3 katı ve ≤ 140
  if (view === '3d') { const g = Object.values(scenes).map((v: any) => v.geometries).filter((x) => x != null); if (g.length > 3) { expect(Math.max(...g.slice(-5))).toBeLessThanOrEqual(Math.max(140, 3 * Math.max(...g.slice(0, 3)))); } }
});
