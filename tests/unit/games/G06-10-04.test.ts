import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, tools } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-10-04', 'game');
function load() {
  const win: any = {};
  for (const f of ['saha.js', 'gorev.js', 'rules.js']) new Function('window', readFileSync(join(dir, f), 'utf8'))(win);
  new Function('window', 'location', 'crypto', 'document', readFileSync(join(dir, 'ga-kernel.js'), 'utf8'))(win, { pathname: '/' }, globalThis.crypto, {});
  return win as { SAHA: any; GOREV: any; GAME_RULES: any; GAKernel: any };
}
const { SAHA, GOREV, GAME_RULES: R, GAKernel } = load();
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
  it('doğru oyuncu 20 seviyenin hepsini hiç yanlış yapmadan bitirir', () => {
    for (let seed = 1; seed <= 3; seed++) {
      const H = fresh(seed);
      const seen: any[] = [];
      for (let i = 0; i < 9000 && H.api.status() === 'playing'; i++) { expect(H.api.step(R.bot(H.S))).toBe(true); seen.push(...events(H)); }
      expect(H.api.status()).toBe('won');
      expect(seen.filter((e) => e.type === 'level_completed')).toHaveLength(20);
      expect(seen.filter((e) => e.type === 'attempt' && !e.payload.correct)).toEqual([]);
      for (const e of seen.filter((x) => x.type === 'level_completed')) expect(e.payload.tasksIndependentCorrect).toBeGreaterThan(0);
    }
  });

  it('seviyeler sırayla açılır; atlama eylemi yoktur; maç süresi kazanılmadan hızlı maç yoktur', () => {
    const H = fresh();
    expect(H.api.legalActions().map((a: any) => a.id)).toEqual(['level-1', 'bekle']);
  });

  /** Seviye 4'te şutu verilen süre tutup verilen yöne nişan alır. */
  function shot(holdTicks: number, side: number) {
    const H = fresh();
    R.jumpTo(H.S, 3); events(H);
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
    expect(H.S.screen).toBe('drill'); // yardımsız bir doğru daha gerekir: art arda iki
    solve(); H.api.step('devam');
    expect(H.S.screen).toBe('done');
    expect(H.S.open[1]).toBe(true);
    expect(H.S.open[2]).toBe(false);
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

  it('son seviye tek bir bütün andır, yardımsız oynanır ve övgü yalnız sonunda gelir', () => {
    const H = fresh(); R.jumpTo(H.S, 19); events(H);
    const steps = new Set<number>();
    expect(R.help(H.S)).toBe(0);
    for (let i = 0; i < 400 && !H.S.w.drill.result; i++) { steps.add(H.S.w.drill.step); H.api.step(R.bot(H.S)); }
    expect([...steps]).toEqual([0, 1, 2, 3]);
    expect(H.S.w.drill.result).toBe('ok');
  });

  it('bozuk ya da eski kayıt oyunu dondurmaz; ilerleme taşınır', () => {
    expect(R.restored({})).toBe(null);
    const a = fresh(4); a.api.step('level-1');
    expect(R.restored(a.api.snapshot())).toEqual(a.api.snapshot());
    for (const broken of [{ ...a.api.snapshot(), w: null }, { ...a.api.snapshot(), li: 77 }, { ...a.api.snapshot(), v: 1 }]) {
      const s = R.restored(broken);
      expect([s.screen, s.done.length, s.open[0], s.free]).toEqual(['menu', 20, true, 0]);
      const b = fresh(1); b.api.restore(s); expect(b.api.step('level-1')).toBe(true);
    }
  });

  it('kayıt: alıştırmanın ve maçın ortasında alınan kayıt birebir sürer', () => {
    for (const start of ['level-1', 'mac-orta']) {
      const a = fresh(9);
      if (start === 'mac-orta') { const snap = a.api.snapshot(); snap.free = 600; a.api.restore(snap); a.api.step('hizli'); }
      a.api.step(start);
      for (let i = 0; i < 5; i++) a.api.step(start === 'level-1' ? 'git-sag' : 'pas');
      const saved = JSON.parse(JSON.stringify(a.api.snapshot()));
      const b = fresh(3); b.api.restore(saved);
      for (const H of [a, b]) for (let i = 0; i < 20; i++) { const ids = H.api.legalActions().map((x: any) => x.id); H.api.step(ids.includes('devam') ? 'devam' : ids.includes('git-yukari') ? (i % 2 ? 'git-yukari' : 'sut') : ids[0]); }
      expect(JSON.stringify(b.api.state())).toBe(JSON.stringify(a.api.state()));
    }
  });
});

const MOVE: Record<string, any> = { 'git-sol': { x: -1 }, 'git-sag': { x: 1 }, 'git-yukari': { z: -1 }, 'git-asagi': { z: 1 } };
/** Bir görev dünyasına eylem uygular (rules.apply ile aynı yol). */
function doAct(w: any, a: string) {
  const run = (n: number, i: any) => { for (let k = 0; k < n && !w.drill.result; k++) GOREV.tick(w, i); };
  if (GOREV.act(w, a)) return run(1, {});
  if (MOVE[a]) return run(12, MOVE[a]);
  if (a === 'bekle') return run(12, {});
  GOREV.tick(w, {}); return run(w.drill.no === 6 && a === 'pas' ? 60 : 12, { [a]: true });
}
const NOS = Object.keys(GOREV.levels).map(Number);

describe('G06-10-04 karar görevleri', () => {
  it('16. bölümde topu dışarı çıkaran görünen oyuncu, atışı kullanan takımın rakibidir', () => {
    for (let r = 0; r < 8; r++) {
      const w = GOREV.build(16, r), V = w.drill.V, kicker = w.players[w.ball.last];
      expect(kicker.act, `tur ${r}`).toBe('kick'); expect(kicker.keeper).toBe(false);
      expect(kicker.team, `tur ${r}`).toBe(1 - V.who);
      expect(V.last === 0, `tur ${r}: kartta yazan takım`).toBe(kicker.team === 0);
    }
  });
  it('zorlanan çocuktan en çok iki doğru fazla istenir', () => {
    for (const miss of [0, 3, 40]) {
      const H = fresh(); R.jumpTo(H.S, 4); H.S.miss = miss; H.S.round = 9; let n = 0;
      while (H.S.screen === 'drill' && n < 30) { H.S.fails = 0; H.S.w.drill.result = 'ok'; H.S.w.drill.seen = true; H.S.streak = ++n; H.S.last = { ok: true, hint: 0 }; R.apply ? R.apply(H.S, { id: 'devam' }) : 0; if (H.S.screen !== 'drill') break; }
      expect(n).toBeLessThanOrEqual(5);
    }
  });
  it('her seviyenin her durumu (çevrilmiş tekrarlar dahil) çözülebilir', () => {
    const bad: string[] = [];
    for (const no of NOS) for (let round = 0; round < 8; round++) {
      const w = GOREV.build(no, round);
      for (let i = 0; i < 400 && !w.drill.result; i++) doAct(w, GOREV.levels[no].solve(w));
      if (w.drill.result !== 'ok') bad.push(`L${no} tur ${round}: ${w.drill.code ?? 'bitmedi adım ' + w.drill.step}`);
    }
    expect(bad).toEqual([]);
  });

  it('rastgele basan bir karar seviyesini nadiren bitirir (gerçek kurallarla 1500 eylem)', () => {
    const rate: string[] = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const no of NOS) {
      let done = 0;
      for (let n = 0; n < 12; n++) {
        const H = fresh(n + 1); R.jumpTo(H.S, no - 1);
        for (let i = 0; i < 1500 && H.S.screen === 'drill'; i++) {
          const a = H.api.legalActions().filter((x: any) => x.id !== 'geri' && x.id !== 'bekle');
          H.api.step(H.S.w.drill.result ? 'devam' : a[Math.floor(rnd() * a.length)].id);
          H.S.events.length = 0;
        }
        if (H.S.done[no - 1]) done++;
      }
      if (done > 2) rate.push(`L${no}: ${done}/12`);
    }
    expect(rate).toEqual([]);
  }, 600_000);

  it('aynı seviyede tek bir kural yetmez: doğru cevap durumdan duruma değişir', () => {
    const kinds = (no: number) => new Set([0, 1, 2, 3].map((r) => { const w = GOREV.build(no, r); for (let i = 0; i < 400 && !w.drill.result; i++) { const a = GOREV.levels[w.drill.no].solve(w); if (['pas', 'havadan', 'sut', 'hiz'].includes(a)) return a; doAct(w, a); } return ''; }));
    expect(kinds(5).size).toBeGreaterThan(1);
    expect(kinds(14).size).toBe(4);
    expect(new Set([0, 1, 2, 3].map((r) => GOREV.build(16, r).drill.V.type)).size).toBe(3);
    expect(new Set([0, 1, 2, 3].map((r) => GOREV.build(15, r).drill.V.kind)).size).toBe(4);
  });

  it('ekrana yazılan her hata kodu, ipucu ve düğmenin Türkçe metni var', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'i18n', 'tr.json'), 'utf8'));
    const src = readFileSync(join(dir, 'gorev.js'), 'utf8');
    const codes = new Set([...R.LEVELS.flatMap((l: any) => l.errors), ...(src.match(/E_[A-Z_]{3,}/g) ?? [])]);
    const keys = [...codes].map((c) => `why.${c}`).concat(src.match(/'ui\.[A-Za-z0-9.]+'/g)?.map((k) => k.slice(1, -1)) ?? []);
    for (const no of NOS) {
      for (const b of Object.values(GOREV.levels[no].btn)) keys.push(`ui.b.${b}`, `ui.b.${b}.full`);
      if (no !== 20) { const kinds = no === 15 ? GOREV.levels[15].variants.map((v: any) => `.${v.kind}`) : ['']; for (const k of kinds) keys.push(`lv.${no}.goal${k}`, `lv.${no}.tip${k}`); }
      keys.push(`lv.${no}.ok`, `lv.${no}.name`);
    }
    expect(keys.filter((k) => !(k in tr))).toEqual([]);
  });

  it('yanlış kararın nedeni ayrı hata koduyla gelir', () => {
    const code = (no: number, acts: string[], wait = 120) => { const w = GOREV.build(no, 0); for (const a of acts) doAct(w, a); for (let i = 0; i < wait && !w.drill.result; i++) GOREV.tick(w, {}); return w.drill.code; };
    expect(code(2, ['sec-1', 'pas'])).toBe('E_PAS_KESILDI');
    expect(code(3, ['sec-1', 'pas'])).toBe('E_AYAGINA');
    expect(code(5, ['sec-1', 'pas'])).toBe('E_PAS_KESILDI');
    expect(code(14, ['hiz'])).toBe('E_SUT_KACTI');
    expect(code(17, ['hazir'])).toBe('E_TEHLIKE_KALDI');
    expect(code(15, ['hazir'])).toBe('E_RAKIP_YARI');
  });
});

describe('G06-10-04 kayıt', () => {
  it('her seviyede, hareketin ortasında alınan kayıt geri yüklenince aynı sonuca varır', () => {
    for (let no = 0; no < 20; no++) {
      const a = fresh(2); R.jumpTo(a.S, no);
      for (let cut = 0; cut < 40 && a.S.screen === 'drill'; cut++) {
        a.api.step(R.bot(a.S));
        const b = fresh(5); b.api.restore(JSON.parse(JSON.stringify(a.api.snapshot())));
        const next = R.bot(a.S);
        a.api.step(next); b.api.step(next);
        expect(JSON.stringify(b.api.state())).toBe(JSON.stringify(a.api.state()));
      }
    }
  });
});

describe('G06-10-04 kaleci', () => {
  it('200 benzetimli şutta kaleci hiçbir an direğin dışına çıkmaz', () => {
    const S = SAHA;
    let worst = 0, dives = 0, goals = 0;
    for (let i = 0; i < 200; i++) {
      const w = S.match(i + 1, ['kolay', 'orta', 'zor'][i % 3], 2 + (i % 3));
      for (let k = 0; k < 90; k++) S.tick(w, {});
      const side = i % 2 ? 1 : -1, me = w.players.find((p: any) => !p.keeper && p.team === (side > 0 ? 0 : 1));
      const z = ((i % 9) - 4) * 0.72, from = side * (S.L - 8 - (i % 5));
      Object.assign(w.ball, { owner: null, x: from, z: (i % 7) - 3, y: 0.1, vx: side * (14 + (i % 8)), last: me.id, lock: me.id, lockT: 1, to: null, shot: { t: 0 } });
      w.ball.vz = ((z - w.ball.z) * w.ball.vx) / (side * S.L - from);
      w.ball.vy = 1 + (i % 4) * 1.5;
      w.mode = 'play';
      for (let k = 0; k < 150; k++) {
        S.tick(w, {});
        for (const p of w.players) if (p.keeper) { worst = Math.max(worst, Math.abs(p.z)); if (p.dv) dives++; }
        if (w.mode === 'gol') { goals++; const g = w.players.find((p: any) => p.keeper && p.team !== w.scorer); expect(g.act).toBe('beaten'); break; }
      }
    }
    expect(worst).toBeLessThanOrEqual(S.GOAL);
    expect(worst).toBeGreaterThan(S.GOAL - 1);
    expect(dives).toBeGreaterThan(0);
    expect(goals).toBeGreaterThan(10);
  });
});

describe('G06-10-04 mola ve maç kuralları', () => {
  it('maç süresi: süre bitince süren maç sonuna dek oynanır, sonra sıradaki seviye sunulur', () => {
    const H = fresh(); H.S.done[0] = true; H.S.open[1] = true; H.S.free = 1; H.S.screen = 'done';
    H.api.step('hizli'); H.api.step('mac-orta');
    for (let i = 0; i < 90; i++) R.tik(H.S, {});
    expect([H.S.free, H.S.w.mode !== 'son']).toEqual([0, true]);
    expect(H.api.legalActions().map((a: any) => a.id)).toContain('sonraki');
    for (let i = 0; i < 60 * 200 && H.S.w.mode !== 'son'; i++) R.tik(H.S, {});
    expect(H.api.legalActions().map((a: any) => a.id)).toEqual(['sonraki', 'geri', 'bekle']);
    H.api.step('geri');
    expect(H.api.legalActions().map((a: any) => a.id)).not.toContain('hizli');
  });

  it('serbest çalışma da aynı süreyi harcar', () => {
    const H = fresh(); H.S.done[0] = true; H.S.free = 1; H.S.screen = 'done';
    H.api.step('hizli'); H.api.step('serbest');
    for (let i = 0; i < 90; i++) R.tik(H.S, {});
    expect([H.S.free, H.S.w.mode]).toEqual([0, 'son']);
  });

  it('taç elle atılır: top baş üstünde durur, rakip alamaz, atılınca uçar', () => {
    const w = SAHA.match(3, 'zor'); Object.assign(w.ball, { owner: null, x: 0, z: SAHA.W + 0.5, y: 0, vx: 0, vz: 0, last: 3 }); w.ball.lock = 3; w.ball.lockT = 1;
    for (let i = 0; i < 200; i++) SAHA.tick(w, {});
    expect(w.mode).toBe('play'); // çizgide beklemek yeniden taç saymaz
    Object.assign(w.ball, { owner: null, x: 0, z: SAHA.W + 0.5, y: 0, vx: 0, vz: 0, last: 3 }); w.ball.lock = 3; w.ball.lockT = 1; w.hands = null;
    for (let i = 0; i < 70; i++) SAHA.tick(w, {});
    expect(w.hands).toBeTruthy();
    expect(w.ball.y).toBeGreaterThan(1.4);
    const taker = w.ball.owner;
    for (let i = 0; i < 90 && w.hands; i++) SAHA.tick(w, {});
    expect([w.hands, w.ball.owner === taker]).toEqual([null, false]);
  });

  it('ceza alanında faul penaltıdır; dışında serbest vuruş', () => {
    const at = (x: number) => {
      const w = SAHA.match(2, 'orta'); for (const p of w.players) { p.x = 0; p.z = p.id - 4; }
      const me = w.players[3], foe = w.players[7]; me.x = x + 0.4; me.z = 0; foe.x = x; foe.z = 0; w.ctl = 3;
      Object.assign(w.ball, { owner: foe.id, x: x - 3, z: 0 });
      SAHA.tick(w, { ara: true, x: -1 }); for (let i = 0; i < 20; i++) SAHA.tick(w, {});
      return w;
    };
    expect(at(-5).restart?.why ?? 'faul').toBe('faul');
    const p = at(-17);
    expect(p.restart.why).toBe('penalti');
    expect(p.restart.x).toBeCloseTo(-(SAHA.L - 4));
    for (let i = 0; i < 70; i++) SAHA.tick(p, {});
    expect(p.pen).toBeTruthy();
    for (const q of p.players) if (!q.keeper && q.id !== p.pen.id) expect(q.x).toBeGreaterThan(-(SAHA.L - 6.5));
  });

  it('golden sonra top fileden düşer ve dışarı yuvarlanır', () => {
    const w = SAHA.match(4, 'orta'); w.players.forEach((p: any) => { if (p.keeper) p.z = -2.2; });
    Object.assign(w.ball, { owner: null, x: SAHA.L - 0.1, z: 2, y: 1.4, vx: 12, vz: 0, vy: 0, last: 3, shot: null });
    SAHA.tick(w, {});
    expect(w.mode).toBe('gol');
    for (let i = 0; i < 150; i++) SAHA.tick(w, {});
    expect(w.ball.y).toBeLessThan(0.05);
    expect(w.ball.x).toBeLessThan(SAHA.L);
  });

  it('ara pası yalnız arkadaş ileri koşarken geçer (dönerken geçmez)', () => {
    const w = GOREV.build(3, 0), q = w.players[1];
    q.vx = -2.3; q.vz = 0;
    expect(GOREV.levels[3].running(w)).toBe(false);
    q.vx = 2.3;
    expect(GOREV.levels[3].running(w)).toBe(true);
  });

  it('ikiye birde beklemek her durumda "geç kaldın" olur', () => {
    for (let r = 0; r < 4; r++) {
      const w = GOREV.build(13, r);
      for (let i = 0; i < 60 * 12 && !w.drill.result; i++) GOREV.tick(w, {});
      expect(w.drill.code).toBe('E_GEC_VER');
    }
  });

  it('başlama yerleşiminde tek ezber diziliş birden çok durumu geçmez; rakip vuruşunda daireye girmek yanlış', () => {
    const all = new Map<string, number[]>();
    for (let r = 0; r < 4; r++) for (const s of GOREV.build(15, r).drill.spots) all.set(`${s.x},${s.z}`, [s.x, s.z]);
    const keys = [...all.keys()];
    const seen = new Set<string>();
    let best = 0;
    for (let a = 0; a < keys.length; a++) for (let b = a + 1; b < keys.length; b++) for (let c = b + 1; c < keys.length; c++) {
      const set = [keys[a]!, keys[b]!, keys[c]!];
      let passed = 0;
      for (let r = 0; r < 4; r++) {
        const w = GOREV.build(15, r);
        if (!set.every((k) => w.drill.spots.some((s: any) => `${s.x},${s.z}` === k))) continue;
        set.forEach((k, i) => { const p = w.players[w.drill.data.movable[i]]; [p.x, p.z] = all.get(k) as [number, number]; });
        GOREV.levels[15].ready(w);
        if (w.drill.result) seen.add(w.drill.code); else passed += 1;
      }
      best = Math.max(best, passed);
    }
    expect(best).toBeLessThanOrEqual(2);
    expect(seen.has('E_DAIRE')).toBe(true);
    expect(seen.has('E_PAS_ALACAK_YOK')).toBe(true);
  });
});

describe('G06-10-04 açılışta oyuncular birbirini gizlemez', () => {
  // main.js'teki karar görevi kamerasının aynısı; gövdenin orta şeridi (boyun %14'ü kadar) öndeki oyuncuyla örtüşmemeli.
  // Bu bir geometri yaklaşığıdır: gerçek piksel ölçümü tarayıcıda yapılır.
  const worst = (lv: number, r: number, VW: number, VH: number) => {
    const w = GOREV.build(lv, r), task = GOREV.levels[lv], f = (VH * 1.6 + VW * 0.95) / 2;
    const pts = [...w.players, w.ball], xs = pts.map((q: any) => q.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    const right = VW / 2 - 232, lft = VW / 2 - 250, off = (250 - 232) / 2;
    const camZ = Math.max(15.5, Math.max(...pts.map((q: any) => q.z)) + 9.5,
      ...pts.map((q: any) => ((q.x - mid) * f + right * q.z) / (right - off)), ...pts.map((q: any) => (-(q.x - mid) * f + lft * q.z) / (lft + off)));
    const camH = 3.9 * (task.lift || 1), cx = mid - (off * camZ) / f, tall = 1.75 * Math.max(1, Math.min(2.25, camZ / 12));
    const box = (p: any) => { const s = f / (camZ - p.z), x = (p.x - cx) * s, foot = camH * s; return [x - 0.07 * tall * s, x + 0.07 * tall * s, foot - tall * s, foot]; };
    const field = w.players.filter((p: any) => !p.keeper);
    let most = 0;
    for (const a of field) for (const b of field) {
      if (b === a || b.z <= a.z) continue;
      const A = box(a), B = box(b);
      const hit = Math.max(0, Math.min(A[1], B[1]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[2], B[2]));
      most = Math.max(most, hit / ((A[1] - A[0]) * (A[3] - A[2])));
    }
    return most;
  };
  it('sekiz turun açılışında kimsenin gövdesi öndekinin arkasında kalmaz', () => {
    const bad: string[] = [];
    for (const [VW, VH] of [[1400, 876], [1280, 560]])
      for (const lv of [2, 3, 5, 8, 9, 10, 11, 12, 13, 14, 18, 19, 20])
        for (let r = 0; r < 8; r++) { const m = worst(lv, r, VW, VH); if (m > 0.4) bad.push(`${VW} L${lv} r${r} ${m.toFixed(2)}`); }
    expect(bad).toEqual([]);
  });
});

describe('G06-10-04 rastgele dokunuş ve yeniden örnek', () => {
  const R2 = R;
  it('rastgele dokunan seviyeyi geçemez', () => {
    const passed: string[] = [];
    for (let li = 0; li < 20; li++)
      for (let s = 0; s < 4; s++) {
        const H = fresh(s + 1), S = H.S;
        R2.jumpTo(S, li);
        let n = 0, rng = s * 131 + li + 3;
        const rnd = () => (rng = (rng * 16807) % 2147483647) / 2147483647;
        while (S.screen === 'drill' && n++ < 3000) {
          if (S.w.drill.result) { H.api.step('devam'); continue; }
          const a = R2.actions(S).map((x: any) => x.id).filter((i: string) => i !== 'geri');
          H.api.step(a[Math.floor(rnd() * a.length)]);
          if (S.screen === 'drill') R2.tik(S, {});
        }
        if (S.screen !== 'drill') passed.push(`L${li + 1} tohum ${s + 1}`);
      }
    expect(passed).toEqual([]);
  }, 60000);

  it('üç yanlıştan sonra sıradaki yeni durum yine gösterilerek oynanır ve seri sayılmaz', () => {
    const H = fresh(), S = H.S;
    R.jumpTo(S, 1);
    const wrong = () => {
      const w = S.w, good = GOREV.goodPasses(w).filter((c: any) => c[1] === 'pas').map((c: any) => c[0].id);
      const bad = GOREV.team(w, 0).find((p: any) => p.id !== w.ball.owner && !good.includes(p.id));
      H.api.step(`sec-${bad.id}`); H.api.step('pas');
      for (let i = 0; i < 40 && !S.w.drill.result; i++) H.api.step('bekle');
      expect(S.w.drill.result).toBe('fail');
      H.api.step('devam');
    };
    const right = () => { for (let i = 0; i < 400 && !S.w.drill.result; i++) H.api.step(R.bot(S)); expect(S.w.drill.result).toBe('ok'); };
    wrong(); wrong(); wrong();
    right(); H.api.step('devam');
    expect(S.example).toBe(true);
    expect(R.help(S)).toBe(2);
    right();
    expect(S.streak).toBe(0);
  });

  it('çok yere dokunup bulunan doğru cevap seriye sayılmaz', () => {
    const H = fresh(), S = H.S;
    R.jumpTo(S, 1);
    for (let i = 0; i < 400 && !S.w.drill.result; i++) H.api.step(R.bot(S));
    H.api.step('devam');
    const ids = GOREV.team(S.w, 0).filter((p: any) => p.id !== S.w.ball.owner).map((p: any) => `sec-${p.id}`);
    for (const id of [...ids, ...ids]) H.api.step(id);
    for (let i = 0; i < 400 && !S.w.drill.result; i++) H.api.step(R.bot(S));
    expect(S.w.drill.result).toBe('ok');
    expect(S.last.careless).toBe(true);
    expect(S.streak).toBe(0);
  });
});
