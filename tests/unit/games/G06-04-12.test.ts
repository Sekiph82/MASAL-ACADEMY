import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-04-12', R = loadRules(id);
const manifest = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
const codes = new Map<string, string[]>(manifest.levels.map((l: any) => [l.levelId, l.errorCodes]));
const step = (s: any, a: string) => { expect(R.actions(s).map((x: any) => x.id), a).toContain(a); R.apply(s, { id: a }); };
// Yanlış cevap: şıkta hatalı seçenek; cümle kurmada ilk taşlar sırayla, cevaba denk gelirse sondan.
const wrongOf = (s: any) => {
  const q = R.cur(s); if (!q.tiles) return 'ans-' + q.opts.findIndex((o: any) => o.err);
  if (s.built.length === q.answer.length) return 'check';
  const free = q.tiles.map((_: any, i: number) => i).filter((i: number) => !s.built.includes(i));
  return 'word-' + (s.built.length ? free[0] : free.find((i: number) => q.tiles[i] !== q.answer[0]));
};
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);

describe('Monster Challenge', () => {
  it('her soruda üç farklı seçenek, tek doğru ve manifestte kayıtlı hata kodları var; bir oturumda soru tekrarı yok', () => {
    for (const seed of seeds) {
      const s = R.init(seed), seen = new Set<string>();
      for (const a of R.solve(s)) {
        if (s.step === 'ask' && !s.built.length) {
          const q = R.cur(s); expect(seen.has(q.id), q.id).toBe(false); seen.add(q.id);
          if (q.tiles) { expect(q.tiles).toHaveLength(q.answer.length + 1); expect(new Set(q.tiles).size).toBe(q.tiles.length); expect(codes.get(R.level(s).id)).toEqual(expect.arrayContaining([q.extra[1], 'E_READ', 'E_ORDER'])); }
          else { expect(new Set(q.opts.map((o: any) => o.t)).size).toBe(3); expect(q.opts.filter((o: any) => !o.err)).toHaveLength(1); }
          if (q.tap) for (const f of q.fig) expect(s.mobs.some((m: any) => m.k === f.name)).toBe(true);
          for (const o of q.opts) if (o.err) expect(codes.get(R.level(s).id), `${q.id} ${o.err}`).toContain(o.err);
        }
        step(s, a);
      }
      expect(R.status(s)).toBe('won');
      expect(Object.keys(s.mastered)).toHaveLength(3);
    }
  }, 20000);
  it('profil kartlarındaki sayılar doğru cevabı bağımsız olarak doğrular', () => {
    const up = new Set(['tall', 'heavy', 'old', 'fast']); let n = 0;
    for (const seed of seeds) {
      const s = R.init(seed);
      for (const a of R.solve(s)) {
        if (s.step === 'ask' && R.cur(s).tpl === 'whoSup') {
          const q = R.cur(s), adj = q.id.match(/whoSup-(tall|short|heavy|light|old|young|fast|slow)/)![1]!;
          const vals = q.fig.map((f: any) => f.v); expect(new Set(vals).size).toBe(3);
          const best = q.fig.find((f: any) => f.v === (up.has(adj) ? Math.max(...vals) : Math.min(...vals)));
          expect(q.opts.find((o: any) => !o.err).t).toBe(best.name); n++;
        }
        step(s, a);
      }
    }
    expect(n).toBeGreaterThan(100);
  }, 20000);
  it('yanlış cevapta narlar beklemez kuralı: güneş gelmez, çamurcuk yürür, aynı beceriden farklı soru eklenir', () => {
    const s = R.init(3); step(s, 'learn');
    const sun = s.sun, hp = s.mobs[0].hp, c = s.mobs[0].c, q = R.cur(s);
    step(s, wrongOf(s));
    expect(s.sun).toBe(sun); expect(s.mobs[0]).toMatchObject({ hp, c: c - 1 });
    expect(s.q).toHaveLength(9); expect(s.q[8]).toMatchObject({ tpl: q.tpl, retest: true }); expect(s.q[8].id).not.toBe(q.id);
    step(s, 'next'); step(s, 'ans-' + R.cur(s).opts.findIndex((o: any) => !o.err)); expect(s.sun).toBe(sun + 50);
  });
  it('bitki dikme: güneş harcar, dolu kareye dikilmez, parası yetmeyen kart kapalıdır', () => {
    const s = R.init(1); step(s, 'learn'); step(s, 'card-nar');
    expect(R.actions(s).some((a: any) => a.id === 'put-1-0')).toBe(false);
    step(s, 'put-0-1'); expect(s.sun).toBe(50); expect(s.plants).toHaveLength(3);
    expect(R.actions(s).some((a: any) => a.id === 'card-nar')).toBe(false);
  });
  it('sürekli yanlış ve rastgele oyun: oyun kilitlenmez, ustalık ve bir sonraki bağımsız bölüm verilmez', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = R.init(seed); s.unlocked = 4; R.jumpTo(s, 4);
      let guard = 0; while (s.step !== 'end' && guard++ < 200) step(s, s.step === 'ask' ? wrongOf(s) : R.expected(s));
      expect(s.step).toBe('end'); expect(s.unlocked).toBe(4); expect(s.mastered).toEqual({}); expect(s.result.low).toBe(true);
      expect(R.actions(s).some((a: any) => a.id === 'again')).toBe(true);
      const old = s.q.map((q: any) => q.id); step(s, 'again');
      expect(s.q.some((q: any) => old.includes(q.id))).toBe(false);
    }
  });
  it('ipucu bağımsız başarı sayılmaz; sınavda ipucu ve bahçe eylemi yoktur', () => {
    const s = R.init(1); s.unlocked = 6; R.jumpTo(s, 4); step(s, 'hint'); while (s.step === 'ask') step(s, R.expected(s)); expect(s.indep).toBe(0); expect(s.firstRight).toBe(0);
    R.jumpTo(s, 6); expect(R.actions(s).filter((a: any) => /^(hint|card|put)/.test(a.id))).toEqual([]);
  });
  it('en çok tekrar eden öğrencide de soru biter gibi olmaz: her bölüm 7 kez üst üste, doğru ve yanlış', () => {
    for (const bad of [true, false]) for (let li = 0; li < 7; li++) {
      const s = R.init(li + 11); s.unlocked = 6; R.jumpTo(s, li);
      for (let v = 0; v < 7; v++) { let g = 0; while (s.step !== 'end' && g++ < 200) step(s, s.step === 'ask' && bad ? wrongOf(s) : R.expected(s)); expect(s.step).toBe('end'); step(s, 'again'); }
    }
  }, 20000);
  it('sınavı bitirince tekrar ve bölüm seçimi açıktır', () => {
    const s = R.init(1); for (const a of R.solve(s)) step(s, a);
    expect(s.done).toBe(true); const ids = R.actions(s).map((x: any) => x.id); expect(ids).toEqual(expect.arrayContaining(['again', 'level-0', 'level-5'])); step(s, 'again'); expect(s.done).toBe(false);
  });
  it('sahibi bulma sorusunun cevabı karttaki sayılardan tek çıkar', () => {
    for (let i = 0; i < 200; i++) {
      const q = R.make(i, 5, 1, i, [], 'owner'), v = Object.fromEntries(q.fig.map((f: any) => [f.name, f.v])), up = !/younger/.test(q.text), ref = q.text.match(/than (\w+)/)![1]!;
      let c = Object.keys(v).filter((n) => (up ? v[n]! > v[ref]! : v[n]! < v[ref]!)); if (/isn’t the/.test(q.text)) { const e = up ? Math.max(...Object.values(v) as number[]) : Math.min(...Object.values(v) as number[]); c = c.filter((n) => v[n] !== e); }
      expect(c).toHaveLength(1); expect(q.opts.find((o: any) => !o.err).t).toBe(c[0] + '’s');
    }
  });
  it('cümle kurmada ters sıralı cümle her zaman karttaki veriye aykırıdır ve açıklama hataya özeldir', () => {
    const up = new Set(['tall', 'heavy', 'old', 'fast']); let long = 0;
    for (let i = 0; i < 300; i++) {
      const s = R.init(1), q = R.make(i, 4, 1, i, [], 'build'), v = Object.fromEntries(q.fig.map((f: any) => [f.name, f.v])), a = q.answer[0], b = q.answer.at(-1);
      const adj = q.sub.match(/[a-z]{3,}(?=[)”])/)![0]; if (q.rule === 'long') long++;
      expect(q.rule === 'long' || up.has(adj) ? v[a] > v[b] : v[a] < v[b], q.id).toBe(true);
      const say = (w: string[]) => { const x = JSON.parse(JSON.stringify(s)); x.q[0] = q; x.step = 'ask'; x.built = w.map((k) => q.tiles.indexOf(k)); R.apply(x, { id: 'check' }); return x; };
      const mid = q.answer.slice(1, -1), rev = say([b, ...mid, a]), ask = say(['is', a, ...q.answer.slice(2)]);
      expect(rev.err).toBe('E_READ'); expect(rev.note).toMatch(/tersini/); expect(ask.err).toBe('E_ORDER'); expect(ask.note).toMatch(/soru olur/);
      expect(say(q.answer)).toMatchObject({ ok: true, note: null });
      expect(say([...q.answer.slice(0, -1), q.extra[0]])).toMatchObject({ ok: false, err: q.extra[1] });
    }
    expect(long).toBeGreaterThan(50);
  });
  it('dokunma sorusu: 1. bölümde -est yok; aynı karede iki çamurcuk durmaz; son dalga kısa sürer', () => {
    for (const seed of seeds) for (const bad of [false, true]) for (let li = 0; li < 6; li++) {
      const s = R.init(seed); s.unlocked = 6; R.jumpTo(s, li); let g = 0;
      while (s.step !== 'end' && g++ < 200) {
        if (li === 0 && s.step === 'ask') expect(R.cur(s).text).not.toMatch(/est\b/);
        if (s.step !== 'final') expect(new Set(s.mobs.map((m: any) => m.r + '-' + m.c)).size, `${seed} ${li} ${g}`).toBe(s.mobs.length);
        step(s, s.step === 'ask' && bad ? wrongOf(s) : R.expected(s)); if (s.frames) expect(s.frames.length).toBeLessThan(20);
      }
      expect(s.step).toBe('end');
    }
  }, 20000);
  it('kapıya varan çamurcuk sıranın başına döner; nar dikilmeyen sıra temizlenmez', () => {
    const s = R.init(2); s.plants = []; let g = 0; while (s.step !== 'end' && g++ < 200) step(s, R.expected(s));
    expect(s.result.clear).toBe(false); expect(s.mobs.length).toBeGreaterThan(0);
  });
});
