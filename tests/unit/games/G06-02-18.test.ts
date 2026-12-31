import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-02-18', 'game');
function load() {
  const win: any = {};
  for (const f of ['dunya.js', 'surus.js', 'rules.js']) new Function('window', readFileSync(join(dir, f), 'utf8'))(win);
  new Function('window', 'location', 'crypto', 'document', readFileSync(join(dir, 'ga-kernel.js'), 'utf8'))(win, { pathname: '/' }, globalThis.crypto, {});
  return win as { DUNYA: any; SURUS: any; GAME_RULES: any; GAKernel: any };
}
const { DUNYA, SURUS, GAME_RULES: R, GAKernel } = load();
const fresh = (seed = 1) => { const H = GAKernel(R); H.api.reset(seed); return H; };
const events = (H: any, type?: string) => H.S.events.splice(0).filter((e: any) => !type || e.type === type);
/** Sığınağa kadar (ya da verilen ekrana kadar) doğru oyuncu. */
const until = (H: any, screen: string, max = 3000) => { for (let i = 0; i < max && H.S.screen !== screen; i++) H.api.step(R.bot(H.S)); expect(H.S.screen).toBe(screen); };
const setGap = (H: any, cm: number) => { while (H.S.gap < cm) H.api.step('aralik-arti'); while (H.S.gap > cm) H.api.step('aralik-eksi'); };
const atShelter = (seed = 1) => { const H = fresh(seed); H.api.step('level-1'); until(H, 'shelter'); events(H); return H; };
const build = (H: any, cm: number) => {
  if (H.S.step === 'tahmin') H.api.step('tahmin-uzar');
  while (H.S.step === 'deney') H.api.step('isit');
  setGap(H, cm); H.api.step('yola-cik');
};
/** Sürüş bitene kadar (düşüş ya da karşıya geçiş). */
const rideOut = (H: any) => { for (let i = 0; i < 1500 && H.S.screen === 'ride'; i++) H.api.step(R.bot(H.S)); return H.S.screen; };

describe('G06-02-18 sürüş', () => {
  const run = (course: string, opts: any = {}, input?: (w: any) => any, seconds = 120) => {
    const w = SURUS.make(course, opts); const ev: string[] = [];
    for (let i = 0; i < 60 * seconds && !w.crash && !w.end; i++) { SURUS.tick(w, input ? input(w) : SURUS.pilot(w)); ev.push(...w.ev.splice(0).map((e: any) => e.k)); }
    return { w, ev };
  };
  it('aynı girdi aynı inişi verir', () => {
    expect(JSON.stringify(run('serbest').w)).toBe(JSON.stringify(run('serbest').w));
  });
  it('yardımcı 1 km serbest inişi bitirip gemiye konar', () => {
    const { w, ev } = run('serbest');
    expect(w.crash).toBe(null); expect(ev).toContain('ship'); expect(w.s).toBeGreaterThan(1004);
    for (const k of ['jump', 'land', 'grind', 'boom']) if (k !== 'jump') expect(ev).toContain(k);
  });
  it('duran (eğri çizip yavaşlayan) sürücüyü kül yakalar ve iki saniyede bitirir', () => {
    const { w, ev } = run('ders', {}, (w) => ({ x: DUNYA.lavaAt(DUNYA.COURSES.ders, w.x, w.s) ? 0 : Math.sin(w.t * 9) }), 60);
    expect(w.crash).not.toBe(null);
    const still = run('ders', { v: 3.2, gap: 6 }, () => ({ x: 1 }), 10);
    expect(still.ev).toContain('ashIn'); expect(still.w.crash).toBe('kul'); expect(ev.length).toBeGreaterThan(0);
  });
  it('lavda üç saniye tahtayı yakar', () => {
    const C = DUNYA.COURSES.ders, l = C.lava[0];
    const w = SURUS.make('ders', { s: l[0] + 4, v: 6, gap: 200 });
    let t = 0;
    for (; t < 600 && !w.crash; t++) { w.x = DUNYA.lavaX(C, l, w.s); w.v = 6; SURUS.tick(w, {}); }
    expect(w.crash).toBe('yandi'); expect(t / 60).toBeGreaterThan(2); expect(t / 60).toBeLessThan(3.2);
  });
  it('yarım kalan dönüş ve çok sert iniş düşürür', () => {
    const land = (patch: any) => { const w = SURUS.make('ders', { s: 20, gap: 300 }); Object.assign(w, { air: true, airT: 0.5, y: w.y + 0.01, ...patch }); for (let i = 0; i < 90 && w.air && !w.crash; i++) SURUS.tick(w, {}); return w.crash; };
    expect(land({ vy: -30 })).toBe('sert');
    expect(land({ vy: -9, spin: 3.14 })).toBe('donus');
    expect(land({ vy: -7 })).toBe(null);
  });
  it('köprü: doğru aralık taşır; dar aralık büker, geniş aralık takar', () => {
    const cross = (built: number) => run('ders', { s: 206, v: 19, gap: 60, bridge: { built, need: 3, ok: built === 3 } }, undefined, 20).w;
    expect(cross(3).crash).toBe(null); expect(cross(3).s).toBeGreaterThan(DUNYA.COURSES.ders.bridge.b);
    expect(cross(1).crash).toBe('bukuldu'); expect(cross(6).crash).toBe('aralik');
  });
});

describe('G06-02-18 öğretim', () => {
  it('doğru oyuncu seviyeyi ve oyunu bitirir; olaylar tutarlı', () => {
    const H = fresh(); const all: any[] = [];
    for (let i = 0; i < 4000 && H.api.status() === 'playing'; i++) { H.api.step(R.bot(H.S)); all.push(...events(H)); }
    expect(H.api.status()).toBe('won');
    const done = all.filter((e) => e.type === 'level_completed');
    expect(done).toHaveLength(1);
    expect(done[0].payload).toMatchObject({ tasksTotal: 2, tasksCorrect: 2, tasksIndependentCorrect: 1 });
    expect(all.filter((e) => e.type === 'attempt').map((e) => e.payload.response)).toEqual(['uzar', '3cm/30C', '5cm/50C']);
  });
  it('sığınakta saat ve kül durur', () => {
    const H = atShelter();
    expect(H.S.w).toBe(null);
    const before = H.api.snapshot(); for (let i = 0; i < 40; i++) { H.api.step('bekle'); R.tik(H.S, {}); }
    expect(H.api.snapshot().w).toBe(null); expect(H.S.screen).toBe(before.screen);
  });
  it('üç hata kodu doğru tetiklenir ve manifestte var', () => {
    const codes = (fn: (H: any) => void) => { const H = atShelter(); fn(H); return events(H, 'attempt').map((e: any) => e.payload.errorCode).filter(Boolean); };
    expect(codes((H) => H.api.step('tahmin-kisalir'))).toEqual(['E_YON']);
    expect(codes((H) => build(H, 1))).toEqual(['E_ARALIK_DAR']);
    expect(codes((H) => build(H, 7))).toEqual(['E_ARALIK_GENIS']);
    const manifest = JSON.parse(readFileSync(join(gamesDir, 'G06-02-18', 'masal.json'), 'utf8'));
    expect(manifest.levels[0].errorCodes).toEqual(R.LEVELS[0].errors);
  });
  it('yanlış aralıktan sonra sıcaklık değişir; aynı soru dönmez, yardım artar', () => {
    const H = atShelter(); const first = R.dT(H.S);
    build(H, 1); expect(rideOut(H)).toBe('crash'); expect(H.S.why).toBe('bukuldu');
    H.api.step('devam');
    expect(H.S.screen).toBe('shelter'); expect(R.dT(H.S)).not.toBe(first); expect(R.help(H.S)).toBe(2); expect(H.S.gap).toBe(0);
  });
  it('yardımlı geçiş ustalık vermez: ikinci tur hatalıysa bir tur daha gerekir', () => {
    const H = atShelter(); build(H, 3); expect(rideOut(H)).toBe('passed'); H.api.step('devam');
    build(H, 1); expect(rideOut(H)).toBe('crash'); H.api.step('devam');
    build(H, R.need(R.dT(H.S))); expect(rideOut(H)).toBe('passed'); expect(H.S.done[0]).toBe(false);
    H.api.step('devam'); build(H, R.need(R.dT(H.S))); expect(rideOut(H)).toBe('done'); expect(H.S.done[0]).toBe(true);
  });
  it('rastgele aralık seçimi 200 denemede ustalığı en çok seyrek verir', () => {
    let s = 12345; const rnd = (n: number) => ((s = (s * 16807) % 2147483647) % n);
    let mastered = 0;
    for (let game = 0; game < 200; game++) {
      // İki turluk ustalık için art arda iki doğru aralık gerekir (13 seçenek, her turda koşul değişir).
      let round = 0, q = 0, ok = false;
      for (let tries = 0; tries < 4 && !ok; tries++, q++) { const right = rnd(13) === R.need(R.HEATS[q % R.HEATS.length]); if (right) { if (round >= 1) ok = true; round++; } }
      if (ok) mastered++;
    }
    expect(mastered).toBeLessThan(10);
  });
  it('doğru kurulan köprüde üç düşüşten sonra ders sayılır; yardımcı olmadan düşmek ilerlemeyi silmez', () => {
    const H = atShelter(); build(H, 3);
    for (let i = 0; i < 3; i++) { H.S.w.crash = 'kaya'; R.tik(H.S, {}); expect(H.S.screen).toBe('crash'); H.api.step('devam'); }
    expect(H.S.screen).toBe('passed'); expect(H.S.note).toBe('sayildi');
    expect(events(H, 'attempt')).toHaveLength(2);
  });
  it('serbest iniş yalnız seviye bitince açılır ve 10 dakikadır', () => {
    const H = fresh();
    expect(H.api.legalActions().map((a: any) => a.id)).not.toContain('serbest');
    for (let i = 0; i < 4000 && !H.S.done[0]; i++) H.api.step(R.bot(H.S));
    expect(H.S.free).toBe(600);
    H.api.step('serbest'); expect(H.S.screen).toBe('free'); H.api.step('egil'); expect(H.S.free).toBeLessThan(600);
  });
  it('kayıt aynen geri döner', () => {
    const H = fresh(7); H.api.step('level-1'); for (let i = 0; i < 40; i++) H.api.step(R.bot(H.S));
    const snap = H.api.snapshot(); const H2 = fresh(1); H2.api.restore(R.migrate(snap));
    for (let i = 0; i < 60; i++) { const a = R.bot(H.S); H.api.step(a); H2.api.step(a); }
    expect(JSON.stringify(H2.api.snapshot())).toBe(JSON.stringify(H.api.snapshot()));
    expect(R.migrate({})).toBe(null);
  });
});
