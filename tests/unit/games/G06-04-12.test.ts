import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-04-12', R = loadRules(id);
const manifest = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
const codes = new Map<string, string[]>(manifest.levels.map((l: any) => [l.levelId, l.errorCodes]));
const step = (s: any, a: string) => { expect(R.actions(s).map((x: any) => x.id), a).toContain(a); R.apply(s, { id: a }); };
const wrongOf = (s: any) => 'ans-' + R.cur(s).opts.findIndex((o: any) => o.err);
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);

describe('Monster Challenge', () => {
  it('her soruda üç farklı seçenek, tek doğru ve manifestte kayıtlı hata kodları var; bir oturumda soru tekrarı yok', () => {
    for (const seed of seeds) {
      const s = R.init(seed), seen = new Set<string>();
      for (const a of R.solve(s)) {
        if (s.step === 'ask') {
          const q = R.cur(s); expect(seen.has(q.id), q.id).toBe(false); seen.add(q.id);
          expect(new Set(q.opts.map((o: any) => o.t)).size).toBe(3);
          expect(q.opts.filter((o: any) => !o.err)).toHaveLength(1);
          for (const o of q.opts) if (o.err) expect(codes.get(R.level(s).id), `${q.id} ${o.err}`).toContain(o.err);
          expect(q.hint).not.toContain(q.opts.find((o: any) => !o.err).t + '.');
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
      let guard = 0; while (s.step !== 'end' && guard++ < 80) step(s, s.step === 'ask' ? wrongOf(s) : R.expected(s));
      expect(s.step).toBe('end'); expect(s.unlocked).toBe(4); expect(s.mastered).toEqual({}); expect(s.hearts).toBeGreaterThanOrEqual(0);
      expect(R.actions(s).some((a: any) => a.id === 'again')).toBe(true);
      const old = s.q.map((q: any) => q.id); step(s, 'again');
      expect(s.q.some((q: any) => old.includes(q.id))).toBe(false);
    }
  });
  it('ipucu bağımsız başarı sayılmaz; sınavda ipucu ve bahçe eylemi yoktur', () => {
    const s = R.init(1); s.unlocked = 6; R.jumpTo(s, 4); step(s, 'hint'); step(s, R.expected(s)); expect(s.indep).toBe(0); expect(s.firstRight).toBe(0);
    R.jumpTo(s, 6); expect(R.actions(s).filter((a: any) => /^(hint|card|put)/.test(a.id))).toEqual([]);
  });
});
