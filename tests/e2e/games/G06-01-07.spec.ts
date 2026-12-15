import { expect, test, type Page } from '@playwright/test';

/** Kabuk → Matematik → Pizza İmparatorluğu; oyun iframe'i hazır olana dek bekler. */
async function openPizza(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Matematik/ }).tap();
  await page.getByRole('button', { name: /Pizza İmparatorluğu/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  await expect(frame.locator('[data-ga-action]').first()).toBeVisible({ timeout: 15_000 });
  return frame;
}

/** Kabuğun IndexedDB deposunu okur (yalnız test; uygulama verisi cihazda kalır). */
function readStore(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ attempts: { learnerId: string; context: string; questionId: string }[]; saves: { gameId: string; snapshot: { turn: number } }[]; learnerId: string | null }>(
        (resolve, reject) => {
          const req = indexedDB.open('masal-academy');
          req.onerror = () => reject(req.error);
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction(['attempts', 'saves', 'profile'], 'readonly');
            const out: { attempts: never[]; saves: never[]; learnerId: string | null } = { attempts: [], saves: [], learnerId: null };
            tx.objectStore('attempts').getAll().onsuccess = (e) => (out.attempts = (e.target as IDBRequest).result);
            tx.objectStore('saves').getAll().onsuccess = (e) => (out.saves = (e.target as IDBRequest).result);
            tx.objectStore('profile').get('self').onsuccess = (e) => (out.learnerId = (e.target as IDBRequest).result?.learnerId ?? null);
            tx.oncomplete = () => {
              db.close();
              resolve(out as never);
            };
          };
        },
      ),
  );
}

test('pizza oyunu kabukta açılır; SDK olayları takma kimlikle yerel depoya yazılır', async ({ page }) => {
  const frame = await openPizza(page);
  // İlk görev: hangi dilim daha büyük? (dokunmatik)
  await frame.locator('[data-ga-action="pick-big"]').tap();
  await expect(frame.locator('#feedback[data-ga-confirmed="pick-big"]')).toBeVisible();
  await expect.poll(async () => (await readStore(page)).attempts.length, { timeout: 5000 }).toBeGreaterThan(0);
  const s = await readStore(page);
  expect(s.learnerId).toMatch(/^[0-9a-f-]{36}$/);
  expect(s.attempts.every((a) => a.learnerId === s.learnerId && a.context === 'game')).toBe(true);
  // Oyun öğrenci kimliğini hiç görmez.
  const leaked = await frame.locator('html').evaluate((_, id) => JSON.stringify(window.__GA__?.state?.() ?? {}).includes(id as string), s.learnerId);
  expect(leaked).toBe(false);
  // Dokunma hedefleri ≥48 CSS px (görünür eylem düğmeleri).
  for (const b of await frame.locator('[data-ga-action]:visible').all()) {
    const box = await b.boundingBox();
    expect(box && box.width >= 47.5 && box.height >= 47.5, `küçük hedef: ${await b.getAttribute('data-ga-action')}`).toBeTruthy();
  }
});

test('oyun içi kayıt → çevrimdışı yeniden açılış → kaldığı yerden devam', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  const frame = await openPizza(page);
  await frame.locator('[data-ga-action="pick-big"]').tap();
  const turn = await frame.locator('html').evaluate(() => window.__GA__.state().turn as number);
  expect(turn).toBeGreaterThan(0);
  await expect.poll(async () => (await readStore(page)).saves.find((x) => x.gameId === 'G06-01-07')?.snapshot.turn ?? -1, { timeout: 5000 }).toBe(turn);

  await context.setOffline(true);
  await page.reload();
  const again = await openPizza(page);
  await expect.poll(() => again.locator('html').evaluate(() => window.__GA__.state().turn as number), { timeout: 5000 }).toBe(turn);
  await context.setOffline(false);
});

declare global {
  interface Window {
    __GA__: { state: () => { turn: number } & Record<string, unknown> };
  }
}

test('her birim ve adım türünde tüm yasal eylem hedefleri ekranda ve örtülmemiş', async ({ page }) => {
  await page.goto('/games/G06-01-07/game/index.html');
  await page.locator('[data-ga-action]').first().waitFor();
  const problems = await page.evaluate(async () => {
    const G = (window as unknown as { __GA__: any }).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    const seen = new Set<string>();
    const out: string[] = [];
    const tick = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    for (const id of route) {
      const s = G.state();
      const lv = s.li; const unit = Math.floor(lv / 4) + 1;
      const kind = G.legalActions().filter((a: any) => !a.idle).map((a: any) => a.type).sort().join('+');
      const key = `${unit}:${kind}`;
      if (!seen.has(key)) {
        seen.add(key);
        await tick();
        for (const a of G.legalActions()) {
          if (a.idle) continue;
          const el = document.querySelector(`[data-ga-action="${a.id}"]`) as HTMLElement | null;
          if (!el) { out.push(`${key} ${a.id}: düğme yok`); continue; }
          el.scrollIntoView({ block: 'nearest' });
          const r = el.getBoundingClientRect();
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

for(const [first,last] of [[1,66],[67,102],[103,120],[121,144]]) test('V9 • '+first+'–'+last+' fişlerini dokunarak hazırla', async ({page}, info) => {
  test.setTimeout(300000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors:string[]=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto('/games/G06-01-07/game/index.html');
  await page.locator('[data-ga-action="pick-big"]').waitFor();
  const route:string[]=await page.evaluate(({first,last})=>{
    const g=window.__GA__ as any, r=(window as any).GAME_RULES;
    const s=g.state(), route=g.structureWitness().routes[0].actions;
    const result:string[]=[];
    for(const id of route){
      const pos=Number(r.task(s).id);
      if(pos>last) break;
      if(pos===first && first>1 && result.length===0) g.restore(s);
      if(pos>=first) result.push(id);
      else if(!r.actions(s).some((a:any)=>a.id===id)) throw Error('Başlangıç rotası bozuk');
      r.apply(s,r.actions(s).find((a:any)=>a.id===id));
    }

    return result;
  },{first,last});
  for(const id of route){
    const s=await page.evaluate(()=>{const g=window.__GA__ as any;const {li,ti,si}=g.state();return {li,ti,si};});

    if(info.project.name==='sm-x810-landscape' && ((s.li===0 && s.ti===5 && s.si===4)||(s.li===1 && s.ti===2 && s.si===2))){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-'+(s.li?'009':'006')+'.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===0 && s.ti===0 && s.si===3 && id==='check'){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-001.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===3 && s.ti===4 && s.si===4){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-023.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===8 && s.ti===5 && s.si===2){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-054.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===9 && s.ti===3 && s.si===1 && id==='serve'){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-058.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===12 && s.ti===2 && id==='serve'){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-075.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===15 && s.ti===1 && id==='serve'){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-092.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===18 && s.ti===1 && s.si===1 && id==='serve'){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-110.png'});
    }
    if(info.project.name==='sm-x810-landscape' && s.li===22 && s.ti===2 && id==='serve'){
      await page.screenshot({scale:'css',path:'games/grade-06/G06-01-07/qa/shots/v9-135.png'});
    }
    const button=page.locator('[data-ga-action="'+id+'"]');
    const point = await button.evaluate(el=>{
      el.scrollIntoView({block:'nearest'});
      const r=el.getBoundingClientRect();
      const x=r.left+r.width/2,y=r.top+r.height/2;
      if(document.elementFromPoint(x,y)?.closest('[data-ga-action]')!==el) throw Error('Örtülü düğme '+el.outerHTML);
      return {x,y};
    },undefined,{timeout:5000});
    await page.touchscreen.tap(point.x,point.y);
    expect(errors).toEqual([]);
  }
  expect(await page.evaluate(()=>Object.keys(window.__GA__.state().receipts as object))).toHaveLength(last);
});
