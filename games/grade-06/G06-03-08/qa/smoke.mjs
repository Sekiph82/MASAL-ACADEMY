// İlk planlama görevini dokunarak oynar, kareleri qa/shots/ içine yazar.
// Kullanım: node qa/smoke.mjs [1400x876|1280x560] [a|c|b]   (tarayıcı sırasıyla: sira.sh browser)
// a: ilk görev, güneşin battığı plana kadar; c: planı düzeltip bitirme; b: yardım sonrası benzer görev ve serbest dünya.
// Üç parça, her biri tarayıcı sırasını beş dakikadan az tutsun diye.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const { chromium } = createRequire(new URL('../../../../package.json', import.meta.url))('@playwright/test');
const [width, height] = (process.argv[2] ?? '1400x876').split('x').map(Number);
const part = process.argv[3] ?? 'a';
const out = fileURLToPath(new URL('./shots/', import.meta.url));
mkdirSync(out, { recursive: true });

const server = await serve();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, locale: 'tr-TR' });
const page = await context.newPage();
// Sessiz: konuşma API'si taklit edilir.
await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} } }));
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });

const phase = () => page.locator('.plan-card').getAttribute('data-phase');
const until = (p) => page.locator(`.plan-card[data-phase="${p}"]`).waitFor({ timeout: 90000 });
const tap = (selector) => page.locator(selector).first().tap();
const site = (id) => tap(`[data-site="${id}"] button`);
const shot = async (name) => { await page.waitForTimeout(700); await page.screenshot({ path: `${out}${width}x${height}-${name}.png` }); };
const check = (ok, what) => { if (!ok) errors.push(`BEKLENEN: ${what}`); console.log(`${ok ? 'ok ' : 'HATA'} ${what}`); };

/** Kart ve etiketler: ekran dışında ya da birbirinin üstünde olmasın. */
async function layout(name) {
  const bad = await page.evaluate(() => {
    const box = (el) => el.getBoundingClientRect();
    const card = box(document.querySelector('.plan-card'));
    const tags = [...document.querySelectorAll('[data-site] button')].map((b) => ({ id: b.parentElement.dataset.site, r: box(b) }));
    const hit = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;
    const list = [];
    for (const [i, t] of tags.entries()) {
      if (t.r.left < 0 || t.r.top < 0 || t.r.right > innerWidth || t.r.bottom > innerHeight) list.push(`${t.id} ekran dışında`);
      if (hit(t.r, card)) list.push(`${t.id} kartın altında`);
      for (const u of tags.slice(i + 1)) if (hit(t.r, u.r)) list.push(`${t.id}/${u.id} üst üste`);
      if (t.r.height < 48 || t.r.width < 48) list.push(`${t.id} küçük`);
    }
    const c = document.querySelector('.plan-card');
    if (c.scrollHeight > c.clientHeight + 1) list.push(`kart kayıyor (${c.scrollHeight}>${c.clientHeight})`);
    return list;
  });
  check(!bad.length, `${name} düzeni ${bad.join(', ')}`);
}

const saved = {
  b: { round: 1, helped: false, phase: 'story', plan: [] },
  c: { round: 0, helped: true, phase: 'failed', plan: ['papatya', 'gelincik', 'hive', 'yonca', 'hive'], started: true },
}[part];
if (saved) {
  await context.addInitScript((state) => {
    if (!localStorage.getItem('hivebound:planner:v1')) localStorage.setItem('hivebound:planner:v1', JSON.stringify({ v: 1, level: 0, ...state }));
  }, saved);
}
await page.goto(`${server.url}index.html`);
await until(saved?.phase ?? 'story');
if (part === 'a') {
await page.waitForTimeout(2500);
await shot('01-metin');
await layout('metin');
await tap('[data-act="watch"]');
await page.waitForTimeout(1500);
await shot('02-denenen-plan-ucuyor');
await until('replayed');
await shot('03-denenen-plan-sonucu');
await layout('sonuç');
await tap('[data-act="find"]');
await tap('[data-option="empty"]');
await shot('04-sorun-yanlis');
await layout('sorun');
await tap('[data-option="capacity"]');
await until('plan');

// Önce zayıf bir plan: birbirine uzak iki çiçek aynı seferde.
for (const id of ['papatya', 'gelincik', 'hive', 'yonca', 'hive']) await site(id);
await shot('05-zayif-plan');
await layout('plan');
await tap('[data-act="reason"]');
await tap('[data-link="icin"]');
await tap('[data-link="cunku"]');
await tap('[data-act="fly"]');
await shot('06-baglac-yanlis');
await layout('bağlaç');
check((await phase()) === 'sentence', 'yanlış bağlaçla uçuş başlamaz');
await tap('[data-link="buyuzden"]');
await tap('[data-act="fly"]');
await until('failed');
await shot('07-gunes-batti');
await layout('başarısız');
}
if (part === 'c') {

// Sayfa yenilenince kayıt açılır.
await page.reload();
await until('failed');
check(true, 'yenilemeden sonra aynı adım');
await page.waitForTimeout(2000);
await tap('[data-act="fix"]');
await tap('.soft:has-text("Baştan")');
for (const id of ['papatya', 'yonca', 'hive', 'gelincik', 'hive']) await site(id);
await shot('08-dogru-plan');
await tap('[data-act="reason"]');
await tap('[data-link="icin"]');
await tap('[data-link="buyuzden"]');
await tap('[data-act="fly"]');
await page.waitForTimeout(2200);
await shot('09-plan-ucuyor');
await until('compare');
await shot('10-karsilastirma');
await layout('karşılaştırma');
await tap('[data-option="steps"]');
check((await phase()) === 'compare', 'yanlış değerlendirme geçmez');
await tap('[data-option="trips"]');
await until('done');
await shot('11-bitti-yardimli');
await layout('bitti');

// Yardım alındığı için benzer görev gelir.
await tap('[data-act="proceed"]');
await until('story');
check(true, 'benzer görev açılır');
}
if (part === 'b') {
// Yeri ve sayıları farklı görev, yardımsız çözülür.
await page.waitForTimeout(3000);
await shot('12-benzer-gorev');
await layout('benzer görev');
await tap('[data-act="watch"]');
await until('replayed');
await tap('[data-act="find"]');
await tap('[data-option="capacity"]');
for (const id of ['lale', 'hive', 'menekse', 'nergis', 'hive']) await site(id);
await tap('[data-act="reason"]');
await tap('[data-link="icin"]');
await tap('[data-link="buyuzden"]');
await tap('[data-act="fly"]');
await until('compare');
await shot('13-benzer-karsilastirma');
await layout('benzer karşılaştırma');
await tap('[data-option="trips"]');
await until('done');
await tap('[data-act="proceed"]');
await page.waitForTimeout(2500);
check((await page.locator('.plan-card').count()) === 0, 'görevden sonra kovan dünyası açılır');
await shot('14-kovan-dunyasi');
}

console.log(errors.length ? `HATALAR:\n${errors.join('\n')}` : 'hata yok');
await browser.close();
server.close();
process.exit(errors.length ? 1 : 0);
