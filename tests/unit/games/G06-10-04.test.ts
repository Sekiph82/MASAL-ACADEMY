import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, tools } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-10-04', 'game');
function load() {
  const win: any = {};
  for (const f of ['saha.js', 'rules.js']) new Function('window', readFileSync(join(dir, f), 'utf8'))(win);
  new Function('window', 'location', 'crypto', 'document', readFileSync(join(dir, 'ga-kernel.js'), 'utf8'))(win, { pathname: '/' }, globalThis.crypto, {});
  return win as { SAHA: any; GAME_RULES: any; GAKernel: any };
}
const { SAHA, GAME_RULES: R, GAKernel } = load();
const fresh = (seed = 1) => { const H = GAKernel(R); H.api.reset(seed); return H; };
const events = (H: any) => H.S.events.splice(0);

describe('G06-10-04 saha', () => {
  it('aynı tohum aynı maçı verir', () => {
    const play = () => { const w = SAHA.match(5, 'orta'); w.ctl = null; for (let i = 0; i < 2400; i++) SAHA.tick(w); return JSON.stringify(w); };
    expect(play()).toBe(play());
  });

  // Çok maç: top takılmaz, kimse boş durmaz, sonuçlar dağılır, kolay rakip yenilir.
  for (const strength of ['kolay', 'orta', 'zor']) {
    it(`${strength}: 60 maçta top takılmaz, saha oyuncusu donmaz, skor dağılır`, () => {
      const scores = new Set<string>();
      let us = 0, them = 0, stuck = 0, idle = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const w = SAHA.match(seed, strength);
        w.ctl = null;
        const still = w.players.map(() => 0);
        let at = { x: 0, z: 0 }, same = 0, t = 0;
        for (; w.mode !== 'son' && t < 60 * 200; t++) {
          SAHA.tick(w);
          if (w.mode !== 'play') continue;
          w.players.forEach((p: any, i: number) => { still[i] = !p.keeper && Math.hypot(p.vx, p.vz) < 0.3 ? still[i] + 1 : 0; idle = Math.max(idle, still[i]); });
          if (Math.hypot(w.ball.x - at.x, w.ball.z - at.z) < 1.5) same++; else { same = 0; at = { x: w.ball.x, z: w.ball.z }; }
          stuck = Math.max(stuck, same);
          expect(Math.abs(w.ball.x)).toBeLessThan(SAHA.L + 3);
        }
        expect(w.mode).toBe('son');
        us += w.score[0]; them += w.score[1];
        scores.add(w.score.join('-'));
      }
      expect(stuck / 60).toBeLessThan(6);
      expect(idle / 60).toBeLessThan(3);
      expect(scores.size).toBeGreaterThanOrEqual(6);
      expect(us + them).toBeGreaterThan(120);
      if (strength === 'kolay') expect(us).toBeGreaterThan(them * 1.5);
      if (strength === 'zor') expect(them).toBeGreaterThan(us);
    }, 90_000);
  }

  it('yeni başlayan (düz sür, kaleye yaklaşınca köşeye vur) kolay rakibi çoğunlukla yener', () => {
    let won = 0, lost = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const w = SAHA.match(seed, 'kolay');
      for (let t = 0; w.mode !== 'son' && t < 60 * 200; t++) {
        const p = w.players[w.ctl];
        const input: any = {};
        if (w.ball.owner === w.ctl) {
          if (SAHA.L - p.x < 9 || w.charge >= 0) { input.sut = w.charge < 0.9; input.z = p.z > 0 ? -1 : 1; } else { input.x = 1; input.z = -p.z * 0.08; }
        } else { const dx = w.ball.x - p.x, dz = w.ball.z - p.z, d = Math.hypot(dx, dz) || 1; input.x = dx / d; input.z = dz / d; }
        SAHA.tick(w, input);
      }
      if (w.score[0] > w.score[1]) won++; else if (w.score[1] > w.score[0]) lost++;
    }
    expect(won).toBeGreaterThan(lost);
  }, 90_000);

  it('kayarak müdahale: topa gelirse temiz, oyuncuya gelirse faul', () => {
    const make = () => { const w = SAHA.match(2, 'orta'); for (const p of w.players) { p.x = -15; p.z = p.id - 4; } const me = w.players[3], foe = w.players[7]; me.x = 0; me.z = 0; foe.x = 2; foe.z = 0; w.ctl = 3; return { w, me, foe }; };
    const a = make(); Object.assign(a.w.ball, { owner: a.foe.id, x: 1.3, z: 0 }); a.foe.fx = -1;
    SAHA.tick(a.w, { ara: true, x: 1 }); for (let i = 0; i < 20; i++) SAHA.tick(a.w, {});
    expect(a.w.stats.steals[0]).toBeGreaterThan(0);
    expect(a.w.mode).toBe('play');
    // Rakibin arkasından: kale tarafına giden rakibe geriden kayılır, önce gövdesine gelinir.
    const b = make(); b.me.x = 4.4; Object.assign(b.w.ball, { owner: b.foe.id, x: 1.3, z: 0 }); b.foe.fx = -1;
    SAHA.tick(b.w, { ara: true, x: -1 }); for (let i = 0; i < 20; i++) SAHA.tick(b.w, {});
    expect(b.w.fx.some((e: any) => e.k === 'foul')).toBe(true);
  });
});

describe('G06-10-04 kurallar', () => {
  it('doğru oyuncu her tohumda iki seviyeyi de yardımsız turla bitirir', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const H = fresh(seed);
      const seen: any[] = [];
      for (let i = 0; i < 600 && H.api.status() === 'playing'; i++) { expect(H.api.step(R.bot(H.S))).toBe(true); seen.push(...events(H)); }
      expect(H.api.status()).toBe('won');
      expect(seen.filter((e) => e.type === 'level_completed')).toHaveLength(2);
      expect(seen.filter((e) => e.type === 'attempt' && !e.payload.correct)).toEqual([]);
      for (const e of seen.filter((x) => x.type === 'level_completed')) expect(e.payload.tasksIndependentCorrect).toBeGreaterThan(0);
    }
  });

  it('seviye 4 sıraya göre açılır; atlama eylemi yoktur', () => {
    const H = fresh();
    expect(H.api.legalActions().map((a: any) => a.id)).toEqual(['level-1', 'hizli', 'bekle']);
  });

  /** Seviye 4'te şutu verilen süre tutup verilen yöne nişan alır. */
  function shot(holdTicks: number, side: number) {
    const H = fresh();
    R.jumpTo(H.S, 1); events(H);
    for (let i = 0; i < holdTicks; i++) R.tik(H.S, { sut: true, z: i < 24 ? side : 0 });
    for (let i = 0; i < 200 && !H.S.w.drill.result; i++) R.tik(H.S, {});
    return events(H).filter((e: any) => e.type === 'attempt')[0]?.payload;
  }
  it('erken, geç, kaleciye ve doğru şut ayrı ayrı tanınır', () => {
    const keeper = SAHA.drill(1, 4, 0).drill.keeper;
    const open = keeper > 0 ? -1 : 1;
    expect(shot(20, open).errorCode).toBe('E_SUT_ERKEN');
    expect(shot(140, open).errorCode).toBe('E_SUT_GEC');
    expect(shot(70, -open).errorCode).toBe('E_SUT_KALECI');
    expect(shot(70, open)).toMatchObject({ correct: true, errorCode: null, hintLevel: 1 });
  });

  it('koniye çarpınca E_KONI, topu dışarı sürünce E_TOP_KACTI', () => {
    const H = fresh(); R.jumpTo(H.S, 0); events(H);
    for (let i = 0; i < 1200 && !H.S.w.drill.result; i++) R.tik(H.S, { z: -1 });
    expect(events(H).at(-1).payload.errorCode).toBe('E_TOP_KACTI');
    const c = fresh(); R.jumpTo(c.S, 0); c.S.round = 2; c.S.w = SAHA.drill(1, 1, 2);
    const cone = c.S.w.drill.cone;
    for (let i = 0; i < 600 && !c.S.w.drill.result; i++) { const p = c.S.w.players[0]; const d = Math.hypot(cone.x - p.x, cone.z - p.z) || 1; R.tik(c.S, { x: (cone.x - p.x) / d, z: (cone.z - p.z) / d }); }
    expect(c.S.w.drill.code).toBe('E_KONI');
  });

  it('yanlıştan sonra yardım artar ve yardımsız çözülene kadar yeni tur gelir', () => {
    const H = fresh(); H.api.step('level-1'); events(H);
    const solve = () => { while (!H.S.w.drill.result) H.api.step(R.bot(H.S)); };
    solve(); H.api.step('devam'); solve(); H.api.step('devam');
    // 3. turda bir kez yanlış yap
    H.S.w.drill.result = null; for (let i = 0; i < 1500 && !H.S.w.drill.result; i++) R.tik(H.S, { z: 1 });
    expect(H.S.fails).toBe(1);
    H.api.step('devam'); solve();
    expect(H.S.last).toMatchObject({ ok: true, hint: 1 });
    H.api.step('devam');
    expect(H.S.screen).toBe('drill'); // yardımlı çözüm seviyeyi bitirmez
    expect(H.S.round).toBe(3);
    solve(); H.api.step('devam');
    expect(H.S.screen).toBe('done');
    expect(H.S.open[1]).toBe(true);
  });

  it('rastgele basmak ustalık vermez', () => {
    let finished = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const H = fresh(seed), t = tools(seed);
      H.api.step('level-1');
      for (let i = 0; i < 60 && H.S.screen === 'drill'; i++) { const a = H.api.legalActions().filter((x: any) => x.id !== 'geri'); H.api.step(t.pick(a as any[]).id); }
      if (H.S.done[0]) finished++;
    }
    expect(finished).toBeLessThanOrEqual(1);
  });

  it('kayıt: alıştırmanın ve maçın ortasında alınan kayıt birebir sürer', () => {
    for (const start of ['level-1', 'mac-orta']) {
      const a = fresh(9);
      if (start === 'mac-orta') a.api.step('hizli');
      a.api.step(start);
      for (let i = 0; i < 5; i++) a.api.step(start === 'level-1' ? 'git-sag' : 'pas');
      const saved = JSON.parse(JSON.stringify(a.api.snapshot()));
      const b = fresh(3); b.api.restore(saved);
      for (const H of [a, b]) for (let i = 0; i < 20; i++) { const ids = H.api.legalActions().map((x: any) => x.id); H.api.step(ids.includes('devam') ? 'devam' : ids.includes('git-yukari') ? (i % 2 ? 'git-yukari' : 'sut') : ids[0]); }
      expect(JSON.stringify(b.api.state())).toBe(JSON.stringify(a.api.state()));
    }
  });
});
