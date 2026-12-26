import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-02-20';
const dir = join(gamesDir, ID);
const R = loadRules(ID);
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')) as Record<string, string>;
type S = Record<string, any>;
const fresh = (seed = 3): S => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const legal = (s: S): string[] => [...R.actions(s)].map((a: any) => (typeof a === 'string' ? a : a.id));
const play = (s: S, ...ids: string[]) => {
  for (const id of ids) {
    expect(legal(s), `${s.step}: ${id}`).toContain(id);
    R.apply(s, { id }, tools(s.seed));
  }
  return s;
};
const good = (s: S) => [...R.goodActions(s)][0] as string;
const until = (s: S, stop: (s: S) => boolean) => {
  for (let n = 0; n < 300 && !stop(s) && !s.done; n++) play(s, good(s));
  return s;
};
const at = (id: string, step: string, seed = 3) => until(fresh(seed), (s) => s.queue[s.ti].id === id && s.step === step);
const build = (s: S, dev: string, spot: string, aku = false, dir_?: string) => {
  if (s.build.dev !== dev) play(s, `dev-${dev}`);
  if (s.build.spot !== spot) play(s, `spot-${spot}`);
  if (s.build.aku !== aku) play(s, 'aku');
  for (let i = 0; dir_ && i < 3 && s.build.dir !== dir_; i++) play(s, 'turn');
  play(s, 'run');
  return s.res;
};

describe(`${ID} güneş ve gölge`, () => {
  it('güneş doğudan doğar, öğlen güneyde, batıdan batar', () => {
    expect(R.sunDir(6)[0]).toBeGreaterThan(0.99);
    expect(Math.abs(R.sunDir(12)[0])).toBeLessThan(1e-9);
    expect(R.sunDir(12)[2]).toBeGreaterThan(0.5);
    expect(Math.asin(R.sunDir(12)[1]) * 180 / Math.PI).toBeCloseTo(51, 0);
    expect(R.sunDir(18)[0]).toBeLessThan(-0.99);
  });
  it('gölge payı düşürür; ayna avlu aynı payı verir', () => {
    const a = R.jobOf({ id: 'T2', again: 0 }), b = R.jobOf({ id: 'T2', again: 1 });
    for (const sp of a.spots) {
      const m = b.spots.find((x: any) => x.id === sp.id);
      expect(Math.abs(R.share(a, sp, 'guney') - R.share(b, m, 'guney'))).toBeLessThan(0.06);
    }
    expect(R.share(a, a.spots.find((x: any) => x.id === 'cati'), 'guney')).toBeGreaterThan(0.8);
    expect(R.share(a, a.spots.find((x: any) => x.id === 'cinar'), 'guney')).toBeLessThan(0.5);
  });
  it('her işin her tekrar biçimi çözülür ve çözüm tek düzenek türüdür', () => {
    for (const id of ['T2', 'T3', 'T4', 'T5', 'T6', 'T7']) for (const again of [0, 1, 2]) {
      const sols = R.solutions(R.jobOf({ id, again }));
      expect(sols.length, `${id}/${again}`).toBeGreaterThan(0);
      expect(new Set(sols.map((x: any) => x.dev)).size, `${id}/${again}`).toBe(1);
    }
  });
  it('yaylada güney yetmez; doğru yön aynada batıya döner', () => {
    expect([...new Set(R.solutions(R.jobOf({ id: 'T7', again: 0 })).map((x: any) => x.dir))]).toEqual(['dogu']);
    expect([...new Set(R.solutions(R.jobOf({ id: 'T7', again: 1 })).map((x: any) => x.dir))]).toEqual(['bati']);
  });
});

describe(`${ID} öğretici yanlışlar`, () => {
  const cases: [string, [string, string, boolean?, string?], string][] = [
    ['T2', ['panel', 'cati'], 'E_PANEL_SU'],
    ['T2', ['isitici', 'cinar'], 'E_GOLGE'],
    ['T2', ['ocak', 'cati'], 'E_CIHAZ'],
    ['T3', ['panel', 'bahce'], 'E_GECE'],
    ['T3', ['panel', 'sacak', true], 'E_GOLGE'],
    ['T3', ['isitici', 'bahce'], 'E_SU_PANEL'],
    ['T4', ['ocak', 'cati'], 'E_ULASIM'],
    ['T4', ['ocak', 'asma'], 'E_GOLGE'],
    ['T5', ['panel', 'cati', true], 'E_BOSA'],
    ['T7', ['panel', 'dam', true, 'guney'], 'E_YON'],
  ];
  it.each(cases)('%s %j → %s', (id, w, code) => {
    const s = at(id, 'build');
    const res = build(s, w[0], w[1], !!w[2], w[3]);
    expect(res.ok).toBe(false);
    expect(res.err).toBe(code);
    expect(R.ERROR_TO_LEVEL[code]).toBe('G06-02-20-L01');
  });
  it('yanlıştan sonra aynı kurulum yeniden yürütülemez', () => {
    const s = at('T2', 'build');
    build(s, 'panel', 'cati');
    play(s, 'fix');
    expect(legal(s)).not.toContain('run');
    play(s, 'dev-isitici');
    expect(legal(s)).toContain('run');
  });
  it("Cem'in fikrine olur demek fikri denetip hata sayar", () => {
    const s = at('T6', 'verdict');
    play(s, 'idea-yes');
    expect(s.res.ok).toBe(false);
  });
  it('yanlış gerekçe ustalık saymaz ve açıklaması vardır', () => {
    const s = at('T5', 'why');
    play(s, `why-${R.WHY.T5[1]}`);
    expect(s.step).toBe('why');
    expect(tr[`T5.no.${R.WHY.T5[1]}`]).toBeTruthy();
    play(s, `why-${R.WHY.T5[0]}`, 'next');
    expect(s.records.at(-1).clean).toBe(false);
  });
  it('gerekçe seçeneklerinde doğru olan boyundan tanınmaz', () => {
    for (const id of ['T5', 'T6']) {
      const len = R.WHY[id].map((w: string) => tr[`${id}.why.${w}`].length);
      expect(Math.max(...len) - Math.min(...len)).toBeLessThan(14);
      expect(len[0]).toBeLessThan(Math.max(...len));
    }
  });
});

describe(`${ID} akış, tekrar, kayıt`, () => {
  it('doğru oynanış 7 işi tekrarsız bitirir; aynı tohum aynı durumu verir', () => {
    const a = until(fresh(5), () => false), b = until(fresh(5), () => false);
    expect(a.done).toBe(true);
    expect(a.records).toHaveLength(7);
    expect(a.records.every((r: any) => r.clean)).toBe(true);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(R.status(a)).toBe('won');
  });
  it('yanlışlı biten iş ayna avluda yeniden gelir ve atlanamaz', () => {
    const s = at('T2', 'build');
    build(s, 'panel', 'cati');
    play(s, 'fix');
    build(s, 'isitici', 'cati');
    expect(s.res.ok).toBe(true);
    play(s, 'next');
    expect(s.queue.filter((e: any) => e.id === 'T2')).toEqual([{ id: 'T2', again: 0 }, { id: 'T2', again: 1 }]);
    until(s, () => false);
    expect(s.records.filter((r: any) => r.id === 'T2')).toHaveLength(2);
  });
  it('yapılan kayıt geri yüklenebilir, bozuk kayıt reddedilir', () => {
    const s = at('T4', 'build');
    expect(R.validSave(JSON.parse(JSON.stringify(s)))).toBe(true);
    expect(R.validSave({ v: 1 })).toBeFalsy();
    expect(R.validSave(null)).toBeFalsy();
  });
});

describe(`${ID} tahmin botları`, () => {
  const bot = (choose: (s: S, ids: string[], rand: ReturnType<typeof tools>) => string, seeds = 200) => {
    let first = 0, total = 0, finished = 0;
    for (let seed = 1; seed <= seeds; seed++) {
      const s = fresh(seed), rand = tools(seed + 9000);
      for (let n = 0; n < 1500 && !s.done; n++) {
        const ids = legal(s).filter((x) => x !== 'listen' && x !== 'hint');
        R.apply(s, { id: choose(s, ids, rand) }, tools(seed));
      }
      finished += s.done ? 1 : 0;
      for (const r of s.records) if (r.id !== 'T1' && !r.again) { total++; first += r.clean ? 1 : 0; }
    }
    return { clean: total ? first / total : 0, finished: finished / seeds };
  };
  const forced = (ids: string[]) => ids.find((x) => ['start', 'next', 'fix', 'ask'].includes(x)) ?? (ids.includes('run') ? 'run' : undefined);
  const out: Record<string, unknown> = {};
  it('rastgele bot ustalık toplayamaz', { timeout: 60000 }, () => {
    const r = bot((_s, ids, rand) => (ids.includes('run') && rand.chance(0.5) ? 'run' : rand.pick(ids)));
    out.random = r;
    expect(r.clean).toBeLessThan(0.15);
  });
  it('hep ilk seçeneği seçen bot ustalık toplayamaz', { timeout: 60000 }, () => {
    const r = bot((s, ids) => {
      const f = forced(ids);
      if (f) return f;
      if (s.step === 'build' && !s.build.dev) return ids.find((x) => x.startsWith('dev-'))!;
      if (s.step === 'build' && !s.build.spot) return ids.find((x) => x.startsWith('spot-'))!;
      return ids[(s.turn++ ?? 0) % ids.length];
    });
    out.first = r;
    expect(r.clean).toBeLessThan(0.2);
  });
  it('hep en güneşli yere koyan bot ustalık toplayamaz', { timeout: 60000 }, () => {
    const r = bot((s, ids, rand) => {
      if (s.step !== 'build') return forced(ids) ?? rand.pick(ids);
      if (ids.includes('run')) return 'run';
      const job = R.job(s);
      const best = [...job.spots].sort((a: any, b: any) => R.share(job, b, 'guney') - R.share(job, a, 'guney'))[0];
      if (s.build.spot !== best.id) return `spot-${best.id}`;
      if (!s.build.dev) return rand.pick(ids.filter((x) => x.startsWith('dev-')));
      return rand.pick(ids.filter((x) => x.startsWith('dev-') || x === 'aku'));
    });
    out.sunniest = r;
    expect(r.clean).toBeLessThan(0.3);
    console.log(`bots ${JSON.stringify(out)}`);
  });
});

describe(`${ID} metin ve varlık`, () => {
  it('her hata, yer ve iş metni var; yasak sözcük yok', () => {
    for (const id of ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']) {
      const q = R.jobOf({ id, again: 0 });
      for (const k of [`${id}.title`, `${id}.need`, `who.${q.who}`]) expect(tr[k], k).toBeTruthy();
      for (const sp of q.spots ?? []) expect(tr[`spot.${sp.id}`], sp.id).toBeTruthy();
      if (id !== 'T1') for (const k of ['f1', 'f2', 'hint', 'ok', 'say.ok', 'say.no']) expect(tr[`${id}.${k}`], `${id}.${k}`).toBeTruthy();
    }
    for (const code of R.CODES.filter((c: string) => !['E_CIHAZ', 'E_BOSA', 'E_GEREKCE'].includes(c))) expect(tr[`err.${code}`], code).toBeTruthy();
    for (const k of ['sicak', 'gece', 'gunduz', 'ogle.panel', 'ogle.isitici']) expect(tr[`err.E_CIHAZ.${k}`], k).toBeTruthy();
    expect(Object.values(tr).join(' ').toLocaleLowerCase('tr')).not.toMatch(/(^|[^a-zçğıöşü])(can|kalp)(ın|lar|ını)?($|[^a-zçğıöşü])/);
  });
  it('varlık listesindeki dosyalar var ve sha256 tutuyor', () => {
    const { assets } = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8'));
    for (const a of assets) {
      const p = join(dir, 'game', 'assets', a.path);
      expect(existsSync(p), a.path).toBe(true);
      if (a.source.sha256) expect(createHash('sha256').update(readFileSync(p)).digest('hex'), a.path).toBe(a.source.sha256);
    }
  });
});
